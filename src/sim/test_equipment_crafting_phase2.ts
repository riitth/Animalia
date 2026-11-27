/**
 * Test Suite: Crafting Blueprints, Shards & Recipe Engine (Phase 2)
 * 
 * ขอบเขตการทดสอบ:
 * 1. ตรวจสอบความถูกต้องของสารบบใบคราฟท์ (9 Blueprints: 3 Slots x 3 Tiers B, A, S)
 * 2. ตรวจสอบสารบบเศษวัตถุดิบ (3 Shards: B, A, S)
 * 3. ตรวจสอบสารบบสูตรการคราฟท์ (9 Recipes) และเงื่อนไขทรัพยากร
 * 4. ตรวจสอบการตรวจสอบทรัพยากร (checkCraftingAvailability) ป้องกันคราฟท์เมื่อของไม่พอหรือคลังเต็ม
 * 5. ตรวจสอบการคราฟท์มาตรฐาน (Standard Crafting) หักทรัพยากร และสร้างไอเทม +0 ออฟว่าง
 * 6. ตรวจสอบระบบใช้เพชรเสริมโชค (Gem Upgrade System) เลื่อนขั้น B -> A และ A -> S
 * 7. ตรวจสอบระบบคืนใบคราฟท์ขณะคราฟท์ (Blueprint Refund Policy)
 * 8. ตรวจสอบระบบย่อยสลายคืนเศษวัตถุดิบและกู้คืนใบคราฟท์ (Salvage Shards & Blueprint Recovery)
 * 9. ตรวจสอบการผสานเข้ากับ StorageManager และ SaveManager
 */

import {
  craftingManager,
  ACCESSORY_BLUEPRINTS,
  ACCESSORY_SHARDS,
  CRAFTING_RECIPES,
  type CraftingRecipe,
} from '../engine/crafting_manager';
import {
  equipmentManager,
  type AccessoryItem,
} from '../engine/equipment_manager';
import { saveManager, type PlayerSaveData } from '../engine/save_manager';
import { storageManager } from '../engine/storage_manager';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`  ✓ ${message}`);
}

console.log('='.repeat(70));
console.log('  ทดสอบระบบคราฟท์เครื่องประดับ Phase 2: Blueprints, Shards & Recipe Engine');
console.log('='.repeat(70));

// ============================================================================
// 1. ตรวจสอบสารบบใบคราฟท์ (Accessory Blueprints Catalog)
// ============================================================================
console.log('\n【 1. ตรวจสอบสารบบใบคราฟท์ (12 Blueprints: 3 Slots x 4 Tiers B/A/S/SS) 】');

const expectedBps = [
  'bp_bracelet_b', 'bp_necklace_b', 'bp_ring_b',
  'bp_bracelet_a', 'bp_necklace_a', 'bp_ring_a',
  'bp_bracelet_s', 'bp_necklace_s', 'bp_ring_s',
  'bp_bracelet_ss', 'bp_necklace_ss', 'bp_ring_ss',
];

for (const id of expectedBps) {
  const bp = craftingManager.getBlueprint(id);
  assert(bp !== undefined, `พบใบคราฟท์ ${id}: ${bp?.name}`);
  assert(bp?.icon === '📜', `ใบคราฟท์มีไอคอน 📜`);
}

// ============================================================================
// 2. ตรวจสอบสารบบเศษวัตถุดิบ (Accessory Shards Catalog)
// ============================================================================
console.log('\n【 2. ตรวจสอบสารบบเศษวัตถุดิบ (3 Shards: B, A, S) 】');

const expectedShards = ['shard_accessory_b', 'shard_accessory_a', 'shard_accessory_s'];
for (const id of expectedShards) {
  const sh = craftingManager.getShard(id);
  assert(sh !== undefined, `พบเศษวัตถุดิบ ${id}: ${sh?.name}`);
}

