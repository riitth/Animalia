/**
 * Global Live Game Config Service (Supabase RPC <-> Local Cache)
 *
 * - ซิงก์ค่าตั้งค่าจากหน้า Admin Console ขึ้นฐานข้อมูลกลาง (Supabase PostgreSQL)
 *   เพื่อให้ทุกเบราว์เซอร์และผู้เล่นทุกคนบน Vercel ได้รับค่าตั้งค่าตรงกันแบบเรียลไทม์:
 *   1. campaign_difficulty  (⚖️ ความยากโหมดเนื้อเรื่อง)
 *   2. enhance_rates        (⚒️ เรทตีบวกเครื่องประดับ)
 *   3. egg_hatch_rates      (🥚 เรทฟักไข่ 100%)
 *   4. shop_price_overrides (🛒 ราคาสินค้า & โควตา)
 *   5. custom_item_icons    (🖼️ ภาพไอคอนไอเท็ม/เครื่องประดับ)
 */

import { getStoredAdminToken, clearStoredAdminToken } from './admin_service';
import {
  saveCampaignDifficultyConfig,
  type CampaignDifficultyConfig,
} from './campaign_manager';
import {
  saveEnhanceRateConfig,
  type EnhanceRateConfig,
} from './equipment_manager';
import {
  saveEggHatchRateConfig,
  type EggHatchRateConfig,
} from './save_manager';
import {
  saveShopPriceOverrides,
  type ShopPriceOverrideMap,
} from './shop_manager';
import { applyRemoteCustomItemIcons } from './storage_manager';
import {
  saveDungeonAdminConfig,
  type DungeonAdminConfig,
} from './dungeon_manager';

export type LiveConfigKey =
  | 'campaign_difficulty'
  | 'enhance_rates'
  | 'egg_hatch_rates'
  | 'shop_price_overrides'
  | 'custom_item_icons'
  | 'dungeon_config';

export interface LiveConfigPushResult {
  ok: boolean;
  synced: boolean;
  offline?: boolean;
  unauthorized?: boolean;
  error?: string;
}

export interface LiveConfigSyncStatus {
  configured: boolean;
  hasAdminToken: boolean;
  hasFetched: boolean;
  cloudKeys: LiveConfigKey[];
  lastUpdatedAt: string | null;
  lastError: string | null;
}

