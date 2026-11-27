/**
 * Summoner Level & Title System (ระบบ LV ผู้เล่นหลัก Lv.1–60 & ระบบฉายาผู้อัญเชิญ 18 แบบ)
 *
 * ออกแบบสมดุล:
 * - LV ผู้เล่นหลัก (Lv.1..60): สะสม EXP จากทุกโหมดการเล่นจริง (ไม่นับ Sandbox/ฝึกซ้อม)
 *   - โบนัส Utility ถาวร: ลดเวลาฟักไข่สูงสุด -10%, ขยายคลังฟรีสูงสุด +30 ช่อง, ทอง/เสบียงด่านสูงสุด +12%
 *   - โบนัส Combat Aura เบาๆ: Max HP/ATK/DEF สูงสุด +6% ที่ Lv.60 (ไม่ทำลายสมดุลสนามรบ)
 *   - หีบหมุดหมายทุก 5 เลเวล (Lv.5..60) รับรางวัลครั้งเดียว
 * - ระบบฉายาผู้อัญเชิญ (18 ฉายา 6 หมวด):
 *   - ปลดล็อกตามความสำเร็จจริงในเกม และเลือกสวมใส่ได้ครั้งละ 1 ฉายา (สลับตามกิจกรรมได้ฟรีตลอดเวลา)
 *   - มีหีบหมุดหมายสะสมฉายาครบ 3 / 6 / 10 / 14 ฉายา
 */

import heroesData from '../data/heroes.json' with { type: 'json' };
import { saveManager, type PlayerSaveData } from './save_manager';

export const MAX_PLAYER_LEVEL = 60;

export type PlayerTitleCategory =
  | 'adventure'
  | 'challenge'
  | 'collector'
  | 'research_exp'
  | 'craft'
  | 'level';

export type PlayerTitleRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type PlayerTitleId =
  | 'rookie_traveler'
  | 'wild_conqueror'
  | 'hero_of_animalia'
  | 'void_vanquisher'
  | 'tower_climber'
  | 'tower_sovereign'
  | 'giant_slayer'
  | 'apex_hunter'
  | 'nest_caretaker'
  | 'wildlife_sage'
  | 'mythic_summoner'
  | 'forest_scout'
  | 'golden_explorer'
  | 'junior_researcher'
  | 'genetic_archmage'
  | 'apprentice_smith'
  | 'relic_grandmaster'
  | 'legend_of_animalia';

export interface PlayerProfileBonuses {
  hpPct: number;           // เช่น 0.03 = +3%
  atkPct: number;
  defPct: number;
  spdPct: number;
  criFlat: number;         // % ตรง
  criDmgPct: number;       // เช่น 0.08 = +8%
  abFlat: number;          // % ตรง
  blockFlat: number;       // % ตรง
  maxSpFlat: number;       // แต้มตรง
  goldBonusPct: number;    // % ตรง เช่น 6 = +6%
  foodBonusPct: number;    // % ตรง
  hatchTimeRedPct: number; // % ตรง เช่น 5 = -5%
  bonusStorageSlots: number;
  expYieldPct: number;     // % ตรงสำหรับศูนย์สำรวจ
  expGreatPct: number;     // % ตรงสำหรับโอกาส Great Success
  researchRpPct: number;   // % ตรงสำหรับแต้มวิจัยสายพันธุ์ RP
  researchSuccessPct: number; // % ตรงสำหรับโอกาสสำเร็จการวิจัยรายตัว
}

export interface SummonerRankInfo {
  tierIndex: number;
  name: string;
  icon: string;
  color: string;
  bgTint: string;
  minLevel: number;
}

export interface PlayerLevelMilestoneDef {
  level: number;
  icon: string;
  crystals: number;
  gold: number;
  food?: number;
  magnifiers?: number;
  compasses?: number;
  dungeonTickets?: number;
  goldEggs?: number;
  rewardSummary: string;
}

export interface PlayerTitleDef {
  id: PlayerTitleId;
  name: string;
  icon: string;
  category: PlayerTitleCategory;
  rarity: PlayerTitleRarity;
  requirementText: string;
  bonusText: string;
  bonuses: Partial<PlayerProfileBonuses>;
  evaluateProgress: (save: PlayerSaveData) => { current: number; target: number; unlocked: boolean };
}

export interface TitleCollectionMilestoneDef {
  count: number;
  icon: string;
  crystals: number;
  gold: number;
  goldEggs?: number;
  rewardSummary: string;
}

export interface PlayerExpGainResult {
  expGained: number;
  oldLevel: number;
  newLevel: number;
  leveledUp: boolean;
  levelsGained: number;
  levelUpGoldBonus: number;
  levelUpFoodBonus: number;
}

const HERO_RARITY_MAP = new Map<string, string>(
  ((heroesData as any).heroes || []).map((h: any) => [h.id, h.rarity || 'B'])
);

