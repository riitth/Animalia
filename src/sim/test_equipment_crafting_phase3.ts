/**
 * Test Suite: Crafting Workshop UI / แท็บคราฟท์ใน Workshop Modal (Phase 3)
 * 
 * ขอบเขตการทดสอบ:
 * 1. ตรวจสอบการเรนเดอร์ Workshop Modal ในโหมดหลอมสร้าง (Forge Mode / currentInstanceId = null)
 * 2. ตรวจสอบการนำทางแท็บเวิร์กช็อป MMORPG ทั้ง 4 แท็บ (Craft, Enhance, Enchant, Salvage)
 * 3. ตรวจสอบระบบเลือกเครื่องประดับ (Accessory Selector Panel) เมื่อเข้าแท็บอื่นโดยไม่มีไอเทม
 * 4. ตรวจสอบระบบกรองสูตรคราฟท์ (Filter Bar: Slot & Rarity Filters)
 * 5. ตรวจสอบโต๊ะหลอมสร้าง (Craft Workbench):
 *    - ป้าย Fair Play Guarantee (+0 ออฟว่าง ปลดล็อกทุกๆ +3)
 *    - สิทธิประโยชน์โอกาสคืนใบคราฟท์ 20%
 *    - แสดงตัวอย่างไอเทมที่เป็นไปได้ (Possible Outcomes Preview)
 *    - เช็กลิสต์วัตถุดิบและทรัพยากร (Material Checklist Chips: Blueprint, Shards, Gold, Storage)
 * 6. ตรวจสอบระบบเสริมโชคด้วยเพชร (Gem Luck Upgrade Toggle):
 *    - แสดงค่าใช้จ่ายเพชร (30 / 60 / 120 Gems)
 *    - แสดงตัวอย่างผลลัพธ์ที่เลื่อนขั้น (B -> A, A -> S, S Max Tier Note)
 *    - ป้องกันการคราฟท์เมื่อเพชรไม่พอ
 * 7. ตรวจสอบกล่องเฉลิมฉลองผลลัพธ์การคราฟท์ (Celebration Result Card):
 *    - แสดงการ์ดไอเทมที่ได้รับ
 *    - แสดงแบนเนอร์เลื่อนขั้นมณีเมื่อใช้เพชร
 *    - แสดงแบนเนอร์คืนใบคราฟท์เมื่อดรอปคืน 20%
 *    - ตรวจสอบปุ่มทางลัด "🔨 ไปตีบวกชิ้นนี้ทันที"
 * 8. ตรวจสอบจุดเชื่อมต่อ (Entrypoints) จาก Storage Vault และ Heroes View Toolbar
 */

import {
  renderWorkshopModalHtml,
  renderCraftTabHtml,
  renderAccessorySelectorHtml,
  renderEnhanceTabHtml,
  renderEnchantTabHtml,
  renderSalvageTabHtml,
  renderWorkshopPageHtml,
  setWorkshopActionModalOpen,
  openWorkshopModal,
  registerWorkshopRouteHandler,
  type WorkshopModalState,
  type CraftSlotFilter,
  type CraftRarityFilter,
} from '../ui/workshop_modal';
import {
  craftingManager,
  CRAFTING_RECIPES,
  ACCESSORY_BLUEPRINTS,
  ACCESSORY_SHARDS,
} from '../engine/crafting_manager';
import {
  equipmentManager,
  createAccessoryInstance,
  type AccessoryItem,
} from '../engine/equipment_manager';
import { saveManager, type PlayerSaveData } from '../engine/save_manager';
import { renderInventoryViewHtml, setInventoryCategory, setSelectedInventoryMaterial } from '../ui/inventory_view';
import { renderHeroesViewHtml, setPetViewMode, setPetDetailTab } from '../ui/heroes_view';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`  ✓ ${message}`);
}

console.log('='.repeat(75));
console.log('  ทดสอบส่วนต่อประสานผู้ใช้การคราฟท์ Phase 3: Crafting Workshop UI');
console.log('='.repeat(75));

