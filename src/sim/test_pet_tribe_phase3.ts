/**
 * test_pet_tribe_phase3.ts: ชุดทดสอบระบบเผ่าสัตว์เลี้ยง Phase 3 (เชื่อมเข้าสู่ระบบต่อสู้จริง 1v1 & 2v2)
 * - ตรวจสอบ 1v1 (BattleSession): โบนัสตีเผ่า & ลดดาเมจจากเผ่า (และขนาด) จาก AccessoryStats ทำงานในการคำนวณดาเมจจริงและบันทึกใน appliedEffects
 * - ตรวจสอบ 2v2 (TeamBattleSession): โบนัสตีเผ่า/ลดดาเมจจากเผ่า ใน Normal / Skill / Signature (computeTeamHitDamage)
 * - ตรวจสอบ 2v2 Tribe Resonance ครบทั้ง 7 รูปแบบ Same-Tribe ×2 และ Mixed Synergy (+3% All Core Stats)
 * - ตรวจสอบ Spirit ×2 (+8% Signature DMG & +10 Start Gauge), Aquatic ×2 (+12 Max SP & +2 SP Regen/Turn), Insect ×2 (+6% Status Chance), Reptile ×2 (+10% Status Resist)
 * - ตรวจสอบ Snapshot 2v2 มีข้อมูล tribeResonance ครบถ้วน และจำลองการต่อสู้จนจบได้ผลลัพธ์เสถียร
 */

import { BattleSession } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';
import type { AccessoryStats } from '../engine/equipment_manager';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบเผ่าสัตว์เลี้ยง Phase 3: 1v1 & 2v2 Combat Integration      ');
console.log('======================================================================\n');

// 1. ตรวจสอบ 1v1 Tribe + Size Enchant Modifiers ใน BattleSession
console.log('【 1. ทดสอบ 1v1 Tribe & Size Enchant Modifiers ใน BattleSession 】');
function avgFirstHit1v1(
  attStats: AccessoryStats | null,
  defStats: AccessoryStats | null,
  trials = 40
): { avgDmg: number; notes: string[] } {
  let sum = 0;
  let count = 0;
  let sampleNotes: string[] = [];
  for (let i = 0; i < trials * 3 && count < trials; i++) {
    const s = new BattleSession(['cerberus'], ['beelzebub'], {
      enableAbilities: false,
      enableSkillEffects: true,
      forcedElementAdvantage: 'neutral',
      customSkillsA: [[]],
      customSkillsB: [[]],
      teamALevels: [20],
      teamBLevels: [20],
      accessoryStatsA: [attStats],
      accessoryStatsB: [defStats],
    });
    const events = s.stepTurn();
    const hitA = events.find(e => e.actorSide === 'A' && !e.isMiss && !e.isCrit && e.damage > 0);
    if (hitA) {
      sum += hitA.damage;
      count++;
      if (sampleNotes.length === 0) sampleNotes = hitA.appliedEffects;
    }
  }
  return { avgDmg: count > 0 ? sum / count : 0, notes: sampleNotes };
}

const base1v1 = avgFirstHit1v1(null, null, 60);
const offense1v1 = avgFirstHit1v1({ tribeDamageBonus: { insect: 40 } }, null, 60);
const defense1v1 = avgFirstHit1v1(null, { tribeDamageReduction: { predator: 35 } }, 60);
const both1v1 = avgFirstHit1v1(
  { tribeDamageBonus: { insect: 40 }, sizeDamageBonus: { M: 20 } },
  { tribeDamageReduction: { predator: 35 } },
  60
);

const offRatio = offense1v1.avgDmg / base1v1.avgDmg;
const defRatio = defense1v1.avgDmg / base1v1.avgDmg;
const bothRatio = both1v1.avgDmg / base1v1.avgDmg;

console.log(`    1v1 Base Avg: ${base1v1.avgDmg.toFixed(1)}, +40% vs Insect Avg: ${offense1v1.avgDmg.toFixed(1)} (${offRatio.toFixed(2)}x)`);
console.log(`    1v1 -35% from Predator Avg: ${defense1v1.avgDmg.toFixed(1)} (${defRatio.toFixed(2)}x), Combined Tribe+Size Avg: ${both1v1.avgDmg.toFixed(1)} (${bothRatio.toFixed(2)}x)`);