export const SUMMONER_RANKS: readonly SummonerRankInfo[] = [
  { tierIndex: 1, name: 'ผู้ฝึกหัดสัตว์ป่า', icon: '🌱', color: '#92400e', bgTint: '#fef3c7', minLevel: 1 },
  { tierIndex: 2, name: 'นักสำรวจพนาไพร', icon: '🧭', color: '#475569', bgTint: '#f1f5f9', minLevel: 10 },
  { tierIndex: 3, name: 'ผู้พิทักษ์แห่งพงไพร', icon: '🛡️', color: '#b45309', bgTint: '#fef08a', minLevel: 20 },
  { tierIndex: 4, name: 'ปราชญ์อัญเชิญ', icon: '🔮', color: '#047857', bgTint: '#d1fae5', minLevel: 30 },
  { tierIndex: 5, name: 'จอมทัพจตุรธาตุ', icon: '⚔️', color: '#6d28d9', bgTint: '#ede9fe', minLevel: 40 },
  { tierIndex: 6, name: 'ตำนานแห่ง Animalia', icon: '👑', color: '#be123c', bgTint: '#ffe4e6', minLevel: 50 },
];

export const PLAYER_LEVEL_MILESTONES: readonly PlayerLevelMilestoneDef[] = [
  { level: 5, icon: '🎁', crystals: 30, gold: 1200, food: 800, rewardSummary: '💎 30 • 🪙 1,200 • 🍖 800' },
  { level: 10, icon: '🧭', crystals: 40, gold: 2000, compasses: 2, rewardSummary: '💎 40 • 🪙 2,000 • 🧭 เข็มทิศ ×2' },
  { level: 15, icon: '🔍', crystals: 45, gold: 2800, magnifiers: 2, rewardSummary: '💎 45 • 🪙 2,800 • 🔍 แว่นขยาย ×2' },
  { level: 20, icon: '🥚', crystals: 60, gold: 4000, goldEggs: 1, rewardSummary: '💎 60 • 🪙 4,000 • 🟡 ไข่ทอง ×1' },
  { level: 25, icon: '🎟️', crystals: 60, gold: 5000, dungeonTickets: 2, rewardSummary: '💎 60 • 🪙 5,000 • 🎟️ ตั๋วดันเจี้ยน ×2' },
  { level: 30, icon: '🔮', crystals: 75, gold: 6500, magnifiers: 3, rewardSummary: '💎 75 • 🪙 6,500 • 🔍 แว่นขยาย ×3' },
  { level: 35, icon: '🧭', crystals: 80, gold: 8000, compasses: 3, rewardSummary: '💎 80 • 🪙 8,000 • 🧭 เข็มทิศ ×3' },
  { level: 40, icon: '🥚', crystals: 90, gold: 10000, goldEggs: 1, rewardSummary: '💎 90 • 🪙 10,000 • 🟡 ไข่ทอง ×1' },
  { level: 45, icon: '🎟️', crystals: 95, gold: 12000, dungeonTickets: 3, rewardSummary: '💎 95 • 🪙 12,000 • 🎟️ ตั๋วดันเจี้ยน ×3' },
  { level: 50, icon: '👑', crystals: 110, gold: 15000, magnifiers: 4, rewardSummary: '💎 110 • 🪙 15,000 • 🔍 แว่นขยาย ×4' },
  { level: 55, icon: '✨', crystals: 115, gold: 18000, compasses: 4, rewardSummary: '💎 115 • 🪙 18,000 • 🧭 เข็มทิศ ×4' },
  { level: 60, icon: '🏆', crystals: 150, gold: 25000, goldEggs: 1, rewardSummary: '💎 150 • 🪙 25,000 • 🟡 ไข่ทอง ×1' },
];

export const TITLE_COLLECTION_MILESTONES: readonly TitleCollectionMilestoneDef[] = [
  { count: 3, icon: '🏷️', crystals: 40, gold: 2000, rewardSummary: '💎 40 • 🪙 2,000' },
  { count: 6, icon: '🎖️', crystals: 70, gold: 4000, rewardSummary: '💎 70 • 🪙 4,000' },
  { count: 10, icon: '🌟', crystals: 100, gold: 7000, rewardSummary: '💎 100 • 🪙 7,000' },
  { count: 14, icon: '👑', crystals: 150, gold: 12000, goldEggs: 1, rewardSummary: '💎 150 • 🪙 12,000 • 🟡 ไข่ทอง ×1' },
];

function getTotalHardStars(save: PlayerSaveData): number {
  const hard = save.clearedHardStages || {};
  return Object.values(hard).reduce((sum, r) => sum + (r?.stars || 0), 0);
}

