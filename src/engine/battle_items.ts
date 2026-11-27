/**
 * Battle Held Consumable Items (ระบบถือไอเท็มต่อสู้ / กระเป๋ายุทธภัณฑ์)
 *
 * กติกาหลัก:
 * - สัตว์เลี้ยงถือติดตัวได้ตัวละ 1 ชิ้น • ทำงานอัตโนมัติตามเงื่อนไข 1 ครั้ง/ไฟต์ (Free Reaction ไม่เสียเทิร์น)
 * - หักออกจากคลังเฉพาะเมื่อถูกกระตุ้นใช้งานจริงในสนามรบเท่านั้น (ไม่ใช้ = ไม่เสียฟรี)
 * - ซื้อด้วยเหรียญทองล้วนในร้านเสบียง (+ สุ่มลดราคาในตลาดมืด) พร้อมโควตารายวันตาม Shop Rank
 * - บัฟจากไอเท็มใช้สถานะเฉพาะ (item_buff_*) ซ้อนกับบัฟสกิลได้และแสดงสีพื้นหลังแยกต่างหากจากบัฟพันธมิตรสีเขียว
 */

import { renderResourceIconHtml } from './storage_manager';

export type BattleItemId =
  | 'spirit_dew'
  | 'herb_potion'
  | 'fury_candy'
  | 'ironbark_candy'
  | 'zephyr_candy'
  | 'purity_leaf'
  | 'golden_elixir'
  | 'vitality_seed';

export type BattleItemCategory = 'recovery' | 'candy' | 'remedy';

export interface BattleItemDefinition {
  id: BattleItemId;
  name: string;
  nameEn: string;
  icon: string;
  resourceIconId: string;
  category: BattleItemCategory;
  categoryLabel: string;
  triggerText: string;
  effectText: string;
  description: string;
  goldPrice: number;
  dailyBaseLimit: number;
  minShopRank: 1 | 2 | 3 | 4;
  badge?: string;
}

export const BATTLE_ITEM_IDS: readonly BattleItemId[] = [
  'spirit_dew',
  'herb_potion',
  'fury_candy',
  'ironbark_candy',
  'zephyr_candy',
  'purity_leaf',
  'golden_elixir',
  'vitality_seed',
] as const;

