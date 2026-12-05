/**
 * Admin Back-Office Service (Supabase Server-Side RPC Client)
 *
 * - สื่อสารกับฟังก์ชัน RPC แอดมินทั้งหมดใน supabase/admin_backoffice.sql
 * - เก็บ admin_session_token ไว้ใน sessionStorage (ล็อกอัตโนมัติเมื่อปิดแท็บ)
 * - ทุกคำสั่งผ่านการตรวจสอบ Token และสิทธิ์ระดับเซิร์ฟเวอร์ (SECURITY DEFINER + RLS)
 */

import type { PlayerSaveData } from './save_manager';
import type {
  AnnouncementBannerTheme,
  AnnouncementCategory,
  GiftRewardPayload,
} from './announcement_service';

export const ADMIN_TOKEN_STORAGE_KEY = 'animalia_admin_token_v1';
export const ADMIN_SESSION_FLAG_KEY = 'animalia_admin_session_v1';

export interface AdminApiResult<T = unknown> {
  ok: boolean;
  offline?: boolean;
  unauthorized?: boolean;
  code?: string;
  error?: string;
  data?: T;
}

export interface AdminDashboardStats {
  totalPlayers: number;
  emailPlayers: number;
  guestPlayers: number;
  active24h: number;
  new7d: number;
  bannedCount: number;
  activeAnnouncements: number;
  activeGifts: number;
}

export type AdminPlayerFilter = 'all' | 'email' | 'guest' | 'active24h' | 'banned';

export interface AdminPlayerRow {
  account_id: string;
  account_type: 'email' | 'guest';
  has_cloud_save: boolean;
  display_name: string;
  email: string | null;
  player_level: number;
  save_version: number;
  cleared_stages_count: number;
  owned_heroes_count: number;
  gold: number;
  crystals: number;
  is_banned: boolean;
  ban_reason: string | null;
  banned_until: string | null;
  last_seen_at: string | null;
  cloud_updated_at: string | null;
  created_at: string | null;
}

export interface AdminPlayerListResponse {
  total: number;
  limit: number;
  offset: number;
  items: AdminPlayerRow[];
}

export interface AdminPlayerDetail extends AdminPlayerRow {
  banned_at: string | null;
  save_json: PlayerSaveData | null;
  recent_gifts: Array<{
    id: string;
    is_global: boolean;
    title: string;
    rewards_json: GiftRewardPayload;
    claimed: boolean;
    created_at: string;
  }>;
  recent_logs: Array<{
    id: number;
    action: string;
    detail_json: Record<string, unknown>;
    created_at: string;
  }>;
}

export interface AdminGiftRecord {
  id: string;
  target_account_id: string | null;
  title: string;
  message: string;
  rewards_json: GiftRewardPayload;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
  claim_count: number;
}

export interface AdminAnnouncementRecord {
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
  is_active: boolean;
  show_in_slideshow: boolean;
  show_popup_on_login: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminAnnouncementInput {
  id?: string | null;
  title: string;
  subtitle: string;
  body: string;
  category: AnnouncementCategory;
  imageUrl?: string | null;
  imageLinkUrl?: string | null;
  bannerTheme: AnnouncementBannerTheme;
  actionLabel?: string | null;
  actionTab?: string | null;
  priority?: number;
  isActive: boolean;
  showInSlideshow: boolean;
  showPopupOnLogin: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface AdminAuditLogRow {
  id: number;
  action: string;
  target_id: string | null;
  detail_json: Record<string, unknown>;
  created_at: string;
}

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const rawUrl = (env?.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const rawKey = (env?.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!rawUrl || !rawKey) return null;
  return { url: rawUrl, anonKey: rawKey };
}

export function isAdminBackendConfigured(): boolean {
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

export function getStoredAdminToken(): string {
  try {
    return typeof window !== 'undefined'
      ? (window.sessionStorage?.getItem(ADMIN_TOKEN_STORAGE_KEY) || '').trim()
      : '';
  } catch {
    return '';
  }
}

export function setStoredAdminToken(token: string): void {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage?.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
      window.sessionStorage?.setItem(ADMIN_SESSION_FLAG_KEY, '1');
    }
  } catch {
    // ignore storage errors
  }
}

export function clearStoredAdminToken(): void {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage?.removeItem(ADMIN_TOKEN_STORAGE_KEY);
      window.sessionStorage?.removeItem(ADMIN_SESSION_FLAG_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function callAdminRpc<T = Record<string, unknown>>(
  fnName: string,
  body: Record<string, unknown>,
  opts?: { requireToken?: boolean }
): Promise<AdminApiResult<T>> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, offline: true, error: 'ยังไม่ได้ตั้งค่าการเชื่อมต่อ Supabase (VITE_SUPABASE_URL / KEY)' };
  }