function getMaxAccessoryEnhance(save: PlayerSaveData): number {
  const recorded = save.playerProfile?.highestAccessoryEnhance || 0;
  const invMax = Object.values(save.inventory?.accessories || {}).reduce(
    (mx, item) => Math.max(mx, item?.enhanceLevel || 0),
    0
  );
  return Math.max(recorded, invMax);
}

function hasRankSAccessory(save: PlayerSaveData): boolean {
  if (save.playerProfile?.hasCraftedRankS) return true;
  return Object.values(save.inventory?.accessories || {}).some((item) => item?.rarity === 'S');
}

function countMaxSpeciesResearch(save: PlayerSaveData): number {
  const sp = save.researchProgress?.species || {};
  return Object.values(sp).filter((rec) => (rec?.level || 0) >= 5).length;
}

function hasMaxPetUpgradeResearch(save: PlayerSaveData): boolean {
  return Object.values(save.ownedHeroes || {}).some(
    (h) => (h?.natureLevel || 1) >= 5 || (h?.expeditionLevel || 0) >= 5 || (h?.abilityLevel || 0) >= 5
  );
}

function hasMythicBossRushRank(save: PlayerSaveData): boolean {
  const best = save.bossRushProgress?.bestWeeklyScore || 0;
  const tier = save.playerProfile?.highestBossRushTier || '';
  return tier === 'mythic' || best >= 180000;
}

function hasGoldBossRushRank(save: PlayerSaveData): boolean {
  const best = save.bossRushProgress?.bestWeeklyScore || 0;
  const tier = save.playerProfile?.highestBossRushTier || '';
  return ['gold', 'platinum', 'diamond', 'master', 'mythic'].includes(tier) || best >= 45000;
}

