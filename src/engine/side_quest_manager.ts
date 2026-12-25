/**
 * SideQuestManager: ระบบเควสย่อยประจำบท (Chapter Side-Quests / Guild Contracts) บทที่ 1–10
 *
 * หลักการออกแบบเศรษฐกิจและเกมเพลย์ (Anti-Inflation Guardrails):
 * - บทละ 5 เควส × 10 บท = 50 เควสย่อยถาวร (รับรางวัลครั้งเดียวต่อเควส ป้องกันการปั๊มซ้ำไม่จำกัด)
 * - โหมด A (Auto-Tracking): เมื่อปลดล็อกบทไหน เควสย่อยของบทนั้นเริ่มนับความคืบหน้าอัตโนมัติทันที
 * - คละความยาก ★ ง่าย · ★★ ปานกลาง · ★★★ ท้าทาย ครบ 5 มิติ:
 *   1) 🌿 หาของเฉพาะถิ่น (Field Gathering — ไอเทมเควสเก็บในตัวนับภารกิจ ไม่รกคลังและขายไม่ได้)
 *   2) ⚔️ ล่ามอนสเตอร์ (Monster Bounty — กำจัดศัตรูเป้าหมายในบท)
 *   3) 📦 ส่งมอบระบายคลัง (Resource Sink) / 🧭 สำรวจ & 🔬 วิจัย (เชื่อมระบบหลักเข้ากับบท)
 *   4) 🎯 โจทย์ยุทธวิธี (Tactical Trial — เงื่อนไขธาตุ/พ้องเผ่า/จำกัดรอบไม่ตาย)
 *   5) 👑 สัญญาปราบบอสขั้นสูง (Apex Boss — เคลียร์บอสประจำบท 3 ดาว)
 * - เพดานเศรษฐกิจเข้มงวด: รางวัลทอง/เสบียง/หินตีบวก/ผงมนตรา รวมทั้งบท ≤ 15% ของ First Clear บทนั้น,
 *   แจกคริสตัลเฉพาะหีบพิชิตครบ 5/5 ประจำบทเท่านั้น (รวมทั้งเกม 1,000 💎 ≈ 4.5% ของเนื้อเรื่องหลัก),
 *   ไม่มีไข่ตำนานฟรี ไม่มีเศษ SS ฟรี ไม่มีอุปกรณ์ตีบวกสูงสำเร็จรูป
 */

import stagesData from '../data/stages.json';
import heroesData from '../data/heroes.json';
import {
  saveManager,
  type PlayerSaveData,
  type Rarity,
  type SideQuestProgressData,
} from './save_manager';
import { computeTeamTribeResonance } from './pet_tribe';
import { ACCESSORY_BLUEPRINTS, ACCESSORY_SHARDS } from './crafting_manager';
import { getElementStoneMeta } from './skill_board_manager';

export type SideQuestKind = 'gather' | 'hunt' | 'delivery' | 'facility' | 'tactical' | 'apex_boss';
export type SideQuestDifficulty = 1 | 2 | 3;

export interface SideQuestDeliveryCost {
  food?: number;
  elementStones?: Record<string, number>;
  accessoryShards?: Record<string, number>;
}

export interface SideQuestRewardBundle {
  gold?: number;
  food?: number;
  warmth?: number;
  crystals?: number;
  enhanceStones?: number;
  arcaneDust?: number;
  expeditionCompasses?: number;
  researchMagnifiers?: number;
  elementStones?: Record<string, number>;
  blueprints?: Record<string, number>;
  accessoryShards?: Record<string, number>;
  omniShards?: Partial<Record<Rarity, number>>;
}

export interface SideQuestDefinition {
  id: string;
  chapter: number;
  order: number; // 1..5
  kind: SideQuestKind;
  difficulty: SideQuestDifficulty;
  icon: string;
  title: string;
  description: string;
  target: number;
  /** ปุ่มวาร์ปไปดำเนินการ */
  actionTarget:
    | { type: 'stage'; stageId: string; label: string }
    | { type: 'tab'; tab: 'expedition' | 'research' | 'campaign'; label: string }
    | { type: 'delivery'; label: string };
  /** สำหรับ kind === 'gather' */
  gather?: {
    itemName: string;
    itemIcon: string;
    stageIds: string[];
    dropChance: number; // 0..1
  };
  /** สำหรับ kind === 'hunt' */
  hunt?: {
    enemyIds: string[]; // ถ้าว่าง = นับทุกศัตรูที่ปราบในบทนี้
  };
  /** สำหรับ kind === 'delivery' (ระบายวัตถุดิบส่วนเกิน) */
  deliveryCost?: SideQuestDeliveryCost;
  /** สำหรับ kind === 'facility' */
  facility?: {
    source: 'expedition' | 'research';
    zoneId?: string; // ถ้าไม่ระบุ = โซนใดก็ได้
  };
  /** สำหรับ kind === 'tactical' */
  tactical?: {
    stageIds?: string[]; // ถ้าว่าง = ด่านใดก็ได้ในบทนี้
    requireElement?: string; // ต้องมีสัตว์ธาตุนี้อย่างน้อย 1 ตัวในทีมที่ชนะ
    requireSameTribe?: boolean; // ชนะด้วยพ้องเผ่าพันธุ์ (2 ตัวขึ้นไปเผ่าเดียวกัน)
    maxRounds?: number;
    requireNoKnockout?: boolean;
  };
  /** สำหรับ kind === 'apex_boss' */
  apexBoss?: {
    stageId: string;
    requireStars: number;
  };
  rewards: SideQuestRewardBundle;
}

export interface ChapterSideQuestChestDef {
  chapter: number;
  sealName: string;
  sealIcon: string;
  rewards: SideQuestRewardBundle;
}

export interface SideQuestBattleContext {
  stageId: string;
  chapter: number;
  rounds: number;
  stars: number;
  noKnockout: boolean;
  playerHeroIds: string[];
  defeatedEnemyIds: string[];
  isSandbox?: boolean;
  isSweep?: boolean;
}

export interface SideQuestBattleUpdate {
  questId: string;
  chapter: number;
  icon: string;
  title: string;
  progress: number;
  target: number;
  justCompleted: boolean;
  droppedItemLabel?: string;
}

export interface SideQuestItemStatus {
  def: SideQuestDefinition;
  chapterUnlocked: boolean;
  progress: number;
  target: number;
  isCompleted: boolean;
  isClaimed: boolean;
  canClaim: boolean;
  canAffordDelivery: boolean;
  missingDeliveryHints: string[];
}

export interface ChapterSideQuestSummary {
  chapter: number;
  chapterName: string;
  isUnlocked: boolean;
  quests: SideQuestItemStatus[];
  claimedCount: number;
  totalCount: number;
  claimableQuestsCount: number;
  chestDef: ChapterSideQuestChestDef;
  chestUnlocked: boolean;
  chestClaimed: boolean;
  chestCanClaim: boolean;
  totalClaimable: number;
}

export interface SideQuestClaimResult {
  success: boolean;
  message: string;
  rewardsSummary?: string;
}

interface RawChapterMeta {
  chapter: number;
  chapterName: string;
  requiredStageId?: string | null;
}

const CHAPTER_LIST: RawChapterMeta[] =
  ((stagesData as { chapters?: RawChapterMeta[] }).chapters || []).map((c) => ({
    chapter: c.chapter,
    chapterName: c.chapterName,
    requiredStageId: c.requiredStageId ?? null,
  }));

const HERO_META_MAP = new Map<string, { id: string; element?: string; tribe?: string }>(
  ((heroesData as { heroes?: Array<{ id: string; element?: string; tribe?: string }> }).heroes || []).map((h) => [
    h.id,
    h,
  ])
);

// ============================================================================
// 1. หีบตราผู้พิทักษ์ประจำบท (10 บท • แจกคริสตัลเฉพาะที่นี่ รวมทั้งเกม 1,000 💎)
// ============================================================================

export const CHAPTER_SIDE_QUEST_CHESTS: readonly ChapterSideQuestChestDef[] = [
  {
    chapter: 1,
    sealName: 'ตราผู้พิทักษ์ป่าฝนต้นกำเนิด',
    sealIcon: '🌿',
    rewards: { crystals: 60, blueprints: { bp_bracelet_b: 1 }, omniShards: { B: 10 } },
  },
  {
    chapter: 2,
    sealName: 'ตราผู้พิทักษ์มหาสมุทรอเวจี',
    sealIcon: '🌊',
    rewards: { crystals: 70, blueprints: { bp_necklace_b: 1 }, omniShards: { B: 12 } },
  },
  {
    chapter: 3,
    sealName: 'ตราผู้พิทักษ์ปล่องเตาหลอมอัคคี',
    sealIcon: '🌋',
    rewards: { crystals: 80, blueprints: { bp_ring_a: 1 }, omniShards: { A: 10 } },
  },
  {
    chapter: 4,
    sealName: 'ตราผู้พิทักษ์แดนใต้พิภพทาร์ทารัส',
    sealIcon: '🕯️',
    rewards: { crystals: 90, blueprints: { bp_bracelet_a: 1 }, omniShards: { A: 12 } },
  },
  {
    chapter: 5,
    sealName: 'ตราผู้พิทักษ์เหมืองผลึกโลหิต',
    sealIcon: '💎',
    rewards: { crystals: 100, blueprints: { bp_necklace_a: 1 }, omniShards: { A: 15 } },
  },
  {
    chapter: 6,
    sealName: 'ตราผู้พิทักษ์มหาทะเลทรายสุริยัน',
    sealIcon: '☀️',
    rewards: { crystals: 100, blueprints: { bp_ring_a: 1 }, omniShards: { A: 18 } },
  },
  {
    chapter: 7,
    sealName: 'ตราผู้พิทักษ์ป้อมเวหาพายุอัสนี',
    sealIcon: '⚡',
    rewards: { crystals: 110, blueprints: { bp_bracelet_s: 1 }, omniShards: { S: 10 } },
  },
  {
    chapter: 8,
    sealName: 'ตราผู้พิทักษ์มหานครเหมันต์',
    sealIcon: '❄️',
    rewards: { crystals: 120, blueprints: { bp_necklace_s: 1 }, omniShards: { S: 12 } },
  },
  {
    chapter: 9,
    sealName: 'ตราผู้พิทักษ์ระเบียงมิติแตกร้าว',
    sealIcon: '🌌',
    rewards: { crystals: 130, blueprints: { bp_ring_s: 1 }, omniShards: { S: 15 } },
  },
  {
    chapter: 10,
    sealName: 'ตราผู้พิทักษ์แกนกลางสุญญากาศ',
    sealIcon: '👑',
    rewards: { crystals: 140, blueprints: { bp_ring_s: 1 }, omniShards: { S: 20 } },
  },
  {
    chapter: 11,
    sealName: 'ตราผู้ชำระล้างป่าฝนหมอกม่วง',
    sealIcon: '🌿',
    rewards: { crystals: 150, blueprints: { bp_bracelet_s: 1 }, omniShards: { S: 22 } },
  },
  {
    chapter: 12,
    sealName: 'ตราผู้พิชิตนครต้องสาปใต้สมุทร',
    sealIcon: '🦑',
    rewards: { crystals: 160, blueprints: { bp_necklace_s: 1 }, omniShards: { S: 24 } },
  },
  {
    chapter: 13,
    sealName: 'ตราผู้สยบแม็กม่าปะทุนิรันดร์',
    sealIcon: '🌋',
    rewards: { crystals: 170, blueprints: { bp_ring_s: 1 }, omniShards: { S: 26 } },
  },
  {
    chapter: 14,
    sealName: 'ตราผู้พิชิตโรงงานจักรกลใต้พิภพ',
    sealIcon: '⚙️',
    rewards: { crystals: 180, blueprints: { bp_bracelet_s: 1 }, omniShards: { S: 28 } },
  },
  {
    chapter: 15,
    sealName: 'ตราผู้ตัดวงจรพายุอัสนี',
    sealIcon: '⚡',
    rewards: { crystals: 190, blueprints: { bp_necklace_s: 1 }, omniShards: { S: 30 } },
  },
  {
    chapter: 16,
    sealName: 'ตราผู้ปิดตายห้องทดลองเพาะเชื้อ',
    sealIcon: '🧬',
    rewards: { crystals: 200, blueprints: { bp_ring_s: 1 }, omniShards: { S: 32 } },
  },
];

