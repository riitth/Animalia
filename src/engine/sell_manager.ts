/**
 * Inventory Sell Manager (ระบบขายของออกจากคลัง)
 *
 * หลักสมดุลเศรษฐกิจ (Anti-Arbitrage):
 * - อ้างอิงอัตรา 1 คริสตัล ≈ 20 Gold และห้ามขายไอเทมที่ซื้อด้วยคริสตัลเป็นทอง
 * - ราคาขายสินค้าทองอยู่ที่ ~24%–30.5% ของราคาปกติ (ต่ำกว่าราคาตลาดมืดลด 40% และชุดคุ้มค่าลด 54%–65%)
 * - เครื่องประดับ: ขายได้ทองสดสูงกว่าย่อยสลาย ~2.2–2.5× แต่ไม่ได้วัตถุดิบคืน
 * - เศษวิญญาณสัตว์เลี้ยง: ขายได้เฉพาะเศษส่วนเกิน (Overflow) ของสัตว์ที่มีครบ ★5 แล้วเท่านั้น
 */

import { saveManager, type PlayerSaveData, type Rarity } from './save_manager';
import { storageManager } from './storage_manager';
import type { AccessoryItem, AccessoryRarity } from './equipment_manager';
import { getAllHeroes } from './combat';
import { BATTLE_ITEM_MAP, type BattleItemId } from './battle_items';
import { RESEARCH_ITEM_MAP, type ResearchItemId } from './research_items';

export interface SellQuote {
  sellable: boolean;
  unitPrice: number;
  maxQuantity: number;
  reason?: string;
}

export interface SellResult {
  success: boolean;
  goldEarned: number;
  soldQuantity: number;
  message: string;
}

export interface BatchSellResult {
  success: boolean;
  soldCount: number;
  skippedCount: number;
  goldEarned: number;
  message: string;
}

const ACCESSORY_BASE_SELL_PRICE: Record<AccessoryRarity, number> = {
  B: 150,
  A: 420,
  S: 1100,
  SS: 2800,
};

const ACCESSORY_ENHANCE_SELL_BONUS: Record<AccessoryRarity, number> = {
  B: 45,
  A: 90,
  S: 180,
  SS: 350,
};

const HERO_OVERFLOW_SHARD_SELL_PRICE: Record<Rarity, number> = {
  B: 15,
  A: 35,
  S: 80,
  SS: 200,
};

const FIXED_MATERIAL_SELL_PRICES: Record<string, number> = {
  enhance_stones: 55,
  arcane_dust: 45,
  enhance_luck_ore: 350,
  wand_core: 350,
  shard_accessory_b: 20,
  shard_accessory_a: 45,
  shard_accessory_s: 95,
};

const FIXED_CONSUMABLE_SELL_PRICES: Record<string, number> = {
  warmth: 12,
  expedition_compass: 135,
  research_magnifier: 150,
  idle_hourglass: 180,
  idle_lantern: 450,
  normal_eggs: 300,
};

const PROTECTED_MATERIALS: ReadonlySet<string> = new Set([
  'conductor_crystal',
  'enhance_protect_ore',
  'enhance_transfer_stone',
]);

const PROTECTED_CONSUMABLES: ReadonlySet<string> = new Set([
  'gold',
  'crystals',
  'food',
  'arena_medals',
  'gold_eggs',
  'mythic_eggs',
  'dungeon_ticket',
  'campaign_sweep_ticket',
  'tower_key',
  'idle_instant_ticket',
]);

