/**
 * Player Live Services: Announcements, Slideshow, Compensation Gifts, Presence & Ban Guard
 *
 * - รายงานสถานะผู้เล่นแบบเบา (ทั้ง Guest และ Email) เพื่อติดตามผู้ทดลองเล่นและตรวจสถานะแบน
 * - ดึงประกาศข่าวสาร / กิจกรรม / Slideshow จาก Supabase พร้อมระบบแคชและจำสถานะการอ่าน
 * - ระบบกล่องรับของขวัญ/ชดเชย (ทั้งรายบุคคลและแจกทั้งเซิร์ฟเวอร์) ป้องกันรับซ้ำ
 * - ระบบ Ban Guard กลางสำหรับแจ้งเตือนและบล็อกบัญชีที่ถูกระงับการใช้งาน
 */

import { authManager } from './auth_manager';
import { saveManager } from './save_manager';
import { fetchAndApplyLiveGameConfig } from './live_config_service';

export type AnnouncementCategory = 'event' | 'update' | 'maintenance' | 'news';
export type AnnouncementBannerTheme = 'emerald' | 'amber' | 'crimson' | 'royal' | 'ocean' | 'obsidian';

export interface GameAnnouncement {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  category: AnnouncementCategory;
  image_url: string | null;
  image_link_url: string | null;
  banner_theme: AnnouncementBannerTheme;
  action_label: string | null;
  action_tab: string | null;
  priority: number;
  show_in_slideshow: boolean;
  show_popup_on_login: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface GiftRewardPayload {
  gold?: number;
  crystals?: number;
  food?: number;
  warmth?: number;
  normalEggs?: number;
  goldEggs?: number;
  towerKeys?: number;
  dungeonTickets?: number;
  enhanceStones?: number;
  arcaneDust?: number;
  arenaMedals?: number;
}

export interface PendingPlayerGift {
  id: string;
  is_global: boolean;
  title: string;
  message: string;
  rewards_json: GiftRewardPayload;
  expires_at: string | null;
  created_at: string;
}

export interface PlayerBanState {
  accountId: string;
  isBanned: boolean;
  reason: string;
  bannedUntil: string | null;
}

const READ_ANNOUNCEMENTS_KEY = 'animalia_read_announcements_v1';
const POPUP_DISMISSED_DATE_KEY = 'animalia_announcement_popup_dismissed_date_v1';
const ANNOUNCEMENTS_CACHE_TTL_MS = 5 * 60 * 1000; // 5 นาที
const PRESENCE_MIN_INTERVAL_MS = 90 * 1000; // 1.5 นาที
const PRESENCE_PERIODIC_MS = 3 * 60 * 1000; // 3 นาที

let cachedAnnouncements: GameAnnouncement[] = [];
let announcementsFetchedAt = 0;
let announcementsInFlight: Promise<GameAnnouncement[]> | null = null;

let cachedPendingGifts: PendingPlayerGift[] = [];
let unclaimedGiftsCount = 0;

let activeBanState: PlayerBanState | null = null;
let lastPresenceReportAt = 0;
let lastPresenceAccountId = '';
let presenceInFlight = false;
let liveServicesInitialized = false;

type LiveUpdateListener = () => void;
const liveUpdateListeners = new Set<LiveUpdateListener>();

export function subscribeLiveServiceUpdates(listener: LiveUpdateListener): () => void {
  liveUpdateListeners.add(listener);
  return () => {
    liveUpdateListeners.delete(listener);
  };
}

function emitLiveUpdate(): void {
  liveUpdateListeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore subscriber errors
    }
  });
}

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const rawUrl = (env?.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const rawKey = (env?.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!rawUrl || !rawKey) return null;
  return { url: rawUrl, anonKey: rawKey };
}

export function isLiveServicesConfigured(): boolean {
  return Boolean(getSupabaseConfig());
}