// ============================================================================
// 2. เควสย่อยประจำบททั้ง 50 เควส (บทละ 5 เควส • คุมงบรางวัล ≤ 15% ของ First Clear)
// ============================================================================

export const CHAPTER_SIDE_QUESTS: readonly SideQuestDefinition[] = [
  // -------------------- บทที่ 1: ป่าฝนต้นกำเนิด (FC: 8,630G / 4,250F) --------------------
  {
    id: 'sq_ch1_gather',
    chapter: 1,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🍄',
    title: 'เก็บตัวอย่างสปอร์เรืองแสง',
    description: 'ชนะด่าน 1-2 หรือ 1-3 เพื่อเก็บ "สปอร์เรืองแสง" ครบ 2 ชิ้น',
    target: 2,
    actionTarget: { type: 'stage', stageId: 'stage_1_2', label: 'ไปด่าน 1-2' },
    gather: {
      itemName: 'สปอร์เรืองแสง',
      itemIcon: '🍄',
      stageIds: ['stage_1_2', 'stage_1_3'],
      dropChance: 1.0,
    },
    rewards: { gold: 250, food: 150, elementStones: { plant: 2 } },
  },
  {
    id: 'sq_ch1_hunt',
    chapter: 1,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'กวาดล้างเถาวัลย์และปรสิตเงา',
    description: 'กำจัดศัตรูในบทที่ 1 รวม 4 ตัว (นับจากการลงด่านปกติและฟาร์มซ้ำ)',
    target: 4,
    actionTarget: { type: 'stage', stageId: 'stage_1_4', label: 'ไปด่าน 1-4' },
    hunt: { enemyIds: [] },
    rewards: { gold: 250, warmth: 8, elementStones: { fire: 1 } },
  },
  {
    id: 'sq_ch1_facility',
    chapter: 1,
    order: 3,
    kind: 'facility',
    difficulty: 2,
    icon: '🧭',
    title: 'เปิดเส้นทางสำรวจป่าโบราณ',
    description: 'ส่งทีมสำรวจที่ "ศูนย์สำรวจสัตว์ป่า" สำเร็จและรับรางวัล 1 ครั้ง (ปลดที่ด่าน 1-6)',
    target: 1,
    actionTarget: { type: 'tab', tab: 'expedition', label: 'ไปศูนย์สำรวจ' },
    facility: { source: 'expedition' },
    rewards: { food: 200, expeditionCompasses: 2 },
  },
  {
    id: 'sq_ch1_tactical',
    chapter: 1,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🔥',
    title: 'บททดสอบอัคคีสยบพงไพร',
    description: 'ชนะด่าน 1-5 ขึ้นไปในบทที่ 1 โดยมีสัตว์เลี้ยง "ธาตุไฟ" อยู่ในทีมอย่างน้อย 1 ตัว',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_1_5', label: 'ไปด่าน 1-5' },
    tactical: {
      stageIds: ['stage_1_5', 'stage_1_6', 'stage_1_7', 'stage_1_8', 'stage_1_9', 'stage_1_10'],
      requireElement: 'fire',
    },
    rewards: { gold: 300, food: 200, accessoryShards: { shard_accessory_b: 8 } },
  },
  {
    id: 'sq_ch1_apex',
    chapter: 1,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '👑',
    title: 'สยบราชันย์อุรังอุตังไร้รอยขีดข่วน',
    description: 'พิชิตบอสบทที่ 1 (ด่าน 1-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_1_10', label: 'ไปด่าน 1-10' },
    apexBoss: { stageId: 'stage_1_10', requireStars: 3 },
    rewards: { gold: 350, expeditionCompasses: 1, elementStones: { poison: 2 } },
  },

  // -------------------- บทที่ 2: มหาสมุทรอเวจี (FC: 7,800G / 3,310F / 53 Enh / 99 Dust) --------------------
  {
    id: 'sq_ch2_gather',
    chapter: 2,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🐚',
    title: 'เก็บไข่มุกปะการังต้องสาป',
    description: 'ชนะด่าน 2-1, 2-2 หรือ 2-3 เพื่อเก็บ "ไข่มุกปะการัง" ครบ 2 ชิ้น',
    target: 2,
    actionTarget: { type: 'stage', stageId: 'stage_2_1', label: 'ไปด่าน 2-1' },
    gather: {
      itemName: 'ไข่มุกปะการัง',
      itemIcon: '🐚',
      stageIds: ['stage_2_1', 'stage_2_2', 'stage_2_3'],
      dropChance: 1.0,
    },
    rewards: { gold: 250, food: 180, elementStones: { water: 2 } },
  },
  {
    id: 'sq_ch2_hunt',
    chapter: 2,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'ปราบอสูรร่องลึกสมุทร',
    description: 'กำจัดศัตรูในบทที่ 2 รวม 6 ตัว',
    target: 6,
    actionTarget: { type: 'stage', stageId: 'stage_2_6', label: 'ไปด่าน 2-6' },
    hunt: { enemyIds: [] },
    rewards: { gold: 250, enhanceStones: 3, elementStones: { lightning: 2 } },
  },
  {
    id: 'sq_ch2_delivery',
    chapter: 2,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'ส่งเสบียงค่ายชายฝั่ง (ระบายคลัง)',
    description: 'ส่งมอบ หินธาตุพืช ×2 และ เสบียง ×150 เพื่อแลกเข็มทิศสำรวจและผงมนตรา',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { elementStones: { plant: 2 }, food: 150 },
    rewards: { expeditionCompasses: 2, arcaneDust: 10 },
  },
  {
    id: 'sq_ch2_tactical',
    chapter: 2,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '⚡',
    title: 'อัสนีผ่าเกลียวคลื่น',
    description: 'ชนะด่านใดก็ได้ในบทที่ 2 โดยมีสัตว์ "ธาตุสายฟ้า" หรือ "ธาตุพืช" อยู่ในทีม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_2_5', label: 'ไปด่าน 2-5' },
    tactical: { requireElement: 'lightning' },
    rewards: { gold: 250, food: 220, enhanceStones: 3 },
  },
  {
    id: 'sq_ch2_apex',
    chapter: 2,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '👑',
    title: 'ผู้พิชิตจ้าวสมุทรเลเวียธาน',
    description: 'พิชิตบอสบทที่ 2 (ด่าน 2-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_2_10', label: 'ไปด่าน 2-10' },
    apexBoss: { stageId: 'stage_2_10', requireStars: 3 },
    rewards: { gold: 300, arcaneDust: 6, warmth: 10 },
  },

  // -------------------- บทที่ 3: เตาหลอมภูเขาไฟ (FC: 14,970G / 6,290F / 93 Enh / 197 Dust) --------------------
  {
    id: 'sq_ch3_gather',
    chapter: 3,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🪨',
    title: 'เก็บผลึกออบซิเดียนร้อนระอุ',
    description: 'ชนะด่าน 3-2, 3-3 หรือ 3-4 เพื่อเก็บ "ผลึกออบซิเดียน" ครบ 2 ชิ้น',
    target: 2,
    actionTarget: { type: 'stage', stageId: 'stage_3_3', label: 'ไปด่าน 3-3' },
    gather: {
      itemName: 'ผลึกออบซิเดียน',
      itemIcon: '🪨',
      stageIds: ['stage_3_2', 'stage_3_3', 'stage_3_4'],
      dropChance: 1.0,
    },
    rewards: { gold: 450, food: 250, elementStones: { fire: 2 } },
  },
  {
    id: 'sq_ch3_hunt',
    chapter: 3,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'สยบกองทัพลาวาและหินหลอม',
    description: 'กำจัดศัตรูในบทที่ 3 รวม 6 ตัว',
    target: 6,
    actionTarget: { type: 'stage', stageId: 'stage_3_6', label: 'ไปด่าน 3-6' },
    hunt: { enemyIds: [] },
    rewards: { gold: 450, arcaneDust: 12, elementStones: { earth: 2 } },
  },
  {
    id: 'sq_ch3_delivery',
    chapter: 3,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'หลอมเศษศิลาเก่าเข้าเตา (ระบายคลัง)',
    description: 'ส่งมอบ เศษศิลาเครื่องประดับ (B) ×10 และ หินธาตุน้ำ ×2 เพื่อรับแว่นขยายวิจัยและหินตีบวก',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_b: 10 }, elementStones: { water: 2 } },
    rewards: { researchMagnifiers: 2, enhanceStones: 8 },
  },
  {
    id: 'sq_ch3_tactical',
    chapter: 3,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🤝',
    title: 'คู่หูพ้องเผ่าผ่าปล่องอัคคี',
    description: 'ชนะด่าน 2v2 ในบทที่ 3 (3-6 ถึง 3-10) ด้วยทีมพ้องเผ่าพันธุ์ (สัตว์เผ่าเดียวกัน 2 ตัว)',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_3_6', label: 'ไปด่าน 3-6' },
    tactical: {
      stageIds: ['stage_3_6', 'stage_3_7', 'stage_3_8', 'stage_3_9', 'stage_3_10'],
      requireSameTribe: true,
    },
    rewards: { gold: 500, food: 350, expeditionCompasses: 1 },
  },
  {
    id: 'sq_ch3_apex',
    chapter: 3,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '👑',
    title: 'ทลายปราการเสวียนอู่สมบูรณ์แบบ',
    description: 'พิชิตบอสบทที่ 3 (ด่าน 3-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_3_10', label: 'ไปด่าน 3-10' },
    apexBoss: { stageId: 'stage_3_10', requireStars: 3 },
    rewards: { gold: 600, enhanceStones: 4, arcaneDust: 10 },
  },

  // -------------------- บทที่ 4: ทาร์ทารัสใต้พิภพ (FC: 17,640G / 7,360F / 93 Enh / 204 Dust) --------------------
  {
    id: 'sq_ch4_gather',
    chapter: 4,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🔮',
    title: 'เก็บผลึกอเมทิสต์ใต้พิภพ',
    description: 'ชนะด่าน 4-2, 4-3 หรือ 4-4 เพื่อเก็บ "ผลึกอเมทิสต์บริสุทธิ์" ครบ 2 ชิ้น',
    target: 2,
    actionTarget: { type: 'stage', stageId: 'stage_4_2', label: 'ไปด่าน 4-2' },
    gather: {
      itemName: 'ผลึกอเมทิสต์บริสุทธิ์',
      itemIcon: '🔮',
      stageIds: ['stage_4_2', 'stage_4_3', 'stage_4_4'],
      dropChance: 1.0,
    },
    rewards: { gold: 500, food: 350, elementStones: { dark: 2 } },
  },
  {
    id: 'sq_ch4_hunt',
    chapter: 4,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'ไล่ล่าฝูงโครงกระดูกและภูตตะเกียง',
    description: 'กำจัดศัตรูในบทที่ 4 รวม 8 ตัว',
    target: 8,
    actionTarget: { type: 'stage', stageId: 'stage_4_6', label: 'ไปด่าน 4-6' },
    hunt: { enemyIds: [] },
    rewards: { gold: 550, enhanceStones: 6, elementStones: { light: 2 } },
  },
  {
    id: 'sq_ch4_facility',
    chapter: 4,
    order: 3,
    kind: 'facility',
    difficulty: 2,
    icon: '🔬',
    title: 'นักปราชญ์ภาคสนามแห่งทาร์ทารัส',
    description: 'ดำเนินการวิจัยใน "ห้องวิจัยมอนสเตอร์" สำเร็จและรับผลวิจัย 1 ครั้ง (ปลดที่ด่าน 3-5)',
    target: 1,
    actionTarget: { type: 'tab', tab: 'research', label: 'ไปห้องวิจัย' },
    facility: { source: 'research' },
    rewards: { researchMagnifiers: 2, arcaneDust: 14 },
  },
  {
    id: 'sq_ch4_tactical',
    chapter: 4,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '⚡',
    title: 'จู่โจมสายฟ้าแลบแดนเงา',
    description: 'ชนะด่านใดก็ได้ในบทที่ 4 ภายใน ≤ 6 รอบ โดยไม่มีสัตว์เลี้ยงในทีมล้มลง',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_4_5', label: 'ไปด่าน 4-5' },
    tactical: { maxRounds: 6, requireNoKnockout: true },
    rewards: { gold: 600, food: 400, accessoryShards: { shard_accessory_a: 8 } },
  },
  {
    id: 'sq_ch4_apex',
    chapter: 4,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '👑',
    title: 'ปิดผนึกพญาสามเศียรเซอร์เบอรัส',
    description: 'พิชิตบอสบทที่ 4 (ด่าน 4-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_4_10', label: 'ไปด่าน 4-10' },
    apexBoss: { stageId: 'stage_4_10', requireStars: 3 },
    rewards: { gold: 650, enhanceStones: 5, arcaneDust: 12 },
  },

  // -------------------- บทที่ 5: เหมืองคริสตัลแดง (FC: 29,200G / 12,430F / 159 Enh / 320 Dust) --------------------
  {
    id: 'sq_ch5_gather',
    chapter: 5,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🩸',
    title: 'สกัดแร่ผลึกเลือดบริสุทธิ์',
    description: 'ชนะด่าน 5-2, 5-3 หรือ 5-4 เพื่อเก็บ "แร่ผลึกเลือด" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_5_2', label: 'ไปด่าน 5-2' },
    gather: {
      itemName: 'แร่ผลึกเลือด',
      itemIcon: '🩸',
      stageIds: ['stage_5_2', 'stage_5_3', 'stage_5_4'],
      dropChance: 1.0,
    },
    rewards: { gold: 900, food: 500, elementStones: { poison: 2 } },
  },
  {
    id: 'sq_ch5_hunt',
    chapter: 5,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'ทำลายโกเลมกรดและภูตปริซึม',
    description: 'กำจัดศัตรูในบทที่ 5 รวม 9 ตัว',
    target: 9,
    actionTarget: { type: 'stage', stageId: 'stage_5_7', label: 'ไปด่าน 5-7' },
    hunt: { enemyIds: [] },
    rewards: { gold: 900, arcaneDust: 20, elementStones: { psychic: 2 } },
  },
  {
    id: 'sq_ch5_delivery',
    chapter: 5,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'แปรรูปเศษศิลาเหมือง (ระบายคลัง)',
    description: 'ส่งมอบ เศษศิลาเครื่องประดับ (B) ×15 และ หินธาตุดิน ×3 เพื่อแลกเข็มทิศและหินตีบวก',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_b: 15 }, elementStones: { earth: 3 } },
    rewards: { expeditionCompasses: 2, enhanceStones: 12 },
  },
  {
    id: 'sq_ch5_tactical',
    chapter: 5,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🛡️',
    title: 'ทัพสามประสานไร้พ่ายในเหมืองแดง',
    description: 'ชนะด่าน 3v3 ในบทที่ 5 (5-6 ถึง 5-10) โดยไม่มีสัตว์เลี้ยงล้มลงและจบใน ≤ 8 รอบ',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_5_6', label: 'ไปด่าน 5-6' },
    tactical: {
      stageIds: ['stage_5_6', 'stage_5_7', 'stage_5_8', 'stage_5_9', 'stage_5_10'],
      maxRounds: 8,
      requireNoKnockout: true,
    },
    rewards: { gold: 950, food: 600, researchMagnifiers: 1 },
  },
  {
    id: 'sq_ch5_apex',
    chapter: 5,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '👑',
    title: 'สยบราชันย์อสรพิษบาซิลิสก์',
    description: 'พิชิตบอสบทที่ 5 (ด่าน 5-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_5_10', label: 'ไปด่าน 5-10' },
    apexBoss: { stageId: 'stage_5_10', requireStars: 3 },
    rewards: { gold: 1050, enhanceStones: 6, arcaneDust: 16 },
  },

  // -------------------- บทที่ 6: ทะเลทรายสุริยัน (FC: 31,150G / 18,450F / 221 Enh / 445 Dust) --------------------
  {
    id: 'sq_ch6_gather',
    chapter: 6,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🏺',
    title: 'กู้คืนจารึกโอเบลิสก์สุริยัน',
    description: 'ชนะด่าน 6-3, 6-4 หรือ 6-7 เพื่อเก็บ "เศษจารึกโอเบลิสก์" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_6_3', label: 'ไปด่าน 6-3' },
    gather: {
      itemName: 'เศษจารึกโอเบลิสก์',
      itemIcon: '🏺',
      stageIds: ['stage_6_3', 'stage_6_4', 'stage_6_7'],
      dropChance: 1.0,
    },
    rewards: { gold: 1000, food: 700, elementStones: { light: 2 } },
  },
  {
    id: 'sq_ch6_hunt',
    chapter: 6,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'กวาดล้างมัมมี่และกองพันออบซิเดียน',
    description: 'กำจัดศัตรูในบทที่ 6 รวม 12 ตัว',
    target: 12,
    actionTarget: { type: 'stage', stageId: 'stage_6_6', label: 'ไปด่าน 6-6' },
    hunt: { enemyIds: [] },
    rewards: { gold: 1000, enhanceStones: 12, elementStones: { fire: 2 } },
  },
  {
    id: 'sq_ch6_delivery',
    chapter: 6,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'คาราวานเสบียงทะเลทราย (ระบายคลัง)',
    description: 'ส่งมอบ เศษผลึกเครื่องประดับ (A) ×12 และ เสบียง ×450 เพื่อรับผงมนตราและแว่นขยาย',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_a: 12 }, food: 450 },
    rewards: { arcaneDust: 30, researchMagnifiers: 2 },
  },
  {
    id: 'sq_ch6_tactical',
    chapter: 6,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '💧',
    title: 'วารีดับเปลวแดดทะเลทราย',
    description: 'ชนะด่านใดก็ได้ในบทที่ 6 โดยมีสัตว์ "ธาตุน้ำ" อยู่ในทีม 3v3 อย่างน้อย 1 ตัว',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_6_5', label: 'ไปด่าน 6-5' },
    tactical: { requireElement: 'water' },
    rewards: { gold: 1050, food: 800, expeditionCompasses: 2 },
  },
  {
    id: 'sq_ch6_apex',
    chapter: 6,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '👑',
    title: 'พิชิตยอดวิหารพญากริฟฟอนสุริยัน',
    description: 'พิชิตบอสบทที่ 6 (ด่าน 6-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_6_10', label: 'ไปด่าน 6-10' },
    apexBoss: { stageId: 'stage_6_10', requireStars: 3 },
    rewards: { gold: 1150, enhanceStones: 10, arcaneDust: 18 },
  },

  // -------------------- บทที่ 7: ป้อมเวหาพายุอัสนี (FC: 43,850G / 25,780F / 284 Enh / 570 Dust) --------------------
  {
    id: 'sq_ch7_gather',
    chapter: 7,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '⚡',
    title: 'เก็บแกนประจุสายล่อฟ้า',
    description: 'ชนะด่าน 7-3, 7-4 หรือ 7-7 เพื่อเก็บ "แกนประจุสายฟ้า" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_7_4', label: 'ไปด่าน 7-4' },
    gather: {
      itemName: 'แกนประจุสายฟ้า',
      itemIcon: '⚡',
      stageIds: ['stage_7_3', 'stage_7_4', 'stage_7_7'],
      dropChance: 1.0,
    },
    rewards: { gold: 1400, food: 950, elementStones: { lightning: 3 } },
  },
  {
    id: 'sq_ch7_hunt',
    chapter: 7,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'ปลดอาวุธโกเลมกังหันและเสาอัสนี',
    description: 'กำจัดศัตรูในบทที่ 7 รวม 12 ตัว',
    target: 12,
    actionTarget: { type: 'stage', stageId: 'stage_7_6', label: 'ไปด่าน 7-6' },
    hunt: { enemyIds: [] },
    rewards: { gold: 1400, enhanceStones: 14, elementStones: { wind: 3 } },
  },
  {
    id: 'sq_ch7_facility',
    chapter: 7,
    order: 3,
    kind: 'facility',
    difficulty: 2,
    icon: '🧭',
    title: 'ปฏิบัติการสำรวจเวหาต่อเนื่อง',
    description: 'ส่งทีมสำรวจที่ "ศูนย์สำรวจสัตว์ป่า" สำเร็จและรับรางวัลสะสมครบ 3 ครั้ง',
    target: 3,
    actionTarget: { type: 'tab', tab: 'expedition', label: 'ไปศูนย์สำรวจ' },
    facility: { source: 'expedition' },
    rewards: { expeditionCompasses: 2, arcaneDust: 32 },
  },
  {
    id: 'sq_ch7_tactical',
    chapter: 7,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🤝',
    title: 'เอกภาพพ้องเผ่าเหนือทะเลเมฆ',
    description: 'ชนะด่านใดก็ได้ในบทที่ 7 ด้วยทีมพ้องเผ่าพันธุ์ (สัตว์เผ่าเดียวกันอย่างน้อย 2 ตัว)',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_7_5', label: 'ไปด่าน 7-5' },
    tactical: { requireSameTribe: true },
    rewards: { gold: 1450, food: 1050, researchMagnifiers: 2 },
  },
  {
    id: 'sq_ch7_apex',
    chapter: 7,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '👑',
    title: 'สยบราชันย์อัสนีธันเดอร์เบิร์ด',
    description: 'พิชิตบอสบทที่ 7 (ด่าน 7-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_7_10', label: 'ไปด่าน 7-10' },
    apexBoss: { stageId: 'stage_7_10', requireStars: 3 },
    rewards: { gold: 1550, enhanceStones: 14, arcaneDust: 28 },
  },

  // -------------------- บทที่ 8: นครเหมันต์เยือกแข็ง (FC: 59,300G / 34,700F / 347 Enh / 694 Dust) --------------------
  {
    id: 'sq_ch8_gather',
    chapter: 8,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '❄️',
    title: 'เก็บเกล็ดน้ำแข็งนิรันดร์',
    description: 'ชนะด่าน 8-2, 8-3 หรือ 8-7 เพื่อเก็บ "เกล็ดน้ำแข็งนิรันดร์" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_8_3', label: 'ไปด่าน 8-3' },
    gather: {
      itemName: 'เกล็ดน้ำแข็งนิรันดร์',
      itemIcon: '❄️',
      stageIds: ['stage_8_2', 'stage_8_3', 'stage_8_7'],
      dropChance: 1.0,
    },
    rewards: { gold: 1800, food: 1200, elementStones: { ice: 3 } },
  },
  {
    id: 'sq_ch8_hunt',
    chapter: 8,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'ทลายกองพันอัศวินเหมันต์',
    description: 'กำจัดศัตรูในบทที่ 8 รวม 12 ตัว',
    target: 12,
    actionTarget: { type: 'stage', stageId: 'stage_8_8', label: 'ไปด่าน 8-8' },
    hunt: { enemyIds: [] },
    rewards: { gold: 1800, arcaneDust: 36, elementStones: { metal: 3 } },
  },
  {
    id: 'sq_ch8_delivery',
    chapter: 8,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'จุดคบเพลิงต้านลมหนาว (ระบายคลัง)',
    description: 'ส่งมอบ เศษผลึกเครื่องประดับ (A) ×18 และ หินธาตุไฟ ×4 เพื่อรับหินตีบวกและแว่นขยาย',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_a: 18 }, elementStones: { fire: 4 } },
    rewards: { enhanceStones: 22, researchMagnifiers: 2 },
  },
  {
    id: 'sq_ch8_tactical',
    chapter: 8,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🔥',
    title: 'เพลิงอุ่นละลายธารน้ำแข็ง',
    description: 'ชนะด่านใดก็ได้ในบทที่ 8 โดยมีสัตว์ "ธาตุไฟ" อยู่ในทีมอย่างน้อย 1 ตัวและจบใน ≤ 9 รอบ',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_8_5', label: 'ไปด่าน 8-5' },
    tactical: { requireElement: 'fire', maxRounds: 9 },
    rewards: { gold: 1900, food: 1400, expeditionCompasses: 2 },
  },
  {
    id: 'sq_ch8_apex',
    chapter: 8,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '👑',
    title: 'ปราบราชันย์เยติแห่งปราสาทน้ำแข็ง',
    description: 'พิชิตบอสบทที่ 8 (ด่าน 8-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_8_10', label: 'ไปด่าน 8-10' },
    apexBoss: { stageId: 'stage_8_10', requireStars: 3 },
    rewards: { gold: 2000, enhanceStones: 14, arcaneDust: 36 },
  },

  // -------------------- บทที่ 9: ระเบียงมิติแตกร้าว (FC: 67,500G / 39,850F / 404 Enh / 808 Dust) --------------------
  {
    id: 'sq_ch9_gather',
    chapter: 9,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🪞',
    title: 'รวบรวมเศษกระจกแห่งความทรงจำ',
    description: 'ชนะด่าน 9-2, 9-3 หรือ 9-4 เพื่อเก็บ "เศษกระจกมิติ" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_9_3', label: 'ไปด่าน 9-3' },
    gather: {
      itemName: 'เศษกระจกมิติ',
      itemIcon: '🪞',
      stageIds: ['stage_9_2', 'stage_9_3', 'stage_9_4'],
      dropChance: 1.0,
    },
    rewards: { gold: 2050, food: 1400, elementStones: { psychic: 3 } },
  },
  {
    id: 'sq_ch9_hunt',
    chapter: 9,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'สลายองครักษ์กระจกและผู้คุมเวลา',
    description: 'กำจัดศัตรูในบทที่ 9 รวม 15 ตัว',
    target: 15,
    actionTarget: { type: 'stage', stageId: 'stage_9_6', label: 'ไปด่าน 9-6' },
    hunt: { enemyIds: [] },
    rewards: { gold: 2050, enhanceStones: 22, elementStones: { dark: 3 } },
  },
  {
    id: 'sq_ch9_facility',
    chapter: 9,
    order: 3,
    kind: 'facility',
    difficulty: 2,
    icon: '🔬',
    title: 'ถอดรหัสโครงสร้างสุญญากาศ',
    description: 'ดำเนินการวิจัยใน "ห้องวิจัยมอนสเตอร์" สำเร็จและรับผลวิจัยสะสมครบ 3 ครั้ง',
    target: 3,
    actionTarget: { type: 'tab', tab: 'research', label: 'ไปห้องวิจัย' },
    facility: { source: 'research' },
    rewards: { researchMagnifiers: 3, arcaneDust: 44 },
  },
  {
    id: 'sq_ch9_tactical',
    chapter: 9,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '✨',
    title: 'แสงศักดิ์สิทธิ์แหวกม่านสุญญากาศ',
    description: 'ชนะด่านใดก็ได้ในบทที่ 9 โดยมีสัตว์ "ธาตุแสง" อยู่ในทีมอย่างน้อย 1 ตัวโดยไม่มีตัวตาย',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_9_5', label: 'ไปด่าน 9-5' },
    tactical: { requireElement: 'light', requireNoKnockout: true },
    rewards: { gold: 2150, food: 1600, expeditionCompasses: 2 },
  },
  {
    id: 'sq_ch9_apex',
    chapter: 9,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '👑',
    title: 'ดับเงาอวตารแห่งราชา Void',
    description: 'พิชิตบอสบทที่ 9 (ด่าน 9-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_9_10', label: 'ไปด่าน 9-10' },
    apexBoss: { stageId: 'stage_9_10', requireStars: 3 },
    rewards: { gold: 2250, enhanceStones: 22, arcaneDust: 44 },
  },

  // -------------------- บทที่ 10: แกนกลางสุญญากาศ (FC: 86,300G / 50,950F / 497 Enh / 994 Dust) --------------------
  {
    id: 'sq_ch10_gather',
    chapter: 10,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '💠',
    title: 'เก็บแกนสมดุลที่แตกสลาย',
    description: 'ชนะด่าน 10-2, 10-3 หรือ 10-6 เพื่อเก็บ "เศษแกนสมดุล" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_10_6', label: 'ไปด่าน 10-6' },
    gather: {
      itemName: 'เศษแกนสมดุล',
      itemIcon: '💠',
      stageIds: ['stage_10_2', 'stage_10_3', 'stage_10_6'],
      dropChance: 1.0,
    },
    rewards: { gold: 2600, food: 1800, elementStones: { light: 3, dark: 2 } },
  },
  {
    id: 'sq_ch10_hunt',
    chapter: 10,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'กวาดล้างมหาปุโรหิตและยักษ์ศิลา',
    description: 'กำจัดศัตรูในบทที่ 10 รวม 15 ตัว',
    target: 15,
    actionTarget: { type: 'stage', stageId: 'stage_10_7', label: 'ไปด่าน 10-7' },
    hunt: { enemyIds: [] },
    rewards: { gold: 2600, enhanceStones: 26, elementStones: { metal: 3 } },
  },
  {
    id: 'sq_ch10_delivery',
    chapter: 10,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'หลอมคืนสมดุลอาณาจักร (ระบายคลัง)',
    description: 'ส่งมอบ เศษผลึกเครื่องประดับ (A) ×24 และ หินธาตุมืด ×5 เพื่อรับผงมนตรา เข็มทิศ และแว่นขยาย',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_a: 24 }, elementStones: { dark: 5 } },
    rewards: { arcaneDust: 54, expeditionCompasses: 3, researchMagnifiers: 3 },
  },
  {
    id: 'sq_ch10_tactical',
    chapter: 10,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🛡️',
    title: 'ศึกพิชิตไร้ผู้พ่ายหน้าบัลลังก์',
    description: 'ชนะด่าน 10-5 ขึ้นไปในบทที่ 10 ภายใน ≤ 9 รอบ โดยไม่มีสัตว์เลี้ยงล้มลง',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_10_5', label: 'ไปด่าน 10-5' },
    tactical: {
      stageIds: ['stage_10_5', 'stage_10_6', 'stage_10_7', 'stage_10_8', 'stage_10_9', 'stage_10_10'],
      maxRounds: 9,
      requireNoKnockout: true,
    },
    rewards: { gold: 2800, food: 2000, accessoryShards: { shard_accessory_s: 12 } },
  },
  {
    id: 'sq_ch10_apex',
    chapter: 10,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '👑',
    title: 'ตำนานผู้ปิดผนึกราชา Void',
    description: 'พิชิตบอสใหญ่บทที่ 10 (ด่าน 10-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_10_10', label: 'ไปด่าน 10-10' },
    apexBoss: { stageId: 'stage_10_10', requireStars: 3 },
    rewards: { gold: 3000, enhanceStones: 26, arcaneDust: 50 },
  },

  // -------------------- บทที่ 11: ป่าฝนหมอกสุญญากาศ --------------------
  {
    id: 'sq_ch11_gather',
    chapter: 11,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🟣',
    title: 'เก็บละอองหมอกสุญญากาศ',
    description: 'ชนะด่าน 11-1, 11-2 หรือ 11-6 เพื่อเก็บ "ละอองหมอกม่วง" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_11_1', label: 'ไปด่าน 11-1' },
    gather: {
      itemName: 'ละอองหมอกม่วง',
      itemIcon: '🟣',
      stageIds: ['stage_11_1', 'stage_11_2', 'stage_11_6'],
      dropChance: 1.0,
    },
    rewards: { gold: 3000, food: 2100, elementStones: { plant: 3, poison: 2 } },
  },
  {
    id: 'sq_ch11_hunt',
    chapter: 11,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'กวาดล้างกองทัพ Void ป่าหมอกม่วง',
    description: 'กำจัดศัตรูในบทที่ 11 รวม 15 ตัว',
    target: 15,
    actionTarget: { type: 'stage', stageId: 'stage_11_7', label: 'ไปด่าน 11-7' },
    hunt: { enemyIds: [] },
    rewards: { gold: 3000, enhanceStones: 30, elementStones: { plant: 3 } },
  },
  {
    id: 'sq_ch11_delivery',
    chapter: 11,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'ฟื้นฟูรากต้นไม้โลก (ระบายคลัง)',
    description: 'ส่งมอบ เศษผลึกเครื่องประดับ (A) ×26 และ หินธาตุพืช ×5 เพื่อรับผงมนตรา เข็มทิศ และแว่นขยาย',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_a: 26 }, elementStones: { plant: 5 } },
    rewards: { arcaneDust: 60, expeditionCompasses: 3, researchMagnifiers: 3 },
  },
  {
    id: 'sq_ch11_tactical',
    chapter: 11,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🛡️',
    title: 'ฝ่าค่ายกลพฤกษาไร้ผู้พ่าย',
    description: 'ชนะด่าน 11-5 ขึ้นไปในบทที่ 11 ภายใน ≤ 9 รอบ โดยไม่มีสัตว์เลี้ยงล้มลง',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_11_5', label: 'ไปด่าน 11-5' },
    tactical: {
      stageIds: ['stage_11_5', 'stage_11_6', 'stage_11_7', 'stage_11_8', 'stage_11_9', 'stage_11_10'],
      maxRounds: 9,
      requireNoKnockout: true,
    },
    rewards: { gold: 3200, food: 2300, accessoryShards: { shard_accessory_s: 15 } },
  },
  {
    id: 'sq_ch11_apex',
    chapter: 11,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '🐲',
    title: 'ผู้ชำระล้างไฮดราพฤกษา',
    description: 'พิชิตบอสใหญ่บทที่ 11 (ด่าน 11-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_11_10', label: 'ไปด่าน 11-10' },
    apexBoss: { stageId: 'stage_11_10', requireStars: 3 },
    rewards: { gold: 3500, enhanceStones: 30, arcaneDust: 60 },
  },

  // -------------------- บทที่ 12: นครต้องสาปใต้ห้วงสมุทร --------------------
  {
    id: 'sq_ch12_gather',
    chapter: 12,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🫧',
    title: 'เก็บไข่มุกหมอกบาดาล',
    description: 'ชนะด่าน 12-1, 12-3 หรือ 12-6 เพื่อเก็บ "ไข่มุกหมอกบาดาล" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_12_1', label: 'ไปด่าน 12-1' },
    gather: {
      itemName: 'ไข่มุกหมอกบาดาล',
      itemIcon: '🫧',
      stageIds: ['stage_12_1', 'stage_12_3', 'stage_12_6'],
      dropChance: 1.0,
    },
    rewards: { gold: 3400, food: 2400, elementStones: { water: 3, dark: 2 } },
  },
  {
    id: 'sq_ch12_hunt',
    chapter: 12,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'กวาดล้างกองทัพ Void นครจมสมุทร',
    description: 'กำจัดศัตรูในบทที่ 12 รวม 15 ตัว',
    target: 15,
    actionTarget: { type: 'stage', stageId: 'stage_12_7', label: 'ไปด่าน 12-7' },
    hunt: { enemyIds: [] },
    rewards: { gold: 3400, enhanceStones: 34, elementStones: { water: 3 } },
  },
  {
    id: 'sq_ch12_delivery',
    chapter: 12,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'ซ่อมแซมผนึกวิหารใต้สมุทร (ระบายคลัง)',
    description: 'ส่งมอบ เศษผลึกเครื่องประดับ (A) ×28 และ หินธาตุน้ำ ×5 เพื่อรับผงมนตรา เข็มทิศ และแว่นขยาย',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_a: 28 }, elementStones: { water: 5 } },
    rewards: { arcaneDust: 68, expeditionCompasses: 3, researchMagnifiers: 3 },
  },
  {
    id: 'sq_ch12_tactical',
    chapter: 12,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🛡️',
    title: 'พิชิตแรงดันบาดาลไร้ผู้พ่าย',
    description: 'ชนะด่าน 12-5 ขึ้นไปในบทที่ 12 ภายใน ≤ 9 รอบ โดยไม่มีสัตว์เลี้ยงล้มลง',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_12_5', label: 'ไปด่าน 12-5' },
    tactical: {
      stageIds: ['stage_12_5', 'stage_12_6', 'stage_12_7', 'stage_12_8', 'stage_12_9', 'stage_12_10'],
      maxRounds: 9,
      requireNoKnockout: true,
    },
    rewards: { gold: 3600, food: 2600, accessoryShards: { shard_accessory_s: 18 } },
  },
  {
    id: 'sq_ch12_apex',
    chapter: 12,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '🦑',
    title: 'ผู้สยบจ้าวอสูรคราเคน',
    description: 'พิชิตบอสใหญ่บทที่ 12 (ด่าน 12-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_12_10', label: 'ไปด่าน 12-10' },
    apexBoss: { stageId: 'stage_12_10', requireStars: 3 },
    rewards: { gold: 4000, enhanceStones: 34, arcaneDust: 68 },
  },

  // -------------------- บทที่ 13: ดินแดนแม็กม่าปะทุนิรันดร์ --------------------
  {
    id: 'sq_ch13_gather',
    chapter: 13,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🌋',
    title: 'เก็บผลึกแม็กม่าหมอกม่วง',
    description: 'ชนะด่าน 13-1, 13-3 หรือ 13-6 เพื่อเก็บ "ผลึกแม็กม่าหมอกม่วง" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_13_1', label: 'ไปด่าน 13-1' },
    gather: {
      itemName: 'ผลึกแม็กม่าหมอกม่วง',
      itemIcon: '🌋',
      stageIds: ['stage_13_1', 'stage_13_3', 'stage_13_6'],
      dropChance: 1.0,
    },
    rewards: { gold: 3800, food: 2700, elementStones: { earth: 3, fire: 2 } },
  },
  {
    id: 'sq_ch13_hunt',
    chapter: 13,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'กวาดล้างกองทัพ Void ปล่องแม็กม่า',
    description: 'กำจัดศัตรูในบทที่ 13 รวม 15 ตัว',
    target: 15,
    actionTarget: { type: 'stage', stageId: 'stage_13_7', label: 'ไปด่าน 13-7' },
    hunt: { enemyIds: [] },
    rewards: { gold: 3800, enhanceStones: 38, elementStones: { earth: 3 } },
  },
  {
    id: 'sq_ch13_delivery',
    chapter: 13,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'ผนึกเตาหลอมแกนพิภพ (ระบายคลัง)',
    description: 'ส่งมอบ เศษผลึกเครื่องประดับ (A) ×30 และ หินธาตุดิน ×5 เพื่อรับผงมนตรา เข็มทิศ และแว่นขยาย',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_a: 30 }, elementStones: { earth: 5 } },
    rewards: { arcaneDust: 76, expeditionCompasses: 3, researchMagnifiers: 3 },
  },
  {
    id: 'sq_ch13_tactical',
    chapter: 13,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🛡️',
    title: 'ฝ่าปราการภูเขาไฟไร้ผู้พ่าย',
    description: 'ชนะด่าน 13-5 ขึ้นไปในบทที่ 13 ภายใน ≤ 9 รอบ โดยไม่มีสัตว์เลี้ยงล้มลง',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_13_5', label: 'ไปด่าน 13-5' },
    tactical: {
      stageIds: ['stage_13_5', 'stage_13_6', 'stage_13_7', 'stage_13_8', 'stage_13_9', 'stage_13_10'],
      maxRounds: 9,
      requireNoKnockout: true,
    },
    rewards: { gold: 4100, food: 2900, accessoryShards: { shard_accessory_s: 20 } },
  },
  {
    id: 'sq_ch13_apex',
    chapter: 13,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '🦣',
    title: 'ผู้สยบจ้าวแผ่นดินไหวเบฮีมอธ',
    description: 'พิชิตบอสใหญ่บทที่ 13 (ด่าน 13-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_13_10', label: 'ไปด่าน 13-10' },
    apexBoss: { stageId: 'stage_13_10', requireStars: 3 },
    rewards: { gold: 4500, enhanceStones: 38, arcaneDust: 76 },
  },

  // -------------------- บทที่ 14: โรงงานอุตสาหกรรมประหลาดใต้พิภพ --------------------
  {
    id: 'sq_ch14_gather',
    chapter: 14,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '⚙️',
    title: 'เก็บเฟืองพลังงานหมอกม่วง',
    description: 'ชนะด่าน 14-1, 14-3 หรือ 14-7 เพื่อเก็บ "เฟืองพลังงานหมอกม่วง" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_14_1', label: 'ไปด่าน 14-1' },
    gather: {
      itemName: 'เฟืองพลังงานหมอกม่วง',
      itemIcon: '⚙️',
      stageIds: ['stage_14_1', 'stage_14_3', 'stage_14_7'],
      dropChance: 1.0,
    },
    rewards: { gold: 4200, food: 3000, elementStones: { metal: 3, lightning: 2 } },
  },
  {
    id: 'sq_ch14_hunt',
    chapter: 14,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'กวาดล้างกองทัพจักรกลใต้พิภพ',
    description: 'กำจัดศัตรูในบทที่ 14 รวม 15 ตัว',
    target: 15,
    actionTarget: { type: 'stage', stageId: 'stage_14_7', label: 'ไปด่าน 14-7' },
    hunt: { enemyIds: [] },
    rewards: { gold: 4200, enhanceStones: 42, elementStones: { metal: 3 } },
  },
  {
    id: 'sq_ch14_delivery',
    chapter: 14,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'ปรับสมดุลเตาปฏิกรณ์ใต้ดิน (ระบายคลัง)',
    description: 'ส่งมอบ เศษผลึกเครื่องประดับ (A) ×32 และ หินธาตุเหล็ก ×5 เพื่อรับผงมนตรา เข็มทิศ และแว่นขยาย',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_a: 32 }, elementStones: { metal: 5 } },
    rewards: { arcaneDust: 84, expeditionCompasses: 3, researchMagnifiers: 3 },
  },
  {
    id: 'sq_ch14_tactical',
    chapter: 14,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🛡️',
    title: 'ฝ่าสายพานจักรกลไร้ผู้พ่าย',
    description: 'ชนะด่าน 14-5 ขึ้นไปในบทที่ 14 ภายใน ≤ 9 รอบ โดยไม่มีสัตว์เลี้ยงล้มลง',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_14_5', label: 'ไปด่าน 14-5' },
    tactical: {
      stageIds: ['stage_14_5', 'stage_14_6', 'stage_14_7', 'stage_14_8', 'stage_14_9', 'stage_14_10'],
      maxRounds: 9,
      requireNoKnockout: true,
    },
    rewards: { gold: 4600, food: 3300, accessoryShards: { shard_accessory_s: 22 } },
  },
  {
    id: 'sq_ch14_apex',
    chapter: 14,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '⚖️',
    title: 'ผู้ปลดปล่อยพญาไอบิส ธอธ',
    description: 'พิชิตบอสใหญ่บทที่ 14 (ด่าน 14-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_14_10', label: 'ไปด่าน 14-10' },
    apexBoss: { stageId: 'stage_14_10', requireStars: 3 },
    rewards: { gold: 5000, enhanceStones: 42, arcaneDust: 84 },
  },

  // -------------------- บทที่ 15: โรงไฟฟ้าพายุอัสนีสุญญากาศ --------------------
  {
    id: 'sq_ch15_gather',
    chapter: 15,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '⚡',
    title: 'เก็บแกนประจุอัสนีหมอกม่วง',
    description: 'ชนะด่าน 15-1, 15-4 หรือ 15-7 เพื่อเก็บ "แกนประจุอัสนี" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_15_1', label: 'ไปด่าน 15-1' },
    gather: {
      itemName: 'แกนประจุอัสนี',
      itemIcon: '⚡',
      stageIds: ['stage_15_1', 'stage_15_4', 'stage_15_7'],
      dropChance: 1.0,
    },
    rewards: { gold: 4600, food: 3300, elementStones: { lightning: 3, wind: 2 } },
  },
  {
    id: 'sq_ch15_hunt',
    chapter: 15,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'กวาดล้างกองทัพโรงไฟฟ้าอัสนี',
    description: 'กำจัดศัตรูในบทที่ 15 รวม 15 ตัว',
    target: 15,
    actionTarget: { type: 'stage', stageId: 'stage_15_7', label: 'ไปด่าน 15-7' },
    hunt: { enemyIds: [] },
    rewards: { gold: 4600, enhanceStones: 46, elementStones: { lightning: 3 } },
  },
  {
    id: 'sq_ch15_delivery',
    chapter: 15,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'ตัดวงจรหม้อแปลงแรงสูง (ระบายคลัง)',
    description: 'ส่งมอบ เศษผลึกเครื่องประดับ (A) ×34 และ หินธาตุสายฟ้า ×5 เพื่อรับผงมนตรา เข็มทิศ และแว่นขยาย',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_a: 34 }, elementStones: { lightning: 5 } },
    rewards: { arcaneDust: 92, expeditionCompasses: 3, researchMagnifiers: 3 },
  },
  {
    id: 'sq_ch15_tactical',
    chapter: 15,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🛡️',
    title: 'ฝ่าพายุอัสนีไร้ผู้พ่าย',
    description: 'ชนะด่าน 15-5 ขึ้นไปในบทที่ 15 ภายใน ≤ 9 รอบ โดยไม่มีสัตว์เลี้ยงล้มลง',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_15_5', label: 'ไปด่าน 15-5' },
    tactical: {
      stageIds: ['stage_15_5', 'stage_15_6', 'stage_15_7', 'stage_15_8', 'stage_15_9', 'stage_15_10'],
      maxRounds: 9,
      requireNoKnockout: true,
    },
    rewards: { gold: 5000, food: 3600, accessoryShards: { shard_accessory_s: 24 } },
  },
  {
    id: 'sq_ch15_apex',
    chapter: 15,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '⛈️',
    title: 'ผู้ปลดปล่อยพญาขุยแห่งกลองอัสนี',
    description: 'พิชิตบอสใหญ่บทที่ 15 (ด่าน 15-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_15_10', label: 'ไปด่าน 15-10' },
    apexBoss: { stageId: 'stage_15_10', requireStars: 3 },
    rewards: { gold: 5500, enhanceStones: 46, arcaneDust: 92 },
  },

  // -------------------- บทที่ 16: โรงงานทดลองเพาะเชื้อดัดแปลงพันธุกรรมเถื่อนแห่งความมืดมิด --------------------
  {
    id: 'sq_ch16_gather',
    chapter: 16,
    order: 1,
    kind: 'gather',
    difficulty: 1,
    icon: '🧬',
    title: 'เก็บตัวอย่างเซรุ่มหมอกม่วง',
    description: 'ชนะด่าน 16-1, 16-3 หรือ 16-7 เพื่อเก็บ "หลอดเซรุ่มหมอกม่วง" ครบ 3 ชิ้น',
    target: 3,
    actionTarget: { type: 'stage', stageId: 'stage_16_1', label: 'ไปด่าน 16-1' },
    gather: {
      itemName: 'หลอดเซรุ่มหมอกม่วง',
      itemIcon: '🧬',
      stageIds: ['stage_16_1', 'stage_16_3', 'stage_16_7'],
      dropChance: 1.0,
    },
    rewards: { gold: 5000, food: 3600, elementStones: { dark: 3, poison: 2 } },
  },
  {
    id: 'sq_ch16_hunt',
    chapter: 16,
    order: 2,
    kind: 'hunt',
    difficulty: 1,
    icon: '⚔️',
    title: 'กวาดล้างอสูรทดลองชีวภาพ',
    description: 'กำจัดศัตรูในบทที่ 16 รวม 15 ตัว',
    target: 15,
    actionTarget: { type: 'stage', stageId: 'stage_16_7', label: 'ไปด่าน 16-7' },
    hunt: { enemyIds: [] },
    rewards: { gold: 5000, enhanceStones: 50, elementStones: { dark: 3 } },
  },
  {
    id: 'sq_ch16_delivery',
    chapter: 16,
    order: 3,
    kind: 'delivery',
    difficulty: 2,
    icon: '📦',
    title: 'ทำลายเชื้อกลายพันธุ์ (ระบายคลัง)',
    description: 'ส่งมอบ เศษผลึกเครื่องประดับ (A) ×36 และ หินธาตุพิษ ×5 เพื่อรับผงมนตรา เข็มทิศ และแว่นขยาย',
    target: 1,
    actionTarget: { type: 'delivery', label: 'ส่งมอบวัตถุดิบ' },
    deliveryCost: { accessoryShards: { shard_accessory_a: 36 }, elementStones: { poison: 5 } },
    rewards: { arcaneDust: 100, expeditionCompasses: 3, researchMagnifiers: 3 },
  },
  {
    id: 'sq_ch16_tactical',
    chapter: 16,
    order: 4,
    kind: 'tactical',
    difficulty: 2,
    icon: '🛡️',
    title: 'ฝ่าห้องทดลองอเวจีไร้ผู้พ่าย',
    description: 'ชนะด่าน 16-6 ขึ้นไปในบทที่ 16 ภายใน ≤ 9 รอบ โดยไม่มีสัตว์เลี้ยงล้มลง',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_16_6', label: 'ไปด่าน 16-6' },
    tactical: {
      stageIds: ['stage_16_6', 'stage_16_7', 'stage_16_8', 'stage_16_9', 'stage_16_10'],
      maxRounds: 9,
      requireNoKnockout: true,
    },
    rewards: { gold: 5500, food: 3900, accessoryShards: { shard_accessory_s: 26 } },
  },
  {
    id: 'sq_ch16_apex',
    chapter: 16,
    order: 5,
    kind: 'apex_boss',
    difficulty: 3,
    icon: '🪰',
    title: 'ผู้ปิดตายห้องทดลองเบลเซบับ',
    description: 'พิชิตบอสใหญ่บทที่ 16 (ด่าน 16-10) ให้ได้ระดับ 3 ดาวเต็ม',
    target: 1,
    actionTarget: { type: 'stage', stageId: 'stage_16_10', label: 'ไปด่าน 16-10' },
    apexBoss: { stageId: 'stage_16_10', requireStars: 3 },
    rewards: { gold: 6000, enhanceStones: 50, arcaneDust: 100 },
  },
];

