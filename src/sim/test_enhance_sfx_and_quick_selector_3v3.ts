/**
 * Verification Suite:
 * 1. Enhance Anvil Audio Cut-off & Result Playback (sfx_enhance_hammer -> sfx_enhance_success / sfx_enhance_fail)
 * 2. Quick Hero Selector 1v1 / 2v2 / 3v3 Element Matchups & Slot Targeting
 */

import { AudioManager } from '../engine/audio_manager';
import { getAllHeroes, getAllEnemies } from '../engine/combat';
import type { StageDefinition } from '../engine/campaign_manager';
import type { PlayerSaveData } from '../engine/save_manager';
import { buildQuickHeroSelectorData } from '../ui/campaign_view';

function assert(condition: boolean, message: string): void {
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    process.exit(1);
  }
  console.log(`  ✓ ${message}`);
}

// =========================================================================
// PART 1: AudioManager Enhance Anvil SFX Cut-Off & Result Playback
// =========================================================================
console.log('\n[1/2] ทดสอบการตัดเสียงตีทั่งเหล็ก (sfx_enhance_hammer) ก่อนเล่นเสียงผลลัพธ์...');

interface MockAudioInstance {
  src: string;
  preload: string;
  volume: number;
  muted: boolean;
  playbackRate: number;
  paused: boolean;
  playCount: number;
  pauseCount: number;
  listeners: Record<string, Array<() => void>>;
  addEventListener: (event: string, cb: () => void) => void;
  play: () => Promise<void>;
  pause: () => void;
}

const createdAudios: MockAudioInstance[] = [];
const originalAudio = (globalThis as unknown as { Audio?: unknown }).Audio;
const originalWindow = (globalThis as unknown as { window?: unknown }).window;

class MockHtmlAudio implements MockAudioInstance {
  public src: string;
  public preload = '';
  public volume = 1;
  public muted = false;
  public playbackRate = 1;
  public paused = true;
  public playCount = 0;
  public pauseCount = 0;
  public listeners: Record<string, Array<() => void>> = {};

  constructor(src = '') {
    this.src = src;
    createdAudios.push(this);
  }

  public addEventListener(event: string, cb: () => void): void {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(cb);
  }

  public play(): Promise<void> {
    this.paused = false;
    this.playCount += 1;
    return Promise.resolve();
  }

  public pause(): void {
    this.paused = true;
    this.pauseCount += 1;
  }
}

try {
  (globalThis as unknown as { Audio: unknown }).Audio = MockHtmlAudio;
  (globalThis as unknown as { window?: unknown }).window = undefined;

  const am = new AudioManager();
  am.setMuted(false);
  am.setSfxVolume(0.8);
  am.registerCustomTrack('sfx_enhance_hammer', 'mock://hammer.mp3', 1.0, {
    fileName: 'sfx_enhance_hammer.mp3',
    sizeBytes: 194304,
  });
  am.registerCustomTrack('sfx_enhance_success', 'mock://success.mp3', 1.0, {
    fileName: 'sfx_enhance_success.mp3',
    sizeBytes: 143616,
  });
  am.registerCustomTrack('sfx_enhance_fail', 'mock://fail.mp3', 1.0, {
    fileName: 'sfx_enhance_fail.mp3',
    sizeBytes: 56064,
  });
  createdAudios.length = 0;

  // จำลองเริ่มตีบวก -> เล่นเสียงค้อน/เพลงตีทั่ง
  am.playSfx('sfx_enhance_hammer');
  assert(createdAudios.length === 1, 'เล่น sfx_enhance_hammer สร้าง Audio 1 ตัว');
  const hammerAudio = createdAudios[0];
  assert(hammerAudio.src === 'mock://hammer.mp3' && !hammerAudio.paused, 'เพลงตีทั่งกำลังเล่นอยู่');

  // จำลองครบ 2.2s แสดงหน้าสรุปผล (สำเร็จ) -> ตัดเพลงตีทั่งแล้วเล่น sfx_enhance_success
  am.stopSfx({ onlyIds: ['sfx_enhance_hammer'] });
  am.playSfx('sfx_enhance_success');
  assert(hammerAudio.paused && hammerAudio.pauseCount >= 1, 'เพลงตีทั่งถูก pause/ตัดเสียงทันทีเมื่อตีบวกสำเร็จ');
  assert(createdAudios.length === 2 && createdAudios[1].src === 'mock://success.mp3', 'เล่น sfx_enhance_success ต่อทันที');
  assert(!createdAudios[1].paused, 'sfx_enhance_success กำลังเล่นอยู่ไม่ถูกตัดไปด้วย');

  // ทดสอบกรณีตีบวกรอบใหม่แล้วล้มเหลว (playSfx('sfx_enhance_fail') ต้องตัด hammer ด้วยแม้ไม่เรียก stopSfx แยก)
  am.playSfx('sfx_enhance_hammer');
  const hammerAudio2 = createdAudios[2];
  assert(hammerAudio2.src === 'mock://hammer.mp3' && !hammerAudio2.paused, 'เพลงตีทั่งรอบ 2 กำลังเล่นอยู่');
  am.playSfx('sfx_enhance_fail');
  assert(hammerAudio2.paused && hammerAudio2.pauseCount >= 1, 'playSfx(sfx_enhance_fail) ตัดเพลงตีทั่งออกอัตโนมัติ');
  assert(createdAudios[3].src === 'mock://fail.mp3' && !createdAudios[3].paused, 'เล่น sfx_enhance_fail ต่อทันที');
} finally {
  (globalThis as unknown as { Audio?: unknown }).Audio = originalAudio;
  (globalThis as unknown as { window?: unknown }).window = originalWindow;
}

