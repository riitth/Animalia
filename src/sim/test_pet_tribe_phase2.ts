/**
 * test_pet_tribe_phase2.ts: ชุดทดสอบระบบเผ่าสัตว์เลี้ยง Phase 2 (ออปชั่นรองสลักมนตราเฉพาะเผ่า)
 * - ตรวจสอบ 14 Tribe Enchant Affixes ใน ENCHANT_AFFIX_POOL (7 ตีเผ่า + 7 กันเผ่า, Fair Play Min-Max B/A/S/SS)
 * - ตรวจสอบว่าไม่เพิ่ม Set Bonus / Template สำหรับคราฟท์ใหม่ (อยู่เฉพาะ Enchant Sub-Stats เท่านั้น)
 * - ตรวจสอบการสุ่มแบบถ่วงน้ำหนัก (Weighted Rolling) ให้ค่าพลังหลักยังคงเป็นสัดส่วนใหญ่ และออกออปชั่นเผ่าครบถ้วน
 * - ตรวจสอบการรวมสเตตัส 4 ช่อง (computeHeroEquippedAccessoryStats) และ Hard Caps (50% Attack / 45% Reduction)
 * - ตรวจสอบ computeHeroTribeEnchantModifiers & computeEquipmentCombatModifiers
 * - ตรวจสอบการเรนเดอร์ป้ายเผ่า (.tribe-pill / .tribe-synergy) ใน UI Workshop & Inventory
 */

if (typeof (globalThis as any).localStorage === 'undefined') {
  const mem = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => { mem.set(k, String(v)); },
    removeItem: (k: string) => { mem.delete(k); },
    clear: () => { mem.clear(); },
  };
}

import {
  ALL_ANIMAL_TRIBES,
  isValidTribe,
  getTribeInfo,
  type AnimalTribe,
} from '../engine/pet_tribe';
import {
  TRIBE_DMG_BONUS_CAP_PCT,
  TRIBE_DMG_RED_CAP_PCT,
  SIZE_DMG_BONUS_CAP_PCT,
  SIZE_DMG_RED_CAP_PCT,
  ENCHANT_AFFIX_POOL,
  ACCESSORY_SETS,
  ACCESSORY_TEMPLATES,
  createAccessoryInstance,
  rollEnchantAffixes,
  computeHeroEquippedAccessoryStats,
  computeHeroTribeEnchantModifiers,
  computeEquipmentCombatModifiers,
  type AccessoryItem,
  type AccessoryRarity,
  type EnchantAffix,
} from '../engine/equipment_manager';
import { saveManager } from '../engine/save_manager';
import { renderEnchantTabHtml } from '../ui/workshop_modal';
import { renderInventoryViewHtml, setInventoryCategory, setSelectedInventoryAccessory } from '../ui/inventory_view';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบเผ่าสัตว์เลี้ยง Phase 2: Enchant Sub-Stats & Hard Caps     ');
console.log('======================================================================\n');

// 1. ตรวจสอบโครงสร้าง ENCHANT_AFFIX_POOL & No-New-Craft-Sets Policy
console.log('【 1. ตรวจสอบ 14 ออปชั่นมนตราเผ่าใน ENCHANT_AFFIX_POOL & Fair Play Min-Max 】');
const tribeAtkAffixes = ENCHANT_AFFIX_POOL.filter(a => a.statKey === 'bonusDmgAgainstTribe');
const tribeDefAffixes = ENCHANT_AFFIX_POOL.filter(a => a.statKey === 'dmgRedFromTribe');

assert(tribeAtkAffixes.length === 7, `พบออปชั่นตีเผ่าแรงขึ้นครบ 7 เผ่า (${tribeAtkAffixes.length}/7)`);
assert(tribeDefAffixes.length === 7, `พบออปชั่นลดดาเมจจากเผ่าครบ 7 เผ่า (${tribeDefAffixes.length}/7)`);