/** ราคาขายต่อชิ้นของเครื่องประดับ (ไม่สวมใส่, ไม่ล็อก, ไม่ใช่ของเริ่มต้น) */
export function getAccessorySellQuote(item: AccessoryItem, save?: PlayerSaveData): SellQuote {
  const s = save || saveManager.getData();
  if (item.defId.startsWith('acc_starter_')) {
    return { sellable: false, unitPrice: 0, maxQuantity: 0, reason: 'อุปกรณ์เริ่มต้นไม่สามารถขายได้' };
  }
  const equipped = storageManager.getEquippedHero(item.instanceId, s);
  if (equipped) {
    return {
      sellable: false,
      unitPrice: 0,
      maxQuantity: 0,
      reason: `กำลังสวมใส่โดย ${equipped.heroName}`,
    };
  }
  if (item.isLocked) {
    return { sellable: false, unitPrice: 0, maxQuantity: 0, reason: 'ปลดล็อกไอเทมก่อนขาย' };
  }
  const rarity = (item.rarity || 'B') as AccessoryRarity;
  const base = ACCESSORY_BASE_SELL_PRICE[rarity] ?? 150;
  const bonus = Math.max(0, item.enhanceLevel || 0) * (ACCESSORY_ENHANCE_SELL_BONUS[rarity] ?? 45);
  return {
    sellable: true,
    unitPrice: base + bonus,
    maxQuantity: 1,
  };
}

/** ราคาขายต่อชิ้นของวัสดุ / หินธาตุ / ใบคราฟท์ */
export function getMaterialSellQuote(materialId: string, save?: PlayerSaveData): SellQuote {
  const s = save || saveManager.getData();
  const inv = s.inventory;

  if (PROTECTED_MATERIALS.has(materialId)) {
    return { sellable: false, unitPrice: 0, maxQuantity: 0, reason: 'ไอเทมพรีเมียมไม่สามารถขายเป็นทองได้' };
  }

  let unitPrice = 0;
  let owned = 0;

  if (materialId in FIXED_MATERIAL_SELL_PRICES) {
    unitPrice = FIXED_MATERIAL_SELL_PRICES[materialId];
    if (materialId === 'enhance_stones') owned = inv.enhanceStones || 0;
    else if (materialId === 'arcane_dust') owned = inv.arcaneDust || 0;
    else if (materialId === 'enhance_luck_ore') owned = inv.enhanceLuckOres || 0;
    else if (materialId === 'wand_core') owned = inv.wandCores || 0;
    else if (materialId.startsWith('shard_accessory_')) owned = inv.accessoryShards?.[materialId] || 0;
  } else if (materialId.startsWith('el_stone_')) {
    const el = materialId.slice('el_stone_'.length);
    unitPrice = 180;
    owned = inv.elementStones?.[el] || 0;
  } else if (materialId.startsWith('bp_')) {
    owned = inv.blueprints?.[materialId] || 0;
    if (materialId.endsWith('_ss')) unitPrice = 7500;
    else if (materialId.endsWith('_s')) unitPrice = 3500;
    else if (materialId.endsWith('_a')) unitPrice = 1200;
    else if (materialId.endsWith('_b')) unitPrice = 450;
  }

  if (unitPrice <= 0) {
    return { sellable: false, unitPrice: 0, maxQuantity: 0, reason: 'ไม่สามารถขายไอเทมนี้ได้' };
  }

  return {
    sellable: owned > 0,
    unitPrice,
    maxQuantity: Math.max(0, owned),
    reason: owned > 0 ? undefined : 'ไม่มีไอเทมในคลัง',
  };
}

