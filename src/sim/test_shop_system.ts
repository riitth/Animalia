/**
 * test_shop_system.ts: ชุดทดสอบระบบร้านค้า 4 แท็บ (Shop System)
 * - ตรวจสอบ Shop Rank 1–4 และตัวคูณลิมิตสินค้าทอง (1x / 1.5x / 2x)
 * - ตรวจสอบร้านเสบียง (ทอง) + หินธาตุหมุนเวียน 3 ธาตุ/วัน + การรีเซ็ตรายวัน 04:00 และรายสัปดาห์ จันทร์ 04:00
 * - ตรวจสอบร้านพรีเมียม (คริสตัล): ไข่ทอง/มายา, เศษบริสุทธิ์ B/A/S/SS, ใบคราฟต์เลือกชิ้น, คัมภีร์สกิลเลือกได้, ขยายคลัง
 * - ตรวจสอบตั๋วดันเจี้ยน +1 รอบ เชื่อมต่อกับ dungeonManager
 * - ตรวจสอบตลาดมืด: ปลดล็อก Rank 2, 6 ช่องลด 20–40%, ไม่สุ่มเศษ SS / ใบคราฟต์ S, รีเฟรช 10->20->40->80 สูงสุด 4 ครั้ง
 * - ตรวจสอบชุดคุ้มค่า (ครั้งเดียว / รายสัปดาห์), ประวัติการซื้อสูงสุด 20 รายการ และ renderShopViewHtml()
 */

import { saveManager } from '../engine/save_manager';
import { dungeonManager } from '../engine/dungeon_manager';
import { storageManager } from '../engine/storage_manager';
import {
  shopManager,
  BLACK_MARKET_REFRESH_COSTS,
} from '../engine/shop_manager';
import { renderShopViewHtml } from '../ui/shop_view';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบร้านค้า (Shop System: Supply, Premium, Black Market, Bundles)');
console.log('======================================================================\n');

saveManager.reset();
const day1 = new Date(2026, 10, 23, 10, 0, 0); // จันทร์ 23 พ.ย. 2026 10:00
const day2 = new Date(2026, 10, 24, 10, 0, 0); // อังคาร 24 พ.ย. 2026 10:00
const nextWeek = new Date(2026, 10, 30, 10, 0, 0); // จันทร์ถัดไป 30 พ.ย. 2026 10:00

// 1. Shop Rank & Supply Shop
console.log('【 1. ตรวจสอบ Shop Rank 1 และร้านเสบียง (ทอง) 】');
{
  const rank1 = shopManager.getShopRankInfo();
  assert(rank1.rank === 1 && rank1.goldLimitMultiplier === 1, 'เริ่มต้นที่ Shop Rank 1 (ตัวคูณทอง 1x)');
  assert(!shopManager.getBlackMarketState(day1).isUnlocked, 'ตลาดมืดยังล็อกอยู่ที่ Rank 1');

  const supplyItems = shopManager.getCatalogForTab('supply', day1);
  const dailyStones = supplyItems.filter((i) => i.id.startsWith('supply_el_stone_'));
  assert(dailyStones.length === 3, 'มีหินธาตุหมุนเวียนประจำวันครบ 3 ธาตุ');

  saveManager.addGold(20000);
  const foodBefore = saveManager.getData().inventory.food;
  const r1 = shopManager.purchaseCatalogItem('supply_food', { now: day1 });
  const r2 = shopManager.purchaseCatalogItem('supply_food', { now: day1 });
  const r3 = shopManager.purchaseCatalogItem('supply_food', { now: day1 });
  const r4 = shopManager.purchaseCatalogItem('supply_food', { now: day1 });
  assert(r1.success && r2.success && r3.success && !r4.success, 'ซื้อเสบียงครบ 3/วัน แล้วถูกล็อกโควต้า');
  assert(saveManager.getData().inventory.food === foodBefore + 1500, 'ได้รับเสบียง +1,500 ถูกต้อง');

  // ใบคราฟต์ B เลือกชิ้น
  const bpFail = shopManager.purchaseCatalogItem('supply_bp_b', { now: day1 });
  assert(!bpFail.success, 'ซื้อใบคราฟต์เลือกชิ้นโดยไม่ระบุ choiceId ไม่ผ่าน');
  const bpOk = shopManager.purchaseCatalogItem('supply_bp_b', { choiceId: 'bp_ring_b', now: day1 });
  assert(bpOk.success && (saveManager.getData().inventory.blueprints?.bp_ring_b || 0) >= 1, 'เลือกซื้อใบคราฟต์แหวน B สำเร็จ');

  // รีเซ็ตรายวัน (day2)
  const foodItem = supplyItems.find((i) => i.id === 'supply_food')!;
  assert(shopManager.getRemainingCount(foodItem, day2) === 3, 'ขึ้นวันใหม่หลัง 04:00 น. โควต้าเสบียงรีเซ็ตกลับเป็น 3/3');
}

