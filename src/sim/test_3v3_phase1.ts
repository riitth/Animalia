/**
 * Phase 1 Verification Test: 3v3 Squad System
 * ตรวจสอบระบบ Save/Migration activeTeam3v3, setActiveTeam3v3,
 * 3-Hero Tribe Resonance, และ TeamBattleSession 3v3 เต็มรูปแบบ
 */

import { saveManager } from '../engine/save_manager';
import { computeTeamTribeResonance } from '../engine/pet_tribe';
import { TeamBattleSession } from '../engine/team_combat';
import { campaignManager } from '../engine/campaign_manager';
import { getArenaBackgroundUrl } from '../ui/battle_view';

let passed = 0;
let failed = 0;

function assert(condition: boolean, msg: string) {
  if (condition) {
    passed++;
    console.log(`  ✅ ${msg}`);
  } else {
    failed++;
    console.error(`  ❌ FAIL: ${msg}`);
  }
}

console.log('=== Phase 1 Verification: 3v3 Squad System ===\n');

// 1. SaveManager activeTeam3v3 initialization & setActiveTeam3v3 validation
console.log('1. SaveManager activeTeam3v3 & setActiveTeam3v3');
const save = saveManager.getData();
save.ownedHeroes['buffalo'] = { heroId: 'buffalo', level: 25, exp: 0, stars: 3, customSkills: ['earth_s', 'earth_m'], preferredRow: 'front' };
save.ownedHeroes['cat'] = { heroId: 'cat', level: 25, exp: 0, stars: 3, customSkills: ['fire_s', 'fire_m'], preferredRow: 'mid' };
save.ownedHeroes['rooster'] = { heroId: 'rooster', level: 25, exp: 0, stars: 3, customSkills: ['wind_s', 'wind_m'], preferredRow: 'back' };

assert(Boolean(save.activeTeam3v3), 'activeTeam3v3 exists on PlayerSaveData');

const validRes = saveManager.setActiveTeam3v3(
  { heroId: 'buffalo', row: 'front', col: 1 },
  { heroId: 'cat', row: 'mid', col: 1 },
  { heroId: 'rooster', row: 'back', col: 1 }
);
assert(validRes.success === true, 'setActiveTeam3v3 succeeds with 3 distinct owned heroes and distinct coords');
assert(saveManager.getData().activeTeam3v3.slot2.heroId === 'rooster', 'slot2 saved correctly as rooster');

const dupHeroRes = saveManager.setActiveTeam3v3(
  { heroId: 'buffalo', row: 'front', col: 1 },
  { heroId: 'buffalo', row: 'mid', col: 1 },
  { heroId: 'rooster', row: 'back', col: 1 }
);
assert(dupHeroRes.success === false, 'setActiveTeam3v3 rejects duplicate heroId');

const dupPosRes = saveManager.setActiveTeam3v3(
  { heroId: 'buffalo', row: 'front', col: 1 },
  { heroId: 'cat', row: 'front', col: 1 },
  { heroId: 'rooster', row: 'back', col: 1 }
);
assert(dupPosRes.success === false, 'setActiveTeam3v3 rejects overlapping (row, col) coordinates');

// 2. 3-Hero Tribe Resonance
console.log('\n2. 3-Hero Tribe Resonance (computeTeamTribeResonance)');
const resSame3 = computeTeamTribeResonance('reptile', 'reptile', 'reptile');
assert(resSame3 !== null && resSame3.mode === 'same_tribe' && resSame3.title.includes('×3'), 'Same-Tribe ×3 detected and titled properly');
assert(resSame3 !== null && resSame3.criDmgBonus > 0.12, `Same-Tribe ×3 scales bonus ×1.5 (criDmgBonus=${resSame3?.criDmgBonus})`);

const resSame2 = computeTeamTribeResonance('predator', 'predator', 'avian');
assert(resSame2 !== null && resSame2.mode === 'same_tribe' && resSame2.title.includes('×2'), '2-of-3 Same-Tribe triggers ×2 resonance');

const resMixed3 = computeTeamTribeResonance('beast', 'predator', 'avian');
assert(resMixed3 !== null && resMixed3.mode === 'mixed_tribe' && resMixed3.atkMult === 1.04, `3 Distinct Tribes triggers Tri-Tribe Synergy (+4%, atkMult=${resMixed3?.atkMult})`);

const resMixed2 = computeTeamTribeResonance('beast', 'avian');
assert(resMixed2 !== null && resMixed2.mode === 'mixed_tribe' && resMixed2.atkMult === 1.03, `2v2 backwards-compatible Mixed Synergy (+3%, atkMult=${resMixed2?.atkMult})`);

// 3. Real 3v3 TeamBattleSession simulation to completion
console.log('\n3. 3v3 TeamBattleSession Full Combat Simulation');
const session3v3 = new TeamBattleSession(
  ['buffalo', 'cat', 'rooster'],
  ['king_basilisk', 'manticore', 'cerberus'],
  {
    teamAPositions: [
      { row: 'front', col: 1 },
      { row: 'mid', col: 1 },
      { row: 'back', col: 1 },
    ],
    teamBPositions: [
      { row: 'front', col: 1 },
      { row: 'mid', col: 0 },
      { row: 'back', col: 2 },
    ],
    teamALevels: [30, 30, 30],
    teamAStars: [4, 4, 4],
    teamBLevels: [30, 30, 30],
    teamBStars: [4, 4, 4],
    enableSkillEffects: true,
    enableAbilities: true,
    enableSameElementBonus: true,
  }
);