/** ราคาขายต่อชิ้นของเสบียง / ไข่ธรรมดา / ยุทธภัณฑ์ต่อสู้ / ใบวิจัยทอง */
export function getConsumableSellQuote(consumableId: string, save?: PlayerSaveData): SellQuote {
  const s = save || saveManager.getData();
  const inv = s.inventory;

  if (PROTECTED_CONSUMABLES.has(consumableId)) {
    return { sellable: false, unitPrice: 0, maxQuantity: 0, reason: 'ทรัพยากรหลักหรือไอเทมพรีเมียมไม่สามารถขายได้' };
  }

  let unitPrice = 0;
  let owned = 0;

  if (consumableId in FIXED_CONSUMABLE_SELL_PRICES) {
    unitPrice = FIXED_CONSUMABLE_SELL_PRICES[consumableId];
    if (consumableId === 'warmth') owned = inv.warmth || 0;
    else if (consumableId === 'expedition_compass') owned = inv.expeditionCompasses || 0;
    else if (consumableId === 'research_magnifier') owned = inv.researchMagnifiers || 0;
    else if (consumableId === 'idle_hourglass') owned = inv.idleHourglasses || 0;
    else if (consumableId === 'idle_lantern') owned = inv.idleLanterns || 0;
    else if (consumableId === 'normal_eggs') owned = inv.normalEggs || 0;
  } else if (consumableId.startsWith('battle_')) {
    const subId = consumableId.slice('battle_'.length) as BattleItemId;
    const def = BATTLE_ITEM_MAP[subId];
    if (def && def.goldPrice > 0) {
      unitPrice = Math.max(1, Math.round(def.goldPrice * 0.3));
      owned = inv.battleItems?.[subId] || 0;
    }
  } else if (consumableId.startsWith('research_')) {
    const subId = consumableId.slice('research_'.length) as ResearchItemId;
    const def = RESEARCH_ITEM_MAP[subId];
    if (def) {
      if (def.currency !== 'gold') {
        return { sellable: false, unitPrice: 0, maxQuantity: 0, reason: 'ไอเทมพรีเมียมไม่สามารถขายเป็นทองได้' };
      }
      unitPrice = Math.max(1, Math.round(def.price * 0.3));
      owned = inv.researchItems?.[subId] || 0;
    }
  }

  if (unitPrice <= 0) {
    return { sellable: false, unitPrice: 0, maxQuantity: 0, reason: 'ไม่สามารถขายไอเทมนี้ได้' };
  }

  return {
    sellable: owned > 0,
    unitPrice,
    maxQuantity: Math.max(0, owned),
    reason: owned > 0 ? undefined : 'ไม่มีไอเทมในคลัง',
  };
}

/** ราคาขายเศษวิญญาณส่วนเกิน (เฉพาะสัตว์ที่อัปถึง ★5 แล้วเท่านั้น) */
export function getHeroShardSellQuote(heroId: string, save?: PlayerSaveData): SellQuote {
  const s = save || saveManager.getData();
  const owned = s.ownedHeroes[heroId];
  if (!owned || (owned.stars || 0) < 5) {
    return {
      sellable: false,
      unitPrice: 0,
      maxQuantity: 0,
      reason: 'ขายได้เฉพาะเศษเกินของสัตว์ที่ครบ ★5 แล้ว',
    };
  }
  const shardCount = s.inventory.shards?.[heroId] || 0;
  if (shardCount <= 0) {
    return { sellable: false, unitPrice: 0, maxQuantity: 0, reason: 'ไม่มีเศษวิญญาณในคลัง' };
  }
  const heroDef = getAllHeroes().find(h => h.id === heroId);
  const rarity = ((heroDef as any)?.rarity || 'B') as Rarity;
  const unitPrice = HERO_OVERFLOW_SHARD_SELL_PRICE[rarity] ?? 15;
  return {
    sellable: true,
    unitPrice,
    maxQuantity: shardCount,
  };
}

export function sellAccessory(instanceId: string, save?: PlayerSaveData): SellResult {
  const s = save || saveManager.getData();
  const item = s.inventory.accessories[instanceId];
  if (!item) {
    return { success: false, goldEarned: 0, soldQuantity: 0, message: 'ไม่พบเครื่องประดับในคลัง' };
  }
  const quote = getAccessorySellQuote(item, s);
  if (!quote.sellable) {
    return { success: false, goldEarned: 0, soldQuantity: 0, message: quote.reason || 'ไม่สามารถขายไอเทมนี้ได้' };
  }
  delete s.inventory.accessories[instanceId];
  s.inventory.gold = (s.inventory.gold || 0) + quote.unitPrice;
  if (!save) saveManager.save();
  return {
    success: true,
    goldEarned: quote.unitPrice,
    soldQuantity: 1,
    message: `ขาย ${item.name} สำเร็จ ได้รับ +${quote.unitPrice.toLocaleString()} 🪙`,
  };
}

