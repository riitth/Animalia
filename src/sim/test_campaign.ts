/**
 * Test Campaign Mode - Chapter 1 (The Primordial Rainforest)
 * ทดสอบระบบด่านผจญภัย บทที่ 1: ด่าน 1-1 ถึง 1-10 (1v1 Tag Relay & Comprehensive Tutorial)
 * ตามคำสั่ง Game Director ใน [Backup #019]
 * ครอบคลุม:
 * 1. ข้อมูลโครงสร้างด่าน 10 ด่านในโหมด 1v1, ข้อมูลศัตรูมลทิน Void 10 ตัว, บทสอนเล่น (Tutorial)
 * 2. การต่อสู้ 1v1 แท็กทีม (ตัวหลัก + ตัวสำรองสลับตัวได้, ฟื้นฟู SP แนวหลัง)
 * 3. การคำนวณ 1-3 ดาว ตามเงื่อนไข (ชนะ, จบใน 15 เทิร์น, ตัวละครไม่ตาย)
 * 4. การแจกรางวัล First Clear (Gold, Food, Crystals, Warmth, Eggs, Shards)
 * 5. Core Loop Progression: นำทรัพยากรจากด่านมาอัปเลเวลฮีโร่และจัดทีม 1v1
 * 6. ศึกตัดสินมินิบอส (Ocelot) และบอสใหญ่ (Orangutan)
 * 7. การเล่นด่านซ้ำเพื่อฟาร์มทรัพยากร (Repeat Clear Farm)
 */

import { campaignManager, CampaignBattleResult } from '../engine/campaign_manager';
import { saveManager, SAVE_KEY } from '../engine/save_manager';
import { BattleSession, getAllEnemies } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

/**
 * ฟังก์ชันจำลองการเล่นด่านพร้อมระบบ Retry (จำลองพฤติกรรมผู้เล่นจริง)
 */
function runStageWithRetry(stageId: string, maxAttempts = 15): { result: CampaignBattleResult; rounds: number; attempts: number } {
  let lastResult: CampaignBattleResult | null = null;
  let lastRounds = 0;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const battle = campaignManager.createCampaignBattle(stageId);
    if (battle.is2v2) {
      const ts = battle.session as TeamBattleSession;
      while (!ts.winner && ts.round < 50) {
        ts.stepRound();
      }
      lastRounds = ts.round;
      lastResult = campaignManager.resolveStageBattle(stageId, ts);
    } else {
      const session = battle.session as BattleSession;
      while (!session.winner && session.turn < 50) {
        session.stepTurn();
      }
      lastRounds = session.turn;
      lastResult = campaignManager.resolveStageBattle(stageId, session);
    }

    if (lastResult.isVictory) {
      return { result: lastResult, rounds: lastRounds, attempts: attempt };
    }
  }

  return { result: lastResult!, rounds: lastRounds, attempts: maxAttempts };
}

console.log('======================================================================');
console.log('  ทดสอบระบบด่านผจญภัย บทที่ 1: ป่าฝนต้นกำเนิดวิญญาณ (1v1 Tag Relay)  ');
console.log('======================================================================\n');

// 0. ตรวจสอบศัตรูใหม่ 25 ตัว (Void Anomalies บทที่ 1 + บทที่ 2 + บทที่ 3)
console.log('【 0. ตรวจสอบข้อมูลศัตรูมลทิน Void 25 ตัว (บทที่ 1 + บทที่ 2 + บทที่ 3) 】');
const allEnemies = getAllEnemies();
assert(allEnemies.length >= 25, `พบศัตรูทั้งหมดอย่างน้อย 25 ตัว (พบ ${allEnemies.length} ตัว)`);
const expectedEnemyIds = [
  'void_thornvine',
  'toxic_sporeling',
  'putrid_slime',
  'mist_droplet_blob',
  'cursed_wisp',
  'anomalous_rockling',
  'phantom_mandrake',
  'shadow_parasite',
  'caustic_acid_jelly',
  'gale_swarm_orb',
  'void_coral_golem',
  'abyssal_leech',
  'siren_jelly',
  'storm_barnacle',
  'frost_sea_urchin',
  'cursed_piranha_swarm',
  'trench_angler',
  'maelstrom_wisp',
  'ember_beetle',
  'magma_ooze',
  'cinder_bat',
  'basalt_forge_golem',
  'pyre_wisp',
  'lava_scorpion',
  'obsidian_warden',
];
for (const eId of expectedEnemyIds) {
  const e = allEnemies.find(x => x.id === eId);
  assert(Boolean(e), `ศัตรู [${eId}] มีข้อมูลครบถ้วน (${e?.name} - ธาตุ${e?.element} สาย${e?.role})`);
}

