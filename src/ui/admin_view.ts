/**
 * Admin Back-Office Console (ระบบจัดการหลังบ้านสำหรับผู้ดูแลระบบ)
 *
 * ศูนย์รวมเครื่องมือหลังบ้านสำหรับแอดมินและผู้พัฒนา:
 * - ยืนยันตัวตนผ่าน Supabase Server-Side Auth (bcrypt + 12h session token) เมื่อเชื่อมต่อ Supabase
 *   และรองรับ Fallback รหัสผ่านท้องถิ่น (VITE_ADMIN_PIN) เมื่อรันแบบออฟไลน์
 * - 📊 ภาพรวมระบบ & เครื่องมือทดสอบแอดมิน (เปลี่ยนรหัสผ่านแอดมิน, สำรองเซฟ, QA Toolkit)
 * - 👥 ติดตามผู้เล่นทั้ง Email & Guest, ดูเซฟล่าสุด, แบน/ปลดแบน, ส่งของชดเชย & Audit Log
 * - 📢 จัดการประกาศข่าวสาร & แบนเนอร์ Slideshow ในหน้าเกมเพลย์พร้อม Live Preview
 * - 🎨 สตูดิโอจัดการสไปรต์ (Sprite Studio)
 * - 🎧 สตูดิโอจัดการเสียง (Audio Studio)
 * - 🥊 ทางลัดเข้าสู่สนามประลอง Sandbox
 */

import { saveManager, type PlayerSaveData } from '../engine/save_manager';
import { authManager } from '../engine/auth_manager';
import { campaignManager } from '../engine/campaign_manager';
import { ALL_AUDIO_SLOTS, audioManager } from '../engine/audio_manager';
import { isOnlinePvpConfigured } from '../engine/pvp_online_service';
import {
  isCloudSaveConfigured,
  syncCurrentAccountToCloudNow,
} from '../engine/cloud_save_service';
import {
  isAdminBackendConfigured,
  getStoredAdminToken,
  clearStoredAdminToken,
  adminServerLogin,
  adminServerLogout,
  adminServerChangePin,
} from '../engine/admin_service';
import { ACTIVE_SPRITE_IDS } from './pet_sprites';
import {
  renderSpriteStudioViewHtml,
  bindSpriteStudioEvents,
} from './sprite_studio_view';
import {
  renderAudioStudioViewHtml,
  bindAudioStudioEvents,
} from './audio_studio_view';
import {
  renderAdminPlayersPanelHtml,
  bindAdminPlayersPanelEvents,
  resetAdminPlayersPanelCache,
} from './admin_players_panel';
import {
  renderAdminAnnouncementsPanelHtml,
  bindAdminAnnouncementsPanelEvents,
  resetAdminAnnouncementsPanelCache,
} from './admin_announcements_panel';
import {
  renderAdminDifficultyPanelHtml,
  bindAdminDifficultyPanelEvents,
} from './admin_difficulty_panel';
import {
  renderAdminEnhancePanelHtml,
  bindAdminEnhancePanelEvents,
} from './admin_enhance_panel';
import {
  renderAdminShopItemsPanelHtml,
  bindAdminShopItemsPanelEvents,
} from './admin_shop_items_panel';
import {
  renderAdminEggRatesPanelHtml,
  bindAdminEggRatesPanelEvents,
} from './admin_egg_rates_panel';
import {
  renderAdminDungeonPanelHtml,
  bindAdminDungeonPanelEvents,
} from './admin_dungeon_panel';
import {
  renderAdminVfxTesterPanelHtml,
  bindAdminVfxTesterEvents,
  cleanupAdminVfxTester,
} from './admin_vfx_tester_panel';
import {
  renderAdminStatusVfxTesterPanelHtml,
  bindAdminStatusVfxTesterEvents,
  cleanupAdminStatusVfxTester,
} from './admin_status_vfx_tester_panel';
import { fetchAndApplyLiveGameConfig } from '../engine/live_config_service';
import { showToast } from './toast';

export type AdminSubTab =
  | 'overview'
  | 'players'
  | 'announcements'
  | 'difficulty'
  | 'dungeons'
  | 'enhance_rates'
  | 'egg_rates'
  | 'shop_items'
  | 'sprites'
  | 'audio_studio'
  | 'vfx_tester'
  | 'status_vfx_tester'
  | 'sandbox';

export const ADMIN_SESSION_STORAGE_KEY = 'animalia_admin_session_v1';
const ADMIN_SUBTAB_STORAGE_KEY = 'animalia_admin_subtab_v1';
const DEFAULT_DEV_ADMIN_PIN = 'animalia2026';

let activeAdminTab: AdminSubTab = loadStoredAdminSubTab();
let lastPinError = '';
let isLoggingIn = false;
let isCloudSyncingNow = false;
let isChangingPin = false;

function getExpectedLocalAdminPin(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const configured = env?.VITE_ADMIN_PIN?.trim();
  return configured && configured.length > 0 ? configured : DEFAULT_DEV_ADMIN_PIN;
}

function isDevEnvironment(): boolean {
  const env = (import.meta as unknown as { env?: { DEV?: boolean } }).env;
  return Boolean(env?.DEV);
}