  const payload: Record<string, unknown> = { ...body };
  if (opts?.requireToken !== false) {
    const token = getStoredAdminToken();
    if (!token) {
      return {
        ok: false,
        unauthorized: true,
        code: 'UNAUTHORIZED_ADMIN',
        error: 'ยังไม่ได้ยืนยันตัวตนแอดมินฝั่งเซิร์ฟเวอร์ กรุณาล็อกอินใหม่',
      };
    }
    payload.p_token = token;
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: buildHeaders(cfg.anonKey),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return { ok: false, error: txt || `HTTP ${res.status}` };
    }

    const raw = (await res.json()) as Record<string, unknown>;
    if (!raw || raw.ok === false) {
      const code = raw?.code ? String(raw.code) : undefined;
      if (code === 'UNAUTHORIZED_ADMIN') {
        clearStoredAdminToken();
        return {
          ok: false,
          unauthorized: true,
          code,
          error: String(raw?.error || 'เซสชันแอดมินหมดอายุ กรุณาล็อกอินใหม่'),
        };
      }
      return {
        ok: false,
        code,
        error: String(raw?.error || 'คำสั่งหลังบ้านไม่สำเร็จ'),
      };
    }

    return { ok: true, data: raw as unknown as T };
  } catch (err) {
    return {
      ok: false,
      offline: true,
      error: err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้',
    };
  }
}

/* =========================================================================
   1) Admin Authentication
   ========================================================================= */

export async function adminServerLogin(pin: string): Promise<AdminApiResult<{ token: string; expiresAt: string }>> {
  const res = await callAdminRpc<Record<string, unknown>>(
    'admin_login',
    { p_pin: pin },
    { requireToken: false }
  );
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, code: res.code, error: res.error };
  }
  const token = String(res.data.token || '');
  const expiresAt = String(res.data.expires_at || '');
  if (!token) {
    return { ok: false, error: 'ไม่ได้รับโทเคนยืนยันตัวตนจากเซิร์ฟเวอร์' };
  }
  setStoredAdminToken(token);
  return { ok: true, data: { token, expiresAt } };
}

export async function adminServerVerifySession(): Promise<AdminApiResult<{ expiresAt: string }>> {
  const token = getStoredAdminToken();
  if (!token) {
    return { ok: false, unauthorized: true, error: 'ไม่มีเซสชันแอดมิน' };
  }
  const res = await callAdminRpc<Record<string, unknown>>(
    'admin_verify_session',
    { p_token: token },
    { requireToken: false }
  );
  if (!res.ok || !res.data) {
    if (!res.offline) clearStoredAdminToken();
    return { ok: false, offline: res.offline, unauthorized: !res.offline, error: res.error };
  }
  return { ok: true, data: { expiresAt: String(res.data.expires_at || '') } };
}

export async function adminServerLogout(): Promise<void> {
  const token = getStoredAdminToken();
  clearStoredAdminToken();
  if (!token || !isAdminBackendConfigured()) return;
  await callAdminRpc('admin_logout', { p_token: token }, { requireToken: false });
}

export async function adminServerChangePin(oldPin: string, newPin: string): Promise<AdminApiResult<void>> {
  const res = await callAdminRpc('admin_change_pin', {
    p_old_pin: oldPin,
    p_new_pin: newPin,
  });
  return {
    ok: res.ok,
    offline: res.offline,
    unauthorized: res.unauthorized,
    code: res.code,
    error: res.error,
  };
}