// 0.1 รีเซ็ตเซฟเพื่อทดสอบลูปผจญภัยตั้งแต่ผู้เล่นใหม่
saveManager.reset();

// 1. ตรวจสอบข้อมูลด่านทั้งหมด 30 ด่าน (บทที่ 1 + บทที่ 2 + บทที่ 3)
console.log('\n【 1. ตรวจสอบข้อมูลด่านผจญภัย บทที่ 1, 2 และ 3 (1v1 และ 2v2 ตั้งแต่ 3-6) 】');
const allStages = campaignManager.getAllStages();
const ch1Stages = campaignManager.getStagesByChapter(1);
const ch2Stages = campaignManager.getStagesByChapter(2);
const ch3Stages = campaignManager.getStagesByChapter(3);
assert(allStages.length >= 30, `มีด่านทั้งหมดอย่างน้อย 30 ด่าน (พบ ${allStages.length} ด่าน)`);
assert(ch1Stages.length === 10, `บทที่ 1 มี 10 ด่าน (พบ ${ch1Stages.length} ด่าน)`);
assert(ch2Stages.length === 10, `บทที่ 2 มี 10 ด่าน (พบ ${ch2Stages.length} ด่าน)`);
assert(ch3Stages.length === 10, `บทที่ 3 มี 10 ด่าน (พบ ${ch3Stages.length} ด่าน)`);
assert([...ch1Stages, ...ch2Stages].every(s => s.battleMode === '1v1'), 'ทุกด่านในบทที่ 1 และ 2 เป็นโหมด 1v1 Tag Relay');
assert(ch3Stages.slice(0, 5).every(s => s.battleMode === '1v1'), 'ด่าน 3-1 ถึง 3-5 เป็นโหมด 1v1 Tag Relay');
assert(ch3Stages.slice(5).every(s => s.battleMode === '2v2'), 'ด่าน 3-6 ถึง 3-10 เปลี่ยนเป็นโหมด 2v2');
assert(allStages.every(s => Boolean(s.tutorialTopic && s.tutorialGuide?.length)), 'ทุกด่านมีหัวข้อและคำแนะนำกลยุทธ์');
assert(campaignManager.isChapterUnlocked(1) === true, 'บทที่ 1 ปลดล็อกตั้งแต่เริ่มต้น');
assert(campaignManager.isChapterUnlocked(2) === false, 'บทที่ 2 ยังล็อกอยู่ก่อนผ่านด่าน 1-10');
assert(campaignManager.isChapterUnlocked(3) === false, 'บทที่ 3 ยังล็อกอยู่ก่อนผ่านด่าน 2-10');
assert(campaignManager.isStageUnlocked('stage_2_1') === false, 'ด่าน 2-1 ยังล็อกอยู่ก่อนผ่านด่าน 1-10');
assert(campaignManager.isStageUnlocked('stage_3_1') === false, 'ด่าน 3-1 ยังล็อกอยู่ก่อนผ่านด่าน 2-10');

const stage1 = campaignManager.getStage('stage_1_1');
assert(Boolean(stage1), 'พบด่าน stage_1_1: ชายป่ารกชัฏ');
assert(stage1?.enemies[0].heroId === 'void_thornvine', 'ด่าน 1-1 มี เถาวัลย์ทมิฬกลืนชีพ (void_thornvine) เป็นศัตรู');
assert(campaignManager.isStageUnlocked('stage_1_1') === true, 'ด่าน 1-1 ปลดล็อกตั้งแต่เริ่มต้น');

const bossStage = campaignManager.getStage('stage_1_10');
assert(Boolean(bossStage && bossStage.isBossStage), 'พบด่าน stage_1_10: บอสใหญ่ประจำบทที่ 1');
assert(Boolean(bossStage?.enemies.some(e => e.heroId === 'orangutan')), 'มี พญาลิงอุรังอุตัง (orangutan) เป็นบอสประจำด่าน');
assert(campaignManager.isStageUnlocked('stage_1_10') === false, 'ด่านบอส 1-10 ยังไม่ปลดล็อกก่อนผ่านด่านก่อนหน้า');

