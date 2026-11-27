/**
 * test_ss_controllers.ts: จำลองและทดสอบความถูกต้องของสัตว์มายาระดับ SS สาย CONTROLLER ครบทั้ง 11 ธาตุ
 * - ตรวจสอบความครบถ้วนครบทุก 11 ธาตุ และไม่ซ้ำซ้อนกับสัตว์ SS อื่นๆ ในระบบ
 * - ตรวจสอบความถูกต้องของสเตตัส (ผลรวม = 182 ทุกตัว) และบทบาท (Controller, preferredRow = mid/back)
 * - ตรวจสอบ Signature Description, Animal Lore, Default Skills และ Avatar Emoji
 * - ตรวจสอบ Ability ต้านทานสถานะและการจำลองต่อสู้ทั้ง 1v1 และ 2v2 Tactical Grid
 */

import heroesData from '../data/heroes.json';
import elementsData from '../data/elements.json';
import skillsData from '../data/skills.json';
import sigDescriptions from '../data/signature_descriptions.json';
import animalLore from '../data/animal_lore.json';
import { BattleSession, applyEffectToTarget, createFighter, getBeeSwarmCount, addBeeSwarmStacks, consumeBeeSwarmStacks } from '../engine/combat';
import { TeamBattleSession, createTeamFighter } from '../engine/team_combat';
import { formatStatusEffectBadge, getFighterAvatarEmoji } from '../ui/battle_view';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

const ALL_HEROES = (heroesData as any).heroes as any[];
const HERO_MAP = new Map<string, any>(ALL_HEROES.map((h) => [h.id, h]));
const SKILL_IDS = new Set<string>(((skillsData as any).skills as any[]).map((s) => s.id));
const EXPECTED_ELEMENTS = ((elementsData as any).elements as any[]).map((e) => e.id);

const SS_CONTROLLERS = [
  'catoblepas',  // earth
  'charybdis',   // water
  'pegasus',     // wind
  'chimera',     // fire
  'kui',         // lightning
  'hraesvelgr',  // ice
  'bakedanuki',  // plant
  'queen_bee',   // poison
  'apophis',     // dark
  'bai_ze',      // light
  'qilin',       // psychic (existing SS controller)
];

console.log('======================================================================');
console.log('  ทดสอบระบบสัตว์มายา SS สาย CONTROLLER ครบทั้ง 11 ธาตุ               ');
console.log('======================================================================\n');

// 1. ตรวจสอบความไม่ซ้ำซ้อนและครบทุก 11 ธาตุ
console.log('【 1. ตรวจสอบ ID/ชื่อ ไม่ซ้ำซ้อน และครบทั้ง 11 ธาตุ 】');
const heroIds = ALL_HEROES.map((h) => h.id);
assert(new Set(heroIds).size === heroIds.length, `ไม่มี hero id ซ้ำใน heroes.json (ทั้งหมด ${heroIds.length} ตัว)`);

const ssIds = ALL_HEROES.filter((h) => h.rarity === 'SS').map((h) => h.id);
assert(new Set(ssIds).size === ssIds.length, `ไม่มีสัตว์ SS ซ้ำกัน (รวมสัตว์ SS ทั้งหมด ${ssIds.length} ตัว)`);

const coveredElements = new Set<string>();
for (const id of SS_CONTROLLERS) {
  const hero = HERO_MAP.get(id);
  assert(hero !== undefined, `พบข้อมูลฮีโร่ ${id} ใน heroes.json`);
  assert(hero.rarity === 'SS', `${id} (${hero.name}) มีระดับ SS`);
  assert(hero.role === 'Controller', `${id} (${hero.name}) มีบทบาท Controller`);
  coveredElements.add(hero.element);

  const otherSSSameName = ALL_HEROES.filter((h) => h.rarity === 'SS' && h.id !== id && h.name === hero.name);
  assert(otherSSSameName.length === 0, `${id} ใช้ชื่อ "${hero.name}" ไม่ซ้ำกับสัตว์ SS ตัวอื่น`);
}
for (const el of EXPECTED_ELEMENTS) {
  assert(coveredElements.has(el), `ธาตุ ${el} มีสัตว์ SS สาย Controller ครบถ้วน`);
}

