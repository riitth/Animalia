import {
  BattleSession,
  MAX_SKILLS_PER_BRANCH,
  computeHeroStats,
  getAllElements,
  getAllEnemies,
  getAllHeroes,
  getAllSkills,
  getElementMultiplier,
  getEffectiveStats,
  getSignatureConfig,
  getSkillBranch,
  getSkillSpCost,
  sanitizeSkillLoadout,
  type ActiveEffect,
  type FighterSnapshot,
  type Rarity,
  type TeamSnapshot,
  type TurnEvent,
} from './engine/combat';
import {
  TeamBattleSession,
  type GridCoord,
  type GridRow,
  type TeamFighterState,
  type TeamSquadState,
  ROW_PRIORITY,
  applyRoleAffinityBonus,
} from './engine/team_combat';
import { saveManager } from './engine/save_manager';
import { campaignManager, type CampaignBattleResult, type CampaignDifficulty } from './engine/campaign_manager';
import { codexManager } from './engine/codex_manager';
import { showToast } from './ui/toast';
import { computeHeroEquippedAccessoryStats } from './engine/equipment_manager';
import { getTribeInfo, computeTeamTribeResonance } from './engine/pet_tribe';
import { openTribeGuideModal } from './ui/tribe_guide_modal';
import {
  renderCoreShellHtml,
  bindHeaderEvents,
  captureSidebarScrollTop,
  restoreSidebarScrollTop,
  navTabToWorkshopTab,
  workshopTabToNavTab,
  isWorkshopNavTab,
  getStoredNavTab,
  persistActiveNavTab,
  type NavTab,
} from './ui/header';
import {
  renderCampaignViewHtml,
  bindCampaignEvents,
  openStageDetailModal,
  setActiveCampaignChapter,
  getActiveCampaignChapter,
  showStageResultModal,
  closeStageResultModal,
} from './ui/campaign_view';
import { renderTownHubViewHtml, bindTownHubEvents } from './ui/town_hub_view';
import {
  renderDungeonViewHtml,
  bindDungeonEvents,
  renderDungeonResultModalHtml,
  renderExpeditionChoiceModalHtml,
  type DungeonStartPayload,
} from './ui/dungeon_view';
import { dungeonManager, type DungeonBattleResult, type ExpeditionCarryOverVitals } from './engine/dungeon_manager';
import {
  renderHeroesViewHtml,
  bindHeroesEvents,
  setRosterFilterOpen,
  setPetViewMode,
  setPetDetailTab,
} from './ui/heroes_view';
import { renderSkillBoardViewHtml, bindSkillBoardEvents } from './ui/skill_board_view';
import { renderIncubatorViewHtml, bindIncubatorEvents } from './ui/incubator_view';
import {
  renderExpeditionViewHtml,
  bindExpeditionViewEvents,
  formatExpeditionDurationMs,
  captureExpeditionScrollState,
  restoreExpeditionScrollState,
} from './ui/expedition_view';
import { expeditionManager } from './engine/expedition_manager';
import {
  renderResearchViewHtml,
  bindResearchViewEvents,
  formatResearchDurationMs,
} from './ui/research_view';
import { researchManager } from './engine/research_manager';
import { isSkillWeakAgainstHero } from './engine/skill_board_manager';
import { renderElementsViewHtml, bindElementsViewEvents } from './ui/elements_view';
import { renderCodexViewHtml, bindCodexEvents } from './ui/codex_view';
import { captureCoreTabScrollSnapshot, restoreCoreTabScrollSnapshot } from './ui/scroll_lock';
import { openFeatureUnlockModalIfPending } from './ui/feature_unlock_modal';
import {
  renderBeginnerGuideBannerHtml,
  bindBeginnerGuideBannerEvents,
  maybeAutoStartTourForTab,
  startInteractiveTour,
  closeActiveInteractiveTour,
} from './ui/tutorial_overlay';
import type { SpotlightTourId } from './engine/tutorial_manager';
import { playerProfileManager } from './engine/player_profile_manager';
import {
  renderQuestViewHtml,
  bindQuestViewEvents,
  clearQuestCountdownTimer,
} from './ui/quest_view';
import { questManager } from './engine/quest_manager';
import {
  renderTowerViewHtml,
  bindTowerViewEvents,
  renderTowerResultModalHtml,
  setPendingTowerAutoBriefingFloor,
  type TowerStartPayload,
} from './ui/tower_view';
import { towerManager, type TowerBattleResult } from './engine/tower_manager';
import {
  renderBossRushViewHtml,
  bindBossRushViewEvents,
  renderBossRushResultModalHtml,
} from './ui/boss_rush_view';
import { bossRushManager, BOSS_RUSH_MAX_ROUNDS, type BossRushRunResult } from './engine/boss_rush_manager';
import { pvpManager, type PvpBattleContext, type PvpBattleResult, type PvpMode } from './engine/pvp_manager';
import { renderPvpViewHtml, bindPvpEvents, renderPvpResultModalHtml } from './ui/pvp_view';
import type { PvpOpponentRecord } from './engine/save_manager';
import {
  renderInventoryViewHtml,
  bindInventoryEvents,
  focusActionableInventoryItem,
} from './ui/inventory_view';
import { renderShopViewHtml, bindShopViewEvents, focusShopTabAndItem } from './ui/shop_view';
import { authManager } from './engine/auth_manager';
import { initCloudAutoSync } from './engine/cloud_save_service';
import {
  initPlayerLiveServices,
  getActiveBanState,
  clearActiveBanState,
  getUnreadAnnouncementCount,
  getUnclaimedGiftsCount,
  subscribeLiveServiceUpdates,
} from './engine/announcement_service';
import {
  maybeOpenLoginAnnouncementPopup,
  stopTownSlideshowTimer,
  renderTownAnnouncementSlideshowHtml,
  bindTownAnnouncementSlideshowEvents,
} from './ui/announcement_board';
import {
  renderStudioSplashHtml,
  bindStudioSplashEvents,
  renderTitleScreenHtml,
  bindTitleScreenEvents,
  renderStoryPrologueHtml,
  bindStoryPrologueEvents,
  renderChapterCutsceneHtml,
  bindChapterCutsceneEvents,
  renderOnboardingCoachBarHtml,
  applyOnboardingSpotlightInDom,
} from './ui/intro_flow_view';
import { CHAPTER_ENDING_CUTSCENES } from './data/intro_story';
import {
  captureStudioScrollState,
  restoreStudioScrollState,
} from './ui/sprite_studio_view';
import {
  captureAudioStudioScrollState,
  restoreAudioStudioScrollState,
  syncAudioStatusFromServer,
} from './ui/audio_studio_view';
import {
  renderAdminViewHtml,
  bindAdminViewEvents,
  isAdminUrlRequested,
  isAdminUnlocked,
  getActiveAdminTab,
  setActiveAdminTab,
  type AdminSubTab,
} from './ui/admin_view';
import {
  renderWorkshopPageHtml,
  bindWorkshopPageEvents,
  registerWorkshopRouteHandler,
  registerWorkshopShopNavigateHandler,
  clearWorkshopReturnTab,
  openWorkshopItemForOnboarding,
} from './ui/workshop_modal';
import { registerWandNavigateHandler } from './ui/wand_view';
import { installMobileOrientationGuard } from './ui/mobile_orientation';
import {
  renderBattleViewHtml,
  renderFoxSpiritOrbsHtml,
  adapt1v1BattleData,
  adapt2v2BattleData,
  clampDisplayHp,
  battleViewState,
  bindBattleViewEvents,
  computeTurnOrderTimeline,
  renderTurnOrderTimelineHtml,
  renderPartyMemberCardHtml,
  renderOverheadEffectsHtml,
  formatStatusEffectBadge,
  render1v1ArenaHtml,
  render2v2GridArenaHtml,
  renderTargetInfoPanelHtml,
  renderCombatLogPanelHtml,
  renderBattleBottomHudHtml,
  syncArenaWandVisualEffect,
  preloadArenaBackground,
  getFighterAvatarEmoji,
  triggerCastWindup,
  triggerBuffWave,
  triggerDebuffWave,
  triggerHealGlow,
  triggerShieldShatter,
  triggerHeavyCritShake,
  triggerStatusCCOverlay,
  syncUnitStatusVisuals,
  triggerHitImpactSpark,
  triggerDodgeEvade,
  triggerUltimateStageFocus,
  triggerKoDramaticExit,
  triggerSwapSummonEntry,
  spawnFloatingCombatNumber,
  spawnFloatingMissCallout,
  syncHpBarWithGhost,
  type FloatingCombatNumberOptions,
  resolveTurnEventElement,
  classifyActionVfxProfile,
  isMeleeAttackEvent,
  computeDynamicLungeOffset,
  initArenaCanvas,
  arenaCanvas,
  setUnitSpritePose,
  openBattleRetreatConfirmModal,
  closeBattleRetreatConfirmModal,
  type BattleLayoutConfig,
  type BattleFighterViewData,
  type CombatSide,
} from './ui/battle_view';
import { ELEMENT_CANVAS_COLORS } from './ui/arena_canvas';
import {
  RARITY_VFX_TIERS,
  resolveHeroSignatureVfxProfile,
  playHeroSignatureVfx,
  type SignatureVfxProfile,
} from './ui/signature_vfx_registry';
import {
  showBattleLoading,
  type BattleLoadingData,
  type LoadingHeroInfo,
} from './ui/battle_loading_view';
import {
  audioManager,
  resolveChapterHubBgmTrack,
  resolveElementSkillSfx,
  resolveStageBgmTrack,
  resolveStatusCcSfx,
} from './engine/audio_manager';
import {
  openAudioSettingsModal,
  closeAudioSettingsModal,
  syncAudioMuteButtonsInDom,
} from './ui/audio_control_modal';

const HEROES = getAllHeroes();
const SKILLS = getAllSkills();
const ELEMENTS = getAllElements();
const ENEMIES = getAllEnemies();

const ELEMENT_MAP = new Map(ELEMENTS.map(e => [e.id, e]));
const HERO_MAP = new Map(HEROES.map(h => [h.id, h]));
const ENEMY_MAP = new Map(ENEMIES.map(e => [e.id, e]));

interface BranchInfo {
  id: string;
  shortName: string;
  label: string;
  isNeutral: boolean;
}

const SKILL_BRANCHES: BranchInfo[] = [
  ...ELEMENTS.map(e => ({
    id: e.id,
    shortName: `${e.icon}ธาตุ${e.name}`,
    label: `${e.icon} ธาตุ${e.name} (${e.id.toUpperCase()})`,
    isNeutral: false,
  })),
  { id: 'martial', shortName: '🥋กระบวนท่า', label: '🥋 สายกระบวนท่า (ไร้ธาตุ - สถานะผิดปกติ)', isNeutral: true },
  { id: 'medical', shortName: '💚พยาบาล', label: '💚 สายพยาบาล (ไร้ธาตุ - ฟื้นพลัง & ล้างดีบัฟ)', isNeutral: true },
  { id: 'trick', shortName: '🎭เล่ห์กล', label: '🎭 สายเล่ห์กล (ไร้ธาตุ - ลดสถานะศัตรู)', isNeutral: true },
  { id: 'catalyst', shortName: '⚡เร่งปฏิกิริยา', label: '⚡ สายเร่งปฏิกิริยา (ไร้ธาตุ - เสริมพลัง & เร่งเกจ)', isNeutral: true },
  { id: 'secret', shortName: '📜วิชาลับ', label: '📜 สายวิชาลับ (ไร้ธาตุ - เทคนิคพิเศษ & สวนกลับ)', isNeutral: true },
];
const BRANCH_MAP = new Map(SKILL_BRANCHES.map(b => [b.id, b]));

interface AppState {
  screen: 'splash' | 'title' | 'prologue' | 'chapter_cutscene' | 'core_loop' | 'battle';
  activeCutsceneChapter?: number | null;
  activeCutsceneNextStageId?: string | null;
  currentTab: NavTab;
  battleSource: 'campaign' | 'dungeon' | 'tower' | 'boss_rush' | 'pvp' | 'sandbox';
  activeStageId: string | null;
  activeStageDifficulty: CampaignDifficulty;
  activeDungeonRun: DungeonStartPayload | null;
  activeTowerFloor: number | null;
  activeBossRushRun: { isPractice: boolean; bossId: string } | null;
  activePvpContext: PvpBattleContext | null;
  selectedSkillBoardHeroId?: string;
  selectedElementId?: string;
  mode: '1v1_tag' | '2v2_grid';
  sandboxTeamSize: 2 | 3;
  teamAHeroes: [string, string, string];
  teamBHeroes: [string, string, string];
  teamASkills: [string[], string[], string[]];
  teamBSkills: [string[], string[], string[]];
  teamAPositions: [GridCoord, GridCoord, GridCoord];
  teamBPositions: [GridCoord, GridCoord, GridCoord];
  autoCastSig: boolean;
  pauseOnSigReady: boolean;
  speed: 1 | 2 | 3;
  isPlaying: boolean;
  waitingForManualSig: boolean;
}

const defaultHeroA0 = HERO_MAP.get('rooster') ?? HEROES[0];
const defaultHeroA1 = HERO_MAP.get('cat') ?? HEROES[1];
const defaultHeroA2 = HERO_MAP.get('turtle') ?? HEROES[4] ?? HEROES[0];
const defaultHeroB0 = HERO_MAP.get('wolf') ?? HEROES[2];
const defaultHeroB1 = HERO_MAP.get('buffalo') ?? HEROES[3];
const defaultHeroB2 = HERO_MAP.get('eagle') ?? HEROES[5] ?? HEROES[1];

const INTRO_SESSION_ACTIVE_KEY = 'animalia_intro_session_active';

function initActiveAccountOnBoot(): 'splash' | 'core_loop' {
  initCloudAutoSync();
  const activeAcc = authManager.getCurrentAccount();
  if (activeAcc) {
    saveManager.switchAccountSave(activeAcc.accountId, {
      isNewAccount: false,
      playerName: activeAcc.displayName,
    });
  }
  initPlayerLiveServices();
  try {
    const isIntroDoneInSession =
      typeof window !== 'undefined' &&
      window.sessionStorage?.getItem(INTRO_SESSION_ACTIVE_KEY) === '1' &&
      Boolean(activeAcc);
    return isIntroDoneInSession ? 'core_loop' : 'splash';
  } catch {
    return 'splash';
  }
}

const bootAdminRequested = isAdminUrlRequested();
const initialBootScreen = initActiveAccountOnBoot();

const state: AppState = {
  screen: bootAdminRequested ? 'core_loop' : initialBootScreen,
  currentTab: bootAdminRequested ? 'admin' : getStoredNavTab(),
  battleSource: 'campaign',
  activeStageId: null,
  activeStageDifficulty: 'normal',
  activeDungeonRun: null,
  activeTowerFloor: null,
  activeBossRushRun: null,
  activePvpContext: null,
  selectedSkillBoardHeroId: undefined,
  selectedElementId: 'fire',
  mode: '1v1_tag',
  sandboxTeamSize: 2,
  teamAHeroes: [defaultHeroA0.id, defaultHeroA1.id, defaultHeroA2.id],
  teamBHeroes: [defaultHeroB0.id, defaultHeroB1.id, defaultHeroB2.id],
  teamASkills: [
    [...defaultHeroA0.defaultSkills],
    [...defaultHeroA1.defaultSkills],
    [...defaultHeroA2.defaultSkills],
  ],
  teamBSkills: [
    [...defaultHeroB0.defaultSkills],
    [...defaultHeroB1.defaultSkills],
    [...defaultHeroB2.defaultSkills],
  ],
  teamAPositions: [
    { row: (defaultHeroA0.preferredRow as GridRow) || 'front', col: 0 },
    { row: (defaultHeroA1.preferredRow as GridRow) || 'mid', col: 1 },
    { row: (defaultHeroA2.preferredRow as GridRow) || 'back', col: 2 },
  ],
  teamBPositions: [
    { row: (defaultHeroB0.preferredRow as GridRow) || 'front', col: 0 },
    { row: (defaultHeroB1.preferredRow as GridRow) || 'mid', col: 1 },
    { row: (defaultHeroB2.preferredRow as GridRow) || 'back', col: 2 },
  ],
  autoCastSig: false,
  pauseOnSigReady: true,
  speed: 1,
  isPlaying: true,
  waitingForManualSig: false,
};

let session: BattleSession | null = null;
let teamSession: TeamBattleSession | null = null;
let currentSnap: { teamA: TeamSnapshot; teamB: TeamSnapshot; winner: 'A' | 'B' | 'draw' | null } | null = null;
let displayedLogs: TurnEvent[] = [];
let currentActiveFighterId: string | null = null;
let isAnimatingTurn = false;
let autoPlayTimer: number | null = null;
let pendingResultModalTimer: number | null = null;
let deferredStageResult: { stageId: string; result: CampaignBattleResult } | null = null;
let activeBattleEpoch = 0;
let lastBattleStartSfxEpoch = -1;

function clearPendingStageResult(): void {
  if (pendingResultModalTimer !== null) {
    window.clearTimeout(pendingResultModalTimer);
    pendingResultModalTimer = null;
  }
  deferredStageResult = null;
  closeStageResultModal();
}

function getCurrentBattleWinner(): 'A' | 'B' | 'draw' | 'DRAW' | null {
  if (state.mode === '2v2_grid') {
    return currentSnap?.winner ?? teamSession?.winner ?? null;
  }
  return currentSnap?.winner ?? session?.winner ?? null;
}

function syncBattlePlayPauseDom(): void {
  const playPauseBtn = document.getElementById('btn-battle-play-pause') as HTMLButtonElement | null;
  if (playPauseBtn) {
    playPauseBtn.textContent = state.isPlaying ? '⏸️ หยุด' : '▶️ เล่นต่อ';
    playPauseBtn.classList.toggle('is-playing', state.isPlaying);
    playPauseBtn.classList.toggle('is-paused', !state.isPlaying);
    playPauseBtn.disabled = Boolean(getCurrentBattleWinner());
  }
}

function presentStageResultModal(stageId: string, result: CampaignBattleResult): void {
  audioManager.stopBattleAudio();
  audioManager.playSfx(result.isVictory ? 'sfx_victory_fanfare' : 'sfx_defeat_jingle');
  const app = document.getElementById('app') || document.body;
  showStageResultModal(
    app,
    stageId,
    result,
    (nextStageId) => {
      const nextStage = campaignManager.getStage(nextStageId);
      if (nextStage) {
        setActiveCampaignChapter(nextStage.chapter);
      }
      state.screen = 'core_loop';
      state.currentTab = 'campaign';
      state.activeStageId = null;
      renderApp();
      const content = document.querySelector('#core-tab-content') as HTMLElement | null;
      if (content) {
        openStageDetailModal(
          content,
          nextStageId,
          (sid, diff) => startCampaignBattle(sid, diff),
          () => {
            state.currentTab = 'heroes';
            renderApp();
          },
          () => {
            state.currentTab = 'elements';
            renderApp();
          },
          result.difficulty
        );
      }
    },
    () => {
      state.screen = 'core_loop';
      state.currentTab = 'campaign';
      state.activeStageId = null;
      renderApp();
    },
    (retryStageId) => {
      startCampaignBattle(retryStageId, result.difficulty);
    },
    {
      onWatchChapterCutscene: (chapter, _clearedStageId, nextStageId) => {
        const cutscene = CHAPTER_ENDING_CUTSCENES[chapter];
        if (cutscene) {
          state.activeCutsceneChapter = chapter;
          state.activeCutsceneNextStageId = nextStageId;
          state.screen = 'chapter_cutscene';
          state.activeStageId = null;
          renderApp();
          return;
        }
        showToast(`🎬 เตรียมเปิดฉากเนื้อเรื่องคัทซีนจบบทที่ ${chapter} (กำลังพัฒนา)`, 'info');
        saveManager.markChapterEndingCutsceneSeen(chapter);
        if (nextStageId) {
          const nextStage = campaignManager.getStage(nextStageId);
          if (nextStage) setActiveCampaignChapter(nextStage.chapter);
        }
        state.screen = 'core_loop';
        state.currentTab = 'campaign';
        state.activeStageId = null;
        renderApp();
      },
    }
  );
}

function getBranchIdForSkill(skillId: string, element: string): string {
  if (element !== 'neutral') return element;
  if (skillId.startsWith('martial_')) return 'martial';
  if (skillId.startsWith('medical_')) return 'medical';
  if (skillId.startsWith('trick_')) return 'trick';
  if (skillId.startsWith('catalyst_')) return 'catalyst';
  if (skillId.startsWith('secret_')) return 'secret';
  return 'martial';
}

function formatStatusPill(ef: ActiveEffect): { text: string; isBuff: boolean } {
  const badge = formatStatusEffectBadge(ef);
  return { text: badge.text, isBuff: badge.isBuff };
}

function getMatchupBadgeHtml(attElem: string, defElem: string): string {
  const mult = getElementMultiplier(attElem, defElem, 'A', 'actual');
  const defEl = ELEMENT_MAP.get(defElem);
  const defName = defEl ? `${defEl.icon}${defEl.name}` : defElem;
  if (mult > 1) {
    return `<span class="matchup-pill matchup-adv">🟢 ชนะธาตุ${defName} ×${mult}</span>`;
  }
  if (mult < 1) {
    return `<span class="matchup-pill matchup-dis">🔴 แพ้ธาตุ${defName} ×${mult}</span>`;
  }
  return `<span class="matchup-pill matchup-neu">⚪ สมดุลธาตุ${defName} ×1.0</span>`;
}

let incubatorTimer: number | null = null;

function startIncubatorTimer() {
  stopIncubatorTimer();
  incubatorTimer = window.setInterval(() => {
    if (state.screen !== 'core_loop' || state.currentTab !== 'incubator') {
      stopIncubatorTimer();
      return;
    }
    const save = saveManager.getData();
    const now = Date.now();
    let newlyReady = false;
    [0, 1].forEach(slotIdx => {
      const slot = save.incubatorSlots[slotIdx];
      const timerEl = document.getElementById(`slot-timer-${slotIdx}`);
      const chamberEl = document.querySelector<HTMLElement>(`.incubator-chamber[data-slot-idx="${slotIdx}"]`);
      if (slot && timerEl) {
        const elapsed = now - slot.startTime;
        const rem = Math.max(0, slot.durationMs - elapsed);
        const progressFill = chamberEl?.querySelector<HTMLElement>('.chamber-progress-bar-fill');
        if (progressFill && slot.durationMs > 0) {
          const pct = Math.min(100, (elapsed / slot.durationMs) * 100);
          progressFill.style.width = `${pct}%`;
        }
        if (rem === 0) {
          timerEl.textContent = 'พร้อมกะเทาะฟักแล้ว!';
          // รีเรนเดอร์เฉพาะจังหวะที่เพิ่งเปลี่ยนสถานะจาก "กำลังฟัก" -> "พร้อมกะเทาะ" ครั้งเดียวเท่านั้น
          if (chamberEl && !chamberEl.classList.contains('ready-to-hatch')) {
            newlyReady = true;
          }
        } else {
          const totalSec = Math.ceil(rem / 1000);
          const min = Math.floor(totalSec / 60);
          const sec = totalSec % 60;
          timerEl.textContent = `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')} นาที`;
        }
      }
    });
    if (newlyReady) {
      renderApp();
    }
  }, 1000);
}

function stopIncubatorTimer() {
  if (incubatorTimer !== null) {
    window.clearInterval(incubatorTimer);
    incubatorTimer = null;
  }
}

let expeditionTimer: number | null = null;
function stopExpeditionTimer() {
  if (expeditionTimer !== null) {
    window.clearInterval(expeditionTimer);
    expeditionTimer = null;
  }
}

function startExpeditionTimer() {
  stopExpeditionTimer();
  expeditionTimer = window.setInterval(() => {
    if (state.screen !== 'core_loop' || state.currentTab !== 'expedition') {
      stopExpeditionTimer();
      return;
    }
    const now = new Date();
    const prog = expeditionManager.ensureReset(now);
    let newlyReady = false;
    prog.activeSlots.forEach((slot, idx) => {
      if (!slot) return;
      const statusEl = document.getElementById(`exp-slot-status-${idx}`);
      const barEl = document.getElementById(`exp-slot-bar-${idx}`);
      if (!statusEl) return;
      const rem = expeditionManager.getRemainingMs(slot, now);
      if (rem <= 0) {
        if (!statusEl.classList.contains('ready')) newlyReady = true;
      } else {
        statusEl.textContent = formatExpeditionDurationMs(rem);
        if (barEl) {
          const pct = expeditionManager.getSlotProgressPct(slot, now);
          barEl.style.width = `${pct}%`;
        }
      }
    });
    if (newlyReady) renderApp();
  }, 1000);
}

let researchTimer: number | null = null;
function stopResearchTimer() {
  if (researchTimer !== null) {
    window.clearInterval(researchTimer);
    researchTimer = null;
  }
}

function startResearchTimer() {
  stopResearchTimer();
  researchTimer = window.setInterval(() => {
    if (state.screen !== 'core_loop' || state.currentTab !== 'research') {
      stopResearchTimer();
      return;
    }
    const now = new Date();
    const prog = researchManager.ensureReset(now);
    let newlyReady = false;
    prog.activeSlots.forEach((slot, idx) => {
      if (!slot) return;
      const statusEl = document.getElementById(`res-slot-status-${idx}`);
      const barEl = document.getElementById(`res-slot-bar-${idx}`);
      if (!statusEl) return;
      const rem = researchManager.getRemainingMs(slot, now);
      if (rem <= 0) {
        if (!statusEl.classList.contains('ready')) newlyReady = true;
      } else {
        statusEl.textContent = formatResearchDurationMs(rem);
        if (barEl) {
          const pct = Math.min(100, Math.round(((slot.durationMs - rem) / Math.max(1, slot.durationMs)) * 100));
          barEl.style.width = `${pct}%`;
        }
      }
    });
    if (newlyReady) renderApp();
  }, 1000);
}

function scheduleCampaignVictoryOrDefeat(
  stageId: string,
  battleSession: BattleSession | TeamBattleSession,
  epoch: number
): void {
  const result = campaignManager.resolveStageBattle(stageId, battleSession, state.activeStageDifficulty);
  clearPendingStageResult();
  deferredStageResult = { stageId, result };
  pendingResultModalTimer = window.setTimeout(() => {
    pendingResultModalTimer = null;
    if (epoch !== activeBattleEpoch || state.screen !== 'battle' || state.battleSource !== 'campaign' || state.activeStageId !== stageId) {
      return;
    }
    // หากผู้เล่นเปิดกล่องยืนยันออก/ยอมแพ้อยู่ ให้รอการตัดสินใจก่อน (onCancel จะเรียกเปิด Result Modal ต่อให้)
    if (document.getElementById('battle-retreat-confirm-backdrop')) {
      return;
    }
    deferredStageResult = null;
    presentStageResultModal(stageId, result);
  }, 600);
}

function presentDungeonResultModal(result: DungeonBattleResult): void {
  const existing = document.getElementById('dungeon-result-backdrop');
  if (existing) existing.remove();

  audioManager.stopBattleAudio({ keepResultJingle: true });
  if (result.isVictory) audioManager.playSfx('sfx_victory_fanfare');
  else audioManager.playSfx('sfx_defeat_jingle');

  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderDungeonResultModalHtml(result);
  const modalEl = wrapper.firstElementChild as HTMLElement | null;
  if (!modalEl) return;
  document.body.appendChild(modalEl);

  const retryBtn = modalEl.querySelector('#btn-dungeon-result-retry');
  if (retryBtn) {
    retryBtn.addEventListener('click', () => {
      modalEl.remove();
      if (state.activeDungeonRun) {
        startDungeonBattle(state.activeDungeonRun);
      }
    });
  }

  const backBtn = modalEl.querySelector('#btn-dungeon-result-back');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      modalEl.remove();
      activeBattleEpoch++;
      isAnimatingTurn = false;
      state.isPlaying = false;
      battleViewState.isPlaying = false;
      stopAutoPlay();
      arenaCanvas.stop();
      state.screen = 'core_loop';
      state.currentTab = 'dungeon';
      state.activeDungeonRun = null;
      renderApp();
    });
  }
}

let activeProtectEggIntegrity = 100;

function presentExpeditionChoiceModal(
  run: DungeonStartPayload,
  waveCleared: 1 | 2,
  vitals: ExpeditionCarryOverVitals
): void {
  const existing = document.getElementById('expedition-choice-backdrop');
  if (existing) existing.remove();
  const floor = dungeonManager.getFloor(run.dungeonId, run.floorId);
  if (!floor) return;

  audioManager.stopBattleAudio({ keepResultJingle: true });
  audioManager.playSfx('sfx_victory_fanfare');

  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderExpeditionChoiceModalHtml({ floor, waveCleared, vitals });
  const modalEl = wrapper.firstElementChild as HTMLElement | null;
  if (!modalEl) return;
  document.body.appendChild(modalEl);

  modalEl.querySelector('#btn-expedition-extract')?.addEventListener('click', () => {
    modalEl.remove();
    const res = dungeonManager.finalizeExpeditionExtract(run.dungeonId, run.floorId, waveCleared, {
      challengeModifiers: run.challengeModifiers,
    });
    presentDungeonResultModal(res);
  });

  modalEl.querySelector('#btn-expedition-push')?.addEventListener('click', () => {
    modalEl.remove();
    const nextWave = (waveCleared + 1) as 2 | 3;
    startDungeonBattle({
      ...run,
      expeditionWave: nextWave,
      carryOverVitals: vitals,
    });
  });
}

function scheduleDungeonVictoryOrDefeat(
  run: DungeonStartPayload,
  battleSession: BattleSession | TeamBattleSession,
  epoch: number
): void {
  // โหมด 3 บุกรังลับ 3 ห้อง: หากชนะห้อง 1 หรือ 2 ให้เปิดหน้าต่างตัดสินใจ Push-Your-Luck ก่อน!
  const isExpeditionMidWin =
    run.eggHuntMode === 'nest_expedition' &&
    !run.isBonusRift &&
    battleSession.winner === 'A' &&
    (run.expeditionWave || 1) < 3;

  if (isExpeditionMidWin) {
    const waveCleared = (run.expeditionWave || 1) as 1 | 2;
    const vitals = dungeonManager.captureAllyVitals(battleSession);
    clearPendingStageResult();
    pendingResultModalTimer = window.setTimeout(() => {
      pendingResultModalTimer = null;
      if (epoch !== activeBattleEpoch || state.screen !== 'battle' || state.battleSource !== 'dungeon') {
        return;
      }
      presentExpeditionChoiceModal(run, waveCleared, vitals);
    }, 600);
    return;
  }

  const result = dungeonManager.resolveDungeonBattle(run.dungeonId, run.floorId, battleSession, {
    selectedElement: run.selectedElement,
    selectedScrollBranch: run.selectedScrollBranch,
    challengeModifiers: run.challengeModifiers,
    isBonusRift: run.isBonusRift,
    eggHuntMode: run.eggHuntMode,
    eggIntegrityPct: run.eggHuntMode === 'protect_egg' ? activeProtectEggIntegrity : undefined,
    expeditionWave: run.expeditionWave,
    carryOverVitals: run.carryOverVitals,
  });
  clearPendingStageResult();
  pendingResultModalTimer = window.setTimeout(() => {
    pendingResultModalTimer = null;
    if (epoch !== activeBattleEpoch || state.screen !== 'battle' || state.battleSource !== 'dungeon') {
      return;
    }
    if (document.getElementById('battle-retreat-confirm-backdrop')) {
      return;
    }
    presentDungeonResultModal(result);
  }, 600);
}

function presentTowerResultModal(result: TowerBattleResult): void {
  const existing = document.getElementById('tower-result-modal-backdrop');
  if (existing) existing.remove();

  audioManager.stopBattleAudio({ keepResultJingle: true });
  audioManager.playSfx(result.isVictory ? 'sfx_victory_fanfare' : 'sfx_defeat_jingle');

  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderTowerResultModalHtml(result);
  const modalEl = wrapper.firstElementChild as HTMLElement;
  document.body.appendChild(modalEl);

  modalEl.querySelector('#btn-tower-result-back')?.addEventListener('click', () => {
    modalEl.remove();
    activeBattleEpoch++;
    isAnimatingTurn = false;
    state.isPlaying = false;
    battleViewState.isPlaying = false;
    stopAutoPlay();
    arenaCanvas.stop();
    state.screen = 'core_loop';
    state.currentTab = 'tower';
    state.activeTowerFloor = null;
    renderApp();
  });

  modalEl.querySelector<HTMLButtonElement>('#btn-tower-result-next')?.addEventListener('click', (e) => {
    const nextFloor = Number((e.currentTarget as HTMLButtonElement).dataset.nextFloor || 0);
    modalEl.remove();
    if (nextFloor > 0) {
      activeBattleEpoch++;
      isAnimatingTurn = false;
      state.isPlaying = false;
      battleViewState.isPlaying = false;
      stopAutoPlay();
      arenaCanvas.stop();
      state.screen = 'core_loop';
      state.currentTab = 'tower';
      state.activeTowerFloor = null;
      setPendingTowerAutoBriefingFloor(nextFloor);
      renderApp();
    }
  });

  modalEl.querySelector<HTMLButtonElement>('#btn-tower-result-retry')?.addEventListener('click', (e) => {
    const retryFloor = Number((e.currentTarget as HTMLButtonElement).dataset.retryFloor || state.activeTowerFloor || 1);
    modalEl.remove();
    startTowerBattle({ floor: retryFloor });
  });
}

function scheduleTowerVictoryOrDefeat(
  floor: number,
  battleSession: BattleSession | TeamBattleSession,
  epoch: number
): void {
  clearPendingStageResult();
  const result = towerManager.resolveTowerBattle(floor, battleSession);
  pendingResultModalTimer = window.setTimeout(() => {
    pendingResultModalTimer = null;
    if (epoch !== activeBattleEpoch || state.screen !== 'battle') return;
    presentTowerResultModal(result);
  }, 600);
}

function presentBossRushResultModal(result: BossRushRunResult): void {
  const existing = document.getElementById('boss-rush-result-modal-backdrop');
  if (existing) existing.remove();

  audioManager.stopBattleAudio({ keepResultJingle: true });
  audioManager.playSfx('sfx_victory_fanfare');

  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderBossRushResultModalHtml(result);
  const modalEl = wrapper.firstElementChild as HTMLElement;
  document.body.appendChild(modalEl);

  modalEl.querySelector('#btn-br-result-back')?.addEventListener('click', () => {
    modalEl.remove();
    activeBattleEpoch++;
    isAnimatingTurn = false;
    state.isPlaying = false;
    battleViewState.isPlaying = false;
    stopAutoPlay();
    arenaCanvas.stop();
    state.screen = 'core_loop';
    state.currentTab = 'boss_rush';
    state.activeBossRushRun = null;
    renderApp();
  });
}

function scheduleBossRushResult(
  runInfo: { isPractice: boolean; bossId: string },
  battleSession: TeamBattleSession,
  epoch: number
): void {
  clearPendingStageResult();
  const result = bossRushManager.recordRunResult(battleSession, { isPractice: runInfo.isPractice });
  pendingResultModalTimer = window.setTimeout(() => {
    pendingResultModalTimer = null;
    if (epoch !== activeBattleEpoch || state.screen !== 'battle') return;
    presentBossRushResultModal(result);
  }, 600);
}

let lastShownEnemyWandAlertSeq = 0;

function presentPvpResultModal(result: PvpBattleResult): void {
  document.getElementById('pvp-result-modal')?.remove();
  const wrap = document.createElement('div');
  wrap.innerHTML = renderPvpResultModalHtml(result);
  const modal = wrap.firstElementChild as HTMLElement | null;
  if (!modal) return;
  document.body.appendChild(modal);
  audioManager.playSfx(result.victory ? 'sfx_victory_fanfare' : 'sfx_defeat_jingle');
  modal.querySelector('#btn-pvp-result-back')?.addEventListener('click', () => {
    modal.remove();
    audioManager.stopBattleAudio();
    state.screen = 'core_loop';
    state.currentTab = 'pvp';
    state.activePvpContext = null;
    renderApp();
  });
}

function schedulePvpResult(
  ctx: PvpBattleContext,
  battleSession: TeamBattleSession,
  epoch: number
): void {
  clearPendingStageResult();
  const result = pvpManager.resolvePvpBattle(ctx, battleSession);
  pendingResultModalTimer = window.setTimeout(() => {
    pendingResultModalTimer = null;
    if (epoch !== activeBattleEpoch || state.screen !== 'battle') return;
    presentPvpResultModal(result);
  }, 600);
}