// 2. ทดสอบจำลองการเล่นด่าน 1-1 (1v1: ไก่ vs เถาวัลย์ทมิฬ)
console.log('\n【 2. ทดสอบการเล่นด่าน 1-1: ชายป่ารกชัฏ (1v1) 】');
saveManager.setActiveTeam1v1('rooster', 'buffalo');
const play1 = runStageWithRetry('stage_1_1');
assert(play1.result.isVictory === true, `ผู้เล่นเอาชนะด่าน 1-1 สำเร็จในเทิร์นที่ ${play1.rounds} (ความพยายาม: ${play1.attempts})`);
assert(play1.result.stars >= 1, `ได้รับดาว: ${play1.result.stars} ดาว`);
assert(play1.result.isFirstClear === true, 'เป็นการเคลียร์ด่านครั้งแรก (First Clear)');
assert(play1.result.rewardsGained.gold === 260, 'ได้รับ 260 Gold เข้าคลัง');
assert(play1.result.rewardsGained.food === 200, 'ได้รับ 200 Food เข้าคลัง');
assert(play1.result.rewardsGained.crystals === 25, 'ได้รับ 25 Crystals เข้าคลัง');
assert(play1.result.rewardsGained.egg === 'normal', 'ได้รับรางวัลไข่ธรรมดา 1 ฟอง');
assert(campaignManager.isStageUnlocked('stage_1_2') === true, 'ปลดล็อกด่าน stage_1_2 เรียบร้อยแล้ว');

// 3. ทดสอบจำลองการเล่นด่าน 1-2 (1v1: แมว vs สปอร์เห็ดพิษ)
console.log('\n【 3. ทดสอบการเล่นด่าน 1-2: หนองน้ำพิษซึม (1v1) 】');
// ปรับทัพ 1v1: สลับ แมว (ธาตุลม) เป็นตัวหลัก เพื่อเอาชนะธาตุ สปอร์เห็ดพิษคลั่ง (ธาตุพิษ)
saveManager.setActiveTeam1v1('cat', 'rooster');
assert(saveManager.getData().activeTeam1v1.mainHeroId === 'cat', 'สลับ แมว (ธาตุลม) เป็นตัวหลักเพื่อรับโบนัสชนะธาตุ');

const play2 = runStageWithRetry('stage_1_2');
assert(play2.result.isVictory === true, `ผู้เล่นเอาชนะด่าน 1-2 สำเร็จในเทิร์นที่ ${play2.rounds} (ความพยายาม: ${play2.attempts})`);
assert(campaignManager.isStageUnlocked('stage_1_3') === true, 'ปลดล็อกด่าน stage_1_3 เรียบร้อยแล้ว');

// 4. ทดสอบ Core Loop: นำทรัพยากรที่ได้จากด่านมาอัปเลเวลทีมเพื่อเตรียมลุยด่านถัดไป
console.log('\n【 4. ทดสอบการพัฒนาตัวละครด้วยทรัพยากรจากด่าน (Level Up) 】');
const foodBefore = saveManager.getData().inventory.food;
const goldBefore = saveManager.getData().inventory.gold;
console.log(`  ทรัพยากรสะสมปัจจุบัน: ${goldBefore} Gold, ${foodBefore} Food`);

const up1 = saveManager.levelUpHero('rooster');
assert(up1.success === true, 'อัปเลเวล ไก่ เป็น Level 2 (Fire Striker)');
const up2 = saveManager.levelUpHero('buffalo');
assert(up2.success === true, 'อัปเลเวล ควาย เป็น Level 2 (Earth Tank)');

// จัดทีม 1v1: ไก่ (ตัวหลัก) + ควาย (ตัวสำรอง) พร้อมติดตั้งสกิลที่ปลดล็อก
saveManager.setActiveTeam1v1('rooster', 'buffalo');
saveManager.setHeroSkills('rooster', ['fire_s', 'martial_s', 'catalyst_s']);
saveManager.setHeroSkills('buffalo', ['earth_s', 'medical_s', 'martial_s']);
assert(saveManager.getData().activeTeam1v1.mainHeroId === 'rooster', 'จัดทีม 1v1 (ไก่ ตัวหลัก / ควาย ตัวสำรอง) สำเร็จ');

