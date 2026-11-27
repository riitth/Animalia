/**
 * Dungeon Data Definitions — หอจดหมายเหตุแห่งรอยแยก (Rifts of the Lost Pages)
 *
 * โครงสร้าง 5 ดันเจี้ยนหลัก × 5 ชั้นความยาก (Tier I–V):
 * 1. elemental_sanctum : วิหารศิลาธาตุบรรพกาล (หินธาตุ 11 ธาตุ + ไร้ธาตุ, หมุนเวียนรายวัน จ.–อา.)
 * 2. enhance_forge     : เหมืองศิลาตีบวก & มนตรา (หินตีบวก + ผงมนตรา)
 * 3. blueprint_vault   : หอแบบร่างโบราณ (ใบคราฟ B/A/S/SS + เศษศิลาเครื่องประดับ)
 * 4. scroll_hall       : หอคัมภีร์วิชายุทธ์ (คัมภีร์สกิล เลือกสายธาตุ/สายไร้ธาตุได้)
 * 5. spirit_shrine     : แท่นศิลาบอสวิญญาณ (บอสประจำวัน จ.–อา. ดรอปเศษสัตว์สุ่ม + เศษวิญญาณบริสุทธิ์แบบเลือกตัวได้)
 */

import type { StageEnemyConfig } from '../engine/campaign_manager';
import type { Rarity } from '../engine/save_manager';

export type DungeonId =
  | 'elemental_sanctum'
  | 'enhance_forge'
  | 'blueprint_vault'
  | 'scroll_hall'
  | 'spirit_shrine'
  | 'egg_nest'
  | 'food_hunting_ground'
  | 'gold_treasury';

export type EggHuntMode = 'thief_heist' | 'protect_egg' | 'nest_expedition';

export interface EggHuntDaySchedule {
  dayOfWeek: number; // 2 = Tue, 4 = Thu, 0 = Sun
  dayNameTh: string;
  mode: EggHuntMode;
  modeIcon: string;
  modeName: string;
  modeTagline: string;
  recommendedRoles: string;
  implemented: boolean;
}

export const EGG_THIEF_MAX_TURNS = 6;
export const PROTECT_EGG_MAX_TURNS = 6;
export const NEST_EXPEDITION_MAX_WAVES = 3;

/** ตารางเปิดดันเจี้ยนล่าไข่ 3 วัน/สัปดาห์ — 3 โหมดไม่ซ้ำกัน (อังคาร / พฤหัสบดี / อาทิตย์) */
export const EGG_HUNT_WEEKLY_SCHEDULE: Record<number, EggHuntDaySchedule> = {
  2: {
    dayOfWeek: 2,
    dayNameTh: 'อังคาร',
    mode: 'thief_heist',
    modeIcon: '🏃',
    modeName: 'ไล่ล่าจอมโจรขโมยไข่ (6 เทิร์น)',
    modeTagline: 'เร่งทำดาเมจก่อนจอมโจรหนีในเทิร์นที่ 6! ยิ่งลด HP ได้มาก (35% / 70% / 100%) ไข่ยิ่งหล่นเกรดสูง',
    recommendedRoles: 'Striker + Assassin (Burst / Speed)',
    implemented: true,
  },
  4: {
    dayOfWeek: 4,
    dayNameTh: 'พฤหัสบดี',
    mode: 'protect_egg',
    modeIcon: '🛡️',
    modeName: 'พิทักษ์รังไข่ศักดิ์สิทธิ์ (6 เทิร์น)',
    modeTagline: 'ปกป้องความสมบูรณ์รังไข่จากฝูง Void ให้ครบ 6 เทิร์นหรือโค่นศัตรู! เหลือ ≥80% รับรางวัลขั้นสูงสุด',
    recommendedRoles: 'Tank + Supporter + Controller',
    implemented: true,
  },
  0: {
    dayOfWeek: 0,
    dayNameTh: 'อาทิตย์',
    mode: 'nest_expedition',
    modeIcon: '🎲',
    modeName: 'บุกรังลับ 3 ห้อง (เสี่ยงลุยหรือเก็บกลับ)',
    modeTagline: 'สู้ต่อเนื่อง 3 ห้อง (HP/SP ข้ามห้อง) เลือกเก็บไข่กลับบ้านปลอดภัย หรือเสี่ยงลุยห้องลึกเพื่ออัปเกรดไข่!',
    recommendedRoles: 'Balanced Sustain (อึด + ฮีล)',
    implemented: true,
  },
};

export interface EggBracketReward {
  normalEggs?: number;
  goldEggs?: number;
  mythicEggChance?: number; // 0.0 - 1.0
  warmth: number;
}

export interface EggNestRewardTiers {
  tier1: EggBracketReward; // ขั้น 1 (35%–69%)
  tier2: EggBracketReward; // ขั้น 2 (70%–99%)
  tier3: EggBracketReward; // ขั้น 3 (100% แจ็คพอต)
}

export type DungeonTier = 1 | 2 | 3 | 4 | 5 | 6;

export type DungeonChallengeModifierId = 'iron_bastion' | 'overcharged_foe' | 'blitz_trial';

export interface DungeonChallengeModifier {
  id: DungeonChallengeModifierId;
  icon: string;
  name: string;
  description: string;
  dropBonusPct: number;
}

export const DUNGEON_CHALLENGE_MODIFIERS: readonly DungeonChallengeModifier[] = [
  {
    id: 'iron_bastion',
    icon: '🛡️',
    name: 'เกราะศิลาคำสาป',
    description: 'ศัตรู Max HP +25% และ DEF +15%',
    dropBonusPct: 15,
  },
  {
    id: 'overcharged_foe',
    icon: '⚡',
    name: 'เกจเดือดพล่าน',
    description: 'ศัตรูเริ่มศึกด้วยเกจไม้ตาย 50% และ ATK +10%',
    dropBonusPct: 20,
  },
  {
    id: 'blitz_trial',
    icon: '⏱️',
    name: 'ศึกสายฟ้าแลบ',
    description: 'ศัตรู SPD +15% (ต้องชนะภายใน 8 เทิร์นเพื่อรับโบนัส)',
    dropBonusPct: 20,
  },
] as const;

export const BONUS_RIFT_TRIGGER_CHANCE = 0.15;
export const BONUS_RIFT_CHALLENGE_TRIGGER_CHANCE = 0.25;

export interface DungeonRewardRange {
  min: number;
  max: number;
}

export interface DungeonFloorRewards {
  gold: DungeonRewardRange;
  food?: DungeonRewardRange;
  elementStonesCount?: DungeonRewardRange;
  enhanceStones?: DungeonRewardRange;
  arcaneDust?: DungeonRewardRange;
  blueprintPool?: {
    ids: string[];
    chance: number; // 0.0 - 1.0
    count: number;
  };
  accessoryShardPool?: {
    shardId: 'shard_accessory_b' | 'shard_accessory_a' | 'shard_accessory_s';
    range: DungeonRewardRange;
  }[];
  skillBookTierPool?: {
    tiers: Array<'M' | 'L'>;
    count: DungeonRewardRange;
  };
  randomHeroShards?: {
    rarityWeights: Partial<Record<Rarity, number>>;
    count: DungeonRewardRange;
  };
  omniShards?: {
    rarity: Rarity;
    range: DungeonRewardRange;
    chance?: number; // default 1.0
  }[];
  eggNestTiers?: EggNestRewardTiers;
}

export interface DungeonFloorDefinition {
  id: string;
  dungeonId: DungeonId;
  tier: DungeonTier;
  tierLabel: string;
  name: string;
  battleMode: '1v1' | '2v2';
  recommendedLevel: number;
  requiredStageId: string;
  requiredStageLabel: string;
  ruleTag?: string;
  enemies: StageEnemyConfig[];
  rewards: DungeonFloorRewards;
}

export interface DungeonDefinition {
  id: DungeonId;
  name: string;
  nameEn: string;
  icon: string;
  accentColor: string;
  dailyLimit: number;
  guardianName: string;
  guardianIcon: string;
  guardianQuote: string;
  shortDesc: string;
  dropSummary: string;
  loreFragmentId: string;
  floors: DungeonFloorDefinition[];
}

export interface ElementalDaySchedule {
  dayOfWeek: number; // 0 = Sun, 1 = Mon, ... 6 = Sat
  dayNameTh: string;
  label: string;
  elements: string[]; // 'all' handled by isAllOpen
  isAllOpen?: boolean;
}

export interface SpiritBossDaySchedule {
  dayOfWeek: number; // 0 = Sun, 1 = Mon, ... 6 = Sat
  dayNameTh: string;
  bossName: string;
  bossHeroId: string;
  themeElements: string[];
  flavorText: string;
  bonusDropMult?: number;
}

export interface DungeonLoreFragment {
  id: string;
  dungeonId: DungeonId;
  chapterNumber: number;
  title: string;
  subtitle: string;
  content: string;
}

export const DEFAULT_DUNGEON_DAILY_LIMIT = 2;

export const ALL_DUNGEON_ELEMENTS: readonly string[] = [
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
  'neutral',
] as const;

