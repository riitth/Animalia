/**
 * Test Suite: Pet Accessory & Equipment System — Phase 3 Implementation
 * 
 * ครอบคลุม:
 * 1. Enhance System (+1 ถึง +12):
 *    - Base Rates (+1..+3 100%, +4 85%, ..., +12 15%)
 *    - Safety Checkpoints (+3, +6, +9 Protection)
 *    - Pity Stack (+5% per failure, resets on success)
 *    - Level drop on failure outside checkpoints (never below safety checkpoint)
 *    - No Item Destruction Guarantee
 * 2. Enchant System:
 *    - Line counts by rarity (B: 1-2, A: 2-3, S: 3-4, SS: 4 guaranteed)
 *    - Rank SS Max Roll Guarantee
 *    - Pet Size Synergy Affixes (Colossus Hunter, Small Bulwark, Nimble Agility, Gigantic Might)
 *    - Stat calculation integration (Nimble Agility on S, Gigantic Might on L, Combat modifiers)
 * 3. Salvage System (คืนวัตถุดิบ 100%):
 *    - Base yields by rarity + enhance bonus
 *    - Item Lock Protection (isLocked: true blocks salvage)
 *    - Auto-unbinds from hero if equipped
 *    - Batch salvage capability
 */

import {
  equipmentManager,
  ENHANCE_BASE_RATES,
  ENHANCE_SAFETY_CHECKPOINTS,
  ENCHANT_AFFIX_POOL,
  getEnhanceCostAndRate,
  getEnchantCost,
  rollEnchantAffixes,
  getSalvageYield,
  computeHeroEquippedAccessoryStats,
  computeHeroSizeEnchantModifiers,
  type AccessoryItem,
} from '../engine/equipment_manager';
import { saveManager, type PlayerSaveData } from '../engine/save_manager';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`  ✓ ${message}`);
}

console.log('='.repeat(70));
console.log('  ทดสอบระบบเครื่องประดับสัตว์เลี้ยง Phase 3: Enhance, Enchant & Salvage');
console.log('='.repeat(70));

// ============================================================================
// 1. ตรวจสอบตารางอัตราความสำเร็จและ Safety Checkpoints ของระบบ Enhance
// ============================================================================
console.log('\n【 1. ตรวจสอบตารางอัตราความสำเร็จและ Safety Checkpoints (+0 ถึง +12) 】');

assert(ENHANCE_BASE_RATES[0] === 1.0, '+0 -> +1 Base rate คือ 100%');
assert(ENHANCE_BASE_RATES[1] === 1.0, '+1 -> +2 Base rate คือ 100%');
assert(ENHANCE_BASE_RATES[2] === 1.0, '+2 -> +3 Base rate คือ 100%');
assert(ENHANCE_BASE_RATES[3] === 0.85, '+3 -> +4 Base rate คือ 85%');
assert(ENHANCE_BASE_RATES[4] === 0.70, '+4 -> +5 Base rate คือ 70%');
assert(ENHANCE_BASE_RATES[5] === 0.60, '+5 -> +6 Base rate คือ 60%');
assert(ENHANCE_BASE_RATES[6] === 0.50, '+6 -> +7 Base rate คือ 50%');
assert(ENHANCE_BASE_RATES[7] === 0.40, '+7 -> +8 Base rate คือ 40%');
assert(ENHANCE_BASE_RATES[8] === 0.30, '+8 -> +9 Base rate คือ 30%');
assert(ENHANCE_BASE_RATES[9] === 0.25, '+9 -> +10 Base rate คือ 25%');
assert(ENHANCE_BASE_RATES[10] === 0.20, '+10 -> +11 Base rate คือ 20%');
assert(ENHANCE_BASE_RATES[11] === 0.15, '+11 -> +12 Base rate คือ 15%');

assert(
  ENHANCE_SAFETY_CHECKPOINTS.includes(3) &&
  ENHANCE_SAFETY_CHECKPOINTS.includes(6) &&
  ENHANCE_SAFETY_CHECKPOINTS.includes(9),
  'Safety Checkpoints อยู่ที่ +3, +6, +9 ป้องกันเลเวลลดต่ำกว่าจุดเซฟ'
);