const QUEST_MAP = new Map<string, SideQuestDefinition>(CHAPTER_SIDE_QUESTS.map((q) => [q.id, q]));
const CHEST_MAP = new Map<number, ChapterSideQuestChestDef>(
  CHAPTER_SIDE_QUEST_CHESTS.map((c) => [c.chapter, c])
);

function createDefaultSideQuestProgress(): SideQuestProgressData {
  return {
    progress: {},
    claimedQuestIds: [],
    claimedChapterChests: [],
  };
}

export function formatSideQuestRewardLabels(bundle: SideQuestRewardBundle): string[] {
  const parts: string[] = [];
  if (bundle.crystals) parts.push(`💎 ${bundle.crystals}`);
  const totalGold = (bundle.gold || 0) + (bundle.food ? Math.round(bundle.food * 0.6) : 0);
  if (totalGold > 0) parts.push(`🪙 ${totalGold.toLocaleString()}`);
  if (bundle.warmth) parts.push(`🔥 ${bundle.warmth}`);
  if (bundle.enhanceStones) parts.push(`🔨 หินตีบวก ×${bundle.enhanceStones}`);
  if (bundle.arcaneDust) parts.push(`✨ ผงมนตรา ×${bundle.arcaneDust}`);
  if (bundle.expeditionCompasses) parts.push(`🧭 เข็มทิศ ×${bundle.expeditionCompasses}`);
  if (bundle.researchMagnifiers) parts.push(`🔍 แว่นขยาย ×${bundle.researchMagnifiers}`);
  if (bundle.elementStones) {
    for (const [el, cnt] of Object.entries(bundle.elementStones)) {
      if (cnt > 0) {
        const meta = getElementStoneMeta(el);
        parts.push(`${meta.icon} หิน${meta.name} ×${cnt}`);
      }
    }
  }
  if (bundle.blueprints) {
    for (const [bpId, cnt] of Object.entries(bundle.blueprints)) {
      if (cnt > 0) {
        const bp = ACCESSORY_BLUEPRINTS[bpId];
        parts.push(`📜 ${bp ? `ใบคราฟท์ ${bp.tier}` : bpId} ×${cnt}`);
      }
    }
  }
  if (bundle.accessoryShards) {
    for (const [shId, cnt] of Object.entries(bundle.accessoryShards)) {
      if (cnt > 0) {
        const sh = ACCESSORY_SHARDS[shId];
        parts.push(`${sh?.icon || '🪨'} เศษอุปกรณ์ (${sh?.tier || 'B'}) ×${cnt}`);
      }
    }
  }
  if (bundle.omniShards) {
    for (const [rar, cnt] of Object.entries(bundle.omniShards)) {
      if (cnt && cnt > 0) {
        parts.push(`🧩 เศษบริสุทธิ์ ${rar} ×${cnt}`);
      }
    }
  }
  return parts;
}