export const SCROLL_HALL_BRANCHES: ReadonlyArray<{
  id: string;
  label: string;
  icon: string;
  kind: 'element' | 'branch';
}> = [
  { id: 'fire', label: 'ธาตุไฟ', icon: '🔥', kind: 'element' },
  { id: 'water', label: 'ธาตุน้ำ', icon: '💧', kind: 'element' },
  { id: 'wind', label: 'ธาตุลม', icon: '🌪️', kind: 'element' },
  { id: 'earth', label: 'ธาตุดิน', icon: '🪨', kind: 'element' },
  { id: 'lightning', label: 'ธาตุสายฟ้า', icon: '⚡', kind: 'element' },
  { id: 'ice', label: 'ธาตุน้ำแข็ง', icon: '❄️', kind: 'element' },
  { id: 'plant', label: 'ธาตุพืช', icon: '🌿', kind: 'element' },
  { id: 'poison', label: 'ธาตุพิษ', icon: '☠️', kind: 'element' },
  { id: 'dark', label: 'ธาตุมืด', icon: '🌑', kind: 'element' },
  { id: 'light', label: 'ธาตุแสง', icon: '✨', kind: 'element' },
  { id: 'psychic', label: 'ธาตุจิต', icon: '🔮', kind: 'element' },
  { id: 'metal', label: 'ธาตุเหล็ก', icon: '⚙️', kind: 'element' },
  { id: 'martial', label: 'สายกระบวนท่า', icon: '🥋', kind: 'branch' },
  { id: 'medical', label: 'สายพยาบาล', icon: '💚', kind: 'branch' },
  { id: 'trick', label: 'สายเล่ห์กล', icon: '🎭', kind: 'branch' },
  { id: 'catalyst', label: 'สายเร่งปฏิกิริยา', icon: '⚡', kind: 'branch' },
  { id: 'secret', label: 'สายวิชาลับ', icon: '📜', kind: 'branch' },
  { id: 'defense', label: 'สายวิชาป้องกัน', icon: '🛡️', kind: 'branch' },
];

/** ตารางธาตุหมุนเวียนประจำวัน จ.–อา. สำหรับวิหารศิลาธาตุบรรพกาล */
export const ELEMENTAL_DAILY_SCHEDULE: Record<number, ElementalDaySchedule> = {
  1: { dayOfWeek: 1, dayNameTh: 'จันทร์', label: 'เพลิง & เหมันต์', elements: ['fire', 'ice'] },
  2: { dayOfWeek: 2, dayNameTh: 'อังคาร', label: 'วารี & อัสนี', elements: ['water', 'lightning'] },
  3: { dayOfWeek: 3, dayNameTh: 'พุธ', label: 'วายุ & พฤกษา', elements: ['wind', 'plant'] },
  4: { dayOfWeek: 4, dayNameTh: 'พฤหัสบดี', label: 'ปฐพี & พิษร้าย', elements: ['earth', 'poison'] },
  5: { dayOfWeek: 5, dayNameTh: 'ศุกร์', label: 'แสงสว่าง & รัตติกาล', elements: ['light', 'dark'] },
  6: { dayOfWeek: 6, dayNameTh: 'เสาร์', label: 'พลังจิต · เหล็ก & ไร้ธาตุ', elements: ['psychic', 'metal', 'neutral'] },
  0: {
    dayOfWeek: 0,
    dayNameTh: 'อาทิตย์',
    label: 'วันสมดุลสรรพธาตุ (เปิดครบทุกธาตุ!)',
    elements: [...ALL_DUNGEON_ELEMENTS],
    isAllOpen: true,
  },
};

/** ตารางบอสประจำวัน จ.–อา. สำหรับแท่นศิลาบอสวิญญาณ */
export const SPIRIT_BOSS_DAILY_SCHEDULE: Record<number, SpiritBossDaySchedule> = {
  1: {
    dayOfWeek: 1,
    dayNameTh: 'จันทร์',
    bossName: 'เงาพญาลิงอุรังอุตังแห่งพฤกษา',
    bossHeroId: 'orangutan',
    themeElements: ['plant', 'poison'],
    flavorText: 'จ้าวป่าฝนบรรพกาลผู้กักเก็บเศษวิญญาณแห่งพงไพรและพิษธรรมชาติ',
  },
  2: {
    dayOfWeek: 2,
    dayNameTh: 'อังคาร',
    bossName: 'เงาเลเวียธานแห่งห้วงสมุทร',
    bossHeroId: 'leviathan',
    themeElements: ['water', 'ice'],
    flavorText: 'จ้าวสมุทรไร้ก้นบึ้งที่พัดพาเศษวิญญาณแห่งคลื่นน้ำและเหมันต์',
  },
  3: {
    dayOfWeek: 3,
    dayNameTh: 'พุธ',
    bossName: 'เงาพญาครุฑเวหาอัสนี',
    bossHeroId: 'garuda',
    themeElements: ['wind', 'lightning'],
    flavorText: 'พญาปักษีแห่งพายุสายฟ้า ผู้ครอบครองเศษวิญญาณแห่งความเร็วเหนือเสียง',
  },
  4: {
    dayOfWeek: 4,
    dayNameTh: 'พฤหัสบดี',
    bossName: 'เงาเสวียนอู่ปราการศิลาอัคนี',
    bossHeroId: 'xuanwu',
    themeElements: ['earth', 'fire'],
    flavorText: 'เทพเต่ามังกรปฐพีเพลิง ผู้พิทักษ์เศษวิญญาณแห่งภูเขาไฟและผืนดิน',
  },
  5: {
    dayOfWeek: 5,
    dayNameTh: 'ศุกร์',
    bossName: 'เงาฟีนิกซ์สุริยันบรรพกาล',
    bossHeroId: 'phoenix',
    themeElements: ['light', 'fire'],
    flavorText: 'วิหคเพลิงอมตะผู้ส่องสว่างด้วยเศษวิญญาณแห่งแสงสว่างและเปลวเพลิง',
  },
  6: {
    dayOfWeek: 6,
    dayNameTh: 'เสาร์',
    bossName: 'เงาจิ้งจอกเก้าหางจิตวิญญาณ',
    bossHeroId: 'nine_tailed_fox',
    themeElements: ['psychic', 'dark'],
    flavorText: 'เจ้าแห่งมายาจิตและรัตติกาล ผู้รวบรวมเศษวิญญาณต้องห้ามไว้ในหางทั้งเก้า',
  },
  0: {
    dayOfWeek: 0,
    dayNameTh: 'อาทิตย์',
    bossName: 'เงาเซอร์เบอรัสผู้เฝ้าประตูนรก (วันโบนัส!)',
    bossHeroId: 'cerberus',
    themeElements: ['dark', 'fire', 'psychic', 'lightning', 'light', 'water', 'earth', 'wind', 'ice', 'plant', 'poison'],
    flavorText: 'พญาสุนัขสามเศียรแห่งทาร์ทารัส ปลดปล่อยเศษวิญญาณทุกธาตุพร้อมโบนัสดรอปพิเศษ!',
    bonusDropMult: 1.25,
  },
};

export const DUNGEON_STORY_INTRO = {
  title: 'หอจดหมายเหตุแห่งรอยแยก',
  subtitle: 'Rifts of the Lost Pages — หน้ากระดาษโบราณที่ฉีกขาดจากหนังสือสัตว์โลก',
  guideName: 'จิตวิญญาณแห่งหนังสือสัตว์โลก',
  guideIcon: '🦉',
  description:
    'แรงปะทะจากการรุกรานของราชา Void ทำให้หน้ากระดาษบรรพกาลของ “หนังสือสัตว์โลก” ฉีกขาดและกลายเป็นมิติรอยแยกทั้ง 5 แห่ง จงนำคู่หูสัตว์ฮีโร่เข้าท้าทายเพื่อกู้คืนหินธาตุ วัตถุดิบตีบวก ใบคราฟ คัมภีร์วิชายุทธ์ และเศษวิญญาณที่สูญหายกลับคืนมา!',
};

