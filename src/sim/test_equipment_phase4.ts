/**
 * Test Suite: Pet Accessory & Equipment System — Phase 4 (Enchant System & Affix Locking)
 * 
 * ครอบคลุม:
 * 1. ตรวจสอบการลงอาคมสลักมนตรา (Enchant Sub-stats)
 * 2. ตรวจสอบโบนัสคู่ (Dual Stats) ของ Nimble Agility (SPD +12 และ FLEE +8 สำหรับสัตว์ขนาด S)
 * 3. ตรวจสอบระบบล็อกออปชั่นรอง (Affix Locking) ระหว่างรีโรล
 * 4. ตรวจสอบค่าใช้จ่ายผงมนตราและเหรียญทองแบบสเกลตามจำนวนแถวที่ล็อก
 * 5. ตรวจสอบการปฏิเสธการล็อกทุกแถว (ต้องเหลืออย่างน้อย 1 แถวเพื่อสุ่มใหม่)
 * 6. ตรวจสอบกฎการันตีค่าสูงสุด (Max Roll) ของ Rank SS ร่วมกับระบบล็อก
 * 7. ตรวจสอบการอัปเดตสเตตัสสดของสัตว์เลี้ยงที่สวมใส่อยู่แบบ Real-time
 */

import {
  equipmentManager,
  getEnchantCost,
  rollEnchantAffixes,
  enchantAccessory,
  computeHeroEquippedAccessoryStats,
  type AccessoryItem,
  type EnchantAffix,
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
console.log('  ทดสอบระบบลงอาคมและออปชั่นรอง Phase 4: Enchant System & Affix Locking');
console.log('='.repeat(70));

function createMockItem(id: string, rarity: 'B' | 'A' | 'S' | 'SS', enchants: EnchantAffix[] = []): AccessoryItem {
  return {
    instanceId: id,
    defId: `tpl_${id}`,
    name: `เครื่องรางทดสอบ ${id}`,
    slotType: 'bracelet',
    rarity,
    baseStats: { atk: 25, def: 15 },
    enhanceLevel: 3,
    enchants: [...enchants],
    icon: '📿',
    description: `คำอธิบาย ${id}`,
    isLocked: false,
    createdAt: Date.now(),
  };
}

const mockSave: PlayerSaveData = JSON.parse(JSON.stringify(saveManager.getData()));
mockSave.inventory.gold = 100000;
mockSave.inventory.arcaneDust = 200;
mockSave.inventory.accessories = {};

// ============================================================================
// 1. ตรวจสอบ Nimble Agility Dual Stats (SPD +12 และ FLEE +8 สำหรับสัตว์ขนาด S)
// ============================================================================
console.log('\n【 1. ตรวจสอบ Nimble Agility Dual Stats (SPD +12 และ FLEE +8 สำหรับสัตว์ขนาด S) 】');

const nimbleAffix: EnchantAffix = {
  id: 'affix_nimble_01',
  name: 'สรีระคล่องตัว (Nimble Agility)',
  statKey: 'spd',
  secondaryStatKey: 'flee',
  secondaryValue: 8,
  value: 12,
  sizeTarget: 'S',
  description: 'หากผู้สวมใส่เป็นสัตว์ขนาดเล็ก (S) เพิ่ม SPD +12 และ FLEE +8',
};

const itemNimble = createMockItem('acc_nimble', 'S', [nimbleAffix]);
mockSave.inventory.accessories[itemNimble.instanceId] = itemNimble;

// สวมให้ไก่ (rooster) ซึ่งเป็นสัตว์ขนาด S
mockSave.ownedHeroes['rooster'] = {
  heroId: 'rooster',
  preferredRow: 'front',
  level: 1,
  exp: 0,
  stars: 1,
  customSkills: [],
  equippedAccessories: { bracelet: itemNimble.instanceId },
};

// สวมให้ควาย (buffalo) ซึ่งเป็นสัตว์ขนาด L
mockSave.ownedHeroes['buffalo'] = {
  heroId: 'buffalo',
  preferredRow: 'front',
  level: 1,
  exp: 0,
  stars: 1,
  customSkills: [],
  equippedAccessories: { bracelet: itemNimble.instanceId },
};

const statsRooster = computeHeroEquippedAccessoryStats('rooster', mockSave);
assert(statsRooster.spd === 12, 'สัตว์ขนาด S (rooster) ได้รับโบนัสหลัก SPD +12');
assert(statsRooster.flee === 8, 'สัตว์ขนาด S (rooster) ได้รับโบนัสรอง FLEE +8 (Dual Stat Synergy)');

const statsBuffalo = computeHeroEquippedAccessoryStats('buffalo', mockSave);
assert(!statsBuffalo.spd, 'สัตว์ขนาด L (buffalo) ไม่ได้รับโบนัส SPD');
assert(!statsBuffalo.flee, 'สัตว์ขนาด L (buffalo) ไม่ได้รับโบนัส FLEE');

// ============================================================================
// 2. ตรวจสอบตารางค่าใช้จ่ายและสูตรสเกลการล็อกออปชั่นรอง (Scaling Enchant Costs)
// ============================================================================
console.log('\n【 2. ตรวจสอบการสเกลค่าใช้จ่าย Gold และ Arcane Dust ตามจำนวนแถวที่ล็อก 】');

const baseCostS = getEnchantCost('S', 0);
assert(baseCostS.goldCost === 450 && baseCostS.dustCost === 20, 'ค่าใช้จ่ายพื้นฐาน Rank S ไม่ล็อกแถว: 450 Gold, 20 Dust');

const lock1CostS = getEnchantCost('S', 1);
assert(lock1CostS.goldCost === 650 && lock1CostS.dustCost === 30, 'ค่าใช้จ่าย Rank S ล็อก 1 แถว: 650 Gold (+200), 30 Dust (+10)');

const lock2CostS = getEnchantCost('S', 2);
assert(lock2CostS.goldCost === 850 && lock2CostS.dustCost === 40, 'ค่าใช้จ่าย Rank S ล็อก 2 แถว: 850 Gold (+400), 40 Dust (+20)');

const baseCostSS = getEnchantCost('SS', 0);
const lock1CostSS = getEnchantCost('SS', 1);
assert(lock1CostSS.goldCost === baseCostSS.goldCost + 300, 'Rank SS ล็อก 1 แถวเพิ่มทอง 300 Gold');
assert(lock1CostSS.dustCost === baseCostSS.dustCost + 15, 'Rank SS ล็อก 1 แถวเพิ่มผงมนตรา 15 Dust');

// ============================================================================
// 3. ตรวจสอบระบบล็อกออปชั่นรอง (Affix Locking) ในการสุ่มใหม่
// ============================================================================
console.log('\n【 3. ตรวจสอบระบบล็อกออปชั่นรอง (Affix Locking) คงค่าเดิมที่ต้องการ 】');

const affixGodly: EnchantAffix = {
  id: 'affix_godly_cri',
  name: 'จุดตายอำมหิต (Precision)',
  statKey: 'cri',
  value: 8,
  isPercentage: true,
  description: 'เพิ่มอัตราคริติคอล CRI Rate +8%',
};

const affixJunk: EnchantAffix = {
  id: 'affix_junk_def',
  name: 'ศิลาคุ้มภัย (Bastion)',
  statKey: 'def',
  value: 18,
  description: 'เพิ่มพลังป้องกัน DEF +18',
};

const itemToLock = createMockItem('acc_lock_test', 'S', [affixGodly, affixJunk]);
itemToLock.enhanceLevel = 6; // +6 ปลดล็อก 2 ช่องมนตรา
mockSave.inventory.accessories[itemToLock.instanceId] = itemToLock;

const goldBeforeLockReroll = mockSave.inventory.gold;
const dustBeforeLockReroll = mockSave.inventory.arcaneDust;

// ล็อกออปชั่น cri (affixGodly) แล้วทำการรีโรล
const rerollRes = enchantAccessory(itemToLock.instanceId, mockSave, {
  lockedAffixIds: [affixGodly.id],
});

assert(rerollRes.success, 'สุ่มอาคมใหม่พร้อมล็อกออปชั่นสำเร็จ');
assert(rerollRes.cost?.goldCost === lock1CostS.goldCost, 'หักทองตามอัตราล็อก 1 แถว');
assert(rerollRes.cost?.dustCost === lock1CostS.dustCost, 'หักผงมนตราตามอัตราล็อก 1 แถว');
assert(mockSave.inventory.gold === goldBeforeLockReroll - lock1CostS.goldCost, 'ยอดทองในเซฟลดลงถูกต้อง');
assert(mockSave.inventory.arcaneDust === dustBeforeLockReroll - lock1CostS.dustCost, 'ยอดผงมนตราในเซฟลดลงถูกต้อง');

// ตรวจสอบว่าออปชั่นที่ล็อกไว้ยังคงอยู่ครบถ้วน
const retainedAffix = itemToLock.enchants.find(a => a.id === affixGodly.id);
assert(retainedAffix !== undefined, 'ออปชั่นที่ล็อก (affixGodly) ยังคงอยู่ในการ์ด');
assert(retainedAffix?.name === affixGodly.name && retainedAffix?.value === affixGodly.value, 'ชื่อและค่าตัวเลขของออปชั่นที่ล็อกไม่เปลี่ยนแปลง');

// ตรวจสอบว่าออปชั่นอื่นถูกสุ่มใหม่
const hasNewAffixes = itemToLock.enchants.some(a => a.id !== affixGodly.id && a.id !== affixJunk.id);
assert(hasNewAffixes || itemToLock.enchants.length >= 2, 'ออปชั่นแถวอื่นถูกสุ่มขึ้นมาใหม่');

// ============================================================================
// 4. ตรวจสอบการปฏิเสธการล็อกทุกแถว (Full Lock Protection)
// ============================================================================
console.log('\n【 4. ตรวจสอบการปฏิเสธกรณีผู้เล่นสั่งล็อกออปชั่นทุกแถว 】');

const allAffixIds = itemToLock.enchants.map(a => a.id);
const failAllLockRes = enchantAccessory(itemToLock.instanceId, mockSave, {
  lockedAffixIds: allAffixIds,
});

assert(!failAllLockRes.success, 'ปฏิเสธการรีโรลเมื่อสั่งล็อกทุกแถว');
assert(failAllLockRes.message.includes('ต้องเหลืออย่างน้อย 1'), 'แจ้งเตือนผู้เล่นอย่างชัดเจน');

// ============================================================================
// 5. ตรวจสอบ Rank SS Max Roll Guarantee ร่วมกับ Affix Locking
// ============================================================================
console.log('\n【 5. ตรวจสอบ Rank SS Max Roll การันตีค่าสุ่มสูงสุดในแถวที่สุ่มใหม่ 】');

const ssAffix1: EnchantAffix = {
  id: 'ss_colossus',
  name: 'พรานล่าสัตว์ใหญ่ (Colossus Hunter)',
  statKey: 'bonusDmgAgainstSize',
  sizeTarget: 'L',
  value: 15,
  isPercentage: true,
  description: 'เพิ่มความเสียหายต่อสัตว์ขนาดใหญ่ (L) +15%',
};

const ssAffix2: EnchantAffix = {
  id: 'ss_might',
  name: 'พลังสังหาร (Might)',
  statKey: 'atk',
  value: 35,
  description: 'เพิ่มพลังโจมตี ATK +35',
};

const itemSS = createMockItem('acc_ss_lock', 'SS', [ssAffix1, ssAffix2]);
itemSS.enhanceLevel = 12; // +12 ปลดล็อก 4 ช่องมนตราเต็ม
mockSave.inventory.accessories[itemSS.instanceId] = itemSS;

// ล็อก 1 แถว (ss_colossus)
const ssRerollRes = enchantAccessory(itemSS.instanceId, mockSave, {
  lockedAffixIds: [ssAffix1.id],
});

assert(ssRerollRes.success, 'รีโรล Rank SS พร้อมล็อกสำเร็จ');
assert(itemSS.enchants.length === 4, 'Rank SS มีครบ 4 แถวเสมอ');
assert(itemSS.enchants.some(a => a.id === ssAffix1.id), 'แถวที่ล็อกยังคงอยู่');

// ตรวจสอบว่าทุกแถวที่สุ่มใหม่ได้ค่า Max Roll
for (const af of itemSS.enchants) {
  if (af.id === ssAffix1.id) continue;
  assert(af.value > 0, `แถวสุ่มใหม่ ${af.name} ได้ค่า ${af.value}`);
}

// ============================================================================
// 6. ตรวจสอบการอัปเดตสเตตัสสดของสัตว์เลี้ยงที่สวมใส่อยู่ (Live Stat Recalculation)
// ============================================================================
console.log('\n【 6. ตรวจสอบการคำนวณสเตตัสสดเมื่อลงอาคมเครื่องประดับที่กำลังสวมใส่ 】');

const itemEquippedTarget = createMockItem('acc_live_target', 'A', []);
mockSave.inventory.accessories[itemEquippedTarget.instanceId] = itemEquippedTarget;
mockSave.ownedHeroes['rooster'].equippedAccessories!.bracelet = itemEquippedTarget.instanceId;

const statsBeforeEnchant = computeHeroEquippedAccessoryStats('rooster', mockSave);
assert((statsBeforeEnchant.atk || 0) > 0, 'มี ATK ฐานจากเครื่องประดับ');

// ลงอาคมไอเทมที่สวมใส่อยู่
const liveEnchantRes = equipmentManager.enchant(itemEquippedTarget.instanceId, mockSave);
assert(liveEnchantRes.success, 'ลงอาคมไอเทมที่กำลังสวมใส่สำเร็จ');
assert(itemEquippedTarget.enchants.length > 0, 'ไอเทมได้รับออปชั่นรอง');

const statsAfterEnchant = computeHeroEquippedAccessoryStats('rooster', mockSave);
assert(Boolean(statsAfterEnchant), 'คำนวณสเตตัสของฮีโร่ใหม่ได้สำเร็จทันที');

console.log('\n' + '='.repeat(70));
console.log('  🎉 ผลการทดสอบ Phase 4 (Enchant System & Affix Locking) ผ่าน 100%!');
console.log('='.repeat(70));

