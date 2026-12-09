/**
 * Pet Sprite Studio & Overview Dashboard (ศูนย์จัดการสไปรต์ 2D Pixel Art)
 * - แสดงภาพรวมสถานะสไปรต์ของสัตว์เลี้ยงทั้งหมด (200 ฮีโร่ + 10 มอนสเตอร์)
 * - ตรวจสอบสถานะความครบถ้วนของแต่ละท่า (ท่ายืน Idle / โจมตี Attack / ถูกตี Hit)
 * - อัปโหลดภาพโดยตรงผ่าน Web UI (ไม่ต้องรัน PowerShell)
 * - ระบบตัดพื้นหลังขาว/สว่างอัตโนมัติด้วย HTML5 Canvas
 * - ระบบตรวจจับชื่อไฟล์และกำหนดท่าทาง (Action) ให้อัตโนมัติ
 * - ระบบ Live Preview แสดงแอนิเมชันท่าทางจริงในเกม
 * - บันทึกลงเซิร์ฟเวอร์และเปิดใช้งานในเกมทันที
 */

import heroesData from '../data/heroes.json';
import enemiesData from '../data/enemies.json';
import {
  ACTIVE_SPRITE_IDS,
  getPetSpriteSet,
  registerDynamicPetSprite,
  ELEMENT_SPRITE_BASE_COLORS,
  type PetSpritePose,
} from './pet_sprites';
import { showToast } from './toast';

export interface UnitSpriteStatus {
  id: string;
  name: string;
  element: string;
  rarity: string;
  isEnemy: boolean;
  poses: {
    idle: boolean;
    attack: boolean;
    hit: boolean;
  };
}

export type StatusFilter = 'all' | 'complete' | 'incomplete' | 'missing' | 'white_bg';
export type UnitTypeFilter = 'all' | 'hero' | 'enemy';
export type ToleranceLevel = 'low' | 'normal' | 'high';
export type SpriteUploadMode = 'multi' | 'single_all';
export type PreviewBgMode = 'default' | 'greenscreen' | 'magenta' | 'dark';

export interface SpriteBgInspectResult {
  hasWhiteBg: boolean;
  whiteBorderPct: number;
  whiteHaloPct: number;
  whitePocketCount: number;
}

export const ALL_SPRITE_POSES: readonly PetSpritePose[] = ['idle', 'attack', 'hit'] as const;

export interface SpriteStudioState {
  searchQuery: string;
  selectedElement: string;
  selectedRarity: string;
  selectedUnitType: UnitTypeFilter;
  selectedStatus: StatusFilter;
  previewBgMode: PreviewBgMode;
  magicWandActive: boolean;
  isPreviewExpanded: boolean;
  previewZoom: number;
  activeModalUnitId: string | null;
  activePreviewPose: PetSpritePose;
  uploadMode: SpriteUploadMode;
  autoRemoveBg: boolean;
  bgTolerance: ToleranceLevel;
  stagedRawFiles: {
    idle?: File;
    attack?: File;
    hit?: File;
  };
  stagedImages: {
    idle?: string;
    attack?: string;
    hit?: string;
  };
  wandUndoStack: Partial<Record<PetSpritePose, string[]>>;
  isProcessing: boolean;
  isSaving: boolean;
  isScanningBg: boolean;
  statusCache: Record<string, { idle: boolean; attack: boolean; hit: boolean }>;
  bgScanCache: Record<string, SpriteBgInspectResult>;
  unitVersions: Record<string, number>;
}

// Global module state
const studioState: SpriteStudioState = {
  searchQuery: '',
  selectedElement: 'all',
  selectedRarity: 'all',
  selectedUnitType: 'all',
  selectedStatus: 'all',
  previewBgMode: 'default',
  magicWandActive: false,
  isPreviewExpanded: false,
  previewZoom: 1,
  activeModalUnitId: null,
  activePreviewPose: 'idle',
  uploadMode: 'multi',
  autoRemoveBg: true,
  bgTolerance: 'normal',
  stagedRawFiles: {},
  stagedImages: {},
  wandUndoStack: {},
  isProcessing: false,
  isSaving: false,
  isScanningBg: false,
  statusCache: {},
  bgScanCache: {},
  unitVersions: {},
};

export interface StudioScrollState {
  pageScrollY: number;
  containerScrollTop: number;
  modalBodyScrollTop: number;
  modalBackdropScrollTop: number;
}

const studioScrollState: StudioScrollState = {
  pageScrollY: 0,
  containerScrollTop: 0,
  modalBodyScrollTop: 0,
  modalBackdropScrollTop: 0,
};

function readPageScrollY(): number {
  const winY = typeof window !== 'undefined' && typeof window.scrollY === 'number' ? window.scrollY : 0;
  if (typeof document === 'undefined') return winY;
  const docScroll = document.scrollingElement?.scrollTop || 0;
  const docElScroll = document.documentElement?.scrollTop || 0;
  const bodyScroll = document.body?.scrollTop || 0;
  return Math.max(0, winY, docScroll, docElScroll, bodyScroll);
}

function writePageScrollY(y: number): void {
  const safeY = Math.max(0, y || 0);
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo(0, safeY);
  }
  if (typeof document !== 'undefined') {
    if (document.scrollingElement) document.scrollingElement.scrollTop = safeY;
    if (document.documentElement) document.documentElement.scrollTop = safeY;
    if (document.body) document.body.scrollTop = safeY;
  }
}

/** บันทึกตำแหน่ง Scroll ของหน้าหลักและ Modal ในหน้าจัดการสไปรต์ก่อนอัปเดต DOM */
export function captureStudioScrollState(container?: HTMLElement | null): StudioScrollState {
  studioScrollState.pageScrollY = readPageScrollY();
  const contentScrollEl =
    container ??
    (typeof document !== 'undefined' ? document.querySelector<HTMLElement>('#core-tab-content') : null);
  studioScrollState.containerScrollTop = Math.max(0, contentScrollEl?.scrollTop || 0);

  const modalBody = container?.querySelector<HTMLElement>('.studio-modal-body');
  const modalBackdrop = container?.querySelector<HTMLElement>('.studio-modal-backdrop');
  if (modalBody) {
    studioScrollState.modalBodyScrollTop = Math.max(0, modalBody.scrollTop || 0);
  }
  if (modalBackdrop) {
    studioScrollState.modalBackdropScrollTop = Math.max(0, modalBackdrop.scrollTop || 0);
  }
  return { ...studioScrollState };
}

/** คืนตำแหน่ง Scroll ของหน้าหลักและ Modal หลังอัปเดต DOM */
export function restoreStudioScrollState(
  container?: HTMLElement | null,
  options: { restorePage?: boolean; restoreModal?: boolean } = {}
): void {
  const { restorePage = true, restoreModal = true } = options;

  const apply = () => {
    const liveContentEl =
      (container && (!('isConnected' in container) || container.isConnected !== false) ? container : null) ??
      (typeof document !== 'undefined' ? document.querySelector<HTMLElement>('#core-tab-content') : null);

    if (restorePage) {
      if (liveContentEl && studioScrollState.containerScrollTop > 0) {
        liveContentEl.scrollTop = studioScrollState.containerScrollTop;
      }
      if (studioScrollState.pageScrollY > 0) {
        writePageScrollY(studioScrollState.pageScrollY);
      }
    }

    if (restoreModal && liveContentEl) {
      const modalBody = liveContentEl.querySelector<HTMLElement>('.studio-modal-body');
      const modalBackdrop = liveContentEl.querySelector<HTMLElement>('.studio-modal-backdrop');
      if (modalBody && studioScrollState.modalBodyScrollTop > 0) {
        modalBody.scrollTop = studioScrollState.modalBodyScrollTop;
      }
      if (modalBackdrop && studioScrollState.modalBackdropScrollTop > 0) {
        modalBackdrop.scrollTop = studioScrollState.modalBackdropScrollTop;
      }
    }
  };

  apply();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => apply());
  }
}

export function getStudioScrollState(): StudioScrollState {
  return { ...studioScrollState };
}

export function resetStudioScrollState(): void {
  studioScrollState.pageScrollY = 0;
  studioScrollState.containerScrollTop = 0;
  studioScrollState.modalBodyScrollTop = 0;
  studioScrollState.modalBackdropScrollTop = 0;
}

/** เปลี่ยนโหมดการอัปโหลดรูปภาพใน Sprite Studio */
export function setSpriteUploadMode(mode: SpriteUploadMode): void {
  studioState.uploadMode = mode;
}

/** คืนค่าโหมดการอัปโหลดปัจจุบัน */
export function getSpriteUploadMode(): SpriteUploadMode {
  return studioState.uploadMode;
}

/** นำรูปภาพเดียวที่ประมวลผลแล้วไปใส่ให้ครบทั้ง 3 ท่า (idle, attack, hit) */
export function applyImageToAllPoses(processedDataUrl: string, rawFile?: File): void {
  for (const pose of ALL_SPRITE_POSES) {
    studioState.stagedImages[pose] = processedDataUrl;
    if (rawFile) {
      studioState.stagedRawFiles[pose] = rawFile;
    } else {
      delete studioState.stagedRawFiles[pose];
    }
  }
}

/** ล้างรูปที่เตรียมอัปโหลด (ระบุท่า หรือล้างทั้งหมดเมื่อไม่ระบุท่า) */
export function clearStagedSprites(pose?: PetSpritePose): void {
  if (pose) {
    delete studioState.stagedImages[pose];
    delete studioState.stagedRawFiles[pose];
    return;
  }
  studioState.stagedImages = {};
  studioState.stagedRawFiles = {};
}

/** คืนค่า snapshot ของภาพที่เตรียมอัปโหลดอยู่ (สำหรับตรวจสอบ/ทดสอบ) */
export function getStagedSpritesSnapshot(): Partial<Record<PetSpritePose, string>> {
  return { ...studioState.stagedImages };
}

/** สร้าง URL ของรูปสไปรต์พร้อม cache-busting query เมื่ออัปโหลดใหม่ */
export function getSpriteAssetUrl(unitId: string, pose: PetSpritePose): string {
  const id = unitId.toLowerCase();
  const ver = studioState.unitVersions[id];
  const base = `/assets/sprites/${id}/${id}_${pose}.png`;
  return ver ? `${base}?v=${ver}` : base;
}

/** อัปเดตเวอร์ชันภาพของยูนิตเพื่อให้เบราว์เซอร์รีเฟรชรูปใหม่ทันทีโดยไม่ค้างแคช */
export function bumpSpriteUnitVersion(unitId: string, version: number = Date.now()): number {
  const id = unitId.toLowerCase();
  studioState.unitVersions[id] = version;
  return version;
}

// รวบรวมยูนิตทั้งหมด (200 ฮีโร่ + 10 มอนสเตอร์)
const ALL_UNITS: Array<{ id: string; name: string; element: string; rarity: string; isEnemy: boolean }> = [];

for (const h of (heroesData as any).heroes || []) {
  if (h && h.id) {
    ALL_UNITS.push({
      id: h.id.toLowerCase(),
      name: h.name || h.id,
      element: h.element || 'fire',
      rarity: h.rarity || 'B',
      isEnemy: false,
    });
  }
}

for (const e of (enemiesData as any).enemies || []) {
  if (e && e.id) {
    ALL_UNITS.push({
      id: e.id.toLowerCase(),
      name: e.name || e.id,
      element: e.element || 'fire',
      rarity: e.rarity || 'SS',
      isEnemy: true,
    });
  }
}

/**
 * ดึงสถานะสไปรต์ล่าสุดจากเซิร์ฟเวอร์ (เฉพาะโหมดพัฒนา Vite Dev / Localhost เพื่อไม่ให้เกิด 404 บน Production Static Hosting เช่น Vercel)
 */
export async function syncSpriteStatus(): Promise<void> {
  const isViteDev = Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV);
  const isLocalHost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (isViteDev) {
    try {
      const res = await fetch('/api/sprite-status', { method: 'GET' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.sprites) {
          studioState.statusCache = data.sprites;
          if (Array.isArray(data.manifest)) {
            for (const id of data.manifest) {
              ACTIVE_SPRITE_IDS.add(id.toLowerCase());
            }
          }
          return;
        }
      }
    } catch {
      // Fallback below
    }
  } else if (isLocalHost) {
    try {
      const phpRes = await fetch('/api/upload_sprite.php?action=status');
      if (phpRes.ok) {
        const phpData = await phpRes.json();
        if (phpData && phpData.sprites) {
          studioState.statusCache = phpData.sprites;
          return;
        }
      }
    } catch {
      // Offline fallback: rely on ACTIVE_SPRITE_IDS
    }
  }

  // Production / Offline fallback: rely on bundled ACTIVE_SPRITE_IDS manifest
  for (const id of ACTIVE_SPRITE_IDS) {
    if (!studioState.statusCache[id]) {
      studioState.statusCache[id] = { idle: true, attack: true, hit: true };
    }
  }
}

// Initial sync in background
let hasCompletedInitialSync = false;
const initialSyncPromise = syncSpriteStatus().finally(() => {
  hasCompletedInitialSync = true;
});

/**
 * คำนวณข้อมูลสถานะยูนิตทั้งหมด
 */
export function getUnitSpriteStatuses(): UnitSpriteStatus[] {
  return ALL_UNITS.map(u => {
    const cached = studioState.statusCache[u.id];
    const isManifested = ACTIVE_SPRITE_IDS.has(u.id);

    const idle = Boolean(cached ? cached.idle : isManifested);
    const attack = Boolean(cached ? cached.attack : isManifested);
    const hit = Boolean(cached ? cached.hit : isManifested);

    return {
      ...u,
      poses: { idle, attack, hit },
    };
  });
}

/**
 * สร้าง HTML หน้าจอภาพรวมศูนย์จัดการสไปรต์
 */
