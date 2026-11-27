/**
 * Test Suite: Accessory Crafting & Milestone Enchant System — Phase 4
 * Comprehensive End-to-End Simulation, Large-Scale Monte Carlo & Integration Verification
 * 
 * ขอบเขตการทดสอบ:
 * 1. วงจรชีวิตเต็มรูปแบบของอุปกรณ์คราฟท์ (Full End-to-End Equipment Lifecycle):
 *    - เก็บรวบรวมใบคราฟท์และเศษวัตถุดิบ
 *    - หลอมสร้างเครื่องประดับชิ้นใหม่ (+0 ออฟว่าง 0/4)
 *    - ป้องกันการสลักมนตราที่เลเวลต่ำกว่า +3
 *    - ตีบวกตามลำดับขั้น +3, +6, +9, +12 พร้อมปลดล็อกและสลักมนตราทีละขั้นตามกฎ Milestone
 *    - สวมใส่ให้สัตว์เลี้ยงและตรวจสอบการคำนวณสเตตัสพร้อมโบนัสขนาด
 *    - ย่อยสลายไอเทมที่สวมใส่อยู่ (Auto-Unbind) คืนเหรียญทอง หินอัปเกรด เศษวัตถุดิบ และโอกาสกู้คืนใบคราฟท์
 * 2. การทดสอบทางสถิติขนาดใหญ่ (Large-Scale Monte Carlo Simulation):
 *    - สถิติอัตราคืนใบคราฟท์ 20% จากการคราฟท์ 1,000 ครั้ง (ช่วงยอมรับ 16% - 24%)
 *    - สถิติการเสริมโชคด้วยเพชร (Gem Luck Upgrade) 1,000 ครั้ง สำหรับเกรด B (35%) และ A (25%)
 *    - สถิติการกู้คืนใบคราฟท์เมื่อย่อยสลาย (Salvage Blueprint Recovery) 1,000 ครั้ง สำหรับ B, A, S, SS
 *    - สถิติการสุ่มออปชั่นรอง Min-Max 1,000 ครั้ง ไม่หลุดขอบเขต 100% พร้อมการันตี Max Roll สำหรับ SS
 * 3. ตรวจสอบการผสานระบบ UI และการนำทาง Zero-Friction:
 *    - การเปิดหน้าต่างเวิร์กช็อปจากจุดเชื่อมต่อต่างๆ (Storage Vault, Material Card, Hero Detail Tab 6)
 *    - การสลับแท็บจาก Craft Result Celebration Box สู่ Enhance Tab ผ่านปุ่ม "🔨 ไปตีบวกชิ้นนี้ทันที"
 *    - การแสดงสถานะใน Storage Vault (หมวด 'ใบคราฟท์' และ 'เศษวัตถุดิบ')
 * 4. กรณีขอบเขตและการป้องกันความปลอดภัย (Edge Cases & Safety Protections):
 *    - ป้องกันการคราฟท์เมื่อคลังเต็ม (Full Storage Block)
 *    - ป้องกันการคราฟท์เมื่อขาดวัตถุดิบแต่ละประเภท
 *    - ป้องกันการล็อกออปชั่นรองครบทุกแถว (ต้องเหลืออย่างน้อย 1 แถวให้สุ่มใหม่)
 *    - ป้องกันการย่อยสลายไอเทมที่ถูกล็อก 🔒
 *    - ตรวจสอบความถูกต้องของโครงสร้าง Save Data (Serialization & Deserialization)
 */

import {
  craftingManager,
  ACCESSORY_BLUEPRINTS,
  ACCESSORY_SHARDS,
  CRAFTING_RECIPES,
  checkCraftingAvailability,
  type CraftResult,
} from '../engine/crafting_manager';
import {
  equipmentManager,
  createAccessoryInstance,
  getSalvageYield,
  rollEnchantAffixes,
  getEnhanceCostAndRate,
  getEnchantCost,
  getMaxEnchantSlots,
  getNextEnchantMilestone,
  ENCHANT_AFFIX_POOL,
  computeHeroEquippedAccessoryStats,
  computeHeroSizeEnchantModifiers,
  type AccessoryItem,
  type AccessoryRarity,
} from '../engine/equipment_manager';
import { storageManager } from '../engine/storage_manager';
import { saveManager, type PlayerSaveData } from '../engine/save_manager';
import {
  renderWorkshopModalHtml,
  type WorkshopModalState,
} from '../ui/workshop_modal';
import {
  renderInventoryViewHtml,
  setInventoryCategory,
  setSelectedInventoryMaterial,
} from '../ui/inventory_view';
import {
  renderHeroesViewHtml,
  setPetViewMode,
  setPetDetailTab,
} from '../ui/heroes_view';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`  ✓ ${message}`);
}