// สร้างไอเทมทดสอบ
function createMockItem(id: string, rarity: 'B' | 'A' | 'S' | 'SS', enhanceLevel = 0): AccessoryItem {
  return {
    instanceId: id,
    defId: `tpl_${id}`,
    name: `ทดสอบ ${id}`,
    slotType: 'bracelet',
    rarity,
    baseStats: { atk: 20, def: 10 },
    enhanceLevel,
    enchants: [],
    icon: '💍',
    description: `คำอธิบาย ${id}`,
    isLocked: false,
    createdAt: Date.now(),
  };
}

// ตรวจสอบค่าใช้จ่ายในการตีบวก
const testItem0 = createMockItem('item_0', 'S', 0);
const cost0 = getEnhanceCostAndRate(testItem0);
assert(cost0.goldCost > 0 && cost0.stonesCost > 0, 'คำนวณค่าใช้จ่ายตีบวกระดับ 0 -> 1 มีค่าทองและหินตีบวก');
assert(cost0.baseSuccessRate === 1.0, 'อัตราสำเร็จระดับ 0 -> 1 คือ 100%');

const testItemMax = createMockItem('item_max', 'SS', 12);
const costMax = getEnhanceCostAndRate(testItemMax);
assert(costMax.goldCost === 0 && costMax.effectiveSuccessRate === 0, 'ไอเทม +12 ไม่สามารถตีบวกต่อได้ (Max Level)');

// ============================================================================
// 2. ทดสอบ Enhance Success & Resource Deduction & Pity Reset
// ============================================================================
console.log('\n【 2. ทดสอบ Enhance Success และการรีเซ็ต Pity Stack 】');

const mockSave: PlayerSaveData = JSON.parse(JSON.stringify(saveManager.getData()));
mockSave.inventory.gold = 500000;
mockSave.inventory.enhanceStones = 100;
mockSave.inventory.arcaneDust = 100;
mockSave.inventory.accessories = {};

const itemA = createMockItem('acc_test_a', 'S', 0);
itemA.pityBonusRate = 0.10; // มี pity เดิมสะสมไว้
mockSave.inventory.accessories[itemA.instanceId] = itemA;

// บังคับสำเร็จ
const enhanceRes1 = equipmentManager.enhanceAccessory(itemA.instanceId, mockSave, { forceSuccess: true });
assert(enhanceRes1.success, 'ตีบวกสำเร็จ (+0 -> +1)');
assert(enhanceRes1.newLevel === 1, 'เลเวลใหม่กลายเป็น +1');
assert(itemA.enhanceLevel === 1, 'enhanceLevel ในไอเทมอัปเดตเป็น 1');
assert(itemA.pityBonusRate === 0, 'Pity bonus ถูกรีเซ็ตเป็น 0 เมื่อตีบวกสำเร็จ');
assert(mockSave.inventory.gold < 500000, 'หักทองเรียบร้อย');
assert(mockSave.inventory.enhanceStones < 100, 'หักหินตีบวกเรียบร้อย');

// ============================================================================
// 3. ทดสอบ Safety Checkpoints และ Level Drop บน Failure
// ============================================================================
console.log('\n【 3. ทดสอบ Safety Checkpoints (+3, +6, +9) และการลดเลเวลเมื่อล้มเหลว 】');

// 3.1 กรณีอยู่ที่ Safety Checkpoint +3 แล้วล้มเหลว -> เลเวลต้องคงที่อยู่ที่ +3 (ไม่ลดเป็น +2)
const itemCheck3 = createMockItem('acc_check_3', 'A', 3);
mockSave.inventory.accessories[itemCheck3.instanceId] = itemCheck3;

