/**
 * Test Suite: Milestone +3 Enchant & Min-Max Range Engine (Phase 1)
 * 
 * ขอบเขตการทดสอบ:
 * 1. ตรวจสอบโควตาช่องมนตราตามระดับการเสริมพลัง (+0..+12)
 *    - +0..+2: 0 ช่อง
 *    - +3..+5: 1 ช่อง
 *    - +6..+8: 2 ช่อง
 *    - +9..+11: 3 ช่อง
 *    - +12: 4 ช่อง สูงสุดทุกระดับความหายาก (B, A, S, SS)
 * 2. ตรวจสอบการปฏิเสธการลงอาคมเมื่อเลเวลยังไม่ถึง +3 พร้อมข้อความแจ้งเตือนที่ชัดเจน
 * 3. ตรวจสอบช่วง Min - Max ของทุกออปชั่นในสระอาคม ทั้ง 4 ระดับ (B, A, S, SS)
 *    - ทุกแถวที่สุ่มได้ต้องมี minValue และ maxValue กำกับสำหรับ Fair Play UI
 * 4. ตรวจสอบการสลักมนตราแบบก้าวหน้าตามขั้นบันได (Progressive Milestone Enchanting)
 *    - เสริมพลัง +3 -> ได้ 1 ออปชั่น
 *    - เสริมพลัง +6 -> ล็อกออปชั่นที่ 1 สุ่มเพิ่มออปชั่นที่ 2 สำเร็จ
 *    - เสริมพลัง +12 -> ครบ 4 ช่องเต็ม
 * 5. ตรวจสอบการป้องกันการล็อกทุกช่องเมื่อช่องเต็ม
 * 6. ตรวจสอบความชอบของตำแหน่งเครื่องประดับ (Slot Affinity Weighting)
 */

