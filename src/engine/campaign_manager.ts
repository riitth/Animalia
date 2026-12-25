/**
 * CampaignManager: ระบบบริหารจัดการด่านเนื้อเรื่องบทที่ 1 (The Primordial Rainforest)
 * พัฒนาสำหรับ Phase 2 - งาน 2.2 ตามข้อกำหนด GDD:
 * - 02_story_and_world.md (บทที่ 1: ป่าฝน / พืช, พิษ / บอส: ลิงอุรังอุตัง)
 * - 10_game_modes.md
 * - 18_dev_phases.md (ด่านบท 1: 10 ด่าน, บอสท้ายบท)
 */

import stagesData from '../data/stages.json';
import skillsData from '../data/skills.json';
import { saveManager, EggType, GridRow, type CampaignSweepProgressData, type Rarity, type HeroExpGrantResult } from './save_manager';
import { codexManager } from './codex_manager';
import { getDailyResetKey } from './quest_manager';
import { sideQuestManager, type SideQuestBattleUpdate } from './side_quest_manager';
import { BattleSession, CombatOptions, FighterState, type AiIqTier } from './combat';
import { resolveEnemyNatureId } from './pet_nature';
import { playerProfileManager } from './player_profile_manager';
import { wandManager } from './wand_manager';
import heroesData from '../data/heroes.json';
import enemiesData from '../data/enemies.json';
import { TeamBattleSession, TeamCombatOptions, GridCoord } from './team_combat';
import { computeHeroEquippedAccessoryStats } from './equipment_manager';

export type CampaignDifficulty = 'normal' | 'hard';

export type ChapterStarMilestoneTier = 10 | 20 | 30;
export const CHAPTER_STAR_MILESTONE_TIERS: readonly ChapterStarMilestoneTier[] = [10, 20, 30] as const;

export interface ChapterStarChestRewards {
  gold?: number;
  food?: number;
  warmth?: number;
  crystals?: number;
  enhanceStones?: number;
  arcaneDust?: number;
  normalEggs?: number;
  goldEggs?: number;
  expeditionCompasses?: number;
  researchMagnifiers?: number;
  dungeonTickets?: number;
  campaignSweepTickets?: number;
  randomSkillBooks?: number;
  omniShards?: Partial<Record<Rarity, number>>;
  accessoryShards?: Record<string, number>;
}

export interface ChapterStarChestDef {
  key: string;
  chapter: number;
  difficulty: CampaignDifficulty;
  starsRequired: ChapterStarMilestoneTier;
  tierLabel: string;
  icon: string;
  rewards: ChapterStarChestRewards;
}

export interface ChapterStarChestStatus {
  def: ChapterStarChestDef;
  currentStars: number;
  isUnlocked: boolean;
  isClaimed: boolean;
  canClaim: boolean;
}

export interface ChapterStarChestClaimResult {
  success: boolean;
  message: string;
  chest?: ChapterStarChestDef;
  grantedSkillBooks?: string[];
  rewardsSummary?: string;
}

const STAR_CHEST_BOOK_POOL: string[] = (
  (skillsData as { skills: Array<{ id: string; tier?: string }> }).skills || []
)
  .filter((sk) => sk.tier === 'M' || sk.tier === 'L' || sk.id.endsWith('_s2'))
  .map((sk) => sk.id);

const SKILL_NAME_MAP = new Map<string, string>(
  ((skillsData as { skills: Array<{ id: string; name: string }> }).skills || []).map((sk) => [sk.id, sk.name])
);

/**
 * สร้างตารางหีบสะสมดาวประจำบท (10 / 20 / 30 ดาว) ทั้งโหมดปกติและโหมดยาก
 * ออกแบบคุมเพดานเศรษฐกิจเข้มงวด (One-Time ถาวร ไม่เกิดเงินเฟ้อ):
 * - โหมดปกติ (10 บท): คริสตัลรวม 1,350 💎 (~6.0% ของ Normal FC), ทอง/อาหาร ~10.6%, ไข่ทองเฉพาะบท 5 & 10 (30⭐)
 * - โหมดยาก (10 บท): คริสตัลรวม 950 💎 (0 💎 ที่ขั้น 10🔥), เน้นหินเสริมพลัง/ผงมนตรา/เศษเครื่องประดับ/เศษบริสุทธิ์ B-A-S
 * - ไม่มีเศษ SS ฟรี และไม่มีไข่มายาฟรี
 */
function buildChapterStarChestTable(): Map<string, ChapterStarChestDef> {
  const map = new Map<string, ChapterStarChestDef>();

  // โหมดปกติ: [gold10, food10, gold20, food20, enh20, dust20, cr20, cr30]
  const normalRows: Record<number, [number, number, number, number, number, number, number, number]> = {
    1:  [350,  200,  550,  250,  4,  8, 25,  50],
    2:  [350,  180,  500,  200,  6, 12, 30,  60],
    3:  [600,  300,  950,  380,  8, 16, 35,  70],
    4:  [750,  350, 1150,  450, 10, 20, 40,  80],
    5:  [1200, 550, 1900,  750, 13, 26, 45,  90],
    6:  [1300, 800, 2000, 1100, 16, 32, 45,  90],
    7:  [1800, 1100, 2800, 1600, 20, 40, 50, 100],
    8:  [2400, 1500, 3800, 2100, 24, 48, 55, 110],
    9:  [2800, 1700, 4300, 2500, 28, 56, 60, 120],
    10: [3600, 2200, 5600, 3200, 35, 70, 65, 130],
    11: [4200, 2600, 6600, 3800, 42, 84, 75, 145],
    12: [4900, 3000, 7600, 4400, 48, 96, 85, 160],
    13: [5600, 3400, 8800, 5000, 54, 108, 95, 175],
    14: [6400, 3900, 10000, 5800, 62, 124, 105, 195],
    15: [7200, 4400, 11400, 6600, 70, 140, 115, 215],
    16: [8100, 5000, 12800, 7400, 78, 156, 125, 235],
    17: [9100, 5600, 14400, 8300, 86, 172, 135, 255],
    18: [10200, 6300, 16200, 9400, 96, 192, 150, 280],
    19: [11500, 7100, 18200, 10600, 106, 212, 165, 310],
    20: [13000, 8000, 20500, 12000, 120, 240, 185, 350],
  };

  // โหมดยาก: [gold10, enh10, dust10, accQty20, dust20, cr20, cr30, omniQty30]
  const hardRows: Record<number, [number, number, number, number, number, number, number, number]> = {
    1:  [300,   4,  8, 10, 12, 20, 40,  8],
    2:  [400,   5, 10, 12, 16, 20, 45, 10],
    3:  [600,   6, 12, 14, 20, 25, 50, 12],
    4:  [800,   8, 16, 10, 24, 25, 55,  8],
    5:  [1100, 10, 20, 12, 28, 30, 60, 10],
    6:  [1300, 12, 24, 14, 32, 30, 65, 12],
    7:  [1700, 14, 28,  8, 38, 35, 75,  6],
    8:  [2100, 16, 32,  9, 44, 35, 80,  7],
    9:  [2400, 18, 36, 10, 50, 40, 85,  8],
    10: [2800, 22, 44, 12, 56, 45, 90, 10],
    11: [3200, 26, 52, 14, 64, 50, 100, 12],
    12: [3600, 30, 60, 16, 72, 55, 110, 14],
    13: [4000, 34, 68, 18, 80, 60, 120, 16],
    14: [4500, 38, 76, 20, 88, 65, 130, 18],
    15: [5000, 42, 84, 22, 96, 70, 140, 20],
    16: [5500, 46, 92, 24, 104, 75, 150, 22],
    17: [6100, 50, 100, 26, 112, 80, 160, 24],
    18: [6800, 55, 110, 28, 124, 88, 175, 26],
    19: [7600, 60, 120, 30, 136, 96, 190, 28],
    20: [8600, 68, 136, 34, 152, 108, 215, 32],
  };

  const add = (def: ChapterStarChestDef) => {
    map.set(def.key, def);
  };

  for (let ch = 1; ch <= 20; ch++) {
    const [g10, f10, g20, f20, e20, d20, cr20, cr30] = normalRows[ch];

    // Normal 10⭐
    const rN10: ChapterStarChestRewards = { gold: g10, food: f10 };
    if (ch <= 3) rN10.warmth = 5;
    else if (ch <= 6) rN10.expeditionCompasses = 1;
    else if (ch <= 9) rN10.researchMagnifiers = 1;
    else {
      rN10.expeditionCompasses = 1;
      rN10.researchMagnifiers = 1;
    }
    add({
      key: `normal_ch${ch}_10`,
      chapter: ch,
      difficulty: 'normal',
      starsRequired: 10,
      tierLabel: 'หีบทองแดง 10⭐',
      icon: '🥉',
      rewards: rN10,
    });

    // Normal 20⭐
    const rN20: ChapterStarChestRewards = {
      gold: g20,
      food: f20,
      enhanceStones: e20,
      arcaneDust: d20,
      crystals: cr20,
    };
    if (ch <= 3) rN20.expeditionCompasses = 1;
    else if (ch <= 6) rN20.researchMagnifiers = 1;
    else if (ch <= 9) rN20.randomSkillBooks = 1;
    else rN20.randomSkillBooks = 2;
    add({
      key: `normal_ch${ch}_20`,
      chapter: ch,
      difficulty: 'normal',
      starsRequired: 20,
      tierLabel: 'หีบเงินรูน 20⭐',
      icon: '🥈',
      rewards: rN20,
    });

    // Normal 30⭐
    const rN30: ChapterStarChestRewards = {
      crystals: cr30,
      campaignSweepTickets: ch === 10 ? 2 : 1,
    };
    if (ch <= 3) {
      rN30.normalEggs = 1;
      rN30.omniShards = { B: ch === 1 ? 6 : ch === 2 ? 8 : 10 };
      rN30.randomSkillBooks = 1;
    } else if (ch === 5) {
      rN30.goldEggs = 1;
      rN30.omniShards = { A: 10 };
    } else if (ch <= 6) {
      rN30.omniShards = { A: ch === 4 ? 8 : 12 };
      rN30.randomSkillBooks = 1;
      rN30.dungeonTickets = 1;
    } else if (ch <= 9) {
      rN30.omniShards = { S: ch === 7 ? 5 : ch === 8 ? 6 : 7 };
      rN30.dungeonTickets = 1;
    } else {
      rN30.goldEggs = 1;
      rN30.omniShards = { S: 10 };
      rN30.dungeonTickets = 2;
    }
    add({
      key: `normal_ch${ch}_30`,
      chapter: ch,
      difficulty: 'normal',
      starsRequired: 30,
      tierLabel: 'หีบทองคำ 30⭐',
      icon: '🥇',
      rewards: rN30,
    });

    // Hard Mode Chests (10 / 20 / 30 🔥)
    const [hg10, he10, hd10, ha20, hd20, hcr20, hcr30, ho30] = hardRows[ch];
    const accKey = ch <= 3 ? 'shard_accessory_b' : ch <= 6 ? 'shard_accessory_a' : 'shard_accessory_s';
    const omniRarity: Rarity = ch <= 3 ? 'B' : ch <= 6 ? 'A' : 'S';

    add({
      key: `hard_ch${ch}_10`,
      chapter: ch,
      difficulty: 'hard',
      starsRequired: 10,
      tierLabel: 'หีบเพลิงทองแดง 10🔥',
      icon: '🥉',
      rewards: {
        gold: hg10,
        enhanceStones: he10,
        arcaneDust: hd10,
      },
    });

    add({
      key: `hard_ch${ch}_20`,
      chapter: ch,
      difficulty: 'hard',
      starsRequired: 20,
      tierLabel: 'หีบเพลิงเงิน 20🔥',
      icon: '🥈',
      rewards: {
        crystals: hcr20,
        arcaneDust: hd20,
        accessoryShards: { [accKey]: ha20 },
      },
    });

    add({
      key: `hard_ch${ch}_30`,
      chapter: ch,
      difficulty: 'hard',
      starsRequired: 30,
      tierLabel: 'หีบเพลิงทองคำ 30🔥',
      icon: '🥇',
      rewards: {
        crystals: hcr30,
        omniShards: { [omniRarity]: ho30 },
        randomSkillBooks: ch === 10 ? 2 : 1,
        campaignSweepTickets: 1,
      },
    });
  }

  return map;
}