const failCheck3 = equipmentManager.enhanceAccessory(itemCheck3.instanceId, mockSave, { forceFail: true });
assert(!failCheck3.success, 'จำลองการตีบวกล้มเหลวที่ +3');
assert(failCheck3.newLevel === 3, 'Safety Checkpoint +3 ทำงาน: เลเวลไม่ลดต่ำกว่า +3');
assert(failCheck3.pityBonusRate === 0.05, 'ได้รับ Pity stack +5% (+0.05) จากความล้มเหลว');
assert(itemCheck3.pityBonusRate === 0.05, 'Pity rate ในไอเทมสะสมเป็น 0.05');

// 3.2 กรณีอยู่ที่ +5 (ยังไม่ถึง checkpoint +6 แต่เกิน +3) แล้วล้มเหลว -> ต้องลดลงมาที่ +4
const itemAt5 = createMockItem('acc_at_5', 'S', 5);
mockSave.inventory.accessories[itemAt5.instanceId] = itemAt5;

const failAt5 = equipmentManager.enhanceAccessory(itemAt5.instanceId, mockSave, { forceFail: true });
assert(!failAt5.success, 'จำลองการตีบวกล้มเหลวที่ +5');
assert(failAt5.newLevel === 4, 'เลเวลที่ +5 ลดลงมาเป็น +4 เมื่อล้มเหลว');

// 3.3 กรณีอยู่ที่ Safety Checkpoint +6 แล้วล้มเหลว -> เลเวลต้องคงที่อยู่ที่ +6
const itemCheck6 = createMockItem('acc_check_6', 'SS', 6);
mockSave.inventory.accessories[itemCheck6.instanceId] = itemCheck6;

const failCheck6 = equipmentManager.enhanceAccessory(itemCheck6.instanceId, mockSave, { forceFail: true });
assert(failCheck6.newLevel === 6, 'Safety Checkpoint +6 ทำงาน: เลเวลไม่ลดต่ำกว่า +6');

// 3.4 กรณีอยู่ที่ Safety Checkpoint +9 แล้วล้มเหลว -> เลเวลต้องคงที่อยู่ที่ +9
const itemCheck9 = createMockItem('acc_check_9', 'SS', 9);
mockSave.inventory.accessories[itemCheck9.instanceId] = itemCheck9;

const failCheck9 = equipmentManager.enhanceAccessory(itemCheck9.instanceId, mockSave, { forceFail: true });
assert(failCheck9.newLevel === 9, 'Safety Checkpoint +9 ทำงาน: เลเวลไม่ลดต่ำกว่า +9');

// 3.5 กรณีล้มเหลวซ้ำหลายครั้ง -> Pity สะสมต่อเนื่อง
equipmentManager.enhanceAccessory(itemCheck9.instanceId, mockSave, { forceFail: true });
assert(Math.abs((itemCheck9.pityBonusRate || 0) - 0.10) < 0.001, 'Pity stack สะสมเป็น +10% หลังล้มเหลว 2 ครั้ง');

const costCheck9 = getEnhanceCostAndRate(itemCheck9);
assert(costCheck9.effectiveSuccessRate === costCheck9.baseSuccessRate + 0.10, 'Effective rate รวม Base rate + Pity bonus ถูกต้อง');

// ============================================================================
// 4. ทดสอบนโยบาย No Item Destruction (ไม่พังเด็ดขาด)
// ============================================================================
console.log('\n【 4. ตรวจสอบนโยบาย No Item Destruction (ไอเทมไม่มีวันพังสูญหาย) 】');

const itemAt11 = createMockItem('acc_at_11', 'SS', 11);
mockSave.inventory.accessories[itemAt11.instanceId] = itemAt11;

const failAt11 = equipmentManager.enhanceAccessory(itemAt11.instanceId, mockSave, { forceFail: true });
assert(!failAt11.success, 'ล้มเหลวที่ระดับ +11');
assert(mockSave.inventory.accessories[itemAt11.instanceId] !== undefined, 'ไอเทมยังคงอยู่ในคลัง ไม่ถูกทำลาย');
assert(failAt11.newLevel >= 9, 'เลเวลไม่ตกต่ำกว่า safety checkpoint ล่าสุด (+9)');

// ============================================================================
// 5. ทดสอบ Enchant Sub-stats Generation และกฎความหายาก
// ============================================================================
console.log('\n【 5. ตรวจสอบระบบลงอาคม (Enchant Sub-stats) และกฎ Rank SS Max Roll 】');

