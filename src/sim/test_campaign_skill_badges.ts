/**
 * Test Campaign Stage Briefing Skill Icon Badges
 * ตรวจสอบความถูกต้องของการแปลงรหัสสกิล (Skill ID) เป็นไอคอนสกิลและชื่อสกิล RPG ในหน้าต่างจัดทัพก่อนสู้
 */

import {
  getSkillBriefVisuals,
  renderSkillBriefBadge,
  renderStageBriefingModalHtml,
  renderCampaignViewHtml,
  setActiveCampaignChapter,
  get2v2RoleAffinityInfo,
  resolveFree2v2Col,
  openStageDetailModal,
} from '../ui/campaign_view';
import { campaignManager } from '../engine/campaign_manager';
import { saveManager } from '../engine/save_manager';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`  ✓ ${message}`);
}

console.log('======================================================================');
console.log('  ทดสอบการแสดงผลไอคอนสกิลในหน้าจัดทัพก่อนสู้ (Stage Briefing Skill Badges)');
console.log('======================================================================\n');

// 1. ตรวจสอบข้อมูล Visuals ของสกิลสายธาตุและสายไร้ธาตุ
console.log('【 1. ตรวจสอบ getSkillBriefVisuals สำหรับสายธาตุและสายไร้ธาตุ 】');
const plantSkill = getSkillBriefVisuals('plant_s');
assert(plantSkill.icon === '🌿', 'plant_s มีไอคอนเป็น 🌿 (พืช)');
assert(plantSkill.name.length > 0, `plant_s มีชื่อสกิลภาษาไทย: ${plantSkill.name}`);
assert(plantSkill.tier === 'S', 'plant_s มี Tier S');
assert(plantSkill.spCost > 0, `plant_s มีค่าร่าย SP: ${plantSkill.spCost}`);

const martialSkill = getSkillBriefVisuals('martial_s');
assert(martialSkill.icon === '🥋', 'martial_s มีไอคอนเป็น 🥋 (กระบวนท่า)');
assert(martialSkill.branchName.includes('กระบวนท่า'), 'martial_s ระบุชื่อสายวิชากระบวนท่า');

const trickSkill = getSkillBriefVisuals('trick_s');
assert(trickSkill.icon === '🎭', 'trick_s มีไอคอนเป็น 🎭 (เล่ห์กล)');

const catalystSkill = getSkillBriefVisuals('catalyst_s');
assert(catalystSkill.icon === '🔋', 'catalyst_s มีไอคอนเป็น 🔋 (เร่งประจุ)');

const earthSkill = getSkillBriefVisuals('earth_m2');
assert(earthSkill.icon === '🪨', 'earth_m2 มีไอคอนเป็น 🪨 (ดิน)');
assert(earthSkill.tier === 'M', 'earth_m2 มี Tier M');

// 2. ตรวจสอบการเรนเดอร์ HTML ชิปไอคอนสกิล (renderSkillBriefBadge)
console.log('\n【 2. ตรวจสอบ renderSkillBriefBadge 】');
const plantBadgeHtml = renderSkillBriefBadge('plant_s');
assert(plantBadgeHtml.includes('class="sk-brief-chip tier-s"'), 'มีคลาส sk-brief-chip และ tier-s');
assert(plantBadgeHtml.includes('/assets/icons/skills/plant_s.png') && plantBadgeHtml.includes('🌿'), 'มีไอคอนรูปภาพ plant_s.png พร้อม fallback 🌿 บรรจุอยู่ใน sk-brief-icon');
assert(plantBadgeHtml.includes(plantSkill.name), `แสดงชื่อสกิล ${plantSkill.name} ในชิป`);
assert(plantBadgeHtml.includes('class="sk-brief-tier tier-s">S</span>'), 'แสดงป้าย Tier S');
assert(plantBadgeHtml.includes('title='), 'มีแอตทริบิวต์ title แสดงคำอธิบายและค่าร่าย SP');
assert(!plantBadgeHtml.includes('plant_s</span>'), 'ไม่แสดงข้อความรหัส plant_s เพียวๆ เป็นข้อความชื่อ');

// สกิลว่าง หรือ id ที่ไม่มีอยู่
assert(renderSkillBriefBadge('') === '', 'ส่งค่าว่างกลับมาเมื่อ skillId เป็นสตริงว่าง');
const unknownBadge = renderSkillBriefBadge('non_existent_skill_xyz');
assert(unknownBadge.includes('❓'), 'แสดงไอคอน ❓ เมื่อเป็นสกิลที่ไม่รู้จัก');

// 3. ตรวจสอบการเรนเดอร์ในโมดอล Stage Briefing
console.log('\n【 3. ตรวจสอบการเรนเดอร์ในโมดอลสรุปข้อมูลด่าน (renderStageBriefingModalHtml) 】');
saveManager.reset();
const stage1 = campaignManager.getStage('stage_1_1')!;
const modalHtml = renderStageBriefingModalHtml(stage1);

