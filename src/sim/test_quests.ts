import assert from 'node:assert/strict';
import { saveManager } from '../engine/save_manager';
import {
  questManager,
  DAILY_CHEST_MILESTONES,
  WEEKLY_CHEST_MILESTONES,
  DAILY_QUEST_DEFINITIONS,
  WEEKLY_QUEST_DEFINITIONS,
  getDailyResetKey,
  getWeeklyResetKey,
  getQuestRewardScale,
} from '../engine/quest_manager';
import { renderQuestViewHtml } from '../ui/quest_view';
import { isValidNavTab, NAV_TAB_LIST } from '../ui/header';

function runQuestTests(): void {
  // 1. NavTab registration check
  assert.ok(NAV_TAB_LIST.includes('quests'), 'quests must be registered in NAV_TAB_LIST');
  assert.equal(isValidNavTab('quests'), true);

  // 2. Reset key checks (04:00 local cutoff)
  const sun0359 = new Date(2026, 10, 22, 3, 59, 0); // Sun Nov 22 03:59 -> Sat Nov 21
  const sun0400 = new Date(2026, 10, 22, 4, 0, 0);  // Sun Nov 22 04:00 -> Sun Nov 22
  const mon0359 = new Date(2026, 10, 23, 3, 59, 0); // Mon Nov 23 03:59 -> still Sun Nov 22 (prev week!)
  const mon0400 = new Date(2026, 10, 23, 4, 0, 0);  // Mon Nov 23 04:00 -> new week Mon Nov 23!

  assert.equal(getDailyResetKey(sun0359), '2026-11-21');
  assert.equal(getDailyResetKey(sun0400), '2026-11-22');
  assert.equal(getDailyResetKey(mon0359), '2026-11-22');
  assert.equal(getDailyResetKey(mon0400), '2026-11-23');

  assert.equal(getWeeklyResetKey(sun0400), '2026-11-16');
  assert.equal(getWeeklyResetKey(mon0359), '2026-11-16', 'Monday 03:59 must stay in previous week');
  assert.equal(getWeeklyResetKey(mon0400), '2026-11-23', 'Monday 04:00 must start new week');

  // 3. Definitions & crystal cap check (30*7 + 120 = 330 crystals/week max)
  assert.equal(DAILY_QUEST_DEFINITIONS.length, 8);
  assert.equal(WEEKLY_QUEST_DEFINITIONS.length, 7);
  assert.equal(DAILY_CHEST_MILESTONES.length, 5);
  assert.equal(WEEKLY_CHEST_MILESTONES.length, 4);

  const sampleScale = { gold: 300, food: 200, highestClearedStageId: 'stage_1_3' };
  const dailyCrystalsTotal = DAILY_CHEST_MILESTONES.reduce(
    (s, m) => s + (m.getRewards(sampleScale).crystals || 0),
    0
  );
  const weeklyCrystalsTotal = WEEKLY_CHEST_MILESTONES.reduce(
    (s, m) => s + (m.getRewards(sampleScale).crystals || 0),
    0
  );
  assert.equal(dailyCrystalsTotal, 30, 'Daily chests must grant 30 crystals total');
  assert.equal(weeklyCrystalsTotal, 120, 'Weekly chests must grant 120 crystals total');
  assert.equal(dailyCrystalsTotal * 7 + weeklyCrystalsTotal, 330, 'Weekly crystal cap must be 330');

  // Weekly 200pt chest must award 120 crystals + 1 Gold Egg
  const weekly200 = WEEKLY_CHEST_MILESTONES.find(m => m.pointsRequired === 200)!;
  const w200Rewards = weekly200.getRewards(sampleScale);
  assert.equal(w200Rewards.crystals, 120);
  assert.equal(w200Rewards.goldEggs, 1);

  // 4. Fresh save locked before stage_1_3
  saveManager.reset();
  assert.equal(questManager.isUnlocked(), false, 'Quests must be locked before clearing stage_1_3');
  assert.equal(questManager.getNotificationSummary(mon0400).totalClaimable, 0);
  const lockedHtml = renderQuestViewHtml(mon0400);
  assert.ok(lockedHtml.includes('1-3'), 'Locked UI must mention stage 1-3');

  // 5. Clear stages up to stage_1_3 to unlock quests
  saveManager.recordStageClear('stage_1_1', 3, {});
  saveManager.recordStageClear('stage_1_2', 3, {});
  saveManager.recordStageClear('stage_1_3', 3, {});
  assert.equal(questManager.isUnlocked(), true, 'Quests must unlock after stage_1_3');

  // Scale check: Ch.1 floor 600/300, Ch.4 (stage_4_10 repeatGold=940, repeatFood=420) -> 1410/525
  const ch1Scale = getQuestRewardScale();
  assert.equal(ch1Scale.gold, 600);
  assert.equal(ch1Scale.food, 300);

  saveManager.recordStageClear('stage_4_10', 3, {});
  const ch4Scale = getQuestRewardScale();
  assert.equal(ch4Scale.gold, 1410);
  assert.equal(ch4Scale.food, 525);

  // Reset to clean unlocked state on Monday 04:00 (pin virtual clock so saveManager events share mon0400)
  let virtualNow = mon0400;
  questManager.setNowProvider(() => virtualNow);
  saveManager.reset();
  saveManager.recordStageClear('stage_1_3', 3, {});
  questManager.ensureReset(mon0400);

  // 6. Sandbox exclusion test: Sandbox signature cast must NOT progress daily_cast_signature
  questManager.recordSignatureCast(true, mon0400);
  questManager.recordSignatureCast(true, mon0400);
  const sigAfterSandbox = questManager
    .getQuestStatuses('daily', mon0400)
    .find(q => q.def.id === 'daily_cast_signature')!;
  assert.equal(sigAfterSandbox.progress, 0, 'Sandbox signature casts must not count');

  // Non-sandbox signature casts MUST count
  questManager.recordSignatureCast(false, mon0400);
  questManager.recordSignatureCast(false, mon0400);
  questManager.recordSignatureCast(false, mon0400);
  const sigAfterReal = questManager
    .getQuestStatuses('daily', mon0400)
    .find(q => q.def.id === 'daily_cast_signature')!;
  assert.equal(sigAfterReal.progress, 3);
  assert.equal(sigAfterReal.canClaim, true);

  // 7. Trigger gameplay actions & claim daily quests to reach 100 pts
  // daily_login (10) + daily_campaign_win (20) + daily_dungeon_run (20) + daily_cast_signature (20) + daily_hero_levelup (15) + daily_skill_action (15) = 100 pts
  saveManager.recordStageClear('stage_1_1', 3, {});
  saveManager.recordStageClear('stage_1_2', 3, {});
  // (stage_1_3 already counted 1 -> total 3 campaign wins)
  questManager.recordDungeonClear({ dungeonId: 'spirit_shrine', floorTier: 1, now: mon0400 });
  questManager.recordDungeonClear({ dungeonId: 'gold_treasury', floorTier: 3, isSweep: true, now: mon0400 });

  saveManager.addGold(5000);
  saveManager.addFood(5000);
  const firstHeroId = Object.keys(saveManager.getData().ownedHeroes)[0];
  assert.ok(firstHeroId, 'Starter save must have an owned hero');
  assert.equal(saveManager.levelUpHero(firstHeroId).success, true);
  assert.equal(saveManager.levelUpHero(firstHeroId).success, true);
  assert.equal(saveManager.setHeroSkills(firstHeroId, ['fire_s', 'water_s', 'wind_s', 'earth_s']).success, true);

  const preCrystals = saveManager.getData().inventory.crystals;
  const preNormalEggs = saveManager.getData().inventory.normalEggs;
  const dailyClaimAll = questManager.claimAll('daily', mon0400);
  assert.equal(dailyClaimAll.success, true);
  assert.equal(questManager.getPointsInfo('daily', mon0400).points, 100);
  assert.equal(saveManager.getData().inventory.crystals, preCrystals + 30);
  assert.equal(saveManager.getData().inventory.normalEggs, preNormalEggs + 1);
  assert.equal(questManager.getPointsInfo('weekly', mon0400).points, 20, 'Daily 100pt chest must add +20 weekly points');

  // 8. Daily reset next day at 04:00 resets daily but KEEPS weekly!
  const tue0400 = new Date(2026, 10, 24, 4, 0, 0);
  virtualNow = tue0400;
  questManager.ensureReset(tue0400);
  assert.equal(questManager.getPointsInfo('daily', tue0400).points, 0, 'Daily points must reset at 04:00');
  assert.equal(questManager.getPointsInfo('weekly', tue0400).points, 20, 'Weekly points must persist across days');

  // 9. Star-up hero instantly completes weekly_hero_growth (15/15)
  saveManager.addShards(firstHeroId, 100);
  assert.equal(saveManager.starUpHero(firstHeroId).success, true);
  const growthWeekly = questManager
    .getQuestStatuses('weekly', tue0400)
    .find(q => q.def.id === 'weekly_hero_growth')!;
  assert.equal(growthWeekly.progress, 15);
  assert.equal(growthWeekly.canClaim, true);

  // 10. Reaching 200 weekly points grants 120 Crystals + 1 Gold Egg
  saveManager.getData().questProgress!.weeklyPoints = 200;
  const beforeGoldEggs = saveManager.getData().inventory.goldEggs;
  const beforeWeeklyCrystals = saveManager.getData().inventory.crystals;
  const w200Res = questManager.claimChest('weekly', 200, tue0400);
  assert.equal(w200Res.success, true);
  assert.equal(saveManager.getData().inventory.crystals, beforeWeeklyCrystals + 120);
  assert.equal(saveManager.getData().inventory.goldEggs, beforeGoldEggs + 1);

  // 11. Next Monday 04:00 resets weekly completely
  const nextMon0400 = new Date(2026, 10, 30, 4, 0, 0);
  virtualNow = nextMon0400;
  questManager.ensureReset(nextMon0400);
  assert.equal(questManager.getPointsInfo('weekly', nextMon0400).points, 0, 'Weekly points must reset on Monday 04:00');

  questManager.resetNowProvider();

  // 12. UI HTML smoke test
  const html = renderQuestViewHtml(nextMon0400);
  assert.ok(html.includes('quest-header-bar'));
  assert.ok(html.includes('quest-chests-row'));
  assert.ok(html.includes('quest-row'));

  console.log('QUEST SYSTEM TESTS PASSED: 04:00 daily/weekly resets, 8 daily + 7 weekly quests, 330 crystals/wk cap, Gold Egg weekly 200pt chest, Sandbox exclusion, progress scaling & UI OK.');
}

runQuestTests();
