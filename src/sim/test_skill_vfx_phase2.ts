/**
 * test_skill_vfx_phase2.ts: ชุดทดสอบระบบแมปเอฟเฟค 85 สกิล (Skill VFX System Phase 2)
 * - ตรวจสอบความครบถ้วน 100% ของ SKILL_VFX_PROFILES ครอบคลุมทั้ง 85 สกิลใน skills.json (11 ธาตุ + 6 สายไร้ธาตุ)
 * - ตรวจสอบรูปทรงเฉพาะสกิล (ลูกไฟ, ใบมีดลมสีเทา, เขี้ยวเพลิง, ภูเขาไฟ, สึนามิ, ทอร์นาโด, หอกน้ำแข็ง, หลุมดำ, กระจกยาตะ, ระฆังทอง ฯลฯ)
 * - ทดสอบจำลองการยิงเอฟเฟคจริงผ่าน ArenaCanvasController ครบทั้ง 85 สกิลบน Mock Canvas 2D Context
 * - ตรวจสอบ Signature Keyword Matching สำหรับท่าไม้ตาย
 */

import skillsData from '../data/skills.json';
import {
  ArenaCanvasController,
  ELEMENT_CANVAS_COLORS,
} from '../ui/arena_canvas';
import {
  SKILL_VFX_PROFILES,
  classifyActionVfxProfile,
} from '../ui/battle_view';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

interface DrawSpy {
  fills: number;
  strokes: number;
}

function createMockCtx(spy: DrawSpy): CanvasRenderingContext2D {
  return {
    save() {},
    restore() {},
    clearRect() {},
    fillRect() { spy.fills++; },
    translate() {},
    rotate() {},
    scale() {},
    beginPath() {},
    closePath() {},
    moveTo() {},
    lineTo() {},
    quadraticCurveTo() {},
    bezierCurveTo() {},
    arc() {},
    ellipse() {},
    roundRect() {},
    createLinearGradient() { return { addColorStop() {} }; },
    fill() { spy.fills++; },
    stroke() { spy.strokes++; },
    set globalCompositeOperation(_v: any) {},
    set globalAlpha(_v: any) {},
    set lineCap(_v: any) {},
    set lineJoin(_v: any) {},
    set lineWidth(_v: any) {},
    set strokeStyle(_v: any) {},
    set fillStyle(_v: any) {},
  } as unknown as CanvasRenderingContext2D;
}

console.log('======================================================================');
console.log('  ทดสอบ Skill VFX System Phase 2: Complete 85-Skill VFX Mapping       ');
console.log('======================================================================\n');

const skills = (skillsData as any).skills as Array<{
  id: string;
  name: string;
  element: string;
  tier: string;
  damageMult: number;
  scope?: string;
}>;

// 1. ตรวจสอบครบทั้ง 90 สกิลใน SKILL_VFX_PROFILES
console.log('【 1. ตรวจสอบความครบถ้วนของ SKILL_VFX_PROFILES (90 สกิล) 】');
assert(skills.length === 90, `พบสกิลทั้งหมด ${skills.length} สกิล (12 ธาตุ + 6 สายไร้ธาตุ)`);
for (const sk of skills) {
  assert(Boolean(SKILL_VFX_PROFILES[sk.id]), `มีโปรไฟล์ VFX สำหรับ ${sk.id} (${sk.name})`);
}

// 2. ตรวจสอบเอฟเฟคเฉพาะสกิลสำคัญตามการวิเคราะห์
console.log('\n【 2. ตรวจสอบความตรงกันของชื่อสกิลกับรูปทรง VFX 】');
const checkSkill = (id: string, name: string, elem: string, dmg: number) =>
  classifyActionVfxProfile({
    actionType: 'skill',
    skillId: id,
    actionName: name,
    skillElement: elem,
    damage: dmg,
    isMiss: false,
  });

const pFireS = checkSkill('fire_s', 'ลูกไฟ', 'fire', 200);
assert(pFireS.archetype === 'projectile' && pFireS.renderProjectileStyle === 'fireball', 'fire_s (ลูกไฟ) -> fireball');

const pFireM1 = checkSkill('fire_m1', 'เขี้ยวเพลิง', 'fire', 210);
assert(pFireM1.specialImpact === 'fang_bite', 'fire_m1 (เขี้ยวเพลิง) -> fang_bite');