assert(offRatio >= 1.25 && offRatio <= 1.55, `1v1 โบนัสตีเผ่า insect +40% เพิ่มดาเมจจริง (${offRatio.toFixed(2)}x)`);
assert(defRatio >= 0.55 && defRatio <= 0.78, `1v1 ลดดาเมจจากเผ่า predator 35% ลดดาเมจจริง (${defRatio.toFixed(2)}x)`);
assert(
  offense1v1.notes.some(n => n.includes('มนตราตีเผ่า') && n.includes('+40%')),
  `1v1 appliedEffects บันทึกข้อความตีเผ่า (${offense1v1.notes.join(', ')})`
);
assert(
  both1v1.notes.some(n => n.includes('มนตราตีสัตว์ขนาด M +20%')) &&
  both1v1.notes.some(n => n.includes('มนตรากันเผ่า') && n.includes('-35%')),
  `1v1 appliedEffects แสดงผลรวมทั้งเผ่าและขนาดพร้อมกันได้`
);

// 2. ตรวจสอบ 2v2 Tribe Enchant Modifiers ใน TeamBattleSession
console.log('\n【 2. ทดสอบ 2v2 Tribe Enchant Modifiers ใน TeamBattleSession 】');
function avgTeamFirstHit(attStats: AccessoryStats | null, defStats: AccessoryStats | null, trials = 50) {
  let sum = 0;
  let count = 0;
  let sampleNotes: string[] = [];
  for (let i = 0; i < trials * 3 && count < trials; i++) {
    const s = new TeamBattleSession(['cerberus', 'tiger'], ['leviathan', 'kraken'], {
      enableAbilities: false,
      enableTribeResonance: false,
      forcedElementAdvantage: 'neutral',
      customSkillsA: [[], []],
      customSkillsB: [[], []],
      teamALevels: [20, 20],
      teamBLevels: [20, 20],
      accessoryStatsA: [attStats, attStats],
      accessoryStatsB: [defStats, defStats],
    });
    const prevLen = s.logs.length;
    s.stepRound();
    const events = s.logs.slice(prevLen);
    const hitA = events.find(e => e.actorSide === 'A' && !e.isMiss && !e.isCrit && e.damage > 0);
    if (hitA) {
      sum += hitA.damage;
      count++;
      if (sampleNotes.length === 0) sampleNotes = hitA.appliedEffects;
    }
  }
  return { avgDmg: count > 0 ? sum / count : 0, notes: sampleNotes };
}

const base2v2 = avgTeamFirstHit(null, null, 50);
const off2v2 = avgTeamFirstHit({ tribeDamageBonus: { aquatic: 30 } }, null, 50);
const def2v2 = avgTeamFirstHit(null, { tribeDamageReduction: { predator: 30 } }, 50);

const off2v2Ratio = off2v2.avgDmg / base2v2.avgDmg;
const def2v2Ratio = def2v2.avgDmg / base2v2.avgDmg;
console.log(`    2v2 Base Avg: ${base2v2.avgDmg.toFixed(1)}, +30% vs Aquatic Avg: ${off2v2.avgDmg.toFixed(1)} (${off2v2Ratio.toFixed(2)}x), -30% from Predator Avg: ${def2v2.avgDmg.toFixed(1)} (${def2v2Ratio.toFixed(2)}x)`);

assert(off2v2Ratio >= 1.15 && off2v2Ratio <= 1.45, `2v2 โบนัสตีเผ่า aquatic +30% เพิ่มดาเมจจริง (${off2v2Ratio.toFixed(2)}x)`);
assert(def2v2Ratio >= 0.58 && def2v2Ratio <= 0.82, `2v2 ลดดาเมจเผ่า predator 30% ลดดาเมจจริง (${def2v2Ratio.toFixed(2)}x)`);
assert(off2v2.notes.some(n => n.includes('มนตราตีเผ่า') && n.includes('+30%')), '2v2 appliedEffects บันทึกโบนัสเผ่าถูกต้อง');
assert(def2v2.notes.some(n => n.includes('มนตรากันเผ่า') && n.includes('-30%')), '2v2 appliedEffects บันทึกลดดาเมจเผ่าถูกต้อง');

