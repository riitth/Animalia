/**
 * Header & Navigation Sidebar Component (Core Loop Shell)
 */

import {
  saveManager,
  getLevelUpCost,
  getHeroMaxLevel,
  MAX_HERO_STARS,
  STAR_UPGRADE_COSTS,
} from '../engine/save_manager';
import { codexManager } from '../engine/codex_manager';
import { campaignManager } from '../engine/campaign_manager';
import { dungeonManager } from '../engine/dungeon_manager';
import { questManager } from '../engine/quest_manager';
import { sideQuestManager } from '../engine/side_quest_manager';
import { shopManager } from '../engine/shop_manager';
import { towerManager } from '../engine/tower_manager';
import { bossRushManager } from '../engine/boss_rush_manager';
import { pvpManager } from '../engine/pvp_manager';
import { expeditionManager } from '../engine/expedition_manager';
import { researchManager } from '../engine/research_manager';
import {
  playerProfileManager,
  MAX_PLAYER_LEVEL,
  getPlayerExpRequiredForLevel,
  getSummonerRankInfo,
} from '../engine/player_profile_manager';
import { openPlayerProfileModal } from './player_profile_modal';
import { openPowerSaverMode } from './power_saver_overlay';
import { idleManager } from '../engine/idle_manager';
import { openIdleHarvestModal } from './idle_modal';
import { skillBoardManager } from '../engine/skill_board_manager';
import { CRAFTING_RECIPES } from '../engine/crafting_manager';
import { equipmentManager } from '../engine/equipment_manager';
import { wandManager } from '../engine/wand_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { showToast } from './toast';
import { startInteractiveTour } from './tutorial_overlay';
import {
  mapNavTabToSpotlightTourId,
  isSpotlightTourUnlocked,
  isTabUnlockedForTutorial,
  tutorialManager,
} from '../engine/tutorial_manager';
import { audioManager } from '../engine/audio_manager';
import {
  openAudioSettingsModal,
  syncAudioMuteButtonsInDom,
} from './audio_control_modal';
import {
  openGraphicsSettingsModal,
} from './graphics_control_modal';
import { authManager } from '../engine/auth_manager';
import { openAuthModal } from './intro_flow_view';
import { openFeatureGuideModal, navTabToGuideTopic } from './feature_guide_modal';
import {
  getUnreadAnnouncementCount,
  getUnclaimedGiftsCount,
} from '../engine/announcement_service';
import { openNoticeBoardModal } from './announcement_board';
import type { WorkshopTab } from './workshop_modal';

export const NAV_TAB_LIST = [
  'town',
  'campaign',
  'dungeon',
  'tower',
  'boss_rush',
  'pvp',
  'quests',
  'shop',
  'heroes',
  'presets',
  'inventory',
  'codex',
  'skill_board',
  'elements',
  'incubator',
  'expedition',
  'research',
  'workshop_craft',
  'workshop_enhance',
  'workshop_transfer',
  'workshop_enchant',
  'workshop_salvage',
  'workshop_wand',
  'sandbox',
  'sprites',
  'audio_studio',
  'admin',
] as const;

export type NavTab = (typeof NAV_TAB_LIST)[number];

const NAV_TAB_BACK_LABELS: Record<NavTab, { icon: string; label: string }> = {
  town: { icon: '🏡', label: 'เมืองหลัก' },
  campaign: { icon: '🗺️', label: 'ผจญภัย' },
  dungeon: { icon: '🏰', label: 'ดันเจี้ยน' },
  tower: { icon: '🗼', label: 'หอคอย' },
  boss_rush: { icon: '🔥', label: 'ล่าบอส' },
  pvp: { icon: '🏆', label: 'ประลอง PvP' },
  quests: { icon: '📋', label: 'ภารกิจ' },
  shop: { icon: '🛒', label: 'ร้านค้า' },
  heroes: { icon: '🐾', label: 'สัตว์เลี้ยง' },
  presets: { icon: '🗂️', label: 'พรีเซ็ต' },
  inventory: { icon: '🎒', label: 'กระเป๋า' },
  codex: { icon: '📖', label: 'สมุดภาพ' },
  skill_board: { icon: '📜', label: 'กระดานสกิล' },
  elements: { icon: '☯️', label: 'ตารางธาตุ' },
  incubator: { icon: '🥚', label: 'ตู้ฟักไข่' },
  expedition: { icon: '🧭', label: 'ศูนย์สำรวจ' },
  research: { icon: '🔬', label: 'ศูนย์วิจัย' },
  workshop_craft: { icon: '🔨', label: 'คราฟต์' },
  workshop_enhance: { icon: '⚒️', label: 'ตีบวก' },
  workshop_transfer: { icon: '🔄', label: 'โอนตีบวก' },
  workshop_enchant: { icon: '✨', label: 'ปลุกมนตรา' },
  workshop_salvage: { icon: '♻️', label: 'ย่อยสลาย' },
  workshop_wand: { icon: '🪄', label: 'ไม้กายสิทธิ์' },
  sandbox: { icon: '🥊', label: 'Sandbox' },
  sprites: { icon: '🖼️', label: 'สไปรต์' },
  audio_studio: { icon: '🎵', label: 'สตูดิโอเสียง' },
  admin: { icon: '🛡️', label: 'แอดมิน' },
};

const VALID_NAV_TAB_SET: ReadonlySet<string> = new Set<string>(NAV_TAB_LIST);
const ADMIN_ONLY_NAV_TABS: ReadonlySet<string> = new Set<string>(['admin', 'sprites', 'audio_studio']);
export const ACTIVE_NAV_TAB_STORAGE_KEY = 'animalia_active_nav_tab';
const ADMIN_SESSION_STORAGE_KEY = 'animalia_admin_session_v1';

export function isValidNavTab(tab: string | null | undefined): tab is NavTab {
  return typeof tab === 'string' && VALID_NAV_TAB_SET.has(tab);
}

/** อ่านแท็บล่าสุดที่บันทึกไว้ใน sessionStorage เพื่อคงหน้าเดิมหลังรีเฟรช */
export function getStoredNavTab(storage?: Pick<Storage, 'getItem'> | null): NavTab {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
    const saved = target?.getItem(ACTIVE_NAV_TAB_STORAGE_KEY);
    if (isValidNavTab(saved)) {
      if (ADMIN_ONLY_NAV_TABS.has(saved)) {
        const isAdminUnlocked = target?.getItem(ADMIN_SESSION_STORAGE_KEY) === '1';
        return isAdminUnlocked ? 'admin' : 'town';
      }
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted/headless environments
  }
  return 'town';
}

/** บันทึกแท็บปัจจุบันลง sessionStorage เพื่อให้รีเฟรชแล้วยังอยู่หน้าเดิม */
export function persistActiveNavTab(tab: NavTab, storage?: Pick<Storage, 'setItem'> | null): void {
  try {
    const target = storage ?? (typeof window !== 'undefined' ? window.sessionStorage : null);
    target?.setItem(ACTIVE_NAV_TAB_STORAGE_KEY, tab);
  } catch {
    // Ignore storage write errors
  }
}

const WORKSHOP_NAV_TO_TAB: Partial<Record<NavTab, WorkshopTab>> = {
  workshop_craft: 'craft',
  workshop_enhance: 'enhance',
  workshop_transfer: 'transfer',
  workshop_enchant: 'enchant',
  workshop_salvage: 'salvage',
  workshop_wand: 'wand',
};

const WORKSHOP_TAB_TO_NAV: Record<WorkshopTab, NavTab> = {
  craft: 'workshop_craft',
  enhance: 'workshop_enhance',
  transfer: 'workshop_transfer',
  enchant: 'workshop_enchant',
  salvage: 'workshop_salvage',
  wand: 'workshop_wand',
};

export function navTabToWorkshopTab(tab: NavTab): WorkshopTab | null {
  return WORKSHOP_NAV_TO_TAB[tab] || null;
}

export function workshopTabToNavTab(wsTab: WorkshopTab): NavTab {
  return WORKSHOP_TAB_TO_NAV[wsTab];
}

export function isWorkshopNavTab(tab: NavTab): boolean {
  return tab in WORKSHOP_NAV_TO_TAB;
}

const SIDEBAR_COLLAPSE_STORAGE_KEY = 'animalia_sidebar_collapsed';

interface SidebarNavItem {
  id: NavTab;
  icon: string;
  label: string;
  title?: string;
  badge?: string;
  isReady?: boolean;
  isSubmenu?: boolean;
}

interface SidebarNavGroup {
  id: string;
  label: string;
  parentHeader?: {
    id: string;
    icon: string;
    label: string;
  };
  items: SidebarNavItem[];
}

function readSavedSidebarCollapsed(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(SIDEBAR_COLLAPSE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function persistSidebarCollapsed(collapsed: boolean): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SIDEBAR_COLLAPSE_STORAGE_KEY, collapsed ? '1' : '0');
    }
  } catch {
    // Ignore storage unavailability in non-browser contexts
  }
}

const coreSidebarState = {
  isCollapsed: readSavedSidebarCollapsed(),
  isMobileOpen: false,
  isWorkshopOpen: true,
  savedNavScrollTop: 0,
};

let activeSidebarEscapeHandler: ((e: KeyboardEvent) => void) | null = null;
let activeHeaderOutsideClickHandler: ((e: MouseEvent) => void) | null = null;

/** บันทึกตำแหน่ง scrollbar ของเมนูด้านซ้ายก่อน re-render เพื่อไม่ให้เด้งกลับด้านบน */
export function captureSidebarScrollTop(container: ParentNode | null | undefined): number {
  const navEl = container?.querySelector?.('.sidebar-nav-container') as HTMLElement | null;
  if (navEl) {
    coreSidebarState.savedNavScrollTop = Math.max(0, navEl.scrollTop || 0);
  }
  return coreSidebarState.savedNavScrollTop;
}

/** คืนตำแหน่ง scrollbar ของเมนูด้านซ้ายหลัง re-render */
export function restoreSidebarScrollTop(container: ParentNode | null | undefined): void {
  const navEl = container?.querySelector?.('.sidebar-nav-container') as HTMLElement | null;
  if (navEl && coreSidebarState.savedNavScrollTop > 0) {
    navEl.scrollTop = coreSidebarState.savedNavScrollTop;
  }
}

export function getSidebarScrollTop(): number {
  return coreSidebarState.savedNavScrollTop;
}

export function resetSidebarScrollTop(): void {
  coreSidebarState.savedNavScrollTop = 0;
}

/**
 * ซิงค์ตัวเลขทรัพยากรบนแถบ Header (Gold, Crystals, Food, Warmth, Eggs, Stars) แบบเรียลไทม์ทันทีที่เซฟเปลี่ยน
 * รองรับการอัปเดตแบบ In-Place โดยไม่ต้องรีเฟรชหน้าเว็บ
 */