assert(session3v3.squadA.fighters.length === 3, 'Squad A initialized with 3 fighters');
assert(session3v3.squadB.fighters.length === 3, 'Squad B initialized with 3 fighters');
assert(session3v3.squadA.tribeResonance !== null, `Squad A Tribe Resonance applied: ${session3v3.squadA.tribeResonance?.title}`);
assert(session3v3.squadB.tribeResonance !== null, `Squad B Tribe Resonance applied: ${session3v3.squadB.tribeResonance?.title}`);

let steps = 0;
while (!session3v3.winner && steps < 60) {
  session3v3.stepRound();
  steps++;
}

assert(session3v3.winner !== null, `3v3 battle completed cleanly in ${session3v3.round} rounds, winner=${session3v3.winner}`);
const snap = session3v3.captureSnapshot();
assert(snap.teamA.fighters.length === 3 && snap.teamB.fighters.length === 3, 'BattleSnapshot preserves all 6 fighters (3v3)');

// 4. Chapter 5 Content & 3v3 Campaign Integration
console.log('\n4. Chapter 5 Content & 3v3 Campaign Integration');
const ch5Stages = campaignManager.getStagesByChapter(5);
assert(ch5Stages.length === 10, `Chapter 5 has 10 stages (got ${ch5Stages.length})`);
assert(ch5Stages.slice(0, 5).every(s => s.battleMode === '2v2'), 'Stages 5-1 to 5-5 are 2v2');
assert(ch5Stages.slice(5, 10).every(s => s.battleMode === '3v3'), 'Stages 5-6 to 5-10 are 3v3');
assert(getArenaBackgroundUrl(5) === '/assets/backgrounds/chapter5_crimson_crystal_mines.webp', 'Chapter 5 background registered');
assert(campaignManager.getStage('stage_4_10')?.nextStageId === 'stage_5_1', 'stage_4_10 links to stage_5_1');

const battle5_6 = campaignManager.createCampaignBattle('stage_5_6');
assert(battle5_6.is3v3 === true && battle5_6.is2v2 === true, 'stage_5_6 creates 3v3 grid battle');
const sess5_6 = battle5_6.session as TeamBattleSession;
assert(sess5_6.squadA.fighters.length === 3 && sess5_6.squadB.fighters.length === 3, 'stage_5_6 spawns 3 allies vs 3 Void Quarry enemies');

const battle5_10 = campaignManager.createCampaignBattle('stage_5_10');
const sess5_10 = battle5_10.session as TeamBattleSession;
assert(sess5_10.squadB.fighters[0].id === 'king_basilisk', 'stage_5_10 final boss is king_basilisk');
assert(sess5_10.squadB.fighters.length === 3, 'stage_5_10 spawns 3v3 boss squad');
let roundsBoss = 0;
while (!sess5_10.winner && roundsBoss < 60) {
  sess5_10.stepRound();
  roundsBoss++;
}
assert(sess5_10.winner !== null, `stage_5_10 3v3 King Basilisk boss battle ran cleanly to completion in ${sess5_10.round} rounds`);

// 5. Chapter 6 Content & Full 3v3 Desert Integration
console.log('\n5. Chapter 6 Content & Full 3v3 Desert Integration');
const ch6Stages = campaignManager.getStagesByChapter(6);
assert(ch6Stages.length === 10, `Chapter 6 has 10 stages (got ${ch6Stages.length})`);
assert(ch6Stages.every(s => s.battleMode === '3v3'), 'All 10 Chapter 6 stages are 3v3 SQUAD');
assert(getArenaBackgroundUrl(6) === '/assets/backgrounds/chapter6_sunscorched_dunes.webp', 'Chapter 6 desert background registered');
assert(campaignManager.getStage('stage_5_10')?.nextStageId === 'stage_6_1', 'stage_5_10 links to stage_6_1');

const battle6_5 = campaignManager.createCampaignBattle('stage_6_5');
const sess6_5 = battle6_5.session as TeamBattleSession;
assert(sess6_5.squadB.fighters.some(f => f.id === 'scarab'), 'stage_6_5 mini-boss includes scarab');

const battle6_10 = campaignManager.createCampaignBattle('stage_6_10');
const sess6_10 = battle6_10.session as TeamBattleSession;
assert(sess6_10.squadB.fighters[0].id === 'solar_griffin', 'stage_6_10 final boss is solar_griffin');
assert(sess6_10.squadB.fighters.length === 3, 'stage_6_10 spawns 3v3 Solar Griffin boss squad');
let rounds6Boss = 0;
while (!sess6_10.winner && rounds6Boss < 60) {
  sess6_10.stepRound();
  rounds6Boss++;
}
assert(sess6_10.winner !== null, `stage_6_10 3v3 Solar Griffin boss battle ran cleanly to completion in ${sess6_10.round} rounds`);

// 6. Chapter 7 Content & Floating Storm Citadel 3v3 Integration
console.log('\n6. Chapter 7 Content & Floating Storm Citadel 3v3 Integration');
const ch7Stages = campaignManager.getStagesByChapter(7);
assert(ch7Stages.length === 10, `Chapter 7 has 10 stages (got ${ch7Stages.length})`);
assert(ch7Stages.every(s => s.battleMode === '3v3'), 'All 10 Chapter 7 stages are 3v3 SQUAD');
assert(getArenaBackgroundUrl(7) === '/assets/backgrounds/chapter7_floating_void_citadel.webp', 'Chapter 7 floating sky citadel background registered');
assert(campaignManager.getStage('stage_6_10')?.nextStageId === 'stage_7_1', 'stage_6_10 links to stage_7_1');

