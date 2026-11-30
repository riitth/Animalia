/**
 * Crafting Blueprints, Shards & Recipe Engine (เฟส 2: ระบบคราฟท์เครื่องประดับ)
 * 
 * รองรับ:
 * 1. ใบคราฟท์เครื่องประดับ (Accessory Blueprints) แยกตาม 3 สล็อต (bracelet, necklace, ring) และ 4 เกรด (B, A, S, SS)
 * 2. เศษวัตถุดิบเครื่องประดับ (Accessory Shards) 3 ระดับ: ศิลาธรรมดา (B), ผลึกวิเศษ (A), แกนพลังงานเทวะ (S)
 * 3. สูตรการคราฟท์ (Crafting Recipes) 12 สูตรหลัก (B, A, S, SS) พร้อมค่าใช้จ่าย Gold และ Shards
 * 4. ระบบใช้เพชร (Crystals) เสริมโชค มีโอกาสเลื่อนขั้นเกรดไอเทมที่ได้รับ (B -> A, A -> S)
 * 5. กลไกคืนใบคราฟท์ (Blueprint Refund Policy): มีโอกาสได้รับใบคราฟท์คืนเมื่อคราฟท์ และมีโอกาสได้รับคืนเมื่อย่อยสลาย
 */

import {
  type AccessoryItem,
  type AccessoryRarity,
  type AccessoryType,
  ACCESSORY_TEMPLATES,
  createAccessoryInstance,
} from './equipment_manager';
import type { PlayerSaveData } from './save_manager';

// ============================================================================
// 1. โมเดลข้อมูลใบคราฟท์ (Accessory Blueprints)
// ============================================================================

export interface AccessoryBlueprintDefinition {
  id: string;
  name: string;
  slotType: AccessoryType;
  tier: AccessoryRarity;
  icon: string;
  description: string;
}