const pFireL = checkSkill('fire_l', 'ภูเขาไฟระเบิด', 'fire', 320);
assert(pFireL.renderBeamKind === 'volcano', 'fire_l (ภูเขาไฟระเบิด) -> volcano');

const pWindS = checkSkill('wind_s', 'ใบมีดลม', 'wind', 190);
assert(
  pWindS.renderProjectileStyle === 'crescent_blade' && ELEMENT_CANVAS_COLORS.wind.primary === '#78909c',
  'wind_s (ใบมีดลม) -> crescent_blade สีเทาเงิน'
);

const pWindL = checkSkill('wind_l', 'พายุหมุนยักษ์', 'wind', 310);
assert(pWindL.renderBeamKind === 'tornado', 'wind_l (พายุหมุนยักษ์) -> tornado');

const pWaterL = checkSkill('water_l', 'สึนามิ', 'water', 310);
assert(pWaterL.renderBeamKind === 'tsunami', 'water_l (สึนามิ) -> tsunami');

const pEarthL = checkSkill('earth_l', 'แผ่นดินไหว', 'earth', 310);
assert(pEarthL.archetype === 'heavy_impact' && pEarthL.renderBeamKind === 'quake_fissure', 'earth_l (แผ่นดินไหว) -> quake_fissure');

const pIceM1 = checkSkill('ice_m1', 'หอกน้ำแข็ง', 'ice', 220);
assert(pIceM1.renderProjectileStyle === 'ice_lance', 'ice_m1 (หอกน้ำแข็ง) -> ice_lance');

const pPlantS = checkSkill('plant_s', 'เถาวัลย์ดูดเลือด', 'plant', 180);
assert(pPlantS.renderProjectileStyle === 'vine_drain' && pPlantS.renderBeamKind === 'siphon_tether', 'plant_s (เถาวัลย์ดูดเลือด) -> vine_drain + siphon_tether');

const pPoisonS = checkSkill('poison_s', 'เข็มพิษ', 'poison', 185);
assert(pPoisonS.renderProjectileStyle === 'poison_needle', 'poison_s (เข็มพิษ) -> poison_needle');

const pDarkL = checkSkill('dark_l', 'กลืนกินความมืด', 'dark', 320);
assert(pDarkL.renderBeamKind === 'void_hole', 'dark_l (กลืนกินความมืด) -> void_hole');

const pLightM1 = checkSkill('light_m1', 'แสงพิพากษา', 'light', 230);
assert(pLightM1.renderBeamKind === 'holy_judgement', 'light_m1 (แสงพิพากษา) -> holy_judgement');

const pPsychicM1 = checkSkill('psychic_m1', 'ลำแสงจิตสังหาร', 'psychic', 230);
assert(pPsychicM1.renderBeamKind === 'helix_beam', 'psychic_m1 (ลำแสงจิตสังหาร) -> helix_beam');

const pSecretS = checkSkill('secret_s', 'ฝนสุรา', 'neutral', 160);
assert(pSecretS.renderProjectileStyle === 'alcohol_drop', 'secret_s (ฝนสุรา) -> alcohol_drop');

const pSecretM1 = checkSkill('secret_m1', 'กระจกยาตะ', 'neutral', 190);
assert(pSecretM1.specialImpact === 'yata_mirror', 'secret_m1 (กระจกยาตะ) -> yata_mirror');

const pDefenseS = checkSkill('defense_s', 'เกราะระฆังทอง', 'neutral', 0);
assert(pDefenseS.archetype === 'support_aura' && pDefenseS.specialImpact === 'golden_bell', 'defense_s (เกราะระฆังทอง) -> golden_bell (support_aura)');

const pTrickAoe = checkSkill('trick_aoe', 'ระเบิดควันสับสน', 'neutral', 0);
assert(pTrickAoe.archetype === 'support_aura' && pTrickAoe.specialImpact === 'smoke_bomb', 'trick_aoe (ระเบิดควันสับสน) -> smoke_bomb');

const pCatalystL = checkSkill('catalyst_l', 'ขีดจำกัดสายเลือด', 'neutral', 0);
assert(pCatalystL.archetype === 'support_aura' && pCatalystL.specialImpact === 'crimson_rage', 'catalyst_l (ขีดจำกัดสายเลือด) -> crimson_rage');

// 3. ทดสอบจำลองการยิงเอฟเฟคจริงผ่าน ArenaCanvasController ครบทุกสกิล 85 สกิล
console.log('\n【 3. จำลองการยิงและเรนเดอร์จริงครบทั้ง 85 สกิลบน Canvas 】');
const ctrl = new ArenaCanvasController();
ctrl.setUnitCenterOverride((target) => {
  if (target === 'A') return { x: 220, y: 240, width: 120, height: 140 };
  return { x: 580, y: 240, width: 120, height: 140 };
});

