import assert from 'node:assert/strict';
import heroesData from '../data/heroes.json' with { type: 'json' };
import {
  ATB_MAX,
  SPD_CAP,
  SPD_BUFFED_CAP,
  computeAtbRate,
  computeAtbChargeSeconds,
  getEffectiveStats,
  createFighter,
} from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';

const idsA = heroesData.heroes.slice(0, 3).map(h => h.id);
const idsB = heroesData.heroes.slice(3, 6).map(h => h.id);

// 1. Base SPD cap (300) charges ATB in exact 2.00s, and 200 -> 300 scales smoothly
assert.equal(SPD_CAP, 300);
assert.equal(SPD_BUFFED_CAP, 390);
assert.equal(computeAtbRate(SPD_CAP), 500);
assert.equal(computeAtbChargeSeconds(SPD_CAP), 2.0);
assert.equal(computeAtbRate(200), 400);
assert.equal(computeAtbChargeSeconds(200), 2.5);
assert.ok(computeAtbRate(250) > computeAtbRate(200) && computeAtbRate(250) < computeAtbRate(300));

// 2. High-SPD fighter (250 unbuffed) is no longer capped at 200, and 300 SPD +25% buff scales up to SPD_BUFFED_CAP (390)
{
  const f = createFighter(idsA[0]);
  f.baseStats.spd = 250;
  f.effects = [];
  assert.equal(getEffectiveStats(f, false).spd, 250, 'Unbuffed 250 SPD must not be clamped at 200');

  f.baseStats.spd = 300;
  f.effects = [{ type: 'buff_spd', value: 0.25, duration: 2 }];
  const effSpd = getEffectiveStats(f, false).spd;
  assert.equal(effSpd, 375, '300 SPD with +25% buff_spd should reach 375');
  assert.ok(computeAtbRate(effSpd) > computeAtbRate(300), 'ATB rate must increase above 300 cap when buffed');
  assert.ok(computeAtbChargeSeconds(effSpd) < 2.0, 'Charge seconds must drop below 2.0s when buffed above 300');

  // Clamped at SPD_BUFFED_CAP (390) even with huge buffs
  f.effects.push({ type: 'berserk', duration: 2 }, { type: 'item_buff_zephyr', duration: 2 });
  assert.equal(getEffectiveStats(f, false).spd, SPD_BUFFED_CAP);
}

// 3. SPD debuff / slow / paralysis visibly slow ATB charge rate & turn order in 3v3
{
  const ts = new TeamBattleSession(idsA, idsB, {
    turnSystem: 'atb',
    enableSkillEffects: false,
    enableAbilities: false,
    enableTribeResonance: false,
    enableSameElementBonus: false,
  });
  for (const f of [...ts.squadA.fighters, ...ts.squadB.fighters]) {
    f.baseStats.maxHp = 50_000;
    f.hp = 50_000;
    f.baseStats.spd = 100;
    f.atb = 0;
  }
  const fastPlayer = ts.squadA.fighters[0];
  const slowedEnemy = ts.squadB.fighters[0];
  fastPlayer.effects.push({ type: 'buff_spd', value: 0.25, duration: 2 }); // SPD 125
  slowedEnemy.effects.push({ type: 'slow', duration: 2 }); // SPD 80

  ts.stepRound();

  const firstEv = ts.logs[0];
  assert.equal(firstEv.actorSide, 'A', 'Buffed SPD player must act first');
  assert.equal(firstEv.actorName, fastPlayer.name);

  // Check slowedEnemy's ATB at the exact moment fastPlayer reached 1000 ATB
  const preAtbSlowed = firstEv.preActionAtb?.teamB[0] ?? 0;
  const expectedRatio = computeAtbRate(80) / computeAtbRate(125);
  assert.ok(
    Math.abs(preAtbSlowed - ATB_MAX * expectedRatio) <= 3,
    `Slowed enemy ATB (${preAtbSlowed}) should match rate ratio (${Math.round(ATB_MAX * expectedRatio)})`
  );
  assert.ok(preAtbSlowed < 750, `Expected slowed enemy ATB < 750 when buffed player reaches 1000, got ${preAtbSlowed}`);
}

console.log('ALL ATB SPD BUFF/DEBUFF TESTS PASSED');
