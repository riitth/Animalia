/**
 * Verification Suite: Assassin & Striker Row-Based Targeting Rules + 49/49 Assassin backlineChance
 */

import heroesData from '../data/heroes.json' with { type: 'json' };
import { TeamBattleSession } from '../engine/team_combat';

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    console.error(`  ❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

const heroes = (heroesData as { heroes: Array<{ id: string; name: string; role: string; element: string; backlineChance?: number }> }).heroes;
const assassins = heroes.filter(h => h.role === 'Assassin');
assert(assassins.length === 49, `พบ Assassin ทั้งหมด ${assassins.length} ตัว`);

const missingBackline = assassins.filter(a => !a.backlineChance || a.backlineChance <= 0);
assert(
  missingBackline.length === 0,
  `Assassin ทั้ง 49/49 ตัวมี backlineChance > 0 ครบ (missing: ${missingBackline.map(x => x.id).join(', ') || 'none'})`
);

const expectedMetal = { shrike: 0.55, barracuda: 0.6, secretary_bird: 0.65, stymphalian_bird: 0.7 };
for (const [id, val] of Object.entries(expectedMetal)) {
  const h = assassins.find(x => x.id === id);
  assert(h?.backlineChance === val, `${id} มี backlineChance = ${val}`);
}

// 1. Frontline Assassin (stymphalian_bird, metal, backlineChance=0.70) MUST NEVER hit mid/back while front lives
{
  const session = new TeamBattleSession(
    ['stymphalian_bird'],
    ['turtle', 'rabbit', 'deer'], // turtle=water (front), rabbit=plant (mid), deer=plant (back, metal strong vs ice/plant? plant weak to metal!)
    {
      teamAPositions: [{ row: 'front', col: 1 }],
      teamBPositions: [
        { row: 'front', col: 1 },
        { row: 'mid', col: 1 },
        { row: 'back', col: 1 },
      ],
      aiIqA: 3,
      aiIqB: 3,
    }
  );
  const attacker = session.squadA.fighters[0];
  // Put wine_mist & low HP on mid & back enemies to stress-test every bypass path
  session.squadB.fighters[1].hp = 10;
  session.squadB.fighters[1].effects.push({ type: 'wine_mist', duration: 3 });
  session.squadB.fighters[2].hp = 10;
  session.squadB.fighters[2].effects.push({ type: 'wine_mist', duration: 3 });

  let leakedMidOrBack = 0;
  for (let i = 0; i < 200; i++) {
    const [tgt] = session.selectTargets(attacker, 'single_enemy', 'metal');
    if (tgt.pos.row !== 'front') leakedMidOrBack++;
  }
  assert(leakedMidOrBack === 0, 'Assassin ยืนแถวหน้า (front): ไม่สามารถล้วงตีแถวกลาง/หลังได้ (0/200 ครั้ง)');
}

// 2. Midline Assassin (stymphalian_bird) CAN infiltrate mid/back
{
  const session = new TeamBattleSession(
    ['stymphalian_bird'],
    ['turtle', 'rabbit', 'deer'],
    {
      teamAPositions: [{ row: 'mid', col: 1 }],
      teamBPositions: [
        { row: 'front', col: 1 },
        { row: 'mid', col: 1 },
        { row: 'back', col: 1 },
      ],
      aiIqA: 3,
      aiIqB: 3,
    }
  );
  const attacker = session.squadA.fighters[0];
  let backHits = 0;
  for (let i = 0; i < 200; i++) {
    const [tgt] = session.selectTargets(attacker, 'single_enemy', 'metal');
    if (tgt.pos.row === 'back') backHits++;
  }
  assert(backHits > 40, `Assassin ยืนแถวกลาง (mid): ล้วงแถวหลังได้ปกติ (${backHits}/200 ครั้ง)`);
}

// 3. Midline & Backline Striker (even with backlineChance=0.6 like black_panther) MUST NOT hit backline while front/mid live
for (const strikerRow of ['mid', 'back'] as const) {
  const striker = heroes.find(h => h.id === 'black_panther') || heroes.find(h => h.role === 'Striker')!;
  const session = new TeamBattleSession(
    [striker.id],
    ['turtle', 'wolf', 'deer'], // front=water, mid=fire, back=plant (dark/striker + wine_mist on back)
    {
      teamAPositions: [{ row: strikerRow, col: 1 }],
      teamBPositions: [
        { row: 'front', col: 1 },
        { row: 'mid', col: 1 },
        { row: 'back', col: 1 },
      ],
      aiIqA: 3,
      aiIqB: 3,
    }
  );
  session.squadB.fighters[2].effects.push({ type: 'wine_mist', duration: 3 });
  const attacker = session.squadA.fighters[0];
  let backHits = 0;
  for (let i = 0; i < 200; i++) {
    const [tgt] = session.selectTargets(attacker, 'single_enemy', striker.element);
    if (tgt.pos.row === 'back') backHits++;
  }
  assert(backHits === 0, `Striker แถว${strikerRow === 'mid' ? 'กลาง' : 'หลัง'} (${striker.id}): ไม่ล้วงแถวหลัง (0/200 ครั้ง)`);
}

// 4. Frontline Controller (owl, backlineChance=0.8) MUST NOT hit mid/back while front lives
{
  const session = new TeamBattleSession(
    ['owl'],
    ['turtle', 'wolf', 'deer'],
    {
      teamAPositions: [{ row: 'front', col: 1 }],
      teamBPositions: [
        { row: 'front', col: 1 },
        { row: 'mid', col: 1 },
        { row: 'back', col: 1 },
      ],
      aiIqA: 3,
      aiIqB: 3,
    }
  );
  // Put buffs & wine_mist on mid and back enemies
  session.squadB.fighters[1].effects.push({ type: 'buff_atk', value: 0.3, duration: 3 }, { type: 'wine_mist', duration: 3 });
  session.squadB.fighters[2].effects.push({ type: 'buff_atk', value: 0.3, duration: 3 }, { type: 'wine_mist', duration: 3 });
  const attacker = session.squadA.fighters[0];
  let leaked = 0;
  for (let i = 0; i < 200; i++) {
    const [tgt] = session.selectTargets(attacker, 'single_enemy', 'wind');
    if (tgt.pos.row !== 'front') leaked++;
  }
  assert(leaked === 0, 'Controller ยืนแถวหน้า (owl): ไม่สามารถล้วงตีแถวกลาง/หลังได้ (0/200 ครั้ง)');
}

// 5. Frontline Supporter (blue_whale, backlineChance=0.9) MUST NOT hit mid/back while front lives
{
  const session = new TeamBattleSession(
    ['blue_whale'],
    ['turtle', 'wolf', 'deer'],
    {
      teamAPositions: [{ row: 'front', col: 1 }],
      teamBPositions: [
        { row: 'front', col: 1 },
        { row: 'mid', col: 1 },
        { row: 'back', col: 1 },
      ],
      aiIqA: 3,
      aiIqB: 3,
    }
  );
  session.squadB.fighters[1].effects.push({ type: 'wine_mist', duration: 3 });
  session.squadB.fighters[2].effects.push({ type: 'wine_mist', duration: 3 });
  const attacker = session.squadA.fighters[0];
  let leaked = 0;
  for (let i = 0; i < 200; i++) {
    const [tgt] = session.selectTargets(attacker, 'single_enemy', 'water');
    if (tgt.pos.row !== 'front') leaked++;
  }
  assert(leaked === 0, 'Supporter ยืนแถวหน้า (blue_whale): ไม่สามารถล้วงตีแถวกลาง/หลังได้ (0/200 ครั้ง)');
}

// 6. Midline Controller (owl) & Backline Supporter (blue_whale) still target backline normally
{
  const cSession = new TeamBattleSession(['owl'], ['turtle', 'wolf', 'deer'], {
    teamAPositions: [{ row: 'mid', col: 1 }],
    teamBPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }, { row: 'back', col: 1 }],
    aiIqA: 3,
    aiIqB: 3,
  });
  let cBack = 0;
  for (let i = 0; i < 200; i++) {
    if (cSession.selectTargets(cSession.squadA.fighters[0], 'single_enemy', 'wind')[0].pos.row === 'back') cBack++;
  }
  assert(cBack > 20, `Controller แถวกลาง (owl): ยังทำงานและเจาะแถวหลังได้ปกติ (${cBack}/200 ครั้ง)`);

  const sSession = new TeamBattleSession(['blue_whale'], ['turtle', 'wolf', 'deer'], {
    teamAPositions: [{ row: 'back', col: 1 }],
    teamBPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }, { row: 'back', col: 1 }],
    aiIqA: 3,
    aiIqB: 3,
  });
  let sBack = 0;
  for (let i = 0; i < 200; i++) {
    if (sSession.selectTargets(sSession.squadA.fighters[0], 'single_enemy', 'water')[0].pos.row === 'back') sBack++;
  }
  assert(sBack > 100, `Supporter แถวหลัง (blue_whale): ยิงไกลแถวหลังได้ปกติ (${sBack}/200 ครั้ง)`);
}

console.log('\n✅ ผ่านการทดสอบกฎตำแหน่ง Assassin, Striker, Controller & Supporter ครบทุกข้อ!\n');
process.exit(0);