function loadStoredAdminSubTab(): AdminSubTab {
  try {
    const saved = typeof window !== 'undefined' ? window.sessionStorage?.getItem(ADMIN_SUBTAB_STORAGE_KEY) : null;
    if (
      saved === 'overview' ||
      saved === 'players' ||
      saved === 'announcements' ||
      saved === 'difficulty' ||
      saved === 'dungeons' ||
      saved === 'enhance_rates' ||
      saved === 'egg_rates' ||
      saved === 'shop_items' ||
      saved === 'sprites' ||
      saved === 'audio_studio' ||
      saved === 'vfx_tester' ||
      saved === 'status_vfx_tester' ||
      saved === 'sandbox'
    ) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'overview';
}

export function getActiveAdminTab(): AdminSubTab {
  return activeAdminTab;
}

export function setActiveAdminTab(tab: AdminSubTab): void {
  activeAdminTab = tab;
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage?.setItem(ADMIN_SUBTAB_STORAGE_KEY, tab);
    }
  } catch {
    // ignore storage errors
  }
}

export function isAdminUnlocked(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (isAdminBackendConfigured()) {
      return Boolean(getStoredAdminToken());
    }
    return window.sessionStorage?.getItem(ADMIN_SESSION_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function unlockLocalAdminSession(pin: string): boolean {
  if (pin.trim() === getExpectedLocalAdminPin()) {
    lastPinError = '';
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage?.setItem(ADMIN_SESSION_STORAGE_KEY, '1');
      }
    } catch {
      // ignore storage errors
    }
    return true;
  }
  lastPinError = 'รหัสผ่านแอดมินไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง';
  return false;
}

export function lockAdminSession(): void {
  lastPinError = '';
  clearStoredAdminToken();
  resetAdminPlayersPanelCache();
  resetAdminAnnouncementsPanelCache();
}

/** ตรวจสอบว่า URL ปัจจุบันร้องขอเข้าสู่หน้าแอดมิน (?admin=1 หรือ #admin) หรือไม่ */
export function isAdminUrlRequested(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const adminParam = (params.get('admin') || '').toLowerCase();
    if (adminParam === '1' || adminParam === 'true' || adminParam === 'yes') {
      return true;
    }
    const hash = (window.location.hash || '').toLowerCase();
    return hash === '#admin' || hash.startsWith('#admin/');
  } catch {
    return false;
  }
}