function buildHeaders(anonKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: anonKey,
    'Content-Type': 'application/json',
  };
  if (anonKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

async function callPublicRpc<T>(
  fnName: string,
  body: Record<string, unknown> = {}
): Promise<{ ok: boolean; offline?: boolean; data?: T; error?: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, offline: true, error: 'ยังไม่ได้ตั้งค่า Supabase' };
  }
  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: buildHeaders(cfg.anonKey),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return { ok: false, error: txt || `HTTP ${res.status}` };
    }
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      offline: true,
      error: err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้',
    };
  }
}

/* =========================================================================
   1) Centralized Ban Guard
   ========================================================================= */

export function getActiveBanState(): PlayerBanState | null {
  if (!activeBanState || !activeBanState.isBanned) return null;
  const acc = authManager.getCurrentAccount();
  if (acc && activeBanState.accountId && acc.accountId !== activeBanState.accountId) {
    return null;
  }
  if (activeBanState.bannedUntil) {
    const untilMs = Date.parse(activeBanState.bannedUntil);
    if (!Number.isNaN(untilMs) && untilMs <= Date.now()) {
      activeBanState = null;
      return null;
    }
  }
  return activeBanState;
}

export function notifyAccountBanned(params: {
  accountId?: string;
  reason?: string | null;
  bannedUntil?: string | null;
}): void {
  const acc = authManager.getCurrentAccount();
  const accountId = params.accountId || acc?.accountId || '';
  const next: PlayerBanState = {
    accountId,
    isBanned: true,
    reason: params.reason?.trim() || 'บัญชีนี้ถูกระงับการใช้งานโดยผู้ดูแลระบบ',
    bannedUntil: params.bannedUntil || null,
  };
  const changed =
    !activeBanState ||
    activeBanState.accountId !== next.accountId ||
    activeBanState.reason !== next.reason ||
    activeBanState.bannedUntil !== next.bannedUntil;
  activeBanState = next;
  if (changed) emitLiveUpdate();
}

export function clearActiveBanState(): void {
  if (!activeBanState) return;
  activeBanState = null;
  emitLiveUpdate();
}

/* =========================================================================
   2) Lightweight Presence Heartbeat (Guest & Email)
   ========================================================================= */

export async function reportPlayerPresenceNow(opts?: {
  force?: boolean;
}): Promise<{ ok: boolean; isBanned: boolean; unclaimedGiftsCount: number }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, isBanned: false, unclaimedGiftsCount };
  }
  const acc = authManager.getCurrentAccount();
  if (!acc || !acc.accountId) {
    return { ok: false, isBanned: false, unclaimedGiftsCount };
  }

  const now = Date.now();
  const sameAccount = lastPresenceAccountId === acc.accountId;
  if (!opts?.force && sameAccount && now - lastPresenceReportAt < PRESENCE_MIN_INTERVAL_MS) {
    return { ok: true, isBanned: Boolean(getActiveBanState()), unclaimedGiftsCount };
  }
  if (presenceInFlight) {
    return { ok: true, isBanned: Boolean(getActiveBanState()), unclaimedGiftsCount };
  }

  presenceInFlight = true;
  try {
    const save = saveManager.getData();
    const res = await callPublicRpc<Record<string, unknown>>('player_report_presence', {
      p_account_id: acc.accountId,
      p_account_type: acc.type === 'email' ? 'email' : 'guest',
      p_display_name: save.playerName || acc.displayName || 'ผู้อัญเชิญ',
      p_email: acc.email || null,
      p_player_level: Math.max(1, Number(save.playerLevel) || 1),
      p_cleared_stages: Object.keys(save.clearedStages || {}).length,
      p_owned_heroes: Object.keys(save.ownedHeroes || {}).length,
      p_gold: Math.max(0, Math.floor(Number(save.inventory?.gold) || 0)),
      p_crystals: Math.max(0, Math.floor(Number(save.inventory?.crystals) || 0)),
    });

    if (!res.ok || !res.data || res.data.ok === false) {
      return { ok: false, isBanned: Boolean(getActiveBanState()), unclaimedGiftsCount };
    }

    lastPresenceReportAt = Date.now();
    lastPresenceAccountId = acc.accountId;

    const d = res.data;
    const isBanned = Boolean(d.is_banned);
    const prevGifts = unclaimedGiftsCount;
    unclaimedGiftsCount = Math.max(0, Number(d.unclaimed_gifts_count) || 0);

    if (isBanned) {
      notifyAccountBanned({
        accountId: acc.accountId,
        reason: d.ban_reason ? String(d.ban_reason) : null,
        bannedUntil: d.banned_until ? String(d.banned_until) : null,
      });
    } else if (activeBanState && activeBanState.accountId === acc.accountId) {
      clearActiveBanState();
    }

    if (prevGifts !== unclaimedGiftsCount) {
      emitLiveUpdate();
    }

    return { ok: true, isBanned, unclaimedGiftsCount };
  } finally {
    presenceInFlight = false;
  }
}

