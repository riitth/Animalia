/**
 * Test Suite: Pet Accessory & Equipment System — Phase 2 Implementation
 * 
 * ครอบคลุม:
 * 1. ตรวจสอบแคตตาล็อกเครื่องประดับครบ 4 เกรด (Rank B, A, S, SS)
 * 2. ตรวจสอบชุดเซ็ตระดับ S (abyssal_leviathan) และ SS (celestial_dragon, primordial_behemoth)
 * 3. ตรวจสอบการสวมใส่-ถอด (equip, unequip, unequipAll)
 * 4. ตรวจสอบการสลับแหวนซ้าย-ขวา (swapRings)
 * 5. ตรวจสอบนโยบาย Zero-Friction Gear Transfer (โยกย้ายระหว่างตัวละครทันทีโดยไม่มีค่าใช้จ่าย)
 * 6. ตรวจสอบการดึงรายการไอเทมที่สวมใส่ได้และการจัดเรียง (getEquippableItemsForSlot)
 * 7. ตรวจสอบระบบสวมใส่อัตโนมัติ (autoEquip)
 * 8. ตรวจสอบการคำนวณเซ็ตโบนัส 2 ชิ้น และ 4 ชิ้นของเซ็ต S และ SS
 * 9. ตรวจสอบการเชื่อมต่อสเตตัสเข้าสู่ BattleSession, TeamBattleSession และ CampaignManager
 */

import {
  equipmentManager,
  ACCESSORY_SETS,
  ACCESSORY_TEMPLATES,
  computeHeroEquippedAccessoryStats,
  type AccessorySlot,
  type AccessoryItem,
} from '../engine/equipment_manager';
import { saveManager, type PlayerSaveData } from '../engine/save_manager';
import { BattleSession } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';
import { campaignManager } from '../engine/campaign_manager';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`  ✓ ${message}`);
}

console.log('='.repeat(70));
console.log('  ทดสอบระบบเครื่องประดับสัตว์เลี้ยง Phase 2: Equip/Unequip & Set Synergy');
console.log('='.repeat(70));

// ============================================================================
// 1. ตรวจสอบแคตตาล็อก 4 เกรด (B, A, S, SS) และชุดเซ็ตใหม่
// ============================================================================
console.log('\n【 1. ตรวจสอบความสมบูรณ์ของแคตตาล็อก 4 เกรด (B, A, S, SS) 】');

const templates = equipmentManager.getAllTemplates();
const rarities = new Set(templates.map(t => t.rarity));
assert(rarities.has('B'), 'พบเครื่องประดับเกรด B (Starter Standalone)');
assert(rarities.has('A'), 'พบเครื่องประดับเกรด A');
assert(rarities.has('S'), 'พบเครื่องประดับเกรด S');
assert(rarities.has('SS'), 'พบเครื่องประดับเกรด SS (Mythical Sets)');

// ตรวจสอบเซ็ต S และ SS
const leviathanSet = ACCESSORY_SETS['abyssal_leviathan'];
assert(Boolean(leviathanSet), 'พบเซ็ต abyssal_leviathan (Rank S)');
assert(leviathanSet.stats2pc.maxSp === 30 && leviathanSet.stats2pc.def === 20, 'โบนัส 2pc ของ Leviathan ถูกต้อง (Max SP +30, DEF +20)');
assert(leviathanSet.stats4pc.atk === 35 && leviathanSet.stats4pc.cri === 12, 'โบนัส 4pc ของ Leviathan ถูกต้อง (ATK +35, CRI +12%)');

const dragonSet = ACCESSORY_SETS['celestial_dragon'];
assert(Boolean(dragonSet), 'พบเซ็ต celestial_dragon (Rank SS)');
assert(dragonSet.stats2pc.atk === 45 && dragonSet.stats2pc.maxHp === 250, 'โบนัส 2pc ของ Celestial Dragon ถูกต้อง (ATK +45, Max HP +250)');
assert(dragonSet.stats4pc.cri === 20 && dragonSet.stats4pc.criDmg === 40, 'โบนัส 4pc ของ Celestial Dragon ถูกต้อง (CRI +20%, CRI DMG +40%)');

const behemothSet = ACCESSORY_SETS['primordial_behemoth'];
assert(Boolean(behemothSet), 'พบเซ็ต primordial_behemoth (Rank SS)');
assert(behemothSet.stats2pc.maxHp === 350 && behemothSet.stats2pc.def === 40, 'โบนัส 2pc ของ Primordial Behemoth ถูกต้อง (Max HP +350, DEF +40)');
assert(behemothSet.stats4pc.block === 30 && behemothSet.stats4pc.def === 50, 'โบนัส 4pc ของ Primordial Behemoth ถูกต้อง (Block +30%, DEF +50)');