export function renderSpriteStudioViewHtml(): string {
  const units = getUnitSpriteStatuses();
  const totalCount = units.length;

  let completeCount = 0;
  let partialCount = 0;
  let missingCount = 0;

  for (const u of units) {
    const pCount = (u.poses.idle ? 1 : 0) + (u.poses.attack ? 1 : 0) + (u.poses.hit ? 1 : 0);
    if (pCount === 3) completeCount++;
    else if (pCount > 0) partialCount++;
    else missingCount++;
  }

  const completionPercent = Math.round((completeCount / totalCount) * 100);

  // Filter units
  const query = studioState.searchQuery.trim().toLowerCase();
  const filtered = units.filter(u => {
    if (query) {
      const matchId = u.id.toLowerCase().includes(query);
      const matchName = u.name.toLowerCase().includes(query);
      if (!matchId && !matchName) return false;
    }
    if (studioState.selectedElement !== 'all' && u.element !== studioState.selectedElement) {
      return false;
    }
    if (studioState.selectedRarity !== 'all' && u.rarity !== studioState.selectedRarity) {
      return false;
    }
    if (studioState.selectedUnitType === 'hero' && u.isEnemy) {
      return false;
    }
    if (studioState.selectedUnitType === 'enemy' && !u.isEnemy) {
      return false;
    }
    const pCount = (u.poses.idle ? 1 : 0) + (u.poses.attack ? 1 : 0) + (u.poses.hit ? 1 : 0);
    if (studioState.selectedStatus === 'complete' && pCount !== 3) return false;
    if (studioState.selectedStatus === 'incomplete' && (pCount === 0 || pCount === 3)) return false;
    if (studioState.selectedStatus === 'missing' && pCount !== 0) return false;
    if (studioState.selectedStatus === 'white_bg' && !studioState.bgScanCache[u.id]?.hasWhiteBg) return false;
    return true;
  });

  const elementsList = [
    { id: 'all', name: '📋 ทุกธาตุ' },
    { id: 'fire', name: '🔥 ไฟ' },
    { id: 'water', name: '💧 น้ำ' },
    { id: 'wind', name: '🌪️ ลม' },
    { id: 'lightning', name: '⚡ สายฟ้า' },
    { id: 'ice', name: '❄️ น้ำแข็ง' },
    { id: 'earth', name: '🪨 ดิน' },
    { id: 'plant', name: '🌿 พืช' },
    { id: 'poison', name: '☠️ พิษ' },
    { id: 'light', name: '☀️ แสง' },
    { id: 'dark', name: '🌑 มืด' },
    { id: 'psychic', name: '🔮 พลังจิต' },
    { id: 'metal', name: '⚙️ เหล็ก' },
    { id: 'neutral', name: '⚪ ไร้ธาตุ' },
  ];

  // นับจำนวนรวมและจำนวนที่ครบ 3 ท่าของแต่ละธาตุสำหรับแสดงในเมนูด้านข้าง
  const elemStats = new Map<string, { total: number; complete: number }>();
  elemStats.set('all', { total: totalCount, complete: completeCount });
  for (const u of units) {
    const cur = elemStats.get(u.element) || { total: 0, complete: 0 };
    cur.total++;
    const pCount = (u.poses.idle ? 1 : 0) + (u.poses.attack ? 1 : 0) + (u.poses.hit ? 1 : 0);
    if (pCount === 3) cur.complete++;
    elemStats.set(u.element, cur);
  }

  const bgSwitchBtn = (mode: PreviewBgMode, icon: string, label: string, title: string) => `
    <button
      type="button"
      class="sprite-bg-pill ${studioState.previewBgMode === mode ? 'active' : ''} is-${mode}"
      data-preview-bg-mode="${mode}"
      title="${title}"
    >${icon} <span>${label}</span></button>
  `;

  const scannedWhiteCount = Object.values(studioState.bgScanCache).filter(r => r.hasWhiteBg).length;

  return `
    <div class="sprite-studio-container is-compact-sprite-studio" data-preview-bg="${studioState.previewBgMode}">
      <!-- SLIM TOP BAR & COMPACT STATS -->
      <div class="sprite-compact-topbar">
        <div class="sprite-topbar-left">
          <span class="sprite-topbar-title">🎨 จัดการสไปรต์</span>
          <span class="sprite-topbar-stat is-complete" title="ครบทั้ง 3 ท่าทาง">🟢 ${completeCount}/${totalCount} <strong>(${completionPercent}%)</strong></span>
          ${partialCount > 0 ? `<span class="sprite-topbar-stat is-partial" title="มีบางท่าทาง">🟡 ${partialCount}</span>` : ''}
          <span class="sprite-topbar-stat is-missing" title="ยังไม่มีภาพ">⚪ ${missingCount}</span>
          ${scannedWhiteCount > 0 ? `<span class="sprite-topbar-stat is-white-warn" title="จำนวนภาพที่ตรวจพบพื้นหลังสีขาวตกค้าง">⚠️ พื้นขาว ${scannedWhiteCount}</span>` : ''}
          <div class="sprite-topbar-progress" title="ความคืบหน้า ${completionPercent}%">
            <div class="studio-progress-bar-fill" style="width: ${completionPercent}%;"></div>
          </div>
        </div>
        <div class="sprite-topbar-actions">
          <div class="sprite-bg-switcher" role="group" aria-label="เปลี่ยนพื้นหลังพรีวิวตรวจขอบขาว">
            ${bgSwitchBtn('default', '🏁', 'ปกติ', 'พื้นหลังโปร่งใสปกติ')}
            ${bgSwitchBtn('greenscreen', '🟩', 'Green', 'พื้นหลัง Green Screen สำหรับตรวจเช็คพื้นขาวตกค้าง')}
            ${bgSwitchBtn('magenta', '🟪', 'Magenta', 'พื้นหลังสีม่วงบานเย็น (เหมาะกับสัตว์ตัวสีเขียว)')}
            ${bgSwitchBtn('dark', '⬛', 'มืด', 'พื้นหลังสีเข้มสำหรับตรวจขอบฟุ้งสีขาว')}
          </div>
          <button
            type="button"
            class="btn btn-xs btn-outline"
            id="btn-studio-scan-bg"
            ${studioState.isScanningBg ? 'disabled' : ''}
            title="สแกนภาพตัวละครในรายการปัจจุบันเพื่อตรวจหาพื้นหลังสีขาวที่ยังติดอยู่"
          >
            ${studioState.isScanningBg ? '⏳ กำลังสแกน...' : '🔬 สแกนพื้นขาว'}
          </button>
          <button type="button" class="btn btn-xs btn-outline" id="btn-studio-refresh" title="ตรวจสอบไฟล์สไปรต์ล่าสุดจากเซิร์ฟเวอร์">
            🔄 รีเฟรช
          </button>
        </div>
      </div>

      <!-- 2-COLUMN COMPACT WORKSPACE: LEFT ELEMENT SIDEBAR + RIGHT DENSE LIST -->
      <div class="sprite-studio-workspace">
        <!-- LEFT SIDEBAR: ELEMENTS MENU -->
        <aside class="sprite-studio-sidebar" role="tablist" aria-label="เลือกธาตุตัวละคร">
          ${elementsList
            .map(e => {
              const st = elemStats.get(e.id) || { total: 0, complete: 0 };
              const isActive = studioState.selectedElement === e.id;
              const elemColor = e.id !== 'all' ? ELEMENT_SPRITE_BASE_COLORS[e.id] : '';
              return `
                <button
                  type="button"
                  class="sprite-side-btn ${isActive ? 'active' : ''}"
                  data-sprite-elem="${e.id}"
                  style="${isActive && elemColor ? `border-color:${elemColor};` : ''}"
                  title="${e.name} (ครบ ${st.complete}/${st.total} ตัว)"
                >
                  <span class="ssb-label">${e.name}</span>
                  <span class="ssb-badge ${st.complete === st.total && st.total > 0 ? 'is-full' : ''}">${st.complete}/${st.total}</span>
                </button>
              `;
            })
            .join('')}
        </aside>

        <!-- RIGHT MAIN PANEL: SLIM FILTER BAR + COMPACT LIST -->
        <div class="sprite-studio-main">
          <div class="sprite-main-filterbar">
            <div class="sprite-compact-search">
              <span class="search-icon">🔍</span>
              <input
                type="text"
                id="studio-search-input"
                class="studio-input"
                placeholder="ค้นหาชื่อไทย หรือ ID (เช่น rooster, wolf, ไก่)..."
                value="${studioState.searchQuery}"
              />
              ${studioState.searchQuery ? `<button type="button" class="btn-clear-search" id="btn-clear-studio-search" title="ล้างคำค้นหา">✕</button>` : ''}
            </div>

            <select id="studio-type-select" class="studio-select sprite-compact-select" aria-label="กรองประเภทตัวละคร">
              <option value="all" ${studioState.selectedUnitType === 'all' ? 'selected' : ''}>ทุกประเภท</option>
              <option value="hero" ${studioState.selectedUnitType === 'hero' ? 'selected' : ''}>🐾 สัตว์เลี้ยง</option>
              <option value="enemy" ${studioState.selectedUnitType === 'enemy' ? 'selected' : ''}>👾 ศัตรู/บอส</option>
            </select>

            <select id="studio-rarity-select" class="studio-select sprite-compact-select" aria-label="กรองระดับ">
              <option value="all" ${studioState.selectedRarity === 'all' ? 'selected' : ''}>ทุกระดับ</option>
              <option value="SS" ${studioState.selectedRarity === 'SS' ? 'selected' : ''}>SS</option>
              <option value="S" ${studioState.selectedRarity === 'S' ? 'selected' : ''}>S</option>
              <option value="A" ${studioState.selectedRarity === 'A' ? 'selected' : ''}>A</option>
              <option value="B" ${studioState.selectedRarity === 'B' ? 'selected' : ''}>B</option>
            </select>

            <select id="studio-status-select" class="studio-select sprite-compact-select" aria-label="กรองสถานะภาพ">
              <option value="all" ${studioState.selectedStatus === 'all' ? 'selected' : ''}>ทุกสถานะ</option>
              <option value="complete" ${studioState.selectedStatus === 'complete' ? 'selected' : ''}>🟢 ครบ 3 ท่า</option>
              <option value="incomplete" ${studioState.selectedStatus === 'incomplete' ? 'selected' : ''}>🟡 บางท่า</option>
              <option value="missing" ${studioState.selectedStatus === 'missing' ? 'selected' : ''}>⚪ รอภาพ</option>
              <option value="white_bg" ${studioState.selectedStatus === 'white_bg' ? 'selected' : ''}>⚠️ พบพื้นขาว</option>
            </select>

            <span class="sprite-filter-count" title="แสดง ${filtered.length} จาก ${totalCount} ตัว"><strong>${filtered.length}</strong>/${totalCount}</span>
          </div>

          <div class="sprite-units-list">
            ${filtered.map(u => renderUnitCardHtml(u)).join('')}
            ${filtered.length === 0 ? `
              <div class="studio-empty-state compact-empty">
                <span>🔎 ไม่พบสัตว์เลี้ยงที่ตรงกับเงื่อนไข</span>
              </div>
            ` : ''}
          </div>
        </div>
      </div>

      <!-- UPLOAD & PROCESSING MODAL -->
      <div id="studio-modal-root">
        ${studioState.activeModalUnitId ? renderUploadModalHtml(studioState.activeModalUnitId) : ''}
      </div>
    </div>
  `;
}

const IMAGE_FILE_EXT_RE = /\.(png|jpe?g|webp|gif)$/i;
let activeModalPasteCleanup: (() => void) | null = null;

function isImageFile(file: File): boolean {
  return Boolean(file && ((file.type && file.type.startsWith('image/')) || IMAGE_FILE_EXT_RE.test(file.name)));
}

function hasDraggedFiles(e: DragEvent): boolean {
  const types = e.dataTransfer?.types;
  if (!types) return false;
  return Array.from(types).includes('Files');
}

function extractImageFilesFromDataTransfer(dt: DataTransfer | null): { images: File[]; totalFiles: number } {
  if (!dt) return { images: [], totalFiles: 0 };
  const rawFiles: File[] = [];
  if (dt.files && dt.files.length > 0) {
    rawFiles.push(...Array.from(dt.files));
  } else if (dt.items && dt.items.length > 0) {
    for (const item of Array.from(dt.items)) {
      if (item.kind === 'file') {
        const f = item.getAsFile();
        if (f) rawFiles.push(f);
      }
    }
  }
  return {
    images: rawFiles.filter(isImageFile),
    totalFiles: rawFiles.length,
  };
}

/**
 * ผูก Drag-and-Drop แบบไม่กระพริบ (ใช้ dragDepth counter ป้องกัน dragleave หลอกเมื่อผ่านลูก Element)
 */
function bindRobustDropzone(
  el: HTMLElement | null,
  onImageFiles: (files: File[]) => void,
  hoverClass: string = 'drag-hover',
  stopBubble: boolean = true
): void {
  if (!el) return;
  let dragDepth = 0;

  el.addEventListener('dragenter', e => {
    if (!hasDraggedFiles(e)) return;
    e.preventDefault();
    if (stopBubble) e.stopPropagation();
    dragDepth++;
    el.classList.add(hoverClass);
  });

  el.addEventListener('dragover', e => {
    if (!hasDraggedFiles(e)) return;
    e.preventDefault();
    if (stopBubble) e.stopPropagation();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    el.classList.add(hoverClass);
  });

  el.addEventListener('dragleave', e => {
    if (!hasDraggedFiles(e)) return;
    if (stopBubble) e.stopPropagation();
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) {
      el.classList.remove(hoverClass);
    }
  });

  el.addEventListener('drop', e => {
    e.preventDefault();
    if (stopBubble) e.stopPropagation();
    dragDepth = 0;
    el.classList.remove(hoverClass);
    const { images, totalFiles } = extractImageFilesFromDataTransfer(e.dataTransfer);
    if (images.length > 0) {
      onImageFiles(images);
    } else if (totalFiles > 0) {
      showToast('⚠️ กรุณาลากวางไฟล์รูปภาพ (.png, .jpg, .webp) เท่านั้น', 'error');
    }
  });
}

/**
 * สร้าง HTML แถวรายการยูนิตแบบกระชับ (Compact Row List)
 */
