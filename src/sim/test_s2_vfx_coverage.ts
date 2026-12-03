/**
 * Verification Suite: 108/108 Skill VFX Coverage & 18 Bespoke S2 SpecialImpactStyles
 */

import { getAllSkills } from '../engine/combat';
import { shopManager } from '../engine/shop_manager';
import { SKILL_VFX_PROFILES, classifyActionVfxProfile } from '../ui/battle_view';
import { ALL_SPECIAL_IMPACT_STYLES } from '../ui/arena_canvas';
import { groupSkillBookOptionsByElement } from '../ui/shop_view';
import { getSkillIconUrl } from '../ui/skill_board_view';

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    console.error(`  ❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

const allSkills = getAllSkills();
assert(allSkills.length === 108, `พบสกิลทั้งหมดครบ 108 ท่า (actual: ${allSkills.length})`);

const missingVfx: string[] = [];
for (const sk of allSkills) {
  if (!SKILL_VFX_PROFILES[sk.id]) {
    missingVfx.push(sk.id);
  }
}
assert(missingVfx.length === 0, `สกิลทั้ง 108/108 ท่ามีโปรไฟล์ใน SKILL_VFX_PROFILES ครบ (missing: ${missingVfx.join(', ') || 'none'})`);

const s2Skills = allSkills.filter(s => s.id.endsWith('_s2'));
assert(s2Skills.length === 18, `พบสกิล S2 ครบ 18 ท่า (12 ธาตุ + 6 ไร้ธาตุ)`);

const validImpacts = new Set<string>(ALL_SPECIAL_IMPACT_STYLES);
const usedS2Impacts = new Set<string>();

for (const sk of s2Skills) {
  const profile = SKILL_VFX_PROFILES[sk.id];
  const impact = profile?.specialImpact;
  assert(Boolean(impact && validImpacts.has(impact)), `${sk.id}: specialImpact (${impact}) ลงทะเบียนใน ALL_SPECIAL_IMPACT_STYLES`);
  assert(!usedS2Impacts.has(impact!), `${sk.id}: specialImpact (${impact}) ไม่ซ้ำกับสกิล S2 ท่าอื่น`);
  usedS2Impacts.add(impact!);

  const resolved = classifyActionVfxProfile({ actionType: 'skill', skillId: sk.id, damage: 100 }, sk.element);
  assert(resolved.specialImpact === impact, `${sk.id}: classifyActionVfxProfile คืนค่า ${resolved.archetype} / ${resolved.specialImpact}`);
}

// Verify grouped Skill Book Picker (icons + element grouping + S2 inclusion)
const bookOpts = shopManager.getSelectableOptions('skill_book');
assert(bookOpts.length === 108, `หน้าเลือกคัมภีร์สกิลมีครบ 108 ท่า (รวม S2 ครบทุกสาย)`);
const groupedAll = groupSkillBookOptionsByElement(bookOpts, 'all', '');
assert(groupedAll.length === 18, `แบ่งกลุ่มคัมภีร์สกิลครบ 18 กลุ่ม (12 ธาตุ + 6 สายไร้ธาตุ)`);
const fireGroup = groupSkillBookOptionsByElement(bookOpts, 'fire', '');
assert(fireGroup.length === 1 && fireGroup[0].items.length === 6, `กรองธาตุไฟแสดงครบ 6 ท่า (S1, S2, M1, M2, L, AOE)`);
const neutralGroups = groupSkillBookOptionsByElement(bookOpts, 'neutral', '');
assert(neutralGroups.length === 6, `กรองสายไร้ธาตุแสดงครบ 6 สาย`);
const s2Filtered = groupSkillBookOptionsByElement(bookOpts, 'all', 'S2').reduce((n, g) => n + g.items.length, 0);
assert(s2Filtered === 18, `ค้นหา "S2" พบครบทั้ง 18 ท่า`);
for (const o of bookOpts) {
  assert(Boolean(getSkillIconUrl(o.id)), `คัมภีร์ ${o.id} มี URL ไอคอนสกิลครบ`);
}

console.log('\n✅ ผ่านการตรวจสอบ VFX ครบ 108/108 สกิล, S2 เฉพาะตัว 18/18 ท่า และหน้าเลือกคัมภีร์แบบแบ่งธาตุพร้อมไอคอน!\n');
process.exit(0);