export const PLAYER_TITLES: readonly PlayerTitleDef[] = [
  // 🗺️ ผจญภัย
  {
    id: 'rookie_traveler',
    name: 'นักเดินทางหน้าใหม่',
    icon: '🗺️',
    category: 'adventure',
    rarity: 'common',
    requirementText: 'ผ่านด่านเนื้อเรื่อง 1-10',
    bonusText: 'ทองจากด่าน +4%, เสบียง +4%',
    bonuses: { goldBonusPct: 4, foodBonusPct: 4 },
    evaluateProgress: (s) => {
      const ok = Boolean(s.clearedStages?.['stage_1_10']);
      return { current: ok ? 1 : 0, target: 1, unlocked: ok };
    },
  },
  {
    id: 'wild_conqueror',
    name: 'ผู้พิชิตแดนเถื่อน',
    icon: '⚔️',
    category: 'adventure',
    rarity: 'rare',
    requirementText: 'ผ่านด่านเนื้อเรื่อง 5-10',
    bonusText: 'ATK +2%, Max HP +2%',
    bonuses: { atkPct: 0.02, hpPct: 0.02 },
    evaluateProgress: (s) => {
      const ok = Boolean(s.clearedStages?.['stage_5_10']);
      return { current: ok ? 1 : 0, target: 1, unlocked: ok };
    },
  },
  {
    id: 'hero_of_animalia',
    name: 'วีรชนแห่ง Animalia',
    icon: '🌟',
    category: 'adventure',
    rarity: 'epic',
    requirementText: 'ผ่านด่านเนื้อเรื่อง 10-10',
    bonusText: 'ATK +3%, DEF +3%, ทองจากด่าน +5%',
    bonuses: { atkPct: 0.03, defPct: 0.03, goldBonusPct: 5 },
    evaluateProgress: (s) => {
      const ok = Boolean(s.clearedStages?.['stage_10_10']);
      return { current: ok ? 1 : 0, target: 1, unlocked: ok };
    },
  },
  {
    id: 'void_vanquisher',
    name: 'ผู้สยบความมืดมิด',
    icon: '🔥',
    category: 'adventure',
    rarity: 'legendary',
    requirementText: 'สะสมดาวโหมดยากครบ 60 🔥',
    bonusText: 'ATK +4%, CRI +3%, เจาะเกราะ +3%',
    bonuses: { atkPct: 0.04, criFlat: 3, abFlat: 3 },
    evaluateProgress: (s) => {
      const cur = getTotalHardStars(s);
      return { current: Math.min(60, cur), target: 60, unlocked: cur >= 60 };
    },
  },

  // 🗼 ท้าทาย
  {
    id: 'tower_climber',
    name: 'นักปีนหอคอย',
    icon: '🗼',
    category: 'challenge',
    rarity: 'rare',
    requirementText: 'ผ่านหอคอยไร้ที่สิ้นสุดชั้น 25',
    bonusText: 'DEF +3%, Block +2%',
    bonuses: { defPct: 0.03, blockFlat: 2 },
    evaluateProgress: (s) => {
      const cur = s.towerProgress?.highestFloorEver || 0;
      return { current: Math.min(25, cur), target: 25, unlocked: cur >= 25 };
    },
  },
  {
    id: 'tower_sovereign',
    name: 'จ้าวแห่งหอคอย',
    icon: '👑',
    category: 'challenge',
    rarity: 'legendary',
    requirementText: 'พิชิตหอคอยไร้ที่สิ้นสุดชั้น 100',
    bonusText: 'Max HP +4%, ATK +3%, DEF +3%',
    bonuses: { hpPct: 0.04, atkPct: 0.03, defPct: 0.03 },
    evaluateProgress: (s) => {
      const cur = s.towerProgress?.highestFloorEver || 0;
      return { current: Math.min(100, cur), target: 100, unlocked: cur >= 100 };
    },
  },
  {
    id: 'giant_slayer',
    name: 'นักล่าอสูรยักษ์',
    icon: '🐉',
    category: 'challenge',
    rarity: 'rare',
    requirementText: 'ทำคะแนน Boss Rush ระดับ Gold ขึ้นไป',
    bonusText: 'ความแรงคริติคอล +8%, ATK +2%',
    bonuses: { criDmgPct: 0.08, atkPct: 0.02 },
    evaluateProgress: (s) => {
      const ok = hasGoldBossRushRank(s);
      return { current: ok ? 1 : 0, target: 1, unlocked: ok };
    },
  },
  {
    id: 'apex_hunter',
    name: 'ผู้พิชิตจ้าวอสูร',
    icon: '☄️',
    category: 'challenge',
    rarity: 'legendary',
    requirementText: 'ทำคะแนน Boss Rush ระดับ Mythic',
    bonusText: 'ATK +4%, ความแรงคริติคอล +10%',
    bonuses: { atkPct: 0.04, criDmgPct: 0.10 },
    evaluateProgress: (s) => {
      const ok = hasMythicBossRushRank(s);
      return { current: ok ? 1 : 0, target: 1, unlocked: ok };
    },
  },

  // 🐾 นักสะสม
  {
    id: 'nest_caretaker',
    name: 'ผู้ดูแลรังไข่',
    icon: '🥚',
    category: 'collector',
    rarity: 'common',
    requirementText: 'ฟักไข่สัตว์เลี้ยงครบ 15 ฟอง',
    bonusText: 'ลดเวลาฟักไข่ -5%',
    bonuses: { hatchTimeRedPct: 5 },
    evaluateProgress: (s) => {
      const cur = Math.max(s.playerProfile?.totalEggsHatched || 0, Math.max(0, Object.keys(s.ownedHeroes || {}).length - 2));
      return { current: Math.min(15, cur), target: 15, unlocked: cur >= 15 };
    },
  },
  {
    id: 'wildlife_sage',
    name: 'ปราชญ์แห่งสัตว์ป่า',
    icon: '📖',
    category: 'collector',
    rarity: 'rare',
    requirementText: 'ครอบครองสัตว์เลี้ยงครบ 30 สายพันธุ์',
    bonusText: 'Max SP +4, เสบียงจากด่าน +6%',
    bonuses: { maxSpFlat: 4, foodBonusPct: 6 },
    evaluateProgress: (s) => {
      const cur = Object.keys(s.ownedHeroes || {}).length;
      return { current: Math.min(30, cur), target: 30, unlocked: cur >= 30 };
    },
  },
  {
    id: 'mythic_summoner',
    name: 'ผู้อัญเชิญแห่งตำนาน',
    icon: '✨',
    category: 'collector',
    rarity: 'legendary',
    requirementText: 'ครอบครองสัตว์เลี้ยงระดับ SS อย่างน้อย 1 ตัว',
    bonusText: 'Max HP +3%, ATK +3%, SPD +2%',
    bonuses: { hpPct: 0.03, atkPct: 0.03, spdPct: 0.02 },
    evaluateProgress: (s) => {
      const ok = Object.keys(s.ownedHeroes || {}).some((id) => HERO_RARITY_MAP.get(id) === 'SS');
      return { current: ok ? 1 : 0, target: 1, unlocked: ok };
    },
  },

  // 🔬 วิจัยและสำรวจ
  {
    id: 'forest_scout',
    name: 'นักสำรวจพนาไพร',
    icon: '🧭',
    category: 'research_exp',
    rarity: 'common',
    requirementText: 'ส่งทีมสำรวจสำเร็จครบ 15 รอบ',
    bonusText: 'ปริมาณของสำรวจ +5%',
    bonuses: { expYieldPct: 5 },
    evaluateProgress: (s) => {
      const cur = s.expeditionProgress?.totalCompleted || 0;
      return { current: Math.min(15, cur), target: 15, unlocked: cur >= 15 };
    },
  },
  {
    id: 'golden_explorer',
    name: 'นายพรานมือทอง',
    icon: '🗺️',
    category: 'research_exp',
    rarity: 'epic',
    requirementText: 'ส่งทีมสำรวจสำเร็จครบ 60 รอบ',
    bonusText: 'ปริมาณของสำรวจ +8%, Great Success +4%',
    bonuses: { expYieldPct: 8, expGreatPct: 4 },
    evaluateProgress: (s) => {
      const cur = s.expeditionProgress?.totalCompleted || 0;
      return { current: Math.min(60, cur), target: 60, unlocked: cur >= 60 };
    },
  },
  {
    id: 'junior_researcher',
    name: 'นักวิจัยรุ่นใหม่',
    icon: '🔬',
    category: 'research_exp',
    rarity: 'rare',
    requirementText: 'วิจัยสายพันธุ์ครบ Lv.5 อย่างน้อย 3 ตัว',
    bonusText: 'แต้มวิจัยสายพันธุ์ RP +10%',
    bonuses: { researchRpPct: 10 },
    evaluateProgress: (s) => {
      const cur = countMaxSpeciesResearch(s);
      return { current: Math.min(3, cur), target: 3, unlocked: cur >= 3 };
    },
  },
  {
    id: 'genetic_archmage',
    name: 'มหาปราชญ์พันธุกรรม',
    icon: '🧬',
    category: 'research_exp',
    rarity: 'legendary',
    requirementText: 'อัปนิสัย/สำรวจ/ศักยภาพถึง Lv.5 อย่างน้อย 1 ตัว',
    bonusText: 'โอกาสวิจัยรายตัวสำเร็จ +3%, แต้ม RP +10%',
    bonuses: { researchSuccessPct: 3, researchRpPct: 10 },
    evaluateProgress: (s) => {
      const ok = hasMaxPetUpgradeResearch(s);
      return { current: ok ? 1 : 0, target: 1, unlocked: ok };
    },
  },

  // ⚒️ ช่างฝีมือ
  {
    id: 'apprentice_smith',
    name: 'ช่างตีเหล็กฝึกหัด',
    icon: '🔨',
    category: 'craft',
    rarity: 'common',
    requirementText: 'ตีบวกเครื่องประดับถึง +10',
    bonusText: 'ทองจากด่าน +5%',
    bonuses: { goldBonusPct: 5 },
    evaluateProgress: (s) => {
      const cur = getMaxAccessoryEnhance(s);
      return { current: Math.min(10, cur), target: 10, unlocked: cur >= 10 };
    },
  },
  {
    id: 'relic_grandmaster',
    name: 'ปรมาจารย์เครื่องประดับ',
    icon: '💎',
    category: 'craft',
    rarity: 'epic',
    requirementText: 'ตีบวกถึง +15 หรือครอบครองเครื่องประดับระดับ S',
    bonusText: 'DEF +3%, Block +2%, Max HP +2%',
    bonuses: { defPct: 0.03, blockFlat: 2, hpPct: 0.02 },
    evaluateProgress: (s) => {
      const ok = getMaxAccessoryEnhance(s) >= 15 || hasRankSAccessory(s);
      return { current: ok ? 1 : 0, target: 1, unlocked: ok };
    },
  },

  // 👑 เลเวลหลัก
  {
    id: 'legend_of_animalia',
    name: 'ตำนานแห่ง Animalia',
    icon: '👑',
    category: 'level',
    rarity: 'legendary',
    requirementText: 'LV ผู้เล่นหลักถึง Lv.50',
    bonusText: 'ATK +3%, DEF +3%, Max HP +3%, ทอง +6%',
    bonuses: { atkPct: 0.03, defPct: 0.03, hpPct: 0.03, goldBonusPct: 6 },
    evaluateProgress: (s) => {
      const cur = s.playerLevel || 1;
      return { current: Math.min(50, cur), target: 50, unlocked: cur >= 50 };
    },
  },
];

