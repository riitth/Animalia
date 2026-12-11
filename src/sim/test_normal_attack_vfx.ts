/**
 * test_normal_attack_vfx.ts: ชุดทดสอบแอนิเมชันโจมตีปกติ 12 ธาตุ (A) และเก็บช่องว่างสกิลธาตุ (C)
 */

import { ArenaCanvasController } from '../ui/arena_canvas';
import {
  NORMAL_ATTACK_VFX_PROFILES,
  classifyActionVfxProfile,
  isMeleeAttackEvent,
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

const MELEE_ELEMENTS = ['fire', 'earth', 'lightning', 'poison', 'dark', 'metal'] as const;
const RANGED_ELEMENTS = ['water', 'wind', 'ice', 'plant', 'light', 'psychic'] as const;
const ALL_12_ELEMENTS = [...MELEE_ELEMENTS, ...RANGED_ELEMENTS] as const;

console.log('======================================================================');
console.log('  ทดสอบ Normal Attack VFX (12 ธาตุ) & Elemental Skill Gap Cleanup     ');
console.log('======================================================================\n');

console.log('【 1. ตรวจสอบโปรไฟล์โจมตีปกติครบ 12 ธาตุ + แยกระยะประชิด/ไกล 】');
for (const elem of ALL_12_ELEMENTS) {
  assert(Boolean(NORMAL_ATTACK_VFX_PROFILES[elem]), `มี NORMAL_ATTACK_VFX_PROFILES สำหรับธาตุ '${elem}'`);
  const prof = classifyActionVfxProfile({ actionType: 'normal', damage: 100 }, elem);
  assert(prof.isBasic === true, `โจมตีปกติธาตุ '${elem}' มี isBasic = true`);
  const isMelee = isMeleeAttackEvent({ actionType: 'normal', damage: 100 }, elem);
  const expectMelee = (MELEE_ELEMENTS as readonly string[]).includes(elem);
  assert(
    isMelee === expectMelee,
    `ธาตุ '${elem}' ระยะ${expectMelee ? 'ประชิด (melee)' : 'ไกล (ranged)'} -> archetype=${prof.archetype}`
  );
}

// ตรวจสอบ fallback ของธาตุ neutral
const neutralBasic = classifyActionVfxProfile({ actionType: 'normal', damage: 80 }, 'neutral');
assert(neutralBasic.archetype === 'melee_rush' && neutralBasic.isBasic === true, 'neutral fallback -> melee_rush (isBasic)');

console.log('\n【 2. ทดสอบเรนเดอร์โจมตีปกติครบ 12 ธาตุบน Mock Canvas 2D 】');
const ctrl = new ArenaCanvasController();
ctrl.setUnitCenterOverride((target) =>
  target === 'A' ? { x: 220, y: 240, width: 120, height: 140 } : { x: 580, y: 240, width: 120, height: 140 }
);

for (const elem of ALL_12_ELEMENTS) {
  const spy: DrawSpy = { fills: 0, strokes: 0 };
  const ctx = createMockCtx(spy);
  const prof = classifyActionVfxProfile({ actionType: 'normal', damage: 120 }, elem);
  const proj = prof.renderProjectileStyle ?? prof.projectileStyle;
  const beam = prof.renderBeamKind ?? prof.beamKind;

  if (prof.archetype === 'projectile') {
    ctrl.spawnProjectile('A', 'B', { style: proj, element: elem, count: prof.projectileCount ?? 1, durationMs: 145 });
    if (prof.specialImpact) ctrl.spawnSpecialImpact('A', 'B', { style: prof.specialImpact, element: elem, durationMs: 260 });
  } else if (prof.archetype === 'beam_wave') {
    ctrl.spawnBeamWave('A', 'B', { kind: beam, element: elem, durationMs: 210, width: 12 });
  } else {
    if (prof.archetype === 'heavy_impact') ctrl.spawnHeavyCrush('B', elem, prof.colorOverride);
    if (prof.specialImpact) ctrl.spawnSpecialImpact('A', 'B', { style: prof.specialImpact, element: elem, durationMs: 270, colorOverride: prof.colorOverride });
    ctrl.spawnSlashBurst('A', 'B', { element: elem, scale: 0.85, colorOverride: prof.colorOverride });
  }

  ctrl.stepAndRenderForTest(ctx, 0.06);
  assert(spy.fills + spy.strokes > 0, `เรนเดอร์โจมตีปกติธาตุ '${elem}' สำเร็จ (${spy.fills} fills, ${spy.strokes} strokes)`);
  ctrl.stepAndRenderForTest(ctx, 0.5);
}

console.log('\n【 3. ตรวจสอบ Phase 4 (C): แยกสกิลที่ซ้ำกันและ Support Aura เมื่อมีดาเมจ 】');
const lM1 = classifyActionVfxProfile({ actionType: 'skill', skillId: 'lightning_m1', skillElement: 'lightning', damage: 180 });
const lM2 = classifyActionVfxProfile({ actionType: 'skill', skillId: 'lightning_m2', skillElement: 'lightning', damage: 140 });
const lL = classifyActionVfxProfile({ actionType: 'skill', skillId: 'lightning_l', skillElement: 'lightning', damage: 240 });
const lAoe = classifyActionVfxProfile({ actionType: 'skill', skillId: 'lightning_aoe', skillElement: 'lightning', damage: 150 });
const lightningKinds = new Set([
  lM1.renderBeamKind ?? lM1.beamKind,
  lM2.renderBeamKind ?? lM2.beamKind,
  lL.renderBeamKind ?? lL.beamKind,
  lAoe.renderBeamKind ?? lAoe.beamKind,
]);
assert(lightningKinds.size === 4, `สายฟ้า 4 สกิลมี beamKind ไม่ซ้ำกันเลย (${Array.from(lightningKinds).join(', ')})`);

const pM1 = classifyActionVfxProfile({ actionType: 'skill', skillId: 'psychic_m1', skillElement: 'psychic', damage: 180 });
const pM2 = classifyActionVfxProfile({ actionType: 'skill', skillId: 'psychic_m2', skillElement: 'psychic', damage: 190 });
const pL = classifyActionVfxProfile({ actionType: 'skill', skillId: 'psychic_l', skillElement: 'psychic', damage: 250 });
const pAoe = classifyActionVfxProfile({ actionType: 'skill', skillId: 'psychic_aoe', skillElement: 'psychic', damage: 160 });
assert(pM1.renderBeamKind === 'helix_beam', 'psychic_m1 -> helix_beam');
assert(pM2.renderBeamKind === 'psychic_shockwave', 'psychic_m2 -> psychic_shockwave');
assert(pL.renderBeamKind === 'helix_beam' && pL.specialImpact === 'world_shatter_psychic_triple_wave', 'psychic_l -> helix_beam + world_shatter_psychic_triple_wave');
assert(pAoe.renderBeamKind === 'psychic_maelstrom', 'psychic_aoe -> psychic_maelstrom');

const darkS = classifyActionVfxProfile({ actionType: 'skill', skillId: 'dark_s', skillElement: 'dark', damage: 160 });
const lightS = classifyActionVfxProfile({ actionType: 'skill', skillId: 'light_s', skillElement: 'light', damage: 160 });
assert(darkS.specialImpact === 'shadow_eclipse_claw', 'dark_s -> shadow_eclipse_claw (แยกจาก wind_m1 และ dark normal)');
assert(lightS.specialImpact === 'solar_halo_burst', 'light_s -> beam + solar_halo_burst (แยกจาก light normal)');

const supportSkills = ['light_aoe', 'water_m2', 'water_aoe', 'earth_aoe', 'plant_aoe', 'poison_aoe', 'ice_m2'] as const;
for (const sid of supportSkills) {
  const noDmg = classifyActionVfxProfile({ actionType: 'skill', skillId: sid, damage: 0 });
  const withDmg = classifyActionVfxProfile({ actionType: 'skill', skillId: sid, damage: 120 });
  assert(noDmg.archetype === 'support_aura', `${sid} (damage=0) -> support_aura`);
  assert(withDmg.archetype !== 'support_aura', `${sid} (damage>0) -> ${withDmg.archetype} (อัปเกรดเป็นท่าโจมตีอัตโนมัติ)`);
}

console.log('\n✅ ผ่านการทดสอบ Normal Attack VFX (12 ธาตุ) & Skill Gap Cleanup ทั้งหมด 100%!');

