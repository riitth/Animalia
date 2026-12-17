import assert from 'node:assert/strict';

if (typeof (globalThis as Record<string, unknown>).localStorage === 'undefined') {
  const store = new Map<string, string>();
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
  };
}

import {
  saveManager,
  getHeroMaxLevel,
  getHeroRebirthRequiredLevel,
  getCumulativeLevelUpCost,
} from '../engine/save_manager';
import { researchManager } from '../engine/research_manager';
import { getLevelAndRebirthStatMultiplier } from '../engine/combat';

// 1. Star + Rebirth cap matrix:
//    - Base ★1, ✦0 = 100
//    - Stars ★1..★5 add +10 per star (100, 110, 120, 130, 140 at ✦0)
//    - Rebirth ✦1..✦5 adds +10, +20, +30, +40, +60 (reaching 200 at ★5 + ✦5)
const expectedStarCapsAtRb0 = [100, 110, 120, 130, 140];
expectedStarCapsAtRb0.forEach((cap, idx) => {
  const stars = idx + 1;
  assert.equal(getHeroMaxLevel(0, stars), cap, `✦0 ★${stars} cap must be ${cap}`);
});

const expectedRebirthCapsAtStar5 = [140, 150, 160, 170, 180, 200];
expectedRebirthCapsAtStar5.forEach((cap, rb) => {
  assert.equal(getHeroMaxLevel(rb, 5), cap, `✦${rb} ★5 cap must be ${cap}`);
});

assert.equal(getHeroMaxLevel(6, 5), 200, 'Rebirth > 5 must clamp to 200');
assert.equal(getHeroMaxLevel(5, 9), 200, 'Stars > 5 must clamp to 200');
assert.equal(getHeroMaxLevel(-1, 0), 100, 'Rebirth < 0 & Stars < 1 must clamp to 100');

// 2. Rebirth required levels: ✦0→✦1 = 100, ✦1→✦2 = 110, ..., ✦4→✦5 = 140
const expectedReqLevels = [100, 110, 120, 130, 140];
expectedReqLevels.forEach((reqLv, curRb) => {
  assert.equal(getHeroRebirthRequiredLevel(curRb), reqLv, `Rebirth ${curRb}->${curRb + 1} reqLv must be ${reqLv}`);
});

// 3. levelUpHero enforces combined (rebirthCount, stars) cap
const save = saveManager.getData();
save.inventory.gold = 999_999_999;
save.inventory.food = 999_999_999;
const heroId = Object.keys(save.ownedHeroes)[0];
assert.ok(heroId, 'Expected starter hero');

const hero = save.ownedHeroes[heroId];
hero.rebirthCount = 0;
hero.stars = 1;
hero.level = 99;
assert.equal(saveManager.levelUpHero(heroId).success, true, '✦0 ★1 should level up 99 -> 100');
assert.equal(hero.level, 100);
assert.equal(saveManager.levelUpHero(heroId).success, false, '✦0 ★1 must cap at Lv.100');

// Starring up to ★2 unlocks +10 levels (Lv.110)
hero.stars = 2;
assert.equal(saveManager.levelUpHero(heroId).success, true, '✦0 ★2 should level up 100 -> 101');
hero.level = 110;
assert.equal(saveManager.levelUpHero(heroId).success, false, '✦0 ★2 must cap at Lv.110');

// Max cap at ★5 + ✦5 = Lv.200
hero.rebirthCount = 5;
hero.stars = 5;
hero.level = 199;
assert.equal(saveManager.levelUpHero(heroId).success, true, '✦5 ★5 should level up 199 -> 200');
assert.equal(hero.level, 200);
assert.equal(saveManager.levelUpHero(heroId).success, false, '✦5 ★5 must cap at Lv.200');

// Cumulative refund supports up to Lv.200
const refund150 = getCumulativeLevelUpCost(150);
const refund200 = getCumulativeLevelUpCost(200);
assert.ok(refund200.food > refund150.food && refund200.gold > refund150.gold, 'Cumulative refund must scale up to Lv.200');

// 4. Research rebirth preview requires getHeroRebirthRequiredLevel (✦1 -> ✦2 needs Lv.110 + ★2)
hero.rebirthCount = 1;
hero.stars = 5;
hero.level = 105;
const previewBlocked = researchManager.getPetResearchOddsPreview('rebirth', heroId);
assert.equal(previewBlocked.canStart, false, '✦1 at Lv.105 must not start rebirth to ✦2');
assert.ok(previewBlocked.blockedReason?.includes('Lv.110'), `Expected Lv.110 requirement, got: ${previewBlocked.blockedReason}`);

hero.level = 110;
const previewReady = researchManager.getPetResearchOddsPreview('rebirth', heroId);
assert.equal(previewReady.canStart, true, '✦1 at Lv.110 + ★5 must be ready for rebirth to ✦2');

// 5. Stat multiplier preserves Lv.1..50 and scales strictly monotonically up to Lv.200
assert.equal(getLevelAndRebirthStatMultiplier(1, 0), 1.00, '✦0 Lv.1 must remain 1.00');
assert.equal(Number(getLevelAndRebirthStatMultiplier(50, 0).toFixed(2)), 1.98, '✦0 Lv.50 must remain 1.98');
for (let rb = 0; rb <= 5; rb++) {
  const cap = getHeroMaxLevel(rb, 5);
  let prev = 0;
  for (let lv = 1; lv <= cap; lv++) {
    const cur = getLevelAndRebirthStatMultiplier(lv, rb);
    assert.ok(cur > prev, `Rebirth ${rb} stat multiplier must increase at Lv.${lv}`);
    prev = cur;
  }
}

console.log('ALL STAR + REBIRTH LEVEL CAP (100 -> 200) TESTS PASSED');
