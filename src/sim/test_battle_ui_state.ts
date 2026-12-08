/**
 * Test Suite: MMORPG Battle UI State Architecture & Adapters (Phase 1)
 * ตรวจสอบสถาปัตยกรรมสถานะและการเชื่อมโยงข้อมูลของ MMORPG Battle Interface System
 */

import {
  battleViewState,
  createDefaultBattleViewState,
  setBattleTarget,
  setBattlePartyMember,
  setBattleLogTab,
  togglePartyPanelCollapse,
  toggleTargetPanelCollapse,
  toggleLogPanelCollapse,
  setBattleSpeed,
  toggleAutoBattle,
  toggleAutoCastSig,
  togglePauseOnSigReady,
  resetBattleViewState,
  adapt1v1BattleData,
  adapt2v2BattleData,
  computeTurnOrderTimeline,
  classifyTurnEvent,
  filterCombatLogs,
  renderBattleViewHtml,
  renderBattleTopHudHtml,
  renderTurnOrderTimelineHtml,
  getFighterAvatarEmoji,
  bindBattleTopHudEvents,
  renderPartyStatusPanelHtml,
  renderPartyMemberCardHtml,
  formatStatusEffectBadge,
  renderStatusEffectsListHtml,
  renderOverheadEffectsHtml,
  bindPartyStatusPanelEvents,
  getRoleIcon,
  resolveArenaChapter,
  getArenaBackgroundUrl,
  renderBattleArenaHtml,
  renderArenaUnitHtml,
  render1v1ArenaHtml,
  render2v2GridArenaHtml,
  createFloatingTextHtml,
  bindBattleArenaEvents,
  getMatchupBadgeHtml,
  renderTargetInfoPanelHtml,
  renderCombatLogPanelHtml,
  bindTargetAndLogEvents,
  getSkillInfo,
  renderSkillSlotHtml,
  renderSkillHotbarHtml,
  renderSignatureCastButtonHtml,
  renderSwapHeroButtonHtml,
  renderBattleBottomHudHtml,
  bindBattleBottomHudEvents,
  resolveTargetElement,
  getCastAuraClassForElement,
  getCombatFxClassForStatus,
  triggerCastWindup,
  triggerBuffWave,
  triggerDebuffWave,
  triggerHealGlow,
  triggerShieldShatter,
  triggerHeavyCritShake,
  triggerStatusCCOverlay,
  triggerHitImpactSpark,
  triggerDodgeEvade,
  triggerUltimateStageFocus,
  triggerKoDramaticExit,
  triggerSwapSummonEntry,
  getCombatNumberPalette,
  buildCombatNumberMarkup,
  computeCombatNumberMotion,
  spawnFloatingCombatNumber,
  spawnFloatingMissCallout,
  syncHpBarWithGhost,
  resolveTurnEventElement,
  classifyActionVfxProfile,
  isMeleeAttackEvent,
  computeDynamicLungeOffset,
  arenaCanvas,
  renderBattleRetreatConfirmModalHtml,
  openBattleRetreatConfirmModal,
  closeBattleRetreatConfirmModal,
  type BattleFighterViewData,
  type BattleTopHudConfig,
  type FormattedStatusEffect,
  type BattleArenaConfig,
} from '../ui/battle_view';
import { BattleSession, createFighter } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';
import { ArenaCanvasController, ELEMENT_CANVAS_COLORS } from '../ui/arena_canvas';
import { ACTIVE_SPRITE_IDS, PET_SPRITE_REGISTRY } from '../ui/pet_sprites';
import heroesData from '../data/heroes.json';
import { getSizeInfo, calculateSizeDamageModifier, type AnimalSize } from '../engine/pet_size';
import * as fs from 'node:fs';
import * as path from 'node:path';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`  ❌ LACK ASSERT: ${msg}`);
    throw new Error(`Assert failed: ${msg}`);
  }
  console.log(`  ✓ ${msg}`);
}