export const PLAYER_TITLE_MAP = new Map<PlayerTitleId, PlayerTitleDef>(
  PLAYER_TITLES.map((t) => [t.id, t])
);

/** คำนวณ EXP ที่ต้องใช้เพื่อเลื่อนจาก level -> level + 1 */
export function getPlayerExpRequiredForLevel(level: number): number {
  const lv = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(level || 1)));
  if (lv >= MAX_PLAYER_LEVEL) return 0;
  // โค้งเรียบเนียน: Lv.1 = 100, Lv.10 = 385, Lv.20 = 780, Lv.30 = 1,285, Lv.50 = 2,520, Lv.59 = 3,180
  return Math.round(100 + (lv - 1) * 24 + Math.pow(lv - 1, 1.55) * 3.1);
}

/** ยศผู้อัญเชิญตามเลเวล */
export function getSummonerRankInfo(level: number): SummonerRankInfo {
  const lv = Math.max(1, Math.floor(level || 1));
  let matched = SUMMONER_RANKS[0];
  for (const r of SUMMONER_RANKS) {
    if (lv >= r.minLevel) matched = r;
  }
  return matched;
}

/** โบนัสติดตัวถาวรจาก LV ผู้เล่นหลัก (คุมเพดานสมดุล) */
export function getPlayerLevelPerks(level: number): {
  hatchTimeRedPct: number;
  bonusStorageSlots: number;
  stageGoldFoodBonusPct: number;
  combatHpPct: number;
  combatAtkPct: number;
  combatDefPct: number;
} {
  const lv = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(level || 1)));
  const per5 = Math.floor(lv / 5);
  const per10 = Math.floor(lv / 10);
  const combatPct = Math.min(0.06, per10 * 0.01);
  return {
    hatchTimeRedPct: Math.min(10, per5),
    bonusStorageSlots: Math.min(30, per10 * 5),
    stageGoldFoodBonusPct: Math.min(12, per10 * 2),
    combatHpPct: combatPct,
    combatAtkPct: combatPct,
    combatDefPct: combatPct,
  };
}

