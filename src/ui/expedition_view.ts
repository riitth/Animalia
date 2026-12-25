/**
 * Wild Expedition View UI Component (🧭 ศูนย์สำรวจสัตว์ป่า)
 *
 * Layout & UX:
 * - เมนูเลือกโซนสำรวจด้านข้าง (Left Sidebar) เรียงสวยงาม ดูง่ายสบายตา
 * - พื้นที่ด้านขวาแสดงรายละเอียดโซน + รายการช่องสำรวจ (Expedition Slots List)
 * - ภายในแต่ละช่องสำรวจที่ว่างมีบล็อครูปบวก (+) 3 ช่องสำหรับคลิกเลือกสัตว์เลี้ยงลงทีม + ปุ่มจัดทีมอัตโนมัติ
 * - ระบบตรึง Scrollbar (Scroll Position Lock) ทั้งระดับหน้า, เมนูด้านข้าง, พื้นที่เนื้อหา และหน้าต่างเลือกสัตว์
 */

import heroesData from '../data/heroes.json';
import elementsData from '../data/elements.json';
import {
  saveManager,
  type ExpeditionDurationHours,
} from '../engine/save_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { getTribeInfo } from '../engine/pet_tribe';
import {
  expeditionManager,
  EXPEDITION_ZONES,
  EXPEDITION_MAX_SLOTS,
  EXPEDITION_TEAM_SIZE,
  EXPEDITION_ANCIENT_RUINS_DAILY_LIMIT,
  type ExpeditionZoneDef,
  type ExpeditionClaimRewardSummary,
} from '../engine/expedition_manager';
import { getPetSpriteSet } from './pet_sprites';
import { showToast } from './toast';
import { openFeatureGuideModal } from './feature_guide_modal';

const HERO_MAP = new Map<string, any>((heroesData as any).heroes.map((h: any) => [h.id, h]));
const ELEMENT_MAP = new Map<string, { id: string; name: string; icon: string }>(
  (elementsData as any).elements.map((e: any) => [e.id, e])
);

// สถานะหน้าจอศูนย์สำรวจ
let selectedZoneId: string = 'ancient_forest';
const slotDraftHeroes: Record<number, string[]> = { 0: [], 1: [], 2: [], 3: [] };
const slotDraftDurations: Record<number, ExpeditionDurationHours> = {
  0: 6,
  1: 6,
  2: 6,
  3: 6,
};

// หน้าต่าง Modal เลือกสัตว์เลี้ยงเมื่อคลิกบล็อครูปบวก (+)
interface PickerModalState {
  isOpen: boolean;
  slotIndex: number;
  targetPos: number; // 0, 1, 2
}

const pickerModal: PickerModalState = {
  isOpen: false,
  slotIndex: 0,
  targetPos: 0,
};

interface ClaimSummaryModalState {
  title: string;
  subtitle: string;
  isGreatSuccess: boolean;
  rewards: ExpeditionClaimRewardSummary;
}

let claimSummaryModal: ClaimSummaryModalState | null = null;

// ระบบบันทึกและคืนตำแหน่ง Scrollbar เพื่อป้องกันหน้าเด้งขึ้นบนสุด
export interface ExpeditionScrollState {
  pageScrollY: number;
  mainColumnScrollTop: number;
  tabContentScrollTop: number;
  zoneSidebarScrollTop: number;
  zoneDetailScrollTop: number;
  modalGridScrollTop: number;
}

const expeditionScrollState: ExpeditionScrollState = {
  pageScrollY: 0,
  mainColumnScrollTop: 0,
  tabContentScrollTop: 0,
  zoneSidebarScrollTop: 0,
  zoneDetailScrollTop: 0,
  modalGridScrollTop: 0,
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
    window.scrollTo({ top: safeY, left: 0, behavior: 'instant' as ScrollBehavior });
  }
  if (typeof document !== 'undefined') {
    if (document.scrollingElement) document.scrollingElement.scrollTop = safeY;
    if (document.documentElement) document.documentElement.scrollTop = safeY;
    if (document.body) document.body.scrollTop = safeY;
  }
}

/** บันทึกตำแหน่ง Scroll ทุกส่วนในหน้าศูนย์สำรวจก่อนอัปเดต DOM */
export function captureExpeditionScrollState(root?: HTMLElement | null): ExpeditionScrollState {
  expeditionScrollState.pageScrollY = readPageScrollY();
  if (typeof document !== 'undefined') {
    const scope = root ?? document.body;
    const mainCol = document.querySelector<HTMLElement>('.core-main-column');
    const tabContent = document.querySelector<HTMLElement>('#core-tab-content');
    const zoneSidebar = scope?.querySelector<HTMLElement>('.exp-zone-sidebar');
    const zoneDetail = scope?.querySelector<HTMLElement>('.exp-zone-detail');
    const modalGrid = scope?.querySelector<HTMLElement>('.exp-modal-pet-grid');

    expeditionScrollState.mainColumnScrollTop = Math.max(0, mainCol?.scrollTop || 0);
    expeditionScrollState.tabContentScrollTop = Math.max(0, tabContent?.scrollTop || 0);
    expeditionScrollState.zoneSidebarScrollTop = Math.max(0, zoneSidebar?.scrollTop || 0);
    expeditionScrollState.zoneDetailScrollTop = Math.max(0, zoneDetail?.scrollTop || 0);
    if (modalGrid) {
      expeditionScrollState.modalGridScrollTop = Math.max(0, modalGrid.scrollTop || 0);
    }
  }
  return { ...expeditionScrollState };
}