// ============================================================================
// 2. ตรวจสอบการสวมใส่-ถอด (Equip & Unequip Logic)
// ============================================================================
console.log('\n【 2. ตรวจสอบฟังก์ชันการสวมใส่และถอดเครื่องประดับ (Equip / Unequip) 】');

const save = JSON.parse(JSON.stringify(saveManager.getData())) as PlayerSaveData;

// สร้างไอเทมทดสอบ
const testBracelet = equipmentManager.createItem('acc_bracelet_dragon', 5);
const testNecklace = equipmentManager.createItem('acc_necklace_dragon', 5);
const testRing1 = equipmentManager.createItem('acc_ring_dragon_1', 3);
const testRing2 = equipmentManager.createItem('acc_ring_dragon_2', 3);

save.inventory.accessories[testBracelet.instanceId] = testBracelet;
save.inventory.accessories[testNecklace.instanceId] = testNecklace;
save.inventory.accessories[testRing1.instanceId] = testRing1;
save.inventory.accessories[testRing2.instanceId] = testRing2;

// ทดสอบสวมใส่ผิดประเภท (เช่น นำกำไลไปใส่ช่องสร้อย)
const invalidSlotRes = equipmentManager.equip('rooster', 'necklace', testBracelet.instanceId, save);
assert(!invalidSlotRes.success, 'ปฏิเสธการสวมใส่กำไลลงในช่องสร้อยคออย่างถูกต้อง');

// สวมใส่ลงช่องที่ถูกต้อง
const equipBraceletRes = equipmentManager.equip('rooster', 'bracelet', testBracelet.instanceId, save);
assert(equipBraceletRes.success, 'สวมใส่กำไลมังกรสวรรค์ลงช่อง bracelet สำเร็จ');
assert(save.ownedHeroes['rooster'].equippedAccessories?.bracelet === testBracelet.instanceId, 'ฮีโร่ rooster บันทึก instanceId ในช่อง bracelet ถูกต้อง');

// ถอดออกจากช่อง
const unequipRes = equipmentManager.unequip('rooster', 'bracelet', save);
assert(unequipRes.success, 'ถอดกำไลออกจากช่อง bracelet สำเร็จ');
assert(save.ownedHeroes['rooster'].equippedAccessories?.bracelet === undefined, 'ช่อง bracelet ว่างหลังถอด');

// ============================================================================
// 3. ตรวจสอบการสลับแหวนซ้าย-ขวา (swapRings)
// ============================================================================
console.log('\n【 3. ตรวจสอบการสลับแหวนซ้ายและขวา (swapRings) 】');

equipmentManager.equip('rooster', 'ring_left', testRing1.instanceId, save);
equipmentManager.equip('rooster', 'ring_right', testRing2.instanceId, save);

assert(save.ownedHeroes['rooster'].equippedAccessories?.ring_left === testRing1.instanceId, 'แหวนซ้ายติดตั้ง testRing1');
assert(save.ownedHeroes['rooster'].equippedAccessories?.ring_right === testRing2.instanceId, 'แหวนขวาติดตั้ง testRing2');

const swapRes = equipmentManager.swapRings('rooster', save);
assert(swapRes.success, 'สลับแหวนซ้าย-ขวาสำเร็จ');
assert(save.ownedHeroes['rooster'].equippedAccessories?.ring_left === testRing2.instanceId, 'แหวนซ้ายกลายเป็น testRing2 หลังสลับ');
assert(save.ownedHeroes['rooster'].equippedAccessories?.ring_right === testRing1.instanceId, 'แหวนขวากลายเป็น testRing1 หลังสลับ');

// ============================================================================
// 4. ตรวจสอบการถอดเครื่องประดับทั้งหมด (unequipAll)
// ============================================================================
console.log('\n【 4. ตรวจสอบการถอดเครื่องประดับทั้งหมด (unequipAll) 】');

equipmentManager.equip('rooster', 'bracelet', testBracelet.instanceId, save);
equipmentManager.equip('rooster', 'necklace', testNecklace.instanceId, save);

const unequipAllRes = equipmentManager.unequipAll('rooster', save);
assert(unequipAllRes.success, 'เรียก unequipAll สำเร็จ');
assert(unequipAllRes.unequippedCount === 4, 'ถอดเครื่องประดับออกครบทั้ง 4 ชิ้น (นับได้ 4)');
const roosterEq = save.ownedHeroes['rooster'].equippedAccessories || {};
assert(!roosterEq.bracelet && !roosterEq.necklace && !roosterEq.ring_left && !roosterEq.ring_right, 'ทุกช่องสวมใส่ว่างเปล่า 100%');