// 5. ทดสอบจำลองการเล่นด่าน 1-3 (1v1: สไลม์โคลนเน่าเปื่อย)
console.log('\n【 5. ทดสอบการเล่นด่าน 1-3: หล่มโคลนดูดกลืน (1v1) 】');
const play3 = runStageWithRetry('stage_1_3');
assert(play3.result.isVictory === true, `ทีมผู้เล่นชนะด่าน 1-3 สำเร็จในเทิร์นที่ ${play3.rounds} (ความพยายาม: ${play3.attempts})`);
assert(play3.result.stars >= 1, `ได้รับดาวด่าน 1-3: ${play3.result.stars} ดาว`);
assert(campaignManager.isStageUnlocked('stage_1_4') === true, 'ปลดล็อกด่าน stage_1_4 เรียบร้อยแล้ว');

// 6. ทดสอบจำลองการเล่นผ่านด่าน 1-4 ถึง 1-9 พร้อมพัฒนาเลเวลตามทรัพยากรที่ได้รับ
console.log('\n【 6. จำลองการผ่านด่านต่อเนื่อง 1-4 ถึง 1-9 】');

// เลเวลอัปเป็น Lv.3 ก่อนด่าน 1-4
saveManager.levelUpHero('rooster');
saveManager.levelUpHero('buffalo');

const middleStages = ['stage_1_4', 'stage_1_5', 'stage_1_6', 'stage_1_7', 'stage_1_8', 'stage_1_9'];

for (const sId of middleStages) {
  // พัฒนาเลเวลตามขั้นตอนเมื่อได้รับทรัพยากร
  if (sId === 'stage_1_6') {
    saveManager.levelUpHero('rooster'); // Level 4
    saveManager.levelUpHero('buffalo');
  }
  if (sId === 'stage_1_7') {
    saveManager.levelUpHero('rooster'); // Level 5
  }
  if (sId === 'stage_1_8') {
    saveManager.levelUpHero('buffalo'); // Level 5
  }

  // มินิบอส Stage 1-5: ทดสอบการรับไข่ทองคำและการฟักไข่ (สลับ ควาย ธาตุดิน ชนะ วิสป์ไฟ + ไก่ ธาตุไฟ ชนะ แมวออสลอตพืช)
  if (sId === 'stage_1_5') {
    saveManager.setActiveTeam1v1('buffalo', 'rooster');
    const playMini = runStageWithRetry(sId);
    assert(playMini.result.isVictory === true, `พิชิตมินิบอส [${sId}] (${playMini.rounds} เทิร์น, ${playMini.result.stars} ดาว, พยายาม: ${playMini.attempts})`);
    assert(playMini.result.rewardsGained.egg === 'gold', 'ได้รับรางวัลไข่ทองคำ (Golden Egg) จากมินิบอส!');

    // สลับ ไก่ กลับมาเป็นตัวหลัก เพื่อรับมือพืช/มืดในด่าน 1-6 ถึง 1-9
    saveManager.setActiveTeam1v1('rooster', 'buffalo');

    // นำไข่ทองเข้าตู้ฟัก และทดสอบเร่งเวลาฟัก
    assert(saveManager.placeEgg(0, 'gold').success === true, 'นำไข่ทองคำเข้าช่องฟัก 0 สำเร็จ');
    saveManager.instantHatchSlot(0);
    const hatchRes = saveManager.hatchEgg(0);
    assert(Boolean(hatchRes.hero), `กะเทาะไข่ทองคำสำเร็จ! ได้รับ [${hatchRes.hero?.heroId}] (Stars: ★${hatchRes.hero?.stars})`);
    continue;
  }

  const playStage = runStageWithRetry(sId);
  assert(playStage.result.isVictory === true, `ผ่านด่าน [${sId}] (${playStage.rounds} เทิร์น, ${playStage.result.stars} ดาว, พยายาม: ${playStage.attempts})`);
}

assert(campaignManager.isStageUnlocked('stage_1_10') === true, 'ปลดล็อกด่านบอสใหญ่ stage_1_10 สำเร็จ!');