assert(modalHtml.includes('sk-brief-chip'), 'หน้าต่าง Stage Briefing มีชิป sk-brief-chip');
assert(modalHtml.includes('sk-brief-icon'), 'หน้าต่าง Stage Briefing มีไอคอนสกิล sk-brief-icon');
// ตรวจสอบว่าไม่มีรหัส ID ดิบ เช่น <span class="sk-micro-chip">plant_s</span> อีกต่อไป
assert(!modalHtml.includes('<span class="sk-micro-chip">plant_s</span>'), 'ไม่มีแท็กเดิม sk-micro-chip ที่แสดงข้อความ plant_s ดิบ');
assert(!modalHtml.includes('<span class="sk-pill">'), 'ไม่มีแท็กเดิม sk-pill ที่แสดงข้อความ ID สกิลดิบ');

// 4. ตรวจสอบ UI ด่านบทที่ 3, การ์ดสอนเล่น 2v2 และปุ่มจัดแถวใน Stage Briefing
console.log('\n【 4. ตรวจสอบการเรนเดอร์บทที่ 3 และระบบ 2v2 Briefing UI 】');
setActiveCampaignChapter(3);
const ch3Html = renderCampaignViewHtml();
assert(ch3Html.includes('chapter-volcanic'), 'หน้าด่านบทที่ 3 มีคลาสธีมภูเขาไฟ chapter-volcanic');
assert(ch3Html.includes('2-10'), 'ข้อความปลดล็อกบทที่ 3 อ้างอิงด่าน 2-10 อย่างถูกต้อง (ไม่อ้าง 1-10)');
assert(ch3Html.includes('stage-tag mode-2v2'), 'ด่าน 3-6 ถึง 3-10 แสดงป้าย mode-2v2 ชัดเจน');
assert(ch3Html.includes('1v1 แท็กทีม'), 'ด่าน 3-1 ถึง 3-5 ยังแสดงป้าย 1v1 แท็กทีม');

const stage36 = campaignManager.getStage('stage_3_6')!;
const briefing36Html = renderStageBriefingModalHtml(stage36);
assert(briefing36Html.includes('tutorial-2v2-box'), 'Stage Briefing ด่าน 3-6 แสดงกล่องคู่มือเล่นโหมด 2v2 (tutorial-2v2-box)');
assert(briefing36Html.includes('คู่มือระบบต่อสู้ 2v2 กระดาน 3×3'), 'มีหัวข้อคู่มือการเล่น 2v2 กระดาน 3×3');
assert(briefing36Html.includes('btn-2v2-set-row'), 'มีปุ่มสลับแถวยืน หน้า/กลาง/หลัง ในหน้า Briefing 2v2');
assert(briefing36Html.includes('affinity-pill'), 'แสดงป้ายแจ้งโบนัสตำแหน่งประจำสาย (Role Affinity)');
assert(briefing36Html.includes('สลับคู่หู (1 ⇋ 2)'), 'มีปุ่มสลับคู่หู 1 และ 2 สำหรับโหมด 2v2');

const tankFront = get2v2RoleAffinityInfo('Tank', 'front');
const tankBack = get2v2RoleAffinityInfo('Tank', 'back');
const suppBack = get2v2RoleAffinityInfo('Supporter', 'back');
assert(tankFront.isMatch === true, 'Tank ยืนแถว front ได้รับโบนัส Role Affinity');
assert(tankBack.isMatch === false, 'Tank ยืนแถว back แสดงคำแนะนำให้ย้ายไปแถวหน้า');
assert(suppBack.isMatch === true, 'Supporter ยืนแถว back ได้รับโบนัส Role Affinity');
assert(resolveFree2v2Col(1, 'front', { row: 'front', col: 1 }) !== 1, 'resolveFree2v2Col เลี่ยง col ชนกับคู่หูในแถวเดียวกัน');
assert(resolveFree2v2Col(1, 'back', { row: 'front', col: 1 }) === 1, 'resolveFree2v2Col คง col เดิมไว้เมื่อยืนคนละแถวกับคู่หู');

// 5. ตรวจสอบการคงตำแหน่ง Scrollbar เมื่อคลิก หน้า/กลาง/หลัง หรือสลับคู่หูภายใน Stage Briefing Modal
console.log('\n【 5. ตรวจสอบการคงตำแหน่ง Scrollbar ใน Stage Briefing Modal 】');
assert(briefing36Html.includes('data-stage-id="stage_3_6"'), 'Backdrop มี data-stage-id สำหรับตรวจจับการรีเฟรชในหน้าด่านเดิม');