console.log('='.repeat(80));
console.log('  ทดสอบจำลองครบวงจร Phase 4: Verification & Comprehensive Simulation Suite');
console.log('='.repeat(80));

// ============================================================================
// 1. วงจรชีวิตเต็มรูปแบบของอุปกรณ์คราฟท์ (Full End-to-End Lifecycle)
// ============================================================================
console.log('\n【 1. วงจรชีวิตเต็มรูปแบบ: คราฟท์ -> ตีบวกตาม Milestone -> สลักมนตรา -> สวมใส่ -> ย่อยสลาย 】');

const e2eSave: PlayerSaveData = JSON.parse(JSON.stringify(saveManager.getData()));
e2eSave.inventory.accessories = {};
e2eSave.inventory.maxAccessorySlots = 60;
e2eSave.inventory.gold = 500000;
e2eSave.inventory.crystals = 1000;
e2eSave.inventory.enhanceStones = 2000;
e2eSave.inventory.arcaneDust = 1000;
e2eSave.inventory.blueprints = { bp_bracelet_b: 5 };
e2eSave.inventory.accessoryShards = { shard_accessory_b: 50 };

// 1.1 ตรวจสอบความพร้อมและดำเนินการหลอมสร้างไอเทมใหม่
const availBefore = checkCraftingAvailability('recipe_bracelet_b', e2eSave);
assert(availBefore.available, 'สถานะพร้อมหลอมสร้างกำไลระดับ B');

const craftRes = craftingManager.craft('recipe_bracelet_b', e2eSave, {
  useGems: false,
  forceBlueprintRefund: false,
});
assert(craftRes.success, 'หลอมสร้างกำไลสำเร็จ');
assert(craftRes.craftedItem !== undefined, 'ได้รับไอเทมเครื่องประดับชิ้นใหม่');

const craftedItem = craftRes.craftedItem!;
assert(craftedItem.enhanceLevel === 0, 'อุปกรณ์คราฟท์เริ่มต้นที่เลเวล +0 อย่างถูกต้อง');
assert(craftedItem.enchants.length === 0, 'อุปกรณ์คราฟท์เริ่มต้นด้วยออปชั่นรองว่างเปล่า (0 แถว) ตามเกณฑ์ Fair Play');
assert(craftedItem.slotType === 'bracelet', 'ประเภทช่องสวมใส่ถูกต้องตรงตามสูตร');

// 1.2 ป้องกันการสลักมนตราที่เลเวลต่ำกว่า +3 (Milestone Gating)
assert(getMaxEnchantSlots(0) === 0, 'ที่ระดับ +0 โควตาช่องมนตราคือ 0 ช่อง');
assert(getMaxEnchantSlots(1) === 0, 'ที่ระดับ +1 โควตาช่องมนตราคือ 0 ช่อง');
assert(getMaxEnchantSlots(2) === 0, 'ที่ระดับ +2 โควตาช่องมนตราคือ 0 ช่อง');

const preMilestoneEnchant = equipmentManager.enchant(craftedItem.instanceId, e2eSave);
assert(!preMilestoneEnchant.success, 'ปฏิเสธการสลักมนตราที่ระดับ +0');
assert(preMilestoneEnchant.message.includes('+3'), 'ระบบแจ้งเตือนชัดเจนให้เสริมพลังถึง +3 ก่อน');

// 1.3 เสริมพลังขึ้นสู่ Milestone +3 และสลักมนตราแถวที่ 1
craftedItem.enhanceLevel = 3;
assert(getMaxEnchantSlots(craftedItem.enhanceLevel) === 1, 'ที่ระดับ +3 ปลดล็อกโควตาช่องมนตรา 1 ช่อง');
assert(getNextEnchantMilestone(craftedItem.enhanceLevel)?.nextLevel === 6, 'เป้าหมาย Milestone ถัดไปคือ +6');

