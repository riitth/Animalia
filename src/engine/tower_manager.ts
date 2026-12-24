/**
 * TowerManager: ระบบหอคอยท้าทาย (เฟส 4.2) — "หอคอยพันธสัญญาแห่งสมดุล" (The Spire of Eclipsed Echoes)
 *
 * คุณสมบัติหลัก:
 * 1. ปลดล็อกหลังผ่านด่าน 2-5 (stage_2_5)
 * 2. 100 ชั้น แบ่งเป็น 9 เขตที่เชื่อมโยงกับเนื้อเรื่องหลักทั้ง 8 บท + ยอดหอคอยสุริยคราส Void
 * 3. รองรับระบบการต่อสู้ครบทั้ง 1v1 Tag Relay (ชั้น 1–20), 2v2 Tactical Grid (ชั้น 21–50), และ 3v3 Full Squad (ชั้น 51–100)
 * 4. กฎสนามพลังประจำชั้น (Leyline & Tactical Rules) + พรแห่งหนังสือสัตว์โลกประจำสัปดาห์ (Weekly Blessing)
 * 5. รีเซ็ตทุกวันจันทร์ 04:00 น. แบบถอยลงมา 5 ชั้น พร้อมรายงานสรุปผลประจำสัปดาห์และรับหีบรางวัลตามระดับชั้นที่ทำได้
 */

import heroesData from '../data/heroes.json';
import elementsData from '../data/elements.json';
import { BattleSession, type FighterState } from './combat';
import { resolveEnemyNatureId } from './pet_nature';
import { playerProfileManager } from './player_profile_manager';
import { wandManager } from './wand_manager';
import { TeamBattleSession, type GridCoord } from './team_combat';
import {
  saveManager,
  type Rarity,
  type TowerProgressData,
} from './save_manager';
import { computeHeroEquippedAccessoryStats } from './equipment_manager';
import { codexManager } from './codex_manager';
import {
  getDailyResetKey,
  getWeeklyResetKey,
  getMsUntilNextWeeklyReset,
  formatQuestCountdown,
  questManager,
} from './quest_manager';
import type { StageDefinition, StageEnemyConfig } from './campaign_manager';

export type TowerBattleMode = '1v1' | '2v2' | '3v3';

export interface TowerZoneDefinition {
  zone: number;
  startFloor: number;
  endFloor: number;
  name: string;
  subtitle: string;
  icon: string;
  chapterLink: number;
  primaryElements: string[];
  battleMode: TowerBattleMode;
  miniBossHeroId: string;
  bossHeroId: string;
  bossSpeakerName: string;
  bossIcon: string;
  miniBossEchoLine: string;
  bossIntroEchoLine: string;
  bossVictoryEchoLine: string;
}

export interface TowerLeylineRule {
  id: string;
  icon: string;
  title: string;
  description: string;
  boostedElements?: string[];
  boostedRarities?: Rarity[];
  atkMult?: number;
  defMult?: number;
  spdMult?: number;
  startingGauge?: number;
  enemyDefMult?: number;
  enemyHpMult?: number;
}

export interface TowerWeeklyBlessing {
  id: string;
  icon: string;
  title: string;
  description: string;
  elements?: string[];
  atkBonusPct: number;
  hpBonusPct: number;
  spdBonusPct: number;
  startingGaugeBonus?: number;
}

export interface TowerRewardBundle {
  gold: number;
  food: number;
  crystals?: number;
  warmth?: number;
  enhanceStones?: number;
  arcaneDust?: number;
  normalEggs?: number;
  goldEggs?: number;
  omniShards?: Partial<Record<Rarity, number>>;
  blueprints?: Record<string, number>;
}

export interface TowerWeeklyTierDefinition {
  id: string;
  minFloor: number;
  maxFloor: number;
  icon: string;
  title: string;
  rewards: TowerRewardBundle;
}

export interface TowerFloorDefinition {
  floor: number;
  zone: TowerZoneDefinition;
  name: string;
  subtitle: string;
  battleMode: TowerBattleMode;
  isMiniBoss: boolean;
  isZoneBoss: boolean;
  recommendedLevel: number;
  leylineRule: TowerLeylineRule;
  echoDialogue?: {
    speaker: string;
    speakerIcon: string;
    intro: string;
    victory: string;
  };
  enemies: StageEnemyConfig[];
  firstClearRewards: TowerRewardBundle;
  weeklyClearRewards: TowerRewardBundle;
}

export interface TowerBattleResult {
  floor: number;
  floorDef: TowerFloorDefinition;
  isVictory: boolean;
  stars: number;
  rounds: number;
  isFirstClearEver: boolean;
  isFirstClearThisWeek: boolean;
  unlockedNextFloor: number | null;
  rewardsGranted: TowerRewardBundle;
  usedTowerKey?: boolean;
}

export const TOWER_UNLOCK_STAGE_ID = 'stage_2_5';
export const TOWER_MAX_FLOOR = 100;
export const TOWER_WEEKLY_ROLLBACK_FLOORS = 5;
export const TOWER_DAILY_FREE_CLEARS = 5;

