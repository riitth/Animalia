/**
 * Test Suite: Pet Accessory & Equipment System — Phase 5 (Accessory Set Bonuses)
 * 
 * ครอบคลุม:
 * 1. ตรวจสอบแม่แบบชุดเซ็ต (Accessory Sets Catalog) และการเปิดใช้งานโบนัส 2 ชิ้น / 4 ชิ้น
 * 2. ตรวจสอบการรวมสเตตัสและการบันทึก activeSet2pc และ activeSet4pc ใน computeHeroEquippedAccessoryStats
 * 3. กลไกพาสซีฟเซ็ตผู้พิทักษ์ป่าลึก (Forest Guardian) 4 ชิ้น: กางม่านเกราะ 25% Max HP นาน 2 เทิร์น
 * 4. กลไกพาสซีฟเซ็ตวายุพริบตา (Zephyr Swift) 4 ชิ้น: เพิ่มเกจ Signature เริ่มต้นทันที +25%
 * 5. กลไกพาสซีฟเซ็ตปราการศิลาไททัน (Titan Granite) 4 ชิ้น: ต้านทานสถานะควบคุม (CC Resistance 35%)
 * 6. กลไกพาสซีฟเซ็ตพยัคฆ์คำราม (Roaring Beast) 4 ชิ้น: คริติคอลทะลุเกราะ Ignore DEF 25%
 * 7. ตรวจสอบการผสานการทำงานในระบบต่อสู้แบบทีม 2v2 (Team Combat Integration)
 */

import {
  ACCESSORY_SETS,
  computeActiveSetBonuses,
  computeHeroEquippedAccessoryStats,
  combineAccessoryStats,
  type AccessoryItem,
  type AccessorySlot,
  type AccessoryStats,
} from '../engine/equipment_manager';
import {
  createFighter,
  BattleSession,
  applyEffectToTarget,
} from '../engine/combat';
import {
  TeamBattleSession,
  createTeamFighter,
} from '../engine/team_combat';
import { saveManager, type PlayerSaveData } from '../engine/save_manager';

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`  ✓ ${message}`);
}

console.log('='.repeat(70));
console.log('  ทดสอบระบบเซ็ตโบนัสเครื่องประดับ Phase 5: Accessory Set Bonuses');
console.log('='.repeat(70));

function makeSetItem(instanceId: string, setId: string, slotType: 'bracelet' | 'necklace' | 'ring'): AccessoryItem {
  return {
    instanceId,
    defId: `acc_${setId}_${slotType}`,
    name: `${setId} ${slotType}`,
    slotType,
    rarity: 'A',
    enhanceLevel: 0,
    baseStats: { atk: 10, def: 10, maxHp: 50 },
    enchants: [],
    setId,
    icon: '💍',
    description: `ไอเทมเซ็ต ${setId}`,
    createdAt: Date.now(),
  };
}

// ============================================================================
// 1. ตรวจสอบแม่แบบชุดเซ็ต (Accessory Sets Catalog) และการเปิดใช้งานโบนัส 2 ชิ้น / 4 ชิ้น
// ============================================================================
console.log('\n【 1. ตรวจสอบแม่แบบชุดเซ็ต (Accessory Sets Catalog) 】');
const setKeys = Object.keys(ACCESSORY_SETS);
assert(setKeys.includes('roaring_beast'), 'พบชุดเซ็ต roaring_beast');
assert(setKeys.includes('forest_guardian'), 'พบชุดเซ็ต forest_guardian');
assert(setKeys.includes('zephyr_swift'), 'พบชุดเซ็ต zephyr_swift');
assert(setKeys.includes('titan_granite'), 'พบชุดเซ็ต titan_granite');
assert(setKeys.includes('abyssal_leviathan'), 'พบชุดเซ็ต abyssal_leviathan');
assert(setKeys.includes('celestial_dragon'), 'พบชุดเซ็ต celestial_dragon');
assert(setKeys.includes('primordial_behemoth'), 'พบชุดเซ็ต primordial_behemoth');