export const DUNGEON_LORE_FRAGMENTS: Record<string, DungeonLoreFragment> = {
  lore_rift_1: {
    id: 'lore_rift_1',
    dungeonId: 'elemental_sanctum',
    chapterNumber: 1,
    title: 'เศษบันทึกที่ 1: รุ่งอรุณก่อนความว่างเปล่า',
    subtitle: 'จากวิหารศิลาธาตุบรรพกาล (Tier V)',
    content:
      'ก่อนที่ราชา Void จะถือกำเนิด โลก Animalia เคยมีธาตุทั้งสิบเอ็ดหมุนเวียนดุจสายน้ำ แต่ความโลภของอดีตผู้เฝ้าหอจดหมายเหตุที่พยายามหลอมรวมทุกธาตุให้เป็นหนึ่งเดียว กลับก่อให้เกิดหลุมดำที่กลืนกินสีสันทั้งหมด...',
  },
  lore_rift_2: {
    id: 'lore_rift_2',
    dungeonId: 'enhance_forge',
    chapterNumber: 2,
    title: 'เศษบันทึกที่ 2: ทั่งตีเหล็กที่แตกสลาย',
    subtitle: 'จากเหมืองศิลาตีบวก & มนตรา (Tier V)',
    content:
      'เครื่องรางชิ้นแรกของโลกถูกหลอมขึ้นเพื่อปลอบประโลมสัตว์ป่าที่หวาดกลัวพายุ Void เศษมนตราที่ยังหลงเหลืออยู่ในเหมืองนี้คือคำอธิษฐานของเหล่าช่างฝีมือรุ่นแรกที่ไม่เคยยอมจำนนต่อความมืด',
  },
  lore_rift_3: {
    id: 'lore_rift_3',
    dungeonId: 'blueprint_vault',
    chapterNumber: 3,
    title: 'เศษบันทึกที่ 3: แบบร่างแห่งพันธสัญญา',
    subtitle: 'จากหอแบบร่างโบราณ (Tier V)',
    content:
      'ในหน้ากระดาษที่ฉีกขาด มีแบบร่างของมงกุฎแห่งสมดุลซ่อนอยู่—เครื่องรางระดับตำนานที่ไม่สามารถสวมใส่ได้ด้วยกำลังเพียงลำพัง แต่ต้องอาศัยสายสัมพันธ์ของคู่หูต่างธาตุร่วมกันปลุกพลัง',
  },
  lore_rift_4: {
    id: 'lore_rift_4',
    dungeonId: 'scroll_hall',
    chapterNumber: 4,
    title: 'เศษบันทึกที่ 4: คัมภีร์ที่ถูกฉีกทิ้ง',
    subtitle: 'จากหอคัมภีร์วิชายุทธ์ (Tier V)',
    content:
      'ราชา Void เคยเป็น “ผู้อัญเชิญคนแรก” ที่สูญเสียคู่หูไปในศึกโบราณ ความเศร้าโศกทำให้เขาเชื่อว่าหากไม่มีสรรพชีวิต ก็จะไม่มีความสูญเสียอีกต่อไป เขาจึงฉีกคัมภีร์แห่งชีวิตทิ้งทั้งหมด...',
  },
  lore_rift_5: {
    id: 'lore_rift_5',
    dungeonId: 'spirit_shrine',
    chapterNumber: 5,
    title: 'เศษบันทึกที่ 5: เสียงสะท้อนของคู่หูคนแรก',
    subtitle: 'จากแท่นศิลาบอสวิญญาณ (Tier V)',
    content:
      'ลึกเข้าไปในแท่นศิลาวิญญาณ เสียงเรียกแผ่วเบาของคู่หูตัวแรกแห่งราชา Void ยังคงรอคอยอยู่—บางทีการปราบราชา Void ในบทสุดท้าย อาจไม่ใช่การทำลายล้าง แต่คือการปลดปล่อยเขาจากความโดดเดี่ยวอันยาวนาน...',
  },
  lore_rift_6: {
    id: 'lore_rift_6',
    dungeonId: 'food_hunting_ground',
    chapterNumber: 6,
    title: 'เศษบันทึกที่ 6: ทุ่งอุดมสมบูรณ์ที่ถูกลืม',
    subtitle: 'จากทุ่งล่าเสบียงบรรพกาล (Tier V)',
    content:
      'ในยุคก่อนมลทิน Void ทุ่งล่าเสบียงบรรพกาลคือดินแดนศักดิ์สิทธิ์ที่หล่อเลี้ยงสรรพสัตว์ทุกเผ่าพันธุ์ด้วยผลพฤกษาและเนื้อวิญญาณอันเปี่ยมพลัง ผู้พิทักษ์ยังคงรักษาความอุดมสมบูรณ์ไว้เพื่อเหล่านักรบรุ่นใหม่...',
  },
  lore_rift_7: {
    id: 'lore_rift_7',
    dungeonId: 'gold_treasury',
    chapterNumber: 7,
    title: 'เศษบันทึกที่ 7: ทองคำแห่งพันธสัญญา',
    subtitle: 'จากคลังสมบัติจักรพรรดิทองคำ (Tier V)',
    content:
      'เหรียญทองโบราณในคลังจักรพรรดิไม่เคยถูกสร้างขึ้นเพื่อความโลภ แต่ถูกหลอมขึ้นเพื่อสนับสนุนช่างตีเหล็กและผู้อัญเชิญในการปกป้องสมดุลแห่งอาณาจักร Animalia สืบต่อกันมานับพันปี...',
  },
};