// ============================================================================
// 5. ตรวจสอบนโยบาย Zero-Friction Gear Transfer (โยกย้ายระหว่างตัวละครทันที)
// ============================================================================
console.log('\n【 5. ตรวจสอบ Zero-Friction Gear Transfer ระหว่างฮีโร่ 】');

// สวมใส่กำไลให้ rooster
equipmentManager.equip('rooster', 'bracelet', testBracelet.instanceId, save);
assert(save.ownedHeroes['rooster'].equippedAccessories?.bracelet === testBracelet.instanceId, 'rooster สวมใส่กำไลมังกรสวรรค์');

// ฮีโร่ cat ขอสวมใส่กำไลชิ้นเดียวกัน
const transferRes = equipmentManager.equip('cat', 'bracelet', testBracelet.instanceId, save);
assert(transferRes.success, 'cat สามารถสวมใส่กำไลชิ้นเดิมได้ทันที');
assert(save.ownedHeroes['cat'].equippedAccessories?.bracelet === testBracelet.instanceId, 'cat ได้รับกำไลมังกรสวรรค์เรียบร้อย');
assert(save.ownedHeroes['rooster'].equippedAccessories?.bracelet === undefined, 'ปลดกำไลออกจาก rooster อัตโนมัติโดยไม่มีค่าธรรมเนียม (Zero-Friction)');

// ============================================================================
// 6. ตรวจสอบการดึงรายการไอเทมที่สวมใส่ได้ (getEquippableItemsForSlot)
// ============================================================================
console.log('\n【 6. ตรวจสอบการดึงรายการไอเทมที่สวมใส่ได้และลำดับความสำคัญ 】');

// ให้ cat สวมใส่ testBracelet
// สร้างกำไลระดับ B และ S เพิ่มในคลัง
const bBracelet = equipmentManager.createItem('acc_bracelet_leather', 0);
const sBracelet = equipmentManager.createItem('acc_bracelet_beast', 2);
save.inventory.accessories[bBracelet.instanceId] = bBracelet;
save.inventory.accessories[sBracelet.instanceId] = sBracelet;

const equippableForCat = equipmentManager.getEquippableItemsForSlot('bracelet', 'cat', save);
assert(equippableForCat.length >= 3, 'พบกำไลที่สวมใส่ได้ครบตามจำนวนในคลัง');
assert(equippableForCat[0].isEquippedInThisSlot, 'ไอเทมที่กำลังสวมใส่อยู่ในช่องนี้ขึ้นอันดับ 1');
assert(equippableForCat[0].item.instanceId === testBracelet.instanceId, 'ชิ้นแรกคือ testBracelet ของ cat');

// ตรวจสอบมุมมองของ rooster: testBracelet จะต้องแสดงว่าถูกสวมใส่โดย cat
const equippableForRooster = equipmentManager.getEquippableItemsForSlot('bracelet', 'rooster', save);
const catItemInfo = equippableForRooster.find(i => i.item.instanceId === testBracelet.instanceId);
assert(Boolean(catItemInfo && catItemInfo.equippedHeroId === 'cat'), 'ตรวจพบว่า testBracelet กำลังถูกสวมใส่โดย cat');

// ============================================================================
// 7. ตรวจสอบระบบสวมใส่อัตโนมัติ (autoEquip)
// ============================================================================
console.log('\n【 7. ตรวจสอบระบบสวมใส่อัตโนมัติ (autoEquip) 】');

// rooster ตอนนี้ไม่มีเครื่องประดับเลย
const autoEquipRes = equipmentManager.autoEquip('rooster', save);
assert(autoEquipRes.success, 'รัน autoEquip ให้ rooster สำเร็จ');
assert(autoEquipRes.equippedCount > 0, `ติดตั้งไอเทมลงในช่องว่างอัตโนมัติ (${autoEquipRes.equippedCount} ช่อง)`);

// ตรวจสอบว่าไม่ได้แย่งไอเทมของ cat (testBracelet ยังต้องอยู่กับ cat)
assert(save.ownedHeroes['cat'].equippedAccessories?.bracelet === testBracelet.instanceId, 'autoEquip ไม่แย่งไอเทมที่สัตว์ตัวอื่นใช้งานอยู่');

// ============================================================================
// 8. ตรวจสอบการคำนวณเซ็ตโบนัส 2 ชิ้น และ 4 ชิ้นสำหรับชุดเซ็ตระดับ SS
// ============================================================================
console.log('\n【 8. ตรวจสอบเซ็ตโบนัสชุดมังกรสวรรค์บรรพกาล (Celestial Dragon - Rank SS) 】');

const dragonHeroSave = JSON.parse(JSON.stringify(save)) as PlayerSaveData;
equipmentManager.unequipAll('buffalo', dragonHeroSave);