export const ACCESSORY_BLUEPRINTS: Record<string, AccessoryBlueprintDefinition> = {
  // --- Tier B Blueprints ---
  bp_bracelet_b: {
    id: 'bp_bracelet_b',
    name: 'ใบแปลนกำไลพงไพรโบราณ (Rank B)',
    slotType: 'bracelet',
    tier: 'B',
    icon: '📜',
    description: 'แบบร่างโบราณสำหรับขึ้นรูปกำไลและปลอกแขนหนังสัตว์หรือศิลาธรรมชาติระดับ B',
  },
  bp_necklace_b: {
    id: 'bp_necklace_b',
    name: 'ใบแปลนสร้อยพงไพรโบราณ (Rank B)',
    slotType: 'necklace',
    tier: 'B',
    icon: '📜',
    description: 'แบบร่างโบราณสำหรับร้อยเรียงสร้อยคอหินหรือลูกปัดศิลาคุ้มภัยระดับ B',
  },
  bp_ring_b: {
    id: 'bp_ring_b',
    name: 'ใบแปลนแหวนพงไพรโบราณ (Rank B)',
    slotType: 'ring',
    tier: 'B',
    icon: '📜',
    description: 'แบบร่างโบราณสำหรับหล่อแหวนโลหะแร่ธรรมชาติระดับ B',
  },

  // --- Tier A Blueprints ---
  bp_bracelet_a: {
    id: 'bp_bracelet_a',
    name: 'ใบแปลนปลอกแขนอารักษ์ (Rank A)',
    slotType: 'bracelet',
    tier: 'A',
    icon: '📜',
    description: 'แบบร่างวิชาช่างหลวงสำหรับถักทอปลอกแขนขนนกและพฤกษาพิทักษ์ระดับ A',
  },
  bp_necklace_a: {
    id: 'bp_necklace_a',
    name: 'ใบแปลนสร้อยคออารักษ์ (Rank A)',
    slotType: 'necklace',
    tier: 'A',
    icon: '📜',
    description: 'แบบร่างวิชาช่างหลวงสำหรับเจียระไนมรกตและสายลมกู่ร้องระดับ A',
  },
  bp_ring_a: {
    id: 'bp_ring_a',
    name: 'ใบแปลนแหวนมนตราอารักษ์ (Rank A)',
    slotType: 'ring',
    tier: 'A',
    icon: '📜',
    description: 'แบบร่างวิชาช่างหลวงสำหรับสลักอักขระพายุและอัสนีคะนองระดับ A',
  },

  // --- Tier S Blueprints ---
  bp_bracelet_s: {
    id: 'bp_bracelet_s',
    name: 'ใบแปลนกำไลเกียรติยศเทวะ (Rank S)',
    slotType: 'bracelet',
    tier: 'S',
    icon: '📜',
    description: 'แบบร่างศักดิ์สิทธิ์สำหรับหลอมกำไลกรงเล็บพยัคฆ์และปลอกแขนเกล็ดคลื่นสมุทรระดับ S',
  },
  bp_necklace_s: {
    id: 'bp_necklace_s',
    name: 'ใบแปลนสร้อยจี้เกียรติยศเทวะ (Rank S)',
    slotType: 'necklace',
    tier: 'S',
    icon: '📜',
    description: 'แบบร่างศักดิ์สิทธิ์สำหรับสลักสร้อยเขี้ยวพยัคฆ์และผลึกวารีอเวจีระดับ S',
  },
  bp_ring_s: {
    id: 'bp_ring_s',
    name: 'ใบแปลนแหวนเกียรติยศเทวะ (Rank S)',
    slotType: 'ring',
    tier: 'S',
    icon: '📜',
    description: 'แบบร่างศักดิ์สิทธิ์สำหรับตีแหวนตาเสือทองคำและไข่มุกดำมหาพายุระดับ S',
  },

  // --- Tier SS Blueprints (Mythical) ---
  bp_bracelet_ss: {
    id: 'bp_bracelet_ss',
    name: 'ใบแปลนปลอกแขนตำนานบรรพกาล (Rank SS)',
    slotType: 'bracelet',
    tier: 'SS',
    icon: '📜',
    description: 'แบบร่างระดับมายาสำหรับหลอมปลอกแขนเกล็ดมังกรทองและกำไลศิลาโลกันตร์เบฮีมอธระดับ SS',
  },
  bp_necklace_ss: {
    id: 'bp_necklace_ss',
    name: 'ใบแปลนสร้อยหัวใจตำนานบรรพกาล (Rank SS)',
    slotType: 'necklace',
    tier: 'SS',
    icon: '📜',
    description: 'แบบร่างระดับมายาสำหรับร้อยสร้อยมุกดวงตามังกรสวรรค์และหัวใจแผ่นดินเบฮีมอธระดับ SS',
  },
  bp_ring_ss: {
    id: 'bp_ring_ss',
    name: 'ใบแปลนแหวนจักรพรรดิตำนานบรรพกาล (Rank SS)',
    slotType: 'ring',
    tier: 'SS',
    icon: '📜',
    description: 'แบบร่างระดับมายาสำหรับตีแหวนกรงเล็บสุริยัน เพลิงอมตะ และปราการศิลาดึกดำบรรพ์ระดับ SS',
  },
};

// ============================================================================
// 2. โมเดลข้อมูลเศษวัตถุดิบ (Accessory Shards)
// ============================================================================

export interface AccessoryShardDefinition {
  id: string;
  name: string;
  tier: AccessoryRarity;
  icon: string;
  description: string;
}

