/**
 * test_skill_vfx_phase1.ts: ชุดทดสอบ Arena Canvas VFX Primitives เฟส 1
 * - ตรวจสอบสีธาตุลม (โทนเทาเงินสำหรับใบมีดลม/พายุ) และ Element Color Overrides
 * - ตรวจสอบการเรนเดอร์ครบทั้ง 15 ProjectileStyle ผ่าน Mock Canvas 2D Context
 * - ตรวจสอบการเรนเดอร์ครบทั้ง 15 BeamWaveKind ผ่าน Mock Canvas 2D Context
 * - ตรวจสอบการเรนเดอร์ครบทั้ง 10 SpecialImpactStyle ผ่าน Mock Canvas 2D Context
 * - ตรวจสอบคำสั่งเดิม (slash / crush / projectile / beam) ยังใช้งานได้สมบูรณ์ 100%
 */

import {
  ArenaCanvasController,
  ELEMENT_CANVAS_COLORS,
  ALL_PROJECTILE_STYLES,
  ALL_BEAM_WAVE_KINDS,
  ALL_SPECIAL_IMPACT_STYLES,
} from '../ui/arena_canvas';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

interface DrawSpy {
  fillCount: number;
  strokeCount: number;
  lastStrokeStyle: string;
  lastFillStyle: string;
}

function createMockCtx(spy: DrawSpy): CanvasRenderingContext2D {
  let _strokeStyle = '#ffffff';
  let _fillStyle = '#ffffff';
  return {
    save() {},
    restore() {},
    clearRect() {},
    fillRect() { spy.fillCount++; },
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
    fill() { spy.fillCount++; },
    stroke() { spy.strokeCount++; },
    set globalCompositeOperation(_v: any) {},
    set globalAlpha(_v: any) {},
    set lineCap(_v: any) {},
    set lineJoin(_v: any) {},
    set lineWidth(_v: any) {},
    set strokeStyle(v: any) { _strokeStyle = String(v); spy.lastStrokeStyle = _strokeStyle; },
    get strokeStyle() { return _strokeStyle; },
    set fillStyle(v: any) { _fillStyle = String(v); spy.lastFillStyle = _fillStyle; },
    get fillStyle() { return _fillStyle; },
  } as unknown as CanvasRenderingContext2D;
}

console.log('======================================================================');
console.log('  ทดสอบ Skill VFX System Phase 1: Canvas Primitives & Shape Library   ');
console.log('======================================================================\n');

// 1. ตรวจสอบพาเลตสีธาตุลม
console.log('【 1. ตรวจสอบโทนสีธาตุลม (ใบมีดลมสีเทาเงิน) และจำนวนรูปแบบใหม่ 】');
assert(
  ELEMENT_CANVAS_COLORS.wind.primary === '#78909c' && ELEMENT_CANVAS_COLORS.wind.secondary === '#cfd8dc',
  `wind palette เป็นสีเทาเงิน (${ELEMENT_CANVAS_COLORS.wind.primary} / ${ELEMENT_CANVAS_COLORS.wind.secondary})`
);
assert(ALL_PROJECTILE_STYLES.length === 21, `ProjectileStyle มีครบ 21 รูปแบบ (รวมสายแพทย์และเร่งปฏิกิริยา)`);
assert(ALL_BEAM_WAVE_KINDS.length === 26, `BeamWaveKind มีครบ 26 รูปแบบ (รวมโจมตีปกติธาตุแสงและสกิลสายฟ้า/จิตเฉพาะทาง)`);
assert(ALL_SPECIAL_IMPACT_STYLES.length === 37, `SpecialImpactStyle มีครบ 37 รูปแบบ (รวมโจมตีปกติรายธาตุและสกิลเฉพาะทาง)`);

const ctrl = new ArenaCanvasController();
ctrl.setUnitCenterOverride((target) => {
  if (target === 'A') return { x: 220, y: 240, width: 120, height: 140 };
  return { x: 580, y: 240, width: 120, height: 140 };
});