// สร้าง Mock Save Data สำหรับการทดสอบ
const mockSave: PlayerSaveData = JSON.parse(JSON.stringify(saveManager.getData()));
mockSave.inventory.accessories = {};
mockSave.inventory.maxAccessorySlots = 60;
mockSave.inventory.gold = 50000;
mockSave.inventory.crystals = 500;
mockSave.inventory.enhanceStones = 100;
mockSave.inventory.arcaneDust = 50;
mockSave.inventory.blueprints = {
  bp_bracelet_b: 2,
  bp_necklace_b: 1,
  bp_ring_b: 1,
  bp_bracelet_a: 1,
  bp_necklace_a: 1,
  bp_ring_a: 1,
  bp_bracelet_s: 1,
  bp_necklace_s: 1,
  bp_ring_s: 1,
};
mockSave.inventory.accessoryShards = {
  shard_accessory_b: 20,
  shard_accessory_a: 20,
  shard_accessory_s: 20,
};

// ============================================================================
// 1. ตรวจสอบการเรนเดอร์ Workshop Modal ในโหมดหลอมสร้าง (Forge Mode)
// ============================================================================
console.log('\n【 1. ตรวจสอบการเรนเดอร์ Workshop Modal ในโหมดหลอมสร้าง (Forge Mode) 】');

const initialCraftState: WorkshopModalState = {
  currentInstanceId: null,
  activeTab: 'craft',
  selectedRecipeId: 'recipe_bracelet_b',
  slotFilter: 'all',
  rarityFilter: 'all',
  useGemUpgrade: false,
  lastCraftResult: null,
  lockedAffixIds: new Set<string>(),
};

const forgeModalHtml = renderWorkshopModalHtml(initialCraftState, mockSave);

assert(forgeModalHtml.includes('workshop-modal forge-mode'), 'หน้าต่างเวิร์กช็อปแสดงคลาส forge-mode เมื่อเปิดโดยไม่มีไอเทม');
assert(forgeModalHtml.includes('forge-mode-bar'), 'มีแถบ Forge Mode Bar ด้านบน');
assert(forgeModalHtml.includes('แท่นหลอมสร้างเครื่องประดับโบราณ (Ancient Relic Forge)'), 'แสดงหัวข้อแท่นหลอมสร้าง');
assert(forgeModalHtml.includes('ws-tab-btn active" data-tab="craft"'), 'แท็บเริ่มต้นคือ แท็บหลอมสร้าง (Craft Tab)');
assert(forgeModalHtml.includes('คลังเครื่องประดับ: <strong>0/60</strong>'), 'แสดงความจุคลังเครื่องประดับถูกต้องในส่วน Footer');

// ============================================================================
// 2. ตรวจสอบระบบการนำทางแท็บ MMORPG ทั้ง 4 แท็บ (Tabs Navigation)
// ============================================================================
console.log('\n【 2. ตรวจสอบระบบการนำทางแท็บ MMORPG ทั้ง 4 แท็บ 】');

assert(forgeModalHtml.includes('data-tab="craft"'), 'มีแท็บ 📜 หลอมสร้าง (Craft)');
assert(forgeModalHtml.includes('data-tab="enhance"'), 'มีแท็บ 🔨 เสริมพลัง (+1..+12)');
assert(forgeModalHtml.includes('data-tab="enchant"'), 'มีแท็บ ✨ สลักมนตรา (Enchant)');
assert(forgeModalHtml.includes('data-tab="salvage"'), 'มีแท็บ ♻️ ย่อยสลาย (Salvage)');

// 2.1 เมื่อเปิดแท็บอื่นในสถานะไม่มีไอเทมและคลังว่างเปล่า -> แสดงกล่องแนะนำไปคราฟท์
const enhanceEmptyHtml = renderWorkshopModalHtml({ ...initialCraftState, activeTab: 'enhance' }, mockSave);
assert(enhanceEmptyHtml.includes('ws-no-items-box'), 'แท็บ enhance แสดงกล่องแนะนำเมื่อคลังยังไม่มีเครื่องประดับ');
assert(enhanceEmptyHtml.includes('ยังไม่มีเครื่องประดับในคลังเก็บของ'), 'มีข้อความแจ้งยังไม่มีเครื่องประดับในคลัง');
assert(enhanceEmptyHtml.includes('id="btn-goto-craft-empty"'), 'มีปุ่มพาผู้เล่นไปแท็บหลอมสร้าง (btn-goto-craft-empty)');