const battle7_5 = campaignManager.createCampaignBattle('stage_7_5');
const sess7_5 = battle7_5.session as TeamBattleSession;
assert(sess7_5.squadB.fighters.some(f => f.id === 'kamaitachi'), 'stage_7_5 mini-boss includes kamaitachi');

const battle7_10 = campaignManager.createCampaignBattle('stage_7_10');
const sess7_10 = battle7_10.session as TeamBattleSession;
assert(sess7_10.squadB.fighters.some(f => f.id === 'thunderbird'), 'stage_7_10 final boss includes thunderbird');
assert(sess7_10.squadB.fighters.length === 3, 'stage_7_10 spawns 3v3 Thunderbird boss squad');
let rounds7Boss = 0;
while (!sess7_10.winner && rounds7Boss < 60) {
  sess7_10.stepRound();
  rounds7Boss++;
}
assert(sess7_10.winner !== null, `stage_7_10 3v3 Thunderbird boss battle ran cleanly to completion in ${sess7_10.round} rounds`);

// 7. Chapter 8 Content & Frostbound Void City 3v3 Integration
console.log('\n7. Chapter 8 Content & Frostbound Void City 3v3 Integration');
const ch8Stages = campaignManager.getStagesByChapter(8);
assert(ch8Stages.length === 10, `Chapter 8 has 10 stages (got ${ch8Stages.length})`);
assert(ch8Stages.every(s => s.battleMode === '3v3'), 'All 10 Chapter 8 stages are 3v3 SQUAD');
assert(getArenaBackgroundUrl(8) === '/assets/backgrounds/chapter8_frostbound_void_city.webp', 'Chapter 8 frostbound city background registered');
assert(campaignManager.getStage('stage_7_10')?.nextStageId === 'stage_8_1', 'stage_7_10 links to stage_8_1');

const battle8_5 = campaignManager.createCampaignBattle('stage_8_5');
const sess8_5 = battle8_5.session as TeamBattleSession;
assert(sess8_5.squadB.fighters.some(f => f.id === 'wendigo'), 'stage_8_5 mini-boss includes wendigo');

const battle8_10 = campaignManager.createCampaignBattle('stage_8_10');
const sess8_10 = battle8_10.session as TeamBattleSession;
assert(sess8_10.squadB.fighters.some(f => f.id === 'yeti'), 'stage_8_10 final boss includes yeti');
assert(sess8_10.squadB.fighters.length === 3, 'stage_8_10 spawns 3v3 Yeti boss squad');
let rounds8Boss = 0;
while (!sess8_10.winner && rounds8Boss < 60) {
  sess8_10.stepRound();
  rounds8Boss++;
}
assert(sess8_10.winner !== null, `stage_8_10 3v3 Yeti boss battle ran cleanly to completion in ${sess8_10.round} rounds`);

// 8. Chapters 3–8 Enemy Level Curve Verification (+5 levels per chapter)
console.log('\n8. Chapters 3–8 Enemy Level Curve Verification');
const expectedChapterRanges: Array<{ ch: number; min: number; max: number; bossStage: string; bossId: string; bossLv: number }> = [
  { ch: 3, min: 12, max: 16, bossStage: 'stage_3_10', bossId: 'xuanwu', bossLv: 16 },
  { ch: 4, min: 17, max: 21, bossStage: 'stage_4_10', bossId: 'cerberus', bossLv: 21 },
  { ch: 5, min: 22, max: 26, bossStage: 'stage_5_10', bossId: 'king_basilisk', bossLv: 26 },
  { ch: 6, min: 27, max: 31, bossStage: 'stage_6_10', bossId: 'solar_griffin', bossLv: 31 },
  { ch: 7, min: 32, max: 36, bossStage: 'stage_7_10', bossId: 'thunderbird', bossLv: 36 },
  { ch: 8, min: 37, max: 41, bossStage: 'stage_8_10', bossId: 'yeti', bossLv: 41 },
  { ch: 9, min: 42, max: 46, bossStage: 'stage_9_10', bossId: 'void_king_echo', bossLv: 46 },
  { ch: 10, min: 46, max: 50, bossStage: 'stage_10_10', bossId: 'void_king_awakening', bossLv: 50 },
];
for (const cfg of expectedChapterRanges) {
  const sts = campaignManager.getStagesByChapter(cfg.ch);
  const lvs = sts.flatMap(s => s.enemies.map(e => e.level));
  assert(
    Math.min(...lvs) === cfg.min && Math.max(...lvs) === cfg.max,
    `Chapter ${cfg.ch} enemy levels are Lv.${cfg.min}–${cfg.max} (got ${Math.min(...lvs)}–${Math.max(...lvs)})`
  );
  const bossEnemy = campaignManager.getStage(cfg.bossStage)?.enemies.find(e => e.heroId === cfg.bossId);
  assert(
    bossEnemy?.level === cfg.bossLv,
    `Chapter ${cfg.ch} final boss [${cfg.bossId}] is Lv.${cfg.bossLv} (got Lv.${bossEnemy?.level})`
  );
}

