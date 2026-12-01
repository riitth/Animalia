/**
 * test_team_targeting.ts: ชุดทดสอบระบบการเลือกเป้าหมาย 2v2 / 3v3 (แถวหน้า/กลาง/หลัง + จับสัญญาณชีพศัตรู)
 */

import heroesData from '../data/heroes.json';
import {
  TeamBattleSession,
  normalizeBacklineChance,
} from '../engine/team_combat';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบการโจมตี 2v2/3v3 (แถวหน้า/กลาง/หลัง + จับสัญญาณชีพศัตรู)   ');
console.log('======================================================================\n');

// 1. ตรวจสอบข้อมูล heroes.json ไม่มี backlineChance > 1 หลงเหลือ
console.log('【 1. ตรวจสอบข้อมูล backlineChance ใน heroes.json 】');
const badHeroes = (heroesData as any).heroes.filter((h: any) => (h.backlineChance ?? 0) > 1);
assert(badHeroes.length === 0, `ไม่มีฮีโร่ที่ค่า backlineChance > 1 หลงเหลือ (พบ ${badHeroes.length} ตัว)`);
assert(normalizeBacklineChance(85) === 0.85, 'normalizeBacklineChance(85) -> 0.85');
assert(normalizeBacklineChance(0.6) === 0.6, 'normalizeBacklineChance(0.6) -> 0.6');

// 2. กฎข้อ 1: Tank แถวหน้าโจมตีแถวหน้าสุดทุกกรณี (แม้ศัตรูแถวหลังใกล้ตาย)
console.log('\n【 2. ทดสอบ Tank แถวหน้าตีแถวหน้าสุดทุกกรณี (และเลื่อนแถวเมื่อแนวหน้าตาย) 】');
{
  const session = new TeamBattleSession(
    ['crab', 'cat', 'manatee'],
    ['buffalo', 'tiger', 'swan'],
    {
      teamAPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }, { row: 'back', col: 1 }],
      teamBPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }, { row: 'back', col: 1 }],
      teamALevels: [20, 20, 20],
      teamBLevels: [20, 20, 20],
    }
  );
  const tankA = session.squadA.fighters[0]; // crab (Tank, front)
  const enemyFront = session.squadB.fighters[0];
  const enemyMid = session.squadB.fighters[1];
  const enemyBack = session.squadB.fighters[2];

  // ทำให้แถวหลังใกล้ตายและติดดีบัฟ 2 ชนิด
  enemyBack.hp = Math.max(1, Math.floor(enemyBack.baseStats.maxHp * 0.15));
  enemyBack.effects.push({ type: 'burn', duration: 2 }, { type: 'poison', duration: 2 });

  let hitFrontCount = 0;
  for (let i = 0; i < 40; i++) {
    const t = session.selectTargets(tankA, 'single_enemy');
    if (t[0] === enemyFront) hitFrontCount++;
  }
  assert(hitFrontCount === 40, 'Tank (crab) ยืนแถวหน้าตีศัตรูแถวหน้า 40/40 ครั้ง (100%)');

  // แถวหน้าตาย -> ต้องขยับไปตีแถวกลาง 100%
  enemyFront.hp = 0;
  let hitMidCount = 0;
  for (let i = 0; i < 30; i++) {
    const t = session.selectTargets(tankA, 'single_enemy');
    if (t[0] === enemyMid) hitMidCount++;
  }
  assert(hitMidCount === 30, 'เมื่อแนวหน้าศัตรูตาย Tank ขยับไปตีแถวกลาง 30/30 ครั้ง (100%)');
}

// 3. กฎข้อ 2: Striker แถวหน้าตีหน้า + โอกาสตีกลางสูงขึ้นเมื่อศัตรูแถวกลางใกล้ตาย/ติดดีบัฟ
console.log('\n【 3. ทดสอบ Striker แถวหน้าจับสัญญาณชีพแถวกลาง 】');
{
  const session = new TeamBattleSession(
    ['rooster', 'cat', 'manatee'],
    ['buffalo', 'tiger', 'swan'],
    {
      teamAPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }, { row: 'back', col: 1 }],
      teamBPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }, { row: 'back', col: 1 }],
      teamALevels: [20, 20, 20],
      teamBLevels: [20, 20, 20],
    }
  );
  const strikerA = session.squadA.fighters[0]; // rooster (Striker, front)
  const enemyMid = session.squadB.fighters[1];
  const enemyBack = session.squadB.fighters[2];

  // ปกติ (mid ปกติ, back ใกล้ตาย): Striker ต้องไม่ข้ามไปตี back เลย
  enemyBack.hp = Math.max(1, Math.floor(enemyBack.baseStats.maxHp * 0.1));
  let hitBack = 0;
  let hitMidNormal = 0;
  for (let i = 0; i < 200; i++) {
    const t = session.selectTargets(strikerA, 'single_enemy');
    if (t[0] === enemyBack) hitBack++;
    if (t[0] === enemyMid) hitMidNormal++;
  }
  assert(hitBack === 0, 'Striker แถวหน้าไม่ข้ามไปตีแถวหลัง (0/200)');
  assert(hitMidNormal > 15 && hitMidNormal < 75, `Striker โอกาสพื้นฐานตีแถวกลาง ~20% (ได้ ${hitMidNormal}/200)`);

  // ทำให้แถวกลางใกล้ตาย + ติดดีบัฟ 2 ชนิด (โอกาสควรพุ่งเป็น ~70%+)
  enemyMid.hp = Math.max(1, Math.floor(enemyMid.baseStats.maxHp * 0.2));
  enemyMid.effects.push({ type: 'burn', duration: 2 }, { type: 'slow', duration: 2 });
  let hitMidVitals = 0;
  let sawReasonTag = false;
  for (let i = 0; i < 200; i++) {
    const t = session.selectTargets(strikerA, 'single_enemy');
    if (t[0] === enemyMid) {
      hitMidVitals++;
      if (session.getLastTargetReasonTag().includes('จับสัญญาณชีพ')) sawReasonTag = true;
    }
  }
  assert(hitMidVitals > 110, `เมื่อศัตรูแถวกลางใกล้ตาย+ดีบัฟ Striker พุ่งตีกลางสูงขึ้นชัดเจน (${hitMidVitals}/200)`);
  assert(sawReasonTag, 'บันทึกแท็ก 🎯 [จับสัญญาณชีพ] สำหรับ Combat Log สำเร็จ');
}