export function syncHeaderCurrenciesInDom(root?: ParentNode | null): void {
  if (typeof document === 'undefined') return;
  const scope = root ?? document;
  const save = saveManager.getData();
  const inv = save.inventory;
  const totalStars = saveManager.getTotalStars();
  const maxStars = (campaignManager.getAllStages().length || 10) * 3;

  const setText = (selector: string, text: string) => {
    const el = scope.querySelector<HTMLElement>(selector);
    if (el && el.textContent !== text) {
      el.textContent = text;
    }
  };

  setText('#header-gold', inv.gold.toLocaleString());
  setText('#header-crystals', inv.crystals.toLocaleString());
  setText('#header-food', inv.food.toLocaleString());
  setText('#header-warmth', inv.warmth.toLocaleString());
  setText('#header-normal-eggs', String(inv.normalEggs));
  setText('#header-gold-eggs', String(inv.goldEggs));
  setText('#header-stars', `${totalStars}/${maxStars}`);

  setText('#header-more-food', inv.food.toLocaleString());
  setText('#header-more-warmth', inv.warmth.toLocaleString());
  setText('#header-more-eggs', `${inv.normalEggs} / 🟡${inv.goldEggs}`);
  setText('#header-more-stars', `${totalStars}/${maxStars}`);

  const pLv = save.playerLevel || 1;
  const pExp = save.playerExp || 0;
  const pReq = getPlayerExpRequiredForLevel(pLv);
  const pExpPct = pLv >= MAX_PLAYER_LEVEL ? 100 : Math.min(100, Math.round((pExp / Math.max(1, pReq)) * 100));
  setText('.player-level-badge', `Lv.${pLv}`);
  const idleSnap = idleManager.getSnapshot();
  setText('#header-idle-camp-val', idleSnap.isUnlocked ? `+${idleSnap.pendingGold.toLocaleString()}` : '🔒 1-3');
  const idleMaxEl = scope.querySelector<HTMLElement>('#header-idle-camp-max');
  if (idleMaxEl) {
    idleMaxEl.style.display = idleSnap.isUnlocked && idleSnap.isFull ? 'inline-flex' : 'none';
  }
  const expWrap = scope.querySelector<HTMLElement>('.player-exp-bar-wrap');
  if (expWrap) {
    expWrap.title = pLv >= MAX_PLAYER_LEVEL ? 'MAX LEVEL' : `EXP: ${pExp.toLocaleString()}/${pReq.toLocaleString()} (${pExpPct}%)`;
  }
  const expFill = scope.querySelector<HTMLElement>('.player-exp-bar-fill');
  if (expFill) {
    expFill.style.width = `${pExpPct}%`;
  }
  const activeTitle = playerProfileManager.getEquippedTitle(save);
  const titleEl = scope.querySelector<HTMLElement>('#header-player-title-pill');
  if (titleEl) {
    titleEl.className = `header-player-title-pill ${activeTitle ? `is-${activeTitle.rarity}` : 'is-none'}`;
    titleEl.textContent = activeTitle ? `${activeTitle.icon} ${activeTitle.name}` : '🏷️ ฉายา';
  }
  const alertCount = playerProfileManager.getClaimableAlertCount(save);
  const alertDot = scope.querySelector<HTMLElement>('#header-profile-alert-dot');
  if (alertDot) {
    alertDot.style.display = alertCount > 0 ? 'inline-flex' : 'none';
    alertDot.textContent = String(alertCount);
  }
}

saveManager.onSave(() => {
  syncHeaderCurrenciesInDom();
});

function getIncubatorBadgeInfo(slots: (typeof saveManager)['data']['incubatorSlots']): {
  badge?: string;
  isReady?: boolean;
  readyCount: number;
  canStartCount: number;
} {
  const save = saveManager.getData();
  const inv = save.inventory;
  const activeCount = slots.filter(s => s !== null).length;
  const emptySlots = slots.filter(s => s === null).length;
  const totalEggsInBag = (inv.normalEggs || 0) + (inv.goldEggs || 0) + (inv.mythicEggs || 0);
  const now = Date.now();
  const readyCount = slots.filter(s => s && now >= s.startTime + s.durationMs).length;
  const canStartCount = emptySlots > 0 && totalEggsInBag > 0 ? Math.min(emptySlots, totalEggsInBag) : 0;

  if (readyCount > 0) {
    return { badge: `🐣 ${readyCount}`, isReady: true, readyCount, canStartCount };
  }
  if (canStartCount > 0) {
    return { badge: activeCount > 0 ? `${activeCount}/2` : `🥚 ${totalEggsInBag}`, isReady: true, readyCount: 0, canStartCount };
  }
  if (activeCount === 0) return { readyCount: 0, canStartCount: 0 };
  return { badge: `${activeCount}/2`, isReady: false, readyCount: 0, canStartCount: 0 };
}

/** คำนวณจำนวนสัตว์เลี้ยงที่สามารถอัปเลเวล อัปดาว หรือสวมใส่อุปกรณ์ว่างได้ทันที */
function getHeroUpgradeAlertInfo(): {
  levelUpReadyCount: number;
  starUpReadyCount: number;
  hasTeamEquipAlert: boolean;
  totalReadyCount: number;
  hasAlert: boolean;
} {
  const save = saveManager.getData();
  const inv = save.inventory;
  let levelUpReadyCount = 0;
  let starUpReadyCount = 0;

  for (const hero of Object.values(save.ownedHeroes || {})) {
    let canStar = false;
    if (hero.stars < MAX_HERO_STARS) {
      const req = STAR_UPGRADE_COSTS[hero.stars + 1] || 9999;
      if ((inv.shards?.[hero.heroId] || 0) >= req) {
        canStar = true;
      }
    }
    if (canStar) starUpReadyCount++;
  }

  const hasTeamEquipAlert = equipmentManager.hasAnyActiveTeamEquippableEmptySlot(save);
  const totalReadyCount = Math.max(starUpReadyCount, levelUpReadyCount > 0 || hasTeamEquipAlert ? 1 : 0);
  return {
    levelUpReadyCount,
    starUpReadyCount,
    hasTeamEquipAlert,
    totalReadyCount,
    hasAlert: levelUpReadyCount > 0 || starUpReadyCount > 0 || hasTeamEquipAlert,
  };
}

/** คำนวณจำนวนสูตรคราฟท์ที่ผู้เล่นมีใบคราฟท์ + เศษศิลา + เหรียญทอง ครบพร้อมหลอมสร้างได้จริง */
function getCraftableRecipeCount(): number {
  const save = saveManager.getData();
  const inv = save.inventory;
  const bps = inv.blueprints || {};
  const shards = inv.accessoryShards || {};
  let craftable = 0;
  for (const recipe of Object.values(CRAFTING_RECIPES)) {
    const hasBp = (bps[recipe.blueprintId] || 0) >= recipe.blueprintCount;
    const hasShard = (shards[recipe.shardId] || 0) >= recipe.shardCount;
    const hasGold = (inv.gold || 0) >= recipe.goldCost;
    if (hasBp && hasShard && hasGold) {
      craftable++;
    }
  }
  return craftable;
}

/** ตรวจสอบว่ามีด่านบทหลักใหม่ที่ปลดล็อกแล้วแต่ยังไม่เคยผ่าน */
function hasUnclearedUnlockedStage(): boolean {
  const save = saveManager.getData();
  return (save.unlockedStages || []).some(stageId => !save.clearedStages?.[stageId]);
}

export function getSkillBoardBadgeInfo(): { badge: string; isReady: boolean; title: string } {
  const unlockedCount = saveManager.getData().unlockedSkills.length;
  const summary = skillBoardManager.getUnlockableNotificationSummary();
  const readySkillActions = summary.unlockableSkillCount + summary.levelUpReadySkillCount;

  if (readySkillActions > 0) {
    const parts: string[] = [];
    if (summary.unlockableSkillCount > 0) parts.push(`ปลดล็อกได้ ${summary.unlockableSkillCount} สกิล`);
    if (summary.levelUpReadySkillCount > 0) parts.push(`อัปเลเวลได้ ${summary.levelUpReadySkillCount} สกิล`);
    if (summary.unlockableRowCount > 0) parts.push(`${summary.unlockableRowCount} สายวิชาพร้อมปลด`);
    return {
      badge: `✨ ${readySkillActions}`,
      isReady: true,
      title: `กระดานสกิล: มี ${parts.join(' • ')}`,
    };
  }

  if (summary.unlockableRowCount > 0) {
    return {
      badge: `🔓 ${summary.unlockableRowCount}`,
      isReady: true,
      title: `มี ${summary.unlockableRowCount} แถวสายวิชาใหม่พร้อมปลดล็อคบนกระดานสกิล`,
    };
  }

  return {
    badge: `${unlockedCount}`,
    isReady: false,
    title: `กระดานสกิล: ปลดล็อคแล้ว ${unlockedCount} สกิล`,
  };
}