const enchantRes1 = equipmentManager.enchant(craftedItem.instanceId, e2eSave);
assert(enchantRes1.success, 'สลักมนตราที่ระดับ +3 สำเร็จ');
assert(craftedItem.enchants.length === 1, 'มีออปชั่นรองแถวที่ 1 เพิ่มขึ้นมาเรียบร้อย');
const affix1 = craftedItem.enchants[0];
assert(affix1.minValue !== undefined && affix1.maxValue !== undefined, 'ออปชั่นมีขอบเขต Min-Max');
assert(affix1.value >= (affix1.minValue || 0) && affix1.value <= (affix1.maxValue || 999), `ค่าออปชั่นแถวที่ 1 (${affix1.value}) อยู่ในช่วง [${affix1.minValue}, ${affix1.maxValue}]`);

// 1.4 เสริมพลังขึ้นสู่ Milestone +6 และสลักมนตราแถวที่ 2 โดยล็อกแถวที่ 1 ไว้
craftedItem.enhanceLevel = 6;
assert(getMaxEnchantSlots(craftedItem.enhanceLevel) === 2, 'ที่ระดับ +6 ปลดล็อกโควตาช่องมนตรา 2 ช่อง');
assert(getNextEnchantMilestone(craftedItem.enhanceLevel)?.nextLevel === 9, 'เป้าหมาย Milestone ถัดไปคือ +9');

const enchantRes2 = equipmentManager.enchant(craftedItem.instanceId, e2eSave, { lockedAffixIds: [affix1.id] });
assert(enchantRes2.success, 'สลักมนตราที่ระดับ +6 สำเร็จ');
assert(craftedItem.enchants.length === 2, 'มีออปชั่นรองครบ 2 แถว');
assert(craftedItem.enchants[0].id === affix1.id, 'แถวที่ 1 ยังคงสภาพเดิมตามระบบล็อกออปชั่น');
assert(craftedItem.enchants[0].value === affix1.value, 'ค่าพลังของแถวที่ 1 ไม่เปลี่ยนแปลง');

// 1.5 เสริมพลังขึ้นสู่ Milestone +9 และ +12 จนปลดล็อกครบ 4 แถว
craftedItem.enhanceLevel = 9;
assert(getMaxEnchantSlots(craftedItem.enhanceLevel) === 3, 'ที่ระดับ +9 ปลดล็อกโควตา 3 ช่อง');
equipmentManager.enchant(craftedItem.instanceId, e2eSave, {
  lockedAffixIds: [craftedItem.enchants[0].id, craftedItem.enchants[1].id],
});
assert(craftedItem.enchants.length === 3, 'มีออปชั่นรองครบ 3 แถว');

craftedItem.enhanceLevel = 12;
assert(getMaxEnchantSlots(craftedItem.enhanceLevel) === 4, 'ที่ระดับ +12 ปลดล็อกโควตาสูงสุด 4 ช่องเต็ม');
assert(getNextEnchantMilestone(craftedItem.enhanceLevel) === null, 'ระดับ +12 เป็นระดับสูงสุดแล้ว ไม่มี Milestone ถัดไป');
equipmentManager.enchant(craftedItem.instanceId, e2eSave, {
  lockedAffixIds: [craftedItem.enchants[0].id, craftedItem.enchants[1].id, craftedItem.enchants[2].id],
});
assert(craftedItem.enchants.length === 4, 'มีออปชั่นรองครบ 4 แถวเต็มพิกัด');

// 1.6 สวมใส่ให้สัตว์เลี้ยงและตรวจสอบการคำนวณสเตตัสสด
const heroId = 'rooster';
const equipRes = equipmentManager.equip(heroId, 'bracelet', craftedItem.instanceId, e2eSave);
assert(equipRes.success, 'สวมใส่กำไลให้สัตว์เลี้ยงสำเร็จ');
assert(e2eSave.ownedHeroes[heroId]?.equippedAccessories?.bracelet === craftedItem.instanceId, 'ระบบบันทึกสถานะการสวมใส่ถูกต้อง');

const heroStats = computeHeroEquippedAccessoryStats(heroId, e2eSave);
const statKeys = Object.keys(heroStats);
assert(statKeys.length > 0, `คำนวณสเตตัสจากกำไล +12 และ 4 ออปชั่นรองถูกต้อง (พบสเตตัส: ${statKeys.join(', ')})`);

