/**
 * DungeonManager — ระบบบริหารจัดการโหมดดันเจี้ยน (หอจดหมายเหตุแห่งรอยแยก)
 *
 * รองรับ:
 * 1. โควต้าจำกัดรอบรายวันแยกตามดันเจี้ยน (รีเซ็ตอัตโนมัติทุกเที่ยงคืนเวลาท้องถิ่น YYYY-MM-DD)
 * 2. Zero-Penalty Retry: หักรอบเฉพาะเมื่อชนะ (Victory) เท่านั้น แพ้ลองใหม่ได้ไม่เสียโควต้า
 * 3. การปลดล็อก 5 ชั้นความยากตามความคืบหน้าบทหลัก (1-5, 1-10, 2-10, 3-10, 4-10)
 * 4. ตารางหมุนเวียนธาตุและบอสประจำวัน จ.–อา. (รวมถึงวันอาทิตย์เปิดครบทุกธาตุ/โบนัส)
 * 5. การสร้าง Session การต่อสู้ 1v1 / 2v2 และการคำนวณ/แจกรางวัลทุกชนิดเข้า SaveManager
 */

import heroesData from '../data/heroes.json';
import skillsData from '../data/skills.json';
import { questManager } from './quest_manager';
import {
  DUNGEONS,
  DUNGEON_LIST,
  ELEMENTAL_DAILY_SCHEDULE,
  SPIRIT_BOSS_DAILY_SCHEDULE,
  SCROLL_HALL_BRANCHES,
  DUNGEON_CHALLENGE_MODIFIERS,
  BONUS_RIFT_TRIGGER_CHANCE,
  BONUS_RIFT_CHALLENGE_TRIGGER_CHANCE,
  ALL_DUNGEON_ELEMENTS,
  EGG_HUNT_WEEKLY_SCHEDULE,
  EGG_THIEF_MAX_TURNS,
  PROTECT_EGG_MAX_TURNS,
  NEST_EXPEDITION_MAX_WAVES,
  type DungeonId,
  type DungeonDefinition,
  type DungeonFloorDefinition,
  type ElementalDaySchedule,
  type SpiritBossDaySchedule,
  type DungeonChallengeModifierId,
  type EggHuntMode,
  type EggHuntDaySchedule,
} from '../data/dungeons';
import { saveManager, type Rarity, type DungeonProgressData } from './save_manager';
import { codexManager } from './codex_manager';
import { BattleSession, type FighterState } from './combat';
import { resolveEnemyNatureId } from './pet_nature';
import { playerProfileManager } from './player_profile_manager';
import { wandManager } from './wand_manager';
import { TeamBattleSession, type GridCoord } from './team_combat';
import { computeHeroEquippedAccessoryStats } from './equipment_manager';
import type { StageEnemyConfig, StageEnemyStatModifiers } from './campaign_manager';

export type ExpeditionCarryOverVitals = Record<string, { hp: number; maxHp: number; sp: number; maxSp: number }>;

export interface DungeonBattleOptions {
  /** สำหรับวิหารศิลาธาตุ: ธาตุที่เลือก (ต้องอยู่ในตารางของวันนี้ หรืออะไรก็ได้ในวันอาทิตย์) */
  selectedElement?: string;
  /** สำหรับหอคัมภีร์: สายธาตุหรือสายไร้ธาตุที่ต้องการฟาร์มคัมภีร์ */
  selectedScrollBranch?: string;
  /** ตราความท้าทาย (ศิลาคำสาปเพิ่มเดิมพัน Risk & Reward) */
  challengeModifiers?: DungeonChallengeModifierId[];
  /** โหมดรอยแยกทองคำสุ่มโผล่ (ฟรี ไม่เสียโควต้าประจำวัน) */
  isBonusRift?: boolean;
  /** โหมดพิเศษของดันเจี้ยนล่าไข่ (egg_nest) */
  eggHuntMode?: EggHuntMode;
  /** ค่าความสมบูรณ์รังไข่คงเหลือ (0-100) สำหรับโหมด 2: protect_egg */
  eggIntegrityPct?: number;
  /** ห้องปัจจุบัน (1..3) สำหรับโหมด 3: nest_expedition */
  expeditionWave?: 1 | 2 | 3;
  /** ค่า HP/SP ที่ส่งต่อมาจากห้องก่อนหน้าในโหมด 3: nest_expedition */
  carryOverVitals?: ExpeditionCarryOverVitals;
  /** กำหนดทีมผู้เล่นเอง (ถ้าไม่ระบุจะดึงจาก activeTeam1v1 / activeTeam2v2) */
  playerHeroIds?: string[];
  playerPositions?: GridCoord[];
  customSkills?: string[][];
  /** วันที่สำหรับจำลอง/ทดสอบ (ค่าเริ่มต้นคือปัจจุบัน) */
  now?: Date;
}

export interface DungeonRewardsGained {
  gold: number;
  food?: number;
  petExp?: number;
  elementStones?: Record<string, number>;
  enhanceStones: number;
  arcaneDust: number;
  blueprints?: Record<string, number>;
  accessoryShards?: Record<string, number>;
  skillBooks?: Record<string, number>;
  shards?: Record<string, number>;
  omniShards?: Partial<Record<Rarity, number>>;
  eggs?: { normal?: number; gold?: number; mythic?: number };
  warmth?: number;
  unlockedLoreId?: string;
}

export interface EggHeistSummary {
  damagePct: number;
  lootTier: 0 | 1 | 2 | 3;
  escaped: boolean;
  maxTurns: number;
}

export interface ProtectEggSummary {
  integrityPct: number;
  lootTier: 0 | 1 | 2 | 3;
  survivedTurns: number;
  maxTurns: number;
  shattered: boolean;
}

export interface ExpeditionSummary {
  waveCleared: number;
  maxWaves: number;
  extracted: boolean;
  busted: boolean;
  lootTier: 0 | 1 | 2 | 3;
}

export interface DungeonBattleResult {
  dungeonId: DungeonId;
  floorId: string;
  isVictory: boolean;
  isSweep?: boolean;
  isBonusRift?: boolean;
  challengeBonusPct?: number;
  bonusRiftTriggered?: boolean;
  eggHeistSummary?: EggHeistSummary;
  protectEggSummary?: ProtectEggSummary;
  expeditionSummary?: ExpeditionSummary;
  stars: number;
  starConditions: {
    win: boolean;
    underTurns: boolean;
    noKnockout: boolean;
  };
  rounds: number;
  quotaConsumed: boolean;
  remainingRunsAfter: number;
  rewardsGained: DungeonRewardsGained;
  floor: DungeonFloorDefinition;
}

interface HeroMetaLite {
  id: string;
  name: string;
  element: string;
  rarity: Rarity;
}

interface SkillMetaLite {
  id: string;
  element: string;
  branch?: string;
  tier: 'S' | 'M' | 'L' | 'AOE';
}

const ALL_HEROES_LITE: HeroMetaLite[] = (heroesData.heroes as HeroMetaLite[]) || [];
const ALL_SKILLS_LITE: SkillMetaLite[] = (skillsData.skills as SkillMetaLite[]) || [];

