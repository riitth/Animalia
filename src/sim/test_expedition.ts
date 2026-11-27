/**
 * test_expedition.ts: ชุดทดสอบระบบส่งสัตว์เลี้ยงออกสำรวจ + เข็มทิศเร่งเดินทาง (Expedition Compass)
 */

import fs from 'fs';
import path from 'path';
import { saveManager } from '../engine/save_manager';
import { CUSTOM_RESOURCE_ICON_IDS, storageManager } from '../engine/storage_manager';
import { shopManager } from '../engine/shop_manager';
import { questManager } from '../engine/quest_manager';
import { bossRushManager, BOSS_RUSH_MILESTONES } from '../engine/boss_rush_manager';
import {
  expeditionManager,
  EXPEDITION_YIELD_BONUS_CAP,
  EXPEDITION_GREAT_SUCCESS_CAP,
} from '../engine/expedition_manager';
import { renderExpeditionViewHtml } from '../ui/expedition_view';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบส่งสัตว์เลี้ยงออกสำรวจ (Wild Expedition + Compass Item)    ');
console.log('======================================================================\n');

saveManager.reset();
const t0 = new Date(2026, 10, 23, 10, 0, 0);
const tPlus2h = new Date(t0.getTime() + 2 * 3600 * 1000 + 1000);
const nextDay = new Date(2026, 10, 24, 10, 0, 0);

// 1. Custom PNG Icon & Consumable Registration
console.log('【 1. ตรวจสอบไอเท็มใหม่: เข็มทิศเร่งเดินทาง (expedition_compass) 】');
{
  const iconPath = path.resolve(process.cwd(), 'public/assets/icons/resources/expedition_compass.png');
  assert(fs.existsSync(iconPath) && fs.statSync(iconPath).size > 2000, 'ไฟล์ PNG รูปเข็มทิศเร่งเดินทางถูกสร้างและมีขนาดสมบูรณ์');
  assert(CUSTOM_RESOURCE_ICON_IDS.has('expedition_compass'), 'ลงทะเบียน expedition_compass ใน CUSTOM_RESOURCE_ICON_IDS แล้ว');
  const consumables = storageManager.getConsumablesList();
  const compassItem = consumables.find((c) => c.id === 'expedition_compass');
  assert(Boolean(compassItem) && compassItem!.count === 2, `มีเข็มทิศเร่งเดินทางเริ่มต้นในคลัง 2 ชิ้น`);

  // ซื้อจากร้านเสบียงด้วยทอง (450 Gold)
  saveManager.addGold(5000);
  const buyRes = shopManager.purchaseCatalogItem('supply_expedition_compass', { now: t0 });
  assert(buyRes.success && saveManager.getData().inventory.expeditionCompasses === 3, 'ซื้อเข็มทิศเร่งเดินทางจากร้านเสบียง (450 Gold) สำเร็จ');

  // ตรวจสอบแจกใน Quest 60pt และ Boss Rush Milestone
  const daily60 = questManager.getChestStatuses('daily', t0).find((c) => c.milestone.pointsRequired === 60);
  assert(daily60?.rewards.expeditionCompasses === 1, 'หีบภารกิจรายวัน 60 แต้มแจกเข็มทิศเร่งเดินทาง +1 ชิ้น');
  assert(BOSS_RUSH_MILESTONES[0].rewards.expeditionCompasses === 1, 'Boss Rush หีบขั้น 1 แจกเข็มทิศเร่งเดินทาง +1 ชิ้น');
}

// 2. Unlock Gating & Slot Progression (2 -> 3 -> 4)
console.log('\n【 2. ตรวจสอบเงื่อนไขปลดล็อก (1-6) และจำนวนทีมสำรวจ (2 -> 3 -> 4) 】');
{
  assert(!expeditionManager.isUnlocked(), 'ยังไม่ปลดล็อกก่อนผ่านด่าน 1-6');
  saveManager.recordStageClear('stage_1_6', 3, {});
  assert(expeditionManager.isUnlocked() && expeditionManager.getUnlockedSlotCount() === 2, 'ผ่านด่าน 1-6 ปลดล็อก 2 ทีมสำรวจ');

  saveManager.recordStageClear('stage_3_10', 3, {});
  assert(expeditionManager.getUnlockedSlotCount() === 3, 'เคลียร์บท 3 ปลดล็อก 3 ทีมสำรวจ');

  saveManager.recordStageClear('stage_6_10', 3, {});
  assert(expeditionManager.getUnlockedSlotCount() === 4, 'เคลียร์บท 6 ปลดล็อกสูงสุด 4 ทีมสำรวจ');
}

