/**
 * Phase 1 Verification: 4v4 Squad Core Engine, Save Schema, Max-2-Role Limit & Tribe Resonance
 */
import { saveManager, validateTeamRoleLimit, MAX_SAME_ROLE_PER_TEAM } from '../engine/save_manager';
import { computeTeamTribeResonance } from '../engine/pet_tribe';
import { TeamBattleSession } from '../engine/team_combat';

let passed = 0;
let failed = 0;

function assert(cond: boolean, label: string): void {
  if (cond) {
    console.log(`  ✅ ${label}`);
    passed++;
  } else {
    console.error(`  ❌ FAILED: ${label}`);
    failed++;
  }
}

console.log('=== Phase 1 Verification: 4v4 Core Engine & Role Limit ===\n');

// Setup owned heroes covering multiple roles (3 Tanks + 2 Strikers + 1 Assassin + 1 Supporter)
const save = saveManager.getData();
for (const heroId of ['buffalo', 'rhino', 'snapping_turtle', 'lion', 'cat', 'rooster', 'makara']) {
  if (!save.ownedHeroes[heroId]) {
    save.ownedHeroes[heroId] = {
      heroId,
      level: 30,
      exp: 0,
      stars: 3,
      customSkills: [],
      preferredRow: 'front',
    };
  }
}
saveManager.save(save);

console.log('1. Max-2-Per-Role Limit Validation (validateTeamRoleLimit)');
assert(MAX_SAME_ROLE_PER_TEAM === 2, 'MAX_SAME_ROLE_PER_TEAM is 2');
const valid2Tank2Other = validateTeamRoleLimit(['buffalo', 'rhino', 'cat', 'rooster']);
assert(valid2Tank2Other.valid === true, 'Allows 2 Tanks + 2 non-Tanks');
const invalid3Tanks = validateTeamRoleLimit(['buffalo', 'rhino', 'snapping_turtle', 'rooster']);
assert(
  invalid3Tanks.valid === false && invalid3Tanks.violatedRole === 'Tank',
  `Rejects 3 Tanks in a team (error: ${invalid3Tanks.error})`
);

console.log('\n2. SaveManager setActiveTeam4v4 & setActiveTeam3v3 Role Limit');
const ok4v4 = saveManager.setActiveTeam4v4(
  { heroId: 'buffalo', row: 'front', col: 0 },
  { heroId: 'rhino', row: 'front', col: 2 },
  { heroId: 'cat', row: 'mid', col: 1 },
  { heroId: 'rooster', row: 'back', col: 1 }
);
assert(ok4v4.success === true, 'setActiveTeam4v4 succeeds with 4 distinct heroes (2 Tanks + 2 others)');
assert(saveManager.getData().activeTeam4v4?.slot3?.heroId === 'rooster', 'activeTeam4v4.slot3 saved as rooster');

const dupHero4v4 = saveManager.setActiveTeam4v4(
  { heroId: 'buffalo', row: 'front', col: 0 },
  { heroId: 'buffalo', row: 'front', col: 2 },
  { heroId: 'cat', row: 'mid', col: 1 },
  { heroId: 'rooster', row: 'back', col: 1 }
);
assert(dupHero4v4.success === false, 'setActiveTeam4v4 rejects duplicate heroId');

const dupPos4v4 = saveManager.setActiveTeam4v4(
  { heroId: 'buffalo', row: 'front', col: 0 },
  { heroId: 'rhino', row: 'front', col: 0 },
  { heroId: 'cat', row: 'mid', col: 1 },
  { heroId: 'rooster', row: 'back', col: 1 }
);
assert(dupPos4v4.success === false, 'setActiveTeam4v4 rejects overlapping grid coordinates');