const CHAPTER_STAR_CHEST_MAP = buildChapterStarChestTable();

/** กฎ Enrage เฉพาะโหมดยาก (เตือนเทิร์น 20 • คลั่ง ATK ×5 เทิร์น 25) */
export const HARD_MODE_ENRAGE_WARN_TURN = 20;
export const HARD_MODE_ENRAGE_TURN = 25;

export const CAMPAIGN_SWEEP_DAILY_FREE_LIMIT = 5;
export const CAMPAIGN_SWEEP_STAGE_DAILY_LIMIT = 2;
export const CAMPAIGN_SWEEP_MIN_STARS = 3;

export interface CampaignSweepQuotaInfo {
  freeUsed: number;
  freeRemaining: number;
  freeLimit: number;
  stageUsed: number;
  stageRemaining: number;
  stageLimit: number;
  tickets: number;
  stars: number;
  isThreeStarred: boolean;
  maxSweepNow: number;
  willUseTicketNext: boolean;
  canSweep: boolean;
  blockedReason?: string;
}

export interface CampaignSweepResult {
  success: boolean;
  message: string;
  stageId: string;
  sweepCount: number;
  freeUsed: number;
  ticketsUsed: number;
  rewardsGained: {
    gold: number;
    food: number;
    elementStones: Record<string, number>;
    enhanceStones: number;
    arcaneDust: number;
  };
  sideQuestUpdates: SideQuestBattleUpdate[];
}

export interface StageEnemyStatModifiers {
  hpMult?: number;
  defMult?: number;
  atkMult?: number;
  blockBonus?: number;
}

export interface StageEnemyConfig {
  heroId: string;
  level: number;
  stars: number;
  row: GridRow;
  col: number;
  customSkills: string[];
  statModifiers?: StageEnemyStatModifiers;
}

/**
 * ปรับแต่งสเตตัสเฉพาะบอสหรือศัตรูประจำด่าน (เช่น เพิ่มความอึดถึกให้บอสเสวียนอู่ 3-10)
 */
function applyStageEnemyModifiers(fighter: FighterState, mod?: StageEnemyStatModifiers): void {
  if (!mod) return;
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

export interface ChapterDefinition {
  chapter: number;
  chapterName: string;
  chapterNameEn: string;
  chapterDescription: string;
  requiredStageId: string | null;
}

export interface StageRewards {
  firstClear: {
    gold?: number;
    food?: number;
    crystals?: number;
    warmth?: number;
    egg?: EggType;
    eggCount?: number;
    skillBook?: string;
    shards?: Record<string, number>;
    omniShards?: Partial<Record<Rarity, number>>;
    enhanceStones?: number;
    arcaneDust?: number;
    blueprints?: Record<string, number>;
    accessoryShards?: Record<string, number>;
  };
  repeatClear: {
    gold?: number;
    food?: number;
    elementStone?: string;
    elementStoneChance?: number;
    enhanceStones?: number;
    enhanceStonesChance?: number;
    arcaneDust?: number;
    arcaneDustChance?: number;
  };
}

export interface StageDefinition {
  id: string;
  chapter: number;
  stageNumber: number;
  name: string;
  nameEn: string;
  description: string;
  battleMode: '1v1' | '2v2' | '3v3' | '4v4';
  recommendedLevel: number;
  isBossStage?: boolean;
  tutorialTopic?: string;
  tutorialGuide?: string[];
  storyDialogue: {
    intro: string;
    victory: string;
  };
  enemies: StageEnemyConfig[];
  rewards: StageRewards;
  nextStageId: string | null;
}

export interface CampaignBattleResult {
  stageId: string;
  difficulty?: CampaignDifficulty;
  isVictory: boolean;
  stars: number; // 0-3 ดาว
  starConditions: {
    win: boolean; // ชนะการต่อสู้
    underTurns: boolean; // จบใน 10 เทิร์น/รอบ
    noKnockout: boolean; // ไม่มีตัวละครในทีมล้มลง
  };
  rounds: number;
  rewardsGained: {
    gold: number;
    food: number;
    petExp?: number;
    petExpResults?: HeroExpGrantResult[];
    crystals: number;
    warmth: number;
    egg?: EggType;
    shards?: Record<string, number>;
    omniShards?: Partial<Record<Rarity, number>>;
    elementStone?: string;
    skillBook?: string;
    enhanceStones: number;
    arcaneDust: number;
    blueprints?: Record<string, number>;
    accessoryShards?: Record<string, number>;
  };
  isFirstClear: boolean;
  stage: StageDefinition;
  sideQuestUpdates?: SideQuestBattleUpdate[];
}

/**
 * ตัวคูณสมดุลโหมดเนื้อเรื่องปกติ (Normal Mode Balance Curve — Option A, F2P-Friendly)
 * - บท 1–3: คงเดิม 100% เพื่อการเริ่มต้นที่ลื่นไหล
 * - บท 4–10: เพิ่ม HP มากกว่า ATK เล็กน้อย เพื่อยืดจังหวะการสู้ให้ได้ใช้ไม้กายสิทธิ์/วิจัย/ธาตุ โดยไม่ทำดาเมจพุ่งจนสายฟรีโดนตีทีเดียวตาย
 */
export interface CampaignBandMult {
  hpMult: number;
  atkMult: number;
  defMult: number;
}

export interface CampaignDifficultyBand {
  id: 'ch1' | 'ch2_3' | 'ch4_5' | 'ch6_7' | 'ch8_9' | 'ch10' | 'ch11' | 'ch12' | 'ch13' | 'ch14' | 'ch15' | 'ch16' | 'ch17' | 'ch18' | 'ch19' | 'ch20';
  label: string;
  normal: CampaignBandMult;
  boss: CampaignBandMult;
}

export interface CampaignDifficultyConfig {
  /** ตัวคูณรวมทั้งโหมดปกติ (100 = ค่ามาตรฐานตามตาราง, 120 = เพิ่มอีก +20%, 80 = ลด 20%) */
  normalGlobalScalePct: number;
  /** ด่านปลอดภัยช่วงสอนเล่นในบทที่ 1 (เช่น 3 = ด่าน 1-1..1-3 คงที่ ×1.00, 0 = ปิดโซนปลอดภัย) */
  safeZoneMaxStageCh1: number;
  /** เปิดให้ศัตรูโหมดปกติมี Skill Level เติบโตตามบท (บท 3-10) */
  enableNormalEnemySkillScaling: boolean;
  /** บทเริ่มต้นที่ศัตรูโหมดปกติใช้ AI IQ 2 (default: 3) */
  normalAiIq2StartChapter: number;
  /** บทเริ่มต้นที่บอสใหญ่โหมดปกติใช้ AI IQ 3 (default: 6) */
  normalBossAiIq3StartChapter: number;
  bands: Record<CampaignDifficultyBand['id'], CampaignDifficultyBand>;
  hardNormal: CampaignBandMult;
  hardBoss: CampaignBandMult & { blockBonus: number };
}

export const CAMPAIGN_DIFFICULTY_STORAGE_KEY = 'animalia_campaign_difficulty_config_v1';

export const DEFAULT_CAMPAIGN_DIFFICULTY_CONFIG: CampaignDifficultyConfig = {
  normalGlobalScalePct: 100,
  safeZoneMaxStageCh1: 3,
  enableNormalEnemySkillScaling: true,
  normalAiIq2StartChapter: 3,
  normalBossAiIq3StartChapter: 6,
  bands: {
    ch1: {
      id: 'ch1',
      label: 'บทที่ 1 (หลังโซนสอนเล่น)',
      normal: { hpMult: 1.15, atkMult: 1.12, defMult: 1.10 },
      boss: { hpMult: 1.25, atkMult: 1.18, defMult: 1.15 },
    },
    ch2_3: {
      id: 'ch2_3',
      label: 'บทที่ 2 – 3 (1v1 Tag / เริ่ม 2v2)',
      normal: { hpMult: 1.28, atkMult: 1.22, defMult: 1.18 },
      boss: { hpMult: 1.38, atkMult: 1.26, defMult: 1.22 },
    },
    ch4_5: {
      id: 'ch4_5',
      label: 'บทที่ 4 – 5 (2v2 / เริ่ม 3v3)',
      normal: { hpMult: 1.40, atkMult: 1.32, defMult: 1.28 },
      boss: { hpMult: 1.52, atkMult: 1.38, defMult: 1.32 },
    },
    ch6_7: {
      id: 'ch6_7',
      label: 'บทที่ 6 – 7 (3v3 กลางเกม)',
      normal: { hpMult: 1.55, atkMult: 1.40, defMult: 1.35 },
      boss: { hpMult: 1.70, atkMult: 1.46, defMult: 1.40 },
    },
    ch8_9: {
      id: 'ch8_9',
      label: 'บทที่ 8 – 9 (3v3 ท้ายเกม)',
      normal: { hpMult: 1.72, atkMult: 1.48, defMult: 1.42 },
      boss: { hpMult: 1.90, atkMult: 1.56, defMult: 1.50 },
    },
    ch10: {
      id: 'ch10',
      label: 'บทที่ 10 (ราชา Void)',
      normal: { hpMult: 1.85, atkMult: 1.55, defMult: 1.48 },
      boss: { hpMult: 2.05, atkMult: 1.65, defMult: 1.55 },
    },
    ch11: {
      id: 'ch11',
      label: 'บทที่ 11 (ป่าฝนหมอกสุญญากาศ)',
      normal: { hpMult: 2.02, atkMult: 1.65, defMult: 1.56 },
      boss: { hpMult: 2.25, atkMult: 1.76, defMult: 1.64 },
    },
    ch12: {
      id: 'ch12',
      label: 'บทที่ 12 (นครต้องสาปใต้ห้วงสมุทร — 3v3 / เริ่ม 4v4 ที่ 12-6)',
      normal: { hpMult: 2.20, atkMult: 1.75, defMult: 1.65 },
      boss: { hpMult: 2.45, atkMult: 1.88, defMult: 1.74 },
    },
    ch13: {
      id: 'ch13',
      label: 'บทที่ 13 (ดินแดนแม็กม่าปะทุนิรันดร์ — 4v4)',
      normal: { hpMult: 2.38, atkMult: 1.86, defMult: 1.74 },
      boss: { hpMult: 2.65, atkMult: 2.00, defMult: 1.84 },
    },
    ch14: {
      id: 'ch14',
      label: 'บทที่ 14 (โรงงานอุตสาหกรรมใต้พิภพ — 4v4)',
      normal: { hpMult: 2.56, atkMult: 1.98, defMult: 1.84 },
      boss: { hpMult: 2.85, atkMult: 2.12, defMult: 1.94 },
    },
    ch15: {
      id: 'ch15',
      label: 'บทที่ 15 (โรงไฟฟ้าพายุอัสนีสุญญากาศ — 4v4)',
      normal: { hpMult: 2.75, atkMult: 2.10, defMult: 1.94 },
      boss: { hpMult: 3.05, atkMult: 2.25, defMult: 2.05 },
    },
    ch16: {
      id: 'ch16',
      label: 'บทที่ 16 (ห้องทดลองเพาะเชื้ออเวจี — 4v4)',
      normal: { hpMult: 2.95, atkMult: 2.22, defMult: 2.05 },
      boss: { hpMult: 3.25, atkMult: 2.38, defMult: 2.16 },
    },
    ch17: {
      id: 'ch17',
      label: 'บทที่ 17 (สุสานแช่แข็งแห่งอาร์กเตติกส์ — 4v4)',
      normal: { hpMult: 3.15, atkMult: 2.34, defMult: 2.16 },
      boss: { hpMult: 3.45, atkMult: 2.50, defMult: 2.28 },
    },
    ch18: {
      id: 'ch18',
      label: 'บทที่ 18 (ดินแดนผลึก 12 ธาตุอโคจร — 4v4)',
      normal: { hpMult: 3.35, atkMult: 2.46, defMult: 2.28 },
      boss: { hpMult: 3.65, atkMult: 2.62, defMult: 2.40 },
    },
    ch19: {
      id: 'ch19',
      label: 'บทที่ 19 (ห้วงมิติแห่งความทรงจำ — 4v4 คู่บอสเท่ากันทุกด่าน)',
      normal: { hpMult: 3.55, atkMult: 2.56, defMult: 2.38 },
      boss: { hpMult: 3.55, atkMult: 2.56, defMult: 2.38 },
    },
    ch20: {
      id: 'ch20',
      label: 'บทที่ 20 (บัลลังก์ความว่างเปล่า — ศึกตัดสินสุดท้าย 4v4 / 4v1)',
      normal: { hpMult: 3.75, atkMult: 2.68, defMult: 2.48 },
      boss: { hpMult: 4.10, atkMult: 2.85, defMult: 2.60 },
    },
  },
  hardNormal: { hpMult: 1.95, atkMult: 1.50, defMult: 1.42 },
  hardBoss: { hpMult: 2.35, atkMult: 1.65, defMult: 1.55, blockBonus: 10 },
};

function clampMult(val: unknown, fallback: number, min = 0.4, max = 5.0): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Number(Math.max(min, Math.min(max, n)).toFixed(2));
}

