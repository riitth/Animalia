/**
 * test_pet_tribe_phase1.ts: ชุดทดสอบระบบเผ่าสัตว์เลี้ยง Phase 1 (ฐานข้อมูลเผ่า & Tribe Resonance Rules)
 * - ตรวจสอบความครบถ้วนของฟิลด์ tribe ใน heroes.json (221 ตัว) และ enemies.json (25 ตัว)
 * - ตรวจสอบเมตาข้อมูลทั้ง 7 เผ่า, getTribeInfo fallback และป้าย Badge HTML
 * - ตรวจสอบสูตร computeTeamTribeResonance ทั้ง Same-Tribe ครบ 7 เผ่า และ Mixed Synergy
 * - ตรวจสอบการส่งต่อ tribe ใน createFighter, createTeamFighter และ Snapshots ของการต่อสู้
 */

import heroesData from '../data/heroes.json';
import enemiesData from '../data/enemies.json';
import {
  ALL_ANIMAL_TRIBES,
  TRIBE_INFO_MAP,
  isValidTribe,
  getTribeInfo,
  computeTeamTribeResonance,
  type AnimalTribe,
} from '../engine/pet_tribe';
import { BattleSession, createFighter } from '../engine/combat';
import { TeamBattleSession, createTeamFighter } from '../engine/team_combat';

function assert(condition: boolean, msg: string) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบเผ่าสัตว์เลี้ยง Phase 1: ฐานข้อมูล 7 เผ่า & Tribe Resonance   ');
console.log('======================================================================\n');

const heroes = (heroesData as any).heroes as Array<{ id: string; name: string; rarity: string; tribe?: string }>;
const enemies = (enemiesData as any).enemies as Array<{ id: string; name: string; rarity: string; tribe?: string }>;

// 1. ตรวจสอบครบถ้วนของฮีโร่ 221 ตัว และศัตรู 25 ตัว
console.log('【 1. ตรวจสอบความครบถ้วนของฟิลด์ tribe ใน heroes.json และ enemies.json 】');
assert(heroes.length === 221, `พบฮีโร่ทั้งหมด ${heroes.length} ตัว (ตรงตาม 221 ตัว)`);
assert(enemies.length === 25, `พบศัตรูแคมเปญทั้งหมด ${enemies.length} ตัว (ตรงตาม 25 ตัว)`);

const tribeHeroCounts: Record<AnimalTribe, number> = {
  predator: 0, beast: 0, avian: 0, aquatic: 0, reptile: 0, insect: 0, spirit: 0,
};
const tribeEnemyCounts: Record<AnimalTribe, number> = {
  predator: 0, beast: 0, avian: 0, aquatic: 0, reptile: 0, insect: 0, spirit: 0,
};

for (const h of heroes) {
  assert(isValidTribe(h.tribe), `ฮีโร่ ${h.id} (${h.name}) มีเผ่าที่ถูกต้อง: ${h.tribe}`);
  tribeHeroCounts[h.tribe as AnimalTribe]++;
}
for (const e of enemies) {
  assert(isValidTribe(e.tribe), `ศัตรู ${e.id} (${e.name}) มีเผ่าที่ถูกต้อง: ${e.tribe}`);
  tribeEnemyCounts[e.tribe as AnimalTribe]++;
}

console.log('\n【 2. ตรวจสอบการกระจายตัวครบทั้ง 7 เผ่าและเมตาข้อมูล 】');
for (const t of ALL_ANIMAL_TRIBES) {
  const info = TRIBE_INFO_MAP[t];
  assert(Boolean(info && info.name && info.icon && info.badgeHtml.includes(`tribe-${t}`)), `เมตาข้อมูลเผ่า ${t} (${info.icon} ${info.shortName}) ครบถ้วน`);
  const totalInTribe = tribeHeroCounts[t] + tribeEnemyCounts[t];
  assert(totalInTribe >= 20, `เผ่า ${t} มีจำนวนสมาชิกเหมาะสม (${tribeHeroCounts[t]} ฮีโร่ + ${tribeEnemyCounts[t]} ศัตรู = ${totalInTribe} ตัว)`);
}

assert(getTribeInfo(null).tribe === 'beast', 'getTribeInfo(null) fallback กลับเป็น beast อย่างปลอดภัย');
assert(getTribeInfo('invalid_tribe').tribe === 'beast', 'getTribeInfo(invalid) fallback กลับเป็น beast อย่างปลอดภัย');

