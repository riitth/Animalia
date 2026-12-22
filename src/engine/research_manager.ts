/**
 * Monster Research Lab Manager (🔬 ห้องวิจัยมอนสเตอร์)
 *
 * คอนเซปต์หลัก:
 * - ตั้งสัตว์เลี้ยง 1 ตัวในคลังเป็น "นักวิจัย" ศึกษาสายพันธุ์เป้าหมายจากสมุดสะสมเพื่อสะสมแต้มวิจัย (RP)
 * - กติกาแบบ A: นักวิจัยยังลงต่อสู้ในสนามหลักได้ตามปกติ แต่ห้ามทำซ้อนกับศูนย์สำรวจหรือห้องวิจัยอื่น
 * - ปลดล็อกที่ด่าน 3-5 (1 ห้อง) -> สมุดสะสม Lv.5 (2 ห้อง) -> สมุดสะสม Lv.10 (3 ห้อง)
 * - สายพันธุ์ที่ "เคยพบ" วิจัยได้ถึง Lv.2 / "ครอบครองแล้ว" วิจัยได้ถึง Lv.5
 * - รางวัลเลเวล 1–5 ปลดครั้งเดียวต่อสายพันธุ์ (Finite Faucet) ไม่แจกทอง/เสบียง/คริสตัล/เศษ SS
 * - ไอเท็มเร่งเวลา: 🔍 แว่นขยายนักวิจัย (research_magnifier) ลดเวลา -2 ชั่วโมง/ชิ้น
 */

import heroesData from '../data/heroes.json' with { type: 'json' };
import skillsData from '../data/skills.json' with { type: 'json' };
import {
  saveManager,
  MAX_HERO_LEVEL,
  HERO_REBIRTH_LEVEL_STEP,
  MAX_HERO_REBIRTH,
  getHeroMaxLevel,
  getHeroRebirthRequiredLevel,
  type ActiveResearchSlot,
  type PendingNatureResearchResult,
  type ResearchProgressData,
  type ResearchProjectId,
  type SpeciesResearchRecord,
  type Rarity,
} from './save_manager';
import {
  getPetNatureDef,
  rollRandomPetNature,
  type PlayerPetNatureId,
  type ResearchFocusCategory,
} from './pet_nature';
import { codexManager } from './codex_manager';
import { getDailyResetKey } from './quest_manager';
import { sideQuestManager } from './side_quest_manager';
import { getTribeInfo } from './pet_tribe';
import type { AnimalSize } from './pet_size';
import { getResearchItemDef, type ResearchItemId } from './research_items';
import { playerProfileManager } from './player_profile_manager';

export type PetResearchTrackMode =
  | 'nature_reroll'
  | 'nature_deep'
  | 'expedition_mastery'
  | 'ability_potential'
  | 'rebirth';

/** ค่าใช้จ่าย เงื่อนไขดาว และระยะเวลาวิจัยการกำเนิดใหม่ (จุติ) 5 ขั้น 0->1..4->5 (ปลดเพดานสูงสุด Lv.200 เมื่อครบ ★5 + ✦5) */
export const REBIRTH_TIER_CONFIG: Readonly<Record<number, {
  targetRebirth: number;
  requiredStars: number;
  certCost: number;
  goldCost: number;
  durationHours: number;
  lv1Mult: number;
  lv50BonusPct: number;
  unlocksLv100?: boolean;
}>> = {
  0: { targetRebirth: 1, requiredStars: 1, certCost: 1, goldCost: 50000, durationHours: 12, lv1Mult: 1.35, lv50BonusPct: 15 },
  1: { targetRebirth: 2, requiredStars: 2, certCost: 2, goldCost: 100000, durationHours: 16, lv1Mult: 1.55, lv50BonusPct: 30 },
  2: { targetRebirth: 3, requiredStars: 3, certCost: 3, goldCost: 150000, durationHours: 20, lv1Mult: 1.75, lv50BonusPct: 45 },
  3: { targetRebirth: 4, requiredStars: 4, certCost: 4, goldCost: 220000, durationHours: 24, lv1Mult: 1.95, lv50BonusPct: 60 },
  4: { targetRebirth: 5, requiredStars: 5, certCost: 5, goldCost: 300000, durationHours: 30, lv1Mult: 2.15, lv50BonusPct: 75, unlocksLv100: true },
};

export interface PetResearchOddsPreview {
  mode: PetResearchTrackMode;
  currentLevel: number;
  maxLevel: number;
  minFloorLevel: number;
  canStart: boolean;
  blockedReason?: string;
  durationHours: number;
  requiredItemId: ResearchItemId;
  certCost: number;
  goldCost: number;
  dustCost: number;
  baseSuccessPct: number;
  boostPct: number;
  mentorBonusPct: number;
  finalSuccessPct: number;
  stayPct: number;
  downgradePct: number;
  shieldProtectPct: number;
  canDowngrade: boolean;
}

export interface PetUpgradeClaimOutcome {
  mode: PetResearchTrackMode;
  outcome: 'success' | 'fail_stay' | 'fail_protected' | 'fail_downgrade';
  oldLevel?: number;
  newLevel?: number;
  oldNatureId?: PlayerPetNatureId;
  newNatureId?: PlayerPetNatureId;
}

export const RESEARCH_FAILURE_SHIELD_PROTECT_PCT = 80;
export const RESEARCH_CURRICULUM_BOOST_PCT = 12;
export const RESEARCH_CURRICULUM_BOOST_GENETIC_PCT = 8;
export const NATURE_REROLL_DUST_COST = 15;

export const PET_RESEARCH_TRACK_CONFIG: Record<
  PetResearchTrackMode,
  {
    label: string;
    shortLabel: string;
    icon: string;
    durationHours: number;
    requiredItemId: ResearchItemId;
    dustCost: number;
    minFloorLevel: number;
    maxLevel: number;
  }
> = {
  nature_reroll: {
    label: 'วิจัยปรับเปลี่ยนพฤติกรรม',
    shortLabel: 'ปรับพฤติกรรม',
    icon: '🔄',
    durationHours: 4,
    requiredItemId: 'cert_nature_reroll',
    dustCost: NATURE_REROLL_DUST_COST,
    minFloorLevel: 1,
    maxLevel: 1,
  },
  nature_deep: {
    label: 'วิจัยพฤติกรรมเชิงลึก',
    shortLabel: 'นิสัยเชิงลึก',
    icon: '🧬',
    durationHours: 6,
    requiredItemId: 'cert_nature_deep',
    dustCost: 0,
    minFloorLevel: 1,
    maxLevel: 5,
  },
  expedition_mastery: {
    label: 'วิจัยเชิงสำรวจ',
    shortLabel: 'วิจัยสำรวจ',
    icon: '🧭',
    durationHours: 5,
    requiredItemId: 'cert_expedition',
    dustCost: 0,
    minFloorLevel: 0,
    maxLevel: 5,
  },
  ability_potential: {
    label: 'วิจัยศักยภาพพันธุกรรม',
    shortLabel: 'วิจัยศักยภาพ',
    icon: '⚡',
    durationHours: 8,
    requiredItemId: 'cert_genetic_potential',
    dustCost: 0,
    minFloorLevel: 0,
    maxLevel: 5,
  },
  rebirth: {
    label: 'วิจัยการกำเนิดใหม่ (จุติ)',
    shortLabel: 'กำเนิดใหม่',
    icon: '🔥',
    durationHours: 12,
    requiredItemId: 'cert_rebirth',
    dustCost: 0,
    minFloorLevel: 0,
    maxLevel: MAX_HERO_REBIRTH,
  },
};

const NATURE_DEEP_ODDS: Record<number, { success: number; stay: number; downgrade: number }> = {
  1: { success: 75, stay: 25, downgrade: 0 },
  2: { success: 55, stay: 35, downgrade: 10 },
  3: { success: 40, stay: 40, downgrade: 20 },
  4: { success: 25, stay: 45, downgrade: 30 },
};

const EXPEDITION_MASTERY_ODDS: Record<number, { success: number; stay: number; downgrade: number }> = {
  0: { success: 80, stay: 20, downgrade: 0 },
  1: { success: 65, stay: 35, downgrade: 0 },
  2: { success: 50, stay: 38, downgrade: 12 },
  3: { success: 35, stay: 45, downgrade: 20 },
  4: { success: 22, stay: 50, downgrade: 28 },
};

const ABILITY_POTENTIAL_ODDS: Record<number, { success: number; stay: number; downgrade: number }> = {
  0: { success: 35, stay: 65, downgrade: 0 },
  1: { success: 28, stay: 64, downgrade: 8 },
  2: { success: 22, stay: 68, downgrade: 10 },
  3: { success: 16, stay: 72, downgrade: 12 },
  4: { success: 12, stay: 74, downgrade: 14 },
};

