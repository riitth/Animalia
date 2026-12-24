/**
 * Boss Rush Manager (🔥 กิจกรรมมหกรรมล่าบอสสะสมดาเมจ — Boss Rush: Titan Trial)
 *
 * - ทีม 3v3 ปะทะบอสยักษ์อมตะ 1 ตัว (999,999,999 HP, 10 รอบ, 3 เฟส + Stagger)
 * - ฟรี 3 รอบ/วัน (รีเซ็ต 04:00 น.) + โหมดซ้อมฟรีไม่จำกัด
 * - บอสหมุนเวียนประจำสัปดาห์ 6 ตัว (รีเซ็ตจันทร์ 04:00 น.)
 * - คะแนนสูงสุดต่อรอบ + ดาเมจสะสมรายสัปดาห์ (หีบ Milestone 5 ขั้น) + อันดับ 7 ระดับ (Bronze -> Grandmaster)
 */

import heroesData from '../data/heroes.json' with { type: 'json' };
import enemiesData from '../data/enemies.json' with { type: 'json' };
import {
  saveManager,
  type BossRushProgressData,
  type Rarity,
} from './save_manager';
import type { ElementId } from './combat';
import { getDailyResetKey, getWeeklyResetKey } from './quest_manager';
import { equipmentManager } from './equipment_manager';
import { TeamBattleSession, type GridCoord } from './team_combat';
import { resolveEnemyNatureId } from './pet_nature';
import { playerProfileManager } from './player_profile_manager';
import { wandManager } from './wand_manager';
import { codexManager } from './codex_manager';
import type { StageDefinition } from './campaign_manager';

export const BOSS_RUSH_UNLOCK_STAGE_ID = 'stage_2_10';
export const BOSS_RUSH_DAILY_LIMIT = 3;
export const BOSS_RUSH_MAX_ROUNDS = 10;
export const BOSS_RUSH_IMMORTAL_HP = 999_999_999;

export interface BossRushBossDefinition {
  id: string;
  name: string;
  title: string;
  element: ElementId;
  weakElements: ElementId[];
  level: number;
  stars: number;
  skills: string[];
  mechanicsSummary: string;
}

export const BOSS_RUSH_ROTATION: readonly BossRushBossDefinition[] = [
  {
    id: 'cerberus',
    name: 'เซอร์เบอรัสเพลิงนรก',
    title: 'สุนัขสามหัวผู้เฝ้านรก',
    element: 'fire',
    weakElements: ['water', 'light'],
    level: 36,
    stars: 4,
    skills: ['fire_l', 'fire_aoe', 'dark_l', 'catalyst_l'],
    mechanicsSummary: 'โจมตีเผาไหม้รุนแรงและเร่งเกจคลั่งในเฟสท้าย — แพ้ทางธาตุน้ำ/แสง',
  },
  {
    id: 'leviathan',
    name: 'เลเวียธานมหาสมุทร',
    title: 'จ้าวอสูรคลื่นยักษ์บรรพกาล',
    element: 'water',
    weakElements: ['lightning', 'plant'],
    level: 36,
    stars: 4,
    skills: ['water_l', 'water_m1', 'ice_l', 'defense_s'],
    mechanicsSummary: 'สึนามิหมู่และแช่แข็งแนวหน้า — แพ้ทางธาตุสายฟ้า/พืช',
  },
  {
    id: 'garuda',
    name: 'พญาครุฑเวหาอัสนี',
    title: 'เทพอสูรแห่งสายลมและคริติคอล',
    element: 'wind',
    weakElements: ['earth', 'ice'],
    level: 36,
    stars: 4,
    skills: ['wind_l', 'wind_aoe', 'lightning_l', 'catalyst_s'],
    mechanicsSummary: 'ความเร็วสูงและฟันกวาดทั้งทีม — แพ้ทางธาตุดิน/น้ำแข็ง',
  },
  {
    id: 'xuanwu',
    name: 'เสวียนอู่ปราการศิลา',
    title: 'เต่ามังกรเกราะเหล็กนิรันดร์',
    element: 'earth',
    weakElements: ['plant', 'water'],
    level: 36,
    stars: 4,
    skills: ['earth_l', 'earth_m1', 'defense_s', 'metal_m1'],
    mechanicsSummary: 'DEF สูงมาก ควรนำตัวเจาะเกราะ (Armor Break) และตัวตีรัวมาเร่ง Stagger — แพ้ธาตุพืช/น้ำ',
  },
  {
    id: 'fenrir',
    name: 'เฟนรีร์หมาป่าเหมันต์',
    title: 'หมาป่ากลืนตะวันแห่งเหมันต์',
    element: 'ice',
    weakElements: ['fire', 'metal'],
    level: 36,
    stars: 4,
    skills: ['ice_l', 'ice_aoe', 'dark_s', 'martial_l'],
    mechanicsSummary: 'แช่แข็งและกัดทะลวงแนวหน้า — แพ้ทางธาตุไฟ/โลหะ',
  },
  {
    id: 'void_king_awakening',
    name: 'ราชาแห่งความว่างเปล่า',
    title: 'จอมราชันย์มิติสุญญากาศ',
    element: 'neutral',
    weakElements: ['light', 'psychic'],
    level: 40,
    stars: 5,
    skills: ['dark_aoe', 'psychic_aoe', 'secret_m3', 'catalyst_l'],
    mechanicsSummary: 'ความเสียหายมหาศาลทุกเฟส ทดสอบความอึดและทีมสมดุล — แพ้ทางธาตุแสง/จิต',
  },
];

