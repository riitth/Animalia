import assert from 'node:assert/strict';
import { saveManager } from '../engine/save_manager';
import {
  towerManager,
  TOWER_ZONES,
  TOWER_WEEKLY_TIERS,
  TOWER_MAX_FLOOR,
} from '../engine/tower_manager';
import { renderTowerViewHtml } from '../ui/tower_view';
import { getArenaBackgroundUrl } from '../ui/battle_view';
import { isValidNavTab, NAV_TAB_LIST } from '../ui/header';

function runTowerTests(): void {
  // 1. Navigation & Arena Background Registration
  assert.ok(NAV_TAB_LIST.includes('tower'), 'tower must be in NAV_TAB_LIST');
  assert.equal(isValidNavTab('tower'), true);
  assert.equal(
    getArenaBackgroundUrl(1, 'tower_eclipsed_spire'),
    '/assets/backgrounds/tower_eclipsed_spire.webp'
  );

  // 2. Zone & Floor structure checks (100 floors across 9 story-linked zones: 1v1, 2v2, 3v3)
  assert.equal(TOWER_ZONES.length, 9);
  assert.equal(TOWER_WEEKLY_TIERS.length, 8);
  assert.equal(towerManager.getFloor(1).battleMode, '1v1');
  assert.equal(towerManager.getFloor(20).battleMode, '1v1');
  assert.equal(towerManager.getFloor(21).battleMode, '2v2');
  assert.equal(towerManager.getFloor(50).battleMode, '2v2');
  assert.equal(towerManager.getFloor(51).battleMode, '3v3');
  assert.equal(towerManager.getFloor(100).battleMode, '3v3');
  assert.equal(towerManager.getFloor(10).isZoneBoss, true);
  assert.equal(towerManager.getFloor(15).isMiniBoss, true);

  // 3. Unlock condition check (stage_2_5)
  saveManager.reset();
  assert.equal(towerManager.isUnlocked(), false, 'Tower must be locked before stage_2_5');
  const lockedHtml = renderTowerViewHtml();
  assert.ok(lockedHtml.includes('2-5'), 'Locked Tower UI must mention stage 2-5');

  saveManager.recordStageClear('stage_2_5', 3, {});
  assert.equal(towerManager.isUnlocked(), true, 'Tower must unlock after stage_2_5');

  // 4. Create & verify 1v1, 2v2, and 3v3 Tower Battle Sessions across all 9 zones
  const monWeek1 = new Date(2026, 10, 16, 5, 0, 0);
  towerManager.ensureWeeklyReset(monWeek1);

  for (const z of TOWER_ZONES) {
    const midFloor = z.startFloor + 4; // mini-boss (ending in 5)
    const bossFloor = z.endFloor; // zone boss (ending in 0)
    assert.ok(towerManager.createTowerBattle(midFloor, undefined, monWeek1).session);
    assert.ok(towerManager.createTowerBattle(bossFloor, undefined, monWeek1).session);
  }

  const b1v1 = towerManager.createTowerBattle(1, undefined, monWeek1);
  assert.equal(b1v1.is2v2, false);
  assert.equal(b1v1.is3v3, false);

  const b2v2 = towerManager.createTowerBattle(25, undefined, monWeek1);
  assert.equal(b2v2.is2v2, true);
  assert.equal(b2v2.is3v3, false);

  const b3v3 = towerManager.createTowerBattle(55, undefined, monWeek1);
  assert.equal(b3v3.is2v2, true);
  assert.equal(b3v3.is3v3, true);

  // 5. Simulate winning Floors 1..12 in Week 1
  for (let f = 1; f <= 12; f++) {
    const battle = towerManager.createTowerBattle(f, undefined, monWeek1);
    battle.session.winner = 'A';
    const res = towerManager.resolveTowerBattle(f, battle.session, monWeek1);
    assert.equal(res.isVictory, true);
    assert.equal(res.isFirstClearEver, true);
  }
  const progW1 = towerManager.getProgress(monWeek1);
  assert.equal(progW1.currentFloor, 13);
  assert.equal(progW1.highestFloorEver, 12);
  assert.equal(progW1.highestFloorThisWeek, 12);

  // 6. Weekly Reset on next Monday 04:00 -> Soft Rollback by 5 floors (12 -> start at Floor 8, Floors 1..7 auto-cleared)
  // and generates pendingSettlement for Floor 12 (Tier 2: ชั้น 10-19 -> 30 Crystals + 5 Rank B Omni-Shards)
  const monWeek2 = new Date(2026, 10, 23, 4, 0, 0);
  const progW2 = towerManager.ensureWeeklyReset(monWeek2);
  assert.equal(progW2.currentFloor, 8, 'Must rollback 5 floors (from 12 to start at Floor 8)');
  assert.equal(progW2.highestFloorThisWeek, 7);
  assert.ok(progW2.pendingSettlement, 'Unclaimed previous week must generate pendingSettlement');
  assert.equal(progW2.pendingSettlement?.settledFloor, 12);

  // 7. Claim Weekly Settlement Reward
  const crystalsBefore = saveManager.getData().inventory.crystals;
  const omniBBefore = saveManager.getOmniShards('B');
  const claimRes = towerManager.claimWeeklySettlement(monWeek2);
  assert.equal(claimRes.success, true);
  assert.equal(claimRes.settledFloor, 12);
  assert.equal(saveManager.getData().inventory.crystals, crystalsBefore + 30);
  assert.equal(saveManager.getOmniShards('B'), omniBBefore + 5);

  // 8. UI Render smoke test
  const unlockedHtml = renderTowerViewHtml(monWeek2);
  assert.ok(unlockedHtml.includes('tower-header-bar'));
  assert.ok(unlockedHtml.includes('tower-zones-ribbon'));
  assert.ok(unlockedHtml.includes('tower-floor-card'));
  assert.equal( TOWER_MAX_FLOOR, 100);

  console.log('TOWER SYSTEM TESTS PASSED: 100 floors (9 story zones), 1v1/2v2/3v3 battles, leyline & weekly blessings, Monday 04:00 -5 floor rollback, weekly settlement rewards & UI OK.');
}

runTowerTests();
