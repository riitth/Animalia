/**
 * test_skill_auto_equip.ts
 * ชุดทดสอบระบบคำนวณและจัดสกิลอัตโนมัติ (Smart Auto-Equip Engine) - Phase 1
 * ตรวจสอบความถูกต้องตามกฎเกม 100%:
 * 1. เติมเต็มช่องว่างให้ครบ 4 ช่องจากสัตว์เลี้ยงเริ่มต้นที่มี 1 สกิล
 * 2. ลำดับความสำคัญของธาตุตรงสัตว์เลี้ยง (+50 คะแนน / โบนัสออกสกิล ×1.2)
 * 3. ลำดับความสำคัญของเลเวลสกิล (Lv.1 - Lv.5) และ Tier (S/M/L)
 * 4. กฎจำกัดสายวิชา/ธาตุละไม่เกิน 2 ท่า (MAX_SKILLS_PER_BRANCH = 2) อย่างเคร่งครัด
 * 5. ความสอดคล้องกับ Role ของสัตว์เลี้ยง (Striker, Tank, Controller, Supporter)
 * 6. พฤติกรรมเมื่อติดตั้งครบ 4 ช่องอยู่แล้ว (ตรวจสอบชุดที่ดีที่สุด / อัปเกรด)
 * 7. กรณีขอบเขตพิเศษ (Edge Cases): สัตว์ไม่มีในคลัง, บัญชีมีสกิลไม่ถึง 4 สกิล
 */

