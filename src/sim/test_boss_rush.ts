/**
 * test_boss_rush.ts: ชุดทดสอบกิจกรรม Boss Rush (มหกรรมล่าบอสสะสมดาเมจ)
 */

import { saveManager } from '../engine/save_manager';
import {
  bossRushManager,
  BOSS_RUSH_DAILY_LIMIT,
  BOSS_RUSH_MAX_ROUNDS,
  BOSS_RUSH_IMMORTAL_HP,
  BOSS_RUSH_MILESTONES,
  computeBossRushScore,
} from '../engine/boss_rush_manager';
import { TeamBattleSession } from '../engine/team_combat';
import { renderBossRushViewHtml, renderBossRushResultModalHtml } from '../ui/boss_rush_view';
import { adapt2v2BattleData, createDefaultBattleViewState, renderBattleArenaHtml } from '../ui/battle_view';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบกิจกรรม Boss Rush (Titan Trial + Giant Boss Visuals)      ');
console.log('======================================================================\n');

saveManager.reset();
const day1 = new Date(2026, 10, 23, 10, 0, 0); // จันทร์ 23 พ.ย. 2026 10:00
const day2 = new Date(2026, 10, 24, 10, 0, 0); // อังคาร 24 พ.ย. 2026 10:00
const nextWeek = new Date(2026, 10, 30, 10, 0, 0); // จันทร์ถัดไป 30 พ.ย. 2026 10:00

// 1. Unlock Gating (stage_2_10)
console.log('【 1. ตรวจสอบเงื่อนไขปลดล็อก (ผ่านด่าน 2-10) 】');
{
  assert(!bossRushManager.isUnlocked(), 'เริ่มต้น Boss Rush ยังล็อกอยู่ก่อนผ่านด่าน 2-10');
  assert(!bossRushManager.canStartOfficialRun(day1).canStart, 'ไม่สามารถเริ่มท้าทายก่อนปลดล็อก');
  saveManager.recordStageClear('stage_2_10', 3, {});
  assert(bossRushManager.isUnlocked(), 'ปลดล็อก Boss Rush ทันทีหลังผ่านด่าน 2-10');
}

// 2. Combat Simulation: 10 Rounds Immortal Titan Boss + Full Status Immunity + Phase 1/2/3 + Stagger
console.log('\n【 2. ตรวจสอบการต่อสู้ Boss Rush 10 รอบ, บอสอมตะ, ภูมิคุ้มกันสถานะ 100% และ Stagger 】');
{
  const session = new TeamBattleSession(
    ['rooster', 'cat', 'buffalo'],
    ['cerberus'],
    {
      bossRushMode: true,
      bossRushMaxRounds: BOSS_RUSH_MAX_ROUNDS,
      bossRushBossHp: BOSS_RUSH_IMMORTAL_HP,
      teamAPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }, { row: 'back', col: 1 }],
      teamBPositions: [{ row: 'front', col: 1 }],
      teamALevels: [45, 45, 45],
      teamBLevels: [30],
      customSkillsA: [['fire_l', 'poison_m1', 'dark_m1', 'defense_s'], ['poison_s', 'trick_m1', 'wind_l', 'catalyst_s'], ['earth_l', 'defense_s', 'water_s', 'medical_m2']],
      customSkillsB: [['fire_s', 'dark_s', 'martial_s', 'trick_s']],
    }
  );
  const boss = session.squadB.fighters[0];
  assert(Boolean(boss.bossRushStatusImmune), 'บอสในโหมด Boss Rush เปิดสถานะภูมิคุ้มกันสถานะผิดปกติ 100%');

  const forbiddenStatuses = [
    'stun', 'freeze', 'sleep', 'burn', 'poison', 'bleed', 'paralysis',
    'silence', 'blind', 'confusion', 'root', 'taunt', 'curse', 'stone_curse',
    'vulnerable', 'slow', 'debuff_atk', 'debuff_def', 'debuff_spd',
  ];

  // ทดลองยัดสถานะผิดปกติทุกชนิดใส่บอสและรันทีละรอบ -> บอสต้องไม่ติดสถานะลบใดๆ เลยตลอด 10 รอบ
  let anyNegativeLanded = false;
  while (!session.winner) {
    if (session.round === 3) {
      for (const st of forbiddenStatuses) {
        boss.effects.push({ type: st, duration: 3, value: 0.25 });
      }
    }
    session.stepRound();
    if (boss.effects.some((e) => forbiddenStatuses.includes(e.type))) {
      anyNegativeLanded = true;
    }
  }

  assert(!anyNegativeLanded && boss.effects.every((e) => !forbiddenStatuses.includes(e.type)), 'บอสป้องกันสถานะผิดปกติทุกชนิด 100% (ไม่มีสถานะลบติดตัวบอสตลอด 10 รอบ)');
  assert(boss.hp >= 1, `บอสอมตะไม่ตาย (HP คงเหลือ ${boss.hp.toLocaleString()})`);
  assert(session.round === BOSS_RUSH_MAX_ROUNDS, `จบครบ ${BOSS_RUSH_MAX_ROUNDS} รอบพอดี (round=${session.round})`);
  assert(session.bossRushPhase === 3, `ไต่ถึง Phase 3 ในรอบท้าย (phase=${session.bossRushPhase})`);
  assert(session.bossRushTotalDamage > 0, `สะสมดาเมจรวมถูกต้อง (${session.bossRushTotalDamage.toLocaleString()})`);
  assert(session.bossRushStaggerTriggers >= 1, `กลไก Stagger (เกราะแตก +35% เมื่อระดมโจมตีครบ 6 ครั้งในเฟส 2–3) ทำงาน (${session.bossRushStaggerTriggers} ครั้ง)`);
}