// 2. ตรวจสอบสเตตัส งบประมาณ 182, Archetype, Skills, Lore และ Emoji
console.log('\n【 2. ตรวจสอบสเตตัส (Budget 182), Skills, Signature & Lore 】');
const shares = (heroesData as any).archetypeShares as Record<string, [number, number, number]>;
for (const id of SS_CONTROLLERS) {
  const hero = HERO_MAP.get(id);
  const sum = hero.str + hero.agi + hero.sta;
  assert(sum === 182, `${id} สเตตัสรวม ${hero.str} + ${hero.agi} + ${hero.sta} = ${sum} (ตรงตามงบ 182)`);
  assert(hero.preferredRow === 'mid' || hero.preferredRow === 'back', `${id} ยืนตำแหน่ง Controller (${hero.preferredRow})`);
  assert(Array.isArray(hero.defaultSkills) && hero.defaultSkills.length === 4, `${id} มี defaultSkills 4 สกิล`);
  for (const skId of hero.defaultSkills) {
    assert(SKILL_IDS.has(skId), `${id} สกิล ${skId} มีอยู่จริงใน skills.json`);
  }
  const arch = shares[hero.archetype];
  assert(Array.isArray(arch) && Math.abs(arch[0] + arch[1] + arch[2] - 1) < 0.01, `${id} archetype ${hero.archetype} สัดส่วนรวม = 1.0`);

  const sigDesc = (sigDescriptions as Record<string, string>)[id];
  assert(typeof sigDesc === 'string' && sigDesc.length > 10, `${id} มีคำอธิบายท่าไม้ตายใน signature_descriptions.json`);

  const lore = (animalLore as Record<string, any>)[id];
  assert(lore && lore.scientificName && lore.combatConnection, `${id} มี Lore ครบถ้วนใน animal_lore.json`);

  const emoji = getFighterAvatarEmoji(id);
  assert(Boolean(emoji) && emoji !== '❓', `${id} มี Emoji ประจำตัว: ${emoji}`);
}

// 3. ตรวจสอบ Ability ต้านทานสถานะของ SS Controllers
console.log('\n【 3. ตรวจสอบ Ability ต้านทานสถานะและการทำงานเฉพาะทาง 】');
const catoblepasF = createFighter('catoblepas');
const stoneMsg = applyEffectToTarget(catoblepasF, { type: 'stone_curse', duration: 2 }, true);
assert(Boolean(stoneMsg && stoneMsg.includes('ภูมิคุ้มกัน')), `คาโตเบลปัสต้านทาน Stone Curse (${stoneMsg})`);

const kuiF = createFighter('kui');
const stunMsg = applyEffectToTarget(kuiF, { type: 'stun', duration: 2 }, true);
const paraMsg = applyEffectToTarget(kuiF, { type: 'paralysis', duration: 2 }, true);
assert(Boolean(stunMsg && paraMsg), `พญาขุยต้านทาน Stun & Paralysis (${stunMsg})`);

const hraesvelgrF = createFighter('hraesvelgr');
const freezeMsg = applyEffectToTarget(hraesvelgrF, { type: 'freeze', duration: 2 }, true);
assert(Boolean(freezeMsg && freezeMsg.includes('ภูมิคุ้มกัน')), `ฮราเอสเวลก์ต้านทาน Freeze (${freezeMsg})`);

const apophisF = createFighter('apophis');
const curseMsg = applyEffectToTarget(apophisF, { type: 'curse', duration: 999 }, true);
assert(Boolean(curseMsg && curseMsg.includes('ภูมิคุ้มกัน')), `อะโพฟิสต้านทาน Curse (${curseMsg})`);

const baiZeF = createFighter('bai_ze');
const silenceMsg = applyEffectToTarget(baiZeF, { type: 'silence', duration: 2 }, true);
assert(Boolean(silenceMsg && silenceMsg.includes('ภูมิคุ้มกัน')), `เฟิ่งหวงต้านทาน Silence (${silenceMsg})`);