// 7. ทดสอบศึกตัดสินบอสใหญ่ประจำบทที่ 1: พญาลิงอุรังอุตัง (Stage 1-10)
console.log('\n【 7. ศึกตัดสินบอสใหญ่ประจำบทที่ 1 (Stage 1-10: ต้นไม้โลกใจกลางป่าฝน) 】');
// นำทรัพยากรสะสมมาพัฒนาทีมตัวเก่ง: ไก่ (Fire Striker) + ควาย (Earth Tank)
saveManager.levelUpHero('rooster');
saveManager.levelUpHero('rooster');
saveManager.levelUpHero('buffalo');
saveManager.setActiveTeam1v1('rooster', 'buffalo');
const curRooster = saveManager.getData().ownedHeroes['rooster'];
const curBuffalo = saveManager.getData().ownedHeroes['buffalo'];
console.log(`  ทีมพร้อมรบศึกบอส: ไก่ Lv.${curRooster.level} (Fire Striker), ควาย Lv.${curBuffalo.level} (Earth Tank)`);

const playBoss = runStageWithRetry('stage_1_10', 15);
assert(playBoss.result.isVictory === true, `ผู้เล่นสามารถพิชิตบอสใหญ่ พญาลิงอุรังอุตัง ได้สำเร็จ! (${playBoss.rounds} เทิร์น, พยายาม: ${playBoss.attempts})`);
assert(playBoss.result.rewardsGained.crystals === 200, 'ได้รับรางวัลคริสตัล 200 Crystals');
assert(playBoss.result.rewardsGained.egg === 'gold', 'ได้รับรางวัลไข่ทองคำ (Golden Egg) ประจำบทที่ 1');
assert((saveManager.getData().inventory.shards['orangutan'] || 0) === 30, 'ได้รับเศษวิญญาณอุรังอุตัง 30 ชิ้น!');

// 8. ทดสอบการเล่นด่านซ้ำเพื่อฟาร์มทรัพยากร (Repeat Clear Farm)
console.log('\n【 8. ทดสอบการเล่นด่านซ้ำเพื่อฟาร์มทรัพยากร (Repeat Clear) 】');
const goldPreFarm = saveManager.getData().inventory.gold;
const repeatBattle = campaignManager.createCampaignBattle('stage_1_1');
const repeatSession = repeatBattle.session as BattleSession;
while (!repeatSession.winner && repeatSession.turn < 30) {
  repeatSession.stepTurn();
}
const repeatResult = campaignManager.resolveStageBattle('stage_1_1', repeatSession);
assert(repeatResult.isFirstClear === false, 'ระบบระบุว่าเป็น Repeat Clear ถูกต่อ');
assert(repeatResult.rewardsGained.gold === 75, 'ได้รับเหรียญ 75 Gold สำหรับการฟาร์มด่านซ้ำ');
assert(saveManager.getData().inventory.gold === goldPreFarm + 75, 'เหรียญทองเพิ่มขึ้นในคลังของผู้เล่นอย่างถูกต้อง');

// 9. ตรวจสอบสรุปสถิติทั่วไปของเซฟหลังพิชิตบทที่ 1
console.log('\n【 9. สรุปความคืบหน้าของบทที่ 1 ใน Player SaveData 】');
const totalStars = saveManager.getTotalStars();
console.log(`  ⭐ จำนวนดาวรวมที่ได้รับในบทที่ 1: ${totalStars} ดาว`);
assert(totalStars >= 10, 'ได้รับดาวสะสมในบทที่ 1 มากกว่าหรือเท่ากับ 10 ดาว');
assert(saveManager.isStageCleared('stage_1_10') === true, 'สถานะบันทึกว่าด่านบอส 1-10 เคลียร์แล้ว');
assert(Object.keys(saveManager.getData().clearedStages).length === 10, 'ผ่านครบทุกด่านทั้ง 10 ด่านในบทที่ 1!');
assert(campaignManager.isChapterUnlocked(2) === true, 'เมื่อผ่านด่าน 1-10 แล้ว บทที่ 2 ปลดล็อกทันที!');
assert(campaignManager.isStageUnlocked('stage_2_1') === true, 'ปลดล็อกด่านเปิดบทที่ 2 (stage_2_1) อัตโนมัติ!');