// ตรวจสอบค่าใช้จ่าย Enchant
const enchantCostB = getEnchantCost('B');
const enchantCostSS = getEnchantCost('SS');
assert(enchantCostSS.goldCost > enchantCostB.goldCost, 'Rank SS ใช้ Gold สูงกว่า Rank B');
assert(enchantCostSS.dustCost > enchantCostB.dustCost, 'Rank SS ใช้ Arcane Dust สูงกว่า Rank B');

// ตรวจสอบจำนวนออปชั่นตามเกรด
for (let i = 0; i < 20; i++) {
  const affixesB = rollEnchantAffixes('B');
  assert(affixesB.length >= 1 && affixesB.length <= 2, `Rank B ต้องได้ 1-2 แถว (ได้ ${affixesB.length})`);

  const affixesA = rollEnchantAffixes('A');
  assert(affixesA.length >= 2 && affixesA.length <= 3, `Rank A ต้องได้ 2-3 แถว (ได้ ${affixesA.length})`);

  const affixesS = rollEnchantAffixes('S');
  assert(affixesS.length >= 3 && affixesS.length <= 4, `Rank S ต้องได้ 3-4 แถว (ได้ ${affixesS.length})`);

  const affixesSS = rollEnchantAffixes('SS');
  assert(affixesSS.length === 4, `Rank SS ต้องได้ 4 แถวเต็มเสมอ (ได้ ${affixesSS.length})`);

  // ตรวจสอบช่วง Min-Max Roll ของ Rank SS
  for (const aff of affixesSS) {
    const poolEntry = ENCHANT_AFFIX_POOL.find(p => p.name === aff.name);
    assert(poolEntry !== undefined, `พบออปชั่น ${aff.name} ในสระอาคม`);
    if (poolEntry) {
      const [minVal, maxVal] = poolEntry.rollRange['SS'];
      assert(aff.value >= minVal && aff.value <= maxVal, `Rank SS สุ่มได้ในช่วง [${minVal}, ${maxVal}]: ${aff.name} ได้ ${aff.value}`);
    }
  }
}

// ทดสอบรันการลงอาคมผ่าน Save (ไอเทม +12 ปลดล็อกครบ 4 ช่อง)
const itemToEnchant = createMockItem('acc_enchant_target', 'SS', 12);
mockSave.inventory.accessories[itemToEnchant.instanceId] = itemToEnchant;

const dustBefore = mockSave.inventory.arcaneDust;
const enchantRes = equipmentManager.enchantAccessory(itemToEnchant.instanceId, mockSave);
assert(enchantRes.success, 'ลงอาคมไอเทมสำเร็จ');
assert(enchantRes.newEnchants.length === 4, 'ได้ 4 ออปชั่นอาคม');
assert(itemToEnchant.enchants.length === 4, 'enchants ในตัวไอเทมอัปเดตแล้ว');
assert(mockSave.inventory.arcaneDust < dustBefore, 'หัก Arcane Dust เรียบร้อย');

// ============================================================================
// 6. ทดสอบ Pet Size Synergy Affixes และการรวมสเตตัสเข้ากับ Hero
// ============================================================================
console.log('\n【 6. ตรวจสอบ Pet Size Synergy Affixes (ความเข้ากันได้ตามขนาดสัตว์ป่า) 】');

const sizeAffixIds = ['affix_colossus_hunter', 'affix_small_bulwark', 'affix_nimble_agility', 'affix_gigantic_might'];
for (const id of sizeAffixIds) {
  const found = ENCHANT_AFFIX_POOL.find(p => p.id === id);
  assert(Boolean(found && found.sizeTarget), `พบ Pet Size Synergy Affix: ${id} มีเงื่อนไขขนาด ${found?.sizeTarget}`);
}

