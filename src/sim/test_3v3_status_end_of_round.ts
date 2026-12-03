import assert from 'node:assert/strict';
import heroesData from '../data/heroes.json' with { type: 'json' };
import { TeamBattleSession } from '../engine/team_combat';

const HERO_IDS = heroesData.heroes.slice(0, 3).map(h => h.id);

// Helper: create a clean 3v3 session with deterministic speeds and no random skill/ability interference
function createControlledSession() {
  const session = new TeamBattleSession(
    HERO_IDS,
    HERO_IDS,
    {
      enableSkillEffects: false,
      enableAbilities: false,
      enableTribeResonance: false,
      enableSameElementBonus: false,
    }
  );
  // Set high HP so nobody dies during the 2-round test
  for (const f of [...session.squadA.fighters, ...session.squadB.fighters]) {
    f.baseStats.maxHp = 50_000;
    f.hp = 50_000;
    f.sp = 0;
    f.gauge = 0;
  }
  // Distinct SPD order: A0(100) > B0(80) > A1(60) > B1(50) > A2(40) > B2(30)
  session.squadA.fighters[0].baseStats.spd = 100;
  session.squadB.fighters[0].baseStats.spd = 80;
  session.squadA.fighters[1].baseStats.spd = 60;
  session.squadB.fighters[1].baseStats.spd = 50;
  session.squadA.fighters[2].baseStats.spd = 40;
  session.squadB.fighters[2].baseStats.spd = 30;
  return session;
}

// =========================================================================
// Case 1: Freeze (1 turn) on B0 (SPD 80) persists through the rest of Round 1
//         (A1, B1, A2, B2 snapshots still show freeze) and expires at end of Round 1
// =========================================================================
{
  const session = createControlledSession();
  const targetB0 = session.squadB.fighters[0];
  targetB0.effects.push({ type: 'freeze', duration: 1 });
  assert.ok(targetB0.effects.some(e => e.type === 'freeze' && e.duration === 1));

  session.stepRound(); // Round 1

  const round1Logs = session.logs.filter(l => l.turn === 1);
  const skipIdx = round1Logs.findIndex(
    l => l.actorSide === 'B' && l.actorName === targetB0.name && l.actionType === 'skip'
  );
  assert.ok(skipIdx >= 0, 'Expected B0 to be skipped in Round 1');
  assert.ok(skipIdx < round1Logs.length - 1, 'Expected slower actors after B0 in Round 1');

  // Every subsequent action in Round 1 must STILL see freeze(1) on B0 in snapshot!
  for (let i = skipIdx; i < round1Logs.length; i++) {
    const snapB0 = round1Logs[i].snapshot?.teamB.fighters[0];
    assert.ok(
      snapB0?.effects.some(e => e.type === 'freeze' && e.duration === 1),
      `Expected B0 to remain frozen on Round 1 log #${i} (${round1Logs[i].actorName}), got: ${JSON.stringify(snapB0?.effects)}`
    );
  }

  // After Round 1 ends (end-of-round flush), freeze must be removed
  assert.equal(
    targetB0.effects.some(e => e.type === 'freeze'),
    false,
    'Expected freeze(1) to expire at end of Round 1'
  );

  // Round 2: B0 must act normally (NOT skipped)
  session.stepRound(); // Round 2
  const round2B0Logs = session.logs.filter(
    l => l.turn === 2 && l.actorSide === 'B' && l.actorName === targetB0.name
  );
  assert.ok(round2B0Logs.length > 0, 'Expected B0 to have a log in Round 2');
  assert.equal(
    round2B0Logs.some(l => l.actionType === 'skip'),
    false,
    'Expected B0 NOT to be skipped in Round 2'
  );
}