export function formatDeliveryCostItems(
  cost: SideQuestDeliveryCost,
  save: PlayerSaveData = saveManager.getData()
): Array<{ label: string; owned: number; required: number; isEnough: boolean }> {
  const inv = save.inventory;
  const out: Array<{ label: string; owned: number; required: number; isEnough: boolean }> = [];
  if (cost.food && cost.food > 0) {
    const goldCost = Math.max(1, Math.round(cost.food * 0.6));
    const owned = inv.gold || 0;
    out.push({ label: '🪙 เหรียญทอง', owned, required: goldCost, isEnough: owned >= goldCost });
  }
  if (cost.elementStones) {
    for (const [el, req] of Object.entries(cost.elementStones)) {
      if (req <= 0) continue;
      const meta = getElementStoneMeta(el);
      const owned = inv.elementStones?.[el] || 0;
      out.push({ label: `${meta.icon} หิน${meta.name}`, owned, required: req, isEnough: owned >= req });
    }
  }
  if (cost.accessoryShards) {
    for (const [shId, req] of Object.entries(cost.accessoryShards)) {
      if (req <= 0) continue;
      const sh = ACCESSORY_SHARDS[shId];
      const owned = inv.accessoryShards?.[shId] || 0;
      out.push({
        label: `${sh?.icon || '🪨'} เศษอุปกรณ์ (${sh?.tier || 'B'})`,
        owned,
        required: req,
        isEnough: owned >= req,
      });
    }
  }
  return out;
}