// สวมใส่ 2 ชิ้น (bracelet + necklace)
equipmentManager.equip('buffalo', 'bracelet', testBracelet.instanceId, dragonHeroSave);
equipmentManager.equip('buffalo', 'necklace', testNecklace.instanceId, dragonHeroSave);

const stats2pc = computeHeroEquippedAccessoryStats('buffalo', dragonHeroSave);
// 2pc ให้ ATK +45, Max HP +250
// ตรวจสอบว่าโบนัส 2 ชิ้นถูกรวมเข้ากับสเตตัสไอเทม
const baseBracelet = equipmentManager.createItem('acc_bracelet_dragon', 5);
const baseNecklace = equipmentManager.createItem('acc_necklace_dragon', 5);
const expectedAtk2pc = (baseBracelet.baseStats.atk || 0) * 1.4 + 45; // Enhance +5 = 1.4x
assert(stats2pc.atk! >= 45, 'ได้รับโบนัสพลังโจมตี 2 ชิ้น ATK +45');
assert(stats2pc.maxHp! >= 250, 'ได้รับโบนัสพลังชีวิต 2 ชิ้น Max HP +250');

// สวมใส่ครบ 4 ชิ้น (+ ring 1 + ring 2)
equipmentManager.equip('buffalo', 'ring_left', testRing1.instanceId, dragonHeroSave);
equipmentManager.equip('buffalo', 'ring_right', testRing2.instanceId, dragonHeroSave);

const activeSetsBuffalo = equipmentManager.getHeroActiveSetBonuses('buffalo', dragonHeroSave);
assert(activeSetsBuffalo.length === 1, 'ตรวจพบชุดเซ็ตที่เปิดใช้งาน 1 เซ็ต');
assert(activeSetsBuffalo[0].count === 4, 'ใส่ครบ 4/4 ชิ้น');
assert(activeSetsBuffalo[0].active2pc && activeSetsBuffalo[0].active4pc, 'เปิดใช้งานทั้งโบนัส 2 ชิ้น และ 4 ชิ้น');

const stats4pc = computeHeroEquippedAccessoryStats('buffalo', dragonHeroSave);
assert(stats4pc.cri! >= 20, 'ได้รับโบนัสคริติคอล 4 ชิ้น CRI +20%');
assert(stats4pc.criDmg! >= 40, 'ได้รับโบนัสความแรงคริติคอล 4 ชิ้น CRI DMG +40%');
assert(stats4pc.armorBreak! >= 20, 'ได้รับโบนัสเจาะเกราะ 4 ชิ้น Armor Break +20%');

// ============================================================================
// 9. ตรวจสอบการเชื่อมต่อกับ BattleSession, TeamBattleSession และ CampaignManager
// ============================================================================
console.log('\n【 9. ตรวจสอบการส่งสเตตัสเครื่องประดับเข้าสู่ระบบต่อสู้ 】');

// ทดสอบสร้าง BattleSession แบบเดี่ยวพร้อมส่ง accessoryStatsA
const mockAccStats = { maxHp: 500, atk: 100, def: 50, spd: 20 };
const soloBattle = new BattleSession(['rooster'], ['cat'], {
  accessoryStatsA: [mockAccStats],
  enableSkillEffects: false,
});
const fighterA = soloBattle.teamA.fighters[0];
assert(fighterA.baseStats.maxHp >= 500, 'Fighter ใน BattleSession ได้รับ Max HP ที่รวมเครื่องประดับ');
assert(fighterA.hp === fighterA.baseStats.maxHp, 'HP เริ่มต้นเต็มตามค่าที่รวมเครื่องประดับ');

// ทดสอบ TeamBattleSession 2v2 บนกระดาน 3x3
const teamBattle = new TeamBattleSession(['rooster', 'buffalo'], ['cat', 'tapir'], {
  accessoryStatsA: [mockAccStats, mockAccStats],
  enableSkillEffects: false,
});
const squadFighterA0 = teamBattle.squadA.fighters[0];
assert(squadFighterA0.baseStats.atk >= 100, 'Team Fighter ใน TeamBattleSession ได้รับ ATK ที่รวมเครื่องประดับ');

// ทดสอบ CampaignManager createCampaignBattle
const campaignBattle = campaignManager.createCampaignBattle('stage_1_1');
assert(Boolean(campaignBattle.session), 'CampaignManager สร้าง session การต่อสู้สำเร็จ');
assert(campaignBattle.session.options.accessoryStatsA !== undefined, 'CampaignBattle ส่ง accessoryStatsA เข้า BattleSession อัตโนมัติ');

console.log('\n' + '='.repeat(70));
console.log('  🎉 การทดสอบ Pet Accessory System (Phase 2) ผ่านครบถ้วน 100%!');
console.log('='.repeat(70));