const queenBeeF = createFighter('queen_bee');
const poisonMsg = applyEffectToTarget(queenBeeF, { type: 'poison', duration: 3, stacks: 1 }, true);
assert(Boolean(poisonMsg && poisonMsg.includes('ภูมิคุ้มกัน')), `พญาราชินีผึ้งต้านทาน Poison (${poisonMsg})`);

// 4. ทดสอบจำลองต่อสู้ 1v1 สำหรับ SS Controllers ทุกตัว
console.log('\n【 4. ทดสอบจำลองต่อสู้ 1v1 สำหรับ SS Controllers ครบทุกธาตุ 】');
for (const id of SS_CONTROLLERS) {
  const session = new BattleSession([id], ['xuanwu'], {
    enableAbilities: true,
    enableSkillEffects: true,
  });
  session.teamA.autoCastSignature = true;
  session.teamB.autoCastSignature = true;
  const outcome = session.runToEnd();
  assert(outcome === 'A' || outcome === 'B' || outcome === 'draw', `1v1 ของ ${id} จบสมบูรณ์ (ผล: ${outcome}, ${session.turn} เทิร์น)`);
}

// 5. ทดสอบ Role Affinity & การจำลอง 2v2 Tactical Grid สำหรับ SS Controllers
console.log('\n【 5. ทดสอบ 2v2 Tactical Grid & Role Affinity สำหรับ SS Controllers 】');
for (const id of SS_CONTROLLERS) {
  const tf = createTeamFighter(id, 'A', 0);
  assert(tf.roleAffinityActive === true, `${id} ได้รับ Role Affinity (${tf.roleAffinityDesc})`);
}

for (let i = 0; i < SS_CONTROLLERS.length - 1; i += 2) {
  const id1 = SS_CONTROLLERS[i];
  const id2 = SS_CONTROLLERS[i + 1];
  const teamSession = new TeamBattleSession(
    [id1, id2],
    ['behemoth', 'baku'],
    {
      enableAbilities: true,
      enableSkillEffects: true,
      maxTurns: 30,
    }
  );
  const res = teamSession.runToEnd();
  assert(res === 'A' || res === 'B' || res === 'DRAW', `2v2 ของคู่ [${id1}, ${id2}] จบสมบูรณ์ (ผล: ${res}, ${teamSession.round} รอบ)`);
}

// 6. ทดสอบกลไกเฉพาะของ พญาราชินีผึ้ง (queen_bee) แบบ B (คงเพดาน 2 ชั้น + พิษซึม) & วงจร 2 (ต่อยแล้วหาย & เสกใหม่)
console.log('\n【 6. ทดสอบกลไกเฉพาะ พญาราชินีผึ้ง (queen_bee) 】');
assert(getFighterAvatarEmoji('queen_bee') === '🐝', 'พญาราชินีผึ้งใช้ไอคอนรูปผึ้ง (🐝)');
const beeBadge = formatStatusEffectBadge({ type: 'bee_swarm', stacks: 3, duration: 999 });
assert(beeBadge.icon === '🐝' && beeBadge.text.includes('×3') && beeBadge.isBuff, `ป้ายสถานะ bee_swarm แสดงผลถูกต้อง (${beeBadge.text})`);

const beeUnit = createFighter('queen_bee');
assert(getBeeSwarmCount(beeUnit) === 0, 'นอกสนามยังไม่มีสแต็กผึ้ง');
addBeeSwarmStacks(beeUnit, 5);
assert(getBeeSwarmCount(beeUnit) === 3, 'เสกผึ้งจำกัดเพดานสูงสุด 3 ตัว');
consumeBeeSwarmStacks(beeUnit, 3);
assert(getBeeSwarmCount(beeUnit) === 0 && !beeUnit.effects.some(e => e.type === 'bee_swarm'), 'เมื่อผึ้งต่อยแล้วหายไป สถานะ bee_swarm ถูกลบออกทันที');

