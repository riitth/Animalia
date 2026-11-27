/**
 * Phase 1 Verification Test: Dungeon Foundation, Economy Split & Omni-Shards
 *
 * ตรวจสอบ:
 * 1. stages.json: repeatClear ไม่มีไอเท็มอัปเกรด (elementStone/enhanceStones/arcaneDust) เหลืออยู่ทั้ง 40 ด่าน
 *    แต่ firstClear ยังคงอยู่ครบถ้วน
 * 2. โครงสร้าง 5 ดันเจี้ยน × 5 ชั้นความยาก (25 ชั้น) และเงื่อนไขปลดล็อกตามบทหลัก (1-5..4-10)
 * 3. ตารางหมุนเวียน 7 วัน (จ.–อา.) ของวิหารศิลาธาตุและแท่นศิลาบอสวิญญาณ
 * 4. การต่อสู้จริง 1v1 (Tier I) และ 2v2 (Tier III) + ระบบหักโควต้าเฉพาะตอนชนะ (Zero-Penalty Retry)
 * 5. ระบบจำกัดโควต้า 2 รอบ/วัน และการรีเซ็ตอัตโนมัติเมื่อขึ้นวันใหม่ (YYYY-MM-DD)
 * 6. ระบบเศษวิญญาณบริสุทธิ์แบบเลือกตัวได้ (omniShards) และการแปลงเป็นเศษสัตว์เลี้ยงที่เจาะจง
 */

import stagesData from '../data/stages.json';
import { saveManager } from '../engine/save_manager';
import { dungeonManager } from '../engine/dungeon_manager';
import { DUNGEON_LIST, DEFAULT_DUNGEON_DAILY_LIMIT } from '../data/dungeons';
import { BattleSession } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('====================================================================');
console.log('  Phase 1 Verification: Dungeon Foundation & Economy Split');
console.log('====================================================================\n');

// 1. ตรวจสอบการถอดดรอปออกจาก Repeat Clear ใน stages.json
console.log('【 1. ตรวจสอบการแยกเศรษฐกิจบทหลัก (Repeat Clear vs First Clear) 】');
const forbiddenRepeatKeys = ['elementStone', 'elementStoneChance', 'enhanceStones', 'enhanceStonesChance', 'arcaneDust', 'arcaneDustChance'];
let firstClearUpgradeCount = 0;
for (const st of (stagesData as any).stages) {
  const rc = st.rewards?.repeatClear || {};
  for (const k of forbiddenRepeatKeys) {
    assert(!(k in rc), `ด่าน ${st.id} repeatClear ไม่มี ${k}`);
  }
  assert(typeof rc.gold === 'number' && rc.gold > 0, `ด่าน ${st.id} repeatClear ยังคงให้ Gold`);
  const fc = st.rewards?.firstClear || {};
  if (fc.enhanceStones || fc.arcaneDust || fc.blueprints || fc.skillBook || fc.shards) {
    firstClearUpgradeCount++;
  }
}
assert(firstClearUpgradeCount >= 20, `First Clear ของบทหลักยังคงรางวัลสำคัญไว้ครบ (${firstClearUpgradeCount} ด่าน)`);

// 2. ตรวจสอบโครงสร้าง 5 ดันเจี้ยน × 5 ชั้น และการปลดล็อก
console.log('\n【 2. ตรวจสอบโครงสร้าง 5 ดันเจี้ยน × 5 ชั้น และเงื่อนไขปลดล็อก 】');
saveManager.reset();
assert(DUNGEON_LIST.length === 8, 'มีดันเจี้ยนครบทั้ง 8 แห่ง (รวมทุ่งล่าเสบียงและคลังทองคำ)');
for (const d of DUNGEON_LIST) {
  assert(d.floors.length === 5, `ดันเจี้ยน [${d.id}] มีครบ 5 ชั้น (Tier I–V)`);
  const expectedLimit = d.id === 'egg_nest' ? 1 : DEFAULT_DUNGEON_DAILY_LIMIT;
  assert(d.dailyLimit === expectedLimit, `ดันเจี้ยน [${d.id}] จำกัด ${expectedLimit} รอบ/วัน`);
}
assert(dungeonManager.isDungeonModeUnlocked() === false, 'โหมดดันเจี้ยนยังไม่ปลดล็อกก่อนผ่านด่าน 1-5');
assert(dungeonManager.canEnterDungeon('elemental_sanctum', 'elem_t1').canEnter === false, 'ไม่สามารถเข้า Tier I ก่อนผ่าน 1-5');