export const ACCESSORY_SHARDS: Record<string, AccessoryShardDefinition> = {
  shard_accessory_b: {
    id: 'shard_accessory_b',
    name: 'เศษศิลาเครื่องประดับ (Common Relic Shard)',
    tier: 'B',
    icon: '🪨',
    description: 'เศษศิลาแร่ธรรมชาติที่หลุดร่อน ใช้เป็นวัตถุดิบหลักในการสร้างเครื่องประดับระดับ B',
  },
  shard_accessory_a: {
    id: 'shard_accessory_a',
    name: 'เศษผลึกเครื่องประดับวิเศษ (Magic Relic Shard)',
    tier: 'A',
    icon: '🔮',
    description: 'ชิ้นส่วนผลึกแก้วเวทมนตร์เปล่งประกายสีเขียว-ฟ้า ใช้หลอมเครื่องประดับระดับ A',
  },
  shard_accessory_s: {
    id: 'shard_accessory_s',
    name: 'เศษแกนพลังงานเทวะ (Divine Relic Shard)',
    tier: 'S',
    icon: '💎',
    description: 'ชิ้นส่วนแกนพลังงานโบราณที่อัดแน่นด้วยไอพลังเทวะ ใช้หลอมเครื่องประดับระดับ S',
  },
};

// ============================================================================
// 3. โมเดลข้อมูลสูตรการคราฟท์ (Crafting Recipes)
// ============================================================================

export interface CraftingRecipe {
  recipeId: string;
  name: string;
  slotType: AccessoryType;
  baseRarity: AccessoryRarity;
  blueprintId: string;
  blueprintCount: number;
  shardId: string;
  shardCount: number;
  goldCost: number;
  gemUpgradeCost: number;        // ค่าใช้จ่ายเพชร (Crystals) หากผู้เล่นเลือกเสริมโชค
  gemUpgradeChance: number;      // โอกาสเลื่อนเกรดสำเร็จเมื่อใช้เพชร (0.0 - 1.0)
  blueprintRefundChance: number; // โอกาสได้รับใบคราฟท์คืนกลับมา (0.0 - 1.0)
  possibleOutcomeDefs: string[]; // รายการ defId ของแม่แบบเครื่องประดับที่เป็นไปได้
  upgradedOutcomeDefs?: string[]; // รายการ defId เมื่อเลื่อนเกรดสำเร็จด้วยเพชร
}