const rarities: AccessoryRarity[] = ['B', 'A', 'S', 'SS'];
for (const tribe of ALL_ANIMAL_TRIBES) {
  const atk = tribeAtkAffixes.find(a => a.tribeTarget === tribe);
  const def = tribeDefAffixes.find(a => a.tribeTarget === tribe);
  assert(Boolean(atk && isValidTribe(atk.tribeTarget)), `มีออปชั่นตีเผ่า ${tribe} (${atk?.id})`);
  assert(Boolean(def && isValidTribe(def.tribeTarget)), `มีออปชั่นกันเผ่า ${tribe} (${def?.id})`);

  for (const r of rarities) {
    const [aMin, aMax] = atk!.rollRange[r];
    const [dMin, dMax] = def!.rollRange[r];
    assert(aMin > 0 && aMax >= aMin, `${atk!.id} Rank ${r} ช่วง [${aMin}, ${aMax}] ถูกต้อง`);
    assert(dMin > 0 && dMax >= dMin, `${def!.id} Rank ${r} ช่วง [${dMin}, ${dMax}] ถูกต้อง`);
  }
  assert(atk!.descriptionFn(15).includes(getTribeInfo(tribe).name), `คำอธิบาย ${atk!.id} ระบุชื่อเผ่าถูกต้อง`);
  assert(def!.descriptionFn(12).includes(getTribeInfo(tribe).name), `คำอธิบาย ${def!.id} ระบุชื่อเผ่าถูกต้อง`);
}

// ตรวจสอบนโยบาย: ไม่มี Set/Template ใหม่สำหรับเผ่า (ค่าเผ่าต้องอยู่ใน Enchant Sub-Stats เท่านั้น)
const hasSetTribeStats = Object.values(ACCESSORY_SETS).some(
  s => Boolean(s.stats2pc?.tribeDamageBonus || s.stats2pc?.tribeDamageReduction || s.stats4pc?.tribeDamageBonus || s.stats4pc?.tribeDamageReduction)
);
const hasTplTribeStats = Object.values(ACCESSORY_TEMPLATES).some(
  t => Boolean(t.baseStats?.tribeDamageBonus || t.baseStats?.tribeDamageReduction)
);
assert(!hasSetTribeStats, `ACCESSORY_SETS ไม่มีโบนัสเผ่า (อยู่เฉพาะ Enchant Sub-Stats ตามมติ)`);
assert(!hasTplTribeStats, `ACCESSORY_TEMPLATES ไม่มีค่าฐานเผ่า (อยู่เฉพาะ Enchant Sub-Stats ตามมติ)`);

// 2. ตรวจสอบการสุ่มแบบถ่วงน้ำหนัก (Weighted Rolling)
console.log('\n【 2. ตรวจสอบความสมดุลของการสุ่มแบบถ่วงน้ำหนัก (500 ครั้ง) 】');
const baseStatKeys = new Set(['atk', 'def', 'maxHp', 'spd', 'cri', 'criDmg', 'hit', 'flee', 'armorBreak', 'block', 'maxSp']);
let baseRollCount = 0;
let sizeRollCount = 0;
let tribeRollCount = 0;
const seenTribes = new Set<AnimalTribe>();

for (let i = 0; i < 250; i++) {
  const rolledBracelet = rollEnchantAffixes('S', [], 'bracelet', 4);
  const rolledNecklace = rollEnchantAffixes('S', [], 'necklace', 4);
  for (const aff of [...rolledBracelet, ...rolledNecklace]) {
    if (baseStatKeys.has(aff.statKey)) {
      baseRollCount++;
    } else if (aff.statKey === 'bonusDmgAgainstSize' || aff.statKey === 'dmgRedFromSize') {
      sizeRollCount++;
    } else if (aff.statKey === 'bonusDmgAgainstTribe' || aff.statKey === 'dmgRedFromTribe') {
      tribeRollCount++;
      assert(isValidTribe(aff.tribeTarget), `ออปชั่นที่สุ่มได้ ${aff.id} มี tribeTarget=${aff.tribeTarget}`);
      assert(
        aff.minValue !== undefined && aff.maxValue !== undefined &&
        aff.minValue > 0 && aff.maxValue >= aff.minValue &&
        aff.value >= aff.minValue && aff.value <= aff.maxValue,
        `Fair Play range ของ ${aff.id} ถูกต้อง (${aff.minValue}-${aff.maxValue}, ได้ ${aff.value})`
      );
      seenTribes.add(aff.tribeTarget!);
    }
  }
}

const totalRolls = baseRollCount + sizeRollCount + tribeRollCount;
const basePct = (baseRollCount / totalRolls) * 100;
const tribePct = (tribeRollCount / totalRolls) * 100;
console.log(`    สัดส่วนจาก ${totalRolls} ออปชั่น: ค่าพลังหลัก ${basePct.toFixed(1)}%, ขนาด ${((sizeRollCount / totalRolls) * 100).toFixed(1)}%, เผ่า ${tribePct.toFixed(1)}%`);
assert(basePct >= 45, `ค่าพลังหลักยังเป็นสัดส่วนใหญ่ (${basePct.toFixed(1)}% >= 45%)`);
assert(tribePct >= 5 && tribePct <= 35, `ออปชั่นเผ่าออกในสัดส่วนเหมาะสม (${tribePct.toFixed(1)}%)`);
assert(seenTribes.size === 7, `สุ่มพบออปชั่นครบทั้ง 7 เผ่า (${seenTribes.size}/7)`);