function startPvpBattleFlow(mode: PvpMode, opponent: PvpOpponentRecord): void {
  clearPendingStageResult();
  audioManager.stopBattleAudio();
  const started = pvpManager.startPvpBattle(mode, opponent);
  if (!started.ok) {
    showToast(`❌ ${started.error}`, 'error');
    return;
  }

  lastShownEnemyWandAlertSeq = 0;
  activeBattleEpoch += 1;
  deferredStageResult = null;
  displayedLogs = [];
  state.screen = 'battle';
  state.battleSource = 'pvp';
  state.activeStageId = null;
  state.activeDungeonRun = null;
  state.activeTowerFloor = null;
  state.activeBossRushRun = null;
  state.activePvpContext = started.context;
  state.mode = '2v2_grid';
  teamSession = started.session;
  teamSession.squadA.autoCastSignature = state.autoCastSig;
  session = null;
  currentSnap = teamSession.captureSnapshot();
  currentActiveFighterId = null;
  state.isPlaying = true;
  state.waitingForManualSig = false;
  battleViewState.isPartyPanelCollapsed = true;
  battleViewState.isLogPanelCollapsed = true;

  renderApp();
  startFirstTickWhenArenaBgReady(() => scheduleNextTick2v2());
}

function startBossRushBattle(opts: { isPractice: boolean }): void {
  clearPendingStageResult();
  audioManager.stopBattleAudio();
  if (!bossRushManager.isUnlocked()) return;
  if (!opts.isPractice) {
    const chk = bossRushManager.canStartOfficialRun();
    if (!chk.canStart) {
      showToast(chk.reason || 'ไม่สามารถท้าทายบอสได้', 'error');
      return;
    }
  }

  const battle = bossRushManager.createBossRushBattleSession({ isPractice: opts.isPractice });
  const boss = battle.boss;
  const bossMeta = HERO_MAP.get(boss.id) || ENEMY_MAP.get(boss.id);
  const bossElem = ELEMENT_MAP.get(boss.element);
  const playerTeam: LoadingHeroInfo[] = battle.session.squadA.fighters.map((f, idx) => {
    const el = ELEMENT_MAP.get(f.element);
    return {
      name: f.name,
      avatar: getFighterAvatarEmoji(f.id, f.element),
      element: f.element,
      elementName: el?.name,
      elementIcon: el?.icon,
      level: f.level,
      role: f.role,
      isMain: idx === 0,
    };
  });

  const enemyTeam: LoadingHeroInfo[] = [
    {
      name: boss.name,
      avatar: getFighterAvatarEmoji(boss.id, boss.element),
      element: boss.element,
      elementName: bossElem?.name,
      elementIcon: bossElem?.icon,
      level: boss.level,
      role: bossMeta?.role || 'Striker',
      isBoss: true,
    },
  ];

  const loadingData: BattleLoadingData = {
    stageTitle: `🔥 Boss Rush: ${boss.name}`,
    stageSubtitle: opts.isPractice
      ? '🧪 โหมดซ้อม (3v3 vs บอสยักษ์อมตะ • 10 รอบ)'
      : '⚔️ ศึกสะสมดาเมจประจำสัปดาห์ (3v3 vs บอสยักษ์อมตะ • 10 รอบ)',
    stageBadge: opts.isPractice ? '🔥 BOSS RUSH • PRACTICE' : '🔥 BOSS RUSH • TITAN TRIAL',
    playerTeam,
    enemyTeam,
    durationMs: 1750,
  };

  showBattleLoading(loadingData, () => {
    activeBattleEpoch++;
    deferredStageResult = null;
    state.activeStageId = null;
    state.activeDungeonRun = null;
    state.activeTowerFloor = null;
    state.activeBossRushRun = { isPractice: opts.isPractice, bossId: boss.id };
    state.battleSource = 'boss_rush';
    state.screen = 'battle';
    state.mode = '2v2_grid';

    teamSession = battle.session;
    teamSession.squadA.autoCastSignature = state.autoCastSig;
    session = null;
    currentSnap = teamSession.captureSnapshot();
    displayedLogs = [];
    currentActiveFighterId = null;

    state.isPlaying = true;
    state.waitingForManualSig = false;
    battleViewState.isPartyPanelCollapsed = true;
    battleViewState.isLogPanelCollapsed = true;

    renderApp();
    startFirstTickWhenArenaBgReady(() => scheduleNextTick2v2());
  });
}

function startTowerBattle(payload: TowerStartPayload): void {
  clearPendingStageResult();
  audioManager.stopBattleAudio();
  if (!towerManager.isUnlocked()) return;
  const towerQuota = towerManager.getDailyQuotaStatus();
  if (!towerQuota.canChallenge) {
    showToast('⏳ โควต้าพิชิตหอคอยวันนี้ครบ 5/5 แล้ว (ซื้อกุญแจหอคอยเพิ่มได้วันละ 2 ดอกที่ร้านค้าพรีเมียม)', 'error');
    return;
  }

  const floorDef = towerManager.getFloor(payload.floor);
  const save = saveManager.getData();
  const ownedIds = Object.keys(save.ownedHeroes);
  if (ownedIds.length < 2) {
    state.currentTab = 'incubator';
    renderApp();
    return;
  }

  const is3v3 = floorDef.battleMode === '3v3';
  const is2v2 = floorDef.battleMode === '2v2' || is3v3;
  const slotPairs = is3v3
    ? [
        { heroId: save.activeTeam3v3?.slot0?.heroId || save.activeTeam2v2?.slot0?.heroId || ownedIds[0], isMain: true },
        { heroId: save.activeTeam3v3?.slot1?.heroId || save.activeTeam2v2?.slot1?.heroId || ownedIds[1] || ownedIds[0], isMain: false },
        { heroId: save.activeTeam3v3?.slot2?.heroId || ownedIds[2] || ownedIds[0], isMain: false },
      ]
    : is2v2
    ? [
        { heroId: save.activeTeam2v2.slot0.heroId || ownedIds[0], isMain: true },
        { heroId: save.activeTeam2v2.slot1.heroId || ownedIds[1] || ownedIds[0], isMain: false },
      ]
    : [
        { heroId: save.activeTeam1v1.mainHeroId || ownedIds[0], isMain: true },
        { heroId: save.activeTeam1v1.backupHeroId || ownedIds[1] || ownedIds[0], isMain: false },
      ];

  const playerTeam: LoadingHeroInfo[] = [];
  for (const sp of slotPairs) {
    const meta = HERO_MAP.get(sp.heroId);
    if (!meta) continue;
    const el = ELEMENT_MAP.get(meta.element);
    playerTeam.push({
      name: meta.name,
      avatar: getFighterAvatarEmoji(sp.heroId, meta.element),
      element: meta.element,
      elementName: el?.name,
      elementIcon: el?.icon,
      level: save.ownedHeroes[sp.heroId]?.level || 1,
      role: meta.role,
      isMain: sp.isMain,
    });
  }

  const enemyTeam: LoadingHeroInfo[] = floorDef.enemies.map(en => {
    const eMeta = HERO_MAP.get(en.heroId) || ENEMY_MAP.get(en.heroId);
    const eElem = eMeta ? ELEMENT_MAP.get(eMeta.element) : null;
    return {
      name: eMeta?.name || en.heroId,
      avatar: getFighterAvatarEmoji(en.heroId, eMeta?.element),
      element: eMeta?.element || 'fire',
      elementName: eElem?.name,
      elementIcon: eElem?.icon,
      level: en.level,
      role: eMeta?.role,
      isBoss: floorDef.isZoneBoss || floorDef.isMiniBoss,
    };
  });

  const loadingData: BattleLoadingData = {
    stageTitle: `🗼 ${floorDef.name}`,
    stageSubtitle: `${floorDef.zone.name} (${floorDef.battleMode.toUpperCase()}) • ${floorDef.leylineRule.title}`,
    stageBadge: `🗼 TOWER ชั้นที่ ${floorDef.floor} • ${floorDef.battleMode.toUpperCase()}`,
    playerTeam,
    enemyTeam,
    durationMs: 1750,
  };

  showBattleLoading(loadingData, () => {
    activeBattleEpoch++;
    deferredStageResult = null;
    state.activeStageId = null;
    state.activeDungeonRun = null;
    state.activeTowerFloor = floorDef.floor;
    state.battleSource = 'tower';
    state.screen = 'battle';

    const battle = towerManager.createTowerBattle(floorDef.floor);
    displayedLogs = [];
    currentActiveFighterId = null;

    if (battle.is2v2) {
      state.mode = '2v2_grid';
      teamSession = battle.session as TeamBattleSession;
      teamSession.squadA.autoCastSignature = state.autoCastSig;
      session = null;
      currentSnap = teamSession.captureSnapshot();
    } else {
      state.mode = '1v1_tag';
      session = battle.session as BattleSession;
      session.teamA.autoCastSignature = state.autoCastSig;
      teamSession = null;
      currentSnap = session.captureSnapshot();
    }

    state.isPlaying = true;
    state.waitingForManualSig = false;
    battleViewState.isPartyPanelCollapsed = true;
    battleViewState.isLogPanelCollapsed = true;

    renderApp();
    startFirstTickWhenArenaBgReady(() => {
      if (battle.is2v2) scheduleNextTick2v2();
      else scheduleNextTick();
    });
  });
}

function startDungeonBattle(run: DungeonStartPayload): void {
  clearPendingStageResult();
  audioManager.stopBattleAudio();
  const check = dungeonManager.canEnterDungeon(run.dungeonId, run.floorId, new Date(), Boolean(run.isBonusRift));
  if (!check.canEnter) {
    showToast(`⚠️ ${check.reason || 'ไม่สามารถเข้าดันเจี้ยนได้'}`, 'error');
    return;
  }

  const dungeon = dungeonManager.getDungeon(run.dungeonId);
  const floor = dungeonManager.getFloor(run.dungeonId, run.floorId);
  if (!floor) return;

  const save = saveManager.getData();
  const ownedIds = Object.keys(save.ownedHeroes);
  if (ownedIds.length < 2) {
    showToast('🥚 กรุณาฟักไข่สัตว์ฮีโร่ให้ครบ 2 ตัวก่อนลงดันเจี้ยน!', 'gold');
    state.currentTab = 'incubator';
    renderApp();
    return;
  }

  const is3v3 = floor.battleMode === '3v3';
  const is2v2 = floor.battleMode === '2v2' || is3v3;
  if (is3v3 && ownedIds.length < 3) {
    showToast('🥚 ด่านโหมด 3v3 ต้องมีสัตว์ฮีโร่อย่างน้อย 3 ตัวในคลังก่อนครับ!', 'gold');
    state.currentTab = 'incubator';
    renderApp();
    return;
  }
  const t3 = save.activeTeam3v3;
  const slotPairs = is3v3
    ? [
        { heroId: t3?.slot0?.heroId || save.activeTeam2v2.slot0.heroId || ownedIds[0], isMain: true },
        { heroId: t3?.slot1?.heroId || save.activeTeam2v2.slot1.heroId || ownedIds[1], isMain: false },
        { heroId: t3?.slot2?.heroId || ownedIds[2] || ownedIds[1], isMain: false },
      ]
    : is2v2
    ? [
        { heroId: save.activeTeam2v2.slot0.heroId || ownedIds[0], isMain: true },
        { heroId: save.activeTeam2v2.slot1.heroId || ownedIds[1], isMain: false },
      ]
    : [
        { heroId: save.activeTeam1v1.mainHeroId || ownedIds[0], isMain: true },
        { heroId: save.activeTeam1v1.backupHeroId || ownedIds[1], isMain: false },
      ];

  const playerTeam: LoadingHeroInfo[] = [];
  for (const sp of slotPairs) {
    const meta = HERO_MAP.get(sp.heroId);
    if (!meta) continue;
    const el = ELEMENT_MAP.get(meta.element);
    playerTeam.push({
      name: meta.name,
      avatar: getFighterAvatarEmoji(sp.heroId, meta.element),
      element: meta.element,
      elementName: el?.name,
      elementIcon: el?.icon,
      level: save.ownedHeroes[sp.heroId]?.level || 1,
      role: meta.role,
      isMain: sp.isMain,
    });
  }

  const enemies = dungeonManager.resolveFloorEnemies(run.dungeonId, floor);
  const enemyTeam: LoadingHeroInfo[] = enemies.map(en => {
    const eMeta = HERO_MAP.get(en.heroId) || ENEMY_MAP.get(en.heroId);
    const eElem = eMeta ? ELEMENT_MAP.get(eMeta.element) : null;
    return {
      name: eMeta?.name || en.heroId,
      avatar: getFighterAvatarEmoji(en.heroId, eMeta?.element),
      element: eMeta?.element || 'fire',
      elementName: eElem?.name,
      elementIcon: eElem?.icon,
      level: en.level,
      role: eMeta?.role,
      isBoss: floor.tier >= 4,
    };
  });

  const waveTag =
    run.eggHuntMode === 'nest_expedition' ? ` • 🎲 ห้องที่ ${run.expeditionWave || 1}/3` : '';
  const modeLabelShort = is3v3 ? '3v3' : is2v2 ? '2v2 3×3' : '1v1';
  const loadingData: BattleLoadingData = {
    stageTitle: `${dungeon.icon} ${dungeon.name}: ${floor.name}${waveTag}`,
    stageSubtitle: `${floor.tierLabel} (${modeLabelShort}) • ${floor.ruleTag || dungeon.dropSummary}`,
    stageBadge: `🌀 DUNGEON ${floor.tierLabel}${is3v3 ? ' • 3v3' : is2v2 ? ' • 2v2' : ''}${waveTag}`,
    playerTeam,
    enemyTeam,
    durationMs: 1900,
  };

  showBattleLoading(loadingData, () => {
    activeBattleEpoch++;
    deferredStageResult = null;
    state.activeStageId = null;
    state.activeDungeonRun = run;
    activeProtectEggIntegrity = 100;
    state.battleSource = 'dungeon';
    state.screen = 'battle';

    const battle = dungeonManager.createDungeonBattle(run.dungeonId, run.floorId, {
      selectedElement: run.selectedElement,
      selectedScrollBranch: run.selectedScrollBranch,
      challengeModifiers: run.challengeModifiers,
      isBonusRift: run.isBonusRift,
      eggHuntMode: run.eggHuntMode,
      expeditionWave: run.expeditionWave || (run.eggHuntMode === 'nest_expedition' ? 1 : undefined),
      carryOverVitals: run.carryOverVitals,
    });
    displayedLogs = [];
    currentActiveFighterId = null;

    if (battle.is2v2) {
      state.mode = '2v2_grid';
      teamSession = battle.session as TeamBattleSession;
      teamSession.squadA.autoCastSignature = state.autoCastSig;
      session = null;
      currentSnap = teamSession.captureSnapshot();
    } else {
      state.mode = '1v1_tag';
      session = battle.session as BattleSession;
      session.teamA.autoCastSignature = state.autoCastSig;
      teamSession = null;
      currentSnap = session.captureSnapshot();
    }

    state.isPlaying = true;
    state.waitingForManualSig = false;
    battleViewState.isPartyPanelCollapsed = true;
    battleViewState.isLogPanelCollapsed = true;

    renderApp();
    startFirstTickWhenArenaBgReady(() => {
      if (battle.is2v2) scheduleNextTick2v2();
      else scheduleNextTick();
    });
  });
}

function startCampaignBattle(stageId: string, difficulty: CampaignDifficulty = 'normal') {
  clearPendingStageResult();
  audioManager.stopBattleAudio();
  if (difficulty === 'hard' && !campaignManager.isHardStageUnlocked(stageId)) {
    showToast('🔒 ต้องผ่านด่านนี้ในโหมดปกติครบ 3 ดาว (⭐⭐⭐) ก่อนจึงจะเข้าโหมดยากได้!', 'error');
    return;
  }
  const stage = campaignManager.getStageForDifficulty(stageId, difficulty);
  const save = saveManager.getData();
  const ownedIds = Object.keys(save.ownedHeroes);

  if (ownedIds.length < 2) {
    showToast('🥚 กรุณาฟักไข่สัตว์ฮีโร่ให้ครบ 2 ตัวใน "ตู้ฟักไข่" ก่อนออกผจญภัย!', 'gold');
    state.currentTab = 'incubator';
    renderApp();
    return;
  }

  if (
    !save.activeTeam1v1.mainHeroId ||
    !save.activeTeam1v1.backupHeroId ||
    save.activeTeam1v1.mainHeroId === save.activeTeam1v1.backupHeroId
  ) {
    showToast('⚔️ กรุณาตั้ง "ตัวหลัก (Main)" และ "ตัวสำรอง (Backup)" ในคลังสัตว์เลี้ยงให้ครบก่อนออกผจญภัย!', 'gold');
    state.currentTab = 'heroes';
    renderApp();
    return;
  }

  const is3v3 = stage?.battleMode === '3v3';
  const is2v2 = stage?.battleMode === '2v2';

  if (is3v3 && ownedIds.length < 3) {
    showToast('🥚 ด่านโหมด 3v3 ต้องมีสัตว์ฮีโร่อย่างน้อย 3 ตัว! กรุณาฟักไข่เพิ่มใน "ตู้ฟักไข่"', 'gold');
    state.currentTab = 'incubator';
    renderApp();
    return;
  }

  const slotPairs = is3v3
    ? [
        { heroId: save.activeTeam3v3?.slot0?.heroId || save.activeTeam2v2.slot0.heroId || ownedIds[0], isMain: true },
        { heroId: save.activeTeam3v3?.slot1?.heroId || save.activeTeam2v2.slot1.heroId || ownedIds[1], isMain: false },
        { heroId: save.activeTeam3v3?.slot2?.heroId || ownedIds[2], isMain: false },
      ]
    : is2v2
    ? [
        { heroId: save.activeTeam2v2.slot0.heroId, isMain: true },
        { heroId: save.activeTeam2v2.slot1.heroId, isMain: false },
      ]
    : [
        { heroId: save.activeTeam1v1.mainHeroId, isMain: true },
        { heroId: save.activeTeam1v1.backupHeroId, isMain: false },
      ];

  const mainHeroId = slotPairs[0].heroId;
  const mainMeta = HERO_MAP.get(mainHeroId);
  const mainElem = mainMeta ? ELEMENT_MAP.get(mainMeta.element) : null;

  const playerTeam: LoadingHeroInfo[] = [];
  for (const sp of slotPairs) {
    const meta = HERO_MAP.get(sp.heroId);
    if (!meta) continue;
    const el = ELEMENT_MAP.get(meta.element);
    playerTeam.push({
      name: meta.name,
      avatar: getFighterAvatarEmoji(sp.heroId, meta.element),
      element: meta.element,
      elementName: el?.name,
      elementIcon: el?.icon,
      level: save.ownedHeroes[sp.heroId]?.level || 1,
      role: meta.role,
      isMain: sp.isMain,
    });
  }

  const enemyTeam: LoadingHeroInfo[] = [];
  if (stage) {
    for (const en of stage.enemies) {
      const eMeta = HERO_MAP.get(en.heroId) || ENEMY_MAP.get(en.heroId);
      const eElem = eMeta ? ELEMENT_MAP.get(eMeta.element) : null;
      enemyTeam.push({
        name: eMeta?.name || en.heroId,
        avatar: getFighterAvatarEmoji(en.heroId, eMeta?.element),
        element: eMeta?.element || 'fire',
        elementName: eElem?.name,
        elementIcon: eElem?.icon,
        level: en.level,
        role: eMeta?.role,
        isBoss: Boolean(stage.isBossStage),
      });
    }
  }

  // คำนวณความได้เปรียบธาตุเทียบกับตัวหลัก / ตัวหน้าสุด
  let matchupText: string | undefined;
  let matchupType: 'advantage' | 'disadvantage' | 'neutral' = 'neutral';
  const firstEnemy = stage?.enemies[0];
  const firstEnemyMeta = firstEnemy ? (HERO_MAP.get(firstEnemy.heroId) || ENEMY_MAP.get(firstEnemy.heroId)) : null;
  if (mainMeta && firstEnemyMeta) {
    const mult = getElementMultiplier(mainMeta.element, firstEnemyMeta.element, 'A', 'actual');
    const firstEnemyElem = ELEMENT_MAP.get(firstEnemyMeta.element);
    if (mult > 1.0) {
      matchupType = 'advantage';
      matchupText = `🟢 ธาตุ${mainElem?.name || ''} ได้เปรียบธาตุ${firstEnemyElem?.name || ''} (+30% DMG)`;
    } else if (mult < 1.0) {
      matchupType = 'disadvantage';
      matchupText = `🔴 ธาตุ${mainElem?.name || ''} เสียเปรียบธาตุ${firstEnemyElem?.name || ''} (-15% DMG)`;
    } else {
      matchupType = 'neutral';
      matchupText = `⚖️ สภาวะธาตุสมดุล (×1.00)`;
    }
  }

  const modeLabelSub = is3v3 ? ' (3v3 SQUAD)' : is2v2 ? ' (2v2 3×3)' : '';
  const modeLabelBadge = is3v3 ? ' • 3v3' : is2v2 ? ' • 2v2' : '';

  const hardTag = difficulty === 'hard' ? ' 🔥 HARD' : '';
  const loadingData: BattleLoadingData = {
    stageTitle: stage ? `ศึกด่าน ${stage.chapter}-${stage.stageNumber}${hardTag}: ${stage.name}` : `ด่าน ${stageId}`,
    stageSubtitle: stage ? `บทที่ ${stage.chapter}${modeLabelSub}${difficulty === 'hard' ? ' • 🔥 โหมดยาก (Enrage เทิร์น 25)' : ''} • 🎓 ${stage.tutorialTopic || stage.description}` : undefined,
    stageBadge: stage ? `${difficulty === 'hard' ? '🔥 HARD' : '🗺️ CAMPAIGN'} ${stage.chapter}-${stage.stageNumber}${modeLabelBadge}` : '🗺️ CAMPAIGN',
    matchupText,
    matchupType,
    playerTeam,
    enemyTeam,
    durationMs: 2300, // หน่วงเวลาสมน้ำสมเนื้อ 2.3 วินาที เสมือนโหลดข้อมูลสังเวียน
  };

  showBattleLoading(loadingData, () => {
    activeBattleEpoch++;
    deferredStageResult = null;
    state.activeStageId = stageId;
    state.activeStageDifficulty = difficulty;
    state.battleSource = 'campaign';
    state.screen = 'battle';

    const battle = campaignManager.createCampaignBattle(stageId, undefined, difficulty);
    displayedLogs = [];
    currentActiveFighterId = null;

    if (battle.is2v2) {
      state.mode = '2v2_grid';
      teamSession = battle.session as TeamBattleSession;
      teamSession.squadA.autoCastSignature = state.autoCastSig;
      session = null;
      currentSnap = teamSession.captureSnapshot();
    } else {
      state.mode = '1v1_tag';
      session = battle.session as BattleSession;
      session.teamA.autoCastSignature = state.autoCastSig;
      teamSession = null;
      currentSnap = session.captureSnapshot();
    }

    state.isPlaying = true;
    state.waitingForManualSig = false;
    // Option A (Cinema Focus HUD): ยุบแผงปาร์ตี้และบันทึกการต่อสู้เป็นค่าเริ่มต้นเพื่อให้เวทีกลางเด่นที่สุด
    battleViewState.isPartyPanelCollapsed = true;
    battleViewState.isLogPanelCollapsed = true;

    renderApp();
    startFirstTickWhenArenaBgReady(() => scheduleNextTick());
  });
}

/** รอให้ภาพพื้นหลังสนามรบโหลดและถอดรหัสเสร็จ (สูงสุด 900ms) ก่อนเริ่มเทิร์นแรก */
function startFirstTickWhenArenaBgReady(startFn: () => void): void {
  const bgEl = document.querySelector<HTMLElement>('#arena-stage .arena-background-scenery');
  const bgUrl = bgEl?.getAttribute('data-bg');
  if (!bgUrl) {
    startFn();
    return;
  }
  const expectedBattle = session || teamSession;
  preloadArenaBackground(bgUrl, 900).then(() => {
    if ((session || teamSession) !== expectedBattle || !state.isPlaying) return;
    startFn();
  });
}

let lastRenderedCoreTab: NavTab | null = null;
const navHistoryStack: NavTab[] = [];
let isNavigatingBack = false;
let pendingForcedTourId: SpotlightTourId | null = null;

function tryActivatePendingChapterCutscene(): boolean {
  const pending = saveManager.getPendingChapterEndingCutscene();
  if (!pending) return false;
  if (!CHAPTER_ENDING_CUTSCENES[pending.chapter]) {
    saveManager.clearPendingChapterEndingCutscene();
    return false;
  }
  state.activeCutsceneChapter = pending.chapter;
  state.activeCutsceneNextStageId = pending.nextStageId;
  state.screen = 'chapter_cutscene';
  state.activeStageId = null;
  return true;
}

function enterCoreLoopFromIntro(): void {
  try {
    window.sessionStorage?.setItem(INTRO_SESSION_ACTIVE_KEY, '1');
  } catch {
    // Ignore storage issues
  }
  if (tryActivatePendingChapterCutscene()) {
    renderApp();
    return;
  }
  state.screen = 'core_loop';
  const onboard = saveManager.evaluateOnboardingState(state.currentTab);
  if (onboard.isActive && onboard.stepId === 'go_incubator') {
    state.currentTab = 'campaign';
  }
  renderApp();
}

