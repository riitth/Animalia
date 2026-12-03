/**
 * QuestManager: ระบบภารกิจรายวัน & รายสัปดาห์ (เฟส 4.1)
 *
 * หลักการออกแบบ:
 * - รีเซ็ตทุกวันเวลา 04:00 น. (เวลาท้องถิ่น) และรายสัปดาห์ทุกวันจันทร์เวลา 04:00 น.
 * - ปลดล็อกหลังผ่านด่าน 1-3 (stage_1_3)
 * - รางวัลทอง/เสบียงปรับสเกลตามความคืบหน้าด่านล่าสุด (repeatClear) เพื่อไม่ทำลายสมดุล
 * - เพดานคริสตัลรวมสูงสุด 330 คริสตัล/สัปดาห์ (หีบรายวัน 100 แต้ม ×7 = 210 + หีบรายสัปดาห์ 200 แต้ม = 120)
 * - หีบรายสัปดาห์ 200 แต้ม มอบ 💎 120 คริสตัล + 🟡 ไข่ทอง ×1
 * - โหมด Sandbox ไม่นับความคืบหน้าภารกิจ
 */

import stagesData from '../data/stages.json';
import skillsData from '../data/skills.json';
import {
  saveManager,
  type PlayerSaveData,
  type QuestProgressData,
  type SaveGameplayEvent,
} from './save_manager';
import { playerProfileManager } from './player_profile_manager';

export type QuestScope = 'daily' | 'weekly';

export interface QuestDefinition {
  id: string;
  scope: QuestScope;
  icon: string;
  title: string;
  description: string;
  target: number;
  points: number;
  targetTab: string;
  /** หากเป็น true หมายถึงตัวติดตามอัตโนมัติ (เช่น เปิดหีบรายวัน 100 แต้ม) ไม่ใช่ปุ่มกดรับแยก */
  isPassiveTracker?: boolean;
}

export interface QuestChestRewardBundle {
  gold?: number;
  food?: number;
  warmth?: number;
  crystals?: number;
  enhanceStones?: number;
  arcaneDust?: number;
  expeditionCompasses?: number;
  researchMagnifiers?: number;
  normalEggs?: number;
  goldEggs?: number;
  randomSkillBooks?: number;
  randomElementStones?: number;
  randomRankABlueprints?: number;
  weeklyPointsBonus?: number;
}

export interface QuestChestMilestone {
  scope: QuestScope;
  pointsRequired: number;
  icon: string;
  label: string;
  getRewards: (scale: QuestRewardScale) => QuestChestRewardBundle;
}

export interface QuestRewardScale {
  gold: number;
  food: number;
  highestClearedStageId: string | null;
}

export interface QuestItemStatus {
  def: QuestDefinition;
  progress: number;
  target: number;
  isCompleted: boolean;
  isClaimed: boolean;
  canClaim: boolean;
}

export interface QuestChestStatus {
  milestone: QuestChestMilestone;
  rewards: QuestChestRewardBundle;
  isUnlocked: boolean;
  isClaimed: boolean;
  canClaim: boolean;
}

export interface QuestClaimSummary {
  success: boolean;
  message: string;
  pointsGained: number;
  weeklyPointsGained: number;
  rewardsGranted: {
    gold: number;
    food: number;
    warmth: number;
    crystals: number;
    enhanceStones: number;
    arcaneDust: number;
    expeditionCompasses: number;
    researchMagnifiers: number;
    normalEggs: number;
    goldEggs: number;
    skillBooks: string[];
    elementStones: Record<string, number>;
    blueprints: string[];
  };
}

export interface QuestNotificationSummary {
  isUnlocked: boolean;
  claimableDailyQuests: number;
  claimableDailyChests: number;
  claimableWeeklyQuests: number;
  claimableWeeklyChests: number;
  claimableDailyTotal: number;
  claimableWeeklyTotal: number;
  totalClaimable: number;
}

export const QUEST_UNLOCK_STAGE_ID = 'stage_1_3';
export const QUEST_RESET_HOUR_LOCAL = 4; // 04:00 น. เวลาท้องถิ่น
export const DAILY_POINTS_CAP = 100;
export const WEEKLY_POINTS_CAP = 200;
export const DAILY_CHEST_100_WEEKLY_BONUS = 20;
export const WEEKLY_DAILY_CHEST_MAX_DAYS = 7;

const ELEMENT_STONE_POOL = [
  'fire',
  'water',
  'wind',
  'earth',
  'lightning',
  'ice',
  'plant',
  'poison',
  'dark',
  'light',
  'psychic',
  'metal',
] as const;

const RANK_A_BLUEPRINT_POOL = ['bp_bracelet_a', 'bp_necklace_a', 'bp_ring_a'] as const;

const BOOK_SKILL_ID_POOL: string[] = (
  (skillsData as { skills: Array<{ id: string; tier?: string }> }).skills || []
)
  .filter(sk => sk.tier === 'M' || sk.tier === 'L' || sk.id.endsWith('_s2'))
  .map(sk => sk.id);

const ALL_STAGES_LIST: Array<{
  id: string;
  rewards?: { repeatClear?: { gold?: number; food?: number } };
}> = (stagesData as {
  stages: Array<{ id: string; rewards?: { repeatClear?: { gold?: number; food?: number } } }>;
}).stages || [];