// =========================================================================
// PART 2: Quick Hero Selector 1v1, 2v2, 3v3 Matchups
// =========================================================================
console.log('\n[2/2] ทดสอบการตรวจสอบแพ้ชนะธาตุในหน้าจัดทัพด่วน (1v1 / 2v2 / 3v3)...');

const heroes = getAllHeroes();
const enemies = getAllEnemies();
const fireHero = heroes.find(h => h.element === 'fire')!;
const waterHero = heroes.find(h => h.element === 'water')!;
const plantHero = heroes.find(h => h.element === 'plant')!;
const lightningHero = heroes.find(h => h.element === 'lightning')!;

assert(Boolean(fireHero && waterHero && plantHero && lightningHero), 'พบฮีโร่ธาตุ fire/water/plant/lightning สำหรับทดสอบ');

const fireEnemy = enemies.find(e => e.element === 'fire')!;
const waterEnemy = enemies.find(e => e.element === 'water')!;
const iceEnemy = enemies.find(e => e.element === 'ice')!;
const plantEnemy = enemies.find(e => e.element === 'plant')!;
assert(Boolean(fireEnemy && waterEnemy && iceEnemy && plantEnemy), 'พบศัตรูธาตุ fire/water/ice/plant สำหรับทดสอบ');

const mockSave = {
  ownedHeroes: {
    [fireHero.id]: { level: 10, exp: 0, stars: 1, hpBonus: 0, atkBonus: 0, defBonus: 0, spdBonus: 0 },
    [waterHero.id]: { level: 10, exp: 0, stars: 1, hpBonus: 0, atkBonus: 0, defBonus: 0, spdBonus: 0 },
    [plantHero.id]: { level: 10, exp: 0, stars: 1, hpBonus: 0, atkBonus: 0, defBonus: 0, spdBonus: 0 },
    [lightningHero.id]: { level: 10, exp: 0, stars: 1, hpBonus: 0, atkBonus: 0, defBonus: 0, spdBonus: 0 },
  },
  activeTeam1v1: { mainHeroId: fireHero.id, backupHeroId: waterHero.id },
  activeTeam2v2: {
    slot0: { heroId: fireHero.id, row: 'front', col: 1 },
    slot1: { heroId: waterHero.id, row: 'back', col: 1 },
  },
  activeTeam3v3: {
    slot0: { heroId: fireHero.id, row: 'front', col: 1 },
    slot1: { heroId: waterHero.id, row: 'mid', col: 1 },
    slot2: { heroId: plantHero.id, row: 'back', col: 1 },
  },
} as unknown as PlayerSaveData;

