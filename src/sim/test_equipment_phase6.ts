/**
 * Test Suite: Pet Accessory & Equipment System — Phase 6 (Zero-Friction Gear Transfer)
 * 
 * ครอบคลุม:
 * 1. ตรวจสอบนโยบายไร้แรงเสียดทาน (Zero-Friction Policy): ไม่เสียเหรียญทอง (0 Gold) และไม่เสียคริสตัล (0 Crystals)
 * 2. ตรวจสอบการโยกย้ายเครื่องประดับทั้งเซ็ต (transferAllAccessories) ไปยังสัตว์เลี้ยงที่ยังไม่มีอุปกรณ์
 * 3. ตรวจสอบการสลับเซ็ตเครื่องประดับทั้ง 4 ช่อง (swapHeroLoadouts) ระหว่างสัตว์เลี้ยง 2 ตัวที่มีอุปกรณ์
 * 4. ตรวจสอบการคงสภาพเลเวลการเสริมพลัง (+1 ถึง +12) และออปชั่นสลักมนตรา (Enchants) ครบ 100%
 * 5. ตรวจสอบไอเทมที่ติดสถานะล็อก (isLocked: true) สามารถสวมใส่ โยกย้าย และสลับได้โดยอิสระ
 * 6. ตรวจสอบการอัปเดตสเตตัสสดและการคำนวณเซ็ตโบนัสในระบบต่อสู้ทันทีหลังการโยกย้าย
 * 7. ตรวจสอบการทำงานผ่าน SaveManager และการบันทึกสถานะลงระบบเซฟ
 */

import {
  equipmentManager,
  transferAllAccessories,
  swapHeroLoadouts,
  computeHeroEquippedAccessoryStats,
  type AccessoryItem,
  type AccessorySlot,
} from '../engine/equipment_manager';
import { saveManager, type PlayerSaveData } from '../engine/save_manager';
import { createFighter, BattleSession } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`  ✓ ${message}`);
}

console.log('='.repeat(70));
console.log('  ทดสอบนโยบายไร้แรงเสียดทาน Phase 6: Zero-Friction Gear Transfer');
console.log('='.repeat(70));

function makeItem(
  instanceId: string,
  slotType: 'bracelet' | 'necklace' | 'ring',
  enhanceLevel = 0,
  setId?: string,
  isLocked = false
): AccessoryItem {
  return {
    instanceId,
    defId: `acc_${slotType}_test`,
    name: `เครื่องราง ${slotType} ${instanceId}`,
    slotType,
    rarity: 'S',
    enhanceLevel,
    baseStats: { atk: 30, maxHp: 150, def: 20 },
    enchants: [
      {
        id: 'af_test_1',
        name: 'พลังโจมตีแฝง',
        statKey: 'atk',
        value: 12,
        description: 'ATK +12',
      },
    ],
    setId,
    icon: '💍',
    description: `คำอธิบาย ${instanceId}`,
    isLocked,
    createdAt: Date.now(),
  };
}

// เตรียมข้อมูลเซฟจำลอง
const mockSave: PlayerSaveData = JSON.parse(JSON.stringify(saveManager.getData()));
mockSave.inventory.gold = 50000;
mockSave.inventory.crystals = 1200;
mockSave.inventory.enhanceStones = 100;
mockSave.inventory.arcaneDust = 150;
mockSave.inventory.accessories = {};

// สร้างไอเทมเซ็ตพยัคฆ์คำราม (Roaring Beast) สำหรับ Hero A (rooster)
const roosterItems = {
  r_b: makeItem('r_b', 'bracelet', 6, 'roaring_beast', true), // ติดล็อก
  r_n: makeItem('r_n', 'necklace', 3, 'roaring_beast', false),
  r_rl: makeItem('r_rl', 'ring', 4, 'roaring_beast', true), // ติดล็อก
  r_rr: makeItem('r_rr', 'ring', 5, 'roaring_beast', false),
};