export const DAILY_QUEST_DEFINITIONS: readonly QuestDefinition[] = [
  {
    id: 'daily_login',
    scope: 'daily',
    icon: '🔑',
    title: 'เข้าสู่เกมวันนี้',
    description: 'ล็อกอินเข้าสู่อาณาจักร Animalia ประจำวัน',
    target: 1,
    points: 10,
    targetTab: 'campaign',
  },
  {
    id: 'daily_campaign_win',
    scope: 'daily',
    icon: '⚔️',
    title: 'ชนะการต่อสู้ในด่านผจญภัย',
    description: 'พิชิตด่านเนื้อเรื่องใดก็ได้ 3 ครั้ง (รวมการเล่นซ้ำ)',
    target: 3,
    points: 20,
    targetTab: 'campaign',
  },
  {
    id: 'daily_dungeon_run',
    scope: 'daily',
    icon: '🌀',
    title: 'ลงดันเจี้ยนใดก็ได้',
    description: 'พิชิตหรือกวาดล้างด่วน (Sweep) ดันเจี้ยน 2 รอบ',
    target: 2,
    points: 20,
    targetTab: 'dungeon',
  },
  {
    id: 'daily_egg_action',
    scope: 'daily',
    icon: '🥚',
    title: 'นำไข่เข้าตู้ฟัก หรือเปิดไข่ที่ฟักเสร็จ',
    description: 'วางไข่ลงตู้ฟัก หรือกะเทาะเปลือกไข่ 1 ครั้ง',
    target: 1,
    points: 15,
    targetTab: 'incubator',
  },
  {
    id: 'daily_hero_levelup',
    scope: 'daily',
    icon: '🐾',
    title: 'อัปเลเวลสัตว์เลี้ยง',
    description: 'ฝึกฝนเพิ่มเลเวลสัตว์เลี้ยงตัวใดก็ได้ 2 ครั้ง',
    target: 2,
    points: 15,
    targetTab: 'heroes',
  },
  {
    id: 'daily_skill_action',
    scope: 'daily',
    icon: '📜',
    title: 'ปลดล็อก/อัปเลเวลสกิล หรือสลับชุดสกิล',
    description: 'พัฒนาสกิลบนกระดาน หรือปรับชุดสกิลให้สัตว์เลี้ยง 1 ครั้ง',
    target: 1,
    points: 15,
    targetTab: 'skill_board',
  },
  {
    id: 'daily_workshop_upgrade',
    scope: 'daily',
    icon: '🔨',
    title: 'ตีบวก หรือสลักมนตราอุปกรณ์',
    description: 'เสริมพลังตีบวก หรือสลักมนตราเครื่องประดับ 1 ครั้ง',
    target: 1,
    points: 15,
    targetTab: 'workshop_enhance',
  },
  {
    id: 'daily_cast_signature',
    scope: 'daily',
    icon: '💥',
    title: 'ปล่อยท่าไม้ตายในการต่อสู้',
    description: 'ปลดปล่อย Signature Ultimate ในด่านผจญภัยหรือดันเจี้ยน 3 ครั้ง',
    target: 3,
    points: 20,
    targetTab: 'campaign',
  },
];

export const WEEKLY_QUEST_DEFINITIONS: readonly QuestDefinition[] = [
  {
    id: 'weekly_daily_chest',
    scope: 'weekly',
    icon: '📅',
    title: 'เปิดหีบรายวัน 100 แต้ม (+20 แต้ม/วัน)',
    description: 'สะสมจากการเปิดหีบรายวันขั้นสูงสุด 100 แต้ม (สูงสุด 7 วัน = 140 แต้ม)',
    target: WEEKLY_DAILY_CHEST_MAX_DAYS,
    points: DAILY_CHEST_100_WEEKLY_BONUS * WEEKLY_DAILY_CHEST_MAX_DAYS,
    targetTab: 'quests',
    isPassiveTracker: true,
  },
  {
    id: 'weekly_total_wins',
    scope: 'weekly',
    icon: '⚔️',
    title: 'ชนะการต่อสู้ทุกโหมดรวม',
    description: 'เอาชนะในด่านผจญภัยหรือดันเจี้ยนรวม 25 ครั้ง (ไม่นับ Sandbox)',
    target: 25,
    points: 25,
    targetTab: 'campaign',
  },
  {
    id: 'weekly_dungeon_runs',
    scope: 'weekly',
    icon: '🌀',
    title: 'ลงดันเจี้ยนรวม',
    description: 'พิชิตหรือกวาดล้างด่วนดันเจี้ยนรวม 12 รอบ',
    target: 12,
    points: 25,
    targetTab: 'dungeon',
  },
  {
    id: 'weekly_high_dungeon',
    scope: 'weekly',
    icon: '⛩️',
    title: 'ชนะบอสวิญญาณ หรือดันเจี้ยน Tier III ขึ้นไป',
    description: 'พิชิตแท่นศิลาบอสวิญญาณ หรือดันเจี้ยนระดับ Tier III–V จำนวน 3 ครั้ง',
    target: 3,
    points: 20,
    targetTab: 'dungeon',
  },
  {
    id: 'weekly_egg_hatch',
    scope: 'weekly',
    icon: '🐣',
    title: 'ฟักไข่สำเร็จ',
    description: 'กะเทาะเปลือกไข่สัตว์เลี้ยงสำเร็จ 3 ฟอง',
    target: 3,
    points: 20,
    targetTab: 'incubator',
  },
  {
    id: 'weekly_hero_growth',
    scope: 'weekly',
    icon: '⭐',
    title: 'ปลุกพลังดาว หรืออัปเลเวลรวม 15 ครั้ง',
    description: 'ปลุกพลังดาวสัตว์เลี้ยง 1 ครั้ง (สำเร็จทันที) หรืออัปเลเวลรวม 15 ครั้ง',
    target: 15,
    points: 15,
    targetTab: 'heroes',
  },
  {
    id: 'weekly_stage_progress',
    scope: 'weekly',
    icon: '🗺️',
    title: 'ผ่านด่านใหม่ หรือเก็บ 3★ ในด่านที่เคยผ่าน',
    description: 'พิชิตด่านใหม่ครั้งแรก หรือทำคะแนน 3★ เพิ่มขึ้น 2 ด่าน (ครบทุกด่านแล้วสำเร็จอัตโนมัติ)',
    target: 2,
    points: 15,
    targetTab: 'campaign',
  },
];