class PlayerProfileManager {
  private static instance: PlayerProfileManager;

  public static getInstance(): PlayerProfileManager {
    if (!PlayerProfileManager.instance) {
      PlayerProfileManager.instance = new PlayerProfileManager();
    }
    return PlayerProfileManager.instance;
  }

  public ensureProfileData(save: PlayerSaveData = saveManager.getData()) {
    if (!save.playerProfile) {
      save.playerProfile = {
        equippedTitleId: null,
        claimedLevelMilestones: [],
        claimedTitleMilestones: [],
        totalEggsHatched: 0,
        highestAccessoryEnhance: 0,
        hasCraftedRankS: false,
        retroactiveExpSynced: false,
      };
    }
    if (!Array.isArray(save.playerProfile.claimedLevelMilestones)) {
      save.playerProfile.claimedLevelMilestones = [];
    }
    if (!Array.isArray(save.playerProfile.claimedTitleMilestones)) {
      save.playerProfile.claimedTitleMilestones = [];
    }
    if (typeof save.playerLevel !== 'number' || save.playerLevel < 1) {
      save.playerLevel = 1;
    }
    if (typeof save.playerExp !== 'number' || save.playerExp < 0) {
      save.playerExp = 0;
    }
    return save.playerProfile;
  }

  /** คำนวณและมอบ EXP ย้อนหลัง 1 ครั้งสำหรับเซฟเดิมที่มีความคืบหน้าอยู่แล้ว */
  public syncRetroactivePlayerProgress(): number {
    const save = saveManager.getData();
    const prof = this.ensureProfileData(save);
    if (prof.retroactiveExpSynced) return 0;

    let retroExp = 0;
    // ด่านเนื้อเรื่องปกติที่ผ่านแล้ว
    const normalCleared = Object.keys(save.clearedStages || {});
    for (const sid of normalCleared) {
      const m = /^stage_(\d+)_/.exec(sid);
      const ch = m ? Number(m[1]) : 1;
      retroExp += 55 + ch * 12;
    }
    // ด่านโหมดยากที่ผ่านแล้ว
    const hardCleared = Object.keys(save.clearedHardStages || {});
    for (const sid of hardCleared) {
      const m = /^stage_(\d+)_/.exec(sid);
      const ch = m ? Number(m[1]) : 1;
      retroExp += 75 + ch * 15;
    }
    // หอคอยไร้ที่สิ้นสุด
    retroExp += (save.towerProgress?.highestFloorEver || 0) * 35;
    // สำรวจ & วิจัย
    retroExp += (save.expeditionProgress?.totalCompleted || 0) * 20;
    retroExp += (save.researchProgress?.totalCompleted || 0) * 25;
    // สัตว์เลี้ยงที่ครอบครอง
    retroExp += Math.max(0, Object.keys(save.ownedHeroes || {}).length - 2) * 18;

    prof.retroactiveExpSynced = true;
    if (retroExp > 0) {
      this.applyExpInternal(save, retroExp, false);
    }
    saveManager.save();
    return retroExp;
  }