// ตรวจสอบการคำนวณ activeSets เมื่อใส่ 2 ชิ้น และ 4 ชิ้น
const mockEquipped2pc: Record<AccessorySlot, AccessoryItem | null> = {
  bracelet: makeSetItem('i1', 'roaring_beast', 'bracelet'),
  necklace: makeSetItem('i2', 'roaring_beast', 'necklace'),
  ring_left: null,
  ring_right: null,
};
const sets2pc = computeActiveSetBonuses(mockEquipped2pc);
assert(sets2pc.length === 1, 'ตรวจพบ 1 ชุดเซ็ตเมื่อใส่ 2 ชิ้น');
assert(sets2pc[0].active2pc === true, 'โบนัส 2 ชิ้นเปิดใช้งาน');
assert(sets2pc[0].active4pc === false, 'โบนัส 4 ชิ้นยังไม่เปิดใช้งานเมื่อมี 2 ชิ้น');

const mockEquipped4pc: Record<AccessorySlot, AccessoryItem | null> = {
  bracelet: makeSetItem('i1', 'roaring_beast', 'bracelet'),
  necklace: makeSetItem('i2', 'roaring_beast', 'necklace'),
  ring_left: makeSetItem('i3', 'roaring_beast', 'ring'),
  ring_right: makeSetItem('i4', 'roaring_beast', 'ring'),
};
const sets4pc = computeActiveSetBonuses(mockEquipped4pc);
assert(sets4pc.length === 1, 'ตรวจพบ 1 ชุดเซ็ตเมื่อใส่ 4 ชิ้น');
assert(sets4pc[0].active2pc === true, 'โบนัส 2 ชิ้นเปิดใช้งาน');
assert(sets4pc[0].active4pc === true, 'โบนัส 4 ชิ้นเปิดใช้งานเมื่อครบ 4 ชิ้น');

// ============================================================================
// 2. ตรวจสอบการส่งต่อ activeSet2pc และ activeSet4pc
// ============================================================================
console.log('\n【 2. ตรวจสอบ activeSet2pc และ activeSet4pc ใน computeHeroEquippedAccessoryStats 】');
const mockSave: PlayerSaveData = JSON.parse(JSON.stringify(saveManager.getData()));
mockSave.inventory.accessories = {
  i1: makeSetItem('i1', 'forest_guardian', 'bracelet'),
  i2: makeSetItem('i2', 'forest_guardian', 'necklace'),
  i3: makeSetItem('i3', 'forest_guardian', 'ring'),
  i4: makeSetItem('i4', 'forest_guardian', 'ring'),
};
mockSave.ownedHeroes['rooster'].equippedAccessories = {
  bracelet: 'i1',
  necklace: 'i2',
  ring_left: 'i3',
  ring_right: 'i4',
};

const fgStats = computeHeroEquippedAccessoryStats('rooster', mockSave);
assert(Array.isArray(fgStats.activeSet2pc), 'activeSet2pc เป็น array');
assert(Array.isArray(fgStats.activeSet4pc), 'activeSet4pc เป็น array');
assert(fgStats.activeSet2pc?.includes('forest_guardian') === true, 'activeSet2pc มี forest_guardian');
assert(fgStats.activeSet4pc?.includes('forest_guardian') === true, 'activeSet4pc มี forest_guardian');

// ตรวจสอบ combineAccessoryStats รวม activeSet ถูกต้อง
const comb = combineAccessoryStats(
  { atk: 10, activeSet2pc: ['roaring_beast'] },
  { atk: 20, activeSet4pc: ['zephyr_swift'] }
);
assert(comb.atk === 30, 'รวมค่าพลัง ATK ถูกต้อง (30)');
assert(comb.activeSet2pc?.includes('roaring_beast') === true, 'combineAccessoryStats เก็บ activeSet2pc เดิม');
assert(comb.activeSet4pc?.includes('zephyr_swift') === true, 'combineAccessoryStats เพิ่ม activeSet4pc ใหม่');

// ============================================================================
// 3. เซ็ตผู้พิทักษ์ป่าลึก (Forest Guardian) 4 ชิ้น: ม่านเกราะป้องกัน 25% Max HP นาน 2 เทิร์น
// ============================================================================
console.log('\n【 3. ตรวจสอบพาสซีฟเซ็ตผู้พิทักษ์ป่าลึก (Forest Guardian) 4 ชิ้น 】');
const fg4pcAcc: AccessoryStats = {
  maxHp: 200,
  def: 40,
  activeSet4pc: ['forest_guardian'],
};
const fgFighter = createFighter('buffalo', undefined, 10, 1, fg4pcAcc);
const expectedFgShield = Math.round(fgFighter.baseStats.maxHp * 0.25);
assert(fgFighter.shield === expectedFgShield, `เกราะเริ่มต้นต้องเท่ากับ 25% Max HP (${fgFighter.shield} === ${expectedFgShield})`);
assert(fgFighter.effects.some(e => e.type === 'shield' && e.duration === 2), 'มีสถานะ shield ติดตัวระยะเวลา 2 เทิร์น');