export const DAILY_CHEST_MILESTONES: readonly QuestChestMilestone[] = [
  {
    scope: 'daily',
    pointsRequired: 20,
    icon: '🎁',
    label: '20',
    getRewards: scale => ({ gold: scale.gold }),
  },
  {
    scope: 'daily',
    pointsRequired: 40,
    icon: '🎁',
    label: '40',
    getRewards: scale => ({ food: scale.food, warmth: 15 }),
  },
  {
    scope: 'daily',
    pointsRequired: 60,
    icon: '🧰',
    label: '60',
    getRewards: () => ({ enhanceStones: 3, arcaneDust: 5, expeditionCompasses: 1, researchMagnifiers: 1 }),
  },
  {
    scope: 'daily',
    pointsRequired: 80,
    icon: '🧰',
    label: '80',
    getRewards: scale => ({ gold: scale.gold, randomSkillBooks: 1 }),
  },
  {
    scope: 'daily',
    pointsRequired: 100,
    icon: '👑',
    label: '100',
    getRewards: () => ({
      crystals: 30,
      normalEggs: 1,
      weeklyPointsBonus: DAILY_CHEST_100_WEEKLY_BONUS,
    }),
  },
];

export const WEEKLY_CHEST_MILESTONES: readonly QuestChestMilestone[] = [
  {
    scope: 'weekly',
    pointsRequired: 50,
    icon: '🎁',
    label: '50',
    getRewards: scale => ({ gold: scale.gold * 3, food: scale.food * 3 }),
  },
  {
    scope: 'weekly',
    pointsRequired: 100,
    icon: '🧰',
    label: '100',
    getRewards: () => ({ enhanceStones: 10, arcaneDust: 20, randomSkillBooks: 3 }),
  },
  {
    scope: 'weekly',
    pointsRequired: 150,
    icon: '💎',
    label: '150',
    getRewards: () => ({ randomElementStones: 5, randomRankABlueprints: 1 }),
  },
  {
    scope: 'weekly',
    pointsRequired: 200,
    icon: '👑',
    label: '200',
    getRewards: () => ({ crystals: 120, goldEggs: 1 }),
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatLocalDateYmd(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

/** รหัสวันประจำรอบภารกิจรายวัน (ตัดรอบ 04:00 น. เวลาท้องถิ่น) */
export function getDailyResetKey(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() - QUEST_RESET_HOUR_LOCAL * 60 * 60 * 1000);
  return formatLocalDateYmd(shifted);
}

/** รหัสสัปดาห์ประจำรอบภารกิจรายสัปดาห์ (วันจันทร์ 04:00 น. เวลาท้องถิ่น) */
export function getWeeklyResetKey(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() - QUEST_RESET_HOUR_LOCAL * 60 * 60 * 1000);
  const localDay = shifted.getDay(); // 0=Sun, 1=Mon, ...
  const diffToMonday = (localDay + 6) % 7;
  const monday = new Date(shifted.getFullYear(), shifted.getMonth(), shifted.getDate() - diffToMonday);
  return formatLocalDateYmd(monday);
}

/** มิลลิวินาทีจนถึงเวลารีเซ็ตรายวันรอบถัดไป (04:00 น.) */
export function getMsUntilNextDailyReset(now: Date = new Date()): number {
  const next = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    QUEST_RESET_HOUR_LOCAL,
    0,
    0,
    0
  );
  if (now.getTime() >= next.getTime()) {
    next.setDate(next.getDate() + 1);
  }
  return Math.max(0, next.getTime() - now.getTime());
}

/** มิลลิวินาทีจนถึงเวลารีเซ็ตรายสัปดาห์รอบถัดไป (วันจันทร์ 04:00 น.) */
export function getMsUntilNextWeeklyReset(now: Date = new Date()): number {
  const shifted = new Date(now.getTime() - QUEST_RESET_HOUR_LOCAL * 60 * 60 * 1000);
  const localDay = shifted.getDay();
  const diffToMonday = (localDay + 6) % 7;
  const nextMonday = new Date(
    shifted.getFullYear(),
    shifted.getMonth(),
    shifted.getDate() - diffToMonday + 7,
    QUEST_RESET_HOUR_LOCAL,
    0,
    0,
    0
  );
  return Math.max(0, nextMonday.getTime() - now.getTime());
}