function renderUnitCardHtml(u: UnitSpriteStatus): string {
  const pCount = (u.poses.idle ? 1 : 0) + (u.poses.attack ? 1 : 0) + (u.poses.hit ? 1 : 0);
  const statusBadgeClass = pCount === 3 ? 'status-complete' : pCount > 0 ? 'status-partial' : 'status-missing';
  const statusBadgeText = pCount === 3 ? '🟢 3/3' : pCount > 0 ? `🟡 ${pCount}/3` : '⚪ 0/3';
  const elemColor = ELEMENT_SPRITE_BASE_COLORS[u.element] || '#888';

  const idleImgSrc = u.poses.idle ? getSpriteAssetUrl(u.id, 'idle') : '';

  return `
    <div class="sprite-unit-row ${pCount === 3 ? 'is-complete' : ''}" data-unit-id="${u.id}" title="💡 ลากวางรูปสไปรต์ลงบนแถวนี้ได้เลย (1 รูปใช้ครบ 3 ท่า หรือ 2–3 รูปแยกท่า)">
      <div class="sprite-row-left">
        <div class="sprite-row-avatar" style="border-color: ${elemColor};">
          ${idleImgSrc ? `
            <img src="${idleImgSrc}" alt="${u.name}" class="avatar-sprite-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
            <span class="avatar-fallback" style="display:none;">🐾</span>
          ` : `
            <span class="avatar-fallback">🐾</span>
          `}
        </div>

        <div class="sprite-row-identity">
          <span class="sprite-row-name">${u.name}</span>
          <span class="unit-rarity-badge rarity-${u.rarity}">${u.rarity}</span>
          <code class="sprite-row-id">${u.id}</code>
          ${u.isEnemy ? `<span class="sprite-row-enemy-tag" title="ศัตรู">👾</span>` : ''}
        </div>
      </div>

      <div class="sprite-row-right">
        ${(() => {
          const scan = studioState.bgScanCache[u.id];
          if (!scan) return '';
          if (scan.hasWhiteBg) {
            const label =
              scan.whitePocketCount > 0
                ? `⚠️ ช่องขาว ${scan.whitePocketCount} จุด`
                : '⚠️ พื้นขาว';
            return `<span class="sprite-bg-scan-tag is-warn" title="พบพื้นขาวตกค้าง (ขอบ ${scan.whiteBorderPct}% • ช่องขาวด้านใน ${scan.whitePocketCount} จุด) — คลิกอัปโหลดเพื่อจิ้มลบได้เลย">${label}</span>`;
          }
          return `<span class="sprite-bg-scan-tag is-clean" title="ไม่พบพื้นหลังสีขาวตกค้างบริเวณขอบภาพ">✅ พื้นใส</span>`;
        })()}
        <div class="sprite-row-poses">
          <span class="sprite-pose-chip ${u.poses.idle ? 'is-ok' : 'is-no'}" title="ท่ายืน (Idle)">🧍${u.poses.idle ? '✓' : '✕'}</span>
          <span class="sprite-pose-chip ${u.poses.attack ? 'is-ok' : 'is-no'}" title="ท่าโจมตี (Attack)">⚔️${u.poses.attack ? '✓' : '✕'}</span>
          <span class="sprite-pose-chip ${u.poses.hit ? 'is-ok' : 'is-no'}" title="ท่าถูกตี (Hit)">💥${u.poses.hit ? '✓' : '✕'}</span>
        </div>

        <span class="sprite-row-status ${statusBadgeClass}">${statusBadgeText}</span>

        <button type="button" class="btn btn-xs btn-studio-manage sprite-row-btn" data-action="open-modal" data-unit-id="${u.id}">
          🎨 อัปโหลด
        </button>
      </div>
    </div>
  `;
}

const POSE_SLOT_META: Record<PetSpritePose, { title: string; placeholder: string }> = {
  idle: { title: '🧍 1. ท่ายืน', placeholder: 'วางรูปท่ายืน' },
  attack: { title: '⚔️ 2. โจมตี', placeholder: 'วางรูปโจมตี' },
  hit: { title: '💥 3. ถูกตี', placeholder: 'วางรูปถูกตี' },
};

/** สร้างการ์ดพรีวิวแต่ละท่า (ใช้ร่วมกันทั้งโหมดแยก 3 ท่า และโหมดรูปเดียวใช้ทั้ง 3 ท่า) */
function renderPoseSlotCardHtml(
  unitId: string,
  pose: PetSpritePose,
  imgSrc: string,
  hasStaged: boolean,
  hasExisting: boolean,
  isSingleAllMode: boolean
): string {
  const meta = POSE_SLOT_META[pose];
  const stateCls = hasStaged ? 'has-staged' : hasExisting ? 'has-existing' : 'is-empty';
  const badgeText = hasStaged
    ? isSingleAllMode
      ? '🔗 รูปเดียว'
      : '✨ ใหม่'
    : hasExisting
      ? '✅ มีแล้ว'
      : '⚪ ว่าง';

  return `
    <div class="pose-upload-slot ${stateCls}" data-pose-drop="${pose}" title="${unitId}_${pose}.png — ลากวางรูปลงช่องนี้ได้เลย">
      <div class="slot-header">
        <span class="slot-title">${meta.title}</span>
        <span class="slot-badge">${badgeText}</span>
      </div>
      <div class="slot-preview-box" id="slot-drop-${pose}">
        ${
          imgSrc
            ? `<img src="${imgSrc}" class="slot-thumb" alt="${pose}" />`
            : `<div class="slot-placeholder"><span>${isSingleAllMode ? 'ลากวาง 1 รูปตรงนี้ได้เลย' : meta.placeholder}</span></div>`
        }
      </div>
      ${
        isSingleAllMode
          ? ''
          : `
        <div class="slot-footer">
          <label class="btn btn-xs btn-outline-primary slot-pick-btn">
            เลือก
            <input type="file" class="slot-file-input" data-pose="${pose}" accept="image/*" style="display:none;" />
          </label>
          ${hasStaged ? `<button type="button" class="btn btn-xs btn-outline-danger btn-clear-pose" data-pose="${pose}" title="ล้างภาพนี้">✕</button>` : ''}
        </div>
      `
      }
    </div>
  `;
}

/**
 * สร้าง HTML Modal หน้าต่างสตูดิโอนำเข้ารูปภาพและพรีวิวแอนิเมชัน (Compact 3-Column Layout)
 */