function renderApp() {
  const app = document.getElementById('app');
  if (!app) return;

  stopAutoPlay();
  stopIncubatorTimer();
  closeBattleRetreatConfirmModal();
  closeAudioSettingsModal();
  cleanupBattleEvents?.();
  if (state.screen !== 'battle') {
    arenaCanvas.stop();
  }

  app.classList.toggle('is-core-shell', state.screen === 'core_loop');

  if (state.screen === 'splash') {
    lastRenderedCoreTab = null;
    app.innerHTML = renderStudioSplashHtml();
    bindStudioSplashEvents(app, () => {
      state.screen = 'title';
      renderApp();
    });
    return;
  }

  if (state.screen === 'title') {
    lastRenderedCoreTab = null;
    audioManager.stopSfx({ exceptIds: ['sfx_ui_click', 'sfx_ui_modal'] });
    audioManager.playBgm('bgm_hub_sanctuary');
    app.innerHTML = renderTitleScreenHtml();
    bindTitleScreenEvents(app, {
      onEnterGame: ({ playPrologue }) => {
        if (playPrologue) {
          state.screen = 'prologue';
          renderApp();
        } else {
          enterCoreLoopFromIntro();
        }
      },
      onRefreshTitle: () => {
        renderApp();
      },
    });
    return;
  }

  if (state.screen === 'prologue') {
    closeActiveInteractiveTour();
    lastRenderedCoreTab = null;
    audioManager.stopSfx({ exceptIds: ['sfx_ui_click', 'sfx_ui_modal'] });
    audioManager.playBgm('bgm_hub_sanctuary');
    const save = saveManager.getData();
    app.innerHTML = renderStoryPrologueHtml(save.playerName);
    bindStoryPrologueEvents(app, save.playerName, () => {
      saveManager.markIntroPrologueSeen();
      enterCoreLoopFromIntro();
    });
    return;
  }

  const getLatestUnlockedCampaignChapter = (): number => {
    const unlocked = campaignManager
      .getChapters()
      .filter(ch => campaignManager.isChapterUnlocked(ch.chapter));
    return unlocked.length > 0 ? unlocked[unlocked.length - 1].chapter : 1;
  };

  if (state.screen === 'chapter_cutscene') {
    lastRenderedCoreTab = null;
    audioManager.stopSfx({ exceptIds: ['sfx_ui_click', 'sfx_ui_modal'] });
    audioManager.playBgm(resolveChapterHubBgmTrack(state.activeCutsceneChapter || getLatestUnlockedCampaignChapter()));
    const save = saveManager.getData();
    const ch = state.activeCutsceneChapter || 1;
    const cutscene = CHAPTER_ENDING_CUTSCENES[ch];
    if (!cutscene) {
      saveManager.clearPendingChapterEndingCutscene();
      state.screen = 'core_loop';
      state.currentTab = 'campaign';
      renderApp();
      return;
    }
    app.innerHTML = renderChapterCutsceneHtml(cutscene, save.playerName);
    bindChapterCutsceneEvents(app, cutscene, save.playerName, () => {
      saveManager.markChapterEndingCutsceneSeen(ch);
      const nextStageId = state.activeCutsceneNextStageId;
      state.activeCutsceneChapter = null;
      state.activeCutsceneNextStageId = null;
      if (nextStageId) {
        const nextStage = campaignManager.getStage(nextStageId);
        if (nextStage) setActiveCampaignChapter(nextStage.chapter);
      }
      state.screen = 'core_loop';
      state.currentTab = 'campaign';
      renderApp();
    });
    return;
  }

  if (state.screen === 'core_loop') {
    if (tryActivatePendingChapterCutscene()) {
      renderApp();
      return;
    }
    const onboardInfo = saveManager.evaluateOnboardingState(state.currentTab);
    if (onboardInfo.justCompletedReward) {
      audioManager.playSfx('sfx_victory_fanfare');
      showToast(
        '🎓 ผ่านภารกิจด่าน 1-1 สำเร็จ! รับโบนัส +200 Gold และ +100 เสบียงสัตว์ (บทเรียนถัดไป: หลอมสร้าง, ตีบวก & สลักมนตรา)',
        'success'
      );
    }
    if (onboardInfo.justCompletedWorkshopReward) {
      audioManager.playSfx('sfx_victory_fanfare');
      showToast(
        '⚒️ ยินดีด้วย! จบหลักสูตรหลอมสร้าง ตีบวก และสลักมนตราครบทุกขั้นแล้ว รับ +150 Gold, +5 หินเสริมพลัง และ +15 ผงมนตรา!',
        'success'
      );
    }

    if (state.currentTab === 'sprites') {
      setActiveAdminTab('sprites');
      state.currentTab = 'admin';
    } else if (state.currentTab === 'audio_studio') {
      setActiveAdminTab('audio_studio');
      state.currentTab = 'admin';
    }

    const activeAdminSubTab: AdminSubTab | null =
      state.currentTab === 'admin' && isAdminUnlocked() ? getActiveAdminTab() : null;
    const preserveSameTabScroll = lastRenderedCoreTab !== null && lastRenderedCoreTab === state.currentTab;
    const preserveSpritesScroll =
      lastRenderedCoreTab === 'admin' && activeAdminSubTab === 'sprites';
    const preserveAudioScroll =
      lastRenderedCoreTab === 'admin' && activeAdminSubTab === 'audio_studio';
    const preserveExpeditionScroll = lastRenderedCoreTab === 'expedition' && state.currentTab === 'expedition';
    if (activeAdminSubTab !== 'audio_studio') {
      // หยุดเสียงค้างเฉพาะตอนสลับหน้าจอ/เปลี่ยนแท็บเท่านั้น (ห้ามตัดเสียงระหว่าง re-render หน้าเดิม เช่น คราฟท์สำเร็จ ตีบวกสำเร็จ สลักมนตรา ย่อยสลาย)
      if (!preserveSameTabScroll) {
        audioManager.stopSfx({
          exceptIds: [
            'sfx_ui_click',
            'sfx_ui_modal',
            'sfx_craft_success',
            'sfx_enhance_success',
            'sfx_enhance_fail',
            'sfx_enchant_cast',
            'sfx_salvage_dismantle',
            'sfx_upgrade_success',
            'sfx_egg_hatch',
          ],
        });
      }
      const bgmChapter =
        state.currentTab === 'campaign'
          ? getActiveCampaignChapter()
          : getLatestUnlockedCampaignChapter();
      audioManager.playBgm(resolveChapterHubBgmTrack(bgmChapter));
    }
    const coreTabScrollSnapshot = preserveSameTabScroll
      ? captureCoreTabScrollSnapshot(app.querySelector<HTMLElement>('#core-tab-content'))
      : null;
    if (preserveSpritesScroll) {
      captureStudioScrollState(app.querySelector<HTMLElement>('#core-tab-content'));
    }
    if (preserveAudioScroll) {
      captureAudioStudioScrollState(app.querySelector<HTMLElement>('#core-tab-content'));
    }
    if (preserveExpeditionScroll) {
      captureExpeditionScrollState(app.querySelector<HTMLElement>('#core-tab-content'));
    }
    // บันทึกประวัติหน้าเดิมอัตโนมัติเมื่อมีการเปลี่ยนหน้า (รองรับปุ่ม "← กลับ" จากทุกหน้าในเกม)
    if (lastRenderedCoreTab !== null && lastRenderedCoreTab !== state.currentTab) {
      if (!isNavigatingBack) {
        if (navHistoryStack[navHistoryStack.length - 1] !== lastRenderedCoreTab) {
          navHistoryStack.push(lastRenderedCoreTab);
          if (navHistoryStack.length > 12) navHistoryStack.shift();
        }
      }
      isNavigatingBack = false;
    }
    const previousNavTab: NavTab | null =
      navHistoryStack.length > 0 ? navHistoryStack[navHistoryStack.length - 1] : null;

    // บันทึกตำแหน่ง scroll ของเมนูด้านซ้ายก่อน re-render shell เพื่อไม่ให้ scrollbar เด้งขึ้นบนสุด
    captureSidebarScrollTop(app);
    persistActiveNavTab(state.currentTab);
    app.innerHTML = renderCoreShellHtml(state.currentTab, previousNavTab);

    bindHeaderEvents(
      app,
      (newTab) => {
        clearQuestCountdownTimer();
        if (!isWorkshopNavTab(newTab) || !isWorkshopNavTab(state.currentTab)) {
          clearWorkshopReturnTab();
        }
        if (newTab === 'inventory') {
          focusActionableInventoryItem();
        }
        state.currentTab = newTab;
        renderApp();
      },
      () => {
        renderApp();
      },
      {
        onGoBack: () => {
          const prev = navHistoryStack.pop();
          if (!prev) return;
          isNavigatingBack = true;
          clearQuestCountdownTimer();
          if (!isWorkshopNavTab(prev) || !isWorkshopNavTab(state.currentTab)) {
            clearWorkshopReturnTab();
          }
          state.currentTab = prev;
          renderApp();
        },
        onOpenPrologue: () => {
          state.screen = 'prologue';
          renderApp();
        },
        onGoTitleScreen: () => {
          try {
            window.sessionStorage?.removeItem(INTRO_SESSION_ACTIVE_KEY);
          } catch {
            // ignore
          }
          state.screen = 'title';
          renderApp();
        },
      }
    );

    const content = app.querySelector('#core-tab-content') as HTMLElement;
    if (!content) return;

    if (state.currentTab !== 'town') {
      stopTownSlideshowTimer();
    }
    if (state.currentTab === 'town') {
      content.innerHTML = renderTownHubViewHtml();
      bindTownHubEvents(
        content,
        (targetTab) => {
          clearQuestCountdownTimer();
          if (targetTab === 'inventory') {
            focusActionableInventoryItem();
          }
          state.currentTab = targetTab;
          renderApp();
        },
        () => renderApp()
      );
    } else if (state.currentTab === 'campaign') {
      content.innerHTML = renderCampaignViewHtml();
      bindCampaignEvents(
        content,
        (stageId, difficulty) => startCampaignBattle(stageId, difficulty),
        () => {
          state.currentTab = 'heroes';
          renderApp();
        },
        () => {
          state.currentTab = 'elements';
          renderApp();
        },
        (targetTab) => {
          state.currentTab = targetTab;
          renderApp();
        },
        () => renderApp()
      );
    } else if (state.currentTab === 'pvp') {
      content.innerHTML = renderPvpViewHtml();
      bindPvpEvents(
        content,
        (mode, opponent) => startPvpBattleFlow(mode, opponent),
        (targetTab) => {
          state.currentTab = targetTab;
          renderApp();
        },
        () => renderApp()
      );
    } else if (state.currentTab === 'dungeon') {
      content.innerHTML = renderDungeonViewHtml();
      bindDungeonEvents(
        content,
        (payload) => startDungeonBattle(payload),
        () => {
          state.currentTab = 'campaign';
          renderApp();
        },
        () => renderApp(),
        (payload) => {
          try {
            const res = dungeonManager.sweepDungeonFloor(payload.dungeonId, payload.floorId, {
              selectedElement: payload.selectedElement,
              selectedScrollBranch: payload.selectedScrollBranch,
            });
            renderApp();
            presentDungeonResultModal(res);
          } catch (err) {
            showToast(`⚠️ ${(err as Error).message || 'กวาดล้างไม่สำเร็จ'}`, 'error');
          }
        },
        () => {
          state.currentTab = 'heroes';
          renderApp();
        },
        () => {
          state.currentTab = 'elements';
          renderApp();
        }
      );
    } else if (state.currentTab === 'heroes') {
      if (lastRenderedCoreTab !== 'heroes') {
        setRosterFilterOpen(false);
      }
      content.innerHTML = renderHeroesViewHtml();
      bindHeroesEvents(
        content,
        () => renderApp(),
        (heroId) => {
          state.selectedSkillBoardHeroId = heroId;
          state.currentTab = 'skill_board';
          renderApp();
        }
      );
    } else if (state.currentTab === 'tower') {
      content.innerHTML = renderTowerViewHtml();
      bindTowerViewEvents(
        content,
        (payload) => startTowerBattle(payload),
        () => renderApp(),
        () => {
          state.currentTab = 'campaign';
          renderApp();
        },
        () => {
          state.currentTab = 'heroes';
          renderApp();
        },
        (elementId) => {
          state.selectedElementId = elementId;
          state.currentTab = 'elements';
          renderApp();
        },
        () => {
          state.currentTab = 'shop';
          renderApp();
        }
      );
    } else if (state.currentTab === 'boss_rush') {
      content.innerHTML = renderBossRushViewHtml();
      bindBossRushViewEvents(
        content,
        (opts) => startBossRushBattle(opts),
        () => renderApp(),
        () => {
          state.currentTab = 'campaign';
          renderApp();
        },
        () => {
          state.currentTab = 'heroes';
          renderApp();
        },
        (elementId) => {
          state.selectedElementId = elementId;
          state.currentTab = 'elements';
          renderApp();
        }
      );
    } else if (state.currentTab === 'quests') {
      content.innerHTML = renderQuestViewHtml();
      bindQuestViewEvents(
        content,
        () => renderApp(),
        (targetTab) => {
          state.currentTab = targetTab;
          renderApp();
        }
      );
    } else if (state.currentTab === 'shop') {
      content.innerHTML = renderShopViewHtml();
      bindShopViewEvents(content, () => renderApp());
    } else if (state.currentTab === 'inventory') {
      content.innerHTML = renderInventoryViewHtml();
      bindInventoryEvents(content, () => renderApp());
    } else if (state.currentTab === 'codex') {
      content.innerHTML = renderCodexViewHtml();
      bindCodexEvents(content, () => renderApp());
    } else if (state.currentTab === 'skill_board') {
      content.innerHTML = renderSkillBoardViewHtml(state.selectedSkillBoardHeroId);
      bindSkillBoardEvents(content, state.selectedSkillBoardHeroId || saveManager.getData().activeTeam1v1.mainHeroId, (newHeroId) => {
        state.selectedSkillBoardHeroId = newHeroId;
        renderApp();
      });
    } else if (state.currentTab === 'elements') {
      content.innerHTML = renderElementsViewHtml(state.selectedElementId);
      bindElementsViewEvents(content, (elemId) => {
        state.selectedElementId = elemId;
      });
    } else if (state.currentTab === 'incubator') {
      content.innerHTML = renderIncubatorViewHtml();
      bindIncubatorEvents(content, () => renderApp());
      startIncubatorTimer();
    } else if (state.currentTab === 'expedition') {
      content.innerHTML = renderExpeditionViewHtml();
      bindExpeditionViewEvents(
        content,
        () => renderApp(),
        () => {
          state.currentTab = 'campaign';
          renderApp();
        }
      );
      startExpeditionTimer();
    } else if (state.currentTab === 'research') {
      content.innerHTML = renderResearchViewHtml();
      bindResearchViewEvents(
        content,
        () => renderApp(),
        () => {
          state.currentTab = 'campaign';
          renderApp();
        },
        (shopTab, itemId) => {
          const catalogId = shopTab === 'premium' ? `prem_res_${itemId}` : `supply_res_${itemId}`;
          focusShopTabAndItem(shopTab, catalogId);
          state.currentTab = 'shop';
          renderApp();
        }
      );
      startResearchTimer();
    } else if (state.currentTab === 'sandbox') {
      renderSetupScreen(content);
    } else if (state.currentTab === 'admin') {
      content.innerHTML = renderAdminViewHtml();
      bindAdminViewEvents(content, {
        onStateChange: () => renderApp(),
        onExitToGame: () => {
          state.currentTab = 'town';
          renderApp();
        },
        onOpenSandbox: () => {
          state.currentTab = 'sandbox';
          renderApp();
        },
      });
    } else {
      const wsTab = navTabToWorkshopTab(state.currentTab);
      if (wsTab) {
        content.innerHTML = renderWorkshopPageHtml(wsTab);
        bindWorkshopPageEvents(
          content,
          () => renderApp(),
          (nextWsTab) => {
            state.currentTab = workshopTabToNavTab(nextWsTab);
            renderApp();
          },
          (backTab) => {
            state.currentTab = backTab as NavTab;
            renderApp();
          }
        );
      }
    }
    // แถบ “🧭 เส้นทางผู้อัญเชิญมือใหม่ (6 ขั้นรับรางวัล)” จะแสดงหลังจบหรือข้าม “คู่มือผู้อัญเชิญใหม่ (9 ขั้น)”
    // เพื่อไม่ให้ขึ้นแถบแนะนำซ้อนกัน 2 แถบและสั่งงานขัดแย้งกันเอง
    const isOnboardingCoachShowing = onboardInfo.isActive && state.currentTab !== 'admin';
    if (!isOnboardingCoachShowing) {
      const beginnerBannerHtml = renderBeginnerGuideBannerHtml(state.currentTab);
      if (beginnerBannerHtml) {
        content.insertAdjacentHTML('afterbegin', beginnerBannerHtml);
        bindBeginnerGuideBannerEvents(content, {
          onNavigateToTab: (targetTab, autoTourId) => {
            pendingForcedTourId = autoTourId || null;
            state.currentTab = targetTab;
            renderApp();
          },
          onStateChange: () => renderApp(),
        });
      }
    }

    if (pendingForcedTourId) {
      const forcedId = pendingForcedTourId;
      pendingForcedTourId = null;
      window.setTimeout(() => {
        startInteractiveTour(forcedId, { force: true, onComplete: () => renderApp() });
      }, 220);
    } else if (state.screen === 'core_loop' && !isOnboardingCoachShowing) {
      maybeAutoStartTourForTab(state.currentTab, () => renderApp());
    }

    if (onboardInfo.isActive && state.currentTab !== 'admin') {
      const coachHtml = renderOnboardingCoachBarHtml(onboardInfo, state.currentTab);
      if (coachHtml) {
        content.insertAdjacentHTML('afterbegin', coachHtml);
      }

      const focusBtn = content.querySelector<HTMLButtonElement>('#btn-onboarding-focus-action');
      focusBtn?.addEventListener('click', () => {
        audioManager.playSfx('sfx_ui_click');
        const save = saveManager.getData();
        const ownedIds = Object.keys(save.ownedHeroes);

        if (onboardInfo.stepId === 'level_up_hero' && ownedIds.length > 0) {
          const heroId = save.activeTeam1v1.mainHeroId || ownedIds[0];
          setPetViewMode('collection', heroId);
        } else if (onboardInfo.stepId === 'assign_team' && ownedIds.length > 0) {
          const needMain = !save.activeTeam1v1.mainHeroId || !save.ownedHeroes[save.activeTeam1v1.mainHeroId];
          const targetId = needMain
            ? ownedIds[0]
            : ownedIds.find(id => id !== save.activeTeam1v1.mainHeroId) || ownedIds[0];
          setPetViewMode('collection', targetId);
        } else if (onboardInfo.stepId === 'equip_skill' && ownedIds.length > 0) {
          const heroId = save.activeTeam1v1.mainHeroId || ownedIds[0];
          setPetViewMode('detail', heroId);
          setPetDetailTab('skills');
        } else if (onboardInfo.stepId === 'craft_accessory') {
          openWorkshopItemForOnboarding('craft');
        } else if (onboardInfo.stepId === 'enhance_accessory') {
          openWorkshopItemForOnboarding('enhance');
        } else if (onboardInfo.stepId === 'enchant_accessory') {
          openWorkshopItemForOnboarding('enchant');
        }

        const shouldForceRefreshCurrentTab =
          onboardInfo.targetTab === 'heroes' ||
          onboardInfo.targetTab === 'workshop_craft' ||
          onboardInfo.targetTab === 'workshop_enhance' ||
          onboardInfo.targetTab === 'workshop_enchant';

        if (state.currentTab !== onboardInfo.targetTab || shouldForceRefreshCurrentTab) {
          state.currentTab = onboardInfo.targetTab as NavTab;
          renderApp();
          setTimeout(() => {
            const targetEl = app.querySelector<HTMLElement>('.onboarding-spotlight-target');
            targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 80);
          return;
        }

        const targetEl = app.querySelector<HTMLElement>('.onboarding-spotlight-target');
        targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });

      const skipBtn = content.querySelector<HTMLButtonElement>('#btn-onboarding-skip-all');
      skipBtn?.addEventListener('click', () => {
        audioManager.playSfx('sfx_ui_click');
        saveManager.skipOnboardingTutorial();
        showToast('⏭️ ข้ามระบบฝึกสอนผู้อัญเชิญแล้ว ขอให้สนุกกับการผจญภัย!', 'info');
        renderApp();
      });
    }

    if (state.currentTab !== 'admin') {
      applyOnboardingSpotlightInDom(app, onboardInfo);
    }

    restoreSidebarScrollTop(app);
    lastRenderedCoreTab = state.currentTab;
    if (coreTabScrollSnapshot) {
      restoreCoreTabScrollSnapshot(coreTabScrollSnapshot, app.querySelector<HTMLElement>('#core-tab-content'));
    }
    if (preserveSpritesScroll) {
      restoreStudioScrollState(app.querySelector<HTMLElement>('#core-tab-content'), {
        restorePage: true,
        restoreModal: true,
      });
    }
    if (preserveAudioScroll) {
      restoreAudioStudioScrollState(app.querySelector<HTMLElement>('#core-tab-content'));
    }
    if (preserveExpeditionScroll) {
      restoreExpeditionScrollState(app.querySelector<HTMLElement>('#core-tab-content'));
    }

    // แสดง Modal ฉลองปลดล็อกโหมดใหม่เมื่อเพิ่งผ่านด่านเงื่อนไขแล้วกลับสู่หน้าจอหลัก
    openFeatureUnlockModalIfPending((targetTab) => {
      audioManager.playSfx('sfx_ui_click');
      state.currentTab = targetTab;
      renderApp();
    });

    if (state.currentTab !== 'admin' && !onboardInfo.isActive) {
      maybeOpenLoginAnnouncementPopup({
        onNavigate: (targetTab) => {
          state.currentTab = targetTab;
          renderApp();
        },
        onDataChanged: () => renderApp(),
      });
    }
  } else {
    stopTownSlideshowTimer();
    lastRenderedCoreTab = null;
    renderBattleScreen(app);
  }
}

/* ============================================================================
 * STEP 1.2: COMPACT SANDBOX TEAM & SKILL SETUP SCREEN (1v1 / 2v2 / 3v3)
 * ============================================================================ */

const expandedSandboxSlots = new Set<string>();
const SKILL_NAME_MAP = new Map(SKILLS.map(s => [s.id, s]));

function renderSetupScreen(container: HTMLElement) {
  const isGridMode = state.mode === '2v2_grid';
  const is3v3Mode = isGridMode && state.sandboxTeamSize === 3;
  const activeSlotCount = is3v3Mode ? 3 : 2;
  const slotIndices = is3v3Mode ? ([0, 1, 2] as const) : ([0, 1] as const);

  const renderSlotCard = (side: 'A' | 'B', slotIdx: 0 | 1 | 2) => {
    const heroId = side === 'A' ? state.teamAHeroes[slotIdx] : state.teamBHeroes[slotIdx];
    const hero = HERO_MAP.get(heroId) ?? HEROES[0];
    const rawSkillIds = side === 'A' ? state.teamASkills[slotIdx] : state.teamBSkills[slotIdx];
    const skillIds = sanitizeSkillLoadout(rawSkillIds, hero.defaultSkills, false, hero.element);
    if (side === 'A') state.teamASkills[slotIdx] = skillIds;
    else state.teamBSkills[slotIdx] = skillIds;

    const el = ELEMENT_MAP.get(hero.element)!;
    const stats = computeHeroStats(heroId);
    const sigCfg = getSignatureConfig(hero.rarity as Rarity);
    const slotKey = `${side}-${slotIdx}`;
    const isExpanded = expandedSandboxSlots.has(slotKey);

    const posLabel = isGridMode
      ? `#${slotIdx + 1}`
      : slotIdx === 0
      ? 'หลัก'
      : 'สำรอง';

    const heroOptionsHtml = HEROES.map(h => {
      const hEl = ELEMENT_MAP.get(h.element);
      const selected = h.id === heroId ? 'selected' : '';
      return `<option value="${h.id}" ${selected}>[${h.rarity}] ${h.name} (${hEl?.icon ?? ''}${hEl?.name ?? h.element} • ${h.role})</option>`;
    }).join('');

    // Quick Position Bar for 2v2 / 3v3 (Inline 1-click Row + Lane pills)
    let compactPosHtml = '';
    if (isGridMode) {
      const pos = side === 'A' ? state.teamAPositions[slotIdx] : state.teamBPositions[slotIdx];
      const isTankOk = hero.role === 'Tank' && pos.row === 'front';
      const isStrikerOk = hero.role === 'Striker' && pos.row === 'front';
      const isAssOk = hero.role === 'Assassin' && pos.row === 'mid';
      const isCtrlOk = hero.role === 'Controller' && (pos.row === 'mid' || pos.row === 'back');
      const isSupOk = hero.role === 'Supporter' && pos.row === 'back';
      const isAffinityActive = isTankOk || isStrikerOk || isAssOk || isCtrlOk || isSupOk;
      const prefLabel = hero.preferredRow === 'front' ? 'หน้า' : hero.preferredRow === 'back' ? 'หลัง' : 'กลาง';
      const rowOrder: GridRow[] = side === 'A' ? ['back', 'mid', 'front'] : ['front', 'mid', 'back'];
      const rowName: Record<GridRow, string> = { front: 'หน้า', mid: 'กลาง', back: 'หลัง' };
      const laneName = ['บน', 'กลาง', 'ล่าง'];

      compactPosHtml = `
        <div class="sbx-pos-bar">
          <div class="sbx-pill-group" title="เลือกแถวยืน (หน้า / กลาง / หลัง)">
            <span class="sbx-pill-label">แถว:</span>
            ${rowOrder
              .map(
                r => `
              <button type="button" class="sbx-pos-btn${pos.row === r ? ' active' : ''}" data-side="${side}" data-slot="${slotIdx}" data-row="${r}" data-col="${pos.col}">
                ${rowName[r]}
              </button>
            `
              )
              .join('')}
          </div>
          <div class="sbx-pill-group" title="เลือกลำดับเลนมุมลึก (บน / กลาง / ล่าง)">
            <span class="sbx-pill-label">เลน:</span>
            ${[0, 1, 2]
              .map(
                c => `
              <button type="button" class="sbx-pos-btn is-lane${pos.col === c ? ' active' : ''}" data-side="${side}" data-slot="${slotIdx}" data-row="${pos.row}" data-col="${c}">
                ${laneName[c]}
              </button>
            `
              )
              .join('')}
          </div>
          <span class="sbx-affinity-pill ${isAffinityActive ? 'is-ok' : ''}" title="แนะนำสำหรับสาย ${hero.role}: แถว${prefLabel}">
            ${isAffinityActive ? '✨ ตรงสาย' : `แนะนำ: ${prefLabel}`}
          </span>
        </div>
      `;
    }

    // Compact 4-Skill Summary Chips
    const skillChipsHtml = [0, 1, 2, 3]
      .map(sIdx => {
        const sid = skillIds[sIdx] ?? hero.defaultSkills[sIdx];
        const sk = SKILL_NAME_MAP.get(sid);
        if (!sk) return '';
        const isSame = sk.element === hero.element;
        const tierTag = sid.endsWith('_aoe') ? 'AOE' : sk.tier;
        return `<span class="sbx-skill-chip${isSame ? ' is-same' : ''}" title="${sk.description}">[${tierTag}] ${sk.name}</span>`;
      })
      .join('');

    // Collapsible Skill & Ability Editor Drawer (only rendered when expanded!)
    let editorDrawerHtml = '';
    if (isExpanded) {
      const totalBranchCounts = new Map<string, number>();
      for (const sid of skillIds) {
        const b = getSkillBranch(sid);
        totalBranchCounts.set(b, (totalBranchCounts.get(b) ?? 0) + 1);
      }
      const quotaBadgesHtml = Array.from(totalBranchCounts.entries())
        .map(([bId, cnt]) => {
          const bInfo = BRANCH_MAP.get(bId);
          const name = bInfo?.shortName ?? bId;
          const isFull = cnt >= MAX_SKILLS_PER_BRANCH;
          return `<span class="sbx-quota-chip${isFull ? ' is-full' : ''}">${name} ${cnt}/${MAX_SKILLS_PER_BRANCH}</span>`;
        })
        .join('');

      const skillSelectsHtml = [0, 1, 2, 3]
        .map(sIdx => {
          const currentSkillId = skillIds[sIdx] ?? hero.defaultSkills[sIdx];
          const otherBranchCounts = new Map<string, number>();
          skillIds.forEach((sid, idx) => {
            if (idx !== sIdx) {
              const b = getSkillBranch(sid);
              otherBranchCounts.set(b, (otherBranchCounts.get(b) ?? 0) + 1);
            }
          });

          const optgroupsHtml = SKILL_BRANCHES.map(branch => {
            const branchSkills = SKILLS.filter(
              sk => getBranchIdForSkill(sk.id, sk.element) === branch.id
            );
            const branchCountInOthers = otherBranchCounts.get(branch.id) ?? 0;
            const isBranchFullInOthers = branchCountInOthers >= MAX_SKILLS_PER_BRANCH;

            const options = branchSkills
              .map(sk => {
                const isSameElem = sk.element === hero.element;
                const effChance = Math.round(sk.baseChance * (isSameElem ? 1.2 : 1) * 100);
                const sel = sk.id === currentSkillId ? 'selected' : '';
                const isWeakBlocked = isSkillWeakAgainstHero(heroId, sk.id);
                const isOffElemHighBlocked =
                  sk.element !== 'neutral' &&
                  sk.element !== hero.element &&
                  (sk.id.endsWith('_aoe') || sk.tier === 'L');
                const duplicateSlotIdx = skillIds.findIndex((sid, idx) => idx !== sIdx && sid === sk.id);
                const isDuplicate = duplicateSlotIdx !== -1;
                const isOverBranchLimit =
                  !isDuplicate && !isWeakBlocked && !isOffElemHighBlocked && sk.id !== currentSkillId && isBranchFullInOthers;

                const isDisabled = isWeakBlocked || isOffElemHighBlocked || isDuplicate || isOverBranchLimit;
                let statusSuffix = '';
                if (isWeakBlocked) statusSuffix = ' 🚫แพ้ทาง';
                else if (isOffElemHighBlocked) statusSuffix = ' 🔒เฉพาะธาตุ';
                else if (isDuplicate) statusSuffix = ` ⛔ซ้ำช่อง${duplicateSlotIdx + 1}`;
                else if (isOverBranchLimit) statusSuffix = ' 🔒เต็มโควตา';

                const spCost = getSkillSpCost(sk.tier);
                const tierLabel = sk.id.endsWith('_aoe') ? 'AOE' : sk.tier;
                return `<option value="${sk.id}" ${sel} ${isDisabled ? 'disabled' : ''}>[${tierLabel}] ${sk.name} (${spCost}SP | ${effChance}%${isSameElem ? '★' : ''} | ×${sk.damageMult})${statusSuffix}</option>`;
              })
              .join('');
            return `<optgroup label="${branch.label}">${options}</optgroup>`;
          }).join('');

          return `
            <div class="sbx-skill-select-row">
              <span class="sbx-slot-num">${sIdx + 1}</span>
              <select class="skill-select sbx-skill-select" data-side="${side}" data-slot="${slotIdx}" data-skill-idx="${sIdx}">
                ${optgroupsHtml}
              </select>
            </div>
          `;
        })
        .join('');

      editorDrawerHtml = `
        <div class="sbx-editor-drawer">
          <div class="sbx-drawer-ability">
            <div>✨ <b>${hero.ability.name}:</b> ${hero.ability.description}</div>
            <div class="sbx-drawer-sig">🔥 <b>ไม้ตาย ${hero.signatureName}:</b> ×${sigCfg.damageMult} (เกจ ${sigCfg.startGauge}, +${sigCfg.gainPerTurn}/เทิร์น)</div>
          </div>
          <div class="sbx-preset-strip">
            <button type="button" class="btn btn-xs preset-btn" data-side="${side}" data-slot="${slotIdx}" data-preset="default">🔄 ค่าเริ่มต้น</button>
            <button type="button" class="btn btn-xs preset-btn" data-side="${side}" data-slot="${slotIdx}" data-preset="martial">🥋 กระบวนท่า</button>
            <button type="button" class="btn btn-xs preset-btn" data-side="${side}" data-slot="${slotIdx}" data-preset="medical">💚 พยาบาล</button>
            <button type="button" class="btn btn-xs preset-btn" data-side="${side}" data-slot="${slotIdx}" data-preset="trick">🎭 เล่ห์กล</button>
            <button type="button" class="btn btn-xs preset-btn" data-side="${side}" data-slot="${slotIdx}" data-preset="catalyst">⚡ เร่งพลัง</button>
            <button type="button" class="btn btn-xs preset-btn" data-side="${side}" data-slot="${slotIdx}" data-preset="secret">📜 วิชาลับ</button>
            <span class="sbx-quota-wrap">${quotaBadgesHtml}</span>
          </div>
          <div class="sbx-skill-selects-grid">
            ${skillSelectsHtml}
          </div>
        </div>
      `;
    }

    return `
      <div class="sbx-slot-card${isExpanded ? ' is-expanded' : ''}">
        <div class="sbx-card-top">
          <span class="sbx-slot-tag">${posLabel}</span>
          <select class="hero-select sbx-hero-select" data-side="${side}" data-slot="${slotIdx}">
            ${heroOptionsHtml}
          </select>
          <span class="sbx-elem-pill" style="background:${el.color}; color:${el.textColor}; border-color:${el.borderColor};">
            ${el.icon} ${hero.rarity} • ${hero.role}
          </span>
          <button type="button" class="btn btn-xs btn-outline-secondary sbx-toggle-drawer-btn" data-slot-key="${slotKey}">
            ${isExpanded ? '▲ ซ่อน' : '⚙️ สกิล'}
          </button>
        </div>

        <div class="sbx-card-meta-row">
          <div class="sbx-mini-stats">
            <span>HP <b>${Math.round(stats.maxHp)}</b></span>
            <span>ATK <b>${Math.round(stats.atk)}</b></span>
            <span>DEF <b>${Math.round(stats.def)}</b></span>
            <span>SPD <b>${Math.round(stats.spd)}</b></span>
            <span>CRI <b>${stats.cri.toFixed(0)}%</b></span>
          </div>
          <div class="sbx-tribe-chip">${getTribeInfo((hero as any).tribe).badgeHtml}</div>
        </div>

        ${compactPosHtml}

        <div class="sbx-skills-summary" data-slot-key="${slotKey}" title="คลิกเพื่อปรับสกิล 4 ช่อง">
          ${skillChipsHtml}
        </div>

        ${editorDrawerHtml}
      </div>
    `;
  };

  const renderTeamResonanceInline = (side: 'A' | 'B') => {
    if (!isGridMode) return '';
    const ids = (side === 'A' ? state.teamAHeroes : state.teamBHeroes).slice(0, activeSlotCount);
    const r = computeTeamTribeResonance(
      (HERO_MAP.get(ids[0]) as any)?.tribe,
      (HERO_MAP.get(ids[1]) as any)?.tribe
    );
    if (!r) return '';
    return `<span class="sbx-resonance-pill ${r.mode === 'same_tribe' ? 'is-same' : 'is-mixed'}" title="${r.description}">${r.icon} ${r.title}</span>`;
  };

  container.innerHTML = `
    <div class="sbx-compact-page">
      <header class="sbx-topbar">
        <div class="sbx-topbar-left">
          <div class="sbx-title-group">
            <h2>🥊 Sandbox Battle</h2>
            <div class="mode-toggle-group sbx-mode-group">
              <button type="button" class="mode-btn ${!isGridMode ? 'active' : ''}" id="btn-mode-1v1-setup">🥊 1v1</button>
              <button type="button" class="mode-btn ${isGridMode && !is3v3Mode ? 'active' : ''}" id="btn-mode-2v2-setup">⚔️ 2v2</button>
              <button type="button" class="mode-btn ${is3v3Mode ? 'active' : ''}" id="btn-mode-3v3-setup">🛡️ 3v3</button>
            </div>
          </div>
          <div class="sbx-checks-inline">
            <label class="sbx-check-label">
              <input type="checkbox" id="chk-setup-autocast" ${state.autoCastSig ? 'checked' : ''} />
              <span>Auto ไม้ตาย</span>
            </label>
            <label class="sbx-check-label">
              <input type="checkbox" id="chk-setup-pause-sig" ${state.pauseOnSigReady ? 'checked' : ''} />
              <span>หยุดรอไม้ตาย</span>
            </label>
          </div>
        </div>
        <div class="sbx-topbar-actions">
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-sandbox-tribe-guide" title="คู่มือระบบ 7 เผ่า">📘 7 เผ่า</button>
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-random-both">🎲 สุ่มทั้งคู่</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-start-battle-top">⚔️ เริ่มต่อสู้ (${is3v3Mode ? '3v3' : isGridMode ? '2v2' : '1v1'})</button>
        </div>
      </header>

      <div class="sbx-teams-grid">
        <section class="sbx-team-col is-player">
          <div class="sbx-team-col-head">
            <div class="sbx-team-title-row">
              <span class="sbx-team-dot is-a"></span>
              <h3>ทีมผู้เล่น (Team A)</h3>
              ${renderTeamResonanceInline('A')}
            </div>
            <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-random-a">🎲 สุ่มทีม</button>
          </div>
          <div class="sbx-slots-stack">
            ${slotIndices.map(idx => renderSlotCard('A', idx)).join('')}
          </div>
        </section>

        <section class="sbx-team-col is-enemy">
          <div class="sbx-team-col-head">
            <div class="sbx-team-title-row">
              <span class="sbx-team-dot is-b"></span>
              <h3>ทีมศัตรู (Team B)</h3>
              ${renderTeamResonanceInline('B')}
            </div>
            <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-random-b">🎲 สุ่มทีม</button>
          </div>
          <div class="sbx-slots-stack">
            ${slotIndices.map(idx => renderSlotCard('B', idx)).join('')}
          </div>
        </section>
      </div>
    </div>
  `;

  // Toggle skill drawer
  container.querySelectorAll<HTMLElement>('.sbx-toggle-drawer-btn, .sbx-skills-summary').forEach(el => {
    el.addEventListener('click', () => {
      const key = el.dataset.slotKey;
      if (!key) return;
      if (expandedSandboxSlots.has(key)) expandedSandboxSlots.delete(key);
      else expandedSandboxSlots.add(key);
      renderSetupScreen(container);
    });
  });

  // Bind hero select
  container.querySelectorAll<HTMLSelectElement>('.hero-select').forEach(sel => {
    sel.addEventListener('change', () => {
      const side = sel.dataset.side as 'A' | 'B';
      const slot = Number(sel.dataset.slot) as 0 | 1 | 2;
      const newHeroId = sel.value;
      const h = HERO_MAP.get(newHeroId)!;
      if (side === 'A') {
        state.teamAHeroes[slot] = newHeroId;
        state.teamASkills[slot] = [...h.defaultSkills];
      } else {
        state.teamBHeroes[slot] = newHeroId;
        state.teamBSkills[slot] = [...h.defaultSkills];
      }
      renderSetupScreen(container);
    });
  });

  // Bind skill select
  container.querySelectorAll<HTMLSelectElement>('.skill-select').forEach(sel => {
    sel.addEventListener('change', () => {
      const side = sel.dataset.side as 'A' | 'B';
      const slot = Number(sel.dataset.slot) as 0 | 1 | 2;
      const sIdx = Number(sel.dataset.skillIdx);
      const newSkillId = sel.value;
      const heroId = side === 'A' ? state.teamAHeroes[slot] : state.teamBHeroes[slot];
      const hero = HERO_MAP.get(heroId)!;
      const currentList = side === 'A' ? state.teamASkills[slot] : state.teamBSkills[slot];

      const skObj = SKILL_NAME_MAP.get(newSkillId);
      const isWeakBlocked = isSkillWeakAgainstHero(heroId, newSkillId);
      const isOffElemHigh = Boolean(
        skObj && skObj.element !== 'neutral' && skObj.element !== hero.element && (skObj.id.endsWith('_aoe') || skObj.tier === 'L')
      );
      const isDuplicate = currentList.some((id, idx) => idx !== sIdx && id === newSkillId);
      const newBranch = getSkillBranch(newSkillId);
      const branchCountInOthers = currentList.filter(
        (id, idx) => idx !== sIdx && getSkillBranch(id) === newBranch
      ).length;

      if (isWeakBlocked || isOffElemHigh || isDuplicate || branchCountInOthers >= MAX_SKILLS_PER_BRANCH) {
        if (isWeakBlocked) showToast('🚫 ไม่สามารถใส่สกิลที่มีธาตุแพ้ทางตัวละครได้', 'error');
        else if (isOffElemHigh) showToast('🔒 สกิลระดับ L / AOE สวมใส่ได้เฉพาะสัตว์เลี้ยงที่ธาตุตรงกันเท่านั้น', 'error');
        renderSetupScreen(container);
        return;
      }

      if (side === 'A') state.teamASkills[slot][sIdx] = newSkillId;
      else state.teamBSkills[slot][sIdx] = newSkillId;
      renderSetupScreen(container);
    });
  });

  // Bind preset buttons
  container.querySelectorAll<HTMLButtonElement>('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const side = btn.dataset.side as 'A' | 'B';
      const slot = Number(btn.dataset.slot) as 0 | 1 | 2;
      const preset = btn.dataset.preset!;
      const heroId = side === 'A' ? state.teamAHeroes[slot] : state.teamBHeroes[slot];
      const h = HERO_MAP.get(heroId)!;
      const elemL = `${h.element}_l`;
      const elemM1 = `${h.element}_m1`;
      let newSkills = [...h.defaultSkills];
      if (preset === 'martial') newSkills = [elemL, elemM1, 'martial_l', 'martial_m2'];
      else if (preset === 'medical') newSkills = [elemL, elemM1, 'medical_l', 'medical_m1'];
      else if (preset === 'trick') newSkills = [elemL, elemM1, 'trick_l', 'trick_m1'];
      else if (preset === 'catalyst') newSkills = [elemL, elemM1, 'catalyst_l', 'catalyst_m1'];
      else if (preset === 'secret') newSkills = [elemL, elemM1, 'secret_l', 'secret_m2'];
      if (side === 'A') state.teamASkills[slot] = newSkills;
      else state.teamBSkills[slot] = newSkills;
      renderSetupScreen(container);
    });
  });

  const randomizeTeam = (side: 'A' | 'B') => {
    const shuffled = [...HEROES].sort(() => Math.random() - 0.5);
    const h0 = shuffled[0];
    const h1 = shuffled[1];
    const h2 = shuffled[2];
    if (side === 'A') {
      state.teamAHeroes = [h0.id, h1.id, h2.id];
      state.teamASkills = [[...h0.defaultSkills], [...h1.defaultSkills], [...h2.defaultSkills]];
      state.teamAPositions = [
        { row: (h0.preferredRow as GridRow) || 'front', col: 0 },
        { row: (h1.preferredRow as GridRow) || 'mid', col: 1 },
        { row: (h2.preferredRow as GridRow) || 'back', col: 2 },
      ];
    } else {
      state.teamBHeroes = [h0.id, h1.id, h2.id];
      state.teamBSkills = [[...h0.defaultSkills], [...h1.defaultSkills], [...h2.defaultSkills]];
      state.teamBPositions = [
        { row: (h0.preferredRow as GridRow) || 'front', col: 0 },
        { row: (h1.preferredRow as GridRow) || 'mid', col: 1 },
        { row: (h2.preferredRow as GridRow) || 'back', col: 2 },
      ];
    }
  };

  container.querySelector('#btn-sandbox-tribe-guide')?.addEventListener('click', () => {
    openTribeGuideModal(true);
  });
  container.querySelector('#btn-random-a')?.addEventListener('click', () => {
    randomizeTeam('A');
    renderSetupScreen(container);
  });
  container.querySelector('#btn-random-b')?.addEventListener('click', () => {
    randomizeTeam('B');
    renderSetupScreen(container);
  });
  container.querySelector('#btn-random-both')?.addEventListener('click', () => {
    randomizeTeam('A');
    randomizeTeam('B');
    renderSetupScreen(container);
  });

  // Bind compact row/lane buttons
  container.querySelectorAll<HTMLButtonElement>('.sbx-pos-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const side = btn.dataset.side as 'A' | 'B';
      const slot = Number(btn.dataset.slot) as 0 | 1 | 2;
      const row = btn.dataset.row as GridRow;
      const col = Number(btn.dataset.col);
      if (side === 'A') state.teamAPositions[slot] = { row, col };
      else state.teamBPositions[slot] = { row, col };
      renderSetupScreen(container);
    });
  });

  container.querySelector('#btn-mode-1v1-setup')?.addEventListener('click', () => {
    state.mode = '1v1_tag';
    state.sandboxTeamSize = 2;
    renderSetupScreen(container);
  });
  container.querySelector('#btn-mode-2v2-setup')?.addEventListener('click', () => {
    state.mode = '2v2_grid';
    state.sandboxTeamSize = 2;
    renderSetupScreen(container);
  });
  container.querySelector('#btn-mode-3v3-setup')?.addEventListener('click', () => {
    state.mode = '2v2_grid';
    state.sandboxTeamSize = 3;
    renderSetupScreen(container);
  });

  container.querySelector<HTMLInputElement>('#chk-setup-autocast')?.addEventListener('change', e => {
    state.autoCastSig = (e.target as HTMLInputElement).checked;
  });
  container.querySelector<HTMLInputElement>('#chk-setup-pause-sig')?.addEventListener('change', e => {
    state.pauseOnSigReady = (e.target as HTMLInputElement).checked;
  });

  const startBattle = () => {
    state.battleSource = 'sandbox';
    state.activeStageId = null;

    const count = state.mode === '2v2_grid' && state.sandboxTeamSize === 3 ? 3 : 2;
    const teamAIds = state.teamAHeroes.slice(0, count);
    const teamBIds = state.teamBHeroes.slice(0, count);

    const buildLoadingTeam = (ids: string[]): LoadingHeroInfo[] =>
      ids
        .map((id, idx) => {
          const h = HERO_MAP.get(id);
          if (!h) return null;
          const el = ELEMENT_MAP.get(h.element);
          return {
            name: h.name,
            avatar: getFighterAvatarEmoji(h.id, h.element),
            element: h.element,
            elementName: el?.name,
            elementIcon: el?.icon,
            level: 1,
            isMain: idx === 0,
          } as LoadingHeroInfo;
        })
        .filter((x): x is LoadingHeroInfo => Boolean(x));

    const loadingData: BattleLoadingData = {
      stageTitle: is3v3Mode
        ? 'สนามรบ 3v3 กระดานยุทธวิธี'
        : isGridMode
        ? 'สนามรบ 2v2 กระดานยุทธวิธี'
        : 'สนามประลอง 1v1 Tag Relay',
      stageSubtitle: 'ปาร์ตี้ฝ่ายเรา vs ศัตรู • ทดสอบระบบธาตุ ตำแหน่ง และสกิล',
      stageBadge: is3v3Mode ? '🛡️ 3v3 TRIO' : isGridMode ? '⚔️ 2v2 DUO' : '🥊 1v1 TAG',
      playerTeam: buildLoadingTeam(teamAIds),
      enemyTeam: buildLoadingTeam(teamBIds),
      durationMs: 1400,
    };

    for (const opp of teamBIds) {
      codexManager.registerSeenHero(opp);
    }

    showBattleLoading(loadingData, () => {
      initBattleSession();
      state.screen = 'battle';
      renderApp();
    });
  };

  container.querySelector('#btn-start-battle-top')?.addEventListener('click', startBattle);
}

/* ============================================================================
 * STEP 1.3 - 1.5: GRAYBOX BATTLE ARENA, VISUAL FEEDBACK & CONTROLS
 * ============================================================================ */

function initBattleSession() {
  activeBattleEpoch++;
  deferredStageResult = null;
  stopAutoPlay();
  const save = saveManager.getData();
  const count = state.mode === '2v2_grid' && state.sandboxTeamSize === 3 ? 3 : 2;
  const heroesA = state.teamAHeroes.slice(0, count);
  const heroesB = state.teamBHeroes.slice(0, count);
  const skillsA = state.teamASkills.slice(0, count);
  const skillsB = state.teamBSkills.slice(0, count);
  const posA = state.teamAPositions.slice(0, count);
  const posB = state.teamBPositions.slice(0, count);
  const accA = heroesA.map(id => computeHeroEquippedAccessoryStats(id, save));

  if (state.mode === '2v2_grid') {
    teamSession = new TeamBattleSession(heroesA, heroesB, {
      enableSkillEffects: true,
      enableSameElementBonus: true,
      enableAbilities: true,
      forcedElementAdvantage: 'actual',
      teamAPositions: posA,
      teamBPositions: posB,
      customSkillsA: skillsA,
      customSkillsB: skillsB,
      skillLevelsA: save.skillLevels,
      accessoryStatsA: accA,
    });
    teamSession.squadA.autoCastSignature = state.autoCastSig;
    session = null;
    currentSnap = teamSession.captureSnapshot();
  } else {
    session = new BattleSession(heroesA as [string, string], heroesB as [string, string], {
      enableSkillEffects: true,
      enableSameElementBonus: true,
      enableAbilities: true,
      forcedElementAdvantage: 'actual',
      customSkillsA: skillsA as [string[], string[]],
      customSkillsB: skillsB as [string[], string[]],
      skillLevelsA: save.skillLevels,
      accessoryStatsA: accA,
    });
    session.teamA.autoCastSignature = state.autoCastSig;
    currentSnap = session.captureSnapshot();
    teamSession = null;
  }
  displayedLogs = [];
  currentActiveFighterId = null;
  isAnimatingTurn = false;
  state.waitingForManualSig = false;
  state.isPlaying = true;
  // Option A (Cinema Focus HUD): ยุบแผงปาร์ตี้และบันทึกการต่อสู้เป็นค่าเริ่มต้นเพื่อให้เวทีกลางเด่นที่สุด
  battleViewState.isPartyPanelCollapsed = true;
  battleViewState.isLogPanelCollapsed = true;
}