/* =========================================================================
   2) Dashboard KPI & Player Management
   ========================================================================= */

export async function adminFetchDashboardStats(): Promise<AdminApiResult<AdminDashboardStats>> {
  const res = await callAdminRpc<Record<string, unknown>>('admin_get_dashboard_stats', {});
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, unauthorized: res.unauthorized, error: res.error };
  }
  const d = res.data;
  return {
    ok: true,
    data: {
      totalPlayers: Number(d.total_players) || 0,
      emailPlayers: Number(d.email_players) || 0,
      guestPlayers: Number(d.guest_players) || 0,
      active24h: Number(d.active_24h) || 0,
      new7d: Number(d.new_7d) || 0,
      bannedCount: Number(d.banned_count) || 0,
      activeAnnouncements: Number(d.active_announcements) || 0,
      activeGifts: Number(d.active_gifts) || 0,
    },
  };
}

export async function adminFetchPlayers(params?: {
  search?: string;
  filter?: AdminPlayerFilter;
  limit?: number;
  offset?: number;
}): Promise<AdminApiResult<AdminPlayerListResponse>> {
  const res = await callAdminRpc<Record<string, unknown>>('admin_list_players', {
    p_search: params?.search ?? '',
    p_filter: params?.filter ?? 'all',
    p_limit: params?.limit ?? 30,
    p_offset: params?.offset ?? 0,
  });
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, unauthorized: res.unauthorized, error: res.error };
  }
  const d = res.data;
  return {
    ok: true,
    data: {
      total: Number(d.total) || 0,
      limit: Number(d.limit) || 30,
      offset: Number(d.offset) || 0,
      items: Array.isArray(d.items) ? (d.items as AdminPlayerRow[]) : [],
    },
  };
}

export async function adminFetchPlayerDetail(accountId: string): Promise<AdminApiResult<AdminPlayerDetail>> {
  const res = await callAdminRpc<AdminPlayerDetail>('admin_get_player_detail', {
    p_account_id: accountId,
  });
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, unauthorized: res.unauthorized, error: res.error };
  }
  return { ok: true, data: res.data };
}

export async function adminSetPlayerBan(params: {
  accountId: string;
  isBanned: boolean;
  reason?: string | null;
  durationHours?: number | null;
}): Promise<AdminApiResult<void>> {
  const res = await callAdminRpc('admin_set_player_ban', {
    p_account_id: params.accountId,
    p_is_banned: params.isBanned,
    p_reason: params.reason ?? null,
    p_duration_hours: params.durationHours ?? null,
  });
  return {
    ok: res.ok,
    offline: res.offline,
    unauthorized: res.unauthorized,
    error: res.error,
  };
}

export async function adminForceLogoutPlayer(accountId: string): Promise<AdminApiResult<void>> {
  const res = await callAdminRpc('admin_force_logout_player', {
    p_account_id: accountId,
  });
  return {
    ok: res.ok,
    offline: res.offline,
    unauthorized: res.unauthorized,
    error: res.error,
  };
}

export async function adminResetPlayerPassword(params: {
  accountId: string;
  newPassword: string;
  reason?: string;
}): Promise<AdminApiResult<{ account_id?: string; email?: string; display_name?: string }>> {
  const res = await callAdminRpc('admin_reset_player_password', {
    p_account_id: params.accountId,
    p_new_password: params.newPassword,
    p_reason: params.reason || '',
  });
  return {
    ok: res.ok,
    data: res.ok
      ? {
          account_id: res.data?.account_id ? String(res.data.account_id) : undefined,
          email: res.data?.email ? String(res.data.email) : undefined,
          display_name: res.data?.display_name ? String(res.data.display_name) : undefined,
        }
      : undefined,
    offline: res.offline,
    unauthorized: res.unauthorized,
    error: res.error,
  };
}

/* =========================================================================
   3) Compensation / Gifts Mail Management
   ========================================================================= */