export function formatQuestCountdown(ms: number, mode: QuestScope): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (mode === 'weekly' && days > 0) {
    return `${days} วัน ${pad2(hours)}:${pad2(mins)}:${pad2(secs)}`;
  }
  return `${pad2(hours + days * 24)}:${pad2(mins)}:${pad2(secs)}`;
}

/** คำนวณฐานรางวัลทอง/เสบียงตามด่านล่าสุดที่ผ่าน (floor: ทอง 600 / เสบียง 300) */
export function getQuestRewardScale(save: PlayerSaveData = saveManager.getData()): QuestRewardScale {
  let highestStage: (typeof ALL_STAGES_LIST)[number] | null = null;
  for (let i = ALL_STAGES_LIST.length - 1; i >= 0; i--) {
    const st = ALL_STAGES_LIST[i];
    if (save.clearedStages?.[st.id]) {
      highestStage = st;
      break;
    }
  }
  const repGold = highestStage?.rewards?.repeatClear?.gold || 0;
  const repFood = highestStage?.rewards?.repeatClear?.food || 0;
  return {
    gold: Math.max(600, Math.round(repGold * 1.5)),
    food: Math.max(300, Math.round(repFood * 1.25)),
    highestClearedStageId: highestStage?.id || null,
  };
}

function createEmptyQuestProgress(now: Date): QuestProgressData {
  return {
    dailyKey: getDailyResetKey(now),
    dailyPoints: 0,
    dailyProgress: { daily_login: 1 },
    dailyClaimed: {},
    dailyChestsClaimed: [],
    weeklyKey: getWeeklyResetKey(now),
    weeklyPoints: 0,
    weeklyDailyChestDays: 0,
    weeklyProgress: {},
    weeklyClaimed: {},
    weeklyChestsClaimed: [],
  };
}

function createEmptyGranted() {
  return {
    gold: 0,
    food: 0,
    warmth: 0,
    crystals: 0,
    enhanceStones: 0,
    arcaneDust: 0,
    expeditionCompasses: 0,
    researchMagnifiers: 0,
    normalEggs: 0,
    goldEggs: 0,
    skillBooks: [] as string[],
    elementStones: {} as Record<string, number>,
    blueprints: [] as string[],
  };
}

export class QuestManager {
  private nowProvider: () => Date = () => new Date();

  constructor() {
    saveManager.onGameplayEvent(ev => this.handleSaveGameplayEvent(ev, this.nowProvider()));
  }

  /** ใช้กำหนดเวลาจำลองสำหรับการทดสอบข้ามวัน/ข้ามสัปดาห์ */
  public setNowProvider(fn: () => Date): void {
    this.nowProvider = fn;
  }

  public resetNowProvider(): void {
    this.nowProvider = () => new Date();
  }

  public isUnlocked(save: PlayerSaveData = saveManager.getData()): boolean {
    return Boolean(save.clearedStages?.[QUEST_UNLOCK_STAGE_ID]);
  }

  /** ตรวจสอบว่าผู้เล่นเก็บ 3★ ครบทุกด่านในเกมแล้วหรือยัง */
  public hasThreeStarredAllStages(save: PlayerSaveData = saveManager.getData()): boolean {
    if (ALL_STAGES_LIST.length === 0) return false;
    return ALL_STAGES_LIST.every(st => (save.clearedStages?.[st.id]?.stars || 0) >= 3);
  }

  /** ตรวจสอบและรีเซ็ตรอบรายวัน (04:00) / รายสัปดาห์ (จันทร์ 04:00) อัตโนมัติ */
  public ensureReset(now: Date = new Date()): QuestProgressData {
    const save = saveManager.getData();
    const todayKey = getDailyResetKey(now);
    const weekKey = getWeeklyResetKey(now);
    let dirty = false;

    if (!save.questProgress) {
      save.questProgress = createEmptyQuestProgress(now);
      dirty = true;
    }

    const q = save.questProgress;
    if (q.dailyKey !== todayKey) {
      q.dailyKey = todayKey;
      q.dailyPoints = 0;
      q.dailyProgress = { daily_login: 1 };
      q.dailyClaimed = {};
      q.dailyChestsClaimed = [];
      dirty = true;
    } else if ((q.dailyProgress.daily_login || 0) < 1) {
      q.dailyProgress.daily_login = 1;
      dirty = true;
    }

    if (q.weeklyKey !== weekKey) {
      q.weeklyKey = weekKey;
      q.weeklyPoints = 0;
      q.weeklyDailyChestDays = 0;
      q.weeklyProgress = {};
      q.weeklyClaimed = {};
      q.weeklyChestsClaimed = [];
      dirty = true;
    }

    // ถ้าผู้เล่นเก็บ 3★ ครบทุกด่านที่มีในเกมแล้ว นับภารกิจ weekly_stage_progress สำเร็จอัตโนมัติ
    if (this.hasThreeStarredAllStages(save) && (q.weeklyProgress.weekly_stage_progress || 0) < 2) {
      q.weeklyProgress.weekly_stage_progress = 2;
      dirty = true;
    }

    if (dirty) {
      saveManager.save();
    }
    return q;
  }