const MIN_FETCH_INTERVAL_MS = 30 * 1000;
let lastFetchedAt = 0;
let inFlightFetch: Promise<boolean> | null = null;
let lastKnownUpdatedAt: string | null = null;
let lastSyncError: string | null = null;
let cloudSyncedKeys = new Set<LiveConfigKey>();

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const url = (env?.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (env?.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

function buildHeaders(anonKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: anonKey,
    'Content-Type': 'application/json',
  };
  // รองรับทั้งคีย์ JWT รุ่นเก่า (eyJ...) และคีย์รุ่นใหม่ของ Supabase (sb_publishable_...)
  if (anonKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

export function isLiveConfigCloudEnabled(): boolean {
  return Boolean(getSupabaseConfig());
}

export function getLiveConfigSyncStatus(): LiveConfigSyncStatus {
  return {
    configured: Boolean(getSupabaseConfig()),
    hasAdminToken: Boolean(getStoredAdminToken()),
    hasFetched: lastFetchedAt > 0,
    cloudKeys: Array.from(cloudSyncedKeys),
    lastUpdatedAt: lastKnownUpdatedAt,
    lastError: lastSyncError,
  };
}

export function renderLiveConfigCloudBannerHtml(targetKey: LiveConfigKey): string {
  const st = getLiveConfigSyncStatus();
  if (!st.configured) {
    return `
      <div class="adm-cloud-status-bar is-offline">
        <span>⚠️ <strong>โหมด Local เท่านั้น:</strong> ยังไม่พบ <code>VITE_SUPABASE_URL</code> / <code>VITE_SUPABASE_ANON_KEY</code> ในการ Build บน Vercel (ค่าที่บันทึกจะอยู่เฉพาะเบราว์เซอร์นี้)</span>
      </div>
    `;
  }
  const hasOnCloud = st.cloudKeys.includes(targetKey);
  const timeLabel = st.lastUpdatedAt
    ? new Date(st.lastUpdatedAt).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })
    : '';
  const authNote = st.hasAdminToken
    ? ''
    : ' • <strong style="color:#b91c1c;">🔒 ยังไม่ได้ล็อกอิน Admin ฝั่งเซิร์ฟเวอร์ (กดบันทึกจะไม่ขึ้นคลาวด์)</strong>';
  const errNote = st.lastError
    ? ` • <span style="color:#b91c1c;">Error: ${st.lastError}</span>`
    : '';

  return `
    <div class="adm-cloud-status-bar ${hasOnCloud ? 'is-synced' : 'is-ready'}">
      <span>
        ${hasOnCloud
          ? `☁️ <strong>บันทึกบน Supabase Cloud แล้ว</strong>${timeLabel ? ` (อัปเดตล่าสุด: ${timeLabel})` : ''} • มีผลทุกเบราว์เซอร์`
          : `☁️ <strong>เชื่อมต่อ Supabase พร้อมใช้งาน</strong> (หมวดนี้ยังใช้ค่าเริ่มต้นในโค้ด — กดบันทึกเพื่อขึ้นคลาวด์)`}${authNote}${errNote}
      </span>
      <button type="button" class="btn btn-xs btn-outline-secondary btn-adm-refresh-cloud-cfg">
        🔄 โหลดจากคลาวด์
      </button>
    </div>
  `;
}

/**
 * ดึงค่าตั้งค่าเกมทั้งหมดจากเซิร์ฟเวอร์กลาง (Supabase) แล้วอัปเดตลงแคชของทุก Manager
 */
export async function fetchAndApplyLiveGameConfig(force = false): Promise<boolean> {
  const cfg = getSupabaseConfig();
  if (!cfg) return false;

  const now = Date.now();
  if (!force && lastFetchedAt > 0 && now - lastFetchedAt < MIN_FETCH_INTERVAL_MS) {
    return false;
  }
  if (inFlightFetch) return inFlightFetch;

  inFlightFetch = (async () => {
    try {
      const res = await fetch(`${cfg.url}/rest/v1/rpc/get_game_live_config`, {
        method: 'POST',
        headers: buildHeaders(cfg.anonKey),
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        lastSyncError = txt.includes('get_game_live_config')
          ? 'ยังไม่ได้รัน supabase/game_live_config.sql'
          : `HTTP ${res.status}`;
        return false;
      }
      const json = (await res.json()) as {
        ok?: boolean;
        configs?: Record<string, unknown>;
        updated_at?: string | null;
      };
      if (!json || json.ok === false || !json.configs) {
        lastSyncError = 'รูปแบบข้อมูลจาก get_game_live_config ไม่ถูกต้อง';
        return false;
      }

      lastFetchedAt = Date.now();
      lastSyncError = null;
      const remoteUpdatedAt = json.updated_at || null;
      const changed = remoteUpdatedAt !== lastKnownUpdatedAt || force;
      lastKnownUpdatedAt = remoteUpdatedAt;

      const configs = json.configs;
      const nextKeys = new Set<LiveConfigKey>();

      if (configs.campaign_difficulty && typeof configs.campaign_difficulty === 'object') {
        nextKeys.add('campaign_difficulty');
        saveCampaignDifficultyConfig(configs.campaign_difficulty as Partial<CampaignDifficultyConfig>);
      }
      if (configs.enhance_rates && typeof configs.enhance_rates === 'object') {
        nextKeys.add('enhance_rates');
        saveEnhanceRateConfig(configs.enhance_rates as Partial<EnhanceRateConfig>);
      }
      if (configs.egg_hatch_rates && typeof configs.egg_hatch_rates === 'object') {
        nextKeys.add('egg_hatch_rates');
        saveEggHatchRateConfig(configs.egg_hatch_rates as Partial<EggHatchRateConfig>);
      }
      if (configs.shop_price_overrides && typeof configs.shop_price_overrides === 'object') {
        nextKeys.add('shop_price_overrides');
        saveShopPriceOverrides(configs.shop_price_overrides as ShopPriceOverrideMap);
      }
      if (configs.custom_item_icons && typeof configs.custom_item_icons === 'object') {
        nextKeys.add('custom_item_icons');
        applyRemoteCustomItemIcons(configs.custom_item_icons as Record<string, string>);
      }
      if (configs.dungeon_config && typeof configs.dungeon_config === 'object') {
        nextKeys.add('dungeon_config');
        saveDungeonAdminConfig(configs.dungeon_config as Partial<DungeonAdminConfig>);
      }
      cloudSyncedKeys = nextKeys;

      if (changed && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('animalia:live-config-updated', { detail: { updatedAt: remoteUpdatedAt } }));
      }
      return true;
    } catch (err) {
      lastSyncError = err instanceof Error ? err.message : 'เชื่อมต่อ Supabase ไม่สำเร็จ';
      return false;
    } finally {
      inFlightFetch = null;
    }
  })();

  return inFlightFetch;
}

/**
 * บันทึกหรือรีเซ็ตค่าตั้งค่าหมวดที่ระบุขึ้นฐานข้อมูลกลาง (ต้องยืนยัน Admin Token)
 * - value = null หมายถึงลบ override เพื่อคืนค่าเริ่มต้น
 */
export async function pushAdminLiveConfig(
  key: LiveConfigKey,
  value: unknown | null
): Promise<LiveConfigPushResult> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return {
      ok: true,
      synced: false,
      offline: true,
      error: 'ยังไม่ได้ตั้งค่า Supabase (VITE_SUPABASE_URL/KEY) — บันทึกไว้ในเบราว์เซอร์นี้ชั่วคราว',
    };
  }

  const token = getStoredAdminToken();
  if (!token) {
    lastSyncError = 'ยังไม่ได้ยืนยันตัวตนแอดมินฝั่งเซิร์ฟเวอร์';
    return {
      ok: false,
      synced: false,
      unauthorized: true,
      error: 'ยังไม่ได้ยืนยันตัวตนแอดมินฝั่งเซิร์ฟเวอร์ (กรุณาล็อกอิน Admin ใหม่เพื่อซิงก์ขึ้นคลาวด์)',
    };
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/admin_set_game_live_config`, {
      method: 'POST',
      headers: buildHeaders(cfg.anonKey),
      body: JSON.stringify({
        p_token: token,
        p_key: key,
        p_value: value,
      }),
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      const errMsg = txt.includes('admin_set_game_live_config')
        ? 'ยังไม่ได้รันสคริปต์ supabase/game_live_config.sql บน Supabase'
        : txt || `HTTP ${res.status}`;
      lastSyncError = errMsg;
      return {
        ok: false,
        synced: false,
        error: errMsg,
      };
    }

    const raw = (await res.json()) as Record<string, unknown>;
    if (!raw || raw.ok === false) {
      if (raw?.code === 'UNAUTHORIZED_ADMIN') {
        clearStoredAdminToken();
        lastSyncError = String(raw?.error || 'เซสชันแอดมินหมดอายุ');
        return {
          ok: false,
          synced: false,
          unauthorized: true,
          error: String(raw?.error || 'เซสชันแอดมินหมดอายุ กรุณาล็อกอินใหม่'),
        };
      }
      lastSyncError = String(raw?.error || 'ซิงก์การตั้งค่าขึ้นเซิร์ฟเวอร์ไม่สำเร็จ');
      return {
        ok: false,
        synced: false,
        error: lastSyncError,
      };
    }

    lastSyncError = null;
    lastFetchedAt = Date.now();
    lastKnownUpdatedAt = raw.updated_at ? String(raw.updated_at) : new Date().toISOString();
    if (value === null) {
      cloudSyncedKeys.delete(key);
    } else {
      cloudSyncedKeys.add(key);
    }
    return { ok: true, synced: true };
  } catch (err) {
    lastSyncError = err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้';
    return {
      ok: false,
      synced: false,
      error: lastSyncError,
    };
  }
}