function buildSidebarNavGroups(): SidebarNavGroup[] {
  const save = saveManager.getData();
  const inv = save.inventory;
  const ownedCount = Object.keys(save.ownedHeroes).length;
  const unclaimedCodex = codexManager.countUnclaimedRewards(save);
  const questNotif = questManager.getNotificationSummary();
  const towerUnlocked = towerManager.isUnlocked();
  const towerProg = towerManager.getProgress();
  const towerSettlement = towerManager.canClaimWeeklySettlement();
  const incubatorBadge = getIncubatorBadgeInfo(save.incubatorSlots);
  const skillBoardBadge = getSkillBoardBadgeInfo();
  const heroAlert = getHeroUpgradeAlertInfo();
  const craftableCount = getCraftableRecipeCount();
  const accessoryCount = Object.keys(inv.accessories || {}).length;
  const totalBlueprints = Object.values(inv.blueprints || {}).reduce((sum, count) => sum + (count || 0), 0);
  const omniTotal = Object.values(inv.omniShards || {}).reduce((sum, count) => sum + (count || 0), 0);

  return [
    {
      id: 'adventure',
      label: 'ผจญภัย & ประลอง',
      items: [
        {
          id: 'town',
          icon: '🏘️',
          label: 'เมืองหลัก',
          title: 'แผนที่ใจกลางเมือง Sanctuary Town — คลิกเข้าสู่ทุกอาคารและสถานที่สำคัญในเกม',
          badge: 'หน้าแรก',
        },
        {
          id: 'campaign',
          icon: '🗺️',
          label: 'ด่านผจญภัย',
          badge: `${Object.keys(save.clearedStages).length}/${campaignManager.getAllStages().length || 10}`,
        },
        {
          id: 'dungeon',
          icon: '🌀',
          label: 'ดันเจี้ยน',
          title: 'หอจดหมายเหตุแห่งรอยแยก: ฟาร์มหินธาตุ หินตีบวก ใบคราฟ คัมภีร์ และเศษสัตว์เลี้ยง (จำกัดรอบรายวัน)',
          badge: dungeonManager.isDungeonModeUnlocked()
            ? `${dungeonManager.getTotalRemainingRuns()} รอบ`
            : '🔒 1-5',
          isReady: dungeonManager.isDungeonModeUnlocked() && dungeonManager.getTotalRemainingRuns() > 0,
        },
        {
          id: 'tower',
          icon: '🗼',
          label: 'หอคอยท้าทาย',
          title: towerUnlocked
            ? towerSettlement.canClaim
              ? `หอคอยพันธสัญญาแห่งสมดุล: มีรางวัลสรุปผลประจำสัปดาห์ [${towerSettlement.tier?.title || ''}] พร้อมรับ!`
              : `หอคอยพันธสัญญาแห่งสมดุล: ชั้นปัจจุบัน ${Math.min(100, towerProg.currentFloor)}/100 (1v1 • 2v2 • 3v3)`
            : 'ผ่านด่าน 2-5 เพื่อปลดล็อกหอคอยท้าทาย (100 ชั้น + สรุปผลรางวัลรายสัปดาห์)',
          badge: !towerUnlocked
            ? '🔒 2-5'
            : towerSettlement.canClaim
            ? '🎁 สรุปผล!'
            : `ชั้น ${Math.min(100, towerProg.currentFloor)}`,
          isReady: towerUnlocked && towerSettlement.canClaim,
        },
        (() => {
          const br = bossRushManager.getNotificationSummary();
          return {
            id: 'boss_rush' as NavTab,
            icon: '🔥',
            label: 'ล่าบอส',
            title: br.tooltip,
            badge: br.badgeText,
            isReady: br.hasAlert,
          };
        })(),
        (() => {
          const pvpUnlocked = pvpManager.isUnlocked(save);
          const pvpProg = pvpUnlocked ? pvpManager.ensureProgress() : null;
          const pvpWeekly = pvpUnlocked && pvpManager.canClaimWeeklyChest();
          return {
            id: 'pvp' as NavTab,
            icon: '⚔️',
            label: 'ลานประลอง PvP',
            title: pvpUnlocked
              ? 'ลานประลองพันธสัญญา 3v3: ลีกแรงก์, ถ้วยสมดุลสัปดาห์, ท้าดวลเพื่อน และร้านเกียรติยศ'
              : 'ผ่านด่าน 2-3 เพื่อปลดล็อกลานประลอง PvP',
            badge: !pvpUnlocked
              ? '🔒 2-3'
              : pvpWeekly
                ? '🎁 หีบแรงก์!'
                : `${pvpProg?.ticketsLeft ?? 0} 🎟️`,
            isReady: Boolean(pvpWeekly || (pvpProg && pvpProg.ticketsLeft > 0)),
          };
        })(),
        {
          id: 'quests',
          icon: '📋',
          label: 'ภารกิจ',
          title: questNotif.isUnlocked
            ? questNotif.totalClaimable > 0
              ? `มีภารกิจและหีบรางวัลพร้อมรับ ${questNotif.totalClaimable} รายการ!`
              : 'ภารกิจรายวัน & รายสัปดาห์ (รีเซ็ต 04:00 น.)'
            : 'ผ่านด่าน 1-3 เพื่อปลดล็อกภารกิจรายวันและรายสัปดาห์',
          badge: !questNotif.isUnlocked
            ? '🔒 1-3'
            : questNotif.totalClaimable > 0
            ? `✨ ${questNotif.totalClaimable}`
            : 'รายวัน',
          isReady: questNotif.isUnlocked && questNotif.totalClaimable > 0,
        },
      ],
    },
    {
      id: 'pets',
      label: 'สัตว์เลี้ยง & ฝึกฝน',
      items: [
        {
          id: 'heroes',
          icon: '🐾',
          label: 'สัตว์เลี้ยง',
          title: heroAlert.hasAlert
            ? `มีสัตว์เลี้ยงพร้อมพัฒนา (อัปเลเวลได้ ${heroAlert.levelUpReadyCount} ตัว • อัปดาวได้ ${heroAlert.starUpReadyCount} ตัว)`
            : 'จัดการและพัฒนาสัตว์เลี้ยง',
          badge: `${ownedCount}`,
          isReady: heroAlert.hasAlert,
        },
        {
          id: 'skill_board',
          icon: '📜',
          label: 'กระดานสกิล',
          ...skillBoardBadge,
        },
        (() => {
          const totalPresets = saveManager.getTeamPresets().length;
          return {
            id: 'presets' as NavTab,
            icon: '🗂️',
            label: 'จัดการพรีเซ็ต',
            title: 'จัดการพรีเซ็ตทีม (2v2 / 3v3 / 4v4)',
            badge: totalPresets > 0 ? `${totalPresets} ทีม` : 'ว่าง',
          };
        })(),
        {
          id: 'incubator',
          icon: '🥚',
          label: 'ตู้ฟักไข่',
          ...incubatorBadge,
        },
        (() => {
          const exp = expeditionManager.getNotificationSummary();
          return {
            id: 'expedition' as NavTab,
            icon: '🧭',
            label: 'ศูนย์สำรวจ',
            title: exp.tooltip,
            badge: exp.badgeText,
            isReady: exp.hasAlert,
          };
        })(),
        (() => {
          const res = researchManager.getNotificationSummary();
          return {
            id: 'research' as NavTab,
            icon: '🔬',
            label: 'ห้องวิจัย',
            title: res.isUnlocked
              ? 'ห้องวิจัยมอนสเตอร์: ตั้งสัตว์เป็นนักวิจัยสะสม RP ปลดรางวัลถาวร'
              : 'ปลดล็อกเมื่อผ่านด่าน 3-5',
            badge: res.badgeText,
            isReady: res.hasAlert,
          };
        })(),
      ],
    },
    {
      id: 'workshop',
      label: 'เวิร์กช็อปอุปกรณ์',
      parentHeader: {
        id: 'workshop-parent',
        icon: '⚒️',
        label: 'โต๊ะคราฟท์ & เวิร์กช็อป',
      },
      items: [
        {
          id: 'workshop_craft',
          icon: '📜',
          label: 'หลอมสร้าง',
          title:
            craftableCount > 0
              ? `มี ${craftableCount} สูตรพร้อมหลอมสร้างเครื่องประดับได้ทันที!`
              : 'หลอมสร้างเครื่องประดับใหม่จากใบคราฟท์และเศษวัตถุดิบ',
          badge: craftableCount > 0 ? `✨ ${craftableCount}` : `${totalBlueprints} ใบ`,
          isReady: craftableCount > 0,
          isSubmenu: true,
        },
        {
          id: 'workshop_enhance',
          icon: '🔨',
          label: 'ตีบวกเสริมพลัง',
          title: 'ตีบวกเสริมพลัง +1 ถึง +12 เพิ่มค่าสเตตัสหลักและปลดช่องมนตรา',
          badge: `💎 ${inv.enhanceStones || 0}`,
          isSubmenu: true,
        },
        {
          id: 'workshop_transfer',
          icon: '🔄',
          label: 'โอนย้ายตีบวก',
          title: 'โอนย้ายระดับตีบวกและมนตราทั้งหมด 100% ไปยังอุปกรณ์ชนิดเดียวกันด้วยหินสกัดพลังถ่ายโอน',
          badge: `🔮 ${inv.enhanceTransferStones || 0}`,
          isSubmenu: true,
        },
        {
          id: 'workshop_enchant',
          icon: '✨',
          label: 'สลักมนตรา',
          title: 'สุ่มและล็อกออปชั่นรอง (Milestone +3/+6/+9/+12)',
          badge: `🔮 ${inv.arcaneDust || 0}`,
          isSubmenu: true,
        },
        {
          id: 'workshop_salvage',
          icon: '♻️',
          label: 'ย่อยสลาย',
          title: 'ย่อยเครื่องประดับที่ไม่ใช้เพื่อคืนทรัพยากรและกู้คืนใบคราฟท์',
          badge: `${accessoryCount} ชิ้น`,
          isSubmenu: true,
        },
        {
          id: 'workshop_wand',
          icon: '🪄',
          label: 'ไม้กายสิทธิ์',
          title: 'สร้างและอัปเกรดไม้กายสิทธิ์วาทยากรควบคุม Smart Combat AI (ปลดล็อกด่าน 2-3)',
          isSubmenu: true,
        },
      ],
    },
    {
      id: 'archive',
      label: 'คลัง & สารานุกรม',
      items: [
        (() => {
          const shopNotif = shopManager.getNotificationSummary();
          const shopRank = shopManager.getShopRankInfo();
          return {
            id: 'shop' as NavTab,
            icon: '🏪',
            label: 'ร้านค้า',
            title: shopNotif.reason,
            badge: shopNotif.hasAlert ? `🔥 ${shopNotif.alertCount}` : `Rank ${shopRank.rank}`,
            isReady: shopNotif.hasAlert,
          };
        })(),
        {
          id: 'inventory',
          icon: '🎒',
          label: 'คลังเก็บของ',
          title:
            omniTotal > 0
              ? `คลังเก็บของ: มีเศษวิญญาณบริสุทธิ์พร้อมแปลง ${omniTotal} ชิ้น! (คลิกเพื่อเปิดไปที่ไอเทมทันที)`
              : 'คลังเก็บของ: เครื่องประดับ วัตถุดิบ และทรัพยากร',
          badge: omniTotal > 0 ? `✨ ${omniTotal}` : `${accessoryCount}/${inv.maxAccessorySlots || 60}`,
          isReady: omniTotal > 0,
        },
        {
          id: 'codex',
          icon: '📖',
          label: 'สมุดสะสม',
          badge: unclaimedCodex > 0 ? `🎁 ${unclaimedCodex}` : `${ownedCount}/180`,
          isReady: unclaimedCodex > 0,
        },
        {
          id: 'elements',
          icon: '☯️',
          label: 'ตารางธาตุ',
          badge: '12 ธาตุ',
        },
      ],
    },
  ];
}

function renderSidebarItemHtml(item: SidebarNavItem, currentTab: NavTab): string {
  const isActive = currentTab === item.id;
  const badgeHtml = item.badge
    ? `<span class="tab-badge${item.isReady ? ' ready-badge' : ''}">${item.badge}</span>`
    : '';
  const alertDotHtml = item.isReady ? '<span class="tab-alert-dot" aria-hidden="true"></span>' : '';
  const submenuClass = item.isSubmenu ? ' is-submenu' : '';

  return `
    <button
      type="button"
      class="nav-tab-btn${submenuClass}${isActive ? ' active' : ''}"
      data-tab="${item.id}"
      title="${item.title ?? item.label}"
      aria-current="${isActive ? 'page' : 'false'}"
    >
      <span class="tab-icon" aria-hidden="true">${item.icon}${alertDotHtml}</span>
      <span class="tab-label">${item.label}</span>
      ${badgeHtml}
    </button>
  `;
}

export function renderSidebarHtml(currentTab: NavTab): string {
  const save = saveManager.getData();
  const totalStars = saveManager.getTotalStars();
  const ownedCount = Object.keys(save.ownedHeroes).length;
  const groups = buildSidebarNavGroups();
  const collapsed = coreSidebarState.isCollapsed;
  const mobileOpen = coreSidebarState.isMobileOpen;
  if (isWorkshopNavTab(currentTab)) {
    coreSidebarState.isWorkshopOpen = true;
  }

  const groupsHtml = groups.map(group => {
    if (group.parentHeader) {
      const branchActive = isWorkshopNavTab(currentTab);
      const isExpanded = coreSidebarState.isWorkshopOpen;
      return `
        <div class="sidebar-nav-group is-workshop-group${isExpanded ? '' : ' is-submenu-collapsed'}" data-group="${group.id}">
          <div class="sidebar-group-label">${group.label}</div>
          <button
            type="button"
            class="sidebar-workshop-parent${branchActive ? ' is-active-branch' : ''}"
            id="btn-toggle-workshop-submenu"
            aria-expanded="${isExpanded}"
            title="${group.parentHeader.label}"
          >
            <span class="parent-icon" aria-hidden="true">${group.parentHeader.icon}</span>
            <span class="parent-label">${group.parentHeader.label}</span>
            <span class="parent-chevron" aria-hidden="true">${isExpanded ? '▾' : '▸'}</span>
          </button>
          <div class="sidebar-group-items sidebar-submenu-list">
            ${group.items.map(item => renderSidebarItemHtml(item, currentTab)).join('')}
          </div>
        </div>
      `;
    }

    return `
      <div class="sidebar-nav-group" data-group="${group.id}">
        <div class="sidebar-group-label">${group.label}</div>
        <div class="sidebar-group-items">
          ${group.items.map(item => renderSidebarItemHtml(item, currentTab)).join('')}
        </div>
      </div>
    `;
  }).join('');

  return `
    <aside
      class="core-sidebar${collapsed ? ' is-collapsed' : ''}${mobileOpen ? ' is-mobile-open' : ''}"
      id="core-sidebar"
      aria-label="เมนูหลัก"
    >
      <div class="sidebar-brand-bar">
        <div class="sidebar-brand-identity">
          <span class="sidebar-brand-emblem" aria-hidden="true">🐾</span>
          <div class="sidebar-brand-text">
            <span class="sidebar-brand-title">ANIMALIA</span>
            <span class="sidebar-brand-subtitle">COMMAND MENU</span>
          </div>
        </div>
        <button
          type="button"
          class="btn-sidebar-toggle"
          id="btn-toggle-sidebar"
          title="${collapsed ? 'ขยายแถบเมนู' : 'ย่อแถบเมนู'}"
          aria-label="${collapsed ? 'ขยายแถบเมนู' : 'ย่อแถบเมนู'}"
          aria-expanded="${!collapsed}"
        >${collapsed ? '»' : '«'}</button>
        <button
          type="button"
          class="btn-sidebar-close-mobile"
          id="btn-close-mobile-sidebar"
          aria-label="ปิดเมนู"
        >✕</button>
      </div>

      <nav class="core-nav-tabs sidebar-nav-container" aria-label="หมวดหมู่เมนู">
        ${groupsHtml}
      </nav>

      <div class="sidebar-footer">
        <div class="sidebar-footer-stat" title="จำนวนสัตว์เลี้ยงที่ครอบครอง">
          <span>🐾</span>
          <span class="sidebar-footer-label">${ownedCount} ตัว</span>
        </div>
        <div class="sidebar-footer-stat" title="ดาวผจญภัยสะสม">
          <span>⭐</span>
          <span class="sidebar-footer-label">${totalStars}/${(campaignManager.getAllStages().length || 10) * 3}</span>
        </div>
      </div>
    </aside>
  `;
}