// ตรวจสอบในการต่อสู้จริง เกราะดูดซับดาเมจได้
const fgBattle = new BattleSession(['buffalo'], ['cat'], {
  accessoryStatsA: [fg4pcAcc],
  enableSkillEffects: false,
});
assert(fgBattle.teamA.fighters[0].shield > 0, 'ใน BattleSession ตัวละครเปิดฉากมามีเกราะ 25% Max HP');

// ============================================================================
// 4. เซ็ตวายุพริบตา (Zephyr Swift) 4 ชิ้น: เริ่มต้นการต่อสู้ เกจไม้ตาย +25% ทันที
// ============================================================================
console.log('\n【 4. ตรวจสอบพาสซีฟเซ็ตวายุพริบตา (Zephyr Swift) 4 ชิ้น 】');
const normalFighter = createFighter('rooster', undefined, 1, 1, null);
const baseGauge = normalFighter.gauge;

const zephyr4pcAcc: AccessoryStats = {
  spd: 43,
  activeSet4pc: ['zephyr_swift'],
};
const zephyrFighter = createFighter('rooster', undefined, 1, 1, zephyr4pcAcc);
assert(
  zephyrFighter.gauge === baseGauge + 25,
  `เกจเริ่มต้นต้องเพิ่มขึ้น 25 แต้ม (${zephyrFighter.gauge} === ${baseGauge + 25})`
);

// ตรวจสอบใน BattleSession
const zephyrBattle = new BattleSession(['rooster'], ['cat'], {
  accessoryStatsA: [zephyr4pcAcc],
  enableSkillEffects: false,
});
assert(zephyrBattle.teamA.fighters[0].gauge === baseGauge + 25, 'ใน BattleSession เกจเปิดฉาก +25% ทันที');

// ============================================================================
// 5. เซ็ตปราการศิลาไททัน (Titan Granite) 4 ชิ้น: CC Resistance 35%
// ============================================================================
console.log('\n【 5. ตรวจสอบพาสซีฟเซ็ตปราการศิลาไททัน (Titan Granite) 4 ชิ้น 】');
const titan4pcAcc: AccessoryStats = {
  def: 75,
  activeSet4pc: ['titan_granite'],
};
const titanFighter = createFighter('buffalo', undefined, 10, 1, titan4pcAcc);
const regularFighter = createFighter('buffalo', undefined, 10, 1, null);

// ทดสอบต้านทาน CC โดยจำลองการติดสถานะ stun, paralysis, freeze, root
let resistCount = 0;
const trials = 1000;
for (let i = 0; i < trials; i++) {
  // สร้าง dummy fighter เพื่อทดสอบ applyEffectToTarget
  const testTarget = createFighter('buffalo', undefined, 1, 1, titan4pcAcc);
  // ล้าง ccResistStacks เพื่อทดสอบเฉพาะโบนัสเซ็ต 35%
  testTarget.ccResistStacks = 0;
  const res = applyEffectToTarget(testTarget, { type: 'stun', duration: 1 }, true);
  if (res && res.includes('ปราการศิลาไททัน 4 ชิ้น')) {
    resistCount++;
  }
}
const resistRate = resistCount / trials;
console.log(`  -> สถิติการต้านทานสถานะสตันจากการทดสอบ ${trials} ครั้ง: ${(resistRate * 100).toFixed(1)}% (เป้าหมาย 35%)`);
assert(resistRate >= 0.28 && resistRate <= 0.42, 'อัตราการต้านทาน CC สอดคล้องกับค่าเป้าหมาย 35% (อยู่ในช่วง 28%-42%)');

// ตรวจสอบว่าดีบัฟปกติที่ไม่ใช่ CC เช่น burn, poison ไม่ได้รับผลต้านทานจากเซ็ตศิลา
const testBurnTarget = createFighter('buffalo', undefined, 1, 1, titan4pcAcc);
const burnRes = applyEffectToTarget(testBurnTarget, { type: 'burn', duration: 2 }, true);
assert(burnRes !== null && burnRes.includes('ติดเผาไหม้'), 'ดีบัฟเผาไหม้ไม่ถูกต้านทานโดยเซ็ตศิลา');