export const TOWER_ZONES: readonly TowerZoneDefinition[] = [
  {
    zone: 1,
    startFloor: 1,
    endFloor: 10,
    name: 'เขต 1: รากพฤกษาแห่งความทรงจำ',
    subtitle: 'เงาสะท้อนแห่งบทที่ 1 ป่าฝนต้นกำเนิดวิญญาณ',
    icon: '🌿',
    chapterLink: 1,
    primaryElements: ['plant', 'poison', 'earth'],
    battleMode: '1v1',
    miniBossHeroId: 'tapir',
    bossHeroId: 'orangutan',
    bossSpeakerName: 'เงาพญาลิงอุรังอุตัง',
    bossIcon: '🦧',
    miniBossEchoLine: '“รากไม้แห่งนี้ยังจดจำวันที่หมอกสีม่วงของราชา Void คืบคลานเข้ามา...”',
    bossIntroEchoLine: '“ผู้ท้าชิงเอ๋ย... จงพิสูจน์ว่าสายสัมพันธ์ของเจ้าแข็งแกร่งพอจะสลายโซ่ตรวนแห่งป่าฝนนี้!”',
    bossVictoryEchoLine: '“ยอดเยี่ยม... ความทรงจำแห่งต้นไม้โลกได้รับการชำระล้างไปอีกหนึ่งขั้นแล้ว!”',
  },
  {
    zone: 2,
    startFloor: 11,
    endFloor: 20,
    name: 'เขต 2: ปะการังสมุทรลวงตา',
    subtitle: 'เงาสะท้อนแห่งบทที่ 2 ห้วงสมุทรครามไร้ก้นบึ้ง',
    icon: '🌊',
    chapterLink: 2,
    primaryElements: ['water', 'ice', 'lightning'],
    battleMode: '1v1',
    miniBossHeroId: 'orca',
    bossHeroId: 'leviathan',
    bossSpeakerName: 'เงาเลเวียธาน',
    bossIcon: '🐉',
    miniBossEchoLine: '“กระแสน้ำวนในหอคอยนี้บิดเบี้ยวด้วยแรงดึงดูดแห่งความว่างเปล่า...”',
    bossIntroEchoLine: '“คลื่นยักษ์แห่งห้วงสมุทรจะทดสอบความยืดหยุ่นในการสลับคู่หูของเจ้า!”',
    bossVictoryEchoLine: '“เสียงคลื่นสงบลงแล้ว... จงก้าวขึ้นสู่ชั้นศิลาเพลิงเบื้องบน যেখানেศึก 2v2 รอเจ้าอยู่!”',
  },
  {
    zone: 3,
    startFloor: 21,
    endFloor: 30,
    name: 'เขต 3: ปล่องศิลาเพลิงหลอม',
    subtitle: 'เงาสะท้อนแห่งบทที่ 3 หุบเขาภูเขาไฟอัคนีพิโรธ',
    icon: '🌋',
    chapterLink: 3,
    primaryElements: ['fire', 'earth', 'plant'],
    battleMode: '2v2',
    miniBossHeroId: 'komodo',
    bossHeroId: 'xuanwu',
    bossSpeakerName: 'เงาเสวียนอู่',
    bossIcon: '🐢',
    miniBossEchoLine: '“ตั้งแต่ชั้นที่ 21 เป็นต้นไป เงาสะท้อนจะปรากฏตัวพร้อมกันเป็นคู่ 2v2!”',
    bossIntroEchoLine: '“ปราการศิลาอัคนีนี้ไม่มีวันพังทลาย หากคู่หูของเจ้าไม่ประสานพลังเป็นหนึ่งเดียว!”',
    bossVictoryEchoLine: '“เกราะแห่งความหวาดกลัวแตกสลายแล้ว... เส้นทางสู่บันไดทาร์ทารัสเปิดออก!”',
  },
  {
    zone: 4,
    startFloor: 31,
    endFloor: 40,
    name: 'เขต 4: บันไดทาร์ทารัสมืด',
    subtitle: 'เงาสะท้อนแห่งบทที่ 4 ขุมนรกใต้พิภพทาร์ทารัส',
    icon: '🔥',
    chapterLink: 4,
    primaryElements: ['dark', 'fire', 'psychic'],
    battleMode: '2v2',
    miniBossHeroId: 'black_panther',
    bossHeroId: 'cerberus',
    bossSpeakerName: 'เงาเซอร์เบอรัส',
    bossIcon: '🐺',
    miniBossEchoLine: '“กลิ่นอายคำสาปทาร์ทารัสเข้มข้นขึ้นทุกย่างก้าว...”',
    bossIntroEchoLine: '“สามเศียรแห่งทาร์ทารัสจะขย้ำทุกผู้ที่ก้าวเข้ามาโดยไร้แผนรับมือ!”',
    bossVictoryEchoLine: '“คมเขี้ยวแห่งเงาสงบลง... เจ้าคู่ควรที่จะก้าวสู่โถงผลึกโลหิต!”',
  },
  {
    zone: 5,
    startFloor: 41,
    endFloor: 50,
    name: 'เขต 5: โถงผลึกโลหิตบรรพกาล',
    subtitle: 'เงาสะท้อนแห่งบทที่ 5 เหมืองคริสตัลแดงบรรพกาล',
    icon: '⛏️',
    chapterLink: 5,
    primaryElements: ['poison', 'earth', 'dark'],
    battleMode: '2v2',
    miniBossHeroId: 'black_mamba',
    bossHeroId: 'king_basilisk',
    bossSpeakerName: 'เงาราชันย์บาซิลิสก์',
    bossIcon: '🐍',
    miniBossEchoLine: '“ผลึกคริสตัลแดงรอบโถงกำลังสะท้อนพิษและคำสาปหิน...”',
    bossIntroEchoLine: '“ผู้ใดสบตาเงาแห่งราชันย์อสรพิษ ผู้นั้นจักกลายเป็นศิลาเฝ้าหอคอยชั่วนิรันดร์!”',
    bossVictoryEchoLine: '“เจ้าผ่านครึ่งทางของหอคอยแล้ว! เบื้องบนคือศึกจัดทัพใหญ่ 3v3 เต็มรูปแบบ!”',
  },
  {
    zone: 6,
    startFloor: 51,
    endFloor: 60,
    name: 'เขต 6: วิหารทรายสุริยคราส',
    subtitle: 'เงาสะท้อนแห่งบทที่ 6 ทะเลทรายสุริยคราสทมิฬ',
    icon: '🏜️',
    chapterLink: 6,
    primaryElements: ['light', 'earth', 'fire'],
    battleMode: '3v3',
    miniBossHeroId: 'lion',
    bossHeroId: 'solar_griffin',
    bossSpeakerName: 'เงาพญากริฟฟอนสุริยัน',
    bossIcon: '🦅',
    miniBossEchoLine: '“พายุทรายสุริยคราสเรียกร้องการจัดทัพ 3v3 ที่สมบูรณ์ทั้งแนวหน้าและแนวหลัง!”',
    bossIntroEchoLine: '“แสงสุริยันที่ถูกบดบังจะทดสอบขบวนทัพทั้งสามของเจ้า!”',
    bossVictoryEchoLine: '“ปีกแห่งสุริยันส่องสว่างอีกครั้ง... จงทะยานขึ้นสู่ชั้นเมฆาอัสนี!”',
  },
  {
    zone: 7,
    startFloor: 61,
    endFloor: 70,
    name: 'เขต 7: หอคอยเมฆาอัสนีคลั่ง',
    subtitle: 'เงาสะท้อนแห่งบทที่ 7 ดินแดนลอยฟ้าพายุอัสนี Void',
    icon: '⚡',
    chapterLink: 7,
    primaryElements: ['lightning', 'wind', 'light'],
    battleMode: '3v3',
    miniBossHeroId: 'harpy_eagle',
    bossHeroId: 'thunderbird',
    bossSpeakerName: 'เงาธันเดอร์เบิร์ด',
    bossIcon: '⚡',
    miniBossEchoLine: '“กระแสลมและสายฟ้าบนชั้นนี้รวดเร็วและรุนแรงดั่งพายุคลั่ง!”',
    bossIntroEchoLine: '“สายฟ้าแห่งฟากฟ้าจะฟาดผ่าทุกขบวนทัพที่เชื่องช้า!”',
    bossVictoryEchoLine: '“พายุอัสนีเปิดทางแล้ว... เบื้องหน้าคือปราการน้ำแข็งชั้นที่ 71!”',
  },
  {
    zone: 8,
    startFloor: 71,
    endFloor: 80,
    name: 'เขต 8: ปราการเหมันต์นิรันดร์',
    subtitle: 'เงาสะท้อนแห่งบทที่ 8 นครเยือกแข็งแห่งความว่างเปล่า',
    icon: '❄️',
    chapterLink: 8,
    primaryElements: ['ice', 'water', 'wind'],
    battleMode: '3v3',
    miniBossHeroId: 'polar_bear',
    bossHeroId: 'yeti',
    bossSpeakerName: 'เงาเยติ',
    bossIcon: '❄️',
    miniBossEchoLine: '“ไอเย็นยะเยือกพยายามแช่แข็งทุกจังหวะการเคลื่อนไหวของทีม...”',
    bossIntroEchoLine: '“พายุหิมะแห่งปราการเหมันต์จะพิสูจน์ความอบอุ่นในหัวใจของพวกเจ้า!”',
    bossVictoryEchoLine: '“ผนึกน้ำแข็งชั้นที่ 80 คลายออกแล้ว... เหลือเพียงยอดหอคอยแห่งราชา Void เท่านั้น!”',
  },
  {
    zone: 9,
    startFloor: 81,
    endFloor: 100,
    name: 'เขต 9: ยอดหอคอยบัลลังก์สุริยคราส',
    subtitle: 'ใจกลางเสาค้ำมิติของราชา Void (บททดสอบสูงสุด 3v3)',
    icon: '🌑',
    chapterLink: 8,
    primaryElements: ['dark', 'psychic', 'light', 'lightning', 'fire', 'ice'],
    battleMode: '3v3',
    miniBossHeroId: 'nine_tailed_fox',
    bossHeroId: 'fenrir',
    bossSpeakerName: 'ร่างจำลองราชา Void',
    bossIcon: '🌑',
    miniBossEchoLine: '“ ณ ยอดหอคอยสุริยคราส เงาสะท้อนระดับตำนานทุกธาตุต่างมารวมตัวกัน!”',
    bossIntroEchoLine: '“จงดูเถิดผู้อัญเชิญ... แม้แต่เงาสะท้อนแห่งตำนานยังสยบต่อความว่างเปล่า เจ้าจะก้าวข้ามชั้นสูงสุดนี้ได้หรือ?!”',
    bossVictoryEchoLine: '“เป็นไปไม่ได้...! แสงแห่งพันธสัญญาของเจ้าทลายยอดหอคอยสุริยคราสลงอย่างสมบูรณ์!”',
  },
];