function cloneDefaultDifficultyConfig(): CampaignDifficultyConfig {
  return JSON.parse(JSON.stringify(DEFAULT_CAMPAIGN_DIFFICULTY_CONFIG));
}

function sanitizeDifficultyConfig(raw: Partial<CampaignDifficultyConfig> | null | undefined): CampaignDifficultyConfig {
  const base = cloneDefaultDifficultyConfig();
  if (!raw || typeof raw !== 'object') return base;
  base.normalGlobalScalePct = Math.round(
    Math.max(50, Math.min(250, Number.isFinite(Number(raw.normalGlobalScalePct)) ? Number(raw.normalGlobalScalePct) : 100))
  );
  base.safeZoneMaxStageCh1 = Math.round(
    Math.max(0, Math.min(10, Number.isFinite(Number(raw.safeZoneMaxStageCh1)) ? Number(raw.safeZoneMaxStageCh1) : 3))
  );
  base.enableNormalEnemySkillScaling =
    typeof raw.enableNormalEnemySkillScaling === 'boolean' ? raw.enableNormalEnemySkillScaling : true;
  base.normalAiIq2StartChapter = Math.round(
    Math.max(1, Math.min(11, Number.isFinite(Number(raw.normalAiIq2StartChapter)) ? Number(raw.normalAiIq2StartChapter) : 3))
  );
  base.normalBossAiIq3StartChapter = Math.round(
    Math.max(1, Math.min(11, Number.isFinite(Number(raw.normalBossAiIq3StartChapter)) ? Number(raw.normalBossAiIq3StartChapter) : 6))
  );

  if (raw.bands && typeof raw.bands === 'object') {
    for (const key of Object.keys(base.bands) as Array<CampaignDifficultyBand['id']>) {
      const rb = raw.bands[key];
      if (!rb) continue;
      base.bands[key].normal = {
        hpMult: clampMult(rb.normal?.hpMult, base.bands[key].normal.hpMult),
        atkMult: clampMult(rb.normal?.atkMult, base.bands[key].normal.atkMult),
        defMult: clampMult(rb.normal?.defMult, base.bands[key].normal.defMult),
      };
      base.bands[key].boss = {
        hpMult: clampMult(rb.boss?.hpMult, base.bands[key].boss.hpMult),
        atkMult: clampMult(rb.boss?.atkMult, base.bands[key].boss.atkMult),
        defMult: clampMult(rb.boss?.defMult, base.bands[key].boss.defMult),
      };
    }
  }

  if (raw.hardNormal) {
    base.hardNormal = {
      hpMult: clampMult(raw.hardNormal.hpMult, base.hardNormal.hpMult),
      atkMult: clampMult(raw.hardNormal.atkMult, base.hardNormal.atkMult),
      defMult: clampMult(raw.hardNormal.defMult, base.hardNormal.defMult),
    };
  }
  if (raw.hardBoss) {
    base.hardBoss = {
      hpMult: clampMult(raw.hardBoss.hpMult, base.hardBoss.hpMult),
      atkMult: clampMult(raw.hardBoss.atkMult, base.hardBoss.atkMult),
      defMult: clampMult(raw.hardBoss.defMult, base.hardBoss.defMult),
      blockBonus: Math.round(
        Math.max(0, Math.min(40, Number.isFinite(Number(raw.hardBoss.blockBonus)) ? Number(raw.hardBoss.blockBonus) : 10))
      ),
    };
  }

  return base;
}

let cachedDifficultyConfig: CampaignDifficultyConfig | null = null;

export function getCampaignDifficultyConfig(): CampaignDifficultyConfig {
  if (cachedDifficultyConfig) return cachedDifficultyConfig;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(CAMPAIGN_DIFFICULTY_STORAGE_KEY) : null;
    if (raw) {
      cachedDifficultyConfig = sanitizeDifficultyConfig(JSON.parse(raw));
      return cachedDifficultyConfig;
    }
  } catch {
    // ignore storage errors
  }
  cachedDifficultyConfig = cloneDefaultDifficultyConfig();
  return cachedDifficultyConfig;
}

export function saveCampaignDifficultyConfig(next: Partial<CampaignDifficultyConfig>): CampaignDifficultyConfig {
  const clean = sanitizeDifficultyConfig(next);
  cachedDifficultyConfig = clean;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage?.setItem(CAMPAIGN_DIFFICULTY_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // ignore storage errors
  }
  return clean;
}