/** ล้างพารามิเตอร์ ?admin=1 / #admin ออกจากแถบ URL เมื่อกดออกกลับสู่หน้าเกมปกติ */
function clearAdminUrlMarkers(): void {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  try {
    const url = new URL(window.location.href);
    let changed = false;
    if (url.searchParams.has('admin')) {
      url.searchParams.delete('admin');
      changed = true;
    }
    if (url.hash.toLowerCase() === '#admin' || url.hash.toLowerCase().startsWith('#admin/')) {
      url.hash = '';
      changed = true;
    }
    if (changed) {
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  } catch {
    // ignore history API errors
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function estimateSaveSizeKb(save: PlayerSaveData): string {
  try {
    const bytes = new Blob([JSON.stringify(save)]).size;
    return (bytes / 1024).toFixed(1);
  } catch {
    return (JSON.stringify(save).length / 1024).toFixed(1);
  }
}

function renderAdminPinGateHtml(): string {
  const envBadge = isDevEnvironment() ? 'DEV MODE' : 'PRODUCTION';
  const serverAuth = isAdminBackendConfigured();
  const pinHint = serverAuth
    ? 'ยืนยันตัวตนฝั่งเซิร์ฟเวอร์ Supabase (bcrypt + Token อายุ 12 ชม.) เปลี่ยนรหัสผ่านได้ในหน้าภาพรวม'
    : 'โหมด Local Offline: ตรวจรหัสผ่านผ่าน VITE_ADMIN_PIN (เชื่อมต่อ Supabase เพื่อเปิดใช้งานระบบผู้เล่นและประกาศ)';

  return `
    <div class="admin-gate-wrapper">
      <div class="admin-gate-card">
        <div class="admin-gate-badge-row">
          <span class="admin-env-pill ${isDevEnvironment() ? 'is-dev' : 'is-prod'}">${envBadge}</span>
          <span class="admin-secure-pill">${serverAuth ? '🔐 Server-Side Auth' : '🔒 Local Admin Only'}</span>
        </div>
        <div class="admin-gate-icon" aria-hidden="true">🛡️</div>
        <h2 class="admin-gate-title">ระบบจัดการหลังบ้าน (Admin Console)</h2>
        <p class="admin-gate-desc">
          พื้นที่สำหรับผู้ดูแลระบบและทีมพัฒนา เพื่อติดตามผู้เล่น แบน/ส่งของชดเชย จัดการประกาศ Slideshow สไปรต์ และสตูดิโอเสียง
        </p>

        <form class="admin-gate-form" id="admin-pin-form" autocomplete="off">
          <label class="admin-gate-label" for="admin-pin-input">รหัสผ่านผู้ดูแลระบบ (Admin PIN)</label>
          <div class="admin-pin-input-row">
            <input
              type="password"
              id="admin-pin-input"
              class="admin-pin-input"
              placeholder="กรอกรหัสผ่านแอดมิน..."
              autocomplete="off"
              ${isLoggingIn ? 'disabled' : ''}
              required
            />
            <button
              type="button"
              class="btn btn-sm btn-outline-secondary"
              id="btn-admin-toggle-pin"
              title="แสดง/ซ่อนรหัสผ่าน"
            >
              👁️
            </button>
          </div>
          ${lastPinError ? `<div class="admin-gate-error">⚠️ ${escapeHtml(lastPinError)}</div>` : ''}
          <div class="admin-gate-actions">
            <button type="submit" class="btn btn-primary admin-btn-unlock" ${isLoggingIn ? 'disabled' : ''}>
              ${isLoggingIn ? '⏳ กำลังตรวจสอบสิทธิ์กับเซิร์ฟเวอร์...' : '🔓 เข้าสู่ระบบจัดการหลังบ้าน'}
            </button>
            <button type="button" class="btn btn-outline-secondary" id="btn-admin-gate-back">
              🏠 กลับหน้าเกมปกติ
            </button>
          </div>
        </form>

        <div class="admin-gate-footnote">
          <div>💡 ${escapeHtml(pinHint)}</div>
          <div>⏱️ ระบบจะล็อกอัตโนมัติเมื่อปิดแท็บเบราว์เซอร์นี้</div>
        </div>
      </div>
    </div>
  `;
}

function renderAdminOverviewHtml(): string {
  const save = saveManager.getData();
  const activeAcc = authManager.getCurrentAccount();
  const cloudConfigured = isCloudSaveConfigured();
  const pvpConfigured = isOnlinePvpConfigured();
  const spriteCount = ACTIVE_SPRITE_IDS.size;
  const audioCounts = audioManager.getCustomTrackCount();
  const totalAudioSlots = ALL_AUDIO_SLOTS.length;
  const allStages = campaignManager.getAllStages();
  const clearedCount = Object.keys(save.clearedStages || {}).length;
  const totalStars = saveManager.getTotalStars();
  const ownedHeroCount = Object.keys(save.ownedHeroes || {}).length;
  const saveKb = estimateSaveSizeKb(save);

  const accountLabel = activeAcc
    ? `${escapeHtml(activeAcc.displayName)} (${activeAcc.type === 'email' ? `📧 ${escapeHtml(activeAcc.email || '')}` : 'บัญชี Guest'})`
    : 'ยังไม่ได้เลือกบัญชี';

  return `
    <div class="admin-overview-grid">
      <!-- System Status -->
      <section class="admin-panel-card">
        <div class="admin-panel-header">
          <h3>📡 สถานะระบบ &amp; สินทรัพย์ (System Health)</h3>
          <span class="admin-panel-sub">ตรวจสอบการเชื่อมต่อคลาวด์และสตูดิโอ</span>
        </div>
        <div class="admin-status-cards">
          <div class="admin-stat-box ${cloudConfigured ? 'is-ok' : 'is-warn'}">
            <div class="admin-stat-label">☁️ Cloud Save &amp; Back-Office</div>
            <div class="admin-stat-value">${cloudConfigured ? 'เชื่อมต่อแล้ว' : 'โหมด Local เท่านั้น'}</div>
            <div class="admin-stat-meta">${cloudConfigured ? 'Supabase Auth, ผู้เล่น & ประกาศพร้อมใช้' : 'ยังไม่พบ VITE_SUPABASE_URL/KEY'}</div>
          </div>
          <div class="admin-stat-box ${pvpConfigured ? 'is-ok' : 'is-warn'}">
            <div class="admin-stat-label">⚔️ Online PvP Registry</div>
            <div class="admin-stat-value">${pvpConfigured ? 'ออนไลน์' : 'โหมด Offline AI'}</div>
            <div class="admin-stat-meta">${pvpConfigured ? 'กระดานอันดับ & ทีมป้องกันพร้อมใช้' : 'ใช้บอทภายในเครื่อง'}</div>
          </div>
          <div class="admin-stat-box is-info">
            <div class="admin-stat-label">🎨 2D Pixel Sprites</div>
            <div class="admin-stat-value">${spriteCount} / 210</div>
            <div class="admin-stat-meta">จัดการและนำเข้าภาพได้ที่แท็บ สตูดิโอสไปรต์</div>
          </div>
          <div class="admin-stat-box is-info">
            <div class="admin-stat-label">🎧 Audio Studio Tracks</div>
            <div class="admin-stat-value">${audioCounts.total} / ${totalAudioSlots}</div>
            <div class="admin-stat-meta">BGM ${audioCounts.bgm} • SFX ${audioCounts.sfx}</div>
          </div>
        </div>
        <div class="admin-quick-studio-row">
          <button type="button" class="btn btn-sm btn-primary" data-admin-jump="players">
            👥 จัดการผู้เล่น &amp; ชดเชย
          </button>
          <button type="button" class="btn btn-sm btn-primary" data-admin-jump="announcements">
            📢 จัดการประกาศ Slideshow
          </button>
          <button type="button" class="btn btn-sm btn-outline-secondary" data-admin-jump="sprites">
            🎨 สตูดิโอสไปรต์
          </button>
          <button type="button" class="btn btn-sm btn-outline-secondary" data-admin-jump="audio_studio">
            🎧 สตูดิโอเสียง
          </button>
          <button type="button" class="btn btn-sm btn-gold" data-admin-jump="vfx_tester">
            🎬 ทดสอบท่าไม้ตาย
          </button>
          <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-admin-open-sandbox-quick">
            🥊 ประลอง Sandbox
          </button>
        </div>
      </section>

      <!-- Account & Save Summary -->
      <section class="admin-panel-card">
        <div class="admin-panel-header">
          <h3>👤 บัญชีบนเครื่องนี้ &amp; สำรองข้อมูลเซฟ</h3>
          <span class="admin-panel-sub">ขนาดข้อมูลเซฟ: ${saveKb} KB</span>
        </div>
        <div class="admin-kv-list">
          <div class="admin-kv-row">
            <span>บัญชีที่กำลังใช้งาน</span>
            <strong>${accountLabel}</strong>
          </div>
          <div class="admin-kv-row">
            <span>ความคืบหน้าเนื้อเรื่อง</span>
            <strong>ผ่านแล้ว ${clearedCount}/${allStages.length} ด่าน • ⭐ ${totalStars} ดาว</strong>
          </div>
          <div class="admin-kv-row">
            <span>สัตว์เลี้ยง &amp; ทรัพยากรหลัก</span>
            <strong>🐾 ${ownedHeroCount} ตัว • 🪙 ${(save.inventory.gold || 0).toLocaleString()} • 💎 ${(save.inventory.crystals || 0).toLocaleString()}</strong>
          </div>
          <div class="admin-kv-row">
            <span>กุญแจหอคอย / ตั๋วดันเจี้ยน</span>
            <strong>🔑 ${save.inventory.towerKeys || 0} • 🎟️ ${save.inventory.dungeonTickets || 0}</strong>
          </div>
        </div>

        <div class="admin-btn-group">
          <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-admin-copy-save">
            📋 คัดลอก Save JSON
          </button>
          <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-admin-download-save">
            ⬇️ ดาวน์โหลด .json
          </button>
          <label class="btn btn-sm btn-outline-secondary admin-file-btn">
            ⬆️ นำเข้าไฟล์ .json
            <input type="file" id="input-admin-import-save" accept="application/json,.json" hidden />
          </label>
          ${
            cloudConfigured && activeAcc?.type === 'email'
              ? `<button type="button" class="btn btn-sm btn-gold" id="btn-admin-force-cloud-sync" ${isCloudSyncingNow ? 'disabled' : ''}>
                  ${isCloudSyncingNow ? '⏳ กำลังซิงก์...' : '☁️ บังคับซิงก์ขึ้นคลาวด์'}
                </button>`
              : ''
          }
        </div>
      </section>

      <!-- Server Admin PIN Security -->
      ${
        isAdminBackendConfigured()
          ? `
            <section class="admin-panel-card">
              <div class="admin-panel-header">
                <h3>🔑 เปลี่ยนรหัสผ่านแอดมิน (Server PIN)</h3>
                <span class="admin-panel-sub">เก็บแบบเข้ารหัส bcrypt บน Supabase</span>
              </div>
              <form id="form-admin-change-pin" class="admin-inline-form">
                <div class="admin-form-2col">
                  <div class="admin-form-row">
                    <label>รหัสผ่านแอดมินเดิม</label>
                    <input type="password" name="oldPin" class="admin-input" placeholder="กรอกรหัสเดิม..." required />
                  </div>
                  <div class="admin-form-row">
                    <label>รหัสผ่านแอดมินใหม่ (อย่างน้อย 6 ตัว)</label>
                    <input type="password" name="newPin" class="admin-input" placeholder="ตั้งรหัสผ่านใหม่..." minlength="6" required />
                  </div>
                </div>
                <div class="admin-btn-group">
                  <button type="submit" class="btn btn-sm btn-primary" ${isChangingPin ? 'disabled' : ''}>
                    ${isChangingPin ? '⏳ กำลังอัปเดตรหัส...' : '🔐 เปลี่ยนรหัสผ่านแอดมิน'}
                  </button>
                </div>
              </form>
            </section>
          `
          : ''
      }

      <!-- Admin QA / Testing Utilities -->
      <section class="admin-panel-card ${isAdminBackendConfigured() ? '' : 'admin-panel-wide'}">
        <div class="admin-panel-header">
          <h3>🧪 เครื่องมือทดสอบระบบ (Admin QA Toolkit)</h3>
          <span class="admin-panel-sub">ใช้สำหรับทดสอบสมดุลเกม ปลดล็อกโหมด และตรวจรับงานบนบัญชีเครื่องนี้</span>
        </div>

        <div class="admin-qa-section">
          <div class="admin-qa-subtitle">💰 เสกทรัพยากรทดสอบเข้าบัญชีปัจจุบัน</div>
          <div class="admin-qa-btn-grid">
            <button type="button" class="btn btn-sm btn-outline-secondary" data-qa-grant="gold">+50,000 🪙 ทอง</button>
            <button type="button" class="btn btn-sm btn-outline-secondary" data-qa-grant="crystals">+1,000 💎 เพชร</button>
            <button type="button" class="btn btn-sm btn-outline-secondary" data-qa-grant="food">+5,000 🍖 เสบียง</button>
            <button type="button" class="btn btn-sm btn-outline-secondary" data-qa-grant="eggs">+10 🟡 ไข่ทองคำ</button>
            <button type="button" class="btn btn-sm btn-outline-secondary" data-qa-grant="tickets">+10 🎟️ ดันเจี้ยน &amp; +10 🔑 หอคอย</button>
            <button type="button" class="btn btn-sm btn-outline-secondary" data-qa-grant="craft">+50 🔨 หิน &amp; +100 🔮 ผงมนตรา</button>
            <button type="button" class="btn btn-sm btn-outline-secondary" data-qa-grant="arena">+200 🏅 เหรียญ PvP</button>
          </div>
        </div>

        <div class="admin-qa-section">
          <div class="admin-qa-subtitle">🗺️ ปลดล็อกด่านเพื่อทดสอบโหมดต่างๆ</div>
          <div class="admin-qa-btn-grid">
            <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-admin-unlock-ch3">
              🔓 ปลดล็อกถึงด่าน 3-10 (เปิดทุกโหมดหลัก)
            </button>
            <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-admin-unlock-all">
              🚀 ปลดล็อกด่านเนื้อเรื่องครบทั้ง 10 บท (QA)
            </button>
            <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-admin-unlock-latest">
              🌌 ปลดล็อกบทที่ 11 ถึงบทปัจจุบัน (บทที่ ${Math.max(11, ...campaignManager.getAllStages().map(s => s.chapter))} • QA)
            </button>
          </div>
        </div>

        <div class="admin-qa-hint">
          🔐 <strong>ทางเข้าหน้าหลังบ้าน:</strong> ต่อท้าย URL ด้วย <code>?admin=1</code> หรือ <code>#admin</code> หรือกดปุ่มลัด <code>Ctrl + Shift + A</code> จากหน้าใดก็ได้ในเกม
        </div>
      </section>
    </div>
  `;
}

function renderAdminSandboxPanelHtml(): string {
  return `
    <div class="admin-sandbox-card">
      <div class="admin-sandbox-icon" aria-hidden="true">🥊</div>
      <h3>สนามประลองทดสอบ (Sandbox Battle Simulator)</h3>
      <p>
        เลือกจัดทีม 1v1 / 2v2 / 3v3 พร้อมกำหนดสกิลและตำแหน่งอิสระสำหรับทดสอบบาลานซ์ สไปรต์ แอนิเมชัน และเอฟเฟกต์เสียงต่อสู้
      </p>
      <div class="admin-sandbox-actions">
        <button type="button" class="btn btn-primary" id="btn-admin-launch-sandbox">
          ⚔️ เปิดหน้าตั้งค่าประลอง Sandbox
        </button>
        <button type="button" class="btn btn-outline-secondary" data-admin-jump="overview">
          ← กลับหน้าภาพรวมหลังบ้าน
        </button>
      </div>
    </div>
  `;
}

export function renderAdminViewHtml(): string {
  if (!isAdminUnlocked()) {
    return renderAdminPinGateHtml();
  }

  const spriteCount = ACTIVE_SPRITE_IDS.size;
  const audioCounts = audioManager.getCustomTrackCount();
  const totalAudioSlots = ALL_AUDIO_SLOTS.length;
  const envLabel = isDevEnvironment() ? 'DEV' : 'PROD';

  let bodyHtml = '';
  if (activeAdminTab === 'players') {
    bodyHtml = renderAdminPlayersPanelHtml();
  } else if (activeAdminTab === 'announcements') {
    bodyHtml = renderAdminAnnouncementsPanelHtml();
  } else if (activeAdminTab === 'difficulty') {
    bodyHtml = renderAdminDifficultyPanelHtml();
  } else if (activeAdminTab === 'dungeons') {
    bodyHtml = renderAdminDungeonPanelHtml();
  } else if (activeAdminTab === 'enhance_rates') {
    bodyHtml = renderAdminEnhancePanelHtml();
  } else if (activeAdminTab === 'egg_rates') {
    bodyHtml = renderAdminEggRatesPanelHtml();
  } else if (activeAdminTab === 'shop_items') {
    bodyHtml = renderAdminShopItemsPanelHtml();
  } else if (activeAdminTab === 'sprites') {
    bodyHtml = renderSpriteStudioViewHtml();
  } else if (activeAdminTab === 'audio_studio') {
    bodyHtml = renderAudioStudioViewHtml();
  } else if (activeAdminTab === 'vfx_tester') {
    bodyHtml = renderAdminVfxTesterPanelHtml();
  } else if (activeAdminTab === 'status_vfx_tester') {
    bodyHtml = renderAdminStatusVfxTesterPanelHtml();
  } else if (activeAdminTab === 'sandbox') {
    bodyHtml = renderAdminSandboxPanelHtml();
  } else {
    bodyHtml = renderAdminOverviewHtml();
  }

  return `
    <div class="admin-console-page">
      <header class="admin-console-topbar">
        <div class="admin-console-brand">
          <span class="admin-console-shield" aria-hidden="true">🛡️</span>
          <div>
            <div class="admin-console-title-row">
              <h2>ระบบจัดการหลังบ้าน (Admin Console)</h2>
              <span class="admin-env-pill ${isDevEnvironment() ? 'is-dev' : 'is-prod'}">${envLabel}</span>
              ${isAdminBackendConfigured() ? '<span class="admin-secure-pill">🔐 Server Auth</span>' : ''}
            </div>
            <p class="admin-console-subtitle">ติดตามผู้เล่น แบน/ส่งชดเชย ประกาศ Slideshow และเครื่องมือสตูดิโอครบในที่เดียว</p>
          </div>
        </div>
        <div class="admin-console-top-actions">
          <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-admin-back-to-game">
            🏠 กลับหน้าเกมปกติ
          </button>
          <button type="button" class="btn btn-sm btn-outline-danger" id="btn-admin-lock-exit">
            🔒 ล็อกและออก
          </button>
        </div>
      </header>

      <nav class="admin-subnav" aria-label="เมนูจัดการหลังบ้าน">
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'overview' ? ' active' : ''}"
          data-admin-tab="overview"
        >
          <span>📊 ภาพรวม</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'players' ? ' active' : ''}"
          data-admin-tab="players"
        >
          <span>👥 ผู้เล่น &amp; ชดเชย</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'announcements' ? ' active' : ''}"
          data-admin-tab="announcements"
        >
          <span>📢 ประกาศ &amp; Slideshow</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'difficulty' ? ' active' : ''}"
          data-admin-tab="difficulty"
        >
          <span>⚖️ ความยากเนื้อเรื่อง</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'dungeons' ? ' active' : ''}"
          data-admin-tab="dungeons"
        >
          <span>🏰 ดันเจี้ยน</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'enhance_rates' ? ' active' : ''}"
          data-admin-tab="enhance_rates"
        >
          <span>⚒️ เรทตีบวก</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'egg_rates' ? ' active' : ''}"
          data-admin-tab="egg_rates"
        >
          <span>🥚 เรทฟักไข่</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'shop_items' ? ' active' : ''}"
          data-admin-tab="shop_items"
        >
          <span>🛒 สินค้า &amp; ไอเท็ม</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'sprites' ? ' active' : ''}"
          data-admin-tab="sprites"
        >
          <span>🎨 สไปรต์</span>
          <span class="admin-subnav-badge">${spriteCount}/210</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'audio_studio' ? ' active' : ''}"
          data-admin-tab="audio_studio"
        >
          <span>🎧 เสียง</span>
          <span class="admin-subnav-badge">${audioCounts.total}/${totalAudioSlots}</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'vfx_tester' ? ' active' : ''}"
          data-admin-tab="vfx_tester"
        >
          <span>🎬 ทดสอบ VFX</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'status_vfx_tester' ? ' active' : ''}"
          data-admin-tab="status_vfx_tester"
        >
          <span>🧪 ทดสอบ VFX สถานะ</span>
        </button>
        <button
          type="button"
          class="admin-subnav-btn${activeAdminTab === 'sandbox' ? ' active' : ''}"
          data-admin-tab="sandbox"
        >
          <span>🥊 Sandbox</span>
        </button>
      </nav>

      <div class="admin-console-body" id="admin-console-body">
        ${bodyHtml}
      </div>
    </div>
  `;
}

export interface BindAdminViewOptions {
  onStateChange: () => void;
  onExitToGame: () => void;
  onOpenSandbox: () => void;
}

export function bindAdminViewEvents(container: HTMLElement, options: BindAdminViewOptions): void {
  const handleUnauthorized = () => {
    lockAdminSession();
    lastPinError = 'เซสชันแอดมินหมดอายุ กรุณากรอกรหัสผ่านใหม่อีกครั้ง';
    showToast('🔒 เซสชันแอดมินหมดอายุ กรุณาเข้าสู่ระบบใหม่', 'info');
    options.onStateChange();
  };

  // 1) กรณียังไม่ได้ปลดล็อก PIN Gate
  if (!isAdminUnlocked()) {
    const form = container.querySelector<HTMLFormElement>('#admin-pin-form');
    const pinInput = container.querySelector<HTMLInputElement>('#admin-pin-input');
    const toggleBtn = container.querySelector<HTMLButtonElement>('#btn-admin-toggle-pin');
    const backBtn = container.querySelector<HTMLButtonElement>('#btn-admin-gate-back');

    if (!isLoggingIn) {
      window.setTimeout(() => pinInput?.focus(), 20);
    }

    toggleBtn?.addEventListener('click', () => {
      if (!pinInput) return;
      const isHidden = pinInput.type === 'password';
      pinInput.type = isHidden ? 'text' : 'password';
      toggleBtn.textContent = isHidden ? '🙈' : '👁️';
    });

    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isLoggingIn) return;
      const val = pinInput?.value ?? '';
      if (!val.trim()) return;

      if (isAdminBackendConfigured()) {
        isLoggingIn = true;
        lastPinError = '';
        options.onStateChange();
        try {
          const res = await adminServerLogin(val);
          if (res.ok) {
            audioManager.playSfx('sfx_ui_click');
            showToast('🔓 ยืนยันตัวตนแอดมินกับเซิร์ฟเวอร์สำเร็จ', 'success');
          } else {
            audioManager.playSfx('sfx_ui_modal');
            lastPinError = res.error || 'รหัสผ่านแอดมินไม่ถูกต้อง';
          }
        } finally {
          isLoggingIn = false;
          options.onStateChange();
        }
      } else {
        if (unlockLocalAdminSession(val)) {
          audioManager.playSfx('sfx_ui_click');
          showToast('🔓 เข้าสู่ระบบจัดการหลังบ้านสำเร็จ (โหมด Local)', 'success');
        } else {
          audioManager.playSfx('sfx_ui_modal');
        }
        options.onStateChange();
      }
    });

    backBtn?.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      clearAdminUrlMarkers();
      options.onExitToGame();
    });
    return;
  }

  // 2) ปุ่มแถบบน (กลับหน้าเกม / ล็อกและออก)
  container.querySelector('#btn-admin-back-to-game')?.addEventListener('click', () => {
    cleanupAdminVfxTester();
    cleanupAdminStatusVfxTester();
    audioManager.playSfx('sfx_ui_click');
    clearAdminUrlMarkers();
    options.onExitToGame();
  });

  container.querySelector('#btn-admin-lock-exit')?.addEventListener('click', () => {
    cleanupAdminVfxTester();
    cleanupAdminStatusVfxTester();
    audioManager.playSfx('sfx_ui_click');
    void adminServerLogout();
    lockAdminSession();
    clearAdminUrlMarkers();
    showToast('🔒 ล็อกระบบจัดการหลังบ้านเรียบร้อยแล้ว', 'info');
    options.onExitToGame();
  });

  // 3) สลับแท็บย่อยในหน้าแอดมิน
  container.querySelectorAll<HTMLButtonElement>('[data-admin-tab], [data-admin-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = (btn.dataset.adminTab || btn.dataset.adminJump) as AdminSubTab | undefined;
      if (!target || target === activeAdminTab) return;
      if (activeAdminTab === 'vfx_tester') cleanupAdminVfxTester();
      if (activeAdminTab === 'status_vfx_tester') cleanupAdminStatusVfxTester();
      audioManager.playSfx('sfx_ui_click');
      setActiveAdminTab(target);
      options.onStateChange();
    });
  });

  // 4) ผูก Event ของแท็บย่อยที่กำลังเปิดอยู่
  const bodyEl = container.querySelector<HTMLElement>('#admin-console-body');
  if (!bodyEl) return;

  if (activeAdminTab === 'players') {
    bindAdminPlayersPanelEvents(bodyEl, {
      onStateChange: options.onStateChange,
      onUnauthorized: handleUnauthorized,
    });
    return;
  }

  if (activeAdminTab === 'announcements') {
    bindAdminAnnouncementsPanelEvents(bodyEl, {
      onStateChange: options.onStateChange,
      onUnauthorized: handleUnauthorized,
    });
    return;
  }

  // ปุ่มโหลดค่าตั้งค่าล่าสุดจาก Supabase Cloud (ใช้ร่วมกันใน 4 แท็บจูนค่าเกม)
  bodyEl.querySelectorAll<HTMLButtonElement>('.btn-adm-refresh-cloud-cfg').forEach((btn) => {
    btn.addEventListener('click', async () => {
      audioManager.playSfx('sfx_ui_click');
      btn.disabled = true;
      btn.textContent = '⏳ กำลังโหลด...';
      const ok = await fetchAndApplyLiveGameConfig(true);
      if (ok) {
        showToast('☁️ โหลดค่าตั้งค่าล่าสุดจาก Supabase เรียบร้อยแล้ว!', 'success');
      } else {
        showToast('⚠️ ไม่สามารถดึงค่าจาก Supabase ได้ (ตรวจสถานะที่แถบด้านบน)', 'error');
      }
      options.onStateChange();
    });
  });

  if (activeAdminTab === 'difficulty') {
    void fetchAndApplyLiveGameConfig(false);
    bindAdminDifficultyPanelEvents(bodyEl, options.onStateChange);
    return;
  }

  if (activeAdminTab === 'dungeons') {
    void fetchAndApplyLiveGameConfig(false);
    bindAdminDungeonPanelEvents(bodyEl, options.onStateChange);
    return;
  }

  if (activeAdminTab === 'enhance_rates') {
    void fetchAndApplyLiveGameConfig(false);
    bindAdminEnhancePanelEvents(bodyEl, options.onStateChange);
    return;
  }

  if (activeAdminTab === 'egg_rates') {
    void fetchAndApplyLiveGameConfig(false);
    bindAdminEggRatesPanelEvents(bodyEl, options.onStateChange);
    return;
  }

  if (activeAdminTab === 'shop_items') {
    void fetchAndApplyLiveGameConfig(false);
    bindAdminShopItemsPanelEvents(bodyEl, options.onStateChange);
    return;
  }

  if (activeAdminTab === 'sprites') {
    bindSpriteStudioEvents(bodyEl, options.onStateChange);
    return;
  }

  if (activeAdminTab === 'audio_studio') {
    bindAudioStudioEvents(bodyEl, options.onStateChange);
    return;
  }

  if (activeAdminTab === 'vfx_tester') {
    bindAdminVfxTesterEvents(bodyEl, options.onStateChange);
    return;
  }

  if (activeAdminTab === 'status_vfx_tester') {
    bindAdminStatusVfxTesterEvents(bodyEl, options.onStateChange);
    return;
  }

  if (activeAdminTab === 'sandbox') {
    bodyEl.querySelector('#btn-admin-launch-sandbox')?.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      options.onOpenSandbox();
    });
    return;
  }

  // Overview events
  bodyEl.querySelector('#btn-admin-open-sandbox-quick')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    options.onOpenSandbox();
  });

  // Change Server PIN Form
  const changePinForm = bodyEl.querySelector<HTMLFormElement>('#form-admin-change-pin');
  changePinForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (isChangingPin) return;
    const oldPin = changePinForm.querySelector<HTMLInputElement>('[name="oldPin"]')?.value || '';
    const newPin = changePinForm.querySelector<HTMLInputElement>('[name="newPin"]')?.value || '';
    if (newPin.trim().length < 6) {
      showToast('⚠️ รหัสผ่านใหม่ต้องยาวอย่างน้อย 6 ตัวอักษร', 'error');
      return;
    }
    isChangingPin = true;
    options.onStateChange();
    try {
      const res = await adminServerChangePin(oldPin, newPin);
      if (res.unauthorized) {
        handleUnauthorized();
        return;
      }
      if (res.ok) {
        showToast('🔐 เปลี่ยนรหัสผ่านแอดมินฝั่งฐานข้อมูลเรียบร้อยแล้ว!', 'success');
      } else {
        showToast(`❌ ${res.error || 'เปลี่ยนรหัสผ่านไม่สำเร็จ'}`, 'error');
      }
    } finally {
      isChangingPin = false;
      options.onStateChange();
    }
  });

  bodyEl.querySelector('#btn-admin-copy-save')?.addEventListener('click', async () => {
    try {
      const json = JSON.stringify(saveManager.getData(), null, 2);
      await navigator.clipboard.writeText(json);
      showToast('📋 คัดลอก Save JSON ลงคลิปบอร์ดแล้ว', 'success');
    } catch {
      showToast('⚠️ ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาใช้ปุ่มดาวน์โหลด .json แทน', 'error');
    }
  });

  bodyEl.querySelector('#btn-admin-download-save')?.addEventListener('click', () => {
    try {
      const save = saveManager.getData();
      const json = JSON.stringify(save, null, 2);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      a.href = url;
      a.download = `animalia-save-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('⬇️ ดาวน์โหลดไฟล์สำรองเซฟเรียบร้อยแล้ว', 'success');
    } catch {
      showToast('❌ เกิดข้อผิดพลาดในการสร้างไฟล์สำรองเซฟ', 'error');
    }
  });

  const importInput = bodyEl.querySelector<HTMLInputElement>('#input-admin-import-save');
  importInput?.addEventListener('change', async () => {
    const file = importInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PlayerSaveData;
      if (!parsed || typeof parsed !== 'object' || !parsed.inventory || !parsed.ownedHeroes) {
        showToast('❌ ไฟล์ JSON ไม่ใช่โครงสร้างเซฟเกม Animalia ที่ถูกต้อง', 'error');
        return;
      }
      const ok = window.confirm(
        `ยืนยันนำเข้าเซฟจากไฟล์ "${file.name}"?\nข้อมูลเซฟของบัญชีปัจจุบันจะถูกแทนที่ทันที`
      );
      if (!ok) return;
      const activeAcc = authManager.getCurrentAccount();
      if (activeAcc) {
        saveManager.importAccountSaveData(activeAcc.accountId, parsed, activeAcc.displayName);
      } else {
        saveManager.save(parsed);
      }
      showToast('✅ นำเข้าไฟล์เซฟสำเร็จแล้ว!', 'success');
      options.onStateChange();
    } catch {
      showToast('❌ อ่านไฟล์ JSON ไม่สำเร็จ กรุณาตรวจสอบรูปแบบไฟล์', 'error');
    } finally {
      importInput.value = '';
    }
  });

  bodyEl.querySelector('#btn-admin-force-cloud-sync')?.addEventListener('click', async () => {
    if (isCloudSyncingNow) return;
    isCloudSyncingNow = true;
    options.onStateChange();
    try {
      const res = await syncCurrentAccountToCloudNow({ forceIgnoreVersion: true });
      if (res.ok) {
        showToast('☁️ ซิงก์เซฟขึ้น Supabase Cloud สำเร็จแล้ว!', 'success');
      } else {
        showToast(`⚠️ ซิงก์ไม่สำเร็จ: ${res.message || 'ตรวจสอบการเชื่อมต่อ'}`, 'error');
      }
    } finally {
      isCloudSyncingNow = false;
      options.onStateChange();
    }
  });

  // QA Resource Grants
  bodyEl.querySelectorAll<HTMLButtonElement>('[data-qa-grant]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.qaGrant;
      audioManager.playSfx('sfx_ui_click');
      if (kind === 'gold') {
        saveManager.addGold(50000);
        showToast('🪙 เพิ่ม +50,000 ทองเข้าบัญชีทดสอบแล้ว', 'success');
      } else if (kind === 'crystals') {
        saveManager.addCrystals(1000);
        showToast('💎 เพิ่ม +1,000 เพชรเข้าบัญชีทดสอบแล้ว', 'success');
      } else if (kind === 'food') {
        saveManager.addFood(5000);
        showToast('🍖 เพิ่ม +5,000 เสบียงสัตว์เข้าบัญชีทดสอบแล้ว', 'success');
      } else if (kind === 'eggs') {
        saveManager.addEggs('gold', 10);
        showToast('🟡 เพิ่ม +10 ไข่ทองคำเข้าบัญชีทดสอบแล้ว', 'success');
      } else if (kind === 'tickets') {
        saveManager.addDungeonTickets(10);
        saveManager.addTowerKeys(10);
        showToast('🎟️ เพิ่ม +10 ตั๋วดันเจี้ยน และ +10 🔑 กุญแจหอคอยแล้ว', 'success');
      } else if (kind === 'craft') {
        saveManager.addEnhanceStones(50);
        saveManager.addArcaneDust(100);
        showToast('🔨 เพิ่ม +50 หินเสริมพลัง และ +100 ผงมนตราแล้ว', 'success');
      } else if (kind === 'arena') {
        saveManager.addArenaMedals(200);
        showToast('🏅 เพิ่ม +200 เหรียญสังเวียน PvP แล้ว', 'success');
      }
      options.onStateChange();
    });
  });

  const unlockStagesUpTo = (maxChapter: number, label: string) => {
    const ok = window.confirm(`ยืนยันปลดล็อกและเคลียร์ด่านเนื้อเรื่องถึงบทที่ ${maxChapter} (${label}) สำหรับการทดสอบแอดมิน?`);
    if (!ok) return;
    const data = saveManager.getData();
    const stages = campaignManager.getAllStages();
    const unlockedSet = new Set<string>(data.unlockedStages || []);
    const clearedMap = { ...(data.clearedStages || {}) };
    const nowTs = Date.now();
    for (const st of stages) {
      if (st.chapter <= maxChapter) {
        unlockedSet.add(st.id);
        const prev = clearedMap[st.id];
        clearedMap[st.id] = {
          stageId: st.id,
          stars: Math.max(prev?.stars || 0, 3),
          clearedAt: prev?.clearedAt || nowTs,
          firstClearClaimed: prev?.firstClearClaimed ?? true,
        };
      } else if (st.chapter === maxChapter + 1 && st.stageNumber === 1) {
        unlockedSet.add(st.id);
      }
    }
    data.unlockedStages = Array.from(unlockedSet);
    data.clearedStages = clearedMap;
    saveManager.save(data);
    showToast(`🔓 ปลดล็อกด่านทดสอบถึงบทที่ ${maxChapter} เรียบร้อยแล้ว`, 'success');
    options.onStateChange();
  };

  bodyEl.querySelector('#btn-admin-unlock-ch3')?.addEventListener('click', () => {
    unlockStagesUpTo(3, 'เปิดทุกโหมดหลัก');
  });

  bodyEl.querySelector('#btn-admin-unlock-all')?.addEventListener('click', () => {
    unlockStagesUpTo(10, 'ครบทั้ง 10 บท');
  });

  bodyEl.querySelector('#btn-admin-unlock-latest')?.addEventListener('click', () => {
    const latestChapter = Math.max(11, ...campaignManager.getAllStages().map(s => s.chapter));
    unlockStagesUpTo(latestChapter, `บทที่ 11 ถึงบทปัจจุบัน (บทที่ ${latestChapter})`);
  });
}
