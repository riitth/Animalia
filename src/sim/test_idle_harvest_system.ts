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

import { saveManager } from '../engine/save_manager';
import {
  idleManager,
  getIdleBaseCapHours,
  getIdleRatesPerHour,
  computeEffectiveIdleHours,
  IDLE_MAX_CAP_HOURS,
  IDLE_DAILY_INSTANT_LIMIT,
  IDLE_UNLOCK_STAGE_ID,
} from '../engine/idle_manager';
import { renderIdleModalBodyHtml } from '../ui/idle_modal';
import { shopManager } from '../engine/shop_manager';

const HOUR_MS = 3_600_000;
const BASE_TIME = Date.UTC(2026, 11, 4, 8, 0, 0);

// 1. Check Adventurer Level scaling curve & base cap tiers
assert.equal(getIdleBaseCapHours(1), 12);
assert.equal(getIdleBaseCapHours(19), 12);
assert.equal(getIdleBaseCapHours(20), 18);
assert.equal(getIdleBaseCapHours(39), 18);
assert.equal(getIdleBaseCapHours(40), 24);
assert.equal(getIdleBaseCapHours(60), 24);

const r1 = getIdleRatesPerHour(1);
const r30 = getIdleRatesPerHour(30);
const r60 = getIdleRatesPerHour(60);
assert.ok(r1.goldPerHour < r30.goldPerHour && r30.goldPerHour < r60.goldPerHour, 'Gold rate must scale monotonically');
assert.ok(r1.foodPerHour < r30.foodPerHour && r30.foodPerHour < r60.foodPerHour, 'Food rate must scale monotonically');

// Soft diminishing returns after 24h (70% for hours 24..48)
assert.equal(computeEffectiveIdleHours(12), 12);
assert.equal(computeEffectiveIdleHours(24), 24);
assert.equal(Math.round(computeEffectiveIdleHours(48) * 100) / 100, 40.8);

// 2. Unlock check & offline accumulation + claim
const save = saveManager.getData();
save.clearedStages = {};
save.playerLevel = 1;
save.playerExp = 0;
assert.equal(idleManager.isUnlocked(save), false, 'Should be locked at Lv.1 before stage_1_3');

save.clearedStages[IDLE_UNLOCK_STAGE_ID] = {
  stageId: IDLE_UNLOCK_STAGE_ID,
  stars: 3,
  clearedAt: BASE_TIME,
  firstClearClaimed: true,
};
assert.equal(idleManager.isUnlocked(save), true, 'Should unlock after clearing stage_1_3');

// Reset idleProgress cleanly at BASE_TIME
save.idleProgress = undefined;
idleManager.ensureProgress(BASE_TIME);

// Clock rollback protection (now < startedAt)
const rollbackSnap = idleManager.getSnapshot(BASE_TIME - 5 * HOUR_MS);
assert.equal(rollbackSnap.elapsedMs, 0);
assert.equal(rollbackSnap.pendingGold, 0);
assert.equal(rollbackSnap.canClaim, false);

// After 20 hours at Lv.1 (base cap = 12h) -> capped at 12h
const snap20h = idleManager.getSnapshot(BASE_TIME + 20 * HOUR_MS);
assert.equal(snap20h.effectiveCapHours, 12);
assert.equal(snap20h.isFull, true);
assert.equal(snap20h.pendingGold, Math.floor(12 * r1.goldPerHour));
assert.equal(snap20h.pendingFood, Math.floor(12 * r1.foodPerHour));

// 3. Hourglass extends cap by +12h (up to 48h max)
save.inventory.idleHourglasses = 4;
const hg1 = idleManager.useHourglass(BASE_TIME + 20 * HOUR_MS);
assert.equal(hg1.ok, true);
const snapAfterHg = idleManager.getSnapshot(BASE_TIME + 20 * HOUR_MS);
assert.equal(snapAfterHg.effectiveCapHours, 24);
assert.equal(snapAfterHg.isFull, false);
assert.equal(snapAfterHg.pendingGold, Math.floor(20 * r1.goldPerHour));

// Extend to 48h cap and verify cannot exceed 48h
assert.equal(idleManager.useHourglass(BASE_TIME + 20 * HOUR_MS).ok, true); // 36h
assert.equal(idleManager.useHourglass(BASE_TIME + 20 * HOUR_MS).ok, true); // 48h
assert.equal(idleManager.getSnapshot(BASE_TIME + 20 * HOUR_MS).effectiveCapHours, IDLE_MAX_CAP_HOURS);
assert.equal(idleManager.useHourglass(BASE_TIME + 20 * HOUR_MS).ok, false, 'Must not exceed 48h cap');

// 4. Lantern boosts gold & food by +30%
save.inventory.idleLanterns = 1;
const lanternRes = idleManager.useLantern(BASE_TIME + 20 * HOUR_MS);
assert.equal(lanternRes.ok, true);
const boostedSnap = idleManager.getSnapshot(BASE_TIME + 20 * HOUR_MS);
assert.equal(boostedSnap.rates.boostPct, 30);
assert.ok(boostedSnap.pendingGold > snapAfterHg.pendingGold, 'Lantern must increase pending gold');

// Claim rewards and verify gold & food added and timer reset
const goldBefore = save.inventory.gold;
const foodBefore = save.inventory.food;
const claimRes = idleManager.claim(BASE_TIME + 20 * HOUR_MS);
assert.equal(claimRes.ok, true);
assert.equal(save.inventory.gold, goldBefore + boostedSnap.pendingGold);
assert.equal(save.inventory.food, foodBefore + boostedSnap.pendingFood);
assert.equal(idleManager.getSnapshot(BASE_TIME + 20 * HOUR_MS).pendingGold, 0);

// 5. Instant ticket limited to 3/day
save.inventory.idleInstantTickets = 5;
for (let i = 0; i < IDLE_DAILY_INSTANT_LIMIT; i++) {
  const res = idleManager.useInstantTicket(BASE_TIME + 20 * HOUR_MS);
  assert.equal(res.ok, true, `Instant ticket #${i + 1} should succeed`);
}
const fourthRes = idleManager.useInstantTicket(BASE_TIME + 20 * HOUR_MS);
assert.equal(fourthRes.ok, false, '4th instant ticket on same day must be rejected');

// 6. Shop has all 3 Idle booster items
const supplyItems = shopManager.getCatalogForTab('supply');
assert.ok(supplyItems.some(i => i.id === 'supply_idle_hourglass'), 'Shop should include supply_idle_hourglass');
assert.ok(supplyItems.some(i => i.id === 'supply_idle_lantern'), 'Shop should include supply_idle_lantern');
assert.ok(supplyItems.some(i => i.id === 'supply_idle_instant_ticket'), 'Shop should include supply_idle_instant_ticket');

// 7. Modal HTML renders cleanly
const modalHtml = renderIdleModalBodyHtml(idleManager.getSnapshot(BASE_TIME + 22 * HOUR_MS));
assert.ok(modalHtml.includes('id="btn-idle-claim"'));
assert.ok(modalHtml.includes('id="btn-idle-use-hourglass"'));
assert.ok(modalHtml.includes('id="btn-idle-use-lantern"'));
assert.ok(modalHtml.includes('id="btn-idle-use-instant"'));

console.log('ALL IDLE HARVEST SYSTEM TESTS PASSED');