// 2. Shop Rank Progression (Rank 2 -> 3 -> 4) & Gold Limit Scaling
console.log('\n【 2. ตรวจสอบ Shop Rank 2–4 และการขยายลิมิตสินค้าทอง 】');
{
  const save = saveManager.getData();
  save.clearedStages['stage_3_10'] = { stageId: 'stage_3_10', stars: 3, clearedAt: Date.now(), firstClearClaimed: true };
  assert(shopManager.getShopRankInfo().rank === 2, 'เคลียร์บท 3 -> Shop Rank 2');
  assert(shopManager.getBlackMarketState(day2).isUnlocked, 'ตลาดมืดปลดล็อกที่ Rank 2');

  save.clearedStages['stage_6_10'] = { stageId: 'stage_6_10', stars: 3, clearedAt: Date.now(), firstClearClaimed: true };
  assert(shopManager.getShopRankInfo().rank === 3, 'เคลียร์บท 6 -> Shop Rank 3');
  const stoneItem = shopManager.getCatalogForTab('supply', day2).find((i) => i.id === 'supply_enhance_stone')!;
  assert(shopManager.getEffectiveLimit(stoneItem) === 15, 'Rank 3 ขยายลิมิตหินเสริมพลัง 10 -> 15/วัน (×1.5)');

  save.clearedStages['stage_9_10'] = { stageId: 'stage_9_10', stars: 3, clearedAt: Date.now(), firstClearClaimed: true };
  assert(shopManager.getShopRankInfo().rank === 4, 'เคลียร์บท 9 -> Shop Rank 4');
  assert(shopManager.getEffectiveLimit(stoneItem) === 20, 'Rank 4 ขยายลิมิตหินเสริมพลัง 10 -> 20/วัน (×2)');
}

// 3. Premium Shop + Dungeon Ticket + Storage Expansion + Weekly Reset
console.log('\n【 3. ตรวจสอบร้านพรีเมียม (คริสตัล), ตั๋วดันเจี้ยน และรีเซ็ตรายสัปดาห์ 】');
{
  saveManager.addCrystals(5000);
  const premItems = shopManager.getCatalogForTab('premium', day2);
  const goldEggDef = premItems.find((i) => i.id === 'prem_gold_egg')!;
  const mythicEggDef = premItems.find((i) => i.id === 'prem_mythic_egg')!;
  assert(goldEggDef.price === 500 && goldEggDef.baseLimit === 5, 'ไข่ทองราคา 500 💎 (จำกัด 5/สัปดาห์)');
  assert(mythicEggDef.price === 1500 && mythicEggDef.baseLimit === 1, 'ไข่มายาราคา 1,500 💎 (จำกัด 1/สัปดาห์)');

  const mythicBefore = saveManager.getData().inventory.mythicEggs;
  const m1 = shopManager.purchaseCatalogItem('prem_mythic_egg', { now: day2 });
  const m2 = shopManager.purchaseCatalogItem('prem_mythic_egg', { now: day2 });
  assert(m1.success && !m2.success && saveManager.getData().inventory.mythicEggs === mythicBefore + 1, 'ไข่มายาซื้อได้ 1/สัปดาห์');

  // เศษบริสุทธิ์ SS จำกัด 3/สัปดาห์ (Rank 4)
  for (let i = 0; i < 3; i++) {
    assert(shopManager.purchaseCatalogItem('prem_omni_ss', { now: day2 }).success, `ซื้อเศษบริสุทธิ์ SS ชิ้นที่ ${i + 1}/3 สำเร็จ`);
  }
  assert(!shopManager.purchaseCatalogItem('prem_omni_ss', { now: day2 }).success, 'เศษบริสุทธิ์ SS ชิ้นที่ 4 ถูกบล็อก (จำกัด 3/สัปดาห์)');
  assert((saveManager.getData().inventory.omniShards?.SS || 0) === 3, 'ได้รับเศษบริสุทธิ์ SS ครบ 3 ชิ้น');

  // คัมภีร์สกิลเลือกได้
  const skOk = shopManager.purchaseCatalogItem('prem_choose_skill_book', { choiceId: 'fire_l', now: day2 });
  assert(skOk.success && (saveManager.getData().inventory.skillBooks.fire_l || 0) >= 1, 'ซื้อคัมภีร์สกิลเลือกได้ (fire_l) สำเร็จ');

  // ขยายคลัง +10 ช่อง
  const capBefore = storageManager.getCapacity();
  const expOk = shopManager.purchaseCatalogItem('prem_storage_expand', { now: day2 });
  assert(expOk.success && storageManager.getCapacity() === capBefore + 10, `ขยายคลังจาก ${capBefore} -> ${capBefore + 10} ช่องสำเร็จ`);

  // ตั๋วดันเจี้ยน +1 รอบ เชื่อม dungeonManager
  saveManager.getData().clearedStages['stage_1_5'] = { stageId: 'stage_1_5', stars: 3, clearedAt: Date.now(), firstClearClaimed: true };
  const runsBefore = dungeonManager.getDungeonRemainingRuns('enhance_forge', day2);
  const tOk = shopManager.purchaseCatalogItem('prem_dungeon_ticket', { now: day2 });
  assert(tOk.success && (saveManager.getData().inventory.dungeonTickets || 0) === 1, 'ซื้อตั๋วดันเจี้ยน +1 รอบสำเร็จ');
  const runsAfter = dungeonManager.getDungeonRemainingRuns('enhance_forge', day2);
  assert(runsAfter === runsBefore + 1, `จำนวนรอบดันเจี้ยนเพิ่มขึ้นจาก ${runsBefore} -> ${runsAfter}`);

  // รีเซ็ตรายสัปดาห์ (จันทร์หน้า)
  const mythicItem = shopManager.getCatalogForTab('premium', nextWeek).find((i) => i.id === 'prem_mythic_egg')!;
  assert(shopManager.getRemainingCount(mythicItem, nextWeek) === 1, 'ขึ้นสัปดาห์ใหม่วันจันทร์ 04:00 น. โควต้าไข่มายารีเซ็ตเป็น 1/1');
}