function renderDesktopTopNavHtml(currentTab: NavTab): string {
  const save = saveManager.getData();
  const inv = save.inventory;
  const incubatorBadge = getIncubatorBadgeInfo(save.incubatorSlots);
  const skillSummary = skillBoardManager.getUnlockableNotificationSummary();
  const heroAlert = getHeroUpgradeAlertInfo();
  const craftableCount = getCraftableRecipeCount();
  const campaignNewStageCount = (save.unlockedStages || []).filter(
    stageId => !save.clearedStages?.[stageId]
  ).length;
  const unclaimedCodex = codexManager.countUnclaimedRewards(save);
  const dungeonUnlocked = dungeonManager.isDungeonModeUnlocked();
  const dungeonRunsLeft = dungeonManager.getTotalRemainingRuns();
  const hasBonusRift = Boolean(dungeonManager.getBonusRiftState());
  const towerUnlocked = towerManager.isUnlocked();
  const towerProg = towerManager.getProgress();
  const towerSettlement = towerManager.canClaimWeeklySettlement();
  const brNotif = bossRushManager.getNotificationSummary();
  const pvpUnlocked = pvpManager.isUnlocked(save);
  const pvpProg = pvpManager.ensureProgress();
  const pvpWeeklyChest = pvpUnlocked && pvpManager.canClaimWeeklyChest();
  const omniTotal = Object.values(inv.omniShards || {}).reduce((s, n) => s + (n || 0), 0);
  const totalBlueprints = Object.values(inv.blueprints || {}).reduce((s, n) => s + (n || 0), 0);
  const wandUnlocked = wandManager.isUnlocked();
  const shopNotif = shopManager.getNotificationSummary();
  const expNotif = expeditionManager.getNotificationSummary();
  const resNotif = researchManager.getNotificationSummary();
  const teamPresetCount = saveManager.getTeamPresets().length;

  const isAdventureActive =
    currentTab === 'campaign' ||
    currentTab === 'dungeon' ||
    currentTab === 'tower' ||
    currentTab === 'boss_rush' ||
    currentTab === 'pvp';
  const isPetsActive =
    currentTab === 'heroes' ||
    currentTab === 'skill_board' ||
    currentTab === 'presets' ||
    currentTab === 'incubator';
  const isWorkshopActive = isWorkshopNavTab(currentTab);
  const isExploreActive = currentTab === 'expedition' || currentTab === 'research';

  const adventureAlertCount =
    campaignNewStageCount +
    (dungeonUnlocked ? dungeonRunsLeft + (hasBonusRift ? 1 : 0) : 0) +
    (towerUnlocked && towerSettlement.canClaim ? 1 : 0) +
    (brNotif.isUnlocked ? brNotif.claimableCount + brNotif.remainingRuns : 0) +
    (pvpWeeklyChest ? 1 : 0);

  const heroAlertCount =
    heroAlert.starUpReadyCount > 0
      ? heroAlert.starUpReadyCount
      : heroAlert.levelUpReadyCount + (heroAlert.hasTeamEquipAlert ? 1 : 0);
  const incubatorAlertCount = incubatorBadge.readyCount + incubatorBadge.canStartCount;
  const petsAlertCount =
    heroAlertCount + incubatorAlertCount + (skillSummary.unlockableRowCount > 0 ? skillSummary.unlockableRowCount : 0);

  const exploreAlertCount =
    (expNotif.isUnlocked ? expNotif.readyCount : 0) +
    (resNotif.isUnlocked ? resNotif.readySlotCount + resNotif.claimableMilestoneCount : 0);

  const badgeHtml = (count: number, dotOnly = false) => {
    if (count > 0) {
      return `<span class="mmorpg-nav-badge">${count > 9 ? '9+' : count}</span>`;
    }
    if (dotOnly) {
      return `<span class="mmorpg-nav-dot"></span>`;
    }
    return '';
  };

  return `
    <nav class="mmorpg-top-nav-bar" id="mmorpg-top-nav-bar" aria-label="เมนูหลัก MMORPG">
      <button
        type="button"
        class="mmorpg-nav-btn${currentTab === 'town' ? ' active' : ''}"
        data-tab="town"
        title="กลับหน้าเมืองหลัก Sanctuary Town"
      >
        <span class="mmorpg-nav-ico">🏘️</span>
        <span class="mmorpg-nav-lbl">เมือง</span>
      </button>

      <div class="mmorpg-nav-dropdown-wrap" data-dd="adventure">
        <button
          type="button"
          class="mmorpg-nav-btn mmorpg-nav-dd-trigger${isAdventureActive ? ' active' : ''}"
          data-dd-trigger="adventure"
          aria-expanded="false"
          title="ด่านผจญภัย, ดันเจี้ยน, หอคอย, ล่าบอส และ PvP"
        >
          <span class="mmorpg-nav-ico">🗺️${badgeHtml(adventureAlertCount)}</span>
          <span class="mmorpg-nav-lbl">ผจญภัย ▾</span>
        </button>
        <div class="mmorpg-nav-popover" data-dd-menu="adventure" hidden>
          <button type="button" class="mmorpg-dd-item${currentTab === 'campaign' ? ' active' : ''}" data-tab="campaign">
            <span class="mdd-ico">🗺️</span>
            <span class="mdd-text">ด่านผจญภัย</span>
            ${campaignNewStageCount > 0 ? `<span class="mdd-pill is-alert">${campaignNewStageCount} ใหม่</span>` : ''}
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'dungeon' ? ' active' : ''}" data-tab="dungeon">
            <span class="mdd-ico">🌀</span>
            <span class="mdd-text">ดันเจี้ยน</span>
            <span class="mdd-pill${dungeonUnlocked && dungeonRunsLeft > 0 ? ' is-alert' : ''}">${dungeonUnlocked ? `${dungeonRunsLeft} รอบ` : '🔒 1-5'}</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'tower' ? ' active' : ''}" data-tab="tower">
            <span class="mdd-ico">🗼</span>
            <span class="mdd-text">หอคอยท้าทาย</span>
            <span class="mdd-pill${towerUnlocked && towerSettlement.canClaim ? ' is-alert' : ''}">${towerUnlocked ? (towerSettlement.canClaim ? '🎁 รางวัล' : `ชั้น ${Math.min(100, towerProg.currentFloor)}`) : '🔒 2-5'}</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'boss_rush' ? ' active' : ''}" data-tab="boss_rush">
            <span class="mdd-ico">👹</span>
            <span class="mdd-text">ล่าบอส</span>
            <span class="mdd-pill${brNotif.isUnlocked && brNotif.hasAlert ? ' is-alert' : ''}">${brNotif.isUnlocked ? `${brNotif.remainingRuns} รอบ` : '🔒 4-10'}</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'pvp' ? ' active' : ''}" data-tab="pvp">
            <span class="mdd-ico">⚔️</span>
            <span class="mdd-text">ลานประลอง PvP</span>
            <span class="mdd-pill${pvpWeeklyChest ? ' is-alert' : ''}">${pvpUnlocked ? (pvpWeeklyChest ? '🎁 หีบ' : `${pvpProg.ticketsLeft} 🎟️`) : '🔒 2-3'}</span>
          </button>
        </div>
      </div>

      <div class="mmorpg-nav-dropdown-wrap" data-dd="pets">
        <button
          type="button"
          class="mmorpg-nav-btn mmorpg-nav-dd-trigger${isPetsActive ? ' active' : ''}"
          data-dd-trigger="pets"
          aria-expanded="false"
          title="คลังสัตว์เลี้ยง, กระดานสกิล, จัดการพรีเซ็ต และตู้ฟักไข่"
        >
          <span class="mmorpg-nav-ico">🐾${badgeHtml(petsAlertCount, heroAlert.hasAlert || Boolean(incubatorBadge.isReady))}</span>
          <span class="mmorpg-nav-lbl">สัตว์เลี้ยง ▾</span>
        </button>
        <div class="mmorpg-nav-popover" data-dd-menu="pets" hidden>
          <button type="button" class="mmorpg-dd-item${currentTab === 'heroes' ? ' active' : ''}" data-tab="heroes">
            <span class="mdd-ico">🐾</span>
            <span class="mdd-text">คลังสัตว์เลี้ยง</span>
            <span class="mdd-pill${heroAlert.hasAlert ? ' is-alert' : ''}">${Object.keys(save.ownedHeroes || {}).length} ตัว</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'skill_board' ? ' active' : ''}" data-tab="skill_board">
            <span class="mdd-ico">📜</span>
            <span class="mdd-text">กระดานสกิล</span>
            ${skillSummary.unlockableRowCount > 0 ? `<span class="mdd-pill is-alert">+${skillSummary.unlockableRowCount}</span>` : ''}
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'presets' ? ' active' : ''}" data-tab="presets">
            <span class="mdd-ico">🗂️</span>
            <span class="mdd-text">จัดการพรีเซ็ต</span>
            <span class="mdd-pill">${teamPresetCount} ทีม</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'incubator' ? ' active' : ''}" data-tab="incubator">
            <span class="mdd-ico">🥚</span>
            <span class="mdd-text">ตู้ฟักไข่</span>
            ${incubatorBadge.isReady ? `<span class="mdd-pill is-alert">พร้อมฟัก!</span>` : incubatorAlertCount > 0 ? `<span class="mdd-pill">${incubatorAlertCount}</span>` : ''}
          </button>
        </div>
      </div>

      <div class="mmorpg-nav-dropdown-wrap" data-dd="workshop">
        <button
          type="button"
          class="mmorpg-nav-btn mmorpg-nav-dd-trigger${isWorkshopActive ? ' active' : ''}"
          data-dd-trigger="workshop"
          aria-expanded="false"
          title="หลอมสร้าง, ตีบวก, โอนย้าย, สลักมนตรา, ย่อยสลาย และไม้กายสิทธิ์"
        >
          <span class="mmorpg-nav-ico">⚒️${badgeHtml(craftableCount)}</span>
          <span class="mmorpg-nav-lbl">เวิร์กช็อป ▾</span>
        </button>
        <div class="mmorpg-nav-popover" data-dd-menu="workshop" hidden>
          <button type="button" class="mmorpg-dd-item${currentTab === 'workshop_craft' ? ' active' : ''}" data-tab="workshop_craft">
            <span class="mdd-ico">🔨</span>
            <span class="mdd-text">หลอมสร้าง</span>
            <span class="mdd-pill${craftableCount > 0 ? ' is-alert' : ''}">${totalBlueprints} ใบ</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'workshop_enhance' ? ' active' : ''}" data-tab="workshop_enhance">
            <span class="mdd-ico">✨</span>
            <span class="mdd-text">ตีบวกเสริมพลัง</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'workshop_transfer' ? ' active' : ''}" data-tab="workshop_transfer">
            <span class="mdd-ico">🔄</span>
            <span class="mdd-text">โอนย้ายตีบวก</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'workshop_enchant' ? ' active' : ''}" data-tab="workshop_enchant">
            <span class="mdd-ico">🔮</span>
            <span class="mdd-text">สลักมนตรา</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'workshop_salvage' ? ' active' : ''}" data-tab="workshop_salvage">
            <span class="mdd-ico">♻️</span>
            <span class="mdd-text">ย่อยสลาย</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'workshop_wand' ? ' active' : ''}" data-tab="workshop_wand">
            <span class="mdd-ico">🪄</span>
            <span class="mdd-text">ไม้กายสิทธิ์</span>
            ${!wandUnlocked ? `<span class="mdd-pill">🔒 1-5</span>` : ''}
          </button>
        </div>
      </div>

      <div class="mmorpg-nav-dropdown-wrap" data-dd="explore">
        <button
          type="button"
          class="mmorpg-nav-btn mmorpg-nav-dd-trigger${isExploreActive ? ' active' : ''}"
          data-dd-trigger="explore"
          aria-expanded="false"
          title="ศูนย์สำรวจและห้องวิจัย"
        >
          <span class="mmorpg-nav-ico">🧭${badgeHtml(exploreAlertCount, expNotif.isUnlocked && expNotif.idleSlotCount > 0)}</span>
          <span class="mmorpg-nav-lbl">สำรวจ ▾</span>
        </button>
        <div class="mmorpg-nav-popover" data-dd-menu="explore" hidden>
          <button type="button" class="mmorpg-dd-item${currentTab === 'expedition' ? ' active' : ''}" data-tab="expedition">
            <span class="mdd-ico">🧭</span>
            <span class="mdd-text">ศูนย์สำรวจ</span>
            <span class="mdd-pill${expNotif.isUnlocked && expNotif.readyCount > 0 ? ' is-alert' : ''}">${expNotif.isUnlocked ? (expNotif.readyCount > 0 ? `🎁 ${expNotif.readyCount}` : 'เปิดแล้ว') : '🔒 2-5'}</span>
          </button>
          <button type="button" class="mmorpg-dd-item${currentTab === 'research' ? ' active' : ''}" data-tab="research">
            <span class="mdd-ico">🔬</span>
            <span class="mdd-text">ห้องวิจัย</span>
            <span class="mdd-pill${resNotif.isUnlocked && resNotif.hasAlert ? ' is-alert' : ''}">${resNotif.isUnlocked ? (resNotif.hasAlert ? '✨ พร้อม' : 'เปิดแล้ว') : '🔒 3-5'}</span>
          </button>
        </div>
      </div>

      <button
        type="button"
        class="mmorpg-nav-btn${currentTab === 'inventory' ? ' active' : ''}"
        data-tab="inventory"
        title="คลังเก็บของ"
      >
        <span class="mmorpg-nav-ico">🎒${badgeHtml(omniTotal, omniTotal > 0)}</span>
        <span class="mmorpg-nav-lbl">คลัง</span>
      </button>

      <button
        type="button"
        class="mmorpg-nav-btn${currentTab === 'shop' ? ' active' : ''}"
        data-tab="shop"
        title="${shopNotif.reason}"
      >
        <span class="mmorpg-nav-ico">🏪${badgeHtml(shopNotif.alertCount, shopNotif.hasAlert)}</span>
        <span class="mmorpg-nav-lbl">ร้านค้า</span>
      </button>

      <button
        type="button"
        class="mmorpg-nav-btn${currentTab === 'codex' ? ' active' : ''}"
        data-tab="codex"
        title="สมุดสะสมสัตว์โลก (Codex)"
      >
        <span class="mmorpg-nav-ico">📖${badgeHtml(unclaimedCodex)}</span>
        <span class="mmorpg-nav-lbl">สมุด</span>
      </button>
    </nav>
  `;
}