function randInt(min: number, max: number): number {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

function pickRandom<T>(items: readonly T[]): T | undefined {
  if (!items.length) return undefined;
  return items[Math.floor(Math.random() * items.length)];
}

function applyEnemyModifiers(
  fighter: FighterState,
  mod?: StageEnemyStatModifiers,
  challengeMods?: DungeonChallengeModifierId[]
): void {
  if (mod) {
    if (mod.hpMult && mod.hpMult > 0) {
      fighter.baseStats.maxHp = Math.round(fighter.baseStats.maxHp * mod.hpMult);
      fighter.hp = fighter.baseStats.maxHp;
    }
    if (mod.defMult && mod.defMult > 0) {
      fighter.baseStats.def = Math.round(fighter.baseStats.def * mod.defMult);
    }
    if (mod.atkMult && mod.atkMult > 0) {
      fighter.baseStats.atk = Math.round(fighter.baseStats.atk * mod.atkMult);
    }
    if (mod.blockBonus) {
      fighter.baseStats.block += mod.blockBonus;
    }
  }

  if (challengeMods?.length) {
    if (challengeMods.includes('iron_bastion')) {
      fighter.baseStats.maxHp = Math.round(fighter.baseStats.maxHp * 1.25);
      fighter.hp = fighter.baseStats.maxHp;
      fighter.baseStats.def = Math.round(fighter.baseStats.def * 1.15);
    }
    if (challengeMods.includes('overcharged_foe')) {
      fighter.baseStats.atk = Math.round(fighter.baseStats.atk * 1.1);
      fighter.gauge = Math.max(fighter.gauge || 0, 50);
    }
    if (challengeMods.includes('blitz_trial')) {
      fighter.baseStats.spd = Math.round(fighter.baseStats.spd * 1.15);
    }
  }
}

export const DUNGEON_ADMIN_CONFIG_STORAGE_KEY = 'animalia_dungeon_admin_config_v1';

export interface DungeonGlobalAdminConfig {
  enemyHpPct: number;
  enemyAtkPct: number;
  enemyDefPct: number;
  enemyLevelOffset: number;
  rewardDropMultPct: number;
  openAllDaysEvent: boolean;
}

export interface DungeonPerDungeonOverride {
  dailyLimit?: number;
  disabled?: boolean;
  disabledReason?: string;
  enemyStatPct?: number;
  rewardMultPct?: number;
}

export interface DungeonFloorOverride {
  name?: string;
  tierLabel?: string;
  battleMode?: '1v1' | '2v2' | '3v3';
  recommendedLevel?: number;
  requiredStageId?: string;
  requiredStageLabel?: string;
  ruleTag?: string;
  enemies?: StageEnemyConfig[];
  rewards?: DungeonFloorDefinition['rewards'];
}

export interface DungeonAdminConfig {
  global: DungeonGlobalAdminConfig;
  dungeonOverrides: Partial<Record<DungeonId, DungeonPerDungeonOverride>>;
  floorOverrides: Record<string, DungeonFloorOverride>;
  customFloors: DungeonFloorDefinition[];
}

export const DEFAULT_DUNGEON_ADMIN_CONFIG: DungeonAdminConfig = {
  global: {
    enemyHpPct: 100,
    enemyAtkPct: 100,
    enemyDefPct: 100,
    enemyLevelOffset: 0,
    rewardDropMultPct: 100,
    openAllDaysEvent: false,
  },
  dungeonOverrides: {},
  floorOverrides: {},
  customFloors: [],
};

let cachedDungeonAdminConfig: DungeonAdminConfig | null = null;

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function sanitizeDungeonAdminConfig(raw: Partial<DungeonAdminConfig> | null | undefined): DungeonAdminConfig {
  const g = raw?.global;
  const global: DungeonGlobalAdminConfig = {
    enemyHpPct: Math.round(clampNum(g?.enemyHpPct, 40, 350, 100)),
    enemyAtkPct: Math.round(clampNum(g?.enemyAtkPct, 40, 350, 100)),
    enemyDefPct: Math.round(clampNum(g?.enemyDefPct, 40, 350, 100)),
    enemyLevelOffset: Math.round(clampNum(g?.enemyLevelOffset, -20, 40, 0)),
    rewardDropMultPct: Math.round(clampNum(g?.rewardDropMultPct, 50, 500, 100)),
    openAllDaysEvent: Boolean(g?.openAllDaysEvent),
  };

  const dungeonOverrides: Partial<Record<DungeonId, DungeonPerDungeonOverride>> = {};
  if (raw?.dungeonOverrides && typeof raw.dungeonOverrides === 'object') {
    for (const [dId, ov] of Object.entries(raw.dungeonOverrides)) {
      if (!ov || typeof ov !== 'object') continue;
      if (!(dId in DUNGEONS)) continue;
      const clean: DungeonPerDungeonOverride = {};
      if (ov.dailyLimit !== undefined) clean.dailyLimit = Math.round(clampNum(ov.dailyLimit, 1, 20, 2));
      if (ov.disabled !== undefined) clean.disabled = Boolean(ov.disabled);
      if (typeof ov.disabledReason === 'string' && ov.disabledReason.trim()) {
        clean.disabledReason = ov.disabledReason.trim().slice(0, 120);
      }
      if (ov.enemyStatPct !== undefined) clean.enemyStatPct = Math.round(clampNum(ov.enemyStatPct, 40, 350, 100));
      if (ov.rewardMultPct !== undefined) clean.rewardMultPct = Math.round(clampNum(ov.rewardMultPct, 50, 500, 100));
      dungeonOverrides[dId as DungeonId] = clean;
    }
  }

  const floorOverrides: Record<string, DungeonFloorOverride> = {};
  if (raw?.floorOverrides && typeof raw.floorOverrides === 'object') {
    for (const [fId, ov] of Object.entries(raw.floorOverrides)) {
      if (!fId || !ov || typeof ov !== 'object') continue;
      floorOverrides[fId] = JSON.parse(JSON.stringify(ov));
    }
  }

  const customFloors: DungeonFloorDefinition[] = [];
  if (Array.isArray(raw?.customFloors)) {
    for (const cf of raw.customFloors) {
      if (!cf || typeof cf !== 'object' || !cf.id || !(cf.dungeonId in DUNGEONS)) continue;
      const mode = cf.battleMode === '3v3' ? '3v3' : cf.battleMode === '2v2' ? '2v2' : '1v1';
      customFloors.push({
        ...JSON.parse(JSON.stringify(cf)),
        battleMode: mode,
        tier: Math.max(1, Math.round(Number(cf.tier) || 6)),
        recommendedLevel: Math.max(1, Math.round(Number(cf.recommendedLevel) || 35)),
      });
    }
  }

  return { global, dungeonOverrides, floorOverrides, customFloors };
}

export function getDungeonAdminConfig(): DungeonAdminConfig {
  if (cachedDungeonAdminConfig) {
    return JSON.parse(JSON.stringify(cachedDungeonAdminConfig));
  }
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(DUNGEON_ADMIN_CONFIG_STORAGE_KEY) : null;
    if (raw) {
      cachedDungeonAdminConfig = sanitizeDungeonAdminConfig(JSON.parse(raw));
      return JSON.parse(JSON.stringify(cachedDungeonAdminConfig));
    }
  } catch {
    // ignore storage errors
  }
  cachedDungeonAdminConfig = sanitizeDungeonAdminConfig(DEFAULT_DUNGEON_ADMIN_CONFIG);
  return JSON.parse(JSON.stringify(cachedDungeonAdminConfig));
}

export function saveDungeonAdminConfig(cfg: Partial<DungeonAdminConfig>): DungeonAdminConfig {
  const sanitized = sanitizeDungeonAdminConfig(cfg);
  cachedDungeonAdminConfig = sanitized;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(DUNGEON_ADMIN_CONFIG_STORAGE_KEY, JSON.stringify(sanitized));
    }
  } catch {
    // ignore storage errors
  }
  return getDungeonAdminConfig();
}