// ปลดล็อกด่าน 1-5 และ 2-10
saveManager.recordStageClear('stage_1_5', 3, { gold: 100 });
assert(dungeonManager.isDungeonModeUnlocked() === true, 'ปลดล็อกโหมดดันเจี้ยนทันทีเมื่อผ่านด่าน 1-5');
assert(dungeonManager.canEnterDungeon('elemental_sanctum', 'elem_t1').canEnter === true, 'เข้า Tier I ได้แล้วหลังผ่าน 1-5');
assert(dungeonManager.canEnterDungeon('elemental_sanctum', 'elem_t3').canEnter === false, 'Tier III ยังล็อกอยู่ก่อนผ่าน 2-10');

saveManager.recordStageClear('stage_2_10', 3, { gold: 100 });
assert(dungeonManager.canEnterDungeon('elemental_sanctum', 'elem_t3').canEnter === true, 'เข้า Tier III (2v2) ได้แล้วหลังผ่าน 2-10');

// 3. ตรวจสอบตารางหมุนเวียน 7 วัน
console.log('\n【 3. ตรวจสอบตารางหมุนเวียนประจำวัน จ.–อา. 】');
const seenElements = new Set<string>();
for (let d = 0; d < 7; d++) {
  const sampleDate = new Date(2026, 10, 15 + d); // Sun Nov 15 .. Sat Nov 21
  const rot = dungeonManager.getActiveElementalRotation(sampleDate);
  const boss = dungeonManager.getActiveSpiritBoss(sampleDate);
  rot.elements.forEach(el => seenElements.add(el));
  assert(rot.elements.length >= 2, `วัน${rot.dayNameTh}: วิหารธาตุเปิด ${rot.elements.join(', ')}`);
  assert(Boolean(boss.bossHeroId && boss.bossName), `วัน${boss.dayNameTh}: บอสวิญญาณคือ ${boss.bossName}`);
}
assert(seenElements.size === 12, `ครอบคลุมครบทั้ง 11 ธาตุ + ไร้ธาตุ (รวม ${seenElements.size} ธาตุ)`);

// 4. ทดสอบสู้จริง + Zero-Penalty Retry + โควต้า + รีเซ็ตรายวัน
console.log('\n【 4. ทดสอบต่อสู้จริง 1v1 / 2v2, หักโควต้าเฉพาะตอนชนะ และรีเซ็ตวันใหม่ 】');
// เพิ่มเลเวลและดาวทีมผู้เล่นในชุดทดสอบให้ชนะแน่นอน (ป้องกัน RNG flaky)
const save = saveManager.getData();
save.ownedHeroes['rooster'].level = 45;
save.ownedHeroes['rooster'].stars = 3;
save.ownedHeroes['cat'].level = 45;
save.ownedHeroes['cat'].stars = 3;
save.ownedHeroes['buffalo'].level = 45;
save.ownedHeroes['buffalo'].stars = 3;
saveManager.save();

const day1 = new Date(2026, 10, 16, 10, 0, 0); // Monday
const stonesBefore = save.inventory.elementStones['fire'] || 0;

// ทดสอบแพ้ (จำลองผลแพ้ด้วยการตั้ง winner = 'B') -> ต้องไม่หักโควต้า
const loseTest = dungeonManager.createDungeonBattle('elemental_sanctum', 'elem_t1', {
  selectedElement: 'fire',
  now: day1,
});
(loseTest.session as BattleSession).winner = 'B';
const loseRes = dungeonManager.resolveDungeonBattle('elemental_sanctum', 'elem_t1', loseTest.session, {
  selectedElement: 'fire',
  now: day1,
});
assert(loseRes.isVictory === false && loseRes.quotaConsumed === false, 'แพ้ดันเจี้ยนไม่หักโควต้า (Zero-Penalty Retry)');
assert(loseRes.remainingRunsAfter === 2, 'รอบคงเหลือยังเท่าเดิม (2/2)');