// ============================================================================
// 3. ตรวจสอบสารบบสูตรการคราฟท์ (12 Recipes)
// ============================================================================
console.log('\n【 3. ตรวจสอบสารบบสูตรการคราฟท์ (12 Recipes: 3 Slots x 4 Tiers B/A/S/SS) 】');

const allRecipes = craftingManager.getAllRecipes();
assert(allRecipes.length === 12, `พบสูตรการคราฟท์ครบ 12 สูตร (พบ ${allRecipes.length})`);

for (const r of allRecipes) {
  assert(r.goldCost > 0, `สูตร ${r.name} มีค่าธรรมเนียมทอง (${r.goldCost} Gold)`);
  assert(r.shardCount > 0, `สูตร ${r.name} ใช้เศษวัตถุดิบ (${r.shardCount} ชิ้น)`);
  assert(r.blueprintCount === 1, `สูตร ${r.name} ใช้ใบคราฟท์ 1 ใบ`);
  assert(r.possibleOutcomeDefs.length > 0, `สูตร ${r.name} มีผลลัพธ์ที่เป็นไปได้`);
  assert(r.blueprintRefundChance === 0.20, `สูตร ${r.name} มีโอกาสคืนใบคราฟท์ 20%`);
}

// ============================================================================
// 4. ตรวจสอบการตรวจสอบทรัพยากร (checkCraftingAvailability)
// ============================================================================
console.log('\n【 4. ตรวจสอบการตรวจสอบทรัพยากร ป้องกันคราฟท์เมื่อของไม่พอหรือคลังเต็ม 】');

const mockSave: PlayerSaveData = JSON.parse(JSON.stringify(saveManager.getData()));
mockSave.inventory.accessories = {};
mockSave.inventory.maxAccessorySlots = 60;
mockSave.inventory.gold = 10000;
mockSave.inventory.crystals = 100;
mockSave.inventory.blueprints = { bp_bracelet_b: 1 };
mockSave.inventory.accessoryShards = { shard_accessory_b: 10 };

// 4.1 พร้อมคราฟท์
const checkReady = craftingManager.checkAvailability('recipe_bracelet_b', mockSave);
assert(checkReady.available, 'ตรวจสอบความพร้อม: ทรัพยากรครบถ้วน พร้อมคราฟท์');

// 4.2 ขาดทอง
mockSave.inventory.gold = 100;
const checkNoGold = craftingManager.checkAvailability('recipe_bracelet_b', mockSave);
assert(!checkNoGold.available, 'ตรวจสอบความพร้อม: ขาดเหรียญทอง คราฟท์ไม่ได้');
assert(checkNoGold.reason?.includes('เหรียญทองไม่เพียงพอ') === true, 'ระบุสาเหตุว่าทองไม่พอ');
mockSave.inventory.gold = 10000;

// 4.3 ขาดใบคราฟท์
mockSave.inventory.blueprints = {};
const checkNoBp = craftingManager.checkAvailability('recipe_bracelet_b', mockSave);
assert(!checkNoBp.available, 'ตรวจสอบความพร้อม: ขาดใบคราฟท์ คราฟท์ไม่ได้');
assert(checkNoBp.reason?.includes('ใบคราฟท์ไม่เพียงพอ') === true, 'ระบุสาเหตุว่าใบคราฟท์ไม่พอ');
mockSave.inventory.blueprints = { bp_bracelet_b: 1 };

// 4.4 ขาดเศษวัตถุดิบ
mockSave.inventory.accessoryShards = {};
const checkNoShards = craftingManager.checkAvailability('recipe_bracelet_b', mockSave);
assert(!checkNoShards.available, 'ตรวจสอบความพร้อม: ขาดเศษวัตถุดิบ คราฟท์ไม่ได้');
assert(checkNoShards.reason?.includes('เศษวัตถุดิบไม่เพียงพอ') === true, 'ระบุสาเหตุว่าเศษวัตถุดิบไม่พอ');
mockSave.inventory.accessoryShards = { shard_accessory_b: 10 };