// 3. ตรวจสอบตัวแทนสำคัญในแต่ละเผ่า
console.log('\n【 3. ตรวจสอบตัวแทนสำคัญของทั้ง 7 เผ่า 】');
const findUnit = (id: string) => heroes.find(x => x.id === id) || enemies.find(x => x.id === id);
assert(findUnit('cerberus')?.tribe === 'predator', 'cerberus อยู่เผ่า predator');
assert(findUnit('unicorn')?.tribe === 'beast', 'unicorn อยู่เผ่า beast');
assert(findUnit('phoenix')?.tribe === 'avian', 'phoenix อยู่เผ่า avian');
assert(findUnit('leviathan')?.tribe === 'aquatic', 'leviathan อยู่เผ่า aquatic');
assert(findUnit('azure_dragon')?.tribe === 'reptile', 'azure_dragon อยู่เผ่า reptile');
assert(findUnit('beelzebub')?.tribe === 'insect', 'beelzebub (ราชาแมลงวัน) อยู่เผ่า insect');
assert(findUnit('chimera')?.tribe === 'spirit', 'chimera อยู่เผ่า spirit');
assert(findUnit('putrid_slime')?.tribe === 'spirit', 'putrid_slime (ศัตรูด่าน 1) อยู่เผ่า spirit');
assert(findUnit('cursed_piranha_swarm')?.tribe === 'aquatic', 'cursed_piranha_swarm (ศัตรูด่าน 2) อยู่เผ่า aquatic');
assert(findUnit('ember_beetle')?.tribe === 'insect', 'ember_beetle (ศัตรูด่าน 3) อยู่เผ่า insect');

// 4. ตรวจสอบคำนวณ Tribe Resonance 2v2
console.log('\n【 4. ตรวจสอบกฎ Tribe Resonance (2v2 Team Synergy) 】');
for (const t of ALL_ANIMAL_TRIBES) {
  const res = computeTeamTribeResonance(t, t);
  assert(res !== null && res.mode === 'same_tribe' && res.tribe === t, `พ้องเผ่า ${t} ×2: ${res?.title} (${res?.description})`);
}
const mixed = computeTeamTribeResonance('predator', 'avian');
assert(
  mixed !== null && mixed.mode === 'mixed_tribe' && mixed.hpMult === 1.03 && mixed.atkMult === 1.03 && mixed.defMult === 1.03 && mixed.spdMult === 1.03,
  `ผสานต่างเผ่า (predator + avian): ${mixed?.title} (${mixed?.description})`
);

// 5. ตรวจสอบการส่งต่อ tribe ใน Combat 1v1 & 2v2 และ Snapshots
console.log('\n【 5. ตรวจสอบการส่งต่อข้อมูล tribe ใน FighterState & Snapshot (1v1 / 2v2) 】');
const fBee = createFighter('beelzebub');
assert(fBee.tribe === 'insect', `createFighter('beelzebub').tribe === 'insect'`);
const fSlime = createFighter('putrid_slime');
assert(fSlime.tribe === 'spirit', `createFighter('putrid_slime').tribe === 'spirit'`);

const s1 = new BattleSession(['beelzebub'], ['putrid_slime']);
const snap1 = s1.captureSnapshot();
assert(snap1.teamA.fighters[0].tribe === 'insect', '1v1 Snapshot ฝั่ง A เก็บ tribe = insect ถูกต้อง');
assert(snap1.teamB.fighters[0].tribe === 'spirit', '1v1 Snapshot ฝั่ง B เก็บ tribe = spirit ถูกต้อง');

const tfPhoenix = createTeamFighter('phoenix', 'A', 0);
assert(tfPhoenix.tribe === 'avian', `createTeamFighter('phoenix').tribe === 'avian'`);
const ts = new TeamBattleSession(['phoenix', 'garuda'], ['leviathan', 'kraken']);
const snap2 = ts.captureSnapshot();
assert(snap2.teamA.fighters[0].tribe === 'avian' && snap2.teamA.fighters[1].tribe === 'avian', '2v2 Snapshot ฝั่ง A เก็บ tribe = avian ทั้งคู่');
assert(snap2.teamB.fighters[0].tribe === 'aquatic' && snap2.teamB.fighters[1].tribe === 'aquatic', '2v2 Snapshot ฝั่ง B เก็บ tribe = aquatic ทั้งคู่');

console.log('\n======================================================================');
console.log('  🎉 ผลการทดสอบ Pet Tribe System Phase 1 ผ่านสมบูรณ์ 100%!           ');
console.log('======================================================================');