// 9. Chapter 9 Content & Void King Echo Boss Integration
console.log('\n9. Chapter 9 Content & Void King Echo (Shattered Void Corridor) Integration');
const ch9Stages = campaignManager.getStagesByChapter(9);
assert(ch9Stages.length === 10, `Chapter 9 has 10 stages (got ${ch9Stages.length})`);
assert(ch9Stages.every(s => s.battleMode === '3v3'), 'All 10 Chapter 9 stages are 3v3 SQUAD');
assert(getArenaBackgroundUrl(9) === '/assets/backgrounds/chapter9_shattered_void_corridor.webp', 'Chapter 9 Shattered Void Corridor background registered');
assert(campaignManager.getStage('stage_8_10')?.nextStageId === 'stage_9_1', 'stage_8_10 links to stage_9_1');
const st910 = campaignManager.getStage('stage_9_10');
assert(st910?.rewards.firstClear.egg === 'gold' && st910?.rewards.firstClear.eggCount === 2, 'stage_9_10 awards 2 Gold Eggs');
const battle9_10 = campaignManager.createCampaignBattle('stage_9_10');
const sess9_10 = battle9_10.session as TeamBattleSession;
assert(sess9_10.squadB.fighters.some(f => f.id === 'void_king_echo'), 'stage_9_10 final boss includes void_king_echo');
let rounds9Boss = 0;
while (!sess9_10.winner && rounds9Boss < 60) {
  sess9_10.stepRound();
  rounds9Boss++;
}
assert(sess9_10.winner !== null, `stage_9_10 3v3 Void King Echo boss battle ran cleanly to completion in ${sess9_10.round} rounds`);

// 10. Chapter 10 Content & Void King (Neutral Unfinished Form) Integration
console.log('\n10. Chapter 10 Content & Void King Awakening (The Hollow Nexus) Integration');
const ch10Stages = campaignManager.getStagesByChapter(10);
assert(ch10Stages.length === 10, `Chapter 10 has 10 stages (got ${ch10Stages.length})`);
assert(ch10Stages.every(s => s.battleMode === '3v3'), 'All 10 Chapter 10 stages are 3v3 SQUAD');
assert(getArenaBackgroundUrl(10) === '/assets/backgrounds/chapter10_hollow_nexus.webp', 'Chapter 10 Hollow Nexus background registered');
assert(campaignManager.getStage('stage_9_10')?.nextStageId === 'stage_10_1', 'stage_9_10 links to stage_10_1');
const st1010 = campaignManager.getStage('stage_10_10');
assert(st1010?.rewards.firstClear.egg === 'mythic' && st1010?.rewards.firstClear.eggCount === 1, 'stage_10_10 awards 1 Mythic Egg');
const battle10_10 = campaignManager.createCampaignBattle('stage_10_10');
const sess10_10 = battle10_10.session as TeamBattleSession;
const voidKingBoss = sess10_10.squadB.fighters.find(f => f.id === 'void_king_awakening');
assert(Boolean(voidKingBoss), 'stage_10_10 final boss includes void_king_awakening');
assert(voidKingBoss?.element === 'neutral', `void_king_awakening is neutral element (got ${voidKingBoss?.element})`);
let rounds10Boss = 0;
while (!sess10_10.winner && rounds10Boss < 60) {
  sess10_10.stepRound();
  rounds10Boss++;
}
assert(sess10_10.winner !== null, `stage_10_10 3v3 Void King Awakening boss battle ran cleanly to completion in ${sess10_10.round} rounds`);

console.log('\n11. Chapter 11 Content & Void-Misted Rainforest (Verdant Hydra) Integration');
const ch11Stages = campaignManager.getStagesByChapter(11);
assert(ch11Stages.length === 10, `Chapter 11 has 10 stages (got ${ch11Stages.length})`);
assert(ch11Stages.every(s => s.battleMode === '3v3'), 'All 10 Chapter 11 stages are 3v3 SQUAD');
assert(getArenaBackgroundUrl(11) === '/assets/backgrounds/chapter11_void_rainforest.webp', 'Chapter 11 Void-Misted Rainforest background registered');
assert(campaignManager.getStage('stage_10_10')?.nextStageId === 'stage_11_1', 'stage_10_10 links to stage_11_1');
const st1105 = campaignManager.getStage('stage_11_5');
assert(st1105?.enemies.some(e => e.heroId === 'bakedanuki') === true, 'stage_11_5 mini-boss includes bakedanuki');
const st1109 = campaignManager.getStage('stage_11_9');
assert(st1109?.enemies.some(e => e.heroId === 'weretiger_saming') === true, 'stage_11_9 sub-boss includes weretiger_saming');
const st1110 = campaignManager.getStage('stage_11_10');
assert(st1110?.rewards.firstClear.egg === 'gold' && st1110?.rewards.firstClear.eggCount === 1, 'stage_11_10 awards 1 Gold Egg');
assert(st1110?.rewards.firstClear.blueprints?.bp_ring_s === 1, 'stage_11_10 awards S Blueprint (bp_ring_s)');
const battle11_10 = campaignManager.createCampaignBattle('stage_11_10');
const sess11_10 = battle11_10.session as TeamBattleSession;
assert(sess11_10.squadB.fighters.some(f => f.id === 'verdant_hydra'), 'stage_11_10 final boss includes verdant_hydra');
assert(sess11_10.squadB.fighters.some(f => f.id === 'void_thorn_colossus'), 'stage_11_10 includes void_thorn_colossus');
assert(sess11_10.squadB.fighters.some(f => f.id === 'void_spore_archon'), 'stage_11_10 includes void_spore_archon');
let rounds11Boss = 0;
while (!sess11_10.winner && rounds11Boss < 60) {
  sess11_10.stepRound();
  rounds11Boss++;
}
assert(sess11_10.winner !== null, `stage_11_10 3v3 Verdant Hydra boss battle ran cleanly to completion in ${sess11_10.round} rounds`);