// 4.5 ขาดเพชรเมื่อเลือกเสริมโชค
mockSave.inventory.crystals = 5;
const checkNoGems = craftingManager.checkAvailability('recipe_bracelet_b', mockSave, { useGems: true });
assert(!checkNoGems.available, 'ตรวจสอบความพร้อม: คริสตัลไม่พอเสริมโชค');
assert(checkNoGems.reason?.includes('คริสตัลไม่เพียงพอ') === true, 'ระบุสาเหตุว่าคริสตัลไม่พอ');
mockSave.inventory.crystals = 100;

// 4.6 คลังเต็ม
mockSave.inventory.maxAccessorySlots = 1;
mockSave.inventory.accessories['dummy_item'] = {
  instanceId: 'dummy_item',
  defId: 'dummy',
  name: 'ไอเทมเต็มคลัง',
  slotType: 'bracelet',
  rarity: 'B',
  enhanceLevel: 0,
  baseStats: {},
  enchants: [],
  icon: '🦾',
  description: '',
  createdAt: Date.now(),
};
const checkFull = craftingManager.checkAvailability('recipe_bracelet_b', mockSave);
assert(!checkFull.available, 'ตรวจสอบความพร้อม: คลังเครื่องประดับเต็ม คราฟท์ไม่ได้');
assert(checkFull.reason?.includes('คลังเก็บเครื่องประดับเต็ม') === true, 'ระบุสาเหตุว่าคลังเต็ม');
delete mockSave.inventory.accessories['dummy_item'];
mockSave.inventory.maxAccessorySlots = 60;

// ============================================================================
// 5. ตรวจสอบการคราฟท์มาตรฐาน (Standard Crafting)
// ============================================================================
console.log('\n【 5. ตรวจสอบการคราฟท์มาตรฐาน หักทรัพยากร และสร้างไอเทม +0 ออฟว่าง 】');

const goldBefore = mockSave.inventory.gold;
const shardsBefore = mockSave.inventory.accessoryShards['shard_accessory_b'];
const bpBefore = mockSave.inventory.blueprints['bp_bracelet_b'];

const craftRes = craftingManager.craft('recipe_bracelet_b', mockSave, { forceBlueprintRefund: false });
assert(craftRes.success, 'คราฟท์กำไลระดับ B สำเร็จ');
assert(craftRes.craftedItem !== undefined, 'ได้รับอินสแตนซ์ไอเทม');
assert(craftRes.craftedItem?.slotType === 'bracelet', 'ประเภทสล็อตตรงกับสูตร (bracelet)');
assert(craftRes.craftedItem?.rarity === 'B', 'ระดับความหายากตรงกับสูตร (B)');
assert(craftRes.craftedItem?.enhanceLevel === 0, 'ไอเทมใหม่เริ่มต้นที่ระดับ +0 ตามกฎ');
assert(craftRes.craftedItem?.enchants.length === 0, 'ไอเทมใหม่ยังไม่มีออปชั่นรอง (ต้องไปเสริมพลัง +3 ก่อน)');
assert(mockSave.inventory.accessories[craftRes.craftedItem!.instanceId] !== undefined, 'ไอเทมถูกบันทึกลงคลังเรียบร้อย');
assert(mockSave.inventory.gold === goldBefore - 500, 'หักเหรียญทอง 500 Gold ถูกต้อง');
assert(mockSave.inventory.accessoryShards['shard_accessory_b'] === shardsBefore - 10, 'หักเศษวัตถุดิบ 10 ชิ้นถูกต้อง');
assert(mockSave.inventory.blueprints['bp_bracelet_b'] === bpBefore - 1, 'หักใบคราฟท์ 1 ใบถูกต้อง');