// 10. ทดสอบบทที่ 2: ห้วงสมุทรครามไร้ก้นบึ้ง (2-1 ถึง 2-10) + รางวัลโรงตีเหล็ก
console.log('\n【 10. ทดสอบการผจญภัยบทที่ 2: ห้วงสมุทรครามไร้ก้นบึ้ง (ด่าน 2-1 ถึง 2-10) 】');
const ch2Boss = campaignManager.getStage('stage_2_10');
assert(Boolean(ch2Boss && ch2Boss.isBossStage), 'พบด่าน stage_2_10: มหาวิหารจ้าวสมุทรเลเวียธาน (Boss)');
assert(Boolean(ch2Boss?.enemies.some(e => e.heroId === 'trench_angler') && ch2Boss?.enemies.some(e => e.heroId === 'leviathan')), 'ด่าน 2-10 ใช้ trench_angler + leviathan ตามแผนที่อนุมัติ');
const ch2MiniBoss = campaignManager.getStage('stage_2_5');
assert(Boolean(ch2MiniBoss?.enemies.some(e => e.heroId === 'storm_barnacle') && ch2MiniBoss?.enemies.some(e => e.heroId === 'turtle')), 'ด่าน 2-5 ใช้ storm_barnacle + turtle');
const ch2PreBoss = campaignManager.getStage('stage_2_9');
assert(Boolean(ch2PreBoss?.enemies.some(e => e.heroId === 'maelstrom_wisp') && ch2PreBoss?.enemies.some(e => e.heroId === 'shark')), 'ด่าน 2-9 ใช้ maelstrom_wisp + shark');

// อัปเกรดระดับทีมสำหรับความท้าทายบทที่ 2 (จำลองความก้าวหน้าผู้เล่น Lv.8-12 พร้อมทักษะหลักและอัปดาวจากบทที่ 1)
saveManager.addFood(100000);
saveManager.addGold(100000);
while ((saveManager.getData().ownedHeroes['rooster']?.level || 1) < 12) {
  saveManager.levelUpHero('rooster');
}
while ((saveManager.getData().ownedHeroes['buffalo']?.level || 1) < 12) {
  saveManager.levelUpHero('buffalo');
}
const ch2Roster = saveManager.getData().ownedHeroes;
if (ch2Roster['rooster']) {
  ch2Roster['rooster'].stars = Math.max(ch2Roster['rooster'].stars, 2);
  ch2Roster['rooster'].customSkills = ['fire_s', 'fire_m1', 'martial_s', 'catalyst_s'];
}
if (ch2Roster['buffalo']) {
  ch2Roster['buffalo'].stars = Math.max(ch2Roster['buffalo'].stars, 2);
  ch2Roster['buffalo'].customSkills = ['earth_s', 'earth_m1', 'guardian_s', 'catalyst_s'];
}

const invBeforeCh2 = saveManager.getData().inventory;
const preStones = invBeforeCh2.enhanceStones || 0;
const preDust = invBeforeCh2.arcaneDust || 0;

for (let i = 1; i <= 10; i++) {
  const stId = `stage_2_${i}`;
  assert(campaignManager.isStageUnlocked(stId) === true, `ด่าน ${stId} พร้อมให้เข้าท้าทายตามลำดับ`);
  const res = runStageWithRetry(stId, 20);
  assert(res.result.isVictory === true, `พิชิตด่าน 2-${i} สำเร็จ (${res.rounds} เทิร์น, ความพยายาม: ${res.attempts})`);
}

const invAfterCh2 = saveManager.getData().inventory;
const afterStones = invAfterCh2.enhanceStones || 0;
const afterDust = invAfterCh2.arcaneDust || 0;
const blueprints = invAfterCh2.blueprints || {};
const accessoryShards = invAfterCh2.accessoryShards || {};
assert(afterStones > preStones, `ได้รับหินตีบวกจากบทที่ 2 เพิ่มขึ้น (รวม ${afterStones})`);
assert(afterDust > preDust, `ได้รับผงมนตราจากบทที่ 2 เพิ่มขึ้น (รวม ${afterDust})`);
assert((blueprints['bp_ring_b'] || 0) >= 1, 'ได้รับใบคราฟ แหวน Rank B (bp_ring_b)');
assert((blueprints['bp_bracelet_a'] || 0) >= 1, 'ได้รับใบคราฟ กำไล Rank A (bp_bracelet_a)');
assert((blueprints['bp_bracelet_s'] || 0) >= 1, 'ได้รับใบคราฟ กำไล Rank S (bp_bracelet_s)');
assert((blueprints['bp_ring_s'] || 0) >= 1, 'ได้รับใบคราฟ แหวน Rank S (bp_ring_s) จากบอส 2-10');
assert((accessoryShards['shard_accessory_b'] || 0) >= 10, 'ได้รับเศษรีลิค Rank B');
assert((accessoryShards['shard_accessory_a'] || 0) >= 22, 'ได้รับเศษรีลิค Rank A');
assert((accessoryShards['shard_accessory_s'] || 0) >= 23, 'ได้รับเศษรีลิค Rank S');
assert((invAfterCh2.shards['turtle'] || 0) >= 10, 'ได้รับชิ้นส่วน เต่า (turtle) จากมินิบอส 2-5');
assert((invAfterCh2.shards['shark'] || 0) >= 12, 'ได้รับชิ้นส่วน ฉลาม (shark) จาก 2-9');
assert((invAfterCh2.shards['leviathan'] || 0) >= 15, 'ได้รับชิ้นส่วน เลเวียธาน (leviathan) จากบอส 2-10');
assert(Object.keys(saveManager.getData().clearedStages).length === 20, 'ผ่านครบทั้ง 20 ด่าน (บทที่ 1 และ บทที่ 2)');