  private incrementProgress(
    scope: QuestScope,
    questId: string,
    delta: number,
    now: Date = new Date()
  ): void {
    if (delta <= 0) return;
    const q = this.ensureReset(now);
    const defs = scope === 'daily' ? DAILY_QUEST_DEFINITIONS : WEEKLY_QUEST_DEFINITIONS;
    const def = defs.find(d => d.id === questId);
    if (!def) return;
    const map = scope === 'daily' ? q.dailyProgress : q.weeklyProgress;
    const prev = map[questId] || 0;
    const next = Math.min(def.target, prev + delta);
    if (next !== prev) {
      map[questId] = next;
      saveManager.save();
    }
  }

  private handleSaveGameplayEvent(ev: SaveGameplayEvent, now: Date = new Date()): void {
    switch (ev.type) {
      case 'campaign_win':
        this.incrementProgress('daily', 'daily_campaign_win', 1, now);
        this.incrementProgress('weekly', 'weekly_total_wins', 1, now);
        if (ev.isFirstClear || ev.isNewThreeStar) {
          this.incrementProgress('weekly', 'weekly_stage_progress', 1, now);
        }
        break;
      case 'tower_win':
        this.incrementProgress('weekly', 'weekly_total_wins', 1, now);
        break;
      case 'hero_level_up':
        this.incrementProgress('daily', 'daily_hero_levelup', ev.count, now);
        this.incrementProgress('weekly', 'weekly_hero_growth', ev.count, now);
        break;
      case 'hero_star_up':
        // ปลุกพลังดาว 1 ครั้ง ถือว่าผ่านเป้าหมาย weekly_hero_growth ทันที (15/15)
        this.incrementProgress('weekly', 'weekly_hero_growth', 15, now);
        break;
      case 'egg_placed':
        this.incrementProgress('daily', 'daily_egg_action', ev.count, now);
        break;
      case 'egg_hatched':
        this.incrementProgress('daily', 'daily_egg_action', ev.count, now);
        this.incrementProgress('weekly', 'weekly_egg_hatch', ev.count, now);
        break;
      case 'skill_action':
        this.incrementProgress('daily', 'daily_skill_action', 1, now);
        break;
      case 'workshop_upgrade':
        this.incrementProgress('daily', 'daily_workshop_upgrade', 1, now);
        break;
    }
  }

  /** บันทึกชัยชนะดันเจี้ยนหรือ Sweep */
  public recordDungeonClear(opts: {
    dungeonId: string;
    floorTier: number;
    isSweep?: boolean;
    now?: Date;
  }): void {
    const now = opts.now || new Date();
    this.incrementProgress('daily', 'daily_dungeon_run', 1, now);
    this.incrementProgress('weekly', 'weekly_total_wins', 1, now);
    this.incrementProgress('weekly', 'weekly_dungeon_runs', 1, now);
    if (opts.dungeonId === 'spirit_shrine' || opts.floorTier >= 3) {
      this.incrementProgress('weekly', 'weekly_high_dungeon', 1, now);
    }
  }

  /** บันทึกการปล่อยท่าไม้ตาย (Signature Ultimate) — โหมด Sandbox ไม่นับ! */
  public recordSignatureCast(isSandbox: boolean, now: Date = new Date()): void {
    if (isSandbox) return;
    this.incrementProgress('daily', 'daily_cast_signature', 1, now);
  }

  public getQuestStatuses(scope: QuestScope, now: Date = new Date()): QuestItemStatus[] {
    const q = this.ensureReset(now);
    const defs = scope === 'daily' ? DAILY_QUEST_DEFINITIONS : WEEKLY_QUEST_DEFINITIONS;
    const progressMap = scope === 'daily' ? q.dailyProgress : q.weeklyProgress;
    const claimedMap = scope === 'daily' ? q.dailyClaimed : q.weeklyClaimed;

    const list = defs.map(def => {
      const rawProgress = def.isPassiveTracker
        ? Math.min(def.target, q.weeklyDailyChestDays || 0)
        : Math.min(def.target, progressMap[def.id] || 0);
      const isCompleted = rawProgress >= def.target;
      const isClaimed = def.isPassiveTracker ? rawProgress >= def.target : Boolean(claimedMap[def.id]);
      const canClaim = !def.isPassiveTracker && isCompleted && !isClaimed;
      return {
        def,
        progress: rawProgress,
        target: def.target,
        isCompleted,
        isClaimed,
        canClaim,
      };
    });

    // เรียง: พร้อมรับอยู่บนสุด -> ยังไม่เสร็จตรงกลาง -> รับแล้วอยู่ล่างสุด
    return list.sort((a, b) => {
      const rank = (x: QuestItemStatus) => {
        if (x.canClaim) return 0;
        if (!x.isClaimed && !x.def.isPassiveTracker) return 1;
        if (x.def.isPassiveTracker && !x.isCompleted) return 1;
        return 2;
      };
      return rank(a) - rank(b);
    });
  }