export async function adminSendGift(params: {
  targetAccountId?: string | null;
  title: string;
  message: string;
  rewards: GiftRewardPayload;
  expiresDays?: number;
}): Promise<AdminApiResult<{ giftId: string; expiresAt: string | null }>> {
  const res = await callAdminRpc<Record<string, unknown>>('admin_send_gift', {
    p_target_account_id: params.targetAccountId?.trim() || null,
    p_title: params.title,
    p_message: params.message,
    p_rewards_json: params.rewards,
    p_expires_days: params.expiresDays ?? 30,
  });
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, unauthorized: res.unauthorized, error: res.error };
  }
  return {
    ok: true,
    data: {
      giftId: String(res.data.gift_id || ''),
      expiresAt: res.data.expires_at ? String(res.data.expires_at) : null,
    },
  };
}

export async function adminFetchGifts(limit = 40): Promise<AdminApiResult<AdminGiftRecord[]>> {
  const res = await callAdminRpc<Record<string, unknown>>('admin_list_gifts', {
    p_limit: limit,
  });
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, unauthorized: res.unauthorized, error: res.error };
  }
  return {
    ok: true,
    data: Array.isArray(res.data.items) ? (res.data.items as AdminGiftRecord[]) : [],
  };
}

export async function adminRevokeGift(giftId: string): Promise<AdminApiResult<void>> {
  const res = await callAdminRpc('admin_revoke_gift', {
    p_gift_id: giftId,
  });
  return {
    ok: res.ok,
    offline: res.offline,
    unauthorized: res.unauthorized,
    error: res.error,
  };
}

/* =========================================================================
   4) Announcements & Slideshow Management
   ========================================================================= */

export async function adminFetchAnnouncements(): Promise<AdminApiResult<AdminAnnouncementRecord[]>> {
  const res = await callAdminRpc<Record<string, unknown>>('admin_list_announcements', {});
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, unauthorized: res.unauthorized, error: res.error };
  }
  return {
    ok: true,
    data: Array.isArray(res.data.items) ? (res.data.items as AdminAnnouncementRecord[]) : [],
  };
}

export async function adminUpsertAnnouncement(
  input: AdminAnnouncementInput
): Promise<AdminApiResult<{ id: string }>> {
  const res = await callAdminRpc<Record<string, unknown>>('admin_upsert_announcement', {
    p_id: input.id || null,
    p_title: input.title,
    p_subtitle: input.subtitle,
    p_body: input.body,
    p_category: input.category,
    p_image_url: input.imageUrl?.trim() || null,
    p_image_link_url: input.imageLinkUrl?.trim() || null,
    p_banner_theme: input.bannerTheme,
    p_action_label: input.actionLabel?.trim() || null,
    p_action_tab: input.actionTab?.trim() || null,
    p_priority: input.priority ?? 100,
    p_is_active: input.isActive,
    p_show_in_slideshow: input.showInSlideshow,
    p_show_popup_on_login: input.showPopupOnLogin,
    p_starts_at: input.startsAt || null,
    p_ends_at: input.endsAt || null,
  });
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, unauthorized: res.unauthorized, error: res.error };
  }
  return { ok: true, data: { id: String(res.data.id || '') } };
}

export async function adminDeleteAnnouncement(id: string): Promise<AdminApiResult<void>> {
  const res = await callAdminRpc('admin_delete_announcement', {
    p_id: id,
  });
  return {
    ok: res.ok,
    offline: res.offline,
    unauthorized: res.unauthorized,
    error: res.error,
  };
}

/* =========================================================================
   5) Audit Logs
   ========================================================================= */

export async function adminFetchAuditLogs(limit = 50): Promise<AdminApiResult<AdminAuditLogRow[]>> {
  const res = await callAdminRpc<Record<string, unknown>>('admin_list_audit_logs', {
    p_limit: limit,
  });
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, unauthorized: res.unauthorized, error: res.error };
  }
  return {
    ok: true,
    data: Array.isArray(res.data.items) ? (res.data.items as AdminAuditLogRow[]) : [],
  };
}

