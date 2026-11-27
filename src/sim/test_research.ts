/**
 * Verification Suite: Monster Research Lab (🔬 ห้องวิจัยมอนสเตอร์) & Researcher Magnifier Item
 */

import fs from 'node:fs';
import path from 'node:path';
import { saveManager } from '../engine/save_manager';
import { storageManager, CUSTOM_RESOURCE_ICON_IDS } from '../engine/storage_manager';
import { shopManager } from '../engine/shop_manager';
import { questManager } from '../engine/quest_manager';
import { bossRushManager, BOSS_RUSH_MILESTONES } from '../engine/boss_rush_manager';
import { codexManager } from '../engine/codex_manager';
import { expeditionManager } from '../engine/expedition_manager';
import {
  researchManager,
  RESEARCH_RP_BONUS_CAP,
  RESEARCH_DAILY_EUREKA_LIMIT,
} from '../engine/research_manager';
import { renderResearchViewHtml } from '../ui/research_view';

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    console.error(`  ✗ FAIL: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบห้องวิจัยมอนสเตอร์ (Monster Research Lab + Magnifier)      ');
console.log('======================================================================');

saveManager.reset();
const t0 = new Date('2026-11-25T10:00:00+07:00');
const tPlus4h = new Date(t0.getTime() + 4 * 60 * 60 * 1000 + 1000);
const tPlus24h = new Date(t0.getTime() + 24 * 60 * 60 * 1000 + 1000);

// 1. Researcher Magnifier PNG Icon & Sources
console.log('\n【 1. ตรวจสอบไอเท็มใหม่: แว่นขยายนักวิจัย (research_magnifier) 】');
{
  const pngPath = path.resolve(process.cwd(), 'public/assets/icons/resources/research_magnifier.png');
  assert(fs.existsSync(pngPath) && fs.statSync(pngPath).size > 2000, 'ไฟล์ PNG แว่นขยายนักวิจัยถูกสร้างและมีขนาดสมบูรณ์');
  assert(CUSTOM_RESOURCE_ICON_IDS.has('research_magnifier'), 'ลงทะเบียน research_magnifier ใน CUSTOM_RESOURCE_ICON_IDS แล้ว');
  const cons = storageManager.getConsumablesList(saveManager.getData());
  assert(cons.some((c) => c.id === 'research_magnifier' && c.count === 2), 'มีแว่นขยายนักวิจัยเริ่มต้นในคลัง 2 ชิ้น');

  saveManager.addGold(5000);
  const buyRes = shopManager.purchaseCatalogItem('supply_research_magnifier', { now: t0 });
  assert(buyRes.success && (saveManager.getData().inventory.researchMagnifiers || 0) === 3, 'ซื้อแว่นขยายนักวิจัยจากร้านเสบียง (500 Gold) สำเร็จ');

  // ภารกิจรายวันหีบ 60 แต้มแจกแว่นขยาย +1
  const daily60 = questManager.getChestStatuses('daily', t0).find((c) => c.milestone.pointsRequired === 60);
  assert(daily60?.rewards.researchMagnifiers === 1, 'หีบภารกิจรายวัน 60 แต้มแจกแว่นขยายนักวิจัย +1 ชิ้น');

  // Boss Rush ขั้น 2 แจกแว่นขยาย +1
  saveManager.recordStageClear('stage_2_10', 3, {});
  const brProg = bossRushManager.ensureReset(t0);
  brProg.weeklyCumulativeDamage = 65_000;
  const magBefore = saveManager.getData().inventory.researchMagnifiers || 0;
  const ms2 = bossRushManager.claimMilestone(BOSS_RUSH_MILESTONES[1].id, t0);
  assert(ms2.success && (saveManager.getData().inventory.researchMagnifiers || 0) === magBefore + 1, 'Boss Rush หีบขั้น 2 แจกแว่นขยายนักวิจัย +1 ชิ้น');
}

// 2. Unlock Progression (Stage 3-5 -> 1 slot, Codex Lv.5 -> 2 slots, Codex Lv.10 -> 3 slots)
console.log('\n【 2. ตรวจสอบเงื่อนไขปลดล็อก (ด่าน 3-5) และจำนวนห้องวิจัย (1 -> 2 -> 3) 】');
{
  assert(!researchManager.isUnlocked(), 'ยังไม่ปลดล็อกก่อนผ่านด่าน 3-5');
  saveManager.recordStageClear('stage_3_5', 3, {});
  assert(researchManager.isUnlocked() && researchManager.getUnlockedSlotCount() === 1, 'ผ่านด่าน 3-5 ปลดล็อก 1 ห้องวิจัย');

  const prog = researchManager.ensureReset(t0);
  prog.bonusCodexExp = 400; // ดันสมุดสะสมถึง Lv.5 (350 EXP)
  assert(researchManager.getUnlockedSlotCount() === 2, 'สมุดสะสม Lv.5 ปลดล็อก 2 ห้องวิจัย');

  prog.bonusCodexExp = 1500; // ดันสมุดสะสมถึง Lv.10 (1,450 EXP)
  assert(researchManager.getUnlockedSlotCount() === 3, 'สมุดสะสม Lv.10 ปลดล็อกสูงสุด 3 ห้องวิจัย');
}

// 3. Cross-Lock with Expedition (Option A), Seen vs Owned Caps, Bonus Cap & Magnifier Speedup
console.log('\n【 3. ตรวจสอบกติกาห้ามซ้อนศูนย์สำรวจ, โบนัสตรงสาย, แว่นขยาย และเพดาน Seen/Owned 】');
{
  const save = saveManager.getData();
  save.ownedHeroes['owl'] = { heroId: 'owl', level: 25, exp: 0, stars: 2, preferredRow: 'back', customSkills: ['psychic_s'] };
  save.ownedHeroes['cerberus'] = { heroId: 'cerberus', level: 40, exp: 0, stars: 3, preferredRow: 'front', customSkills: ['fire_l'] };
  codexManager.registerSeenHero('tiger'); // เคยพบแต่ยังไม่ครอบครอง

  // ทดสอบกติกา 1 ตัวทำได้ 1 งาน: ส่ง rooster ไปสำรวจ -> ห้ามตั้งเป็นนักวิจัยพร้อมกัน
  saveManager.recordStageClear('stage_1_6', 3, {});
  const expStart = expeditionManager.startExpedition(0, 'ancient_forest', ['rooster'], 2, t0);
  assert(expStart.success, 'ส่ง rooster ออกสำรวจสำเร็จ');
  const blockedOverlap = researchManager.startResearch(0, 'tiger', 'rooster', 'quick', t0);
  assert(!blockedOverlap.success, 'บล็อกการใช้สัตว์ที่กำลังออกสำรวจมาเป็นนักวิจัยพร้อมกัน');

  // บล็อกการวิจัยตัวเอง + autoPickBestResearcher ต้องไม่เลือกตัวเป้าหมายเอง
  const selfBlocked = researchManager.startResearch(0, 'owl', 'owl', 'quick', t0);
  assert(!selfBlocked.success, 'บล็อกการส่งสัตว์เลี้ยงวิจัยตัวเอง (owl -> owl)');
  const autoForOwl = researchManager.autoPickBestResearcher('owl', 'quick', t0);
  assert(autoForOwl !== null && autoForOwl !== 'owl', `autoPickBestResearcher() ไม่เลือกตัวเป้าหมายมาวิจัยตัวเอง (เลือก ${autoForOwl})`);

  // ส่ง owl วิจัย tiger (4 ชม.)
  const ev = researchManager.evaluateResearcher('tiger', 'owl', 'quick');
  assert(ev.bonusRpPct <= RESEARCH_RP_BONUS_CAP, `โบนัสนักวิจัยไม่เกินเพดาน +${RESEARCH_RP_BONUS_CAP}% (ได้ +${ev.bonusRpPct}%)`);

  const startOk = researchManager.startResearch(0, 'tiger', 'owl', 'quick', t0);
  assert(startOk.success, 'เริ่มวิจัยสายพันธุ์ที่เคยพบ (tiger) ด้วย owl สำเร็จ');
  assert(expeditionManager.getBusyHeroIds(t0).has('owl'), 'ศูนย์สำรวจรับรู้ว่า owl กำลังติดงานวิจัยอยู่ (กันซ้อนสองทาง)');

  // ใช้แว่นขยาย 2 ชิ้น (-4 ชม.) -> เสร็จทันที!
  const speedRes = researchManager.speedUpResearch(0, 2, t0);
  assert(speedRes.success && speedRes.remainingMs === 0, 'ใช้แว่นขยายนักวิจัย 2 ชิ้น (-4 ชม.) จบโครงการทันที');

  const claimRes = researchManager.claimResearchSlot(0, { now: t0, forceEureka: true });
  assert(claimRes.success && (claimRes.rewards?.rpGained || 0) >= 30 && Boolean(claimRes.rewards?.eurekaTriggered), 'รับผลวิจัยได้ RP และดรอปเสริม (Eureka) สำเร็จ');

  // สายพันธุ์ที่แค่ "เคยพบ" (tiger) ตันที่ Lv.2 (300 RP) และรับ Lv.3 ไม่ได้
  const prog = researchManager.ensureReset(t0);
  prog.species['tiger'] = { rp: 300, level: 2, claimedLevels: [] };
  const lv1Claim = researchManager.claimSpeciesMilestone('tiger', 1, t0);
  const lv3Fail = researchManager.claimSpeciesMilestone('tiger', 3, t0);
  const startBlockedLv2 = researchManager.startResearch(0, 'tiger', 'owl', 'quick', tPlus4h);
  assert(lv1Claim.success && !lv3Fail.success && !startBlockedLv2.success, 'สายพันธุ์ที่เคยพบวิจัยและรับรางวัลได้สูงสุด Lv.2 (บล็อก Lv.3 จนกว่าจะจับได้)');
}

// 4. Finite Milestones Lv.5 (No SS Shards + Codex EXP Feed-in) & Eureka Daily Cap (6/day)
console.log('\n【 4. ตรวจสอบรางวัล Lv.5 (ไม่ดรอปเศษ SS + เพิ่ม EXP สมุด) และเพดานดรอปเสริม 6/วัน 】');
{
  const prog = researchManager.ensureReset(t0);
  const codexBefore = codexManager.calculateTotalCodexExp(saveManager.getData());
  const ssBefore = saveManager.getData().inventory.omniShards?.SS || 0;

  prog.species['cerberus'] = { rp: 2500, level: 5, claimedLevels: [1, 2, 3, 4] };
  const ssClaim = researchManager.claimSpeciesMilestone('cerberus', 5, t0);
  const codexAfter = codexManager.calculateTotalCodexExp(saveManager.getData());
  const ssAfter = saveManager.getData().inventory.omniShards?.SS || 0;
  assert(ssClaim.success && codexAfter === codexBefore + 150, 'รับรางวัล Lv.5 เพิ่ม EXP สมุดสะสม +150 จริง');
  assert(ssAfter === ssBefore, 'สายพันธุ์ SS ขั้น Lv.5 ไม่แจกเศษบริสุทธิ์ SS เพื่อรักษาสมดุลเศรษฐกิจ');

  // รับรางวัลซ้ำไม่ได้ (Finite Faucet)
  const dupClaim = researchManager.claimSpeciesMilestone('cerberus', 5, t0);
  assert(!dupClaim.success, 'บล็อกการกดรับรางวัลเลเวลเดิมซ้ำ (ปลดครั้งเดียวต่อสายพันธุ์)');

  // ตรวจเพดาน Eureka 6 ครั้ง/วัน (ในวันเดียวกัน t0 -> tPlus4h)
  prog.eurekaDropsToday = RESEARCH_DAILY_EUREKA_LIMIT;
  const startSameDay = researchManager.startResearch(1, 'owl', 'cerberus', 'quick', t0);
  assert(startSameDay.success, 'เริ่มวิจัยเบื้องต้น 4 ชม. สำเร็จ');
  const claimCapped = researchManager.claimResearchSlot(1, { now: tPlus4h, forceEureka: true });
  assert(claimCapped.success && !claimCapped.rewards?.eurekaTriggered, 'ครบโควต้าดรอปเสริม 6/6 วันนี้แล้ว ไม่ดรอปเสริมเกินเพดาน');

  // ขึ้นวันใหม่ 04:00 น. (tPlus24h) -> รีเซ็ตโควต้าดรอปเสริมกลับเป็น 0
  const progNextDay = researchManager.ensureReset(tPlus24h);
  assert(progNextDay.eurekaDropsToday === 0, 'ขึ้นวันใหม่ 04:00 น. รีเซ็ตโควต้าดรอปเสริมกลับเป็น 0 สำเร็จ');
}

// 5. UI Render Check
console.log('\n【 5. ตรวจสอบเรนเดอร์ UI หน้าห้องวิจัยมอนสเตอร์ (Sidebar ซ้าย + Detail ขวา) 】');
{
  const html = renderResearchViewHtml(tPlus24h);
  assert(html.includes('ห้องวิจัยมอนสเตอร์') && html.includes('research_magnifier.png'), 'renderResearchViewHtml() แสดงหน้าห้องวิจัยและไอคอนแว่นขยาย PNG สำเร็จ');
  assert(html.includes('res-sidebar') && html.includes('res-detail-pane') && html.includes('res-ms-grid'), 'แสดงเลย์เอาต์ 2 คอลัมน์ (เมนูซ้าย + รายละเอียดและรางวัล Lv.1–5 ด้านขวา) ครบถ้วน');
}

console.log('\n✅ ผ่านการทดสอบระบบห้องวิจัยมอนสเตอร์และแว่นขยายนักวิจัยทั้งหมด 100%!');