export const TOWER_WEEKLY_BLESSINGS: readonly TowerWeeklyBlessing[] = [
  {
    id: 'blessing_flame_solar',
    icon: '🔥',
    title: 'พรแห่งเพลิงสุริยัน',
    description: 'สัตว์เลี้ยงธาตุไฟ, แสง และดิน ได้รับ ATK +15% และ Max HP +12% ในหอคอยสัปดาห์นี้',
    elements: ['fire', 'light', 'earth'],
    atkBonusPct: 15,
    hpBonusPct: 12,
    spdBonusPct: 5,
  },
  {
    id: 'blessing_tidal_frost',
    icon: '❄️',
    title: 'พรแห่งคลื่นสมุทรเหมันต์',
    description: 'สัตว์เลี้ยงธาตุน้ำ, น้ำแข็ง และพืช ได้รับ Max HP +18% และ ATK +12% ในหอคอยสัปดาห์นี้',
    elements: ['water', 'ice', 'plant'],
    atkBonusPct: 12,
    hpBonusPct: 18,
    spdBonusPct: 5,
  },
  {
    id: 'blessing_tempest_thunder',
    icon: '⚡',
    title: 'พรแห่งวายุอัสนี',
    description: 'สัตว์เลี้ยงธาตุลม, สายฟ้า และจิต ได้รับ SPD +15% และ ATK +14% ในหอคอยสัปดาห์นี้',
    elements: ['wind', 'lightning', 'psychic'],
    atkBonusPct: 14,
    hpBonusPct: 10,
    spdBonusPct: 15,
  },
  {
    id: 'blessing_shadow_venom',
    icon: '🌑',
    title: 'พรแห่งเงาอสรพิษ',
    description: 'สัตว์เลี้ยงธาตุมืด, พิษ และจิต ได้รับ ATK +16% และเริ่มการต่อสู้ด้วยเกจไม้ตาย +20',
    elements: ['dark', 'poison', 'psychic'],
    atkBonusPct: 16,
    hpBonusPct: 10,
    spdBonusPct: 8,
    startingGaugeBonus: 20,
  },
];

export const TOWER_WEEKLY_TIERS: readonly TowerWeeklyTierDefinition[] = [
  {
    id: 'tier_1_novice',
    minFloor: 1,
    maxFloor: 9,
    icon: '🥉',
    title: 'ผู้ท้าชิงรากพฤกษา (ชั้น 1–9)',
    rewards: { gold: 1000, food: 600, enhanceStones: 5 },
  },
  {
    id: 'tier_2_rainforest',
    minFloor: 10,
    maxFloor: 19,
    icon: '🥈',
    title: 'ผู้ปลดปล่อยเขตป่าฝน (ชั้น 10–19)',
    rewards: { gold: 2000, food: 1200, crystals: 30, omniShards: { B: 5 } },
  },
  {
    id: 'tier_3_ocean',
    minFloor: 20,
    maxFloor: 29,
    icon: '🥈',
    title: 'ผู้ปลดปล่อยเขตสมุทร (ชั้น 20–29)',
    rewards: { gold: 3200, food: 2000, crystals: 45, omniShards: { A: 4 } },
  },
  {
    id: 'tier_4_volcano',
    minFloor: 30,
    maxFloor: 39,
    icon: '🥇',
    title: 'ผู้ปลดปล่อยเขตอัคนี (ชั้น 30–39)',
    rewards: { gold: 4500, food: 2800, crystals: 60, omniShards: { A: 6 }, arcaneDust: 15 },
  },
  {
    id: 'tier_5_tartarus',
    minFloor: 40,
    maxFloor: 49,
    icon: '🥇',
    title: 'ผู้พิชิตทาร์ทารัส (ชั้น 40–49)',
    rewards: { gold: 6000, food: 3800, crystals: 75, omniShards: { A: 8 }, normalEggs: 1 },
  },
  {
    id: 'tier_6_crimson',
    minFloor: 50,
    maxFloor: 59,
    icon: '💎',
    title: 'ขุนพลเหมืองโลหิต (ชั้น 50–59)',
    rewards: {
      gold: 8000,
      food: 5000,
      crystals: 90,
      omniShards: { S: 3 },
      blueprints: { bp_ring_a: 1 },
    },
  },
  {
    id: 'tier_7_eclipse',
    minFloor: 60,
    maxFloor: 79,
    icon: '💎',
    title: 'ราชันย์สุริยคราส (ชั้น 60–79)',
    rewards: { gold: 11000, food: 7000, crystals: 120, omniShards: { S: 5 }, goldEggs: 1 },
  },
  {
    id: 'tier_8_apex',
    minFloor: 80,
    maxFloor: 100,
    icon: '👑',
    title: 'จอมราชันย์หอคอยสมดุล (ชั้น 80–100)',
    rewards: { gold: 15000, food: 10000, crystals: 150, omniShards: { SS: 3 }, goldEggs: 1 },
  },
];

interface RawHeroEntry {
  id: string;
  name: string;
  rarity: Rarity;
  element: string;
  role: string;
  preferredRow?: 'front' | 'back' | 'any';
}

const ALL_HERO_ENTRIES: RawHeroEntry[] = ((heroesData as { heroes: RawHeroEntry[] }).heroes || []);
const VALID_HERO_ID_SET = new Set<string>(ALL_HERO_ENTRIES.map(h => h.id));

function buildLeylineRuleForFloor(floor: number, zone: TowerZoneDefinition): TowerLeylineRule {
  const mod = floor % 10;
  if (mod === 4) {
    return {
      id: 'rule_underdog_valor',
      icon: '🐾',
      title: 'บททดสอบสัตว์สามัญ (Underdog Valor)',
      description: 'สัตว์เลี้ยงแร็งค์ B และ A ของฝ่ายเราได้รับ ATK +35% และ Max HP +35% ในชั้นนี้!',
      boostedRarities: ['B', 'A'],
      atkMult: 1.35,
      defMult: 1.25,
    };
  }
  if (mod === 9) {
    return {
      id: 'rule_mana_surge',
      icon: '⚡',
      title: 'กระแสมานาเอ่อล้น (Leyline Surge)',
      description: 'นักสู้ฝ่ายเราเริ่มต้นด้วยเกจท่าไม้ตาย 50% และความเร็ว SPD +15%',
      spdMult: 1.15,
      startingGauge: 50,
    };
  }
  if (mod === 0) {
    return {
      id: 'rule_zone_boss',
      icon: '👑',
      title: `ออร่าผู้พิทักษ์ (${zone.bossSpeakerName})`,
      description: 'ศัตรูระดับบอสผู้พิทักษ์มีพลังชีวิตและป้องกันสูงขึ้น — จัดธาตุชนะทางเพื่อทะลวงเกราะ!',
      enemyHpMult: 1.18,
      enemyDefMult: 1.1,
    };
  }
  if (mod === 5) {
    return {
      id: 'rule_mini_boss',
      icon: '⚔️',
      title: 'ด่านปราการมินิบอส',
      description: 'หัวหน้าเงาประจำกึ่งกลางเขตคุ้มกันบันไดสู่ชั้นถัดไป (HP ศัตรู +10%)',
      enemyHpMult: 1.1,
    };
  }
  const el = zone.primaryElements[floor % zone.primaryElements.length] || 'fire';
  return {
    id: `rule_elem_${el}`,
    icon: zone.icon,
    title: `กระแสพลังเขต (${zone.icon})`,
    description: `สนามพลังหนุนธาตุประจำเขต • จัดทีมแก้ทางธาตุเพื่อรับความได้เปรียบ ×1.3`,
    boostedElements: [el],
    atkMult: 1.12,
  };
}

function pickEnemyPoolForZone(zone: TowerZoneDefinition, floor: number): RawHeroEntry[] {
  const inZoneElements = ALL_HERO_ENTRIES.filter(h => zone.primaryElements.includes(h.element));
  const pool = inZoneElements.length >= 4 ? inZoneElements : ALL_HERO_ENTRIES;
  const maxRarity: Rarity[] =
    floor <= 15 ? ['B', 'A'] : floor <= 45 ? ['B', 'A', 'S'] : ['A', 'S', 'SS'];
  const filtered = pool.filter(h => maxRarity.includes(h.rarity));
  return filtered.length >= 3 ? filtered : pool;
}