function isPlayerSigReady(): boolean {
  if (state.mode === '2v2_grid') {
    if (!teamSession || teamSession.winner) return false;
    return teamSession.squadA.fighters.some(f => {
      if (f.hp <= 0 || f.gauge < 100) return false;
      const blocked = f.effects.some(e => e.type === 'stun' || e.type === 'freeze' || e.type === 'silence' || e.type === 'sleep' || e.type === 'petrify');
      return !blocked;
    });
  }
  if (!session || !currentSnap || currentSnap.winner) return false;
  const activeA = currentSnap.teamA.fighters[currentSnap.teamA.activeIndex];
  if (activeA.hp <= 0) return false;
  const isStunned = activeA.effects.some(e => e.type === 'stun' || e.type === 'freeze');
  if (isStunned) return false;
  return activeA.gauge >= 100;
}

/**
 * คืนรายการ heroId ของฝั่งผู้เล่นที่ "ถึงเทิร์นที่ต้องใช้ท่าไม้ตายจริงแล้ว" ในขณะนี้
 * เพื่อไม่ให้ปุ่มท่าไม้ตาย active ก่อนเทิร์นของตัวเองจะมาถึง
 */
function getSigTurnReadyHeroIds(): string[] {
  if (!currentSnap || currentSnap.winner) return [];
  if (state.mode === '2v2_grid') {
    return currentSnap.teamA.fighters
      .filter(f => {
        if (f.hp <= 0 || f.gauge < 100) return false;
        const isStunned = f.effects.some(e => e.type === 'stun' || e.type === 'freeze');
        if (isStunned) return false;
        // ใน 2v2: active เฉพาะตอนถึงคิวแอ็กชันของตัวละครนี้ หรือตอนหยุดรอคำสั่งผู้เล่น
        if (isAnimatingTurn) return currentActiveFighterId === f.id;
        return !state.isPlaying || currentActiveFighterId === f.id;
      })
      .map(f => f.id);
  }

  const activeA = currentSnap.teamA.fighters[currentSnap.teamA.activeIndex];
  if (!activeA || activeA.hp <= 0 || activeA.gauge < 100) return [];
  const isStunned = activeA.effects.some(e => e.type === 'stun' || e.type === 'freeze');
  if (isStunned) return [];

  // ใน 1v1: ห้าม active ระหว่างอนิเมชันเทิร์นของศัตรู หรือตอนที่ยังไม่ได้เข้าสู่จังหวะรอสั่งใช้ท่าไม้ตาย
  if (state.waitingForManualSig) return [activeA.id];
  if (isAnimatingTurn) return currentActiveFighterId === activeA.id ? [activeA.id] : [];
  if (!state.isPlaying) return [activeA.id];
  return [];
}

let cleanupBattleEvents: (() => void) | null = null;

function renderBattleScreen(container: HTMLElement) {
  cleanupBattleEvents?.();

  if (state.mode === '2v2_grid') {
    if (!teamSession) initBattleSession();
  } else {
    if (!session || !currentSnap) initBattleSession();
  }

  const stageInfo =
    state.battleSource === 'campaign' && state.activeStageId
      ? campaignManager.getStageForDifficulty(state.activeStageId, state.activeStageDifficulty)
      : null;

  const dungeonInfo =
    state.battleSource === 'dungeon' && state.activeDungeonRun
      ? {
          dungeon: dungeonManager.getDungeon(state.activeDungeonRun.dungeonId),
          floor: dungeonManager.getFloor(state.activeDungeonRun.dungeonId, state.activeDungeonRun.floorId),
        }
      : null;

  const towerFloorInfo =
    state.battleSource === 'tower' && state.activeTowerFloor
      ? towerManager.getFloor(state.activeTowerFloor)
      : null;

  const bossRushInfo =
    state.battleSource === 'boss_rush' && state.activeBossRushRun
      ? bossRushManager.getCurrentBoss()
      : null;

  const stageTitle = stageInfo
    ? `ศึกด่าน ${stageInfo.chapter}-${stageInfo.stageNumber}${state.activeStageDifficulty === 'hard' ? ' 🔥 HARD' : ''}: ${stageInfo.name}`
    : state.battleSource === 'pvp' && state.activePvpContext
    ? `⚔️ PvP: vs ${state.activePvpContext.opponent.name} (${state.activePvpContext.mode === 'theme_cup' ? 'ถ้วยสมดุล' : state.activePvpContext.mode === 'friend_duel' ? 'ท้าดวลเพื่อน' : 'ลีกแรงก์'})`
    : towerFloorInfo
    ? `🗼 ${towerFloorInfo.name}`
    : bossRushInfo
    ? `🔥 Boss Rush: ${bossRushInfo.name}`
    : dungeonInfo?.floor
    ? `${dungeonInfo.dungeon.icon} ${dungeonInfo.dungeon.name} (${dungeonInfo.floor.tierLabel})${
        state.activeDungeonRun?.eggHuntMode === 'nest_expedition'
          ? ` • ห้องที่ ${state.activeDungeonRun.expeditionWave || 1}/3`
          : ''
      }`
    : state.mode === '2v2_grid'
    ? 'สนามรบ 2v2 กระดานยุทธวิธี 3x3 (Tactical Grid Arena)'
    : 'สนามประลอง 1v1 Tag Relay (Wild Heroes Arena)';

  const stageSubtitle = stageInfo
    ? `โหมด ${state.mode === '2v2_grid' ? '2v2 Grid' : '1v1 Tag'} • 🎓 ${stageInfo.tutorialTopic}`
    : towerFloorInfo
    ? `${towerFloorInfo.zone.name} • ${towerFloorInfo.leylineRule.icon} ${towerFloorInfo.leylineRule.title}`
    : bossRushInfo
    ? `${state.activeBossRushRun?.isPractice ? '🧪 โหมดซ้อม' : '⚔️ สะสมดาเมจ'} • ${bossRushInfo.mechanicsSummary}`
    : dungeonInfo?.floor
    ? `${dungeonInfo.floor.name} • ${dungeonInfo.floor.ruleTag || dungeonInfo.dungeon.dropSummary}`
    : 'ปาร์ตี้ฝ่ายเรา vs ศัตรู • ทดสอบระบบธาตุ สกิล 4 ช่อง และไม้ตาย';

  const stageTypeBadge = stageInfo
    ? (state.activeStageDifficulty === 'hard' ? '🔥 CAMPAIGN HARD' : '🗺️ CAMPAIGN')
    : state.battleSource === 'pvp'
    ? (state.activePvpContext?.mode === 'theme_cup' ? '⚖️ PVP THEME CUP' : state.activePvpContext?.mode === 'friend_duel' ? '🤝 FRIEND DUEL' : '⚔️ PVP RANKED')
    : towerFloorInfo
    ? `🗼 TOWER ชั้นที่ ${towerFloorInfo.floor} • ${towerFloorInfo.battleMode.toUpperCase()}`
    : bossRushInfo
    ? `🔥 BOSS RUSH • ${state.activeBossRushRun?.isPractice ? 'PRACTICE' : 'TITAN'}`
    : dungeonInfo?.floor
    ? `🌀 DUNGEON ${dungeonInfo.floor.tierLabel}`
    : state.mode === '2v2_grid'
    ? '⚔️ 2v2 GRID'
    : '🥊 1v1 TAG';

  let party: BattleFighterViewData[] = [];
  let enemies: BattleFighterViewData[] = [];
  let logs: any[] = [];
  let winner: CombatSide | 'draw' | null = null;
  let roundOrTurn = 0;
  let swapCooldown = 0;

  if (state.mode === '2v2_grid' && teamSession) {
    const data = adapt2v2BattleData(teamSession, currentSnap);
    party = data.party;
    enemies = data.enemies;
    logs = displayedLogs;
    winner = currentSnap ? currentSnap.winner : (teamSession.winner === 'DRAW' ? 'draw' : teamSession.winner);
    roundOrTurn = teamSession.round;
  } else if (session && currentSnap) {
    const data = adapt1v1BattleData(session, currentSnap);
    party = data.party;
    enemies = data.enemies;
    logs = displayedLogs;
    winner = currentSnap.winner;
    roundOrTurn = session.turn;
    swapCooldown = currentSnap.teamA.swapCooldown;
  }

  applyStageBossFlagsToEnemies(enemies);

  const activeHero =
    party.find(p => p.isActive && !p.isKo) ||
    party.find(p => !p.isKo) ||
    party.find(p => p.isActive) ||
    party[0] ||
    null;

  // Auto-select active hero in party panel if not selected
  if (!battleViewState.selectedPartyMemberId && activeHero) {
    battleViewState.selectedPartyMemberId = activeHero.id;
  }

  // Synchronize state options into battleViewState
  battleViewState.speed = state.speed;
  battleViewState.autoCastSig = state.autoCastSig;
  battleViewState.pauseOnSigReady = state.pauseOnSigReady;
  battleViewState.wandState = session?.wandStateA ?? teamSession?.wandStateA ?? null;
  battleViewState.battleSource = state.battleSource;
  battleViewState.activeStageId = state.battleSource === 'campaign' ? state.activeStageId : null;

  const config: BattleLayoutConfig = {
    stageTitle,
    stageSubtitle,
    stageTypeBadge,
    roundOrTurn,
    maxRoundsOrTurns: state.battleSource === 'boss_rush' ? BOSS_RUSH_MAX_ROUNDS : 100,
    party,
    enemies,
    logs,
    winner,
    activeFighterId: activeHero?.id,
    mode: state.mode,
    swapCooldown,
    chapter: stageInfo?.chapter || towerFloorInfo?.zone.chapterLink,
    stageId: state.battleSource === 'campaign' ? state.activeStageId : null,
    dungeonId:
      state.battleSource === 'pvp'
        ? 'pvp_sanctuary_arena'
        : state.battleSource === 'tower'
        ? 'tower_eclipsed_spire'
        : state.battleSource === 'boss_rush'
        ? 'boss_rush_arena'
        : state.battleSource === 'dungeon'
        ? state.activeDungeonRun?.dungeonId || null
        : null,
    isBossRush: state.battleSource === 'boss_rush',
    bossRushTotalDamage: teamSession?.bossRushTotalDamage ?? 0,
    bossRushPhase: teamSession?.bossRushPhase ?? 1,
    teamAResonance: state.mode === '2v2_grid' ? (currentSnap?.teamA.tribeResonance ?? teamSession?.squadA.tribeResonance ?? null) : null,
    teamBResonance: state.mode === '2v2_grid' ? (currentSnap?.teamB.tribeResonance ?? teamSession?.squadB.tribeResonance ?? null) : null,
  };

  container.innerHTML = renderBattleViewHtml(config, battleViewState);
  initArenaCanvas('arena-stage');

  const activeDungeonFloor =
    state.battleSource === 'dungeon' && state.activeDungeonRun
      ? dungeonManager.getFloor(state.activeDungeonRun.dungeonId, state.activeDungeonRun.floorId)
      : undefined;
  const isDungeonBoss = Boolean(
    state.battleSource === 'dungeon' &&
      (state.activeDungeonRun?.dungeonId === 'spirit_shrine' ||
        (activeDungeonFloor && activeDungeonFloor.tier >= 4))
  );
  const stageBgmTrack = resolveStageBgmTrack({
    chapter: stageInfo?.chapter || towerFloorInfo?.zone.chapterLink,
    stageId: state.battleSource === 'campaign' ? state.activeStageId : null,
    battleSource:
      state.battleSource === 'tower' || state.battleSource === 'boss_rush'
        ? 'dungeon'
        : state.battleSource === 'pvp'
          ? 'pvp'
          : state.battleSource,
    isBoss: Boolean(
      stageInfo?.isBossStage ||
        isDungeonBoss ||
        towerFloorInfo?.isZoneBoss ||
        towerFloorInfo?.isMiniBoss ||
        state.battleSource === 'boss_rush'
    ),
  });
  if (winner) {
    audioManager.stopBattleAudio({ keepResultJingle: true });
  } else {
    audioManager.playBgm(stageBgmTrack);
  }
  if (
    roundOrTurn <= 1 &&
    displayedLogs.length === 0 &&
    !winner &&
    lastBattleStartSfxEpoch !== activeBattleEpoch
  ) {
    lastBattleStartSfxEpoch = activeBattleEpoch;
    audioManager.playSfx('sfx_battle_start');
  }

  cleanupBattleEvents = bindBattleViewEvents(container, {
    onSpeedChange: (spd) => {
      state.speed = spd;
      battleViewState.speed = spd;
    },
    onPlayPauseToggle: () => {
      state.isPlaying = battleViewState.isPlaying;
      state.waitingForManualSig = false;
      updateArenaUI();
      if (state.isPlaying) {
        if (state.mode === '2v2_grid') scheduleNextTick2v2();
        else scheduleNextTick();
      } else {
        stopAutoPlay();
      }
    },
    onStepTurn: () => {
      state.isPlaying = false;
      battleViewState.isPlaying = false;
      state.waitingForManualSig = false;
      stopAutoPlay();
      if (state.mode === '2v2_grid') {
        if (!isAnimatingTurn) {
          void executeAndAnimate2v2Round();
        }
      } else {
        if (!isAnimatingTurn) {
          void executeAndAnimateSingleTurn();
        }
      }
    },
    onRestartBattle: () => {
      clearPendingStageResult();
      if (state.battleSource === 'campaign' && state.activeStageId) {
        startCampaignBattle(state.activeStageId, state.activeStageDifficulty);
      } else if (state.battleSource === 'dungeon' && state.activeDungeonRun) {
        startDungeonBattle(state.activeDungeonRun);
      } else if (state.battleSource === 'tower' && state.activeTowerFloor) {
        startTowerBattle({ floor: state.activeTowerFloor });
      } else if (state.battleSource === 'boss_rush' && state.activeBossRushRun) {
        startBossRushBattle({ isPractice: state.activeBossRushRun.isPractice });
      } else {
        initBattleSession();
        renderBattleScreen(container);
      }
    },
    onRetreat: () => {
      if (document.getElementById('battle-retreat-confirm-backdrop')) return;
      const isMatchFinished = Boolean(getCurrentBattleWinner());
      const wasPlayingBeforePrompt = !isMatchFinished && state.isPlaying && !state.waitingForManualSig;

      if (state.isPlaying) {
        state.isPlaying = false;
        battleViewState.isPlaying = false;
      }
      stopAutoPlay();
      syncBattlePlayPauseDom();

      // ชะลอ Result Modal ที่รอเปิดไว้ชั่วคราว เพื่อไม่ให้เด้งซ้อนทับกล่องยืนยันออกจากสนาม
      let hadPendingResultTimer = false;
      if (pendingResultModalTimer !== null) {
        window.clearTimeout(pendingResultModalTimer);
        pendingResultModalTimer = null;
        hadPendingResultTimer = true;
      }

      const currentTurnOrRound = state.mode === '2v2_grid' ? teamSession?.round : session?.turn;
      openBattleRetreatConfirmModal(container, {
        battleSource: state.battleSource,
        stageTitle,
        mode: state.mode,
        isMatchFinished,
        turnOrRound: currentTurnOrRound,
        onCancel: () => {
          if (state.screen !== 'battle') return;
          if (wasPlayingBeforePrompt && !getCurrentBattleWinner()) {
            state.isPlaying = true;
            battleViewState.isPlaying = true;
            syncBattlePlayPauseDom();
            if (!isAnimatingTurn) {
              if (state.mode === '2v2_grid') scheduleNextTick2v2();
              else scheduleNextTick();
            }
            return;
          }
          if ((hadPendingResultTimer || deferredStageResult) && state.battleSource === 'campaign' && deferredStageResult) {
            const pending = deferredStageResult;
            deferredStageResult = null;
            presentStageResultModal(pending.stageId, pending.result);
          }
        },
        onConfirm: () => {
          const surrenderedActiveMatch = !Boolean(getCurrentBattleWinner());
          if (session && !session.winner) {
            session.winner = 'B';
          }
          if (teamSession && !teamSession.winner) {
            teamSession.winner = 'B';
          }
          activeBattleEpoch++;
          isAnimatingTurn = false;
          state.isPlaying = false;
          battleViewState.isPlaying = false;
          state.waitingForManualSig = false;
          clearPendingStageResult();
          stopAutoPlay();
          arenaCanvas.stop();
          if (state.battleSource === 'campaign') {
            state.screen = 'core_loop';
            state.currentTab = 'campaign';
            state.activeStageId = null;
          } else if (state.battleSource === 'dungeon') {
            state.screen = 'core_loop';
            state.currentTab = 'dungeon';
            state.activeDungeonRun = null;
          } else if (state.battleSource === 'tower') {
            state.screen = 'core_loop';
            state.currentTab = 'tower';
            state.activeTowerFloor = null;
          } else if (state.battleSource === 'boss_rush') {
            state.screen = 'core_loop';
            state.currentTab = 'boss_rush';
            state.activeBossRushRun = null;
          } else if (state.battleSource === 'pvp') {
            state.screen = 'core_loop';
            state.currentTab = 'pvp';
            state.activePvpContext = null;
          } else {
            state.screen = 'core_loop';
            state.currentTab = 'sandbox';
          }
          renderApp();
          if (surrenderedActiveMatch) {
            showToast('🏳️ ยอมแพ้การต่อสู้และกลับสู่หน้าหลักแล้ว', 'info');
          }
        },
      });
    },
    onModeToggle: (mode) => {
      state.mode = mode;
      renderApp();
    },
    onOpenSettings: () => {
      openAudioSettingsModal();
    },
    onSelectMember: () => {
      updateArenaUI();
    },
    onSelectPartyFighter: () => {
      updateArenaUI();
    },
    onTargetEnemy: () => {
      updateArenaUI();
    },
    onClearTarget: () => {
      updateArenaUI();
    },
    onSwitchLogTab: () => {
      updateArenaUI();
    },
    onClearLogs: () => {
      displayedLogs = [];
      if (state.mode === '2v2_grid' && teamSession) {
        teamSession.logs = [];
      } else if (session) {
        session.logs = [];
      }
      updateArenaUI();
    },
    onCastSignature: () => {
      if (state.mode === '1v1_tag') {
        if (!session || !currentSnap || currentSnap.winner) return;
        const activeA = currentSnap.teamA.fighters[currentSnap.teamA.activeIndex];
        if (activeA.gauge < 100) return;
        session.teamA.queuedSignature = !session.teamA.queuedSignature;
        if (state.waitingForManualSig && session.teamA.queuedSignature) {
          state.waitingForManualSig = false;
          state.isPlaying = true;
          updateArenaUI();
          if (!isAnimatingTurn) {
            void executeAndAnimateSingleTurn();
          }
          return;
        }
        updateArenaUI();
      } else if (state.mode === '2v2_grid') {
        if (!teamSession || teamSession.winner) return;
        if (!isPlayerSigReady()) return;
        teamSession.squadA.queuedSignature = !teamSession.squadA.queuedSignature;
        if (state.waitingForManualSig && teamSession.squadA.queuedSignature) {
          state.waitingForManualSig = false;
          state.isPlaying = true;
          updateArenaUI();
          if (!isAnimatingTurn) {
            void executeAndAnimate2v2Round();
          }
          return;
        }
        updateArenaUI();
      }
    },
    onTriggerWandCommand: () => {
      const renderWandImpacts = (
        res: { impacts?: Array<{ side: 'A' | 'B'; fighterName: string; damage?: number; healed?: number; shieldGained?: number; elementMult?: number; elementId?: string; appliedCc?: string; resistedCc?: string; ko?: boolean }>; winnerTriggered?: boolean },
        snap: { teamA: TeamSnapshot; teamB: TeamSnapshot; winner: 'A' | 'B' | 'draw' | null },
        latestLog: TurnEvent | undefined,
        activeSessionObj: BattleSession | TeamBattleSession
      ) => {
        currentSnap = snap;
        applySnapshotBarsToDOM(currentSnap);
        for (const imp of res.impacts || []) {
          const box =
            getArenaFighterBox(imp.side, imp.fighterName, currentSnap) ??
            document.getElementById(imp.side === 'A' ? 'arena-fighter-A' : 'arena-fighter-B');
          if (!box) continue;
          if (imp.damage && imp.damage > 0) {
            triggerHitImpactSpark(box, 'normal', 260, imp.elementId || 'neutral');
            spawnFloatingCombatNumber(box, {
              side: imp.side,
              value: imp.damage,
              kind: 'damage',
              element: imp.elementId,
              elemMult: imp.elementMult,
              subLabel: '🪄 พลังคทา',
            });
          }
          if (imp.healed && imp.healed > 0) {
            triggerHealGlow(box, 720);
            spawnFloatingCombatNumber(box, {
              side: imp.side,
              value: imp.healed,
              kind: 'heal',
              subLabel: '💚 ฟื้นฟูคทา',
            });
          }
          if (imp.shieldGained && imp.shieldGained > 0) {
            triggerStatusCCOverlay(box, 'shield', 850);
            spawnFloatingCombatNumber(box, {
              side: imp.side,
              value: imp.shieldGained,
              kind: 'shield',
              subLabel: '🛡️ เกราะ 1 เทิร์น',
            });
          }
          if (imp.appliedCc) {
            triggerStatusCCOverlay(box, 'debuff', 900);
          } else if (imp.resistedCc) {
            triggerStatusCCOverlay(box, 'shield', 700);
          }
          if (imp.ko) {
            triggerKoDramaticExit(box, imp.elementId || 'neutral', 500);
          }
        }
        if (latestLog) appendCombatLog(latestLog);
        updateArenaUI();

        if (res.winnerTriggered) {
          stopAutoPlay();
          const epoch = activeBattleEpoch;
          if (state.battleSource === 'campaign' && state.activeStageId) {
            scheduleCampaignVictoryOrDefeat(state.activeStageId, activeSessionObj, epoch);
          } else if (state.battleSource === 'tower' && state.activeTowerFloor) {
            scheduleTowerVictoryOrDefeat(state.activeTowerFloor, activeSessionObj, epoch);
          } else if (state.battleSource === 'pvp' && state.activePvpContext && activeSessionObj instanceof TeamBattleSession) {
            schedulePvpResult(state.activePvpContext, activeSessionObj, epoch);
          } else if (state.battleSource === 'dungeon' && state.activeDungeonRun) {
            scheduleDungeonVictoryOrDefeat(state.activeDungeonRun, activeSessionObj, epoch);
          } else {
            audioManager.stopBattleAudio();
            audioManager.playSfx('sfx_victory_fanfare');
          }
        }
      };

      if (state.mode === '1v1_tag' && session && !session.winner) {
        const prevLen = session.logs.length;
        const res = session.triggerWandCommand();
        showToast(res.message, res.success ? 'success' : 'info');
        if (res.success) {
          audioManager.playSfx('sfx_buff');
          if (session.wandStateA) audioManager.startWandTheme(session.wandStateA.wandId);
          battleViewState.wandState = session.wandStateA ? { ...session.wandStateA } : null;
          syncArenaWandVisualEffect(battleViewState.wandState);
          const aBox = document.getElementById('arena-fighter-A');
          if (aBox) {
            triggerBuffWave(aBox, 750, 'item');
            arenaCanvas.spawnBuffParticles(aBox, 'item');
          }
          const latestLog = session.logs.length > prevLen ? session.logs[session.logs.length - 1] : undefined;
          renderWandImpacts(res, session.captureSnapshot(), latestLog, session);
        }
      } else if (state.mode === '2v2_grid' && teamSession && !teamSession.winner) {
        const prevLen = teamSession.logs.length;
        const res = teamSession.triggerWandCommand();
        showToast(res.message, res.success ? 'success' : 'info');
        if (res.success) {
          audioManager.playSfx('sfx_buff');
          if (teamSession.wandStateA) audioManager.startWandTheme(teamSession.wandStateA.wandId);
          battleViewState.wandState = teamSession.wandStateA ? { ...teamSession.wandStateA } : null;
          syncArenaWandVisualEffect(battleViewState.wandState);
          document.querySelectorAll<HTMLElement>('.arena-unit-box.side-player:not(.is-ko)').forEach((box) => {
            triggerBuffWave(box, 750, 'item');
            arenaCanvas.spawnBuffParticles(box, 'item');
          });
          const latestLog = teamSession.logs.length > prevLen ? teamSession.logs[teamSession.logs.length - 1] : undefined;
          renderWandImpacts(res, teamSession.captureSnapshot(), latestLog, teamSession);
        }
      }
    },
    onSwapHero: () => {
      if (state.mode === '1v1_tag') {
        if (!session || !currentSnap || currentSnap.winner) return;
        if (!session.canSwap(session.teamA)) return;
        session.teamA.queuedSwap = !session.teamA.queuedSwap;
        updateArenaUI();
      }
    },
    onToggleAutoBattle: (en) => {
      battleViewState.autoBattle = en;
      if (en && !state.isPlaying) {
        state.isPlaying = true;
        battleViewState.isPlaying = true;
        if (state.mode === '2v2_grid') scheduleNextTick2v2();
        else scheduleNextTick();
      }
      updateArenaUI();
    },
    onToggleAutoCastSig: (en) => {
      state.autoCastSig = en;
      battleViewState.autoCastSig = en;
      if (session) session.teamA.autoCastSignature = en;
      if (teamSession) teamSession.squadA.autoCastSignature = en;
      if (en && state.waitingForManualSig) {
        state.waitingForManualSig = false;
        state.isPlaying = true;
        scheduleNextTick();
      }
      updateArenaUI();
    },
    onTogglePauseOnSigReady: (en) => {
      state.pauseOnSigReady = en;
      battleViewState.pauseOnSigReady = en;
      updateArenaUI();
    },
  });

  updateArenaUI();

  if (state.isPlaying) {
    if (state.mode === '2v2_grid') scheduleNextTick2v2();
    else scheduleNextTick();
  }
}

function scheduleNextTick2v2() {
  stopAutoPlay();
  if (!teamSession || teamSession.winner || !state.isPlaying || isAnimatingTurn) return;

  // หากไม่ได้เปิด Auto-Cast ท่าไม้ตาย และเปิดหยุดรอเมื่อเกจเต็ม ให้หยุดรอผู้เล่นกดใช้ท่าไม้ตายเอง
  if (
    !state.autoCastSig &&
    state.pauseOnSigReady &&
    !teamSession.squadA.queuedSignature &&
    isPlayerSigReady()
  ) {
    state.isPlaying = false;
    state.waitingForManualSig = true;
    updateArenaUI();
    return;
  }

  const intervalMs = state.speed === 3 ? 120 : state.speed === 2 ? 250 : 400;
  autoPlayTimer = window.setTimeout(() => {
    void executeAndAnimate2v2Round();
  }, intervalMs);
}

function updateArenaUI() {
  battleViewState.wandState =
    state.mode === '2v2_grid'
      ? (teamSession?.wandStateA ? { ...teamSession.wandStateA } : null)
      : (session?.wandStateA ? { ...session.wandStateA } : null);

  // ซิงก์แจ้งเตือนไม้กายสิทธิ์ของคู่แข่งใน PvP (แสดงเฉพาะ Toast แจ้งเตือน ไม่เปลี่ยนเพลง BGM!)
  if (state.mode === '2v2_grid' && teamSession?.lastEnemyWandAlert) {
    const enemyAlert = teamSession.lastEnemyWandAlert;
    if (enemyAlert.seq > lastShownEnemyWandAlertSeq) {
      lastShownEnemyWandAlertSeq = enemyAlert.seq;
      showToast(enemyAlert.text, 'info');
    }
  }

  // ซิงก์บทเพลงและเอฟเฟคตัวโน้ตไม้กายสิทธิ์วาทยากรอัตโนมัติ (รองรับทั้งกดมือ, Auto-Wand และการสลับกลับเมื่อหมดเทิร์น)
  const hasWinner = state.mode === '2v2_grid' ? Boolean(teamSession?.winner) : Boolean(session?.winner);
  if (!hasWinner) {
    const activeWand = battleViewState.wandState;
    syncArenaWandVisualEffect(activeWand);
    if (activeWand && activeWand.activeTurnsLeft > 0) {
      audioManager.startWandTheme(activeWand.wandId);
    } else if (audioManager.isPlayingWandTheme()) {
      audioManager.stopWandTheme();
    }
  } else {
    syncArenaWandVisualEffect(null);
  }

  if (state.mode === '2v2_grid') {
    updateArena2v2UI();
    return;
  }

  if (!session || !currentSnap) return;

  const { party, enemies } = adapt1v1BattleData(session, currentSnap);
  applyStageBossFlagsToEnemies(enemies);
  const activeHero =
    party.find(p => p.isActive && !p.isKo) ||
    party.find(p => !p.isKo) ||
    party.find(p => p.isActive) ||
    party[0] ||
    null;
  const backupHero = party.find(p => p.isBackup) || null;

  // 1. Area 1: Top HUD counters
  const roundEl = document.getElementById('hud-round-val');
  if (roundEl) {
    roundEl.textContent = currentSnap.winner
      ? `จบการต่อสู้ (เทิร์นที่ ${session.turn})`
      : `${session.turn}`;
  }
  const enemyValEl = document.getElementById('hud-enemy-val');
  if (enemyValEl) {
    const living = enemies.filter(e => !e.isKo).length;
    enemyValEl.textContent = `${living}/${enemies.length}`;
    enemyValEl.classList.toggle('cleared', living === 0);
  }
  const partyValEl = document.getElementById('hud-party-val');
  if (partyValEl) {
    const living = party.filter(p => !p.isKo).length;
    partyValEl.textContent = `${living}/${party.length}`;
  }
  const playPauseBtn = document.getElementById('btn-battle-play-pause') as HTMLButtonElement | null;
  if (playPauseBtn) {
    playPauseBtn.textContent = state.isPlaying ? '⏸️ หยุด' : '▶️ เล่นต่อ';
    playPauseBtn.classList.toggle('is-playing', state.isPlaying);
    playPauseBtn.classList.toggle('is-paused', !state.isPlaying);
    playPauseBtn.disabled = Boolean(currentSnap.winner);
  }
  const stepBtn = document.getElementById('btn-battle-step') as HTMLButtonElement | null;
  if (stepBtn) {
    stepBtn.disabled = Boolean(currentSnap.winner) || isAnimatingTurn;
  }

  const currentActingFighterId = currentActiveFighterId || activeHero?.id;

  // Timeline ribbon
  const timelineRibbon = document.getElementById('turn-order-timeline-bar');
  if (timelineRibbon) {
    const timelineItems = computeTurnOrderTimeline([...party, ...enemies], currentActingFighterId);
    timelineRibbon.outerHTML = renderTurnOrderTimelineHtml(timelineItems, currentActingFighterId);
  }

  // 2. Area 2: Party Status Panel
  const partyList = document.getElementById('party-members-list');
  if (partyList) {
    partyList.innerHTML = party
      .map(p => renderPartyMemberCardHtml(p, p.id === battleViewState.selectedPartyMemberId))
      .join('');
  }

  // 3. Area 3: Center Arena & Banner
  const arenaField = document.getElementById('arena-field-grid');
  if (arenaField) {
    arenaField.innerHTML = render1v1ArenaHtml(party, enemies, currentActingFighterId, battleViewState);
  }

  const bannerArea = document.getElementById('banner-area');
  if (bannerArea) {
    if (currentSnap.winner) {
      const isWin = currentSnap.winner === 'A';
      const isDraw = currentSnap.winner === 'draw';
      const winClass = isWin ? 'winner-player' : isDraw ? 'winner-draw' : 'winner-enemy';
      const winText = isWin
        ? '🏆 ชัยชนะ! (VICTORY)'
        : isDraw
        ? '🤝 เสมอ (DRAW)'
        : '💀 พ่ายแพ้ (DEFEAT)';
      bannerArea.innerHTML = `
        <div class="arena-winner-banner is-compact-pill ${winClass}">
          <span class="banner-title-text">${winText}</span>
          <span class="banner-sub-text">· เทิร์นที่ ${session.turn}</span>
        </div>
      `;
    } else if (state.waitingForManualSig && activeHero && activeHero.gauge >= 100) {
      bannerArea.innerHTML = `
        <div class="arena-sig-ready-pill" id="banner-manual-sig-prompt" role="button" tabindex="0">
          ⚡ <strong>${activeHero.name}</strong> พร้อมใช้ท่าไม้ตาย! <span>(แตะเพื่อปลดปล่อย)</span>
        </div>
      `;
      bannerArea.querySelector('#banner-manual-sig-prompt')?.addEventListener('click', () => {
        if (!session || activeHero.gauge < 100) return;
        session.teamA.queuedSignature = true;
        state.waitingForManualSig = false;
        state.isPlaying = true;
        updateArenaUI();
        if (!isAnimatingTurn) void executeAndAnimateSingleTurn();
      });
    } else {
      bannerArea.innerHTML = '';
    }
  }

  // 5. Area 5A: Tabbed Combat Log
  const combatLogBox = document.getElementById('combat-log-panel-box');
  if (combatLogBox) {
    combatLogBox.outerHTML = renderCombatLogPanelHtml(displayedLogs, battleViewState);
    const logScroll = document.getElementById('log-scroll-view');
    if (logScroll) logScroll.scrollTop = logScroll.scrollHeight;
  }

  // 6. Area 5B: Bottom HUD (Option A: Hero | Signature | Enemy)
  const activeEnemy =
    enemies.find(e => e.id === battleViewState.selectedTargetId && !e.isKo) ||
    enemies.find(e => e.isActive && !e.isKo) ||
    enemies.find(e => !e.isKo) ||
    enemies[0] ||
    null;
  const bottomHud = document.getElementById('battle-bottom-hud');
  if (bottomHud) {
    bottomHud.outerHTML = renderBattleBottomHudHtml(
      {
        activeHero,
        backupHero,
        partyHeroes: party,
        activeEnemy,
        enemyHeroes: enemies,
        mode: '1v1_tag',
        sigReadyTurnHeroIds: getSigTurnReadyHeroIds(),
        swapCooldown: currentSnap.teamA.swapCooldown,
        winner: currentSnap.winner,
      },
      battleViewState
    );
  }
}

/**
 * ระบุตัวละครบอสประจำบท (ด่าน X-10) และบอสยักษ์ในโหมด Boss Rush
 * เพื่อให้สนามต่อสู้ขยายสเกลและแสดงป้ายบอสอย่างเหมาะสมเฉพาะตัวบอส (ไม่ขยายลูกสมุน)
 */
function applyStageBossFlagsToEnemies(enemies: BattleFighterViewData[]): void {
  if (!enemies || enemies.length === 0) return;

  if (state.battleSource === 'boss_rush') {
    for (const en of enemies) {
      en.isStageBoss = true;
    }
    return;
  }

  if (state.battleSource === 'campaign' && state.activeStageId) {
    const st = campaignManager.getStage(state.activeStageId);
    if (st?.isBossStage) {
      const bossIds = new Set<string>(
        st.enemies
          .filter(e => (e.statModifiers?.hpMult ?? 1) > 1)
          .map(e => e.heroId)
      );
      if (bossIds.size === 0 && st.enemies.length > 0) {
        bossIds.add(st.enemies[st.enemies.length - 1].heroId);
      }
      for (const en of enemies) {
        if (bossIds.has(en.id)) {
          en.isStageBoss = true;
        }
      }
    }
  }
}

