/**
 * Test Skill Board Sidebar Unlock Notification Badge
 * ตรวจสอบการทำงานของจุดแจ้งเตือน/Badge บนเมนูด้านข้าง "กระดานสกิล"
 */

import assert from 'node:assert/strict';
import { saveManager } from '../engine/save_manager';
import { skillBoardManager, ROW_UNLOCK_STONE_COST } from '../engine/skill_board_manager';
import { getSkillBoardBadgeInfo, renderCoreShellHtml } from '../ui/header';

function extractSkillBoardButtonHtml(shellHtml: string): string {
  const marker = 'data-tab="skill_board"';
  const markerIdx = shellHtml.indexOf(marker);
  assert.notEqual(markerIdx, -1, 'ต้องพบปุ่ม data-tab="skill_board" ใน Sidebar');
  const openIdx = shellHtml.lastIndexOf('<button', markerIdx);
  const closeIdx = shellHtml.indexOf('</button>', markerIdx);
  assert.notEqual(openIdx, -1, 'ต้องพบ <button เปิดของ skill_board');
  assert.notEqual(closeIdx, -1, 'ต้องพบ </button> ปิดของ skill_board');
  return shellHtml.slice(openIdx, closeIdx + '</button>'.length);
}

console.log('======================================================================');
console.log('  ทดสอบระบบแจ้งเตือนสกิลพร้อมปลดล็อคบนเมนูกระดานสกิล (Sidebar)    ');
console.log('======================================================================\n');

// 1. กรณีมีสกิลที่สามารถปลดล็อคได้ทันที (มีคัมภีร์สกิล + Gold เพียงพอ)
saveManager.reset();
const save1 = saveManager.getData();
save1.inventory.gold = 5000;
save1.inventory.skillBooks = {};
saveManager.addSkillBook('plant_m1', 1);
saveManager.addSkillBook('fire_m1', 1);

const summary1 = skillBoardManager.getUnlockableNotificationSummary();
assert(summary1.unlockableSkillCount >= 2, `ต้องพบสกิลที่ปลดล็อคได้ >= 2 (พบ ${summary1.unlockableSkillCount} สกิล)`);
assert(summary1.unlockableSkillIds.includes('plant_m1'), 'ต้องพบ plant_m1 อยู่ในรายการปลดล็อคได้');
assert(summary1.unlockableSkillIds.includes('fire_m1'), 'ต้องพบ fire_m1 อยู่ในรายการปลดล็อคได้');

const badge1 = getSkillBoardBadgeInfo();
assert.equal(badge1.isReady, true, 'isReady ต้องเป็น true เมื่อมีสกิลปลดล็อคได้');
assert.equal(badge1.badge, `✨ ${summary1.unlockableSkillCount}`, `badge ต้องแสดงจำนวนสกิลที่ปลดล็อคได้ (✨ ${summary1.unlockableSkillCount})`);

const btnHtml1 = extractSkillBoardButtonHtml(renderCoreShellHtml('campaign'));
assert(btnHtml1.includes('tab-badge ready-badge'), 'ปุ่มกระดานสกิลต้องมี class ready-badge');
assert(btnHtml1.includes(`✨ ${summary1.unlockableSkillCount}`), 'ปุ่มกระดานสกิลต้องแสดง badge ✨ จำนวนสกิลที่ปลดล็อคได้');
assert(btnHtml1.includes('tab-alert-dot'), 'ปุ่มกระดานสกิลต้องมี tab-alert-dot สำหรับโหมดพับ Sidebar');
console.log(`  ✓ กรณีที่ 1: พบ ${summary1.unlockableSkillCount} สกิลพร้อมปลดล็อค -> badge="${badge1.badge}"`);

// 2. กรณีไม่มีสกิลที่ปลดได้บนแถวที่เปิดอยู่ แต่มีแถวสายวิชาที่ปลดได้ด้วยหินธาตุครบตามเงื่อนไข
saveManager.reset();
const save2 = saveManager.getData();
save2.inventory.gold = 0;
save2.inventory.crystals = 0;
save2.inventory.skillBooks = {};
save2.unlockedElementRows = save2.unlockedElementRows.filter(rowId => rowId !== 'water');
save2.inventory.elementStones.water = ROW_UNLOCK_STONE_COST;

const summary2 = skillBoardManager.getUnlockableNotificationSummary();
assert.equal(summary2.unlockableSkillCount, 0, 'เมื่อไม่มี Gold/คัมภีร์ ต้องไม่มีสกิลที่ปลดล็อคได้ทันที');
assert.equal(summary2.unlockableRowCount, 1, 'ต้องพบแถวธาตุน้ำ (water) พร้อมปลดล็อค 1 แถว');

const badge2 = getSkillBoardBadgeInfo();
assert.equal(badge2.isReady, true, 'isReady ต้องเป็น true เมื่อมีแถวสายวิชาใหม่พร้อมปลดล็อค');
assert.equal(badge2.badge, '🔓 1', 'badge ต้องแสดง 🔓 1 เมื่อมีเฉพาะแถวที่ปลดล็อคได้');