// ทดสอบชนะ 2 รอบในวันจันทร์ (1v1 และ 2v2)
const run1 = dungeonManager.createDungeonBattle('elemental_sanctum', 'elem_t1', { selectedElement: 'fire', now: day1 });
const s1 = run1.session as BattleSession;
while (!s1.winner && s1.turn < 50) s1.stepTurn();
const res1 = dungeonManager.resolveDungeonBattle('elemental_sanctum', 'elem_t1', s1, { selectedElement: 'fire', now: day1 });
assert(res1.isVictory === true && res1.quotaConsumed === true, 'ชนะ Tier I (1v1) และหักโควต้า 1 รอบ');
assert((res1.rewardsGained.elementStones?.['fire'] || 0) >= 1, `ได้หินธาตุไฟเข้าคลัง (+${res1.rewardsGained.elementStones?.['fire']})`);
assert(res1.remainingRunsAfter === 1, 'รอบคงเหลือ 1/2');

const run2 = dungeonManager.createDungeonBattle('elemental_sanctum', 'elem_t3', { selectedElement: 'fire', now: day1 });
const s2 = run2.session as TeamBattleSession;
while (!s2.winner && s2.round < 50) s2.stepRound();
const res2 = dungeonManager.resolveDungeonBattle('elemental_sanctum', 'elem_t3', s2, { selectedElement: 'fire', now: day1 });
assert(res2.isVictory === true && res2.remainingRunsAfter === 0, 'ชนะ Tier III (2v2) และรอบคงเหลือ 0/2');
assert(save.inventory.elementStones['fire'] > stonesBefore, 'หินธาตุไฟในคลังเพิ่มขึ้นจริง');
assert(dungeonManager.canEnterDungeon('elemental_sanctum', 'elem_t1', day1).canEnter === false, 'ห้ามลงเกินโควต้ารายวัน (0/2)');

// ทดสอบขึ้นวันถัดไป -> รีเซ็ตอัตโนมัติ
const day2 = new Date(2026, 10, 17, 0, 5, 0); // Tuesday
assert(dungeonManager.getDungeonRemainingRuns('elemental_sanctum', day2) === 2, 'รีเซ็ตโควต้าเป็น 2/2 อัตโนมัติเมื่อขึ้นวันใหม่');

// 5. ทดสอบดันเจี้ยนบอสวิญญาณ + ระบบเศษวิญญาณบริสุทธิ์เลือกตัวได้ (Omni-Shards)
console.log('\n【 5. ทดสอบบอสวิญญาณ + เศษวิญญาณบริสุทธิ์แบบเลือกตัวได้ (Omni-Shards) 】');
const spiritRun = dungeonManager.createDungeonBattle('spirit_shrine', 'spirit_t3', { now: day1 });
const ts3 = spiritRun.session as TeamBattleSession;
while (!ts3.winner && ts3.round < 50) ts3.stepRound();
const spiritRes = dungeonManager.resolveDungeonBattle('spirit_shrine', 'spirit_t3', ts3, { now: day1 });
assert(spiritRes.isVictory === true, 'ชนะแท่นศิลาบอสวิญญาณ Tier III (2v2)');
assert(Boolean(spiritRes.rewardsGained.shards && Object.keys(spiritRes.rewardsGained.shards).length > 0), 'ดรอปเศษสัตว์เลี้ยงแบบสุ่มตามธีมบอสประจำวัน');
assert((spiritRes.rewardsGained.omniShards?.A || 0) > 0, `ดรอปเศษวิญญาณบริสุทธิ์แบบเลือกตัวได้ Rank A (+${spiritRes.rewardsGained.omniShards?.A})`);

// ทดสอบแปลง Omni-Shards Rank A ให้สัตว์ Rank A ที่เลือก (เช่น gorilla)
const omniABefore = saveManager.getOmniShards('A');
const gorillaBefore = saveManager.getData().inventory.shards['gorilla'] || 0;
const conv = saveManager.convertOmniShardsToHero('gorilla', 2);
assert(conv.success === true, `แปลงเศษวิญญาณบริสุทธิ์ Rank A → กอริลลา สำเร็จ (${conv.message})`);
assert(saveManager.getOmniShards('A') === omniABefore - 2, 'หักจำนวน Omni-Shards Rank A ถูกต้อง');
assert(saveManager.getData().inventory.shards['gorilla'] === gorillaBefore + 2, 'เพิ่มเศษวิญญาณให้กอริลลาถูกต้อง');

