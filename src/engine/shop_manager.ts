/**
 * Shop System Engine (ระบบร้านค้า 4 แท็บ: ร้านเสบียง, ร้านพรีเมียม, ตลาดมืด, ชุดคุ้มค่า)
 *
 * หลักสมดุลเศรษฐกิจ:
 * - อ้างอิงอัตรา 1 คริสตัล ≈ 20 เหรียญทอง (ตรงกับการขยายคลัง 50 💎 = 1,000 Gold)
 * - ไม่มีการแลกคริสตัลเป็นทองโดยตรง
 * - สินค้าหายาก (ไข่มายา, เศษ SS, ใบคราฟต์ S) มีลิมิตรายสัปดาห์เข้มงวดและไม่สุ่มออกในตลาดมืด
 * - Shop Rank 1–4 ปลดล็อกตามบทสูงสุดที่ผู้เล่นเคลียร์ และเพิ่มลิมิตสินค้าทองปลายเกม
 * - รีเซ็ตรายวันเวลา 04:00 น. / รายสัปดาห์วันจันทร์ 04:00 น. (ตรงกับ Quest System)
 */

import {
  saveManager,
  type Rarity,
  type ShopProgressData,
  type ShopBlackMarketSlot,
  type ShopPurchaseRecord,
} from './save_manager';
import { getDailyResetKey, getWeeklyResetKey } from './quest_manager';
import {
  storageManager,
  MAX_STORAGE_CAPACITY,
  STORAGE_EXPANSION_STEP,
  EXPANSION_COST_CRYSTALS,
} from './storage_manager';
import { BATTLE_ITEM_LIST, type BattleItemId } from './battle_items';
import { RESEARCH_ITEM_LIST, type ResearchItemId } from './research_items';
import stagesData from '../data/stages.json';
import skillsData from '../data/skills.json';

export type ShopTabId = 'supply' | 'premium' | 'black_market' | 'bundles';
export type ShopCurrency = 'gold' | 'crystals';
export type ShopLimitPeriod = 'daily' | 'weekly' | 'once' | 'storage_cap';

export interface ShopSelectableOption {
  id: string;
  label: string;
  icon: string;
  resourceIconId?: string;
  element?: string;
  branch?: string;
  tier?: string;
  skillName?: string;
  description?: string;
  spCost?: number;
  targetScope?: string;
}

export interface ShopCatalogItem {
  id: string;
  tab: 'supply' | 'premium' | 'bundles';
  name: string;
  description: string;
  icon: string;
  resourceIconId?: string;
  currency: ShopCurrency;
  price: number;
  quantity: number;
  limitPeriod: ShopLimitPeriod;
  baseLimit: number;
  minShopRank: 1 | 2 | 3 | 4;
  /** มีตัวเลือกย่อยตอนกดซื้อหรือไม่ (เช่น เลือกชิ้นใบคราฟต์ หรือเลือกคัมภีร์สกิล) */
  selectableKind?: 'blueprint_b' | 'blueprint_a' | 'blueprint_s' | 'skill_book';
  /** ป้ายแท็กพิเศษ (เช่น คุ้มสุด!, รายสัปดาห์, ลดราคา) */
  badge?: string;
  /** ประเภทรางวัลสำหรับแจกให้ผู้เล่น */
  rewardType:
    | 'food'
    | 'warmth'
    | 'enhance_stones'
    | 'arcane_dust'
    | 'normal_egg'
    | 'gold_egg'
    | 'mythic_egg'
    | 'blueprint'
    | 'accessory_shard'
    | 'random_skill_book'
    | 'choose_skill_book'
    | 'element_stone'
    | 'omni_shard'
    | 'dungeon_ticket'
    | 'campaign_sweep_ticket'
    | 'tower_key'
    | 'expedition_compass'
    | 'research_magnifier'
    | 'idle_hourglass'
    | 'idle_lantern'
    | 'idle_instant_ticket'
    | 'battle_item'
    | 'research_item'
    | 'wand_core'
    | 'conductor_crystal'
    | 'enhance_luck_ore'
    | 'enhance_protect_ore'
    | 'enhance_transfer_stone'
    | 'storage_expand'
    | 'bundle_starter'
    | 'bundle_enhancer'
    | 'bundle_breeder';
  rewardSubId?: string;
}

export interface ShopRankInfo {
  rank: 1 | 2 | 3 | 4;
  title: string;
  highestClearedChapter: number;
  goldLimitMultiplier: number;
  nextRankChapter?: number;
  nextRankSummary?: string;
}

export interface ShopPurchaseResult {
  success: boolean;
  message: string;
  rewardSummary?: string;
}

export interface ShopRecommendation {
  itemId: string;
  tab: ShopTabId;
  reason: string;
  icon: string;
}

export interface ShopNotificationSummary {
  hasAlert: boolean;
  alertCount: number;
  reason: string;
}

export const BLACK_MARKET_REFRESH_COSTS: readonly number[] = [10, 20, 40, 80] as const;
export const BLACK_MARKET_MAX_MANUAL_REFRESHES = BLACK_MARKET_REFRESH_COSTS.length;
export const EXPENSIVE_CONFIRM_GOLD = 5000;
export const EXPENSIVE_CONFIRM_CRYSTALS = 100;

const ALL_12_ELEMENTS: ReadonlyArray<{ id: string; name: string; icon: string }> = [
  { id: 'fire', name: 'หินธาตุไฟ', icon: '🔥' },
  { id: 'water', name: 'หินธาตุน้ำ', icon: '💧' },
  { id: 'wind', name: 'หินธาตุลม', icon: '🌪️' },
  { id: 'earth', name: 'หินธาตุดิน', icon: '🪨' },
  { id: 'lightning', name: 'หินธาตุสายฟ้า', icon: '⚡' },
  { id: 'ice', name: 'หินธาตุน้ำแข็ง', icon: '❄️' },
  { id: 'plant', name: 'หินธาตุพืช', icon: '🌿' },
  { id: 'poison', name: 'หินธาตุพิษ', icon: '☠️' },
  { id: 'dark', name: 'หินธาตุมืด', icon: '🌑' },
  { id: 'light', name: 'หินธาตุแสง', icon: '✨' },
  { id: 'psychic', name: 'หินธาตุจิต', icon: '🔮' },
  { id: 'metal', name: 'หินธาตุโลหะ', icon: '⚙️' },
];