/* =========================================================================
   3) Compensation / Gift Mail Inbox (Player Side)
   ========================================================================= */

export function getUnclaimedGiftsCount(): number {
  return unclaimedGiftsCount;
}

export function getCachedPendingGifts(): PendingPlayerGift[] {
  return cachedPendingGifts;
}

export async function fetchPendingPlayerGifts(): Promise<{
  ok: boolean;
  items: PendingPlayerGift[];
  error?: string;
}> {
  const acc = authManager.getCurrentAccount();
  if (!acc?.accountId) {
    cachedPendingGifts = [];
    unclaimedGiftsCount = 0;
    return { ok: false, items: [], error: 'ไม่พบบัญชีผู้เล่นปัจจุบัน' };
  }

  const res = await callPublicRpc<Record<string, unknown>>('player_list_pending_gifts', {
    p_account_id: acc.accountId,
  });
  if (!res.ok || !res.data || res.data.ok === false) {
    return { ok: false, items: cachedPendingGifts, error: res.error };
  }

  const items = Array.isArray(res.data.items) ? (res.data.items as PendingPlayerGift[]) : [];
  cachedPendingGifts = items;
  unclaimedGiftsCount = items.length;
  emitLiveUpdate();
  return { ok: true, items };
}

export function formatGiftRewardsSummary(rewards: GiftRewardPayload | null | undefined): string[] {
  if (!rewards) return [];
  const parts: string[] = [];
  const totalGiftGold = (rewards.gold && rewards.gold > 0 ? rewards.gold : 0) + (rewards.food && rewards.food > 0 ? Math.round(rewards.food * 0.6) : 0);
  if (totalGiftGold > 0) parts.push(`🪙 ${totalGiftGold.toLocaleString()} ทอง`);
  if (rewards.crystals && rewards.crystals > 0) parts.push(`💎 ${rewards.crystals.toLocaleString()} เพชร`);
  if (rewards.warmth && rewards.warmth > 0) parts.push(`🔥 ${rewards.warmth.toLocaleString()} อบอุ่น`);
  if (rewards.normalEggs && rewards.normalEggs > 0) parts.push(`🥚 ${rewards.normalEggs.toLocaleString()} ไข่ธรรมดา`);
  if (rewards.goldEggs && rewards.goldEggs > 0) parts.push(`🟡 ${rewards.goldEggs.toLocaleString()} ไข่ทองคำ`);
  if (rewards.towerKeys && rewards.towerKeys > 0) parts.push(`🔑 ${rewards.towerKeys.toLocaleString()} กุญแจหอคอย`);
  if (rewards.dungeonTickets && rewards.dungeonTickets > 0) parts.push(`🎟️ ${rewards.dungeonTickets.toLocaleString()} ตั๋วดันเจี้ยน`);
  if (rewards.enhanceStones && rewards.enhanceStones > 0) parts.push(`🔨 ${rewards.enhanceStones.toLocaleString()} หินเสริมพลัง`);
  if (rewards.arcaneDust && rewards.arcaneDust > 0) parts.push(`🔮 ${rewards.arcaneDust.toLocaleString()} ผงมนตรา`);
  if (rewards.arenaMedals && rewards.arenaMedals > 0) parts.push(`🏅 ${rewards.arenaMedals.toLocaleString()} เหรียญสังเวียน`);
  return parts;
}