export const RESEARCH_UNLOCK_STAGE_ID = 'stage_3_5';
export const RESEARCH_MAX_SLOTS = 3;
export const RESEARCH_RP_BONUS_CAP = 40; // เพดานโบนัสนักวิจัยตรงสาย +40%
export const RESEARCH_EUREKA_CHANCE_CAP = 40; // เพดานโอกาสดรอปเสริม 40%
export const RESEARCH_DAILY_EUREKA_LIMIT = 6; // จำกัดดรอปเสริมสูงสุด 6 ครั้ง/วัน
export const RESEARCH_MAGNIFIER_REDUCE_MS = 2 * 60 * 60 * 1000; // -2 ชม./ชิ้น
export const NATURE_RESEARCH_UNLOCK_LEVEL = 3; // ปลดล็อกวิจัยปรับนิสัยเมื่อสายพันธุ์ถึง Lv.3
export const NATURE_RESEARCH_FOCUS_UNLOCK_LEVEL = 5; // ปลดล็อกชี้นำสาย (70%) เมื่อสายพันธุ์ถึง Lv.5
export const NATURE_RESEARCH_DURATION_HOURS = 6;
export const NATURE_RESEARCH_DURATION_MS = NATURE_RESEARCH_DURATION_HOURS * 60 * 60 * 1000;
export const NATURE_RESEARCH_GOLD_COST = 400;
export const NATURE_RESEARCH_DUST_COST = 12;

const HERO_MAP = new Map<string, any>((heroesData as any).heroes.map((h: any) => [h.id, h]));
const LOW_TIER_SKILLS: Array<{ id: string; name: string }> = (skillsData as any).skills
  .filter((s: any) => s.tier === 'S' || s.tier === 'M1' || s.tier === 'M2')
  .map((s: any) => ({ id: s.id, name: s.name }));

export interface ResearchProjectDef {
  id: ResearchProjectId;
  name: string;
  icon: string;
  durationHours: number;
  durationMs: number;
  goldCost: number;
  baseRp: number;
  baseEurekaPct: number;
}

export const RESEARCH_PROJECTS: Record<ResearchProjectId, ResearchProjectDef> = {
  quick: {
    id: 'quick',
    name: 'สำรวจเบื้องต้น',
    icon: '🔍',
    durationHours: 4,
    durationMs: 4 * 60 * 60 * 1000,
    goldCost: 100,
    baseRp: 30,
    baseEurekaPct: 10,
  },
  standard: {
    id: 'standard',
    name: 'ศึกษามาตรฐาน',
    icon: '📋',
    durationHours: 8,
    durationMs: 8 * 60 * 60 * 1000,
    goldCost: 250,
    baseRp: 80,
    baseEurekaPct: 20,
  },
  deep: {
    id: 'deep',
    name: 'วิจัยเชิงลึก',
    icon: '🧪',
    durationHours: 24,
    durationMs: 24 * 60 * 60 * 1000,
    goldCost: 600,
    baseRp: 260,
    baseEurekaPct: 30,
  },
};

export interface ResearchLevelMilestoneDef {
  level: 1 | 2 | 3 | 4 | 5;
  rpRequired: number;
  requiresOwned: boolean;
  codexExp: number;
  arcaneDust?: number;
  elementStones?: number;
  enhanceStones?: number;
  randomLowSkillBook?: boolean;
  grantsOmniShardByRarity?: boolean; // Lv.5: B×3 / A×2 / S×1 (SS = 0)
  rewardLabel: string;
}

export const RESEARCH_LEVEL_CONFIG: readonly ResearchLevelMilestoneDef[] = [
  {
    level: 1,
    rpRequired: 100,
    requiresOwned: false,
    codexExp: 20,
    arcaneDust: 10,
    rewardLabel: '📖 EXP สมุด +20 • ✨ ผงมนตรา ×10',
  },
  {
    level: 2,
    rpRequired: 300,
    requiresOwned: false,
    codexExp: 0,
    elementStones: 3,
    rewardLabel: '🔮 หินธาตุสายพันธุ์นี้ ×3',
  },
  {
    level: 3,
    rpRequired: 700,
    requiresOwned: true,
    codexExp: 60,
    randomLowSkillBook: true,
    rewardLabel: '📘 คัมภีร์สกิลสุ่ม ×1 • 📖 EXP สมุด +60',
  },
  {
    level: 4,
    rpRequired: 1400,
    requiresOwned: true,
    codexExp: 0,
    arcaneDust: 40,
    enhanceStones: 10,
    rewardLabel: '✨ ผงมนตรา ×40 • 🔨 หินเสริมพลัง ×10',
  },
  {
    level: 5,
    rpRequired: 2500,
    requiresOwned: true,
    codexExp: 150,
    grantsOmniShardByRarity: true,
    rewardLabel: '🏅 ปราชญ์สายพันธุ์ • EXP +150 • เศษบริสุทธิ์ (B×3/A×2/S×1)',
  },
];

export interface ResearcherEvaluation {
  bonusRpPct: number;
  estimatedRp: number;
  eurekaChancePct: number;
  matchReasons: string[];
}

export interface ResearchClaimRewards {
  targetHeroId: string;
  targetHeroName: string;
  rpGained: number;
  newRp: number;
  newLevel: number;
  leveledUp: boolean;
  eurekaTriggered: boolean;
  eurekaText?: string;
  natureResult?: PendingNatureResearchResult;
  upgradeOutcome?: PetUpgradeClaimOutcome;
}

function createDefaultResearchProgress(now: Date): ResearchProgressData {
  return {
    dailyKey: getDailyResetKey(now),
    activeSlots: [null, null, null],
    species: {},
    eurekaDropsToday: 0,
    bonusCodexExp: 0,
    totalCompleted: 0,
  };
}

export class ResearchManager {
  private static instance: ResearchManager;

  public static getInstance(): ResearchManager {
    if (!ResearchManager.instance) {
      ResearchManager.instance = new ResearchManager();
    }
    return ResearchManager.instance;
  }

  public isUnlocked(): boolean {
    return saveManager.isStageCleared(RESEARCH_UNLOCK_STAGE_ID);
  }

  /** จำนวนห้องวิจัยที่ปลดล็อก: ด่าน 3-5 (1) -> สมุดสะสม Lv.5 (2) -> สมุดสะสม Lv.10 (3) */
  public getUnlockedSlotCount(): number {
    if (!this.isUnlocked()) return 0;
    const codexLv = codexManager.getCodexLevelInfo(saveManager.getData()).currentLevel;
    let slots = 1;
    if (codexLv >= 5) slots = 2;
    if (codexLv >= 10) slots = 3;
    return slots;
  }

  public ensureReset(now: Date = new Date()): ResearchProgressData {
    const save = saveManager.getData();
    const dailyKey = getDailyResetKey(now);
    if (!save.researchProgress) {
      save.researchProgress = createDefaultResearchProgress(now);
      saveManager.save();
      return save.researchProgress;
    }
    const prog = save.researchProgress;
    if (!Array.isArray(prog.activeSlots) || prog.activeSlots.length < RESEARCH_MAX_SLOTS) {
      const next: (ActiveResearchSlot | null)[] = [null, null, null];
      if (Array.isArray(prog.activeSlots)) {
        for (let i = 0; i < Math.min(RESEARCH_MAX_SLOTS, prog.activeSlots.length); i++) {
          next[i] = prog.activeSlots[i] || null;
        }
      }
      prog.activeSlots = next;
    }
    if (!prog.species) prog.species = {};
    if (typeof prog.bonusCodexExp !== 'number') prog.bonusCodexExp = 0;
    if (prog.dailyKey !== dailyKey) {
      prog.dailyKey = dailyKey;
      prog.eurekaDropsToday = 0;
      saveManager.save();
    }
    return prog;
  }

  public getSpeciesRecord(heroId: string, now: Date = new Date()): SpeciesResearchRecord {
    const prog = this.ensureReset(now);
    if (!prog.species[heroId]) {
      return { rp: 0, level: 0, claimedLevels: [] };
    }
    return prog.species[heroId];
  }

  public getMaxAllowedLevelForSpecies(heroId: string): 0 | 2 | 5 {
    const state = codexManager.getHeroDiscoveryState(heroId, saveManager.getData());
    if (state === 'captured') return 5;
    if (state === 'seen') return 2;
    return 0;
  }

  public computeSpeciesLevel(heroId: string, rp: number): number {
    const maxLv = this.getMaxAllowedLevelForSpecies(heroId);
    let lv = 0;
    for (const cfg of RESEARCH_LEVEL_CONFIG) {
      if (cfg.level <= maxLv && rp >= cfg.rpRequired) {
        lv = cfg.level;
      }
    }
    return lv;
  }