const BLUEPRINT_OPTIONS: Record<'blueprint_b' | 'blueprint_a' | 'blueprint_s', ShopSelectableOption[]> = {
  blueprint_b: [
    { id: 'bp_bracelet_b', label: 'ใบคราฟต์กำไล (B)', icon: '📜', resourceIconId: 'bp_bracelet_b' },
    { id: 'bp_necklace_b', label: 'ใบคราฟต์สร้อย (B)', icon: '📜', resourceIconId: 'bp_necklace_b' },
    { id: 'bp_ring_b', label: 'ใบคราฟต์แหวน (B)', icon: '📜', resourceIconId: 'bp_ring_b' },
  ],
  blueprint_a: [
    { id: 'bp_bracelet_a', label: 'ใบคราฟต์กำไล (A)', icon: '📜', resourceIconId: 'bp_bracelet_a' },
    { id: 'bp_necklace_a', label: 'ใบคราฟต์สร้อย (A)', icon: '📜', resourceIconId: 'bp_necklace_a' },
    { id: 'bp_ring_a', label: 'ใบคราฟต์แหวน (A)', icon: '📜', resourceIconId: 'bp_ring_a' },
  ],
  blueprint_s: [
    { id: 'bp_bracelet_s', label: 'ใบคราฟต์กำไล (S)', icon: '📜', resourceIconId: 'bp_bracelet_s' },
    { id: 'bp_necklace_s', label: 'ใบคราฟต์สร้อย (S)', icon: '📜', resourceIconId: 'bp_necklace_s' },
    { id: 'bp_ring_s', label: 'ใบคราฟต์แหวน (S)', icon: '📜', resourceIconId: 'bp_ring_s' },
  ],
};

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createSeededRng(seedStr: string): () => number {
  let s = hashString(seedStr) || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** คำนวณบทสูงสุดที่ผู้เล่นเคลียร์ด่านสุดท้ายของบทนั้นแล้ว (stage_X_10) */
export function getHighestClearedChapter(): number {
  const save = saveManager.getData();
  const cleared = save.clearedStages || {};
  const stages: Array<{ id: string; chapter: number; stageNumber: number }> = Array.isArray((stagesData as any)?.stages)
    ? (stagesData as any).stages
    : [];
  const maxStageByChapter: Record<number, string> = {};
  for (const st of stages) {
    if (!maxStageByChapter[st.chapter] || st.stageNumber === 10) {
      maxStageByChapter[st.chapter] = st.id;
    }
  }
  let highest = 0;
  for (const [chStr, stageId] of Object.entries(maxStageByChapter)) {
    const ch = Number(chStr);
    if (cleared[stageId] && ch > highest) {
      highest = ch;
    }
  }
  return highest;
}

export const STATIC_SHOP_CATALOG: readonly ShopCatalogItem[] = [
  // === 🪙 ร้านเสบียง (ทอง, รีเซ็ตรายวัน / รายสัปดาห์) ===
  {
    id: 'supply_food',
    tab: 'supply',
    name: 'เสบียงสัตว์ ×500',
    description: 'อาหารสัตว์สำหรับเพิ่มเลเวลฮีโร่',
    icon: '🍖',
    resourceIconId: 'food',
    currency: 'gold',
    price: 600,
    quantity: 500,
    limitPeriod: 'daily',
    baseLimit: 3,
    minShopRank: 1,
    rewardType: 'food',
  },
  {
    id: 'supply_warmth',
    tab: 'supply',
    name: 'พลังอบอุ่น ×10',
    description: 'ใช้เร่งเวลาการฟักไข่ในตู้ฟัก',
    icon: '🔥',
    resourceIconId: 'warmth',
    currency: 'gold',
    price: 500,
    quantity: 10,
    limitPeriod: 'daily',
    baseLimit: 3,
    minShopRank: 1,
    rewardType: 'warmth',
  },
  {
    id: 'supply_expedition_compass',
    tab: 'supply',
    name: 'เข็มทิศเร่งเดินทาง ×1',
    description: 'ใช้เร่งเวลาส่งสัตว์เลี้ยงออกสำรวจลดลง -2 ชั่วโมง',
    icon: '🧭',
    resourceIconId: 'expedition_compass',
    currency: 'gold',
    price: 450,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 3,
    minShopRank: 1,
    badge: 'ใหม่!',
    rewardType: 'expedition_compass',
  },
  {
    id: 'supply_research_magnifier',
    tab: 'supply',
    name: 'แว่นขยายนักวิจัย ×1',
    description: 'ใช้เร่งเวลาในห้องวิจัยมอนสเตอร์ลดลง -2 ชั่วโมง',
    icon: '🔍',
    resourceIconId: 'research_magnifier',
    currency: 'gold',
    price: 500,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 3,
    minShopRank: 1,
    badge: 'ใหม่!',
    rewardType: 'research_magnifier',
  },
  {
    id: 'supply_idle_hourglass',
    tab: 'supply',
    name: 'นาฬิกาทรายค้างคืน ×1',
    description: 'ขยายเพดานสะสม Idle แคมป์เก็บเกี่ยวรอบปัจจุบันเพิ่ม +12 ชม. (สูงสุด 48 ชม.)',
    icon: '⏳',
    resourceIconId: 'idle_hourglass',
    currency: 'gold',
    price: 600,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 2,
    minShopRank: 1,
    badge: 'Idle',
    rewardType: 'idle_hourglass',
  },
  {
    id: 'supply_idle_lantern',
    tab: 'supply',
    name: 'ตะเกียงเก็บเกี่ยวอุดมสมบูรณ์ ×1',
    description: 'เพิ่มทองและเสบียงเนื้อจากการเก็บเกี่ยว Idle +30% นาน 24 ชั่วโมง (ต่อเวลาได้สูงสุด 48 ชม.)',
    icon: '🏮',
    resourceIconId: 'idle_lantern',
    currency: 'gold',
    price: 1500,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 2,
    minShopRank: 1,
    badge: 'Idle +30%',
    rewardType: 'idle_lantern',
  },
  {
    id: 'supply_idle_instant_ticket',
    tab: 'supply',
    name: 'ตั๋วเก็บเกี่ยวทันที (2 ชม.) ×1',
    description: 'รับทองและเสบียงเนื้อเทียบเท่าเวลาสะสม Idle 2 ชั่วโมงทันทีตามเลเวลนักผจญภัย (ใช้ได้สูงสุด 3 ครั้ง/วัน)',
    icon: '⚡',
    resourceIconId: 'idle_instant_ticket',
    currency: 'crystals',
    price: 30,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 2,
    minShopRank: 1,
    badge: 'Idle ด่วน',
    rewardType: 'idle_instant_ticket',
  },
  {
    id: 'supply_enhance_stone',
    tab: 'supply',
    name: 'หินเสริมพลัง ×1',
    description: 'วัตถุดิบหลักสำหรับตีบวกเครื่องประดับ',
    icon: '🔨',
    resourceIconId: 'enhance_stones',
    currency: 'gold',
    price: 180,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 10,
    minShopRank: 1,
    rewardType: 'enhance_stones',
  },
  {
    id: 'supply_arcane_dust',
    tab: 'supply',
    name: 'ผงมนตรา ×1',
    description: 'ใช้สลักมนตราและรีโรลออปชั่นรองเครื่องประดับ',
    icon: '✨',
    resourceIconId: 'arcane_dust',
    currency: 'gold',
    price: 150,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 20,
    minShopRank: 1,
    rewardType: 'arcane_dust',
  },
  {
    id: 'supply_normal_egg',
    tab: 'supply',
    name: 'ไข่ธรรมดา ×1',
    description: 'ฟักลุ้นสัตว์เลี้ยงระดับ B / A / S',
    icon: '🥚',
    resourceIconId: 'normal_eggs',
    currency: 'gold',
    price: 1200,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 5,
    minShopRank: 1,
    rewardType: 'normal_egg',
  },
  {
    id: 'supply_bp_b',
    tab: 'supply',
    name: 'ใบคราฟต์ B (เลือกชิ้น)',
    description: 'เลือกใบคราฟต์กำไล สร้อย หรือแหวน ระดับ B',
    icon: '📜',
    resourceIconId: 'bp_bracelet_b',
    currency: 'gold',
    price: 1500,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 3,
    minShopRank: 1,
    selectableKind: 'blueprint_b',
    rewardType: 'blueprint',
  },
  {
    id: 'supply_shard_acc_b',
    tab: 'supply',
    name: 'เศษศิลาเครื่องประดับ B ×5',
    description: 'วัตถุดิบหลักสำหรับหลอมเครื่องประดับระดับ B ที่เวิร์กช็อป',
    icon: '🪨',
    resourceIconId: 'shard_accessory_b',
    currency: 'gold',
    price: 350,
    quantity: 5,
    limitPeriod: 'daily',
    baseLimit: 2,
    minShopRank: 1,
    rewardType: 'accessory_shard',
    rewardSubId: 'shard_accessory_b',
  },
  {
    id: 'supply_shard_acc_a',
    tab: 'supply',
    name: 'เศษผลึกเครื่องประดับ A ×5',
    description: 'ผลึกเวทมนตร์สำหรับหลอมเครื่องประดับระดับ A ที่เวิร์กช็อป',
    icon: '🔮',
    resourceIconId: 'shard_accessory_a',
    currency: 'gold',
    price: 750,
    quantity: 5,
    limitPeriod: 'daily',
    baseLimit: 2,
    minShopRank: 2,
    rewardType: 'accessory_shard',
    rewardSubId: 'shard_accessory_a',
  },
  {
    id: 'supply_shard_acc_s',
    tab: 'supply',
    name: 'เศษแกนพลังงานเทวะ S ×5',
    description: 'แกนพลังงานโบราณสำหรับหลอมเครื่องประดับระดับ S และ SS',
    icon: '💎',
    resourceIconId: 'shard_accessory_s',
    currency: 'gold',
    price: 1600,
    quantity: 5,
    limitPeriod: 'daily',
    baseLimit: 2,
    minShopRank: 3,
    rewardType: 'accessory_shard',
    rewardSubId: 'shard_accessory_s',
  },
  {
    id: 'supply_random_skill_book',
    tab: 'supply',
    name: 'คัมภีร์สกิลสุ่ม ×1',
    description: 'สุ่มรับคัมภีร์สกิล 1 เล่ม สำหรับปลดล็อกหรืออัปเลเวลสกิล',
    icon: '📘',
    resourceIconId: 'skill_book',
    currency: 'gold',
    price: 1500,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 3,
    minShopRank: 1,
    badge: 'รายสัปดาห์',
    rewardType: 'random_skill_book',
  },
  // === 🎒 ยุทธภัณฑ์ถือต่อสู้ (8 ชนิด • ซื้อด้วยเหรียญทองล้วนในร้านเสบียง) ===
  ...BATTLE_ITEM_LIST.map((bi): ShopCatalogItem => ({
    id: `supply_battle_${bi.id}`,
    tab: 'supply',
    name: `${bi.name} ×1`,
    description: `${bi.triggerText} → ${bi.effectText}`,
    icon: bi.icon,
    resourceIconId: bi.resourceIconId,
    currency: 'gold',
    price: bi.goldPrice,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: bi.dailyBaseLimit,
    minShopRank: bi.minShopRank,
    badge: bi.badge || 'ยุทธภัณฑ์',
    rewardType: 'battle_item',
    rewardSubId: bi.id,
  })),

  // === 🔬 ใบรับรองวิจัยปรับเปลี่ยนพฤติกรรม (ร้านเสบียง • เหรียญทอง) ===
  ...RESEARCH_ITEM_LIST.filter((ri) => ri.shopTab === 'supply').map((ri): ShopCatalogItem => ({
    id: `supply_res_${ri.id}`,
    tab: 'supply',
    name: `${ri.name} ×1`,
    description: ri.description,
    icon: ri.icon,
    resourceIconId: `research_${ri.id}`,
    currency: ri.currency,
    price: ri.price,
    quantity: 1,
    limitPeriod: ri.limitPeriod,
    baseLimit: ri.baseLimit,
    minShopRank: ri.minShopRank,
    badge: ri.badge,
    rewardType: 'research_item',
    rewardSubId: ri.id,
  })),

  {
    id: 'supply_wand_core',
    tab: 'supply',
    name: 'แก่นไม้โบราณ ×1',
    description: 'วัตถุดิบหลักสำหรับสร้างและอัปเกรดไม้กายสิทธิ์วาทยากร (หาได้จากศูนย์สำรวจเช่นกัน)',
    icon: '🪵',
    resourceIconId: 'wand_core',
    currency: 'gold',
    price: 1200,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 3,
    minShopRank: 1,
    badge: 'ไม้กายสิทธิ์',
    rewardType: 'wand_core',
  },
  {
    id: 'supply_enhance_luck_ore',
    tab: 'supply',
    name: 'แร่เสริมโชคตีบวก ×1',
    description: 'ใช้เมื่อตีบวกเครื่องประดับ +6 ขึ้นไป เพิ่มโอกาสตีบวกสำเร็จ +15% (ยิ่งบวกสูงยิ่งใช้หลายชิ้น)',
    icon: '🌟',
    resourceIconId: 'enhance_luck_ore',
    currency: 'gold',
    price: 1200,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 5,
    minShopRank: 1,
    badge: 'ตีบวก +6↑',
    rewardType: 'enhance_luck_ore',
  },
  // === 💎 ร้านพรีเมียม (คริสตัล, รีเซ็ตรายสัปดาห์ / รายวัน) ===
  {
    id: 'prem_conductor_crystal',
    tab: 'premium',
    name: 'ผลึกวาทยากร ×1',
    description: 'ผลึกพลังจิตสำหรับหลอมและอัปเกรดไม้กายสิทธิ์วาทยากร',
    icon: '💠',
    resourceIconId: 'conductor_crystal',
    currency: 'crystals',
    price: 25,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 4,
    minShopRank: 1,
    badge: 'ไม้กายสิทธิ์',
    rewardType: 'conductor_crystal',
  },
  {
    id: 'prem_enhance_protect_ore',
    tab: 'premium',
    name: 'แร่ศิลาพิทักษ์ระดับ ×1',
    description: 'ใช้เมื่อตีบวกเครื่องประดับขั้นเสี่ยงลดระดับ (+7/+8/+10/+11) ป้องกันการลดระดับ 100% เมื่อพลาด',
    icon: '🛡️',
    resourceIconId: 'enhance_protect_ore',
    currency: 'crystals',
    price: 25,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 6,
    minShopRank: 1,
    badge: 'กันตีบวกลด',
    rewardType: 'enhance_protect_ore',
  },
  {
    id: 'prem_enhance_transfer_stone',
    tab: 'premium',
    name: 'หินสกัดพลังถ่ายโอน ×1',
    description: 'ศิลาเวทสำหรับโอนย้ายระดับตีบวก (+1 ถึง +12) และมนตราทั้งหมด 100% ไปยังอุปกรณ์ชนิดเดียวกัน (ต้นทางเหลือ +0)',
    icon: '🔮',
    resourceIconId: 'enhance_transfer_stone',
    currency: 'crystals',
    price: 40,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 5,
    minShopRank: 1,
    badge: 'โอนตีบวก 100%',
    rewardType: 'enhance_transfer_stone',
  },
  // === 🔬 ใบรับรองวิจัยขั้นสูง & บัตรประกันการวิจัย (5 ชนิด • ร้านพรีเมียม) ===
  ...RESEARCH_ITEM_LIST.filter((ri) => ri.shopTab === 'premium').map((ri): ShopCatalogItem => ({
    id: `prem_res_${ri.id}`,
    tab: 'premium',
    name: `${ri.name} ×1`,
    description: ri.description,
    icon: ri.icon,
    resourceIconId: `research_${ri.id}`,
    currency: ri.currency,
    price: ri.price,
    quantity: 1,
    limitPeriod: ri.limitPeriod,
    baseLimit: ri.baseLimit,
    minShopRank: ri.minShopRank,
    badge: ri.badge,
    rewardType: 'research_item',
    rewardSubId: ri.id,
  })),
  {
    id: 'prem_gold_egg',
    tab: 'premium',
    name: 'ไข่ทอง ×1',
    description: 'ฟักลุ้นสัตว์เลี้ยงระดับ A / S / SS (นับ Pity SS)',
    icon: '🥚',
    resourceIconId: 'gold_eggs',
    currency: 'crystals',
    price: 500,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 5,
    minShopRank: 1,
    badge: 'ยอดนิยม',
    rewardType: 'gold_egg',
  },
  {
    id: 'prem_mythic_egg',
    tab: 'premium',
    name: 'ไข่มายา ×1',
    description: 'การันตีสัตว์เลี้ยงระดับ S (70%) หรือ SS (30%)',
    icon: '🌟',
    resourceIconId: 'mythic_eggs',
    currency: 'crystals',
    price: 1500,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 1,
    minShopRank: 1,
    badge: 'ลิมิเต็ด',
    rewardType: 'mythic_egg',
  },
  {
    id: 'prem_omni_b',
    tab: 'premium',
    name: 'เศษบริสุทธิ์ B ×1',
    description: 'แปลงเป็นเศษวิญญาณสัตว์ระดับ B ตัวใดก็ได้ที่มีอยู่',
    icon: '💎',
    resourceIconId: 'omni_shard_b',
    currency: 'crystals',
    price: 4,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 20,
    minShopRank: 1,
    rewardType: 'omni_shard',
    rewardSubId: 'B',
  },
  {
    id: 'prem_omni_a',
    tab: 'premium',
    name: 'เศษบริสุทธิ์ A ×1',
    description: 'แปลงเป็นเศษวิญญาณสัตว์ระดับ A ตัวใดก็ได้ที่มีอยู่',
    icon: '💎',
    resourceIconId: 'omni_shard_a',
    currency: 'crystals',
    price: 8,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 15,
    minShopRank: 2,
    rewardType: 'omni_shard',
    rewardSubId: 'A',
  },
  {
    id: 'prem_omni_s',
    tab: 'premium',
    name: 'เศษบริสุทธิ์ S ×1',
    description: 'แปลงเป็นเศษวิญญาณสัตว์ระดับ S ตัวใดก็ได้ที่มีอยู่',
    icon: '💎',
    resourceIconId: 'omni_shard_s',
    currency: 'crystals',
    price: 18,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 6,
    minShopRank: 3,
    rewardType: 'omni_shard',
    rewardSubId: 'S',
  },
  {
    id: 'prem_omni_ss',
    tab: 'premium',
    name: 'เศษบริสุทธิ์ SS ×1',
    description: 'แปลงเป็นเศษวิญญาณสัตว์ระดับ SS (จำกัด 3 ชิ้น/สัปดาห์)',
    icon: '👑',
    resourceIconId: 'omni_shard_ss',
    currency: 'crystals',
    price: 40,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 3,
    minShopRank: 4,
    badge: 'หายากมาก',
    rewardType: 'omni_shard',
    rewardSubId: 'SS',
  },
  {
    id: 'prem_bp_a',
    tab: 'premium',
    name: 'ใบคราฟต์ A (เลือกชิ้น)',
    description: 'เลือกใบคราฟต์กำไล สร้อย หรือแหวน ระดับ A',
    icon: '📜',
    resourceIconId: 'bp_bracelet_a',
    currency: 'crystals',
    price: 400,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 2,
    minShopRank: 2,
    selectableKind: 'blueprint_a',
    rewardType: 'blueprint',
  },
  {
    id: 'prem_bp_s',
    tab: 'premium',
    name: 'ใบคราฟต์ S (เลือกชิ้น)',
    description: 'เลือกใบคราฟต์กำไล สร้อย หรือแหวน ระดับ S',
    icon: '📜',
    resourceIconId: 'bp_bracelet_s',
    currency: 'crystals',
    price: 1500,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 1,
    minShopRank: 3,
    badge: 'ระดับสูง',
    selectableKind: 'blueprint_s',
    rewardType: 'blueprint',
  },
  {
    id: 'prem_choose_skill_book',
    tab: 'premium',
    name: 'คัมภีร์สกิลเลือกได้ ×1',
    description: 'เลือกรับคัมภีร์ของสกิลที่ต้องการได้โดยตรง',
    icon: '📘',
    resourceIconId: 'skill_book',
    currency: 'crystals',
    price: 60,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 2,
    minShopRank: 1,
    selectableKind: 'skill_book',
    rewardType: 'choose_skill_book',
  },
  {
    id: 'prem_dungeon_ticket',
    tab: 'premium',
    name: 'ตั๋วดันเจี้ยน +1 รอบ',
    description: 'เพิ่มโควต้าลงดันเจี้ยนได้อีก 1 รอบ (เก็บสะสมได้ไม่หมดอายุ)',
    icon: '🎟️',
    resourceIconId: 'dungeon_ticket',
    currency: 'crystals',
    price: 20,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 3,
    minShopRank: 1,
    badge: 'รายวัน',
    rewardType: 'dungeon_ticket',
  },
  {
    id: 'prem_campaign_sweep_ticket',
    tab: 'premium',
    name: 'ตั๋วล้างด่านเนื้อเรื่อง +1 รอบ',
    description: 'ใช้ล้างด่านเนื้อเรื่องที่ครบ 3 ดาวเพิ่มอีก 1 รอบเมื่อโควต้าฟรีหมด (ซื้อได้วันละ 2 ใบ • เก็บสะสมได้)',
    icon: '⚡',
    resourceIconId: 'campaign_sweep_ticket',
    currency: 'crystals',
    price: 15,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 2,
    minShopRank: 1,
    badge: 'รายวัน',
    rewardType: 'campaign_sweep_ticket',
  },
  {
    id: 'prem_tower_key',
    tab: 'premium',
    name: 'กุญแจหอคอย +1 รอบ',
    description: 'ใช้พิชิตหอคอยท้าทายเพิ่มอีก 1 รอบเมื่อโควต้าฟรีประจำวัน (5/5) หมด (ซื้อได้วันละ 2 ดอก • หักเฉพาะตอนชนะ • เก็บสะสมได้)',
    icon: '🔑',
    resourceIconId: 'tower_key',
    currency: 'crystals',
    price: 15,
    quantity: 1,
    limitPeriod: 'daily',
    baseLimit: 2,
    minShopRank: 1,
    badge: 'รายวัน',
    rewardType: 'tower_key',
  },
  {
    id: 'prem_storage_expand',
    tab: 'premium',
    name: `ขยายคลัง +${STORAGE_EXPANSION_STEP} ช่อง`,
    description: `ขยายความจุช่องเก็บเครื่องประดับ (สูงสุด ${MAX_STORAGE_CAPACITY} ช่อง)`,
    icon: '📦',
    resourceIconId: 'storage_expand',
    currency: 'crystals',
    price: EXPANSION_COST_CRYSTALS,
    quantity: STORAGE_EXPANSION_STEP,
    limitPeriod: 'storage_cap',
    baseLimit: 14,
    minShopRank: 1,
    rewardType: 'storage_expand',
  },

  // === 🎁 ชุดคุ้มค่า (Value Bundles) ===
  {
    id: 'bundle_starter',
    tab: 'bundles',
    name: 'ชุดผู้เริ่มต้นสุดคุ้ม',
    description: 'ไข่ทอง ×1 + หินเสริมพลัง ×10 + ผงมนตรา ×10 + เสบียง 2,000',
    icon: '🎁',
    resourceIconId: 'gold_eggs',
    currency: 'crystals',
    price: 150,
    quantity: 1,
    limitPeriod: 'once',
    baseLimit: 1,
    minShopRank: 1,
    badge: 'ครั้งเดียว • คุ้มสุด!',
    rewardType: 'bundle_starter',
  },
  {
    id: 'bundle_enhancer',
    tab: 'bundles',
    name: 'ชุดนักเสริมพลัง',
    description: 'หินเสริมพลัง ×30 + ผงมนตรา ×30 (ประหยัดกว่าซื้อแยก 54%)',
    icon: '⚒️',
    resourceIconId: 'enhance_stones',
    currency: 'gold',
    price: 5500,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 1,
    minShopRank: 1,
    badge: 'ประหยัด 54%',
    rewardType: 'bundle_enhancer',
  },
  {
    id: 'bundle_breeder',
    tab: 'bundles',
    name: 'ชุดนักเลี้ยงสัตว์',
    description: 'เสบียง 3,000 + พลังอบอุ่น ×30 + ไข่ธรรมดา ×3 (ประหยัด 65%)',
    icon: '🥚',
    resourceIconId: 'food',
    currency: 'gold',
    price: 3800,
    quantity: 1,
    limitPeriod: 'weekly',
    baseLimit: 1,
    minShopRank: 1,
    badge: 'ประหยัด 65%',
    rewardType: 'bundle_breeder',
  },
];

interface BlackMarketTemplate {
  offerId: string;
  itemName: string;
  description: string;
  icon: string;
  resourceIconId?: string;
  currency: ShopCurrency;
  originalPrice: number;
  quantity: number;
  weight: number;
  minShopRank: 1 | 2 | 3 | 4;
  rewardKind: ShopBlackMarketSlot['rewardKind'];
  rewardSubId?: string;
}

const BLACK_MARKET_POOL: readonly BlackMarketTemplate[] = [
  { offerId: 'bm_food_1000', itemName: 'เสบียง ×1,000', description: 'เสบียงสัตว์ลดราคาพิเศษ', icon: '🍖', resourceIconId: 'food', currency: 'gold', originalPrice: 1600, quantity: 1000, weight: 18, minShopRank: 2, rewardKind: 'food' },
  { offerId: 'bm_warmth_20', itemName: 'พลังอบอุ่น ×20', description: 'พลังอบอุ่นเร่งฟักไข่', icon: '🔥', resourceIconId: 'warmth', currency: 'gold', originalPrice: 1000, quantity: 20, weight: 15, minShopRank: 2, rewardKind: 'warmth' },
  { offerId: 'bm_expedition_compass_2', itemName: 'เข็มทิศเร่งเดินทาง ×2', description: 'เข็มทิศเร่งเวลาสำรวจ -2 ชม./ชิ้น', icon: '🧭', resourceIconId: 'expedition_compass', currency: 'gold', originalPrice: 900, quantity: 2, weight: 12, minShopRank: 2, rewardKind: 'expedition_compass' },
  { offerId: 'bm_research_magnifier_2', itemName: 'แว่นขยายนักวิจัย ×2', description: 'แว่นขยายเร่งเวลาวิจัยมอนสเตอร์ -2 ชม./ชิ้น', icon: '🔍', resourceIconId: 'research_magnifier', currency: 'gold', originalPrice: 1000, quantity: 2, weight: 11, minShopRank: 2, rewardKind: 'research_magnifier' },
  { offerId: 'bm_res_cert_nature_reroll', itemName: 'ใบรับรองปรับเปลี่ยนพฤติกรรม ×1', description: 'ใบรับรองสำหรับวิจัยสุ่มเปลี่ยนนิสัยสัตว์เลี้ยง', icon: '🔄', resourceIconId: 'research_cert_nature_reroll', currency: 'gold', originalPrice: 2800, quantity: 1, weight: 7, minShopRank: 2, rewardKind: 'research_item', rewardSubId: 'cert_nature_reroll' },
  { offerId: 'bm_res_ins_curriculum_boost', itemName: 'บัตรประกันหลักสูตรวิจัย ×1', description: 'เพิ่มโอกาสวิจัยสำเร็จ +12% (พันธุกรรม +8%)', icon: '📜', resourceIconId: 'research_ins_curriculum_boost', currency: 'crystals', originalPrice: 50, quantity: 1, weight: 4, minShopRank: 2, rewardKind: 'research_item', rewardSubId: 'ins_curriculum_boost' },
  { offerId: 'bm_enhance_8', itemName: 'หินเสริมพลัง ×8', description: 'ชุดหินเสริมพลังราคาพิเศษ', icon: '🔨', resourceIconId: 'enhance_stones', currency: 'gold', originalPrice: 2000, quantity: 8, weight: 18, minShopRank: 2, rewardKind: 'enhance_stones' },
  { offerId: 'bm_enhance_luck_ore_2', itemName: 'แร่เสริมโชคตีบวก ×2', description: 'เพิ่มโอกาสตีบวกสำเร็จ +15% สำหรับเครื่องประดับ +6 ขึ้นไป', icon: '🌟', resourceIconId: 'enhance_luck_ore', currency: 'gold', originalPrice: 2400, quantity: 2, weight: 9, minShopRank: 2, rewardKind: 'enhance_luck_ore' },
  { offerId: 'bm_enhance_protect_ore_1', itemName: 'แร่ศิลาพิทักษ์ระดับ ×1', description: 'ป้องกันระดับตีบวกลด 100% เมื่อพลาด (+7/+8/+10/+11)', icon: '🛡️', resourceIconId: 'enhance_protect_ore', currency: 'crystals', originalPrice: 25, quantity: 1, weight: 7, minShopRank: 2, rewardKind: 'enhance_protect_ore' },
  { offerId: 'bm_enhance_transfer_stone_1', itemName: 'หินสกัดพลังถ่ายโอน ×1', description: 'โอนย้ายระดับตีบวกและมนตราทั้งหมด 100% ไปยังอุปกรณ์ชนิดเดียวกัน', icon: '🔮', resourceIconId: 'enhance_transfer_stone', currency: 'crystals', originalPrice: 40, quantity: 1, weight: 6, minShopRank: 2, rewardKind: 'enhance_transfer_stone' },
  { offerId: 'bm_dust_15', itemName: 'ผงมนตรา ×15', description: 'ชุดผงมนตราราคาพิเศษ', icon: '✨', resourceIconId: 'arcane_dust', currency: 'gold', originalPrice: 2250, quantity: 15, weight: 18, minShopRank: 2, rewardKind: 'arcane_dust' },
  { offerId: 'bm_normal_egg_2', itemName: 'ไข่ธรรมดา ×2', description: 'ไข่ธรรมดาแพ็กคู่ลดราคา', icon: '🥚', resourceIconId: 'normal_eggs', currency: 'gold', originalPrice: 3000, quantity: 2, weight: 14, minShopRank: 2, rewardKind: 'normal_egg' },
  { offerId: 'bm_skill_book', itemName: 'คัมภีร์สกิลสุ่ม ×1', description: 'สุ่มรับคัมภีร์สกิล 1 เล่ม', icon: '📘', resourceIconId: 'skill_book', currency: 'gold', originalPrice: 1500, quantity: 1, weight: 12, minShopRank: 2, rewardKind: 'random_skill_book' },
  { offerId: 'bm_bp_b', itemName: 'ใบคราฟต์กำไล (B) ×1', description: 'ใบคราฟต์เครื่องประดับระดับ B', icon: '📜', resourceIconId: 'bp_bracelet_b', currency: 'gold', originalPrice: 2000, quantity: 1, weight: 10, minShopRank: 2, rewardKind: 'blueprint', rewardSubId: 'bp_bracelet_b' },
  { offerId: 'bm_bp_a', itemName: 'ใบคราฟต์แหวน (A) ×1', description: 'ใบคราฟต์เครื่องประดับระดับ A', icon: '📜', resourceIconId: 'bp_ring_a', currency: 'crystals', originalPrice: 400, quantity: 1, weight: 5, minShopRank: 2, rewardKind: 'blueprint', rewardSubId: 'bp_ring_a' },
  { offerId: 'bm_gold_egg', itemName: 'ไข่ทอง ×1', description: 'ไข่ทองลดราคาพิเศษ!', icon: '🥚', resourceIconId: 'gold_eggs', currency: 'crystals', originalPrice: 500, quantity: 1, weight: 6, minShopRank: 2, rewardKind: 'gold_egg' },
  { offerId: 'bm_omni_b_5', itemName: 'เศษบริสุทธิ์ B ×5', description: 'เศษวิญญาณบริสุทธิ์ระดับ B', icon: '💎', resourceIconId: 'omni_shard_b', currency: 'crystals', originalPrice: 20, quantity: 5, weight: 12, minShopRank: 2, rewardKind: 'omni_shard', rewardSubId: 'B' },
  { offerId: 'bm_omni_a_3', itemName: 'เศษบริสุทธิ์ A ×3', description: 'เศษวิญญาณบริสุทธิ์ระดับ A', icon: '💎', resourceIconId: 'omni_shard_a', currency: 'crystals', originalPrice: 24, quantity: 3, weight: 10, minShopRank: 2, rewardKind: 'omni_shard', rewardSubId: 'A' },
  { offerId: 'bm_omni_s_2', itemName: 'เศษบริสุทธิ์ S ×2', description: 'เศษวิญญาณบริสุทธิ์ระดับ S', icon: '💎', resourceIconId: 'omni_shard_s', currency: 'crystals', originalPrice: 36, quantity: 2, weight: 5, minShopRank: 3, rewardKind: 'omni_shard', rewardSubId: 'S' },
  // หินธาตุแบบสุ่มในตลาดมืด (3 ก้อน)
  { offerId: 'bm_stone_fire', itemName: 'หินธาตุไฟ ×3', description: 'หินธาตุไฟสำหรับปลดล็อก/อัปเลเวลสกิล', icon: '🔥', resourceIconId: 'el_stone_fire', currency: 'gold', originalPrice: 1800, quantity: 3, weight: 10, minShopRank: 2, rewardKind: 'element_stone', rewardSubId: 'fire' },
  { offerId: 'bm_stone_water', itemName: 'หินธาตุน้ำ ×3', description: 'หินธาตุน้ำสำหรับปลดล็อก/อัปเลเวลสกิล', icon: '💧', resourceIconId: 'el_stone_water', currency: 'gold', originalPrice: 1800, quantity: 3, weight: 10, minShopRank: 2, rewardKind: 'element_stone', rewardSubId: 'water' },
  { offerId: 'bm_stone_lightning', itemName: 'หินธาตุสายฟ้า ×3', description: 'หินธาตุสายฟ้าสำหรับปลดล็อก/อัปเลเวลสกิล', icon: '⚡', resourceIconId: 'el_stone_lightning', currency: 'gold', originalPrice: 1800, quantity: 3, weight: 10, minShopRank: 2, rewardKind: 'element_stone', rewardSubId: 'lightning' },
  { offerId: 'bm_stone_light', itemName: 'หินธาตุแสง ×3', description: 'หินธาตุแสงสำหรับปลดล็อก/อัปเลเวลสกิล', icon: '✨', resourceIconId: 'el_stone_light', currency: 'gold', originalPrice: 1800, quantity: 3, weight: 9, minShopRank: 2, rewardKind: 'element_stone', rewardSubId: 'light' },
  { offerId: 'bm_stone_dark', itemName: 'หินธาตุมืด ×3', description: 'หินธาตุมืดสำหรับปลดล็อก/อัปเลเวลสกิล', icon: '🌑', resourceIconId: 'el_stone_dark', currency: 'gold', originalPrice: 1800, quantity: 3, weight: 9, minShopRank: 2, rewardKind: 'element_stone', rewardSubId: 'dark' },
  // ยุทธภัณฑ์ถือต่อสู้ลดราคาในตลาดมืด (เหรียญทองล้วน)
  ...BATTLE_ITEM_LIST.map((bi) => ({
    offerId: `bm_battle_${bi.id}`,
    itemName: `${bi.name} ×2`,
    description: `${bi.triggerText} → ${bi.effectText}`,
    icon: bi.icon,
    resourceIconId: bi.resourceIconId,
    currency: 'gold' as const,
    originalPrice: bi.goldPrice * 2,
    quantity: 2,
    weight: bi.minShopRank >= 3 ? 6 : 9,
    minShopRank: Math.max(2, bi.minShopRank) as 1 | 2 | 3 | 4,
    rewardKind: 'battle_item' as const,
    rewardSubId: bi.id,
  })),
];

export interface ShopItemPriceOverride {
  price?: number;
  currency?: ShopCurrency;
  baseLimit?: number;
}

export type ShopPriceOverrideMap = Record<string, ShopItemPriceOverride>;

export const SHOP_PRICE_OVERRIDES_STORAGE_KEY = 'animalia_shop_price_overrides_v1';

let cachedShopPriceOverrides: ShopPriceOverrideMap | null = null;

function sanitizeShopPriceOverrides(raw: unknown): ShopPriceOverrideMap {
  const out: ShopPriceOverrideMap = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [id, v] of Object.entries(raw as Record<string, any>)) {
    if (!v || typeof v !== 'object') continue;
    const entry: ShopItemPriceOverride = {};
    if (Number.isFinite(Number(v.price)) && Number(v.price) >= 1) {
      entry.price = Math.round(Math.min(9999999, Number(v.price)));
    }
    if (v.currency === 'gold' || v.currency === 'crystals') {
      entry.currency = v.currency;
    }
    if (Number.isFinite(Number(v.baseLimit)) && Number(v.baseLimit) >= 1) {
      entry.baseLimit = Math.round(Math.min(999, Number(v.baseLimit)));
    }
    if (Object.keys(entry).length > 0) {
      out[id] = entry;
    }
  }
  return out;
}

