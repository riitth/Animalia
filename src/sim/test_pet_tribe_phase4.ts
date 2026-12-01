/**
 * test_pet_tribe_phase4.ts: ชุดทดสอบระบบเผ่าสัตว์เลี้ยง Phase 4 (UI/UX Badges, Filters, 2v2 Resonance HUD & Tutorial Modal)
 * - ตรวจสอบหน้าต่างบทสอน/คู่มือระบบเผ่า (renderTribeGuideModalHtml) และ tutorialFlags.tribeGuideSeen
 * - ตรวจสอบ Heroes View: ปุ่มคู่มือ 7 เผ่า, ตัวกรอง #roster-filter-tribe, การ์ด & หน้ารายละเอียด
 * - ตรวจสอบ Codex View: ตัวกรอง #select-codex-tribe, ป้ายเผ่าบนการ์ดและหน้าวิจัยรายละเอียด
 * - ตรวจสอบ Campaign View: ป้ายเผ่าศัตรูบนแผนที่ & Briefing, แบนเนอร์พ้องเผ่าพันธุ์ในด่าน 2v2
 * - ตรวจสอบ Workshop Enchant Tab: ปุ่ม .btn-workshop-tribe-guide
 * - ตรวจสอบ Battle View 1v1 & 2v2: adapt1v1BattleData / adapt2v2BattleData / .arena-resonance-hud / ป้ายเผ่าทุกจุด
 */

if (typeof (globalThis as any).localStorage === 'undefined') {
  const mem = new Map<string, string>();
  (globalThis as any).localStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => { mem.set(k, String(v)); },
    removeItem: (k: string) => { mem.delete(k); },
    clear: () => { mem.clear(); },
  };
}

import { ALL_ANIMAL_TRIBES, TRIBE_INFO_MAP } from '../engine/pet_tribe';
import { saveManager } from '../engine/save_manager';
import { campaignManager } from '../engine/campaign_manager';
import { BattleSession } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';
import { createAccessoryInstance } from '../engine/equipment_manager';
import { renderTribeGuideModalHtml, markTribeGuideSeen } from '../ui/tribe_guide_modal';
import {
  renderHeroesViewHtml,
  setPetViewMode,
  resetPetViewState,
} from '../ui/heroes_view';
import { renderCodexViewHtml, setCodexSelectedHero } from '../ui/codex_view';
import { renderCampaignViewHtml, renderStageBriefingModalHtml } from '../ui/campaign_view';
import { renderEnchantTabHtml } from '../ui/workshop_modal';
import {
  adapt1v1BattleData,
  adapt2v2BattleData,
  createDefaultBattleViewState,
  renderBattleViewHtml,
  renderTargetInfoPanelHtml,
} from '../ui/battle_view';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบเผ่าสัตว์เลี้ยง Phase 4: UI/UX Badges, Filters & Tutorial   ');
console.log('======================================================================\n');

// เตรียมข้อมูล Save
const save = saveManager.getData();
if (!save.ownedHeroes['cerberus']) {
  save.ownedHeroes['cerberus'] = {
    heroId: 'cerberus',
    level: 15,
    stars: 3,
    exp: 0,
    customSkills: [],
    preferredRow: 'front',
    equippedAccessories: {},
  };
}
if (!save.ownedHeroes['tiger']) {
  save.ownedHeroes['tiger'] = {
    heroId: 'tiger',
    level: 15,
    stars: 3,
    exp: 0,
    customSkills: [],
    preferredRow: 'front',
    equippedAccessories: {},
  };
}

// 1. ทดสอบบทสอน & คู่มือระบบเผ่า (Tribe Guide Modal & Tutorial Flag)
console.log('【 1. ตรวจสอบบทสอนและคู่มือระบบเผ่า (Tribe Guide Modal & Tutorial Flag) 】');
const guideHtml = renderTribeGuideModalHtml();
for (const t of ALL_ANIMAL_TRIBES) {
  const info = TRIBE_INFO_MAP[t];
  assert(
    guideHtml.includes(`tribe-${t}`) && guideHtml.includes(info.resonanceTitle) && guideHtml.includes(info.resonanceDesc),
    `คู่มือมีรายละเอียดครบของเผ่า ${t} (${info.resonanceTitle})`
  );
}
assert(guideHtml.includes('Mixed Synergy') && guideHtml.includes('+3%'), 'คู่มืออธิบาย Mixed Synergy (+3% All Core Stats)');
assert(guideHtml.includes('+50%') && guideHtml.includes('45%'), 'คู่มืออธิบาย Hard Caps ของออปชั่นรองเครื่องประดับ (+50% / 45%)');