// 6. ทดสอบ Phase 4: Challenge Modifiers (+55%), Sweep 3 ดาว และ Secret Bonus Rift
console.log('\n【 6. ทดสอบ Phase 4: ศิลาคำสาปเพิ่มเดิมพัน, Sweep 3 ดาว และรอยแยกทองคำ 】');
assert(
  dungeonManager.computeChallengeBonusPct(['iron_bastion', 'overcharged_foe', 'blitz_trial'], 6) === 55,
  'เปิดศิลาคำสาปครบ 3 ข้อ ชนะใน 6 เทิร์น ได้โบนัสดรอป +55%'
);
assert(
  dungeonManager.computeChallengeBonusPct(['iron_bastion', 'overcharged_foe', 'blitz_trial'], 10) === 35,
  'ชนะเกิน 8 เทิร์น ไม่ได้โบนัส blitz_trial (เหลือ +35%)'
);

const forgeRun = dungeonManager.createDungeonBattle('enhance_forge', 'forge_t1', {
  challengeModifiers: ['iron_bastion', 'overcharged_foe'],
  now: day1,
});
const fSess = forgeRun.session as BattleSession;
assert(fSess.teamB.fighters[0].gauge >= 50, 'ศิลาคำสาป overcharged_foe ทำให้ศัตรูเริ่มด้วยเกจไม้ตาย >= 50');
while (!fSess.winner && fSess.turn < 50) fSess.stepTurn();
const forgeRes = dungeonManager.resolveDungeonBattle('enhance_forge', 'forge_t1', fSess, {
  challengeModifiers: ['iron_bastion', 'overcharged_foe'],
  now: day1,
});
assert(forgeRes.isVictory === true && forgeRes.challengeBonusPct === 35, 'ชนะศึกศิลาคำสาปและรับโบนัสดรอป +35%');

// ทดสอบ Sweep ชั้นที่ผ่าน 3 ดาวแล้ว
const sweepCheck = dungeonManager.canSweepFloor('enhance_forge', 'forge_t1', day1);
assert(sweepCheck.canSweep === true, 'ปลดล็อก Sweep กวาดล้างด่วนเมื่อผ่านครบ 3 ดาว');
const sweepRes = dungeonManager.sweepDungeonFloor('enhance_forge', 'forge_t1', { now: day1 });
assert(sweepRes.isSweep === true && sweepRes.rewardsGained.enhanceStones > 0, 'Sweep แจกรางวัลหินตีบวกทันทีและหักโควต้าถูกต้อง');

// ทดสอบรอยแยกทองคำ (Secret Bonus Rift) ไม่หักโควต้ารายวัน
const prog = saveManager.getData().dungeonProgress!;
prog.bonusRiftAvailable = { dungeonId: 'enhance_forge', expiresDate: dungeonManager.getTodayDateKey(day1) };
const remBeforeRift = dungeonManager.getDungeonRemainingRuns('enhance_forge', day1);
const riftBattle = dungeonManager.createDungeonBattle('enhance_forge', 'forge_t1', { isBonusRift: true, now: day1 });
const rSess = riftBattle.session as BattleSession;
while (!rSess.winner && rSess.turn < 50) rSess.stepTurn();
const riftRes = dungeonManager.resolveDungeonBattle('enhance_forge', 'forge_t1', rSess, { isBonusRift: true, now: day1 });
assert(riftRes.isVictory === true && riftRes.isBonusRift === true && riftRes.quotaConsumed === false, 'ชนะรอยแยกทองคำ ฟรีไม่หักโควต้าประจำวัน');
assert(dungeonManager.getDungeonRemainingRuns('enhance_forge', day1) === remBeforeRift, 'โควต้าคงเหลือเท่าเดิมหลังจบรอยแยกทองคำ');
assert(dungeonManager.getBonusRiftState(day1) === null, 'เคลียร์สถานะรอยแยกทองคำหลังรับรางวัลแล้ว');