const threeTanks4v4 = saveManager.setActiveTeam4v4(
  { heroId: 'buffalo', row: 'front', col: 0 },
  { heroId: 'rhino', row: 'front', col: 1 },
  { heroId: 'snapping_turtle', row: 'front', col: 2 },
  { heroId: 'rooster', row: 'back', col: 1 }
);
assert(threeTanks4v4.success === false, `setActiveTeam4v4 rejects 3 Tanks (${threeTanks4v4.error})`);

const threeTanks3v3 = saveManager.setActiveTeam3v3(
  { heroId: 'buffalo', row: 'front', col: 0 },
  { heroId: 'rhino', row: 'front', col: 1 },
  { heroId: 'snapping_turtle', row: 'front', col: 2 }
);
assert(threeTanks3v3.success === false, `setActiveTeam3v3 also rejects 3 Tanks (${threeTanks3v3.error})`);

console.log('\n3. 4-Hero Tribe Resonance (computeTeamTribeResonance)');
const quadSame = computeTeamTribeResonance('predator', 'predator', 'predator', 'predator');
const triSame = computeTeamTribeResonance('predator', 'predator', 'predator');
assert(Boolean(quadSame && quadSame.title.includes('×4')), `Same-Tribe ×4 detected: ${quadSame?.title}`);
assert(
  Boolean(quadSame && triSame && (quadSame.atkMult > triSame.atkMult || quadSame.criBonus > triSame.criBonus || quadSame.criDmgBonus > triSame.criDmgBonus)),
  `Same-Tribe ×4 scales higher than ×3 (atkMult=${quadSame?.atkMult} vs ${triSame?.atkMult}, criBonus=${quadSame?.criBonus} vs ${triSame?.criBonus})`
);

const dualPair = computeTeamTribeResonance('beast', 'beast', 'avian', 'avian');
assert(
  Boolean(dualPair && dualPair.title.includes('ผสานคู่เผ่าพันธุ์') && dualPair.atkMult >= 1.02),
  `Dual-Pair 2+2 detected: ${dualPair?.title} (atkMult=${dualPair?.atkMult})`
);

const quadDistinct = computeTeamTribeResonance('beast', 'avian', 'aquatic', 'spirit');
assert(
  Boolean(quadDistinct && quadDistinct.title.includes('Quad-Tribe') && quadDistinct.atkMult === 1.05),
  `Quad-Tribe 4 distinct detected: ${quadDistinct?.title} (atkMult=${quadDistinct?.atkMult})`
);

console.log('\n4. 4v4 TeamBattleSession Full Combat Simulation');
const sess4v4 = new TeamBattleSession(
  ['buffalo', 'rhino', 'cat', 'rooster'],
  ['void_abyssal_sentinel', 'void_coral_reaper', 'void_angler_lurker', 'void_trench_siren'],
  {
    teamAPositions: [
      { row: 'front', col: 0 },
      { row: 'front', col: 2 },
      { row: 'mid', col: 1 },
      { row: 'back', col: 1 },
    ],
    teamBPositions: [
      { row: 'front', col: 0 },
      { row: 'front', col: 2 },
      { row: 'mid', col: 1 },
      { row: 'back', col: 1 },
    ],
    teamALevels: [50, 50, 50, 50],
    teamBLevels: [50, 50, 50, 50],
  }
);
assert(sess4v4.squadA.fighters.length === 4, 'Squad A initialized with 4 fighters');
assert(sess4v4.squadB.fighters.length === 4, 'Squad B initialized with 4 fighters');
let rounds = 0;
while (!sess4v4.winner && rounds < 60) {
  sess4v4.stepRound();
  rounds++;
}
assert(sess4v4.winner !== null, `4v4 battle completed cleanly in ${sess4v4.round} rounds, winner=${sess4v4.winner}`);
const snap4v4 = sess4v4.captureSnapshot();
assert(snap4v4.teamA.fighters.length === 4 && snap4v4.teamB.fighters.length === 4, 'Snapshot preserves all 8 fighters (4v4)');

console.log(`\n=== Result: ${passed} passed, ${failed} failed ===`);
if (failed > 0) {
  process.exit(1);
}