export function resetDungeonAdminConfig(): DungeonAdminConfig {
  cachedDungeonAdminConfig = sanitizeDungeonAdminConfig(DEFAULT_DUNGEON_ADMIN_CONFIG);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(DUNGEON_ADMIN_CONFIG_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return getDungeonAdminConfig();
}

export function getEffectiveDungeonRewardMultiplier(dungeonId: DungeonId): number {
  const cfg = getDungeonAdminConfig();
  const gMult = (cfg.global.rewardDropMultPct || 100) / 100;
  const dMult = (cfg.dungeonOverrides[dungeonId]?.rewardMultPct ?? 100) / 100;
  return Math.max(0.5, gMult * dMult);
}

export function getBaseDungeonDefinition(dungeonId: DungeonId): DungeonDefinition {
  return DUNGEONS[dungeonId];
}

export class DungeonManager {
  /** คืนค่าสตริงวันที่ท้องถิ่นรูปแบบ YYYY-MM-DD สำหรับเช็กรีเซ็ตรายวัน */
  public getTodayDateKey(now: Date = new Date()): string {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /** ตรวจสอบและรีเซ็ตโควต้ารายวันหากขึ้นวันใหม่แล้ว */
  public ensureDailyReset(now: Date = new Date()): DungeonProgressData {
    const save = saveManager.getData();
    const todayKey = this.getTodayDateKey(now);
    if (!save.dungeonProgress) {
      save.dungeonProgress = {
        lastResetDate: todayKey,
        dailyClearsUsed: {},
        clearedFloors: {},
        unlockedLoreIds: [],
        bonusRiftAvailable: null,
      };
      saveManager.save();
      return save.dungeonProgress;
    }

    if (save.dungeonProgress.lastResetDate !== todayKey) {
      save.dungeonProgress.lastResetDate = todayKey;
      save.dungeonProgress.dailyClearsUsed = {};
      if (
        save.dungeonProgress.bonusRiftAvailable &&
        save.dungeonProgress.bonusRiftAvailable.expiresDate !== todayKey
      ) {
        save.dungeonProgress.bonusRiftAvailable = null;
      }
      saveManager.save();
    }
    return save.dungeonProgress;
  }

  private buildEffectiveDungeon(base: DungeonDefinition): DungeonDefinition {
    const cfg = getDungeonAdminConfig();
    const dOv = cfg.dungeonOverrides[base.id];
    const mergedBaseFloors = base.floors.map(f => {
      const fOv = cfg.floorOverrides[f.id];
      if (!fOv) return f;
      return {
        ...f,
        name: fOv.name ?? f.name,
        tierLabel: fOv.tierLabel ?? f.tierLabel,
        battleMode: fOv.battleMode ?? f.battleMode,
        recommendedLevel: fOv.recommendedLevel ?? f.recommendedLevel,
        requiredStageId: fOv.requiredStageId !== undefined ? fOv.requiredStageId : f.requiredStageId,
        requiredStageLabel: fOv.requiredStageLabel !== undefined ? fOv.requiredStageLabel : f.requiredStageLabel,
        ruleTag: fOv.ruleTag !== undefined ? fOv.ruleTag : f.ruleTag,
        enemies: fOv.enemies && fOv.enemies.length > 0 ? fOv.enemies : f.enemies,
        rewards: fOv.rewards ? { ...f.rewards, ...fOv.rewards } : f.rewards,
      };
    });
    const extraFloors = cfg.customFloors
      .filter(cf => cf.dungeonId === base.id)
      .sort((a, b) => a.tier - b.tier);

    return {
      ...base,
      dailyLimit: dOv?.dailyLimit ?? base.dailyLimit,
      floors: [...mergedBaseFloors, ...extraFloors],
    };
  }

  public getAllDungeons(): DungeonDefinition[] {
    return DUNGEON_LIST.map(d => this.buildEffectiveDungeon(d));
  }

  public getDungeon(dungeonId: DungeonId): DungeonDefinition {
    return this.buildEffectiveDungeon(DUNGEONS[dungeonId]);
  }

  public getFloor(dungeonId: DungeonId, floorId: string): DungeonFloorDefinition | undefined {
    return this.getDungeon(dungeonId)?.floors.find(f => f.id === floorId);
  }

  public isDungeonDisabled(dungeonId: DungeonId): { disabled: boolean; reason?: string } {
    const ov = getDungeonAdminConfig().dungeonOverrides[dungeonId];
    if (ov?.disabled) {
      return {
        disabled: true,
        reason: ov.disabledReason || 'ดันเจี้ยนนี้ปิดปรับปรุงชั่วคราวโดยผู้ดูแลระบบ',
      };
    }
    return { disabled: false };
  }

  /** ตารางธาตุที่เปิดให้ลงวันนี้สำหรับวิหารศิลาธาตุ */
  public getActiveElementalRotation(now: Date = new Date()): ElementalDaySchedule {
    if (getDungeonAdminConfig().global.openAllDaysEvent) {
      return {
        dayOfWeek: now.getDay(),
        dayNameTh: 'อีเวนต์เปิดทุกธาตุ',
        label: '🎉 อีเวนต์เปิดทุกธาตุ (All Elements Open)',
        elements: [...ALL_DUNGEON_ELEMENTS],
        isAllOpen: true,
      };
    }
    const dow = now.getDay();
    return ELEMENTAL_DAILY_SCHEDULE[dow] || ELEMENTAL_DAILY_SCHEDULE[0];
  }

  /** ตารางบอสประจำวันสำหรับแท่นศิลาบอสวิญญาณ */
  public getActiveSpiritBoss(now: Date = new Date()): SpiritBossDaySchedule {
    const dow = now.getDay();
    return SPIRIT_BOSS_DAILY_SCHEDULE[dow] || SPIRIT_BOSS_DAILY_SCHEDULE[0];
  }

  /** ตรวจสอบสถานะการเปิดประตูมิติของดันเจี้ยนล่าไข่ (เปิด อังคาร / พฤหัสบดี / อาทิตย์ หรือทุกวันเมื่อเปิดอีเวนต์) */
  public getEggNestSchedule(now: Date = new Date()): {
    isOpenToday: boolean;
    todaySchedule: EggHuntDaySchedule | null;
    nextOpenSchedule: EggHuntDaySchedule;
    daysUntilNextOpen: number;
    allSchedules: EggHuntDaySchedule[];
  } {
    const dow = now.getDay();
    const openAllEvent = getDungeonAdminConfig().global.openAllDaysEvent;
    let todaySchedule = EGG_HUNT_WEEKLY_SCHEDULE[dow] || null;
    if (!todaySchedule && openAllEvent) {
      // ช่วงอีเวนต์เปิดทุกวัน: หมุนเวียน 3 โหมดตามวัน
      const modeKeys = [2, 4, 0];
      todaySchedule = EGG_HUNT_WEEKLY_SCHEDULE[modeKeys[dow % modeKeys.length]];
    }
    const allSchedules: EggHuntDaySchedule[] = [
      EGG_HUNT_WEEKLY_SCHEDULE[2],
      EGG_HUNT_WEEKLY_SCHEDULE[4],
      EGG_HUNT_WEEKLY_SCHEDULE[0],
    ];
    let nextOpenSchedule = allSchedules[0];
    let daysUntilNextOpen = 0;
    if (!todaySchedule) {
      for (let offset = 1; offset <= 7; offset++) {
        const nextDow = (dow + offset) % 7;
        if (EGG_HUNT_WEEKLY_SCHEDULE[nextDow]) {
          nextOpenSchedule = EGG_HUNT_WEEKLY_SCHEDULE[nextDow];
          daysUntilNextOpen = offset;
          break;
        }
      }
    } else {
      nextOpenSchedule = todaySchedule;
    }
    return {
      isOpenToday: Boolean(todaySchedule),
      todaySchedule,
      nextOpenSchedule,
      daysUntilNextOpen,
      allSchedules,
    };
  }

  /** ประเมินความคืบหน้าเกจชิงไข่ (โหมด 1: ไล่ล่าจอมโจรขโมยไข่ 6 เทิร์น) */
  public evaluateEggThiefProgress(session: BattleSession | TeamBattleSession): EggHeistSummary {
    const is2v2 = session instanceof TeamBattleSession;
    const enemies = is2v2 ? session.squadB.fighters : session.teamB.fighters;
    const totalMaxHp = enemies.reduce((sum, f) => sum + Math.max(1, f.baseStats.maxHp), 0);
    const totalCurHp = enemies.reduce((sum, f) => sum + Math.max(0, f.hp), 0);
    const damagePct = totalMaxHp > 0 ? Math.min(100, Math.max(0, Math.round(((totalMaxHp - totalCurHp) / totalMaxHp) * 100))) : 0;
    const allDefeated = enemies.every(f => f.hp <= 0) || session.winner === 'A';
    const rounds = is2v2 ? session.round : session.turn;
    const escaped = !allDefeated && rounds >= EGG_THIEF_MAX_TURNS;

    let lootTier: 0 | 1 | 2 | 3 = 0;
    if (allDefeated || damagePct >= 100) lootTier = 3;
    else if (damagePct >= 70) lootTier = 2;
    else if (damagePct >= 35) lootTier = 1;

    return {
      damagePct: allDefeated ? 100 : damagePct,
      lootTier,
      escaped,
      maxTurns: EGG_THIEF_MAX_TURNS,
    };
  }

  /** คำนวณการลดลงของความสมบูรณ์รังไข่ในแต่ละเทิร์น (โหมด 2: พิทักษ์รังไข่ศักดิ์สิทธิ์) */
  public stepProtectEggIntegrity(
    session: BattleSession | TeamBattleSession,
    prevIntegrity: number
  ): number {
    const is2v2 = session instanceof TeamBattleSession;
    const allies = is2v2 ? session.squadA.fighters : session.teamA.fighters;
    const enemies = is2v2 ? session.squadB.fighters : session.teamB.fighters;

    const aliveEnemies = enemies.filter(f => f.hp > 0);
    if (aliveEnemies.length === 0) return Math.max(0, Math.round(prevIntegrity));

    const aliveAllies = allies.filter(f => f.hp > 0);
    if (aliveAllies.length === 0) return 0;

    // นับศัตรูที่เคลื่อนไหวได้ (ไม่ติด CC: stun / freeze / sleep)
    const activeEnemies = aliveEnemies.filter(f => {
      const effects = f.effects || [];
      return !effects.some(st => st.type === 'stun' || st.type === 'freeze' || st.type === 'sleep');
    });

    if (activeEnemies.length === 0) {
      return Math.max(0, Math.round(prevIntegrity));
    }

    // ตัวลดทอนจากแนวป้องกันของฝั่งผู้เล่น (เกราะ Shield + ความสมบูรณ์ HP ทีม)
    const hasShield = aliveAllies.some(f => (f.shield || 0) > 0);
    const avgHpRatio =
      aliveAllies.reduce((sum, f) => sum + Math.max(0, f.hp) / Math.max(1, f.baseStats.maxHp), 0) /
      aliveAllies.length;

    let reduction = 0;
    if (hasShield) reduction += 0.35;
    if (avgHpRatio >= 0.75) reduction += 0.25;
    else if (avgHpRatio >= 0.5) reduction += 0.12;
    reduction = Math.min(0.65, reduction);

    const rawDecay = activeEnemies.length * 10; // 10% ต่อศัตรูที่โจมตีได้ 1 ตัว/เทิร์น
    const actualDecay = Math.max(2, Math.round(rawDecay * (1 - reduction)));
    return Math.max(0, Math.round(prevIntegrity - actualDecay));
  }

  /** ประเมินผลความสมบูรณ์ของรังไข่ศักดิ์สิทธิ์ (โหมด 2: protect_egg) */
  public evaluateProtectEggProgress(
    session: BattleSession | TeamBattleSession,
    currentIntegrity: number
  ): ProtectEggSummary {
    const is2v2 = session instanceof TeamBattleSession;
    const rounds = is2v2 ? session.round : session.turn;
    const alliesAlive = (is2v2 ? session.squadA.fighters : session.teamA.fighters).some(f => f.hp > 0);
    const integrityPct = alliesAlive ? Math.max(0, Math.min(100, Math.round(currentIntegrity))) : 0;
    const shattered = integrityPct <= 0 || session.winner === 'B';

    let lootTier: 0 | 1 | 2 | 3 = 0;
    if (!shattered) {
      if (integrityPct >= 80) lootTier = 3;
      else if (integrityPct >= 40) lootTier = 2;
      else if (integrityPct >= 1) lootTier = 1;
    }

    return {
      integrityPct: shattered ? 0 : integrityPct,
      lootTier,
      survivedTurns: rounds,
      maxTurns: PROTECT_EGG_MAX_TURNS,
      shattered,
    };
  }

  /** บันทึก HP/SP คงเหลือของฝั่งผู้เล่นเพื่อส่งต่อเข้าห้องถัดไปในโหมดบุกรังลับ 3 ห้อง */
  public captureAllyVitals(session: BattleSession | TeamBattleSession): ExpeditionCarryOverVitals {
    const is2v2 = session instanceof TeamBattleSession;
    const allies = is2v2 ? session.squadA.fighters : session.teamA.fighters;
    const vitals: ExpeditionCarryOverVitals = {};
    for (const f of allies) {
      vitals[f.id] = {
        hp: Math.max(0, Math.round(f.hp)),
        maxHp: f.baseStats.maxHp,
        sp: Math.max(0, Math.round(f.sp)),
        maxSp: f.baseStats.maxSp,
      };
    }
    return vitals;
  }

  /** สรุปและแจกรางวัลเมื่อผู้เล่นเลือก “เก็บไข่กลับบ้านปลอดภัย” หลังชนะห้องที่ 1 หรือ 2 */
  public finalizeExpeditionExtract(
    dungeonId: DungeonId,
    floorId: string,
    waveCleared: 1 | 2 | 3,
    options: DungeonBattleOptions = {}
  ): DungeonBattleResult {
    const now = options.now || new Date();
    const floor = this.getFloor(dungeonId, floorId);
    if (!floor) throw new Error(`ไม่พบชั้นดันเจี้ยน ${floorId}`);
    const prog = this.ensureDailyReset(now);
    this.consumeDungeonRunQuota(dungeonId, now);

    const challengeBonusPct = this.computeChallengeBonusPct(options.challengeModifiers);
    const dropMult = 1 + challengeBonusPct / 100;
    const rewardsGained = this.grantEggBracketRewards(floor, waveCleared, dropMult);

    const prev = prog.clearedFloors[floorId];
    prog.clearedFloors[floorId] = {
      floorId,
      stars: Math.max(prev?.stars || 0, waveCleared),
      bestRounds: prev ? prev.bestRounds : 1,
      clearedAt: now.getTime(),
      clearCount: (prev?.clearCount || 0) + 1,
    };
    saveManager.save();
    questManager.recordDungeonClear({
      dungeonId,
      floorTier: floor.tier,
      isSweep: false,
      now,
    });

    return {
      dungeonId,
      floorId,
      isVictory: true,
      challengeBonusPct,
      expeditionSummary: {
        waveCleared,
        maxWaves: NEST_EXPEDITION_MAX_WAVES,
        extracted: waveCleared < NEST_EXPEDITION_MAX_WAVES,
        busted: false,
        lootTier: waveCleared,
      },
      stars: waveCleared,
      starConditions: { win: true, underTurns: waveCleared >= 2, noKnockout: waveCleared >= 3 },
      rounds: waveCleared,
      quotaConsumed: true,
      remainingRunsAfter: this.getDungeonRemainingRuns(dungeonId, now),
      rewardsGained,
      floor,
    };
  }

  private grantEggBracketRewards(
    floor: DungeonFloorDefinition,
    lootTier: 1 | 2 | 3,
    dropMult: number
  ): DungeonRewardsGained {
    const rewardsGained: DungeonRewardsGained = { gold: 0, enhanceStones: 0, arcaneDust: 0 };
    const tiers = floor.rewards.eggNestTiers;
    if (!tiers) return rewardsGained;
    const bracket = lootTier === 3 ? tiers.tier3 : lootTier === 2 ? tiers.tier2 : tiers.tier1;

    const gold = Math.round(randInt(floor.rewards.gold.min, floor.rewards.gold.max) * dropMult);
    if (gold > 0) saveManager.addGold(gold);
    rewardsGained.gold = gold;

    const warmth = Math.max(1, Math.round(bracket.warmth * dropMult));
    saveManager.addWarmth(warmth);
    rewardsGained.warmth = warmth;

    const eggs: { normal?: number; gold?: number; mythic?: number } = {};
    if (bracket.normalEggs && bracket.normalEggs > 0) {
      saveManager.addEggs('normal', bracket.normalEggs);
      eggs.normal = bracket.normalEggs;
    }
    if (bracket.goldEggs && bracket.goldEggs > 0) {
      saveManager.addEggs('gold', bracket.goldEggs);
      eggs.gold = bracket.goldEggs;
    }
    if (bracket.mythicEggChance && Math.random() < Math.min(1, bracket.mythicEggChance * dropMult)) {
      saveManager.addEggs('mythic', 1);
      eggs.mythic = 1;
    }
    rewardsGained.eggs = eggs;
    return rewardsGained;
  }

  /** ตรวจสอบว่าปลดล็อกชั้นความยากนี้แล้วหรือยัง (อิงความคืบหน้าด่านหลัก) */
  public isFloorUnlocked(floor: DungeonFloorDefinition): boolean {
    if (!floor.requiredStageId) return true;
    return saveManager.isStageCleared(floor.requiredStageId);
  }

  /** ตรวจสอบว่าโหมดดันเจี้ยนปลดล็อกแล้วหรือยัง (ผ่านด่าน 1-5) */
  public isDungeonModeUnlocked(): boolean {
    return saveManager.isStageCleared('stage_1_5');
  }

  /** จำนวนรอบที่ใช้ไปแล้วในวันนี้ของดันเจี้ยนนั้น */
  public getDungeonRunsUsed(dungeonId: DungeonId, now: Date = new Date()): number {
    const prog = this.ensureDailyReset(now);
    return prog.dailyClearsUsed[dungeonId] || 0;
  }

  /** หักโควต้าดันเจี้ยน 1 รอบ (ใช้โควต้ารายวันก่อน ถ้าหมดจะหักจากตั๋วดันเจี้ยนในคลัง) */
  private consumeDungeonRunQuota(dungeonId: DungeonId, now: Date = new Date()): void {
    const def = this.getDungeon(dungeonId);
    const prog = this.ensureDailyReset(now);
    const used = prog.dailyClearsUsed[dungeonId] || 0;
    if (used < def.dailyLimit) {
      prog.dailyClearsUsed[dungeonId] = used + 1;
      return;
    }
    const save = saveManager.getData();
    if ((save.inventory.dungeonTickets || 0) > 0) {
      save.inventory.dungeonTickets = Math.max(0, (save.inventory.dungeonTickets || 0) - 1);
      return;
    }
    prog.dailyClearsUsed[dungeonId] = used + 1;
  }

  /** จำนวนรอบคงเหลือวันนี้ของดันเจี้ยนนั้น (รวมตั๋วดันเจี้ยนในคลัง) */
  public getDungeonRemainingRuns(dungeonId: DungeonId, now: Date = new Date()): number {
    const def = this.getDungeon(dungeonId);
    const used = this.getDungeonRunsUsed(dungeonId, now);
    const tickets = saveManager.getData().inventory.dungeonTickets || 0;
    return Math.max(0, def.dailyLimit - used) + tickets;
  }

  /** จำนวนรอบคงเหลือรวมทุกดันเจี้ยนที่เปิดในวันนี้ (ใช้แสดง Badge ที่เมนู) */
  public getTotalRemainingRuns(now: Date = new Date()): number {
    if (!this.isDungeonModeUnlocked()) return 0;
    const baseDaily = this.getAllDungeons().reduce((sum, d) => {
      if (this.isDungeonDisabled(d.id).disabled) return sum;
      if (d.id === 'egg_nest') {
        const sched = this.getEggNestSchedule(now);
        if (!sched.isOpenToday || !sched.todaySchedule?.implemented) return sum;
      }
      const used = this.getDungeonRunsUsed(d.id, now);
      return sum + Math.max(0, d.dailyLimit - used);
    }, 0);
    return baseDaily + (saveManager.getData().inventory.dungeonTickets || 0);
  }

  /** ตรวจสอบว่าสามารถกด Sweep กวาดล้างด่วนชั้นนี้ได้หรือไม่ (ต้องผ่าน 3 ดาวแล้ว + มีโควต้า) */
  public canSweepFloor(
    dungeonId: DungeonId,
    floorId: string,
    now: Date = new Date()
  ): { canSweep: boolean; reason?: string } {
    const enterCheck = this.canEnterDungeon(dungeonId, floorId, now);
    if (!enterCheck.canEnter) {
      return { canSweep: false, reason: enterCheck.reason };
    }
    const prog = this.ensureDailyReset(now);
    const rec = prog.clearedFloors[floorId];
    if (!rec || rec.stars < 3) {
      return { canSweep: false, reason: 'ต้องพิชิตชั้นนี้ให้ครบ 3 ดาวก่อนจึงจะปลดล็อกกวาดล้างด่วนได้' };
    }
    return { canSweep: true };
  }

  /** ดึงสถานะรอยแยกทองคำโบนัส (Secret Bonus Rift) ของวันนี้ */
  public getBonusRiftState(now: Date = new Date()): { dungeonId: DungeonId; expiresDate: string } | null {
    const prog = this.ensureDailyReset(now);
    const today = this.getTodayDateKey(now);
    if (prog.bonusRiftAvailable && prog.bonusRiftAvailable.expiresDate === today) {
      return {
        dungeonId: prog.bonusRiftAvailable.dungeonId as DungeonId,
        expiresDate: prog.bonusRiftAvailable.expiresDate,
      };
    }
    return null;
  }

  /** คำนวณเปอร์เซ็นต์โบนัสดรอปจากตราความท้าทาย (Challenge Modifiers) */
  public computeChallengeBonusPct(
    challengeMods?: DungeonChallengeModifierId[],
    rounds?: number
  ): number {
    if (!challengeMods?.length) return 0;
    let total = 0;
    for (const id of challengeMods) {
      const def = DUNGEON_CHALLENGE_MODIFIERS.find(m => m.id === id);
      if (!def) continue;
      if (id === 'blitz_trial' && typeof rounds === 'number' && rounds > 8) {
        continue; // เกิน 8 เทิร์นไม่ได้โบนัสของ blitz_trial
      }
      total += def.dropBonusPct;
    }
    return total;
  }

  /** กวาดล้างด่วน (Sweep) สำหรับชั้นที่ผ่าน 3 ดาวแล้ว */
  public sweepDungeonFloor(
    dungeonId: DungeonId,
    floorId: string,
    options: DungeonBattleOptions = {}
  ): DungeonBattleResult {
    const now = options.now || new Date();
    const check = this.canSweepFloor(dungeonId, floorId, now);
    if (!check.canSweep) {
      throw new Error(check.reason || 'ไม่สามารถกวาดล้างด่วนได้');
    }
    const floor = this.getFloor(dungeonId, floorId)!;
    const prog = this.ensureDailyReset(now);
    this.consumeDungeonRunQuota(dungeonId, now);

    const rewardsGained = this.grantFloorRewards(dungeonId, floor, options, 1.0, now);
    const prev = prog.clearedFloors[floorId];
    if (prev) {
      prev.clearCount = (prev.clearCount || 0) + 1;
      prev.clearedAt = now.getTime();
    }
    saveManager.save();
    questManager.recordDungeonClear({
      dungeonId,
      floorTier: floor.tier,
      isSweep: true,
      now,
    });

    return {
      dungeonId,
      floorId,
      isVictory: true,
      isSweep: true,
      stars: 3,
      starConditions: { win: true, underTurns: true, noKnockout: true },
      rounds: prev?.bestRounds || 1,
      quotaConsumed: true,
      remainingRunsAfter: this.getDungeonRemainingRuns(dungeonId, now),
      rewardsGained,
      floor,
    };
  }

  /** ตรวจสอบเงื่อนไขก่อนเข้าดันเจี้ยน */
  public canEnterDungeon(
    dungeonId: DungeonId,
    floorId: string,
    now: Date = new Date(),
    isBonusRift = false
  ): { canEnter: boolean; reason?: string } {
    const disabledCheck = this.isDungeonDisabled(dungeonId);
    if (disabledCheck.disabled) {
      return { canEnter: false, reason: disabledCheck.reason };
    }
    const floor = this.getFloor(dungeonId, floorId);
    if (!floor) {
      return { canEnter: false, reason: 'ไม่พบข้อมูลชั้นดันเจี้ยนที่เลือก' };
    }
    if (isBonusRift) {
      const activeRift = this.getBonusRiftState(now);
      if (!activeRift) {
        return { canEnter: false, reason: 'ไม่มีรอยแยกทองคำเปิดอยู่ในขณะนี้' };
      }
      return { canEnter: true };
    }
    if (dungeonId === 'egg_nest' && !isBonusRift) {
      const sched = this.getEggNestSchedule(now);
      if (!sched.isOpenToday || !sched.todaySchedule) {
        return {
          canEnter: false,
          reason: `ประตูมิติรังลับปิดอยู่ • เปิดอีกครั้งวัน${sched.nextOpenSchedule.dayNameTh} (${sched.nextOpenSchedule.modeName})`,
        };
      }
      if (!sched.todaySchedule.implemented) {
        return {
          canEnter: false,
          reason: `โหมด “${sched.todaySchedule.modeName}” กำลังเปิดประตูมิติในเฟสถัดไป (เปิดเล่นโหมดไล่ล่าจอมโจรทุกวันอังคาร)`,
        };
      }
    }
    if (!this.isFloorUnlocked(floor)) {
      return {
        canEnter: false,
        reason: `ต้องผ่านบทหลัก ${floor.requiredStageLabel} ก่อนเพื่อปลดล็อก ${floor.tierLabel}`,
      };
    }
    const remaining = this.getDungeonRemainingRuns(dungeonId, now);
    if (remaining <= 0) {
      return {
        canEnter: false,
        reason: 'ใช้โควต้าประจำวันของดันเจี้ยนนี้ครบแล้ว (รีเซ็ต 00:00 น.)',
      };
    }
    return { canEnter: true };
  }

  /** สร้างรายการศัตรูจริงสำหรับชั้นนั้น (ปรับบอสประจำวัน + ตัวคูณความยาก Admin) */
  public resolveFloorEnemies(
    dungeonId: DungeonId,
    floor: DungeonFloorDefinition,
    now: Date = new Date()
  ): StageEnemyConfig[] {
    const cfg = getDungeonAdminConfig();
    const dMult = (cfg.dungeonOverrides[dungeonId]?.enemyStatPct ?? 100) / 100;
    const hpScale = ((cfg.global.enemyHpPct || 100) / 100) * dMult;
    const atkScale = ((cfg.global.enemyAtkPct || 100) / 100) * dMult;
    const defScale = ((cfg.global.enemyDefPct || 100) / 100) * dMult;
    const lvOffset = cfg.global.enemyLevelOffset || 0;

    const baseList =
      dungeonId !== 'spirit_shrine'
        ? floor.enemies
        : (() => {
            const bossSchedule = this.getActiveSpiritBoss(now);
            return floor.enemies.map((e, idx) =>
              idx === 0
                ? {
                    ...e,
                    heroId: bossSchedule.bossHeroId,
                  }
                : e
            );
          })();

    if (hpScale === 1 && atkScale === 1 && defScale === 1 && lvOffset === 0) {
      return baseList;
    }

    return baseList.map(e => {
      const prevMod = e.statModifiers || {};
      return {
        ...e,
        level: Math.max(1, Math.min(99, Math.round((e.level || 1) + lvOffset))),
        statModifiers: {
          ...prevMod,
          hpMult: Number(((prevMod.hpMult ?? 1) * hpScale).toFixed(3)),
          atkMult: Number(((prevMod.atkMult ?? 1) * atkScale).toFixed(3)),
          defMult: Number(((prevMod.defMult ?? 1) * defScale).toFixed(3)),
        },
      };
    });
  }

  /** สร้าง Session การต่อสู้ของดันเจี้ยน (รองรับ 1v1 / 2v2 / 3v3) */
  public createDungeonBattle(
    dungeonId: DungeonId,
    floorId: string,
    options: DungeonBattleOptions = {}
  ): {
    session: BattleSession | TeamBattleSession;
    floor: DungeonFloorDefinition;
    is2v2: boolean;
    is3v3?: boolean;
    resolvedElement?: string;
    resolvedScrollBranch?: string;
  } {
    const now = options.now || new Date();
    const check = this.canEnterDungeon(dungeonId, floorId, now, Boolean(options.isBonusRift));
    if (!check.canEnter) {
      throw new Error(check.reason || 'ไม่สามารถเข้าดันเจี้ยนได้');
    }

    const floor = this.getFloor(dungeonId, floorId)!;
    const save = saveManager.getData();
    const is3v3 = floor.battleMode === '3v3';
    const is2v2 = floor.battleMode === '2v2' || is3v3;
    const enemies = this.resolveFloorEnemies(dungeonId, floor, now);

    // ตรวจสอบตัวเลือกธาตุ / สายคัมภีร์
    let resolvedElement = options.selectedElement;
    if (dungeonId === 'elemental_sanctum') {
      const rot = this.getActiveElementalRotation(now);
      if (!resolvedElement || !rot.elements.includes(resolvedElement)) {
        resolvedElement = rot.elements[0];
      }
    }

    let resolvedScrollBranch = options.selectedScrollBranch;
    if (dungeonId === 'scroll_hall') {
      const validIds = new Set(SCROLL_HALL_BRANCHES.map(b => b.id));
      if (!resolvedScrollBranch || !validIds.has(resolvedScrollBranch)) {
        resolvedScrollBranch = 'fire';
      }
    }

    const teamBHeroIds = enemies.map(e => e.heroId);
    const teamBLevels = enemies.map(e => e.level);
    const teamBStars = enemies.map(e => e.stars);
    const customSkillsB = enemies.map(e => e.customSkills);

    for (const eId of teamBHeroIds) {
      codexManager.registerSeenHero(eId);
    }

    if (is2v2) {
      const ownedIds = Object.keys(save.ownedHeroes);
      const fallback0 = ownedIds[0] || 'rooster';
      const fallback1 = ownedIds[1] || fallback0;
      const fallback2 = ownedIds[2] || fallback1;
      const t3 = save.activeTeam3v3;
      const teamAHeroIds =
        options.playerHeroIds ||
        (is3v3
          ? [
              t3?.slot0?.heroId || save.activeTeam2v2.slot0.heroId || fallback0,
              t3?.slot1?.heroId || save.activeTeam2v2.slot1.heroId || fallback1,
              t3?.slot2?.heroId || fallback2,
            ]
          : [
              save.activeTeam2v2.slot0.heroId || fallback0,
              save.activeTeam2v2.slot1.heroId || fallback1,
            ]);
      const teamAPositions: GridCoord[] =
        options.playerPositions ||
        (is3v3
          ? [
              { row: t3?.slot0?.row || 'front', col: t3?.slot0?.col ?? 0 },
              { row: t3?.slot1?.row || 'mid', col: t3?.slot1?.col ?? 1 },
              { row: t3?.slot2?.row || 'back', col: t3?.slot2?.col ?? 2 },
            ]
          : [
              { row: save.activeTeam2v2.slot0.row, col: save.activeTeam2v2.slot0.col },
              { row: save.activeTeam2v2.slot1.row, col: save.activeTeam2v2.slot1.col },
            ]);
      const teamALevels = teamAHeroIds.map(id => save.ownedHeroes[id]?.level || 1);
      const teamAStars = teamAHeroIds.map(id => save.ownedHeroes[id]?.stars || 1);
      const customSkillsA = options.customSkills || teamAHeroIds.map(id => save.ownedHeroes[id]?.customSkills || []);
      const accessoryStatsA = teamAHeroIds.map(id => computeHeroEquippedAccessoryStats(id, save));
      const teamBPositions: GridCoord[] = enemies.map(e => ({ row: e.row, col: e.col }));

      const session = new TeamBattleSession(teamAHeroIds, teamBHeroIds, {
        teamAPositions,
        teamBPositions,
        customSkillsA,
        customSkillsB,
        teamALevels,
        teamAStars,
        teamBLevels,
        teamBStars,
        skillLevelsA: save.skillLevels,
        accessoryStatsA,
        teamANatures: teamAHeroIds.map(id => saveManager.getHeroNature(id)),
        teamANatureLevels: teamAHeroIds.map(id => saveManager.getHeroNatureLevel(id)),
        teamAAbilityLevels: teamAHeroIds.map(id => saveManager.getHeroAbilityLevel(id)),
        teamARebirths: teamAHeroIds.map(id => saveManager.getHeroRebirthCount(id)),
        playerProfileCombatBonuses: playerProfileManager.getCombinedBonuses(),
        teamAHeldItems: saveManager.resolveTeamHeldItemsForBattle(teamAHeroIds),
        teamAWandState: wandManager.createBattleWandState(),
        teamBNatures: enemies.map((en, idx) =>
          resolveEnemyNatureId({
            heroId: en.heroId,
            mode: 'dungeon',
            isBoss: idx === 0 && (dungeonId === 'spirit_shrine' || floor.tier >= 4),
            floorOrTier: floor.tier,
            daySeed: now.toISOString().slice(0, 10),
          })
        ),
        aiIqA: 3,
        aiIqB: floor.tier >= 4 ? 3 : floor.tier >= 2 ? 2 : 1,
        battleStanceA: saveManager.getBattleStance(),
        enableSmartSwapA: saveManager.isAutoSmartSwap1v1Enabled(),
        enableSkillEffects: true,
        enableAbilities: true,
        enableSameElementBonus: true,
      });

      session.squadB.fighters.forEach((f, idx) => {
        applyEnemyModifiers(f, enemies[idx]?.statModifiers, options.challengeModifiers);
        if (options.eggHuntMode === 'nest_expedition' && options.expeditionWave) {
          const waveMult = options.expeditionWave === 1 ? 0.85 : options.expeditionWave === 3 ? 1.18 : 1.0;
          f.baseStats.maxHp = Math.round(f.baseStats.maxHp * waveMult);
          f.hp = f.baseStats.maxHp;
          if (options.expeditionWave === 3) f.baseStats.atk = Math.round(f.baseStats.atk * 1.08);
        }
      });

      if (options.carryOverVitals) {
        for (const f of session.squadA.fighters) {
          const v = options.carryOverVitals[f.id];
          if (v) {
            // ฟื้นฟูเล็กน้อย 15% หากสลบในห้องก่อนหน้าเพื่อให้เข้าห้องถัดไปได้อย่างลื่นไหล
            const carriedHp = v.hp > 0 ? v.hp : Math.max(1, Math.round(f.baseStats.maxHp * 0.15));
            f.hp = Math.min(f.baseStats.maxHp, carriedHp);
            f.sp = Math.min(f.baseStats.maxSp, Math.max(0, v.sp));
          }
        }
      }

      return { session, floor, is2v2: true, is3v3, resolvedElement, resolvedScrollBranch };
    } else {
      const ownedIds = Object.keys(save.ownedHeroes);
      const rawTeamA = options.playerHeroIds || [
        save.activeTeam1v1.mainHeroId || ownedIds[0] || 'rooster',
        save.activeTeam1v1.backupHeroId || ownedIds[1] || ownedIds[0] || 'cat',
      ];
      const teamAHeroIds = rawTeamA.filter(Boolean);
      const teamALevels = teamAHeroIds.map(id => save.ownedHeroes[id]?.level || 1);
      const teamAStars = teamAHeroIds.map(id => save.ownedHeroes[id]?.stars || 1);
      const customSkillsA = options.customSkills || teamAHeroIds.map(id => save.ownedHeroes[id]?.customSkills || []);
      const accessoryStatsA = teamAHeroIds.map(id => computeHeroEquippedAccessoryStats(id, save));

      const session = new BattleSession(teamAHeroIds, teamBHeroIds, {
        customSkillsA,
        customSkillsB,
        teamALevels,
        teamAStars,
        teamBLevels,
        teamBStars,
        skillLevelsA: save.skillLevels,
        accessoryStatsA,
        teamANatures: teamAHeroIds.map(id => saveManager.getHeroNature(id)),
        teamANatureLevels: teamAHeroIds.map(id => saveManager.getHeroNatureLevel(id)),
        teamAAbilityLevels: teamAHeroIds.map(id => saveManager.getHeroAbilityLevel(id)),
        teamARebirths: teamAHeroIds.map(id => saveManager.getHeroRebirthCount(id)),
        playerProfileCombatBonuses: playerProfileManager.getCombinedBonuses(),
        teamAHeldItems: saveManager.resolveTeamHeldItemsForBattle(teamAHeroIds),
        teamAWandState: wandManager.createBattleWandState(),
        teamBNatures: enemies.map((en, idx) =>
          resolveEnemyNatureId({
            heroId: en.heroId,
            mode: 'dungeon',
            isBoss: idx === 0 && (dungeonId === 'spirit_shrine' || floor.tier >= 4),
            floorOrTier: floor.tier,
            daySeed: now.toISOString().slice(0, 10),
          })
        ),
        aiIqA: 3,
        aiIqB: floor.tier >= 4 ? 3 : floor.tier >= 2 ? 2 : 1,
        battleStanceA: saveManager.getBattleStance(),
        enableSmartSwapA: saveManager.isAutoSmartSwap1v1Enabled(),
        enableSkillEffects: true,
        enableAbilities: true,
        enableSameElementBonus: true,
      });

      session.teamB.fighters.forEach((f, idx) => {
        applyEnemyModifiers(f, enemies[idx]?.statModifiers, options.challengeModifiers);
        if (options.eggHuntMode === 'nest_expedition' && options.expeditionWave) {
          const waveMult = options.expeditionWave === 1 ? 0.85 : options.expeditionWave === 3 ? 1.18 : 1.0;
          f.baseStats.maxHp = Math.round(f.baseStats.maxHp * waveMult);
          f.hp = f.baseStats.maxHp;
          if (options.expeditionWave === 3) f.baseStats.atk = Math.round(f.baseStats.atk * 1.08);
        }
      });

      if (options.carryOverVitals) {
        for (const f of session.teamA.fighters) {
          const v = options.carryOverVitals[f.id];
          if (v) {
            const carriedHp = v.hp > 0 ? v.hp : Math.max(1, Math.round(f.baseStats.maxHp * 0.15));
            f.hp = Math.min(f.baseStats.maxHp, carriedHp);
            f.sp = Math.min(f.baseStats.maxSp, Math.max(0, v.sp));
          }
        }
      }

      return { session, floor, is2v2: false, resolvedElement, resolvedScrollBranch };
    }
  }

  /**
   * ตัดสินผลหลังจบศึกดันเจี้ยน
   * - Zero-Penalty Retry: หักรอบเฉพาะตอนชนะ (isVictory === true)
   * - แจกรางวัลทั้งหมดเข้า SaveManager และบันทึกประวัติชั้น/ดาว/Lore
   */
  public resolveDungeonBattle(
    dungeonId: DungeonId,
    floorId: string,
    session: BattleSession | TeamBattleSession,
    options: DungeonBattleOptions = {}
  ): DungeonBattleResult {
    const now = options.now || new Date();
    const floor = this.getFloor(dungeonId, floorId);
    if (!floor) throw new Error(`ไม่พบชั้นดันเจี้ยน ${floorId}`);
    if (session.consumedHeldItems && session.consumedHeldItems.length > 0) {
      saveManager.applyConsumedBattleItems(session.consumedHeldItems);
    }

    const is2v2 = session instanceof TeamBattleSession;
    const rounds = is2v2 ? session.round : session.turn;
    const resolvedEggMode =
      dungeonId === 'egg_nest' && !options.isBonusRift
        ? options.eggHuntMode || this.getEggNestSchedule(now).todaySchedule?.mode
        : undefined;
    const isEggThiefHeist = resolvedEggMode === 'thief_heist';
    const isProtectEgg = resolvedEggMode === 'protect_egg';
    const isNestExpedition = resolvedEggMode === 'nest_expedition';
    const expeditionWave = options.expeditionWave || 1;

    const eggHeistSummary = isEggThiefHeist ? this.evaluateEggThiefProgress(session) : undefined;
    const protectEggSummary = isProtectEgg
      ? this.evaluateProtectEggProgress(session, options.eggIntegrityPct ?? 100)
      : undefined;

    const isVictory = isEggThiefHeist
      ? Boolean(eggHeistSummary && eggHeistSummary.lootTier >= 1)
      : isProtectEgg
      ? Boolean(protectEggSummary && protectEggSummary.lootTier >= 1)
      : session.winner === 'A';

    let expeditionSummary: ExpeditionSummary | undefined;
    if (isNestExpedition) {
      if (isVictory) {
        expeditionSummary = {
          waveCleared: expeditionWave,
          maxWaves: NEST_EXPEDITION_MAX_WAVES,
          extracted: false,
          busted: false,
          lootTier: expeditionWave,
        };
      } else {
        expeditionSummary = {
          waveCleared: Math.max(0, expeditionWave - 1),
          maxWaves: NEST_EXPEDITION_MAX_WAVES,
          extracted: false,
          busted: expeditionWave >= 2,
          lootTier: expeditionWave >= 2 ? 1 : 0,
        };
      }
    }

    let noKnockout = false;
    if (is2v2) {
      noKnockout = isVictory && session.squadA.fighters.every(f => f.hp > 0);
    } else {
      noKnockout = isVictory && session.teamA.fighters.every(f => f.hp > 0);
    }

    const underTurns = isVictory && rounds <= (is2v2 ? 10 : 15);
    const win = isVictory;
    let stars = 0;
    if (isEggThiefHeist && eggHeistSummary) {
      stars = eggHeistSummary.lootTier;
    } else if (isProtectEgg && protectEggSummary) {
      stars = protectEggSummary.lootTier;
    } else {
      if (win) stars += 1;
      if (underTurns) stars += 1;
      if (noKnockout) stars += 1;
    }

    const prog = this.ensureDailyReset(now);
    let rewardsGained: DungeonRewardsGained = {
      gold: 0,
      enhanceStones: 0,
      arcaneDust: 0,
    };

    let quotaConsumed = false;
    let challengeBonusPct = 0;
    let bonusRiftTriggered = false;

    if (isVictory) {
      if (options.isBonusRift) {
        // โหมดรอยแยกทองคำ: ไม่หักโควต้าประจำวัน! เคลียร์สิทธิ์ Bonus Rift และแจกหีบสมบัติรวม
        prog.bonusRiftAvailable = null;
        rewardsGained = this.grantBonusRiftTreasure();
      } else if ((isEggThiefHeist || isProtectEgg) && floor.rewards.eggNestTiers) {
        // ดันเจี้ยนล่าไข่ (โหมด 1 ไล่ล่า 6 เทิร์น หรือ โหมด 2 พิทักษ์รังไข่) — แจกไข่ตามขั้น (1/2/3)
        const lootTier = isEggThiefHeist
          ? eggHeistSummary?.lootTier || 1
          : protectEggSummary?.lootTier || 1;
        this.consumeDungeonRunQuota(dungeonId, now);
        quotaConsumed = true;
        challengeBonusPct = this.computeChallengeBonusPct(options.challengeModifiers, rounds);
        const dropMult = 1 + challengeBonusPct / 100;
        const bracket =
          lootTier === 3
            ? floor.rewards.eggNestTiers.tier3
            : lootTier === 2
            ? floor.rewards.eggNestTiers.tier2
            : floor.rewards.eggNestTiers.tier1;

        const gold = Math.round(randInt(floor.rewards.gold.min, floor.rewards.gold.max) * dropMult);
        if (gold > 0) saveManager.addGold(gold);
        rewardsGained.gold = gold;

        const warmth = Math.max(1, Math.round(bracket.warmth * dropMult));
        saveManager.addWarmth(warmth);
        rewardsGained.warmth = warmth;

        const eggs: { normal?: number; gold?: number; mythic?: number } = {};
        if (bracket.normalEggs && bracket.normalEggs > 0) {
          saveManager.addEggs('normal', bracket.normalEggs);
          eggs.normal = bracket.normalEggs;
        }
        if (bracket.goldEggs && bracket.goldEggs > 0) {
          saveManager.addEggs('gold', bracket.goldEggs);
          eggs.gold = bracket.goldEggs;
        }
        if (bracket.mythicEggChance && Math.random() < Math.min(1, bracket.mythicEggChance * dropMult)) {
          saveManager.addEggs('mythic', 1);
          eggs.mythic = 1;
        }
        rewardsGained.eggs = eggs;

        const prev = prog.clearedFloors[floorId];
        prog.clearedFloors[floorId] = {
          floorId,
          stars: Math.max(prev?.stars || 0, stars),
          bestRounds: prev ? Math.min(prev.bestRounds, rounds) : rounds,
          clearedAt: now.getTime(),
          clearCount: (prev?.clearCount || 0) + 1,
        };
      } else if (isNestExpedition && floor.rewards.eggNestTiers) {
        // โหมด 3: บุกรังลับ 3 ห้อง — จบรอบเมื่อชนะห้อง 3 (แจ็คพอตขั้น 3!)
        this.consumeDungeonRunQuota(dungeonId, now);
        quotaConsumed = true;
        challengeBonusPct = this.computeChallengeBonusPct(options.challengeModifiers, rounds);
        const dropMult = 1 + challengeBonusPct / 100;
        const lootTier = expeditionWave as 1 | 2 | 3;
        rewardsGained = this.grantEggBracketRewards(floor, lootTier, dropMult);

        const prev = prog.clearedFloors[floorId];
        prog.clearedFloors[floorId] = {
          floorId,
          stars: Math.max(prev?.stars || 0, lootTier),
          bestRounds: prev ? Math.min(prev.bestRounds, rounds) : rounds,
          clearedAt: now.getTime(),
          clearCount: (prev?.clearCount || 0) + 1,
        };
      } else {
        // 1. หักโควต้ารายวัน (เฉพาะตอนชนะ)
        this.consumeDungeonRunQuota(dungeonId, now);
        quotaConsumed = true;

        // 2. คำนวณตัวคูณโบนัสจากศิลาคำสาปเพิ่มเดิมพัน (Challenge Modifiers)
        challengeBonusPct = this.computeChallengeBonusPct(options.challengeModifiers, rounds);
        const dropMult = 1 + challengeBonusPct / 100;
        rewardsGained = this.grantFloorRewards(dungeonId, floor, options, dropMult, now);

        // 3. บันทึกสถิติชั้นที่ผ่าน & ปลดล็อก Lore Fragment เมื่อผ่าน Tier V
        const prev = prog.clearedFloors[floorId];
        prog.clearedFloors[floorId] = {
          floorId,
          stars: Math.max(prev?.stars || 0, stars),
          bestRounds: prev ? Math.min(prev.bestRounds, rounds) : rounds,
          clearedAt: now.getTime(),
          clearCount: (prev?.clearCount || 0) + 1,
        };

        const dungeonDef = this.getDungeon(dungeonId);
        if (floor.tier === 5 && dungeonDef.loreFragmentId && !prog.unlockedLoreIds.includes(dungeonDef.loreFragmentId)) {
          prog.unlockedLoreIds.push(dungeonDef.loreFragmentId);
          rewardsGained.unlockedLoreId = dungeonDef.loreFragmentId;
        }

        // 4. สุ่มเปิดรอยแยกทองคำ (Secret Bonus Rift) เมื่อสู้ชนะด้วยตัวเองและยังไม่มีรอยแยกค้างอยู่
        if (!this.getBonusRiftState(now)) {
          const triggerChance =
            (options.challengeModifiers?.length || 0) > 0
              ? BONUS_RIFT_CHALLENGE_TRIGGER_CHANCE
              : BONUS_RIFT_TRIGGER_CHANCE;
          if (Math.random() < triggerChance) {
            prog.bonusRiftAvailable = {
              dungeonId,
              expiresDate: this.getTodayDateKey(now),
            };
            bonusRiftTriggered = true;
          }
        }
      }

      saveManager.save();
      questManager.recordDungeonClear({
        dungeonId,
        floorTier: floor.tier,
        isSweep: false,
        now,
      });
    } else if (isNestExpedition && expeditionWave >= 2) {
      // โหมด 3 Push-Your-Luck: แพ้หลังเลือกเสี่ยงลุยห้อง 2 หรือ 3 -> หักโควต้าแต่ยังได้ไข่ปลอบใจ 1 ฟอง!
      this.consumeDungeonRunQuota(dungeonId, now);
      quotaConsumed = true;
      const consolationGold = Math.round(floor.rewards.gold.min * 0.5);
      saveManager.addGold(consolationGold);
      saveManager.addEggs('normal', 1);
      saveManager.addWarmth(3);
      rewardsGained = {
        gold: consolationGold,
        enhanceStones: 0,
        arcaneDust: 0,
        eggs: { normal: 1 },
        warmth: 3,
      };
      saveManager.save();
    }

    return {
      dungeonId,
      floorId,
      isVictory,
      isBonusRift: Boolean(options.isBonusRift),
      challengeBonusPct,
      bonusRiftTriggered,
      eggHeistSummary,
      protectEggSummary,
      expeditionSummary,
      stars,
      starConditions: { win, underTurns, noKnockout },
      rounds,
      quotaConsumed,
      remainingRunsAfter: this.getDungeonRemainingRuns(dungeonId, now),
      rewardsGained,
      floor,
    };
  }

  /** แจกรางวัลประจำชั้น (ใช้ร่วมกันทั้งสู้จริงและ Sweep) */
  private grantFloorRewards(
    dungeonId: DungeonId,
    floor: DungeonFloorDefinition,
    options: DungeonBattleOptions,
    challengeMult: number,
    now: Date
  ): DungeonRewardsGained {
    const rewardsGained: DungeonRewardsGained = {
      gold: 0,
      enhanceStones: 0,
      arcaneDust: 0,
    };

    const rDef = floor.rewards;
    const bossMult =
      dungeonId === 'spirit_shrine' ? this.getActiveSpiritBoss(now).bonusDropMult || 1.0 : 1.0;
    const adminRewardMult = getEffectiveDungeonRewardMultiplier(dungeonId);
    const totalMult = bossMult * challengeMult * adminRewardMult;

    rewardsGained.gold = Math.round(randInt(rDef.gold.min, rDef.gold.max) * totalMult);
    if (rewardsGained.gold > 0) saveManager.addGold(rewardsGained.gold);

    if (rDef.food) {
      const qty = Math.max(1, Math.round(randInt(rDef.food.min, rDef.food.max) * totalMult));
      rewardsGained.petExp = qty;
      const save = saveManager.getData();
      const teamIds: string[] =
        floor.battleMode === '3v3'
          ? [save.activeTeam3v3?.slot0?.heroId, save.activeTeam3v3?.slot1?.heroId, save.activeTeam3v3?.slot2?.heroId].filter((id): id is string => Boolean(id))
          : floor.battleMode === '2v2'
            ? [save.activeTeam2v2?.slot0?.heroId, save.activeTeam2v2?.slot1?.heroId].filter((id): id is string => Boolean(id))
            : [save.activeTeam1v1?.mainHeroId, save.activeTeam1v1?.backupHeroId].filter((id): id is string => Boolean(id));
      if (teamIds.length > 0) {
        saveManager.grantPartyExp(teamIds, qty, { applyTeamSynergy: true });
      }
    }

    if (rDef.elementStonesCount) {
      const rot = this.getActiveElementalRotation(now);
      const targetEl =
        options.selectedElement && rot.elements.includes(options.selectedElement)
          ? options.selectedElement
          : rot.elements[0];
      const qty = Math.max(1, Math.round(randInt(rDef.elementStonesCount.min, rDef.elementStonesCount.max) * totalMult));
      if (qty > 0 && targetEl) {
        rewardsGained.elementStones = { [targetEl]: qty };
        saveManager.addElementStone(targetEl, qty);
      }
    }

    if (rDef.enhanceStones) {
      const qty = Math.max(1, Math.round(randInt(rDef.enhanceStones.min, rDef.enhanceStones.max) * totalMult));
      rewardsGained.enhanceStones = qty;
      saveManager.addEnhanceStones(qty);
    }
    if (dungeonId === 'enhance_forge' && floor.tier >= 4) {
      const luckChance = floor.tier >= 5 ? 0.70 : 0.45;
      if (Math.random() < luckChance) {
        const luckQty = floor.tier >= 5 ? randInt(1, 2) : 1;
        saveManager.addEnhanceLuckOres(luckQty);
      }
      if (floor.tier >= 5 && Math.random() < 0.25) {
        saveManager.addEnhanceProtectOres(1);
      }
    }
    if (rDef.arcaneDust) {
      const qty = Math.max(1, Math.round(randInt(rDef.arcaneDust.min, rDef.arcaneDust.max) * totalMult));
      rewardsGained.arcaneDust = qty;
      saveManager.addArcaneDust(qty);
    }

    if (rDef.blueprintPool && Math.random() < Math.min(1, rDef.blueprintPool.chance * challengeMult)) {
      const bpId = pickRandom(rDef.blueprintPool.ids);
      if (bpId) {
        rewardsGained.blueprints = { [bpId]: rDef.blueprintPool.count };
        saveManager.addBlueprint(bpId, rDef.blueprintPool.count);
      }
    }
    if (rDef.accessoryShardPool?.length) {
      rewardsGained.accessoryShards = {};
      for (const entry of rDef.accessoryShardPool) {
        const qty = Math.max(1, Math.round(randInt(entry.range.min, entry.range.max) * totalMult));
        if (qty > 0) {
          rewardsGained.accessoryShards[entry.shardId] =
            (rewardsGained.accessoryShards[entry.shardId] || 0) + qty;
          saveManager.addAccessoryShard(entry.shardId, qty);
        }
      }
    }

    if (rDef.skillBookTierPool) {
      const branchChoice = options.selectedScrollBranch || 'fire';
      const branchMeta = SCROLL_HALL_BRANCHES.find(b => b.id === branchChoice);
      const allowedTiers = new Set<string>(rDef.skillBookTierPool.tiers);
      let pool = ALL_SKILLS_LITE.filter(sk => {
        if (!allowedTiers.has(sk.tier)) return false;
        if (!branchMeta) return true;
        return branchMeta.kind === 'element'
          ? sk.element === branchMeta.id
          : sk.branch === branchMeta.id;
      });
      if (pool.length === 0) {
        pool = ALL_SKILLS_LITE.filter(sk => allowedTiers.has(sk.tier));
      }
      const totalBooks = Math.max(
        1,
        Math.round(randInt(rDef.skillBookTierPool.count.min, rDef.skillBookTierPool.count.max) * challengeMult)
      );
      rewardsGained.skillBooks = {};
      for (let i = 0; i < totalBooks; i++) {
        const picked = pickRandom(pool);
        if (picked) {
          rewardsGained.skillBooks[picked.id] = (rewardsGained.skillBooks[picked.id] || 0) + 1;
          saveManager.addSkillBook(picked.id, 1);
        }
      }
    }

    if (rDef.randomHeroShards) {
      const bossSchedule = this.getActiveSpiritBoss(now);
      const pickedRarity = this.rollWeightedRarity(rDef.randomHeroShards.rarityWeights);
      let candidates = ALL_HEROES_LITE.filter(
        h => h.rarity === pickedRarity && bossSchedule.themeElements.includes(h.element)
      );
      if (candidates.length === 0) {
        candidates = ALL_HEROES_LITE.filter(h => h.rarity === pickedRarity);
      }
      const pickedHero = pickRandom(candidates);
      if (pickedHero) {
        const qty = Math.max(1, Math.round(randInt(rDef.randomHeroShards.count.min, rDef.randomHeroShards.count.max) * totalMult));
        rewardsGained.shards = { [pickedHero.id]: qty };
        saveManager.addShards(pickedHero.id, qty);
      }
    }

    if (rDef.omniShards?.length) {
      rewardsGained.omniShards = {};
      for (const entry of rDef.omniShards) {
        const chance = Math.min(1, (entry.chance ?? 1.0) * challengeMult);
        if (Math.random() < chance) {
          const qty = Math.max(1, Math.round(randInt(entry.range.min, entry.range.max) * totalMult));
          rewardsGained.omniShards[entry.rarity] =
            (rewardsGained.omniShards[entry.rarity] || 0) + qty;
          saveManager.addOmniShards(entry.rarity, qty);
        }
      }
    }

    return rewardsGained;
  }

  /** รางวัลหีบสมบัติพิเศษจากรอยแยกทองคำ (Secret Bonus Rift) */
  private grantBonusRiftTreasure(): DungeonRewardsGained {
    const gold = randInt(500, 800);
    const enhanceStones = randInt(8, 14);
    const arcaneDust = randInt(18, 30);
    const randEl = pickRandom(ALL_DUNGEON_ELEMENTS) || 'fire';
    const stoneQty = randInt(2, 3);
    const omniRarity: Rarity = Math.random() < 0.35 ? 'S' : 'A';
    const omniQty = omniRarity === 'S' ? randInt(2, 4) : randInt(4, 7);

    saveManager.addGold(gold);
    saveManager.addEnhanceStones(enhanceStones);
    saveManager.addArcaneDust(arcaneDust);
    saveManager.addElementStone(randEl, stoneQty);
    saveManager.addOmniShards(omniRarity, omniQty);

    return {
      gold,
      enhanceStones,
      arcaneDust,
      elementStones: { [randEl]: stoneQty },
      omniShards: { [omniRarity]: omniQty },
    };
  }

  private rollWeightedRarity(weights: Partial<Record<Rarity, number>>): Rarity {
    const entries = (Object.entries(weights) as Array<[Rarity, number]>).filter(([, w]) => w > 0);
    const total = entries.reduce((sum, [, w]) => sum + w, 0);
    if (total <= 0) return 'B';
    let roll = Math.random() * total;
    for (const [rarity, w] of entries) {
      roll -= w;
      if (roll <= 0) return rarity;
    }
    return entries[entries.length - 1][0];
  }
}

export const dungeonManager = new DungeonManager();