assert(save.tutorialFlags?.tribeGuideSeen === false, 'ค่าเริ่มต้น tutorialFlags.tribeGuideSeen === false');
markTribeGuideSeen();
assert(saveManager.getData().tutorialFlags?.tribeGuideSeen === true, 'markTribeGuideSeen() อัปเดตสถานะเป็น true เรียบร้อย');

// 2. ทดสอบ Heroes View (ปุ่มคู่มือ, ตัวกรองเผ่า, ป้ายบนการ์ด และหน้ารายละเอียด)
console.log('\n【 2. ตรวจสอบ Heroes View (ป้ายเผ่า, ตัวกรอง 7 เผ่า และหน้ารายละเอียด) 】');
resetPetViewState();
const collectionHtml = renderHeroesViewHtml();
assert(collectionHtml.includes('id="btn-open-tribe-guide"'), 'Heroes View มีปุ่ม [📘 คู่มือ 7 เผ่า]');
assert(collectionHtml.includes('id="roster-filter-tribe"'), 'Heroes View มีตัวกรอง #roster-filter-tribe');
for (const t of ALL_ANIMAL_TRIBES) {
  assert(collectionHtml.includes(`<option value="${t}"`), `ตัวกรองคลังสัตว์มีตัวเลือกเผ่า ${t}`);
}
assert(collectionHtml.includes('pet-card-tribe-tag'), 'การ์ดสัตว์เลี้ยงแสดงป้าย .pet-card-tribe-tag');

setPetViewMode('detail', 'cerberus');
const detailHtml = renderHeroesViewHtml();
assert(detailHtml.includes('pet-tribe-badge tribe-predator'), 'หน้ารายละเอียดสัตว์เลี้ยงแสดง .pet-tribe-badge.tribe-predator');
assert(detailHtml.includes('เผ่าพันธุ์:'), 'แท็บ Overview แสดงชิปเผ่าพันธุ์');
resetPetViewState();

// 3. ทดสอบ Codex View (ตัวกรองเผ่า, การ์ด และ Detail Modal)
console.log('\n【 3. ตรวจสอบ Codex View (สมุดสะสม 7 เผ่า & ตัวกรอง) 】');
const codexHtml = renderCodexViewHtml();
assert(codexHtml.includes('id="select-codex-tribe"'), 'Codex View มีตัวกรอง #select-codex-tribe');
assert(codexHtml.includes('card-tribe-badge'), 'การ์ดใน Bestiary แสดง .card-tribe-badge');

setCodexSelectedHero('cerberus');
const codexDetailHtml = renderCodexViewHtml();
assert(codexDetailHtml.includes('pet-tribe-badge tribe-predator'), 'Codex Detail Modal แสดง .pet-tribe-badge.tribe-predator');
setCodexSelectedHero(null);

// 4. ทดสอบ Campaign View (แผนที่ด่าน & หน้า Briefing 1v1/2v2)
console.log('\n【 4. ตรวจสอบ Campaign View (ป้ายเผ่าศัตรู & แบนเนอร์พ้องเผ่า 2v2) 】');
const campaignHtml = renderCampaignViewHtml();
assert(campaignHtml.includes('chip-tribe'), 'การ์ดด่านบนแผนที่ Campaign แสดงไอคอนเผ่าศัตรู (.chip-tribe)');

const allStages = campaignManager.getAllStages();
const stage1v1 = allStages.find(s => s.battleMode !== '2v2')!;
const stage2v2 = allStages.find(s => s.battleMode === '2v2')!;
assert(Boolean(stage1v1 && stage2v2), 'พบทั้งด่าน 1v1 และ 2v2 ใน campaignManager');