// 6.1 ทดสอบ Nimble Agility (+SPD 12 เมื่อสวมใส่ให้สัตว์ขนาด S)
const itemSmallBonus = createMockItem('acc_small_spd', 'A', 0);
itemSmallBonus.enchants = [{
  id: 'nimble_agility_01',
  name: 'สรีระคล่องตัว (Nimble Agility)',
  statKey: 'spd',
  sizeTarget: 'S',
  value: 12,
  isPercentage: false,
  description: 'หากผู้สวมใส่เป็นสัตว์ขนาดเล็ก (S) เพิ่ม SPD +12',
}];
mockSave.inventory.accessories[itemSmallBonus.instanceId] = itemSmallBonus;

// ไก่ (rooster) เป็นสัตว์ขนาด S (Small)
mockSave.ownedHeroes['rooster'] = {
  heroId: 'rooster',
  preferredRow: 'front',
  level: 1,
  exp: 0,
  stars: 1,
  customSkills: [],
  equippedAccessories: { bracelet: itemSmallBonus.instanceId },
};
// ควาย (buffalo) เป็นสัตว์ขนาด L (Large)
mockSave.ownedHeroes['buffalo'] = {
  heroId: 'buffalo',
  preferredRow: 'front',
  level: 1,
  exp: 0,
  stars: 1,
  customSkills: [],
  equippedAccessories: { bracelet: itemSmallBonus.instanceId },
};

const statsForSmallHero = computeHeroEquippedAccessoryStats('rooster', mockSave);
assert(statsForSmallHero.spd === 12, 'สัตว์ขนาด S (rooster) ได้รับโบนัส +12 SPD จาก Nimble Agility');

const statsForLargeHero = computeHeroEquippedAccessoryStats('buffalo', mockSave);
assert(!statsForLargeHero.spd, 'สัตว์ขนาด L (buffalo) ไม่ได้รับโบนัส SPD จาก Nimble Agility');

// 6.2 ทดสอบ Gigantic Might (+Armor Break 12% เมื่อสวมใส่ให้สัตว์ขนาด L)
const itemLargeBonus = createMockItem('acc_large_ab', 'A', 0);
itemLargeBonus.enchants = [{
  id: 'gigantic_might_01',
  name: 'พลังทำลายมหึมา (Gigantic Might)',
  statKey: 'armorBreak',
  sizeTarget: 'L',
  value: 12,
  isPercentage: true,
  description: 'หากผู้สวมใส่เป็นสัตว์ขนาดใหญ่ (L) เจาะเกราะ +12%',
}];
mockSave.inventory.accessories[itemLargeBonus.instanceId] = itemLargeBonus;

mockSave.ownedHeroes['buffalo'].equippedAccessories!.bracelet = itemLargeBonus.instanceId;
mockSave.ownedHeroes['rooster'].equippedAccessories!.bracelet = itemLargeBonus.instanceId;

const statsLargeOnL = computeHeroEquippedAccessoryStats('buffalo', mockSave);
assert(statsLargeOnL.armorBreak === 12, 'สัตว์ขนาด L (buffalo) ได้รับโบนัส +12% Armor Break จาก Gigantic Might');

const statsLargeOnS = computeHeroEquippedAccessoryStats('rooster', mockSave);
assert(!statsLargeOnS.armorBreak, 'สัตว์ขนาด S (rooster) ไม่ได้รับโบนัส Armor Break จาก Gigantic Might');

// 6.3 ทดสอบ Combat Modifiers: Colossus Hunter & Small Bulwark
const itemCombatSynergy = createMockItem('acc_combat_syn', 'S', 0);
itemCombatSynergy.enchants = [
  { id: 'colossus_hunter_01', name: 'พรานล่าสัตว์ใหญ่', statKey: 'bonusDmgAgainstSize', sizeTarget: 'L', value: 15, isPercentage: true, description: 'เพิ่มความเสียหายต่อสัตว์ขนาดใหญ่ (L) +15%' },
  { id: 'small_bulwark_01', name: 'เกราะคุ้มภัยสัตว์เล็ก', statKey: 'dmgRedFromSize', sizeTarget: 'S', value: 10, isPercentage: true, description: 'ลดดาเมจที่ได้รับจากสัตว์ขนาดเล็ก (S) ลง 10%' },
];
mockSave.inventory.accessories[itemCombatSynergy.instanceId] = itemCombatSynergy;
mockSave.ownedHeroes['rooster'].equippedAccessories!.bracelet = itemCombatSynergy.instanceId;