// 2.2 เมื่อมีเครื่องประดับในคลัง แต่เปิดแท็บอื่นโดยยังไม่ได้เลือกชิ้น -> แสดง Selector Grid
const saveWithItem: PlayerSaveData = JSON.parse(JSON.stringify(mockSave));
const sampleItem = createAccessoryInstance('acc_bracelet_leather', 1);
sampleItem.instanceId = 'acc_test_select';
saveWithItem.inventory.accessories['acc_test_select'] = sampleItem;

const enhanceSelectorHtml = renderWorkshopModalHtml({ ...initialCraftState, activeTab: 'enhance' }, saveWithItem);
assert(enhanceSelectorHtml.includes('ws-item-selector-panel'), 'แท็บ enhance แสดงกล่องเลือกไอเทมเมื่อมีเครื่องประดับในคลัง');
assert(enhanceSelectorHtml.includes('เสริมพลัง (+1..+12)'), 'มีหัวข้อยืนยันการเลือกไอเทมเพื่อเสริมพลัง');
assert(enhanceSelectorHtml.includes('btn-select-workshop-item'), 'มีปุ่มเลือกเครื่องประดับแต่ละชิ้น');

const enchantSelectorHtml = renderWorkshopModalHtml({ ...initialCraftState, activeTab: 'enchant' }, saveWithItem);
assert(enchantSelectorHtml.includes('สลักมนตรา (Enchant)'), 'แท็บ enchant แสดงหัวข้อเลือกเครื่องประดับเพื่อสลักมนตรา');

const salvageSelectorHtml = renderWorkshopModalHtml({ ...initialCraftState, activeTab: 'salvage' }, saveWithItem);
assert(salvageSelectorHtml.includes('ย่อยสลาย (Salvage)'), 'แท็บ salvage แสดงหัวข้อเลือกเครื่องประดับเพื่อย่อยสลาย');

// ============================================================================
// 3. ตรวจสอบระบบกรองสูตรคราฟท์ (Slot & Rarity Filters)
// ============================================================================
console.log('\n【 3. ตรวจสอบระบบกรองสูตรคราฟท์ (Slot & Rarity Filters) 】');

// 3.1 ฟิลเตอร์ Slot: bracelet
const braceletFilterHtml = renderCraftTabHtml({ ...initialCraftState, slotFilter: 'bracelet' }, mockSave);
assert(braceletFilterHtml.includes('data-recipe-id="recipe_bracelet_b"'), 'พบสูตรกำไลระดับ B');
assert(braceletFilterHtml.includes('data-recipe-id="recipe_bracelet_a"'), 'พบสูตรกำไลระดับ A');
assert(braceletFilterHtml.includes('data-recipe-id="recipe_bracelet_s"'), 'พบสูตรกำไลระดับ S');
assert(!braceletFilterHtml.includes('data-recipe-id="recipe_necklace_b"'), 'ไม่แสดงสูตรสร้อยคอเมื่อเลือกฟิลเตอร์กำไล');
assert(!braceletFilterHtml.includes('data-recipe-id="recipe_ring_b"'), 'ไม่แสดงสูตรแหวนเมื่อเลือกฟิลเตอร์กำไล');

// 3.2 ฟิลเตอร์ Rarity: S
const sFilterHtml = renderCraftTabHtml({ ...initialCraftState, rarityFilter: 'S' }, mockSave);
assert(sFilterHtml.includes('data-recipe-id="recipe_bracelet_s"'), 'พบสูตรกำไลระดับ S');
assert(sFilterHtml.includes('data-recipe-id="recipe_necklace_s"'), 'พบสูตรสร้อยระดับ S');
assert(sFilterHtml.includes('data-recipe-id="recipe_ring_s"'), 'พบสูตรแหวนระดับ S');
assert(!sFilterHtml.includes('data-recipe-id="recipe_bracelet_b"'), 'ไม่แสดงสูตรระดับ B เมื่อเลือกฟิลเตอร์เกรด S');
assert(!sFilterHtml.includes('data-recipe-id="recipe_bracelet_a"'), 'ไม่แสดงสูตรระดับ A เมื่อเลือกฟิลเตอร์เกรด S');