// 3. Scoring Formula Verification
console.log('\n【 3. ตรวจสอบสูตรคำนวณคะแนน (Survival +15%, Element +15%) 】');
{
  const s = computeBossRushScore({
    totalDamage: 100_000,
    survivingAllies: 3,
    totalAllies: 3,
    completedFullRounds: true,
    weakElementHeroCount: 3,
  });
  assert(s.survivalBonusPct === 15 && s.elementBonusPct === 15, 'โบนัสรอดครบ +15% และชนะธาตุครบ +15%');
  assert(s.finalScore === 130_000 && s.grade === 'S', `100,000 * 1.30 = ${s.finalScore.toLocaleString()} (Grade ${s.grade})`);
}

// 4. Daily Limit (3/day), Practice Mode & Weekly Reset + Settlement
console.log('\n【 4. ตรวจสอบโควต้ารายวัน (3/วัน), โหมดซ้อม, หีบ Milestone และสรุปรายสัปดาห์ 】');
{
  const battlePractice = bossRushManager.createBossRushBattleSession({ isPractice: true, now: day1 });
  battlePractice.session.runToEnd();
  const resPrac = bossRushManager.recordRunResult(battlePractice.session, { isPractice: true, now: day1 });
  assert(resPrac.isPractice && bossRushManager.getRemainingRunsToday(day1) === BOSS_RUSH_DAILY_LIMIT, 'โหมดซ้อมไม่เสียสิทธิ์รายวัน (ยังเหลือ 3/3)');

  for (let i = 0; i < 3; i++) {
    const b = bossRushManager.createBossRushBattleSession({ isPractice: false, now: day1 });
    b.session.bossRushTotalDamage = 120_000;
    bossRushManager.recordRunResult(b.session, { isPractice: false, now: day1 });
  }
  assert(bossRushManager.getRemainingRunsToday(day1) === 0, 'ลงจริงครบ 3 รอบ -> เหลือ 0/3');
  assert(!bossRushManager.canStartOfficialRun(day1).canStart, 'บล็อกการลงจริงรอบที่ 4 ในวันเดียวกัน');
  assert(bossRushManager.getRemainingRunsToday(day2) === 3, 'ขึ้นวันใหม่ 04:00 น. รีเซ็ตสิทธิ์กลับเป็น 3/3');

  // สะสมครบ 360,000 -> รับหีบขั้น 1..4 ได้, ขั้น 5 (750K) ยังไม่ได้
  const ms1 = bossRushManager.claimMilestone(BOSS_RUSH_MILESTONES[0].id, day2);
  const ms5Fail = bossRushManager.claimMilestone(BOSS_RUSH_MILESTONES[4].id, day2);
  assert(ms1.success && !ms5Fail.success, 'รับหีบดาเมจสะสมตามเงื่อนไขถูกต้อง');

  // รีเซ็ตรายสัปดาห์ -> สร้าง pendingSettlement
  const rolledProg = bossRushManager.ensureReset(nextWeek);
  assert(Boolean(rolledProg.pendingSettlement), 'ขึ้นสัปดาห์ใหม่สร้างรางวัลสรุปอันดับค้างรับ (pendingSettlement)');
  const goldBefore = saveManager.getData().inventory.gold;
  const setRes = bossRushManager.claimWeeklySettlement(nextWeek);
  assert(setRes.success && saveManager.getData().inventory.gold > goldBefore, 'กดรับรางวัลสรุปอันดับประจำสัปดาห์สำเร็จ');
}