export function batchSellAccessories(instanceIds: string[], save?: PlayerSaveData): BatchSellResult {
  const s = save || saveManager.getData();
  let soldCount = 0;
  let skippedCount = 0;
  let goldEarned = 0;

  for (const id of instanceIds) {
    const item = s.inventory.accessories[id];
    if (!item) {
      skippedCount++;
      continue;
    }
    const quote = getAccessorySellQuote(item, s);
    if (!quote.sellable) {
      skippedCount++;
      continue;
    }
    delete s.inventory.accessories[id];
    goldEarned += quote.unitPrice;
    soldCount++;
  }

  if (soldCount > 0) {
    s.inventory.gold = (s.inventory.gold || 0) + goldEarned;
    if (!save) saveManager.save();
    return {
      success: true,
      soldCount,
      skippedCount,
      goldEarned,
      message: `ขายเครื่องประดับ ${soldCount} ชิ้นสำเร็จ ได้รับ +${goldEarned.toLocaleString()} 🪙${skippedCount > 0 ? ` (ข้าม ${skippedCount} ชิ้น)` : ''}`,
    };
  }
  return {
    success: false,
    soldCount: 0,
    skippedCount,
    goldEarned: 0,
    message: 'ไม่มีเครื่องประดับที่สามารถขายได้',
  };
}

export function sellMaterial(materialId: string, quantity: number, save?: PlayerSaveData): SellResult {
  const s = save || saveManager.getData();
  const quote = getMaterialSellQuote(materialId, s);
  if (!quote.sellable) {
    return { success: false, goldEarned: 0, soldQuantity: 0, message: quote.reason || 'ไม่สามารถขายไอเทมนี้ได้' };
  }
  const qty = Math.floor(Math.max(0, Math.min(quantity, quote.maxQuantity)));
  if (qty <= 0) {
    return { success: false, goldEarned: 0, soldQuantity: 0, message: 'จำนวนที่ต้องการขายไม่ถูกต้อง' };
  }

  const inv = s.inventory;
  if (materialId === 'enhance_stones') inv.enhanceStones = Math.max(0, (inv.enhanceStones || 0) - qty);
  else if (materialId === 'arcane_dust') inv.arcaneDust = Math.max(0, (inv.arcaneDust || 0) - qty);
  else if (materialId === 'enhance_luck_ore') inv.enhanceLuckOres = Math.max(0, (inv.enhanceLuckOres || 0) - qty);
  else if (materialId === 'wand_core') inv.wandCores = Math.max(0, (inv.wandCores || 0) - qty);
  else if (materialId.startsWith('shard_accessory_') && inv.accessoryShards) {
    inv.accessoryShards[materialId] = Math.max(0, (inv.accessoryShards[materialId] || 0) - qty);
  } else if (materialId.startsWith('el_stone_') && inv.elementStones) {
    const el = materialId.slice('el_stone_'.length);
    inv.elementStones[el] = Math.max(0, (inv.elementStones[el] || 0) - qty);
  } else if (materialId.startsWith('bp_') && inv.blueprints) {
    inv.blueprints[materialId] = Math.max(0, (inv.blueprints[materialId] || 0) - qty);
  } else {
    return { success: false, goldEarned: 0, soldQuantity: 0, message: 'ไม่พบข้อมูลวัสดุในคลัง' };
  }

  const goldEarned = qty * quote.unitPrice;
  inv.gold = (inv.gold || 0) + goldEarned;
  if (!save) saveManager.save();
  return {
    success: true,
    goldEarned,
    soldQuantity: qty,
    message: `ขายสำเร็จ ${qty.toLocaleString()} ชิ้น ได้รับ +${goldEarned.toLocaleString()} 🪙`,
  };
}