// 3. Option A Non-blocking, Auto-Fill, Bonus Caps & Compass Speedup
console.log('\n【 3. ตรวจสอบ Auto-Fill, โบนัสตรงสาย, กติกาแบบ A และเร่งเวลาด้วยเข็มทิศ 】');
{
  // เพิ่มสัตว์ในคลังเพิ่มอีก 4 ตัว (รวมเป็น 7 ตัว รวมถึง SS 1 ตัว)
  const save = saveManager.getData();
  save.ownedHeroes['elephant'] = { heroId: 'elephant', level: 42, exp: 0, stars: 3, preferredRow: 'front', customSkills: ['earth_s'] };
  save.ownedHeroes['owl'] = { heroId: 'owl', level: 25, exp: 0, stars: 2, preferredRow: 'back', customSkills: ['psychic_s'] };
  save.ownedHeroes['cerberus'] = { heroId: 'cerberus', level: 45, exp: 0, stars: 4, preferredRow: 'front', customSkills: ['fire_l'] };
  save.ownedHeroes['deer'] = { heroId: 'deer', level: 22, exp: 0, stars: 2, preferredRow: 'back', customSkills: ['plant_s'] };

  const bestMine = expeditionManager.autoPickBestTeam('abandoned_mine', 2, t0);
  assert(bestMine.length === 3, `Auto-Fill จัดทีมเหมืองทองครบ 3 ตัว (${bestMine.join(', ')})`);

  const evalMine = expeditionManager.evaluateTeam('abandoned_mine', bestMine, 2, t0);
  assert(evalMine.yieldBonusPct <= EXPEDITION_YIELD_BONUS_CAP, `Yield Bonus ไม่เกินเพดาน +${EXPEDITION_YIELD_BONUS_CAP}% (ได้ +${evalMine.yieldBonusPct}%)`);
  assert(evalMine.greatSuccessChancePct <= EXPEDITION_GREAT_SUCCESS_CAP, `Great Success ไม่เกินเพดาน ${EXPEDITION_GREAT_SUCCESS_CAP}% (ได้ ${evalMine.greatSuccessChancePct}%)`);

  const startOk = expeditionManager.startExpedition(0, 'abandoned_mine', bestMine, 2, t0);
  assert(startOk.success, 'ส่งทีมสำรวจ #1 (2 ชม.) สำเร็จ');

  // กติกาแบบ A: ส่งสัตว์ซ้ำในอีกภารกิจสำรวจต้องถูกบล็อก แต่สัตว์ยังคงอยู่ใน ownedHeroes ลงสู้ได้ปกติ
  const dupFail = expeditionManager.startExpedition(1, 'ancient_forest', [bestMine[0]], 2, t0);
  assert(!dupFail.success, 'บล็อกการส่งสัตว์ตัวเดียวกันไปสำรวจซ้อน 2 ทีมพร้อมกัน');
  assert(Boolean(save.ownedHeroes[bestMine[0]]), 'สัตว์ที่กำลังสำรวจยังคงอยู่ในทีม/คลังพร้อมลงต่อสู้ได้ตามปกติ (แบบ A)');

  // ใช้เข็มทิศเร่งเดินทาง 1 ชิ้น (-2 ชม.) -> เสร็จทันที!
  const compassBefore = save.inventory.expeditionCompasses || 0;
  const speedRes = expeditionManager.speedUpExpedition(0, 1, t0);
  assert(speedRes.success && speedRes.isNowReady === true, 'ใช้เข็มทิศเร่งเดินทาง 1 ชิ้น (-2 ชม.) จบรอบ 2 ชม. ทันที');
  assert((save.inventory.expeditionCompasses || 0) === compassBefore - 1, 'หักเข็มทิศเร่งเดินทาง 1 ชิ้นถูกต้อง');

  const goldBefore = save.inventory.gold;
  const claimRes = expeditionManager.claimExpedition(0, { now: t0, forceGreatSuccess: true });
  assert(claimRes.success && claimRes.isGreatSuccess === true, 'กดรับรางวัล Great Success สำเร็จ');
  assert(save.inventory.gold > goldBefore, `ได้รับเหรียญทองเพิ่ม (+${save.inventory.gold - goldBefore})`);
}