export interface BossRushRewardBundle {
  gold?: number;
  food?: number;
  crystals?: number;
  warmth?: number;
  enhanceStones?: number;
  arcaneDust?: number;
  randomSkillBooks?: number;
  normalEggs?: number;
  goldEggs?: number;
  dungeonTickets?: number;
  expeditionCompasses?: number;
  researchMagnifiers?: number;
  omniShards?: Partial<Record<Rarity, number>>;
}

export interface BossRushMilestoneDef {
  id: string;
  targetDamage: number;
  title: string;
  rewards: BossRushRewardBundle;
  rewardSummary: string;
}

export const BOSS_RUSH_MILESTONES: readonly BossRushMilestoneDef[] = [
  {
    id: 'br_ms_1',
    targetDamage: 20_000,
    title: 'ขั้นที่ 1 (20K)',
    rewards: { gold: 3000, warmth: 10, expeditionCompasses: 1 },
    rewardSummary: '🪙 3,000 + 🔥 พลังอบอุ่น 10 + 🧭 เข็มทิศ 1',
  },
  {
    id: 'br_ms_2',
    targetDamage: 60_000,
    title: 'ขั้นที่ 2 (60K)',
    rewards: { enhanceStones: 10, arcaneDust: 15, researchMagnifiers: 1 },
    rewardSummary: '🔨 หินเสริม 10 + ✨ ผงมนตรา 15 + 🔍 แว่นขยาย 1',
  },
  {
    id: 'br_ms_3',
    targetDamage: 150_000,
    title: 'ขั้นที่ 3 (150K)',
    rewards: { randomSkillBooks: 2, warmth: 15, expeditionCompasses: 2 },
    rewardSummary: '📘 คัมภีร์สกิลสุ่ม 2 + 🔥 พลังอบอุ่น 15 + 🧭 เข็มทิศ 2',
  },
  {
    id: 'br_ms_4',
    targetDamage: 350_000,
    title: 'ขั้นที่ 4 (350K)',
    rewards: { enhanceStones: 15, arcaneDust: 25, omniShards: { A: 5 } },
    rewardSummary: '🔨 15 + ✨ 25 + 💎 เศษบริสุทธิ์ A ×5',
  },
  {
    id: 'br_ms_5',
    targetDamage: 750_000,
    title: 'ขั้นที่ 5 (750K)',
    rewards: { crystals: 60, dungeonTickets: 1, omniShards: { S: 2 } },
    rewardSummary: '💎 60 + 🎟️ ตั๋วดันเจี้ยน 1 + 💎 เศษบริสุทธิ์ S ×2',
  },
];

export interface BossRushRankTierDef {
  id: string;
  name: string;
  icon: string;
  minScore: number;
  rewards: BossRushRewardBundle;
  rewardSummary: string;
}