export class SideQuestManager {
  private static instance: SideQuestManager;

  public static getInstance(): SideQuestManager {
    if (!SideQuestManager.instance) {
      SideQuestManager.instance = new SideQuestManager();
    }
    return SideQuestManager.instance;
  }

  public ensureState(save: PlayerSaveData = saveManager.getData()): SideQuestProgressData {
    if (!save.sideQuestProgress) {
      save.sideQuestProgress = createDefaultSideQuestProgress();
    }
    const p = save.sideQuestProgress;
    if (!p.progress) p.progress = {};
    if (!Array.isArray(p.claimedQuestIds)) p.claimedQuestIds = [];
    if (!Array.isArray(p.claimedChapterChests)) p.claimedChapterChests = [];
    return p;
  }

  public isChapterUnlocked(chapterNum: number, save: PlayerSaveData = saveManager.getData()): boolean {
    const ch = CHAPTER_LIST.find((c) => c.chapter === chapterNum);
    if (!ch || !ch.requiredStageId) return true;
    return Boolean(save.clearedStages?.[ch.requiredStageId]);
  }

  public getQuestsByChapter(chapterNum: number): SideQuestDefinition[] {
    return CHAPTER_SIDE_QUESTS.filter((q) => q.chapter === chapterNum).sort((a, b) => a.order - b.order);
  }