const brief1v1Html = renderStageBriefingModalHtml(stage1v1, save);
assert(brief1v1Html.includes('e-tribe-size-row') && brief1v1Html.includes('pet-tribe-badge'), 'หน้าต่าง Briefing 1v1 แสดงป้ายเผ่าและขนาดของศัตรู');
assert(brief1v1Html.includes('btn-campaign-tribe-guide'), 'หน้าต่าง Briefing มีปุ่มเปิดคู่มือ 7 เผ่า');

saveManager.setActiveTeam2v2(
  { heroId: 'cerberus', row: 'front', col: 1 },
  { heroId: 'tiger', row: 'back', col: 1 }
);
const brief2v2Html = renderStageBriefingModalHtml(stage2v2, saveManager.getData());
assert(brief2v2Html.includes('tribe-resonance-banner is-same'), 'Briefing 2v2 แสดงแบนเนอร์พ้องเผ่าพันธุ์ (cerberus + tiger -> Predator ×2)');

// 5. ทดสอบ Workshop Enchant Tab
console.log('\n【 5. ตรวจสอบปุ่มคู่มือเผ่าใน Workshop Enchant Tab 】');
const acc = createAccessoryInstance('acc_bracelet_beast', 6)!;
const enchantHtml = renderEnchantTabHtml(acc, save.inventory, new Set());
assert(enchantHtml.includes('btn-workshop-tribe-guide'), 'Workshop Enchant Tab มีปุ่ม .btn-workshop-tribe-guide');

// 6. ทดสอบ Battle View 1v1 & 2v2
console.log('\n【 6. ตรวจสอบ Battle View (ป้ายเผ่า & Arena 2v2 Resonance HUD) 】');
const s1 = new BattleSession(['cerberus'], ['beelzebub']);
const d1 = adapt1v1BattleData(s1, s1.captureSnapshot());
assert(d1.party[0].tribe === 'predator', `adapt1v1BattleData party[0].tribe === 'predator'`);
assert(d1.enemies[0].tribe === 'insect', `adapt1v1BattleData enemies[0].tribe === 'insect'`);

const s2 = new TeamBattleSession(['cerberus', 'tiger'], ['beelzebub', 'queen_ant']);
const snap2 = s2.captureSnapshot();
const d2 = adapt2v2BattleData(s2, snap2);
assert(d2.party[0].tribe === 'predator' && d2.party[1].tribe === 'predator', 'adapt2v2BattleData ส่งต่อ tribe ทั้งทีมผู้เล่น');
assert(d2.enemies[0].tribe === 'insect' && d2.enemies[1].tribe === 'insect', 'adapt2v2BattleData ส่งต่อ tribe ทั้งทีมศัตรู');

const bState = createDefaultBattleViewState();
const battleHtml = renderBattleViewHtml(
  {
    stageTitle: 'ทดสอบ 2v2 Tribe HUD',
    roundOrTurn: 1,
    party: d2.party,
    enemies: d2.enemies,
    logs: [],
    mode: '2v2_grid',
    teamAResonance: snap2.teamA.tribeResonance,
    teamBResonance: snap2.teamB.tribeResonance,
  },
  bState
);
assert(battleHtml.includes('arena-resonance-hud'), 'Battle View 2v2 แสดง .arena-resonance-hud');
assert(battleHtml.includes('arena-res-pill side-a') && battleHtml.includes('arena-res-pill side-b'), 'Battle View 2v2 แสดงสถานะพ้องเผ่าทั้งสองฝั่ง');
assert(battleHtml.includes('card-tribe-badge') && !battleHtml.includes('unit-overhead-tribe-badge'), 'Battle View แสดงป้ายเผ่าบนการ์ดปาร์ตี้ และซ่อนป้ายเผ่าเหนือหัวตัวละครในสนามแล้ว');
assert(!battleHtml.includes('unit-footer-tag'), 'Battle View ลบป้ายชื่อและไอคอนเผ่าด้านล่างตัวละครออกเรียบร้อย');
const targetHtml = renderTargetInfoPanelHtml(d2.enemies[0], d2.party[0], bState);
assert(targetHtml.includes('pet-tribe-badge tribe-insect'), 'Target Info Panel แสดงป้ายเผ่าของเป้าหมายศัตรู');

console.log('\n✅ ผ่านการทดสอบระบบเผ่าสัตว์เลี้ยง Phase 4 ทั้งหมด 100%!');