function createMockModalDom() {
  let backdropStageId = '';
  let backdropScrollTop = 0;
  let bodyScrollTop = 0;
  let rowButtons: any[] = [];
  const backdropClasses = new Set<string>(['modal-backdrop']);
  const mockBodyScrollEl: any = {
    get scrollTop() { return bodyScrollTop; },
    set scrollTop(v: number) { bodyScrollTop = v; },
  };
  const mockBackdropEl: any = {
    get scrollTop() { return backdropScrollTop; },
    set scrollTop(v: number) { backdropScrollTop = v; },
    getAttribute: (name: string) => (name === 'data-stage-id' ? backdropStageId : null),
    addEventListener: () => {},
    classList: {
      add: (cls: string) => backdropClasses.add(cls),
      contains: (cls: string) => backdropClasses.has(cls),
    },
    querySelector: (sel: string) => (sel === '.modal-body-scrollable' ? mockBodyScrollEl : null),
  };
  const noopEl: any = { addEventListener: () => {}, dataset: {} };
  let htmlState = '';
  const rootEl: any = {
    set innerHTML(html: string) {
      htmlState = html;
      backdropClasses.clear();
      backdropClasses.add('modal-backdrop');
      backdropScrollTop = 0;
      bodyScrollTop = 0;
      const m = html.match(/data-stage-id="([^"]+)"/);
      backdropStageId = m ? m[1] : '';
      rowButtons = [];
      const rowBtnRegex = /btn-2v2-set-row[^>]*data-slot="([^"]+)"[^>]*data-row="([^"]+)"/g;
      let rm: RegExpExecArray | null;
      while ((rm = rowBtnRegex.exec(html)) !== null) {
        const listeners: Record<string, Function> = {};
        rowButtons.push({
          dataset: { slot: rm[1], row: rm[2] },
          addEventListener: (ev: string, cb: Function) => { listeners[ev] = cb; },
          click: () => listeners['click']?.({ stopPropagation: () => {} }),
        });
      }
    },
    get innerHTML() { return htmlState; },
    querySelector: (sel: string) => {
      if (!htmlState) return null;
      if (sel === '#stage-modal-backdrop') return mockBackdropEl;
      if (sel === '.modal-body-scrollable') return mockBodyScrollEl;
      return noopEl;
    },
    querySelectorAll: (sel: string) => (sel === '.btn-2v2-set-row' ? rowButtons : []),
  };
  const containerEl: any = {
    querySelector: (sel: string) => (sel === '#stage-detail-modal-root' ? rootEl : null),
  };
  return { containerEl, mockBodyScrollEl, backdropClasses, getRowButtons: () => rowButtons };
}

const prevDoc = (globalThis as any).document;
const prevWin = (globalThis as any).window;
const makeStubEl = () => ({
  id: '',
  className: '',
  innerHTML: '',
  classList: { add: () => {}, remove: () => {} },
  appendChild: () => {},
  remove: () => {},
});
(globalThis as any).document = {
  getElementById: () => makeStubEl(),
  createElement: () => makeStubEl(),
  body: { appendChild: () => {} },
};
(globalThis as any).window = { setTimeout: () => 0 };

try {
  const mockDom = createMockModalDom();
  openStageDetailModal(mockDom.containerEl, 'stage_3_6', () => {}, () => {});
  assert(mockDom.mockBodyScrollEl.scrollTop === 0, 'เปิดโมดอลครั้งแรก scrollTop เริ่มต้นที่ 0');
  assert(!mockDom.backdropClasses.has('is-refresh'), 'เปิดโมดอลครั้งแรกไม่มีคลาส is-refresh');

  // จำลองผู้ใช้เลื่อน Scrollbar ลงมา 260px แล้วคลิกปุ่มเปลี่ยนแถว (หน้า/กลาง/หลัง) จริง
  mockDom.mockBodyScrollEl.scrollTop = 260;
  const backBtnSlot0 = mockDom.getRowButtons().find(b => b.dataset.slot === 'slot0' && b.dataset.row === 'back');
  assert(Boolean(backBtnSlot0), 'พบปุ่มเลือกแถวหลังสำหรับคู่หู 1');
  backBtnSlot0.click();
  assert(mockDom.mockBodyScrollEl.scrollTop === 260, 'คลิกเปลี่ยนแถว หน้า/กลาง/หลัง แล้ว Scrollbar ยังคงอยู่ที่ 260px ไม่เด้งกลับบนสุด');
  assert(mockDom.backdropClasses.has('is-refresh'), 'รีเฟรชภายในด่านเดิมติดคลาส is-refresh เพื่อปิดแอนิเมชันกระพริบ');

  // เปิดสลับไปด่านอื่นต้องรีเซ็ต scrollTop กลับเป็น 0 ตามปกติ
  openStageDetailModal(mockDom.containerEl, 'stage_3_7', () => {}, () => {});
  assert(mockDom.mockBodyScrollEl.scrollTop === 0, 'เปิดด่านใหม่รีเซ็ต scrollTop กลับเป็น 0');
  assert(!mockDom.backdropClasses.has('is-refresh'), 'เปิดด่านใหม่แสดงแอนิเมชันเปิดตามปกติ');
} finally {
  if (prevDoc === undefined) delete (globalThis as any).document;
  else (globalThis as any).document = prevDoc;
  if (prevWin === undefined) delete (globalThis as any).window;
  else (globalThis as any).window = prevWin;
}

setActiveCampaignChapter(1);

console.log('\n======================================================================');
console.log('🎉 การทดสอบไอคอนสกิลในหน้าจัดทัพก่อนสู้ ผ่านฉลุย 100%!');
console.log('======================================================================\n');