// 4. Black Market (6 slots, 20-40% discount, no SS omni / no S bp, escalating refresh)
console.log('\n【 4. ตรวจสอบตลาดมืดและระบบรีเฟรชขั้นบันได 10 -> 20 -> 40 -> 80 】');
{
  const bm0 = shopManager.getBlackMarketState(nextWeek);
  assert(bm0.slots.length === 6, 'ตลาดมืดมีครบ 6 ช่อง');
  for (const s of bm0.slots) {
    assert(s.discountPct >= 20 && s.discountPct <= 40, `ช่อง ${s.slotIndex} (${s.itemName}) ลดราคา ${s.discountPct}% อยู่ในช่วง 20–40%`);
    assert(!(s.rewardKind === 'omni_shard' && s.rewardSubId === 'SS'), 'ตลาดมืดไม่สุ่มเศษบริสุทธิ์ SS');
    assert(!(s.rewardKind === 'blueprint' && s.rewardSubId?.endsWith('_s')), 'ตลาดมืดไม่สุ่มใบคราฟต์ S');
  }

  const buyBm = shopManager.purchaseBlackMarketSlot(0, nextWeek);
  const buyBmAgain = shopManager.purchaseBlackMarketSlot(0, nextWeek);
  assert(buyBm.success && !buyBmAgain.success, 'ซื้อสินค้าตลาดมืดช่อง 0 ได้เพียง 1 ครั้ง');

  for (let i = 0; i < BLACK_MARKET_REFRESH_COSTS.length; i++) {
    const beforeC = saveManager.getData().inventory.crystals;
    const ref = shopManager.refreshBlackMarket(nextWeek);
    assert(ref.success, `รีเฟรชตลาดมืดครั้งที่ ${i + 1}/4 สำเร็จ (-${BLACK_MARKET_REFRESH_COSTS[i]} 💎)`);
    assert(saveManager.getData().inventory.crystals === beforeC - BLACK_MARKET_REFRESH_COSTS[i], 'หักคริสตัลตามขั้นบันไดตรงเป๊ะ');
  }
  const ref5 = shopManager.refreshBlackMarket(nextWeek);
  assert(!ref5.success, 'รีเฟรชครั้งที่ 5 ในวันเดียวกันถูกบล็อก');
}

// 5. Value Bundles, History Cap & UI Render
console.log('\n【 5. ตรวจสอบชุดคุ้มค่า, ประวัติการซื้อ (สูงสุด 20) และ UI HTML 】');
{
  const b1 = shopManager.purchaseCatalogItem('bundle_starter', { now: nextWeek });
  const b2 = shopManager.purchaseCatalogItem('bundle_starter', { now: nextWeek });
  assert(b1.success && !b2.success, 'ชุดผู้เริ่มต้นซื้อได้ครั้งเดียวตลอดกาล');

  const history = shopManager.getPurchaseHistory(nextWeek);
  assert(history.length > 0 && history.length <= 20, `ประวัติการซื้อบันทึกครบและไม่เกิน 20 รายการ (ปัจจุบัน ${history.length})`);

  const html = renderShopViewHtml(nextWeek);
  assert(html.includes('ร้านค้าแห่งอาณาจักร') && html.includes('data-shop-tab="black_market"'), 'renderShopViewHtml() เรนเดอร์หน้า 4 แท็บสำเร็จ');
}

console.log('\n✅ ผ่านการทดสอบระบบร้านค้าทั้งหมด 100%!');

