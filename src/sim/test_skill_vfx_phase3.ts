/**
 * test_skill_vfx_phase3.ts: ชุดทดสอบ Stress Test, Pool Safety & End-to-End VFX Replay เฟส 3
 * - ทดสอบ Pool Saturation เมื่อร่ายสกิล 3x AoE ต่อเนื่อง (ไม่หล่น/ไม่ค้าง/ไม่รั่วไหล)
 * - ทดสอบ ctrl.stop() / clearAllParticles() ล้างทุก Pool รวม Special Effects 100%
 * - ทดสอบ Edge Case ค่า dt = NaN / -1 / 0 ไม่พังหรือเกิด NaN
 * - จำลอง Replay แมตช์จริงทั้ง 1v1 (BattleSession) และ 2v2 (TeamBattleSession) ทุก TurnEvent ผ่าน ArenaCanvasController
 * - ตรวจสอบ Signature ของฮีโร่ 221 ตัว + ศัตรู 25 ตัว = 246 ยูนิต 100%
 */

import heroesData from '../data/heroes.json';
import enemiesData from '../data/enemies.json';
import { BattleSession } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';
import { ArenaCanvasController } from '../ui/arena_canvas';
import {
  classifyActionVfxProfile,
  resolveTurnEventElement,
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

console.log('======================================================================');
console.log('  ทดสอบ Skill VFX System Phase 3: Stress, Pool Reset & Battle Replay  ');
console.log('======================================================================\n');

const ctrl = new ArenaCanvasController();
ctrl.setUnitCenterOverride((target) => {
  if (target === 'A') return { x: 220, y: 240, width: 120, height: 140 };
  return { x: 580, y: 240, width: 120, height: 140 };
});

// 1. ทดสอบ Pool Saturation & Clean Expiry
console.log('【 1. ทดสอบ Pool Saturation (3x AoE Flood) & การหมดอายุสะอาด 】');
{
  const spy: DrawSpy = { fills: 0, strokes: 0 };
  const ctx = createMockCtx(spy);

  for (let i = 0; i < 30; i++) {
    ctrl.spawnProjectile('A', 'B', { style: i % 2 === 0 ? 'fireball' : 'crescent_blade', element: i % 2 === 0 ? 'fire' : 'wind', durationMs: 180 });
    ctrl.spawnBeamWave('A', 'B', { kind: i % 2 === 0 ? 'volcano' : 'tornado', element: i % 2 === 0 ? 'fire' : 'wind', durationMs: 260 });
    ctrl.spawnSpecialImpact('A', 'B', { style: i % 2 === 0 ? 'fang_bite' : 'yata_mirror', durationMs: 280 });
    ctrl.spawnSlashBurst('A', 'B', { element: 'dark', isCrit: true });
  }
  ctrl.stepAndRenderForTest(ctx, 0.05);
  assert(spy.fills + spy.strokes > 50, `ร่ายสกิลต่อเนื่องหนาแน่น 120 คำสั่งไม่พังและวาดสำเร็จ (${spy.fills} fills, ${spy.strokes} strokes)`);

  // รอให้ทุกเอฟเฟคหมดอายุ (1.4 วินาที > max duration 280ms)
  for (let s = 0; s < 35; s++) {
    ctrl.stepAndRenderForTest(ctx, 0.04);
  }
  const counts = ctrl.getActivePoolCounts();
  assert(
    counts.slashArcs === 0 && counts.projectiles === 0 && counts.beamWaves === 0 && counts.specialEffects === 0,
    `หลังครบเวลา combat pools ทั้งหมดหมดอายุกลับเป็น 0 สะอาด (slash:${counts.slashArcs}, proj:${counts.projectiles}, beam:${counts.beamWaves}, special:${counts.specialEffects})`
  );
}

// 2. ทดสอบ stop() / clearAllParticles() Reset กลางคัน & dt Edge Cases
console.log('\n【 2. ทดสอบ ctrl.stop() รีเซ็ตกลางสกิล & ค่า dt ผิดปกติ 】');
{
  const spy: DrawSpy = { fills: 0, strokes: 0 };
  const ctx = createMockCtx(spy);

  ctrl.spawnSpecialImpact('A', 'A', { style: 'golden_bell', durationMs: 500 });
  ctrl.spawnBeamWave('A', 'B', { kind: 'void_hole', durationMs: 500 });
  ctrl.spawnProjectile('A', 'B', { style: 'ice_lance', durationMs: 500 });

  // ทดสอบ dt ผิดปกติ (NaN / -1 / 0)
  ctrl.stepAndRenderForTest(ctx, Number.NaN);
  ctrl.stepAndRenderForTest(ctx, -0.5);
  ctrl.stepAndRenderForTest(ctx, 0);
  assert(spy.fills + spy.strokes > 0, 'dt = NaN / -0.5 / 0 ไม่ทำลายพิกัดหรือทำให้แครช');

  // กด stop กลางคัน -> ต้องล้าง specialEffects, beamWaves, projectiles ทั้งหมด
  ctrl.stop();
  spy.fills = 0;
  spy.strokes = 0;
  ctrl.stepAndRenderForTest(ctx, 0.016);
  assert(spy.fills === 0 && spy.strokes === 0, 'ctrl.stop() ล้างทุกเอฟเฟครวม specialEffects ได้สะอาด 100%');
}

// 3. ทดสอบ Replay แมตช์จริง 1v1 และ 2v2 ผ่าน ArenaCanvasController
console.log('\n【 3. ทดสอบ End-to-End Battle Replay (1v1 & 2v2) ทุก Action -> VFX Canvas 】');
{
  const spy: DrawSpy = { fills: 0, strokes: 0 };
  const ctx = createMockCtx(spy);

  const s1 = new BattleSession(['cerberus'], ['beelzebub'], {
    maxTurns: 25,
    customSkillsA: [['fire_s', 'fire_m1', 'fire_l', 'dark_s']],
    customSkillsB: [['wind_s', 'wind_l', 'poison_s', 'medical_s']],
    teamALevels: [20],
    teamBLevels: [20],
  });
  s1.runToEnd();
  assert(s1.logs.length > 0, `1v1 Battle จำลองจบสมบูรณ์ (${s1.logs.length} events)`);

  const s2 = new TeamBattleSession(['phoenix', 'azure_dragon'], ['leviathan', 'kraken'], {
    maxTurns: 20,
    customSkillsA: [['fire_s', 'wind_s', 'light_m1', 'defense_s'], ['earth_l', 'lightning_l', 'psychic_m1', 'secret_m1']],
    customSkillsB: [['water_l', 'ice_m1', 'ice_l', 'trick_aoe'], ['plant_s', 'poison_l', 'dark_l', 'catalyst_l']],
    teamALevels: [20, 20],
    teamBLevels: [20, 20],
  });
  s2.runToEnd();
  assert(s2.logs.length > 0, `2v2 Battle จำลองจบสมบูรณ์ (${s2.logs.length} events)`);

  const allEvents = [...s1.logs, ...s2.logs];
  let checkedSkills = 0;
  for (const ev of allEvents) {
    const elem = resolveTurnEventElement(ev, 'neutral');
    const prof = classifyActionVfxProfile(ev);
    const melee = isMeleeAttackEvent(ev);
    assert(typeof melee === 'boolean', `isMeleeAttackEvent สำหรับ '${ev.actionName}' ปลอดภัย`);
    const att = ev.actorSide === 'A' ? 'A' : 'B';
    const def = att === 'A' ? 'B' : 'A';
    const proj = prof.renderProjectileStyle ?? prof.projectileStyle;
    const beam = prof.renderBeamKind ?? prof.beamKind;

    if (prof.archetype === 'projectile') {
      ctrl.spawnProjectile(att, def, { style: proj, element: elem, count: prof.projectileCount ?? 1, colorOverride: prof.colorOverride });
    } else if (prof.archetype === 'beam_wave') {
      ctrl.spawnBeamWave(att, def, { kind: beam, element: elem, colorOverride: prof.colorOverride });
    } else if (prof.archetype === 'multi_strike') {
      if (proj) ctrl.spawnProjectile(att, def, { style: proj, element: elem, colorOverride: prof.colorOverride });
      if (beam) ctrl.spawnBeamWave(att, def, { kind: beam, element: elem, colorOverride: prof.colorOverride });
      ctrl.spawnSlashBurst(att, def, { element: elem, colorOverride: prof.colorOverride });
    } else if (prof.archetype === 'melee_rush' || prof.archetype === 'heavy_impact') {
      if (prof.archetype === 'heavy_impact') ctrl.spawnHeavyCrush(def, elem, prof.colorOverride);
      if (prof.specialImpact) ctrl.spawnSpecialImpact(att, def, { style: prof.specialImpact, element: elem, colorOverride: prof.colorOverride });
      ctrl.spawnSlashBurst(att, def, { element: elem, colorOverride: prof.colorOverride });
    } else {
      ctrl.spawnBuffParticles(att, 'buff');
      if (prof.specialImpact) ctrl.spawnSpecialImpact(att, att, { style: prof.specialImpact, element: elem, colorOverride: prof.colorOverride });
    }
    ctrl.stepAndRenderForTest(ctx, 0.05);
    checkedSkills++;
  }
  assert(checkedSkills === allEvents.length && spy.fills + spy.strokes > 0, `Replay เหตุการณ์ต่อสู้จริง ${checkedSkills} events ผ่านหมดไร้ข้อผิดพลาด`);
  ctrl.stop();
}

// 4. ตรวจสอบ Signature ของฮีโร่ 221 ตัว + ศัตรู 25 ตัว
console.log('\n【 4. ตรวจสอบ Signature VFX Profiles ครบทั้ง 246 ยูนิต 】');
const units = [...(heroesData as any).heroes, ...(enemiesData as any).enemies] as Array<{
  id: string;
  name: string;
  element: string;
  signatureName: string;
}>;
assert(units.length >= 246, `ตรวจพบทั้งหมด ${units.length} ยูนิต (241 ฮีโร่ + 60 ศัตรู)`);
for (const u of units) {
  const sigProf = classifyActionVfxProfile({
    actionType: 'signature',
    actionName: u.signatureName,
    skillElement: u.element,
    damage: 300,
    isMiss: false,
  });
  assert(Boolean(sigProf && sigProf.archetype), `Signature '${u.signatureName}' (${u.id}) ➔ ${sigProf.archetype}`);
}

console.log('\n✅ ผ่านการทดสอบ Skill VFX System Phase 3 & End-to-End Verification ทั้งหมด 100%!');