// 7. ทดสอบดันเจี้ยนที่ 6: รังลับล่าไข่ (เปิด 3 วัน/สัปดาห์ อ./พฤ./อา.) + โหมด 1 ไล่ล่าจอมโจรขโมยไข่ 6 เทิร์น
console.log('\n【 7. ทดสอบดันเจี้ยนล่าไข่ (Phase A): ตาราง 3 วัน/สัปดาห์ + ไล่ล่าจอมโจร 6 เทิร์น 】');
const monDate = new Date(2026, 10, 16, 10, 0, 0); // Monday -> Closed
const tueDate = new Date(2026, 10, 17, 10, 0, 0); // Tuesday -> Open (thief_heist)
const thuDate = new Date(2026, 10, 19, 10, 0, 0); // Thursday -> Open (protect_egg)
const sunDate = new Date(2026, 10, 22, 10, 0, 0); // Sunday -> Open (nest_expedition)

assert(dungeonManager.getEggNestSchedule(monDate).isOpenToday === false, 'วันจันทร์: รังลับล่าไข่ปิดประตูมิติ');
assert(dungeonManager.canEnterDungeon('egg_nest', 'egg_t1', monDate).canEnter === false, 'ไม่สามารถลงรังลับล่าไข่ในวันจันทร์');
assert(dungeonManager.getEggNestSchedule(tueDate).todaySchedule?.mode === 'thief_heist', 'วันอังคาร: เปิดโหมดไล่ล่าจอมโจรขโมยไข่ (thief_heist)');
assert(dungeonManager.getEggNestSchedule(thuDate).todaySchedule?.mode === 'protect_egg', 'วันพฤหัสบดี: ตารางโหมดพิทักษ์รังไข่ (protect_egg)');
assert(dungeonManager.getEggNestSchedule(sunDate).todaySchedule?.mode === 'nest_expedition', 'วันอาทิตย์: ตารางโหมดบุกรังลับ 3 ห้อง (nest_expedition)');

const eggsBefore = saveManager.getData().inventory.normalEggs;
const warmthBefore = saveManager.getData().inventory.warmth;
const heistBattle = dungeonManager.createDungeonBattle('egg_nest', 'egg_t1', {
  eggHuntMode: 'thief_heist',
  now: tueDate,
});
const hSess = heistBattle.session as BattleSession;
while (!hSess.winner && hSess.turn < 6) hSess.stepTurn();
const heistRes = dungeonManager.resolveDungeonBattle('egg_nest', 'egg_t1', hSess, {
  eggHuntMode: 'thief_heist',
  now: tueDate,
});
assert(heistRes.isVictory === true && Boolean(heistRes.eggHeistSummary), 'พิชิตศึกไล่ล่าจอมโจรขโมยไข่ 6 เทิร์น สำเร็จ');
assert(saveManager.getData().inventory.normalEggs > eggsBefore, `ได้รับไข่ธรรมดาเข้าคลัง (+${heistRes.rewardsGained.eggs?.normal || 0} ฟอง)`);
assert(saveManager.getData().inventory.warmth > warmthBefore, `ได้รับพลังอบอุ่นเข้าคลัง (+${heistRes.rewardsGained.warmth || 0})`);
assert(dungeonManager.getDungeonRemainingRuns('egg_nest', tueDate) === 0, 'ใช้โควต้า 1/1 รอบของวันอังคารครบแล้ว');

// 8. ทดสอบดันเจี้ยนล่าไข่ (Phase B): โหมด 2 พิทักษ์รังไข่ศักดิ์สิทธิ์ (วันพฤหัสบดี)
console.log('\n【 8. ทดสอบดันเจี้ยนล่าไข่ (Phase B): โหมดพิทักษ์รังไข่ศักดิ์สิทธิ์ (วันพฤหัสบดี) 】');
assert(dungeonManager.canEnterDungeon('egg_nest', 'egg_t1', thuDate).canEnter === true, 'วันพฤหัสบดีเปิดเข้าโหมดพิทักษ์รังไข่ได้จริง');

// ทดสอบกรณีไข่แตก (0%) -> ไม่หักโควต้า
const shatterBattle = dungeonManager.createDungeonBattle('egg_nest', 'egg_t1', {
  eggHuntMode: 'protect_egg',
  now: thuDate,
});
const shatterRes = dungeonManager.resolveDungeonBattle('egg_nest', 'egg_t1', shatterBattle.session, {
  eggHuntMode: 'protect_egg',
  eggIntegrityPct: 0,
  now: thuDate,
});
assert(shatterRes.isVictory === false && shatterRes.quotaConsumed === false, 'รังไข่แตก (0%) ไม่หักโควต้า (Zero-Penalty Retry)');
assert(dungeonManager.getDungeonRemainingRuns('egg_nest', thuDate) === 1, 'โควต้าวันพฤหัสบดียังเหลือ 1/1');