function buildFloorEnemies(floor: number, zone: TowerZoneDefinition): StageEnemyConfig[] {
  const recLevel = Math.min(55, Math.max(6, Math.round(6 + floor * 0.50)));
  const stars = floor >= 75 ? 5 : floor >= 55 ? 4 : floor >= 35 ? 3 : floor >= 15 ? 2 : 1;
  const pool = pickEnemyPoolForZone(zone, floor);
  const mod = floor % 10;
  const isMiniBoss = mod === 5;
  const isZoneBoss = mod === 0;

  const pickAt = (offset: number): string => {
    const entry = pool[(floor * 3 + offset) % pool.length];
    return entry?.id || 'wolf';
  };

  const rawLeadId = isZoneBoss
    ? zone.bossHeroId
    : isMiniBoss
    ? zone.miniBossHeroId
    : pickAt(0);
  const leadHeroId = VALID_HERO_ID_SET.has(rawLeadId) ? rawLeadId : pickAt(0);

  const defaultSkillsFor = (heroId: string): string[] => {
    const h = ALL_HERO_ENTRIES.find(x => x.id === heroId);
    const el = h?.element || zone.primaryElements[0] || 'fire';
    if (floor < 15) return [`${el}_s`, 'martial_s'];
    if (floor < 40) return [`${el}_s`, `${el}_m1`, 'martial_s'];
    return [`${el}_s`, `${el}_m1`, `${el}_l`, 'defense_s'];
  };

  if (zone.battleMode === '1v1') {
    const enemies: StageEnemyConfig[] = [
      {
        heroId: leadHeroId,
        level: recLevel,
        stars,
        row: 'front',
        col: 1,
        customSkills: defaultSkillsFor(leadHeroId),
      },
    ];
    if (floor >= 4) {
      const backupId = pickAt(1) === leadHeroId ? pickAt(2) : pickAt(1);
      enemies.push({
        heroId: backupId,
        level: Math.max(2, recLevel - 1),
        stars: Math.max(1, stars - 1),
        row: 'back',
        col: 1,
        customSkills: defaultSkillsFor(backupId),
      });
    }
    return enemies;
  }

  if (zone.battleMode === '2v2') {
    const secondId = pickAt(1) === leadHeroId ? pickAt(2) : pickAt(1);
    return [
      {
        heroId: leadHeroId,
        level: recLevel,
        stars,
        row: 'front',
        col: 1,
        customSkills: defaultSkillsFor(leadHeroId),
      },
      {
        heroId: secondId,
        level: Math.max(3, recLevel - 1),
        stars,
        row: 'back',
        col: 2,
        customSkills: defaultSkillsFor(secondId),
      },
    ];
  }

  // 3v3 Full Squad (Floors 51-100)
  const secondId = pickAt(1) === leadHeroId ? pickAt(2) : pickAt(1);
  let thirdId = pickAt(2);
  if (thirdId === leadHeroId || thirdId === secondId) thirdId = pickAt(3);
  return [
    {
      heroId: leadHeroId,
      level: recLevel,
      stars,
      row: 'front',
      col: 1,
      customSkills: defaultSkillsFor(leadHeroId),
    },
    {
      heroId: secondId,
      level: recLevel,
      stars,
      row: 'mid',
      col: 0,
      customSkills: defaultSkillsFor(secondId),
    },
    {
      heroId: thirdId,
      level: Math.max(5, recLevel - 1),
      stars: Math.max(2, stars - 1),
      row: 'back',
      col: 2,
      customSkills: defaultSkillsFor(thirdId),
    },
  ];
}

function buildFirstClearRewards(floor: number): TowerRewardBundle {
  const mod = floor % 10;
  const isZoneBoss = mod === 0;
  const isMiniBoss = mod === 5;
  const baseGold = Math.round(350 + floor * 65);
  const baseFood = Math.round(180 + floor * 33);

  if (isZoneBoss) {
    const omniRarity: Rarity = floor >= 80 ? 'SS' : floor >= 50 ? 'S' : floor >= 20 ? 'A' : 'B';
    const omniCount = floor >= 80 ? 2 : floor >= 50 ? 3 : 4;
    return {
      gold: baseGold * 2,
      food: baseFood * 2,
      crystals: floor >= 80 ? 100 : floor >= 50 ? 75 : 50,
      enhanceStones: Math.round(4 + floor * 0.15),
      arcaneDust: Math.round(8 + floor * 0.25),
      goldEggs: floor === 50 || floor === 80 || floor === 100 ? 1 : undefined,
      omniShards: { [omniRarity]: omniCount },
    };
  }

  if (isMiniBoss) {
    return {
      gold: Math.round(baseGold * 1.4),
      food: Math.round(baseFood * 1.4),
      crystals: 20,
      enhanceStones: Math.round(3 + floor * 0.1),
      arcaneDust: Math.round(5 + floor * 0.15),
    };
  }

  return {
    gold: baseGold,
    food: baseFood,
    enhanceStones: floor % 2 === 0 ? Math.max(2, Math.round(1 + floor * 0.06)) : undefined,
    arcaneDust: floor % 2 === 1 ? Math.max(3, Math.round(2 + floor * 0.1)) : undefined,
  };
}

function buildWeeklyClearRewards(floor: number): TowerRewardBundle {
  return {
    gold: Math.round(160 + floor * 28),
    food: Math.round(110 + floor * 18),
    enhanceStones: floor % 5 === 0 ? Math.max(2, Math.round(floor * 0.06)) : undefined,
    arcaneDust: floor % 5 === 0 ? Math.max(4, Math.round(floor * 0.1)) : undefined,
  };
}

export class TowerManager {
  private floorCache = new Map<number, TowerFloorDefinition>();

  public isUnlocked(): boolean {
    return saveManager.isStageCleared(TOWER_UNLOCK_STAGE_ID);
  }

  public getZoneForFloor(floor: number): TowerZoneDefinition {
    const clamped = Math.max(1, Math.min(TOWER_MAX_FLOOR, floor));
    return (
      TOWER_ZONES.find(z => clamped >= z.startFloor && clamped <= z.endFloor) ||
      TOWER_ZONES[TOWER_ZONES.length - 1]
    );
  }

  public getFloor(floor: number): TowerFloorDefinition {
    const clamped = Math.max(1, Math.min(TOWER_MAX_FLOOR, Math.round(floor)));
    const cached = this.floorCache.get(clamped);
    if (cached) return cached;

    const zone = this.getZoneForFloor(clamped);
    const mod = clamped % 10;
    const isMiniBoss = mod === 5;
    const isZoneBoss = mod === 0;
    const recLevel = Math.min(55, Math.max(6, Math.round(6 + clamped * 0.50)));
    const leylineRule = buildLeylineRuleForFloor(clamped, zone);
    const enemies = buildFloorEnemies(clamped, zone);

    const floorTitle = isZoneBoss
      ? `ชั้นที่ ${clamped}: บัลลังก์${zone.bossSpeakerName}`
      : isMiniBoss
      ? `ชั้นที่ ${clamped}: ปราการเงาประจำเขต ${zone.zone}`
      : `ชั้นที่ ${clamped}: ${zone.name.replace(/^เขต \d+:\s*/, '')}`;

    const echoDialogue = isZoneBoss
      ? {
          speaker: zone.bossSpeakerName,
          speakerIcon: zone.bossIcon,
          intro: zone.bossIntroEchoLine,
          victory: zone.bossVictoryEchoLine,
        }
      : isMiniBoss
      ? {
          speaker: 'จิตวิญญาณแห่งหนังสือสัตว์โลก',
          speakerIcon: '🦉',
          intro: zone.miniBossEchoLine,
          victory: `“ผ่านด่านกึ่งกลางของ${zone.name}แล้ว! อีกเพียง 5 ชั้นจะถึงบอสผู้พิทักษ์ประจำเขต!”`,
        }
      : undefined;

    const def: TowerFloorDefinition = {
      floor: clamped,
      zone,
      name: floorTitle,
      subtitle: `${zone.subtitle} • โหมด ${zone.battleMode.toUpperCase()}`,
      battleMode: zone.battleMode,
      isMiniBoss,
      isZoneBoss,
      recommendedLevel: recLevel,
      leylineRule,
      echoDialogue,
      enemies,
      firstClearRewards: buildFirstClearRewards(clamped),
      weeklyClearRewards: buildWeeklyClearRewards(clamped),
    };

    this.floorCache.set(clamped, def);
    return def;
  }

  /** พรแห่งหนังสือสัตว์โลกประจำสัปดาห์ (หมุนเวียนตามรหัสสัปดาห์) */
  public getWeeklyBlessing(now: Date = new Date()): TowerWeeklyBlessing {
    const weekKey = getWeeklyResetKey(now);
    let hash = 0;
    for (let i = 0; i < weekKey.length; i++) {
      hash = (hash * 31 + weekKey.charCodeAt(i)) >>> 0;
    }
    return TOWER_WEEKLY_BLESSINGS[hash % TOWER_WEEKLY_BLESSINGS.length];
  }