function updateArena2v2UI() {
  if (!teamSession) return;

  const { party, enemies } = adapt2v2BattleData(teamSession, currentSnap);
  applyStageBossFlagsToEnemies(enemies);
  const activeHero = party.find(p => !p.isKo) || party[0] || null;
  const snapWinner = currentSnap ? currentSnap.winner : (teamSession.winner === 'DRAW' ? 'draw' : teamSession.winner);

  // 1. Top HUD
  const roundEl = document.getElementById('hud-round-val');
  if (roundEl) {
    roundEl.textContent = snapWinner
      ? `จบการต่อสู้ (รอบที่ ${teamSession.round})`
      : `${teamSession.round}`;
  }
  if (state.battleSource === 'boss_rush') {
    const brRound = document.getElementById('br-live-round');
    if (brRound) brRound.textContent = `${teamSession.round}/${BOSS_RUSH_MAX_ROUNDS}`;
    const brPhase = document.getElementById('br-live-phase');
    if (brPhase) brPhase.textContent = `${teamSession.bossRushPhase}`;
    const brDmg = document.getElementById('br-live-dmg');
    if (brDmg) brDmg.textContent = Math.round(teamSession.bossRushTotalDamage).toLocaleString();
  }
  const enemyValEl = document.getElementById('hud-enemy-val');
  if (enemyValEl) {
    const living = enemies.filter(e => !e.isKo).length;
    enemyValEl.textContent = `${living}/${enemies.length}`;
    enemyValEl.classList.toggle('cleared', living === 0);
  }
  const partyValEl = document.getElementById('hud-party-val');
  if (partyValEl) {
    const living = party.filter(p => !p.isKo).length;
    partyValEl.textContent = `${living}/${party.length}`;
  }
  const playPauseBtn = document.getElementById('btn-battle-play-pause') as HTMLButtonElement | null;
  if (playPauseBtn) {
    playPauseBtn.textContent = state.isPlaying ? '⏸️ หยุด' : '▶️ เล่นต่อ';
    playPauseBtn.classList.toggle('is-playing', state.isPlaying);
    playPauseBtn.classList.toggle('is-paused', !state.isPlaying);
    playPauseBtn.disabled = Boolean(snapWinner);
  }
  const stepBtn = document.getElementById('btn-battle-step') as HTMLButtonElement | null;
  if (stepBtn) {
    stepBtn.disabled = Boolean(snapWinner) || isAnimatingTurn;
  }

  const currentActingFighterId = currentActiveFighterId || activeHero?.id;

  // Timeline ribbon
  const timelineRibbon = document.getElementById('turn-order-timeline-bar');
  if (timelineRibbon) {
    const timelineItems = computeTurnOrderTimeline([...party, ...enemies], currentActingFighterId);
    timelineRibbon.outerHTML = renderTurnOrderTimelineHtml(timelineItems, currentActingFighterId);
  }

  // 2. Party panel
  const partyList = document.getElementById('party-members-list');
  if (partyList) {
    partyList.innerHTML = party
      .map(p => renderPartyMemberCardHtml(p, p.id === battleViewState.selectedPartyMemberId))
      .join('');
  }

  // 3. Center Arena
  const arenaField = document.getElementById('arena-field-grid');
  if (arenaField) {
    arenaField.innerHTML = render2v2GridArenaHtml(party, enemies, currentActingFighterId, battleViewState);
  }

  const bannerArea = document.getElementById('banner-area');
  if (bannerArea) {
    if (snapWinner) {
      const isWin = snapWinner === 'A';
      const isDraw = snapWinner === 'draw';
      const winClass = isWin ? 'winner-player' : isDraw ? 'winner-draw' : 'winner-enemy';
      const winText = isWin
        ? '🏆 ชัยชนะ! (VICTORY)'
        : isDraw
        ? '🤝 เสมอ (DRAW)'
        : '💀 พ่ายแพ้ (DEFEAT)';
      bannerArea.innerHTML = `
        <div class="arena-winner-banner is-compact-pill ${winClass}">
          <span class="banner-title-text">${winText}</span>
          <span class="banner-sub-text">· รอบที่ ${teamSession.round}</span>
        </div>
      `;
    } else {
      bannerArea.innerHTML = '';
    }
  }

  // 5. Combat Log Panel
  const combatLogBox = document.getElementById('combat-log-panel-box');
  if (combatLogBox) {
    combatLogBox.outerHTML = renderCombatLogPanelHtml(displayedLogs, battleViewState);
    const logScroll = document.getElementById('log-scroll-view');
    if (logScroll) logScroll.scrollHeight && (logScroll.scrollTop = logScroll.scrollHeight);
  }

  // 6. Bottom HUD (Option A 2v2: Both Heroes | Both Signatures | Both Enemies)
  const activeEnemy =
    enemies.find(e => e.id === battleViewState.selectedTargetId && !e.isKo) ||
    enemies.find(e => !e.isKo) ||
    enemies[0] ||
    null;
  const bottomHud = document.getElementById('battle-bottom-hud');
  if (bottomHud) {
    bottomHud.outerHTML = renderBattleBottomHudHtml(
      {
        activeHero,
        backupHero: party[1] || null,
        partyHeroes: party,
        activeEnemy,
        enemyHeroes: enemies,
        activeFighterId: currentActingFighterId,
        sigReadyTurnHeroIds: getSigTurnReadyHeroIds(),
        mode: '2v2_grid',
        winner: snapWinner,
      },
      battleViewState
    );
  }
}

function appendCombatLog(ev: TurnEvent) {
  displayedLogs.push(ev);
  const combatLogBox = document.getElementById('combat-log-panel-box');
  if (combatLogBox) {
    combatLogBox.outerHTML = renderCombatLogPanelHtml(displayedLogs, battleViewState);
    const logScroll = document.getElementById('log-scroll-view');
    if (logScroll) logScroll.scrollTop = logScroll.scrollHeight;
  }
}

function spawnFloatingText(side: 'A' | 'B', text: string, cssClass: string, targetBox?: HTMLElement | null) {
  const layer = targetBox?.querySelector<HTMLElement>('.floating-layer') || document.getElementById(`float-layer-${side}`);
  if (!layer) return;
  const item = document.createElement('div');
  item.className = `float-item ${cssClass}`;
  item.textContent = text;
  layer.appendChild(item);
  window.setTimeout(() => {
    item.remove();
  }, 1350);
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => window.setTimeout(resolve, ms));
}

/**
 * ฟังก์ชันช่วยค้นหา Unit Box ของนักสู้ในสนาม รองรับทั้ง 1v1 และ 2v2 Grid อย่างแม่นยำ
 */
function getArenaFighterBox(side: 'A' | 'B', nameOrId?: string, snapshot?: { teamA: TeamSnapshot; teamB: TeamSnapshot }): HTMLElement | null {
  const candidates = nameOrId
    ? [nameOrId.trim(), ...nameOrId.split(',').map(s => s.trim()).filter(Boolean)]
    : [];

  for (const cand of candidates) {
    // 1. ลองค้นหาด้วย data-fighter-id ตรงตัวในฝั่งที่ระบุก่อน
    const sideClass = side === 'A' ? 'side-player' : 'side-enemy';
    const directSideBox = document.querySelector<HTMLElement>(`.arena-unit-box.${sideClass}[data-fighter-id="${cand}"]`);
    if (directSideBox) return directSideBox;

    const directBox = document.querySelector<HTMLElement>(`.arena-unit-box[data-fighter-id="${cand}"]`);
    if (directBox) return directBox;

    // 2. ลองค้นหาจาก snapshot เทียบชื่อเพื่อหา id
    if (snapshot) {
      const primaryTeam = side === 'A' ? snapshot.teamA : snapshot.teamB;
      const secondaryTeam = side === 'A' ? snapshot.teamB : snapshot.teamA;
      const f =
        primaryTeam?.fighters?.find(x => x.id === cand || x.name === cand) ||
        secondaryTeam?.fighters?.find(x => x.id === cand || x.name === cand);
      if (f) {
        const snapSideBox = document.querySelector<HTMLElement>(`.arena-unit-box.${sideClass}[data-fighter-id="${f.id}"]`);
        if (snapSideBox) return snapSideBox;
        const snapBox = document.querySelector<HTMLElement>(`.arena-unit-box[data-fighter-id="${f.id}"]`);
        if (snapBox) return snapBox;
      }
    }

    // 3. ลองค้นหาจากข้อความชื่อใน .unit-name-label
    const nameLabels = document.querySelectorAll<HTMLElement>(`.arena-unit-box.${sideClass} .unit-name-label`);
    for (let i = 0; i < nameLabels.length; i++) {
      if (nameLabels[i].textContent?.trim() === cand) {
        const parentBox = nameLabels[i].closest<HTMLElement>('.arena-unit-box');
        if (parentBox) return parentBox;
      }
    }
  }
  // 4. Fallback สำหรับโหมด 1v1 หรือตัวแรกของฝั่งในโหมด 2v2
  return (
    document.getElementById(`box-unit-${side}`) ||
    document.querySelector<HTMLElement>(`.arena-unit-box.side-${side === 'A' ? 'player' : 'enemy'}`)
  );
}

/**
 * รวบรวม Unit Box เป้าหมายทั้งหมดของแอ็กชัน (รองรับทั้งเป้าหมายเดี่ยวและ AoE 2v2)
 */
function getArenaTargetBoxes(
  side: 'A' | 'B',
  targetName?: string,
  targetHits?: TurnEvent['targetHits'],
  snapshot?: { teamA: TeamSnapshot; teamB: TeamSnapshot }
): HTMLElement[] {
  const names = targetHits && targetHits.length > 0
    ? targetHits.map(h => h.targetName)
    : targetName
    ? targetName.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  const resolved: HTMLElement[] = [];
  const seen = new Set<HTMLElement>();
  for (const name of names) {
    const box = getArenaFighterBox(side, name, snapshot);
    if (box && !seen.has(box)) {
      seen.add(box);
      resolved.push(box);
    }
  }
  if (resolved.length === 0) {
    const fallback = getArenaFighterBox(side, targetName, snapshot);
    if (fallback) resolved.push(fallback);
  }
  return resolved;
}

/**
 * ดึงธาตุของนักสู้สำหรับแสดงแสงออร่าร่ายสกิล (Cast Wind-up Aura)
 */
function getFighterElement(side: 'A' | 'B', nameOrId?: string, snapshot?: { teamA: TeamSnapshot; teamB: TeamSnapshot }): string {
  if (snapshot) {
    const team = side === 'A' ? snapshot.teamA : snapshot.teamB;
    const f = team?.fighters?.find(x => x.id === nameOrId || x.name === nameOrId) || team?.fighters?.[team.activeIndex];
    if (f?.element) return f.element;
  }
  return 'neutral';
}

/**
 * ไฮไลต์ตัวละครเจ้าของเทิร์นในสมรภูมิ (Phase 0: Active Turn Golden Beacon)
 * รองรับทั้ง Unit Box และป้ายใน Turn Order Timeline Ribbon
 */
function highlightActiveFighterInArena(
  side: 'A' | 'B',
  nameOrId?: string,
  snapshot?: { teamA: TeamSnapshot; teamB: TeamSnapshot }
) {
  // 1. นำคลาส active-turn ออกจากทุก Unit Box ในสนาม
  document.querySelectorAll<HTMLElement>('.arena-unit-box').forEach(box => {
    box.classList.remove('active-turn');
  });

  // 2. ใส่คลาส active-turn ให้กล่องนักสู้ที่กำลังออกแอ็กชัน
  const activeBox = getArenaFighterBox(side, nameOrId, snapshot);
  if (activeBox) {
    activeBox.classList.add('active-turn');
  }

  // 3. ค้นหา Fighter ID เพื่อระบุตัวตนใน Timeline Ribbon
  let activeFighterId = activeBox?.getAttribute('data-fighter-id') || nameOrId;
  if (!activeFighterId && snapshot) {
    const team = side === 'A' ? snapshot.teamA : snapshot.teamB;
    const f =
      team?.fighters?.find(x => x.id === nameOrId || x.name === nameOrId) ||
      team?.fighters?.[team.activeIndex];
    if (f) activeFighterId = f.id;
  }
  currentActiveFighterId = activeFighterId || null;

  // 4. ไฮไลต์ป้ายใน Turn Order Timeline Ribbon ให้สอดคล้องกัน
  document.querySelectorAll<HTMLElement>('.timeline-fighter-badge').forEach(badge => {
    const badgeFid = badge.getAttribute('data-fighter-id');
    const badgeSide = badge.getAttribute('data-side');
    const isThisFighter =
      badgeSide === side &&
      ((activeFighterId && badgeFid === activeFighterId) ||
        (!activeFighterId && badgeSide === side));
    badge.classList.toggle('active-turn', Boolean(isThisFighter));
  });
}

function updateUnitOverheadDom(side: 'A' | 'B', fighter: FighterSnapshot, skipOverheadEffects = false) {
  const box = getArenaFighterBox(side, fighter.id, currentSnap || undefined) || document.getElementById(`box-unit-${side}`);
  if (!box) return;

  const hpPct = Math.max(0, Math.min(100, Math.round((fighter.hp / Math.max(1, fighter.maxHp)) * 100)));
  const spPct = Math.max(0, Math.min(100, Math.round((fighter.sp / Math.max(1, fighter.maxSp)) * 100)));
  const shieldPct = Math.max(0, Math.min(100, Math.round((fighter.shield / Math.max(1, fighter.maxHp)) * 100)));
  const hpColor = hpPct > 50 ? '#4caf50' : hpPct > 20 ? '#ffa726' : '#ef5350';

  const lvBadge = box.querySelector<HTMLElement>('.unit-overhead-lv-circle');
  if (lvBadge && fighter.level !== undefined) {
    const lv = Math.max(1, Math.round(fighter.level));
    lvBadge.textContent = `${lv}`;
    lvBadge.title = `เลเวล ${lv}`;
  }
  const hpFill = box.querySelector<HTMLElement>('.overhead-hp-fill');
  const hpGhost = box.querySelector<HTMLElement>('.overhead-hp-ghost');
  syncHpBarWithGhost(hpFill, hpGhost, hpPct, hpColor, getBattleSpeedDiv());
  const shieldFill = box.querySelector<HTMLElement>('.overhead-shield-fill');
  if (shieldFill) {
    shieldFill.style.width = `${shieldPct}%`;
    shieldFill.style.display = fighter.shield > 0 ? '' : 'none';
  }
  const spFill = box.querySelector<HTMLElement>('.overhead-sp-fill');
  if (spFill) {
    spFill.style.width = `${spPct}%`;
  }
  const spBar = box.querySelector<HTMLElement>('.unit-overhead-sp-bar');
  if (spBar) {
    spBar.title = `SP: ${Math.round(fighter.sp)}/${Math.round(fighter.maxSp)}`;
  }
  const hpVal = box.querySelector<HTMLElement>('.hp-val');
  if (hpVal) {
    hpVal.textContent = fighter.maxHp >= 99_999_999 ? '∞' : `${clampDisplayHp(fighter.hp)}`;
  }
  const shieldBadge = box.querySelector<HTMLElement>('.shield-badge');
  if (shieldBadge) {
    shieldBadge.textContent = fighter.shield > 0 ? `+🛡️${Math.round(fighter.shield)}` : '';
    shieldBadge.style.display = fighter.shield > 0 ? '' : 'none';
  }
  if (!skipOverheadEffects) {
    const overheadEffects = box.querySelector<HTMLElement>('.unit-overhead-effects');
    if (overheadEffects) {
      overheadEffects.innerHTML = renderOverheadEffectsHtml(fighter.effects);
    }
    syncUnitStatusVisuals(box, fighter.effects, fighter.hp <= 0);
    box.classList.toggle(
      'is-enraged',
      fighter.hp > 0 && (fighter.effects || []).some(e => e.type === 'campaign_enrage')
    );
    const foxOrbsHost = box.querySelector<HTMLElement>('.fox-spirit-orbs-host');
    if (foxOrbsHost) {
      const isKo = fighter.hp <= 0;
      const nextHtml = renderFoxSpiritOrbsHtml(fighter.id, fighter.effects, isKo);
      const prevOrbCount = foxOrbsHost.querySelector('.fox-spirit-orbs-orbit')?.getAttribute('data-orb-count');
      const curOrbEf = (fighter.effects || []).find(e => e.type === 'spirit_orb');
      const curOrbCount = fighter.id === 'nine_tailed_fox' && !isKo ? String(Math.min(3, curOrbEf?.stacks || 0)) : '';
      if (prevOrbCount !== curOrbCount) {
        foxOrbsHost.innerHTML = nextHtml;
        if (curOrbCount && Number(curOrbCount) > Number(prevOrbCount || 0)) {
          foxOrbsHost.classList.remove('orb-gain-pulse');
          void foxOrbsHost.offsetWidth;
          foxOrbsHost.classList.add('orb-gain-pulse');
        }
      }
    }
  }
}

function findSnapshotFighter(
  side: 'A' | 'B',
  nameOrId: string,
  snap?: { teamA: TeamSnapshot; teamB: TeamSnapshot } | null
): FighterSnapshot | null {
  const s = snap || currentSnap;
  if (!s) return null;
  const team = side === 'A' ? s.teamA : s.teamB;
  return (
    team.fighters.find(f => f.id === nameOrId || f.name === nameOrId) ||
    team.fighters[team.activeIndex] ||
    null
  );
}

function pulseOverheadStatusPills(box: HTMLElement | null, filterClass: 'buff' | 'debuff' | 'all' = 'all') {
  if (!box) return;
  const selector =
    filterClass === 'all' ? '.overhead-effect-pill' : `.overhead-effect-pill.${filterClass}`;
  box.querySelectorAll<HTMLElement>(selector).forEach(pill => {
    pill.classList.remove('pill-pop-in');
    void pill.offsetWidth;
    pill.classList.add('pill-pop-in');
  });
}

function updatePartyCardBarsDom(fighter: FighterSnapshot) {
  const card = document.querySelector<HTMLElement>(`.party-member-card[data-fighter-id="${fighter.id}"]`);
  if (!card) return;

  const hpPct = Math.max(0, Math.min(100, Math.round((fighter.hp / Math.max(1, fighter.maxHp)) * 100)));
  const spPct = Math.max(0, Math.min(100, Math.round((fighter.sp / Math.max(1, fighter.maxSp)) * 100)));
  const shieldPct = Math.max(0, Math.min(100, Math.round((fighter.shield / Math.max(1, fighter.maxHp)) * 100)));
  const gaugePct = Math.max(0, Math.min(100, Math.round(fighter.gauge)));
  const hpColor = hpPct > 50 ? '#66bb6a' : hpPct > 20 ? '#ffa726' : '#ef5350';
  const isSigReady = fighter.gauge >= 100;

  const hpFill = card.querySelector<HTMLElement>('.hp-group .hp-fill');
  const hpGhost = card.querySelector<HTMLElement>('.hp-group .hp-ghost-fill');
  syncHpBarWithGhost(hpFill, hpGhost, hpPct, hpColor, getBattleSpeedDiv());
  const shieldFill = card.querySelector<HTMLElement>('.hp-group .shield-fill');
  if (shieldFill) {
    shieldFill.style.width = `${shieldPct}%`;
    shieldFill.style.display = fighter.shield > 0 ? '' : 'none';
  }
  const hpNums = card.querySelector<HTMLElement>('.hp-group .bar-nums');
  if (hpNums) {
    hpNums.innerHTML = `<strong>${clampDisplayHp(fighter.hp)}</strong> / ${clampDisplayHp(fighter.maxHp)} ${
      fighter.shield > 0 ? `<span class="shield-num">+🛡️${Math.round(fighter.shield)}</span>` : ''
    } <span class="pct-num">(${hpPct}%)</span>`;
  }

  const spFill = card.querySelector<HTMLElement>('.sp-group .sp-fill');
  if (spFill) {
    spFill.style.width = `${spPct}%`;
  }
  const spNums = card.querySelector<HTMLElement>('.sp-group .bar-nums');
  if (spNums) {
    spNums.innerHTML = `<strong>${Math.round(fighter.sp)}</strong> / ${Math.round(fighter.maxSp)}`;
  }

  const sigGroup = card.querySelector<HTMLElement>('.sig-group');
  if (sigGroup) {
    sigGroup.classList.toggle('sig-ready', isSigReady);
  }
  const sigFill = card.querySelector<HTMLElement>('.sig-group .sig-fill');
  if (sigFill) {
    sigFill.style.width = `${gaugePct}%`;
    sigFill.classList.toggle('ready', isSigReady);
  }
  const sigNums = card.querySelector<HTMLElement>('.sig-group .bar-nums');
  if (sigNums) {
    sigNums.className = `bar-nums ${isSigReady ? 'ready-text' : ''}`;
    sigNums.textContent = isSigReady ? '⭐ พร้อมปล่อยท่า!' : `${gaugePct}%`;
  }
}

function updateTargetCardBarsDom(fighter: FighterSnapshot) {
  const panel = document.getElementById('target-info-panel-box');
  if (!panel) return;

  const hpPct = Math.max(0, Math.min(100, Math.round((fighter.hp / Math.max(1, fighter.maxHp)) * 100)));
  const spPct = Math.max(0, Math.min(100, Math.round((fighter.sp / Math.max(1, fighter.maxSp)) * 100)));
  const shieldPct = Math.max(0, Math.min(100, Math.round((fighter.shield / Math.max(1, fighter.maxHp)) * 100)));
  const hpColor = hpPct > 50 ? '#66bb6a' : hpPct > 20 ? '#ffa726' : '#ef5350';

  const hpFill = panel.querySelector<HTMLElement>('.hp-group .hp-fill');
  const hpGhost = panel.querySelector<HTMLElement>('.hp-group .hp-ghost-fill');
  syncHpBarWithGhost(hpFill, hpGhost, hpPct, hpColor, getBattleSpeedDiv());
  const shieldFill = panel.querySelector<HTMLElement>('.hp-group .shield-fill');
  if (shieldFill) {
    shieldFill.style.width = `${shieldPct}%`;
    shieldFill.style.display = fighter.shield > 0 ? '' : 'none';
  }
  const hpNums = panel.querySelector<HTMLElement>('.hp-group .bar-nums');
  if (hpNums) {
    hpNums.innerHTML = `<strong>${clampDisplayHp(fighter.hp)}</strong> / ${clampDisplayHp(fighter.maxHp)} ${
      fighter.shield > 0 ? `<span class="shield-num">+🛡️${Math.round(fighter.shield)}</span>` : ''
    } <span class="pct-num">(${hpPct}%)</span>`;
  }

  const spFill = panel.querySelector<HTMLElement>('.sp-group .sp-fill');
  if (spFill) {
    spFill.style.width = `${spPct}%`;
  }
  const spNums = panel.querySelector<HTMLElement>('.sp-group .bar-nums');
  if (spNums) {
    spNums.innerHTML = `<strong>${Math.round(fighter.sp)}</strong> / ${Math.round(fighter.maxSp)}`;
  }
}

function syncBottomVitalPodDom(pod: HTMLElement | null, fighter: FighterSnapshot) {
  if (!pod) return;

  const hpPct = Math.max(0, Math.min(100, Math.round((fighter.hp / Math.max(1, fighter.maxHp)) * 100)));
  const shieldPct = Math.max(0, Math.min(100, Math.round((fighter.shield / Math.max(1, fighter.maxHp)) * 100)));
  const spPct = Math.max(0, Math.min(100, Math.round((fighter.sp / Math.max(1, fighter.maxSp)) * 100)));
  const gaugePct = Math.max(0, Math.min(100, Math.round(fighter.gauge ?? 0)));
  const hpColor = hpPct > 50 ? '#22c55e' : hpPct > 20 ? '#f59e0b' : '#ef4444';

  pod.classList.toggle('is-ko', fighter.hp <= 0);

  const hpFill = pod.querySelector<HTMLElement>('.vital-fill.hp');
  if (hpFill) {
    hpFill.style.width = `${hpPct}%`;
    hpFill.style.backgroundColor = hpColor;
  }
  const shieldFill = pod.querySelector<HTMLElement>('.vital-fill.shield');
  if (shieldFill) {
    shieldFill.style.width = `${shieldPct}%`;
    shieldFill.style.display = fighter.shield > 0 ? '' : 'none';
  }
  const spFill = pod.querySelector<HTMLElement>('.vital-fill.sp');
  if (spFill) {
    spFill.style.width = `${spPct}%`;
  }

  const nums = pod.querySelectorAll<HTMLElement>('.vital-num');
  if (nums[0]) {
    nums[0].textContent = `${
      fighter.maxHp >= 99_999_999 ? '∞/∞' : `${clampDisplayHp(fighter.hp)}/${clampDisplayHp(fighter.maxHp)}`
    }${fighter.shield > 0 ? ` +🛡️${Math.round(fighter.shield)}` : ''}`;
  }
  if (nums[1]) {
    nums[1].textContent = `${Math.round(fighter.sp)}/${Math.round(fighter.maxSp)}`;
  }

  const lvEl = pod.querySelector<HTMLElement>('.vital-hero-lv');
  if (lvEl && fighter.level !== undefined) {
    lvEl.textContent = `Lv.${Math.max(1, Math.round(fighter.level))}`;
  }
  const enemyGaugeEl = pod.querySelector<HTMLElement>('.vital-enemy-gauge');
  if (enemyGaugeEl) {
    enemyGaugeEl.textContent = `⚡${gaugePct}%`;
    enemyGaugeEl.classList.toggle('is-ready', gaugePct >= 100);
  }
}

function syncSignatureBtnDom(btn: HTMLButtonElement | null, fighter: FighterSnapshot, canCastNow: boolean) {
  if (!btn) return;
  const gauge = Math.round(fighter.gauge ?? 0);
  const gaugePct = Math.min(100, Math.max(0, gauge));
  const isKo = fighter.hp <= 0;
  const isGaugeFull = gauge >= 100 && !isKo;
  const isSigReady = isGaugeFull && canCastNow;

  btn.classList.toggle('is-ready', isSigReady);
  btn.classList.toggle('is-gauge-full', isGaugeFull);
  btn.classList.toggle('charging', !isSigReady);
  btn.classList.toggle('is-ko', isKo);
  btn.style.setProperty('--sig-gauge-pct', `${gaugePct}%`);
  btn.disabled = !isSigReady || isKo;

  const gaugeFill = btn.querySelector<HTMLElement>('.sig-gauge-fill');
  if (gaugeFill) gaugeFill.style.width = `${gaugePct}%`;
  const gaugeVal = btn.querySelector<HTMLElement>('.sig-gauge-val');
  if (gaugeVal) gaugeVal.textContent = `${gauge}/100 (${gaugePct}%)`;
  const orbPct = btn.querySelector<HTMLElement>('.sig-orb-pct');
  if (orbPct) orbPct.textContent = isSigReady ? 'พร้อม!' : isGaugeFull ? '100%' : `${gaugePct}%`;
  const crest = btn.querySelector<HTMLElement>('.sig-fire-crest');
  if (crest) crest.classList.toggle('blazing', isGaugeFull);
  const icon = btn.querySelector<HTMLElement>('.sig-fire-icon');
  if (icon) icon.textContent = isGaugeFull ? '🔥' : '⚡';
  const lead = btn.querySelector<HTMLElement>('.sig-header-lead');
  if (lead) lead.textContent = isSigReady ? '✦ พร้อมปลดปล่อย ✦' : isGaugeFull ? 'รอถึงเทิร์น' : 'ท่าไม้ตาย';
  const hint = btn.querySelector<HTMLElement>('.sig-action-hint');
  if (hint) {
    hint.textContent = isSigReady
      ? '⚡ คลิกเพื่อปลดปล่อยทันที! ⚡'
      : isGaugeFull
      ? '⏳ เต็ม 100% (รอถึงเทิร์น)'
      : `เกจสะสม ${gaugePct}%`;
  }
}

function updateBottomHudBarsDom(snap: { teamA: TeamSnapshot; teamB: TeamSnapshot }) {
  const hud = document.getElementById('battle-bottom-hud');
  if (!hud) return;
  const readyIds = new Set(getSigTurnReadyHeroIds());

  if (state.mode === '2v2_grid') {
    snap.teamA.fighters.forEach((f, idx) => {
      const pod =
        hud.querySelector<HTMLElement>(`.bottom-hud-main-bar[data-hero-slot="${idx}"] .bottom-hero-vital-pod[data-side="A"]`) ||
        hud.querySelector<HTMLElement>(`.bottom-hero-vital-pod[data-side="A"][data-hero-id="${f.id}"]`);
      syncBottomVitalPodDom(pod, f);
      const sigBtn =
        hud.querySelector<HTMLButtonElement>(`.bottom-hud-main-bar[data-hero-slot="${idx}"] .btn-signature-cast-box`) ||
        hud.querySelector<HTMLButtonElement>(`.btn-signature-cast-box[data-hero-id="${f.id}"]`);
      syncSignatureBtnDom(sigBtn, f, readyIds.has(f.id));
    });
    snap.teamB.fighters.forEach((e, idx) => {
      const enemyPod =
        hud.querySelector<HTMLElement>(`.bottom-hud-main-bar[data-hero-slot="${idx}"] .bottom-enemy-vital-pod[data-side="B"]`) ||
        hud.querySelector<HTMLElement>(`.bottom-enemy-vital-pod[data-side="B"][data-hero-id="${e.id}"]`);
      syncBottomVitalPodDom(enemyPod, e);
    });
    return;
  }

  const fA = snap.teamA.fighters[snap.teamA.activeIndex];
  if (fA) {
    syncBottomVitalPodDom(document.getElementById('bottom-hero-vital-pod'), fA);
    syncSignatureBtnDom(document.getElementById('btn-manual-sig-cast') as HTMLButtonElement | null, fA, readyIds.has(fA.id));
  }
  const selectedEnemy = battleViewState.selectedTargetId
    ? snap.teamB.fighters.find(e => e.id === battleViewState.selectedTargetId && e.hp > 0)
    : null;
  const fB = selectedEnemy || snap.teamB.fighters[snap.teamB.activeIndex] || snap.teamB.fighters[0];
  if (fB) {
    syncBottomVitalPodDom(document.getElementById('bottom-enemy-vital-pod'), fB);
  }
}

function applySnapshotBarsToDOM(snap: { teamA: TeamSnapshot; teamB: TeamSnapshot }, skipOverheadEffects = false) {
  // 1. อัปเดตแถบค่าพลังเหนือหัวในสนามประลอง (Area 3)
  if (state.mode === '2v2_grid') {
    for (const f of snap.teamA.fighters) updateUnitOverheadDom('A', f, skipOverheadEffects);
    for (const f of snap.teamB.fighters) updateUnitOverheadDom('B', f, skipOverheadEffects);
  } else {
    const fA = snap.teamA.fighters[snap.teamA.activeIndex];
    const fB = snap.teamB.fighters[snap.teamB.activeIndex];
    if (fA) updateUnitOverheadDom('A', fA, skipOverheadEffects);
    if (fB) updateUnitOverheadDom('B', fB, skipOverheadEffects);
  }

  // 2. อัปเดตแถบค่าพลังในแผงปาร์ตี้ (Area 2)
  for (const f of snap.teamA.fighters) {
    updatePartyCardBarsDom(f);
  }

  // 3. อัปเดตแถบค่าพลังของเป้าหมายที่กำลังถูกเลือกดู (Target Info Card)
  if (battleViewState.selectedTargetId) {
    const targetSnap = [...snap.teamB.fighters, ...snap.teamA.fighters].find(
      f => f.id === battleViewState.selectedTargetId
    );
    if (targetSnap) updateTargetCardBarsDom(targetSnap);
  }

  // 4. อัปเดตแถบค่าพลังสัตว์เลี้ยงเรา ศัตรู และเกจท่าไม้ตายที่ด้านล่าง (Area 5B)
  updateBottomHudBarsDom(snap);
}

function getBattleSpeedDiv(): number {
  return state.speed === 3 ? 2.5 : state.speed === 2 ? 1.6 : 1;
}