export const CRAFTING_RECIPES: Record<string, CraftingRecipe> = {
  // --- Tier B Recipes ---
  recipe_bracelet_b: {
    recipeId: 'recipe_bracelet_b',
    name: 'หลอมกำไลพงไพรโบราณ (Rank B)',
    slotType: 'bracelet',
    baseRarity: 'B',
    blueprintId: 'bp_bracelet_b',
    blueprintCount: 1,
    shardId: 'shard_accessory_b',
    shardCount: 10,
    goldCost: 500,
    gemUpgradeCost: 30,
    gemUpgradeChance: 0.35, // 35% โอกาสอัปเกรดเป็น Rank A
    blueprintRefundChance: 0.20, // 20% โอกาสคืนใบคราฟท์
    possibleOutcomeDefs: ['acc_bracelet_titan', 'acc_bracelet_fang', 'acc_bracelet_leather'],
    upgradedOutcomeDefs: ['acc_bracelet_guardian', 'acc_bracelet_zephyr', 'acc_bracelet_lotus'],
  },
  recipe_necklace_b: {
    recipeId: 'recipe_necklace_b',
    name: 'ร้อยสร้อยพงไพรโบราณ (Rank B)',
    slotType: 'necklace',
    baseRarity: 'B',
    blueprintId: 'bp_necklace_b',
    blueprintCount: 1,
    shardId: 'shard_accessory_b',
    shardCount: 10,
    goldCost: 500,
    gemUpgradeCost: 30,
    gemUpgradeChance: 0.35,
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: ['acc_necklace_titan', 'acc_necklace_fang', 'acc_necklace_wood'],
    upgradedOutcomeDefs: ['acc_necklace_guardian', 'acc_necklace_zephyr', 'acc_necklace_lotus'],
  },
  recipe_ring_b: {
    recipeId: 'recipe_ring_b',
    name: 'ขึ้นรูปแหวนพงไพรโบราณ (Rank B)',
    slotType: 'ring',
    baseRarity: 'B',
    blueprintId: 'bp_ring_b',
    blueprintCount: 1,
    shardId: 'shard_accessory_b',
    shardCount: 10,
    goldCost: 500,
    gemUpgradeCost: 30,
    gemUpgradeChance: 0.35,
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: [
      'acc_ring_titan_1', 'acc_ring_titan_2',
      'acc_ring_fang_1', 'acc_ring_fang_2',
      'acc_ring_copper_left', 'acc_ring_copper_right',
    ],
    upgradedOutcomeDefs: [
      'acc_ring_guardian_1', 'acc_ring_guardian_2',
      'acc_ring_zephyr_1', 'acc_ring_zephyr_2',
      'acc_ring_lotus_1', 'acc_ring_lotus_2',
    ],
  },

  // --- Tier A Recipes ---
  recipe_bracelet_a: {
    recipeId: 'recipe_bracelet_a',
    name: 'หลอมปลอกแขนอารักษ์ (Rank A)',
    slotType: 'bracelet',
    baseRarity: 'A',
    blueprintId: 'bp_bracelet_a',
    blueprintCount: 1,
    shardId: 'shard_accessory_a',
    shardCount: 20,
    goldCost: 1500,
    gemUpgradeCost: 60,
    gemUpgradeChance: 0.30, // 30% โอกาสอัปเกรดเป็น Rank S
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: ['acc_bracelet_guardian', 'acc_bracelet_zephyr', 'acc_bracelet_lotus'],
    upgradedOutcomeDefs: ['acc_bracelet_beast', 'acc_bracelet_leviathan', 'acc_bracelet_venom', 'acc_bracelet_vampire'],
  },
  recipe_necklace_a: {
    recipeId: 'recipe_necklace_a',
    name: 'ร้อยสร้อยคออารักษ์ (Rank A)',
    slotType: 'necklace',
    baseRarity: 'A',
    blueprintId: 'bp_necklace_a',
    blueprintCount: 1,
    shardId: 'shard_accessory_a',
    shardCount: 20,
    goldCost: 1500,
    gemUpgradeCost: 60,
    gemUpgradeChance: 0.30,
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: ['acc_necklace_guardian', 'acc_necklace_zephyr', 'acc_necklace_lotus'],
    upgradedOutcomeDefs: ['acc_necklace_beast', 'acc_necklace_leviathan', 'acc_necklace_venom', 'acc_necklace_vampire'],
  },
  recipe_ring_a: {
    recipeId: 'recipe_ring_a',
    name: 'ขึ้นรูปแหวนมนตราอารักษ์ (Rank A)',
    slotType: 'ring',
    baseRarity: 'A',
    blueprintId: 'bp_ring_a',
    blueprintCount: 1,
    shardId: 'shard_accessory_a',
    shardCount: 20,
    goldCost: 1500,
    gemUpgradeCost: 60,
    gemUpgradeChance: 0.30,
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: [
      'acc_ring_guardian_1', 'acc_ring_guardian_2',
      'acc_ring_zephyr_1', 'acc_ring_zephyr_2',
      'acc_ring_lotus_1', 'acc_ring_lotus_2',
    ],
    upgradedOutcomeDefs: [
      'acc_ring_beast_1', 'acc_ring_beast_2',
      'acc_ring_leviathan_1', 'acc_ring_leviathan_2',
      'acc_ring_venom_1', 'acc_ring_venom_2',
      'acc_ring_vampire_1', 'acc_ring_vampire_2',
    ],
  },

  // --- Tier S Recipes ---
  recipe_bracelet_s: {
    recipeId: 'recipe_bracelet_s',
    name: 'หลอมกำไลเกียรติยศเทวะ (Rank S)',
    slotType: 'bracelet',
    baseRarity: 'S',
    blueprintId: 'bp_bracelet_s',
    blueprintCount: 1,
    shardId: 'shard_accessory_s',
    shardCount: 40,
    goldCost: 4000,
    gemUpgradeCost: 120,
    gemUpgradeChance: 0.25, // 25% โชคพิเศษ (การันตีสเตตัสสูงสุด/โบนัสพิเศษ)
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: ['acc_bracelet_beast', 'acc_bracelet_leviathan', 'acc_bracelet_venom', 'acc_bracelet_vampire'],
    upgradedOutcomeDefs: ['acc_bracelet_beast', 'acc_bracelet_leviathan', 'acc_bracelet_venom', 'acc_bracelet_vampire'],
  },
  recipe_necklace_s: {
    recipeId: 'recipe_necklace_s',
    name: 'ร้อยสร้อยจี้เกียรติยศเทวะ (Rank S)',
    slotType: 'necklace',
    baseRarity: 'S',
    blueprintId: 'bp_necklace_s',
    blueprintCount: 1,
    shardId: 'shard_accessory_s',
    shardCount: 40,
    goldCost: 4000,
    gemUpgradeCost: 120,
    gemUpgradeChance: 0.25,
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: ['acc_necklace_beast', 'acc_necklace_leviathan', 'acc_necklace_venom', 'acc_necklace_vampire'],
    upgradedOutcomeDefs: ['acc_necklace_beast', 'acc_necklace_leviathan', 'acc_necklace_venom', 'acc_necklace_vampire'],
  },
  recipe_ring_s: {
    recipeId: 'recipe_ring_s',
    name: 'ขึ้นรูปแหวนเกียรติยศเทวะ (Rank S)',
    slotType: 'ring',
    baseRarity: 'S',
    blueprintId: 'bp_ring_s',
    blueprintCount: 1,
    shardId: 'shard_accessory_s',
    shardCount: 40,
    goldCost: 4000,
    gemUpgradeCost: 120,
    gemUpgradeChance: 0.25,
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: [
      'acc_ring_beast_1', 'acc_ring_beast_2',
      'acc_ring_leviathan_1', 'acc_ring_leviathan_2',
      'acc_ring_venom_1', 'acc_ring_venom_2',
      'acc_ring_vampire_1', 'acc_ring_vampire_2',
    ],
    upgradedOutcomeDefs: [
      'acc_ring_beast_1', 'acc_ring_beast_2',
      'acc_ring_leviathan_1', 'acc_ring_leviathan_2',
      'acc_ring_venom_1', 'acc_ring_venom_2',
      'acc_ring_vampire_1', 'acc_ring_vampire_2',
    ],
  },

  // --- Tier SS Recipes (Mythical) ---
  recipe_bracelet_ss: {
    recipeId: 'recipe_bracelet_ss',
    name: 'หลอมปลอกแขนตำนานบรรพกาล (Rank SS)',
    slotType: 'bracelet',
    baseRarity: 'SS',
    blueprintId: 'bp_bracelet_ss',
    blueprintCount: 1,
    shardId: 'shard_accessory_s',
    shardCount: 75,
    goldCost: 9000,
    gemUpgradeCost: 0,
    gemUpgradeChance: 0,
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: [
      'acc_bracelet_dragon',
      'acc_bracelet_behemoth',
      'acc_bracelet_garuda',
      'acc_bracelet_phoenix',
      'acc_bracelet_thorn',
    ],
  },
  recipe_necklace_ss: {
    recipeId: 'recipe_necklace_ss',
    name: 'ร้อยสร้อยหัวใจตำนานบรรพกาล (Rank SS)',
    slotType: 'necklace',
    baseRarity: 'SS',
    blueprintId: 'bp_necklace_ss',
    blueprintCount: 1,
    shardId: 'shard_accessory_s',
    shardCount: 75,
    goldCost: 9000,
    gemUpgradeCost: 0,
    gemUpgradeChance: 0,
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: [
      'acc_necklace_dragon',
      'acc_necklace_behemoth',
      'acc_necklace_garuda',
      'acc_necklace_phoenix',
      'acc_necklace_thorn',
    ],
  },
  recipe_ring_ss: {
    recipeId: 'recipe_ring_ss',
    name: 'ตีแหวนจักรพรรดิตำนานบรรพกาล (Rank SS)',
    slotType: 'ring',
    baseRarity: 'SS',
    blueprintId: 'bp_ring_ss',
    blueprintCount: 1,
    shardId: 'shard_accessory_s',
    shardCount: 75,
    goldCost: 9000,
    gemUpgradeCost: 0,
    gemUpgradeChance: 0,
    blueprintRefundChance: 0.20,
    possibleOutcomeDefs: [
      'acc_ring_dragon_1', 'acc_ring_dragon_2',
      'acc_ring_behemoth_1', 'acc_ring_behemoth_2',
      'acc_ring_garuda_1', 'acc_ring_garuda_2',
      'acc_ring_phoenix_1', 'acc_ring_phoenix_2',
      'acc_ring_thorn_1', 'acc_ring_thorn_2',
    ],
  },
};