/** คืนตำแหน่ง Scroll ทุกส่วนในหน้าศูนย์สำรวจหลังอัปเดต DOM เพื่อตรึง Scrollbar ให้อยู่กับที่ */
export function restoreExpeditionScrollState(root?: HTMLElement | null): void {
  const apply = () => {
    if (typeof document === 'undefined') return;
    const liveRoot =
      root && (!('isConnected' in root) || root.isConnected !== false)
        ? root
        : document.querySelector<HTMLElement>('#core-tab-content');

    const mainCol = document.querySelector<HTMLElement>('.core-main-column');
    const tabContent = document.querySelector<HTMLElement>('#core-tab-content');
    const zoneSidebar = liveRoot?.querySelector<HTMLElement>('.exp-zone-sidebar');
    const zoneDetail = liveRoot?.querySelector<HTMLElement>('.exp-zone-detail');
    const modalGrid = liveRoot?.querySelector<HTMLElement>('.exp-modal-pet-grid');

    if (mainCol) mainCol.scrollTop = expeditionScrollState.mainColumnScrollTop;
    if (tabContent) tabContent.scrollTop = expeditionScrollState.tabContentScrollTop;
    if (zoneSidebar) zoneSidebar.scrollTop = expeditionScrollState.zoneSidebarScrollTop;
    if (zoneDetail) zoneDetail.scrollTop = expeditionScrollState.zoneDetailScrollTop;
    if (modalGrid) modalGrid.scrollTop = expeditionScrollState.modalGridScrollTop;
    writePageScrollY(expeditionScrollState.pageScrollY);
  };

  apply();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => apply());
  }
}