console.log('\n12. Chapter 12 Content & Sunken Cursed Abyssal City (Kraken) Integration');
const ch12Stages = campaignManager.getStagesByChapter(12);
assert(ch12Stages.length === 10, `Chapter 12 has 10 stages (got ${ch12Stages.length})`);
assert(ch12Stages.slice(0, 5).every(s => s.battleMode === '3v3'), 'Stages 12-1 to 12-5 are 3v3 SQUAD');
assert(ch12Stages.slice(5).every(s => s.battleMode === '4v4' && s.enemies.length === 4), 'Stages 12-6 to 12-10 are 4v4 GRAND SQUAD (4 enemies)');
assert(getArenaBackgroundUrl(12) === '/assets/backgrounds/chapter12_sunken_abyssal_city.webp', 'Chapter 12 Sunken Abyssal City background registered');
assert(campaignManager.getStage('stage_11_10')?.nextStageId === 'stage_12_1', 'stage_11_10 links to stage_12_1');
const st1205 = campaignManager.getStage('stage_12_5');
assert(st1205?.enemies.some(e => e.heroId === 'sperm_whale') === true, 'stage_12_5 mini-boss includes sperm_whale');
const st1209 = campaignManager.getStage('stage_12_9');
assert(st1209?.enemies.some(e => e.heroId === 'makara') === true, 'stage_12_9 sub-boss includes makara (Siren)');
const st1210 = campaignManager.getStage('stage_12_10');
assert(st1210?.rewards.firstClear.egg === 'gold' && st1210?.rewards.firstClear.eggCount === 1, 'stage_12_10 awards 1 Gold Egg');
assert(st1210?.rewards.firstClear.blueprints?.bp_ring_s === 1, 'stage_12_10 awards S Blueprint (bp_ring_s)');
const battle12_10 = campaignManager.createCampaignBattle('stage_12_10');
const sess12_10 = battle12_10.session as TeamBattleSession;
assert(sess12_10.squadB.fighters.some(f => f.id === 'kraken'), 'stage_12_10 final boss includes kraken');
assert(sess12_10.squadB.fighters.some(f => f.id === 'void_abyssal_sentinel'), 'stage_12_10 includes void_abyssal_sentinel');
assert(sess12_10.squadB.fighters.some(f => f.id === 'void_angler_lurker'), 'stage_12_10 includes void_angler_lurker');
assert(sess12_10.squadB.fighters.length === 4, 'stage_12_10 spawns 4v4 Kraken boss squad');
let rounds12Boss = 0;
while (!sess12_10.winner && rounds12Boss < 60) {
  sess12_10.stepRound();
  rounds12Boss++;
}
assert(sess12_10.winner !== null, `stage_12_10 4v4 Kraken boss battle ran cleanly to completion in ${sess12_10.round} rounds`);

console.log('\n13. Chapter 13 Content & Eternal Erupting Magma Caldera (Behemoth) Integration');
const ch13Stages = campaignManager.getStagesByChapter(13);
assert(ch13Stages.length === 10, `Chapter 13 has 10 stages (got ${ch13Stages.length})`);
assert(ch13Stages.every(s => s.battleMode === '4v4' && s.enemies.length === 4), 'All 10 Chapter 13 stages are 4v4 GRAND SQUAD');
assert(getArenaBackgroundUrl(13) === '/assets/backgrounds/chapter13_eternal_magma_caldera.webp', 'Chapter 13 Magma Caldera background registered');
assert(campaignManager.getStage('stage_12_10')?.nextStageId === 'stage_13_1', 'stage_12_10 links to stage_13_1');
const st1305 = campaignManager.getStage('stage_13_5');
assert(st1305?.enemies.some(e => e.heroId === 'rhino') === true, 'stage_13_5 mini-boss includes rhino');
const st1309 = campaignManager.getStage('stage_13_9');
assert(st1309?.enemies.some(e => e.heroId === 'catoblepas') === true, 'stage_13_9 sub-boss includes catoblepas');
const st1310 = campaignManager.getStage('stage_13_10');
assert(st1310?.rewards.firstClear.egg === 'gold' && st1310?.rewards.firstClear.eggCount === 1, 'stage_13_10 awards 1 Gold Egg');
assert(st1310?.rewards.firstClear.blueprints?.bp_ring_s === 1, 'stage_13_10 awards S Blueprint (bp_ring_s)');
const battle13_10 = campaignManager.createCampaignBattle('stage_13_10');
const sess13_10 = battle13_10.session as TeamBattleSession;
assert(sess13_10.squadB.fighters.some(f => f.id === 'behemoth'), 'stage_13_10 final boss includes behemoth');
assert(sess13_10.squadB.fighters.some(f => f.id === 'void_magma_juggernaut'), 'stage_13_10 includes void_magma_juggernaut');
assert(sess13_10.squadB.fighters.some(f => f.id === 'void_pyro_shaman'), 'stage_13_10 includes void_pyro_shaman');
let rounds13Boss = 0;
while (!sess13_10.winner && rounds13Boss < 60) {
  sess13_10.stepRound();
  rounds13Boss++;
}
assert(sess13_10.winner !== null, `stage_13_10 3v3 Behemoth boss battle ran cleanly to completion in ${sess13_10.round} rounds`);