export function renderHeaderHtml(currentTab: NavTab, previousTab?: NavTab | null): string {
  const save = saveManager.getData();
  const inv = save.inventory;
  const totalStars = saveManager.getTotalStars();
  const currentAccount = authManager.getCurrentAccount();
  const isEmailBound = currentAccount?.type === 'email';
  const questNotif = questManager.getNotificationSummary();
  const sideQuestClaimable = sideQuestManager.getTotalClaimableCount();
  const totalQuestAlerts = questNotif.totalClaimable + sideQuestClaimable;
  const questAlertLabel =
    totalQuestAlerts > 9 ? '9+' : String(totalQuestAlerts);
  const backInfo = previousTab && previousTab !== currentTab ? NAV_TAB_BACK_LABELS[previousTab] : null;
  const idleSnap = idleManager.getSnapshot();

  return `
    <header class="core-header" data-current-tab="${currentTab}">
      <div class="header-main-row">
        <div class="header-left-cluster">
          <button
            type="button"
            class="btn-mobile-menu-toggle"
            id="btn-mobile-menu-toggle"
            title="เปิดเมนูหลัก"
            aria-label="เปิดเมนูหลัก"
          >☰</button>
          ${backInfo ? `
            <button
              type="button"
              class="btn-header-nav-back"
              id="btn-header-nav-back"
              title="ย้อนกลับไปยังหน้า ${backInfo.label}"
              aria-label="ย้อนกลับไปยังหน้า ${backInfo.label}"
            >
              <span class="hnb-arrow" aria-hidden="true">←</span>
              <span class="hnb-label">${backInfo.label}</span>
            </button>
          ` : ''}
          ${(() => {
            const pLv = save.playerLevel || 1;
            const pExp = save.playerExp || 0;
            const pReq = getPlayerExpRequiredForLevel(pLv);
            const pExpPct = pLv >= MAX_PLAYER_LEVEL ? 100 : Math.min(100, Math.round((pExp / Math.max(1, pReq)) * 100));
            const rank = getSummonerRankInfo(pLv);
            const activeTitle = playerProfileManager.getEquippedTitle(save);
            const profileAlerts = playerProfileManager.getClaimableAlertCount(save);
            const titleTooltip = activeTitle ? ` • ฉายา: ${activeTitle.name}` : '';
            return `
          <div class="player-profile-block is-clickable" id="btn-open-player-profile" title="โปรไฟล์ผู้อัญเชิญ (LV, โบนัส และคลังฉายา)${titleTooltip}">
            <div class="player-avatar">${rank.icon}</div>
            <div class="player-info">
              <div class="player-name-row">
                <span class="player-name">${save.playerName}</span>
                <span class="player-level-badge">Lv.${pLv}</span>
                <span class="header-profile-alert-dot" id="header-profile-alert-dot" style="display:${profileAlerts > 0 ? 'inline-flex' : 'none'}">${profileAlerts}</span>
                ${!isEmailBound ? `
                <button
                  type="button"
                  class="header-account-badge header-desktop-only is-guest"
                  id="btn-header-account-auth"
                  title="บัญชี Guest • คลิกเพื่อผูกอีเมลรับ +100 คริสตัลฟรี!"
                >
                  🔗 ผูกอีเมล
                </button>` : ''}
              </div>
              <div class="player-exp-bar-wrap" title="${pLv >= MAX_PLAYER_LEVEL ? 'MAX LEVEL' : `EXP: ${pExp.toLocaleString()}/${pReq.toLocaleString()} (${pExpPct}%)`}">
                <div class="player-exp-bar-fill" style="width: ${pExpPct}%;"></div>
              </div>
            </div>
          </div>
            `;
          })()}
        </div>

        ${renderDesktopTopNavHtml(currentTab)}

        <div class="currencies-cluster">
          <button
            type="button"
            class="header-idle-camp-btn header-desktop-only${idleSnap.isUnlocked && idleSnap.canClaim ? ' is-ready' : ''}${idleSnap.isFull ? ' is-capped' : ''}"
            id="btn-header-idle-camp"
            title="${idleSnap.isUnlocked ? `แคมป์ฝึกฝน Idle — สะสมแล้ว ${idleSnap.pendingGold.toLocaleString()} ทอง · ${idleSnap.pendingExp.toLocaleString()} EXP` : 'แคมป์ฝึกฝน Idle (ปลดล็อกเมื่อผ่านด่าน 1-3)'}"
          >
            <span class="hic-ico">🏕️</span>
            <span class="hic-text">
              <span class="hic-title">แคมป์ Idle</span>
              <span class="hic-val" id="header-idle-camp-val">${idleSnap.isUnlocked ? `+${idleSnap.pendingGold.toLocaleString()}` : '🔒 1-3'}</span>
            </span>
            <span class="hic-max-badge" id="header-idle-camp-max" style="display:${idleSnap.isUnlocked && idleSnap.isFull ? 'inline-flex' : 'none'}">MAX</span>
          </button>
          <div class="currency-pill gold is-always-visible" title="เหรียญทอง (ใช้พัฒนาฮีโร่และปลดล็อกสกิล)">
            <span class="curr-icon">${renderResourceIconHtml('gold', '🪙')}</span>
            <span class="curr-val" id="header-gold">${inv.gold.toLocaleString()}</span>
          </div>
          <div class="currency-pill crystals is-always-visible" title="คริสตัลสมดุล (พรีเมียม)">
            <span class="curr-icon">${renderResourceIconHtml('crystals', '💎')}</span>
            <span class="curr-val" id="header-crystals">${inv.crystals.toLocaleString()}</span>
          </div>
        </div>

        <div class="header-actions">
          ${(() => {
            const audioS = audioManager.getSettings();
            return `
          <button
            type="button"
            class="btn-header-icon-slim audio-mute-toggle-btn ${audioS.isMuted ? 'is-muted' : ''}"
            id="btn-header-mute-toggle"
            title="${audioS.isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}"
            aria-label="${audioS.isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}"
          >
            <span class="audio-mute-icon">${audioS.isMuted ? '🔇' : '🔊'}</span>
          </button>`;
          })()}

          <button
            type="button"
            class="btn-header-icon-slim header-desktop-only"
            id="btn-header-power-saver"
            title="โหมดพักหน้าจอประหยัดพลังงาน (เกมยังฟาร์มต่อในพื้นหลัง)"
            aria-label="โหมดพักหน้าจอประหยัดพลังงาน"
          >
            <span>🌙</span>
          </button>

          <button
            type="button"
            class="btn-header-icon-slim header-desktop-only"
            id="btn-header-fullscreen"
            title="สลับโหมดเต็มหน้าจอ (Fullscreen)"
            aria-label="สลับโหมดเต็มหน้าจอ"
          >
            <span>⛶</span>
          </button>

          <button
            type="button"
            class="btn-header-quests-shortcut btn-header-notice-shortcut${getUnclaimedGiftsCount() > 0 ? ' has-gift-alert' : getUnreadAnnouncementCount() > 0 ? ' has-alert' : ''}"
            id="btn-header-notice-board"
            title="${
              getUnclaimedGiftsCount() > 0
                ? `บอร์ดประกาศ & กล่องของขวัญ: มีของขวัญชดเชยรอรับ ${getUnclaimedGiftsCount()} รายการ!`
                : getUnreadAnnouncementCount() > 0
                ? `บอร์ดประกาศ: มีข่าวสารใหม่ ${getUnreadAnnouncementCount()} รายการ`
                : 'บอร์ดประกาศข่าวสาร กิจกรรม และกล่องของขวัญชดเชย'
            }"
            aria-label="บอร์ดประกาศและกล่องของขวัญชดเชย"
          >
            <span class="header-quests-icon" aria-hidden="true">${getUnclaimedGiftsCount() > 0 ? '🎁' : '📢'}</span>
            ${
              getUnclaimedGiftsCount() + getUnreadAnnouncementCount() > 0
                ? `<span class="header-quests-badge${getUnclaimedGiftsCount() > 0 ? ' is-gift' : ''}" id="header-notice-badge" aria-hidden="true">${
                    getUnclaimedGiftsCount() + getUnreadAnnouncementCount() > 9
                      ? '9+'
                      : getUnclaimedGiftsCount() + getUnreadAnnouncementCount()
                  }</span>`
                : ''
            }
          </button>

          <button
            type="button"
            class="btn-header-quests-shortcut${currentTab === 'quests' ? ' active' : ''}${totalQuestAlerts > 0 ? ' has-alert' : ''}"
            id="btn-header-quests"
            title="${questNotif.isUnlocked ? (totalQuestAlerts > 0 ? `ภารกิจ & เควสย่อย: มี ${totalQuestAlerts} รางวัลพร้อมรับ!` : 'ภารกิจรายวัน, รายสัปดาห์ และเควสย่อยประจำบท') : (sideQuestClaimable > 0 ? `เควสย่อยประจำบท: มี ${sideQuestClaimable} รางวัลพร้อมรับ!` : 'ภารกิจ & เควสย่อยประจำบท')}"
            aria-label="ภารกิจและเควสย่อยประจำบท"
            aria-current="${currentTab === 'quests' ? 'page' : 'false'}"
          >
            <span class="header-quests-icon" aria-hidden="true">📋</span>
            ${totalQuestAlerts > 0 ? `<span class="header-quests-badge" aria-hidden="true">${questAlertLabel}</span>` : ''}
          </button>

          <div class="header-mobile-more-wrap header-more-wrap">
            <button
              type="button"
              class="btn-header-more-toggle"
              id="btn-header-more-toggle"
              aria-expanded="false"
              aria-controls="header-more-popover"
              title="ดูทรัพยากรและเมนูเพิ่มเติม"
            >
              <span aria-hidden="true">⋯</span>
              <span class="more-toggle-label">เมนู</span>
            </button>
            <div class="header-more-popover" id="header-more-popover" hidden>
              <div class="header-more-section-title">🎒 ทรัพยากรอื่นๆ</div>
              <div class="header-more-resources-grid">
                <div class="more-res-item"><span>${renderResourceIconHtml('warmth', '🔥')} อบอุ่น</span><strong id="header-more-warmth">${inv.warmth.toLocaleString()}</strong></div>
                <div class="more-res-item"><span>🥚 ไข่</span><strong id="header-more-eggs">${inv.normalEggs} / 🟡${inv.goldEggs}</strong></div>
                <div class="more-res-item"><span>⭐ ดาว</span><strong id="header-more-stars">${totalStars}/${(campaignManager.getAllStages().length || 10) * 3}</strong></div>
              </div>
              <div class="header-more-section-title">⚙️ ตั้งค่า & เมนู</div>
              <div class="header-more-actions-grid">
                <button
                  type="button"
                  class="btn btn-xs ${isEmailBound ? 'btn-outline-secondary' : 'btn-gold'} btn-header-more-auth"
                  title="${isEmailBound ? `ผูกอีเมลแล้ว (${currentAccount?.email}) • คลิกเพื่อสลับบัญชี` : 'จัดการบัญชี / ผูกอีเมลรับ +100💎'}"
                >
                  ${isEmailBound ? '📧 จัดการบัญชี' : '🔗 ผูกอีเมล (+100💎)'}
                </button>
                <button type="button" class="btn btn-xs btn-outline-secondary btn-header-more-audio-settings">
                  🎵 ตั้งค่าเสียง
                </button>
                <button type="button" class="btn btn-xs btn-outline-secondary btn-header-more-graphics-settings">
                  🖥️ ตั้งค่ากราฟิก
                </button>
                <button type="button" class="btn btn-xs btn-outline-secondary btn-header-more-power-saver" title="โหมดพักหน้าจอประหยัดพลังงาน (เกมยังฟาร์มต่อในพื้นหลัง)">
                  🌙 พักหน้าจอ
                </button>
                <button
                  type="button"
                  class="btn btn-xs btn-outline-secondary btn-header-more-guide"
                  data-current-tab="${currentTab}"
                >
                  ❓ คู่มือระบบ
                </button>
                ${
                  isTabUnlockedForTutorial(currentTab)
                    ? `<button
                  type="button"
                  class="btn btn-xs btn-outline-secondary btn-header-more-tour"
                  data-current-tab="${currentTab}"
                  title="เปิดบทสอนชี้ปุ่มแบบทีละขั้น (Interactive Tour)"
                >
                  🎓 สอนเล่น
                </button>`
                    : ''
                }
                <button type="button" class="btn btn-xs btn-outline-secondary btn-header-more-prologue">
                  📖 เนื้อเรื่อง
                </button>
                <button type="button" class="btn btn-xs btn-outline-secondary btn-header-more-title">
                  🏠 หน้าแรก
                </button>
                <button type="button" class="btn btn-xs btn-outline-danger btn-header-more-reset">
                  ⚠️ รีเซ็ตเซฟ
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  `;
}