// 3.3 ฟิลเตอร์รวม: ring + A
const ringAFilterHtml = renderCraftTabHtml({ ...initialCraftState, slotFilter: 'ring', rarityFilter: 'A' }, mockSave);
assert(ringAFilterHtml.includes('data-recipe-id="recipe_ring_a"'), 'พบสูตรแหวนระดับ A');
assert(!ringAFilterHtml.includes('data-recipe-id="recipe_ring_b"'), 'ไม่แสดงสูตรแหวนระดับ B');
assert(!ringAFilterHtml.includes('data-recipe-id="recipe_ring_s"'), 'ไม่แสดงสูตรแหวนระดับ S');
assert(!ringAFilterHtml.includes('data-recipe-id="recipe_necklace_a"'), 'ไม่แสดงสูตรสร้อยระดับ A');

// ============================================================================
// 4. ตรวจสอบโต๊ะหลอมสร้าง (Craft Workbench Details)
// ============================================================================
console.log('\n【 4. ตรวจสอบโต๊ะหลอมสร้าง (Craft Workbench Details) 】');

const workbenchHtml = renderCraftTabHtml(initialCraftState, mockSave);

// 4.1 Fair Play Guarantee Badges
assert(workbenchHtml.includes('craft-badge fair-play'), 'แสดงป้ายเกณฑ์ความแฟร์เพลย์');
assert(workbenchHtml.includes('เริ่มต้นที่ +0 ออฟว่าง (Enchant ทุกๆ +3)'), 'อธิบายเงื่อนไขเริ่มต้นที่ +0 และ 0 แถว');

// 4.2 Blueprint Refund Benefit
assert(workbenchHtml.includes('craft-badge refund-chance'), 'แสดงป้ายสิทธิประโยชน์กู้คืนใบคราฟท์');
assert(workbenchHtml.includes('โอกาสคืนใบคราฟท์ 20%'), 'แสดงข้อความโอกาสคืนใบคราฟท์ 20%');

// 4.3 Possible Outcomes Grid
assert(workbenchHtml.includes('ผลลัพธ์ที่เป็นไปได้ (Possible Outcomes):'), 'แสดงหัวข้อผลลัพธ์ที่เป็นไปได้');
assert(workbenchHtml.includes('กำไลพยัคฆ์คำราม') || workbenchHtml.includes('กำไล'), 'แสดงรายชื่อไอเทมผลลัพธ์ที่เป็นไปได้');

// 4.4 Material Checklist Chips
assert(workbenchHtml.includes('craft-mat-chip afford'), 'ชิปวัตถุดิบแสดงสถานะพร้อม (afford)');
assert(workbenchHtml.includes('mat-chip-sources') && workbenchHtml.includes('📍 แหล่งที่มา:'), 'ชิปวัตถุดิบในหน้าคราฟท์แสดงแหล่งที่มาของไอเท็มแต่ละชิ้น');

// 4.5 ปุ่มยืนยันการคราฟท์
assert(workbenchHtml.includes('btn-craft-submit ready'), 'ปุ่มคราฟท์อยู่ในสถานะพร้อมทำงาน (ready)');
assert(!workbenchHtml.includes('btn-craft-submit disabled'), 'ปุ่มคราฟท์ไม่ถูกปิดการใช้งานเมื่อของครบ');

// ============================================================================
// 5. ตรวจสอบการบล็อกปุ่มคราฟท์เมื่อทรัพยากรไม่เพียงพอ
// ============================================================================
console.log('\n【 5. ตรวจสอบการป้องกันการคราฟท์เมื่อทรัพยากรไม่พอ 】');

const poorSave: PlayerSaveData = JSON.parse(JSON.stringify(mockSave));
poorSave.inventory.blueprints = {}; // ไม่มีใบคราฟท์
poorSave.inventory.gold = 0; // ไม่มีทอง

const poorWorkbenchHtml = renderCraftTabHtml(initialCraftState, poorSave);
assert(poorWorkbenchHtml.includes('craft-mat-chip lacking'), 'ชิปวัตถุดิบแสดงสถานะขาดแคลน (lacking)');
assert(poorWorkbenchHtml.includes('btn-craft-submit disabled'), 'ปุ่มคราฟท์อยู่ในสถานะ disabled เมื่อของไม่พอ');
assert(poorWorkbenchHtml.includes('ใบคราฟท์ไม่เพียงพอ'), 'ปุ่มคราฟท์แจ้งเตือนใบคราฟท์ไม่เพียงพอ');