// ============================================================================
// 6. เซ็ตพยัคฆ์คำราม (Roaring Beast) 4 ชิ้น: คริติคอลทะลุเกราะ Ignore DEF 25%
// ============================================================================
console.log('\n【 6. ตรวจสอบพาสซีฟเซ็ตพยัคฆ์คำราม (Roaring Beast) 4 ชิ้น 】');
const rb4pcAcc: AccessoryStats = {
  cri: 15,
  activeSet4pc: ['roaring_beast'],
};
const rbAttacker = createFighter('cat', undefined, 10, 1, rb4pcAcc);
assert(rbAttacker.accessoryStats?.activeSet4pc?.includes('roaring_beast') === true, 'ผู้โจมตีมี roaring_beast 4 ชิ้น');

// รัน BattleSession 1v1 ระหว่าง cat (Roaring Beast 4pc) และ buffalo (DEF สูง)
let foundRoaringProc = false;
for (let battleIdx = 0; battleIdx < 10; battleIdx++) {
  const rbBattle = new BattleSession(['cat'], ['buffalo'], {
    accessoryStatsA: [rb4pcAcc],
    enableSkillEffects: true,
    maxTurns: 30,
  });
  rbBattle.runToEnd();
  for (const log of rbBattle.logs) {
    if (log.appliedEffects && log.appliedEffects.some(e => e.includes('คำรามพยัคฆ์ 4 ชิ้น: คริติคอลทะลุเกราะ 25%'))) {
      foundRoaringProc = true;
      break;
    }
  }
  if (foundRoaringProc) break;
}
assert(foundRoaringProc, 'พบข้อความใน TurnEvent ยืนยันการทำงานของ [คำรามพยัคฆ์ 4 ชิ้น: คริติคอลทะลุเกราะ 25%]');

// ============================================================================
// 7. การผสานการทำงานในระบบต่อสู้แบบทีม 2v2 (Team Combat Integration)
// ============================================================================
console.log('\n【 7. ตรวจสอบการทำงานในระบบต่อสู้แบบทีม (Team Combat 2v2) 】');
// ตรวจสอบ createTeamFighter รับและผสานเซ็ตโบนัสครบ
const teamFighterFG = createTeamFighter('buffalo', 'A', 0, undefined, undefined, 10, 1, fg4pcAcc);
assert(teamFighterFG.shield === Math.round(teamFighterFG.baseStats.maxHp * 0.25), 'Team Fighter มีเกราะป่าลึก 25% Max HP');

const teamFighterZephyr = createTeamFighter('rooster', 'A', 1, undefined, undefined, 10, 1, zephyr4pcAcc);
assert(teamFighterZephyr.gauge >= 25, 'Team Fighter มีเกจวายุพริบตาเริ่มต้น +25%');

// ทดสอบเปิดฉาก TeamBattleSession
const teamBattle = new TeamBattleSession(
  ['buffalo', 'rooster'],
  ['cat', 'tapir'],
  {
    accessoryStatsA: [fg4pcAcc, zephyr4pcAcc],
    accessoryStatsB: [titan4pcAcc, rb4pcAcc],
    enableSkillEffects: true,
  }
);
assert(teamBattle.squadA.fighters[0].shield > 0, 'Squad A fighter 0 มีม่านเกราะป่าลึกเริ่มต้น');
assert(teamBattle.squadA.fighters[1].gauge >= 25, 'Squad A fighter 1 มีเกจวายุพริบตาเริ่มต้น');
assert(teamBattle.squadB.fighters[0].accessoryStats?.activeSet4pc?.includes('titan_granite') === true, 'Squad B fighter 0 มีเซ็ตปราการศิลา');
assert(teamBattle.squadB.fighters[1].accessoryStats?.activeSet4pc?.includes('roaring_beast') === true, 'Squad B fighter 1 มีเซ็ตพยัคฆ์คำราม');

// รันเทิร์นใน TeamBattleSession เพื่อยืนยันว่าการคำนวณผ่านไม่มี runtime errors
teamBattle.runToEnd();
assert(teamBattle.winner !== null, 'TeamBattleSession ทำงานจนจบการแข่งขันและได้ผลผู้ชนะ');

console.log('\n' + '='.repeat(70));
console.log('  🎉 การทดสอบระบบเซ็ตโบนัสเครื่องประดับ (Phase 5) ผ่านฉลุย 100%!');
console.log('='.repeat(70));