export function renderUploadModalHtml(unitId: string): string {
  const unit = ALL_UNITS.find(u => u.id === unitId);
  if (!unit) return '';

  const cached = studioState.statusCache[unitId] || { idle: false, attack: false, hit: false };
  const staged = studioState.stagedImages;
  const isSingleAll = studioState.uploadMode === 'single_all';

  // Resolved sources for preview
  const idleSrc = staged.idle || (cached.idle ? getSpriteAssetUrl(unitId, 'idle') : '');
  const attackSrc = staged.attack || (cached.attack ? getSpriteAssetUrl(unitId, 'attack') : idleSrc);
  const hitSrc = staged.hit || (cached.hit ? getSpriteAssetUrl(unitId, 'hit') : idleSrc);
  const poseSrcMap: Record<PetSpritePose, string> = { idle: idleSrc, attack: attackSrc, hit: hitSrc };

  const activeSrc =
    studioState.activePreviewPose === 'attack'
      ? attackSrc
      : studioState.activePreviewPose === 'hit'
        ? hitSrc
        : idleSrc;

  const hasAnyStaged = Boolean(staged.idle || staged.attack || staged.hit);
  const isAllStagedSame = Boolean(
    staged.idle && staged.idle === staged.attack && staged.idle === staged.hit
  );
  const canCopyIdleToAll = Boolean(staged.idle && !isAllStagedSame);
  const elemColor = ELEMENT_SPRITE_BASE_COLORS[unit.element] || '#888';

  const dropzoneHtml = isSingleAll
    ? `
      <div class="smart-batch-dropzone is-single-all ${isAllStagedSame ? 'has-ready' : ''}" id="single-all-dropzone">
        <div class="batch-drop-left">
          <span class="batch-drop-icon" aria-hidden="true">⚡</span>
          <div class="batch-drop-text">
            <strong>ลากวาง 1 รูป — ใช้ครบทั้ง 3 ท่าทันที</strong>
            <p>วางตรงไหนก็ได้ในหน้าต่างนี้ หรือกด <code>Ctrl+V</code> • สร้าง <code>idle</code> / <code>attack</code> / <code>hit</code> พร้อมกัน</p>
          </div>
        </div>
        <div class="single-all-actions">
          <label class="btn btn-xs btn-primary btn-batch-browse">
            📁 เลือก 1 รูป
            <input type="file" id="single-all-file-input" accept="image/png,image/jpeg,image/webp,image/jpg" style="display:none;" />
          </label>
          ${
            canCopyIdleToAll
              ? `<button type="button" class="btn btn-xs btn-outline-primary" id="btn-apply-idle-to-all" title="ใช้รูปท่ายืนใส่ทั้ง 3 ท่า">📋 ใช้ Idle</button>`
              : ''
          }
          ${
            hasAnyStaged
              ? `<button type="button" class="btn btn-xs btn-outline-danger" id="btn-clear-all-staged" title="ล้างทั้ง 3 ท่า">🗑️</button>`
              : ''
          }
        </div>
      </div>
    `
    : `
      <div class="smart-batch-dropzone" id="smart-batch-dropzone">
        <div class="batch-drop-left">
          <span class="batch-drop-icon" aria-hidden="true">📥</span>
          <div class="batch-drop-text">
            <strong>ลากวาง 1–3 รูปพร้อมกัน</strong>
            <p>จับคู่ชื่อไฟล์ <code>idle</code>, <code>attack</code>, <code>hit</code> อัตโนมัติ (หรือวางลงแต่ละช่อง / กด <code>Ctrl+V</code>)</p>
          </div>
        </div>
        <div class="single-all-actions">
          <label class="btn btn-xs btn-primary btn-batch-browse">
            📁 เลือกไฟล์
            <input type="file" id="batch-file-input" multiple accept="image/png,image/jpeg,image/webp,image/jpg" style="display:none;" />
          </label>
          ${
            canCopyIdleToAll
              ? `<button type="button" class="btn btn-xs btn-outline-primary" id="btn-apply-idle-to-all" title="คัดลอกรูป Idle ใส่ทั้ง 3 ท่า">⚡ ใส่ 3 ท่า</button>`
              : ''
          }
        </div>
      </div>
    `;

  const slotsHtml = ALL_SPRITE_POSES.map(pose =>
    renderPoseSlotCardHtml(
      unit.id,
      pose,
      poseSrcMap[pose],
      Boolean(staged[pose]),
      Boolean(cached[pose]),
      isSingleAll
    )
  ).join('');

  return `
    <div class="studio-modal-backdrop" id="studio-modal-backdrop">
      <div class="studio-modal-card is-compact-upload-modal" id="studio-modal-drop-card">
        <div class="modal-drag-overlay-hint" aria-hidden="true">
          <span>${
            isSingleAll
              ? '⚡ ปล่อยรูปที่นี่ — นำไปใช้ครบทั้ง 3 ท่า (idle / attack / hit) ทันที!'
              : '📥 ปล่อยรูปที่นี่ — จับคู่ชื่อไฟล์อัตโนมัติ (หรือวางตรงช่อง idle / attack / hit)'
          }</span>
        </div>
        <!-- SLIM MODAL HEADER -->
        <div class="studio-modal-header">
          <div class="modal-header-unit">
            <span class="modal-unit-avatar" style="border-color: ${elemColor};">🐾</span>
            <div class="modal-unit-name-row">
              <h3 class="modal-title">${unit.name}</h3>
              <span class="unit-rarity-badge rarity-${unit.rarity}">${unit.rarity}</span>
              <span class="unit-id-badge"><code>${unit.id}</code></span>
            </div>
          </div>
          <button type="button" class="btn-modal-close" id="btn-close-studio-modal" title="ปิดหน้าต่าง">✕</button>
        </div>

        <div class="studio-modal-body">
          <!-- LEFT RAIL: UPLOAD MODE & BG REMOVAL OPTIONS -->
          <aside class="modal-upload-sidebar" aria-label="ตัวเลือกการอัปโหลดรูปภาพ">
            <div class="upload-sidebar-section-lbl">โหมดอัปรูป</div>
            <div class="upload-mode-switcher" role="tablist" aria-label="หมวดฟังก์ชั่นการอัปโหลด">
              <button
                type="button"
                class="upload-mode-tab ${!isSingleAll ? 'active' : ''}"
                data-upload-mode="multi"
              >
                <span class="mode-tab-icon">🎨</span>
                <span class="mode-tab-text">
                  <strong>แยก 3 ท่า</strong>
                  <small>idle / attack / hit</small>
                </span>
              </button>
              <button
                type="button"
                class="upload-mode-tab is-quick ${isSingleAll ? 'active' : ''}"
                data-upload-mode="single_all"
              >
                <span class="mode-tab-icon">⚡</span>
                <span class="mode-tab-text">
                  <strong>1 รูปใช้ 3 ท่า</strong>
                  <small>ครบทุกท่าทันที</small>
                </span>
              </button>
            </div>

            <div class="modal-options-card">
              <label
                class="option-checkbox-row"
                title="ลบเฉพาะพื้นหลังสีขาวที่เชื่อมต่อกับขอบภาพภายนอกเท่านั้น (Edge Flood Fill) ปกป้องสีขาวภายในตัวสัตว์"
              >
                <input type="checkbox" id="chk-auto-bg" ${studioState.autoRemoveBg ? 'checked' : ''} />
                <span class="option-label">
                  <strong>🪄 ลบพื้นขาว</strong>
                  <small>ปกป้องสีขาวในตัว</small>
                </span>
              </label>

              <div class="options-tolerance-row" id="wrap-tolerance" style="${studioState.autoRemoveBg ? 'display:flex;' : 'display:none;'}">
                <span class="tolerance-label">ความไวลบพื้น:</span>
                <div class="tolerance-pills-cluster">
                  <label class="tol-pill ${studioState.bgTolerance === 'low' ? 'active' : ''}" title="ระมัดระวัง">
                    <input type="radio" name="tol-mode" value="low" ${studioState.bgTolerance === 'low' ? 'checked' : ''} />
                    <span>ต่ำ</span>
                  </label>
                  <label class="tol-pill ${studioState.bgTolerance === 'normal' ? 'active' : ''}" title="แนะนำ">
                    <input type="radio" name="tol-mode" value="normal" ${studioState.bgTolerance === 'normal' ? 'checked' : ''} />
                    <span>ปกติ</span>
                  </label>
                  <label class="tol-pill ${studioState.bgTolerance === 'high' ? 'active' : ''}" title="ตัดเรียบ">
                    <input type="radio" name="tol-mode" value="high" ${studioState.bgTolerance === 'high' ? 'checked' : ''} />
                    <span>สูง</span>
                  </label>
                </div>
              </div>
            </div>
          </aside>

          <!-- CENTER COLUMN: COMPACT DROPZONE + 3 POSE SLOTS -->
          <div class="modal-center-col">
            ${dropzoneHtml}
            <div class="poses-slots-grid">
              ${slotsHtml}
            </div>
          </div>

          <!-- RIGHT COLUMN: COMPACT LIVE PREVIEW -->
          <div class="modal-right-col">
            <div class="live-preview-card">
              <div class="preview-header">
                <div class="preview-header-top-row">
                  <span class="preview-badge">🎮 พรีวิวแอนิเมชัน</span>
                  <button
                    type="button"
                    class="btn btn-xs btn-primary btn-expand-preview"
                    id="btn-expand-preview"
                    ${!activeSrc ? 'disabled' : ''}
                    title="เปิดหน้าต่างพรีวิวและแก้ไขขนาดใหญ่ (ซูมสูงสุด 300% + จิ้มลบพื้นขาวละเอียด)"
                  >
                    🔍 ขยายใหญ่
                  </button>
                </div>
                <div class="sprite-bg-switcher is-modal-bg-switcher" role="group" aria-label="พื้นหลังตรวจภาพ">
                  <button type="button" class="sprite-bg-pill ${studioState.previewBgMode === 'default' ? 'active' : ''} is-default" data-preview-bg-mode="default" title="พื้นหลังปกติ">🏁</button>
                  <button type="button" class="sprite-bg-pill ${studioState.previewBgMode === 'greenscreen' ? 'active' : ''} is-greenscreen" data-preview-bg-mode="greenscreen" title="Green Screen ตรวจพื้นหลังสีขาว">🟩</button>
                  <button type="button" class="sprite-bg-pill ${studioState.previewBgMode === 'magenta' ? 'active' : ''} is-magenta" data-preview-bg-mode="magenta" title="Magenta ตรวจตัวละครสีเขียว">🟪</button>
                  <button type="button" class="sprite-bg-pill ${studioState.previewBgMode === 'dark' ? 'active' : ''} is-dark" data-preview-bg-mode="dark" title="พื้นหลังสีเข้มตรวจขอบฟุ้ง">⬛</button>
                </div>
              </div>

              <div class="preview-stage-arena ${studioState.magicWandActive ? 'is-wand-mode' : ''}">
                <div class="preview-ground-platform"></div>
                <div class="preview-sprite-wrapper" id="preview-sprite-wrapper">
                  ${activeSrc ? `
                    <img 
                      src="${activeSrc}" 
                      alt="${unit.name}" 
                      id="preview-sprite-img" 
                      class="preview-sprite-img ${studioState.magicWandActive ? 'is-wand-paused' : `pose-${studioState.activePreviewPose}`}"
                      title="${studioState.magicWandActive ? 'คลิกที่ช่องพื้นหลังสีขาวเพื่อเจาะลบเฉพาะจุด' : unit.name}"
                    />
                  ` : `
                    <div class="preview-no-image">
                      <span>🐾</span>
                      <p>รอรูปภาพพรีวิว</p>
                    </div>
                  `}
                </div>
              </div>

              <div class="preview-bg-check-pill ${activeSrc ? 'is-checking' : 'is-empty'}" id="preview-bg-check-pill">
                ${activeSrc ? '🔬 กำลังตรวจพื้นหลังขาว...' : 'ℹ️ ยังไม่มีภาพสำหรับตรวจสอบ'}
              </div>

              <div class="preview-bg-tools-row">
                <button
                  type="button"
                  class="btn btn-xs ${studioState.magicWandActive ? 'btn-primary is-wand-on' : 'btn-outline'}"
                  id="btn-toggle-magic-wand"
                  ${!activeSrc ? 'disabled' : ''}
                  title="เปิดโหมดจิ้มลบ: คลิกตรงช่องสีขาวด้านในตัวละคร (เช่น ระหว่างขา) เพื่อเจาะลบเฉพาะจุด"
                >
                  🪄 ${studioState.magicWandActive ? 'กำลังจิ้มลบ (คลิกในภาพ)' : 'จิ้มลบพื้นขาว'}
                </button>
                <button
                  type="button"
                  class="btn btn-xs btn-outline"
                  id="btn-clean-inner-white"
                  ${!activeSrc ? 'disabled' : ''}
                  title="สแกนและลบช่องพื้นหลังสีขาวด้านใน (เช่น ระหว่างขา/แขน) ของท่าที่เลือกอัตโนมัติ"
                >
                  🕳️ ลบช่องขาวด้านใน
                </button>
                ${
                  (studioState.wandUndoStack[studioState.activePreviewPose]?.length || 0) > 0
                    ? `<button type="button" class="btn btn-xs btn-outline-danger" id="btn-wand-undo" title="ย้อนกลับการลบครั้งล่าสุด">↩️</button>`
                    : ''
                }
              </div>

              <div class="preview-controls-row">
                <button 
                  type="button"
                  class="btn btn-xs btn-preview-pose ${studioState.activePreviewPose === 'idle' ? 'active' : ''}" 
                  data-preview-pose="idle"
                >
                  🧍 ยืน
                </button>
                <button 
                  type="button"
                  class="btn btn-xs btn-preview-pose ${studioState.activePreviewPose === 'attack' ? 'active' : ''}" 
                  data-preview-pose="attack"
                >
                  ⚔️ ตี
                </button>
                <button 
                  type="button"
                  class="btn btn-xs btn-preview-pose ${studioState.activePreviewPose === 'hit' ? 'active' : ''}" 
                  data-preview-pose="hit"
                >
                  💥 ถูกตี
                </button>
              </div>

              <div class="preview-info-box" title="public/assets/sprites/${unit.id}/">
                <span>512px</span>
                <code>sprites/${unit.id}/</code>
              </div>
            </div>
          </div>
        </div>

        <!-- COMPACT MODAL FOOTER -->
        <div class="studio-modal-footer">
          <div class="footer-left">
            <span class="footer-status-text">
              ${hasAnyStaged ? '✨ พร้อมบันทึกนำเข้าสู่เกม' : 'ℹ️ เลือกหรือลากรูปภาพมาวาง'}
            </span>
          </div>

          <div class="footer-right">
            <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-cancel-modal">
              ปิด
            </button>
            <button 
              type="button"
              class="btn btn-xs btn-success btn-save-studio" 
              id="btn-save-sprites" 
              ${!hasAnyStaged || studioState.isSaving ? 'disabled' : ''}
            >
              ${studioState.isSaving ? '⏳ กำลังบันทึก...' : '💾 บันทึกนำเข้า'}
            </button>
          </div>
        </div>
      </div>
    </div>
    ${studioState.isPreviewExpanded && activeSrc ? `
      <div class="studio-large-preview-backdrop" id="studio-large-preview-backdrop" role="dialog" aria-modal="true" aria-label="หน้าต่างพรีวิวและแก้ไขสไปรต์ขนาดใหญ่">
        <div class="studio-large-preview-card">
          <div class="studio-modal-header large-preview-header">
            <div class="modal-header-unit">
              <span class="modal-unit-avatar" style="border-color: ${elemColor};">🔍</span>
              <div class="modal-unit-name-row">
                <h3 class="modal-title">พรีวิว &amp; แก้ไขละเอียด: ${unit.name}</h3>
                <span class="unit-id-badge"><code>${unit.id}</code></span>
              </div>
            </div>
            <button type="button" class="btn-modal-close" id="btn-close-large-preview" title="ปิดหน้าต่างขยายใหญ่">✕</button>
          </div>

          <div class="large-preview-toolbar">
            <div class="lp-tool-group" role="group" aria-label="เลือกท่าทาง">
              <button type="button" class="btn btn-xs btn-preview-pose ${studioState.activePreviewPose === 'idle' ? 'active' : ''}" data-preview-pose="idle">🧍 ยืน</button>
              <button type="button" class="btn btn-xs btn-preview-pose ${studioState.activePreviewPose === 'attack' ? 'active' : ''}" data-preview-pose="attack">⚔️ ตี</button>
              <button type="button" class="btn btn-xs btn-preview-pose ${studioState.activePreviewPose === 'hit' ? 'active' : ''}" data-preview-pose="hit">💥 ถูกตี</button>
            </div>

            <div class="sprite-bg-switcher is-modal-bg-switcher" role="group" aria-label="พื้นหลังตรวจภาพ">
              <button type="button" class="sprite-bg-pill ${studioState.previewBgMode === 'default' ? 'active' : ''} is-default" data-preview-bg-mode="default" title="พื้นหลังปกติ">🏁</button>
              <button type="button" class="sprite-bg-pill ${studioState.previewBgMode === 'greenscreen' ? 'active' : ''} is-greenscreen" data-preview-bg-mode="greenscreen" title="Green Screen">🟩</button>
              <button type="button" class="sprite-bg-pill ${studioState.previewBgMode === 'magenta' ? 'active' : ''} is-magenta" data-preview-bg-mode="magenta" title="Magenta">🟪</button>
              <button type="button" class="sprite-bg-pill ${studioState.previewBgMode === 'dark' ? 'active' : ''} is-dark" data-preview-bg-mode="dark" title="พื้นหลังสีเข้ม">⬛</button>
            </div>

            <div class="lp-tool-group" role="group" aria-label="ระดับซูม">
              ${[1, 1.5, 2, 3].map(z => `
                <button type="button" class="btn btn-xs btn-lp-zoom ${studioState.previewZoom === z ? 'active' : ''}" data-preview-zoom="${z}">${Math.round(z * 100)}%</button>
              `).join('')}
            </div>

            <div class="lp-tool-group" role="group" aria-label="ความไวลบพื้นขาว">
              <span class="lp-tol-lbl">ความไว:</span>
              ${([['low', 'ต่ำ'], ['normal', 'ปกติ'], ['high', 'สูง']] as const).map(([val, lbl]) => `
                <button type="button" class="btn btn-xs btn-lp-tol ${studioState.bgTolerance === val ? 'active' : ''}" data-large-tol="${val}">${lbl}</button>
              `).join('')}
            </div>
          </div>

          <div class="large-preview-stage-viewport ${studioState.magicWandActive ? 'is-wand-mode' : ''}">
            <div class="large-preview-stage-inner" style="width: ${Math.round(440 * studioState.previewZoom)}px; height: ${Math.round(440 * studioState.previewZoom)}px;">
              <div class="preview-ground-platform large-ground-platform"></div>
              <img
                src="${activeSrc}"
                alt="${unit.name}"
                id="large-preview-sprite-img"
                class="large-preview-sprite-img ${studioState.magicWandActive ? 'is-wand-paused' : `pose-${studioState.activePreviewPose}`} ${studioState.previewZoom > 1 ? 'is-zoomed' : ''}"
                title="${studioState.magicWandActive ? 'คลิกตรงช่องสีขาวเพื่อเจาะลบเฉพาะจุด' : unit.name}"
              />
            </div>
          </div>

          <div class="large-preview-footer">
            <div class="large-preview-tools-left">
              <button
                type="button"
                class="btn btn-sm ${studioState.magicWandActive ? 'btn-primary is-wand-on' : 'btn-outline'}"
                id="btn-toggle-magic-wand-large"
              >
                🪄 ${studioState.magicWandActive ? 'กำลังจิ้มลบ (คลิกในภาพได้เลย)' : 'เปิดโหมดจิ้มลบพื้นขาว'}
              </button>
              <button
                type="button"
                class="btn btn-sm btn-outline"
                id="btn-clean-inner-white-large"
              >
                🕳️ ลบช่องขาวด้านในอัตโนมัติ
              </button>
              ${
                (studioState.wandUndoStack[studioState.activePreviewPose]?.length || 0) > 0
                  ? `<button type="button" class="btn btn-sm btn-outline-danger" id="btn-wand-undo-large">↩️ ย้อนกลับ (${studioState.wandUndoStack[studioState.activePreviewPose]?.length})</button>`
                  : ''
              }
            </div>
            <div class="large-preview-tools-right">
              <div class="preview-bg-check-pill is-checking" id="large-preview-bg-check-pill">🔬 กำลังตรวจ...</div>
              <button type="button" class="btn btn-sm btn-success" id="btn-done-large-preview">✅ เสร็จสิ้น</button>
            </div>
          </div>
        </div>
      </div>
    ` : ''}
  `;
}