  /** ดึงระดับยศและรางวัลสรุปผลประจำสัปดาห์ตามชั้นที่ทำได้ */
  public getWeeklyTierForFloor(floorCleared: number): TowerWeeklyTierDefinition | null {
    if (floorCleared <= 0) return null;
    const clamped = Math.min(TOWER_MAX_FLOOR, floorCleared);
    return (
      TOWER_WEEKLY_TIERS.find(t => clamped >= t.minFloor && clamped <= t.maxFloor) ||
      TOWER_WEEKLY_TIERS[TOWER_WEEKLY_TIERS.length - 1]
    );
  }

  /** ตรวจสอบและรีเซ็ตรอบสัปดาห์ (ทุกวันจันทร์ 04:00 น. ถอยลง 5 ชั้น + สร้างรายงานสรุปผล) */
  public ensureWeeklyReset(now: Date = new Date()): TowerProgressData {
    const save = saveManager.getData();
    const weekKey = getWeeklyResetKey(now);
    const dayKey = getDailyResetKey(now);
    let dirty = false;

    if (!save.towerProgress) {
      save.towerProgress = {
        weeklyKey: weekKey,
        dailyKey: dayKey,
        dailyClearsUsed: 0,
        currentFloor: 1,
        highestFloorEver: 0,
        highestFloorThisWeek: 0,
        firstClearedFloors: [],
        weeklyClearedFloors: [],
        weeklySettlementClaimed: false,
        pendingSettlement: null,
      };
      dirty = true;
    }

    const t = save.towerProgress;
    if (t.dailyKey !== dayKey) {
      t.dailyKey = dayKey;
      t.dailyClearsUsed = 0;
      dirty = true;
    }
    if (t.weeklyKey !== weekKey) {
      const prevReached = Math.max(t.highestFloorThisWeek || 0, (t.currentFloor || 1) - 1);
      const prevWeekKey = t.weeklyKey;

      // ถอยลงมา 5 ชั้นจากชั้นที่ทำได้ (ขั้นต่ำชั้น 1)
      const nextStartFloor = prevReached > 0
        ? Math.max(1, prevReached - TOWER_WEEKLY_ROLLBACK_FLOORS + 1)
        : 1;
      const autoClearedFloor = Math.max(0, nextStartFloor - 1);

      // หากสัปดาห์ก่อนมีชั้นที่ผ่านและยังไม่ได้กดรับรางวัลสรุปผล ให้สร้างรายงานสรุปผลรอรับทันที
      if (prevReached > 0 && !t.weeklySettlementClaimed) {
        const tier = this.getWeeklyTierForFloor(prevReached)!;
        t.pendingSettlement = {
          weekKey: prevWeekKey,
          settledFloor: prevReached,
          rolledBackFrom: prevReached,
          rolledBackTo: nextStartFloor,
          tierId: tier.id,
          tierTitle: tier.title,
          tierIcon: tier.icon,
          claimed: false,
        };
      }

      t.weeklyKey = weekKey;
      t.currentFloor = nextStartFloor;
      t.highestFloorThisWeek = autoClearedFloor;
      t.weeklyClearedFloors = [];
      for (let f = 1; f <= autoClearedFloor; f++) {
        t.weeklyClearedFloors.push(f);
      }
      t.weeklySettlementClaimed = false;
      dirty = true;
    }

    if (dirty) {
      saveManager.save();
    }
    return t;
  }

  public getProgress(now: Date = new Date()): TowerProgressData {
    return this.ensureWeeklyReset(now);
  }

  /** สถานะโควต้าพิชิตหอคอยประจำวัน (ฟรี 5 รอบ/วัน + กุญแจหอคอย • หักเฉพาะเมื่อชนะ) */
  public getDailyQuotaStatus(now: Date = new Date()): {
    freeLimit: number;
    freeUsed: number;
    freeRemaining: number;
    towerKeys: number;
    canChallenge: boolean;
    willUseKey: boolean;
  } {
    const t = this.ensureWeeklyReset(now);
    const freeUsed = Math.max(0, t.dailyClearsUsed || 0);
    const freeRemaining = Math.max(0, TOWER_DAILY_FREE_CLEARS - freeUsed);
    const towerKeys = Math.max(0, saveManager.getData().inventory.towerKeys || 0);
    const canChallenge = freeRemaining > 0 || towerKeys > 0;
    const willUseKey = freeRemaining <= 0 && towerKeys > 0;
    return {
      freeLimit: TOWER_DAILY_FREE_CLEARS,
      freeUsed,
      freeRemaining,
      towerKeys,
      canChallenge,
      willUseKey,
    };
  }

  public getCountdownText(now: Date = new Date()): string {
    return formatQuestCountdown(getMsUntilNextWeeklyReset(now), 'weekly');
  }

  /** ตรวจสอบว่ามีรางวัลสรุปผลประจำสัปดาห์ที่พร้อมกดรับหรือไม่ */
  public canClaimWeeklySettlement(now: Date = new Date()): {
    canClaim: boolean;
    isPendingFromLastWeek: boolean;
    settledFloor: number;
    tier: TowerWeeklyTierDefinition | null;
    reason?: string;
  } {
    if (!this.isUnlocked()) {
      return {
        canClaim: false,
        isPendingFromLastWeek: false,
        settledFloor: 0,
        tier: null,
        reason: 'ผ่านด่าน 2-5 ก่อนเพื่อปลดล็อกหอคอยท้าทาย',
      };
    }
    const t = this.ensureWeeklyReset(now);
    if (t.pendingSettlement && !t.pendingSettlement.claimed) {
      const tier = this.getWeeklyTierForFloor(t.pendingSettlement.settledFloor);
      return {
        canClaim: Boolean(tier),
        isPendingFromLastWeek: true,
        settledFloor: t.pendingSettlement.settledFloor,
        tier,
      };
    }

    const curWeekFloor = t.highestFloorThisWeek || 0;
    const tier = this.getWeeklyTierForFloor(curWeekFloor);
    if (curWeekFloor <= 0 || !tier) {
      return {
        canClaim: false,
        isPendingFromLastWeek: false,
        settledFloor: 0,
        tier: null,
        reason: 'พิชิตหอคอยอย่างน้อย 1 ชั้นเพื่อรับรางวัลสรุปผลประจำสัปดาห์',
      };
    }
    if (t.weeklySettlementClaimed) {
      return {
        canClaim: false,
        isPendingFromLastWeek: false,
        settledFloor: curWeekFloor,
        tier,
        reason: 'รับรางวัลสรุปผลประจำสัปดาห์นี้ไปแล้ว (รีเซ็ตวันจันทร์ 04:00 น.)',
      };
    }
    return {
      canClaim: true,
      isPendingFromLastWeek: false,
      settledFloor: curWeekFloor,
      tier,
    };
  }

  private grantBundleToSave(bundle: TowerRewardBundle, options?: { skipFoodAsGold?: boolean }): void {
    if (bundle.gold > 0) saveManager.addGold(bundle.gold);
    if (bundle.food > 0 && !options?.skipFoodAsGold) {
      saveManager.addGold(Math.round(bundle.food * 0.5));
    }
    if (bundle.crystals && bundle.crystals > 0) saveManager.addCrystals(bundle.crystals);
    if (bundle.warmth && bundle.warmth > 0) saveManager.addWarmth(bundle.warmth);
    if (bundle.enhanceStones && bundle.enhanceStones > 0) {
      saveManager.addEnhanceStones(bundle.enhanceStones);
    }
    if (bundle.arcaneDust && bundle.arcaneDust > 0) {
      saveManager.addArcaneDust(bundle.arcaneDust);
    }
    if (bundle.normalEggs && bundle.normalEggs > 0) {
      saveManager.addEggs('normal', bundle.normalEggs);
    }
    if (bundle.goldEggs && bundle.goldEggs > 0) {
      saveManager.addEggs('gold', bundle.goldEggs);
    }
    if (bundle.omniShards) {
      for (const [r, cnt] of Object.entries(bundle.omniShards)) {
        if (cnt && cnt > 0) saveManager.addOmniShards(r as Rarity, cnt);
      }
    }
    if (bundle.blueprints) {
      for (const [bpId, cnt] of Object.entries(bundle.blueprints)) {
        if (cnt && cnt > 0) saveManager.addBlueprint(bpId, cnt);
      }
    }
  }