// ============================================================================
// 6. ตรวจสอบระบบใช้เพชรเสริมโชค (Gem Upgrade System: B -> A, A -> S)
// ============================================================================
console.log('\n【 6. ตรวจสอบระบบใช้เพชรเสริมโชค เลื่อนขั้น B -> A และ A -> S 】');

// 6.1 เลื่อนขั้น B -> A
mockSave.inventory.gold = 50000;
mockSave.inventory.crystals = 500;
mockSave.inventory.blueprints['bp_necklace_b'] = 2;
mockSave.inventory.accessoryShards['shard_accessory_b'] = 50;

const gemsBefore = mockSave.inventory.crystals;
const upgradeResBtoA = craftingManager.craft('recipe_necklace_b', mockSave, {
  useGems: true,
  forceUpgradeSuccess: true,
});
assert(upgradeResBtoA.success, 'คราฟท์พร้อมใช้เพชรสำเร็จ');
assert(upgradeResBtoA.isUpgraded === true, 'ผลลัพธ์ได้รับการเลื่อนขั้นเกรด (isUpgraded: true)');
assert(upgradeResBtoA.craftedItem?.rarity === 'A', 'ไอเทมที่ได้รับเลื่อนระดับเป็น Rank A!');
assert(mockSave.inventory.crystals === gemsBefore - 30, 'หัก 30 Crystals สำหรับสูตรระดับ B');

// 6.2 เลื่อนขั้น A -> S
mockSave.inventory.blueprints['bp_ring_a'] = 2;
mockSave.inventory.accessoryShards['shard_accessory_a'] = 50;
const gemsBeforeA = mockSave.inventory.crystals;

const upgradeResAtoS = craftingManager.craft('recipe_ring_a', mockSave, {
  useGems: true,
  forceUpgradeSuccess: true,
});
assert(upgradeResAtoS.success, 'คราฟท์สูตร A พร้อมใช้เพชรสำเร็จ');
assert(upgradeResAtoS.isUpgraded === true, 'ผลลัพธ์ได้รับการเลื่อนขั้นเกรด');
assert(upgradeResAtoS.craftedItem?.rarity === 'S', 'ไอเทมที่ได้รับเลื่อนระดับเป็น Rank S!');
assert(mockSave.inventory.crystals === gemsBeforeA - 60, 'หัก 60 Crystals สำหรับสูตรระดับ A');

// ============================================================================
// 7. ตรวจสอบระบบคืนใบคราฟท์ขณะคราฟท์ (Blueprint Refund Policy)
// ============================================================================
console.log('\n【 7. ตรวจสอบระบบคืนใบคราฟท์ขณะคราฟท์ (Blueprint Refund Policy) 】');

mockSave.inventory.blueprints['bp_bracelet_s'] = 1;
mockSave.inventory.accessoryShards['shard_accessory_s'] = 50;

const craftWithRefund = craftingManager.craft('recipe_bracelet_s', mockSave, {
  forceBlueprintRefund: true,
});
assert(craftWithRefund.success, 'คราฟท์สำเร็จ');
assert(craftWithRefund.blueprintRefunded === true, 'ตรวจพบสถานะได้รับใบคราฟท์คืน (blueprintRefunded: true)');
assert(mockSave.inventory.blueprints['bp_bracelet_s'] === 1, 'จำนวนใบคราฟท์ไม่ลดลง (คงเหลือ 1 ใบ)');
assert(craftWithRefund.message.includes('ใบคราฟท์ไม่สูญสลาย'), 'ข้อความแจ้งเตือนระบุว่าใบคราฟท์ไม่สูญสลาย');

// ============================================================================
// 8. ตรวจสอบการย่อยสลายคืนเศษวัตถุดิบและกู้คืนใบคราฟท์ (Salvage Integration)
// ============================================================================
console.log('\n【 8. ตรวจสอบการย่อยสลายคืนเศษวัตถุดิบและกู้คืนใบคราฟท์ (Salvage Integration) 】');