export function sellConsumable(consumableId: string, quantity: number, save?: PlayerSaveData): SellResult {
  const s = save || saveManager.getData();
  const quote = getConsumableSellQuote(consumableId, s);
  if (!quote.sellable) {
    return { success: false, goldEarned: 0, soldQuantity: 0, message: quote.reason || 'ไม่สามารถขายไอเทมนี้ได้' };
  }
  const qty = Math.floor(Math.max(0, Math.min(quantity, quote.maxQuantity)));
  if (qty <= 0) {
    return { success: false, goldEarned: 0, soldQuantity: 0, message: 'จำนวนที่ต้องการขายไม่ถูกต้อง' };
  }

  const inv = s.inventory;
  if (consumableId === 'warmth') inv.warmth = Math.max(0, (inv.warmth || 0) - qty);
  else if (consumableId === 'expedition_compass') inv.expeditionCompasses = Math.max(0, (inv.expeditionCompasses || 0) - qty);
  else if (consumableId === 'research_magnifier') inv.researchMagnifiers = Math.max(0, (inv.researchMagnifiers || 0) - qty);
  else if (consumableId === 'idle_hourglass') inv.idleHourglasses = Math.max(0, (inv.idleHourglasses || 0) - qty);
  else if (consumableId === 'idle_lantern') inv.idleLanterns = Math.max(0, (inv.idleLanterns || 0) - qty);
  else if (consumableId === 'normal_eggs') inv.normalEggs = Math.max(0, (inv.normalEggs || 0) - qty);
  else if (consumableId.startsWith('battle_') && inv.battleItems) {
    const subId = consumableId.slice('battle_'.length) as BattleItemId;
    inv.battleItems[subId] = Math.max(0, (inv.battleItems[subId] || 0) - qty);
  } else if (consumableId.startsWith('research_') && inv.researchItems) {
    const subId = consumableId.slice('research_'.length) as ResearchItemId;
    inv.researchItems[subId] = Math.max(0, (inv.researchItems[subId] || 0) - qty);
  } else {
    return { success: false, goldEarned: 0, soldQuantity: 0, message: 'ไม่พบข้อมูลไอเทมในคลัง' };
  }

  const goldEarned = qty * quote.unitPrice;
  inv.gold = (inv.gold || 0) + goldEarned;
  if (!save) saveManager.save();
  return {
    success: true,
    goldEarned,
    soldQuantity: qty,
    message: `ขายสำเร็จ ${qty.toLocaleString()} ชิ้น ได้รับ +${goldEarned.toLocaleString()} 🪙`,
  };
}

export function sellHeroShard(heroId: string, quantity: number, save?: PlayerSaveData): SellResult {
  const s = save || saveManager.getData();
  const quote = getHeroShardSellQuote(heroId, s);
  if (!quote.sellable) {
    return { success: false, goldEarned: 0, soldQuantity: 0, message: quote.reason || 'ไม่สามารถขายเศษวิญญาณนี้ได้' };
  }
  const qty = Math.floor(Math.max(0, Math.min(quantity, quote.maxQuantity)));
  if (qty <= 0) {
    return { success: false, goldEarned: 0, soldQuantity: 0, message: 'จำนวนที่ต้องการขายไม่ถูกต้อง' };
  }

  s.inventory.shards[heroId] = Math.max(0, (s.inventory.shards[heroId] || 0) - qty);
  const goldEarned = qty * quote.unitPrice;
  s.inventory.gold = (s.inventory.gold || 0) + goldEarned;
  if (!save) saveManager.save();
  return {
    success: true,
    goldEarned,
    soldQuantity: qty,
    message: `ขายเศษส่วนเกิน ${qty.toLocaleString()} ชิ้นสำเร็จ ได้รับ +${goldEarned.toLocaleString()} 🪙`,
  };
}