export const BATTLE_ITEMS: Record<BattleItemId, BattleItemDefinition> = {
  spirit_dew: {
    id: 'spirit_dew',
    name: 'น้ำค้างมานาบริสุทธิ์',
    nameEn: 'Spirit Dew',
    icon: '💧',
    resourceIconId: 'battle_spirit_dew',
    category: 'recovery',
    categoryLabel: 'ฟื้นฟูฉุกเฉิน',
    triggerText: 'เมื่อ SP ต่ำกว่า 30%',
    effectText: 'ฟื้นฟู +35 SP ทันที',
    description: 'ทำงานอัตโนมัติ 1 ครั้ง/ไฟต์ เมื่อ SP < 30% ฟื้นฟู +35 SP ทันที (ไม่เสียเทิร์น)',
    goldPrice: 240,
    dailyBaseLimit: 5,
    minShopRank: 1,
  },
  herb_potion: {
    id: 'herb_potion',
    name: 'โอสถสมุนไพรป่า',
    nameEn: 'Herb Potion',
    icon: '🧪',
    resourceIconId: 'battle_herb_potion',
    category: 'recovery',
    categoryLabel: 'ฟื้นฟูฉุกเฉิน',
    triggerText: 'เมื่อ HP ต่ำกว่า 40%',
    effectText: 'ฟื้นฟู +25% Max HP ทันที',
    description: 'ทำงานอัตโนมัติ 1 ครั้ง/ไฟต์ เมื่อ HP < 40% ฟื้นฟู +25% Max HP ทันที (ไม่เสียเทิร์น)',
    goldPrice: 260,
    dailyBaseLimit: 5,
    minShopRank: 1,
  },
  fury_candy: {
    id: 'fury_candy',
    name: 'ลูกอมเพลิงพยัคฆ์',
    nameEn: 'Fury Candy',
    icon: '🍬',
    resourceIconId: 'battle_fury_candy',
    category: 'candy',
    categoryLabel: 'ลูกอมเปิดจังหวะ',
    triggerText: 'เริ่มเทิร์นแรก',
    effectText: 'ATK +15%, CRI +8% (3 เทิร์น)',
    description: 'ทำงานอัตโนมัติเมื่อเริ่มต่อสู้ มอบบัฟไอเท็ม ATK +15% และ CRI +8% นาน 3 เทิร์น',
    goldPrice: 340,
    dailyBaseLimit: 4,
    minShopRank: 1,
  },
  ironbark_candy: {
    id: 'ironbark_candy',
    name: 'ลูกอมศิลาพิทักษ์',
    nameEn: 'Ironbark Candy',
    icon: '🛡️',
    resourceIconId: 'battle_ironbark_candy',
    category: 'candy',
    categoryLabel: 'ลูกอมเปิดจังหวะ',
    triggerText: 'เริ่มเทิร์นแรก',
    effectText: 'DEF +18%, Block +10% (3 เทิร์น)',
    description: 'ทำงานอัตโนมัติเมื่อเริ่มต่อสู้ มอบบัฟไอเท็ม DEF +18% และ Block +10% นาน 3 เทิร์น',
    goldPrice: 340,
    dailyBaseLimit: 4,
    minShopRank: 1,
  },
  zephyr_candy: {
    id: 'zephyr_candy',
    name: 'ลูกอมสายลมกรด',
    nameEn: 'Zephyr Candy',
    icon: '🌪️',
    resourceIconId: 'battle_zephyr_candy',
    category: 'candy',
    categoryLabel: 'ลูกอมเปิดจังหวะ',
    triggerText: 'เริ่มเทิร์นแรก',
    effectText: 'SPD +15% (3 เทิร์น) + เกจเริ่มต้น +20',
    description: 'ทำงานอัตโนมัติเมื่อเริ่มต่อสู้ มอบบัฟไอเท็ม SPD +15% (3 เทิร์น) และเพิ่มเกจท่าไม้ตาย +20',
    goldPrice: 500,
    dailyBaseLimit: 3,
    minShopRank: 2,
    badge: 'Rank 2+',
  },
  purity_leaf: {
    id: 'purity_leaf',
    name: 'ใบไม้ชำระมลทิน',
    nameEn: 'Purity Leaf',
    icon: '🌿',
    resourceIconId: 'battle_purity_leaf',
    category: 'remedy',
    categoryLabel: 'เครื่องรางแก้ทาง',
    triggerText: 'เมื่อติด CC หรือดีบัฟ ≥ 2 ชนิด',
    effectText: 'ล้างดีบัฟทั้งหมด + ต้านสถานะ 1 เทิร์น',
    description: 'ทำงานอัตโนมัติ 1 ครั้ง/ไฟต์ เมื่อติดสตัน/แช่แข็ง/หลับ/ใบ้/หิน หรือดีบัฟ ≥ 2 ชนิด ล้างออกทั้งหมดทันที',
    goldPrice: 540,
    dailyBaseLimit: 3,
    minShopRank: 2,
    badge: 'แก้ทางบอส',
  },
  golden_elixir: {
    id: 'golden_elixir',
    name: 'โอสถน้ำทิพย์ทองคำ',
    nameEn: 'Golden Elixir',
    icon: '✨',
    resourceIconId: 'battle_golden_elixir',
    category: 'recovery',
    categoryLabel: 'ฟื้นฟูฉุกเฉิน',
    triggerText: 'เมื่อ HP ต่ำกว่า 35%',
    effectText: 'ฟื้นฟู +40% Max HP + โล่ 10% (1 เทิร์น)',
    description: 'ทำงานอัตโนมัติ 1 ครั้ง/ไฟต์ เมื่อ HP < 35% ฟื้นฟู +40% Max HP พร้อมกางโล่ 10% นาน 1 เทิร์น',
    goldPrice: 780,
    dailyBaseLimit: 3,
    minShopRank: 3,
    badge: 'Rank 3+',
  },
  vitality_seed: {
    id: 'vitality_seed',
    name: 'เมล็ดพันธุ์คืนชีพ',
    nameEn: 'Vitality Seed',
    icon: '🌱',
    resourceIconId: 'battle_vitality_seed',
    category: 'remedy',
    categoryLabel: 'เครื่องรางแก้ทาง',
    triggerText: 'เมื่อรับดาเมจถึงตาย (HP = 0)',
    effectText: 'ฝืนรอดตายด้วย 15% Max HP',
    description: 'ทำงานอัตโนมัติ 1 ครั้ง/ไฟต์ เมื่อรับความเสียหายถึงตาย จะฝืนยืนหยัดรอดชีวิตด้วย 15% Max HP ทันที',
    goldPrice: 1080,
    dailyBaseLimit: 2,
    minShopRank: 3,
    badge: 'หายาก',
  },
};

export const BATTLE_ITEM_LIST: readonly BattleItemDefinition[] = BATTLE_ITEM_IDS.map(id => BATTLE_ITEMS[id]);

export function isValidBattleItemId(id: unknown): id is BattleItemId {
  return typeof id === 'string' && id in BATTLE_ITEMS;
}

export function getBattleItemDef(id?: BattleItemId | null): BattleItemDefinition | null {
  if (!id || !BATTLE_ITEMS[id]) return null;
  return BATTLE_ITEMS[id];
}

export function renderBattleItemIconHtml(id: BattleItemId, extraClass = ''): string {
  const def = BATTLE_ITEMS[id];
  if (!def) return '🎒';
  return renderResourceIconHtml(def.resourceIconId, def.icon, extraClass);
}