function applyGiftRewardsToSave(rewards: GiftRewardPayload): string[] {
  if (rewards.gold && rewards.gold > 0) saveManager.addGold(Math.floor(rewards.gold));
  if (rewards.crystals && rewards.crystals > 0) saveManager.addCrystals(Math.floor(rewards.crystals));
  if (rewards.food && rewards.food > 0) saveManager.addFood(Math.floor(rewards.food));
  if (rewards.warmth && rewards.warmth > 0) saveManager.addWarmth(Math.floor(rewards.warmth));
  if (rewards.normalEggs && rewards.normalEggs > 0) saveManager.addEggs('normal', Math.floor(rewards.normalEggs));
  if (rewards.goldEggs && rewards.goldEggs > 0) saveManager.addEggs('gold', Math.floor(rewards.goldEggs));
  if (rewards.towerKeys && rewards.towerKeys > 0) saveManager.addTowerKeys(Math.floor(rewards.towerKeys));
  if (rewards.dungeonTickets && rewards.dungeonTickets > 0) saveManager.addDungeonTickets(Math.floor(rewards.dungeonTickets));
  if (rewards.enhanceStones && rewards.enhanceStones > 0) saveManager.addEnhanceStones(Math.floor(rewards.enhanceStones));
  if (rewards.arcaneDust && rewards.arcaneDust > 0) saveManager.addArcaneDust(Math.floor(rewards.arcaneDust));
  if (rewards.arenaMedals && rewards.arenaMedals > 0) saveManager.addArenaMedals(Math.floor(rewards.arenaMedals));
  return formatGiftRewardsSummary(rewards);
}

export async function claimPlayerGiftById(giftId: string): Promise<{
  ok: boolean;
  title?: string;
  rewardLabels?: string[];
  error?: string;
}> {
  const acc = authManager.getCurrentAccount();
  if (!acc?.accountId) {
    return { ok: false, error: 'ไม่พบบัญชีผู้เล่นปัจจุบัน' };
  }

  const res = await callPublicRpc<Record<string, unknown>>('player_claim_gift', {
    p_account_id: acc.accountId,
    p_gift_id: giftId,
  });

  if (!res.ok || !res.data || res.data.ok === false) {
    const errMsg = String(res.data?.error || res.error || 'รับของขวัญไม่สำเร็จ');
    if (res.data?.code === 'ALREADY_CLAIMED') {
      cachedPendingGifts = cachedPendingGifts.filter((g) => g.id !== giftId);
      unclaimedGiftsCount = cachedPendingGifts.length;
      emitLiveUpdate();
    }
    return { ok: false, error: errMsg };
  }

  const rewards = (res.data.rewards_json || {}) as GiftRewardPayload;
  const rewardLabels = applyGiftRewardsToSave(rewards);
  cachedPendingGifts = cachedPendingGifts.filter((g) => g.id !== giftId);
  unclaimedGiftsCount = cachedPendingGifts.length;
  emitLiveUpdate();

  return {
    ok: true,
    title: String(res.data.title || 'ของขวัญชดเชย'),
    rewardLabels,
  };
}

/* =========================================================================
   4) Announcements & Slideshow Cache + Read Tracking
   ========================================================================= */

function getReadAnnouncementIds(): Set<string> {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(READ_ANNOUNCEMENTS_KEY) : null;
    if (!raw) return new Set<string>();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set<string>(arr.map(String)) : new Set<string>();
  } catch {
    return new Set<string>();
  }
}

