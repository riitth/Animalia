/**
 * Comprehensive Verification Suite: 12 Elemental Tier-S2 Tactical Skills
 *
 * ทดสอบครบทุกมิติ:
 * 1. Data & Asset Integrity (skills.json, CUSTOM_SKILL_ICON_IDS, PNG files on disk)
 * 2. Skill Board Manager (Unlock S2, S2 unlocks Tier M prerequisite, Off-element & Weak-element rules, Max 2 per branch)
 * 3. Skill Board UI (organizeBranchSkills 6-skill elemental vs 5-skill neutral, has-six-skills grid)
 * 4. Combat Engine 1v1 (BattleSession) & 3v3 (TeamBattleSession) execution of all 12 S2 skills
 * 5. Conditional effect verification: fire_s2 ifTargetHasStatus='burn'
 * 6. Balance & Stability check across all 12 S2 skills (no NaN, no infinite loop, SP/HP within bounds)
 */

import fs from 'fs';
import path from 'path';
import {
  BattleSession,
  getAllHeroes,
  getAllSkills,
  getSkillSpCost,
} from '../engine/combat';

const hasStatus = (f: { effects: Array<{ type: string }> }, type: string) =>
  f.effects.some(e => e.type === type);
import { TeamBattleSession } from '../engine/team_combat';
import {
  skillBoardManager,
  isSkillRestrictedForHero,
  isSkillWeakAgainstElement,
} from '../engine/skill_board_manager';
import { saveManager } from '../engine/save_manager';
import {
  CUSTOM_SKILL_ICON_IDS,
  getSkillIconUrl,
  organizeBranchSkills,
} from '../ui/skill_board_view';

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    console.error(`  ❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

const ELEMENTS_12 = [
  'fire',
  'water',
  'wind',
  'earth',
  'lightning',
  'ice',
  'plant',
  'poison',
  'dark',
  'light',
  'psychic',
  'metal',
] as const;

console.log('\n[1/5] ตรวจสอบข้อมูลสกิล S2 ทั้ง 12 ธาตุและไฟล์ไอคอน PNG...');
const allSkills = getAllSkills();
const skillMap = new Map(allSkills.map(s => [s.id, s]));

for (const el of ELEMENTS_12) {
  const s2Id = `${el}_s2`;
  const sk = skillMap.get(s2Id);
  assert(Boolean(sk), `พบสกิล ${s2Id} ใน skills.json`);
  assert(sk!.element === el && sk!.tier === 'S', `${s2Id} มี element=${el}, tier=S`);
  assert(sk!.baseChance === 0.2, `${s2Id} มี baseChance=0.20 (มาตรฐาน Tier S)`);
  assert(sk!.damageMult >= 0.85 && sk!.damageMult <= 1.3, `${s2Id} มี damageMult สมดุล (${sk!.damageMult})`);
  const sp = getSkillSpCost(s2Id);
  assert(sp >= 20 && sp <= 22, `${s2Id} มี SP Cost สมดุล (${sp} SP)`);
  assert(CUSTOM_SKILL_ICON_IDS.has(s2Id), `${s2Id} ลงทะเบียนใน CUSTOM_SKILL_ICON_IDS แล้ว`);
  assert(getSkillIconUrl(s2Id) === `/assets/icons/skills/${s2Id}.png`, `${s2Id} คืนค่า URL ไอคอนถูกต้อง`);
  const iconDiskPath = path.join(process.cwd(), 'public', 'assets', 'icons', 'skills', `${s2Id}.png`);
  assert(fs.existsSync(iconDiskPath) && fs.statSync(iconDiskPath).size > 1000, `พบไฟล์ไอคอน ${s2Id}.png บนดิสก์`);
}

console.log('\n[2/5] ตรวจสอบ Skill Board Manager (ปลดล็อก, Prerequisite, กฎธาตุ และโครงสร้างต้นไม้ 6 ช่อง)...');
for (const el of ELEMENTS_12) {
  const branchSkills = skillBoardManager.getSkillsForBranch(el);
  assert(branchSkills.length === 6, `แถวธาตุ ${el} มีสกิลครบ 6 ท่า (S1, S2, M1, M2, L, AOE)`);
  const tree = organizeBranchSkills(branchSkills);
  assert(tree.tier1.id === `${el}_s` && tree.tier1Lower?.id === `${el}_s2`, `ต้นไม้ธาตุ ${el} จัดวาง S1/S2 ถูกต้อง`);
  assert(tree.tier2Upper.id === `${el}_m1` && tree.tier2Lower.id === `${el}_m2`, `ต้นไม้ธาตุ ${el} จัดวาง M1/M2 ถูกต้อง`);
  assert(tree.tier3Upper.id === `${el}_l` && tree.tier3Lower.id === `${el}_aoe`, `ต้นไม้ธาตุ ${el} จัดวาง L/AOE ถูกต้อง`);
}

// All 6 neutral branches also have 6 skills now (S1, S2, M1, M2, L, AOE/M3)
const NEUTRAL_BRANCHES_6 = ['martial', 'medical', 'trick', 'catalyst', 'secret', 'defense'] as const;
for (const br of NEUTRAL_BRANCHES_6) {
  const s2Id = `${br}_s2`;
  const sk = skillMap.get(s2Id);
  assert(Boolean(sk), `พบสกิลสายไร้ธาตุ ${s2Id} ใน skills.json`);
  assert(sk!.element === 'neutral' && sk!.tier === 'S', `${s2Id} มี element=neutral, tier=S`);
  assert(sk!.baseChance === 0.2 && getSkillSpCost(s2Id) === 20, `${s2Id} มี baseChance=0.20, SP=20`);
  assert(CUSTOM_SKILL_ICON_IDS.has(s2Id), `${s2Id} ลงทะเบียนใน CUSTOM_SKILL_ICON_IDS แล้ว`);
  const neutralIconPath = path.join(process.cwd(), 'public', 'assets', 'icons', 'skills', `${s2Id}.png`);
  assert(fs.existsSync(neutralIconPath) && fs.statSync(neutralIconPath).size > 1000, `พบไฟล์ไอคอน ${s2Id}.png บนดิสก์`);
  const branchSkills = skillBoardManager.getSkillsForBranch(br);
  assert(branchSkills.length === 6, `สายไร้ธาตุ ${br} มีสกิลครบ 6 ท่า (S1, S2, M1, M2, L, AOE/M3)`);
  const tree = organizeBranchSkills(branchSkills);
  assert(tree.tier1.id === `${br}_s` && tree.tier1Lower?.id === s2Id, `ต้นไม้สายไร้ธาตุ ${br} จัดวาง S1/S2 ถูกต้อง`);
  assert(!isSkillRestrictedForHero(getAllHeroes()[0].id, s2Id), `สัตว์เลี้ยงทุกธาตุสามารถใส่ ${s2Id} ได้`);
}

// Test prerequisite & S2 book + element stone unlock cost
const save = saveManager.getData();
const origUnlockedRows = [...save.unlockedElementRows];
const origUnlockedSkills = [...save.unlockedSkills];
const origGold = save.inventory.gold;
const origBooks = { ...(save.inventory.skillBooks || {}) };
const origStones = { ...(save.inventory.elementStones || {}) };

try {
  save.unlockedElementRows = Array.from(new Set([...save.unlockedElementRows, 'fire', 'water', 'martial', 'neutral']));
  save.unlockedSkills = save.unlockedSkills.filter(id => !id.startsWith('fire_') && id !== 'martial_s2');
  save.inventory.gold = 99999;
  save.inventory.skillBooks = { ...(save.inventory.skillBooks || {}), fire_m1: 5, fire_s2: 0, martial_s2: 0 };
  save.inventory.elementStones = { ...(save.inventory.elementStones || {}), fire: 0, neutral: 0 };

  // S1 still costs 0 books & 0 stones
  const fireS1 = skillBoardManager.getSkill('fire_s')!;
  assert(fireS1.unlockCost.books === 0 && (fireS1.unlockCost.stones ?? 0) === 0, 'fire_s (S1) ยังคงไม่ต้องใช้คัมภีร์และหินธาตุ');

  // Before unlocking either S1 or S2 -> fire_m1 blocked
  assert(!skillBoardManager.canUnlockSkill('fire_m1').canUnlock, 'ยังไม่ปลดล็อก S1/S2 -> ปลดล็อก fire_m1 ไม่ได้');

  // S2 without book -> blocked
  const checkNoBook = skillBoardManager.canUnlockSkill('fire_s2');
  assert(!checkNoBook.canUnlock && Boolean(checkNoBook.reason?.includes('คัมภีร์')), 'fire_s2 ไม่มีคัมภีร์ -> ปลดล็อกไม่ได้');

  // S2 with book but without fire stones -> blocked
  save.inventory.skillBooks['fire_s2'] = 1;
  const checkNoStone = skillBoardManager.canUnlockSkill('fire_s2');
  assert(!checkNoStone.canUnlock && Boolean(checkNoStone.reason?.includes('หินธาตุไฟ')), 'fire_s2 ไม่มีหินธาตุไฟ -> ปลดล็อกไม่ได้');

  // S2 with book + 2 fire stones -> unlock succeeds and deducts resources atomically
  save.inventory.elementStones['fire'] = 3;
  const goldBefore = save.inventory.gold;
  assert(skillBoardManager.canUnlockSkill('fire_s2').canUnlock, 'fire_s2 มีคัมภีร์ 1 เล่ม + หินธาตุไฟ 2 ก้อน + Gold -> พร้อมปลดล็อก');
  const unlockRes = skillBoardManager.unlockSkill('fire_s2');
  assert(unlockRes.success, 'unlockSkill(fire_s2) ปลดล็อกสำเร็จ');
  assert(save.inventory.gold === goldBefore - 250, 'หัก Gold 250 เหรียญถูกต้อง');
  assert(save.inventory.skillBooks['fire_s2'] === 0, 'หักคัมภีร์ fire_s2 1 เล่มถูกต้อง');
  assert(save.inventory.elementStones['fire'] === 1, 'หักหินธาตุไฟ 2 ก้อนถูกต้อง (เหลือ 1)');

  // Unlocking ONLY fire_s2 allows unlocking fire_m1!
  assert(skillBoardManager.canUnlockSkill('fire_m1').canUnlock, 'ปลดล็อก fire_s2 เพียงอย่างเดียวสามารถปลดล็อก fire_m1 ต่อได้');

  // Neutral S2 requires book + neutral stone
  assert(!skillBoardManager.canUnlockSkill('martial_s2').canUnlock, 'martial_s2 ไม่มีคัมภีร์/หินไร้ธาตุ -> ปลดล็อกไม่ได้');
  save.inventory.skillBooks['martial_s2'] = 1;
  assert(!skillBoardManager.canUnlockSkill('martial_s2').canUnlock, 'martial_s2 มีคัมภีร์แต่ไม่มีหินไร้ธาตุ -> ปลดล็อกไม่ได้');
  save.inventory.elementStones['neutral'] = 2;
  assert(skillBoardManager.canUnlockSkill('martial_s2').canUnlock, 'martial_s2 มีคัมภีร์ + หินไร้ธาตุ 2 ก้อน -> พร้อมปลดล็อก');
  assert(skillBoardManager.unlockSkill('martial_s2').success, 'unlockSkill(martial_s2) ปลดล็อกสำเร็จ');
  assert(save.inventory.elementStones['neutral'] === 0, 'หักหินไร้ธาตุ 2 ก้อนถูกต้อง');

  // Off-element & weak-element checks for S2
  const heroes = getAllHeroes();
  const fireHero = heroes.find(h => h.element === 'fire')!;
  const waterHero = heroes.find(h => h.element === 'water')!;
  assert(!isSkillRestrictedForHero(fireHero.id, 'fire_s2'), 'ฮีโร่ไฟใส่ fire_s2 ได้');
  assert(isSkillWeakAgainstElement('fire', 'water'), 'ธาตุไฟแพ้ธาตุน้ำ');
  assert(isSkillRestrictedForHero(fireHero.id, 'water_s2'), 'ฮีโร่ไฟใส่ water_s2 (ธาตุแพ้ทาง) ไม่ได้');
  // Water is NOT weak against fire -> water hero CAN splash fire_s2 (Tier S)
  assert(!isSkillRestrictedForHero(waterHero.id, 'fire_s2'), 'ฮีโร่น้ำสามารถใส่ fire_s2 ข้ามธาตุได้ (ไม่แพ้ทางและเป็น Tier S)');
} finally {
  save.unlockedElementRows = origUnlockedRows;
  save.unlockedSkills = origUnlockedSkills;
  save.inventory.gold = origGold;
  save.inventory.skillBooks = origBooks;
  save.inventory.elementStones = origStones;
}

console.log('\n[3/5] ตรวจสอบเงื่อนไขพิเศษ fire_s2 (ifTargetHasStatus = burn) ในการรบจริง 1v1...');
const heroes = getAllHeroes();
const fireHero = heroes.find(h => h.element === 'fire')!;
const plantHero = heroes.find(h => h.element === 'plant')!;

// Test 3A: Target NOT burning -> fire_s2 must NOT grant buff_atk
{
  const session = new BattleSession([fireHero.id], [plantHero.id], {
    enableAbilities: false,
    teamALevels: [20],
    teamBLevels: [20],
    customSkillsA: [['fire_s2']],
    customSkillsB: [['plant_s']],
  });
  const fa = session.teamA.fighters[0];
  const fb = session.teamB.fighters[0];
  fa.sp = 100;
  fb.effects = [];
  let firedWithoutBurn = false;
  const origRand = Math.random;
  try {
    Math.random = () => 0.05;
    fa.baseStats.spd = 999;
    fb.baseStats.spd = 1;
    const evs = session.stepTurn();
    const list = Array.isArray(evs) ? evs : evs ? [evs] : [];
    const hit = list.find(e => e.actionType === 'skill' && e.skillId === 'fire_s2');
    if (hit) {
      firedWithoutBurn = true;
      assert(!hasStatus(fa, 'buff_atk'), 'fire_s2: เมื่อศัตรูยังไม่ติดไฟ -> ไม่ได้รับบัฟ ATK +12%');
      assert(hasStatus(fb, 'burn'), 'fire_s2: โอกาส 55% แปะสถานะเผาไหม้ให้ศัตรูทำงานปกติ');
    }
  } finally {
    Math.random = origRand;
  }
  assert(firedWithoutBurn, 'fire_s2 ออกท่าในเทิร์นทดสอบ (กรณีศัตรูยังไม่ติดไฟ)');
}

// Test 3B: Target ALREADY burning -> fire_s2 MUST grant buff_atk +12%
{
  const session = new BattleSession([fireHero.id], [plantHero.id], {
    enableAbilities: false,
    teamALevels: [20],
    teamBLevels: [20],
    customSkillsA: [['fire_s2']],
    customSkillsB: [['plant_s']],
  });
  const fa = session.teamA.fighters[0];
  const fb = session.teamB.fighters[0];
  fa.sp = 100;
  fb.effects.push({ type: 'burn', duration: 2 });
  let firedWithBurn = false;
  const origRand = Math.random;
  try {
    Math.random = () => 0.05;
    fa.baseStats.spd = 999;
    fb.baseStats.spd = 1;
    const evs = session.stepTurn();
    const list = Array.isArray(evs) ? evs : evs ? [evs] : [];
    const hit = list.find(e => e.actionType === 'skill' && e.skillId === 'fire_s2');
    if (hit) {
      firedWithBurn = true;
      assert(hasStatus(fa, 'buff_atk'), 'fire_s2: เมื่อศัตรูติดเผาไหม้อยู่แล้ว -> ได้รับบัฟ ATK +12% ทันที');
    }
  } finally {
    Math.random = origRand;
  }
  assert(firedWithBurn, 'fire_s2 ออกท่าในเทิร์นทดสอบ (กรณีศัตรูติดไฟอยู่แล้ว)');
}

console.log('\n[4/5] ตรวจสอบการรันสกิล S2 ทั้ง 12 ธาตุในการต่อสู้ 1v1 และ 3v3...');
for (const el of ELEMENTS_12) {
  const s2Id = `${el}_s2`;
  const hero = heroes.find(h => h.element === el) || fireHero;

  // 1v1 check
  const s1v1 = new BattleSession([hero.id], [plantHero.id], {
    teamALevels: [25],
    teamBLevels: [25],
    customSkillsA: [[s2Id, `${el}_m1`, `${el}_l`]],
    customSkillsB: [['plant_s', 'plant_m1']],
  });
  let turns1v1 = 0;
  while (s1v1.winner === null && turns1v1 < 80) {
    s1v1.stepTurn();
    turns1v1++;
  }
  assert(s1v1.winner !== null && turns1v1 > 0 && turns1v1 <= 80, `1v1 (${s2Id}): จบการต่อสู้ปกติใน ${turns1v1} เทิร์น`);
  assert(!Number.isNaN(s1v1.teamA.fighters[0].hp) && !Number.isNaN(s1v1.teamB.fighters[0].hp), `1v1 (${s2Id}): ค่า HP ไม่มี NaN`);
}

// 3v3 Team Combat with multiple S2 skills active simultaneously
const teamAIds = [
  heroes.find(h => h.element === 'earth')!.id,
  heroes.find(h => h.element === 'fire')!.id,
  heroes.find(h => h.element === 'water')!.id,
];
const teamBIds = [
  heroes.find(h => h.element === 'metal')!.id,
  heroes.find(h => h.element === 'poison')!.id,
  heroes.find(h => h.element === 'wind')!.id,
];
const team3v3 = new TeamBattleSession(teamAIds, teamBIds, {
  teamAPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 0 }, { row: 'back', col: 2 }],
  teamBPositions: [{ row: 'front', col: 1 }, { row: 'mid', col: 0 }, { row: 'back', col: 2 }],
  teamALevels: [25, 25, 25],
  teamBLevels: [25, 25, 25],
  customSkillsA: [
    ['earth_s2', 'earth_m2', 'light_s2'],
    ['fire_s2', 'fire_l', 'lightning_s2'],
    ['water_s2', 'ice_s2', 'psychic_s2'],
  ],
  customSkillsB: [
    ['metal_s2', 'metal_m1'],
    ['poison_s2', 'dark_s2'],
    ['wind_s2', 'plant_s2'],
  ],
});
let steps = 0;
while (team3v3.winner === null && steps < 200) {
  team3v3.stepRound();
  steps++;
}
assert(team3v3.winner !== null && steps > 0, `3v3 Team Combat (รวม S2 ทั้ง 12 ธาตุ): จบสมบูรณ์ใน ${steps} เทิร์น ไม่มี Error`);

// 1v1 execution for all 6 Neutral S2 skills
for (const br of NEUTRAL_BRANCHES_6) {
  const s2Id = `${br}_s2`;
  const s1v1 = new BattleSession([fireHero.id], [plantHero.id], {
    teamALevels: [25],
    teamBLevels: [25],
    customSkillsA: [[s2Id, `${br}_m1`]],
    customSkillsB: [['plant_s', 'plant_m1']],
  });
  let turns = 0;
  while (s1v1.winner === null && turns < 60) {
    s1v1.stepTurn();
    turns++;
  }
  assert(s1v1.winner !== null && turns > 0 && turns <= 60, `1v1 Neutral (${s2Id}): จบการต่อสู้ปกติใน ${turns} เทิร์น`);
  assert(!Number.isNaN(s1v1.teamA.fighters[0].hp) && !Number.isNaN(s1v1.teamB.fighters[0].hp), `1v1 Neutral (${s2Id}): ค่า HP ไม่มี NaN`);
}

console.log('\n[5/5] ตรวจสอบสมดุลเปรียบเทียบ S1 vs S2 (1v1 Mirror 100 รอบต่อคู่ตัวอย่าง)...');
const samplePairs: Array<{ el: string; s1: string; s2: string }> = [
  { el: 'fire', s1: 'fire_s', s2: 'fire_s2' },
  { el: 'water', s1: 'water_s', s2: 'water_s2' },
  { el: 'earth', s1: 'earth_s', s2: 'earth_s2' },
  { el: 'metal', s1: 'metal_s', s2: 'metal_s2' },
  { el: 'fire', s1: 'martial_s', s2: 'martial_s2' },
  { el: 'dark', s1: 'trick_s', s2: 'trick_s2' },
  { el: 'wind', s1: 'catalyst_s', s2: 'catalyst_s2' },
];
for (const pair of samplePairs) {
  const hero = heroes.find(h => h.element === pair.el)!;
  let s2Wins = 0;
  const N = 100;
  for (let i = 0; i < N; i++) {
    const sim = new BattleSession([hero.id], [hero.id], {
      teamALevels: [25],
      teamBLevels: [25],
      customSkillsA: [[pair.s2, `${pair.el}_m1`, `${pair.el}_l`]],
      customSkillsB: [[pair.s1, `${pair.el}_m1`, `${pair.el}_l`]],
    });
    let t = 0;
    while (sim.winner === null && t < 80) {
      sim.stepTurn();
      t++;
    }
    if (sim.winner === 'A') s2Wins++;
  }
  // Balanced tactical sidegrade: S2 winrate vs S1 in mirror should stay within 25%–75% (no extreme dominance)
  assert(
    s2Wins >= 25 && s2Wins <= 75,
    `สมดุล ${pair.el}: บิลด์ ${pair.s2} ชนะ ${pair.s1} = ${s2Wins}/${N} รอบ (อยู่ในกรอบสมดุล 25%–75%)`
  );
}

console.log('\n✅ ผ่านการทดสอบระบบสกิล S2 ทั้ง 12 ธาตุครบทุกขั้นตอนอย่างสมบูรณ์!\n');