// 5.1 ตรวจสอบกรณีคลังเต็ม
const fullStorageSave: PlayerSaveData = JSON.parse(JSON.stringify(mockSave));
for (let i = 0; i < 60; i++) {
  const dummy = createAccessoryInstance('acc_bracelet_leather', 0);
  dummy.instanceId = `acc_dummy_${i}`;
  fullStorageSave.inventory.accessories[dummy.instanceId] = dummy;
}
const fullStorageHtml = renderCraftTabHtml(initialCraftState, fullStorageSave);
assert(fullStorageHtml.includes('คลังเก็บเครื่องประดับเต็ม'), 'แจ้งเตือนคลังเก็บเครื่องประดับเต็ม');

// ============================================================================
// 6. ตรวจสอบระบบใช้เพชรเสริมโชค (Gem Luck Upgrade Toggle)
// ============================================================================
console.log('\n【 6. ตรวจสอบระบบใช้เพชรเสริมโชค (Gem Luck Upgrade) 】');

// 6.1 สูตร B -> ใช้เพชร 30 เม็ด เลื่อนขั้นเป็น A
const gemBHtml = renderCraftTabHtml({ ...initialCraftState, useGemUpgrade: true }, mockSave);
assert(gemBHtml.includes('เสริมโชคด้วย 30 คริสตัล'), 'สูตรระดับ B ใช้เพชรเสริมโชค 30 เม็ด');
assert(gemBHtml.includes('เลื่อนขั้นเป็น Rank A'), 'แจ้งเตือนการเลื่อนขั้นเป็นระดับ Rank A');
assert(gemBHtml.includes('หากติดโชคพิเศษ จะได้รับไอเทมระดับสูงขึ้นทันที'), 'แสดงตัวอย่างผลลัพธ์ของ Rank A');

// 6.2 สูตร A -> ใช้เพชร 60 เม็ด เลื่อนขั้นเป็น S
const gemAHtml = renderCraftTabHtml({
  ...initialCraftState,
  selectedRecipeId: 'recipe_necklace_a',
  useGemUpgrade: true,
}, mockSave);
assert(gemAHtml.includes('เสริมโชคด้วย 60 คริสตัล'), 'สูตรระดับ A ใช้เพชรเสริมโชค 60 เม็ด');
assert(gemAHtml.includes('เลื่อนขั้นเป็น Rank S'), 'แจ้งเตือนการเลื่อนขั้นเป็นระดับ Rank S');

// 6.3 สูตร S -> ใช้เพชร 120 เม็ด เลื่อนขั้นเป็น Rank SS
const gemSHtml = renderCraftTabHtml({
  ...initialCraftState,
  selectedRecipeId: 'recipe_ring_s',
  useGemUpgrade: true,
}, mockSave);
assert(gemSHtml.includes('เสริมโชคด้วย 120 คริสตัล'), 'สูตรระดับ S ใช้เพชรเสริมโชค 120 เม็ด');
assert(gemSHtml.includes('เลื่อนขั้นเป็น Rank SS'), 'แจ้งเตือนโอกาสเลื่อนขั้นเป็นระดับ Rank SS');

// ============================================================================
// 7. ตรวจสอบการแสดงผลกล่องเฉลิมฉลองผลลัพธ์การคราฟท์ (Craft Result Card)
// ============================================================================
console.log('\n【 7. ตรวจสอบการแสดงผลกล่องเฉลิมฉลองผลลัพธ์การคราฟท์ (Craft Result Card) 】');

// 7.1 ดำเนินการคราฟท์จริงผ่าน craftingManager
const craftTestSave: PlayerSaveData = JSON.parse(JSON.stringify(mockSave));
const craftResult = craftingManager.craft(
  'recipe_bracelet_b',
  craftTestSave,
  { useGems: true, forceUpgradeSuccess: true, forceBlueprintRefund: true }
);

