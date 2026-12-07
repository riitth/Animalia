import assert from 'node:assert/strict';
import heroesData from '../data/heroes.json' with { type: 'json' };
import { TeamBattleSession } from '../engine/team_combat';
import { BattleSession, type TurnEvent } from '../engine/combat';

function assertAtbContinuity(label: string, logs: TurnEvent[]) {
  let prevSnap: TurnEvent['snapshot'] | null = null;
  for (let i = 0; i < logs.length; i++) {
    const ev = logs[i];
    if (ev.preActionAtb && ev.snapshot) {
      for (const side of ['teamA', 'teamB'] as const) {
        ev.snapshot[side].fighters.forEach((f, idx) => {
          const pre = ev.preActionAtb![side][idx];
          const post = f.hp <= 0 ? 0 : (f.atb ?? 0);
          const isActor =
            (side === 'teamA' ? 'A' : 'B') === ev.actorSide &&
            (ev.actorSlot !== undefined ? idx === ev.actorSlot : f.name === ev.actorName);
          // Non-actors who survived must NEVER gain or jump ATB during someone else's action/status
          if (!isActor && f.hp > 0) {
            assert.ok(
              Math.abs(post - pre) <= 2,
              `${label} log #${i} (${ev.actionType}): non-actor ${side}[${idx}] ATB jumped from ${pre} to ${post}`
            );
          }
        });
      }
    }
    if (prevSnap && ev.atbStart) {
      for (const side of ['teamA', 'teamB'] as const) {
        prevSnap[side].fighters.forEach((f, idx) => {
          if (f.hp <= 0) return;
          const prevAtb = f.atb ?? 0;
          const startAtb = ev.atbStart![side][idx];
          assert.ok(
            Math.abs(startAtb - prevAtb) <= 2,
            `${label} log #${i} (${ev.actionType}): ${side}[${idx}] ATB discontinuity prev=${prevAtb} -> start=${startAtb}`
          );
        });
      }
    }
    if (!ev.preActionAtb && ev.snapshot && prevSnap) {
      for (const side of ['teamA', 'teamB'] as const) {
        prevSnap[side].fighters.forEach((f, idx) => {
          const curF = ev.snapshot![side].fighters[idx];
          if (f.hp <= 0 || !curF || curF.hp <= 0) return;
          const isActor =
            (side === 'teamA' ? 'A' : 'B') === ev.actorSide &&
            (ev.actorSlot !== undefined ? idx === ev.actorSlot : f.name === ev.actorName);
          if (!isActor) {
            assert.ok(
              Math.abs((curF.atb ?? 0) - (f.atb ?? 0)) <= 2,
              `${label} log #${i} (${ev.actionType}): follow-up event jumped non-actor ${side}[${idx}] ATB ${f.atb} -> ${curF.atb}`
            );
          }
        });
      }
    }
    if (ev.snapshot) prevSnap = ev.snapshot;
  }
}

const idsA = heroesData.heroes.slice(0, 3).map(h => h.id);
const idsB = heroesData.heroes.slice(3, 6).map(h => h.id);

const ts = new TeamBattleSession(idsA, idsB, {
  turnSystem: 'atb',
  enableSkillEffects: true,
  enableAbilities: true,
});
for (let r = 0; r < 10 && !ts.winner; r++) ts.stepRound();
assert.ok(ts.logs.length > 0, '3v3 ATB should produce logs');
assertAtbContinuity('3v3', ts.logs);

const s1 = new BattleSession(idsA.slice(0, 2), idsB.slice(0, 2), {
  turnSystem: 'atb',
  enableSkillEffects: true,
  enableAbilities: true,
});
for (let r = 0; r < 12 && !s1.winner; r++) s1.stepTurn();
assert.ok(s1.logs.length > 0, '1v1 ATB should produce logs');
assertAtbContinuity('1v1', s1.logs);

console.log(`ALL ATB CONTINUITY & LOCK TESTS PASSED (3v3: ${ts.logs.length} logs, 1v1: ${s1.logs.length} logs)`);