const baseStageFields = {
  id: 'test_stage',
  chapter: 1,
  stageNumber: 1,
  name: 'ด่านทดสอบ',
  nameEn: 'Test Stage',
  description: 'ทดสอบธาตุ',
  difficulty: 'normal' as const,
  isBoss: false,
  recommendedLevel: 10,
  recommendedPower: 1000,
  staminaCost: 5,
  storyDialogue: { intro: '', victory: '' },
  nextStageId: null,
  rewards: {
    firstClear: { gold: 100, exp: 50 },
    repeatClear: { gold: 50, exp: 25 },
  },
};

// Case A: 3v3 stage with [Fire (Enemy 1), Water (Enemy 2), Ice (Enemy 3)]
// fire vs [fire, water, ice] = [neu(1.0), dis(0.85), adv(1.3)]
// lightning vs [fire, water, ice] = [adv(1.3), adv(1.3), neu(1.0)]
// water vs [fire, water, ice] = [adv(1.3), neu(1.0), neu(1.0)]
const stage3v3: StageDefinition = {
  ...baseStageFields,
  id: 'stage_3v3_test',
  battleMode: '3v3',
  enemies: [
    { heroId: fireEnemy.id, level: 20, stars: 1, row: 'front', col: 1, customSkills: [] },
    { heroId: waterEnemy.id, level: 20, stars: 1, row: 'mid', col: 0, customSkills: [] },
    { heroId: iceEnemy.id, level: 20, stars: 1, row: 'back', col: 2, customSkills: [] },
  ],
};

// Slot 2 (Unit 3) -> focus Enemy 3 (Ice) => fire & plant beat Ice (1.3); lightning & water are 1.0
const resSlot2 = buildQuickHeroSelectorData(stage3v3, 'slot2', mockSave);
assert(resSlot2.enemyTargets.length === 3, '3v3 แสดงศัตรูครบทั้ง 3 ตัว');
assert(resSlot2.enemyTargets[2].tagClass === 'third', 'ศัตรูตัวที่ 3 ใช้ tagClass = third');
assert(resSlot2.focusEnemyIndex === 2, 'เลือกสล็อต 3 (slot2) โฟกัสศัตรูตัวที่ 3');
const topSlot2 = resSlot2.heroOptions[0];
assert(topSlot2.matchups[2].matchupClass === 'adv', '3v3 slot2: ฮีโร่อันดับแรกชนะธาตุศัตรูตัวที่ 3');
const fireOptSlot2 = resSlot2.heroOptions.find(o => o.heroId === fireHero.id)!;
assert(fireOptSlot2.matchups.length === 3, 'แต่ละการ์ดฮีโร่มีผลเทียบธาตุครบ 3 ศัตรู');
assert(
  fireOptSlot2.matchups[0].matchupClass === 'neu' &&
    fireOptSlot2.matchups[1].matchupClass === 'dis' &&
    fireOptSlot2.matchups[2].matchupClass === 'adv',
  'ฮีโร่ไฟ vs [ไฟ, น้ำ, น้ำแข็ง] = [สมดุล, แพ้, ชนะ]'
);
assert(fireOptSlot2.cardStateClass === 'has-advantage', '3v3 slot2: การ์ดฮีโร่ไฟขึ้นขอบเขียว (has-advantage)');

// Slot 1 (Unit 2) -> focus Enemy 2 (Water) => Lightning beats Water (1.3); Fire loses to Water (0.85)
const resSlot1 = buildQuickHeroSelectorData(stage3v3, 'slot1', mockSave);
assert(resSlot1.focusEnemyIndex === 1, 'เลือกสล็อต 2 (slot1) โฟกัสศัตรูตัวที่ 2');
assert(resSlot1.heroOptions[0].heroId === lightningHero.id, '3v3 slot1: ฮีโร่สายฟ้า (ชนะน้ำของศัตรู 2) ขึ้นอันดับแรก');
assert(
  resSlot1.heroOptions.find(o => o.heroId === lightningHero.id)!.cardStateClass === 'has-advantage',
  '3v3 slot1: การ์ดฮีโร่สายฟ้าขึ้นขอบเขียว'
);
assert(
  resSlot1.heroOptions.find(o => o.heroId === fireHero.id)!.cardStateClass === 'has-disadvantage',
  '3v3 slot1: การ์ดฮีโร่ไฟ (แพ้น้ำศัตรู 2) ขึ้นขอบแดง'
);