async function animateTurnEvent(ev: TurnEvent) {
  const speedDiv = getBattleSpeedDiv();
  const attSide = ev.actorSide;
  const defSide = attSide === 'A' ? 'B' : 'A';

  // ★ Phase 0: ไฮไลต์ตัวละครเจ้าของเทิร์นทันที (Active Turn Golden Beacon) ★
  highlightActiveFighterInArena(attSide, ev.actorName, ev.snapshot);

  const attBox = getArenaFighterBox(attSide, ev.actorName, ev.snapshot);
  const defBoxes = getArenaTargetBoxes(defSide, ev.targetName, ev.targetHits, ev.snapshot);
  const defBox = defBoxes[0] ?? null;
  const stage = document.getElementById('arena-stage');

  const markKoIfDefeated = (side: CombatSide, fighterName: string): boolean => {
    const finalSnap = findSnapshotFighter(side, fighterName, ev.snapshot);
    if (!finalSnap || finalSnap.hp > 0) return false;
    const koBox = getArenaFighterBox(side, fighterName, ev.snapshot);
    if (koBox && !koBox.classList.contains('is-ko')) {
      audioManager.playSfx('sfx_unit_ko', { speedRate: speedDiv });
      triggerKoDramaticExit(koBox, getFighterElement(side, fighterName, ev.snapshot), 500 / speedDiv);
      return true;
    }
    koBox?.classList.add('is-ko');
    return false;
  };

  if (ev.actionType === 'normal' || ev.actionType === 'skill' || ev.actionType === 'signature') {
    const isSpecialAction = ev.actionType === 'skill' || ev.actionType === 'signature';
    const isAttackAction = ev.actionType === 'normal' || ev.damage > 0 || ev.isMiss || Boolean(ev.isBlocked) || Boolean(ev.isArmorBreak);
    const hasBuffOrDebuff = (ev.appliedEffects && ev.appliedEffects.length > 0) || ev.healed > 0 || ev.shieldGained > 0;
    const actionElem = resolveTurnEventElement(ev, getFighterElement(attSide, ev.actorName, ev.snapshot));
    const vfxProfile = classifyActionVfxProfile(ev, actionElem);

    const resetCombatMotion = () => {
      attBox?.classList.remove('is-windup', 'is-lunging', 'lunge-right', 'lunge-left', 'cast-stance-lift');
      if (attBox?.style) {
        attBox.style.removeProperty('--lunge-x');
        attBox.style.removeProperty('--lunge-y');
      }
      for (const box of defBoxes) {
        box.classList.remove('hit-flash', 'is-recoiling', 'is-dodging');
        if (box.style) {
          box.style.removeProperty('--recoil-x');
          box.style.removeProperty('--recoil-rot');
        }
        setUnitSpritePose(box, 'idle');
      }
      setUnitSpritePose(attBox, 'idle');
    };

    const triggerHitFeedbackOnTarget = (
      box: HTMLElement | null,
      dmg: number,
      hitCrit: boolean,
      hitMiss: boolean,
      elemMult: number,
      recoilX: number,
      recoilRot: number,
      spawnNumber: boolean = true,
      showArmorOrBlockTags: boolean = true,
      hitIndex?: number,
      totalHits?: number,
      hitBlocked?: boolean,
      hitArmorBreak?: boolean,
      playImpactSfx: boolean = showArmorOrBlockTags
    ) => {
      const resolvedBlocked = hitBlocked ?? Boolean(ev.isBlocked);
      const resolvedArmorBreak = hitArmorBreak ?? Boolean(ev.isArmorBreak);
      if (hitMiss) {
        if (playImpactSfx) {
          audioManager.playSfx('sfx_dodge_miss', { speedRate: speedDiv });
        }
        if (box) {
          triggerDodgeEvade(box, recoilX, 340 / speedDiv);
          arenaCanvas.spawnDodgeTrail(box, recoilX >= 0 ? 1 : -1);
        }
        spawnFloatingMissCallout(box, defSide, recoilX, 1050 / speedDiv);
        return;
      }

      if (playImpactSfx && (dmg > 0 || resolvedBlocked || resolvedArmorBreak)) {
        if (ev.actionType === 'signature') {
          audioManager.playSfx('sfx_sig_impact', { speedRate: speedDiv });
        } else if (hitCrit) {
          audioManager.playSfx('sfx_hit_crit', { speedRate: speedDiv });
        } else if (resolvedBlocked) {
          audioManager.playSfx('sfx_shield_block', { speedRate: speedDiv });
        } else if (dmg > 0) {
          audioManager.playSfx('sfx_hit_normal', { speedRate: speedDiv });
        }
      }

      if (box && (dmg > 0 || resolvedBlocked || resolvedArmorBreak)) {
        box.classList.remove('hit-flash', 'is-recoiling');
        box.style?.setProperty('--recoil-x', `${recoilX}px`);
        box.style?.setProperty('--recoil-rot', `${recoilRot}deg`);
        void box.offsetWidth;
        box.classList.add('hit-flash', 'is-recoiling');
        setUnitSpritePose(box, 'hit');

        const sparkMode = hitCrit || ev.actionType === 'signature'
          ? 'crit'
          : resolvedBlocked
          ? 'guard'
          : 'normal';
        triggerHitImpactSpark(
          box,
          sparkMode,
          (sparkMode === 'crit' ? 500 : 400) / speedDiv,
          actionElem,
        );
      }

      if (spawnNumber && dmg > 0) {
        spawnFloatingCombatNumber(box, {
          side: defSide,
          value: dmg,
          kind: hitCrit ? 'crit' : 'damage',
          element: actionElem,
          elemMult,
          isBlocked: showArmorOrBlockTags && resolvedBlocked,
          isArmorBreak: showArmorOrBlockTags && resolvedArmorBreak,
          hitIndex,
          totalHits,
        });
      }
    };

    // ------------------------------------------------------------------------
    // จังหวะที่ 1: Action Windup / Telegraph (อัดพลังและตั้งท่าก่อนออกท่าจริง / ท่าบัฟลอยตัวตั้งสมาธิ)
    // ------------------------------------------------------------------------
    if (attBox) {
      attBox.classList.add('is-windup');
      if (!isAttackAction) {
        attBox.classList.add('cast-stance-lift');
      }
      const auraDurationMs = (isSpecialAction ? 680 : 380) / speedDiv;
      triggerCastWindup(attBox, actionElem, auraDurationMs);
      arenaCanvas.spawnElementalAura(attBox, actionElem, auraDurationMs);
    }

    let activeSigProfile: SignatureVfxProfile | null = null;
    if (ev.actionType === 'signature') {
      if (attSide === 'A') {
        questManager.recordSignatureCast(state.battleSource === 'sandbox');
      }
      const attTeam = ev.snapshot ? (attSide === 'A' ? ev.snapshot.teamA : ev.snapshot.teamB) : null;
      const attSnap =
        attTeam?.fighters.find(f => f.name === ev.actorName) ||
        (attTeam ? attTeam.fighters[attTeam.activeIndex] : undefined);
      const actorMeta =
        HERO_MAP.get(attSnap?.id || '') ||
        ENEMY_MAP.get(attSnap?.id || '') ||
        HEROES.find(h => h.name === ev.actorName);
      const actorRarity = (actorMeta?.rarity || 'A') as 'B' | 'A' | 'S' | 'SS';
      const actorRole = actorMeta?.role || 'Striker';
      activeSigProfile = resolveHeroSignatureVfxProfile({
        heroId: attSnap?.id || actorMeta?.id,
        rarity: actorRarity,
        element: actionElem,
        role: actorRole,
        isAttackAction,
      });
      const tierCfg = RARITY_VFX_TIERS[activeSigProfile.rarity];

      audioManager.playSfx('sfx_sig_cutin', { speedRate: speedDiv });
      const sigIcon = isAttackAction ? '🔥' : '✨';
      spawnFloatingText(attSide, `${sigIcon} ${ev.actionName}!`, 'float-ability', attBox);
      triggerUltimateStageFocus(stage, {
        side: attSide,
        element: actionElem,
        actionName: ev.actionName,
        durationMs: tierCfg.focusDurationMs / speedDiv,
        casterTarget: attBox,
        rarity: activeSigProfile.rarity,
        heroId: attSnap?.id || actorMeta?.id,
        heroName: ev.actorName,
        tagline: activeSigProfile.cutInTagline,
        accentColor: activeSigProfile.accentColor,
        glowColor: activeSigProfile.glowColor,
      });

      const allyBoxes = attTeam
        ? attTeam.fighters
            .map(f => getArenaFighterBox(attSide, f.name, ev.snapshot))
            .filter((b): b is HTMLElement => Boolean(b))
        : [];
      playHeroSignatureVfx({
        profile: activeSigProfile,
        element: actionElem,
        attBox,
        defBoxes,
        allyBoxes,
        speedDiv,
      });
    } else {
      audioManager.playSfx('sfx_cast_windup', { speedRate: speedDiv });
      if (ev.actionType === 'skill') {
        const spNote = ev.spCost ? ` (-${ev.spCost} SP)` : '';
        const skillIcon = isAttackAction
          ? vfxProfile.archetype === 'projectile'
            ? '☄️'
            : vfxProfile.archetype === 'beam_wave'
            ? '🌟'
            : '⚡'
          : ev.healed > 0
          ? '💚'
          : ev.shieldGained > 0
          ? '🛡️'
          : '✨';
        spawnFloatingText(attSide, `${skillIcon} ${ev.actionName}${spNote}`, 'float-ability', attBox);
      }
    }

    // ดีเลย์จังหวะรวบรวมพลัง / ตั้งท่า (Signature ปรับเวลาตามระดับ B/A/S/SS, โจมตีปกติให้กระชับ)
    const windupDelayMs =
      activeSigProfile
        ? RARITY_VFX_TIERS[activeSigProfile.rarity].windupMs
        : vfxProfile.isBasic
        ? 160
        : vfxProfile.archetype === 'beam_wave'
        ? 420
        : isSpecialAction
        ? 360
        : 180;
    await delay(windupDelayMs / speedDiv);

    if (ev.actionType === 'skill') {
      const skillBranchOrElem = getBranchIdForSkill(ev.skillId || '', actionElem);
      audioManager.playSfx(resolveElementSkillSfx(skillBranchOrElem), {
        speedRate: speedDiv,
        volumeScale: 0.88,
      });
    }

    // ------------------------------------------------------------------------
    // จังหวะที่ 2: Skill-Specific Execution, Impact Contact & Micro-Hitstop
    // ------------------------------------------------------------------------
    if (isAttackAction) {
      const meleeMode = isMeleeAttackEvent(ev, actionElem);
      const lungeOffset = computeDynamicLungeOffset(attBox, defBox, {
        attSide,
        isMelee: meleeMode,
        isSignature: ev.actionType === 'signature',
        isCrit: ev.isCrit,
      });

      if (attBox) {
        attBox.classList.remove('is-windup');
        attBox.style?.setProperty('--lunge-x', `${lungeOffset.lungeX}px`);
        attBox.style?.setProperty('--lunge-y', `${lungeOffset.lungeY}px`);
        attBox.classList.add('is-lunging');
        setUnitSpritePose(attBox, 'attack');
      }

      const isHeavyImpact =
        ev.isCrit ||
        ev.actionType === 'signature' ||
        (!vfxProfile.isBasic && vfxProfile.archetype === 'heavy_impact');
      const elemPalette = ELEMENT_CANVAS_COLORS[actionElem] || ELEMENT_CANVAS_COLORS.neutral;

      const triggerStageShake = () => {
        if (ev.isCrit || ev.actionType === 'signature') {
          triggerHeavyCritShake(stage, 480 / speedDiv, lungeOffset.dirX, elemPalette.glow);
        } else if ((ev.skillTier === 'L' || (!vfxProfile.isBasic && vfxProfile.archetype === 'heavy_impact')) && stage) {
          stage.style?.setProperty('--shake-x', `${lungeOffset.dirX * (vfxProfile.archetype === 'heavy_impact' ? 10 : 8)}px`);
          stage.classList.remove('screen-shake');
          void stage.offsetWidth;
          stage.classList.add('screen-shake');
        }
      };

      const dispatchAllTargetImpacts = (spawnDmgNumbers = true) => {
        if (ev.targetHits && ev.targetHits.length > 0 && defBoxes.length > 0) {
          ev.targetHits.forEach((h, idx) => {
            const targetBox = getArenaFighterBox(defSide, h.targetName, ev.snapshot) ?? defBoxes[idx] ?? defBox;
            triggerHitFeedbackOnTarget(
              targetBox,
              h.damage,
              h.isCrit,
              h.isMiss,
              h.elementMult ?? ev.elementMult,
              vfxProfile.archetype === 'heavy_impact' ? Math.round(lungeOffset.recoilX * 1.25) : lungeOffset.recoilX,
              lungeOffset.recoilRot,
              spawnDmgNumbers,
              true,
              undefined,
              undefined,
              h.isBlocked ?? Boolean(ev.isBlocked),
              h.isArmorBreak ?? Boolean(ev.isArmorBreak),
              idx === 0,
            );
            if (h.isTankCover && h.damage > 0 && targetBox) {
              spawnFloatingText(defSide, '🛡️ รับแทน!', 'float-shield', targetBox);
            }
          });
          return;
        }
        const targetsToHit = defBoxes.length > 0 ? defBoxes : [null];
        targetsToHit.forEach(targetBox => {
          triggerHitFeedbackOnTarget(
            targetBox,
            ev.damage,
            ev.isCrit,
            ev.isMiss,
            ev.elementMult,
            vfxProfile.archetype === 'heavy_impact' ? Math.round(lungeOffset.recoilX * 1.25) : lungeOffset.recoilX,
            lungeOffset.recoilRot,
            spawnDmgNumbers,
          );
        });
      };

      const projStyle = vfxProfile.renderProjectileStyle ?? vfxProfile.projectileStyle;
      const beamKind = vfxProfile.renderBeamKind ?? vfxProfile.beamKind;

      if (vfxProfile.archetype === 'projectile') {
        const flyMs = (vfxProfile.isBasic ? 145 : 190) / speedDiv;
        if (attBox && defBoxes.length > 0) {
          arenaCanvas.spawnProjectile(attBox, defBoxes, {
            element: actionElem,
            style: projStyle,
            durationMs: flyMs,
            count: vfxProfile.projectileCount ?? 1,
            isCrit: isHeavyImpact,
            colorOverride: vfxProfile.colorOverride,
          });
        }
        await delay(flyMs);
        if (!ev.isMiss) {
          triggerStageShake();
          if (attBox && defBoxes.length > 0 && beamKind) {
            arenaCanvas.spawnBeamWave(attBox, defBoxes, {
              element: actionElem,
              kind: beamKind,
              durationMs: (beamKind === 'siphon_tether' ? 320 : 380) / speedDiv,
              width: ev.skillTier === 'L' ? 28 : 22,
              colorOverride: vfxProfile.colorOverride,
            });
          }
          if (attBox && defBox && vfxProfile.specialImpact) {
            arenaCanvas.spawnSpecialImpact(attBox, defBox, {
              style: vfxProfile.specialImpact,
              element: actionElem,
              durationMs: (vfxProfile.isBasic ? 260 : 380) / speedDiv,
              colorOverride: vfxProfile.colorOverride,
            });
          }
        }
        dispatchAllTargetImpacts(true);
      } else if (vfxProfile.archetype === 'beam_wave') {
        const beamMs = (vfxProfile.isBasic ? 210 : isSpecialAction ? 380 : 300) / speedDiv;
        if (attBox && defBoxes.length > 0) {
          arenaCanvas.spawnBeamWave(attBox, defBoxes, {
            element: actionElem,
            kind: beamKind,
            durationMs: beamMs,
            width: vfxProfile.isBasic ? 12 : ev.actionType === 'signature' || ev.skillTier === 'L' ? 28 : 20,
            colorOverride: vfxProfile.colorOverride,
          });
          if (vfxProfile.specialImpact && defBox) {
            arenaCanvas.spawnSpecialImpact(attBox, defBox, {
              style: vfxProfile.specialImpact,
              element: actionElem,
              durationMs: (vfxProfile.isBasic ? 250 : 400) / speedDiv,
              colorOverride: vfxProfile.colorOverride,
            });
          }
        }
        await delay((vfxProfile.isBasic ? 105 : 135) / speedDiv);
        if (!ev.isMiss) {
          triggerStageShake();
        }
        dispatchAllTargetImpacts(true);
      } else if (vfxProfile.archetype === 'multi_strike' && !ev.isMiss && ev.damage > 0) {
        await delay((vfxProfile.isBasic ? 90 : 115) / speedDiv);
        const totalHits = Math.max(2, vfxProfile.hitCount || 3);
        const angles = [-34, 34, 0, -24];
        let remainingDmg = ev.damage;

        if (attBox && defBox && vfxProfile.specialImpact) {
          arenaCanvas.spawnSpecialImpact(attBox, defBox, {
            style: vfxProfile.specialImpact,
            element: actionElem,
            durationMs: (vfxProfile.isBasic ? 270 : 380) / speedDiv,
            colorOverride: vfxProfile.colorOverride,
          });
        }
        if (attBox && defBoxes.length > 0 && beamKind) {
          arenaCanvas.spawnBeamWave(attBox, defBoxes, {
            element: actionElem,
            kind: beamKind,
            durationMs: 320 / speedDiv,
            colorOverride: vfxProfile.colorOverride,
          });
        }

        for (let hitIdx = 0; hitIdx < totalHits; hitIdx++) {
          const isFinal = hitIdx === totalHits - 1;
          const chunkDmg = isFinal ? remainingDmg : Math.max(1, Math.floor(ev.damage / totalHits));
          remainingDmg = Math.max(0, remainingDmg - chunkDmg);

          if (attBox && defBox) {
            if (projStyle) {
              arenaCanvas.spawnProjectile(attBox, defBoxes, {
                element: actionElem,
                style: projStyle,
                durationMs: 90 / speedDiv,
                count: 1,
                isCrit: isFinal && ev.isCrit,
                colorOverride: vfxProfile.colorOverride,
              });
            }
            arenaCanvas.spawnSlashBurst(attBox, defBox, {
              isCrit: isFinal && (ev.isCrit || ev.actionType === 'signature'),
              isSpecial: isSpecialAction,
              element: actionElem,
              angleDeg: angles[hitIdx % angles.length],
              scale: isFinal ? 1.15 : 0.85,
              colorOverride: vfxProfile.colorOverride,
            });
          }

          if (isFinal) {
            triggerStageShake();
            if (ev.targetHits && ev.targetHits.length > 1) {
              dispatchAllTargetImpacts(true);
            } else {
              triggerHitFeedbackOnTarget(
                defBox,
                chunkDmg,
                ev.isCrit,
                false,
                ev.elementMult,
                lungeOffset.recoilX,
                lungeOffset.recoilRot,
                true,
                true,
                hitIdx,
                totalHits,
              );
            }
          } else {
            audioManager.playSfx('sfx_hit_normal', { speedRate: speedDiv, volumeScale: 0.72 });
            if (defBox) {
              triggerHitImpactSpark(defBox, 'normal', 220 / speedDiv, actionElem);
            }
            spawnFloatingCombatNumber(defBox, {
              side: defSide,
              value: chunkDmg,
              kind: 'damage',
              element: actionElem,
              elemMult: ev.elementMult,
              hitIndex: hitIdx,
              totalHits,
            });
            await delay(95 / speedDiv);
          }
        }
      } else {
        // melee_rush / heavy_impact (or miss fallback)
        if (ev.isMiss && defBox) {
          triggerDodgeEvade(defBox, lungeOffset.recoilX, 340 / speedDiv);
          arenaCanvas.spawnDodgeTrail(defBox, lungeOffset.dirX);
        }

        await delay((vfxProfile.isBasic ? 115 : 135) / speedDiv);

        if (!ev.isMiss) {
          triggerStageShake();
          if (attBox && defBoxes.length > 0) {
            if (beamKind) {
              arenaCanvas.spawnBeamWave(attBox, defBoxes, {
                element: actionElem,
                kind: beamKind,
                durationMs: (vfxProfile.isBasic ? 240 : 360) / speedDiv,
                width: vfxProfile.isBasic ? 14 : ev.skillTier === 'L' ? 28 : 20,
                colorOverride: vfxProfile.colorOverride,
              });
            }
            for (const box of defBoxes) {
              if (vfxProfile.archetype === 'heavy_impact') {
                arenaCanvas.spawnHeavyCrush(box, actionElem, vfxProfile.colorOverride);
              }
              if (vfxProfile.specialImpact) {
                arenaCanvas.spawnSpecialImpact(attBox, box, {
                  style: vfxProfile.specialImpact,
                  element: actionElem,
                  durationMs: (vfxProfile.isBasic ? 270 : 380) / speedDiv,
                  colorOverride: vfxProfile.colorOverride,
                });
              }
              arenaCanvas.spawnSlashBurst(attBox, box, {
                isCrit: ev.isCrit || ev.actionType === 'signature',
                isSpecial: isSpecialAction,
                element: actionElem,
                scale: vfxProfile.isBasic ? 0.85 : 1,
                colorOverride: vfxProfile.colorOverride,
              });
            }
          }
        }

        dispatchAllTargetImpacts(true);
      }

      if (!ev.isMiss) {
        // หากผู้โจมตีติดสถานะเลือดไหลจากการเคลื่อนไหวเมื่อออกท่าโจมตี ให้แสดงป้ายเลือดไหลบนฝั่งผู้โจมตีด้วย
        const actionBleedEff = ev.appliedEffects?.find(t => t.includes('เลือดไหลจากการเคลื่อนไหว'));
        if (actionBleedEff) {
          spawnFloatingText(attSide, actionBleedEff, 'float-dot-bleed', attBox);
          if (attBox) triggerStatusCCOverlay(attBox, 'bleed', 750 / speedDiv);
        }

        // Micro-hitstop สั้นๆ เพื่อเน้นน้ำหนักแรงกระแทกของท่าคริติคอล / ท่าไม้ตาย / Heavy Crush
        if (isHeavyImpact) {
          await delay(65 / speedDiv);
        }
      }

      // ★ ปรับลดหลอด HP / SP / Shield / Gauge ใน DOM ณ จังหวะเกิดเอฟเฟกต์การโจมตีพอดีเป๊ะ ★
      if (ev.snapshot) {
        currentSnap = ev.snapshot;
        applySnapshotBarsToDOM(currentSnap, hasBuffOrDebuff || Boolean(ev.defenderHeals?.length));
      }
      appendCombatLog(ev);

      // แสดงตัวเลขฟื้นฟู HP ฝั่งผู้รับ/ผู้หลบหลีก (เช่น Ability เก้าชีวิตพริ้วไหว ของแมว)
      if (ev.defenderHeals && ev.defenderHeals.length > 0) {
        await delay(120 / speedDiv);
        audioManager.playSfx('sfx_heal', { speedRate: speedDiv });
        for (const dh of ev.defenderHeals) {
          const healBox = getArenaFighterBox(defSide, dh.targetName, ev.snapshot) ?? defBox;
          if (dh.healed > 0) {
            spawnFloatingCombatNumber(healBox, {
              side: defSide,
              value: dh.healed,
              kind: 'heal',
              subLabel: dh.label || '💚 ฟื้นฟู',
            });
          }
          if (healBox) {
            arenaCanvas.spawnBuffParticles(healBox, 'heal');
            triggerHealGlow(healBox, 750 / speedDiv);
            const defSnap = findSnapshotFighter(defSide, dh.targetName, ev.snapshot);
            if (defSnap) {
              updateUnitOverheadDom(defSide, defSnap, false);
              pulseOverheadStatusPills(healBox, 'buff');
            }
          }
        }
        await delay(260 / speedDiv);
      }

      // แสดงเอฟเฟกต์เจาะเกราะ / บล็อกลดดาเมจ เหลื่อมเวลาเล็กน้อย (ตัวเลขดาเมจหลักแสดง sub-tag ไว้แล้วเมื่อ dmg > 0)
      if (!ev.isMiss && (ev.isArmorBreak || ev.isBlocked)) {
        await delay(110 / speedDiv);
        if (ev.isArmorBreak) {
          audioManager.playSfx('sfx_shield_shatter', { speedRate: speedDiv });
          if (ev.damage <= 0) {
            spawnFloatingText(defSide, '🔨 เจาะเกราะ!', 'float-status-debuff', defBox);
          }
          if (defBox) {
            triggerShieldShatter(defBox, 450 / speedDiv);
            triggerDebuffWave(defBox, 650 / speedDiv);
          }
        } else if (ev.isBlocked && ev.damage <= 0) {
          spawnFloatingText(defSide, '🧱 บล็อกลดดาเมจ!', 'float-shield', defBox);
        }
        await delay(180 / speedDiv);
        resetCombatMotion();
        await delay(210 / speedDiv);
      } else {
        await delay((ev.isMiss ? 220 : 250) / speedDiv);
        resetCombatMotion();
        await delay((ev.isMiss ? 180 : 240) / speedDiv);
      }
    } else {
      attBox?.classList.remove('is-windup');
      // สำหรับท่าบัฟตัวเอง / ฮีล / กางเกราะ / ดีบัฟไร้ดาเมจ พร้อมยิงเอฟเฟคเฉพาะสกิล (ระฆังทอง, กระจกยาตะ, ควันสับสน, หมอกพิษ ฯลฯ)
      const supBeam = vfxProfile.renderBeamKind ?? vfxProfile.beamKind;
      const supProj = vfxProfile.renderProjectileStyle ?? vfxProfile.projectileStyle;
      if (attBox) {
        if (vfxProfile.specialImpact) {
          const isEnemyTargeted = vfxProfile.specialImpact === 'smoke_bomb' || vfxProfile.specialImpact === 'trap_snare' || vfxProfile.specialImpact === 'sinkhole_trap';
          const isAllAlliesSupport =
            vfxProfile.specialImpact === 'ocean_cleanse' ||
            (vfxProfile.archetype === 'support_aura' && Boolean(ev.skillId?.endsWith('_aoe')));
          const allySideClass = attSide === 'A' ? 'side-player' : 'side-enemy';
          const allyBoxes = isAllAlliesSupport
            ? Array.from(document.querySelectorAll<HTMLElement>(`.arena-unit-box.${allySideClass}:not(.is-ko):not(.is-backup)`))
            : [];
          const impactTargets = isEnemyTargeted && defBoxes.length > 0
            ? defBoxes
            : allyBoxes.length > 0
            ? allyBoxes
            : [attBox];
          for (const bx of impactTargets) {
            arenaCanvas.spawnSpecialImpact(attBox, bx, {
              style: vfxProfile.specialImpact,
              element: actionElem,
              durationMs: 460 / speedDiv,
              colorOverride: vfxProfile.colorOverride,
            });
          }
        }
        if (supBeam) {
          const isDebuffBeam = supBeam === 'toxic_cloud' || supBeam === 'void_hole' || supBeam === 'vine_snare';
          const isAllAlliesBeam =
            !isDebuffBeam &&
            vfxProfile.archetype === 'support_aura' &&
            Boolean(ev.skillId?.endsWith('_aoe'));
          const allySideClass = attSide === 'A' ? 'side-player' : 'side-enemy';
          const allyBoxes = isAllAlliesBeam
            ? Array.from(document.querySelectorAll<HTMLElement>(`.arena-unit-box.${allySideClass}:not(.is-ko):not(.is-backup)`))
            : [];
          const beamTargets = isDebuffBeam && defBoxes.length > 0
            ? defBoxes
            : allyBoxes.length > 0
            ? allyBoxes
            : [attBox];
          arenaCanvas.spawnBeamWave(attBox, beamTargets, {
            element: actionElem,
            kind: supBeam,
            durationMs: 420 / speedDiv,
            colorOverride: vfxProfile.colorOverride,
          });
        }
        if (supProj) {
          arenaCanvas.spawnProjectile(attBox, [attBox], {
            element: actionElem,
            style: supProj,
            durationMs: 260 / speedDiv,
            count: 2,
            colorOverride: vfxProfile.colorOverride,
          });
        }
      }
      if (ev.snapshot) {
        currentSnap = ev.snapshot;
        applySnapshotBarsToDOM(currentSnap, hasBuffOrDebuff);
      }
      appendCombatLog(ev);
      await delay(180 / speedDiv);
    }

    // ------------------------------------------------------------------------
    // จังหวะที่ 3: Self Buff, Heal, Shield, SP & Cleanse Phase (แยกจังหวะบัฟ/ฟื้นฟู/เกราะอย่างเป็นลำดับ ไม่ทับซ้อน)
    // ------------------------------------------------------------------------
    if (hasBuffOrDebuff) {
      const attFighterSnap = findSnapshotFighter(attSide, ev.actorName, ev.snapshot);
      const defFighterSnap = findSnapshotFighter(defSide, ev.targetName, ev.snapshot);

      // แยกชื่อตัวละครนำหน้า เช่น "ชื่อสัตว์: buff_cri" จากโหมด 2v2/3v3 (เช็คกับรายชื่อจริงใน snapshot เพื่อไม่ให้สับสนกับชื่อสกิลที่มี ":")
      const parseNamedEffectTarget = (
        rawText: string
      ): {
        hasPrefix: boolean;
        side: 'A' | 'B' | null;
        fighter: FighterSnapshot | null;
        box: HTMLElement | null;
        body: string;
      } => {
        const colonPos = rawText.indexOf(':');
        if (colonPos <= 0 || !ev.snapshot) {
          return {
            hasPrefix: false,
            side: null as 'A' | 'B' | null,
            fighter: null as FighterSnapshot | null,
            box: null as HTMLElement | null,
            body: rawText,
          };
        }
        const prefix = rawText.slice(0, colonPos).trim();
        const attTeam = attSide === 'A' ? ev.snapshot.teamA : ev.snapshot.teamB;
        const defTeam = defSide === 'A' ? ev.snapshot.teamA : ev.snapshot.teamB;
        const attMatch = attTeam.fighters.find(f => f.name === prefix || f.id === prefix) || null;
        if (attMatch) {
          return {
            hasPrefix: true,
            side: attSide,
            fighter: attMatch,
            box: getArenaFighterBox(attSide, attMatch.name, ev.snapshot) ?? attBox,
            body: rawText.slice(colonPos + 1).trim(),
          };
        }
        const defMatch = defTeam.fighters.find(f => f.name === prefix || f.id === prefix) || null;
        if (defMatch) {
          return {
            hasPrefix: true,
            side: defSide,
            fighter: defMatch,
            box: getArenaFighterBox(defSide, defMatch.name, ev.snapshot) ?? defBox,
            body: rawText.slice(colonPos + 1).trim(),
          };
        }
        return {
          hasPrefix: false,
          side: null as 'A' | 'B' | null,
          fighter: null as FighterSnapshot | null,
          box: null as HTMLElement | null,
          body: rawText,
        };
      };

      interface BuffPhaseCue {
        side: 'A' | 'B';
        box: HTMLElement | null;
        fighterSnap?: FighterSnapshot | null;
        text: string;
        cssClass: string;
        fxType: 'heal' | 'shield' | 'sp' | 'buff' | 'cleanse' | 'ability';
        overlayStatusType?: string;
        numberOpts?: Omit<FloatingCombatNumberOptions, 'side'>;
      }

      const selfBuffCues: BuffPhaseCue[] = [];
      const debuffTextsForPhase4: string[] = [];

      const parsedAppliedEffects = (ev.appliedEffects ?? []).map(raw => ({
        raw,
        parsed: parseNamedEffectTarget(raw),
      }));
      const hasNamedAllyHealReports = parsedAppliedEffects.some(
        x => x.parsed.hasPrefix && x.parsed.side === attSide && /^ฟื้นฟู \+\d+/.test(x.parsed.body)
      );
      const hasNamedAllyShieldReports = parsedAppliedEffects.some(
        x => x.parsed.hasPrefix && x.parsed.side === attSide && /^เกราะ \+\d+/.test(x.parsed.body)
      );
      const hasNamedAllySpReports = parsedAppliedEffects.some(
        x => x.parsed.hasPrefix && x.parsed.side === attSide && /^ฟื้น SP \+\d+/.test(x.parsed.body)
      );

      // 1) ฮีลฟื้นฟู HP (หากมีรายงานแยกรายตัวในทีมแล้ว ให้ไปแสดงบนตัวละครแต่ละตัวแทน)
      if (ev.healed > 0 && !hasNamedAllyHealReports) {
        selfBuffCues.push({
          side: attSide,
          box: attBox,
          fighterSnap: attFighterSnap,
          text: `💚 ฟื้นฟู +${ev.healed} HP`,
          cssClass: 'float-heal',
          fxType: 'heal',
          numberOpts: { value: ev.healed, kind: 'heal', subLabel: '💚 ฟื้นฟู' },
        });
      }

      // 2) ได้รับเกราะป้องกัน (Shield)
      if (ev.shieldGained > 0 && !hasNamedAllyShieldReports) {
        selfBuffCues.push({
          side: attSide,
          box: attBox,
          fighterSnap: attFighterSnap,
          text: `🛡️ เกราะป้องกัน +${ev.shieldGained}`,
          cssClass: 'float-shield',
          fxType: 'shield',
          numberOpts: { value: ev.shieldGained, kind: 'shield', subLabel: '🛡️ เกราะป้องกัน' },
        });
      }

      // 3) ฟื้นฟู SP
      if (ev.spChanged && ev.spChanged > 0 && !hasNamedAllySpReports) {
        const spLabel =
          ev.actionType === 'normal'
            ? `💧 พักหายใจ +${ev.spChanged} SP`
            : `💧 ฟื้นฟู +${ev.spChanged} SP`;
        selfBuffCues.push({
          side: attSide,
          box: attBox,
          fighterSnap: attFighterSnap,
          text: spLabel,
          cssClass: 'float-sp-gain',
          fxType: 'sp',
        });
      }

      // 4) คัดแยกรายการบัฟ/เกราะพิเศษ/ล้างสถานะ (Phase 3) ออกจากดีบัฟศัตรู (Phase 4)
      const rawPositiveBuffCodes = [
        'buff_atk',
        'buff_def',
        'buff_spd',
        'buff_cri',
        'buff_flee',
        'buff_hit',
        'buff_ab',
        'buff_block',
        'shield',
        'regen',
        'regen_pct',
        'counter_stance',
        'yata_mirror',
        'shadow_clone',
        'raging_thunder',
        'fire_skin',
        'ice_skin',
        'berserk',
        'energy_coat',
        'golden_bell_shield',
        'elemental_ward',
        'iron_body',
        'iron_fortress',
        'ant_swarm',
        'bee_swarm',
        'spirit_orb',
        'item_buff_fury',
        'item_buff_ironbark',
        'item_buff_zephyr',
        'item_buff_purity',
      ];

      for (const { raw: effText, parsed } of parsedAppliedEffects) {
        const bodyEff = parsed.body;
        const cueSide: 'A' | 'B' = parsed.side ?? attSide;
        const cueBox: HTMLElement | null = parsed.box ?? attBox;
        const cueSnap: FighterSnapshot | null = parsed.fighter ?? attFighterSnap;

        // ข้ามข้อความที่แสดงไปแล้วในขั้นตอนก่อนหน้าเพื่อไม่ให้ซ้ำซ้อน
        if (
          effText.includes('เลือดไหลจากการเคลื่อนไหว') ||
          bodyEff.startsWith('พักหายใจ +') ||
          (!parsed.hasPrefix && ev.healed > 0 && bodyEff.startsWith('ฟื้นฟู +')) ||
          (!parsed.hasPrefix && ev.shieldGained > 0 && bodyEff.startsWith('เกราะ +')) ||
          (!parsed.hasPrefix && ev.spChanged && ev.spChanged > 0 && bodyEff.startsWith('ฟื้น SP +'))
        ) {
          continue;
        }

        // รายงานฟื้นฟู/เกราะ/SP แบบระบุชื่อเพื่อนร่วมทีมใน 2v2/3v3 (เช่น water_aoe, earth_aoe, plant_aoe, medical_aoe)
        if (parsed.hasPrefix && parsed.side === attSide) {
          const namedHealMatch = /^ฟื้นฟู \+(\d+)/.exec(bodyEff);
          if (namedHealMatch) {
            const hVal = parseInt(namedHealMatch[1], 10);
            if (hVal > 0) {
              selfBuffCues.push({
                side: cueSide,
                box: cueBox,
                fighterSnap: cueSnap,
                text: `💚 ฟื้นฟู +${hVal} HP`,
                cssClass: 'float-heal',
                fxType: 'heal',
                numberOpts: { value: hVal, kind: 'heal', subLabel: '💚 ฟื้นฟู' },
              });
            }
            continue;
          }
          const namedShieldMatch = /^เกราะ \+(\d+)/.exec(bodyEff);
          if (namedShieldMatch) {
            const sVal = parseInt(namedShieldMatch[1], 10);
            if (sVal > 0) {
              selfBuffCues.push({
                side: cueSide,
                box: cueBox,
                fighterSnap: cueSnap,
                text: `🛡️ เกราะป้องกัน +${sVal}`,
                cssClass: 'float-shield',
                fxType: 'shield',
                numberOpts: { value: sVal, kind: 'shield', subLabel: '🛡️ เกราะป้องกัน' },
              });
            }
            continue;
          }
        }

        if (rawPositiveBuffCodes.includes(bodyEff)) {
          // ดึงค่าจริง (% และจำนวนเทิร์น) จาก Snapshot ของตัวละครที่ได้รับบัฟ
          const matchedEf = cueSnap?.effects.find(e => e.type === bodyEff) || {
            type: bodyEff as ActiveEffect['type'],
            duration: 2,
          };
          const b = formatStatusEffectBadge(matchedEf);
          const statDetail = b.text.replace(/^[^\s]+\s+/, '');
          const label = bodyEff.startsWith('buff_')
            ? `⬆️ ${b.icon} ${b.name} (${statDetail})`
            : `${b.icon} บัฟ${b.name}! (${statDetail})`;
          const isShieldFamily =
            bodyEff === 'shield' ||
            bodyEff === 'energy_coat' ||
            bodyEff === 'golden_bell_shield' ||
            bodyEff === 'elemental_ward' ||
            bodyEff === 'iron_body' ||
            bodyEff === 'iron_fortress';
          const isSpecialOverlayBuff =
            isShieldFamily ||
            bodyEff.startsWith('buff_') ||
            bodyEff.startsWith('item_buff_') ||
            bodyEff === 'counter_stance' ||
            bodyEff === 'yata_mirror' ||
            bodyEff === 'shadow_clone' ||
            bodyEff === 'raging_thunder' ||
            bodyEff === 'berserk' ||
            bodyEff === 'regen' ||
            bodyEff === 'regen_pct' ||
            bodyEff === 'fire_skin' ||
            bodyEff === 'ice_skin' ||
            bodyEff === 'bee_swarm' ||
            bodyEff === 'ant_swarm';
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: label,
            cssClass: isShieldFamily ? 'float-shield' : 'float-status-buff',
            fxType: isShieldFamily ? 'shield' : 'buff',
            overlayStatusType: isSpecialOverlayBuff ? bodyEff : undefined,
          });
        } else if (bodyEff.includes('ผิวกายเพลิง') && !bodyEff.includes('สะท้อนเผาไหม้ใส่')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `🔥 ผิวกายเพลิง! (ดาเมจไฟ+20% & สะท้อนเผาไหม้)`,
            cssClass: 'float-status-buff',
            fxType: 'buff',
            overlayStatusType: 'fire_skin',
          });
        } else if (bodyEff.includes('ผิวกายเหมันต์') && !bodyEff.includes('สะท้อนแช่แข็งใส่')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `🧊 ผิวกายเหมันต์! (DEF+20% & สะท้อนแช่แข็ง)`,
            cssClass: 'float-status-buff',
            fxType: 'buff',
            overlayStatusType: 'ice_skin',
          });
        } else if (bodyEff.includes('คลั่งศึก')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `💢 คลั่งศึก! (ATK+30% / SPD+20%)`,
            cssClass: 'float-status-buff',
            fxType: 'buff',
            overlayStatusType: 'berserk',
          });
        } else if (bodyEff.includes('กางเกราะพลังงาน')) {
          const isDefenderBulwark = Boolean(ev.targetName && effText.startsWith(`${ev.targetName} [`));
          selfBuffCues.push({
            side: isDefenderBulwark ? defSide : cueSide,
            box: isDefenderBulwark ? defBox : cueBox,
            fighterSnap: isDefenderBulwark ? defFighterSnap : cueSnap,
            text: `🛡️⚡ กางเกราะพลังงาน (Energy Coat)!`,
            cssClass: 'float-shield',
            fxType: 'shield',
            overlayStatusType: 'energy_coat',
          });
        } else if (bodyEff.includes('กางเกราะระฆังทอง')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `🔔 กางเกราะระฆังทอง!`,
            cssClass: 'float-shield',
            fxType: 'shield',
            overlayStatusType: 'golden_bell_shield',
          });
        } else if (bodyEff.includes('กางเกราะสลายธาตุ')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `💠 กางเกราะสลายธาตุ!`,
            cssClass: 'float-shield',
            fxType: 'shield',
            overlayStatusType: 'elemental_ward',
          });
        } else if (bodyEff.includes('เข้าสู่สภาวะกายาเหล็ก')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `🦾 กายาเหล็ก! (DEF+50% / กันสตัน 100%)`,
            cssClass: 'float-shield',
            fxType: 'shield',
            overlayStatusType: 'iron_body',
          });
        } else if (bodyEff.includes('ค่ายกลปราการเหล็ก')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `🏰 ค่ายกลปราการเหล็ก! (ลดดาเมจ 15%)`,
            cssClass: 'float-shield',
            fxType: 'shield',
            overlayStatusType: 'iron_fortress',
          });
        } else if (bodyEff.includes('ไม่สามารถทับซ้อนกับ')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `🛡️ ${bodyEff}`,
            cssClass: 'float-shield',
            fxType: 'shield',
          });
        } else if (bodyEff.startsWith('ล้างสถานะ')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `✨ ${bodyEff}`,
            cssClass: 'float-cleanse',
            fxType: 'cleanse',
          });
        } else if (bodyEff.startsWith('เกจ +')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `⚡ ${bodyEff}`,
            cssClass: 'float-ability',
            fxType: 'ability',
          });
        } else if (bodyEff.startsWith('ฟื้น SP +')) {
          selfBuffCues.push({
            side: cueSide,
            box: cueBox,
            fighterSnap: cueSnap,
            text: `💧 ${bodyEff}`,
            cssClass: 'float-sp-gain',
            fxType: 'sp',
          });
        } else if (bodyEff.includes('Energy Coat:')) {
          selfBuffCues.push({
            side: parsed.hasPrefix ? cueSide : defSide,
            box: parsed.hasPrefix ? cueBox : defBox,
            fighterSnap: parsed.hasPrefix ? cueSnap : defFighterSnap,
            text: `🛡️⚡ ${bodyEff}`,
            cssClass: 'float-shield',
            fxType: 'shield',
          });
        } else if (
          bodyEff.startsWith('ภูมิคุ้มกัน') ||
          bodyEff.startsWith('จิตสงบนิ่ง ต้านทาน') ||
          bodyEff.startsWith('ต้านทาน ')
        ) {
          selfBuffCues.push({
            side: parsed.hasPrefix ? cueSide : defSide,
            box: parsed.hasPrefix ? cueBox : defBox,
            fighterSnap: parsed.hasPrefix ? cueSnap : defFighterSnap,
            text: `🛡️ ${bodyEff}`,
            cssClass: 'float-cleanse',
            fxType: 'cleanse',
          });
        } else if (effText.includes('Ability')) {
          selfBuffCues.push({
            side: attSide,
            box: attBox,
            fighterSnap: attFighterSnap,
            text: `✨ ${effText}`,
            cssClass: 'float-ability',
            fxType: 'ability',
          });
        } else if (
          effText.includes('คำรามพยัคฆ์') ||
          effText.includes('คริติคอลทะลุเกราะ') ||
          effText.includes('สุราติดไฟ') ||
          effText.includes('เงามายาฟันซ้ำ')
        ) {
          selfBuffCues.push({
            side: attSide,
            box: attBox,
            fighterSnap: attFighterSnap,
            text: effText.startsWith('👥') || effText.startsWith('🔥') ? effText : `✨ ${effText}`,
            cssClass: 'float-ability',
            fxType: 'ability',
          });
        } else if (effText.includes('กางโล่รับดาเมจแทน')) {
          // แสดงป้าย "🛡️ รับแทน!" และตัวเลขดาเมจบนตัว Tank ไปแล้วใน dispatchAllTargetImpacts
          continue;
        } else if (
          // แยกข้อความบัพ/ฮีล/เกราะ/ล้างดีบัฟ/เร่งเกจ/โบนัสดาเมจ ของฝั่งผู้ร่าย ออกจากดีบัฟศัตรู (รองรับทั้งท่าซัพพอร์ต ท่าโจมตี และ Ability)
          /(ฮีล|บัฟ|เกราะ(?:ทีม|หลอมเหลว|อัสนี|ธารน้ำแข็ง|หนาม|กระแทก|เขาเกลียว|ปฐพี|\s*\+?\d+%)|กระดองไคติน|บาเรีย|ม่านวายุ|ล้าง(?:ดีบัฟ|\s*\d+\s*ดีบัฟ)|เร่งเกจ|รีเจน|Regen|ฟื้นฟู\s*\+|ฟื้น\s*\+|ดูดเลือด[^\d+]*\+|สูบเลือด[^\d+]*\+|อัญเชิญ|ฝูงมด|ฝูงผึ้ง|ดาเมจ\s*\+|\+\d+%?\s*(?:ดาเมจ|คริ|AB)|(?:ATK|DEF|SPD|CRI|AB|HIT|FLEE)%?(?:\/(?:ATK|DEF|SPD|CRI|AB|HIT|FLEE)%?)*\s*\+|เกจ\s*\+|แรงขึ้น\s*\+|พลังคริสะสม|คริติคอล\s*100%|ปลุกจากนิทรา)/.test(
            effText
          ) &&
          !effText.includes('บล็อกสำเร็จ') &&
          !effText.includes('บล็อคสำเร็จ') &&
          !effText.includes('สวนกลับ') &&
          !effText.includes('สะท้อน') &&
          !effText.includes('ลดดาเมจ') &&
          !effText.includes('กางเกราะพลังงาน') &&
          !effText.includes('ดูดซับ SP') &&
          !effText.includes('ดูดซับปราณ') &&
          !effText.includes('ลดคริ')
        ) {
          const colonIdx = effText.indexOf(':');
          const bodyText = colonIdx >= 0 ? effText.slice(colonIdx + 1).trim() : effText;
          const parts = bodyText
            .split(/(?:,|&|·| และ | พร้อม)/)
            .map(s => s.trim())
            .filter(Boolean);

          const negativePartRe = /(สตัน|แช่แข็ง|เผาไหม้|พิษ|สโลว์|ตาบอด|สับสน|เลือดไหล|ยั่วยุ|หลับ|ใบ้|เปราะบาง|กลายเป็นหิน|ตรึงร่าง|อัมพาต|คำสาป|ก่อกวน|ลด\s*(?:ATK|DEF|SPD|CRI|HIT|เกจ)|ตัด\s*(?:SP|เกจ)|เผา\s*SP|ดูด\s*SP|สูบ\s*[^+]*-\d+\s*SP|-\d+\s*SP|สลาย(?:บัฟ|\s*\d+\s*บัฟ)|ลบล้างบัฟ|ล้าง\s*\d+\s*บัฟ|ทำลายเกราะ)/;
          const positivePartRe = /(ฮีล|บัฟ|เกราะ|กระดองไคติน|บาเรีย|ม่านวายุ|ล้าง(?:ดีบัฟ|\s*\d+\s*ดีบัฟ)|เร่งเกจ|รีเจน|Regen|ฟื้นฟู|ฟื้น\s*\+|ดูดเลือด|สูบเลือด|\+\d+\s*SP|อัญเชิญ|ฝูงมด|ฝูงผึ้ง|ขโมยเกจ|ดาเมจ\s*\+|\+\d+%?\s*(?:ดาเมจ|คริ|AB)|(?:ATK|DEF|SPD|CRI|AB|HIT|FLEE)%?(?:\/(?:ATK|DEF|SPD|CRI|AB|HIT|FLEE)%?)*\s*\+|เกจ\s*\+|แรงขึ้น\s*\+|พลังคริสะสม|คริติคอล\s*100%|ปลุกจากนิทรา)/;

          const remainingDebuffParts: string[] = [];
          for (const part of parts) {
            const isNeg = negativePartRe.test(part);
            const isPos = positivePartRe.test(part);
            if (isPos && !isNeg) {
              const isCleanse = /ล้าง(?:ดีบัฟ|\s*\d+\s*ดีบัฟ)/.test(part);
              const isShield = /เกราะ|กระดองไคติน|บาเรีย|ม่านวายุ/.test(part);
              const isHeal = /ฮีล|ฟื้นฟู|ดูดเลือด|สูบเลือด|รีเจน|Regen/.test(part);
              const isSp = /\+\d+\s*SP|ฟื้น\s*\+\d+\s*SP/.test(part);
              selfBuffCues.push({
                side: cueSide,
                box: cueBox,
                fighterSnap: cueSnap,
                text: isCleanse
                  ? `✨ ${part}`
                  : isShield
                  ? `🛡️ ${part}`
                  : isHeal
                  ? `💚 ${part}`
                  : isSp
                  ? `💧 ${part}`
                  : `⬆️ ${part}`,
                cssClass: isCleanse
                  ? 'float-cleanse'
                  : isShield
                  ? 'float-shield'
                  : isSp
                  ? 'float-sp-gain'
                  : 'float-status-buff',
                fxType: isCleanse ? 'cleanse' : isShield ? 'shield' : isHeal ? 'heal' : isSp ? 'sp' : 'buff',
              });
            } else if (isNeg) {
              remainingDebuffParts.push(part);
            }
          }
          if (remainingDebuffParts.length > 0) {
            debuffTextsForPhase4.push(remainingDebuffParts.join(' & '));
          }
        } else {
          // ส่งต่อไปยัง Phase 4 (ดีบัฟ / สถานะผิดปกติฝั่งศัตรู)
          debuffTextsForPhase4.push(effText);
        }
      }

      // ★ แสดงผล Phase 3 (Self Buff & Recovery) ทีละขั้นแบบเหลื่อมเวลา ไม่ให้ป้ายซ้อนทับกัน (รองรับบัฟหมู่ทุกตัวในทีม) ★
      if (selfBuffCues.length > 0) {
        const updatedBuffBoxes = new Set<HTMLElement>();
        if (attFighterSnap && attBox) {
          updateUnitOverheadDom(attSide, attFighterSnap, false);
          pulseOverheadStatusPills(attBox, 'buff');
          updatedBuffBoxes.add(attBox);
        }
        for (const cue of selfBuffCues) {
          if (cue.box && !updatedBuffBoxes.has(cue.box)) {
            if (cue.fighterSnap) {
              updateUnitOverheadDom(cue.side, cue.fighterSnap, false);
            }
            pulseOverheadStatusPills(cue.box, 'buff');
            updatedBuffBoxes.add(cue.box);
          }
        }

        let playedHealSfx = false;
        let playedShieldSfx = false;
        let playedSpSfx = false;
        let playedBuffSfx = false;
        const healFxBoxes = new Set<HTMLElement>();
        const shieldFxBoxes = new Set<HTMLElement>();
        const spFxBoxes = new Set<HTMLElement>();
        const buffFxBoxes = new Set<HTMLElement>();

        for (let i = 0; i < selfBuffCues.length; i++) {
          const cue = selfBuffCues[i];
          if (i > 0) {
            const sameBoxAsPrev = cue.box === selfBuffCues[i - 1].box;
            await delay((sameBoxAsPrev ? 180 : 65) / speedDiv);
          }
          if (cue.numberOpts) {
            spawnFloatingCombatNumber(cue.box, { side: cue.side, ...cue.numberOpts });
          } else {
            spawnFloatingText(cue.side, cue.text, cue.cssClass, cue.box);
          }
          if (cue.box) {
            arenaCanvas.spawnBuffParticles(cue.box, cue.fxType);
            if (cue.fxType === 'heal') {
              if (!playedHealSfx) {
                playedHealSfx = true;
                audioManager.playSfx('sfx_heal', { speedRate: speedDiv });
              }
              if (!healFxBoxes.has(cue.box)) {
                healFxBoxes.add(cue.box);
                triggerHealGlow(cue.box, 750 / speedDiv);
                triggerBuffWave(cue.box, 750 / speedDiv, 'heal');
              }
            } else if (cue.fxType === 'shield') {
              if (!playedShieldSfx) {
                playedShieldSfx = true;
                audioManager.playSfx('sfx_shield_block', { speedRate: speedDiv });
              }
              if (!shieldFxBoxes.has(cue.box)) {
                shieldFxBoxes.add(cue.box);
                triggerBuffWave(cue.box, 750 / speedDiv, 'shield');
              }
              triggerStatusCCOverlay(cue.box, cue.overlayStatusType || 'shield', 900 / speedDiv);
            } else if (cue.fxType === 'sp') {
              if (!playedSpSfx) {
                playedSpSfx = true;
                audioManager.playSfx('sfx_buff', { speedRate: speedDiv, volumeScale: 0.78 });
              }
              if (!spFxBoxes.has(cue.box)) {
                spFxBoxes.add(cue.box);
                triggerBuffWave(cue.box, 750 / speedDiv, 'sp');
              }
            } else {
              if (!playedBuffSfx) {
                playedBuffSfx = true;
                audioManager.playSfx('sfx_buff', { speedRate: speedDiv });
              }
              if (!buffFxBoxes.has(cue.box)) {
                buffFxBoxes.add(cue.box);
                triggerBuffWave(cue.box, 750 / speedDiv, cue.fxType);
              }
              if (cue.overlayStatusType) {
                triggerStatusCCOverlay(cue.box, cue.overlayStatusType, 850 / speedDiv);
              }
            }
          }
        }

        const holdBuffMs = Math.max(450, 900 - (selfBuffCues.length - 1) * 140);
        await delay(holdBuffMs / speedDiv);
      }

      // ------------------------------------------------------------------------
      // จังหวะที่ 4: Post-Hit Debuff & Status Ailment Phase (แสดงสถานะผิดปกติฝั่งเป้าหมายทีละขั้น ไม่ทับซ้อน)
      // ------------------------------------------------------------------------
      if (debuffTextsForPhase4.length > 0) {
        interface DebuffPhaseCue {
          side: 'A' | 'B';
          box: HTMLElement | null;
          fighterSnap?: FighterSnapshot | null;
          text: string;
          cssClass: string;
          ccFxType?: string;
          isPositive?: boolean;
          positiveFxType?: 'shield' | 'buff' | 'heal';
          reflectDamage?: number;
          reflectElement?: string;
          reflectLabel?: string;
          reflectIsMoltenBronze?: boolean;
          extraBiteDamage?: number;
          counterAttackDamage?: number;
          counterAttackElement?: string;
          counterAttackLabel?: string;
          counterAttackIsPincer?: boolean;
        }

        const debuffCues: DebuffPhaseCue[] = [];
        const rawNegativeDebuffCodes = [
          'debuff_atk',
          'debuff_def',
          'debuff_spd',
          'debuff_cri',
          'debuff_hit',
          'vulnerable',
          'slow',
          'wine_mist',
        ];
        const rawCcCodes = [
          'stun',
          'freeze',
          'sleep',
          'confuse',
          'confusion',
          'silence',
          'petrify',
          'stone_curse',
          'taunt',
          'root',
          'blind',
          'paralysis',
        ];
        const rawDotCodes = ['burn', 'poison', 'bleed', 'curse'];

        for (const effText of debuffTextsForPhase4) {
          const parsedDef = parseNamedEffectTarget(effText);
          const bodyDef = parsedDef.body;
          const targetSide: 'A' | 'B' = parsedDef.side ?? defSide;
          const targetBox: HTMLElement | null = parsedDef.box ?? defBox;
          const targetSnap: FighterSnapshot | null = parsedDef.fighter ?? defFighterSnap;

          if (rawNegativeDebuffCodes.includes(bodyDef)) {
            const matchedEf = targetSnap?.effects.find(e => e.type === bodyDef) || {
              type: bodyDef as ActiveEffect['type'],
              duration: 2,
            };
            const d = formatStatusEffectBadge(matchedEf);
            const statDetail = d.text.replace(/^[^\s]+\s+/, '');
            const label =
              bodyDef === 'vulnerable'
                ? `💔 ติดเปราะบาง! (${statDetail})`
                : `⬇️ ${d.icon} ${d.name} (${statDetail})`;
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: label,
              cssClass: 'float-status-debuff',
              ccFxType: bodyDef,
            });
          } else if (rawCcCodes.includes(bodyDef)) {
            const normType =
              bodyDef === 'confusion'
                ? 'confuse'
                : bodyDef === 'stone_curse'
                ? 'petrify'
                : bodyDef;
            const matchedEf = targetSnap?.effects.find(
              e => e.type === bodyDef || e.type === normType
            ) || {
              type: bodyDef as ActiveEffect['type'],
              duration: 1,
            };
            const d = formatStatusEffectBadge(matchedEf);
            let cssClass = 'float-status-debuff';
            if (normType === 'stun') cssClass = 'float-cc-stun';
            else if (normType === 'freeze') cssClass = 'float-cc-freeze';
            else if (normType === 'sleep') cssClass = 'float-cc-sleep';
            else if (normType === 'petrify') cssClass = 'float-cc-petrify';
            else if (normType === 'silence') cssClass = 'float-cc-silence';
            else if (normType === 'paralysis') cssClass = 'float-dot-thunder';

            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `${d.icon} ติด${d.name}! (${d.duration}T)`,
              cssClass,
              ccFxType: normType,
            });
          } else if (rawDotCodes.includes(bodyDef)) {
            const matchedEf = targetSnap?.effects.find(e => e.type === bodyDef) || {
              type: bodyDef as ActiveEffect['type'],
              duration: 2,
            };
            const d = formatStatusEffectBadge(matchedEf);
            let cssClass = 'float-status-debuff';
            let label = `${d.icon} ติด${d.name}! (${d.duration}T)`;
            if (bodyDef === 'burn') {
              cssClass = 'float-dot-burn';
            } else if (bodyDef === 'poison') {
              cssClass = 'float-dot-poison';
              label = `${d.icon} ติด${d.name} (x${d.stacks || 1} ${d.duration}T)`;
            } else if (bodyDef === 'bleed') {
              cssClass = 'float-dot-bleed';
            } else if (bodyDef === 'curse') {
              cssClass = 'float-dot-curse';
              label = `🔮 ติดคำสาปมรณะ! (ลด HP 3%/T)`;
            }
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: label,
              cssClass,
              ccFxType: bodyDef,
            });
          } else if (bodyDef === 'ติดพิษ') {
            const matchedEf = targetSnap?.effects.find(e => e.type === 'poison') || {
              type: 'poison' as ActiveEffect['type'],
              duration: 3,
              stacks: 1,
            };
            const d = formatStatusEffectBadge(matchedEf);
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `${d.icon} ติด${d.name} (x${d.stacks || 1} ${d.duration}T)`,
              cssClass: 'float-dot-poison',
              ccFxType: 'poison',
            });
          } else if (bodyDef.includes('Ignite Burst')) {
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `🔥 เผาไหม้ซ้ำ (Ignite Burst!)`,
              cssClass: 'float-dot-burn',
              ccFxType: 'burn',
            });
          } else if (bodyDef.includes('ทุบเกราะแตก')) {
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `🔨 ทุบเกราะแตก! (DEF-30% 2T & สตัน 1T)`,
              cssClass: 'float-status-debuff',
              ccFxType: 'stun',
            });
          } else if (bodyDef.includes('เนตรมรณะพิษอเวจี')) {
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `☠️ เนตรมรณะพิษอเวจี! (พิษ x2 & DEF-30%)`,
              cssClass: 'float-dot-poison',
              ccFxType: 'poison',
            });
          } else if (bodyDef.includes('ติดใบ้') && bodyDef.includes('คำสาปมรณะ')) {
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `🔕🔮 ใบ้ + คำสาปมรณะ + สลายบัฟ!`,
              cssClass: 'float-dispel',
              ccFxType: 'silence',
            });
          } else if (bodyDef.includes('สลายบัฟทั้งหมด และ')) {
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `✨ สลายบัฟทั้งหมด & ตาบอด (2T)`,
              cssClass: 'float-dispel',
              ccFxType: 'blind',
            });
          } else if (bodyDef.startsWith('สลายบัฟ [')) {
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `✨ ${bodyDef}`,
              cssClass: 'float-dispel',
            });
          } else if (bodyDef.startsWith('ตัด SP') || bodyDef.includes('ตัด SP')) {
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `💧 ${bodyDef}`,
              cssClass: 'float-sp-drain',
            });
          } else if (bodyDef.startsWith('ลดเกจ') || bodyDef.includes('ตัดเกจ')) {
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `⚡ ${bodyDef}`,
              cssClass: 'float-status-debuff',
            });
          } else if (effText.includes('ไอกรดพิษแพร่พิษใส่')) {
            // บาซิลิสก์ (caustic_venom_aura): ผู้รับโจมตีปล่อยไอกรดพิษใส่ผู้โจมตี
            debuffCues.push({
              side: defSide,
              box: defBox,
              text: '☠️ ไอกรดพิษทำงาน!',
              cssClass: 'float-ability',
              isPositive: true,
              positiveFxType: 'buff',
            });
            debuffCues.push({
              side: attSide,
              box: attBox,
              text: '☠️ ติดพิษ! (ไอกรดพิษ 3T)',
              cssClass: 'float-dot-poison',
              ccFxType: 'poison',
              isPositive: false,
            });
          } else if (effText.includes('สะท้อนเผาไหม้ใส่')) {
            debuffCues.push({
              side: attSide,
              box: attBox,
              text: '🔥 ติดเผาไหม้! (สะท้อนผิวกายเพลิง)',
              cssClass: 'float-dot-burn',
              ccFxType: 'burn',
              isPositive: false,
            });
          } else if (effText.includes('สะท้อนแช่แข็งใส่')) {
            debuffCues.push({
              side: attSide,
              box: attBox,
              text: '❄️ ติดแช่แข็ง! (สะท้อนผิวกายเหมันต์)',
              cssClass: 'float-cc-freeze',
              ccFxType: 'freeze',
              isPositive: false,
            });
          } else if (effText.includes('ลูกแก้วสะกดจิตสะท้อนใส่')) {
            debuffCues.push({
              side: attSide,
              box: attBox,
              text: '🌀 ติดสับสน! (ลูกแก้วสะกดจิต)',
              cssClass: 'float-status-debuff',
              ccFxType: 'confuse',
              isPositive: false,
            });
          } else if (effText.includes('สะท้อนแสงจ้า!')) {
            debuffCues.push({
              side: attSide,
              box: attBox,
              text: '🌑 ติดตาบอด! (กระจกยาตะ 2T)',
              cssClass: 'float-status-debuff',
              ccFxType: 'blind',
              isPositive: false,
            });
          } else if (
            (effText.includes('บล็อกสำเร็จ') ||
              effText.includes('บล็อคสำเร็จ') ||
              effText.includes('ลดดาเมจ') ||
              effText.includes('เป็นเกราะ') ||
              effText.includes('กางเกราะ')) &&
            !effText.includes('สวนกลับ')
          ) {
            const hasLeadingShield = effText.startsWith('🛡️') || effText.startsWith('🧱');
            debuffCues.push({
              side: defSide,
              box: defBox,
              text: hasLeadingShield ? effText : `🛡️ ${effText}`,
              cssClass: 'float-shield',
              isPositive: true,
              positiveFxType: 'shield',
            });
          } else if (effText.includes('กัดซ้ำ')) {
            const biteDmgMatch = /กัดซ้ำ[^0-9]*-?(\d+)/.exec(effText);
            const extraBiteDamage = biteDmgMatch ? parseInt(biteDmgMatch[1], 10) : 0;
            debuffCues.push({
              side: defSide,
              box: defBox,
              text: '🦷 เศียรที่สองกัดซ้ำ!',
              cssClass: 'float-ability',
              isPositive: false,
              extraBiteDamage: extraBiteDamage > 0 ? extraBiteDamage : undefined,
            });
          } else if (
            effText.includes('สวนกลับ') ||
            effText.includes('สะท้อน') ||
            effText.includes('หลบหลีกสำเร็จ') ||
            effText.includes('หลบสำเร็จ') ||
            effText.startsWith('Ability [')
          ) {
            const reflectDmgMatch = /(?:สะท้อน(?:เพลิงโลหะ|คมโลหะ|พิษ)?|สวนกลับ)\s+(\d+)/.exec(effText);
            const reflectDamage = reflectDmgMatch ? parseInt(reflectDmgMatch[1], 10) : 0;
            const isMoltenBronze = effText.includes('สะท้อนเพลิงโลหะ');
            const isMetalReflect = effText.includes('สะท้อนคมโลหะ');
            const isPincerCounter = effText.includes('หนีบสวนกลับ');
            const isCarapaceCounter = effText.includes('กระดองหนามสวนกลับ');
            const isHornCounter = effText.includes('ขวิดสายฟ้าสวนกลับ');
            const isBurrowCounter = effText.includes('ดำดินแทงสวนกลับ');
            const isLeafCounter = effText.includes('คมมีดใบไม้สวนกลับ');
            const isSnowCounter = effText.includes('ระบำหิมะสวนกลับ');
            const isMeleeCounter =
              effText.includes('สวนกลับ') &&
              reflectDamage > 0 &&
              !isMoltenBronze &&
              !effText.includes('สะท้อน');
            const defElem = getFighterElement(defSide, ev.targetName, ev.snapshot) || 'fire';
            const reflectElement = isMoltenBronze
              ? 'fire'
              : isMetalReflect || isCarapaceCounter
              ? 'metal'
              : isPincerCounter
              ? 'water'
              : isHornCounter
              ? 'lightning'
              : isBurrowCounter
              ? 'earth'
              : isLeafCounter
              ? 'plant'
              : isSnowCounter
              ? 'ice'
              : effText.includes('สะท้อนพิษ')
              ? 'poison'
              : defElem;
            const reflectLabel = isMoltenBronze
              ? '🔥 สะท้อนเพลิงโลหะ'
              : isMetalReflect
              ? '⚙️ สะท้อนคมโลหะ'
              : isPincerCounter
              ? '🦀 หนีบสวนกลับ'
              : isCarapaceCounter
              ? '🐢 กระดองหนามสวนกลับ'
              : isHornCounter
              ? '⚡ ขวิดสายฟ้าสวนกลับ'
              : isBurrowCounter
              ? '🪨 ดำดินแทงสวนกลับ'
              : isLeafCounter
              ? '🌿 คมมีดใบไม้สวนกลับ'
              : isSnowCounter
              ? '❄️ ระบำหิมะสวนกลับ'
              : effText.includes('สวนกลับ')
              ? `${reflectElement === 'fire' ? '🔥' : '⚡'} สวนกลับ`
              : '🛡️ สะท้อนดาเมจ';

            if (isMeleeCounter) {
              debuffCues.push({
                side: defSide,
                box: defBox,
                text: isPincerCounter
                  ? '🦀 ก้ามปูหนีบสวนกลับ!'
                  : isCarapaceCounter
                  ? '🐢 กระดองหนามกัดสวนกลับ!'
                  : isHornCounter
                  ? '⚡ ขวิดสายฟ้าสวนกลับ!'
                  : `${reflectLabel}!`,
                cssClass: 'float-ability',
                isPositive: true,
                positiveFxType: 'buff',
                counterAttackDamage: reflectDamage,
                counterAttackElement: reflectElement,
                counterAttackLabel: reflectLabel,
                counterAttackIsPincer: isPincerCounter || isCarapaceCounter,
              });
            } else {
              debuffCues.push({
                side: defSide,
                box: defBox,
                text: isMoltenBronze
                  ? `🔥 สะท้อนเพลิงโลหะ!`
                  : reflectDamage > 0
                  ? `${reflectLabel}!`
                  : `⚡ ${effText}`,
                cssClass: 'float-ability',
                isPositive: true,
                positiveFxType: isMoltenBronze || effText.includes('สะท้อน') ? 'shield' : 'buff',
                reflectDamage: reflectDamage > 0 ? reflectDamage : undefined,
                reflectElement,
                reflectLabel,
                reflectIsMoltenBronze: isMoltenBronze,
              });
            }
          } else if (
            effText.includes('ฟื้น +') ||
            effText.includes('ได้รับบัฟ') ||
            effText.includes('ต้านทาน') ||
            effText.includes('กันสถานะ') ||
            effText.includes('อมตะ') ||
            effText.includes('คืนชีพ') ||
            effText.includes('ปราการ') ||
            effText.includes('ลดดาเมจ') ||
            effText.includes('กางเกราะพลังงาน') ||
            effText.includes('Energy Coat') ||
            effText.includes('ดูดซับ SP') ||
            effText.includes('ดูดซับปราณ') ||
            effText.includes('แปลงดาเมจ') ||
            effText.includes('เกราะ +') ||
            effText.includes('ลดคริ') ||
            effText.includes('เถาวัลย์พฤกษาดูดเลือด') ||
            effText.includes('เถาวัลย์ดูดเลือด')
          ) {
            const isShieldOrMitigation =
              effText.includes('ลดดาเมจ') ||
              effText.includes('เกราะ') ||
              effText.includes('ปราการ') ||
              effText.includes('Energy Coat') ||
              effText.includes('แปลงดาเมจ');
            const isHealPos =
              effText.includes('ฟื้น +') ||
              effText.includes('เถาวัลย์พฤกษาดูดเลือด') ||
              effText.includes('เถาวัลย์ดูดเลือด');
            const isSelfTradeoff = effText.includes('ลดดาเมจผู้ใช้เอง');
            debuffCues.push({
              side: isSelfTradeoff ? attSide : defSide,
              box: isSelfTradeoff ? attBox : defBox,
              text: isShieldOrMitigation ? `🛡️ ${effText}` : isHealPos ? `💚 ${effText}` : `✨ ${effText}`,
              cssClass: isShieldOrMitigation ? 'float-shield' : isHealPos ? 'float-heal' : 'float-status-buff',
              isPositive: true,
              positiveFxType: isHealPos
                ? 'heal'
                : isShieldOrMitigation
                ? 'shield'
                : 'buff',
            });
          } else {
            debuffCues.push({
              side: targetSide,
              box: targetBox,
              fighterSnap: targetSnap,
              text: `⚠️ ${bodyDef}`,
              cssClass: 'float-status-debuff',
            });
          }
        }

        if (debuffCues.length > 0) {
          const hasActualDebuff = debuffCues.some(c => !c.isPositive && !c.extraBiteDamage);
          const hasOnlyExtraBite = debuffCues.every(c => Boolean(c.extraBiteDamage));
          const statusCue = debuffCues.find(
            c =>
              !c.isPositive &&
              c.ccFxType &&
              [
                'stun',
                'freeze',
                'sleep',
                'petrify',
                'silence',
                'confuse',
                'confusion',
                'paralysis',
                'root',
                'blind',
                'taunt',
                'burn',
                'poison',
                'bleed',
                'curse',
              ].includes(c.ccFxType)
          );
          const hasShieldPositive = debuffCues.some(c => c.isPositive && c.positiveFxType === 'shield');
          if (!hasOnlyExtraBite) {
            if (hasActualDebuff) {
              audioManager.playSfx(
                statusCue ? resolveStatusCcSfx(statusCue.ccFxType) : 'sfx_debuff',
                { speedRate: speedDiv }
              );
            } else {
              audioManager.playSfx(hasShieldPositive ? 'sfx_shield_block' : 'sfx_buff', { speedRate: speedDiv });
            }
          }
          const hasDefActualDebuff = debuffCues.some(c => c.side === defSide && !c.isPositive && !c.extraBiteDamage);
          const hasAttActualDebuff = debuffCues.some(c => c.side === attSide && !c.isPositive && !c.extraBiteDamage);
          const updatedPhase4Boxes = new Set<HTMLElement>();
          if (defFighterSnap) {
            updateUnitOverheadDom(defSide, defFighterSnap, false);
            if (!hasOnlyExtraBite && defBox && debuffCues.some(c => c.box === defBox)) {
              pulseOverheadStatusPills(defBox, hasDefActualDebuff ? 'debuff' : 'buff');
              updatedPhase4Boxes.add(defBox);
            }
          }
          if (attFighterSnap && hasAttActualDebuff) {
            updateUnitOverheadDom(attSide, attFighterSnap, false);
            if (attBox) {
              pulseOverheadStatusPills(attBox, 'debuff');
              updatedPhase4Boxes.add(attBox);
            }
          }
          for (const cue of debuffCues) {
            if (cue.box && !updatedPhase4Boxes.has(cue.box) && !cue.extraBiteDamage) {
              if (cue.fighterSnap) {
                updateUnitOverheadDom(cue.side, cue.fighterSnap, false);
              }
              pulseOverheadStatusPills(cue.box, cue.isPositive ? 'buff' : 'debuff');
              updatedPhase4Boxes.add(cue.box);
            }
          }
          for (let i = 0; i < debuffCues.length; i++) {
            const cue = debuffCues[i];
            if (i > 0) {
              const sameBoxAsPrev = cue.box === debuffCues[i - 1].box;
              await delay((sameBoxAsPrev ? 180 : 65) / speedDiv);
            }
            if (cue.extraBiteDamage && cue.extraBiteDamage > 0 && cue.box && attBox) {
              // ★ Dedicated Cerberus Second-Head Extra Bite Animation + Floating Bite Damage ★
              const tartarusPalette = {
                primary: '#9333ea',
                secondary: '#ef4444',
                core: '#fef2f2',
                glow: 'rgba(220, 38, 38, 0.92)',
              };

              // จังหวะเว้นช่วงสั้นๆ ให้ผู้เล่นแยกการโจมตีหลักกับการกัดซ้ำได้ชัดเจน
              await delay(Math.round(150 / speedDiv));

              const biteLunge = computeDynamicLungeOffset(attBox, cue.box, {
                attSide,
                isMelee: true,
                isSignature: false,
                isCrit: false,
              });
              attBox.style?.setProperty('--lunge-x', `${biteLunge.lungeX}px`);
              attBox.style?.setProperty('--lunge-y', `${biteLunge.lungeY}px`);
              attBox.classList.add('is-lunging', 'is-extra-bite-casting');
              setUnitSpritePose(attBox, 'attack');
              spawnFloatingText(attSide, cue.text, cue.cssClass, attBox);
              audioManager.playSfx('sfx_cast_windup', { speedRate: speedDiv, pitchShift: 0.85 });

              await delay(Math.round(140 / speedDiv));

              // เอฟเฟกต์เขี้ยวขย้ำ (fang_bite) + ดาเมจลอยบนเป้าหมาย
              audioManager.playSfx('sfx_skill_dark', { speedRate: speedDiv, volumeScale: 0.8 });
              audioManager.playSfx('sfx_hit_normal', { speedRate: speedDiv, pitchShift: 1.1 });
              cue.box.classList.add('hit-flash', 'is-recoiling');
              setUnitSpritePose(cue.box, 'hit');
              arenaCanvas.spawnSpecialImpact(attBox, cue.box, {
                style: 'fang_bite',
                element: 'dark',
                durationMs: Math.round(360 / speedDiv),
                colorOverride: tartarusPalette,
              });
              spawnFloatingCombatNumber(cue.box, {
                side: cue.side,
                value: cue.extraBiteDamage,
                kind: 'damage',
                element: 'dark',
                subLabel: '🦷 กัดซ้ำ!',
              });
              if (defFighterSnap) {
                updateUnitOverheadDom(defSide, defFighterSnap, false);
              }
              markKoIfDefeated(defSide, ev.targetName);

              await delay(Math.round(250 / speedDiv));
              attBox.classList.remove('is-lunging', 'is-extra-bite-casting');
              setUnitSpritePose(attBox, 'idle');
              cue.box.classList.remove('hit-flash', 'is-recoiling');
              if (!cue.box.classList.contains('is-ko')) {
                setUnitSpritePose(cue.box, 'idle');
              }
              continue;
            }
            if (cue.counterAttackDamage && cue.counterAttackDamage > 0 && cue.box && attBox) {
              // ★ Dedicated Melee Counter-Attack Animation (e.g. Crab Iron Pincer Snap) + Floating Damage ★
              const cntElem = cue.counterAttackElement || 'water';
              const pincerPalette = cue.counterAttackIsPincer
                ? {
                    primary: '#0ea5e9',
                    secondary: '#38bdf8',
                    core: '#e0f2fe',
                    glow: 'rgba(14, 165, 233, 0.92)',
                  }
                : undefined;

              await delay(Math.round(120 / speedDiv));

              const counterLunge = computeDynamicLungeOffset(cue.box, attBox, {
                attSide: cue.side,
                isMelee: true,
                isSignature: false,
                isCrit: false,
              });
              cue.box.style?.setProperty('--lunge-x', `${counterLunge.lungeX}px`);
              cue.box.style?.setProperty('--lunge-y', `${counterLunge.lungeY}px`);
              cue.box.classList.add('is-lunging', 'is-extra-bite-casting');
              setUnitSpritePose(cue.box, 'attack');
              spawnFloatingText(cue.side, cue.text, cue.cssClass, cue.box);
              audioManager.playSfx('sfx_cast_windup', { speedRate: speedDiv, pitchShift: 1.05 });

              await delay(Math.round(130 / speedDiv));

              audioManager.playSfx('sfx_hit_normal', { speedRate: speedDiv, pitchShift: 1.15 });
              attBox.classList.add('hit-flash', 'is-recoiling');
              setUnitSpritePose(attBox, 'hit');
              arenaCanvas.spawnSpecialImpact(cue.box, attBox, {
                style: cue.counterAttackIsPincer ? 'fang_bite' : 'triple_claw',
                element: cntElem,
                durationMs: Math.round(340 / speedDiv),
                colorOverride: pincerPalette,
              });
              arenaCanvas.spawnHitSpark(attBox, 'normal', cntElem);
              spawnFloatingCombatNumber(attBox, {
                side: attSide,
                value: cue.counterAttackDamage,
                kind: 'damage',
                element: cntElem,
                subLabel: cue.counterAttackLabel || '⚡ สวนกลับ',
              });
              if (attFighterSnap) {
                updateUnitOverheadDom(attSide, attFighterSnap, false);
              }
              markKoIfDefeated(attSide, ev.actorName);

              await delay(Math.round(230 / speedDiv));
              cue.box.classList.remove('is-lunging', 'is-extra-bite-casting');
              if (!cue.box.classList.contains('is-ko')) {
                setUnitSpritePose(cue.box, 'idle');
              }
              attBox.classList.remove('hit-flash', 'is-recoiling');
              if (!attBox.classList.contains('is-ko')) {
                setUnitSpritePose(attBox, 'idle');
              }
              continue;
            }
            if (cue.reflectDamage && cue.reflectDamage > 0 && cue.box && attBox) {
              // ★ Dedicated Reflect / Counter Energy Animation + Floating Reflect Damage Number ★
              const refElem = cue.reflectElement || 'fire';
              const bronzePalette = cue.reflectIsMoltenBronze
                ? { primary: '#ff6d00', secondary: '#ffab40', core: '#fff3e0', glow: 'rgba(255, 111, 0, 0.92)' }
                : undefined;

              cue.box.classList.add('is-reflect-casting');
              spawnFloatingText(cue.side, cue.text, cue.cssClass, cue.box);
              audioManager.playSfx('sfx_shield_block', { speedRate: speedDiv });
              triggerBuffWave(cue.box, 650 / speedDiv, 'shield');
              arenaCanvas.spawnBuffParticles(cue.box, 'shield');
              triggerStatusCCOverlay(cue.box, 'shield', 650 / speedDiv);

              // Fire reflected energy bolts from Defender back to Attacker
              const travelMs = Math.round(210 / speedDiv);
              arenaCanvas.spawnProjectile(cue.box, [attBox], {
                element: refElem,
                style: cue.reflectIsMoltenBronze ? 'fireball' : 'orb',
                count: cue.reflectIsMoltenBronze ? 3 : 2,
                durationMs: travelMs,
                colorOverride: bronzePalette,
              });

              await delay(Math.max(90, travelMs - 20));
              cue.box.classList.remove('is-reflect-casting');

              // Impact flash + spark burst + Floating Reflect Damage Number on Attacker
              audioManager.playSfx('sfx_hit_normal', { speedRate: speedDiv });
              attBox.classList.add('hit-flash');
              arenaCanvas.spawnSpecialImpact(cue.box, attBox, {
                style: 'yata_mirror',
                element: refElem,
                durationMs: Math.round(320 / speedDiv),
                colorOverride: bronzePalette,
              });
              spawnFloatingCombatNumber(attBox, {
                side: attSide,
                value: cue.reflectDamage,
                kind: 'damage',
                element: refElem,
                subLabel: cue.reflectLabel || '🛡️ สะท้อน',
              });
              if (attFighterSnap) {
                updateUnitOverheadDom(attSide, attFighterSnap, false);
              }
              markKoIfDefeated(attSide, ev.actorName);
              setTimeout(() => attBox.classList.remove('hit-flash'), Math.round(240 / speedDiv));
              continue;
            }

            spawnFloatingText(cue.side, cue.text, cue.cssClass, cue.box);
            if (cue.box) {
              if (cue.isPositive) {
                const posTheme = cue.positiveFxType || 'buff';
                triggerBuffWave(cue.box, 750 / speedDiv, posTheme);
                arenaCanvas.spawnBuffParticles(cue.box, posTheme);
                if (cue.positiveFxType === 'shield') {
                  triggerStatusCCOverlay(cue.box, 'shield', 850 / speedDiv);
                }
              } else {
                triggerDebuffWave(cue.box, 750 / speedDiv);
                arenaCanvas.spawnDebuffParticles(cue.box, cue.ccFxType || 'debuff');
                if (cue.ccFxType) {
                  triggerStatusCCOverlay(cue.box, cue.ccFxType, 900 / speedDiv);
                }
              }
            }
          }
          const holdDebuffMs = Math.max(650, 1000 - (debuffCues.length - 1) * 180);
          await delay(holdDebuffMs / speedDiv);
        }
      }

      if (ev.snapshot) {
        applySnapshotBarsToDOM(ev.snapshot, false);
      }
    }

    // ------------------------------------------------------------------------
    // จังหวะที่ 5: Impact Recovery & Recoil (คืนท่าสมบูรณ์ + ตรวจสอบสถานะ KO + ผลัดเทิร์นอย่างสง่างาม)
    // ------------------------------------------------------------------------
    resetCombatMotion();

    // หากผู้ถูกโจมตีหมดสภาพ (KO) ให้แสดงผลความพ่ายแพ้อย่างชัดเจน (รองรับทั้งเป้าเดี่ยวและ AoE 2v2)
    const koTargetNames = ev.targetHits && ev.targetHits.length > 0
      ? ev.targetHits.map(h => h.targetName)
      : [ev.targetName];
    let anyFreshKo = false;
    for (const tName of koTargetNames) {
      if (markKoIfDefeated(defSide, tName)) {
        anyFreshKo = true;
      }
    }
    if (markKoIfDefeated(attSide, ev.actorName)) {
      anyFreshKo = true;
    }

    if (anyFreshKo) {
      await delay(460 / speedDiv);
    }

    updateArenaUI();

    // ดีเลย์ผลัดเทิร์น 1 วินาที (1,000ms) ก่อนที่อีกฝั่งจะเริ่มออกท่า
    await delay((anyFreshKo ? 640 : 1000) / speedDiv);

  } else if (ev.actionType === 'status') {
    const isConfusion = ev.actionName === 'สับสน' || ev.actionName.includes('สับสน');
    if (isConfusion) {
      if (ev.damage > 0) {
        attBox?.classList.remove('hit-flash');
        void attBox?.offsetWidth;
        attBox?.classList.add('hit-flash');
        setUnitSpritePose(attBox, 'hit');
        spawnFloatingCombatNumber(attBox, {
          side: attSide,
          value: ev.damage,
          kind: 'dot',
          element: 'psychic',
          subLabel: '🌀 สับสนทำร้ายตัวเอง',
        });
        audioManager.playSfx('sfx_status_confusion', { speedRate: speedDiv, volumeScale: 0.9 });
        audioManager.playSfx('sfx_hit_normal', { speedRate: speedDiv, volumeScale: 0.65 });
        if (attBox) {
          triggerStatusCCOverlay(attBox, 'confuse', 900 / speedDiv);
          triggerDebuffWave(attBox, 750 / speedDiv);
          arenaCanvas.spawnDebuffParticles(attBox, 'stun');
        }
      } else {
        spawnFloatingText(attSide, `🌀 สับสนแต่ตั้งสติได้!`, 'float-ability', attBox);
        audioManager.playSfx('sfx_buff', { speedRate: speedDiv, volumeScale: 0.75 });
        if (attBox) {
          triggerBuffWave(attBox, 750 / speedDiv);
          arenaCanvas.spawnBuffParticles(attBox, 'buff');
        }
      }
    } else {
      // 1. จัดการ DoT Damage ต้นเทิร์น (เผาไหม้, พิษ, คำสาปมรณะ, เลือดไหล, อัสนีคลั่ง)
      if (ev.damage > 0) {
        attBox?.classList.remove('hit-flash');
        void attBox?.offsetWidth;
        attBox?.classList.add('hit-flash');
        setUnitSpritePose(attBox, 'hit');

        const dotMatch = [
          { match: (n: string) => n.includes('เผาไหม้') || n.includes('เพลิง'), label: '🔥 เผาไหม้', element: 'fire', cc: 'burn', sfxKey: 'burn', particle: 'burn' as const },
          { match: (n: string) => n.includes('พิษ'), label: '☠️ พิษร้าย', element: 'poison', cc: 'poison', sfxKey: 'poison', particle: 'poison' as const },
          { match: (n: string) => n.includes('คำสาป'), label: '🔮 คำสาปมรณะ', element: 'dark', cc: 'curse', sfxKey: 'curse', particle: 'debuff' as const },
          { match: (n: string) => n.includes('อัสนีคลั่ง'), label: '⚡ อัสนีคลั่ง', element: 'lightning', cc: 'paralysis', sfxKey: 'paralysis', particle: 'stun' as const },
          { match: (n: string) => n.includes('เลือด'), label: '🩸 เลือดไหล', element: 'bleed', cc: 'bleed', sfxKey: 'bleed', particle: 'debuff' as const },
        ].find(entry => entry.match(ev.actionName));

        audioManager.playSfx(
          dotMatch ? resolveStatusCcSfx(dotMatch.sfxKey) : 'sfx_debuff',
          { speedRate: speedDiv, volumeScale: 0.8 }
        );

        spawnFloatingCombatNumber(attBox, {
          side: attSide,
          value: ev.damage,
          kind: 'dot',
          element: dotMatch ? dotMatch.element : 'fire',
          subLabel: dotMatch ? dotMatch.label : ev.actionName,
        });
        if (attBox) {
          if (dotMatch?.cc) triggerStatusCCOverlay(attBox, dotMatch.cc, 900 / speedDiv);
          arenaCanvas.spawnDebuffParticles(attBox, dotMatch?.particle || 'debuff');
          triggerDebuffWave(attBox, 750 / speedDiv);
        }
      }

      // 2. จัดการการฟื้นฟูต้นเทิร์น (Regen / Ability Heal)
      if (ev.healed > 0) {
        audioManager.playSfx('sfx_heal', { speedRate: speedDiv, volumeScale: 0.8 });
        spawnFloatingCombatNumber(attBox, {
          side: attSide,
          value: ev.healed,
          kind: 'heal',
          subLabel: '💚 ฟื้นฟู',
        });
        if (attBox) {
          triggerHealGlow(attBox, 750 / speedDiv);
          triggerBuffWave(attBox, 750 / speedDiv, 'heal');
          arenaCanvas.spawnBuffParticles(attBox, 'heal');
        }
      }

      // 3. จัดการ Ability Notes ต้นเทิร์นที่ไม่มีดาเมจหรือฮีล (เช่น Morning Call บัฟ ATK/CRI หรือตัดเกจ)
      if (ev.damage === 0 && ev.healed === 0 && ev.actionName.includes('Ability [')) {
        spawnFloatingText(attSide, `✨ ${ev.actionName}`, 'float-ability', attBox);
        if (attBox) {
          triggerBuffWave(attBox, 750 / speedDiv, 'ability');
          arenaCanvas.spawnBuffParticles(attBox, 'ability');
        }
      }
    }

    if (ev.snapshot) {
      currentSnap = ev.snapshot;
      applySnapshotBarsToDOM(currentSnap);
      markKoIfDefeated(attSide, ev.actorName);
    }
    appendCombatLog(ev);

    // ดีเลย์ 900ms เพื่อให้เห็นสถานะต้นเทิร์นและการเปลี่ยนแปลง HP ชัดเจน ไม่ข้ามไปออกท่าเร็วจนมองไม่ทัน
    await delay(900 / speedDiv);
    attBox?.classList.remove('hit-flash');
    setUnitSpritePose(attBox, 'idle');
    updateArenaUI();
    await delay(150 / speedDiv);

  } else if (ev.actionType === 'skip') {
    let skipText = `💫 ข้ามเทิร์น (${ev.actionName})`;
    let ccType = 'stun';
    if (ev.actionName.includes('แช่แข็ง')) {
      skipText = `❄️ แช่แข็ง! ข้ามเทิร์น`;
      ccType = 'freeze';
    } else if (ev.actionName.includes('มึนงง') || ev.actionName.includes('สตั้น')) {
      skipText = `💫 ติดสตัน! ข้ามเทิร์น`;
      ccType = 'stun';
    } else if (ev.actionName.includes('หลับ')) {
      skipText = `💤 หลับลึก! ข้ามเทิร์น`;
      ccType = 'sleep';
    } else if (ev.actionName.includes('กลายเป็นหิน') || ev.actionName.includes('หิน')) {
      skipText = `🗿 กลายเป็นหิน! ข้ามเทิร์น`;
      ccType = 'petrify';
    } else if (ev.actionName.includes('อัมพาต')) {
      skipText = `⚡ อัมพาตชะงัก! ข้ามเทิร์น`;
      ccType = 'paralysis';
    }

    audioManager.playSfx(resolveStatusCcSfx(ccType), { speedRate: speedDiv });
    spawnFloatingText(attSide, skipText, 'float-cc-skip', attBox);
    if (attBox) {
      triggerStatusCCOverlay(attBox, ccType, 900 / speedDiv);
      triggerDebuffWave(attBox, 750 / speedDiv);
    }
    if (ev.snapshot) {
      currentSnap = ev.snapshot;
      applySnapshotBarsToDOM(currentSnap);
    }
    appendCombatLog(ev);
    updateArenaUI();

    // ดีเลย์ 900ms ให้เห็นชัดเจนว่าถูกข้ามเทิร์นจากสถานะใด
    await delay(900 / speedDiv);

  } else if (ev.actionType === 'swap' || ev.actionType === 'ko_swap') {
    if (ev.snapshot) {
      currentSnap = ev.snapshot;
    }
    appendCombatLog(ev);
    updateArenaUI();
    audioManager.playSfx('sfx_swap_in', { speedRate: speedDiv });
    const incomingBox = getArenaFighterBox(attSide, ev.targetName, ev.snapshot);
    const incomingElem = getFighterElement(attSide, ev.targetName, ev.snapshot) || 'gold';
    spawnFloatingText(attSide, `🔄 ${ev.targetName} เข้าสนาม!`, 'float-ability', incomingBox || attBox);
    if (incomingBox) {
      triggerSwapSummonEntry(incomingBox, incomingElem, 460 / speedDiv);
    }
    await delay(1000 / speedDiv);

  } else if (ev.actionType === 'ability') {
    const isEnrageWarning = ev.actionName.includes('ใกล้เข้าสู่โหมดคลั่ง');
    const isEnrageActive = ev.actionName.includes('เข้าสู่โหมดคลั่งขีดสุด');
    if (isEnrageWarning || isEnrageActive) {
      const existingBanner = stage?.querySelector('.arena-enrage-banner');
      if (existingBanner) existingBanner.remove();
      if (stage) {
        const banner = document.createElement('div');
        banner.className = `arena-enrage-banner ${isEnrageActive ? 'is-enrage' : 'is-warning'}`;
        banner.innerHTML = isEnrageActive
          ? `<div class="aeb-title">🩸 ศัตรูเข้าสู่โหมดคลั่งขีดสุด!</div><div class="aeb-sub">เทิร์นที่ ${ev.turn} • พลังโจมตีศัตรูเพิ่มขึ้น 5 เท่า (ATK ×5)</div>`
          : `<div class="aeb-title">⚠️ คำเตือน: เทิร์นที่ ${ev.turn}!</div><div class="aeb-sub">ศัตรูกำลังจะเข้าสู่โหมดคลั่ง (ATK ×5) ในเทิร์นที่ 30 — รีบเตรียมรับมือ!</div>`;
        stage.appendChild(banner);
        window.setTimeout(() => banner.remove(), Math.round((isEnrageActive ? 2800 : 2400) / speedDiv));
      }
      if (isEnrageActive) {
        audioManager.playSfx('sfx_cast_windup', { speedRate: speedDiv, pitchShift: 0.7 });
        triggerHeavyCritShake(stage, 650 / speedDiv);
        document.querySelectorAll<HTMLElement>('.arena-unit-box.side-enemy:not(.is-ko)').forEach(enemyBox => {
          enemyBox.classList.add('is-enraged');
          triggerBuffWave(enemyBox, 900 / speedDiv, 'enrage');
          arenaCanvas.spawnBuffParticles(enemyBox, 'enrage');
        });
      } else {
        audioManager.playSfx('sfx_debuff', { speedRate: speedDiv });
      }
    }
    if (attBox) {
      attBox.classList.add('cast-stance-lift');
    }
    audioManager.playSfx(
      ev.healed > 0 ? 'sfx_heal' : ev.shieldGained > 0 ? 'sfx_shield_block' : 'sfx_buff',
      { speedRate: speedDiv }
    );
    spawnFloatingText(attSide, `✨ ${ev.actionName}!`, 'float-ability', attBox);
    if (ev.actionName.includes('ระเบิด') || ev.actionName.includes('มหาประลัย')) {
      triggerHeavyCritShake(stage, 520 / speedDiv);
      if (attBox) triggerCastWindup(attBox, 'psychic', 600 / speedDiv);
      if (attBox && defBox) {
        arenaCanvas.spawnProjectile(attBox, [defBox], {
          element: 'psychic',
          style: 'spirit_pulse',
          durationMs: 220 / speedDiv,
          count: 3,
          colorOverride: { primary: '#f472b6', glow: '#fde047' },
        });
      }
      if (defBox) {
        defBox.classList.remove('hit-flash');
        void defBox.offsetWidth;
        defBox.classList.add('hit-flash');
        triggerDebuffWave(defBox, 750 / speedDiv);
      }
    } else {
      const isHeldItem = ev.actionName.includes('ยุทธภัณฑ์ติดตัว') || ev.actionName.includes('🎒');
      const abilityTheme = isHeldItem
        ? 'item'
        : ev.healed > 0
          ? 'heal'
          : ev.shieldGained > 0
            ? 'shield'
            : ev.spChanged && ev.spChanged > 0
              ? 'sp'
              : 'ability';
      if (attBox) {
        triggerBuffWave(attBox, 750 / speedDiv, abilityTheme);
        arenaCanvas.spawnBuffParticles(attBox, abilityTheme);
      }
    }
    if (ev.healed > 0) {
      const healTargetBox =
        ev.targetName && ev.targetName !== '-'
          ? (getArenaFighterBox(attSide, ev.targetName, ev.snapshot) ?? attBox)
          : attBox;
      spawnFloatingCombatNumber(healTargetBox, {
        side: attSide,
        value: ev.healed,
        kind: 'heal',
        subLabel: '💚 ฟื้นฟู',
      });
      if (healTargetBox) {
        triggerHealGlow(healTargetBox, 750 / speedDiv);
        if (healTargetBox !== attBox) {
          triggerBuffWave(healTargetBox, 750 / speedDiv, 'heal');
          arenaCanvas.spawnBuffParticles(healTargetBox, 'heal');
        }
      }
    }
    if (ev.shieldGained > 0) {
      spawnFloatingCombatNumber(attBox, {
        side: attSide,
        value: ev.shieldGained,
        kind: 'shield',
        subLabel: '🛡️ เกราะป้องกัน',
      });
      if (attBox) triggerStatusCCOverlay(attBox, 'shield', 900 / speedDiv);
    }
    if (ev.snapshot) {
      currentSnap = ev.snapshot;
      applySnapshotBarsToDOM(currentSnap);
      if (markKoIfDefeated(defSide, ev.targetName) || markKoIfDefeated(attSide, ev.actorName)) {
        await delay(460 / speedDiv);
      }
    }
    appendCombatLog(ev);
    attBox?.classList.remove('cast-stance-lift');
    updateArenaUI();
    await delay(1000 / speedDiv);
  }
}

