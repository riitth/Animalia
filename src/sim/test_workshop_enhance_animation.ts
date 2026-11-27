/**
 * Unit & Integration Test Suite: Accessory Workshop Enhancement Animation & Result Presentation
 * 
 * หัวข้อการทดสอบ:
 * 1. Forging Animation Stage (>= 2 วินาที Suspense Animation)
 * 2. Detailed Result Card (Success: Stat Gains +X, Milestone Unlocks / Failed: Safety Checkpoint & Pity Stack +5%)
 * 3. Modal Persistence (หน้าต่างเวิร์กช็อปคงอยู่เดิม ไม่ปิดหน้าจอ เพื่อให้ตีบวกต่อได้ทันที)
 * 4. Numeric Stat Extraction & Diff Calculation
 */

import {
  renderEnhanceTabHtml,
  renderEnhanceResultCardHtml,
  extractNumericStats,
  formatAccessoryStatName,
  formatAccessoryStatIcon,
  type WorkshopModalState,
  type EnhanceResultDisplay,
} from '../ui/workshop_modal';
import {
  equipmentManager,
  getAccessoryTotalStats,
  ACCESSORY_TEMPLATES,
  type AccessoryItem,
} from '../engine/equipment_manager';
import type { PlayerSaveData } from '../engine/save_manager';