export const DUNGEONS: Record<DungeonId, DungeonDefinition> = {
  // ============================================================================
  // 1. วิหารศิลาธาตุบรรพกาล (Elemental Sanctum)
  // ============================================================================
  elemental_sanctum: {
    id: 'elemental_sanctum',
    name: 'วิหารศิลาธาตุบรรพกาล',
    nameEn: 'Elemental Sanctum',
    icon: '🌋',
    accentColor: '#f97316',
    dailyLimit: DEFAULT_DUNGEON_DAILY_LIMIT,
    guardianName: 'นกฮูกผู้พิทักษ์สมดุล',
    guardianIcon: '🦉',
    guardianQuote: '“ศิลาธาตุทั้ง 11 และศิลาไร้ธาตุหมุนเวียนเปลี่ยนผ่านทุกวัน จงจัดทีมแก้ทางธาตุเพื่อเก็บเกี่ยวพลัง!”',
    shortDesc: 'แหล่งฟาร์มหินธาตุครบทั้ง 12 ธาตุ + ไร้ธาตุ หมุนเวียนรายวัน (วันอาทิตย์เปิดครบทุกธาตุ)',
    dropSummary: 'หินธาตุ (ตามตารางรายวัน) + เหรียญทอง',
    loreFragmentId: 'lore_rift_1',
    floors: [
      {
        id: 'elem_t1',
        dungeonId: 'elemental_sanctum',
        tier: 1,
        tierLabel: 'Tier I',
        name: 'โถงศิลาธาตุชั้นนอก',
        battleMode: '1v1',
        recommendedLevel: 5,
        requiredStageId: 'stage_1_5',
        requiredStageLabel: 'ด่าน 1-5',
        ruleTag: '1v1 พื้นฐาน — หินธาตุ 1–2 ก้อน',
        enemies: [
          { heroId: 'cursed_wisp', level: 5, stars: 1, row: 'front', col: 1, customSkills: ['fire_s', 'martial_s', 'trick_s', 'catalyst_s'] },
        ],
        rewards: { gold: { min: 100, max: 140 }, elementStonesCount: { min: 1, max: 2 } },
      },
      {
        id: 'elem_t2',
        dungeonId: 'elemental_sanctum',
        tier: 2,
        tierLabel: 'Tier II',
        name: 'ระเบียงผลึกธาตุปั่นป่วน',
        battleMode: '1v1',
        recommendedLevel: 10,
        requiredStageId: 'stage_1_10',
        requiredStageLabel: 'ด่าน 1-10',
        ruleTag: '1v1 แท็กทีม — หินธาตุ 2–3 ก้อน',
        enemies: [
          { heroId: 'anomalous_rockling', level: 10, stars: 1, row: 'front', col: 1, customSkills: ['earth_s', 'earth_m2', 'defense_s', 'martial_s'] },
          { heroId: 'gale_swarm_orb', level: 10, stars: 1, row: 'mid', col: 1, customSkills: ['wind_s', 'trick_s', 'catalyst_s', 'secret_s'] },
        ],
        rewards: { gold: { min: 160, max: 220 }, elementStonesCount: { min: 2, max: 3 } },
      },
      {
        id: 'elem_t3',
        dungeonId: 'elemental_sanctum',
        tier: 3,
        tierLabel: 'Tier III',
        name: 'วิหารกระแสธาตุผสาน',
        battleMode: '2v2',
        recommendedLevel: 18,
        requiredStageId: 'stage_2_10',
        requiredStageLabel: 'ด่าน 2-10',
        ruleTag: '2v2 กระดาน 3×3 — หินธาตุ 3–4 ก้อน',
        enemies: [
          { heroId: 'storm_barnacle', level: 18, stars: 2, row: 'front', col: 0, customSkills: ['lightning_s', 'lightning_m2', 'defense_s', 'catalyst_s'] },
          { heroId: 'frost_sea_urchin', level: 18, stars: 2, row: 'mid', col: 2, customSkills: ['ice_s', 'ice_m2', 'trick_s', 'water_s'] },
        ],
        rewards: { gold: { min: 260, max: 340 }, elementStonesCount: { min: 3, max: 4 } },
      },
      {
        id: 'elem_t4',
        dungeonId: 'elemental_sanctum',
        tier: 4,
        tierLabel: 'Tier IV',
        name: 'แกนกลางมหาธาตุเดือดพล่าน',
        battleMode: '2v2',
        recommendedLevel: 26,
        requiredStageId: 'stage_3_10',
        requiredStageLabel: 'ด่าน 3-10',
        ruleTag: '2v2 ระดับสูง — หินธาตุ 4–6 ก้อน',
        enemies: [
          { heroId: 'obsidian_warden', level: 26, stars: 3, row: 'front', col: 1, customSkills: ['earth_l', 'earth_m2', 'defense_l', 'fire_s'], statModifiers: { hpMult: 1.15 } },
          { heroId: 'pyre_wisp', level: 26, stars: 3, row: 'back', col: 2, customSkills: ['fire_l', 'fire_s', 'catalyst_s', 'trick_s'] },
        ],
        rewards: { gold: { min: 380, max: 480 }, elementStonesCount: { min: 4, max: 6 } },
      },
      {
        id: 'elem_t5',
        dungeonId: 'elemental_sanctum',
        tier: 5,
        tierLabel: 'Tier V',
        name: 'บัลลังก์สรรพธาตุบรรพกาล',
        battleMode: '2v2',
        recommendedLevel: 36,
        requiredStageId: 'stage_4_10',
        requiredStageLabel: 'ด่าน 4-10',
        ruleTag: '2v2 มหาศึก — หินธาตุ 6–8 ก้อน + ปลดบันทึก Lore',
        enemies: [
          { heroId: 'echo_cave_wyvern', level: 36, stars: 4, row: 'front', col: 0, customSkills: ['psychic_s', 'dark_l', 'lightning_m2', 'catalyst_s'], statModifiers: { hpMult: 1.2, atkMult: 1.08 } },
          { heroId: 'tartarus_soul_priest', level: 36, stars: 4, row: 'back', col: 2, customSkills: ['dark_l', 'ice_m2', 'medical_s', 'defense_l'], statModifiers: { hpMult: 1.15 } },
        ],
        rewards: { gold: { min: 520, max: 680 }, elementStonesCount: { min: 6, max: 8 } },
      },
    ],
  },

  // ============================================================================
  // 2. เหมืองศิลาตีบวก & มนตรา (Forge of Enhancement)
  // ============================================================================
  enhance_forge: {
    id: 'enhance_forge',
    name: 'เหมืองศิลาตีบวก & มนตรา',
    nameEn: 'Forge of Enhancement',
    icon: '⚒️',
    accentColor: '#eab308',
    dailyLimit: DEFAULT_DUNGEON_DAILY_LIMIT,
    guardianName: 'ช่างหลอมศิลาอาวุโส',
    guardianIcon: '🦫',
    guardianQuote: '“อสูรศิลาในเหมืองนี้เกราะหนาเป็นพิเศษ จงใช้สกิลเจาะเกราะและท่าไม้ตายทะลวงมันลงให้ได้!”',
    shortDesc: 'แหล่งฟาร์มหินเสริมพลัง (+1 ถึง +12) และผงมนตราสำหรับลงอาคม Enchant',
    dropSummary: 'หินตีบวก + ผงมนตรา + เหรียญทอง',
    loreFragmentId: 'lore_rift_2',
    floors: [
      {
        id: 'forge_t1',
        dungeonId: 'enhance_forge',
        tier: 1,
        tierLabel: 'Tier I',
        name: 'ปากปล่องเหมืองแร่ดิบ',
        battleMode: '1v1',
        recommendedLevel: 5,
        requiredStageId: 'stage_1_5',
        requiredStageLabel: 'ด่าน 1-5',
        ruleTag: '1v1 — หินตีบวก 4–6 + ผงมนตรา 8–12',
        enemies: [
          { heroId: 'putrid_slime', level: 5, stars: 1, row: 'front', col: 1, customSkills: ['earth_s', 'defense_s', 'martial_s', 'trick_s'], statModifiers: { defMult: 1.1 } },
        ],
        rewards: { gold: { min: 120, max: 160 }, enhanceStones: { min: 4, max: 6 }, arcaneDust: { min: 8, max: 12 } },
      },
      {
        id: 'forge_t2',
        dungeonId: 'enhance_forge',
        tier: 2,
        tierLabel: 'Tier II',
        name: 'อุโมงค์ปะการังศิลา',
        battleMode: '1v1',
        recommendedLevel: 10,
        requiredStageId: 'stage_1_10',
        requiredStageLabel: 'ด่าน 1-10',
        ruleTag: '1v1 — หินตีบวก 7–10 + ผงมนตรา 14–20',
        enemies: [
          { heroId: 'void_coral_golem', level: 10, stars: 1, row: 'front', col: 1, customSkills: ['water_s', 'defense_s', 'earth_s', 'martial_s'], statModifiers: { defMult: 1.15 } },
          { heroId: 'ember_beetle', level: 10, stars: 1, row: 'front', col: 1, customSkills: ['fire_s', 'defense_s', 'martial_s', 'catalyst_s'] },
        ],
        rewards: { gold: { min: 180, max: 240 }, enhanceStones: { min: 7, max: 10 }, arcaneDust: { min: 14, max: 20 } },
      },
      {
        id: 'forge_t3',
        dungeonId: 'enhance_forge',
        tier: 3,
        tierLabel: 'Tier III',
        name: 'เตาหลอมบะซอลต์บรรพกาล',
        battleMode: '2v2',
        recommendedLevel: 18,
        requiredStageId: 'stage_2_10',
        requiredStageLabel: 'ด่าน 2-10',
        ruleTag: '2v2 — หินตีบวก 11–15 + ผงมนตรา 22–30',
        enemies: [
          { heroId: 'basalt_forge_golem', level: 18, stars: 2, row: 'front', col: 1, customSkills: ['earth_m2', 'defense_s', 'fire_s', 'martial_s'], statModifiers: { defMult: 1.2, hpMult: 1.1 } },
          { heroId: 'magma_ooze', level: 18, stars: 2, row: 'mid', col: 2, customSkills: ['fire_s', 'poison_m2', 'trick_s', 'catalyst_s'] },
        ],
        rewards: { gold: { min: 280, max: 360 }, enhanceStones: { min: 11, max: 15 }, arcaneDust: { min: 22, max: 30 } },
      },
      {
        id: 'forge_t4',
        dungeonId: 'enhance_forge',
        tier: 4,
        tierLabel: 'Tier IV',
        name: 'โถงผลึกอเมทิสต์ใต้พิภพ',
        battleMode: '2v2',
        recommendedLevel: 26,
        requiredStageId: 'stage_3_10',
        requiredStageLabel: 'ด่าน 3-10',
        ruleTag: '2v2 — หินตีบวก 16–22 + ผงมนตรา 32–45',
        enemies: [
          { heroId: 'cavern_crystal_golem', level: 26, stars: 3, row: 'front', col: 0, customSkills: ['earth_l', 'defense_l', 'earth_m2', 'martial_s'], statModifiers: { defMult: 1.25, hpMult: 1.15 } },
          { heroId: 'obsidian_warden', level: 26, stars: 3, row: 'front', col: 2, customSkills: ['earth_l', 'fire_l', 'defense_s', 'catalyst_s'], statModifiers: { defMult: 1.2 } },
        ],
        rewards: { gold: { min: 400, max: 520 }, enhanceStones: { min: 16, max: 22 }, arcaneDust: { min: 32, max: 45 } },
      },
      {
        id: 'forge_t5',
        dungeonId: 'enhance_forge',
        tier: 5,
        tierLabel: 'Tier V',
        name: 'ใจกลางทั่งตีเหล็กนิรันดร์',
        battleMode: '2v2',
        recommendedLevel: 36,
        requiredStageId: 'stage_4_10',
        requiredStageLabel: 'ด่าน 4-10',
        ruleTag: '2v2 มหาศึก — หินตีบวก 24–32 + ผงมนตรา 50–70',
        enemies: [
          { heroId: 'behemoth', level: 36, stars: 4, row: 'front', col: 1, customSkills: ['earth_l', 'defense_l', 'fire_l', 'earth_m2'], statModifiers: { hpMult: 1.25, defMult: 1.25 } },
          { heroId: 'cavern_crystal_golem', level: 36, stars: 4, row: 'mid', col: 2, customSkills: ['earth_l', 'defense_l', 'medical_s', 'trick_s'], statModifiers: { hpMult: 1.15 } },
        ],
        rewards: { gold: { min: 560, max: 720 }, enhanceStones: { min: 24, max: 32 }, arcaneDust: { min: 50, max: 70 } },
      },
    ],
  },

  // ============================================================================
  // 3. หอแบบร่างโบราณ (Relic Blueprint Vault)
  // ============================================================================
  blueprint_vault: {
    id: 'blueprint_vault',
    name: 'หอแบบร่างโบราณ',
    nameEn: 'Relic Blueprint Vault',
    icon: '📜',
    accentColor: '#06b6d4',
    dailyLimit: DEFAULT_DUNGEON_DAILY_LIMIT,
    guardianName: 'ผู้เฝ้าคลังศาสตรา',
    guardianIcon: '🐢',
    guardianQuote: '“ใบแปลนเครื่องประดับระดับตำนานถูกผนึกไว้ในชั้นลึก ยิ่งฝ่าไปได้ลึกเท่าไร แบบร่างระดับ S และ SS ยิ่งรอเจ้าอยู่!”',
    shortDesc: 'แหล่งฟาร์มใบคราฟเครื่องประดับ (Rank B–SS) และเศษศิลาเครื่องประดับทุกเกรด',
    dropSummary: 'ใบคราฟ (B/A/S/SS) + เศษศิลาเครื่องประดับ + เหรียญทอง',
    loreFragmentId: 'lore_rift_3',
    floors: [
      {
        id: 'bp_t1',
        dungeonId: 'blueprint_vault',
        tier: 1,
        tierLabel: 'Tier I',
        name: 'ห้องเก็บแบบร่างพงไพร',
        battleMode: '1v1',
        recommendedLevel: 5,
        requiredStageId: 'stage_1_5',
        requiredStageLabel: 'ด่าน 1-5',
        ruleTag: '1v1 — ใบคราฟ B + เศษศิลา B',
        enemies: [
          { heroId: 'void_thornvine', level: 5, stars: 1, row: 'front', col: 1, customSkills: ['plant_s', 'plant_m1', 'trick_s', 'martial_s'] },
        ],
        rewards: {
          gold: { min: 110, max: 150 },
          blueprintPool: { ids: ['bp_bracelet_b', 'bp_necklace_b', 'bp_ring_b'], chance: 1.0, count: 1 },
          accessoryShardPool: [{ shardId: 'shard_accessory_b', range: { min: 6, max: 10 } }],
        },
      },
      {
        id: 'bp_t2',
        dungeonId: 'blueprint_vault',
        tier: 2,
        tierLabel: 'Tier II',
        name: 'คลังแปลนช่างหลวงอารักษ์',
        battleMode: '1v1',
        recommendedLevel: 10,
        requiredStageId: 'stage_1_10',
        requiredStageLabel: 'ด่าน 1-10',
        ruleTag: '1v1 — ใบคราฟ A + เศษศิลา A',
        enemies: [
          { heroId: 'shadow_parasite', level: 10, stars: 1, row: 'front', col: 1, customSkills: ['dark_s', 'trick_s', 'secret_s', 'martial_s'] },
          { heroId: 'abyssal_leech', level: 10, stars: 1, row: 'mid', col: 1, customSkills: ['dark_s', 'water_s', 'medical_s', 'trick_s'] },
        ],
        rewards: {
          gold: { min: 180, max: 240 },
          blueprintPool: { ids: ['bp_bracelet_a', 'bp_necklace_a', 'bp_ring_a'], chance: 0.9, count: 1 },
          accessoryShardPool: [
            { shardId: 'shard_accessory_b', range: { min: 6, max: 9 } },
            { shardId: 'shard_accessory_a', range: { min: 4, max: 7 } },
          ],
        },
      },
      {
        id: 'bp_t3',
        dungeonId: 'blueprint_vault',
        tier: 3,
        tierLabel: 'Tier III',
        name: 'หอเกียรติยศศาสตราเทวะ',
        battleMode: '2v2',
        recommendedLevel: 18,
        requiredStageId: 'stage_2_10',
        requiredStageLabel: 'ด่าน 2-10',
        ruleTag: '2v2 — ลุ้นใบคราฟ A/S + เศษศิลา A/S',
        enemies: [
          { heroId: 'trench_angler', level: 18, stars: 2, row: 'front', col: 0, customSkills: ['dark_s', 'water_s', 'trick_s', 'secret_s'] },
          { heroId: 'maelstrom_wisp', level: 18, stars: 2, row: 'back', col: 2, customSkills: ['water_l', 'ice_m2', 'catalyst_s', 'medical_s'] },
        ],
        rewards: {
          gold: { min: 280, max: 360 },
          blueprintPool: {
            ids: ['bp_bracelet_a', 'bp_necklace_a', 'bp_ring_a', 'bp_bracelet_s', 'bp_necklace_s', 'bp_ring_s'],
            chance: 0.95,
            count: 1,
          },
          accessoryShardPool: [
            { shardId: 'shard_accessory_a', range: { min: 8, max: 12 } },
            { shardId: 'shard_accessory_s', range: { min: 3, max: 5 } },
          ],
        },
      },
      {
        id: 'bp_t4',
        dungeonId: 'blueprint_vault',
        tier: 4,
        tierLabel: 'Tier IV',
        name: 'ห้องนิรภัยแบบร่างเทวะ',
        battleMode: '2v2',
        recommendedLevel: 26,
        requiredStageId: 'stage_3_10',
        requiredStageLabel: 'ด่าน 3-10',
        ruleTag: '2v2 — การันตีใบคราฟ S + เศษแกนเทวะ S',
        enemies: [
          { heroId: 'lava_scorpion', level: 26, stars: 3, row: 'front', col: 0, customSkills: ['poison_m2', 'fire_l', 'trick_s', 'martial_s'], statModifiers: { hpMult: 1.15 } },
          { heroId: 'crypt_skeleton_hound', level: 26, stars: 3, row: 'front', col: 2, customSkills: ['dark_l', 'secret_s', 'martial_s', 'catalyst_s'], statModifiers: { atkMult: 1.08 } },
        ],
        rewards: {
          gold: { min: 420, max: 540 },
          blueprintPool: { ids: ['bp_bracelet_s', 'bp_necklace_s', 'bp_ring_s'], chance: 1.0, count: 1 },
          accessoryShardPool: [{ shardId: 'shard_accessory_s', range: { min: 6, max: 10 } }],
        },
      },
      {
        id: 'bp_t5',
        dungeonId: 'blueprint_vault',
        tier: 5,
        tierLabel: 'Tier V',
        name: 'สุสานแบบร่างตำนานบรรพกาล',
        battleMode: '2v2',
        recommendedLevel: 36,
        requiredStageId: 'stage_4_10',
        requiredStageLabel: 'ด่าน 4-10',
        ruleTag: '2v2 มหาศึก — ลุ้นใบคราฟ SS + เศษแกนเทวะ S จำนวนมาก',
        enemies: [
          { heroId: 'soul_reaper_mantis', level: 36, stars: 4, row: 'front', col: 0, customSkills: ['dark_l', 'secret_s', 'martial_s', 'catalyst_s'], statModifiers: { hpMult: 1.2, atkMult: 1.1 } },
          { heroId: 'obsidian_warden', level: 36, stars: 4, row: 'front', col: 2, customSkills: ['earth_l', 'defense_l', 'fire_l', 'earth_m2'], statModifiers: { hpMult: 1.2, defMult: 1.15 } },
        ],
        rewards: {
          gold: { min: 580, max: 740 },
          blueprintPool: {
            ids: ['bp_bracelet_s', 'bp_necklace_s', 'bp_ring_s', 'bp_bracelet_ss', 'bp_necklace_ss', 'bp_ring_ss'],
            chance: 1.0,
            count: 1,
          },
          accessoryShardPool: [{ shardId: 'shard_accessory_s', range: { min: 10, max: 15 } }],
        },
      },
    ],
  },

  // ============================================================================
  // 4. หอคัมภีร์วิชายุทธ์ที่สาบสูญ (Hall of Lost Scrolls)
  // ============================================================================
  scroll_hall: {
    id: 'scroll_hall',
    name: 'หอคัมภีร์วิชายุทธ์ที่สาบสูญ',
    nameEn: 'Hall of Lost Scrolls',
    icon: '📘',
    accentColor: '#8b5cf6',
    dailyLimit: DEFAULT_DUNGEON_DAILY_LIMIT,
    guardianName: 'บรรณารักษ์หอคัมภีร์',
    guardianIcon: '🦊',
    guardianQuote: '“เลือกสายวิชาที่เจ้าต้องการฝึกฝนก่อนก้าวเข้าสู่หอคัมภีร์ เพื่อรับคัมภีร์ตรงสายไปปลดล็อกและอัปเลเวลสกิล!”',
    shortDesc: 'แหล่งฟาร์มคัมภีร์สกิล (Skill Books) เลือกเจาะจงสายธาตุหรือสายไร้ธาตุได้',
    dropSummary: 'คัมภีร์สกิลตรงสายที่เลือก (Tier M / L) + เหรียญทอง',
    loreFragmentId: 'lore_rift_4',
    floors: [
      {
        id: 'scroll_t1',
        dungeonId: 'scroll_hall',
        tier: 1,
        tierLabel: 'Tier I',
        name: 'ชั้นตำราฝึกหัดขั้นต้น',
        battleMode: '1v1',
        recommendedLevel: 5,
        requiredStageId: 'stage_1_5',
        requiredStageLabel: 'ด่าน 1-5',
        ruleTag: '1v1 — คัมภีร์ระดับ M (1 เล่ม)',
        enemies: [
          { heroId: 'phantom_mandrake', level: 5, stars: 1, row: 'front', col: 1, customSkills: ['plant_s', 'trick_s', 'medical_s', 'secret_s'] },
        ],
        rewards: { gold: { min: 100, max: 140 }, skillBookTierPool: { tiers: ['M'], count: { min: 1, max: 1 } } },
      },
      {
        id: 'scroll_t2',
        dungeonId: 'scroll_hall',
        tier: 2,
        tierLabel: 'Tier II',
        name: 'หออ่านคัมภีร์ระดับกลาง',
        battleMode: '1v1',
        recommendedLevel: 10,
        requiredStageId: 'stage_1_10',
        requiredStageLabel: 'ด่าน 1-10',
        ruleTag: '1v1 — คัมภีร์ระดับ M (1–2 เล่ม)',
        enemies: [
          { heroId: 'siren_jelly', level: 10, stars: 1, row: 'front', col: 1, customSkills: ['poison_s', 'poison_m2', 'trick_s', 'water_s'] },
          { heroId: 'mist_droplet_blob', level: 10, stars: 1, row: 'mid', col: 1, customSkills: ['water_s', 'medical_s', 'defense_s', 'catalyst_s'] },
        ],
        rewards: { gold: { min: 160, max: 220 }, skillBookTierPool: { tiers: ['M'], count: { min: 1, max: 2 } } },
      },
      {
        id: 'scroll_t3',
        dungeonId: 'scroll_hall',
        tier: 3,
        tierLabel: 'Tier III',
        name: 'ห้องสมุดวิชายุทธ์ขั้นสูง',
        battleMode: '2v2',
        recommendedLevel: 18,
        requiredStageId: 'stage_2_10',
        requiredStageLabel: 'ด่าน 2-10',
        ruleTag: '2v2 — คัมภีร์ M/L (2 เล่ม)',
        enemies: [
          { heroId: 'underworld_fungus_shaman', level: 18, stars: 2, row: 'back', col: 0, customSkills: ['poison_m2', 'medical_s', 'trick_s', 'plant_m1'] },
          { heroId: 'styx_lantern_wraith', level: 18, stars: 2, row: 'mid', col: 2, customSkills: ['dark_s', 'secret_s', 'catalyst_s', 'trick_s'] },
        ],
        rewards: { gold: { min: 260, max: 340 }, skillBookTierPool: { tiers: ['M', 'L'], count: { min: 2, max: 2 } } },
      },
      {
        id: 'scroll_t4',
        dungeonId: 'scroll_hall',
        tier: 4,
        tierLabel: 'Tier IV',
        name: 'หอคัมภีร์ลับต้องห้าม',
        battleMode: '2v2',
        recommendedLevel: 26,
        requiredStageId: 'stage_3_10',
        requiredStageLabel: 'ด่าน 3-10',
        ruleTag: '2v2 — คัมภีร์ M/L (2–3 เล่ม)',
        enemies: [
          { heroId: 'tartarus_soul_priest', level: 26, stars: 3, row: 'back', col: 1, customSkills: ['dark_l', 'medical_s', 'defense_l', 'trick_s'], statModifiers: { hpMult: 1.15 } },
          { heroId: 'echo_cave_wyvern', level: 26, stars: 3, row: 'front', col: 2, customSkills: ['psychic_s', 'lightning_m2', 'catalyst_s', 'secret_s'] },
        ],
        rewards: { gold: { min: 380, max: 480 }, skillBookTierPool: { tiers: ['M', 'L'], count: { min: 2, max: 3 } } },
      },
      {
        id: 'scroll_t5',
        dungeonId: 'scroll_hall',
        tier: 5,
        tierLabel: 'Tier V',
        name: 'ยอดหอคอยปราชญ์สัตว์โลก',
        battleMode: '2v2',
        recommendedLevel: 36,
        requiredStageId: 'stage_4_10',
        requiredStageLabel: 'ด่าน 4-10',
        ruleTag: '2v2 มหาศึก — คัมภีร์ระดับ L เน้นๆ (3–4 เล่ม)',
        enemies: [
          { heroId: 'nine_tailed_fox', level: 36, stars: 4, row: 'back', col: 0, customSkills: ['psychic_s', 'fire_l', 'dark_l', 'catalyst_s'], statModifiers: { hpMult: 1.2, atkMult: 1.08 } },
          { heroId: 'tartarus_soul_priest', level: 36, stars: 4, row: 'front', col: 2, customSkills: ['dark_l', 'defense_l', 'medical_s', 'ice_m2'], statModifiers: { hpMult: 1.2 } },
        ],
        rewards: { gold: { min: 520, max: 660 }, skillBookTierPool: { tiers: ['L'], count: { min: 3, max: 4 } } },
      },
    ],
  },

  // ============================================================================
  // 5. แท่นศิลาบอสวิญญาณ (Spirit Boss Shrine)
  // ============================================================================
  spirit_shrine: {
    id: 'spirit_shrine',
    name: 'แท่นศิลาบอสวิญญาณ',
    nameEn: 'Spirit Boss Shrine',
    icon: '🔮',
    accentColor: '#ec4899',
    dailyLimit: DEFAULT_DUNGEON_DAILY_LIMIT,
    guardianName: 'ผู้เฝ้าแท่นศิลาวิญญาณ',
    guardianIcon: '🐉',
    guardianQuote: '“บอสเงาประจำวันจะผลัดเปลี่ยนทุกวัน จงโค่นมันเพื่อรับทั้งเศษสัตว์สุ่ม และเศษวิญญาณบริสุทธิ์ที่เลือกเติมให้คู่หูตัวใดก็ได้!”',
    shortDesc: 'ท้าดวลบอสประจำวัน จ.–อา. ดรอปเศษสัตว์เลี้ยงแบบสุ่ม + เศษวิญญาณบริสุทธิ์เลือกตัวได้ (B/A/S/SS)',
    dropSummary: 'เศษสัตว์เลี้ยงสุ่ม + เศษวิญญาณบริสุทธิ์เลือกตัวได้ (B/A/S/SS)',
    loreFragmentId: 'lore_rift_5',
    floors: [
      {
        id: 'spirit_t1',
        dungeonId: 'spirit_shrine',
        tier: 1,
        tierLabel: 'Tier I',
        name: 'แท่นบูชาเงาวิญญาณขั้นต้น',
        battleMode: '1v1',
        recommendedLevel: 6,
        requiredStageId: 'stage_1_5',
        requiredStageLabel: 'ด่าน 1-5',
        ruleTag: '1v1 — เศษสัตว์สุ่ม + เศษเลือกตัวได้ (B)',
        enemies: [
          { heroId: 'orangutan', level: 6, stars: 1, row: 'front', col: 1, customSkills: ['plant_s', 'earth_s', 'martial_s', 'defense_s'], statModifiers: { hpMult: 0.9 } },
        ],
        rewards: {
          gold: { min: 120, max: 160 },
          randomHeroShards: { rarityWeights: { B: 0.75, A: 0.25 }, count: { min: 6, max: 10 } },
          omniShards: [{ rarity: 'B', range: { min: 5, max: 8 } }],
        },
      },
      {
        id: 'spirit_t2',
        dungeonId: 'spirit_shrine',
        tier: 2,
        tierLabel: 'Tier II',
        name: 'ลานประลองเงาอารักษ์',
        battleMode: '1v1',
        recommendedLevel: 12,
        requiredStageId: 'stage_1_10',
        requiredStageLabel: 'ด่าน 1-10',
        ruleTag: '1v1 — เศษสัตว์สุ่ม + เศษเลือกตัวได้ (B/A)',
        enemies: [
          { heroId: 'orangutan', level: 12, stars: 2, row: 'front', col: 1, customSkills: ['plant_m1', 'earth_s', 'martial_s', 'defense_s'] },
        ],
        rewards: {
          gold: { min: 190, max: 250 },
          randomHeroShards: { rarityWeights: { B: 0.45, A: 0.45, S: 0.1 }, count: { min: 8, max: 12 } },
          omniShards: [
            { rarity: 'B', range: { min: 4, max: 6 } },
            { rarity: 'A', range: { min: 3, max: 5 } },
          ],
        },
      },
      {
        id: 'spirit_t3',
        dungeonId: 'spirit_shrine',
        tier: 3,
        tierLabel: 'Tier III',
        name: 'วิหารเงาสัตว์เทพ',
        battleMode: '2v2',
        recommendedLevel: 20,
        requiredStageId: 'stage_2_10',
        requiredStageLabel: 'ด่าน 2-10',
        ruleTag: '2v2 — เศษสัตว์สุ่ม + เศษเลือกตัวได้ (A/S)',
        enemies: [
          { heroId: 'orangutan', level: 20, stars: 2, row: 'front', col: 1, customSkills: ['plant_m1', 'earth_m2', 'defense_s', 'martial_s'], statModifiers: { hpMult: 1.1 } },
          { heroId: 'shadow_parasite', level: 19, stars: 2, row: 'back', col: 2, customSkills: ['dark_s', 'trick_s', 'secret_s', 'catalyst_s'] },
        ],
        rewards: {
          gold: { min: 300, max: 380 },
          randomHeroShards: { rarityWeights: { A: 0.55, S: 0.35, SS: 0.1 }, count: { min: 8, max: 14 } },
          omniShards: [
            { rarity: 'A', range: { min: 5, max: 8 } },
            { rarity: 'S', range: { min: 2, max: 4 } },
          ],
        },
      },
      {
        id: 'spirit_t4',
        dungeonId: 'spirit_shrine',
        tier: 4,
        tierLabel: 'Tier IV',
        name: 'แท่นศิลาราชันย์วิญญาณ',
        battleMode: '2v2',
        recommendedLevel: 28,
        requiredStageId: 'stage_3_10',
        requiredStageLabel: 'ด่าน 3-10',
        ruleTag: '2v2 — เศษสัตว์สุ่ม + เศษเลือกตัวได้ (S และลุ้น SS)',
        enemies: [
          { heroId: 'orangutan', level: 28, stars: 3, row: 'front', col: 1, customSkills: ['earth_l', 'plant_m1', 'defense_l', 'martial_s'], statModifiers: { hpMult: 1.2, atkMult: 1.05 } },
          { heroId: 'styx_lantern_wraith', level: 27, stars: 3, row: 'back', col: 0, customSkills: ['dark_l', 'medical_s', 'trick_s', 'catalyst_s'] },
        ],
        rewards: {
          gold: { min: 440, max: 560 },
          randomHeroShards: { rarityWeights: { A: 0.25, S: 0.5, SS: 0.25 }, count: { min: 10, max: 15 } },
          omniShards: [
            { rarity: 'S', range: { min: 4, max: 6 } },
            { rarity: 'SS', range: { min: 1, max: 2 }, chance: 0.65 },
          ],
        },
      },
      {
        id: 'spirit_t5',
        dungeonId: 'spirit_shrine',
        tier: 5,
        tierLabel: 'Tier V',
        name: 'หอศักดิ์สิทธิ์เงาตำนาน',
        battleMode: '2v2',
        recommendedLevel: 38,
        requiredStageId: 'stage_4_10',
        requiredStageLabel: 'ด่าน 4-10',
        ruleTag: '2v2 มหาศึก — เศษสัตว์สุ่ม S/SS + การันตีเศษเลือกตัวได้ (S & SS)',
        enemies: [
          { heroId: 'orangutan', level: 38, stars: 4, row: 'front', col: 1, customSkills: ['earth_l', 'fire_l', 'defense_l', 'dark_l'], statModifiers: { hpMult: 1.28, atkMult: 1.1 } },
          { heroId: 'soul_reaper_mantis', level: 37, stars: 4, row: 'mid', col: 2, customSkills: ['dark_l', 'secret_s', 'catalyst_s', 'martial_s'], statModifiers: { hpMult: 1.15 } },
        ],
        rewards: {
          gold: { min: 600, max: 780 },
          randomHeroShards: { rarityWeights: { S: 0.55, SS: 0.45 }, count: { min: 12, max: 18 } },
          omniShards: [
            { rarity: 'S', range: { min: 5, max: 8 } },
            { rarity: 'SS', range: { min: 2, max: 4 }, chance: 1.0 },
          ],
        },
      },
    ],
  },

  // ============================================================================
  // 6. รังลับแห่งพงไพรบรรพกาล (Primordial Egg Nest — เปิด 3 วัน/สัปดาห์ อ./พฤ./อา.)
  // ============================================================================
  egg_nest: {
    id: 'egg_nest',
    name: 'รังลับแห่งพงไพรบรรพกาล',
    nameEn: 'Primordial Egg Nest',
    icon: '🪺',
    accentColor: '#f59e0b',
    dailyLimit: 1,
    guardianName: 'ผู้พิทักษ์รังกำเนิด',
    guardianIcon: '🥚',
    guardianQuote: '“ประตูสู่รังลับเปิดเพียงสัปดาห์ละ 3 วัน (อ./พฤ./อา.) ด้วยกติกาไม่ซ้ำกัน! ชิงไข่กลับมาฟักก่อนอสูร Void จะขโมยไป!”',
    shortDesc: 'ดันเจี้ยนล่าไข่พิเศษ เปิดสัปดาห์ละ 3 วัน (อังคาร / พฤหัสบดี / อาทิตย์) — 3 โหมดไม่ซ้ำกัน!',
    dropSummary: '🥚 ไข่ธรรมดา / 🟡 ไข่ทองคำ / ลุ้น 🟣 ไข่มายา + 🔥 พลังอบอุ่น',
    loreFragmentId: 'lore_rift_5',
    floors: [
      {
        id: 'egg_t1',
        dungeonId: 'egg_nest',
        tier: 1,
        tierLabel: 'Tier I',
        name: 'โพรงรังชายป่า',
        battleMode: '1v1',
        recommendedLevel: 6,
        requiredStageId: 'stage_1_5',
        requiredStageLabel: 'ด่าน 1-5',
        ruleTag: '1v1 — 🥚 ไข่ธรรมดา 1–2 ฟอง + 🔥 อบอุ่น',
        enemies: [
          { heroId: 'cinder_bat', level: 6, stars: 1, row: 'front', col: 1, customSkills: ['dark_s', 'fire_s', 'trick_s', 'secret_s'], statModifiers: { hpMult: 1.35 } },
        ],
        rewards: {
          gold: { min: 150, max: 200 },
          eggNestTiers: {
            tier1: { normalEggs: 1, warmth: 5 },
            tier2: { normalEggs: 1, warmth: 8 },
            tier3: { normalEggs: 2, warmth: 10 },
          },
        },
      },
      {
        id: 'egg_t2',
        dungeonId: 'egg_nest',
        tier: 2,
        tierLabel: 'Tier II',
        name: 'รังลับใต้รากไม้โลก',
        battleMode: '1v1',
        recommendedLevel: 12,
        requiredStageId: 'stage_1_10',
        requiredStageLabel: 'ด่าน 1-10',
        ruleTag: '1v1 — 🥚 ไข่ธรรมดา 1–2 ฟอง + ลุ้น 🟡 ไข่ทอง',
        enemies: [
          { heroId: 'shadow_parasite', level: 12, stars: 2, row: 'front', col: 1, customSkills: ['dark_s', 'trick_s', 'secret_s', 'catalyst_s'], statModifiers: { hpMult: 1.45 } },
        ],
        rewards: {
          gold: { min: 220, max: 290 },
          eggNestTiers: {
            tier1: { normalEggs: 1, warmth: 6 },
            tier2: { normalEggs: 2, warmth: 10 },
            tier3: { normalEggs: 1, goldEggs: 1, warmth: 12 },
          },
        },
      },
      {
        id: 'egg_t3',
        dungeonId: 'egg_nest',
        tier: 3,
        tierLabel: 'Tier III',
        name: 'โถงรังไข่คริสตัลสมุทร',
        battleMode: '2v2',
        recommendedLevel: 20,
        requiredStageId: 'stage_2_10',
        requiredStageLabel: 'ด่าน 2-10',
        ruleTag: '2v2 — 🥚 ไข่ธรรมดา + การันตี 🟡 ไข่ทอง (ขั้น 2–3)',
        enemies: [
          { heroId: 'trench_angler', level: 20, stars: 2, row: 'front', col: 1, customSkills: ['dark_s', 'water_s', 'trick_s', 'secret_s'], statModifiers: { hpMult: 1.5 } },
          { heroId: 'gale_swarm_orb', level: 19, stars: 2, row: 'back', col: 2, customSkills: ['wind_s', 'catalyst_s', 'trick_s', 'secret_s'], statModifiers: { hpMult: 1.25 } },
        ],
        rewards: {
          gold: { min: 340, max: 440 },
          eggNestTiers: {
            tier1: { normalEggs: 2, warmth: 8 },
            tier2: { goldEggs: 1, warmth: 12 },
            tier3: { normalEggs: 1, goldEggs: 1, warmth: 15 },
          },
        },
      },
      {
        id: 'egg_t4',
        dungeonId: 'egg_nest',
        tier: 4,
        tierLabel: 'Tier IV',
        name: 'รังทองคำปล่องภูเขาไฟ',
        battleMode: '2v2',
        recommendedLevel: 28,
        requiredStageId: 'stage_3_10',
        requiredStageLabel: 'ด่าน 3-10',
        ruleTag: '2v2 — การันตี 🟡 ไข่ทอง + ลุ้น 🟣 ไข่มายา (5%)',
        enemies: [
          { heroId: 'nine_tailed_fox', level: 28, stars: 3, row: 'mid', col: 1, customSkills: ['psychic_s', 'fire_l', 'trick_s', 'catalyst_s'], statModifiers: { hpMult: 1.55 } },
          { heroId: 'cinder_bat', level: 27, stars: 3, row: 'front', col: 0, customSkills: ['dark_l', 'fire_s', 'secret_s', 'trick_s'], statModifiers: { hpMult: 1.3 } },
        ],
        rewards: {
          gold: { min: 480, max: 620 },
          eggNestTiers: {
            tier1: { normalEggs: 2, warmth: 10 },
            tier2: { goldEggs: 1, warmth: 14 },
            tier3: { goldEggs: 1, mythicEggChance: 0.05, warmth: 18 },
          },
        },
      },
      {
        id: 'egg_t5',
        dungeonId: 'egg_nest',
        tier: 5,
        tierLabel: 'Tier V',
        name: 'วิหารรังกำเนิดบรรพกาล',
        battleMode: '2v2',
        recommendedLevel: 38,
        requiredStageId: 'stage_4_10',
        requiredStageLabel: 'ด่าน 4-10',
        ruleTag: '2v2 มหาศึก — 🟡 ไข่ทอง 1–2 ฟอง + ลุ้น 🟣 ไข่มายา (10%)',
        enemies: [
          { heroId: 'soul_reaper_mantis', level: 38, stars: 4, row: 'front', col: 1, customSkills: ['dark_l', 'secret_s', 'catalyst_s', 'martial_s'], statModifiers: { hpMult: 1.65 } },
          { heroId: 'nine_tailed_fox', level: 37, stars: 4, row: 'back', col: 2, customSkills: ['psychic_s', 'fire_l', 'dark_l', 'trick_s'], statModifiers: { hpMult: 1.45 } },
        ],
        rewards: {
          gold: { min: 640, max: 820 },
          eggNestTiers: {
            tier1: { goldEggs: 1, warmth: 12 },
            tier2: { normalEggs: 1, goldEggs: 1, warmth: 16 },
            tier3: { goldEggs: 1, mythicEggChance: 0.1, warmth: 20 },
          },
        },
      },
    ],
  },

  // ============================================================================
  // 7. ทุ่งล่าเสบียงบรรพกาล (Primordial Hunting Grounds — ฟาร์มเนื้ออัปเลเวล)
  // ============================================================================
  food_hunting_ground: {
    id: 'food_hunting_ground',
    name: 'ทุ่งล่าเสบียงบรรพกาล',
    nameEn: 'Primordial Hunting Grounds',
    icon: '🥩',
    accentColor: '#ea580c',
    dailyLimit: DEFAULT_DUNGEON_DAILY_LIMIT,
    guardianName: 'นายพรานหมีผาผู้พิทักษ์เสบียง',
    guardianIcon: '🐻',
    guardianQuote: '“กองทัพต้องเดินด้วยท้อง! ล่าเสบียงเนื้อบริสุทธิ์ที่นี่เพื่อปลุกพลังเลเวลคู่หูของคุณให้ถึงขีดสุด!”',
    shortDesc: 'แหล่งฟาร์มเสบียงเนื้อสำหรับอัปเลเวลสัตว์เลี้ยงจำนวนมาก (ปลดล็อกตั้งแต่บทที่ 1)',
    dropSummary: '🥩 เสบียงเนื้อ (จำนวนมาก) + 🪙 เหรียญทอง',
    loreFragmentId: 'lore_rift_6',
    floors: [
      {
        id: 'food_t1',
        dungeonId: 'food_hunting_ground',
        tier: 1,
        tierLabel: 'Tier I',
        name: 'ชายทุ่งหญ้าอุดมสมบูรณ์',
        battleMode: '1v1',
        recommendedLevel: 5,
        requiredStageId: 'stage_1_3',
        requiredStageLabel: 'ด่าน 1-3',
        ruleTag: '1v1 — 🥩 เสบียง 500–650 + 🪙 Gold',
        enemies: [
          { heroId: 'cursed_wisp', level: 5, stars: 1, row: 'front', col: 1, customSkills: ['plant_s', 'martial_s', 'trick_s', 'defense_s'] },
        ],
        rewards: { food: { min: 500, max: 650 }, gold: { min: 130, max: 190 } },
      },
      {
        id: 'food_t2',
        dungeonId: 'food_hunting_ground',
        tier: 2,
        tierLabel: 'Tier II',
        name: 'หุบเขาล่าเนื้อป่าฝน',
        battleMode: '1v1',
        recommendedLevel: 12,
        requiredStageId: 'stage_1_10',
        requiredStageLabel: 'ด่าน 1-10',
        ruleTag: '1v1 แท็กทีม — 🥩 เสบียง 1,000–1,300 + 🪙 Gold',
        enemies: [
          { heroId: 'anomalous_rockling', level: 12, stars: 2, row: 'front', col: 1, customSkills: ['earth_s', 'defense_s', 'martial_s', 'medical_s'] },
          { heroId: 'cinder_bat', level: 11, stars: 1, row: 'mid', col: 1, customSkills: ['fire_s', 'trick_s', 'secret_s', 'catalyst_s'] },
        ],
        rewards: { food: { min: 1000, max: 1300 }, gold: { min: 220, max: 320 } },
      },
      {
        id: 'food_t3',
        dungeonId: 'food_hunting_ground',
        tier: 3,
        tierLabel: 'Tier III',
        name: 'ลำธารแห่งฝูงอสูรป่า',
        battleMode: '2v2',
        recommendedLevel: 20,
        requiredStageId: 'stage_2_10',
        requiredStageLabel: 'ด่าน 2-10',
        ruleTag: '2v2 กระดาน 3×3 — 🥩 เสบียง 1,900–2,400',
        enemies: [
          { heroId: 'trench_angler', level: 20, stars: 2, row: 'front', col: 1, customSkills: ['water_s', 'dark_s', 'martial_s', 'defense_s'] },
          { heroId: 'gale_swarm_orb', level: 19, stars: 2, row: 'back', col: 2, customSkills: ['wind_s', 'catalyst_s', 'medical_s', 'trick_s'] },
        ],
        rewards: { food: { min: 1900, max: 2400 }, gold: { min: 350, max: 480 } },
      },
      {
        id: 'food_t4',
        dungeonId: 'food_hunting_ground',
        tier: 4,
        tierLabel: 'Tier IV',
        name: 'ยอดผานักล่าแห่งพงไพร',
        battleMode: '2v2',
        recommendedLevel: 30,
        requiredStageId: 'stage_3_10',
        requiredStageLabel: 'ด่าน 3-10',
        ruleTag: '2v2 ระดับสูง — 🥩 เสบียง 3,300–4,200',
        enemies: [
          { heroId: 'shadow_parasite', level: 30, stars: 3, row: 'front', col: 1, customSkills: ['poison_s', 'dark_l', 'martial_s', 'trick_s'] },
          { heroId: 'cinder_bat', level: 29, stars: 3, row: 'back', col: 0, customSkills: ['fire_l', 'catalyst_s', 'secret_s', 'medical_s'] },
        ],
        rewards: { food: { min: 3300, max: 4200 }, gold: { min: 520, max: 680 } },
      },
      {
        id: 'food_t5',
        dungeonId: 'food_hunting_ground',
        tier: 5,
        tierLabel: 'Tier V',
        name: 'วิหารแห่งงานเลี้ยงบรรพกาล',
        battleMode: '2v2',
        recommendedLevel: 42,
        requiredStageId: 'stage_4_10',
        requiredStageLabel: 'ด่าน 4-10',
        ruleTag: '2v2 มหาศึก — 🥩 เสบียง 5,400–6,800',
        enemies: [
          { heroId: 'soul_reaper_mantis', level: 42, stars: 4, row: 'front', col: 1, customSkills: ['plant_l', 'dark_l', 'martial_s', 'secret_s'] },
          { heroId: 'nine_tailed_fox', level: 41, stars: 4, row: 'back', col: 2, customSkills: ['fire_l', 'psychic_s', 'catalyst_s', 'medical_s'] },
        ],
        rewards: { food: { min: 5400, max: 6800 }, gold: { min: 750, max: 980 } },
      },
      {
        id: 'food_t6',
        dungeonId: 'food_hunting_ground',
        tier: 6,
        tierLabel: 'Tier VI',
        name: 'ทุ่งราชันย์อุดมสมบูรณ์ (Endgame)',
        battleMode: '2v2',
        recommendedLevel: 48,
        requiredStageId: 'stage_7_10',
        requiredStageLabel: 'ด่าน 7-10',
        ruleTag: '2v2 ปลายเกม — 🥩 เสบียง 8,500–10,500',
        enemies: [
          { heroId: 'soul_reaper_mantis', level: 48, stars: 5, row: 'front', col: 1, customSkills: ['plant_l', 'dark_l', 'martial_l', 'secret_s'] },
          { heroId: 'nine_tailed_fox', level: 47, stars: 5, row: 'back', col: 2, customSkills: ['fire_l', 'psychic_l', 'catalyst_s', 'medical_s'] },
        ],
        rewards: { food: { min: 8500, max: 10500 }, gold: { min: 1100, max: 1450 } },
      },
    ],
  },

  // ============================================================================
  // 8. คลังสมบัติจักรพรรดิทองคำ (Gilded Vault of Echoes — ฟาร์มเหรียญทอง)
  // ============================================================================
  gold_treasury: {
    id: 'gold_treasury',
    name: 'คลังสมบัติจักรพรรดิทองคำ',
    nameEn: 'Gilded Vault of Echoes',
    icon: '🪙',
    accentColor: '#eab308',
    dailyLimit: DEFAULT_DUNGEON_DAILY_LIMIT,
    guardianName: 'โกเลมผู้เฝ้าคลังทองคำ',
    guardianIcon: '🏺',
    guardianQuote: '“ขุมทรัพย์เหรียญทองนับหมื่นรอผู้กล้ามาพิชิต! นำไปใช้คราฟท์ ตีบวก สลักมนตรา และอัปเลเวลได้ดั่งใจ!”',
    shortDesc: 'แหล่งฟาร์มเหรียญทองจำนวนมากสำหรับการอัปเลเวล คราฟท์ และตีบวกเครื่องประดับ',
    dropSummary: '🪙 เหรียญทอง (จำนวนมหาศาล)',
    loreFragmentId: 'lore_rift_7',
    floors: [
      {
        id: 'gold_t1',
        dungeonId: 'gold_treasury',
        tier: 1,
        tierLabel: 'Tier I',
        name: 'ห้องนิรภัยเหรียญทองชั้นนอก',
        battleMode: '1v1',
        recommendedLevel: 5,
        requiredStageId: 'stage_1_3',
        requiredStageLabel: 'ด่าน 1-3',
        ruleTag: '1v1 — 🪙 เหรียญทอง 1,050–1,350',
        enemies: [
          { heroId: 'anomalous_rockling', level: 5, stars: 1, row: 'front', col: 1, customSkills: ['earth_s', 'defense_s', 'martial_s', 'trick_s'] },
        ],
        rewards: { gold: { min: 1050, max: 1350 } },
      },
      {
        id: 'gold_t2',
        dungeonId: 'gold_treasury',
        tier: 2,
        tierLabel: 'Tier II',
        name: 'ระเบียงหีบทองคำโบราณ',
        battleMode: '1v1',
        recommendedLevel: 12,
        requiredStageId: 'stage_1_10',
        requiredStageLabel: 'ด่าน 1-10',
        ruleTag: '1v1 แท็กทีม — 🪙 เหรียญทอง 2,000–2,600',
        enemies: [
          { heroId: 'cursed_wisp', level: 12, stars: 2, row: 'front', col: 1, customSkills: ['light_s', 'fire_s', 'trick_s', 'catalyst_s'] },
          { heroId: 'anomalous_rockling', level: 11, stars: 1, row: 'mid', col: 1, customSkills: ['earth_s', 'defense_s', 'martial_s', 'medical_s'] },
        ],
        rewards: { gold: { min: 2000, max: 2600 } },
      },
      {
        id: 'gold_t3',
        dungeonId: 'gold_treasury',
        tier: 3,
        tierLabel: 'Tier III',
        name: 'โถงราชรถทองคำสุริยัน',
        battleMode: '2v2',
        recommendedLevel: 20,
        requiredStageId: 'stage_2_10',
        requiredStageLabel: 'ด่าน 2-10',
        ruleTag: '2v2 กระดาน 3×3 — 🪙 เหรียญทอง 3,800–4,800',
        enemies: [
          { heroId: 'shadow_parasite', level: 20, stars: 2, row: 'front', col: 1, customSkills: ['dark_s', 'earth_s', 'defense_s', 'martial_s'] },
          { heroId: 'gale_swarm_orb', level: 19, stars: 2, row: 'back', col: 2, customSkills: ['lightning_s', 'catalyst_s', 'trick_s', 'secret_s'] },
        ],
        rewards: { gold: { min: 3800, max: 4800 } },
      },
      {
        id: 'gold_t4',
        dungeonId: 'gold_treasury',
        tier: 4,
        tierLabel: 'Tier IV',
        name: 'ห้องคลังมหาจักรพรรดิ',
        battleMode: '2v2',
        recommendedLevel: 30,
        requiredStageId: 'stage_3_10',
        requiredStageLabel: 'ด่าน 3-10',
        ruleTag: '2v2 ระดับสูง — 🪙 เหรียญทอง 6,600–8,400',
        enemies: [
          { heroId: 'trench_angler', level: 30, stars: 3, row: 'front', col: 1, customSkills: ['light_l', 'earth_l', 'defense_s', 'martial_s'] },
          { heroId: 'nine_tailed_fox', level: 29, stars: 3, row: 'back', col: 0, customSkills: ['fire_l', 'psychic_s', 'trick_s', 'catalyst_s'] },
        ],
        rewards: { gold: { min: 6600, max: 8400 } },
      },
      {
        id: 'gold_t5',
        dungeonId: 'gold_treasury',
        tier: 5,
        tierLabel: 'Tier V',
        name: 'บัลลังก์ขุมทรัพย์นิรันดร์',
        battleMode: '2v2',
        recommendedLevel: 42,
        requiredStageId: 'stage_4_10',
        requiredStageLabel: 'ด่าน 4-10',
        ruleTag: '2v2 มหาศึก — 🪙 เหรียญทอง 10,800–13,600',
        enemies: [
          { heroId: 'soul_reaper_mantis', level: 42, stars: 4, row: 'front', col: 1, customSkills: ['light_l', 'dark_l', 'martial_s', 'secret_s'] },
          { heroId: 'trench_angler', level: 41, stars: 4, row: 'back', col: 2, customSkills: ['earth_l', 'defense_s', 'medical_s', 'catalyst_s'] },
        ],
        rewards: { gold: { min: 10800, max: 13600 } },
      },
      {
        id: 'gold_t6',
        dungeonId: 'gold_treasury',
        tier: 6,
        tierLabel: 'Tier VI',
        name: 'คลังราชันย์สุริยันนิรันดร์ (Endgame)',
        battleMode: '2v2',
        recommendedLevel: 48,
        requiredStageId: 'stage_7_10',
        requiredStageLabel: 'ด่าน 7-10',
        ruleTag: '2v2 ปลายเกม — 🪙 เหรียญทอง 16,000–20,000',
        enemies: [
          { heroId: 'soul_reaper_mantis', level: 48, stars: 5, row: 'front', col: 1, customSkills: ['light_l', 'dark_l', 'martial_l', 'secret_s'] },
          { heroId: 'trench_angler', level: 47, stars: 5, row: 'back', col: 2, customSkills: ['earth_l', 'defense_s', 'medical_s', 'catalyst_s'] },
        ],
        rewards: { gold: { min: 16000, max: 20000 } },
      },
    ],
  },
};

export const DUNGEON_LIST: DungeonDefinition[] = [
  DUNGEONS.elemental_sanctum,
  DUNGEONS.enhance_forge,
  DUNGEONS.blueprint_vault,
  DUNGEONS.scroll_hall,
  DUNGEONS.spirit_shrine,
  DUNGEONS.egg_nest,
  DUNGEONS.food_hunting_ground,
  DUNGEONS.gold_treasury,
];