  /** รายชื่อสัตว์ที่กำลังติดงานอยู่ (ทั้งในห้องวิจัย และในศูนย์สำรวจ — กติกา 1 ตัวทำได้ 1 งาน) */
  public getBusyHeroIds(now: Date = new Date()): Set<string> {
    const prog = this.ensureReset(now);
    const save = saveManager.getData();
    const busy = new Set<string>();
    for (const slot of prog.activeSlots) {
      if (slot?.researcherHeroId) busy.add(slot.researcherHeroId);
    }
    for (const expSlot of save.expeditionProgress?.activeSlots || []) {
      if (!expSlot) continue;
      for (const hid of expSlot.heroIds || []) {
        busy.add(hid);
      }
    }
    return busy;
  }

  public getRemainingMs(slot: ActiveResearchSlot | null, now: Date = new Date()): number {
    if (!slot) return 0;
    return Math.max(0, slot.startedAt + slot.durationMs - now.getTime());
  }

  public isSlotReady(slot: ActiveResearchSlot | null, now: Date = new Date()): boolean {
    return Boolean(slot && this.getRemainingMs(slot, now) <= 0);
  }

  /** ประเมินโบนัสนักวิจัยตรงสาย (เพดาน +40% RP, โอกาสดรอปเสริมเพดาน 40%) */
  public evaluateResearcher(
    targetHeroId: string,
    researcherHeroId: string | null,
    projectId: ResearchProjectId
  ): ResearcherEvaluation {
    const proj = RESEARCH_PROJECTS[projectId];
    if (!researcherHeroId) {
      return {
        bonusRpPct: 0,
        estimatedRp: proj.baseRp,
        eurekaChancePct: proj.baseEurekaPct,
        matchReasons: [],
      };
    }

    const target = HERO_MAP.get(targetHeroId);
    const researcher = HERO_MAP.get(researcherHeroId);
    if (!target || !researcher) {
      return {
        bonusRpPct: 0,
        estimatedRp: proj.baseRp,
        eurekaChancePct: proj.baseEurekaPct,
        matchReasons: [],
      };
    }

    let bonus = 0;
    const reasons: string[] = [];

    if (researcher.element && researcher.element === target.element) {
      bonus += 10;
      reasons.push('ธาตุตรง +10%');
    }
    if (getTribeInfo(researcher.tribe).tribe === getTribeInfo(target.tribe).tribe) {
      bonus += 10;
      reasons.push('เผ่าตรง +10%');
    }
    if (researcher.role === 'Controller' || researcher.role === 'Supporter') {
      bonus += 10;
      reasons.push('สายวิจัย +10%');
    }
    if (((researcher.size || 'M') as AnimalSize) === ((target.size || 'M') as AnimalSize)) {
      bonus += 10;
      reasons.push('ขนาดตรง +10%');
    }

    const titleRpBonus = playerProfileManager.getCombinedBonuses().researchRpPct;
    const finalBonus = Math.min(RESEARCH_RP_BONUS_CAP, bonus) + titleRpBonus;
    const estimatedRp = Math.round(proj.baseRp * (1 + finalBonus / 100));
    const eurekaChancePct = Math.min(
      RESEARCH_EUREKA_CHANCE_CAP,
      proj.baseEurekaPct + Math.round(finalBonus / 4)
    );

    return {
      bonusRpPct: finalBonus,
      estimatedRp,
      eurekaChancePct,
      matchReasons: reasons,
    };
  }

  /** เลือกนักวิจัยที่ตรงสายที่สุดอัตโนมัติ (ไม่ซ้ำกับตัวที่ติดงานในห้องวิจัย/ศูนย์สำรวจ และห้ามวิจัยตัวเอง) */
  public autoPickBestResearcher(
    targetHeroId: string,
    projectId: ResearchProjectId,
    now: Date = new Date()
  ): string | null {
    const save = saveManager.getData();
    const busy = this.getBusyHeroIds(now);
    const candidates = Object.keys(save.ownedHeroes)
      .filter((id) => id !== targetHeroId && !busy.has(id) && HERO_MAP.has(id))
      .map((id) => {
        const ev = this.evaluateResearcher(targetHeroId, id, projectId);
        const lv = save.ownedHeroes[id]?.level || 1;
        return { id, score: ev.bonusRpPct * 100 + lv };
      })
      .sort((a, b) => b.score - a.score);
    return candidates[0]?.id || null;
  }

  /** เริ่มโครงการวิจัยมอนสเตอร์ */
  public startResearch(
    slotIndex: number,
    targetHeroId: string,
    researcherHeroId: string,
    projectId: ResearchProjectId,
    now: Date = new Date()
  ): { success: boolean; message: string } {
    if (!this.isUnlocked()) {
      return { success: false, message: 'ต้องผ่านด่าน 3-5 ก่อนจึงจะปลดล็อกห้องวิจัยมอนสเตอร์' };
    }
    const unlockedSlots = this.getUnlockedSlotCount();
    if (slotIndex < 0 || slotIndex >= unlockedSlots) {
      return { success: false, message: 'ห้องวิจัยช่องนี้ยังไม่ปลดล็อก' };
    }

    const prog = this.ensureReset(now);
    if (prog.activeSlots[slotIndex]) {
      return { success: false, message: 'ห้องวิจัยนี้กำลังดำเนินโครงการอยู่' };
    }

    const targetMeta = HERO_MAP.get(targetHeroId);
    if (!targetMeta) {
      return { success: false, message: 'ไม่พบสายพันธุ์เป้าหมายที่เลือก' };
    }

    const maxAllowedLv = this.getMaxAllowedLevelForSpecies(targetHeroId);
    if (maxAllowedLv === 0) {
      return { success: false, message: 'ต้องเคยพบหรือครอบครองสายพันธุ์นี้ในสมุดสะสมก่อนจึงจะวิจัยได้' };
    }

    const curRec = this.getSpeciesRecord(targetHeroId, now);
    const currentLv = this.computeSpeciesLevel(targetHeroId, curRec.rp);
    if (currentLv >= maxAllowedLv) {
      return {
        success: false,
        message:
          maxAllowedLv === 2
            ? 'วิจัยถึงเพดาน Lv.2 แล้ว (ครอบครองสายพันธุ์นี้เพื่อปลดล็อกวิจัยต่อถึง Lv.5)'
            : 'วิจัยสายพันธุ์นี้ครบระดับสูงสุด Lv.5 แล้ว!',
      };
    }

    const save = saveManager.getData();
    if (!save.ownedHeroes[researcherHeroId]) {
      return { success: false, message: 'ไม่พบสัตว์เลี้ยงนักวิจัยที่เลือกในคลัง' };
    }
    if (researcherHeroId === targetHeroId) {
      return { success: false, message: 'ไม่สามารถให้สัตว์เลี้ยงวิจัยตัวเองได้ กรุณาเลือกนักวิจัยตัวอื่น' };
    }

    const busy = this.getBusyHeroIds(now);
    if (busy.has(researcherHeroId)) {
      return { success: false, message: 'สัตว์เลี้ยงตัวนี้กำลังปฏิบัติภารกิจอยู่ในห้องวิจัยหรือศูนย์สำรวจ' };
    }

    const proj = RESEARCH_PROJECTS[projectId];
    if (!proj) {
      return { success: false, message: 'ไม่พบรูปแบบโครงการวิจัยที่เลือก' };
    }

    if ((save.inventory.gold || 0) < proj.goldCost) {
      return { success: false, message: `เหรียญทองไม่พอ (ต้องการ ${proj.goldCost.toLocaleString()} Gold)` };
    }

    const ev = this.evaluateResearcher(targetHeroId, researcherHeroId, projectId);
    saveManager.consumeResources({ gold: proj.goldCost });

    prog.activeSlots[slotIndex] = {
      slotIndex,
      targetHeroId,
      researcherHeroId,
      projectId,
      startedAt: now.getTime(),
      durationMs: proj.durationMs,
      bonusRpPct: ev.bonusRpPct,
      eurekaChancePct: ev.eurekaChancePct,
      baseRp: proj.baseRp,
    };
    saveManager.save();

    return {
      success: true,
      message: `🔬 เริ่ม${proj.name} [${targetMeta.name}] (${proj.durationHours} ชม.) สำเร็จ!`,
    };
  }