export const BOSS_RUSH_RANK_TIERS: readonly BossRushRankTierDef[] = [
  {
    id: 'bronze',
    name: 'Bronze',
    icon: '🥉',
    minScore: 3_000,
    rewards: { gold: 4000, crystals: 40, omniShards: { B: 5 } },
    rewardSummary: '🪙 4,000 + 💎 40 + เศษบริสุทธิ์ B ×5',
  },
  {
    id: 'silver',
    name: 'Silver',
    icon: '🥈',
    minScore: 12_000,
    rewards: { gold: 6500, crystals: 60, omniShards: { A: 3 }, normalEggs: 1 },
    rewardSummary: '🪙 6,500 + 💎 60 + เศษ A ×3 + 🥚 ไข่ธรรมดา 1',
  },
  {
    id: 'gold',
    name: 'Gold',
    icon: '🥇',
    minScore: 35_000,
    rewards: { gold: 10_000, crystals: 90, omniShards: { A: 5 }, normalEggs: 2 },
    rewardSummary: '🪙 10,000 + 💎 90 + เศษ A ×5 + 🥚 ไข่ธรรมดา 2',
  },
  {
    id: 'platinum',
    name: 'Platinum',
    icon: '💠',
    minScore: 80_000,
    rewards: { gold: 14_000, crystals: 130, omniShards: { S: 2 }, dungeonTickets: 1 },
    rewardSummary: '🪙 14,000 + 💎 130 + เศษ S ×2 + 🎟️ ตั๋ว 1',
  },
  {
    id: 'diamond',
    name: 'Diamond',
    icon: '💎',
    minScore: 160_000,
    rewards: { gold: 19_000, crystals: 170, omniShards: { S: 4 }, dungeonTickets: 2 },
    rewardSummary: '🪙 19,000 + 💎 170 + เศษ S ×4 + 🎟️ ตั๋ว 2',
  },
  {
    id: 'master',
    name: 'Master',
    icon: '🔥',
    minScore: 280_000,
    rewards: { gold: 24_000, crystals: 220, omniShards: { SS: 1, S: 3 }, dungeonTickets: 2 },
    rewardSummary: '🪙 24,000 + 💎 220 + 👑 เศษ SS ×1 + เศษ S ×3 + 🎟️ ตั๋ว 2',
  },
  {
    id: 'grandmaster',
    name: 'Grandmaster',
    icon: '👑',
    minScore: 450_000,
    rewards: { gold: 30_000, crystals: 280, omniShards: { SS: 2 }, goldEggs: 1 },
    rewardSummary: '🪙 30,000 + 💎 280 + 👑 เศษ SS ×2 + 🥚 ไข่ทอง 1',
  },
];

export type BossRushGrade = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export interface BossRushScoreBreakdown {
  totalDamage: number;
  survivingAllies: number;
  totalAllies: number;
  completedFullRounds: boolean;
  survivalBonusPct: number;
  weakElementHeroCount: number;
  elementBonusPct: number;
  finalScore: number;
  grade: BossRushGrade;
  perRunGold: number;
  perRunFood: number;
}

export interface BossRushRunResult extends BossRushScoreBreakdown {
  boss: BossRushBossDefinition;
  roundsCompleted: number;
  staggerTriggers: number;
  isPractice: boolean;
  isNewBestScore: boolean;
  previousBestScore: number;
  newBestScore: number;
  newWeeklyCumulativeDamage: number;
  rankTier: BossRushRankTierDef | null;
}

export interface BossRushLeaderboardRow {
  rank: number;
  name: string;
  score: number;
  tier: BossRushRankTierDef | null;
  isPlayer: boolean;
}

const HERO_META_MAP = new Map(
  [...(heroesData as any).heroes, ...(enemiesData as any).enemies].map((h: any) => [h.id, h])
);