const btnHtml2 = extractSkillBoardButtonHtml(renderCoreShellHtml('campaign'));
assert(btnHtml2.includes('tab-badge ready-badge'), 'ปุ่มกระดานสกิลต้องมี class ready-badge เมื่อปลดแถวใหม่ได้');
assert(btnHtml2.includes('🔓 1'), 'ปุ่มกระดานสกิลต้องแสดง 🔓 1');
assert(btnHtml2.includes('tab-alert-dot'), 'ปุ่มกระดานสกิลต้องมี tab-alert-dot เมื่อปลดแถวใหม่ได้');
console.log(`  ✓ กรณีที่ 2: มีเฉพาะแถวพร้อมปลดล็อค -> badge="${badge2.badge}"`);

// 3. กรณีไม่มีทั้งสกิลและแถวที่ปลดล็อคได้
saveManager.reset();
const save3 = saveManager.getData();
save3.inventory.gold = 0;
save3.inventory.crystals = 0;
save3.inventory.skillBooks = {};
const unlockedTotal3 = save3.unlockedSkills.length;

const summary3 = skillBoardManager.getUnlockableNotificationSummary();
assert.equal(summary3.unlockableSkillCount, 0, 'unlockableSkillCount ต้องเป็น 0');
assert.equal(summary3.unlockableRowCount, 0, 'unlockableRowCount ต้องเป็น 0');
assert.equal(summary3.totalUnlockableCount, 0, 'totalUnlockableCount ต้องเป็น 0');

const badge3 = getSkillBoardBadgeInfo();
assert.equal(badge3.isReady, false, 'isReady ต้องเป็น false เมื่อยังปลดล็อคอะไรเพิ่มไม่ได้');
assert.equal(badge3.badge, `${unlockedTotal3}`, 'badge ต้องกลับไปแสดงจำนวนสกิลที่ปลดล็อคแล้วตามปกติ');

const btnHtml3 = extractSkillBoardButtonHtml(renderCoreShellHtml('campaign'));
assert(!btnHtml3.includes('ready-badge'), 'ปุ่มกระดานสกิลต้องไม่มี ready-badge เมื่อไม่มีสกิลปลดล็อคได้');
assert(!btnHtml3.includes('tab-alert-dot'), 'ปุ่มกระดานสกิลต้องไม่มี tab-alert-dot เมื่อไม่มีสกิลปลดล็อคได้');
console.log(`  ✓ กรณีที่ 3: ยังไม่มีสกิลปลดล็อคได้ -> badge="${badge3.badge}", isReady=${badge3.isReady}`);

// 4. กรณีอัปเดตสด: ปลดล็อคสกิลเดียวที่ปลดได้ แล้ว re-render Sidebar ต้องปิดแจ้งเตือนทันที
saveManager.reset();
const save4 = saveManager.getData();
save4.inventory.gold = 5000;
save4.inventory.crystals = 0;
save4.inventory.skillBooks = {};
saveManager.addSkillBook('plant_m1', 1);

const beforeSummary = skillBoardManager.getUnlockableNotificationSummary();
assert.equal(beforeSummary.unlockableSkillCount, 1, 'ก่อนปลดล็อคต้องมีเฉพาะ plant_m1 ที่ปลดล็อคได้');
assert.equal(beforeSummary.unlockableSkillIds[0], 'plant_m1', 'สกิลที่ปลดได้ต้องเป็น plant_m1');

const badgeBeforeUnlock = getSkillBoardBadgeInfo();
assert.equal(badgeBeforeUnlock.isReady, true, 'ก่อนกดปลดล็อค Sidebar ต้องขึ้นแจ้งเตือน');
assert.equal(badgeBeforeUnlock.badge, '✨ 1', 'ก่อนปลดล็อคต้องแสดง ✨ 1');

const unlockRes = skillBoardManager.unlockSkill('plant_m1');
assert.equal(unlockRes.success, true, `ปลดล็อคสกิล plant_m1 ต้องสำเร็จ (${unlockRes.error ?? ''})`);

const afterSummary = skillBoardManager.getUnlockableNotificationSummary();
assert.equal(afterSummary.totalUnlockableCount, 0, 'หลังปลดสกิลสุดท้าย ต้องไม่เหลือรายการปลดได้');

const badgeAfterUnlock = getSkillBoardBadgeInfo();
assert.equal(badgeAfterUnlock.isReady, false, 'หลังปลดสกิลแล้ว re-render Sidebar ต้องปิดสถานะแจ้งเตือนทันที');
assert.equal(badgeAfterUnlock.badge, `${saveManager.getData().unlockedSkills.length}`, 'badge หลังปลดต้องแสดงจำนวนสกิลที่ปลดล็อคแล้วทั้งหมด');

const btnHtmlAfterUnlock = extractSkillBoardButtonHtml(renderCoreShellHtml('skill_board'));
assert(!btnHtmlAfterUnlock.includes('ready-badge'), 'HTML หลัง re-render หน้า skill_board ต้องไม่มี ready-badge');
assert(!btnHtmlAfterUnlock.includes('tab-alert-dot'), 'HTML หลัง re-render หน้า skill_board ต้องไม่มี tab-alert-dot');
console.log(`  ✓ กรณีที่ 4: ปลดสกิล plant_m1 แล้ว re-render -> แจ้งเตือนหายทันที (badge="${badgeAfterUnlock.badge}")`);

console.log('\n🎉 ผ่านการทดสอบแจ้งเตือนกระดานสกิลบน Sidebar ครบทุกกรณี!');