// สร้างไอเทมเซ็ตผู้พิทักษ์ป่าลึก (Forest Guardian) สำหรับ Hero B (buffalo)
const buffaloItems = {
  b_b: makeItem('b_b', 'bracelet', 8, 'forest_guardian', false),
  b_n: makeItem('b_n', 'necklace', 7, 'forest_guardian', true), // ติดล็อก
};

for (const it of Object.values(roosterItems)) mockSave.inventory.accessories[it.instanceId] = it;
for (const it of Object.values(buffaloItems)) mockSave.inventory.accessories[it.instanceId] = it;

mockSave.ownedHeroes['rooster'].equippedAccessories = {
  bracelet: 'r_b',
  necklace: 'r_n',
  ring_left: 'r_rl',
  ring_right: 'r_rr',
};

mockSave.ownedHeroes['buffalo'].equippedAccessories = {
  bracelet: 'b_b',
  necklace: 'b_n',
  ring_left: undefined,
  ring_right: undefined,
};

// สัตว์เลี้ยงตัวที่ 3 ยังไม่มีอุปกรณ์ใดๆ (empty)
mockSave.ownedHeroes['cat'].equippedAccessories = {};

// ============================================================================
// 1. ตรวจสอบนโยบายไร้แรงเสียดทาน (Zero Cost & No Soulbound)
// ============================================================================
console.log('\n【 1. ตรวจสอบนโยบายไร้แรงเสียดทาน (Zero Cost & No Soulbound) 】');
const goldBefore = mockSave.inventory.gold;
const crystalsBefore = mockSave.inventory.crystals;
const stonesBefore = mockSave.inventory.enhanceStones;
const dustBefore = mockSave.inventory.arcaneDust;

// โยกย้ายเครื่องประดับจาก rooster ไปยัง cat (ตัวเปล่า)
const transferRes1 = transferAllAccessories('rooster', 'cat', mockSave);
assert(transferRes1.success === true, 'โยกย้ายเครื่องประดับไปยังสัตว์เลี้ยงตัวเปล่าสำเร็จ');
assert(transferRes1.transferredCount === 4, 'จำนวนไอเทมที่ย้ายเท่ากับ 4 ชิ้น');
assert(transferRes1.isSwapped === false, 'เป็นการโอนย้าย (isSwapped = false)');
assert(mockSave.inventory.gold === goldBefore, `ไม่เสียเหรียญทอง (${mockSave.inventory.gold} === ${goldBefore})`);
assert(mockSave.inventory.crystals === crystalsBefore, `ไม่เสียคริสตัล (${mockSave.inventory.crystals} === ${crystalsBefore})`);
assert(mockSave.inventory.enhanceStones === stonesBefore, 'ไม่เสียหินเสริมพลัง');
assert(mockSave.inventory.arcaneDust === dustBefore, 'ไม่เสียผงมนตรา');

// ============================================================================
// 2. ตรวจสอบผลลัพธ์การย้ายเครื่องประดับทั้งเซ็ตไปยังตัวเปล่า
// ============================================================================
console.log('\n【 2. ตรวจสอบผลลัพธ์การย้ายเครื่องประดับทั้งเซ็ต (rooster -> cat) 】');
const roosterEqAfter = mockSave.ownedHeroes['rooster'].equippedAccessories || {};
const catEqAfter = mockSave.ownedHeroes['cat'].equippedAccessories || {};

const slots: AccessorySlot[] = ['bracelet', 'necklace', 'ring_left', 'ring_right'];
for (const s of slots) {
  assert(roosterEqAfter[s] === undefined, `rooster ช่อง ${s} ต้องว่างเปล่าหลังโอนย้าย`);
  assert(catEqAfter[s] !== undefined, `cat ช่อง ${s} ต้องได้รับอุปกรณ์เรียบร้อย`);
}
assert(catEqAfter.bracelet === 'r_b', 'cat ได้รับกำไล r_b ตรงช่อง');
assert(catEqAfter.necklace === 'r_n', 'cat ได้รับสร้อย r_n ตรงช่อง');
assert(catEqAfter.ring_left === 'r_rl', 'cat ได้รับแหวนซ้าย r_rl ตรงช่อง');
assert(catEqAfter.ring_right === 'r_rr', 'cat ได้รับแหวนขวา r_rr ตรงช่อง');