  /** กดรับรางวัลสรุปผลประจำสัปดาห์ตามระดับชั้นที่ทำได้ */
  public claimWeeklySettlement(now: Date = new Date()): {
    success: boolean;
    message: string;
    settledFloor: number;
    tier: TowerWeeklyTierDefinition | null;
    rewardsGranted: TowerRewardBundle | null;
  } {
    const check = this.canClaimWeeklySettlement(now);
    if (!check.canClaim || !check.tier) {
      return {
        success: false,
        message: check.reason || 'ไม่สามารถรับรางวัลสรุปผลได้ในขณะนี้',
        settledFloor: check.settledFloor,
        tier: check.tier,
        rewardsGranted: null,
      };
    }

    const t = this.ensureWeeklyReset(now);
    this.grantBundleToSave(check.tier.rewards);

    if (check.isPendingFromLastWeek && t.pendingSettlement) {
      t.pendingSettlement.claimed = true;
      t.pendingSettlement = null;
    } else {
      t.weeklySettlementClaimed = true;
    }
    saveManager.save();

    return {
      success: true,
      message: `รับรางวัลสรุปผลหอคอย [${check.tier.title}] เรียบร้อย!`,
      settledFloor: check.settledFloor,
      tier: check.tier,
      rewardsGranted: check.tier.rewards,
    };
  }

  /** แปลงข้อมูลชั้นหอคอยเป็น StageDefinition เพื่อเปิดหน้าเตรียมรบ (Stage Briefing Modal) */
  public toStageBriefingDefinition(floorNumber: number): StageDefinition {
    const f = this.getFloor(floorNumber);
    const t = this.getProgress();
    const isFirstEver = !t.firstClearedFloors.includes(f.floor);
    const activeReward = isFirstEver ? f.firstClearRewards : f.weeklyClearRewards;
    const weeklyBlessing = this.getWeeklyBlessing();

    const heroList = (heroesData as {
      heroes: Array<{ id: string; name: string; element: string; role: string }>;
    }).heroes || [];
    const heroMap = new Map(heroList.map(h => [h.id, h]));

    const elementList = (elementsData as {
      elements: Array<{ id: string; name: string; icon: string; strongAgainst?: string[]; weakAgainst?: string[] }>;
    }).elements || [];
    const elementMap = new Map(elementList.map(e => [e.id, e]));

    const roleLabels: Record<string, string> = {
      Tank: 'แทงก์',
      Striker: 'ดาเมจ',
      Assassin: 'แอสซาซิน',
      Supporter: 'ซัพพอร์ต',
      Controller: 'คอนโทรล',
      Bruiser: 'กึ่งแทงก์',
    };
    const rowLabels: Record<string, string> = {
      front: 'แถวหน้า',
      mid: 'แถวกลาง',
      back: 'แถวหลัง',
    };

    const floorTierLabel = f.isZoneBoss
      ? '👑 บอสประจำเขต'
      : f.isMiniBoss
        ? '⚔️ มินิบอส'
        : '🗼 ชั้นทั่วไป';

    // สรุปข้อมูลศัตรู + นับธาตุแก้ทางและสายของศัตรู
    const enemySummaries: string[] = [];
    const counterScore = new Map<string, number>();
    const enemyRoles = new Set<string>();
    const isGridMode = f.battleMode === '2v2' || f.battleMode === '3v3';

    for (const enemy of f.enemies) {
      const h = heroMap.get(enemy.heroId);
      const elemId = h?.element || '';
      const elemMeta = elementMap.get(elemId);
      const role = h?.role || '';
      if (role) enemyRoles.add(role);

      if (elemMeta?.weakAgainst) {
        for (const counterElemId of elemMeta.weakAgainst) {
          counterScore.set(counterElemId, (counterScore.get(counterElemId) || 0) + 1);
        }
      }

      const elemText = elemMeta ? `${elemMeta.icon}${elemMeta.name}` : elemId;
      const roleText = roleLabels[role] || role;
      const rowText = isGridMode && enemy.row ? ` • ${rowLabels[enemy.row] || enemy.row}` : '';
      enemySummaries.push(
        `${h?.name || enemy.heroId} (${elemText}${roleText ? ` • ${roleText}` : ''} • Lv.${enemy.level}${rowText})`
      );
    }

    const recommendedCounters = Array.from(counterScore.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([elId]) => {
        const em = elementMap.get(elId);
        return em ? `${em.icon} ${em.name}` : elId;
      });

    // สร้างทริกการเอาชนะตามสายศัตรูและรูปแบบชั้น
    const tacticalTips: string[] = [];
    if (enemyRoles.has('Tank') || enemyRoles.has('Bruiser')) {
      tacticalTips.push('ศัตรูมีสายแทงก์/อึด — ใช้สกิลเจาะเกราะ (Armor Break) หรือสถานะเผาไหม้/พิษเพื่อลดเลือดเร็วขึ้น');
    }
    if (enemyRoles.has('Supporter')) {
      tacticalTips.push('ศัตรูมีสายซัพพอร์ต — รีบเก็บตัวฮีลก่อนด้วยแอสซาซิน/ดาเมจเดี่ยว หรือติดลดฮีลเพื่อไม่ให้ยืดเยื้อ');
    }
    if (enemyRoles.has('Controller')) {
      tacticalTips.push('ศัตรูมีสายคอนโทรล — เน้นตัว SPD สูงชิงเปิดก่อน หรือพกตัวล้างสถานะ/ต้านทานดีบัฟ');
    }
    if (enemyRoles.has('Assassin') || enemyRoles.has('Striker')) {
      tacticalTips.push('ศัตรูมีตัวดาเมจสูง — วางแทงก์รับดาเมจแถวหน้า และคุมจังหวะไม้ตายปิดเกมให้ไว');
    }
    if (f.isZoneBoss || f.isMiniBoss) {
      tacticalTips.push(
        `ด่าน${f.isZoneBoss ? 'บอสประจำเขต' : 'มินิบอส'}มีพลังชีวิตและดาเมจสูงกว่าชั้นปกติ — แนะนำเลเวลทีมใกล้เคียง Lv.${f.recommendedLevel} และจัดสกิลธาตุชนะทางให้ครบ`
      );
    }
    if (isGridMode) {
      tacticalTips.push('โหมดทีม 2v2/3v3 — วางแทงก์แถวหน้า ตัวกลางรับ-รุก และดาเมจ/ซัพพอร์ตแถวหลังเพื่อรับโบนัสแถวเต็มที่');
    }

    const guideLines: string[] = [
      `📍 เขตที่ ${f.zone.zone}: ${f.zone.name} (${floorTierLabel} • โหมด ${f.battleMode.toUpperCase()}) — ${f.leylineRule.icon} ${f.leylineRule.title}: ${f.leylineRule.description}`,
      `👾 ศัตรูที่ต้องเจอ (${f.enemies.length} ตัว): ${enemySummaries.join(' | ')}`,
    ];

    if (recommendedCounters.length > 0) {
      guideLines.push(`☯️ ธาตุแนะนำแก้ทาง (ดาเมจ ×1.3): ${recommendedCounters.join(', ')}`);
    }
    for (const tip of tacticalTips.slice(0, 3)) {
      guideLines.push(`💡 ทริก: ${tip}`);
    }
    guideLines.push(`✨ พรประจำสัปดาห์: ${weeklyBlessing.icon} ${weeklyBlessing.title} — ${weeklyBlessing.description}`);

    return {
      id: `tower_floor_${f.floor}`,
      chapter: f.zone.chapterLink,
      stageNumber: f.floor,
      name: f.name,
      nameEn: `Spire Floor ${f.floor}`,
      description: `${f.zone.subtitle} • ${f.leylineRule.icon} ${f.leylineRule.title}: ${f.leylineRule.description}`,
      battleMode: f.battleMode,
      recommendedLevel: f.recommendedLevel,
      isBossStage: f.isZoneBoss || f.isMiniBoss,
      tutorialTopic: `${f.leylineRule.icon} ${f.leylineRule.title}`,
      tutorialGuide: guideLines,
      storyDialogue: {
        intro: f.echoDialogue?.intro || f.leylineRule.description,
        victory: f.echoDialogue?.victory || `พิชิตหอคอยชั้นที่ ${f.floor} สำเร็จ!`,
      },
      enemies: f.enemies,
      rewards: {
        firstClear: {
          gold: activeReward.gold,
          food: activeReward.food,
          crystals: activeReward.crystals || 0,
          warmth: activeReward.warmth || 0,
          enhanceStones: activeReward.enhanceStones,
          arcaneDust: activeReward.arcaneDust,
        },
        repeatClear: {
          gold: f.weeklyClearRewards.gold,
          food: f.weeklyClearRewards.food,
        },
      },
      nextStageId: f.floor < TOWER_MAX_FLOOR ? `tower_floor_${f.floor + 1}` : null,
    };
  }