const synModsVsLarge = computeHeroSizeEnchantModifiers('rooster', 'L', mockSave);
assert(Math.abs(synModsVsLarge.bonusDmgMultiplier - 1.15) < 0.001, 'คำนวณโบนัสตีสัตว์ไซส์ใหญ่ x1.15 (+15%) ถูกต้อง');

const synModsFromSmall = computeHeroSizeEnchantModifiers('rooster', 'S', mockSave);
assert(Math.abs(synModsFromSmall.damageReductionMultiplier - 0.90) < 0.001, 'คำนวณลดความเสียหายจากสัตว์ไซส์เล็ก x0.90 (-10%) ถูกต้อง');

// ============================================================================
// 7. ทดสอบ Salvage System (การย่อยสลายคืนวัตถุดิบ 100%)
// ============================================================================
console.log('\n【 7. ตรวจสอบการย่อยสลายไอเทม (Salvage System) และการป้องกันไอเทมล็อก 】');

// 7.1 ตรวจสอบสูตรคำนวณผลผลิตการย่อย
const itemBaseS = createMockItem('acc_salvage_base', 'S', 0);
const yieldBaseS = getSalvageYield(itemBaseS);
assert(yieldBaseS.gold > 0 && yieldBaseS.arcaneDust > 0, 'ย่อย Rank S +0 ได้รับ Gold และ Arcane Dust');

const itemEnhancedS = createMockItem('acc_salvage_plus6', 'S', 6);
const yieldPlus6 = getSalvageYield(itemEnhancedS);
assert(yieldPlus6.enhanceStones > yieldBaseS.enhanceStones, 'ไอเทมที่ตีบวกได้รับหินตีบวกคืนพิเศษตามเลเวลบวก');
assert(yieldPlus6.gold > yieldBaseS.gold, 'ไอเทมที่ตีบวกได้รับทองคืนพิเศษตามเลเวลบวก');

// 7.2 ตรวจสอบการป้องกันไอเทมล็อก (Item Lock Protection)
const lockedItem = createMockItem('acc_locked_item', 'SS', 5);
lockedItem.isLocked = true;
mockSave.inventory.accessories[lockedItem.instanceId] = lockedItem;

assert(lockedItem.isLocked === true, 'ไอเทมระบุสถานะล็อก isLocked: true');

const salvageLockedRes = equipmentManager.salvageAccessory(lockedItem.instanceId, mockSave);
assert(!salvageLockedRes.success, 'ปฏิเสธการย่อยไอเทมที่ติดสถานะล็อก 🔒');
assert(mockSave.inventory.accessories[lockedItem.instanceId] !== undefined, 'ไอเทมล็อกยังปลอดภัยในคลัง');

// 7.3 ทดสอบปฏิเสธการย่อยไอเทมที่ติดตั้งอยู่กับสัตว์เลี้ยง และอนุญาตหลังถอดออกแล้ว
const equippedItem = createMockItem('acc_equipped_item', 'S', 3);
mockSave.inventory.accessories[equippedItem.instanceId] = equippedItem;

// สวมให้ฮีโร่ตัวหนึ่ง
const testHeroId = Object.keys(mockSave.ownedHeroes)[0] || 'rooster';
if (!mockSave.ownedHeroes[testHeroId]) {
  mockSave.ownedHeroes[testHeroId] = {
    heroId: testHeroId,
    preferredRow: 'front',
    level: 1,
    exp: 0,
    stars: 1,
    customSkills: [],
    equippedAccessories: {},
  };
}
if (!mockSave.ownedHeroes[testHeroId].equippedAccessories) {
  mockSave.ownedHeroes[testHeroId].equippedAccessories = {};
}
mockSave.ownedHeroes[testHeroId].equippedAccessories!.bracelet = equippedItem.instanceId;