// ============================================================================
// 3. ตรวจสอบการสลับเซ็ตเครื่องประดับทั้งตัว (swapHeroLoadouts)
// ============================================================================
console.log('\n【 3. ตรวจสอบการสลับเซ็ตเครื่องประดับทั้ง 4 ช่อง (cat 🔁 buffalo) 】');
// ปัจจุบัน cat มี 4 ชิ้น (Roaring Beast) และ buffalo มี 2 ชิ้น (Forest Guardian)
const swapRes = swapHeroLoadouts('cat', 'buffalo', mockSave);
assert(swapRes.success === true, 'สลับเซ็ตอุปกรณ์ระหว่างสองตัวละครสำเร็จ');
assert(swapRes.heroACount === 4, 'ชุดอุปกรณ์ของ cat ก่อนสลับมี 4 ชิ้น');
assert(swapRes.heroBCount === 2, 'ชุดอุปกรณ์ของ buffalo ก่อนสลับมี 2 ชิ้น');

const catEqPostSwap = mockSave.ownedHeroes['cat'].equippedAccessories || {};
const buffaloEqPostSwap = mockSave.ownedHeroes['buffalo'].equippedAccessories || {};

assert(catEqPostSwap.bracelet === 'b_b', 'cat ได้รับกำไล b_b ของ buffalo');
assert(catEqPostSwap.necklace === 'b_n', 'cat ได้รับสร้อย b_n ของ buffalo');
assert(catEqPostSwap.ring_left === undefined, 'cat ช่องแหวนซ้ายว่างตาม buffalo เดิม');
assert(catEqPostSwap.ring_right === undefined, 'cat ช่องแหวนขวาว่างตาม buffalo เดิม');

assert(buffaloEqPostSwap.bracelet === 'r_b', 'buffalo ได้รับกำไล r_b ของ cat');
assert(buffaloEqPostSwap.necklace === 'r_n', 'buffalo ได้รับสร้อย r_n ของ cat');
assert(buffaloEqPostSwap.ring_left === 'r_rl', 'buffalo ได้รับแหวนซ้าย r_rl ของ cat');
assert(buffaloEqPostSwap.ring_right === 'r_rr', 'buffalo ได้รับแหวนขวา r_rr ของ cat');

// ============================================================================
// 4. ตรวจสอบการคงสภาพระดับ Enhance, Enchants และ Locked Status
// ============================================================================
console.log('\n【 4. ตรวจสอบการคงสภาพระดับ Enhance, Enchants และสถานะล็อก 🔒 】');
const itemRb = mockSave.inventory.accessories['r_b'];
const itemBn = mockSave.inventory.accessories['b_n'];

assert(itemRb.enhanceLevel === 6, 'กำไล r_b ยังคงอยู่ที่ระดับ +6 (6 === 6)');
assert(itemRb.enchants.length === 1 && itemRb.enchants[0].value === 12, 'ออปชั่นมนตราของ r_b ยังคงอยู่ครบ');
assert(itemRb.isLocked === true, 'สถานะล็อก 🔒 ของ r_b ยังคงถูกล็อกไว้เหมือนเดิม');

assert(itemBn.enhanceLevel === 7, 'สร้อย b_n ยังคงอยู่ที่ระดับ +7 (7 === 7)');
assert(itemBn.isLocked === true, 'สถานะล็อก 🔒 ของ b_n ยังคงถูกล็อกไว้เหมือนเดิม');

// ============================================================================
// 5. ตรวจสอบการอัปเดตสเตตัสและการคำนวณเซ็ตโบนัสในระบบต่อสู้ทันที
// ============================================================================
console.log('\n【 5. ตรวจสอบการคำนวณสเตตัสสดในการต่อสู้หลังสลับอุปกรณ์ 】');
// buffalo ตอนนี้ใส่ Roaring Beast ครบ 4 ชิ้น
const buffaloStats = computeHeroEquippedAccessoryStats('buffalo', mockSave);
assert(buffaloStats.activeSet4pc?.includes('roaring_beast') === true, 'buffalo ได้รับเซ็ตพยัคฆ์คำราม 4 ชิ้น');