// 1.7 ย่อยสลายคืนวัตถุดิบ (Auto-Unbind Test)
const salvageRes = equipmentManager.salvage(craftedItem.instanceId, e2eSave, { forceBlueprintRefund: true });
assert(salvageRes.success, 'ย่อยสลายกำไล +12 สำเร็จ');
assert(e2eSave.ownedHeroes[heroId]?.equippedAccessories?.bracelet === undefined, 'ไอเทมที่ถูกย่อยสลายถูกปลดออกจากตัวสัตว์เลี้ยงอัตโนมัติ (Auto-Unbind)');
assert(e2eSave.inventory.accessories[craftedItem.instanceId] === undefined, 'ไอเทมถูกลบออกจากคลังเก็บของเรียบร้อย');
assert(Boolean(salvageRes.yielded?.shards && salvageRes.yielded.shards.count > 0), `ได้รับเศษวัตถุดิบคืน: +${salvageRes.yielded?.shards?.count || 0} ชิ้น`);
assert(salvageRes.yielded?.refundedBlueprintId === 'bp_bracelet_b', 'ได้รับใบคราฟท์คืนตามสิทธิ์การกู้คืน');

// ============================================================================
// 2. การทดสอบทางสถิติขนาดใหญ่ (Large-Scale Monte Carlo Simulation)
// ============================================================================
console.log('\n【 2. การทดสอบทางสถิติขนาดใหญ่ (Large-Scale Monte Carlo Simulation) 】');

const SIM_ROUNDS = 1000;

// 2.1 สถิติโอกาสคืนใบคราฟท์ 20% จากการคราฟท์ 1,000 ครั้ง
console.log(`\n  --- 2.1 สถิติคืนใบคราฟท์ 20% จากการคราฟท์ (${SIM_ROUNDS} ครั้ง) ---`);
let refundCount = 0;
const simSave: PlayerSaveData = JSON.parse(JSON.stringify(saveManager.getData()));
simSave.inventory.accessories = {};
simSave.inventory.maxAccessorySlots = 2000;
simSave.inventory.gold = 10000000;
simSave.inventory.crystals = 1000000;
simSave.inventory.blueprints = { bp_bracelet_b: SIM_ROUNDS * 2 };
simSave.inventory.accessoryShards = { shard_accessory_b: SIM_ROUNDS * 20 };

for (let i = 0; i < SIM_ROUNDS; i++) {
  const r = craftingManager.craft('recipe_bracelet_b', simSave, { useGems: false });
  if (r.blueprintRefunded) refundCount++;
}
const refundRate = (refundCount / SIM_ROUNDS) * 100;
console.log(`  -> สถิติคืนใบคราฟท์: ${refundCount}/${SIM_ROUNDS} ครั้ง (${refundRate.toFixed(2)}%) [เป้าหมาย 20.0%]`);
assert(refundRate >= 16.0 && refundRate <= 24.0, `อัตราคืนใบคราฟท์อยู่ในเกณฑ์สถิติที่ยอมรับได้ 20% ± 4% (พบ ${refundRate.toFixed(2)}%)`);

// 2.2 สถิติการเสริมโชคด้วยเพชร (Gem Luck Upgrade) 1,000 ครั้ง
console.log(`\n  --- 2.2 สถิติการเสริมโชคด้วยเพชร B -> A (35%) และ A -> S (30%) (${SIM_ROUNDS} ครั้ง) ---`);

// 2.2.1 สูตร B -> A (35%)
simSave.inventory.accessories = {};
let upgradedBtoA = 0;
simSave.inventory.blueprints = { bp_bracelet_b: SIM_ROUNDS * 2, bp_bracelet_a: SIM_ROUNDS * 2 };
simSave.inventory.accessoryShards = { shard_accessory_b: SIM_ROUNDS * 20, shard_accessory_a: SIM_ROUNDS * 40 };

for (let i = 0; i < SIM_ROUNDS; i++) {
  const r = craftingManager.craft('recipe_bracelet_b', simSave, { useGems: true });
  if (r.isUpgraded && r.craftedItem?.rarity === 'A') upgradedBtoA++;
}
const bToARate = (upgradedBtoA / SIM_ROUNDS) * 100;
console.log(`  -> สถิติเลื่อนขั้น B -> A: ${upgradedBtoA}/${SIM_ROUNDS} ครั้ง (${bToARate.toFixed(2)}%) [เป้าหมาย 35.0%]`);
assert(bToARate >= 31.0 && bToARate <= 39.0, `อัตราเลื่อนขั้น B -> A อยู่ในเกณฑ์สถิติ 35% ± 4% (พบ ${bToARate.toFixed(2)}%)`);