  public getChapterChestDef(chapterNum: number): ChapterSideQuestChestDef {
    return CHEST_MAP.get(chapterNum) || CHAPTER_SIDE_QUEST_CHESTS[0];
  }

  /**
   * ซิงค์ความคืบหน้าอัตโนมัติ (แบบ A) จากข้อมูลเดิมในเซฟ เช่น บอสที่ได้ 3 ดาวไปแล้ว หรือจำนวนสำรวจ/วิจัยสะสม
   */
  public syncRetroactiveProgress(save: PlayerSaveData = saveManager.getData()): void {
    const state = this.ensureState(save);
    let dirty = false;

    for (const q of CHAPTER_SIDE_QUESTS) {
      if (!this.isChapterUnlocked(q.chapter, save)) continue;
      if (state.claimedQuestIds.includes(q.id)) continue;

      if (q.kind === 'apex_boss' && q.apexBoss) {
        const rec = save.clearedStages?.[q.apexBoss.stageId];
        if (rec && rec.stars >= q.apexBoss.requireStars) {
          if ((state.progress[q.id] || 0) < q.target) {
            state.progress[q.id] = q.target;
            dirty = true;
          }
        }
      } else if (q.kind === 'facility' && q.facility) {
        const totalDone =
          q.facility.source === 'expedition'
            ? save.expeditionProgress?.totalCompleted || 0
            : save.researchProgress?.totalCompleted || 0;
        const clamped = Math.min(q.target, totalDone);
        if (clamped > (state.progress[q.id] || 0)) {
          state.progress[q.id] = clamped;
          dirty = true;
        }
      }
    }

    if (dirty) {
      saveManager.save();
    }
  }