// 10.1 ทดสอบ Repeat Clear ด่านบทที่ 2 (ต้องฟาร์มทองและเสบียงได้)
const rep210 = runStageWithRetry('stage_2_10', 20);
assert(rep210.result.rewardsGained.gold > 0 && rep210.result.rewardsGained.food > 0, 'Repeat Clear ด่านบทที่ 2 ดรอปทองและเสบียงสำหรับการฟาร์มสำเร็จ');

// 11. ทดสอบ Save Migration: เซฟเก่าที่ผ่าน 1-10 / 2-10 แล้วแต่ยังไม่มี stage_2_1 / stage_3_1 ใน unlockedStages
console.log('\n【 11. ทดสอบ Save Migration สำหรับเซฟที่เคลียร์ 1-10 และ 2-10 มาก่อน 】');
assert(campaignManager.isChapterUnlocked(3) === true, 'เมื่อผ่านด่าน 2-10 แล้ว บทที่ 3 ปลดล็อกทันที!');
assert(campaignManager.isStageUnlocked('stage_3_1') === true, 'ปลดล็อกด่านเปิดบทที่ 3 (stage_3_1) อัตโนมัติ!');
const prevWindow = (globalThis as any).window;
const legacySave = JSON.parse(JSON.stringify(saveManager.getData()));
legacySave.unlockedStages = (legacySave.unlockedStages as string[]).filter(id => id !== 'stage_2_1' && id !== 'stage_3_1');
legacySave.clearedStages['stage_1_10'] = { stageId: 'stage_1_10', stars: 3, clearedAt: Date.now(), firstClearClaimed: true };
legacySave.clearedStages['stage_2_10'] = { stageId: 'stage_2_10', stars: 3, clearedAt: Date.now(), firstClearClaimed: true };
delete legacySave.activeTeam2v2;
const store: Record<string, string> = {
  [SAVE_KEY]: JSON.stringify(legacySave),
};
(globalThis as any).window = {
  localStorage: {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
  },
};
const migratedSave = saveManager.load();
assert(migratedSave.unlockedStages.includes('stage_2_1') === true, 'Migration ปลดล็อก stage_2_1 อัตโนมัติเมื่อ clearedStages มี stage_1_10');
assert(migratedSave.unlockedStages.includes('stage_3_1') === true, 'Migration ปลดล็อก stage_3_1 อัตโนมัติเมื่อ clearedStages มี stage_2_10');
assert(Boolean(migratedSave.activeTeam2v2?.slot0?.heroId && migratedSave.activeTeam2v2?.slot1?.heroId), 'Migration สร้าง activeTeam2v2 อัตโนมัติจากเซฟเก่าที่ไม่มีฟิลด์นี้');
assert(migratedSave.activeTeam2v2.slot0.heroId !== migratedSave.activeTeam2v2.slot1.heroId, 'activeTeam2v2 ที่ migrate แล้วต้องมีฮีโร่ 2 ตัวไม่ซ้ำกัน');