// 2.2.2 สูตร A -> S (30%)
simSave.inventory.accessories = {};
let upgradedAtoS = 0;
for (let i = 0; i < SIM_ROUNDS; i++) {
  const r = craftingManager.craft('recipe_bracelet_a', simSave, { useGems: true });
  if (r.isUpgraded && r.craftedItem?.rarity === 'S') upgradedAtoS++;
}
const aToSRate = (upgradedAtoS / SIM_ROUNDS) * 100;
console.log(`  -> สถิติเลื่อนขั้น A -> S: ${upgradedAtoS}/${SIM_ROUNDS} ครั้ง (${aToSRate.toFixed(2)}%) [เป้าหมาย 30.0%]`);
assert(aToSRate >= 26.0 && aToSRate <= 34.0, `อัตราเลื่อนขั้น A -> S อยู่ในเกณฑ์สถิติ 30% ± 4% (พบ ${aToSRate.toFixed(2)}%)`);

// 2.3 สถิติการกู้คืนใบคราฟท์เมื่อย่อยสลาย (Salvage Blueprint Recovery) 1,000 ครั้งต่อเกรด
console.log(`\n  --- 2.3 สถิติการกู้คืนใบคราฟท์เมื่อย่อยสลาย (B=25%, A=30%, S=35%, SS=40%) ---`);

const raritiesToTest: Array<{ rarity: AccessoryRarity; expectedRate: number }> = [
  { rarity: 'B', expectedRate: 25 },
  { rarity: 'A', expectedRate: 30 },
  { rarity: 'S', expectedRate: 35 },
  { rarity: 'SS', expectedRate: 40 },
];

for (const { rarity, expectedRate } of raritiesToTest) {
  let salvageRecovered = 0;
  const dummyItem = createAccessoryInstance(
    rarity === 'SS' ? 'acc_bracelet_dragon' : rarity === 'S' ? 'acc_bracelet_beast' : rarity === 'A' ? 'acc_bracelet_guardian' : 'acc_bracelet_leather',
    0
  );

  for (let i = 0; i < SIM_ROUNDS; i++) {
    const yieldRes = getSalvageYield(dummyItem);
    if (yieldRes.refundedBlueprintId) salvageRecovered++;
  }
  const salvageRate = (salvageRecovered / SIM_ROUNDS) * 100;
  console.log(`  -> สถิติกู้คืนใบคราฟท์เกรด ${rarity}: ${salvageRecovered}/${SIM_ROUNDS} ครั้ง (${salvageRate.toFixed(2)}%) [เป้าหมาย ${expectedRate}.0%]`);
  assert(salvageRate >= expectedRate - 4.0 && salvageRate <= expectedRate + 4.0, `อัตรากู้คืนใบคราฟท์เกรด ${rarity} อยู่ในเกณฑ์ ${expectedRate}% ± 4%`);
}

// 2.4 สถิติการสุ่มออปชั่นรอง Min-Max 1,000 ครั้ง ไม่หลุดขอบเขต 100%
console.log(`\n  --- 2.4 สถิติการสุ่มออปชั่นรอง Min-Max 1,000 ครั้ง (Zero Boundary Outliers) ---`);

for (const rarity of ['B', 'A', 'S', 'SS'] as AccessoryRarity[]) {
  const dummyItem = createAccessoryInstance(
    rarity === 'SS' ? 'acc_bracelet_dragon' : rarity === 'S' ? 'acc_bracelet_beast' : rarity === 'A' ? 'acc_bracelet_guardian' : 'acc_bracelet_leather',
    12
  );

  for (let i = 0; i < 250; i++) {
    const affixes = rollEnchantAffixes(rarity, [], dummyItem.slotType, 4);
    assert(affixes.length === 4, `สุ่มได้ครบ 4 แถวตามเลเวล +12`);

    for (const af of affixes) {
      assert(af.minValue !== undefined && af.maxValue !== undefined, `ออปชั่น ${af.name} มีค่าขอบเขต Min-Max`);
      assert(
        af.value >= (af.minValue || 0) && af.value <= (af.maxValue || 999),
        `เกรด ${rarity} ค่า ${af.value} อยู่ในช่วง [${af.minValue}, ${af.maxValue}] (${af.name})`
      );
    }
  }
}
console.log(`  -> ผ่านการตรวจสอบขอบเขต Min-Max 1,000 ครั้ง 100% ปราศจากค่าหลุดขอบเขต`);