  /** ตรวจสอบว่าสายพันธุ์นี้ปลดล็อกโครงการวิจัยปรับนิสัยแล้วหรือยัง (ต้องครอบครอง + วิจัยถึง Lv.3+) */
  public canStartNatureResearch(targetHeroId: string, now: Date = new Date()): {
    allowed: boolean;
    canUseFocus: boolean;
    currentLevel: number;
    reason?: string;
  } {
    const save = saveManager.getData();
    if (!save.ownedHeroes[targetHeroId]) {
      return { allowed: false, canUseFocus: false, currentLevel: 0, reason: 'ต้องครอบครองสัตว์เลี้ยงตัวนี้ก่อนจึงจะวิจัยปรับนิสัยได้' };
    }
    const rec = this.getSpeciesRecord(targetHeroId, now);
    const lv = this.computeSpeciesLevel(targetHeroId, rec.rp);
    if (lv < NATURE_RESEARCH_UNLOCK_LEVEL) {
      return {
        allowed: false,
        canUseFocus: false,
        currentLevel: lv,
        reason: `ต้องวิจัยสายพันธุ์นี้ถึง Lv.${NATURE_RESEARCH_UNLOCK_LEVEL} ก่อน (ปัจจุบัน Lv.${lv})`,
      };
    }
    return {
      allowed: true,
      canUseFocus: lv >= NATURE_RESEARCH_FOCUS_UNLOCK_LEVEL,
      currentLevel: lv,
    };
  }

  /** เริ่มโครงการวิจัยปรับนิสัย (🧬 Nature Conditioning — 6 ชม. • 400 Gold + 12 ผงมนตรา • เร่งด้วยแว่นขยายได้) */
  public startNatureResearch(
    slotIndex: number,
    targetHeroId: string,
    researcherHeroId: string,
    focusCategory: ResearchFocusCategory | null = null,
    now: Date = new Date()
  ): { success: boolean; message: string } {
    if (!this.isUnlocked()) {
      return { success: false, message: 'ต้องผ่านด่าน 3-5 ก่อนจึงจะปลดล็อกห้องวิจัยมอนสเตอร์' };
    }
    const unlockedSlots = this.getUnlockedSlotCount();
    if (slotIndex < 0 || slotIndex >= unlockedSlots) {
      return { success: false, message: 'ห้องวิจัยช่องนี้ยังไม่ปลดล็อก' };
    }

    const prog = this.ensureReset(now);
    if (prog.pendingNatureResult) {
      return { success: false, message: 'กรุณาตัดสินใจเลือกนิสัยเดิมหรือนิสัยใหม่ที่รอรับผลก่อนเริ่มโครงการใหม่' };
    }
    if (prog.activeSlots[slotIndex]) {
      return { success: false, message: 'ห้องวิจัยนี้กำลังดำเนินโครงการอยู่' };
    }

    const elig = this.canStartNatureResearch(targetHeroId, now);
    if (!elig.allowed) {
      return { success: false, message: elig.reason || 'ยังไม่ปลดล็อกการวิจัยปรับนิสัย' };
    }
    if (focusCategory && !elig.canUseFocus) {
      return { success: false, message: `ต้องวิจัยสายพันธุ์ถึง Lv.${NATURE_RESEARCH_FOCUS_UNLOCK_LEVEL} ก่อนจึงจะชี้นำแนวทางวิจัยได้` };
    }

    const save = saveManager.getData();
    if (!save.ownedHeroes[researcherHeroId]) {
      return { success: false, message: 'ไม่พบสัตว์เลี้ยงนักวิจัยที่เลือกในคลัง' };
    }
    if (researcherHeroId === targetHeroId) {
      return { success: false, message: 'ไม่สามารถให้สัตว์เลี้ยงวิจัยตัวเองได้ กรุณาเลือกนักวิจัยพี่เลี้ยงตัวอื่น' };
    }
    const busy = this.getBusyHeroIds(now);
    if (busy.has(researcherHeroId)) {
      return { success: false, message: 'สัตว์เลี้ยงตัวนี้กำลังปฏิบัติภารกิจอยู่ในห้องวิจัยหรือศูนย์สำรวจ' };
    }
    if ((save.inventory.gold || 0) < NATURE_RESEARCH_GOLD_COST) {
      return { success: false, message: `เหรียญทองไม่พอ (ต้องการ ${NATURE_RESEARCH_GOLD_COST.toLocaleString()} Gold)` };
    }
    if ((save.inventory.arcaneDust || 0) < NATURE_RESEARCH_DUST_COST) {
      return { success: false, message: `ผงมนตราไม่พอ (ต้องการ ${NATURE_RESEARCH_DUST_COST} ✨ ผงมนตรา)` };
    }

    // โบนัสนักวิจัยพี่เลี้ยง: ถ้านิสัยตรงหมวดที่ชี้นำ ลดเวลาวิจัย -15%
    const researcherNature = getPetNatureDef(saveManager.getHeroNature(researcherHeroId));
    const speedDiscount = focusCategory && researcherNature.category === focusCategory ? 0.85 : 1.0;
    const durationMs = Math.round(NATURE_RESEARCH_DURATION_MS * speedDiscount);

    saveManager.consumeResources({
      gold: NATURE_RESEARCH_GOLD_COST,
      arcaneDust: NATURE_RESEARCH_DUST_COST,
    });

    prog.activeSlots[slotIndex] = {
      slotIndex,
      targetHeroId,
      researcherHeroId,
      projectId: 'standard',
      startedAt: now.getTime(),
      durationMs,
      bonusRpPct: 0,
      eurekaChancePct: 0,
      baseRp: 0,
      mode: 'nature',
      natureFocusCategory: focusCategory,
    };
    saveManager.save();

    const targetMeta = HERO_MAP.get(targetHeroId);
    const discountNote = speedDiscount < 1 ? ' (พี่เลี้ยงตรงสาย ลดเวลา -15%!)' : '';
    return {
      success: true,
      message: `🧬 เริ่มวิจัยปรับนิสัย [${targetMeta?.name || targetHeroId}] สำเร็จ!${discountNote}`,
    };
  }

  /** ตัดสินใจหลังวิจัยปรับนิสัยเสร็จ: เลือกเก็บนิสัยเดิม หรือเปลี่ยนเป็นนิสัยใหม่ */
  public resolvePendingNatureChoice(acceptNew: boolean, now: Date = new Date()): {
    success: boolean;
    message: string;
    finalNatureId?: PlayerPetNatureId;
  } {
    const prog = this.ensureReset(now);
    const pending = prog.pendingNatureResult;
    if (!pending) {
      return { success: false, message: 'ไม่มีผลวิจัยนิสัยที่รอตัดสินใจ' };
    }
    const targetMeta = HERO_MAP.get(pending.heroId);
    const targetName = targetMeta?.name || pending.heroId;
    const finalNatureId = acceptNew ? pending.newNatureId : pending.oldNatureId;
    if (acceptNew) {
      saveManager.setHeroNature(pending.heroId, pending.newNatureId);
    }
    prog.pendingNatureResult = null;
    saveManager.save();

    const finalDef = getPetNatureDef(finalNatureId);
    return {
      success: true,
      finalNatureId,
      message: acceptNew
        ? `✨ เปลี่ยนนิสัยของ [${targetName}] เป็น ${finalDef.icon} ${finalDef.name} (${finalDef.upsideText} | ${finalDef.downsideText}) เรียบร้อย!`
        : `🌿 คงนิสัยเดิมของ [${targetName}] (${finalDef.icon} ${finalDef.name}) ไว้ตามเดิมแล้ว`,
    };
  }

  /** โบนัสโอกาสวิจัยสำเร็จจากนักวิจัยพี่เลี้ยงตรงสาย (สูงสุด +5%) */
  public evaluateMentorSuccessBonus(targetHeroId: string, researcherHeroId: string | null): number {
    if (!researcherHeroId || researcherHeroId === targetHeroId) return 0;
    const target = HERO_MAP.get(targetHeroId);
    const mentor = HERO_MAP.get(researcherHeroId);
    if (!target || !mentor) return 0;
    let bonus = 0;
    if (mentor.element && mentor.element === target.element) bonus += 2;
    if (getTribeInfo(mentor.tribe).tribe === getTribeInfo(target.tribe).tribe) bonus += 2;
    if (mentor.role === 'Controller' || mentor.role === 'Supporter') bonus += 1;
    return Math.min(5, bonus);
  }

  /** ตรวจสอบว่าสัตว์เลี้ยงตัวนี้กำลังอยู่ในช่องวิจัยการกำเนิดใหม่ (Rebirth) อยู่หรือไม่ */
  public isHeroInActiveRebirthResearch(heroId: string, now: Date = new Date()): boolean {
    const prog = this.ensureReset(now);
    return prog.activeSlots.some(
      (slot) => Boolean(slot && slot.mode === 'rebirth' && slot.targetHeroId === heroId)
    );
  }