async function executeAndAnimate2v2Round() {
  if (!teamSession || isAnimatingTurn || teamSession.winner) return;
  const epoch = activeBattleEpoch;
  isAnimatingTurn = true;
  stopAutoPlay();

  const prevLogCount = teamSession.logs.length;
  teamSession.stepRound();
  teamSession.tickPlayerWandAfterRound();
  const newEvents = teamSession.logs.slice(prevLogCount);

  for (const ev of newEvents) {
    if (epoch !== activeBattleEpoch || state.screen !== 'battle') {
      isAnimatingTurn = false;
      return;
    }
    await animateTurnEvent(ev);
  }

  if (epoch !== activeBattleEpoch || state.screen !== 'battle' || !teamSession) {
    isAnimatingTurn = false;
    return;
  }
  currentSnap = teamSession.captureSnapshot();
  currentActiveFighterId = null;
  isAnimatingTurn = false;
  updateArenaUI();

  const isHeist2v2 =
    state.battleSource === 'dungeon' &&
    state.activeDungeonRun?.eggHuntMode === 'thief_heist' &&
    !state.activeDungeonRun?.isBonusRift;
  const isProtect2v2 =
    state.battleSource === 'dungeon' &&
    state.activeDungeonRun?.eggHuntMode === 'protect_egg' &&
    !state.activeDungeonRun?.isBonusRift;

  if (isProtect2v2) {
    activeProtectEggIntegrity = dungeonManager.stepProtectEggIntegrity(teamSession, activeProtectEggIntegrity);
    syncProtectEggHudInDom(teamSession, activeProtectEggIntegrity);
  }
  const heistEscaped2v2 = isHeist2v2 && !teamSession.winner && teamSession.round >= 6;
  const protectFinished2v2 =
    isProtect2v2 && !teamSession.winner && (activeProtectEggIntegrity <= 0 || teamSession.round >= 6);
  if (isHeist2v2) syncEggThiefHudInDom(teamSession);

  if (!teamSession.winner && !heistEscaped2v2 && !protectFinished2v2 && state.isPlaying) {
    scheduleNextTick2v2();
  } else if (teamSession.winner && state.battleSource === 'campaign' && state.activeStageId) {
    scheduleCampaignVictoryOrDefeat(state.activeStageId, teamSession, epoch);
  } else if (teamSession.winner && state.battleSource === 'tower' && state.activeTowerFloor) {
    scheduleTowerVictoryOrDefeat(state.activeTowerFloor, teamSession, epoch);
  } else if (teamSession.winner && state.battleSource === 'boss_rush' && state.activeBossRushRun) {
    scheduleBossRushResult(state.activeBossRushRun, teamSession, epoch);
  } else if (teamSession.winner && state.battleSource === 'pvp' && state.activePvpContext) {
    schedulePvpResult(state.activePvpContext, teamSession, epoch);
  } else if (
    (teamSession.winner || heistEscaped2v2 || protectFinished2v2) &&
    state.battleSource === 'dungeon' &&
    state.activeDungeonRun
  ) {
    if (heistEscaped2v2) showToast('💨 ครบ 6 เทิร์น! จอมโจรเปิดประตูมิติหนีไปแล้ว — กำลังสรุปไข่ที่ชิงได้!', 'gold');
    if (protectFinished2v2) {
      showToast(
        activeProtectEggIntegrity > 0
          ? `🛡️ ปกป้องรังไข่ครบ 6 เทิร์นสำเร็จ! (ความสมบูรณ์ ${activeProtectEggIntegrity}%)`
          : '💔 รังไข่ศักดิ์สิทธิ์แตกสลายแล้ว! (ไม่หักโควต้า ลองใหม่ได้ฟรี)',
        activeProtectEggIntegrity > 0 ? 'gold' : 'error'
      );
    }
    scheduleDungeonVictoryOrDefeat(state.activeDungeonRun, teamSession, epoch);
  } else if (teamSession.winner) {
    audioManager.stopBattleAudio();
    if (teamSession.winner === 'A') audioManager.playSfx('sfx_victory_fanfare');
    else if (teamSession.winner === 'B') audioManager.playSfx('sfx_defeat_jingle');
  }
}