// 4. กฎข้อ 3: Assassin แถวกลางจับสัญญาณชีพทุกแถว (หน้า/กลาง/หลัง)
console.log('\n【 4. ทดสอบ Assassin แถวกลางจับสัญญาณชีพทุกแถว 】');
{
  const session = new TeamBattleSession(
    ['buffalo', 'cat', 'manatee'],
    ['buffalo', 'tiger', 'swan'],
    {
      teamAPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }, { row: 'back', col: 1 }],
      teamBPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }, { row: 'back', col: 1 }],
      teamALevels: [20, 20, 20],
      teamBLevels: [20, 20, 20],
    }
  );
  const assassinA = session.squadA.fighters[1]; // cat (Assassin, mid)
  const enemyMid = session.squadB.fighters[1];
  enemyMid.hp = Math.max(1, Math.floor(enemyMid.baseStats.maxHp * 0.2)); // ใกล้ตาย

  let hitMidExec = 0;
  let sawHuntTag = false;
  for (let i = 0; i < 200; i++) {
    const t = session.selectTargets(assassinA, 'single_enemy');
    if (t[0] === enemyMid) {
      hitMidExec++;
      if (session.getLastTargetReasonTag().includes('ล่าปิดฉาก')) sawHuntTag = true;
    }
  }
  assert(hitMidExec > 115, `Assassin แถวกลางพุ่งปิดฉากศัตรูใกล้ตายทุกแถวได้บ่อย (${hitMidExec}/200)`);
  assert(sawHuntTag, 'บันทึกแท็ก 🩸 [จับสัญญาณชีพ: ล่าปิดฉาก] สำเร็จ');

  // ตรวจสอบ Taunt ชนะจับสัญญาณชีพเสมอ
  const enemyFront = session.squadB.fighters[0];
  assassinA.effects.push({ type: 'taunt', duration: 2, sourceId: enemyFront.id });
  let tauntHits = 0;
  for (let i = 0; i < 20; i++) {
    const t = session.selectTargets(assassinA, 'single_enemy');
    if (t[0] === enemyFront) tauntHits++;
  }
  assert(tauntHits === 20, 'สถานะ Taunt บังคับตีผู้ยั่วยุ 20/20 (ชนะระบบจับสัญญาณชีพ)');
}

// 5. กฎข้อ 4 & 5: Controller จับสัญญาณชีพเฉพาะกลาง+หลัง (ไม่ติดจากแถวหน้า)
console.log('\n【 5. ทดสอบ Controller (กลาง/หลัง) จับสัญญาณชีพเฉพาะแถวกลาง+หลัง 】');
{
  const session = new TeamBattleSession(
    ['buffalo', 'octopus', 'manatee'],
    ['buffalo', 'tiger', 'swan'],
    {
      teamAPositions: [{ row: 'front', col: 1 }, { row: 'back', col: 1 }, { row: 'mid', col: 1 }],
      teamBPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }, { row: 'back', col: 1 }],
      teamALevels: [20, 20, 20],
      teamBLevels: [20, 20, 20],
    }
  );
  const controllerA = session.squadA.fighters[1]; // octopus (Controller, back)
  const enemyFront = session.squadB.fighters[0];
  const enemyMid = session.squadB.fighters[1];
  const enemyBack = session.squadB.fighters[2];

  // ลดเลือดแถวหน้า+แถวกลางให้ต่ำ แล้วให้แถวหลังเลือดเต็ม + มีบัพ -> Controller ต้องพุ่งป่วนแถวหลังที่มีบัพ+เลือดสูง
  enemyFront.hp = Math.max(1, Math.floor(enemyFront.baseStats.maxHp * 0.25));
  enemyMid.hp = Math.max(1, Math.floor(enemyMid.baseStats.maxHp * 0.30));
  enemyBack.hp = enemyBack.baseStats.maxHp;
  enemyBack.effects.push({ type: 'buff_atk', value: 0.2, duration: 2 }, { type: 'shield', duration: 2 });

  let disruptBuffHighHpHits = 0;
  let disruptTagCount = 0;
  for (let i = 0; i < 200; i++) {
    const t = session.selectTargets(controllerA, 'single_enemy');
    if (t[0] === enemyBack) disruptBuffHighHpHits++;
    if (session.getLastTargetReasonTag().includes('ป่วนแนวรบ')) disruptTagCount++;
  }
  assert(
    disruptBuffHighHpHits > 140,
    `Controller แถวหลังพุ่งป่วนศัตรูที่มีบัพ+เลือดสูงชัดเจน (${disruptBuffHighHpHits}/200)`
  );
  assert(
    disruptTagCount > 140,
    `Controller แสดงแท็ก 🔮 [ป่วนแนวรบ] สำหรับ Combat Log (${disruptTagCount}/200)`
  );
}

console.log('\n✅ ผ่านการทดสอบระบบการเลือกเป้าหมาย 2v2/3v3 ทั้งหมด 100%!');

