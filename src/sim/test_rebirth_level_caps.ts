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

import { saveManager, getHeroMaxLevel } from '../engine/save_manager';
import { researchManager } from '../engine/research_manager';
import { getLevelAndRebirthStatMultiplier } from '../engine/combat';

// 1. Exact +10 cap progression per rebirth tier (0..5 -> 50..100)
const expectedCaps = [50, 60, 70, 80, 90, 100];
expectedCaps.forEach((cap, rb) => {
  assert.equal(getHeroMaxLevel(rb), cap, `Rebirth ${rb} cap must be ${cap}`);
});
assert.equal(getHeroMaxLevel(6), 100, 'Rebirth > 5 must clamp to 100');
assert.equal(getHeroMaxLevel(-1), 50, 'Rebirth < 0 must clamp to 50');

// 2. levelUpHero enforces per-rebirth cap (e.g. ✦1 caps at Lv.60)
const save = saveManager.getData();
save.inventory.gold = 99_999_999;
save.inventory.food = 99_999_999;
const heroId = Object.keys(save.ownedHeroes)[0];
assert.ok(heroId, 'Expected starter hero');

const hero = save.ownedHeroes[heroId];
hero.rebirthCount = 1;
hero.level = 59;
hero.stars = 5;
assert.equal(saveManager.levelUpHero(heroId).success, true, '✦1 should level up 59 -> 60');
assert.equal(hero.level, 60);
assert.equal(saveManager.levelUpHero(heroId).success, false, '✦1 must cap at Lv.60');

// 3. Research rebirth preview requires current rebirth's max level (✦1 -> ✦2 needs Lv.60)
hero.level = 55;
const previewBlocked = researchManager.getPetResearchOddsPreview('rebirth', heroId);
assert.equal(previewBlocked.canStart, false, '✦1 at Lv.55 must not start rebirth to ✦2');
assert.ok(previewBlocked.blockedReason?.includes('Lv.60'), `Expected Lv.60 requirement, got: ${previewBlocked.blockedReason}`);

hero.level = 60;
const previewReady = researchManager.getPetResearchOddsPreview('rebirth', heroId);
assert.equal(previewReady.canStart, true, '✦1 at Lv.60 + ★5 must be ready for rebirth to ✦2');

// 4. Stat multiplier scales smoothly up to each tier's cap
for (let rb = 0; rb <= 5; rb++) {
  const cap = getHeroMaxLevel(rb);
  const m1 = getLevelAndRebirthStatMultiplier(1, rb);
  const mCap = getLevelAndRebirthStatMultiplier(cap, rb);
  assert.ok(mCap > m1, `Rebirth ${rb} stat multiplier at Lv.${cap} must exceed Lv.1`);
}

console.log('ALL REBIRTH +10 LEVEL CAP TESTS PASSED');