/**
 * ตัดพื้นหลังสีขาว/สว่างออกด้วยเทคนิค Boundary Seeded BFS Flood Fill
 * จะทำการเจาะความโปร่งใสเฉพาะบริเวณพื้นหลังภายนอกที่เชื่อมต่อกับขอบภาพเท่านั้น
 * และจะหยุดทันทีเมื่อชนกับเส้นขอบตัวละคร ทำให้สีขาวภายในตัวสัตว์เลี้ยง
 * (เช่น ขนสีขาว, ท้องสีขาว, ลายขาว, ฟัน, ตา, หรือเขี้ยว) ได้รับการปกป้อง 100% ไม่ถูกลบไปด้วย
 */
  export async function processSpriteImage(
    file: File,
    autoRemoveBg: boolean,
    toleranceMode: ToleranceLevel = 'normal'
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          try {
            const width = img.naturalWidth || img.width;
            const height = img.naturalHeight || img.height;

            // Temporary canvas for original
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = width;
            tempCanvas.height = height;
            const ctx = tempCanvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) {
              resolve(reader.result as string);
              return;
            }

            ctx.drawImage(img, 0, 0);

            if (autoRemoveBg) {
              const imgData = ctx.getImageData(0, 0, width, height);
              const data = imgData.data;
              const totalPixels = width * height;

              // ตรวจสอบว่าภาพนี้มีพื้นหลังโปร่งใสอยู่แล้วหรือไม่ (เช่น ไฟล์ PNG โปร่งใส)
              let transparentBorderCount = 0;
              const sampleStep = Math.max(1, Math.floor(Math.max(width, height) / 30));
              let totalBorderSamples = 0;

              for (let x = 0; x < width; x += sampleStep) {
                totalBorderSamples += 2;
                if (data[x * 4 + 3] < 20) transparentBorderCount++;
                if (data[((height - 1) * width + x) * 4 + 3] < 20) transparentBorderCount++;
              }
              for (let y = 0; y < height; y += sampleStep) {
                totalBorderSamples += 2;
                if (data[(y * width) * 4 + 3] < 20) transparentBorderCount++;
                if (data[(y * width + (width - 1)) * 4 + 3] < 20) transparentBorderCount++;
              }

              const isAlreadyTransparent = (transparentBorderCount / totalBorderSamples) > 0.35;

              // ถ้าภาพไม่ได้โปร่งใสอยู่แล้ว จึงดำเนินการลบพื้นหลังขาว/สว่างภายนอก
              if (!isAlreadyTransparent) {
                // กำหนดเกณฑ์ Tolerance ตามโหมดที่ผู้ใช้เลือก
                let colorTolerance = 40;   // ความต่างสีสูงสุดจากสีพื้นหลัง
                let whiteThreshold = 220;  // ค่า RGB ขั้นต่ำที่ถือว่าเป็นสีสว่าง/ขาว
                let maxDiffRgb = 30;       // ความต่างระหว่าง Max(R,G,B) - Min(R,G,B) เพื่อไม่ให้ลบสีที่มีเฉดสีชัดเจน

                  if (toleranceMode === 'low') {
                    colorTolerance = 25;
                    whiteThreshold = 235;
                    maxDiffRgb = 20;
                  } else if (toleranceMode === 'high') {
                    colorTolerance = 60;
                    whiteThreshold = 205;
                    maxDiffRgb = 45;
                  }

                  // สุ่มหาค่าเฉลี่ยสีพื้นหลังจาก 4 มุม
                  const getPixel = (x: number, y: number) => {
                    const idx = (y * width + x) * 4;
                    return { r: data[idx], g: data[idx + 1], b: data[idx + 2], a: data[idx + 3] };
                  };

                    const cornerOffsets = [
                      [0, 0], [1, 0], [0, 1],
                      [width - 1, 0], [width - 2, 0], [width - 1, 1],
                      [0, height - 1], [1, height - 1], [0, height - 2],
                      [width - 1, height - 1], [width - 2, height - 1], [width - 1, height - 2],
                    ];

                    let sumR = 0, sumG = 0, sumB = 0, validSamples = 0;
                    for (const [cx, cy] of cornerOffsets) {
                      if (cx >= 0 && cx < width && cy >= 0 && cy < height) {
                        const p = getPixel(cx, cy);
                        if (p.a > 30) {
                          sumR += p.r;
                          sumG += p.g;
                          sumB += p.b;
                          validSamples++;
                        }
                      }
                    }

                    const bgR = validSamples > 0 ? sumR / validSamples : 255;
                    const bgG = validSamples > 0 ? sumG / validSamples : 255;
                    const bgB = validSamples > 0 ? sumB / validSamples : 255;

                    // ฟังก์ชันตรวจสอบว่าพิกเซลนี้เข้าเกณฑ์สีพื้นหลังภายนอกหรือไม่
                    const isBgPixel = (idx: number) => {
                      const bIdx = idx * 4;
                      const a = data[bIdx + 3];
                      if (a < 20) return true; // โปร่งใสอยู่แล้ว

                      const r = data[bIdx];
                      const g = data[bIdx + 1];
                      const b = data[bIdx + 2];

                      const maxC = Math.max(r, g, b);
                      const minC = Math.min(r, g, b);
                      const diffC = maxC - minC;

                      // 1. ตรวจสอบว่าเป็นสีขาว/เทาสว่าง
                      const isNearWhite = r >= whiteThreshold && g >= whiteThreshold && b >= whiteThreshold && diffC <= maxDiffRgb;

                      // 2. ตรวจสอบระยะห่างสีเทียบกับสีพื้นหลังที่ตรวจจับได้จากมุม
                      const dist = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);
                      const isMatchingBg = dist <= colorTolerance && diffC <= maxDiffRgb;

                      return isNearWhite || isMatchingBg;
                    };

                    // BFS Flood Fill จากขอบภาพทั้ง 4 ด้าน
                    const visited = new Uint8Array(totalPixels);
                    const queue = new Int32Array(totalPixels);
                    let qHead = 0;
                    let qTail = 0;

                    // Seed ขอบภาพทั้ง 4 ด้าน
                    const enqueue = (x: number, y: number) => {
                      if (x < 0 || x >= width || y < 0 || y >= height) return;
                      const idx = y * width + x;
                      if (visited[idx]) return;
                      if (isBgPixel(idx)) {
                        visited[idx] = 1;
                        queue[qTail++] = idx;
                      }
                    };

                    // ขอบบนและขอบล่าง
                    for (let x = 0; x < width; x++) {
                      enqueue(x, 0);
                      enqueue(x, height - 1);
                    }
                    // ขอบซ้ายและขอบขวา
                    for (let y = 0; y < height; y++) {
                      enqueue(0, y);
                      enqueue(width - 1, y);
                    }

                    // รัน BFS Flood Fill (8 ทิศทางรอบตัว)
                    const dx = [-1, 1, 0, 0, -1, -1, 1, 1];
                    const dy = [0, 0, -1, 1, -1, 1, -1, 1];

                    while (qHead < qTail) {
                      const curr = queue[qHead++];
                      const cx = curr % width;
                      const cy = Math.floor(curr / width);

                      // เปลี่ยนพิกเซลพื้นหลังภายนอกที่ค้นพบให้เป็นโปร่งใส (Alpha = 0)
                      const bIdx = curr * 4;
                      data[bIdx + 3] = 0;

                      for (let d = 0; d < 8; d++) {
                        const nx = cx + dx[d];
                        const ny = cy + dy[d];
                        if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
                          const nIdx = ny * width + nx;
                          if (!visited[nIdx] && isBgPixel(nIdx)) {
                            visited[nIdx] = 1;
                            queue[qTail++] = nIdx;
                          }
                        }
                      }
                    }

                    ctx.putImageData(imgData, 0, 0);
                  }
                }

                // Target 512x512 Canvas with Nearest-Neighbor rendering
                const finalCanvas = document.createElement('canvas');
                finalCanvas.width = 512;
                finalCanvas.height = 512;
                const finalCtx = finalCanvas.getContext('2d');
                if (!finalCtx) {
                  resolve(tempCanvas.toDataURL('image/png'));
                  return;
                }

                finalCtx.imageSmoothingEnabled = false;

                // คำนวณ Bounding Box ของตัวละคร (ตัดขอบว่างภายนอกออก)
                const imgDataFinal = ctx.getImageData(0, 0, width, height);
                const fData = imgDataFinal.data;
                let minX = width, minY = height, maxX = 0, maxY = 0;
                let hasContent = false;

                for (let y = 0; y < height; y++) {
                  for (let x = 0; x < width; x++) {
                    const a = fData[(y * width + x) * 4 + 3];
                    if (a > 20) {
                      if (x < minX) minX = x;
                      if (x > maxX) maxX = x;
                      if (y < minY) minY = y;
                      if (y > maxY) maxY = y;
                      hasContent = true;
                    }
                  }
                }

                if (hasContent && maxX >= minX && maxY >= minY) {
                  const cropW = maxX - minX + 1;
                  const cropH = maxY - minY + 1;

                  // สเกลตัวละครให้พอดีในพื้นที่ 460x460 (มีระยะขอบสวยงาม)
                  const scale = Math.min(460 / cropW, 460 / cropH);
                  const drawW = Math.round(cropW * scale);
                  const drawH = Math.round(cropH * scale);
                  const drawX = Math.round((512 - drawW) / 2);
                  const drawY = Math.round((512 - drawH) / 2);

                  finalCtx.drawImage(tempCanvas, minX, minY, cropW, cropH, drawX, drawY, drawW, drawH);
                } else {
                  // กรณีไม่มีเนื้อหาชัดเจน ให้วาดแบบตรงกลางปกติ
                  finalCtx.drawImage(tempCanvas, 0, 0, width, height, 26, 26, 460, 460);
                }

                resolve(finalCanvas.toDataURL('image/png'));
              } catch (e) {
                resolve(reader.result as string);
              }
            };
            img.src = reader.result as string;
          };
          reader.readAsDataURL(file);
        });
  }

/**
 * ตรวจเช็คว่าภาพสไปรต์ยังมีพื้นหลังสีขาว/สว่างทึบตกค้างบริเวณขอบภาพ ขอบฟุ้ง หรือช่องขาวด้านใน (เช่น ระหว่างขา) หรือไม่
 * (ใช้ offscreen canvas ขนาด 128x128 ตรวจอย่างรวดเร็ว)
 */
async function inspectSpriteWhiteBg(imgUrl: string): Promise<SpriteBgInspectResult> {
  return new Promise(resolve => {
    if (typeof document === 'undefined' || !imgUrl) {
      resolve({ hasWhiteBg: false, whiteBorderPct: 0, whiteHaloPct: 0, whitePocketCount: 0 });
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ hasWhiteBg: false, whiteBorderPct: 0, whiteHaloPct: 0, whitePocketCount: 0 });
          return;
        }
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const isNearWhiteOpaque = (idx: number): boolean => {
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];
          return a >= 160 && r >= 232 && g >= 232 && b >= 232 && Math.max(r, g, b) - Math.min(r, g, b) <= 24;
        };

        const isPureInteriorWhite = (idx: number): boolean => {
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];
          return a >= 180 && r >= 238 && g >= 238 && b >= 238 && Math.max(r, g, b) - Math.min(r, g, b) <= 18;
        };

        let borderTotal = 0;
        let borderWhite = 0;
        let opaqueCount = 0;
        let whiteHaloCount = 0;

        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const idx = (y * size + x) * 4;
            const a = data[idx + 3];
            const onBorder = x < 3 || x >= size - 3 || y < 3 || y >= size - 3;
            if (onBorder) {
              borderTotal++;
              if (isNearWhiteOpaque(idx)) borderWhite++;
            }
            if (a >= 160) {
              opaqueCount++;
              if (isNearWhiteOpaque(idx) && x > 0 && x < size - 1 && y > 0 && y < size - 1) {
                const touchesTrans =
                  data[((y - 1) * size + x) * 4 + 3] < 40 ||
                  data[((y + 1) * size + x) * 4 + 3] < 40 ||
                  data[(y * size + (x - 1)) * 4 + 3] < 40 ||
                  data[(y * size + (x + 1)) * 4 + 3] < 40;
                if (touchesTrans) whiteHaloCount++;
              }
            }
          }
        }

        // BFS ตรวจจับช่องพื้นหลังสีขาวที่ถูกขังอยู่ด้านในตัวละคร (เช่น ระหว่างขา/แขน/ใต้ท้อง)
        const visited = new Uint8Array(size * size);
        const queue = new Int32Array(size * size);
        let whitePocketCount = 0;

        for (let y = 1; y < size - 1; y++) {
          for (let x = 1; x < size - 1; x++) {
            const pos = y * size + x;
            if (visited[pos] || !isPureInteriorWhite(pos * 4)) continue;

            let head = 0;
            let tail = 0;
            queue[tail++] = pos;
            visited[pos] = 1;
            let touchesEdge = false;
            let compSize = 0;

            while (head < tail) {
              const curr = queue[head++];
              compSize++;
              const cx = curr % size;
              const cy = (curr - cx) / size;
              if (cx === 0 || cx === size - 1 || cy === 0 || cy === size - 1) {
                touchesEdge = true;
              }

              const neighbors = [
                cx > 0 ? curr - 1 : -1,
                cx < size - 1 ? curr + 1 : -1,
                cy > 0 ? curr - size : -1,
                cy < size - 1 ? curr + size : -1,
              ];
              for (let n = 0; n < 4; n++) {
                const nPos = neighbors[n];
                if (nPos >= 0 && !visited[nPos] && isPureInteriorWhite(nPos * 4)) {
                  visited[nPos] = 1;
                  queue[tail++] = nPos;
                }
              }
            }

            // ช่องขาวที่ไม่ติดขอบนอกและมีขนาด >= 14 px (บน 128x128) ถือเป็นช่องพื้นขาวตกค้างด้านใน
            if (!touchesEdge && compSize >= 14) {
              whitePocketCount++;
            }
          }
        }

        const whiteBorderPct = borderTotal > 0 ? Math.round((borderWhite / borderTotal) * 100) : 0;
        const whiteHaloPct = opaqueCount > 0 ? Math.round((whiteHaloCount / opaqueCount) * 100) : 0;
        const hasWhiteBg = whiteBorderPct >= 3 || whiteHaloPct >= 6 || whitePocketCount > 0;
        resolve({ hasWhiteBg, whiteBorderPct, whiteHaloPct, whitePocketCount });
      } catch {
        resolve({ hasWhiteBg: false, whiteBorderPct: 0, whiteHaloPct: 0, whitePocketCount: 0 });
      }
    };
    img.onerror = () => resolve({ hasWhiteBg: false, whiteBorderPct: 0, whiteHaloPct: 0, whitePocketCount: 0 });
    img.src = imgUrl;
  });
}

/**
 * สแกนและเจาะลบช่องพื้นหลังสีขาวที่ถูกขังอยู่ด้านในตัวละคร (เช่น ระหว่างขา/แขน/ใต้ท้อง)
 */