import { saveManager } from '../engine/save_manager';
import { skillBoardManager, computeSkillScoreForHero, autoEquipHeroSkills } from '../engine/skill_board_manager';
import { MAX_SKILLS_PER_BRANCH } from '../engine/combat';
import { renderHeroesViewHtml, setPetDetailTab, setPetViewMode } from '../ui/heroes_view';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ [FAIL] ${msg}`);
    throw new Error(`Assertion failed: ${msg}`);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('================================================================================');
console.log('  ทดสอบระบบจัดเรียงสกิลอัตโนมัติ Phase 1: Smart Auto-Equip Engine & Scoring');
console.log('================================================================================\n');

// รีเซ็ตเซฟข้อมูลสำหรับการทดสอบ
saveManager.reset();
const save = saveManager.getData();

// -----------------------------------------------------------------------------
// หมวดที่ 1: ตรวจสอบการคำนวณคะแนนความเหมาะสม (Priority Scoring Engine)
// -----------------------------------------------------------------------------
console.log('【 1. ตรวจสอบการคำนวณคะแนนความเหมาะสม (Priority Scoring Engine) 】');

const fireHeroMeta = { id: 'rooster', name: 'ไก่', element: 'fire', role: 'Striker', archetype: 'ATK' };
const fireSmall = skillBoardManager.getSkill('fire_s')!;
const waterSmall = skillBoardManager.getSkill('water_s')!;

// 1.1 ธาตุตรงกันได้รับโบนัส +50 คะแนน
const waterHeroMeta = { id: 'crocodile', name: 'จระเข้', element: 'water', role: 'Striker', archetype: 'ATK' };
const waterScoreOnWater = computeSkillScoreForHero(waterSmall, waterHeroMeta, 1);
const waterScoreOnFire = computeSkillScoreForHero(waterSmall, fireHeroMeta, 1);
assert(waterScoreOnWater > waterScoreOnFire, 'สกิลธาตุน้ำมีคะแนนสูงกว่าเมื่อประเมินสำหรับสัตว์เลี้ยงธาตุน้ำ');
assert(waterScoreOnWater - waterScoreOnFire === 50, 'ความต่างคะแนนธาตุตรงกันคือ 50 คะแนน (+โบนัส ×1.2 ในการรบ)');

// 1.2 เลเวลสกิลสูงกว่าได้คะแนนมากกว่า (+10 ต่อเลเวล)
const fireScoreLv1 = computeSkillScoreForHero(fireSmall, fireHeroMeta, 1);
const fireScoreLv5 = computeSkillScoreForHero(fireSmall, fireHeroMeta, 5);
assert(fireScoreLv5 - fireScoreLv1 === 40, 'สกิล Lv.5 ได้คะแนนมากกว่า Lv.1 อยู่ 40 คะแนน (+10 ต่อเลเวล)');

// 1.3 Tier สูงกว่าได้คะแนนมากกว่า (L: 30, M: 20, S: 10)
const fireMed = skillBoardManager.getSkill('fire_m1');
if (fireMed) {
  const medScore = computeSkillScoreForHero(fireMed, fireHeroMeta, 1);
  assert(medScore > fireScoreLv1, 'สกิล Tier M ได้คะแนนพื้นฐานสูงกว่า Tier S');
}

// 1.4 Role Synergy: สายแทงค์ให้ความสำคัญกับสกิลป้องกัน/ฟื้นฟู
const tankHeroMeta = { id: 'buffalo', name: 'ควาย', element: 'earth', role: 'Tank', archetype: 'DEF' };
const medicalSmall = skillBoardManager.getSkill('medical_s')!;
const tankMedScore = computeSkillScoreForHero(medicalSmall, tankHeroMeta, 1);
const strikerMedScore = computeSkillScoreForHero(medicalSmall, fireHeroMeta, 1);
assert(tankMedScore > strikerMedScore, 'สัตว์เลี้ยงสาย Tank ได้คะแนน synergy กับสกิลฟื้นฟู/ป้องกันสูงกว่าสาย Striker');

console.log('');

// -----------------------------------------------------------------------------
// หมวดที่ 2: จำลองสัตว์เลี้ยงเริ่มต้นที่มี 1 สกิล และ 3 ช่องว่าง (Fill Empty Slots)
// -----------------------------------------------------------------------------
console.log('【 2. จำลองสัตว์เลี้ยงเริ่มต้นที่มี 1 สกิล และ 3 ช่องว่าง (Fill Empty Slots) 】');

// จำลองไก่มีเพียง 1 สกิลเริ่มต้น fire_s (เหมือนในรูปภาพของผู้ใช้)
saveManager.setHeroSkills('rooster', ['fire_s']);
const roosterBefore = saveManager.getData().ownedHeroes['rooster'];
assert(roosterBefore.customSkills.length === 1, 'ก่อนจัดเรียง ไก่มีสกิล 1 ช่อง');
assert(roosterBefore.customSkills[0] === 'fire_s', 'ช่องแรกเป็นสกิลประจำธาตุ fire_s');

const autoRes = skillBoardManager.autoEquipSkills('rooster');
assert(autoRes.success === true, 'ดำเนินการจัดเรียงสกิลอัตโนมัติสำเร็จ');
assert(autoRes.changed === true, 'มีการเปลี่ยนแปลงชุดสกิล (changed === true)');
assert(autoRes.newlyEquippedCount === 3, 'มีการเติมสกิลใหม่ลงในช่องว่าง 3 ช่อง');
assert(autoRes.equippedSkills.length === 4, 'ผลลัพธ์มีสกิลครบทั้ง 4 ช่อง');
assert(autoRes.equippedSkills[0] === 'fire_s', 'สกิลเดิมในช่องแรกยังคงรักษาไว้อย่างถูกต้อง');

// ตรวจสอบว่าใน SaveManager ถูกบันทึกแล้วจริง
const roosterAfter = saveManager.getData().ownedHeroes['rooster'];
assert(roosterAfter.customSkills.length === 4, 'ใน SaveManager ไก่มีสกิลครบ 4 ช่องแล้ว');
assert(!roosterAfter.customSkills.includes(''), 'ไม่มีช่องว่างเหลืออยู่ใน 4 ช่อง');

// ตรวจสอบกฎไม่มีสกิลซ้ำ
const uniqueSkills = new Set(roosterAfter.customSkills);
assert(uniqueSkills.size === 4, 'ไม่มีสกิลซ้ำกันในทั้ง 4 ช่อง');

// ตรวจสอบกฎโควตาสายวิชาไม่เกิน 2 ท่า
const branchCounts = new Map<string, number>();
for (const sId of roosterAfter.customSkills) {
  const sk = skillBoardManager.getSkill(sId)!;
  const count = (branchCounts.get(sk.branch) || 0) + 1;
  branchCounts.set(sk.branch, count);
  assert(count <= MAX_SKILLS_PER_BRANCH, `สายวิชา [${sk.branch}] ไม่เกินโควตา ${MAX_SKILLS_PER_BRANCH} ท่า (ปัจจุบัน: ${count})`);
}

console.log(`  -> ข้อความแจ้งเตือน: "${autoRes.message}"\n`);

// -----------------------------------------------------------------------------
// หมวดที่ 3: ตรวจสอบความถูกต้องของการเคารพกฎจำกัด 2 ท่าต่อสาย (MAX_SKILLS_PER_BRANCH = 2)
// -----------------------------------------------------------------------------
console.log('【 3. ตรวจสอบกฎจำกัดสายวิชาละไม่เกิน 2 ท่า (MAX_SKILLS_PER_BRANCH = 2) 】');

// ปลดล็อกสกิลธาตุไฟทั้งหมดในระบบ (fire_s, fire_m1, fire_m2, fire_l)
const fireSkillIds = ['fire_s', 'fire_m1', 'fire_m2', 'fire_l'];
for (const fId of fireSkillIds) {
  if (!saveManager.getData().unlockedSkills.includes(fId)) {
    saveManager.getData().unlockedSkills.push(fId);
    saveManager.getData().skillLevels[fId] = 3;
  }
}

// สั่งจัดเรียงใหม่แบบบังคับ (forceRebuild) สำหรับสัตว์เลี้ยงธาตุไฟ
const forceRes = skillBoardManager.autoEquipSkills('rooster', { forceRebuild: true });
assert(forceRes.success === true, 'จัดเรียงสกิลใหม่แบบ forceRebuild สำเร็จ');

const fireBranchSkills = forceRes.equippedSkills.filter(sId => {
  const sk = skillBoardManager.getSkill(sId);
  return sk?.branch === 'fire';
});
assert(fireBranchSkills.length === 2, `ติดตั้งสกิลธาตุไฟได้สูงสุดเพียง 2 ท่าตามกฎ (พบ: ${fireBranchSkills.length} ท่า: ${fireBranchSkills.join(', ')})`);

const otherBranchSkills = forceRes.equippedSkills.filter(sId => {
  const sk = skillBoardManager.getSkill(sId);
  return sk?.branch !== 'fire';
});
assert(otherBranchSkills.length === 2, `อีก 2 ช่องที่เหลือถูกเติมด้วยสายวิชาอื่น (พบ: ${otherBranchSkills.length} ท่า: ${otherBranchSkills.join(', ')})`);

console.log('');

// -----------------------------------------------------------------------------
// หมวดที่ 4: ตรวจสอบพฤติกรรมเมื่อติดตั้งครบ 4 ช่องที่ดีที่สุดอยู่แล้ว (No-op / Idempotent)
// -----------------------------------------------------------------------------
console.log('【 4. ตรวจสอบพฤติกรรมเมื่อติดตั้งชุดสกิลที่ดีที่สุดครบ 4 ช่องอยู่แล้ว 】');

const repeatRes = skillBoardManager.autoEquipSkills('rooster');
assert(repeatRes.success === true, 'ฟังก์ชันทำงานสำเร็จ');
assert(repeatRes.changed === false, 'ไม่มีการเปลี่ยนแปลง (changed === false)');
assert(repeatRes.newlyEquippedCount === 0, 'newlyEquippedCount เป็น 0');
assert(repeatRes.replacedCount === 0, 'replacedCount เป็น 0');
assert(repeatRes.message.includes('ครบทั้ง 4 ช่องอยู่แล้ว'), 'แจ้งเตือนว่าติดตั้งชุดสกิลที่ดีที่สุดครบทั้ง 4 ช่องอยู่แล้ว');

console.log(`  -> ข้อความแจ้งเตือน: "${repeatRes.message}"\n`);

// -----------------------------------------------------------------------------
// หมวดที่ 5: ตรวจสอบการอัปเกรดแทนที่เมื่อมีสกิลที่ดีกว่าอย่างเห็นได้ชัด
// -----------------------------------------------------------------------------
console.log('【 5. ตรวจสอบการอัปเกรดแทนที่สกิลเดิมเมื่อมีสกิลที่ดีกว่า 】');

// สัตว์เลี้ยงแมว (ธาตุลม) แอบใส่สกิลดินและน้ำเลเวล 1 ไว้ครบ 4 ช่อง
saveManager.setHeroSkills('cat', ['earth_s', 'water_s', 'ice_s', 'plant_s']);
assert(saveManager.getData().ownedHeroes['cat'].customSkills.length === 4, 'แมวมีสกิลนอกธาตุ 4 ช่อง');

// อัปเลเวลสกิลลม wind_s เป็น Lv.5 และปลดล็อก wind_m1
saveManager.getData().skillLevels['wind_s'] = 5;
if (!saveManager.getData().unlockedSkills.includes('wind_m1')) {
  saveManager.getData().unlockedSkills.push('wind_m1');
  saveManager.getData().skillLevels['wind_m1'] = 4;
}

const catUpgradeRes = skillBoardManager.autoEquipSkills('cat');
assert(catUpgradeRes.success === true, 'อัปเกรดสกิลให้แมวสำเร็จ');
assert(catUpgradeRes.changed === true, 'มีการเปลี่ยนแปลงชุดสกิลเพื่อสิ่งที่ดีกว่า');
assert(catUpgradeRes.equippedSkills.includes('wind_s'), 'สกิลลม Lv.5 (wind_s) ได้รับการติดตั้งให้แมวทันที');
assert(catUpgradeRes.replacedCount > 0, `มีสกิลถูกแทนที่ด้วยสกิลที่ดีกว่า ${catUpgradeRes.replacedCount} ช่อง`);

console.log(`  -> ข้อความแจ้งเตือน: "${catUpgradeRes.message}"\n`);

// -----------------------------------------------------------------------------
// หมวดที่ 6: กรณีขอบเขตพิเศษและการจัดการข้อผิดพลาด (Edge Cases & Safety)
// -----------------------------------------------------------------------------
console.log('【 6. กรณีขอบเขตพิเศษและการจัดการข้อผิดพลาด (Edge Cases & Safety) 】');

// 6.1 ไม่พบสัตว์เลี้ยงในคลัง
const notFoundRes = skillBoardManager.autoEquipSkills('non_existing_monster');
assert(notFoundRes.success === false, 'ปฏิเสธเมื่อไม่พบรหัสสัตว์เลี้ยง');
assert(notFoundRes.error === 'HERO_NOT_FOUND', 'ส่ง error code HERO_NOT_FOUND');

// 6.2 กรณีบัญชีมีสกิลปลดล็อกน้อยกว่า 4 สกิล (จำลองผู้เล่นใหม่มาก)
const originalUnlocked = [...saveManager.getData().unlockedSkills];
saveManager.getData().unlockedSkills = ['fire_s', 'martial_s']; // มีแค่ 2 สกิล
saveManager.setHeroSkills('buffalo', []); // ควายยังไม่มีสกิล

const partialRes = skillBoardManager.autoEquipSkills('buffalo');
assert(partialRes.success === true, 'จัดเรียงสำเร็จแม้มีสกิลในบัญชีไม่ถึง 4 สกิล');
assert(partialRes.changed === true, 'มีการสวมใส่สกิล');
const activeBuffaloSkills = partialRes.equippedSkills.filter(Boolean);
assert(activeBuffaloSkills.length === 2, `ติดตั้งได้ 2 ช่องตามจำนวนสกิลที่มี (${activeBuffaloSkills.join(', ')})`);
assert(partialRes.equippedSkills[2] === '' && partialRes.equippedSkills[3] === '', 'ช่องที่เหลือเป็นช่องว่างอย่างปลอดภัย');

// คืนค่าเซฟกลับสู่เดิม
saveManager.getData().unlockedSkills = originalUnlocked;

// -----------------------------------------------------------------------------
// หมวดที่ 7: ตรวจสอบการผสานรวม UI และปุ่ม 1-Click ใน Tab 3 (UI Integration)
// -----------------------------------------------------------------------------
console.log('\n【 7. ตรวจสอบการผสานรวม UI และปุ่ม 1-Click ใน Tab 3 (UI Integration) 】');

setPetViewMode('detail', 'rooster');
setPetDetailTab('skills');
const skillsHtml = renderHeroesViewHtml();

assert(skillsHtml.includes('btn-auto-equip-skills'), 'พบปุ่ม btn-auto-equip-skills บนหน้าจอ Tab 3');
assert(skillsHtml.includes('⚡ จัดเรียงอัตโนมัติ'), 'ปุ่มแสดงข้อความ "⚡ จัดเรียงอัตโนมัติ" ชัดเจน');
assert(skillsHtml.includes('data-hero-id="rooster"'), 'ปุ่มมี attribute data-hero-id="rooster" ถูกต้อง');
assert(skillsHtml.includes('btn-goto-skill-board'), 'ปุ่ม [ ⚙️ ปรับแต่งสกิล ] ยังคงอยู่เคียงข้างกันอย่างสมบูรณ์');
assert(skillsHtml.includes('skills-header-actions'), 'ปุ่มทั้งสองถูกจัดวางในกลุ่ม skills-header-actions สไตล์ MMORPG');
assert(skillsHtml.includes('tab-desc-note'), 'แบนเนอร์คำแนะนำของแท็บสกิลมีอยู่ครบถ้วน');

// ทดสอบเรียก autoEquipHeroSkills โดยตรงเพื่อจำลองพฤติกรรม 1-Click
const heroBeforeClick = saveManager.getData().ownedHeroes['rooster'];
saveManager.setHeroSkills('rooster', ['fire_s']); // จำลองสัตว์เลี้ยงมี 1 สกิล
const clickRes = autoEquipHeroSkills('rooster');
assert(clickRes.success === true, 'ฟังก์ชันผู้ช่วย autoEquipHeroSkills ทำงานสำเร็จ');
const skillsHtmlAfter = renderHeroesViewHtml();
assert(!skillsHtmlAfter.includes('ช่องว่าง (คลิกเพื่อติดตั้งสกิล)'), 'หลังกดจัดเรียงอัตโนมัติ ไม่มีช่องว่างเหลืออยู่ในการเรนเดอร์');

console.log('\n================================================================================');
console.log('  🎉 สรุปผล: ผ่านการทดสอบ Phase 1 & 2: Smart Auto-Equip ครบ 100% ทุกกรณี!');
console.log('================================================================================');