// ============================================================================
// 4. ผลลัพธ์และเอนจินการคราฟท์ (Crafting Engine Execution)
// ============================================================================

export interface CraftResult {
  success: boolean;
  error?: string;
  craftedItem?: AccessoryItem;
  isUpgraded?: boolean;
  blueprintRefunded?: boolean;
  consumedResources?: {
    gold: number;
    crystals?: number;
    blueprintId: string;
    blueprintConsumed: boolean;
    shardId: string;
    shardCount: number;
  };
  message: string;
}

export interface CraftOptions {
  useGems?: boolean;
  /** เลือกเซตเป้าหมาย (Set Focus): เพิ่มโอกาสออกชิ้นส่วนในเซตนี้เป็น 60% ฟรี */
  focusSetId?: string | null;
  forceUpgradeSuccess?: boolean;
  forceUpgradeFail?: boolean;
  forceBlueprintRefund?: boolean;
}

/**
 * ตรวจสอบความพร้อมของทรัพยากรในการคราฟท์
 */
export function checkCraftingAvailability(
  recipeId: string,
  save: PlayerSaveData,
  options?: { useGems?: boolean }
): {
  available: boolean;
  canAffordGold: boolean;
  canAffordShards: boolean;
  canAffordBlueprint: boolean;
  canAffordGems: boolean;
  hasCapacity: boolean;
  currentBlueprints: number;
  currentShards: number;
  currentGold: number;
  currentGems: number;
  recipe?: CraftingRecipe;
  reason?: string;
} {
  const recipe = CRAFTING_RECIPES[recipeId];
  if (!recipe) {
    return {
      available: false,
      canAffordGold: false,
      canAffordShards: false,
      canAffordBlueprint: false,
      canAffordGems: false,
      hasCapacity: false,
      currentBlueprints: 0,
      currentShards: 0,
      currentGold: 0,
      currentGems: 0,
      reason: 'ไม่พบสูตรการคราฟท์นี้ในสารบบ',
    };
  }

  const inv = save.inventory;
  const currentBlueprints = inv.blueprints?.[recipe.blueprintId] || 0;
  const currentShards = inv.accessoryShards?.[recipe.shardId] || 0;
  const currentGold = inv.gold || 0;
  const currentGems = inv.crystals || 0;

  const canAffordBlueprint = currentBlueprints >= recipe.blueprintCount;
  const canAffordShards = currentShards >= recipe.shardCount;
  const canAffordGold = currentGold >= recipe.goldCost;
  const needGems = Boolean(options?.useGems);
  const canAffordGems = !needGems || currentGems >= (recipe.gemUpgradeCost || 0);

  const currentAccCount = Object.keys(inv.accessories || {}).length;
  const maxCap = inv.maxAccessorySlots || 60;
  const hasCapacity = currentAccCount < maxCap;

  let reason = '';
  if (!hasCapacity) reason = `คลังเก็บเครื่องประดับเต็มแล้ว (${currentAccCount}/${maxCap} ช่อง) กรุณาขยายคลังหรือย่อยสลายไอเทมที่ไม่ใช้`;
  else if (!canAffordBlueprint) reason = `ใบคราฟท์ไม่เพียงพอ (ต้องการ ${recipe.blueprintCount} ใบ, มี ${currentBlueprints} ใบ)`;
  else if (!canAffordShards) reason = `เศษวัตถุดิบไม่เพียงพอ (ต้องการ ${recipe.shardCount} ชิ้น, มี ${currentShards} ชิ้น)`;
  else if (!canAffordGold) reason = `เหรียญทองไม่เพียงพอ (ต้องการ ${recipe.goldCost.toLocaleString()} Gold, มี ${currentGold.toLocaleString()} Gold)`;
  else if (!canAffordGems) reason = `คริสตัลไม่เพียงพอสำหรับเสริมโชค (ต้องการ ${recipe.gemUpgradeCost} Crystals, มี ${currentGems} Crystals)`;

  const available = canAffordBlueprint && canAffordShards && canAffordGold && canAffordGems && hasCapacity;

  return {
    available,
    canAffordGold,
    canAffordShards,
    canAffordBlueprint,
    canAffordGems,
    hasCapacity,
    currentBlueprints,
    currentShards,
    currentGold,
    currentGems,
    recipe,
    reason: available ? undefined : reason,
  };
}

