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
  enhanceAccessory,
  getEnhanceCostAndRate,
  type AccessoryItem,
} from '../engine/equipment_manager';
import {
  renderEnhanceTabHtml,
  renderEnhanceFxOverlayModalHtml,
  type WorkshopModalState,
} from '../ui/workshop_modal';

const save = saveManager.getData();
save.inventory.gold = 999_999;
save.inventory.enhanceStones = 999;

const maxItem: AccessoryItem = {
  instanceId: 'test_acc_max_12',
  templateId: 'acc_ember_crest',
  name: 'Ember Crest +12',
  slot: 'necklace',
  rarity: 'epic',
  enhanceLevel: 12,
  mainStat: { stat: 'atk', value: 120 },
  subStats: [],
  locked: false,
} as unknown as AccessoryItem;

(save.inventory.accessories as Record<string, AccessoryItem>)[maxItem.instanceId] = maxItem;

// 1. getEnhanceCostAndRate returns isMaxLevel === true at +12
const costInfo = getEnhanceCostAndRate(maxItem);
assert.equal(costInfo.isMaxLevel, true, 'Expected isMaxLevel === true at +12');

// 2. enhanceAccessory rejects +12 without consuming Gold or Enhance Stones
const goldBefore = save.inventory.gold;
const stonesBefore = save.inventory.enhanceStones;
const enhanceRes = enhanceAccessory(maxItem.instanceId, save);
assert.equal(enhanceRes.success, false, 'Expected enhanceAccessory to fail at +12');
assert.equal(save.inventory.gold, goldBefore, 'Gold must not be consumed at +12');
assert.equal(save.inventory.enhanceStones, stonesBefore, 'Enhance stones must not be consumed at +12');
assert.equal(maxItem.enhanceLevel, 12, 'enhanceLevel must remain 12');

// 3. renderEnhanceTabHtml renders locked disabled button & .is-locked-max
const tabHtml = renderEnhanceTabHtml(maxItem, save.inventory);
assert.ok(tabHtml.includes('id="btn-do-enhance"'), 'Expected #btn-do-enhance in enhance tab HTML');
assert.ok(tabHtml.includes('disabled'), 'Expected disabled attribute on #btn-do-enhance');
assert.ok(tabHtml.includes('is-locked-max'), 'Expected .is-locked-max class at +12');
assert.ok(tabHtml.includes('🔒 ล็อกการตีบวก (+12 MAX)'), 'Expected locked label on button');

// 4. renderEnhanceFxOverlayModalHtml with +11 -> +12 result renders locked bar and hides #btn-continue-enhance
const fxState = {
  isEnhancing: false,
  currentInstanceId: maxItem.instanceId,
  lastEnhanceResult: {
    result: {
      success: true,
      previousLevel: 11,
      newLevel: 12,
      dropped: false,
      safetyProtected: false,
      pityBonusRate: 0,
      goldSpent: 0,
      stonesSpent: 0,
    },
    statsBefore: {},
    statsAfter: {},
    statsDiff: {},
    unlockedEnchantSlot: false,
  },
} as unknown as WorkshopModalState;

const fxHtml = renderEnhanceFxOverlayModalHtml(fxState);
assert.ok(fxHtml.includes('enhance-fx-max-locked-bar'), 'Expected .enhance-fx-max-locked-bar on +12 result overlay');
assert.ok(!fxHtml.includes('id="btn-continue-enhance"'), 'Expected no #btn-continue-enhance button when +12 is reached');

console.log('ALL +12 ENHANCE LOCK CHECKS PASSED');