// 3. ตรวจสอบ Aggregation + Hard Caps ของ Tribe & Size
console.log('\n【 3. ตรวจสอบการรวมสเตตัส 4 ช่อง & Hard Caps (50% ATK / 45% DEF) 】');
const save = saveManager.getData();
const heroId = 'cerberus';
if (!save.ownedHeroes[heroId]) {
  save.ownedHeroes[heroId] = {
    heroId,
    level: 10,
    stars: 3,
    xp: 0,
    copies: 1,
    equippedSkills: {},
    equippedAccessories: {},
  } as any;
}
save.inventory.accessories = {};

const makeEnchant = (partial: Partial<EnchantAffix>): EnchantAffix => ({
  id: partial.id || 'test_aff',
  name: partial.name || 'ทดสอบ',
  statKey: partial.statKey || 'bonusDmgAgainstTribe',
  value: partial.value ?? 10,
  minValue: partial.minValue ?? 10,
  maxValue: partial.maxValue ?? 20,
  isPercentage: true,
  description: partial.description || 'test',
  tribeTarget: partial.tribeTarget,
  sizeTarget: partial.sizeTarget,
});

const br = createAccessoryInstance('acc_bracelet_beast', 12)!;
br.enchants = [
  makeEnchant({ id: 't_atk_1', name: 'คมเขี้ยวพิฆาตแมลง', statKey: 'bonusDmgAgainstTribe', tribeTarget: 'insect', value: 35, description: 'ตีเผ่าแมลง/แมง แรงขึ้น +35%' }),
  makeEnchant({ id: 's_atk_1', name: 'นักล่าอสูรยักษ์', statKey: 'bonusDmgAgainstSize', sizeTarget: 'L', value: 25, description: 'ตีไซส์ L แรงขึ้น +25%' }),
];

const nk = createAccessoryInstance('acc_necklace_beast', 12)!;
nk.enchants = [
  makeEnchant({ id: 't_atk_2', name: 'คมเขี้ยวพิฆาตแมลง', statKey: 'bonusDmgAgainstTribe', tribeTarget: 'insect', value: 35, description: 'ตีเผ่าแมลง/แมง แรงขึ้น +35%' }),
  makeEnchant({ id: 't_def_1', name: 'เกราะกันวิหคเวหา', statKey: 'dmgRedFromTribe', tribeTarget: 'avian', value: 30, description: 'ลดดาเมจจากเผ่าวิหคเวหา 30%' }),
];

const r1 = createAccessoryInstance('acc_ring_beast_1', 12)!;
r1.enchants = [
  makeEnchant({ id: 't_def_2', name: 'เกราะกันวิหคเวหา', statKey: 'dmgRedFromTribe', tribeTarget: 'avian', value: 30, description: 'ลดดาเมจจากเผ่าวิหคเวหา 30%' }),
  makeEnchant({ id: 's_def_1', name: 'กำแพงต้านอสูรยักษ์', statKey: 'dmgRedFromSize', sizeTarget: 'L', value: 30, description: 'ลดดาเมจจากไซส์ L 30%' }),
];

const r2 = createAccessoryInstance('acc_ring_beast_2', 12)!;
r2.enchants = [
  makeEnchant({ id: 's_atk_2', name: 'นักล่าอสูรยักษ์', statKey: 'bonusDmgAgainstSize', sizeTarget: 'L', value: 25, description: 'ตีไซส์ L แรงขึ้น +25%' }),
  makeEnchant({ id: 's_def_2', name: 'กำแพงต้านอสูรยักษ์', statKey: 'dmgRedFromSize', sizeTarget: 'L', value: 30, description: 'ลดดาเมจจากไซส์ L 30%' }),
];

for (const acc of [br, nk, r1, r2]) {
  save.inventory.accessories[acc.instanceId] = acc;
}
save.ownedHeroes[heroId].equippedAccessories = {
  bracelet: br.instanceId,
  necklace: nk.instanceId,
  ring_left: r1.instanceId,
  ring_right: r2.instanceId,
};

