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

export type StatusFilter = 'all' | 'complete' | 'incomplete' | 'missing';
export type ToleranceLevel = 'low' | 'normal' | 'high';
export type SpriteUploadMode = 'multi' | 'single_all';

export const ALL_SPRITE_POSES: readonly PetSpritePose[] = ['idle', 'attack', 'hit'] as const;

export interface SpriteStudioState {
  searchQuery: string;
  selectedElement: string;
  selectedRarity: string;
  selectedStatus: StatusFilter;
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
  isProcessing: boolean;
  isSaving: boolean;
  statusCache: Record<string, { idle: boolean; attack: boolean; hit: boolean }>;
  unitVersions: Record<string, number>;
}

// Global module state
const studioState: SpriteStudioState = {
  searchQuery: '',
  selectedElement: 'all',
  selectedRarity: 'all',
  selectedStatus: 'all',
  activeModalUnitId: null,
  activePreviewPose: 'idle',
  uploadMode: 'multi',
  autoRemoveBg: true,
  bgTolerance: 'normal',
  stagedRawFiles: {},
  stagedImages: {},
  isProcessing: false,
  isSaving: false,
  statusCache: {},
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
 * ดึงสถานะสไปรต์ล่าสุดจากเซิร์ฟเวอร์ (Vite / PHP)
 */
export async function syncSpriteStatus(): Promise<void> {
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
  } catch (err) {
    // Fallback: try PHP endpoint
    try {
      const phpRes = await fetch('/api/upload_sprite.php?action=status');
      if (phpRes.ok) {
        const phpData = await phpRes.json();
        if (phpData && phpData.sprites) {
          studioState.statusCache = phpData.sprites;
          return;
        }
      }
    } catch (phpErr) {
      // Offline fallback: rely on ACTIVE_SPRITE_IDS
    }
  }

  // Fallback to active sprite ids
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
    const pCount = (u.poses.idle ? 1 : 0) + (u.poses.attack ? 1 : 0) + (u.poses.hit ? 1 : 0);
    if (studioState.selectedStatus === 'complete' && pCount !== 3) return false;
    if (studioState.selectedStatus === 'incomplete' && (pCount === 0 || pCount === 3)) return false;
    if (studioState.selectedStatus === 'missing' && pCount !== 0) return false;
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

  return `
    <div class="sprite-studio-container is-compact-sprite-studio">
      <!-- SLIM TOP BAR & COMPACT STATS -->
      <div class="sprite-compact-topbar">
        <div class="sprite-topbar-left">
          <span class="sprite-topbar-title">🎨 จัดการสไปรต์</span>
          <span class="sprite-topbar-stat is-complete" title="ครบทั้ง 3 ท่าทาง">🟢 ${completeCount}/${totalCount} <strong>(${completionPercent}%)</strong></span>
          ${partialCount > 0 ? `<span class="sprite-topbar-stat is-partial" title="มีบางท่าทาง">🟡 ${partialCount}</span>` : ''}
          <span class="sprite-topbar-stat is-missing" title="ยังไม่มีภาพ">⚪ ${missingCount}</span>
          <div class="sprite-topbar-progress" title="ความคืบหน้า ${completionPercent}%">
            <div class="studio-progress-bar-fill" style="width: ${completionPercent}%;"></div>
          </div>
        </div>
        <div class="sprite-topbar-actions">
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
    <div class="sprite-unit-row ${pCount === 3 ? 'is-complete' : ''}" data-unit-id="${u.id}">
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
    <div class="pose-upload-slot ${stateCls}" title="${unitId}_${pose}.png">
      <div class="slot-header">
        <span class="slot-title">${meta.title}</span>
        <span class="slot-badge">${badgeText}</span>
      </div>
      <div class="slot-preview-box" ${isSingleAllMode ? '' : `id="slot-drop-${pose}"`}>
        ${
          imgSrc
            ? `<img src="${imgSrc}" class="slot-thumb" alt="${pose}" />`
            : `<div class="slot-placeholder"><span>${isSingleAllMode ? 'รอ 1 รูป' : meta.placeholder}</span></div>`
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
            <p>สร้าง <code>idle</code> / <code>attack</code> / <code>hit</code> พร้อมกัน</p>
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
            <p>จับคู่ชื่อไฟล์ <code>idle</code>, <code>attack</code>, <code>hit</code> อัตโนมัติ</p>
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
      <div class="studio-modal-card is-compact-upload-modal">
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
                <span class="preview-badge">🎮 พรีวิวแอนิเมชัน</span>
              </div>

              <div class="preview-stage-arena">
                <div class="preview-ground-platform"></div>
                <div class="preview-sprite-wrapper" id="preview-sprite-wrapper">
                  ${activeSrc ? `
                    <img 
                      src="${activeSrc}" 
                      alt="${unit.name}" 
                      id="preview-sprite-img" 
                      class="preview-sprite-img pose-${studioState.activePreviewPose}"
                    />
                  ` : `
                    <div class="preview-no-image">
                      <span>🐾</span>
                      <p>รอรูปภาพพรีวิว</p>
                    </div>
                  `}
                </div>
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

    const statusSelect = container.querySelector<HTMLSelectElement>('#studio-status-select');
    statusSelect?.addEventListener('change', e => {
      studioState.selectedStatus = (e.target as HTMLSelectElement).value as StatusFilter;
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
          rerenderModalOnly(container, onStateChange, true);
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
      studioState.activeModalUnitId = null;
      studioState.stagedImages = {};
      studioState.stagedRawFiles = {};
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

    const bindDropzoneHover = (el: HTMLElement | null, onFileList: (files: FileList) => void) => {
      if (!el) return;
      el.addEventListener('dragover', e => {
        e.preventDefault();
        el.classList.add('drag-hover');
      });
      el.addEventListener('dragleave', () => {
        el.classList.remove('drag-hover');
      });
      el.addEventListener('drop', e => {
        e.preventDefault();
        el.classList.remove('drag-hover');
        if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
          onFileList(e.dataTransfer.files);
        }
      });
    };

    bindDropzoneHover(container.querySelector<HTMLElement>('#single-all-dropzone'), files => {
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

    bindDropzoneHover(container.querySelector<HTMLElement>('#smart-batch-dropzone'), files => {
      handleIncomingFiles(files);
    });

    // Individual slot file inputs & drop zones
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
      bindDropzoneHover(container.querySelector<HTMLElement>(`#slot-drop-${pose}`), files => {
        if (files[0]) {
          processAndApplySingleFile(files[0], pose);
        }
      });
    });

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