  /** สร้าง Session การต่อสู้หอคอย รองรับ 1v1, 2v2, และ 3v3 พร้อมบัฟ Leyline + Weekly Blessing */
  public createTowerBattle(
    floorNumber: number,
    customOptions?: {
      playerHeroIds?: string[];
      playerPositions?: GridCoord[];
      customSkills?: string[][];
    },
    now: Date = new Date()
  ): {
    session: BattleSession | TeamBattleSession;
    floorDef: TowerFloorDefinition;
    is2v2: boolean;
    is3v3: boolean;
  } {
    const floorDef = this.getFloor(floorNumber);
    const save = saveManager.getData();
    const blessing = this.getWeeklyBlessing(now);
    const rule = floorDef.leylineRule;

    const teamBHeroIds = floorDef.enemies.map(e => e.heroId);
    const teamBLevels = floorDef.enemies.map(e => e.level);
    const teamBStars = floorDef.enemies.map(e => e.stars);
    const customSkillsB = floorDef.enemies.map(e => e.customSkills);

    for (const eId of teamBHeroIds) {
      codexManager.registerSeenHero(eId);
    }

    const applyTowerModifiersToPlayer = (f: FighterState) => {
      const heroEntry = ALL_HERO_ENTRIES.find(h => h.id === f.id);
      const rarity = (heroEntry?.rarity || 'B') as Rarity;

      // 1. Weekly Blessing
      if (!blessing.elements || blessing.elements.includes(f.element)) {
        if (blessing.atkBonusPct > 0) {
          f.baseStats.atk = Math.round(f.baseStats.atk * (1 + blessing.atkBonusPct / 100));
        }
        if (blessing.hpBonusPct > 0) {
          f.baseStats.maxHp = Math.round(f.baseStats.maxHp * (1 + blessing.hpBonusPct / 100));
          f.hp = f.baseStats.maxHp;
        }
        if (blessing.spdBonusPct > 0) {
          f.baseStats.spd = Math.round(f.baseStats.spd * (1 + blessing.spdBonusPct / 100));
        }
      }
      if (blessing.startingGaugeBonus && blessing.startingGaugeBonus > 0) {
        f.gauge = Math.min(100, f.gauge + blessing.startingGaugeBonus);
      }

      // 2. Floor Leyline Rule
      const matchesElem = !rule.boostedElements || rule.boostedElements.includes(f.element);
      const matchesRarity = !rule.boostedRarities || rule.boostedRarities.includes(rarity);
      if (matchesElem && matchesRarity) {
        if (rule.atkMult && rule.atkMult !== 1) {
          f.baseStats.atk = Math.round(f.baseStats.atk * rule.atkMult);
        }
        if (rule.defMult && rule.defMult !== 1) {
          f.baseStats.def = Math.round(f.baseStats.def * rule.defMult);
        }
        if (rule.spdMult && rule.spdMult !== 1) {
          f.baseStats.spd = Math.round(f.baseStats.spd * rule.spdMult);
        }
        if (rule.boostedRarities) {
          f.baseStats.maxHp = Math.round(f.baseStats.maxHp * 1.35);
          f.hp = f.baseStats.maxHp;
        }
      }
      if (rule.startingGauge && rule.startingGauge > 0) {
        f.gauge = Math.max(f.gauge, Math.min(100, rule.startingGauge));
      }
    };

    const applyTowerModifiersToEnemy = (f: FighterState) => {
      if (rule.enemyHpMult && rule.enemyHpMult !== 1) {
        f.baseStats.maxHp = Math.round(f.baseStats.maxHp * rule.enemyHpMult);
        f.hp = f.baseStats.maxHp;
      }
      if (rule.enemyDefMult && rule.enemyDefMult !== 1) {
        f.baseStats.def = Math.round(f.baseStats.def * rule.enemyDefMult);
      }
    };

    const is3v3 = floorDef.battleMode === '3v3';
    const isGridTeam = floorDef.battleMode === '2v2' || is3v3;
    const ownedIds = Object.keys(save.ownedHeroes);

    if (isGridTeam) {
      let teamAHeroIds: string[];
      let teamAPositions: GridCoord[];

      if (is3v3) {
        const s0 = save.activeTeam3v3?.slot0?.heroId || save.activeTeam2v2?.slot0?.heroId || ownedIds[0] || 'buffalo';
        const s1 = save.activeTeam3v3?.slot1?.heroId || save.activeTeam2v2?.slot1?.heroId || ownedIds.find(id => id !== s0) || ownedIds[1] || 'cat';
        const s2 = save.activeTeam3v3?.slot2?.heroId || ownedIds.find(id => id !== s0 && id !== s1) || ownedIds[2] || 'rooster';
        teamAHeroIds = customOptions?.playerHeroIds || [s0, s1, s2];
        teamAPositions = customOptions?.playerPositions || [
          { row: save.activeTeam3v3?.slot0?.row || 'front', col: save.activeTeam3v3?.slot0?.col ?? 1 },
          { row: save.activeTeam3v3?.slot1?.row || 'mid', col: save.activeTeam3v3?.slot1?.col ?? 1 },
          { row: save.activeTeam3v3?.slot2?.row || 'back', col: save.activeTeam3v3?.slot2?.col ?? 1 },
        ];
      } else {
        const s0 = save.activeTeam2v2.slot0.heroId || ownedIds[0] || 'rooster';
        const s1 = save.activeTeam2v2.slot1.heroId || ownedIds.find(id => id !== s0) || ownedIds[1] || 'cat';
        teamAHeroIds = customOptions?.playerHeroIds || [s0, s1];
        teamAPositions = customOptions?.playerPositions || [
          { row: save.activeTeam2v2.slot0.row, col: save.activeTeam2v2.slot0.col },
          { row: save.activeTeam2v2.slot1.row, col: save.activeTeam2v2.slot1.col },
        ];
      }

      const teamALevels = teamAHeroIds.map(id => save.ownedHeroes[id]?.level || 1);
      const teamAStars = teamAHeroIds.map(id => save.ownedHeroes[id]?.stars || 1);
      const customSkillsA = customOptions?.customSkills || teamAHeroIds.map(id => save.ownedHeroes[id]?.customSkills || []);
      const accessoryStatsA = teamAHeroIds.map(id => computeHeroEquippedAccessoryStats(id, save));
      const teamANatures = teamAHeroIds.map(id => saveManager.getHeroNature(id));
      const teamBNatures = floorDef.enemies.map(en =>
        resolveEnemyNatureId({
          heroId: en.heroId,
          mode: 'tower',
          isBoss: floorDef.isZoneBoss || floorDef.isMiniBoss,
          floorOrTier: floorDef.floor,
        })
      );
      const teamBPositions: GridCoord[] = floorDef.enemies.map(e => ({ row: e.row, col: e.col }));

      const towerEnemyAiIq = floorDef.floor >= 51 || floorDef.isZoneBoss || floorDef.isMiniBoss ? 3 : floorDef.floor >= 21 ? 2 : 1;
      const session = new TeamBattleSession(teamAHeroIds, teamBHeroIds, {
        teamAPositions,
        teamBPositions,
        customSkillsA,
        customSkillsB,
        teamALevels,
        teamAStars,
        teamBLevels,
        teamBStars,
        skillLevelsA: save.skillLevels,
        accessoryStatsA,
        teamANatures,
        teamANatureLevels: teamAHeroIds.map(id => saveManager.getHeroNatureLevel(id)),
        teamAAbilityLevels: teamAHeroIds.map(id => saveManager.getHeroAbilityLevel(id)),
        teamARebirths: teamAHeroIds.map(id => saveManager.getHeroRebirthCount(id)),
        playerProfileCombatBonuses: playerProfileManager.getCombinedBonuses(),
        teamBNatures,
        teamAHeldItems: saveManager.resolveTeamHeldItemsForBattle(teamAHeroIds),
        teamAWandState: wandManager.createBattleWandState(),
        aiIqA: 3,
        aiIqB: towerEnemyAiIq,
        battleStanceA: saveManager.getBattleStance(),
        enableSmartSwapA: saveManager.isAutoSmartSwap1v1Enabled(),
        enableSmartSwapB: towerEnemyAiIq >= 3,
        enableSkillEffects: true,
        enableAbilities: true,
        enableSameElementBonus: true,
      });

      session.squadA.fighters.forEach(applyTowerModifiersToPlayer);
      session.squadB.fighters.forEach(applyTowerModifiersToEnemy);

      return { session, floorDef, is2v2: true, is3v3 };
    } else {
      const rawTeamA = customOptions?.playerHeroIds || [
        save.activeTeam1v1.mainHeroId || ownedIds[0] || 'rooster',
        save.activeTeam1v1.backupHeroId || ownedIds[1] || ownedIds[0] || 'cat',
      ];
      const teamAHeroIds = rawTeamA.filter(Boolean);
      const teamALevels = teamAHeroIds.map(id => save.ownedHeroes[id]?.level || 1);
      const teamAStars = teamAHeroIds.map(id => save.ownedHeroes[id]?.stars || 1);
      const customSkillsA = customOptions?.customSkills || teamAHeroIds.map(id => save.ownedHeroes[id]?.customSkills || []);
      const accessoryStatsA = teamAHeroIds.map(id => computeHeroEquippedAccessoryStats(id, save));
      const teamANatures = teamAHeroIds.map(id => saveManager.getHeroNature(id));
      const teamBNatures = floorDef.enemies.map(en =>
        resolveEnemyNatureId({
          heroId: en.heroId,
          mode: 'tower',
          isBoss: floorDef.isZoneBoss || floorDef.isMiniBoss,
          floorOrTier: floorDef.floor,
        })
      );

      const towerEnemyAiIq = floorDef.floor >= 51 || floorDef.isZoneBoss || floorDef.isMiniBoss ? 3 : floorDef.floor >= 21 ? 2 : 1;
      const session = new BattleSession(teamAHeroIds, teamBHeroIds, {
        customSkillsA,
        customSkillsB,
        teamALevels,
        teamAStars,
        teamBLevels,
        teamBStars,
        skillLevelsA: save.skillLevels,
        accessoryStatsA,
        teamANatures,
        teamANatureLevels: teamAHeroIds.map(id => saveManager.getHeroNatureLevel(id)),
        teamAAbilityLevels: teamAHeroIds.map(id => saveManager.getHeroAbilityLevel(id)),
        teamARebirths: teamAHeroIds.map(id => saveManager.getHeroRebirthCount(id)),
        playerProfileCombatBonuses: playerProfileManager.getCombinedBonuses(),
        teamBNatures,
        teamAHeldItems: saveManager.resolveTeamHeldItemsForBattle(teamAHeroIds),
        teamAWandState: wandManager.createBattleWandState(),
        aiIqA: 3,
        aiIqB: towerEnemyAiIq,
        battleStanceA: saveManager.getBattleStance(),
        enableSmartSwapA: saveManager.isAutoSmartSwap1v1Enabled(),
        enableSmartSwapB: towerEnemyAiIq >= 3,
        enableSkillEffects: true,
        enableAbilities: true,
        enableSameElementBonus: true,
      });

      session.teamA.fighters.forEach(applyTowerModifiersToPlayer);
      session.teamB.fighters.forEach(applyTowerModifiersToEnemy);

      return { session, floorDef, is2v2: false, is3v3: false };
    }
  }