  public getChestStatuses(scope: QuestScope, now: Date = new Date()): QuestChestStatus[] {
    const q = this.ensureReset(now);
    const scale = getQuestRewardScale(saveManager.getData());
    const milestones = scope === 'daily' ? DAILY_CHEST_MILESTONES : WEEKLY_CHEST_MILESTONES;
    const curPoints = scope === 'daily' ? q.dailyPoints : q.weeklyPoints;
    const claimedArr = scope === 'daily' ? q.dailyChestsClaimed : q.weeklyChestsClaimed;

    return milestones.map(milestone => {
      const isUnlocked = curPoints >= milestone.pointsRequired;
      const isClaimed = claimedArr.includes(milestone.pointsRequired);
      return {
        milestone,
        rewards: milestone.getRewards(scale),
        isUnlocked,
        isClaimed,
        canClaim: isUnlocked && !isClaimed,
      };
    });
  }

  public getPointsInfo(scope: QuestScope, now: Date = new Date()): { points: number; cap: number } {
    const q = this.ensureReset(now);
    return scope === 'daily'
      ? { points: Math.min(DAILY_POINTS_CAP, q.dailyPoints), cap: DAILY_POINTS_CAP }
      : { points: Math.min(WEEKLY_POINTS_CAP, q.weeklyPoints), cap: WEEKLY_POINTS_CAP };
  }

  public getNotificationSummary(now: Date = new Date()): QuestNotificationSummary {
    const save = saveManager.getData();
    const unlocked = this.isUnlocked(save);
    if (!unlocked) {
      return {
        isUnlocked: false,
        claimableDailyQuests: 0,
        claimableDailyChests: 0,
        claimableWeeklyQuests: 0,
        claimableWeeklyChests: 0,
        claimableDailyTotal: 0,
        claimableWeeklyTotal: 0,
        totalClaimable: 0,
      };
    }
    const dailyQuests = this.getQuestStatuses('daily', now).filter(x => x.canClaim).length;
    const dailyChests = this.getChestStatuses('daily', now).filter(x => x.canClaim).length;
    const weeklyQuests = this.getQuestStatuses('weekly', now).filter(x => x.canClaim).length;
    const weeklyChests = this.getChestStatuses('weekly', now).filter(x => x.canClaim).length;
    const claimableDailyTotal = dailyQuests + dailyChests;
    const claimableWeeklyTotal = weeklyQuests + weeklyChests;
    return {
      isUnlocked: true,
      claimableDailyQuests: dailyQuests,
      claimableDailyChests: dailyChests,
      claimableWeeklyQuests: weeklyQuests,
      claimableWeeklyChests: weeklyChests,
      claimableDailyTotal,
      claimableWeeklyTotal,
      totalClaimable: claimableDailyTotal + claimableWeeklyTotal,
    };
  }

  public claimQuest(scope: QuestScope, questId: string, now: Date = new Date()): QuestClaimSummary {
    const empty = createEmptyGranted();
    if (!this.isUnlocked()) {
      return {
        success: false,
        message: 'ผ่านด่าน 1-3 ก่อนเพื่อปลดล็อกระบบภารกิจ',
        pointsGained: 0,
        weeklyPointsGained: 0,
        rewardsGranted: empty,
      };
    }
    const q = this.ensureReset(now);
    const defs = scope === 'daily' ? DAILY_QUEST_DEFINITIONS : WEEKLY_QUEST_DEFINITIONS;
    const def = defs.find(d => d.id === questId);
    if (!def || def.isPassiveTracker) {
      return {
        success: false,
        message: 'ไม่พบภารกิจที่สามารถกดรับได้',
        pointsGained: 0,
        weeklyPointsGained: 0,
        rewardsGranted: empty,
      };
    }
    const progressMap = scope === 'daily' ? q.dailyProgress : q.weeklyProgress;
    const claimedMap = scope === 'daily' ? q.dailyClaimed : q.weeklyClaimed;
    if (claimedMap[questId]) {
      return {
        success: false,
        message: 'รับแต้มภารกิจนี้ไปแล้ว',
        pointsGained: 0,
        weeklyPointsGained: 0,
        rewardsGranted: empty,
      };
    }
    if ((progressMap[questId] || 0) < def.target) {
      return {
        success: false,
        message: 'ภารกิจยังไม่ครบเป้าหมาย',
        pointsGained: 0,
        weeklyPointsGained: 0,
        rewardsGranted: empty,
      };
    }

    claimedMap[questId] = true;
    if (scope === 'daily') {
      q.dailyPoints = Math.min(DAILY_POINTS_CAP, q.dailyPoints + def.points);
    } else {
      q.weeklyPoints = Math.min(WEEKLY_POINTS_CAP, q.weeklyPoints + def.points);
    }
    saveManager.save();

    return {
      success: true,
      message: `รับ +${def.points} แต้มกิจกรรมสำเร็จ!`,
      pointsGained: def.points,
      weeklyPointsGained: scope === 'weekly' ? def.points : 0,
      rewardsGranted: empty,
    };
  }