async function runBattleUIStateTests() {
  console.log('======================================================================');
  console.log('  ทดสอบสถาปัตยกรรมสถานะ Battle UI & MMORPG Interface (Phase 1)       ');
  console.log('======================================================================\n');

  // 【 1. ตรวจสอบสถานะเริ่มต้น (Initial State) 】
  console.log('【 1. ตรวจสอบสถานะเริ่มต้น (Initial State) 】');
  resetBattleViewState();
  assert(battleViewState.selectedTargetId === null, 'selectedTargetId เริ่มต้นคือ null');
  assert(battleViewState.selectedPartyMemberId === null, 'selectedPartyMemberId เริ่มต้นคือ null');
  assert(battleViewState.activeLogTab === 'battle', 'activeLogTab เริ่มต้นคือ battle');
  assert(battleViewState.isPartyPanelCollapsed === false, 'Party Panel ไม่ถูกพับเริ่มต้น');
  assert(battleViewState.isTargetPanelCollapsed === false, 'Target Panel ไม่ถูกพับเริ่มต้น');
  assert(battleViewState.isLogPanelCollapsed === false, 'Log Panel ไม่ถูกพับเริ่มต้น');
  assert(battleViewState.speed === 1, 'ความเร็วเริ่มต้นคือ 1x');
  assert(battleViewState.autoBattle === true, 'Auto Battle เปิดใช้งานเริ่มต้น');
  assert(battleViewState.autoCastSig === true, 'Auto-Cast ท่าไม้ตายเปิดใช้งานเริ่มต้น');
  console.log('  -> ผ่านการตรวจสอบสถานะเริ่มต้น\n');

  // 【 2. ตรวจสอบการเลือกเป้าหมายและสมาชิกปาร์ตี้ (Target & Member Selection) 】
  console.log('【 2. ตรวจสอบการเลือกเป้าหมายและสมาชิกปาร์ตี้ 】');
  setBattleTarget('void_thornvine');
  assert(battleViewState.selectedTargetId === 'void_thornvine', 'เลือกศัตรูเป้าหมายเป็น void_thornvine สำเร็จ');

  setBattlePartyMember('rooster');
  assert(battleViewState.selectedPartyMemberId === 'rooster', 'เลือกสมาชิกปาร์ตี้ rooster สำเร็จ');

  setBattleTarget(null);
  assert(battleViewState.selectedTargetId === null, 'ล้างเป้าหมายที่เลือกกลับเป็น null ได้ถูกต้อง');
  console.log('  -> ผ่านการตรวจสอบการเลือกเป้าหมายและสมาชิกปาร์ตี้\n');

  // 【 3. ตรวจสอบการสลับแท็บ Combat Log 】
  console.log('【 3. ตรวจสอบการสลับแท็บ Combat Log 】');
  setBattleLogTab('system');
  assert(battleViewState.activeLogTab === 'system', 'สลับแท็บเป็น system สำเร็จ');

  setBattleLogTab('loot');
  assert(battleViewState.activeLogTab === 'loot', 'สลับแท็บเป็น loot สำเร็จ');

  setBattleLogTab('battle');
  assert(battleViewState.activeLogTab === 'battle', 'สลับแท็บกลับเป็น battle สำเร็จ');
  console.log('  -> ผ่านการตรวจสอบการสลับแท็บ Combat Log\n');

  // 【 4. ตรวจสอบการพับ/ขยายแผงควบคุม (Collapse / Expand Toggles) 】
  console.log('【 4. ตรวจสอบการพับ/ขยายแผงควบคุม 】');
  togglePartyPanelCollapse(true);
  assert(battleViewState.isPartyPanelCollapsed === true, 'พับเก็บ Party Panel สำเร็จ');
  togglePartyPanelCollapse(false);
  assert(battleViewState.isPartyPanelCollapsed === false, 'ขยาย Party Panel สำเร็จ');

  toggleTargetPanelCollapse();
  assert(battleViewState.isTargetPanelCollapsed === true, 'สลับ toggle Target Panel เป็นพับเก็บสำเร็จ');

  toggleLogPanelCollapse(true);
  assert(battleViewState.isLogPanelCollapsed === true, 'พับเก็บ Log Panel สำเร็จ');
  console.log('  -> ผ่านการตรวจสอบการพับ/ขยายแผงควบคุม\n');

  // 【 5. ตรวจสอบการควบคุมความเร็วและระบบอัตโนมัติ (Speed & Auto Controls) 】
  console.log('【 5. ตรวจสอบการควบคุมความเร็วและระบบอัตโนมัติ 】');
  setBattleSpeed(2);
  assert(battleViewState.speed === 2, 'ปรับความเร็วเป็น 2x สำเร็จ');
  setBattleSpeed(3);
  assert(battleViewState.speed === 3, 'ปรับความเร็วเป็น 3x สำเร็จ');

  toggleAutoBattle(false);
  assert(battleViewState.autoBattle === false, 'ปิด Auto Battle สำเร็จ');

  toggleAutoCastSig(false);
  assert(battleViewState.autoCastSig === false, 'ปิด Auto-Cast ท่าไม้ตายสำเร็จ');

  togglePauseOnSigReady(true);
  assert(battleViewState.pauseOnSigReady === true, 'เปิดตั้งค่าหยุดถามเมื่อท่าไม้ตายพร้อมสำเร็จ');
  console.log('  -> ผ่านการตรวจสอบการควบคุมความเร็วและระบบอัตโนมัติ\n');

  // 【 6. ตรวจสอบการรีเซ็ตสถานะ View State 】
  console.log('【 6. ตรวจสอบการรีเซ็ตสถานะ View State 】');
  resetBattleViewState();
  assert(battleViewState.speed === 1, 'ความเร็วถูกรีเซ็ตเป็น 1x');
  assert(battleViewState.isPartyPanelCollapsed === false, 'สถานะการพับแผงถูกรีเซ็ตเรียบร้อย');
  assert(battleViewState.autoBattle === true, 'Auto Battle ถูกรีเซ็ตกลับเป็น true');
  console.log('  -> ผ่านการตรวจสอบการรีเซ็ตสถานะ\n');

  // 【 7. ตรวจสอบ Data Adapter สำหรับการต่อสู้ 1v1 (1v1 Tag Relay Adapter) 】
  console.log('【 7. ตรวจสอบ Data Adapter สำหรับการต่อสู้ 1v1 】');
  const session1v1 = new BattleSession(['rooster', 'cat'], ['buffalo', 'dog']);
  const snap1v1 = session1v1.captureSnapshot();
  const adapted1v1 = adapt1v1BattleData(session1v1, snap1v1.teamA.fighters[0]);

  assert(adapted1v1.party.length === 2, 'Party 1v1 มีสมาชิก 2 ตัว (ตัวหลัก + สำรอง)');
  assert(adapted1v1.enemies.length === 2, 'Enemies 1v1 มีศัตรู 2 ตัว (ตัวหลัก + สำรอง)');
  assert(adapted1v1.party[0].id === 'rooster', 'ตัวหลักของทีม A คือ rooster');
  assert(adapted1v1.party[0].isActive === true, 'ตัวหลักของทีม A อยู่ในสถานะ Active');
  assert(adapted1v1.party[1].id === 'cat', 'ตัวสำรองของทีม A คือ cat');
  assert(adapted1v1.party[1].isBackup === true, 'cat อยู่ในสถานะ isBackup = true');
  assert(adapted1v1.party[0].hp > 0, 'HP ของตัวหลักถูกต้อง');
  assert(adapted1v1.party[0].sp > 0, 'SP ของตัวหลักถูกต้อง');
  assert(typeof adapted1v1.party[0].signatureName === 'string', 'มีชื่อท่าไม้ตาย Signature ถูกต้อง');
  console.log('  -> ผ่านการตรวจสอบ Data Adapter 1v1\n');

  // 【 8. ตรวจสอบ Data Adapter สำหรับการต่อสู้ 2v2 (Tactical Grid Adapter) 】
  console.log('【 8. ตรวจสอบ Data Adapter สำหรับการต่อสู้ 2v2 】');
  const session2v2 = new TeamBattleSession(
    ['rooster', 'cat'],
    ['buffalo', 'dog'],
    {
      teamAPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }],
      teamBPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 1 }],
    }
  );
  const adapted2v2 = adapt2v2BattleData(session2v2);

  assert(adapted2v2.party.length === 2, 'Party 2v2 มีสมาชิกครบ 2 ตัว');
  assert(adapted2v2.enemies.length === 2, 'Enemies 2v2 มีศัตรูครบ 2 ตัว');
  assert(adapted2v2.party[0].pos?.row === 'front', 'ตำแหน่ง rooster อยู่แนวหน้า (front)');
  assert(adapted2v2.party[1].pos?.row === 'mid', 'ตำแหน่ง cat อยู่แถวกลาง (mid)');
  assert(adapted2v2.party[0].roleAffinityActive === true, 'rooster (Striker แนวหน้า) ได้รับโบนัสตำแหน่ง');
  console.log('  -> ผ่านการตรวจสอบ Data Adapter 2v2\n');

  // 【 9. ตรวจสอบการคำนวณคิว Turn Order Timeline 】
  console.log('【 9. ตรวจสอบการคำนวณคิว Turn Order Timeline 】');
  const allLiving: BattleFighterViewData[] = [
    { ...adapted2v2.party[0], effectiveSpd: 70 },
    { ...adapted2v2.party[1], effectiveSpd: 110 },
    { ...adapted2v2.enemies[0], effectiveSpd: 55 },
    { ...adapted2v2.enemies[1], effectiveSpd: 95 },
  ];

  const timeline = computeTurnOrderTimeline(allLiving);
  assert(timeline.length === 4, 'Timeline มีนักสู้ครบทั้ง 4 ตัว');
  assert(timeline[0].id === 'cat', 'ลำดับที่ 1 คือ cat (SPD 110 เร็วสุด)');
  assert(timeline[1].id === 'dog', 'ลำดับที่ 2 คือ dog (SPD 95)');
  assert(timeline[2].id === 'rooster', 'ลำดับที่ 3 คือ rooster (SPD 70)');
  assert(timeline[3].id === 'buffalo', 'ลำดับที่ 4 คือ buffalo (SPD 55)');
  assert(timeline[0].isActiveTurn === true, 'นักสู้ลำดับที่ 1 ถูกทำเครื่องหมาย Active Turn');

  // ยืนยันการพยากรณ์คิว ATB เมื่อตัวเร็ว (SPD 110) น็อกรอบตัวช้ามาก (SPD 45)
  const lappingTimeline = computeTurnOrderTimeline([
    { ...adapted2v2.party[0], effectiveSpd: 70 },
    { ...adapted2v2.party[1], effectiveSpd: 110 },
    { ...adapted2v2.enemies[0], effectiveSpd: 45 },
    { ...adapted2v2.enemies[1], effectiveSpd: 95 },
  ]);
  assert(lappingTimeline[3].id === 'cat', 'ATB พยากรณ์การน็อกรอบถูกต้อง: cat (SPD 110) ออกรอบที่ 2 ก่อน buffalo (SPD 45)');
  console.log('  -> ผ่านการตรวจสอบ Turn Order Timeline\n');

  // 【 10. ตรวจสอบการจัดหมวดหมู่และกรอง Combat Log 】
  console.log('【 10. ตรวจสอบการจัดหมวดหมู่และกรอง Combat Log 】');
  const sampleEvents = [
    { actionType: 'normal', message: 'ไก่ โจมตีสร้างดาเมจ 45' },
    { actionType: 'skill', message: 'แมว ร่ายสกิล ใบมีดลม ดาเมจ 78' },
    { actionType: 'swap', message: 'สลับตัว แมว เข้าสู่สนามรบ!' },
    { actionType: 'skip', message: 'ควาย ข้ามเทิร์น (ติดสตัน)' },
    { actionType: 'system', message: 'เริ่มรอบที่ 2' },
    { actionType: 'loot', message: 'ได้รับ 150 Gold และรางวัลไข่ธรรมดา' },
  ];

  assert(classifyTurnEvent(sampleEvents[0]) === 'battle', 'การโจมตีปกติถูกจัดเป็นหมวด battle');
  assert(classifyTurnEvent(sampleEvents[1]) === 'battle', 'การใช้สกิลถูกจัดเป็นหมวด battle');
  assert(classifyTurnEvent(sampleEvents[2]) === 'system', 'การสลับตัวถูกจัดเป็นหมวด system');
  assert(classifyTurnEvent(sampleEvents[3]) === 'system', 'การข้ามเทิร์นถูกจัดเป็นหมวด system');
  assert(classifyTurnEvent(sampleEvents[4]) === 'system', 'การขึ้นรอบใหม่ถูกจัดเป็นหมวด system');
  assert(classifyTurnEvent(sampleEvents[5]) === 'loot', 'การรับเหรียญรางวัลถูกจัดเป็นหมวด loot');

  const battleLogs = filterCombatLogs(sampleEvents, 'battle');
  assert(battleLogs.length === 2, 'กรองแท็บ battle ได้ 2 รายการ');

  const systemLogs = filterCombatLogs(sampleEvents, 'system');
  assert(systemLogs.length === 3, 'กรองแท็บ system ได้ 3 รายการ');

  const lootLogs = filterCombatLogs(sampleEvents, 'loot');
  assert(lootLogs.length === 1, 'กรองแท็บ loot ได้ 1 รายการ');
  console.log('  -> ผ่านการตรวจสอบการจัดหมวดหมู่ Combat Log\n');

  // 【 11. ตรวจสอบการเรนเดอร์โครงสร้าง Layout หลักทั้ง 5 พื้นที่ 】
  console.log('【 11. ตรวจสอบการเรนเดอร์โครงสร้าง Layout หลักทั้ง 5 พื้นที่ 】');
  const layoutHtml = renderBattleViewHtml(
    {
      stageTitle: 'ป่าฝนต้นกำเนิดวิญญาณ ด่าน 1-1',
      stageSubtitle: 'โหมด 1v1 Tag Relay',
      roundOrTurn: 1,
      party: adapted1v1.party,
      enemies: adapted1v1.enemies,
      logs: sampleEvents,
    },
    battleViewState
  );

  assert(layoutHtml.includes('class="mmorpg-battle-container'), 'มี Container หลัก mmorpg-battle-container');
  assert(layoutHtml.includes('class="battle-top-hud"'), 'มี Area 1: Top HUD');
  assert(layoutHtml.includes('class="turn-order-timeline-bar"'), 'มี Turn Order Timeline Bar');
  assert(!layoutHtml.includes('class="party-status-panel'), 'นำ Area 2: Party Status Panel ออกจากเลย์เอาต์ฉากต่อสู้แล้ว');
  assert(layoutHtml.includes('class="battle-arena-stage"'), 'มี Area 3: Center Battle Arena');
  assert(!layoutHtml.includes('class="target-info-panel-box'), 'ตัดระบบเล็งศัตรู Area 4 ออกตามคำสั่ง Game Director');
  assert(layoutHtml.includes('class="combat-log-panel-box'), 'มี Area 5A: Combat Log Panel พร้อมแท็บ');
  assert(layoutHtml.includes('class="battle-bottom-hud"'), 'มี Area 5B: Bottom Skill Hotbar & Controls');
  assert(layoutHtml.includes('data-tab="battle"'), 'มีปุ่มแท็บต่อสู้ (Battle Tab)');
  assert(!layoutHtml.includes('data-tab="system"'), 'ปิดแท็บระบบออกตามคำสั่ง Game Director');
  assert(!layoutHtml.includes('data-tab="loot"'), 'ปิดแท็บรางวัลออกตามคำสั่ง Game Director');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์โครงสร้าง Layout หลักทั้ง 5 พื้นที่\n');

  // 【 12. ตรวจสอบการเรนเดอร์ Area 1: Top HUD (Phase 2) 】
  console.log('【 12. ตรวจสอบการเรนเดอร์ Area 1: Top HUD (Phase 2) 】');
  const hudConfig: BattleTopHudConfig = {
    stageTitle: 'วิหารสุริยันศักดิ์สิทธิ์ ด่าน 1-5',
    stageSubtitle: 'ห้องบอสเทพสุริยัน • Wave 2/3',
    stageTypeBadge: '👑 BOSS DUNGEON',
    roundOrTurn: 3,
    maxRoundsOrTurns: 10,
    wave: 2,
    maxWaves: 3,
    livingEnemies: 2,
    totalEnemies: 4,
    livingParty: 2,
    totalParty: 2,
    mode: '2v2_grid',
  };

  const topHudHtml = renderBattleTopHudHtml(hudConfig, battleViewState);
  assert(topHudHtml.includes('วิหารสุริยันศักดิ์สิทธิ์ ด่าน 1-5'), 'แสดงชื่อด่านถูกต้อง');
  assert(topHudHtml.includes('ห้องบอสเทพสุริยัน • Wave 2/3'), 'แสดงคำบรรยายด่านถูกต้อง');
  assert(topHudHtml.includes('👑 BOSS DUNGEON'), 'แสดงป้ายประเภทด่านถูกต้อง');
  assert(topHudHtml.includes('3/10'), 'แสดงรอบ/เทิร์นถูกต้อง');
  assert(topHudHtml.includes('2/3'), 'แสดงเวฟถูกต้อง');
  assert(topHudHtml.includes('2/4'), 'แสดงจำนวนศัตรูคงเหลือถูกต้อง');
  assert(topHudHtml.includes('2/2'), 'แสดงจำนวนสมาชิกปาร์ตี้ถูกต้อง');
  assert(topHudHtml.includes('data-speed="1"'), 'มีปุ่มสปีด 1x');
  assert(topHudHtml.includes('data-speed="2"'), 'มีปุ่มสปีด 2x');
  assert(topHudHtml.includes('data-speed="3"'), 'มีปุ่มสปีด 3x');
  assert(topHudHtml.includes('btn-hud-speed active" data-speed="1"'), 'สปีด 1x มีคลาส active เริ่มต้น');
  assert(topHudHtml.includes('id="btn-battle-play-pause"'), 'มีปุ่ม Play/Pause');
  assert(topHudHtml.includes('id="btn-battle-step"'), 'มีปุ่มก้าวเทิร์น Step');
  assert(topHudHtml.includes('id="btn-battle-settings"'), 'มีปุ่มตั้งค่า Settings');
  assert(topHudHtml.includes('id="btn-battle-retreat"'), 'มีปุ่มยอมแพ้ Retreat');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์ Area 1: Top HUD\n');

  // 【 13. ตรวจสอบการเรนเดอร์ Turn Order Timeline Ribbon (Phase 2) 】
  console.log('【 13. ตรวจสอบการเรนเดอร์ Turn Order Timeline Ribbon (Phase 2) 】');
  const fightersForTimeline = computeTurnOrderTimeline(adapted2v2.party.concat(adapted2v2.enemies), 'cat');
  const timelineHtml = renderTurnOrderTimelineHtml(fightersForTimeline, 'cat');

  assert(timelineHtml.includes('class="turn-order-timeline-bar"'), 'มีแถบไทม์ไลน์หลัก');
  assert(timelineHtml.includes('class="timeline-lead-box"'), 'มีกล่องหัวข้อไทม์ไลน์');
  assert(timelineHtml.includes('class="timeline-ribbon-track"'), 'มีรางเลื่อนไทม์ไลน์ Ribbon Track');
  assert(timelineHtml.includes('class="timeline-fighter-badge side-player'), 'มี Badge นักสู้ฝั่งเรา');
  assert(timelineHtml.includes('class="timeline-fighter-badge side-enemy'), 'มี Badge นักสู้ฝั่งศัตรู');
  assert(timelineHtml.includes('active-turn'), 'นักสู้ที่เป็นเทิร์นปัจจุบันถูกไฮไลต์ active-turn');
  assert(timelineHtml.includes('เทิร์นนี้'), 'แสดงป้ายเทิร์นนี้บนตัวที่แอคชัน');
  assert(timelineHtml.includes('⚡'), 'แสดงไอคอนความเร็ว SPD');
  assert(timelineHtml.includes('class="t-badge-hp-mini-bar"'), 'มีมินิบาร์ HP');
  assert(getFighterAvatarEmoji('rooster') === '🐓', 'ไอคอนไก่ชนถูกต้อง');
  assert(getFighterAvatarEmoji('cat') === '🐱', 'ไอคอนแมวถูกต้อง');
  assert(getFighterAvatarEmoji('void_thornvine') === '🥀', 'ไอคอนศัตรูมลทินหนามถูกต้อง');

  // ตรวจสอบกรณีไม่มีนักสู้ในคิว
  const emptyTimelineHtml = renderTurnOrderTimelineHtml([]);
  assert(emptyTimelineHtml.includes('timeline-empty-notice'), 'แสดงข้อความแจ้งเตือนเมื่อไม่มีนักสู้ในคิว');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์ Turn Order Timeline Ribbon\n');

  // 【 14. ตรวจสอบการผูกเหตุการณ์ Top HUD & Timeline (Event Binding) 】
  console.log('【 14. ตรวจสอบการผูกเหตุการณ์ Top HUD & Timeline (Event Binding) 】');
  const eventListeners: Record<string, Function[]> = {};
  const mockContainer: any = {
    querySelectorAll: (selector: string) => {
      if (selector === '.btn-hud-speed') {
        return [
          {
            dataset: { speed: '2' },
            classList: { add: () => {}, remove: () => {} },
            addEventListener: (_type: string, cb: Function) => {
              eventListeners['speed2'] = [cb];
            },
          },
        ];
      }
      if (selector === '.timeline-fighter-badge') {
        return [
          {
            dataset: { fighterId: 'void_thornvine', side: 'B' },
            addEventListener: (_type: string, cb: Function) => {
              eventListeners['badge_enemy'] = [cb];
            },
          },
          {
            dataset: { fighterId: 'rooster', side: 'A' },
            addEventListener: (_type: string, cb: Function) => {
              eventListeners['badge_party'] = [cb];
            },
          },
        ];
      }
      return [];
    },
    querySelector: (selector: string) => {
      return {
        textContent: '',
        classList: { toggle: () => {} },
        addEventListener: (_type: string, cb: Function) => {
          eventListeners[selector] = [cb];
        },
      };
    },
  };

  let speedChangedVal: number = 0;
  let playPauseToggled: boolean = false;
  let stepTurnClicked: boolean = false;
  let retreatClicked: boolean = false;
  let settingsClicked: boolean = false;
  let clickedFighterId: string = '';

  bindBattleTopHudEvents(mockContainer, {
    onSpeedChange: spd => { speedChangedVal = spd; },
    onPlayPauseToggle: () => { playPauseToggled = true; },
    onStepTurn: () => { stepTurnClicked = true; },
    onRetreat: () => { retreatClicked = true; },
    onOpenSettings: () => { settingsClicked = true; },
    onTimelineFighterClick: (fid, side) => { clickedFighterId = `${side}:${fid}`; },
  });

  // จำลองการคลิกปุ่มสปีด 2x
  eventListeners['speed2']?.[0]?.({ stopPropagation: () => {} });
  assert(speedChangedVal === 2, 'Event onSpeedChange ตอบสนองต่อการคลิกสปีด 2x');

  // จำลองการคลิก Play/Pause
  eventListeners['#btn-battle-play-pause']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(playPauseToggled), 'Event onPlayPauseToggle ตอบสนองต่อการกดปุ่ม');

  // จำลองการคลิก Step
  eventListeners['#btn-battle-step']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(stepTurnClicked), 'Event onStepTurn ตอบสนองต่อการกดปุ่ม');

  // จำลองการคลิก Retreat
  eventListeners['#btn-battle-retreat']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(retreatClicked), 'Event onRetreat ตอบสนองต่อการกดยอมแพ้');

  // จำลองการคลิก Settings
  eventListeners['#btn-battle-settings']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(settingsClicked), 'Event onOpenSettings ตอบสนองต่อการกดตั้งค่า');

  // จำลองการคลิก Badge ศัตรูในไทม์ไลน์
  eventListeners['badge_enemy']?.[0]?.();
  assert(clickedFighterId === 'B:void_thornvine', 'Event onTimelineFighterClick ส่ง id ศัตรูถูกต้อง');
  assert(battleViewState.selectedTargetId === null, 'คลิก Badge ศัตรูไม่ตั้ง selectedTargetId เพราะตัดระบบเล็งเป้าแล้ว');

  // จำลองการคลิก Badge เพื่อนร่วมทีมในไทม์ไลน์
  eventListeners['badge_party']?.[0]?.();
  assert(clickedFighterId === 'A:rooster', 'Event onTimelineFighterClick ส่ง id ฝ่ายเราถูกต้อง');
  assert(battleViewState.selectedPartyMemberId === 'rooster', 'คลิก Badge ฝ่ายเราเปลี่ยน selectedPartyMemberId อัตโนมัติ');
  console.log('  -> ผ่านการตรวจสอบการผูกเหตุการณ์ Top HUD & Timeline\n');

  // 【 15. ตรวจสอบการจัดรูปแบบสถานะผิดปกติและบัฟ/ดีบัฟ (Status Effect UI) 】
  console.log('【 15. ตรวจสอบการจัดรูปแบบสถานะผิดปกติและบัฟ/ดีบัฟ (Status Effect UI) 】');
  const burnEffect = formatStatusEffectBadge({ type: 'burn', duration: 2 });
  assert(burnEffect.name === 'เผาไหม้', 'สถานะเผาไหม้ชื่อถูกต้อง');
  assert(burnEffect.icon === '🔥', 'ไอคอนไฟไหม้ถูกต้อง');
  assert(burnEffect.isBuff === false, 'สถานะเผาไหม้เป็นดีบัฟ');
  assert(burnEffect.duration === 2, 'จำนวนเทิร์นคงเหลือเผาไหม้ถูกต้อง');

  const poisonEffect = formatStatusEffectBadge({ type: 'poison', duration: 3, stacks: 4 });
  assert(poisonEffect.name === 'พิษ', 'สถานะพิษชื่อถูกต้อง');
  assert(poisonEffect.stacks === 4, 'จำนวน stack พิษถูกต้อง (4 ชั้น)');
  assert(poisonEffect.isBuff === false, 'พิษเป็นดีบัฟ');

  const stunEffect = formatStatusEffectBadge({ type: 'stun', duration: 1 });
  assert(stunEffect.icon === '💫', 'ไอคอนมึนงงถูกต้อง');
  assert(stunEffect.isBuff === false, 'มึนงงเป็นดีบัฟ');

  const buffAtkEffect = formatStatusEffectBadge({ type: 'buff_atk', value: 0.25, duration: 3 });
  assert(buffAtkEffect.name === 'พลังโจมตี+', 'ชื่อบัฟ ATK+ ถูกต้อง');
  assert(buffAtkEffect.isBuff === true, 'บัฟ ATK เป็นบัฟ');
  assert(buffAtkEffect.text.includes('25%'), 'แสดงค่าตัวเลขบัฟ 25% ถูกต้อง');

  const shieldEffect = formatStatusEffectBadge({ type: 'shield', duration: 2 });
  assert(shieldEffect.isBuff === true, 'โล่ป้องกันเป็นบัฟ');
  assert(shieldEffect.icon === '🛡️', 'ไอคอนโล่ถูกต้อง');

  // ทดสอบ renderStatusEffectsListHtml
  const renderedEffectsHtml = renderStatusEffectsListHtml([
    { type: 'burn', duration: 2 },
    { type: 'buff_atk', value: 0.15, duration: 3 },
  ]);
  assert(renderedEffectsHtml.includes('status-effect-badge debuff'), 'มี badge ดีบัฟ');
  assert(renderedEffectsHtml.includes('status-effect-badge buff'), 'มี badge บัฟ');
  assert(renderedEffectsHtml.includes('2T'), 'แสดงระยะเวลา 2T ใน badge');

  const emptyEffectsHtml = renderStatusEffectsListHtml([]);
  assert(emptyEffectsHtml.includes('no-effects-txt'), 'แสดงข้อความเมื่อไม่มีสถานะผิดปกติ');
  console.log('  -> ผ่านการตรวจสอบการจัดรูปแบบสถานะผิดปกติและบัฟ/ดีบัฟ\n');

  // 【 16. ตรวจสอบการเรนเดอร์ Area 2: Party Status Panel & Member Cards 】
  console.log('【 16. ตรวจสอบการเรนเดอร์ Area 2: Party Status Panel & Member Cards 】');
  const testParty: BattleFighterViewData[] = [
    {
      id: 'rooster',
      name: 'ไก่ชนพนมรุ้ง',
      rarity: 'B',
      element: 'fire',
      role: 'Striker',
      size: 'S',
      archetype: 'ATK',
      level: 15,
      stars: 3,
      hp: 450,
      maxHp: 600,
      sp: 70,
      maxSp: 100,
      shield: 50,
      gauge: 100, // Sig Ready!
      maxGauge: 100,
      skillSlots: ['fire_s', 'fire_m1', 'martial_s', 'martial_m1'],
      signatureName: 'หมัดไก่เพลิงอัคคี',
      abilityName: 'เดือยทองคำ',
      abilityDescription: 'เพิ่มพลังโจมตี',
      effects: [{ type: 'buff_atk', value: 0.2, duration: 2 }],
      isKo: false,
      isActive: true,
      side: 'A',
      effectiveSpd: 75,
      roleAffinityActive: true,
      roleAffinityDesc: 'โบนัสดาเมจแนวหน้า +10%',
    },
    {
      id: 'cat',
      name: 'วิเชียรมาศ',
      rarity: 'A',
      element: 'wind',
      role: 'Assassin',
      size: 'S',
      archetype: 'SPD',
      level: 12,
      stars: 2,
      hp: 300,
      maxHp: 380,
      sp: 40,
      maxSp: 90,
      shield: 0,
      gauge: 45,
      maxGauge: 100,
      skillSlots: ['wind_s', 'wind_m1', 'martial_s', 'martial_m1'],
      signatureName: 'กรงเล็บวายุสังหาร',
      abilityName: 'ฝีเท้าแมวเก้าชีวิต',
      abilityDescription: 'เพิ่มความเร็ว',
      effects: [],
      isKo: false,
      isActive: false,
      isBackup: true,
      side: 'A',
      effectiveSpd: 110,
    },
    {
      id: 'buffalo',
      name: 'ควายเผือกโบราณ',
      rarity: 'B',
      element: 'earth',
      role: 'Tank',
      size: 'L',
      archetype: 'STA',
      level: 10,
      stars: 1,
      hp: 0,
      maxHp: 800,
      sp: 0,
      maxSp: 70,
      shield: 0,
      gauge: 0,
      maxGauge: 100,
      skillSlots: ['earth_s', 'earth_m1'],
      signatureName: 'เขาควายทลายศิลา',
      abilityName: 'หนังเหนียว',
      abilityDescription: 'ลดดาเมจ',
      effects: [],
      isKo: true,
      isActive: false,
      side: 'A',
      effectiveSpd: 40,
    },
  ];

  const partyPanelHtml = renderPartyStatusPanelHtml(testParty, battleViewState);
  assert(partyPanelHtml.includes('class="party-status-panel'), 'มี Container แผงปาร์ตี้');
  assert(partyPanelHtml.includes('ปาร์ตี้ (2/3)'), 'แสดงจำนวนสมาชิกที่รอดชีวิต 2/3 ถูกต้อง');
  assert(partyPanelHtml.includes('ไก่ชนพนมรุ้ง'), 'แสดงชื่อไก่ชนพนมรุ้ง');
  assert(partyPanelHtml.includes('วิเชียรมาศ'), 'แสดงชื่อวิเชียรมาศ');
  assert(partyPanelHtml.includes('ควายเผือกโบราณ'), 'แสดงชื่อควายเผือกโบราณ');
  assert(partyPanelHtml.includes('pill-active'), 'มีป้ายสถานะในสนาม (pill-active)');
  assert(partyPanelHtml.includes('pill-backup'), 'มีป้ายสถานะสำรอง (pill-backup)');
  assert(partyPanelHtml.includes('pill-ko'), 'มีป้ายสถานะสลบ (pill-ko)');
  assert(partyPanelHtml.includes('450</strong> / 600'), 'แสดงตัวเลข HP 450/600 ถูกต้อง');
  assert(partyPanelHtml.includes('+🛡️50'), 'แสดงตัวเลข Shield +50 ถูกต้อง');
  assert(partyPanelHtml.includes('70</strong> / 100'), 'แสดงตัวเลข SP 70/100 ถูกต้อง');
  assert(partyPanelHtml.includes('⭐ พร้อมปล่อยท่า!'), 'แสดงข้อความพร้อมปล่อยท่าไม้ตายเมื่อเกจเต็ม 100%');
  assert(partyPanelHtml.includes('sig-fill ready'), 'หลอดเกจไม้ตายมีคลาส ready เมื่อเกจเต็ม');
  assert(partyPanelHtml.includes('ยืนถูกตำแหน่ง (Striker)'), 'แสดงป้ายยืนถูกตำแหน่ง Role Affinity');
  assert(getRoleIcon('Striker') === '⚔️', 'ไอคอนคลาส Striker ถูกต้อง');
  assert(getRoleIcon('Tank') === '🛡️', 'ไอคอนคลาส Tank ถูกต้อง');
  assert(getRoleIcon('Assassin') === '⚡', 'ไอคอนคลาส Assassin ถูกต้อง');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์ Area 2: Party Status Panel & Member Cards\n');

  // 【 17. ตรวจสอบการผูกเหตุการณ์ Party Status Panel (Event Binding) 】
  console.log('【 17. ตรวจสอบการผูกเหตุการณ์ Party Status Panel (Event Binding) 】');
  const partyEventListeners: Record<string, Function[]> = {};
  const mockPartyContainer: any = {
    querySelector: (selector: string) => {
      return {
        textContent: '',
        classList: { toggle: () => {} },
        addEventListener: (_type: string, cb: Function) => {
          partyEventListeners[selector] = [cb];
        },
      };
    },
    querySelectorAll: (selector: string) => {
      if (selector === '.party-member-card') {
        return [
          {
            dataset: { fighterId: 'cat' },
            classList: { add: () => {}, remove: () => {} },
            addEventListener: (_type: string, cb: Function) => {
              partyEventListeners['card_cat'] = [cb];
            },
          },
        ];
      }
      return [];
    },
  };

  let selectedMemberId = '';
  let panelCollapseToggled: boolean = false;

  bindPartyStatusPanelEvents(mockPartyContainer, {
    onSelectMember: mid => { selectedMemberId = mid; },
    onToggleCollapse: isCol => { panelCollapseToggled = isCol; },
  });

  // จำลองการคลิกการ์ดสมาชิกแมว
  partyEventListeners['card_cat']?.[0]?.();
  assert(selectedMemberId === 'cat', 'Event onSelectMember ส่ง memberId cat ถูกต้อง');
  assert(battleViewState.selectedPartyMemberId === 'cat', 'อัปเดต selectedPartyMemberId เป็น cat สำเร็จ');

  // จำลองการกดปุ่มพับ/ขยายแผง
  partyEventListeners['#btn-toggle-party-panel']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(panelCollapseToggled), 'Event onToggleCollapse ตอบสนองต่อการคลิก');
  assert(battleViewState.isPartyPanelCollapsed === true, 'สถานะ isPartyPanelCollapsed ถูกสลับเป็น true สำเร็จ');
  console.log('  -> ผ่านการตรวจสอบการผูกเหตุการณ์ Party Status Panel\n');

  // 【 18. ตรวจสอบการเรนเดอร์นักสู้ในสนามประลอง (Arena Unit Box) 】
  console.log('【 18. ตรวจสอบการเรนเดอร์นักสู้ในสนามประลอง (Arena Unit Box) 】');
  const sampleFighter: BattleFighterViewData = {
    id: 'rooster',
    name: 'ไก่ชน',
    rarity: 'B',
    element: 'fire',
    role: 'Striker',
    size: 'S',
    archetype: 'ATK',
    level: 10,
    stars: 2,
    hp: 400,
    maxHp: 500,
    sp: 50,
    maxSp: 100,
    shield: 60,
    gauge: 80,
    maxGauge: 100,
    skillSlots: [],
    signatureName: 'หมัดไก่เพลิง',
    abilityName: 'เดือยทองคำ',
    abilityDescription: '',
    effects: [
      { type: 'burn', duration: 2 },
      { type: 'buff_atk', value: 0.2, duration: 3 },
    ],
    isKo: false,
    isActive: true,
    side: 'A',
    effectiveSpd: 70,
    roleAffinityActive: true,
  };

  const unitBoxHtml = renderArenaUnitHtml(sampleFighter, {
    isActiveTurn: true,
    isTargeted: false,
  });

  assert(unitBoxHtml.includes('class="arena-unit-box side-player'), 'มี Container arena-unit-box ฝั่งผู้เล่น');
  assert(unitBoxHtml.includes('unit-overhead-effects'), 'มีพื้นที่แสดงไอคอนและสถานะด้านบนของตัวละคร');
  assert(unitBoxHtml.includes('overhead-effect-pill debuff'), 'แสดงป้ายสถานะดีบัฟด้านบนตัวละคร');
  assert(unitBoxHtml.includes('overhead-effect-pill buff'), 'แสดงป้ายสถานะบัฟด้านบนตัวละคร');
  assert(unitBoxHtml.includes('เผาไหม้'), 'แสดงชื่อสถานะเผาไหม้ด้านบนตัวละครชัดเจน');
  assert(unitBoxHtml.includes('unit-overhead-hp-bar'), 'มีหลอด overhead HP bar เหนือศีรษะ');
  assert(unitBoxHtml.includes('unit-overhead-sp-bar') && unitBoxHtml.includes('overhead-sp-fill'), 'มีหลอด overhead SP สีฟ้าด้านล่างหลอด HP');
  assert(unitBoxHtml.includes('unit-overhead-lv-circle') && unitBoxHtml.includes(`>${sampleFighter.level}</span>`), 'มีป้ายวงกลมขนาดเล็กแสดงเฉพาะตัวเลขเลเวลด้านซ้ายหลอด');
  assert(!unitBoxHtml.includes(`>Lv.${sampleFighter.level}</span>`), 'ป้ายวงกลมเหนือหัวแสดงเฉพาะตัวเลข ไม่มีคำว่า Lv.');
  assert(unitBoxHtml.includes('400</span>'), 'แสดงค่า HP 400 ลอยเหนือศีรษะ');
  assert(unitBoxHtml.includes('+🛡️60'), 'แสดงค่า Shield +60 ลอยเหนือศีรษะ');
  assert(unitBoxHtml.includes('active-turn'), 'มีคลาส active-turn เมื่อถึงเทิร์น');
  assert(!unitBoxHtml.includes('active-turn-beacon'), 'ตัดป้ายบีคอนเทิร์นนี้ที่ทับตัวละครออกตามคำสั่ง Game Director');
  assert(unitBoxHtml.includes('✨ ยืนถูกตำแหน่ง'), 'มีป้ายโบนัสยืนถูกตำแหน่ง');
  assert(!unitBoxHtml.includes('unit-role-label'), 'ตัดข้อความแสดงสายของตัวละครด้านล่างออกตามคำสั่ง Game Director');

  // ทดสอบกล่องเมื่อเป็นเป้าหมายศัตรู
  const enemyFighter: BattleFighterViewData = {
    ...sampleFighter,
    id: 'void_thornvine',
    name: 'มลทินหนาม',
    side: 'B',
  };
  const targetedEnemyHtml = renderArenaUnitHtml(enemyFighter, {
    isTargeted: true,
    isActiveTurn: false,
  });
  assert(!targetedEnemyHtml.includes('🎯 เล็งเป้า'), 'ไม่มีเป้าเล็ง target-reticle-crosshair ตามคำสั่งตัดระบบเล็งเป้า');
  assert(!targetedEnemyHtml.includes('unit-role-label'), 'ตัดข้อความแสดงสายของศัตรูด้านล่างออกตามคำสั่ง Game Director');

  // ทดสอบเมื่อสลบ (KO)
  const koFighter: BattleFighterViewData = { ...sampleFighter, hp: 0, isKo: true };
  const koUnitHtml = renderArenaUnitHtml(koFighter);
  assert(koUnitHtml.includes('is-ko'), 'มีคลาส is-ko เมื่อหมดสภาพ');
  assert(koUnitHtml.includes('💀'), 'มีตราสัญลักษณ์หัวกะโหลกเมื่อสลบ');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์นักสู้ในสนามประลอง (Arena Unit Box)\n');

  // 【 19. ตรวจสอบการเรนเดอร์ Area 3: Battle Arena ในโหมด 1v1 Tag Relay 】
  console.log('【 19. ตรวจสอบการเรนเดอร์ Area 3: Battle Arena ในโหมด 1v1 Tag Relay 】');
  const arena1v1Html = renderBattleArenaHtml(
    {
      mode: '1v1_tag',
      party: adapted1v1.party,
      enemies: adapted1v1.enemies,
      winner: null,
      activeFighterId: 'rooster',
    },
    battleViewState
  );

  assert(arena1v1Html.includes('class="battle-arena-stage"'), 'มี Container หลัก battle-arena-stage 1v1');
  assert(arena1v1Html.includes('data-mode="1v1_tag"'), 'มี Attribute data-mode 1v1');
  assert(arena1v1Html.includes('class="arena-1v1-stage-layout"'), 'มี Layout เฉพาะของ 1v1');
  assert(arena1v1Html.includes('class="arena-1v1-squad-zone side-player"'), 'มีโซนปาร์ตี้ฝั่งเรา 1v1');
  assert(arena1v1Html.includes('class="arena-1v1-squad-zone side-enemy"'), 'มีโซนศัตรู 1v1');
  assert(!arena1v1Html.includes('ปาร์ตี้ฝ่ายเรา'), 'ตัดข้อความ "ปาร์ตี้ฝ่ายเรา" ออกจากสนามตามคำสั่ง Game Director');
  assert(!arena1v1Html.includes('ทีมศัตรู'), 'ตัดข้อความ "ทีมศัตรู" ออกจากสนามตามคำสั่ง Game Director');
  assert(!arena1v1Html.includes('arena-clash-zone'), 'ลบโซนป้าย VS กลางสนาม 1v1 ออกแล้ว');
  assert(!arena1v1Html.includes('clash-vs-emblem'), 'ลบคำว่า VS ออกจากสนาม 1v1 แล้ว');
  assert(!arena1v1Html.includes('1v1 TAG RELAY'), 'ลบป้ายระบุโหมด 1v1 TAG RELAY ออกจากสนาม 1v1 แล้ว');
  assert(!arena1v1Html.includes('backup-fighter-anchor'), 'ไม่แสดงสัตว์ตัวสำรองในสนามต่อสู้ 1v1 ตามคำสั่ง Game Director');

  // ทดสอบตัวเลือก showBackup หากต้องการเปิดใช้งาน
  const arena1v1WithBackupHtml = render1v1ArenaHtml(adapted1v1.party, adapted1v1.enemies, 'rooster', battleViewState, true);
  assert(arena1v1WithBackupHtml.includes('backup-fighter-anchor'), 'แสดงจุดจัดวางตัวสำรองเมื่อเปิดตัวเลือก showBackup');

  // ทดสอบเมื่อมีผู้ชนะ
  const arena1v1WinHtml = renderBattleArenaHtml(
    {
      mode: '1v1_tag',
      party: adapted1v1.party,
      enemies: adapted1v1.enemies,
      winner: 'A',
    },
    battleViewState
  );
  assert(arena1v1WinHtml.includes('winner-player'), 'มีแบนเนอร์แจ้งชัยชนะของผู้เล่น');
  assert(arena1v1WinHtml.includes('🏆 ชัยชนะ! (VICTORY)'), 'ข้อความชัยชนะถูกต้อง');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์ Area 3: Battle Arena 1v1\n');

  // 【 20. ตรวจสอบการเรนเดอร์ Area 3: Battle Arena ในโหมด 2v2 Side-View Formation 】
  console.log('【 20. ตรวจสอบการเรนเดอร์ Area 3: Battle Arena ในโหมด 2v2 Side-View Formation 】');
  const arena2v2Html = renderBattleArenaHtml(
    {
      mode: '2v2_grid',
      party: adapted2v2.party,
      enemies: adapted2v2.enemies,
      winner: null,
      activeFighterId: 'cat',
    },
    battleViewState
  );

  assert(arena2v2Html.includes('class="battle-arena-stage"'), 'มี Container หลัก battle-arena-stage 2v2');
  assert(arena2v2Html.includes('data-mode="2v2_grid"'), 'มี Attribute data-mode 2v2');
  assert(arena2v2Html.includes('class="arena-2v2-grid-layout"'), 'มี Layout สนามประลอง 2v2');
  assert(arena2v2Html.includes('tactical-grid-board is-perspective-stage side-player'), 'มีพื้นที่จัดวางตัวละครฝั่งเรา (Side-View Formation)');
  assert(arena2v2Html.includes('tactical-grid-board is-perspective-stage side-enemy'), 'มีพื้นที่จัดวางตัวละครฝั่งศัตรู (Side-View Formation)');
  assert(arena2v2Html.includes('occupied-cell formation-slot'), 'มีช่องยืนตัวละครแบบ Side-View RPG (formation-slot)');
  assert(arena2v2Html.includes('depth-middle'), 'มีระดับความลึกแถวกลาง (depth-middle สำหรับแถว mid)');
  assert(arena2v2Html.includes('depth-lower'), 'มีระดับความลึกแถวล่าง (depth-lower สำหรับแถว front)');
  assert(arena2v2Html.includes('row-front'), 'มีการระบุระยะยืนตามแถวยุทธวิธี (row-front)');

  const arena2v2WithBackHtml = renderBattleArenaHtml(
    {
      mode: '2v2_grid',
      party: [
        { ...adapted2v2.party[0], pos: { row: 'front', col: 1 } },
        { ...adapted2v2.party[1], pos: { row: 'back', col: 0 } },
      ],
      enemies: adapted2v2.enemies,
      winner: null,
      activeFighterId: 'cat',
    },
    battleViewState
  );
  assert(arena2v2WithBackHtml.includes('depth-upper'), 'มีระดับความลึกแถวบน (depth-upper เมื่อยืนแถวหลัง)');
  assert(!arena2v2Html.includes('vacant-cell'), 'ซ่อนช่องว่างตาราง 3x3 (vacant-cell) ออกจากฉากต่อสู้จริง');
  assert(!arena2v2Html.includes('grid-col-header'), 'ซ่อนหัวคอลัมน์ตาราง (grid-col-header) ออกจากฉากต่อสู้จริง');
  assert(!arena2v2Html.includes('2v2 GRID'), 'ซ่อนป้ายคั่นกลาง 2v2 GRID เพื่อให้เห็นฉากหลังเต็มตา');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์ Area 3: Battle Arena 2v2 Side-View Formation\n');

  // 【 21. ตรวจสอบ Floating Combat Text & การผูกเหตุการณ์ Arena Event Binding 】
  console.log('【 21. ตรวจสอบ Floating Combat Text & การผูกเหตุการณ์ Arena Event Binding 】');
  const dmgFloat = createFloatingTextHtml('-342', 'damage', 'B');
  assert(dmgFloat.includes('floating-combat-text float-damage side-B'), 'สร้าง Floating Text ดาเมจถูกต้อง');
  assert(dmgFloat.includes('-342'), 'แสดงตัวเลขดาเมจถูกต้อง');

  const critFloat = createFloatingTextHtml('CRIT! 💥 -750', 'crit', 'B');
  assert(critFloat.includes('float-crit'), 'สร้าง Floating Text คริติคอลถูกต้อง');

  const missFloat = createFloatingTextHtml('MISS! 💨', 'miss', 'A');
  assert(missFloat.includes('float-miss'), 'สร้าง Floating Text หลบหลีกถูกต้อง');

  // ทดสอบการผูกเหตุการณ์ bindBattleArenaEvents
  const arenaEventListeners: Record<string, Function[]> = {};
  const mockArenaContainer: any = {
    querySelectorAll: (selector: string) => {
      if (selector === '.arena-unit-box') {
        return [
          {
            dataset: { fighterId: 'void_thornvine', side: 'B' },
            classList: { add: () => {}, remove: () => {} },
            addEventListener: (_type: string, cb: Function) => {
              arenaEventListeners['box_enemy'] = [cb];
            },
          },
          {
            dataset: { fighterId: 'rooster', side: 'A' },
            classList: { add: () => {}, remove: () => {} },
            addEventListener: (_type: string, cb: Function) => {
              arenaEventListeners['box_player'] = [cb];
            },
          },
        ];
      }
      if (selector === '.arena-unit-box.side-enemy' || selector === '.arena-unit-box.side-player') {
        return [{ classList: { remove: () => {} } }];
      }
      return [];
    },
  };

  let targetedEnemyRes = '';
  let selectedPartyRes = '';

  bindBattleArenaEvents(mockArenaContainer, {
    onTargetEnemy: fid => { targetedEnemyRes = fid; },
    onSelectPartyFighter: fid => { selectedPartyRes = fid; },
  });

  // จำลองการคลิกกล่องศัตรูในสนาม
  arenaEventListeners['box_enemy']?.[0]?.();
  assert(targetedEnemyRes === 'void_thornvine', 'Event onTargetEnemy ตอบสนองถูกต้อง');
  assert(battleViewState.selectedTargetId === null, 'ไม่เซ็ต selectedTargetId เมื่อคลิกศัตรูในสนาม เพราะตัดระบบเล็งเป้าออกแล้ว');

  // จำลองการคลิกกล่องตัวละครฝ่ายเราในสนาม
  arenaEventListeners['box_player']?.[0]?.();
  assert(selectedPartyRes === 'rooster', 'Event onSelectPartyFighter ตอบสนองถูกต้อง');
  assert(battleViewState.selectedPartyMemberId === 'rooster', 'อัปเดต selectedPartyMemberId เมื่อคลิกฝ่ายเราในสนาม');
  console.log('  -> ผ่านการตรวจสอบ Floating Combat Text & การผูกเหตุการณ์ Arena\n');

  // 【 22. ตรวจสอบการคำนวณและแสดงผลการเปรียบเทียบธาตุ (Elemental Matchup Badge) 】
  console.log('【 22. ตรวจสอบการคำนวณและแสดงผลการเปรียบเทียบธาตุ (Elemental Matchup Badge) 】');
  const badgeAdv = getMatchupBadgeHtml('fire', 'plant');
  assert(badgeAdv.includes('matchup-advantage'), 'แสดงคลาส matchup-advantage เมื่อได้เปรียบธาตุ');
  assert(badgeAdv.includes('+30% ดาเมจ'), 'แสดงค่าโบนัสได้เปรียบธาตุ +30%');

  const badgeDis = getMatchupBadgeHtml('plant', 'fire');
  assert(badgeDis.includes('matchup-disadvantage'), 'แสดงคลาส matchup-disadvantage เมื่อเสียเปรียบธาตุ');
  assert(badgeDis.includes('-15% ดาเมจ'), 'แสดงค่าเสียเปรียบธาตุ -15%');

  const badgeNeu = getMatchupBadgeHtml('fire', 'fire');
  assert(badgeNeu.includes('matchup-neutral'), 'แสดงคลาส matchup-neutral เมื่อธาตุเสมอ');
  assert(badgeNeu.includes('สมดุล (1.0x)'), 'แสดงสถานะสมดุล');

  const badgeEmpty = getMatchupBadgeHtml(undefined, 'fire');
  assert(badgeEmpty === '', 'ส่งคืนสตริงว่างเมื่อไม่มีข้อมูลธาตุ');
  console.log('  -> ผ่านการตรวจสอบการคำนวณและแสดงผลการเปรียบเทียบธาตุ\n');

  // 【 23. ตรวจสอบการเรนเดอร์ Area 4: Target Information Panel 】
  console.log('【 23. ตรวจสอบการเรนเดอร์ Area 4: Target Information Panel 】');
  // กรณี 1: ไม่ได้เลือกเป้าหมาย (target = null)
  const emptyTargetHtml = renderTargetInfoPanelHtml(null, null, battleViewState);
  assert(emptyTargetHtml.includes('class="target-info-panel-box'), 'มีกรอบ Target Info Panel');
  assert(emptyTargetHtml.includes('class="target-empty-prompt"'), 'แสดงหน้าต่างว่างเมื่อไม่ได้เลือกเป้าหมาย');
  assert(emptyTargetHtml.includes('คลิกที่ศัตรูในสนามรบ'), 'มีข้อความแนะนำให้คลิกเป้าหมาย');

  // กรณี 2: เลือกเป้าหมายศัตรู
  const enemyTarget = adapted2v2.enemies[0];
  const attacker = adapted2v2.party[0];
  const filledTargetHtml = renderTargetInfoPanelHtml(enemyTarget, attacker, battleViewState);

  assert(filledTargetHtml.includes('class="target-card-body"'), 'มีเนื้อหาข้อมูลเป้าหมาย target-card-body');
  assert(filledTargetHtml.includes(enemyTarget.name), 'แสดงชื่อเป้าหมายถูกต้อง');
  assert(filledTargetHtml.includes('member-rarity-tag'), 'มีป้ายระดับ Rarity/Rank ของเป้าหมาย');
  assert(filledTargetHtml.includes('target-role-tag'), 'มีบทบาท Role ของเป้าหมาย');
  assert(filledTargetHtml.includes('target-matchup-row'), 'มีแถบเปรียบเทียบธาตุกับตัวเรา');
  assert(filledTargetHtml.includes('class="target-bars-col"'), 'มีแถบหลอดพลังชีวิตและ SP ของเป้าหมาย');
  assert(filledTargetHtml.includes('class="target-skills-preview"'), 'มีส่วนแสดงท่าไม้ตายของเป้าหมาย');
  assert(filledTargetHtml.includes(enemyTarget.signatureName), 'แสดงชื่อท่าไม้ตายของเป้าหมาย');
  assert(filledTargetHtml.includes('id="btn-clear-target"'), 'มีปุ่มปลดเป้าหมาย');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์ Area 4: Target Information Panel\n');

  // 【 24. ตรวจสอบการเรนเดอร์ Area 5A: Tabbed Combat Log 】
  console.log('【 24. ตรวจสอบการเรนเดอร์ Area 5A: Combat Log & สีข้อความตามคำสั่ง Game Director 】');
  const mockCombatLogs = [
    { type: 'skill', actorSide: 'A', actionType: 'normal', message: 'ไก่ โจมตีใส่ เถาวัลย์ทมิฬกลืนชีพ 120 ดาเมจ', turnOrRound: 1 },
    { type: 'skill', actorSide: 'A', actionType: 'signature', message: 'ไก่ ปลดปล่อยท่าไม้ตาย จะงอยเพลิงจู่โจม!', turnOrRound: 2, isCrit: true },
    { type: 'skill', actorSide: 'B', actionType: 'normal', message: 'เถาวัลย์ทมิฬกลืนชีพ โจมตีแต่ MISS! หลบหลีกได้', turnOrRound: 2, isMiss: true },
    { type: 'skill', actorSide: 'B', actionType: 'signature', message: 'เถาวัลย์ทมิฬกลืนชีพ ปลดปล่อยท่าไม้ตาย แส้ทมิฬสูบวิญญาณ!', turnOrRound: 3 },
    { type: 'system', message: 'เริ่มรอบการต่อสู้ที่ 1', turnOrRound: 1 },
    { type: 'loot', message: 'ได้รับผลึกหินธาตุไฟ x2', turnOrRound: 2 },
  ];

  // เรนเดอร์แท็บ battle (default)
  battleViewState.activeLogTab = 'battle';
  const battleLogHtml = renderCombatLogPanelHtml(mockCombatLogs, battleViewState);
  assert(battleLogHtml.includes('⚔️ ต่อสู้ (5)'), 'แสดงจำนวนข้อความรวมต่อสู้และระบบถูกต้อง (5 รายการ)');
  assert(!battleLogHtml.includes('⚙️ ระบบ'), 'ปิดแท็บระบบออกตามคำสั่ง Game Director');
  assert(!battleLogHtml.includes('🎁 รางวัล'), 'ปิดแท็บรางวัลออกตามคำสั่ง Game Director');
  assert(battleLogHtml.includes('log-side-player'), 'มีคลาส log-side-player สีฟ้าสำหรับแอคชั่นฝ่ายเรา');
  assert(battleLogHtml.includes('log-side-enemy'), 'มีคลาส log-side-enemy สีส้มสำหรับแอคชั่นฝ่ายศัตรู');
  assert(battleLogHtml.includes('log-side-player-sig'), 'มีคลาส log-side-player-sig สีทองสำหรับท่าไม้ตายฝ่ายเรา');
  assert(battleLogHtml.includes('log-side-enemy-sig'), 'มีคลาส log-side-enemy-sig สีม่วงอ่อนสำหรับท่าไม้ตายฝ่ายศัตรู');
  assert(battleLogHtml.includes('log-crit'), 'มีคลาส log-crit ไฮไลต์คริติคอล');
  assert(battleLogHtml.includes('log-miss'), 'มีคลาส log-miss ไฮไลต์หลบหลีก');
  assert(battleLogHtml.includes('id="btn-clear-log"'), 'มีปุ่มล้างบันทึก');
  assert(battleLogHtml.includes('id="btn-toggle-log-panel"'), 'มีปุ่มพับขยายแผงบันทึก');

  // ทดสอบเมื่อไม่มีประวัติในแท็บ
  const emptyTabLogHtml = renderCombatLogPanelHtml([], battleViewState);
  assert(emptyTabLogHtml.includes('log-empty-notice'), 'แสดงข้อความแจ้งเตือนเมื่อไม่มีประวัติ');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์ Area 5A: Combat Log\n');

  // 【 25. ตรวจสอบการผูกเหตุการณ์ Target Info Panel & Combat Log (Event Binding) 】
  console.log('【 25. ตรวจสอบการผูกเหตุการณ์ Target Info Panel & Combat Log (Event Binding) 】');
  const targetAndLogEvents: Record<string, Function[]> = {};
  const mockTargetLogContainer: any = {
    querySelector: (selector: string) => {
      return {
        classList: { toggle: () => {} },
        textContent: '',
        addEventListener: (_type: string, cb: Function) => {
          targetAndLogEvents[selector] = [cb];
        },
      };
    },
    querySelectorAll: (selector: string) => {
      if (selector === '.btn-log-tab') {
        return [
          {
            dataset: { tab: 'system' },
            classList: { add: () => {}, remove: () => {} },
            addEventListener: (_type: string, cb: Function) => {
              targetAndLogEvents['tab_system'] = [cb];
            },
          },
          {
            dataset: { tab: 'loot' },
            classList: { add: () => {}, remove: () => {} },
            addEventListener: (_type: string, cb: Function) => {
              targetAndLogEvents['tab_loot'] = [cb];
            },
          },
        ];
      }
      return [];
    },
  };

  let targetPanelToggled = false;
  let clearedTargetCalled = false;
  let switchedTabName = '';
  let clearedLogsCalled = false;
  let logPanelToggled = false;

  bindTargetAndLogEvents(mockTargetLogContainer, {
    onToggleTargetPanel: isCollapsed => { targetPanelToggled = isCollapsed; },
    onClearTarget: () => { clearedTargetCalled = true; },
    onSwitchLogTab: tab => { switchedTabName = tab; },
    onClearLogs: () => { clearedLogsCalled = true; },
    onToggleLogPanel: isCollapsed => { logPanelToggled = isCollapsed; },
  });

  // 1. จำลองการคลิกพับขยาย Target Panel
  targetAndLogEvents['#btn-toggle-target-panel']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(targetPanelToggled) === battleViewState.isTargetPanelCollapsed, 'ปุ่มพับขยาย Target Panel สลับสถานะถูกต้อง');

  // 2. จำลองการคลิกปลดเป้าหมาย
  battleViewState.selectedTargetId = 'void_thornvine';
  targetAndLogEvents['#btn-clear-target']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(clearedTargetCalled), 'ปุ่มปลดเป้าหมายเรียก onClearTarget callback');
  assert(battleViewState.selectedTargetId === null, 'ปลดเป้าหมายใน battleViewState เรียบร้อย');

  // 3. จำลองการสลับแท็บ Log
  targetAndLogEvents['tab_system']?.[0]?.({ stopPropagation: () => {} });
  assert(switchedTabName === 'system', 'สลับแท็บเป็น system ผ่าน onSwitchLogTab callback');
  assert((battleViewState.activeLogTab as string) === 'system', 'อัปเดต activeLogTab ใน battleViewState');

  // 4. จำลองการคลิกล้าง Log
  targetAndLogEvents['#btn-clear-log']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(clearedLogsCalled), 'ปุ่มล้าง Log เรียก onClearLogs callback');

  // 5. จำลองการคลิกพับขยาย Log Panel
  targetAndLogEvents['#btn-toggle-log-panel']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(logPanelToggled) === battleViewState.isLogPanelCollapsed, 'ปุ่มพับขยาย Log Panel สลับสถานะถูกต้อง');
  console.log('  -> ผ่านการตรวจสอบการผูกเหตุการณ์ Target Info Panel & Combat Log\n');

  // 【 26. ตรวจสอบข้อมูลสกิลและการเรนเดอร์ช่องสกิล (Skill Slot & SP Cost Validation) 】
  console.log('【 26. ตรวจสอบข้อมูลสกิลและการเรนเดอร์ช่องสกิล (Skill Slot & SP Cost Validation) 】');
  const fireSSkill = getSkillInfo('fire_s');
  assert(Boolean(fireSSkill), 'พบข้อมูลสกิล fire_s');
  assert(fireSSkill?.name === 'ลูกไฟ', 'ชื่อสกิลลูกไฟถูกต้อง');
  assert(fireSSkill?.tier === 'S', 'Tier S ถูกต้อง');
  assert(fireSSkill?.spCost === 20, 'ค่าร่าย Tier S คือ 20 SP');

  const unknownSkill = getSkillInfo('non_existent_skill');
  assert(unknownSkill === null, 'ส่งคืน null เมื่อไม่พบสกิล');

  const activeHeroWithSp: BattleFighterViewData = {
    ...adapted2v2.party[0],
    sp: 50,
    maxSp: 100,
    isKo: false,
  };

  const slotUsableHtml = renderSkillSlotHtml('fire_s', 0, activeHeroWithSp);
  assert(
    slotUsableHtml.includes('skill-hotbar-slot') &&
      slotUsableHtml.includes('tier-s') &&
      slotUsableHtml.includes('is-usable') &&
      slotUsableHtml.includes('is-auto-proc'),
    'ช่องสกิลที่มี SP พอมีคลาส is-usable และ is-auto-proc'
  );
  assert(!slotUsableHtml.includes('slot-key-badge'), 'ไม่มีป้ายคีย์ลัด hotkey ในช่องสกิล');
  assert(slotUsableHtml.includes('🎲 20%'), 'แสดงอัตราโอกาสออกสกิลอัตโนมัติ 20%');
  assert(slotUsableHtml.includes('💙 20 SP'), 'แสดงค่าร่าย 20 SP');
  assert(slotUsableHtml.includes('slot-ready-pill'), 'มีป้ายแสดงสถานะพร้อม');

  const activeHeroLowSp: BattleFighterViewData = {
    ...activeHeroWithSp,
    sp: 10, // SP น้อยกว่า 20
  };
  const slotLackingHtml = renderSkillSlotHtml('fire_s', 1, activeHeroLowSp);
  assert(slotLackingHtml.includes('insufficient-sp'), 'ช่องสกิลที่ SP ไม่พอมีคลาส insufficient-sp');
  assert(slotLackingHtml.includes('slot-lacking-pill'), 'มีป้ายแสดงสถานะ SP ไม่พอ');

  const emptySlotHtml = renderSkillSlotHtml('', 2, activeHeroWithSp);
  assert(emptySlotHtml.includes('is-empty'), 'ช่องสกิลที่ไม่ได้ติดตั้งมีคลาส is-empty');
  assert(emptySlotHtml.includes('ช่องว่าง'), 'มีข้อความระบุช่องว่าง');
  console.log('  -> ผ่านการตรวจสอบข้อมูลสกิลและการเรนเดอร์ช่องสกิล\n');

  // 【 27. ตรวจสอบการเรนเดอร์ Skill Hotbar รวม 4 ช่อง 】
  console.log('【 27. ตรวจสอบการเรนเดอร์ Skill Hotbar รวม 4 ช่อง 】');
  const hotbarHtml = renderSkillHotbarHtml(activeHeroWithSp);
  assert(hotbarHtml.includes('class="skill-hotbar-grid"'), 'มี Container ตาราง skill-hotbar-grid');
  assert(hotbarHtml.includes('data-slot-index="0"'), 'มีช่อง Slot 0');
  assert(hotbarHtml.includes('data-slot-index="1"'), 'มีช่อง Slot 1');
  assert(hotbarHtml.includes('data-slot-index="2"'), 'มีช่อง Slot 2');
  assert(hotbarHtml.includes('data-slot-index="3"'), 'มีช่อง Slot 3');

  const emptyHotbarHtml = renderSkillHotbarHtml(null);
  assert(emptyHotbarHtml.includes('ช่องว่าง'), 'แสดงช่องว่างเมื่อไม่มีฮีโร่ที่พร้อมรบ');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์ Skill Hotbar รวม 4 ช่อง\n');

  // 【 28. ตรวจสอบการเรนเดอร์ปุ่มท่าไม้ตาย (Signature Cast Button) 】
  console.log('【 28. ตรวจสอบการเรนเดอร์ปุ่มท่าไม้ตาย (Signature Cast Button) 】');
  const heroReadySig: BattleFighterViewData = {
    ...activeHeroWithSp,
    gauge: 100,
    maxGauge: 100,
    signatureName: 'หมัดไก่เพลิงอัคคี',
    isKo: false,
  };
  const sigReadyHtml = renderSignatureCastButtonHtml(heroReadySig);
  assert(sigReadyHtml.includes('is-ready'), 'มีคลาส is-ready เมื่อเกจไม้ตายเต็ม 100%');
  assert(sigReadyHtml.includes('หมัดไก่เพลิงอัคคี'), 'แสดงชื่อท่าไม้ตายถูกต้อง');
  assert(!sigReadyHtml.includes('[Space]'), 'ไม่แสดงคีย์ลัด [Space] บนปุ่มท่าไม้ตาย');
  assert(sigReadyHtml.includes('100/100 (100%)'), 'แสดงตัวเลขเกจ 100%');
  assert(!sigReadyHtml.includes('disabled'), 'ปุ่มไม่ติดสถานะ disabled เมื่อเกจพร้อม');

  const heroChargingSig: BattleFighterViewData = {
    ...activeHeroWithSp,
    gauge: 45,
    maxGauge: 100,
    isKo: false,
  };
  const sigChargingHtml = renderSignatureCastButtonHtml(heroChargingSig);
  assert(sigChargingHtml.includes('charging'), 'มีคลาส charging เมื่อเกจยังไม่เต็ม');
  assert(sigChargingHtml.includes('disabled'), 'ปุ่มติดสถานะ disabled เมื่อเกจยังไม่เต็ม');
  assert(sigChargingHtml.includes('45/100 (45%)'), 'แสดงตัวเลขเกจ 45%');
  assert(!sigChargingHtml.includes('[Space]'), 'ไม่แสดงคีย์ลัด [Space] เมื่อเกจยังไม่เต็ม');

  const heroKoSig: BattleFighterViewData = {
    ...heroReadySig,
    isKo: true,
  };
  const sigKoHtml = renderSignatureCastButtonHtml(heroKoSig);
  assert(sigKoHtml.includes('is-ko'), 'มีคลาส is-ko เมื่อหมดสภาพ');
  assert(sigKoHtml.includes('disabled'), 'ปุ่ม disabled เมื่อตัวละครสลบ');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์ปุ่มท่าไม้ตาย\n');

  // 【 29. ตรวจสอบการเรนเดอร์ Area 5B: Bottom Skill Hotbar & Controls และปุ่มสลับตัว 1v1 】
  console.log('【 29. ตรวจสอบการเรนเดอร์ Area 5B: Bottom Skill Hotbar & Controls และปุ่มสลับตัว 1v1 】');
  const backupHero: BattleFighterViewData = {
    ...adapted2v2.party[1],
    isKo: false,
  };

  // โหมด 1v1 พร้อมสลับตัว
  const swapReadyHtml = renderSwapHeroButtonHtml(backupHero, '1v1_tag', 0, null);
  assert(swapReadyHtml.includes('btn-manual-swap-hero is-ready'), 'ปุ่มสลับตัวมีคลาส is-ready เมื่อพร้อมสลับ');
  assert(swapReadyHtml.includes(backupHero.name), 'แสดงชื่อตัวสำรองที่จะสลับ');

  // โหมด 1v1 ติดคูลดาวน์สลับตัว
  const swapCdHtml = renderSwapHeroButtonHtml(backupHero, '1v1_tag', 2, null);
  assert(swapCdHtml.includes('disabled'), 'ปุ่มสลับตัวติด disabled เมื่อติดคูลดาวน์');
  assert(swapCdHtml.includes('(2T)'), 'แสดงจำนวนเทิร์นคูลดาวน์คงเหลือ (2T)');

  // โหมด 2v2 Grid (ไม่ใช้ปุ่มสลับตัวแบบ 1v1)
  const swap2v2Html = renderSwapHeroButtonHtml(backupHero, '2v2_grid');
  assert(swap2v2Html === '', 'โหมด 2v2 ส่งคืนสตริงว่างสำหรับปุ่มสลับตัว 1v1');

  // ตรวจสอบโครงสร้างเต็มของ Bottom HUD (Option A: Hero | Signature | Enemy, ปิดหน้าต่างสกิลทั้งหมด)
  const sampleEnemy: BattleFighterViewData = {
    ...adapted2v2.enemies[0],
    level: 14,
    gauge: 75,
    isKo: false,
  };
  const bottomHudHtml = renderBattleBottomHudHtml(
    {
      activeHero: heroReadySig,
      backupHero,
      activeEnemy: sampleEnemy,
      enemyHeroes: [sampleEnemy],
      mode: '1v1_tag',
      swapCooldown: 0,
      winner: null,
    },
    battleViewState
  );
  assert(bottomHudHtml.includes('class="battle-bottom-hud"'), 'มีแท็กแม่ battle-bottom-hud');
  assert(bottomHudHtml.includes('option-a-layout'), 'มีแถบหลักจัดวางแบบ A (option-a-layout)');
  assert(bottomHudHtml.includes('id="bottom-hero-vital-pod"'), 'มีข้อมูลสัตว์เลี้ยงเราด้านล่าง (bottom-hero-vital-pod)');
  assert(bottomHudHtml.includes('class="signature-slot-container"'), 'มีกล่องใส่ปุ่มไม้ตายตรงกลาง');
  assert(bottomHudHtml.includes('id="bottom-enemy-vital-pod"'), 'มีข้อมูลศัตรูด้านล่าง (bottom-enemy-vital-pod)');
  assert(bottomHudHtml.includes(sampleEnemy.name) && bottomHudHtml.includes('Lv.14') && bottomHudHtml.includes('⚡75%'), 'แสดงชื่อ เลเวล และเกจไม้ตายศัตรูครบถ้วน');
  const heroPodIdx = bottomHudHtml.indexOf('id="bottom-hero-vital-pod"');
  const sigSlotIdx = bottomHudHtml.indexOf('class="signature-slot-container"');
  const enemyPodIdx = bottomHudHtml.indexOf('id="bottom-enemy-vital-pod"');
  assert(heroPodIdx < sigSlotIdx && sigSlotIdx < enemyPodIdx, 'Option A เรียงลำดับ [ข้อมูลสัตว์เลี้ยงเรา] -> [ปุ่มท่าไม้ตาย] -> [ข้อมูลศัตรู] ถูกต้อง');
  assert(!bottomHudHtml.includes('skill-hotbar-grid') && !bottomHudHtml.includes('skill-hotbar-container') && !bottomHudHtml.includes('skill-hotbar-slot'), 'ปิดการแสดงหน้าต่างสกิลด้านล่างออกทั้งหมดในโหมด 1v1');
  assert(bottomHudHtml.includes('id="chk-auto-battle"'), 'มีเช็กบ็อกซ์ Auto Battle');
  assert(bottomHudHtml.includes('id="chk-auto-cast-sig"'), 'มีเช็กบ็อกซ์ Auto-Cast ท่าไม้ตาย');
  assert(bottomHudHtml.includes('id="chk-pause-on-sig"'), 'มีเช็กบ็อกซ์ Pause on Sig Ready');
  console.log('  -> ผ่านการตรวจสอบการเรนเดอร์ Area 5B: Option A Bottom HUD (ไม่มีหน้าต่างสกิล)\n');

  // 【 29B. ตรวจสอบโหมด 2v2 Option A Bottom HUD (แสดงฝั่งเราครบ 2 ตัว + ศัตรูครบ 2 ตัวคู่กัน) 】
  console.log('【 29B. ตรวจสอบโหมด 2v2 Option A Bottom HUD (แสดงครบทั้ง 2 ฝั่งคู่กัน) 】');
  const dualHero1 = adapted2v2.party[0];
  const dualHero2 = adapted2v2.party[1];
  const dualEnemy1 = adapted2v2.enemies[0];
  const dualEnemy2 = adapted2v2.enemies[1];
  const bottom2v2HudHtml = renderBattleBottomHudHtml(
    {
      activeHero: dualHero1,
      backupHero: dualHero2,
      partyHeroes: adapted2v2.party,
      activeEnemy: dualEnemy1,
      enemyHeroes: adapted2v2.enemies,
      activeFighterId: dualHero2.id,
      mode: '2v2_grid',
      winner: null,
    },
    battleViewState
  );
  assert(bottom2v2HudHtml.includes('mode-2v2-dual'), 'Bottom HUD โหมด 2v2 มีคลาส mode-2v2-dual');
  assert(bottom2v2HudHtml.includes('bottom-hud-dual-roster'), 'มี Wrapper แถวคู่ bottom-hud-dual-roster');
  assert((bottom2v2HudHtml.match(/is-compact-row/g) || []).length === 2, 'เรนเดอร์แถวฮีโร่-ศัตรูแบบกระชับครบ 2 แถว');
  assert(bottom2v2HudHtml.includes(dualHero1.name) && bottom2v2HudHtml.includes(dualHero2.name), 'แสดงข้อมูลสัตว์เลี้ยงฝั่งเราครบทั้ง 2 ตัว');
  assert(bottom2v2HudHtml.includes(dualEnemy1.name) && bottom2v2HudHtml.includes(dualEnemy2.name), 'แสดงข้อมูลศัตรูครบทั้ง 2 ตัวคู่กัน');
  assert(bottom2v2HudHtml.includes(`id="bottom-hero-vital-pod"`), 'ตัวแรกฝั่งเราใช้ ID bottom-hero-vital-pod หลัก');
  assert(bottom2v2HudHtml.includes(`id="bottom-hero-vital-pod-${dualHero2.id}"`), 'ตัวที่สองฝั่งเรามี ID Vital Pod เฉพาะตัวไม่ซ้ำกัน');
  assert(bottom2v2HudHtml.includes(`id="bottom-enemy-vital-pod"`), 'ศัตรูตัวแรกใช้ ID bottom-enemy-vital-pod หลัก');
  assert(bottom2v2HudHtml.includes(`id="bottom-enemy-vital-pod-${dualEnemy2.id}"`), 'ศัตรูตัวที่สองมี ID Enemy Vital Pod เฉพาะตัวไม่ซ้ำกัน');
  assert(!bottom2v2HudHtml.includes('skill-hotbar-grid') && !bottom2v2HudHtml.includes('skill-hotbar-container'), 'โหมด 2v2 ปิดหน้าต่างสกิลด้านล่างออกทั้งหมด');
  assert(bottom2v2HudHtml.includes(`id="btn-manual-sig-cast-${dualHero2.id}"`), 'ตัวที่สองมีปุ่มท่าไม้ตาย ID เฉพาะตัวไม่ซ้ำกัน');
  assert(bottom2v2HudHtml.includes('is-acting-now'), 'ไฮไลต์แถวของตัวที่กำลังเป็นเทิร์นแอ็กชัน');
  assert(bottom2v2HudHtml.includes('is-compact'), 'ใช้สไตล์ขนาดกระชับ (is-compact) ใน Pod และปุ่มไม้ตาย');

  // ตรวจสอบการส่งต่อเลเวลจริงจาก BattleSession & TeamBattleSession เข้าสู่ Snapshot และ UI
  const lvTest1v1 = new BattleSession(['queen_ant'], ['queen_bee'], { teamALevels: [17], teamBLevels: [22] });
  const adaptedLv1v1 = adapt1v1BattleData(lvTest1v1, lvTest1v1.captureSnapshot());
  assert(adaptedLv1v1.party[0].level === 17 && adaptedLv1v1.enemies[0].level === 22, '1v1 Snapshot ส่งต่อเลเวลจริง (17 vs 22) เข้าสู่ป้ายวงกลมและ Bottom HUD');
  const lvTest2v2 = new TeamBattleSession(['behemoth', 'queen_ant'], ['xuanwu', 'queen_bee'], { teamALevels: [12, 15], teamBLevels: [18, 20] });
  const adaptedLv2v2 = adapt2v2BattleData(lvTest2v2, lvTest2v2.captureSnapshot());
  assert(
    adaptedLv2v2.party[0].level === 12 &&
      adaptedLv2v2.party[1].level === 15 &&
      adaptedLv2v2.enemies[0].level === 18 &&
      adaptedLv2v2.enemies[1].level === 20,
    '2v2 Snapshot ส่งต่อเลเวลจริงครบทั้ง 4 ตัว (12, 15 vs 18, 20)'
  );
  console.log('  -> ผ่านการตรวจสอบโหมด 2v2 Option A Bottom HUD และ Level Propagation 100%\n');

  // 【 30. ตรวจสอบการผูกเหตุการณ์ Area 5B (Event Binding) 】
  console.log('【 30. ตรวจสอบการผูกเหตุการณ์ Area 5B (Event Binding) 】');
  const bottomHudEvents: Record<string, Function[]> = {};
  const mockBottomContainer: any = {
    querySelector: (selector: string) => {
      if (selector === '#chk-auto-battle') {
        return {
          checked: false,
          addEventListener: (_type: string, cb: Function) => {
            bottomHudEvents['chk_auto_battle'] = [cb];
          },
        };
      }
      if (selector === '#chk-auto-cast-sig') {
        return {
          checked: false,
          addEventListener: (_type: string, cb: Function) => {
            bottomHudEvents['chk_auto_cast_sig'] = [cb];
          },
        };
      }
      if (selector === '#chk-pause-on-sig') {
        return {
          checked: true,
          addEventListener: (_type: string, cb: Function) => {
            bottomHudEvents['chk_pause_on_sig'] = [cb];
          },
        };
      }
      return {
        addEventListener: (_type: string, cb: Function) => {
          bottomHudEvents[selector] = [cb];
        },
      };
    },
    querySelectorAll: (selector: string) => {
      if (selector === '.skill-hotbar-slot') {
        return [
          {
            dataset: { skillId: 'fire_s', slotIndex: '0' },
            addEventListener: (_type: string, cb: Function) => {
              bottomHudEvents['slot_0'] = [cb];
            },
          },
        ];
      }
      return [];
    },
  };

  let clickedSkillId = '';
  let clickedSlotIdx = -1;
  let castSigCalled = false;
  let swapHeroCalled = false;
  let toggledAutoVal: boolean | null = null;
  let toggledSigVal: boolean | null = null;
  let toggledPauseVal: boolean | null = null;

  bindBattleBottomHudEvents(mockBottomContainer, {
    onSkillSlotClick: (id, idx) => {
      clickedSkillId = id;
      clickedSlotIdx = idx;
    },
    onCastSignature: () => {
      castSigCalled = true;
    },
    onSwapHero: () => {
      swapHeroCalled = true;
    },
    onToggleAutoBattle: enabled => {
      toggledAutoVal = enabled;
    },
    onToggleAutoCastSig: enabled => {
      toggledSigVal = enabled;
    },
    onTogglePauseOnSigReady: enabled => {
      toggledPauseVal = enabled;
    },
  });

  // 1. จำลองการคลิกช่องสกิล
  bottomHudEvents['slot_0']?.[0]?.({ stopPropagation: () => {} });
  assert(clickedSkillId === 'fire_s', 'ส่งรหัสสกิล fire_s เมื่อคลิกช่อง');
  assert(clickedSlotIdx === 0, 'ส่งดัชนีช่อง 0 เมื่อคลิก');

  // 2. จำลองการคลิกปุ่มไม้ตาย
  bottomHudEvents['#btn-manual-sig-cast']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(castSigCalled), 'เรียก onCastSignature เมื่อคลิกปุ่มไม้ตาย');

  // 3. จำลองการคลิกปุ่มสลับตัว
  bottomHudEvents['#btn-manual-swap-hero']?.[0]?.({ stopPropagation: () => {} });
  assert(Boolean(swapHeroCalled), 'เรียก onSwapHero เมื่อคลิกปุ่มสลับตัว');

  // 4. จำลองการสลับเช็กบ็อกซ์ Auto Battle
  bottomHudEvents['chk_auto_battle']?.[0]?.({ stopPropagation: () => {} });
  assert(toggledAutoVal === false, 'สลับค่า Auto Battle ผ่าน onToggleAutoBattle');
  assert(battleViewState.autoBattle === false, 'อัปเดต autoBattle ใน battleViewState');

  // 5. จำลองการสลับเช็กบ็อกซ์ Auto Cast Sig
  bottomHudEvents['chk_auto_cast_sig']?.[0]?.({ stopPropagation: () => {} });
  assert(toggledSigVal === false, 'สลับค่า Auto Cast Sig ผ่าน onToggleAutoCastSig');
  assert(battleViewState.autoCastSig === false, 'อัปเดต autoCastSig ใน battleViewState');

  // 6. จำลองการสลับเช็กบ็อกซ์ Pause on Sig Ready
  bottomHudEvents['chk_pause_on_sig']?.[0]?.({ stopPropagation: () => {} });
  assert(toggledPauseVal === true, 'สลับค่า Pause on Sig Ready ผ่าน onTogglePauseOnSigReady');
  assert(battleViewState.pauseOnSigReady === true, 'อัปเดต pauseOnSigReady ใน battleViewState');
  console.log('  -> ผ่านการตรวจสอบการผูกเหตุการณ์ Area 5B\n');

  // ==========================================
  // 31. ตรวจสอบการแสดงสกิล Hotbar ตรงตามสกิลจริงที่สัตว์มี (ไม่ถูกแทนที่ด้วย defaultSkills 4 สกิล)
  // ==========================================
  console.log('【 31. ตรวจสอบการแสดงผล Skill Hotbar ตรงตามสกิลจริงที่สัตว์มี (Actual Equipped Skills) 】');

  // 31.1 จำลองสร้างควาย (buffalo) ที่มีเพียงสกิลเดียว ['earth_s']
  const buffaloCustom = createFighter('buffalo', ['earth_s'], 1, 1);
  assert(buffaloCustom.skillSlots.length === 1, `ควายมีสกิลติดตั้งเพียง 1 สกิลตามจริง (พบ ${buffaloCustom.skillSlots.length} สกิล)`);
  assert(buffaloCustom.skillSlots[0] === 'earth_s', 'สกิลช่องที่ 1 คือ earth_s (ก้อนหินถล่ม)');
  assert(!buffaloCustom.skillSlots.includes('earth_l'), 'ไม่พบ earth_l (แผ่นดินไหว) จาก defaultSkills เดิม');
  assert(!buffaloCustom.skillSlots.includes('medical_m1'), 'ไม่พบ medical_m1 (เข็มทิพย์ถอนพิษ) จาก defaultSkills เดิม');
  assert(!buffaloCustom.skillSlots.includes('medical_s'), 'ไม่พบ medical_s (สมุนไพรพันแผล) จาก defaultSkills เดิม');

  // 31.2 จำลองการต่อสู้ BattleSession และแปลงข้อมูลผ่าน adapt1v1BattleData
  const buffaloSession = new BattleSession(['buffalo'], ['cat'], {
    customSkillsA: [['earth_s']],
    customSkillsB: [['wind_s']],
  });
  const adaptedBuffalo = adapt1v1BattleData(buffaloSession, buffaloSession.captureSnapshot());
  const activeBuffaloView = adaptedBuffalo.party[0];
  assert(activeBuffaloView.skillSlots.length === 1, 'ข้อมูล View ของควายมี skillSlots เพียง 1 สกิล');

  // 31.3 เรนเดอร์ Skill Hotbar
  const hotbarBuffaloHtml = renderSkillHotbarHtml(activeBuffaloView);
  assert(hotbarBuffaloHtml.includes('data-skill-id="earth_s"'), 'ช่องที่ 1 เรนเดอร์ earth_s ถูกต้อง');
  assert(hotbarBuffaloHtml.includes('ก้อนหินถล่ม'), 'แสดงชื่อก้อนหินถล่ม');

  // ช่อง 2, 3, 4 ต้องแสดงเป็นช่องว่าง ไม่แสดงสกิลเก่า
  const emptyMatches = hotbarBuffaloHtml.match(/is-empty/g);
  assert(Boolean(emptyMatches && emptyMatches.length === 3), `ช่องที่ 2, 3, 4 เรนเดอร์เป็นช่องว่างครบทั้ง 3 ช่อง (พบ ${emptyMatches?.length} ช่องว่าง)`);
  assert(!hotbarBuffaloHtml.includes('แผ่นดินไหว'), 'ไม่แสดงแผ่นดินไหวบน Hotbar');
  assert(!hotbarBuffaloHtml.includes('เข็มทิพย์ถอนพิษ'), 'ไม่แสดงเข็มทิพย์ถอนพิษบน Hotbar');
  assert(!hotbarBuffaloHtml.includes('สมุนไพรพันแผล'), 'ไม่แสดงสมุนไพรพันแผลบน Hotbar');
  console.log('  -> ผ่านการตรวจสอบการแสดงผลสกิล Hotbar ตรงตามสกิลจริงที่สัตว์มี\n');

  // ==========================================
  // 32. ตรวจสอบระบบ Combat Visual FX & Action Animation Helpers (Step 2)
  // ==========================================
  console.log('【 32. ตรวจสอบระบบ Combat Visual FX & Action Animation Helpers (Step 2) 】');

  // 32.1 ทดสอบ getCastAuraClassForElement ครบทั้ง 12 ธาตุ
  const elemTests: [string, string][] = [
    ['fire', 'cast-aura-fire'],
    ['water', 'cast-aura-water'],
    ['wind', 'cast-aura-wind'],
    ['lightning', 'cast-aura-lightning'],
    ['electric', 'cast-aura-lightning'],
    ['ice', 'cast-aura-ice'],
    ['earth', 'cast-aura-earth'],
    ['plant', 'cast-aura-plant'],
    ['poison', 'cast-aura-poison'],
    ['dark', 'cast-aura-dark'],
    ['light', 'cast-aura-light'],
    ['psychic', 'cast-aura-psychic'],
    ['neutral', 'cast-aura-neutral'],
    ['unknown_elem', 'cast-aura-neutral'],
  ];

  for (const [elem, expected] of elemTests) {
    const cls = getCastAuraClassForElement(elem);
    assert(cls === expected, `ธาตุ ${elem} ได้รับคลาส Cast Aura ${expected}`);
  }
  console.log('  -> ผ่านการตรวจสอบ Cast Aura Class ครบทั้ง 12 ธาตุ');

  // 32.2 ทดสอบ getCombatFxClassForStatus ครบทั้ง 12 สถานะ CC
  const ccTests: [string, string][] = [
    ['burn', 'fx-burn-flame'],
    ['freeze', 'fx-freeze-ice'],
    ['stun', 'fx-stun-stars'],
    ['sleep', 'fx-sleep-bubble'],
    ['poison', 'fx-poison-drip'],
    ['bleed', 'fx-bleed-slash'],
    ['confuse', 'fx-confusion-ring'],
    ['confusion', 'fx-confusion-ring'],
    ['petrify', 'fx-petrify-stone'],
    ['stone_curse', 'fx-petrify-stone'],
    ['shield', 'fx-shield-barrier'],
    ['silence', 'fx-silence-chain'],
    ['taunt', 'fx-taunt-rage'],
    ['blind', 'fx-blind-smoke'],
  ];

  for (const [cc, expected] of ccTests) {
    const fx = getCombatFxClassForStatus(cc);
    assert(fx === expected, `สถานะ CC ${cc} ได้รับคลาส FX ${expected}`);
  }
  assert(getCombatFxClassForStatus('unknown_status') === null, 'สถานะที่ไม่รู้จักคืนค่า null ถูกต้อง');
  console.log('  -> ผ่านการตรวจสอบ CC FX Class ครบทั้ง 12 ประเภท');

  // 32.3 ทดสอบ Trigger Helpers ด้วย Mock Element
  const createMockUnitBox = (id: string) => {
    const classes = new Set<string>();
    const attrs = new Map<string, string>();
    return {
      id,
      offsetWidth: 120,
      classList: {
        add: (...c: string[]) => c.forEach(x => classes.add(x)),
        remove: (...c: string[]) => c.forEach(x => classes.delete(x)),
        contains: (c: string) => classes.has(c),
      },
      setAttribute: (k: string, v: string) => attrs.set(k, v),
      getAttribute: (k: string) => attrs.get(k) ?? null,
      removeAttribute: (k: string) => attrs.delete(k),
      querySelector: (_sel: string) => null,
    } as any;
  };

  const mockBox = createMockUnitBox('box-unit-A');

  // ทดสอบ triggerCastWindup
  triggerCastWindup(mockBox, 'fire');
  assert(mockBox.classList.contains('cast-windup-aura'), 'triggerCastWindup เพิ่มคลาส cast-windup-aura');
  assert(mockBox.classList.contains('cast-aura-fire'), 'triggerCastWindup เพิ่มคลาส cast-aura-fire');

  // ทดสอบ triggerBuffWave
  triggerBuffWave(mockBox);
  assert(mockBox.classList.contains('fx-buff-rise'), 'triggerBuffWave เพิ่มคลาส fx-buff-rise');

  // ทดสอบ triggerDebuffWave
  triggerDebuffWave(mockBox);
  assert(mockBox.classList.contains('fx-debuff-fall'), 'triggerDebuffWave เพิ่มคลาส fx-debuff-fall');

  // ทดสอบ triggerHealGlow
  triggerHealGlow(mockBox);
  assert(mockBox.classList.contains('fx-heal-glow'), 'triggerHealGlow เพิ่มคลาส fx-heal-glow');

  // ทดสอบ triggerShieldShatter
  triggerShieldShatter(mockBox);
  assert(mockBox.classList.contains('shield-shatter'), 'triggerShieldShatter เพิ่มคลาส shield-shatter');

  // ทดสอบ triggerHeavyCritShake
  const mockStage = createMockUnitBox('arena-stage');
  triggerHeavyCritShake(mockStage);
  assert(mockStage.classList.contains('heavy-crit-shake'), 'triggerHeavyCritShake เพิ่มคลาส heavy-crit-shake บน arena-stage');

  console.log('  -> ผ่านการตรวจสอบ Animation Trigger Helpers ทั้งหมด\n');

  // 【 33. ตรวจสอบระบบ Canvas 2D + GPU Composite Particle Engine & Layering 】
  console.log('【 33. ตรวจสอบระบบ Canvas 2D + GPU Composite Particle Engine & Layering 】');
  const arenaCanvasTestHtml = renderBattleArenaHtml({
    mode: '1v1_tag',
    party: adapted1v1.party,
    enemies: adapted1v1.enemies,
    activeFighterId: adapted1v1.party[0]?.id,
  }, battleViewState);

  assert(arenaCanvasTestHtml.includes('<canvas id="arena-combat-canvas" class="arena-combat-canvas"></canvas>'), 'Arena Stage บรรจุแท็ก Canvas id="arena-combat-canvas"');
  assert(arenaCanvasTestHtml.indexOf('arena-combat-canvas') > arenaCanvasTestHtml.indexOf('arena-background-scenery'), 'Canvas วางอยู่ถัดจากฉากหลัง Scenery');
  assert(arenaCanvasTestHtml.indexOf('arena-combat-canvas') < arenaCanvasTestHtml.indexOf('arena-floating-layer'), 'Canvas วางอยู่ใต้ Floating Combat Layer เพื่อให้ตัวเลขลอยอ่านง่ายเสมอ');

  // ตรวจสอบอินสแตนซ์ Controller และความปลอดภัยใน Node.js CLI
  assert(arenaCanvas instanceof ArenaCanvasController, 'arenaCanvas เป็น instance ของ ArenaCanvasController');
  const initResultInNode = arenaCanvas.init('arena-stage');
  assert(initResultInNode === false, 'arenaCanvas.init ส่งคืน false ปลอดภัยเมื่อรันใน Node.js โดยไม่โยนข้อผิดพลาด');

  // ตรวจสอบ Palette สีธาตุ Canvas ครบ 12 ธาตุ
  const requiredElements = ['fire', 'water', 'wind', 'lightning', 'electric', 'ice', 'earth', 'plant', 'poison', 'dark', 'light', 'psychic', 'neutral'];
  for (const elId of requiredElements) {
    const elColors = ELEMENT_CANVAS_COLORS[elId];
    assert(Boolean(elColors), `พบชุดสี Canvas สำหรับธาตุ ${elId}`);
    assert(Boolean(elColors.primary && elColors.secondary && elColors.glow), `ธาตุ ${elId} มี primary, secondary, glow ครบถ้วน`);
  }

  // ตรวจสอบการเรียกใช้เมธอดสร้างเอฟเฟกต์ (Graceful execution when canvas/DOM absent)
  arenaCanvas.triggerScreenFlash('#ffeb3b', 0.35);
  arenaCanvas.spawnElementalAura('A', 'fire', 700);
  arenaCanvas.spawnSlashBurst('A', 'B', { isCrit: true, element: 'fire' });
  arenaCanvas.spawnHitSpark('B', 'crit', 'fire');
  arenaCanvas.spawnBuffParticles('A', 'heal');
  arenaCanvas.spawnBuffParticles('A', 'shield');
  arenaCanvas.spawnBuffParticles('A', 'sp');
  arenaCanvas.spawnBuffParticles('A', 'cleanse');
  arenaCanvas.spawnDebuffParticles('B', 'stun');
  arenaCanvas.spawnDebuffParticles('B', 'freeze');
  arenaCanvas.spawnDebuffParticles('B', 'burn');
  arenaCanvas.spawnDebuffParticles('B', 'poison');
  arenaCanvas.clearAllParticles();
  arenaCanvas.stop();
  console.log('  ✓ Particle Engine เมธอดทั้งหมดรันได้อย่างปลอดภัยและล้างทรัพยากรเรียบร้อย');
  console.log('  -> ผ่านการตรวจสอบระบบ Canvas 2D + GPU Composite Particle Engine\n');

  // 【 34. ตรวจสอบระบบขนาดสัตว์เลี้ยง (Pet Size System: S / M / L) 】
  console.log('【 34. ตรวจสอบระบบขนาดสัตว์เลี้ยง (Pet Size System: S / M / L) 】');

  // 34.1 ตรวจสอบสัตว์ทั้งหมดใน heroes.json (ปัจจุบัน 241 ตัว) ต้องมีขนาดกำกับถูกต้องครบถ้วน
  const allHeroes = (heroesData as any).heroes as Array<{ id: string; name: string; size: AnimalSize }>;
  assert(allHeroes.length >= 241, `พบสัตว์เลี้ยงครบถ้วนใน heroes.json (${allHeroes.length} ตัว >= 241 ตัว)`);

  const sizeCounts: Record<string, number> = { S: 0, M: 0, L: 0, invalid: 0 };
  for (const h of allHeroes) {
    if (h.size === 'S' || h.size === 'M' || h.size === 'L') {
      sizeCounts[h.size]++;
    } else {
      sizeCounts.invalid++;
    }
  }

  assert(sizeCounts.invalid === 0, 'สัตว์เลี้ยงทุกตัวต้องมีขนาด S, M หรือ L อย่างถูกต้อง (invalid = 0)');
  assert(sizeCounts.S > 0 && sizeCounts.M > 0 && sizeCounts.L > 0, `ขนาดสัตว์เลี้ยงกระจายตัวอย่างสมดุล (S: ${sizeCounts.S}, M: ${sizeCounts.M}, L: ${sizeCounts.L})`);
  console.log(`  ✓ สัดส่วนขนาดสัตว์: เล็ก(S) = ${sizeCounts.S} ตัว, กลาง(M) = ${sizeCounts.M} ตัว, ใหญ่(L) = ${sizeCounts.L} ตัว`);

  // 34.2 ตรวจสอบฟังก์ชัน getSizeInfo และการ fallback
  const sizeInfoS = getSizeInfo('S');
  const sizeInfoM = getSizeInfo('M');
  const sizeInfoL = getSizeInfo('L');
  const sizeInfoFallback = getSizeInfo(null);

  assert(sizeInfoS.size === 'S' && sizeInfoS.icon === '🔹' && sizeInfoS.label.includes('S'), 'getSizeInfo S ถูกต้อง');
  assert(sizeInfoM.size === 'M' && sizeInfoM.icon === '🔸' && sizeInfoM.label.includes('M'), 'getSizeInfo M ถูกต้อง');
  assert(sizeInfoL.size === 'L' && sizeInfoL.icon === '🔺' && sizeInfoL.label.includes('L'), 'getSizeInfo L ถูกต้อง');
  assert(sizeInfoFallback.size === 'M', 'getSizeInfo คืนค่า fallback เป็น M เมื่อส่งค่า null');

  // 34.3 ตรวจสอบ calculateSizeDamageModifier
  const modDefault = calculateSizeDamageModifier('M', 'M');
  assert(modDefault === 1.0, 'ตัวคูณความเสียหายปกติคือ 1.0');

  const modBonus = calculateSizeDamageModifier('S', 'L', { targetSize: 'L', multiplier: 1.30 });
  assert(modBonus === 1.30, 'ตัวคูณเมื่อมีโบนัสโจมตีสัตว์ขนาดใหญ่ได้ 1.30');

  // 34.4 ตรวจสอบ Battle UI Adapters & Rendering
  assert(adapted1v1.party[0]?.size !== undefined, 'adapted1v1 party member มี property size');
  assert(adapted1v1.enemies[0]?.size !== undefined, 'adapted1v1 enemy member มี property size');
  assert(adapted2v2.party[0]?.size !== undefined, 'adapted2v2 party member มี property size');

  // 34.5 ตรวจสอบ Target Info Panel มี Size Tag
  const targetWithL: BattleFighterViewData = {
    ...adapted1v1.enemies[0],
    size: 'L',
  };
  const targetPanelHtml = renderTargetInfoPanelHtml(targetWithL, adapted1v1.party[0], battleViewState);
  assert(targetPanelHtml.includes('target-size-tag size-l'), 'Target Info Panel มีแท็ก target-size-tag size-l');
  assert(targetPanelHtml.includes('🔺'), 'Target Info Panel มีไอคอนขนาด 🔺');

  // 34.6 ตรวจสอบ Party Member Card มี Size Tag
  const partyCardHtml = renderPartyMemberCardHtml(targetWithL, false);
  assert(partyCardHtml.includes('card-size-badge size-l'), 'Party Member Card มีคลาส card-size-badge size-l');

  // 34.7 ตรวจสอบ Arena Unit Box มี class unit-size-* และ mini badge
  const arenaUnitHtml = renderArenaUnitHtml(targetWithL, { isBackup: false });
  assert(arenaUnitHtml.includes('unit-size-l'), 'Arena Unit Box มีคลาส unit-size-l');
  assert(arenaUnitHtml.includes('unit-size-mini-badge size-l'), 'Arena Unit Box มีป้าย unit-size-mini-badge size-l');

  console.log('  -> ผ่านการทดสอบ Pet Size System (S / M / L) ครบถ้วนทุกจุด\n');

  // ==========================================
  // 35. ตรวจสอบการคงแสดงตัวละครล่าสุดที่ตาย (ไม่เด้งกลับไปตัวแรกที่ตายก่อนหน้า) และหัวกะโหลก KO
  // ==========================================
  console.log('【 35. ตรวจสอบ 1v1 Arena KO Fallback (ไม่สลับกลับไปตัวแรกที่ตายก่อนหน้า) 】');

  const firstDeadEnemy: BattleFighterViewData = {
    ...adapted1v1.enemies[0],
    id: 'enemy_first_dead',
    name: 'ศัตรูตัวแรกที่ตายก่อน',
    hp: 0,
    isKo: true,
    isActive: false,
    isBackup: true,
  };
  const lastDeadEnemy: BattleFighterViewData = {
    ...(adapted1v1.enemies[1] || adapted1v1.enemies[0]),
    id: 'enemy_last_dead',
    name: 'ศัตรูตัวสุดท้าย',
    hp: 0,
    isKo: true,
    isActive: true,
    isBackup: false,
  };
  const firstDeadPlayer: BattleFighterViewData = {
    ...adapted1v1.party[0],
    id: 'player_first_dead',
    name: 'ฮีโร่ตัวแรกที่ตายก่อน',
    hp: 0,
    isKo: true,
    isActive: false,
    isBackup: true,
  };
  const lastDeadPlayer: BattleFighterViewData = {
    ...(adapted1v1.party[1] || adapted1v1.party[0]),
    id: 'player_last_dead',
    name: 'ฮีโร่ตัวสุดท้าย',
    hp: 0,
    isKo: true,
    isActive: true,
    isBackup: false,
  };

  const finalKoArenaHtml = render1v1ArenaHtml([firstDeadPlayer, lastDeadPlayer], [firstDeadEnemy, lastDeadEnemy]);
  assert(finalKoArenaHtml.includes('data-fighter-id="enemy_last_dead"'), 'เมื่อศัตรูตัวสุดท้ายตายต้องคงแสดงศัตรูตัวสุดท้าย (ไม่กลับไปแสดงตัวแรก)');
  assert(!finalKoArenaHtml.includes('data-fighter-id="enemy_first_dead"'), 'ต้องไม่ย้อนกลับไปแสดงศัตรูตัวแรกที่ตายก่อนหน้า');
  assert(finalKoArenaHtml.includes('data-fighter-id="player_last_dead"'), 'ฝั่งผู้เล่นเมื่อตัวสุดท้ายตายต้องคงแสดงฮีโร่ตัวสุดท้ายเช่นกัน');
  assert(!finalKoArenaHtml.includes('data-fighter-id="player_first_dead"'), 'ฝั่งผู้เล่นต้องไม่ย้อนกลับไปแสดงฮีโร่ตัวแรกที่ตายก่อนหน้า');
  assert(!finalKoArenaHtml.includes('unit-backup-pill'), 'ตัวสุดท้ายที่ตายในสนามต้องไม่แสดงป้ายสำรอง (🔄 สำรอง)');
  assert(finalKoArenaHtml.includes('class="ko-skull-stamp" aria-label="พ่ายแพ้">💀</span>'), 'ต้องเรนเดอร์หัวกะโหลก .ko-skull-stamp ภายในกรอบตัวละครเมื่อตาย');
  console.log('  -> ผ่านการตรวจสอบการคงแสดงตัวละครล่าสุดที่ตายและป้ายหัวกะโหลก 100%\n');

  // ==========================================
  // 36. ตรวจสอบฉากหลังประกอบสนามต่อสู้ตามบทที่ 1 และบทที่ 2
  // ==========================================
  console.log('【 36. ตรวจสอบฉากหลังประกอบสนามต่อสู้ตามบท (Chapter 1 & Chapter 2 Backgrounds) 】');

  assert(resolveArenaChapter({ stageId: 'stage_1_1' }) === 1, 'ด่าน stage_1_1 ระบุเป็นบทที่ 1');
  assert(resolveArenaChapter({ stageId: 'stage_2_1' }) === 2, 'ด่าน stage_2_1 ระบุเป็นบทที่ 2');
  assert(resolveArenaChapter({ stageId: 'stage_2_10' }) === 2, 'ด่าน stage_2_10 ระบุเป็นบทที่ 2');
  assert(resolveArenaChapter({ stageId: null }) === 1, 'โหมด Sandbox (stageId = null) ใช้ฉากบทที่ 1 เป็นค่าเริ่มต้น');

  assert(
    getArenaBackgroundUrl(1) === '/assets/backgrounds/chapter1_primordial_rainforest.webp',
    'บทที่ 1 ชี้ไปยังไฟล์ฉากป่าฝนต้นกำเนิดวิญญาณ'
  );
  assert(
    getArenaBackgroundUrl(2) === '/assets/backgrounds/chapter2_abyssal_ocean.webp',
    'บทที่ 2 ชี้ไปยังไฟล์ฉากห้วงสมุทรครามไร้ก้นบึ้ง'
  );

  const ch1ArenaHtml = renderBattleArenaHtml({
    mode: '1v1_tag',
    party: adapted1v1.party,
    enemies: adapted1v1.enemies,
    activeFighterId: adapted1v1.party[0]?.id,
    stageId: 'stage_1_5',
  }, battleViewState);
  assert(ch1ArenaHtml.includes('data-chapter="1"'), 'เวทีต่อสู้บทที่ 1 มีแอตทริบิวต์ data-chapter="1"');
  assert(
    ch1ArenaHtml.includes('class="arena-background-scenery chapter-1" data-bg="/assets/backgrounds/chapter1_primordial_rainforest.webp"'),
    'เวทีต่อสู้บทที่ 1 ใช้เลเยอร์ฉากหลัง chapter-1 พร้อมพาธภาพบทที่ 1'
  );

  const ch2ArenaHtml = renderBattleArenaHtml({
    mode: '1v1_tag',
    party: adapted1v1.party,
    enemies: adapted1v1.enemies,
    activeFighterId: adapted1v1.party[0]?.id,
    stageId: 'stage_2_10',
  }, battleViewState);
  assert(ch2ArenaHtml.includes('data-chapter="2"'), 'เวทีต่อสู้บทที่ 2 มีแอตทริบิวต์ data-chapter="2"');
  assert(
    ch2ArenaHtml.includes('class="arena-background-scenery chapter-2" data-bg="/assets/backgrounds/chapter2_abyssal_ocean.webp"'),
    'เวทีต่อสู้บทที่ 2 ใช้เลเยอร์ฉากหลัง chapter-2 พร้อมพาธภาพบทที่ 2'
  );

  const ch2ViaLayoutHtml = renderBattleViewHtml({
    stageTitle: 'ศึกด่าน 2-1: แนวปะการังต้องสาป',
    roundOrTurn: 1,
    party: adapted1v1.party,
    enemies: adapted1v1.enemies,
    logs: [],
    mode: '1v1_tag',
    chapter: 2,
    stageId: 'stage_2_1',
  }, { ...battleViewState, activeStageId: 'stage_2_1', battleSource: 'campaign' });
  assert(ch2ViaLayoutHtml.includes('arena-background-scenery chapter-2'), 'renderBattleViewHtml ส่งต่อฉากหลังบทที่ 2 ครบถ้วน');

  // ตรวจสอบฉากหลังบทที่ 3 (ภูเขาไฟ) + สไปรต์ศัตรูใหม่ทั้ง 7 ตัว + อิโมจิสำรอง
  assert(resolveArenaChapter({ stageId: 'stage_3_1' }) === 3, 'ด่าน stage_3_1 ระบุเป็นบทที่ 3');
  assert(resolveArenaChapter({ stageId: 'stage_3_10' }) === 3, 'ด่าน stage_3_10 ระบุเป็นบทที่ 3');
  assert(
    getArenaBackgroundUrl(3) === '/assets/backgrounds/chapter3_volcanic_caldera.webp',
    'บทที่ 3 ชี้ไปยังไฟล์ฉากหุบเขาภูเขาไฟอัคนีพิโรธ'
  );

  const ch3BgFile = path.resolve(process.cwd(), 'public', 'assets', 'backgrounds', 'chapter3_volcanic_caldera.webp');
  assert(fs.existsSync(ch3BgFile), 'มีไฟล์ภาพฉากหลัง chapter3_volcanic_caldera.webp อยู่ใน public/assets/backgrounds/');

  const ch3ArenaHtml = renderBattleArenaHtml({
    mode: '2v2_grid',
    party: adapted2v2.party,
    enemies: adapted2v2.enemies,
    activeFighterId: adapted2v2.party[0]?.id,
    stageId: 'stage_3_10',
  }, battleViewState);
  assert(ch3ArenaHtml.includes('data-chapter="3"'), 'เวทีต่อสู้บทที่ 3 มีแอตทริบิวต์ data-chapter="3"');
  assert(
    ch3ArenaHtml.includes('class="arena-background-scenery chapter-3" data-bg="/assets/backgrounds/chapter3_volcanic_caldera.webp"'),
    'เวทีต่อสู้บทที่ 3 ใช้เลเยอร์ฉากหลัง chapter-3 พร้อมพาธภาพบทที่ 3'
  );
  assert(
    ch3ArenaHtml.includes('--arena-bg-url: url(\'/assets/backgrounds/chapter3_volcanic_caldera.webp\')'),
    'เวทีต่อสู้บทที่ 3 ส่งตัวแปร CSS --arena-bg-url สำหรับแสดงภาพพื้นหลังจริง'
  );

  const ch3ViaLayoutHtml = renderBattleViewHtml({
    stageTitle: 'ศึกด่าน 3-10: แกนกลางภูเขาไฟ ปราการเสวียนอู๋',
    roundOrTurn: 1,
    party: adapted2v2.party,
    enemies: adapted2v2.enemies,
    logs: [],
    mode: '2v2_grid',
    chapter: 3,
    stageId: 'stage_3_10',
  }, { ...battleViewState, activeStageId: 'stage_3_10', battleSource: 'campaign' });
  assert(ch3ViaLayoutHtml.includes('arena-background-scenery chapter-3'), 'renderBattleViewHtml ส่งต่อฉากหลังบทที่ 3 ครบถ้วน');

  const ch3EnemySpriteIds = [
    'ember_beetle',
    'magma_ooze',
    'cinder_bat',
    'basalt_forge_golem',
    'pyre_wisp',
    'lava_scorpion',
    'obsidian_warden',
    'xuanwu',
  ];
  for (const sid of ch3EnemySpriteIds) {
    assert(ACTIVE_SPRITE_IDS.has(sid), `Manifest มีรายการสไปรต์ของศัตรูบทที่ 3: ${sid}`);
    const set = PET_SPRITE_REGISTRY[sid];
    assert(Boolean(set?.idle && set?.attack && set?.hit), `PET_SPRITE_REGISTRY ลงทะเบียนครบ idle/attack/hit ของ ${sid}`);
    for (const pose of ['idle', 'attack', 'hit'] as const) {
      const spriteDiskPath = path.resolve(process.cwd(), 'public', set[pose].replace(/^\/+/, ''));
      assert(fs.existsSync(spriteDiskPath), `พบไฟล์สไปรต์จริงบนดิสก์: ${set[pose]}`);
    }
  }

  assert(getFighterAvatarEmoji('ember_beetle', 'fire') === '🪲', 'ember_beetle ใช้อิโมจิสำรอง 🪲');
  assert(getFighterAvatarEmoji('magma_ooze', 'fire') === '🌋', 'magma_ooze ใช้อิโมจิสำรอง 🌋');
  assert(getFighterAvatarEmoji('lava_scorpion', 'poison') === '🦂', 'lava_scorpion ใช้อิโมจิสำรอง 🦂');
  assert(getFighterAvatarEmoji('obsidian_warden', 'earth') === '🗿', 'obsidian_warden ใช้อิโมจิสำรอง 🗿');

  console.log('  -> ผ่านการตรวจสอบฉากหลังและสไปรต์บทที่ 1, 2 และ 3 ครบถ้วน!\n');

  // ==========================================
  // 37. ตรวจสอบ Phase 1 Combat Animation & VFX Foundation
  // ==========================================
  console.log('【 37. ตรวจสอบ Phase 1 Combat Animation & VFX Foundation 】');

  // 37.1 การคำนวณธาตุจากสกิลที่ใช้งานจริง (ไม่ใช่เพียงธาตุประจำตัวละคร)
  assert(
    resolveTurnEventElement({ actionType: 'skill', skillId: 'ice_shard', skillElement: 'ice' }, 'fire') === 'ice',
    'resolveTurnEventElement ใช้ธาตุของสกิล (ice) แทนธาตุผู้ร่าย (fire)'
  );
  assert(
    resolveTurnEventElement({ actionType: 'normal' }, 'lightning') === 'lightning',
    'resolveTurnEventElement คืนธาตุของตัวละครสำหรับโจมตีปกติ'
  );
  assert(
    resolveTurnEventElement({ actionType: 'normal' }, undefined) === 'neutral',
    'resolveTurnEventElement fallback เป็น neutral เมื่อไม่มีธาตุ'
  );

  // 37.2 การจำแนกท่าประชิด (Melee) vs ท่าระยะไกล
  assert(isMeleeAttackEvent({ actionType: 'normal' }) === true, 'normal attack ถือเป็นท่าประชิด');
  assert(
    typeof isMeleeAttackEvent({ actionType: 'signature', skillId: 'sig_test' }) === 'boolean',
    'isMeleeAttackEvent คืนค่า boolean สำหรับท่าไม้ตาย'
  );

  // 37.3 การคำนวณระยะพุ่งและทิศทางแรงกระแทก (Dynamic Lunge & Directional Recoil)
  const makeRectBox = (left: number, top: number, w = 100, h = 120) => {
    const classSet = new Set<string>();
    const styleMap = new Map<string, string>();
    const children: any[] = [];
    const el: any = {
      classList: {
        add: (...names: string[]) => names.forEach(n => classSet.add(n)),
        remove: (...names: string[]) => names.forEach(n => classSet.delete(n)),
        contains: (name: string) => classSet.has(name),
      },
      className: '',
      style: {
        setProperty: (k: string, v: string) => styleMap.set(k, v),
        getPropertyValue: (k: string) => styleMap.get(k) ?? '',
        removeProperty: (k: string) => styleMap.delete(k),
      },
      children,
      appendChild: (child: any) => {
        children.push(child);
        return child;
      },
      querySelector: (sel: string) => {
        if (sel.startsWith('.')) {
          const cls = sel.slice(1);
          return children.find(c => String(c.className || '').split(/\s+/).includes(cls)) ?? null;
        }
        return null;
      },
      get offsetWidth() {
        return w;
      },
      getBoundingClientRect: () => ({
        left,
        top,
        right: left + w,
        bottom: top + h,
        width: w,
        height: h,
      }),
    };
    return el;
  };

  const mockPlayerBox = makeRectBox(100, 200);
  const mockEnemyBox = makeRectBox(540, 200);
  const offsetAtoB = computeDynamicLungeOffset(mockPlayerBox, mockEnemyBox, {
    attSide: 'A',
    isMelee: true,
    isCrit: false,
  });
  assert(offsetAtoB.dirX === 1, 'ผู้เล่นฝั่งซ้ายโจมตีขวา dirX ต้องเป็น +1');
  assert(offsetAtoB.lungeX > 0, 'ผู้เล่นพุ่งไปทางขวา (lungeX > 0)');
  assert(offsetAtoB.recoilX > 0 && offsetAtoB.recoilRot > 0, 'ศัตรูฝั่งขวากระเด็นถอยไปทางขวา (recoilX > 0)');

  const offsetBtoA = computeDynamicLungeOffset(mockEnemyBox, mockPlayerBox, {
    attSide: 'B',
    isMelee: true,
    isCrit: true,
  });
  assert(offsetBtoA.dirX === -1, 'ศัตรูฝั่งขวาโจมตีซ้าย dirX ต้องเป็น -1');
  assert(offsetBtoA.lungeX < 0, 'ศัตรูพุ่งไปทางซ้าย (lungeX < 0)');
  assert(offsetBtoA.recoilX < 0 && offsetBtoA.recoilRot < 0, 'ผู้เล่นฝั่งซ้ายกระเด็นถอยไปทางซ้ายพ้นวิถี (recoilX < 0)');

  const mockLowAtt = makeRectBox(100, 280);
  const mockHighDef = makeRectBox(520, 140);
  const offsetDiag = computeDynamicLungeOffset(mockLowAtt, mockHighDef, {
    attSide: 'A',
    isMelee: true,
  });
  assert(offsetDiag.lungeY < 0, 'เมื่อศัตรูอยู่เลนสูงกว่า 2v2 ต้องเฉียงตัวขึ้น (lungeY < 0)');

  const offsetNullA = computeDynamicLungeOffset(null, null, { attSide: 'A', isMelee: true });
  const offsetNullB = computeDynamicLungeOffset(null, null, { attSide: 'B', isMelee: true });
  assert(offsetNullA.lungeX > 0 && offsetNullB.lungeX < 0, 'Fallback เมื่อไม่มี DOM ต้องแยกทิศทาง A/B ถูกต้อง');

  // 37.4 ทดสอบ triggerDodgeEvade, triggerHitImpactSpark ตามธาตุ และ arenaCanvas.spawnDodgeTrail
  const prevDoc = (globalThis as any).document;
  (globalThis as any).document = {
    ...(prevDoc || {}),
    createElement: (tag: string) => ({
      tagName: tag.toUpperCase(),
      className: '',
      style: (() => {
        const m = new Map<string, string>();
        return {
          setProperty: (k: string, v: string) => m.set(k, v),
          getPropertyValue: (k: string) => m.get(k) ?? '',
          removeProperty: (k: string) => m.delete(k),
        };
      })(),
      remove: () => {},
    }),
    getElementById: (id: string) => prevDoc?.getElementById?.(id) ?? null,
  };

  try {
    triggerDodgeEvade(mockPlayerBox, offsetBtoA.recoilX, 80);
    assert(mockPlayerBox.classList.contains('is-dodging'), 'triggerDodgeEvade ใส่คลาส is-dodging สำเร็จ');
    assert(
      mockPlayerBox.style.getPropertyValue('--recoil-x') === `${Math.round(offsetBtoA.recoilX * 1.35)}px`,
      'triggerDodgeEvade กำหนดค่า --recoil-x ตามทิศทางหลบหลีก'
    );

    const sparkOverlay = triggerHitImpactSpark(mockEnemyBox, 'normal', 80, 'ice');
    assert(sparkOverlay !== null, 'triggerHitImpactSpark สร้าง DOM overlay สำเร็จ');
    assert(
      sparkOverlay!.style.getPropertyValue('--spark-elem-color') === ELEMENT_CANVAS_COLORS.ice.primary,
      'triggerHitImpactSpark ใส่สีธาตุน้ำแข็งลงใน --spark-elem-color'
    );
    assert(
      sparkOverlay!.style.getPropertyValue('--spark-elem-glow') === ELEMENT_CANVAS_COLORS.ice.glow,
      'triggerHitImpactSpark ใส่แสงธาตุน้ำแข็งลงใน --spark-elem-glow'
    );

    arenaCanvas.spawnDodgeTrail(mockPlayerBox, offsetBtoA.dirX);
    assert(true, 'arenaCanvas.spawnDodgeTrail ทำงานร่วมกับ mock DOM ได้โดยไม่เกิดข้อผิดพลาด');
  } finally {
    if (prevDoc === undefined) {
      delete (globalThis as any).document;
    } else {
      (globalThis as any).document = prevDoc;
    }
  }

  // 37.5 ตรวจสอบ BattleSession TurnEvent แนบ skillElement (และ skillId สำหรับสกิล)
  const fxSession = new BattleSession(['rooster', 'cat'], ['buffalo', 'dog']);
  const emittedEvents = [];
  for (let i = 0; i < 40 && !fxSession.winner; i++) {
    emittedEvents.push(...fxSession.stepTurn());
  }
  const combatAttackEvs = emittedEvents.filter(
    e => e.actionType === 'normal' || e.actionType === 'skill' || e.actionType === 'signature'
  );
  assert(combatAttackEvs.length > 0, 'BattleSession สร้างเหตุการณ์โจมตีอย่างน้อย 1 รายการ');
  assert(
    combatAttackEvs.every(e => typeof e.skillElement === 'string' && e.skillElement.length > 0),
    'ทุก TurnEvent จาก BattleSession แนบ skillElement อย่างครบถ้วน'
  );
  const skillEv = combatAttackEvs.find(e => e.actionType === 'skill');
  if (skillEv) {
    assert(
      typeof skillEv.skillId === 'string' && skillEv.skillId.length > 0,
      'TurnEvent ประเภท skill แนบ skillId ที่ใช้จริงอย่างถูกต้อง'
    );
  }

  console.log('  -> ผ่านการตรวจสอบ Phase 1 Combat Animation & VFX Foundation 100%!\n');

  // ==========================================
  // 38. ตรวจสอบ Phase 2 Skill Archetype Choreography, Projectile / Beam / Wave & 2v2 TargetHits
  // ==========================================
  console.log('【 38. ตรวจสอบ Phase 2 Skill Archetype Choreography & VFX 】');

  // 38.1 จำแนก Skill Archetypes (melee_rush / projectile / beam_wave / heavy_impact / multi_strike / support_aura)
  const pNormal = classifyActionVfxProfile({
    actionType: 'normal',
    actionName: 'โจมตีธรรมดา',
    damage: 120,
    isMiss: false,
  });
  assert(pNormal.archetype === 'melee_rush' && pNormal.hitCount === 1, 'โจมตีปกติจัดเป็น melee_rush 1 จังหวะ');

  const pProjFire = classifyActionVfxProfile({
    actionType: 'skill',
    skillId: 'fire_s',
    skillElement: 'fire',
    actionName: 'ลูกไฟ',
    damage: 200,
    isMiss: false,
  });
  assert(
    pProjFire.archetype === 'projectile' && pProjFire.projectileStyle === 'orb' && pProjFire.projectileCount === 1,
    'สกิล fire_s จัดเป็น projectile แบบ orb'
  );

  const pProjIce = classifyActionVfxProfile({
    actionType: 'skill',
    skillId: 'ice_s',
    skillElement: 'ice',
    actionName: 'เกล็ดน้ำแข็ง',
    damage: 190,
    isMiss: false,
  });
  assert(
    pProjIce.archetype === 'projectile' && pProjIce.projectileStyle === 'shard' && pProjIce.projectileCount === 3,
    'สกิล ice_s จัดเป็น projectile แบบ shard 3 นัด'
  );

  const pBeamLight = classifyActionVfxProfile({
    actionType: 'skill',
    skillId: 'light_l',
    skillElement: 'light',
    actionName: 'รัศมีบริสุทธิ์',
    damage: 320,
    isMiss: false,
  });
  assert(
    pBeamLight.archetype === 'beam_wave' && pBeamLight.beamKind === 'beam',
    'สกิล light_l จัดเป็น beam_wave ชนิด beam'
  );

  const pLightningAoe = classifyActionVfxProfile({
    actionType: 'skill',
    skillId: 'lightning_aoe',
    skillElement: 'lightning',
    actionName: 'พายุอัสนีบาตฟาดสาย',
    damage: 260,
    isMiss: false,
    targetScope: 'all_enemies',
  });
  assert(
    pLightningAoe.archetype === 'beam_wave' && pLightningAoe.beamKind === 'lightning_storm_strikes',
    'สกิล lightning_aoe จัดเป็น beam_wave ชนิด lightning_storm_strikes'
  );

  const pWaterWave = classifyActionVfxProfile({
    actionType: 'skill',
    skillId: 'water_l',
    skillElement: 'water',
    actionName: 'สึนามิ',
    damage: 310,
    isMiss: false,
  });
  assert(
    pWaterWave.archetype === 'beam_wave' && pWaterWave.beamKind === 'wave',
    'สกิล water_l จัดเป็น beam_wave ชนิด wave'
  );

  const pHeavyEarth = classifyActionVfxProfile({
    actionType: 'skill',
    skillId: 'earth_l',
    skillElement: 'earth',
    actionName: 'แผ่นดินไหว',
    damage: 300,
    isMiss: false,
  });
  assert(
    pHeavyEarth.archetype === 'heavy_impact' && pHeavyEarth.beamKind === 'pillar',
    'สกิล earth_l จัดเป็น heavy_impact'
  );

  const pMultiWind = classifyActionVfxProfile({
    actionType: 'skill',
    skillId: 'wind_m1',
    skillElement: 'wind',
    actionName: 'กรงเล็บสายลม',
    damage: 240,
    isMiss: false,
  });
  assert(
    pMultiWind.archetype === 'multi_strike' && pMultiWind.hitCount === 3,
    'สกิล wind_m1 จัดเป็น multi_strike 3 จังหวะ'
  );

  const pSupport = classifyActionVfxProfile({
    actionType: 'skill',
    skillId: 'water_m2',
    skillElement: 'water',
    actionName: 'ม่านน้ำชำระล้าง',
    damage: 0,
    isMiss: false,
  });
  assert(pSupport.archetype === 'support_aura' && pSupport.hitCount === 0, 'สกิลฮีล/ล้างสถานะที่ไม่ทำดาเมจจัดเป็น support_aura');

  const pSigBeam = classifyActionVfxProfile({
    actionType: 'signature',
    skillElement: 'light',
    actionName: 'มหาทัณฑ์สวรรค์อัสนีบาตมังกรศักดิ์สิทธิ์',
    damage: 450,
    isMiss: false,
  });
  assert(pSigBeam.archetype === 'beam_wave' && pSigBeam.beamKind === 'beam', 'ท่าไม้ตายคำว่า มหาทัณฑ์ จัดเป็น beam_wave');

  const pSigMulti = classifyActionVfxProfile({
    actionType: 'signature',
    skillElement: 'lightning',
    actionName: 'เพลงเคียวอัสนีสังหาร',
    damage: 420,
    isMiss: false,
  });
  assert(pSigMulti.archetype === 'multi_strike' && pSigMulti.hitCount === 3, 'ท่าไม้ตายคำว่า เพลงเคียว จัดเป็น multi_strike');

  // 38.2 ตรวจสอบ isMeleeAttackEvent สอดคล้องกับ archetype
  assert(isMeleeAttackEvent({ actionType: 'skill', skillId: 'fire_s', damage: 180, isMiss: false }) === false, 'fire_s ไม่ใช่ท่าพุ่งประชิด');
  assert(isMeleeAttackEvent({ actionType: 'skill', skillId: 'light_l', damage: 280, isMiss: false }) === false, 'light_l ไม่ใช่ท่าพุ่งประชิด');
  assert(isMeleeAttackEvent({ actionType: 'skill', skillId: 'wind_m1', damage: 220, isMiss: false }) === true, 'wind_m1 เป็นท่าโจมตีประชิดแบบฟันรัว');
  assert(isMeleeAttackEvent({ actionType: 'skill', skillId: 'earth_l', damage: 290, isMiss: false }) === true, 'earth_l เป็นท่าพุ่งกระแทกหนัก');

  // 38.3 ทดสอบเรียกใช้ Canvas Phase 2 APIs ใน Node CLI ได้อย่างปลอดภัย
  arenaCanvas.spawnProjectile(mockPlayerBox, [mockEnemyBox, mockHighDef], {
    element: 'fire',
    style: 'orb',
    count: 2,
    durationMs: 180,
  });
  arenaCanvas.spawnBeamWave(mockPlayerBox, [mockEnemyBox, mockHighDef], {
    element: 'lightning',
    kind: 'lightning',
    durationMs: 320,
    width: 24,
  });
  arenaCanvas.spawnHeavyCrush(mockEnemyBox, 'earth');
  arenaCanvas.spawnSlashBurst(mockPlayerBox, mockEnemyBox, {
    element: 'wind',
    angleDeg: -34,
    scale: 0.9,
  });
  assert(true, 'arenaCanvas Phase 2 methods (spawnProjectile, spawnBeamWave, spawnHeavyCrush) รันในสภาพแวดล้อม CLI ได้ปลอดภัย');

  // 38.4 ตรวจสอบ TeamBattleSession (2v2) แนบ damage, targetScope และ targetHits บนสกิลและท่าไม้ตายโจมตี
  const teamFxSession = new TeamBattleSession(
    ['rooster', 'tiger', 'fox', 'cat'],
    ['buffalo', 'wolf', 'dog', 'shark'],
    {
      teamAPositions: [
        { row: 'front', col: 1 },
        { row: 'front', col: 2 },
        { row: 'mid', col: 1 },
        { row: 'back', col: 2 },
      ],
      teamBPositions: [
        { row: 'front', col: 1 },
        { row: 'front', col: 2 },
        { row: 'mid', col: 1 },
        { row: 'back', col: 2 },
      ],
    }
  );
  for (let r = 0; r < 25 && !teamFxSession.winner; r++) {
    teamFxSession.stepRound();
  }
  const teamOffensiveEvs = teamFxSession.logs.filter(
    e => (e.actionType === 'skill' || e.actionType === 'signature') && Array.isArray(e.targetHits) && e.targetHits.length > 0
  );
  assert(teamOffensiveEvs.length > 0, 'TeamBattleSession (2v2) บันทึก targetHits ในเหตุการณ์สกิล/ท่าไม้ตายโจมตี');
  const firstTeamHitEv = teamOffensiveEvs[0];
  assert(
    typeof firstTeamHitEv.targetScope === 'string' && firstTeamHitEv.targetScope.length > 0,
    'TeamBattleSession (2v2) แนบ targetScope ของสกิล/ท่าไม้ตาย'
  );
  const sumTargetHitDmg = firstTeamHitEv.targetHits!.reduce((acc, h) => acc + h.damage, 0);
  assert(
    firstTeamHitEv.damage === sumTargetHitDmg,
    'ค่า damage รวมใน TurnEvent 2v2 ตรงกับผลรวมของ targetHits'
  );

  console.log('  -> ผ่านการตรวจสอบ Phase 2 Skill Archetype Choreography & VFX 100%!\n');

  // --------------------------------------------------------------------------
  // Section 39: Phase 3 Dramatic Ultimate Cut-In, KO Collapse & Tag Swap Summon
  // --------------------------------------------------------------------------
  console.log('39. ทดสอบ Phase 3 Dramatic Ultimate Spotlight, KO Collapse และ Tag Swap Entry...');

  type Phase3MockEl = HTMLElement & {
    _attrs: Map<string, string>;
    _children: Phase3MockEl[];
  };

  const makePhase3MockEl = (tag = 'DIV'): Phase3MockEl => {
    const classSet = new Set<string>();
    const styleMap = new Map<string, string>();
    const attrs = new Map<string, string>();
    const children: Phase3MockEl[] = [];
    const el: any = {
      tagName: tag.toUpperCase(),
      _attrs: attrs,
      _children: children,
      innerHTML: '',
      offsetWidth: 120,
      classList: {
        add: (...names: string[]) => names.forEach(n => classSet.add(n)),
        remove: (...names: string[]) => names.forEach(n => classSet.delete(n)),
        contains: (name: string) => classSet.has(name),
      },
      style: {
        setProperty: (k: string, v: string) => styleMap.set(k, v),
        getPropertyValue: (k: string) => styleMap.get(k) ?? '',
        removeProperty: (k: string) => styleMap.delete(k),
      },
      setAttribute: (k: string, v: string) => attrs.set(k, v),
      getAttribute: (k: string) => attrs.get(k) ?? null,
      appendChild: (child: Phase3MockEl) => {
        (child as any)._parent = el;
        children.push(child);
        return child;
      },
      querySelector: (sel: string) => {
        if (sel.startsWith('.')) {
          const targetClass = sel.slice(1);
          return children.find(c => c.classList.contains(targetClass)) ?? null;
        }
        return null;
      },
      remove: () => {
        const parent = el._parent as Phase3MockEl | undefined;
        if (parent) {
          const idx = parent._children.indexOf(el);
          if (idx >= 0) parent._children.splice(idx, 1);
        }
      },
    };
    Object.defineProperty(el, 'className', {
      get: () => Array.from(classSet).join(' '),
      set: (val: string) => {
        classSet.clear();
        for (const token of String(val).split(/\s+/).filter(Boolean)) {
          classSet.add(token);
        }
      },
    });
    return el as Phase3MockEl;
  };

  const prevDoc39 = (globalThis as any).document;
  try {
    (globalThis as any).document = {
      ...(prevDoc39 || {}),
      createElement: (tag: string) => makePhase3MockEl(tag),
      getElementById: () => null,
    };

    const stageMock = makePhase3MockEl('MAIN');
    stageMock.id = 'arena-stage';

    // 39.1 Ultimate stage focus (Side A -> Side B + HTML escaping on cutin pill)
    const ultStageA = triggerUltimateStageFocus(stageMock, {
      side: 'A',
      element: 'fire',
      actionName: 'เพลิงพิโรธ<สุริยัน>',
      rarity: 'S',
      durationMs: 250,
    });
    assert(ultStageA === stageMock, 'triggerUltimateStageFocus ต้องคืน stage element ที่เปิดใช้งาน');
    assert(stageMock.classList.contains('is-ult-focus'), 'ต้องติดคลาส is-ult-focus บน #arena-stage');
    assert(stageMock.style.getPropertyValue('--ult-origin-x') === '32%', 'ฝั่ง A ต้องตั้ง --ult-origin-x = 32%');
    assert(Boolean(stageMock.style.getPropertyValue('--ult-accent-color')), 'ต้องตั้ง --ult-accent-color ตามธาตุ');
    assert(stageMock._children.length === 1, 'ต้องสร้าง .arena-ult-cutin-pill บน stage');
    const pillA = stageMock._children[0];
    assert(pillA.classList.contains('arena-ult-cutin-pill'), 'pill ต้องมีคลาส arena-ult-cutin-pill');
    assert(pillA.getAttribute('data-element') === 'fire', 'pill ต้องติด data-element="fire"');
    assert(
      pillA.innerHTML.includes('เพลิงพิโรธ&lt;สุริยัน&gt;'),
      'title ใน cut-in pill ต้อง escape HTML อย่างปลอดภัย'
    );

    const ultStageB = triggerUltimateStageFocus(stageMock, {
      side: 'B',
      element: 'ice',
      actionName: 'ผลึกเหมันต์',
      durationMs: 250,
    });
    assert(ultStageB === stageMock, 'เรียกซ้ำฝั่ง B ต้องทำงานต่อเนื่องได้');
    assert(stageMock.style.getPropertyValue('--ult-origin-x') === '68%', 'ฝั่ง B ต้องตั้ง --ult-origin-x = 68%');

    // 39.2 KO Dramatic Exit & Tag Swap Summon Entry
    const unitKoMock = makePhase3MockEl('DIV');
    unitKoMock.classList.add('is-swap-entering');
    triggerKoDramaticExit(unitKoMock, 'dark', 220);
    assert(unitKoMock.classList.contains('is-ko'), 'triggerKoDramaticExit ต้องติดคลาส is-ko');
    assert(unitKoMock.classList.contains('is-ko-entering'), 'triggerKoDramaticExit ต้องติดคลาส is-ko-entering');
    assert(!unitKoMock.classList.contains('is-swap-entering'), 'triggerKoDramaticExit ต้องล้าง is-swap-entering');

    const unitSwapMock = makePhase3MockEl('DIV');
    triggerSwapSummonEntry(unitSwapMock, 'gold', 220);
    assert(unitSwapMock.classList.contains('is-swap-entering'), 'triggerSwapSummonEntry ต้องติดคลาส is-swap-entering');

    // 39.3 Headless canvas safety for Phase 3 effects
    arenaCanvas.spawnUltimateSpotlight('A', 'thunder');
    arenaCanvas.spawnKoBurst('B', 'poison');
    arenaCanvas.spawnSwapSummon('A', 'light');
    assert(true, 'arenaCanvas Phase 3 methods (spawnUltimateSpotlight, spawnKoBurst, spawnSwapSummon) รันในสภาพแวดล้อม CLI ได้ปลอดภัย');

    // รอ timer ทำความสะอาดคลาสชั่วคราวครบถ้วน
    await new Promise(resolve => setTimeout(resolve, 300));
    assert(!stageMock.classList.contains('is-ult-focus'), 'หมดเวลา Ultimate ต้องถอดคลาส is-ult-focus อัตโนมัติ');
    assert(stageMock._children.length === 0, 'หมดเวลา Ultimate ต้องลบ .arena-ult-cutin-pill ออกจาก stage อัตโนมัติ');
    assert(!unitKoMock.classList.contains('is-ko-entering'), 'หมดเวลา KO transition ต้องถอด is-ko-entering และคง is-ko');
    assert(unitKoMock.classList.contains('is-ko'), 'ยูนิต KO ต้องยังคงคลาส is-ko หลังจบแอนิเมชัน');
    assert(!unitSwapMock.classList.contains('is-swap-entering'), 'หมดเวลา Swap transition ต้องถอด is-swap-entering อัตโนมัติ');
  } finally {
    (globalThis as any).document = prevDoc39;
  }

  console.log('  -> ผ่านการตรวจสอบ Phase 3 Dramatic Cut-In, KO & Tag Swap 100%!\n');

  // --------------------------------------------------------------------------
  // Section 40: Combat Numbers & Ragnarok-Style Critical Overhaul (Phase 1)
  // --------------------------------------------------------------------------
  console.log('40. ทดสอบตัวเลขดาเมจ Pure Outlined, RO-Style Critical Burst และ Sub-Tags...');

  const firePalette = getCombatNumberPalette('fire', 'damage');
  const icePalette = getCombatNumberPalette('ice', 'damage');
  const healPalette = getCombatNumberPalette('neutral', 'heal');
  const shieldPalette = getCombatNumberPalette('neutral', 'shield');
  assert(firePalette.color !== icePalette.color, 'เลขดาเมจธาตุไฟและน้ำแข็งต้องแยกเฉดสีชัดเจน');
  assert(healPalette.color === '#69f0ae', 'เลขฮีลต้องเป็นสีเขียวมรกต');
  assert(shieldPalette.color === '#80d8ff', 'เลขเกราะต้องเป็นสีฟ้าไซแอน');

  const critBuilt = buildCombatNumberMarkup({
    side: 'B',
    value: 420.4,
    kind: 'crit',
    element: 'fire',
    elemMult: 1.5,
    isArmorBreak: true,
  });
  assert(critBuilt.classNames.includes('float-num-popup'), 'ต้องใช้คลาส float-num-popup');
  assert(critBuilt.classNames.includes('kind-crit'), 'คริติคอลต้องมีคลาส kind-crit');
  assert(critBuilt.classNames.includes('is-ro-crit'), 'คริติคอลต้องมีคลาส is-ro-crit');
  assert(critBuilt.classNames.includes('is-elem-weak'), 'ชนะธาตุต้องมีคลาส is-elem-weak');
  assert(critBuilt.html.includes('ro-crit-burst-svg'), 'คริติคอลสไตล์ RO ต้องมีพื้นหลังแฉกหนาม SVG');
  assert(critBuilt.html.includes('⚡ CRITICAL!'), 'คริติคอลต้องแยกป้าย CRITICAL! ไว้ด้านบน');
  assert(critBuilt.html.includes('▲ ชนะธาตุ'), 'ต้องแสดง sub-tag ชนะธาตุแยกชั้น');
  assert(critBuilt.html.includes('🔨 เจาะเกราะ'), 'ต้องแสดง sub-tag เจาะเกราะแยกชั้น');
  assert(critBuilt.html.includes('-420'), 'เลขคริติคอลต้องปัดเศษเป็น -420');

  const resistBuilt = buildCombatNumberMarkup({
    side: 'A',
    value: 88,
    kind: 'damage',
    element: 'water',
    elemMult: 0.5,
    isBlocked: true,
  });
  assert(resistBuilt.classNames.includes('is-elem-resist'), 'แพ้ธาตุต้องมีคลาส is-elem-resist');
  assert(!resistBuilt.html.includes('ro-crit-burst-svg'), 'ดาเมจปกติต้องไม่มีแฉกคริติคอล');
  assert(resistBuilt.html.includes('▼ ต้านทาน'), 'ต้องแสดง sub-tag ต้านทาน');
  assert(resistBuilt.html.includes('🛡️ BLOCK'), 'ต้องแสดง sub-tag BLOCK เมื่อบล็อก');

  const healBuilt = buildCombatNumberMarkup({
    side: 'A',
    value: 250,
    kind: 'heal',
    subLabel: '💚 ฟื้นฟู <พิเศษ>',
  });
  assert(healBuilt.html.includes('+250'), 'เลขฮีลต้องขึ้นต้นด้วย +');
  assert(healBuilt.html.includes('💚 ฟื้นฟู &lt;พิเศษ&gt;'), 'subLabel ต้อง escape HTML อย่างปลอดภัย');

  const prevDoc40 = (globalThis as any).document;
  try {
    const floatLayerMock = makePhase3MockEl('DIV');
    floatLayerMock.classList.add('floating-layer');
    const unitBoxMock = makePhase3MockEl('DIV');
    (unitBoxMock as any).querySelector = (sel: string) =>
      sel === '.floating-layer' ? floatLayerMock : null;

    (globalThis as any).document = {
      ...(prevDoc40 || {}),
      createElement: (tag: string) => makePhase3MockEl(tag),
      getElementById: () => floatLayerMock,
    };

    const spawned = spawnFloatingCombatNumber(unitBoxMock, {
      side: 'B',
      value: 315,
      kind: 'crit',
      element: 'lightning',
      durationMs: 260,
    });
    assert(spawned !== null, 'spawnFloatingCombatNumber ต้องคืน element ที่สร้าง');
    assert(floatLayerMock._children.length === 1, 'ต้องนำเลขดาเมจเข้า .floating-layer ของยูนิต');
    assert(
      spawned!.style.getPropertyValue('--num-color') === '#fff8e1',
      'ต้องตั้ง CSS variable --num-color สำหรับคริติคอล'
    );

    await new Promise(resolve => setTimeout(resolve, 300));
    assert(floatLayerMock._children.length === 0, 'หลังครบ durationMs ต้องลบเลขดาเมจออกจาก DOM อัตโนมัติ');
  } finally {
    (globalThis as any).document = prevDoc40;
  }

  console.log('  -> ผ่านการตรวจสอบ Combat Numbers & RO-Style Critical Overhaul 100%!\n');

  // --------------------------------------------------------------------------
  // Section 41: Phase 2 Sprite Torso Damage Layer, Cascade Physics & Sleek MISS!
  // --------------------------------------------------------------------------
  console.log('41. ทดสอบ Phase 2 ตำแหน่ง .damage-pop-layer, Multi-Hit Cascade และ Sleek MISS!...');

  // 41.1 ตรวจสอบ render1v1ArenaHtml สร้าง .damage-pop-layer ในการ์ดทั้งสองฝั่ง
  const arenaHtmlPhase2 = render1v1ArenaHtml(adapted1v1.party, adapted1v1.enemies);
  assert(arenaHtmlPhase2.includes('class="damage-pop-layer" id="dmg-layer-A"'), 'การ์ดฝั่ง A ต้องมี #dmg-layer-A');
  assert(arenaHtmlPhase2.includes('class="damage-pop-layer" id="dmg-layer-B"'), 'การ์ดฝั่ง B ต้องมี #dmg-layer-B');

  // 41.2 ทดสอบ computeCombatNumberMotion
  const arcLeft = computeCombatNumberMotion({ side: 'A', kind: 'damage' });
  const arcRight = computeCombatNumberMotion({ side: 'B', kind: 'damage' });
  assert(arcLeft.arcX < 0 && arcRight.arcX > 0, 'ทิศโค้งเด้งต้องแยกออกนอกสนาม (ซ้ายลบ / ขวาบวก)');

  const hit0 = computeCombatNumberMotion({ side: 'B', kind: 'damage', hitIndex: 0, totalHits: 3 });
  const hit1 = computeCombatNumberMotion({ side: 'B', kind: 'damage', hitIndex: 1, totalHits: 3 });
  const hit2 = computeCombatNumberMotion({ side: 'B', kind: 'crit', hitIndex: 2, totalHits: 3 });
  assert(hit0.popY > hit1.popY && hit1.popY > hit2.popY, 'Multi-hit cascade ต้องไต่ระดับความสูงขึ้นทีละฮิต');
  assert(hit0.popX !== hit1.popX, 'Multi-hit cascade ต้องสลับระยะแกน X ไม่ให้ซ้อนทับจุดเดิม');

  const healMotion = computeCombatNumberMotion({ side: 'A', kind: 'heal' });
  const shieldMotion = computeCombatNumberMotion({ side: 'A', kind: 'shield' });
  assert(healMotion.popY < 0 && shieldMotion.popY < healMotion.popY, 'เลขฮีลและเกราะต้องเหลื่อมความสูงแยกจากดาเมจ');

  // 41.3 ทดสอบ mount เข้า .damage-pop-layer, cascade CSS vars และ spawnFloatingMissCallout
  const prevDoc41 = (globalThis as any).document;
  try {
    const dmgLayerMock = makePhase3MockEl('DIV');
    dmgLayerMock.classList.add('damage-pop-layer');
    const overheadLayerMock = makePhase3MockEl('DIV');
    overheadLayerMock.classList.add('floating-layer');

    const unitBoxP2 = makePhase3MockEl('DIV');
    (unitBoxP2 as any).querySelector = (sel: string) =>
      sel === '.damage-pop-layer'
        ? dmgLayerMock
        : sel === '.floating-layer'
        ? overheadLayerMock
        : null;

    (globalThis as any).document = {
      ...(prevDoc41 || {}),
      createElement: (tag: string) => makePhase3MockEl(tag),
      getElementById: () => dmgLayerMock,
    };

    const cascadeEl = spawnFloatingCombatNumber(unitBoxP2, {
      side: 'B',
      value: 195,
      kind: 'damage',
      element: 'wind',
      hitIndex: 1,
      totalHits: 3,
      durationMs: 260,
    });
    assert(cascadeEl !== null, 'spawnFloatingCombatNumber Phase 2 ต้องคืน element');
    assert(dmgLayerMock._children.length === 1, 'ตัวเลขดาเมจต้องถูก mount เข้า .damage-pop-layer ก่อน .floating-layer');
    assert(overheadLayerMock._children.length === 0, 'เมื่อมี .damage-pop-layer ไม่ควรไปปนกับ .floating-layer');
    assert(cascadeEl!.classList.contains('is-cascade-hit'), 'Multi-hit ต้องติดคลาส is-cascade-hit');
    assert(Boolean(cascadeEl!.style.getPropertyValue('--pop-x')), 'ต้องตั้ง CSS variable --pop-x');
    assert(Boolean(cascadeEl!.style.getPropertyValue('--pop-y')), 'ต้องตั้ง CSS variable --pop-y');
    assert(Boolean(cascadeEl!.style.getPropertyValue('--pop-arc-x')), 'ต้องตั้ง CSS variable --pop-arc-x');

    const missEl = spawnFloatingMissCallout(unitBoxP2, 'A', -24, 260);
    assert(missEl !== null, 'spawnFloatingMissCallout ต้องคืน element');
    assert(missEl!.classList.contains('float-miss-sleek'), 'ต้องใช้คลาส float-miss-sleek');
    assert(missEl!.style.getPropertyValue('--miss-dir') === '-1', 'recoil ติดลบต้องตั้ง --miss-dir = -1');
    assert(dmgLayerMock._children.length === 2, 'MISS! ต้องแสดงใน .damage-pop-layer เช่นเดียวกับเลขดาเมจ');

    await new Promise(resolve => setTimeout(resolve, 300));
    assert(dmgLayerMock._children.length === 0, 'หลังครบ durationMs ต้องลบทั้งเลขดาเมจและ MISS! อัตโนมัติ');
  } finally {
    (globalThis as any).document = prevDoc41;
  }

  console.log('  -> ผ่านการตรวจสอบ Phase 2 Sprite Torso Layer, Cascade & Sleek MISS 100%!\n');

  // 【 42. ตรวจสอบ Phase 3 Overhead Status Duration, Expiring Alert และ HP Bar Ghost Trail 】
  console.log('【 42. ตรวจสอบ Phase 3 Overhead Status Duration, Expiring Alert และ HP Bar Ghost Trail 】');
  // 42.1 renderOverheadEffectsHtml แสดงตัวเลขเทิร์น, ∞ สำหรับสถานะถาวร และ is-expiring เมื่อเหลือ 1 เทิร์น
  assert(renderOverheadEffectsHtml([]) === '', 'renderOverheadEffectsHtml ต้องคืนสตริงว่างเมื่อไม่มีเอฟเฟกต์');
  const overheadDurHtml = renderOverheadEffectsHtml([
    { type: 'burn', duration: 2 },
    { type: 'buff_atk', value: 0.25, duration: 1 },
    { type: 'curse', duration: 999 },
    { type: 'poison', duration: 3, stacks: 2 },
  ]);
  assert(overheadDurHtml.includes('overhead-effect-pill debuff'), 'ต้องรักษาคลาส overhead-effect-pill debuff');
  assert(overheadDurHtml.includes('overhead-effect-pill buff is-expiring'), 'บัฟเหลือ 1 เทิร์นต้องติดคลาส is-expiring');
  assert(overheadDurHtml.includes('<span class="ov-eff-dur expiring">1</span>'), 'สถานะเหลือ 1 เทิร์นต้องแสดงป้าย .ov-eff-dur.expiring = 1');
  assert(overheadDurHtml.includes('<span class="ov-eff-dur">2</span>'), 'burn เหลือ 2 เทิร์นต้องแสดง .ov-eff-dur = 2');
  assert(overheadDurHtml.includes('<span class="ov-eff-dur">∞</span>'), 'curse ถาวรต้องแสดง .ov-eff-dur = ∞');
  assert(overheadDurHtml.includes('<span class="ov-eff-stack">x2</span><span class="ov-eff-dur">3</span>'), 'สถานะมี stack ต้องแสดงทั้ง x2 และเลขเทิร์น 3');

  // 42.2 แถบเลือดทั้ง 3 จุดต้องเรนเดอร์ Ghost Trail Element (.overhead-hp-ghost / .hp-ghost-fill)
  const arenaPhase3Html = render1v1ArenaHtml(adapted1v1.party, adapted1v1.enemies);
  const partyCardPhase3Html = renderPartyMemberCardHtml(adapted1v1.party[0], true);
  const targetPanelPhase3Html = renderTargetInfoPanelHtml(adapted1v1.enemies[0], adapted1v1.party[0], battleViewState);
  assert(arenaPhase3Html.includes('overhead-hp-ghost'), 'แถบ HP บนหัวตัวละครในสนามต้องมี .overhead-hp-ghost');
  assert(partyCardPhase3Html.includes('hp-ghost-fill'), 'แถบ HP ในการ์ดปาร์ตี้ต้องมี .hp-ghost-fill');
  assert(targetPanelPhase3Html.includes('hp-ghost-fill'), 'แถบ HP ในหน้าต่างเป้าหมายต้องมี .hp-ghost-fill');

  // 42.3 syncHpBarWithGhost ต้องหน่วง ghost trail เมื่อโดนดาเมจและดึงตามทันทีเมื่อฟื้นฟู
  const hpFillMock = makePhase3MockEl('DIV');
  (hpFillMock as any).dataset = {};
  (hpFillMock.style as any).width = '80%';
  const ghostFillMock = makePhase3MockEl('DIV');
  (ghostFillMock.style as any).width = '80%';

  const dropRes = syncHpBarWithGhost(hpFillMock, ghostFillMock, 45, '#f59e0b', 1);
  assert(dropRes.isDrop === true && dropRes.prevPct === 80 && dropRes.nextPct === 45, 'syncHpBarWithGhost ต้องตรวจจับ HP ลดลงจาก 80 -> 45');
  assert((hpFillMock.style as any).width === '45%', 'แถบ HP จริงต้องลด width เป็น 45% ทันที');
  assert((hpFillMock.style as any).backgroundColor === '#f59e0b', 'ต้องอัปเดตสีแถบ HP ตามระดับ HP');
  assert((hpFillMock as any).dataset.hpPct === '45', 'ต้องบันทึก dataset.hpPct = 45');
  assert(ghostFillMock.classList.contains('is-trailing'), 'ghost bar ต้องติดคลาส is-trailing เมื่อโดนดาเมจ');
  assert(
    String((ghostFillMock.style as any).transition || '').includes('0.560s') &&
      String((ghostFillMock.style as any).transition || '').includes('0.240s'),
    'ghost bar ที่ 1x ต้องตั้ง duration 0.560s และ delay 0.240s'
  );
  assert((ghostFillMock.style as any).width === '45%', 'ghost bar ต้องตั้ง target width = 45% เพื่อไล่ตามหลังหน่วงเวลา');

  // ทดสอบคูณความเร็ว 3x (speedDiv = 2.5)
  syncHpBarWithGhost(hpFillMock, ghostFillMock, 20, '#ef4444', 2.5);
  assert(
    String((ghostFillMock.style as any).transition || '').includes('0.096s'),
    'ที่ความเร็ว 3x (speedDiv=2.5) delay ghost trail ต้องลดลงเหลือ 0.096s'
  );

  // ทดสอบฟื้นฟู HP
  const healRes = syncHpBarWithGhost(hpFillMock, ghostFillMock, 65, '#10b981', 1);
  assert(healRes.isDrop === false && healRes.prevPct === 20 && healRes.nextPct === 65, 'เมื่อ HP เพิ่มต้องระบุ isDrop = false');
  assert(!ghostFillMock.classList.contains('is-trailing'), 'เมื่อฟื้นฟู HP ต้องถอดคลาส is-trailing ออก');
  assert(String((ghostFillMock.style as any).transition || '').includes('0s'), 'เมื่อฟื้นฟู HP ghost bar ต้องขยับตามทันที (0s delay)');
  assert((hpFillMock.style as any).width === '65%' && (ghostFillMock.style as any).width === '65%', 'ทั้ง hpFill และ ghostFill ต้องอัปเดตเป็น 65%');

  const safeNullRes = syncHpBarWithGhost(null, null, 50);
  assert(safeNullRes.isDrop === false && safeNullRes.nextPct === 50, 'syncHpBarWithGhost ต้องปลอดภัยเมื่อ element เป็น null');
  console.log('  -> ผ่านการตรวจสอบ Phase 3 Overhead Status Duration & HP Bar Ghost Trail 100%!\n');

  // 【 43. ตรวจสอบกล่องข้อความยืนยันก่อนออก/ยอมแพ้จากการต่อสู้ (Retreat Confirmation Modal) 】
  console.log('【 43. ตรวจสอบกล่องข้อความยืนยันก่อนออก/ยอมแพ้จากการต่อสู้ 】');
  const campaignRetreatHtml = renderBattleRetreatConfirmModalHtml({
    battleSource: 'campaign',
    stageTitle: 'ศึกด่าน 1-3: ป่าหมอก<อันตราย>',
    mode: '1v1_tag',
    isMatchFinished: false,
    turnOrRound: 4,
  });
  assert(
    campaignRetreatHtml.includes('ต้องการออกจากการต่อสู้หรือไม่?'),
    'กล่องยืนยันต้องแสดงคำถามว่า ต้องการออกจากการต่อสู้หรือไม่?'
  );
  assert(
    campaignRetreatHtml.includes('ยอมแพ้ต่อแมตช์การต่อสู้นี้') && campaignRetreatHtml.includes('กลับสู่หน้าหลัก'),
    'กล่องยืนยันโหมดด่านต้องมีคำอธิบายเรื่องการยอมแพ้และกลับสู่หน้าหลักที่อ่านเข้าใจง่าย'
  );
  assert(
    campaignRetreatHtml.includes('ไม่ได้รับรางวัล') && campaignRetreatHtml.includes('เทิร์นที่ 4'),
    'กล่องยืนยันโหมดด่านต้องระบุรายละเอียดรางวัลและเทิร์นปัจจุบันครบถ้วน'
  );
  assert(
    campaignRetreatHtml.includes('ป่าหมอก&lt;อันตราย&gt;') && !campaignRetreatHtml.includes('<อันตราย>'),
    'ชื่อด่านในกล่องยืนยันต้องถูก escape HTML อย่างปลอดภัย'
  );

  const sandboxRetreatHtml = renderBattleRetreatConfirmModalHtml({
    battleSource: 'sandbox',
    mode: '2v2_grid',
    isMatchFinished: false,
    turnOrRound: 2,
  });
  assert(
    sandboxRetreatHtml.includes('Sandbox 2v2') && sandboxRetreatHtml.includes('รอบที่ 2'),
    'กล่องยืนยันโหมด Sandbox 2v2 ต้องแสดงบริบทและเลขรอบถูกต้อง'
  );

  const finishedRetreatHtml = renderBattleRetreatConfirmModalHtml({
    battleSource: 'campaign',
    isMatchFinished: true,
    turnOrRound: 9,
  });
  assert(
    finishedRetreatHtml.includes('การต่อสู้ในแมตช์นี้สิ้นสุดลงแล้ว') && finishedRetreatHtml.includes('ตกลง กลับหน้าหลัก'),
    'กรณีจบการต่อสู้แล้วกล่องยืนยันต้องเปลี่ยนข้อความให้สอดคล้องกับการออกจากสนาม'
  );

  // 43.2 ทดสอบการเปิด ปิด และ Event ตกลง/ยกเลิก ของ openBattleRetreatConfirmModal
  const prevDoc43 = (globalThis as any).document;
  try {
    const keyListeners43: Record<string, Function[]> = {};
    const bodyChildren43: any[] = [];
    const makeRetreatMockEl = (tag: string) => {
      const btnListeners: Record<string, Record<string, Function>> = {};
      const ownListeners: Record<string, Function> = {};
      let htmlCache = '';
      const el: any = {
        tagName: tag.toUpperCase(),
        id: '',
        className: '',
        setAttribute: () => {},
        addEventListener: (type: string, cb: Function) => {
          ownListeners[type] = cb;
        },
        querySelector: (selector: string) => {
          if (selector === '#btn-retreat-confirm' || selector === '#btn-retreat-cancel' || selector === '#btn-retreat-close') {
            return {
              addEventListener: (type: string, cb: Function) => {
                btnListeners[selector] = btnListeners[selector] || {};
                btnListeners[selector][type] = cb;
              },
              triggerClick: () => btnListeners[selector]?.click?.({ stopPropagation: () => {} }),
            };
          }
          return null;
        },
        triggerClickOnBtn: (selector: string) => {
          btnListeners[selector]?.click?.({ stopPropagation: () => {} });
        },
        triggerBackdropClick: () => {
          ownListeners.click?.({ target: el });
        },
        remove: () => {
          const idx = bodyChildren43.indexOf(el);
          if (idx >= 0) bodyChildren43.splice(idx, 1);
        },
      };
      Object.defineProperty(el, 'innerHTML', {
        get: () => htmlCache,
        set: (v: string) => { htmlCache = String(v); },
      });
      return el;
    };

    const bodyMock43: any = {
      appendChild: (child: any) => {
        bodyChildren43.push(child);
        return child;
      },
    };
    (globalThis as any).document = {
      ...(prevDoc43 || {}),
      body: bodyMock43,
      createElement: (tag: string) => makeRetreatMockEl(tag),
      getElementById: (id: string) => bodyChildren43.find(c => c.id === id) ?? null,
      addEventListener: (type: string, cb: Function) => {
        keyListeners43[type] = keyListeners43[type] || [];
        keyListeners43[type].push(cb);
      },
      removeEventListener: (type: string, cb: Function) => {
        if (!keyListeners43[type]) return;
        keyListeners43[type] = keyListeners43[type].filter(fn => fn !== cb);
      },
    };

    let confirmCount = 0;
    let cancelCount = 0;

    // ทดสอบกด ยกเลิก
    const dlg1: any = openBattleRetreatConfirmModal(null, {
      battleSource: 'campaign',
      stageTitle: 'ด่าน 1-1',
      onConfirm: () => { confirmCount++; },
      onCancel: () => { cancelCount++; },
    });
    assert(Boolean(dlg1) && bodyChildren43.length === 1, 'เปิดกล่องยืนยันออกจากการต่อสู้และ mount สำเร็จ');
    dlg1.triggerClickOnBtn('#btn-retreat-cancel');
    assert(cancelCount === 1 && confirmCount === 0 && bodyChildren43.length === 0, 'กดปุ่มยกเลิกต้องเรียก onCancel และปิดกล่องโดยไม่ยอมแพ้');

    // ทดสอบกด ESC
    const dlg2: any = openBattleRetreatConfirmModal(null, {
      battleSource: 'sandbox',
      onConfirm: () => { confirmCount++; },
      onCancel: () => { cancelCount++; },
    });
    assert(Boolean(dlg2) && bodyChildren43.length === 1 && (keyListeners43.keydown?.length ?? 0) === 1, 'ติดตั้งตัวจับปุ่ม Escape สำเร็จ');
    keyListeners43.keydown?.[0]?.({ key: 'Escape', preventDefault: () => {} });
    assert(cancelCount === 2 && confirmCount === 0 && bodyChildren43.length === 0 && (keyListeners43.keydown?.length ?? 0) === 0, 'กด Escape ต้องยกเลิก ปิดกล่อง และล้าง key listener เรียบร้อย');

    // ทดสอบคลิก Backdrop
    const dlg3: any = openBattleRetreatConfirmModal(null, {
      battleSource: 'campaign',
      onConfirm: () => { confirmCount++; },
      onCancel: () => { cancelCount++; },
    });
    dlg3.triggerBackdropClick();
    assert(cancelCount === 3 && confirmCount === 0 && bodyChildren43.length === 0, 'คลิกพื้นหลัง Backdrop ต้องยกเลิกและปิดกล่องอย่างสะอาด');

    // ทดสอบกด ตกลง ยอมแพ้
    const dlg4: any = openBattleRetreatConfirmModal(null, {
      battleSource: 'campaign',
      stageTitle: 'ด่าน 1-2',
      onConfirm: () => { confirmCount++; },
      onCancel: () => { cancelCount++; },
    });
    dlg4.triggerClickOnBtn('#btn-retreat-confirm');
    assert(confirmCount === 1 && cancelCount === 3 && bodyChildren43.length === 0, 'กดปุ่มตกลงต้องเรียก onConfirm เพื่อยอมแพ้/กลับหน้าหลัก และปิดกล่องสำเร็จ');
  } finally {
    closeBattleRetreatConfirmModal();
    (globalThis as any).document = prevDoc43;
  }
  console.log('  -> ผ่านการตรวจสอบกล่องข้อความยืนยันก่อนออก/ยอมแพ้จากการต่อสู้ 100%!\n');

  // 【 44. ตรวจสอบ Ability เก้าชีวิตพริ้วไหว ของแมว ส่งข้อมูล defenderHeals & ตัวเลขฮีล HP สีเขียว 】
  console.log('【 44. ตรวจสอบ Ability เก้าชีวิตพริ้วไหวของแมว (defenderHeals + ตัวเลข HP เพิ่มขึ้น) 】');
  const origRandom = Math.random;
  try {
    // จำลองให้การโจมตีปกติของ rooster พลาดใส่แมว (Math.random() > hitChance หรือคริแล้วหลบได้)
    let callIdx = 0;
    const seq1v1 = [0.99, 0.99, 0.01, 0.99, 0.99, 0.01];
    Math.random = () => seq1v1[callIdx++ % seq1v1.length];

    const s1v1 = new BattleSession(['rooster'], ['cat'], {
      enableAbilities: true,
      enableSkillEffects: false,
    });
    const catMax1v1 = s1v1.teamB.fighters[0].baseStats.maxHp;
    const expectedHeal1v1 = Math.round(catMax1v1 * 0.08);
    // สลับเทิร์นจนกว่าฝั่ง A (rooster) จะออกแอ็กชันใส่ cat แล้ว MISS
    let dodgeEv1v1: any = null;
    for (let t = 0; t < 6 && !dodgeEv1v1; t++) {
      const evs = s1v1.stepTurn();
      dodgeEv1v1 = evs.find(e => e.actorSide === 'A' && e.targetName === 'แมว' && e.isMiss && e.defenderHeals && e.defenderHeals.length > 0);
    }
    assert(Boolean(dodgeEv1v1), '1v1: เมื่อแมวหลบการโจมตีได้ ต้องบันทึก defenderHeals ใน TurnEvent');
    assert(dodgeEv1v1.healed === 0, '1v1: attacker (healed) ต้องไม่แสดงตัวเลขฮีลแทนแมว');
    assert(
      dodgeEv1v1.defenderHeals[0].targetName === 'แมว' && dodgeEv1v1.defenderHeals[0].healed === expectedHeal1v1,
      `1v1: defenderHeals ระบุชื่อแมวและจำนวนฮีล 8% Max HP ถูกต้อง (+${expectedHeal1v1} HP)`
    );

    // ทดสอบกรณีหลบคริติคอล (20% เมื่อ isCrit = true): 0.05 ผ่าน hitChance (>=0.5), ผ่าน cri (~10.7% -> isCrit=true), และผ่าน nine_lives (<0.20)
    Math.random = () => 0.05;
    const s1v1Crit = new BattleSession(['behemoth'], ['cat'], {
      enableAbilities: true,
      enableSkillEffects: false,
    });
    let critDodgeEv: any = null;
    for (let t = 0; t < 6 && !critDodgeEv; t++) {
      const evs = s1v1Crit.stepTurn();
      critDodgeEv = evs.find(e => e.actorSide === 'A' && e.targetName === 'แมว' && e.isMiss && e.defenderHeals && e.defenderHeals.length > 0);
    }
    assert(
      Boolean(critDodgeEv) &&
        critDodgeEv.defenderHeals[0].healed > 0 &&
        Boolean(critDodgeEv.defenderHeals[0].label?.includes('หลบคริติคอล')),
      `1v1: เมื่อแมวหลบคริติคอล 20% สำเร็จ ต้องฟื้นฟู HP 8% และส่ง defenderHeals (${critDodgeEv?.defenderHeals?.[0]?.label})`
    );

    // ทดสอบในโหมด 2v2
    let idx2 = 0;
    Math.random = () => (idx2++ % 2 === 0 ? 0.99 : 0.01);
    const s2v2 = new TeamBattleSession(['rooster', 'cat'], ['cat', 'buffalo'], {
      enableAbilities: true,
      enableSkillEffects: false,
    });
    let dodgeEv2v2: any = null;
    for (let r = 0; r < 4 && !dodgeEv2v2; r++) {
      s2v2.stepRound();
      dodgeEv2v2 = s2v2.logs.find(e => e.targetName.includes('แมว') && e.isMiss && e.defenderHeals && e.defenderHeals.some(d => d.targetName === 'แมว'));
    }
    assert(Boolean(dodgeEv2v2), '2v2: เมื่อแมวหลบการโจมตีได้ ต้องบันทึก defenderHeals ในโหมดทีมด้วย');

    // ทดสอบการสร้าง HTML ตัวเลขฮีลสีเขียวสำหรับแสดงบนตัวแมว
    const healMarkup = buildCombatNumberMarkup({
      side: 'B',
      value: expectedHeal1v1,
      kind: 'heal',
      subLabel: '💚 เก้าชีวิตพริ้วไหว',
    });
    assert(
      healMarkup.classNames.includes('kind-heal') &&
        healMarkup.html.includes(`+${expectedHeal1v1}`) &&
        healMarkup.html.includes('เก้าชีวิตพริ้วไหว'),
      `buildCombatNumberMarkup สร้างตัวเลขสีเขียว +${expectedHeal1v1} และป้าย เก้าชีวิตพริ้วไหว สำเร็จ`
    );
  } finally {
    Math.random = origRandom;
  }
  console.log('  -> ผ่านการตรวจสอบ Ability เก้าชีวิตพริ้วไหวของแมวและการแสดงตัวเลข HP เพิ่มขึ้น 100%!\n');

  console.log('======================================================================');
  console.log('  🎉 การทดสอบ MMORPG Battle UI (Phase 1 ถึง Phase 6) ผ่านฉลุย 100%!     ');
  console.log('======================================================================');
}

runBattleUIStateTests().catch(err => {
  console.error('Fatal error during Battle UI State test:', err);
  process.exit(1);
});