assert(craftResult.success, 'คำสั่งคราฟท์สำเร็จ');
assert(craftResult.craftedItem !== undefined, 'ได้รับไอเทมเครื่องประดับชิ้นใหม่');
assert(craftResult.isUpgraded === true, 'ไอเทมถูกเลื่อนขั้นตามระบบ Gem Luck Upgrade');
assert(craftResult.blueprintRefunded === true, 'ได้รับใบคราฟท์คืนตามระบบ Blueprint Refund');

// 7.2 นำผลลัพธ์ไปเรนเดอร์ใน Modal State
const resultState: WorkshopModalState = {
  ...initialCraftState,
  lastCraftResult: craftResult,
};

const resultHtml = renderCraftTabHtml(resultState, craftTestSave);

assert(resultHtml.includes('craft-result-card'), 'พบกล่องเฉลิมฉลอง craft-result-card');
assert(resultHtml.includes('craft-result-header upgraded'), 'แสดงแบนเนอร์เลื่อนขั้นมณี (upgraded)');
assert(resultHtml.includes('ปาฏิหาริย์แห่งการหลอมสร้าง!'), 'แสดงข้อความปาฏิหาริย์แห่งการหลอมสร้าง');
assert(resultHtml.includes('craft-refund-alert'), 'แสดงการแจ้งเตือนกู้คืนใบคราฟท์ (craft-refund-alert)');
assert(resultHtml.includes('สุดยอดโชคดี!'), 'แสดงข้อความสุดยอดโชคดีคืนใบคราฟท์');
assert(resultHtml.includes('btn-goto-enhance'), 'มีปุ่มทางลัด 🔨 ไปตีบวกชิ้นนี้ทันที');
assert(resultHtml.includes(`data-instance-id="${craftResult.craftedItem?.instanceId}"`), 'ปุ่มทางลัดผูก instanceId ของไอเทมชิ้นใหม่ถูกต้อง');

// ============================================================================
// 8. ตรวจสอบการสลับเข้าแท็บ Enhance หลังจากกดปุ่มทางลัด "ไปตีบวกชิ้นนี้ทันที"
// ============================================================================
console.log('\n【 8. ตรวจสอบการเปลี่ยนแท็บพร้อมเลือกไอเทมชิ้นใหม่เข้าสู่ Enhance Tab 】');

const newItemId = craftResult.craftedItem!.instanceId;
const enhanceWithItemState: WorkshopModalState = {
  currentInstanceId: newItemId,
  activeTab: 'enhance',
  selectedRecipeId: 'recipe_bracelet_b',
  slotFilter: 'all',
  rarityFilter: 'all',
  useGemUpgrade: false,
  lastCraftResult: null,
  lockedAffixIds: new Set<string>(),
};

const enhanceWithItemHtml = renderWorkshopModalHtml(enhanceWithItemState, craftTestSave);

assert(enhanceWithItemHtml.includes('workshop-modal rarity-a'), 'หน้าต่างเวิร์กช็อปเปลี่ยนธีมเป็น rarity-a ตามไอเทมที่เลือก');
assert(enhanceWithItemHtml.includes('workshop-item-bar rarity-a'), 'แถบแสดงไอเทมด้านบนแสดงข้อมูลของไอเทมชิ้นใหม่');
assert(enhanceWithItemHtml.includes('<span class="lvl-val">+0</span>'), 'ไอเทมที่เพิ่งคราฟท์เริ่มต้นที่ +0 อย่างถูกต้อง');
assert(enhanceWithItemHtml.includes('<strong>100%</strong>'), 'อัตราความสำเร็จฐาน +0 -> +1 คือ 100%');
assert(enhanceWithItemHtml.includes('btn-do-enhance'), 'มีปุ่มดำเนินการตีบวกพร้อมใช้งาน');

// ============================================================================
// 9. ตรวจสอบจุดเชื่อมต่อ (Entrypoints) จาก Storage Vault และ Heroes View Toolbar
// ============================================================================
console.log('\n【 9. ตรวจสอบจุดเชื่อมต่อจาก Storage Vault และ Heroes View Toolbar 】');

// 9.1 Storage Vault (inventory_view.ts)
saveManager.save(mockSave);
const storageAccessoriesHtml = renderInventoryViewHtml();
assert(storageAccessoriesHtml.includes('id="btn-open-workshop-craft"'), 'พบปุ่มโต๊ะคราฟท์ (#btn-open-workshop-craft) ในแถบเครื่องมือของคลัง');