  /** คำนวณโอกาส สำเร็จ / คงเดิม / ลดระดับ สำหรับการวิจัยยกระดับรายตัวทั้ง 4 รูปแบบ */
  public getPetResearchOddsPreview(
    mode: PetResearchTrackMode,
    targetHeroId: string,
    researcherHeroId: string | null = null,
    opts: { useFailureShield?: boolean; useCurriculumBoost?: boolean } = {}
  ): PetResearchOddsPreview {
    const cfg = PET_RESEARCH_TRACK_CONFIG[mode];

    if (mode === 'rebirth') {
      const currentRebirth = saveManager.getHeroRebirthCount(targetHeroId);
      const heroData = saveManager.getData().ownedHeroes[targetHeroId];
      const heroLv = heroData?.level || 1;
      const heroStars = heroData?.stars || 1;
      const tierCfg = REBIRTH_TIER_CONFIG[currentRebirth];
      const isMaxed = currentRebirth >= cfg.maxLevel || !tierCfg;
      const alreadyInRebirth = this.isHeroInActiveRebirthResearch(targetHeroId);
      const reqLevel = getHeroRebirthRequiredLevel(currentRebirth);
      const meetsLevel = heroLv >= reqLevel;
      const reqStars = tierCfg?.requiredStars ?? 5;
      const meetsStars = heroStars >= reqStars;
      const canStart = !isMaxed && !alreadyInRebirth && meetsLevel && meetsStars;
      const blockedReason = isMaxed
        ? `จุติครบขั้นสูงสุด ✦${cfg.maxLevel} (ปลดเพดานสูงสุด Lv.200 เมื่อครบ ★5)`
        : alreadyInRebirth
          ? 'กำลังวิจัยการกำเนิดใหม่อยู่แล้ว (ไม่สามารถวิจัยตัวเดิมซ้ำพร้อมกันได้)'
          : !meetsLevel && !meetsStars
            ? `ต้อง Lv.${reqLevel} และ ★${reqStars} ก่อน (ปัจจุบัน Lv.${heroLv} • ★${heroStars})`
            : !meetsLevel
              ? `ต้องอัปเลเวลถึง Lv.${reqLevel} ก่อน (ปัจจุบัน Lv.${heroLv})`
              : !meetsStars
                ? `ต้องปลุกพลังดาวถึง ★${reqStars} ก่อน (ปัจจุบัน ★${heroStars})`
                : undefined;
      return {
        mode,
        currentLevel: currentRebirth,
        maxLevel: cfg.maxLevel,
        minFloorLevel: 0,
        canStart,
        blockedReason,
        durationHours: tierCfg?.durationHours ?? 30,
        requiredItemId: cfg.requiredItemId,
        certCost: tierCfg?.certCost ?? 1,
        goldCost: tierCfg?.goldCost ?? 50000,
        dustCost: 0,
        baseSuccessPct: 100,
        boostPct: 0,
        mentorBonusPct: 0,
        finalSuccessPct: canStart ? 100 : 0,
        stayPct: 0,
        downgradePct: 0,
        shieldProtectPct: 0,
        canDowngrade: false,
      };
    }

    const currentLevel =
      mode === 'nature_deep'
        ? saveManager.getHeroNatureLevel(targetHeroId)
        : mode === 'expedition_mastery'
          ? saveManager.getHeroExpeditionLevel(targetHeroId)
          : mode === 'ability_potential'
            ? saveManager.getHeroAbilityLevel(targetHeroId)
            : 1;

    const canStart = mode === 'nature_reroll' ? true : currentLevel < cfg.maxLevel;
    const baseRow =
      mode === 'nature_reroll'
        ? { success: 65, stay: 35, downgrade: 0 }
        : mode === 'nature_deep'
          ? (NATURE_DEEP_ODDS[currentLevel] || { success: 0, stay: 100, downgrade: 0 })
          : mode === 'expedition_mastery'
            ? (EXPEDITION_MASTERY_ODDS[currentLevel] || { success: 0, stay: 100, downgrade: 0 })
            : (ABILITY_POTENTIAL_ODDS[currentLevel] || { success: 0, stay: 100, downgrade: 0 });

    const boostPct = opts.useCurriculumBoost
      ? mode === 'ability_potential'
        ? RESEARCH_CURRICULUM_BOOST_GENETIC_PCT
        : RESEARCH_CURRICULUM_BOOST_PCT
      : 0;
    const mentorBonusPct = this.evaluateMentorSuccessBonus(targetHeroId, researcherHeroId);
    const titleSuccessBonus = playerProfileManager.getCombinedBonuses().researchSuccessPct;
    const extraSuccess = boostPct + mentorBonusPct + titleSuccessBonus;

    const finalSuccessPct = canStart ? Math.min(95, baseRow.success + extraSuccess) : 0;
    const addedActual = Math.max(0, finalSuccessPct - baseRow.success);
    const stayReduction = Math.min(baseRow.stay, addedActual);
    const stayPct = Math.max(0, baseRow.stay - stayReduction);
    const remainingReduction = Math.max(0, addedActual - stayReduction);
    const downgradePct = Math.max(0, baseRow.downgrade - remainingReduction);

    return {
      mode,
      currentLevel,
      maxLevel: cfg.maxLevel,
      minFloorLevel: cfg.minFloorLevel,
      canStart,
      durationHours: cfg.durationHours,
      requiredItemId: cfg.requiredItemId,
      certCost: 1,
      goldCost: 0,
      dustCost: cfg.dustCost,
      baseSuccessPct: baseRow.success,
      boostPct,
      mentorBonusPct,
      finalSuccessPct,
      stayPct,
      downgradePct,
      shieldProtectPct: opts.useFailureShield && downgradePct > 0 ? RESEARCH_FAILURE_SHIELD_PROTECT_PCT : 0,
      canDowngrade: downgradePct > 0,
    };
  }