  /**
   * บันทึกผลหลังชนะด่านโหมดเนื้อเรื่อง เพื่ออัปเดตเควสหาของ, ล่ามอนสเตอร์, โจทย์ยุทธวิธี และบอส 3 ดาวอัตโนมัติ
   */
  public recordCampaignBattleWin(ctx: SideQuestBattleContext): SideQuestBattleUpdate[] {
    if (ctx.isSandbox) return [];
    const save = saveManager.getData();
    const state = this.ensureState(save);
    const updates: SideQuestBattleUpdate[] = [];
    let dirty = false;

    const chapterQuests = this.getQuestsByChapter(ctx.chapter);
    const heroMetas = ctx.playerHeroIds
      .map((id) => HERO_META_MAP.get(id))
      .filter((m): m is { id: string; element?: string; tribe?: string } => Boolean(m));

    const tribeRes =
      heroMetas.length >= 2
        ? computeTeamTribeResonance(...heroMetas.map((m) => m.tribe))
        : null;

    for (const q of chapterQuests) {
      if (state.claimedQuestIds.includes(q.id)) continue;
      const prev = state.progress[q.id] || 0;
      if (prev >= q.target) continue;

      let delta = 0;
      let droppedItemLabel: string | undefined;

      if (q.kind === 'gather' && q.gather) {
        if (q.gather.stageIds.includes(ctx.stageId)) {
          if (Math.random() <= q.gather.dropChance) {
            delta = 1;
            droppedItemLabel = `${q.gather.itemIcon} ${q.gather.itemName} +1`;
          }
        }
      } else if (q.kind === 'hunt' && q.hunt) {
        if (q.hunt.enemyIds.length === 0) {
          delta = Math.max(1, ctx.defeatedEnemyIds.length);
        } else {
          const targetSet = new Set(q.hunt.enemyIds);
          delta = ctx.defeatedEnemyIds.filter((eid) => targetSet.has(eid)).length;
        }
      } else if (q.kind === 'tactical' && q.tactical && !ctx.isSweep) {
        const stageOk = !q.tactical.stageIds || q.tactical.stageIds.includes(ctx.stageId);
        const elemOk =
          !q.tactical.requireElement ||
          heroMetas.some((m) => m.element === q.tactical!.requireElement);
        const tribeOk = !q.tactical.requireSameTribe || tribeRes?.mode === 'same_tribe';
        const roundsOk = !q.tactical.maxRounds || ctx.rounds <= q.tactical.maxRounds;
        const noKoOk = !q.tactical.requireNoKnockout || ctx.noKnockout;
        if (stageOk && elemOk && tribeOk && roundsOk && noKoOk) {
          delta = 1;
        }
      } else if (q.kind === 'apex_boss' && q.apexBoss && !ctx.isSweep) {
        if (ctx.stageId === q.apexBoss.stageId && ctx.stars >= q.apexBoss.requireStars) {
          delta = 1;
        }
      }

      if (delta > 0) {
        const next = Math.min(q.target, prev + delta);
        state.progress[q.id] = next;
        dirty = true;
        updates.push({
          questId: q.id,
          chapter: q.chapter,
          icon: q.icon,
          title: q.title,
          progress: next,
          target: q.target,
          justCompleted: prev < q.target && next >= q.target,
          droppedItemLabel,
        });
      }
    }

    if (dirty) {
      saveManager.save();
    }
    return updates;
  }