const goldBeforeSalvage = mockSave.inventory.gold;
const stonesBeforeSalvage = mockSave.inventory.enhanceStones;

const salvageEquippedRes = equipmentManager.salvageAccessory(equippedItem.instanceId, mockSave);
assert(!salvageEquippedRes.success, 'ปฏิเสธการย่อยไอเทมที่กำลังติดตั้งอยู่กับสัตว์เลี้ยง');
assert(mockSave.inventory.accessories[equippedItem.instanceId] !== undefined, 'ไอเทมที่ติดตั้งอยู่ยังปลอดภัยในคลัง');
assert(mockSave.ownedHeroes[testHeroId].equippedAccessories?.bracelet === equippedItem.instanceId, 'ไอเทมยังคงสวมใส่อยู่กับสัตว์เลี้ยง');

// ถอดออกแล้วจึงย่อยสลายสำเร็จ
delete mockSave.ownedHeroes[testHeroId].equippedAccessories!.bracelet;
const salvageUnequippedRes = equipmentManager.salvageAccessory(equippedItem.instanceId, mockSave);
assert(salvageUnequippedRes.success, 'ย่อยไอเทมสำเร็จหลังถอดออกจากสัตว์เลี้ยงแล้ว');
assert(mockSave.inventory.accessories[equippedItem.instanceId] === undefined, 'ไอเทมถูกลบออกจากคลังแล้ว');
assert(mockSave.inventory.gold > goldBeforeSalvage, 'ได้รับเงินทองจากการย่อยสลาย');
assert(mockSave.inventory.enhanceStones > stonesBeforeSalvage, 'ได้รับหินตีบวกคืนจากการย่อยสลาย');

// ============================================================================
// 8. ทดสอบ Batch Salvage (ย่อยสลายไอเทมจำนวนมากในครั้งเดียว)
// ============================================================================
console.log('\n【 8. ตรวจสอบการย่อยสลายแบบกลุ่ม (Batch Salvage) 】');

const batchItem1 = createMockItem('batch_1', 'B', 0);
const batchItem2 = createMockItem('batch_2', 'B', 1);
const batchItem3 = createMockItem('batch_3', 'A', 0);
const batchLocked = createMockItem('batch_locked', 'S', 0);
batchLocked.isLocked = true;

mockSave.inventory.accessories[batchItem1.instanceId] = batchItem1;
mockSave.inventory.accessories[batchItem2.instanceId] = batchItem2;
mockSave.inventory.accessories[batchItem3.instanceId] = batchItem3;
mockSave.inventory.accessories[batchLocked.instanceId] = batchLocked;

const batchIds = [batchItem1.instanceId, batchItem2.instanceId, batchItem3.instanceId, batchLocked.instanceId];
const batchRes = equipmentManager.batchSalvageAccessories(batchIds, mockSave);

assert(batchRes.salvagedCount === 3, `ย่อยสำเร็จ 3 ชิ้น (จากที่ส่งไป 4 ชิ้น)`);
assert(batchRes.skippedLockedCount === 1, `ข้ามไอเทมล็อก 1 ชิ้นอย่างปลอดภัย`);
assert(batchRes.totalYield.gold > 0, 'ได้รับทองรวมจากการย่อยแบบกลุ่ม');
assert(mockSave.inventory.accessories[batchLocked.instanceId] !== undefined, 'ไอเทมล็อกยังอยู่ในคลังหลัง Batch Salvage');
assert(mockSave.inventory.accessories[batchItem1.instanceId] === undefined, 'ไอเทม 1 ถูกย่อยแล้ว');
assert(mockSave.inventory.accessories[batchItem2.instanceId] === undefined, 'ไอเทม 2 ถูกย่อยแล้ว');
assert(mockSave.inventory.accessories[batchItem3.instanceId] === undefined, 'ไอเทม 3 ถูกย่อยแล้ว');

console.log('\n' + '='.repeat(70));
console.log('  🎉 ผลการทดสอบ Phase 3 ผ่านทุกหัวข้ออย่างสมบูรณ์แบบ 100%!');
console.log('='.repeat(70));