// 5. Giant Titan Boss Arena Visuals & UI Rendering
console.log('\n【 5. ตรวจสอบการแสดงผลบอสขนาดใหญ่พิเศษ (is-boss-rush-titan) และ UI 】');
{
  const battle = bossRushManager.createBossRushBattleSession({ isPractice: true, now: nextWeek });
  const { party, enemies } = adapt2v2BattleData(battle.session, battle.session.captureSnapshot());
  const arenaHtml = renderBattleArenaHtml(
    {
      mode: '2v2_grid',
      party,
      enemies,
      isBossRush: true,
      bossRushTotalDamage: 45_200,
      bossRushPhase: 2,
      roundOrTurn: 5,
      maxRoundsOrTurns: 10,
    },
    createDefaultBattleViewState()
  );
  assert(arenaHtml.includes('is-boss-rush-stage') && arenaHtml.includes('is-boss-rush-titan'), 'สนามประลอง Boss Rush ใส่คลาสขยายขนาดบอสยักษ์ is-boss-rush-titan ถูกต้อง');
  assert(arenaHtml.includes('∞') && arenaHtml.includes('boss-rush-live-banner'), 'แสดง HP ∞ และแบนเนอร์สถานะ Boss Rush ถูกต้อง');

  const pageHtml = renderBossRushViewHtml(nextWeek);
  assert(pageHtml.includes('btn-br-start-official') && pageHtml.includes('btn-br-start-practice'), 'renderBossRushViewHtml() ทำงานสมบูรณ์');
  assert(pageHtml.includes('stage-detail-modal-root'), 'หน้า Boss Rush มี #stage-detail-modal-root รองรับหน้าต่างจัดทัพ 3v3 ก่อนสู้');

  const briefingDef = bossRushManager.toStageBriefingDefinition({ isPractice: false, now: nextWeek });
  assert(
    briefingDef.battleMode === '3v3' &&
      Boolean(briefingDef.isBossStage) &&
      briefingDef.enemies.length === 1 &&
      briefingDef.enemies[0].heroId === bossRushManager.getCurrentBoss(nextWeek).id,
    'toStageBriefingDefinition() สร้างข้อมูลด่านจัดทัพ 3v3 ปะทะบอสประจำสัปดาห์ถูกต้อง'
  );

  const sampleResult = bossRushManager.recordRunResult(battle.session, { isPractice: true, now: nextWeek });
  const modalHtml = renderBossRushResultModalHtml(sampleResult);
  assert(modalHtml.includes('boss-rush-result-modal-backdrop'), 'renderBossRushResultModalHtml() ทำงานสมบูรณ์');
}

console.log('\n✅ ผ่านการทดสอบระบบ Boss Rush ทั้งหมด 100%!');