/**
 * ดำเนินการคราฟท์เครื่องประดับ
 */
export function craftAccessory(
  recipeId: string,
  save: PlayerSaveData,
  options?: CraftOptions
): CraftResult {
  const check = checkCraftingAvailability(recipeId, save, options);
  if (!check.available || !check.recipe) {
    return {
      success: false,
      error: check.reason,
      message: check.reason || 'ไม่สามารถดำเนินการคราฟท์ได้',
    };
  }

  const recipe = check.recipe;
  const inv = save.inventory;

  // 1. หักเหรียญทอง และเศษวัตถุดิบ
  inv.gold -= recipe.goldCost;
  inv.accessoryShards![recipe.shardId] = (inv.accessoryShards![recipe.shardId] || 0) - recipe.shardCount;

  // 2. หักเพชรหากเลือกใช้เสริมโชค
  let crystalsSpent = 0;
  let isUpgraded = false;
  if (options?.useGems) {
    crystalsSpent = recipe.gemUpgradeCost || 0;
    inv.crystals -= crystalsSpent;

    const roll = Math.random();
    const upgradeThreshold = recipe.gemUpgradeChance;
    isUpgraded = options.forceUpgradeSuccess ? true : options.forceUpgradeFail ? false : roll < upgradeThreshold;
  }

  // 3. ตรวจสอบโอกาสได้รับใบคราฟท์คืน (Blueprint Refund Policy)
  const refundRoll = Math.random();
  const shouldRefund = options?.forceBlueprintRefund !== undefined
    ? options.forceBlueprintRefund
    : refundRoll < recipe.blueprintRefundChance;
  let blueprintConsumed = true;

  if (shouldRefund) {
    blueprintConsumed = false;
    // ไม่หักใบคราฟท์ (คงเดิม)
  } else {
    inv.blueprints![recipe.blueprintId] = (inv.blueprints![recipe.blueprintId] || 0) - recipe.blueprintCount;
  }

  // 4. สุ่มเลือกแม่แบบผลลัพธ์ (รองรับ Set Focus โอกาสออกเซตเป้าหมาย 60%)
  const candidatePool = (isUpgraded && recipe.upgradedOutcomeDefs && recipe.upgradedOutcomeDefs.length > 0)
    ? recipe.upgradedOutcomeDefs
    : recipe.possibleOutcomeDefs;

  let chosenTplId: string;
  const focusSetId = options?.focusSetId || null;
  if (focusSetId) {
    const focusedDefs = candidatePool.filter(defId => ACCESSORY_TEMPLATES[defId]?.setId === focusSetId);
    const otherDefs = candidatePool.filter(defId => ACCESSORY_TEMPLATES[defId]?.setId !== focusSetId);
    if (focusedDefs.length > 0 && otherDefs.length > 0) {
      const targetPool = Math.random() < 0.60 ? focusedDefs : otherDefs;
      chosenTplId = targetPool[Math.floor(Math.random() * targetPool.length)];
    } else {
      chosenTplId = candidatePool[Math.floor(Math.random() * candidatePool.length)];
    }
  } else {
    chosenTplId = candidatePool[Math.floor(Math.random() * candidatePool.length)];
  }
  const tpl = ACCESSORY_TEMPLATES[chosenTplId] || ACCESSORY_TEMPLATES[recipe.possibleOutcomeDefs[0]];

  // 5. สร้างอินสแตนซ์เครื่องประดับใหม่
  // หมายเหตุ: ตามกฎเฟส 1 เครื่องประดับใหม่เริ่มต้นที่ +0 และไม่มีออปชั่นรอง (ต้องนำไป +3 และ enchant เอง)
  const newItem = createAccessoryInstance(tpl, 0, []);

  // บันทึกลงคลัง
  inv.accessories[newItem.instanceId] = newItem;

  // สร้างข้อความแจ้งเตือนผลลัพธ์
  const upgradeNotice = isUpgraded ? ' 🌟 มหาโชคคริสตัล! เลื่อนขั้นเกรดสำเร็จเป็นระดับสูงขึ้น!' : '';
  const refundNotice = shouldRefund ? ' ♻️ พลังธรรมชาติสะท้อนกลับ! ใบคราฟท์ไม่สูญสลายและถูกนำกลับมาใช้ใหม่ได้!' : '';

  return {
    success: true,
    craftedItem: newItem,
    isUpgraded,
    blueprintRefunded: shouldRefund,
    consumedResources: {
      gold: recipe.goldCost,
      crystals: crystalsSpent > 0 ? crystalsSpent : undefined,
      blueprintId: recipe.blueprintId,
      blueprintConsumed,
      shardId: recipe.shardId,
      shardCount: recipe.shardCount,
    },
    message: `🎉 คราฟท์สำเร็จ! ได้รับ [${newItem.rarity}] ${newItem.name}${upgradeNotice}${refundNotice}`,
  };
}