for (const sk of skills) {
  const spy: DrawSpy = { fills: 0, strokes: 0 };
  const ctx = createMockCtx(spy);
  const prof = checkSkill(sk.id, sk.name, sk.element, sk.damageMult > 0 ? 200 : 0);
  const proj = prof.renderProjectileStyle ?? prof.projectileStyle;
  const beam = prof.renderBeamKind ?? prof.beamKind;

  if (prof.archetype === 'projectile') {
    ctrl.spawnProjectile('A', 'B', { style: proj, element: sk.element, count: prof.projectileCount ?? 1, colorOverride: prof.colorOverride });
  } else if (prof.archetype === 'beam_wave') {
    ctrl.spawnBeamWave('A', 'B', { kind: beam, element: sk.element, colorOverride: prof.colorOverride });
    if (prof.specialImpact) {
      ctrl.spawnSpecialImpact('A', 'B', { style: prof.specialImpact, element: sk.element, colorOverride: prof.colorOverride });
    }
  } else if (prof.archetype === 'multi_strike') {
    if (proj) ctrl.spawnProjectile('A', 'B', { style: proj, element: sk.element, colorOverride: prof.colorOverride });
    if (beam) ctrl.spawnBeamWave('A', 'B', { kind: beam, element: sk.element, colorOverride: prof.colorOverride });
    if (prof.specialImpact) ctrl.spawnSpecialImpact('A', 'B', { style: prof.specialImpact, element: sk.element, colorOverride: prof.colorOverride });
    ctrl.spawnSlashBurst('A', 'B', { element: sk.element, colorOverride: prof.colorOverride });
  } else if (prof.archetype === 'melee_rush' || prof.archetype === 'heavy_impact') {
    if (prof.archetype === 'heavy_impact') ctrl.spawnHeavyCrush('B', sk.element, prof.colorOverride);
    if (beam) ctrl.spawnBeamWave('A', 'B', { kind: beam, element: sk.element, colorOverride: prof.colorOverride });
    if (prof.specialImpact) ctrl.spawnSpecialImpact('A', 'B', { style: prof.specialImpact, element: sk.element, colorOverride: prof.colorOverride });
    ctrl.spawnSlashBurst('A', 'B', { element: sk.element, colorOverride: prof.colorOverride });
  } else {
    ctrl.spawnBuffParticles('A', 'buff');
    if (prof.specialImpact) ctrl.spawnSpecialImpact('A', 'A', { style: prof.specialImpact, element: sk.element, colorOverride: prof.colorOverride });
    if (beam) ctrl.spawnBeamWave('A', 'B', { kind: beam, element: sk.element, colorOverride: prof.colorOverride });
    if (proj) ctrl.spawnProjectile('A', 'A', { style: proj, element: sk.element, colorOverride: prof.colorOverride });
  }

  ctrl.stepAndRenderForTest(ctx, 0.08);
  assert(spy.fills + spy.strokes > 0, `สกิล ${sk.id} (${sk.name}) เรนเดอร์จริงสำเร็จ (${spy.fills} fills, ${spy.strokes} strokes)`);
  ctrl.stepAndRenderForTest(ctx, 0.6);
}

// 4. ตรวจสอบ Signature Keyword Matching
console.log('\n【 4. ตรวจสอบ Signature Keyword Profiles 】');
const sigFang = classifyActionVfxProfile({
  actionType: 'signature',
  actionName: 'เขี้ยวเพลิงขย้ำอสุรา',
  skillElement: 'fire',
  damage: 420,
});
assert(sigFang.specialImpact === 'fang_bite', 'Signature มีคำว่า เขี้ยว/ขย้ำ -> fang_bite');

const sigWind = classifyActionVfxProfile({
  actionType: 'signature',
  actionName: 'พายุหมุนวาตภัยสลาตัน',
  skillElement: 'wind',
  damage: 410,
});
assert(sigWind.beamKind === 'tornado' && sigWind.renderProjectileStyle === 'crescent_blade', 'Signature มีคำว่า พายุหมุน/วาตภัย -> tornado + crescent_blade');

console.log('\n✅ ผ่านการทดสอบ Skill VFX System Phase 2 ทั้งหมด 100%!');