  /** ประมวลผลหลังจบการต่อสู้หอคอย แจกรางวัล และเลื่อนชั้นถัดไป */
  public resolveTowerBattle(
    floorNumber: number,
    session: BattleSession | TeamBattleSession,
    now: Date = new Date()
  ): TowerBattleResult {
    const floorDef = this.getFloor(floorNumber);
    if (session.consumedHeldItems && session.consumedHeldItems.length > 0) {
      saveManager.applyConsumedBattleItems(session.consumedHeldItems);
    }
    const t = this.ensureWeeklyReset(now);
    const isVictory = session.winner === 'A';

    const isTeamSession = 'squadA' in session;
    const rounds = isTeamSession ? (session as TeamBattleSession).round : (session as BattleSession).turn;
    const noKnockout = isVictory
      ? isTeamSession
        ? (session as TeamBattleSession).squadA.fighters.every(f => f.hp > 0)
        : (session as BattleSession).teamA.fighters.every(f => f.hp > 0)
      : false;
    const turnLimit = floorDef.battleMode === '3v3' ? 12 : floorDef.battleMode === '2v2' ? 10 : 15;
    const underTurns = isVictory && rounds <= turnLimit;

    let stars = 0;
    if (isVictory) stars += 1;
    if (underTurns) stars += 1;
    if (noKnockout) stars += 1;

    if (!isVictory) {
      return {
        floor: floorDef.floor,
        floorDef,
        isVictory: false,
        stars: 0,
        rounds,
        isFirstClearEver: false,
        isFirstClearThisWeek: false,
        unlockedNextFloor: null,
        rewardsGranted: { gold: 0, food: 0 },
      };
    }

    // หักโควต้ารายวัน (5 รอบฟรี) หรือ กุญแจหอคอย 1 ดอก เฉพาะเมื่อชนะเท่านั้น (แพ้ไม่เสียรอบ!)
    const freeUsed = Math.max(0, t.dailyClearsUsed || 0);
    let usedTowerKey = false;
    if (freeUsed < TOWER_DAILY_FREE_CLEARS) {
      t.dailyClearsUsed = freeUsed + 1;
    } else if (saveManager.consumeTowerKey()) {
      usedTowerKey = true;
    }

    const isFirstClearEver = !t.firstClearedFloors.includes(floorDef.floor);
    const isFirstClearThisWeek = !t.weeklyClearedFloors.includes(floorDef.floor);
    const rewardsGranted: TowerRewardBundle = isFirstClearEver
      ? floorDef.firstClearRewards
      : isFirstClearThisWeek
      ? floorDef.weeklyClearRewards
      : { gold: Math.round(floorDef.weeklyClearRewards.gold * 0.25), food: Math.round(floorDef.weeklyClearRewards.food * 0.25) };

    this.grantBundleToSave(rewardsGranted, { skipFoodAsGold: true });

    // มอบ Pet EXP แทนเสบียงเนื้อให้สัตว์เลี้ยงที่ลงสู้ในหอคอย
    if (rewardsGranted.food > 0) {
      const towerFighters = isTeamSession
        ? (session as TeamBattleSession).squadA.fighters
        : (session as BattleSession).teamA.fighters;
      const heroIds = towerFighters.map(f => f.id);
      const koIds = towerFighters.filter(f => f.hp <= 0).map(f => f.id);
      saveManager.grantPartyExp(heroIds, rewardsGranted.food, { koHeroIds: koIds, applyTeamSynergy: true });
    }

    if (isFirstClearEver) {
      t.firstClearedFloors.push(floorDef.floor);
    }
    if (isFirstClearThisWeek) {
      t.weeklyClearedFloors.push(floorDef.floor);
    }
    if (floorDef.floor > t.highestFloorEver) {
      t.highestFloorEver = floorDef.floor;
    }
    if (floorDef.floor > t.highestFloorThisWeek) {
      t.highestFloorThisWeek = floorDef.floor;
    }
    if (floorDef.floor >= t.currentFloor && t.currentFloor <= TOWER_MAX_FLOOR) {
      t.currentFloor = Math.min(TOWER_MAX_FLOOR + 1, floorDef.floor + 1);
    }

    saveManager.save();
    // นับชัยชนะเข้าภารกิจรายสัปดาห์ (ชนะการต่อสู้ทุกโหมดรวม)
    questManager.ensureReset(now);
    const q = saveManager.getData().questProgress;
    if (q) {
      q.weeklyProgress.weekly_total_wins = Math.min(25, (q.weeklyProgress.weekly_total_wins || 0) + 1);
      saveManager.save();
    }

    return {
      floor: floorDef.floor,
      floorDef,
      isVictory: true,
      stars,
      rounds,
      isFirstClearEver,
      isFirstClearThisWeek,
      unlockedNextFloor: floorDef.floor < TOWER_MAX_FLOOR ? floorDef.floor + 1 : null,
      rewardsGranted,
      usedTowerKey,
    };
  }
}

export const towerManager = new TowerManager();