  /** บันทึกเมื่อผู้เล่นรับรางวัลศูนย์สำรวจสัตว์ป่า */
  public recordExpeditionClaim(zoneId?: string): void {
    const save = saveManager.getData();
    const state = this.ensureState(save);
    let dirty = false;

    for (const q of CHAPTER_SIDE_QUESTS) {
      if (q.kind !== 'facility' || q.facility?.source !== 'expedition') continue;
      if (!this.isChapterUnlocked(q.chapter, save)) continue;
      if (state.claimedQuestIds.includes(q.id)) continue;
      if (q.facility.zoneId && zoneId && q.facility.zoneId !== zoneId) continue;
      const prev = state.progress[q.id] || 0;
      if (prev < q.target) {
        state.progress[q.id] = Math.min(q.target, prev + 1);
        dirty = true;
      }
    }
    if (dirty) saveManager.save();
  }

  /** บันทึกเมื่อผู้เล่นรับผลห้องวิจัยมอนสเตอร์ */
  public recordResearchClaim(): void {
    const save = saveManager.getData();
    const state = this.ensureState(save);
    let dirty = false;

    for (const q of CHAPTER_SIDE_QUESTS) {
      if (q.kind !== 'facility' || q.facility?.source !== 'research') continue;
      if (!this.isChapterUnlocked(q.chapter, save)) continue;
      if (state.claimedQuestIds.includes(q.id)) continue;
      const prev = state.progress[q.id] || 0;
      if (prev < q.target) {
        state.progress[q.id] = Math.min(q.target, prev + 1);
        dirty = true;
      }
    }
    if (dirty) saveManager.save();
  }

  public getQuestStatus(questId: string, save: PlayerSaveData = saveManager.getData()): SideQuestItemStatus | null {
    const def = QUEST_MAP.get(questId);
    if (!def) return null;
    const state = this.ensureState(save);
    const chapterUnlocked = this.isChapterUnlocked(def.chapter, save);
    const isClaimed = state.claimedQuestIds.includes(def.id);

    if (def.kind === 'delivery' && def.deliveryCost) {
      const items = formatDeliveryCostItems(def.deliveryCost, save);
      const canAfford = items.every((it) => it.isEnough);
      const missing = items
        .filter((it) => !it.isEnough)
        .map((it) => `${it.label} (${it.owned}/${it.required})`);
      return {
        def,
        chapterUnlocked,
        progress: isClaimed ? 1 : canAfford ? 1 : 0,
        target: 1,
        isCompleted: isClaimed || canAfford,
        isClaimed,
        canClaim: chapterUnlocked && !isClaimed && canAfford,
        canAffordDelivery: canAfford,
        missingDeliveryHints: missing,
      };
    }

    const rawProgress = isClaimed ? def.target : Math.min(def.target, state.progress[def.id] || 0);
    const isCompleted = rawProgress >= def.target;
    return {
      def,
      chapterUnlocked,
      progress: rawProgress,
      target: def.target,
      isCompleted,
      isClaimed,
      canClaim: chapterUnlocked && isCompleted && !isClaimed,
      canAffordDelivery: true,
      missingDeliveryHints: [],
    };
  }

  public getChapterSummary(chapterNum: number, save: PlayerSaveData = saveManager.getData()): ChapterSideQuestSummary {
    this.syncRetroactiveProgress(save);
    const state = this.ensureState(save);
    const chMeta = CHAPTER_LIST.find((c) => c.chapter === chapterNum);
    const isUnlocked = this.isChapterUnlocked(chapterNum, save);
    const quests = this.getQuestsByChapter(chapterNum)
      .map((q) => this.getQuestStatus(q.id, save))
      .filter((x): x is SideQuestItemStatus => Boolean(x));

    const claimedCount = quests.filter((q) => q.isClaimed).length;
    const totalCount = quests.length;
    const claimableQuestsCount = quests.filter((q) => q.canClaim).length;
    const chestDef = this.getChapterChestDef(chapterNum);
    const chestClaimed = state.claimedChapterChests.includes(chapterNum);
    const chestUnlocked = isUnlocked && totalCount > 0 && claimedCount >= totalCount;
    const chestCanClaim = chestUnlocked && !chestClaimed;

    return {
      chapter: chapterNum,
      chapterName: chMeta?.chapterName || `บทที่ ${chapterNum}`,
      isUnlocked,
      quests,
      claimedCount,
      totalCount,
      claimableQuestsCount,
      chestDef,
      chestUnlocked,
      chestClaimed,
      chestCanClaim,
      totalClaimable: claimableQuestsCount + (chestCanClaim ? 1 : 0),
    };
  }

  public getAllChapterSummaries(save: PlayerSaveData = saveManager.getData()): ChapterSideQuestSummary[] {
    this.syncRetroactiveProgress(save);
    return CHAPTER_LIST.map((ch) => this.getChapterSummary(ch.chapter, save));
  }

  public getTotalClaimableCount(save: PlayerSaveData = saveManager.getData()): number {
    return this.getAllChapterSummaries(save).reduce((sum, ch) => sum + ch.totalClaimable, 0);
  }

  private grantRewardBundle(bundle: SideQuestRewardBundle): string {
    if (bundle.gold) saveManager.addGold(bundle.gold);
    if (bundle.food) saveManager.addFood(bundle.food);
    if (bundle.warmth) saveManager.addWarmth(bundle.warmth);
    if (bundle.crystals) saveManager.addCrystals(bundle.crystals);
    if (bundle.enhanceStones) saveManager.addEnhanceStones(bundle.enhanceStones);
    if (bundle.arcaneDust) saveManager.addArcaneDust(bundle.arcaneDust);
    if (bundle.expeditionCompasses) saveManager.addExpeditionCompasses(bundle.expeditionCompasses);
    if (bundle.researchMagnifiers) saveManager.addResearchMagnifiers(bundle.researchMagnifiers);
    if (bundle.elementStones) {
      for (const [el, cnt] of Object.entries(bundle.elementStones)) {
        if (cnt > 0) saveManager.addElementStone(el, cnt);
      }
    }
    if (bundle.blueprints) {
      for (const [bpId, cnt] of Object.entries(bundle.blueprints)) {
        if (cnt > 0) saveManager.addBlueprint(bpId, cnt);
      }
    }
    if (bundle.accessoryShards) {
      for (const [shId, cnt] of Object.entries(bundle.accessoryShards)) {
        if (cnt > 0) saveManager.addAccessoryShard(shId, cnt);
      }
    }
    if (bundle.omniShards) {
      for (const [rar, cnt] of Object.entries(bundle.omniShards)) {
        if (cnt && cnt > 0) saveManager.addOmniShards(rar as Rarity, cnt);
      }
    }
    return formatSideQuestRewardLabels(bundle).join(' • ');
  }

  private deductDeliveryCost(cost: SideQuestDeliveryCost, save: PlayerSaveData): boolean {
    const items = formatDeliveryCostItems(cost, save);
    if (!items.every((it) => it.isEnough)) return false;

    const inv = save.inventory;
    if (cost.food && cost.food > 0) {
      const goldCost = Math.max(1, Math.round(cost.food * 0.6));
      inv.gold = Math.max(0, (inv.gold || 0) - goldCost);
    }
    if (cost.elementStones) {
      if (!inv.elementStones) inv.elementStones = {};
      for (const [el, req] of Object.entries(cost.elementStones)) {
        if (req > 0) inv.elementStones[el] = Math.max(0, (inv.elementStones[el] || 0) - req);
      }
    }
    if (cost.accessoryShards) {
      if (!inv.accessoryShards) inv.accessoryShards = {};
      for (const [shId, req] of Object.entries(cost.accessoryShards)) {
        if (req > 0) inv.accessoryShards[shId] = Math.max(0, (inv.accessoryShards[shId] || 0) - req);
      }
    }
    return true;
  }

  /**
   * กดรับรางวัลเควสย่อย (หรือส่งมอบวัตถุดิบแล้วรับรางวัลทันทีสำหรับเควส delivery)
   */
  public claimSideQuest(questId: string): SideQuestClaimResult {
    const save = saveManager.getData();
    this.syncRetroactiveProgress(save);
    const status = this.getQuestStatus(questId, save);
    if (!status) return { success: false, message: 'ไม่พบข้อมูลเควสย่อยนี้' };
    if (!status.chapterUnlocked) return { success: false, message: `ยังไม่ปลดล็อกบทที่ ${status.def.chapter}` };
    if (status.isClaimed) return { success: false, message: 'รับรางวัลเควสย่อยนี้ไปแล้ว' };

    if (status.def.kind === 'delivery' && status.def.deliveryCost) {
      if (!this.deductDeliveryCost(status.def.deliveryCost, save)) {
        return {
          success: false,
          message: `วัตถุดิบสำหรับส่งมอบยังไม่ครบ: ${status.missingDeliveryHints.join(', ')}`,
        };
      }
    } else if (!status.isCompleted) {
      return {
        success: false,
        message: `เงื่อนไขยังไม่ครบ (${status.progress}/${status.target})`,
      };
    }

    const state = this.ensureState(save);
    state.progress[questId] = status.def.target;
    state.claimedQuestIds.push(questId);
    const summary = this.grantRewardBundle(status.def.rewards);
    saveManager.save();

    return {
      success: true,
      rewardsSummary: summary,
      message: `${status.def.kind === 'delivery' ? '📦 ส่งมอบสำเร็จ!' : '🎉 สำเร็จเควสย่อย!'} [${status.def.title}] ได้รับ ${summary}`,
    };
  }

  /**
   * กดรับหีบตราผู้พิทักษ์ประจำบท (เมื่อเคลียร์และรับรางวัลเควสย่อยครบ 5/5 ข้อในบทนั้น)
   */
  public claimChapterChest(chapterNum: number): SideQuestClaimResult {
    const save = saveManager.getData();
    const summary = this.getChapterSummary(chapterNum, save);
    if (!summary.isUnlocked) return { success: false, message: `ยังไม่ปลดล็อกบทที่ ${chapterNum}` };
    if (summary.chestClaimed) return { success: false, message: `รับหีบประจำบทที่ ${chapterNum} ไปแล้ว` };
    if (!summary.chestUnlocked) {
      return {
        success: false,
        message: `ต้องทำและรับรางวัลเควสย่อยบทที่ ${chapterNum} ให้ครบ ${summary.totalCount}/${summary.totalCount} ข้อก่อน (ปัจจุบัน ${summary.claimedCount}/${summary.totalCount})`,
      };
    }

    const state = this.ensureState(save);
    state.claimedChapterChests.push(chapterNum);
    const rewardsText = this.grantRewardBundle(summary.chestDef.rewards);
    saveManager.save();

    return {
      success: true,
      rewardsSummary: rewardsText,
      message: `🏆 ได้รับ [${summary.chestDef.sealName}]! รางวัล: ${rewardsText}`,
    };
  }
}

export const sideQuestManager = SideQuestManager.getInstance();