function hashWeek(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getBossRushRankTier(score: number): BossRushRankTierDef | null {
  let matched: BossRushRankTierDef | null = null;
  for (const tier of BOSS_RUSH_RANK_TIERS) {
    if (score >= tier.minScore) matched = tier;
  }
  return matched;
}

/**
 * คำนวณคะแนน Boss Rush:
 * FinalScore = TotalDamage * (1 + SurvivalBonus + ElementBonus)
 */
export function computeBossRushScore(params: {
  totalDamage: number;
  survivingAllies: number;
  totalAllies: number;
  completedFullRounds: boolean;
  weakElementHeroCount: number;
}): BossRushScoreBreakdown {
  const dmg = Math.max(0, Math.round(params.totalDamage));
  const survivalBonusPct = params.completedFullRounds
    ? params.survivingAllies >= 3
      ? 15
      : params.survivingAllies === 2
      ? 10
      : params.survivingAllies === 1
      ? 5
      : 0
    : 0;
  const elementBonusPct = Math.min(15, Math.max(0, params.weakElementHeroCount) * 5);
  const finalScore = Math.round(dmg * (1 + (survivalBonusPct + elementBonusPct) / 100));

  let grade: BossRushGrade = 'D';
  let perRunGold = 1000;
  let perRunFood = 500;
  if (finalScore >= 450_000) {
    grade = 'SSS';
    perRunGold = 2500;
    perRunFood = 1200;
  } else if (finalScore >= 250_000) {
    grade = 'SS';
    perRunGold = 2200;
    perRunFood = 1050;
  } else if (finalScore >= 120_000) {
    grade = 'S';
    perRunGold = 1900;
    perRunFood = 900;
  } else if (finalScore >= 50_000) {
    grade = 'A';
    perRunGold = 1650;
    perRunFood = 800;
  } else if (finalScore >= 20_000) {
    grade = 'B';
    perRunGold = 1400;
    perRunFood = 700;
  } else if (finalScore >= 6_000) {
    grade = 'C';
    perRunGold = 1200;
    perRunFood = 600;
  }

  return {
    totalDamage: dmg,
    survivingAllies: params.survivingAllies,
    totalAllies: params.totalAllies,
    completedFullRounds: params.completedFullRounds,
    survivalBonusPct,
    weakElementHeroCount: params.weakElementHeroCount,
    elementBonusPct,
    finalScore,
    grade,
    perRunGold,
    perRunFood,
  };
}

function grantBundleRewards(bundle: BossRushRewardBundle): void {
  if (bundle.gold) saveManager.addGold(bundle.gold);
  if (bundle.food) saveManager.addFood(bundle.food);
  if (bundle.crystals) saveManager.addCrystals(bundle.crystals);
  if (bundle.warmth) saveManager.addWarmth(bundle.warmth);
  if (bundle.enhanceStones) saveManager.addEnhanceStones(bundle.enhanceStones);
  if (bundle.arcaneDust) saveManager.addArcaneDust(bundle.arcaneDust);
  if (bundle.normalEggs) saveManager.addEggs('normal', bundle.normalEggs);
  if (bundle.goldEggs) saveManager.addEggs('gold', bundle.goldEggs);
  if (bundle.dungeonTickets) saveManager.addDungeonTickets(bundle.dungeonTickets);
  if (bundle.expeditionCompasses) saveManager.addExpeditionCompasses(bundle.expeditionCompasses);
  if (bundle.researchMagnifiers) saveManager.addResearchMagnifiers(bundle.researchMagnifiers);
  if (bundle.omniShards) {
    for (const [rar, cnt] of Object.entries(bundle.omniShards)) {
      if (cnt && cnt > 0) saveManager.addOmniShards(rar as Rarity, cnt);
    }
  }
  if (bundle.randomSkillBooks && bundle.randomSkillBooks > 0) {
    const fallbackBooks = ['fire_m1', 'water_m1', 'wind_m1', 'earth_m1', 'martial_m1', 'defense_s'];
    for (let i = 0; i < bundle.randomSkillBooks; i++) {
      const skId = fallbackBooks[Math.floor(Math.random() * fallbackBooks.length)];
      saveManager.addSkillBook(skId, 1);
    }
  }
}

export class BossRushManager {
  private static instance: BossRushManager;

  public static getInstance(): BossRushManager {
    if (!BossRushManager.instance) {
      BossRushManager.instance = new BossRushManager();
    }
    return BossRushManager.instance;
  }

  public isUnlocked(): boolean {
    return saveManager.isStageCleared(BOSS_RUSH_UNLOCK_STAGE_ID);
  }

  public getCurrentBoss(now: Date = new Date()): BossRushBossDefinition {
    const weekKey = getWeeklyResetKey(now);
    const idx = hashWeek(`boss_rush#${weekKey}`) % BOSS_RUSH_ROTATION.length;
    return BOSS_RUSH_ROTATION[idx];
  }

  public ensureReset(now: Date = new Date()): BossRushProgressData {
    const save = saveManager.getData();
    const dailyKey = getDailyResetKey(now);
    const weeklyKey = getWeeklyResetKey(now);

    if (!save.bossRushProgress) {
      save.bossRushProgress = {
        dailyKey,
        weeklyKey,
        runsUsedToday: 0,
        bestWeeklyScore: 0,
        weeklyCumulativeDamage: 0,
        claimedMilestoneIds: [],
        pendingSettlement: null,
      };
      saveManager.save();
      return save.bossRushProgress;
    }

    const prog = save.bossRushProgress;
    let dirty = false;

    if (prog.dailyKey !== dailyKey) {
      prog.dailyKey = dailyKey;
      prog.runsUsedToday = 0;
      dirty = true;
    }

    if (prog.weeklyKey !== weeklyKey) {
      const prevWeekKey = prog.weeklyKey;
      const prevScore = prog.bestWeeklyScore || 0;
      const tier = getBossRushRankTier(prevScore);
      if (prevScore > 0 && tier && !prog.pendingSettlement) {
        const prevIdx = hashWeek(`boss_rush#${prevWeekKey}`) % BOSS_RUSH_ROTATION.length;
        prog.pendingSettlement = {
          weekKey: prevWeekKey,
          bossName: BOSS_RUSH_ROTATION[prevIdx].name,
          bestScore: prevScore,
          rankTierId: tier.id,
        };
      }
      prog.weeklyKey = weeklyKey;
      prog.bestWeeklyScore = 0;
      prog.weeklyCumulativeDamage = 0;
      prog.claimedMilestoneIds = [];
      dirty = true;
    }

    if (!Array.isArray(prog.claimedMilestoneIds)) {
      prog.claimedMilestoneIds = [];
      dirty = true;
    }

    if (dirty) saveManager.save();
    return prog;
  }

  public getRemainingRunsToday(now: Date = new Date()): number {
    const prog = this.ensureReset(now);
    return Math.max(0, BOSS_RUSH_DAILY_LIMIT - (prog.runsUsedToday || 0));
  }

  public canStartOfficialRun(now: Date = new Date()): { canStart: boolean; reason?: string } {
    if (!this.isUnlocked()) {
      return { canStart: false, reason: 'ต้องผ่านด่าน 2-10 ก่อนจึงจะปลดล็อกกิจกรรม Boss Rush' };
    }
    if (this.getRemainingRunsToday(now) <= 0) {
      return { canStart: false, reason: 'ใช้สิทธิ์ลงท้าทายครบ 3/3 รอบวันนี้แล้ว (สามารถเข้าโหมดซ้อมฟรีได้)' };
    }
    return { canStart: true };
  }

  /** แปลงข้อมูลบอสประจำสัปดาห์เป็น StageDefinition เพื่อเปิดหน้าจัดทัพ 3v3 ก่อนสู้ (Stage Briefing Modal) */
  public toStageBriefingDefinition(
    options: { isPractice?: boolean; now?: Date } = {}
  ): StageDefinition {
    const now = options.now || new Date();
    const isPractice = Boolean(options.isPractice);
    const boss = this.getCurrentBoss(now);

    return {
      id: `boss_rush_${boss.id}_${isPractice ? 'practice' : 'official'}`,
      chapter: 10,
      stageNumber: 1,
      name: `${boss.name} (${boss.title})`,
      nameEn: isPractice ? 'Boss Rush Practice (3v3)' : 'Boss Rush Titan Trial (3v3)',
      description: boss.mechanicsSummary,
      battleMode: '3v3',
      recommendedLevel: boss.level,
      isBossStage: true,
      tutorialTopic: isPractice
        ? '🧪 โหมดซ้อมล่าบอส 3v3 (ฟรี ไม่หักโควต้ารายวัน)'
        : '🔥 กติกา Boss Rush 3v3 ปะทะบอสยักษ์อมตะ (10 รอบ)',
      tutorialGuide: [
        `🎯 จุดอ่อนบอส: ${boss.mechanicsSummary}`,
        '🛡️ ภูมิคุ้มกันบอสยักษ์: บอสป้องกันสถานะผิดปกติและดีบัฟทุกชนิด 100%',
        '☯️ โบนัสธาตุชนะทาง: ฮีโร่ที่ตรงธาตุแพ้ทางบอสเพิ่มคะแนนรวม +5% ต่อตัว (สูงสุด +15%)',
        '⚡ เฟส 2 (รอบ 4–6) บอส ATK +20% — ระดมโจมตีบอสสะสมครบ 6 ครั้งเพื่อเกิด 💥 Stagger (รับดาเมจ ×1.35!)',
        '💀 เฟส 3 (รอบ 7–10) บอส ATK +45% — ยืนหยัดรอดชีวิตครบ 10 รอบรับโบนัสคะแนน +15%',
        isPractice
          ? '🧪 โหมดซ้อม: ทดลองจัดทีมและตำแหน่งแถว หน้า/กลาง/หลัง ได้ไม่จำกัด ไม่เสียสิทธิ์รายวัน'
          : '🎁 จบรอบรับทอง 1,500–2,800 + เสบียง 900–1,600 ตามเกรด และสะสมดาเมจปลดหีบประจำสัปดาห์',
      ],
      storyDialogue: {
        intro: `${boss.name} คำรามกึกก้อง! จัดทัพ 3v3 วางแถว หน้า / กลาง / หลัง ให้พร้อมเพื่อทำดาเมจสูงสุดใน 10 รอบ!`,
        victory: `จบศึกปะทะ ${boss.name}!`,
      },
      enemies: [
        {
          heroId: boss.id,
          level: boss.level,
          stars: boss.stars,
          row: 'front',
          col: 1,
          customSkills: [...boss.skills],
        },
      ],
      rewards: {
        firstClear: isPractice ? {} : { gold: 2800, food: 1600 },
        repeatClear: isPractice ? {} : { gold: 1800, food: 1100 },
      },
      nextStageId: null,
    };
  }

  /** สร้างทีม 3v3 ของผู้เล่น + บอสยักษ์อมตะประจำสัปดาห์ */
  public createBossRushBattleSession(options: { isPractice?: boolean; now?: Date } = {}): {
    session: TeamBattleSession;
    boss: BossRushBossDefinition;
    isPractice: boolean;
  } {
    const now = options.now || new Date();
    const boss = this.getCurrentBoss(now);
    const save = saveManager.getData();
    const ownedIds = Object.keys(save.ownedHeroes);

    const t3 = save.activeTeam3v3;
    const rawSlots: Array<{ heroId: string; row: 'front' | 'mid' | 'back'; col: number }> = [
      {
        heroId: t3?.slot0?.heroId || save.activeTeam2v2?.slot0?.heroId || ownedIds[0] || 'rooster',
        row: (t3?.slot0?.row as any) || 'front',
        col: t3?.slot0?.col ?? 1,
      },
      {
        heroId: t3?.slot1?.heroId || save.activeTeam2v2?.slot1?.heroId || ownedIds[1] || ownedIds[0] || 'cat',
        row: (t3?.slot1?.row as any) || 'mid',
        col: t3?.slot1?.col ?? 1,
      },
      {
        heroId: t3?.slot2?.heroId || ownedIds[2] || ownedIds[0] || 'buffalo',
        row: (t3?.slot2?.row as any) || 'back',
        col: t3?.slot2?.col ?? 1,
      },
    ];

    // กันกรณีฮีโร่ซ้ำกันเมื่อผู้เล่นยังปลดไม่ครบ
    const seen = new Set<string>();
    const squadSlots = rawSlots.map((s) => {
      if (!seen.has(s.heroId)) {
        seen.add(s.heroId);
        return s;
      }
      const alt = ownedIds.find((id) => !seen.has(id));
      if (alt) {
        seen.add(alt);
        return { ...s, heroId: alt };
      }
      return s;
    });

    const teamAHeroIds = squadSlots.map((s) => s.heroId);
    const teamAPositions: GridCoord[] = squadSlots.map((s) => ({ row: s.row, col: s.col }));
    const teamALevels = teamAHeroIds.map((id) => save.ownedHeroes[id]?.level || 1);
    const teamAStars = teamAHeroIds.map((id) => save.ownedHeroes[id]?.stars || 1);
    const customSkillsA = teamAHeroIds.map((id) => {
      const skills = save.ownedHeroes[id]?.customSkills;
      if (skills && skills.length > 0) return skills;
      return (HERO_META_MAP.get(id)?.defaultSkills || ['martial_s']) as string[];
    });
    const skillLevelsA: Record<string, number> = {};
    for (const list of customSkillsA) {
      for (const skId of list) {
        skillLevelsA[skId] = saveManager.getSkillLevel(skId);
      }
    }
    const accessoryStatsA = teamAHeroIds.map((id) =>
      equipmentManager.getHeroEquippedStats(id, save)
    );

    codexManager.registerSeenHero(boss.id);

    const session = new TeamBattleSession(teamAHeroIds, [boss.id], {
      bossRushMode: true,
      bossRushMaxRounds: BOSS_RUSH_MAX_ROUNDS,
      bossRushBossHp: BOSS_RUSH_IMMORTAL_HP,
      teamAPositions,
      teamBPositions: [{ row: 'front', col: 1 }],
      teamALevels,
      teamAStars,
      customSkillsA,
      skillLevelsA,
      accessoryStatsA,
      teamANatures: teamAHeroIds.map(id => saveManager.getHeroNature(id)),
      teamANatureLevels: teamAHeroIds.map(id => saveManager.getHeroNatureLevel(id)),
      teamAAbilityLevels: teamAHeroIds.map(id => saveManager.getHeroAbilityLevel(id)),
      teamARebirths: teamAHeroIds.map(id => saveManager.getHeroRebirthCount(id)),
      playerProfileCombatBonuses: playerProfileManager.getCombinedBonuses(),
      teamAHeldItems: saveManager.resolveTeamHeldItemsForBattle(teamAHeroIds),
      teamAWandState: wandManager.createBattleWandState(),
      teamBNatures: [
        resolveEnemyNatureId({
          heroId: boss.id,
          role: (boss as any).role,
          mode: 'boss_rush',
          isBoss: true,
        }),
      ],
      teamBLevels: [boss.level],
      teamBStars: [boss.stars],
      customSkillsB: [boss.skills],
      aiIqA: 3,
      aiIqB: 3,
      battleStanceA: saveManager.getBattleStance(),
      enableTribeResonance: true,
    });

    return {
      session,
      boss,
      isPractice: Boolean(options.isPractice),
    };
  }

  /** บันทึกผลและแจกรางวัลหลังจบรอบ Boss Rush */
  public recordRunResult(
    session: TeamBattleSession,
    options: { isPractice?: boolean; now?: Date } = {}
  ): BossRushRunResult {
    const now = options.now || new Date();
    const isPractice = Boolean(options.isPractice);
    if (!isPractice && session.consumedHeldItems && session.consumedHeldItems.length > 0) {
      saveManager.applyConsumedBattleItems(session.consumedHeldItems);
    }
    const prog = this.ensureReset(now);
    const boss = this.getCurrentBoss(now);

    const totalAllies = session.squadA.fighters.length;
    const survivingAllies = session.squadA.fighters.filter((f) => f.hp > 0).length;
    const completedFullRounds = survivingAllies > 0 && session.round >= BOSS_RUSH_MAX_ROUNDS;
    const weakSet = new Set<string>(boss.weakElements);
    const weakElementHeroCount = session.squadA.fighters.filter((f) =>
      weakSet.has(f.element)
    ).length;

    const breakdown = computeBossRushScore({
      totalDamage: session.bossRushTotalDamage,
      survivingAllies,
      totalAllies,
      completedFullRounds,
      weakElementHeroCount,
    });

    const previousBestScore = prog.bestWeeklyScore || 0;
    let isNewBestScore = false;

    if (!isPractice) {
      prog.runsUsedToday = (prog.runsUsedToday || 0) + 1;
      prog.weeklyCumulativeDamage = (prog.weeklyCumulativeDamage || 0) + breakdown.totalDamage;
      if (breakdown.finalScore > previousBestScore) {
        prog.bestWeeklyScore = breakdown.finalScore;
        isNewBestScore = true;
      }
      saveManager.addGold(breakdown.perRunGold);
      if (breakdown.perRunFood > 0) {
        const brHeroIds = session.squadA.fighters.map(f => f.id);
        const brKoIds = session.squadA.fighters.filter(f => f.hp <= 0).map(f => f.id);
        saveManager.grantPartyExp(brHeroIds, breakdown.perRunFood, { koHeroIds: brKoIds, applyTeamSynergy: true });
      }
      saveManager.save();
    }

    const newBestScore = isPractice ? previousBestScore : prog.bestWeeklyScore;
    return {
      ...breakdown,
      boss,
      roundsCompleted: session.round,
      staggerTriggers: session.bossRushStaggerTriggers,
      isPractice,
      isNewBestScore,
      previousBestScore,
      newBestScore,
      newWeeklyCumulativeDamage: prog.weeklyCumulativeDamage,
      rankTier: getBossRushRankTier(newBestScore),
    };
  }

  /** กดรับหีบดาเมจสะสมรายสัปดาห์ */
  public claimMilestone(milestoneId: string, now: Date = new Date()): {
    success: boolean;
    message: string;
  } {
    const prog = this.ensureReset(now);
    const def = BOSS_RUSH_MILESTONES.find((m) => m.id === milestoneId);
    if (!def) return { success: false, message: 'ไม่พบหีบดาเมจสะสมนี้' };
    if (prog.claimedMilestoneIds.includes(milestoneId)) {
      return { success: false, message: 'กดรับรางวัลขั้นนี้ไปแล้ว' };
    }
    if (prog.weeklyCumulativeDamage < def.targetDamage) {
      return {
        success: false,
        message: `ดาเมจสะสมยังไม่ถึง ${def.targetDamage.toLocaleString()}`,
      };
    }

    prog.claimedMilestoneIds.push(milestoneId);
    grantBundleRewards(def.rewards);
    saveManager.save();
    return {
      success: true,
      message: `รับรางวัล ${def.title} สำเร็จ! (${def.rewardSummary})`,
    };
  }

  /** กดรับรางวัลสรุปอันดับประจำสัปดาห์ก่อนหน้า */
  public claimWeeklySettlement(now: Date = new Date()): {
    success: boolean;
    message: string;
    tier?: BossRushRankTierDef;
  } {
    const prog = this.ensureReset(now);
    const pending = prog.pendingSettlement;
    if (!pending) {
      return { success: false, message: 'ไม่มีรางวัลสรุปอันดับประจำสัปดาห์ที่รอรับ' };
    }
    const tier =
      BOSS_RUSH_RANK_TIERS.find((t) => t.id === pending.rankTierId) ||
      BOSS_RUSH_RANK_TIERS[0];

    grantBundleRewards(tier.rewards);
    prog.pendingSettlement = null;
    saveManager.save();
    return {
      success: true,
      message: `รับรางวัลสรุปอันดับ ${tier.icon} ${tier.name} สำเร็จ! (${tier.rewardSummary})`,
      tier,
    };
  }

  /** กระดานอันดับจำลองประจำสัปดาห์ (รวมคะแนนของผู้เล่น) */
  public getSimulatedLeaderboard(now: Date = new Date()): BossRushLeaderboardRow[] {
    const prog = this.ensureReset(now);
    const playerName = saveManager.getData().playerName || 'ผู้พิทักษ์สัตว์ป่า';
    const playerScore = prog.bestWeeklyScore || 0;

    const rivals: Array<{ name: string; score: number }> = [
      { name: 'ราชสีห์เพลิง', score: 485_000 },
      { name: 'เนตรวายุ', score: 315_000 },
      { name: 'หงส์ขาวเหมันต์', score: 210_000 },
      { name: 'เกราะศิลา', score: 135_000 },
      { name: 'อสรพิษทมิฬ', score: 88_000 },
      { name: 'จิ้งจอกแสง', score: 48_000 },
      { name: 'ปักษาวารี', score: 22_000 },
      { name: 'พยัคฆ์น้อย', score: 9_500 },
    ];

    const merged: BossRushLeaderboardRow[] = [
      ...rivals.map((r) => ({
        rank: 0,
        name: r.name,
        score: r.score,
        tier: getBossRushRankTier(r.score),
        isPlayer: false,
      })),
      {
        rank: 0,
        name: `${playerName} (คุณ)`,
        score: playerScore,
        tier: getBossRushRankTier(playerScore),
        isPlayer: true,
      },
    ];

    merged.sort((a, b) => b.score - a.score || (a.isPlayer ? -1 : 1));
    merged.forEach((row, idx) => {
      row.rank = idx + 1;
    });
    return merged;
  }

  public getNotificationSummary(now: Date = new Date()): {
    isUnlocked: boolean;
    hasAlert: boolean;
    claimableCount: number;
    remainingRuns: number;
    badgeText: string;
    tooltip: string;
  } {
    const isUnlocked = this.isUnlocked();
    if (!isUnlocked) {
      return {
        isUnlocked: false,
        hasAlert: false,
        claimableCount: 0,
        remainingRuns: 0,
        badgeText: '🔒 2-10',
        tooltip: 'ผ่านด่าน 2-10 เพื่อปลดล็อกกิจกรรม Boss Rush',
      };
    }
    const prog = this.ensureReset(now);
    const claimableMilestones = BOSS_RUSH_MILESTONES.filter(
      (m) => prog.weeklyCumulativeDamage >= m.targetDamage && !prog.claimedMilestoneIds.includes(m.id)
    ).length;
    const hasSettlement = Boolean(prog.pendingSettlement);
    const claimableCount = claimableMilestones + (hasSettlement ? 1 : 0);
    const remainingRuns = this.getRemainingRunsToday(now);
    const hasAlert = claimableCount > 0 || remainingRuns > 0;

    return {
      isUnlocked: true,
      hasAlert,
      claimableCount,
      remainingRuns,
      badgeText: hasSettlement
        ? '🎁 สรุปผล!'
        : claimableMilestones > 0
        ? `🎁 ${claimableMilestones}`
        : remainingRuns > 0
        ? `${remainingRuns}/3`
        : 'ครบแล้ว',
      tooltip:
        claimableCount > 0
          ? `มีรางวัล Boss Rush พร้อมรับ ${claimableCount} รายการ!`
          : remainingRuns > 0
          ? `Boss Rush: เหลือสิทธิ์ท้าทายวันนี้ ${remainingRuns}/${BOSS_RUSH_DAILY_LIMIT} รอบ`
          : 'Boss Rush: ใช้สิทธิ์ครบ 3/3 รอบวันนี้แล้ว',
    };
  }
}

export const bossRushManager = BossRushManager.getInstance();
