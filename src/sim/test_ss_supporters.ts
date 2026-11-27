/**
 * test_ss_supporters.ts: จำลองและทดสอบความถูกต้องของสัตว์มายาระดับ SS สาย SUPPORTER ครบทั้ง 11 ธาตุ
 * - ตรวจสอบความครบถ้วนครบทุก 11 ธาตุ และไม่ซ้ำซ้อนกับสัตว์ SS อื่นๆ ในระบบ
 * - ตรวจสอบความถูกต้องของสเตตัส (ผลรวม = 182 ทุกตัว) และบทบาท (Supporter, preferredRow = back)
 * - ตรวจสอบ Signature Description, Animal Lore, Default Skills และ Avatar Emoji
 * - ตรวจสอบ Ability ต้านทานสถานะและการจำลองต่อสู้ทั้ง 1v1 และ 2v2 Tactical Grid (+ Role Affinity)
 */

import heroesData from '../data/heroes.json';
import elementsData from '../data/elements.json';
import skillsData from '../data/skills.json';
import sigDescriptions from '../data/signature_descriptions.json';
import animalLore from '../data/animal_lore.json';
import { BattleSession, applyEffectToTarget, createFighter, getEffectiveStats, getAntSwarmCount, addAntSwarmStacks, consumeAntSwarmStacks, computeAntSwarmDamage } from '../engine/combat';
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

const SS_SUPPORTERS = [
  'scarab',      // earth
  'makara',      // water
  'simurgh',     // wind
  'yatagarasu',  // fire
  'pixiu',       // lightning
  'caladrius',   // ice
  'barometz',    // plant
  'jin_chan',    // poison
  'beelzebub',   // dark
  'unicorn',     // light
  'queen_ant',   // psychic
];

console.log('======================================================================');
console.log('  ทดสอบระบบสัตว์มายา SS สาย SUPPORTER ครบทั้ง 11 ธาตุ                ');
console.log('======================================================================\n');

// 1. ตรวจสอบความไม่ซ้ำซ้อนและครบทุก 11 ธาตุ
console.log('【 1. ตรวจสอบ ID/ชื่อ ไม่ซ้ำซ้อน และครบทั้ง 11 ธาตุ 】');
const heroIds = ALL_HEROES.map((h) => h.id);
assert(new Set(heroIds).size === heroIds.length, `ไม่มี hero id ซ้ำใน heroes.json (ทั้งหมด ${heroIds.length} ตัว)`);

const ssIds = ALL_HEROES.filter((h) => h.rarity === 'SS').map((h) => h.id);
assert(new Set(ssIds).size === ssIds.length, `ไม่มีสัตว์ SS ซ้ำกัน (รวมสัตว์ SS ทั้งหมด ${ssIds.length} ตัว)`);

const coveredElements = new Set<string>();
for (const id of SS_SUPPORTERS) {
  const hero = HERO_MAP.get(id);
  assert(hero !== undefined, `พบข้อมูลฮีโร่ ${id} ใน heroes.json`);
  assert(hero.rarity === 'SS', `${id} (${hero.name}) มีระดับ SS`);
  assert(hero.role === 'Supporter', `${id} (${hero.name}) มีบทบาท Supporter`);
  coveredElements.add(hero.element);

  const otherSSSameName = ALL_HEROES.filter((h) => h.rarity === 'SS' && h.id !== id && h.name === hero.name);
  assert(otherSSSameName.length === 0, `${id} ใช้ชื่อ "${hero.name}" ไม่ซ้ำกับสัตว์ SS ตัวอื่น`);
}
for (const el of EXPECTED_ELEMENTS) {
  assert(coveredElements.has(el), `ธาตุ ${el} มีสัตว์ SS สาย Supporter ครบถ้วน`);
}