// 3. ตรวจสอบ 2v2 Tribe Resonance ครบทั้ง 7 รูปแบบ Same-Tribe + Mixed Synergy
console.log('\n【 3. ทดสอบ 2v2 Tribe Resonance ครบ 7 เผ่า + Mixed Synergy บน TeamBattleSession 】');
function makePair(teamA: [string, string], teamB: [string, string]) {
  const on = new TeamBattleSession(teamA, teamB, {
    teamALevels: [20, 20],
    teamBLevels: [20, 20],
    teamAPositions: [{ row: 'front', col: 1 }, { row: 'back', col: 1 }],
    teamBPositions: [{ row: 'front', col: 1 }, { row: 'back', col: 1 }],
    enableTribeResonance: true,
  });
  const off = new TeamBattleSession(teamA, teamB, {
    teamALevels: [20, 20],
    teamBLevels: [20, 20],
    teamAPositions: [{ row: 'front', col: 1 }, { row: 'back', col: 1 }],
    teamBPositions: [{ row: 'front', col: 1 }, { row: 'back', col: 1 }],
    enableTribeResonance: false,
  });
  return { on, off };
}

// Predator x2 (cerberus + tiger)
{
  const { on, off } = makePair(['cerberus', 'tiger'], ['unicorn', 'buffalo']);
  const fOn = on.squadA.fighters[0];
  const fOff = off.squadA.fighters[0];
  const snap = on.captureSnapshot();
  assert(snap.teamA.tribeResonance?.mode === 'same_tribe' && snap.teamA.tribeResonance.tribe === 'predator', 'Snapshot แสดง Predator ×2');
  assert(fOn.baseStats.cri === fOff.baseStats.cri + 6, `Predator ×2: CRI +6 (${fOff.baseStats.cri} -> ${fOn.baseStats.cri})`);
  assert(fOn.baseStats.ab === fOff.baseStats.ab + 6, `Predator ×2: AB +6 (${fOff.baseStats.ab} -> ${fOn.baseStats.ab})`);

  // Beast x2 (teamB = unicorn + buffalo)
  const bOn = on.squadB.fighters[0];
  const bOff = off.squadB.fighters[0];
  assert(snap.teamB.tribeResonance?.tribe === 'beast', 'Snapshot ฝั่ง B แสดง Beast ×2');
  assert(bOn.baseStats.maxHp === Math.round(bOff.baseStats.maxHp * 1.08), `Beast ×2: Max HP +8% (${bOff.baseStats.maxHp} -> ${bOn.baseStats.maxHp})`);
  assert(bOn.baseStats.def === Math.round(bOff.baseStats.def * 1.06), `Beast ×2: DEF +6% (${bOff.baseStats.def} -> ${bOn.baseStats.def})`);
}

// Avian x2 & Aquatic x2
{
  const { on, off } = makePair(['phoenix', 'garuda'], ['leviathan', 'kraken']);
  const avOn = on.squadA.fighters[0];
  const avOff = off.squadA.fighters[0];
  assert(Math.abs(avOn.baseStats.spd - (avOff.baseStats.spd + 8)) < 0.01, `Avian ×2: SPD +8 (${avOff.baseStats.spd} -> ${avOn.baseStats.spd})`);
  assert(avOn.baseStats.flee === avOff.baseStats.flee + 6, `Avian ×2: FLEE +6`);

  const aqOn = on.squadB.fighters[0];
  const aqOff = off.squadB.fighters[0];
  assert(aqOn.baseStats.maxSp === aqOff.baseStats.maxSp + 12, `Aquatic ×2: Max SP +12`);
  assert(aqOn.baseStats.spRegen === aqOff.baseStats.spRegen + 2, `Aquatic ×2: SP Regen +2 (${aqOff.baseStats.spRegen} -> ${aqOn.baseStats.spRegen})`);
}