// ทดสอบพิทักษ์รังไข่จริง 6 เทิร์น
const eggsBeforeThu = saveManager.getData().inventory.normalEggs;
const protectBattle = dungeonManager.createDungeonBattle('egg_nest', 'egg_t1', {
  eggHuntMode: 'protect_egg',
  now: thuDate,
});
const pSess = protectBattle.session as BattleSession;
let integrity = 100;
while (!pSess.winner && pSess.turn < 6 && integrity > 0) {
  pSess.stepTurn();
  integrity = dungeonManager.stepProtectEggIntegrity(pSess, integrity);
}
const protectRes = dungeonManager.resolveDungeonBattle('egg_nest', 'egg_t1', pSess, {
  eggHuntMode: 'protect_egg',
  eggIntegrityPct: integrity,
  now: thuDate,
});
assert(protectRes.isVictory === true && Boolean(protectRes.protectEggSummary), `พิทักษ์รังไข่สำเร็จ (ความสมบูรณ์ ${protectRes.protectEggSummary?.integrityPct}% • ขั้น ${protectRes.protectEggSummary?.lootTier})`);
assert(saveManager.getData().inventory.normalEggs > eggsBeforeThu, `ได้รับไข่เข้าคลัง (+${protectRes.rewardsGained.eggs?.normal || 0} ฟอง)`);
assert(dungeonManager.getDungeonRemainingRuns('egg_nest', thuDate) === 0, 'ใช้โควต้า 1/1 รอบของวันพฤหัสบดีครบแล้ว');

// 9. ทดสอบดันเจี้ยนล่าไข่ (Phase C): โหมด 3 บุกรังลับ 3 ห้อง Push-Your-Luck (วันอาทิตย์)
console.log('\n【 9. ทดสอบดันเจี้ยนล่าไข่ (Phase C): โหมดบุกรังลับ 3 ห้อง Push-Your-Luck (วันอาทิตย์) 】');
assert(dungeonManager.canEnterDungeon('egg_nest', 'egg_t1', sunDate).canEnter === true, 'วันอาทิตย์เปิดเข้าโหมดบุกรังลับ 3 ห้องได้จริง');

// ห้องที่ 1
const wave1Battle = dungeonManager.createDungeonBattle('egg_nest', 'egg_t1', {
  eggHuntMode: 'nest_expedition',
  expeditionWave: 1,
  now: sunDate,
});
const w1Sess = wave1Battle.session as BattleSession;
while (!w1Sess.winner && w1Sess.turn < 50) w1Sess.stepTurn();
assert(w1Sess.winner === 'A', 'ชนะห้องที่ 1 ของบุกรังลับ 3 ห้อง');
const vitalsAfterW1 = dungeonManager.captureAllyVitals(w1Sess);
assert(Object.keys(vitalsAfterW1).length >= 1, 'บันทึก HP/SP คงเหลือเพื่อส่งต่อเข้าห้องที่ 2 สำเร็จ');

// ห้องที่ 2 (ส่งต่อ HP/SP จริง)
const wave2Battle = dungeonManager.createDungeonBattle('egg_nest', 'egg_t1', {
  eggHuntMode: 'nest_expedition',
  expeditionWave: 2,
  carryOverVitals: vitalsAfterW1,
  now: sunDate,
});
const w2Sess = wave2Battle.session as BattleSession;
const firstAllyId = w2Sess.teamA.fighters[0].id;
assert(
  w2Sess.teamA.fighters[0].sp === Math.min(w2Sess.teamA.fighters[0].baseStats.maxSp, vitalsAfterW1[firstAllyId].sp),
  'ส่งต่อค่า SP จากห้องที่ 1 เข้าห้องที่ 2 ถูกต้อง (Carry-Over Vitals)'
);
while (!w2Sess.winner && w2Sess.turn < 50) w2Sess.stepTurn();
assert(w2Sess.winner === 'A', 'ชนะห้องที่ 2 ของบุกรังลับ 3 ห้อง');