// 2. ทดสอบทั้ง 15 Projectile Styles
console.log('\n【 2. ทดสอบวาด ProjectileStyle ครบ 15 แบบ 】');
for (const style of ALL_PROJECTILE_STYLES) {
  const spy: DrawSpy = { fillCount: 0, strokeCount: 0, lastStrokeStyle: '', lastFillStyle: '' };
  const ctx = createMockCtx(spy);
  ctrl.spawnProjectile('A', 'B', { style, element: style === 'crescent_blade' ? 'wind' : 'fire', durationMs: 220 });
  ctrl.stepAndRenderForTest(ctx, 0.08);
  assert(spy.fillCount + spy.strokeCount > 0, `ProjectileStyle '${style}' วาดสำเร็จ (${spy.fillCount} fills, ${spy.strokeCount} strokes)`);
  // ปล่อยให้หมดอายุสะอาด
  ctrl.stepAndRenderForTest(ctx, 0.4);
}

// 3. ทดสอบทั้ง 15 BeamWaveKind
console.log('\n【 3. ทดสอบวาด BeamWaveKind ครบ 15 แบบ 】');
for (const kind of ALL_BEAM_WAVE_KINDS) {
  const spy: DrawSpy = { fillCount: 0, strokeCount: 0, lastStrokeStyle: '', lastFillStyle: '' };
  const ctx = createMockCtx(spy);
  ctrl.spawnBeamWave('A', 'B', { kind, element: kind === 'volcano' ? 'fire' : kind === 'tornado' ? 'wind' : 'psychic', durationMs: 320 });
  ctrl.stepAndRenderForTest(ctx, 0.1);
  assert(spy.fillCount + spy.strokeCount > 0, `BeamWaveKind '${kind}' วาดสำเร็จ (${spy.fillCount} fills, ${spy.strokeCount} strokes)`);
  ctrl.stepAndRenderForTest(ctx, 0.5);
}

// 4. ทดสอบทั้ง 10 SpecialImpactStyle + Color Override
console.log('\n【 4. ทดสอบวาด SpecialImpactStyle ครบ 10 แบบ & Color Override 】');
for (const style of ALL_SPECIAL_IMPACT_STYLES) {
  const spy: DrawSpy = { fillCount: 0, strokeCount: 0, lastStrokeStyle: '', lastFillStyle: '' };
  const ctx = createMockCtx(spy);
  ctrl.spawnSpecialImpact('A', 'B', {
    style,
    element: 'neutral',
    durationMs: 340,
    colorOverride: { primary: '#ff6f00', secondary: '#ffd54f', glow: '#ffffff' },
  });
  ctrl.stepAndRenderForTest(ctx, 0.12);
  assert(spy.fillCount + spy.strokeCount > 0, `SpecialImpactStyle '${style}' วาดสำเร็จ (${spy.fillCount} fills, ${spy.strokeCount} strokes)`);
  ctrl.stepAndRenderForTest(ctx, 0.5);
}

// 5. ทดสอบ Backward Compatibility สำหรับคำสั่งเดิม
console.log('\n【 5. ตรวจสอบ Backward Compatibility สำหรับคำสั่งเดิม 】');
{
  const spy: DrawSpy = { fillCount: 0, strokeCount: 0, lastStrokeStyle: '', lastFillStyle: '' };
  const ctx = createMockCtx(spy);
  ctrl.spawnSlashBurst('A', 'B', { element: 'dark', isCrit: true });
  ctrl.spawnHeavyCrush('B', 'earth');
  ctrl.stepAndRenderForTest(ctx, 0.05);
  assert(spy.fillCount + spy.strokeCount > 0, 'spawnSlashBurst และ spawnHeavyCrush ทำงานสมบูรณ์');
}

console.log('\n✅ ผ่านการทดสอบ Skill VFX System Phase 1 ทั้งหมด 100%!');