const totalStats = computeHeroEquippedAccessoryStats(heroId, save);
assert(
  totalStats.tribeDamageBonus?.insect === TRIBE_DMG_BONUS_CAP_PCT,
  `โบนัสตีเผ่า insect (35% + 35% = 70%) ถูกจำกัดเพดานไว้ที่ ${TRIBE_DMG_BONUS_CAP_PCT}% (ได้ ${totalStats.tribeDamageBonus?.insect}%)`
);
assert(
  totalStats.tribeDamageReduction?.avian === TRIBE_DMG_RED_CAP_PCT,
  `ลดดาเมจเผ่า avian (30% + 30% = 60%) ถูกจำกัดเพดานไว้ที่ ${TRIBE_DMG_RED_CAP_PCT}% (ได้ ${totalStats.tribeDamageReduction?.avian}%)`
);
assert(
  totalStats.sizeDamageBonus?.L === SIZE_DMG_BONUS_CAP_PCT,
  `โบนัสตีไซส์ L (25% + 25% = 50%) ถูกจำกัดเพดานไว้ที่ ${SIZE_DMG_BONUS_CAP_PCT}% (ได้ ${totalStats.sizeDamageBonus?.L}%)`
);
assert(
  totalStats.sizeDamageReduction?.L === SIZE_DMG_RED_CAP_PCT,
  `ลดดาเมจไซส์ L (30% + 30% = 60%) ถูกจำกัดเพดานไว้ที่ ${SIZE_DMG_RED_CAP_PCT}% (ได้ ${totalStats.sizeDamageReduction?.L}%)`
);

// 4. ตรวจสอบ computeHeroTribeEnchantModifiers & computeEquipmentCombatModifiers
console.log('\n【 4. ตรวจสอบการคำนวณตัวคูณดาเมจรวม Tribe + Size Enchant Modifiers 】');
const tribeModOnly = computeHeroTribeEnchantModifiers(heroId, 'insect', save);
assert(tribeModOnly.bonusDmgPct === 50, `computeHeroTribeEnchantModifiers('insect').bonusDmgPct === 50`);

const attackerStats = totalStats; // +50% vs insect, +40% vs size L
const defenderStats = totalStats; // -45% from avian, -40% from size L
const combined = computeEquipmentCombatModifiers(
  attackerStats,
  'insect',
  'L',
  defenderStats,
  'avian',
  'L'
);
const expectedMult = ((1 + 50 / 100) * (1 + 40 / 100)) * Math.max(0.1, (1 - 45 / 100) * (1 - 40 / 100));
assert(
  Math.abs(combined.damageMultiplier - expectedMult) < 0.0001,
  `computeEquipmentCombatModifiers คำนวณตัวคูณตรงตามสูตร: ${combined.damageMultiplier.toFixed(4)} (คาดหวัง ${expectedMult.toFixed(4)})`
);
assert(
  combined.notes.some(n => n.includes('เผ่า')) && combined.notes.some(n => n.includes('ขนาด')),
  `combined.notes มีรายละเอียดทั้งโบนัสเผ่าและขนาด (${combined.notes.join(' | ')})`
);

// 5. ตรวจสอบการเรนเดอร์ใน UI Workshop & Inventory
console.log('\n【 5. ตรวจสอบการแสดงป้ายเผ่า (.tribe-pill) ใน UI Workshop & Inventory 】');
save.inventory.gold = 999999;
save.inventory.arcaneDust = 999;
const enchantTabHtml = renderEnchantTabHtml(br, save.inventory, new Set());
assert(enchantTabHtml.includes('tribe-synergy'), 'Workshop Enchant Tab ใส่คลาส tribe-synergy เมื่อมีออปชั่นเผ่า');
assert(enchantTabHtml.includes('tribe-pill tribe-insect'), 'Workshop Enchant Tab แสดงป้าย .tribe-pill.tribe-insect');
assert(enchantTabHtml.includes('ไซส์ L'), 'Workshop Enchant Tab แสดงป้ายไซส์ L ควบคู่ได้');

setInventoryCategory('accessories');
setSelectedInventoryAccessory(br.instanceId);
const invHtml = renderInventoryViewHtml();
assert(invHtml.includes('tribe-pill tribe-insect'), 'Inventory View Detail Modal แสดงป้าย .tribe-pill.tribe-insect');

console.log('\n✅ ผ่านการทดสอบระบบเผ่าสัตว์เลี้ยง Phase 2 ทั้งหมดเรียบร้อย!');