  /** เริ่มโครงการวิจัยยกระดับรายตัว (ปรับเปลี่ยนนิสัย / นิสัยเชิงลึก / เชิงสำรวจ / ศักยภาพพันธุกรรม) */
  public startPetUpgradeResearch(
    slotIndex: number,
    mode: PetResearchTrackMode,
    targetHeroId: string,
    researcherHeroId: string,
    opts: { useFailureShield?: boolean; useCurriculumBoost?: boolean } = {},
    now: Date = new Date()
  ): { success: boolean; message: string } {
    if (!this.isUnlocked()) {
      return { success: false, message: 'ต้องผ่านด่าน 3-5 ก่อนจึงจะปลดล็อกห้องวิจัยมอนสเตอร์' };
    }
    const unlockedSlots = this.getUnlockedSlotCount();
    if (slotIndex < 0 || slotIndex >= unlockedSlots) {
      return { success: false, message: 'ห้องวิจัยช่องนี้ยังไม่ปลดล็อก' };
    }

    const prog = this.ensureReset(now);
    if (prog.activeSlots[slotIndex]) {
      return { success: false, message: 'ห้องวิจัยนี้กำลังดำเนินโครงการอยู่' };
    }

    const save = saveManager.getData();
    if (!save.ownedHeroes[targetHeroId]) {
      return { success: false, message: 'ต้องครอบครองสัตว์เลี้ยงเป้าหมายก่อนจึงจะเริ่มวิจัยได้' };
    }
    if (!save.ownedHeroes[researcherHeroId]) {
      return { success: false, message: 'ไม่พบสัตว์เลี้ยงนักวิจัยที่เลือกในคลัง' };
    }
    if (researcherHeroId === targetHeroId) {
      return { success: false, message: 'ไม่สามารถให้สัตว์เลี้ยงวิจัยตัวเองได้ กรุณาเลือกนักวิจัยพี่เลี้ยงตัวอื่น' };
    }

    const busy = this.getBusyHeroIds(now);
    if (busy.has(researcherHeroId)) {
      return { success: false, message: 'สัตว์เลี้ยงตัวนี้กำลังปฏิบัติภารกิจอยู่ในห้องวิจัยหรือศูนย์สำรวจ' };
    }
    if (mode === 'rebirth' && this.isHeroInActiveRebirthResearch(targetHeroId, now)) {
      return {
        success: false,
        message: 'สัตว์เลี้ยงตัวนี้กำลังวิจัยการกำเนิดใหม่อยู่แล้ว ไม่สามารถส่งเข้าวิจัยซ้ำพร้อมกันได้',
      };
    }

    const cfg = PET_RESEARCH_TRACK_CONFIG[mode];
    const preview = this.getPetResearchOddsPreview(mode, targetHeroId, researcherHeroId, opts);
    if (!preview.canStart) {
      return {
        success: false,
        message: preview.blockedReason || `${cfg.label}ของสัตว์เลี้ยงตัวนี้ถึงระดับสูงสุด Lv.${cfg.maxLevel} แล้ว!`,
      };
    }

    const certDef = getResearchItemDef(cfg.requiredItemId);
    const certCost = preview.certCost || 1;
    const goldCost = preview.goldCost || 0;
    if (saveManager.getResearchItemCount(cfg.requiredItemId) < certCost) {
      return {
        success: false,
        message: `${certDef.icon} ${certDef.name} ไม่พอ (ต้องการ ${certCost} ใบ • หาซื้อได้ที่ร้านค้า)`,
      };
    }
    if (goldCost > 0 && save.inventory.gold < goldCost) {
      return {
        success: false,
        message: `เหรียญทองไม่พอ (ต้องการ 🪙 ${goldCost.toLocaleString()} Gold)`,
      };
    }
    if (cfg.dustCost > 0 && (save.inventory.arcaneDust || 0) < cfg.dustCost) {
      return { success: false, message: `ผงมนตราไม่พอ (ต้องการ ${cfg.dustCost} ✨ ผงมนตรา)` };
    }

    const useShield = mode !== 'rebirth' && Boolean(opts.useFailureShield && preview.canDowngrade);
    const useBoost = mode !== 'rebirth' && Boolean(opts.useCurriculumBoost);
    if (useShield && saveManager.getResearchItemCount('ins_failure_shield') < 1) {
      return { success: false, message: 'ไม่มี 🛡️ บัตรประกันการวิจัยล้มเหลว ในคลัง' };
    }
    if (useBoost && saveManager.getResearchItemCount('ins_curriculum_boost') < 1) {
      return { success: false, message: 'ไม่มี 📜 บัตรประกันหลักสูตรวิจัย ในคลัง' };
    }

    // หักใบรับรอง เหรียญทอง ผงมนตรา และบัตรประกัน
    saveManager.consumeResearchItem(cfg.requiredItemId, certCost);
    if (goldCost > 0) {
      saveManager.consumeResources({ gold: goldCost });
    }
    if (cfg.dustCost > 0) {
      saveManager.consumeResources({ arcaneDust: cfg.dustCost });
    }
    if (useShield) saveManager.consumeResearchItem('ins_failure_shield', 1);
    if (useBoost) saveManager.consumeResearchItem('ins_curriculum_boost', 1);

    prog.activeSlots[slotIndex] = {
      slotIndex,
      targetHeroId,
      researcherHeroId,
      projectId: 'standard',
      startedAt: now.getTime(),
      durationMs: preview.durationHours * 60 * 60 * 1000,
      bonusRpPct: 0,
      eurekaChancePct: 0,
      baseRp: 0,
      mode,
      usedFailureShield: useShield,
      usedCurriculumBoost: useBoost,
      researcherBonusPct: preview.mentorBonusPct,
    };
    saveManager.save();

    const targetMeta = HERO_MAP.get(targetHeroId);
    const extras: string[] = [];
    if (useBoost) extras.push('📜 เพิ่มโอกาสสำเร็จ');
    if (useShield) extras.push('🛡️ ประกันลดระดับ 80%');
    const extraText = extras.length > 0 ? ` (${extras.join(' • ')})` : '';
    return {
      success: true,
      message: `${cfg.icon} เริ่ม${cfg.label} [${targetMeta?.name || targetHeroId}] (${cfg.durationHours} ชม.)${extraText} สำเร็จ!`,
    };
  }

  /** เร่งเวลาวิจัยด้วย 🔍 แว่นขยายนักวิจัย (-2 ชม./ชิ้น) */
  public speedUpResearch(
    slotIndex: number,
    magnifierCount = 1,
    now: Date = new Date()
  ): { success: boolean; message: string; remainingMs?: number } {
    const prog = this.ensureReset(now);
    const slot = prog.activeSlots[slotIndex];
    if (!slot) {
      return { success: false, message: 'ไม่พบโครงการวิจัยในช่องนี้' };
    }
    const remBefore = this.getRemainingMs(slot, now);
    if (remBefore <= 0) {
      return { success: false, message: 'โครงการวิจัยนี้เสร็จสิ้นแล้ว สามารถกดรับผลได้เลย!' };
    }
    const useCount = Math.max(1, Math.floor(magnifierCount));
    const have = saveManager.getData().inventory.researchMagnifiers || 0;
    if (have < useCount) {
      return { success: false, message: 'แว่นขยายนักวิจัยไม่พอ (หาซื้อได้จากร้านเสบียง 500 Gold หรือรับจากภารกิจ/Boss Rush)' };
    }

    const ok = saveManager.consumeResources({ researchMagnifiers: useCount });
    if (!ok) return { success: false, message: 'ไม่สามารถใช้แว่นขยายนักวิจัยได้' };

    slot.startedAt -= useCount * RESEARCH_MAGNIFIER_REDUCE_MS;
    saveManager.save();

    const remAfter = this.getRemainingMs(slot, now);
    return {
      success: true,
      remainingMs: remAfter,
      message:
        remAfter <= 0
          ? `🔍 ใช้แว่นขยายนักวิจัย ×${useCount} โครงการวิจัยเสร็จสมบูรณ์พร้อมรับผลแล้ว!`
          : `🔍 ใช้แว่นขยายนักวิจัย ×${useCount} ลดเวลาวิจัย -${useCount * 2} ชั่วโมง!`,
    };
  }

  /** ยกเลิกโครงการวิจัย (คืนทอง 50% และปล่อยนักวิจัยทันที) */
  public cancelResearch(slotIndex: number, now: Date = new Date()): { success: boolean; message: string } {
    const prog = this.ensureReset(now);
    const slot = prog.activeSlots[slotIndex];
    if (!slot) {
      return { success: false, message: 'ไม่มีโครงการวิจัยในช่องนี้' };
    }
    const proj = RESEARCH_PROJECTS[slot.projectId];
    const refundGold = Math.floor((proj?.goldCost || 0) * 0.5);
    prog.activeSlots[slotIndex] = null;
    if (refundGold > 0) {
      saveManager.addGold(refundGold);
    } else {
      saveManager.save();
    }
    return {
      success: true,
      message: `ยกเลิกโครงการวิจัยแล้ว (คืนค่าธรรมเนียม ${refundGold.toLocaleString()} Gold)`,
    };
  }