function renderMobileNavAlertHtml(count: number, showDot: boolean): string {
  if (!showDot && count <= 0) return '';
  if (count > 0) {
    const label = count > 9 ? '9+' : String(count);
    return `<span class="mobile-nav-badge" aria-hidden="true">${label}</span>`;
  }
  return '<span class="mobile-nav-dot" aria-hidden="true"></span>';
}

export function renderMobileBottomNavHtml(currentTab: NavTab): string {
  const save = saveManager.getData();
  const inv = save.inventory;
  const incubatorBadge = getIncubatorBadgeInfo(save.incubatorSlots);
  const skillBoardBadge = getSkillBoardBadgeInfo();
  const skillSummary = skillBoardManager.getUnlockableNotificationSummary();
  const heroAlert = getHeroUpgradeAlertInfo();
  const craftableCount = getCraftableRecipeCount();
  const campaignNewStageCount = (save.unlockedStages || []).filter(
    stageId => !save.clearedStages?.[stageId]
  ).length;
  const unclaimedCodex = codexManager.countUnclaimedRewards(save);
  const dungeonRunsLeft = dungeonManager.getTotalRemainingRuns();
  const hasBonusRift = Boolean(dungeonManager.getBonusRiftState());
  const towerUnlocked = towerManager.isUnlocked();
  const towerProg = towerManager.getProgress();
  const towerSettlement = towerManager.canClaimWeeklySettlement();
  const omniTotal = Object.values(inv.omniShards || {}).reduce((s, n) => s + (n || 0), 0);
  const accessoryCount = Object.keys(inv.accessories || {}).length;
  const equippedWand = wandManager.getEquippedWand(save);
  const wandUnlocked = wandManager.isUnlocked();
  const totalBlueprints = Object.values(inv.blueprints || {}).reduce((s, n) => s + (n || 0), 0);
  const isWorkshopTabActive = isWorkshopNavTab(currentTab);
  const isAdventureTabActive =
    currentTab === 'town' || currentTab === 'campaign' || currentTab === 'dungeon' || currentTab === 'tower' || currentTab === 'boss_rush' || currentTab === 'pvp';
  const isPetsTabActive =
    currentTab === 'heroes' ||
    currentTab === 'presets' ||
    currentTab === 'incubator' ||
    currentTab === 'expedition' ||
    currentTab === 'research';
  const teamPresetCount = saveManager.getTeamPresets().length;

  const brNotif = bossRushManager.getNotificationSummary();
  const adventureAlertCount =
    campaignNewStageCount +
    dungeonRunsLeft +
    (hasBonusRift ? 1 : 0) +
    (towerUnlocked && towerSettlement.canClaim ? 1 : 0) +
    (brNotif.isUnlocked ? brNotif.claimableCount + brNotif.remainingRuns : 0);
  const shopNotif = shopManager.getNotificationSummary();
  const incubatorAlertCount = incubatorBadge.readyCount + incubatorBadge.canStartCount;
  const heroAlertCount = heroAlert.starUpReadyCount > 0
    ? heroAlert.starUpReadyCount
    : heroAlert.levelUpReadyCount + (heroAlert.hasTeamEquipAlert ? 1 : 0);
  const expNotif = expeditionManager.getNotificationSummary();
  const resNotif = researchManager.getNotificationSummary();
  const expeditionAlertCount = expNotif.isUnlocked ? expNotif.readyCount : 0;
  const researchAlertCount = resNotif.isUnlocked
    ? resNotif.readySlotCount + resNotif.claimableMilestoneCount
    : 0;
  const petsAlertCount =
    heroAlertCount + incubatorAlertCount + expeditionAlertCount + researchAlertCount;
  const petsHasAlert =
    heroAlert.hasAlert ||
    Boolean(incubatorBadge.isReady) ||
    (expNotif.isUnlocked && (expNotif.readyCount > 0 || expNotif.idleSlotCount > 0)) ||
    resNotif.hasAlert;
  const ownedPetCount = Object.keys(save.ownedHeroes || {}).length;

  return `
    <nav class="mobile-bottom-nav" id="mobile-bottom-nav" aria-label="เมนูลัดสำหรับสมาร์ทโฟน">
      <div class="mobile-bottom-nav-craft-wrap mobile-bottom-nav-adventure-wrap">
        <div
          class="mobile-craft-submenu-popover is-left-anchored"
          id="mobile-adventure-submenu-popover"
          role="menu"
          aria-label="เมนูลัดผจญภัยและดันเจี้ยน"
          hidden
        >
          <div class="mobile-craft-submenu-header">🗺️ โหมดการผจญภัย</div>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'town' ? ' active' : ''}"
            data-tab="town"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🏘️</span>
              <span class="mobile-craft-submenu-label">เมืองหลัก</span>
            </span>
            <span class="mobile-craft-submenu-meta">แผนที่</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'campaign' ? ' active' : ''}"
            data-tab="campaign"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🗺️</span>
              <span class="mobile-craft-submenu-label">ผจญภัย</span>
            </span>
            <span class="mobile-craft-submenu-meta${campaignNewStageCount > 0 ? ' is-ready' : ''}">${campaignNewStageCount > 0 ? `✨ ${campaignNewStageCount} ด่าน` : 'เนื้อเรื่อง'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'dungeon' ? ' active' : ''}"
            data-tab="dungeon"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🌀</span>
              <span class="mobile-craft-submenu-label">ดันเจี้ยน</span>
            </span>
            <span class="mobile-craft-submenu-meta${dungeonRunsLeft > 0 || hasBonusRift ? ' is-ready' : ''}">${hasBonusRift ? '🌟 รอยแยก!' : dungeonRunsLeft > 0 ? `${dungeonRunsLeft} รอบ` : 'ครบแล้ว'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'tower' ? ' active' : ''}"
            data-tab="tower"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🗼</span>
              <span class="mobile-craft-submenu-label">หอคอยท้าทาย</span>
            </span>
            <span class="mobile-craft-submenu-meta${towerUnlocked && towerSettlement.canClaim ? ' is-ready' : ''}">${!towerUnlocked ? '🔒 2-5' : towerSettlement.canClaim ? '🎁 สรุปผล!' : `ชั้น ${Math.min(100, towerProg.currentFloor)}`}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'boss_rush' ? ' active' : ''}"
            data-tab="boss_rush"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🔥</span>
              <span class="mobile-craft-submenu-label">ล่าบอส (Boss Rush)</span>
            </span>
            <span class="mobile-craft-submenu-meta${brNotif.hasAlert ? ' is-ready' : ''}">${brNotif.badgeText}</span>
          </button>
        </div>
        <button
          type="button"
          class="mobile-bottom-nav-btn mobile-nav-craft-btn${isAdventureTabActive ? ' active' : ''}"
          id="btn-mobile-bottom-adventure"
          title="${adventureAlertCount > 0 ? `ผจญภัย (${campaignNewStageCount} ด่านใหม่) / ดันเจี้ยน (${dungeonRunsLeft} รอบคงเหลือ)` : 'ผจญภัย / ดันเจี้ยน'}"
          aria-haspopup="menu"
          aria-expanded="false"
          aria-controls="mobile-adventure-submenu-popover"
          aria-current="${isAdventureTabActive ? 'page' : 'false'}"
        >
          <span class="mobile-nav-icon" aria-hidden="true">
            🗺️${renderMobileNavAlertHtml(adventureAlertCount, adventureAlertCount > 0)}
          </span>
          <span class="mobile-nav-label">ผจญภัย <span class="mobile-craft-caret" aria-hidden="true">▴</span></span>
        </button>
      </div>
      <div class="mobile-bottom-nav-craft-wrap mobile-bottom-nav-pets-wrap">
        <div
          class="mobile-craft-submenu-popover is-left-anchored"
          id="mobile-pets-submenu-popover"
          role="menu"
          aria-label="เมนูลัดสัตว์เลี้ยง ตู้ฟักไข่ และศูนย์สำรวจ"
          hidden
        >
          <div class="mobile-craft-submenu-header">🐾 จัดการสัตว์เลี้ยง</div>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'heroes' ? ' active' : ''}"
            data-tab="heroes"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🐾</span>
              <span class="mobile-craft-submenu-label">สัตว์เลี้ยง</span>
            </span>
            <span class="mobile-craft-submenu-meta${heroAlert.hasAlert ? ' is-ready' : ''}">${heroAlert.starUpReadyCount > 0 ? `⭐ อัปดาว ${heroAlert.starUpReadyCount}` : heroAlert.levelUpReadyCount > 0 ? `⬆️ อัปเวล ${heroAlert.levelUpReadyCount}` : `${ownedPetCount} ตัว`}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'presets' ? ' active' : ''}"
            data-tab="presets"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🗂️</span>
              <span class="mobile-craft-submenu-label">พรีเซ็ต</span>
            </span>
            <span class="mobile-craft-submenu-meta">${teamPresetCount > 0 ? `${teamPresetCount} ทีม` : 'จัดการทีม'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'incubator' ? ' active' : ''}"
            data-tab="incubator"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🥚</span>
              <span class="mobile-craft-submenu-label">ฟักไข่</span>
            </span>
            <span class="mobile-craft-submenu-meta${incubatorBadge.isReady ? ' is-ready' : ''}">${incubatorBadge.readyCount > 0 ? `✨ พร้อมเปิด ${incubatorBadge.readyCount}` : incubatorBadge.canStartCount > 0 ? `🥚 ว่าง ${incubatorBadge.canStartCount}` : 'ตู้ฟักไข่'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'expedition' ? ' active' : ''}"
            data-tab="expedition"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🧭</span>
              <span class="mobile-craft-submenu-label">ศูนย์สำรวจ</span>
            </span>
            <span class="mobile-craft-submenu-meta${expNotif.isUnlocked && (expNotif.readyCount > 0 || expNotif.idleSlotCount > 0) ? ' is-ready' : ''}">${!expNotif.isUnlocked ? '🔒 1-6' : expNotif.readyCount > 0 ? `🎁 รับ ${expNotif.readyCount}` : expNotif.idleSlotCount > 0 ? `ว่าง ${expNotif.idleSlotCount} ทีม` : 'กำลังสำรวจ'}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'research' ? ' active' : ''}"
            data-tab="research"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🔬</span>
              <span class="mobile-craft-submenu-label">ห้องวิจัย</span>
            </span>
            <span class="mobile-craft-submenu-meta${resNotif.hasAlert ? ' is-ready' : ''}">${resNotif.badgeText}</span>
          </button>
        </div>
        <button
          type="button"
          class="mobile-bottom-nav-btn mobile-nav-craft-btn${isPetsTabActive ? ' active' : ''}"
          id="btn-mobile-bottom-pets"
          title="สัตว์เลี้ยง / พรีเซ็ต / ฟักไข่ / ศูนย์สำรวจ"
          aria-haspopup="menu"
          aria-expanded="false"
          aria-controls="mobile-pets-submenu-popover"
          aria-current="${isPetsTabActive ? 'page' : 'false'}"
        >
          <span class="mobile-nav-icon" aria-hidden="true">
            🐾${renderMobileNavAlertHtml(petsAlertCount, petsHasAlert)}
          </span>
          <span class="mobile-nav-label">สัตว์เลี้ยง <span class="mobile-craft-caret" aria-hidden="true">▴</span></span>
        </button>
      </div>
      <button
        type="button"
        class="mobile-bottom-nav-btn${currentTab === 'skill_board' ? ' active' : ''}"
        data-tab="skill_board"
        title="${skillBoardBadge.title}"
        aria-current="${currentTab === 'skill_board' ? 'page' : 'false'}"
      >
        <span class="mobile-nav-icon" aria-hidden="true">
          📜${renderMobileNavAlertHtml(skillSummary.totalUnlockableCount, skillBoardBadge.isReady)}
        </span>
        <span class="mobile-nav-label">สกิล</span>
      </button>
      <div class="mobile-bottom-nav-craft-wrap mobile-bottom-nav-workshop-wrap">
        <div
          class="mobile-craft-submenu-popover"
          id="mobile-craft-submenu-popover"
          role="menu"
          aria-label="เมนูลัดโต๊ะคราฟท์และเวิร์กช็อป"
          hidden
        >
          <div class="mobile-craft-submenu-header">⚒️ เวิร์กช็อปอุปกรณ์</div>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'workshop_craft' ? ' active' : ''}"
            data-tab="workshop_craft"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">📜</span>
              <span class="mobile-craft-submenu-label">หลอมสร้าง</span>
            </span>
            <span class="mobile-craft-submenu-meta${craftableCount > 0 ? ' is-ready' : ''}">${craftableCount > 0 ? `✨ ${craftableCount}` : `${totalBlueprints} ใบ`}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'workshop_enhance' ? ' active' : ''}"
            data-tab="workshop_enhance"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🔨</span>
              <span class="mobile-craft-submenu-label">ตีบวก</span>
            </span>
            <span class="mobile-craft-submenu-meta">💎 ${inv.enhanceStones || 0}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'workshop_transfer' ? ' active' : ''}"
            data-tab="workshop_transfer"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🔄</span>
              <span class="mobile-craft-submenu-label">โอนตีบวก</span>
            </span>
            <span class="mobile-craft-submenu-meta">🔮 ${inv.enhanceTransferStones || 0}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'workshop_enchant' ? ' active' : ''}"
            data-tab="workshop_enchant"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">✨</span>
              <span class="mobile-craft-submenu-label">สลักมนตรา</span>
            </span>
            <span class="mobile-craft-submenu-meta">🔮 ${inv.arcaneDust || 0}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'workshop_salvage' ? ' active' : ''}"
            data-tab="workshop_salvage"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">♻️</span>
              <span class="mobile-craft-submenu-label">ย่อยสลาย</span>
            </span>
            <span class="mobile-craft-submenu-meta">${accessoryCount} ชิ้น</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="mobile-craft-submenu-item${currentTab === 'workshop_wand' ? ' active' : ''}"
            data-tab="workshop_wand"
          >
            <span class="mobile-craft-submenu-main">
              <span class="mobile-craft-submenu-icon" aria-hidden="true">🪄</span>
              <span class="mobile-craft-submenu-label">ไม้กายสิทธิ์</span>
            </span>
            <span class="mobile-craft-submenu-meta${equippedWand ? ' is-ready' : ''}">${equippedWand ? `Lv.${equippedWand.level}` : wandUnlocked ? 'พร้อม' : '🔒 2-3'}</span>
          </button>
        </div>
        <button
          type="button"
          class="mobile-bottom-nav-btn mobile-nav-craft-btn${isWorkshopTabActive ? ' active' : ''}"
          id="btn-mobile-bottom-craft"
          title="${craftableCount > 0 ? `มีใบคราฟท์พร้อมหลอมสร้างได้ ${craftableCount} สูตร! (กดเพื่อเปิดเมนูลัดคราฟท์ / ตีบวก / สลักมนตรา / ย่อยสลาย / ไม้กายสิทธิ์)` : 'โต๊ะคราฟท์ (หลอมสร้าง / ตีบวก / สลักมนตรา / ย่อยสลาย / ไม้กายสิทธิ์)'}"
          aria-haspopup="menu"
          aria-expanded="false"
          aria-controls="mobile-craft-submenu-popover"
          aria-current="${isWorkshopTabActive ? 'page' : 'false'}"
        >
          <span class="mobile-nav-icon" aria-hidden="true">
            ⚒️${renderMobileNavAlertHtml(craftableCount, craftableCount > 0)}
          </span>
          <span class="mobile-nav-label">คราฟท์ <span class="mobile-craft-caret" aria-hidden="true">▴</span></span>
        </button>
      </div>
      <button
        type="button"
        class="mobile-bottom-nav-btn${currentTab === 'inventory' ? ' active' : ''}"
        data-tab="inventory"
        title="${omniTotal > 0 ? `คลังเก็บของ (มีเศษวิญญาณบริสุทธิ์เลือกตัวได้ ${omniTotal} ชิ้น)` : 'คลังเก็บของ'}"
        aria-current="${currentTab === 'inventory' ? 'page' : 'false'}"
      >
        <span class="mobile-nav-icon" aria-hidden="true">
          🎒${renderMobileNavAlertHtml(omniTotal, omniTotal > 0)}
        </span>
        <span class="mobile-nav-label">คลัง</span>
      </button>
      <button
        type="button"
        class="mobile-bottom-nav-btn${currentTab === 'shop' ? ' active' : ''}"
        data-tab="shop"
        title="${shopNotif.reason}"
        aria-current="${currentTab === 'shop' ? 'page' : 'false'}"
      >
        <span class="mobile-nav-icon" aria-hidden="true">
          🏪${renderMobileNavAlertHtml(shopNotif.alertCount, shopNotif.hasAlert)}
        </span>
        <span class="mobile-nav-label">ร้านค้า</span>
      </button>
    </nav>
  `;
}