console.log('\n14. Chapter 14 Content & Subterranean Arcane Foundry (Thoth Ibis) Integration');
const ch14Stages = campaignManager.getStagesByChapter(14);
assert(ch14Stages.length === 10, `Chapter 14 has 10 stages (got ${ch14Stages.length})`);
assert(ch14Stages.every(s => s.battleMode === '4v4' && s.enemies.length === 4), 'All 10 Chapter 14 stages are 4v4 GRAND SQUAD');
assert(getArenaBackgroundUrl(14) === '/assets/backgrounds/chapter14_subterranean_foundry.webp', 'Chapter 14 Subterranean Foundry background registered');
assert(campaignManager.getStage('stage_13_10')?.nextStageId === 'stage_14_1', 'stage_13_10 links to stage_14_1');
const st1405 = campaignManager.getStage('stage_14_5');
assert(st1405?.enemies.some(e => e.heroId === 'snapping_turtle') === true, 'stage_14_5 mini-boss includes snapping_turtle');
const st1409 = campaignManager.getStage('stage_14_9');
assert(st1409?.enemies.some(e => e.heroId === 'chimera') === true, 'stage_14_9 sub-boss includes chimera');
const st1410 = campaignManager.getStage('stage_14_10');
assert(st1410?.rewards.firstClear.egg === 'gold' && st1410?.rewards.firstClear.eggCount === 1, 'stage_14_10 awards 1 Gold Egg');
assert(st1410?.rewards.firstClear.blueprints?.bp_ring_s === 1, 'stage_14_10 awards S Blueprint (bp_ring_s)');
const battle14_10 = campaignManager.createCampaignBattle('stage_14_10');
const sess14_10 = battle14_10.session as TeamBattleSession;
assert(sess14_10.squadB.fighters.some(f => f.id === 'thoth_ibis'), 'stage_14_10 final boss includes thoth_ibis');
assert(sess14_10.squadB.fighters.some(f => f.id === 'void_foundry_automaton'), 'stage_14_10 includes void_foundry_automaton');
assert(sess14_10.squadB.fighters.some(f => f.id === 'void_gear_ripper'), 'stage_14_10 includes void_gear_ripper');
let rounds14Boss = 0;
while (!sess14_10.winner && rounds14Boss < 60) {
  sess14_10.stepRound();
  rounds14Boss++;
}
assert(sess14_10.winner !== null, `stage_14_10 3v3 Thoth Ibis boss battle ran cleanly to completion in ${sess14_10.round} rounds`);

console.log('\n15. Chapter 15 Content & Void-Storm Power Plant (Kui) Integration');
const ch15Stages = campaignManager.getStagesByChapter(15);
assert(ch15Stages.length === 10, `Chapter 15 has 10 stages (got ${ch15Stages.length})`);
assert(ch15Stages.every(s => s.battleMode === '4v4' && s.enemies.length === 4), 'All 10 Chapter 15 stages are 4v4 GRAND SQUAD');
assert(getArenaBackgroundUrl(15) === '/assets/backgrounds/chapter15_void_storm_powerplant.webp', 'Chapter 15 Void-Storm Power Plant background registered');
assert(campaignManager.getStage('stage_14_10')?.nextStageId === 'stage_15_1', 'stage_14_10 links to stage_15_1');
const st1505 = campaignManager.getStage('stage_15_5');
assert(st1505?.enemies.some(e => e.heroId === 'eagle') === true, 'stage_15_5 mini-boss includes eagle');
const st1509 = campaignManager.getStage('stage_15_9');
assert(st1509?.enemies.some(e => e.heroId === 'raiju') === true, 'stage_15_9 sub-boss includes raiju');
const st1510 = campaignManager.getStage('stage_15_10');
assert(st1510?.rewards.firstClear.egg === 'gold' && st1510?.rewards.firstClear.eggCount === 1, 'stage_15_10 awards 1 Gold Egg');
assert(st1510?.rewards.firstClear.blueprints?.bp_ring_s === 1, 'stage_15_10 awards S Blueprint (bp_ring_s)');
const battle15_10 = campaignManager.createCampaignBattle('stage_15_10');
const sess15_10 = battle15_10.session as TeamBattleSession;
assert(sess15_10.squadB.fighters.some(f => f.id === 'kui'), 'stage_15_10 final boss includes kui');
assert(sess15_10.squadB.fighters.some(f => f.id === 'void_tesla_golem'), 'stage_15_10 includes void_tesla_golem');
assert(sess15_10.squadB.fighters.some(f => f.id === 'void_dynamo_conduit'), 'stage_15_10 includes void_dynamo_conduit');
let rounds15Boss = 0;
while (!sess15_10.winner && rounds15Boss < 60) {
  sess15_10.stepRound();
  rounds15Boss++;
}
assert(sess15_10.winner !== null, `stage_15_10 3v3 Kui boss battle ran cleanly to completion in ${sess15_10.round} rounds`);