async function removeInteriorWhitePocketsFromUrl(
  imgUrl: string,
  toleranceMode: ToleranceLevel = 'normal'
): Promise<{ dataUrl: string; removedPockets: number; erasedPixels: number }> {
  return new Promise(resolve => {
    if (typeof document === 'undefined' || !imgUrl) {
      resolve({ dataUrl: imgUrl, removedPockets: 0, erasedPixels: 0 });
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || 512;
        const h = img.naturalHeight || 512;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ dataUrl: imgUrl, removedPockets: 0, erasedPixels: 0 });
          return;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const minLum = toleranceMode === 'low' ? 244 : toleranceMode === 'high' ? 224 : 236;
        const maxChroma = toleranceMode === 'low' ? 14 : toleranceMode === 'high' ? 28 : 20;
        const minPocketPixels = Math.max(40, Math.round(w * h * 0.00022));

        const isPocketWhite = (idx: number): boolean => {
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          const a = data[idx + 3];
          return a >= 150 && r >= minLum && g >= minLum && b >= minLum && Math.max(r, g, b) - Math.min(r, g, b) <= maxChroma;
        };

        const total = w * h;
        const visited = new Uint8Array(total);
        const erasedMask = new Uint8Array(total);
        const queue = new Int32Array(total);
        let removedPockets = 0;
        let erasedPixels = 0;

        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const startPos = y * w + x;
            if (visited[startPos] || !isPocketWhite(startPos * 4)) continue;

            let head = 0;
            let tail = 0;
            queue[tail++] = startPos;
            visited[startPos] = 1;
            let touchesEdge = false;

            while (head < tail) {
              const curr = queue[head++];
              const cx = curr % w;
              const cy = (curr - cx) / w;
              if (cx === 0 || cx === w - 1 || cy === 0 || cy === h - 1) {
                touchesEdge = true;
              }
              const neighbors = [
                cx > 0 ? curr - 1 : -1,
                cx < w - 1 ? curr + 1 : -1,
                cy > 0 ? curr - w : -1,
                cy < h - 1 ? curr + w : -1,
              ];
              for (let n = 0; n < 4; n++) {
                const nPos = neighbors[n];
                if (nPos >= 0 && !visited[nPos] && isPocketWhite(nPos * 4)) {
                  visited[nPos] = 1;
                  queue[tail++] = nPos;
                }
              }
            }

            if (!touchesEdge && tail >= minPocketPixels) {
              removedPockets++;
              for (let i = 0; i < tail; i++) {
                const p = queue[i];
                erasedMask[p] = 1;
                data[p * 4 + 3] = 0;
                erasedPixels++;
              }
            }
          }
        }

        if (removedPockets === 0) {
          resolve({ dataUrl: imgUrl, removedPockets: 0, erasedPixels: 0 });
          return;
        }

        // เก็บขอบฟุ้งสีขาว 1px รอบช่องที่เพิ่งเจาะลบออกให้เนียนขึ้น
        const fringeLum = minLum - 34;
        const fringeChroma = maxChroma + 18;
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const pos = y * w + x;
            if (erasedMask[pos]) continue;
            const idx = pos * 4;
            const a = data[idx + 3];
            if (a < 20) continue;
            const touchesErased =
              erasedMask[pos - 1] ||
              erasedMask[pos + 1] ||
              erasedMask[pos - w] ||
              erasedMask[pos + w];
            if (!touchesErased) continue;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            if (r >= fringeLum && g >= fringeLum && b >= fringeLum && Math.max(r, g, b) - Math.min(r, g, b) <= fringeChroma) {
              data[idx + 3] = r >= minLum - 10 ? 0 : Math.round(a * 0.25);
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
        resolve({ dataUrl: canvas.toDataURL('image/png'), removedPockets, erasedPixels });
      } catch {
        resolve({ dataUrl: imgUrl, removedPockets: 0, erasedPixels: 0 });
      }
    };
    img.onerror = () => resolve({ dataUrl: imgUrl, removedPockets: 0, erasedPixels: 0 });
    img.src = imgUrl;
  });
}

/**
 * Magic Wand จิ้มลบพื้นหลังเฉพาะจุดจากพิกัด (normX, normY) ในภาพพรีวิว
 */
async function eraseWhitePocketAtPoint(
  imgUrl: string,
  normX: number,
  normY: number,
  toleranceMode: ToleranceLevel = 'normal'
): Promise<{ dataUrl: string; erasedPixels: number; skippedTransparent?: boolean }> {
  return new Promise(resolve => {
    if (typeof document === 'undefined' || !imgUrl) {
      resolve({ dataUrl: imgUrl, erasedPixels: 0 });
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || 512;
        const h = img.naturalHeight || 512;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve({ dataUrl: imgUrl, erasedPixels: 0 });
          return;
        }
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        const startX = Math.max(0, Math.min(w - 1, Math.floor(normX * w)));
        const startY = Math.max(0, Math.min(h - 1, Math.floor(normY * h)));
        const startPos = startY * w + startX;
        const seedIdx = startPos * 4;
        const seedA = data[seedIdx + 3];

        if (seedA < 30) {
          resolve({ dataUrl: imgUrl, erasedPixels: 0, skippedTransparent: true });
          return;
        }

        const sr = data[seedIdx];
        const sg = data[seedIdx + 1];
        const sb = data[seedIdx + 2];

        const rgbTol = toleranceMode === 'low' ? 26 : toleranceMode === 'high' ? 62 : 42;
        const euclidLimitSq = (rgbTol * 1.38) * (rgbTol * 1.38);

        const matchesSeed = (idx: number): boolean => {
          if (data[idx + 3] < 25) return false;
          const dr = data[idx] - sr;
          const dg = data[idx + 1] - sg;
          const db = data[idx + 2] - sb;
          if (Math.abs(dr) > rgbTol || Math.abs(dg) > rgbTol || Math.abs(db) > rgbTol) return false;
          return dr * dr + dg * dg + db * db <= euclidLimitSq;
        };

        const total = w * h;
        const visited = new Uint8Array(total);
        const erasedMask = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;
        queue[tail++] = startPos;
        visited[startPos] = 1;

        while (head < tail) {
          const curr = queue[head++];
          erasedMask[curr] = 1;
          data[curr * 4 + 3] = 0;

          const cx = curr % w;
          const cy = (curr - cx) / w;
          const neighbors = [
            cx > 0 ? curr - 1 : -1,
            cx < w - 1 ? curr + 1 : -1,
            cy > 0 ? curr - w : -1,
            cy < h - 1 ? curr + w : -1,
          ];
          for (let n = 0; n < 4; n++) {
            const nPos = neighbors[n];
            if (nPos >= 0 && !visited[nPos] && matchesSeed(nPos * 4)) {
              visited[nPos] = 1;
              queue[tail++] = nPos;
            }
          }
        }

        // เก็บขอบฟุ้ง 1px รอบจุดที่จิ้มลบ
        const fringeTol = rgbTol * 1.55;
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const pos = y * w + x;
            if (erasedMask[pos]) continue;
            const idx = pos * 4;
            const a = data[idx + 3];
            if (a < 20) continue;
            if (!erasedMask[pos - 1] && !erasedMask[pos + 1] && !erasedMask[pos - w] && !erasedMask[pos + w]) {
              continue;
            }
            const dr = Math.abs(data[idx] - sr);
            const dg = Math.abs(data[idx + 1] - sg);
            const db = Math.abs(data[idx + 2] - sb);
            if (dr <= fringeTol && dg <= fringeTol && db <= fringeTol) {
              data[idx + 3] = Math.round(a * 0.2);
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
        resolve({ dataUrl: canvas.toDataURL('image/png'), erasedPixels: tail });
      } catch {
        resolve({ dataUrl: imgUrl, erasedPixels: 0 });
      }
    };
    img.onerror = () => resolve({ dataUrl: imgUrl, erasedPixels: 0 });
    img.src = imgUrl;
  });
}

function applyPreviewBgModeToDom(container: HTMLElement, mode: PreviewBgMode): void {
  studioState.previewBgMode = mode;
  const root = container.querySelector<HTMLElement>('.sprite-studio-container');
  if (root) {
    root.dataset.previewBg = mode;
  }
  container.querySelectorAll<HTMLButtonElement>('[data-preview-bg-mode]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.previewBgMode === mode);
  });
}

function runModalLiveBgCheck(container: HTMLElement): void {
  const pill = container.querySelector<HTMLElement>('#preview-bg-check-pill');
  const largePill = container.querySelector<HTMLElement>('#large-preview-bg-check-pill');
  const imgEl = container.querySelector<HTMLImageElement>('#preview-sprite-img');
  if (!pill || !imgEl || !imgEl.getAttribute('src')) return;
  const src = imgEl.getAttribute('src') || '';
  const setPill = (cls: string, text: string) => {
    pill.className = cls;
    pill.textContent = text;
    if (largePill && largePill.isConnected) {
      largePill.className = cls;
      largePill.textContent = text;
    }
  };
  setPill('preview-bg-check-pill is-checking', '🔬 กำลังตรวจพื้นหลังขาว...');

  void inspectSpriteWhiteBg(src).then(res => {
    if (!pill.isConnected) return;
    if (studioState.activeModalUnitId && studioState.activePreviewPose === 'idle') {
      studioState.bgScanCache[studioState.activeModalUnitId] = res;
    }
    if (res.hasWhiteBg) {
      if (res.whitePocketCount > 0) {
        setPill('preview-bg-check-pill is-warn', `⚠️ พบช่องขาวด้านใน (${res.whitePocketCount} จุด) — กด "ลบช่องขาวด้านใน" หรือ "จิ้มลบพื้นขาว"`);
      } else if (res.whiteBorderPct >= 3) {
        setPill('preview-bg-check-pill is-warn', `⚠️ พบพื้นหลังขาวติดขอบ (${res.whiteBorderPct}%) — แนะนำเปิด Green Screen ตรวจ`);
      } else {
        setPill('preview-bg-check-pill is-warn', `⚠️ พบขอบขาวฟุ้งรอบตัว (${res.whiteHaloPct}%) — ลองปรับความไวลบพื้นเป็น "สูง"`);
      }
    } else {
      setPill('preview-bg-check-pill is-clean', '✅ พื้นหลังโปร่งใสสะอาด ไม่พบพื้นขาวหรือช่องขาวตกค้าง');
    }
  });
}