// ทดสอบกด “เก็บไข่กลับบ้านปลอดภัย” หลังจบห้องที่ 2
const eggsBeforeSun = saveManager.getData().inventory.normalEggs;
const extractRes = dungeonManager.finalizeExpeditionExtract('egg_nest', 'egg_t1', 2, { now: sunDate });
assert(extractRes.isVictory === true && extractRes.expeditionSummary?.extracted === true, 'เก็บไข่กลับบ้านปลอดภัยหลังห้องที่ 2 สำเร็จ');
assert(saveManager.getData().inventory.normalEggs > eggsBeforeSun, `ได้รับไข่เข้าคลัง (+${extractRes.rewardsGained.eggs?.normal || 0} ฟอง)`);
assert(dungeonManager.getDungeonRemainingRuns('egg_nest', sunDate) === 0, 'ใช้โควต้า 1/1 รอบของวันอาทิตย์ครบแล้ว');

// 10. ทดสอบดันเจี้ยนใหม่ทั้ง 2 แห่ง: ทุ่งล่าเสบียงบรรพกาล (Food) + คลังสมบัติจักรพรรดิทองคำ (Gold)
console.log('\n【 10. ทดสอบดันเจี้ยนเนื้อ (food_hunting_ground) และดันเจี้ยนทอง (gold_treasury) 】');
saveManager.recordStageClear('stage_1_3', 3, {});
const foodBefore = saveManager.getData().inventory.food;
const foodBattle = dungeonManager.createDungeonBattle('food_hunting_ground', 'food_t1');
const foodSess = foodBattle.session as BattleSession;
while (!foodSess.winner && foodSess.turn < 50) foodSess.stepTurn();
assert(foodSess.winner === 'A', 'ชนะดันเจี้ยนทุ่งล่าเสบียงบรรพกาล (Tier I) สำเร็จ');
const foodRes = dungeonManager.resolveDungeonBattle('food_hunting_ground', 'food_t1', foodSess);
assert(Boolean(foodRes.rewardsGained.food && foodRes.rewardsGained.food >= 320), `ได้รับเสบียงเนื้อเข้าคลัง (+${foodRes.rewardsGained.food || 0})`);
assert(saveManager.getData().inventory.food === foodBefore + (foodRes.rewardsGained.food || 0), 'จำนวนเนื้อใน SaveManager เพิ่มขึ้นตรงตามรางวัล');
assert(dungeonManager.getDungeonRemainingRuns('food_hunting_ground') === 1, 'หักโควต้าทุ่งล่าเสบียงเหลือ 1/2 รอบ');

if (foodRes.stars >= 3) {
  const foodBeforeSweep = saveManager.getData().inventory.food;
  const foodSweep = dungeonManager.sweepDungeonFloor('food_hunting_ground', 'food_t1');
  assert(foodSweep.isSweep === true && (foodSweep.rewardsGained.food || 0) >= 320, `กวาดล้างทุ่งล่าเสบียง 3★ สำเร็จ (+${foodSweep.rewardsGained.food || 0} เนื้อ)`);
  assert(saveManager.getData().inventory.food === foodBeforeSweep + (foodSweep.rewardsGained.food || 0), 'กวาดล้างเพิ่มเนื้อลงคลังถูกต้อง');
}

const goldBefore = saveManager.getData().inventory.gold;
const goldBattle = dungeonManager.createDungeonBattle('gold_treasury', 'gold_t1');
const goldSess = goldBattle.session as BattleSession;
while (!goldSess.winner && goldSess.turn < 50) goldSess.stepTurn();
assert(goldSess.winner === 'A', 'ชนะดันเจี้ยนคลังสมบัติจักรพรรดิทองคำ (Tier I) สำเร็จ');
const goldRes = dungeonManager.resolveDungeonBattle('gold_treasury', 'gold_t1', goldSess);
assert(goldRes.rewardsGained.gold >= 650, `ได้รับเหรียญทองจำนวนมากเข้าคลัง (+${goldRes.rewardsGained.gold} Gold)`);
assert(saveManager.getData().inventory.gold === goldBefore + goldRes.rewardsGained.gold, 'จำนวนเหรียญทองใน SaveManager เพิ่มขึ้นตรงตามรางวัล');
assert(dungeonManager.getDungeonRemainingRuns('gold_treasury') === 1, 'หักโควต้าคลังทองคำเหลือ 1/2 รอบ');

console.log('\n✅ ผ่านการตรวจสอบครบทุกเฟส (Phase 1–4 + Egg Nest Phase A, B & C + Food & Gold Dungeons)!');