// ============================================================================
// 5. คลาสผู้จัดการคราฟท์ (CraftingManager Singleton)
// ============================================================================

export class CraftingManager {
  private static instance: CraftingManager;

  public static getInstance(): CraftingManager {
    if (!CraftingManager.instance) {
      CraftingManager.instance = new CraftingManager();
    }
    return CraftingManager.instance;
  }

  public getBlueprint(id: string): AccessoryBlueprintDefinition | undefined {
    return ACCESSORY_BLUEPRINTS[id];
  }

  public getAllBlueprints(): AccessoryBlueprintDefinition[] {
    return Object.values(ACCESSORY_BLUEPRINTS);
  }

  public getShard(id: string): AccessoryShardDefinition | undefined {
    return ACCESSORY_SHARDS[id];
  }

  public getAllShards(): AccessoryShardDefinition[] {
    return Object.values(ACCESSORY_SHARDS);
  }

  public getRecipe(recipeId: string): CraftingRecipe | undefined {
    return CRAFTING_RECIPES[recipeId];
  }

  public getAllRecipes(): CraftingRecipe[] {
    return Object.values(CRAFTING_RECIPES);
  }

  public getRecipesBySlot(slotType: AccessoryType): CraftingRecipe[] {
    return Object.values(CRAFTING_RECIPES).filter(r => r.slotType === slotType);
  }

  public getRecipesByRarity(rarity: AccessoryRarity): CraftingRecipe[] {
    return Object.values(CRAFTING_RECIPES).filter(r => r.baseRarity === rarity);
  }

  public checkAvailability(recipeId: string, save: PlayerSaveData, options?: { useGems?: boolean }) {
    return checkCraftingAvailability(recipeId, save, options);
  }

  public craft(recipeId: string, save: PlayerSaveData, options?: CraftOptions): CraftResult {
    return craftAccessory(recipeId, save, options);
  }
}

export const craftingManager = CraftingManager.getInstance();