// 2. ตรวจสอบสเตตัส งบประมาณ 182, Archetype, Skills, Lore และ Emoji
console.log('\n【 2. ตรวจสอบสเตตัส (Budget 182), Skills, Signature & Lore 】');
const shares = (heroesData as any).archetypeShares as Record<string, [number, number, number]>;
for (const id of SS_SUPPORTERS) {
  const hero = HERO_MAP.get(id);
  const sum = hero.str + hero.agi + hero.sta;
  assert(sum === 182, `${id} สเตตัสรวม ${hero.str} + ${hero.agi} + ${hero.sta} = ${sum} (ตรงตามงบ 182)`);
  assert(hero.preferredRow === 'back', `${id} ยืนตำแหน่ง Supporter แถวหลัง (preferredRow: 'back')`);
  assert(hero.customSigMult === 0, `${id} ท่าไม้ตายสายสนับสนุนเต็มรูปแบบ (customSigMult: 0)`);
  assert(hero.signatureEffect?.target === 'all_allies', `${id} signatureEffect เล็ง all_allies`);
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

// 3. ตรวจสอบ Ability ต้านทานสถานะของ SS Supporters
console.log('\n【 3. ตรวจสอบ Ability ต้านทานสถานะของ SS Supporters 】');
const scarabF = createFighter('scarab');
assert(Boolean(applyEffectToTarget(scarabF, { type: 'stone_curse', duration: 2 }, true)?.includes('ภูมิคุ้มกัน')), 'พญาสคารับต้านทาน Stone Curse');

const caladriusF = createFighter('caladrius');
assert(Boolean(applyEffectToTarget(caladriusF, { type: 'curse', duration: 999 }, true)?.includes('ภูมิคุ้มกัน')), 'คาลาดริอัสต้านทาน Curse');

const barometzF = createFighter('barometz');
assert(Boolean(applyEffectToTarget(barometzF, { type: 'root', duration: 2 }, true)?.includes('ภูมิคุ้มกัน')), 'บารอเมตซ์ต้านทาน Root');

const jinChanF = createFighter('jin_chan');
assert(Boolean(applyEffectToTarget(jinChanF, { type: 'poison', duration: 3, stacks: 1 }, true)?.includes('ภูมิคุ้มกัน')), 'จินฉานต้านทาน Poison');

const unicornF = createFighter('unicorn');
assert(Boolean(applyEffectToTarget(unicornF, { type: 'confusion', duration: 2 }, true)?.includes('ภูมิคุ้มกัน')), 'พญายูนิคอร์นต้านทาน Confusion');

const queenAntF = createFighter('queen_ant');
assert(Boolean(applyEffectToTarget(queenAntF, { type: 'silence', duration: 2 }, true)?.includes('ภูมิคุ้มกัน')), 'พญาราชินีมดต้านทาน Silence 100%');
assert(Boolean(applyEffectToTarget(queenAntF, { type: 'confusion', duration: 2 }, true)?.includes('ภูมิคุ้มกัน')), 'พญาราชินีมดต้านทาน Confusion 100%');

const beelzebubF = createFighter('beelzebub');
assert(Boolean(applyEffectToTarget(beelzebubF, { type: 'curse', duration: 999 }, true)?.includes('ภูมิคุ้มกัน')), 'เบลเซบับต้านทาน Curse 100%');
assert(Boolean(applyEffectToTarget(beelzebubF, { type: 'poison', duration: 3, stacks: 1 }, true)?.includes('ภูมิคุ้มกัน')), 'เบลเซบับต้านทาน Poison 100%');
const beeBaseFleeNoAb = getEffectiveStats(beelzebubF, false).flee;
const beeBaseFleeWithAb = getEffectiveStats(beelzebubF, true).flee;
assert(beeBaseFleeWithAb === beeBaseFleeNoAb + 12, `เบลเซบับได้รับโบนัสหลบหลีก FLEE +12% จาก Ability (${beeBaseFleeNoAb} → ${beeBaseFleeWithAb})`);

// 4. ทดสอบจำลองต่อสู้ 1v1 สำหรับ SS Supporters ทุกตัว
console.log('\n【 4. ทดสอบจำลองต่อสู้ 1v1 สำหรับ SS Supporters ครบทุกธาตุ 】');
for (const id of SS_SUPPORTERS) {
  const session = new BattleSession([id], ['rooster'], {
    enableAbilities: true,
    enableSkillEffects: true,
  });
  session.teamA.autoCastSignature = true;
  session.teamB.autoCastSignature = true;
  const outcome = session.runToEnd();
  assert(outcome === 'A' || outcome === 'B' || outcome === 'draw', `1v1 ของ ${id} จบสมบูรณ์ (ผล: ${outcome}, ${session.turn} เทิร์น)`);
}

// 5. ทดสอบ Role Affinity & การจำลอง 2v2 Tactical Grid ร่วมกับแนวหน้า SS
console.log('\n【 5. ทดสอบ 2v2 Tactical Grid & Role Affinity สำหรับ SS Supporters 】');
for (const id of SS_SUPPORTERS) {
  const tf = createTeamFighter(id, 'A', 0);
  assert(tf.roleAffinityActive === true, `${id} ได้รับ Role Affinity (${tf.roleAffinityDesc})`);
}

for (const id of SS_SUPPORTERS) {
  const teamSession = new TeamBattleSession(
    ['behemoth', id],
    ['xuanwu', 'qilin'],
    {
      enableAbilities: true,
      enableSkillEffects: true,
      maxTurns: 30,
    }
  );
  const res = teamSession.runToEnd();
  assert(res === 'A' || res === 'B' || res === 'DRAW', `2v2 ของคู่ [behemoth, ${id}] จบสมบูรณ์ (ผล: ${res}, ${teamSession.round} รอบ)`);
}

// 6. ทดสอบกลไกเฉพาะของ พญาราชินีมด (queen_ant) ทั้ง 1v1, 2v2, เพดาน 3 ตัว, มดหายทันที, และ Signature A
console.log('\n【 6. ทดสอบกลไกเฉพาะ พญาราชินีมด (queen_ant) 】');
assert(getFighterAvatarEmoji('queen_ant') === '🐜', 'พญาราชินีมดใช้ไอคอนอีโมจิรูปมด (🐜)');
const swarmBadge = formatStatusEffectBadge({ type: 'ant_swarm', stacks: 3, duration: 999 });
assert(swarmBadge.icon === '🐜' && swarmBadge.text.includes('×3') && swarmBadge.isBuff, `ป้ายสถานะ ant_swarm แสดงผลถูกต้อง (${swarmBadge.text})`);

const capTestHero = createFighter('queen_ant');
assert(getAntSwarmCount(capTestHero) === 0, 'เมื่อสร้างตัวละครนอกสนามยังไม่มีสแต็กมดค้าง');
addAntSwarmStacks(capTestHero, 5);
assert(getAntSwarmCount(capTestHero) === 3, 'เสกมดเกิน 3 ตัวต้องถูกจำกัดเพดานสูงสุดไม่เกิน 3 ตัว');
consumeAntSwarmStacks(capTestHero, 1);
assert(getAntSwarmCount(capTestHero) === 2, 'เมื่อใช้มดไป 1 ตัวต้องลดลงเหลือ 2 ตัวทันที');
consumeAntSwarmStacks(capTestHero, 2);
assert(getAntSwarmCount(capTestHero) === 0 && !capTestHero.effects.some(e => e.type === 'ant_swarm'), 'เมื่อใช้มดจนหมด สถานะ ant_swarm ต้องหายไปทันที');

const origRandom = Math.random;
try {
  Math.random = () => 0.1;

  // 6.1 เปรียบเทียบสมดุลดาเมจมด 2v2 < 1v1
  const dmg1v1 = computeAntSwarmDamage(1000, 300, 0.38);
  const dmg2v2 = computeAntSwarmDamage(1000, 300, 0.24);
  assert(dmg2v2 < dmg1v1 && dmg2v2 > 0, `ดาเมจมดในโหมด 2v2 (${dmg2v2}) ปรับให้สมดุลน้อยกว่าโหมด 1v1 (${dmg1v1})`);

  // 6.2 ทดสอบ 1v1: เริ่ม 1 ตัว, ต้นเทิร์นเรียก+ฮีล (มดหาย 1 ตัว), โจมตีเรียกมดช่วยตี (มดหาย 1 ตัว)
  const s1 = new BattleSession(['queen_ant'], ['sloth'], { enableAbilities: true, enableSkillEffects: true });
  const q1 = s1.teamA.fighters[0];
  const e1 = s1.teamB.fighters[0];
  assert(getAntSwarmCount(q1) === 1, '1v1 เริ่มศึกพญาราชินีมดเสกมดเริ่มต้น 1 ตัว');
  addAntSwarmStacks(q1, 2);
  assert(getAntSwarmCount(q1) === 3, '1v1 สะสมมดสูงสุด 3 ตัว');
  q1.baseStats.spd = 999;
  e1.baseStats.spd = 10;
  q1.hp = Math.round(q1.baseStats.maxHp * 0.50);
  q1.sp = 0;
  q1.gauge = 0;
  s1.stepTurn();
  const healEv1v1 = s1.logs.find(ev => ev.actorName === q1.name && ev.actionType === 'status' && ev.actionName.includes('มดงานสละตนรักษา') && ev.healed > 0);
  assert(Boolean(healEv1v1 && healEv1v1.healed === Math.round(q1.baseStats.maxHp * 0.10)), `1v1 ต้นเทิร์นมดงานสละตนฮีลพญาราชินี +10% Max HP (+${healEv1v1?.healed ?? 0} HP)`);
  const attackEv1v1 = s1.logs.find(ev => ev.actorName === q1.name && ev.actionType === 'normal');
  assert(Boolean(attackEv1v1?.appliedEffects.some(t => t.includes('มดทหารช่วยโจมตี'))), '1v1 มดทหารช่วยโจมตีเสริมเมื่อพญาราชินีตีโดน');
  assert(getAntSwarmCount(q1) === 1, `1v1 มดที่ active ฮีล (1) + โจมตี (1) หายไปทันที จาก 3 เหลือ ${getAntSwarmCount(q1)} ตัว`);

  // 6.3 ทดสอบ Signature A (1v1): เสก +2 (รวม 3), ฮีล 24%, ล้างดีบัฟ, เกราะ 15%, +15 SP, สั่งมดโจมตีแล้วมดหายหมด
  const sSig = new BattleSession(['queen_ant'], ['sloth'], { enableAbilities: true, enableSkillEffects: true });
  const qSig = sSig.teamA.fighters[0];
  const eSig = sSig.teamB.fighters[0];
  qSig.baseStats.spd = 999;
  eSig.baseStats.spd = 10;
  qSig.hp = Math.round(qSig.baseStats.maxHp * 0.60);
  qSig.sp = 10;
  qSig.gauge = 100;
  sSig.teamA.autoCastSignature = true;
  applyEffectToTarget(qSig, { type: 'poison', stacks: 1, duration: 3 }, true);
  const eHpBefore = eSig.hp;
  sSig.stepTurn();
  const sigEv = sSig.logs.find(ev => ev.actorName === qSig.name && ev.actionType === 'signature');
  assert(Boolean(sigEv), 'พญาราชินีมดออกท่าไม้ตาย [บัญชานางพญามดรุมทัพและฟื้นฟูรัง]');
  assert((sigEv?.healed ?? 0) > 0 && (sigEv?.shieldGained ?? 0) > 0 && (sigEv?.spChanged ?? 0) === 15, 'Signature A มอบฮีล + เกราะ + 15 SP');
  assert(!qSig.effects.some(e => e.type === 'poison'), 'Signature A ล้างดีบัฟทั้งหมดบนทีมสำเร็จ');
  assert(eSig.hp < eHpBefore && (sigEv?.damage ?? 0) > 0, 'Signature A ส่งฝูงมดที่มีทั้งหมดพุ่งโจมตีศัตรูจริง');
  assert(eSig.effects.some(e => e.type === 'debuff_spd'), 'Signature A ลด SPD ศัตรูหลังฝูงมดเข้าโจมตี');
  assert(getAntSwarmCount(qSig) === 0, 'Signature A หลังฝูงมดพุ่งโจมตีแล้ว มดทั้งหมดต้องหายไปทันที (0/3)');

  // 6.4 ทดสอบ 2v2: มดงานฮีลเพื่อนร่วมทีม + มดทหารช่วยเพื่อนร่วมทีมโจมตี + มดที่ active หายไปทันที
  const ts = new TeamBattleSession(['behemoth', 'queen_ant'], ['sloth', 'turtle'], {
    enableAbilities: true,
    enableSkillEffects: true,
  });
  const partner = ts.squadA.fighters[0];
  const queen2v2 = ts.squadA.fighters[1];
  const enemy2v2A = ts.squadB.fighters[0];
  const enemy2v2B = ts.squadB.fighters[1];
  assert(getAntSwarmCount(queen2v2) === 1, '2v2 เริ่มศึกพญาราชินีมดมีมดเริ่มต้น 1 ตัว');

  partner.baseStats.spd = 999;
  queen2v2.baseStats.spd = 900;
  enemy2v2A.baseStats.spd = 10;
  enemy2v2B.baseStats.spd = 10;
  queen2v2.sp = 0;
  queen2v2.gauge = 0;
  partner.sp = 0;
  partner.gauge = 0;
  partner.hp = Math.round(partner.baseStats.maxHp * 0.50);
  const partnerHpBefore = partner.hp;

  ts.stepRound();
  const antHealEv = ts.logs.find(ev => ev.actionType === 'ability' && ev.actionName.includes('มดงานฟื้นฟูรัง'));
  const expectedPartnerHeal = Math.round(partner.baseStats.maxHp * 0.10);
  assert(Boolean(antHealEv && antHealEv.targetName === partner.name && antHealEv.healed === expectedPartnerHeal), `2v2 มดงานสละตนฮีลเพื่อนร่วมทีม (${partner.name}) +${antHealEv?.healed ?? 0} HP`);
  const partnerHpInHealSnap = antHealEv?.snapshot?.teamA.fighters[0]?.hp ?? 0;
  assert(partnerHpInHealSnap === partnerHpBefore + expectedPartnerHeal, `2v2 HP ของเพื่อนร่วมทีมใน Snapshot เพิ่มขึ้นจริง (${partnerHpBefore} → ${partnerHpInHealSnap})`);

  const partnerAssistEv = ts.logs.find(ev => ev.actorName === partner.name && ev.appliedEffects.some(t => t.includes('มดทหาร')));
  assert(Boolean(partnerAssistEv), '2v2 เพื่อนร่วมทีมโจมตีแล้วมดทหารของพญาราชินีมดพุ่งช่วยโจมตี');
  assert(getAntSwarmCount(queen2v2) === 0, `2v2 มดที่ active ฮีล/โจมตีทั้งฝั่งราชินีและเพื่อนหายไปทันที (เหลือ ${getAntSwarmCount(queen2v2)}/3)`);

  // 6.5 ทดสอบ 2v2 Signature A (ฮีล+เกราะ+SP ทั้งทีม & ส่งมดโจมตี)
  const tsSig = new TeamBattleSession(['behemoth', 'queen_ant'], ['sloth', 'turtle'], {
    enableAbilities: true,
    enableSkillEffects: true,
  });
  const partnerSig = tsSig.squadA.fighters[0];
  const queenSig2 = tsSig.squadA.fighters[1];
  const enSig = tsSig.squadB.fighters[0];
  tsSig.squadB.fighters[1].baseStats.spd = 10;
  enSig.baseStats.spd = 10;
  partnerSig.baseStats.spd = 500;
  queenSig2.baseStats.spd = 999;
  queenSig2.gauge = 100;
  partnerSig.hp = Math.round(partnerSig.baseStats.maxHp * 0.50);
  queenSig2.hp = Math.round(queenSig2.baseStats.maxHp * 0.50);
  const partnerSigHp0 = partnerSig.hp;
  const enSigHp0 = enSig.hp;
  tsSig.stepRound();
  const teamSigEv = tsSig.logs.find(ev => ev.actorName === queenSig2.name && ev.actionType === 'signature');
  assert(Boolean(teamSigEv && teamSigEv.damage > 0 && teamSigEv.healed > 0 && teamSigEv.shieldGained > 0), '2v2 Signature A แสดงผลทั้งฮีล/เกราะ/SP และดาเมจฝูงมดโจมตีศัตรู');
  const partnerSigHpInSnap = teamSigEv?.snapshot?.teamA.fighters[0]?.hp ?? 0;
  assert(partnerSigHpInSnap > partnerSigHp0, `2v2 Signature A ฮีลเพื่อนร่วมทีม 24% Max HP (${partnerSigHp0} → ${partnerSigHpInSnap})`);
  assert(enSig.hp < enSigHp0, '2v2 Signature A สร้างความเสียหายแก่ศัตรูจากฝูงมด');
  assert(getAntSwarmCount(queenSig2) === 0, '2v2 Signature A หลังมดพุ่งโจมตีแล้วมดหายไปทั้งหมด (0/3)');

  // 7. ทดสอบกลไกเฉพาะของ เบลเซบับ (beelzebub) ทั้ง 1v1 และ 2v2
  console.log('\n【 7. ทดสอบกลไกเฉพาะ เบลเซบับ ราชาแมลงวัน (beelzebub) 】');
  assert(getFighterAvatarEmoji('beelzebub') === '🪰', 'เบลเซบับใช้ไอคอนอีโมจิรูปแมลงวัน (🪰)');
  const beelHero = HERO_MAP.get('beelzebub');
  assert(beelHero.agi === 80 && (beelHero.str + beelHero.agi + beelHero.sta === 182), `เบลเซบับมีค่า AGI = 80 และงบสเตตัสครบ 182 (STR ${beelHero.str} / AGI ${beelHero.agi} / STA ${beelHero.sta})`);

  // 7.1 ทดสอบ 1v1: ต้นเทิร์นกลืนมลทิน (ล้างดีบัฟ +8 SP +6 เกจ) และ Signature สูบ SP ศัตรู + ตาบอด
  const b1 = new BattleSession(['beelzebub'], ['sloth'], { enableAbilities: true, enableSkillEffects: true });
  const bf1 = b1.teamA.fighters[0];
  const be1 = b1.teamB.fighters[0];
  bf1.baseStats.spd = 999;
  be1.baseStats.spd = 10;
  bf1.hp = Math.round(bf1.baseStats.maxHp * 0.60);
  bf1.sp = 20;
  bf1.gauge = 94;
  be1.sp = 40;
  b1.teamA.autoCastSignature = true;
  applyEffectToTarget(bf1, { type: 'debuff_def', value: 0.20, duration: 2 }, true);
  b1.stepTurn();
  assert(!bf1.effects.some(e => e.type === 'debuff_def'), '1v1 ต้นเทิร์น Ability กลืนมลทินล้างดีบัฟบนตนเองสำเร็จ');
  const bSigEv1 = b1.logs.find(ev => ev.actorName === bf1.name && ev.actionType === 'signature');
  assert(Boolean(bSigEv1), '1v1 เบลเซบับเร่งเกจ (+6) จนครบ 100 และออกท่าไม้ตาย [งานเลี้ยงฝูงแมลงวันอเวจี]');
  assert((bSigEv1?.healed ?? 0) > 0 && (bSigEv1?.shieldGained ?? 0) > 0 && (bSigEv1?.spChanged ?? 0) === 12, '1v1 Signature ฮีล + เกราะ + ฟื้น 12 SP');
  assert(bf1.effects.some(e => e.type === 'buff_atk') && bf1.effects.some(e => e.type === 'buff_spd'), '1v1 Signature มอบบัฟ ATK +20% และ SPD +15%');
  assert(be1.sp <= 28, `1v1 Signature ดูด SP ศัตรู -12 SP (เหลือ ${be1.sp})`);
  assert(Boolean(bSigEv1?.snapshot?.teamB.fighters[0]?.effects.some(e => e.type === 'blind')), '1v1 Signature ทำให้ศัตรูติดตาบอด (Blind)');

  // 7.2 ทดสอบ 2v2: ฮีล+เกราะ+บัฟทั้งทีม ล้างดีบัฟ และดูด SP+ตาบอดศัตรูทั้งทีม
  const b2 = new TeamBattleSession(['behemoth', 'beelzebub'], ['sloth', 'turtle'], {
    enableAbilities: true,
    enableSkillEffects: true,
  });
  const bPartner = b2.squadA.fighters[0];
  const bf2 = b2.squadA.fighters[1];
  const ben0 = b2.squadB.fighters[0];
  const ben1 = b2.squadB.fighters[1];
  bPartner.baseStats.spd = 500;
  bf2.baseStats.spd = 999;
  ben0.baseStats.spd = 10;
  ben1.baseStats.spd = 10;
  bPartner.hp = Math.round(bPartner.baseStats.maxHp * 0.50);
  bf2.hp = Math.round(bf2.baseStats.maxHp * 0.60);
  bf2.gauge = 100;
  ben0.sp = 40;
  ben1.sp = 40;
  applyEffectToTarget(bPartner, { type: 'slow', duration: 2 }, true);
  const bPartnerHp0 = bPartner.hp;
  b2.stepRound();
  const bSigEv2 = b2.logs.find(ev => ev.actorName === bf2.name && ev.actionType === 'signature');
  assert(Boolean(bSigEv2 && (bSigEv2.healed ?? 0) > 0 && (bSigEv2.shieldGained ?? 0) > 0 && (bSigEv2.spChanged ?? 0) === 12), '2v2 Signature เบลเซบับฮีล + เกราะ + 12 SP');
  const bPartnerHpSnap = bSigEv2?.snapshot?.teamA.fighters[0]?.hp ?? 0;
  assert(bPartnerHpSnap > bPartnerHp0, `2v2 Signature ฮีลเพื่อนร่วมทีม (${bPartnerHp0} → ${bPartnerHpSnap})`);
  assert(bPartner.effects.some(e => e.type === 'buff_atk') && bPartner.effects.some(e => e.type === 'buff_spd'), '2v2 Signature มอบบัฟ ATK และ SPD ให้เพื่อนร่วมทีม');
  assert(!bPartner.effects.some(e => e.type === 'slow'), '2v2 ล้างดีบัฟให้เพื่อนร่วมทีมสำเร็จ');
  const ben0SnapSp = bSigEv2?.snapshot?.teamB.fighters[0]?.sp ?? 999;
  const ben1SnapSp = bSigEv2?.snapshot?.teamB.fighters[1]?.sp ?? 999;
  assert(ben0SnapSp <= 28 && ben1SnapSp <= 28, `2v2 Signature ดูด SP ศัตรูทั้งสองตัวทันที (เหลือใน Snapshot: ${ben0SnapSp}, ${ben1SnapSp})`);
  assert(Boolean(bSigEv2?.snapshot?.teamB.fighters.every(en => en.effects.some(e => e.type === 'blind'))), '2v2 Signature ทำให้ศัตรูติดตาบอด (Blind)');
} finally {
  Math.random = origRandom;
}

console.log('\n======================================================================');
console.log('  🎉 การทดสอบสัตว์มายา SS สาย SUPPORTER ครบทั้ง 11 ธาตุ ผ่าน 100%!  ');
console.log('======================================================================');