// Reptile x2, Insect x2 & Spirit x2
{
  const { on, off } = makePair(['azure_dragon', 'basilisk'], ['beelzebub', 'queen_ant']);
  const repOn = on.squadA.fighters[0];
  const repOff = off.squadA.fighters[0];
  assert(Math.abs(repOn.baseStats.criDmg - (repOff.baseStats.criDmg + 0.12)) < 0.001, `Reptile ×2: CRI DMG +12%`);
  assert(repOn.tribeStatusResistPct === 0.10, `Reptile ×2: Status Resist 10%`);

  const insOn = on.squadB.fighters[0];
  const insOff = off.squadB.fighters[0];
  assert(insOn.baseStats.hit === insOff.baseStats.hit + 10, `Insect ×2: HIT +10`);
  assert(insOn.tribeStatusChanceBonus === 0.06, `Insect ×2: Status Chance Bonus +6%`);

  const spPair = makePair(['behemoth', 'raiju'], ['cerberus', 'phoenix']);
  const spOn = spPair.on.squadA.fighters[0];
  const spOff = spPair.off.squadA.fighters[0];
  assert(spOn.gauge === Math.min(100, spOff.gauge + 10), `Spirit ×2: Start Gauge +10 (${spOff.gauge} -> ${spOn.gauge})`);
  assert(spOn.tribeSignatureDmgMult === 1.08, `Spirit ×2: Signature DMG Mult = 1.08x`);

  // Mixed Synergy (teamB = cerberus + phoenix)
  const mixOn = spPair.on.squadB.fighters[0];
  const mixOff = spPair.off.squadB.fighters[0];
  const snapMix = spPair.on.captureSnapshot();
  assert(snapMix.teamB.tribeResonance?.mode === 'mixed_tribe', `Mixed Synergy: ระบุโหมด mixed_tribe ถูกต้อง`);
  assert(mixOn.baseStats.maxHp === Math.round(mixOff.baseStats.maxHp * 1.03), `Mixed Synergy: Max HP +3%`);
  assert(mixOn.baseStats.atk === Math.round(mixOff.baseStats.atk * 1.03), `Mixed Synergy: ATK +3%`);
  assert(mixOn.baseStats.def === Math.round(mixOff.baseStats.def * 1.03), `Mixed Synergy: DEF +3%`);
}

// 4. จำลองการต่อสู้เต็มรูปแบบ 2v2 พร้อม Resonance & Tribe Enchants จนจบ
console.log('\n【 4. จำลองการต่อสู้เต็มรูปแบบ 2v2 พร้อม Tribe Resonance & Enchants 】');
const fullBattle = new TeamBattleSession(['behemoth', 'raiju'], ['azure_dragon', 'basilisk'], {
  maxTurns: 40,
  teamALevels: [25, 25],
  teamBLevels: [25, 25],
  accessoryStatsA: [{ tribeDamageBonus: { reptile: 25 } }, { atk: 40 }],
  accessoryStatsB: [{ tribeDamageReduction: { spirit: 20 } }, { def: 30 }],
});
const winner = fullBattle.runToEnd();
assert(winner === 'A' || winner === 'B' || winner === 'DRAW', `การต่อสู้ 2v2 จบลงอย่างสมบูรณ์ (ผู้ชนะ: ${winner}, รอบ: ${fullBattle.round})`);
assert(fullBattle.logs.length > 0 && fullBattle.logs[0].snapshot?.teamA.tribeResonance?.tribe === 'spirit', 'Battle logs & snapshots รักษาข้อมูล tribeResonance ครบถ้วน');

// ทดสอบ Spirit ×2 Signature Damage สูงกว่า control อย่างชัดเจน (ให้เริ่มต้นที่เกจ 95 เพื่อให้ปล่อยท่าไม้ตายทันทีในรอบแรกๆ)
function measureSignatureDmg(enableResonance: boolean): number {
  let total = 0;
  let hits = 0;
  for (let i = 0; i < 30; i++) {
    const s = new TeamBattleSession(['behemoth', 'raiju'], ['buffalo', 'horse'], {
      enableAbilities: false,
      enableTribeResonance: enableResonance,
      forcedElementAdvantage: 'neutral',
      teamALevels: [25, 25],
      teamBLevels: [25, 25],
    });
    for (const f of s.squadA.fighters) f.gauge = 100;
    for (let r = 0; r < 2; r++) {
      const prevLen = s.logs.length;
      s.stepRound();
      const evs = s.logs.slice(prevLen);
      if (hits < 40) {
        for (const e of evs) {
          if (e.actorSide === 'A' && e.actionType === 'signature' && !e.isCrit && e.damage > 0) {
            total += e.damage;
            hits++;
          }
        }
      }
    }
  }
  return hits > 0 ? total / hits : 0;
}

const sigResOff = measureSignatureDmg(false);
const sigResOn = measureSignatureDmg(true);
const sigRatio = sigResOn / sigResOff;
console.log(`    Spirit ×2 Signature Avg: Off=${sigResOff.toFixed(1)}, On=${sigResOn.toFixed(1)} (${sigRatio.toFixed(3)}x)`);
assert(sigRatio >= 1.04 && sigRatio <= 1.15, `Spirit ×2 เพิ่มดาเมจท่าไม้ตาย +8% จริงในสนามรบ (${sigRatio.toFixed(3)}x)`);

console.log('\n✅ ผ่านการทดสอบระบบเผ่าสัตว์เลี้ยง Phase 3 ทั้งหมด 100%!');