const origRandomBee = Math.random;
try {
  Math.random = () => 0.1;

  // 6.1 ทดสอบ 1v1: เริ่ม 3 ตัว -> รุมต่อยอัดพิษเต็ม 2 ชั้น + กระตุ้นพิษซึม 4% โดยไม่ทำดาเมจ ATK ตรง -> ผึ้งหายไป -> ต้นเทิร์นหน้าเสกใหม่
  const sb1 = new BattleSession(['queen_bee'], ['sloth'], { enableAbilities: true, enableSkillEffects: true });
  const qb1 = sb1.teamA.fighters[0];
  const eb1 = sb1.teamB.fighters[0];
  assert(getBeeSwarmCount(qb1) === 3, '1v1 เริ่มศึกพญาราชินีผึ้งเสกผึ้งไว้ 3 ตัว');
  qb1.baseStats.spd = 999;
  eb1.baseStats.spd = 10;
  qb1.skillSlots = ['trick_aoe'];
  qb1.sp = 100;
  qb1.gauge = 0;
  const eHpStart1 = eb1.hp;
  sb1.stepTurn();
  const trickEv = sb1.logs.find(ev => ev.actorName === qb1.name && ev.actionType === 'skill');
  assert(Boolean(trickEv && trickEv.damage === 0), '1v1 สกิลไม่ทำดาเมจตรง (damage === 0) แต่ฝูงผึ้งบินรุมต่อย');
  assert(Boolean(trickEv?.appliedEffects.some(t => t.includes('ฝูงผึ้ง 3 ตัวรุมต่อย') && t.includes('พิษซึมทันที'))), '1v1 ผึ้ง 3 ตัวอัดพิษเต็ม 2 ชั้นแล้วกระตุ้นพิษซึม 4% Max HP ทันที');
  const ebPoison1 = eb1.effects.find(e => e.type === 'poison');
  assert(Boolean(ebPoison1 && ebPoison1.stacks === 2), `1v1 แบบ B คงเพดานพิษสูงสุดไม่เกิน 2 ชั้น (ได้ ${ebPoison1?.stacks ?? 0} ชั้น)`);
  assert(eb1.hp < eHpStart1, '1v1 ศัตรูเสีย HP จากพิษซึมสะสมของฝูงผึ้งจริง');
  assert(getBeeSwarmCount(qb1) === 0, '1v1 วงจร 2: หลังผึ้ง 3 ตัวรุมต่อยแล้ว ผึ้งหายไปทันที (0/3)');

  // เทิร์นที่ 2 ต้นเทิร์นต้องเสกผึ้งใหม่ (+2~3 ตัว)
  qb1.sp = 0;
  sb1.stepTurn();
  const summonNote = sb1.logs.find(ev => ev.turn === 2 && ev.actionType === 'status' && ev.actionName.includes('เสกผึ้งพิทักษ์'));
  assert(Boolean(summonNote), '1v1 เทิร์นถัดไปต้นเทิร์นเสกผึ้งพิทักษ์ชุดใหม่กลับมาอัดพิษต่อเนื่อง');
  assert(getBeeSwarmCount(qb1) === 0, '1v1 หลังผึ้งชุดใหม่รุมต่อยอัดพิษต่อเนื่องในเทิร์นที่ 2 ก็หายไปทันที (0/3)');

  // 6.2 ทดสอบ 1v1 Signature 2 (พายุม่านผึ้งคลั่งสับสนมรณะ): ไม่ทำดาเมจ ATK ตรง + อัดพิษเต็ม + สับสน + ลด SPD + ตัดเกจ -20 + ผึ้งหาย
  const sbSig = new BattleSession(['queen_bee'], ['sloth'], { enableAbilities: true, enableSkillEffects: true });
  const qbSig = sbSig.teamA.fighters[0];
  const ebSig = sbSig.teamB.fighters[0];
  qbSig.baseStats.spd = 999;
  ebSig.baseStats.spd = 10;
  qbSig.gauge = 100;
  ebSig.gauge = 60;
  consumeBeeSwarmStacks(qbSig, 3);
  applyEffectToTarget(ebSig, { type: 'poison', stacks: 2, duration: 3 }, true);
  const eSigHp0 = ebSig.hp;
  sbSig.stepTurn();
  const sigEv1v1 = sbSig.logs.find(ev => ev.actorName === qbSig.name && ev.actionType === 'signature');
  assert(Boolean(sigEv1v1 && sigEv1v1.damage === 0), '1v1 Signature 2 (customSigMult: 0) ไม่ทำดาเมจตรง');
  assert(ebSig.effects.some(e => e.type === 'confusion') && ebSig.effects.some(e => e.type === 'debuff_spd'), '1v1 Signature 2 แปะสับสน 2 เทิร์น & ลด SPD 20%');
  assert(ebSig.hp < eSigHp0, '1v1 Signature 2 กระตุ้นพิษซึมเพิ่มเติมเมื่อเป้าหมายติดพิษเต็ม 2 ชั้นแล้ว');
  assert(getBeeSwarmCount(qbSig) === 0, '1v1 Signature 2 ส่งผึ้ง 3 ตัวต่อยแล้วหายไปทั้งหมด (0/3)');

  // 6.3 ทดสอบ 2v2: เริ่ม 3 ตัว -> กระจายต่อยอัดพิษใส่ศัตรูทั้ง 2 ตัว -> หายไป -> Signature 2 อัดหมู่ 2v2
  const tsb = new TeamBattleSession(['queen_bee', 'behemoth'], ['sloth', 'turtle'], { enableAbilities: true, enableSkillEffects: true });
  const qb2 = tsb.squadA.fighters[0];
  const en2a = tsb.squadB.fighters[0];
  const en2b = tsb.squadB.fighters[1];
  assert(getBeeSwarmCount(qb2) === 3, '2v2 เริ่มศึกพญาราชินีผึ้งเสกผึ้งไว้ 3 ตัว');
  qb2.baseStats.spd = 999;
  tsb.squadA.fighters[1].baseStats.spd = 10;
  en2a.baseStats.spd = 10;
  en2b.baseStats.spd = 10;
  qb2.sp = 0;
  qb2.gauge = 0;
  tsb.stepRound();
  assert(en2a.effects.some(e => e.type === 'poison') && en2b.effects.some(e => e.type === 'poison'), '2v2 ฝูงผึ้ง 3 ตัวกระจายรุมต่อยอัดพิษใส่ศัตรูทั้ง 2 ตัวในสนาม');
  assert(getBeeSwarmCount(qb2) === 0, '2v2 หลังผึ้ง 3 ตัวต่อยแล้วหายไปทันที (0/3)');

  // รอบที่ 2 ใน 2v2: ต้นเทิร์นเสกใหม่ & ปล่อย Signature 2 หมู่
  qb2.gauge = 100;
  en2a.gauge = 50;
  en2b.gauge = 50;
  tsb.stepRound();
  const teamSummonEv = tsb.logs.find(ev => ev.turn === 2 && ev.actionType === 'ability' && ev.actionName.includes('เรียกฝูงผึ้ง'));
  assert(Boolean(teamSummonEv), '2v2 รอบที่ 2 ต้นเทิร์นเสกฝูงผึ้งใหม่กลับมา');
  const teamSigEv = tsb.logs.find(ev => ev.actorName === qb2.name && ev.actionType === 'signature');
  assert(Boolean(teamSigEv && teamSigEv.targetScope === 'all_enemies' && teamSigEv.damage === 0), '2v2 Signature 2 ตั้ง targetScope เป็น all_enemies และไม่ทำดาเมจตรง');
  assert(en2a.effects.some(e => e.type === 'confusion') && en2b.effects.some(e => e.type === 'confusion'), '2v2 Signature 2 แปะสับสนใส่ศัตรูทุกคน');
  assert(getBeeSwarmCount(qb2) === 0, '2v2 Signature 2 หลังผึ้ง 3 ตัวต่อยแล้วหายไปทันที (0/3)');
} finally {
  Math.random = origRandomBee;
}

console.log('\n======================================================================');
console.log('  🎉 การทดสอบสัตว์มายา SS สาย CONTROLLER ครบทั้ง 11 ธาตุ ผ่าน 100%!  ');
console.log('======================================================================');

