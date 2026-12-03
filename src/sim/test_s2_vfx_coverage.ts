/**
 * Verification Suite: 108/108 Skill VFX Coverage & 18 Bespoke S2 SpecialImpactStyles
 */

import { getAllSkills } from '../engine/combat';
import { SKILL_VFX_PROFILES, classifyActionVfxProfile } from '../ui/battle_view';
import { ALL_SPECIAL_IMPACT_STYLES } from '../ui/arena_canvas';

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

console.log('\n✅ ผ่านการตรวจสอบ VFX ครบ 108/108 สกิล และ S2 เฉพาะตัวครบ 18/18 ท่า!\n');
process.exit(0);