export function getShopPriceOverrides(): ShopPriceOverrideMap {
  if (cachedShopPriceOverrides) return cachedShopPriceOverrides;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(SHOP_PRICE_OVERRIDES_STORAGE_KEY) : null;
    if (raw) {
      cachedShopPriceOverrides = sanitizeShopPriceOverrides(JSON.parse(raw));
      return cachedShopPriceOverrides;
    }
  } catch {
    // ignore storage errors
  }
  cachedShopPriceOverrides = {};
  return cachedShopPriceOverrides;
}

export function saveShopPriceOverrides(next: ShopPriceOverrideMap): ShopPriceOverrideMap {
  const clean = sanitizeShopPriceOverrides(next);
  cachedShopPriceOverrides = clean;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage?.setItem(SHOP_PRICE_OVERRIDES_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // ignore storage errors
  }
  return clean;
}

export function resetShopPriceOverrides(): ShopPriceOverrideMap {
  cachedShopPriceOverrides = {};
  try {
    if (typeof window !== 'undefined') {
      window.localStorage?.removeItem(SHOP_PRICE_OVERRIDES_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return cachedShopPriceOverrides;
}

function applyPriceOverride(item: ShopCatalogItem): ShopCatalogItem {
  const ov = getShopPriceOverrides()[item.id];
  if (!ov) return item;
  return {
    ...item,
    price: ov.price ?? item.price,
    currency: ov.currency ?? item.currency,
    baseLimit: ov.baseLimit ?? item.baseLimit,
  };
}

export class ShopManager {
  private static instance: ShopManager;

  public static getInstance(): ShopManager {
    if (!ShopManager.instance) {
      ShopManager.instance = new ShopManager();
    }
    return ShopManager.instance;
  }

  /** คำนวณ Shop Rank 1–4 ตามบทสูงสุดที่ผู้เล่นเคลียร์ */
  public getShopRankInfo(): ShopRankInfo {
    const ch = getHighestClearedChapter();
    if (ch >= 9) {
      return {
        rank: 4,
        title: 'ร้านค้าจอมราชันย์ (Rank 4)',
        highestClearedChapter: ch,
        goldLimitMultiplier: 2,
      };
    }
    if (ch >= 6) {
      return {
        rank: 3,
        title: 'ร้านค้าผู้พิทักษ์ขั้นสูง (Rank 3)',
        highestClearedChapter: ch,
        goldLimitMultiplier: 1.5,
        nextRankChapter: 9,
        nextRankSummary: 'ปลดล็อกเศษบริสุทธิ์ SS + ลิมิตสินค้าทอง ×2',
      };
    }
    if (ch >= 3) {
      return {
        rank: 2,
        title: 'ร้านค้านักผจญภัย (Rank 2)',
        highestClearedChapter: ch,
        goldLimitMultiplier: 1,
        nextRankChapter: 6,
        nextRankSummary: 'ปลดล็อกเศษบริสุทธิ์ S + ใบคราฟต์ S + ลิมิตสินค้าทอง ×1.5',
      };
    }
    return {
      rank: 1,
      title: 'ร้านค้าผู้เริ่มต้น (Rank 1)',
      highestClearedChapter: ch,
      goldLimitMultiplier: 1,
      nextRankChapter: 3,
      nextRankSummary: 'ปลดล็อกตลาดมืด + ใบคราฟต์ A + เศษบริสุทธิ์ A',
    };
  }

  /** ตรวจสอบและรีเซ็ตรอบรายวัน (04:00) และรายสัปดาห์ (จันทร์ 04:00) อัตโนมัติ */
  public ensureReset(now: Date = new Date()): ShopProgressData {
    const save = saveManager.getData();
    const dailyKey = getDailyResetKey(now);
    const weeklyKey = getWeeklyResetKey(now);
    const rank = this.getShopRankInfo().rank;

    if (!save.shopProgress) {
      save.shopProgress = {
        dailyKey,
        weeklyKey,
        dailyPurchased: {},
        weeklyPurchased: {},
        oneTimePurchased: {},
        blackMarketSlots: this.generateBlackMarketSlots(`${dailyKey}#0`, rank),
        blackMarketManualRefreshesToday: 0,
        blackMarketSeedCounter: 0,
        purchaseHistory: [],
      };
      saveManager.save();
      return save.shopProgress;
    }

    let dirty = false;
    const sp = save.shopProgress;
    if (!sp.dailyPurchased) { sp.dailyPurchased = {}; dirty = true; }
    if (!sp.weeklyPurchased) { sp.weeklyPurchased = {}; dirty = true; }
    if (!sp.oneTimePurchased) { sp.oneTimePurchased = {}; dirty = true; }
    if (!Array.isArray(sp.purchaseHistory)) { sp.purchaseHistory = []; dirty = true; }

    if (sp.dailyKey !== dailyKey) {
      sp.dailyKey = dailyKey;
      sp.dailyPurchased = {};
      sp.blackMarketManualRefreshesToday = 0;
      sp.blackMarketSeedCounter = 0;
      sp.blackMarketSlots = this.generateBlackMarketSlots(`${dailyKey}#0`, rank);
      dirty = true;
    }

    if (sp.weeklyKey !== weeklyKey) {
      sp.weeklyKey = weeklyKey;
      sp.weeklyPurchased = {};
      dirty = true;
    }

    if (!Array.isArray(sp.blackMarketSlots) || sp.blackMarketSlots.length === 0) {
      sp.blackMarketSlots = this.generateBlackMarketSlots(`${dailyKey}#${sp.blackMarketSeedCounter || 0}`, rank);
      dirty = true;
    }

    if (dirty) saveManager.save();
    return sp;
  }

  /** สร้างรายการหินธาตุหมุนเวียน 3 ธาตุประจำวัน (Deterministic ตาม dailyKey) */
  public getDailyElementStoneItems(now: Date = new Date()): ShopCatalogItem[] {
    const dailyKey = getDailyResetKey(now);
    const rng = createSeededRng(`daily_stones#${dailyKey}`);
    const pool = [...ALL_12_ELEMENTS];
    const picked: Array<{ id: string; name: string; icon: string }> = [];
    for (let i = 0; i < 3 && pool.length > 0; i++) {
      const idx = Math.floor(rng() * pool.length);
      picked.push(pool.splice(idx, 1)[0]);
    }
    return picked.map((el) => ({
      id: `supply_el_stone_${el.id}`,
      tab: 'supply' as const,
      name: `${el.name} ×1`,
      description: 'หินธาตุหมุนเวียนประจำวัน สำหรับปลดล็อกและอัปเลเวลสกิลธาตุ',
      icon: el.icon,
      resourceIconId: `el_stone_${el.id}`,
      currency: 'gold' as const,
      price: 600,
      quantity: 1,
      limitPeriod: 'daily' as const,
      baseLimit: 2,
      minShopRank: 1 as const,
      badge: 'หมุนเวียนวันนี้',
      rewardType: 'element_stone' as const,
      rewardSubId: el.id,
    }));
  }

  /** ดึงสินค้าทั้งหมดในแท็บ supply / premium / bundles */
  public getCatalogForTab(tab: 'supply' | 'premium' | 'bundles', now: Date = new Date()): ShopCatalogItem[] {
    const base = STATIC_SHOP_CATALOG.filter((item) => item.tab === tab);
    const list = tab === 'supply' ? [...base, ...this.getDailyElementStoneItems(now)] : base;
    return list.map(applyPriceOverride);
  }

  /** คำนวณจำนวนจำกัดสูงสุดจริงของสินค้านั้น (รวมตัวคูณ Shop Rank สำหรับสินค้าทอง) */
  public getEffectiveLimit(item: ShopCatalogItem): number {
    if (item.limitPeriod === 'storage_cap') {
      const currentCap = storageManager.getCapacity();
      return Math.max(0, Math.floor((MAX_STORAGE_CAPACITY - currentCap) / STORAGE_EXPANSION_STEP));
    }
    if (item.currency === 'gold' && item.tab === 'supply' && item.limitPeriod === 'daily') {
      const mult = this.getShopRankInfo().goldLimitMultiplier;
      return Math.round(item.baseLimit * mult);
    }
    return item.baseLimit;
  }

  /** จำนวนที่ซื้อไปแล้วในรอบปัจจุบัน */
  public getPurchasedCount(item: ShopCatalogItem, now: Date = new Date()): number {
    const sp = this.ensureReset(now);
    if (item.limitPeriod === 'storage_cap') return 0;
    if (item.limitPeriod === 'once') return sp.oneTimePurchased[item.id] ? 1 : 0;
    if (item.limitPeriod === 'weekly') return sp.weeklyPurchased[item.id] || 0;
    return sp.dailyPurchased[item.id] || 0;
  }

  /** จำนวนที่เหลือให้ซื้อได้ */
  public getRemainingCount(item: ShopCatalogItem, now: Date = new Date()): number {
    const max = this.getEffectiveLimit(item);
    const bought = this.getPurchasedCount(item, now);
    return Math.max(0, max - bought);
  }

  /** ตรวจสอบว่าต้องขึ้นหน้าต่างยืนยันก่อนซื้อหรือไม่ */
  public requiresConfirmation(currency: ShopCurrency, price: number): boolean {
    return currency === 'crystals'
      ? price >= EXPENSIVE_CONFIRM_CRYSTALS
      : price >= EXPENSIVE_CONFIRM_GOLD;
  }

  /** ดึงตัวเลือกย่อยสำหรับสินค้าที่เลือกได้ (ใบคราฟต์ / คัมภีร์สกิล) */
  public getSelectableOptions(kind: NonNullable<ShopCatalogItem['selectableKind']>): ShopSelectableOption[] {
    if (kind === 'blueprint_b' || kind === 'blueprint_a' || kind === 'blueprint_s') {
      return BLUEPRINT_OPTIONS[kind];
    }
    const allSkills: Array<{
      id: string;
      name: string;
      element: string;
      branch?: string;
      tier: string;
      description?: string;
      spCost?: number;
      targetScope?: string;
    }> = Array.isArray((skillsData as any)?.skills)
      ? (skillsData as any).skills
      : [];
    const tierSpCosts: Record<string, number> =
      ((skillsData as any)?.statusRules?.spCosts as Record<string, number> | undefined) ?? {
        S: 20,
        M: 35,
        L: 55,
      };
    return allSkills.map((sk) => {
      const tierLabel = sk.id.endsWith('_aoe')
        ? 'AOE'
        : sk.id.endsWith('_s2')
        ? 'S2'
        : sk.tier;
      const branch = sk.element === 'neutral'
        ? (sk.branch || sk.id.split('_')[0] || 'neutral')
        : sk.element;
      const spCost = sk.spCost !== undefined ? sk.spCost : (tierSpCosts[sk.tier] ?? 20);
      return {
        id: sk.id,
        label: `${sk.name} (${tierLabel})`,
        icon: '📘',
        resourceIconId: 'skill_book',
        element: sk.element,
        branch,
        tier: tierLabel,
        skillName: sk.name,
        description: sk.description || '',
        spCost,
        targetScope: sk.targetScope,
      };
    });
  }

  /** สุ่มคัมภีร์สกิล 1 เล่ม */
  private pickRandomSkillId(): { id: string; name: string } {
    const allSkills: Array<{ id: string; name: string }> = Array.isArray((skillsData as any)?.skills)
      ? (skillsData as any).skills
      : [];
    if (allSkills.length === 0) return { id: 'fire_m1', name: 'เขี้ยวเพลิง' };
    const picked = allSkills[Math.floor(Math.random() * allSkills.length)];
    return { id: picked.id, name: picked.name };
  }

  /** ซื้อสินค้าจากแท็บ supply / premium / bundles */
  public purchaseCatalogItem(
    itemId: string,
    options: { choiceId?: string; now?: Date } = {}
  ): ShopPurchaseResult {
    const now = options.now || new Date();
    const sp = this.ensureReset(now);
    const allItems = [
      ...this.getCatalogForTab('supply', now),
      ...this.getCatalogForTab('premium', now),
      ...this.getCatalogForTab('bundles', now),
    ];
    const item = allItems.find((i) => i.id === itemId);
    if (!item) {
      return { success: false, message: 'ไม่พบสินค้าที่ต้องการในร้านค้า' };
    }

    const rankInfo = this.getShopRankInfo();
    if (rankInfo.rank < item.minShopRank) {
      return {
        success: false,
        message: `ต้องปลดล็อกร้านค้า Rank ${item.minShopRank} ก่อนจึงจะซื้อสินค้านี้ได้`,
      };
    }

    const remaining = this.getRemainingCount(item, now);
    if (remaining <= 0) {
      return {
        success: false,
        message: item.limitPeriod === 'storage_cap'
          ? `ความจุคลังถึงขีดสุดแล้ว (${MAX_STORAGE_CAPACITY} ช่อง)`
          : 'สินค้านี้หมดโควต้าการซื้อในรอบนี้แล้ว',
      };
    }

    if (item.selectableKind && !options.choiceId) {
      return { success: false, message: 'กรุณาเลือกรายการสินค้าที่ต้องการก่อนยืนยัน' };
    }

    // ตรวจสอบยอดเงินและหักเงิน
    const costPayload = item.currency === 'gold' ? { gold: item.price } : { crystals: item.price };
    if (!saveManager.consumeResources(costPayload)) {
      const currencyLabel = item.currency === 'gold' ? 'เหรียญทอง' : 'คริสตัล';
      return { success: false, message: `${currencyLabel}ไม่เพียงพอ (ต้องการ ${item.price.toLocaleString()})` };
    }

    // แจกรางวัล
    let rewardSummary = item.name;
    switch (item.rewardType) {
      case 'food':
        saveManager.addFood(item.quantity);
        break;
      case 'warmth':
        saveManager.addWarmth(item.quantity);
        break;
      case 'enhance_stones':
        saveManager.addEnhanceStones(item.quantity);
        break;
      case 'arcane_dust':
        saveManager.addArcaneDust(item.quantity);
        break;
      case 'accessory_shard':
        saveManager.addAccessoryShard(item.rewardSubId || 'shard_accessory_b', item.quantity);
        break;
      case 'normal_egg':
        saveManager.addEggs('normal', item.quantity);
        break;
      case 'gold_egg':
        saveManager.addEggs('gold', item.quantity);
        break;
      case 'mythic_egg':
        saveManager.addEggs('mythic', item.quantity);
        break;
      case 'blueprint': {
        const bpId = options.choiceId || item.rewardSubId || 'bp_bracelet_b';
        saveManager.addBlueprint(bpId, item.quantity);
        const opt = Object.values(BLUEPRINT_OPTIONS).flat().find((o) => o.id === bpId);
        rewardSummary = opt ? `${opt.label} ×${item.quantity}` : `${bpId} ×${item.quantity}`;
        break;
      }
      case 'random_skill_book': {
        const picked = this.pickRandomSkillId();
        saveManager.addSkillBook(picked.id, item.quantity);
        rewardSummary = `คัมภีร์ [${picked.name}] ×${item.quantity}`;
        break;
      }
      case 'choose_skill_book': {
        const skId = options.choiceId!;
        saveManager.addSkillBook(skId, item.quantity);
        const allSkills: Array<{ id: string; name: string }> = (skillsData as any)?.skills || [];
        const sk = allSkills.find((s) => s.id === skId);
        rewardSummary = `คัมภีร์ [${sk?.name || skId}] ×${item.quantity}`;
        break;
      }
      case 'element_stone':
        saveManager.addElementStone(item.rewardSubId || 'fire', item.quantity);
        break;
      case 'omni_shard':
        saveManager.addOmniShards((item.rewardSubId || 'B') as Rarity, item.quantity);
        break;
      case 'dungeon_ticket':
        saveManager.addDungeonTickets(item.quantity);
        break;
      case 'campaign_sweep_ticket':
        saveManager.addCampaignSweepTickets(item.quantity);
        rewardSummary = `⚡ ตั๋วล้างด่าน +${item.quantity}`;
        break;
      case 'tower_key':
        saveManager.addTowerKeys(item.quantity);
        rewardSummary = `🔑 กุญแจหอคอย +${item.quantity}`;
        break;
      case 'expedition_compass':
        saveManager.addExpeditionCompasses(item.quantity);
        break;
      case 'research_magnifier':
        saveManager.addResearchMagnifiers(item.quantity);
        break;
      case 'idle_hourglass':
        saveManager.addIdleHourglasses(item.quantity);
        rewardSummary = `⏳ นาฬิกาทรายค้างคืน +${item.quantity}`;
        break;
      case 'idle_lantern':
        saveManager.addIdleLanterns(item.quantity);
        rewardSummary = `🏮 ตะเกียงเก็บเกี่ยวอุดมสมบูรณ์ +${item.quantity}`;
        break;
      case 'idle_instant_ticket':
        saveManager.addIdleInstantTickets(item.quantity);
        rewardSummary = `⚡ ตั๋วเก็บเกี่ยวทันที +${item.quantity}`;
        break;
      case 'battle_item':
        if (item.rewardSubId) {
          saveManager.addBattleItem(item.rewardSubId as BattleItemId, item.quantity);
        }
        break;
      case 'research_item':
        if (item.rewardSubId) {
          saveManager.addResearchItem(item.rewardSubId as ResearchItemId, item.quantity);
        }
        break;
      case 'wand_core':
        saveManager.addWandCores(item.quantity);
        break;
      case 'conductor_crystal':
        saveManager.addConductorCrystals(item.quantity);
        break;
      case 'enhance_luck_ore':
        saveManager.addEnhanceLuckOres(item.quantity);
        break;
      case 'enhance_protect_ore':
        saveManager.addEnhanceProtectOres(item.quantity);
        break;
      case 'enhance_transfer_stone':
        saveManager.addEnhanceTransferStones(item.quantity);
        break;
      case 'storage_expand': {
        const save = saveManager.getData();
        const cur = storageManager.getCapacity(save);
        save.inventory.maxAccessorySlots = Math.min(MAX_STORAGE_CAPACITY, cur + STORAGE_EXPANSION_STEP);
        rewardSummary = `ขยายคลังเป็น ${save.inventory.maxAccessorySlots} ช่อง`;
        break;
      }
      case 'bundle_starter':
        saveManager.addEggs('gold', 1);
        saveManager.addEnhanceStones(10);
        saveManager.addArcaneDust(10);
        saveManager.addFood(2000);
        rewardSummary = 'ไข่ทอง ×1, หินเสริม ×10, ผงมนตรา ×10, เสบียง 2,000';
        break;
      case 'bundle_enhancer':
        saveManager.addEnhanceStones(30);
        saveManager.addArcaneDust(30);
        rewardSummary = 'หินเสริมพลัง ×30, ผงมนตรา ×30';
        break;
      case 'bundle_breeder':
        saveManager.addFood(3000);
        saveManager.addWarmth(30);
        saveManager.addEggs('normal', 3);
        rewardSummary = 'เสบียง 3,000, พลังอบอุ่น ×30, ไข่ธรรมดา ×3';
        break;
    }

    // บันทึกโควต้าการซื้อ
    if (item.limitPeriod === 'once') {
      sp.oneTimePurchased[item.id] = true;
    } else if (item.limitPeriod === 'weekly') {
      sp.weeklyPurchased[item.id] = (sp.weeklyPurchased[item.id] || 0) + 1;
    } else if (item.limitPeriod === 'daily') {
      sp.dailyPurchased[item.id] = (sp.dailyPurchased[item.id] || 0) + 1;
    }

    this.pushPurchaseHistory(sp, {
      timestamp: now.getTime(),
      tab: item.tab,
      itemName: rewardSummary,
      quantity: item.quantity,
      currency: item.currency,
      cost: item.price,
    });
    saveManager.save();

    return {
      success: true,
      message: `ซื้อสำเร็จ! ได้รับ ${rewardSummary}`,
      rewardSummary,
    };
  }

  /** สร้างสินค้าตลาดมืด 6 ช่อง (ลดราคา 20–40%, ไม่สุ่มเศษ SS และใบคราฟต์ S) */
  private generateBlackMarketSlots(seedStr: string, rank: 1 | 2 | 3 | 4): ShopBlackMarketSlot[] {
    const rng = createSeededRng(`bm#${seedStr}`);
    const eligible = BLACK_MARKET_POOL.filter((t) => t.minShopRank <= Math.max(2, rank));
    const remaining = [...eligible];
    const discounts = [20, 25, 30, 35, 40];
    const slots: ShopBlackMarketSlot[] = [];

    for (let slotIndex = 0; slotIndex < 6 && remaining.length > 0; slotIndex++) {
      const totalWeight = remaining.reduce((sum, t) => sum + t.weight, 0);
      let roll = rng() * totalWeight;
      let pickedIdx = 0;
      for (let i = 0; i < remaining.length; i++) {
        roll -= remaining[i].weight;
        if (roll <= 0) {
          pickedIdx = i;
          break;
        }
      }
      const tpl = remaining.splice(pickedIdx, 1)[0];
      const discountPct = discounts[Math.floor(rng() * discounts.length)];
      const discountedPrice = Math.max(1, Math.round((tpl.originalPrice * (100 - discountPct)) / 100));

      slots.push({
        slotIndex,
        offerId: tpl.offerId,
        itemName: tpl.itemName,
        description: tpl.description,
        icon: tpl.icon,
        resourceIconId: tpl.resourceIconId,
        currency: tpl.currency,
        originalPrice: tpl.originalPrice,
        price: discountedPrice,
        discountPct,
        quantity: tpl.quantity,
        sold: false,
        rewardKind: tpl.rewardKind,
        rewardSubId: tpl.rewardSubId,
      });
    }
    return slots;
  }

  /** ดึงสินค้าตลาดมืด 6 ช่องปัจจุบัน + ข้อมูลการรีเฟรช */
  public getBlackMarketState(now: Date = new Date()): {
    isUnlocked: boolean;
    slots: ShopBlackMarketSlot[];
    manualRefreshesUsed: number;
    maxManualRefreshes: number;
    nextRefreshCost: number | null;
  } {
    const rank = this.getShopRankInfo().rank;
    const sp = this.ensureReset(now);
    const used = sp.blackMarketManualRefreshesToday || 0;
    const nextRefreshCost =
      used < BLACK_MARKET_MAX_MANUAL_REFRESHES ? BLACK_MARKET_REFRESH_COSTS[used] : null;
    return {
      isUnlocked: rank >= 2,
      slots: sp.blackMarketSlots,
      manualRefreshesUsed: used,
      maxManualRefreshes: BLACK_MARKET_MAX_MANUAL_REFRESHES,
      nextRefreshCost,
    };
  }

  /** รีเฟรชตลาดมืดด้วยคริสตัล (10 -> 20 -> 40 -> 80, สูงสุด 4 ครั้ง/วัน) */
  public refreshBlackMarket(now: Date = new Date()): ShopPurchaseResult {
    const rank = this.getShopRankInfo().rank;
    if (rank < 2) {
      return { success: false, message: 'ต้องเคลียร์บท 3 (Shop Rank 2) เพื่อปลดล็อกตลาดมืด' };
    }
    const sp = this.ensureReset(now);
    const used = sp.blackMarketManualRefreshesToday || 0;
    if (used >= BLACK_MARKET_MAX_MANUAL_REFRESHES) {
      return { success: false, message: 'รีเฟรชตลาดมืดครบโควต้าสูงสุด 4 ครั้งต่อวันแล้ว' };
    }
    const cost = BLACK_MARKET_REFRESH_COSTS[used];
    if (!saveManager.consumeResources({ crystals: cost })) {
      return { success: false, message: `คริสตัลไม่เพียงพอ (ต้องการ ${cost} 💎)` };
    }

    sp.blackMarketManualRefreshesToday = used + 1;
    sp.blackMarketSeedCounter = (sp.blackMarketSeedCounter || 0) + 1;
    sp.blackMarketSlots = this.generateBlackMarketSlots(
      `${sp.dailyKey}#${sp.blackMarketSeedCounter}`,
      rank
    );
    saveManager.save();
    return { success: true, message: `รีเฟรชตลาดมืดสำเร็จ! (-${cost} 💎)` };
  }

  /** ซื้อสินค้าจากตลาดมืดตามหมายเลขช่อง (0–5) */
  public purchaseBlackMarketSlot(slotIndex: number, now: Date = new Date()): ShopPurchaseResult {
    const rank = this.getShopRankInfo().rank;
    if (rank < 2) {
      return { success: false, message: 'ต้องเคลียร์บท 3 (Shop Rank 2) เพื่อปลดล็อกตลาดมืด' };
    }
    const sp = this.ensureReset(now);
    const slot = sp.blackMarketSlots.find((s) => s.slotIndex === slotIndex);
    if (!slot) return { success: false, message: 'ไม่พบสินค้าตลาดมืดช่องนี้' };
    if (slot.sold) return { success: false, message: 'สินค้าช่องนี้ถูกซื้อไปแล้ว' };

    const costPayload = slot.currency === 'gold' ? { gold: slot.price } : { crystals: slot.price };
    if (!saveManager.consumeResources(costPayload)) {
      const label = slot.currency === 'gold' ? 'เหรียญทอง' : 'คริสตัล';
      return { success: false, message: `${label}ไม่เพียงพอ (ต้องการ ${slot.price.toLocaleString()})` };
    }

    let rewardSummary = slot.itemName;
    switch (slot.rewardKind) {
      case 'food':
        saveManager.addFood(slot.quantity);
        break;
      case 'warmth':
        saveManager.addWarmth(slot.quantity);
        break;
      case 'enhance_stones':
        saveManager.addEnhanceStones(slot.quantity);
        break;
      case 'arcane_dust':
        saveManager.addArcaneDust(slot.quantity);
        break;
      case 'normal_egg':
        saveManager.addEggs('normal', slot.quantity);
        break;
      case 'gold_egg':
        saveManager.addEggs('gold', slot.quantity);
        break;
      case 'element_stone':
        saveManager.addElementStone(slot.rewardSubId || 'fire', slot.quantity);
        break;
      case 'blueprint':
        saveManager.addBlueprint(slot.rewardSubId || 'bp_bracelet_b', slot.quantity);
        break;
      case 'omni_shard':
        saveManager.addOmniShards((slot.rewardSubId || 'B') as Rarity, slot.quantity);
        break;
      case 'random_skill_book': {
        const picked = this.pickRandomSkillId();
        saveManager.addSkillBook(picked.id, slot.quantity);
        rewardSummary = `คัมภีร์ [${picked.name}] ×${slot.quantity}`;
        break;
      }
      case 'expedition_compass':
        saveManager.addExpeditionCompasses(slot.quantity);
        break;
      case 'research_magnifier':
        saveManager.addResearchMagnifiers(slot.quantity);
        break;
      case 'battle_item':
        if (slot.rewardSubId) {
          saveManager.addBattleItem(slot.rewardSubId as BattleItemId, slot.quantity);
        }
        break;
      case 'research_item':
        if (slot.rewardSubId) {
          saveManager.addResearchItem(slot.rewardSubId as ResearchItemId, slot.quantity);
        }
        break;
      case 'wand_core':
        saveManager.addWandCores(slot.quantity);
        break;
      case 'conductor_crystal':
        saveManager.addConductorCrystals(slot.quantity);
        break;
      case 'enhance_luck_ore':
        saveManager.addEnhanceLuckOres(slot.quantity);
        break;
      case 'enhance_protect_ore':
        saveManager.addEnhanceProtectOres(slot.quantity);
        break;
      case 'enhance_transfer_stone':
        saveManager.addEnhanceTransferStones(slot.quantity);
        break;
    }

    slot.sold = true;
    this.pushPurchaseHistory(sp, {
      timestamp: now.getTime(),
      tab: 'black_market',
      itemName: `${rewardSummary} (-${slot.discountPct}%)`,
      quantity: slot.quantity,
      currency: slot.currency,
      cost: slot.price,
    });
    saveManager.save();

    return {
      success: true,
      message: `ซื้อสินค้าตลาดมืดสำเร็จ! ได้รับ ${rewardSummary}`,
      rewardSummary,
    };
  }

  private pushPurchaseHistory(sp: ShopProgressData, rec: ShopPurchaseRecord): void {
    sp.purchaseHistory = [rec, ...(sp.purchaseHistory || [])].slice(0, 20);
  }

  /** ดึงประวัติการซื้อล่าสุด 20 รายการ */
  public getPurchaseHistory(now: Date = new Date()): ShopPurchaseRecord[] {
    return this.ensureReset(now).purchaseHistory || [];
  }

  /** แนะนำสินค้าตามทรัพยากรที่ผู้เล่นขาดอยู่ตอนนี้ */
  public getSmartRecommendation(now: Date = new Date()): ShopRecommendation | null {
    const save = saveManager.getData();
    const inv = save.inventory;
    const starterItem = STATIC_SHOP_CATALOG.find((i) => i.id === 'bundle_starter');
    if (starterItem && this.getRemainingCount(starterItem, now) > 0 && inv.crystals >= starterItem.price) {
      return {
        itemId: 'bundle_starter',
        tab: 'bundles',
        reason: 'ชุดผู้เริ่มต้นสุดคุ้มยังมีสิทธิ์ซื้อได้ 1 ครั้ง (ไข่ทอง + หินเสริม + เสบียง)',
        icon: '🎁',
      };
    }
    const enhancerBundle = STATIC_SHOP_CATALOG.find((i) => i.id === 'bundle_enhancer');
    if ((inv.enhanceStones || 0) < 15 && enhancerBundle && this.getRemainingCount(enhancerBundle, now) > 0) {
      return {
        itemId: 'bundle_enhancer',
        tab: 'bundles',
        reason: `หินเสริมพลังเหลือ ${inv.enhanceStones || 0} ก้อน — แนะนำชุดนักเสริมพลัง (ประหยัด 54%)`,
        icon: '⚒️',
      };
    }
    const breederBundle = STATIC_SHOP_CATALOG.find((i) => i.id === 'bundle_breeder');
    if ((inv.food || 0) < 1000 && breederBundle && this.getRemainingCount(breederBundle, now) > 0) {
      return {
        itemId: 'bundle_breeder',
        tab: 'bundles',
        reason: `เสบียงเหลือ ${(inv.food || 0).toLocaleString()} — แนะนำชุดนักเลี้ยงสัตว์ (ประหยัด 65%)`,
        icon: '🍖',
      };
    }
    const bm = this.getBlackMarketState(now);
    const unsoldBm = bm.isUnlocked ? bm.slots.filter((s) => !s.sold) : [];
    if (unsoldBm.length > 0) {
      const best = [...unsoldBm].sort((a, b) => b.discountPct - a.discountPct)[0];
      return {
        itemId: `bm_slot_${best.slotIndex}`,
        tab: 'black_market',
        reason: `ตลาดมืดวันนี้มี ${best.itemName} ลดราคาพิเศษ ${best.discountPct}%!`,
        icon: '🎲',
      };
    }
    return null;
  }

  /** สรุปจุดแดงแจ้งเตือนสำหรับเมนู Sidebar */
  public getNotificationSummary(now: Date = new Date()): ShopNotificationSummary {
    const bm = this.getBlackMarketState(now);
    const unsoldBigDiscount = bm.isUnlocked
      ? bm.slots.filter((s) => !s.sold && s.discountPct >= 30).length
      : 0;
    const starterItem = STATIC_SHOP_CATALOG.find((i) => i.id === 'bundle_starter')!;
    const hasStarter =
      this.getRemainingCount(starterItem, now) > 0 &&
      saveManager.getData().inventory.crystals >= starterItem.price;

    if (unsoldBigDiscount > 0) {
      return {
        hasAlert: true,
        alertCount: unsoldBigDiscount,
        reason: `ตลาดมืดมีสินค้าลด 30–40% จำนวน ${unsoldBigDiscount} รายการ!`,
      };
    }
    if (hasStarter) {
      return {
        hasAlert: true,
        alertCount: 1,
        reason: 'มีชุดผู้เริ่มต้นสุดคุ้มพร้อมซื้อได้!',
      };
    }
    return { hasAlert: false, alertCount: 0, reason: 'ร้านค้าเสบียง พรีเมียม ตลาดมืด และชุดคุ้มค่า' };
  }

  /** คำนวณเวลานับถอยหลังถึงรอบรีเซ็ตรายวัน (04:00) และรายสัปดาห์ (จันทร์ 04:00) */
  public getResetCountdowns(now: Date = new Date()): { dailyText: string; weeklyText: string } {
    const nextDaily = new Date(now);
    nextDaily.setHours(4, 0, 0, 0);
    if (nextDaily.getTime() <= now.getTime()) {
      nextDaily.setDate(nextDaily.getDate() + 1);
    }
    const dailyMs = Math.max(0, nextDaily.getTime() - now.getTime());
    const dHrs = Math.floor(dailyMs / 3600000);
    const dMins = Math.floor((dailyMs % 3600000) / 60000);

    const nextWeekly = new Date(nextDaily);
    const daysUntilMon = (8 - nextWeekly.getDay()) % 7;
    nextWeekly.setDate(nextWeekly.getDate() + (daysUntilMon === 0 && nextWeekly.getTime() <= now.getTime() ? 7 : daysUntilMon));
    const weeklyMs = Math.max(0, nextWeekly.getTime() - now.getTime());
    const wDays = Math.floor(weeklyMs / 86400000);
    const wHrs = Math.floor((weeklyMs % 86400000) / 3600000);

    return {
      dailyText: `${dHrs} ชม. ${dMins} นาที`,
      weeklyText: `${wDays} วัน ${wHrs} ชม.`,
    };
  }
}

export const shopManager = ShopManager.getInstance();