function assert(condition: boolean, msg: string): void {
  if (!condition) {
    console.error(`  ❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบแอนิเมชันตีบวกเครื่องประดับ และการแสดงผลลัพธ์ (Enhance Flow) ');
console.log('======================================================================\n');

// 1. Mock Data Setup
const mockItem: AccessoryItem = {
  instanceId: 'test_bracelet_titan',
  defId: 'acc_bracelet_titan',
  name: 'กำไลหินผาพันปี',
  slotType: 'bracelet',
  rarity: 'B',
  setId: 'titan_granite',
  enhanceLevel: 1,
  enchants: [],
  baseStats: { def: 18, block: 10 },
  icon: '🦾',
  description: 'กำไลศิลาแกรนิตหนักแน่น',
  createdAt: Date.now(),
  isLocked: false,
};

const mockInventory: PlayerSaveData['inventory'] = {
  gold: 10000,
  crystals: 500,
  food: 100,
  warmth: 100,
  normalEggs: 0,
  goldEggs: 0,
  mythicEggs: 0,
  shards: {},
  elementStones: {},
  skillBooks: {},
  enhanceStones: 20,
  arcaneDust: 50,
  accessories: {
    test_bracelet_titan: mockItem,
  },
  blueprints: {},
  maxAccessorySlots: 60,
};

// ----------------------------------------------------------------------
console.log('【 1. ตรวจสอบการแสดงผล Suspense / Forging Animation Stage 】');
// ----------------------------------------------------------------------
const forgingState: WorkshopModalState = {
  currentInstanceId: 'test_bracelet_titan',
  activeTab: 'enhance',
  selectedRecipeId: 'recipe_bracelet_b',
  slotFilter: 'all',
  rarityFilter: 'all',
  useGemUpgrade: false,
  lastCraftResult: null,
  lockedAffixIds: new Set<string>(),
  isEnhancing: true,
  lastEnhanceResult: null,
};

const forgingHtml = renderEnhanceTabHtml(mockItem, mockInventory, forgingState);

assert(forgingHtml.includes('enhance-forging-stage'), 'มี Forging Animation Stage (.enhance-forging-stage)');
assert(forgingHtml.includes('forging-hammer-icon'), 'มีไอคอนค้อนตีเหล็ก (.forging-hammer-icon)');
assert(forgingHtml.includes('forging-anvil-icon'), 'มีไอคอนทั่งตีเหล็ก (.forging-anvil-icon)');
assert(forgingHtml.includes('forging-progress-bar'), 'มีแถบความคืบหน้าการหลอม (.forging-progress-bar)');
assert(forgingHtml.includes('forging-sparks'), 'มีประกายไฟจากการตี (.forging-sparks)');
assert(forgingHtml.includes('กำลังตีบวกเสริมพลัง...'), 'แสดงข้อความสถานะกำลังตีบวกและรวบรวมมนตรา');
assert(forgingHtml.includes('disabled'), 'ปุ่มตีบวกถูกปิดการใช้งาน (disabled) ป้องกันการคลิกซ้ำขณะตีบวก');
assert(forgingHtml.includes('กำลังตีบวกเสริมพลัง... (กรุณารอสักครู่)'), 'ปุ่มตีบวกแสดงข้อความรอผลชัดเจน');

// ----------------------------------------------------------------------
console.log('\n【 2. ตรวจสอบการสกัดสเตตัสและการคำนวณส่วนต่าง (+X) 】');
// ----------------------------------------------------------------------
const statsAtPlus1 = extractNumericStats(getAccessoryTotalStats(mockItem));
assert(statsAtPlus1.def === 19, `DEF ที่ +1 ถูกต้อง (18 * 1.08 = 19): ได้ ${statsAtPlus1.def}`);
assert(statsAtPlus1.block === 11, `Block ที่ +1 ถูกต้อง (10 * 1.08 = 11): ได้ ${statsAtPlus1.block}`);

const itemAtPlus2: AccessoryItem = { ...mockItem, enhanceLevel: 2 };
const statsAtPlus2 = extractNumericStats(getAccessoryTotalStats(itemAtPlus2));
assert(statsAtPlus2.def === 21, `DEF ที่ +2 ถูกต้อง (18 * 1.16 = 21): ได้ ${statsAtPlus2.def}`);
assert(statsAtPlus2.block === 12, `Block ที่ +2 ถูกต้อง (10 * 1.16 = 12): ได้ ${statsAtPlus2.block}`);

const statDiff: Record<string, number> = {};
for (const [k, v] of Object.entries(statsAtPlus2)) {
  const bVal = statsAtPlus1[k] ?? 0;
  const d = v - bVal;
  if (d !== 0) statDiff[k] = d;
}

assert(statDiff.def === 2, `ส่วนต่าง DEF คือ +2: ได้ ${statDiff.def}`);
assert(statDiff.block === 1, `ส่วนต่าง Block คือ +1: ได้ ${statDiff.block}`);

// ----------------------------------------------------------------------
console.log('\n【 3. ตรวจสอบการแสดงผลการ์ดความสำเร็จ (Success Result Card) 】');
// ----------------------------------------------------------------------
const successResultData: EnhanceResultDisplay = {
  result: {
    success: true,
    previousLevel: 1,
    newLevel: 2,
    dropped: false,
    safetyProtected: false,
    pityBonusRate: 0,
    message: 'เสริมพลังกำไลหินผาพันปี สำเร็จสู่ +2!',
  },
  statsBefore: statsAtPlus1,
  statsAfter: statsAtPlus2,
  statsDiff: statDiff,
  unlockedEnchantSlot: null,
};

const successState: WorkshopModalState = {
  ...forgingState,
  isEnhancing: false,
  lastEnhanceResult: successResultData,
};

const successHtml = renderEnhanceTabHtml(itemAtPlus2, mockInventory, successState);

assert(successHtml.includes('enhance-result-card success'), 'มี Result Card สีทอง/เขียว (.enhance-result-card.success)');
assert(successHtml.includes('🎉 เสริมพลังสำเร็จ! (SUCCESS)'), 'แสดงแบนเนอร์เฉลิมฉลองสำเร็จ');
assert(successHtml.includes('+1 ➔ +2'), 'แสดงการเปลี่ยนแปลงระดับ +1 ➔ +2');
assert(successHtml.includes('สเตตัสที่บวกเพิ่มขึ้นมา'), 'มีส่วนแจกแจงสเตตัสที่บวกเพิ่มขึ้นมา');
assert(successHtml.includes('19 ➔ <strong>21</strong>'), 'แสดงค่า DEF เดิม 19 ➔ 21');
assert(successHtml.includes('+2'), 'แสดงชิป +2 ชัดเจน');
assert(successHtml.includes('11 ➔ <strong>12</strong>'), 'แสดงค่า Block เดิม 11 ➔ 12');
assert(successHtml.includes('+1'), 'แสดงชิป +1 ชัดเจน');

// ----------------------------------------------------------------------
console.log('\n【 4. ตรวจสอบการแจ้งเตือนปลดล็อก Milestone +3 Fair Play 】');
// ----------------------------------------------------------------------
const milestoneResultData: EnhanceResultDisplay = {
  result: {
    success: true,
    previousLevel: 2,
    newLevel: 3,
    dropped: false,
    safetyProtected: false,
    pityBonusRate: 0,
    message: 'เสริมพลังสำเร็จสู่ +3!',
  },
  statsBefore: statsAtPlus2,
  statsAfter: { def: 22, block: 12 },
  statsDiff: { def: 1 },
  unlockedEnchantSlot: 1,
};

const milestoneHtml = renderEnhanceResultCardHtml(milestoneResultData);

assert(milestoneHtml.includes('milestone-unlocked-card'), 'มีการ์ด Milestone (.milestone-unlocked-card)');
assert(milestoneHtml.includes('บรรลุ Milestone +3!'), 'แสดงข้อความบรรลุ Milestone +3');
assert(milestoneHtml.includes('ปลดล็อกช่องสลักมนตรา ช่องที่ 1 สำเร็จ!'), 'แจ้งเตือนปลดล็อกช่องสลักมนตรา ช่องที่ 1');
assert(milestoneHtml.includes('btn-quick-goto-enchant'), 'มีปุ่มลัดไปสลักมนตราทันที (#btn-quick-goto-enchant)');

// ----------------------------------------------------------------------
console.log('\n【 5. ตรวจสอบการแสดงผลกรณีล้มเหลว (Failed Result Card & Pity Stack) 】');
// ----------------------------------------------------------------------
const failResultData: EnhanceResultDisplay = {
  result: {
    success: false,
    previousLevel: 3,
    newLevel: 3,
    dropped: false,
    safetyProtected: true,
    pityBonusRate: 0.05,
    message: 'การเสริมพลังล้มเหลว แต่ได้รับการคุ้มครองโดยจุดปลอดภัย (+3)',
  },
  statsBefore: { def: 22, block: 12 },
  statsAfter: { def: 22, block: 12 },
  statsDiff: {},
  unlockedEnchantSlot: null,
};

const failHtml = renderEnhanceResultCardHtml(failResultData);

assert(failHtml.includes('enhance-result-card failed'), 'มี Result Card แจ้งเตือนล้มเหลว (.enhance-result-card.failed)');
assert(failHtml.includes('💥 เสริมพลังล้มเหลว (FAILED)'), 'แสดงแบนเนอร์ล้มเหลว');
assert(failHtml.includes('จุดปลอดภัย (Safety Checkpoint) ทำงาน!'), 'แจ้งเตือนการคุ้มครองของจุดปลอดภัย');
assert(failHtml.includes('ได้รับ Pity Stack สะสม +5%!'), 'แจ้งเตือนการได้รับแต้มสะสม Pity Stack +5%');
assert(failHtml.includes('5%'), 'แสดงโอกาสสำเร็จรอบถัดไปรวม 5%');

// ----------------------------------------------------------------------
console.log('\n【 6. ตรวจสอบ Persistent Modal (หน้าต่างคงอยู่เดิม ตีบวกต่อเนื่องได้ทันที) 】');
// ----------------------------------------------------------------------
assert(successHtml.includes('ws-panel-enhance'), 'แท็บเสริมพลังยังคงเปิดอยู่สมบูรณ์');
assert(successHtml.includes('ระดับปัจจุบัน'), 'แสดงแถบระดับปัจจุบัน');
assert(successHtml.includes('+2'), 'แสดงระดับปัจจุบันที่อัปเดตเป็น +2');
assert(successHtml.includes('+3'), 'แสดงระดับเป้าหมายถัดไปคือ +3');
assert(successHtml.includes('btn-do-enhance'), 'มีปุ่มตีบวก (#btn-do-enhance) พร้อมให้กดรอบถัดไปทันที');
assert(successHtml.includes('ตีบวกเสริมพลัง (สู่ +3)'), 'ปุ่มพร้อมสำหรับตีบวกสู่ +3 ต่อเนื่องโดยไม่ต้องปิดหน้าต่าง');

console.log('\n======================================================================');
console.log('  🎉 ผลการทดสอบ Enhancement Animation & Result Presentation ผ่าน 100%! ');
console.log('======================================================================\n');
