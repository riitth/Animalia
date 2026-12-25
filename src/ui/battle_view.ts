/**
 * Battle UI & MMORPG Interface System (Phase 1: State Architecture Setup & Test Suite)
 * โมดูลควบคุมสถานะและการเรนเดอร์หน้าจอต่อสู้แบบ Classic MMORPG Battle HUD ผสมผสาน Cozy Pixel Art Fantasy
 * 
 * รองรับ 5 พื้นที่หลัก:
 * 1. Area 1: Top HUD (ข้อมูลด่าน, ตัวนับศัตรู/รอบ, ปุ่มควบคุม Speed, Pause, Retreat)
 * 2. Area 2: Party Status Panel (สมาชิกทีม 1-4 ตัว, HP/SP/Gauge, Buffs/Debuffs, Active Turn, Collapse)
 * 3. Area 3: Battle Arena (สนามต่อสู้กลาง, Tactical Formation Front/Mid/Back, Sprites, Targets, Floating Numbers)
 * 4. Area 4: Target Information Panel (ข้อมูลเป้าหมายที่เลือก, HP %, ธาตุ, บัฟ/ดีบัฟ)
 * 5. Area 5: Bottom Skill Hotbar & Battle Controls (Hotbar สกิล 6-8 ช่อง, Auto-Cast, Auto-Battle, ปุ่มไม้ตาย)
 * พร้อมระบบสนับสนุน:
 * - Turn Order Timeline (แถบลำดับคิวความเร็ว)
 * - Tabbed Combat Log (แท็บ Battle / System / Loot)
 */

import { ATB_MAX, SPD_CAP, computeAtbChargeSeconds, computeAtbRate, getElementMultiplier, getEffectiveStats, type FighterState, type ElementId, type Rarity, type ActiveEffect, type TurnEvent, type FighterSnapshot, type TeamSnapshot, type BattleSession } from '../engine/combat';
import { getWandDef, renderWandIconHtml, type ActiveWandBattleState } from '../engine/wand_manager';
import type { TeamBattleSession, TeamFighterState, TeamSquadState, GridRow, GridCoord } from '../engine/team_combat';
import heroesData from '../data/heroes.json';
import enemiesData from '../data/enemies.json';
import elementsData from '../data/elements.json';
import skillsData from '../data/skills.json';
import stagesData from '../data/stages.json';
import {
  arenaCanvas,
  initArenaCanvas,
  getArenaCanvas,
  ELEMENT_CANVAS_COLORS,
  type ProjectileStyle,
  type BeamWaveKind,
  type SpecialImpactStyle,
  type ElementColorPalette,
} from './arena_canvas';
import { getPetSpriteSet, hasPetPixelSprite, setUnitSpritePose, type PetSpritePose, type PetSpriteSet } from './pet_sprites';
import { getSizeInfo, type AnimalSize } from '../engine/pet_size';
import { getTribeInfo, type AnimalTribe, type TribeResonanceBonus } from '../engine/pet_tribe';
import { audioManager } from '../engine/audio_manager';
import {
  renderBattleHudMuteButtonHtml,
  syncAudioMuteButtonsInDom,
} from './audio_control_modal';
import { openPowerSaverMode } from './power_saver_overlay';

export {
  arenaCanvas,
  initArenaCanvas,
  getArenaCanvas,
  getPetSpriteSet,
  hasPetPixelSprite,
  setUnitSpritePose,
  getSizeInfo,
  type AnimalSize,
  type PetSpritePose,
  type PetSpriteSet,
  type ProjectileStyle,
  type BeamWaveKind,
  type SpecialImpactStyle,
  type ElementColorPalette,
};

export type CombatSide = 'A' | 'B';
export type LogTabType = 'battle' | 'system' | 'loot';

export interface BattleFighterViewData {
  id: string;
  name: string;
  rarity: string;
  element: string;
  role: string;
  size: AnimalSize;
  tribe?: AnimalTribe;
  archetype: string;
  level: number;
  stars: number;
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  shield: number;
  gauge: number;
  maxGauge: number;
  atb?: number;
  skillSlots: string[];
  signatureName: string;
  abilityName: string;
  abilityDescription: string;
  effects: ActiveEffect[];
  isKo: boolean;
  isActive: boolean; // Currently active in turn or deployed on field
  isBackup?: boolean; // Is backup fighter (for 1v1 tag relay)
  isStageBoss?: boolean; // True for Chapter Bosses (1-10..10-10) & Boss Rush Titans
  side: CombatSide;
  slotIndex?: number;
  pos?: GridCoord;
  roleAffinityActive?: boolean;
  roleAffinityDesc?: string;
  effectiveSpd: number;
  baseSpd?: number;
  spdDelta?: number;
}

export interface BattleTimelineItem {
  id: string;
  name: string;
  rarity: string;
  element: string;
  role: string;
  side: CombatSide;
  slotIndex?: number;
  effectiveSpd: number;
  baseSpd?: number;
  spdDelta?: number;
  isActiveTurn: boolean;
  isKo: boolean;
  hpPct: number;
  atbPct?: number;
}

export interface BattleLogEntry {
  id: string;
  turnOrRound: number;
  actorSide: CombatSide;
  actorName: string;
  category: LogTabType;
  message: string;
  actionType: string;
  isCrit?: boolean;
  isMiss?: boolean;
  damage?: number;
  timestamp?: number;
}

export interface BattleViewState {
  selectedTargetId: string | null;
  selectedPartyMemberId: string | null;
  activeLogTab: LogTabType;
  isPartyPanelCollapsed: boolean;
  isTargetPanelCollapsed: boolean;
  isLogPanelCollapsed: boolean;
  autoBattle: boolean;
  manualTargetMode: boolean;
  autoCastSig: boolean;
  pauseOnSigReady: boolean;
  wandState?: ActiveWandBattleState | null;
  speed: 1 | 2 | 3;
  isPlaying: boolean;
  battleSource: 'sandbox' | 'campaign' | 'dungeon' | 'tower' | 'boss_rush' | 'pvp';
  activeStageId: string | null;
}

const HERO_AND_ENEMY_MAP = new Map(
  [...heroesData.heroes, ...enemiesData.enemies].map(h => [h.id, h])
);
const ELEMENT_MAP = new Map(elementsData.elements.map(e => [e.id, e]));
const SKILL_MAP = new Map(skillsData.skills.map(s => [s.id, s]));
const STAGE_CHAPTER_MAP = new Map(
  (stagesData.stages || []).map(s => [s.id, s.chapter])
);
const HERO_NAMES = new Set(heroesData.heroes.map(h => h.name));
const ENEMY_NAMES = new Set(enemiesData.enemies.map(e => e.name));

export const CHAPTER_ARENA_BACKGROUNDS: Record<number, string> = {
  1: '/assets/backgrounds/chapter1_primordial_rainforest.webp',
  2: '/assets/backgrounds/chapter2_abyssal_ocean.webp',
  3: '/assets/backgrounds/chapter3_volcanic_caldera.webp',
  4: '/assets/backgrounds/chapter4_subterranean_tartarus.webp',
  5: '/assets/backgrounds/chapter5_crimson_crystal_mines.webp',
  6: '/assets/backgrounds/chapter6_sunscorched_dunes.webp',
  7: '/assets/backgrounds/chapter7_floating_void_citadel.webp',
  8: '/assets/backgrounds/chapter8_frostbound_void_city.webp',
  9: '/assets/backgrounds/chapter9_shattered_void_corridor.webp',
  10: '/assets/backgrounds/chapter10_hollow_nexus.webp',
  11: '/assets/backgrounds/chapter11_void_rainforest.webp',
  12: '/assets/backgrounds/chapter12_sunken_abyssal_city.webp',
  13: '/assets/backgrounds/chapter13_eternal_magma_caldera.webp',
  14: '/assets/backgrounds/chapter14_subterranean_foundry.webp',
  15: '/assets/backgrounds/chapter15_void_storm_powerplant.webp',
  16: '/assets/backgrounds/chapter16_abyssal_biolab.webp',
  17: '/assets/backgrounds/chapter17_arctic_cryo_necropolis.webp',
  18: '/assets/backgrounds/chapter18_cursed_crystal_realm.webp',
  19: '/assets/backgrounds/chapter19_ethereal_memory_rift.webp',
  20: '/assets/backgrounds/chapter20_throne_of_emptiness.webp',
};

export const DUNGEON_ARENA_BACKGROUNDS: Partial<Record<string, string>> = {
  elemental_sanctum: '/assets/backgrounds/dungeon_elemental_sanctum.webp',
  enhance_forge: '/assets/backgrounds/dungeon_enhance_forge.webp',
  blueprint_vault: '/assets/backgrounds/dungeon_blueprint_vault.jpg',
  scroll_hall: '/assets/backgrounds/dungeon_scroll_hall.jpg',
  spirit_shrine: '/assets/backgrounds/dungeon_spirit_shrine.webp',
  egg_nest: '/assets/backgrounds/dungeon_egg_nest.webp',
  food_hunting_ground: '/assets/backgrounds/dungeon_food_hunting.webp',
  gold_treasury: '/assets/backgrounds/dungeon_gold_treasury.webp',
  tower_eclipsed_spire: '/assets/backgrounds/tower_eclipsed_spire.webp',
  pvp_sanctuary_arena: '/assets/backgrounds/pvp_sanctuary_arena.jpg',
  boss_rush_arena: '/assets/backgrounds/chapter10_hollow_nexus.webp',
};

const PRELOADED_BG_URLS = new Set<string>();

/** โหลดและถอดรหัสภาพพื้นหลังสนามรบล่วงหน้า เพื่อไม่ให้ฉากหลังโหลดช้ากว่าการเริ่มเทิร์นแรก */
export function preloadArenaBackground(url?: string | null, timeoutMs = 900): Promise<void> {
  if (!url || typeof Image === 'undefined') return Promise.resolve();
  if (PRELOADED_BG_URLS.has(url)) return Promise.resolve();
  return new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = typeof window !== 'undefined' ? window.setTimeout(finish, timeoutMs) : null;
    const done = (ok: boolean) => {
      if (timer !== null && typeof window !== 'undefined') window.clearTimeout(timer);
      if (ok) PRELOADED_BG_URLS.add(url);
      finish();
    };
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(() => done(true), () => done(true));
      } else {
        done(true);
      }
    };
    img.onerror = () => done(false);
    img.src = url;
  });
}

/**
 * ระบุหมายเลขบทของสนามต่อสู้จาก config หรือ activeStageId เพื่อเลือกฉากหลังให้ตรงธีมบท
 */
export function resolveArenaChapter(
  config: { chapter?: number; stageId?: string | null },
  state?: BattleViewState
): number {
  if (typeof config.chapter === 'number' && config.chapter >= 1) {
    return config.chapter;
  }
  const stageId = config.stageId !== undefined ? config.stageId : state?.activeStageId;
  if (stageId) {
    const mapped = STAGE_CHAPTER_MAP.get(stageId);
    if (typeof mapped === 'number' && mapped >= 1) {
      return mapped;
    }
    const prefixMatch = /^stage_(\d+)_/.exec(stageId);
    if (prefixMatch) {
      return Math.max(1, parseInt(prefixMatch[1], 10));
    }
  }
  return 1;
}

/**
 * คืนค่า URL ภาพฉากหลังของบทหรือดันเจี้ยนที่ระบุ (หากเป็นดันเจี้ยนจะใช้ฉากเฉพาะของโหมดดันเจี้ยนก่อน)
 */
export function getArenaBackgroundUrl(chapter: number, dungeonId?: string | null): string {
  if (dungeonId && DUNGEON_ARENA_BACKGROUNDS[dungeonId]) {
    return DUNGEON_ARENA_BACKGROUNDS[dungeonId]!;
  }
  return CHAPTER_ARENA_BACKGROUNDS[chapter] || CHAPTER_ARENA_BACKGROUNDS[1];
}

/**
 * สร้างสถานะเริ่มต้นของ Battle View (Initial State)
 */
export function createDefaultBattleViewState(): BattleViewState {
  return {
    selectedTargetId: null,
    selectedPartyMemberId: null,
    activeLogTab: 'battle',
    isPartyPanelCollapsed: false,
    isTargetPanelCollapsed: false,
    isLogPanelCollapsed: false,
    autoBattle: true,
    manualTargetMode: false,
    autoCastSig: true,
    pauseOnSigReady: false,
    speed: 1,
    isPlaying: true,
    battleSource: 'sandbox',
    activeStageId: null,
  };
}

// Global View State instance
export const battleViewState: BattleViewState = createDefaultBattleViewState();

// ==========================================
// State Mutation Functions
// ==========================================

export function setBattleTarget(targetId: string | null): void {
  battleViewState.selectedTargetId = targetId;
}

export function setBattlePartyMember(memberId: string | null): void {
  battleViewState.selectedPartyMemberId = memberId;
}

export function setBattleLogTab(tab: LogTabType): void {
  battleViewState.activeLogTab = tab;
}

export function togglePartyPanelCollapse(collapsed?: boolean): boolean {
  battleViewState.isPartyPanelCollapsed = collapsed !== undefined ? collapsed : !battleViewState.isPartyPanelCollapsed;
  return battleViewState.isPartyPanelCollapsed;
}

export function toggleTargetPanelCollapse(collapsed?: boolean): boolean {
  battleViewState.isTargetPanelCollapsed = collapsed !== undefined ? collapsed : !battleViewState.isTargetPanelCollapsed;
  return battleViewState.isTargetPanelCollapsed;
}

export function toggleLogPanelCollapse(collapsed?: boolean): boolean {
  battleViewState.isLogPanelCollapsed = collapsed !== undefined ? collapsed : !battleViewState.isLogPanelCollapsed;
  return battleViewState.isLogPanelCollapsed;
}

export function setBattleSpeed(speed: 1 | 2 | 3): void {
  battleViewState.speed = speed;
}

export function toggleAutoBattle(enabled?: boolean): boolean {
  battleViewState.autoBattle = enabled !== undefined ? enabled : !battleViewState.autoBattle;
  return battleViewState.autoBattle;
}

export function toggleAutoCastSig(enabled?: boolean): boolean {
  battleViewState.autoCastSig = enabled !== undefined ? enabled : !battleViewState.autoCastSig;
  return battleViewState.autoCastSig;
}

export function togglePauseOnSigReady(enabled?: boolean): boolean {
  battleViewState.pauseOnSigReady = enabled !== undefined ? enabled : !battleViewState.pauseOnSigReady;
  return battleViewState.pauseOnSigReady;
}

export function resetBattleViewState(): void {
  const fresh = createDefaultBattleViewState();
  Object.assign(battleViewState, fresh);
}

// ==========================================
// Data Adapters (1v1 & 2v2/Grid Unified Schema)
// ==========================================

/**
 * ป้องกันการแสดงผลค่า HP ติดลบหรือ -0 เมื่อระดับ HP ลดลงต่ำกว่า 0
 */
export function clampDisplayHp(hp: number): number {
  if (!Number.isFinite(hp) || hp <= 0) return 0;
  return Math.round(hp);
}

/**
 * คำนวณค่า SPD จริง ณ ขณะนั้น (รวมผลบัฟ/ดีบัฟความเร็ว เช่น buff_spd, debuff_spd, slow, paralysis, berserk, ice_skin, iron_body)
 */
function computeLiveFighterSpd(
  f: any,
  effects: ActiveEffect[]
): { effectiveSpd: number; baseSpd: number; spdDelta: number } {
  if (!f || !f.baseStats) {
    return { effectiveSpd: 50, baseSpd: 50, spdDelta: 0 };
  }
  const baseSpd = Math.round(
    getEffectiveStats({ ...f, effects: [] } as FighterState, true).spd || f.baseStats.spd || 50
  );
  const effectiveSpd = Math.round(
    getEffectiveStats({ ...f, effects: effects || [] } as FighterState, true).spd || baseSpd
  );
  return {
    effectiveSpd,
    baseSpd,
    spdDelta: effectiveSpd - baseSpd,
  };
}

/**
 * แปลงข้อมูลการต่อสู้ 1v1 (Main + Backup) เข้าสู่โครงสร้าง BattleFighterViewData
 */
export function adapt1v1BattleData(
  session: BattleSession,
  snapshotOrActiveSnap?: { teamA: TeamSnapshot; teamB: TeamSnapshot; winner?: any } | FighterSnapshot | null
): {
  party: BattleFighterViewData[];
  enemies: BattleFighterViewData[];
} {
  const teamA = session.teamA;
  const teamB = session.teamB;

  const isFullSnap = Boolean(
    snapshotOrActiveSnap &&
    typeof snapshotOrActiveSnap === 'object' &&
    'teamA' in snapshotOrActiveSnap &&
    'teamB' in snapshotOrActiveSnap
  );
  const snapA = isFullSnap ? (snapshotOrActiveSnap as { teamA: TeamSnapshot; teamB: TeamSnapshot }).teamA : null;
  const snapB = isFullSnap ? (snapshotOrActiveSnap as { teamA: TeamSnapshot; teamB: TeamSnapshot }).teamB : null;

  const activeIndexA = snapA ? snapA.activeIndex : teamA.activeIndex;
  const activeIndexB = snapB ? snapB.activeIndex : teamB.activeIndex;

  const mapFighter = (
    f: any,
    isActive: boolean,
    isBackup: boolean,
    side: CombatSide,
    snapF?: FighterSnapshot
  ): BattleFighterViewData => {
    const meta = HERO_AND_ENEMY_MAP.get(f.id);
    const rawHp = snapF !== undefined ? snapF.hp : f.hp;
    const hp = Math.max(0, Number.isFinite(rawHp) ? rawHp : 0);
    const maxHp = snapF !== undefined ? snapF.maxHp : (f.maxHp || f.baseStats?.maxHp || 100);
    const sp = snapF !== undefined ? snapF.sp : f.sp;
    const maxSp = snapF !== undefined ? snapF.maxSp : (f.maxSp || f.baseStats?.maxSp || 100);
    const shield = snapF !== undefined ? snapF.shield : (f.shield || 0);
    const gauge = snapF !== undefined ? snapF.gauge : (f.gauge || 0);
    const effects = snapF !== undefined ? snapF.effects : (f.effects || []);
    const { effectiveSpd: effSpd, baseSpd, spdDelta } = computeLiveFighterSpd(f, effects);
    return {
      id: f.id,
      name: f.name,
      rarity: f.rarity || meta?.rarity || 'B',
      element: f.element || meta?.element || 'fire',
      role: f.role || meta?.role || 'Striker',
      size: (f as any).size || (meta as any)?.size || 'M',
      tribe: getTribeInfo((f as any).tribe || (meta as any)?.tribe).tribe,
      archetype: meta?.archetype || 'Balanced',
      level: snapF?.level ?? f.level ?? 1,
      stars: snapF?.stars ?? f.stars ?? 1,
      hp,
      maxHp,
      sp,
      maxSp,
      shield,
      gauge,
      maxGauge: 100,
      atb: snapF?.atb ?? f.atb ?? 0,
      skillSlots: Array.isArray(f.skillSlots) ? f.skillSlots : (meta?.defaultSkills || []),
      signatureName: f.signatureName || meta?.signatureName || 'ท่าไม้ตาย',
      abilityName: f.abilityName || meta?.ability?.name || '',
      abilityDescription: f.abilityDescription || meta?.ability?.description || '',
      effects,
      isKo: hp <= 0,
      isActive,
      isBackup,
      side,
      effectiveSpd: effSpd,
      baseSpd,
      spdDelta,
      pos: side === 'A' ? (isBackup ? { row: 'back', col: 1 } : { row: 'front', col: 1 }) : (isBackup ? { row: 'back', col: 1 } : { row: 'front', col: 1 }),
    };
  };

  const party: BattleFighterViewData[] = teamA.fighters.map((f, idx) => {
    const isActive = idx === activeIndexA;
    return { ...mapFighter(f, isActive, !isActive, 'A', snapA?.fighters[idx]), slotIndex: idx };
  });

  const enemies: BattleFighterViewData[] = teamB.fighters.map((f, idx) => {
    const isActive = idx === activeIndexB;
    return { ...mapFighter(f, isActive, !isActive, 'B', snapB?.fighters[idx]), slotIndex: idx };
  });

  return { party, enemies };
}

/**
 * แปลงข้อมูลการต่อสู้ 2v2 Tactical Grid เข้าสู่โครงสร้าง BattleFighterViewData
 */
export function adapt2v2BattleData(
  ts: TeamBattleSession,
  snap?: { teamA: TeamSnapshot; teamB: TeamSnapshot; winner?: any } | null
): {
  party: BattleFighterViewData[];
  enemies: BattleFighterViewData[];
} {
  const mapTeamFighter = (tf: TeamFighterState, side: CombatSide, snapF?: FighterSnapshot): BattleFighterViewData => {
    const meta = HERO_AND_ENEMY_MAP.get(tf.id);
    const rawHp = snapF !== undefined ? snapF.hp : tf.hp;
    const hp = Math.max(0, Number.isFinite(rawHp) ? rawHp : 0);
    const maxHp = snapF !== undefined ? snapF.maxHp : (tf.baseStats?.maxHp || 100);
    const sp = snapF !== undefined ? snapF.sp : tf.sp;
    const maxSp = snapF !== undefined ? snapF.maxSp : (tf.baseStats?.maxSp || 100);
    const shield = snapF !== undefined ? snapF.shield : (tf.shield || 0);
    const gauge = snapF !== undefined ? snapF.gauge : (tf.gauge || 0);
    const effects = snapF !== undefined ? snapF.effects : (tf.effects || []);
    const { effectiveSpd: effSpd, baseSpd, spdDelta } = computeLiveFighterSpd(tf, effects);
    return {
      id: tf.id,
      name: tf.name,
      rarity: tf.rarity || meta?.rarity || 'B',
      element: tf.element || meta?.element || 'fire',
      role: tf.role || meta?.role || 'Striker',
      size: (tf as any).size || (meta as any)?.size || 'M',
      tribe: getTribeInfo((tf as any).tribe || (meta as any)?.tribe).tribe,
      archetype: meta?.archetype || 'Balanced',
      level: snapF?.level ?? (tf as any).level ?? 1,
      stars: snapF?.stars ?? (tf as any).stars ?? 1,
      hp,
      maxHp,
      sp,
      maxSp,
      shield,
      gauge,
      maxGauge: 100,
      atb: snapF?.atb ?? tf.atb ?? 0,
      skillSlots: Array.isArray(tf.skillSlots) ? tf.skillSlots : (meta?.defaultSkills || []),
      signatureName: tf.signatureName || meta?.signatureName || 'ท่าไม้ตาย',
      abilityName: tf.abilityName || meta?.ability?.name || '',
      abilityDescription: tf.abilityDescription || meta?.ability?.description || '',
      effects,
      isKo: hp <= 0,
      isActive: hp > 0,
      isBackup: false,
      side,
      pos: tf.pos,
      roleAffinityActive: tf.roleAffinityActive,
      roleAffinityDesc: tf.roleAffinityDesc,
      effectiveSpd: effSpd,
      baseSpd,
      spdDelta,
    };
  };

  const party = ts.squadA.fighters.map((f, idx) => ({ ...mapTeamFighter(f, 'A', snap?.teamA.fighters[idx]), slotIndex: idx }));
  const enemies = ts.squadB.fighters.map((f, idx) => ({ ...mapTeamFighter(f, 'B', snap?.teamB.fighters[idx]), slotIndex: idx }));

  return { party, enemies };
}

// ==========================================
// Fighter Avatars & Visual Helpers
// ==========================================

const HERO_EMOJI_MAP: Record<string, string> = {
  rooster: '🐓',
  cat: '🐱',
  dog: '🐶',
  buffalo: '🐃',
  boar: '🐗',
  monkey: '🐒',
  crocodile: '🐊',
  tiger: '🐅',
  elephant: '🐘',
  bear: '🐻',
  owl: '🦉',
  snake: '🐍',
  dragon: '🐉',
  phoenix: '🦚',
  naga: '🐍',
  qilin: '🦄',
  behemoth: '🦣',
  leviathan: '🐋',
  garuda: '🦅',
  thunderbird: '🌩️',
  fenrir: '🐺',
  verdant_hydra: '🐲',
  king_basilisk: '🐍',
  cerberus: '🐕',
  solar_griffin: '🦅',
  nine_tailed_fox: '🦊',
  basilisk: '🦎',
  xuanwu: '🐢',
  ziz: '🦅',
  khalkotauroi: '🐂',
  erawan: '🐘',
  yeti: '🦍',
  tarasque: '🐲',
  karkinos: '🦀',
  ammut: '🐊',
  nemean_lion: '🦁',
  baku: '🦏',
  tsuchigumo: '🕷️',
  kraken: '🦑',
  kamaitachi: '🌪️',
  skoll: '🐺',
  raiju: '⚡',
  wendigo: '🦌',
  weretiger_saming: '🐅',
  manticore: '🦂',
  camazotz: '🦇',
  nue: '🐒',
  catoblepas: '🦬',
  charybdis: '🌀',
  pegasus: '🪽',
  chimera: '🦁',
  kui: '⛈️',
  hraesvelgr: '❄️',
  bakedanuki: '🦝',
  queen_bee: '🐝',
  apophis: '🐍',
  bai_ze: '🌟',
  scarab: '🪲',
  makara: '🧜‍♀️',
  void_thorn_colossus: '🌿',
  void_miasma_stalker: '☠️',
  void_spore_archon: '🍄',
  void_abyssal_sentinel: '🔱',
  void_angler_lurker: '🏮',
  void_coral_reaper: '🪸',
  void_trench_siren: '🔮',
  void_magma_juggernaut: '🌋',
  void_cinder_drake: '🐉',
  void_obsidian_stalker: '🗡️',
  void_pyro_shaman: '🔥',
  void_foundry_automaton: '🤖',
  void_arc_welder_drone: '⚡',
  void_gear_ripper: '⚙️',
  void_alchem_chemist: '🧪',
  void_tesla_golem: '⚡',
  void_turbine_wyvern: '🌪️',
  void_volt_hound: '🐺',
  void_dynamo_conduit: '🌀',
  void_bio_chimera_tank: '🧬',
  void_plague_surgeon: '💉',
  void_gene_splicer: '🔬',
  void_mutant_swarm: '🦟',
  simurgh: '🕊️',
  yatagarasu: '🐦‍🔥',
  pixiu: '🦁',
  caladrius: '🦢',
  barometz: '🐑',
  jin_chan: '🐸',
  beelzebub: '🪰',
  unicorn: '🦄',
  queen_ant: '🐜',
};

/**
 * ดึงไอคอนหรืออีโมจิประจำตัวของนักสู้ (ฮีโร่หรือศัตรู)
 */
export function getFighterAvatarEmoji(id: string, defaultElement?: string): string {
  const lower = id.toLowerCase();
  if (HERO_EMOJI_MAP[lower]) return HERO_EMOJI_MAP[lower];
  if (lower.includes('behemoth')) return '🦣';
  if (lower.includes('leviathan')) return '🐋';
  if (lower.includes('garuda')) return '🦅';
  if (lower.includes('thunderbird')) return '🌩️';
  if (lower.includes('fenrir')) return '🐺';
  if (lower.includes('hydra')) return '🐲';
  if (lower.includes('king_basilisk')) return '🐍';
  if (lower.includes('cerberus')) return '🐕';
  if (lower.includes('griffin')) return '🦅';
  if (lower.includes('nine_tailed_fox')) return '🦊';
  if (lower === 'mantis_shrimp') return '🦐';
  if (lower === 'oryx') return '🦌';
  if (lower === 'sawfish') return '🦈';
  if (lower === 'fafnir') return '🐉';
  if (lower === 'echidna') return '🦔';
  if (lower === 'sturgeon') return '🐟';
  if (lower === 'snapping_turtle') return '🐢';
  if (lower === 'manatee') return '🦭';
  if (lower === 'gullinbursti') return '🐗';
  if (lower === 'shrike') return '🐦';
  if (lower === 'barracuda') return '🐟';
  if (lower === 'secretary_bird') return '🦅';
  if (lower === 'stymphalian_bird') return '🦅';
  if (lower === 'antlion') return '🪲';
  if (lower === 'archerfish') return '🐠';
  if (lower === 'shoebill') return '🦤';
  if (lower === 'iron_sphinx') return '🦁';
  if (lower === 'weaver_bird') return '🐦';
  if (lower === 'beaver') return '🦫';
  if (lower === 'albatross') return '🕊️';
  if (lower === 'thoth_ibis') return '🦩';
  if (lower === 'void_king_echo') return '👑';
  if (lower === 'void_mirror_knight') return '🪞';
  if (lower === 'chronos_void_warden') return '⏳';
  if (lower === 'null_reaper_shade') return '⚔️';
  if (lower === 'astral_rift_drake') return '🐉';
  if (lower === 'rift_weaver_mage') return '🔮';
  if (lower === 'eclipse_void_seraph') return '🪽';
  if (lower === 'void_king_awakening') return '👑';
  if (lower === 'nexus_aegis_colossus') return '🗿';
  if (lower === 'void_abyssal_paladin') return '🛡️';
  if (lower === 'singularity_assassin') return '🗡️';
  if (lower === 'eclipse_flame_wyrm') return '🐉';
  if (lower === 'null_tempest_harbinger') return '⚡';
  if (lower === 'void_oracle_archon') return '✨';
  if (lower.includes('basilisk')) return '🦎';
  if (lower.includes('rooster') || lower.includes('chicken')) return '🐓';
  if (lower.includes('cat')) return '🐱';
  if (lower.includes('dog') || lower.includes('wolf')) return '🐺';
  if (lower.includes('buffalo') || lower.includes('bull')) return '🐃';
  if (lower.includes('boar') || lower.includes('pig')) return '🐗';
  if (lower.includes('monkey') || lower.includes('ape')) return '🐒';
  if (lower.includes('crocodile') || lower.includes('alligator')) return '🐊';
  if (lower.includes('tiger')) return '🐅';
  if (lower.includes('elephant')) return '🐘';
  if (lower.includes('bear')) return '🐻';
  if (lower.includes('owl')) return '🦉';
  if (lower.includes('snake')) return '🐍';
  if (lower.includes('dragon')) return '🐉';
  if (lower.includes('phoenix')) return '🦚';
  if (lower.includes('beetle')) return '🪲';
  if (lower.includes('scorpion')) return '🦂';
  if (lower.includes('ooze')) return '🌋';
  if (lower.includes('obsidian')) return '🗿';
  if (lower.includes('thorn') || lower.includes('plant') || lower.includes('vine')) return '🥀';
  if (lower.includes('golem') || lower.includes('rock') || lower.includes('stone')) return '🗿';
  if (lower.includes('bat')) return '🦇';
  if (lower.includes('spider')) return '🕷️';
  if (lower.includes('skeleton')) return '💀';
  if (lower.includes('slime') || lower.includes('blob')) return '💧';
  if (lower.includes('void') || lower.includes('shadow') || lower.includes('stalker')) return '👾';
  if (lower.includes('goblin') || lower.includes('orc')) return '👺';

  if (defaultElement && ELEMENT_MAP.has(defaultElement)) {
    return ELEMENT_MAP.get(defaultElement)!.icon;
  }
  return '🐾';
}

// ==========================================
// Timeline & Queue Selectors
// ==========================================

/**
 * คำนวณคิว Turn Order Timeline ล่วงหน้าจากเกจ ATB ปัจจุบันและค่าความเร็ว SPD จริง
 */
export function computeTurnOrderTimeline(
  allFighters: BattleFighterViewData[],
  activeFighterId?: string
): BattleTimelineItem[] {
  // กรองเฉพาะนักสู้ที่ยังมีชีวิตอยู่และพร้อมแอคชัน (ไม่รวมตัวสำรองที่ยังไม่ได้ลงสนาม)
  const onField = allFighters.filter(f => !f.isKo && !f.isBackup);
  const fightersToQueue = onField.length > 0 ? onField : allFighters.filter(f => !f.isKo);
  if (fightersToQueue.length === 0) return [];

  const simState = fightersToQueue.map(f => ({
    fighter: f,
    atb: Math.max(0, Number.isFinite(f.atb ?? 0) ? (f.atb ?? 0) : 0),
    rate: computeAtbRate(f.effectiveSpd),
  }));

  const ordered: BattleFighterViewData[] = [];
  const slotCount = fightersToQueue.length;
  for (let step = 0; step < slotCount; step++) {
    let minDt = Infinity;
    for (const s of simState) {
      const dt = Math.max(0, (ATB_MAX - s.atb) / s.rate);
      if (dt < minDt) minDt = dt;
    }
    if (!Number.isFinite(minDt)) break;
    for (const s of simState) {
      s.atb += s.rate * minDt;
    }
    simState.sort((a, b) => {
      const diffAtb = b.atb - a.atb;
      if (Math.abs(diffAtb) > 0.001) return diffAtb;
      if (b.rate !== a.rate) return b.rate - a.rate;
      return a.fighter.side === 'A' ? -1 : 1;
    });
    const next = simState[0];
    ordered.push(next.fighter);
    next.atb = Math.max(0, next.atb - ATB_MAX);
  }

  return ordered.map((f, idx) => {
    const hpPct = Math.max(0, Math.min(100, Math.round((f.hp / Math.max(1, f.maxHp)) * 100)));
    const atbPct = Math.max(0, Math.min(100, Math.round(((f.atb ?? 0) / ATB_MAX) * 100)));
    const isActiveTurn = activeFighterId ? (idx === 0 && f.id === activeFighterId) : idx === 0;
    return {
      id: f.id,
      name: f.name,
      rarity: f.rarity,
      element: f.element,
      role: f.role,
      side: f.side,
      slotIndex: f.slotIndex,
      effectiveSpd: f.effectiveSpd,
      baseSpd: f.baseSpd,
      spdDelta: f.spdDelta ?? 0,
      isActiveTurn,
      isKo: f.isKo,
      hpPct,
      atbPct,
    };
  });
}

// ==========================================
// Combat Log Categorizer & Filter
// ==========================================

/**
 * จำแนกหมวดหมู่ของเหตุการณ์ใน Combat Log ออกเป็น 'battle' | 'system' | 'loot'
 */
export function classifyTurnEvent(ev: any): LogTabType {
  if (!ev) return 'battle';
  
  const msg = typeof ev === 'string' ? ev : ev.message || '';
  const actionType = ev.actionType || ev.type || '';

  // Loot category
  if (
    actionType === 'loot' ||
    msg.includes('ได้รับ') ||
    msg.includes('Gold') ||
    msg.includes('EXP') ||
    msg.includes('ดรอป') ||
    msg.includes('รางวัล') ||
    msg.includes('ไข่')
  ) {
    return 'loot';
  }

  // System category
  if (
    actionType === 'system' ||
    actionType === 'swap' ||
    actionType === 'ko_swap' ||
    actionType === 'skip' ||
    msg.includes('เทิร์น') ||
    msg.includes('รอบที่') ||
    msg.includes('สลับตัว') ||
    msg.includes('หมดสภาพ') ||
    msg.includes('เริ่มการต่อสู้') ||
    msg.includes('ชัยชนะ') ||
    msg.includes('พ่ายแพ้') ||
    msg.includes('ระบบ')
  ) {
    return 'system';
  }

  // Default to battle
  return 'battle';
}

/**
 * กรอง Combat Logs ตามแท็บที่ผู้เล่นเลือก
 */
export function filterCombatLogs(logs: any[], activeTab: LogTabType): any[] {
  if (!logs || !logs.length) return [];
  return logs.filter(log => {
    const cat = classifyTurnEvent(log);
    return cat === activeTab;
  });
}

// ==========================================
// Area 1: Top HUD Component & Turn Order Timeline
// ==========================================

export interface BattleTopHudConfig {
  stageTitle: string;
  stageSubtitle?: string;
  stageTypeBadge?: string;
  roundOrTurn: number;
  maxRoundsOrTurns?: number;
  wave?: number;
  maxWaves?: number;
  livingEnemies: number;
  totalEnemies: number;
  livingParty?: number;
  totalParty?: number;
  battleSource?: 'sandbox' | 'campaign' | 'dungeon' | 'tower' | 'boss_rush' | 'pvp';
  mode?: '1v1_tag' | '2v2_grid';
}

/**
 * เรนเดอร์ Area 1: Top HUD (ข้อมูลด่าน, ตัวนับเทิร์น/เวฟ/ศัตรู, และปุ่มควบคุมความเร็ว/พักรบ)
 */
export function renderBattleTopHudHtml(config: BattleTopHudConfig, state: BattleViewState): string {
  const badgeText =
    config.stageTypeBadge ||
    (config.battleSource === 'campaign'
      ? '🗺️ CAMPAIGN'
      : config.mode === '2v2_grid'
      ? (config.totalParty && config.totalParty >= 4) || config.totalEnemies >= 4
        ? '🔥 4v4 GRAND'
        : (config.totalParty && config.totalParty >= 3) || config.totalEnemies >= 3
        ? '⚔️ 3v3 SQUAD'
        : '⚔️ 2v2 GRID'
      : '🥊 1v1 TAG');

  return `
    <header class="battle-top-hud" id="battle-top-hud">
      <!-- Left: Stage & Dungeon Info -->
      <div class="hud-stage-info">
        <span class="hud-stage-badge">${badgeText}</span>
        <div class="hud-title-col">
          <h1 class="hud-stage-title">${config.stageTitle}</h1>
          ${config.stageSubtitle ? `<span class="hud-stage-sub">${config.stageSubtitle}</span>` : ''}
        </div>
      </div>

      <!-- Center: Battle Counters (Round, Wave, Living Enemies) -->
      <div class="hud-center-counters">
        <div class="hud-counter-pill round-pill" title="รอบหรือเทิร์นการต่อสู้">
          <span class="pill-lbl">รอบ/เทิร์น:</span>
          <strong class="pill-val" id="hud-round-val">${config.roundOrTurn}${config.maxRoundsOrTurns ? `/${config.maxRoundsOrTurns}` : ''}</strong>
        </div>
        ${
          config.wave !== undefined
            ? `
        <div class="hud-counter-pill wave-pill" title="เวฟศัตรู">
          <span class="pill-lbl">เวฟ:</span>
          <strong class="pill-val" id="hud-wave-val">${config.wave}${config.maxWaves ? `/${config.maxWaves}` : ''}</strong>
        </div>`
            : ''
        }
        <div class="hud-counter-pill enemy-pill ${config.livingEnemies === 0 ? 'cleared' : ''}" title="ศัตรูที่ยังมีชีวิต">
          <span class="pill-lbl">ศัตรูคงเหลือ:</span>
          <strong class="pill-val ${config.livingEnemies === 0 ? 'cleared' : ''}" id="hud-enemy-val">${config.livingEnemies}${config.totalEnemies ? `/${config.totalEnemies}` : ''}</strong>
        </div>
        ${
          config.livingParty !== undefined && config.totalParty !== undefined
            ? `
        <div class="hud-counter-pill party-pill" title="สมาชิกปาร์ตี้ที่พร้อมรบ">
          <span class="pill-lbl">ปาร์ตี้:</span>
          <strong class="pill-val" id="hud-party-val">${config.livingParty}/${config.totalParty}</strong>
        </div>`
            : ''
        }
      </div>

      <!-- Right: Battle Speed & Action Controls -->
      <div class="hud-controls-group">
        <div class="speed-toggle-box" title="ความเร็วการรบ">
          <span class="speed-label">ความเร็ว:</span>
          <button type="button" class="btn-hud-speed ${state.speed === 1 ? 'active' : ''}" data-speed="1">1x</button>
          <button type="button" class="btn-hud-speed ${state.speed === 2 ? 'active' : ''}" data-speed="2">2x</button>
          <button type="button" class="btn-hud-speed ${state.speed === 3 ? 'active' : ''}" data-speed="3">3x</button>
        </div>
        ${
          state.battleSource !== 'boss_rush'
            ? `<button type="button" class="btn-hud-action btn-manual-target ${state.manualTargetMode ? 'is-manual-on' : ''}" id="btn-battle-manual-target" title="${state.manualTargetMode ? 'โหมดเลือกเป้าเองเปิดอยู่ (นับถอยหลัง 15 วิ · AI เลือกสกิลอัตโนมัติ) — คลิกเพื่อสลับเป็นอัตโนมัติ' : 'โหมดอัตโนมัติ — คลิกเพื่อเปิดโหมดเลือกเป้าศัตรูด้วยตัวเอง'}">
          ${state.manualTargetMode ? '🎯 <span class="hud-btn-label">เลือกเป้าเอง</span>' : '🤖 <span class="hud-btn-label">อัตโนมัติ</span>'}
        </button>`
            : ''
        }
        <button type="button" class="btn-hud-action btn-play-pause ${state.isPlaying ? 'is-playing' : 'is-paused'}" id="btn-battle-play-pause" title="${state.isPlaying ? 'หยุดชั่วคราว' : 'เล่นต่อ'}">
          ${state.isPlaying ? '⏸️ หยุด' : '▶️ เล่นต่อ'}
        </button>
        <button type="button" class="btn-hud-action btn-step" id="btn-battle-step" title="ขยับทีละ 1 เทิร์น">
          ⏭️ <span class="hud-btn-label">ทีละเทิร์น</span>
        </button>
        <button type="button" class="btn-hud-action btn-restart" id="btn-battle-restart" title="เริ่มการต่อสู้ใหม่">
          🔄 <span class="hud-btn-label">เริ่มใหม่</span>
        </button>
        ${renderBattleHudMuteButtonHtml()}
        <button type="button" class="btn-hud-action btn-log-drawer-toggle" id="btn-battle-log-drawer" title="เปิด/ปิด บันทึกการต่อสู้">
          📜 <span class="hud-btn-label">บันทึก</span>
        </button>
        <button type="button" class="btn-hud-action btn-fullscreen" id="btn-battle-fullscreen" title="สลับเต็มหน้าจอ (Fullscreen)">
          ⛶ <span class="hud-btn-label">เต็มจอ</span>
        </button>
        <button type="button" class="btn-hud-action btn-power-saver" id="btn-battle-power-saver" title="โหมดพักหน้าจอประหยัดพลังงาน (ระบบยังฟาร์มต่อในพื้นหลัง)">
          🌙 <span class="hud-btn-label">พักจอ</span>
        </button>
        <button type="button" class="btn-hud-action btn-settings" id="btn-battle-settings" title="ตั้งค่าระบบและเสียง">
          ⚙️ <span class="hud-btn-label">ตั้งค่า</span>
        </button>
        <button type="button" class="btn-hud-action btn-retreat" id="btn-battle-retreat" title="ยอมแพ้หรือออกจากการต่อสู้">
          🏳️ ออก/ยอมแพ้
        </button>
      </div>
    </header>
  `;
}

/**
 * เรนเดอร์ Turn Order Timeline Ribbon แสดงคิวความเร็วตามค่า SPD ของนักสู้ทุกคน
 */
export function renderTurnOrderTimelineHtml(
  timelineItems: BattleTimelineItem[],
  activeFighterId?: string
): string {
  const itemsHtml = timelineItems
    .map((item, idx) => {
      const isPlayer = item.side === 'A';
      const sideClass = isPlayer ? 'side-player' : 'side-enemy';
      const el = ELEMENT_MAP.get(item.element);
      const elemIcon = el?.icon || '✨';
      const elemName = el?.name || item.element;
      const elemColor = el?.color || '#ffd54f';
      const avatar = getFighterAvatarEmoji(item.id, item.element);
      const spriteSet = getPetSpriteSet(item.id);
      const isActive = activeFighterId ? item.id === activeFighterId : item.isActiveTurn;
      const hpColor = item.hpPct > 50 ? '#66bb6a' : item.hpPct > 20 ? '#ffa726' : '#ef5350';
      const spdDelta = item.spdDelta ?? 0;
      const spdModClass = spdDelta > 0 ? 'spd-up' : spdDelta < 0 ? 'spd-down' : '';
      const spdDeltaTag = spdDelta !== 0 ? ` (${spdDelta > 0 ? `+${spdDelta}` : spdDelta})` : '';
      const isAtSpdCap = item.effectiveSpd >= SPD_CAP;
      const chargeSecLabel = `${computeAtbChargeSeconds(item.effectiveSpd).toFixed(2)} วิ`;
      const spdCapPillHtml = isAtSpdCap
        ? `<span class="t-badge-spd-cap" title="ถึงเพดานความเร็วสูงสุด SPD ${SPD_CAP} (${chargeSecLabel}/เกจเต็ม)">MAX</span>`
        : '';
      const spdModPillHtml = spdDelta > 0
        ? `<span class="t-badge-spd-mod up" title="ความเร็วเพิ่มขึ้น +${spdDelta}">▲</span>`
        : spdDelta < 0
        ? `<span class="t-badge-spd-mod down" title="ความเร็วลดลง ${spdDelta}">▼</span>`
        : '';

      return `
        <div 
          class="timeline-fighter-badge ${sideClass} ${isActive ? 'active-turn' : ''} ${item.isKo ? 'is-ko' : ''} ${spdModClass}"
          data-fighter-id="${item.id}"
          data-side="${item.side}"
          ${item.slotIndex !== undefined ? `data-slot="${item.slotIndex}"` : ''}
          role="button"
          tabindex="0"
          title="${item.name} (${isPlayer ? 'ฝ่ายเรา' : 'ศัตรู'}) • ATB ${item.atbPct ?? 0}% • SPD ${item.effectiveSpd}${isAtSpdCap ? ' MAX' : ''}${spdDeltaTag} (${chargeSecLabel}/เกจเต็ม) • HP ${item.hpPct}%"
        >
          <div class="t-badge-order-num">#${idx + 1}</div>
          <div class="t-badge-avatar-wrap ${spriteSet ? 'has-pixel-sprite' : ''}">
            ${spriteSet ? `<img src="${spriteSet.idle}" class="t-badge-sprite-img" alt="${item.name}" />` : ''}
            <span class="t-badge-avatar" style="${spriteSet ? 'display: none;' : ''}">${avatar}</span>
            <span class="t-badge-elem" style="color: ${elemColor};" title="ธาตุ${elemName}">${elemIcon}</span>
            ${isActive ? '<span class="t-badge-active-pill">เทิร์นนี้</span>' : ''}
          </div>
          <div class="t-badge-info">
            <div class="t-badge-name-row">
              <span class="t-badge-name">${item.name}</span>
              <span class="t-badge-side-tag ${sideClass}">${isPlayer ? 'เรา' : 'ศัตรู'}</span>
            </div>
            <div class="t-badge-stats-row">
              ${spdModPillHtml}
              <span class="t-badge-spd${isAtSpdCap ? ' is-spd-cap' : ''}" title="ความเร็ว SPD ${item.effectiveSpd}/${SPD_CAP} • เติมเกจเต็มใน ${chargeSecLabel}">⚡${item.effectiveSpd}${spdDeltaTag}</span>
              ${spdCapPillHtml}
              <div class="t-badge-hp-mini-bar" title="HP: ${item.hpPct}%">
                <div class="t-badge-hp-fill" style="width: ${item.hpPct}%; background-color: ${hpColor};"></div>
              </div>
              <span class="t-badge-hp-txt">${item.hpPct}%</span>
            </div>
            <div class="t-badge-atb-mini-bar" title="ATB: ${item.atbPct ?? 0}% (${chargeSecLabel}/เกจเต็ม)">
              <div class="t-badge-atb-fill" style="width: ${item.atbPct ?? 0}%;"></div>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="turn-order-timeline-bar" id="turn-order-timeline-bar">
      <div class="timeline-lead-box">
        <span class="timeline-lead-icon">⏱️</span>
        <div class="timeline-lead-texts">
          <span class="timeline-lead-label">คิวเทิร์น:</span>
          <span class="timeline-lead-sub">ATB เกจ</span>
        </div>
      </div>
      <div class="timeline-ribbon-track" id="timeline-ribbon-track">
        ${itemsHtml || '<div class="timeline-empty-notice">ไม่มีนักสู้ในคิวเทิร์น</div>'}
      </div>
    </div>
  `;
}

export interface BattleTopHudHandlers {
  onSpeedChange?: (speed: 1 | 2 | 3) => void;
  onManualTargetToggle?: (enabled: boolean) => void;
  onPlayPauseToggle?: () => void;
  onStepTurn?: () => void;
  onRestartBattle?: () => void;
  onRetreat?: () => void;
  onOpenSettings?: () => void;
  onTimelineFighterClick?: (fighterId: string, side: CombatSide) => void;
}

/**
 * ผูก Event Listeners สำหรับ Area 1: Top HUD และ Turn Order Timeline
 */
export function bindBattleTopHudEvents(
  container: HTMLElement,
  handlers: BattleTopHudHandlers = {}
): void {
  // Speed buttons 1x, 2x, 3x
  container.querySelectorAll<HTMLButtonElement>('.btn-hud-speed').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const spd = Number(btn.dataset.speed) as 1 | 2 | 3;
      if (spd === 1 || spd === 2 || spd === 3) {
        setBattleSpeed(spd);
        container.querySelectorAll('.btn-hud-speed').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        handlers.onSpeedChange?.(spd);
      }
    });
  });

  // Manual Target Mode toggle button
  const manualTargetBtn = container.querySelector<HTMLButtonElement>('#btn-battle-manual-target');
  manualTargetBtn?.addEventListener('click', e => {
    e.stopPropagation();
    battleViewState.manualTargetMode = !battleViewState.manualTargetMode;
    manualTargetBtn.classList.toggle('is-manual-on', battleViewState.manualTargetMode);
    manualTargetBtn.innerHTML = battleViewState.manualTargetMode
      ? '🎯 <span class="hud-btn-label">เลือกเป้าเอง</span>'
      : '🤖 <span class="hud-btn-label">อัตโนมัติ</span>';
    handlers.onManualTargetToggle?.(battleViewState.manualTargetMode);
  });

  // Play / Pause button
  const playPauseBtn = container.querySelector('#btn-battle-play-pause');
  playPauseBtn?.addEventListener('click', e => {
    e.stopPropagation();
    battleViewState.isPlaying = !battleViewState.isPlaying;
    if (playPauseBtn) {
      playPauseBtn.textContent = battleViewState.isPlaying ? '⏸️ หยุด' : '▶️ เล่นต่อ';
      playPauseBtn.classList.toggle('is-playing', battleViewState.isPlaying);
      playPauseBtn.classList.toggle('is-paused', !battleViewState.isPlaying);
    }
    handlers.onPlayPauseToggle?.();
  });

  // Step turn button
  container.querySelector('#btn-battle-step')?.addEventListener('click', e => {
    e.stopPropagation();
    handlers.onStepTurn?.();
  });

  // Restart battle button
  container.querySelector('#btn-battle-restart')?.addEventListener('click', e => {
    e.stopPropagation();
    handlers.onRestartBattle?.();
  });

  // Retreat button
  container.querySelector('#btn-battle-retreat')?.addEventListener('click', e => {
    e.stopPropagation();
    handlers.onRetreat?.();
  });

  // Settings button
  container.querySelector('#btn-battle-settings')?.addEventListener('click', e => {
    e.stopPropagation();
    handlers.onOpenSettings?.();
  });

  // Quick Mute toggle button
  container.querySelector('#btn-battle-mute-toggle')?.addEventListener('click', e => {
    e.stopPropagation();
    audioManager.unlockAudioContext();
    const isNowMuted = audioManager.toggleMute();
    syncAudioMuteButtonsInDom(container);
    if (!isNowMuted) {
      audioManager.playSfx('sfx_ui_click');
    }
  });

  // Timeline fighter badges click (e.g. to target enemy or inspect party member)
  container.querySelectorAll<HTMLElement>('.timeline-fighter-badge').forEach(badge => {
    badge.addEventListener('click', () => {
      const fid = badge.dataset.fighterId;
      const side = badge.dataset.side as CombatSide;
      if (fid && side) {
        if (side === 'B') {
          // ตัดระบบเล็งเป้าศัตรูออกตามคำสั่ง Game Director
        } else {
          setBattlePartyMember(fid);
        }
        handlers.onTimelineFighterClick?.(fid, side);
      }
    });
  });
}

// ==========================================
// Area 2: Party Status Panel & Status Effect UI
// ==========================================

export interface FormattedStatusEffect {
  type: string;
  name: string;
  icon: string;
  text: string;
  description: string;
  isBuff: boolean;
  isItemBuff?: boolean;
  duration: number;
  stacks?: number;
}

/**
 * แปลงข้อมูลบทบาท (Role) ของนักสู้เป็นไอคอนแสดงผล
 */
export function getRoleIcon(role: string): string {
  switch (role.toLowerCase()) {
    case 'striker':
      return '⚔️';
    case 'tank':
      return '🛡️';
    case 'assassin':
      return '⚡';
    case 'balanced':
      return '⚖️';
    case 'support':
      return '💚';
    case 'sniper':
      return '🎯';
    case 'mage':
      return '🔮';
    case 'bruiser':
      return '💥';
    case 'boss':
      return '👑';
    default:
      return '🐾';
  }
}

/**
 * จัดรูปแบบและคำอธิบายของสถานะบัฟ/ดีบัฟ (Status Effect)
 */
export function formatStatusEffectBadge(ef: ActiveEffect): FormattedStatusEffect {
  const dur = ef.duration ?? 0;
  const stacks = ef.stacks ?? 1;

  switch (ef.type) {
    case 'burn':
      return {
        type: 'burn',
        name: 'เผาไหม้',
        icon: '🔥',
        text: `🔥 เผาไหม้ ${dur}T`,
        description: 'ได้รับความเสียหายจากไฟเมื่อเริ่มเทิร์น',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'poison':
      return {
        type: 'poison',
        name: 'พิษ',
        icon: '☠️',
        text: `☠️ พิษ x${stacks} ${dur}T`,
        description: `ดาเมจพิษรุนแรงขึ้นตามจำนวน Stack (ปัจจุบัน ${stacks} ชั้น)`,
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'freeze':
      return {
        type: 'freeze',
        name: 'แช่แข็ง',
        icon: '❄️',
        text: `❄️ แช่แข็ง ${dur}T`,
        description: 'ร่างกายถูกแช่แข็ง ข้ามเทิร์นและไม่สามารถขยับได้',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'stun':
      return {
        type: 'stun',
        name: 'มึนงง',
        icon: '💫',
        text: `💫 มึนงง ${dur}T`,
        description: 'ติดสตัน มึนงง ข้ามเทิร์นการต่อสู้',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'root':
      return {
        type: 'root',
        name: 'ตรึงร่าง',
        icon: '🌿',
        text: `🌿 ตรึง ${dur}T`,
        description: 'ถูกรากไม้ตรึงร่าง ไม่สามารถหลบหลีกได้ (FLEE เป็น 0)',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'slow':
      return {
        type: 'slow',
        name: 'สโลว์',
        icon: '🐢',
        text: `🐢 สโลว์ ${dur}T`,
        description: 'ความเร็วลดลง ทำให้คิวแอคชันช้าลง',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'blind':
      return {
        type: 'blind',
        name: 'ตาบอด',
        icon: '🌑',
        text: `🌑 ตาบอด ${dur}T`,
        description: 'ความมืดบดบังสายตา ความแม่นยำ HIT ลดลงอย่างมาก',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'confusion':
      return {
        type: 'confusion',
        name: 'สับสน',
        icon: '🌀',
        text: `🌀 สับสน ${dur}T`,
        description: 'จิตใจปั่นป่วน มีโอกาสโจมตีพลาดหรือทำร้ายตัวเอง',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'bleed':
      return {
        type: 'bleed',
        name: 'เลือดไหล',
        icon: '🩸',
        text: `🩸 เลือดไหล ${dur}T`,
        description: 'เสียเลือดและ HP ต่อเนื่องทุกครั้งที่มีการขยับหรือโจมตี',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'taunt':
      return {
        type: 'taunt',
        name: 'ยั่วยุ',
        icon: '💢',
        text: `💢 ยั่วยุ ${dur}T`,
        description: 'ถูกยั่วยุ ต้องโจมตีใส่เป้าหมายที่กำหนดเท่านั้น และลดดาเมจที่ทำลง 10%',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'sleep':
      return {
        type: 'sleep',
        name: 'หลับใหล',
        icon: '💤',
        text: `💤 หลับใหล ${dur}T`,
        description: 'หลับลึก ไม่สามารถทำแอคชันได้จนกว่าจะโดนโจมตีปลุก',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'silence':
      return {
        type: 'silence',
        name: 'ใบ้',
        icon: '🔕',
        text: `🔕 ใบ้ ${dur}T`,
        description: 'ถูกผนึกพลังเวท ไม่สามารถร่ายสกิลหรือปลดปล่อยท่าไม้ตายได้',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'vulnerable':
      return {
        type: 'vulnerable',
        name: 'เปราะบาง',
        icon: '💔',
        text: `💔 เปราะบาง ${dur}T`,
        description: 'เกราะป้องกันแตกหัก รับความเสียหายแรงขึ้น 25% และไม่สามารถสร้างเกราะได้',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'wine_mist':
      return {
        type: 'wine_mist',
        name: 'ชโลมสุรา',
        icon: '🍶',
        text: `🍶 ชโลมสุรา ${dur}T`,
        description: 'ชโลมสุรา รับความเสียหายจากธาตุไฟแรงขึ้น 30% และดาเมจเผาไหม้แรงขึ้น 50%',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'raging_thunder':
      return {
        type: 'raging_thunder',
        name: 'อัสนีคลั่ง',
        icon: '⚡',
        text: `⚡ อัสนีคลั่ง ${dur}T`,
        description: 'เรียกเมฆอัสนีคลั่ง สุ่มผ่าสายฟ้าทุกต้นเทิร์น (โอกาส 70% ผ่าศัตรู, 30% ผ่าพวกเดียวกัน)',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'counter_stance':
      return {
        type: 'counter_stance',
        name: 'สวนกลับ',
        icon: '🗡️',
        text: `🗡️ สวนกลับ ${dur}T`,
        description: 'ตั้งท่าสวนกลับ โต้ตอบการโจมตีทางกายภาพทันที',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'yata_mirror':
      return {
        type: 'yata_mirror',
        name: 'กระจกยาตะ',
        icon: '🪞',
        text: `🪞 กระจกยาตะ ${dur}T`,
        description: 'กางม่านกระจกยาตะ เมื่อถูกโจมตีมีโอกาส 55% สะท้อนแสงจ้าทำให้ผู้โจมตีติดตาบอด 2 เทิร์น',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'shadow_clone':
      return {
        type: 'shadow_clone',
        name: 'เงามายา',
        icon: '👥',
        text: `👥 เงามายา ${dur}T`,
        description: 'แยกร่างเงามายา ทุกครั้งที่โจมตีโดน เงาจะฟันซ้ำเสริมด้วยดาเมจ 50% ATK',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'ant_swarm': {
      const antCount = Math.max(1, Math.min(3, stacks ?? 1));
      return {
        type: 'ant_swarm',
        name: 'ฝูงมดพิทักษ์',
        icon: '🐜',
        text: `🐜 ฝูงมด ×${antCount}`,
        description: `ฝูงมดอัญเชิญ (${antCount}/3 ตัว): มด 1 ตัวจะหายไปทันทีเมื่อสละตนฮีล +10% Max HP หรือพุ่งช่วยโจมตีพลังจิตพร้อมทีม`,
        isBuff: true,
        duration: dur,
        stacks: antCount,
      };
    }
    case 'bee_swarm': {
      const beeCount = Math.max(1, Math.min(3, stacks ?? 1));
      return {
        type: 'bee_swarm',
        name: 'ฝูงผึ้งพิษ',
        icon: '🐝',
        text: `🐝 ฝูงผึ้ง ×${beeCount}`,
        description: `ฝูงผึ้งอัญเชิญ (${beeCount}/3 ตัว): บินรุมต่อยอัดพิษใส่ศัตรูต่อเนื่อง (ไม่ทำดาเมจตรง) แล้วผึ้งที่ต่อยจะหายไปทันที`,
        isBuff: true,
        duration: dur,
        stacks: beeCount,
      };
    }
    case 'spirit_orb': {
      const orbCount = Math.max(1, Math.min(4, stacks ?? 1));
      return {
        type: 'spirit_orb',
        name: 'ลูกแก้วจิตวิญญาณ',
        icon: '🔮',
        text: `🔮 ลูกแก้ว ×${orbCount}`,
        description: `สะสมลูกแก้วจิตวิญญาณ (${orbCount}/4 ลูก): เพิ่ม ATK +${orbCount * 5}% (ครบ 4 ลูกมีโอกาสระเบิดพลังจิตใส่ศัตรู)`,
        isBuff: true,
        duration: dur,
        stacks: orbCount,
      };
    }
    case 'regen':
    case 'regen_pct':
      return {
        type: ef.type,
        name: 'ฟื้นฟู',
        icon: '💚',
        text: `💚 ฟื้นฟู ${dur}T`,
        description: 'ฟื้นฟูพลังชีวิต HP ต่อเนื่องทุกเทิร์น',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'shield':
      return {
        type: 'shield',
        name: 'เกราะป้องกัน',
        icon: '🛡️',
        text: `🛡️ เกราะ ${dur}T`,
        description: 'ม่านพลังดูดซับความเสียหาย',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'fire_skin':
      return {
        type: 'fire_skin',
        name: 'ผิวกายเพลิง',
        icon: '🔥',
        text: `🔥 ผิวกายเพลิง ${dur > 99 ? '∞' : `${dur}T`}`,
        description: 'ดาเมจไฟแรงขึ้น 20% & เมื่อถูกโจมตี มีโอกาส 40% สะท้อนเผาไหม้ (หากติดอยู่แล้วจะระเบิด Ignite Burst 3% HP)',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'ice_skin':
      return {
        type: 'ice_skin',
        name: 'ผิวกายเหมันต์',
        icon: '🧊',
        text: `🧊 ผิวกายเหมันต์ ${dur}T`,
        description: 'เพิ่ม DEF+20% แต่ลด SPD-30% & เมื่อถูกโจมตี มีโอกาส 40% สะท้อนแช่แข็ง',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'berserk':
      return {
        type: 'berserk',
        name: 'คลั่งศึก',
        icon: '💢',
        text: `💢 คลั่งศึก ${dur}T`,
        description: 'เพิ่ม ATK+30%, SPD+20% แต่ลด DEF-20% และ HIT-10',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'campaign_enrage':
      return {
        type: 'campaign_enrage',
        name: 'โหมดคลั่ง (ATK ×5)',
        icon: '🩸',
        text: '🩸 โหมดคลั่ง ∞',
        description: 'ศัตรูเข้าสู่โหมดคลั่งขีดสุด (เทิร์น ≥ 30): พลังโจมตีเพิ่มขึ้น 5 เท่า (ATK ×5) จนจบการต่อสู้!',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'stone_curse':
      return {
        type: 'stone_curse',
        name: 'กลายเป็นหิน',
        icon: '🗿',
        text: `🗿 กลายเป็นหิน ${dur}T`,
        description: 'กลายเป็นหิน (ธาตุดิน 1 เทิร์น) ข้ามเทิร์นและระงับการฟื้นฟูทั้งหมด',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'curse':
      return {
        type: 'curse',
        name: 'คำสาปมรณะ',
        icon: '🔮',
        text: `🔮 คำสาปมรณะ ∞`,
        description: 'สูญเสีย HP 3% ทุกเทิร์นจนกว่าจะตาย (แก้ทางได้ด้วยการล้างสถานะเท่านั้น)',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'paralysis':
      return {
        type: 'paralysis',
        name: 'อัมพาต',
        icon: '⚡',
        text: `⚡ อัมพาต ${dur}T`,
        description: 'ลด SPD ลง 25% และมีโอกาส 60% ที่จะชะงักข้ามการโจมตีในแต่ละเทิร์น',
        isBuff: false,
        duration: dur,
        stacks,
      };
    case 'energy_coat': {
      const coatPct = Math.round((ef.value ?? 0.40) * 100);
      return {
        type: 'energy_coat',
        name: 'เกราะพลังงาน',
        icon: '🛡️⚡',
        text: `🛡️⚡ Energy Coat ${dur}T`,
        description: `เปลี่ยนความเสียหายที่ได้รับ ${coatPct}% ไปหักจาก SP แทน HP จนกว่า SP จะหมด`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'golden_bell_shield': {
      const shPct = Math.round((ef.value ?? 0.50) * 100);
      return {
        type: 'golden_bell_shield',
        name: 'เกราะระฆังทอง',
        icon: '🔔',
        text: `🔔 เกราะระฆังทอง ${dur}T`,
        description: `สร้างเกราะป้องกัน ${shPct}% ของ Max HP แต่ลด SPD ลง 30% (สูงสุด 2 เทิร์น, ไม่ทับซ้อนเกราะอื่น)`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'elemental_ward': {
      const redPct = Math.round((ef.value ?? 0.40) * 100);
      return {
        type: 'elemental_ward',
        name: 'เกราะสลายธาตุ',
        icon: '💠',
        text: `💠 เกราะสลายธาตุ ${dur}T`,
        description: `ลดทอนความเสียหายจากการโจมตีด้วยธาตุต่างๆ ลง ${redPct}% (สูงสุด 2 เทิร์น, ไม่ทับซ้อนเกราะอื่น)`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'iron_body':
      return {
        type: 'iron_body',
        name: 'กายาเหล็ก',
        icon: '🦾',
        text: `🦾 กายาเหล็ก ${dur}T`,
        description: 'เพิ่ม DEF +50%, ลดดาเมจของผู้ใช้เองลง 30%, CRI +40%, ลด SPD 50% และป้องกันสตัน/อัมพาต 100% (ไม่ทับซ้อนเกราะอื่น)',
        isBuff: true,
        duration: dur,
        stacks,
      };
    case 'iron_fortress': {
      const redPct = Math.round((ef.value ?? 0.15) * 100);
      return {
        type: 'iron_fortress',
        name: 'ค่ายกลปราการเหล็ก',
        icon: '🏰',
        text: `🏰 ปราการเหล็ก ${dur}T`,
        description: `อาณาเขตปราการเหล็ก ลดความเสียหายที่ได้รับลง ${redPct}%`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'item_buff_fury':
      return {
        type: 'item_buff_fury',
        name: 'ลูกอมเพลิงพยัคฆ์',
        icon: '🍬🔥',
        text: `🍬 ATK+15% ${dur}T`,
        description: 'บัฟจากไอเท็มถือต่อสู้: เพิ่ม ATK +15% และ CRI +8% (พื้นหลังสีทอง-ม่วงแยกจากบัฟสกิล)',
        isBuff: true,
        isItemBuff: true,
        duration: dur,
        stacks,
      };
    case 'item_buff_ironbark':
      return {
        type: 'item_buff_ironbark',
        name: 'ลูกอมศิลาพิทักษ์',
        icon: '🍬🛡️',
        text: `🍬 DEF+18% ${dur}T`,
        description: 'บัฟจากไอเท็มถือต่อสู้: เพิ่ม DEF +18% และ Block +10% (พื้นหลังสีทอง-ม่วงแยกจากบัฟสกิล)',
        isBuff: true,
        isItemBuff: true,
        duration: dur,
        stacks,
      };
    case 'item_buff_zephyr':
      return {
        type: 'item_buff_zephyr',
        name: 'ลูกอมสายลมกรด',
        icon: '🍬🌪️',
        text: `🍬 SPD+15% ${dur}T`,
        description: 'บัฟจากไอเท็มถือต่อสู้: เพิ่ม SPD +15% (พื้นหลังสีทอง-ม่วงแยกจากบัฟสกิล)',
        isBuff: true,
        isItemBuff: true,
        duration: dur,
        stacks,
      };
    case 'item_buff_purity':
      return {
        type: 'item_buff_purity',
        name: 'ใบไม้ชำระมลทิน',
        icon: '🌿✨',
        text: `🌿 ต้านสถานะ ${dur}T`,
        description: 'บัฟจากไอเท็มถือต่อสู้: ต้านทานสถานะผิดปกติทั้งหมด 1 เทิร์น',
        isBuff: true,
        isItemBuff: true,
        duration: dur,
        stacks,
      };
    case 'buff_atk': {
      const val = Math.round((ef.value ?? 0) * 100);
      return {
        type: 'buff_atk',
        name: 'พลังโจมตี+',
        icon: '⚔️',
        text: `⚔️ ATK+${val}% ${dur}T`,
        description: `เพิ่มพลังโจมตีขึ้น ${val}%`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'debuff_atk': {
      const val = Math.round((ef.value ?? 0) * 100);
      return {
        type: 'debuff_atk',
        name: 'พลังโจมตี-',
        icon: '🔻',
        text: `🔻 ATK-${val}% ${dur}T`,
        description: `ลดพลังโจมตีลง ${val}%`,
        isBuff: false,
        duration: dur,
        stacks,
      };
    }
    case 'buff_def': {
      const val = Math.round((ef.value ?? 0) * 100);
      return {
        type: 'buff_def',
        name: 'พลังป้องกัน+',
        icon: '🛡️',
        text: `🛡️ DEF+${val}% ${dur}T`,
        description: `เพิ่มพลังป้องกันขึ้น ${val}%`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'debuff_def': {
      const val = Math.round((ef.value ?? 0) * 100);
      return {
        type: 'debuff_def',
        name: 'พลังป้องกัน-',
        icon: '💔',
        text: `💔 DEF-${val}% ${dur}T`,
        description: `ลดพลังป้องกันลง ${val}%`,
        isBuff: false,
        duration: dur,
        stacks,
      };
    }
    case 'buff_spd': {
      const val = Math.round((ef.value ?? 0) * 100);
      return {
        type: 'buff_spd',
        name: 'ความเร็ว+',
        icon: '⚡',
        text: `⚡ SPD+${val}% ${dur}T`,
        description: `เพิ่มความเร็วการออกเทิร์นขึ้น ${val}%`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'debuff_spd': {
      const val = Math.round((ef.value ?? 0) * 100);
      return {
        type: 'debuff_spd',
        name: 'ความเร็ว-',
        icon: '🐌',
        text: `🐌 SPD-${val}% ${dur}T`,
        description: `ลดความเร็วการออกเทิร์นลง ${val}%`,
        isBuff: false,
        duration: dur,
        stacks,
      };
    }
    case 'buff_cri': {
      const val = ef.value ?? 0;
      return {
        type: 'buff_cri',
        name: 'คริติคอล+',
        icon: '🎯',
        text: `🎯 CRI+${val}% ${dur}T`,
        description: `เพิ่มโอกาสติดคริติคอล ${val}%`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'debuff_cri': {
      const val = ef.value ?? 0;
      return {
        type: 'debuff_cri',
        name: 'คริติคอล-',
        icon: '🔻',
        text: `🔻 CRI-${val}% ${dur}T`,
        description: `ลดโอกาสติดคริติคอลลง ${val}%`,
        isBuff: false,
        duration: dur,
        stacks,
      };
    }
    case 'buff_hit': {
      const val = ef.value ?? 0;
      return {
        type: 'buff_hit',
        name: 'แม่นยำ+',
        icon: '👁️',
        text: `👁️ HIT+${val} ${dur}T`,
        description: `เพิ่มความแม่นยำในการโจมตี +${val}`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'debuff_hit': {
      const val = ef.value ?? 0;
      return {
        type: 'debuff_hit',
        name: 'แม่นยำ-',
        icon: '🌫️',
        text: `🌫️ HIT-${val} ${dur}T`,
        description: `ลดความแม่นยำในการโจมตีลง -${val}`,
        isBuff: false,
        duration: dur,
        stacks,
      };
    }
    case 'buff_flee': {
      const val = ef.value ?? 0;
      return {
        type: 'buff_flee',
        name: 'หลบหลีก+',
        icon: '💨',
        text: `💨 FLEE+${val} ${dur}T`,
        description: `เพิ่มความสามารถในการหลบหลีก +${val}`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'buff_ab': {
      const val = ef.value ?? 0;
      return {
        type: 'buff_ab',
        name: 'เจาะเกราะ+',
        icon: '🔨',
        text: `🔨 เจาะเกราะ+${val}% ${dur}T`,
        description: `เจาะเกราะป้องกันศัตรู +${val}%`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    case 'buff_block': {
      const val = ef.value ?? 0;
      return {
        type: 'buff_block',
        name: 'บล็อก+',
        icon: '🧱',
        text: `🧱 บล็อก+${val}% ${dur}T`,
        description: `เพิ่มโอกาสบล็อก (ลดดาเมจ 35% และกันคริติคอล) ขึ้น +${val}%`,
        isBuff: true,
        duration: dur,
        stacks,
      };
    }
    default: {
      const isBuff =
        ef.type.startsWith('buff_') ||
        ef.type.startsWith('item_buff_') ||
        ef.type.includes('shield') ||
        ef.type.includes('regen') ||
        ef.type.includes('ward');
      return {
        type: ef.type,
        name: ef.type,
        icon: isBuff ? '✨' : '⚠️',
        text: `${ef.type} ${dur}T`,
        description: `สถานะพิเศษ ${ef.type}`,
        isBuff,
        duration: dur,
        stacks,
      };
    }
  }
}

/**
 * เรนเดอร์รายการสถานะบัฟ/ดีบัฟ (Status Effects List)
 */
export function renderStatusEffectsListHtml(effects: ActiveEffect[]): string {
  if (!effects || effects.length === 0) {
    return `<span class="no-effects-txt">ไม่มีสถานะผิดปกติ</span>`;
  }

  const badges = effects
    .map(ef => {
      const item = formatStatusEffectBadge(ef);
      const isPermanent = item.type === 'curse' || item.duration > 99;
      const durBadge = isPermanent ? '<span class="eff-dur">∞</span>' : item.duration > 0 ? `<span class="eff-dur">${item.duration}T</span>` : '';
      const durTitle = isPermanent ? 'ถาวร' : `เหลือ ${item.duration} เทิร์น`;
      const stackBadge =
        item.stacks && item.stacks > 1 ? `<span class="eff-stack">x${item.stacks}</span>` : '';

      return `
        <span class="status-effect-badge ${item.isItemBuff ? 'item-buff' : item.isBuff ? 'buff' : 'debuff'}" title="${item.description} (${durTitle})">
          <span class="eff-icon">${item.icon}</span>
          <span class="eff-name">${item.name}</span>
          ${stackBadge}
          ${durBadge}
        </span>
      `;
    })
    .join('');

  return `<div class="status-effects-list">${badges}</div>`;
}

/**
 * เรนเดอร์รายการสถานะบัฟ/ดีบัฟสำหรับแสดงเหนือศีรษะตัวละครในสนามต่อสู้ (Overhead Status Effects)
 * ปรับปรุงตามคำสั่ง Game Director: แสดงเฉพาะไอคอนสถานะ (Icon Only) เพื่อไม่ให้บล็อคตัวละครขยายตามความยาวชื่อ
 * โดยเก็บชื่อสถานะและรายละเอียดทั้งหมดไว้ใน title tooltip เมื่อนำเมาส์ไปชี้/แตะ
 */
const OVERHEAD_CC_TYPES = new Set([
  'stun',
  'freeze',
  'sleep',
  'stone_curse',
  'petrify',
  'silence',
  'confusion',
  'confuse',
  'taunt',
  'blind',
  'paralysis',
  'paralyze',
  'root',
  'fear',
  'charm',
]);

const OVERHEAD_DEF_BUFF_TYPES = new Set([
  'shield',
  'golden_bell_shield',
  'energy_coat',
  'regen',
  'regen_pct',
  'iron_body',
  'iron_fortress',
  'elemental_ward',
  'buff_def',
  'buff_block',
  'buff_flee',
  'counter_stance',
  'yata_mirror',
  'shadow_clone',
  'fire_skin',
  'ice_skin',
]);

function getOverheadEffectPriority(type: string, isBuff: boolean): number {
  if (OVERHEAD_CC_TYPES.has(type)) return 0; // สถานะควบคุม (สำคัญสุด)
  if (!isBuff) return 1; // ดีบัฟ / DoT
  if (OVERHEAD_DEF_BUFF_TYPES.has(type)) return 2; // บัฟป้องกัน / โล่ / ฟื้นฟู
  return 3; // บัฟโจมตี / ความเร็ว / อื่นๆ
}

/**
 * เรนเดอร์ไอคอนสถานะแบบแถวเดียวกะทัดรัดเหนือหลอด HP (ลอยด้วย position: absolute ไม่ดันตัวละคร)
 * แสดงสูงสุด 5 ไอคอนตามลำดับความสำคัญ (CC → ดีบัฟ → บัฟป้องกัน → บัฟโจมตี) ส่วนที่เกินรวบเป็นชิป +N
 */
export function renderOverheadEffectsHtml(effects: ActiveEffect[]): string {
  if (!effects || effects.length === 0) {
    return '';
  }

  const formatted = effects.map(ef => {
    const item = formatStatusEffectBadge(ef);
    const isCc = OVERHEAD_CC_TYPES.has(item.type);
    const priority = getOverheadEffectPriority(item.type, item.isBuff);
    const isPermanent = item.type === 'curse' || item.duration > 99;
    return { item, isCc, priority, isPermanent };
  });

  // เรียงตามลำดับความสำคัญ (CC ก่อน → ดีบัฟ → บัฟป้องกัน → บัฟโจมตี) และเรียงเทิร์นน้อยขึ้นก่อน
  formatted.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    const da = a.isPermanent ? 999 : a.item.duration;
    const db = b.isPermanent ? 999 : b.item.duration;
    return da - db;
  });

  const MAX_VISIBLE = 5;
  const hasOverflow = formatted.length > MAX_VISIBLE;
  const visibleItems = hasOverflow ? formatted.slice(0, MAX_VISIBLE - 1) : formatted;
  const overflowItems = hasOverflow ? formatted.slice(MAX_VISIBLE - 1) : [];

  const renderPill = (entry: (typeof formatted)[number]): string => {
    const { item, isCc, isPermanent } = entry;
    const stackTxt = item.stacks && item.stacks > 1 ? `<span class="ov-eff-stack">x${item.stacks}</span>` : '';
    const isExpiring = !isPermanent && item.duration === 1;
    const durTagTxt = isPermanent ? '∞' : item.duration > 0 ? `${item.duration}` : '';
    const durTagHtml = durTagTxt
      ? `<span class="ov-eff-dur${isExpiring ? ' expiring' : ''}">${durTagTxt}</span>`
      : '';
    const durLabel = isPermanent ? 'ถาวร' : item.duration > 0 ? `${item.duration} เทิร์น` : '';
    const durInfo = durLabel ? ` (เหลือ ${durLabel})` : '';
    const tooltip = `${item.name}${item.stacks && item.stacks > 1 ? ` (x${item.stacks})` : ''}: ${item.description}${durInfo}`;
    const expiringCls = isExpiring ? ' is-expiring' : '';
    const toneCls = isCc
      ? 'debuff is-cc'
      : item.isItemBuff
        ? 'item-buff'
        : item.isBuff
          ? 'buff'
          : 'debuff';
    return `<span class="overhead-effect-pill ${toneCls}${expiringCls}" title="${tooltip}"><span class="ov-eff-icon">${item.icon}</span>${stackTxt}${durTagHtml}</span>`;
  };

  let html = visibleItems.map(renderPill).join('');

  if (overflowItems.length > 0) {
    const allBuff = overflowItems.every(e => e.item.isBuff);
    const allDebuff = overflowItems.every(e => !e.item.isBuff);
    const overflowTone = allBuff ? 'is-overflow-buff' : allDebuff ? 'is-overflow-debuff' : 'is-overflow-mixed';
    const overflowTooltip = overflowItems
      .map(({ item, isPermanent }) => {
        const durTxt = isPermanent ? 'ถาวร' : item.duration > 0 ? `${item.duration} เทิร์น` : '';
        const stTxt = item.stacks && item.stacks > 1 ? ` x${item.stacks}` : '';
        return `${item.icon} ${item.name}${stTxt}${durTxt ? ` (${durTxt})` : ''}`;
      })
      .join(' • ');
    html += `<span class="overhead-effect-pill is-overflow ${overflowTone}" title="สถานะเพิ่มเติมอีก ${overflowItems.length} อย่าง: ${overflowTooltip}">+${overflowItems.length}</span>`;
  }

  return html;
}

/**
 * เรนเดอร์การ์ดแสดงสถานะของสมาชิกในปาร์ตี้ 1 ตัวละคร
 */
export function renderPartyMemberCardHtml(
  f: BattleFighterViewData,
  isSelected: boolean
): string {
  const avatar = getFighterAvatarEmoji(f.id, f.element);
  const isFrozen = (f.effects || []).some(e => e.type === 'freeze');
  const isPetrified = (f.effects || []).some(e => e.type === 'stone_curse');
  const effectiveElem = isFrozen ? 'ice' : isPetrified ? 'earth' : f.element;
  const isElemOverridden = effectiveElem !== f.element;
  const el = ELEMENT_MAP.get(effectiveElem);
  const elemIcon = el?.icon || '✨';
  const elemName = isElemOverridden ? `${el?.name} (ชั่วคราว)` : (el?.name || f.element);
  const elemColor = el?.color || '#ffd54f';
  const roleIcon = getRoleIcon(f.role);

  const hpPct = Math.max(0, Math.min(100, Math.round((f.hp / Math.max(1, f.maxHp)) * 100)));
  const spPct = Math.max(0, Math.min(100, Math.round((f.sp / Math.max(1, f.maxSp)) * 100)));
  const shieldPct = Math.max(0, Math.min(100, Math.round((f.shield / Math.max(1, f.maxHp)) * 100)));
  const gaugePct = Math.max(0, Math.min(100, Math.round(f.gauge)));
  const isSigReady = f.gauge >= 100;
  const hpColor = hpPct > 50 ? '#66bb6a' : hpPct > 20 ? '#ffa726' : '#ef5350';

  // ป้ายสถานะตัวละคร
  let stateBadgeHtml = '';
  if (f.isKo) {
    stateBadgeHtml = '<span class="fighter-status-pill pill-ko">💀 สลบ</span>';
  } else if (f.isBackup) {
    stateBadgeHtml = '<span class="fighter-status-pill pill-backup">🔄 สำรอง</span>';
  } else if (f.isActive) {
    stateBadgeHtml = '<span class="fighter-status-pill pill-active">🟢 ในสนาม</span>';
  } else {
    stateBadgeHtml = '<span class="fighter-status-pill pill-ready">พร้อมรบ</span>';
  }

  const effectsHtml = renderStatusEffectsListHtml(f.effects);
  const starsDisplay = '⭐'.repeat(Math.max(1, Math.min(5, f.stars)));
  const spriteSet = getPetSpriteSet(f.id);

  return `
    <div 
      class="party-member-card ${isSelected ? 'selected' : ''} ${f.isKo ? 'ko' : ''} ${f.isBackup ? 'is-backup' : ''} ${f.isActive ? 'is-active' : ''}" 
      data-fighter-id="${f.id}"
      role="button"
      tabindex="0"
      title="คลิกเพื่อเลือก ${f.name} (${f.role})"
    >
      <!-- Card Header Row: Avatar, Name, Role, Level, Star -->
      <div class="member-header-row">
        <div class="member-avatar-box ${spriteSet ? 'has-pixel-sprite' : ''}" style="border-color: ${elemColor};">
          ${spriteSet ? `<img src="${spriteSet.idle}" class="member-avatar-sprite-img" alt="${f.name}" />` : ''}
          <span class="member-avatar-emoji" style="${spriteSet ? 'display: none;' : ''}">${avatar}</span>
          <span class="member-element-badge" style="background-color: ${elemColor};" title="ธาตุ${elemName}">
            ${elemIcon}
          </span>
          ${f.isKo ? '<span class="ko-skull-overlay">💀</span>' : ''}
        </div>
        
        <div class="member-meta-col">
          <div class="member-name-row">
            <span class="member-rarity-tag rarity-${f.rarity.toLowerCase()}">[${f.rarity}]</span>
            <strong class="member-name">${f.name}</strong>
            ${stateBadgeHtml}
          </div>
          <div class="member-role-row">
            <span class="member-role-tag">${roleIcon} ${f.role}</span>
            <span class="card-size-badge size-${(f.size || 'M').toLowerCase()}" title="${getSizeInfo(f.size).description}">${getSizeInfo(f.size).icon} ${f.size || 'M'}</span>
            ${(() => {
              const ti = getTribeInfo(f.tribe);
              return `<span class="card-tribe-badge tribe-${ti.tribe}" title="${ti.name}: ${ti.resonanceDesc}">${ti.icon} ${ti.shortName}</span>`;
            })()}
            <span class="member-level-tag">Lv.${f.level}</span>
            <span class="member-stars-tag" title="${f.stars} ดาว">${starsDisplay}</span>
          </div>
        </div>
      </div>

      <!-- Bars Column: HP, SP, Signature Gauge -->
      <div class="member-bars-col">
        <!-- HP Bar with Shield Overlay -->
        <div class="bar-group hp-group">
          <div class="bar-label-row">
            <span class="bar-name">❤️ HP</span>
            <span class="bar-nums">
              <strong>${clampDisplayHp(f.hp)}</strong> / ${clampDisplayHp(f.maxHp)}
              <span class="shield-num" style="${f.shield > 0 ? '' : 'display: none;'}">+🛡️${Math.round(f.shield)}</span>
              <span class="pct-num">(${hpPct}%)</span>
            </span>
          </div>
          <div class="bar-track hp-track">
            <div class="bar-fill hp-ghost-fill" style="width: ${hpPct}%;"></div>
            <div class="bar-fill hp-fill" style="width: ${hpPct}%; background-color: ${hpColor};"></div>
            <div class="bar-fill shield-fill" style="width: ${shieldPct}%; ${f.shield > 0 ? '' : 'display: none;'}"></div>
          </div>
        </div>

        <!-- SP Bar -->
        <div class="bar-group sp-group">
          <div class="bar-label-row">
            <span class="bar-name">💙 SP</span>
            <span class="bar-nums"><strong>${Math.round(f.sp)}</strong> / ${Math.round(f.maxSp)}</span>
          </div>
          <div class="bar-track sp-track">
            <div class="bar-fill sp-fill" style="width: ${spPct}%;"></div>
          </div>
        </div>

        <!-- Signature Gauge Bar -->
        <div class="bar-group sig-group ${isSigReady ? 'sig-ready' : ''}">
          <div class="bar-label-row">
            <span class="bar-name">🔥 ${f.signatureName || 'ท่าไม้ตาย'}</span>
            <span class="bar-nums ${isSigReady ? 'ready-text' : ''}">
              ${isSigReady ? '⭐ พร้อมปล่อยท่า!' : `${gaugePct}%`}
            </span>
          </div>
          <div class="bar-track sig-track">
            <div class="bar-fill sig-fill ${isSigReady ? 'ready' : ''}" style="width: ${gaugePct}%;"></div>
          </div>
        </div>
      </div>

      <!-- Status Effects List -->
      <div class="member-effects-container">
        ${effectsHtml}
      </div>

      ${
        f.roleAffinityActive
          ? `<div class="member-affinity-note" title="${f.roleAffinityDesc || ''}">✨ ยืนถูกตำแหน่ง (${f.role})</div>`
          : ''
      }
    </div>
  `;
}

/**
 * เรนเดอร์ Area 2: Party Status Panel แผงแสดงข้อมูลสมาชิกปาร์ตี้ฝั่งซ้าย
 */
export function renderPartyStatusPanelHtml(
  party: BattleFighterViewData[],
  state: BattleViewState
): string {
  const livingParty = party.filter(p => !p.isKo).length;
  const cardsHtml = party
    .map(member => {
      const isSelected = state.selectedPartyMemberId === member.id;
      return renderPartyMemberCardHtml(member, isSelected);
    })
    .join('');

  return `
    <aside class="party-status-panel ${state.isPartyPanelCollapsed ? 'collapsed' : ''}" id="party-status-panel">
      <div class="panel-header-row">
        <div class="panel-title-wrap">
          <span class="panel-icon">🛡️</span>
          <h3 class="panel-title">ปาร์ตี้ (${livingParty}/${party.length})</h3>
        </div>
        <button type="button" class="btn-panel-toggle" id="btn-toggle-party-panel" title="พับ/ขยายแผงปาร์ตี้">
          ${state.isPartyPanelCollapsed ? '▶' : '◀'}
        </button>
      </div>
      <div class="party-members-list" id="party-members-list">
        ${cardsHtml || '<div class="party-empty-notice">ไม่มีสมาชิกในปาร์ตี้</div>'}
      </div>
    </aside>
  `;
}

export interface PartyPanelHandlers {
  onSelectMember?: (memberId: string) => void;
  onToggleCollapse?: (isCollapsed: boolean) => void;
}

/**
 * ผูก Event Listeners สำหรับ Area 2: Party Status Panel
 */
export function bindPartyStatusPanelEvents(
  container: HTMLElement,
  handlers: PartyPanelHandlers = {}
): void {
  // ปุ่มพับ/ขยายแผงปาร์ตี้
  const toggleBtn = container.querySelector('#btn-toggle-party-panel');
  toggleBtn?.addEventListener('click', e => {
    e.stopPropagation();
    togglePartyPanelCollapse();
    const panel = container.querySelector('#party-status-panel');
    if (panel) {
      panel.classList.toggle('collapsed', battleViewState.isPartyPanelCollapsed);
    }
    if (toggleBtn) {
      toggleBtn.textContent = battleViewState.isPartyPanelCollapsed ? '▶' : '◀';
    }
    handlers.onToggleCollapse?.(battleViewState.isPartyPanelCollapsed);
  });

  // คลิกการ์ดสมาชิกปาร์ตี้เพื่อเลือก/โฟกัส
  container.querySelectorAll<HTMLElement>('.party-member-card').forEach(card => {
    card.addEventListener('click', () => {
      const fid = card.dataset.fighterId;
      if (fid) {
        setBattlePartyMember(fid);
        container.querySelectorAll('.party-member-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        handlers.onSelectMember?.(fid);
      }
    });
  });
}

// ==========================================
// Area 3: Battle Arena & Tactical Formation Stage
// ==========================================

export interface BattleArenaConfig {
  mode: '1v1_tag' | '2v2_grid';
  party: BattleFighterViewData[];
  enemies: BattleFighterViewData[];
  winner?: CombatSide | 'draw' | null;
  activeFighterId?: string;
  announcementText?: string;
  roundOrTurn?: number;
  maxRoundsOrTurns?: number;
  showBackup?: boolean;
  chapter?: number;
  stageId?: string | null;
  dungeonId?: string | null;
  isBossRush?: boolean;
  bossRushTotalDamage?: number;
  bossRushPhase?: 1 | 2 | 3;
  teamAResonance?: TribeResonanceBonus | null;
  teamBResonance?: TribeResonanceBonus | null;
}

/**
 * เรนเดอร์ลูกแก้ววิญญาณที่ลอยโคจรรอบตัวพญาจิ้งจอกเก้าหาง (Nine-Tailed Fox: Psionic Spirit Orbs)
 * - 0 stack : ลูกแก้ววิญญาณจางๆ 1 ดวงลอยคลอใกล้ตัว (Dormant Wisp)
 * - 1–2 stack: ลูกแก้ววิญญาณเรืองแสง 1–2 ดวงโคจรรอบตัวอย่างสมจริง
 * - 3 stack : ครบ 3 ดวงเต็มกำลัง (Full Charge) โคจรเร็วขึ้นพร้อมออร่าสีทอง-ม่วงก่อนระเบิด!
 */
export function renderFoxSpiritOrbsHtml(
  fighterId: string,
  effects?: ActiveEffect[],
  isKo?: boolean
): string {
  if (fighterId !== 'nine_tailed_fox' || isKo) return '';
  const orbEf = (effects || []).find(e => e.type === 'spirit_orb');
  const orbCount = Math.min(3, Math.max(0, orbEf?.stacks || 0));

  if (orbCount === 0) {
    return `
      <div class="fox-spirit-orbs-orbit is-dormant" data-orb-count="0" aria-hidden="true">
        <span class="fox-spirit-orb orb-dormant"><span class="orb-core"></span></span>
      </div>
    `;
  }

  const orbsHtml = Array.from({ length: orbCount }, (_, idx) => {
    const n = idx + 1;
    return `<span class="fox-spirit-orb orb-slot-${n}"><span class="orb-core"></span><span class="orb-tail"></span></span>`;
  }).join('');

  return `
    <div class="fox-spirit-orbs-orbit is-charged-${orbCount}${orbCount >= 3 ? ' is-full-charge' : ''}" data-orb-count="${orbCount}" aria-hidden="true">
      ${orbsHtml}
    </div>
  `;
}

/**
 * เรนเดอร์กล่องนักสู้แต่ละตัวในสนามประลอง (Fighter Unit Box)
 */
export function renderArenaUnitHtml(
  f: BattleFighterViewData,
  opts: {
    isBackup?: boolean;
    isTargeted?: boolean;
    isActiveTurn?: boolean;
    isCompact?: boolean;
    isStageBoss?: boolean;
    isBossRushTitan?: boolean;
    gridRow?: GridRow;
    slotIndex?: number;
  } = {}
): string {
  const avatar = getFighterAvatarEmoji(f.id, f.element);
  const el = ELEMENT_MAP.get(f.element);
  const elemIcon = el?.icon || '✨';
  const elemColor = el?.color || '#ffd54f';

  const isPlayer = f.side === 'A';
  const isBackupUnit = Boolean(opts.isBackup || f.isBackup);
  const isTitanBoss = Boolean((opts.isBossRushTitan || f.maxHp >= 99_999_999) && !isPlayer);
  const isStageBoss = Boolean((opts.isStageBoss || f.isStageBoss) && !isPlayer && !isBackupUnit && !isTitanBoss);
  const hpPct = isTitanBoss ? 100 : Math.max(0, Math.min(100, Math.round((f.hp / Math.max(1, f.maxHp)) * 100)));
  const spPct = Math.max(0, Math.min(100, Math.round((f.sp / Math.max(1, f.maxSp)) * 100)));
  const shieldPct = Math.max(0, Math.min(100, Math.round((f.shield / Math.max(1, f.maxHp)) * 100)));
  const hpColor = hpPct > 50 ? '#4caf50' : hpPct > 20 ? '#ffa726' : '#ef5350';

  const sideClass = isPlayer ? 'side-player' : 'side-enemy';
  const spriteSet = getPetSpriteSet(f.id);
  const hasSprite = Boolean(spriteSet);
  const spriteClass = hasSprite ? 'has-pixel-sprite' : '';
  const activeTurnClass = opts.isActiveTurn ? 'active-turn' : '';
  const backupClass = isBackupUnit ? 'is-backup' : '';
  const koClass = f.isKo ? 'is-ko' : '';
  const compactClass = opts.isCompact ? 'compact' : '';
  const stageBossClass = isStageBoss ? 'is-stage-boss' : '';
  const titanClass = isTitanBoss ? 'is-boss-rush-titan' : '';
  const unitRarity = (f.rarity || 'B').toUpperCase();
  const ssHeroClass = unitRarity === 'SS' && !isBackupUnit && !isStageBoss && !isTitanBoss ? 'is-ss-hero' : '';
  const enragedClass = (f.effects || []).some(e => e.type === 'campaign_enrage') ? 'is-enraged' : '';
  const overheadEffectsHtml = f.isKo ? '' : renderOverheadEffectsHtml(f.effects);
  const statusVisuals = resolvePersistentStatusVisuals(f.effects, f.isKo);
  const unitLv = Math.max(1, Math.round(f.level || 1));

  const resolvedSlot = opts.slotIndex ?? f.slotIndex;
  const boxIdAttr = opts.isBackup
    ? `box-unit-${f.side}-backup`
    : opts.slotIndex !== undefined
    ? `box-unit-${f.side}-${opts.slotIndex}`
    : `box-unit-${f.side}`;

  return `
    <div 
      class="arena-unit-box ${sideClass} ${spriteClass} ${activeTurnClass} ${backupClass} ${koClass} ${compactClass} ${stageBossClass} ${titanClass} ${ssHeroClass} ${enragedClass} unit-size-${(f.size || 'M').toLowerCase()}"
      id="${boxIdAttr}"
      data-fighter-id="${f.id}"
      data-side="${f.side}"
      data-rarity="${unitRarity}"
      ${resolvedSlot !== undefined ? `data-slot="${resolvedSlot}"` : ''}
      data-size="${f.size || 'M'}"
      data-status-body="${statusVisuals.bodyStatus || ''}"
      role="button"
      tabindex="0"
      title="${f.name} (Lv.${unitLv} • ${isPlayer ? 'ฝ่ายเรา' : 'ศัตรู'}) [ขนาด: ${getSizeInfo(f.size).label}] • HP: ${isTitanBoss ? '∞ (อมตะ)' : `${clampDisplayHp(f.hp)}/${clampDisplayHp(f.maxHp)}`} • SP: ${Math.round(f.sp)}/${Math.round(f.maxSp)}"
    >
      <div class="floating-layer float-layer" id="float-layer-${f.side}${opts.isBackup ? '-backup' : ''}"></div>
      <div class="damage-pop-layer" id="dmg-layer-${f.side}${opts.isBackup ? '-backup' : ''}"></div>
      
      <!-- Overhead Status, Level Circle & Floating HP/SP Bars Above Character -->
      <div class="unit-overhead-bar-wrap">
        ${
          isTitanBoss
            ? '<div class="unit-boss-crown-tag is-titan">🔥 TITAN BOSS</div>'
            : isStageBoss
            ? '<div class="unit-boss-crown-tag">👑 BOSS</div>'
            : ''
        }
        <div class="unit-overhead-effects" id="overhead-effects-${f.side}${opts.isBackup ? '-backup' : ''}">${overheadEffectsHtml}</div>
        <div class="unit-overhead-hud-row">
          <span class="unit-overhead-lv-circle" title="เลเวล ${unitLv}">${unitLv}</span>
          <div class="unit-overhead-bars-stack">
            <div class="unit-overhead-hp-bar">
              <div class="overhead-hp-ghost" style="width: ${hpPct}%;"></div>
              <div class="overhead-hp-fill" style="width: ${hpPct}%; background-color: ${hpColor};"></div>
              <div class="overhead-shield-fill" style="width: ${shieldPct}%; ${f.shield > 0 ? '' : 'display: none;'}"></div>
            </div>
            <div class="unit-overhead-sp-bar" title="SP: ${Math.round(f.sp)}/${Math.round(f.maxSp)}">
              <div class="overhead-sp-fill" style="width: ${spPct}%;"></div>
            </div>
            <div class="unit-overhead-atb-bar" title="ATB: ${Math.max(0, Math.min(100, Math.round(((f.atb ?? 0) / ATB_MAX) * 100)))}%">
              <div class="overhead-atb-fill${(f.atb ?? 0) >= ATB_MAX ? ' is-atb-full' : ''}" style="width: ${Math.max(0, Math.min(100, Math.round(((f.atb ?? 0) / ATB_MAX) * 100)))}%;"></div>
            </div>
          </div>
        </div>
        <div class="unit-overhead-hp-text">
          <span class="hp-icon">❤️</span><span class="hp-val">${isTitanBoss ? '∞' : clampDisplayHp(f.hp)}</span><span class="hp-slash">/</span><span class="hp-max">${isTitanBoss ? '∞' : clampDisplayHp(f.maxHp)}</span>
          <span class="shield-badge" style="${f.shield > 0 ? '' : 'display: none;'}">+🛡️${Math.round(f.shield)}</span>
        </div>
      </div>

      <!-- Avatar & Sprite Area (ตัดกรอบออกเมื่อมีภาพสไปรต์ 3D มิติสมจริง) -->
      <div class="unit-sprite-frame ${spriteClass}" style="${hasSprite ? 'border: none; background: transparent;' : `border-color: ${elemColor};`}">
        ${
          (() => {
            if (!spriteSet) return `<span class="unit-sprite-emoji">${avatar}</span>`;
            return `
              <img
                src="${spriteSet.idle}"
                data-idle-src="${spriteSet.idle}"
                data-attack-src="${spriteSet.attack}"
                data-hit-src="${spriteSet.hit}"
                class="unit-sprite-img pose-idle"
                alt="${f.name}"
              />
              <span class="unit-sprite-emoji" style="display: none;">${avatar}</span>
            `;
          })()
        }
        <div class="unit-status-loop-host" data-status-sig="${statusVisuals.signature}">${renderPersistentStatusLayerHtml(f.effects, f.isKo)}</div>
        <div class="fox-spirit-orbs-host">${renderFoxSpiritOrbsHtml(f.id, f.effects, f.isKo)}</div>
        <span class="unit-elem-badge" style="background-color: ${elemColor};" title="ธาตุ${el?.name || f.element}">${elemIcon}</span>
        <span class="unit-size-mini-badge size-${(f.size || 'M').toLowerCase()}" title="${getSizeInfo(f.size).description}">${getSizeInfo(f.size).icon} ${f.size || 'M'}</span>
        <span class="ko-skull-stamp" aria-label="พ่ายแพ้">💀</span>
      </div>

      ${f.roleAffinityActive ? '<div class="unit-affinity-pill">✨ ยืนถูกตำแหน่ง</div>' : ''}
      ${opts.isBackup || f.isBackup ? '<div class="unit-backup-pill">🔄 สำรอง</div>' : ''}
      ${
        opts.gridRow
          ? (() => {
              const rowCode = opts.gridRow === 'front' ? 'F' : opts.gridRow === 'mid' ? 'M' : 'B';
              const rowTitle =
                opts.gridRow === 'front'
                  ? 'ตำแหน่งยืน: แถวหน้า (Front)'
                  : opts.gridRow === 'mid'
                  ? 'ตำแหน่งยืน: แถวกลาง (Mid)'
                  : 'ตำแหน่งยืน: แถวหลัง (Back)';
              return `<div class="unit-row-foot-tag row-${opts.gridRow}" title="${rowTitle}">${rowCode}</div>`;
            })()
          : ''
      }
    </div>
  `;
}

/**
 * เลือกตัวละครที่ยืนอยู่ตำแหน่งหน้าสนาม (ถ้าทุกตัวในทีมหมดสภาพให้ค้างอยู่ที่ตัวล่าสุดที่ยืนสู้ ไม่ย้อนกลับไปตัวแรก)
 */
function selectFrontArenaFighter(fighters: BattleFighterViewData[]): BattleFighterViewData | undefined {
  return (
    fighters.find(f => !f.isBackup && !f.isKo) ||
    fighters.find(f => f.isActive && !f.isKo) ||
    fighters.find(f => f.isActive) ||
    fighters.find(f => !f.isBackup) ||
    fighters[0]
  );
}

/**
 * เรนเดอร์สนามประลองโหมด 1v1 Tag Relay (ไม่แสดงสัตว์ตัวสำรองในสนามต่อสู้ตามคำสั่ง Game Director)
 */
export function render1v1ArenaHtml(
  party: BattleFighterViewData[],
  enemies: BattleFighterViewData[],
  activeId?: string,
  state?: BattleViewState,
  showBackup = false
): string {
  // ตัวหลัก vs ตัวสำรองฝั่งเรา
  const playerActive = selectFrontArenaFighter(party);
  const playerBackup = party.find(f => f !== playerActive);

  // ตัวหลัก vs ตัวสำรองฝั่งศัตรู
  const enemyActive = selectFrontArenaFighter(enemies);
  const enemyBackup = enemies.find(f => f !== enemyActive);

  const isPlayerActiveTurn = activeId ? playerActive?.id === activeId : playerActive?.isActive;
  const isEnemyActiveTurn = activeId ? enemyActive?.id === activeId : enemyActive?.isActive;

  return `
    <div class="arena-1v1-stage-layout">
      <!-- Player Side 1v1 -->
      <div class="arena-1v1-squad-zone side-player">
        <div class="squad-fighters-wrap">
          ${
            playerActive
              ? renderArenaUnitHtml(playerActive, {
                  isActiveTurn: isPlayerActiveTurn,
                  isBackup: false,
                })
              : '<div class="vacant-unit-box">ไม่มีตัวละครหลัก</div>'
          }

          ${
            showBackup && playerBackup
              ? `
            <div class="backup-fighter-anchor">
              <span class="backup-label">🔄 ตัวสำรอง:</span>
              ${renderArenaUnitHtml(playerBackup, {
                isBackup: true,
                isCompact: true,
              })}
            </div>
          `
              : ''
          }
        </div>
      </div>

      <!-- Enemy Side 1v1 -->
      <div class="arena-1v1-squad-zone side-enemy">
        <div class="squad-fighters-wrap">
          ${
            enemyActive
              ? renderArenaUnitHtml(enemyActive, {
                  isActiveTurn: isEnemyActiveTurn,
                  isBackup: false,
                })
              : '<div class="vacant-unit-box">ไม่มีศัตรูหลัก</div>'
          }

          ${
            showBackup && enemyBackup
              ? `
            <div class="backup-fighter-anchor">
              <span class="backup-label">🔄 ศัตรูสำรอง:</span>
              ${renderArenaUnitHtml(enemyBackup, {
                isBackup: true,
                isCompact: true,
              })}
            </div>
          `
              : ''
          }
        </div>
      </div>
    </div>
  `;
}

/**
 * เรนเดอร์สนามประลองโหมด 2v2 Side-View RPG Formation (สไตล์ Final Fantasy / RPG Maker)
 * คำนวณความลึกหน้า-กลาง-หลัง และมิติบน-ล่างบนลานหินประลองโดยไม่แสดงบล็อกตารางว่าง
 */
export function render2v2GridArenaHtml(
  party: BattleFighterViewData[],
  enemies: BattleFighterViewData[],
  activeId?: string,
  _state?: BattleViewState,
  isBossRush = false
): string {
  const renderSquadFormation = (
    fighters: BattleFighterViewData[],
    side: CombatSide
  ) => {
    const withCoords = fighters.map((fighter, origIdx) => {
      const row: GridRow = fighter.pos?.row || (origIdx === 0 ? 'front' : 'back');
      const lane: number = typeof fighter.pos?.col === 'number' ? fighter.pos.col : origIdx;
      return { fighter, origIdx, row, lane };
    });

    // จัดกลุ่มตัวละครตามแถวแนวรบจริง (front / mid / back) เพื่อวางตำแหน่ง 2.5D Perspective
    const rowBuckets: Record<GridRow, typeof withCoords> = {
      front: [],
      mid: [],
      back: [],
    };
    for (const item of withCoords) {
      rowBuckets[item.row].push(item);
    }
    (['front', 'mid', 'back'] as GridRow[]).forEach(r => {
      rowBuckets[r].sort((a, b) => (a.lane !== b.lane ? a.lane - b.lane : a.origIdx - b.origIdx));
    });

    const occupiedRowCount = (['front', 'mid', 'back'] as GridRow[]).filter(r => rowBuckets[r].length > 0).length;
    const hasPairedRow = (['front', 'mid', 'back'] as GridRow[]).some(r => rowBuckets[r].length >= 2);

    // พิกัดแกน X (%) ของแต่ละแถว (ซ้าย = ผู้เล่นหันขวา, ขวา = ศัตรูหันซ้ายแบบกระจก)
    const getBaseRowX = (row: GridRow): number => {
      if (side === 'A') {
        return row === 'back' ? 22 : row === 'mid' ? 48 : 74;
      }
      return row === 'front' ? 26 : row === 'mid' ? 52 : 78;
    };

    // ทิศทางลู่เข้ากลางสนามตามหลัก 1-Point Perspective (ผู้เล่น: ขวา = +1, ศัตรู: ซ้าย = -1)
    // ยิ่งอยู่เลนบน (มุมลึก) ยิ่งเยื้องเข้ากลางสนาม เพื่อไม่ให้เลนกลาง/เลนล่างบังตัวละคร
    const inwardDir = side === 'A' ? 1 : -1;

    const positioned = withCoords.map(item => {
      const bucket = rowBuckets[item.row];
      const countInRow = bucket.length;
      const idxInRow = bucket.indexOf(item);
      const baseX = getBaseRowX(item.row);

      let xPct = baseX;
      let yNorm = 0; // -1 = บน/ไกลกล้อง, 0 = กลาง, +1 = ล่าง/ใกล้กล้อง
      let scale = 0.99;
      let zIndex = 5;
      let depthClass: 'depth-upper' | 'depth-middle' | 'depth-lower' = 'depth-middle';

      if (countInRow === 1) {
        if (occupiedRowCount >= 2 && !hasPairedRow) {
          // กรณีกระจายหลายแถวแบบแถวละ 1 ตัว (เช่น 1F+1B หรือ 1F+1M+1B): ไล่มุมลึกเฉียงให้เห็นชัดไม่บังกัน
          if (item.row === 'back') {
            yNorm = -0.32;
            scale = 0.93;
            zIndex = 4;
            depthClass = 'depth-upper';
          } else if (item.row === 'front') {
            yNorm = 0.26;
            scale = 1.02;
            zIndex = 6;
            depthClass = 'depth-lower';
          } else {
            yNorm = -0.02;
            scale = 0.97;
            zIndex = 5;
            depthClass = 'depth-middle';
          }
        } else {
          // ตัวเดี่ยวในแถวที่มีแถวอื่นยืนคู่ (เช่น 2F+1B / 1F+2B) หรือบอสเดี่ยว -> ยืนกึ่งกลางความลึกเป็นทรงสามเหลี่ยมสมดุล
          yNorm = 0;
          scale = item.row === 'back' ? 0.96 : 1.0;
          zIndex = 5;
          depthClass = 'depth-middle';
        }
      } else if (countInRow === 2) {
        // ยืน 2 ตัวในแถวเดียวกัน (เช่น หน้า 2 ตัว): เลนบน (ลึก) เยื้องเข้ากลาง (+7%), เลนล่าง (ใกล้กล้อง) บานออก (-6%)
        if (idxInRow === 0) {
          xPct = baseX + 7 * inwardDir;
          yNorm = -0.85;
          scale = 0.91;
          zIndex = 4;
          depthClass = 'depth-upper';
        } else {
          xPct = baseX - 6 * inwardDir;
          yNorm = 0.78;
          scale = 1.03;
          zIndex = 7;
          depthClass = 'depth-lower';
        }
      } else {
        // ยืน 3 ตัวในแถวเดียวกัน (เช่น 3v3 หน้า 3 ตัว): เลนบน (ลึกสุด) เยื้องเข้ากลางมากสุด (+10%), กลาง (0%), ล่าง (-9%)
        if (idxInRow === 0) {
          xPct = baseX + 10 * inwardDir;
          yNorm = -1.12;
          scale = 0.85;
          zIndex = 3;
          depthClass = 'depth-upper';
        } else if (idxInRow === 1) {
          xPct = baseX;
          yNorm = -0.08;
          scale = 0.94;
          zIndex = 5;
          depthClass = 'depth-middle';
        } else {
          xPct = baseX - 9 * inwardDir;
          yNorm = 0.96;
          scale = 1.03;
          zIndex = 7;
          depthClass = 'depth-lower';
        }
      }

      return { ...item, xPct, yNorm, scale, zIndex, depthClass, countInRow, idxInRow };
    });

    // เรียงลำดับ DOM จากไกลกล้องไปใกล้กล้อง (zIndex น้อย -> มาก)
    positioned.sort((a, b) => (a.zIndex !== b.zIndex ? a.zIndex - b.zIndex : a.origIdx - b.origIdx));

    return `
      <div class="tactical-grid-board is-perspective-stage side-${side === 'A' ? 'player' : 'enemy'}">
        ${positioned
          .map(item => {
            const { fighter, row, lane, origIdx, xPct, yNorm, scale, zIndex, depthClass } = item;
            const isActiveTurn = activeId ? fighter.id === activeId : Boolean(fighter.isActive);
            const posStyle = `--form-x: ${xPct.toFixed(1)}%; --form-y-norm: ${yNorm.toFixed(2)}; --form-scale: ${scale.toFixed(2)}; --form-z: ${zIndex};`;
            return `
              <div
                class="tactical-grid-cell occupied-cell formation-slot slot-${origIdx} ${depthClass} row-${row} lane-${lane}"
                style="${posStyle}"
                data-row="${row}"
                data-lane="${lane}"
                data-slot="${origIdx}"
              >
                ${renderArenaUnitHtml(fighter, {
                  isActiveTurn,
                  isCompact: false,
                  isBossRushTitan: isBossRush && side === 'B',
                  gridRow: row,
                  slotIndex: origIdx,
                })}
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  };

  const is3v3Formation = party.length >= 3 || enemies.length >= 3;
  const is4v4Formation = party.length >= 4 || enemies.length >= 4;
  const playerBoardHtml = renderSquadFormation(party, 'A');
  const enemyBoardHtml = renderSquadFormation(enemies, 'B');

  return `
    <div class="arena-2v2-grid-layout${is3v3Formation ? ' is-3v3-formation' : ''}${is4v4Formation ? ' is-4v4-formation' : ''}">
      <!-- Player Formation (Left) -->
      <div class="arena-grid-squad-box side-player">
        ${playerBoardHtml}
      </div>

      <!-- Enemy Formation (Right) -->
      <div class="arena-grid-squad-box side-enemy">
        ${enemyBoardHtml}
      </div>
    </div>
  `;
}

/**
 * เรนเดอร์ Area 3: Battle Arena สนามต่อสู้หลักตรงกลาง (Center Main Stage)
 */
export function renderBattleArenaHtml(
  config: BattleArenaConfig,
  state: BattleViewState
): string {
  const { mode, party, enemies, winner, activeFighterId, announcementText, showBackup } = config;

  let fieldContentHtml = '';
  if (mode === '2v2_grid') {
    fieldContentHtml = render2v2GridArenaHtml(party, enemies, activeFighterId, state, Boolean(config.isBossRush));
  } else {
    fieldContentHtml = render1v1ArenaHtml(party, enemies, activeFighterId, state, showBackup ?? false);
  }

  const bossRushBannerHtml = config.isBossRush
    ? `
      <div class="boss-rush-live-banner" id="boss-rush-live-banner">
        <span>🔥 <strong>BOSS RUSH</strong> • บอส: ${enemies[0]?.name || '-'}</span>
        <span>⚔️ รอบ: <strong id="br-live-round">${config.roundOrTurn ?? 0}/${config.maxRoundsOrTurns ?? 10}</strong> (Phase <strong id="br-live-phase">${config.bossRushPhase ?? 1}</strong>)</span>
        <span>💥 ดาเมจสะสม: <strong id="br-live-dmg">${Math.round(config.bossRushTotalDamage ?? 0).toLocaleString()}</strong></span>
      </div>
    `
    : '';

  const announcementHtml = winner
    ? `
      <div class="arena-winner-banner is-compact-pill ${
        winner === 'A' ? 'winner-player' : winner === 'B' ? 'winner-enemy' : 'winner-draw'
      }">
        ${
          winner === 'A'
            ? '🏆 ชัยชนะ! (VICTORY)'
            : winner === 'B'
            ? '💀 พ่ายแพ้ (DEFEAT)'
            : '🤝 เสมอ (DRAW)'
        }
      </div>
    `
    : announcementText
    ? `<div class="arena-announcement-pill">${announcementText}</div>`
    : '';

  const chapter = resolveArenaChapter(config, state);
  const bgUrl = getArenaBackgroundUrl(chapter, config.dungeonId);
  const { teamAResonance, teamBResonance } = config;
  const resonanceHudHtml =
    mode === '2v2_grid' && (teamAResonance || teamBResonance)
      ? `
        <div class="arena-resonance-hud">
          ${teamAResonance ? `<div class="arena-res-pill side-a ${teamAResonance.mode === 'same_tribe' ? 'is-same' : 'is-mixed'}" title="${teamAResonance.description}">${teamAResonance.icon} <strong>ทีมเรา:</strong> ${teamAResonance.title} (${teamAResonance.description})</div>` : '<span></span>'}
          ${teamBResonance ? `<div class="arena-res-pill side-b ${teamBResonance.mode === 'same_tribe' ? 'is-same' : 'is-mixed'}" title="${teamBResonance.description}">${teamBResonance.icon} <strong>ศัตรู:</strong> ${teamBResonance.title}</div>` : '<span></span>'}
        </div>
      `
      : '';

  const sceneryClass = config.dungeonId
    ? `is-dungeon-bg dungeon-${config.dungeonId}`
    : `chapter-${chapter}`;

  return `
    <main class="battle-arena-stage${config.isBossRush ? ' is-boss-rush-stage' : ''}" data-mode="${mode}" data-chapter="${chapter}"${config.dungeonId ? ` data-dungeon="${config.dungeonId}"` : ''} id="arena-stage">
      <div class="arena-background-scenery ${sceneryClass}" data-bg="${bgUrl}" style="--arena-bg-url: url('${bgUrl}');"></div>
      <canvas id="arena-combat-canvas" class="arena-combat-canvas"></canvas>
      <div class="arena-floating-layer" id="arena-floating-layer"></div>
      <div class="arena-wand-fx-layer" id="arena-wand-fx-layer" aria-hidden="true"></div>

      ${resonanceHudHtml}
      ${bossRushBannerHtml}

      <!-- Banner announcement area -->
      <div class="arena-announcement-banner" id="banner-area">
        ${announcementHtml}
      </div>

      <!-- Main Stage Field -->
      <div class="arena-field-grid" id="arena-field-grid">
        ${fieldContentHtml}
      </div>
    </main>
  `;
}

/**
 * สร้าง HTML สำหรับ Floating Combat Text (ดาเมจ, คริติคอล, ฮีล, หลบ, บล็อก)
 */
export function createFloatingTextHtml(
  text: string,
  type: 'damage' | 'crit' | 'heal' | 'miss' | 'block' | 'buff',
  side: CombatSide
): string {
  return `<div class="floating-combat-text float-${type} side-${side}">${text}</div>`;
}

const WAND_FX_NOTES: ReadonlyArray<{
  symbol: string;
  leftPct: number;
  delaySec: number;
  durationSec: number;
  sizePx: number;
  driftPx: number;
}> = [
  { symbol: '♪', leftPct: 6, delaySec: 0.0, durationSec: 3.6, sizePx: 22, driftPx: 18 },
  { symbol: '♫', leftPct: 14, delaySec: 1.1, durationSec: 4.1, sizePx: 26, driftPx: -20 },
  { symbol: '♬', leftPct: 22, delaySec: 0.5, durationSec: 3.8, sizePx: 20, driftPx: 15 },
  { symbol: '♩', leftPct: 31, delaySec: 2.0, durationSec: 4.3, sizePx: 19, driftPx: -14 },
  { symbol: '♪', leftPct: 40, delaySec: 1.4, durationSec: 3.9, sizePx: 21, driftPx: 22 },
  { symbol: '♫', leftPct: 50, delaySec: 0.3, durationSec: 4.2, sizePx: 24, driftPx: -18 },
  { symbol: '♬', leftPct: 60, delaySec: 1.8, durationSec: 3.7, sizePx: 22, driftPx: 16 },
  { symbol: '♪', leftPct: 69, delaySec: 0.9, durationSec: 4.0, sizePx: 25, driftPx: -22 },
  { symbol: '♩', leftPct: 78, delaySec: 2.3, durationSec: 3.8, sizePx: 20, driftPx: 14 },
  { symbol: '♫', leftPct: 86, delaySec: 0.6, durationSec: 4.4, sizePx: 26, driftPx: -16 },
  { symbol: '♬', leftPct: 93, delaySec: 1.6, durationSec: 3.5, sizePx: 23, driftPx: -20 },
  { symbol: '✨', leftPct: 18, delaySec: 2.5, durationSec: 3.4, sizePx: 16, driftPx: 12 },
  { symbol: '✨', leftPct: 82, delaySec: 1.3, durationSec: 3.6, sizePx: 16, driftPx: -12 },
  { symbol: '♪', leftPct: 45, delaySec: 2.8, durationSec: 4.1, sizePx: 19, driftPx: 18 },
];

/**
 * ซิงก์เอฟเฟคตัวโน้ตล่องลอย & ป้ายบทเพลงไม้กายสิทธิ์บนหน้าสังเวียนต่อสู้ (#arena-wand-fx-layer)
 * แสดงอัตโนมัติระหว่างที่ activeTurnsLeft > 0 และค่อยๆ จางหายเมื่อหมดเทิร์นหรือจบไฟต์
 */
export function syncArenaWandVisualEffect(wandState: ActiveWandBattleState | null | undefined): void {
  const layer = document.getElementById('arena-wand-fx-layer');
  if (!layer) return;

  if (!wandState || wandState.activeTurnsLeft <= 0) {
    if (layer.classList.contains('is-active')) {
      layer.classList.remove('is-active', 'is-prism');
      layer.removeAttribute('data-wand-id');
    }
    return;
  }

  const def = getWandDef(wandState.wandId);
  if (!def) {
    layer.classList.remove('is-active', 'is-prism');
    return;
  }

  const prevWandId = layer.getAttribute('data-wand-id');
  layer.style.setProperty('--wand-fx-color', def.accentColor);
  layer.classList.toggle('is-prism', def.id === 'elemental_prism');

  if (prevWandId !== def.id || !layer.querySelector('.wand-fx-notes-field')) {
    layer.setAttribute('data-wand-id', def.id);
    const notesHtml = WAND_FX_NOTES.map(
      (n) =>
        `<span class="wand-fx-note" style="left:${n.leftPct}%;font-size:${n.sizePx}px;animation-delay:${n.delaySec}s;animation-duration:${n.durationSec}s;--note-drift:${n.driftPx}px;">${n.symbol}</span>`
    ).join('');

    layer.innerHTML = `
      <div class="wand-fx-aura-border"></div>
      <div class="wand-fx-notes-field">${notesHtml}</div>
      <div class="wand-fx-active-pill">
        ${renderWandIconHtml(def.id, 'wand-fx-pill-img')}
        <span class="wand-fx-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="wand-fx-pill-name">${def.commandName}</span>
        <span class="wand-fx-pill-turns" id="wand-fx-pill-turns">เหลือ ${wandState.activeTurnsLeft} เทิร์น</span>
      </div>
    `;
  } else {
    const turnsEl = layer.querySelector<HTMLElement>('#wand-fx-pill-turns');
    if (turnsEl) {
      turnsEl.textContent = `เหลือ ${wandState.activeTurnsLeft} เทิร์น`;
    }
  }

  layer.classList.add('is-active');
}

export interface BattleArenaHandlers {
  onTargetEnemy?: (enemyId: string) => void;
  onSelectPartyFighter?: (fighterId: string) => void;
}

/**
 * ผูก Event Listeners สำหรับ Area 3: Battle Arena
 */
export function bindBattleArenaEvents(
  container: HTMLElement,
  handlers: BattleArenaHandlers = {}
): void {
  container.querySelectorAll<HTMLElement>('.arena-unit-box').forEach(box => {
    box.addEventListener('click', () => {
      const fid = box.dataset.fighterId;
      const side = box.dataset.side as CombatSide;
      if (!fid || !side) return;

      if (side === 'B') {
        // ตัดระบบเล็งเป้าศัตรูออกตามคำสั่ง Game Director (1v1 ชนกันโดยตรง / 2v2 คำนวณระยะอัตโนมัติ)
        handlers.onTargetEnemy?.(fid);
        return;
      } else {
        // เลือกดูตัวละครฝ่ายเรา
        setBattlePartyMember(fid);
        container
          .querySelectorAll('.arena-unit-box.side-player')
          .forEach(b => b.classList.remove('selected-party'));
        box.classList.add('selected-party');
        handlers.onSelectPartyFighter?.(fid);
      }
    });
  });
}

// ==========================================
// Area 4: Target Information Panel & Matchup
// ==========================================

/**
 * คำนวณและสร้างป้ายแสดงการได้เปรียบ/เสียเปรียบของธาตุ (Elemental Matchup Indicator)
 */
export function getMatchupBadgeHtml(attElem?: string, defElem?: string): string {
  if (!attElem || !defElem) return '';
  const mult = getElementMultiplier(attElem as ElementId, defElem as ElementId, 'A', 'actual');
  const defEl = ELEMENT_MAP.get(defElem);
  const defName = defEl ? `${defEl.icon} ${defEl.name}` : defElem;
  const attEl = ELEMENT_MAP.get(attElem);
  const attName = attEl ? `${attEl.icon} ${attEl.name}` : attElem;

  if (mult > 1) {
    return `<span class="matchup-pill matchup-advantage" title="${attName} ได้เปรียบธาตุ ${defName} โบนัสดาเมจ x${mult}">🟢 ได้เปรียบธาตุ (+30% ดาเมจ)</span>`;
  }
  if (mult < 1) {
    return `<span class="matchup-pill matchup-disadvantage" title="${attName} เสียเปรียบธาตุ ${defName} ดาเมจลดลง x${mult}">🔴 เสียเปรียบธาตุ (-15% ดาเมจ)</span>`;
  }
  return `<span class="matchup-pill matchup-neutral" title="${attName} กับ ${defName} สมดุลธาตุ ดาเมจปกติ x1.0">⚪ สมดุล (1.0x)</span>`;
}

/**
 * เรนเดอร์ Area 4: Target Information Panel แผงข้อมูลของเป้าหมายที่ถูกเลือก
 */
export function renderTargetInfoPanelHtml(
  target: BattleFighterViewData | null,
  attacker: BattleFighterViewData | null,
  state: BattleViewState
): string {
  let contentHtml = '';

  if (!target) {
    contentHtml = `
      <div class="target-empty-prompt">
        <span class="target-empty-icon">🎯</span>
        <span class="target-empty-lead">ยังไม่ได้เลือกเป้าหมาย</span>
        <span class="target-empty-hint">คลิกที่ศัตรูในสนามรบ หรือบนแถบคิวเทิร์น เพื่อโฟกัสและดูข้อมูล</span>
      </div>
    `;
  } else {
    const avatar = getFighterAvatarEmoji(target.id, target.element);
    const el = ELEMENT_MAP.get(target.element);
    const elemIcon = el?.icon || '✨';
    const elemName = el?.name || target.element;
    const elemColor = el?.color || '#ffd54f';
    const roleIcon = getRoleIcon(target.role);
    const sizeInfo = getSizeInfo(target.size);

    const hpPct = Math.max(
      0,
      Math.min(100, Math.round((target.hp / Math.max(1, target.maxHp)) * 100))
    );
    const shieldPct = Math.max(
      0,
      Math.min(100, Math.round((target.shield / Math.max(1, target.maxHp)) * 100))
    );
    const spPct = Math.max(
      0,
      Math.min(100, Math.round((target.sp / Math.max(1, target.maxSp)) * 100))
    );
    const hpColor = hpPct > 50 ? '#66bb6a' : hpPct > 20 ? '#ffa726' : '#ef5350';

    const matchupHtml = attacker ? getMatchupBadgeHtml(attacker.element, target.element) : '';
    const effectsHtml = renderStatusEffectsListHtml(target.effects);
    const starsDisplay = '⭐'.repeat(Math.max(1, Math.min(5, target.stars)));

    let statePill = '';
    if (target.isKo) {
      statePill = '<span class="fighter-status-pill pill-ko">💀 สลบ</span>';
    } else if (target.isBackup) {
      statePill = '<span class="fighter-status-pill pill-backup">🔄 สำรอง</span>';
    } else {
      statePill = '<span class="fighter-status-pill pill-active">🟢 ในสนาม</span>';
    }

    const targetSpriteSet = getPetSpriteSet(target.id);
    contentHtml = `
      <div class="target-card-body">
        <!-- Target Header: Avatar, Name, Rarity, Role -->
        <div class="target-header-row">
          <div class="target-avatar-frame ${targetSpriteSet ? 'has-pixel-sprite' : ''}" style="border-color: ${elemColor};">
            ${targetSpriteSet ? `<img src="${targetSpriteSet.idle}" class="target-avatar-sprite-img" alt="${target.name}" />` : ''}
            <span class="target-avatar-emoji" style="${targetSpriteSet ? 'display: none;' : ''}">${avatar}</span>
            <span class="target-elem-badge" style="background-color: ${elemColor};" title="ธาตุ${elemName}">${elemIcon}</span>
            ${target.isKo ? '<span class="target-ko-overlay">💀</span>' : ''}
          </div>
          <div class="target-meta-col">
            <div class="target-name-line">
              <span class="member-rarity-tag rarity-${target.rarity.toLowerCase()}">[${target.rarity}]</span>
              <strong class="target-name">${target.name}</strong>
              ${statePill}
            </div>
            <div class="target-role-line">
              <span class="target-role-tag">${roleIcon} ${target.role}</span>
              <span class="target-size-tag size-${(target.size || 'M').toLowerCase()}" title="${sizeInfo.description}">${sizeInfo.icon} ${sizeInfo.label}</span>
              ${getTribeInfo(target.tribe).badgeHtml}
              <span class="target-lvl-tag">Lv.${target.level}</span>
              <span class="target-stars-tag">${starsDisplay}</span>
            </div>
          </div>
        </div>

        <!-- Matchup Indicator against active party attacker -->
        ${matchupHtml ? `<div class="target-matchup-row">${matchupHtml}</div>` : ''}

        <!-- Target Bars: HP, SP -->
        <div class="target-bars-col">
          <!-- HP Bar -->
          <div class="bar-group hp-group">
            <div class="bar-label-row">
              <span class="bar-name">❤️ HP</span>
              <span class="bar-nums">
                <strong>${clampDisplayHp(target.hp)}</strong> / ${clampDisplayHp(target.maxHp)}
                <span class="shield-num" style="${target.shield > 0 ? '' : 'display: none;'}">+🛡️${Math.round(target.shield)}</span>
                <span class="pct-num">(${hpPct}%)</span>
              </span>
            </div>
            <div class="bar-track hp-track">
              <div class="bar-fill hp-ghost-fill" style="width: ${hpPct}%;"></div>
              <div class="bar-fill hp-fill" style="width: ${hpPct}%; background-color: ${hpColor};"></div>
              <div class="bar-fill shield-fill" style="width: ${shieldPct}%; ${target.shield > 0 ? '' : 'display: none;'}"></div>
            </div>
          </div>

          <!-- SP Bar -->
          <div class="bar-group sp-group">
            <div class="bar-label-row">
              <span class="bar-name">💙 SP</span>
              <span class="bar-nums"><strong>${Math.round(target.sp)}</strong> / ${Math.round(target.maxSp)}</span>
            </div>
            <div class="bar-track sp-track">
              <div class="bar-fill sp-fill" style="width: ${spPct}%;"></div>
            </div>
          </div>
        </div>

        <!-- Target Signature & Ability Info -->
        <div class="target-skills-preview">
          ${
            target.signatureName
              ? `
            <div class="target-skill-row">
              <span class="skill-label">🔥 ไม้ตาย:</span>
              <strong class="skill-name">${target.signatureName}</strong>
            </div>
          `
              : ''
          }
          ${
            target.abilityName
              ? `
            <div class="target-skill-row">
              <span class="skill-label">✨ พรสวรรค์:</span>
              <span class="skill-desc">${target.abilityName}</span>
            </div>
          `
              : ''
          }
        </div>

        <!-- Target Status Effects -->
        <div class="target-effects-wrap">
          <span class="effects-title">สถานะที่ติดอยู่:</span>
          ${effectsHtml}
        </div>

        <!-- Action row -->
        <div class="target-actions-row">
          <button type="button" class="btn-clear-target" id="btn-clear-target">
            ✕ ปลดเป้าหมาย
          </button>
        </div>
      </div>
    `;
  }

  return `
    <div class="target-info-panel-box${state.isTargetPanelCollapsed ? ' collapsed' : ''}" id="target-info-panel-box">
      <div class="panel-header-row">
        <div class="panel-title-wrap">
          <span class="panel-icon">🎯</span>
          <h3 class="panel-title">ข้อมูลเป้าหมาย</h3>
        </div>
        <button type="button" class="btn-panel-toggle" id="btn-toggle-target-panel" title="พับ/ขยายแผงเป้าหมาย">
          ${state.isTargetPanelCollapsed ? '◀' : '▶'}
        </button>
      </div>
      <div class="target-details-container" id="target-details-container">
        ${contentHtml}
      </div>
    </div>
  `;
}

// ==========================================
// Area 5 (Part A): Combat Log
// ==========================================

/**
 * จำแนกสีของข้อความ Combat Log ตามคำสั่ง Game Director:
 * - สีฟ้า (log-side-player): แอคชั่นฝ่ายเรา
 * - สีส้ม (log-side-enemy): แอคชั่นฝ่ายศัตรู
 * - สีทอง (log-side-player-sig): การออกท่าไม้ตายฝ่ายเรา
 * - สีม่วงอ่อน (log-side-enemy-sig): การออกท่าไม้ตายฝ่ายศัตรู
 * - สีเงิน (log-side-neutral): ข้อความทั่วไปของระบบ/เริ่มเทิร์น
 */
export function classifyCombatLogRow(log: any): {
  colorClass: string;
  actorSide: 'A' | 'B' | 'none';
  isSig: boolean;
} {
  const msg = typeof log === 'string' ? log : log.message || '';
  const actionType = typeof log === 'object' && log ? log.actionType : '';
  const rawSide = typeof log === 'object' && log ? log.actorSide : '';

  const isSig = actionType === 'signature' || msg.includes('ไม้ตาย') || msg.includes('Signature');

  let actorSide: 'A' | 'B' | 'none' = 'none';

  if (rawSide === 'A' || rawSide === 'B') {
    actorSide = rawSide;
  } else {
    // ตรวจสอบชื่อผู้กระทำจากข้อความ [เทิร์น 1] <ActorName> ...
    const match = msg.match(/(?:\[(?:เทิร์น|รอบที่)\s*\d+\]\s*)?([^:]+?)(?:\s+ใช้|\s+โจมตี|\s+ปลดปล่อย|:|$)/);
    const actorCandidate = match ? match[1].trim().replace(/^ต้นเทิร์นของ\s*/, '') : '';

    if (actorCandidate && HERO_NAMES.has(actorCandidate)) {
      actorSide = 'A';
    } else if (actorCandidate && ENEMY_NAMES.has(actorCandidate)) {
      actorSide = 'B';
    } else {
      let foundA = false;
      let foundB = false;
      for (const h of HERO_NAMES) {
        if (msg.includes(h)) {
          foundA = true;
          break;
        }
      }
      for (const e of ENEMY_NAMES) {
        if (msg.includes(e)) {
          foundB = true;
          break;
        }
      }
      if (foundA && !foundB) {
        actorSide = 'A';
      } else if (foundB && !foundA) {
        actorSide = 'B';
      } else if (msg.includes('ฝ่ายเรา') || msg.includes('ทีมผู้เล่น')) {
        actorSide = 'A';
      } else if (msg.includes('ฝ่ายศัตรู') || msg.includes('ทีมศัตรู')) {
        actorSide = 'B';
      }
    }
  }

  let colorClass = 'log-side-neutral';
  if (actorSide === 'A') {
    colorClass = isSig ? 'log-side-player-sig' : 'log-side-player';
  } else if (actorSide === 'B') {
    colorClass = isSig ? 'log-side-enemy-sig' : 'log-side-enemy';
  }

  return { colorClass, actorSide, isSig };
}

/**
 * เรนเดอร์ Area 5 (Part A): Combat Log บันทึกประวัติการต่อสู้
 * ปรับปรุงตามคำสั่ง Game Director:
 * 1. ปิดแท็บรางวัล (loot) ออก
 * 2. ย้ายข้อความจากแท็บระบบ (system) มารวมในช่องต่อสู้ และปิดแท็บระบบออก เหลือแท็บต่อสู้อย่างเดียว
 * 3. แยกสีข้อความ log:
 *    - สีฟ้า: แอคชั่นฝ่ายเรา (log-side-player)
 *    - สีส้ม: แอคชั่นฝ่ายศัตรู (log-side-enemy)
 *    - สีทอง: การออกท่าไม้ตายฝ่ายเรา (log-side-player-sig)
 *    - สีม่วงอ่อน: การออกท่าไม้ตายฝ่ายศัตรู (log-side-enemy-sig)
 */
export function renderCombatLogPanelHtml(
  logs: any[],
  state: BattleViewState
): string {
  // รวมข้อความระบบและการต่อสู้เข้าด้วยกันทั้งหมด (ไม่รวมรางวัลที่ปิดการใช้งาน)
  const displayLogs = (logs || []).filter(log => {
    const cat = classifyTurnEvent(log);
    return cat !== 'loot';
  });

  const logsRowsHtml = displayLogs
    .map((log, idx) => {
      const msg = typeof log === 'string' ? log : log.message || '';
      const turnNum = log.turnOrRound || log.turn || idx + 1;
      const { colorClass, isSig } = classifyCombatLogRow(log);
      const isCrit = log.isCrit || msg.includes('CRIT') || msg.includes('คริติคอล');
      const isMiss = log.isMiss || msg.includes('MISS') || msg.includes('หลบหลีก');

      let rowClass = `combat-log-row ${colorClass}`;
      if (isCrit) rowClass += ' log-crit';
      if (isMiss) rowClass += ' log-miss';
      if (isSig) rowClass += ' log-sig';

      return `
      <div class="${rowClass}">
        <span class="log-turn-badge">[T${turnNum}]</span>
        <span class="log-msg-text">${msg}</span>
      </div>
    `;
    })
    .join('');

  return `
    <div class="combat-log-panel-box${state.isLogPanelCollapsed ? ' collapsed' : ''}" id="combat-log-panel-box">
      <div class="log-panel-header">
        <div class="log-tabs-list">
          <button type="button" class="btn-log-tab active" data-tab="battle">⚔️ ต่อสู้ (${displayLogs.length})</button>
        </div>
        <div class="log-header-actions">
          <button type="button" class="btn-clear-log" id="btn-clear-log" title="ล้างข้อความ">🗑️</button>
          <button type="button" class="btn-panel-toggle" id="btn-toggle-log-panel" title="พับ/ขยายแผงบันทึก">
            ${state.isLogPanelCollapsed ? '◀' : '▶'}
          </button>
        </div>
      </div>
      <div class="log-scroll-view" id="log-scroll-view">
        ${logsRowsHtml || '<div class="log-empty-notice">ไม่มีประวัติการต่อสู้</div>'}
      </div>
    </div>
  `;
}

export interface TargetAndLogHandlers {
  onToggleTargetPanel?: (isCollapsed: boolean) => void;
  onToggleLogPanel?: (isCollapsed: boolean) => void;
  onClearTarget?: () => void;
  onSwitchLogTab?: (tab: LogTabType) => void;
  onClearLogs?: () => void;
}

/**
 * ผูก Event Listeners สำหรับ Area 4: Target Info Panel และ Area 5A: Combat Log
 */
export function bindTargetAndLogEvents(
  container: HTMLElement,
  handlers: TargetAndLogHandlers = {}
): void {
  // ปุ่มพับ/ขยายแผงเป้าหมาย
  const toggleTargetBtn = container.querySelector('#btn-toggle-target-panel');
  toggleTargetBtn?.addEventListener('click', e => {
    e.stopPropagation();
    toggleTargetPanelCollapse();
    const panel = container.querySelector('#target-info-panel-box');
    panel?.classList.toggle('collapsed', battleViewState.isTargetPanelCollapsed);
    const sidePanel = container.querySelector('#battle-side-panel');
    sidePanel?.classList.toggle('collapsed', battleViewState.isTargetPanelCollapsed);
    if (toggleTargetBtn) {
      toggleTargetBtn.textContent = battleViewState.isTargetPanelCollapsed ? '◀' : '▶';
    }
    handlers.onToggleTargetPanel?.(battleViewState.isTargetPanelCollapsed);
  });

  // ปุ่มปลดเป้าหมาย
  container.querySelector('#btn-clear-target')?.addEventListener('click', e => {
    e.stopPropagation();
    setBattleTarget(null);
    handlers.onClearTarget?.();
  });

  // สลับแท็บ Combat Log
  container.querySelectorAll<HTMLButtonElement>('.btn-log-tab').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const tab = btn.dataset.tab as LogTabType;
      if (tab === 'battle' || tab === 'system' || tab === 'loot') {
        setBattleLogTab(tab);
        container.querySelectorAll('.btn-log-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        handlers.onSwitchLogTab?.(tab);
      }
    });
  });

  // ปุ่มล้างข้อความ
  container.querySelector('#btn-clear-log')?.addEventListener('click', e => {
    e.stopPropagation();
    handlers.onClearLogs?.();
  });

  // ปุ่มพับ/ขยายแผง Log
  const toggleLogBtn = container.querySelector('#btn-toggle-log-panel');
  toggleLogBtn?.addEventListener('click', e => {
    e.stopPropagation();
    toggleLogPanelCollapse();
    const logBox = container.querySelector('#combat-log-panel-box');
    logBox?.classList.toggle('collapsed', battleViewState.isLogPanelCollapsed);
    if (toggleLogBtn) {
      toggleLogBtn.textContent = battleViewState.isLogPanelCollapsed ? '◀' : '▶';
    }
    handlers.onToggleLogPanel?.(battleViewState.isLogPanelCollapsed);
  });
}

// ==========================================
// Area 5 (Part B): Bottom Skill Hotbar & Battle Controls
// ==========================================

export interface SkillInfoDetail {
  id: string;
  name: string;
  element: string;
  tier: string;
  spCost: number;
  description: string;
  baseChance?: number;
  damageMult?: number;
}

/**
 * ดึงข้อมูลสกิลพร้อมคำนวณค่า SP Cost
 */
export function getSkillInfo(skillId: string): SkillInfoDetail | null {
  if (!skillId) return null;
  const sk = SKILL_MAP.get(skillId) as any;
  if (!sk) return null;

  const spCostsMap = skillsData.statusRules?.spCosts as Record<string, number> | undefined;
  const spCost = sk.spCost ?? spCostsMap?.[sk.tier] ?? 20;

  return {
    id: sk.id,
    name: sk.name,
    element: sk.element || 'neutral',
    tier: sk.tier || 'S',
    spCost,
    description: sk.description || '',
    baseChance: sk.baseChance,
    damageMult: sk.damageMult,
  };
}

/**
 * เรนเดอร์ช่องสกิลเดี่ยวใน Hotbar 4 ช่อง
 */
export function renderSkillSlotHtml(
  skillId: string,
  slotIndex: number,
  activeHero: BattleFighterViewData | null
): string {
  const sk = getSkillInfo(skillId);

  if (!sk) {
    return `
      <div class="skill-hotbar-slot is-empty" data-slot-index="${slotIndex}">
        <div class="slot-empty-content">
          <span class="slot-empty-icon">⚪</span>
          <span class="slot-empty-label">ช่องว่าง</span>
        </div>
      </div>
    `;
  }

  const el = ELEMENT_MAP.get(sk.element);
  const elemIcon = el?.icon || '✨';
  const elemName = el?.name || sk.element;
  const elemColor = el?.color || '#ffd54f';
  const currentSp = activeHero?.sp ?? 0;
  const isUsable = currentSp >= sk.spCost && !activeHero?.isKo;
  const chancePct = Math.round((sk.baseChance ?? 0) * 100);
  const rateLabel = chancePct > 0 ? `🎲 ${chancePct}%` : '⚡ Auto';

  return `
    <div 
      class="skill-hotbar-slot tier-${sk.tier.toLowerCase()} ${isUsable ? 'is-usable' : 'insufficient-sp'} is-auto-proc"
      data-skill-id="${sk.id}"
      data-slot-index="${slotIndex}"
      title="${sk.name} [Tier ${sk.tier}] (ธาตุ${elemName})\nออกสกิลอัตโนมัติ: โอกาส ${chancePct > 0 ? `${chancePct}%` : 'ตามเงื่อนไข'} เมื่อ SP พอ\nค่าร่าย: ${sk.spCost} SP (ปัจจุบันมี ${Math.round(currentSp)} SP)\n${sk.description}"
    >
      <span class="slot-rate-badge" title="โอกาสออกสกิลอัตโนมัติ">${rateLabel}</span>
      <div class="slot-icon-box" style="border-color: ${elemColor};">
        <span class="slot-elem-icon">${elemIcon}</span>
      </div>
      <div class="slot-info-col">
        <div class="slot-name-row">
          <span class="slot-tier-tag tier-${sk.tier.toLowerCase()}">${sk.tier}</span>
          <strong class="slot-name">${sk.name}</strong>
        </div>
        <div class="slot-cost-row">
          <span class="slot-sp-cost ${isUsable ? '' : 'lacking'}">💙 ${sk.spCost} SP</span>
          ${isUsable ? '<span class="slot-ready-pill">พร้อม</span>' : '<span class="slot-lacking-pill">SP ไม่พอ</span>'}
        </div>
      </div>
    </div>
  `;
}

/**
 * เรนเดอร์ Skill Hotbar รวม 4 ช่องของฮีโร่
 */
export function renderSkillHotbarHtml(
  activeHero: BattleFighterViewData | null,
  options: { isPrimary?: boolean; compact?: boolean } = {}
): string {
  const isPrimary = options.isPrimary ?? true;
  const compact = options.compact ?? false;
  const slots = activeHero?.skillSlots || [];
  const slotIndices = [0, 1, 2, 3];
  const slotsHtml = slotIndices
    .map(idx => renderSkillSlotHtml(slots[idx] || '', idx, activeHero))
    .join('');
  const gridId = isPrimary ? 'skill-hotbar-grid' : `skill-hotbar-grid-${activeHero?.id || 'sub'}`;

  return `
    <div class="skill-hotbar-grid${compact ? ' is-compact' : ''}" id="${gridId}">
      ${slotsHtml}
    </div>
  `;
}

/**
 * เรนเดอร์ปุ่มปลดปล่อยท่าไม้ตาย Signature Cast Button พร้อมเกจพลังงานสะสม
 */
export function renderSignatureCastButtonHtml(
  activeHero: BattleFighterViewData | null,
  options: { isPrimary?: boolean; compact?: boolean; canCastNow?: boolean } = {}
): string {
  const isPrimary = options.isPrimary ?? true;
  const compact = options.compact ?? false;
  const sigName = activeHero?.signatureName || 'ท่าไม้ตายประจำตัว';
  const gauge = activeHero?.gauge ?? 0;
  const maxGauge = activeHero?.maxGauge ?? 100;
  const gaugePct = Math.min(100, Math.round((gauge / Math.max(1, maxGauge)) * 100));
  const isKo = activeHero?.isKo ?? false;
  const isGaugeFull = gauge >= 100 && !isKo;
  const isReady = isGaugeFull && (options.canCastNow ?? true);
  const btnId = isPrimary ? 'btn-manual-sig-cast' : `btn-manual-sig-cast-${activeHero?.id || 'sub'}`;

  const headerLeadText = isReady ? '✦ พร้อมปลดปล่อย ✦' : isGaugeFull ? 'รอถึงเทิร์น' : 'ท่าไม้ตาย';
  const actionHintText = isReady
    ? '⚡ คลิกเพื่อปลดปล่อยทันที! ⚡'
    : isGaugeFull
    ? '⏳ เต็ม 100% (รอถึงเทิร์น)'
    : `เกจสะสม ${gaugePct}%`;

  const orbPctText = isReady ? 'พร้อม!' : isGaugeFull ? '100%' : `${gaugePct}%`;
  const heroShortName = activeHero?.name || '';

  return `
    <button 
      type="button" 
      class="btn-signature-cast-box ${isReady ? 'is-ready' : 'charging'} ${isGaugeFull ? 'is-gauge-full' : ''} ${isKo ? 'is-ko' : ''} ${compact ? 'is-compact' : ''}" 
      id="${btnId}"
      data-hero-id="${activeHero?.id || ''}"
      data-hero-name="${heroShortName}"
      style="--sig-gauge-pct: ${gaugePct}%;"
      ${!isReady || isKo ? 'disabled' : ''}
      title="${isReady ? `คลิกเพื่อปลดปล่อย ${sigName}!` : isGaugeFull ? `${sigName}: เต็ม 100% รอถึงเทิร์นของคุณ` : `เกจพลังงานท่าไม้ตาย: ${gauge}/${maxGauge} (${gaugePct}%) — ยังไม่พร้อมใช้งาน`}"
    >
      <!-- Raging Flame Animated Backdrop -->
      <div class="sig-fire-backdrop"></div>
      <div class="sig-flame-tongues"></div>
      <div class="sig-sparks-layer">
        <span class="spark s1">✦</span>
        <span class="spark s2">🔥</span>
        <span class="spark s3">✦</span>
      </div>

      <!-- Molten Magma Gauge Track -->
      <div class="sig-gauge-track">
        <div class="sig-gauge-fill" style="width: ${gaugePct}%;"></div>
      </div>

      <!-- Main Action Content -->
      <div class="sig-content-row">
        <!-- Fiery Burning Crest -->
        <div class="sig-fire-crest ${isGaugeFull ? 'blazing' : ''}">
          <span class="sig-fire-icon">${isGaugeFull ? '🔥' : '⚡'}</span>
          <span class="sig-orb-pct">${orbPctText}</span>
          <div class="sig-fire-ring"></div>
        </div>
        ${compact && heroShortName ? `<span class="sig-orb-hero-tag">${heroShortName}</span>` : ''}

        <!-- Typography & Skill Name Section -->
        <div class="sig-text-col">
          <div class="sig-header-banner">
            <span class="sig-header-lead">${headerLeadText}</span>
            <span class="sig-gauge-val">${gauge}/${maxGauge} (${gaugePct}%)</span>
          </div>
          <div class="sig-title-wrap">
            <strong class="sig-name" title="${sigName}">${sigName}</strong>
          </div>
          <div class="sig-prompt-line">
            <span class="sig-action-hint">${actionHintText}</span>
          </div>
        </div>
      </div>
    </button>
  `;
}

/**
 * เรนเดอร์ปุ่มสลับตัวสำรอง (โหมด 1v1 Tag Relay)
 */
export function renderSwapHeroButtonHtml(
  backupHero?: BattleFighterViewData | null,
  mode: '1v1_tag' | '2v2_grid' = '1v1_tag',
  swapCooldown = 0,
  winner: CombatSide | 'draw' | null = null
): string {
  if (mode === '2v2_grid') {
    return ''; // 2v2 uses simultaneous grid, no 1v1 tag swap
  }

  const hasBackup = Boolean(backupHero && !backupHero.isKo);
  const cd = swapCooldown ?? 0;
  const canSwap = hasBackup && cd <= 0 && !winner;

  let btnText = '🔄 สลับตัวสำรอง';
  if (!backupHero || backupHero.isKo) {
    btnText = '💀 สำรองหมดสภาพ';
  } else if (cd > 0) {
    btnText = `⏳ สลับตัว (${cd}T)`;
  } else {
    btnText = `🔄 สลับส่ง ${backupHero.name}`;
  }

  return `
    <button 
      type="button" 
      class="btn-manual-swap-hero ${canSwap ? 'is-ready' : 'disabled'}" 
      id="btn-manual-swap-hero"
      ${!canSwap ? 'disabled' : ''}
      title="${canSwap ? `สลับตัวสำรอง ${backupHero?.name} เข้าสู่สนามรบ` : cd > 0 ? `ติดคูลดาวน์สลับตัวอีก ${cd} เทิร์น` : 'ไม่มีตัวสำรองที่พร้อมรบ'}"
    >
      ${btnText}
    </button>
  `;
}

export interface BattleBottomHudConfig {
  activeHero: BattleFighterViewData | null;
  backupHero?: BattleFighterViewData | null;
  /** รายชื่อฮีโร่ในปาร์ตี้ฝั่งผู้เล่น (ใช้แสดงครบทั้ง 2 ตัวในโหมด 2v2) */
  partyHeroes?: BattleFighterViewData[];
  /** ศัตรูเป้าหมายปัจจุบันหรือตัวหน้าสุด (ใช้แสดงด้านขวาในโหมด 1v1) */
  activeEnemy?: BattleFighterViewData | null;
  /** รายชื่อศัตรูทั้งหมดในสนาม (ใช้แสดงครบทั้ง 2 ตัวคู่กันในโหมด 2v2) */
  enemyHeroes?: BattleFighterViewData[];
  /** รหัสฮีโร่ที่กำลังเป็นเทิร์นแอ็กชันอยู่ (ใช้เน้นไฮไลต์แถวในโหมด 2v2) */
  activeFighterId?: string;
  /** รายชื่อรหัสฮีโร่ที่ถึงเทิร์นใช้งานท่าไม้ตายแล้วในขณะนี้ (ปุ่มท่าไม้ตายจะ active เฉพาะตัวที่ถึงเทิร์นเท่านั้น) */
  sigReadyTurnHeroIds?: string[];
  mode?: '1v1_tag' | '2v2_grid';
  swapCooldown?: number;
  winner?: CombatSide | 'draw' | null;
}

/**
 * เรนเดอร์การ์ดแสดง HP / SP (และเกจไม้ตายสำหรับศัตรู) ที่ Bottom Command Dock
 */
export function renderBottomVitalPodHtml(
  fighter: BattleFighterViewData | null,
  side: CombatSide = 'A',
  options: {
    isPrimary?: boolean;
    compact?: boolean;
    roleBadge?: string;
    isActingNow?: boolean;
    slotIndex?: number;
    vsFighter?: BattleFighterViewData | null;
  } = {}
): string {
  const isPrimary = options.isPrimary ?? true;
  const compact = options.compact ?? false;
  const roleBadge = options.roleBadge;
  const isActingNow = options.isActingNow ?? false;
  const isEnemy = side === 'B';

  if (!fighter) {
    return `
      <div class="bottom-hero-vital-pod is-empty ${isEnemy ? 'bottom-enemy-vital-pod is-enemy' : ''} ${compact ? 'is-compact' : ''}">
        <span class="vital-empty-text">${isEnemy ? 'ไม่มีศัตรูในสนาม' : 'ไม่มีตัวละครพร้อมรบ'}</span>
      </div>
    `;
  }

  const avatar = getFighterAvatarEmoji(fighter.id, fighter.element);
  const spriteSet = getPetSpriteSet(fighter.id);
  const el = ELEMENT_MAP.get(fighter.element);
  const elemIcon = el?.icon || '✨';
  const elemColor = el?.color || (isEnemy ? '#ef4444' : '#f59e0b');

  const hpPct = Math.max(0, Math.min(100, Math.round((fighter.hp / Math.max(1, fighter.maxHp)) * 100)));
  const shieldPct = Math.max(0, Math.min(100, Math.round((fighter.shield / Math.max(1, fighter.maxHp)) * 100)));
  const spPct = Math.max(0, Math.min(100, Math.round((fighter.sp / Math.max(1, fighter.maxSp)) * 100)));
  const atbPct = Math.max(0, Math.min(100, Math.round(fighter.atb ?? 0)));
  const gaugePct = Math.max(0, Math.min(100, Math.round(fighter.gauge ?? 0)));
  const hpColor = hpPct > 50 ? '#22c55e' : hpPct > 20 ? '#f59e0b' : '#ef4444';
  const unitLv = Math.max(1, Math.round(fighter.level || 1));

  const podId = isEnemy
    ? isPrimary
      ? 'bottom-enemy-vital-pod'
      : `bottom-enemy-vital-pod-${fighter.id}`
    : isPrimary
    ? 'bottom-hero-vital-pod'
    : `bottom-hero-vital-pod-${fighter.id}`;

  let matchupBadgeHtml = '';
  if (isEnemy && !compact && options.vsFighter) {
    const elemMult = getElementMultiplier(
      options.vsFighter.element as ElementId,
      fighter.element as ElementId,
      'A',
      'actual'
    );
    if (elemMult > 1) {
      matchupBadgeHtml = `<span class="vital-matchup-chip is-adv" title="ฝ่ายเราชนะธาตุ ×${elemMult}">ชนะธาตุ ×${elemMult}</span>`;
    } else if (elemMult < 1) {
      matchupBadgeHtml = `<span class="vital-matchup-chip is-dis" title="ฝ่ายเราเสียเปรียบธาตุ ×${elemMult}">แพ้ธาตุ ×${elemMult}</span>`;
    }
  }

  return `
    <div
      class="bottom-hero-vital-pod ${isEnemy ? 'bottom-enemy-vital-pod is-enemy' : ''} ${fighter.isKo ? 'is-ko' : ''} ${compact ? 'is-compact' : ''} ${isActingNow ? 'is-acting-now' : ''}"
      id="${podId}"
      data-hero-id="${fighter.id}"
      data-side="${side}"
      ${options.slotIndex !== undefined ? `data-slot-idx="${options.slotIndex}"` : ''}
    >
      <div class="vital-avatar-wrap" style="border-color: ${elemColor};">
        ${spriteSet ? `<img src="${spriteSet.idle}" class="vital-sprite-img" alt="${fighter.name}" />` : `<span class="vital-emoji">${avatar}</span>`}
        <span class="vital-elem-dot" title="ธาตุ${el?.name || fighter.element}">${elemIcon}</span>
      </div>
      <div class="vital-bars-wrap">
        <div class="vital-hero-header">
          <strong class="vital-hero-name" title="${fighter.name}">${fighter.name}</strong>
          <div class="vital-hero-badges">
            ${roleBadge ? `<span class="vital-role-chip${isEnemy ? ' is-enemy' : ''}">${roleBadge}</span>` : ''}
            ${matchupBadgeHtml}
            ${isEnemy ? `<span class="vital-enemy-gauge${gaugePct >= 100 ? ' is-ready' : ''}" title="เกจท่าไม้ตายศัตรู">⚡${gaugePct}%</span>` : ''}
            <span class="vital-hero-lv">Lv.${unitLv}</span>
          </div>
        </div>
        <div class="vital-meter-row">
          <span class="vital-lbl">HP</span>
          <div class="vital-track">
            <div class="vital-fill hp" style="width: ${hpPct}%; background-color: ${hpColor};"></div>
            ${fighter.shield > 0 ? `<div class="vital-fill shield" style="width: ${shieldPct}%;"></div>` : ''}
          </div>
          <span class="vital-num">${fighter.maxHp >= 99_999_999 ? '∞/∞' : `${clampDisplayHp(fighter.hp)}/${clampDisplayHp(fighter.maxHp)}`}${fighter.shield > 0 ? ` +🛡️${Math.round(fighter.shield)}` : ''}</span>
        </div>
        <div class="vital-meter-row">
          <span class="vital-lbl">SP</span>
          <div class="vital-track">
            <div class="vital-fill sp" style="width: ${spPct}%;"></div>
          </div>
          <span class="vital-num sp">${Math.round(fighter.sp)}/${Math.round(fighter.maxSp)}</span>
        </div>
        <div class="vital-meter-row is-atb-row">
          <span class="vital-lbl">ATB</span>
          <div class="vital-track">
            <div class="vital-fill atb${atbPct >= 100 ? ' is-full' : ''}" style="width: ${atbPct}%;"></div>
          </div>
          <span class="vital-num atb">${atbPct}%</span>
        </div>
      </div>
    </div>
  `;
}

/**
 * เรนเดอร์การ์ดแสดง HP / SP ของฮีโร่ที่ Bottom Command Dock
 */
export function renderBottomActiveHeroVitalHtml(
  activeHero: BattleFighterViewData | null,
  options: { isPrimary?: boolean; compact?: boolean; roleBadge?: string; isActingNow?: boolean } = {}
): string {
  return renderBottomVitalPodHtml(activeHero, 'A', options);
}

/**
 * เรนเดอร์ Area 5 (Part B): Bottom HUD แบบกระชับ (Option A)
 * - โหมด 1v1: [ข้อมูลสัตว์เลี้ยงเรา] ── [ปุ่มท่าไม้ตาย] ── [ข้อมูลศัตรู]
 * - โหมด 2v2: แสดงข้อมูลฝั่งเราครบ 2 ตัว (ซ้าย) ── ปุ่มท่าไม้ตาย 2 ตัว (กลาง) ── ศัตรูครบ 2 ตัวคู่กัน (ขวา)
 * - ปิดการแสดงหน้าต่างสกิลด้านล่างออกทั้งหมด
 */
export function renderBattleBottomHudHtml(
  config: BattleBottomHudConfig,
  state: BattleViewState
): string {
  const {
    activeHero,
    backupHero,
    partyHeroes,
    activeEnemy,
    enemyHeroes,
    activeFighterId,
    sigReadyTurnHeroIds,
    mode,
    swapCooldown,
    winner,
  } = config;
  const resolvedMode = mode || '1v1_tag';
  const is2v2 = resolvedMode === '2v2_grid';

  const getRoleBadge = (fighter: BattleFighterViewData | null, idx: number, isEnemy = false): string => {
    if (!fighter) return '';
    if (fighter.pos?.row === 'front') return 'แนวหน้า';
    if (fighter.pos?.row === 'mid') return 'แถวกลาง';
    if (fighter.pos?.row === 'back') return 'แถวหลัง';
    return isEnemy ? `ศัตรู ${idx + 1}` : idx === 0 ? 'ตัวหลัก' : 'ตัวรอง';
  };

  const renderHudPairRow = (
    hero: BattleFighterViewData | null,
    enemy: BattleFighterViewData | null,
    idx: number,
    compact: boolean
  ): string => {
    const isPrimary = idx === 0;
    const isActingNow = compact && Boolean(hero && activeFighterId && hero.id === activeFighterId && !hero.isKo);
    const vitalPodHtml = renderBottomVitalPodHtml(hero, 'A', {
      isPrimary,
      compact,
      roleBadge: compact ? getRoleBadge(hero, idx, false) : undefined,
      isActingNow,
      slotIndex: idx,
    });
    const canCastSigNow = sigReadyTurnHeroIds
      ? Boolean(hero && sigReadyTurnHeroIds.includes(hero.id))
      : Boolean(hero && !winner);
    const sigBtnHtml = renderSignatureCastButtonHtml(hero, { isPrimary, compact, canCastNow: canCastSigNow });
    const enemyPodHtml = renderBottomVitalPodHtml(enemy, 'B', {
      isPrimary,
      compact,
      roleBadge: compact ? getRoleBadge(enemy, idx, true) : undefined,
      isActingNow: compact && Boolean(enemy && activeFighterId && enemy.id === activeFighterId && !enemy.isKo),
      slotIndex: idx,
      vsFighter: hero,
    });

    const rowClasses = [
      'bottom-hud-main-bar',
      'option-a-layout',
      compact ? 'is-compact-row' : '',
      isActingNow ? 'is-acting-now' : '',
      hero?.isKo && (!enemy || enemy.isKo) ? 'is-ko-row' : '',
    ]
      .filter(Boolean)
      .join(' ');

    return `
      <div
        class="${rowClasses}"
        data-hero-id="${hero?.id || ''}"
        data-enemy-id="${enemy?.id || ''}"
        data-hero-slot="${idx}"
      >
        <!-- Left: Player Pet Info -->
        ${vitalPodHtml}

        <!-- Center: Signature Cast Button -->
        <div class="signature-slot-container">
          ${sigBtnHtml}
        </div>

        <!-- Right: Enemy Info -->
        ${enemyPodHtml}
      </div>
    `;
  };

  const swapBtnHtml = renderSwapHeroButtonHtml(backupHero, resolvedMode, swapCooldown, winner);

  let rosterHtml = '';
  let is3v3Hud = false;
  let is4v4Hud = false;
  if (is2v2) {
    const dualHeroes: (BattleFighterViewData | null)[] =
      partyHeroes && partyHeroes.length > 0
        ? partyHeroes
        : ([activeHero, backupHero].filter(Boolean) as BattleFighterViewData[]);
    const dualEnemies: (BattleFighterViewData | null)[] =
      enemyHeroes && enemyHeroes.length > 0
        ? enemyHeroes
        : activeEnemy
        ? [activeEnemy]
        : [];
    const rowCount = Math.max(1, dualHeroes.length, dualEnemies.length);
    is3v3Hud = rowCount >= 3;
    is4v4Hud = rowCount >= 4;
    const rowsHtml = Array.from({ length: rowCount }, (_, idx) =>
      renderHudPairRow(dualHeroes[idx] ?? null, dualEnemies[idx] ?? null, idx, true)
    ).join('');

    rosterHtml = `
      <div class="bottom-hud-dual-roster${is3v3Hud ? ' is-3v3-roster' : ''}${is4v4Hud ? ' is-4v4-roster' : ''}">
        ${rowsHtml}
      </div>
    `;
  } else {
    const primaryEnemy =
      activeEnemy ?? (enemyHeroes?.find(e => e.isActive && !e.isKo) || enemyHeroes?.[0] || null);
    rosterHtml = renderHudPairRow(activeHero, primaryEnemy, 0, false);
  }

  const allEnemiesForStrip: BattleFighterViewData[] =
    enemyHeroes && enemyHeroes.length > 0
      ? enemyHeroes
      : activeEnemy
      ? [activeEnemy]
      : [];

  const pcEnemyCompactStripHtml =
    allEnemiesForStrip.length > 0
      ? `
        <div class="pc-enemy-compact-strip" id="pc-enemy-compact-strip" aria-label="สถานะศัตรู">
          ${allEnemiesForStrip
            .map(en => {
              const el = ELEMENT_MAP.get(en.element);
              const elemIcon = el?.icon || '✨';
              const elemColor = el?.color || '#ef4444';
              const spriteSet = getPetSpriteSet(en.id);
              const avatar = getFighterAvatarEmoji(en.id, en.element);
              const hpPct = Math.max(0, Math.min(100, Math.round((en.hp / Math.max(1, en.maxHp)) * 100)));
              const atbPct = Math.max(0, Math.min(100, Math.round(en.atb ?? 0)));
              const gaugePct = Math.max(0, Math.min(100, Math.round(en.gauge ?? 0)));
              const hpColor = hpPct > 50 ? '#22c55e' : hpPct > 20 ? '#f59e0b' : '#ef4444';
              const isSelected = Boolean(state.selectedTargetId && state.selectedTargetId === en.id);
              const isActing = Boolean(activeFighterId && activeFighterId === en.id && !en.isKo);
              return `
                <div
                  class="pc-enemy-mini-card bottom-enemy-vital-pod is-enemy${en.isKo ? ' is-ko' : ''}${isSelected ? ' is-selected-target' : ''}${isActing ? ' is-acting-now' : ''}"
                  data-hero-id="${en.id}"
                  data-side="B"
                  title="คลิกเพื่อเลือกเป้าหมาย: ${en.name}"
                >
                  <div class="pc-em-avatar" style="border-color: ${elemColor};">
                    ${spriteSet ? `<img src="${spriteSet.idle}" alt="${en.name}" />` : `<span>${avatar}</span>`}
                    <span class="pc-em-elem">${elemIcon}</span>
                  </div>
                  <div class="pc-em-info">
                    <div class="pc-em-head">
                      <strong class="pc-em-name">${en.name}</strong>
                      <span class="pc-em-ult${gaugePct >= 100 ? ' is-ready' : ''}">⚡${gaugePct}%</span>
                    </div>
                    <div class="pc-em-bar-row">
                      <div class="pc-em-track"><div class="pc-em-fill hp" style="width:${hpPct}%;background:${hpColor};"></div></div>
                      <span class="pc-em-pct">${hpPct}%</span>
                    </div>
                    <div class="pc-em-bar-row is-atb">
                      <div class="pc-em-track"><div class="pc-em-fill atb" style="width:${atbPct}%;"></div></div>
                      <span class="pc-em-pct atb">${atbPct}%</span>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `
      : '';

  return `
    <footer class="battle-bottom-hud${is2v2 ? ' mode-2v2-dual' : ''}${is3v3Hud ? ' mode-3v3-trio' : ''}${is4v4Hud ? ' mode-4v4-quad' : ''}" id="battle-bottom-hud">
      ${pcEnemyCompactStripHtml}
      <!-- Area 5B Top: Hero Vitals + 4 Auto-Proc Skills + Signature Cast Button -->
      ${rosterHtml}

      <!-- Area 5B Bottom: Sub-controls Bar (Automation Toggles & Swap) -->
      <div class="battle-sub-controls-bar">
        <div class="auto-toggles-cluster">
          <label class="toggle-control-label" title="เปิด/ปิด การต่อสู้อัตโนมัติ">
            <input type="checkbox" id="chk-auto-battle" ${state.autoBattle ? 'checked' : ''} />
            <span class="toggle-text">⚔️ อัตโนมัติ</span>
          </label>
          <label class="toggle-control-label" title="ปล่อยท่าไม้ตายทันทีเมื่อเกจเต็ม 100%">
            <input type="checkbox" id="chk-auto-cast-sig" ${state.autoCastSig ? 'checked' : ''} />
            <span class="toggle-text">🔥 ออโต้ท่าไม้ตาย</span>
          </label>
          <label class="toggle-control-label" title="หยุดถามเมื่อท่าไม้ตายพร้อม">
            <input type="checkbox" id="chk-pause-on-sig" ${state.pauseOnSigReady ? 'checked' : ''} />
            <span class="toggle-text">⏸️ พักรอเมื่อท่าพร้อม</span>
          </label>
        </div>

        <div class="action-buttons-cluster">
          ${(() => {
            const ws = state.wandState;
            if (!ws) return '';
            const def = getWandDef(ws.wandId);
            if (!def) return '';
            const isActive = ws.activeTurnsLeft > 0;
            const isReady = !isActive && ws.usesLeft > 0 && ws.cooldownLeft <= 0;
            const wandImg = renderWandIconHtml(def.id, 'wand-cmd-btn-img');
            const label = isActive
              ? `${wandImg} <span>🎵 ${def.shortName} (${ws.activeTurnsLeft}T)</span>`
              : ws.usesLeft <= 0
                ? `${wandImg} <span>${def.shortName} (หมด)</span>`
                : ws.cooldownLeft > 0
                  ? `${wandImg} <span>⏳ ${def.shortName} (${ws.cooldownLeft}T)</span>`
                  : `${wandImg} <span>${def.shortName} (${ws.usesLeft})</span>`;
            return `
              <button
                type="button"
                class="btn-trigger-wand-cmd${isActive ? ' is-active' : isReady ? ' is-ready' : ' is-disabled'}"
                id="btn-trigger-wand-cmd"
                style="--wand-btn-accent:${def.accentColor};"
                ${!isReady ? 'disabled' : ''}
                title="${def.name} Lv.${ws.level}: ${def.description}"
              >${label}</button>
            `;
          })()}
          ${swapBtnHtml}
        </div>
      </div>
    </footer>
  `;
}

export interface BattleBottomHudHandlers {
  onSkillSlotClick?: (skillId: string, slotIndex: number) => void;
  onCastSignature?: () => void;
  onTriggerWandCommand?: () => void;
  onSwapHero?: () => void;
  onToggleAutoBattle?: (enabled: boolean) => void;
  onToggleAutoCastSig?: (enabled: boolean) => void;
  onTogglePauseOnSigReady?: (enabled: boolean) => void;
}

/**
 * ผูกเหตุการณ์ Area 5B: Bottom Skill Hotbar, Signature Cast, Swap และ Automation Controls
 */
export function bindBattleBottomHudEvents(
  container: HTMLElement,
  handlers: BattleBottomHudHandlers = {}
): void {
  // คลิกช่องสกิล 4 ช่อง
  container.querySelectorAll<HTMLElement>('.skill-hotbar-slot').forEach(slot => {
    slot.addEventListener('click', e => {
      e.stopPropagation();
      const skillId = slot.dataset.skillId;
      const slotIndex = Number(slot.dataset.slotIndex);
      if (skillId && !isNaN(slotIndex)) {
        handlers.onSkillSlotClick?.(skillId, slotIndex);
      }
    });
  });

  // คลิกปุ่มไม้ตาย Signature Cast
  container.querySelector('#btn-manual-sig-cast')?.addEventListener('click', e => {
    e.stopPropagation();
    handlers.onCastSignature?.();
  });

  // คลิกปุ่มสลับตัวสำรอง Swap Hero
  container.querySelector('#btn-manual-swap-hero')?.addEventListener('click', e => {
    e.stopPropagation();
    handlers.onSwapHero?.();
  });

  // คลิกปุ่มโบกไม้กายสิทธิ์วาทยากร
  container.querySelector('#btn-trigger-wand-cmd')?.addEventListener('click', e => {
    e.stopPropagation();
    handlers.onTriggerWandCommand?.();
  });

  // สวิตช์ Auto Battle
  const autoBattleChk = container.querySelector<HTMLInputElement>('#chk-auto-battle');
  autoBattleChk?.addEventListener('change', e => {
    e.stopPropagation();
    toggleAutoBattle(autoBattleChk.checked);
    handlers.onToggleAutoBattle?.(battleViewState.autoBattle);
  });

  // สวิตช์ Auto Cast Signature
  const autoCastSigChk = container.querySelector<HTMLInputElement>('#chk-auto-cast-sig');
  autoCastSigChk?.addEventListener('change', e => {
    e.stopPropagation();
    toggleAutoCastSig(autoCastSigChk.checked);
    handlers.onToggleAutoCastSig?.(battleViewState.autoCastSig);
  });

  // สวิตช์ Pause on Signature Ready
  const pauseOnSigChk = container.querySelector<HTMLInputElement>('#chk-pause-on-sig');
  pauseOnSigChk?.addEventListener('change', e => {
    e.stopPropagation();
    togglePauseOnSigReady(pauseOnSigChk.checked);
    handlers.onTogglePauseOnSigReady?.(battleViewState.pauseOnSigReady);
  });
}

// ==========================================
// Base 5-Area MMORPG Battle Layout Renderer
// ==========================================

export interface BattleLayoutConfig {
  stageTitle: string;
  stageSubtitle?: string;
  stageTypeBadge?: string;
  roundOrTurn: number;
  maxRoundsOrTurns?: number;
  wave?: number;
  maxWaves?: number;
  party: BattleFighterViewData[];
  enemies: BattleFighterViewData[];
  logs: any[];
  winner?: CombatSide | 'draw' | null;
  activeFighterId?: string;
  mode?: '1v1_tag' | '2v2_grid';
  swapCooldown?: number;
  chapter?: number;
  stageId?: string | null;
  dungeonId?: string | null;
  isBossRush?: boolean;
  bossRushTotalDamage?: number;
  bossRushPhase?: 1 | 2 | 3;
  teamAResonance?: TribeResonanceBonus | null;
  teamBResonance?: TribeResonanceBonus | null;
}

/**
 * เรนเดอร์โครงสร้าง Layout หลักทั้ง 5 พื้นที่ของ MMORPG Battle Interface
 */
export function renderBattleViewHtml(config: BattleLayoutConfig, state: BattleViewState): string {
  const {
    stageTitle,
    stageSubtitle,
    stageTypeBadge,
    roundOrTurn,
    maxRoundsOrTurns,
    wave,
    maxWaves,
    party,
    enemies,
    winner,
    activeFighterId,
    mode,
    swapCooldown,
  } = config;

  const livingEnemies = enemies.filter(e => !e.isKo).length;
  const livingParty = party.filter(p => !p.isKo).length;

  const topHudConfig: BattleTopHudConfig = {
    stageTitle,
    stageSubtitle,
    stageTypeBadge,
    roundOrTurn,
    maxRoundsOrTurns,
    wave,
    maxWaves,
    livingEnemies,
    totalEnemies: enemies.length,
    livingParty,
    totalParty: party.length,
    battleSource: state.battleSource,
    mode,
  };

  const topHudHtml = renderBattleTopHudHtml(topHudConfig, state);
  const timelineItems = computeTurnOrderTimeline([...party, ...enemies], activeFighterId);
  const timelineHtml = renderTurnOrderTimelineHtml(timelineItems, activeFighterId);
  const arenaHtml = renderBattleArenaHtml(
    {
      mode: mode || '1v1_tag',
      party,
      enemies,
      winner,
      activeFighterId,
      roundOrTurn,
      maxRoundsOrTurns,
      chapter: config.chapter,
      stageId: config.stageId !== undefined ? config.stageId : state.activeStageId,
      dungeonId: config.dungeonId,
      isBossRush: config.isBossRush,
      bossRushTotalDamage: config.bossRushTotalDamage,
      bossRushPhase: config.bossRushPhase,
      teamAResonance: config.teamAResonance,
      teamBResonance: config.teamBResonance,
    },
    state
  );

  const activeEnemy =
    enemies.find(e => e.id === state.selectedTargetId) ||
    selectFrontArenaFighter(enemies) ||
    enemies[0] ||
    null;

  const combatLogHtml = renderCombatLogPanelHtml(config.logs || [], state);

  // Active hero and backup for Bottom HUD (Area 5B)
  const activeHero =
    party.find(p => (activeFighterId ? p.id === activeFighterId : p.isActive && !p.isKo)) ||
    party.find(p => !p.isKo) ||
    party.find(p => p.isActive) ||
    party[0] ||
    null;
  const backupHero = party.find(p => p.isBackup && !p.isKo) || null;

  const bottomHudHtml = renderBattleBottomHudHtml(
    {
      activeHero,
      backupHero,
      partyHeroes: party,
      activeEnemy,
      enemyHeroes: enemies,
      activeFighterId,
      mode: mode || '1v1_tag',
      swapCooldown,
      winner,
    },
    state
  );

  return `
    <div class="mmorpg-battle-container ${state.isPartyPanelCollapsed ? 'party-collapsed' : ''} ${state.isLogPanelCollapsed ? 'log-collapsed' : ''}">
      <!-- AREA 1: TOP HUD -->
      ${topHudHtml}

      <!-- TURN ORDER TIMELINE RIBBON -->
      ${timelineHtml}

      <!-- MAIN 2-COLUMN ARENA STAGE (AREA 3 + 5A) -->
      <div class="battle-main-stage-layout">
        <!-- AREA 3: BATTLE ARENA (CENTER MAIN STAGE) -->
        ${arenaHtml}

        <!-- AREA 5 (PART A): TABBED COMBAT LOG (RIGHT SIDE - FULL HEIGHT) -->
        <aside class="battle-side-panel ${state.isLogPanelCollapsed ? 'collapsed' : ''}" id="battle-side-panel">
          <!-- AREA 5 (PART A): TABBED COMBAT LOG -->
          ${combatLogHtml}
        </aside>
      </div>

      <!-- AREA 5 (PART B): BOTTOM SKILL HOTBAR & BATTLE CONTROLS -->
      ${bottomHudHtml}
    </div>
  `;
}

export interface BattleViewHandlers
  extends BattleTopHudHandlers,
    PartyPanelHandlers,
    BattleArenaHandlers,
    TargetAndLogHandlers,
    BattleBottomHudHandlers {
  onModeToggle?: (mode: '1v1_tag' | '2v2_grid') => void;
}

/**
 * ตัวเชื่อมผูกเหตุการณ์หลักของระบบ MMORPG Battle View ทั้งหมด
 * รองรับ Event Delegation เพื่อให้การอัปเดต UI แบบ Real-time ไม่ทำให้ Event หลุดหาย
 * (ระบบเกมร่ายสกิลอัตโนมัติตามโอกาสและปุ่มท่าไม้ตายแบบคลิก)
 */
export function bindBattleViewEvents(
  container: HTMLElement,
  handlers: BattleViewHandlers = {}
): () => void {
  // 1. Delegated Click Listener
  const clickHandler = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    // --- Area 1: Top HUD Actions ---
    const manualTargetBtn = target.closest<HTMLButtonElement>('#btn-battle-manual-target');
    if (manualTargetBtn) {
      e.stopPropagation();
      battleViewState.manualTargetMode = !battleViewState.manualTargetMode;
      manualTargetBtn.classList.toggle('is-manual-on', battleViewState.manualTargetMode);
      manualTargetBtn.innerHTML = battleViewState.manualTargetMode
        ? '🎯 <span class="hud-btn-label">เลือกเป้าเอง</span>'
        : '🤖 <span class="hud-btn-label">อัตโนมัติ</span>';
      handlers.onManualTargetToggle?.(battleViewState.manualTargetMode);
      return;
    }

    const playPauseBtn = target.closest<HTMLButtonElement>('#btn-battle-play-pause');
    if (playPauseBtn) {
      e.stopPropagation();
      battleViewState.isPlaying = !battleViewState.isPlaying;
      playPauseBtn.textContent = battleViewState.isPlaying ? '⏸️ หยุด' : '▶️ เล่นต่อ';
      playPauseBtn.classList.toggle('is-playing', battleViewState.isPlaying);
      playPauseBtn.classList.toggle('is-paused', !battleViewState.isPlaying);
      handlers.onPlayPauseToggle?.();
      return;
    }

    const stepBtn = target.closest('#btn-battle-step');
    if (stepBtn) {
      e.stopPropagation();
      handlers.onStepTurn?.();
      return;
    }

    const restartBtn = target.closest('#btn-battle-restart');
    if (restartBtn) {
      e.stopPropagation();
      handlers.onRestartBattle?.();
      return;
    }

    const retreatBtn = target.closest('#btn-battle-retreat');
    if (retreatBtn) {
      e.stopPropagation();
      handlers.onRetreat?.();
      return;
    }

    const settingsBtn = target.closest('#btn-battle-settings');
    if (settingsBtn) {
      e.stopPropagation();
      handlers.onOpenSettings?.();
      return;
    }

    const muteBtn = target.closest('#btn-battle-mute-toggle');
    if (muteBtn) {
      e.stopPropagation();
      audioManager.unlockAudioContext();
      const isNowMuted = audioManager.toggleMute();
      syncAudioMuteButtonsInDom(container);
      if (!isNowMuted) {
        audioManager.playSfx('sfx_ui_click');
      }
      return;
    }

    const speedBtn = target.closest<HTMLButtonElement>('.btn-hud-speed');
    if (speedBtn) {
      e.stopPropagation();
      const spd = Number(speedBtn.dataset.speed) as 1 | 2 | 3;
      if (spd === 1 || spd === 2 || spd === 3) {
        setBattleSpeed(spd);
        container.querySelectorAll('.btn-hud-speed').forEach(b => b.classList.remove('active'));
        speedBtn.classList.add('active');
        handlers.onSpeedChange?.(spd);
      }
      return;
    }

    // --- Timeline Fighter Badges ---
    const timelineBadge = target.closest<HTMLElement>('.timeline-fighter-badge');
    if (timelineBadge) {
      e.stopPropagation();
      const fid = timelineBadge.dataset.fighterId;
      const side = timelineBadge.dataset.side as CombatSide;
      if (fid && side) {
        if (side === 'B') {
          // ตัดระบบเล็งเป้าศัตรูออกตามคำสั่ง Game Director
        } else {
          setBattlePartyMember(fid);
        }
        handlers.onTimelineFighterClick?.(fid, side);
      }
      return;
    }

    // --- Area 2: Party Status Panel ---
    const togglePartyBtn = target.closest('#btn-toggle-party-panel');
    if (togglePartyBtn) {
      e.stopPropagation();
      togglePartyPanelCollapse();
      const panel = container.querySelector('#party-status-panel');
      const mmorpgContainer = container.querySelector('.mmorpg-battle-container');
      panel?.classList.toggle('collapsed', battleViewState.isPartyPanelCollapsed);
      mmorpgContainer?.classList.toggle('party-collapsed', battleViewState.isPartyPanelCollapsed);
      togglePartyBtn.textContent = battleViewState.isPartyPanelCollapsed ? '▶' : '◀';
      handlers.onToggleCollapse?.(battleViewState.isPartyPanelCollapsed);
      return;
    }

    const partyCard = target.closest<HTMLElement>('.party-member-card');
    if (partyCard) {
      e.stopPropagation();
      const fid = partyCard.dataset.fighterId;
      if (fid) {
        setBattlePartyMember(fid);
        container.querySelectorAll('.party-member-card').forEach(c => c.classList.remove('selected'));
        partyCard.classList.add('selected');
        handlers.onSelectMember?.(fid);
      }
      return;
    }

    // --- Area 3: Arena Units Click ---
    const arenaUnit = target.closest<HTMLElement>('.arena-unit-box');
    if (arenaUnit) {
      e.stopPropagation();
      const fid = arenaUnit.dataset.fighterId;
      const side = arenaUnit.dataset.side as CombatSide;
      if (fid && side) {
        if (side === 'B') {
          setBattleTarget(fid);
          container.querySelectorAll('.arena-unit-box.side-enemy').forEach(b => b.classList.remove('targeted-enemy'));
          arenaUnit.classList.add('targeted-enemy');
          handlers.onTargetEnemy?.(fid);
        } else {
          setBattlePartyMember(fid);
          container.querySelectorAll('.arena-unit-box.side-player').forEach(b => b.classList.remove('selected-party'));
          arenaUnit.classList.add('selected-party');
          handlers.onSelectPartyFighter?.(fid);
        }
      }
      return;
    }

    // --- Area 4 & Area 5A: Target & Combat Log ---
    const toggleTargetBtn = target.closest('#btn-toggle-target-panel');
    if (toggleTargetBtn) {
      e.stopPropagation();
      toggleTargetPanelCollapse();
      const sidePanel = container.querySelector('#battle-side-panel');
      const targetBox = container.querySelector('#target-info-panel-box');
      const mmorpgContainer = container.querySelector('.mmorpg-battle-container');
      sidePanel?.classList.toggle('collapsed', battleViewState.isTargetPanelCollapsed);
      targetBox?.classList.toggle('collapsed', battleViewState.isTargetPanelCollapsed);
      mmorpgContainer?.classList.toggle('target-collapsed', battleViewState.isTargetPanelCollapsed);
      toggleTargetBtn.textContent = battleViewState.isTargetPanelCollapsed ? '◀' : '▶';
      handlers.onToggleTargetPanel?.(battleViewState.isTargetPanelCollapsed);
      return;
    }

    const clearTargetBtn = target.closest('#btn-clear-target');
    if (clearTargetBtn) {
      e.stopPropagation();
      setBattleTarget(null);
      handlers.onClearTarget?.();
      return;
    }

    const logTabBtn = target.closest<HTMLButtonElement>('.btn-log-tab');
    if (logTabBtn) {
      e.stopPropagation();
      const tab = logTabBtn.dataset.tab as LogTabType;
      if (tab === 'battle' || tab === 'system' || tab === 'loot') {
        setBattleLogTab(tab);
        container.querySelectorAll('.btn-log-tab').forEach(b => b.classList.remove('active'));
        logTabBtn.classList.add('active');
        handlers.onSwitchLogTab?.(tab);
      }
      return;
    }

    const logDrawerBtn = target.closest('#btn-battle-log-drawer');
    if (logDrawerBtn) {
      e.stopPropagation();
      const sidePanel = container.querySelector('#battle-side-panel');
      if (sidePanel) {
        const nextOpen = !sidePanel.classList.contains('is-pc-log-open');
        sidePanel.classList.toggle('is-pc-log-open', nextOpen);
        logDrawerBtn.classList.toggle('is-active', nextOpen);
      }
      return;
    }

    const fullscreenBtn = target.closest('#btn-battle-fullscreen');
    if (fullscreenBtn) {
      e.stopPropagation();
      try {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      } catch {
        // Ignore if browser blocks fullscreen API
      }
      return;
    }

    const powerSaverBtn = target.closest('#btn-battle-power-saver');
    if (powerSaverBtn) {
      e.stopPropagation();
      audioManager.playSfx('sfx_ui_click');
      openPowerSaverMode();
      return;
    }

    const toggleLogBtn = target.closest('#btn-toggle-log-panel');
    if (toggleLogBtn) {
      e.stopPropagation();
      toggleLogPanelCollapse();
      const sidePanel = container.querySelector('#battle-side-panel');
      const logBox = container.querySelector('#combat-log-panel-box');
      const mmorpgContainer = container.querySelector('.mmorpg-battle-container');
      sidePanel?.classList.toggle('collapsed', battleViewState.isLogPanelCollapsed);
      logBox?.classList.toggle('collapsed', battleViewState.isLogPanelCollapsed);
      mmorpgContainer?.classList.toggle('log-collapsed', battleViewState.isLogPanelCollapsed);
      toggleLogBtn.textContent = battleViewState.isLogPanelCollapsed ? '◀' : '▶';
      handlers.onToggleLogPanel?.(battleViewState.isLogPanelCollapsed);
      return;
    }

    const clearLogsBtn = target.closest('#btn-clear-log');
    if (clearLogsBtn) {
      e.stopPropagation();
      handlers.onClearLogs?.();
      return;
    }

    // --- Area 5B: Bottom Skill Hotbar, Signature Cast, Swap ---
    const skillSlot = target.closest<HTMLElement>('.skill-hotbar-slot');
    if (skillSlot) {
      e.stopPropagation();
      const skillId = skillSlot.dataset.skillId;
      const slotIndex = Number(skillSlot.dataset.slotIndex);
      if (skillId && !isNaN(slotIndex)) {
        handlers.onSkillSlotClick?.(skillId, slotIndex);
      }
      return;
    }

    const sigCastBtn = target.closest<HTMLButtonElement>('#btn-manual-sig-cast, .btn-signature-cast-box');
    if (sigCastBtn) {
      e.stopPropagation();
      if (sigCastBtn.disabled || sigCastBtn.classList.contains('charging')) {
        return;
      }
      handlers.onCastSignature?.();
      return;
    }

    const wandBtn = target.closest('#btn-trigger-wand-cmd');
    if (wandBtn) {
      e.stopPropagation();
      handlers.onTriggerWandCommand?.();
      return;
    }

    const swapBtn = target.closest('#btn-manual-swap-hero');
    if (swapBtn) {
      e.stopPropagation();
      handlers.onSwapHero?.();
      return;
    }

    const enemyPod = target.closest<HTMLElement>('.bottom-enemy-vital-pod');
    if (enemyPod) {
      e.stopPropagation();
      const fid = enemyPod.dataset.heroId;
      if (fid) {
        setBattleTarget(fid);
        container.querySelectorAll<HTMLElement>('.pc-enemy-mini-card').forEach(card => {
          card.classList.toggle('is-selected-target', card.dataset.heroId === fid);
        });
        handlers.onTargetEnemy?.(fid);
      }
      return;
    }
  };

  // 2. Delegated Change Listener for Checkboxes
  const changeHandler = (e: Event) => {
    const target = e.target as HTMLInputElement | null;
    if (!target) return;

    if (target.id === 'chk-auto-battle') {
      toggleAutoBattle(target.checked);
      handlers.onToggleAutoBattle?.(battleViewState.autoBattle);
    } else if (target.id === 'chk-auto-cast-sig') {
      toggleAutoCastSig(target.checked);
      handlers.onToggleAutoCastSig?.(battleViewState.autoCastSig);
    } else if (target.id === 'chk-pause-on-sig') {
      togglePauseOnSigReady(target.checked);
      handlers.onTogglePauseOnSigReady?.(battleViewState.pauseOnSigReady);
    }
  };

  container.addEventListener('click', clickHandler);
  container.addEventListener('change', changeHandler);

  return () => {
    container.removeEventListener('click', clickHandler);
    container.removeEventListener('change', changeHandler);
  };
}

// ==========================================
// Area 6: Combat Visual FX & Action Animation Helpers (Step 2)
// ==========================================

/**
 * ฟังก์ชันช่วยค้นหา HTMLElement จาก ID หรือ Object
 */
export function resolveTargetElement(targetOrId: HTMLElement | string | null | undefined): HTMLElement | null {
  if (!targetOrId) return null;
  if (typeof targetOrId !== 'string') return targetOrId;
  if (typeof document === 'undefined') return null;
  return document.getElementById(targetOrId);
}

/**
 * คืนค่า CSS Class สำหรับ Cast Wind-up Aura ตามธาตุของนักสู้
 */
export function getCastAuraClassForElement(element?: string): string {
  switch (element?.toLowerCase()) {
    case 'fire':
      return 'cast-aura-fire';
    case 'water':
      return 'cast-aura-water';
    case 'wind':
      return 'cast-aura-wind';
    case 'lightning':
    case 'electric':
      return 'cast-aura-lightning';
    case 'ice':
      return 'cast-aura-ice';
    case 'earth':
      return 'cast-aura-earth';
    case 'plant':
      return 'cast-aura-plant';
    case 'poison':
      return 'cast-aura-poison';
    case 'dark':
      return 'cast-aura-dark';
    case 'light':
      return 'cast-aura-light';
    case 'psychic':
      return 'cast-aura-psychic';
    case 'metal':
      return 'cast-aura-metal';
    case 'neutral':
    default:
      return 'cast-aura-neutral';
  }
}

/**
 * คืนค่า CSS Class สำหรับ CC Status Action Overlay ตามประเภทสถานะ
 */
export function getCombatFxClassForStatus(statusType: string): string | null {
  const s = statusType?.toLowerCase().trim();
  switch (s) {
    case 'burn':
      return 'fx-burn-flame';
    case 'freeze':
      return 'fx-freeze-ice';
    case 'stun':
      return 'fx-stun-stars';
    case 'sleep':
      return 'fx-sleep-bubble';
    case 'poison':
      return 'fx-poison-drip';
    case 'bleed':
      return 'fx-bleed-slash';
    case 'confuse':
    case 'confusion':
      return 'fx-confusion-ring';
    case 'petrify':
    case 'stone_curse':
      return 'fx-petrify-stone';
    case 'shield':
      return 'fx-shield-barrier';
    case 'silence':
      return 'fx-silence-chain';
    case 'taunt':
      return 'fx-taunt-rage';
    case 'blind':
      return 'fx-blind-smoke';
    case 'paralysis':
      return 'fx-paralysis-spark';
    case 'energy_coat':
      return 'fx-energy-coat';
    case 'golden_bell_shield':
      return 'fx-golden-bell';
    case 'elemental_ward':
      return 'fx-elemental-ward';
    case 'iron_body':
      return 'fx-iron-body-aura';
    case 'iron_fortress':
      return 'fx-iron-fortress';
    case 'root':
      return 'fx-root-snare';
    case 'curse':
    case 'death_curse':
      return 'fx-curse-hex';
    case 'fire_skin':
      return 'fx-fire-skin';
    case 'ice_skin':
      return 'fx-ice-skin';
    case 'counter_stance':
      return 'fx-counter-stance';
    case 'yata_mirror':
      return 'fx-yata-mirror';
    case 'shadow_clone':
      return 'fx-shadow-clone';
    case 'berserk':
      return 'fx-berserk-fury';
    case 'regen':
    case 'regen_pct':
      return 'fx-regen-bloom';
    case 'wine_mist':
      return 'fx-wine-mist';
    case 'vulnerable':
      return 'fx-vulnerable-crack';
    case 'slow':
      return 'fx-slow-weight';
    case 'raging_thunder':
      return 'fx-raging-thunder';
    case 'bee_swarm':
      return 'fx-bee-swarm';
    case 'ant_swarm':
      return 'fx-ant-swarm';
    case 'spirit_orb':
      return 'fx-spirit-orb';
    case 'buff_atk':
    case 'buff_cri':
    case 'buff_ab':
    case 'buff_hit':
      return 'fx-stat-up-offense';
    case 'buff_def':
    case 'buff_block':
      return 'fx-stat-up-defense';
    case 'buff_spd':
    case 'buff_flee':
      return 'fx-stat-up-speed';
    case 'debuff_def':
      return 'fx-stat-down-defense';
    case 'debuff_atk':
    case 'debuff_spd':
    case 'debuff_cri':
    case 'debuff_hit':
    case 'debuff':
      return 'fx-stat-down-generic';
    case 'item_buff_fury':
    case 'item_buff_ironbark':
    case 'item_buff_zephyr':
    case 'item_buff_purity':
      return 'fx-item-buff-sparkle';
    case 'campaign_enrage':
      return 'fx-berserk-fury';
    default:
      return null;
  }
}

/**
 * แสดงเอฟเฟกต์แสงออร่ารวบรวมพลังรอบตัวละคร (Cast Wind-up Aura)
 */
export function triggerCastWindup(
  targetOrId: HTMLElement | string,
  element?: string,
  durationMs = 450
): HTMLElement | null {
  const el = resolveTargetElement(targetOrId);
  if (!el) return null;

  const auraClass = getCastAuraClassForElement(element);

  // ล้างคลาสออร่าเดิมทั้งหมดก่อน
  el.classList.remove(
    'cast-windup-aura',
    'cast-aura-fire',
    'cast-aura-water',
    'cast-aura-wind',
    'cast-aura-lightning',
    'cast-aura-electric',
    'cast-aura-ice',
    'cast-aura-earth',
    'cast-aura-plant',
    'cast-aura-poison',
    'cast-aura-dark',
    'cast-aura-light',
    'cast-aura-psychic',
    'cast-aura-metal',
    'cast-aura-neutral'
  );

  // บังคับ Reflow เพื่อให้ Animation เริ่มเล่นใหม่ได้อย่างราบรื่น
  void el.offsetWidth;

  el.classList.add('cast-windup-aura', auraClass);

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    el.classList.remove('cast-windup-aura', auraClass);
  }, durationMs);

  return el;
}

/**
 * แสดงเอฟเฟกต์ออร่าแสงเรืองรองตามรูปทรงตัวละคร (Silhouette Aura Pulse)
 * รองรับธีมสีตามประเภท: 'sp' | 'heal' | 'buff' | 'shield' | 'cleanse' | 'ability' | 'item' | 'enrage'
 */
export function triggerBuffWave(
  targetOrId: HTMLElement | string,
  durationMs = 650,
  theme: 'heal' | 'shield' | 'buff' | 'sp' | 'cleanse' | 'ability' | 'item' | 'enrage' = 'buff'
): HTMLElement | null {
  const el = resolveTargetElement(targetOrId);
  if (!el || el.classList.contains('is-ko')) return null;

  el.classList.remove('fx-buff-rise');
  el.setAttribute('data-fx-theme', theme);
  void el.offsetWidth;
  el.classList.add('fx-buff-rise');

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    el.classList.remove('fx-buff-rise');
    if (el.getAttribute('data-fx-theme') === theme) {
      el.removeAttribute('data-fx-theme');
    }
  }, durationMs);

  return el;
}

/**
 * แสดงเอฟเฟกต์คลื่นพลังสีแดงส้มกดทับลงด้านล่าง เมื่อได้รับดีบัพหรือถูกตัดสเตตัส (Debuff Falling Wave)
 */
export function triggerDebuffWave(
  targetOrId: HTMLElement | string,
  durationMs = 650
): HTMLElement | null {
  const el = resolveTargetElement(targetOrId);
  if (!el || el.classList.contains('is-ko')) return null;

  el.classList.remove('fx-debuff-fall');
  void el.offsetWidth;
  el.classList.add('fx-debuff-fall');

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    el.classList.remove('fx-debuff-fall');
  }, durationMs);

  return el;
}

/**
 * แสดงเอฟเฟกต์แสงเรืองรองสีเขียวทองเมื่อฟื้นฟู HP (Heal Radiant Glow)
 */
export function triggerHealGlow(
  targetOrId: HTMLElement | string,
  durationMs = 650
): HTMLElement | null {
  const el = resolveTargetElement(targetOrId);
  if (!el || el.classList.contains('is-ko')) return null;

  el.classList.remove('fx-heal-glow');
  void el.offsetWidth;
  el.classList.add('fx-heal-glow');

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    el.classList.remove('fx-heal-glow');
  }, durationMs);

  return el;
}

/**
 * แสดงเอฟเฟกต์เกราะแตกกระจาย (Shield Shatter)
 */
export function triggerShieldShatter(
  targetOrId: HTMLElement | string,
  durationMs = 450
): HTMLElement | null {
  const el = resolveTargetElement(targetOrId);
  if (!el) return null;

  el.classList.remove('shield-shatter');
  void el.offsetWidth;
  el.classList.add('shield-shatter');

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    el.classList.remove('shield-shatter');
  }, durationMs);

  return el;
}

export interface DynamicLungeOffset {
  lungeX: number;
  lungeY: number;
  dirX: 1 | -1;
  recoilX: number;
  recoilRot: number;
}

/**
 * ระบุธาตุจริงของแอ็กชันจากข้อมูลสกิลก่อน fallback ไปธาตุประจำตัวผู้ร่าย
 */
export function resolveTurnEventElement(
  ev: Pick<TurnEvent, 'skillId' | 'skillElement' | 'actionType'>,
  fallbackActorElement?: string
): string {
  if (ev.skillElement) {
    return ev.skillElement;
  }
  if (ev.skillId) {
    const sk = SKILL_MAP.get(ev.skillId);
    if (sk?.element) return sk.element;
  }
  return fallbackActorElement || 'neutral';
}

export type ActionVfxArchetype =
  | 'melee_rush'
  | 'heavy_impact'
  | 'projectile'
  | 'beam_wave'
  | 'multi_strike'
  | 'support_aura';

export interface ActionVfxProfile {
  archetype: ActionVfxArchetype;
  hitCount: number;
  hitWeights?: number[];
  isBasic?: boolean;
  projectileStyle?: ProjectileStyle;
  projectileCount?: number;
  beamKind?: BeamWaveKind;
  renderProjectileStyle?: ProjectileStyle;
  renderBeamKind?: BeamWaveKind;
  specialImpact?: SpecialImpactStyle;
  colorOverride?: Partial<ElementColorPalette>;
}

/**
 * โปรไฟล์แอนิเมชันโจมตีปกติเฉพาะ 12 ธาตุ (กระชับ เบา และสอดคล้องกับเอกลักษณ์ธาตุ)
 * - ระยะประชิด 6 ธาตุ: fire, earth, lightning, poison, dark, metal
 * - ระยะไกล 6 ธาตุ: water, wind, ice, plant, light, psychic
 */
export const NORMAL_ATTACK_VFX_PROFILES: Record<string, Partial<ActionVfxProfile>> = {
  // ระยะประชิด 6 ธาตุ (Melee)
  fire: { archetype: 'melee_rush', hitCount: 1, specialImpact: 'ember_claw' },
  earth: { archetype: 'heavy_impact', hitCount: 1, specialImpact: 'earth_dust_crack' },
  lightning: { archetype: 'melee_rush', hitCount: 1, specialImpact: 'volt_snap' },
  poison: { archetype: 'melee_rush', hitCount: 1, specialImpact: 'venom_drip' },
  dark: { archetype: 'melee_rush', hitCount: 1, specialImpact: 'shadow_step_claw' },
  metal: {
    archetype: 'multi_strike',
    hitCount: 2,
    specialImpact: 'metal_xslash',
    colorOverride: { primary: '#78909c', secondary: '#e2e8f0', glow: '#fbbf24' },
  },

  // ระยะไกล 6 ธาตุ (Ranged)
  water: {
    archetype: 'projectile',
    hitCount: 1,
    projectileStyle: 'water_droplet',
    renderProjectileStyle: 'water_droplet',
    projectileCount: 1,
    specialImpact: 'water_splash_pop',
  },
  wind: {
    archetype: 'projectile',
    hitCount: 1,
    projectileStyle: 'crescent_blade',
    renderProjectileStyle: 'crescent_blade',
    projectileCount: 1,
  },
  ice: {
    archetype: 'projectile',
    hitCount: 1,
    projectileStyle: 'shard',
    renderProjectileStyle: 'shard',
    projectileCount: 1,
    specialImpact: 'ice_crystal_shatter',
  },
  plant: {
    archetype: 'projectile',
    hitCount: 1,
    projectileStyle: 'leaf_petal',
    renderProjectileStyle: 'leaf_petal',
    projectileCount: 2,
  },
  light: {
    archetype: 'beam_wave',
    hitCount: 1,
    beamKind: 'light_ray',
    renderBeamKind: 'light_ray',
  },
  psychic: {
    archetype: 'projectile',
    hitCount: 1,
    projectileStyle: 'spirit_pulse',
    renderProjectileStyle: 'spirit_pulse',
    projectileCount: 1,
  },
};

export const SKILL_VFX_PROFILES: Record<string, Partial<ActionVfxProfile>> = {
  // === 🔥 Fire (6) ===
  fire_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'orb', projectileCount: 1, renderProjectileStyle: 'fireball', specialImpact: 'fireball_triple_burst', colorOverride: { primary: '#ff5722', secondary: '#ffab00', glow: '#fffde7' } },
  fire_s2: { archetype: 'projectile', hitCount: 1, hitWeights: [1.0], projectileStyle: 'orb', projectileCount: 1, renderProjectileStyle: 'fireball', specialImpact: 'spark_ignition_pillar_single', colorOverride: { primary: '#f97316', secondary: '#dc2626', glow: '#ffffff' } },
  fire_m1: { archetype: 'multi_strike', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'flame_fang_triple_bite', colorOverride: { primary: '#ff3d00', secondary: '#ffab00', glow: '#fffde7' } },
  fire_m2: { archetype: 'support_aura', hitCount: 0, specialImpact: 'flame_armor', colorOverride: { primary: '#ff3d00', secondary: '#ff9100', glow: '#fff59d' } },
  fire_l: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'volcano', renderBeamKind: 'volcano', specialImpact: 'volcanic_eruption_triple_burst', colorOverride: { primary: '#ff5722', secondary: '#fbbf24', glow: '#fffde7' } },
  fire_aoe: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'flame_wave', renderBeamKind: 'flame_wave', specialImpact: 'army_scorching_flame_wave_aoe', colorOverride: { primary: '#f97316', secondary: '#dc2626', glow: '#fffbeb' } },

  // === 💧 Water (6) ===
  water_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'orb', projectileCount: 1, renderProjectileStyle: 'water_droplet', specialImpact: 'water_bullet_triple_burst', colorOverride: { primary: '#0284c7', secondary: '#22d3ee', glow: '#f0f9ff' } },
  water_s2: { archetype: 'projectile', hitCount: 1, hitWeights: [1.0], projectileStyle: 'orb', projectileCount: 1, renderProjectileStyle: 'water_droplet', specialImpact: 'flowing_aqua_drop_single_heal', colorOverride: { primary: '#0ea5e9', secondary: '#34d399', glow: '#ffffff' } },
  water_m1: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'wave', specialImpact: 'crashing_wave_triple_wash', colorOverride: { primary: '#0284c7', secondary: '#22d3ee', glow: '#f0f9ff' } },
  water_m2: { archetype: 'support_aura', hitCount: 0, specialImpact: 'water_veil', colorOverride: { primary: '#0288d1', secondary: '#4fc3f7', glow: '#e0f7fa' } },
  water_l: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'wave', renderBeamKind: 'tsunami', specialImpact: 'tsunami_wall_triple_surge', colorOverride: { primary: '#0369a1', secondary: '#2dd4bf', glow: '#f0f9ff' } },
  water_aoe: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'ocean_cleanse_triple_pulse', colorOverride: { primary: '#0ea5e9', secondary: '#2dd4bf', glow: '#f0f9ff' } },

  // === 🌪️ Wind (6 - โทนสีเทาเงิน/มรกตสำหรับใบมีดลมและพายุ) ===
  wind_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'crescent_blade', projectileCount: 1, renderProjectileStyle: 'crescent_blade', specialImpact: 'wind_blade_triple_cut', colorOverride: { primary: '#10b981', secondary: '#22d3ee', glow: '#fde047' } },
  wind_s2: { archetype: 'melee_rush', hitCount: 1, hitWeights: [1.0], specialImpact: 'graceful_breeze_slash_single_spd', colorOverride: { primary: '#10b981', secondary: '#38bdf8', glow: '#ffffff' } },
  wind_m1: { archetype: 'multi_strike', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'gale_claw_triple_rend', colorOverride: { primary: '#10b981', secondary: '#22d3ee', glow: '#fde047' } },
  wind_m2: { archetype: 'projectile', projectileStyle: 'crescent_blade', projectileCount: 1, renderProjectileStyle: 'crescent_blade' },
  wind_l: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'tornado', renderBeamKind: 'tornado', specialImpact: 'giant_whirlwind_triple_vortex', colorOverride: { primary: '#10b981', secondary: '#22d3ee', glow: '#fde047' } },
  wind_aoe: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'tornado', renderBeamKind: 'tornado', specialImpact: 'tempest_cyclone_aoe', colorOverride: { primary: '#10b981', secondary: '#38bdf8', glow: '#f8fafc' } },

  // === 🪨 Earth (6) ===
  earth_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'rock_boulder', projectileCount: 1, renderProjectileStyle: 'rock_boulder', specialImpact: 'rockfall_triple_shatter', colorOverride: { primary: '#92400e', secondary: '#f59e0b', glow: '#fde68a' } },
  earth_s2: { archetype: 'heavy_impact', hitCount: 1, hitWeights: [1.0], specialImpact: 'sturdy_stone_armor_single_slam', colorOverride: { primary: '#92400e', secondary: '#f59e0b', glow: '#ffffff' } },
  earth_m1: { archetype: 'multi_strike', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'earth_swallow_triple_crush', colorOverride: { primary: '#92400e', secondary: '#f59e0b', glow: '#fde68a' } },
  earth_m2: { archetype: 'heavy_impact', specialImpact: 'shield_bash', colorOverride: { primary: '#8d6e63', secondary: '#d7ccc8', glow: '#ffecb3' } },
  earth_l: { archetype: 'heavy_impact', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'pillar', renderBeamKind: 'quake_fissure', specialImpact: 'earthquake_triple_quake', colorOverride: { primary: '#92400e', secondary: '#f59e0b', glow: '#fde68a' } },
  earth_aoe: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'stone_bastion_aegis_triple_pulse', colorOverride: { primary: '#92400e', secondary: '#f59e0b', glow: '#fde68a' } },

  // === ⚡ Lightning (6 — แยก 5 รูปแบบสายฟ้าไม่ซ้ำกัน) ===
  lightning_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'bolt', projectileCount: 1, specialImpact: 'electric_spark_triple_jolt', colorOverride: { primary: '#facc15', secondary: '#38bdf8', glow: '#ffffff' } },
  lightning_s2: { archetype: 'beam_wave', hitCount: 1, hitWeights: [1.0], beamKind: 'beam', specialImpact: 'volt_overdrive_pierce_single', colorOverride: { primary: '#facc15', secondary: '#38bdf8', glow: '#ffffff' } },
  lightning_m1: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'lightning_chain', renderBeamKind: 'lightning_chain', specialImpact: 'lightning_chain_triple_bind', colorOverride: { primary: '#facc15', secondary: '#38bdf8', glow: '#ffffff' } },
  lightning_m2: { archetype: 'beam_wave', beamKind: 'lightning_charge_field', renderBeamKind: 'lightning_charge_field' },
  lightning_l: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'lightning', specialImpact: 'wrathful_lightning_triple_bolt', colorOverride: { primary: '#facc15', secondary: '#38bdf8', glow: '#ffffff' } },
  lightning_aoe: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'lightning_storm_strikes', renderBeamKind: 'lightning_storm_strikes', specialImpact: 'thunderstorm_barrage_aoe', colorOverride: { primary: '#facc15', secondary: '#38bdf8', glow: '#ffffff' } },

  // === ❄️ Ice (6) ===
  ice_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'shard', projectileCount: 1, renderProjectileStyle: 'snowflake', specialImpact: 'ice_shard_triple_shatter', colorOverride: { primary: '#22d3ee', secondary: '#0284c7', glow: '#f8fafc' } },
  ice_s2: { archetype: 'heavy_impact', hitCount: 1, hitWeights: [1.0], specialImpact: 'freezing_cryo_mist_single_burst', colorOverride: { primary: '#22d3ee', secondary: '#0284c7', glow: '#f8fafc' } },
  ice_m1: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'ice_lance', projectileCount: 1, renderProjectileStyle: 'ice_lance', specialImpact: 'ice_lance_triple_thrust', colorOverride: { primary: '#22d3ee', secondary: '#0284c7', glow: '#f8fafc' } },
  ice_m2: { archetype: 'support_aura', hitCount: 0, specialImpact: 'shield_bash', colorOverride: { primary: '#00acc1', secondary: '#80deea', glow: '#e0f7fa' } },
  ice_l: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'blizzard', renderBeamKind: 'blizzard', specialImpact: 'blizzard_vortex_triple_burst', colorOverride: { primary: '#22d3ee', secondary: '#0284c7', glow: '#f8fafc' } },
  ice_aoe: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'blizzard', renderBeamKind: 'blizzard', specialImpact: 'blizzard_domain_aoe', colorOverride: { primary: '#22d3ee', secondary: '#0284c7', glow: '#f8fafc' } },

  // === 🌿 Plant (6) ===
  plant_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'vine_drain', projectileCount: 1, renderProjectileStyle: 'vine_drain', renderBeamKind: 'siphon_tether', specialImpact: 'blood_vine_triple_drain', colorOverride: { primary: '#10b981', secondary: '#e11d48', glow: '#fb7185' } },
  plant_s2: { archetype: 'heavy_impact', hitCount: 1, hitWeights: [1.0], specialImpact: 'sprout_lance_regen_single', colorOverride: { primary: '#10b981', secondary: '#a3e635', glow: '#fde047' } },
  plant_m1: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'vine_snare', renderBeamKind: 'vine_snare', specialImpact: 'thorn_bind_triple_prison', colorOverride: { primary: '#10b981', secondary: '#a3e635', glow: '#fef08a' } },
  plant_m2: { archetype: 'projectile', projectileStyle: 'leaf_petal', projectileCount: 2, renderProjectileStyle: 'leaf_petal' },
  plant_l: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'vine_snare', renderBeamKind: 'vine_snare', specialImpact: 'devouring_forest_triple_crush', colorOverride: { primary: '#10b981', secondary: '#15803d', glow: '#bef264' } },
  plant_aoe: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'forest_pollen_revival_triple_pulse', colorOverride: { primary: '#10b981', secondary: '#a3e635', glow: '#fde047' } },

  // === ☠️ Poison (6) ===
  poison_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'poison_needle', projectileCount: 1, renderProjectileStyle: 'poison_needle', specialImpact: 'poison_needle_triple_sting', colorOverride: { primary: '#9333ea', secondary: '#a3e635', glow: '#f0fdf4' } },
  poison_s2: { archetype: 'projectile', hitCount: 1, hitWeights: [1.0], projectileStyle: 'orb', projectileCount: 1, specialImpact: 'acid_armor_mist_single_splash', colorOverride: { primary: '#9333ea', secondary: '#84cc16', glow: '#ffffff' } },
  poison_m1: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'toxic_cloud', renderBeamKind: 'toxic_cloud', specialImpact: 'weakening_mist_triple_corrode', colorOverride: { primary: '#7e22ce', secondary: '#a3e635', glow: '#ecfdf5' } },
  poison_m2: { archetype: 'multi_strike', hitCount: 2, specialImpact: 'fang_bite', colorOverride: { primary: '#8e24aa', secondary: '#69f0ae', glow: '#f3e5f5' } },
  poison_l: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'toxic_cloud', renderBeamKind: 'toxic_cloud', specialImpact: 'corrosive_poison_triple_acid', colorOverride: { primary: '#84cc16', secondary: '#7e22ce', glow: '#fef08a' } },
  poison_aoe: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], renderBeamKind: 'toxic_cloud', specialImpact: 'corrosive_miasma_triple_debuff', colorOverride: { primary: '#84cc16', secondary: '#7e22ce', glow: '#fef08a' } },

  // === 🌑 Dark (6) ===
  dark_s: { archetype: 'multi_strike', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'shadow_eclipse_claw', colorOverride: { primary: '#5b21b6', secondary: '#e879f9', glow: '#ffffff' } },
  dark_s2: { archetype: 'melee_rush', hitCount: 1, hitWeights: [1.0], specialImpact: 'shadow_siphon_claw_single', colorOverride: { primary: '#7c3aed', secondary: '#38bdf8', glow: '#ffffff' } },
  dark_m1: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'toxic_cloud', specialImpact: 'dark_blind_veil_triple_shroud', colorOverride: { primary: '#5b21b6', secondary: '#e879f9', glow: '#e1bee7' } },
  dark_m2: { archetype: 'multi_strike', hitCount: 2, renderBeamKind: 'siphon_tether' },
  dark_l: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'void_hole', renderBeamKind: 'void_hole', specialImpact: 'darkness_devour_triple_void', colorOverride: { primary: '#7c3aed', secondary: '#1e1b4b', glow: '#e879f9' } },
  dark_aoe: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'void_hole', renderBeamKind: 'void_hole', specialImpact: 'night_shadow_soul_devour_aoe', colorOverride: { primary: '#7c3aed', secondary: '#e879f9', glow: '#38bdf8' } },

  // === ✨ Light (6) ===
  light_s: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'beam', specialImpact: 'solar_halo_burst', colorOverride: { primary: '#f59e0b', secondary: '#38bdf8', glow: '#ffffff' } },
  light_s2: { archetype: 'projectile', hitCount: 1, hitWeights: [1.0], projectileStyle: 'orb', projectileCount: 1, specialImpact: 'pure_light_blessing_single_cleanse', colorOverride: { primary: '#f59e0b', secondary: '#38bdf8', glow: '#ffffff' } },
  light_m1: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'holy_judgement', renderBeamKind: 'holy_judgement', specialImpact: 'judgment_light_triple_seal', colorOverride: { primary: '#f59e0b', secondary: '#38bdf8', glow: '#ffffff' } },
  light_m2: { archetype: 'support_aura', hitCount: 0, specialImpact: 'shield_bash', colorOverride: { primary: '#fbc02d', secondary: '#fff59d', glow: '#ffffff' } },
  light_l: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'beam', renderBeamKind: 'holy_judgement', specialImpact: 'pure_radiance_triple_halo', colorOverride: { primary: '#f59e0b', secondary: '#fde047', glow: '#ffffff' } },
  light_aoe: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], renderBeamKind: 'holy_judgement', specialImpact: 'sacred_sunflare_blessing_triple_pulse', colorOverride: { primary: '#f59e0b', secondary: '#fde047', glow: '#ffffff' } },

  // === 🔮 Psychic (6 — แยกคลื่นพลังจิตไม่ซ้ำกัน) ===
  psychic_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'spirit_pulse', projectileCount: 1, renderProjectileStyle: 'spirit_pulse', specialImpact: 'mind_wave_triple_pulse', colorOverride: { primary: '#d946ef', secondary: '#22d3ee', glow: '#f8fafc' } },
  psychic_s2: { archetype: 'beam_wave', hitCount: 1, hitWeights: [1.0], beamKind: 'psychic_shockwave', specialImpact: 'psychic_veil_barrier_single_sp', colorOverride: { primary: '#d946ef', secondary: '#38bdf8', glow: '#ffffff' } },
  psychic_m1: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'helix_beam', renderBeamKind: 'helix_beam', specialImpact: 'death_gaze_beam_triple_shatter', colorOverride: { primary: '#c026d3', secondary: '#e11d48', glow: '#ffffff' } },
  psychic_m2: { archetype: 'beam_wave', beamKind: 'psychic_shockwave', renderBeamKind: 'psychic_shockwave' },
  psychic_l: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'helix_beam', renderBeamKind: 'helix_beam', specialImpact: 'world_shatter_psychic_triple_wave', colorOverride: { primary: '#d946ef', secondary: '#7c3aed', glow: '#ffffff' } },
  psychic_aoe: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'psychic_maelstrom', renderBeamKind: 'psychic_maelstrom', specialImpact: 'psychic_maelstrom_chaos_aoe', colorOverride: { primary: '#d946ef', secondary: '#7c3aed', glow: '#f8fafc' } },

  // === ⚙️ Metal (6) ===
  metal_s: { archetype: 'multi_strike', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'steel_blade_triple_slash', colorOverride: { primary: '#94a3b8', secondary: '#fbbf24', glow: '#f8fafc' } },
  metal_s2: { archetype: 'projectile', hitCount: 1, hitWeights: [1.0], projectileStyle: 'steel_spear', projectileCount: 1, renderProjectileStyle: 'steel_spear', specialImpact: 'shield_shatter_rivet_single', colorOverride: { primary: '#cbd5e1', secondary: '#f97316', glow: '#ffffff' } },
  metal_m1: { archetype: 'multi_strike', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'anvil_crush', renderBeamKind: 'anvil_crush', specialImpact: 'armor_hammer_triple_shatter', colorOverride: { primary: '#94a3b8', secondary: '#fbbf24', glow: '#f8fafc' } },
  metal_m2: { archetype: 'heavy_impact', specialImpact: 'shield_bash', colorOverride: { primary: '#78909c', secondary: '#e2e8f0', glow: '#fbbf24' } },
  metal_l: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'steel_spear', projectileCount: 2, renderProjectileStyle: 'steel_spear', renderBeamKind: 'anvil_crush', specialImpact: 'iron_earth_lance_triple_shatter', colorOverride: { primary: '#94a3b8', secondary: '#475569', glow: '#fbbf24' } },
  metal_aoe: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'saw_gear', projectileCount: 3, renderProjectileStyle: 'saw_gear', renderBeamKind: 'blade_tempest', specialImpact: 'mechanical_blade_tempest_aoe', colorOverride: { primary: '#cbd5e1', secondary: '#f59e0b', glow: '#f8fafc' } },

  // === 🥋 Martial (6 Neutral — 6 Bespoke Shapes) ===
  martial_s: { archetype: 'multi_strike', hitCount: 2, hitWeights: [0.35, 0.65], specialImpact: 'vital_point_punch_double_burst', colorOverride: { primary: '#dc2626', secondary: '#f59e0b', glow: '#ffffff' } },
  martial_s2: { archetype: 'melee_rush', hitCount: 2, hitWeights: [0.35, 0.65], specialImpact: 'guard_breaker_step_double_pierce', colorOverride: { primary: '#f59e0b', secondary: '#cbd5e1', glow: '#ffffff' } },
  martial_m1: { archetype: 'heavy_impact', hitCount: 2, hitWeights: [0.40, 0.60], specialImpact: 'earth_sweep_kick_root_double_slam', colorOverride: { primary: '#92400e', secondary: '#f59e0b', glow: '#ffffff' } },
  martial_m2: { archetype: 'heavy_impact', hitCount: 2, hitWeights: [0.40, 0.60], specialImpact: 'heart_shaker_palm_double_blast', colorOverride: { primary: '#f97316', secondary: '#dc2626', glow: '#ffffff' } },
  martial_l: { archetype: 'multi_strike', hitCount: 5, hitWeights: [0.12, 0.14, 0.16, 0.20, 0.38], specialImpact: 'demon_subduing_martial_five_hit', colorOverride: { primary: '#f59e0b', secondary: '#dc2626', glow: '#ffffff' } },
  martial_aoe: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'line_breaker_fist', renderBeamKind: 'line_breaker_fist', specialImpact: 'line_breaker_fist_aoe', colorOverride: { primary: '#f59e0b', secondary: '#fde047', glow: '#ffffff' } },

  // === 💚 Medical (6 Neutral — 6 Bespoke Shapes) ===
  medical_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'herb_bandage', projectileCount: 2, renderProjectileStyle: 'herb_bandage', specialImpact: 'herbal_bandage_siphon_triple_strike', colorOverride: { primary: '#10b981', secondary: '#fbbf24', glow: '#ffffff' } },
  medical_s2: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'orb', projectileCount: 1, specialImpact: 'aroma_revive_mist_triple_strike', colorOverride: { primary: '#10b981', secondary: '#38bdf8', glow: '#ffffff' } },
  medical_m1: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'silver_acupuncture', projectileCount: 3, renderProjectileStyle: 'silver_acupuncture', specialImpact: 'silver_needle_detox_triple_pierce', colorOverride: { primary: '#e2e8f0', secondary: '#10b981', glow: '#ffffff' } },
  medical_m2: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'divine_palm_revive_triple_pulse', colorOverride: { primary: '#10b981', secondary: '#f59e0b', glow: '#ffffff' } },
  medical_l: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'miracle_of_life_lotus_triple_pulse', colorOverride: { primary: '#10b981', secondary: '#38bdf8', glow: '#fde047' } },
  medical_aoe: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'life_harmonizing_elixir_triple_pulse', colorOverride: { primary: '#10b981', secondary: '#fbbf24', glow: '#ffffff' } },

  // === 🎭 Trick (6 Neutral — 6 Bespoke Non-Overlapping Shapes) ===
  trick_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'sand_blast', projectileCount: 2, renderProjectileStyle: 'sand_blast', specialImpact: 'blinding_sand_veil_triple_gust', colorOverride: { primary: '#eab308', secondary: '#b45309', glow: '#fef9c3' } },
  trick_s2: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'orb', projectileCount: 1, specialImpact: 'tempo_snare_hourglass_triple_bind', colorOverride: { primary: '#9333ea', secondary: '#f59e0b', glow: '#ffffff' } },
  trick_m1: { archetype: 'heavy_impact', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'armor_break_trap_triple_snap', colorOverride: { primary: '#cbd5e1', secondary: '#d97706', glow: '#a855f7' } },
  trick_m2: { archetype: 'heavy_impact', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'sapping_trick_drain_triple_cut', colorOverride: { primary: '#7e22ce', secondary: '#fbbf24', glow: '#ffffff' } },
  trick_l: { archetype: 'heavy_impact', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'phantom_kill_array_triple_ambush', colorOverride: { primary: '#6b21a8', secondary: '#cbd5e1', glow: '#ffffff' } },
  trick_aoe: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'confusion_smoke_bomb_triple_debuff', colorOverride: { primary: '#9333ea', secondary: '#fbbf24', glow: '#f8fafc' } },

  // === ⚡ Catalyst (6 Neutral — 6 Bespoke Shapes) ===
  catalyst_s: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'heartbeat_ecg', projectileCount: 1, renderProjectileStyle: 'heartbeat_ecg', specialImpact: 'pulse_stimulate_triple_surge', colorOverride: { primary: '#f97316', secondary: '#38bdf8', glow: '#ffffff' } },
  catalyst_s2: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'orb', projectileCount: 1, specialImpact: 'mind_focus_reticle_triple_lock', colorOverride: { primary: '#f59e0b', secondary: '#38bdf8', glow: '#ffffff' } },
  catalyst_m1: { archetype: 'projectile', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'overcharge_core', projectileCount: 2, renderProjectileStyle: 'overcharge_core', specialImpact: 'soul_overcharge_pierce_triple_burst', colorOverride: { primary: '#38bdf8', secondary: '#f59e0b', glow: '#ffffff' } },
  catalyst_m2: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'elemental_fusion_burst', renderBeamKind: 'elemental_fusion_burst', specialImpact: 'elemental_reaction_fusion_triple_blast', colorOverride: { primary: '#f97316', secondary: '#38bdf8', glow: '#ffffff' } },
  catalyst_l: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'bloodline_limit_berserk_triple_pulse', colorOverride: { primary: '#dc2626', secondary: '#f59e0b', glow: '#ffffff' } },
  catalyst_aoe: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'spirit_arousal_catalyst_triple_pulse', colorOverride: { primary: '#f97316', secondary: '#38bdf8', glow: '#ffffff' } },

  // === 📜 Secret (6 Neutral — 6 Bespoke Non-Overlapping Shapes) ===
  secret_s: { archetype: 'multi_strike', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], projectileStyle: 'alcohol_drop', renderProjectileStyle: 'alcohol_drop', specialImpact: 'sake_rain_drench_triple_splash', colorOverride: { primary: '#d97706', secondary: '#fde047', glow: '#fffbeb' } },
  secret_s2: { archetype: 'melee_rush', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'phantom_step_dispel_triple_cut', colorOverride: { primary: '#1e3a8a', secondary: '#38bdf8', glow: '#f8fafc' } },
  secret_m1: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'beam', specialImpact: 'yata_mirror_reflect_triple_flash', colorOverride: { primary: '#cbd5e1', secondary: '#d97706', glow: '#ffffff' } },
  secret_m2: { archetype: 'melee_rush', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'riposte_stance_triple_slash', colorOverride: { primary: '#f59e0b', secondary: '#dc2626', glow: '#ffffff' } },
  secret_m3: { archetype: 'beam_wave', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], beamKind: 'berserk_crimson_thunder', renderBeamKind: 'berserk_crimson_thunder', specialImpact: 'raging_thunder_cloud_triple_strike', colorOverride: { primary: '#6366f1', secondary: '#fde047', glow: '#f8fafc' } },
  secret_l: { archetype: 'melee_rush', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'secret_phantom_clone_triple_pulse', colorOverride: { primary: '#1e3a8a', secondary: '#38bdf8', glow: '#f8fafc' } },

  // === 🛡️ Defense (6 Neutral — 6 Bespoke Non-Overlapping Shapes) ===
  defense_s: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'golden_bell_aegis_triple_pulse', colorOverride: { primary: '#f59e0b', secondary: '#fde047', glow: '#ffffff' } },
  defense_s2: { archetype: 'heavy_impact', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'shield_bash_guard_triple_slam', colorOverride: { primary: '#cbd5e1', secondary: '#d97706', glow: '#ffffff' } },
  defense_m1: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'prism_elemental_null_triple_pulse', colorOverride: { primary: '#38bdf8', secondary: '#c084fc', glow: '#ffffff' } },
  defense_m2: { archetype: 'heavy_impact', hitCount: 3, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'armor_ram_concuss_triple_slam', colorOverride: { primary: '#cbd5e1', secondary: '#d97706', glow: '#ffffff' } },
  defense_l: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'iron_body_temper_triple_pulse', colorOverride: { primary: '#cbd5e1', secondary: '#d97706', glow: '#ffffff' } },
  defense_aoe: { archetype: 'support_aura', hitCount: 0, hitWeights: [0.25, 0.30, 0.45], specialImpact: 'iron_fortress_formation_triple_pulse', colorOverride: { primary: '#cbd5e1', secondary: '#d97706', glow: '#f8fafc' } },
};

const SIGNATURE_KEYWORD_PROFILES: Array<[RegExp, Partial<ActionVfxProfile>]> = [
  [/เก้าเศียร/, { archetype: 'multi_strike', hitCount: 9, specialImpact: 'hydra_nine_bite', colorOverride: { primary: '#16a34a', secondary: '#86efac', glow: '#f0fdf4' } }],
  [/เก้าหางสะกดวิญญาณ/, { archetype: 'multi_strike', hitCount: 9, specialImpact: 'nine_tails_foxfire_barrage', colorOverride: { primary: '#38bdf8', secondary: '#a855f7', glow: '#f5d0fe' } }],
  [/สามคมเคียววายุ/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'kamaitachi_soul_scythes', colorOverride: { primary: '#10b981', secondary: '#7dd3fc', glow: '#ffffff' } }],
  [/กำแพงปฐพี/, { archetype: 'heavy_impact', beamKind: 'quake_fissure', renderBeamKind: 'quake_fissure', specialImpact: 'xuanwu_earth_wall', colorOverride: { primary: '#d97706', secondary: '#fde68a', glow: '#fffbeb' } }],
  [/กำแพงธารน้ำแข็ง/, { archetype: 'heavy_impact', beamKind: 'blizzard', renderBeamKind: 'blizzard', specialImpact: 'yeti_ice_wall', colorOverride: { primary: '#0284c7', secondary: '#67e8f9', glow: '#f0f9ff' } }],
  [/ระบำ|เพลงเคียว|พริบตา|รุมทึ้ง|สามคม|ฟัน 3/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'triple_claw' }],
  [/เขี้ยวรัตติกาล/, { archetype: 'heavy_impact', beamKind: 'blizzard', renderBeamKind: 'blizzard', specialImpact: 'fenrir_glacial_jaws', colorOverride: { primary: '#0284c7', secondary: '#7dd3fc', glow: '#f0f9ff' } }],
  [/อาคมสมิงพรางดงกระโจนขย้ำคอ/, { archetype: 'multi_strike', hitCount: 2, specialImpact: 'weretiger_saming_pounce', colorOverride: { primary: '#16a34a', secondary: '#4ade80', glow: '#fde047' } }],
  [/เขี้ยวอุกกาบาตกลืนสุริยัน/, { archetype: 'multi_strike', hitCount: 2, specialImpact: 'skoll_meteor_bite', colorOverride: { primary: '#ef4444', secondary: '#fb923c', glow: '#fef08a' } }],
  [/อสุนีบาตเขี้ยวแสงผ่าจุดตาย/, { archetype: 'multi_strike', hitCount: 4, specialImpact: 'raiju_fang_triple_bolts', colorOverride: { primary: '#facc15', secondary: '#fde047', glow: '#ffffff' } }],
  [/เขี้ยว|ขย้ำ/, { archetype: 'melee_rush', specialImpact: 'fang_bite' }],
  [/เพลิงกัลป์สามเศียร/, { archetype: 'multi_strike', hitCount: 3, beamKind: 'chimera_flamethrower', renderBeamKind: 'chimera_flamethrower', colorOverride: { primary: '#ea580c', secondary: '#fde047', glow: '#fffbeb' } }],
  [/เพลิงอมตะ/, { archetype: 'beam_wave', beamKind: 'flame_wave', renderBeamKind: 'flame_wave', specialImpact: 'phoenix_heatwave', colorOverride: { primary: '#ea580c', secondary: '#fde047', glow: '#fffbeb' } }],
  [/แสงสุริยะพิพากษา/, { archetype: 'beam_wave', beamKind: 'beam', renderBeamKind: 'holy_judgement', specialImpact: 'solar_diagonal_judgement', colorOverride: { primary: '#f59e0b', secondary: '#fef08a', glow: '#ffffff' } }],
  [/มหาทัณฑ์สวรรค์อัสนีบาตมังกรศักดิ์สิทธิ์/, { archetype: 'heavy_impact', specialImpact: 'azure_dragon_sky_bolt', colorOverride: { primary: '#0ea5e9', secondary: '#38bdf8', glow: '#e0f2fe' } }],
  [/ลำแสง|มหาทัณฑ์|แสงสุริยัน|รำแพน/, { archetype: 'beam_wave', beamKind: 'beam', renderBeamKind: 'holy_judgement' }],
  [/มหาอัสนีบาต/, { archetype: 'beam_wave', beamKind: 'lightning', renderBeamKind: 'lightning', specialImpact: 'thunderbird_sky_bolt', colorOverride: { primary: '#eab308', secondary: '#fef08a', glow: '#ffffff' } }],
  [/มหาเสียงกลองอสูรอัสนีบาตสะกดทัพ/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'kui_thunder_drum_barrage', colorOverride: { primary: '#eab308', secondary: '#c084fc', glow: '#fef08a' } }],
  [/อัสนีสมบัติสวรรค์ปัดเป่าเคราะห์/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'pixiu_celestial_ward', colorOverride: { primary: '#eab308', secondary: '#fef08a', glow: '#ffffff' } }],
  [/สายฟ้า|อัสนี|ฟ้าผ่า|อสุนี/, { archetype: 'beam_wave', beamKind: 'lightning' }],
  [/มหาสึนามิ/, { archetype: 'beam_wave', beamKind: 'wave', renderBeamKind: 'tsunami', specialImpact: 'leviathan_mega_tsunami', colorOverride: { primary: '#0284c7', secondary: '#38bdf8', glow: '#e0f2fe' } }],
  [/คลื่นจิตอสูรเมฆาทมิฬสะกดชีพ/, { archetype: 'heavy_impact', specialImpact: 'nue_phantom_cloud_curse', colorOverride: { primary: '#9333ea', secondary: '#c084fc', glow: '#ef4444' } }],
  [/สึนามิ|คลื่น|มหาสมุทร/, { archetype: 'beam_wave', beamKind: 'wave', renderBeamKind: 'tsunami' }],
  [/มหาสมุทรนาคราชกลืนมหาพิภพ/, { archetype: 'multi_strike', hitCount: 2, specialImpact: 'naga_serpent_deluge', colorOverride: { primary: '#0ea5e9', secondary: '#5eead4', glow: '#e0f2fe' } }],
  [/อัสนีบาตคชสารสะท้านปฐพี/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'erawan_thunder_stomp', colorOverride: { primary: '#facc15', secondary: '#fef08a', glow: '#ffffff' } }],
  [/พฤกษากระดองหนามสยบปฐพี/, { archetype: 'multi_strike', hitCount: 2, specialImpact: 'tarasque_thorn_quake', colorOverride: { primary: '#16a34a', secondary: '#86efac', glow: '#dcfce7' } }],
  [/ก้ามยักษ์ตัดพิภพปล่อยไอพิษ/, { archetype: 'multi_strike', hitCount: 2, specialImpact: 'karkinos_venom_pincer', colorOverride: { primary: '#a855f7', secondary: '#84cc16', glow: '#f5d0fe' } }],
  [/พิพากษากลืนวิญญาณใต้พิภพ/, { archetype: 'multi_strike', hitCount: 2, specialImpact: 'ammut_soul_judgement', colorOverride: { primary: '#7e22ce', secondary: '#f43f5e', glow: '#fde047' } }],
  [/คำรามก้องแสงสุริยะศักดิ์สิทธิ์/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'nemean_solar_roar', colorOverride: { primary: '#fbbf24', secondary: '#fef08a', glow: '#ffffff' } }],
  [/มิติมายากลืนฝันร้ายคืนชีพ/, { archetype: 'multi_strike', hitCount: 2, specialImpact: 'baku_nightmare_vortex', colorOverride: { primary: '#c084fc', secondary: '#67e8f9', glow: '#f5d0fe' } }],
  [/ปราการขนทองอมตะ/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'gullinbursti_golden_aegis', colorOverride: { primary: '#fbbf24', secondary: '#fef08a', glow: '#fffbeb' } }],
  [/ปฐพีนิรันดร์สคารับคืนชีพ/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'scarab_earth_rebirth', colorOverride: { primary: '#10b981', secondary: '#fde047', glow: '#fef9c3' } }],
  [/มหาบทเพลงไซเรนกล่อมสมุทร/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'siren_ocean_hymn', colorOverride: { primary: '#2dd4bf', secondary: '#38bdf8', glow: '#fef08a' } }],
  [/ขนนกวิเศษพฤกษาโอสถแห่งซีมูร์ก/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'simurgh_elixir_feathers', colorOverride: { primary: '#34d399', secondary: '#fde047', glow: '#fef9c3' } }],
  [/สุริยันสามไตรภพนำทัพสู่ชัย/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'yatagarasu_solar_triumph', colorOverride: { primary: '#f97316', secondary: '#fde047', glow: '#ffffff' } }],
  [/ปีกหิมะพิสุทธิ์ดูดซับมลทินนิรันดร์/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'caladrius_pure_cleanse', colorOverride: { primary: '#bae6fd', secondary: '#7dd3fc', glow: '#ffffff' } }],
  [/พฤกษาชีพนิรันดร์แห่งแกะสวรรค์/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'barometz_blooming_sanctuary', colorOverride: { primary: '#22c55e', secondary: '#fde047', glow: '#f472b6' } }],
  [/โอสถทองกลั่นพิษคืนอายุวัฒนะ/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'jin_chan_elixir_stream', colorOverride: { primary: '#eab308', secondary: '#34d399', glow: '#fef08a' } }],
  [/เขาศักดิ์สิทธิ์บริสุทธิ์พิทักษ์ภพ/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'unicorn_aegis_dome', colorOverride: { primary: '#fde047', secondary: '#fef9c3', glow: '#ffffff' } }],
  [/บัญชานางพญามดรุมทัพและฟื้นฟูรัง/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'queen_ant_colony_revival', colorOverride: { primary: '#4ade80', secondary: '#fde047', glow: '#fef9c3' } }],
  [/กางปีกสกัดมหาวายุ/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'ziz_spiral_cyclone', colorOverride: { primary: '#14b8a6', secondary: '#5eead4', glow: '#f0fdfa' } }],
  [/กรงเล็บเหมันต์ปลิดวิญญาณ/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'wendigo_frost_beast_claws', colorOverride: { primary: '#38bdf8', secondary: '#e0f2fe', glow: '#ffffff' } }],
  [/หมึกทมิฬหนวดอสูรฉุดลงเหวลึก/, { archetype: 'multi_strike', hitCount: 5, specialImpact: 'kraken_tentacle_frenzy', colorOverride: { primary: '#0369a1', secondary: '#38bdf8', glow: '#e0f2fe' } }],
  [/ปีกรัตติกาลบั่นเศียรสูบวิญญาณ/, { archetype: 'heavy_impact', specialImpact: 'camazotz_nightwing_slam', colorOverride: { primary: '#9333ea', secondary: '#f43f5e', glow: '#fecdd3' } }],
  [/มหาญาณทิพย์กิเลนพิพากษา/, { archetype: 'heavy_impact', specialImpact: 'qilin_celestial_judgement', colorOverride: { primary: '#fbbf24', secondary: '#fef08a', glow: '#ffffff' } }],
  [/มหาเนตรศิลาสาปนิรันดร์/, { archetype: 'heavy_impact', specialImpact: 'catoblepas_petrify_gaze', colorOverride: { primary: '#7e22ce', secondary: '#a855f7', glow: '#e9d5ff' } }],
  [/วังวนคาริบดิสกลืนห้วงสมุทร/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'charybdis_abyssal_maelstrom', colorOverride: { primary: '#0284c7', secondary: '#38bdf8', glow: '#e0f2fe' } }],
  [/พญาปีกนิรันดร์กาลเหมันต์สะกดชีพ/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'hraesvelgr_eternal_blizzard', colorOverride: { primary: '#38bdf8', secondary: '#bae6fd', glow: '#ffffff' } }],
  [/ค่ายกลไพรสณฑ์ใบไม้สะกดนิทรา/, { archetype: 'multi_strike', hitCount: 2, specialImpact: 'bakedanuki_forest_slumber', colorOverride: { primary: '#22c55e', secondary: '#fde047', glow: '#bbf7d0' } }],
  [/แสงศักดิ์สิทธิ์เฟิ่งหวงสะกดหมื่นอสูร/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'fenghuang_divine_radiance', colorOverride: { primary: '#facc15', secondary: '#fb923c', glow: '#ffffff' } }],
  [/วายุสลาตันฉีกนภา/, { archetype: 'multi_strike', hitCount: 3, projectileStyle: 'crescent_blade', renderProjectileStyle: 'crescent_blade', specialImpact: 'garuda_wind_blades', colorOverride: { primary: '#14b8a6', secondary: '#fef08a', glow: '#ffffff' } }],
  [/พายุสวรรค์ปีกเพกาซัสสลายค่ายกล/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'pegasus_celestial_tempest', colorOverride: { primary: '#2dd4bf', secondary: '#fde047', glow: '#ffffff' } }],
  [/พายุม่านผึ้งคลั่งสับสนมรณะ/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'queen_bee_venom_swarm', colorOverride: { primary: '#a855f7', secondary: '#fde047', glow: '#f5d0fe' } }],
  [/พายุ|วาตภัย|ลม|เฉือน|มีด/, { archetype: 'beam_wave', beamKind: 'tornado', renderProjectileStyle: 'crescent_blade' }],
  [/ห่าเข็มพิษ/, { archetype: 'multi_strike', hitCount: 3, projectileStyle: 'poison_needle', renderProjectileStyle: 'poison_needle', specialImpact: 'manticore_venom_whip', colorOverride: { primary: '#9333ea', secondary: '#c084fc', glow: '#faf5ff' } }],
  [/ลูกไฟ|กระสุน|ศร|เข็มพิษ|ขนหนาม|ฝูงค้างคาว/, { archetype: 'projectile', projectileCount: 3 }],
  [/พสุธากัมปนาท/, { archetype: 'multi_strike', hitCount: 3, beamKind: 'quake_fissure', renderBeamKind: 'quake_fissure', specialImpact: 'behemoth_rockslide', colorOverride: { primary: '#ea580c', secondary: '#fbbf24', glow: '#ffffff' } }],
  [/ถล่ม|แผ่นดิน|พสุธา|พุ่งชน|อุ้งตีน|บดกระดูก|ภูเขา/, { archetype: 'heavy_impact', renderBeamKind: 'quake_fissure' }],
  [/เพลิงทมิฬทาร์ทารัส|เพลิงทมิฬ/, { archetype: 'multi_strike', hitCount: 3, projectileStyle: 'fireball', renderProjectileStyle: 'fireball', specialImpact: 'cerberus_black_hellfire', colorOverride: { primary: '#14041d', secondary: '#ef4444', glow: '#a855f7' } }],
  [/เนตรมรณะ|พิษอเวจี/, { archetype: 'beam_wave', beamKind: 'toxic_cloud', renderBeamKind: 'toxic_cloud', specialImpact: 'basilisk_poison_swamp', colorOverride: { primary: '#7e22ce', secondary: '#c084fc', glow: '#f3e8ff' } }],
  [/อเวจีคราสพญางูสาปนิรันดร์/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'apophis_eclipse_serpent', colorOverride: { primary: '#9333ea', secondary: '#f43f5e', glow: '#e879f9' } }],
  [/งานเลี้ยงฝูงแมลงวันอเวจี/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'beelzebub_plague_flies', colorOverride: { primary: '#65a30d', secondary: '#9333ea', glow: '#ef4444' } }],
  [/ความมืด|อเวจี|ดูดกลืน|เงา/, { archetype: 'beam_wave', beamKind: 'void_hole' }],
  [/จิต|สะกด/, { archetype: 'beam_wave', beamKind: 'helix_beam' }],
  [/ห่าฝนขนนกสัมฤทธิ์/, { archetype: 'multi_strike', hitCount: 6, specialImpact: 'stymphalian_bronze_rain', colorOverride: { primary: '#d97706', secondary: '#fbbf24', glow: '#fef3c7' } }],
  [/ใบเลื่อยฉีกสมุทร/, { archetype: 'multi_strike', hitCount: 6, hitWeights: [0.11, 0.11, 0.12, 0.12, 0.2, 0.34], specialImpact: 'sawfish_ocean_rending_sawblade', colorOverride: { primary: '#0284c7', secondary: '#cbd5e1', glow: '#22d3ee' } }],
  [/ห่าฝนขนนก|ใบเลื่อย|จักรกล|คมเขี้ยวสีเงิน/, { archetype: 'projectile', projectileStyle: 'saw_gear', projectileCount: 3, renderProjectileStyle: 'saw_gear', renderBeamKind: 'blade_tempest' }],
  [/เขาดาบ|หอกเหล็ก|กรงเล็บเหล็ก|จะงอยเหล็ก/, { archetype: 'projectile', projectileStyle: 'steel_spear', projectileCount: 2, renderProjectileStyle: 'steel_spear' }],
  [/คำรามราชันย์ปลุกขวัญ/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'lion_king_rally_roar', colorOverride: { primary: '#d97706', secondary: '#ef4444', glow: '#a855f7' } }],
  [/ระบำลูกไฟเก้ามายา/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'fox_nine_illusion_fireballs', colorOverride: { primary: '#f97316', secondary: '#e879f9', glow: '#fef08a' } }],
  [/อุ้งตีนกริสลี่ถล่มผา/, { archetype: 'multi_strike', hitCount: 2, specialImpact: 'grizzly_cliff_paw_crush', colorOverride: { primary: '#b45309', secondary: '#f59e0b', glow: '#fef08a' } }],
  [/เพลงเคียวอัสนีสังหาร/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'mantis_thunder_scythe_song', colorOverride: { primary: '#38bdf8', secondary: '#a855f7', glow: '#ffffff' } }],
  [/เหล็กในมรณะสังหารรัง/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'hornet_lethal_stinger_hive_buster', colorOverride: { primary: '#f59e0b', secondary: '#9333ea', glow: '#fde047' } }],
  [/เขี้ยวทมิฬขย้ำวิญญาณ/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'panther_dark_fang_soul_bite', colorOverride: { primary: '#1e0a33', secondary: '#9333ea', glow: '#e9d5ff' } }],
  [/ขากรรไกรฉลามขาวขย้ำสมุทร/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.3, 0.2, 0.35], specialImpact: 'shark_great_white_jaws', colorOverride: { primary: '#0284c7', secondary: '#38bdf8', glow: '#ffffff' } }],
  [/กรงเล็บสังหารสะบั้นลม/, { archetype: 'multi_strike', hitCount: 5, hitWeights: [0.16, 0.2, 0.14, 0.14, 0.36], specialImpact: 'cassowary_wind_rend_talon', colorOverride: { primary: '#10b981', secondary: '#38bdf8', glow: '#ffffff' } }],
  [/มหาอุ้งตีนถล่มขั้วโลก/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.32, 0.22, 0.28], specialImpact: 'polar_bear_arctic_paw_smash', colorOverride: { primary: '#38bdf8', secondary: '#1d4ed8', glow: '#ffffff' } }],
  [/บาทาสวรรค์สะท้านสุริยะทองคำ/, { archetype: 'multi_strike', hitCount: 5, hitWeights: [0.15, 0.2, 0.15, 0.15, 0.35], specialImpact: 'akhal_teke_celestial_solar_hoof', colorOverride: { primary: '#eab308', secondary: '#f59e0b', glow: '#ffffff' } }],
  [/กรงเล็บจิตระเบิดประสาท/, { archetype: 'multi_strike', hitCount: 5, hitWeights: [0.16, 0.2, 0.14, 0.14, 0.36], specialImpact: 'harpy_mind_shattering_talons', colorOverride: { primary: '#8b5cf6', secondary: '#ec4899', glow: '#22d3ee' } }],
  [/ปราการหินถล่มทลาย/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.32, 0.22, 0.28], specialImpact: 'rhino_crumbling_stone_bastion', colorOverride: { primary: '#92400e', secondary: '#f59e0b', glow: '#fde68a' } }],
  [/หมูป่าเพลิงทะลวงทัพ/, { archetype: 'multi_strike', hitCount: 5, hitWeights: [0.16, 0.2, 0.14, 0.14, 0.36], specialImpact: 'wild_boar_vanguard_charge', colorOverride: { primary: '#ea580c', secondary: '#f59e0b', glow: '#fef08a' } }],
  [/ฮิปโปคลื่นพสุธาทะลวง/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.3, 0.22, 0.3], specialImpact: 'hippo_earth_surging_breakthrough', colorOverride: { primary: '#92400e', secondary: '#f59e0b', glow: '#fde68a' } }],
  [/เตะสกัดพายุคลั่ง/, { archetype: 'multi_strike', hitCount: 5, hitWeights: [0.15, 0.2, 0.15, 0.15, 0.35], specialImpact: 'ostrich_frenzied_gale_kick', colorOverride: { primary: '#34d399', secondary: '#38bdf8', glow: '#ffffff' } }],
  [/งาเหมันต์ทลายธารน้ำแข็ง/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.28, 0.22, 0.32], specialImpact: 'walrus_glacier_frost_tusks', colorOverride: { primary: '#22d3ee', secondary: '#1d4ed8', glow: '#ffffff' } }],
  [/มหาเกราะกระดูกเขาอัสนีบาตพุ่งชน/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.28, 0.22, 0.32], specialImpact: 'african_buffalo_thunder_horn_charge', colorOverride: { primary: '#eab308', secondary: '#38bdf8', glow: '#ffffff' } }],
  [/มหาคลื่นจิตธาราคุ้มภัย/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.26, 0.22, 0.34], specialImpact: 'manatee_psyche_tide_wave', colorOverride: { primary: '#22d3ee', secondary: '#c084fc', glow: '#ffffff' } }],
  [/มหาพสุธาไผ่พันลำ/, { archetype: 'multi_strike', hitCount: 5, hitWeights: [0.14, 0.14, 0.18, 0.22, 0.32], specialImpact: 'panda_bamboo_coil_strike', colorOverride: { primary: '#16a34a', secondary: '#f59e0b', glow: '#fef08a' } }],
  [/ปราการหินทมิฬขย้ำวิญญาณ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.26, 0.22, 0.34], specialImpact: 'stonefish_obsidian_soul_rend', colorOverride: { primary: '#18181b', secondary: '#9333ea', glow: '#d8b4fe' } }],
  [/มหาคลื่นกระแทกอเวจีใต้สมุทร/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.26, 0.22, 0.34], specialImpact: 'sperm_whale_abyssal_shockwave', colorOverride: { primary: '#1e1b4b', secondary: '#1d4ed8', glow: '#22d3ee' } }],
  [/เกราะแสงศักดิ์สิทธิ์ไบซันเทวะ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.28, 0.20, 0.34], specialImpact: 'white_bison_sacred_aegis', colorOverride: { primary: '#fbbf24', secondary: '#7dd3fc', glow: '#ffffff' } }],
  [/กรามเหล็กสะบั้นปฐพี/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.30, 0.20, 0.32], specialImpact: 'snapping_turtle_earth_iron_jaws', colorOverride: { primary: '#94a3b8', secondary: '#d97706', glow: '#fbbf24' } }],
  [/สายฟ้าโฉบเวหา/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'eagle_aerial_thunderbolt_dive', colorOverride: { primary: '#facc15', secondary: '#22d3ee', glow: '#ffffff' } }],
  [/พายุโฉบเพเรกรินผ่าเวหา/, { archetype: 'multi_strike', hitCount: 5, hitWeights: [0.15, 0.15, 0.15, 0.20, 0.35], specialImpact: 'falcon_peregrine_gale_dive', colorOverride: { primary: '#22d3ee', secondary: '#10b981', glow: '#ffffff' } }],
  [/พิษกระสุนเพลิงปลิดชีพ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'bullet_ant_incendiary_execution', colorOverride: { primary: '#f97316', secondary: '#a855f7', glow: '#fde047' } }],
  [/เขี้ยวออร์กาฉีกสมุทร/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'orca_ocean_rending_fangs', colorOverride: { primary: '#1e1b4b', secondary: '#22d3ee', glow: '#ffffff' } }],
  [/คมเขี้ยวพสุธาปลิดชีพ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'perentie_earth_fang_execution', colorOverride: { primary: '#d97706', secondary: '#b45309', glow: '#fde68a' } }],
  [/โฉบสังหารยอดเรือนไพร/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'clouded_leopard_canopy_pounce', colorOverride: { primary: '#10b981', secondary: '#f59e0b', glow: '#f8fafc' } }],
  [/หางมัจจุราชแทงวิญญาณ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'deathstalker_reaper_soul_pierce', colorOverride: { primary: '#9333ea', secondary: '#22c55e', glow: '#e9d5ff' } }],
  [/โผนขย้ำจากยอดผาเยือกแข็ง/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'snow_leopard_frozen_crag_maul', colorOverride: { primary: '#22d3ee', secondary: '#1d4ed8', glow: '#f8fafc' } }],
  [/เงาพยัคฆ์ขย้ำกะโหลกปลิดชีพ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'jaguar_skull_crushing_execution', colorOverride: { primary: '#7e22ce', secondary: '#f59e0b', glow: '#fef08a' } }],
  [/ศรสุริยันดิ่งพิฆาตไจร์ฟอลคอน/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'gyrfalcon_solar_arrow_dive', colorOverride: { primary: '#fbbf24', secondary: '#f97316', glow: '#ffffff' } }],
  [/รัดรึงคลื่นจิตกลืนวิญญาณ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'anaconda_soul_devouring_coil', colorOverride: { primary: '#9333ea', secondary: '#10b981', glow: '#e9d5ff' } }],
  [/ลูกเตะกรงเล็บเหล็ก/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'secretary_bird_iron_talon_kick', colorOverride: { primary: '#e2e8f0', secondary: '#d97706', glow: '#ffffff' } }],
  [/รำแพนแสงสะกดสมรภูมิ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.24, 0.26, 0.32], specialImpact: 'peacock_hypnotizing_fan', colorOverride: { primary: '#14b8a6', secondary: '#a855f7', glow: '#fbbf24' } }],
  [/สึนามิน้ำแข็งถล่มสมรภูมิ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.24, 0.26, 0.32], specialImpact: 'sea_lion_ice_tsunami_crush', colorOverride: { primary: '#22d3ee', secondary: '#1d4ed8', glow: '#f8fafc' } }],
  [/เพลิงลาวากลืนสังหาร/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'komodo_magma_devour', colorOverride: { primary: '#dc2626', secondary: '#f97316', glow: '#fef08a' } }],
  [/มรสุมสายใยมรณะ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'jellyfish_tentacle_maelstrom', colorOverride: { primary: '#a855f7', secondary: '#22d3ee', glow: '#ec4899' } }],
  [/ไซโคลนมหาวาตภัย/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'condor_cataclysmic_cyclone', colorOverride: { primary: '#10b981', secondary: '#22d3ee', glow: '#f8fafc' } }],
  [/มหาแผ่นดินไหวสะท้านภพ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'elephant_mega_earthquake', colorOverride: { primary: '#c2410c', secondary: '#fbbf24', glow: '#fef3c7' } }],
  [/มหาพฤกษาทลายภพ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'orangutan_world_great_tree', colorOverride: { primary: '#10b981', secondary: '#92400e', glow: '#fbbf24' } }],
  [/มหาฉมวกมรณะดับประสาท/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'cone_snail_death_harpoon', colorOverride: { primary: '#9333ea', secondary: '#22c55e', glow: '#67e8f9' } }],
  [/มหาพายุหมึกรัตติกาลล้างบัฟ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'vampire_squid_ink_tempest', colorOverride: { primary: '#7e22ce', secondary: '#9f1239', glow: '#22d3ee' } }],
  [/มหาทัณฑ์อัสนี 860 โวลต์ถล่มสมรภูมิ/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.24, 0.26, 0.32], specialImpact: 'electric_eel_860v_judgment', colorOverride: { primary: '#facc15', secondary: '#38bdf8', glow: '#ffffff' } }],
  [/คำรามสุริยะพิพากษา/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.18, 0.24, 0.26, 0.32], specialImpact: 'white_lion_solar_judgment_roar', colorOverride: { primary: '#fbbf24', secondary: '#f97316', glow: '#ffffff' } }],
  [/จะงอยเหล็กสยบนิ่ง/, { archetype: 'multi_strike', hitCount: 4, hitWeights: [0.15, 0.20, 0.25, 0.40], specialImpact: 'shoebill_stilling_iron_beak', colorOverride: { primary: '#e2e8f0', secondary: '#d97706', glow: '#ffffff' } }],
  [/เพลิงอสูรโลหะหลอมเหลว/, { archetype: 'multi_strike', hitCount: 5, specialImpact: 'khalkotauroi_flame_combo', colorOverride: { primary: '#ef4444', secondary: '#fde047', glow: '#ffffff' } }],
  [/ปริศนาตรวนเหล็กนิรันดร์/, { archetype: 'multi_strike', hitCount: 2, specialImpact: 'iron_sphinx_eternal_shackles', colorOverride: { primary: '#94a3b8', secondary: '#c084fc', glow: '#e2e8f0' } }],
  [/เพลิงโลหะทลายปฐพี/, { archetype: 'multi_strike', hitCount: 3, specialImpact: 'fafnir_molten_metal_quake', colorOverride: { primary: '#f59e0b', secondary: '#ef4444', glow: '#fef08a' } }],
  [/ลูกตุ้มหางเหล็ก|ค้อน|ตรวนเหล็ก|เพลิงโลหะ|หมัดกระสุน/, { archetype: 'heavy_impact', beamKind: 'anvil_crush', renderBeamKind: 'anvil_crush' }],
  [/ตราชั่งสมดุลโลหะศักดิ์สิทธิ์/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'thoth_metallic_aegis', colorOverride: { primary: '#eab308', secondary: '#e2e8f0', glow: '#ffffff' } }],
  [/ปราการสัมฤทธิ์|ม้วนหนาม|เกราะเกล็ด|เขื่อนปราการ|ตราชั่งสมดุล/, { archetype: 'support_aura', hitCount: 0, specialImpact: 'shield_bash' }],
];

function inferBeamKindFromElement(element?: string): BeamWaveKind {
  const e = (element || 'neutral').toLowerCase();
  if (e === 'lightning' || e === 'electric') return 'lightning';
  if (e === 'fire') return 'volcano';
  if (e === 'water') return 'tsunami';
  if (e === 'wind') return 'tornado';
  if (e === 'earth') return 'quake_fissure';
  if (e === 'ice') return 'blizzard';
  if (e === 'plant') return 'vine_snare';
  if (e === 'poison') return 'toxic_cloud';
  if (e === 'dark') return 'void_hole';
  if (e === 'psychic') return 'helix_beam';
  if (e === 'light') return 'holy_judgement';
  if (e === 'metal') return 'blade_tempest';
  return 'wave';
}

export type ActionVfxInput = { actionType: TurnEvent['actionType'] } & Partial<
  Pick<
    TurnEvent,
    'skillId' | 'skillElement' | 'actionName' | 'damage' | 'isMiss' | 'isBlocked' | 'isArmorBreak' | 'targetScope'
  >
>;

/**
 * จำแนกรูปแบบการออกท่าและเอฟเฟกต์ (Phase 2 Choreography + 90 Skill Profiles + 12-Element Normal Attacks) จากข้อมูล TurnEvent จริง
 */
export function classifyActionVfxProfile(ev: ActionVfxInput, actorElement?: string): ActionVfxProfile {
  const isAttack =
    ev.actionType === 'normal' ||
    (ev.damage ?? 0) > 0 ||
    Boolean(ev.isMiss) ||
    Boolean(ev.isBlocked) ||
    Boolean(ev.isArmorBreak);

  if (ev.actionType === 'normal') {
    const rawElem = (actorElement || ev.skillElement || 'neutral').toLowerCase();
    const normElem = rawElem === 'electric' ? 'lightning' : rawElem;
    const preset = NORMAL_ATTACK_VFX_PROFILES[normElem];
    if (preset) {
      return {
        archetype: preset.archetype ?? 'melee_rush',
        hitCount: preset.hitCount ?? 1,
        isBasic: true,
        projectileStyle: preset.projectileStyle,
        projectileCount: preset.projectileCount,
        beamKind: preset.beamKind,
        renderProjectileStyle: preset.renderProjectileStyle,
        renderBeamKind: preset.renderBeamKind,
        specialImpact: preset.specialImpact,
        colorOverride: preset.colorOverride,
      };
    }
    return { archetype: 'melee_rush', hitCount: 1, isBasic: true };
  }

  if (ev.skillId && SKILL_VFX_PROFILES[ev.skillId]) {
    const preset = SKILL_VFX_PROFILES[ev.skillId];
    let resolvedArchetype: ActionVfxArchetype;
    if (!isAttack) {
      resolvedArchetype = 'support_aura';
    } else if (preset.archetype === 'support_aura') {
      // หากสกิลสายเสริมพลังเกิดทำดาเมจจริง ให้สลับไปเล่นเอฟเฟกต์โจมตีของธาตุนั้นแทน
      if (preset.renderBeamKind || preset.beamKind) {
        resolvedArchetype = 'beam_wave';
      } else if (preset.renderProjectileStyle || preset.projectileStyle) {
        resolvedArchetype = 'projectile';
      } else {
        resolvedArchetype = 'melee_rush';
      }
    } else {
      resolvedArchetype = preset.archetype ?? 'melee_rush';
    }
    return {
      archetype: resolvedArchetype,
      hitCount: !isAttack ? 0 : Math.max(1, preset.hitCount ?? 1),
      hitWeights: preset.hitWeights,
      projectileStyle: preset.projectileStyle,
      projectileCount: preset.projectileCount,
      beamKind: preset.beamKind,
      renderProjectileStyle: preset.renderProjectileStyle,
      renderBeamKind: preset.renderBeamKind,
      specialImpact: preset.specialImpact,
      colorOverride: preset.colorOverride,
    };
  }

  if (!isAttack) {
    return { archetype: 'support_aura', hitCount: 0 };
  }

  if (ev.actionType === 'signature' && ev.actionName) {
    for (const [pattern, preset] of SIGNATURE_KEYWORD_PROFILES) {
      if (pattern.test(ev.actionName)) {
        return {
          archetype: preset.archetype ?? 'melee_rush',
          hitCount: preset.hitCount ?? 1,
          hitWeights: preset.hitWeights,
          projectileStyle: preset.projectileStyle,
          projectileCount: preset.projectileCount,
          beamKind: preset.beamKind ?? inferBeamKindFromElement(ev.skillElement),
          renderProjectileStyle: preset.renderProjectileStyle,
          renderBeamKind: preset.renderBeamKind,
          specialImpact: preset.specialImpact,
          colorOverride: preset.colorOverride,
        };
      }
    }
    return { archetype: 'melee_rush', hitCount: 1 };
  }

  if (ev.skillId?.endsWith('_aoe') || ev.targetScope === 'all_enemies') {
    return {
      archetype: 'beam_wave',
      hitCount: 1,
      beamKind: inferBeamKindFromElement(ev.skillElement),
    };
  }

  if (
    ev.skillId?.startsWith('martial_') ||
    ev.skillId?.startsWith('defense_') ||
    ev.skillId?.startsWith('trick_')
  ) {
    return { archetype: 'melee_rush', hitCount: 1 };
  }

  return {
    archetype: 'projectile',
    hitCount: 1,
  };
}

/**
 * ตรวจสอบว่าเป็นการโจมตีระยะประชิด (Melee Rush) หรือท่าร่ายเวท/สกิลธาตุระยะไกล
 */
export function isMeleeAttackEvent(ev: ActionVfxInput, actorElement?: string): boolean {
  const arch = classifyActionVfxProfile(ev, actorElement).archetype;
  return arch === 'melee_rush' || arch === 'heavy_impact' || arch === 'multi_strike';
}

/**
 * คำนวณระยะพุ่งเข้าปะทะและทิศทางกระเด็นถอยจากพิกัดจริงบนหน้าจอของสไปรต์ทั้งสองฝั่ง
 */
export function computeDynamicLungeOffset(
  attBox: HTMLElement | null,
  defBox: HTMLElement | null,
  options: {
    attSide?: 'A' | 'B';
    isMelee?: boolean;
    isSignature?: boolean;
    isCrit?: boolean;
  } = {}
): DynamicLungeOffset {
  const defaultDir: 1 | -1 = options.attSide === 'B' ? -1 : 1;
  const heavy = Boolean(options.isCrit || options.isSignature);

  const attFrame =
    attBox && typeof attBox.querySelector === 'function'
      ? attBox.querySelector<HTMLElement>('.unit-sprite-frame') || attBox
      : attBox;
  const defFrame =
    defBox && typeof defBox.querySelector === 'function'
      ? defBox.querySelector<HTMLElement>('.unit-sprite-frame') || defBox
      : defBox;

  if (
    attFrame &&
    defFrame &&
    typeof attFrame.getBoundingClientRect === 'function' &&
    typeof defFrame.getBoundingClientRect === 'function'
  ) {
    const aRect = attFrame.getBoundingClientRect();
    const dRect = defFrame.getBoundingClientRect();
    if (aRect.width > 0 && dRect.width > 0) {
      const aCx = aRect.left + aRect.width / 2;
      const aCy = aRect.top + aRect.height / 2;
      const dCx = dRect.left + dRect.width / 2;
      const dCy = dRect.top + dRect.height / 2;
      const dx = dCx - aCx;
      const dy = dCy - aCy;
      const dirX: 1 | -1 = dx >= 0 ? 1 : -1;
      const stopGap = (aRect.width + dRect.width) * 0.44;
      const rawAdvance = Math.max(48, Math.abs(dx) - stopGap);

      let advance: number;
      if (options.isMelee) {
        advance = Math.min(185, rawAdvance);
      } else if (options.isSignature) {
        advance = Math.max(64, Math.min(130, rawAdvance * 0.56));
      } else {
        advance = Math.max(44, Math.min(76, rawAdvance * 0.34));
      }

      return {
        lungeX: Math.round(advance * dirX),
        lungeY: Math.round(Math.max(-60, Math.min(60, dy * 0.55))),
        dirX,
        recoilX: dirX * (heavy ? 22 : 14),
        recoilRot: dirX * (heavy ? 8 : 5),
      };
    }
  }

  const fallbackAdvance = options.isMelee ? 88 : options.isSignature ? 72 : 52;
  return {
    lungeX: defaultDir * fallbackAdvance,
    lungeY: 0,
    dirX: defaultDir,
    recoilX: defaultDir * (heavy ? 22 : 14),
    recoilRot: defaultDir * (heavy ? 8 : 5),
  };
}

/**
 * แสดงท่าเอียงตัวหลบหลีก (Dodge Step / Evade) เมื่อการโจมตีพลาดเป้า (MISS)
 */
export function triggerDodgeEvade(
  targetOrId: HTMLElement | string | null | undefined,
  recoilX = 24,
  durationMs = 340
): HTMLElement | null {
  if (!targetOrId) return null;
  const el = resolveTargetElement(targetOrId);
  if (!el) return null;

  if (el.style && typeof el.style.setProperty === 'function') {
    el.style.setProperty('--recoil-x', `${Math.round(recoilX * 1.35)}px`);
  }
  el.classList.remove('is-dodging');
  void el.offsetWidth;
  el.classList.add('is-dodging');

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    el.classList.remove('is-dodging');
    if (el.style && typeof el.style.removeProperty === 'function') {
      el.style.removeProperty('--recoil-x');
    }
  }, durationMs);

  return el;
}

/**
 * แสดงเอฟเฟกต์สั่นสะเทือนเวทีต่อสู้อย่างรุนแรงสำหรับคริติคอลและท่าไม้ตาย (Heavy Critical Shake)
 */
export function triggerHeavyCritShake(
  stageOrId?: HTMLElement | string | null,
  durationMs = 520,
  dirX: 1 | -1 = 1,
  flashColor = '#ffeb3b'
): HTMLElement | null {
  const stage = resolveTargetElement(stageOrId || 'arena-stage');
  if (!stage) return null;

  if (stage.style && typeof stage.style.setProperty === 'function') {
    stage.style.setProperty('--shake-x', `${dirX * 14}px`);
  }
  stage.classList.remove('heavy-crit-shake', 'screen-shake');
  void stage.offsetWidth;
  stage.classList.add('heavy-crit-shake');
  arenaCanvas.triggerScreenFlash(flashColor, 0.34);

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    stage.classList.remove('heavy-crit-shake');
  }, durationMs);

  return stage;
}

/**
 * แสดงเอฟเฟกต์สถานะ CC ลงบนตัวละคร (CC Status Action Overlay)
 * รองรับ: burn, freeze, stun, sleep, poison, bleed, confuse, petrify, shield, silence, taunt, blind
 */
export function triggerStatusCCOverlay(
  targetOrId: HTMLElement | string,
  statusType: string,
  durationMs = 800
): HTMLElement | null {
  const el = resolveTargetElement(targetOrId);
  if (!el || el.classList.contains('is-ko')) return null;

  const fxClass = getCombatFxClassForStatus(statusType);
  if (!fxClass) return null;

  // ค้นหากรอบ Sprite Frame ภายใน หรือใช้ตัว element เองหากไม่มี
  const frame = el.querySelector<HTMLElement>('.unit-sprite-frame') || el;

  // ล้างโอเวอร์เลย์เดิมที่มีประเภทเดียวกัน
  const existing = frame.querySelector(`.unit-fx-overlay.${fxClass}`);
  if (existing) {
    existing.remove();
  }

  if (typeof document === 'undefined') return null;

  const overlay = document.createElement('div');
  overlay.className = `unit-fx-overlay ${fxClass}`;
  frame.appendChild(overlay);

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    overlay.remove();
  }, durationMs);

  return overlay;
}

export type PersistentStatusKey =
  | 'freeze'
  | 'petrify'
  | 'sleep'
  | 'stun'
  | 'paralysis'
  | 'confusion'
  | 'silence'
  | 'root'
  | 'blind'
  | 'burn'
  | 'poison'
  | 'bleed'
  | 'curse'
  | 'fire_skin'
  | 'ice_skin'
  | 'iron_body'
  | 'golden_bell_shield'
  | 'elemental_ward'
  | 'energy_coat'
  | 'shield'
  | 'iron_fortress'
  | 'taunt'
  | 'counter_stance'
  | 'yata_mirror'
  | 'shadow_clone'
  | 'berserk'
  | 'regen'
  | 'wine_mist'
  | 'vulnerable'
  | 'slow'
  | 'raging_thunder'
  | 'bee_swarm'
  | 'ant_swarm'
  | 'spirit_orb'
  | 'stat_up_offense'
  | 'stat_up_defense'
  | 'stat_up_speed'
  | 'stat_down_defense'
  | 'stat_down_generic'
  | 'item_buff_fury'
  | 'item_buff_ironbark'
  | 'item_buff_zephyr'
  | 'item_buff_purity'
  | 'item_buff'
  | 'campaign_enrage';

const PERSISTENT_SHIELD_PRIORITY: readonly PersistentStatusKey[] = [
  'iron_body',
  'golden_bell_shield',
  'elemental_ward',
  'energy_coat',
  'shield',
];

const PERSISTENT_STANCE_PRIORITY: readonly PersistentStatusKey[] = [
  'yata_mirror',
  'shadow_clone',
  'counter_stance',
  'berserk',
];

const PERSISTENT_TACTICAL_DEBUFF_PRIORITY: readonly PersistentStatusKey[] = [
  'taunt',
  'wine_mist',
  'raging_thunder',
  'vulnerable',
  'slow',
];

const PERSISTENT_CC_PRIORITY: readonly PersistentStatusKey[] = [
  'freeze',
  'petrify',
  'sleep',
  'stun',
  'paralysis',
  'confusion',
  'silence',
  'root',
  'blind',
];

const PERSISTENT_DOT_PRIORITY: readonly PersistentStatusKey[] = [
  'burn',
  'poison',
  'bleed',
  'curse',
];

const PERSISTENT_BODY_PRIORITY: readonly PersistentStatusKey[] = [
  ...PERSISTENT_CC_PRIORITY,
  ...PERSISTENT_DOT_PRIORITY,
  'berserk',
  'shadow_clone',
  'iron_body',
];

function mapEffectTypeToPersistentKey(type: string): PersistentStatusKey | null {
  const key = (type || '').toLowerCase();
  switch (key) {
    case 'freeze':
      return 'freeze';
    case 'stone_curse':
    case 'petrify':
      return 'petrify';
    case 'sleep':
      return 'sleep';
    case 'stun':
      return 'stun';
    case 'paralysis':
    case 'paralyze':
      return 'paralysis';
    case 'confusion':
    case 'confuse':
      return 'confusion';
    case 'silence':
      return 'silence';
    case 'root':
      return 'root';
    case 'blind':
      return 'blind';
    case 'burn':
    case 'hellfire':
    case 'blaze':
      return 'burn';
    case 'poison':
    case 'venom':
      return 'poison';
    case 'bleed':
      return 'bleed';
    case 'death_curse':
    case 'curse':
      return 'curse';
    case 'fire_skin':
      return 'fire_skin';
    case 'ice_skin':
      return 'ice_skin';
    case 'iron_body':
      return 'iron_body';
    case 'golden_bell_shield':
      return 'golden_bell_shield';
    case 'elemental_ward':
      return 'elemental_ward';
    case 'energy_coat':
      return 'energy_coat';
    case 'shield':
      return 'shield';
    case 'iron_fortress':
      return 'iron_fortress';
    case 'taunt':
      return 'taunt';
    case 'counter_stance':
      return 'counter_stance';
    case 'yata_mirror':
      return 'yata_mirror';
    case 'shadow_clone':
      return 'shadow_clone';
    case 'berserk':
      return 'berserk';
    case 'regen':
    case 'regen_pct':
      return 'regen';
    case 'wine_mist':
      return 'wine_mist';
    case 'vulnerable':
      return 'vulnerable';
    case 'slow':
      return 'slow';
    case 'raging_thunder':
      return 'raging_thunder';
    case 'bee_swarm':
      return 'bee_swarm';
    case 'ant_swarm':
      return 'ant_swarm';
    case 'spirit_orb':
      return 'spirit_orb';
    case 'buff_atk':
    case 'buff_cri':
    case 'buff_ab':
    case 'buff_hit':
      return 'stat_up_offense';
    case 'buff_def':
    case 'buff_block':
      return 'stat_up_defense';
    case 'buff_spd':
    case 'buff_flee':
      return 'stat_up_speed';
    case 'debuff_def':
      return 'stat_down_defense';
    case 'debuff_atk':
    case 'debuff_spd':
    case 'debuff_cri':
    case 'debuff_hit':
    case 'debuff':
      return 'stat_down_generic';
    case 'item_buff_fury':
      return 'item_buff_fury';
    case 'item_buff_ironbark':
      return 'item_buff_ironbark';
    case 'item_buff_zephyr':
      return 'item_buff_zephyr';
    case 'item_buff_purity':
      return 'item_buff_purity';
    case 'campaign_enrage':
      return 'campaign_enrage';
    default:
      return null;
  }
}

export function resolvePersistentStatusVisuals(
  effects?: ActiveEffect[] | null,
  isKo = false
): {
  bodyStatus: PersistentStatusKey | null;
  overlayKeys: PersistentStatusKey[];
  beeStacks: number;
  antStacks: number;
  spiritOrbStacks: number;
  signature: string;
} {
  if (isKo || !effects || effects.length === 0) {
    return { bodyStatus: null, overlayKeys: [], beeStacks: 0, antStacks: 0, spiritOrbStacks: 0, signature: '' };
  }
  const activeSet = new Set<PersistentStatusKey>();
  let beeStacks = 0;
  let antStacks = 0;
  let spiritOrbStacks = 0;
  for (const ef of effects) {
    if (ef.duration <= 0) continue;
    const mapped = mapEffectTypeToPersistentKey(ef.type);
    if (mapped) activeSet.add(mapped);
    if (ef.type === 'bee_swarm') {
      beeStacks = Math.max(beeStacks, Math.min(3, Math.max(1, ef.stacks ?? 1)));
    } else if (ef.type === 'ant_swarm') {
      antStacks = Math.max(antStacks, Math.min(3, Math.max(1, ef.stacks ?? 1)));
    } else if (ef.type === 'spirit_orb') {
      spiritOrbStacks = Math.max(spiritOrbStacks, Math.min(4, Math.max(1, ef.stacks ?? 1)));
    }
  }
  if (activeSet.size === 0) {
    return { bodyStatus: null, overlayKeys: [], beeStacks: 0, antStacks: 0, spiritOrbStacks: 0, signature: '' };
  }

  const bodyStatus = PERSISTENT_BODY_PRIORITY.find(k => activeSet.has(k)) || null;
  const primaryCc = PERSISTENT_CC_PRIORITY.find(k => activeSet.has(k)) || null;
  const primaryDot = PERSISTENT_DOT_PRIORITY.find(k => activeSet.has(k)) || null;
  const primaryShield = PERSISTENT_SHIELD_PRIORITY.find(k => activeSet.has(k)) || null;
  const primaryStance = PERSISTENT_STANCE_PRIORITY.find(k => activeSet.has(k)) || null;
  const primaryTacticalDebuff = PERSISTENT_TACTICAL_DEBUFF_PRIORITY.find(k => activeSet.has(k)) || null;
  const overlayKeys: PersistentStatusKey[] = [];
  if (activeSet.has('fire_skin')) overlayKeys.push('fire_skin');
  if (activeSet.has('ice_skin')) overlayKeys.push('ice_skin');
  if (activeSet.has('iron_fortress')) overlayKeys.push('iron_fortress');
  if (primaryShield) overlayKeys.push(primaryShield);
  if (primaryStance) overlayKeys.push(primaryStance);
  if (activeSet.has('regen')) overlayKeys.push('regen');
  if (activeSet.has('bee_swarm')) overlayKeys.push('bee_swarm');
  if (activeSet.has('ant_swarm')) overlayKeys.push('ant_swarm');
  if (activeSet.has('spirit_orb')) overlayKeys.push('spirit_orb');
  if (activeSet.has('stat_up_offense')) overlayKeys.push('stat_up_offense');
  if (activeSet.has('stat_up_defense')) overlayKeys.push('stat_up_defense');
  if (activeSet.has('stat_up_speed')) overlayKeys.push('stat_up_speed');
  if (activeSet.has('stat_down_defense')) overlayKeys.push('stat_down_defense');
  if (activeSet.has('stat_down_generic')) overlayKeys.push('stat_down_generic');
  if (activeSet.has('item_buff_fury')) overlayKeys.push('item_buff_fury');
  if (activeSet.has('item_buff_ironbark')) overlayKeys.push('item_buff_ironbark');
  if (activeSet.has('item_buff_zephyr')) overlayKeys.push('item_buff_zephyr');
  if (activeSet.has('item_buff_purity')) overlayKeys.push('item_buff_purity');
  if (activeSet.has('item_buff')) overlayKeys.push('item_buff');
  if (activeSet.has('campaign_enrage')) overlayKeys.push('campaign_enrage');
  if (primaryCc) overlayKeys.push(primaryCc);
  if (primaryDot) overlayKeys.push(primaryDot);
  if (primaryTacticalDebuff) overlayKeys.push(primaryTacticalDebuff);

  return {
    bodyStatus,
    overlayKeys,
    beeStacks,
    antStacks,
    spiritOrbStacks,
    signature: `${bodyStatus || ''}|${overlayKeys.join(',')}|b${beeStacks}|a${antStacks}|s${spiritOrbStacks}`,
  };
}

function renderSingleStatusLoopMarkup(
  key: PersistentStatusKey,
  counts?: { beeStacks?: number; antStacks?: number; spiritOrbStacks?: number }
): string {
  switch (key) {
    case 'freeze':
      return `
        <div class="status-loop-fx status-loop-freeze" aria-hidden="true">
          <svg class="sl-ice-svg" viewBox="0 0 120 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Ground frost crust gripping feet -->
            <path d="M12 114 L24 103 L44 107 L60 101 L78 107 L98 102 L110 114 L96 121 L60 124 L24 121 Z"
                  fill="rgba(30, 58, 138, 0.56)" stroke="#0c2440" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M18 113 L30 106 L52 109 L68 105 L90 108 L104 113 L88 118 L60 120 L32 118 Z"
                  fill="rgba(56, 189, 248, 0.62)"/>
            <path d="M24 111 L44 108 L60 104 L76 108 L96 110"
                  stroke="rgba(248, 250, 252, 0.9)" stroke-width="1.8" stroke-linecap="round"/>

            <!-- Main jagged crystalline ice block (clear interior for sprite readability) -->
            <polygon points="24,108 14,72 19,34 38,13 62,8 88,16 104,38 107,76 96,108"
                     fill="rgba(186, 230, 253, 0.13)" stroke="#0c2440" stroke-width="2.4" stroke-linejoin="round"/>

            <!-- Deep shadow-indigo outer thick facets (right & lower rim) -->
            <polygon points="88,16 104,38 107,76 96,108 86,98 92,68 90,38 78,24"
                     fill="rgba(30, 58, 138, 0.40)"/>
            <polygon points="24,108 36,97 86,98 96,108"
                     fill="rgba(30, 58, 138, 0.44)"/>

            <!-- Crystal ice-blue left & upper bevel facets -->
            <polygon points="19,34 38,13 62,8 58,20 38,24 29,44 26,74 36,97 24,108 14,72"
                     fill="rgba(56, 189, 248, 0.34)"/>
            <polygon points="62,8 88,16 78,24 58,20"
                     fill="rgba(103, 232, 249, 0.46)"/>

            <!-- Luminous glacial-cyan diagonal specular sheen across crystal face -->
            <polygon points="29,44 46,23 56,22 33,58"
                     fill="rgba(224, 242, 254, 0.42)"/>
            <polygon points="82,56 93,42 93,56 80,74"
                     fill="rgba(103, 232, 249, 0.30)"/>

            <!-- Pure frost-white crisp rim highlights -->
            <polyline points="17,68 21,35 39,15 62,10 85,17"
                      stroke="rgba(248, 250, 252, 0.94)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <polyline points="29,44 38,24 58,20"
                      stroke="rgba(240, 249, 255, 0.72)" stroke-width="1.3" stroke-linecap="round"/>

            <!-- Angular protruding frost crystal clusters (bottom-left, bottom-right, upper-right) -->
            <polygon points="10,104 6,78 19,70 28,96 22,110"
                     fill="rgba(103, 232, 249, 0.68)" stroke="#0c2440" stroke-width="2" stroke-linejoin="round"/>
            <polygon points="10,104 19,70 28,96 22,110"
                     fill="rgba(30, 58, 138, 0.32)"/>
            <line x1="9" y1="81" x2="18" y2="73" stroke="#f8fafc" stroke-width="1.4" stroke-linecap="round"/>

            <polygon points="94,109 92,84 109,74 114,98 104,112"
                     fill="rgba(56, 189, 248, 0.72)" stroke="#0c2440" stroke-width="2" stroke-linejoin="round"/>
            <polygon points="94,109 109,74 114,98 104,112"
                     fill="rgba(30, 58, 138, 0.38)"/>
            <line x1="95" y1="85" x2="107" y2="77" stroke="#f8fafc" stroke-width="1.4" stroke-linecap="round"/>

            <polygon points="92,28 107,18 111,34 99,42"
                     fill="rgba(103, 232, 249, 0.74)" stroke="#0c2440" stroke-width="1.8" stroke-linejoin="round"/>
            <line x1="95" y1="27" x2="105" y2="21" stroke="#f8fafc" stroke-width="1.2" stroke-linecap="round"/>

            <!-- Crisp internal white fracture lines ready for shatter -->
            <g class="sl-ice-cracks" stroke="rgba(248, 250, 252, 0.9)" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="86,18 78,30 84,39 74,47"/>
              <line x1="78" y1="30" x2="69" y2="33"/>
              <polyline points="22,86 32,78 30,68 38,63"/>
              <line x1="32" y1="78" x2="41" y2="82"/>
              <polyline points="62,10 60,21 67,27"/>
            </g>
          </svg>

          <!-- Continuous drifting sub-zero mist wisps flowing downward from ice edges -->
          <span class="sl-ice-mist m1"></span>
          <span class="sl-ice-mist m2"></span>
          <span class="sl-ice-mist m3"></span>

          <!-- Four-point sparkling ice glints twinkling intermittently across facets -->
          <svg class="sl-ice-glint g1" viewBox="0 0 24 24" fill="none"><path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="#f8fafc" stroke="#0284c7" stroke-width="1.2"/></svg>
          <svg class="sl-ice-glint g2" viewBox="0 0 24 24" fill="none"><path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.2"/></svg>
          <svg class="sl-ice-glint g3" viewBox="0 0 24 24" fill="none"><path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="#f8fafc" stroke="#0369a1" stroke-width="1.2"/></svg>
          <svg class="sl-ice-glint g4" viewBox="0 0 24 24" fill="none"><path d="M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z" fill="#bae6fd" stroke="#0c4a6e" stroke-width="1.2"/></svg>
        </div>
      `;
    case 'petrify':
      return `
        <div class="status-loop-fx status-loop-petrify" aria-hidden="true">
          <svg class="sl-stone-svg" viewBox="0 0 120 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Cracked stone base gripping tightly beneath feet -->
            <path d="M10 112 L22 100 L42 103 L60 98 L80 103 L100 99 L111 112 L98 122 L60 125 L22 122 Z"
                  fill="#475569" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M15 111 L26 102 L44 105 L60 100 L78 105 L96 102 L106 111 L90 116 L60 118 L30 116 Z"
                  fill="#64748b"/>
            <polyline points="24,104 42,106 60,101 78,106 96,103"
                      stroke="#cbd5e1" stroke-width="1.6" stroke-linecap="round"/>

            <!-- Semi-transparent stone crust framing the central character silhouette -->
            <polygon points="22,104 14,76 17,44 29,24 46,16 74,16 92,25 104,46 106,78 97,104"
                     fill="rgba(100, 116, 139, 0.14)" stroke="#1e293b" stroke-width="2" stroke-dasharray="10 4 16 4" stroke-linejoin="round"/>

            <!-- Left jagged granite plate & mossy-gray petrification cuff -->
            <polygon points="10,106 7,78 16,56 26,60 24,84 34,98 24,110"
                     fill="#64748b" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
            <polygon points="10,106 16,56 24,84 24,110"
                     fill="#334155" opacity="0.65"/>
            <polygon points="16,56 26,60 22,72 13,68"
                     fill="#94a3b8"/>
            <path d="M12 88 L19 84 L23 90 L16 95 Z" fill="#6b7280" opacity="0.7"/>

            <!-- Right jagged granite plate & petrification cuff -->
            <polygon points="96,110 87,98 95,82 93,58 105,54 113,78 108,106"
                     fill="#64748b" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
            <polygon points="96,110 95,82 105,54 113,78 108,106"
                     fill="#334155" opacity="0.7"/>
            <polygon points="93,58 105,54 108,66 96,70"
                     fill="#cbd5e1" opacity="0.78"/>

            <!-- Upper shoulder cracked stone shards -->
            <polygon points="19,38 28,22 44,17 39,28 27,36"
                     fill="#64748b" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
            <line x1="22" y1="33" x2="38" y2="21" stroke="#cbd5e1" stroke-width="1.3" stroke-linecap="round"/>

            <polygon points="77,17 94,23 102,40 91,36 82,26"
                     fill="#475569" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>
            <line x1="80" y1="20" x2="94" y2="27" stroke="#94a3b8" stroke-width="1.3" stroke-linecap="round"/>

            <!-- Jagged dark fracture lines across base & rock plates -->
            <g stroke="#0f172a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="38,105 46,113 42,120"/>
              <polyline points="74,104 68,112 75,119"/>
              <polyline points="16,74 22,82 18,92"/>
              <polyline points="103,72 96,81 102,93"/>
            </g>

            <!-- Faint glowing dark-violet & dull-amber curse runes flickering inside cracks -->
            <g class="sl-stone-runes-violet" stroke="#a855f7" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="38,105 46,113 42,120"/>
              <polyline points="16,74 22,82 18,92"/>
              <path d="M27 28 L31 24 L35 28" />
            </g>
            <g class="sl-stone-runes-amber" stroke="#d97706" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="74,104 68,112 75,119"/>
              <polyline points="103,72 96,81 102,93"/>
              <path d="M84 24 L89 27 L86 32" />
            </g>
          </svg>

          <!-- Subtle wispy stone-curse miasma curling slowly upward from outer edges -->
          <span class="sl-stone-miasma m1"></span>
          <span class="sl-stone-miasma m2"></span>

          <!-- Tiny falling pebble crumbs and dusty gray particles drifting downward -->
          <span class="sl-stone-crumb c1"></span>
          <span class="sl-stone-crumb c2"></span>
          <span class="sl-stone-crumb c3"></span>
          <span class="sl-stone-crumb c4"></span>
        </div>
      `;
    case 'sleep':
      return `
        <div class="status-loop-fx status-loop-sleep" aria-hidden="true">
          <!-- Translucent iridescent sleep bubble pulsing softly -->
          <svg class="sl-sleep-bubble" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="21" cy="21" r="16.5" fill="rgba(196, 181, 253, 0.34)" stroke="#2e1f5e" stroke-width="2.2"/>
            <path d="M9 17 A13.5 13.5 0 0 1 28 9 A15 15 0 0 0 12 22 Z" fill="rgba(125, 211, 252, 0.62)"/>
            <path d="M10 28 A14 14 0 0 0 33 25 A15.5 15.5 0 0 1 13 33 Z" fill="rgba(49, 46, 129, 0.36)"/>
            <path d="M12.5 14.5 C14.5 11.2, 18.2 9.8, 22 10.2" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
            <circle cx="11.5" cy="19" r="1.6" fill="#ffffff"/>
          </svg>

          <!-- Delicate glowing crescent moon motif -->
          <svg class="sl-sleep-moon" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19.5 4.5 C12.5 4.2 6.8 9.8 7 16.6 C7.2 22.8 12.8 26.8 19.2 25 C21.4 24.4 23.2 23 24.2 21.4 C20.4 22.2 16.4 20.1 15.4 16.4 C14.4 12.6 16.1 8.4 19.5 4.5 Z"
                  fill="#fef08a" stroke="#2e1f5e" stroke-width="2" stroke-linejoin="round"/>
            <path d="M16.2 7.2 C12.5 9.2 10.4 13.2 10.8 17.2" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
          </svg>

          <!-- Stylized rounded 2D cel-shaded "Z" letters ascending in a rhythmic S-curve wave -->
          <span class="sl-zzz z1">
            <svg viewBox="0 0 32 32" fill="none"><path d="M7 8 H25 L10 24 H25" stroke="#2e1f5e" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 8 H25 L10 24 H25" stroke="#ddd6fe" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 7.2 H21.5" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/></svg>
          </span>
          <span class="sl-zzz z2">
            <svg viewBox="0 0 32 32" fill="none"><path d="M7 8 H25 L10 24 H25" stroke="#2e1f5e" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 8 H25 L10 24 H25" stroke="#c4b5fd" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 7.2 H21.5" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/></svg>
          </span>
          <span class="sl-zzz z3">
            <svg viewBox="0 0 32 32" fill="none"><path d="M7 8 H25 L10 24 H25" stroke="#2e1f5e" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 8 H25 L10 24 H25" stroke="#bae6fd" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M8.5 7.2 H21.5" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/></svg>
          </span>

          <!-- Tiny twinkling four-point night stars -->
          <svg class="sl-sleep-star s1" viewBox="0 0 20 20" fill="none"><path d="M10 1 L12.2 7.8 L19 10 L12.2 12.2 L10 19 L7.8 12.2 L1 10 L7.8 7.8 Z" fill="#fef08a" stroke="#312e81" stroke-width="1.1"/></svg>
          <svg class="sl-sleep-star s2" viewBox="0 0 20 20" fill="none"><path d="M10 1 L12.2 7.8 L19 10 L12.2 12.2 L10 19 L7.8 12.2 L1 10 L7.8 7.8 Z" fill="#ffffff" stroke="#4f46e5" stroke-width="1.1"/></svg>
          <svg class="sl-sleep-star s3" viewBox="0 0 20 20" fill="none"><path d="M10 1 L12.2 7.8 L19 10 L12.2 12.2 L10 19 L7.8 12.2 L1 10 L7.8 7.8 Z" fill="#e0f2fe" stroke="#312e81" stroke-width="1.1"/></svg>

          <!-- Drifting lavender-blue drowsy dust motes -->
          <span class="sl-sleep-mote d1"></span>
          <span class="sl-sleep-mote d2"></span>
          <span class="sl-sleep-mote d3"></span>
        </div>
      `;
    case 'stun':
      return `
        <div class="status-loop-fx status-loop-stun" aria-hidden="true">
          <div class="sl-stun-ring">
            <!-- Back & mid translucent cream-gold motion-trail ring + subtle spiral dizzy lines -->
            <svg class="sl-stun-trail-svg" viewBox="0 0 120 44" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Outer translucent cream motion-trail ellipse -->
              <ellipse cx="60" cy="22" rx="50" ry="13"
                       stroke="rgba(254, 249, 195, 0.72)" stroke-width="3.2"/>
              <ellipse cx="60" cy="22" rx="50" ry="13"
                       stroke="rgba(251, 191, 36, 0.85)" stroke-width="1.5" stroke-dasharray="18 10 8 10" stroke-linecap="round"/>
              <!-- Subtle inner spiral dizzy lines -->
              <path class="sl-stun-dizzy-arc" d="M26 22 C32 14, 88 14, 94 22 C88 29, 36 29, 34 23 C36 18, 82 18, 84 22"
                    stroke="rgba(254, 243, 199, 0.56)" stroke-width="1.4" stroke-linecap="round"/>
            </svg>

            <!-- 4 chunky cel-shaded golden stars orbiting with front/back depth layering -->
            <span class="sl-stun-star st1">
              <svg viewBox="0 0 28 28" fill="none"><path d="M14 2 L17.6 9.6 L26 10.7 L19.8 16.5 L21.4 24.8 L14 20.8 L6.6 24.8 L8.2 16.5 L2 10.7 L10.4 9.6 Z" fill="#fde047" stroke="#5c2800" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 20.8 L21.4 24.8 L19.8 16.5 L26 10.7 L16.2 14.5 Z" fill="#f59e0b" opacity="0.68"/><path d="M14 4.2 L15.5 9.8 L12.2 10.4 Z" fill="#ffffff"/></svg>
            </span>
            <span class="sl-stun-star st2">
              <svg viewBox="0 0 28 28" fill="none"><path d="M14 2 L17.6 9.6 L26 10.7 L19.8 16.5 L21.4 24.8 L14 20.8 L6.6 24.8 L8.2 16.5 L2 10.7 L10.4 9.6 Z" fill="#fef08a" stroke="#5c2800" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 20.8 L21.4 24.8 L19.8 16.5 L26 10.7 L16.2 14.5 Z" fill="#f59e0b" opacity="0.62"/><path d="M14 4.2 L15.5 9.8 L12.2 10.4 Z" fill="#ffffff"/></svg>
            </span>
            <span class="sl-stun-star st3">
              <svg viewBox="0 0 28 28" fill="none"><path d="M14 2 L17.6 9.6 L26 10.7 L19.8 16.5 L21.4 24.8 L14 20.8 L6.6 24.8 L8.2 16.5 L2 10.7 L10.4 9.6 Z" fill="#fde047" stroke="#5c2800" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 20.8 L21.4 24.8 L19.8 16.5 L26 10.7 L16.2 14.5 Z" fill="#f59e0b" opacity="0.68"/><path d="M14 4.2 L15.5 9.8 L12.2 10.4 Z" fill="#ffffff"/></svg>
            </span>
            <span class="sl-stun-star st4">
              <svg viewBox="0 0 28 28" fill="none"><path d="M14 2 L17.6 9.6 L26 10.7 L19.8 16.5 L21.4 24.8 L14 20.8 L6.6 24.8 L8.2 16.5 L2 10.7 L10.4 9.6 Z" fill="#fef08a" stroke="#5c2800" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 20.8 L21.4 24.8 L19.8 16.5 L26 10.7 L16.2 14.5 Z" fill="#f59e0b" opacity="0.62"/><path d="M14 4.2 L15.5 9.8 L12.2 10.4 Z" fill="#ffffff"/></svg>
            </span>

            <!-- Tiny twinkling amber-white impact sparks flickering intermittently -->
            <svg class="sl-stun-spark sp1" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#ffffff" stroke="#f59e0b" stroke-width="1"/></svg>
            <svg class="sl-stun-spark sp2" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#fef3c7" stroke="#d97706" stroke-width="1"/></svg>
            <svg class="sl-stun-spark sp3" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#ffffff" stroke="#f59e0b" stroke-width="1"/></svg>
          </div>
        </div>
      `;
    case 'paralysis':
      return `
        <div class="status-loop-fx status-loop-paralysis" aria-hidden="true">
          <!-- Faint translucent electric-gold glow halos hugging strongest arc bends -->
          <span class="sl-para-node n1"></span>
          <span class="sl-para-node n2"></span>
          <span class="sl-para-node n3"></span>

          <!-- Layered 2D cel-shaded jagged crackling static arcs wrapping outer silhouette (center open) -->
          <svg class="sl-electric-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Arc 1: Left-upper jagged wrap -->
            <g class="sl-arc-group a1">
              <path d="M18 86 L9 68 L22 56 L11 36 L27 20 L48 10" stroke="#422006" stroke-width="6.4" stroke-linejoin="miter" stroke-linecap="round"/>
              <path d="M18 86 L9 68 L22 56 L11 36 L27 20 L48 10" stroke="#fde047" stroke-width="3.6" stroke-linejoin="miter" stroke-linecap="round"/>
              <path d="M18 86 L9 68 L22 56 L11 36 L27 20 L48 10" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="miter" stroke-linecap="round"/>
              <path d="M22 56 L13 48" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round"/>
            </g>

            <!-- Arc 2: Right-lower jagged wrap -->
            <g class="sl-arc-group a2">
              <path d="M100 30 L111 49 L97 64 L109 84 L90 103 L66 111" stroke="#422006" stroke-width="6.4" stroke-linejoin="miter" stroke-linecap="round"/>
              <path d="M100 30 L111 49 L97 64 L109 84 L90 103 L66 111" stroke="#facc15" stroke-width="3.6" stroke-linejoin="miter" stroke-linecap="round"/>
              <path d="M100 30 L111 49 L97 64 L109 84 L90 103 L66 111" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="miter" stroke-linecap="round"/>
              <path d="M97 64 L108 69" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round"/>
            </g>

            <!-- Arc 3: Upper crown darting bolt -->
            <g class="sl-arc-group a3">
              <path d="M34 15 L52 7 L58 18 L78 8 L96 22" stroke="#422006" stroke-width="5.6" stroke-linejoin="miter" stroke-linecap="round"/>
              <path d="M34 15 L52 7 L58 18 L78 8 L96 22" stroke="#fde047" stroke-width="3" stroke-linejoin="miter" stroke-linecap="round"/>
              <path d="M34 15 L52 7 L58 18 L78 8 L96 22" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="miter" stroke-linecap="round"/>
            </g>

            <!-- Arc 4: Lower ankle jolt bolt -->
            <g class="sl-arc-group a4">
              <path d="M24 98 L44 109 L54 99 L74 110 L94 96" stroke="#422006" stroke-width="5.4" stroke-linejoin="miter" stroke-linecap="round"/>
              <path d="M24 98 L44 109 L54 99 L74 110 L94 96" stroke="#38bdf8" stroke-width="2.8" stroke-linejoin="miter" stroke-linecap="round"/>
              <path d="M24 98 L44 109 L54 99 L74 110 L94 96" stroke="#ffffff" stroke-width="1.2" stroke-linejoin="miter" stroke-linecap="round"/>
            </g>
          </svg>

          <!-- Scattered tiny diamond-shaped static sparks popping outward intermittently -->
          <svg class="sl-spark s1" viewBox="0 0 18 18" fill="none"><path d="M9 1 L13 9 L9 17 L5 9 Z" fill="#fef08a" stroke="#422006" stroke-width="1.4"/><path d="M9 4 L11 9 L9 14 L7 9 Z" fill="#ffffff"/></svg>
          <svg class="sl-spark s2" viewBox="0 0 18 18" fill="none"><path d="M9 1 L13 9 L9 17 L5 9 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.3"/><path d="M9 4 L11 9 L9 14 L7 9 Z" fill="#ffffff"/></svg>
          <svg class="sl-spark s3" viewBox="0 0 18 18" fill="none"><path d="M9 1 L13 9 L9 17 L5 9 Z" fill="#fde047" stroke="#422006" stroke-width="1.4"/><path d="M9 4 L11 9 L9 14 L7 9 Z" fill="#ffffff"/></svg>
          <svg class="sl-spark s4" viewBox="0 0 18 18" fill="none"><path d="M9 1 L13 9 L9 17 L5 9 Z" fill="#fef08a" stroke="#422006" stroke-width="1.3"/><path d="M9 4 L11 9 L9 14 L7 9 Z" fill="#ffffff"/></svg>
          <svg class="sl-spark s5" viewBox="0 0 18 18" fill="none"><path d="M9 1 L13 9 L9 17 L5 9 Z" fill="#7dd3fc" stroke="#0c4a6e" stroke-width="1.3"/><path d="M9 4 L11 9 L9 14 L7 9 Z" fill="#ffffff"/></svg>
        </div>
      `;
    case 'confusion':
      return `
        <div class="status-loop-fx status-loop-confusion" aria-hidden="true">
          <div class="sl-confuse-orbit">
            <!-- Swirling translucent hypnotic spiral ring + wavy mind-distortion ripples -->
            <svg class="sl-confuse-vortex-svg" viewBox="0 0 124 46" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Outer wavy distortion ripple -->
              <ellipse class="sl-confuse-ripple" cx="62" cy="23" rx="54" ry="15"
                       stroke="rgba(56, 189, 248, 0.45)" stroke-width="1.6" stroke-dasharray="10 8" stroke-linecap="round"/>
              <!-- Translucent hypnotic spiral ribbon -->
              <path d="M16 23 C18 11, 106 11, 108 23 C106 34, 26 34, 28 23 C30 15, 92 15, 90 23 C88 29, 42 29, 44 23 C46 19, 76 19, 74 23"
                    stroke="#3b0764" stroke-width="4.4" stroke-linecap="round" opacity="0.55"/>
              <path d="M16 23 C18 11, 106 11, 108 23 C106 34, 26 34, 28 23 C30 15, 92 15, 90 23 C88 29, 42 29, 44 23 C46 19, 76 19, 74 23"
                    stroke="#e879f9" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M22 20 C36 12, 88 12, 102 20"
                    stroke="#7dd3fc" stroke-width="1.5" stroke-linecap="round" opacity="0.82"/>
            </svg>

            <!-- 3 bold cel-shaded floating question marks (?) orbiting front/back of spiral -->
            <span class="sl-confuse-mark m1">
              <svg viewBox="0 0 26 32" fill="none"><path d="M7.5 11.2 C7.5 6.8 11.2 4.5 14.4 4.8 C18.2 5.2 19.8 7.8 19.2 11 C18.7 13.6 15.2 14.6 13.8 16.6 C13.2 17.5 13 18.4 13 19.6" stroke="#3b0764" stroke-width="7.2" stroke-linecap="round"/><path d="M7.5 11.2 C7.5 6.8 11.2 4.5 14.4 4.8 C18.2 5.2 19.8 7.8 19.2 11 C18.7 13.6 15.2 14.6 13.8 16.6 C13.2 17.5 13 18.4 13 19.6" stroke="#f0abfc" stroke-width="3.8" stroke-linecap="round"/><path d="M9.5 7.4 C11.5 5.4 15.4 5.2 17.4 7.2" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/><circle cx="13" cy="26.2" r="3.4" fill="#f0abfc" stroke="#3b0764" stroke-width="2"/><circle cx="12.2" cy="25.3" r="1" fill="#ffffff"/></svg>
            </span>
            <span class="sl-confuse-mark m2">
              <svg viewBox="0 0 26 32" fill="none"><path d="M7.5 11.2 C7.5 6.8 11.2 4.5 14.4 4.8 C18.2 5.2 19.8 7.8 19.2 11 C18.7 13.6 15.2 14.6 13.8 16.6 C13.2 17.5 13 18.4 13 19.6" stroke="#3b0764" stroke-width="7.2" stroke-linecap="round"/><path d="M7.5 11.2 C7.5 6.8 11.2 4.5 14.4 4.8 C18.2 5.2 19.8 7.8 19.2 11 C18.7 13.6 15.2 14.6 13.8 16.6 C13.2 17.5 13 18.4 13 19.6" stroke="#f9a8d4" stroke-width="3.8" stroke-linecap="round"/><path d="M9.5 7.4 C11.5 5.4 15.4 5.2 17.4 7.2" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/><circle cx="13" cy="26.2" r="3.4" fill="#f9a8d4" stroke="#3b0764" stroke-width="2"/><circle cx="12.2" cy="25.3" r="1" fill="#ffffff"/></svg>
            </span>
            <span class="sl-confuse-mark m3">
              <svg viewBox="0 0 26 32" fill="none"><path d="M7.5 11.2 C7.5 6.8 11.2 4.5 14.4 4.8 C18.2 5.2 19.8 7.8 19.2 11 C18.7 13.6 15.2 14.6 13.8 16.6 C13.2 17.5 13 18.4 13 19.6" stroke="#1e1b4b" stroke-width="7.2" stroke-linecap="round"/><path d="M7.5 11.2 C7.5 6.8 11.2 4.5 14.4 4.8 C18.2 5.2 19.8 7.8 19.2 11 C18.7 13.6 15.2 14.6 13.8 16.6 C13.2 17.5 13 18.4 13 19.6" stroke="#7dd3fc" stroke-width="3.8" stroke-linecap="round"/><path d="M9.5 7.4 C11.5 5.4 15.4 5.2 17.4 7.2" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/><circle cx="13" cy="26.2" r="3.4" fill="#7dd3fc" stroke="#1e1b4b" stroke-width="2"/><circle cx="12.2" cy="25.3" r="1" fill="#ffffff"/></svg>
            </span>

            <!-- Tiny magenta-white sparkling motes flickering intermittently -->
            <svg class="sl-confuse-spark sp1" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#ffffff" stroke="#d946ef" stroke-width="1"/></svg>
            <svg class="sl-confuse-spark sp2" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#f5d0fe" stroke="#9333ea" stroke-width="1"/></svg>
            <svg class="sl-confuse-spark sp3" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="1"/></svg>
          </div>
        </div>
      `;
    case 'silence':
      return `
        <div class="status-loop-fx status-loop-silence" aria-hidden="true">
          <div class="sl-silence-seal-wrap">
            <!-- Iconic 2D cel-shaded sealed speech bubble with ellipsis, spectral-silver bands & crimson-violet X padlock -->
            <svg class="sl-silence-svg" viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Translucent dark-slate speech bubble -->
              <path d="M12 10 H52 C56.5 10 59 12.8 59 17 V35 C59 39.2 56.5 42 52 42 H29 L19 50 L21 42 H12 C7.5 42 5 39.2 5 35 V17 C5 12.8 7.5 10 12 10 Z"
                    fill="rgba(51, 65, 85, 0.84)" stroke="#1e1b4b" stroke-width="2.6" stroke-linejoin="round"/>
              <!-- Subtle upper muted slate-gray bevel highlight -->
              <path d="M12 13 H52 C54.5 13 56 14.5 56 17 V20 H8 V17 C8 14.5 9.5 13 12 13 Z"
                    fill="rgba(148, 163, 184, 0.3)"/>
              <!-- Subtle ellipsis dots ("...") inside bubble -->
              <circle cx="22" cy="26" r="2.6" fill="#94a3b8"/>
              <circle cx="32" cy="26" r="2.6" fill="#94a3b8"/>
              <circle cx="42" cy="26" r="2.6" fill="#94a3b8"/>

              <!-- Thin glowing spectral-silver sealing bands wrapping the bubble -->
              <path d="M4 21 L60 19 M4 31 L60 33" stroke="#1e1b4b" stroke-width="4.4" stroke-linecap="round"/>
              <path d="M4 21 L60 19 M4 31 L60 33" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round"/>

              <!-- Bold sealed "X" in crimson-violet with clean dark outline & pure-white edge glints -->
              <g class="sl-silence-x">
                <path d="M14 11 L50 41 M50 11 L14 41" stroke="#2e0a3a" stroke-width="9.5" stroke-linecap="round"/>
                <path d="M14 11 L50 41 M50 11 L14 41" stroke="#be185d" stroke-width="5.6" stroke-linecap="round"/>
                <path d="M15 11.5 L30 24 M49 11.5 L34 24" stroke="#e879f9" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
                <path d="M15 10.5 L22 16.5 M49 10.5 L42 16.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
              </g>

              <!-- Central padlock clasp at intersection of X -->
              <path d="M28.5 23 V20 C28.5 17.8 30 16.5 32 16.5 C34 16.5 35.5 17.8 35.5 20 V23"
                    stroke="#1e1b4b" stroke-width="3.6" stroke-linecap="round"/>
              <path d="M28.5 23 V20 C28.5 17.8 30 16.5 32 16.5 C34 16.5 35.5 17.8 35.5 20 V23"
                    stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/>
              <rect x="26" y="22.5" width="12" height="10" rx="2.4" fill="#cbd5e1" stroke="#1e1b4b" stroke-width="2.2"/>
              <circle cx="32" cy="27.2" r="1.6" fill="#3b0764"/>
              <line x1="28.2" y1="24.5" x2="31.5" y2="24.5" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/>
            </svg>

            <!-- Tiny dark-violet rune motes & muted silver dust particles drifting off edges -->
            <span class="sl-silence-mote m1"></span>
            <span class="sl-silence-mote m2"></span>
            <span class="sl-silence-mote m3"></span>
            <span class="sl-silence-mote m4"></span>
          </div>
        </div>
      `;
    case 'root':
      return `
        <div class="status-loop-fx status-loop-root" aria-hidden="true">
          <div class="sl-root-ground-wrap">
            <!-- Ground-pinning rune circle, iron anchor stakes, spectral-iron chains & criss-crossing amber binding bands -->
            <svg class="sl-root-svg" viewBox="0 0 124 58" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Subtle expanding tension-pulse ripple on floor plane -->
              <ellipse class="sl-root-ripple" cx="62" cy="40" rx="54" ry="13"
                       stroke="rgba(251, 191, 36, 0.72)" stroke-width="1.8"/>

              <!-- Flat elliptical rune circle pressed onto floor plane -->
              <ellipse cx="62" cy="40" rx="48" ry="11.5"
                       fill="rgba(69, 26, 3, 0.42)" stroke="#1e293b" stroke-width="3.6"/>
              <ellipse cx="62" cy="40" rx="48" ry="11.5"
                       stroke="#f59e0b" stroke-width="2" stroke-dasharray="14 6 6 6" stroke-linecap="round"/>
              <ellipse cx="62" cy="40" rx="34" ry="7.5"
                       stroke="rgba(254, 243, 199, 0.78)" stroke-width="1.3"/>

              <!-- Left & Right jagged iron anchor stakes driven into ground -->
              <polygon points="10,25 19,21 24,42 15,44"
                       fill="#64748b" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
              <line x1="13" y1="26" x2="17" y2="39" stroke="#e2e8f0" stroke-width="1.3" stroke-linecap="round"/>

              <polygon points="114,25 105,21 100,42 109,44"
                       fill="#64748b" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
              <line x1="111" y1="26" x2="107" y2="39" stroke="#e2e8f0" stroke-width="1.3" stroke-linecap="round"/>

              <!-- Spectral-iron chain links pinning left & right sides -->
              <g stroke="#1e293b" stroke-width="4.4" stroke-linecap="round">
                <path d="M18 30 L34 35 M29 33 L44 38"/>
                <path d="M106 30 L90 35 M95 33 L80 38"/>
              </g>
              <g stroke="#94a3b8" stroke-width="2.1" stroke-linecap="round">
                <path d="M18 30 L34 35 M29 33 L44 38"/>
                <path d="M106 30 L90 35 M95 33 L80 38"/>
              </g>

              <!-- Criss-crossing luminous amber-gold binding bands around ankle space -->
              <g class="sl-root-bands">
                <path d="M26 24 C42 36, 82 36, 98 24" stroke="#451a03" stroke-width="6.2" stroke-linecap="round"/>
                <path d="M26 24 C42 36, 82 36, 98 24" stroke="#fbbf24" stroke-width="3.2" stroke-linecap="round"/>
                <path d="M36 29 C50 34, 74 34, 88 29" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/>

                <path d="M30 39 C48 25, 76 25, 94 39" stroke="#451a03" stroke-width="5.8" stroke-linecap="round"/>
                <path d="M30 39 C48 25, 76 25, 94 39" stroke="#f59e0b" stroke-width="2.9" stroke-linecap="round"/>
                <path d="M44 31 C55 28, 69 28, 80 31" stroke="#fef3c7" stroke-width="1.2" stroke-linecap="round"/>
              </g>

              <!-- Center locking clasp gem at crossing -->
              <polygon points="62,25 68,31 62,37 56,31"
                       fill="#fde047" stroke="#451a03" stroke-width="2" stroke-linejoin="round"/>
              <polygon points="62,27 65,31 62,33 59,31" fill="#ffffff"/>
            </svg>

            <!-- Tiny lifted dust puffs & locking-spark motes around ankle cuffs -->
            <span class="sl-root-dust d1"></span>
            <span class="sl-root-dust d2"></span>
            <svg class="sl-root-spark sp1" viewBox="0 0 16 16" fill="none"><path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#ffffff" stroke="#d97706" stroke-width="1"/></svg>
            <svg class="sl-root-spark sp2" viewBox="0 0 16 16" fill="none"><path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#fef08a" stroke="#451a03" stroke-width="1"/></svg>
          </div>
        </div>
      `;
    case 'blind':
      return `
        <div class="status-loop-fx status-loop-blind" aria-hidden="true">
          <div class="sl-blind-emblem-wrap">
            <!-- Curling translucent dark shadow-mist wisps behind emblem -->
            <span class="sl-blind-wisp w1"></span>
            <span class="sl-blind-wisp w2"></span>

            <!-- Iconic 2D cel-shaded dimmed eye emblem crossed out by sharp diagonal crimson-slate slash -->
            <svg class="sl-blind-svg" viewBox="0 0 68 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Swirling dark shadow-violet ink ribbon hugging the eye -->
              <path class="sl-blind-ribbon" d="M6 26 C12 10, 56 10, 62 24 C54 38, 16 40, 9 29"
                    stroke="rgba(109, 40, 217, 0.58)" stroke-width="4" stroke-linecap="round"/>

              <!-- Stylized dimmed eye outline & muted charcoal sclera -->
              <path d="M9 24 C17 12.5, 51 12.5, 59 24 C51 35.5, 17 35.5, 9 24 Z"
                    fill="#1e293b" stroke="#090d16" stroke-width="3.6" stroke-linejoin="round"/>
              <path d="M11 24 C18.5 14, 49.5 14, 57 24 C49.5 34, 18.5 34, 11 24 Z"
                    fill="#334155" stroke="#cbd5e1" stroke-width="1.5" stroke-linejoin="round"/>

              <!-- Dimmed eclipse-black iris & pupil -->
              <circle cx="34" cy="24" r="8.2" fill="#0f172a" stroke="#64748b" stroke-width="1.8"/>
              <circle cx="34" cy="24" r="3.4" fill="#020617"/>
              <circle cx="31.2" cy="21.2" r="1.4" fill="#94a3b8" opacity="0.75"/>

              <!-- Sharp diagonal slash crossing out the eye (dull crimson-slate + pale-silver highlight) -->
              <g class="sl-blind-slash">
                <line x1="12" y1="40" x2="56" y2="8" stroke="#090d16" stroke-width="8.4" stroke-linecap="round"/>
                <line x1="12" y1="40" x2="56" y2="8" stroke="#be123c" stroke-width="4.4" stroke-linecap="round"/>
                <line x1="15" y1="36.8" x2="52" y2="10" stroke="#e2e8f0" stroke-width="1.4" stroke-linecap="round"/>
              </g>
            </svg>

            <!-- Tiny fading soot motes & muted gray sparks scattering softly from edges -->
            <span class="sl-blind-soot s1"></span>
            <span class="sl-blind-soot s2"></span>
            <span class="sl-blind-soot s3"></span>
            <span class="sl-blind-soot s4"></span>
          </div>
        </div>
      `;
    case 'burn':
      return `
        <div class="status-loop-fx status-loop-burn" aria-hidden="true">
          <!-- Flickering ring of glowing embers clinging to the ground base -->
          <svg class="sl-burn-base-svg" viewBox="0 0 124 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="26" rx="48" ry="11"
                     fill="rgba(185, 28, 28, 0.28)" stroke="#450a0a" stroke-width="3"/>
            <ellipse class="sl-burn-ember-ring" cx="62" cy="26" rx="46" ry="10"
                     stroke="#f97316" stroke-width="2.2" stroke-dasharray="14 7 6 7" stroke-linecap="round"/>
            <ellipse cx="62" cy="26" rx="32" ry="6.5"
                     stroke="rgba(254, 240, 138, 0.78)" stroke-width="1.4"/>
          </svg>

          <!-- Faint translucent dark charcoal smoke wisps curling off flame tips -->
          <span class="sl-burn-smoke sm1"></span>
          <span class="sl-burn-smoke sm2"></span>

          <!-- Vibrant cel-shaded tongues of fire licking upward around outer edges (center open) -->
          <svg class="sl-burn-tongue t1" viewBox="0 0 34 54" fill="none"><path d="M17 4 C22 14 29 20 28 33 C27 44 21 50 15 50 C8 50 4 43 5 34 C6 26 11 22 9 14 C12 16 14 11 17 4 Z" fill="#dc2626" stroke="#450a0a" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 13 C21 21 24 26 23 35 C22 43 19 47 15 47 C11 47 8 42 9 35 C10 29 13 24 17 13 Z" fill="#f97316"/><path d="M16 24 C19 29 20 34 19 40 C18 44 16 45 14 45 C12 45 11 42 11.5 37 C12 32 14 28 16 24 Z" fill="#fef08a"/><ellipse cx="15" cy="39" rx="2.2" ry="4" fill="#ffffff"/></svg>
          <svg class="sl-burn-tongue t2" viewBox="0 0 34 54" fill="none"><path d="M17 4 C22 14 29 20 28 33 C27 44 21 50 15 50 C8 50 4 43 5 34 C6 26 11 22 9 14 C12 16 14 11 17 4 Z" fill="#dc2626" stroke="#450a0a" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 13 C21 21 24 26 23 35 C22 43 19 47 15 47 C11 47 8 42 9 35 C10 29 13 24 17 13 Z" fill="#f97316"/><path d="M16 24 C19 29 20 34 19 40 C18 44 16 45 14 45 C12 45 11 42 11.5 37 C12 32 14 28 16 24 Z" fill="#fef08a"/><ellipse cx="15" cy="39" rx="2.2" ry="4" fill="#ffffff"/></svg>
          <svg class="sl-burn-tongue t3" viewBox="0 0 34 54" fill="none"><path d="M17 4 C22 14 29 20 28 33 C27 44 21 50 15 50 C8 50 4 43 5 34 C6 26 11 22 9 14 C12 16 14 11 17 4 Z" fill="#ea580c" stroke="#450a0a" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 14 C21 22 24 27 23 36 C22 43 19 47 15 47 C11 47 8 42 9 36 C10 30 13 24 17 14 Z" fill="#fb923c"/><path d="M16 25 C19 30 20 35 19 41 C18 44 16 45 14 45 C12 45 11 42 11.5 37 C12 33 14 29 16 25 Z" fill="#fef08a"/><ellipse cx="15" cy="39" rx="2" ry="3.5" fill="#ffffff"/></svg>
          <svg class="sl-burn-tongue t4" viewBox="0 0 34 54" fill="none"><path d="M17 4 C22 14 29 20 28 33 C27 44 21 50 15 50 C8 50 4 43 5 34 C6 26 11 22 9 14 C12 16 14 11 17 4 Z" fill="#dc2626" stroke="#450a0a" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 13 C21 21 24 26 23 35 C22 43 19 47 15 47 C11 47 8 42 9 35 C10 29 13 24 17 13 Z" fill="#f97316"/><path d="M16 24 C19 29 20 34 19 40 C18 44 16 45 14 45 C12 45 11 42 11.5 37 C12 32 14 28 16 24 Z" fill="#fef08a"/></svg>

          <!-- Continuous rising bright orange sparks & drifting ash flakes -->
          <span class="sl-burn-spark sp1"></span>
          <span class="sl-burn-spark sp2"></span>
          <span class="sl-burn-spark sp3"></span>
          <span class="sl-burn-spark sp4"></span>
          <span class="sl-burn-ash a1"></span>
          <span class="sl-burn-ash a2"></span>
          <span class="sl-burn-ash a3"></span>
        </div>
      `;
    case 'poison':
      return `
        <div class="status-loop-fx status-loop-poison" aria-hidden="true">
          <!-- Simmering toxic puddle ring beneath the feet -->
          <svg class="sl-poison-puddle-svg" viewBox="0 0 124 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse class="sl-poison-simmer" cx="62" cy="27" rx="49" ry="11"
                     stroke="rgba(163, 230, 53, 0.78)" stroke-width="1.6"/>
            <path d="M16 27 C19 19, 44 16, 62 17 C82 16, 106 19, 108 27 C106 35, 82 38, 62 37 C40 38, 17 35, 16 27 Z"
                  fill="rgba(88, 28, 135, 0.62)" stroke="#2e1065" stroke-width="2.4"/>
            <path d="M25 26 C28 21, 48 19, 62 20 C79 19, 98 21, 98 26 C95 31, 78 33, 62 32 C43 33, 25 31, 25 26 Z"
                  fill="rgba(132, 204, 22, 0.72)"/>
            <circle cx="42" cy="25" r="3" fill="#bef264" stroke="#2e1065" stroke-width="1.3"/>
            <circle cx="80" cy="24" r="2.4" fill="#d8b4fe" stroke="#2e1065" stroke-width="1.2"/>
            <path d="M50 22 C58 20.5, 68 20.5, 74 22" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
          </svg>

          <!-- Curling ribbons of venomous purple & neon-lime miasma smoke -->
          <span class="sl-poison-miasma m1"></span>
          <span class="sl-poison-miasma m2"></span>
          <span class="sl-poison-miasma m3"></span>

          <!-- Glossy cel-shaded toxic bubbles rising and popping around outer edges (center open) -->
          <svg class="sl-bubble p1" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="rgba(132, 204, 22, 0.78)" stroke="#2e1065" stroke-width="2.2"/><path d="M7 9 A6.5 6.5 0 0 1 15 6" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/><circle cx="7.5" cy="13" r="1.3" fill="#ffffff"/></svg>
          <svg class="sl-bubble p2" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="rgba(168, 85, 247, 0.76)" stroke="#2e1065" stroke-width="2.2"/><path d="M7 9 A6.5 6.5 0 0 1 15 6" stroke="#f5d0fe" stroke-width="2" stroke-linecap="round"/><circle cx="7.5" cy="13" r="1.3" fill="#ffffff"/></svg>
          <svg class="sl-bubble p3" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="rgba(74, 222, 128, 0.78)" stroke="#2e1065" stroke-width="2.2"/><path d="M7 9 A6.5 6.5 0 0 1 15 6" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/><circle cx="7.5" cy="13" r="1.3" fill="#ffffff"/></svg>
          <svg class="sl-bubble p4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="rgba(190, 242, 100, 0.8)" stroke="#2e1065" stroke-width="2.2"/><path d="M7 9 A6.5 6.5 0 0 1 15 6" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/></svg>
          <svg class="sl-bubble p5" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="rgba(147, 51, 234, 0.75)" stroke="#2e1065" stroke-width="2.2"/><path d="M7 9 A6.5 6.5 0 0 1 15 6" stroke="#bef264" stroke-width="2" stroke-linecap="round"/></svg>

          <!-- Thick glistening acid droplets dripping down into puddle -->
          <svg class="sl-poison-drip d1" viewBox="0 0 14 20" fill="none"><path d="M7 2 C10 7 12 10.5 12 13.5 C12 16.8 9.8 18.5 7 18.5 C4.2 18.5 2 16.8 2 13.5 C2 10.5 4 7 7 2 Z" fill="#84cc16" stroke="#2e1065" stroke-width="1.8"/><path d="M5.4 11 C4.8 12.5 4.8 14.2 5.6 15.2" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/></svg>
          <svg class="sl-poison-drip d2" viewBox="0 0 14 20" fill="none"><path d="M7 2 C10 7 12 10.5 12 13.5 C12 16.8 9.8 18.5 7 18.5 C4.2 18.5 2 16.8 2 13.5 C2 10.5 4 7 7 2 Z" fill="#a855f7" stroke="#2e1065" stroke-width="1.8"/><path d="M5.4 11 C4.8 12.5 4.8 14.2 5.6 15.2" stroke="#f5d0fe" stroke-width="1.3" stroke-linecap="round"/></svg>
        </div>
      `;
    case 'bleed':
      return `
        <div class="status-loop-fx status-loop-bleed" aria-hidden="true">
          <!-- Small subtle elliptical crimson impact ripples on ground plane where droplets land -->
          <svg class="sl-bleed-ripple-svg" viewBox="0 0 124 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse class="sl-bleed-rip r1" cx="26" cy="24" rx="14" ry="4.5" stroke="#dc2626" stroke-width="1.6"/>
            <ellipse class="sl-bleed-rip r2" cx="98" cy="25" rx="13" ry="4.2" stroke="#e11d48" stroke-width="1.6"/>
            <ellipse class="sl-bleed-rip r3" cx="44" cy="28" rx="10" ry="3.4" stroke="#f87171" stroke-width="1.4"/>
          </svg>

          <!-- 2 delicate sharp glowing slash-cut wound arcs pulsing like a heartbeat along outer edges (center open) -->
          <svg class="sl-bleed-wound-svg" viewBox="0 0 124 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g class="sl-bleed-wound w1">
              <path d="M10 38 Q18 28 28 24 Q20 33 10 38 Z" fill="#dc2626" stroke="#450a0a" stroke-width="1.8" stroke-linejoin="round"/>
              <path d="M13 35 Q19 29 25 26" stroke="#fecdd3" stroke-width="1.1" stroke-linecap="round"/>
            </g>
            <g class="sl-bleed-wound w2">
              <path d="M98 46 Q108 52 115 62 Q105 56 98 46 Z" fill="#be123c" stroke="#450a0a" stroke-width="1.8" stroke-linejoin="round"/>
              <path d="M101 49 Q107 53 112 59" stroke="#fecdd3" stroke-width="1.1" stroke-linecap="round"/>
            </g>
          </svg>

          <!-- Stylized glossy cel-shaded crimson droplets falling steadily along outer flanks -->
          <svg class="sl-bleed-drop d1" viewBox="0 0 16 22" fill="none"><path d="M8 2 C11 8 14 11.5 14 15 C14 18.5 11.3 20.5 8 20.5 C4.7 20.5 2 18.5 2 15 C2 11.5 5 8 8 2 Z" fill="#dc2626" stroke="#450a0a" stroke-width="2"/><path d="M8 10 C11 12.5 12.5 14.5 12.5 16 C12.5 18.2 10.6 19.5 8 19.5" fill="#991b1b" opacity="0.65"/><path d="M6 12 C5.3 13.5 5.3 15.6 6.3 17" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/></svg>
          <svg class="sl-bleed-drop d2" viewBox="0 0 16 22" fill="none"><path d="M8 2 C11 8 14 11.5 14 15 C14 18.5 11.3 20.5 8 20.5 C4.7 20.5 2 18.5 2 15 C2 11.5 5 8 8 2 Z" fill="#e11d48" stroke="#450a0a" stroke-width="2"/><path d="M6 12 C5.3 13.5 5.3 15.6 6.3 17" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/></svg>
          <svg class="sl-bleed-drop d3" viewBox="0 0 16 22" fill="none"><path d="M8 2 C11 8 14 11.5 14 15 C14 18.5 11.3 20.5 8 20.5 C4.7 20.5 2 18.5 2 15 C2 11.5 5 8 8 2 Z" fill="#b91c1c" stroke="#450a0a" stroke-width="2"/><path d="M6 12 C5.3 13.5 5.3 15.6 6.3 17" stroke="#fecdd3" stroke-width="1.5" stroke-linecap="round"/></svg>
          <svg class="sl-bleed-drop d4" viewBox="0 0 16 22" fill="none"><path d="M8 2 C11 8 14 11.5 14 15 C14 18.5 11.3 20.5 8 20.5 C4.7 20.5 2 18.5 2 15 C2 11.5 5 8 8 2 Z" fill="#dc2626" stroke="#450a0a" stroke-width="2"/><path d="M6 12 C5.3 13.5 5.3 15.6 6.3 17" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/></svg>

          <!-- Tiny stray scarlet mist specks drifting downward -->
          <span class="sl-bleed-speck s1"></span>
          <span class="sl-bleed-speck s2"></span>
          <span class="sl-bleed-speck s3"></span>
        </div>
      `;
    case 'curse':
      return `
        <div class="status-loop-fx status-loop-curse" aria-hidden="true">
          <!-- Slowly rotating dark elliptical rune circle pressed onto ground plane -->
          <svg class="sl-curse-seal-svg" viewBox="0 0 124 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="27" rx="50" ry="12"
                     fill="rgba(9, 6, 20, 0.56)" stroke="#090614" stroke-width="3.4"/>
            <ellipse class="sl-curse-rune-ring" cx="62" cy="27" rx="48" ry="11"
                     stroke="#d946ef" stroke-width="2" stroke-dasharray="14 6 5 6" stroke-linecap="round"/>
            <ellipse cx="62" cy="27" rx="34" ry="7.4"
                     stroke="rgba(168, 85, 247, 0.78)" stroke-width="1.4" stroke-dasharray="6 5"/>
            <polygon points="62,19 74,27 62,35 50,27" stroke="rgba(243, 232, 255, 0.65)" stroke-width="1.2" fill="none"/>
          </svg>

          <!-- Curling wisps of abyssal-black & violet spectral flames along outer flanks (center open) -->
          <svg class="sl-curse-flame f1" viewBox="0 0 28 52" fill="none"><path d="M14 4 C19 14 25 22 23 35 C22 44 18 48 13 48 C7 48 4 42 5 33 C6 25 10 20 8 12 C11 14 12 9 14 4 Z" fill="#1e1b4b" stroke="#090614" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 14 C18 22 20 29 19 37 C18 43 16 45 13 45 C10 45 8 41 9 35 C10 29 12 22 14 14 Z" fill="#7e22ce"/><path d="M14 26 C16 31 17 36 16 41 C15 43 13 44 12 43 C11 41 11 36 14 26 Z" fill="#e879f9"/></svg>
          <svg class="sl-curse-flame f2" viewBox="0 0 28 52" fill="none"><path d="M14 4 C19 14 25 22 23 35 C22 44 18 48 13 48 C7 48 4 42 5 33 C6 25 10 20 8 12 C11 14 12 9 14 4 Z" fill="#1e1b4b" stroke="#090614" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 14 C18 22 20 29 19 37 C18 43 16 45 13 45 C10 45 8 41 9 35 C10 29 12 22 14 14 Z" fill="#7e22ce"/><path d="M14 26 C16 31 17 36 16 41 C15 43 13 44 12 43 C11 41 11 36 14 26 Z" fill="#e879f9"/></svg>

          <!-- Sleek iconic translucent purple-white skull emblem floating overhead -->
          <div class="sl-curse-skull-wrap">
            <svg class="sl-curse-skull-svg" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Skull cranium & jaw -->
              <path d="M24 5 C13 5 7 12.5 7 22 C7 27.8 10 32.2 14.5 34.8 V40 C14.5 41.8 16 43 17.8 43 H30.2 C32 43 33.5 41.8 33.5 40 V34.8 C38 32.2 41 27.8 41 22 C41 12.5 35 5 24 5 Z"
                    fill="rgba(233, 213, 255, 0.88)" stroke="#090614" stroke-width="2.6" stroke-linejoin="round"/>
              <!-- Dark-violet cel shadow on lower skull -->
              <path d="M9.5 23 C11 30 16 34 24 34 C32 34 37 30 38.5 23 C38 30 34 34 31.5 35.5 V41 H16.5 V35.5 C14 34 10 30 9.5 23 Z"
                    fill="rgba(107, 33, 168, 0.45)"/>
              <!-- Pale-lavender highlight rim on top crown -->
              <path d="M14 13 C17 9 22 8 28 9" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
              <!-- Ominous glowing crimson-violet eye sockets -->
              <ellipse cx="17.5" cy="23" rx="4.2" ry="4.8" fill="#090614"/>
              <ellipse cx="30.5" cy="23" rx="4.2" ry="4.8" fill="#090614"/>
              <circle class="sl-curse-eye" cx="17.5" cy="23.5" r="2" fill="#e879f9"/>
              <circle class="sl-curse-eye" cx="30.5" cy="23.5" r="2" fill="#e879f9"/>
              <!-- Nose cavity & teeth lines -->
              <polygon points="24,27.5 26.2,31.5 21.8,31.5" fill="#090614"/>
              <line x1="20" y1="37" x2="20" y2="42.5" stroke="#090614" stroke-width="2" stroke-linecap="round"/>
              <line x1="24" y1="37" x2="24" y2="42.5" stroke="#090614" stroke-width="2" stroke-linecap="round"/>
              <line x1="28" y1="37" x2="28" y2="42.5" stroke="#090614" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>

          <!-- Tiny fading soot motes, eerie dark sparks & faint red-violet warning glints -->
          <span class="sl-curse-mote mt1"></span>
          <span class="sl-curse-mote mt2"></span>
          <span class="sl-curse-mote mt3"></span>
          <span class="sl-curse-mote mt4"></span>
        </div>
      `;
    case 'fire_skin':
      return `
        <div class="status-loop-fx status-loop-fire-skin" aria-hidden="true">
          <!-- Slowly rotating elliptical ring of molten embers & warm flame glyphs flat on the ground plane -->
          <svg class="sl-fire-skin-base-svg" viewBox="0 0 132 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="66" cy="24" rx="55" ry="13"
                     fill="rgba(251, 146, 60, 0.16)" stroke="#991b1b" stroke-width="3"/>
            <ellipse cx="66" cy="24" rx="53.5" ry="12.2"
                     stroke="#f97316" stroke-width="2"/>
            <ellipse class="sl-fire-skin-ember-orbit" cx="66" cy="24" rx="48" ry="10.2"
                     stroke="#fde047" stroke-width="1.7" stroke-dasharray="16 8 5 8" stroke-linecap="round"/>
            <ellipse cx="66" cy="24" rx="38" ry="7.4"
                     stroke="rgba(254, 249, 195, 0.58)" stroke-width="1.1" stroke-dasharray="8 10"/>
            <!-- Warm molten-gold flame glyphs anchored around the ground ring -->
            <g fill="#fde047" stroke="#991b1b" stroke-width="1.3" stroke-linejoin="round">
              <polygon points="15,24 20,21 24,24 20,27"/>
              <polygon points="117,24 112,21 108,24 112,27"/>
              <polygon points="66,33 70,36 66,39 62,36"/>
              <polygon points="39,30.5 43,32 39.5,34.5 36.5,32.5"/>
              <polygon points="93,30.5 95.5,32.5 92.5,34.5 89,32"/>
            </g>
          </svg>

          <!-- Sleek tightly controlled cel-shaded flame mantle & magma-rune armor accents (crystal-clear center) -->
          <div class="sl-fire-skin-mantle-wrap">
            <div class="sl-fire-skin-sheen"></div>
            <svg class="sl-fire-skin-mantle-svg" viewBox="0 0 132 132" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Outer warm crimson-ember protective contour arc framing open central silhouette -->
              <path d="M23 96 C13 78, 13 52, 23 32 C30 19, 43 14, 54 13 M109 96 C119 78, 119 52, 109 32 C102 19, 89 14, 78 13"
                    stroke="#991b1b" stroke-width="3.8" stroke-linecap="round" opacity="0.78"/>
              <path d="M23 96 C13 78, 13 52, 23 32 C30 19, 43 14, 54 13 M109 96 C119 78, 119 52, 109 32 C102 19, 89 14, 78 13"
                    stroke="#fb923c" stroke-width="1.8" stroke-linecap="round"/>

              <!-- Left sleek protective flame mantle & glowing magma-rune shoulder plate -->
              <path class="sl-fire-skin-tongue t1"
                    d="M17 94 C10 79, 10 56, 19 36 C24 25, 34 19, 43 18 C34 29, 28 44, 27 62 C26 76, 28 87, 25 97 Z"
                    fill="rgba(249, 115, 22, 0.36)" stroke="#991b1b" stroke-width="2.4" stroke-linejoin="round"/>
              <path d="M19 88 C14 74, 15 54, 23 36 C27 28, 33 23, 39 21 C32 32, 27 46, 26 63 C25 75, 25 83, 23 90 Z"
                    fill="rgba(251, 191, 36, 0.42)"/>
              <path d="M20 56 C21 43, 27 31, 36 24" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" opacity="0.94"/>
              <!-- Left magma-rune shoulder armor accent -->
              <polygon points="15,43 28,27 38,26 29,39 22,49"
                       fill="rgba(253, 224, 71, 0.38)" stroke="#991b1b" stroke-width="1.9" stroke-linejoin="round"/>
              <path d="M20 41 L29 31" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>

              <!-- Right sleek protective flame mantle & glowing magma-rune shoulder plate -->
              <path class="sl-fire-skin-tongue t2"
                    d="M115 94 C122 79, 122 56, 113 36 C108 25, 98 19, 89 18 C98 29, 104 44, 105 62 C106 76, 104 87, 107 97 Z"
                    fill="rgba(234, 88, 12, 0.36)" stroke="#991b1b" stroke-width="2.4" stroke-linejoin="round"/>
              <path d="M113 88 C118 74, 117 54, 109 36 C105 28, 99 23, 93 21 C100 32, 105 46, 106 63 C107 75, 107 83, 109 90 Z"
                    fill="rgba(251, 191, 36, 0.38)"/>
              <path d="M112 56 C111 43, 105 31, 96 24" stroke="#fef9c3" stroke-width="2" stroke-linecap="round" opacity="0.9"/>
              <!-- Right magma-rune shoulder armor accent -->
              <polygon points="117,43 104,27 94,26 103,39 110,49"
                       fill="rgba(253, 224, 71, 0.34)" stroke="#991b1b" stroke-width="1.9" stroke-linejoin="round"/>
              <path d="M112 41 L103 31" stroke="#fef9c3" stroke-width="1.5" stroke-linecap="round"/>

              <!-- Top empowering flame-crest rune chevron -->
              <path d="M55 16 L66 8 L77 16 L66 19 Z"
                    fill="rgba(251, 191, 36, 0.56)" stroke="#991b1b" stroke-width="2.2" stroke-linejoin="round"/>
              <path d="M60 15 L66 10.5 L72 15 L66 16.8 Z" fill="#ffffff" opacity="0.92"/>
            </svg>
          </div>

          <!-- Orderly rising golden-orange heat sparks (crisp 2D SVG, zero dark smoke) -->
          <svg class="sl-fire-skin-spark sp1" viewBox="0 0 14 18" fill="none"><path d="M7 1 C9.5 6, 12 9, 7 17 C2 9, 4.5 6, 7 1 Z" fill="#fbbf24" stroke="#991b1b" stroke-width="1.4"/><path d="M7 4 C8.2 7, 9 9, 7 13 C5 9, 5.8 7, 7 4 Z" fill="#ffffff"/></svg>
          <svg class="sl-fire-skin-spark sp2" viewBox="0 0 14 18" fill="none"><path d="M7 1 C9.5 6, 12 9, 7 17 C2 9, 4.5 6, 7 1 Z" fill="#f97316" stroke="#991b1b" stroke-width="1.4"/><path d="M7 4 C8.2 7, 9 9, 7 13 C5 9, 5.8 7, 7 4 Z" fill="#fef08a"/></svg>
          <svg class="sl-fire-skin-spark sp3" viewBox="0 0 14 18" fill="none"><path d="M7 1 C9.5 6, 12 9, 7 17 C2 9, 4.5 6, 7 1 Z" fill="#fde047" stroke="#b91c1c" stroke-width="1.3"/><path d="M7 4.5 C8 7, 8.6 9, 7 12.5 C5.4 9, 6 7, 7 4.5 Z" fill="#ffffff"/></svg>
          <svg class="sl-fire-skin-spark sp4" viewBox="0 0 14 18" fill="none"><path d="M7 1 C9.5 6, 12 9, 7 17 C2 9, 4.5 6, 7 1 Z" fill="#fb923c" stroke="#991b1b" stroke-width="1.4"/><path d="M7 4 C8.2 7, 9 9, 7 13 C5 9, 5.8 7, 7 4 Z" fill="#ffffff"/></svg>

          <!-- Clean molten-gold & white heat motes -->
          <span class="sl-fire-skin-mote m1"></span>
          <span class="sl-fire-skin-mote m2"></span>
          <span class="sl-fire-skin-mote m3"></span>
          <span class="sl-fire-skin-mote m4"></span>
        </div>
      `;
    case 'ice_skin':
      return `
        <div class="status-loop-fx status-loop-ice-skin" aria-hidden="true">
          <!-- Finely etched elliptical snowflake rune ring rotating smoothly flat on the ground plane -->
          <svg class="sl-ice-skin-base-svg" viewBox="0 0 132 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="66" cy="24" rx="55" ry="13"
                     fill="rgba(186, 230, 253, 0.16)" stroke="#0c4a6e" stroke-width="2.8"/>
            <ellipse cx="66" cy="24" rx="53.5" ry="12.2"
                     stroke="#38bdf8" stroke-width="1.8"/>
            <ellipse class="sl-ice-skin-ring-dash" cx="66" cy="24" rx="48" ry="10.2"
                     stroke="#e0f2fe" stroke-width="1.4" stroke-dasharray="14 8 4 8" stroke-linecap="round"/>
            <!-- Perspective-flattened rotating 6-point etched snowflake rune -->
            <g transform="translate(66 24) scale(1 0.24)">
              <g class="sl-ice-skin-snowflake-spin" stroke="#bae6fd" stroke-width="2.2" stroke-linecap="round">
                <line x1="-42" y1="0" x2="42" y2="0"/>
                <line x1="-21" y1="-36.4" x2="21" y2="36.4"/>
                <line x1="21" y1="-36.4" x2="-21" y2="36.4"/>
                <polygon points="0,-24 20.8,-12 20.8,12 0,24 -20.8,12 -20.8,-12"
                         fill="rgba(103, 232, 249, 0.14)" stroke="#67e8f9" stroke-width="2"/>
                <path d="M-32 -8 L-26 0 L-32 8 M32 -8 L26 0 L32 8" stroke="#ffffff" stroke-width="2"/>
              </g>
            </g>
          </svg>

          <!-- Sleek faceted translucent ice crystal plates & orderly frost-crest fins (crystal-clear center) -->
          <div class="sl-ice-skin-shell-wrap">
            <div class="sl-ice-skin-sheen"></div>
            <svg class="sl-ice-skin-shell-svg" viewBox="0 0 132 132" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Delicate outer pale-aqua contour arc framing open central silhouette -->
              <path d="M23 94 L15 64 L21 36 L40 18 M109 94 L117 64 L111 36 L92 18"
                    stroke="#0c4a6e" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>
              <path d="M23 94 L15 64 L21 36 L40 18 M109 94 L117 64 L111 36 L92 18"
                    stroke="#67e8f9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Left orderly faceted ice crystal shoulder plate & frost-crest fin -->
              <polygon points="9,44 26,22 41,20 30,36 24,52 13,56"
                       fill="rgba(56, 189, 248, 0.34)" stroke="#0c4a6e" stroke-width="2.4" stroke-linejoin="round"/>
              <polygon points="11,44 26,24 37,22 28,35 22,48"
                       fill="rgba(224, 242, 254, 0.44)"/>
              <polygon points="24,52 30,36 41,20 35,38 28,53"
                       fill="rgba(37, 99, 235, 0.32)"/>
              <polygon points="14,61 23,58 26,82 19,95 12,80"
                       fill="rgba(14, 165, 233, 0.34)" stroke="#0c4a6e" stroke-width="2.2" stroke-linejoin="round"/>
              <polygon points="15,62 21,60 22,78 15,79"
                       fill="rgba(186, 230, 253, 0.42)"/>
              <path d="M12 43 L26 25 L38 22" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.95"/>
              <path d="M15 64 L18 79" stroke="#e0f2fe" stroke-width="1.5" stroke-linecap="round" opacity="0.88"/>

              <!-- Right orderly faceted ice crystal shoulder plate & frost-crest fin -->
              <polygon points="123,44 106,22 91,20 102,36 108,52 119,56"
                       fill="rgba(37, 99, 235, 0.32)" stroke="#0c4a6e" stroke-width="2.4" stroke-linejoin="round"/>
              <polygon points="121,44 106,24 95,22 104,35 110,48"
                       fill="rgba(186, 230, 253, 0.42)"/>
              <polygon points="118,61 109,58 106,82 113,95 120,80"
                       fill="rgba(14, 165, 233, 0.34)" stroke="#0c4a6e" stroke-width="2.2" stroke-linejoin="round"/>
              <polygon points="117,62 111,60 110,78 117,79"
                       fill="rgba(224, 242, 254, 0.38)"/>
              <path d="M120 43 L106 25 L94 22" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" opacity="0.9"/>
              <path d="M117 64 L114 79" stroke="#bae6fd" stroke-width="1.4" stroke-linecap="round" opacity="0.82"/>

              <!-- Refined frost-crest diamond crown fin at top rim -->
              <polygon points="56,16 66,8 76,16 66,20"
                       fill="rgba(103, 232, 249, 0.48)" stroke="#0c4a6e" stroke-width="2.2" stroke-linejoin="round"/>
              <polygon points="59,15 66,10 73,15 66,17" fill="#ffffff" opacity="0.88"/>
            </svg>
          </div>

          <!-- Faint shimmering cold mist drifting lightly downward along lower edges -->
          <span class="sl-ice-skin-mist m1"></span>
          <span class="sl-ice-skin-mist m2"></span>
          <span class="sl-ice-skin-mist m3"></span>

          <!-- Twinkling diamond-shaped ice sparkles (2D SVG, replacing emojis) -->
          <svg class="sl-ice-skin-diamond d1" viewBox="0 0 16 18" fill="none"><polygon points="8,1 14,9 8,17 2,9" fill="#67e8f9" stroke="#0c4a6e" stroke-width="1.5" stroke-linejoin="round"/><polygon points="8,2.5 12,9 8,9" fill="#ffffff"/></svg>
          <svg class="sl-ice-skin-diamond d2" viewBox="0 0 16 18" fill="none"><polygon points="8,1 14,9 8,17 2,9" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.5" stroke-linejoin="round"/><polygon points="8,2.5 12,9 8,9" fill="#ffffff"/></svg>
          <svg class="sl-ice-skin-diamond d3" viewBox="0 0 16 18" fill="none"><polygon points="8,1 14,9 8,17 2,9" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.5" stroke-linejoin="round"/><polygon points="8,2.5 12,9 8,9" fill="#e0f2fe"/></svg>
          <svg class="sl-ice-skin-diamond d4" viewBox="0 0 16 18" fill="none"><polygon points="8,1 14,9 8,17 2,9" fill="#ffffff" stroke="#0284c7" stroke-width="1.4" stroke-linejoin="round"/></svg>

          <!-- Orderly floating pale-aqua frost motes -->
          <span class="sl-ice-skin-mote mt1"></span>
          <span class="sl-ice-skin-mote mt2"></span>
          <span class="sl-ice-skin-mote mt3"></span>
          <span class="sl-ice-skin-mote mt4"></span>
        </div>
      `;
    case 'iron_body':
      return `
        <div class="status-loop-fx status-loop-iron-body" aria-hidden="true">
          <!-- Sturdy flat elliptical iron-ring anchor shimmering gently on the ground plane -->
          <svg class="sl-iron-base-svg" viewBox="0 0 132 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="66" cy="24" rx="55" ry="12.5"
                     fill="rgba(30, 41, 59, 0.28)" stroke="#0f172a" stroke-width="3.6"/>
            <ellipse cx="66" cy="24" rx="54" ry="11.8"
                     stroke="#64748b" stroke-width="2.4"/>
            <ellipse class="sl-iron-ring-shimmer" cx="66" cy="24" rx="51" ry="10.2"
                     stroke="#e2e8f0" stroke-width="1.8" stroke-dasharray="22 10 8 10" stroke-linecap="round"/>
            <ellipse cx="66" cy="24" rx="40" ry="7.2"
                     stroke="rgba(254, 249, 195, 0.45)" stroke-width="1.1" stroke-dasharray="10 12"/>
            <!-- Forged iron rivets & angular plate notches around ground anchor -->
            <g fill="#cbd5e1" stroke="#1e293b" stroke-width="1.4">
              <polygon points="15,24 20,21.5 23,24 20,26.5"/>
              <polygon points="117,24 112,21.5 109,24 112,26.5"/>
              <rect x="63" y="33" width="6" height="3.2" rx="1"/>
              <rect x="37" y="30.5" width="5" height="2.8" rx="1" transform="rotate(14 39.5 31.9)"/>
              <rect x="90" y="30.5" width="5" height="2.8" rx="1" transform="rotate(-14 92.5 31.9)"/>
            </g>
          </svg>

          <!-- Sleek translucent brushed-steel aura plates & angular metallic contours framing open central silhouette -->
          <div class="sl-iron-shell-wrap">
            <div class="sl-iron-sheen"></div>
            <svg class="sl-iron-shell-svg" viewBox="0 0 132 132" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Outer angular metallic energy contour frame (crystal-clear interior) -->
              <path d="M22 96 L14 66 L19 36 L36 19 L54 14 M110 96 L118 66 L113 36 L96 19 L78 14"
                    stroke="#1e293b" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.88"/>
              <path d="M22 96 L14 66 L19 36 L36 19 L54 14 M110 96 L118 66 L113 36 L96 19 L78 14"
                    stroke="#cbd5e1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>

              <!-- Left layered brushed-steel shoulder pauldron & beveled flank plate -->
              <polygon points="17,44 35,23 47,22 33,39 27,54 15,58"
                       fill="rgba(203, 213, 225, 0.34)" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
              <polygon points="19,44 35,25 43,24 31,38 25,50"
                       fill="rgba(241, 245, 249, 0.36)"/>
              <polygon points="14,62 24,59 27,82 22,98 14,84"
                       fill="rgba(100, 116, 139, 0.34)" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
              <path d="M19 43 L34 26 L44 24" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" opacity="0.92"/>
              <path d="M17 65 L20 82" stroke="#e2e8f0" stroke-width="1.6" stroke-linecap="round" opacity="0.82"/>

              <!-- Right layered brushed-steel shoulder pauldron & beveled flank plate -->
              <polygon points="115,44 97,23 85,22 99,39 105,54 117,58"
                       fill="rgba(148, 163, 184, 0.32)" stroke="#1e293b" stroke-width="2.6" stroke-linejoin="round"/>
              <polygon points="113,44 97,25 89,24 101,38 107,50"
                       fill="rgba(226, 232, 240, 0.3)"/>
              <polygon points="118,62 108,59 105,82 110,98 118,84"
                       fill="rgba(71, 85, 105, 0.36)" stroke="#1e293b" stroke-width="2.4" stroke-linejoin="round"/>
              <path d="M112 43 L97 26 L88 24" stroke="#f8fafc" stroke-width="1.9" stroke-linecap="round" opacity="0.86"/>
              <path d="M114 66 L111 82" stroke="#cbd5e1" stroke-width="1.5" stroke-linecap="round" opacity="0.78"/>

              <!-- Subtle top steel-crest chevron accent above silhouette -->
              <path d="M53 15 L66 9 L79 15" stroke="#1e293b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M53 15 L66 9 L79 15" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M59 12 L66 9 L72 12" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" opacity="0.95"/>
            </svg>
          </div>

          <!-- Sharp silver-white 4-point metallic glints around shoulders and base -->
          <svg class="sl-iron-glint g1" viewBox="0 0 18 18" fill="none"><path d="M9 1 L10.8 7.2 L17 9 L10.8 10.8 L9 17 L7.2 10.8 L1 9 L7.2 7.2 Z" fill="#ffffff" stroke="#334155" stroke-width="1.1"/></svg>
          <svg class="sl-iron-glint g2" viewBox="0 0 18 18" fill="none"><path d="M9 1 L10.8 7.2 L17 9 L10.8 10.8 L9 17 L7.2 10.8 L1 9 L7.2 7.2 Z" fill="#fef9c3" stroke="#475569" stroke-width="1.1"/></svg>
          <svg class="sl-iron-glint g3" viewBox="0 0 18 18" fill="none"><path d="M9 1 L10.8 7.2 L17 9 L10.8 10.8 L9 17 L7.2 10.8 L1 9 L7.2 7.2 Z" fill="#e2e8f0" stroke="#1e293b" stroke-width="1.1"/></svg>
          <svg class="sl-iron-glint g4" viewBox="0 0 18 18" fill="none"><path d="M9 1 L10.8 7.2 L17 9 L10.8 10.8 L9 17 L7.2 10.8 L1 9 L7.2 7.2 Z" fill="#ffffff" stroke="#334155" stroke-width="1.1"/></svg>

          <!-- Faint forging-spark motes flickering intermittently around shoulders and base -->
          <span class="sl-iron-spark s1"></span>
          <span class="sl-iron-spark s2"></span>
          <span class="sl-iron-spark s3"></span>
          <span class="sl-iron-spark s4"></span>
        </div>
      `;
    case 'golden_bell_shield':
      return `
        <div class="status-loop-fx status-loop-golden-bell" aria-hidden="true">
          <!-- Softly pulsing golden acoustic ring pressed flat on the ground plane -->
          <svg class="sl-gbell-base-svg" viewBox="0 0 128 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse class="sl-gbell-acoustic" cx="64" cy="24" rx="56" ry="12"
                     stroke="rgba(254, 240, 138, 0.85)" stroke-width="1.8"/>
            <ellipse cx="64" cy="24" rx="50" ry="10.5"
                     fill="rgba(180, 83, 9, 0.22)" stroke="#78350f" stroke-width="2.6"/>
            <ellipse cx="64" cy="24" rx="49" ry="10"
                     stroke="#fbbf24" stroke-width="1.8" stroke-dasharray="16 6 5 6"/>
          </svg>

          <!-- Majestic semi-transparent ornate traditional golden temple bell dome (clear center) -->
          <div class="sl-gbell-dome-wrap">
            <div class="sl-gbell-sheen"></div>
            <svg class="sl-gbell-svg" viewBox="0 0 128 134" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Ornate bell crown / suspension loop finial -->
              <path d="M52 16 C52 7, 76 7, 76 16" stroke="#78350f" stroke-width="5.2" stroke-linecap="round"/>
              <path d="M52 16 C52 7, 76 7, 76 16" stroke="#fde047" stroke-width="2.6" stroke-linecap="round"/>
              <ellipse cx="64" cy="18" rx="15" ry="4.5" fill="rgba(251, 191, 36, 0.72)" stroke="#78350f" stroke-width="2.2"/>

              <!-- Main flared temple bell silhouette (crystal-clear interior for sprite readability) -->
              <path d="M27 48 C27 25, 44 18, 64 18 C84 18, 101 25, 101 48 C101 76, 107 95, 114 110 C100 118, 28 118, 14 110 C21 95, 27 76, 27 48 Z"
                    fill="rgba(254, 249, 195, 0.11)" stroke="#78350f" stroke-width="3.4" stroke-linejoin="round"/>
              <path d="M27 48 C27 25, 44 18, 64 18 C84 18, 101 25, 101 48 C101 76, 107 95, 114 110 C100 118, 28 118, 14 110 C21 95, 27 76, 27 48 Z"
                    stroke="#fde047" stroke-width="1.8" stroke-linejoin="round"/>

              <!-- Arched shoulder rune band & cloud-scroll filigree -->
              <path d="M29 38 C45 43, 83 43, 99 38" stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M31 35 C47 40, 81 40, 97 35" stroke="#fef9c3" stroke-width="1.2" stroke-dasharray="6 5" stroke-linecap="round"/>

              <!-- Flared lower bell rim band with stylized cloud-scroll & lotus-petal scallops -->
              <path d="M18 102 C40 110, 88 110, 110 102" stroke="#f59e0b" stroke-width="2.6" stroke-linecap="round"/>
              <path d="M22 106 C32 101, 40 109, 50 106 C60 103, 68 103, 78 106 C88 109, 96 101, 106 106"
                    stroke="#fef08a" stroke-width="1.8" stroke-linecap="round"/>

              <!-- Pure-white glossy specular highlight along curved left shoulder -->
              <path d="M32 48 C32 32, 43 24, 56 22" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.92"/>
              <path d="M31 62 C31 58, 31.5 55, 32 53" stroke="#fef9c3" stroke-width="2" stroke-linecap="round" opacity="0.82"/>
            </svg>
          </div>

          <!-- Tiny luminous golden spirit-motes drifting slowly upward -->
          <span class="sl-gbell-mote m1"></span>
          <span class="sl-gbell-mote m2"></span>
          <span class="sl-gbell-mote m3"></span>
          <span class="sl-gbell-mote m4"></span>
        </div>
      `;
    case 'elemental_ward':
      return `
        <div class="status-loop-fx status-loop-elemental-ward" aria-hidden="true">
          <!-- Delicate semi-transparent iridescent prismatic barrier shell (crystal-clear center) -->
          <div class="sl-eward-prism-ring"></div>

          <!-- Two thin glowing elliptical rune rings tilted at crossing angles -->
          <svg class="sl-eward-orbit-svg" viewBox="0 0 130 130" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g transform="rotate(28 65 65)">
              <ellipse class="sl-eward-ring-a" cx="65" cy="65" rx="58" ry="22"
                       stroke="rgba(103, 232, 249, 0.85)" stroke-width="2" stroke-dasharray="18 8 6 8" stroke-linecap="round"/>
              <ellipse cx="65" cy="65" rx="58" ry="22"
                       stroke="rgba(244, 114, 182, 0.48)" stroke-width="1"/>
            </g>
            <g transform="rotate(-28 65 65)">
              <ellipse class="sl-eward-ring-b" cx="65" cy="65" rx="58" ry="22"
                       stroke="rgba(254, 240, 138, 0.85)" stroke-width="2" stroke-dasharray="16 8 6 8" stroke-linecap="round"/>
              <ellipse cx="65" cy="65" rx="58" ry="22"
                       stroke="rgba(52, 211, 153, 0.5)" stroke-width="1"/>
            </g>
            <!-- Subtle pearl-white curved specular sheen on rim -->
            <path d="M26 36 C36 20, 52 13, 70 14" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.88"/>
          </svg>

          <!-- 4 tiny faceted elemental crystal motes (Fire-Red, Water-Cyan, Wind-Emerald, Earth-Amber) -->
          <svg class="sl-eward-crystal c1" viewBox="0 0 20 24" fill="none"><polygon points="10,2 17,12 10,22 3,12" fill="#f87171" stroke="#450a0a" stroke-width="2" stroke-linejoin="round"/><polygon points="10,2 17,12 10,12" fill="#fecaca"/><polygon points="10,4 12,10 10,11 8,10" fill="#ffffff"/></svg>
          <svg class="sl-eward-crystal c2" viewBox="0 0 20 24" fill="none"><polygon points="10,2 17,12 10,22 3,12" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2" stroke-linejoin="round"/><polygon points="10,2 17,12 10,12" fill="#bae6fd"/><polygon points="10,4 12,10 10,11 8,10" fill="#ffffff"/></svg>
          <svg class="sl-eward-crystal c3" viewBox="0 0 20 24" fill="none"><polygon points="10,2 17,12 10,22 3,12" fill="#34d399" stroke="#064e3b" stroke-width="2" stroke-linejoin="round"/><polygon points="10,2 17,12 10,12" fill="#a7f3d0"/><polygon points="10,4 12,10 10,11 8,10" fill="#ffffff"/></svg>
          <svg class="sl-eward-crystal c4" viewBox="0 0 20 24" fill="none"><polygon points="10,2 17,12 10,22 3,12" fill="#fbbf24" stroke="#78350f" stroke-width="2" stroke-linejoin="round"/><polygon points="10,2 17,12 10,12" fill="#fef08a"/><polygon points="10,4 12,10 10,11 8,10" fill="#ffffff"/></svg>
        </div>
      `;
    case 'iron_fortress':
      return `
        <div class="status-loop-fx status-loop-iron-fortress" aria-hidden="true">
          <!-- Wide horizontal linked hexagonal steel-plate rune formation anchored on the ground plane -->
          <div class="sl-fortress-floor-wrap">
            <div class="sl-fortress-sheen"></div>
            <svg class="sl-fortress-floor-svg" viewBox="0 0 210 66" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Deep gunmetal shadow bed beneath linked hex formation -->
              <ellipse cx="105" cy="40" rx="96" ry="18" fill="rgba(15, 23, 42, 0.34)"/>

              <!-- Glowing bronze-gold energy conduits linking left, center & right steel-plate seals -->
              <path d="M12 40 L198 40" stroke="#78350f" stroke-width="5.2" stroke-linecap="round"/>
              <path d="M12 40 L198 40" stroke="#d97706" stroke-width="2.6" stroke-linecap="round"/>
              <path class="sl-fortress-conduit" d="M14 40 L196 40" stroke="#fef08a" stroke-width="1.6" stroke-dasharray="12 10" stroke-linecap="round"/>

              <!-- Left interlocking hexagonal steel plate -->
              <polygon points="18,40 31,29 55,29 68,40 55,51 31,51"
                       fill="rgba(71, 85, 105, 0.44)" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
              <polygon points="21,40 32.5,30.8 53.5,30.8 65,40 53.5,49.2 32.5,49.2"
                       fill="rgba(148, 163, 184, 0.28)" stroke="#94a3b8" stroke-width="1.3" stroke-linejoin="round"/>
              <polygon points="33,40 39,35 47,35 53,40 47,45 39,45"
                       fill="rgba(34, 211, 238, 0.16)" stroke="#d97706" stroke-width="1.3" stroke-linejoin="round"/>
              <circle cx="43" cy="40" r="2.2" fill="#67e8f9"/>

              <!-- Right interlocking hexagonal steel plate -->
              <polygon points="142,40 155,29 179,29 192,40 179,51 155,51"
                       fill="rgba(71, 85, 105, 0.46)" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
              <polygon points="145,40 156.5,30.8 177.5,30.8 189,40 177.5,49.2 156.5,49.2"
                       fill="rgba(203, 213, 225, 0.3)" stroke="#cbd5e1" stroke-width="1.3" stroke-linejoin="round"/>
              <polygon points="157,40 163,35 171,35 177,40 171,45 163,45"
                       fill="rgba(34, 211, 238, 0.2)" stroke="#f59e0b" stroke-width="1.3" stroke-linejoin="round"/>
              <circle cx="167" cy="40" r="2.2" fill="#67e8f9"/>

              <!-- Center main bastion hexagonal steel-plate rune seal -->
              <polygon points="64,40 83,24 127,24 146,40 127,56 83,56"
                       fill="rgba(51, 65, 85, 0.54)" stroke="#0f172a" stroke-width="3.4" stroke-linejoin="round"/>
              <polygon points="68,40 85,26.5 125,26.5 142,40 125,53.5 85,53.5"
                       fill="rgba(203, 213, 225, 0.3)" stroke="#e2e8f0" stroke-width="1.5" stroke-linejoin="round"/>
              <polygon points="82,40 94,31 116,31 128,40 116,49 94,49"
                       fill="rgba(30, 41, 59, 0.38)" stroke="#f59e0b" stroke-width="1.7" stroke-linejoin="round"/>
              <polygon points="94,40 100,35.5 110,35.5 116,40 110,44.5 100,44.5"
                       fill="rgba(103, 232, 249, 0.24)" stroke="#67e8f9" stroke-width="1.2" stroke-linejoin="round"/>
              <path d="M84 26.5 L125 26.5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.88"/>

              <!-- Pulsing fortress-amber conduit nodes -->
              <g class="sl-fortress-amber-nodes">
                <circle cx="66" cy="40" r="3.4" fill="#fbbf24" stroke="#78350f" stroke-width="1.4"/>
                <circle cx="144" cy="40" r="3.4" fill="#fbbf24" stroke="#78350f" stroke-width="1.4"/>
                <circle cx="18" cy="40" r="2.6" fill="#fde68a" stroke="#78350f" stroke-width="1.2"/>
                <circle cx="192" cy="40" r="2.8" fill="#fde68a" stroke="#78350f" stroke-width="1.2"/>
              </g>
            </svg>
          </div>

          <!-- Spectral battlement crest & angular iron-shield projection along front-most defensive edge -->
          <svg class="sl-fortress-rampart-svg" viewBox="0 0 64 106" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Translucent spectral battlement merlon crest behind front shield -->
            <path d="M22 36 L22 21 L30 21 L30 28 L37 28 L37 19 L46 19 L46 28 L53 28 L53 21 L59 21 L59 78 L22 78 Z"
                  fill="rgba(148, 163, 184, 0.2)" stroke="#334155" stroke-width="2" stroke-linejoin="round"/>
            <path d="M22 21 L30 21 M37 19 L46 19 M53 21 L59 21"
                  stroke="#fde68a" stroke-width="1.8" stroke-linecap="round"/>

            <!-- Angular iron kite-shield projection on front-most defensive edge -->
            <path d="M18 39 L40 31 L56 39 L53 71 L38 92 L20 71 Z"
                  fill="rgba(148, 163, 184, 0.34)" stroke="#0f172a" stroke-width="3.2" stroke-linejoin="round"/>
            <path d="M21 41 L40 34 L53 41 L50.5 69 L38 87.5 L22.5 69 Z"
                  fill="rgba(226, 232, 240, 0.24)" stroke="#f59e0b" stroke-width="1.7" stroke-linejoin="round"/>
            <!-- Center steel ridge & cool-cyan core energy diamond -->
            <path d="M39 34 L38 87" stroke="#475569" stroke-width="1.6"/>
            <path d="M22 41 L39 34.5" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" opacity="0.92"/>
            <polygon points="39,47 45,56 39,65 33,56"
                     fill="rgba(103, 232, 249, 0.48)" stroke="#0f172a" stroke-width="1.6" stroke-linejoin="round"/>
            <polygon points="39,50 42,56 39,62 36,56" fill="#ffffff" opacity="0.9"/>
          </svg>

          <!-- Low rear bastion anchor marker (keeps full upper character silhouette crystal clear) -->
          <svg class="sl-fortress-rear-crest" viewBox="0 0 36 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M6 34 L6 16 L13 16 L13 21 L20 21 L20 14 L29 14 L29 34 Z"
                  fill="rgba(100, 116, 139, 0.3)" stroke="#1e293b" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M7 16 L13 16 M20 14 L29 14" stroke="#fbbf24" stroke-width="1.6" stroke-linecap="round"/>
          </svg>

          <!-- Tiny floating silver-white forging sparks & fortress-amber rim motes -->
          <span class="sl-fortress-spark s1"></span>
          <span class="sl-fortress-spark s2"></span>
          <span class="sl-fortress-spark s3"></span>
          <span class="sl-fortress-spark s4"></span>
        </div>
      `;
    case 'energy_coat':
      return `
        <div class="status-loop-fx status-loop-energy-coat" aria-hidden="true">
          <!-- Smooth flowing translucent psychic-arcane shroud hugging outer silhouette (crystal-clear center) -->
          <div class="sl-ecoat-shroud-wrap">
            <div class="sl-ecoat-sheen"></div>
            <svg class="sl-ecoat-shroud-svg" viewBox="0 0 132 132" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Outer deep mystic-indigo contour + luminous astral-violet & sky-cyan barrier rim -->
              <path d="M66 13 C95 13, 114 35, 115 66 C116 92, 102 114, 66 117 C30 114, 16 92, 17 66 C18 35, 37 13, 66 13 Z"
                    fill="rgba(139, 92, 246, 0.06)" stroke="#312e81" stroke-width="3.6"/>
              <path d="M66 13 C95 13, 114 35, 115 66 C116 92, 102 114, 66 117 C30 114, 16 92, 17 66 C18 35, 37 13, 66 13 Z"
                    stroke="#a78bfa" stroke-width="2"/>
              <path class="sl-ecoat-ripple r1" d="M66 16.5 C92 16.5, 110 37, 111 66 C112 90, 99 110, 66 113 C33 110, 20 90, 21 66 C22 37, 40 16.5, 66 16.5 Z"
                    stroke="rgba(56, 189, 248, 0.78)" stroke-width="1.6" stroke-dasharray="26 14 10 14" stroke-linecap="round"/>

              <!-- Flowing pastel magenta-pink & sky-cyan energy ribbons along curved outer edges -->
              <path class="sl-ecoat-ripple r2" d="M22 48 C18 62, 20 82, 31 98 M110 48 C114 62, 112 82, 101 98"
                    stroke="rgba(244, 114, 182, 0.76)" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M27 33 C37 21, 50 16, 65 16" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.92"/>
              <path d="M21 44 C22 40, 23.5 37.5, 25 35.5" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" opacity="0.86"/>
              <path d="M106 82 C102 94, 93 104, 80 110" stroke="#f5d0fe" stroke-width="1.8" stroke-linecap="round" opacity="0.78"/>
            </svg>
          </div>

          <!-- Two delicate tilted elliptical rune rings softly orbiting perimeter with glowing geometric glyphs -->
          <svg class="sl-ecoat-rings-svg" viewBox="0 0 138 138" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g transform="rotate(-22 69 69)">
              <ellipse cx="69" cy="69" rx="61" ry="21" stroke="#312e81" stroke-width="3.2" opacity="0.58"/>
              <ellipse class="sl-ecoat-ring-a" cx="69" cy="69" rx="61" ry="21"
                       stroke="#38bdf8" stroke-width="1.9" stroke-dasharray="18 8 4 8" stroke-linecap="round"/>
              <!-- Geometric arcane glyph markers along Ring A -->
              <polygon points="10,69 14,65.5 18,69 14,72.5" fill="#e0f2fe" stroke="#1e1b4b" stroke-width="1"/>
              <polygon points="128,69 124,65.5 120,69 124,72.5" fill="#67e8f9" stroke="#1e1b4b" stroke-width="1"/>
              <polygon points="69,46 72,50.5 66,50.5" fill="#ffffff" stroke="#312e81" stroke-width="0.9"/>
              <circle cx="42" cy="86.5" r="2.1" fill="#f0abfc"/>
              <circle cx="96" cy="51.5" r="2.1" fill="#bae6fd"/>
            </g>
            <g transform="rotate(24 69 69)">
              <ellipse cx="69" cy="69" rx="59" ry="20" stroke="#312e81" stroke-width="2.8" opacity="0.52"/>
              <ellipse class="sl-ecoat-ring-b" cx="69" cy="69" rx="59" ry="20"
                       stroke="#c084fc" stroke-width="1.8" stroke-dasharray="15 9 5 9" stroke-linecap="round"/>
              <ellipse cx="69" cy="69" rx="59" ry="20"
                       stroke="rgba(244, 114, 182, 0.55)" stroke-width="1"/>
              <!-- Geometric arcane glyph markers along Ring B -->
              <polygon points="14,69 17.5,66 21,69 17.5,72" fill="#f5d0fe" stroke="#312e81" stroke-width="0.9"/>
              <polygon points="124,69 120.5,66 117,69 120.5,72" fill="#ffffff" stroke="#312e81" stroke-width="0.9"/>
              <circle cx="69" cy="89" r="2.2" fill="#67e8f9"/>
            </g>
          </svg>

          <!-- Tiny floating star-shaped mana motes drifting gracefully upward -->
          <svg class="sl-ecoat-star st1" viewBox="0 0 18 18" fill="none"><path d="M9 1 L10.9 7.1 L17 9 L10.9 10.9 L9 17 L7.1 10.9 L1 9 L7.1 7.1 Z" fill="#ffffff" stroke="#6366f1" stroke-width="1.2"/></svg>
          <svg class="sl-ecoat-star st2" viewBox="0 0 18 18" fill="none"><path d="M9 1 L10.9 7.1 L17 9 L10.9 10.9 L9 17 L7.1 10.9 L1 9 L7.1 7.1 Z" fill="#67e8f9" stroke="#312e81" stroke-width="1.2"/></svg>
          <svg class="sl-ecoat-star st3" viewBox="0 0 18 18" fill="none"><path d="M9 1 L10.9 7.1 L17 9 L10.9 10.9 L9 17 L7.1 10.9 L1 9 L7.1 7.1 Z" fill="#f5d0fe" stroke="#4c1d95" stroke-width="1.2"/></svg>
          <svg class="sl-ecoat-star st4" viewBox="0 0 18 18" fill="none"><path d="M9 1 L10.9 7.1 L17 9 L10.9 10.9 L9 17 L7.1 10.9 L1 9 L7.1 7.1 Z" fill="#e0f2fe" stroke="#312e81" stroke-width="1.1"/></svg>

          <!-- Pale lavender-cyan sparkles drifting upward -->
          <span class="sl-ecoat-sparkle sp1"></span>
          <span class="sl-ecoat-sparkle sp2"></span>
          <span class="sl-ecoat-sparkle sp3"></span>
          <span class="sl-ecoat-sparkle sp4"></span>
        </div>
      `;
    case 'shield':
      return `
        <div class="status-loop-fx status-loop-shield" aria-hidden="true">
          <!-- Softly rotating thin elliptical energy anchor ring on ground plane -->
          <svg class="sl-shield-base-svg" viewBox="0 0 124 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse class="sl-shield-anchor" cx="62" cy="22" rx="48" ry="10.5"
                     stroke="rgba(56, 189, 248, 0.8)" stroke-width="2" stroke-dasharray="18 8 6 8" stroke-linecap="round"/>
            <ellipse cx="62" cy="22" rx="34" ry="6.8"
                     stroke="rgba(254, 240, 138, 0.65)" stroke-width="1.2"/>
          </svg>

          <!-- Sleek semi-transparent spherical barrier dome with outer-rim hex grid & glossy sheen -->
          <div class="sl-shield-dome">
            <div class="sl-shield-sheen"></div>
            <svg class="sl-shield-hex-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Radiant outer rim + faint warm pale-gold inner accent rim -->
              <circle cx="60" cy="60" r="53" stroke="#0c4a6e" stroke-width="3.2" opacity="0.55"/>
              <circle cx="60" cy="60" r="52" stroke="#38bdf8" stroke-width="2.4"/>
              <circle cx="60" cy="60" r="48.5" stroke="rgba(254, 240, 138, 0.52)" stroke-width="1.2" stroke-dasharray="22 14"/>

              <!-- Hexagonal energy grid concentrated along curved outer rims (center crystal clear) -->
              <g class="sl-shield-hex-grid" stroke="rgba(103, 232, 249, 0.72)" stroke-width="1.35" fill="rgba(56, 189, 248, 0.14)">
                <polygon points="22,42 29,38 36,42 36,50 29,54 22,50"/>
                <polygon points="15,55 22,51 29,55 29,63 22,67 15,63"/>
                <polygon points="22,68 29,64 36,68 36,76 29,80 22,76"/>
                <polygon points="84,42 91,38 98,42 98,50 91,54 84,50"/>
                <polygon points="91,55 98,51 105,55 105,63 98,67 91,63"/>
                <polygon points="84,68 91,64 98,68 98,76 91,80 84,76"/>
                <polygon points="53,12 60,8 67,12 67,20 60,24 53,20"/>
              </g>

              <!-- Crisp pure-white glossy specular highlight arcs -->
              <path d="M23 34 C32 20, 48 13, 66 13" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>
              <path d="M18 46 C19 41, 20.5 38, 22 36" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
              <path d="M98 76 C93 88, 84 97, 72 103" stroke="#bae6fd" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
            </svg>
          </div>

          <!-- Tiny floating diamond-shaped cyan-white energy motes around perimeter -->
          <svg class="sl-shield-mote m1" viewBox="0 0 14 14" fill="none"><path d="M7 1 L11 7 L7 13 L3 7 Z" fill="#ffffff" stroke="#0284c7" stroke-width="1.2"/></svg>
          <svg class="sl-shield-mote m2" viewBox="0 0 14 14" fill="none"><path d="M7 1 L11 7 L7 13 L3 7 Z" fill="#67e8f9" stroke="#0369a1" stroke-width="1.2"/></svg>
          <svg class="sl-shield-mote m3" viewBox="0 0 14 14" fill="none"><path d="M7 1 L11 7 L7 13 L3 7 Z" fill="#fef08a" stroke="#0284c7" stroke-width="1.1"/></svg>
          <svg class="sl-shield-mote m4" viewBox="0 0 14 14" fill="none"><path d="M7 1 L11 7 L7 13 L3 7 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.2"/></svg>
        </div>
      `;
    case 'taunt':
      return `
        <div class="status-loop-fx status-loop-taunt" aria-hidden="true">
          <!-- Rhythmic pulsing elliptical aggro waves radiating outward on the ground plane -->
          <svg class="sl-taunt-base-svg" viewBox="0 0 136 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse class="sl-taunt-wave w1" cx="68" cy="24" rx="56" ry="13"
                     stroke="#ef4444" stroke-width="2.6"/>
            <ellipse class="sl-taunt-wave w2" cx="68" cy="24" rx="56" ry="13"
                     stroke="#ffffff" stroke-width="1.6"/>
            <ellipse cx="68" cy="24" rx="48" ry="10.5"
                     fill="rgba(185, 28, 28, 0.2)" stroke="#7f1d1d" stroke-width="3"/>
            <ellipse cx="68" cy="24" rx="46.5" ry="9.8"
                     stroke="#f59e0b" stroke-width="1.7" stroke-dasharray="16 8 6 8" stroke-linecap="round"/>
          </svg>

          <!-- Upward-streaming crimson-amber aura streaks hugging outer flanks (crystal-clear center) -->
          <svg class="sl-taunt-flanks-svg" viewBox="0 0 132 128" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path class="sl-taunt-streak st1"
                  d="M17 98 C12 78, 12 52, 20 30 C23 44, 24 62, 25 84 Z"
                  fill="rgba(220, 38, 38, 0.42)" stroke="#7f1d1d" stroke-width="2.2" stroke-linejoin="round"/>
            <path class="sl-taunt-streak st1" d="M18 82 C16 66, 17 48, 20 35"
                  stroke="#fbbf24" stroke-width="1.9" stroke-linecap="round"/>
            <path class="sl-taunt-streak st2"
                  d="M115 98 C120 78, 120 52, 112 30 C109 44, 108 62, 107 84 Z"
                  fill="rgba(220, 38, 38, 0.42)" stroke="#7f1d1d" stroke-width="2.2" stroke-linejoin="round"/>
            <path class="sl-taunt-streak st2" d="M114 82 C116 66, 115 48, 112 35"
                  stroke="#fbbf24" stroke-width="1.9" stroke-linecap="round"/>
            <path class="sl-taunt-streak st3" d="M11 76 L13 48 M121 76 L119 48"
                  stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.88"/>
          </svg>

          <!-- Iconic glowing red-gold shield & "!" target-reticle emblem bobbing above head space -->
          <svg class="sl-taunt-emblem-svg" viewBox="0 0 46 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Stylized gold target-reticle brackets -->
            <path d="M5 14 L5 6 L13 6 M33 6 L41 6 L41 14 M5 28 L5 36 L13 36 M33 36 L41 36 L41 28"
                  stroke="#7f1d1d" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M5 14 L5 6 L13 6 M33 6 L41 6 L41 14 M5 28 L5 36 L13 36 M33 36 L41 36 L41 28"
                  stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <!-- Bold cel-shaded crimson-gold aggro shield crest -->
            <path d="M23 7 L35 12 L33.5 26.5 L23 36.5 L12.5 26.5 L11 12 Z"
                  fill="#dc2626" stroke="#450a0a" stroke-width="2.8" stroke-linejoin="round"/>
            <path d="M23 9.5 L32.5 13.5 L31.2 25.5 L23 33.5 L14.8 25.5 L13.5 13.5 Z"
                  fill="rgba(239, 68, 68, 0.9)" stroke="#fbbf24" stroke-width="1.6" stroke-linejoin="round"/>
            <!-- Commanding "!" exclamation mark inside shield -->
            <rect x="21.1" y="14" width="3.8" height="10.2" rx="1.6" fill="#ffffff" stroke="#7f1d1d" stroke-width="0.9"/>
            <circle cx="23" cy="27.8" r="2.1" fill="#fef08a" stroke="#7f1d1d" stroke-width="0.9"/>
          </svg>

          <!-- Faint sharp downward-suppressing spark motes drifting off outer rings -->
          <span class="sl-taunt-suppress s1"></span>
          <span class="sl-taunt-suppress s2"></span>
          <span class="sl-taunt-suppress s3"></span>
          <span class="sl-taunt-suppress s4"></span>
        </div>
      `;
    case 'counter_stance':
      return `
        <div class="status-loop-fx status-loop-counter-stance" aria-hidden="true">
          <!-- Finely etched elliptical focus ring spinning steadily flat on the ground plane -->
          <svg class="sl-counter-base-svg" viewBox="0 0 134 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="67" cy="24" rx="54" ry="12.5"
                     fill="rgba(30, 58, 138, 0.16)" stroke="#1e293b" stroke-width="2.8"/>
            <ellipse cx="67" cy="24" rx="52.5" ry="11.8"
                     stroke="#38bdf8" stroke-width="1.8"/>
            <ellipse class="sl-counter-focus-track" cx="67" cy="24" rx="46.5" ry="9.8"
                     stroke="#e2e8f0" stroke-width="1.6" stroke-dasharray="18 8 4 8" stroke-linecap="round"/>
            <ellipse cx="67" cy="24" rx="37" ry="7"
                     stroke="rgba(254, 240, 138, 0.55)" stroke-width="1.1" stroke-dasharray="9 11"/>
            <!-- Etched directional compass ticks -->
            <g stroke="#ffffff" stroke-width="1.6" stroke-linecap="round">
              <line x1="14" y1="24" x2="21" y2="24"/>
              <line x1="113" y1="24" x2="120" y2="24"/>
              <line x1="67" y1="33" x2="67" y2="37"/>
            </g>
          </svg>

          <!-- Razor-sharp curved translucent deflecting arcs on front flank + coiling shoulder readiness wisps -->
          <svg class="sl-counter-arcs-svg" viewBox="0 0 132 132" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Subtle upward-coiling wind-silver readiness wisps clinging lightly around shoulders (center crystal clear) -->
            <path class="sl-counter-wisp w1" d="M22 52 C14 40, 18 25, 32 19 C24 28, 22 39, 27 49"
                  stroke="#1e3a8a" stroke-width="3.2" stroke-linecap="round" opacity="0.65"/>
            <path class="sl-counter-wisp w1" d="M22 52 C14 40, 18 25, 32 19"
                  stroke="#e2e8f0" stroke-width="1.6" stroke-linecap="round"/>
            <path class="sl-counter-wisp w2" d="M98 18 C110 24, 114 36, 108 48"
                  stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" opacity="0.78"/>

            <!-- Primary razor-sharp curved translucent deflecting parry arc along front flank -->
            <g class="sl-counter-parry-arc a1">
              <path d="M93 18 C119 37, 123 79, 98 106 C113 80, 110 42, 93 18 Z"
                    fill="rgba(56, 189, 248, 0.34)" stroke="#1e3a8a" stroke-width="2.6" stroke-linejoin="round"/>
              <path d="M96 22 C116 40, 119 76, 100 101 C111 78, 109 44, 96 22 Z"
                    fill="rgba(226, 232, 240, 0.56)"/>
              <path d="M96 21 C117 40, 120 77, 100 103"
                    stroke="#ffffff" stroke-width="2.3" stroke-linecap="round"/>
            </g>

            <!-- Secondary inner deflecting arc echoing readiness -->
            <g class="sl-counter-parry-arc a2">
              <path d="M104 34 C118 49, 120 74, 108 92 C114 75, 113 51, 104 34 Z"
                    fill="rgba(254, 240, 138, 0.28)" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round"/>
              <path d="M105 36 C116 50, 118 73, 108 90"
                    stroke="#fef08a" stroke-width="1.5" stroke-linecap="round"/>
            </g>
          </svg>

          <!-- Two sharp four-point star cross-flares flashing at deliberate intervals in the front ready-zone -->
          <svg class="sl-counter-flare f1" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 1 L16.2 11.8 L27 14 L16.2 16.2 L14 27 L11.8 16.2 L1 14 L11.8 11.8 Z"
                  fill="#38bdf8" stroke="#1e3a8a" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M14 3.5 L15.5 12.5 L24.5 14 L15.5 15.5 L14 24.5 L12.5 15.5 L3.5 14 L12.5 12.5 Z"
                  fill="#ffffff"/>
            <circle cx="14" cy="14" r="2.2" fill="#fef08a"/>
          </svg>
          <svg class="sl-counter-flare f2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 1 L13.8 10.2 L23 12 L13.8 13.8 L12 23 L10.2 13.8 L1 12 L10.2 10.2 Z"
                  fill="#fef08a" stroke="#1e293b" stroke-width="1.3" stroke-linejoin="round"/>
            <path d="M12 3.5 L13.2 10.8 L20.5 12 L13.2 13.2 L12 20.5 L10.8 13.2 L3.5 12 L10.8 10.8 Z"
                  fill="#ffffff"/>
          </svg>

          <!-- Crisp readiness wind-silver motes -->
          <span class="sl-counter-mote m1"></span>
          <span class="sl-counter-mote m2"></span>
          <span class="sl-counter-mote m3"></span>
        </div>
      `;
    case 'yata_mirror':
      return `
        <div class="status-loop-fx status-loop-yata-mirror" aria-hidden="true">
          <!-- Subtle sacred gold-pearl ground reflection arc anchoring the floating relic -->
          <svg class="sl-yata-base-svg" viewBox="0 0 130 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="76" cy="22" rx="40" ry="8.5"
                     fill="rgba(254, 249, 195, 0.14)" stroke="#92400e" stroke-width="2" opacity="0.72"/>
            <ellipse class="sl-yata-base-dash" cx="76" cy="22" rx="37" ry="7.6"
                     stroke="#fde047" stroke-width="1.5" stroke-dasharray="14 8 4 8" stroke-linecap="round"/>
          </svg>

          <!-- Floating sacred octagonal Yata Mirror assembly positioned gracefully on front flank (central sprite crystal clear) -->
          <div class="sl-yata-assembly">
            <!-- Ornate glowing gold halo filigree & sacred sunburst glyphs rotating slowly behind mirror rim -->
            <svg class="sl-yata-halo-svg" viewBox="0 0 112 112" fill="none" xmlns="http://www.w3.org/2000/svg">
              <g class="sl-yata-sunburst-spin">
                <circle cx="56" cy="56" r="46" stroke="#92400e" stroke-width="2.4" opacity="0.62"/>
                <circle cx="56" cy="56" r="44.5" stroke="#fde047" stroke-width="1.5" stroke-dasharray="12 7 3 7" stroke-linecap="round"/>
                <!-- 8 sacred sunburst rays & shrine filigree tips -->
                <g stroke="#fbbf24" stroke-width="1.8" stroke-linecap="round">
                  <line x1="56" y1="3" x2="56" y2="12"/>
                  <line x1="56" y1="100" x2="56" y2="109"/>
                  <line x1="3" y1="56" x2="12" y2="56"/>
                  <line x1="100" y1="56" x2="109" y2="56"/>
                  <line x1="18.5" y1="18.5" x2="25" y2="25"/>
                  <line x1="87" y1="87" x2="93.5" y2="93.5"/>
                  <line x1="93.5" y1="18.5" x2="87" y2="25"/>
                  <line x1="25" y1="87" x2="18.5" y2="93.5"/>
                </g>
                <g fill="#fef9c3" stroke="#92400e" stroke-width="1">
                  <polygon points="56,7 59,12 56,15 53,12"/>
                  <polygon points="56,105 59,100 56,97 53,100"/>
                  <polygon points="7,56 12,53 15,56 12,59"/>
                  <polygon points="105,56 100,53 97,56 100,59"/>
                </g>
              </g>
            </svg>

            <!-- Majestic semi-transparent octagonal sacred bronze-and-pearl mirror with diagonal glossy sheen -->
            <div class="sl-yata-glass-clip">
              <div class="sl-yata-sheen"></div>
            </div>
            <svg class="sl-yata-mirror-svg" viewBox="0 0 92 108" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Outer 8-petal scalloped sacred bronze & gold mirror bezel -->
              <polygon points="31,11 61,11 81,31 81,77 61,97 31,97 11,77 11,31"
                       fill="rgba(248, 250, 252, 0.24)" stroke="#78350f" stroke-width="4.4" stroke-linejoin="round"/>
              <polygon points="31,11 61,11 81,31 81,77 61,97 31,97 11,77 11,31"
                       stroke="#fbbf24" stroke-width="2.2" stroke-linejoin="round"/>
              <!-- Inner pearl-cyan reflective glass rim -->
              <polygon points="34,17 58,17 75,34 75,74 58,91 34,91 17,74 17,34"
                       fill="rgba(186, 230, 253, 0.22)" stroke="#fef08a" stroke-width="1.5" stroke-linejoin="round"/>

              <!-- Faint iridescent pearl-cyan light ripples hovering on mirror face -->
              <ellipse class="sl-yata-ripple r1" cx="46" cy="54" rx="18" ry="22"
                       stroke="rgba(165, 243, 252, 0.85)" stroke-width="1.5"/>
              <ellipse class="sl-yata-ripple r2" cx="46" cy="54" rx="18" ry="22"
                       stroke="rgba(255, 255, 255, 0.8)" stroke-width="1.2"/>

              <!-- Crisp pure-white glossy mirror edge reflections -->
              <path d="M22 36 L35 21 L54 21" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" opacity="0.95"/>
              <path d="M21 48 L21 41" stroke="#e0f2fe" stroke-width="2" stroke-linecap="round" opacity="0.88"/>
              <path d="M70 72 L57 87 L44 87" stroke="#bae6fd" stroke-width="1.7" stroke-linecap="round" opacity="0.78"/>

              <!-- Sacred corner gold-pearl bezel studs -->
              <g fill="#fef9c3" stroke="#78350f" stroke-width="1.2">
                <circle cx="31" cy="11" r="2.7"/>
                <circle cx="61" cy="11" r="2.7"/>
                <circle cx="81" cy="31" r="2.7"/>
                <circle cx="81" cy="77" r="2.7"/>
                <circle cx="61" cy="97" r="2.7"/>
                <circle cx="31" cy="97" r="2.7"/>
                <circle cx="11" cy="77" r="2.7"/>
                <circle cx="11" cy="31" r="2.7"/>
              </g>
            </svg>
          </div>

          <!-- Pure-white diamond sparkles & golden shrine-motes drifting softly around perimeter -->
          <svg class="sl-yata-sparkle sp1" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#ffffff" stroke="#b45309" stroke-width="1.1"/></svg>
          <svg class="sl-yata-sparkle sp2" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#e0f2fe" stroke="#92400e" stroke-width="1.1"/></svg>
          <svg class="sl-yata-sparkle sp3" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#fef08a" stroke="#78350f" stroke-width="1.1"/></svg>

          <span class="sl-yata-mote m1"></span>
          <span class="sl-yata-mote m2"></span>
          <span class="sl-yata-mote m3"></span>
          <span class="sl-yata-mote m4"></span>
        </div>
      `;
    case 'shadow_clone':
      return `
        <div class="status-loop-fx status-loop-shadow-clone" aria-hidden="true">
          <!-- Rippling obsidian-indigo shadow anchor ring on ground plane linking phantom to character -->
          <svg class="sl-clone-base-svg" viewBox="0 0 138 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse class="sl-clone-ripple" cx="62" cy="24" rx="54" ry="12"
                     stroke="rgba(129, 140, 248, 0.72)" stroke-width="1.8"/>
            <ellipse cx="62" cy="24" rx="48" ry="10.5"
                     fill="rgba(15, 23, 42, 0.42)" stroke="#1e1b4b" stroke-width="2.8"/>
            <ellipse class="sl-clone-ring-dash" cx="62" cy="24" rx="45" ry="9.5"
                     stroke="#6366f1" stroke-width="1.7" stroke-dasharray="16 8 5 8" stroke-linecap="round"/>
            <path d="M20 24 C32 18, 48 17, 66 19" stroke="#67e8f9" stroke-width="1.4" stroke-linecap="round" opacity="0.72"/>
          </svg>

          <!-- Offset translucent dark phantom afterimage silhouette behind character + ink tendrils & motion trails -->
          <svg class="sl-clone-phantom-svg" viewBox="0 0 138 130" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Secondary trailing ghostly echo outline drifting behind main phantom -->
            <g class="sl-clone-echo">
              <path d="M12 104 C8 86, 9 62, 16 42 C21 27, 32 22, 41 26 C46 29, 49 38, 48 49 C53 58, 54 74, 49 92 C41 100, 24 105, 12 104 Z"
                    fill="rgba(30, 27, 75, 0.24)" stroke="#6366f1" stroke-width="1.5" stroke-dasharray="6 4"/>
            </g>

            <!-- Primary sleek dark phantom silhouette hovering slightly offset behind character (center crystal clear) -->
            <g class="sl-clone-body">
              <path d="M19 102 C14 86, 15 62, 23 41 C28 28, 39 22, 49 27 C55 31, 57 41, 55 52 C60 61, 60 76, 54 93 C44 100, 30 104, 19 102 Z"
                    fill="rgba(15, 23, 42, 0.64)" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/>
              <path d="M22 97 C18 82, 19 61, 26 42 C31 31, 40 26, 48 30 C52 33, 54 41, 52 51 C56 60, 56 74, 51 89 C42 95, 31 98, 22 97 Z"
                    fill="rgba(49, 46, 129, 0.48)" stroke="#818cf8" stroke-width="1.7" stroke-linejoin="round"/>
              <!-- Glowing cyan-violet rim highlight along phantom's leading edge -->
              <path d="M44 28 C52 31, 55 40, 54 51 C58 60, 58 73, 53 88"
                    stroke="#67e8f9" stroke-width="1.9" stroke-linecap="round" opacity="0.9"/>
              <path d="M46 31 C51 35, 53 41, 52 49"
                    stroke="#e2e8f0" stroke-width="1.3" stroke-linecap="round" opacity="0.88"/>
              <!-- Cool-cyan spectral eye glint -->
              <path d="M40 40 L48 38 L44 43 Z" fill="#67e8f9" stroke="#0f172a" stroke-width="0.9" stroke-linejoin="round"/>
              <circle cx="44.5" cy="40" r="1.2" fill="#ffffff"/>
            </g>

            <!-- Swirling tendrils of inky shadow-mist linking phantom down to ground shadow ring -->
            <path class="sl-clone-tendril t1" d="M24 98 C30 107, 46 112, 66 112"
                  stroke="#1e1b4b" stroke-width="4.2" stroke-linecap="round" opacity="0.72"/>
            <path class="sl-clone-tendril t1" d="M24 98 C30 107, 46 112, 66 112"
                  stroke="#6366f1" stroke-width="1.6" stroke-linecap="round"/>
            <path class="sl-clone-tendril t2" d="M16 86 C8 94, 10 108, 28 112"
                  stroke="#312e81" stroke-width="3" stroke-linecap="round" opacity="0.65"/>

            <!-- Razor-thin ghostly pale-silver & cyan motion trails hinting at swift follow-up strikes -->
            <path class="sl-clone-trail tr1" d="M48 34 C66 26, 86 24, 104 30"
                  stroke="#e2e8f0" stroke-width="1.6" stroke-linecap="round"/>
            <path class="sl-clone-trail tr2" d="M54 54 C74 47, 94 48, 112 56"
                  stroke="#67e8f9" stroke-width="1.5" stroke-linecap="round"/>
            <path class="sl-clone-trail tr3" d="M52 78 C68 75, 86 76, 100 82"
                  stroke="#818cf8" stroke-width="1.3" stroke-linecap="round"/>
          </svg>

          <!-- Tiny fading shadow sparks drifting off phantom edges -->
          <span class="sl-clone-spark s1"></span>
          <span class="sl-clone-spark s2"></span>
          <span class="sl-clone-spark s3"></span>
          <span class="sl-clone-spark s4"></span>
        </div>
      `;
    case 'berserk':
      return `
        <div class="status-loop-fx status-loop-berserk" aria-hidden="true">
          <!-- Trembling elliptical pressure ring with radial shock-lines & pulsing crimson vein cracks -->
          <svg class="sl-berserk-base-svg" viewBox="0 0 138 46" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="69" cy="25" rx="57" ry="13.5"
                     fill="rgba(69, 10, 10, 0.42)" stroke="#0f172a" stroke-width="3.6"/>
            <ellipse cx="69" cy="25" rx="55" ry="12.5"
                     stroke="#dc2626" stroke-width="2.2"/>
            <!-- Radial shock-lines & jagged crimson energy vein cracks flickering around base rim -->
            <g class="sl-berserk-veins" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 25 L4 23 M126 25 L134 23 M22 33 L13 38 M116 33 L125 38 M69 38 L69 44"/>
              <path d="M26 29 L33 32 L38 28 L44 33 M94 33 L100 28 L105 32 L112 29" stroke="#f97316" stroke-width="1.6"/>
              <path d="M48 35 L56 33 L62 37 M76 37 L82 33 L90 35" stroke="#ffffff" stroke-width="1.2" opacity="0.88"/>
            </g>
          </svg>

          <!-- Jagged violently surging crimson-red & obsidian-black battle aura flames (open central silhouette) -->
          <svg class="sl-berserk-flames-svg" viewBox="0 0 138 134" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Left ferocious spiky obsidian-rimmed crimson aura surge -->
            <g class="sl-berserk-surge s-left">
              <path d="M24 108 L10 88 L17 77 L7 54 L20 45 L16 22 L33 34 L38 14 L44 32 L32 52 L28 76 L32 104 Z"
                    fill="#0f172a" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
              <path d="M24 104 L13 86 L20 76 L11 56 L22 47 L20 28 L33 39 L37 21 L41 36 L30 55 L27 77 L30 100 Z"
                    fill="rgba(220, 38, 38, 0.84)"/>
              <path d="M24 94 L18 79 L23 69 L18 55 L26 48 L26 36 L32 45 L28 62 L27 84 Z"
                    fill="rgba(249, 115, 22, 0.85)"/>
              <path d="M22 76 L21 56 L26 42" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" opacity="0.95"/>
            </g>

            <!-- Right ferocious spiky obsidian-rimmed crimson aura surge -->
            <g class="sl-berserk-surge s-right">
              <path d="M114 108 L128 88 L121 77 L131 54 L118 45 L122 22 L105 34 L100 14 L94 32 L106 52 L110 76 L106 104 Z"
                    fill="#0f172a" stroke="#0f172a" stroke-width="2.4" stroke-linejoin="round"/>
              <path d="M114 104 L125 86 L118 76 L127 56 L116 47 L118 28 L105 39 L101 21 L97 36 L108 55 L111 77 L108 100 Z"
                    fill="rgba(220, 38, 38, 0.84)"/>
              <path d="M114 94 L120 79 L115 69 L120 55 L112 48 L112 36 L106 45 L110 62 L111 84 Z"
                    fill="rgba(249, 115, 22, 0.85)"/>
              <path d="M116 76 L117 56 L112 42" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round" opacity="0.92"/>
            </g>

            <!-- Top fierce crown rage spikes (open center beneath) -->
            <path class="sl-berserk-crown" d="M52 22 L58 8 L64 19 L69 5 L74 19 L80 8 L86 22 L75 18 L69 13 L63 18 Z"
                  fill="#dc2626" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
            <path class="sl-berserk-crown" d="M66 16 L69 8 L72 16" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/>
          </svg>

          <!-- Translucent boiling-heat steam wisps rising frantically off the shoulders -->
          <span class="sl-berserk-steam st1"></span>
          <span class="sl-berserk-steam st2"></span>
          <span class="sl-berserk-steam st3"></span>

          <!-- Sharp upward-streaking rage-spark flecks -->
          <span class="sl-berserk-spark s1"></span>
          <span class="sl-berserk-spark s2"></span>
          <span class="sl-berserk-spark s3"></span>
          <span class="sl-berserk-spark s4"></span>
          <span class="sl-berserk-spark s5"></span>
        </div>
      `;
    case 'regen':
      return `
        <div class="status-loop-fx status-loop-regen" aria-hidden="true">
          <!-- Soft gently rotating elliptical emerald & gold vitality ring pressed flat on ground plane -->
          <svg class="sl-regen-ground-svg" viewBox="0 0 126 42" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="63" cy="25" rx="50" ry="11"
                     fill="rgba(16, 185, 129, 0.16)" stroke="rgba(52, 211, 153, 0.78)" stroke-width="2" stroke-dasharray="18 8 6 8" class="sl-regen-ring-spin"/>
            <ellipse cx="63" cy="25" rx="36" ry="7.4"
                     stroke="rgba(254, 240, 138, 0.78)" stroke-width="1.4" stroke-dasharray="12 10" class="sl-regen-ring-gold"/>
          </svg>

          <!-- Delicate ascending ribbons of pale-green healing mist along outer flanks (center open) -->
          <span class="sl-regen-ribbon r1"></span>
          <span class="sl-regen-ribbon r2"></span>

          <!-- Tiny glowing 2D cel-shaded plus-sign ("+") emblems floating peacefully upward -->
          <svg class="sl-regen-plus p1" viewBox="0 0 20 20" fill="none"><path d="M8 2 H12 V8 H18 V12 H12 V18 H8 V12 H2 V8 H8 Z" fill="#4ade80" stroke="#064e3b" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 4.5 H10.5 V15.5 H9.5 Z M4.5 9.5 H15.5 V10.5 H4.5 Z" fill="#ffffff" opacity="0.88"/></svg>
          <svg class="sl-regen-plus p2" viewBox="0 0 20 20" fill="none"><path d="M8 2 H12 V8 H18 V12 H12 V18 H8 V12 H2 V8 H8 Z" fill="#bef264" stroke="#065f46" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.5 4.5 H10.5 V15.5 H9.5 Z M4.5 9.5 H15.5 V10.5 H4.5 Z" fill="#ffffff" opacity="0.9"/></svg>
          <svg class="sl-regen-plus p3" viewBox="0 0 20 20" fill="none"><path d="M8 2 H12 V8 H18 V12 H12 V18 H8 V12 H2 V8 H8 Z" fill="#fde047" stroke="#065f46" stroke-width="1.7" stroke-linejoin="round"/><path d="M9.5 4.5 H10.5 V15.5 H9.5 Z M4.5 9.5 H15.5 V10.5 H4.5 Z" fill="#ffffff" opacity="0.9"/></svg>

          <!-- Stylized miniature golden-green spirit leaves floating upward -->
          <svg class="sl-regen-leaf l1" viewBox="0 0 20 20" fill="none"><path d="M16 4 C9 4 4 9 4 16 C11 16 16 11 16 4 Z" fill="#34d399" stroke="#064e3b" stroke-width="1.7" stroke-linejoin="round"/><path d="M6 14 L14 6" stroke="#fef08a" stroke-width="1.3" stroke-linecap="round"/></svg>
          <svg class="sl-regen-leaf l2" viewBox="0 0 20 20" fill="none"><path d="M16 4 C9 4 4 9 4 16 C11 16 16 11 16 4 Z" fill="#a3e635" stroke="#064e3b" stroke-width="1.7" stroke-linejoin="round"/><path d="M6 14 L14 6" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round"/></svg>

          <!-- Dewy light-orb motes rising gently -->
          <span class="sl-regen-mote m1"></span>
          <span class="sl-regen-mote m2"></span>
          <span class="sl-regen-mote m3"></span>
        </div>
      `;
    case 'wine_mist':
      return `
        <div class="status-loop-fx status-loop-wine-mist" aria-hidden="true">
          <!-- Shallow splashing amber-gold & ruby-wine liquor puddle on ground base -->
          <svg class="sl-wine-puddle-svg" viewBox="0 0 124 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse class="sl-wine-splash-ring" cx="62" cy="27" rx="50" ry="11"
                     stroke="rgba(251, 191, 36, 0.72)" stroke-width="1.6"/>
            <path d="M16 27 C18 19, 44 16, 62 17 C84 16, 108 19, 108 27 C106 35, 82 38, 62 37 C38 38, 16 35, 16 27 Z"
                  fill="rgba(159, 18, 57, 0.56)" stroke="#3b0a1a" stroke-width="2.4"/>
            <path d="M24 26 C27 20, 48 19, 64 20 C82 19, 99 21, 99 26 C96 31, 78 33, 62 32 C42 33, 24 31, 24 26 Z"
                  fill="rgba(245, 158, 11, 0.68)"/>
            <!-- Glossy liquid rim highlight -->
            <path d="M32 23 C44 20.5, 62 20.5, 76 22" stroke="#fef3c7" stroke-width="2" stroke-linecap="round"/>
            <circle cx="88" cy="24" r="2.2" fill="#ffffff" opacity="0.85"/>
          </svg>

          <!-- Glossy amber-gold & ruby-wine cel-shaded liquid droplets dripping off outer edges -->
          <svg class="sl-wine-drip d1" viewBox="0 0 16 22" fill="none"><path d="M8 2 C11 8 14 11.5 14 15 C14 18.5 11.3 20.5 8 20.5 C4.7 20.5 2 18.5 2 15 C2 11.5 5 8 8 2 Z" fill="#f59e0b" stroke="#3b0a1a" stroke-width="2"/><path d="M6.2 12 C5.4 13.5 5.4 15.6 6.4 17" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/></svg>
          <svg class="sl-wine-drip d2" viewBox="0 0 16 22" fill="none"><path d="M8 2 C11 8 14 11.5 14 15 C14 18.5 11.3 20.5 8 20.5 C4.7 20.5 2 18.5 2 15 C2 11.5 5 8 8 2 Z" fill="#be123c" stroke="#3b0a1a" stroke-width="2"/><path d="M6.2 12 C5.4 13.5 5.4 15.6 6.4 17" stroke="#fef3c7" stroke-width="1.5" stroke-linecap="round"/></svg>
          <svg class="sl-wine-drip d3" viewBox="0 0 16 22" fill="none"><path d="M8 2 C11 8 14 11.5 14 15 C14 18.5 11.3 20.5 8 20.5 C4.7 20.5 2 18.5 2 15 C2 11.5 5 8 8 2 Z" fill="#fbbf24" stroke="#3b0a1a" stroke-width="2"/><path d="M6.2 12 C5.4 13.5 5.4 15.6 6.4 17" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/></svg>
          <svg class="sl-wine-drip d4" viewBox="0 0 16 22" fill="none"><path d="M8 2 C11 8 14 11.5 14 15 C14 18.5 11.3 20.5 8 20.5 C4.7 20.5 2 18.5 2 15 C2 11.5 5 8 8 2 Z" fill="#9f1239" stroke="#3b0a1a" stroke-width="2"/><path d="M6.2 12 C5.4 13.5 5.4 15.6 6.4 17" stroke="#fef3c7" stroke-width="1.5" stroke-linecap="round"/></svg>

          <!-- Translucent swirling alcohol vapor fumes curling slowly upward -->
          <span class="sl-wine-vapor v1"></span>
          <span class="sl-wine-vapor v2"></span>
          <span class="sl-wine-vapor v3"></span>

          <!-- Subtle warning orange-amber flammable-spark flickers inside rising fumes -->
          <svg class="sl-wine-ember e1" viewBox="0 0 16 16" fill="none"><path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#fef08a" stroke="#ea580c" stroke-width="1.2"/></svg>
          <svg class="sl-wine-ember e2" viewBox="0 0 16 16" fill="none"><path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#fb923c" stroke="#9a3412" stroke-width="1.2"/></svg>
          <svg class="sl-wine-ember e3" viewBox="0 0 16 16" fill="none"><path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#ffffff" stroke="#f97316" stroke-width="1.2"/></svg>
        </div>
      `;
    case 'vulnerable':
      return `
        <div class="status-loop-fx status-loop-vulnerable" aria-hidden="true">
          <!-- Subtle jagged crimson-amber fissure arcs hugging outer silhouette (center open) -->
          <svg class="sl-vuln-fissure-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g class="sl-vuln-arc a1">
              <path d="M22 28 L12 46 L20 62 L11 80 L23 94" stroke="#450a0a" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M22 28 L12 46 L20 62 L11 80 L23 94" stroke="#ef4444" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 46 L20 62" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/>
            </g>
            <g class="sl-vuln-arc a2">
              <path d="M98 30 L108 48 L100 64 L109 82 L96 95" stroke="#450a0a" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M98 30 L108 48 L100 64 L109 82 L96 95" stroke="#f97316" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M108 48 L100 64" stroke="#fef3c7" stroke-width="1.1" stroke-linecap="round"/>
            </g>
          </svg>

          <!-- Iconic translucent cracked-shield emblem floating overhead -->
          <div class="sl-vuln-shield-wrap">
            <svg class="sl-vuln-shield-svg" viewBox="0 0 56 60" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Left fractured shield half -->
              <path d="M25 6 L8 12 V29 C8 40 15 48 25 54 L23 41 L28 33 L21 24 L26 15 Z"
                    fill="rgba(100, 116, 139, 0.88)" stroke="#1e1b2e" stroke-width="2.6" stroke-linejoin="round"/>
              <path d="M11 14 L23 10 L23 15 L11 19 Z" fill="#cbd5e1" opacity="0.65"/>

              <!-- Right fractured shield half (shifted slightly outward) -->
              <path d="M31 6 L48 12 V29 C48 40 41 48 31 54 L33 41 L28 33 L35 24 L30 15 Z"
                    fill="rgba(71, 85, 105, 0.88)" stroke="#1e1b2e" stroke-width="2.6" stroke-linejoin="round"/>
              <path d="M33 10 L45 14 V18 L33 14 Z" fill="#94a3b8" opacity="0.55"/>

              <!-- Glowing crimson-amber-white jagged fracture seam down the middle -->
              <g class="sl-vuln-crack-glow">
                <polyline points="28,4 29,15 24,24 31,33 26,42 28,56"
                          stroke="#ef4444" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
                <polyline points="28,4 29,15 24,24 31,33 26,42 28,56"
                          stroke="#fb923c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
                <polyline points="28,7 29,15 24,24 31,33 26,42 28,52"
                          stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
              </g>
            </svg>

            <!-- Pulsing weak-point glints along the crack -->
            <svg class="sl-vuln-glint g1" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#ffffff" stroke="#ef4444" stroke-width="1.1"/></svg>
            <svg class="sl-vuln-glint g2" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11 7 L17 9 L11 11 L9 17 L7 11 L1 9 L7 7 Z" fill="#fed7aa" stroke="#ea580c" stroke-width="1.1"/></svg>
          </div>

          <!-- Tiny flaking armor shard particles drifting downward -->
          <span class="sl-vuln-shard s1"></span>
          <span class="sl-vuln-shard s2"></span>
          <span class="sl-vuln-shard s3"></span>
          <span class="sl-vuln-shard s4"></span>
        </div>
      `;
    case 'slow':
      return `
        <div class="status-loop-fx status-loop-slow" aria-hidden="true">
          <!-- Heavy sluggishly rotating elliptical drag-ring pressed onto ground plane -->
          <svg class="sl-slow-ground-svg" viewBox="0 0 124 46" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="26" rx="50" ry="12"
                     fill="rgba(30, 27, 75, 0.36)" stroke="#1e293b" stroke-width="3.6"/>
            <ellipse class="sl-slow-drag-dash" cx="62" cy="26" rx="50" ry="12"
                     stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="16 8 6 8" stroke-linecap="round"/>
            <ellipse cx="62" cy="26" rx="35" ry="7.8"
                     stroke="rgba(224, 242, 254, 0.65)" stroke-width="1.3"/>
            <ellipse class="sl-slow-press-wave" cx="62" cy="26" rx="44" ry="10"
                     stroke="rgba(148, 163, 184, 0.72)" stroke-width="1.6"/>
          </svg>

          <!-- Subtle vertical downward gravity-drag lines along outer edges -->
          <span class="sl-slow-drag-line l1"></span>
          <span class="sl-slow-drag-line l2"></span>
          <span class="sl-slow-drag-line l3"></span>
          <span class="sl-slow-drag-line l4"></span>

          <!-- 3 clean downward-pointing cel-shaded chevron arrows gliding slowly downward -->
          <svg class="sl-slow-chevron c1" viewBox="0 0 26 20" fill="none"><path d="M4 5 L13 15 L22 5" stroke="#1e1b4b" stroke-width="5.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 5 L13 15 L22 5" stroke="#7dd3fc" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 6.5 L13 13 L19 6.5" stroke="#f0f9ff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <svg class="sl-slow-chevron c2" viewBox="0 0 26 20" fill="none"><path d="M4 5 L13 15 L22 5" stroke="#1e1b4b" stroke-width="5.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 5 L13 15 L22 5" stroke="#d6c7a1" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 6.5 L13 13 L19 6.5" stroke="#f8fafc" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <svg class="sl-slow-chevron c3" viewBox="0 0 26 20" fill="none"><path d="M4 5 L13 15 L22 5" stroke="#1e1b4b" stroke-width="5.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 5 L13 15 L22 5" stroke="#93c5fd" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 6.5 L13 13 L19 6.5" stroke="#f0f9ff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>

          <!-- Tiny heavy muted-blue droplets sinking downward -->
          <span class="sl-slow-drop d1"></span>
          <span class="sl-slow-drop d2"></span>
          <span class="sl-slow-drop d3"></span>
        </div>
      `;
    case 'raging_thunder':
      return `
        <div class="status-loop-fx status-loop-raging-thunder" aria-hidden="true">
          <div class="sl-rthunder-cloud-wrap">
            <!-- Dense turbulent cel-shaded dark storm clouds billowing overhead (lower body completely open) -->
            <svg class="sl-rthunder-svg" viewBox="0 0 132 58" fill="none" xmlns="http://www.w3.org/2000/svg">
              <!-- Back dark storm billows -->
              <path d="M14 36 C6 34 4 24 12 20 C14 11 26 7 37 12 C44 4 62 3 72 10 C82 4 98 7 104 17 C115 16 124 23 122 33 C121 41 112 44 102 43 H26 C18 44 13 40 14 36 Z"
                    fill="#1e1b4b" stroke="#090d16" stroke-width="2.8" stroke-linejoin="round"/>
              <!-- Mid churning slate-black & storm-violet billows -->
              <path d="M18 37 C14 32 16 24 24 22 C28 14 42 12 52 17 C60 11 76 11 84 18 C94 14 108 18 111 28 C116 32 113 40 104 41 H28 C21 41 18 39 18 37 Z"
                    fill="#334155" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round"/>
              <!-- Chaotic pulsing inner storm illumination -->
              <ellipse class="sl-rthunder-glow" cx="66" cy="27" rx="34" ry="11" fill="rgba(167, 139, 250, 0.45)"/>
              <path d="M28 21 C34 16 44 16 50 19 M60 16 C68 13 78 14 84 19" stroke="rgba(148, 163, 184, 0.55)" stroke-width="1.8" stroke-linecap="round"/>

              <!-- Erratic crackling lightning arcs inside & beneath the churning clouds -->
              <g class="sl-rthunder-bolt b1">
                <polyline points="24,30 36,21 44,29 58,18" stroke="#090d16" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="miter"/>
                <polyline points="24,30 36,21 44,29 58,18" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="miter"/>
                <polyline points="24,30 36,21 44,29 58,18" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="miter"/>
              </g>
              <g class="sl-rthunder-bolt b2">
                <polyline points="72,19 84,28 94,20 108,31" stroke="#090d16" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="miter"/>
                <polyline points="72,19 84,28 94,20 108,31" stroke="#fde047" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="miter"/>
                <polyline points="72,19 84,28 94,20 108,31" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="miter"/>
              </g>
              <g class="sl-rthunder-bolt b3">
                <polyline points="56,36 64,45 59,51 67,56" stroke="#090d16" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="miter"/>
                <polyline points="56,36 64,45 59,51 67,56" stroke="#c084fc" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="miter"/>
                <polyline points="56,36 64,45 59,51 67,56" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="miter"/>
              </g>
            </svg>

            <!-- Tiny static sparks & charged motes dripping loosely from cloud undersides -->
            <span class="sl-rthunder-drip d1"></span>
            <span class="sl-rthunder-drip d2"></span>
            <span class="sl-rthunder-drip d3"></span>
            <span class="sl-rthunder-drip d4"></span>
          </div>
        </div>
      `;
    case 'bee_swarm': {
      const n = Math.min(3, Math.max(1, counts?.beeStacks || 1));
      const bees = Array.from({ length: n }, (_, i) => `
        <span class="sl-bee-unit b${i + 1}">
          <svg viewBox="0 0 34 26" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Rapidly fluttering translucent white-blur wings -->
            <g class="sl-bee-wings">
              <ellipse cx="16" cy="7.5" rx="6.2" ry="4" transform="rotate(-18 16 7.5)"
                       fill="rgba(255, 255, 255, 0.85)" stroke="#334155" stroke-width="1.4"/>
              <ellipse cx="20.5" cy="8.5" rx="4.6" ry="3.1" transform="rotate(14 20.5 8.5)"
                       fill="rgba(224, 242, 254, 0.78)" stroke="#475569" stroke-width="1.2"/>
            </g>
            <!-- Sharp glowing venomous neon-lime stinger -->
            <polygon points="7,16 1,18.2 7.5,19.4" fill="#a3e635" stroke="#18181b" stroke-width="1.4" stroke-linejoin="round"/>
            <circle cx="2" cy="18.2" r="1.4" fill="#bef264"/>
            <!-- Bold wasp-amber yellow & charcoal-black striped body -->
            <ellipse cx="16.5" cy="16.5" rx="9.2" ry="5.6" fill="#facc15" stroke="#18181b" stroke-width="2.1"/>
            <path d="M12.5 11.4 C11.5 14.8, 11.5 18.2, 12.6 21.6" stroke="#18181b" stroke-width="2.6"/>
            <path d="M17.2 11.1 C16.4 14.8, 16.4 18.4, 17.3 21.9" stroke="#18181b" stroke-width="2.6"/>
            <path d="M11 13.6 C14.5 12.2, 19.5 12.2, 22.5 13.8" stroke="#fef9c3" stroke-width="1.2" stroke-linecap="round"/>
            <!-- Feisty head, glowing eye & antennae -->
            <circle cx="25.5" cy="15.2" r="4.2" fill="#18181b"/>
            <circle cx="26.8" cy="14.4" r="1.4" fill="#a3e635"/>
            <path d="M27.4 11.4 C29 9, 31 8.5, 32.5 9.6" stroke="#18181b" stroke-width="1.4" stroke-linecap="round"/>
          </svg>
        </span>
      `).join('');
      return `
        <div class="status-loop-fx status-loop-bee-swarm" data-stacks="${n}" aria-hidden="true">
          <!-- Delicate curling translucent figure-eight & elliptical motion trails (center open) -->
          <svg class="sl-bee-trail-svg" viewBox="0 0 134 118" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse class="sl-bee-trail-lime" cx="67" cy="54" rx="58" ry="38" transform="rotate(-12 67 54)"
                     stroke="rgba(163, 230, 53, 0.52)" stroke-width="1.8" stroke-dasharray="14 10 6 10" stroke-linecap="round"/>
            <ellipse class="sl-bee-trail-violet" cx="67" cy="58" rx="54" ry="34" transform="rotate(14 67 58)"
                     stroke="rgba(168, 85, 247, 0.44)" stroke-width="1.5" stroke-dasharray="10 12" stroke-linecap="round"/>
          </svg>

          <!-- 1 to 3 buzzing cel-shaded poison bees -->
          ${bees}

          <!-- Tiny drifting droplets of toxic green-violet venom & sting-flare glints -->
          <span class="sl-bee-venom v1"></span>
          <span class="sl-bee-venom v2"></span>
          <span class="sl-bee-venom v3"></span>
          <svg class="sl-bee-glint g1" viewBox="0 0 16 16" fill="none"><path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#bef264" stroke="#4d7c0f" stroke-width="1.1"/></svg>
          <svg class="sl-bee-glint g2" viewBox="0 0 16 16" fill="none"><path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#fef08a" stroke="#a855f7" stroke-width="1.1"/></svg>
        </div>
      `;
    }
    case 'ant_swarm': {
      const n = Math.min(3, Math.max(1, counts?.antStacks || 1));
      const ants = Array.from({ length: n }, (_, i) => `
        <span class="sl-ant-unit a${i + 1}">
          <svg viewBox="0 0 34 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Legs -->
            <g stroke="#3b1a08" stroke-width="1.6" stroke-linecap="round">
              <path d="M12 14 L8 19 M17 15 L16 20 M21 14 L25 19"/>
            </g>
            <!-- Glowing crystal-pink / astral-cyan psychic abdomen -->
            <ellipse cx="9.5" cy="11.5" rx="6.8" ry="4.8" fill="#f472b6" stroke="#3b1a08" stroke-width="1.9"/>
            <ellipse cx="9" cy="11" rx="3.8" ry="2.4" fill="#67e8f9" opacity="0.82"/>
            <path d="M6.5 9.2 C8 8, 10.5 8, 12 9" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/>
            <!-- Polished amber-bronze thorax -->
            <ellipse cx="18.2" cy="12" rx="4.2" ry="3.4" fill="#d97706" stroke="#3b1a08" stroke-width="1.9"/>
            <path d="M16.5 10.4 C17.8 9.6, 19.2 9.6, 20 10.3" stroke="#fef3c7" stroke-width="1.1" stroke-linecap="round"/>
            <!-- Head + mandibles -->
            <circle cx="24.5" cy="11.2" r="3.8" fill="#b45309" stroke="#3b1a08" stroke-width="1.9"/>
            <circle cx="25.6" cy="10.4" r="1.1" fill="#67e8f9"/>
            <path d="M27.8 12.6 L30.4 13.6" stroke="#3b1a08" stroke-width="1.5" stroke-linecap="round"/>
            <!-- Delicate glowing telepathic antennae -->
            <path d="M25.8 7.8 C27.2 4.4, 29.8 3.6, 32 4.8" stroke="#f9a8d4" stroke-width="1.5" stroke-linecap="round"/>
            <circle cx="32" cy="4.8" r="1.4" fill="#67e8f9"/>
            <path d="M24.2 7.6 C24.8 4.6, 26.8 3.4, 28.6 3.8" stroke="#a5f3fc" stroke-width="1.3" stroke-linecap="round"/>
          </svg>
        </span>
      `).join('');
      return `
        <div class="status-loop-fx status-loop-ant-swarm" data-stacks="${n}" aria-hidden="true">
          <!-- Thin elliptical psychic-earth rune ring & delicate telepathic links on ground plane -->
          <svg class="sl-ant-ground-svg" viewBox="0 0 128 46" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="64" cy="28" rx="52" ry="12"
                     fill="rgba(180, 83, 9, 0.14)" stroke="rgba(217, 119, 6, 0.65)" stroke-width="1.8" stroke-dasharray="14 7 6 7"/>
            <ellipse class="sl-ant-rune-dash" cx="64" cy="28" rx="44" ry="9.5"
                     stroke="rgba(244, 114, 182, 0.72)" stroke-width="1.4" stroke-dasharray="10 8" stroke-linecap="round"/>
            <!-- Subtle pulsing telepathic arcs toward character perimeter -->
            <path class="sl-ant-telepathy" d="M20 26 C30 16, 40 16, 48 21 M108 26 C98 16, 88 16, 80 21"
                  stroke="#67e8f9" stroke-width="1.4" stroke-dasharray="4 3" stroke-linecap="round"/>
          </svg>

          <!-- 1 to 3 stylized fantasy guardian ants patrolling along the ground ellipse -->
          <div class="sl-ant-patrol-plane">
            ${ants}
          </div>

          <!-- Pastel-emerald healing motes & soft magenta-cyan psychic sparkles rising gently -->
          <span class="sl-ant-mote heal m1"></span>
          <span class="sl-ant-mote heal m2"></span>
          <span class="sl-ant-mote psy m3"></span>
          <span class="sl-ant-mote psy m4"></span>
        </div>
      `;
    }
    case 'spirit_orb': {
      const n = Math.min(4, Math.max(1, counts?.spiritOrbStacks || 1));
      const isFullCharge = n >= 4;
      const orbNodes = Array.from({ length: n }, (_, i) => `
        <span class="sl-sorb-orb o${i + 1}">
          <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Outer swirling astral-cyan & psychic-violet flame halo -->
            <path d="M14 2 C21 2 26 7 25 14 C24 21 19 26 13 25 C6 24 2 19 3 12 C4 6 8 2 14 2 Z"
                  fill="rgba(192, 132, 252, 0.36)" stroke="#312e81" stroke-width="1.6"/>
            <path d="M5 12 C6 6 12 4 19 6 C23 8 24 14 21 19"
                  stroke="#67e8f9" stroke-width="2.1" stroke-linecap="round"/>
            <path d="M23 16 C21 22 15 24 9 21 C5 19 4 14 7 9"
                  stroke="#f0abfc" stroke-width="1.9" stroke-linecap="round"/>
            <!-- Luminous pearl-white orb core -->
            <circle cx="14" cy="14" r="6.4" fill="#e0f2fe" stroke="#4f46e5" stroke-width="1.6"/>
            <circle cx="14" cy="14" r="4.2" fill="#ffffff"/>
            <!-- Crisp pure-white specular shine dot -->
            <circle cx="11.8" cy="11.6" r="1.7" fill="#ffffff"/>
          </svg>
        </span>
      `).join('');
      return `
        <div class="status-loop-fx status-loop-spirit-orb${isFullCharge ? ' is-full-charge' : ''}" data-stacks="${n}" aria-hidden="true">
          <div class="sl-sorb-plane">
            <!-- Inclined elliptical orbit path + curved glowing ribbon trails + full-charge tether arcs -->
            <svg class="sl-sorb-track-svg" viewBox="0 0 134 110" fill="none" xmlns="http://www.w3.org/2000/svg">
              <ellipse class="sl-sorb-ribbon-cyan" cx="67" cy="55" rx="58" ry="30"
                       stroke="rgba(103, 232, 249, 0.78)" stroke-width="2.2" stroke-dasharray="26 12 10 12" stroke-linecap="round"/>
              <ellipse class="sl-sorb-ribbon-violet" cx="67" cy="55" rx="55" ry="27"
                       stroke="rgba(192, 132, 252, 0.72)" stroke-width="1.8" stroke-dasharray="18 14" stroke-linecap="round"/>
              ${
                isFullCharge
                  ? `
                    <!-- Subtle crackling energy tether arcs linking all 4 orbs at full charge -->
                    <g class="sl-sorb-tethers" stroke="#e0f2fe" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="12,55 34,34 45,38 67,25"/>
                      <polyline points="67,25 90,34 99,31 122,55"/>
                      <polyline points="122,55 100,76 89,72 67,85"/>
                      <polyline points="67,85 44,76 35,79 12,55"/>
                    </g>
                  `
                  : ''
              }
            </svg>

            ${orbNodes}

            <!-- Tiny drifting star-shaped spirit motes & crisp white glint sparkles -->
            <svg class="sl-sorb-star st1" viewBox="0 0 16 16" fill="none"><path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#ffffff" stroke="#67e8f9" stroke-width="1"/></svg>
            <svg class="sl-sorb-star st2" viewBox="0 0 16 16" fill="none"><path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#f5d0fe" stroke="#a855f7" stroke-width="1"/></svg>
            <svg class="sl-sorb-star st3" viewBox="0 0 16 16" fill="none"><path d="M8 1 L10 6 L15 8 L10 10 L8 15 L6 10 L1 8 L6 6 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="1"/></svg>
          </div>
        </div>
      `;
    }
    case 'stat_up_offense':
      return `
        <div class="status-loop-fx status-loop-stat-offense" aria-hidden="true">
          <!-- Subtle pulsing elliptical crimson-gold anchor ring pressed flat onto ground plane -->
          <svg class="sl-stat-off-base-svg" viewBox="0 0 124 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="23" rx="48" ry="10"
                     fill="rgba(239, 68, 68, 0.14)" stroke="rgba(249, 115, 22, 0.8)" stroke-width="1.9" stroke-dasharray="16 8 6 8" class="sl-stat-off-ring"/>
            <ellipse cx="62" cy="23" rx="34" ry="6.5"
                     stroke="rgba(254, 240, 138, 0.78)" stroke-width="1.3"/>
          </svg>

          <!-- Sleek upward-flowing ribbons of fiery crimson-orange & gold along outer flanks (center open) -->
          <span class="sl-stat-off-ribbon r1"></span>
          <span class="sl-stat-off-ribbon r2"></span>

          <!-- Crisp minimalist glowing upward chevron arrows ("▲") drifting steadily upward -->
          <svg class="sl-stat-off-chev c1" viewBox="0 0 22 18" fill="none"><polygon points="11,2 20,15 15.2,15 11,9 6.8,15 2,15" fill="#fbbf24" stroke="#7c2d12" stroke-width="1.9" stroke-linejoin="round"/><polyline points="7,12 11,6.2 15,12" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <svg class="sl-stat-off-chev c2" viewBox="0 0 22 18" fill="none"><polygon points="11,2 20,15 15.2,15 11,9 6.8,15 2,15" fill="#f97316" stroke="#7c2d12" stroke-width="1.9" stroke-linejoin="round"/><polyline points="7,12 11,6.2 15,12" stroke="#fef3c7" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <svg class="sl-stat-off-chev c3" viewBox="0 0 22 18" fill="none"><polygon points="11,2 20,15 15.2,15 11,9 6.8,15 2,15" fill="#ef4444" stroke="#450a0a" stroke-width="1.9" stroke-linejoin="round"/><polyline points="7,12 11,6.2 15,12" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>

          <!-- Tiny ascending golden power sparks -->
          <span class="sl-stat-off-spark sp1"></span>
          <span class="sl-stat-off-spark sp2"></span>
          <span class="sl-stat-off-spark sp3"></span>
        </div>
      `;
    case 'stat_up_defense':
      return `
        <div class="status-loop-fx status-loop-stat-defense" aria-hidden="true">
          <!-- Sturdy softly pulsing elliptical steel-blue anchor ring pressed flat onto ground plane -->
          <svg class="sl-stat-def-base-svg" viewBox="0 0 124 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="23" rx="48" ry="10"
                     fill="rgba(30, 64, 175, 0.14)" stroke="rgba(56, 189, 248, 0.82)" stroke-width="2" stroke-dasharray="18 7 6 7" class="sl-stat-off-ring"/>
            <ellipse cx="62" cy="23" rx="34" ry="6.5"
                     stroke="rgba(226, 232, 240, 0.78)" stroke-width="1.3"/>
          </svg>

          <!-- Sleek upward-flowing ribbons of cool steel-blue & pale-cyan along outer flanks (center open) -->
          <span class="sl-stat-def-ribbon r1"></span>
          <span class="sl-stat-def-ribbon r2"></span>

          <!-- Minimalist glowing shield-emblems paired with upward chevron arrows ("▲") -->
          <svg class="sl-stat-def-shield s1" viewBox="0 0 22 24" fill="none"><path d="M11 2 L19 5.5 V12.5 C19 17.5 15.5 20.6 11 22.5 C6.5 20.6 3 17.5 3 12.5 V5.5 Z" fill="#38bdf8" stroke="#0c4a6e" stroke-width="2" stroke-linejoin="round"/><path d="M6 7 L11 5 L16 7 V11 H6 Z" fill="#e0f2fe" opacity="0.72"/><polyline points="8,14 11,10.5 14,14" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <svg class="sl-stat-def-shield s2" viewBox="0 0 22 24" fill="none"><path d="M11 2 L19 5.5 V12.5 C19 17.5 15.5 20.6 11 22.5 C6.5 20.6 3 17.5 3 12.5 V5.5 Z" fill="#60a5fa" stroke="#1e3a8a" stroke-width="2" stroke-linejoin="round"/><path d="M6 7 L11 5 L16 7 V11 H6 Z" fill="#f1f5f9" opacity="0.75"/><polyline points="8,14 11,10.5 14,14" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <svg class="sl-stat-def-chev c1" viewBox="0 0 20 16" fill="none"><polygon points="10,2 18,14 13.8,14 10,8.5 6.2,14 2,14" fill="#bae6fd" stroke="#0c4a6e" stroke-width="1.8" stroke-linejoin="round"/></svg>

          <!-- Faint silver-white fortification sparks -->
          <span class="sl-stat-def-spark sp1"></span>
          <span class="sl-stat-def-spark sp2"></span>
          <span class="sl-stat-def-spark sp3"></span>
        </div>
      `;
    case 'stat_up_speed':
      return `
        <div class="status-loop-fx status-loop-stat-speed" aria-hidden="true">
          <!-- Swift thin elliptical wind-ring skimming lightly on ground plane -->
          <svg class="sl-stat-spd-base-svg" viewBox="0 0 124 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="22" rx="48" ry="9.5"
                     stroke="rgba(56, 189, 248, 0.85)" stroke-width="1.8" stroke-dasharray="22 8 8 8" class="sl-stat-spd-ring"/>
            <ellipse cx="62" cy="22" rx="34" ry="6"
                     stroke="rgba(190, 242, 100, 0.85)" stroke-width="1.4" stroke-dasharray="14 10" class="sl-stat-spd-ring-rev"/>
          </svg>

          <!-- Sleek horizontal & upward-swept kinetic speed lines rushing swiftly backward (center open) -->
          <span class="sl-stat-spd-streak st1"></span>
          <span class="sl-stat-spd-streak st2"></span>
          <span class="sl-stat-spd-streak st3"></span>
          <span class="sl-stat-spd-streak st4"></span>

          <!-- Minimalist glowing double-chevron arrows ("»") & stylized breeze-wing glint near ankle/back -->
          <svg class="sl-stat-spd-dbl d1" viewBox="0 0 26 18" fill="none"><path d="M3 3 L11 9 L3 15 M13 3 L21 9 L13 15" stroke="#0c4a6e" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 3 L11 9 L3 15 M13 3 L21 9 L13 15" stroke="#bef264" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 4.5 L10 9 M15 4.5 L20 9" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/></svg>
          <svg class="sl-stat-spd-dbl d2" viewBox="0 0 26 18" fill="none"><path d="M3 3 L11 9 L3 15 M13 3 L21 9 L13 15" stroke="#0c4a6e" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 3 L11 9 L3 15 M13 3 L21 9 L13 15" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 4.5 L10 9 M15 4.5 L20 9" stroke="#ffffff" stroke-width="1" stroke-linecap="round"/></svg>

          <!-- Bright lime-cyan motion sparks trailing backward -->
          <span class="sl-stat-spd-spark sp1"></span>
          <span class="sl-stat-spd-spark sp2"></span>
          <span class="sl-stat-spd-spark sp3"></span>
        </div>
      `;
    case 'stat_down_defense':
      return `
        <div class="status-loop-fx status-loop-stat-down-def" aria-hidden="true">
          <!-- Faint elliptical fractured ring pressed flat onto ground plane with dull glowing cracks -->
          <svg class="sl-stat-ddef-base-svg" viewBox="0 0 124 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="23" rx="48" ry="10"
                     fill="rgba(88, 28, 135, 0.14)" stroke="rgba(190, 24, 93, 0.72)" stroke-width="1.9" stroke-dasharray="12 6 4 6"/>
            <g stroke="#ea580c" stroke-width="1.4" stroke-linecap="round">
              <polyline points="24,23 34,20 40,25"/>
              <polyline points="100,23 90,20 84,25"/>
            </g>
          </svg>

          <!-- Subtle downward-pulling muted violet-crimson aura wisps along outer flanks (center open) -->
          <span class="sl-stat-ddef-wisp w1"></span>
          <span class="sl-stat-ddef-wisp w2"></span>

          <!-- Minimalist glowing cracked-shield emblem hovering near upper-outer flank -->
          <svg class="sl-stat-ddef-shield" viewBox="0 0 28 30" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12.5 3 L4 6.5 V15 C4 20.5 7.5 24.5 12.5 27 L11.5 20 L14 16 L10.5 12 L13 7.5 Z"
                  fill="#475569" stroke="#1e1b2e" stroke-width="2" stroke-linejoin="round"/>
            <path d="M15.5 3 L24 6.5 V15 C24 20.5 20.5 24.5 15.5 27 L16.5 20 L14 16 L17.5 12 L15 7.5 Z"
                  fill="#334155" stroke="#1e1b2e" stroke-width="2" stroke-linejoin="round"/>
            <polyline points="14,2 14.5,7.5 12,12 15.5,16 13,20.5 14,28"
                      stroke="#ea580c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            <polyline points="14,3 14.5,7.5 12,12 15.5,16 13,20.5 14,26"
                      stroke="#fed7aa" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>

          <!-- Small downward-pointing chevron arrows ("▼") drifting slowly downward -->
          <svg class="sl-stat-ddef-chev c1" viewBox="0 0 20 16" fill="none"><polygon points="10,14 2,2 6.2,2 10,7.5 13.8,2 18,2" fill="#be185d" stroke="#1e1b2e" stroke-width="1.8" stroke-linejoin="round"/><polyline points="6.5,4.2 10,9.5 13.5,4.2" stroke="#fed7aa" stroke-width="1.1" stroke-linecap="round"/></svg>
          <svg class="sl-stat-ddef-chev c2" viewBox="0 0 20 16" fill="none"><polygon points="10,14 2,2 6.2,2 10,7.5 13.8,2 18,2" fill="#ea580c" stroke="#1e1b2e" stroke-width="1.8" stroke-linejoin="round"/><polyline points="6.5,4.2 10,9.5 13.5,4.2" stroke="#fed7aa" stroke-width="1.1" stroke-linecap="round"/></svg>

          <!-- Tiny angular shattered armor-plate flecks drifting downward -->
          <span class="sl-stat-ddef-fleck f1"></span>
          <span class="sl-stat-ddef-fleck f2"></span>
          <span class="sl-stat-ddef-fleck f3"></span>
        </div>
      `;
    case 'stat_down_generic':
      return `
        <div class="status-loop-fx status-loop-stat-down-generic" aria-hidden="true">
          <!-- Dim sluggishly pulsing elliptical maroon-gray anchor ring pressed flat on ground plane -->
          <svg class="sl-stat-dgen-base-svg" viewBox="0 0 124 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="23" rx="48" ry="10"
                     fill="rgba(76, 5, 25, 0.22)" stroke="rgba(136, 19, 55, 0.78)" stroke-width="2" stroke-dasharray="14 8 6 8" class="sl-stat-dgen-ring"/>
            <ellipse cx="62" cy="23" rx="34" ry="6.5"
                     stroke="rgba(148, 163, 184, 0.58)" stroke-width="1.3"/>
          </svg>

          <!-- Dull heavy ribbons of dark-crimson & charcoal-slate sinking downward along outer flanks (center open) -->
          <span class="sl-stat-dgen-ribbon r1"></span>
          <span class="sl-stat-dgen-ribbon r2"></span>

          <!-- Crisp minimalist downward-pointing chevron arrows ("▼") drifting steadily downward -->
          <svg class="sl-stat-dgen-chev c1" viewBox="0 0 20 16" fill="none"><polygon points="10,14 2,2 6.2,2 10,7.5 13.8,2 18,2" fill="#9f1239" stroke="#1e293b" stroke-width="1.9" stroke-linejoin="round"/><polyline points="6.5,4.2 10,9.4 13.5,4.2" stroke="#fda4af" stroke-width="1.1" stroke-linecap="round"/></svg>
          <svg class="sl-stat-dgen-chev c2" viewBox="0 0 20 16" fill="none"><polygon points="10,14 2,2 6.2,2 10,7.5 13.8,2 18,2" fill="#881337" stroke="#1e293b" stroke-width="1.9" stroke-linejoin="round"/><polyline points="6.5,4.2 10,9.4 13.5,4.2" stroke="#fecdd3" stroke-width="1.1" stroke-linecap="round"/></svg>
          <svg class="sl-stat-dgen-chev c3" viewBox="0 0 20 16" fill="none"><polygon points="10,14 2,2 6.2,2 10,7.5 13.8,2 18,2" fill="#475569" stroke="#0f172a" stroke-width="1.9" stroke-linejoin="round"/><polyline points="6.5,4.2 10,9.4 13.5,4.2" stroke="#fda4af" stroke-width="1.1" stroke-linecap="round"/></svg>

          <!-- Faint fading ash-red weakness motes -->
          <span class="sl-stat-dgen-mote m1"></span>
          <span class="sl-stat-dgen-mote m2"></span>
          <span class="sl-stat-dgen-mote m3"></span>
        </div>
      `;
    case 'item_buff_fury':
      return `
        <div class="status-loop-fx status-loop-item-fury" aria-hidden="true">
          <!-- Clean pulsing elliptical crimson-gold anchor ring pressed flat onto ground plane -->
          <svg class="sl-item-fury-base-svg" viewBox="0 0 124 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="23" rx="48" ry="10"
                     fill="rgba(249, 115, 22, 0.14)" stroke="rgba(251, 146, 60, 0.88)" stroke-width="2" stroke-dasharray="16 7 6 7" class="sl-stat-off-ring"/>
            <ellipse cx="62" cy="23" rx="34" ry="6.5"
                     stroke="rgba(254, 240, 138, 0.85)" stroke-width="1.4"/>
          </svg>

          <!-- Vibrant upward-flowing ribbons of scarlet-orange & warm amber-gold along outer flanks (center open) -->
          <span class="sl-item-fury-ribbon r1"></span>
          <span class="sl-item-fury-ribbon r2"></span>

          <!-- Rising effervescent glowing potion-spark bubbles (beneficial tonic boost) -->
          <svg class="sl-item-fury-bub b1" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.5" fill="rgba(251, 146, 60, 0.78)" stroke="#9a3412" stroke-width="1.9"/><path d="M6.2 7.5 A4.8 4.8 0 0 1 12.2 5.4" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/><circle cx="6.8" cy="11.2" r="1.1" fill="#ffffff"/></svg>
          <svg class="sl-item-fury-bub b2" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.5" fill="rgba(251, 191, 36, 0.82)" stroke="#9a3412" stroke-width="1.9"/><path d="M6.2 7.5 A4.8 4.8 0 0 1 12.2 5.4" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/><circle cx="6.8" cy="11.2" r="1.1" fill="#ffffff"/></svg>
          <svg class="sl-item-fury-bub b3" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.5" fill="rgba(239, 68, 68, 0.76)" stroke="#7c2d12" stroke-width="1.9"/><path d="M6.2 7.5 A4.8 4.8 0 0 1 12.2 5.4" stroke="#fef3c7" stroke-width="1.7" stroke-linecap="round"/></svg>
          <svg class="sl-item-fury-bub b4" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7.5" fill="rgba(253, 224, 71, 0.82)" stroke="#b45309" stroke-width="1.8"/><path d="M6.2 7.5 A4.8 4.8 0 0 1 12.2 5.4" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round"/></svg>

          <!-- Subtle minimalist glowing red-gold upward chevrons ("▲") -->
          <svg class="sl-item-fury-chev c1" viewBox="0 0 20 16" fill="none"><polygon points="10,2 18,14 13.8,14 10,8.5 6.2,14 2,14" fill="#fbbf24" stroke="#9a3412" stroke-width="1.7" stroke-linejoin="round"/><polyline points="6.8,11 10,6.2 13.2,11" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/></svg>
          <svg class="sl-item-fury-chev c2" viewBox="0 0 20 16" fill="none"><polygon points="10,2 18,14 13.8,14 10,8.5 6.2,14 2,14" fill="#fb923c" stroke="#9a3412" stroke-width="1.7" stroke-linejoin="round"/><polyline points="6.8,11 10,6.2 13.2,11" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/></svg>
        </div>
      `;
    case 'item_buff_ironbark':
      return `
        <div class="status-loop-fx status-loop-item-ironbark" aria-hidden="true">
          <!-- Finely etched elliptical tree-ring rune circle glowing in moss-green & warm amber -->
          <svg class="sl-item-ibark-base-svg" viewBox="0 0 124 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="23" rx="49" ry="10.5"
                     fill="rgba(69, 26, 3, 0.2)" stroke="#3b1a08" stroke-width="2.6"/>
            <ellipse cx="62" cy="23" rx="48" ry="10"
                     stroke="#34d399" stroke-width="1.8" stroke-dasharray="16 6 5 6" class="sl-stat-off-ring"/>
            <ellipse cx="62" cy="23" rx="35" ry="6.8"
                     stroke="rgba(251, 191, 36, 0.8)" stroke-width="1.3"/>
            <ellipse cx="62" cy="23" rx="22" ry="4"
                     stroke="rgba(167, 243, 208, 0.65)" stroke-width="1"/>
          </svg>

          <!-- Sleek iron-infused wood-bark armor plates floating along outer flanks (center open) -->
          <svg class="sl-item-ibark-plate p1" viewBox="0 0 26 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3 L23 9 L20 35 L11 41 L3 32 L5 10 Z"
                  fill="rgba(120, 53, 15, 0.84)" stroke="#291509" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M12 5 L21 10 L18.5 33 L12 38 Z" fill="rgba(148, 163, 184, 0.34)"/>
            <path d="M9 11 L11 21 L9 32 M15 12 L14 25" stroke="#fbbf24" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>
            <path d="M13 6 L19 10" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
          </svg>
          <svg class="sl-item-ibark-plate p2" viewBox="0 0 26 44" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 3 L23 9 L20 35 L11 41 L3 32 L5 10 Z"
                  fill="rgba(120, 53, 15, 0.84)" stroke="#291509" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M12 5 L21 10 L18.5 33 L12 38 Z" fill="rgba(148, 163, 184, 0.34)"/>
            <path d="M9 11 L11 21 L9 32 M15 12 L14 25" stroke="#34d399" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>
            <path d="M13 6 L19 10" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
          </svg>

          <!-- Delicate ascending herbal-tonic sparkle bubbles & glowing emerald-gold leaves -->
          <svg class="sl-item-ibark-bub b1" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" fill="rgba(52, 211, 153, 0.78)" stroke="#064e3b" stroke-width="1.7"/><path d="M5.5 7 A4 4 0 0 1 11 5" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/></svg>
          <svg class="sl-item-ibark-bub b2" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" fill="rgba(251, 191, 36, 0.78)" stroke="#78350f" stroke-width="1.7"/><path d="M5.5 7 A4 4 0 0 1 11 5" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/></svg>
          <svg class="sl-item-ibark-leaf l1" viewBox="0 0 20 20" fill="none"><path d="M16 4 C9 4 4 9 4 16 C11 16 16 11 16 4 Z" fill="#34d399" stroke="#064e3b" stroke-width="1.7" stroke-linejoin="round"/><path d="M6 14 L14 6" stroke="#fde047" stroke-width="1.3" stroke-linecap="round"/></svg>
          <svg class="sl-item-ibark-leaf l2" viewBox="0 0 20 20" fill="none"><path d="M16 4 C9 4 4 9 4 16 C11 16 16 11 16 4 Z" fill="#d97706" stroke="#451a03" stroke-width="1.7" stroke-linejoin="round"/><path d="M6 14 L14 6" stroke="#fef3c7" stroke-width="1.3" stroke-linecap="round"/></svg>
        </div>
      `;
    case 'item_buff_zephyr':
      return `
        <div class="status-loop-fx status-loop-item-zephyr" aria-hidden="true">
          <!-- Clean nimble elliptical wind-ring skimming smoothly on ground plane -->
          <svg class="sl-item-zeph-base-svg" viewBox="0 0 124 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="62" cy="23" rx="49" ry="10"
                     fill="rgba(56, 189, 248, 0.1)" stroke="rgba(103, 232, 249, 0.85)" stroke-width="1.9" stroke-dasharray="22 8 8 8" class="sl-stat-spd-ring"/>
            <ellipse cx="62" cy="23" rx="35" ry="6.5"
                     stroke="rgba(110, 231, 183, 0.82)" stroke-width="1.4" stroke-dasharray="14 10" class="sl-stat-spd-ring-rev"/>
          </svg>

          <!-- Graceful translucent sky-cyan & mint-white wind ribbons along outer flanks (center open) -->
          <svg class="sl-item-zeph-ribbon r1" viewBox="0 0 30 64" fill="none"><path d="M18 60 C6 48, 26 36, 12 22 C4 14, 16 8, 22 4" stroke="#0284c7" stroke-width="4.2" stroke-linecap="round" opacity="0.45"/><path d="M18 60 C6 48, 26 36, 12 22 C4 14, 16 8, 22 4" stroke="#67e8f9" stroke-width="2.2" stroke-linecap="round"/><path d="M14 48 C18 40, 12 28, 16 14" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/></svg>
          <svg class="sl-item-zeph-ribbon r2" viewBox="0 0 30 64" fill="none"><path d="M18 60 C6 48, 26 36, 12 22 C4 14, 16 8, 22 4" stroke="#059669" stroke-width="4.2" stroke-linecap="round" opacity="0.42"/><path d="M18 60 C6 48, 26 36, 12 22 C4 14, 16 8, 22 4" stroke="#6ee7b7" stroke-width="2.2" stroke-linecap="round"/><path d="M14 48 C18 40, 12 28, 16 14" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/></svg>

          <!-- Rising effervescent wind-potion bubbles -->
          <svg class="sl-item-zeph-bub b1" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" fill="rgba(103, 232, 249, 0.78)" stroke="#0369a1" stroke-width="1.6"/><path d="M5.5 7 A4 4 0 0 1 11 5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/></svg>
          <svg class="sl-item-zeph-bub b2" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" fill="rgba(110, 231, 183, 0.8)" stroke="#047857" stroke-width="1.6"/><path d="M5.5 7 A4 4 0 0 1 11 5" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/></svg>
          <svg class="sl-item-zeph-bub b3" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6.5" fill="rgba(224, 242, 254, 0.84)" stroke="#0284c7" stroke-width="1.5"/><path d="M5.5 7 A4 4 0 0 1 11 5" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/></svg>

          <!-- Delicate drifting breeze-feather motes & minimalist pale-cyan double-chevron ("»") -->
          <svg class="sl-item-zeph-feather f1" viewBox="0 0 22 14" fill="none"><path d="M2 10 C8 3, 15 2, 20 5 C15 9, 9 11, 2 10 Z" fill="#a7f3d0" stroke="#047857" stroke-width="1.5" stroke-linejoin="round"/><path d="M4 9.5 C10 6.5, 14 5.5, 18 5.2" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/></svg>
          <svg class="sl-item-zeph-dbl" viewBox="0 0 26 18" fill="none"><path d="M3 3 L11 9 L3 15 M13 3 L21 9 L13 15" stroke="#0369a1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 3 L11 9 L3 15 M13 3 L21 9 L13 15" stroke="#bae6fd" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
      `;
    case 'item_buff_purity':
      return `
        <div class="status-loop-fx status-loop-item-purity" aria-hidden="true">
          <!-- Delicate finely etched elliptical sacred-lotus & celestial filigree ring flat on ground plane -->
          <svg class="sl-item-pur-base-svg" viewBox="0 0 128 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="64" cy="24" rx="50" ry="10.5"
                     fill="rgba(224, 242, 254, 0.14)" stroke="rgba(254, 240, 138, 0.85)" stroke-width="1.8" stroke-dasharray="16 6 4 6" class="sl-stat-off-ring"/>
            <ellipse cx="64" cy="24" rx="36" ry="7"
                     stroke="rgba(248, 250, 252, 0.9)" stroke-width="1.4"/>
            <!-- Minimalist sacred-lotus petal accents along ring -->
            <path d="M22 24 Q28 18 34 24 Q28 30 22 24 Z M94 24 Q100 18 106 24 Q100 30 94 24 Z M58 34 Q64 28 70 34 Q64 38 58 34 Z"
                  fill="rgba(255, 255, 255, 0.78)" stroke="#eab308" stroke-width="1.2"/>
          </svg>

          <!-- Ultra-clean translucent ribbons of pearl-white & whisper-soft sky-blue purifying light (center open) -->
          <span class="sl-item-pur-ribbon r1"></span>
          <span class="sl-item-pur-ribbon r2"></span>

          <!-- Tiny floating crystal-clear dewdrop motes -->
          <svg class="sl-item-pur-dew d1" viewBox="0 0 16 20" fill="none"><path d="M8 2 C11 7 13 10.5 13 13.5 C13 16.5 10.8 18.5 8 18.5 C5.2 18.5 3 16.5 3 13.5 C3 10.5 5 7 8 2 Z" fill="rgba(224, 242, 254, 0.85)" stroke="#94a3b8" stroke-width="1.5"/><path d="M6.2 11 C5.6 12.5 5.6 14 6.4 15" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/></svg>
          <svg class="sl-item-pur-dew d2" viewBox="0 0 16 20" fill="none"><path d="M8 2 C11 7 13 10.5 13 13.5 C13 16.5 10.8 18.5 8 18.5 C5.2 18.5 3 16.5 3 13.5 C3 10.5 5 7 8 2 Z" fill="rgba(254, 249, 195, 0.86)" stroke="#ca8a04" stroke-width="1.5"/><path d="M6.2 11 C5.6 12.5 5.6 14 6.4 15" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/></svg>

          <!-- Crisp pure-white four-point diamond sparkles drifting gently upward -->
          <svg class="sl-item-pur-star s1" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11.2 6.8 L17 9 L11.2 11.2 L9 17 L6.8 11.2 L1 9 L6.8 6.8 Z" fill="#ffffff" stroke="#eab308" stroke-width="1.1"/></svg>
          <svg class="sl-item-pur-star s2" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11.2 6.8 L17 9 L11.2 11.2 L9 17 L6.8 11.2 L1 9 L6.8 6.8 Z" fill="#f8fafc" stroke="#38bdf8" stroke-width="1.1"/></svg>
          <svg class="sl-item-pur-star s3" viewBox="0 0 18 18" fill="none"><path d="M9 1 L11.2 6.8 L17 9 L11.2 11.2 L9 17 L6.8 11.2 L1 9 L6.8 6.8 Z" fill="#fef9c3" stroke="#ca8a04" stroke-width="1.1"/></svg>
        </div>
      `;
    case 'item_buff':
      return `
        <div class="status-loop-fx status-loop-item-buff" aria-hidden="true">
          <span class="sl-item-spark sp1">✦</span>
          <span class="sl-item-spark sp2">✦</span>
        </div>
      `;
    case 'campaign_enrage':
      return `
        <div class="status-loop-fx status-loop-enrage" aria-hidden="true">
          <!-- Wide intimidating elliptical ground-fissure pressure ring with glowing magma-crimson cracks -->
          <svg class="sl-enrage-base-svg" viewBox="0 0 136 46" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse class="sl-enrage-shock" cx="68" cy="27" rx="60" ry="13.5"
                     stroke="rgba(239, 68, 68, 0.85)" stroke-width="2"/>
            <ellipse cx="68" cy="27" rx="54" ry="12"
                     fill="rgba(30, 10, 36, 0.56)" stroke="#090614" stroke-width="3.2"/>
            <ellipse cx="68" cy="27" rx="52" ry="11"
                     stroke="#dc2626" stroke-width="2.2" stroke-dasharray="16 6 8 6"/>
            <!-- Glowing magma-crimson ground fissures -->
            <g class="sl-enrage-cracks" stroke="#fb923c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20,27 32,24 38,29"/>
              <polyline points="116,27 104,24 98,29"/>
              <polyline points="54,36 62,32 72,35 80,31"/>
              <polyline points="52,18 66,21 82,18"/>
            </g>
          </svg>

          <!-- Massive jagged billowing flames of deep crimson-red & abyssal dark-violet along wide outer contours (center open) -->
          <svg class="sl-enrage-pillar p1" viewBox="0 0 42 92" fill="none"><path d="M22 4 C29 22 38 34 36 58 C34 78 26 88 18 88 C8 88 3 76 5 56 C7 38 14 28 11 14 C15 18 18 11 22 4 Z" fill="#1e0a24" stroke="#090614" stroke-width="2.6" stroke-linejoin="round"/><path d="M21 16 C27 30 32 42 30 62 C29 77 24 84 18 84 C11 84 8 74 9 60 C10 46 15 34 21 16 Z" fill="#991b1b"/><path d="M20 34 C25 46 27 56 26 70 C25 79 21 82 17 82 C13 82 11 75 12 65 C13 54 16 44 20 34 Z" fill="#ef4444"/><path d="M19 52 C22 60 23 68 22 76 C21 80 18 81 16 79 C14 76 15 65 19 52 Z" fill="#fb923c"/></svg>
          <svg class="sl-enrage-pillar p2" viewBox="0 0 42 92" fill="none"><path d="M22 4 C29 22 38 34 36 58 C34 78 26 88 18 88 C8 88 3 76 5 56 C7 38 14 28 11 14 C15 18 18 11 22 4 Z" fill="#1e0a24" stroke="#090614" stroke-width="2.6" stroke-linejoin="round"/><path d="M21 16 C27 30 32 42 30 62 C29 77 24 84 18 84 C11 84 8 74 9 60 C10 46 15 34 21 16 Z" fill="#991b1b"/><path d="M20 34 C25 46 27 56 26 70 C25 79 21 82 17 82 C13 82 11 75 12 65 C13 54 16 44 20 34 Z" fill="#ef4444"/><path d="M19 52 C22 60 23 68 22 76 C21 80 18 81 16 79 C14 76 15 65 19 52 Z" fill="#fb923c"/></svg>

          <!-- Jagged crackling scarlet-white lightning snapping around shoulders & base rim -->
          <svg class="sl-enrage-bolt-svg" viewBox="0 0 132 126" fill="none" xmlns="http://www.w3.org/2000/svg">
            <g class="sl-enrage-bolt b1">
              <polyline points="14,34 6,52 18,62 9,82 22,96" stroke="#450a0a" stroke-width="4.6" stroke-linecap="round"/>
              <polyline points="14,34 6,52 18,62 9,82 22,96" stroke="#ef4444" stroke-width="2.6" stroke-linecap="round"/>
              <polyline points="14,34 6,52 18,62 9,82 22,96" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/>
            </g>
            <g class="sl-enrage-bolt b2">
              <polyline points="118,30 126,48 114,60 123,80 109,96" stroke="#450a0a" stroke-width="4.6" stroke-linecap="round"/>
              <polyline points="118,30 126,48 114,60 123,80 109,96" stroke="#f97316" stroke-width="2.6" stroke-linecap="round"/>
              <polyline points="118,30 126,48 114,60 123,80 109,96" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/>
            </g>
          </svg>

          <!-- Violent rising embers & swirling dark ash motes -->
          <span class="sl-enrage-ember e1"></span>
          <span class="sl-enrage-ember e2"></span>
          <span class="sl-enrage-ember e3"></span>
          <span class="sl-enrage-ember e4"></span>
          <span class="sl-enrage-ash a1"></span>
          <span class="sl-enrage-ash a2"></span>
        </div>
      `;
  }
}

export function renderPersistentStatusLayerHtml(
  effects?: ActiveEffect[] | null,
  isKo = false
): string {
  const resolved = resolvePersistentStatusVisuals(effects, isKo);
  if (resolved.overlayKeys.length === 0) return '';
  return resolved.overlayKeys
    .map(k =>
      renderSingleStatusLoopMarkup(k, {
        beeStacks: resolved.beeStacks,
        antStacks: resolved.antStacks,
        spiritOrbStacks: resolved.spiritOrbStacks,
      })
    )
    .join('');
}

/**
 * ซิงค์แอนิเมชันสถานะผิดปกติแบบต่อเนื่องบนตัวละคร (ไม่กระตุกหรือรีสตาร์ตเมื่อสถานะเดิมไม่เปลี่ยน)
 */
export function syncUnitStatusVisuals(
  box: HTMLElement | null | undefined,
  effects?: ActiveEffect[] | null,
  isKo = false
): void {
  if (!box) return;
  const resolved = resolvePersistentStatusVisuals(effects, isKo);
  const nextBody = resolved.bodyStatus || '';
  if ((box.dataset.statusBody || '') !== nextBody) {
    box.dataset.statusBody = nextBody;
  }
  const host = box.querySelector<HTMLElement>('.unit-status-loop-host');
  if (host && (host.dataset.statusSig || '') !== resolved.signature) {
    host.dataset.statusSig = resolved.signature;
    host.innerHTML =
      resolved.overlayKeys.length > 0
        ? resolved.overlayKeys
            .map(k =>
              renderSingleStatusLoopMarkup(k, {
                beeStacks: resolved.beeStacks,
                antStacks: resolved.antStacks,
                spiritOrbStacks: resolved.spiritOrbStacks,
              })
            )
            .join('')
        : '';
  }
}

/**
 * แสดงเอฟเฟกต์ประกายแสงเมื่อถูกโจมตี (Hit Impact Spark & Slash Burst Overlay)
 * รองรับโหมด: 'normal' (ประกายแสง 4 แฉกสีทอง-ขาว), 'crit' (กากบาทเพลิงทอง-แดงชาด), 'guard' (ประกายเกราะสะท้อนสีฟ้าคราม)
 */
export function triggerHitImpactSpark(
  targetOrId: HTMLElement | string | null | undefined,
  mode: 'normal' | 'crit' | 'guard' = 'normal',
  durationMs = 450,
  element?: string
): HTMLElement | null {
  if (!targetOrId) return null;
  const el = resolveTargetElement(targetOrId);
  if (!el || typeof document === 'undefined') return null;

  // Trigger GPU composite particle burst on HTML5 canvas (1 ครั้งด้วยธาตุจริงของสกิล)
  arenaCanvas.spawnHitSpark(el, mode, element);

  const frame = el.querySelector<HTMLElement>('.unit-sprite-frame') || el;
  const existing = frame.querySelector('.unit-hit-spark-overlay');
  if (existing) {
    existing.remove();
  }

  const spark = document.createElement('div');
  spark.className = `unit-hit-spark-overlay fx-hit-spark-${mode}`;
  if (mode === 'normal' && element && spark.style && typeof spark.style.setProperty === 'function') {
    const palette = ELEMENT_CANVAS_COLORS[element.toLowerCase()];
    if (palette) {
      spark.style.setProperty('--spark-elem-color', palette.primary);
      spark.style.setProperty('--spark-elem-glow', palette.glow);
    }
  }
  frame.appendChild(spark);

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    spark.remove();
  }, durationMs);

  return spark;
}

export interface UltimateStageFocusOptions {
  side?: 'A' | 'B';
  element?: string;
  actionName?: string;
  durationMs?: number;
  casterTarget?: HTMLElement | string | null;
  rarity?: 'B' | 'A' | 'S' | 'SS';
  heroId?: string;
  heroName?: string;
  tagline?: string;
  accentColor?: string;
  glowColor?: string;
}

let activeUltFocusTimer: ReturnType<typeof setTimeout> | null = null;
let activeUltCutinPill: HTMLElement | null = null;
const koExitTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
const swapEntryTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();

function escapeCombatPopupHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Phase 3A: จังหวะโฟกัสฉากท่าไม้ตาย (Stage Vignette Dim, Subtle Camera Zoom & Ult Cut-In Pill)
 */
export function triggerUltimateStageFocus(
  stageOrId: HTMLElement | string | null | undefined,
  options: UltimateStageFocusOptions = {}
): HTMLElement | null {
  const stage = resolveTargetElement(stageOrId || 'arena-stage');
  if (!stage) return null;

  if (activeUltFocusTimer !== null) {
    clearTimeout(activeUltFocusTimer);
    activeUltFocusTimer = null;
  }
  if (activeUltCutinPill) {
    activeUltCutinPill.remove();
    activeUltCutinPill = null;
  }

  const elemKey = (options.element || 'gold').toLowerCase();
  const palette = ELEMENT_CANVAS_COLORS[elemKey] || ELEMENT_CANVAS_COLORS.gold;
  const accentColor = options.accentColor || palette.primary;
  const glowColor = options.glowColor || palette.glow;
  const rarity = (options.rarity || 'A').toUpperCase() as 'B' | 'A' | 'S' | 'SS';
  const originX = options.side === 'B' ? '68%' : options.side === 'A' ? '32%' : '50%';
  const durationMs = Math.max(240, options.durationMs ?? (rarity === 'SS' ? 1050 : rarity === 'S' ? 820 : rarity === 'A' ? 600 : 460));

  if (stage.style && typeof stage.style.setProperty === 'function') {
    stage.style.setProperty('--ult-origin-x', originX);
    stage.style.setProperty('--ult-accent-color', accentColor);
    stage.style.setProperty('--ult-accent-glow', glowColor);
  }

  stage.classList.remove('is-ult-focus', 'ult-tier-b', 'ult-tier-a', 'ult-tier-s', 'ult-tier-ss');
  void stage.offsetWidth;
  if (rarity === 'S' || rarity === 'SS') {
    stage.classList.add('is-ult-focus', `ult-tier-${rarity.toLowerCase()}`);
  } else {
    stage.classList.add(`ult-tier-${rarity.toLowerCase()}`);
  }

  if (rarity !== 'B') {
    arenaCanvas.spawnUltimateSpotlight(options.casterTarget || options.side || stage, elemKey);
  }

  let pill: HTMLElement | null = null;
  if (options.actionName && typeof document !== 'undefined' && typeof document.createElement === 'function') {
    if (typeof stage.querySelector === 'function') {
      const prev = stage.querySelector('.arena-ult-cutin-pill, .arena-ss-cutin-banner');
      if (prev) prev.remove();
    }
    const safeTitle = escapeCombatPopupHtml(options.actionName);
    if (rarity === 'SS') {
      pill = document.createElement('div');
      pill.className = `arena-ss-cutin-banner side-${(options.side || 'A').toLowerCase()}`;
      pill.setAttribute('data-element', elemKey);
      if (pill.style && typeof pill.style.setProperty === 'function') {
        pill.style.setProperty('--ult-accent-color', accentColor);
        pill.style.setProperty('--ult-accent-glow', glowColor);
      }
      const spriteSet = options.heroId ? getPetSpriteSet(options.heroId) : null;
      const avatarHtml = spriteSet
        ? `<img src="${spriteSet.attack || spriteSet.idle}" class="ss-cutin-sprite" alt="" />`
        : `<span class="ss-cutin-emoji">${getFighterAvatarEmoji(options.heroId || '', elemKey)}</span>`;
      const safeHero = options.heroName ? escapeCombatPopupHtml(options.heroName) : '';
      const safeTagline = options.tagline ? escapeCombatPopupHtml(options.tagline) : '';
      pill.innerHTML = `
        <div class="ss-cutin-portrait">${avatarHtml}</div>
        <div class="ss-cutin-texts">
          <div class="ss-cutin-kicker">★ MYTHIC ULTIMATE${safeHero ? ` • ${safeHero}` : ''} ★</div>
          <div class="ss-cutin-title">${safeTitle}</div>
          ${safeTagline ? `<div class="ss-cutin-tagline">${safeTagline}</div>` : ''}
        </div>
      `;
    } else {
      pill = document.createElement('div');
      pill.className = `arena-ult-cutin-pill tier-${rarity.toLowerCase()}`;
      pill.setAttribute('data-element', elemKey);
      if (pill.style && typeof pill.style.setProperty === 'function') {
        pill.style.setProperty('--ult-accent-color', accentColor);
        pill.style.setProperty('--ult-accent-glow', glowColor);
      }
      const badgeLabel = rarity === 'S' ? '✦ GRAND ULT' : rarity === 'A' ? 'ULTIMATE' : 'SIGNATURE';
      pill.innerHTML = `<span class="ult-cutin-badge">${badgeLabel}</span><span class="ult-cutin-title">${safeTitle}</span>`;
    }
    stage.appendChild(pill);
    activeUltCutinPill = pill;
  }

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  activeUltFocusTimer = timer(() => {
    stage.classList.remove('is-ult-focus', 'ult-tier-b', 'ult-tier-a', 'ult-tier-s', 'ult-tier-ss');
    pill?.remove();
    if (activeUltCutinPill === pill) activeUltCutinPill = null;
    activeUltFocusTimer = null;
  }, durationMs);

  return stage;
}

/**
 * Phase 3B: แอนิเมชันยุบตัวเมื่อหมดสภาพ (Dramatic KO Collapse + Soul Shatter Burst)
 */
export function triggerKoDramaticExit(
  targetOrId: HTMLElement | string | null | undefined,
  element: string = 'neutral',
  durationMs: number = 520
): HTMLElement | null {
  if (!targetOrId) return null;
  const el = resolveTargetElement(targetOrId);
  if (!el) return null;

  const prevTimer = koExitTimers.get(el);
  if (prevTimer !== undefined) clearTimeout(prevTimer);

  el.classList.remove('is-ko-entering', 'is-swap-entering');
  void el.offsetWidth;
  el.classList.add('is-ko', 'is-ko-entering');

  arenaCanvas.spawnKoBurst(el, element);

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  koExitTimers.set(
    el,
    timer(() => {
      el.classList.remove('is-ko-entering');
      koExitTimers.delete(el);
    }, Math.max(180, durationMs))
  );

  return el;
}

/**
 * Phase 3C: แอนิเมชันอัญเชิญยูนิตสำรองลงสนาม (Tag Swap Summon Entry)
 */
export function triggerSwapSummonEntry(
  targetOrId: HTMLElement | string | null | undefined,
  element: string = 'gold',
  durationMs: number = 460
): HTMLElement | null {
  if (!targetOrId) return null;
  const el = resolveTargetElement(targetOrId);
  if (!el) return null;

  const prevTimer = swapEntryTimers.get(el);
  if (prevTimer !== undefined) clearTimeout(prevTimer);

  el.classList.remove('is-swap-entering');
  void el.offsetWidth;
  el.classList.add('is-swap-entering');

  arenaCanvas.spawnSwapSummon(el, element);

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  swapEntryTimers.set(
    el,
    timer(() => {
      el.classList.remove('is-swap-entering');
      swapEntryTimers.delete(el);
    }, Math.max(180, durationMs))
  );

  return el;
}

// ============================================================================
// Combat Numbers & Ragnarok-Style Critical Overhaul (Phase 1)
// ============================================================================

export type CombatNumberKind = 'damage' | 'crit' | 'heal' | 'shield' | 'dot';

export interface CombatNumberPalette {
  color: string;
  glow: string;
  badgeColor: string;
}

export interface FloatingCombatNumberOptions {
  side: CombatSide;
  value: number;
  kind: CombatNumberKind;
  element?: string;
  elemMult?: number;
  isBlocked?: boolean;
  isArmorBreak?: boolean;
  prefixSymbol?: string;
  subLabel?: string;
  durationMs?: number;
  hitIndex?: number;
  totalHits?: number;
  offsetX?: number;
  offsetY?: number;
}

export interface CombatNumberMotion {
  popX: number;
  popY: number;
  arcX: number;
}

/**
 * คำนวณพิกัดเด้งโค้งพาราโบลาและขั้นบันไดคอมโบ (Multi-Hit Cascade) ของตัวเลขดาเมจ
 */
export function computeCombatNumberMotion(
  options: Pick<
    FloatingCombatNumberOptions,
    'side' | 'kind' | 'hitIndex' | 'totalHits' | 'offsetX' | 'offsetY'
  >
): CombatNumberMotion {
  const outDir = options.side === 'A' ? -1 : 1;

  if (options.totalHits && options.totalHits > 1 && options.hitIndex !== undefined) {
    const idx = Math.max(0, options.hitIndex);
    if (options.totalHits >= 5) {
      // กระจายตัวเลขดาเมจแบบ 3 คอลัมน์ × หลายแถว (เช่น ไฮดราเก้าเศียร 9 ฮิต) ให้อ่านง่ายทุกตัวไม่ลอยหลุดขอบบน
      const colOffsets = [-34, 34, 0];
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      return {
        popX: options.offsetX ?? colOffsets[col] + (row % 2 === 0 ? -4 : 4) * outDir,
        popY: options.offsetY ?? 18 - row * 26 - (col === 2 ? 6 : 0),
        arcX: outDir * (10 + col * 6),
      };
    }
    const zigzag = idx % 2 === 0 ? -18 : 18;
    return {
      popX: options.offsetX ?? zigzag + idx * 6 * outDir,
      popY: options.offsetY ?? 10 - idx * 24,
      arcX: outDir * (14 + (idx % 2) * 8),
    };
  }

  const kindShiftY =
    options.kind === 'heal' ? -14 : options.kind === 'shield' ? -24 : options.kind === 'dot' ? -8 : 0;

  return {
    popX: options.offsetX ?? 0,
    popY: options.offsetY ?? kindShiftY,
    arcX: outDir * (options.kind === 'crit' ? 14 : 18),
  };
}

const COMBAT_NUMBER_ELEMENT_MAP: Record<string, CombatNumberPalette> = {
  fire: { color: '#ff9e5e', glow: 'rgba(255, 87, 34, 0.78)', badgeColor: '#ffcc80' },
  water: { color: '#64d8ff', glow: 'rgba(3, 169, 244, 0.78)', badgeColor: '#b3e5fc' },
  ice: { color: '#a7f3ff', glow: 'rgba(0, 229, 255, 0.78)', badgeColor: '#e0f7fa' },
  lightning: { color: '#fff176', glow: 'rgba(255, 234, 0, 0.82)', badgeColor: '#fff9c4' },
  electric: { color: '#fff176', glow: 'rgba(255, 234, 0, 0.82)', badgeColor: '#fff9c4' },
  wind: { color: '#b2ff59', glow: 'rgba(118, 255, 3, 0.68)', badgeColor: '#dcedc8' },
  earth: { color: '#ffd180', glow: 'rgba(255, 152, 0, 0.76)', badgeColor: '#ffe0b2' },
  plant: { color: '#9ccc65', glow: 'rgba(118, 255, 3, 0.68)', badgeColor: '#c5e1a5' },
  poison: { color: '#ea80fc', glow: 'rgba(213, 0, 249, 0.78)', badgeColor: '#f3e5f5' },
  dark: { color: '#d7a8ff', glow: 'rgba(170, 0, 255, 0.78)', badgeColor: '#e1bee7' },
  light: { color: '#fff9c4', glow: 'rgba(255, 241, 118, 0.88)', badgeColor: '#fffde7' },
  psychic: { color: '#ff80ab', glow: 'rgba(255, 64, 129, 0.78)', badgeColor: '#f8bbd0' },
  bleed: { color: '#ff6b6b', glow: 'rgba(244, 67, 54, 0.8)', badgeColor: '#ffcdd2' },
  neutral: { color: '#ffee58', glow: 'rgba(255, 213, 79, 0.75)', badgeColor: '#ffe082' },
};

const COMBAT_NUMBER_FIXED_KIND_MAP: Partial<Record<CombatNumberKind, CombatNumberPalette>> = {
  heal: { color: '#69f0ae', glow: 'rgba(0, 230, 118, 0.78)', badgeColor: '#b9f6ca' },
  shield: { color: '#80d8ff', glow: 'rgba(64, 196, 255, 0.78)', badgeColor: '#b3e5fc' },
  crit: { color: '#fff8e1', glow: 'rgba(255, 82, 82, 0.88)', badgeColor: '#ffd54f' },
};

export function getCombatNumberPalette(
  element?: string,
  kind: CombatNumberKind = 'damage'
): CombatNumberPalette {
  const fixed = COMBAT_NUMBER_FIXED_KIND_MAP[kind];
  if (fixed) return fixed;

  const key = (element || 'neutral').toLowerCase();
  if (COMBAT_NUMBER_ELEMENT_MAP[key]) {
    return COMBAT_NUMBER_ELEMENT_MAP[key];
  }
  const canvasColor = ELEMENT_CANVAS_COLORS[key];
  if (canvasColor) {
    return { color: canvasColor.glow, glow: canvasColor.primary, badgeColor: canvasColor.secondary };
  }
  return COMBAT_NUMBER_ELEMENT_MAP.neutral;
}

const RO_CRIT_STARBURST_SVG = `
  <svg class="ro-crit-burst-svg" viewBox="0 0 190 112" aria-hidden="true">
    <polygon
      points="95,4 114,26 146,10 144,37 182,36 156,58 186,80 146,82 154,106 116,92 95,110 74,92 36,106 44,82 4,80 34,58 8,36 46,37 44,10 76,26"
      fill="#c62828"
      stroke="#ffd54f"
      stroke-width="3"
      stroke-linejoin="round"
    />
    <polygon
      points="95,16 110,33 135,21 134,42 163,42 142,58 164,74 134,76 140,94 111,83 95,98 79,83 50,94 56,76 26,74 48,58 27,42 56,42 55,21 80,33"
      fill="#ff6d00"
      fill-opacity="0.82"
      stroke="#ffecb3"
      stroke-width="1.4"
      stroke-linejoin="round"
    />
  </svg>
`.trim();

export function buildCombatNumberMarkup(options: FloatingCombatNumberOptions): {
  classNames: string[];
  html: string;
  palette: CombatNumberPalette;
} {
  const elemKey = (options.element || 'neutral').toLowerCase();
  const palette = getCombatNumberPalette(elemKey, options.kind);
  const mult = options.elemMult ?? 1;
  const isAdvantage = mult > 1;
  const isResist = mult > 0 && mult < 1;

  const classNames = ['float-item', 'float-num-popup', `kind-${options.kind}`, `elem-${elemKey}`];
  if (options.kind === 'crit') classNames.push('is-ro-crit');
  if (isAdvantage) classNames.push('is-elem-weak');
  else if (isResist) classNames.push('is-elem-resist');

  const tags: string[] = [];
  if (options.kind === 'crit') {
    tags.push('<span class="float-num-crit-banner">⚡ CRITICAL!</span>');
  } else if (options.subLabel) {
    tags.push(`<span class="float-num-sublabel">${escapeCombatPopupHtml(options.subLabel)}</span>`);
  }

  if (isAdvantage) {
    tags.push('<span class="float-num-tag tag-weak">▲ ชนะธาตุ</span>');
  } else if (isResist) {
    tags.push('<span class="float-num-tag tag-resist">▼ ต้านทาน</span>');
  }

  if (options.isArmorBreak) {
    tags.push('<span class="float-num-tag tag-break">🔨 เจาะเกราะ</span>');
  } else if (options.isBlocked) {
    tags.push('<span class="float-num-tag tag-block">🛡️ BLOCK</span>');
  }

  const prefix = options.prefixSymbol ?? (options.kind === 'heal' || options.kind === 'shield' ? '+' : '-');
  const absVal = Math.max(0, Math.round(options.value));
  const tagsHtml = tags.length > 0 ? `<div class="float-num-tags">${tags.join('')}</div>` : '';
  const burstSvg = options.kind === 'crit' ? RO_CRIT_STARBURST_SVG : '';

  return {
    classNames,
    palette,
    html: `${burstSvg}${tagsHtml}<span class="float-num-val">${escapeCombatPopupHtml(prefix)}${absVal}</span>`,
  };
}

function resolveFloatingPopupLayer(
  targetOrSide: HTMLElement | null | undefined,
  side: CombatSide,
  preferDamageLayer: boolean = true
): HTMLElement | null {
  if (targetOrSide && typeof targetOrSide === 'object') {
    if (typeof targetOrSide.querySelector === 'function') {
      const dmgLayer = preferDamageLayer ? targetOrSide.querySelector<HTMLElement>('.damage-pop-layer') : null;
      const overheadLayer = targetOrSide.querySelector<HTMLElement>('.floating-layer');
      if (dmgLayer || overheadLayer) return dmgLayer || overheadLayer;
    }
    return targetOrSide;
  }
  if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
    if (preferDamageLayer) {
      const dmgEl = document.getElementById(`dmg-layer-${side}`);
      if (dmgEl) return dmgEl;
    }
    return document.getElementById(`float-layer-${side}`);
  }
  return null;
}

/**
 * แสดงตัวเลขดาเมจ / คริติคอลสไตล์ RO / ฮีล / เกราะแบบ Pure Outlined Typography บนจุดปะทะลำตัว
 */
export function spawnFloatingCombatNumber(
  targetOrSide: HTMLElement | null | undefined,
  options: FloatingCombatNumberOptions
): HTMLElement | null {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }

  const layer = resolveFloatingPopupLayer(targetOrSide, options.side, true);
  if (!layer) return null;

  const built = buildCombatNumberMarkup(options);
  const motion = computeCombatNumberMotion(options);
  const isCascade = Boolean(options.totalHits && options.totalHits > 1);
  const item = document.createElement('div');
  item.className = isCascade ? `${built.classNames.join(' ')} is-cascade-hit` : built.classNames.join(' ');
  if (item.style && typeof item.style.setProperty === 'function') {
    item.style.setProperty('--num-color', built.palette.color);
    item.style.setProperty('--num-glow', built.palette.glow);
    item.style.setProperty('--num-badge-color', built.palette.badgeColor);
    item.style.setProperty('--pop-x', `${motion.popX}px`);
    item.style.setProperty('--pop-y', `${motion.popY}px`);
    item.style.setProperty('--pop-arc-x', `${motion.arcX}px`);
  }
  item.innerHTML = built.html;
  layer.appendChild(item);

  const durationMs = Math.max(250, options.durationMs ?? (options.kind === 'crit' ? 1450 : 1250));
  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    item.remove();
  }, durationMs);

  return item;
}

/**
 * Phase 2: แสดงป้าย MISS! ตัวเอียงโฉบเฉี่ยวสไลด์ออกด้านข้างตามทิศหลบหลีก
 */
export function spawnFloatingMissCallout(
  targetOrSide: HTMLElement | null | undefined,
  side: CombatSide,
  recoilDirX: number = 0,
  durationMs: number = 1050
): HTMLElement | null {
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }

  const layer = resolveFloatingPopupLayer(targetOrSide, side, true);
  if (!layer) return null;

  const dir = recoilDirX !== 0 ? (recoilDirX >= 0 ? 1 : -1) : side === 'B' ? 1 : -1;
  const item = document.createElement('div');
  item.className = 'float-item float-miss-sleek';
  if (item.style && typeof item.style.setProperty === 'function') {
    item.style.setProperty('--miss-dir', String(dir));
  }
  item.textContent = 'MISS! 💨';
  layer.appendChild(item);

  const timer = typeof window !== 'undefined' ? window.setTimeout : setTimeout;
  timer(() => {
    item.remove();
  }, Math.max(250, durationMs));

  return item;
}

export interface SyncHpGhostResult {
  prevPct: number;
  nextPct: number;
  isDrop: boolean;
}

function readHpBarPercentage(el: HTMLElement | null | undefined): number | null {
  if (!el) return null;
  const dsPct = el.dataset?.hpPct;
  if (dsPct !== undefined && dsPct !== '') {
    const parsed = parseFloat(dsPct);
    if (Number.isFinite(parsed)) return parsed;
  }
  const widthStr = el.style?.width;
  if (widthStr) {
    const parsed = parseFloat(widthStr);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

/**
 * Phase 3: ซิงก์แถบ HP จริงร่วมกับ Ghost Trail (แถบเหลือง-ส้ม/แดงที่ค้างแล้วค่อยไหลลดตามความเสียหาย)
 */
export function syncHpBarWithGhost(
  hpFill: HTMLElement | null | undefined,
  ghostFill: HTMLElement | null | undefined,
  newHpPct: number,
  hpColor?: string,
  speedDiv: number = 1
): SyncHpGhostResult {
  const clampedNext = Math.max(0, Math.min(100, Number.isFinite(newHpPct) ? newHpPct : 0));
  const div = Math.max(0.5, Number.isFinite(speedDiv) && speedDiv > 0 ? speedDiv : 1);
  const prevPct = readHpBarPercentage(hpFill) ?? readHpBarPercentage(ghostFill) ?? clampedNext;
  const isDrop = clampedNext < prevPct - 0.01;
  const isIncrease = clampedNext > prevPct + 0.01;

  if (hpFill?.style) {
    const fillDur = (0.22 / div).toFixed(3);
    hpFill.style.transition = `width ${fillDur}s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.25s ease`;
    hpFill.style.width = `${clampedNext}%`;
    if (hpColor) {
      hpFill.style.backgroundColor = hpColor;
    }
    if (hpFill.dataset) {
      hpFill.dataset.hpPct = String(clampedNext);
    }
  }

  if (ghostFill?.style) {
    if (isDrop) {
      const delaySec = (0.24 / div).toFixed(3);
      const durSec = (0.56 / div).toFixed(3);
      ghostFill.style.transition = `width ${durSec}s cubic-bezier(0.22, 1, 0.36, 1) ${delaySec}s`;
      ghostFill.classList?.add('is-trailing');
      ghostFill.style.width = `${clampedNext}%`;
    } else if (isIncrease) {
      const snapSec = (0.18 / div).toFixed(3);
      ghostFill.style.transition = `width ${snapSec}s ease-out 0s`;
      ghostFill.classList?.remove('is-trailing');
      ghostFill.style.width = `${clampedNext}%`;
    } else if (!ghostFill.style.width) {
      ghostFill.style.width = `${clampedNext}%`;
    }
  }

  return {
    prevPct,
    nextPct: clampedNext,
    isDrop,
  };
}

// ==========================================
// Battle Retreat / Surrender Confirmation Modal
// ==========================================

export interface BattleRetreatConfirmOptions {
  battleSource: 'campaign' | 'dungeon' | 'tower' | 'boss_rush' | 'sandbox' | 'pvp';
  stageTitle?: string;
  mode?: '1v1_tag' | '2v2_grid';
  isMatchFinished?: boolean;
  turnOrRound?: number;
  onConfirm: () => void;
  onCancel?: () => void;
}

function escapeBattleHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * สร้าง HTML ของกล่องข้อความยืนยันก่อนออก/ยอมแพ้จากการต่อสู้
 */
export function renderBattleRetreatConfirmModalHtml(
  options: Omit<BattleRetreatConfirmOptions, 'onConfirm' | 'onCancel'>
): string {
  const {
    battleSource,
    stageTitle,
    mode = '1v1_tag',
    isMatchFinished = false,
    turnOrRound,
  } = options;

  const isCampaign = battleSource === 'campaign';
  const modeLabel = isCampaign
    ? '🗺️ โหมดด่านผจญภัย (Campaign)'
    : mode === '2v2_grid'
    ? '⚔️ โหมดประลอง Sandbox 2v2 / 3v3 / 4v4'
    : '🥊 โหมดประลอง Sandbox 1v1';
  const turnLabel =
    typeof turnOrRound === 'number' && turnOrRound > 0
      ? mode === '2v2_grid'
        ? `รอบที่ ${turnOrRound}`
        : `เทิร์นที่ ${turnOrRound}`
      : '';
  const safeStageTitle = stageTitle ? escapeBattleHtml(stageTitle) : '';

  const headline = 'ต้องการออกจากการต่อสู้หรือไม่?';
  const headerIcon = isMatchFinished ? '🚪' : '🏳️';

  const explainHtml = isMatchFinished
    ? `
      <div class="retreat-explain-box is-finished">
        <p class="retreat-lead-text">
          การต่อสู้ในแมตช์นี้สิ้นสุดลงแล้ว
        </p>
        <ul class="retreat-bullet-list">
          <li>
            <span class="retreat-bullet-icon">🏠</span>
            <span>เมื่อคลิก <strong>“ตกลง”</strong> ระบบจะปิดหน้าจอสนามรบและพากลับสู่หน้าหลักทันที</span>
          </li>
          <li>
            <span class="retreat-bullet-icon">👁️</span>
            <span>หากต้องการดูบันทึกการต่อสู้ต่อ ให้กดปุ่ม <strong>“ยกเลิก / อยู่ต่อ”</strong></span>
          </li>
        </ul>
      </div>
    `
    : `
      <div class="retreat-explain-box">
        <p class="retreat-lead-text">
          หากคลิก <strong>“ตกลง”</strong> จะถือเป็นการ <strong>ยอมแพ้ต่อแมตช์การต่อสู้นี้</strong> และกลับสู่หน้าหลักทันที
        </p>
        <ul class="retreat-bullet-list">
          <li>
            <span class="retreat-bullet-icon">🏳️</span>
            <span><strong>นับผลแพ้ในแมตช์นี้:</strong> ระบบจะยุติการต่อสู้ทันทีโดยถือว่าฝ่ายคุณขอยอมแพ้</span>
          </li>
          ${
            isCampaign
              ? `
          <li>
            <span class="retreat-bullet-icon">🎁</span>
            <span><strong>ไม่ได้รับรางวัลรอบนี้:</strong> จะไม่ได้รับดาว เหรียญ หรือไอเทมดรอปจากด่านนี้ (ของในคลังและด่านที่เคยผ่านแล้วไม่สูญหาย)</span>
          </li>`
              : `
          <li>
            <span class="retreat-bullet-icon">⚔️</span>
            <span><strong>กลับสู่หน้าหลักทันที:</strong> ยุติการจำลองการต่อสู้รอบนี้แล้วกลับสู่หน้าเตรียมทีม</span>
          </li>`
          }
          <li>
            <span class="retreat-bullet-icon">💡</span>
            <span>หากยังอยากสู้ต่อจากเทิร์นปัจจุบัน กดปุ่ม <strong>“ยกเลิก / สู้ต่อ”</strong> ได้เลย</span>
          </li>
        </ul>
      </div>
    `;

  return `
    <div class="battle-retreat-modal ${isMatchFinished ? 'is-finished' : 'is-surrender'}">
      <div class="retreat-modal-header">
        <div class="retreat-title-wrap">
          <span class="retreat-header-icon" aria-hidden="true">${headerIcon}</span>
          <h3 id="retreat-modal-title">${headline}</h3>
        </div>
        <button type="button" class="btn-retreat-close" id="btn-retreat-close" aria-label="ปิดหน้าต่าง" title="ปิดหน้าต่าง">✕</button>
      </div>

      <div class="retreat-modal-body">
        <div class="retreat-context-pill">
          <span class="retreat-mode-tag">${modeLabel}</span>
          ${turnLabel ? `<span class="retreat-turn-tag">${turnLabel}</span>` : ''}
        </div>
        ${safeStageTitle ? `<div class="retreat-stage-caption">${safeStageTitle}</div>` : ''}
        ${explainHtml}
      </div>

      <div class="retreat-modal-footer">
        <button type="button" class="btn-retreat-cancel" id="btn-retreat-cancel">
          ${isMatchFinished ? '👁️ ยกเลิก / อยู่ต่อ' : '⚔️ ยกเลิก / สู้ต่อ'}
        </button>
        <button type="button" class="btn-retreat-confirm" id="btn-retreat-confirm">
          ${isMatchFinished ? '🏠 ตกลง กลับหน้าหลัก' : '🏳️ ตกลง ยอมแพ้และกลับหน้าหลัก'}
        </button>
      </div>
    </div>
  `;
}

let activeRetreatBackdropEl: HTMLElement | null = null;
let activeRetreatKeyHandler: ((e: KeyboardEvent) => void) | null = null;

/**
 * ปิดกล่องข้อความยืนยันการออก/ยอมแพ้อย่างสะอาด
 */
export function closeBattleRetreatConfirmModal(): void {
  if (activeRetreatKeyHandler && typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
    document.removeEventListener('keydown', activeRetreatKeyHandler);
  }
  activeRetreatKeyHandler = null;

  if (activeRetreatBackdropEl) {
    activeRetreatBackdropEl.remove?.();
    activeRetreatBackdropEl = null;
  }

  if (typeof document !== 'undefined' && typeof document.getElementById === 'function') {
    const leftover = document.getElementById('battle-retreat-confirm-backdrop');
    leftover?.remove?.();
  }
}

/**
 * เปิดกล่องข้อความยืนยันก่อนยอมแพ้และออกจากการต่อสู้
 */
export function openBattleRetreatConfirmModal(
  container: HTMLElement | null | undefined,
  options: BattleRetreatConfirmOptions
): HTMLElement | null {
  closeBattleRetreatConfirmModal();
  if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
    return null;
  }

  const mountTarget = document.body || container;
  if (!mountTarget || typeof mountTarget.appendChild !== 'function') {
    return null;
  }

  const backdrop = document.createElement('div');
  backdrop.id = 'battle-retreat-confirm-backdrop';
  backdrop.className = 'modal-backdrop battle-retreat-backdrop';
  backdrop.setAttribute?.('role', 'dialog');
  backdrop.setAttribute?.('aria-modal', 'true');
  backdrop.setAttribute?.('aria-labelledby', 'retreat-modal-title');
  backdrop.innerHTML = renderBattleRetreatConfirmModalHtml(options);

  mountTarget.appendChild(backdrop);
  activeRetreatBackdropEl = backdrop;

  let settled = false;
  const handleCancel = () => {
    if (settled) return;
    settled = true;
    closeBattleRetreatConfirmModal();
    options.onCancel?.();
  };

  const handleConfirm = () => {
    if (settled) return;
    settled = true;
    closeBattleRetreatConfirmModal();
    options.onConfirm();
  };

  backdrop.querySelector?.('#btn-retreat-cancel')?.addEventListener?.('click', (e: any) => {
    e?.stopPropagation?.();
    handleCancel();
  });

  backdrop.querySelector?.('#btn-retreat-close')?.addEventListener?.('click', (e: any) => {
    e?.stopPropagation?.();
    handleCancel();
  });

  backdrop.querySelector?.('#btn-retreat-confirm')?.addEventListener?.('click', (e: any) => {
    e?.stopPropagation?.();
    handleConfirm();
  });

  backdrop.addEventListener?.('click', (e: any) => {
    if (e?.target === backdrop) {
      handleCancel();
    }
  });

  if (typeof document.addEventListener === 'function') {
    activeRetreatKeyHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault?.();
        handleCancel();
      }
    };
    document.addEventListener('keydown', activeRetreatKeyHandler);
  }

  return backdrop;
}