async function executeAndAnimateSingleTurn() {
  if (!session || isAnimatingTurn || session.winner) return;
  const epoch = activeBattleEpoch;
  isAnimatingTurn = true;
  stopAutoPlay();

  const events = session.stepTurn();
  if (events.some((ev) => ev.actorSide === 'A')) {
    session.tickPlayerWandAfterTurn();
  }
  for (const ev of events) {
    if (epoch !== activeBattleEpoch || state.screen !== 'battle') {
      isAnimatingTurn = false;
      return;
    }
    await animateTurnEvent(ev);
  }

  if (epoch !== activeBattleEpoch || state.screen !== 'battle' || !session) {
    isAnimatingTurn = false;
    return;
  }
  currentSnap = session.captureSnapshot();
  currentActiveFighterId = null;
  isAnimatingTurn = false;
  updateArenaUI();

  const isHeist1v1 =
    state.battleSource === 'dungeon' &&
    state.activeDungeonRun?.eggHuntMode === 'thief_heist' &&
    !state.activeDungeonRun?.isBonusRift;
  const isProtect1v1 =
    state.battleSource === 'dungeon' &&
    state.activeDungeonRun?.eggHuntMode === 'protect_egg' &&
    !state.activeDungeonRun?.isBonusRift;

  if (isProtect1v1) {
    activeProtectEggIntegrity = dungeonManager.stepProtectEggIntegrity(session, activeProtectEggIntegrity);
    syncProtectEggHudInDom(session, activeProtectEggIntegrity);
  }
  const heistEscaped1v1 = isHeist1v1 && !session.winner && session.turn >= 6;
  const protectFinished1v1 =
    isProtect1v1 && !session.winner && (activeProtectEggIntegrity <= 0 || session.turn >= 6);
  if (isHeist1v1) syncEggThiefHudInDom(session);

  if (!session.winner && !heistEscaped1v1 && !protectFinished1v1 && state.isPlaying) {
    scheduleNextTick();
  } else if (session.winner && state.battleSource === 'campaign' && state.activeStageId) {
    scheduleCampaignVictoryOrDefeat(state.activeStageId, session, epoch);
  } else if (session.winner && state.battleSource === 'tower' && state.activeTowerFloor) {
    scheduleTowerVictoryOrDefeat(state.activeTowerFloor, session, epoch);
  } else if (
    (session.winner || heistEscaped1v1 || protectFinished1v1) &&
    state.battleSource === 'dungeon' &&
    state.activeDungeonRun
  ) {
    if (heistEscaped1v1) showToast('💨 ครบ 6 เทิร์น! จอมโจรเปิดประตูมิติหนีไปแล้ว — กำลังสรุปไข่ที่ชิงได้!', 'gold');
    if (protectFinished1v1) {
      showToast(
        activeProtectEggIntegrity > 0
          ? `🛡️ ปกป้องรังไข่ครบ 6 เทิร์นสำเร็จ! (ความสมบูรณ์ ${activeProtectEggIntegrity}%)`
          : '💔 รังไข่ศักดิ์สิทธิ์แตกสลายแล้ว! (ไม่หักโควต้า ลองใหม่ได้ฟรี)',
        activeProtectEggIntegrity > 0 ? 'gold' : 'error'
      );
    }
    scheduleDungeonVictoryOrDefeat(state.activeDungeonRun, session, epoch);
  } else if (session.winner) {
    audioManager.stopBattleAudio();
    if (session.winner === 'A') audioManager.playSfx('sfx_victory_fanfare');
    else if (session.winner === 'B') audioManager.playSfx('sfx_defeat_jingle');
  }
}

function syncEggThiefHudInDom(activeSession: BattleSession | TeamBattleSession): void {
  const stageEl = document.getElementById('arena-stage');
  if (!stageEl) return;
  const prog = dungeonManager.evaluateEggThiefProgress(activeSession);
  const turnsUsed = activeSession instanceof TeamBattleSession ? activeSession.round : activeSession.turn;
  const turnsLeft = Math.max(0, prog.maxTurns - turnsUsed);
  let hud = document.getElementById('egg-thief-heist-hud');
  if (!hud) {
    hud = document.createElement('div');
    hud.id = 'egg-thief-heist-hud';
    hud.className = 'egg-thief-heist-hud';
    stageEl.appendChild(hud);
  }
  hud.innerHTML = `
    <div class="heist-hud-top">
      <span>🏃 <strong>ไล่ล่าจอมโจรขโมยไข่</strong></span>
      <span class="heist-turn-pill">⏱️ เหลือ ${turnsLeft}/${prog.maxTurns} เทิร์น</span>
      <span class="heist-tier-pill">🪺 ชิงไข่ขั้น ${prog.lootTier}/3 (${prog.damagePct}%)</span>
    </div>
    <div class="heist-gauge-track">
      <div class="heist-gauge-fill" style="width: ${prog.damagePct}%;"></div>
      <span class="heist-mark" style="left: 35%;">🥚35%</span>
      <span class="heist-mark" style="left: 70%;">🟡70%</span>
      <span class="heist-mark is-end" style="left: 98%;">🟣</span>
    </div>
  `;
}

function syncProtectEggHudInDom(
  activeSession: BattleSession | TeamBattleSession,
  integrityPct: number
): void {
  const stageEl = document.getElementById('arena-stage');
  if (!stageEl) return;
  const prog = dungeonManager.evaluateProtectEggProgress(activeSession, integrityPct);
  const turnsLeft = Math.max(0, prog.maxTurns - prog.survivedTurns);
  let hud = document.getElementById('egg-thief-heist-hud');
  if (!hud) {
    hud = document.createElement('div');
    hud.id = 'egg-thief-heist-hud';
    stageEl.appendChild(hud);
  }
  hud.className = 'egg-thief-heist-hud is-protect-mode';
  hud.innerHTML = `
    <div class="heist-hud-top">
      <span>🛡️ <strong>พิทักษ์รังไข่ศักดิ์สิทธิ์</strong></span>
      <span class="heist-turn-pill">⏱️ เหลือ ${turnsLeft}/${prog.maxTurns} เทิร์น</span>
      <span class="heist-tier-pill">🪺 สมบูรณ์ ${prog.integrityPct}% (ขั้น ${prog.lootTier}/3)</span>
    </div>
    <div class="heist-gauge-track">
      <div class="heist-gauge-fill is-protect" style="width: ${prog.integrityPct}%;"></div>
      <span class="heist-mark" style="left: 40%;">🥚40%</span>
      <span class="heist-mark" style="left: 80%;">🟡80%</span>
    </div>
  `;
}

function stopAutoPlay() {
  if (autoPlayTimer !== null) {
    window.clearTimeout(autoPlayTimer);
    autoPlayTimer = null;
  }
}

function scheduleNextTick() {
  stopAutoPlay();
  if (state.mode === '2v2_grid') {
    scheduleNextTick2v2();
    return;
  }
  if (!session || session.winner || !state.isPlaying || isAnimatingTurn) return;

  // Check if we should pause to let player manually trigger Signature Skill
  if (
    !state.autoCastSig &&
    state.pauseOnSigReady &&
    !session.teamA.queuedSignature &&
    isPlayerSigReady()
  ) {
    state.isPlaying = false;
    state.waitingForManualSig = true;
    updateArenaUI();
    return;
  }

  const intervalMs = state.speed === 3 ? 120 : state.speed === 2 ? 250 : 400;
  autoPlayTimer = window.setTimeout(() => {
    void executeAndAnimateSingleTurn();
  }, intervalMs);
}

// Register sidebar workshop router so shortcuts from Heroes / Inventory open inside the main content workspace
registerWorkshopRouteHandler(
  (wsTab) => {
    state.screen = 'core_loop';
    state.currentTab = workshopTabToNavTab(wsTab);
    renderApp();
  },
  () => state.currentTab
);

registerWorkshopShopNavigateHandler((shopTab, catalogId) => {
  focusShopTabAndItem(shopTab, catalogId);
  state.screen = 'core_loop';
  state.currentTab = 'shop';
  renderApp();
});

registerWandNavigateHandler((targetTab) => {
  state.screen = 'core_loop';
  state.currentTab = targetTab as NavTab;
  renderApp();
});

// Start application
playerProfileManager.syncRetroactivePlayerProgress();
installMobileOrientationGuard();
audioManager.installGlobalAudioUnlock();
audioManager.subscribe(() => {
  syncAudioMuteButtonsInDom();
});
// ในโหมด Dev (Vite): ซิงก์ manifest เสียงล่าสุดจากเซิร์ฟเวอร์ทันทีตั้งแต่เปิดเกม
// เพื่อให้ไฟล์เพลงที่เพิ่งอัปโหลดใน Audio Studio เล่นได้ตรงตั้งค่าแม้กดรีเฟรชหน้าโดยไม่เข้า Audio Studio ก่อน
if (typeof fetch === 'function' && (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV) {
  void syncAudioStatusFromServer(true);
}

// หากผู้เล่นปิดหน้าจอ/สลับแอปหลังเคลียร์ด่าน 10 ครั้งแรก แล้วกลับมาหน้าจอเกมอีกครั้ง
// ให้พาเข้าชมฉากคัทซีนจบบทโดยอัตโนมัติทันที
if (typeof document !== 'undefined') {
  const handleResumePendingChapterCutscene = () => {
    if (document.visibilityState !== 'visible') return;
    if (state.screen === 'chapter_cutscene' || state.screen === 'splash' || state.screen === 'title' || state.screen === 'prologue') {
      return;
    }
    const pending = saveManager.getPendingChapterEndingCutscene();
    if (!pending) return;
    clearPendingStageResult();
    closeStageResultModal();
    if (tryActivatePendingChapterCutscene()) {
      renderApp();
    }
  };
  document.addEventListener('visibilitychange', handleResumePendingChapterCutscene);
}

// ช่องทางเข้าสู่ระบบจัดการหลังบ้านสำหรับแอดมินผ่าน URL (#admin / ?admin=1) และคีย์ลัด Ctrl+Shift+A
if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    if (isAdminUrlRequested()) {
      state.screen = 'core_loop';
      state.currentTab = 'admin';
      renderApp();
    }
  });
  window.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a')) return;
    const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    e.preventDefault();
    state.screen = 'core_loop';
    state.currentTab = state.currentTab === 'admin' ? 'town' : 'admin';
    renderApp();
    syncBanGuardOverlayInDom();
  });
}

function syncBanGuardOverlayInDom(): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('account-ban-guard-overlay');
  const ban = getActiveBanState();
  // ยกเว้นหน้า Admin Console เพื่อไม่ให้แอดมินล็อกตัวเองขณะทดสอบระบบแบน
  if (!ban || state.currentTab === 'admin') {
    existing?.remove();
    return;
  }

  const untilText = ban.bannedUntil
    ? `ปลดระงับอัตโนมัติ: ${new Date(ban.bannedUntil).toLocaleString('th-TH')}`
    : 'ระยะเวลา: ระงับถาวร';

  let overlay = existing;
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'account-ban-guard-overlay';
    overlay.style.cssText =
      'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.88);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;';
    document.body.appendChild(overlay);
  }
  overlay.innerHTML = `
    <div style="max-width:440px;width:100%;background:#1e293b;border:2px solid #ef4444;border-radius:18px;padding:26px 24px;color:#f8fafc;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,0.5);">
      <div style="font-size:2.6rem;margin-bottom:8px;">🚫</div>
      <h2 style="margin:0 0 10px;color:#fca5a5;font-size:1.25rem;">บัญชีนี้ถูกระงับการใช้งาน</h2>
      <p style="margin:0 0 12px;font-size:0.9rem;color:#e2e8f0;line-height:1.55;">
        <strong>เหตุผล:</strong> ${ban.reason.replace(/</g, '&lt;').replace(/>/g, '&gt;')}
      </p>
      <div style="padding:8px 12px;border-radius:10px;background:rgba(239,68,68,0.16);border:1px solid rgba(248,113,113,0.4);font-size:0.82rem;color:#fecaca;margin-bottom:14px;">
        ${untilText}
      </div>
      <div style="font-size:0.75rem;color:#94a3b8;margin-bottom:14px;">
        รหัสบัญชี: <code>${ban.accountId}</code>
      </div>
      <button type="button" id="btn-ban-switch-account" class="btn btn-outline-secondary" style="width:100%;">
        🔄 สลับบัญชี / กลับหน้าเข้าสู่ระบบ
      </button>
    </div>
  `;
  overlay.querySelector('#btn-ban-switch-account')?.addEventListener('click', () => {
    authManager.logout();
    clearActiveBanState();
    overlay?.remove();
    state.screen = 'title';
    renderApp();
  });
}

function syncHeaderNoticeBadgeInDom(): void {
  if (typeof document === 'undefined') return;
  const btn = document.getElementById('btn-header-notice-board');
  if (!btn) return;
  const gifts = getUnclaimedGiftsCount();
  const unread = getUnreadAnnouncementCount();
  const total = gifts + unread;
  btn.classList.toggle('has-gift-alert', gifts > 0);
  btn.classList.toggle('has-alert', gifts === 0 && unread > 0);
  const iconEl = btn.querySelector('.header-quests-icon');
  if (iconEl) iconEl.textContent = gifts > 0 ? '🎁' : '📢';
  let badgeEl = btn.querySelector<HTMLElement>('#header-notice-badge');
  if (total > 0) {
    if (!badgeEl) {
      badgeEl = document.createElement('span');
      badgeEl.id = 'header-notice-badge';
      badgeEl.className = 'header-quests-badge';
      badgeEl.setAttribute('aria-hidden', 'true');
      btn.appendChild(badgeEl);
    }
    badgeEl.classList.toggle('is-gift', gifts > 0);
    badgeEl.textContent = total > 9 ? '9+' : String(total);
  } else {
    badgeEl?.remove();
  }
}

function syncTownSlideshowMountIfNeeded(): void {
  if (typeof document === 'undefined') return;
  if (state.screen !== 'core_loop' || state.currentTab !== 'town') return;
  const stage = document.querySelector<HTMLElement>('.town-hub-stage');
  if (!stage) return;
  if (stage.querySelector('#town-announcement-slideshow')) return;
  const html = renderTownAnnouncementSlideshowHtml();
  if (!html) return;
  stage.insertAdjacentHTML('beforeend', html);
  const content = document.getElementById('core-tab-content');
  if (content) {
    bindTownAnnouncementSlideshowEvents(content, {
      onNavigate: (targetTab) => {
        clearQuestCountdownTimer();
        if (targetTab === 'inventory') focusActionableInventoryItem();
        state.currentTab = targetTab;
        renderApp();
      },
      onRerender: () => renderApp(),
    });
  }
}

subscribeLiveServiceUpdates(() => {
  syncBanGuardOverlayInDom();
  syncHeaderNoticeBadgeInDom();
  syncTownSlideshowMountIfNeeded();
  if (state.screen === 'core_loop' && state.currentTab !== 'admin') {
    const onboard = saveManager.evaluateOnboardingState(state.currentTab);
    if (!onboard.isActive) {
      maybeOpenLoginAnnouncementPopup({
        onNavigate: (targetTab) => {
          state.currentTab = targetTab;
          renderApp();
        },
        onDataChanged: () => renderApp(),
      });
    }
  }
});

if (typeof window !== 'undefined') {
  window.addEventListener('animalia:live-config-updated', () => {
    if (
      state.screen === 'core_loop' &&
      (state.currentTab === 'admin' ||
        state.currentTab === 'shop' ||
        state.currentTab === 'incubator' ||
        state.currentTab === 'campaign' ||
        state.currentTab === 'dungeon' ||
        state.currentTab === 'inventory' ||
        state.currentTab === 'heroes')
    ) {
      renderApp();
    }
  });
}

renderApp();
syncBanGuardOverlayInDom();