// สร้างไอเทมทดสอบย่อย
const itemToSalvage = craftRes.craftedItem!;
const shardsBBefore = mockSave.inventory.accessoryShards['shard_accessory_b'] || 0;
const bpBBefore = mockSave.inventory.blueprints['bp_bracelet_b'] || 0;

const salvageRes = equipmentManager.salvageAccessory(itemToSalvage.instanceId, mockSave, {
  forceBlueprintRefund: true,
});
assert(salvageRes.success, 'ย่อยสลายไอเทมสำเร็จ');
assert(salvageRes.yielded?.shards !== undefined, 'ได้รับเศษวัตถุดิบคืนจากการย่อย');
assert(salvageRes.yielded?.shards?.shardId === 'shard_accessory_b', 'ประเภทเศษวัตถุดิบตรงกับเกรด B');
assert((mockSave.inventory.accessoryShards['shard_accessory_b'] || 0) > shardsBBefore, 'เศษวัตถุดิบในเซฟเพิ่มขึ้น');
assert(salvageRes.yielded?.refundedBlueprintId === 'bp_bracelet_b', 'กู้คืนใบคราฟท์กำไล B สำเร็จ');
assert((mockSave.inventory.blueprints['bp_bracelet_b'] || 0) > bpBBefore, 'ใบคราฟท์ในเซฟเพิ่มขึ้นจากการกู้คืน');
assert(salvageRes.message.includes('เศษวัตถุดิบ'), 'ข้อความระบุจำนวนเศษวัตถุดิบที่ได้รับ');
assert(salvageRes.message.includes('กู้คืนใบคราฟท์'), 'ข้อความระบุว่ากู้คืนใบคราฟท์สำเร็จ');

// ============================================================================
// 9. ตรวจสอบการผสานเข้ากับ StorageManager และ SaveManager
// ============================================================================
console.log('\n【 9. ตรวจสอบการผสานเข้ากับ StorageManager และ SaveManager 】');

const materials = storageManager.getMaterialsList(mockSave);
const bpMaterials = materials.filter(m => m.category === 'ใบคราฟท์');
const shardMaterials = materials.filter(m => m.category === 'เศษวัตถุดิบ');

assert(bpMaterials.length === 12, `Storage Vault แสดงใบคราฟท์ครบ 12 ชนิด (พบ ${bpMaterials.length})`);
assert(shardMaterials.length === 3, `Storage Vault แสดงเศษวัตถุดิบครบ 3 ชนิด (พบ ${shardMaterials.length})`);

// ทดสอบคราฟท์ระดับ SS (bp_bracelet_ss)
mockSave.inventory.blueprints['bp_bracelet_ss'] = 1;
mockSave.inventory.accessoryShards['shard_accessory_s'] = 80;
mockSave.inventory.gold = 20000;
const craftSSRes = craftingManager.craft('recipe_bracelet_ss', mockSave, { forceBlueprintRefund: false });
assert(craftSSRes.success, 'คราฟท์ปลอกแขนระดับ SS สำเร็จ');
assert(craftSSRes.craftedItem?.rarity === 'SS', `ได้รับเครื่องประดับระดับ SS จริง (${craftSSRes.craftedItem?.name})`);

// ทดสอบเมธอดของ SaveManager
saveManager.addBlueprint('bp_ring_s', 2);
assert((saveManager.getData().inventory.blueprints?.['bp_ring_s'] || 0) >= 2, 'SaveManager.addBlueprint เพิ่มใบคราฟท์สำเร็จ');

saveManager.addAccessoryShard('shard_accessory_s', 15);
assert((saveManager.getData().inventory.accessoryShards?.['shard_accessory_s'] || 0) >= 15, 'SaveManager.addAccessoryShard เพิ่มเศษสำเร็จ');

console.log('\n' + '='.repeat(70));
console.log('  🎉 ผลการทดสอบ Phase 2: Blueprints, Shards & Recipe Engine ผ่าน 100%!');
console.log('='.repeat(70));