  /** กดรับผลวิจัยเมื่อครบเวลา */
  public claimResearchSlot(
    slotIndex: number,
    options: { now?: Date; forceEureka?: boolean } = {}
  ): { success: boolean; message: string; rewards?: ResearchClaimRewards } {
    const now = options.now || new Date();
    const prog = this.ensureReset(now);
    const slot = prog.activeSlots[slotIndex];
    if (!slot) {
      return { success: false, message: 'ไม่พบโครงการวิจัยในช่องนี้' };
    }
    if (this.getRemainingMs(slot, now) > 0) {
      return { success: false, message: 'โครงการวิจัยยังไม่ครบกำหนดเวลา' };
    }

    const targetMeta = HERO_MAP.get(slot.targetHeroId);
    const targetName = targetMeta?.name || slot.targetHeroId;

    // กรณีโครงการวิจัยปรับนิสัย (Nature Conditioning)
    if (slot.mode === 'nature') {
      const oldNatureId = saveManager.getHeroNature(slot.targetHeroId);
      const newNatureId = rollRandomPetNature({
        excludeId: oldNatureId,
        focusCategory: slot.natureFocusCategory ?? null,
      });
      const pending: PendingNatureResearchResult = {
        heroId: slot.targetHeroId,
        oldNatureId,
        newNatureId,
        focusCategory: slot.natureFocusCategory ?? null,
        createdAt: now.getTime(),
      };
      prog.activeSlots[slotIndex] = null;
      prog.pendingNatureResult = pending;
      prog.totalCompleted = (prog.totalCompleted || 0) + 1;
      saveManager.save();
      sideQuestManager.recordResearchClaim();

      const newDef = getPetNatureDef(newNatureId);
      return {
        success: true,
        message: `🧬 วิจัยปรับนิสัย [${targetName}] สำเร็จ! ค้นพบนิสัยใหม่: ${newDef.icon} ${newDef.name} — กรุณาเลือกเก็บของเดิมหรือเปลี่ยนเป็นของใหม่`,
        rewards: {
          targetHeroId: slot.targetHeroId,
          targetHeroName: targetName,
          rpGained: 0,
          newRp: prog.species[slot.targetHeroId]?.rp || 0,
          newLevel: prog.species[slot.targetHeroId]?.level || 0,
          leveledUp: false,
          eurekaTriggered: false,
          natureResult: pending,
        },
      };
    }

    // กรณีโครงการวิจัยยกระดับรายตัว 5 รูปแบบ (ปรับเปลี่ยนนิสัย / นิสัยเชิงลึก / เชิงสำรวจ / ศักยภาพพันธุกรรม / กำเนิดใหม่)
    if (
      slot.mode === 'nature_reroll' ||
      slot.mode === 'nature_deep' ||
      slot.mode === 'expedition_mastery' ||
      slot.mode === 'ability_potential' ||
      slot.mode === 'rebirth'
    ) {
      const mode: PetResearchTrackMode = slot.mode;
      const cfg = PET_RESEARCH_TRACK_CONFIG[mode];
      const odds = this.getPetResearchOddsPreview(mode, slot.targetHeroId, slot.researcherHeroId, {
        useFailureShield: Boolean(slot.usedFailureShield),
        useCurriculumBoost: Boolean(slot.usedCurriculumBoost),
      });

      const roll = mode === 'rebirth' ? 0 : Math.random() * 100;
      let outcome: PetUpgradeClaimOutcome;
      let message = '';

      if (mode === 'rebirth' || roll < odds.finalSuccessPct) {
        if (mode === 'rebirth') {
          const rb = saveManager.applyHeroRebirth(slot.targetHeroId);
          outcome = { mode, outcome: 'success', oldLevel: rb.oldRebirth, newLevel: rb.newRebirth };
          const heroStars = saveManager.getData().ownedHeroes[slot.targetHeroId]?.stars || 1;
          const nextMaxLv = getHeroMaxLevel(rb.newRebirth, heroStars);
          const capGain = rb.newRebirth >= MAX_HERO_REBIRTH ? 20 : HERO_REBIRTH_LEVEL_STEP;
          const capNote = rb.newRebirth >= MAX_HERO_REBIRTH
            ? ` และขยายเพดานเลเวลเป็น Lv.${nextMaxLv} (+${capGain} เลเวล • สูงสุด Lv.200 เมื่อ ★5) แล้ว!`
            : ` และขยายเพดานเลเวลเป็น Lv.${nextMaxLv} (+${capGain} เลเวล) ด้วยค่าสเตตัสเริ่มต้นสูงขึ้นมหาศาล!`;
          message = `🔥 วิจัยการกำเนิดใหม่ [${targetName}] สำเร็จ! จุติเป็นขั้น ✦${rb.newRebirth} และกลับมาเริ่มต้นที่ Lv.1${capNote}`;
        } else if (mode === 'nature_reroll') {
          const oldNatureId = saveManager.getHeroNature(slot.targetHeroId);
          const newNatureId = rollRandomPetNature({ excludeId: oldNatureId });
          saveManager.setHeroNature(slot.targetHeroId, newNatureId);
          saveManager.setHeroNatureLevel(slot.targetHeroId, 1);
          const newDef = getPetNatureDef(newNatureId);
          outcome = { mode, outcome: 'success', oldNatureId, newNatureId, oldLevel: 1, newLevel: 1 };
          message = `🔄 วิจัยปรับเปลี่ยนพฤติกรรม [${targetName}] สำเร็จ! เปลี่ยนนิสัยเป็น ${newDef.icon} ${newDef.name} ทันที`;
        } else if (mode === 'nature_deep') {
          const oldLv = saveManager.getHeroNatureLevel(slot.targetHeroId);
          const newLv = Math.min(5, oldLv + 1);
          saveManager.setHeroNatureLevel(slot.targetHeroId, newLv);
          outcome = { mode, outcome: 'success', oldLevel: oldLv, newLevel: newLv };
          message = `🧬 วิจัยพฤติกรรมเชิงลึก [${targetName}] สำเร็จ! LV นิสัยเลื่อนเป็น Lv.${newLv}!`;
        } else if (mode === 'expedition_mastery') {
          const oldLv = saveManager.getHeroExpeditionLevel(slot.targetHeroId);
          const newLv = Math.min(5, oldLv + 1);
          saveManager.setHeroExpeditionLevel(slot.targetHeroId, newLv);
          outcome = { mode, outcome: 'success', oldLevel: oldLv, newLevel: newLv };
          message = `🧭 วิจัยเชิงสำรวจ [${targetName}] สำเร็จ! LV สำรวจเลื่อนเป็น Lv.${newLv}!`;
        } else {
          const oldLv = saveManager.getHeroAbilityLevel(slot.targetHeroId);
          const newLv = Math.min(5, oldLv + 1);
          saveManager.setHeroAbilityLevel(slot.targetHeroId, newLv);
          outcome = { mode, outcome: 'success', oldLevel: oldLv, newLevel: newLv };
          message = `⚡ วิจัยศักยภาพ [${targetName}] สำเร็จ! ศักยภาพ Ability เลื่อนเป็น Lv.${newLv} (+${newLv * 6}%)!`;
        }
      } else if (roll < odds.finalSuccessPct + odds.stayPct || odds.downgradePct <= 0) {
        outcome = { mode, outcome: 'fail_stay', oldLevel: odds.currentLevel, newLevel: odds.currentLevel };
        message =
          mode === 'nature_reroll'
            ? `❌ วิจัยปรับเปลี่ยนพฤติกรรม [${targetName}] ล้มเหลว — นิสัยยังคงเดิม`
            : `❌ ${cfg.label} [${targetName}] ล้มเหลว — ระดับยังคงเดิม (Lv.${odds.currentLevel})`;
      } else {
        // ตกช่องล้มเหลวแบบลดระดับ -> เช็คบัตรประกัน 80%
        const shieldSaved =
          Boolean(slot.usedFailureShield) && Math.random() * 100 < RESEARCH_FAILURE_SHIELD_PROTECT_PCT;
        if (shieldSaved) {
          outcome = { mode, outcome: 'fail_protected', oldLevel: odds.currentLevel, newLevel: odds.currentLevel };
          message = `🛡️ ${cfg.label} [${targetName}] ล้มเหลว แต่บัตรประกันทำงาน (80%) ป้องกันการลดระดับไว้ได้ที่ Lv.${odds.currentLevel}!`;
        } else {
          const newLv = Math.max(cfg.minFloorLevel, odds.currentLevel - 1);
          if (mode === 'nature_deep') saveManager.setHeroNatureLevel(slot.targetHeroId, newLv);
          else if (mode === 'expedition_mastery') saveManager.setHeroExpeditionLevel(slot.targetHeroId, newLv);
          else if (mode === 'ability_potential') saveManager.setHeroAbilityLevel(slot.targetHeroId, newLv);
          outcome = { mode, outcome: 'fail_downgrade', oldLevel: odds.currentLevel, newLevel: newLv };
          const shieldNote = slot.usedFailureShield ? ' (บัตรประกันเอาไม่อยู่ในโอกาส 20%)' : '';
          message = `📉 ${cfg.label} [${targetName}] ล้มเหลวแบบลดระดับ${shieldNote}! ลดจาก Lv.${odds.currentLevel} → Lv.${newLv}`;
        }
      }

      prog.activeSlots[slotIndex] = null;
      prog.totalCompleted = (prog.totalCompleted || 0) + 1;
      saveManager.save();
      sideQuestManager.recordResearchClaim();
      playerProfileManager.addPlayerExp(45);

      return {
        success: true,
        message,
        rewards: {
          targetHeroId: slot.targetHeroId,
          targetHeroName: targetName,
          rpGained: 0,
          newRp: prog.species[slot.targetHeroId]?.rp || 0,
          newLevel: outcome.newLevel ?? odds.currentLevel,
          leveledUp: outcome.outcome === 'success',
          eurekaTriggered: false,
          upgradeOutcome: outcome,
        },
      };
    }

    const rpGained = Math.round(slot.baseRp * (1 + slot.bonusRpPct / 100));

    if (!prog.species[slot.targetHeroId]) {
      prog.species[slot.targetHeroId] = { rp: 0, level: 0, claimedLevels: [] };
    }
    const rec = prog.species[slot.targetHeroId];
    const prevLv = this.computeSpeciesLevel(slot.targetHeroId, rec.rp);
    const maxAllowedLv = this.getMaxAllowedLevelForSpecies(slot.targetHeroId);
    const rpCap = maxAllowedLv === 2 ? RESEARCH_LEVEL_CONFIG[1].rpRequired : RESEARCH_LEVEL_CONFIG[4].rpRequired;
    rec.rp = Math.min(rpCap, rec.rp + rpGained);
    rec.level = this.computeSpeciesLevel(slot.targetHeroId, rec.rp);
    const leveledUp = rec.level > prevLv;

    // ตรวจดรอปเสริม (Eureka Discovery) จำกัดสูงสุด 6 ครั้ง/วัน
    let eurekaTriggered = false;
    let eurekaText: string | undefined;
    if (prog.eurekaDropsToday < RESEARCH_DAILY_EUREKA_LIMIT) {
      const rollOk =
        options.forceEureka !== undefined
          ? options.forceEureka
          : Math.random() * 100 < slot.eurekaChancePct;
      if (rollOk) {
        eurekaTriggered = true;
        prog.eurekaDropsToday++;
        const roll = Math.random();
        if (roll < 0.45) {
          const elem = targetMeta?.element || 'fire';
          saveManager.addElementStone(elem, 1);
          eurekaText = `🔮 หินธาตุ (${elem}) ×1`;
        } else if (roll < 0.85) {
          saveManager.addArcaneDust(6);
          eurekaText = '✨ ผงมนตรา ×6';
        } else if (LOW_TIER_SKILLS.length > 0) {
          const sk = LOW_TIER_SKILLS[Math.floor(Math.random() * LOW_TIER_SKILLS.length)];
          saveManager.addSkillBook(sk.id, 1);
          eurekaText = `📘 คัมภีร์ [${sk.name}] ×1`;
        }
      }
    }

    prog.activeSlots[slotIndex] = null;
    prog.totalCompleted = (prog.totalCompleted || 0) + 1;
    saveManager.save();
    sideQuestManager.recordResearchClaim();
    const resExp = slot.projectId === 'deep' ? 60 : slot.projectId === 'standard' ? 35 : 20;
    playerProfileManager.addPlayerExp(resExp);

    const lvNote = leveledUp ? ` • เลื่อนเป็น Lv.${rec.level}!` : '';
    const eurekaNote = eurekaTriggered && eurekaText ? ` • 🌟 ค้นพบพิเศษ: ${eurekaText}` : '';

    return {
      success: true,
      message: `🔬 รับผลวิจัย [${targetName}] +${rpGained} RP${lvNote}${eurekaNote}`,
      rewards: {
        targetHeroId: slot.targetHeroId,
        targetHeroName: targetName,
        rpGained,
        newRp: rec.rp,
        newLevel: rec.level,
        leveledUp,
        eurekaTriggered,
        eurekaText,
      },
    };
  }