// =========================================================================
// Case 2: Stone Curse (1 turn) behaves identically — stays until end of Round 1
// =========================================================================
{
  const session = createControlledSession();
  const targetB0 = session.squadB.fighters[0];
  targetB0.effects.push({ type: 'stone_curse', duration: 1 });

  session.stepRound(); // Round 1
  const round1Logs = session.logs.filter(l => l.turn === 1);
  const lastSnapB0 = round1Logs[round1Logs.length - 1].snapshot?.teamB.fighters[0];
  assert.ok(
    lastSnapB0?.effects.some(e => e.type === 'stone_curse' && e.duration === 1),
    'Expected stone_curse(1) to stay visible through the last action of Round 1'
  );
  assert.equal(
    targetB0.effects.some(e => e.type === 'stone_curse'),
    false,
    'Expected stone_curse(1) to expire at end of Round 1'
  );
}

// =========================================================================
// Case 3: Slower actor applies freeze(1) to faster A0 AFTER A0 acted in Round 1
//         -> freeze(1) MUST survive end of Round 1 and skip A0 in Round 2
// =========================================================================
{
  const session = createControlledSession();
  const fastA0 = session.squadA.fighters[0];
  fastA0.sp = 0;
  fastA0.gauge = 0;
  const origNormal = (session as unknown as { performNormalAttack: (f: unknown, b: number) => void }).performNormalAttack.bind(session);
  let appliedAfterA0 = false;
  (session as unknown as { performNormalAttack: (f: { side: string; baseStats: { spd: number } }, b: number) => void }).performNormalAttack = (
    f,
    b
  ) => {
    origNormal(f, b);
    // Slower B2 (SPD 30) applies freeze(1) to faster A0 (SPD 100) after A0 already acted in Round 1
    if (session.round === 1 && f.side === 'B' && f.baseStats.spd === 30 && !appliedAfterA0) {
      appliedAfterA0 = true;
      fastA0.effects.push({ type: 'freeze', duration: 1 });
    }
  };

  session.stepRound(); // Round 1
  assert.equal(appliedAfterA0, true, 'Expected B2 to apply freeze(1) to A0 in Round 1');
  assert.ok(
    fastA0.effects.some(e => e.type === 'freeze' && e.duration === 1),
    'Expected freeze(1) applied AFTER A0 acted in Round 1 to survive into Round 2'
  );

  session.stepRound(); // Round 2
  const round2A0Skip = session.logs.some(
    l => l.turn === 2 && l.actorSide === 'A' && l.actorName === fastA0.name && l.actionType === 'skip'
  );
  assert.equal(round2A0Skip, true, 'Expected A0 to be skipped in Round 2');
  assert.equal(
    fastA0.effects.some(e => e.type === 'freeze'),
    false,
    'Expected freeze(1) on A0 to expire at end of Round 2'
  );
}

// =========================================================================
// Case 4: Debuff reflected onto actor DURING its own turn keeps full duration
// =========================================================================
{
  const session = createControlledSession();
  const fastA0 = session.squadA.fighters[0];
  fastA0.sp = 0;
  fastA0.gauge = 0;
  const origNormal = (session as unknown as { performNormalAttack: (f: unknown, b: number) => void }).performNormalAttack.bind(session);
  (session as unknown as { performNormalAttack: (f: unknown, b: number) => void }).performNormalAttack = (f, b) => {
    origNormal(f, b);
    if (session.round === 1 && f === fastA0) {
      fastA0.effects.push({ type: 'poison', duration: 3, stacks: 1 });
    }
  };

  session.stepRound(); // Round 1
  const poisonEf = fastA0.effects.find(e => e.type === 'poison');
  assert.ok(poisonEf, 'Expected reflected poison to remain after Round 1');
  assert.equal(poisonEf.duration, 3, 'Expected reflected poison to keep full duration 3 entering Round 2');
}