// 'any' mode against skewed 3v3 [Water, Water, Plant]:
// Water loses to Water? neu; Lightning beats Water (x2, advCount=2, disCount=0 -> has-advantage)
// Fire loses to Water (x2, disCount=2) and beats Plant (x1, advCount=1) -> disCount > advCount -> has-disadvantage
const stage3v3Skewed: StageDefinition = {
  ...stage3v3,
  enemies: [
    { heroId: waterEnemy.id, level: 20, stars: 1, row: 'front', col: 1, customSkills: [] },
    { heroId: waterEnemy.id, level: 20, stars: 1, row: 'mid', col: 1, customSkills: [] },
    { heroId: plantEnemy.id, level: 20, stars: 1, row: 'back', col: 1, customSkills: [] },
  ],
};
const resAny3v3 = buildQuickHeroSelectorData(stage3v3Skewed, 'any', mockSave);
const lightningAny = resAny3v3.heroOptions.find(o => o.heroId === lightningHero.id)!;
const fireAny = resAny3v3.heroOptions.find(o => o.heroId === fireHero.id)!;
assert(lightningAny.advCount === 2 && lightningAny.disCount === 0, '3v3 any: สายฟ้าชนะ 2 แพ้ 0 vs [น้ำ, น้ำ, พืช]');
assert(lightningAny.cardStateClass === 'has-advantage', '3v3 any: สายฟ้าได้ขอบเขียวเมื่อชนะมากกว่าแพ้ (2 > 0)');
assert(fireAny.advCount === 1 && fireAny.disCount === 2 && fireAny.cardStateClass === 'has-disadvantage', '3v3 any: ไฟได้ขอบแดงเมื่อแพ้ 2 ชนะ 1');
assert(resAny3v3.heroOptions[0].heroId === lightningHero.id, '3v3 any: ฮีโร่สายฟ้าขึ้นอันดับแรก');

// Case B: 2v2 regression check (slot1 focuses Enemy 2 Water -> Lightning beats Water)
const stage2v2: StageDefinition = {
  ...baseStageFields,
  id: 'stage_2v2_test',
  battleMode: '2v2',
  enemies: [
    { heroId: fireEnemy.id, level: 10, stars: 1, row: 'front', col: 1, customSkills: [] },
    { heroId: waterEnemy.id, level: 10, stars: 1, row: 'back', col: 1, customSkills: [] },
  ],
};
const res2v2Slot1 = buildQuickHeroSelectorData(stage2v2, 'slot1', mockSave);
assert(res2v2Slot1.enemyTargets.length === 2, '2v2 แสดงศัตรู 2 ตัว');
assert(res2v2Slot1.focusEnemyIndex === 1, '2v2 slot1 โฟกัสศัตรูตัวที่ 2');
assert(res2v2Slot1.heroOptions[0].heroId === lightningHero.id, '2v2 slot1: ฮีโร่สายฟ้าขึ้นอันดับแรก (ชนะศัตรู 2 น้ำ)');

// Case C: 1v1 regression check (FireEnemy -> WaterHero wins)
const stage1v1: StageDefinition = {
  ...baseStageFields,
  id: 'stage_1v1_test',
  battleMode: '1v1',
  enemies: [{ heroId: fireEnemy.id, level: 5, stars: 1, row: 'front', col: 1, customSkills: [] }],
};
const res1v1 = buildQuickHeroSelectorData(stage1v1, 'main', mockSave);
assert(res1v1.enemyTargets.length === 1 && !res1v1.hasMultiEnemies, '1v1 แสดงศัตรู 1 ตัว');
assert(res1v1.heroOptions[0].matchups[0].matchupClass === 'adv', '1v1: ฮีโร่อันดับแรกชนะธาตุศัตรู');

console.log('\n✅ ผ่านการทดสอบทุกข้ออย่างสมบูรณ์!\n');