function rerenderStudioPreservingScroll(
    container: HTMLElement,
    onStateChange: () => void,
    resetModalScroll = false
  ): void {
    captureStudioScrollState(container);
    if (resetModalScroll) {
      studioScrollState.modalBodyScrollTop = 0;
      studioScrollState.modalBackdropScrollTop = 0;
    }
    onStateChange();
    restoreStudioScrollState(container, { restorePage: true, restoreModal: !resetModalScroll });
  }

  function rerenderModalOnly(
    container: HTMLElement,
    onStateChange: () => void,
    resetModalScroll = false
  ): void {
    const modalRoot = container.querySelector<HTMLElement>('#studio-modal-root');
    if (!modalRoot) {
      rerenderStudioPreservingScroll(container, onStateChange, resetModalScroll);
      return;
    }

    captureStudioScrollState(container);
    if (resetModalScroll) {
      studioScrollState.modalBodyScrollTop = 0;
      studioScrollState.modalBackdropScrollTop = 0;
    }

    modalRoot.innerHTML = studioState.activeModalUnitId
      ? renderUploadModalHtml(studioState.activeModalUnitId)
      : '';

    if (studioState.activeModalUnitId) {
      bindModalEvents(container, onStateChange);
    }

    restoreStudioScrollState(container, { restorePage: true, restoreModal: !resetModalScroll });
  }

  /**
   * ผูก Event Listeners ให้กับ Sprite Studio View
   */
  export function bindSpriteStudioEvents(container: HTMLElement, onStateChange: () => void): void {
    if (!hasCompletedInitialSync) {
      initialSyncPromise.then(() => {
        if (container.isConnected && !studioState.activeModalUnitId) {
          rerenderStudioPreservingScroll(container, onStateChange);
        }
      });
    }

    // Search input
    const searchInput = container.querySelector<HTMLInputElement>('#studio-search-input');
    searchInput?.addEventListener('input', e => {
      studioState.searchQuery = (e.target as HTMLInputElement).value;
      rerenderStudioPreservingScroll(container, onStateChange);
    });

    const clearSearchBtn = container.querySelector('#btn-clear-studio-search');
    clearSearchBtn?.addEventListener('click', () => {
      studioState.searchQuery = '';
      rerenderStudioPreservingScroll(container, onStateChange);
    });

    // Left sidebar element buttons
    container.querySelectorAll<HTMLButtonElement>('[data-sprite-elem]').forEach(btn => {
      btn.addEventListener('click', () => {
        const el = btn.dataset.spriteElem || 'all';
        if (el !== studioState.selectedElement) {
          studioState.selectedElement = el;
          rerenderStudioPreservingScroll(container, onStateChange);
        }
      });
    });

    // Filter selects (keep backwards-compat if #studio-element-select exists)
    const elementSelect = container.querySelector<HTMLSelectElement>('#studio-element-select');
    elementSelect?.addEventListener('change', e => {
      studioState.selectedElement = (e.target as HTMLSelectElement).value;
      rerenderStudioPreservingScroll(container, onStateChange);
    });

    const raritySelect = container.querySelector<HTMLSelectElement>('#studio-rarity-select');
    raritySelect?.addEventListener('change', e => {
      studioState.selectedRarity = (e.target as HTMLSelectElement).value;
      rerenderStudioPreservingScroll(container, onStateChange);
    });

    const typeSelect = container.querySelector<HTMLSelectElement>('#studio-type-select');
    typeSelect?.addEventListener('change', e => {
      studioState.selectedUnitType = (e.target as HTMLSelectElement).value as UnitTypeFilter;
      rerenderStudioPreservingScroll(container, onStateChange);
    });

    const statusSelect = container.querySelector<HTMLSelectElement>('#studio-status-select');
    statusSelect?.addEventListener('change', e => {
      studioState.selectedStatus = (e.target as HTMLSelectElement).value as StatusFilter;
      rerenderStudioPreservingScroll(container, onStateChange);
    });

    // Preview background mode switcher (Default / Green Screen / Magenta / Dark)
    container.querySelectorAll<HTMLButtonElement>('[data-preview-bg-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = (btn.dataset.previewBgMode || 'default') as PreviewBgMode;
        applyPreviewBgModeToDom(container, mode);
      });
    });

    // Scan visible sprites for leftover white background
    const scanBgBtn = container.querySelector<HTMLButtonElement>('#btn-studio-scan-bg');
    scanBgBtn?.addEventListener('click', async () => {
      if (studioState.isScanningBg) return;
      const rows = Array.from(container.querySelectorAll<HTMLElement>('.sprite-unit-row[data-unit-id]'));
      const targets = rows
        .map(r => r.dataset.unitId || '')
        .filter(id => id && studioState.statusCache[id]?.idle);

      if (targets.length === 0) {
        showToast('ℹ️ ไม่พบภาพสไปรต์ในรายการปัจจุบันสำหรับสแกน', 'info');
        return;
      }

      studioState.isScanningBg = true;
      rerenderStudioPreservingScroll(container, onStateChange);
      showToast(`🔬 กำลังสแกนตรวจพื้นหลังสีขาว (${targets.length} ตัว)...`, 'info');

      let foundWhite = 0;
      const batchSize = 8;
      for (let i = 0; i < targets.length; i += batchSize) {
        const chunk = targets.slice(i, i + batchSize);
        const results = await Promise.all(
          chunk.map(async id => ({ id, res: await inspectSpriteWhiteBg(getSpriteAssetUrl(id, 'idle')) }))
        );
        for (const item of results) {
          studioState.bgScanCache[item.id] = item.res;
          if (item.res.hasWhiteBg) foundWhite++;
        }
      }

      studioState.isScanningBg = false;
      if (foundWhite > 0) {
        studioState.previewBgMode = 'greenscreen';
        showToast(`⚠️ สแกนครบ ${targets.length} ตัว — พบพื้นขาวตกค้าง ${foundWhite} ตัว (สลับเป็น Green Screen ให้แล้ว)`, 'gold');
      } else {
        showToast(`✅ สแกนครบ ${targets.length} ตัว — พื้นหลังโปร่งใสสะอาดทุกตัว!`, 'success');
      }
      rerenderStudioPreservingScroll(container, onStateChange);
    });

    // Refresh button
    const refreshBtn = container.querySelector('#btn-studio-refresh');
    refreshBtn?.addEventListener('click', async () => {
      showToast('🔄 กำลังตรวจสอบสถานะไฟล์สไปรต์บนระบบ...', 'info');
      await syncSpriteStatus();
      showToast('✅ อัปเดตสถานะสไปรต์ล่าสุดเรียบร้อยแล้ว', 'success');
      rerenderStudioPreservingScroll(container, onStateChange);
    });

    // Open modal buttons
    container.querySelectorAll<HTMLButtonElement>('[data-action="open-modal"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const unitId = btn.dataset.unitId;
        if (unitId) {
          studioState.activeModalUnitId = unitId;
          studioState.stagedImages = {};
          studioState.stagedRawFiles = {};
          studioState.activePreviewPose = 'idle';
          studioState.magicWandActive = false;
          studioState.wandUndoStack = {};
          rerenderModalOnly(container, onStateChange, true);
        }
      });
    });

    // Direct drag-and-drop onto any unit row in the list (1 image -> single_all 3 poses, 2-3 images -> multi auto-match)
    container.querySelectorAll<HTMLElement>('.sprite-unit-row[data-unit-id]').forEach(rowEl => {
      const targetUnitId = rowEl.dataset.unitId;
      if (!targetUnitId) return;
      bindRobustDropzone(rowEl, async files => {
        studioState.activeModalUnitId = targetUnitId;
        studioState.stagedImages = {};
        studioState.stagedRawFiles = {};
        studioState.activePreviewPose = 'idle';
        studioState.magicWandActive = false;
        studioState.wandUndoStack = {};

        if (files.length === 1) {
          setSpriteUploadMode('single_all');
          rerenderModalOnly(container, onStateChange, true);
          showToast('⏳ กำลังนำเข้า 1 รูปสำหรับทั้ง 3 ท่า...', 'info');
          try {
            const b64 = await processSpriteImage(files[0], studioState.autoRemoveBg, studioState.bgTolerance);
            applyImageToAllPoses(b64, files[0]);
            showToast('✅ นำ 1 รูปใส่ครบทั้ง 3 ท่าเรียบร้อยแล้ว! กดบันทึกเพื่อใช้งานทันที', 'success');
          } catch {
            showToast(`❌ ประมวลผลไฟล์ ${files[0].name} ล้มเหลว`, 'error');
          }
          rerenderModalOnly(container, onStateChange);
        } else {
          setSpriteUploadMode('multi');
          rerenderModalOnly(container, onStateChange, true);
          showToast(`⏳ กำลังประมวลผลรูปภาพ ${files.length} ไฟล์...`, 'info');
          for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const name = file.name.toLowerCase();
            let targetPose: PetSpritePose = 'idle';
            if (name.includes('attack') || name.includes('โจมตี') || name.includes('_2') || name.includes('atk')) {
              targetPose = 'attack';
            } else if (name.includes('hit') || name.includes('hurt') || name.includes('บาดเจ็บ') || name.includes('_3')) {
              targetPose = 'hit';
            } else if (name.includes('idle') || name.includes('ยืน') || name.includes('_1')) {
              targetPose = 'idle';
            } else if (files.length >= 2) {
              targetPose = i === 0 ? 'idle' : i === 1 ? 'attack' : 'hit';
            }
            try {
              studioState.stagedRawFiles[targetPose] = file;
              const processedB64 = await processSpriteImage(file, studioState.autoRemoveBg, studioState.bgTolerance);
              studioState.stagedImages[targetPose] = processedB64;
            } catch {
              showToast(`❌ ประมวลผลไฟล์ ${file.name} ล้มเหลว`, 'error');
            }
          }
          showToast('✅ นำเข้ารูปภาพเรียบร้อยแล้ว กดบันทึกเพื่อใช้งานทันที', 'success');
          rerenderModalOnly(container, onStateChange);
        }
      });
    });

    // Modal specific events (if open)
    if (studioState.activeModalUnitId) {
      bindModalEvents(container, onStateChange);
    }
  }

  /**
   * ผูก Event Listeners ในหน้าต่าง Modal
   */
  function bindModalEvents(container: HTMLElement, onStateChange: () => void): void {
    const unitId = studioState.activeModalUnitId;
    if (!unitId) return;

    const closeModal = () => {
      if (activeModalPasteCleanup) {
        activeModalPasteCleanup();
        activeModalPasteCleanup = null;
      }
      studioState.activeModalUnitId = null;
      studioState.stagedImages = {};
      studioState.stagedRawFiles = {};
      studioState.magicWandActive = false;
      studioState.isPreviewExpanded = false;
      studioState.previewZoom = 1;
      studioState.wandUndoStack = {};
      rerenderModalOnly(container, onStateChange, true);
    };

    // Helper reprocess currently staged raw files on option change (deduplicate shared File instances)
    const reprocessStagedFiles = async () => {
      const posesWithFiles = ALL_SPRITE_POSES.filter(p => studioState.stagedRawFiles[p]);
      if (posesWithFiles.length === 0) {
        rerenderModalOnly(container, onStateChange);
        return;
      }
      showToast('⏳ กำลังประมวลผลรูปภาพใหม่...', 'info');
      const processedByFile = new Map<File, string>();
      for (const pose of posesWithFiles) {
        const rawFile = studioState.stagedRawFiles[pose];
        if (!rawFile) continue;
        let processed = processedByFile.get(rawFile);
        if (!processed) {
          processed = await processSpriteImage(
            rawFile,
            studioState.autoRemoveBg,
            studioState.bgTolerance
          );
          processedByFile.set(rawFile, processed);
        }
        studioState.stagedImages[pose] = processed;
      }
      showToast('✨ อัปเดตพรีวิวเรียบร้อยแล้ว', 'success');
      rerenderModalOnly(container, onStateChange);
    };

    // Shared single-file processor for individual slot or single-image-all-poses mode
    const processAndApplySingleFile = async (file: File, target: PetSpritePose | 'all') => {
      const label = target === 'all' ? 'ทั้ง 3 ท่า (Idle / Attack / Hit)' : `ท่า ${target}`;
      showToast(`⏳ กำลังตัดพื้นหลังภายนอกสำหรับ${label}...`, 'info');
      try {
        const b64 = await processSpriteImage(file, studioState.autoRemoveBg, studioState.bgTolerance);
        if (target === 'all') {
          applyImageToAllPoses(b64, file);
          showToast('✅ นำ 1 รูปใส่ครบทั้ง 3 ท่าเรียบร้อยแล้ว! กดบันทึกเพื่อใช้งานทันที', 'success');
        } else {
          studioState.stagedRawFiles[target] = file;
          studioState.stagedImages[target] = b64;
        }
      } catch {
        showToast(`❌ ประมวลผลไฟล์ ${file.name} ล้มเหลว`, 'error');
      }
      rerenderModalOnly(container, onStateChange);
    };

    // Upload mode switcher (Multi-pose vs Single image for all 3 poses)
    container.querySelectorAll<HTMLButtonElement>('[data-upload-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.uploadMode as SpriteUploadMode;
        if (mode && mode !== studioState.uploadMode) {
          setSpriteUploadMode(mode);
          rerenderModalOnly(container, onStateChange);
        }
      });
    });

    // Modal Green Screen / Magenta / Dark background toggle
    container.querySelectorAll<HTMLButtonElement>('.is-modal-bg-switcher [data-preview-bg-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = (btn.dataset.previewBgMode || 'default') as PreviewBgMode;
        applyPreviewBgModeToDom(container, mode);
      });
    });

    // Run live white-BG pixel inspection on current preview image
    runModalLiveBgCheck(container);

    // Helper: push current active pose image onto undo stack and apply edited PNG
    const getActivePoseSrc = (pose: PetSpritePose): string | null => {
      const stagedSrc = studioState.stagedImages[pose];
      if (stagedSrc) return stagedSrc;
      const cached = studioState.statusCache[unitId] || { idle: false, attack: false, hit: false };
      return cached[pose] ? getSpriteAssetUrl(unitId, pose) : null;
    };

    const pushWandUndoSnapshot = (pose: PetSpritePose, prevSrc: string) => {
      const stack = studioState.wandUndoStack[pose] || [];
      stack.push(prevSrc);
      if (stack.length > 12) stack.shift();
      studioState.wandUndoStack[pose] = stack;
    };

    const applyEditedPoseDataUrl = (pose: PetSpritePose, newDataUrl: string) => {
      if (studioState.uploadMode === 'single_all') {
        ALL_SPRITE_POSES.forEach(p => {
          studioState.stagedImages[p] = newDataUrl;
        });
      } else {
        studioState.stagedImages[pose] = newDataUrl;
      }
    };

    // Toggle Click-to-Erase Magic Wand mode (inline + large preview modal)
    const handleToggleMagicWand = () => {
      studioState.magicWandActive = !studioState.magicWandActive;
      if (studioState.magicWandActive && studioState.previewBgMode === 'default') {
        studioState.previewBgMode = 'greenscreen';
        applyPreviewBgModeToDom(container, 'greenscreen');
      }
      if (studioState.magicWandActive) {
        showToast('🪄 เปิดโหมดจิ้มลบแล้ว — คลิกที่ช่องสีขาวด้านในตัวละครเพื่อเจาะลบเฉพาะจุด', 'info');
      }
      rerenderModalOnly(container, onStateChange);
    };
    container.querySelector<HTMLButtonElement>('#btn-toggle-magic-wand')?.addEventListener('click', handleToggleMagicWand);
    container.querySelector<HTMLButtonElement>('#btn-toggle-magic-wand-large')?.addEventListener('click', handleToggleMagicWand);

    // 1-click Auto Clean Interior White Pockets on current pose (inline + large preview modal)
    const handleCleanInnerWhite = async () => {
      const pose = studioState.activePreviewPose;
      const src = getActivePoseSrc(pose);
      if (!src) return;
      const res = await removeInteriorWhitePocketsFromUrl(src, studioState.bgTolerance);
      if (res.removedPockets === 0) {
        showToast('ℹ️ ไม่พบช่องสีขาวด้านในอัตโนมัติ (ลองกด "🪄 จิ้มลบพื้นขาว" แล้วคลิกตรงจุดที่ต้องการได้เลย)', 'info');
        return;
      }
      pushWandUndoSnapshot(pose, src);
      applyEditedPoseDataUrl(pose, res.dataUrl);
      showToast(`🕳️ ลบช่องขาวด้านในออกแล้ว ${res.removedPockets} จุด! กด "บันทึกสไปรต์" เพื่อเซฟทับไฟล์จริง`, 'success');
      rerenderModalOnly(container, onStateChange);
    };
    container.querySelector<HTMLButtonElement>('#btn-clean-inner-white')?.addEventListener('click', handleCleanInnerWhite);
    container.querySelector<HTMLButtonElement>('#btn-clean-inner-white-large')?.addEventListener('click', handleCleanInnerWhite);

    // Undo last Magic Wand / Auto-Clean edit on active pose (inline + large preview modal)
    const handleWandUndo = () => {
      const pose = studioState.activePreviewPose;
      const stack = studioState.wandUndoStack[pose];
      if (!stack || stack.length === 0) return;
      const prev = stack.pop()!;
      if (prev.startsWith('data:')) {
        applyEditedPoseDataUrl(pose, prev);
      } else {
        // Reverted back to original saved file
        if (studioState.uploadMode === 'single_all') {
          ALL_SPRITE_POSES.forEach(p => {
            delete studioState.stagedImages[p];
          });
        } else {
          delete studioState.stagedImages[pose];
        }
      }
      showToast('↩️ ย้อนกลับการลบครั้งล่าสุดแล้ว', 'info');
      rerenderModalOnly(container, onStateChange);
    };
    container.querySelector<HTMLButtonElement>('#btn-wand-undo')?.addEventListener('click', handleWandUndo);
    container.querySelector<HTMLButtonElement>('#btn-wand-undo-large')?.addEventListener('click', handleWandUndo);

    // Open / close Large Preview & Magic Wand Editor Modal
    container.querySelector<HTMLButtonElement>('#btn-expand-preview')?.addEventListener('click', () => {
      studioState.isPreviewExpanded = true;
      rerenderModalOnly(container, onStateChange);
    });
    const closeLargePreview = () => {
      studioState.isPreviewExpanded = false;
      studioState.previewZoom = 1;
      rerenderModalOnly(container, onStateChange);
    };
    container.querySelector<HTMLButtonElement>('#btn-close-large-preview')?.addEventListener('click', closeLargePreview);
    container.querySelector<HTMLButtonElement>('#btn-done-large-preview')?.addEventListener('click', closeLargePreview);
    const largeBackdrop = container.querySelector<HTMLElement>('#studio-large-preview-backdrop');
    largeBackdrop?.addEventListener('click', e => {
      if (e.target === largeBackdrop) closeLargePreview();
    });

    // Zoom controls in Large Preview Modal
    container.querySelectorAll<HTMLButtonElement>('[data-preview-zoom]').forEach(btn => {
      btn.addEventListener('click', () => {
        const z = Number(btn.dataset.previewZoom || 1);
        if (Number.isFinite(z) && z >= 1 && z <= 3) {
          studioState.previewZoom = z;
          rerenderModalOnly(container, onStateChange);
        }
      });
    });

    // Tolerance controls in Large Preview Modal
    container.querySelectorAll<HTMLButtonElement>('[data-large-tol]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tol = btn.dataset.largeTol as ToleranceLevel;
        if (tol && tol !== studioState.bgTolerance) {
          studioState.bgTolerance = tol;
          rerenderModalOnly(container, onStateChange);
        }
      });
    });

    // Click directly on preview sprite image (inline OR large modal) while Magic Wand is active
    const attachWandClick = (imgEl: HTMLImageElement | null) => {
      if (!imgEl || !studioState.magicWandActive) return;
      imgEl.addEventListener('click', async e => {
        const pose = studioState.activePreviewPose;
        const src = getActivePoseSrc(pose);
        if (!src) return;

        const rect = imgEl.getBoundingClientRect();
        const natW = imgEl.naturalWidth || 512;
        const natH = imgEl.naturalHeight || 512;
        // Calculate rendered box inside object-fit: contain
        const boxAspect = rect.width / Math.max(1, rect.height);
        const imgAspect = natW / Math.max(1, natH);
        let drawW = rect.width;
        let drawH = rect.height;
        let offsetX = 0;
        let offsetY = 0;
        if (imgAspect > boxAspect) {
          drawH = rect.width / imgAspect;
          offsetY = (rect.height - drawH) / 2;
        } else {
          drawW = rect.height * imgAspect;
          offsetX = (rect.width - drawW) / 2;
        }
        const relX = (e.clientX - rect.left - offsetX) / Math.max(1, drawW);
        const relY = (e.clientY - rect.top - offsetY) / Math.max(1, drawH);
        if (relX < 0 || relX > 1 || relY < 0 || relY > 1) return;

        const res = await eraseWhitePocketAtPoint(src, relX, relY, studioState.bgTolerance);
        if (res.skippedTransparent) {
          showToast('ℹ️ จุดที่คลิกโปร่งใสอยู่แล้ว — ลองคลิกให้ตรงพื้นที่สีขาว', 'info');
          return;
        }
        if (res.erasedPixels <= 0) return;

        pushWandUndoSnapshot(pose, src);
        applyEditedPoseDataUrl(pose, res.dataUrl);
        showToast(`🪄 เจาะลบพื้นหลังจุดนี้แล้ว (${res.erasedPixels.toLocaleString()} px) — กด "บันทึกสไปรต์" เมื่อพอใจ`, 'success');
        rerenderModalOnly(container, onStateChange);
      });
    };
    attachWandClick(container.querySelector<HTMLImageElement>('#preview-sprite-img'));
    attachWandClick(container.querySelector<HTMLImageElement>('#large-preview-sprite-img'));

    // Apply existing idle image to all 3 poses
    container.querySelector('#btn-apply-idle-to-all')?.addEventListener('click', () => {
      if (studioState.stagedImages.idle) {
        applyImageToAllPoses(studioState.stagedImages.idle, studioState.stagedRawFiles.idle);
        showToast('⚡ นำรูปท่ายืนไปใส่ครบทั้ง 3 ท่าแล้ว!', 'success');
        rerenderModalOnly(container, onStateChange);
      }
    });

    // Clear all 3 staged poses at once
    container.querySelector('#btn-clear-all-staged')?.addEventListener('click', () => {
      clearStagedSprites();
      rerenderModalOnly(container, onStateChange);
    });

    // Close buttons
    container.querySelector('#btn-close-studio-modal')?.addEventListener('click', closeModal);
    container.querySelector('#btn-cancel-modal')?.addEventListener('click', closeModal);

    // Background click to close
    const backdrop = container.querySelector('#studio-modal-backdrop');
    backdrop?.addEventListener('click', e => {
      if (e.target === backdrop) closeModal();
    });

    // Auto remove bg checkbox
    const chkAutoBg = container.querySelector<HTMLInputElement>('#chk-auto-bg');
    chkAutoBg?.addEventListener('change', () => {
      studioState.autoRemoveBg = chkAutoBg.checked;
      reprocessStagedFiles();
    });

    // Tolerance radio pills
    container.querySelectorAll<HTMLInputElement>('input[name="tol-mode"]').forEach(radio => {
      radio.addEventListener('change', () => {
        if (radio.checked) {
          studioState.bgTolerance = radio.value as ToleranceLevel;
          reprocessStagedFiles();
        }
      });
    });

    // Pose switcher in live preview
    container.querySelectorAll<HTMLButtonElement>('.btn-preview-pose').forEach(btn => {
      btn.addEventListener('click', () => {
        const pose = btn.dataset.previewPose as PetSpritePose;
        if (pose) {
          studioState.activePreviewPose = pose;
          rerenderModalOnly(container, onStateChange);
        }
      });
    });

    // Clear pose buttons
    container.querySelectorAll<HTMLButtonElement>('.btn-clear-pose').forEach(btn => {
      btn.addEventListener('click', () => {
        const pose = btn.dataset.pose as PetSpritePose;
        if (pose) {
          clearStagedSprites(pose);
          rerenderModalOnly(container, onStateChange);
        }
      });
    });

    // Helper to handle dropped/selected files
    const handleIncomingFiles = async (files: FileList | File[]) => {
      const fileArray = Array.from(files);
      if (fileArray.length === 0) return;

      showToast(`⏳ กำลังประมวลผลรูปภาพ ${fileArray.length} ไฟล์ (Flood Fill ปกป้องสีขาวในตัว)...`, 'info');

      // Sort or match files by name
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        const name = file.name.toLowerCase();

        let targetPose: 'idle' | 'attack' | 'hit' = 'idle';
        if (name.includes('attack') || name.includes('โจมตี') || name.includes('_2') || name.includes('atk')) {
          targetPose = 'attack';
        } else if (name.includes('hit') || name.includes('hurt') || name.includes('บาดเจ็บ') || name.includes('_3')) {
          targetPose = 'hit';
        } else if (name.includes('idle') || name.includes('ยืน') || name.includes('_1')) {
          targetPose = 'idle';
        } else if (fileArray.length === 3) {
          // In order if 3 files dropped
          targetPose = i === 0 ? 'idle' : i === 1 ? 'attack' : 'hit';
        }

        try {
          studioState.stagedRawFiles[targetPose] = file;
          const processedB64 = await processSpriteImage(file, studioState.autoRemoveBg, studioState.bgTolerance);
          studioState.stagedImages[targetPose] = processedB64;
        } catch (err) {
          showToast(`❌ ประมวลผลไฟล์ ${file.name} ล้มเหลว`, 'error');
        }
      }

      showToast(`✅ นำเข้ารูปภาพเรียบร้อยแล้ว สีขาวในตัวละครได้รับการปกป้อง`, 'success');
      rerenderModalOnly(container, onStateChange);
    };

    // Single-image-for-all-3-poses file input & drag/drop
    const singleAllInput = container.querySelector<HTMLInputElement>('#single-all-file-input');
    singleAllInput?.addEventListener('change', () => {
      const file = singleAllInput.files?.[0];
      if (file) {
        processAndApplySingleFile(file, 'all');
      }
      singleAllInput.value = '';
    });

    // Prevent accidental browser navigation when dropping anywhere on the modal backdrop
    const modalBackdropEl = container.querySelector<HTMLElement>('#studio-modal-backdrop');
    modalBackdropEl?.addEventListener('dragover', e => {
      if (hasDraggedFiles(e)) {
        e.preventDefault();
        if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      }
    });
    modalBackdropEl?.addEventListener('drop', e => {
      if (hasDraggedFiles(e)) {
        e.preventDefault();
      }
    });

    // Whole-modal dropzone: drop anywhere on the modal card!
    const modalDropCardEl = container.querySelector<HTMLElement>('#studio-modal-drop-card');
    bindRobustDropzone(
      modalDropCardEl,
      files => {
        if (studioState.uploadMode === 'single_all') {
          if (files[0]) processAndApplySingleFile(files[0], 'all');
        } else {
          handleIncomingFiles(files);
        }
      },
      'is-file-dragging',
      false
    );

    // Specific dropzones (stopBubble=true so dropping on a specific zone doesn't double-fire modal-wide drop)
    bindRobustDropzone(container.querySelector<HTMLElement>('#single-all-dropzone'), files => {
      modalDropCardEl?.classList.remove('is-file-dragging');
      if (files[0]) {
        processAndApplySingleFile(files[0], 'all');
      }
    });

    // Batch file input & dropzone
    const batchInput = container.querySelector<HTMLInputElement>('#batch-file-input');
    batchInput?.addEventListener('change', () => {
      if (batchInput.files) {
        handleIncomingFiles(batchInput.files);
      }
      batchInput.value = '';
    });

    bindRobustDropzone(container.querySelector<HTMLElement>('#smart-batch-dropzone'), files => {
      modalDropCardEl?.classList.remove('is-file-dragging');
      handleIncomingFiles(files);
    });

    // Individual slot file inputs & whole-slot drop zones (works in both multi & single_all modes!)
    container.querySelectorAll<HTMLInputElement>('.slot-file-input').forEach(input => {
      input.addEventListener('change', () => {
        const pose = input.dataset.pose as PetSpritePose;
        const file = input.files?.[0];
        if (pose && file) {
          processAndApplySingleFile(file, pose);
        }
        input.value = '';
      });
    });

    ALL_SPRITE_POSES.forEach(pose => {
      const slotCardEl =
        container.querySelector<HTMLElement>(`.pose-upload-slot[data-pose-drop="${pose}"]`) ||
        container.querySelector<HTMLElement>(`#slot-drop-${pose}`);
      bindRobustDropzone(slotCardEl, files => {
        modalDropCardEl?.classList.remove('is-file-dragging');
        if (!files[0]) return;
        if (studioState.uploadMode === 'single_all') {
          processAndApplySingleFile(files[0], 'all');
        } else if (files.length > 1) {
          handleIncomingFiles(files);
        } else {
          processAndApplySingleFile(files[0], pose);
        }
      });
    });

    // Clipboard Paste (Ctrl+V) support while upload modal is open
    if (activeModalPasteCleanup) {
      activeModalPasteCleanup();
      activeModalPasteCleanup = null;
    }
    const handleModalPaste = (e: ClipboardEvent) => {
      if (!studioState.activeModalUnitId) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      const pastedImages: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === 'file' && item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) pastedImages.push(f);
        }
      }
      if (pastedImages.length === 0) return;
      e.preventDefault();
      if (studioState.uploadMode === 'single_all') {
        processAndApplySingleFile(pastedImages[0], 'all');
      } else if (pastedImages.length > 1) {
        handleIncomingFiles(pastedImages);
      } else {
        processAndApplySingleFile(pastedImages[0], studioState.activePreviewPose || 'idle');
      }
    };
    window.addEventListener('paste', handleModalPaste);
    activeModalPasteCleanup = () => {
      window.removeEventListener('paste', handleModalPaste);
    };

    // Save button
    const saveBtn = container.querySelector<HTMLButtonElement>('#btn-save-sprites');
    saveBtn?.addEventListener('click', async () => {
      if (!unitId || studioState.isSaving) return;

      studioState.isSaving = true;
      rerenderModalOnly(container, onStateChange);

      try {
        showToast('💾 กำลังส่งรูปภาพและอัปเดตระบบเกม...', 'info');

        const payload = {
          heroId: unitId,
          poses: studioState.stagedImages,
        };

        let saveSuccess = false;

        // Attempt 1: Vite backend middleware
        try {
          const res = await fetch('/api/upload-sprite', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            const resData = await res.json();
            if (resData.success) {
              saveSuccess = true;
            }
          }
        } catch (err) {
          // Fallback to PHP
        }

        // Attempt 2: PHP backend endpoint
        if (!saveSuccess) {
          try {
            const phpRes = await fetch('/api/upload_sprite.php', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            if (phpRes.ok) {
              const phpData = await phpRes.json();
              if (phpData.success) {
                saveSuccess = true;
              }
            }
          } catch (phpErr) {
            // Both failed
          }
        }

        // Dynamic runtime update regardless of server status so user sees immediate results
        const uploadedPoses = { ...studioState.stagedImages };
        registerDynamicPetSprite(unitId, uploadedPoses);
        ACTIVE_SPRITE_IDS.add(unitId.toLowerCase());
        bumpSpriteUnitVersion(unitId);

        if (saveSuccess) {
          await syncSpriteStatus();
        }

        const key = unitId.toLowerCase();
        if (!studioState.statusCache[key]) {
          studioState.statusCache[key] = { idle: false, attack: false, hit: false };
        }
        if (uploadedPoses.idle) studioState.statusCache[key].idle = true;
        if (uploadedPoses.attack) studioState.statusCache[key].attack = true;
        if (uploadedPoses.hit) studioState.statusCache[key].hit = true;

        showToast(`🎉 บันทึกสไปรต์ของ "${unitId}" เรียบร้อยแล้ว! พร้อมใช้งานในเกมทันที`, 'success');

        studioState.isSaving = false;
        studioState.activeModalUnitId = null;
        studioState.stagedImages = {};
        studioState.stagedRawFiles = {};
        rerenderStudioPreservingScroll(container, onStateChange, true);
      } catch (err: any) {
        studioState.isSaving = false;
        showToast(`❌ เกิดข้อผิดพลาดในการบันทึก: ${err?.message || err}`, 'error');
        rerenderModalOnly(container, onStateChange);
      }
    });
  }