  /** กดรับรางวัลขั้นเลเวลวิจัย 1–5 (ปลดครั้งเดียวต่อสายพันธุ์) */
  public claimSpeciesMilestone(
    targetHeroId: string,
    level: 1 | 2 | 3 | 4 | 5,
    now: Date = new Date()
  ): { success: boolean; message: string; rewardsSummary?: string } {
    const cfg = RESEARCH_LEVEL_CONFIG.find((c) => c.level === level);
    if (!cfg) return { success: false, message: 'ไม่พบขั้นรางวัลที่เลือก' };

    const prog = this.ensureReset(now);
    const rec = prog.species[targetHeroId];
    if (!rec) return { success: false, message: 'ยังไม่มีแต้มวิจัยของสายพันธุ์นี้' };

    const maxAllowed = this.getMaxAllowedLevelForSpecies(targetHeroId);
    if (cfg.requiresOwned && maxAllowed < 5) {
      return { success: false, message: 'ต้องครอบครองสายพันธุ์นี้ก่อนจึงจะรับรางวัลขั้นนี้ได้' };
    }

    const currentLv = this.computeSpeciesLevel(targetHeroId, rec.rp);
    if (currentLv < level) {
      return { success: false, message: `แต้มวิจัยยังไม่ถึงขั้น Lv.${level} (${rec.rp}/${cfg.rpRequired} RP)` };
    }
    if (rec.claimedLevels.includes(level)) {
      return { success: false, message: `รับรางวัลวิจัย Lv.${level} ของสายพันธุ์นี้ไปแล้ว` };
    }

    const targetMeta = HERO_MAP.get(targetHeroId);
    const parts: string[] = [];

    if (cfg.codexExp > 0) {
      prog.bonusCodexExp = (prog.bonusCodexExp || 0) + cfg.codexExp;
      parts.push(`📖 EXP สมุด +${cfg.codexExp}`);
    }
    if (cfg.arcaneDust) {
      saveManager.addArcaneDust(cfg.arcaneDust);
      parts.push(`✨ ผงมนตรา ×${cfg.arcaneDust}`);
    }
    if (cfg.elementStones) {
      const elem = targetMeta?.element || 'fire';
      saveManager.addElementStone(elem, cfg.elementStones);
      parts.push(`🔮 หินธาตุ ×${cfg.elementStones}`);
    }
    if (cfg.enhanceStones) {
      saveManager.addEnhanceStones(cfg.enhanceStones);
      parts.push(`🔨 หินเสริมพลัง ×${cfg.enhanceStones}`);
    }
    if (cfg.randomLowSkillBook && LOW_TIER_SKILLS.length > 0) {
      const sk = LOW_TIER_SKILLS[Math.floor(Math.random() * LOW_TIER_SKILLS.length)];
      saveManager.addSkillBook(sk.id, 1);
      parts.push(`📘 คัมภีร์ [${sk.name}] ×1`);
    }
    if (cfg.grantsOmniShardByRarity) {
      const rarity = (targetMeta?.rarity || 'B') as Rarity;
      if (rarity === 'B') {
        saveManager.addOmniShards('B', 3);
        parts.push('💎 เศษบริสุทธิ์ B ×3');
      } else if (rarity === 'A') {
        saveManager.addOmniShards('A', 2);
        parts.push('💎 เศษบริสุทธิ์ A ×2');
      } else if (rarity === 'S') {
        saveManager.addOmniShards('S', 1);
        parts.push('💎 เศษบริสุทธิ์ S ×1');
      }
      // SS: ไม่แจกเศษเพื่อรักษาสมดุลเศรษฐกิจ (ได้ปราชญ์สายพันธุ์ + 150 Codex EXP)
      parts.unshift('🏅 ตราปราชญ์สายพันธุ์');
    }

    rec.claimedLevels.push(level);
    rec.level = currentLv;
    saveManager.save();

    const summary = parts.join(' • ');
    return {
      success: true,
      rewardsSummary: summary,
      message: `🎁 รับรางวัลวิจัย [${targetMeta?.name || targetHeroId}] Lv.${level}: ${summary}`,
    };
  }

  public claimAllReady(now: Date = new Date()): {
    claimedCount: number;
    messages: string[];
    results: ResearchClaimRewards[];
  } {
    const prog = this.ensureReset(now);
    const unlocked = this.getUnlockedSlotCount();
    const messages: string[] = [];
    const results: ResearchClaimRewards[] = [];
    for (let i = 0; i < unlocked; i++) {
      if (this.isSlotReady(prog.activeSlots[i], now)) {
        const res = this.claimResearchSlot(i, { now });
        if (res.success) {
          messages.push(res.message);
          if (res.rewards) results.push(res.rewards);
        }
      }
    }
    return { claimedCount: messages.length, messages, results };
  }

  public countClaimableMilestones(now: Date = new Date()): number {
    const prog = this.ensureReset(now);
    let count = 0;
    for (const [heroId, rec] of Object.entries(prog.species)) {
      const lv = this.computeSpeciesLevel(heroId, rec.rp);
      for (const cfg of RESEARCH_LEVEL_CONFIG) {
        if (cfg.level <= lv && !rec.claimedLevels.includes(cfg.level)) {
          count++;
        }
      }
    }
    return count;
  }

  public getNotificationSummary(now: Date = new Date()): {
    isUnlocked: boolean;
    readySlotCount: number;
    claimableMilestoneCount: number;
    idleSlotCount: number;
    activeCount: number;
    unlockedSlots: number;
    hasAlert: boolean;
    badgeText: string;
  } {
    if (!this.isUnlocked()) {
      return {
        isUnlocked: false,
        readySlotCount: 0,
        claimableMilestoneCount: 0,
        idleSlotCount: 0,
        activeCount: 0,
        unlockedSlots: 0,
        hasAlert: false,
        badgeText: '🔒 3-5',
      };
    }

    const prog = this.ensureReset(now);
    const unlockedSlots = this.getUnlockedSlotCount();
    let readySlotCount = 0;
    let activeCount = 0;
    for (let i = 0; i < unlockedSlots; i++) {
      const s = prog.activeSlots[i];
      if (s) {
        activeCount++;
        if (this.isSlotReady(s, now)) readySlotCount++;
      }
    }
    const idleSlotCount = Math.max(0, unlockedSlots - activeCount);
    const claimableMilestoneCount = this.countClaimableMilestones(now);
    const totalReady = readySlotCount + claimableMilestoneCount;

    return {
      isUnlocked: true,
      readySlotCount,
      claimableMilestoneCount,
      idleSlotCount,
      activeCount,
      unlockedSlots,
      hasAlert: totalReady > 0 || idleSlotCount > 0,
      badgeText:
        totalReady > 0
          ? `🎁 รับ ${totalReady}`
          : idleSlotCount > 0
          ? `ว่าง ${idleSlotCount}`
          : `${activeCount}/${unlockedSlots}`,
    };
  }
}

export const researchManager = ResearchManager.getInstance();