export function renderCoreShellHtml(currentTab: NavTab, previousTab?: NavTab | null): string {
  const collapsedClass = coreSidebarState.isCollapsed ? ' sidebar-collapsed' : '';
  const mobileOpenClass = coreSidebarState.isMobileOpen ? ' sidebar-mobile-open' : '';
  const townActiveClass = currentTab === 'town' ? ' is-town-active' : '';

  return `
    <div class="core-app-shell${collapsedClass}${mobileOpenClass}${townActiveClass}" id="core-app-shell">
      <div class="sidebar-mobile-backdrop" id="sidebar-mobile-backdrop" aria-hidden="true"></div>
      ${renderSidebarHtml(currentTab)}
      <div class="core-main-column">
        ${renderHeaderHtml(currentTab, previousTab)}
        <main id="core-tab-content"></main>
      </div>
      ${renderMobileBottomNavHtml(currentTab)}
    </div>
  `;
}

function syncMobileDrawerBodyLock(open: boolean): void {
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('mobile-drawer-open', open);
  }
}

function setMobileSidebarOpen(container: HTMLElement, open: boolean): void {
  coreSidebarState.isMobileOpen = open;
  container.querySelector('#core-app-shell')?.classList.toggle('sidebar-mobile-open', open);
  container.querySelector('#core-sidebar')?.classList.toggle('is-mobile-open', open);
  syncMobileDrawerBodyLock(open);
}

function toggleDesktopSidebarCollapsed(container: HTMLElement): void {
  const nextCollapsed = !coreSidebarState.isCollapsed;
  coreSidebarState.isCollapsed = nextCollapsed;
  persistSidebarCollapsed(nextCollapsed);

  container.querySelector('#core-app-shell')?.classList.toggle('sidebar-collapsed', nextCollapsed);
  container.querySelector('#core-sidebar')?.classList.toggle('is-collapsed', nextCollapsed);

  const toggleBtn = container.querySelector<HTMLButtonElement>('#btn-toggle-sidebar');
  if (toggleBtn) {
    const label = nextCollapsed ? 'ขยายแถบเมนู' : 'ย่อแถบเมนู';
    toggleBtn.textContent = nextCollapsed ? '»' : '«';
    toggleBtn.title = label;
    toggleBtn.setAttribute('aria-label', label);
    toggleBtn.setAttribute('aria-expanded', String(!nextCollapsed));
  }
}