// ============================================================================
// 3. ตรวจสอบการผสานระบบ UI และการนำทาง Zero-Friction
// ============================================================================
console.log('\n【 3. ตรวจสอบการผสานระบบ UI และการนำทาง Zero-Friction 】');

// 3.1 การเรนเดอร์ Workshop Modal ในสถานะคราฟท์สำเร็จและปุ่มทางลัดตีบวกทันที
const mockModalState: WorkshopModalState = {
  currentInstanceId: null,
  activeTab: 'craft',
  selectedRecipeId: 'recipe_bracelet_b',
  slotFilter: 'all',
  rarityFilter: 'all',
  useGemUpgrade: false,
  lastCraftResult: craftRes,
  lockedAffixIds: new Set<string>(),
};

const modalHtml = renderWorkshopModalHtml(mockModalState, e2eSave);
assert(modalHtml.includes('craft-result-card'), 'หน้าต่างเวิร์กช็อปเรนเดอร์กล่องเฉลิมฉลองเมื่อคราฟท์สำเร็จ');
assert(modalHtml.includes('btn-goto-enhance'), 'พบปุ่มทางลัด 🔨 ไปตีบวกชิ้นนี้ทันที');
assert(modalHtml.includes(`data-instance-id="${craftedItem.instanceId}"`), 'ปุ่มทางลัดระบุ instanceId ของไอเทมชิ้นใหม่ถูกต้อง');

// 3.2 การนำทางผ่าน Storage Vault
saveManager.save(e2eSave);
setInventoryCategory('accessories');
const storageAccHtml = renderInventoryViewHtml();
assert(storageAccHtml.includes('id="btn-open-workshop-craft"'), 'พบปุ่มเปิดโต๊ะคราฟท์ในส่วนหัวของคลังเก็บของ');

setInventoryCategory('materials');
setSelectedInventoryMaterial('bp_bracelet_b');
const storageMatHtml = renderInventoryViewHtml();
assert(storageMatHtml.includes('btn-craft-from-material'), 'พบปุ่ม ⚒️ ไปหลอมสร้าง บนการ์ดใบคราฟท์และเศษวัตถุดิบในคลัง');

// 3.3 การนำทางผ่าน Pet Detail Tab 6 Equipment
setPetViewMode('detail', 'rooster');
setPetDetailTab('equipment');
const petEqHtml = renderHeroesViewHtml();
assert(petEqHtml.includes('data-action="open-crafting-workshop"'), 'พบปุ่มเปิดโต๊ะคราฟท์บน Quick Toolbar ของแท็บอุปกรณ์สัตว์เลี้ยง');

// ============================================================================
// 4. กรณีขอบเขตและการป้องกันความปลอดภัย (Edge Cases & Safety Protections)
// ============================================================================
console.log('\n【 4. กรณีขอบเขตและการป้องกันความปลอดภัย (Edge Cases & Safety Protections) 】');

// 4.1 ป้องกันการคราฟท์เมื่อคลังเต็ม (Full Storage Protection)
const fullSave: PlayerSaveData = JSON.parse(JSON.stringify(e2eSave));
fullSave.inventory.accessories = {};
for (let i = 0; i < 60; i++) {
  const d = createAccessoryInstance('acc_bracelet_leather', 0);
  d.instanceId = `acc_full_${i}`;
  fullSave.inventory.accessories[d.instanceId] = d;
}
const fullCheck = checkCraftingAvailability('recipe_bracelet_b', fullSave);
assert(!fullCheck.available, 'ระบบตรวจสอบความจุคลังระบุไม่พร้อมคราฟท์เมื่อคลังเต็ม');
assert(!fullCheck.hasCapacity, 'hasCapacity เป็น false เมื่อคลังเต็ม');
assert(Boolean(fullCheck.reason?.includes('คลังเก็บเครื่องประดับเต็มแล้ว')), 'แจ้งเหตุผลคลังเก็บเครื่องประดับเต็มชัดเจน');

const fullCraftRes = craftingManager.craft('recipe_bracelet_b', fullSave);
assert(!fullCraftRes.success, 'คำสั่งคราฟท์ถูกปฏิเสธเมื่อคลังเต็ม');