// rooster ตอนนี้ไม่มีอุปกรณ์
const roosterStats = computeHeroEquippedAccessoryStats('rooster', mockSave);
assert(roosterStats.activeSet4pc === undefined || roosterStats.activeSet4pc.length === 0, 'rooster ไม่มีเซ็ตโบนัสที่เปิดใช้งาน');

// ทดสอบสร้าง Fighter ใน Combat Engine
const buffaloFighter = createFighter('buffalo', undefined, 10, 1, buffaloStats);
assert(buffaloFighter.accessoryStats?.activeSet4pc?.includes('roaring_beast') === true, 'Fighter buffalo มีพาสซีฟเซ็ตพยัคฆ์คำราม');

// ============================================================================
// 6. ตรวจสอบการทำงานผ่าน SaveManager
// ============================================================================
console.log('\n【 6. ตรวจสอบฟังก์ชันของ SaveManager 】');
// rooster ใน saveManager มีเครื่องประดับเริ่มต้น 2 ชิ้น (กำไล และสร้อย)
// โอนย้ายจาก rooster ไปยัง buffalo
const smRes1 = saveManager.transferAllAccessories('rooster', 'buffalo');
assert(smRes1.success === true, 'saveManager.transferAllAccessories จาก rooster ไป buffalo สำเร็จ');
assert(smRes1.transferredCount >= 2, 'ย้ายเครื่องประดับอย่างน้อย 2 ชิ้น');

const buffaloData = saveManager.getData().ownedHeroes['buffalo'];
assert(buffaloData.equippedAccessories?.bracelet !== undefined, 'buffalo ได้รับกำไลในเซฟ');
assert(buffaloData.equippedAccessories?.necklace !== undefined, 'buffalo ได้รับสร้อยในเซฟ');

// สลับกลับคืนด้วย swapHeroLoadouts
const smRes2 = saveManager.swapHeroLoadouts('buffalo', 'rooster');
assert(smRes2.success === true, 'saveManager.swapHeroLoadouts สลับคืนสำเร็จ');

const roosterData = saveManager.getData().ownedHeroes['rooster'];
assert(roosterData.equippedAccessories?.bracelet !== undefined, 'rooster ได้รับกำไลคืนในเซฟ');
assert(roosterData.equippedAccessories?.necklace !== undefined, 'rooster ได้รับสร้อยคืนในเซฟ');

// ============================================================================
// 7. ตรวจสอบ Battle Session หลังการสลับอุปกรณ์
// ============================================================================
console.log('\n【 7. ตรวจสอบ BattleSession และ TeamBattleSession หลังสลับอุปกรณ์ 】');
const heroAccStats = computeHeroEquippedAccessoryStats('rooster', saveManager.getData());
const battle1v1 = new BattleSession(['rooster'], ['cat'], {
  accessoryStatsA: [heroAccStats],
  enableSkillEffects: false,
});
assert(battle1v1.teamA.fighters[0].baseStats.atk >= 50, 'BattleSession 1v1 สะท้อนสเตตัสอุปกรณ์ของฮีโร่ทันที');

const teamBattle = new TeamBattleSession(['rooster', 'buffalo'], ['cat', 'tapir'], {
  accessoryStatsA: [heroAccStats, null],
  enableSkillEffects: false,
});
assert(teamBattle.squadA.fighters[0].baseStats.atk >= 50, 'TeamBattleSession 2v2 สะท้อนสเตตัสอุปกรณ์ของฮีโร่ทันที');

console.log('\n' + '='.repeat(70));
console.log('  🎉 การทดสอบ Zero-Friction Gear Transfer (Phase 6) ผ่านฉลุย 100%!');
console.log('='.repeat(70));