function saveReadAnnouncementIds(ids: Set<string>): void {
  try {
    if (typeof window !== 'undefined') {
      // เก็บสูงสุด 100 รายการล่าสุด
      const list = Array.from(ids).slice(-100);
      window.localStorage?.setItem(READ_ANNOUNCEMENTS_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore storage errors
  }
}

export function isAnnouncementRead(id: string): boolean {
  return getReadAnnouncementIds().has(id);
}

export function markAnnouncementRead(id: string): void {
  const set = getReadAnnouncementIds();
  if (set.has(id)) return;
  set.add(id);
  saveReadAnnouncementIds(set);
  emitLiveUpdate();
}

export function markAllAnnouncementsRead(): void {
  const set = getReadAnnouncementIds();
  let changed = false;
  for (const a of cachedAnnouncements) {
    if (!set.has(a.id)) {
      set.add(a.id);
      changed = true;
    }
  }
  if (changed) {
    saveReadAnnouncementIds(set);
    emitLiveUpdate();
  }
}

export function getCachedAnnouncements(): GameAnnouncement[] {
  return cachedAnnouncements;
}

export function getSlideshowAnnouncements(): GameAnnouncement[] {
  return cachedAnnouncements.filter((a) => a.show_in_slideshow);
}

export function getUnreadAnnouncementCount(): number {
  const readSet = getReadAnnouncementIds();
  return cachedAnnouncements.filter((a) => !readSet.has(a.id)).length;
}

function getLocalTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isLoginPopupDismissedToday(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      window.localStorage?.getItem(POPUP_DISMISSED_DATE_KEY) === getLocalTodayKey()
    );
  } catch {
    return false;
  }
}

export function dismissLoginPopupForToday(): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage?.setItem(POPUP_DISMISSED_DATE_KEY, getLocalTodayKey());
    }
  } catch {
    // ignore
  }
}

export function getLoginPopupAnnouncements(): GameAnnouncement[] {
  if (isLoginPopupDismissedToday()) return [];
  return cachedAnnouncements.filter((a) => a.show_popup_on_login);
}

export async function fetchActiveAnnouncements(force = false): Promise<GameAnnouncement[]> {
  if (!isLiveServicesConfigured()) return cachedAnnouncements;
  const now = Date.now();
  if (!force && announcementsFetchedAt > 0 && now - announcementsFetchedAt < ANNOUNCEMENTS_CACHE_TTL_MS) {
    return cachedAnnouncements;
  }
  if (announcementsInFlight) return announcementsInFlight;

  announcementsInFlight = (async () => {
    try {
      const res = await callPublicRpc<Record<string, unknown>>('get_active_announcements', {});
      if (res.ok && res.data && res.data.ok !== false && Array.isArray(res.data.items)) {
        cachedAnnouncements = res.data.items as GameAnnouncement[];
        announcementsFetchedAt = Date.now();
        emitLiveUpdate();
      }
      return cachedAnnouncements;
    } finally {
      announcementsInFlight = null;
    }
  })();

  return announcementsInFlight;
}

/* =========================================================================
   5) Live Services Initializer (Presence + Announcements Periodic Refresh)
   ========================================================================= */

export function initPlayerLiveServices(): void {
  if (liveServicesInitialized) return;
  liveServicesInitialized = true;

  if (!isLiveServicesConfigured()) return;

  // รายงานสถานะครั้งแรก + โหลดประกาศ + โหลดค่าตั้งค่าเกมกลาง (Live Config) ตอนเปิดเกม
  void reportPlayerPresenceNow({ force: true });
  void fetchActiveAnnouncements(true);
  void fetchAndApplyLiveGameConfig(true);

  if (typeof window !== 'undefined') {
    window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void reportPlayerPresenceNow();
      void fetchActiveAnnouncements(false);
      void fetchAndApplyLiveGameConfig(false);
    }, PRESENCE_PERIODIC_MS);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void reportPlayerPresenceNow();
        void fetchActiveAnnouncements(false);
        void fetchAndApplyLiveGameConfig(false);
      }
    });
  }
}