console.log('\n16. Chapter 16 Content & Abyssal Bio-Genetics Laboratory (Beelzebub) Integration');
const ch16Stages = campaignManager.getStagesByChapter(16);
assert(ch16Stages.length === 10, `Chapter 16 has 10 stages (got ${ch16Stages.length})`);
assert(ch16Stages.every(s => s.battleMode === '4v4' && s.enemies.length === 4), 'All 10 Chapter 16 stages are 4v4 GRAND SQUAD');
assert(getArenaBackgroundUrl(16) === '/assets/backgrounds/chapter16_abyssal_biolab.webp', 'Chapter 16 Abyssal Bio-Lab background registered');
assert(campaignManager.getStage('stage_15_10')?.nextStageId === 'stage_16_1', 'stage_15_10 links to stage_16_1');
const st1606 = campaignManager.getStage('stage_16_6');
assert(st1606?.enemies.some(e => e.heroId === 'ammut') === true, 'stage_16_6 mini-boss includes ammut');
const st1609 = campaignManager.getStage('stage_16_9');
assert(st1609?.enemies.some(e => e.heroId === 'queen_bee') === true, 'stage_16_9 sub-boss includes queen_bee');
const st1610 = campaignManager.getStage('stage_16_10');
assert(st1610?.rewards.firstClear.egg === 'gold' && st1610?.rewards.firstClear.eggCount === 1, 'stage_16_10 awards 1 Gold Egg');
assert(st1610?.rewards.firstClear.blueprints?.bp_ring_s === 1, 'stage_16_10 awards S Blueprint (bp_ring_s)');
const battle16_10 = campaignManager.createCampaignBattle('stage_16_10');
const sess16_10 = battle16_10.session as TeamBattleSession;
assert(sess16_10.squadB.fighters.some(f => f.id === 'beelzebub'), 'stage_16_10 final boss includes beelzebub');
assert(sess16_10.squadB.fighters.some(f => f.id === 'void_bio_chimera_tank'), 'stage_16_10 includes void_bio_chimera_tank');
assert(sess16_10.squadB.fighters.some(f => f.id === 'void_mutant_swarm'), 'stage_16_10 includes void_mutant_swarm');
let rounds16Boss = 0;
while (!sess16_10.winner && rounds16Boss < 60) {
  sess16_10.stepRound();
  rounds16Boss++;
}
assert(sess16_10.winner !== null, `stage_16_10 3v3 Beelzebub boss battle ran cleanly to completion in ${sess16_10.round} rounds`);

console.log('\n17. Chapter 17 Content & Cryogenic Arctic Necropolis (Fenrir) Integration');
const ch17Stages = campaignManager.getStagesByChapter(17);
assert(ch17Stages.length === 10, `Chapter 17 has 10 stages (got ${ch17Stages.length})`);
assert(ch17Stages.every(s => s.battleMode === '4v4' && s.enemies.length === 4), 'All 10 Chapter 17 stages are 4v4 GRAND SQUAD');
assert(getArenaBackgroundUrl(17) === '/assets/backgrounds/chapter17_arctic_cryo_necropolis.webp', 'Chapter 17 Cryogenic Arctic Necropolis background registered');
assert(campaignManager.getStage('stage_16_10')?.nextStageId === 'stage_17_1', 'stage_16_10 links to stage_17_1');
const st1705 = campaignManager.getStage('stage_17_5');
assert(st1705?.enemies.some(e => e.heroId === 'snow_leopard') === true, 'stage_17_5 mini-boss includes snow_leopard');
const st1709 = campaignManager.getStage('stage_17_9');
assert(st1709?.enemies.some(e => e.heroId === 'hraesvelgr') === true, 'stage_17_9 sub-boss includes hraesvelgr');
const st1710 = campaignManager.getStage('stage_17_10');
assert(st1710?.rewards.firstClear.egg === 'gold' && st1710?.rewards.firstClear.eggCount === 1, 'stage_17_10 awards 1 Gold Egg');
assert(st1710?.rewards.firstClear.blueprints?.bp_ring_s === 1, 'stage_17_10 awards S Blueprint (bp_ring_s)');
const battle17_10 = campaignManager.createCampaignBattle('stage_17_10');
const sess17_10 = battle17_10.session as TeamBattleSession;
assert(sess17_10.squadB.fighters.some(f => f.id === 'fenrir'), 'stage_17_10 final boss includes fenrir');
assert(sess17_10.squadB.fighters.some(f => f.id === 'void_cryo_warden'), 'stage_17_10 includes void_cryo_warden');
assert(sess17_10.squadB.fighters.some(f => f.id === 'void_permafrost_virus'), 'stage_17_10 includes void_permafrost_virus');
let rounds17Boss = 0;
while (!sess17_10.winner && rounds17Boss < 60) {
  sess17_10.stepRound();
  rounds17Boss++;
}
assert(sess17_10.winner !== null, `stage_17_10 4v4 Fenrir boss battle ran cleanly to completion in ${sess17_10.round} rounds`);

console.log('\n18. Chapter 18 Content & 12-Elemental Cursed Crystal Convergence (12 Stages, No Boss) Integration');
const ch18Stages = campaignManager.getStagesByChapter(18);
assert(ch18Stages.length === 12, `Chapter 18 has 12 stages (got ${ch18Stages.length})`);
assert(ch18Stages.every(s => s.battleMode === '4v4' && s.enemies.length === 4), 'All 12 Chapter 18 stages are 4v4 GRAND SQUAD');
assert(ch18Stages.every(s => !s.isBossStage), 'Chapter 18 has no boss stages');
assert(getArenaBackgroundUrl(18) === '/assets/backgrounds/chapter18_cursed_crystal_realm.webp', 'Chapter 18 Cursed Crystal Realm background registered');
assert(campaignManager.getStage('stage_17_10')?.nextStageId === 'stage_18_1', 'stage_17_10 links to stage_18_1');
const expectedMiniVoids = [
  'mini_void_terra_imp', 'mini_void_tide_gremlin', 'mini_void_zephyr_sprite', 'mini_void_ember_fiend',
  'mini_void_spark_gremlin', 'mini_void_frost_sprite', 'mini_void_bramble_imp', 'mini_void_venom_mite',
  'mini_void_umbra_imp', 'mini_void_prism_wisp', 'mini_void_astral_pixie', 'mini_void_chrome_goblin',
];
assert(
  expectedMiniVoids.every((mvId, idx) => ch18Stages[idx]?.enemies.some(e => e.heroId === mvId)),
  'All 12 Chapter 18 stages feature their dedicated new Elemental Mini-Void'
);
const st1812 = campaignManager.getStage('stage_18_12');
assert(st1812?.rewards.firstClear.egg === 'gold' && st1812?.rewards.firstClear.eggCount === 1, 'stage_18_12 awards 1 Gold Egg');
assert(st1812?.rewards.firstClear.blueprints?.bp_ring_s === 1, 'stage_18_12 awards S Blueprint (bp_ring_s)');
const battle18_12 = campaignManager.createCampaignBattle('stage_18_12');
const sess18_12 = battle18_12.session as TeamBattleSession;
let rounds18Final = 0;
while (!sess18_12.winner && rounds18Final < 60) {
  sess18_12.stepRound();
  rounds18Final++;
}
assert(sess18_12.winner !== null, `stage_18_12 4v4 Metal Crystal battle ran cleanly to completion in ${sess18_12.round} rounds`);