setInventoryCategory('materials');
setSelectedInventoryMaterial('bp_bracelet_b');
const storageMaterialsHtml = renderInventoryViewHtml();
assert(storageMaterialsHtml.includes('btn-craft-from-material'), 'พบปุ่ม ⚒️ ไปหลอมสร้าง ในการ์ดใบคราฟท์และเศษวัตถุดิบ');

// 9.2 Heroes View Tab 6 (Equipment View)
setPetViewMode('detail', 'rooster');
setPetDetailTab('equipment');
const heroesEqHtml = renderHeroesViewHtml();
assert(heroesEqHtml.includes('data-action="open-crafting-workshop"'), 'พบปุ่มโต๊ะคราฟท์ (open-crafting-workshop) ใน Equipment Quick Toolbar ของ Pet Detail');

// ============================================================================
// 10. ตรวจสอบหน้าโต๊ะคราฟท์ทั้ง 4 เมนู (Full-Width Grid + Click-to-Open Modal UX)
// ============================================================================
console.log('\n【 10. ตรวจสอบหน้าโต๊ะคราฟท์ทุกเมนู (กริดเต็มหน้าจอ + เปิด Modal เมื่อคลิก) 】');
const pageTestSave: PlayerSaveData = JSON.parse(JSON.stringify(mockSave));
const testItem = createAccessoryInstance('acc_bracelet_guardian', 3);
testItem.isLocked = false;
pageTestSave.inventory.accessories[testItem.instanceId] = testItem;
saveManager.save(pageTestSave);

// ทดสอบทั้ง 4 เมนู: เปิดหน้าแรกต้องเป็นกริดเต็มความกว้าง ยังไม่มี ws-split-workspace หรือ Modal
for (const tab of ['craft', 'enhance', 'enchant', 'salvage'] as const) {
  const pageGridHtml = renderWorkshopPageHtml(tab);
  assert(!pageGridHtml.includes('ws-split-workspace'), `[${tab}] นำเลย์เอาต์ 2 คอลัมน์ถาวร (ws-split-workspace) ออกแล้ว`);
  assert(!pageGridHtml.includes('ws-detail-action-pane'), `[${tab}] ไม่มีแผงรายละเอียดด้านขวาถาวร`);
  assert(!pageGridHtml.includes('id="ws-action-modal-backdrop"'), `[${tab}] ยังไม่เปิดหน้าต่าง Modal จนกว่าจะคลิกไอเทม/สูตร`);

  // จำลองการคลิกเลือกไอเทมหรือสูตร -> เปิด Modal แสดงรายละเอียดและปุ่มดำเนินการประจำเมนู
  registerWorkshopRouteHandler(() => {}, () => `workshop_${tab}`);
  if (tab === 'craft') {
    openWorkshopModal({} as any, null, () => {}, 'craft', 'recipe_bracelet_b');
  } else {
    openWorkshopModal({} as any, testItem.instanceId, () => {}, tab);
  }
  registerWorkshopRouteHandler(null);

  const modalOpenHtml = renderWorkshopPageHtml(tab);
  assert(modalOpenHtml.includes('id="ws-action-modal-backdrop"'), `[${tab}] เปิดหน้าต่าง Modal แสดงรายละเอียดเมื่อเลือกสูตร/ไอเทม`);
  assert(modalOpenHtml.includes('id="btn-close-ws-action-modal"') && modalOpenHtml.includes('id="btn-close-ws-action-footer"'), `[${tab}] มีปุ่มปิดหน้าต่าง Modal ครบถ้วน`);
  const expectedBtnId = tab === 'craft' ? 'btn-do-craft' : tab === 'enhance' ? 'btn-do-enhance' : tab === 'enchant' ? 'btn-do-enchant' : 'btn-do-salvage';
  assert(modalOpenHtml.includes(expectedBtnId), `[${tab}] หน้าต่าง Modal แสดงปุ่มดำเนินการ (${expectedBtnId}) ครบถ้วน`);

  setWorkshopActionModalOpen(false);
}

console.log('\n' + '='.repeat(75));
console.log('  🎉 สรุปผล: ผ่านการทดสอบ Phase 3 Crafting Workshop UI ครบทุกเงื่อนไข 100%');
console.log('='.repeat(75));