// 4. Ancient Ruins (1/day limit + B/A/S shards only, NO SS shards)
console.log('\n【 4. ตรวจสอบโซนซากโบราณ (จำกัด 1/วัน + เศษสัตว์ B/A/S, ไม่ดรอป SS) 】');
{
  saveManager.recordStageClear('stage_4_10', 3, {});
  const startRuins = expeditionManager.startExpedition(1, 'ancient_ruins', ['rooster', 'owl', 'cerberus'], 2, t0);
  assert(startRuins.success, 'ส่งทีม (B + A + SS) ลงซากโบราณสำเร็จ');

  // ส่งครั้งที่ 2 ในวันเดียวกันต้องถูกบล็อก
  const secondRuins = expeditionManager.startExpedition(2, 'ancient_ruins', ['cat'], 2, t0);
  assert(!secondRuins.success, 'บล็อกการลงซากโบราณรอบที่ 2 ในวันเดียวกัน (1/วัน)');

  const claimRuins = expeditionManager.claimExpedition(1, { now: tPlus2h, forceGreatSuccess: true });
  assert(claimRuins.success && claimRuins.rewards !== undefined, 'รับรางวัลซากโบราณสำเร็จ');
  assert((claimRuins.rewards!.heroShards['rooster'] || 0) > 0, 'ได้รับเศษสัตว์ระดับ B (rooster)');
  assert((claimRuins.rewards!.heroShards['owl'] || 0) > 0, 'ได้รับเศษสัตว์ระดับ A (owl)');
  assert((claimRuins.rewards!.heroShards['cerberus'] || 0) === 0, 'ไม่ดรอปเศษสัตว์ระดับ SS (cerberus = 0) เพื่อรักษาสมดุลเศรษฐกิจ');
  assert(claimRuins.rewards!.crystals >= 10 && claimRuins.rewards!.crystals <= 20, `Great Success ได้คริสตัลโบนัส 10–20 💎 (ได้ ${claimRuins.rewards!.crystals})`);

  // รีเซ็ตวันใหม่ 04:00 น. -> ลงซากโบราณได้อีกครั้ง
  const nextDayRuins = expeditionManager.startExpedition(1, 'ancient_ruins', ['cat'], 2, nextDay);
  assert(nextDayRuins.success, 'ขึ้นวันใหม่ 04:00 น. รีเซ็ตโควต้าซากโบราณสำเร็จ');
}

// 5. UI Render Check (Sidebar Zone Menu, Plus Pet Blocks, Auto-Fill & Scroll Lock)
console.log('\n【 5. ตรวจสอบเรนเดอร์ UI หน้าศูนย์สำรวจสัตว์ป่า 】');
{
  const html = renderExpeditionViewHtml(nextDay);
  assert(html.includes('ศูนย์สำรวจสัตว์ป่า') && html.includes('expedition_compass.png'), 'renderExpeditionViewHtml() แสดงหน้าศูนย์สำรวจและไอคอนเข็มทิศ PNG สำเร็จ');
  assert(html.includes('exp-zone-sidebar') && html.includes('exp-znav-item'), 'แสดงเมนูเลือกโซนสำรวจด้านข้าง (Sidebar) สำเร็จ');
  assert(html.includes('exp-slot-list') && html.includes('exp-pet-block is-plus') && html.includes('exp-plus-circle'), 'แสดงรายการช่องสำรวจพร้อมบล็อครูปบวก (+) สำหรับเลือกสัตว์เลี้ยง');
  assert(html.includes('data-exp-slot-autofill') && html.includes('จัดทีมอัตโนมัติ'), 'แสดงปุ่มจัดทีมอัตโนมัติภายในช่องสำรวจ');
}

console.log('\n✅ ผ่านการทดสอบระบบส่งสัตว์เลี้ยงออกสำรวจและเข็มทิศเร่งเดินทางทั้งหมด 100%!');