  private applyRewardBundle(
    bundle: QuestChestRewardBundle,
    q: QuestProgressData,
    granted: QuestClaimSummary['rewardsGranted']
  ): number {
    if (bundle.gold && bundle.gold > 0) {
      saveManager.addGold(bundle.gold);
      granted.gold += bundle.gold;
    }
    if (bundle.food && bundle.food > 0) {
      saveManager.addFood(bundle.food);
      granted.food += bundle.food;
    }
    if (bundle.warmth && bundle.warmth > 0) {
      saveManager.addWarmth(bundle.warmth);
      granted.warmth += bundle.warmth;
    }
    if (bundle.crystals && bundle.crystals > 0) {
      saveManager.addCrystals(bundle.crystals);
      granted.crystals += bundle.crystals;
    }
    if (bundle.enhanceStones && bundle.enhanceStones > 0) {
      saveManager.addEnhanceStones(bundle.enhanceStones);
      granted.enhanceStones += bundle.enhanceStones;
    }
    if (bundle.arcaneDust && bundle.arcaneDust > 0) {
      saveManager.addArcaneDust(bundle.arcaneDust);
      granted.arcaneDust += bundle.arcaneDust;
    }
    if (bundle.expeditionCompasses && bundle.expeditionCompasses > 0) {
      saveManager.addExpeditionCompasses(bundle.expeditionCompasses);
      granted.expeditionCompasses += bundle.expeditionCompasses;
    }
    if (bundle.researchMagnifiers && bundle.researchMagnifiers > 0) {
      saveManager.addResearchMagnifiers(bundle.researchMagnifiers);
      granted.researchMagnifiers += bundle.researchMagnifiers;
    }
    if (bundle.normalEggs && bundle.normalEggs > 0) {
      saveManager.addEggs('normal', bundle.normalEggs);
      granted.normalEggs += bundle.normalEggs;
    }
    if (bundle.goldEggs && bundle.goldEggs > 0) {
      saveManager.addEggs('gold', bundle.goldEggs);
      granted.goldEggs += bundle.goldEggs;
    }
    // มอบ EXP ผู้เล่นหลักจากการเปิดหีบภารกิจรายวัน/รายสัปดาห์
    const chestExp = bundle.goldEggs ? 200 : bundle.crystals ? 100 : 50;
    playerProfileManager.addPlayerExp(chestExp);
    if (bundle.randomSkillBooks && bundle.randomSkillBooks > 0 && BOOK_SKILL_ID_POOL.length > 0) {
      for (let i = 0; i < bundle.randomSkillBooks; i++) {
        const picked = BOOK_SKILL_ID_POOL[Math.floor(Math.random() * BOOK_SKILL_ID_POOL.length)];
        saveManager.addSkillBook(picked, 1);
        granted.skillBooks.push(picked);
      }
    }
    if (bundle.randomElementStones && bundle.randomElementStones > 0) {
      for (let i = 0; i < bundle.randomElementStones; i++) {
        const picked = ELEMENT_STONE_POOL[Math.floor(Math.random() * ELEMENT_STONE_POOL.length)];
        saveManager.addElementStone(picked, 1);
        granted.elementStones[picked] = (granted.elementStones[picked] || 0) + 1;
      }
    }
    if (bundle.randomRankABlueprints && bundle.randomRankABlueprints > 0) {
      for (let i = 0; i < bundle.randomRankABlueprints; i++) {
        const picked = RANK_A_BLUEPRINT_POOL[Math.floor(Math.random() * RANK_A_BLUEPRINT_POOL.length)];
        saveManager.addBlueprint(picked, 1);
        granted.blueprints.push(picked);
      }
    }

    let weeklyPointsGained = 0;
    if (bundle.weeklyPointsBonus && bundle.weeklyPointsBonus > 0) {
      if (q.weeklyDailyChestDays < WEEKLY_DAILY_CHEST_MAX_DAYS) {
        q.weeklyDailyChestDays += 1;
        q.weeklyPoints = Math.min(WEEKLY_POINTS_CAP, q.weeklyPoints + bundle.weeklyPointsBonus);
        weeklyPointsGained = bundle.weeklyPointsBonus;
      }
    }
    return weeklyPointsGained;
  }

  public claimChest(
    scope: QuestScope,
    pointsRequired: number,
    now: Date = new Date()
  ): QuestClaimSummary {
    const granted = createEmptyGranted();
    if (!this.isUnlocked()) {
      return {
        success: false,
        message: 'ผ่านด่าน 1-3 ก่อนเพื่อปลดล็อกระบบภารกิจ',
        pointsGained: 0,
        weeklyPointsGained: 0,
        rewardsGranted: granted,
      };
    }
    const q = this.ensureReset(now);
    const milestones = scope === 'daily' ? DAILY_CHEST_MILESTONES : WEEKLY_CHEST_MILESTONES;
    const milestone = milestones.find(m => m.pointsRequired === pointsRequired);
    if (!milestone) {
      return {
        success: false,
        message: 'ไม่พบหีบรางวัลนี้',
        pointsGained: 0,
        weeklyPointsGained: 0,
        rewardsGranted: granted,
      };
    }

    const curPoints = scope === 'daily' ? q.dailyPoints : q.weeklyPoints;
    const claimedArr = scope === 'daily' ? q.dailyChestsClaimed : q.weeklyChestsClaimed;

    if (claimedArr.includes(pointsRequired)) {
      return {
        success: false,
        message: 'เปิดหีบรางวัลนี้ไปแล้ว',
        pointsGained: 0,
        weeklyPointsGained: 0,
        rewardsGranted: granted,
      };
    }
    if (curPoints < pointsRequired) {
      return {
        success: false,
        message: `ต้องการแต้มสะสมอย่างน้อย ${pointsRequired} แต้ม`,
        pointsGained: 0,
        weeklyPointsGained: 0,
        rewardsGranted: granted,
      };
    }

    const scale = getQuestRewardScale(saveManager.getData());
    const bundle = milestone.getRewards(scale);
    claimedArr.push(pointsRequired);
    const weeklyPointsGained = this.applyRewardBundle(bundle, q, granted);
    saveManager.save();

    return {
      success: true,
      message: `เปิดหีบ ${pointsRequired} แต้มเรียบร้อย!`,
      pointsGained: 0,
      weeklyPointsGained,
      rewardsGranted: granted,
    };
  }