export function resetCampaignDifficultyConfig(): CampaignDifficultyConfig {
  const clean = cloneDefaultDifficultyConfig();
  cachedDifficultyConfig = clean;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage?.removeItem(CAMPAIGN_DIFFICULTY_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return clean;
}

/**
 * ตัวคูณความยากแบบไต่ระดับสำหรับโหมดปกติ (อ่านค่าสดจากการตั้งค่าในหน้า Admin)
 */
export function getNormalModeBalanceScale(
  chapter: number,
  isBossOrMini: boolean,
  stageNumber: number = 10
): { hpMult: number; atkMult: number; defMult: number } | null {
  const cfg = getCampaignDifficultyConfig();
  if (chapter === 1 && stageNumber <= cfg.safeZoneMaxStageCh1) return null;

  const bandId: CampaignDifficultyBand['id'] =
    chapter <= 1
      ? 'ch1'
      : chapter <= 3
        ? 'ch2_3'
        : chapter <= 5
          ? 'ch4_5'
          : chapter <= 7
            ? 'ch6_7'
            : chapter <= 9
              ? 'ch8_9'
              : chapter <= 10
                ? 'ch10'
                : chapter <= 11
                  ? 'ch11'
                  : chapter <= 12
                    ? 'ch12'
                    : chapter <= 13
                      ? 'ch13'
                      : chapter <= 14
                        ? 'ch14'
                        : chapter <= 15
                          ? 'ch15'
                          : chapter <= 16
                            ? 'ch16'
                            : chapter <= 17
                              ? 'ch17'
                              : chapter <= 18
                                ? 'ch18'
                                : chapter <= 19
                                  ? 'ch19'
                                  : 'ch20';

  const band = cfg.bands[bandId];
  const base = isBossOrMini ? band.boss : band.normal;
  const globalFactor = cfg.normalGlobalScalePct / 100;
  // โหมด 4v4 (ด่าน 12-6 เป็นต้นไป) มีศัตรูเพิ่มขึ้นจาก 3 เป็น 4 ตัว ปรับลดสเตตัสต่อตัว -8%/-9%/-6% เพื่อรักษาสมดุลความสนุก
  const is4v4Stage = chapter > 12 || (chapter === 12 && stageNumber >= 6);
  const hp4v4Factor = is4v4Stage ? 0.92 : 1.0;
  const atk4v4Factor = is4v4Stage ? 0.91 : 1.0;
  const def4v4Factor = is4v4Stage ? 0.94 : 1.0;

  return {
    hpMult: Number((base.hpMult * globalFactor * hp4v4Factor).toFixed(2)),
    atkMult: Number((base.atkMult * globalFactor * atk4v4Factor).toFixed(2)),
    defMult: Number((base.defMult * globalFactor * def4v4Factor).toFixed(2)),
  };
}

export class CampaignManager {
  private stages: StageDefinition[];
  private chapters: ChapterDefinition[];

  constructor() {
    this.stages = stagesData.stages as unknown as StageDefinition[];
    const rawChapters = (stagesData as { chapters?: ChapterDefinition[] }).chapters;
    this.chapters = rawChapters && rawChapters.length > 0
      ? rawChapters
      : [{
          chapter: stagesData.chapter,
          chapterName: stagesData.chapterName,
          chapterNameEn: stagesData.chapterNameEn,
          chapterDescription: stagesData.chapterDescription,
          requiredStageId: null,
        }];
  }

  public getChapters(): ChapterDefinition[] {
    return this.chapters;
  }

  public getChapter(chapterNum: number): ChapterDefinition | undefined {
    return this.chapters.find(c => c.chapter === chapterNum);
  }

  public getAllStages(): StageDefinition[] {
    return this.stages;
  }

  public getStagesByChapter(chapterNum: number): StageDefinition[] {
    return this.stages.filter(s => s.chapter === chapterNum);
  }

  public isChapterUnlocked(chapterNum: number): boolean {
    const ch = this.getChapter(chapterNum);
    if (!ch || !ch.requiredStageId) return true;
    return saveManager.isStageCleared(ch.requiredStageId);
  }

  public getStage(stageId: string): StageDefinition | undefined {
    return this.stages.find(s => s.id === stageId);
  }

  public isStageUnlocked(stageId: string): boolean {
    const data = saveManager.getData();
    if (data.unlockedStages.includes(stageId)) return true;
    const stage = this.getStage(stageId);
    if (stage && stage.stageNumber === 1) {
      const ch = this.getChapter(stage.chapter);
      if (ch?.requiredStageId && !!data.clearedStages[ch.requiredStageId]) {
        return true;
      }
    }
    return false;
  }

  /** ดูระดับความฉลาด AI ศัตรูประจำด่าน (อ่านค่าสดจาก Admin Campaign Difficulty Config) */
  public resolveCampaignEnemyAiIq(stageId: string, difficulty: CampaignDifficulty = 'normal'): AiIqTier {
    if (difficulty === 'hard') return 3;
    const st = this.getStage(stageId);
    if (!st) return 1;
    const cfg = getCampaignDifficultyConfig();
    const isBoss = Boolean(st.isBossStage || st.stageNumber === 10);
    const isBossOrMini = isBoss || st.stageNumber === 5;
    if (isBoss && st.chapter >= cfg.normalBossAiIq3StartChapter) return 3;
    return st.chapter >= cfg.normalAiIq2StartChapter || isBossOrMini ? 2 : 1;
  }

  /**
   * ตรวจสอบว่าด่านนี้ปลดล็อกโหมดยาก (Hard Mode) แล้วหรือยัง — ต้องผ่านโหมดปกติครบ 3 ดาวก่อน
   */
  public isHardStageUnlocked(stageId: string): boolean {
    return saveManager.getStageStars(stageId) >= 3;
  }

  /**
   * สร้างข้อมูลด่านตามระดับความยาก (Normal หรือ Hard) แบบ Dynamic โดยไม่ต้องซ้ำข้อมูล 100 ด่าน
   * - Normal Hard Stage: +6..+10 Lv (ตัน Lv.56), +1★, HP ×1.65, ATK ×1.30, DEF ×1.25
   * - Boss/Mini-Boss Hard Stage: +8..+12 Lv (ตัน Lv.60), +1★, HP ×2.00, ATK ×1.40, DEF ×1.35, Block +8%
   * - รางวัล Hard First Clear (รับครั้งเดียว): ทอง/เสบียง 30%, เพชร ~24% (~5,500💎 ทั้งเกม),
   *   หินตีบวก/ผงมนตรา 40%, Omni Shards B/A/S และเศษอุปกรณ์ในด่าน 5/10, ใบคราฟท์ S ในบอสบท 7-10
   * - รางวัล Hard Repeat Clear: ทอง/เสบียง +30% + โอกาส 30% ดรอปหินตีบวก/ผงมนตราเสริม
   */
  public getStageForDifficulty(stageId: string, difficulty: CampaignDifficulty = 'normal'): StageDefinition | undefined {
    const base = this.getStage(stageId);
    if (!base) return undefined;

    const ch = base.chapter;
    const isBoss = Boolean(base.isBossStage || base.stageNumber === 10);
    const isMiniBoss = base.stageNumber === 5;
    const isBossOrMini = isBoss || isMiniBoss;

    if (difficulty === 'normal') {
      const normScale = getNormalModeBalanceScale(ch, isBossOrMini, base.stageNumber);
      if (!normScale) return base;
      const balancedEnemies: StageEnemyConfig[] = base.enemies.map((e) => {
        const prevMod = e.statModifiers || {};
        return {
          ...e,
          statModifiers: {
            ...prevMod,
            hpMult: Number(((prevMod.hpMult ?? 1) * normScale.hpMult).toFixed(2)),
            atkMult: Number(((prevMod.atkMult ?? 1) * normScale.atkMult).toFixed(2)),
            defMult: Number(((prevMod.defMult ?? 1) * normScale.defMult).toFixed(2)),
          },
        };
      });
      return {
        ...base,
        enemies: balancedEnemies,
      };
    }

    const levelAdd = isBossOrMini
      ? (ch <= 3 ? 8 : ch <= 6 ? 10 : ch <= 8 ? 12 : 10)
      : (ch <= 3 ? 6 : ch <= 6 ? 8 : ch <= 8 ? 10 : 6);
    const maxLevelCap = isBossOrMini ? 60 : 56;

    const diffCfg = getCampaignDifficultyConfig();
    const hardEnemies: StageEnemyConfig[] = base.enemies.map((e) => {
      const prevMod = e.statModifiers || {};
      const hMult = isBossOrMini ? diffCfg.hardBoss : diffCfg.hardNormal;
      const hpMult = (prevMod.hpMult ?? 1) * hMult.hpMult;
      const atkMult = (prevMod.atkMult ?? 1) * hMult.atkMult;
      const defMult = (prevMod.defMult ?? 1) * hMult.defMult;
      const blockBonus = (prevMod.blockBonus ?? 0) + (isBossOrMini ? diffCfg.hardBoss.blockBonus : 0);
      return {
        ...e,
        level: Math.min(maxLevelCap, Math.max(e.level + 4, e.level + levelAdd)),
        stars: Math.min(5, (e.stars || 1) + 1),
        statModifiers: {
          hpMult: Number(hpMult.toFixed(2)),
          atkMult: Number(atkMult.toFixed(2)),
          defMult: Number(defMult.toFixed(2)),
          ...(blockBonus > 0 ? { blockBonus } : {}),
        },
      };
    });

    const baseFc = base.rewards.firstClear;
    const baseRc = base.rewards.repeatClear;

    const hardFc: StageRewards['firstClear'] = {
      gold: Math.max(120, Math.round((baseFc.gold || 0) * 0.30)),
      food: Math.max(80, Math.round((baseFc.food || 0) * 0.30)),
      crystals: Math.max(isBoss ? 40 : isMiniBoss ? 25 : 10, Math.round((baseFc.crystals || 0) * 0.24)),
      enhanceStones: Math.max(
        isBoss ? 6 : isMiniBoss ? 4 : 2,
        Math.round((baseFc.enhanceStones || ch * 2) * 0.40)
      ),
      arcaneDust: Math.max(
        isBoss ? 12 : isMiniBoss ? 8 : 4,
        Math.round((baseFc.arcaneDust || ch * 4) * 0.40)
      ),
    };

    if (isBossOrMini) {
      if (ch <= 3) {
        hardFc.omniShards = { B: isBoss ? 8 : 5 };
        hardFc.accessoryShards = { shard_accessory_b: isBoss ? 12 : 8 };
      } else if (ch <= 6) {
        hardFc.omniShards = { A: isBoss ? 6 : 4 };
        hardFc.accessoryShards = { shard_accessory_a: isBoss ? 12 : 8 };
      } else {
        hardFc.omniShards = { S: isBoss ? 5 : 3 };
        hardFc.accessoryShards = { shard_accessory_s: isBoss ? 10 : 6 };
      }
    }
    if (isBoss && ch >= 7) {
      const bpPool = ['bp_bracelet_s', 'bp_necklace_s', 'bp_ring_s'];
      const bpId = bpPool[(ch - 7) % bpPool.length];
      hardFc.blueprints = { [bpId]: 1 };
    }

    const hardRc: StageRewards['repeatClear'] = {
      gold: Math.round((baseRc.gold || 0) * 1.30),
      food: Math.round((baseRc.food || 0) * 1.30),
      enhanceStones: ch >= 6 ? 2 : 1,
      enhanceStonesChance: 0.30,
      arcaneDust: ch >= 6 ? 4 : 2,
      arcaneDustChance: 0.30,
    };

    return {
      ...base,
      recommendedLevel: Math.min(maxLevelCap, base.recommendedLevel + levelAdd),
      enemies: hardEnemies,
      rewards: {
        firstClear: hardFc,
        repeatClear: hardRc,
      },
    };
  }

  /** สร้างตารางเลเวลสกิลฝั่งศัตรูสำหรับโหมดยาก (Lv.2-3 ทั่วไป • Lv.3-5 บอส) */
  private buildCampaignEnemySkillLevels(stage: StageDefinition, isHard: boolean): Record<string, number> | undefined {
    const isBossOrMini = Boolean(stage.isBossStage || stage.stageNumber === 5 || stage.stageNumber === 10);
    let lv = 1;
    if (isHard) {
      lv = isBossOrMini
        ? (stage.chapter <= 3 ? 4 : 5)
        : (stage.chapter <= 3 ? 3 : stage.chapter <= 7 ? 4 : 5);
    } else {
      if (!getCampaignDifficultyConfig().enableNormalEnemySkillScaling) return undefined;
      if (stage.chapter <= 2) return undefined;
      if (stage.chapter <= 5) lv = isBossOrMini ? 3 : 2;
      else if (stage.chapter <= 8) lv = isBossOrMini ? 4 : 3;
      else lv = isBossOrMini ? 5 : 4;
    }
    const map: Record<string, number> = {};
    for (const en of stage.enemies) {
      for (const skId of en.customSkills || []) {
        if (skId) map[skId] = lv;
      }
    }
    return map;
  }

  /**
   * สร้าง Session การต่อสู้สำหรับด่านที่เลือก โดยดึงทีมผู้เล่นจาก saveManager อัตโนมัติ
   */
  public createCampaignBattle(
    stageId: string,
    customOptions?: {
      playerHeroIds?: string[];
      playerPositions?: GridCoord[];
      customSkills?: string[][];
    },
    difficulty: CampaignDifficulty = 'normal'
  ): {
    session: BattleSession | TeamBattleSession;
    stage: StageDefinition;
    difficulty: CampaignDifficulty;
    is2v2: boolean;
    is3v3: boolean;
    is4v4: boolean;
  } {
    if (difficulty === 'hard' && !this.isHardStageUnlocked(stageId)) {
      throw new Error('ต้องผ่านด่านนี้ในโหมดปกติครบ 3 ดาวก่อนจึงจะเข้าโหมดยากได้');
    }
    const stage = this.getStageForDifficulty(stageId, difficulty);
    if (!stage) throw new Error(`ไม่พบด่าน ${stageId}`);

    const isHard = difficulty === 'hard';
    const hardSkillLevelsB = this.buildCampaignEnemySkillLevels(stage, isHard);
    const enrageWarn = isHard ? HARD_MODE_ENRAGE_WARN_TURN : undefined;
    const enrageTurn = isHard ? HARD_MODE_ENRAGE_TURN : undefined;
    const enemyAiIq: AiIqTier = this.resolveCampaignEnemyAiIq(stageId, difficulty);

    const save = saveManager.getData();
    const is4v4 = stage.battleMode === '4v4';
    const is3v3 = stage.battleMode === '3v3';
    const isGridTeam = stage.battleMode === '2v2' || is3v3 || is4v4;

    const rawBaseStage = this.getStage(stageId);
    const isBossOrMiniStage = Boolean(
      rawBaseStage && (rawBaseStage.isBossStage || rawBaseStage.stageNumber === 5 || rawBaseStage.stageNumber === 10)
    );
    const heroIdSet = new Set((heroesData.heroes as Array<{ id: string }>).map(h => h.id));
    const hasExplicitBossMod = Boolean(rawBaseStage?.enemies.some(e => Boolean(e.statModifiers)));
    const teamBAlwaysCastSkill: boolean[] = isBossOrMiniStage && rawBaseStage
      ? rawBaseStage.enemies.map((e, idx) =>
          hasExplicitBossMod
            ? Boolean(e.statModifiers)
            : heroIdSet.has(e.heroId) || idx === rawBaseStage.enemies.length - 1
        )
      : stage.enemies.map(() => false);

    if (isGridTeam) {
      // โหมด 2v2 / 3v3 บนกระดาน 3x3
      const ownedIds = Object.keys(save.ownedHeroes);
      let teamAHeroIds: string[];
      let teamAPositions: GridCoord[];

      if (is4v4) {
        const s0 = save.activeTeam4v4?.slot0?.heroId || save.activeTeam3v3?.slot0?.heroId || ownedIds[0] || 'buffalo';
        const s1 = save.activeTeam4v4?.slot1?.heroId || save.activeTeam3v3?.slot1?.heroId || ownedIds.find(id => id !== s0) || ownedIds[1] || 'cat';
        const s2 = save.activeTeam4v4?.slot2?.heroId || save.activeTeam3v3?.slot2?.heroId || ownedIds.find(id => id !== s0 && id !== s1) || ownedIds[2] || 'rooster';
        const s3 = save.activeTeam4v4?.slot3?.heroId || ownedIds.find(id => id !== s0 && id !== s1 && id !== s2) || ownedIds[3] || '';
        const defaultIds = [s0, s1, s2, s3].filter(Boolean);
        const defaultPos: GridCoord[] = [
          { row: save.activeTeam4v4?.slot0?.row || 'front', col: save.activeTeam4v4?.slot0?.col ?? 0 },
          { row: save.activeTeam4v4?.slot1?.row || 'front', col: save.activeTeam4v4?.slot1?.col ?? 2 },
          { row: save.activeTeam4v4?.slot2?.row || 'mid', col: save.activeTeam4v4?.slot2?.col ?? 1 },
          { row: save.activeTeam4v4?.slot3?.row || 'back', col: save.activeTeam4v4?.slot3?.col ?? 1 },
        ].slice(0, defaultIds.length);
        teamAHeroIds = customOptions?.playerHeroIds || defaultIds;
        teamAPositions = customOptions?.playerPositions || defaultPos;
      } else if (is3v3) {
        const s0 = save.activeTeam3v3?.slot0?.heroId || save.activeTeam2v2?.slot0?.heroId || ownedIds[0] || 'buffalo';
        const s1 = save.activeTeam3v3?.slot1?.heroId || save.activeTeam2v2?.slot1?.heroId || ownedIds.find(id => id !== s0) || ownedIds[1] || 'cat';
        const s2 = save.activeTeam3v3?.slot2?.heroId || ownedIds.find(id => id !== s0 && id !== s1) || ownedIds[2] || 'rooster';
        teamAHeroIds = customOptions?.playerHeroIds || [s0, s1, s2];
        teamAPositions = customOptions?.playerPositions || [
          { row: save.activeTeam3v3?.slot0?.row || 'front', col: save.activeTeam3v3?.slot0?.col ?? 1 },
          { row: save.activeTeam3v3?.slot1?.row || 'mid', col: save.activeTeam3v3?.slot1?.col ?? 1 },
          { row: save.activeTeam3v3?.slot2?.row || 'back', col: save.activeTeam3v3?.slot2?.col ?? 1 },
        ];
      } else {
        teamAHeroIds = customOptions?.playerHeroIds || [
          save.activeTeam2v2.slot0.heroId,
          save.activeTeam2v2.slot1.heroId,
        ];
        teamAPositions = customOptions?.playerPositions || [
          { row: save.activeTeam2v2.slot0.row, col: save.activeTeam2v2.slot0.col },
          { row: save.activeTeam2v2.slot1.row, col: save.activeTeam2v2.slot1.col },
        ];
      }

      const teamALevels = teamAHeroIds.map(id => save.ownedHeroes[id]?.level || 1);
      const teamAStars = teamAHeroIds.map(id => save.ownedHeroes[id]?.stars || 1);
      const customSkillsA = customOptions?.customSkills || teamAHeroIds.map(id => save.ownedHeroes[id]?.customSkills || []);

      const teamBHeroIds = stage.enemies.map(e => e.heroId);
      const teamBPositions = stage.enemies.map(e => ({ row: e.row, col: e.col }));
      const teamBLevels = stage.enemies.map(e => e.level);
      const teamBStars = stage.enemies.map(e => e.stars);
      const customSkillsB = stage.enemies.map(e => e.customSkills);

      // บันทึกการพบเจอศัตรูในด่านลงในสมุดสะสมสัตว์เลี้ยง (Codex Seen State)
      for (const eId of teamBHeroIds) {
        codexManager.registerSeenHero(eId);
      }

      const accessoryStatsA = teamAHeroIds.map(id => computeHeroEquippedAccessoryStats(id, save));
      const isStageAlready3Star = isHard
        ? saveManager.getHardStageStars(stageId) >= 3
        : saveManager.getStageStars(stageId) >= 3;
      const teamAHeldItems = saveManager.resolveTeamHeldItemsForBattle(teamAHeroIds, {
        conserveIfCleared3Star: isStageAlready3Star,
      });
      const teamANatures = teamAHeroIds.map(id => saveManager.getHeroNature(id));
      const teamBNatures = stage.enemies.map(en => {
        const meta =
          (heroesData.heroes as Array<{ id: string; role?: string }>).find(h => h.id === en.heroId) ||
          (enemiesData.enemies as Array<{ id: string; role?: string }>).find(e => e.id === en.heroId);
        return resolveEnemyNatureId({
          heroId: en.heroId,
          role: meta?.role,
          mode: 'campaign',
          chapter: stage.chapter,
          stageNumber: stage.stageNumber,
          isBoss: Boolean(stage.isBossStage || stage.stageNumber === 10),
          isMiniBoss: stage.stageNumber === 5,
          difficulty,
        });
      });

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
        skillLevelsB: hardSkillLevelsB,
        accessoryStatsA,
        teamANatures,
        teamANatureLevels: teamAHeroIds.map(id => saveManager.getHeroNatureLevel(id)),
        teamAAbilityLevels: teamAHeroIds.map(id => saveManager.getHeroAbilityLevel(id)),
        teamARebirths: teamAHeroIds.map(id => saveManager.getHeroRebirthCount(id)),
        playerProfileCombatBonuses: playerProfileManager.getCombinedBonuses(),
        teamBNatures,
        teamBAlwaysCastSkill,
        teamAHeldItems,
        teamAWandState: wandManager.createBattleWandState(),
        aiIqA: 3,
        aiIqB: enemyAiIq,
        battleStanceA: saveManager.getBattleStance(),
        enableSmartSwapA: saveManager.isAutoSmartSwap1v1Enabled(),
        enableSmartSwapB: isHard,
        enableSkillEffects: true,
        enableAbilities: true,
        enableSameElementBonus: true,
        enableCampaignEnrage: true,
        campaignEnrageWarnTurn: enrageWarn,
        campaignEnrageTurn: enrageTurn,
      });

      session.squadB.fighters.forEach((f, idx) => {
        applyStageEnemyModifiers(f, stage.enemies[idx]?.statModifiers);
      });

      return { session, stage, difficulty, is2v2: true, is3v3, is4v4 };
    } else {
      // โหมด 1v1 แท็กทีม
      const ownedIds = Object.keys(save.ownedHeroes);
      const rawTeamA = customOptions?.playerHeroIds || [
        save.activeTeam1v1.mainHeroId || ownedIds[0] || 'rooster',
        save.activeTeam1v1.backupHeroId || ownedIds[1] || ownedIds[0] || 'cat',
      ];
      const teamAHeroIds = rawTeamA.filter(Boolean);

      const teamALevels = teamAHeroIds.map(id => save.ownedHeroes[id]?.level || 1);
      const teamAStars = teamAHeroIds.map(id => save.ownedHeroes[id]?.stars || 1);
      const customSkillsA = customOptions?.customSkills || teamAHeroIds.map(id => save.ownedHeroes[id]?.customSkills || []);

      // ฝั่งศัตรู: ตามจำนวนศัตรูที่กำหนดในด่าน
      const teamBHeroIds = stage.enemies.map(e => e.heroId);
      const teamBLevels = stage.enemies.map(e => e.level);
      const teamBStars = stage.enemies.map(e => e.stars);
      const customSkillsB = stage.enemies.map(e => e.customSkills);

      // บันทึกการพบเจอศัตรูในด่านลงในสมุดสะสมสัตว์เลี้ยง (Codex Seen State)
      for (const eId of teamBHeroIds) {
        codexManager.registerSeenHero(eId);
      }

      const accessoryStatsA = teamAHeroIds.map(id => computeHeroEquippedAccessoryStats(id, save));
      const isStageAlready3Star = isHard
        ? saveManager.getHardStageStars(stageId) >= 3
        : saveManager.getStageStars(stageId) >= 3;
      const teamAHeldItems = saveManager.resolveTeamHeldItemsForBattle(teamAHeroIds, {
        conserveIfCleared3Star: isStageAlready3Star,
      });
      const teamANatures = teamAHeroIds.map(id => saveManager.getHeroNature(id));
      const teamBNatures = stage.enemies.map(en => {
        const meta =
          (heroesData.heroes as Array<{ id: string; role?: string }>).find(h => h.id === en.heroId) ||
          (enemiesData.enemies as Array<{ id: string; role?: string }>).find(e => e.id === en.heroId);
        return resolveEnemyNatureId({
          heroId: en.heroId,
          role: meta?.role,
          mode: 'campaign',
          chapter: stage.chapter,
          stageNumber: stage.stageNumber,
          isBoss: Boolean(stage.isBossStage || stage.stageNumber === 10),
          isMiniBoss: stage.stageNumber === 5,
          difficulty,
        });
      });

      const session = new BattleSession(teamAHeroIds, teamBHeroIds, {
        customSkillsA,
        customSkillsB,
        teamALevels,
        teamAStars,
        teamBLevels,
        teamBStars,
        skillLevelsA: save.skillLevels,
        skillLevelsB: hardSkillLevelsB,
        accessoryStatsA,
        teamANatures,
        teamANatureLevels: teamAHeroIds.map(id => saveManager.getHeroNatureLevel(id)),
        teamAAbilityLevels: teamAHeroIds.map(id => saveManager.getHeroAbilityLevel(id)),
        teamARebirths: teamAHeroIds.map(id => saveManager.getHeroRebirthCount(id)),
        playerProfileCombatBonuses: playerProfileManager.getCombinedBonuses(),
        teamBNatures,
        teamBAlwaysCastSkill,
        teamAHeldItems,
        teamAWandState: wandManager.createBattleWandState(),
        aiIqA: 3,
        aiIqB: enemyAiIq,
        battleStanceA: saveManager.getBattleStance(),
        enableSmartSwapA: saveManager.isAutoSmartSwap1v1Enabled(),
        enableSmartSwapB: isHard,
        enableSkillEffects: true,
        enableAbilities: true,
        enableSameElementBonus: true,
        enableCampaignEnrage: true,
        campaignEnrageWarnTurn: enrageWarn,
        campaignEnrageTurn: enrageTurn,
      });

      session.teamB.fighters.forEach((f, idx) => {
        applyStageEnemyModifiers(f, stage.enemies[idx]?.statModifiers);
      });

      return { session, stage, difficulty, is2v2: false, is3v3: false, is4v4: false };
    }
  }

  /**
   * ประเมินผลหลังจบการต่อสู้ด่าน คำนวณดาว 1-3 ดาว และแจกรางวัลเข้าคลัง (รองรับทั้งโหมดปกติและโหมดยาก)
   */
  public resolveStageBattle(
    stageId: string,
    session: BattleSession | TeamBattleSession,
    difficulty: CampaignDifficulty = 'normal'
  ): CampaignBattleResult {
    const stage = this.getStageForDifficulty(stageId, difficulty);
    if (!stage) throw new Error(`ไม่พบด่าน ${stageId}`);

    const isHard = difficulty === 'hard';
    // หักเฉพาะไอเท็มถือต่อสู้ที่ถูกกระตุ้นใช้งานจริงในไฟต์นี้
    if (session.consumedHeldItems && session.consumedHeldItems.length > 0) {
      saveManager.applyConsumedBattleItems(session.consumedHeldItems);
    }
    const is2v2 = session instanceof TeamBattleSession;
    const isVictory = is2v2 ? session.winner === 'A' : session.winner === 'A';
    const rounds = is2v2 ? session.round : session.turn;

    // คำนวณเงื่อนไข 3 ดาว
    let noKnockout = false;
    if (is2v2) {
      const teamSession = session as TeamBattleSession;
      noKnockout = isVictory && teamSession.squadA.fighters.every(f => f.hp > 0);
    } else {
      const soloSession = session as BattleSession;
      noKnockout = isVictory && soloSession.teamA.fighters.every(f => f.hp > 0);
    }

    const is4v4 = stage.battleMode === '4v4';
    const is3v3 = stage.battleMode === '3v3';
    const turnLimit = is4v4 ? 14 : is3v3 ? 12 : is2v2 ? 10 : 15;
    const underTurns = isVictory && rounds <= turnLimit;
    const win = isVictory;

    let stars = 0;
    if (win) stars += 1;
    if (underTurns) stars += 1;
    if (noKnockout) stars += 1;

    const existingRecord = isHard
      ? saveManager.getData().clearedHardStages?.[stageId]
      : saveManager.getData().clearedStages[stageId];
    const isFirstClear = !existingRecord;

    const rewardsGained = {
      gold: 0,
      food: 0,
      petExp: 0,
      petExpResults: [] as HeroExpGrantResult[],
      crystals: 0,
      warmth: 0,
      egg: undefined as EggType | undefined,
      eggCount: 0,
      shards: undefined as Record<string, number> | undefined,
      omniShards: undefined as Partial<Record<Rarity, number>> | undefined,
      elementStone: undefined as string | undefined,
      skillBook: undefined as string | undefined,
      enhanceStones: 0,
      arcaneDust: 0,
      blueprints: undefined as Record<string, number> | undefined,
      accessoryShards: undefined as Record<string, number> | undefined,
    };

    const battlePlayerFighters = is2v2
      ? (session as TeamBattleSession).squadA.fighters
      : (session as BattleSession).teamA.fighters;
    const battlePlayerHeroIds = battlePlayerFighters.map(f => f.id);
    const battleKoHeroIds = battlePlayerFighters.filter(f => f.hp <= 0).map(f => f.id);

    if (isVictory) {
      // โบนัสเปอร์เซ็นต์เหรียญทองและ Pet EXP จากเลเวลสมุดสะสมสัตว์เลี้ยง (Codex Perks)
      const codexDropBonus = codexManager.getCampaignBonusDropPct();

      if (isFirstClear) {
        // รางวัล First Clear
        const fc = stage.rewards.firstClear;
        const rawGold = fc.gold || 0;
        const rawExp = fc.food || 0;
        rewardsGained.gold = Math.round(rawGold * (1 + codexDropBonus.goldPct / 100));
        rewardsGained.petExp = Math.round(rawExp * (1 + codexDropBonus.foodPct / 100));
        rewardsGained.food = 0;
        rewardsGained.crystals = fc.crystals || 0;
        rewardsGained.warmth = fc.warmth || 0;
        rewardsGained.egg = fc.egg;
        rewardsGained.eggCount = fc.egg ? Math.max(1, fc.eggCount || 1) : 0;
        rewardsGained.skillBook = fc.skillBook;
        rewardsGained.shards = fc.shards;
        rewardsGained.omniShards = fc.omniShards;
        rewardsGained.enhanceStones = fc.enhanceStones || 0;
        rewardsGained.arcaneDust = fc.arcaneDust || 0;
        rewardsGained.blueprints = fc.blueprints;
        rewardsGained.accessoryShards = fc.accessoryShards;

        if (rewardsGained.petExp > 0 && battlePlayerHeroIds.length > 0) {
          rewardsGained.petExpResults = saveManager.grantPartyExp(battlePlayerHeroIds, rewardsGained.petExp, {
            koHeroIds: battleKoHeroIds,
            applyTeamSynergy: true,
          });
        }

        if (isHard) {
          saveManager.recordHardStageClear(stageId, stars, {
            gold: rewardsGained.gold,
            food: 0,
            crystals: rewardsGained.crystals,
            warmth: rewardsGained.warmth,
            enhanceStones: rewardsGained.enhanceStones || undefined,
            arcaneDust: rewardsGained.arcaneDust || undefined,
            blueprints: rewardsGained.blueprints,
            accessoryShards: rewardsGained.accessoryShards,
            omniShards: rewardsGained.omniShards,
          });
        } else {
          // บันทึกผ่านด่าน พร้อมปลดล็อกด่านถัดไป
          saveManager.recordStageClear(stageId, stars, {
            gold: rewardsGained.gold,
            food: 0,
            crystals: rewardsGained.crystals,
            warmth: rewardsGained.warmth,
            egg: rewardsGained.egg,
            eggCount: rewardsGained.eggCount || undefined,
            enhanceStones: rewardsGained.enhanceStones || undefined,
            arcaneDust: rewardsGained.arcaneDust || undefined,
            blueprints: rewardsGained.blueprints,
            accessoryShards: rewardsGained.accessoryShards,
            unlockedNextStageId: stage.nextStageId || undefined,
          });

          if (rewardsGained.skillBook) {
            saveManager.addSkillBook(rewardsGained.skillBook);
          }
          if (rewardsGained.shards) {
            for (const [hId, count] of Object.entries(rewardsGained.shards)) {
              saveManager.addShards(hId, count);
            }
          }

          // บันทึกคัทซีนจบบทที่รอเปิดชมทันทีเมื่อเคลียร์ด่าน 10 (บอสใหญ่ประจำบท) ครั้งแรก
          const chapterStages = this.getStagesByChapter(stage.chapter);
          const lastStageInChapter = chapterStages[chapterStages.length - 1];
          const isChapterFinalStage = Boolean(
            stage.stageNumber === 10 ||
              stage.isBossStage ||
              (lastStageInChapter && lastStageInChapter.id === stage.id)
          );
          if (isChapterFinalStage) {
            saveManager.setPendingChapterEndingCutscene(
              stage.chapter,
              stage.id,
              stage.nextStageId || null
            );
          }
        }
      } else {
        // รางวัลดรอปซ้ำ (Repeat Clear)
        const rc = stage.rewards.repeatClear;
        const rawGold = rc.gold || 0;
        const rawExp = rc.food || 0;
        rewardsGained.gold = Math.round(rawGold * (1 + codexDropBonus.goldPct / 100));
        rewardsGained.petExp = Math.round(rawExp * (1 + codexDropBonus.foodPct / 100));
        rewardsGained.food = 0;

        if (rewardsGained.petExp > 0 && battlePlayerHeroIds.length > 0) {
          rewardsGained.petExpResults = saveManager.grantPartyExp(battlePlayerHeroIds, rewardsGained.petExp, {
            koHeroIds: battleKoHeroIds,
            applyTeamSynergy: true,
          });
        }

        if (rc.elementStone && rc.elementStoneChance && Math.random() < rc.elementStoneChance) {
          rewardsGained.elementStone = rc.elementStone;
          saveManager.addElementStone(rc.elementStone, 1);
        }
        if (rc.enhanceStones && (!rc.enhanceStonesChance || Math.random() < rc.enhanceStonesChance)) {
          rewardsGained.enhanceStones = rc.enhanceStones;
        }
        if (rc.arcaneDust && (!rc.arcaneDustChance || Math.random() < rc.arcaneDustChance)) {
          rewardsGained.arcaneDust = rc.arcaneDust;
        }

        if (isHard) {
          saveManager.recordHardStageClear(stageId, stars, {
            gold: rewardsGained.gold,
            food: 0,
            enhanceStones: rewardsGained.enhanceStones || undefined,
            arcaneDust: rewardsGained.arcaneDust || undefined,
          });
        } else {
          saveManager.recordStageClear(stageId, stars, {
            gold: rewardsGained.gold,
            food: 0,
            enhanceStones: rewardsGained.enhanceStones || undefined,
            arcaneDust: rewardsGained.arcaneDust || undefined,
          });
        }
      }
    }

    let sideQuestUpdates: SideQuestBattleUpdate[] = [];
    if (isVictory) {
      const playerHeroIds = is2v2
        ? (session as TeamBattleSession).squadA.fighters.map((f) => f.id)
        : (session as BattleSession).teamA.fighters.map((f) => f.id);
      const defeatedEnemyIds = stage.enemies.map((e) => e.heroId);
      sideQuestUpdates = sideQuestManager.recordCampaignBattleWin({
        stageId,
        chapter: stage.chapter,
        rounds,
        stars,
        noKnockout,
        playerHeroIds,
        defeatedEnemyIds,
        isSandbox: false,
      });
    }

    return {
      stageId,
      difficulty,
      isVictory,
      stars,
      starConditions: {
        win,
        underTurns,
        noKnockout,
      },
      rounds,
      rewardsGained,
      isFirstClear,
      stage,
      sideQuestUpdates,
    };
  }

  /**
   * ตรวจสอบและรีเซ็ตโควต้าล้างด่านเนื้อเรื่องประจำวัน (ตัดรอบ 04:00 น. เวลาท้องถิ่น)
   */
  public ensureSweepReset(now: Date = new Date()): CampaignSweepProgressData {
    const save = saveManager.getData();
    const dailyKey = getDailyResetKey(now);
    if (!save.campaignSweepProgress) {
      save.campaignSweepProgress = {
        dailyKey,
        dailyUsedTotal: 0,
        dailyUsedByStage: {},
      };
      saveManager.save();
      return save.campaignSweepProgress;
    }
    const prog = save.campaignSweepProgress;
    if (!prog.dailyUsedByStage) prog.dailyUsedByStage = {};
    if (prog.dailyKey !== dailyKey) {
      prog.dailyKey = dailyKey;
      prog.dailyUsedTotal = 0;
      prog.dailyUsedByStage = {};
      saveManager.save();
    }
    return prog;
  }

  /**
   * ดึงสถานะโควต้าล้างด่านรวมประจำวัน (5 ครั้ง/วัน) + รายด่าน (สูงสุด 2 ครั้ง/ด่าน/วัน) + ตั๋วล้างด่านในคลัง
   * ใช้โควต้าร่วมกันระหว่าง Normal และ Hard Mode เพื่อคุมเพดานเศรษฐกิจ 100%
   */
  public getSweepQuotaInfo(
    stageId?: string,
    now: Date = new Date(),
    difficulty: CampaignDifficulty = 'normal'
  ): CampaignSweepQuotaInfo {
    const prog = this.ensureSweepReset(now);
    const save = saveManager.getData();
    const freeUsed = Math.min(CAMPAIGN_SWEEP_DAILY_FREE_LIMIT, prog.dailyUsedTotal || 0);
    const freeRemaining = Math.max(0, CAMPAIGN_SWEEP_DAILY_FREE_LIMIT - freeUsed);
    const tickets = save.inventory.campaignSweepTickets || 0;

    const stars = stageId
      ? (difficulty === 'hard' ? saveManager.getHardStageStars(stageId) : saveManager.getStageStars(stageId))
      : 0;
    const isThreeStarred = stars >= CAMPAIGN_SWEEP_MIN_STARS;
    const stageUsed = stageId ? prog.dailyUsedByStage[stageId] || 0 : 0;
    const stageRemaining = Math.max(0, CAMPAIGN_SWEEP_STAGE_DAILY_LIMIT - stageUsed);
    const totalPoolAvailable = freeRemaining + tickets;
    const maxSweepNow = isThreeStarred ? Math.min(stageRemaining, totalPoolAvailable) : 0;

    let blockedReason: string | undefined;
    if (stageId && !isThreeStarred) {
      blockedReason = difficulty === 'hard'
        ? 'ต้องผ่านด่านนี้ในโหมดยากให้ครบ 3 ดาว (🔥🔥🔥) ก่อนจึงจะล้างด่านโหมดยากได้'
        : 'ต้องผ่านด่านนี้ให้ครบ 3 ดาว (⭐⭐⭐) ก่อนจึงจะล้างด่านได้';
    } else if (stageId && stageRemaining <= 0) {
      blockedReason = `วันนี้ล้างด่านนี้ครบ ${CAMPAIGN_SWEEP_STAGE_DAILY_LIMIT}/${CAMPAIGN_SWEEP_STAGE_DAILY_LIMIT} ครั้งแล้ว (เลือกด่าน 3 ดาวอื่นได้)`;
    } else if (totalPoolAvailable <= 0) {
      blockedReason = `ใช้โควต้าฟรีครบ ${CAMPAIGN_SWEEP_DAILY_FREE_LIMIT}/${CAMPAIGN_SWEEP_DAILY_FREE_LIMIT} แล้ว • ซื้อตั๋วล้างด่าน (15💎) ในร้านพรีเมียมได้วันละ 2 ใบ`;
    }

    return {
      freeUsed,
      freeRemaining,
      freeLimit: CAMPAIGN_SWEEP_DAILY_FREE_LIMIT,
      stageUsed,
      stageRemaining,
      stageLimit: CAMPAIGN_SWEEP_STAGE_DAILY_LIMIT,
      tickets,
      stars,
      isThreeStarred,
      maxSweepNow,
      willUseTicketNext: freeRemaining <= 0 && tickets > 0,
      canSweep: maxSweepNow > 0,
      blockedReason,
    };
  }

  /**
   * กวาดล้างด่านด่วน (Campaign Stage Sweep) สำหรับด่านที่ได้ 3 ดาวแล้ว (รองรับ Normal และ Hard Mode โดยแชร์โควต้าเดียวกัน)
   */
  public sweepStage(
    stageId: string,
    requestedCount = 1,
    now: Date = new Date(),
    difficulty: CampaignDifficulty = 'normal'
  ): CampaignSweepResult {
    const stage = this.getStageForDifficulty(stageId, difficulty);
    if (!stage) {
      return {
        success: false,
        message: `ไม่พบข้อมูลด่าน ${stageId}`,
        stageId,
        sweepCount: 0,
        freeUsed: 0,
        ticketsUsed: 0,
        rewardsGained: { gold: 0, food: 0, elementStones: {}, enhanceStones: 0, arcaneDust: 0 },
        sideQuestUpdates: [],
      };
    }

    const quota = this.getSweepQuotaInfo(stageId, now, difficulty);
    if (!quota.canSweep) {
      return {
        success: false,
        message: quota.blockedReason || 'ไม่สามารถล้างด่านได้ในขณะนี้',
        stageId,
        sweepCount: 0,
        freeUsed: 0,
        ticketsUsed: 0,
        rewardsGained: { gold: 0, food: 0, elementStones: {}, enhanceStones: 0, arcaneDust: 0 },
        sideQuestUpdates: [],
      };
    }

    const runs = Math.max(1, Math.min(Math.floor(requestedCount || 1), quota.maxSweepNow));
    const prog = this.ensureSweepReset(now);
    const codexDropBonus = codexManager.getCampaignBonusDropPct();
    const rc = stage.rewards.repeatClear;
    const isHard = difficulty === 'hard';

    let freeUsed = 0;
    let ticketsUsed = 0;
    let totalGold = 0;
    let totalFood = 0;
    let totalEnh = 0;
    let totalDust = 0;
    const elementStones: Record<string, number> = {};
    const sqMap = new Map<string, SideQuestBattleUpdate>();
    const defeatedEnemyIds = stage.enemies.map((e) => e.heroId);

    for (let i = 0; i < runs; i++) {
      const curFreeLeft = Math.max(0, CAMPAIGN_SWEEP_DAILY_FREE_LIMIT - prog.dailyUsedTotal);
      if (curFreeLeft > 0) {
        prog.dailyUsedTotal += 1;
        freeUsed += 1;
      } else {
        const ok = saveManager.consumeResources({ campaignSweepTickets: 1 });
        if (!ok) break;
        ticketsUsed += 1;
      }

      prog.dailyUsedByStage[stageId] = (prog.dailyUsedByStage[stageId] || 0) + 1;

      const goldGain = Math.round((rc.gold || 0) * (1 + codexDropBonus.goldPct / 100));
      const foodGain = Math.round((rc.food || 0) * (1 + codexDropBonus.foodPct / 100));
      let enhGain = 0;
      let dustGain = 0;

      if (rc.elementStone && rc.elementStoneChance && Math.random() < rc.elementStoneChance) {
        elementStones[rc.elementStone] = (elementStones[rc.elementStone] || 0) + 1;
        saveManager.addElementStone(rc.elementStone, 1);
      }
      if (rc.enhanceStones && (!rc.enhanceStonesChance || Math.random() < rc.enhanceStonesChance)) {
        enhGain = rc.enhanceStones;
      }
      if (rc.arcaneDust && (!rc.arcaneDustChance || Math.random() < rc.arcaneDustChance)) {
        dustGain = rc.arcaneDust;
      }

      totalGold += goldGain;
      totalFood += foodGain;
      totalEnh += enhGain;
      totalDust += dustGain;

      if (isHard) {
        saveManager.recordHardStageClear(stageId, 3, {
          gold: goldGain,
          food: 0,
          enhanceStones: enhGain || undefined,
          arcaneDust: dustGain || undefined,
        });
      } else {
        saveManager.recordStageClear(stageId, 3, {
          gold: goldGain,
          food: 0,
          enhanceStones: enhGain || undefined,
          arcaneDust: dustGain || undefined,
        });
      }

      const updates = sideQuestManager.recordCampaignBattleWin({
        stageId,
        chapter: stage.chapter,
        rounds: 1,
        stars: 3,
        noKnockout: true,
        playerHeroIds: [],
        defeatedEnemyIds,
        isSandbox: false,
        isSweep: true,
      });
      for (const u of updates) {
        sqMap.set(u.questId, u);
      }
    }

    // แจก Pet EXP ให้ทีมหลักที่จัดไว้สำหรับโหมดของด่านนี้
    const saveData = saveManager.getData();
    const sweepHeroIds: string[] =
      stage.battleMode === '4v4'
        ? [saveData.activeTeam4v4?.slot0?.heroId, saveData.activeTeam4v4?.slot1?.heroId, saveData.activeTeam4v4?.slot2?.heroId, saveData.activeTeam4v4?.slot3?.heroId].filter((id): id is string => Boolean(id))
        : stage.battleMode === '3v3'
          ? [saveData.activeTeam3v3?.slot0?.heroId, saveData.activeTeam3v3?.slot1?.heroId, saveData.activeTeam3v3?.slot2?.heroId].filter((id): id is string => Boolean(id))
          : stage.battleMode === '2v2'
            ? [saveData.activeTeam2v2?.slot0?.heroId, saveData.activeTeam2v2?.slot1?.heroId].filter((id): id is string => Boolean(id))
            : [saveData.activeTeam1v1?.mainHeroId, saveData.activeTeam1v1?.backupHeroId].filter((id): id is string => Boolean(id));
    const sweepExpResults =
      totalFood > 0 && sweepHeroIds.length > 0
        ? saveManager.grantPartyExp(sweepHeroIds, totalFood, { applyTeamSynergy: true })
        : [];
    const leveledCount = sweepExpResults.filter(r => r.leveledUp).length;

    saveManager.save();
    const actualRuns = freeUsed + ticketsUsed;
    const rewardParts: string[] = [];
    if (totalGold > 0) rewardParts.push(`🪙 +${totalGold.toLocaleString()}`);
    if (totalFood > 0) rewardParts.push(`✨ +${totalFood.toLocaleString()} Pet EXP${leveledCount > 0 ? ` (🎉 LV UP ×${leveledCount})` : ''}`);
    if (totalEnh > 0) rewardParts.push(`🔨 +${totalEnh}`);
    if (totalDust > 0) rewardParts.push(`✨ +${totalDust}`);
    for (const [el, cnt] of Object.entries(elementStones)) {
      if (cnt > 0) rewardParts.push(`🔮 หินธาตุ (${el}) +${cnt}`);
    }

    const ticketNote = ticketsUsed > 0 ? ` (ใช้ตั๋ว ×${ticketsUsed})` : '';
    const modePrefix = isHard ? '🔥 [HARD] ' : '';
    return {
      success: actualRuns > 0,
      message: `⚡ ${modePrefix}ล้างด่าน ${stage.chapter}-${stage.stageNumber} สำเร็จ ×${actualRuns}${ticketNote}! ได้รับ ${rewardParts.join(' • ')}`,
      stageId,
      sweepCount: actualRuns,
      freeUsed,
      ticketsUsed,
      rewardsGained: {
        gold: totalGold,
        food: 0,
        elementStones,
        enhanceStones: totalEnh,
        arcaneDust: totalDust,
      },
      sideQuestUpdates: [...sqMap.values()],
    };
  }

  // ==========================================
  // ระบบหีบสะสมดาวประจำบท (10 / 20 / 30 ดาว • ปกติ & ยาก)
  // ==========================================

  /** นับจำนวนดาวสะสมของบทที่ระบุ (แยกตามระดับความยาก ปกติ / ยาก) */
  public getChapterStars(chapter: number, difficulty: CampaignDifficulty = 'normal'): number {
    const chStages = this.getStagesByChapter(chapter);
    return chStages.reduce((acc, st) => {
      const s = difficulty === 'hard'
        ? saveManager.getHardStageStars(st.id)
        : saveManager.getStageStars(st.id);
      return acc + s;
    }, 0);
  }

  /** ดึงนิยามและสถานะหีบสะสมดาวทั้ง 3 ระดับ (10 / 20 / 30) ของบทและระดับความยากที่ระบุ */
  public getChapterStarChests(
    chapter: number,
    difficulty: CampaignDifficulty = 'normal'
  ): ChapterStarChestStatus[] {
    const currentStars = this.getChapterStars(chapter, difficulty);
    return CHAPTER_STAR_MILESTONE_TIERS.map((tier) => {
      const key = `${difficulty}_ch${chapter}_${tier}`;
      const def = CHAPTER_STAR_CHEST_MAP.get(key);
      if (!def) {
        throw new Error(`ไม่พบข้อมูลหีบสะสมดาว ${key}`);
      }
      const isClaimed = saveManager.hasClaimedChapterStarChest(key);
      const isUnlocked = currentStars >= tier;
      return {
        def,
        currentStars,
        isUnlocked,
        isClaimed,
        canClaim: isUnlocked && !isClaimed,
      };
    });
  }

  /** นับจำนวนหีบสะสมดาวที่พร้อมกดรับ (สามารถกรองตามบทและ/หรือระดับความยากได้) */
  public getClaimableChapterStarChestCount(
    chapter?: number,
    difficulty?: CampaignDifficulty
  ): number {
    const chaptersToCheck = chapter
      ? [chapter]
      : this.chapters.filter((c) => this.isChapterUnlocked(c.chapter)).map((c) => c.chapter);
    const diffsToCheck: CampaignDifficulty[] = difficulty ? [difficulty] : ['normal', 'hard'];
    let count = 0;
    for (const ch of chaptersToCheck) {
      for (const diff of diffsToCheck) {
        const list = this.getChapterStarChests(ch, diff);
        for (const item of list) {
          if (item.canClaim) count += 1;
        }
      }
    }
    return count;
  }

  /** กดรับรางวัลหีบสะสมดาวประจำบท (รับได้ครั้งเดียวถาวรต่อหีบ) */
  public claimChapterStarChest(
    chapter: number,
    difficulty: CampaignDifficulty,
    starsRequired: ChapterStarMilestoneTier
  ): ChapterStarChestClaimResult {
    const key = `${difficulty}_ch${chapter}_${starsRequired}`;
    const def = CHAPTER_STAR_CHEST_MAP.get(key);
    if (!def) {
      return { success: false, message: 'ไม่พบข้อมูลหีบสะสมดาวที่เลือก' };
    }
    if (saveManager.hasClaimedChapterStarChest(key)) {
      return { success: false, message: `รับรางวัล${def.tierLabel} บทที่ ${chapter} ไปแล้ว`, chest: def };
    }
    const currentStars = this.getChapterStars(chapter, difficulty);
    if (currentStars < starsRequired) {
      const starUnit = difficulty === 'hard' ? '🔥' : '⭐';
      return {
        success: false,
        message: `ดาวสะสมยังไม่ครบ (มี ${currentStars}/${starsRequired} ${starUnit})`,
        chest: def,
      };
    }

    const rw = def.rewards;
    const summaryParts: string[] = [];
    const grantedSkillBooks: string[] = [];

    const bonusGoldFromFood = rw.food && rw.food > 0 ? Math.round(rw.food * 0.6) : 0;
    const totalGold = (rw.gold || 0) + bonusGoldFromFood;
    if (totalGold > 0) {
      saveManager.addGold(totalGold);
      summaryParts.push(`🪙 +${totalGold.toLocaleString()}`);
    }
    if (rw.warmth && rw.warmth > 0) {
      saveManager.addWarmth(rw.warmth);
      summaryParts.push(`🔥 +${rw.warmth}`);
    }
    if (rw.crystals && rw.crystals > 0) {
      saveManager.addCrystals(rw.crystals);
      summaryParts.push(`💎 +${rw.crystals.toLocaleString()}`);
    }
    if (rw.enhanceStones && rw.enhanceStones > 0) {
      saveManager.addEnhanceStones(rw.enhanceStones);
      summaryParts.push(`🔨 +${rw.enhanceStones}`);
    }
    if (rw.arcaneDust && rw.arcaneDust > 0) {
      saveManager.addArcaneDust(rw.arcaneDust);
      summaryParts.push(`✨ +${rw.arcaneDust}`);
    }
    if (rw.normalEggs && rw.normalEggs > 0) {
      saveManager.addEggs('normal', rw.normalEggs);
      summaryParts.push(`🥚 ไข่ธรรมดา ×${rw.normalEggs}`);
    }
    if (rw.goldEggs && rw.goldEggs > 0) {
      saveManager.addEggs('gold', rw.goldEggs);
      summaryParts.push(`🌟 ไข่ทอง ×${rw.goldEggs}`);
    }
    if (rw.expeditionCompasses && rw.expeditionCompasses > 0) {
      saveManager.addExpeditionCompasses(rw.expeditionCompasses);
      summaryParts.push(`🧭 เข็มทิศ ×${rw.expeditionCompasses}`);
    }
    if (rw.researchMagnifiers && rw.researchMagnifiers > 0) {
      saveManager.addResearchMagnifiers(rw.researchMagnifiers);
      summaryParts.push(`🔍 แว่นขยาย ×${rw.researchMagnifiers}`);
    }
    if (rw.dungeonTickets && rw.dungeonTickets > 0) {
      saveManager.addDungeonTickets(rw.dungeonTickets);
      summaryParts.push(`🗝️ ตั๋วดันเจี้ยน ×${rw.dungeonTickets}`);
    }
    if (rw.campaignSweepTickets && rw.campaignSweepTickets > 0) {
      saveManager.addCampaignSweepTickets(rw.campaignSweepTickets);
      summaryParts.push(`⚡ ตั๋วล้างด่าน ×${rw.campaignSweepTickets}`);
    }
    if (rw.omniShards) {
      for (const [rar, qty] of Object.entries(rw.omniShards)) {
        if (qty && qty > 0) {
          saveManager.addOmniShards(rar as Rarity, qty);
          summaryParts.push(`💠 เศษบริสุทธิ์ ${rar} ×${qty}`);
        }
      }
    }
    if (rw.accessoryShards) {
      for (const [shardId, qty] of Object.entries(rw.accessoryShards)) {
        if (qty && qty > 0) {
          saveManager.addAccessoryShard(shardId, qty);
          const rankLabel = shardId.endsWith('_s') ? 'S' : shardId.endsWith('_a') ? 'A' : 'B';
          summaryParts.push(`🧩 เศษประดับ ${rankLabel} ×${qty}`);
        }
      }
    }
    if (rw.randomSkillBooks && rw.randomSkillBooks > 0 && STAR_CHEST_BOOK_POOL.length > 0) {
      for (let i = 0; i < rw.randomSkillBooks; i++) {
        const pick = STAR_CHEST_BOOK_POOL[Math.floor(Math.random() * STAR_CHEST_BOOK_POOL.length)];
        saveManager.addSkillBook(pick, 1);
        grantedSkillBooks.push(pick);
      }
      const bookNames = grantedSkillBooks.map((id) => SKILL_NAME_MAP.get(id) || id).join(', ');
      summaryParts.push(`📘 คัมภีร์สกิล (${bookNames})`);
    }

    saveManager.markChapterStarChestClaimed(key);
    const rewardsSummary = summaryParts.join(' • ');
    const modeTag = difficulty === 'hard' ? ' [🔥 HARD]' : '';
    return {
      success: true,
      message: `${def.icon} เปิด${def.tierLabel} บทที่ ${chapter}${modeTag} สำเร็จ! ได้รับ ${rewardsSummary}`,
      chest: def,
      grantedSkillBooks,
      rewardsSummary,
    };
  }
}

export const campaignManager = new CampaignManager();