// =========================================================================
// Case 5: Fastest enemy B0 acts 1st every round; slowest player A2 stuns B0
//         on the LAST action of Round 1 AND re-stuns B0 on the LAST action of Round 2
//         -> B0 MUST stay stunned entering Round 3 and skip Round 3 (NOT vanish!)
// =========================================================================
{
  const session = new TeamBattleSession(HERO_IDS, HERO_IDS, {
    enableSkillEffects: true,
    enableAbilities: false,
    enableTribeResonance: false,
    enableSameElementBonus: false,
  });
  for (const f of [...session.squadA.fighters, ...session.squadB.fighters]) {
    f.baseStats.maxHp = 50_000;
    f.hp = 50_000;
    f.sp = 0;
    f.gauge = 0;
  }
  // B0 fastest (100), A2 slowest (10)
  session.squadB.fighters[0].baseStats.spd = 100;
  session.squadB.fighters[1].baseStats.spd = 80;
  session.squadB.fighters[2].baseStats.spd = 60;
  session.squadA.fighters[0].baseStats.spd = 50;
  session.squadA.fighters[1].baseStats.spd = 40;
  session.squadA.fighters[2].baseStats.spd = 10;

  const fastEnemyB0 = session.squadB.fighters[0];
  const slowPlayerA2 = session.squadA.fighters[2];
  // Ensure A2 deterministically targets B0
  session.squadB.fighters[1].hp = 0;
  session.squadB.fighters[2].hp = 0;
  fastEnemyB0.baseStats.flee = 0;
  slowPlayerA2.baseStats.hit = 999;

  // Hook A2's normal attack to cast a 100%-hit stun skill on B0 at the end of Round 1 & Round 2
  const origNormal = (session as unknown as { performNormalAttack: (f: unknown, b: number) => void }).performNormalAttack.bind(session);
  const performSkillFn = (session as unknown as {
    performSkill: (f: unknown, sk: Record<string, unknown>, spCost: number, reasonTag?: string) => void;
  }).performSkill.bind(session);

  (session as unknown as { performNormalAttack: (f: unknown, b: number) => void }).performNormalAttack = (f, b) => {
    if (f === slowPlayerA2 && (session.round === 1 || session.round === 2)) {
      fastEnemyB0.ccResistStacks = 0;
      fastEnemyB0.ccResistTurns = 0;
      performSkillFn(
        f,
        {
          id: 'test_guaranteed_stun',
          name: 'ทุบสตันทดสอบ',
          element: 'earth',
          tier: 'S',
          damageMult: 0.5,
          aoe: true,
          effects: [{ type: 'stun', chance: 1.0, duration: 1 }],
        },
        0
      );
      return;
    }
    origNormal(f, b);
  };

  // Round 1: B0 acts 1st, then A2 stuns B0 on the last action of Round 1
  session.stepRound();
  assert.ok(
    fastEnemyB0.effects.some(e => e.type === 'stun' && e.duration === 1),
    'Expected B0 to have stun(1) after Round 1'
  );

  // Round 2: B0 skips 1st action due to stun(1), then A2 re-applies stun(1) on last action of Round 2
  session.stepRound();
  assert.equal(
    session.logs.some(l => l.turn === 2 && l.actorSide === 'B' && l.actorName === fastEnemyB0.name && l.actionType === 'skip'),
    true,
    'Expected B0 to be skipped in Round 2'
  );
  assert.ok(
    fastEnemyB0.effects.some(e => e.type === 'stun' && e.duration === 1),
    'Expected re-applied stun(1) on last action of Round 2 to SURVIVE into Round 3 (NOT vanish at end of Round 2)'
  );

  // Round 3: B0 MUST still be stunned and skip Round 3
  session.stepRound();
  assert.equal(
    session.logs.some(l => l.turn === 3 && l.actorSide === 'B' && l.actorName === fastEnemyB0.name && l.actionType === 'skip'),
    true,
    'Expected B0 to be skipped in Round 3 from the stun re-applied at end of Round 2'
  );
  assert.equal(
    fastEnemyB0.effects.some(e => e.type === 'stun'),
    false,
    'Expected stun(1) to expire at end of Round 3 when not re-applied'
  );
}

console.log('ALL 3V3 END-OF-ROUND STATUS TESTS PASSED');