export function bindHeaderEvents(
  container: HTMLElement,
  onTabChange: (tab: NavTab) => void,
  onSaveReset: () => void,
  extraCallbacks?: {
    onOpenPrologue?: () => void;
    onGoTitleScreen?: () => void;
    onGoBack?: () => void;
  }
) {
  container.querySelector<HTMLButtonElement>('#btn-header-nav-back')?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    captureSidebarScrollTop(container);
    setMobileSidebarOpen(container, false);
    extraCallbacks?.onGoBack?.();
  });
  const navEl = container.querySelector<HTMLElement>('.sidebar-nav-container');
  restoreSidebarScrollTop(container);
  navEl?.addEventListener(
    'scroll',
    () => {
      coreSidebarState.savedNavScrollTop = Math.max(0, navEl.scrollTop || 0);
    },
    { passive: true }
  );

  syncMobileDrawerBodyLock(coreSidebarState.isMobileOpen);

  const closeAllDesktopTopDropdowns = () => {
    container.querySelectorAll<HTMLElement>('.mmorpg-nav-popover').forEach(menu => {
      menu.hidden = true;
    });
    container.querySelectorAll<HTMLButtonElement>('.mmorpg-nav-dd-trigger').forEach(btn => {
      btn.setAttribute('aria-expanded', 'false');
      btn.classList.remove('is-open');
    });
  };

  container.querySelectorAll<HTMLButtonElement>('.mmorpg-nav-btn[data-tab], .mmorpg-dd-item[data-tab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      const tab = btn.dataset.tab as NavTab;
      closeAllDesktopTopDropdowns();
      if (tab) onTabChange(tab);
    });
  });

  container.querySelectorAll<HTMLButtonElement>('.mmorpg-nav-dd-trigger').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      const key = trigger.dataset.ddTrigger;
      const menu = key ? container.querySelector<HTMLElement>(`.mmorpg-nav-popover[data-dd-menu="${key}"]`) : null;
      if (!menu) return;
      const willOpen = menu.hidden;
      closeAllDesktopTopDropdowns();
      if (willOpen) {
        menu.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        trigger.classList.add('is-open');
      }
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-header-idle-camp')?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    closeAllDesktopTopDropdowns();
    openIdleHarvestModal({
      onStateChanged: () => {
        syncHeaderCurrenciesInDom();
      },
      onGoShop: () => {
        onTabChange('shop');
      },
    });
  });

  container.querySelector<HTMLButtonElement>('#btn-header-power-saver')?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    closeAllDesktopTopDropdowns();
    openPowerSaverMode();
  });

  container.querySelector<HTMLButtonElement>('#btn-header-fullscreen')?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    closeAllDesktopTopDropdowns();
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // Ignore fullscreen API errors
    }
  });

  container.querySelectorAll<HTMLButtonElement>('.nav-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      captureSidebarScrollTop(container);
      const tab = btn.dataset.tab as NavTab;
      setMobileSidebarOpen(container, false);
      if (tab) onTabChange(tab);
    });
  });

  const adventureToggleBtn = container.querySelector<HTMLButtonElement>('#btn-mobile-bottom-adventure');
  const adventureSubmenuPopover = container.querySelector<HTMLElement>('#mobile-adventure-submenu-popover');
  const closeAdventureSubmenu = () => {
    if (!adventureSubmenuPopover || !adventureToggleBtn) return;
    adventureSubmenuPopover.hidden = true;
    adventureToggleBtn.setAttribute('aria-expanded', 'false');
    adventureToggleBtn.classList.remove('is-submenu-open');
  };

  const petsToggleBtn = container.querySelector<HTMLButtonElement>('#btn-mobile-bottom-pets');
  const petsSubmenuPopover = container.querySelector<HTMLElement>('#mobile-pets-submenu-popover');
  const closePetsSubmenu = () => {
    if (!petsSubmenuPopover || !petsToggleBtn) return;
    petsSubmenuPopover.hidden = true;
    petsToggleBtn.setAttribute('aria-expanded', 'false');
    petsToggleBtn.classList.remove('is-submenu-open');
  };

  const craftToggleBtn = container.querySelector<HTMLButtonElement>('#btn-mobile-bottom-craft');
  const craftSubmenuPopover = container.querySelector<HTMLElement>('#mobile-craft-submenu-popover');
  const closeCraftSubmenu = () => {
    if (!craftSubmenuPopover || !craftToggleBtn) return;
    craftSubmenuPopover.hidden = true;
    craftToggleBtn.setAttribute('aria-expanded', 'false');
    craftToggleBtn.classList.remove('is-submenu-open');
  };

  const closeAllBottomSubmenus = () => {
    closeAdventureSubmenu();
    closePetsSubmenu();
    closeCraftSubmenu();
  };

  container.querySelectorAll<HTMLButtonElement>('.mobile-bottom-nav-btn[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      captureSidebarScrollTop(container);
      const tab = btn.dataset.tab as NavTab;
      closeAllBottomSubmenus();
      setMobileSidebarOpen(container, false);
      if (tab) onTabChange(tab);
    });
  });

  adventureToggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    if (!adventureSubmenuPopover) return;
    const willOpen = adventureSubmenuPopover.hidden;
    closePetsSubmenu();
    closeCraftSubmenu();
    if (willOpen) {
      setMobileSidebarOpen(container, false);
    }
    adventureSubmenuPopover.hidden = !willOpen;
    adventureToggleBtn.setAttribute('aria-expanded', String(willOpen));
    adventureToggleBtn.classList.toggle('is-submenu-open', willOpen);
  });

  petsToggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    if (!petsSubmenuPopover) return;
    const willOpen = petsSubmenuPopover.hidden;
    closeAdventureSubmenu();
    closeCraftSubmenu();
    if (willOpen) {
      setMobileSidebarOpen(container, false);
    }
    petsSubmenuPopover.hidden = !willOpen;
    petsToggleBtn.setAttribute('aria-expanded', String(willOpen));
    petsToggleBtn.classList.toggle('is-submenu-open', willOpen);
  });

  craftToggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    if (!craftSubmenuPopover) return;
    const willOpen = craftSubmenuPopover.hidden;
    closeAdventureSubmenu();
    closePetsSubmenu();
    if (willOpen) {
      setMobileSidebarOpen(container, false);
    }
    craftSubmenuPopover.hidden = !willOpen;
    craftToggleBtn.setAttribute('aria-expanded', String(willOpen));
    craftToggleBtn.classList.toggle('is-submenu-open', willOpen);
  });

  container.querySelectorAll<HTMLButtonElement>('.mobile-craft-submenu-item[data-tab]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      captureSidebarScrollTop(container);
      const tab = btn.dataset.tab as NavTab;
      closeAllBottomSubmenus();
      setMobileSidebarOpen(container, false);
      if (tab) onTabChange(tab);
    });
  });

  container.querySelector('#btn-header-notice-board')?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    closeAllBottomSubmenus();
    setMobileSidebarOpen(container, false);
    openNoticeBoardModal({
      initialTab: getUnclaimedGiftsCount() > 0 ? 'gifts' : 'announcements',
      onNavigate: (tab) => onTabChange(tab),
      onDataChanged: () => onSaveReset(),
    });
  });

  container.querySelector('#btn-header-quests')?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    captureSidebarScrollTop(container);
    closeAllBottomSubmenus();
    setMobileSidebarOpen(container, false);
    onTabChange('quests');
  });

  container.querySelector('#btn-toggle-sidebar')?.addEventListener('click', () => {
    captureSidebarScrollTop(container);
    toggleDesktopSidebarCollapsed(container);
  });

  container.querySelector('#btn-toggle-workshop-submenu')?.addEventListener('click', () => {
    captureSidebarScrollTop(container);
    coreSidebarState.isWorkshopOpen = !coreSidebarState.isWorkshopOpen;
    const groupEl = container.querySelector('.sidebar-nav-group[data-group="workshop"]');
    groupEl?.classList.toggle('is-submenu-collapsed', !coreSidebarState.isWorkshopOpen);
    const parentBtn = container.querySelector<HTMLButtonElement>('#btn-toggle-workshop-submenu');
    if (parentBtn) {
      parentBtn.setAttribute('aria-expanded', String(coreSidebarState.isWorkshopOpen));
      const chev = parentBtn.querySelector('.parent-chevron');
      if (chev) chev.textContent = coreSidebarState.isWorkshopOpen ? '▾' : '▸';
    }
  });

  container.querySelector('#btn-mobile-menu-toggle')?.addEventListener('click', () => {
    setMobileSidebarOpen(container, !coreSidebarState.isMobileOpen);
  });

  container.querySelector('#btn-close-mobile-sidebar')?.addEventListener('click', () => {
    setMobileSidebarOpen(container, false);
  });

  container.querySelector('#sidebar-mobile-backdrop')?.addEventListener('click', () => {
    setMobileSidebarOpen(container, false);
  });

  const muteBtn = container.querySelector('#btn-header-mute-toggle');
  muteBtn?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    const isNowMuted = audioManager.toggleMute();
    syncAudioMuteButtonsInDom(container);
    if (!isNowMuted) {
      audioManager.playSfx('sfx_ui_click');
    }
  });

  const audioSettingsBtn = container.querySelector('#btn-header-audio-settings');
  audioSettingsBtn?.addEventListener('click', () => {
    openAudioSettingsModal();
  });

  const graphicsSettingsBtn = container.querySelector('#btn-header-graphics-settings');
  graphicsSettingsBtn?.addEventListener('click', () => {
    openGraphicsSettingsModal();
  });

  const featureGuideBtn = container.querySelector<HTMLButtonElement>('#btn-header-feature-guide');
  featureGuideBtn?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    openFeatureGuideModal(navTabToGuideTopic(featureGuideBtn.dataset.currentTab));
  });

  container.querySelectorAll<HTMLButtonElement>('.btn-header-more-tour').forEach((tourBtn) => {
    tourBtn.addEventListener('click', () => {
      const tab = (tourBtn.dataset.currentTab || 'town') as NavTab;
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      const popover = container.querySelector<HTMLElement>('#header-more-popover');
      if (popover) popover.hidden = true;
      tutorialManager.setBannerDismissed(false);
      const tourId = mapNavTabToSpotlightTourId(tab);
      if (tourId && isSpotlightTourUnlocked(tourId)) {
        startInteractiveTour(tourId, { force: true, onComplete: () => onSaveReset() });
      } else if (isTabUnlockedForTutorial(tab)) {
        openFeatureGuideModal(navTabToGuideTopic(tab));
      }
    });
  });

  const profileBlock = container.querySelector('#btn-open-player-profile');
  profileBlock?.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('#btn-header-account-auth')) return;
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    const openTitles = Boolean(target?.closest('#header-player-title-pill'));
    openPlayerProfileModal(openTitles ? 'titles' : 'level', () => {
      syncHeaderCurrenciesInDom();
    });
  });

  const handleOpenAuthModal = () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    const currentAcc = authManager.getCurrentAccount();
    openAuthModal({
      initialMode: !currentAcc || currentAcc.type === 'guest' ? 'bind' : 'login',
      onAuthenticated: () => {
        onSaveReset();
      },
    });
  };

  const authBtn = container.querySelector('#btn-header-account-auth');
  authBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    handleOpenAuthModal();
  });

  const prologueBtn = container.querySelector('#btn-header-replay-prologue');
  prologueBtn?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    extraCallbacks?.onOpenPrologue?.();
  });

  const titleBtn = container.querySelector('#btn-header-title-screen');
  titleBtn?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    extraCallbacks?.onGoTitleScreen?.();
  });

  const resetBtn = container.querySelector('#btn-reset-save');
  const handleResetSave = () => {
    if (confirm('คุณต้องการรีเซ็ตความคืบหน้าของบัญชีนี้เป็นเซฟผู้เล่นใหม่ (เริ่มต้นฝึกสอนฟักไข่ 2 ฟอง + 1,000 Gold / 100 เพชร) หรือไม่?')) {
      const currentAcc = authManager.getCurrentAccount();
      saveManager.initNewOnboardingAccount(currentAcc?.displayName || saveManager.getData().playerName);
      showToast('🔄 รีเซ็ตข้อมูลเริ่มต้นผู้เล่นใหม่เรียบร้อยแล้ว!', 'info');
      onSaveReset();
    }
  };
  resetBtn?.addEventListener('click', handleResetSave);

  // Mobile Header Combined Popover ("⋯ เพิ่มเติม")
  const moreToggleBtn = container.querySelector<HTMLButtonElement>('#btn-header-more-toggle');
  const morePopover = container.querySelector<HTMLElement>('#header-more-popover');
  const closeMorePopover = () => {
    if (!morePopover || !moreToggleBtn) return;
    morePopover.hidden = true;
    moreToggleBtn.setAttribute('aria-expanded', 'false');
    moreToggleBtn.classList.remove('active');
  };

  moreToggleBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    if (!morePopover) return;
    const willOpen = morePopover.hidden;
    if (willOpen) {
      closeAllBottomSubmenus();
    }
    morePopover.hidden = !willOpen;
    moreToggleBtn.setAttribute('aria-expanded', String(willOpen));
    moreToggleBtn.classList.toggle('active', willOpen);
  });

  if (typeof document !== 'undefined') {
    if (activeSidebarEscapeHandler) {
      document.removeEventListener('keydown', activeSidebarEscapeHandler);
    }
    activeSidebarEscapeHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (coreSidebarState.isMobileOpen) {
          setMobileSidebarOpen(container, false);
        }
        closeAllBottomSubmenus();
        closeAllDesktopTopDropdowns();
        closeMorePopover();
      }
    };
    document.addEventListener('keydown', activeSidebarEscapeHandler);

    if (activeHeaderOutsideClickHandler) {
      document.removeEventListener('click', activeHeaderOutsideClickHandler);
    }
    activeHeaderOutsideClickHandler = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (!target.closest('.mmorpg-nav-dropdown-wrap')) {
        closeAllDesktopTopDropdowns();
      }
      if (morePopover && !morePopover.hidden && !target.closest('.header-mobile-more-wrap')) {
        closeMorePopover();
      }
      if (
        adventureSubmenuPopover &&
        !adventureSubmenuPopover.hidden &&
        !target.closest('.mobile-bottom-nav-adventure-wrap')
      ) {
        closeAdventureSubmenu();
      }
      if (
        petsSubmenuPopover &&
        !petsSubmenuPopover.hidden &&
        !target.closest('.mobile-bottom-nav-pets-wrap')
      ) {
        closePetsSubmenu();
      }
      if (
        craftSubmenuPopover &&
        !craftSubmenuPopover.hidden &&
        !target.closest('.mobile-bottom-nav-workshop-wrap')
      ) {
        closeCraftSubmenu();
      }
    };
    document.addEventListener('click', activeHeaderOutsideClickHandler);
  }

  container.querySelector('.btn-header-more-auth')?.addEventListener('click', () => {
    closeMorePopover();
    handleOpenAuthModal();
  });
  container.querySelector('.btn-header-more-mute')?.addEventListener('click', () => {
    muteBtn?.dispatchEvent(new Event('click'));
  });
  container.querySelector('.btn-header-more-audio-settings')?.addEventListener('click', () => {
    closeMorePopover();
    openAudioSettingsModal();
  });
  container.querySelector('.btn-header-more-graphics-settings')?.addEventListener('click', () => {
    closeMorePopover();
    openGraphicsSettingsModal();
  });
  container.querySelector('.btn-header-more-power-saver')?.addEventListener('click', () => {
    closeMorePopover();
    audioManager.playSfx('sfx_ui_click');
    openPowerSaverMode();
  });
  container.querySelector<HTMLButtonElement>('.btn-header-more-guide')?.addEventListener('click', (e) => {
    closeMorePopover();
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    const btn = e.currentTarget as HTMLButtonElement | null;
    openFeatureGuideModal(navTabToGuideTopic(btn?.dataset.currentTab));
  });
  container.querySelector('.btn-header-more-prologue')?.addEventListener('click', () => {
    closeMorePopover();
    extraCallbacks?.onOpenPrologue?.();
  });
  container.querySelector('.btn-header-more-title')?.addEventListener('click', () => {
    closeMorePopover();
    extraCallbacks?.onGoTitleScreen?.();
  });
  container.querySelector('.btn-header-more-reset')?.addEventListener('click', () => {
    closeMorePopover();
    handleResetSave();
  });
}

