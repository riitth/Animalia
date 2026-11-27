/**
 * Test Suite: Custom Skill Icons (All 90 / 90 Skills: 12 Elements + 6 Neutral Branches)
 */

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { skillBoardManager } from '../engine/skill_board_manager';
import { CUSTOM_SKILL_ICON_IDS, getSkillIconUrl, renderSkillIconHtml } from '../ui/skill_board_view';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`  ❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบการติดตั้งไอคอนสกิล PNG ครบทั้ง 90 สกิล (60 ธาตุ + 30 ไร้ธาตุ)  ');
console.log('======================================================================\n');

const allRows = skillBoardManager.getAllRows();
const allSkills = allRows.flatMap(r => r.skills);

assert(allRows.length === 18, `มีสายวิชาครบ 18 แถว (พบ ${allRows.length})`);
assert(allSkills.length === 90, `มีสกิลทั้งหมดครบ 90 ท่า (พบ ${allSkills.length})`);
assert(CUSTOM_SKILL_ICON_IDS.size === 90, `CUSTOM_SKILL_ICON_IDS ลงทะเบียนครบ 90 สกิล (พบ ${CUSTOM_SKILL_ICON_IDS.size})`);

for (const sk of allSkills) {
  assert(CUSTOM_SKILL_ICON_IDS.has(sk.id), `CUSTOM_SKILL_ICON_IDS มี '${sk.id}'`);
  assert(getSkillIconUrl(sk.id) === `/assets/icons/skills/${sk.id}.png`, `URL ถูกต้องสำหรับ '${sk.id}'`);

  const pngPath = resolve(process.cwd(), 'public/assets/icons/skills', `${sk.id}.png`);
  assert(existsSync(pngPath), `พบไฟล์ PNG: public/assets/icons/skills/${sk.id}.png`);

  // Verify PNG header & IHDR 256x256 dimensions
  const buf = readFileSync(pngPath);
  const isPngSig = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const colorType = buf[25]; // 6 = RGBA
  assert(isPngSig && width === 256 && height === 256 && colorType === 6, `${sk.id}.png เป็น PNG 256x256 RGBA โปร่งใสถูกต้อง`);

  const html = renderSkillIconHtml(sk);
  assert(html.includes(`<img src="/assets/icons/skills/${sk.id}.png"`), `renderSkillIconHtml('${sk.id}') เรนเดอร์แท็ก <img> ถูกต้อง`);
}

console.log('\n======================================================================');
console.log('  🎉 ผ่านการทดสอบไอคอนสกิล 90 / 90 สกิล ครบ 100%!  ');
console.log('======================================================================');