export function getExpeditionScrollState(): ExpeditionScrollState {
  return { ...expeditionScrollState };
}

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatExpeditionDurationMs(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderPetAvatar(heroId: string, cls = 'exp-pet-img'): string {
  const meta = HERO_MAP.get(heroId);
  const sp = getPetSpriteSet(heroId);
  if (sp?.idle) {
    return `<img src="${sp.idle}" class="${cls}" alt="${escapeHtml(meta?.name || heroId)}" />`;
  }
  const el = ELEMENT_MAP.get(meta?.element || 'fire');
  return `<span class="exp-pet-emoji">${el?.icon || '🐾'}</span>`;
}

function getZoneMatchTags(zone: ExpeditionZoneDef, now: Date): string[] {
  const riftElems = expeditionManager.getDailyRiftElements(now);
  const elems = zone.id === 'elemental_rift' ? riftElems : zone.matchElements;
  return [
    ...elems.map((e) => `${ELEMENT_MAP.get(e)?.icon || '✨'} ${ELEMENT_MAP.get(e)?.name || e}`),
    ...zone.matchTribes.map((t) => `${getTribeInfo(t).icon} ${getTribeInfo(t).shortName}`),
    ...zone.matchRoles,
    ...zone.matchSizes.map((sz) => `ไซส์ ${sz}`),
  ];
}

/** ทำความสะอาดรายชื่อสัตว์ที่ร่างไว้ในช่องว่าง (ตัดตัวที่ติดภารกิจจริงหรือไม่มีในคลังออก) */
function sanitizeDrafts(busyIds: Set<string>, ownedHeroes: Record<string, any>): void {
  const usedInEarlierDraft = new Set<string>();
  for (let i = 0; i < EXPEDITION_MAX_SLOTS; i++) {
    const raw = slotDraftHeroes[i] || [];
    const cleaned: string[] = [];
    for (const hid of raw) {
      if (!hid || !ownedHeroes[hid] || busyIds.has(hid) || usedInEarlierDraft.has(hid)) continue;
      if (cleaned.length < EXPEDITION_TEAM_SIZE) {
        cleaned.push(hid);
        usedInEarlierDraft.add(hid);
      }
    }
    slotDraftHeroes[i] = cleaned;
  }
}

/** จัดทีมตรงสายอัตโนมัติให้เฉพาะช่อง slotIndex โดยหลีกเลี่ยงสัตว์ที่ติดภารกิจหรือถูกร่างไว้ในช่องอื่น */
function autoFillSlotDraft(slotIndex: number, zoneId: string, now: Date = new Date()): string[] {
  const save = saveManager.getData();
  const busyIds = expeditionManager.getBusyHeroIds(now);
  const dur = slotDraftDurations[slotIndex] || 6;

  const otherDraftIds = new Set<string>();
  for (let i = 0; i < EXPEDITION_MAX_SLOTS; i++) {
    if (i === slotIndex) continue;
    for (const hid of slotDraftHeroes[i] || []) {
      otherDraftIds.add(hid);
    }
  }

  const candidates = Object.keys(save.ownedHeroes)
    .filter((id) => !busyIds.has(id) && !otherDraftIds.has(id) && HERO_MAP.has(id))
    .map((id) => {
      const ev = expeditionManager.evaluateTeam(zoneId, [id], dur, now);
      const owned = save.ownedHeroes[id];
      const meta = HERO_MAP.get(id);
      const rarityWeight = meta?.rarity === 'SS' ? 4 : meta?.rarity === 'S' ? 3 : meta?.rarity === 'A' ? 2 : 1;
      const ruinsPenalty = zoneId === 'ancient_ruins' && meta?.rarity === 'SS' ? -500 : 0;
      const score = ev.yieldBonusPct * 10 + (owned?.level || 1) + rarityWeight * 3 + ruinsPenalty;
      return { id, score };
    })
    .sort((a, b) => b.score - a.score);

  const picked = candidates.slice(0, EXPEDITION_TEAM_SIZE).map((c) => c.id);
  slotDraftHeroes[slotIndex] = picked;
  return picked;
}

function renderPetPickerModalHtml(
  currentZone: ExpeditionZoneDef,
  busyIds: Set<string>,
  now: Date
): string {
  if (!pickerModal.isOpen) return '';

  const save = saveManager.getData();
  const slotIdx = pickerModal.slotIndex;
  const dur = slotDraftDurations[slotIdx] || currentZone.defaultDuration || 6;
  const currentDraft = slotDraftHeroes[slotIdx] || [];

  const otherDraftSlotMap = new Map<string, number>();
  for (let i = 0; i < EXPEDITION_MAX_SLOTS; i++) {
    if (i === slotIdx) continue;
    for (const hid of slotDraftHeroes[i] || []) {
      otherDraftSlotMap.set(hid, i);
    }
  }

  const allOwned = Object.keys(save.ownedHeroes)
    .filter((id) => HERO_MAP.has(id))
    .sort((a, b) => {
      const aBusy = busyIds.has(a) ? 1 : 0;
      const bBusy = busyIds.has(b) ? 1 : 0;
      if (aBusy !== bBusy) return aBusy - bBusy;
      const aOther = otherDraftSlotMap.has(a) ? 1 : 0;
      const bOther = otherDraftSlotMap.has(b) ? 1 : 0;
      if (aOther !== bOther) return aOther - bOther;
      const scoreA = expeditionManager.evaluateTeam(currentZone.id, [a], dur, now).yieldBonusPct;
      const scoreB = expeditionManager.evaluateTeam(currentZone.id, [b], dur, now).yieldBonusPct;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return (save.ownedHeroes[b]?.level || 1) - (save.ownedHeroes[a]?.level || 1);
    });

  const petCardsHtml =
    allOwned.length === 0
      ? '<div class="exp-picker-empty">ยังไม่มีสัตว์เลี้ยงในคลัง</div>'
      : allOwned
          .map((hid) => {
            const meta = HERO_MAP.get(hid);
            const owned = save.ownedHeroes[hid];
            const el = ELEMENT_MAP.get(meta?.element || 'fire');
            const isPicked = currentDraft.includes(hid);
            const isBusy = busyIds.has(hid);
            const otherSlot = otherDraftSlotMap.get(hid);
            const isLocked = isBusy || otherSlot !== undefined;
            const singleEval = expeditionManager.evaluateTeam(currentZone.id, [hid], dur, now);
            const isMatch = singleEval.yieldBonusPct > 0;
            const isRuinsSS = currentZone.id === 'ancient_ruins' && meta?.rarity === 'SS';

            return `
              <button
                type="button"
                class="exp-modal-pet-card${isPicked ? ' is-picked' : ''}${isMatch ? ' is-match' : ''}${isLocked ? ' is-busy' : ''}"
                data-exp-modal-toggle-pet="${hid}"
                ${isLocked ? 'disabled' : ''}
              >
                <span class="exp-modal-pet-av">${renderPetAvatar(hid, 'exp-modal-pet-img')}</span>
                <span class="exp-modal-pet-info">
                  <strong>${escapeHtml(meta?.name || hid)} <small class="exp-rarity-tag rarity-${String(meta?.rarity || 'B').toLowerCase()}">${meta?.rarity || 'B'}</small></strong>
                  <span class="exp-modal-pet-meta">${el?.icon || ''} Lv.${owned?.level || 1} ★${owned?.stars || 1} • ${meta?.role || ''}</span>
                  ${
                    isBusy
                      ? '<span class="exp-modal-pet-state is-busy">⏳ กำลังสำรวจอยู่</span>'
                      : otherSlot !== undefined
                      ? `<span class="exp-modal-pet-state is-busy">📌 อยู่ในช่อง #${otherSlot + 1}</span>`
                      : isRuinsSS
                      ? '<span class="exp-modal-pet-state is-warn">⚠️ ซากโบราณไม่ดรอปเศษ SS</span>'
                      : isMatch
                      ? `<span class="exp-modal-pet-state is-match">✨ ตรงสาย +${singleEval.yieldBonusPct}%</span>`
                      : '<span class="exp-modal-pet-state">พร้อมออกสำรวจ</span>'
                  }
                </span>
                <span class="exp-modal-pet-check">${isPicked ? '✓' : isLocked ? '🔒' : '+'}</span>
              </button>
            `;
          })
          .join('');

  return `
    <div class="exp-modal-backdrop" id="exp-pet-picker-backdrop" role="dialog" aria-modal="true" aria-label="เลือกสัตว์เลี้ยงลงช่องสำรวจ">
      <div class="exp-modal-card">
        <div class="exp-modal-head">
          <div>
            <h3>🐾 เลือกสัตว์เลี้ยง — ช่องสำรวจ #${slotIdx + 1}</h3>
            <p class="exp-modal-sub">${currentZone.icon} ${escapeHtml(currentZone.name)} • เลือกแล้ว <strong>${currentDraft.length}/${EXPEDITION_TEAM_SIZE}</strong> ตัว</p>
          </div>
          <div class="exp-modal-head-actions">
            <button type="button" class="exp-btn-autofill" data-exp-modal-autofill="${slotIdx}">✨ จัดทีมอัตโนมัติ</button>
            <button type="button" class="exp-modal-close" id="btn-exp-modal-close" aria-label="ปิดหน้าต่าง">✕</button>
          </div>
        </div>
        <div class="exp-modal-pet-grid">
          ${petCardsHtml}
        </div>
        <div class="exp-modal-foot">
          <span class="exp-modal-foot-hint">💡 กติกาแบบ A: สัตว์ที่ส่งสำรวจยังคงลงสู้ในสนามหลักได้ตามปกติ</span>
          <button type="button" class="exp-btn-primary exp-btn-modal-done" id="btn-exp-modal-done">✓ เสร็จสิ้น (${currentDraft.length}/${EXPEDITION_TEAM_SIZE})</button>
        </div>
      </div>
    </div>
  `;
}

function renderClaimSummaryModalHtml(): string {
  if (!claimSummaryModal) return '';
  const { title, subtitle, isGreatSuccess, rewards } = claimSummaryModal;

  const chips: Array<{ iconHtml: string; label: string; amount: string; highlight?: boolean }> = [];
  const totalExpGold = (rewards.gold || 0) + (rewards.food > 0 ? Math.round(rewards.food * 0.6) : 0);
  if (totalExpGold > 0) {
    chips.push({
      iconHtml: renderResourceIconHtml('gold', '🪙', 'exp-sum-icon'),
      label: 'เหรียญทอง',
      amount: `+${totalExpGold.toLocaleString()}`,
    });
  }
  if ((rewards.petExp || 0) > 0) {
    chips.push({
      iconHtml: '<span class="exp-sum-icon" style="font-size:1.35rem;line-height:1;">✨</span>',
      label: 'Pet EXP ทีมสำรวจ',
      amount: `+${rewards.petExp.toLocaleString()}`,
      highlight: true,
    });
  }
  const leveledPets = (rewards.petLevelUps || []).filter((p) => p.newLevel > p.oldLevel);
  for (const lp of leveledPets) {
    const meta = HERO_MAP.get(lp.heroId);
    chips.push({
      iconHtml: renderPetAvatar(lp.heroId, 'exp-sum-pet-img'),
      label: `${meta?.name || lp.heroId} อัปเลเวล!`,
      amount: `Lv.${lp.oldLevel} → ${lp.newLevel}`,
      highlight: true,
    });
  }
  if (rewards.warmth > 0) {
    chips.push({
      iconHtml: renderResourceIconHtml('warmth', '🔥', 'exp-sum-icon'),
      label: 'พลังอบอุ่น',
      amount: `+${rewards.warmth.toLocaleString()}`,
    });
  }
  if (rewards.crystals > 0) {
    chips.push({
      iconHtml: renderResourceIconHtml('crystals', '💎', 'exp-sum-icon'),
      label: 'คริสตัล',
      amount: `+${rewards.crystals.toLocaleString()}`,
      highlight: true,
    });
  }
  if (rewards.enhanceStones > 0) {
    chips.push({
      iconHtml: renderResourceIconHtml('enhance_stones', '🔨', 'exp-sum-icon'),
      label: 'หินเสริมพลัง',
      amount: `+${rewards.enhanceStones.toLocaleString()}`,
    });
  }
  if (rewards.arcaneDust > 0) {
    chips.push({
      iconHtml: renderResourceIconHtml('arcane_dust', '✨', 'exp-sum-icon'),
      label: 'ผงมนตรา',
      amount: `+${rewards.arcaneDust.toLocaleString()}`,
    });
  }
  if (rewards.normalEggs > 0) {
    chips.push({
      iconHtml: renderResourceIconHtml('normal_eggs', '🥚', 'exp-sum-icon'),
      label: 'ไข่ธรรมดา',
      amount: `+${rewards.normalEggs}`,
      highlight: true,
    });
  }
  for (const [elId, cnt] of Object.entries(rewards.elementStones || {})) {
    if (!cnt) continue;
    const el = ELEMENT_MAP.get(elId);
    chips.push({
      iconHtml: renderResourceIconHtml(`el_stone_${elId}`, el?.icon || '🔮', 'exp-sum-icon'),
      label: `หินธาตุ${el?.name || elId}`,
      amount: `+${cnt}`,
    });
  }
  for (const [hid, cnt] of Object.entries(rewards.heroShards || {})) {
    if (!cnt) continue;
    const meta = HERO_MAP.get(hid);
    chips.push({
      iconHtml: renderPetAvatar(hid, 'exp-sum-pet-img'),
      label: `เศษ ${meta?.name || hid}`,
      amount: `+${cnt}`,
      highlight: true,
    });
  }

  return `
    <div class="exp-modal-backdrop" id="exp-claim-summary-backdrop" role="dialog" aria-modal="true" aria-label="สรุปรางวัลการสำรวจ">
      <div class="exp-summary-card${isGreatSuccess ? ' is-great' : ''}">
        <div class="exp-summary-head">
          <div class="exp-summary-badge">${isGreatSuccess ? '🌟' : '🎁'}</div>
          <div>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(subtitle)}</p>
          </div>
        </div>
        <div class="exp-summary-grid">
          ${
            chips.length > 0
              ? chips
                  .map(
                    (c) => `
                <div class="exp-summary-chip${c.highlight ? ' is-highlight' : ''}">
                  <span class="exp-summary-chip-ico">${c.iconHtml}</span>
                  <span class="exp-summary-chip-lbl">${escapeHtml(c.label)}</span>
                  <strong class="exp-summary-chip-amt">${escapeHtml(c.amount)}</strong>
                </div>
              `
                  )
                  .join('')
              : '<div class="exp-picker-empty">ได้รับรางวัลเรียบร้อยแล้ว</div>'
          }
        </div>
        <div class="exp-summary-foot">
          <button type="button" class="exp-btn-primary exp-btn-summary-ok" id="btn-exp-summary-ok">✓ ตกลง</button>
        </div>
      </div>
    </div>
  `;
}

export function renderExpeditionViewHtml(now: Date = new Date()): string {
  if (!expeditionManager.isUnlocked()) {
    return `
      <section class="exp-page">
        <div class="exp-locked-panel">
          <div class="exp-locked-icon">🧭🔒</div>
          <h2>ศูนย์สำรวจสัตว์ป่ายังไม่ปลดล็อก</h2>
          <p>ผ่านด่านเนื้อเรื่อง <strong>1-6</strong> เพื่อเปิดระบบส่งสัตว์เลี้ยงในคลังออกสำรวจหาเสบียง ทอง หินธาตุ และเศษวิญญาณ!</p>
          <button type="button" class="exp-btn-primary" id="btn-exp-go-campaign">🗺️ ไปลุยด่านเนื้อเรื่อง</button>
        </div>
      </section>
    `;
  }

  const save = saveManager.getData();
  const prog = expeditionManager.ensureReset(now);
  const unlockedSlots = expeditionManager.getUnlockedSlotCount();
  const busyIds = expeditionManager.getBusyHeroIds(now);
  const compasses = save.inventory.expeditionCompasses || 0;

  sanitizeDrafts(busyIds, save.ownedHeroes);

  const currentZone = expeditionManager.getZone(selectedZoneId) || EXPEDITION_ZONES[0];
  const isCurrentZoneUnlocked = expeditionManager.isZoneUnlocked(currentZone);
  const isRuinsLimitHit =
    currentZone.id === 'ancient_ruins' &&
    prog.ancientRuinsRunsToday >= EXPEDITION_ANCIENT_RUINS_DAILY_LIMIT;

  const readyCount = prog.activeSlots.filter(
    (s, i) => i < unlockedSlots && expeditionManager.isSlotReady(s, now)
  ).length;
  const activeCount = prog.activeSlots.filter((s, i) => i < unlockedSlots && Boolean(s)).length;

  // 1. Left Sidebar: เมนูเลือกโซนสำรวจด้านข้าง (6 โซน)
  const sidebarZonesHtml = EXPEDITION_ZONES.map((z) => {
    const unlocked = expeditionManager.isZoneUnlocked(z);
    const isSelected = currentZone.id === z.id;
    const zoneRunningSlots = prog.activeSlots.filter((s, i) => i < unlockedSlots && s?.zoneId === z.id);
    const zoneReadyCount = zoneRunningSlots.filter((s) => expeditionManager.isSlotReady(s, now)).length;
    const ruinsUsed =
      z.id === 'ancient_ruins' && prog.ancientRuinsRunsToday >= EXPEDITION_ANCIENT_RUINS_DAILY_LIMIT;

    let badgeHtml = '';
    if (!unlocked) {
      badgeHtml = `<span class="exp-znav-badge is-lock">🔒 ${escapeHtml(z.requiredStageLabel || 'ล็อก')}</span>`;
    } else if (zoneReadyCount > 0) {
      badgeHtml = `<span class="exp-znav-badge is-ready">🎁 รับ ${zoneReadyCount}</span>`;
    } else if (zoneRunningSlots.length > 0) {
      badgeHtml = `<span class="exp-znav-badge is-run">⏳ ${zoneRunningSlots.length} ทีม</span>`;
    } else if (ruinsUsed) {
      badgeHtml = `<span class="exp-znav-badge is-done">ครบ 1/1</span>`;
    }

    return `
      <button
        type="button"
        class="exp-znav-item${isSelected ? ' active' : ''}${!unlocked ? ' is-locked' : ''}"
        data-exp-zone="${z.id}"
      >
        <span class="exp-znav-icon" aria-hidden="true">${z.icon}</span>
        <span class="exp-znav-body">
          <span class="exp-znav-top">
            <strong>${escapeHtml(z.name)}</strong>
            ${badgeHtml}
          </span>
          <span class="exp-znav-rew">${escapeHtml(z.rewardSummary)}</span>
        </span>
      </button>
    `;
  }).join('');

  // 2. Right Panel: ข้อมูลโซนที่เลือก + รายการช่องสำรวจ (List ของช่องโซนสำรวจ #1-#4)
  const matchTagsHtml = getZoneMatchTags(currentZone, now)
    .map((t) => `<span class="exp-match-tag">${escapeHtml(t)}</span>`)
    .join('');

  const slotListHtml = Array.from({ length: EXPEDITION_MAX_SLOTS }, (_, idx) => {
    const isLocked = idx >= unlockedSlots;
    if (isLocked) {
      const reqLabel = idx === 2 ? 'เคลียร์บทที่ 3 (ด่าน 3-10)' : 'เคลียร์บทที่ 6 (ด่าน 6-10)';
      return `
        <div class="exp-slot-row is-locked">
          <div class="exp-slot-row-head">
            <div class="exp-slot-row-title">
              <span class="exp-slot-num">🔒 ช่องสำรวจ #${idx + 1}</span>
              <span class="exp-slot-lock-msg">ปลดล็อกเมื่อ ${reqLabel}</span>
            </div>
          </div>
        </div>
      `;
    }

    const activeSlot = prog.activeSlots[idx];

    // ช่องที่กำลังออกสำรวจ หรือ เสร็จสิ้นพร้อมรับรางวัล
    if (activeSlot) {
      const slotZone = expeditionManager.getZone(activeSlot.zoneId);
      const remMs = expeditionManager.getRemainingMs(activeSlot, now);
      const isReady = remMs <= 0;
      const pct = expeditionManager.getSlotProgressPct(activeSlot, now);
      const isSameZone = activeSlot.zoneId === currentZone.id;

      const deployedBlocksHtml = Array.from({ length: EXPEDITION_TEAM_SIZE }, (_, pos) => {
        const hid = activeSlot.heroIds[pos];
        if (!hid) {
          return `
            <div class="exp-pet-block is-deployed is-empty-deployed">
              <span class="exp-pet-block-dash">—</span>
            </div>
          `;
        }
        const meta = HERO_MAP.get(hid);
        const owned = save.ownedHeroes[hid];
        return `
          <div class="exp-pet-block is-deployed" title="${escapeHtml(meta?.name || hid)}">
            <div class="exp-pet-block-av">${renderPetAvatar(hid, 'exp-block-img')}</div>
            <div class="exp-pet-block-name">${escapeHtml(meta?.name || hid)}</div>
            <div class="exp-pet-block-sub">Lv.${owned?.level || 1} ★${owned?.stars || 1}</div>
          </div>
        `;
      }).join('');

      return `
        <div class="exp-slot-row${isReady ? ' is-ready' : ' is-running'}" data-exp-slot-idx="${idx}">
          <div class="exp-slot-row-head">
            <div class="exp-slot-row-title">
              <span class="exp-slot-num">ช่องสำรวจ #${idx + 1}</span>
              <span class="exp-slot-zone-pill${isSameZone ? ' is-same' : ''}">
                ${slotZone?.icon || '🧭'} ${escapeHtml(slotZone?.name || activeSlot.zoneId)} (${activeSlot.durationHours} ชม.)
              </span>
              ${
                !isSameZone
                  ? `<button type="button" class="exp-jump-zone-btn" data-exp-zone="${activeSlot.zoneId}">ดูโซนนี้ ↗</button>`
                  : ''
              }
            </div>
            <span class="exp-status-pill ${isReady ? 'ready' : 'running'}" id="exp-slot-status-${idx}">
              ${isReady ? '🎁 เสร็จสิ้นพร้อมรับ!' : `⏳ ${formatExpeditionDurationMs(remMs)}`}
            </span>
          </div>

          <div class="exp-slot-row-body">
            <div class="exp-pet-blocks-row">${deployedBlocksHtml}</div>
            <div class="exp-slot-row-controls">
              <div class="exp-slot-bonus-line">
                <span>📈 โบนัสตรงสาย <strong>+${activeSlot.yieldBonusPct}%</strong></span>
                <span>🌟 ยอดเยี่ยม <strong>${activeSlot.greatSuccessChancePct}%</strong></span>
              </div>
              <div class="exp-progress-bar">
                <div class="exp-progress-fill" id="exp-slot-bar-${idx}" style="width:${pct}%"></div>
              </div>
              <div class="exp-slot-actions">
                ${
                  isReady
                    ? `<button type="button" class="exp-btn-claim" data-exp-claim="${idx}">🎁 กดรับรางวัล</button>`
                    : `
                      <button
                        type="button"
                        class="exp-btn-compass"
                        data-exp-speedup="${idx}"
                        ${compasses <= 0 ? 'disabled' : ''}
                        title="ใช้เข็มทิศเร่งเดินทาง 1 ชิ้น ลดเวลา -2 ชั่วโมง"
                      >
                        ${renderResourceIconHtml('expedition_compass', '🧭', 'exp-btn-icon')} เร่ง -2 ชม.
                      </button>
                      <button type="button" class="exp-btn-cancel" data-exp-cancel="${idx}">ยกเลิก</button>
                    `
                }
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // ช่องว่างพร้อมจัดทีมลงโซนที่เลือก (มีบล็อครูปบวก + 3 ช่อง และปุ่มจัดทีมอัตโนมัติ)
    const draftIds = slotDraftHeroes[idx] || [];
    const dur = slotDraftDurations[idx] || currentZone.defaultDuration || 6;
    const teamEval = expeditionManager.evaluateTeam(currentZone.id, draftIds, dur, now);
    const canDispatch = isCurrentZoneUnlocked && !isRuinsLimitHit && draftIds.length > 0;

    const plusBlocksHtml = Array.from({ length: EXPEDITION_TEAM_SIZE }, (_, pos) => {
      const hid = draftIds[pos];
      if (!hid) {
        return `
          <button
            type="button"
            class="exp-pet-block is-plus"
            data-exp-open-picker="${idx}"
            data-exp-picker-pos="${pos}"
            ${!isCurrentZoneUnlocked || isRuinsLimitHit ? 'disabled' : ''}
            title="คลิกเพื่อเลือกสัตว์เลี้ยงลงช่องสำรวจ #${idx + 1}"
          >
            <span class="exp-plus-circle" aria-hidden="true">+</span>
            <span class="exp-plus-label">เลือกสัตว์</span>
          </button>
        `;
      }

      const meta = HERO_MAP.get(hid);
      const owned = save.ownedHeroes[hid];
      const singleEval = expeditionManager.evaluateTeam(currentZone.id, [hid], dur, now);
      return `
        <div class="exp-pet-block is-filled${singleEval.yieldBonusPct > 0 ? ' is-match' : ''}">
          <button
            type="button"
            class="exp-pet-block-remove"
            data-exp-remove-pet="${idx}:${hid}"
            title="นำออกจากช่องนี้"
            aria-label="นำ ${escapeHtml(meta?.name || hid)} ออก"
          >✕</button>
          <button
            type="button"
            class="exp-pet-block-main"
            data-exp-open-picker="${idx}"
            data-exp-picker-pos="${pos}"
            title="คลิกเพื่อเปลี่ยนหรือเลือกสัตว์เลี้ยงเพิ่ม"
          >
            <span class="exp-pet-block-av">${renderPetAvatar(hid, 'exp-block-img')}</span>
            <span class="exp-pet-block-name">${escapeHtml(meta?.name || hid)}</span>
            <span class="exp-pet-block-sub">Lv.${owned?.level || 1} ${singleEval.yieldBonusPct > 0 ? `<em class="exp-match-pct">+${singleEval.yieldBonusPct}%</em>` : ''}</span>
          </button>
        </div>
      `;
    }).join('');

    const durBtnsHtml = ([2, 6, 12] as ExpeditionDurationHours[])
      .map(
        (h) => `
          <button
            type="button"
            class="exp-dur-pill${dur === h ? ' active' : ''}"
            data-exp-slot-dur="${idx}:${h}"
          >${h} ชม.</button>
        `
      )
      .join('');

    return `
      <div class="exp-slot-row is-idle" data-exp-slot-idx="${idx}">
        <div class="exp-slot-row-head">
          <div class="exp-slot-row-title">
            <span class="exp-slot-num">ช่องสำรวจ #${idx + 1}</span>
            <span class="exp-status-pill idle">ว่างพร้อมส่ง • ${draftIds.length}/${EXPEDITION_TEAM_SIZE} ตัว</span>
          </div>
          <div class="exp-slot-head-tools">
            <div class="exp-dur-pills" role="group" aria-label="เลือกระยะเวลาสำรวจ">${durBtnsHtml}</div>
            <button
              type="button"
              class="exp-btn-autofill"
              data-exp-slot-autofill="${idx}"
              ${!isCurrentZoneUnlocked || isRuinsLimitHit ? 'disabled' : ''}
              title="เลือกสัตว์ตรงสายที่ดีที่สุดให้อัตโนมัติ"
            >✨ จัดทีมอัตโนมัติ</button>
            ${
              draftIds.length > 0
                ? `<button type="button" class="exp-btn-clear" data-exp-slot-clear="${idx}" title="ล้างสัตว์ในช่องนี้">ล้าง</button>`
                : ''
            }
          </div>
        </div>

        <div class="exp-slot-row-body">
          <div class="exp-pet-blocks-row">${plusBlocksHtml}</div>
          <div class="exp-slot-row-controls">
            <div class="exp-slot-preview-box">
              <div class="exp-slot-bonus-line">
                <span>📈 โบนัสตรงสาย <strong>+${teamEval.yieldBonusPct}%</strong></span>
                <span>🌟 ยอดเยี่ยม <strong>${teamEval.greatSuccessChancePct}%</strong>${teamEval.perfectMatch ? ' ✨' : ''}</span>
              </div>
              <div class="exp-slot-est-text">🎁 คาดการณ์: <strong>${teamEval.estimatedText}</strong></div>
            </div>
            <button
              type="button"
              class="exp-btn-primary"
              data-exp-slot-dispatch="${idx}"
              ${!canDispatch ? 'disabled' : ''}
            >
              🧭 ส่งสำรวจ ${escapeHtml(currentZone.name)} (${dur} ชม.)
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <section class="exp-page">
      <div class="exp-hero-header">
        <div>
          <h2>🧭 ศูนย์สำรวจสัตว์ป่า (Wild Expedition)</h2>
          <p class="exp-sub">เลือกโซนด้านซ้าย แล้วกดปุ่ม <strong>+</strong> ในช่องสำรวจเพื่อเลือกสัตว์เลี้ยง หรือกด <strong>จัดทีมอัตโนมัติ</strong> (แบบ A: สัตว์ยังลงต่อสู้ในสนามหลักได้ตามปกติ)</p>
        </div>
        <div class="exp-header-right">
          <button type="button" class="fg-inline-guide-btn" id="btn-exp-guide" title="เปิดคู่มือการใช้งานศูนย์สำรวจสัตว์ป่า">
            ❓ คู่มือ
          </button>
          <div class="exp-compass-pill" title="เข็มทิศเร่งเดินทาง: ลดเวลาสำรวจ -2 ชั่วโมง/ชิ้น (หาซื้อได้จากร้านเสบียง 450 Gold หรือรับจากภารกิจ/Boss Rush)">
            ${renderResourceIconHtml('expedition_compass', '🧭', 'exp-cur-icon')}
            <span>เข็มทิศ: <strong>${compasses}</strong></span>
          </div>
          <div class="exp-slot-counter">ทีมสำรวจ: <strong>${activeCount}/${unlockedSlots}</strong></div>
          ${
            readyCount > 0
              ? `<button type="button" class="exp-btn-claim-all" id="btn-exp-claim-all">🎁 รับทั้งหมด (${readyCount})</button>`
              : ''
          }
        </div>
      </div>

      <div class="exp-workspace">
        <!-- Left Sidebar: เมนูเลือกโซนสำรวจ -->
        <aside class="exp-zone-sidebar" aria-label="เลือกโซนสำรวจ">
          <div class="exp-sidebar-title">🗺️ โซนสำรวจ (${EXPEDITION_ZONES.length} พื้นที่)</div>
          <div class="exp-zone-sidebar-list">
            ${sidebarZonesHtml}
          </div>
        </aside>

        <!-- Right Pane: รายละเอียดโซน + รายการช่องสำรวจ -->
        <div class="exp-zone-detail">
          <div class="exp-zone-banner">
            <div class="exp-zone-banner-top">
              <div class="exp-zone-banner-icon">${currentZone.icon}</div>
              <div class="exp-zone-banner-info">
                <div class="exp-zone-banner-title-row">
                  <h3>${escapeHtml(currentZone.name)}</h3>
                  <span class="exp-zone-reward-pill">🎁 ${escapeHtml(currentZone.rewardSummary)}</span>
                </div>
                <p class="exp-zone-desc">${escapeHtml(currentZone.description)}</p>
              </div>
            </div>
            <div class="exp-zone-banner-meta">
              <div class="exp-zone-match-row">
                <span class="exp-meta-label">✨ สายที่ได้โบนัส:</span>
                <div class="exp-match-tags">${matchTagsHtml}</div>
              </div>
              <div class="exp-great-hint">🌟 โบนัสยอดเยี่ยม (×1.5): ${escapeHtml(currentZone.greatBonusSummary)}</div>
            </div>
            ${
              !isCurrentZoneUnlocked
                ? `<div class="exp-zone-alert is-lock">🔒 โซนนี้ยังไม่ปลดล็อก — พิชิต <strong>${escapeHtml(currentZone.requiredStageLabel || '')}</strong> เพื่อเปิดใช้งาน</div>`
                : isRuinsLimitHit
                ? `<div class="exp-zone-alert is-limit">⏳ วันนี้ส่งสำรวจซากโบราณสถานครบโควต้า 1/1 ครั้งแล้ว (รีเซ็ตเวลา 04:00 น.)</div>`
                : ''
            }
          </div>

          <div class="exp-slot-list-head">
            <h4>📋 รายการช่องสำรวจ (${activeCount}/${unlockedSlots} ทีมกำลังปฏิบัติการ)</h4>
            <span class="exp-slot-list-tip">คลิกช่อง <strong>+</strong> เพื่อเลือกสัตว์ หรือกด <strong>✨ จัดทีมอัตโนมัติ</strong></span>
          </div>

          <div class="exp-slot-list">
            ${slotListHtml}
          </div>
        </div>
      </div>

      ${renderPetPickerModalHtml(currentZone, busyIds, now)}
      ${renderClaimSummaryModalHtml()}
    </section>
  `;
}

/** รีเรนเดอร์เฉพาะพื้นที่ศูนย์สำรวจพร้อมตรึงตำแหน่ง Scrollbar ให้อยู่กับที่ 100% */
function rerenderExpeditionInPlace(
  container: HTMLElement,
  onUpdate: () => void,
  onGoCampaign: () => void
): void {
  captureExpeditionScrollState(container);
  container.innerHTML = renderExpeditionViewHtml();
  bindExpeditionViewEvents(container, onUpdate, onGoCampaign);
  restoreExpeditionScrollState(container);
}

export function bindExpeditionViewEvents(
  container: HTMLElement,
  onUpdate: () => void,
  onGoCampaign: () => void
): void {
  const triggerFullSync = () => {
    captureExpeditionScrollState(container);
    onUpdate();
  };

  container.querySelector('#btn-exp-go-campaign')?.addEventListener('click', onGoCampaign);
  container.querySelector('#btn-exp-guide')?.addEventListener('click', () => {
    openFeatureGuideModal('expedition');
  });

  container.querySelector('#btn-exp-claim-all')?.addEventListener('click', () => {
    const res = expeditionManager.claimAllReady();
    if (res.claimedCount > 0) {
      claimSummaryModal = {
        title:
          res.greatSuccessCount > 0
            ? `🌟 รับรางวัลทั้งหมดสำเร็จ! (ยอดเยี่ยม ${res.greatSuccessCount} ทีม)`
            : `🎁 รับรางวัลสำรวจทั้งหมด (${res.claimedCount} ทีม)`,
        subtitle: res.zoneNames.join(' • '),
        isGreatSuccess: res.greatSuccessCount > 0,
        rewards: res.aggregatedRewards,
      };
    }
    triggerFullSync();
  });

  // เลือกโซนจากเมนูด้านข้าง หรือปุ่มกระโดดไปโซนอื่น
  container.querySelectorAll<HTMLButtonElement>('[data-exp-zone]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const zId = btn.dataset.expZone;
      if (!zId) return;
      selectedZoneId = zId;
      const z = expeditionManager.getZone(zId);
      if (z?.defaultDuration) {
        for (let i = 0; i < EXPEDITION_MAX_SLOTS; i++) {
          if ((slotDraftHeroes[i] || []).length === 0) {
            slotDraftDurations[i] = z.defaultDuration;
          }
        }
      }
      rerenderExpeditionInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // เปลี่ยนระยะเวลา (2 / 6 / 12 ชม.) รายช่อง
  container.querySelectorAll<HTMLButtonElement>('[data-exp-slot-dur]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [idxStr, durStr] = (btn.dataset.expSlotDur || '').split(':');
      const idx = Number(idxStr);
      const h = Number(durStr) as ExpeditionDurationHours;
      if (Number.isInteger(idx) && (h === 2 || h === 6 || h === 12)) {
        slotDraftDurations[idx] = h;
        rerenderExpeditionInPlace(container, onUpdate, onGoCampaign);
      }
    });
  });

  // คลิกบล็อครูปบวก (+) หรือการ์ดสัตว์ที่เลือกไว้ เพื่อเปิด Modal เลือกสัตว์
  container.querySelectorAll<HTMLButtonElement>('[data-exp-open-picker]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.expOpenPicker || 0);
      const pos = Number(btn.dataset.expPickerPos || 0);
      pickerModal.isOpen = true;
      pickerModal.slotIndex = idx;
      pickerModal.targetPos = pos;
      expeditionScrollState.modalGridScrollTop = 0;
      rerenderExpeditionInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // ลบสัตว์ออกจากบล็อคในช่อง
  container.querySelectorAll<HTMLButtonElement>('[data-exp-remove-pet]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const [idxStr, hid] = (btn.dataset.expRemovePet || '').split(':');
      const idx = Number(idxStr);
      if (!Number.isInteger(idx) || !hid) return;
      slotDraftHeroes[idx] = (slotDraftHeroes[idx] || []).filter((id) => id !== hid);
      rerenderExpeditionInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // ปุ่มจัดทีมอัตโนมัติในแต่ละช่องสำรวจ
  container.querySelectorAll<HTMLButtonElement>('[data-exp-slot-autofill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.expSlotAutofill || 0);
      const picked = autoFillSlotDraft(idx, selectedZoneId);
      if (picked.length === 0) {
        showToast('ไม่มีสัตว์เลี้ยงที่ว่างสำหรับจัดทีมในขณะนี้', 'info');
      }
      rerenderExpeditionInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // ปุ่มล้างทีมในช่อง
  container.querySelectorAll<HTMLButtonElement>('[data-exp-slot-clear]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.expSlotClear || 0);
      slotDraftHeroes[idx] = [];
      rerenderExpeditionInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // ปุ่มส่งออกสำรวจในแต่ละช่อง
  container.querySelectorAll<HTMLButtonElement>('[data-exp-slot-dispatch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.expSlotDispatch || 0);
      const heroIds = slotDraftHeroes[idx] || [];
      const dur = slotDraftDurations[idx] || 6;
      const res = expeditionManager.startExpedition(idx, selectedZoneId, heroIds, dur);
      showToast(res.message, res.success ? 'success' : 'error');
      if (res.success) {
        slotDraftHeroes[idx] = [];
      }
      triggerFullSync();
    });
  });

  // ปุ่มเร่งเวลาด้วยเข็มทิศ / ยกเลิก / กดรับรางวัล
  container.querySelectorAll<HTMLButtonElement>('[data-exp-speedup]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.expSpeedup);
      const res = expeditionManager.speedUpExpedition(idx, 1);
      showToast(res.message, res.success ? 'success' : 'error');
      triggerFullSync();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-exp-cancel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.expCancel);
      const res = expeditionManager.cancelExpedition(idx);
      showToast(res.message, res.success ? 'info' : 'error');
      triggerFullSync();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-exp-claim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.expClaim);
      const res = expeditionManager.claimExpedition(idx);
      if (res.success && res.rewards) {
        claimSummaryModal = {
          title: res.isGreatSuccess ? '🌟 สำรวจยอดเยี่ยม! (โบนัส ×1.5)' : '🎁 สำรวจเสร็จสมบูรณ์!',
          subtitle: `พื้นที่: ${res.zoneName || 'ศูนย์สำรวจ'}`,
          isGreatSuccess: Boolean(res.isGreatSuccess),
          rewards: res.rewards,
        };
      } else {
        showToast(res.message, 'error');
      }
      triggerFullSync();
    });
  });

  // ปิดหน้าต่างสรุปรางวัลสำรวจ
  const summaryBackdrop = container.querySelector<HTMLElement>('#exp-claim-summary-backdrop');
  if (summaryBackdrop) {
    const closeSummary = () => {
      claimSummaryModal = null;
      rerenderExpeditionInPlace(container, onUpdate, onGoCampaign);
    };
    summaryBackdrop.addEventListener('click', (e) => {
      if (e.target === summaryBackdrop) closeSummary();
    });
    container.querySelector('#btn-exp-summary-ok')?.addEventListener('click', closeSummary);
  }

  // Events ภายใน Modal เลือกสัตว์เลี้ยง
  const backdrop = container.querySelector<HTMLElement>('#exp-pet-picker-backdrop');
  if (backdrop) {
    const closeModal = () => {
      pickerModal.isOpen = false;
      rerenderExpeditionInPlace(container, onUpdate, onGoCampaign);
    };

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    container.querySelector('#btn-exp-modal-close')?.addEventListener('click', closeModal);
    container.querySelector('#btn-exp-modal-done')?.addEventListener('click', closeModal);

    container.querySelectorAll<HTMLButtonElement>('[data-exp-modal-autofill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.expModalAutofill || pickerModal.slotIndex);
        const picked = autoFillSlotDraft(idx, selectedZoneId);
        if (picked.length === 0) {
          showToast('ไม่มีสัตว์เลี้ยงที่ว่างสำหรับจัดทีมในขณะนี้', 'info');
        }
        rerenderExpeditionInPlace(container, onUpdate, onGoCampaign);
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-exp-modal-toggle-pet]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hid = btn.dataset.expModalTogglePet;
        if (!hid) return;
        const idx = pickerModal.slotIndex;
        const current = slotDraftHeroes[idx] || [];
        if (current.includes(hid)) {
          slotDraftHeroes[idx] = current.filter((id) => id !== hid);
        } else {
          if (current.length >= EXPEDITION_TEAM_SIZE) {
            showToast(`เลือกสัตว์เลี้ยงได้สูงสุดช่องละ ${EXPEDITION_TEAM_SIZE} ตัว`, 'info');
            return;
          }
          slotDraftHeroes[idx] = [...current, hid];
        }
        rerenderExpeditionInPlace(container, onUpdate, onGoCampaign);
      });
    });
  }
}