import {
  equipmentManager,
  getMaxEnchantSlots,
  getNextEnchantMilestone,
  ENCHANT_AFFIX_POOL,
  rollEnchantAffixes,
  enchantAccessory,
  type AccessoryItem,
  type EnchantAffix,
  type AccessoryRarity,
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
console.log('  ทดสอบระบบสลักมนตรา Phase 1: Milestone +3 Enchant & Min-Max Engine');
console.log('='.repeat(70));

// ============================================================================
// 1. ตรวจสอบโควตาช่องมนตราตามระดับการเสริมพลัง (+0 ถึง +12)
// ============================================================================
console.log('\n【 1. ตรวจสอบโควตาช่องมนตราตามระดับการเสริมพลัง (+0..+12) 】');

// +0 ถึง +2 ต้องได้ 0 ช่อง
assert(getMaxEnchantSlots(0) === 0, 'เลเวล +0 มี 0 ช่องมนตรา');
assert(getMaxEnchantSlots(1) === 0, 'เลเวล +1 มี 0 ช่องมนตรา');
assert(getMaxEnchantSlots(2) === 0, 'เลเวล +2 มี 0 ช่องมนตรา');

// +3 ถึง +5 ต้องได้ 1 ช่อง
assert(getMaxEnchantSlots(3) === 1, 'เลเวล +3 มี 1 ช่องมนตรา');
assert(getMaxEnchantSlots(4) === 1, 'เลเวล +4 มี 1 ช่องมนตรา');
assert(getMaxEnchantSlots(5) === 1, 'เลเวล +5 มี 1 ช่องมนตรา');

// +6 ถึง +8 ต้องได้ 2 ช่อง
assert(getMaxEnchantSlots(6) === 2, 'เลเวล +6 มี 2 ช่องมนตรา');
assert(getMaxEnchantSlots(7) === 2, 'เลเวล +7 มี 2 ช่องมนตรา');
assert(getMaxEnchantSlots(8) === 2, 'เลเวล +8 มี 2 ช่องมนตรา');

// +9 ถึง +11 ต้องได้ 3 ช่อง
assert(getMaxEnchantSlots(9) === 3, 'เลเวล +9 มี 3 ช่องมนตรา');
assert(getMaxEnchantSlots(10) === 3, 'เลเวล +10 มี 3 ช่องมนตรา');
assert(getMaxEnchantSlots(11) === 3, 'เลเวล +11 มี 3 ช่องมนตรา');

// +12 ต้องได้ 4 ช่องเต็ม
assert(getMaxEnchantSlots(12) === 4, 'เลเวล +12 มี 4 ช่องมนตราเต็ม');

// ตรวจสอบฟังก์ชันเป้าหมายถัดไป (getNextEnchantMilestone)
assert(getNextEnchantMilestone(0)?.nextLevel === 3, '+0 มีเป้าหมายถัดไปคือ +3');
assert(getNextEnchantMilestone(3)?.nextLevel === 6, '+3 มีเป้าหมายถัดไปคือ +6');
assert(getNextEnchantMilestone(6)?.nextLevel === 9, '+6 มีเป้าหมายถัดไปคือ +9');
assert(getNextEnchantMilestone(9)?.nextLevel === 12, '+9 มีเป้าหมายถัดไปคือ +12');
assert(getNextEnchantMilestone(12) === null, '+12 ถึงระดับสูงสุดแล้ว ไม่มีเป้าหมายถัดไป');

// ============================================================================
// 2. ตรวจสอบช่วง Min-Max และค่าที่สุ่มได้ในทุกระดับ (B, A, S, SS)
// ============================================================================
console.log('\n【 2. ตรวจสอบช่วง Min-Max และค่าที่สุ่มได้ในทุกระดับ (B, A, S, SS) 】');

const rarities: AccessoryRarity[] = ['B', 'A', 'S', 'SS'];

for (const rarity of rarities) {
  for (const def of ENCHANT_AFFIX_POOL) {
    const [minVal, maxVal] = def.rollRange[rarity];
    assert(minVal > 0 && maxVal >= minVal, `[${rarity}] ออปชั่น ${def.name} มีช่วงที่ถูกต้อง: [${minVal}, ${maxVal}]`);
  }
}

// ทดสอบสุ่ม 50 ครั้ง ตรวจสอบว่าค่าอยู่ในช่วง min-max เสมอ และมี minValue/maxValue ครบถ้วน
for (const rarity of rarities) {
  for (let i = 0; i < 20; i++) {
    const rolled = rollEnchantAffixes(rarity, [], 'bracelet', 4);
    assert(rolled.length === 4, `[${rarity}] สุ่ม 4 ช่องเต็มได้ 4 ออปชั่น`);
    for (const aff of rolled) {
      const def = ENCHANT_AFFIX_POOL.find(p => p.name === aff.name);
      assert(def !== undefined, `พบออปชั่น ${aff.name} ในสระ`);
      if (def) {
        const [minVal, maxVal] = def.rollRange[rarity];
        assert(aff.value >= minVal && aff.value <= maxVal, `[${rarity}] ค่า ${aff.value} อยู่ในช่วง [${minVal}, ${maxVal}]`);
        assert(aff.minValue === minVal, `มี minValue: ${aff.minValue} ตรงกับแม่แบบ`);
        assert(aff.maxValue === maxVal, `มี maxValue: ${aff.maxValue} ตรงกับแม่แบบ`);
      }
    }
  }
}

// ============================================================================
// 3. ตรวจสอบการปฏิเสธการลงอาคมเมื่อไอเทมยังไม่ถึง +3 (Gated Enchant)
// ============================================================================
console.log('\n【 3. ตรวจสอบการปฏิเสธการลงอาคมเมื่อไอเทมยังไม่ถึง +3 】');

const mockSave: PlayerSaveData = JSON.parse(JSON.stringify(saveManager.getData()));
mockSave.inventory.gold = 50000;
mockSave.inventory.arcaneDust = 200;
mockSave.inventory.accessories = {};

function createTestItem(id: string, rarity: AccessoryRarity, enhanceLevel = 0): AccessoryItem {
  return {
    instanceId: id,
    defId: `tpl_${id}`,
    name: `เครื่องประดับทดสอบ ${id}`,
    slotType: 'bracelet',
    rarity,
    enhanceLevel,
    baseStats: { atk: 30 },
    enchants: [],
    icon: '🦾',
    description: `คำอธิบาย ${id}`,
    createdAt: Date.now(),
  };
}

const itemPlus0 = createTestItem('acc_plus0', 'A', 0);
mockSave.inventory.accessories[itemPlus0.instanceId] = itemPlus0;

const initialGold = mockSave.inventory.gold;
const initialDust = mockSave.inventory.arcaneDust;

const resPlus0 = enchantAccessory(itemPlus0.instanceId, mockSave);
assert(!resPlus0.success, 'ปฏิเสธการลงอาคมเมื่อไอเทมยังเป็น +0');
assert(resPlus0.message.includes('อย่างน้อย +3'), 'แจ้งเตือนว่าต้องเสริมพลังอย่างน้อย +3');
assert(mockSave.inventory.gold === initialGold, 'ไม่หักทองเมื่อถูกปฏิเสธ');
assert(mockSave.inventory.arcaneDust === initialDust, 'ไม่หักผงมนตราเมื่อถูกปฏิเสธ');

const itemPlus2 = createTestItem('acc_plus2', 'S', 2);
mockSave.inventory.accessories[itemPlus2.instanceId] = itemPlus2;
const resPlus2 = enchantAccessory(itemPlus2.instanceId, mockSave);
assert(!resPlus2.success, 'ปฏิเสธการลงอาคมเมื่อไอเทมยังเป็น +2');

// ============================================================================
// 4. ตรวจสอบการสลักมนตราแบบก้าวหน้าตามขั้นบันได (+3 -> +6 -> +9 -> +12)
// ============================================================================
console.log('\n【 4. ตรวจสอบการสลักมนตราแบบก้าวหน้าตามขั้นบันได (+3 -> +6 -> +9 -> +12) 】');

// ขั้น 1: ตีบวกถึง +3 -> สลักมนตราได้ 1 ออปชั่น
const progItem = createTestItem('acc_progression', 'B', 3);
mockSave.inventory.accessories[progItem.instanceId] = progItem;

const resStep1 = enchantAccessory(progItem.instanceId, mockSave);
assert(resStep1.success, '+3 สลักมนตราสำเร็จ');
assert(progItem.enchants.length === 1, '+3 ได้รับ 1 ออปชั่น');
const firstAffix = progItem.enchants[0];

// ขั้น 2: ตีบวกต่อถึง +6 -> ปลดล็อกช่องที่ 2
progItem.enhanceLevel = 6;
// ผู้เล่นล็อกออปชั่นที่ 1 ไว้เพื่อสุ่มเพิ่มช่องที่ 2
const resStep2 = enchantAccessory(progItem.instanceId, mockSave, {
  lockedAffixIds: [firstAffix.id],
});
assert(resStep2.success, '+6 สลักมนตราพร้อมล็อกช่องแรกสำเร็จ');
assert(progItem.enchants.length === 2, '+6 ได้รับครบ 2 ออปชั่น');
assert(progItem.enchants[0].id === firstAffix.id, 'ออปชั่นที่ 1 ที่ล็อกไว้ยังคงอยู่');
assert(progItem.enchants[1].id !== firstAffix.id, 'ออปชั่นที่ 2 ถูกสุ่มเพิ่มเข้ามาใหม่');

// ขั้น 3: ตีบวกต่อถึง +9 -> ปลดล็อกช่องที่ 3
progItem.enhanceLevel = 9;
const secondAffix = progItem.enchants[1];
const resStep3 = enchantAccessory(progItem.instanceId, mockSave, {
  lockedAffixIds: [firstAffix.id, secondAffix.id],
});
assert(resStep3.success, '+9 สลักมนตราพร้อมล็อก 2 ช่องสำเร็จ');
assert(progItem.enchants.length === 3, '+9 ได้รับครบ 3 ออปชั่น');

// ขั้น 4: ตีบวกต่อถึง +12 -> ปลดล็อกช่องที่ 4 เต็ม
progItem.enhanceLevel = 12;
const thirdAffix = progItem.enchants[2];
const resStep4 = enchantAccessory(progItem.instanceId, mockSave, {
  lockedAffixIds: [firstAffix.id, secondAffix.id, thirdAffix.id],
});
assert(resStep4.success, '+12 สลักมนตราพร้อมล็อก 3 ช่องสำเร็จ');
assert(progItem.enchants.length === 4, '+12 ได้รับครบ 4 ช่องเต็ม (Rank B สามารถมี 4 ออฟได้)');

// ============================================================================
// 5. ตรวจสอบการปฏิเสธการล็อกครบทุกช่องเมื่อช่องเต็มแล้ว
// ============================================================================
console.log('\n【 5. ตรวจสอบการปฏิเสธการล็อกครบทุกช่องเมื่อช่องเต็มแล้ว 】');

const allAffixIds = progItem.enchants.map(a => a.id);
const resLockAll = enchantAccessory(progItem.instanceId, mockSave, {
  lockedAffixIds: allAffixIds,
});
assert(!resLockAll.success, 'ปฏิเสธการสุ่มเมื่อล็อกครบทั้ง 4 ช่อง');
assert(resLockAll.message.includes('ต้องเหลืออย่างน้อย 1 ช่อง'), 'แจ้งเตือนว่าต้องเหลืออย่างน้อย 1 ช่อง');

// ============================================================================
// 6. ตรวจสอบ Slot Affinity Weighting (ความชอบตามตำแหน่งเครื่องประดับ)
// ============================================================================
console.log('\n【 6. ตรวจสอบ Slot Affinity Weighting (ความชอบตามตำแหน่งเครื่องประดับ) 】');

// กำไล (bracelet) มี affinity ต่อ: affix_atk, affix_ab, affix_block, affix_gigantic_might
let braceletAffinityCount = 0;
const totalSamples = 100;

for (let i = 0; i < totalSamples; i++) {
  const rolled = rollEnchantAffixes('S', [], 'bracelet', 1);
  const aff = rolled[0];
  const def = ENCHANT_AFFIX_POOL.find(p => p.name === aff.name);
  if (def && def.preferredSlots && def.preferredSlots.includes('bracelet')) {
    braceletAffinityCount++;
  }
}

console.log(`  สถิติออปชั่นตรงสาย Bracelet: ${braceletAffinityCount}/${totalSamples} (${Math.round((braceletAffinityCount / totalSamples) * 100)}%)`);
assert(braceletAffinityCount > 30, 'ออปชั่นตรงสายของ Bracelet มีน้ำหนักออกบ่อยกว่าสุ่มกระจายทั่วไป (>30%)');

console.log('\n' + '='.repeat(70));
console.log('  🎉 ผลการทดสอบ Phase 1: Milestone +3 Enchant & Min-Max Engine ผ่าน 100%!');
console.log('='.repeat(70));