// ทดสอบกรณีเซฟเก่ามี activeTeam2v2 ซ้ำช่อง/ซ้ำฮีโร่ หรือมีตัวที่ไม่ได้เป็นเจ้าของ
const broken2v2Save = JSON.parse(JSON.stringify(migratedSave));
broken2v2Save.activeTeam2v2 = {
  slot0: { heroId: 'rooster', row: 'front', col: 1 },
  slot1: { heroId: 'rooster', row: 'front', col: 1 },
};
store[SAVE_KEY] = JSON.stringify(broken2v2Save);
const fixed2v2Save = saveManager.load();
assert(fixed2v2Save.activeTeam2v2.slot0.heroId !== fixed2v2Save.activeTeam2v2.slot1.heroId, 'Migration แก้ไข activeTeam2v2 กรณีฮีโร่ซ้ำตัวกันให้แยกเป็น 2 ตัวอัตโนมัติ');
assert(!(fixed2v2Save.activeTeam2v2.slot0.row === fixed2v2Save.activeTeam2v2.slot1.row && fixed2v2Save.activeTeam2v2.slot0.col === fixed2v2Save.activeTeam2v2.slot1.col), 'Migration ป้องกันตำแหน่ง (row, col) ซ้อนทับกัน');
if (prevWindow === undefined) {
  delete (globalThis as any).window;
} else {
  (globalThis as any).window = prevWindow;
}

// 12. ตรวจสอบค่าความอึดถึกของบอสใหญ่ 3-10 (เสวียนอู่ SS ธาตุดิน) และโหมด 2v2 ในบทที่ 3
console.log('\n【 12. ตรวจสอบโครงสร้างบทที่ 3 และความอึดของบอสเสวียนอู่ (3-10) 】');
const ch3AllEnemyLevels = ch3Stages.flatMap(s => s.enemies.map(e => e.level));
assert(ch3AllEnemyLevels.every(lv => lv >= 12 && lv <= 16), `เลเวลศัตรูทั้งหมดในบทที่ 3 อยู่ในช่วง Lv.12–16 (พบ ${Math.min(...ch3AllEnemyLevels)}–${Math.max(...ch3AllEnemyLevels)})`);
const stage310Def = campaignManager.getStage('stage_3_10');
const xuanwuEnemyCfg = stage310Def?.enemies.find(e => e.heroId === 'xuanwu');
assert(xuanwuEnemyCfg?.level === 16, `บอสเสวียนอู๋ในด่าน 3-10 มีเลเวล 16 (พบ Lv.${xuanwuEnemyCfg?.level})`);
const boss310Battle = campaignManager.createCampaignBattle('stage_3_10');
assert(boss310Battle.is2v2 === true, 'ด่าน 3-10 สร้างเป็น TeamBattleSession (2v2)');
const ts310 = boss310Battle.session as TeamBattleSession;
const baseXuanwu = new TeamBattleSession(['rooster', 'buffalo'], ['xuanwu', 'obsidian_warden'], {
  teamBLevels: [16, 15],
  teamBStars: [2, 1],
}).squadB.fighters[0];
const buffedXuanwu = ts310.squadB.fighters[0];
assert(buffedXuanwu.id === 'xuanwu', 'บอสใหญ่ด่าน 3-10 คือ เสวียนอู่ (xuanwu)');
assert(buffedXuanwu.baseStats.maxHp > baseXuanwu.baseStats.maxHp, `เสวียนอู่ 3-10 มี HP สูงกว่าปกติ (${buffedXuanwu.baseStats.maxHp} vs ${baseXuanwu.baseStats.maxHp})`);
assert(buffedXuanwu.baseStats.def > baseXuanwu.baseStats.def, `เสวียนอู่ 3-10 มี DEF สูงกว่าปกติ (${buffedXuanwu.baseStats.def} vs ${baseXuanwu.baseStats.def})`);
ts310.squadB.fighters.forEach(f => { f.hp = 0; });
ts310.winner = 'A';
ts310.round = 10;
const res310Within10 = campaignManager.resolveStageBattle('stage_3_10', ts310);
assert(res310Within10.starConditions.underTurns === true, 'ด่าน 2v2 จบใน 10 รอบ ต้องผ่านเงื่อนไขดาว underTurns (<= 10 รอบ)');
assert(res310Within10.stars === 3, 'ด่าน 2v2 จบใน 10 รอบและรอดครบ ต้องได้ 3 ดาวเต็ม');
ts310.round = 11;
const res310Over10 = campaignManager.resolveStageBattle('stage_3_10', ts310);
assert(res310Over10.starConditions.underTurns === false, 'ด่าน 2v2 เกิน 10 รอบ (11 รอบ) ต้องไม่ผ่านเงื่อนไขดาว underTurns');

console.log('\n======================================================================');
console.log('🎉 ทุกการทดสอบของระบบด่านผจญภัย บทที่ 1–2 และโครงสร้างบทที่ 3 เฟส 1 ผ่านฉลุย 100%!');
console.log('======================================================================\n');