  /** กดรับภารกิจที่สำเร็จ + หีบที่ปลดล็อกแล้วทั้งหมดในรอบเดียว */
  public claimAll(scope?: QuestScope, now: Date = new Date()): QuestClaimSummary {
    const granted = createEmptyGranted();
    let totalPoints = 0;
    let totalWeeklyPoints = 0;
    let claimedCount = 0;

    const scopes: QuestScope[] = scope ? [scope] : ['daily', 'weekly'];
    for (const sc of scopes) {
      // 1. รับแต้มภารกิจก่อน เพื่อให้ปลดล็อกหีบได้ทันทีในคลิกเดียว
      for (const item of this.getQuestStatuses(sc, now)) {
        if (item.canClaim) {
          const res = this.claimQuest(sc, item.def.id, now);
          if (res.success) {
            totalPoints += res.pointsGained;
            totalWeeklyPoints += res.weeklyPointsGained;
            claimedCount++;
          }
        }
      }
      // 2. เปิดหีบที่ปลดล็อกทั้งหมดของแท็บนั้น
      for (const ch of this.getChestStatuses(sc, now)) {
        if (ch.canClaim) {
          const res = this.claimChest(sc, ch.milestone.pointsRequired, now);
          if (res.success) {
            claimedCount++;
            totalWeeklyPoints += res.weeklyPointsGained;
            granted.gold += res.rewardsGranted.gold;
            granted.food += res.rewardsGranted.food;
            granted.warmth += res.rewardsGranted.warmth;
            granted.crystals += res.rewardsGranted.crystals;
            granted.enhanceStones += res.rewardsGranted.enhanceStones;
            granted.arcaneDust += res.rewardsGranted.arcaneDust;
            granted.expeditionCompasses += res.rewardsGranted.expeditionCompasses;
            granted.researchMagnifiers += res.rewardsGranted.researchMagnifiers;
            granted.normalEggs += res.rewardsGranted.normalEggs;
            granted.goldEggs += res.rewardsGranted.goldEggs;
            granted.skillBooks.push(...res.rewardsGranted.skillBooks);
            granted.blueprints.push(...res.rewardsGranted.blueprints);
            for (const [el, cnt] of Object.entries(res.rewardsGranted.elementStones)) {
              granted.elementStones[el] = (granted.elementStones[el] || 0) + cnt;
            }
          }
        }
      }
    }

    // ถ้ากด claimAll('daily') แล้วเปิดหีบ 100 แต้มได้ +20 แต้มรายสัปดาห์ หรือ claimAll() รวม 2 แท็บ
    // ให้ตรวจหีบรายสัปดาห์อีกรอบเฉพาะกรณี claimAll() ทั้งหมด
    if (!scope) {
      for (const ch of this.getChestStatuses('weekly', now)) {
        if (ch.canClaim) {
          const res = this.claimChest('weekly', ch.milestone.pointsRequired, now);
          if (res.success) {
            claimedCount++;
            granted.gold += res.rewardsGranted.gold;
            granted.food += res.rewardsGranted.food;
            granted.warmth += res.rewardsGranted.warmth;
            granted.crystals += res.rewardsGranted.crystals;
            granted.enhanceStones += res.rewardsGranted.enhanceStones;
            granted.arcaneDust += res.rewardsGranted.arcaneDust;
            granted.expeditionCompasses += res.rewardsGranted.expeditionCompasses;
            granted.researchMagnifiers += res.rewardsGranted.researchMagnifiers;
            granted.normalEggs += res.rewardsGranted.normalEggs;
            granted.goldEggs += res.rewardsGranted.goldEggs;
            granted.skillBooks.push(...res.rewardsGranted.skillBooks);
            granted.blueprints.push(...res.rewardsGranted.blueprints);
            for (const [el, cnt] of Object.entries(res.rewardsGranted.elementStones)) {
              granted.elementStones[el] = (granted.elementStones[el] || 0) + cnt;
            }
          }
        }
      }
    }

    if (claimedCount === 0) {
      return {
        success: false,
        message: 'ไม่มีรางวัลที่พร้อมรับในขณะนี้',
        pointsGained: 0,
        weeklyPointsGained: 0,
        rewardsGranted: granted,
      };
    }

    return {
      success: true,
      message: `รับรางวัลภารกิจและหีบทั้งหมด ${claimedCount} รายการเรียบร้อย!`,
      pointsGained: totalPoints,
      weeklyPointsGained: totalWeeklyPoints,
      rewardsGranted: granted,
    };
  }
}

export const questManager = new QuestManager();