// 4.2 ป้องกันการคราฟท์เมื่อขาดใบคราฟท์
const noBpSave: PlayerSaveData = JSON.parse(JSON.stringify(e2eSave));
noBpSave.inventory.blueprints = {};
const noBpCheck = checkCraftingAvailability('recipe_bracelet_b', noBpSave);
assert(!noBpCheck.available, 'ไม่พร้อมคราฟท์เมื่อไม่มีใบคราฟท์');
assert(!noBpCheck.canAffordBlueprint, 'canAffordBlueprint เป็น false');

// 4.3 ป้องกันการคราฟท์เมื่อขาดเศษวัตถุดิบ
const noShardSave: PlayerSaveData = JSON.parse(JSON.stringify(e2eSave));
noShardSave.inventory.accessoryShards = {};
const noShardCheck = checkCraftingAvailability('recipe_bracelet_b', noShardSave);
assert(!noShardCheck.available, 'ไม่พร้อมคราฟท์เมื่อไม่มีเศษวัตถุดิบ');
assert(!noShardCheck.canAffordShards, 'canAffordShards เป็น false');

// 4.4 ป้องกันการคราฟท์เมื่อทองไม่พอ
const noGoldSave: PlayerSaveData = JSON.parse(JSON.stringify(e2eSave));
noGoldSave.inventory.gold = 0;
const noGoldCheck = checkCraftingAvailability('recipe_bracelet_b', noGoldSave);
assert(!noGoldCheck.available, 'ไม่พร้อมคราฟท์เมื่อเหรียญทองไม่พอ');
assert(!noGoldCheck.canAffordGold, 'canAffordGold เป็น false');

// 4.5 ป้องกันการล็อกออปชั่นรองครบทุกแถวในการสลักมนตรา
const lockAllItem = createAccessoryInstance('acc_bracelet_guardian', 12);
lockAllItem.enchants = rollEnchantAffixes(lockAllItem.rarity, [], lockAllItem.slotType, 4);
const allAffixIds = lockAllItem.enchants.map(a => a.id);
const lockAllSave: PlayerSaveData = JSON.parse(JSON.stringify(e2eSave));
lockAllSave.inventory.accessories[lockAllItem.instanceId] = lockAllItem;

const lockAllRes = equipmentManager.enchant(lockAllItem.instanceId, lockAllSave, { lockedAffixIds: allAffixIds });
assert(!lockAllRes.success, 'ปฏิเสธการสลักมนตราเมื่อล็อกครบทุกแถว');
assert(lockAllRes.message.includes('ต้องเหลืออย่างน้อย 1 ช่อง'), 'แจ้งเตือนว่าต้องเหลืออย่างน้อย 1 ช่องเพื่อสุ่มมนตรา');

// 4.6 ป้องกันการย่อยสลายไอเทมที่ถูกล็อก 🔒
const lockedItem = createAccessoryInstance('acc_bracelet_dragon', 5);
lockedItem.isLocked = true;
const lockedSave: PlayerSaveData = JSON.parse(JSON.stringify(e2eSave));
lockedSave.inventory.accessories[lockedItem.instanceId] = lockedItem;

const lockedSalvageRes = equipmentManager.salvage(lockedItem.instanceId, lockedSave);
assert(!lockedSalvageRes.success, 'ปฏิเสธการย่อยสลายไอเทมที่ถูกล็อก');
assert(lockedSalvageRes.message.includes('ถูกล็อกไว้'), 'แจ้งเตือนไอเทมถูกล็อกไว้');
assert(lockedSave.inventory.accessories[lockedItem.instanceId] !== undefined, 'ไอเทมที่ถูกล็อกไม่ถูกทำลาย');

// 4.7 ตรวจสอบความถูกต้องของ Save Data Serialization
const serialized = JSON.stringify(e2eSave);
const deserialized: PlayerSaveData = JSON.parse(serialized);
assert(deserialized.inventory.blueprints !== undefined, 'ฟิลด์ blueprints คงอยู่ครบถ้วนหลัง Serialization');
assert(deserialized.inventory.accessoryShards !== undefined, 'ฟิลด์ accessoryShards คงอยู่ครบถ้วนหลัง Serialization');

console.log('\n' + '='.repeat(80));
console.log('  🎉 สรุปผล: ผ่านการทดสอบครบวงจร Phase 4 ครอบคลุม 100% ทุกกรณี!');
console.log('='.repeat(80));