  private applyExpInternal(save: PlayerSaveData, amount: number, grantPerLevelGift: boolean): PlayerExpGainResult {
    const oldLevel = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(save.playerLevel || 1)));
    let curLevel = oldLevel;
    let curExp = Math.max(0, Math.floor(save.playerExp || 0));
    let totalGold = 0;
    let totalFood = 0;

    if (amount > 0 && curLevel < MAX_PLAYER_LEVEL) {
      curExp += Math.floor(amount);
      while (curLevel < MAX_PLAYER_LEVEL) {
        const req = getPlayerExpRequiredForLevel(curLevel);
        if (req <= 0 || curExp < req) break;
        curExp -= req;
        curLevel++;
        if (grantPerLevelGift) {
          const g = 250 + curLevel * 35;
          const f = 150 + curLevel * 20;
          totalGold += g;
          totalFood += f;
        }
      }
      if (curLevel >= MAX_PLAYER_LEVEL) {
        curExp = 0;
      }
    }

    save.playerLevel = curLevel;
    save.playerExp = curExp;
    if (totalGold > 0) save.inventory.gold = (save.inventory.gold || 0) + totalGold;
    if (totalFood > 0) save.inventory.food = (save.inventory.food || 0) + totalFood;

    return {
      expGained: Math.max(0, Math.floor(amount)),
      oldLevel,
      newLevel: curLevel,
      leveledUp: curLevel > oldLevel,
      levelsGained: curLevel - oldLevel,
      levelUpGoldBonus: totalGold,
      levelUpFoodBonus: totalFood,
    };
  }

  /** เพิ่ม EXP ผู้เล่นหลัก + แจกโบนัสเลื่อนเลเวลอัตโนมัติ */
  public addPlayerExp(amount: number): PlayerExpGainResult {
    const save = saveManager.getData();
    this.ensureProfileData(save);
    const res = this.applyExpInternal(save, amount, true);
    saveManager.save();
    return res;
  }

  /** ดึงรายการฉายาทั้งหมดพร้อมสถานะปลดล็อกและความคืบหน้า */
  public getTitleStatuses(save: PlayerSaveData = saveManager.getData()): Array<{
    def: PlayerTitleDef;
    current: number;
    target: number;
    unlocked: boolean;
    equipped: boolean;
  }> {
    const prof = this.ensureProfileData(save);
    return PLAYER_TITLES.map((def) => {
      const p = def.evaluateProgress(save);
      return {
        def,
        current: p.current,
        target: p.target,
        unlocked: p.unlocked,
        equipped: prof.equippedTitleId === def.id && p.unlocked,
      };
    });
  }

  public getEquippedTitle(save: PlayerSaveData = saveManager.getData()): PlayerTitleDef | null {
    const prof = this.ensureProfileData(save);
    if (!prof.equippedTitleId) return null;
    const def = PLAYER_TITLE_MAP.get(prof.equippedTitleId as PlayerTitleId);
    if (!def) return null;
    if (!def.evaluateProgress(save).unlocked) return null;
    return def;
  }

  public equipTitle(titleId: PlayerTitleId | null): { success: boolean; message: string } {
    const save = saveManager.getData();
    const prof = this.ensureProfileData(save);
    if (!titleId) {
      prof.equippedTitleId = null;
      saveManager.save();
      return { success: true, message: 'ถอดฉายาที่สวมใส่อยู่เรียบร้อยแล้ว' };
    }
    const def = PLAYER_TITLE_MAP.get(titleId);
    if (!def) return { success: false, message: 'ไม่พบฉายาที่เลือก' };
    if (!def.evaluateProgress(save).unlocked) {
      return { success: false, message: `ยังไม่ปลดล็อกฉายา [${def.name}]` };
    }
    prof.equippedTitleId = titleId;
    saveManager.save();
    return { success: true, message: `🏷️ สวมใส่ฉายา [${def.icon} ${def.name}] เรียบร้อย! (${def.bonusText})` };
  }

  /** รวมโบนัสทั้งหมดจาก LV ผู้เล่นหลัก + ฉายาที่สวมใส่อยู่ (1 ชิ้น) */
  public getCombinedBonuses(save: PlayerSaveData = saveManager.getData()): PlayerProfileBonuses {
    const perks = getPlayerLevelPerks(save.playerLevel || 1);
    const activeTitle = this.getEquippedTitle(save);
    const tb = activeTitle?.bonuses || {};
    return {
      hpPct: perks.combatHpPct + (tb.hpPct || 0),
      atkPct: perks.combatAtkPct + (tb.atkPct || 0),
      defPct: perks.combatDefPct + (tb.defPct || 0),
      spdPct: tb.spdPct || 0,
      criFlat: tb.criFlat || 0,
      criDmgPct: tb.criDmgPct || 0,
      abFlat: tb.abFlat || 0,
      blockFlat: tb.blockFlat || 0,
      maxSpFlat: tb.maxSpFlat || 0,
      goldBonusPct: perks.stageGoldFoodBonusPct + (tb.goldBonusPct || 0),
      foodBonusPct: perks.stageGoldFoodBonusPct + (tb.foodBonusPct || 0),
      hatchTimeRedPct: perks.hatchTimeRedPct + (tb.hatchTimeRedPct || 0),
      bonusStorageSlots: perks.bonusStorageSlots,
      expYieldPct: tb.expYieldPct || 0,
      expGreatPct: tb.expGreatPct || 0,
      researchRpPct: tb.researchRpPct || 0,
      researchSuccessPct: tb.researchSuccessPct || 0,
    };
  }

  /** กดรับหีบหมุดหมายเลเวลผู้เล่น (ทุก 5 เลเวล) */
  public claimLevelMilestone(level: number): { success: boolean; message: string } {
    const save = saveManager.getData();
    const prof = this.ensureProfileData(save);
    const ms = PLAYER_LEVEL_MILESTONES.find((m) => m.level === level);
    if (!ms) return { success: false, message: 'ไม่พบหมุดหมายเลเวลที่เลือก' };
    if ((save.playerLevel || 1) < ms.level) {
      return { success: false, message: `ต้องถึง Lv.${ms.level} ก่อนจึงจะรับรางวัลนี้ได้` };
    }
    if (prof.claimedLevelMilestones.includes(ms.level)) {
      return { success: false, message: `รับรางวัลหมุดหมาย Lv.${ms.level} ไปแล้ว` };
    }

    if (ms.crystals) saveManager.addCrystals(ms.crystals);
    if (ms.gold) saveManager.addGold(ms.gold);
    if (ms.food) saveManager.addFood(ms.food);
    if (ms.magnifiers) saveManager.addResearchMagnifiers(ms.magnifiers);
    if (ms.compasses) saveManager.addExpeditionCompasses(ms.compasses);
    if (ms.dungeonTickets) saveManager.addDungeonTickets(ms.dungeonTickets);
    if (ms.goldEggs) saveManager.addEggs('gold', ms.goldEggs);

    prof.claimedLevelMilestones.push(ms.level);
    saveManager.save();
    return { success: true, message: `🎁 รับรางวัลผู้อัญเชิญ Lv.${ms.level}: ${ms.rewardSummary}` };
  }

  /** กดรับหีบหมุดหมายสะสมฉายาครบ 3 / 6 / 10 / 14 */
  public claimTitleCollectionMilestone(count: number): { success: boolean; message: string } {
    const save = saveManager.getData();
    const prof = this.ensureProfileData(save);
    const ms = TITLE_COLLECTION_MILESTONES.find((m) => m.count === count);
    if (!ms) return { success: false, message: 'ไม่พบหมุดหมายสะสมฉายา' };
    const unlockedCount = this.getTitleStatuses(save).filter((t) => t.unlocked).length;
    if (unlockedCount < ms.count) {
      return { success: false, message: `ต้องปลดล็อกครบ ${ms.count} ฉายาก่อน (ปัจจุบัน ${unlockedCount})` };
    }
    if (prof.claimedTitleMilestones.includes(ms.count)) {
      return { success: false, message: `รับรางวัลสะสม ${ms.count} ฉายาไปแล้ว` };
    }

    if (ms.crystals) saveManager.addCrystals(ms.crystals);
    if (ms.gold) saveManager.addGold(ms.gold);
    if (ms.goldEggs) saveManager.addEggs('gold', ms.goldEggs);

    prof.claimedTitleMilestones.push(ms.count);
    saveManager.save();
    return { success: true, message: `🎁 รับรางวัลสะสมครบ ${ms.count} ฉายา: ${ms.rewardSummary}` };
  }

  /** นับจำนวนหีบรางวัลที่กดรับได้ (แสดงจุดแดงบนแถบโปรไฟล์ Header) */
  public getClaimableAlertCount(save: PlayerSaveData = saveManager.getData()): number {
    const prof = this.ensureProfileData(save);
    const lv = save.playerLevel || 1;
    const lvReady = PLAYER_LEVEL_MILESTONES.filter(
      (m) => lv >= m.level && !prof.claimedLevelMilestones.includes(m.level)
    ).length;
    const unlockedTitles = this.getTitleStatuses(save).filter((t) => t.unlocked).length;
    const titleReady = TITLE_COLLECTION_MILESTONES.filter(
      (m) => unlockedTitles >= m.count && !prof.claimedTitleMilestones.includes(m.count)
    ).length;
    return lvReady + titleReady;
  }
}

export const playerProfileManager = PlayerProfileManager.getInstance();

// ผูก Listener เก็บ EXP ผู้เล่นหลักอัตโนมัติจากเหตุการณ์ในเกม (Campaign / Tower / Hatching)
saveManager.onGameplayEvent((ev) => {
  if (ev.type === 'campaign_win') {
    const m = /^stage_(\d+)_/.exec(ev.stageId || '');
    const ch = m ? Number(m[1]) : 1;
    const exp = ev.isFirstClear ? Math.min(180, 60 + ch * 12) : Math.min(25, 12 + ch);
    playerProfileManager.addPlayerExp(exp);
  } else if (ev.type === 'tower_win') {
    playerProfileManager.addPlayerExp(35);
  } else if (ev.type === 'egg_hatched') {
    const save = saveManager.getData();
    const prof = playerProfileManager.ensureProfileData(save);
    prof.totalEggsHatched = (prof.totalEggsHatched || 0) + Math.max(1, ev.count || 1);
    playerProfileManager.addPlayerExp(25 * Math.max(1, ev.count || 1));
  }
});
