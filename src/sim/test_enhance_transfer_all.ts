import assert from 'node:assert/strict';
import {
  getAccessoryTotalStats,
  getEnhanceTransferPreview,
  transferAccessoryEnhance,
  type AccessoryItem,
} from '../engine/equipment_manager';
import type { PlayerSaveData } from '../engine/save_manager';

function makeItem(overrides: Partial<AccessoryItem> & { instanceId: string; slotType: AccessoryItem['slotType'] }): AccessoryItem {
  return {
    defId: `def_${overrides.slotType}`,
    name: `Test ${overrides.slotType}`,
    description: 'Test accessory',
    rarity: 'S',
    setId: 'set_test',
    icon: '💍',
    enhanceLevel: 0,
    baseStats: { atk: 20, maxHp: 100 },
    enchants: [],
    createdAt: Date.now(),
    ...overrides,
  };
}

const srcRing = makeItem({
  instanceId: 'ring_src',
  name: 'แหวนต้นทาง',
  slotType: 'ring',
  rarity: 'S',
  enhanceLevel: 9,
  enchants: [
    { id: 'ench_atk', name: 'มนตราพลังโจมตี', description: 'ATK +35', statKey: 'atk', value: 35 },
    { id: 'ench_spd', name: 'มนตราวายุ', description: 'SPD +12', statKey: 'spd', value: 12 },
  ],
});

const tgtRing = makeItem({
  instanceId: 'ring_tgt',
  name: 'แหวนปลายทาง',
  slotType: 'ring',
  rarity: 'SS',
  enhanceLevel: 0,
  baseStats: { atk: 40, maxHp: 200 },
  enchants: [{ id: 'ench_def', name: 'มนตราปราการ', description: 'DEF +10', statKey: 'def', value: 10 }],
});

const diffSlotNecklace = makeItem({
  instanceId: 'neck_tgt',
  name: 'สร้อยคอต่างชนิด',
  slotType: 'necklace',
  rarity: 'SS',
  enhanceLevel: 0,
});

// 1. Different slot type must remain locked
const crossSlotPreview = getEnhanceTransferPreview(srcRing, diffSlotNecklace);
assert.equal(crossSlotPreview.canTransfer, false, 'Different slot types must be blocked');

// 2. Preview accurately reflects BOTH enhanceLevel AND transferred enchants
const preview = getEnhanceTransferPreview(srcRing, tgtRing);
assert.equal(preview.canTransfer, true);
assert.equal(preview.targetLevelAfter, 9);
assert.equal(preview.transferredEnchantsCount, 2);
assert.equal(preview.replacedTargetEnchantsCount, 1);

const save = {
  inventory: {
    gold: 500_000,
    enhanceTransferStones: 20,
    accessories: {
      [srcRing.instanceId]: srcRing,
      [tgtRing.instanceId]: tgtRing,
      [diffSlotNecklace.instanceId]: diffSlotNecklace,
    },
  },
} as unknown as PlayerSaveData;

// 3. Execute transfer: both enhanceLevel and enchants move 100%
const res = transferAccessoryEnhance(srcRing.instanceId, tgtRing.instanceId, save);
assert.equal(res.success, true);
assert.equal(res.transferredLevel, 9);
assert.equal(res.transferredEnchants, 2);
assert.equal(res.replacedTargetEnchants, 1);
assert.equal(tgtRing.enhanceLevel, 9);
assert.equal(tgtRing.enchants?.length, 2);
assert.equal(tgtRing.enchants?.[0].statKey, 'atk');
assert.equal(tgtRing.enchants?.[0].value, 35);
assert.equal(tgtRing.enchants?.[1].statKey, 'spd');
assert.equal(tgtRing.enchants?.[1].value, 12);
assert.equal(srcRing.enhanceLevel, 0);
assert.equal(srcRing.enchants?.length, 0);

// Actual stats after transfer must match preview targetStatsAfter (including transferred enchants!)
const finalStats = getAccessoryTotalStats(tgtRing);
assert.deepEqual(finalStats, preview.targetStatsAfter);
assert.equal(finalStats.spd, 12, 'Transferred SPD enchant must apply to target stats');
assert.equal(finalStats.def ?? 0, 0, 'Replaced target DEF enchant must no longer be on target');

// 4. Same level (+9 -> +9) allowed if source has enchants, blocked if no enchants
const anotherRing9 = makeItem({
  instanceId: 'ring_same_lv',
  name: 'แหวนระดับเท่ากัน',
  slotType: 'ring',
  rarity: 'SS',
  enhanceLevel: 9,
  enchants: [],
});
assert.equal(getEnhanceTransferPreview(tgtRing, anotherRing9).canTransfer, true, 'Same level with enchants should be transferable');
assert.equal(getEnhanceTransferPreview(anotherRing9, tgtRing).canTransfer, false, 'Same level without enchants must be blocked');

console.log('ALL ENHANCE + ENCHANT TRANSFER TESTS PASSED');
