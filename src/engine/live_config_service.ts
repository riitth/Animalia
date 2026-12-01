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

export type LiveConfigKey =
  | 'campaign_difficulty'
  | 'enhance_rates'
  | 'egg_hatch_rates'
  | 'shop_price_overrides'
  | 'custom_item_icons';

export interface LiveConfigPushResult {
  ok: boolean;
  synced: boolean;
  offline?: boolean;
  unauthorized?: boolean;
  error?: string;
}

const MIN_FETCH_INTERVAL_MS = 30 * 1000;
let lastFetchedAt = 0;
let inFlightFetch: Promise<boolean> | null = null;
let lastKnownUpdatedAt: string | null = null;

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const url = env?.VITE_SUPABASE_URL?.trim();
  const anonKey = env?.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

function buildHeaders(anonKey: string): Record<string, string> {
  return {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    'Content-Type': 'application/json',
  };
}

export function isLiveConfigCloudEnabled(): boolean {
  return Boolean(getSupabaseConfig());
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
      if (!res.ok) return false;
      const json = (await res.json()) as {
        ok?: boolean;
        configs?: Record<string, unknown>;
        updated_at?: string | null;
      };
      if (!json || json.ok === false || !json.configs) return false;

      lastFetchedAt = Date.now();
      const remoteUpdatedAt = json.updated_at || null;
      const changed = remoteUpdatedAt !== lastKnownUpdatedAt || force;
      lastKnownUpdatedAt = remoteUpdatedAt;

      const configs = json.configs;

      if (configs.campaign_difficulty && typeof configs.campaign_difficulty === 'object') {
        saveCampaignDifficultyConfig(configs.campaign_difficulty as Partial<CampaignDifficultyConfig>);
      }
      if (configs.enhance_rates && typeof configs.enhance_rates === 'object') {
        saveEnhanceRateConfig(configs.enhance_rates as Partial<EnhanceRateConfig>);
      }
      if (configs.egg_hatch_rates && typeof configs.egg_hatch_rates === 'object') {
        saveEggHatchRateConfig(configs.egg_hatch_rates as Partial<EggHatchRateConfig>);
      }
      if (configs.shop_price_overrides && typeof configs.shop_price_overrides === 'object') {
        saveShopPriceOverrides(configs.shop_price_overrides as ShopPriceOverrideMap);
      }
      if (configs.custom_item_icons && typeof configs.custom_item_icons === 'object') {
        applyRemoteCustomItemIcons(configs.custom_item_icons as Record<string, string>);
      }

      if (changed && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('animalia:live-config-updated', { detail: { updatedAt: remoteUpdatedAt } }));
      }
      return true;
    } catch {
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
      error: 'ยังไม่ได้ตั้งค่า Supabase — บันทึกไว้ในเบราว์เซอร์นี้ชั่วคราว',
    };
  }

  const token = getStoredAdminToken();
  if (!token) {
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
      return {
        ok: false,
        synced: false,
        error: txt.includes('admin_set_game_live_config')
          ? 'ยังไม่ได้รันสคริปต์ supabase/game_live_config.sql บน Supabase'
          : txt || `HTTP ${res.status}`,
      };
    }

    const raw = (await res.json()) as Record<string, unknown>;
    if (!raw || raw.ok === false) {
      if (raw?.code === 'UNAUTHORIZED_ADMIN') {
        clearStoredAdminToken();
        return {
          ok: false,
          synced: false,
          unauthorized: true,
          error: String(raw?.error || 'เซสชันแอดมินหมดอายุ กรุณาล็อกอินใหม่'),
        };
      }
      return {
        ok: false,
        synced: false,
        error: String(raw?.error || 'ซิงก์การตั้งค่าขึ้นเซิร์ฟเวอร์ไม่สำเร็จ'),
      };
    }

    lastKnownUpdatedAt = raw.updated_at ? String(raw.updated_at) : new Date().toISOString();
    return { ok: true, synced: true };
  } catch (err) {
    return {
      ok: false,
      synced: false,
      error: err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้',
    };
  }
}