console.log('\n19. Chapter 19 Content & Ethereal Rift of Memories (10 Equal-Difficulty 2-Boss Echo Stages) Integration');
const ch19Stages = campaignManager.getStagesByChapter(19);
assert(ch19Stages.length === 10, `Chapter 19 has 10 stages (got ${ch19Stages.length})`);
assert(ch19Stages.every(s => s.battleMode === '4v4' && s.enemies.length === 2), 'All 10 Chapter 19 stages are 4v4 vs 2 Memory Bosses');
assert(ch19Stages.every(s => !s.isBossStage), 'Chapter 19 has no boss badges');
assert(
  ch19Stages.every(s => s.recommendedLevel === 155 && s.enemies.every(e => e.level === 98 && !e.heroId.includes('void'))),
  'All 10 Chapter 19 stages have equal difficulty (recLv=155, enemyLv=98) and zero Void bosses'
);
assert(getArenaBackgroundUrl(19) === '/assets/backgrounds/chapter19_ethereal_memory_rift.webp', 'Chapter 19 Ethereal Rift of Memories background registered');
assert(campaignManager.getStage('stage_18_12')?.nextStageId === 'stage_19_1', 'stage_18_12 links to stage_19_1');
const st1910 = campaignManager.getStage('stage_19_10');
assert(st1910?.rewards.firstClear.egg === 'gold' && st1910?.rewards.firstClear.eggCount === 1, 'stage_19_10 awards 1 Gold Egg');
assert(st1910?.rewards.firstClear.blueprints?.bp_ring_s === 1, 'stage_19_10 awards S Blueprint (bp_ring_s)');
const battle19_10 = campaignManager.createCampaignBattle('stage_19_10');
const sess19_10 = battle19_10.session as TeamBattleSession;
assert(sess19_10.squadB.fighters.length === 2, 'stage_19_10 spawns exactly 2 Memory Bosses (Fenrir + Hraesvelgr)');
let rounds19Final = 0;
while (!sess19_10.winner && rounds19Final < 60) {
  sess19_10.stepRound();
  rounds19Final++;
}
assert(sess19_10.winner !== null, `stage_19_10 4v4 vs 2 Memory Bosses ran cleanly to completion in ${sess19_10.round} rounds`);

console.log('\n20. Chapter 20 Content & The Throne of Emptiness (Grand Finale 4v1 Void King Sovereign) Integration');
const ch20Stages = campaignManager.getStagesByChapter(20);
assert(ch20Stages.length === 10, `Chapter 20 has 10 stages (got ${ch20Stages.length})`);
assert(ch20Stages.slice(0, 9).every(s => s.battleMode === '4v4' && s.enemies.length === 4), 'Stages 20-1 to 20-9 are 4v4 GRAND SQUAD (4 enemies)');
assert(getArenaBackgroundUrl(20) === '/assets/backgrounds/chapter20_throne_of_emptiness.webp', 'Chapter 20 Throne of Emptiness background registered');
assert(campaignManager.getStage('stage_19_10')?.nextStageId === 'stage_20_1', 'stage_19_10 links to stage_20_1');
const st2010 = campaignManager.getStage('stage_20_10');
assert(st2010?.isBossStage === true && st2010?.enemies.length === 1 && st2010?.enemies[0].heroId === 'void_king_sovereign', 'stage_20_10 is 4v1 solo Final Boss (void_king_sovereign)');
assert(
  st2010?.enemies[0].customSkills?.every(sk => sk.endsWith('_aoe')) === true,
  'void_king_sovereign uses 100% AoE devastation skills'
);
assert(st2010?.rewards.firstClear.egg === 'mythic' && st2010?.rewards.firstClear.eggCount === 1, 'stage_20_10 awards 1 Mythic Egg');
assert(st2010?.rewards.firstClear.blueprints?.bp_ring_ss === 1, 'stage_20_10 awards SS Blueprint (bp_ring_ss)');
const battle20_10 = campaignManager.createCampaignBattle('stage_20_10');
const sess20_10 = battle20_10.session as TeamBattleSession;
assert(sess20_10.squadB.fighters.length === 1 && sess20_10.squadB.fighters[0].id === 'void_king_sovereign', 'stage_20_10 spawns 1 solo Full-Power Void King');
assert(sess20_10.squadB.fighters[0].element === 'neutral', 'void_king_sovereign is neutral element');
let rounds20Final = 0;
while (!sess20_10.winner && rounds20Final < 60) {
  sess20_10.stepRound();
  rounds20Final++;
}
assert(sess20_10.winner !== null, `stage_20_10 4v1 Full-Power Void King final battle ran cleanly to completion in ${sess20_10.round} rounds`);

console.log(`\n=== Result: ${passed} passed, ${failed} failed ===`);
if (failed > 0) {
  process.exit(1);
}