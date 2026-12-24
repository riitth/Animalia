import elementsData from '../data/elements.json' with { type: 'json' };
import heroesData from '../data/heroes.json' with { type: 'json' };
import skillsData from '../data/skills.json' with { type: 'json' };
import enemiesData from '../data/enemies.json' with { type: 'json' };
import { codexManager, CodexBuffTotals } from './codex_manager';
import { type AnimalSize, getSizeInfo } from './pet_size';
import { type AnimalTribe, getTribeInfo, type TribeResonanceBonus } from './pet_tribe';
import {
  applyNatureStatsToFighter,
  getPetNatureDef,
  type PetNatureId,
} from './pet_nature';
import { getBattleItemDef, type BattleItemId } from './battle_items';
import {
  computeWandSkillAiMultiplier,
  getWandDef,
  getWandScaledStats,
  shouldAutoTriggerWandCommand,
  WAND_ON_CAST_MAX_HP_CAP,
  WAND_RANDOM_CC_POOL,
  WAND_CC_LABELS,
  type ActiveWandBattleState,
  type WandCommandResult,
  type WandOnCastTargetImpact,
} from './wand_manager';
import { computeEquipmentCombatModifiers, computeEquipmentSkillProcBonus, type AccessoryStats } from './equipment_manager';

export { type AnimalSize, getSizeInfo, type AnimalTribe, getTribeInfo, type PetNatureId, getPetNatureDef };

export type ElementId = string;
export type Rarity = 'B' | 'A' | 'S' | 'SS';

export interface DerivedStats {
  str: number;
  agi: number;
  sta: number;
  maxHp: number;
  maxSp: number;
  spRegen: number;
  atk: number;
  def: number;
  spd: number;
  hit: number;
  flee: number;
  cri: number;
  criDmg: number;
  ab: number;
  block: number;
}

export interface ActiveEffect {
  type: string;
  value?: number;
  stacks?: number;
  duration: number;
  sourceId?: string;
  /** ป้องกันการหักเทิร์นแรกทันทีในเทิร์นที่ผู้เล่นเพิ่งร่ายบัพให้ตนเอง */
  skipNextTurnTick?: boolean;
}

export interface FighterState {
  id: string;
  name: string;
  rarity: Rarity;
  element: ElementId;
  role: string;
  size?: AnimalSize;
  tribe?: AnimalTribe;
  level: number;
  stars: number;
  baseStats: DerivedStats;
  hp: number;
  sp: number;
  shield: number;
  /** เกราะชั่วคราวจากไม้กายสิทธิ์ (สลายเฉพาะส่วนที่เหลือเมื่อครบระยะเวลา ไม่ลบเกราะสกิลเดิม) */
  wandTempShield?: number;
  wandTempShieldTurns?: number;
  gauge: number;
  /** เกจ ATB (0–1000): เต็ม 1000 = ถึงคิวออกแอ็กชัน (แยกจาก gauge ท่าไม้ตาย) */
  atb?: number;
  /** ยอด ATB ที่ถูกลดจากสถานะผิดปกติสะสมในรอบเทิร์นนี้ (รีเซตเป็น 0 เมื่อถึงเทิร์นของตัวเอง — กันล็อกตาย) */
  atbPushbackUsedThisCycle?: number;
  /** จำนวนครั้งที่แผลเลือดไหล (Bleed on-hit) ทำงานแล้วในรอบเทิร์นนี้ (สูงสุด 2 ครั้ง/รอบ — รีเซตเมื่อถึงเทิร์นของตัวเอง) */
  bleedOnHitCountThisCycle?: number;
  skillSlots: string[];
  signatureName: string;
  signatureEffect: { type: string; value?: number; duration?: number; count?: number; chance?: number; target?: string };
  abilityId: string;
  abilityName: string;
  abilityDescription: string;
  reviveUsed: boolean;
  firstTurnDone: boolean;
  effects: ActiveEffect[];
  ccResistStacks: number;
  ccResistTurns: number;
  sigUsedCount: number;
  accessoryStats?: AccessoryStats | null;
  natureId?: PetNatureId;
  natureLevel?: number;
  abilityLevel?: number;
  natureHealShieldMult?: number;
  natureStatusChanceBonus?: number;
  heldItemId?: BattleItemId | null;
  heldItemUsed?: boolean;
  /** หากเป็น true (เช่น บอสในโหมดเนื้อเรื่อง) จะสุ่มใช้สกิลทุกเทิร์น ไม่มีการโจมตีปกติ (ยกเว้นติดใบ้ Silence) */
  alwaysCastSkill?: boolean;
  /** สแต็ค ATK +6% สูงสุด 5 ชั้น จากเซ็ต Celestial Dragon 4 ชิ้น */
  celestialDragonStacks?: number;
  /** ใช้สิทธิ์ฟื้นคืนชีพจากเซ็ต Immortal Phoenix 4 ชิ้นแล้วหรือยัง (1 ครั้ง/ศึก) */
  phoenixSetReviveUsed?: boolean;
  /** ใช้โบนัสโจมตีเทิร์นแรก +25% จากเซ็ต Storm Garuda 4 ชิ้นแล้วหรือยัง */
  stormGarudaTurn1Used?: boolean;
}

export interface TeamState {
  side: 'A' | 'B';
  fighters: FighterState[];
  activeIndex: number;
  swapCooldown: number;
  autoCastSignature: boolean;
  queuedSignature: boolean;
  queuedSwap: boolean;
}

export type AiIqTier = 1 | 2 | 3;
export type BattleStance = 'aggressive' | 'balanced' | 'defensive' | 'control';

export interface CombatOptions {
  enableSkillEffects?: boolean;
  enableSameElementBonus?: boolean;
  enableAbilities?: boolean;
  forcedElementAdvantage?: 'neutral' | 'A_adv' | 'B_adv' | 'actual';
  maxTurns?: number;
  customSkillsA?: string[][];
  customSkillsB?: string[][];
  teamALevels?: number[];
  teamAStars?: number[];
  teamBLevels?: number[];
  teamBStars?: number[];
  skillLevelsA?: Record<string, number>;
  skillLevelsB?: Record<string, number>;
  accessoryStatsA?: (AccessoryStats | null)[];
  accessoryStatsB?: (AccessoryStats | null)[];
  /** นิสัยประจำตัวของทีม A (ผู้เล่น) และทีม B (ศัตรู/บอส) */
  teamANatures?: (PetNatureId | undefined)[];
  teamANatureLevels?: (number | undefined)[];
  teamAAbilityLevels?: (number | undefined)[];
  /** ขั้นการจุติ (0..3) ของทีม A และทีม B */
  teamARebirths?: (number | undefined)[];
  teamBRebirths?: (number | undefined)[];
  /** โบนัสสเตตัสจาก LV ผู้เล่นหลัก + ฉายาที่สวมใส่ (ใช้กับทีมผู้เล่นฝั่ง A เท่านั้น) */
  playerProfileCombatBonuses?: {
    hpPct?: number;
    atkPct?: number;
    defPct?: number;
    spdPct?: number;
    criFlat?: number;
    criDmgPct?: number;
    abFlat?: number;
    blockFlat?: number;
    maxSpFlat?: number;
  };
  teamBNatures?: (PetNatureId | undefined)[];
  /** ระบุรายตัวฝั่ง B ที่ต้องสุ่มออกสกิลเสมอไม่ตีปกติ (เช่น บอสในโหมดเนื้อเรื่อง) */
  teamBAlwaysCastSkill?: boolean[];
  /** ไอเท็มยุทธภัณฑ์ที่สัตว์เลี้ยงฝั่งผู้เล่นถือเข้าสนาม (1 ช่อง/ตัว • ทำงาน 1 ครั้ง/ไฟต์) */
  teamAHeldItems?: (BattleItemId | null | undefined)[];
  /** สถานะไม้กายสิทธิ์วาทยากรของฝั่งผู้เล่นในไฟต์นี้ */
  teamAWandState?: ActiveWandBattleState | null;
  /** ระดับความฉลาด Smart Combat AI (1 = กันเสียของพื้นฐาน, 2 = อ่านเกมครึ่งระดับ, 3 = เต็มประสิทธิภาพ) */
  aiIqA?: AiIqTier;
  aiIqB?: AiIqTier;
  /** แผนการรบของทีม (Zero-sum: ย้ายน้ำหนักระหว่างสกิลบุกและสกิลตั้งรับ/ฮีล) */
  battleStanceA?: BattleStance;
  battleStanceB?: BattleStance;
  /** เปิดระบบสลับตัวอัจฉริยะในโหมด 1v1 Tag Relay */
  enableSmartSwapA?: boolean;
  enableSmartSwapB?: boolean;
  /** เปิดระบบศัตรูคลั่งในโหมดเนื้อเรื่อง (เตือนเทิร์น 25, คลั่ง ATK ×5 ตั้งแต่เทิร์น 30 — ปรับได้ในโหมดยาก) */
  enableCampaignEnrage?: boolean;
  campaignEnrageWarnTurn?: number;
  campaignEnrageTurn?: number;
  /** ระบบลำดับเทิร์น: 'atb' (Discrete ATB เกจ 0–1000, ค่าเริ่มต้น) หรือ 'round' (เรียง SPD แบบเดิม) */
  turnSystem?: 'atb' | 'round';
}

export const ATB_MAX = 1000;
/** เพดานความเร็วสูงสุดของเกม (คล้าย ASPD 193): ที่ SPD 300 ใช้เวลาเติมเกจ ATB เต็ม 100% เร็วที่สุด 2.00 วินาที */
export const SPD_MIN = 25;
export const SPD_CAP = 300;
/** เพดาน SPD ชั่วคราวเมื่อรวมบัพความเร็วระหว่างต่อสู้ (ให้ตัวที่ฐาน 300 ยังได้ประโยชน์จากบัพ SPD+ ได้ถึง +30%) */
export const SPD_BUFFED_CAP = 390;
export const ATB_MIN_CHARGE_SEC = 2.0;
/** นาฬิการอบมาตรฐานคงที่ (2.60 วินาทีจำลอง/รอบ) เพื่อไม่ให้ความเร็วของตัวละครอื่นมาหักล้างความยาวรอบหรือความเร็วของกันและกัน */
export const VIRTUAL_ROUND_SEC = 2.6;

export function clampEffectiveSpd(spd: number, maxCap = SPD_BUFFED_CAP): number {
  const safe = Number.isFinite(spd) ? spd : SPD_MIN;
  return Math.max(SPD_MIN, Math.min(maxCap, safe));
}

/**
 * คำนวณอัตราการเติมเกจ ATB อิสระต่อ 1 วินาทีจริง (ที่ความเร็วเกม 1x)
 * - ใช้เส้นโค้งแบบ Diminishing Returns: ATB_MAX × SPD / (SPD + SPD_CAP)
 * - เพดานฐาน SPD = 300 -> 500 หน่วย/วิ -> เต็ม 1000 ใน 2.00 วินาทีเป๊ะ (และบัพ SPD+ เร่งต่อได้ถึง SPD 390 ≈ 1.77 วิ)
 * - ช่วงต้นเกม/กลางเกม (SPD 100–200) ยังเติมเกจไวกระชับ (4.00 วิ → 2.50 วิ) และตอบสนองต่อบัพ/ดีบัพความเร็วชัดเจน
 */
export function computeAtbRate(effectiveSpd: number): number {
  const clamped = clampEffectiveSpd(effectiveSpd, SPD_BUFFED_CAP);
  return Math.round(((ATB_MAX * clamped) / (clamped + SPD_CAP)) * 100) / 100;
}

/** เวลาเติมเกจ ATB จาก 0% -> 100% ของตัวละครนี้ (วินาทีที่ความเร็ว 1x) */
export function computeAtbChargeSeconds(effectiveSpd: number): number {
  return ATB_MAX / computeAtbRate(effectiveSpd);
}

/**
 * ระบบลดเกจ ATB เมื่อติดสถานะผิดปกติครั้งแรก (Option A — Balanced ATB Pushback + Anti-Stunlock Guard)
 * - Hard CC (stun, freeze, sleep, stone_curse): -35% ATB
 * - Semi-CC (confusion, paralysis, root, silence): -20% ATB
 * - DoT & Stat Debuffs (poison, bleed, burn, slow, blind, vulnerable, curse, wine_mist, taunt, debuff_*): -10% ATB
 * - Anti-Stunlock Guard: จำกัดยอดลด ATB รวมจากสถานะไม่เกิน 50% ต่อ 1 รอบเทิร์นของเป้าหมาย (รีเซตเมื่อถึงเทิร์นตัวเอง)
 * - Boss: ลดผล ATB Pushback และเพดานต่อรอบลง 50%
 */
export const ATB_PUSHBACK_HARD_CC_PCT = 0.35;
export const ATB_PUSHBACK_SEMI_CC_PCT = 0.20;
export const ATB_PUSHBACK_DEBUFF_PCT = 0.10;
export const ATB_PUSHBACK_CYCLE_CAP_PCT = 0.50;
export const ATB_PUSHBACK_BOSS_MULT = 0.50;

const ATB_HARD_CC_TYPES = new Set<string>(['stun', 'freeze', 'sleep', 'stone_curse']);
const ATB_SEMI_CC_TYPES = new Set<string>(['confusion', 'paralysis', 'root', 'silence']);
const ATB_OTHER_DEBUFF_TYPES = new Set<string>([
  'poison',
  'bleed',
  'burn',
  'slow',
  'blind',
  'vulnerable',
  'curse',
  'wine_mist',
  'taunt',
  'debuff_atk',
  'debuff_def',
  'debuff_spd',
  'debuff_cri',
  'debuff_hit',
]);

export function getStatusAtbPushbackPct(effectType: string): number {
  if (ATB_HARD_CC_TYPES.has(effectType)) return ATB_PUSHBACK_HARD_CC_PCT;
  if (ATB_SEMI_CC_TYPES.has(effectType)) return ATB_PUSHBACK_SEMI_CC_PCT;
  if (ATB_OTHER_DEBUFF_TYPES.has(effectType)) return ATB_PUSHBACK_DEBUFF_PCT;
  return 0;
}

/**
 * ระบบต้านทานสถานะผิดปกติประจำธาตุ (+50% ครบทั้ง 12 ธาตุ)
 * - ลดโอกาสติดสถานะที่ตรงกับธรรมชาติของธาตุตัวเองลง 50% (ทำงานหลังภูมิคุ้มกัน 100% จาก Ability เฉพาะตัว)
 */
export const ELEMENT_STATUS_RESISTANCE_PCT = 0.50;

export const ELEMENT_STATUS_RESIST_MAP: Readonly<
  Record<string, { status: string; labelTh: string; elementLabelTh: string }>
> = {
  fire: { status: 'burn', labelTh: 'ไฟไหม้', elementLabelTh: 'ไฟ' },
  water: { status: 'burn', labelTh: 'ไฟไหม้', elementLabelTh: 'น้ำ' },
  wind: { status: 'slow', labelTh: 'ชะลอ', elementLabelTh: 'ลม' },
  earth: { status: 'stone_curse', labelTh: 'กลายเป็นหิน', elementLabelTh: 'ดิน' },
  lightning: { status: 'paralysis', labelTh: 'อัมพาต', elementLabelTh: 'สายฟ้า' },
  ice: { status: 'freeze', labelTh: 'แช่แข็ง', elementLabelTh: 'น้ำแข็ง' },
  plant: { status: 'root', labelTh: 'ตรึง', elementLabelTh: 'พืช' },
  poison: { status: 'poison', labelTh: 'พิษ', elementLabelTh: 'พิษ' },
  dark: { status: 'blind', labelTh: 'ตาบอด', elementLabelTh: 'มืด' },
  light: { status: 'curse', labelTh: 'คำสาปมรณะ', elementLabelTh: 'แสง' },
  psychic: { status: 'confusion', labelTh: 'สับสน', elementLabelTh: 'พลังจิต' },
  metal: { status: 'bleed', labelTh: 'เลือดไหล', elementLabelTh: 'โลหะ' },
};

export function rollElementStatusResistance(
  target: Pick<FighterState, 'element'>,
  effectType: string,
  rng: () => number = Math.random
): string | null {
  const entry = ELEMENT_STATUS_RESIST_MAP[target.element];
  if (!entry || entry.status !== effectType) return null;
  if (rng() < ELEMENT_STATUS_RESISTANCE_PCT) {
    return `🛡️ ต้านทานธาตุ [${entry.elementLabelTh}]: ต้านทาน${entry.labelTh}สำเร็จ (50%)!`;
  }
  return null;
}

export function applyStatusAtbPushback(
  target: FighterState,
  effectType: string,
  isBoss = false
): number {
  if (target.hp <= 0) return 0;
  const basePct = getStatusAtbPushbackPct(effectType);
  if (basePct <= 0) return 0;
  const mult = isBoss ? ATB_PUSHBACK_BOSS_MULT : 1;
  const cycleCap = Math.round(ATB_MAX * ATB_PUSHBACK_CYCLE_CAP_PCT * mult);
  const used = target.atbPushbackUsedThisCycle ?? 0;
  const remainingCap = Math.max(0, cycleCap - used);
  if (remainingCap <= 0) return 0;

  const rawPush = Math.round(ATB_MAX * basePct * mult);
  const cappedPush = Math.min(rawPush, remainingCap);
  const currentAtb = target.atb ?? 0;
  const actualPush = Math.min(currentAtb, cappedPush);
  if (actualPush <= 0) return 0;

  target.atb = Math.max(0, currentAtb - actualPush);
  target.atbPushbackUsedThisCycle = used + actualPush;
  return actualPush;
}

export const CAMPAIGN_ENRAGE_WARN_TURN = 25;
export const CAMPAIGN_ENRAGE_TURN = 30;
export const CAMPAIGN_ENRAGE_ATK_MULT = 5;

export interface FighterSnapshot {
  id: string;
  name: string;
  rarity: Rarity;
  element: ElementId;
  role: string;
  size?: AnimalSize;
  tribe?: AnimalTribe;
  level?: number;
  stars?: number;
  hp: number;
  maxHp: number;
  sp: number;
  maxSp: number;
  shield: number;
  gauge: number;
  atb?: number;
  effects: ActiveEffect[];
  reviveUsed: boolean;
}

export interface TeamSnapshot {
  side: 'A' | 'B';
  activeIndex: number;
  swapCooldown: number;
  fighters: FighterSnapshot[];
  tribeResonance?: TribeResonanceBonus | null;
}

export interface TurnEvent {
  turn: number;
  actorSide: 'A' | 'B';
  actorName: string;
  targetName: string;
  actionType: 'normal' | 'skill' | 'signature' | 'swap' | 'status' | 'skip' | 'ko_swap' | 'ability';
  actionName: string;
  skillId?: string;
  skillElement?: string;
  skillTier?: string;
  targetScope?: 'single_enemy' | 'front_enemies' | 'front_mid_enemies' | 'all_enemies' | 'all_allies' | 'self';
  targetHits?: Array<{
    targetName: string;
    damage: number;
    isCrit: boolean;
    isMiss: boolean;
    isBlocked?: boolean;
    isArmorBreak?: boolean;
    elementMult?: number;
    isTankCover?: boolean;
    isSplash?: boolean;
  }>;
  damage: number;
  healed: number;
  defenderHeals?: Array<{ targetName: string; healed: number; label?: string }>;
  shieldGained: number;
  spCost?: number;
  spChanged?: number;
  isCrit: boolean;
  isMiss: boolean;
  isBlocked?: boolean;
  isArmorBreak?: boolean;
  elementMult: number;
  appliedEffects: string[];
  message: string;
  /** ลำดับสล็อตของตัวละครที่ออกแอ็กชัน (0..2) ใช้จับคู่กล่องตัวละครใน 2v2/3v3 อย่างแม่นยำแม้มีมอนสเตอร์ชนิดซ้ำกัน */
  actorSlot?: number;
  /** ค่าเกจ ATB (0–1000) ของนักสู้ทุกคนก่อนเริ่มนับเวลาเติมเกจของเทิร์นนี้ (ใช้เลื่อนหลอดแบบเรียลไทม์จากค่าจริง) */
  atbStart?: {
    teamA: number[];
    teamB: number[];
  };
  /** ค่าเกจ ATB (0–1000) ของนักสู้ทุกคน ณ วินาทีที่เจ้าของเทิร์นเติมเกจเต็ม 1000 ก่อนเริ่มออกแอ็กชัน (ใช้ให้ UI วิ่งเติมแล้วหยุดรอจังหวะโจมตี) */
  preActionAtb?: {
    teamA: number[];
    teamB: number[];
  };
  /** ระยะเวลาเติมเกจ ATB จริง (วินาทีที่ความเร็ว 1x) ก่อนตัวละครนี้จะเต็ม 100% เพื่อใช้ซิงค์แอนิเมชันหลอด ATB ตามเวลาจริง */
  atbWaitSec?: number;
  snapshot?: {
    teamA: TeamSnapshot;
    teamB: TeamSnapshot;
    winner: 'A' | 'B' | 'draw' | null;
  };
}

const ELEMENT_MAP = new Map(elementsData.elements.map(e => [e.id, e]));
const HERO_MAP = new Map([...heroesData.heroes, ...enemiesData.enemies].map(h => [h.id, h]));
const SKILL_MAP = new Map(skillsData.skills.map(s => [s.id, s]));

export function getAllHeroes() {
  return heroesData.heroes;
}

export function getAllEnemies() {
  return enemiesData.enemies;
}

export function getAllSkills() {
  return skillsData.skills;
}

export function getAllElements() {
  return elementsData.elements;
}

export function getSignatureConfig(rarity: Rarity) {
  return heroesData.signatureByClass[rarity];
}

export function getSkillSpCost(tier?: string, skillId?: string): number {
  if (skillId && SKILL_MAP.has(skillId)) {
    const sk = SKILL_MAP.get(skillId) as { spCost?: number };
    if (sk?.spCost !== undefined) return sk.spCost;
  }
  const costs = (skillsData.statusRules as { spCosts?: Record<string, number> }).spCosts ?? { S: 20, M: 35, L: 55 };
  if (!tier) return 0;
  return costs[tier] ?? 20;
}

/** เส้นโค้งตัวคูณสเตตัสตามเลเวล (Lv.1–200) และการจุติ 5 ขั้น (✦0–✦5) */
export const REBIRTH_STAT_CURVE: Readonly<Record<number, { lv1Mult: number; lv50Mult: number; lv100Mult?: number }>> = {
  0: { lv1Mult: 1.00, lv50Mult: 1.98 },
  1: { lv1Mult: 1.35, lv50Mult: 2.28 },
  2: { lv1Mult: 1.55, lv50Mult: 2.57 },
  3: { lv1Mult: 1.75, lv50Mult: 2.87 },
  4: { lv1Mult: 1.95, lv50Mult: 3.17 },
  5: { lv1Mult: 2.15, lv50Mult: 3.47, lv100Mult: 4.16 },
};

export function getLevelAndRebirthStatMultiplier(level: number, rebirthCount = 0): number {
  const clampedRebirth = Math.max(0, Math.min(5, Math.floor(rebirthCount || 0)));
  const clampedLv = Math.max(1, level);
  if (clampedRebirth === 0) {
    if (clampedLv <= 50) {
      return 1 + (clampedLv - 1) * 0.02;
    }
    // ตั้งแต่ Lv.51–140 (★1–★5) ขยายตัวคูณต่อเนื่องอย่างนุ่มนวล (+0.012/เลเวล: Lv.100 = 2.58, Lv.140 = 3.06)
    return 1.98 + (clampedLv - 50) * 0.012;
  }
  const curve = REBIRTH_STAT_CURVE[clampedRebirth] || REBIRTH_STAT_CURVE[0];
  if (clampedLv <= 50) {
    const perLv = (curve.lv50Mult - curve.lv1Mult) / 49;
    return curve.lv1Mult + (clampedLv - 1) * perLv;
  }
  const lv100 = curve.lv100Mult ?? (curve.lv50Mult + 0.69);
  if (clampedLv <= 100) {
    const perLvHigh = (lv100 - curve.lv50Mult) / 50;
    return curve.lv50Mult + (clampedLv - 50) * perLvHigh;
  }
  // ตั้งแต่ Lv.101–200 ขยายตัวคูณต่อเนื่องอย่างนุ่มนวล (+0.011/เลเวล: ✦5 Lv.200 = 5.26)
  return lv100 + (clampedLv - 100) * 0.011;
}

export function computeHeroStats(
  heroId: string,
  level = 1,
  stars = 1,
  applyCodexBuffs = true,
  accessoryStats?: AccessoryStats | null,
  rebirthCount = 0
): DerivedStats {
  const h = HERO_MAP.get(heroId);
  if (!h) throw new Error(`Unknown hero: ${heroId}`);
  const C = heroesData.statFormula as typeof heroesData.statFormula & {
    spBase?: number;
    spPerSTA?: number;
    spRegenFlat?: number;
    spRegenPctPerTurn?: number;
  };
  const budget = heroesData.classBudgets[h.rarity as Rarity];
  const shares = heroesData.archetypeShares[h.archetype as keyof typeof heroesData.archetypeShares];
  const [str, agi, sta] = shares ? shares.map(s => s * budget) : [h.str, h.agi, h.sta];
  const mults = (h as { customMultipliers?: { hp?: number; atk?: number; def?: number } }).customMultipliers || {};
  const maxSp = Math.round((C.spBase ?? 70) + sta * (C.spPerSTA ?? 0.8));
  const spRegen = C.spRegenFlat ?? (C.spRegenPctPerTurn ? Math.round(maxSp * C.spRegenPctPerTurn) : 6);

  // การคูณสเตตัสจากการพัฒนา (Progression: Level + Stars)
  // ปรับสมดุลการปลุกพลังดาว (แนวทาง A): ★1=1.00 | ★2=1.08 (+8%) | ★3=1.18 (+18%) | ★4=1.32 (+32%) | ★5=1.50 (+50%)
  const clampedStars = Math.max(1, Math.min(5, Math.floor(stars)));
  const lvlMult = getLevelAndRebirthStatMultiplier(level, rebirthCount);
  const starMult =
    clampedStars === 2
      ? 1.08
      : clampedStars === 3
      ? 1.18
      : clampedStars === 4
      ? 1.32
      : clampedStars === 5
      ? 1.50
      : 1.0;
  const progMult = lvlMult * starMult;

  // โบนัสค่ารองจากการปลุกพลังดาว (Max SP, SPD, CRI, Block, HIT, FLEE) เพื่อให้การอัปดาวคุ้มค่าชัดเจนทุกระดับ
  const starSecondaryBonusTable: Record<
    number,
    { maxSp: number; spd: number; cri: number; block: number; hit: number; flee: number }
  > = {
    1: { maxSp: 0, spd: 0, cri: 0, block: 0, hit: 0, flee: 0 },
    2: { maxSp: 5, spd: 1, cri: 1, block: 1, hit: 1, flee: 1 },
    3: { maxSp: 10, spd: 2, cri: 2, block: 2, hit: 2, flee: 2 },
    4: { maxSp: 15, spd: 3, cri: 3, block: 3, hit: 3, flee: 3 },
    5: { maxSp: 25, spd: 5, cri: 5, block: 5, hit: 5, flee: 5 },
  };
  const starSec = starSecondaryBonusTable[clampedStars] || starSecondaryBonusTable[1];

  // โบนัสสเตตัสจากสมุดสะสมสัตว์เลี้ยง (Codex Buffs - มีเพดานควบคุมไม่ให้เฟ้อ)
  const codex = applyCodexBuffs ? codexManager.getActiveCodexBuffs() : null;
  const codexHpPct = codex ? codex.hpPct : 0;
  const codexAtkPct = codex ? codex.atkPct : 0;
  const codexDefPct = codex ? codex.defPct : 0;
  const codexCriBonus = codex ? codex.criBonus : 0;
  const codexBlockBonus = codex ? codex.blockBonus : 0;
  const codexMaxSpBonus = codex ? codex.maxSpBonus : 0;

  // โบนัสสเตตัสจากเครื่องประดับ (Pet Accessories: 4 ช่อง + Set Bonuses)
  const safeAcc = (val?: number): number => (typeof val === 'number' && Number.isFinite(val) ? val : 0);
  const accHp = safeAcc(accessoryStats?.maxHp);
  const accSp = safeAcc(accessoryStats?.maxSp);
  const accAtk = safeAcc(accessoryStats?.atk);
  const accDef = safeAcc(accessoryStats?.def);
  const accSpd = safeAcc(accessoryStats?.spd);
  const accHit = safeAcc(accessoryStats?.hit);
  const accFlee = safeAcc(accessoryStats?.flee);
  const accCri = safeAcc(accessoryStats?.cri);
  // accessoryStats.criDmg เก็บเป็นหน่วย % (เช่น 20 = +20%) จึงต้องหาร 100 ก่อนรวมกับ DerivedStats.criDmg (หน่วยตัวคูณ เช่น 1.4 = 140%)
  const accCriDmg = Math.max(0, safeAcc(accessoryStats?.criDmg)) / 100;
  const accAb = safeAcc(accessoryStats?.armorBreak);
  const accBlock = safeAcc(accessoryStats?.block);

  return {
    str: Math.round(str * progMult),
    agi: Math.round(agi * (1 + (progMult - 1) * 0.5)),
    sta: Math.round(sta * progMult),
    maxHp: Math.max(1, Math.round((C.hpBase + sta * C.hpPerSTA) * (mults.hp ?? 1) * progMult * (1 + codexHpPct)) + accHp),
    maxSp: Math.max(0, maxSp + starSec.maxSp + codexMaxSpBonus + accSp),
    spRegen,
    atk: Math.max(1, Math.round((str * C.atkPerSTR) * (mults.atk ?? 1) * progMult * (1 + codexAtkPct)) + accAtk),
    def: Math.max(0, Math.round((10 + sta * C.defPerSTA) * (mults.def ?? 1) * progMult * (1 + codexDefPct)) + accDef),
    spd: Math.max(10, C.spdBase + agi * C.spdPerAGI * (1 + (progMult - 1) * 0.25) + starSec.spd + accSpd),
    hit: Math.max(0, C.hitBase + agi * C.hitPerAGI + starSec.hit + accHit),
    flee: agi * C.fleePerAGI + starSec.flee + accFlee,
    cri: Math.max(0, Math.min(C.criCap, C.criBase + agi * C.criPerAGI + starSec.cri + codexCriBonus + accCri)),
    criDmg: Math.max(1.0, Number((C.criDmgBase + str * C.criDmgPerSTR + accCriDmg).toFixed(4))),
    ab: Math.max(0, Math.min(C.abCap, str * C.abPerSTR + accAb)),
    block: Math.max(0, Math.min((C as { blockCap?: number }).blockCap ?? 60, sta * C.blockPerSTA + starSec.block + codexBlockBonus + accBlock)),
  };
}

export const MAX_SKILLS_PER_BRANCH = 2;

export function getSkillBranch(skillId: string): string {
  const sk = SKILL_MAP.get(skillId) as { id: string; element: string; branch?: string } | undefined;
  if (!sk) return 'unknown';
  if (sk.branch) return sk.branch;
  if (sk.element !== 'neutral') return sk.element;
  if (skillId.startsWith('martial_')) return 'martial';
  if (skillId.startsWith('medical_')) return 'medical';
  if (skillId.startsWith('trick_')) return 'trick';
  if (skillId.startsWith('catalyst_')) return 'catalyst';
  if (skillId.startsWith('secret_')) return 'secret';
  if (skillId.startsWith('defense_')) return 'defense';
  return sk.element;
}

export function validateSkillLoadout(skillIds: string[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const seenSkills = new Set<string>();
  const branchCounts = new Map<string, number>();

  for (const id of skillIds) {
    if (!SKILL_MAP.has(id)) {
      errors.push(`ไม่พบสกิลรหัส ${id}`);
      continue;
    }
    if (seenSkills.has(id)) {
      errors.push(`ห้ามใส่สกิลซ้ำกัน (${id})`);
    }
    seenSkills.add(id);

    const branch = getSkillBranch(id);
    const count = (branchCounts.get(branch) ?? 0) + 1;
    branchCounts.set(branch, count);
    if (count > MAX_SKILLS_PER_BRANCH) {
      errors.push(`แต่ละธาตุ/สายสามารถสวมใส่ได้ไม่เกิน ${MAX_SKILLS_PER_BRANCH} ท่า (${branch})`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function isOffElementAoeOrHighTierSkill(heroElement: string, skillId: string): boolean {
  if (!heroElement || !skillId) return false;
  const sk = SKILL_MAP.get(skillId);
  if (!sk || !sk.element || sk.element === 'neutral' || sk.element === heroElement) return false;
  const isAoe =
    skillId.endsWith('_aoe') ||
    (sk.tier as string) === 'AOE' ||
    sk.targetScope === 'all_enemies' ||
    sk.targetScope === 'front_enemies' ||
    sk.targetScope === 'all_allies';
  return isAoe || sk.tier === 'L';
}

export function sanitizeSkillLoadout(
  skillIds: string[],
  defaultSkills: string[] = [],
  fillEmptyWithDefaults = false,
  heroElement?: string
): string[] {
  const result: string[] = [];
  const usedIds = new Set<string>();
  const branchCounts = new Map<string, number>();

  const canEquip = (id: string): boolean => {
    if (!id || !SKILL_MAP.has(id) || usedIds.has(id)) return false;
    if (heroElement && isOffElementAoeOrHighTierSkill(heroElement, id)) return false;
    const b = getSkillBranch(id);
    return (branchCounts.get(b) ?? 0) < MAX_SKILLS_PER_BRANCH;
  };

  const addSkill = (id: string) => {
    result.push(id);
    usedIds.add(id);
    const b = getSkillBranch(id);
    branchCounts.set(b, (branchCounts.get(b) ?? 0) + 1);
  };

  for (const id of skillIds.slice(0, 4)) {
    if (canEquip(id)) {
      addSkill(id);
    } else if (fillEmptyWithDefaults) {
      const fallback =
        defaultSkills.find(d => canEquip(d)) ??
        skillsData.skills.find(s => canEquip(s.id))?.id;
      if (fallback) addSkill(fallback);
    }
  }

  if (fillEmptyWithDefaults) {
    while (result.length < 4) {
      const fallback =
        defaultSkills.find(d => canEquip(d)) ??
        skillsData.skills.find(s => canEquip(s.id))?.id;
      if (!fallback) break;
      addSkill(fallback);
    }
  }

  return result;
}

export function createFighter(
  heroId: string,
  customSkills?: string[],
  level = 1,
  stars = 1,
  accessoryStats?: AccessoryStats | null,
  natureId?: PetNatureId | null,
  natureLevel = 1,
  abilityLevel = 0,
  rebirthCount = 0
): FighterState {
  const h = HERO_MAP.get(heroId);
  if (!h) throw new Error(`Unknown hero: ${heroId}`);
  const baseStats = computeHeroStats(heroId, level, stars, true, accessoryStats, rebirthCount);
  const sigCfg = heroesData.signatureByClass[h.rarity as Rarity];
  
  // หากมี customSkills ให้ใช้สกิลที่ผู้เล่นหรือด่านติดตั้งไว้ตามจริง (ไม่บังคับเติม defaultSkills จนครบ 4)
  // หากไม่มี customSkills (undefined) ให้ใช้ defaultSkills ของตัวละคร
  const hasCustom = customSkills !== undefined;
  const rawSkills = hasCustom ? customSkills : h.defaultSkills;
  let validSkills = sanitizeSkillLoadout(rawSkills, hasCustom ? [] : h.defaultSkills, !hasCustom, h.element);
  if (validSkills.length === 0 && h.defaultSkills.length > 0) {
    validSkills = sanitizeSkillLoadout([h.defaultSkills[0]], [], false, h.element);
  }

  // 4-piece Set Bonus: Zephyr Swift (+25% เกจไม้ตาย) / Storm Garuda (+35% เกจไม้ตาย)
  let startGauge = sigCfg.startGauge;
  if (accessoryStats?.activeSet4pc?.includes('zephyr_swift')) {
    startGauge = Math.min(100, startGauge + 25);
  }
  if (accessoryStats?.activeSet4pc?.includes('storm_garuda')) {
    startGauge = Math.min(100, startGauge + 35);
  }

  // 4-piece Set Bonus: Forest Guardian (กางม่านเกราะป้องกัน 25% Max HP นาน 2 เทิร์น)
  let initialShield = 0;
  const initialEffects: ActiveEffect[] = (h.ability?.id === 'rebirth_ashes' || h.id === 'phoenix') ? [{ type: 'fire_skin', duration: 9999 }] : [];
  if (accessoryStats?.activeSet4pc?.includes('forest_guardian')) {
    const fgShield = Math.round(baseStats.maxHp * 0.25);
    initialShield = fgShield;
    initialEffects.push({ type: 'shield', value: 0.25, duration: 2 });
  }

  const fighter: FighterState = {
    id: h.id,
    name: h.name,
    rarity: h.rarity as Rarity,
    element: h.element,
    role: h.role,
    size: (h as any).size || 'M',
    tribe: getTribeInfo((h as any).tribe).tribe,
    level: Math.max(1, Math.round(level)),
    stars: Math.max(1, Math.min(5, Math.round(stars))),
    baseStats,
    hp: baseStats.maxHp,
    sp: baseStats.maxSp,
    shield: initialShield,
    gauge: startGauge,
    skillSlots: validSkills,
    signatureName: h.signatureName,
    signatureEffect: h.signatureEffect,
    abilityId: h.ability?.id ?? '',
    abilityName: h.ability?.name ?? '',
    abilityDescription: h.ability?.description ?? '',
    reviveUsed: false,
    firstTurnDone: false,
    effects: initialEffects,
    ccResistStacks: 0,
    ccResistTurns: 0,
    sigUsedCount: 0,
    accessoryStats: accessoryStats ?? null,
  };

  fighter.abilityLevel = Math.max(0, Math.min(5, Math.floor(abilityLevel || 0)));

  if (natureId) {
    applyNatureStatsToFighter(fighter, natureId, natureLevel);
    if (accessoryStats?.activeSet4pc?.includes('forest_guardian')) {
      fighter.shield = Math.round(fighter.baseStats.maxHp * 0.25);
    }
  } else {
    fighter.natureLevel = 1;
    fighter.natureHealShieldMult = 1;
    fighter.natureStatusChanceBonus = 0;
  }

  // 4-piece Set Bonuses: Sacred Lotus (+20% Heal/Shield), Immortal Phoenix (+25% Heal/Shield), Venomous Oracle (+20% Status Chance)
  if (accessoryStats?.activeSet4pc?.includes('sacred_lotus')) {
    fighter.natureHealShieldMult = (fighter.natureHealShieldMult ?? 1) * 1.20;
  }
  if (accessoryStats?.activeSet4pc?.includes('immortal_phoenix')) {
    fighter.natureHealShieldMult = (fighter.natureHealShieldMult ?? 1) * 1.25;
  }
  if (accessoryStats?.activeSet4pc?.includes('venomous_oracle')) {
    fighter.natureStatusChanceBonus = (fighter.natureStatusChanceBonus ?? 0) + 0.20;
  }

  return fighter;
}

export function getElementMultiplier(
  attElem: ElementId,
  defElem: ElementId,
  attSide: 'A' | 'B',
  mode: CombatOptions['forcedElementAdvantage'] = 'actual'
): number {
  const M = elementsData.multipliers;
  if (mode === 'neutral') return M.neutral;
  if (mode === 'A_adv') return attSide === 'A' ? M.advantage : M.disadvantage;
  if (mode === 'B_adv') return attSide === 'B' ? M.advantage : M.disadvantage;
  const el = ELEMENT_MAP.get(attElem);
  if (!el) return M.neutral;
  if (el.strongAgainst.includes(defElem)) return M.advantage;
  if (el.weakAgainst.includes(defElem)) return M.disadvantage;
  return M.neutral;
}

export function getEffectiveElement(f: FighterState): ElementId {
  if (hasStatus(f, 'freeze')) return 'ice';
  if (hasStatus(f, 'stone_curse')) return 'earth';
  return f.element;
}

export function applyPlayerProfileCombatBonusesToFighter(
  fighter: FighterState,
  bonuses?: CombatOptions['playerProfileCombatBonuses']
): void {
  if (!bonuses) return;
  if (bonuses.hpPct) {
    fighter.baseStats.maxHp = Math.max(1, Math.round(fighter.baseStats.maxHp * (1 + bonuses.hpPct)));
    fighter.hp = fighter.baseStats.maxHp;
  }
  if (bonuses.atkPct) {
    fighter.baseStats.atk = Math.max(1, Math.round(fighter.baseStats.atk * (1 + bonuses.atkPct)));
  }
  if (bonuses.defPct) {
    fighter.baseStats.def = Math.max(1, Math.round(fighter.baseStats.def * (1 + bonuses.defPct)));
  }
  if (bonuses.spdPct) {
    fighter.baseStats.spd = Math.max(1, Math.round(fighter.baseStats.spd * (1 + bonuses.spdPct)));
  }
  if (bonuses.criFlat) {
    fighter.baseStats.cri += bonuses.criFlat;
  }
  if (bonuses.criDmgPct) {
    fighter.baseStats.criDmg += bonuses.criDmgPct;
  }
  if (bonuses.abFlat) {
    fighter.baseStats.ab += bonuses.abFlat;
  }
  if (bonuses.blockFlat) {
    fighter.baseStats.block += bonuses.blockFlat;
  }
  if (bonuses.maxSpFlat) {
    fighter.baseStats.maxSp += bonuses.maxSpFlat;
    fighter.sp = fighter.baseStats.maxSp;
  }
}

export function getAbilityPotencyMult(f: Pick<FighterState, 'abilityLevel'>): number {
  const lv = Math.max(0, Math.min(5, Math.floor(f.abilityLevel || 0)));
  return 1 + lv * 0.06; // Lv.0..5 => 1.00 .. 1.30 (+30% สูงสุด)
}

export function getEffectiveStats(f: FighterState, enableAbilities = true): DerivedStats {
  const s = { ...f.baseStats };
  const preAbility = { ...s };
  if (enableAbilities) {
    if (f.abilityId === 'thunder_sprint') s.spd += 8;
    if (f.abilityId === 'supersonic_dive') s.spd += 6;
    if (f.abilityId === 'iron_scale_curl') s.block += 8;
    if (f.abilityId === 'fire_chitin_shell') s.block += 12;
    if (f.abilityId === 'aerobatic_hover') s.flee += 15;
    if (f.abilityId === 'blazing_reflexes') { s.flee += 8; s.cri += 5; }
    if (f.abilityId === 'monkey_acrobat') s.spd += 8;
    if (f.abilityId === 'bullet_stinger') s.ab += 15;
    if (f.abilityId === 'iron_crab_pincer') s.block += 10;
    if (f.abilityId === 'glide_wave') { s.flee += 8; s.spd += 6; }
    if (f.abilityId === 'death_roll_jaw') s.ab += 12;
    if (f.abilityId === 'piercing_bill') s.ab += 15;
    if (f.abilityId === 'apex_pod_hunter') { s.cri += 10; s.spd += 8; }
    if (f.abilityId === 'stand_against_gale') s.block += 10;
    if (f.abilityId === 'woodpecker_drill_beak') s.ab += 15;
    if (f.abilityId === 'shockwave_double_kick') s.atk = Math.round(s.atk * 1.08);
    if (f.abilityId === 'cassowary_dagger_claw') s.ab += 15;
    if (f.abilityId === 'cheetah_sprint_burst') { s.spd += 10; s.flee += 8; }
    if (f.abilityId === 'claw_break_stone') s.ab += 15;
    if (f.abilityId === 'gorilla_ground_slam') s.atk = Math.round(s.atk * 1.08);
    if (f.abilityId === 'burrow_ambush') { s.flee += 8; s.spd += 6; }
    if (f.abilityId === 'cliff_stalker') { s.spd += 10; s.flee += 8; }
    if (f.abilityId === 'sand_dragon_ambush') { s.cri += 10; s.spd += 8; }
    if (f.abilityId === 'ancient_forest_hide') s.block += 12;
    if (f.abilityId === 'titan_antler_charge') s.atk = Math.round(s.atk * 1.08);
    if (f.abilityId === 'foliage_cloak') { s.flee += 8; s.spd += 6; }
    if (f.abilityId === 'bush_ambush') { s.spd += 10; s.flee += 8; }
    if (f.abilityId === 'canopy_shadow_fang') { s.cri += 10; s.spd += 8; }
    if (f.abilityId === 'thousand_leg_fang') s.ab += 15;
    if (f.abilityId === 'osteoderm_toxic_armor') s.block += 12;
    if (f.abilityId === 'hourglass_ambush') { s.spd += 10; s.flee += 8; }
    if (f.abilityId === 'deathstalker_stinger') { s.ab += 15; s.cri += 10; }
    if (f.abilityId === 'ice_floe_hunter') s.ab += 15;
    if (f.abilityId === 'frozen_bone_crusher') s.atk = Math.round(s.atk * 1.08);
    if (f.abilityId === 'apex_polar_dominion') s.ab += 15;
    if (f.abilityId === 'stoat_snow_dance') { s.flee += 8; s.spd += 6; }
    if (f.abilityId === 'snowshoe_stalker') { s.spd += 10; s.flee += 8; }
    if (f.abilityId === 'ghost_of_frozen_peaks') { s.ab += 15; s.cri += 10; }
    if (f.abilityId === 'devil_bone_crusher_jaw') s.ab += 15;
    if (f.abilityId === 'carrion_hunter_gaze') s.ab += 15;
    if (f.abilityId === 'skull_piercing_fang') { s.ab += 15; s.cri += 10; }
    if (f.abilityId === 'sand_burrow_puff') s.block += 12;
    if (f.abilityId === 'sand_stealth_claw') s.ab += 15;
    if (f.abilityId === 'infrared_heat_strike') { s.hit += 15; s.ab += 15; }
    if (f.abilityId === 'golden_heavenly_steed') { s.atk = Math.round(s.atk * 1.10); s.ab += 20; }
    if (f.abilityId === 'tufted_ear_spring') { s.cri += 12; s.flee += 8; }
    if (f.abilityId === 'solar_apex_dive') { s.spd = Math.round(s.spd * 1.12); s.criDmg += 0.25; }
    if (f.abilityId === 'cape_boss_charge') s.block += 15;
    if (f.abilityId === 'cavitation_bubble_burst') s.ab += 18;
    if (f.abilityId === 'supersonic_dash_mandibles') { s.spd += 8; s.flee += 6; }
    if (f.abilityId === 'lightning_viper_strike') { s.hit += 15; s.cri += 10; }
    if (f.abilityId === 'colossal_tremor') s.ab += 15;
    if (f.abilityId === 'sky_rending_talons') {
      s.cri += 12;
      s.criDmg += 0.25;
    }
    if (f.abilityId === 'solar_piercing_crest') {
      s.hit += 15;
      s.ab += 15;
    }
    if (f.abilityId === 'xuanwu_bastion') s.block += 18;
    if (f.abilityId === 'ziz_aegis_wings') { s.flee += 15; s.block += 15; }
    if (f.abilityId === 'abominable_resilience') s.block += 20;
    if (f.abilityId === 'invulnerable_golden_pelt') s.block += 15;
    // SS Assassins base ability stat boosts
    if (f.abilityId === 'seismic_trapdoor_ambush') { s.flee += 14; s.ab += 18; }
    if (f.abilityId === 'abyssal_ink_camouflage') { s.flee += 15; s.cri += 12; }
    if (f.abilityId === 'vacuum_sickle_trinity') { s.spd += 10; s.cri += 15; }
    if (f.abilityId === 'sun_chaser_predator') { s.criDmg += 0.30; s.ab += 15; }
    if (f.abilityId === 'jungle_mirage_pounce') { s.flee += 15; s.ab += 15; }
    if (f.abilityId === 'phantom_chimera_shroud') { s.flee += 15; }
    if (f.abilityId === 'coral_fortress_shell') { s.block += 10; }
    if (f.abilityId === 'viscous_elastic_body') { s.block += 10; }
    if (f.abilityId === 'siren_toxin_veil') { s.flee += 10; }
    if (f.abilityId === 'barnacle_static_carapace') { s.block += 12; }
    if (f.abilityId === 'frost_spine_chill') { s.ab += 12; }
    if (f.abilityId === 'frenzy_bleed_swarm') { s.spd += 8; s.cri += 10; }
    if (f.abilityId === 'abyssal_lure_drain') { s.hit += 12; }
    if (f.abilityId === 'ember_shell_heat') { s.cri += 8; }
    if (f.abilityId === 'molten_ooze_body') { s.block += 10; }
    if (f.abilityId === 'ash_cloud_wing') { s.flee += 12; }
    if (f.abilityId === 'basalt_molten_core') { s.block += 12; }
    if (f.abilityId === 'caldera_ember_regen') { s.hit += 10; }
    if (f.abilityId === 'magma_venom_sting') { s.ab += 12; }
    if (f.abilityId === 'obsidian_ward_aura') { s.block += 10; s.hit += 10; }
    // SS Controllers base ability stat boosts
    if (f.abilityId === 'petrifying_earth_gaze') { s.hit += 15; }
    if (f.abilityId === 'abyssal_maelstrom_pull') { s.hit += 12; s.block += 10; }
    if (f.abilityId === 'celestial_gale_tempo') { s.spd += 10; s.flee += 12; }
    if (f.abilityId === 'trihead_discord_roar') { s.hit += 12; }
    if (f.abilityId === 'arctic_gale_dominion') { s.hit += 15; }
    if (f.abilityId === 'illusive_leaf_trickery') { s.flee += 12; s.hit += 12; }
    if (f.abilityId === 'venomous_bee_hive') { s.hit += 15; }
    if (f.abilityId === 'eternal_eclipse_coil') { s.hit += 12; }
    if (f.abilityId === 'sacred_bestiary_seal') { s.hit += 15; }
    // SS Supporters base ability stat boosts
    if (f.abilityId === 'eternal_scarab_carapace') { s.block += 10; }
    if (f.abilityId === 'siren_tidal_lullaby' || f.abilityId === 'sacred_amrita_spout') { s.flee += 10; }
    if (f.abilityId === 'sacred_simurgh_feathers') { s.spd += 12; }
    if (f.abilityId === 'solar_crow_guidance') { s.hit += 15; }
    if (f.abilityId === 'imperial_pixiu_ward') { s.block += 12; }
    if (f.abilityId === 'lord_of_flies_feast') { s.flee += 12; }
    // Metal element base ability stat boosts (all 20 Metal heroes)
    if (f.abilityId === 'cavitation_punch') { s.ab += 12; }
    if (f.abilityId === 'scimitar_horns') { s.ab += 15; }
    if (f.abilityId === 'serrated_rostrum') { s.ab += 18; }
    if (f.abilityId === 'gilded_metal_scales') { s.atk = Math.round(s.atk * 1.08); s.ab += 20; }
    if (f.abilityId === 'spiny_curl') { s.block += 10; }
    if (f.abilityId === 'bony_scutes') { s.block += 10; }
    if (f.abilityId === 'gilded_bristle_aegis') { s.block += 15; }
    if (f.abilityId === 'butcher_dive') { s.spd += 8; s.cri += 6; }
    if (f.abilityId === 'silver_torpedo') { s.spd += 10; s.hit += 10; }
    if (f.abilityId === 'raptor_stomp') { s.hit += 14; s.cri += 10; s.criDmg += 0.20; }
    if (f.abilityId === 'bronze_feather_volley') { s.spd += 10; s.ab += 18; s.cri += 10; }
    if (f.abilityId === 'pitfall_mandibles') { s.hit += 10; }
    if (f.abilityId === 'precision_jet') { s.hit += 15; }
    if (f.abilityId === 'statue_gaze') { s.hit += 15; s.block += 8; }
    if (f.abilityId === 'metallic_riddle_seal') { s.hit += 16; s.def = Math.round(s.def * 1.08); }
    if (f.abilityId === 'master_weaver') { s.def = Math.round(s.def * 1.06); }
    if (f.abilityId === 'fortress_engineer') { s.block += 8; }
    if (f.abilityId === 'silver_wingspan') { s.spd += 8; s.flee += 8; }
    if (f.abilityId === 'scales_of_metal_wisdom') { s.block += 12; s.hit += 12; }

    // ⚡ ขยายผลของ Ability สเตตัสตาม LV ศักยภาพพันธุกรรม (Lv.0..5 => +6% ต่อขั้น สูงสุด +30%)
    const abLv = Math.max(0, Math.min(5, Math.floor(f.abilityLevel || 0)));
    if (abLv > 0) {
      const potMult = 1 + abLv * 0.06;
      if (s.atk > preAbility.atk) s.atk = preAbility.atk + Math.round((s.atk - preAbility.atk) * potMult);
      if (s.def > preAbility.def) s.def = preAbility.def + Math.round((s.def - preAbility.def) * potMult);
      if (s.spd > preAbility.spd) s.spd = preAbility.spd + Math.round((s.spd - preAbility.spd) * potMult);
      if (s.cri > preAbility.cri) s.cri = preAbility.cri + Math.round((s.cri - preAbility.cri) * potMult);
      if (s.criDmg > preAbility.criDmg) s.criDmg = preAbility.criDmg + (s.criDmg - preAbility.criDmg) * potMult;
      if (s.flee > preAbility.flee) s.flee = preAbility.flee + Math.round((s.flee - preAbility.flee) * potMult);
      if (s.hit > preAbility.hit) s.hit = preAbility.hit + Math.round((s.hit - preAbility.hit) * potMult);
      if (s.ab > preAbility.ab) s.ab = preAbility.ab + Math.round((s.ab - preAbility.ab) * potMult);
      if (s.block > preAbility.block) s.block = preAbility.block + Math.round((s.block - preAbility.block) * potMult);
    }
  }
  let atkMult = 1, defMult = 1, spdMult = 1;
  for (const ef of f.effects) {
    const v = ef.value ?? 0;
    if (ef.type === 'buff_atk') atkMult += v;
    if (ef.type === 'spirit_orb') {
      const stacks = Math.min(4, ef.stacks ?? 1);
      atkMult += stacks * 0.05;
    }
    if (ef.type === 'debuff_atk') atkMult -= v;
    if (ef.type === 'buff_def') defMult += v;
    if (ef.type === 'debuff_def') defMult -= v;
    if (ef.type === 'buff_spd') spdMult += v;
    if (ef.type === 'debuff_spd') spdMult -= v;
    if (ef.type === 'slow') {
      spdMult -= skillsData.statusRules.slow.spdRedPct;
      s.flee -= skillsData.statusRules.slow.fleeRed;
    }
    if (ef.type === 'paralysis') {
      spdMult -= (skillsData.statusRules as any).paralysis?.spdRedPct ?? 0.25;
    }
    if (ef.type === 'blind') {
      s.hit -= skillsData.statusRules.blind.hitRed;
      s.cri -= skillsData.statusRules.blind.criRed;
    }
    if (ef.type === 'buff_cri') s.cri += v;
    if (ef.type === 'debuff_cri') s.cri -= v;
    if (ef.type === 'buff_flee') s.flee += v;
    if (ef.type === 'buff_hit') s.hit += v;
    if (ef.type === 'debuff_hit') s.hit -= v;
    if (ef.type === 'buff_ab') s.ab += v;
    if (ef.type === 'buff_block') s.block += v;
    if (ef.type === 'berserk') {
      atkMult += skillsData.statusRules.berserk.atkBonusPct;
      spdMult += skillsData.statusRules.berserk.spdBonusPct;
      defMult -= skillsData.statusRules.berserk.defRedPct;
      s.hit -= skillsData.statusRules.berserk.hitRed;
    }
    if (ef.type === 'ice_skin') {
      spdMult -= skillsData.statusRules.ice_skin.spdRedPct;
      defMult += skillsData.statusRules.ice_skin.defBonusPct;
    }
    if (ef.type === 'golden_bell_shield') {
      spdMult -= (skillsData.statusRules as any).golden_bell_shield?.spdRedPct ?? 0.30;
    }
    if (ef.type === 'iron_body') {
      const ib = (skillsData.statusRules as any).iron_body;
      defMult += ib?.defBonusPct ?? 0.50;
      spdMult -= ib?.spdRedPct ?? 0.50;
      s.cri += ib?.criBonus ?? 40;
    } else if (ef.type === 'item_buff_fury') {
      atkMult += 0.15;
      s.cri += 8;
    } else if (ef.type === 'item_buff_ironbark') {
      defMult += 0.18;
      s.block += 10;
    } else if (ef.type === 'item_buff_zephyr') {
      spdMult += 0.15;
    }
  }
  s.atk = Math.max(1, Number.isFinite(s.atk) && Number.isFinite(atkMult) ? s.atk * Math.max(0.3, atkMult) : 1);
  if (f.effects.some(e => e.type === 'campaign_enrage')) {
    s.atk = Math.max(1, s.atk * CAMPAIGN_ENRAGE_ATK_MULT);
  }
  s.def = Math.max(0, Number.isFinite(s.def) && Number.isFinite(defMult) ? s.def * Math.max(0.2, defMult) : 0);
  const preModSpd = Number.isFinite(s.spd) ? Math.min(SPD_CAP, Math.max(SPD_MIN, s.spd)) : SPD_MIN;
  const modSpd = Number.isFinite(spdMult) ? preModSpd * Math.max(0.25, spdMult) : preModSpd;
  s.spd = clampEffectiveSpd(modSpd, spdMult > 1 ? SPD_BUFFED_CAP : SPD_CAP);
  if (f.effects.some(e => e.type === 'root')) s.flee = 0;
  s.hit = Math.max(0, Number.isFinite(s.hit) ? s.hit : heroesData.statFormula.hitBase);
  s.cri = Math.max(0, Math.min(80, Number.isFinite(s.cri) ? s.cri : 0));
  s.ab = Math.max(0, Math.min(70, Number.isFinite(s.ab) ? s.ab : 0));
  s.block = Math.max(0, Math.min(75, Number.isFinite(s.block) ? s.block : 0));
  s.criDmg = Math.max(1.0, Math.min(8.0, Number.isFinite(s.criDmg) ? s.criDmg : heroesData.statFormula.criDmgBase));
  return s;
}

function hasStatus(f: FighterState, type: string): boolean {
  return f.effects.some(e => e.type === type);
}

export const BLOCK_CAP_PCT: number = (heroesData.statFormula as { blockCap?: number }).blockCap ?? 60;
export const BLOCK_DAMAGE_REDUCTION_PCT: number =
  (heroesData.statFormula as { blockDmgReductionPct?: number }).blockDmgReductionPct ?? 0.35;

export interface BlockResolutionResult {
  pierce: number;
  isArmorBreak: boolean;
  blockChance: number;
  isBlocked: boolean;
  blockDmgMult: number;
}

export function canDefenderBlock(def: FighterState): boolean {
  return (
    !hasStatus(def, 'stun') &&
    !hasStatus(def, 'freeze') &&
    !hasStatus(def, 'sleep') &&
    !hasStatus(def, 'stone_curse')
  );
}

export function computeEffectiveBlockChance(attAb: number, defBlock: number): number {
  const diff = (Number.isFinite(defBlock) ? defBlock : 0) - (Number.isFinite(attAb) ? attAb : 0);
  return Math.max(0, Math.min(BLOCK_CAP_PCT, diff));
}

export function computeArmorPierce(
  attAb: number,
  defBlock: number,
  defAbilityId?: string,
  enableAbilities = true
): number {
  let pierce = Math.max(0, Math.min(0.7, ((Number.isFinite(attAb) ? attAb : 0) - (Number.isFinite(defBlock) ? defBlock : 0)) / 100));
  if (enableAbilities && defAbilityId === 'toxic_carapace_spikes') {
    pierce *= 0.60;
  }
  return pierce;
}

export function resolveBlockAndPierce(
  attAb: number,
  defBlock: number,
  options?: {
    canBlock?: boolean;
    defAbilityId?: string;
    enableAbilities?: boolean;
    roll?: number;
  }
): BlockResolutionResult {
  const canBlock = options?.canBlock ?? true;
  const pierce = computeArmorPierce(attAb, defBlock, options?.defAbilityId, options?.enableAbilities ?? true);
  const isArmorBreak = pierce >= 0.08;
  const blockChance = canBlock ? computeEffectiveBlockChance(attAb, defBlock) : 0;
  const roll = options?.roll ?? Math.random() * 100;
  const isBlocked = blockChance > 0 && roll < blockChance;
  const blockDmgMult = isBlocked ? Math.max(0, 1 - BLOCK_DAMAGE_REDUCTION_PCT) : 1;
  return {
    pierce: isBlocked ? 0 : pierce,
    isArmorBreak: isBlocked ? false : isArmorBreak,
    blockChance,
    isBlocked,
    blockDmgMult,
  };
}

export function applyOnBlockAbilities(
  att: FighterState,
  def: FighterState,
  attStats: DerivedStats,
  defStats: DerivedStats,
  appliedEffects: string[],
  hooks: {
    applyEffect: (
      target: FighterState,
      ef: { type: string; value?: number; duration?: number; stacks?: number },
      enableAbilities?: boolean
    ) => string | null;
    applyCounterDamage: (target: FighterState, rawDamage: number) => void;
  }
): void {
  const K = heroesData.statFormula.defConstantK;
  if (def.abilityId === 'xuanwu_bastion' && Math.random() < 0.60) {
    const pRes = hooks.applyEffect(att, { type: 'stone_curse', duration: 1 }, true);
    if (pRes) {
      const resisted = pRes.includes('ต้านทาน') || pRes.includes('ภูมิคุ้มกัน') || pRes.includes('ป้องกัน');
      appliedEffects.push(
        resisted
          ? `${def.name} [${def.abilityName}] สาปหิน → ${att.name} ${pRes}`
          : `${def.name} [${def.abilityName}] (60%) บล็อกสำเร็จสาป ${att.name} กลายเป็นหิน 1 เทิร์น!`
      );
    }
  }
  if (def.abilityId === 'abominable_resilience' && Math.random() < 0.50) {
    const fRes = hooks.applyEffect(att, { type: 'freeze', duration: 1 }, true);
    if (fRes) {
      const resisted = fRes.includes('ต้านทาน') || fRes.includes('ภูมิคุ้มกัน') || fRes.includes('ป้องกัน');
      appliedEffects.push(
        resisted
          ? `${def.name} [${def.abilityName}] ไอเย็นแช่แข็ง → ${att.name} ${fRes}`
          : `${def.name} [${def.abilityName}] (50%) บล็อกสำเร็จปลดปล่อยไอเย็นแช่แข็ง ${att.name} 1 เทิร์น!`
      );
    }
  }
  if (def.abilityId === 'toxic_carapace_spikes') {
    const poiRes = hooks.applyEffect(att, { type: 'poison', stacks: 1, duration: 3 }, true);
    if (poiRes) appliedEffects.push(`${def.name} [${def.abilityName}] บล็อกสำเร็จละอองพิษเกาะกุม ${att.name}!`);
  }
  if (def.abilityId === 'fire_chitin_shell' && Math.random() < 0.65) {
    const bRes = hooks.applyEffect(att, { type: 'burn', duration: 2 }, true);
    if (bRes) appliedEffects.push(`${def.name} [${def.abilityName}] (65%) บล็อกสำเร็จสะท้อนเผาไหม้ใส่ ${att.name}`);
  }
  if (def.abilityId === 'iron_crab_pincer' && Math.random() < 0.60) {
    const cDmg = Math.max(1, defStats.atk * 0.35 * (K / (K + attStats.def)) * (0.95 + Math.random() * 0.1));
    hooks.applyCounterDamage(att, cDmg);
    appliedEffects.push(`${def.name} [${def.abilityName}] (60%) บล็อกสำเร็จหนีบสวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name}`);
  }
  if (def.abilityId === 'stand_against_gale' && Math.random() < 0.60) {
    hooks.applyEffect(def, { type: 'buff_def', value: 0.20, duration: 2 }, true);
    appliedEffects.push(`${def.name} [${def.abilityName}] (60%) บล็อกสำเร็จได้รับบัฟ DEF+20%`);
  }
  if (def.abilityId === 'ancient_forest_hide' && Math.random() < 0.60) {
    const h = def.baseStats.maxHp * 0.04;
    def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
    hooks.applyEffect(def, { type: 'shield', value: 0.06, duration: 2 }, true);
    appliedEffects.push(`${def.name} [${def.abilityName}] (60%) บล็อกสำเร็จ ฟื้น +${Math.round(h)} HP & เกราะ 6%`);
  }
  if (def.abilityId === 'osteoderm_toxic_armor' && Math.random() < 0.65) {
    hooks.applyEffect(att, { type: 'poison', duration: 3, stacks: 1 }, true);
    hooks.applyEffect(att, { type: 'debuff_atk', value: 0.15, duration: 2 }, true);
    appliedEffects.push(`${def.name} [${def.abilityName}] (65%) บล็อกสำเร็จแพร่พิษ & ลด ATK ${att.name} 15%`);
  }
  if (def.abilityId === 'sand_burrow_puff' && Math.random() < 0.60) {
    const h = def.baseStats.maxHp * 0.04;
    def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
    appliedEffects.push(`${def.name} [${def.abilityName}] (60%) บล็อกสำเร็จ ฟื้น +${Math.round(h)} HP`);
  }
  if (def.abilityId === 'cape_boss_charge' && Math.random() < 0.65) {
    const cDmg = Math.max(1, defStats.atk * 0.40 * (K / (K + attStats.def)) * (0.95 + Math.random() * 0.1));
    hooks.applyCounterDamage(att, cDmg);
    appliedEffects.push(`${def.name} [${def.abilityName}] (65%) บล็อกสำเร็จขวิดสายฟ้าสวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name}`);
  }
  if (def.abilityId === 'spiked_iron_carapace' && Math.random() < 0.60) {
    const cDmg = Math.max(1, defStats.atk * 0.38 * (K / (K + attStats.def)) * (0.95 + Math.random() * 0.1));
    hooks.applyCounterDamage(att, cDmg);
    appliedEffects.push(`${def.name} [${def.abilityName}] (60%) บล็อกสำเร็จกระดองหนามสวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name}`);
  }
  if (def.abilityId === 'spiny_curl' && Math.random() < 0.55) {
    const pot = getAbilityPotencyMult(def);
    const cDmg = Math.max(1, defStats.atk * 0.28 * pot * (K / (K + attStats.def)) * (0.95 + Math.random() * 0.1));
    hooks.applyCounterDamage(att, cDmg);
    appliedEffects.push(`${def.name} [${def.abilityName}] (55%) บล็อกสำเร็จสะท้อนหนามสวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name}`);
  }
}

/** ตรวจสอบภูมิคุ้มกันสถานะของสัตว์ธาตุเหล็ก (ใช้ร่วมกันทั้ง 1v1 และ 2v2/3v3) */
export function checkMetalAbilityStatusImmunity(
  target: Pick<FighterState, 'abilityId' | 'abilityName'>,
  effectType: string
): string | null {
  if (target.abilityId === 'gilded_metal_scales' && (effectType === 'poison' || effectType === 'debuff_def')) {
    return `ภูมิคุ้มกันพิษ/ลดเกราะ (${target.abilityName})`;
  }
  if (target.abilityId === 'metallic_riddle_seal' && (effectType === 'silence' || effectType === 'slow')) {
    return `ภูมิคุ้มกันใบ้/สโลว์ (${target.abilityName})`;
  }
  if (target.abilityId === 'scales_of_metal_wisdom' && (effectType === 'silence' || effectType === 'curse')) {
    return `ภูมิคุ้มกันใบ้/คำสาป (${target.abilityName})`;
  }
  return null;
}

/** ประมวลผล Ability โจมตี/ควบคุมของสัตว์ธาตุเหล็กเมื่อโจมตีโดนเป้าหมาย (ใช้ร่วมกันทั้ง 1v1 และ 2v2/3v3) */
export function applyMetalOffensiveAbilities(params: {
  att: FighterState;
  def: FighterState;
  actionType: 'normal' | 'skill' | 'signature';
  isCrit: boolean;
  enemyImmuneToStatus?: boolean;
  otherEnemies?: FighterState[];
  appliedEffects: string[];
  applyEffect: (target: FighterState, ef: { type: string; value?: number; duration?: number; stacks?: number; count?: number }, enableAbilities: boolean) => string | null;
}): number {
  const { att, def, actionType, isCrit, enemyImmuneToStatus, otherEnemies, appliedEffects, applyEffect } = params;
  const ab = att.abilityId;
  if (!ab) return 1.0;

  const pot = getAbilityPotencyMult(att);
  const canDebuff = !enemyImmuneToStatus;
  let dmgMult = 1.0;

  if (ab === 'cavitation_punch') {
    if (def.shield > 0) {
      const bonus = 0.25 * pot;
      dmgMult *= 1 + bonus;
      appliedEffects.push(`Ability [${att.abilityName}] ทลายโล่ป้องกัน ดาเมจ +${Math.round(bonus * 100)}%`);
    }
    if (canDebuff && Math.random() < 0.40) {
      const red = Math.min(0.25, Math.round(0.12 * pot * 100) / 100);
      applyEffect(def, { type: 'debuff_def', value: red, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (40%) หมัดกระแทกลด DEF ${def.name} -${Math.round(red * 100)}% (2 เทิร์น)`);
    }
  } else if (ab === 'scimitar_horns') {
    if (hasStatus(def, 'bleed')) {
      const bonus = 0.10 * pot;
      dmgMult *= 1 + bonus;
      appliedEffects.push(`Ability [${att.abilityName}] ซ้ำเติมเป้าหมายเลือดไหล ดาเมจ +${Math.round(bonus * 100)}%`);
    }
    if (canDebuff && Math.random() < 0.45) {
      applyEffect(def, { type: 'bleed', duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (45%) เขาดาบเฉือน ${def.name} ติดเลือดไหล (2 เทิร์น)`);
    }
  } else if (ab === 'serrated_rostrum') {
    if (hasStatus(def, 'bleed') || hasStatus(def, 'debuff_def')) {
      const bonus = 0.15 * pot;
      dmgMult *= 1 + bonus;
      appliedEffects.push(`Ability [${att.abilityName}] ฉีกกระชากศัตรูเลือดไหล/เกราะแตก ดาเมจ +${Math.round(bonus * 100)}%`);
    }
    if (canDebuff && Math.random() < 0.55) {
      const red = Math.min(0.28, Math.round(0.15 * pot * 100) / 100);
      applyEffect(def, { type: 'debuff_def', value: red, duration: 2 }, true);
      applyEffect(def, { type: 'bleed', duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (55%) ฟันเลื่อยลด DEF -${Math.round(red * 100)}% & ติดเลือดไหล (2 เทิร์น)`);
    }
  } else if (ab === 'gilded_metal_scales') {
    const hasDebuff = def.effects.some(e => isNegativeStatusType(e.type, e.value));
    if (def.shield > 0 || hasDebuff) {
      const bonus = 0.18 * pot;
      dmgMult *= 1 + bonus;
      appliedEffects.push(`Ability [${att.abilityName}] เจาะเกราะมังกรทองคำ ดาเมจ +${Math.round(bonus * 100)}%`);
    }
    if (canDebuff && Math.random() < 0.50) {
      const red = Math.min(0.32, Math.round(0.20 * pot * 100) / 100);
      applyEffect(def, { type: 'debuff_def', value: red, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (50%) เกล็ดทองคำทะลวงเกราะ ลด DEF ${def.name} -${Math.round(red * 100)}% (2 เทิร์น)`);
    }
  } else if (ab === 'butcher_dive') {
    if (canDebuff && Math.random() < 0.45) {
      applyEffect(def, { type: 'bleed', duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (45%) โฉบเฉือน ${def.name} ติดเลือดไหล (2 เทิร์น)`);
    }
  } else if (ab === 'silver_torpedo') {
    if (def.hp < def.baseStats.maxHp * 0.50 || hasStatus(def, 'bleed')) {
      const bonus = 0.20 * pot;
      dmgMult *= 1 + bonus;
      appliedEffects.push(`Ability [${att.abilityName}] ล่าเป้าหมายบาดเจ็บ/เลือดไหล ดาเมจ +${Math.round(bonus * 100)}%`);
    }
  } else if (ab === 'raptor_stomp') {
    if (def.hp < def.baseStats.maxHp * 0.45) {
      const bonus = 0.18 * pot;
      dmgMult *= 1 + bonus;
      appliedEffects.push(`Ability [${att.abilityName}] ปลิดชีพเป้าหมาย HP<45% ดาเมจ +${Math.round(bonus * 100)}%`);
    }
    if (isCrit) {
      const gain = Math.round(8 * pot);
      att.gauge = Math.min(100, att.gauge + gain);
      appliedEffects.push(`Ability [${att.abilityName}] คริติคอลแม่นยำ เร่งเกจไม้ตาย +${gain}`);
    }
  } else if (ab === 'bronze_feather_volley') {
    if (hasStatus(def, 'bleed')) {
      const bonus = 0.16 * pot;
      dmgMult *= 1 + bonus;
      appliedEffects.push(`Ability [${att.abilityName}] ขนสัมฤทธิ์ซ้ำแผลเลือดไหล ดาเมจ +${Math.round(bonus * 100)}%`);
    }
    if (canDebuff && Math.random() < 0.60) {
      applyEffect(def, { type: 'bleed', duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (60%) ขนเหล็กปลิดชีพสร้างเลือดไหลใส่ ${def.name} (2 เทิร์น)`);
    }
    if (canDebuff && otherEnemies && otherEnemies.length > 0 && Math.random() < 0.45) {
      const livingOthers = otherEnemies.filter(e => e.hp > 0 && e !== def);
      if (livingOthers.length > 0) {
        const splash = livingOthers[Math.floor(Math.random() * livingOthers.length)];
        applyEffect(splash, { type: 'bleed', duration: 2 }, true);
        appliedEffects.push(`Ability [${att.abilityName}] (45%) สะบัดขนเหล็กบาด ${splash.name} ติดเลือดไหล (2 เทิร์น)`);
      }
    }
  } else if (ab === 'pitfall_mandibles') {
    if (canDebuff && Math.random() < 0.40) {
      const res = applyEffect(def, { type: 'root', duration: 1 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (40%) คีมหนีบตรึงร่าง ${def.name}${res ? ` (${res})` : ''}`);
    }
  } else if (ab === 'precision_jet') {
    if (canDebuff && Math.random() < 0.45) {
      const gDrain = Math.round(6 * pot);
      applyEffect(def, { type: 'slow', duration: 2 }, true);
      def.gauge = Math.max(0, def.gauge - gDrain);
      appliedEffects.push(`Ability [${att.abilityName}] (45%) สไนเปอร์แม่นยำ สโลว์ ${def.name} (2 เทิร์น) & ตัดเกจ -${gDrain}`);
    }
  } else if (ab === 'statue_gaze') {
    if (canDebuff && Math.random() < 0.50) {
      const gDrain = Math.round(12 * pot);
      const spDrain = Math.round(8 * pot);
      def.gauge = Math.max(0, def.gauge - gDrain);
      def.sp = Math.max(0, def.sp - spDrain);
      appliedEffects.push(`Ability [${att.abilityName}] (50%) สายตาแช่แข็งเวลา ตัดเกจ -${gDrain} & ลด SP -${spDrain}`);
      if ((actionType === 'skill' || actionType === 'signature') && Math.random() < 0.25) {
        const stunRes = applyEffect(def, { type: 'stun', duration: 1 }, true);
        appliedEffects.push(`Ability [${att.abilityName}] (25%) ชะงักงัน ${def.name}${stunRes ? ` (${stunRes})` : ''}`);
      }
    }
  }

  return dmgMult;
}

/** ประมวลผล Ability ป้องกันของสัตว์ธาตุเหล็กเมื่อรับดาเมจ (เพิ่มเติมจาก bony_scutes / gilded_bristle_aegis / spiked_iron_carapace) */
export function applyMetalDefensiveAbilities(params: {
  def: FighterState;
  appliedEffects: string[];
}): number {
  const { def, appliedEffects } = params;
  if (def.abilityId === 'spiny_curl' && def.hp < def.baseStats.maxHp * 0.60) {
    const pot = getAbilityPotencyMult(def);
    const red = Math.min(0.24, 0.15 * pot);
    appliedEffects.push(`${def.name} [${def.abilityName}] ม้วนตัวหนามแข็ง (HP<60%) ลดดาเมจ ${Math.round(red * 100)}%`);
    return 1 - red;
  }
  return 1.0;
}

/** ประมวลผล Ability ต้นเทิร์นของสัตว์ธาตุเหล็ก (Tank ปกป้องทีม / Controller ผนึก / Supporter สนับสนุน) */
export function applyMetalStartOfTurnAbilities(params: {
  actor: FighterState;
  allies: FighterState[];
  enemies: FighterState[];
  isTeamMode: boolean;
  enemyImmuneToStatus?: boolean;
  applyEffect: (target: FighterState, ef: { type: string; value?: number; duration?: number; stacks?: number; count?: number }, enableAbilities: boolean) => string | null;
}): { notes: string[]; selfHeal: number; targetName: string; actionName: string; healed: number; shieldGained: number } {
  const { actor, allies, enemies, isTeamMode, enemyImmuneToStatus, applyEffect } = params;
  const ab = actor.abilityId;
  const notes: string[] = [];
  let selfHeal = 0;
  let healed = 0;
  let shieldGained = 0;
  let targetName = actor.name;
  const actionName = actor.abilityName || 'ความสามารถธาตุเหล็ก';

  if (!ab || actor.hp <= 0) return { notes, selfHeal, targetName, actionName, healed, shieldGained };
  const pot = getAbilityPotencyMult(actor);
  const livingAllies = allies.filter(a => a.hp > 0);
  const livingEnemies = enemies.filter(e => e.hp > 0);

  const pickLowestHpAlly = (pool: FighterState[]): FighterState => {
    const sorted = [...pool].sort((a, b) => (a.hp / a.baseStats.maxHp) - (b.hp / b.baseStats.maxHp));
    return sorted[0] || actor;
  };

  if (ab === 'bony_scutes') {
    if (Math.random() < 0.45) {
      const otherAllies = livingAllies.filter(a => a !== actor);
      const backline = otherAllies.filter(a => (a as FighterState & { pos?: { row?: string } }).pos?.row !== 'front');
      const pool = backline.length > 0 ? backline : (otherAllies.length > 0 ? otherAllies : [actor]);
      const tgt = pickLowestHpAlly(pool);
      const val = Math.min(0.10, Math.round(0.05 * pot * 1000) / 1000);
      applyEffect(tgt, { type: 'shield', value: val, duration: 2 }, true);
      shieldGained += Math.round(tgt.baseStats.maxHp * val);
      targetName = tgt.name;
      notes.push(`Ability [${actor.abilityName}] (45%) ปกป้องแนวหลัง กางโล่ ${Math.round(val * 100)}% Max HP ให้ ${tgt.name}`);
    }
  } else if (ab === 'gilded_bristle_aegis') {
    if (Math.random() < 0.50) {
      const val = Math.min(0.12, Math.round(0.06 * pot * 1000) / 1000);
      const targets = livingAllies.length > 0 ? livingAllies : [actor];
      for (const a of targets) {
        applyEffect(a, { type: 'shield', value: val, duration: 2 }, true);
        shieldGained += Math.round(a.baseStats.maxHp * val);
      }
      targetName = isTeamMode ? 'ทั้งทีม' : actor.name;
      notes.push(`Ability [${actor.abilityName}] (50%) สร้างปราการขนทองคำ กางโล่ ${Math.round(val * 100)}% Max HP คุ้มกัน${targetName}`);
    }
  } else if (ab === 'metallic_riddle_seal') {
    if (!enemyImmuneToStatus && livingEnemies.length > 0 && Math.random() < 0.55) {
      const spdRed = Math.min(0.25, Math.round(0.15 * pot * 100) / 100);
      const gDrain = Math.round(10 * pot);
      for (const e of livingEnemies) {
        applyEffect(e, { type: 'debuff_spd', value: spdRed, duration: 2 }, true);
        e.gauge = Math.max(0, e.gauge - gDrain);
      }
      targetName = livingEnemies.length > 1 ? 'ศัตรูทั้งทีม' : livingEnemies[0].name;
      notes.push(`Ability [${actor.abilityName}] (55%) ผนึกดวงตาโลหะ ลด SPD ${targetName} -${Math.round(spdRed * 100)}% & ตัดเกจ -${gDrain}`);
    }
  } else if (ab === 'master_weaver') {
    if (Math.random() < 0.50) {
      const tgt = pickLowestHpAlly(livingAllies.length > 0 ? livingAllies : [actor]);
      const healPct = Math.min(0.08, 0.04 * pot);
      const defVal = Math.min(0.22, Math.round(0.12 * pot * 100) / 100);
      let hAmt = 0;
      if (!hasStatus(tgt, 'stone_curse')) {
        hAmt = Math.round(tgt.baseStats.maxHp * healPct);
        if (tgt === actor && !isTeamMode) {
          selfHeal += hAmt;
        } else {
          tgt.hp = Math.min(tgt.baseStats.maxHp, tgt.hp + hAmt);
        }
        healed += hAmt;
      }
      applyEffect(tgt, { type: 'buff_def', value: defVal, duration: 2 }, true);
      targetName = tgt.name;
      notes.push(`Ability [${actor.abilityName}] (50%) ถักเกราะให้ ${tgt.name}${hAmt > 0 ? ` ฟื้น +${hAmt} HP &` : ''} DEF +${Math.round(defVal * 100)}% (2 เทิร์น)`);
    }
  } else if (ab === 'fortress_engineer') {
    if (Math.random() < 0.55) {
      const targets = livingAllies.length > 0 ? livingAllies : [actor];
      const shieldTgt = pickLowestHpAlly(targets);
      const shieldVal = Math.min(0.11, Math.round(0.06 * pot * 1000) / 1000);
      const spAdd = Math.round(8 * pot);
      applyEffect(shieldTgt, { type: 'shield', value: shieldVal, duration: 2 }, true);
      shieldGained += Math.round(shieldTgt.baseStats.maxHp * shieldVal);
      for (const a of targets) {
        if (!hasStatus(a, 'silence')) {
          a.sp = Math.min(a.baseStats.maxSp, a.sp + spAdd);
        }
      }
      targetName = isTeamMode ? 'ทั้งทีม' : actor.name;
      notes.push(`Ability [${actor.abilityName}] (55%) กางเขื่อนเหล็ก ${Math.round(shieldVal * 100)}% ให้ ${shieldTgt.name} & เติม +${spAdd} SP ให้${targetName}`);
    }
  } else if (ab === 'silver_wingspan') {
    if (Math.random() < 0.55) {
      const targets = livingAllies.length > 0 ? livingAllies : [actor];
      const debuffed = targets.find(a => a.effects.some(e => isNegativeStatusType(e.type, e.value))) || actor;
      const cl = applyEffect(debuffed, { type: 'cleanse', count: 1 }, true);
      const defVal = Math.min(0.25, Math.round(0.15 * pot * 100) / 100);
      for (const a of targets) {
        applyEffect(a, { type: 'buff_def', value: defVal, duration: 2 }, true);
      }
      targetName = isTeamMode ? 'ทั้งทีม' : actor.name;
      notes.push(`Ability [${actor.abilityName}] (55%) สายลมชุบแข็ง${cl ? ` ปัดเป่าดีบัฟ ${debuffed.name} &` : ''} เพิ่ม DEF +${Math.round(defVal * 100)}% ให้${targetName}`);
    }
  } else if (ab === 'scales_of_metal_wisdom') {
    if (Math.random() < 0.60) {
      const targets = livingAllies.length > 0 ? livingAllies : [actor];
      const shieldVal = Math.min(0.14, Math.round(0.08 * pot * 1000) / 1000);
      let cleansedCount = 0;
      for (const a of targets) {
        const cl = applyEffect(a, { type: 'cleanse', count: 1 }, true);
        if (cl) cleansedCount++;
        applyEffect(a, { type: 'shield', value: shieldVal, duration: 2 }, true);
        shieldGained += Math.round(a.baseStats.maxHp * shieldVal);
      }
      if (!isTeamMode && !hasStatus(actor, 'silence')) {
        actor.sp = Math.min(actor.baseStats.maxSp, actor.sp + Math.round(6 * pot));
      }
      targetName = isTeamMode ? 'ทั้งทีม' : actor.name;
      notes.push(`Ability [${actor.abilityName}] (60%) ชำระล้างมลทิน${cleansedCount > 0 ? ` (${cleansedCount} เป้าหมาย)` : ''} & กางโล่โลหะศักดิ์สิทธิ์ ${Math.round(shieldVal * 100)}% คุ้มกัน${targetName}`);
    }
  }

  return { notes, selfHeal, targetName, actionName, healed, shieldGained };
}

/**
 * ประมวลผลการทำงานอัตโนมัติของไอเท็มถือต่อสู้ (Battle Held Item • 1 ครั้ง/ไฟต์ • Free Reaction)
 */
export function tryTriggerBattleHeldItem(
  f: FighterState,
  trigger: 'battle_start' | 'hp_check' | 'sp_check' | 'status_check' | 'lethal_save',
  consumedList: Array<{ heroId: string; itemId: BattleItemId }>
): { triggered: boolean; itemId?: BattleItemId; itemName?: string; icon?: string; summary: string; healed?: number; shieldGained?: number } {
  const itemId = f.heldItemId;
  if (!itemId || f.heldItemUsed) return { triggered: false, summary: '' };
  const def = getBattleItemDef(itemId);
  if (!def) return { triggered: false, summary: '' };

  const markUsed = () => {
    f.heldItemUsed = true;
    consumedList.push({ heroId: f.id, itemId });
  };

  if (trigger === 'battle_start') {
    if (itemId === 'fury_candy') {
      markUsed();
      f.effects.push({ type: 'item_buff_fury', duration: 3, skipNextTurnTick: true });
      return { triggered: true, itemId, itemName: def.name, icon: def.icon, summary: 'ATK +15%, CRI +8% (3 เทิร์น)' };
    }
    if (itemId === 'ironbark_candy') {
      markUsed();
      f.effects.push({ type: 'item_buff_ironbark', duration: 3, skipNextTurnTick: true });
      return { triggered: true, itemId, itemName: def.name, icon: def.icon, summary: 'DEF +18%, Block +10% (3 เทิร์น)' };
    }
    if (itemId === 'zephyr_candy') {
      markUsed();
      f.effects.push({ type: 'item_buff_zephyr', duration: 3, skipNextTurnTick: true });
      f.gauge = Math.min(100, f.gauge + 20);
      return { triggered: true, itemId, itemName: def.name, icon: def.icon, summary: 'SPD +15% (3 เทิร์น) & เกจ +20' };
    }
    return { triggered: false, summary: '' };
  }

  if (trigger === 'hp_check' && f.hp > 0 && f.baseStats.maxHp > 0) {
    const ratio = f.hp / f.baseStats.maxHp;
    if (itemId === 'herb_potion' && ratio < 0.40) {
      markUsed();
      const healAmt = Math.max(1, Math.round(f.baseStats.maxHp * 0.25));
      f.hp = Math.min(f.baseStats.maxHp, f.hp + healAmt);
      return { triggered: true, itemId, itemName: def.name, icon: def.icon, summary: `ฟื้นฟู +${healAmt} HP`, healed: healAmt };
    }
    if (itemId === 'golden_elixir' && ratio < 0.35) {
      markUsed();
      const healAmt = Math.max(1, Math.round(f.baseStats.maxHp * 0.40));
      const shieldAmt = Math.max(1, Math.round(f.baseStats.maxHp * 0.10));
      f.hp = Math.min(f.baseStats.maxHp, f.hp + healAmt);
      f.shield = (f.shield || 0) + shieldAmt;
      f.effects = f.effects.filter(e => e.type !== 'shield');
      f.effects.push({ type: 'shield', value: 0.10, duration: 1, skipNextTurnTick: true });
      return {
        triggered: true,
        itemId,
        itemName: def.name,
        icon: def.icon,
        summary: `ฟื้นฟู +${healAmt} HP & โล่ +${shieldAmt}`,
        healed: healAmt,
        shieldGained: shieldAmt,
      };
    }
    return { triggered: false, summary: '' };
  }

  if (trigger === 'sp_check' && f.hp > 0 && f.baseStats.maxSp > 0) {
    const spRatio = f.sp / f.baseStats.maxSp;
    if (itemId === 'spirit_dew' && spRatio < 0.30) {
      markUsed();
      const gain = Math.min(f.baseStats.maxSp - f.sp, 35);
      f.sp = Math.min(f.baseStats.maxSp, f.sp + 35);
      return { triggered: true, itemId, itemName: def.name, icon: def.icon, summary: `ฟื้นฟู +${Math.round(gain)} SP` };
    }
    return { triggered: false, summary: '' };
  }

  if (trigger === 'status_check' && f.hp > 0 && itemId === 'purity_leaf') {
    const hardCc = f.effects.some(e => HARD_CC_STATUS_TYPES.includes(e.type));
    const negCount = f.effects.filter(e => isNegativeStatusType(e.type, e.value)).length;
    if (hardCc || negCount >= 2) {
      markUsed();
      f.effects = f.effects.filter(e => !isNegativeStatusType(e.type, e.value));
      f.effects.push({ type: 'item_buff_purity', duration: 1, skipNextTurnTick: true });
      return { triggered: true, itemId, itemName: def.name, icon: def.icon, summary: 'ล้างดีบัฟทั้งหมด & ต้านสถานะ 1 เทิร์น' };
    }
    return { triggered: false, summary: '' };
  }

  if (trigger === 'lethal_save' && f.hp <= 0 && itemId === 'vitality_seed') {
    markUsed();
    const saveHp = Math.max(1, Math.round(f.baseStats.maxHp * 0.15));
    f.hp = saveHp;
    return { triggered: true, itemId, itemName: def.name, icon: def.icon, summary: `ฝืนรอดตายด้วย ${saveHp} HP (15%)!`, healed: saveHp };
  }

  return { triggered: false, summary: '' };
}

/** ตรวจสอบว่าสถานะนี้เป็นบัฟที่ได้จากไอเท็มถือต่อสู้หรือไม่ */
export function isItemBuffStatusType(type: string): boolean {
  return type.startsWith('item_buff_');
}

export const EXCLUSIVE_SHIELD_TYPES = ['shield', 'energy_coat', 'golden_bell_shield', 'elemental_ward', 'iron_body', 'iron_fortress'];

export function hasActiveExclusiveShield(f: FighterState): boolean {
  return f.effects.some(e => EXCLUSIVE_SHIELD_TYPES.includes(e.type));
}

export const MAX_ANT_SWARM = 3;
export const MAX_BEE_SWARM = 3;

function getSwarmCount(f: FighterState, type: 'ant_swarm' | 'bee_swarm', max = 3): number {
  return Math.max(0, Math.min(max, f.effects.find(e => e.type === type)?.stacks ?? 0));
}

function addSwarmStacks(f: FighterState, type: 'ant_swarm' | 'bee_swarm', count: number, max = 3): number {
  if (count <= 0) return 0;
  const ex = f.effects.find(e => e.type === type);
  const prev = ex ? Math.max(0, ex.stacks ?? 1) : 0;
  const next = Math.min(max, prev + count);
  const added = Math.max(0, next - prev);
  if (ex) {
    ex.stacks = next;
    ex.duration = 999;
  } else if (next > 0) {
    f.effects.push({ type, stacks: next, duration: 999 });
  }
  return added;
}

function consumeSwarmStacks(f: FighterState, type: 'ant_swarm' | 'bee_swarm', count = 1): number {
  if (count <= 0) return 0;
  const idx = f.effects.findIndex(e => e.type === type);
  if (idx < 0) return 0;
  const cur = Math.max(1, f.effects[idx].stacks ?? 1);
  const consumed = Math.min(cur, count);
  const rem = cur - consumed;
  if (rem <= 0) {
    f.effects.splice(idx, 1);
  } else {
    f.effects[idx].stacks = rem;
  }
  return consumed;
}

export function getAntSwarmCount(f: FighterState): number {
  return getSwarmCount(f, 'ant_swarm', MAX_ANT_SWARM);
}

export function addAntSwarmStacks(f: FighterState, count: number): number {
  return addSwarmStacks(f, 'ant_swarm', count, MAX_ANT_SWARM);
}

export function consumeAntSwarmStacks(f: FighterState, count = 1): number {
  return consumeSwarmStacks(f, 'ant_swarm', count);
}

export function getBeeSwarmCount(f: FighterState): number {
  return getSwarmCount(f, 'bee_swarm', MAX_BEE_SWARM);
}

export function addBeeSwarmStacks(f: FighterState, count: number): number {
  return addSwarmStacks(f, 'bee_swarm', count, MAX_BEE_SWARM);
}

export function consumeBeeSwarmStacks(f: FighterState, count = 1): number {
  return consumeSwarmStacks(f, 'bee_swarm', count);
}

/**
 * พญาราชินีผึ้ง (แบบ B + วงจร 2):
 * ฝูงผึ้งที่ถูกเสก (สูงสุด 3 ตัว) บินรุมต่อยอัดพิษใส่ศัตรูโดยไม่ทำดาเมจตรง:
 * - ยังไม่เต็ม 2 ชั้น -> อัดพิษ +1 ชั้น (3 เทิร์น)
 * - ติดพิษเต็ม 2 ชั้นแล้ว -> กระตุ้นพิษซึมทันที (Toxin Burst % Max HP) + ต่ออายุพิษ 3 เทิร์น + ลด SPD 8% & HIT 8
 * - ผึ้งทุกตัวที่บินต่อยจะหายไปทันที (0/3)
 */
export function executeBeeSwarmStings(
  att: FighterState,
  targets: FighterState[],
  opts: {
    enableAbilities: boolean;
    burstPct: number;
    appliedEffects: string[];
    applyEffect?: typeof applyEffectToTarget;
  }
): { totalBurstDmg: number; stungCount: number } {
  const living = targets.filter(t => t.hp > 0);
  const beeCount = getBeeSwarmCount(att);
  if (!opts.enableAbilities || beeCount <= 0 || living.length === 0) {
    return { totalBurstDmg: 0, stungCount: 0 };
  }

  consumeBeeSwarmStacks(att, beeCount);
  const applyFn = opts.applyEffect ?? applyEffectToTarget;
  const maxStacks = skillsData.statusRules.poison.maxStacks;
  let totalBurstDmg = 0;
  let burstHits = 0;
  let stackedHits = 0;
  let immuneSeen = false;

  for (let i = 0; i < beeCount; i++) {
    const tgt = living[i % living.length];
    if (tgt.hp <= 0) continue;
    const prevPoison = tgt.effects.find(e => e.type === 'poison');
    const wasMaxPoison = Boolean(prevPoison && (prevPoison.stacks ?? 1) >= maxStacks);
    const res = applyFn(tgt, { type: 'poison', stacks: 1, duration: 3 }, opts.enableAbilities);
    if (res?.includes('ภูมิคุ้มกันพิษ')) {
      immuneSeen = true;
      continue;
    }
    if (wasMaxPoison) {
      const burst = Math.max(1, Math.round(tgt.baseStats.maxHp * opts.burstPct));
      tgt.hp = Math.max(0, tgt.hp - burst);
      totalBurstDmg += burst;
      burstHits++;
      applyFn(tgt, { type: 'debuff_spd', value: 0.08, duration: 2 }, opts.enableAbilities);
      applyFn(tgt, { type: 'debuff_hit', value: 8, duration: 2 }, opts.enableAbilities);
    } else {
      stackedHits++;
    }
  }

  const notes: string[] = [];
  if (stackedHits > 0) notes.push(`อัดพิษ +${stackedHits} ครั้ง (ไม่ทำดาเมจตรง)`);
  if (burstHits > 0) notes.push(`☠️ กระตุ้นพิษซึมทันที -${totalBurstDmg} HP & ลด SPD/HIT`);
  if (immuneSeen && stackedHits === 0 && burstHits === 0) notes.push('เป้าหมายต้านทานพิษ 100%');
  opts.appliedEffects.push(
    `🐝 ฝูงผึ้ง ${beeCount} ตัวรุมต่อย (${notes.join(', ')}) แล้วหายไปทันที (${getBeeSwarmCount(att)}/3)`
  );
  return { totalBurstDmg, stungCount: beeCount };
}

/**
 * ท่าไม้ตาย Signature 2 ของพญาราชินีผึ้ง (ไม่ทำดาเมจตรง):
 * เติมฝูงผึ้งครบ 3 ตัว อัดพิษเต็ม 2 ชั้น (หากเต็มแล้วกระตุ้นพิษซึมทันที), สับสน 2 เทิร์น, ลด SPD 20%, ตัดเกจ -20
 * แล้วผึ้งทั้งหมดที่พุ่งต่อยหายไปทันที (0/3)
 */
export function executeQueenBeeSignature(
  att: FighterState,
  enemies: FighterState[],
  opts: {
    enableAbilities: boolean;
    burstPct: number;
    appliedEffects: string[];
    applyEffect?: typeof applyEffectToTarget;
  }
): { totalBurstDmg: number; launchedBees: number } {
  addBeeSwarmStacks(att, 3);
  const launchedBees = consumeBeeSwarmStacks(att, getBeeSwarmCount(att));
  const applyFn = opts.applyEffect ?? applyEffectToTarget;
  const maxStacks = skillsData.statusRules.poison.maxStacks;
  let totalBurstDmg = 0;

  for (const tgt of enemies) {
    if (tgt.hp <= 0) continue;
    const prevPoison = tgt.effects.find(e => e.type === 'poison');
    const wasMaxPoison = Boolean(prevPoison && (prevPoison.stacks ?? 1) >= maxStacks);
    const pRes = applyFn(tgt, { type: 'poison', stacks: 2, duration: 3 }, opts.enableAbilities);
    if (!pRes?.includes('ภูมิคุ้มกันพิษ') && wasMaxPoison) {
      const burst = Math.max(1, Math.round(tgt.baseStats.maxHp * opts.burstPct));
      tgt.hp = Math.max(0, tgt.hp - burst);
      totalBurstDmg += burst;
    }
    applyFn(tgt, { type: 'confusion', duration: 2 }, opts.enableAbilities);
    applyFn(tgt, { type: 'debuff_spd', value: 0.20, duration: 2 }, opts.enableAbilities);
    tgt.gauge = Math.max(0, tgt.gauge - 20);
  }

  const burstTag = totalBurstDmg > 0 ? `, ☠️ กระตุ้นพิษซึมทันที -${totalBurstDmg} HP` : '';
  opts.appliedEffects.push(
    `พายุม่านผึ้งคลั่งสับสนมรณะ: ส่งผึ้ง ${launchedBees} ตัวรุมอัดพิษเต็ม 2 ชั้น (3 เทิร์น)${burstTag}, สับสน 2 เทิร์น, ลด SPD -20% & ตัดเกจ -20 (ไม่ทำดาเมจตรง · ผึ้งหายไปทั้งหมด 0/3)`
  );
  return { totalBurstDmg, launchedBees };
}

export function replenishBeeSwarmAtTurnStart(f: FighterState): number {
  const cur = getBeeSwarmCount(f);
  if (cur >= MAX_BEE_SWARM) return 0;
  let added = addBeeSwarmStacks(f, 2);
  if (getBeeSwarmCount(f) < MAX_BEE_SWARM && Math.random() < 0.60) {
    added += addBeeSwarmStacks(f, 1);
  }
  return added;
}

export function computeAntSwarmDamage(
  queenAtk: number,
  targetDef: number,
  mult: number,
  elemMult = 1
): number {
  const K = heroesData.statFormula.defConstantK;
  return Math.max(1, Math.round(queenAtk * mult * (K / (K + targetDef)) * elemMult * (0.95 + Math.random() * 0.1)));
}

export function applyShieldedDirectDamage(
  target: { shield: number; hp: number; wandTempShield?: number },
  dmg: number
): void {
  let rem = dmg;
  if (target.shield > 0) {
    const abs = Math.min(target.shield, rem);
    target.shield -= abs;
    if ((target.wandTempShield || 0) > 0) {
      target.wandTempShield = Math.max(0, (target.wandTempShield || 0) - abs);
    }
    rem -= abs;
  }
  target.hp = Math.max(0, target.hp - rem);
}

/** มอบเกราะชั่วคราวจากไม้กายสิทธิ์ (อยู่ตามจำนวนเทิร์นที่กำหนด และไม่ลบเกราะจากสกิลเดิม) */
export function grantWandTempShield(
  target: { shield: number; wandTempShield?: number; wandTempShieldTurns?: number },
  amount: number,
  turns = 1
): number {
  const safeAmt = Math.max(0, Math.round(amount));
  if (safeAmt <= 0) return 0;
  target.shield += safeAmt;
  target.wandTempShield = (target.wandTempShield || 0) + safeAmt;
  target.wandTempShieldTurns = Math.max(target.wandTempShieldTurns || 0, turns);
  return safeAmt;
}

/** นับถอยหลังและสลายเกราะชั่วคราวจากไม้กายสิทธิ์เมื่อหมดระยะเวลา (1 เทิร์น/รอบ) */
export function tickWandTempShield(
  fighters: Array<{ shield: number; wandTempShield?: number; wandTempShieldTurns?: number; effects: ActiveEffect[] }>
): void {
  for (const f of fighters) {
    if ((f.wandTempShieldTurns || 0) > 0) {
      f.wandTempShieldTurns = Math.max(0, (f.wandTempShieldTurns || 0) - 1);
      if (f.wandTempShieldTurns === 0 && (f.wandTempShield || 0) > 0) {
        const expireAmt = Math.min(f.shield, f.wandTempShield || 0);
        f.shield = Math.max(0, f.shield - expireAmt);
        f.wandTempShield = 0;
        if (f.shield <= 0) {
          f.shield = 0;
          f.effects = f.effects.filter(e => e.type !== 'shield' && e.type !== 'golden_bell_shield');
        }
      }
    }
  }
}

let activeSelfBuffActor1v1: FighterState | null = null;

/** ตรวจสอบว่าเป็นสถานะบัพ/เกราะฝั่งตัวเองหรือไม่ (สำหรับกฎไม่นับเทิร์นที่ร่ายเป็นเทิร์นแรก) */
export function isSelfBuffStatusType(type: string): boolean {
  return (
    type.startsWith('buff_') ||
    type.startsWith('item_buff_') ||
    type === 'shield' ||
    type === 'regen' ||
    type === 'regen_pct' ||
    type === 'fire_skin' ||
    type === 'ice_skin' ||
    type === 'berserk' ||
    type === 'counter_stance' ||
    type === 'yata_mirror' ||
    type === 'shadow_clone' ||
    type === 'raging_thunder' ||
    type === 'energy_coat' ||
    type === 'golden_bell_shield' ||
    type === 'elemental_ward' ||
    type === 'iron_body' ||
    type === 'iron_fortress' ||
    type === 'evasion' ||
    type === 'invincible'
  );
}

/** ตรวจสอบว่าเป็นสถานะเชิงลบ/ดีบัฟ/CC หรือไม่ (ไม่รวมบัพ ฮีล เกราะ ล้างสถานะ หรือการเติม SP/เกจ) */
export function isNegativeStatusType(type: string, value?: number): boolean {
  if (isSelfBuffStatusType(type)) return false;
  if (type === 'cleanse' || type === 'heal_pct') return false;
  if ((type === 'sp_change' || type === 'gauge_change') && (value ?? 0) >= 0) return false;
  return true;
}

export const CLEANSE_SMART_PROC_BONUS = 0.20;
export const DEFENSE_LOW_HP_THRESHOLD = 0.35;
export const DEFENSE_LOW_HP_PROC_BONUS = 0.15;
export const HEAL_MISSING_HP_THRESHOLD = 0.35;
export const HEAL_SMART_PROC_BONUS = 0.15;

const CLEANSEABLE_DEBUFF_TYPES = [
  'burn', 'poison', 'slow', 'blind', 'root', 'stun', 'freeze',
  'confusion', 'bleed', 'taunt', 'sleep', 'silence', 'vulnerable',
  'stone_curse', 'curse', 'paralysis', 'wine_mist',
  'debuff_atk', 'debuff_def', 'debuff_spd', 'debuff_cri', 'debuff_hit',
];

const DEFENSIVE_SHIELD_EFFECT_TYPES = [
  'shield',
  'buff_def',
  'buff_block',
  'golden_bell_shield',
  'elemental_ward',
  'energy_coat',
  'iron_body',
  'iron_fortress',
  'ice_skin',
];

/** ตรวจสอบว่าตัวละครมีดีบัพที่สามารถล้างได้ (cleanse) อยู่หรือไม่ */
export function hasCleanseableDebuff(fighter: Pick<FighterState, 'effects'>): boolean {
  return fighter.effects.some(e => CLEANSEABLE_DEBUFF_TYPES.includes(e.type));
}

/** ตรวจสอบว่าสกิลนี้มีเอฟเฟกต์ล้างดีบัพ (cleanse) หรือไม่ */
export function skillHasCleanseEffect(skill: { effects?: Array<{ type: string; target?: string }> }): boolean {
  return Boolean(skill.effects?.some(e => e.type === 'cleanse'));
}

/** ตรวจสอบว่าสกิลนี้มีเอฟเฟกต์เพิ่มการป้องกัน / กางโล่ / สร้างเกราะ หรือไม่ */
export function skillHasDefenseOrShieldEffect(skill: { effects?: Array<{ type: string; target?: string }> }): boolean {
  return Boolean(skill.effects?.some(e => DEFENSIVE_SHIELD_EFFECT_TYPES.includes(e.type)));
}

/** คำนวณโบนัสเพิ่มโอกาสออกสกิลล้างดีบัพ +20% เมื่อตนเองหรือพันธมิตรในสนามติดดีบัพ */
export function getCleanseSmartProcBonus(
  skill: { effects?: Array<{ type: string; target?: string }> },
  caster: Pick<FighterState, 'effects'>,
  alliesOnField?: Array<Pick<FighterState, 'effects' | 'hp'>>
): number {
  if (!skillHasCleanseEffect(skill)) return 0;
  const hasDebuffedTarget = alliesOnField && alliesOnField.length > 0
    ? alliesOnField.some(a => a.hp > 0 && hasCleanseableDebuff(a))
    : hasCleanseableDebuff(caster);
  return hasDebuffedTarget ? CLEANSE_SMART_PROC_BONUS : 0;
}

/** คำนวณโบนัสเพิ่มโอกาสออกสกิลเพิ่มการป้องกัน/กางโล่/สร้างเกราะ +15% เมื่อ HP ตัวเองต่ำกว่าเกณฑ์ */
export function getDefenseLowHpProcBonus(
  skill: { effects?: Array<{ type: string; target?: string }> },
  caster: { hp: number; baseStats: { maxHp: number } },
  lowHpThreshold: number = DEFENSE_LOW_HP_THRESHOLD
): number {
  if (!skillHasDefenseOrShieldEffect(skill)) return 0;
  const maxHp = caster.baseStats.maxHp;
  if (maxHp <= 0 || caster.hp <= 0) return 0;
  return caster.hp / maxHp < lowHpThreshold ? DEFENSE_LOW_HP_PROC_BONUS : 0;
}

const HEAL_HP_EFFECT_TYPES = ['heal_pct', 'regen', 'regen_pct'];

/** ตรวจสอบว่าสกิลเพิ่ม HP เป็นสกิลรักษาเฉพาะตัวเอง หรือรักษาหมู่ (all_allies) */
export function getSkillHealScope(skill: {
  lifestealPct?: number;
  targetScope?: string;
  effects?: Array<{ type: string; target?: string }>;
}): 'none' | 'self' | 'all_allies' {
  const healEffects = (skill.effects || []).filter(e => HEAL_HP_EFFECT_TYPES.includes(e.type));
  if (healEffects.some(e => e.target === 'all_allies') || (healEffects.length > 0 && skill.targetScope === 'all_allies')) {
    return 'all_allies';
  }
  if (healEffects.length > 0 || (skill.lifestealPct ?? 0) > 0) {
    return 'self';
  }
  return 'none';
}

/** ตรวจสอบว่าตัวละครเสียเลือดเกินเกณฑ์ที่กำหนดหรือไม่ */
function hasLostOverHealThreshold(
  unit: { hp: number; baseStats: { maxHp: number } },
  missingThreshold: number = HEAL_MISSING_HP_THRESHOLD
): boolean {
  const maxHp = unit.baseStats.maxHp;
  if (maxHp <= 0 || unit.hp <= 0) return false;
  return (maxHp - unit.hp) / maxHp > missingThreshold;
}

/** คำนวณโบนัสเพิ่มโอกาสออกสกิลเพิ่ม HP +15% เมื่อเลือดลดลงเกินเกณฑ์ (รักษาเดี่ยวเช็กเฉพาะตัวเอง, รักษาหมู่เช็กพันธมิตรในสนาม) */
export function getHealSmartProcBonus(
  skill: { lifestealPct?: number; targetScope?: string; effects?: Array<{ type: string; target?: string }> },
  caster: { hp: number; baseStats: { maxHp: number }; effects?: Array<{ type: string }> },
  alliesOnField?: Array<{ hp: number; baseStats: { maxHp: number }; effects?: Array<{ type: string }> }>,
  missingThreshold: number = HEAL_MISSING_HP_THRESHOLD
): number {
  const scope = getSkillHealScope(skill);
  if (scope === 'none') return 0;
  const canCleanse = skillHasCleanseEffect(skill);
  const canReceiveHeal = (u: { hp: number; baseStats: { maxHp: number }; effects?: Array<{ type: string }> }) =>
    canCleanse || !u.effects?.some(e => e.type === 'stone_curse');
  if (scope === 'self') {
    return canReceiveHeal(caster) && hasLostOverHealThreshold(caster, missingThreshold) ? HEAL_SMART_PROC_BONUS : 0;
  }
  // scope === 'all_allies': ตรวจสอบตัวเองและพันธมิตรที่ยังมีชีวิตในสนาม (ข้ามตัวติดกลายเป็นหินหากสกิลไม่มีล้างดีบัฟ)
  const targets = alliesOnField && alliesOnField.length > 0 ? alliesOnField : [caster];
  return targets.some(u => u.hp > 0 && canReceiveHeal(u) && hasLostOverHealThreshold(u, missingThreshold))
    ? HEAL_SMART_PROC_BONUS
    : 0;
}

// ============================================================================
// Smart Combat AI (Phase 1): Weighted Proc Roll + Anti-Waste Context Weights
// ============================================================================

export const SMART_AI_ANTI_WASTE_WEIGHTS = {
  fullHpPureHeal: 0.25,
  redundantPureBuff: 0.30,
  unneededPureCleanse: 0.30,
  redundantPureCc: 0.35,
  redundantHybridCc: 0.70,
  singleTargetAoe: 0.75,
  atbPushbackCappedCc: 0.55,
  dotCapReached: 0.55,
  overkillHeavySkill: 0.45,
  shadowCloneHeavySkill: 0.30,
  yataMirrorDebuff: 0.45,
  supporterSpReserve: 0.45,
} as const;

const HARD_CC_STATUS_TYPES = ['stun', 'freeze', 'sleep', 'stone_curse', 'silence', 'paralysis'];
const INSTANT_NON_PERSISTENT_BUFF_TYPES = ['sp_change', 'gauge_change', 'heal_pct', 'cleanse'];
const START_OF_TURN_DOT_TYPES = ['burn', 'poison', 'curse'];
const ULT_INTERCEPT_EFFECT_TYPES = ['stun', 'freeze', 'sleep', 'stone_curse', 'silence', 'gauge_change', 'stun_and_gauge_drain', 'armor_break_and_stun'];

export interface SmartAiUnitSnapshot {
  hp: number;
  baseStats: { maxHp: number };
  effects: Array<{ type: string; duration?: number; stacks?: number }>;
  atb?: number;
  gauge?: number;
  atbPushbackUsedThisCycle?: number;
  bleedOnHitCountThisCycle?: number;
  ccResistStacks?: number;
}

/** ประมาณการ % DoT ต้นเทิร์นที่เป้าหมายติดอยู่แล้ว (burn + poison + curse) เพื่อตรวจว่าชนเพดาน 12% หรือยัง */
export function estimateActiveStartOfTurnDotPct(unit: Pick<SmartAiUnitSnapshot, 'effects'>): number {
  let pct = 0;
  for (const ef of unit.effects) {
    if (ef.type === 'burn') {
      pct += skillsData.statusRules.burn.hpLossPctPerTurn;
    } else if (ef.type === 'poison') {
      const stacks = ef.stacks ?? 1;
      const pRule = skillsData.statusRules.poison as { hpLossPctPerTurn: number; maxHpLossPctPerTurn?: number };
      pct += Math.min(pRule.maxHpLossPctPerTurn ?? 0.08, pRule.hpLossPctPerTurn * stacks);
    } else if (ef.type === 'curse') {
      pct += skillsData.statusRules.curse.hpLossPctPerTurn;
    }
  }
  return pct;
}

/** ลดความเสียหายสถานะ (พิษ, สับสนทำร้ายตัวเอง, เลือดไหล) ลง 30% เมื่อมีเกราะสลายธาตุ (elemental_ward) */
export function applyElementalWardAilmentDmgReduction(target: { effects: Array<{ type: string }> }, rawDmg: number): number {
  if (rawDmg <= 0 || !target.effects.some(e => e.type === 'elemental_ward')) return rawDmg;
  const wardRule = (skillsData.statusRules as any).elemental_ward;
  const redPct = wardRule?.ailmentDmgRedPct ?? 0.3;
  return Math.max(1, Math.round(rawDmg * (1 - redPct)));
}

export interface AntiWasteContext {
  caster: SmartAiUnitSnapshot;
  alliesOnField?: SmartAiUnitSnapshot[];
  enemiesOnField?: SmartAiUnitSnapshot[];
  enemyImmuneToStatus?: boolean;
}

export interface WeightedSkillCandidate<T = unknown> {
  skill: T;
  spCost: number;
  effectiveChance: number;
  reasonTag?: string;
}

/**
 * คำนวณตัวคูณลดโอกาสใช้สกิลเปล่าประโยชน์ (Phase 1 — Anti-Waste Group A)
 * ยังคงรักษาความเป็นระบบทอยโอกาส (ไม่ตัดเป็น 0) แต่ลดน้ำหนักอย่างมีนัยสำคัญเมื่อใช้ไม่คุ้ม
 */
export function computeAntiWasteContextMultiplier(
  skill: {
    tier?: string;
    damageMult?: number;
    lifestealPct?: number;
    splashDamagePct?: number;
    targetScope?: string;
    effects?: Array<{ type: string; target?: string }>;
  },
  ctx: AntiWasteContext
): number {
  const dmgMult = skill.damageMult ?? 0;
  const effects = skill.effects || [];
  const livingAllies = (ctx.alliesOnField && ctx.alliesOnField.length > 0 ? ctx.alliesOnField : [ctx.caster]).filter(
    u => u.hp > 0
  );
  const livingEnemies = (ctx.enemiesOnField || []).filter(u => u.hp > 0);
  const healScope = getSkillHealScope(skill);
  const hasCleanse = skillHasCleanseEffect(skill);
  const hasShield = skillHasDefenseOrShieldEffect(skill);

  let mult = 1.0;

  // 1. สกิลไม่ทำดาเมจ (Pure Support / Heal / Cleanse / Buff)
  if (dmgMult === 0) {
    const allyTargets = skill.targetScope === 'all_allies' || healScope === 'all_allies' ? livingAllies : [ctx.caster];
    const anyDebuffed = allyTargets.some(u => hasCleanseableDebuff(u as Pick<FighterState, 'effects'>));
    const allHighHp =
      allyTargets.length > 0 &&
      allyTargets.every(u => u.baseStats.maxHp > 0 && u.hp / u.baseStats.maxHp >= 0.90);
    const casterSafeHp = ctx.caster.baseStats.maxHp > 0 && ctx.caster.hp / ctx.caster.baseStats.maxHp >= 0.65;

    // 1a. ฮีลบริสุทธิ์ขณะทุกเป้าหมาย HP >= 90% (เว้นแต่มีล้างดีบัฟและมีคนติดดีบัฟอยู่)
    if (healScope !== 'none' && allHighHp && !(hasCleanse && anyDebuffed)) {
      mult = Math.min(mult, SMART_AI_ANTI_WASTE_WEIGHTS.fullHpPureHeal);
    }

    // 1a-2. Phase 2 Smart AI: Supporter SP Reserve (หากทุกคน HP >= 80% และไม่มีดีบัฟอันตราย ให้ลดโอกาสกดฮีล/เกราะเพื่อเก็บ SP +6 จากตีธรรมดา)
    const allComfortableHp =
      allyTargets.length > 0 &&
      allyTargets.every(u => u.baseStats.maxHp > 0 && u.hp / u.baseStats.maxHp >= 0.80);
    if ((healScope !== 'none' || hasShield) && allComfortableHp && !(hasCleanse && anyDebuffed)) {
      mult = Math.min(mult, SMART_AI_ANTI_WASTE_WEIGHTS.supporterSpReserve);
    }

    // 1b. ล้างดีบัฟบริสุทธิ์เมื่อไม่มีใครติดดีบัฟ (และไม่ได้ต้องการฮีลหรือโล่ฉุกเฉิน)
    if (hasCleanse && !anyDebuffed && (healScope === 'none' || allHighHp) && (!hasShield || casterSafeHp)) {
      mult = Math.min(mult, SMART_AI_ANTI_WASTE_WEIGHTS.unneededPureCleanse);
    }

    // 1c. บัฟบริสุทธิ์ซ้ำขณะบัฟเดิมยังเหลือ >= 2 เทิร์นครบทุกเป้าหมาย
    const isEnemyDebuffSkill =
      skill.targetScope === 'all_enemies' ||
      effects.some(e => e.target === 'enemy' || e.target === 'all_enemies');
    if (healScope === 'none' && !hasCleanse && !isEnemyDebuffSkill) {
      const persistentBuffTypes = effects
        .map(e => e.type)
        .filter(t => !INSTANT_NON_PERSISTENT_BUFF_TYPES.includes(t) && t !== 'shield');
      if (persistentBuffTypes.length > 0 && allyTargets.length > 0) {
        const allAlreadyBuffed = allyTargets.every(u =>
          persistentBuffTypes.every(bt =>
            u.effects.some(active => active.type === bt && (active.duration ?? 0) >= 2)
          )
        );
        if (allAlreadyBuffed) {
          mult = Math.min(mult, SMART_AI_ANTI_WASTE_WEIGHTS.redundantPureBuff);
        }
      }
    }
  }

  // 2. สกิลควบคุม (Hard CC) ใส่ศัตรูที่ติดควบคุมอยู่แล้ว หรือมีภูมิคุ้มกันสถานะ (เช่น Boss Rush)
  const hasHardCcEffect = effects.some(
    e => HARD_CC_STATUS_TYPES.includes(e.type) && e.target !== 'self' && e.target !== 'all_allies'
  );
  if (hasHardCcEffect && livingEnemies.length > 0) {
    const allEnemiesCcOrImmune =
      Boolean(ctx.enemyImmuneToStatus) ||
      livingEnemies.every(en => en.effects.some(ef => HARD_CC_STATUS_TYPES.includes(ef.type)));
    if (allEnemiesCcOrImmune) {
      const ccWeight =
        dmgMult === 0
          ? SMART_AI_ANTI_WASTE_WEIGHTS.redundantPureCc
          : SMART_AI_ANTI_WASTE_WEIGHTS.redundantHybridCc;
      mult = Math.min(mult, ccWeight);
    }
  }

  // 3. สกิล AoE (all_enemies / front_enemies) เมื่อเหลือศัตรูเพียง 1 ตัวในสนาม
  if (
    (skill.targetScope === 'all_enemies' || skill.targetScope === 'front_enemies') &&
    livingEnemies.length === 1
  ) {
    mult *= SMART_AI_ANTI_WASTE_WEIGHTS.singleTargetAoe;
  }

  // 4. Phase 1 Smart AI: Anti-Stunlock & CC-Resist Awareness (ลดน้ำหนักสกิล CC เมื่อศัตรูทุกตัวชนเพดานลด ATB 50% หรือ CC Resist >= 2)
  const hasAtbPushCcEffect = effects.some(
    e => getStatusAtbPushbackPct(e.type) >= ATB_PUSHBACK_SEMI_CC_PCT && e.target !== 'self' && e.target !== 'all_allies'
  );
  if (hasAtbPushCcEffect && livingEnemies.length > 0) {
    const cycleCap = Math.round(ATB_MAX * ATB_PUSHBACK_CYCLE_CAP_PCT);
    const allCappedOrResisted = livingEnemies.every(
      en => (en.atbPushbackUsedThisCycle ?? 0) >= cycleCap || (en.ccResistStacks ?? 0) >= 2
    );
    if (allCappedOrResisted) {
      mult *= SMART_AI_ANTI_WASTE_WEIGHTS.atbPushbackCappedCc;
    }
  }

  // 5. Phase 1 Smart AI: DoT Cap (12%) & Bleed On-Hit Cap (2/รอบ) Awareness
  const hasStartDotEffect = effects.some(
    e => START_OF_TURN_DOT_TYPES.includes(e.type) && e.target !== 'self' && e.target !== 'all_allies'
  );
  if (hasStartDotEffect && livingEnemies.length > 0) {
    const dotCapPct = (skillsData.statusRules as { startOfTurnDotMaxHpPctCap?: number }).startOfTurnDotMaxHpPctCap ?? 0.12;
    const allDotCapped = livingEnemies.every(en => estimateActiveStartOfTurnDotPct(en) >= dotCapPct - 1e-6);
    if (allDotCapped) {
      mult *= SMART_AI_ANTI_WASTE_WEIGHTS.dotCapReached;
    }
  }
  const hasBleedEffect = effects.some(
    e => e.type === 'bleed' && e.target !== 'self' && e.target !== 'all_allies'
  );
  if (hasBleedEffect && livingEnemies.length > 0) {
    const maxBleedHits = (skillsData.statusRules.bleed as { maxOnHitPerCycle?: number }).maxOnHitPerCycle ?? 2;
    const allBleedCapped = livingEnemies.every(
      en => en.effects.some(ef => ef.type === 'bleed') && (en.bleedOnHitCountThisCycle ?? 0) >= maxBleedHits
    );
    if (allBleedCapped) {
      mult *= SMART_AI_ANTI_WASTE_WEIGHTS.dotCapReached;
    }
  }

  // 6. Phase 1 Smart AI: Overkill Prevention (ไม่เทสกิล Tier L ใส่ศัตรูตัวสุดท้ายที่เลือดต่ำกว่า 12%)
  const isHeavyTierL = skill.tier === 'L' || dmgMult >= 2.0;
  if (isHeavyTierL && dmgMult > 0 && livingEnemies.length === 1) {
    const lone = livingEnemies[0];
    if (lone.baseStats.maxHp > 0 && lone.hp / lone.baseStats.maxHp < 0.12) {
      mult *= SMART_AI_ANTI_WASTE_WEIGHTS.overkillHeavySkill;
    }
  }

  // 7. Phase 1 Smart AI: Trap-Stance Respect (หลีกเลี่ยงการใช้ท่าใหญ่ใส่เป้าหมายที่เปิด shadow_clone หรือยิงดีบัฟใส่ yata_mirror)
  if (livingEnemies.length > 0) {
    const isSingleTargetAttack =
      dmgMult > 0 && skill.targetScope !== 'all_enemies' && skill.targetScope !== 'front_enemies';
    if (
      isSingleTargetAttack &&
      (skill.tier === 'M' || skill.tier === 'L' || dmgMult >= 1.6) &&
      livingEnemies.every(en => en.effects.some(ef => ef.type === 'shadow_clone'))
    ) {
      mult *= SMART_AI_ANTI_WASTE_WEIGHTS.shadowCloneHeavySkill;
    }
    const isEnemyDebuffFocused =
      effects.some(e => e.target !== 'self' && e.target !== 'all_allies' && isNegativeStatusType(e.type));
    if (isEnemyDebuffFocused && livingEnemies.every(en => en.effects.some(ef => ef.type === 'yata_mirror'))) {
      mult *= SMART_AI_ANTI_WASTE_WEIGHTS.yataMirrorDebuff;
    }
  }

  return mult;
}

/** สร้างแท็กเหตุผลสั้นๆ สำหรับ Combat Log เมื่อ Smart AI ทำงาน */
export function buildSmartSkillReasonTag(bonuses: {
  cleanseSmartBonus?: number;
  healSmartBonus?: number;
  defenseLowHpBonus?: number;
  tacticalTag?: string;
}): string {
  if ((bonuses.cleanseSmartBonus ?? 0) > 0) return '🧼 [อ่านเกม: ล้างดีบัฟ]';
  if (bonuses.tacticalTag) return bonuses.tacticalTag;
  if ((bonuses.healSmartBonus ?? 0) > 0) return '💚 [อ่านเกม: ฮีลฉุกเฉิน]';
  if ((bonuses.defenseLowHpBonus ?? 0) > 0) return '🛡️ [อ่านเกม: กางเกราะรับมือ]';
  return '';
}

// ============================================================================
// Smart Combat AI (Phase 2): Tactical Game-Reading Weights (Group B) + IQ Tiers
// ============================================================================

export const SMART_AI_TACTICAL_WEIGHTS = {
  aoeCrowdBonus: 1.25,          // AoE เมื่อศัตรูมีชีวิต >= 3 ตัว
  tierLSplashCrowdBonus: 1.22,  // สกิลธาตุ Tier L แรงกระแทก 50% เมื่อศัตรูมีชีวิต >= 2 ตัว
  atbInterruptBonus: 1.35,      // สกิล CC ขัดจังหวะศัตรูที่เกจ ATB >= 70% และยังไม่ชนเพดาน Anti-Stunlock
  ultInterceptBonus: 1.40,      // สกิล Hard CC / Silence / ตัดเกจ สกัดศัตรูที่เกจท่าไม้ตาย >= 80%
  sleepWakeNukeBonus: 1.35,     // ท่าแรง (>=1.8x / Tier L) ปลุกศัตรูติดหลับเพื่อรับคริการันตี 100% + แรงขึ้น ×1.30
  burstWindowBonus: 1.28,       // ซิงค์จังหวะเบิร์สต์เมื่อมี ATK+ / Berserk หรือศัตรูติดเกราะแตก/เปราะบาง
  conditionalSynergyBonus: 1.25,// สกิลที่มีโบนัสตามสถานะ (เช่น bonusChanceIfSlowed เมื่อเป้าติดสโลว์)
  criticalCleanseBonus: 1.45,   // ล้างสถานะวิกฤต (Hard CC / คำสาปมรณะ / ใบ้ / ดีบัฟ >= 2 ชั้น)
  tankCoverBypassBonus: 1.20,   // ใช้ AoE / Tier L Splash แก้ทาง Tank แถวหน้าศัตรูที่ HP > 50% (โล่รับแทนเปิดอยู่)
  elementAdvantage: 1.20,          // ธาตุสกิลชนะทางเป้าหมาย
  freezeElementAdvantage: 1.30,    // ธาตุสกิลชนะทางศัตรูที่ติดแช่แข็ง (เปลี่ยนเป็นธาตุน้ำแข็งชั่วคราว)
  stoneCurseElementAdvantage: 1.30,// ธาตุสกิลชนะทางศัตรูที่ติดกลายเป็นหิน (เปลี่ยนเป็นธาตุดินชั่วคราว)
  elementDisadvantage: 0.75,       // ธาตุสกิลแพ้ทางเป้าหมาย (เฉพาะสกิลดาเมจ)
  comboVulnerability: 1.20,     // เป้าติดมึน/แช่แข็ง/เกราะแตก/vulnerable หรือเข้าเงื่อนไขสกิล
  finisherBonus: 1.20,          // เป้า HP <= 30% สำหรับสกิลตัวคูณสูงสุดในชุดที่ใช้ได้
  tankAllyPeel: 1.30,           // เพื่อนในทีม HP < 35% สำหรับสกิลยั่วยุ/เกราะหมู่
  criticalHeal: 1.50,           // เป้าหมายฮีล HP < 25% (วิกฤต)
  maxPositiveMultCap: 1.60,     // เพดานตัวคูณบวกกลุ่ม B รวมกันไม่เกิน ×1.60
  maxSkillProcCap: 0.45,        // เพดานโอกาสออกต่อสกิลหลังคูณกลุ่ม B ไม่เกิน 45%
} as const;

const COMBO_VULNERABLE_STATUS_TYPES = [
  'vulnerable',
  'debuff_def',
  'stun',
  'freeze',
  'sleep',
  'stone_curse',
  'paralysis',
];

export interface TacticalReadUnit extends SmartAiUnitSnapshot {
  element?: ElementId;
  role?: string;
  pos?: { row: string };
}

export interface TacticalReadContext {
  caster: TacticalReadUnit;
  casterSide: 'A' | 'B';
  aiIq: AiIqTier;
  primaryEnemy?: TacticalReadUnit | null;
  alliesOnField?: TacticalReadUnit[];
  enemiesOnField?: TacticalReadUnit[];
  maxAffordableDamageMult?: number;
  forcedElementAdvantage?: 'neutral' | 'A_adv' | 'B_adv' | 'actual';
}

export interface TacticalReadResult {
  multiplier: number;
  tacticalTag: string;
}

/** ตรวจสอบว่าสกิลนี้เป็นสกิลยั่วยุ (Taunt) หรือกางเกราะหมู่ปกป้องทีมหรือไม่ */
export function skillHasAllyPeelOrTeamShield(skill: {
  targetScope?: string;
  effects?: Array<{ type: string; target?: string }>;
}): boolean {
  const effects = skill.effects || [];
  if (effects.some(e => e.type === 'taunt')) return true;
  if (
    skill.targetScope === 'all_allies' &&
    skillHasDefenseOrShieldEffect(skill)
  ) {
    return true;
  }
  return effects.some(
    e => e.target === 'all_allies' && DEFENSIVE_SHIELD_EFFECT_TYPES.includes(e.type)
  );
}

/**
 * คำนวณตัวคูณอ่านเกมเชิงกลยุทธ์ (Phase 2 — Group B Tactical Read)
 * - IQ 1: ปิดใช้งาน (คืนค่า 1.0)
 * - IQ 2: แสดงผล 50% ของส่วนต่างตัวคูณ
 * - IQ 3: แสดงผลเต็ม 100% (จำกัดเพดานบวก <= ×1.60)
 */
export function computeTacticalReadMultiplier(
  skill: {
    tier?: string;
    element?: ElementId;
    damageMult?: number;
    lifestealPct?: number;
    splashDamagePct?: number;
    targetScope?: string;
    bonusIfTargetHas?: { status: string; extraMult?: number };
    effects?: Array<{ type: string; target?: string; bonusChanceIfSlowed?: number }>;
  },
  ctx: TacticalReadContext
): TacticalReadResult {
  if (ctx.aiIq <= 1) {
    return { multiplier: 1.0, tacticalTag: '' };
  }

  const dmgMult = skill.damageMult ?? 0;
  const effects = skill.effects || [];
  const livingAllies = (ctx.alliesOnField && ctx.alliesOnField.length > 0 ? ctx.alliesOnField : [ctx.caster]).filter(
    u => u.hp > 0
  );
  const livingEnemies = (ctx.enemiesOnField || []).filter(u => u.hp > 0);
  const primaryEnemy = ctx.primaryEnemy && ctx.primaryEnemy.hp > 0 ? ctx.primaryEnemy : livingEnemies[0] || null;
  const healScope = getSkillHealScope(skill);

  let posMult = 1.0;
  let negMult = 1.0;
  let tacticalTag = '';

  // 1. ฮีลฉุกเฉินขั้นวิกฤต (HP < 25%) — ข้ามตัวติดกลายเป็นหินหากสกิลไม่มีล้างดีบัฟเพราะฮีลไม่เข้า
  if (healScope !== 'none') {
    const canCleanse = skillHasCleanseEffect(skill);
    const healTargets = healScope === 'all_allies' ? livingAllies : [ctx.caster];
    const hasCritical = healTargets.some(
      u =>
        u.baseStats.maxHp > 0 &&
        u.hp > 0 &&
        u.hp / u.baseStats.maxHp < 0.25 &&
        (canCleanse || !u.effects.some(e => e.type === 'stone_curse'))
    );
    if (hasCritical) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.criticalHeal;
      tacticalTag = '💚 [อ่านเกม: ฮีลวิกฤต]';
    }
  }

  // 1b. Phase 2 Smart AI: Critical Cleanse Priority (ล้าง Hard CC / คำสาปมรณะ / ใบ้ / ดีบัฟ >= 2 ชั้น)
  if (skillHasCleanseEffect(skill)) {
    const cleanseTargets = skill.targetScope === 'all_allies' ? livingAllies : [ctx.caster];
    const hasUrgentDebuff = cleanseTargets.some(u => {
      const hasCriticalStatus = u.effects.some(
        e =>
          e.type === 'stun' ||
          e.type === 'freeze' ||
          e.type === 'sleep' ||
          e.type === 'stone_curse' ||
          e.type === 'curse' ||
          e.type === 'silence'
      );
      if (hasCriticalStatus) return true;
      const negCount = u.effects.filter(e => isNegativeStatusType(e.type)).length;
      return negCount >= 2;
    });
    if (hasUrgentDebuff) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.criticalCleanseBonus;
      if (!tacticalTag) tacticalTag = '🧼 [อ่านเกม: ล้างสถานะวิกฤต]';
    }
  }

  // 2. Tank / เพื่อนคุ้มกันทีมเมื่อมีพันธมิตรคนอื่น HP < 35%
  const otherInjuredAlly = livingAllies.some(
    u => u !== ctx.caster && u.baseStats.maxHp > 0 && u.hp / u.baseStats.maxHp < 0.35
  );
  if (otherInjuredAlly && skillHasAllyPeelOrTeamShield(skill)) {
    posMult *= SMART_AI_TACTICAL_WEIGHTS.tankAllyPeel;
    if (!tacticalTag) tacticalTag = '🛡️ [อ่านเกม: คุ้มกันเพื่อน]';
  }

  // 3. สกิล AoE เมื่อศัตรูอยู่กันหนาแน่น (>= 3 ตัว) หรือ สกิลธาตุ Tier L แรงกระแทก 50% เมื่อศัตรู >= 2 ตัว
  const isAoeOrSplash =
    skill.targetScope === 'all_enemies' ||
    skill.targetScope === 'front_enemies' ||
    (skill.splashDamagePct ?? 0) > 0;
  if (
    (skill.targetScope === 'all_enemies' || skill.targetScope === 'front_enemies') &&
    livingEnemies.length >= 3
  ) {
    posMult *= SMART_AI_TACTICAL_WEIGHTS.aoeCrowdBonus;
    if (!tacticalTag) tacticalTag = '💥 [อ่านเกม: กวาดกลุ่มศัตรู]';
  } else if ((skill.splashDamagePct ?? 0) > 0 && livingEnemies.length >= 2) {
    posMult *= SMART_AI_TACTICAL_WEIGHTS.tierLSplashCrowdBonus;
    if (!tacticalTag) tacticalTag = '💥 [อ่านเกม: แรงกระแทกหมู่ Tier L]';
  }

  // 3a. Phase 2 Smart AI: Tank-Cover Counterplay (เมื่อมี Tank แถวหน้าศัตรู HP > 50% พร้อมรับแทน 40% -> เน้น AoE / Tier L Splash)
  if (isAoeOrSplash && dmgMult > 0 && livingEnemies.length >= 2) {
    const hasActiveCoverTank = livingEnemies.some(
      en =>
        (en.role === 'Tank' || en.role === 'tank') &&
        (!en.pos || en.pos.row === 'front') &&
        en.baseStats.maxHp > 0 &&
        en.hp / en.baseStats.maxHp > 0.50
    );
    if (hasActiveCoverTank) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.tankCoverBypassBonus;
      if (!tacticalTag) tacticalTag = '🛡️ [อ่านเกม: เจาะข้ามโล่แทงก์]';
    }
  }

  // 3b. Phase 1 Smart AI: Ultimate Threat Intercept (เกจไม้ตาย >= 80%) & ATB Sniping (ATB >= 70%)
  const canUltIntercept = effects.some(
    e => ULT_INTERCEPT_EFFECT_TYPES.includes(e.type) && e.target !== 'self' && e.target !== 'all_allies'
  );
  const canAtbInterrupt = effects.some(
    e => getStatusAtbPushbackPct(e.type) >= ATB_PUSHBACK_SEMI_CC_PCT && e.target !== 'self' && e.target !== 'all_allies'
  );
  if (canUltIntercept && livingEnemies.length > 0) {
    const hasUltThreat = livingEnemies.some(
      en =>
        (en.gauge ?? 0) >= 80 &&
        !en.effects.some(ef => ef.type === 'stun' || ef.type === 'freeze' || ef.type === 'sleep' || ef.type === 'stone_curse' || ef.type === 'silence')
    );
    if (hasUltThreat) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.ultInterceptBonus;
      if (!tacticalTag) tacticalTag = '⚡ [อ่านเกม: สกัดท่าไม้ตาย]';
    }
  }
  if (canAtbInterrupt && livingEnemies.length > 0) {
    const hasHighAtbTarget = livingEnemies.some(
      en =>
        (en.atb ?? 0) >= Math.round(ATB_MAX * 0.70) &&
        (en.atbPushbackUsedThisCycle ?? 0) < Math.round(ATB_MAX * 0.35) &&
        !en.effects.some(ef => ef.type === 'stun' || ef.type === 'freeze' || ef.type === 'sleep' || ef.type === 'stone_curse')
    );
    if (hasHighAtbTarget) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.atbInterruptBonus;
      if (!tacticalTag) tacticalTag = '⏱️ [อ่านเกม: ตัดเกจ ATB]';
    }
  }

  // 4. ความได้เปรียบ-เสียเปรียบธาตุของสกิลต่อเป้าหมายหลัก
  const targetsEnemy =
    dmgMult > 0 ||
    skill.targetScope === 'all_enemies' ||
    skill.targetScope === 'front_enemies' ||
    effects.some(e => e.target === 'enemy' || e.target === 'all_enemies');
  if (targetsEnemy && primaryEnemy && skill.element && skill.element !== 'neutral') {
    const isPrimaryFrozen = primaryEnemy.effects.some(e => e.type === 'freeze');
    const targetElem = isPrimaryFrozen
      ? ('ice' as ElementId)
      : primaryEnemy.effects.some(e => e.type === 'stone_curse')
      ? ('earth' as ElementId)
      : (primaryEnemy.element || 'neutral');
    const elemMult = getElementMultiplier(
      skill.element,
      targetElem,
      ctx.casterSide,
      ctx.forcedElementAdvantage ?? 'actual'
    );
    const hasFrozenEnemyAdvantage =
      dmgMult > 0 &&
      livingEnemies.some(
        en =>
          en.effects.some(e => e.type === 'freeze') &&
          getElementMultiplier(
            skill.element!,
            'ice',
            ctx.casterSide,
            ctx.forcedElementAdvantage ?? 'actual'
          ) > 1.0
      );
    const hasStoneCurseEnemyAdvantage =
      dmgMult > 0 &&
      livingEnemies.some(
        en =>
          !en.effects.some(e => e.type === 'freeze') &&
          en.effects.some(e => e.type === 'stone_curse') &&
          getElementMultiplier(
            skill.element!,
            'earth',
            ctx.casterSide,
            ctx.forcedElementAdvantage ?? 'actual'
          ) > 1.0
      );
    if (hasFrozenEnemyAdvantage) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.freezeElementAdvantage;
      if (!tacticalTag) tacticalTag = '❄️ [อ่านธาตุ: สกิลชนะทางเป้าแช่แข็ง]';
    } else if (hasStoneCurseEnemyAdvantage) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.stoneCurseElementAdvantage;
      if (!tacticalTag) tacticalTag = '🗿 [อ่านธาตุ: สกิลชนะทางเป้ากลายเป็นหิน]';
    } else if (elemMult > 1.0) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.elementAdvantage;
      if (!tacticalTag) tacticalTag = '⚡ [อ่านธาตุ: สกิลชนะทาง]';
    } else if (elemMult < 1.0 && dmgMult > 0) {
      negMult *= SMART_AI_TACTICAL_WEIGHTS.elementDisadvantage;
    }
  }

  // 5. คอมโบซ้ำจุดอ่อน & ท่าปิดฉาก (เฉพาะสกิลทำดาเมจ)
  if (dmgMult > 0 && livingEnemies.length > 0) {
    const checkList =
      skill.targetScope === 'all_enemies' || skill.targetScope === 'front_enemies'
        ? livingEnemies
        : primaryEnemy
        ? [primaryEnemy]
        : livingEnemies;

    const isFireDamageSkill = skill.element === 'fire' || ctx.caster.element === 'fire';
    const hasWineMistTarget =
      isFireDamageSkill &&
      livingEnemies.some(en => en.effects.some(ef => ef.type === 'wine_mist'));

    const bonusReqStatus = skill.bonusIfTargetHas?.status;
    const hasComboTarget = checkList.some(en =>
      en.effects.some(
        ef =>
          COMBO_VULNERABLE_STATUS_TYPES.includes(ef.type) ||
          (bonusReqStatus ? ef.type === bonusReqStatus : false)
      )
    );
    if (hasWineMistTarget) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.comboVulnerability;
      if (!tacticalTag) tacticalTag = '🔥 [อ่านเกม: ซ้ำจุดอ่อนฝนสุรา]';
    } else if (hasComboTarget) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.comboVulnerability;
      if (!tacticalTag) tacticalTag = '💡 [อ่านเกม: คอมโบซ้ำจุดอ่อน]';
    }

    const maxDmg = ctx.maxAffordableDamageMult ?? 0;
    const hasExecuteTarget = checkList.some(
      en => en.baseStats.maxHp > 0 && en.hp / en.baseStats.maxHp <= 0.30
    );
    if (hasExecuteTarget && maxDmg > 0 && Math.abs(dmgMult - maxDmg) < 1e-6) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.finisherBonus;
      if (!tacticalTag) tacticalTag = '🗡️ [อ่านเกม: ท่าปิดฉาก]';
    }

    // 5b. Phase 2 Smart AI: Sleep Wake-Up Nuke (ท่าแรง >= 1.8x / Tier L ปลุกศัตรูติดหลับรับคริ 100% + ×1.30)
    const isHeavyNukeSkill = skill.tier === 'L' || dmgMult >= 1.8;
    if (isHeavyNukeSkill && checkList.some(en => en.effects.some(ef => ef.type === 'sleep'))) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.sleepWakeNukeBonus;
      if (!tacticalTag) tacticalTag = '💤 [อ่านเกม: ปลุกสังหาร ×1.3]';
    }

    // 5c. Phase 2 Smart AI: Burst Window Alignment (ซิงค์จังหวะเบิร์สต์เมื่อมี ATK+/Berserk หรือศัตรูติดเกราะแตก/เปราะบาง)
    const casterHasAtkBurst = ctx.caster.effects.some(ef => ef.type === 'buff_atk' || ef.type === 'berserk');
    const enemyArmorExposed = checkList.some(en =>
      en.effects.some(ef => ef.type === 'vulnerable' || ef.type === 'debuff_def')
    );
    if (isHeavyNukeSkill && (casterHasAtkBurst || enemyArmorExposed)) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.burstWindowBonus;
      if (!tacticalTag) tacticalTag = '💥 [อ่านเกม: จังหวะเบิร์สต์เกราะแตก]';
    }

    // 5d. Phase 2 Smart AI: Conditional Status Synergy (เช่น bonusChanceIfSlowed เมื่อเป้าหมายติดสโลว์)
    const hasSlowBonus = effects.some(e => (e.bonusChanceIfSlowed ?? 0) > 0);
    if (hasSlowBonus && checkList.some(en => en.effects.some(ef => ef.type === 'slow'))) {
      posMult *= SMART_AI_TACTICAL_WEIGHTS.conditionalSynergyBonus;
      if (!tacticalTag) tacticalTag = '❄️ [อ่านเกม: ซ้ำเติมศัตรูติดสโลว์]';
    }
  }

  const cappedPos = Math.min(SMART_AI_TACTICAL_WEIGHTS.maxPositiveMultCap, posMult);
  const rawCombined = cappedPos * negMult;
  const finalMult = ctx.aiIq === 2 ? 1 + (rawCombined - 1) * 0.5 : rawCombined;

  return {
    multiplier: finalMult,
    tacticalTag: finalMult > 1.02 ? tacticalTag : '',
  };
}

/** จำกัดเพดานโอกาสออกสกิลหลังคูณกลุ่ม B ไม่ให้เกิน 45% (เว้นแต่โอกาสฐานก่อนกลุ่ม B สูงกว่าอยู่แล้ว) */
export function applySmartSkillProbCaps(afterAntiWaste: number, tacticalMult: number): number {
  const clampedBase = Math.max(0, Math.min(1, afterAntiWaste));
  if (tacticalMult <= 1) {
    return Math.max(0, Math.min(1, clampedBase * tacticalMult));
  }
  const boosted = clampedBase * tacticalMult;
  const cap = Math.max(clampedBase, SMART_AI_TACTICAL_WEIGHTS.maxSkillProcCap);
  return Math.max(0, Math.min(cap, boosted));
}

// ============================================================================
// Smart Combat AI (Phase 3): Battle Stance + Smart Signature Timing + 1v1 Smart Swap
// ============================================================================

export const BATTLE_STANCE_CONFIG: Record<
  BattleStance,
  {
    id: BattleStance;
    icon: string;
    label: string;
    shortDesc: string;
    damageMult: number;
    supportMult: number;
    controlMult?: number;
    healMissingThreshold: number;
    defenseLowHpThreshold: number;
    tankPeelThreshold: number;
    executeTargetBonus: number;
  }
> = {
  aggressive: {
    id: 'aggressive',
    icon: '⚔️',
    label: 'บุกทะลวง',
    shortDesc: 'สกิลดาเมจ ×1.15 • ตั้งรับ/ฮีล ×0.85 • เน้นปิดฉาก',
    damageMult: 1.15,
    supportMult: 0.85,
    healMissingThreshold: 0.55, // เริ่มเร่งฮีลเมื่อ HP < 45%
    defenseLowHpThreshold: 0.25,
    tankPeelThreshold: 0.25,
    executeTargetBonus: 0.10,
  },
  balanced: {
    id: 'balanced',
    icon: '⚖️',
    label: 'สมดุล',
    shortDesc: 'น้ำหนักบุก-รับสมดุลมาตรฐาน (×1.00 / ×1.00)',
    damageMult: 1.0,
    supportMult: 1.0,
    healMissingThreshold: HEAL_MISSING_HP_THRESHOLD, // HP < 65%
    defenseLowHpThreshold: DEFENSE_LOW_HP_THRESHOLD, // HP < 35%
    tankPeelThreshold: 0.35,
    executeTargetBonus: 0,
  },
  defensive: {
    id: 'defensive',
    icon: '🛡️',
    label: 'ตั้งรับ',
    shortDesc: 'ตั้งรับ/ฮีล/ล้าง ×1.15 • ดาเมจ ×0.85 • คุ้มกันเพื่อนไวขึ้น',
    damageMult: 0.85,
    supportMult: 1.15,
    healMissingThreshold: 0.20, // เริ่มเร่งฮีลเมื่อ HP < 80%
    defenseLowHpThreshold: 0.50,
    tankPeelThreshold: 0.50,
    executeTargetBonus: 0,
  },
  control: {
    id: 'control',
    icon: '🔮',
    label: 'ป่วนขัดจังหวะ',
    shortDesc: 'สกิล CC/ดีบัฟ/ล้างบัพ ×1.22 • ดาเมจล้วน ×0.90 • เน้นตัดเกจ ATB & สกัดไม้ตาย',
    damageMult: 0.90,
    supportMult: 1.0,
    controlMult: 1.22,
    healMissingThreshold: HEAL_MISSING_HP_THRESHOLD, // HP < 65%
    defenseLowHpThreshold: DEFENSE_LOW_HP_THRESHOLD, // HP < 35%
    tankPeelThreshold: 0.35,
    executeTargetBonus: 0,
  },
};

/**
 * ตัวคูณพฤติกรรม Smart AI ตามนิสัยสัตว์เลี้ยง/บอส (Pet & Enemy Nature AI Nudge)
 */
export function computeNatureSkillAiMultiplier(
  skill: {
    damageMult?: number;
    lifestealPct?: number;
    targetScope?: string;
    effects?: Array<{ type: string; target?: string }>;
  },
  natureId: PetNatureId | undefined,
  ctx: {
    hasExecuteEnemy?: boolean;
    hasInjuredAlly?: boolean;
  } = {}
): number {
  if (!natureId) return 1.0;
  const ai = getPetNatureDef(natureId).ai;
  const dmg = skill.damageMult ?? 0;
  const effects = skill.effects || [];
  let mult = 1.0;

  if (dmg > 0 && ai.damageSkillMult) {
    mult *= ai.damageSkillMult;
  }
  if (skillHasDefenseOrShieldEffect(skill) && ai.defenseSkillMult) {
    mult *= ai.defenseSkillMult;
  }
  const hasEnemyDebuff =
    effects.some(e => (e.target === 'enemy' || e.target === 'all_enemies') && isNegativeStatusType(e.type, undefined));
  if (hasEnemyDebuff && ai.debuffSkillMult) {
    mult *= ai.debuffSkillMult;
  }
  if ((skillHasCleanseEffect(skill) || skill.targetScope === 'all_allies') && dmg === 0 && ai.supportSkillMult) {
    mult *= ai.supportSkillMult;
  }
  if (dmg > 0 && ctx.hasExecuteEnemy && ai.finisherBonusMult) {
    mult *= ai.finisherBonusMult;
  }
  if (ctx.hasInjuredAlly && skillHasAllyPeelOrTeamShield(skill) && ai.tankPeelMult) {
    mult *= ai.tankPeelMult;
  }
  return mult;
}

/** ตัวคูณน้ำหนักตามแผนการรบของทีม (Zero-sum: ไม่ใช่บัฟพลังฟรี) */
export function computeBattleStanceMultiplier(
  skill: {
    damageMult?: number;
    lifestealPct?: number;
    targetScope?: string;
    effects?: Array<{ type: string; target?: string }>;
  },
  stance: BattleStance = 'balanced'
): number {
  if (stance === 'balanced') return 1.0;
  const cfg = BATTLE_STANCE_CONFIG[stance];
  const dmg = skill.damageMult ?? 0;
  const effects = skill.effects || [];
  if (stance === 'control') {
    const isControlSkill = effects.some(
      e =>
        e.target !== 'self' &&
        e.target !== 'all_allies' &&
        (getStatusAtbPushbackPct(e.type) >= ATB_PUSHBACK_SEMI_CC_PCT ||
          e.type === 'dispel' ||
          e.type === 'dispel_and_sp_drain' ||
          e.type === 'dispel_all_and_blind' ||
          e.type === 'gauge_change' ||
          e.type === 'stun_and_gauge_drain' ||
          e.type === 'armor_break_and_stun' ||
          isNegativeStatusType(e.type))
    );
    if (isControlSkill) return cfg.controlMult ?? 1.22;
    if (dmg > 0) return cfg.damageMult;
    return cfg.supportMult;
  }
  const isSupport =
    dmg === 0 ||
    getSkillHealScope(skill) !== 'none' ||
    skillHasDefenseOrShieldEffect(skill) ||
    skillHasCleanseEffect(skill);
  if (dmg === 0 && isSupport) return cfg.supportMult;
  if (dmg > 0) return cfg.damageMult;
  return 1.0;
}

/**
 * ตัดสินใจ "ถือ" ท่าไม้ตายสายซัพพอร์ต/ฮีล (sigDmgMult === 0) ไว้ชั่วคราว (สูงสุด 2 เทิร์น)
 * เมื่อทุกคนในทีม HP >= 85% และไม่มีดีบัฟที่ล้างได้ (โอกาส 50% ที่ IQ 3, 25% ที่ IQ 2)
 */
export function shouldHoldSupportSignature(params: {
  sigDmgMult: number;
  aiIq: AiIqTier;
  holdTurns: number;
  alliesOnField: SmartAiUnitSnapshot[];
  forceCast?: boolean;
  rng?: () => number;
}): boolean {
  if (params.forceCast) return false;
  if (params.sigDmgMult > 0) return false;
  if (params.aiIq <= 1) return false;
  if (params.holdTurns >= 2) return false;
  const living = params.alliesOnField.filter(u => u.hp > 0);
  if (living.length === 0) return false;
  const allHealthy = living.every(u => u.baseStats.maxHp > 0 && u.hp / u.baseStats.maxHp >= 0.85);
  const anyDebuffed = living.some(u => hasCleanseableDebuff(u as Pick<FighterState, 'effects'>));
  if (!allHealthy || anyDebuffed) return false;
  const holdChance = params.aiIq >= 3 ? 0.50 : 0.25;
  return (params.rng ?? Math.random)() < holdChance;
}

/**
 * ประเมินโอกาสสลับตัวอัจฉริยะในโหมด 1v1 Tag Relay:
 * - ตัวหลักแพ้ธาตุศัตรู + ตัวสำรองชนะธาตุศัตรู (และ HP สำรอง > 35%) -> โอกาส 40%
 * - ตัวหลัก HP < 25% + ตัวสำรอง HP > 60% -> โอกาส 35%
 */
export function evaluateSmartSwap1v1(params: {
  active: TacticalReadUnit;
  backup: TacticalReadUnit;
  enemyActive: TacticalReadUnit;
  side: 'A' | 'B';
  forcedElementAdvantage?: 'neutral' | 'A_adv' | 'B_adv' | 'actual';
  rng?: () => number;
}): { shouldSwap: boolean; reasonTag: string } {
  const { active, backup, enemyActive, side } = params;
  if (active.hp <= 0 || backup.hp <= 0 || enemyActive.hp <= 0) {
    return { shouldSwap: false, reasonTag: '' };
  }
  const rng = params.rng ?? Math.random;
  const activeHpRatio = active.hp / Math.max(1, active.baseStats.maxHp);
  const backupHpRatio = backup.hp / Math.max(1, backup.baseStats.maxHp);
  const activeNatureSwapBonus = (active as FighterState).natureId
    ? (getPetNatureDef((active as FighterState).natureId).ai.smartSwapHpBonus ?? 0)
    : 0;
  const enemyElem = enemyActive.effects.some(e => e.type === 'stone_curse')
    ? ('earth' as ElementId)
    : (enemyActive.element || 'neutral');
  const activeElem = active.element || 'neutral';
  const backupElem = backup.element || 'neutral';

  const activeMult = getElementMultiplier(activeElem, enemyElem, side, params.forcedElementAdvantage ?? 'actual');
  const backupMult = getElementMultiplier(backupElem, enemyElem, side, params.forcedElementAdvantage ?? 'actual');

  if (activeMult < 1.0 && backupMult > 1.0 && backupHpRatio > 0.35 && rng() < 0.40) {
    return { shouldSwap: true, reasonTag: '🔄 [อ่านเกม: สลับตัวแก้ธาตุ]' };
  }
  if (activeHpRatio < 0.25 + activeNatureSwapBonus && backupHpRatio > 0.60 && rng() < 0.35) {
    return { shouldSwap: true, reasonTag: '🔄 [อ่านเกม: สลับตัวรักษาชีวิต]' };
  }
  return { shouldSwap: false, reasonTag: '' };
}

/**
 * ระบบทอยสกิลแบบถ่วงน้ำหนัก (Weighted Proc Roll — แก้อคติลำดับช่อง 1-4)
 * 1) ทอยโอกาสรวม P_any = 1 - Π(1 - p'_i) เพื่อรักษาความถี่การออกสกิลรวมเดิม
 * 2) หากติด สุ่มเลือกสกิลตามสัดส่วนน้ำหนัก p'_i ของแต่ละช่องอย่างยุติธรรม
 */
/**
 * สุ่มเลือกสกิลแบบบังคับออก 100% ตามสัดส่วนน้ำหนัก (สำหรับบอสโหมดเนื้อเรื่องที่ไม่โจมตีปกติ)
 */
export function pickForcedWeightedSkillSlot<T>(
  candidates: WeightedSkillCandidate<T>[],
  rng: () => number = Math.random
): WeightedSkillCandidate<T> | null {
  if (candidates.length === 0) return null;
  let totalWeight = 0;
  const weights = candidates.map(c => {
    const w = Math.max(0.01, c.effectiveChance);
    totalWeight += w;
    return w;
  });
  let r = rng() * totalWeight;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

export function rollWeightedSkillSlot<T>(
  candidates: WeightedSkillCandidate<T>[],
  rng: () => number = Math.random
): WeightedSkillCandidate<T> | null {
  const valid = candidates.filter(c => c.effectiveChance > 0);
  if (valid.length === 0) return null;

  let missProb = 1;
  let totalWeight = 0;
  for (const c of valid) {
    const p = Math.max(0, Math.min(1, c.effectiveChance));
    missProb *= 1 - p;
    totalWeight += p;
  }
  const anySkillProb = 1 - missProb;
  if (totalWeight <= 0 || rng() >= anySkillProb) {
    return null;
  }

  let pick = rng() * totalWeight;
  for (const c of valid) {
    pick -= Math.max(0, Math.min(1, c.effectiveChance));
    if (pick <= 0) return c;
  }
  return valid[valid.length - 1];
}

/** คำนวณตัวคูณดาเมจจากเลเวลสกิล (Lv.1 = 1.0, Lv.2-4 = +5%/Lv, Lv.5 = +25%) */
export function getSkillLevelDamageMultiplier(skillId: string, skillLevels?: Record<string, number>): number {
  const lvl = skillLevels?.[skillId] ?? 1;
  if (lvl <= 1) return 1;
  return lvl >= 5 ? 1.25 : 1 + (lvl - 1) * 0.05;
}

export const SKILL_LEVEL_PROC_BONUS_PER_LEVEL = 0.03;

/** คำนวณโบนัสเพิ่มโอกาสใช้สกิลจากเลเวลสกิล (+3% ต่อเลเวล: Lv.1 = +0%, Lv.2 = +3%, ..., Lv.5 = +12%) */
export function getSkillLevelProcChanceBonus(skillId: string, skillLevels?: Record<string, number>): number {
  const lvl = Math.max(1, skillLevels?.[skillId] ?? 1);
  return (lvl - 1) * SKILL_LEVEL_PROC_BONUS_PER_LEVEL;
}

/** ประมวลผลเอฟเฟกต์ตอบโต้หลังการโจมตีโดนจากสถานะพิเศษ (กระจกยาตะ, สวนกลับ, เงามายา, ผิวกายเพลิง, ผิวกายเหมันต์) ใช้ร่วมกัน 1v1/2v2 */
export function applyPostHitStatusReactions(
  att: FighterState,
  def: FighterState,
  attStats: DerivedStats,
  defStats: DerivedStats,
  appliedEffects: string[],
  options: {
    enableAbilities: boolean;
    applyEffect: (
      target: FighterState,
      ef: { type: string; value?: number; duration?: number; stacks?: number },
      enableAbilities?: boolean
    ) => string | null;
    applyDamage: (target: FighterState, rawDamage: number) => void;
    includeSkinThorns?: boolean;
  }
): void {
  const K = heroesData.statFormula.defConstantK;

  if (hasStatus(def, 'yata_mirror') && Math.random() < 0.55 && !hasStatus(att, 'blind')) {
    options.applyEffect(att, { type: 'blind', duration: 2 }, options.enableAbilities);
    appliedEffects.push(`${def.name} [กระจกยาตะ] (55%) สะท้อนแสงจ้า! ${att.name} ติดตาบอด (2 เทิร์น)`);
  }

  if (
    hasStatus(def, 'counter_stance') &&
    def.hp > 0 &&
    !hasStatus(def, 'stun') &&
    !hasStatus(def, 'freeze') &&
    !hasStatus(def, 'sleep') &&
    !hasStatus(def, 'stone_curse') &&
    Math.random() < 0.55
  ) {
    const counterDmg = Math.max(1, defStats.atk * 0.45 * (K / (K + attStats.def)) * (0.95 + Math.random() * 0.1));
    options.applyDamage(att, counterDmg);
    appliedEffects.push(`${def.name} [สวนกลับ] (55%) ฟันสวนกลับ ${Math.round(counterDmg)} ดาเมจใส่ ${att.name}`);
  }

  if (hasStatus(att, 'shadow_clone') && def.hp > 0) {
    const shadowEf = att.effects.find(e => e.type === 'shadow_clone');
    const curStacks = Math.max(0, Math.min(5, shadowEf?.stacks ?? 0));
    const bonusMult = 1 + curStacks * 0.10;
    const shadowDmg = Math.max(1, attStats.atk * 0.50 * bonusMult * (K / (K + defStats.def)) * (0.95 + Math.random() * 0.1));
    options.applyDamage(def, shadowDmg);
    const nextStacks = Math.min(5, curStacks + 1);
    if (shadowEf) shadowEf.stacks = nextStacks;
    appliedEffects.push(`👥 เงามายาฟันซ้ำ +${Math.round(shadowDmg)} ดาเมจ${curStacks > 0 ? ` (พลังเงา +${curStacks * 10}%)` : ''} [สะสม ${nextStacks}/5]`);
  }

  if (options.includeSkinThorns) {
    if (hasStatus(def, 'fire_skin') && Math.random() < 0.40) {
      const bRes = options.applyEffect(att, { type: 'burn', duration: 2 }, true);
      if (bRes) appliedEffects.push(`${def.name} ผิวกายเพลิง 🔥 (40%) สะท้อนเผาไหม้ใส่ ${att.name}${bRes.includes('Ignite Burst') ? ` [${bRes}]` : ''}`);
    }
    if (hasStatus(def, 'ice_skin') && Math.random() < 0.40) {
      if (!hasStatus(att, 'freeze')) {
        const fRes = options.applyEffect(att, { type: 'freeze', duration: 1 }, true);
        if (fRes) {
          const resisted = fRes.includes('ต้านทาน') || fRes.includes('ภูมิคุ้มกัน') || fRes.includes('ป้องกัน');
          appliedEffects.push(
            resisted
              ? `${def.name} ผิวกายเหมันต์ 🧊 → ${att.name} ${fRes}`
              : `${def.name} ผิวกายเหมันต์ 🧊 (40%) สะท้อนแช่แข็งใส่ ${att.name}`
          );
        }
      }
    }
  }
}

/** คัดลอก ActiveEffect สำหรับ Snapshot โดยลบฟิลด์สถานะภายในออก */
export function cloneCleanEffects(effects: ActiveEffect[]): ActiveEffect[] {
  return effects.map(({ skipNextTurnTick: _skip, ...rest }) => rest);
}

/** สัดส่วนการลดเกจ ATB เมื่อเป้าหมายถูกโจมตี/สกิลแล้วติดสถานะ CC (50% = ครึ่งหลอด = 500 หน่วย) */
export const CC_ATB_PUSHBACK_RATIO = 0.5;
export const CC_ATB_PUSHBACK_TYPES = new Set<string>([
  'stun',
  'freeze',
  'sleep',
  'stone_curse',
  'confusion',
  'paralysis',
  'silence',
  'root',
  'taunt',
  'blind',
]);

let activeCcAtbPushbackTargets: Set<FighterState> | null = null;

/**
 * รันแอ็กชันของตัวละครพร้อมปกป้องสถานะที่เพิ่งถูกแปะ/รีเฟรชบนเจ้าของเทิร์นระหว่างเทิร์นเดียวกัน
 * (ครอบคลุมทั้งบัพตนเอง และสถานะตอบโต้จากฝั่งป้องกัน เช่น แช่แข็งจากเกราะเหมันต์ / สาปหิน / เผาไหม้สะท้อน)
 * ไม่ให้ถูกหัก duration ทันทีท้ายเทิร์นเดียวกันจนหลุดก่อนครบเทิร์น
 */
export function runWithSelfBuffProtection(
  actor: FighterState,
  setActiveActor: (a: FighterState | null) => void,
  actionFn: () => void
): void {
  const beforeEffectDurations = new Map<ActiveEffect, number>();
  for (const ef of actor.effects) {
    beforeEffectDurations.set(ef, ef.duration);
  }
  const prevPushbackTargets = activeCcAtbPushbackTargets;
  activeCcAtbPushbackTargets = new Set<FighterState>();
  setActiveActor(actor);
  try {
    actionFn();
  } finally {
    setActiveActor(null);
    activeCcAtbPushbackTargets = prevPushbackTargets;
    for (const ef of actor.effects) {
      const prevDur = beforeEffectDurations.get(ef);
      if (prevDur === undefined || ef.duration > prevDur) {
        ef.skipNextTurnTick = true;
      }
    }
  }
}

/** ห่อหุ้มการแปะสถานะเพื่อมาร์ก skipNextTurnTick บนเจ้าของเทิร์น และลดเกจ ATB 50% เมื่อเป้าหมายติดสถานะ CC */
export function applyEffectWithSelfBuffTracking(
  target: FighterState,
  type: string,
  currentActor: FighterState | null,
  applyInner: () => string | null
): string | null {
  const result = applyInner();
  const isAppliedSuccessfully = Boolean(
    result &&
    !result.includes('ไม่สามารถ') &&
    !result.includes('ป้องกัน') &&
    !result.includes('ต้านทาน') &&
    !result.includes('ภูมิคุ้มกัน')
  );
  if (isAppliedSuccessfully) {
    if (target === currentActor) {
      for (let i = target.effects.length - 1; i >= 0; i--) {
        if (target.effects[i].type === type) {
          target.effects[i].skipNextTurnTick = true;
          break;
        }
      }
    } else if (
      CC_ATB_PUSHBACK_TYPES.has(type) &&
      (!activeCcAtbPushbackTargets || !activeCcAtbPushbackTargets.has(target))
    ) {
      const prevAtb = Math.max(0, target.atb ?? 0);
      target.atb = Math.max(0, prevAtb - ATB_MAX * CC_ATB_PUSHBACK_RATIO);
      activeCcAtbPushbackTargets?.add(target);
    }
  }
  return result;
}

/** ลด duration สถานะเมื่อจบเทิร์นของตัวละคร พร้อมข้าม 1 เทิร์นสำหรับบัพที่เพิ่งร่ายให้ตนเอง */
export function tickFighterEndOfTurnEffects(
  effects: ActiveEffect[],
  options: { forceZeroHardCc?: boolean } = {}
): ActiveEffect[] {
  for (const ef of effects) {
    if (ef.type === 'curse' || ef.type === 'spirit_orb' || ef.type === 'ant_swarm' || ef.type === 'bee_swarm' || ef.type === 'campaign_enrage') {
      continue;
    }
    if (ef.skipNextTurnTick) {
      ef.skipNextTurnTick = false;
      continue;
    }
    if (options.forceZeroHardCc && (ef.type === 'stun' || ef.type === 'freeze' || ef.type === 'stone_curse')) {
      ef.duration = 0;
    } else if (ef.duration > 0) {
      ef.duration--;
    }
  }
  return effects.filter(
    ef =>
      ef.type === 'curse' ||
      ef.type === 'spirit_orb' ||
      ef.type === 'ant_swarm' ||
      ef.type === 'bee_swarm' ||
      ef.type === 'campaign_enrage' ||
      ef.duration > 0
  );
}

export function applyEffectToTarget(
  target: FighterState,
  ef: { type: string; value?: number; duration?: number; stacks?: number; count?: number; sourceId?: string },
  enableAbilities = true
): string | null {
  // เช็คเงื่อนไขตายก่อนเงื่อนไขอื่นเสมอ: หากเป้าหมาย HP เหลือ 0 แล้ว ห้ามแปะดีบัฟ/สถานะใดๆ เพิ่ม
  if (target.hp <= 0) return null;
  const hadStatusBefore = target.effects.some(e => e.type === ef.type);
  const result = applyEffectWithSelfBuffTracking(target, ef.type, activeSelfBuffActor1v1, () =>
    applyEffectToTargetCore(target, ef, enableAbilities)
  );
  if (
    result &&
    !hadStatusBefore &&
    !result.includes('ไม่สามารถ') &&
    !result.includes('ป้องกัน') &&
    !result.includes('ต้านทาน') &&
    !result.includes('ภูมิคุ้มกัน') &&
    target.effects.some(e => e.type === ef.type)
  ) {
    const isBoss = Boolean((target as { bossRushStatusImmune?: boolean; isBoss?: boolean }).bossRushStatusImmune || (target as { isBoss?: boolean }).isBoss || target.id.startsWith('boss_'));
    const pushed = applyStatusAtbPushback(target, ef.type, isBoss);
    if (pushed > 0) {
      return `${result} (ลด ATB -${Math.round((pushed / ATB_MAX) * 100)}%)`;
    }
  }
  return result;
}

export const ATOMIC_SIGNATURE_EFFECT_TYPES = new Set<string>([
  'burn',
  'poison',
  'freeze',
  'stun',
  'root',
  'slow',
  'blind',
  'confusion',
  'bleed',
  'taunt',
  'sleep',
  'silence',
  'vulnerable',
  'wine_mist',
  'raging_thunder',
  'counter_stance',
  'yata_mirror',
  'shadow_clone',
  'regen',
  'regen_pct',
  'shield',
  'fire_skin',
  'ice_skin',
  'berserk',
  'stone_curse',
  'curse',
  'paralysis',
  'energy_coat',
  'golden_bell_shield',
  'elemental_ward',
  'iron_body',
  'iron_fortress',
  'buff_atk',
  'buff_def',
  'buff_spd',
  'buff_cri',
  'buff_flee',
  'buff_hit',
  'buff_ab',
  'buff_block',
  'debuff_atk',
  'debuff_def',
  'debuff_spd',
  'debuff_cri',
  'debuff_hit',
  'cleanse',
  'dispel',
  'heal_pct',
  'sp_change',
  'gauge_change',
  'sp_drain',
  'dispel_and_sp_drain',
  'stun_and_gauge_drain',
  'curse_and_silence',
  'armor_break',
  'armor_break_and_stun',
  'max_poison_and_armor_break',
  'dispel_all_and_blind',
]);

export function isSelfTargetingAtomicEffectType(type: string, value?: number): boolean {
  if (type.startsWith('buff_') || type.startsWith('item_buff_')) return true;
  if (type === 'sp_change' || type === 'gauge_change') return (value ?? 1) >= 0;
  return (
    type === 'shield' ||
    type === 'regen' ||
    type === 'regen_pct' ||
    type === 'cleanse' ||
    type === 'heal_pct' ||
    type === 'fire_skin' ||
    type === 'ice_skin' ||
    type === 'berserk' ||
    type === 'counter_stance' ||
    type === 'yata_mirror' ||
    type === 'shadow_clone' ||
    type === 'raging_thunder' ||
    type === 'energy_coat' ||
    type === 'golden_bell_shield' ||
    type === 'elemental_ward' ||
    type === 'iron_body' ||
    type === 'iron_fortress'
  );
}

export function applyCompositeSignatureEffectFallback(params: {
  att: FighterState;
  allies: FighterState[];
  enemies: FighterState[];
  sigEffect: Record<string, unknown>;
  sigName: string;
  damageDealt: number;
  enableAbilities: boolean;
  applyEffect: (
    target: FighterState,
    ef: { type: string; value?: number; duration?: number; stacks?: number; count?: number; sourceId?: string },
    enableAbilities?: boolean
  ) => string | null;
  appliedEffects: string[];
}): { healed: number; shieldGained: number; spChanged: number } {
  const { att, allies, enemies, sigEffect, sigName, damageDealt, enableAbilities, applyEffect, appliedEffects } = params;
  const type = String(sigEffect.type || '');
  const dur = typeof sigEffect.duration === 'number' ? sigEffect.duration : 2;
  const parts: string[] = [];
  let healed = 0;
  let shieldGained = 0;
  let spChanged = 0;

  if (type === 'lifesteal_pct') {
    const pct = typeof sigEffect.value === 'number' ? sigEffect.value : 0.2;
    if (damageDealt > 0 && !hasStatus(att, 'stone_curse')) {
      const ls = Math.max(1, Math.round(damageDealt * pct));
      const before = att.hp;
      att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
      healed += Math.max(0, Math.round(att.hp - before));
      appliedEffects.push(`${sigName}: สูบเลือด +${ls} HP`);
    }
    return { healed, shieldGained, spChanged };
  }

  const healPct =
    typeof sigEffect.healPercent === 'number'
      ? sigEffect.healPercent
      : typeof sigEffect.heal === 'number'
      ? sigEffect.heal
      : typeof sigEffect.teamHeal === 'number'
      ? sigEffect.teamHeal
      : 0;
  if (healPct > 0) {
    for (const ally of allies) {
      if (hasStatus(ally, 'stone_curse')) continue;
      const before = ally.hp;
      const amt = Math.round(ally.baseStats.maxHp * healPct);
      ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + amt);
      if (ally === att || allies.length === 1) {
        healed += Math.max(0, Math.round(ally.hp - before));
      }
    }
    parts.push(`ฮีลทีม ${Math.round(healPct * 100)}%`);
  }

  const cleanseCount =
    sigEffect.cleanseAll === true
      ? 99
      : typeof sigEffect.cleanse === 'number' && sigEffect.cleanse > 0
      ? sigEffect.cleanse
      : 0;
  if (cleanseCount > 0) {
    for (const ally of allies) {
      applyEffect(ally, { type: 'cleanse', count: cleanseCount }, enableAbilities);
    }
    parts.push(cleanseCount >= 99 ? 'ล้างดีบัฟทั้งหมด' : `ล้าง ${cleanseCount} ดีบัฟ`);
  }

  const shieldPct =
    typeof sigEffect.shield === 'number'
      ? sigEffect.shield
      : typeof sigEffect.teamShield === 'number'
      ? sigEffect.teamShield
      : type === 'team_shield' && typeof sigEffect.value === 'number'
      ? sigEffect.value
      : 0;
  if (shieldPct > 0) {
    const shieldTargets = type === 'cleave_slow_shield' ? [att] : allies;
    for (const ally of shieldTargets) {
      const shBefore = ally.shield;
      applyEffect(ally, { type: 'shield', value: shieldPct, duration: dur }, enableAbilities);
      if (ally === att || shieldTargets.length === 1) {
        shieldGained += Math.max(0, Math.round(ally.shield - shBefore));
      }
    }
    parts.push(`เกราะ${shieldTargets.length > 1 ? 'ทีม ' : ' '}${Math.round(shieldPct * 100)}% Max HP`);
  }

  const spGain = typeof sigEffect.sp === 'number' ? sigEffect.sp : 0;
  if (spGain > 0) {
    for (const ally of allies) {
      const spBefore = ally.sp;
      ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + spGain);
      if (ally === att || allies.length === 1) {
        spChanged += Math.max(0, Math.round(ally.sp - spBefore));
      }
    }
    parts.push(`+${spGain} SP`);
  }

  const buffDefVal = typeof sigEffect.buffDef === 'number' ? sigEffect.buffDef : typeof sigEffect.def === 'number' ? sigEffect.def : 0;
  if (buffDefVal > 0) {
    for (const ally of allies) {
      applyEffect(ally, { type: 'buff_def', value: buffDefVal, duration: dur }, enableAbilities);
    }
    parts.push(`บัฟ DEF +${Math.round(buffDefVal * 100)}%`);
  }

  const buffAtkVal = typeof sigEffect.buffAtk === 'number' ? sigEffect.buffAtk : typeof sigEffect.atk === 'number' ? sigEffect.atk : 0;
  if (buffAtkVal > 0) {
    for (const ally of allies) {
      applyEffect(ally, { type: 'buff_atk', value: buffAtkVal, duration: dur }, enableAbilities);
    }
    parts.push(`บัฟ ATK +${Math.round(buffAtkVal * 100)}%`);
  }

  const buffSpdVal =
    typeof sigEffect.buffSpd === 'number'
      ? sigEffect.buffSpd
      : type !== 'cleave_slow_shield' && typeof sigEffect.spd === 'number'
      ? sigEffect.spd
      : 0;
  if (buffSpdVal > 0) {
    for (const ally of allies) {
      applyEffect(ally, { type: 'buff_spd', value: buffSpdVal, duration: dur }, enableAbilities);
    }
    parts.push(`บัฟ SPD +${Math.round(buffSpdVal * 100)}%`);
  }

  const buffCriVal = typeof sigEffect.buffCri === 'number' ? sigEffect.buffCri : typeof sigEffect.cri === 'number' ? sigEffect.cri : 0;
  if (buffCriVal > 0) {
    const criTargets = type === 'crit_burst' ? [att] : allies;
    for (const ally of criTargets) {
      applyEffect(ally, { type: 'buff_cri', value: buffCriVal, duration: dur }, enableAbilities);
    }
    parts.push(`บัฟ CRI +${Math.round(buffCriVal)}%`);
  }

  const bleedChance = typeof sigEffect.bleedChance === 'number' ? sigEffect.bleedChance : 0;
  if (bleedChance > 0 && enemies.length > 0) {
    let bledAny = false;
    for (const en of enemies) {
      if (Math.random() < bleedChance) {
        applyEffect(en, { type: 'bleed', duration: dur }, enableAbilities);
        bledAny = true;
      }
    }
    if (bledAny) parts.push(`เลือดไหล ${dur} เทิร์น`);
  }

  const blindChance = typeof sigEffect.blindChance === 'number' ? sigEffect.blindChance : 0;
  if (blindChance > 0 && enemies.length > 0) {
    let blindedAny = false;
    for (const en of enemies) {
      if (Math.random() < blindChance) {
        applyEffect(en, { type: 'blind', duration: dur }, enableAbilities);
        blindedAny = true;
      }
    }
    if (blindedAny) parts.push(`ตาบอด ${dur} เทิร์น`);
  }

  const slowEnemyVal =
    typeof sigEffect.slowEnemy === 'number'
      ? sigEffect.slowEnemy
      : type === 'cleave_slow_shield' && typeof sigEffect.spd === 'number'
      ? sigEffect.spd
      : 0;
  if (slowEnemyVal > 0 && enemies.length > 0) {
    for (const en of enemies) {
      applyEffect(en, { type: 'debuff_spd', value: slowEnemyVal, duration: dur }, enableAbilities);
    }
    parts.push(`ลด SPD ศัตรู ${Math.round(slowEnemyVal * 100)}%`);
  }

  if (parts.length > 0) {
    appliedEffects.push(`${sigName}: ${parts.join(', ')}`);
  }
  return { healed, shieldGained, spChanged };
}

function applyEffectToTargetCore(
  target: FighterState,
  ef: { type: string; value?: number; duration?: number; stacks?: number; count?: number; sourceId?: string },
  enableAbilities = true
): string | null {
  if (target.hp <= 0) return null;
  if ((ef.type === 'stun' || ef.type === 'paralysis') && hasStatus(target, 'iron_body')) {
    return `ภูมิคุ้มกันสตัน/อัมพาต 100% (กายาเหล็ก)`;
  }
  if (enableAbilities && target.abilityId === 'omniscient_gaze' && isNegativeStatusType(ef.type, ef.value)) {
    return `ภูมิคุ้มกันสถานะลบสมบูรณ์แบบ (${target.abilityName})`;
  }
  if (enableAbilities && ef.type === 'blind' && (target.abilityId === 'hawk_eye' || target.abilityId === 'solar_piercing_crest')) {
    return `ภูมิคุ้มกันตาบอด (${target.abilityName})`;
  }
  if (enableAbilities && ef.type === 'stun' && (target.abilityId === 'colossal_tremor' || target.abilityId === 'lightning_conductor_trunk')) {
    return `ภูมิคุ้มกันสตัน (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'confusion' || ef.type === 'sleep') && target.abilityId === 'nightmare_eater_barrier') {
    return `ภูมิคุ้มกันสับสน/หลับ (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'freeze' || ef.type === 'slow') && target.abilityId === 'abominable_resilience') {
    return `ภูมิคุ้มกันแช่แข็ง/สโลว์ (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'root' || ef.type === 'slow') && target.abilityId === 'sky_rending_talons') {
    return `ภูมิคุ้มกันตรึงร่าง/สโลว์ (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'stun' || ef.type === 'slow') && target.abilityId === 'flash_lightning_fang') {
    return `ภูมิคุ้มกันสตัน/สโลว์ (${target.abilityName})`;
  }
  if (enableAbilities && ef.type === 'blind' && target.abilityId === 'xibalba_night_reaper') {
    return `ภูมิคุ้มกันตาบอด (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'confusion' || ef.type === 'silence') && target.abilityId === 'phantom_chimera_shroud') {
    return `ภูมิคุ้มกันสับสน/ใบ้ (${target.abilityName})`;
  }
  if (enableAbilities && ef.type === 'stone_curse' && target.abilityId === 'petrifying_earth_gaze') {
    return `ภูมิคุ้มกันกลายเป็นหิน (${target.abilityName})`;
  }
  if (enableAbilities && ef.type === 'confusion' && target.abilityId === 'trihead_discord_roar') {
    return `ภูมิคุ้มกันสับสน (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'stun' || ef.type === 'paralysis') && target.abilityId === 'thunder_drum_resonance') {
    return `ภูมิคุ้มกันสตัน/อัมพาต (${target.abilityName})`;
  }
  if (enableAbilities && ef.type === 'freeze' && target.abilityId === 'arctic_gale_dominion') {
    return `ภูมิคุ้มกันแช่แข็ง (${target.abilityName})`;
  }
  if (enableAbilities && ef.type === 'poison' && target.abilityId === 'venomous_bee_hive') {
    return `ภูมิคุ้มกันพิษ (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'blind' || ef.type === 'curse') && target.abilityId === 'eternal_eclipse_coil') {
    return `ภูมิคุ้มกันตาบอด/คำสาป (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'silence' || ef.type === 'confusion') && target.abilityId === 'sacred_bestiary_seal') {
    return `ภูมิคุ้มกันใบ้/สับสน (${target.abilityName})`;
  }
  if (enableAbilities && ef.type === 'stone_curse' && target.abilityId === 'eternal_scarab_carapace') {
    return `ภูมิคุ้มกันกลายเป็นหิน (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'silence' || ef.type === 'sleep') && target.abilityId === 'siren_tidal_lullaby') {
    return `ภูมิคุ้มกันใบ้/หลับ (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'poison' || ef.type === 'curse') && target.abilityId === 'plague_absorbing_plumage') {
    return `ภูมิคุ้มกันพิษ/คำสาป (${target.abilityName})`;
  }
  if (enableAbilities && ef.type === 'root' && target.abilityId === 'living_fleece_sanctuary') {
    return `ภูมิคุ้มกันตรึงร่าง (${target.abilityName})`;
  }
  if (enableAbilities && ef.type === 'poison' && target.abilityId === 'elixir_alchemy_glands') {
    return `ภูมิคุ้มกันพิษ (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'poison' || ef.type === 'confusion') && target.abilityId === 'alicorn_purity_aura') {
    return `ภูมิคุ้มกันพิษ/สับสน (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'silence' || ef.type === 'confusion') && target.abilityId === 'psychic_ant_colony') {
    return `ภูมิคุ้มกันใบ้/สับสน (${target.abilityName})`;
  }
  if (enableAbilities && (ef.type === 'poison' || ef.type === 'curse') && target.abilityId === 'lord_of_flies_feast') {
    return `ภูมิคุ้มกันพิษ/คำสาป (${target.abilityName})`;
  }
  if (enableAbilities) {
    const metalImmuneMsg = checkMetalAbilityStatusImmunity(target, ef.type);
    if (metalImmuneMsg) return metalImmuneMsg;
  }
  const elemResistMsg = rollElementStatusResistance(target, ef.type);
  if (elemResistMsg) return elemResistMsg;
  if (hasStatus(target, 'elemental_ward') && isNegativeStatusType(ef.type, ef.value)) {
    const wardRule = (skillsData.statusRules as any).elemental_ward;
    const statusResistPct = wardRule?.statusResistPct ?? 0.3;
    if (Math.random() < statusResistPct) {
      return `เกราะสลายธาตุ ต้านทานสถานะ [${ef.type}]!`;
    }
  }
  if (enableAbilities && target.abilityId === 'zen_mind' && isNegativeStatusType(ef.type, ef.value)) {
    if (Math.random() < 0.25) {
      return `จิตสงบนิ่ง ต้านทานสถานะลบ (${target.abilityName})`;
    }
  }
  // 4-piece Set Bonus: Titan Granite (ต้านทานสถานะควบคุมผิดปกติ CC Resistance 35%)
  if (
    (ef.type === 'stun' || ef.type === 'paralysis' || ef.type === 'freeze' || ef.type === 'root' || ef.type === 'sleep' || ef.type === 'stone_curse') &&
    target.accessoryStats?.activeSet4pc?.includes('titan_granite')
  ) {
    if (Math.random() < 0.35) {
      return `ต้านทานสถานะ [${ef.type}] 35% (ปราการศิลาไททัน 4 ชิ้น)`;
    }
  }
  const isHardCC = ef.type === 'stun' || ef.type === 'freeze' || ef.type === 'root' || ef.type === 'sleep' || ef.type === 'stone_curse';
  if (isHardCC) {
    const resistChance = Math.min(0.9, target.ccResistStacks * skillsData.statusRules.ccResistancePerStack);
    if (Math.random() < resistChance) return `ต้านทาน ${ef.type}`;
    target.ccResistStacks = Math.min(2, target.ccResistStacks + 1);
    target.ccResistTurns = skillsData.statusRules.ccResistanceDuration;
  }
  if (ef.type === 'cleanse') {
    const debuffTypes = ['burn', 'poison', 'slow', 'blind', 'root', 'stun', 'freeze', 'confusion', 'bleed', 'taunt', 'sleep', 'silence', 'vulnerable', 'stone_curse', 'curse', 'paralysis', 'wine_mist', 'debuff_atk', 'debuff_def', 'debuff_spd', 'debuff_cri', 'debuff_hit'];
    const maxRemove = ef.count ?? 1;
    const removedNames: string[] = [];
    for (let i = 0; i < maxRemove; i++) {
      const idx = target.effects.findIndex(e => debuffTypes.includes(e.type));
      if (idx >= 0) {
        removedNames.push(target.effects.splice(idx, 1)[0].type);
      } else {
        break;
      }
    }
    return removedNames.length ? `ล้างสถานะ (${removedNames.join('+')})` : null;
  }
  if (ef.type === 'dispel') {
    const isBuff = (type: string) =>
      type.startsWith('buff_') ||
      type === 'shield' ||
      type === 'regen' ||
    type === 'regen_pct' ||
      type === 'fire_skin' ||
      type === 'ice_skin' ||
      type === 'berserk' ||
      type === 'counter_stance' ||
      type === 'yata_mirror' ||
      type === 'shadow_clone' ||
      type === 'raging_thunder' ||
      type === 'energy_coat' ||
      type === 'golden_bell_shield' ||
      type === 'elemental_ward' ||
      type === 'iron_body' ||
      type === 'iron_fortress';

    const buffIndices: number[] = [];
    target.effects.forEach((e, idx) => {
      if (isBuff(e.type)) buffIndices.push(idx);
    });

    if (buffIndices.length === 0) return null;

    const count = ef.count ?? 1;
    const removedNames: string[] = [];
    const buffNames: Record<string, string> = {
      buff_atk: 'พลังโจมตี+',
      buff_def: 'พลังป้องกัน+',
      buff_spd: 'ความเร็ว+',
      buff_cri: 'คริติคอล+',
      buff_flee: 'หลบหลีก+',
      buff_hit: 'แม่นยำ+',
      buff_ab: 'เจาะเกราะ+',
      buff_block: 'บล็อก+',
      shield: 'เกราะป้องกัน',
      regen: 'ฟื้นฟูต่อเนื่อง',
      regen_pct: 'ฟื้นฟูต่อเนื่อง',
      fire_skin: 'ผิวกายเพลิง',
      ice_skin: 'ผิวกายเหมันต์',
      berserk: 'คลั่งศึก',
      counter_stance: 'สวนกลับ',
      yata_mirror: 'กระจกยาตะ',
      shadow_clone: 'เงามายา',
      raging_thunder: 'อัสนีคลั่ง',
      energy_coat: 'เกราะพลังงาน',
      golden_bell_shield: 'เกราะระฆังทอง',
      elemental_ward: 'เกราะสลายธาตุ',
      iron_body: 'กายาเหล็ก',
      iron_fortress: 'ค่ายกลปราการเหล็ก',
    };

    for (let c = 0; c < count; c++) {
      if (buffIndices.length === 0) break;
      const randArrIdx = Math.floor(Math.random() * buffIndices.length);
      const targetEffectIdx = buffIndices.splice(randArrIdx, 1)[0];
      const removed = target.effects.splice(targetEffectIdx, 1)[0];
      if (removed) {
        if (removed.type === 'shield' || removed.type === 'golden_bell_shield') {
          target.shield = 0;
        }
        removedNames.push(buffNames[removed.type] || removed.type);
        for (let j = 0; j < buffIndices.length; j++) {
          if (buffIndices[j] > targetEffectIdx) {
            buffIndices[j]--;
          }
        }
      }
    }

    return removedNames.length ? `สลายบัฟ [${removedNames.join(', ')}] ของเป้าหมาย!` : null;
  }
  if (ef.type === 'dispel_and_sp_drain') {
    const cl = applyEffectToTarget(target, { type: 'dispel', count: ef.count ?? 1 }, enableAbilities);
    const spDelta = ef.value ?? 25;
    target.sp = Math.max(0, target.sp - spDelta);
    const dispTag = cl ? `${cl} & ` : '';
    return `${dispTag}ตัด SP -${spDelta}`;
  }
  if (ef.type === 'stun_and_gauge_drain') {
    const stunRes = applyEffectToTarget(target, { type: 'stun', duration: ef.duration ?? 1 }, enableAbilities);
    const drainVal = ef.value ?? 25;
    target.gauge = Math.max(0, target.gauge - drainVal);
    const stunTag = stunRes?.includes('ภูมิคุ้มกันสตัน') ? stunRes : 'ติดสตัน 1 เทิร์น';
    return `${stunTag} & ตัดเกจ -${drainVal}`;
  }
  if (ef.type === 'gauge_change') {
    const delta = ef.value ?? 0;
    target.gauge = Math.max(0, target.gauge + delta);
    return delta >= 0 ? `เกจ +${delta}` : `ลดเกจ ${delta}`;
  }
  if (ef.type === 'sp_change') {
    const delta = ef.value ?? 0;
    target.sp = Math.max(0, Math.min(target.baseStats.maxSp, target.sp + delta));
    return delta >= 0 ? `ฟื้น SP +${delta}` : `ตัด SP ${delta}`;
  }
  if (ef.type === 'heal_pct') {
    if (hasStatus(target, 'stone_curse')) {
      return `กลายเป็นหิน 🗿 ระงับการฟื้นฟู HP!`;
    }
    const heal = target.baseStats.maxHp * (ef.value ?? 0.15);
    target.hp = Math.min(target.baseStats.maxHp, target.hp + heal);
    return `ฟื้นฟู +${Math.round(heal)} HP`;
  }
  if (ef.type === 'shield') {
    if (hasStatus(target, 'vulnerable')) {
      return `เปราะบาง: ป้องกันการสร้างเกราะ!`;
    }
    if (target.effects.some(e => ['golden_bell_shield', 'elemental_ward', 'iron_body', 'iron_fortress'].includes(e.type))) {
      return `ไม่สามารถทับซ้อนกับเกราะวิชาป้องกันได้!`;
    }
    const sh = target.baseStats.maxHp * (ef.value ?? 0.2);
    target.shield = Math.max(target.shield, sh);
    const ex = target.effects.find(e => e.type === 'shield');
    if (ex) ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    else target.effects.push({ type: 'shield', value: ef.value, duration: ef.duration ?? 2 });
    return `เกราะ +${Math.round(sh)}`;
  }
  if (ef.type === 'poison') {
    const ex = target.effects.find(e => e.type === 'poison');
    const addStacks = ef.stacks ?? 1;
    if (ex) {
      ex.stacks = Math.min(skillsData.statusRules.poison.maxStacks, (ex.stacks ?? 1) + addStacks);
      ex.duration = Math.max(ex.duration, ef.duration ?? 3);
    } else {
      target.effects.push({ type: 'poison', stacks: Math.min(2, addStacks), duration: ef.duration ?? 3 });
    }
    return `ติดพิษ`;
  }
  if (ef.type === 'confusion') {
    const ex = target.effects.find(e => e.type === 'confusion');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    } else {
      target.effects.push({ type: 'confusion', duration: ef.duration ?? 2 });
    }
    return `ติดสับสน (${ef.duration ?? 2} เทิร์น)`;
  }
  if (ef.type === 'bleed') {
    const ex = target.effects.find(e => e.type === 'bleed');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    } else {
      target.effects.push({ type: 'bleed', duration: ef.duration ?? 2 });
    }
    return `ติดเลือดไหล (${ef.duration ?? 2} เทิร์น)`;
  }
  if (ef.type === 'taunt') {
    const ex = target.effects.find(e => e.type === 'taunt');
    const srcId = (ef as { sourceId?: string }).sourceId;
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
      if (srcId) ex.sourceId = srcId;
    } else {
      target.effects.push({ type: 'taunt', duration: ef.duration ?? 2, sourceId: srcId });
    }
    return `ติดยั่วยุ (${ef.duration ?? 2} เทิร์น)`;
  }
  if (ef.type === 'sleep') {
    const ex = target.effects.find(e => e.type === 'sleep');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    } else {
      target.effects.push({ type: 'sleep', duration: ef.duration ?? 2 });
    }
    return `ติดหลับใหล (${ef.duration ?? 2} เทิร์น)`;
  }
  if (ef.type === 'silence') {
    const ex = target.effects.find(e => e.type === 'silence');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    } else {
      target.effects.push({ type: 'silence', duration: ef.duration ?? 2 });
    }
    return `ติดใบ้ (${ef.duration ?? 2} เทิร์น)`;
  }
  if (ef.type === 'root') {
    const ex = target.effects.find(e => e.type === 'root');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    } else {
      target.effects.push({ type: 'root', duration: ef.duration ?? 2 });
    }
    return `ติดตรึงร่าง (${ef.duration ?? 2} เทิร์น)`;
  }
  if (ef.type === 'vulnerable') {
    const ex = target.effects.find(e => e.type === 'vulnerable');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    } else {
      target.effects.push({ type: 'vulnerable', duration: ef.duration ?? 2 });
    }
    return `ติดเปราะบาง (${ef.duration ?? 2} เทิร์น)`;
  }
  if (ef.type === 'sp_drain') {
    const delta = ef.value ?? 0;
    target.sp = Math.max(0, target.sp - delta);
    return `ตัด SP -${delta}`;
  }
  if (ef.type === 'burn') {
    const ex = target.effects.find(e => e.type === 'burn');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
      // Option A: Refresh duration + 3% Max HP Ignite Burst damage immediately!
      const burstDmg = Math.max(1, Math.round(target.baseStats.maxHp * 0.03));
      target.hp = Math.max(0, target.hp - burstDmg);
      return `ติดเผาไหม้ซ้ำ (Ignite Burst -${burstDmg} HP!)`;
    } else {
      target.effects.push({ type: 'burn', duration: ef.duration ?? 2 });
      return `ติดเผาไหม้ (${ef.duration ?? 2} เทิร์น)`;
    }
  }
  if (ef.type === 'stone_curse') {
    const ex = target.effects.find(e => e.type === 'stone_curse');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 1);
    } else {
      target.effects.push({ type: 'stone_curse', duration: ef.duration ?? 1 });
    }
    return `กลายเป็นหิน 🗿 (ธาตุดิน ${ef.duration ?? 1} เทิร์น)`;
  }
  if (ef.type === 'curse') {
    const ex = target.effects.find(e => e.type === 'curse');
    if (ex) {
      return `คำสาปมรณะยังคงมีผล`;
    } else {
      target.effects.push({ type: 'curse', duration: 999 }); // Permanent until cleansed
      return `ติดคำสาปมรณะ 🔮 (ลด HP 3%/เทิร์น)`;
    }
  }
  if (ef.type === 'curse_and_silence') {
    applyEffectToTarget(target, { type: 'silence', duration: ef.duration ?? 2 }, enableAbilities);
    applyEffectToTarget(target, { type: 'curse', duration: 999 }, enableAbilities);
    const allBuffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_flee', 'buff_hit', 'buff_ab', 'buff_block', 'shield', 'regen', 'regen_pct', 'fire_skin', 'ice_skin', 'berserk', 'counter_stance', 'yata_mirror', 'shadow_clone', 'raging_thunder', 'energy_coat', 'golden_bell_shield', 'elemental_ward', 'iron_body', 'iron_fortress'];
    target.effects = target.effects.filter(e => !e.type.startsWith('buff_') && !allBuffTypes.includes(e.type));
    target.shield = 0;
    return `ติดใบ้ (2 เทิร์น), ติดคำสาปมรณะ 🔮 และสลายบัฟทั้งหมด!`;
  }
  if (ef.type === 'armor_break') {
    return applyEffectToTarget(target, { type: 'debuff_def', value: ef.value ?? 0.20, duration: ef.duration ?? 2 }, enableAbilities);
  }
  if (ef.type === 'armor_break_and_stun') {
    const defRed = (ef as { defRedPct?: number }).defRedPct ?? ef.value ?? 0.30;
    applyEffectToTarget(target, { type: 'debuff_def', value: defRed, duration: 2 }, enableAbilities);
    const stunRes = applyEffectToTarget(target, { type: 'stun', duration: ef.duration ?? 1 }, enableAbilities);
    const stunTag = stunRes === 'stun' ? 'ติดสตัน (1 เทิร์น)' : stunRes;
    return `ทุบเกราะแตก (ลด DEF ${Math.round(defRed * 100)}% 2 เทิร์น) และ${stunTag}`;
  }
  if (ef.type === 'max_poison_and_armor_break') {
    applyEffectToTarget(target, { type: 'poison', stacks: 2, duration: 3 }, enableAbilities);
    const defRed = (ef as { defRedPct?: number }).defRedPct ?? ef.value ?? 0.30;
    applyEffectToTarget(target, { type: 'debuff_def', value: defRed, duration: 2 }, enableAbilities);
    return `เนตรมรณะพิษอเวจี: ติดพิษสูงสุด 2 ชั้น (3 เทิร์น) & ลด DEF 30% (2 เทิร์น)`;
  }
  if (ef.type === 'dispel_all_and_blind') {
    const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_flee', 'buff_hit', 'buff_ab', 'buff_block', 'shield', 'regen', 'regen_pct', 'fire_skin', 'ice_skin', 'berserk', 'counter_stance', 'yata_mirror', 'shadow_clone', 'raging_thunder', 'energy_coat', 'golden_bell_shield', 'elemental_ward', 'iron_body', 'iron_fortress'];
    target.effects = target.effects.filter(e => !buffTypes.includes(e.type));
    target.shield = 0;
    const blindRes = applyEffectToTarget(target, { type: 'blind', duration: ef.duration ?? 2 }, enableAbilities);
    const blindTag = blindRes?.includes('ภูมิคุ้มกันตาบอด') ? blindRes : 'ติดตาบอด (2 เทิร์น)';
    return `สลายบัฟทั้งหมด และ${blindTag}`;
  }
  if (ef.type === 'fire_skin') {
    const ex = target.effects.find(e => e.type === 'fire_skin');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    } else {
      target.effects.push({ type: 'fire_skin', duration: ef.duration ?? 2 });
    }
    return `ผิวกายเพลิง 🔥 (ดาเมจไฟ+20% & เผาไหม้สะท้อน)`;
  }
  if (ef.type === 'ice_skin') {
    const ex = target.effects.find(e => e.type === 'ice_skin');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    } else {
      target.effects.push({ type: 'ice_skin', duration: ef.duration ?? 2 });
    }
    return `ผิวกายเหมันต์ 🧊 (DEF+20%, SPD-30% & แช่แข็งสะท้อน)`;
  }
  if (ef.type === 'berserk') {
    const ex = target.effects.find(e => e.type === 'berserk');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    } else {
      target.effects.push({ type: 'berserk', duration: ef.duration ?? 2 });
    }
    return `คลั่งศึก 💢 (ATK+30%, SPD+20%, DEF-20%, HIT-10)`;
  }
  if (ef.type === 'paralysis') {
    const ex = target.effects.find(e => e.type === 'paralysis');
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    } else {
      target.effects.push({ type: 'paralysis', duration: ef.duration ?? 2 });
    }
    return `ติดอัมพาต ⚡ (SPD -25%, ชะงัก 60% ${ef.duration ?? 2} เทิร์น)`;
  }
  if (ef.type === 'energy_coat') {
    if (target.effects.some(e => ['golden_bell_shield', 'elemental_ward', 'iron_body', 'iron_fortress'].includes(e.type))) {
      return `ไม่สามารถทับซ้อนกับเกราะวิชาป้องกันได้!`;
    }
    const ex = target.effects.find(e => e.type === 'energy_coat');
    const ratio = ef.value ?? (skillsData.statusRules as any).energy_coat?.damageToSpPct ?? 0.40;
    if (ex) {
      ex.duration = Math.max(ex.duration, ef.duration ?? 3);
      ex.value = ratio;
    } else {
      target.effects.push({ type: 'energy_coat', duration: ef.duration ?? 3, value: ratio });
    }
    return `กางเกราะพลังงาน 🛡️⚡ (Energy Coat: ซับดาเมจ ${Math.round(ratio * 100)}% เข้า SP ${ef.duration ?? 3} เทิร์น)`;
  }
  if (ef.type === 'golden_bell_shield') {
    if (hasStatus(target, 'vulnerable')) {
      return `เปราะบาง: ป้องกันการสร้างเกราะระฆังทอง!`;
    }
    if (hasActiveExclusiveShield(target)) {
      return `ไม่สามารถทับซ้อนกับสกิลเกราะตนเองและเกราะอื่นๆ ได้!`;
    }
    const ratio = ef.value ?? (skillsData.statusRules as any).golden_bell_shield?.shieldHpPct ?? 0.50;
    const sh = Math.round(target.baseStats.maxHp * ratio);
    const dur = Math.min(2, ef.duration ?? 2);
    target.shield = sh;
    target.effects.push({ type: 'golden_bell_shield', value: ratio, duration: dur });
    return `กางเกราะระฆังทอง 🔔 (+${sh} HP เกราะ, SPD -30% นาน ${dur} เทิร์น)`;
  }
  if (ef.type === 'elemental_ward') {
    if (hasActiveExclusiveShield(target)) {
      return `ไม่สามารถทับซ้อนกับสกิลเกราะตนเองและเกราะอื่นๆ ได้!`;
    }
    const wardRule = (skillsData.statusRules as any).elemental_ward;
    const ratio = ef.value ?? wardRule?.elemDmgRedPct ?? 0.4;
    const dur = ef.duration ?? wardRule?.duration ?? 3;
    const resistPct = Math.round((wardRule?.statusResistPct ?? 0.3) * 100);
    const ailmentPct = Math.round((wardRule?.ailmentDmgRedPct ?? 0.3) * 100);
    target.effects.push({ type: 'elemental_ward', value: ratio, duration: dur });
    return `กางเกราะสลายธาตุ 💠 (ลดดาเมจธาตุ -${Math.round(ratio * 100)}%, ต้านทานสถานะ ${resistPct}%, ลดดาเมจพิษ/สับสน/เลือดไหล -${ailmentPct}% นาน ${dur} เทิร์น)`;
  }
  if (ef.type === 'iron_body') {
    if (hasActiveExclusiveShield(target)) {
      return `ไม่สามารถทับซ้อนกับสกิลเกราะตนเองและเกราะอื่นๆ ได้!`;
    }
    const dur = ef.duration ?? 5;
    target.effects = target.effects.filter(e => e.type !== 'stun' && e.type !== 'paralysis');
    target.effects.push({ type: 'iron_body', duration: dur });
    return `เข้าสู่สภาวะกายาเหล็ก 🦾 (DEF+50%, ลดดาเมจผู้ใช้เองลง 30%, CRI+40, SPD-50%, กันสตัน/อัมพาต 100% นาน ${dur} เทิร์น)`;
  }
  if (ef.type === 'iron_fortress') {
    if (hasActiveExclusiveShield(target)) {
      return `ไม่สามารถทับซ้อนกับสกิลเกราะและการป้องกันอื่นๆ ได้!`;
    }
    const fortRule = (skillsData.statusRules as any).iron_fortress;
    const ratio = ef.value ?? fortRule?.dmgRedPct ?? 0.15;
    const dur = ef.duration ?? fortRule?.duration ?? 3;
    target.effects.push({ type: 'iron_fortress', value: ratio, duration: dur });
    return `ค่ายกลปราการเหล็ก 🏰 (ลดดาเมจที่ได้รับ -${Math.round(ratio * 100)}% นาน ${dur} เทิร์น)`;
  }
  if (ef.type === 'shadow_clone') {
    if (hasStatus(target, 'counter_stance')) {
      return `ไม่สามารถใช้เงามายาทับซ้อนกับกระบวนท่าสวนกลับได้!`;
    }
    const dur = ef.duration ?? 6;
    const ex = target.effects.find(e => e.type === 'shadow_clone');
    if (ex) {
      ex.duration = Math.max(ex.duration, dur);
    } else {
      target.effects.push({ type: 'shadow_clone', duration: dur, stacks: 0 });
    }
    return `เงามายา 👥 (นาน ${dur} เทิร์น, โจมตีเสริม +10%/ครั้ง สูงสุด 5 ชั้น)`;
  }
  if (ef.type === 'counter_stance') {
    if (hasStatus(target, 'shadow_clone')) {
      return `ไม่สามารถใช้กระบวนท่าสวนกลับทับซ้อนกับเงามายาได้!`;
    }
    const dur = ef.duration ?? 4;
    const ex = target.effects.find(e => e.type === 'counter_stance');
    if (ex) {
      ex.duration = Math.max(ex.duration, dur);
    } else {
      target.effects.push({ type: 'counter_stance', duration: dur });
    }
    return `กระบวนท่าสวนกลับ ⚔️ (นาน ${dur} เทิร์น)`;
  }
  const ex = target.effects.find(e => e.type === ef.type);
  if (ex) {
    ex.duration = Math.max(ex.duration, ef.duration ?? 2);
    if (ef.value !== undefined) ex.value = ef.value;
  } else {
    target.effects.push({ type: ef.type, value: ef.value, duration: ef.duration ?? 2 });
  }
  return ef.type;
}

export class BattleSession {
  public turn = 0;
  public teamA: TeamState;
  public teamB: TeamState;
  public options: Required<Omit<CombatOptions, 'customSkillsA' | 'customSkillsB' | 'teamALevels' | 'teamAStars' | 'teamBLevels' | 'teamBStars' | 'skillLevelsA' | 'skillLevelsB' | 'accessoryStatsA' | 'accessoryStatsB' | 'teamANatures' | 'teamANatureLevels' | 'teamAAbilityLevels' | 'playerProfileCombatBonuses' | 'teamBNatures' | 'teamAHeldItems' | 'teamAWandState'>> &
    Pick<CombatOptions, 'customSkillsA' | 'customSkillsB' | 'teamALevels' | 'teamAStars' | 'teamBLevels' | 'teamBStars' | 'skillLevelsA' | 'skillLevelsB' | 'accessoryStatsA' | 'accessoryStatsB' | 'teamANatures' | 'teamANatureLevels' | 'teamAAbilityLevels' | 'playerProfileCombatBonuses' | 'teamBNatures' | 'teamAHeldItems' | 'teamAWandState'>;
  public wandStateA: ActiveWandBattleState | null = null;
  public logs: TurnEvent[] = [];
  public consumedHeldItems: Array<{ heroId: string; itemId: BattleItemId }> = [];
  public winner: 'A' | 'B' | 'draw' | null = null;
  private campaignEnrageWarned = false;
  private campaignEnrageTriggered = false;
  private pendingAtbStart: { teamA: number[]; teamB: number[] } | null = null;
  private pendingPreActionAtb: { teamA: number[]; teamB: number[] } | null = null;
  private pendingAtbWaitSec: number | null = null;
  private pendingAtbActorToReset: FighterState | null = null;
  private atbRoundClockSec = 0;

  constructor(teamAHeroIds: string[], teamBHeroIds: string[], options: CombatOptions = {}) {
    const enableSkillEffects = options.enableSkillEffects ?? true;
    this.options = {
      enableSkillEffects,
      enableSameElementBonus: options.enableSameElementBonus ?? enableSkillEffects,
      enableAbilities: options.enableAbilities ?? enableSkillEffects,
      forcedElementAdvantage: options.forcedElementAdvantage ?? 'actual',
      maxTurns: options.maxTurns ?? 100,
      aiIqA: options.aiIqA ?? 3,
      aiIqB: options.aiIqB ?? 2,
      battleStanceA: options.battleStanceA ?? 'balanced',
      battleStanceB: options.battleStanceB ?? 'balanced',
      enableSmartSwapA: options.enableSmartSwapA ?? false,
      enableSmartSwapB: options.enableSmartSwapB ?? ((options.aiIqB ?? 2) >= 3),
      enableCampaignEnrage: options.enableCampaignEnrage ?? false,
      campaignEnrageWarnTurn: options.campaignEnrageWarnTurn ?? CAMPAIGN_ENRAGE_WARN_TURN,
      campaignEnrageTurn: options.campaignEnrageTurn ?? CAMPAIGN_ENRAGE_TURN,
      turnSystem: options.turnSystem ?? 'atb',
      customSkillsA: options.customSkillsA,
      customSkillsB: options.customSkillsB,
      teamALevels: options.teamALevels,
      teamAStars: options.teamAStars,
      teamBLevels: options.teamBLevels,
      teamBStars: options.teamBStars,
      skillLevelsA: options.skillLevelsA,
      skillLevelsB: options.skillLevelsB,
      accessoryStatsA: options.accessoryStatsA,
      accessoryStatsB: options.accessoryStatsB,
      teamANatures: options.teamANatures,
      teamANatureLevels: options.teamANatureLevels,
      teamAAbilityLevels: options.teamAAbilityLevels,
      teamARebirths: options.teamARebirths ?? [],
      teamBRebirths: options.teamBRebirths ?? [],
      playerProfileCombatBonuses: options.playerProfileCombatBonuses,
      teamBNatures: options.teamBNatures,
      teamBAlwaysCastSkill: options.teamBAlwaysCastSkill ?? [],
      teamAHeldItems: options.teamAHeldItems,
      teamAWandState: options.teamAWandState,
    };
    this.wandStateA = options.teamAWandState ? { ...options.teamAWandState } : null;
    this.teamA = {
      side: 'A',
      fighters: teamAHeroIds.map((id, idx) => {
        const f = createFighter(
          id,
          options.customSkillsA?.[idx],
          options.teamALevels?.[idx] ?? 1,
          options.teamAStars?.[idx] ?? 1,
          options.accessoryStatsA?.[idx],
          options.teamANatures?.[idx],
          options.teamANatureLevels?.[idx] ?? 1,
          options.teamAAbilityLevels?.[idx] ?? 0,
          options.teamARebirths?.[idx] ?? 0
        );
        applyPlayerProfileCombatBonusesToFighter(f, options.playerProfileCombatBonuses);
        f.heldItemId = options.teamAHeldItems?.[idx] ?? null;
        f.heldItemUsed = false;
        return f;
      }),
      activeIndex: 0,
      swapCooldown: 0,
      autoCastSignature: true,
      queuedSignature: false,
      queuedSwap: false,
    };
    this.teamB = {
      side: 'B',
      fighters: teamBHeroIds.map((id, idx) => {
        const f = createFighter(id, options.customSkillsB?.[idx], options.teamBLevels?.[idx] ?? 1, options.teamBStars?.[idx] ?? 1, options.accessoryStatsB?.[idx], options.teamBNatures?.[idx], 1, 0, options.teamBRebirths?.[idx] ?? 0);
        if (options.teamBAlwaysCastSkill?.[idx]) {
          f.alwaysCastSkill = true;
        }
        return f;
      }),
      activeIndex: 0,
      swapCooldown: 0,
      autoCastSignature: true,
      queuedSignature: false,
      queuedSwap: false,
    };

    if (this.options.enableAbilities) {
      for (const t of [this.teamA, this.teamB]) {
        for (const f of t.fighters) {
          if (f.abilityId === 'celestial_scales') {
            f.shield = f.baseStats.maxHp * 0.30;
            f.effects.push({ type: 'shield', value: 0.30, duration: 2 });
          }
          if (f.abilityId === 'sacred_white_hide') {
            f.shield = f.baseStats.maxHp * 0.25;
            f.effects.push({ type: 'shield', value: 0.25, duration: 2 });
          }
          if (f.abilityId === 'sacred_white_grace') {
            f.shield = f.baseStats.maxHp * 0.20;
            f.effects.push({ type: 'shield', value: 0.20, duration: 2 });
          }
          if (f.abilityId === 'cape_boss_charge') {
            f.shield = f.baseStats.maxHp * 0.25;
            f.effects.push({ type: 'shield', value: 0.25, duration: 2 });
          }
          if (f.abilityId === 'psychic_ant_colony') {
            addAntSwarmStacks(f, 1);
          }
          if (f.abilityId === 'venomous_bee_hive') {
            addBeeSwarmStacks(f, 3);
          }
        }
      }
    }
    // เริ่มไฟต์: ตรวจสอบลูกอมเปิดจังหวะ (Candy Held Items)
    for (const f of this.teamA.fighters) {
      tryTriggerBattleHeldItem(f, 'battle_start', this.consumedHeldItems);
    }
  }

  private emitHeldItemTrigger(side: 'A' | 'B', f: FighterState, trigger: 'hp_check' | 'sp_check' | 'status_check' | 'lethal_save', events: TurnEvent[]): boolean {
    const res = tryTriggerBattleHeldItem(f, trigger, this.consumedHeldItems);
    if (!res.triggered) return false;
    const ev: TurnEvent = {
      turn: this.turn,
      actorSide: side,
      actorName: f.name,
      targetName: f.name,
      actionType: 'ability',
      actionName: `${res.icon || '🎒'} ${res.itemName}`,
      damage: 0,
      healed: res.healed ?? 0,
      shieldGained: res.shieldGained ?? 0,
      isCrit: false,
      isMiss: false,
      elementMult: 1,
      appliedEffects: [res.summary],
      message: `[เทิร์น ${this.turn}] 🎒 [ยุทธภัณฑ์ติดตัว] ${f.name} ใช้ [${res.itemName}] → ${res.summary}`,
    };
    this.recordEvent(events, ev);
    return true;
  }

  public getActive(team: TeamState): FighterState {
    return team.fighters[team.activeIndex];
  }

  public captureSnapshot(): { teamA: TeamSnapshot; teamB: TeamSnapshot; winner: 'A' | 'B' | 'draw' | null } {
    const snapTeam = (t: TeamState): TeamSnapshot => ({
      side: t.side,
      activeIndex: t.activeIndex,
      swapCooldown: t.swapCooldown,
      fighters: t.fighters.map(f => ({
        id: f.id,
        name: f.name,
        rarity: f.rarity,
        element: f.element,
        role: f.role,
        size: f.size || 'M',
        tribe: f.tribe || getTribeInfo((HERO_MAP.get(f.id) as any)?.tribe).tribe,
        level: f.level ?? 1,
        stars: f.stars ?? 1,
        hp: Math.max(0, f.hp),
        maxHp: f.baseStats.maxHp,
        sp: f.sp,
        maxSp: f.baseStats.maxSp,
        shield: f.shield,
        gauge: f.gauge,
        atb: Math.round(f.atb ?? 0),
        effects: cloneCleanEffects(f.effects),
        reviveUsed: f.reviveUsed,
      })),
    });
    return {
      teamA: snapTeam(this.teamA),
      teamB: snapTeam(this.teamB),
      winner: this.winner,
    };
  }

  private recordEvent(events: TurnEvent[], ev: TurnEvent) {
    if (
      this.pendingPreActionAtb &&
      ev.actionType !== 'swap' &&
      ev.actionType !== 'ko_swap'
    ) {
      if (this.pendingAtbStart) {
        ev.atbStart = this.pendingAtbStart;
      }
      ev.preActionAtb = this.pendingPreActionAtb;
      if (this.pendingAtbWaitSec !== null) {
        ev.atbWaitSec = Number(this.pendingAtbWaitSec.toFixed(3));
      }
      this.pendingAtbStart = null;
      this.pendingPreActionAtb = null;
      this.pendingAtbWaitSec = null;
    }
    if (
      this.pendingAtbActorToReset &&
      (ev.actionType === 'normal' ||
        ev.actionType === 'skill' ||
        ev.actionType === 'signature' ||
        ev.actionType === 'skip')
    ) {
      this.pendingAtbActorToReset.atb = Math.max(0, (this.pendingAtbActorToReset.atb ?? 0) - ATB_MAX);
      this.pendingAtbActorToReset = null;
    }
    ev.snapshot = this.captureSnapshot();
    events.push(ev);
    this.logs.push(ev);
  }

  /** สั่งโบกไม้กายสิทธิ์วาทยากรกลางสนามรบ (ไม่เสียเทิร์นสัตว์เลี้ยง) พร้อมเอฟเฟกต์ On-Cast ทันที */
  public triggerWandCommand(): WandCommandResult {
    const ws = this.wandStateA;
    if (!ws) return { success: false, message: 'ยังไม่ได้สวมใส่ไม้กายสิทธิ์' };
    if (ws.activeTurnsLeft > 0) return { success: false, message: `บทเพลงควบคุมกำลังทำงานอยู่ (เหลือ ${ws.activeTurnsLeft} เทิร์น)` };
    if (ws.usesLeft <= 0) return { success: false, message: 'ใช้ไม้กายสิทธิ์ครบจำนวนครั้งของไฟต์นี้แล้ว' };
    if (ws.cooldownLeft > 0) return { success: false, message: `ไม้กายสิทธิ์ติดคูลดาวน์อีก ${ws.cooldownLeft} เทิร์น` };

    const def = getWandDef(ws.wandId);
    const st = getWandScaledStats(ws.wandId, ws.level);
    const onCast = st.onCast;
    ws.activeTurnsLeft = st.durationTurns;
    ws.usesLeft -= 1;
    ws.cooldownLeft = st.cooldownTurns;

    const impacts: WandOnCastTargetImpact[] = [];
    const summaryParts: string[] = [];
    let totalDmg = 0;
    let totalHeal = 0;
    let totalShield = 0;
    let winnerTriggered = false;
    const appliedLogNotes: string[] = [];

    // 1) ฟื้น SP ทันที (จังหวะมนตรา +3 SP)
    if (onCast.spGain > 0) {
      for (const f of this.teamA.fighters) {
        if (f.hp > 0) f.sp = Math.min(f.baseStats.maxSp, f.sp + onCast.spGain);
      }
      summaryParts.push(`+${onCast.spGain} SP`);
      appliedLogNotes.push(`ฟื้น +${onCast.spGain} SP ฝั่งเรา`);
    }

    // 2) ฮีลทีมตัวเองทันที (พฤกษาเยียวยา / ประสานจตุรธาตุ)
    if (onCast.healPct > 0) {
      for (const ally of this.teamA.fighters) {
        if (ally.hp <= 0) continue;
        const rawHeal = Math.max(1, Math.round(ally.baseStats.maxHp * onCast.healPct * (ally.natureHealShieldMult ?? 1)));
        const before = ally.hp;
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + rawHeal);
        const actualHeal = Math.max(0, Math.round(ally.hp - before));
        totalHeal += actualHeal;
        if (actualHeal > 0) {
          impacts.push({ side: 'A', fighterId: ally.id, fighterName: ally.name, healed: actualHeal });
        }
      }
      if (totalHeal > 0) {
        summaryParts.push(`ฮีล +${totalHeal} HP`);
        appliedLogNotes.push(`ฟื้นฟูทีมรวม +${totalHeal} HP`);
      }
    }

    // 3) สร้างเกราะชั่วคราว 1 เทิร์นให้ทีมตัวเองทันที (ปราการศิลา / ประสานจตุรธาตุ)
    if (onCast.shieldPct > 0) {
      for (const ally of this.teamA.fighters) {
        if (ally.hp <= 0) continue;
        const shAmt = grantWandTempShield(
          ally,
          Math.max(1, Math.round(ally.baseStats.maxHp * onCast.shieldPct * (ally.natureHealShieldMult ?? 1))),
          onCast.shieldDurationTurns || 1
        );
        totalShield += shAmt;
        if (shAmt > 0) {
          const existing = impacts.find(i => i.side === 'A' && i.fighterId === ally.id);
          if (existing) existing.shieldGained = (existing.shieldGained || 0) + shAmt;
          else impacts.push({ side: 'A', fighterId: ally.id, fighterName: ally.name, shieldGained: shAmt });
        }
      }
      if (totalShield > 0) {
        summaryParts.push(`เกราะ +${totalShield} (${onCast.shieldDurationTurns} เทิร์น)`);
        appliedLogNotes.push(`กางเกราะชั่วคราว +${totalShield} (1 เทิร์น)`);
      }
    }

    // 4) ดาเมจทันทีใส่ศัตรูในสนาม (เพลิงโหมบุก / ประสานจตุรธาตุ / คทาสื่อธาตุ — เพดาน Max HP 5,000)
    const activeEnemy = this.getActive(this.teamB);
    if (onCast.damagePct > 0 && activeEnemy && activeEnemy.hp > 0) {
      const cappedMaxHp = Math.min(activeEnemy.baseStats.maxHp, WAND_ON_CAST_MAX_HP_CAP);
      let rawDmg = cappedMaxHp * onCast.damagePct;
      let elemMult = 1;
      let wandEl: ElementId | undefined;
      if (onCast.damageIsElemental) {
        wandEl = (ws.targetElement || def?.element || 'fire') as ElementId;
        elemMult = getElementMultiplier(wandEl, getEffectiveElement(activeEnemy), 'A', this.options.forcedElementAdvantage);
        rawDmg *= elemMult * (1 + st.bonusPct);
      }
      const finalDmg = Math.max(1, Math.round(rawDmg));
      applyShieldedDirectDamage(activeEnemy, finalDmg);
      totalDmg += finalDmg;
      const isKo = activeEnemy.hp <= 0;
      impacts.push({
        side: 'B',
        fighterId: activeEnemy.id,
        fighterName: activeEnemy.name,
        damage: finalDmg,
        elementMult: elemMult,
        elementId: wandEl,
        ko: isKo,
      });
      const elNote = onCast.damageIsElemental && elemMult !== 1 ? ` (ธาตุ ×${elemMult.toFixed(2)})` : '';
      summaryParts.push(`ดาเมจ ${finalDmg}${elNote}`);
      appliedLogNotes.push(`โจมตี ${activeEnemy.name} ${finalDmg} ดาเมจ${elNote}`);

      if (isKo) {
        const nextAliveIdx = this.teamB.fighters.findIndex(f => f.hp > 0);
        if (nextAliveIdx >= 0) {
          this.teamB.activeIndex = nextAliveIdx;
          appliedLogNotes.push(`${activeEnemy.name} หมดสภาพ! ${this.teamB.fighters[nextAliveIdx].name} เข้าสนามแทน`);
        } else {
          this.winner = 'A';
          winnerTriggered = true;
          appliedLogNotes.push(`${activeEnemy.name} หมดสภาพ! ฝ่ายผู้เล่นชนะการต่อสู้!`);
        }
      }
    }

    // 5) สุ่มดีบัพ CC 1 อย่างใส่ศัตรู (จังหวะมนตรา — เคารพภูมิคุ้มกันและกฎบอสผ่าน applyEffectToTarget)
    if (onCast.randomCcAllEnemies && activeEnemy && activeEnemy.hp > 0) {
      const ccType = WAND_RANDOM_CC_POOL[Math.floor(Math.random() * WAND_RANDOM_CC_POOL.length)];
      const ccLabel = WAND_CC_LABELS[ccType] || ccType;
      const resNote = applyEffectToTarget(activeEnemy, { type: ccType, duration: 1 }, this.options.enableAbilities);
      const resisted = Boolean(resNote && (resNote.includes('ภูมิคุ้มกัน') || resNote.includes('ต้านทาน') || resNote.includes('ป้องกันสถานะ')));
      if (resisted) {
        impacts.push({ side: 'B', fighterId: activeEnemy.id, fighterName: activeEnemy.name, resistedCc: ccLabel });
        summaryParts.push(`${activeEnemy.name} ต้านทาน ${ccLabel}`);
        appliedLogNotes.push(resNote || `${activeEnemy.name} ต้านทานสถานะ ${ccLabel}`);
      } else {
        impacts.push({ side: 'B', fighterId: activeEnemy.id, fighterName: activeEnemy.name, appliedCc: ccLabel });
        summaryParts.push(`ติด ${ccLabel} 1 เทิร์น`);
        appliedLogNotes.push(`${activeEnemy.name} ติดสถานะ [${ccLabel}] 1 เทิร์น`);
      }
    }

    const detailSuffix = summaryParts.length > 0 ? ` — ${summaryParts.join(' • ')}` : '';
    const fullMsg = `🪄 ${def?.icon || ''} ${def?.name || 'ไม้กายสิทธิ์'} Lv.${ws.level}: ${def?.commandName || 'เริ่มควบคุมจังหวะ!'}${detailSuffix} (${st.durationTurns} เทิร์น)`;

    const actor = this.getActive(this.teamA);
    if (actor) {
      this.logs.push({
        turn: this.turn,
        actorSide: 'A',
        actorName: actor.name,
        targetName: activeEnemy?.name || '-',
        actionType: 'ability',
        actionName: `🪄 ${def?.name || 'ไม้กายสิทธิ์'} Lv.${ws.level}`,
        damage: totalDmg,
        healed: totalHeal,
        shieldGained: totalShield,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: appliedLogNotes,
        message: `[เทิร์น ${this.turn}] ${fullMsg}`,
        snapshot: this.captureSnapshot(),
      });
    }

    return {
      success: true,
      message: fullMsg,
      impacts,
      winnerTriggered,
    };
  }

  /** นับถอยหลังระยะเวลาและคูลดาวน์ของไม้กายสิทธิ์วาทยากรเมื่อจบเทิร์นฝั่งผู้เล่น */
  public tickPlayerWandAfterTurn(): void {
    tickWandTempShield(this.teamA.fighters);
    const ws = this.wandStateA;
    if (!ws) return;
    if (ws.activeTurnsLeft > 0) {
      if (ws.wandId === 'harmony_conductor') {
        const gain = Math.round(getWandScaledStats(ws.wandId, ws.level).bonusPct);
        for (const f of this.teamA.fighters) {
          if (f.hp > 0) f.gauge = Math.min(100, f.gauge + gain);
        }
      }
      ws.activeTurnsLeft = Math.max(0, ws.activeTurnsLeft - 1);
    } else if (ws.cooldownLeft > 0) {
      ws.cooldownLeft = Math.max(0, ws.cooldownLeft - 1);
    }
  }

  public canSwap(team: TeamState): boolean {
    if (team.fighters.length < 2) return false;
    const backupIdx = 1 - team.activeIndex;
    const backup = team.fighters[backupIdx];
    const active = this.getActive(team);
    return backup.hp > 0 && team.swapCooldown <= 0 && !hasStatus(active, 'root');
  }

  public stepTurn(): TurnEvent[] {
    if (this.winner) return [];
    this.turn++;
    const events: TurnEvent[] = [];

    // โหมดเนื้อเรื่อง: เตือนและเข้าโหมดคลั่ง (ATK ×5) ตามเกณฑ์เทิร์น (ปกติ 25/30 • ยาก 20/25)
    if (this.options.enableCampaignEnrage) {
      const warnTurn = this.options.campaignEnrageWarnTurn ?? CAMPAIGN_ENRAGE_WARN_TURN;
      const enrageTurn = this.options.campaignEnrageTurn ?? CAMPAIGN_ENRAGE_TURN;
      const activeEnemy = this.getActive(this.teamB);
      if (this.turn === warnTurn && !this.campaignEnrageWarned && activeEnemy && activeEnemy.hp > 0) {
        this.campaignEnrageWarned = true;
        events.push({
          turn: this.turn,
          actorSide: 'B',
          actorName: activeEnemy.name,
          targetName: '-',
          actionType: 'ability',
          actionName: '⚠️ คำเตือน: ศัตรูใกล้เข้าสู่โหมดคลั่ง!',
          damage: 0,
          healed: 0,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [],
          message: `[เทิร์น ${this.turn}] ⚠️ คำเตือน! พลังความคลั่งของศัตรูกำลังปะทุ — ศัตรูจะเข้าสู่โหมดคลั่งขีดสุด (ATK ×5) ในเทิร์นที่ ${enrageTurn}! รีบเตรียมรับมือและปิดฉากการต่อสู้!`,
          snapshot: this.captureSnapshot(),
        });
      }
      if (this.turn >= enrageTurn) {
        for (const enemy of this.teamB.fighters) {
          if (enemy.hp > 0 && !enemy.effects.some(e => e.type === 'campaign_enrage')) {
            enemy.effects.push({ type: 'campaign_enrage', duration: 9999 });
          }
        }
        if (!this.campaignEnrageTriggered && activeEnemy && activeEnemy.hp > 0) {
          this.campaignEnrageTriggered = true;
          events.push({
            turn: this.turn,
            actorSide: 'B',
            actorName: activeEnemy.name,
            targetName: '-',
            actionType: 'ability',
            actionName: '🩸 ศัตรูเข้าสู่โหมดคลั่งขีดสุด! (ATK ×5)',
            damage: 0,
            healed: 0,
            shieldGained: 0,
            isCrit: false,
            isMiss: false,
            elementMult: 1,
            appliedEffects: ['campaign_enrage'],
            message: `[เทิร์น ${this.turn}] 🩸 ศัตรูเข้าสู่โหมดคลั่งขีดสุด! ร่างกายแผ่ไอสีแดงเลือด พลังโจมตีเพิ่มขึ้น 5 เท่า (ATK ×5)!`,
            snapshot: this.captureSnapshot(),
          });
        }
      }
    }

    for (const t of [this.teamA, this.teamB]) {
      if (t.fighters.length > 1) {
        const backup = t.fighters[1 - t.activeIndex];
        if (backup.hp > 0) {
          const formula = heroesData.statFormula as { spBackupRegenFlat?: number; spBackupRegenPctPerTurn?: number };
          const spBackupGain =
            formula.spBackupRegenFlat ??
            (formula.spBackupRegenPctPerTurn ? Math.round(backup.baseStats.maxSp * formula.spBackupRegenPctPerTurn) : 10);
          backup.sp = Math.min(backup.baseStats.maxSp, backup.sp + spBackupGain);
        }
      }
      if (t.swapCooldown > 0) t.swapCooldown--;
      let smartSwapReasonTag = '';
      if (!t.queuedSwap && this.canSwap(t)) {
        const smartSwapEnabled = t.side === 'A' ? this.options.enableSmartSwapA : this.options.enableSmartSwapB;
        if (smartSwapEnabled) {
          const oppTeam = t.side === 'A' ? this.teamB : this.teamA;
          const swapEval = evaluateSmartSwap1v1({
            active: this.getActive(t),
            backup: t.fighters[1 - t.activeIndex],
            enemyActive: this.getActive(oppTeam),
            side: t.side,
            forcedElementAdvantage: this.options.forcedElementAdvantage,
          });
          if (swapEval.shouldSwap) {
            t.queuedSwap = true;
            smartSwapReasonTag = swapEval.reasonTag;
          }
        }
      }
      if (t.queuedSwap && this.canSwap(t)) {
        const oldF = this.getActive(t);
        t.activeIndex = 1 - t.activeIndex;
        t.swapCooldown = 3;
        t.queuedSwap = false;
        const newF = this.getActive(t);
        const healAmt = newF.baseStats.maxHp * 0.05;
        newF.hp = Math.min(newF.baseStats.maxHp, newF.hp + healAmt);
        const ev: TurnEvent = {
          turn: this.turn,
          actorSide: t.side,
          actorName: oldF.name,
          targetName: newF.name,
          actionType: 'swap',
          actionName: smartSwapReasonTag ? `สลับตัว ${smartSwapReasonTag}` : 'สลับตัว',
          damage: 0,
          healed: Math.round(healAmt),
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: smartSwapReasonTag ? [`ฟื้น +${Math.round(healAmt)} HP`, smartSwapReasonTag] : [`ฟื้น +${Math.round(healAmt)} HP`],
          message: `[เทิร์น ${this.turn}] ฝั่ง ${t.side} สลับ ${oldF.name} ออก → ส่ง ${newF.name} เข้าสนาม${smartSwapReasonTag ? ` ${smartSwapReasonTag}` : ''} (ฟื้น +${Math.round(healAmt)} HP, SP ${Math.round(newF.sp)}/${newF.baseStats.maxSp})`,
        };
        this.recordEvent(events, ev);
      } else {
        t.queuedSwap = false;
      }
    }

    const runActorTurn = (attTeam: TeamState, defTeam: TeamState) => {
      if (this.winner) return;
      const att = this.getActive(attTeam);
      const def = this.getActive(defTeam);
      if (att.hp <= 0 || def.hp <= 0) return;

      const statusKilled = this.processStartOfTurnStatuses(attTeam, defTeam, events);
      if (statusKilled) {
        this.checkKoAndBackup(attTeam, events);
        return;
      }
      // ตรวจสอบไอเท็มถือต่อสู้ (ล้างสถานะ / ฟื้น HP / ฟื้น SP)
      if (attTeam.side === 'A') {
        this.emitHeldItemTrigger('A', att, 'status_check', events);
        this.emitHeldItemTrigger('A', att, 'hp_check', events);
        this.emitHeldItemTrigger('A', att, 'sp_check', events);
      }

      if (hasStatus(att, 'stun') || hasStatus(att, 'freeze') || hasStatus(att, 'sleep') || hasStatus(att, 'stone_curse')) {
        const ccName = hasStatus(att, 'stone_curse') ? 'กลายเป็นหิน' : hasStatus(att, 'freeze') ? 'แช่แข็ง' : hasStatus(att, 'sleep') ? 'หลับใหล' : 'สตัน';
        const ev: TurnEvent = {
          turn: this.turn,
          actorSide: attTeam.side,
          actorName: att.name,
          targetName: def.name,
          actionType: 'skip',
          actionName: ccName,
          damage: 0,
          healed: 0,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [],
          message: `[เทิร์น ${this.turn}] ${att.name} ติดสถานะ${ccName} ข้ามเทิร์น!`,
        };
        this.recordEvent(events, ev);
        this.tickEndOfTurnStatuses(att);
        return;
      }

      if (hasStatus(att, 'paralysis')) {
        const flinchChance = (skillsData.statusRules as any).paralysis?.flinchChance ?? 0.60;
        if (Math.random() < flinchChance) {
          const ev: TurnEvent = {
            turn: this.turn,
            actorSide: attTeam.side,
            actorName: att.name,
            targetName: def.name,
            actionType: 'skip',
            actionName: 'อัมพาต',
            damage: 0,
            healed: 0,
            shieldGained: 0,
            isCrit: false,
            isMiss: false,
            elementMult: 1,
            appliedEffects: [],
            message: `[เทิร์น ${this.turn}] ⚡ ${att.name} เกิดอาการชะงักจากอัมพาต (Paralysis ${Math.round(flinchChance * 100)}%) ข้ามการโจมตีในเทิร์นนี้!`,
          };
          this.recordEvent(events, ev);
          this.tickEndOfTurnStatuses(att);
          return;
        }
      }

      if (hasStatus(att, 'confusion')) {
        if (Math.random() < 0.60) {
          const selfDmg = applyElementalWardAilmentDmgReduction(att, Math.round(att.baseStats.maxHp * 0.12));
          att.hp = Math.max(0, att.hp - selfDmg);
          const ev: TurnEvent = {
            turn: this.turn,
            actorSide: attTeam.side,
            actorName: att.name,
            targetName: att.name,
            actionType: 'status',
            actionName: 'สับสน',
            damage: selfDmg,
            healed: 0,
            shieldGained: 0,
            isCrit: false,
            isMiss: false,
            elementMult: 1,
            appliedEffects: [],
            message: `[เทิร์น ${this.turn}] 🌀 ${att.name} เกิดอาการสับสนอย่างรุนแรง! หันมาทำร้ายตัวเอง -${selfDmg} HP (12% Max HP) และข้ามการออกท่าในเทิร์นนี้! (HP ${Math.round(att.hp)}/${att.baseStats.maxHp})`,
          };
          this.recordEvent(events, ev);
          this.tickEndOfTurnStatuses(att);
          this.checkKoAndBackup(attTeam, events);
          return;
        } else {
          const confEv: TurnEvent = {
            turn: this.turn,
            actorSide: attTeam.side,
            actorName: att.name,
            targetName: '-',
            actionType: 'status',
            actionName: 'สับสน',
            damage: 0,
            healed: 0,
            shieldGained: 0,
            isCrit: false,
            isMiss: false,
            elementMult: 1,
            appliedEffects: [],
            message: `[เทิร์น ${this.turn}] 🌀 ${att.name} ติดสถานะสับสน แต่สามารถรวบรวมสมาธิตั้งสติได้ และเตรียมออกแอ็กชัน!`,
          };
          this.recordEvent(events, confEv);
        }
      }

      runWithSelfBuffProtection(
        att,
        actor => {
          activeSelfBuffActor1v1 = actor;
        },
        () => this.executeAction(attTeam, defTeam, events)
      );
      this.tickEndOfTurnStatuses(att);
      this.checkKoAndBackup(defTeam, events);
      if (!this.winner) this.checkKoAndBackup(attTeam, events);
    };

    const fAInit = this.getActive(this.teamA);
    const fBInit = this.getActive(this.teamB);
    const spdAInit = getEffectiveStats(fAInit, this.options.enableAbilities).spd;
    const spdBInit = getEffectiveStats(fBInit, this.options.enableAbilities).spd;

    if (this.options.turnSystem !== 'round') {
      let steps = 0;

      while (!this.winner && this.atbRoundClockSec < VIRTUAL_ROUND_SEC && steps < 4) {
        const fA = this.getActive(this.teamA);
        const fB = this.getActive(this.teamB);
        if (fA.hp <= 0 || fB.hp <= 0) break;

        const rateA = computeAtbRate(getEffectiveStats(fA, this.options.enableAbilities).spd);
        const rateB = computeAtbRate(getEffectiveStats(fB, this.options.enableAbilities).spd);
        const dtA = Math.max(0, (ATB_MAX - (fA.atb ?? 0)) / rateA);
        const dtB = Math.max(0, (ATB_MAX - (fB.atb ?? 0)) / rateB);
        const minDt = Math.min(dtA, dtB);

        this.pendingAtbStart = {
          teamA: this.teamA.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
          teamB: this.teamB.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
        };

        fA.atb = (fA.atb ?? 0) + rateA * minDt;
        fB.atb = (fB.atb ?? 0) + rateB * minDt;
        this.atbRoundClockSec += minDt;

        const aReady = (fA.atb ?? 0) >= (fB.atb ?? 0) - 0.001;
        const bReady = (fB.atb ?? 0) >= (fA.atb ?? 0) - 0.001;
        const pickA = aReady && bReady
          ? (rateA === rateB ? Math.random() < 0.5 : rateA > rateB)
          : aReady;

        this.pendingPreActionAtb = {
          teamA: this.teamA.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
          teamB: this.teamB.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
        };
        this.pendingAtbWaitSec = minDt;
        this.pendingAtbActorToReset = pickA ? fA : fB;
        const evStartIdx = events.length;

        if (pickA) {
          runActorTurn(this.teamA, this.teamB);
        } else {
          runActorTurn(this.teamB, this.teamA);
        }
        if (this.pendingAtbActorToReset) {
          this.pendingAtbActorToReset.atb = Math.max(0, (this.pendingAtbActorToReset.atb ?? 0) - ATB_MAX);
          this.pendingAtbActorToReset = null;
        }
        (pickA ? fA : fB).atbPushbackUsedThisCycle = 0;
        (pickA ? fA : fB).bleedOnHitCountThisCycle = 0;
        // อัปเดต snapshot สุดท้ายของเทิร์นนี้หลัง tickEndOfTurnStatuses เพื่อสะท้อนการลดรอบสถานะ CC (stun/freeze/confusion) ทันที
        if (events.length > evStartIdx) {
          events[events.length - 1].snapshot = this.captureSnapshot();
        }
        this.pendingAtbStart = null;
        this.pendingPreActionAtb = null;
        this.pendingAtbWaitSec = null;
        steps++;
      }
      if (this.atbRoundClockSec >= VIRTUAL_ROUND_SEC) {
        this.atbRoundClockSec = Math.max(0, this.atbRoundClockSec % VIRTUAL_ROUND_SEC);
      }
    } else {
      const aFirst = spdAInit === spdBInit ? Math.random() < 0.5 : spdAInit > spdBInit;
      const order: [TeamState, TeamState][] = aFirst
        ? [[this.teamA, this.teamB], [this.teamB, this.teamA]]
        : [[this.teamB, this.teamA], [this.teamA, this.teamB]];

      for (const [attTeam, defTeam] of order) {
        if (this.winner) break;
        runActorTurn(attTeam, defTeam);
      }
    }

    if (!this.winner && this.turn >= this.options.maxTurns) {
      if (this.options.enableCampaignEnrage) {
        this.winner = 'B';
      } else {
        const hpPctA = this.teamA.fighters.reduce((s, f) => s + Math.max(0, f.hp), 0) /
          Math.max(1, this.teamA.fighters.reduce((s, f) => s + f.baseStats.maxHp, 0));
        const hpPctB = this.teamB.fighters.reduce((s, f) => s + Math.max(0, f.hp), 0) /
          Math.max(1, this.teamB.fighters.reduce((s, f) => s + f.baseStats.maxHp, 0));
        this.winner = hpPctA === hpPctB ? 'draw' : hpPctA > hpPctB ? 'A' : 'B';
      }
    }
    if (this.winner && events.length > 0) {
      events[events.length - 1].snapshot = this.captureSnapshot();
    }

    return events;
  }

  private processStartOfTurnStatuses(attTeam: TeamState, defTeam: TeamState, events: TurnEvent[]): boolean {
    const f = this.getActive(attTeam);
    const enemy = this.getActive(defTeam);
    let dotDmg = 0;
    let regenHeal = 0;
    const notes: string[] = [];

    // ฟื้นฟู SP ต้นเทิร์น (spRegen ตาม statFormula ปกติ +6 SP, ถูกระงับเมื่อติดใบ้ Silence)
    if (!hasStatus(f, 'silence') && f.sp < f.baseStats.maxSp) {
      const spGain = Math.min(f.baseStats.maxSp - f.sp, f.baseStats.spRegen);
      f.sp += spGain;
    }

    if (this.options.enableAbilities) {
      if (f.abilityId === 'morning_call' && !f.firstTurnDone) {
        f.firstTurnDone = true;
        const pot = getAbilityPotencyMult(f);
        const procChance = Math.min(0.85, 0.70 + (f.abilityLevel || 0) * 0.02);
        if (Math.random() < procChance) {
          const atkBonus = Math.round(0.10 * pot * 1000) / 1000;
          const criBonus = Math.round(15 * pot);
          f.effects.push({ type: 'buff_atk', value: atkBonus, duration: 1 });
          f.effects.push({ type: 'buff_cri', value: criBonus, duration: 1 });
          notes.push(`Ability [${f.abilityName}] ทำงาน (${Math.round(procChance * 100)}%) ATK+${Math.round(atkBonus * 100)}%, CRI+${criBonus}%`);
        }
      }
      if (f.abilityId === 'kings_majesty') {
        if (Math.random() < 0.60) {
          const h = f.baseStats.maxHp * 0.035;
          regenHeal += h;
          applyEffectToTarget(enemy, { type: 'debuff_atk', value: 0.15, duration: 1 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ฟื้น +${Math.round(h)} HP & ข่มขวัญลด ATK ศัตรู 15%`);
        }
      }
      if (f.abilityId === 'immortal_serpent') {
        if (Math.random() < 0.60) {
          const h = f.baseStats.maxHp * 0.045;
          regenHeal += h;
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ฟื้น +${Math.round(h)} HP`);
        }
      }
      if (f.abilityId === 'antler_blessing') {
        if (Math.random() < 0.55) {
          const h = f.baseStats.maxHp * 0.035;
          regenHeal += h;
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 10);
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ฟื้น +${Math.round(h)} HP, +10 SP${cl ? ` & ${cl}` : ''}`);
        }
      }
      if (f.abilityId === 'mimic_cacophony') {
        if (Math.random() < 0.55) {
          enemy.gauge = Math.max(0, enemy.gauge - 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ตัดเกจศัตรู -8`);
        }
      }
      if (f.abilityId === 'warmth_of_the_flock') {
        if (Math.random() < 0.50) {
          const h = f.baseStats.maxHp * 0.035;
          regenHeal += h;
          notes.push(`Ability [${f.abilityName}] ทำงาน (50%) ฟื้น +${Math.round(h)} HP`);
        }
      }
      if (f.abilityId === 'hot_spring_aura') {
        if (Math.random() < 0.60) {
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ฟื้น +8 SP${cl ? ` & ${cl}` : ''}`);
        }
      }
      if (f.abilityId === 'regenerative_core') {
        if (Math.random() < 0.55) {
          const h = f.baseStats.maxHp * 0.04;
          regenHeal += h;
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ฟื้น +${Math.round(h)} HP${cl ? ` & ${cl}` : ''}`);
        }
      }
      if (f.abilityId === 'buoyant_comfort') {
        if (Math.random() < 0.60) {
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          applyEffectToTarget(f, { type: 'shield', value: 0.05, duration: 2 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ฟื้น +8 SP & เกราะ 5%`);
        }
      }
      if (f.abilityId === 'echolocation_harmony') {
        if (Math.random() < 0.60) {
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 10);
          f.gauge = Math.min(100, f.gauge + 10);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ฟื้น +10 SP & เกจ +10`);
        }
      }
      if (f.abilityId === 'night_confusion_gaze' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'debuff_hit', value: 15, duration: 2 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) สะกดจิต ${enemy.name} ลด HIT -15`);
        }
      }
      if (f.abilityId === 'omniscient_gaze' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'confusion', duration: 2 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) มหาญาณทิพย์ สับสน ${enemy.name} (2 เทิร์น)`);
        }
      }
      if (f.abilityId === 'brain_interference' && enemy.hp > 0) {
        if (Math.random() < 0.25) {
          enemy.gauge = Math.max(0, enemy.gauge - 5);
          notes.push(`Ability [${f.abilityName}] ทำงาน (25%) คลื่นรบกวนสมอง ตัดเกจ ${enemy.name} -5`);
        }
      }
      if (f.abilityId === 'resonance_echo') {
        if (Math.random() < 0.50) {
          applyEffectToTarget(f, { type: 'shield', value: 0.10, duration: 2 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (50%) คลื่นประสานจิต มอบเกราะ 10% Max HP`);
        }
      }
      if (f.abilityId === 'solar_majesty_aura' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          enemy.gauge = Math.max(0, enemy.gauge - 8);
          applyEffectToTarget(enemy, { type: 'blind', duration: 1 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) รัศมีสุริยะ ตัดเกจ ${enemy.name} -8 & ตาบอด 1 เทิร์น`);
        }
      }
      if (f.abilityId === 'condor_dominion_wings' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'debuff_spd', value: 0.15, duration: 2 }, true);
          enemy.gauge = Math.max(0, enemy.gauge - 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ลมกดทับ ลด SPD ${enemy.name} 15% & ตัดเกจ -8`);
        }
      }
      if (f.abilityId === 'pure_breeze_cleanse') {
        if (Math.random() < 0.55) {
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ฟื้น +8 SP${cl ? ` & ${cl}` : ''}`);
        }
      }
      if (f.abilityId === 'swan_dance_guardian') {
        if (Math.random() < 0.60) {
          applyEffectToTarget(f, { type: 'shield', value: 0.05, duration: 2 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) กางเกราะวายุ 5% Max HP`);
        }
      }
      if (f.abilityId === 'sacred_emerald_wind') {
        if (Math.random() < 0.60) {
          const h = f.baseStats.maxHp * 0.04;
          regenHeal += h;
          f.gauge = Math.min(100, f.gauge + 10);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ฟื้น +${Math.round(h)} HP & เกจ +10`);
        }
      }
      if (f.abilityId === 'earth_herbal_snout') {
        if (Math.random() < 0.55) {
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ฟื้น +8 SP${cl ? ` & ${cl}` : ''}`);
        }
      }
      if (f.abilityId === 'earthquake_footsteps' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'debuff_spd', value: 0.15, duration: 2 }, true);
          enemy.gauge = Math.max(0, enemy.gauge - 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ฝีเท้าพสุธา ลด SPD ${enemy.name} 15% & ตัดเกจ -8`);
        }
      }
      if (f.abilityId === 'burrow_safehaven') {
        if (Math.random() < 0.60) {
          applyEffectToTarget(f, { type: 'shield', value: 0.05, duration: 2 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) โพรงดินกำบัง เกราะ 5% Max HP`);
        }
      }
      if (f.abilityId === 'high_ground_blessing') {
        if (Math.random() < 0.60) {
          const h = f.baseStats.maxHp * 0.04;
          regenHeal += h;
          f.gauge = Math.min(100, f.gauge + 10);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) พรพสุธา ฟื้น +${Math.round(h)} HP & เกจ +10`);
        }
      }
      if (f.abilityId === 'wild_canopy_howl' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'debuff_hit', value: 15, duration: 2 }, true);
          enemy.gauge = Math.max(0, enemy.gauge - 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) เสียงกู่ก้อง ลด HIT 15 & ตัดเกจ -8`);
        }
      }
      if (f.abilityId === 'ancient_root_weave' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'debuff_spd', value: 0.15, duration: 2 }, true);
          enemy.gauge = Math.max(0, enemy.gauge - 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) รากไม้พันธนาการ ลด SPD 15% & ตัดเกจ -8`);
        }
      }
      if (f.abilityId === 'eucalyptus_rest') {
        if (Math.random() < 0.55) {
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) กลิ่นยูคาลิปตัส ฟื้น +8 SP${cl ? ` & ${cl}` : ''}`);
        }
      }
      if (f.abilityId === 'seed_of_rebirth') {
        if (Math.random() < 0.60) {
          const h = f.baseStats.maxHp * 0.04;
          regenHeal += h;
          f.gauge = Math.min(100, f.gauge + 10);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) เมล็ดพันธุ์พฤกษา ฟื้น +${Math.round(h)} HP & เกจ +10`);
        }
      }
      if (f.abilityId === 'royal_propolis') {
        if (Math.random() < 0.55) {
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) เกสรนมผึ้ง ฟื้น +8 SP${cl ? ` & ${cl}` : ''}`);
        }
      }
      if (f.abilityId === 'toxic_plumage_flutter' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'debuff_hit', value: 15, duration: 2 }, true);
          enemy.gauge = Math.max(0, enemy.gauge - 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) สลัดขนนกพิษ ลด HIT 15 & ตัดเกจ -8`);
        }
      }
      if (f.abilityId === 'regenerative_toxic_skin') {
        if (Math.random() < 0.60) {
          const h = f.baseStats.maxHp * 0.035;
          regenHeal += h;
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 10);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) กายางอกเซลล์พิษ ฟื้น +${Math.round(h)} HP & +10 SP`);
        }
      }
      if (f.abilityId === 'conotoxin_harpoon' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'debuff_spd', value: 0.18, duration: 2 }, true);
          enemy.gauge = Math.max(0, enemy.gauge - 10);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ฉมวกอัมพาต ลด SPD 18% & ตัดเกจ -10`);
        }
      }
      if (f.abilityId === 'miracle_blue_blood') {
        if (Math.random() < 0.60) {
          const h = f.baseStats.maxHp * 0.04;
          regenHeal += h;
          f.gauge = Math.min(100, f.gauge + 10);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) โลหิตคราม ฟื้น +${Math.round(h)} HP & เกจ +10`);
        }
      }
      if (f.abilityId === 'sonar_ice_horn' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'debuff_spd', value: 0.15, duration: 2 }, true);
          enemy.gauge = Math.max(0, enemy.gauge - 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) โซนาร์งาเหมันต์ ลด SPD 15% & ตัดเกจ -8`);
        }
      }
      if (f.abilityId === 'krill_bio_antifreeze') {
        if (Math.random() < 0.55) {
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) สารต้านเยือกแข็ง ฟื้น +8 SP${cl ? ` & ${cl}` : ''}`);
        }
      }
      if (f.abilityId === 'canary_of_the_sea') {
        if (Math.random() < 0.60) {
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          applyEffectToTarget(f, { type: 'shield', value: 0.05, duration: 2 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) วารีขาว ฟื้น +8 SP & เกราะ 5%`);
        }
      }
      if (f.abilityId === 'aurora_tundra_blessing') {
        if (Math.random() < 0.60) {
          const h = f.baseStats.maxHp * 0.04;
          regenHeal += h;
          f.gauge = Math.min(100, f.gauge + 10);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) มหาพรแสงเหนือ ฟื้น +${Math.round(h)} HP & เกจ +10`);
        }
      }
      if (f.abilityId === 'cunning_dark_wings' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'debuff_hit', value: 15, duration: 2 }, true);
          enemy.gauge = Math.max(0, enemy.gauge - 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ปีกทมิฬ ลด HIT 15 & ตัดเกจ -8`);
        }
      }
      if (f.abilityId === 'vampire_cloak_veil' && enemy.hp > 0) {
        if (Math.random() < 0.60) {
          applyEffectToTarget(enemy, { type: 'debuff_spd', value: 0.15, duration: 2 }, true);
          enemy.gauge = Math.max(0, enemy.gauge - 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ม่านปีกมาร ลด SPD 15% & ตัดเกจ -8`);
        }
      }
      if (f.abilityId === 'undying_adaptation') {
        if (Math.random() < 0.55) {
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ชีพจรอมตะ ฟื้น +8 SP${cl ? ` & ${cl}` : ''}`);
        }
      }
      if (f.abilityId === 'gecko_regenerative_cells') {
        if (Math.random() < 0.60) {
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          applyEffectToTarget(f, { type: 'shield', value: 0.05, duration: 2 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) เซลล์งอกใหม่ ฟื้น +8 SP & เกราะ 5%`);
        }
      }
      if (f.abilityId === 'miracle_organ_regeneration') {
        if (Math.random() < 0.60) {
          const h = f.baseStats.maxHp * 0.04;
          regenHeal += h;
          f.gauge = Math.min(100, f.gauge + 10);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) กายางอกเซลล์อัศจรรย์ ฟื้น +${Math.round(h)} HP & เกจ +10`);
        }
      }
      if (f.abilityId === 'whirlpool_mist_regen') {
        if (Math.random() < 0.55) {
          const h = f.baseStats.maxHp * 0.04;
          regenHeal += h;
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 5);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) หมอกวนสมุทร ฟื้น +${Math.round(h)} HP & +5 SP`);
        }
      }
      if (f.abilityId === 'frilled_sun_flare' && enemy.hp > 0) {
        if (Math.random() < 0.55) {
          applyEffectToTarget(enemy, { type: 'blind', duration: 1 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) แผงคอสุริยัน แสงวาบทำให้ศัตรูตาบอด 1 เทิร์น`);
        }
      }
      if (f.abilityId === 'gentle_solar_fleece') {
        if (Math.random() < 0.60) {
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          applyEffectToTarget(f, { type: 'shield', value: 0.08, duration: 2 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ปุยขนสุริยะ เกราะ 8%${cl ? ` & ${cl}` : ''}`);
        }
      }
      if (f.abilityId === 'sacred_white_grace') {
        const h = f.baseStats.maxHp * 0.05;
        regenHeal += h;
        const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
        notes.push(`Ability [${f.abilityName}] ทำงาน บารมีคชสารเผือก ฟื้น +${Math.round(h)} HP${cl ? ` & ${cl}` : ''}`);
      }
      if (f.abilityId === 'motion_dazzle_stripes' && enemy.hp > 0) {
        if (Math.random() < 0.55) {
          applyEffectToTarget(enemy, { type: 'blind', duration: 1 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ลายพรางแถบสายฟ้า ทำให้ศัตรูตาบอด 1 เทิร์น`);
        }
      }
      if (f.abilityId === 'high_voltage_organ' && enemy.hp > 0) {
        if (Math.random() < 0.50) {
          applyEffectToTarget(enemy, { type: 'paralysis', duration: 2 }, true);
          enemy.gauge = Math.max(0, enemy.gauge - 10);
          notes.push(`Ability [${f.abilityName}] ทำงาน (50%) อวัยวะไฟฟ้าแรงดันสูง 860V ปล่อยกระแสไฟฟ้าแรงสูงทำให้ศัตรูติดอัมพาต 2 เทิร์น & ตัดเกจ -10`);
        }
      }
      if (f.abilityId === 'zen_mind') {
        if (Math.random() < 0.40) {
          applyEffectToTarget(f, { type: 'energy_coat', duration: 2 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (40%) จิตสงบนิ่ง กางเกราะพลังงาน (Energy Coat 2 เทิร์น ซับดาเมจ 40% เข้า SP)`);
        }
      }
      if (f.abilityId === 'eimer_organ_reflex') {
        if (Math.random() < 0.55) {
          f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
          f.gauge = Math.min(100, f.gauge + 6);
          notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ประสาทเอเมอร์ไวพริบตา ฟื้น +8 SP & เกจ +6`);
        }
      }
      if (f.abilityId === 'spiral_horn_resonance') {
        if (Math.random() < 0.60) {
          const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          notes.push(`Ability [${f.abilityName}] ทำงาน (60%) เขาม้วนสะท้อนคลื่น${cl ? ` (${cl})` : ''}`);
        }
      }
      if (f.abilityId === 'galvanic_life_pulse') {
        const h = f.baseStats.maxHp * 0.05;
        regenHeal += h;
        const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
        notes.push(`Ability [${f.abilityName}] ทำงาน ชีพจรกัลวานิก ฟื้น +${Math.round(h)} HP${cl ? ` & ${cl}` : ''}`);
      }
      if (f.abilityId === 'thorn_regrowth' && !hasStatus(f, 'stone_curse')) {
        const h = f.baseStats.maxHp * 0.04;
        regenHeal += h;
        notes.push(`Ability [${f.abilityName}] ฟื้นฟูชีวาหนามงอกเงย +${Math.round(h)} HP`);
      }
      if (f.abilityId === 'ironwood_regrowth' && !hasStatus(f, 'stone_curse')) {
        const h = f.baseStats.maxHp * 0.04;
        regenHeal += h;
        notes.push(`Ability [${f.abilityName}] ทำงาน รากไม้พฤกษาฟื้นชีพ +${Math.round(h)} HP`);
      }
      if (f.abilityId === 'petrifying_earth_gaze' && enemy.hp > 0 && Math.random() < 0.50) {
        applyEffectToTarget(enemy, { type: 'slow', duration: 2 }, true);
        applyEffectToTarget(enemy, { type: 'debuff_hit', value: 12, duration: 2 }, true);
        notes.push(`Ability [${f.abilityName}] ทำงาน (50%) เนตรศิลาทำให้ ${enemy.name} ติด Slow & ลด HIT -12`);
      }
      if (f.abilityId === 'celestial_gale_tempo' && enemy.hp > 0 && Math.random() < 0.55) {
        f.gauge = Math.min(100, f.gauge + 10);
        enemy.gauge = Math.max(0, enemy.gauge - 8);
        notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ปีกเทวาวายุ เร่งเกจ +10 & ตัดเกจ ${enemy.name} -8`);
      }
      if (f.abilityId === 'thunder_drum_resonance' && enemy.hp > 0 && Math.random() < 0.55) {
        applyEffectToTarget(enemy, { type: 'paralysis', duration: 2 }, true);
        enemy.gauge = Math.max(0, enemy.gauge - 8);
        notes.push(`Ability [${f.abilityName}] ทำงาน (55%) กลองอัสนี ทำให้ ${enemy.name} ติดอัมพาต 2 เทิร์น & ตัดเกจ -8`);
      }
      if (f.abilityId === 'arctic_gale_dominion' && enemy.hp > 0 && Math.random() < 0.55) {
        applyEffectToTarget(enemy, { type: 'debuff_spd', value: 0.15, duration: 2 }, true);
        enemy.gauge = Math.max(0, enemy.gauge - 8);
        notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ลมหนาวขอบฟ้า ลด SPD ${enemy.name} 15% & ตัดเกจ -8`);
      }
      if (f.abilityId === 'illusive_leaf_trickery' && enemy.hp > 0 && Math.random() < 0.55) {
        const picked = Math.random() < 0.55 ? 'confusion' : 'root';
        applyEffectToTarget(enemy, { type: picked, duration: picked === 'confusion' ? 2 : 1 }, true);
        notes.push(`Ability [${f.abilityName}] ทำงาน (55%) ใบไม้มายา ทำให้ ${enemy.name} ติด ${picked === 'confusion' ? 'สับสน 2 เทิร์น' : 'ตรึงร่าง 1 เทิร์น'}`);
      }
      if (f.abilityId === 'eternal_eclipse_coil' && enemy.hp > 0 && Math.random() < 0.50) {
        applyEffectToTarget(enemy, { type: 'blind', duration: 1 }, true);
        enemy.gauge = Math.max(0, enemy.gauge - 8);
        notes.push(`Ability [${f.abilityName}] ทำงาน (50%) รัตติกาลคราส ทำให้ ${enemy.name} ตาบอด 1 เทิร์น & ตัดเกจ -8`);
      }
      if (f.abilityId === 'sacred_bestiary_seal' && enemy.hp > 0 && Math.random() < 0.60) {
        const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
        applyEffectToTarget(enemy, { type: 'debuff_atk', value: 0.15, duration: 2 }, true);
        notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ผนึกเก้าเนตร ลด ATK ${enemy.name} 15%${cl ? ` & ${cl}` : ''}`);
      }
      if (f.abilityId === 'eternal_scarab_carapace' && Math.random() < 0.60) {
        applyEffectToTarget(f, { type: 'shield', value: 0.05, duration: 2 }, true);
        notes.push(`Ability [${f.abilityName}] ทำงาน (60%) กางเกราะปฐพี 5% Max HP`);
      }
      if ((f.abilityId === 'siren_tidal_lullaby' || f.abilityId === 'sacred_amrita_spout') && Math.random() < 0.60) {
        const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
        const h = f.baseStats.maxHp * 0.04;
        regenHeal += h;
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 6);
        notes.push(`Ability [${f.abilityName}] ทำงาน (60%) บทเพลงวารี ฟื้น +${Math.round(h)} HP, +6 SP${cl ? ` & ${cl}` : ''}`);
      }
      if (f.abilityId === 'sacred_simurgh_feathers' && Math.random() < 0.60) {
        const h = f.baseStats.maxHp * 0.04;
        regenHeal += h;
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
        notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ขนนกซีมูร์ก ฟื้น +${Math.round(h)} HP & +8 SP`);
      }
      if (f.abilityId === 'solar_crow_guidance' && Math.random() < 0.60) {
        f.gauge = Math.min(100, f.gauge + 10);
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
        notes.push(`Ability [${f.abilityName}] ทำงาน (60%) แสงสุริยเทพ เร่งเกจ +10 & ฟื้น +8 SP`);
      }
      if (f.abilityId === 'plague_absorbing_plumage' && Math.random() < 0.65) {
        const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
        const h = f.baseStats.maxHp * 0.04;
        regenHeal += h;
        notes.push(`Ability [${f.abilityName}] ทำงาน (65%) ขนขาวพิสุทธิ์ ฟื้น +${Math.round(h)} HP${cl ? ` & ${cl}` : ''}`);
      }
      if (f.abilityId === 'living_fleece_sanctuary' && Math.random() < 0.60) {
        const h = f.baseStats.maxHp * 0.05;
        regenHeal += h;
        applyEffectToTarget(f, { type: 'shield', value: 0.05, duration: 2 }, true);
        notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ปุยขนพฤกษา ฟื้น +${Math.round(h)} HP & เกราะ 5%`);
      }
      if (f.abilityId === 'elixir_alchemy_glands' && Math.random() < 0.60) {
        const h = f.baseStats.maxHp * 0.04;
        regenHeal += h;
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 10);
        notes.push(`Ability [${f.abilityName}] ทำงาน (60%) ต่อมโอสถทอง ฟื้น +${Math.round(h)} HP & +10 SP`);
      }
      if (f.abilityId === 'lord_of_flies_feast' && Math.random() < 0.65) {
        const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
        f.gauge = Math.min(100, f.gauge + 6);
        notes.push(`Ability [${f.abilityName}] ทำงาน (65%) ฝูงแมลงวันกลืนมลทิน ฟื้น +8 SP, เร่งเกจ +6${cl ? ` & ${cl}` : ''}`);
      }
      if (f.abilityId === 'alicorn_purity_aura' && Math.random() < 0.65) {
        const cl = applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
        const h = f.baseStats.maxHp * 0.04;
        regenHeal += h;
        notes.push(`Ability [${f.abilityName}] ทำงาน (65%) รัศมีเขาศักดิ์สิทธิ์ ฟื้น +${Math.round(h)} HP${cl ? ` & ${cl}` : ''}`);
      }
      if (f.abilityId === 'psychic_ant_colony') {
        const curAnts = getAntSwarmCount(f);
        if (curAnts < 3 && (curAnts === 0 || Math.random() < 0.75)) {
          addAntSwarmStacks(f, 1);
          notes.push(`🐜 Ability [${f.abilityName}] เรียกมดพิทักษ์ +1 ตัว (${getAntSwarmCount(f)}/3)`);
        }
        if (!hasStatus(f, 'stone_curse') && f.hp < f.baseStats.maxHp * 0.90 && getAntSwarmCount(f) >= 1) {
          consumeAntSwarmStacks(f, 1);
          const h = f.baseStats.maxHp * 0.10;
          regenHeal += h;
          notes.push(`🐜 มดงานสละตนรักษา +${Math.round(h)} HP (มดหายไป 1 ตัว, เหลือ ${getAntSwarmCount(f)}/3)`);
        }
      }
      if (f.abilityId === 'venomous_bee_hive') {
        const addedBees = replenishBeeSwarmAtTurnStart(f);
        if (addedBees > 0) {
          notes.push(`🐝 Ability [${f.abilityName}] เสกผึ้งพิทักษ์ +${addedBees} ตัว (${getBeeSwarmCount(f)}/3)`);
        }
      }
      const metalStartRes = applyMetalStartOfTurnAbilities({
        actor: f,
        allies: [f],
        enemies: enemy.hp > 0 ? [enemy] : [],
        isTeamMode: false,
        applyEffect: (t, ef, en) => applyEffectToTarget(t, ef, en),
      });
      if (metalStartRes.selfHeal > 0) regenHeal += metalStartRes.selfHeal;
      for (const n of metalStartRes.notes) notes.push(n);
    }

    if (this.options.enableSkillEffects) {
      const dotReduction = this.options.enableAbilities && f.abilityId === 'mud_hide' ? 0.60 : (this.options.enableAbilities && f.abilityId === 'duat_soul_eater' ? 0.65 : 1.0);
      const venomDotMult = enemy.accessoryStats?.activeSet4pc?.includes('venomous_oracle') ? 1.25 : 1.0;
      let statusDotDmg = 0;
      let thunderSelfDmg = 0;
      for (const ef of f.effects) {
        if (ef.type === 'burn') {
          const wineMistMult = hasStatus(f, 'wine_mist') ? 1.5 : 1.0;
          const d = f.baseStats.maxHp * skillsData.statusRules.burn.hpLossPctPerTurn * dotReduction * wineMistMult * venomDotMult;
          statusDotDmg += d;
          notes.push(wineMistMult > 1 ? `เผาไหม้สุราทวีคูณ -${Math.round(d)}` : `เผาไหม้ -${Math.round(d)}`);
        }
        if (ef.type === 'poison') {
          const stacks = ef.stacks ?? 1;
          const poisonRule = skillsData.statusRules.poison as { hpLossPctPerTurn: number; maxHpLossPctPerTurn?: number };
          const poisonPct = Math.min(poisonRule.maxHpLossPctPerTurn ?? 0.08, poisonRule.hpLossPctPerTurn * stacks);
          const d = applyElementalWardAilmentDmgReduction(f, f.baseStats.maxHp * poisonPct * dotReduction * venomDotMult);
          statusDotDmg += d;
          notes.push(`พิษ(${stacks}) -${Math.round(d)}`);
        }
        if (ef.type === 'curse') {
          const d = f.baseStats.maxHp * skillsData.statusRules.curse.hpLossPctPerTurn * dotReduction * venomDotMult;
          statusDotDmg += d;
          notes.push(`คำสาปมรณะ 🔮 -${Math.round(d)} HP`);
        }
        if (ef.type === 'regen' || ef.type === 'regen_pct') {
          const h = f.baseStats.maxHp * (ef.value ?? 0.06);
          regenHeal += h;
          notes.push(`ฟื้นฟูป่า +${Math.round(h)}`);
        }
        if (ef.type === 'raging_thunder') {
          const isSelf = Math.random() < 0.30;
          const thunderTarget = isSelf ? f : enemy;
          const K = heroesData.statFormula.defConstantK;
          const tDef = getEffectiveStats(thunderTarget, this.options.enableAbilities).def;
          const tDmg = Math.max(1, f.baseStats.atk * 0.70 * (K / (K + tDef)) * (0.95 + Math.random() * 0.1));
          if (thunderTarget === f) {
            thunderSelfDmg += tDmg;
            notes.push(`⚡💥 อัสนีคลั่งแฉลบผ่าตนเอง! -${Math.round(tDmg)} HP`);
          } else {
            let remThunder = tDmg;
            if (thunderTarget.shield > 0) {
              const abs = Math.min(thunderTarget.shield, remThunder);
              thunderTarget.shield -= abs;
              remThunder -= abs;
            }
            thunderTarget.hp = Math.max(0, thunderTarget.hp - remThunder);
            notes.push(`⚡ อัสนีคลั่งผ่าใส่ ${thunderTarget.name}! -${Math.round(tDmg)} HP`);
          }
        }
      }
      const startDotCapPct = (skillsData.statusRules as { startOfTurnDotMaxHpPctCap?: number }).startOfTurnDotMaxHpPctCap ?? 0.12;
      const maxStartDotDmg = f.baseStats.maxHp * startDotCapPct;
      if (statusDotDmg > maxStartDotDmg) {
        statusDotDmg = maxStartDotDmg;
        notes.push(`เพดาน DoT สูงสุด ${Math.round(startDotCapPct * 100)}%`);
      }
      dotDmg += statusDotDmg + thunderSelfDmg;
    }

    if (hasStatus(f, 'stone_curse')) {
      if (regenHeal > 0) notes.push(`กลายเป็นหิน 🗿 ระงับการฟื้นฟูทั้งหมด!`);
      regenHeal = 0;
    }

    if (dotDmg > 0 || regenHeal > 0 || notes.length > 0) {
      f.hp = Math.min(f.baseStats.maxHp, f.hp - dotDmg + regenHeal);
      const ev: TurnEvent = {
        turn: this.turn,
        actorSide: attTeam.side,
        actorName: f.name,
        targetName: enemy.name,
        actionType: 'status',
        actionName: notes.join(', '),
        damage: Math.round(dotDmg),
        healed: Math.round(regenHeal),
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: [],
        message: `[เทิร์น ${this.turn}] ต้นเทิร์นของ ${f.name}: ${notes.join(', ')} (HP ${Math.max(0, Math.round(f.hp))}/${Math.round(f.baseStats.maxHp)})`,
      };
      this.recordEvent(events, ev);
    }

    return f.hp <= 0;
  }

  private tickEndOfTurnStatuses(f: FighterState) {
    if (f.ccResistTurns > 0) {
      f.ccResistTurns--;
      if (f.ccResistTurns <= 0) f.ccResistStacks = 0;
    }
    if (f.hp > 0) {
      if (f.accessoryStats?.activeSet4pc?.includes('abyssal_leviathan')) {
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 6);
      }
      if (f.accessoryStats?.activeSet4pc?.includes('sacred_lotus')) {
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 4);
      }
    }
    // คำนวณการลดรอบสถานะทั้งหมด (รวม stun / freeze / sleep / stone_curse / confusion) ตามรอบ ATB ของตัวละครนั้นๆ (1 รอบ = -1 เทิร์น)
    f.effects = tickFighterEndOfTurnEffects(f.effects);
    if (!hasStatus(f, 'shield') && !hasStatus(f, 'golden_bell_shield')) f.shield = 0;
  }

  private executeAction(attTeam: TeamState, defTeam: TeamState, events: TurnEvent[]) {
    const att = this.getActive(attTeam);
    const sigCfg = heroesData.signatureByClass[att.rarity];
    const isSilenced = hasStatus(att, 'silence');
    if (!isSilenced) {
      att.gauge = Math.min(100, att.gauge + sigCfg.gainPerTurn);
    }

    const shouldCastSig = !isSilenced && att.gauge >= 100 && (attTeam.autoCastSignature || attTeam.queuedSignature || attTeam.side === 'B');
    if (shouldCastSig) {
      const heroDef = HERO_MAP.get(att.id) as { customSigMult?: number } | undefined;
      const sigDmgMult = heroDef?.customSigMult !== undefined ? heroDef.customSigMult : sigCfg.damageMult;
      const aiIqSig: AiIqTier = attTeam.side === 'A' ? this.options.aiIqA : this.options.aiIqB;
      const curHold = (att as FighterState & { sigHoldTurns?: number }).sigHoldTurns ?? 0;
      const holdSig = shouldHoldSupportSignature({
        sigDmgMult,
        aiIq: aiIqSig,
        holdTurns: curHold,
        alliesOnField: [att],
        forceCast: attTeam.queuedSignature,
      });
      if (holdSig) {
        (att as FighterState & { sigHoldTurns?: number }).sigHoldTurns = curHold + 1;
      } else {
        (att as FighterState & { sigHoldTurns?: number }).sigHoldTurns = 0;
        att.gauge -= 100;
        attTeam.queuedSignature = false;
        att.sigUsedCount++;
        const sigEffMeta = att.signatureEffect as { chance?: number; target?: string; count?: number } | undefined;
        const customSigChance = sigEffMeta?.chance;
        const effectiveSigMult =
          sigEffMeta?.target === 'random_enemies'
            ? sigDmgMult * Math.max(1, Number(sigEffMeta.count) || 3)
            : sigDmgMult;
        this.performHit(attTeam, defTeam, 'signature', att.signatureName, effectiveSigMult, att.element, {
          sigEffect: att.signatureEffect,
          sigEffectChance: customSigChance ?? sigCfg.effectChance,
        }, events);
        return;
      }
    }

    if (!this.options.enableSkillEffects) {
      const pureSlots: [number, number][] = [
        [0.10, 2.2],
        [0.15, 1.8],
        [0.20, 1.6],
        [0.20, 1.6],
      ];
      for (const [p, m] of pureSlots) {
        if (Math.random() < p) {
          this.performHit(attTeam, defTeam, 'skill', 'สกิลธาตุ', m, att.element, {}, events);
          return;
        }
      }
      this.performHit(attTeam, defTeam, 'normal', 'โจมตีธรรมดา', 1.0, att.element, {}, events);
      return;
    }

    if (!isSilenced) {
      const def = this.getActive(defTeam);
      const skillLevels = attTeam.side === 'A' ? this.options.skillLevelsA : this.options.skillLevelsB;
      const aiIq: AiIqTier = attTeam.side === 'A' ? this.options.aiIqA : this.options.aiIqB;
      const stance: BattleStance = attTeam.side === 'A' ? this.options.battleStanceA : this.options.battleStanceB;
      const stanceCfg = BATTLE_STANCE_CONFIG[stance];
      const eligibleSkills: Array<{ sk: (typeof skillsData.skills)[number]; spCost: number }> = [];

      for (const slotId of att.skillSlots) {
        const sk = SKILL_MAP.get(slotId);
        if (!sk) continue;
        // ป้องกันการร่ายวิชาลับเงามายาและกระบวนท่าสวนกลับซ้ำหรือทับซ้อนกัน
        if (sk.id === 'secret_l' && (hasStatus(att, 'shadow_clone') || hasStatus(att, 'counter_stance'))) continue;
        if (sk.id === 'secret_m2' && (hasStatus(att, 'counter_stance') || hasStatus(att, 'shadow_clone'))) continue;
        // ป้องกันการร่ายสกิลเกราะทับซ้อนกับเกราะตนเองและเกราะอื่นๆ
        if ((sk.id === 'defense_s' || sk.id === 'defense_m1' || sk.id === 'defense_l') && hasActiveExclusiveShield(att)) continue;
        if (sk.damageMult === 0 && sk.effects.every((e: any) => e.type === 'shield') && hasActiveExclusiveShield(att)) continue;
        const spCost = getSkillSpCost(sk.tier, sk.id);
        if (att.sp < spCost) continue;
        eligibleSkills.push({ sk, spCost });
      }

      // บอสโหมดเนื้อเรื่อง: หาก SP ไม่พอสกิลใดเลย ยังคงสุ่มใช้สกิลที่ติดตั้งไว้ (จ่ายเท่าที่มี) เพื่อไม่ให้ตีปกติ
      if (att.alwaysCastSkill && eligibleSkills.length === 0) {
        for (const slotId of att.skillSlots) {
          const sk = SKILL_MAP.get(slotId);
          if (!sk) continue;
          if (sk.id === 'secret_l' && (hasStatus(att, 'shadow_clone') || hasStatus(att, 'counter_stance'))) continue;
          if (sk.id === 'secret_m2' && (hasStatus(att, 'counter_stance') || hasStatus(att, 'shadow_clone'))) continue;
          if ((sk.id === 'defense_s' || sk.id === 'defense_m1' || sk.id === 'defense_l') && hasActiveExclusiveShield(att)) continue;
          if (sk.damageMult === 0 && sk.effects.every((e: any) => e.type === 'shield') && hasActiveExclusiveShield(att)) continue;
          eligibleSkills.push({ sk, spCost: Math.min(att.sp, getSkillSpCost(sk.tier, sk.id)) });
        }
        if (eligibleSkills.length === 0) {
          for (const slotId of att.skillSlots) {
            const sk = SKILL_MAP.get(slotId);
            if (!sk) continue;
            eligibleSkills.push({ sk, spCost: Math.min(att.sp, getSkillSpCost(sk.tier, sk.id)) });
          }
        }
      }

      const maxAffordableDamageMult = eligibleSkills.reduce(
        (mx, item) => Math.max(mx, item.sk.damageMult ?? 0),
        0
      );
      const candidates: WeightedSkillCandidate<(typeof skillsData.skills)[number]>[] = [];

      const natureAi = att.natureId ? getPetNatureDef(att.natureId).ai : {};
      const defLowHpThresh = Math.max(stanceCfg.defenseLowHpThreshold, natureAi.lowHpDefThreshold ?? 0);
      const healMissingThresh = Math.max(0.10, stanceCfg.healMissingThreshold + (natureAi.healMissingDelta ?? 0));
      const defIsExecuteTarget = def.baseStats.maxHp > 0 && def.hp / def.baseStats.maxHp <= 0.30;

      for (const { sk, spCost } of eligibleSkills) {
        const isSameElem = this.options.enableSameElementBonus && sk.element === att.element;
        const equipSkillProcBonus = computeEquipmentSkillProcBonus(att.accessoryStats, sk.element, att.element);
        const skillLevelProcBonus = getSkillLevelProcChanceBonus(sk.id, skillLevels);
        const cleanseSmartBonus = getCleanseSmartProcBonus(sk, att);
        const defenseLowHpBonus = getDefenseLowHpProcBonus(sk, att, defLowHpThresh);
        const healSmartBonus = getHealSmartProcBonus(sk, att, undefined, healMissingThresh);
        const rawProcChance = Math.min(
          1,
          sk.baseChance * (isSameElem ? elementsData.multipliers.sameElementChanceBonus : 1) +
            equipSkillProcBonus +
            skillLevelProcBonus +
            cleanseSmartBonus +
            defenseLowHpBonus +
            healSmartBonus
        );
        const antiWasteMult = computeAntiWasteContextMultiplier(sk, {
          caster: att,
          alliesOnField: [att],
          enemiesOnField: [def],
        });
        const tactical = computeTacticalReadMultiplier(sk as any, {
          caster: att,
          casterSide: attTeam.side,
          aiIq,
          primaryEnemy: def,
          alliesOnField: [att],
          enemiesOnField: [def],
          maxAffordableDamageMult,
          forcedElementAdvantage: this.options.forcedElementAdvantage,
        });
        const stanceMult = computeBattleStanceMultiplier(sk, stance);
        const natureMult = computeNatureSkillAiMultiplier(sk, att.natureId, { hasExecuteEnemy: defIsExecuteTarget });
        // 🪄 ตรวจสอบ Auto-Wand และคำนวณตัวคูณไม้กายสิทธิ์วาทยากร (ฝั่งผู้เล่น A)
        let wandMult = 1.0;
        if (attTeam.side === 'A' && this.wandStateA) {
          const avgHp = att.hp / Math.max(1, att.baseStats.maxHp);
          if (
            this.wandStateA.autoCast &&
            this.wandStateA.activeTurnsLeft <= 0 &&
            this.wandStateA.usesLeft > 0 &&
            this.wandStateA.cooldownLeft <= 0 &&
            shouldAutoTriggerWandCommand(this.wandStateA.wandId, avgHp, avgHp, this.turn)
          ) {
            this.triggerWandCommand();
          }
          if (this.wandStateA.activeTurnsLeft > 0) {
            wandMult = computeWandSkillAiMultiplier(
              sk as any,
              this.wandStateA.wandId,
              this.wandStateA.level,
              avgHp,
              this.wandStateA.targetElement
            );
          }
        }
        const rawCombined = rawProcChance * antiWasteMult * stanceMult * natureMult * wandMult;
        const wandCap = this.wandStateA?.wandId === 'elemental_prism' && wandMult > 1.2 ? 0.75 : 0.68;
        const effectiveChance =
          wandMult > 1.0
            ? Math.min(wandCap, applySmartSkillProbCaps(rawCombined, tactical.multiplier) * (wandMult > 1.2 ? 1.18 : 1.0))
            : applySmartSkillProbCaps(rawCombined, tactical.multiplier);
        candidates.push({
          skill: sk,
          spCost,
          effectiveChance,
          reasonTag: buildSmartSkillReasonTag({
            cleanseSmartBonus,
            defenseLowHpBonus,
            healSmartBonus,
            tacticalTag: tactical.tacticalTag,
          }),
        });
      }

      const chosen = att.alwaysCastSkill
        ? pickForcedWeightedSkillSlot(candidates)
        : rollWeightedSkillSlot(candidates);
      if (chosen) {
        att.sp -= chosen.spCost;
        this.performHit(
          attTeam,
          defTeam,
          'skill',
          chosen.skill.name,
          chosen.skill.damageMult,
          chosen.skill.element,
          { skill: chosen.skill, spCost: chosen.spCost, smartReasonTag: chosen.reasonTag },
          events
        );
        return;
      }
    }

    const breathBonus = isSilenced ? 0 : ((heroesData.statFormula as { spNormalAttackBonus?: number }).spNormalAttackBonus ?? 6);
    const actualSpGain = Math.min(att.baseStats.maxSp - att.sp, breathBonus);
    att.sp += actualSpGain;
    this.performHit(attTeam, defTeam, 'normal', isSilenced ? 'โจมตีธรรมดา (ติดใบ้ 🔕)' : 'โจมตีธรรมดา', 1.0, att.element, { spChanged: actualSpGain }, events);
  }

  private performHit(
    attTeam: TeamState,
    defTeam: TeamState,
    actionType: 'normal' | 'skill' | 'signature',
    actionName: string,
    baseDamageMult: number,
    skillElement: ElementId,
    meta: {
      skill?: (typeof skillsData.skills)[number];
      sigEffect?: { type: string; value?: number; duration?: number; count?: number; chance?: number; target?: string };
      sigEffectChance?: number;
      spCost?: number;
      spChanged?: number;
      smartReasonTag?: string;
    },
    events: TurnEvent[]
  ) {
    const att = this.getActive(attTeam);
    const def = this.getActive(defTeam);
    const attStats = getEffectiveStats(att, this.options.enableAbilities);
    const defStats = getEffectiveStats(def, this.options.enableAbilities);
    const sk = meta.skill;
    const spCost = meta.spCost ?? 0;
    let spChanged = meta.spChanged ?? 0;

    const appliedEffects: string[] = [];
    if (spChanged > 0 && actionType === 'normal') {
      appliedEffects.push(`พักหายใจ +${spChanged} SP`);
    }
    let healed = 0;
    let shieldGained = 0;

    if (hasStatus(att, 'bleed')) {
      const bAct = applyElementalWardAilmentDmgReduction(att, Math.round(att.baseStats.maxHp * skillsData.statusRules.bleed.actionDamageHpPct));
      att.hp = Math.max(0, att.hp - bAct);
      appliedEffects.push(`🩸 เลือดไหลจากการเคลื่อนไหว -${bAct} HP`);
    }

    if (baseDamageMult === 0 && this.options.enableSkillEffects) {
      if (sk) {
        for (const rawEf of sk.effects) {
          const ef = rawEf as {
            type: string;
            target?: string;
            chance?: number;
            value?: number;
            duration?: number;
            stacks?: number;
            count?: number;
          };
          const effStatusBonus = ef.target === 'enemy' ? (att.natureStatusChanceBonus ?? 0) : 0;
          if (Math.random() < Math.min(1.0, (ef.chance ?? 1.0) + effStatusBonus)) {
            const tgt = ef.target === 'enemy' ? def : att;
            const hpBefore = tgt.hp;
            const shBefore = tgt.shield;
            const spBefore = tgt.sp;
            const scaledEf =
              (ef.type === 'heal_pct' || ef.type === 'shield') &&
              (att.natureHealShieldMult ?? 1) !== 1 &&
              typeof ef.value === 'number'
                ? { ...ef, value: ef.value * (att.natureHealShieldMult ?? 1) }
                : ef;
            const res = applyEffectToTarget(tgt, scaledEf, this.options.enableAbilities);
            if (res) appliedEffects.push(res);
            healed += Math.max(0, tgt.hp - hpBefore);
            shieldGained += Math.max(0, tgt.shield - shBefore);
            if (tgt === att) spChanged += tgt.sp - spBefore;
          }
        }
      }
      if (actionType === 'signature' && att.id === 'deer') {
        const h = att.baseStats.maxHp * 0.12;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'shield', value: 0.15, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
        spChanged += 15;
        appliedEffects.push(`ฮีลทีม +${Math.round(h)} HP, เกราะ 15% & +15 SP`);
      }
      if (actionType === 'signature' && att.id === 'flamingo') {
        const h = att.baseStats.maxHp * 0.15;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
        spChanged += 15;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
        appliedEffects.push(`ระบำเพลิงพิทักษ์ฝูง: ฮีล +${Math.round(h)} HP, +15 SP${cl ? ` & ${cl}` : ''}`);
      }
      if (actionType === 'signature' && att.id === 'capybara') {
        const h = att.baseStats.maxHp * 0.18;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'buff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`วารีอุ่นเยียวยาวิญญาณ: ฮีล +${Math.round(h)} HP & บัฟ DEF+20%`);
      }
      if (actionType === 'signature' && att.id === 'sun_stag') {
        const h = att.baseStats.maxHp * 0.25;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 25);
        spChanged += 25;
        applyEffectToTarget(att, { type: 'buff_atk', value: 0.25, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`แสงอรุณแห่งการเกิดใหม่: ฮีล +${Math.round(h)} HP, +25 SP & บัฟ ATK+25%`);
      }
      if (actionType === 'signature' && att.id === 'starfish') {
        const h = att.baseStats.maxHp * 0.15;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'buff_def', value: 0.15, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`หัตถ์ดาราสมุทรฟื้นชีวา: ฮีล +${Math.round(h)} HP & บัฟ DEF+15%`);
      }
      if (actionType === 'signature' && att.id === 'sea_otter') {
        const h = att.baseStats.maxHp * 0.18;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
        spChanged += 15;
        applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        appliedEffects.push(`ไข่มุกวารีคุ้มทัพ: ฮีล +${Math.round(h)} HP, +15 SP & เกราะ 12%`);
      }
      if (actionType === 'signature' && att.id === 'dolphin') {
        const h = att.baseStats.maxHp * 0.25;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_spd', value: 0.20, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`คลื่นเสียงแห่งปาฏิหาริย์: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''} & บัฟ SPD+20%`);
      }
      if (actionType === 'signature' && att.id === 'dove') {
        const h = att.baseStats.maxHp * 0.15;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'buff_spd', value: 0.15, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`ปีกสันติภาพเยียวยา: ฮีล +${Math.round(h)} HP & บัฟ SPD+15%`);
      }
      if (actionType === 'signature' && att.id === 'swan') {
        const h = att.baseStats.maxHp * 0.18;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
        appliedEffects.push(`ระบำวายุพิทักษ์ชีวา: ฮีล +${Math.round(h)} HP, เกราะ 12%${cl ? ` & ${cl}` : ''}`);
      }
      if (actionType === 'signature' && att.id === 'quetzal') {
        const h = att.baseStats.maxHp * 0.25;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_spd', value: 0.25, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_flee', value: 15, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`มหาพรแห่งเทพเจ้าสายลม: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''} & บัฟ SPD+25%/FLEE+15`);
      }
      if (actionType === 'signature' && att.id === 'pig') {
        const h = att.baseStats.maxHp * 0.15;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'buff_def', value: 0.15, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`โคลนแร่ธาตุเยียวยา: ฮีล +${Math.round(h)} HP & บัฟ DEF+15%`);
      }
      if (actionType === 'signature' && att.id === 'wombat') {
        const h = att.baseStats.maxHp * 0.18;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        applyEffectToTarget(att, { type: 'buff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`ปราการโพรงดินพิทักษ์: ฮีล +${Math.round(h)} HP, เกราะ 12% & บัฟ DEF+20%`);
      }
      if (actionType === 'signature' && att.id === 'giraffe') {
        const h = att.baseStats.maxHp * 0.25;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`พรมิ่งขวัญแห่งผืนดิน: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''} & บัฟ DEF+25%`);
      }
      if (actionType === 'signature' && att.id === 'koala') {
        const h = att.baseStats.maxHp * 0.15;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'buff_def', value: 0.15, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`ไออุ่นพฤกษาโอบนิทรา: ฮีล +${Math.round(h)} HP & บัฟ DEF+15%`);
      }
      if (actionType === 'signature' && att.id === 'hornbill') {
        const h = att.baseStats.maxHp * 0.25;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'regen', value: 0.06, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`พรมหาวนาลัยพิทักษ์ชีพ: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''}, รีเจน 6% & บัฟ DEF+25%`);
      }
      if (actionType === 'signature' && att.id === 'bee') {
        const h = att.baseStats.maxHp * 0.15;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'buff_def', value: 0.15, duration: 2 }, this.options.enableAbilities);
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 10);
        appliedEffects.push(`ละอองนมผึ้งฟื้นฟูรัง: ฮีล +${Math.round(h)} HP, บัฟ DEF+15% & +10 SP`);
      }
      if (actionType === 'signature' && att.id === 'salamander') {
        const h = att.baseStats.maxHp * 0.18;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'regen', value: 0.06, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`หัตถ์สมานวิญญาณซาลาแมนเดอร์: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''} & รีเจน 6%`);
      }
      if (actionType === 'signature' && att.id === 'horseshoe_crab') {
        const h = att.baseStats.maxHp * 0.25;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'shield', value: 0.15, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        applyEffectToTarget(att, { type: 'buff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`มหาปราการโลหิตครามล้างกัลป์: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''}, เกราะ 15% & บัฟ DEF+25%`);
      }
      if (actionType === 'signature' && att.id === 'albatross') {
        const h = att.baseStats.maxHp * 0.25;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'shield', value: 0.18, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        applyEffectToTarget(att, { type: 'buff_spd', value: 0.20, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`ปีกเงินปัดเป่ามรสุม: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''}, เกราะ 18% & บัฟ SPD+20%`);
      }
      if (actionType === 'signature' && att.id === 'krill') {
        const h = att.baseStats.maxHp * 0.15;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'buff_def', value: 0.15, duration: 2 }, this.options.enableAbilities);
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 10);
        appliedEffects.push(`ละอองแสงออโรราฝูงเคยฟื้นชีวา: ฮีล +${Math.round(h)} HP, บัฟ DEF+15% & +10 SP`);
      }
      if (actionType === 'signature' && att.id === 'beluga') {
        const h = att.baseStats.maxHp * 0.18;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        appliedEffects.push(`คลื่นเพลงบริสุทธิ์สมานทัพ: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''} & เกราะ 12%`);
      }
      if (actionType === 'signature' && att.id === 'reindeer') {
        const h = att.baseStats.maxHp * 0.25;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'regen', value: 0.06, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`มหาพรมงกุฎแสงเหนือชุบวิญญาณ: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''}, รีเจน 6% & บัฟ DEF+25%`);
      }
      if (actionType === 'signature' && att.id === 'cockroach') {
        const h = att.baseStats.maxHp * 0.15;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'buff_def', value: 0.15, duration: 2 }, this.options.enableAbilities);
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 10);
        appliedEffects.push(`ฟีโรโมนทมิฬรวมฝูงคืนชีพ: ฮีล +${Math.round(h)} HP, บัฟ DEF+15% & +10 SP`);
      }
      if (actionType === 'signature' && att.id === 'tokay_gecko') {
        const h = att.baseStats.maxHp * 0.18;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        appliedEffects.push(`กู่ก้องสมานวิญญาณรัตติกาล: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''} & เกราะ 12%`);
      }
      if (actionType === 'signature' && att.id === 'axolotl') {
        const h = att.baseStats.maxHp * 0.25;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'regen', value: 0.06, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`มหาปาฏิหาริย์ชุบวิญญาณแห่งเงามืด: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''}, รีเจน 6% & บัฟ DEF+25%`);
      }
      if (actionType === 'signature' && att.id === 'alpaca') {
        const h = att.baseStats.maxHp * 0.18;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        appliedEffects.push(`ไออุ่นปุยขนสุริยะ: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''} & เกราะ 12%`);
      }
      if (actionType === 'signature' && att.id === 'white_elephant') {
        const h = att.baseStats.maxHp * 0.26;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`มหาบารมีคชสารเผือก: ฮีล +${Math.round(h)} HP, ล้างดีบัฟทั้งหมด${cl ? ` (${cl})` : ''} & บัฟ DEF+25%`);
      }
      if (actionType === 'signature' && att.id === 'star_nosed_mole') {
        const h = att.baseStats.maxHp * 0.15;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
        appliedEffects.push(`สัมผัสประสาทความเร็วแสง: ฮีล +${Math.round(h)} HP & +15 SP`);
      }
      if (actionType === 'signature' && att.id === 'mouflon') {
        const h = att.baseStats.maxHp * 0.18;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_spd', value: 0.15, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        appliedEffects.push(`เกราะประจุไฟฟ้าสถิต: ฮีล +${Math.round(h)} HP, เกราะ 12% & บัฟ SPD +15%`);
      }
      if (actionType === 'signature' && att.id === 'okapi') {
        const h = att.baseStats.maxHp * 0.26;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_spd', value: 0.20, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`มหากระตุ้นชีพจรสายฟ้า: ฮีล +${Math.round(h)} HP, ล้างดีบัฟทั้งหมด${cl ? ` (${cl})` : ''} & บัฟ ATK/SPD +20%`);
      }
      // SS Supporters Signatures (1v1)
      if (actionType === 'signature' && att.id === 'scarab') {
        const h = att.baseStats.maxHp * 0.28;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        appliedEffects.push(`ปฐพีนิรันดร์สคารับคืนชีพ: ฮีล +${Math.round(h)} HP, เกราะ 20% & บัฟ DEF +25%`);
      }
      if (actionType === 'signature' && att.id === 'makara') {
        const h = att.baseStats.maxHp * 0.28;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 16);
        spChanged += 16;
        let confNote = '';
        if (Math.random() < 0.50) {
          const cRes = applyEffectToTarget(def, { type: 'confusion', duration: 1 }, this.options.enableAbilities);
          if (cRes) confNote = '+สับสน 1 เทิร์น';
        }
        applyEffectToTarget(def, { type: 'debuff_atk', value: 0.15, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`มหาบทเพลงไซเรนกล่อมสมุทร: ฮีล +${Math.round(h)} HP, ล้างดีบัฟทั้งหมด${cl ? ` (${cl})` : ''}, +16 SP & สะกด ${def.name} ลด ATK -15%${confNote ? ` (${confNote})` : ''}`);
      }
      if (actionType === 'signature' && att.id === 'simurgh') {
        const h = att.baseStats.maxHp * 0.28;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_spd', value: 0.25, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_flee', value: 15, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`ขนนกวิเศษพฤกษาโอสถแห่งซีมูร์ก: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''} & บัฟ SPD+25%/Flee+15%`);
      }
      if (actionType === 'signature' && att.id === 'yatagarasu') {
        const h = att.baseStats.maxHp * 0.25;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'buff_atk', value: 0.25, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_cri', value: 15, duration: 2 }, this.options.enableAbilities);
        att.gauge = Math.min(100, att.gauge + 15);
        appliedEffects.push(`สุริยันสามไตรภพนำทัพสู่ชัย: ฮีล +${Math.round(h)} HP, บัฟ ATK+25%/CRI+15% & เกจ +15`);
      }
      if (actionType === 'signature' && att.id === 'pixiu') {
        const h = att.baseStats.maxHp * 0.26;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        applyEffectToTarget(att, { type: 'shield', value: 0.18, duration: 2 }, this.options.enableAbilities);
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 25);
        spChanged += 25;
        shieldGained += att.shield;
        appliedEffects.push(`อัสนีสมบัติสวรรค์ปัดเป่าเคราะห์: ฮีล +${Math.round(h)} HP, เกราะ 18%, +25 SP & ล้างดีบัฟ${cl ? ` (${cl})` : ''}`);
      }
      if (actionType === 'signature' && att.id === 'caladrius') {
        const h = att.baseStats.maxHp * 0.32;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'regen', value: 0.08, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`ปีกหิมะพิสุทธิ์ดูดซับมลทินนิรันดร์: ฮีล +${Math.round(h)} HP, ล้างดีบัฟทั้งหมด${cl ? ` (${cl})` : ''} & Regen 8%`);
      }
      if (actionType === 'signature' && att.id === 'barometz') {
        const h = att.baseStats.maxHp * 0.30;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'regen', value: 0.08, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`พฤกษาชีพนิรันดร์แห่งแกะสวรรค์: ฮีล +${Math.round(h)} HP, Regen 8%, ล้างดีบัฟ${cl ? ` (${cl})` : ''} & บัฟ DEF+20%`);
      }
      if (actionType === 'signature' && att.id === 'jin_chan') {
        const h = att.baseStats.maxHp * 0.28;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 20);
        spChanged += 20;
        applyEffectToTarget(att, { type: 'buff_atk', value: 0.18, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_def', value: 0.18, duration: 2 }, this.options.enableAbilities);
        appliedEffects.push(`โอสถทองกลั่นพิษคืนอายุวัฒนะ: ฮีล +${Math.round(h)} HP, ล้างดีบัฟ${cl ? ` (${cl})` : ''}, +20 SP & บัฟ ATK/DEF +18%`);
      }
      if (actionType === 'signature' && att.id === 'beelzebub') {
        const h = att.baseStats.maxHp * 0.26;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const shBefore = att.shield;
        applyEffectToTarget(att, { type: 'shield', value: 0.16, duration: 2 }, this.options.enableAbilities);
        shieldGained += Math.max(0, att.shield - shBefore);
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_spd', value: 0.15, duration: 2 }, this.options.enableAbilities);
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 12);
        spChanged += 12;

        let enemyDisruptTag = '';
        if (def.hp > 0) {
          const spDrained = Math.min(def.sp, 12);
          def.sp = Math.max(0, def.sp - 12);
          let blindTag = '';
          if (Math.random() < 0.75) {
            const bRes = applyEffectToTarget(def, { type: 'blind', duration: 1 }, this.options.enableAbilities);
            if (bRes) blindTag = ` & ${bRes}`;
          }
          enemyDisruptTag = ` · สูบ ${def.name} -${spDrained} SP${blindTag}`;
        }
        appliedEffects.push(`งานเลี้ยงฝูงแมลงวันอเวจี: ฮีล +${Math.round(h)} HP, เกราะ 16%, ล้างดีบัฟ${cl ? ` (${cl})` : ''}, บัฟ ATK+20%/SPD+15% & +12 SP${enemyDisruptTag}`);
      }
      if (actionType === 'signature' && att.id === 'unicorn') {
        const h = att.baseStats.maxHp * 0.32;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
        applyEffectToTarget(att, { type: 'buff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
        shieldGained += att.shield;
        appliedEffects.push(`เขาศักดิ์สิทธิ์บริสุทธิ์พิทักษ์ภพ: ฮีล +${Math.round(h)} HP, ล้างดีบัฟทั้งหมด${cl ? ` (${cl})` : ''}, เกราะ 20% & บัฟ DEF+25%`);
      }
      let sigExtraDmg = 0;
      let sigExtraElemMult = 1;
      if (actionType === 'signature' && att.id === 'queen_ant') {
        const summoned = addAntSwarmStacks(att, 2);
        const h = att.baseStats.maxHp * 0.24;
        att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
        healed += h;
        const cl = applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
        const shBefore = att.shield;
        applyEffectToTarget(att, { type: 'shield', value: 0.15, duration: 2 }, this.options.enableAbilities);
        shieldGained += Math.max(0, att.shield - shBefore);
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
        spChanged += 15;
        const activeAnts = getAntSwarmCount(att);
        let antChargeTag = '';
        if (activeAnts > 0 && def.hp > 0) {
          consumeAntSwarmStacks(att, activeAnts);
          sigExtraElemMult = getElementMultiplier(att.element, getEffectiveElement(def), attTeam.side, this.options.forcedElementAdvantage);
          sigExtraDmg = computeAntSwarmDamage(attStats.atk, defStats.def, 0.65 * activeAnts, sigExtraElemMult);
          applyShieldedDirectDamage(def, sigExtraDmg);
          applyEffectToTarget(def, { type: 'debuff_spd', value: 0.15, duration: 2 }, this.options.enableAbilities);
          antChargeTag = ` & ส่งฝูงมด ${activeAnts} ตัวรุมโจมตี -${sigExtraDmg} HP & ลด SPD 15% (มดที่โจมตีหายไปทั้งหมด)`;
        }
        const sumTag = summoned > 0 ? `เสกมด +${summoned} ตัว, ` : '';
        appliedEffects.push(`บัญชานางพญามดรุมทัพและฟื้นฟูรัง: ${sumTag}ฮีล +${Math.round(h)} HP, ล้างดีบัฟทั้งหมด${cl ? ` (${cl})` : ''}, เกราะ 15%, +15 SP${antChargeTag}`);
      }
      if (actionType === 'signature' && att.id === 'queen_bee') {
        executeQueenBeeSignature(att, [def], {
          enableAbilities: this.options.enableAbilities,
          burstPct: 0.05,
          appliedEffects,
        });
      } else if (actionType === 'signature' && meta.sigEffect && appliedEffects.length === 0) {
        if (ATOMIC_SIGNATURE_EFFECT_TYPES.has(meta.sigEffect.type)) {
          const isSelf = isSelfTargetingAtomicEffectType(meta.sigEffect.type, meta.sigEffect.value);
          const tgt = isSelf ? att : def;
          const hpBefore = tgt.hp;
          const shBefore = tgt.shield;
          const spBefore = tgt.sp;
          const res = applyEffectToTarget(tgt, meta.sigEffect, this.options.enableAbilities);
          if (res) appliedEffects.push(res);
          healed += Math.max(0, tgt.hp - hpBefore);
          shieldGained += Math.max(0, tgt.shield - shBefore);
          if (tgt === att) spChanged += tgt.sp - spBefore;
        } else {
          const fbRes = applyCompositeSignatureEffectFallback({
            att,
            allies: [att],
            enemies: [def],
            sigEffect: meta.sigEffect as Record<string, unknown>,
            sigName: actionName,
            damageDealt: 0,
            enableAbilities: this.options.enableAbilities,
            applyEffect: applyEffectToTarget,
            appliedEffects,
          });
          healed += fbRes.healed;
          shieldGained += fbRes.shieldGained;
          spChanged += fbRes.spChanged;
        }
      } else if (actionType !== 'signature' && this.options.enableAbilities && att.abilityId === 'venomous_bee_hive' && def.hp > 0) {
        executeBeeSwarmStings(att, [def], {
          enableAbilities: true,
          burstPct: 0.04,
          appliedEffects,
        });
      }
      const spCostTag = spCost > 0 ? ` (-${spCost} SP)` : '';
      const smartTag = meta.smartReasonTag ? ` ${meta.smartReasonTag}` : '';
      const ev: TurnEvent = {
        turn: this.turn,
        actorSide: attTeam.side,
        actorName: att.name,
        targetName: def.name,
        actionType,
        actionName,
        skillId: sk?.id,
        skillElement,
        skillTier: sk?.tier,
        damage: Math.round(sigExtraDmg),
        healed: Math.round(healed),
        shieldGained: Math.round(shieldGained),
        spCost,
        spChanged: Math.round(spChanged),
        isCrit: false,
        isMiss: false,
        elementMult: sigExtraDmg > 0 ? sigExtraElemMult : 1,
        appliedEffects,
        message: `[เทิร์น ${this.turn}] ${att.name} ใช้ [${actionName}]${spCostTag}${smartTag} → ${appliedEffects.join(', ')} (SP ${Math.round(att.sp)}/${att.baseStats.maxSp})`,
      };
      this.recordEvent(events, ev);
      return;
    }

    const attHitBonus = this.options.enableAbilities
      ? (att.abilityId === 'silent_night_owl' ? 12 : att.abilityId === 'supersonic_dive' ? 8 : 0)
      : 0;
    const defFleeBonus = this.options.enableAbilities
      ? (def.abilityId === 'kitsune_illusion' ? 5 : def.abilityId === 'solar_leap' ? 6 : 0)
      : 0;
    const effFlee = (defStats.flee + defFleeBonus) * (1 - ((sk as { ignoreFleePct?: number } | undefined)?.ignoreFleePct ?? 0));
    const hitChance = Math.max(0.5, Math.min(1.0, (attStats.hit + attHitBonus - effFlee) / 100));
    const zizDeflect = this.options.enableAbilities && def.abilityId === 'ziz_aegis_wings' && Math.random() < 0.45;
    if (Math.random() > hitChance || zizDeflect) {
      let dodgeNote = '';
      const defenderHeals: NonNullable<TurnEvent['defenderHeals']> = [];
      if (this.options.enableAbilities && def.abilityId === 'ziz_aegis_wings') {
        applyEffectToTarget(att, { type: 'debuff_hit', value: 15, duration: 2 }, true);
        dodgeNote += ` (${def.name} Ability [${def.abilityName}] ปีกค้ำฟ้าปัดป้องการโจมตีสำเร็จ! & ลด HIT ${att.name} 15 แต้ม)`;
      }
      if (this.options.enableAbilities && def.abilityId === 'nine_lives') {
        const h = Math.round(def.baseStats.maxHp * 0.08);
        def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
        defenderHeals.push({
          targetName: def.name,
          healed: h,
          label: `💚 ${def.abilityName}`,
        });
        dodgeNote = ` (${def.name} Ability [${def.abilityName}] ฟื้น +${h} HP)`;
      }
      if (this.options.enableAbilities && def.abilityId === 'solar_stash' && Math.random() < 0.55) {
        const h = def.baseStats.maxHp * 0.03;
        def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
        def.sp = Math.min(def.baseStats.maxSp, def.sp + 12);
        dodgeNote = ` (${def.name} Ability [${def.abilityName}] ฟื้น +12 SP & +${Math.round(h)} HP)`;
      }
      const dodgeAppliedEffects: string[] = [];
      if (this.options.enableAbilities && def.abilityId === 'solar_leap' && Math.random() < 0.60) {
        applyEffectToTarget(def, { type: 'buff_cri', value: 15, duration: 2 }, true);
        def.gauge = Math.min(100, def.gauge + 10);
        dodgeNote += ` (${def.name} Ability [${def.abilityName}] บัฟ CRI+15% & เกจ +10)`;
      }
      if (this.options.enableAbilities && def.abilityId === 'blazing_reflexes' && Math.random() < 0.60) {
        const K = heroesData.statFormula.defConstantK;
        const cDmg = Math.max(1, defStats.atk * 0.40 * (K / (K + attStats.def)) * (0.95 + Math.random() * 0.1));
        let remC = cDmg;
        if (att.shield > 0) {
          const abs = Math.min(att.shield, remC);
          att.shield -= abs;
          remC -= abs;
        }
        att.hp -= remC;
        dodgeNote += ` (${def.name} Ability [${def.abilityName}] สวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name})`;
        dodgeAppliedEffects.push(`${def.name} [${def.abilityName}] (60%) หลบสำเร็จสวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name}`);
      }
      if (this.options.enableAbilities && def.abilityId === 'glide_wave' && Math.random() < 0.60) {
        def.gauge = Math.min(100, def.gauge + 10);
        dodgeNote += ` (${def.name} Ability [${def.abilityName}] ร่อนคลื่นหลบ เกจ +10)`;
      }
      if (this.options.enableAbilities && def.abilityId === 'burrow_ambush' && Math.random() < 0.60) {
        const K = heroesData.statFormula.defConstantK;
        const cDmg = Math.max(1, defStats.atk * 0.40 * (K / (K + attStats.def)) * (0.95 + Math.random() * 0.1));
        let remC = cDmg;
        if (att.shield > 0) {
          const abs = Math.min(att.shield, remC);
          att.shield -= abs;
          remC -= abs;
        }
        att.hp -= remC;
        dodgeNote += ` (${def.name} Ability [${def.abilityName}] ดำดินแทงสวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name})`;
        dodgeAppliedEffects.push(`${def.name} [${def.abilityName}] (60%) หลบสำเร็จดำดินแทงสวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name}`);
      }
      if (this.options.enableAbilities && def.abilityId === 'foliage_cloak' && Math.random() < 0.60) {
        const K = heroesData.statFormula.defConstantK;
        const cDmg = Math.max(1, defStats.atk * 0.40 * (K / (K + attStats.def)) * (0.95 + Math.random() * 0.1));
        let remC = cDmg;
        if (att.shield > 0) {
          const abs = Math.min(att.shield, remC);
          att.shield -= abs;
          remC -= abs;
        }
        att.hp -= remC;
        dodgeNote += ` (${def.name} Ability [${def.abilityName}] คมมีดใบไม้สวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name})`;
        dodgeAppliedEffects.push(`${def.name} [${def.abilityName}] (60%) หลบสำเร็จคมมีดใบไม้สวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name}`);
      }
      if (this.options.enableAbilities && def.abilityId === 'stoat_snow_dance' && Math.random() < 0.60) {
        const K = heroesData.statFormula.defConstantK;
        const cDmg = Math.max(1, defStats.atk * 0.40 * (K / (K + attStats.def)) * (0.95 + Math.random() * 0.1));
        let remC = cDmg;
        if (att.shield > 0) {
          const abs = Math.min(att.shield, remC);
          att.shield -= abs;
          remC -= abs;
        }
        att.hp -= remC;
        dodgeNote += ` (${def.name} Ability [${def.abilityName}] ระบำหิมะสวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name})`;
        dodgeAppliedEffects.push(`${def.name} [${def.abilityName}] (60%) หลบสำเร็จระบำหิมะสวนกลับ ${Math.round(cDmg)} ดาเมจใส่ ${att.name}`);
      }
      if (this.options.enableAbilities && def.abilityId === 'aerobatic_hover' && Math.random() < 0.70) {
        att.gauge = Math.max(0, att.gauge - 10);
        applyEffectToTarget(att, { type: 'debuff_hit', value: 15, duration: 2 }, true);
        dodgeNote += ` (${def.name} Ability [${def.abilityName}] ลมหมุนผาดแผลง ตัดเกจ ${att.name} -10 & ลด HIT 15)`;
      }
      const ev: TurnEvent = {
        turn: this.turn,
        actorSide: attTeam.side,
        actorName: att.name,
        targetName: def.name,
        actionType,
        actionName,
        skillId: sk?.id,
        skillElement,
        skillTier: sk?.tier,
        damage: 0,
        healed: 0,
        defenderHeals: defenderHeals.length ? defenderHeals : undefined,
        shieldGained: 0,
        isCrit: false,
        isMiss: true,
        elementMult: 1,
        appliedEffects: dodgeAppliedEffects,
        message: `[เทิร์น ${this.turn}] ${att.name} ใช้ [${actionName}] โจมตี ${def.name} แต่พลาด (MISS)!${dodgeNote}`,
      };
      this.recordEvent(events, ev);
      return;
    }

    let mult = baseDamageMult;
    const bonusIf = (sk as { bonusIfTargetHas?: { status: string; extraMult: number } } | undefined)?.bonusIfTargetHas;
    if (this.options.enableSkillEffects && bonusIf) {
      const condMet =
        bonusIf.status === 'burn_or_poison'
          ? hasStatus(def, 'burn') || hasStatus(def, 'poison')
          : hasStatus(def, bonusIf.status);
      if (condMet) mult *= 1 + bonusIf.extraMult;
    }
    if (this.options.enableAbilities && att.abilityId === 'oceanic_surge' && att.sp >= att.baseStats.maxSp * 0.50 && (skillElement === 'water' || att.element === 'water')) {
      mult *= 1.20;
      appliedEffects.push(`Ability [${att.abilityName}] จ้าวคลั่งสมุทร (SP≥50%) ดาเมจน้ำ +20%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'glacial_fang_hunt' && (hasStatus(def, 'freeze') || hasStatus(def, 'ice_skin'))) {
      mult *= 1.30;
      appliedEffects.push(`Ability [${att.abilityName}] ขยี้ศัตรูแช่แข็ง/Ice Skin ดาเมจ +30%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'caustic_venom_aura' && hasStatus(def, 'poison')) {
      mult *= 1.25;
      appliedEffects.push(`Ability [${att.abilityName}] ไอกรดพิษขยี้เป้าหมายติดพิษ ดาเมจ +25%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'celestial_scales' && Math.random() < 0.60) {
      applyEffectToTarget(att, { type: 'buff_atk', value: 0.10, duration: 2 }, true);
      applyEffectToTarget(att, { type: 'buff_spd', value: 0.10, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (60%) ATK/SPD+10%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'pack_hunter' && def.hp < def.baseStats.maxHp * 0.6 && Math.random() < 0.60) {
      mult *= 1.20;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) ดาเมจ +20%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'loyal_guardian' && Math.random() < 0.55) {
      const h = att.baseStats.maxHp * 0.04;
      att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
      healed += h;
      applyEffectToTarget(att, { type: 'buff_def', value: 0.10, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (55%) ฟื้น +${Math.round(h)} HP & DEF+10%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'warhorse_gallop' && Math.random() < 0.50) {
      mult *= 1.10;
      applyEffectToTarget(att, { type: 'buff_spd', value: 0.12, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (50%) ควบทะยาน ดาเมจ+10%/SPD+12%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'plague_nibble') {
      if (Math.random() < 0.55) {
        const res = applyEffectToTarget(def, { type: 'poison', duration: 3 }, true);
        if (res) appliedEffects.push(`Ability [${att.abilityName}] (55%) ${res}`);
      }
      if (hasStatus(def, 'poison')) {
        def.sp = Math.max(0, def.sp - 10);
        appliedEffects.push(`Ability [${att.abilityName}] กัดแทะตัด SP −10`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'neurotoxic_stinger' && hasStatus(def, 'poison') && Math.random() < 0.65) {
      mult *= 1.18;
      appliedEffects.push(`Ability [${att.abilityName}] (65%) เหล็กในพิษอัมพาต ดาเมจ+18%`);
      if (Math.random() < 0.50) {
        const res = applyEffectToTarget(def, { type: 'paralysis', duration: 2 }, true);
        if (res) appliedEffects.push(`Ability [${att.abilityName}] ${res}`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'neurotoxin_fang') {
      if (hasStatus(def, 'poison')) {
        mult *= 1.10;
        appliedEffects.push(`Ability [${att.abilityName}] พิษซ้ำแผล ดาเมจ+10%`);
      }
      if (Math.random() < 0.50) {
        const res = applyEffectToTarget(def, { type: 'poison', duration: 3 }, true);
        if (res) appliedEffects.push(`Ability [${att.abilityName}] (50%) ${res}`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'kitsune_illusion' && Math.random() < 0.45) {
      mult *= 1.06;
      def.gauge = Math.max(0, def.gauge - 5);
      appliedEffects.push(`Ability [${att.abilityName}] (45%) ลดเกจศัตรู 5 & ดาเมจ+6%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'solar_stash' && Math.random() < 0.55) {
      const h = att.baseStats.maxHp * 0.03;
      att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
      att.sp = Math.min(att.baseStats.maxSp, att.sp + 12);
      healed += h;
      spChanged += 12;
      appliedEffects.push(`Ability [${att.abilityName}] (55%) ฟื้น +12 SP & +${Math.round(h)} HP`);
    }
    if (this.options.enableAbilities && att.abilityId === 'dazzling_plume') {
      if (Math.random() < 0.60) {
        const res = applyEffectToTarget(def, { type: 'debuff_atk', value: 0.12, duration: 2 }, true);
        if (res) appliedEffects.push(`Ability [${att.abilityName}] (60%) ${res}`);
      }
      if (hasStatus(def, 'blind')) {
        mult *= 1.18;
        appliedEffects.push(`Ability [${att.abilityName}] เป้าหมายตาบอด ดาเมจ+18%`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'polar_roar' && (hasStatus(def, 'slow') || hasStatus(def, 'freeze'))) {
      if (Math.random() < 0.65) {
        mult *= 1.18;
        appliedEffects.push(`Ability [${att.abilityName}] (65%) ซ้ำแผลไอเย็น ดาเมจ+18%`);
      }
      if (Math.random() < 0.50) {
        const res = applyEffectToTarget(def, { type: 'freeze', duration: 1 }, true);
        if (res) appliedEffects.push(`Ability [${att.abilityName}] (50%) ${res}`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'vampiric_sonar' && Math.random() < 0.55) {
      const h = att.baseStats.maxHp * 0.05;
      att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
      healed += h;
      def.sp = Math.max(0, def.sp - 8);
      att.sp = Math.min(att.baseStats.maxSp, att.sp + 8);
      spChanged += 8;
      appliedEffects.push(`Ability [${att.abilityName}] (55%) ดูดเลือด +${Math.round(h)} HP & ดูด SP ±8`);
    }
    if (this.options.enableAbilities && att.abilityId === 'sticky_tongue_splash' && Math.random() < 0.55) {
      const res = applyEffectToTarget(def, { type: 'slow', duration: 2 }, true);
      att.sp = Math.min(att.baseStats.maxSp, att.sp + 10);
      spChanged += 10;
      appliedEffects.push(`Ability [${att.abilityName}] (55%) ${res ?? 'สโลว์'} & ฟื้น +10 SP`);
    }
    if (this.options.enableAbilities && att.abilityId === 'thunder_sprint' && Math.random() < 0.60) {
      mult *= 1.12;
      applyEffectToTarget(att, { type: 'buff_cri', value: 12, duration: 2 }, true);
      att.gauge = Math.min(100, att.gauge + 8);
      appliedEffects.push(`Ability [${att.abilityName}] (60%) ดาเมจ+12%, CRI+12% & เกจ +8`);
    }
    let shadowProc = false;
    if (this.options.enableAbilities && att.abilityId === 'shadow_predator' && Math.random() < 0.60) {
      mult *= 1.16;
      shadowProc = true;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) ขย้ำไร้เงา ดาเมจ+16% & ดูดเลือด 12%`);
    }
    let sharkAbProc = false;
    if (this.options.enableAbilities && att.abilityId === 'blood_frenzy') {
      if (Math.random() < 0.60) {
        sharkAbProc = true;
        applyEffectToTarget(att, { type: 'buff_atk', value: 0.12, duration: 2 }, true);
        appliedEffects.push(`Ability [${att.abilityName}] (60%) AB+15% & ATK+12%`);
      }
      if (def.hp < def.baseStats.maxHp * 0.65) {
        mult *= 1.18;
        appliedEffects.push(`Ability [${att.abilityName}] ได้กลิ่นเลือด ดาเมจ+18%`);
      }
    }
    let falconAbProc = false;
    if (this.options.enableAbilities && att.abilityId === 'supersonic_dive' && attStats.spd > defStats.spd && Math.random() < 0.60) {
      mult *= 1.18;
      falconAbProc = true;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) โฉบความเร็วเสียง ดาเมจ+18% & AB+12%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'monkey_acrobat' && attStats.spd > defStats.spd && Math.random() < 0.60) {
      mult *= 1.25;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) วานรโหนว่องไว ดาเมจ+25%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'taunting_ram' && Math.random() < 0.50) {
      applyEffectToTarget(def, { type: 'debuff_hit', value: 15, duration: 2 }, true);
      applyEffectToTarget(def, { type: 'debuff_spd', value: 0.12, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (50%) ขวิดยั่วยุ ลด HIT 15 & ลด SPD 12%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'pyro_toxin_aura') {
      if (hasStatus(def, 'burn')) {
        mult *= 1.20;
        appliedEffects.push(`Ability [${att.abilityName}] ซ้ำแผลเผาไหม้ ดาเมจ+20%`);
      }
      if (Math.random() < 0.60) {
        const res = applyEffectToTarget(def, { type: 'root', duration: 2 }, true);
        if (res) appliedEffects.push(`Ability [${att.abilityName}] (60%) ตรึงศัตรู (${res})`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'solar_resonance' && (skillElement === 'fire' || att.element === 'fire') && Math.random() < 0.60) {
      const h = att.baseStats.maxHp * 0.05;
      att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
      healed += h;
      att.gauge = Math.min(100, att.gauge + 10);
      appliedEffects.push(`Ability [${att.abilityName}] (60%) เพลิงคืนชีพ ฟื้น +${Math.round(h)} HP & เกจ +10`);
    }
    if (this.options.enableAbilities && att.abilityId === 'frenzy_bite' && def.hp < def.baseStats.maxHp * 0.60 && Math.random() < 0.60) {
      mult *= 1.18;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) คลั่งกลิ่นคาวเลือด ดาเมจ+18% & CRI+10%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'death_roll_jaw' && Math.random() < 0.65) {
      mult *= 1.15;
      applyEffectToTarget(def, { type: 'debuff_hit', value: 12, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (65%) กระชากร่าง ดาเมจ+15% & ลด HIT 12`);
    }
    if (this.options.enableAbilities && att.abilityId === 'piercing_bill' && attStats.spd > defStats.spd && Math.random() < 0.60) {
      mult *= 1.25;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) ดาบแทงความเร็วสูง ดาเมจ+25%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'ink_cloud_grasp' && Math.random() < 0.50) {
      const res = applyEffectToTarget(def, { type: 'root', duration: 2 }, true);
      if (res) appliedEffects.push(`Ability [${att.abilityName}] (50%) หนวดรัดตรึง (${res})`);
    }
    if (this.options.enableAbilities && att.abilityId === 'nematocyst_paralysis' && Math.random() < 0.50) {
      applyEffectToTarget(def, { type: 'paralysis', duration: 2 }, true);
      def.gauge = Math.max(0, def.gauge - 8);
      appliedEffects.push(`Ability [${att.abilityName}] (50%) สัมผัสกัลปังหาพิษชา ปล่อยเข็มพิษเนมาโทซิสต์ ติดอัมพาต 2 เทิร์น & ตัดเกจ -8`);
    }
    if (this.options.enableAbilities && att.abilityId === 'woodpecker_drill_beak' && Math.random() < 0.60) {
      mult *= 1.15;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) สว่านวายุ ดาเมจ+15%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'shockwave_double_kick' && Math.random() < 0.65) {
      mult *= 1.18;
      def.gauge = Math.max(0, def.gauge - 8);
      appliedEffects.push(`Ability [${att.abilityName}] (65%) คลื่นกระแทก ดาเมจ+18% & ตัดเกจ -8`);
    }
    if (this.options.enableAbilities && att.abilityId === 'cassowary_dagger_claw' && Math.random() < 0.65) {
      mult *= 1.15;
      applyEffectToTarget(def, { type: 'bleed', duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (65%) กรงเล็บมีดดาบ ดาเมจ+15% & ติดเลือดไหล (2 เทิร์น)`);
    }
    if (this.options.enableAbilities && att.abilityId === 'cunning_dark_wings' && Math.random() < 0.55) {
      applyEffectToTarget(def, { type: 'debuff_hit', value: 12, duration: 2 }, true);
      def.gauge = Math.max(0, def.gauge - 6);
      att.gauge = Math.min(100, att.gauge + 6);
      appliedEffects.push(`Ability [${att.abilityName}] (55%) เล่ห์ปีกทมิฬ ลด HIT 12 & ชิงเกจ 6 แต้ม`);
    }
    if (this.options.enableAbilities && att.abilityId === 'claw_break_stone' && Math.random() < 0.60) {
      mult *= 1.15;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) กรงเล็บทลายศิลา ดาเมจ+15%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'gorilla_ground_slam' && Math.random() < 0.65) {
      mult *= 1.18;
      def.gauge = Math.max(0, def.gauge - 10);
      appliedEffects.push(`Ability [${att.abilityName}] (65%) กำปั้นศิลาทุบพสุธา ดาเมจ+18% & ตัดเกจ -10`);
    }
    if (this.options.enableAbilities && att.abilityId === 'pitfall_trap' && Math.random() < 0.55) {
      applyEffectToTarget(def, { type: 'slow', duration: 2 }, true);
      def.gauge = Math.max(0, def.gauge - 6);
      appliedEffects.push(`Ability [${att.abilityName}] (55%) หลุมพรางดินทรุด สโลว์ & ตัดเกจศัตรู -6`);
    }
    if (this.options.enableAbilities && att.abilityId === 'quicksand_vortex' && Math.random() < 0.50) {
      const res = applyEffectToTarget(def, { type: 'root', duration: 2 }, true);
      if (res) appliedEffects.push(`Ability [${att.abilityName}] (50%) วังวนทรายดูดกลืน (${res})`);
    }
    if (this.options.enableAbilities && att.abilityId === 'frost_spine_chill' && Math.random() < 0.40) {
      const res = applyEffectToTarget(def, { type: 'slow', duration: 2 }, true);
      if (res) appliedEffects.push(`Ability [${att.abilityName}] (40%) หนามเยือกแข็งทิ่มแทง (${res})`);
    }
    if (this.options.enableAbilities && att.abilityId === 'frenzy_bleed_swarm' && Math.random() < 0.45) {
      const res = applyEffectToTarget(def, { type: 'bleed', duration: 2 }, true);
      if (res) appliedEffects.push(`Ability [${att.abilityName}] (45%) ฝูงเขี้ยวคลั่ง (${res})`);
    }
    if (this.options.enableAbilities && att.abilityId === 'abyssal_lure_drain' && Math.random() < 0.45) {
      def.gauge = Math.max(0, def.gauge - 10);
      applyEffectToTarget(def, { type: 'debuff_atk', value: 0.15, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (45%) โคมแสงลวงดูดเกจ -10 & ลด ATK ${def.name} 15%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'abyssal_blood_siphon' && Math.random() < 0.35) {
      def.sp = Math.max(0, def.sp - 8);
      appliedEffects.push(`Ability [${att.abilityName}] (35%) ดูดซับโลหิตตัด SP ${def.name} -8`);
    }
    if (this.options.enableAbilities && att.abilityId === 'loyal_guardian' && Math.random() < 0.60) {
      mult *= 1.15;
      const h = att.baseStats.maxHp * 0.04;
      att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
      healed += h;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) กัดขย้ำ ดาเมจ+15% & ฟื้น +${Math.round(h)} HP`);
    }
    if (this.options.enableAbilities && att.abilityId === 'titan_antler_charge' && Math.random() < 0.65) {
      mult *= 1.18;
      def.gauge = Math.max(0, def.gauge - 8);
      appliedEffects.push(`Ability [${att.abilityName}] (65%) เขามหายักษ์ ดาเมจ+18% & ตัดเกจ -8`);
    }
    if (this.options.enableAbilities && att.abilityId === 'vine_tongue_catch' && Math.random() < 0.55) {
      applyEffectToTarget(def, { type: 'slow', duration: 2 }, true);
      def.gauge = Math.max(0, def.gauge - 6);
      appliedEffects.push(`Ability [${att.abilityName}] (55%) ลิ้นเถาวัลย์ สโลว์ & ตัดเกจ -6`);
    }
    if (this.options.enableAbilities && att.abilityId === 'thousand_leg_fang' && hasStatus(def, 'poison') && Math.random() < 0.60) {
      mult *= 1.18;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) เขี้ยวร้อยขากัดซ้ำพิษ ดาเมจ+18%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'toxic_scale_flutter' && Math.random() < 0.55) {
      applyEffectToTarget(def, { type: 'slow', duration: 2 }, true);
      def.gauge = Math.max(0, def.gauge - 6);
      appliedEffects.push(`Ability [${att.abilityName}] (55%) ละอองเกล็ดปีกพิษ สโลว์ & ตัดเกจ -6`);
    }
    if (this.options.enableAbilities && att.abilityId === 'ice_floe_hunter' && (hasStatus(def, 'slow') || hasStatus(def, 'freeze')) && Math.random() < 0.60) {
      mult *= 1.18;
      appliedEffects.push(`Ability [${att.abilityName}] (60%) ขย้ำเป้าหมายเยือกแข็ง ดาเมจ+18%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'frozen_bone_crusher' && Math.random() < 0.65) {
      mult *= 1.18;
      def.gauge = Math.max(0, def.gauge - 8);
      appliedEffects.push(`Ability [${att.abilityName}] (65%) บดกระดูกเยือกแข็ง ดาเมจ+18% & ตัดเกจ -8`);
    }
    if (this.options.enableAbilities && att.abilityId === 'apex_polar_dominion' && (hasStatus(def, 'slow') || hasStatus(def, 'freeze')) && Math.random() < 0.65) {
      mult *= 1.20;
      appliedEffects.push(`Ability [${att.abilityName}] (65%) ราชันย์อุ้งตีนหิมะคลั่ง ดาเมจ+20%`);
      if (Math.random() < 0.50) {
        applyEffectToTarget(def, { type: 'freeze', duration: 1 }, true);
        appliedEffects.push(`แช่แข็งศัตรู (1 เทิร์น)`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'blizzard_wing_flurry' && Math.random() < 0.55) {
      applyEffectToTarget(def, { type: 'slow', duration: 2 }, true);
      def.gauge = Math.max(0, def.gauge - 6);
      appliedEffects.push(`Ability [${att.abilityName}] (55%) สะบัดปีกเกล็ดหิมะ สโลว์ & ตัดเกจ -6`);
    }
    if (this.options.enableAbilities && att.abilityId === 'screeching_sea_gale' && Math.random() < 0.55) {
      applyEffectToTarget(def, { type: 'debuff_hit', value: 12, duration: 2 }, true);
      def.gauge = Math.max(0, def.gauge - 6);
      att.gauge = Math.min(100, att.gauge + 6);
      appliedEffects.push(`Ability [${att.abilityName}] (55%) เสียงโต้ลมทะเล ลด HIT 12 & ชิงเกจ 6 แต้ม`);
    }
    if (this.options.enableAbilities && att.abilityId === 'night_tap_confusion' && Math.random() < 0.55) {
      applyEffectToTarget(def, { type: 'slow', duration: 2 }, true);
      def.gauge = Math.max(0, def.gauge - 6);
      appliedEffects.push(`Ability [${att.abilityName}] (55%) เคาะจังหวะรัตติกาล สโลว์ & ตัดเกจศัตรู -6`);
    }
    if (this.options.enableAbilities && att.abilityId === 'devil_bone_crusher_jaw' && Math.random() < 0.60) {
      mult *= 1.15;
      applyEffectToTarget(def, { type: 'bleed', duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (60%) กรามปีศาจ ดาเมจ+15% & ติดเลือดไหล (2 เทิร์น)`);
    }
    if (this.options.enableAbilities && att.abilityId === 'carrion_hunter_gaze' && def.hp < def.baseStats.maxHp * 0.60 && Math.random() < 0.65) {
      mult *= 1.18;
      const ls = (attStats.atk * mult) * 0.12;
      att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
      healed += ls;
      appliedEffects.push(`Ability [${att.abilityName}] (65%) แร้งดำล่าซาก ดาเมจ+18% & ดูดเลือด +${Math.round(ls)} HP`);
    }
    if (this.options.enableAbilities && att.abilityId === 'sand_stealth_claw' && Math.random() < 0.50) {
      applyEffectToTarget(def, { type: 'bleed', duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (50%) กรงเล็บทรายร้อน ทำให้เป้าหมายติดเลือดไหล (2 เทิร์น)`);
    }
    if (this.options.enableAbilities && att.abilityId === 'frilled_sun_flare' && Math.random() < 0.50) {
      applyEffectToTarget(def, { type: 'blind', duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (50%) แผงคอแสงวาบ ลดแม่นยำ HIT/ตาบอด 2 เทิร์น`);
    }
    if (this.options.enableAbilities && att.abilityId === 'cavitation_bubble_burst' && Math.random() < 0.50) {
      def.sp = Math.max(0, def.sp - 15);
      appliedEffects.push(`Ability [${att.abilityName}] (50%) คลื่นกระแทกพลาสม่า ตัด SP ศัตรู -15`);
    }
    if (this.options.enableAbilities && att.abilityId === 'supersonic_dash_mandibles' && attStats.spd > defStats.spd && Math.random() < 0.55) {
      mult *= 1.18;
      appliedEffects.push(`Ability [${att.abilityName}] (55%) กรามสายฟ้าเหนือเสียง ดาเมจ+18%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'galvanic_shock_pulse' && Math.random() < 0.50) {
      applyEffectToTarget(def, { type: 'slow', duration: 2 }, true);
      def.gauge = Math.max(0, def.gauge - 6);
      appliedEffects.push(`Ability [${att.abilityName}] (50%) คลื่นประจุไฟฟ้า สโลว์ & ตัดเกจ -6`);
    }
    if (this.options.enableAbilities && att.abilityId === 'motion_dazzle_stripes' && Math.random() < 0.50) {
      def.gauge = Math.max(0, def.gauge - 8);
      appliedEffects.push(`Ability [${att.abilityName}] (50%) ลายพรางสลับสายฟ้า ตัดเกจ -8`);
    }

    let bonusCri = (sk as { bonusCri?: number } | undefined)?.bonusCri ?? 0;
    if (this.options.enableAbilities && att.abilityId === 'infrared_heat_strike' && def.effects.length > 0) {
      bonusCri += 25;
      appliedEffects.push(`Ability [${att.abilityName}] เนตรความร้อน เล็งเป้าหมายติดสถานะ CRI+25%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'solar_apex_dive' && this.turn <= 2) {
      bonusCri += 100;
      appliedEffects.push(`Ability [${att.abilityName}] ดิ่งเวหาผ่าตะวัน การันตีคริติคอล 100%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'pack_hunter') bonusCri += 8;
    if (this.options.enableAbilities && att.abilityId === 'ambush_predator') bonusCri += 10;
    if (this.options.enableAbilities && att.abilityId === 'shadow_predator') bonusCri += 10;
    if (this.options.enableAbilities && att.abilityId === 'frenzy_bite' && def.hp < def.baseStats.maxHp * 0.60) bonusCri += 10;
    if (this.options.enableAbilities && att.abilityId === 'hawk_eye' && attStats.spd > defStats.spd && Math.random() < 0.55) {
      bonusCri += 10;
      mult *= 1.30;
      appliedEffects.push(`Ability [${att.abilityName}] (55%) โฉบเวหา CRI+10%/ดาเมจ+30%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'silent_night_owl' && Math.random() < 0.60) {
      applyEffectToTarget(def, { type: 'debuff_def', value: 0.15, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (60%) โฉบเวหา ลด DEF ศัตรู 15%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'twin_scythe_strike' && Math.random() < 0.50) {
      bonusCri += 8;
      mult *= 1.10;
      appliedEffects.push(`Ability [${att.abilityName}] (50%) เคียวคู่ฟันซ้ำ CRI+8%/ดาเมจ+10%`);
    }
    let cheetahProc = false;
    if (this.options.enableAbilities && att.abilityId === 'cheetah_sprint_burst' && attStats.spd > defStats.spd && Math.random() < 0.65) {
      bonusCri += 15;
      cheetahProc = true;
      appliedEffects.push(`Ability [${att.abilityName}] (65%) สปรินต์พริบตา CRI+15% & CRI DMG+20%`);
    }
    let cougarProc = false;
    if (this.options.enableAbilities && att.abilityId === 'cliff_stalker' && attStats.spd > defStats.spd && Math.random() < 0.65) {
      bonusCri += 15;
      cougarProc = true;
      appliedEffects.push(`Ability [${att.abilityName}] (65%) นักล่าซอกหินผา CRI+15% & CRI DMG+20%`);
    }
    let ocelotProc = false;
    if (this.options.enableAbilities && att.abilityId === 'bush_ambush' && attStats.spd > defStats.spd && Math.random() < 0.65) {
      bonusCri += 15;
      ocelotProc = true;
      appliedEffects.push(`Ability [${att.abilityName}] (65%) ซุ่มล่าพงพุ่ม CRI+15% & CRI DMG+20%`);
    }
    let blackWidowProc = false;
    if (this.options.enableAbilities && att.abilityId === 'hourglass_ambush' && hasStatus(def, 'poison') && Math.random() < 0.65) {
      bonusCri += 20;
      blackWidowProc = true;
      appliedEffects.push(`Ability [${att.abilityName}] (65%) ซุ่มสังหารนาฬิกาทราย CRI+20% & CRI DMG+25%`);
    }
    let lynxProc = false;
    if (this.options.enableAbilities && att.abilityId === 'snowshoe_stalker' && attStats.spd > defStats.spd && Math.random() < 0.65) {
      bonusCri += 15;
      lynxProc = true;
      appliedEffects.push(`Ability [${att.abilityName}] (65%) ย่างก้าวอุ้งตีนหิมะ CRI+15% & CRI DMG+20%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'mind_stalker') {
      bonusCri += 15;
      if (def.hp < def.baseStats.maxHp * 0.35) {
        mult *= 1.25;
        appliedEffects.push(`Ability [${att.abilityName}] สายตานักล่าไร้เงา ดาเมจปลิดชีพ+25%`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'cliff_resolve' && att.hp < att.baseStats.maxHp * 0.40) {
      mult *= 1.20;
      appliedEffects.push(`Ability [${att.abilityName}] จิตตั้งมั่นยอดผา ดาเมจ+20%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'apex_telekinesis' && att.element === 'psychic') {
      mult *= 1.15;
      appliedEffects.push(`Ability [${att.abilityName}] สัมผัสเพชฌฆาต ดาเมจพลังจิต+15%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'dazzling_plume') {
      if (Math.random() < 0.60) {
        applyEffectToTarget(def, { type: 'debuff_atk', value: 0.12, duration: 2 }, true);
      }
      if (hasStatus(def, 'confusion') || hasStatus(def, 'blind')) {
        mult *= 1.18;
        appliedEffects.push(`Ability [${att.abilityName}] รำแพนหางสะกดภพ ศัตรูติดสับสน/ตาบอด ดาเมจ+18%`);
      }
    }
    if (actionType === 'normal' && this.options.enableAbilities && att.abilityId === 'mesmerizing_gaze' && Math.random() < 0.25) {
      applyEffectToTarget(def, { type: 'blind', duration: 1 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (25%) ภาพลวงตาตาหวาน ทำให้ศัตรูตาบอด 1 เทิร์น`);
    }
    if (this.options.enableAbilities && att.abilityId === 'psychic_bond' && (actionType === 'skill' || actionType === 'signature')) {
      att.sp = Math.min(att.baseStats.maxSp, att.sp + 3);
    }
    if (this.options.enableAbilities && att.abilityId === 'psionic_spirit_orbs' && (actionType === 'skill' || actionType === 'signature')) {
      const orb = att.effects.find(e => e.type === 'spirit_orb');
      if (orb) {
        if ((orb.stacks ?? 1) < 4) {
          orb.stacks = (orb.stacks ?? 1) + 1;
          appliedEffects.push(`Ability [${att.abilityName}] สะสมลูกแก้วจิตวิญญาณ (${orb.stacks}/4 ลูก, ATK +${orb.stacks * 5}%)`);
        }
      } else {
        att.effects.push({ type: 'spirit_orb', stacks: 1, duration: 999 });
        appliedEffects.push(`Ability [${att.abilityName}] สะสมลูกแก้วจิตวิญญาณ (1/4 ลูก, ATK +5%)`);
      }
    }
    const isGarudaGuaranteedCrit = actionType === 'signature' && att.id === 'garuda';
    const wasTargetAsleep = hasStatus(def, 'sleep');
    const isGuaranteedCrit = isGarudaGuaranteedCrit || wasTargetAsleep;

    let preBlockBonusAb = (sk as { bonusAb?: number } | undefined)?.bonusAb ?? 0;
    if (this.options.enableAbilities && att.abilityId === 'twin_scythe_strike') {
      preBlockBonusAb += 8;
    }
    if (this.options.enableAbilities && att.abilityId === 'shadow_predator') {
      preBlockBonusAb += 10;
    }
    if (sharkAbProc) preBlockBonusAb += 15;
    if (falconAbProc) preBlockBonusAb += 12;
    if (this.options.enableAbilities && att.abilityId === 'neurotoxic_stinger' && hasStatus(def, 'poison')) {
      preBlockBonusAb += 15;
    }
    if (this.options.enableAbilities && att.abilityId === 'solar_apex_dive' && this.turn <= 2) {
      preBlockBonusAb += 25;
    }
    if (this.options.enableAbilities && att.abilityId === 'crimson_scorpion_barbs' && hasStatus(def, 'poison')) {
      preBlockBonusAb += 20;
    }

    const blockRes = resolveBlockAndPierce(attStats.ab + preBlockBonusAb, defStats.block, {
      canBlock: !isGuaranteedCrit && canDefenderBlock(def),
      defAbilityId: def.abilityId,
      enableAbilities: this.options.enableAbilities,
    });
    const isBlocked = blockRes.isBlocked;

    let isCrit = isBlocked ? false : (isGuaranteedCrit || Math.random() * 100 < (attStats.cri + bonusCri));
    if (wasTargetAsleep) {
      isCrit = true;
      mult *= skillsData.statusRules.sleep.wakeDmgMult;
      def.effects = def.effects.filter(e => e.type !== 'sleep');
      appliedEffects.push('💤 ตื่นจากนิทรา! (Wake-up Strike: คริติคอล 100% & ดาเมจ +30%)');
    }

    // Cat ability: 20% chance to dodge critical hit completely
    if (isCrit && this.options.enableAbilities && def.abilityId === 'nine_lives' && Math.random() < 0.20) {
      const h = Math.round(def.baseStats.maxHp * 0.08);
      def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
      const ev: TurnEvent = {
        turn: this.turn,
        actorSide: attTeam.side,
        actorName: att.name,
        targetName: def.name,
        actionType,
        actionName,
        skillId: sk?.id,
        skillElement,
        skillTier: sk?.tier,
        damage: 0,
        healed: 0,
        defenderHeals: [
          {
            targetName: def.name,
            healed: h,
            label: `💚 หลบคริติคอล (${def.abilityName})`,
          },
        ],
        shieldGained: 0,
        isCrit: false,
        isMiss: true,
        elementMult: 1,
        appliedEffects: [],
        message: `[เทิร์น ${this.turn}] ${def.name} แสดงผล Ability [${def.abilityName}] หลบการโจมตีคริติคอลของ ${att.name} ได้พริ้วไหว (+${h} HP)!`,
      };
      this.recordEvent(events, ev);
      return;
    }

    let bonusAb = (sk as { bonusAb?: number } | undefined)?.bonusAb ?? 0;
    if (this.options.enableAbilities && att.abilityId === 'twin_scythe_strike') {
      bonusAb += 8;
    }
    if (this.options.enableAbilities && att.abilityId === 'shadow_predator') {
      bonusAb += 10;
    }
    if (sharkAbProc) bonusAb += 15;
    if (falconAbProc) bonusAb += 12;
    if (this.options.enableAbilities && att.abilityId === 'neurotoxic_stinger' && hasStatus(def, 'poison')) {
      bonusAb += 15;
    }
    if (this.options.enableAbilities && att.abilityId === 'solar_apex_dive' && this.turn <= 2) {
      bonusAb += 25;
    }
    // SS Assassin offensive conditional abilities
    if (this.options.enableAbilities && att.abilityId === 'seismic_trapdoor_ambush' && (hasStatus(def, 'root') || hasStatus(def, 'slow') || hasStatus(def, 'stone_curse'))) {
      mult *= 1.30;
      bonusCri += 20;
      appliedEffects.push(`Ability [${att.abilityName}] ขย้ำเป้าหมายติดพันธนาการ (+30% ดาเมจ & +20% คริ)`);
    }
    let krakenLs = false;
    if (this.options.enableAbilities && att.abilityId === 'abyssal_ink_camouflage' && (hasStatus(def, 'blind') || hasStatus(def, 'root'))) {
      mult *= 1.30;
      krakenLs = true;
      appliedEffects.push(`Ability [${att.abilityName}] จู่โจมจากเงามืด (+30% ดาเมจ & ดูดเลือด 18%)`);
    }
    if (this.options.enableAbilities && att.abilityId === 'sun_chaser_predator' && (hasStatus(def, 'burn') || def.effects.some(e => e.type.startsWith('buff_')))) {
      bonusCri += 20;
      att.gauge = Math.min(100, att.gauge + 15);
      appliedEffects.push(`Ability [${att.abilityName}] นักล่าสุริยะคราสคลั่ง (+20% คริ & เกจ +15)`);
    }
    if (this.options.enableAbilities && att.abilityId === 'flash_lightning_fang' && attStats.spd > defStats.spd) {
      bonusCri += 15;
      mult *= 1.25;
      appliedEffects.push(`Ability [${att.abilityName}] ความเร็วเหนือแสง (+15% คริ & +25% ดาเมจสายฟ้า)`);
    }
    let wendigoLs = false;
    if (this.options.enableAbilities && att.abilityId === 'blizzard_bloodlust_stalker') {
      if (def.hp < def.baseStats.maxHp * 0.50) {
        mult *= 1.28;
        appliedEffects.push(`Ability [${att.abilityName}] กระหายเลือดเป้าหมายเลือดน้อย (+28% ดาเมจ)`);
      }
      if (isCrit) {
        wendigoLs = true;
        applyEffectToTarget(att, { type: 'buff_atk', value: 0.15, duration: 2 }, true);
        applyEffectToTarget(att, { type: 'buff_spd', value: 0.15, duration: 2 }, true);
        appliedEffects.push(`Ability [${att.abilityName}] คลั่งหิมะ ดูดเลือด 20% & บัฟ ATK/SPD +15%`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'jungle_mirage_pounce' && isCrit && Math.random() < 0.55) {
      applyEffectToTarget(def, { type: 'root', duration: 1 }, true);
      applyEffectToTarget(att, { type: 'buff_cri', value: 15, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] เถาวัลย์อาคมตรึงร่าง 1 เทิร์น & บัฟ CRI +15%`);
    }
    if (this.options.enableAbilities && att.abilityId === 'crimson_scorpion_barbs') {
      if (Math.random() < 0.65) {
        applyEffectToTarget(def, { type: 'poison', stacks: 1, duration: 2 }, true);
        appliedEffects.push(`Ability [${att.abilityName}] (65%) เหล็กในฝังพิษ 2 เทิร์น`);
      }
      if (hasStatus(def, 'poison')) {
        bonusCri += 18;
        bonusAb += 20;
        appliedEffects.push(`Ability [${att.abilityName}] ขย้ำเป้าหมายติดพิษ (+18% คริ & +20 AB)`);
      }
    }
    let camazotzLs = false;
    if (this.options.enableAbilities && att.abilityId === 'xibalba_night_reaper') {
      camazotzLs = true;
      if (isCrit && def.effects.some(e => !e.type.startsWith('buff_') && e.type !== 'shield')) {
        mult *= 1.25;
        appliedEffects.push(`Ability [${att.abilityName}] คลื่นโซนาร์บั่นเศียร (+25% คริเป้าหมายติดสถานะ)`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'phantom_chimera_shroud') {
      const isWeak = def.sp < def.baseStats.maxSp * 0.50 || def.effects.some(e => !e.type.startsWith('buff_') && e.type !== 'shield');
      if (isWeak) {
        mult *= 1.28;
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 10);
        appliedEffects.push(`Ability [${att.abilityName}] แทรกซึมม่านหมอก (+28% ดาเมจ & ดูด SP +10)`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'trihead_discord_roar') {
      const hasBad = hasStatus(def, 'burn') || def.effects.some(e => !e.type.startsWith('buff_') && e.type !== 'shield');
      if (hasBad) {
        mult *= 1.20;
        appliedEffects.push(`Ability [${att.abilityName}] ขย้ำศัตรูติดเผาไหม้/ดีบัฟ (+20% ดาเมจ)`);
      }
      if (Math.random() < 0.50) {
        applyEffectToTarget(def, { type: 'debuff_atk', value: 0.15, duration: 2 }, true);
        appliedEffects.push(`Ability [${att.abilityName}] (50%) เสียงคำรามลด ATK -15% (2 เทิร์น)`);
      }
    }
    if (this.options.enableAbilities && att.abilityId === 'ambush_predator' && (isCrit || hasStatus(def, 'burn')) && Math.random() < 0.65) {
      mult *= 1.18;
      bonusAb += 15;
      att.gauge += 10;
      appliedEffects.push(`Ability [${att.abilityName}] (65%) ขย้ำ +18%/เกจ+10`);
    }
    if (isCrit && this.options.enableAbilities && att.abilityId === 'bullet_stinger' && Math.random() < 0.65) {
      const res = applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 }, true);
      if (res) appliedEffects.push(`Ability [${att.abilityName}] (65%) เหล็กในกระสุนเพลิง ${res}`);
    }
    let orcaLs = false;
    if (isCrit && this.options.enableAbilities && att.abilityId === 'apex_pod_hunter' && Math.random() < 0.65) {
      orcaLs = true;
      applyEffectToTarget(def, { type: 'debuff_spd', value: 0.15, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (65%) ฉีกสมุทร ดูดเลือด 15% & ลด SPD 15%`);
    }
    let perentieLs = false;
    if (isCrit && this.options.enableAbilities && att.abilityId === 'sand_dragon_ambush' && Math.random() < 0.65) {
      perentieLs = true;
      applyEffectToTarget(def, { type: 'debuff_def', value: 0.25, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (65%) มังกรดินซุ่มสังหาร ดูดเลือด 15% & ลด DEF 25%`);
    }
    let cloudedLs = false;
    if (isCrit && this.options.enableAbilities && att.abilityId === 'canopy_shadow_fang' && Math.random() < 0.65) {
      cloudedLs = true;
      applyEffectToTarget(def, { type: 'debuff_def', value: 0.25, duration: 2 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (65%) กรงเล็บเขี้ยวเงา ดูดเลือด 15% & ลด DEF 25%`);
    }
    let deathstalkerLs = false;
    if (isCrit && this.options.enableAbilities && att.abilityId === 'deathstalker_stinger' && Math.random() < 0.70) {
      deathstalkerLs = true;
      mult *= 1.25;
      applyEffectToTarget(def, { type: 'poison', duration: 3, stacks: 1 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (70%) เหล็กในมัจจุราช ดาเมจพิษระเบิด +25% & ดูดเลือด 15%`);
    }
    let snowLeopardLs = false;
    if (isCrit && this.options.enableAbilities && att.abilityId === 'ghost_of_frozen_peaks' && Math.random() < 0.70) {
      snowLeopardLs = true;
      mult *= 1.25;
      applyEffectToTarget(def, { type: 'freeze', duration: 1 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (70%) ภูตเงาผาหิมะ ดาเมจเยือกแข็ง +25%, ดูดเลือด 15% & แช่แข็ง`);
    }
    let jaguarLs = false;
    if (isCrit && this.options.enableAbilities && att.abilityId === 'skull_piercing_fang' && Math.random() < 0.65) {
      jaguarLs = true;
      mult *= 1.25;
      appliedEffects.push(`Ability [${att.abilityName}] (65%) เขี้ยวเงาทะลวงจุดตาย ดาเมจ+25% & ดูดเลือด 15%`);
    }
    if (isCrit && this.options.enableAbilities && att.abilityId === 'golden_heavenly_steed' && Math.random() < 0.70) {
      def.gauge = Math.max(0, def.gauge - 15);
      appliedEffects.push(`Ability [${att.abilityName}] (70%) ม้าทองคำสวรรค์ ตัดเกจไม้ตายศัตรู -15 แต้ม`);
    }
    if (isCrit && this.options.enableAbilities && att.abilityId === 'tufted_ear_spring' && Math.random() < 0.60) {
      att.gauge = Math.min(100, att.gauge + 15);
      appliedEffects.push(`Ability [${att.abilityName}] (60%) สปริงพู่หูคาราคัล ได้รับเกจไม้ตาย +15 แต้ม`);
    }
    let mambaLs = false;
    if (isCrit && this.options.enableAbilities && att.abilityId === 'lightning_viper_strike' && Math.random() < 0.60) {
      mambaLs = true;
      mult *= 1.20;
      applyEffectToTarget(def, { type: 'bleed', duration: 3 }, true);
      appliedEffects.push(`Ability [${att.abilityName}] (60%) เขี้ยวอสรพิษสายฟ้า ดาเมจ+20%, เลือดไหล 3 เทิร์น & ดูดเลือด 12%`);
    }

    const pierce = isBlocked
      ? 0
      : computeArmorPierce(attStats.ab + bonusAb, defStats.block, def.abilityId, this.options.enableAbilities);
    let effDef = defStats.def * (1 - pierce);
    if (actionType === 'signature' && att.id === 'nine_tailed_fox') {
      effDef *= 0.75;
      appliedEffects.push('ทะลวงเกราะ 25% (Ignore DEF 25%)');
    }
    // 4-piece Set Bonus: Roaring Beast (เมื่อโจมตีติดคริติคอล เจาะเกราะ Ignore DEF 25%)
    if (isCrit && att.accessoryStats?.activeSet4pc?.includes('roaring_beast')) {
      effDef *= 0.75;
      appliedEffects.push('คำรามพยัคฆ์ 4 ชิ้น: คริติคอลทะลุเกราะ 25% (Ignore DEF 25%)');
    }
    const K = heroesData.statFormula.defConstantK;
    const elemMult =
      skillElement === 'neutral'
        ? 1.0
        : getElementMultiplier(att.element, getEffectiveElement(def), attTeam.side, this.options.forcedElementAdvantage);

    const baseAtkStat = (sk && (sk as any).useDefForAtk) ? attStats.def : attStats.atk;
    if (sk && (sk as any).useDefForAtk) {
      appliedEffects.push(`🛡️ เกราะกระแทก: ใช้ค่า DEF (${attStats.def}) คำนวณพลังโจมตีแทน ATK`);
    }
    let dmg = baseAtkStat * mult * (K / (K + Math.max(0, effDef))) * elemMult * (0.95 + Math.random() * 0.1);
    if (isCrit) {
      let critDmgMult = attStats.criDmg + (cheetahProc || cougarProc || ocelotProc || lynxProc ? 0.20 : 0) + (blackWidowProc ? 0.25 : 0) + (this.options.enableAbilities && att.abilityId === 'mind_focus' && def.effects.length > 0 ? 0.20 : 0);
      if (this.options.enableAbilities && def.abilityId === 'abominable_resilience') {
        critDmgMult *= 0.65;
        appliedEffects.push(`${def.name} [${def.abilityName}] กายาอสูรหิมะ ลดดาเมจคริติคอลเหลือ 65%`);
      }
      critDmgMult = Number.isFinite(critDmgMult) ? Math.max(0.5, Math.min(8.5, critDmgMult)) : attStats.criDmg;
      dmg *= critDmgMult;
    }
    if (isBlocked) {
      dmg *= blockRes.blockDmgMult;
      appliedEffects.push(`🛡️ บล็อกสำเร็จ (-${Math.round(BLOCK_DAMAGE_REDUCTION_PCT * 100)}% ดาเมจ)`);
    }
    if (!Number.isFinite(dmg) || dmg < 0) dmg = 0;

    const isSameElemSkill =
      actionType === 'skill' &&
      this.options.enableSameElementBonus &&
      sk &&
      sk.element === att.element;
    if (isSameElemSkill) {
      dmg *= 1 + elementsData.multipliers.sameElementDamageBonus;
    }

    if (actionType === 'skill' && sk) {
      const skillLevels = attTeam.side === 'A' ? this.options.skillLevelsA : this.options.skillLevelsB;
      dmg *= getSkillLevelDamageMultiplier(sk.id, skillLevels);
    }

    // ตัวคูณโบนัส/ลดดาเมจเฉพาะเผ่า ขนาด และธาตุจากออปชั่นรองเครื่องประดับ
    const equipCombatMod = computeEquipmentCombatModifiers(
      att.accessoryStats,
      def.tribe,
      def.size,
      def.accessoryStats,
      att.tribe,
      att.size,
      skillElement
    );
    if (equipCombatMod.damageMultiplier !== 1) {
      dmg *= equipCombatMod.damageMultiplier;
      for (const note of equipCombatMod.notes) {
        appliedEffects.push(note);
      }
    }

    // 4-piece Set Offensive/Defensive Damage Modifiers
    if (att.accessoryStats?.activeSet4pc?.includes('feral_fang') && def.hp < def.baseStats.maxHp * 0.50) {
      dmg *= 1.15;
      appliedEffects.push('🐺 เขี้ยวหมาป่า 4 ชิ้น: ศัตรู HP < 50% ดาเมจ +15%');
    }
    if (att.accessoryStats?.activeSet4pc?.includes('storm_garuda') && !att.stormGarudaTurn1Used) {
      att.stormGarudaTurn1Used = true;
      dmg *= 1.25;
      appliedEffects.push('⚡ พายุการูด้า 4 ชิ้น: โจมตีเทิร์นแรกแรงขึ้น +25%');
    }
    if (att.accessoryStats?.activeSet4pc?.includes('celestial_dragon')) {
      if (isCrit) {
        att.celestialDragonStacks = Math.min(5, (att.celestialDragonStacks || 0) + 1);
      }
      const cdStacks = att.celestialDragonStacks || 0;
      if (cdStacks > 0) {
        dmg *= 1 + cdStacks * 0.06;
        appliedEffects.push(`🐉 มังกรสวรรค์ 4 ชิ้น: พลังคริสะสม +${cdStacks * 6}% (${cdStacks}/5)`);
      }
    }
    if (def.accessoryStats?.activeSet4pc?.includes('primordial_behemoth') && def.hp < def.baseStats.maxHp * 0.50) {
      dmg *= 0.80;
      appliedEffects.push('🪨 เบฮีมอธ 4 ชิ้น: HP < 50% ลดดาเมจที่ได้รับ -20%');
    }

    if (this.options.enableSkillEffects && hasStatus(def, 'wine_mist') && (skillElement === 'fire' || att.element === 'fire')) {
      dmg *= 1.30;
      appliedEffects.push('สุราติดไฟ (ดาเมจไฟ +30%)');
    }
    if (this.options.enableSkillEffects && hasStatus(att, 'fire_skin') && (skillElement === 'fire' || att.element === 'fire')) {
      dmg *= 1.20;
      appliedEffects.push('ผิวกายเพลิง 🔥 (ดาเมจไฟ +20%)');
    }

    // Defensive & Metal Offensive abilities
    if (this.options.enableAbilities) {
      const metalOffMult = applyMetalOffensiveAbilities({
        att,
        def,
        actionType,
        isCrit,
        appliedEffects,
        applyEffect: (t, ef, en) => applyEffectToTarget(t, ef, en),
      });
      if (metalOffMult !== 1.0) dmg *= metalOffMult;
      const metalDefMult = applyMetalDefensiveAbilities({ def, appliedEffects });
      if (metalDefMult !== 1.0) dmg *= metalDefMult;

      if (def.abilityId === 'bronze_furnace_hide') {
        if (skillElement === 'fire' || att.element === 'fire') {
          dmg *= 0.50;
          appliedEffects.push(`${def.name} [${def.abilityName}] กายทองแดงดูดซับไฟ ลดดาเมจไฟ 50%`);
        }
        if (Math.random() < 0.50) {
          const reflect = defStats.atk * 0.25;
          att.hp = Math.max(0, att.hp - reflect);
          appliedEffects.push(`${def.name} [${def.abilityName}] (50%) สะท้อนเพลิงโลหะ ${Math.round(reflect)} ดาเมจใส่ ${att.name}`);
        }
      }
      if (def.abilityId === 'invulnerable_golden_pelt') {
        if (actionType === 'normal' || (sk && sk.element === 'neutral')) {
          dmg *= 0.85;
          appliedEffects.push(`${def.name} [${def.abilityName}] ขนทองคำลดดาเมจกายภาพ 15%`);
        }
      }
      if (def.abilityId === 'nightmare_eater_barrier' && actionType === 'skill') {
        const drainSp = Math.min(att.sp, 15);
        att.sp -= drainSp;
        def.sp = Math.min(def.baseStats.maxSp, def.sp + drainSp);
        appliedEffects.push(`${def.name} [${def.abilityName}] กลืนกินฝันร้าย ดูดซับ SP -${drainSp} จาก ${att.name} คืนตนเอง`);
      }
      if (def.abilityId === 'ironwood_regrowth' && Math.random() < 0.40) {
        const leech = def.baseStats.maxHp * 0.03;
        att.hp = Math.max(0, att.hp - leech);
        def.hp = Math.min(def.baseStats.maxHp, def.hp + leech);
        appliedEffects.push(`${def.name} [${def.abilityName}] (40%) เถาวัลย์พฤกษาดูดเลือด ${Math.round(leech)} HP จาก ${att.name}`);
      }
      if (def.abilityId === 'lightning_conductor_trunk' && dmg > 0) {
        def.sp = Math.min(def.baseStats.maxSp, def.sp + 10);
        const shieldGained = dmg * 0.30;
        applyEffectToTarget(def, { type: 'shield', value: shieldGained / def.baseStats.maxHp, duration: 2 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] เสาล่อฟ้า ฟื้น +10 SP & แปลงดาเมจ 30% (+${Math.round(shieldGained)}) เป็นเกราะ`);
      }
      if (def.abilityId === 'mud_hide' && Math.random() < 0.50) {
        dmg *= 0.75;
        appliedEffects.push(`${def.name} [${def.abilityName}] (50%) ลดดาเมจ 25%`);
      }
      if (def.abilityId === 'viscous_elastic_body' && Math.random() < 0.60) {
        dmg *= 0.80;
        appliedEffects.push(`${def.name} [${def.abilityName}] (60%) กายเนื้อหยุ่นตัวลดดาเมจ 20%`);
      }
      if (def.abilityId === 'thick_fat' && Math.random() < 0.45) {
        dmg *= 0.85;
        const h = def.baseStats.maxHp * 0.025;
        def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
        appliedEffects.push(`${def.name} [${def.abilityName}] (45%) ลดดาเมจ 15% & ฟื้น +${Math.round(h)} HP`);
      }
      if (def.abilityId === 'belly_slide_frost') {
        dmg *= 0.92;
        if (Math.random() < 0.55) {
          applyEffectToTarget(att, { type: 'slow', duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (55%) ลดดาเมจ 8% & สะท้อนสโลว์ใส่ ${att.name}`);
        }
      }
      if (def.abilityId === 'grizzly_berserk' && def.hp < def.baseStats.maxHp * 0.65 && Math.random() < 0.65) {
        applyEffectToTarget(def, { type: 'buff_atk', value: 0.18, duration: 2 }, true);
        applyEffectToTarget(def, { type: 'shield', value: 0.05, duration: 2 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (65%) ATK+18% & เกราะ +5%`);
      }
      if (def.abilityId === 'quicksand_vortex' && Math.random() < 0.50) {
        applyEffectToTarget(att, { type: 'slow', duration: 2 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (50%) ทรายดูดกลืน สโลว์ใส่ ${att.name}`);
      }
      if (def.abilityId === 'moss_coat') {
        dmg *= 0.90;
        if (Math.random() < 0.50) {
          const h = def.baseStats.maxHp * 0.03;
          def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
          appliedEffects.push(`${def.name} [${def.abilityName}] (50%) มอสลดดาเมจ 10% & ฟื้น +${Math.round(h)} HP`);
        }
      }
      if (def.abilityId === 'bamboo_fortress') {
        dmg *= 0.90;
        if (def.hp < def.baseStats.maxHp * 0.60 && Math.random() < 0.65) {
          const h = def.baseStats.maxHp * 0.05;
          def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
          applyEffectToTarget(def, { type: 'buff_def', value: 0.25, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (65%) ปราการไผ่ ฟื้น +${Math.round(h)} HP & DEF+25%`);
        }
      }
      if (def.abilityId === 'bufotoxin_skin') {
        dmg *= 0.90;
        if (Math.random() < 0.55) {
          applyEffectToTarget(att, { type: 'poison', duration: 3, stacks: 1 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (55%) ยางพิษลดดาเมจ 10% & แพร่พิษใส่ ${att.name}`);
        }
      }
      if (def.abilityId === 'caustic_venom_aura' && def.hp > 0 && Math.random() < 0.40) {
        applyEffectToTarget(att, { type: 'poison', duration: 3, stacks: 1 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (40%) ไอกรดพิษแพร่พิษใส่ ${att.name}`);
      }
      if (def.abilityId === 'psionic_spirit_orbs' && def.hp > 0 && Math.random() < 0.35) {
        const confRes = applyEffectToTarget(att, { type: 'confusion', duration: 2 }, true);
        if (confRes) {
          appliedEffects.push(`${def.name} [${def.abilityName}] (35%) ลูกแก้วสะกดจิตสะท้อนใส่ ${att.name} ${confRes}`);
        }
      }
      if (def.abilityId === 'stone_spine_barb') {
        dmg *= 0.90;
        if (Math.random() < 0.65) {
          const reflect = dmg * 0.20;
          att.hp -= reflect;
          applyEffectToTarget(att, { type: 'poison', duration: 3, stacks: 1 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (65%) หนามหินลดดาเมจ 10%, สะท้อนพิษ ${Math.round(reflect)} & พิษใส่ ${att.name}`);
        }
      }
      if (def.abilityId === 'blubber_ice_fortress') {
        dmg *= 0.90;
        if (def.hp < def.baseStats.maxHp * 0.60 && Math.random() < 0.65) {
          const h = def.baseStats.maxHp * 0.05;
          def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
          applyEffectToTarget(def, { type: 'shield', value: 0.15, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (65%) ปราการไขมัน ฟื้น +${Math.round(h)} HP & เกราะน้ำแข็ง 15%`);
        }
      }
      if (isCrit && def.abilityId === 'shell_retreat' && Math.random() < 0.70) {
        dmg *= 0.70;
        applyEffectToTarget(def, { type: 'shield', value: 0.05, duration: 2 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (70%) ลดคริ 30% & เกราะ +5%`);
      }
      if (def.abilityId === 'horn_counter') {
        dmg *= 0.94;
        if (Math.random() < 0.50) {
          const reflect = dmg * 0.12;
          att.hp -= reflect;
          appliedEffects.push(`${def.name} [${def.abilityName}] (50%) สะท้อน ${Math.round(reflect)}`);
        }
      }
      if (def.abilityId === 'celestial_scales') {
        dmg *= 0.88;
      }
      if (def.abilityId === 'ancient_bulwark') {
        dmg *= 0.88;
        if (def.hp < def.baseStats.maxHp * 0.65 && !hasStatus(def, 'energy_coat')) {
          applyEffectToTarget(def, { type: 'energy_coat', duration: 3 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] กายาจิตนิรันดร์ HP < 65% ปลดปล่อยเกราะพลังงาน (Energy Coat 3 เทิร์น)`);
        }
      }
      if (def.abilityId === 'electro_sense' && Math.random() < 0.45) {
        applyEffectToTarget(def, { type: 'energy_coat', duration: 2 }, true);
        applyEffectToTarget(att, { type: 'debuff_hit', value: 10, duration: 2 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (45%) สัมผัสกระแสจิตคุ้มภัย กางเกราะพลังงาน (Energy Coat 2 เทิร์น) & ลด HIT ${att.name} 10 แต้ม`);
      }
      if (def.abilityId === 'imperial_pixiu_ward' && (actionType === 'skill' || actionType === 'signature')) {
        def.sp = Math.min(def.baseStats.maxSp, def.sp + 6);
        appliedEffects.push(`${def.name} [${def.abilityName}] ดูดซับปราณอัสนีฟื้น +6 SP`);
      }
      if (def.abilityId === 'bony_scutes') {
        dmg *= 0.90;
        if (Math.random() < 0.55) {
          const reflect = Math.max(1, dmg * 0.15);
          att.hp -= reflect;
          appliedEffects.push(`${def.name} [${def.abilityName}] (55%) ลดดาเมจ 10% & สะท้อน ${Math.round(reflect)}`);
        }
      }
      if (def.abilityId === 'gilded_bristle_aegis') {
        dmg *= 0.85;
        if (Math.random() < 0.60) {
          const reflect = Math.max(1, dmg * 0.22);
          att.hp -= reflect;
          appliedEffects.push(`${def.name} [${def.abilityName}] (60%) ลดดาเมจ 15% & สะท้อนคมขนทองคำ ${Math.round(reflect)}`);
        }
      }
      if (def.abilityId === 'spiked_iron_carapace') {
        dmg *= 0.90;
        if (isCrit) {
          dmg *= 0.75;
          appliedEffects.push(`${def.name} [${def.abilityName}] กระดองหนามเหล็กกล้าลดดาเมจคริติคอล 25%`);
        }
      }
      if (def.abilityId === 'immortal_serpent' && def.hp < def.baseStats.maxHp * 0.5 && Math.random() < 0.75) {
        dmg *= 0.82;
        appliedEffects.push(`${def.name} [${def.abilityName}] (75%) ลดดาเมจ 18%`);
      }
      if (def.abilityId === 'bioluminescent_flash' && Math.random() < 0.50) {
        const res = applyEffectToTarget(att, { type: 'blind', duration: 1 }, true);
        if (res) appliedEffects.push(`${def.name} [${def.abilityName}] (50%) แสงกระพริบตาบอดใส่ ${att.name}`);
      }
      if (def.abilityId === 'glacial_mucus') {
        dmg *= 0.92;
        if (Math.random() < 0.50) {
          applyEffectToTarget(att, { type: 'slow', duration: 2 }, true);
          const h = def.baseStats.maxHp * 0.02;
          def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
          appliedEffects.push(`${def.name} [${def.abilityName}] (50%) ลดดาเมจ 8%, สโลว์ ${att.name} & ฟื้น +${Math.round(h)} HP`);
        }
      }
      if (def.abilityId === 'polar_roar') {
        dmg *= 0.92;
      }
      if (def.abilityId === 'static_quills') {
        dmg *= 0.94;
        if (Math.random() < 0.50) {
          const reflect = dmg * 0.12;
          att.hp -= reflect;
          applyEffectToTarget(att, { type: 'debuff_def', value: 0.10, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (50%) สะท้อน ${Math.round(reflect)} & ลด DEF ${att.name} 10%`);
        }
      }
      if (def.abilityId === 'iron_scale_curl' && Math.random() < 0.55) {
        dmg *= 0.82;
        const reflect = dmg * 0.10;
        att.hp -= reflect;
        appliedEffects.push(`${def.name} [${def.abilityName}] (55%) ลดดาเมจ 18% & สะท้อน ${Math.round(reflect)}`);
      }
      if (def.abilityId === 'raging_bull' && def.hp < def.baseStats.maxHp * 0.50 && Math.random() < 0.60) {
        dmg *= 0.85;
        applyEffectToTarget(def, { type: 'buff_def', value: 0.20, duration: 2 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (60%) โกรธเกรี้ยว ลดดาเมจ 15% & บัฟ DEF+20%`);
      }
      if (def.abilityId === 'blazing_tusk_hide') {
        dmg *= 0.90;
        if (Math.random() < 0.50) {
          const reflect = dmg * 0.15;
          att.hp -= reflect;
          def.gauge = Math.min(100, def.gauge + 6);
          appliedEffects.push(`${def.name} [${def.abilityName}] (50%) ลดดาเมจ 10%, สะท้อน ${Math.round(reflect)} & เกจ +6`);
        }
      }
      if (def.abilityId === 'submerged_thick_hide') {
        dmg *= 0.90;
        if (def.hp < def.baseStats.maxHp * 0.60 && Math.random() < 0.65) {
          const h = def.baseStats.maxHp * 0.04;
          def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
          applyEffectToTarget(def, { type: 'buff_def', value: 0.20, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (65%) หนังสะเทินน้ำ ฟื้น +${Math.round(h)} HP & DEF+20%`);
        }
      }
      if (def.abilityId === 'ink_cloud_grasp' && Math.random() < 0.50) {
        const res = applyEffectToTarget(att, { type: 'blind', duration: 1 }, true);
        if (res) appliedEffects.push(`${def.name} [${def.abilityName}] (50%) พ่นหมึกทำให้ ${att.name} ตาบอด`);
      }
      if (def.abilityId === 'nematocyst_paralysis' && Math.random() < 0.50) {
        applyEffectToTarget(att, { type: 'paralysis', duration: 2 }, true);
        att.gauge = Math.max(0, att.gauge - 8);
        appliedEffects.push(`${def.name} [${def.abilityName}] (50%) สัมผัสกัลปังหาพิษชา สะท้อนเข็มพิษเนมาโทซิสต์ ติดอัมพาต 2 เทิร์น & ตัดเกจ ${att.name} -8`);
      }
      if (def.abilityId === 'coral_fortress_shell' && Math.random() < 0.45) {
        dmg *= 0.85;
        applyEffectToTarget(att, { type: 'slow', duration: 1 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (45%) ลดดาเมจ 15% & สะท้อนช้าใส่ ${att.name}`);
      }
      if (def.abilityId === 'siren_toxin_veil' && Math.random() < 0.45) {
        const efType = Math.random() < 0.5 ? 'poison' : 'blind';
        const dur = efType === 'poison' ? 2 : 1;
        applyEffectToTarget(att, { type: efType, duration: dur }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (45%) ม่านพิษไซเรนทำให้ ${att.name} ติด${efType === 'poison' ? 'พิษ' : 'ตาบอด'}`);
      }
      if (def.abilityId === 'barnacle_static_carapace' && Math.random() < 0.45) {
        applyEffectToTarget(att, { type: 'paralysis', duration: 2 }, true);
        att.gauge = Math.max(0, att.gauge - 6);
        appliedEffects.push(`${def.name} [${def.abilityName}] (45%) สะท้อนไฟฟ้าสถิต ${att.name} ติดอัมพาต & ตัดเกจ -6`);
      }
      if (def.abilityId === 'thick_fur_gale_shield') {
        dmg *= 0.92;
        if (Math.random() < 0.60) {
          applyEffectToTarget(att, { type: 'debuff_atk', value: 0.15, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (60%) ขนหนาต้านพายุ ลดดาเมจ 8% & ลด ATK ${att.name} 15%`);
        }
      }
      if (def.abilityId === 'thick_hide_gale_runner') {
        dmg *= 0.90;
        if (def.hp < def.baseStats.maxHp * 0.60 && Math.random() < 0.65) {
          const h = def.baseStats.maxHp * 0.04;
          def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
          applyEffectToTarget(def, { type: 'buff_flee', value: 15, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (65%) หนังเหนียววิ่งโต้ลม ฟื้น +${Math.round(h)} HP & FLEE+15`);
        }
      }
      if (def.abilityId === 'night_confusion_gaze' && Math.random() < 0.50) {
        att.gauge = Math.max(0, att.gauge - 8);
        appliedEffects.push(`${def.name} [${def.abilityName}] (50%) ล่อหลอกตัดเกจ ${att.name} -8`);
      }
      if (def.abilityId === 'bone_armor_curl') {
        dmg *= 0.90;
        if (Math.random() < 0.50) {
          const reflect = dmg * 0.12;
          att.hp -= reflect;
          applyEffectToTarget(att, { type: 'debuff_hit', value: 12, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (50%) สะท้อน ${Math.round(reflect)} & ลด HIT ${att.name} 12`);
        }
      }
      if (def.abilityId === 'scavenger_thick_hide') {
        dmg *= 0.92;
        if (def.hp < def.baseStats.maxHp * 0.60 && Math.random() < 0.65) {
          const h = def.baseStats.maxHp * 0.04;
          def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
          applyEffectToTarget(def, { type: 'buff_def', value: 0.20, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (65%) หนังเหนียวเคี้ยวกระดูก ฟื้น +${Math.round(h)} HP & DEF+20%`);
        }
      }
      if (def.abilityId === 'abyssal_pressure_skull') {
        dmg *= 0.90;
        if (Math.random() < 0.65) {
          const reflect = dmg * 0.15;
          att.hp -= reflect;
          applyEffectToTarget(att, { type: 'debuff_spd', value: 0.15, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (65%) โซนาร์ทมิฬ สะท้อน ${Math.round(reflect)} & ลด SPD ${att.name} 15%`);
        }
      }
      if (def.abilityId === 'sand_burrow_puff') {
        dmg *= 0.92;
      }
      if (def.abilityId === 'solar_hump_endurance') {
        dmg *= 0.90;
        if (def.hp < def.baseStats.maxHp * 0.60 && Math.random() < 0.65) {
          const h = def.baseStats.maxHp * 0.05;
          def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
          applyEffectToTarget(def, { type: 'buff_def', value: 0.20, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (65%) โหนกสุริยะ ฟื้น +${Math.round(h)} HP & DEF+20%`);
        }
      }
      if (def.abilityId === 'sacred_white_hide') {
        dmg *= 0.88;
        if (Math.random() < 0.60) {
          const reflect = dmg * 0.15;
          att.hp -= reflect;
          applyEffectToTarget(att, { type: 'debuff_atk', value: 0.12, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (60%) กายาสุริยะไบซัน สะท้อน ${Math.round(reflect)} & ลด ATK ${att.name} 12%`);
        }
      }
      if (def.abilityId === 'gentle_solar_fleece' && Math.random() < 0.45) {
        applyEffectToTarget(def, { type: 'shield', value: 0.10, duration: 2 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (45%) ปุยขนสุริยะ เกราะ +10%`);
      }
      if (def.abilityId === 'torpedo_discharge') {
        dmg *= 0.90;
        if (Math.random() < 0.60) {
          const reflect = dmg * 0.15;
          att.hp -= reflect;
          applyEffectToTarget(att, { type: 'debuff_spd', value: 0.15, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (60%) ปล่อยไฟฟ้า สะท้อน ${Math.round(reflect)} & ลด SPD ${att.name} 15%`);
        }
      }
      if (def.abilityId === 'spiral_horn_resonance' && Math.random() < 0.50) {
        applyEffectToTarget(def, { type: 'buff_spd', value: 0.15, duration: 2 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (50%) คลื่นไฟฟ้าสถิต บัฟ SPD+15%`);
      }
    }

    if (hasStatus(def, 'vulnerable')) {
      dmg *= (1 + skillsData.statusRules.vulnerable.extraDmgPct);
      appliedEffects.push('💔 เปราะบาง: รับดาเมจ +25%');
    }

    if (hasStatus(att, 'taunt')) {
      dmg *= (1 - skillsData.statusRules.taunt.dmgReductionPct);
      appliedEffects.push('💢 ยั่วยุ: ดาเมจลดลง 10%');
    }

    if (hasStatus(att, 'iron_body')) {
      const redPct = (skillsData.statusRules as any).iron_body?.selfDmgRedPct ?? 0.30;
      dmg *= (1 - redPct);
      appliedEffects.push(`🦾 กายาเหล็ก: ลดดาเมจผู้ใช้เองลง ${Math.round(redPct * 100)}%`);
    }

    if (hasStatus(def, 'bleed')) {
      const maxBleedHits = (skillsData.statusRules.bleed as { maxOnHitPerCycle?: number }).maxOnHitPerCycle ?? 2;
      if ((def.bleedOnHitCountThisCycle ?? 0) < maxBleedHits) {
        def.bleedOnHitCountThisCycle = (def.bleedOnHitCountThisCycle ?? 0) + 1;
        const bHit = applyElementalWardAilmentDmgReduction(def, Math.round(def.baseStats.maxHp * skillsData.statusRules.bleed.onHitDamageHpPct));
        def.hp = Math.max(0, def.hp - bHit);
        appliedEffects.push(`🩸 แผลเปิดเลือดไหลซ้ำ -${bHit} HP`);
      }
    }

    if (hasStatus(def, 'elemental_ward') && skillElement !== 'neutral') {
      const wardEf = def.effects.find(e => e.type === 'elemental_ward');
      const redPct = wardEf?.value ?? (skillsData.statusRules as any).elemental_ward?.elemDmgRedPct ?? 0.10;
      dmg *= (1 - redPct);
      appliedEffects.push(`💠 เกราะสลายธาตุ: ลดดาเมจธาตุลง ${Math.round(redPct * 100)}%`);
    }
    if (hasStatus(def, 'iron_fortress')) {
      const fortEf = def.effects.find(e => e.type === 'iron_fortress');
      const redPct = fortEf?.value ?? (skillsData.statusRules as any).iron_fortress?.dmgRedPct ?? 0.15;
      dmg *= (1 - redPct);
      appliedEffects.push(`🏰 ค่ายกลปราการเหล็ก: ลดดาเมจที่ได้รับลง ${Math.round(redPct * 100)}%`);
    }

    // 4-piece Set Post-Hit Effects: Crimson Vampire (ดูดเลือด 15%) & Tartarus Thorn (สะท้อนดาเมจ 20%/30% + SP +5)
    if (dmg > 0 && att.hp > 0 && att.accessoryStats?.activeSet4pc?.includes('crimson_vampire') && !hasStatus(att, 'stone_curse')) {
      const vampHeal = Math.max(1, Math.round(dmg * 0.15));
      att.hp = Math.min(att.baseStats.maxHp, att.hp + vampHeal);
      appliedEffects.push(`🦇 ค้างคาวโลหิต 4 ชิ้น: ดูดเลือด +${vampHeal} HP (15%)`);
    }
    if (dmg > 0 && def.hp > 0 && def.accessoryStats?.activeSet4pc?.includes('tartarus_thorn')) {
      const thornPct = isBlocked ? 0.30 : 0.20;
      const thornReflect = Math.max(1, Math.round(dmg * thornPct));
      att.hp = Math.max(0, att.hp - thornReflect);
      def.sp = Math.min(def.baseStats.maxSp, def.sp + 5);
      appliedEffects.push(`🌋 หนามทาร์ทารัส 4 ชิ้น: สะท้อน ${thornReflect} ดาเมจ (${Math.round(thornPct * 100)}%) & ฟื้น +5 SP`);
    }

    let remainingDmg = dmg;
    if (def.shield > 0) {
      const absorbed = Math.min(def.shield, remainingDmg);
      def.shield -= absorbed;
      if ((def.wandTempShield || 0) > 0) {
        def.wandTempShield = Math.max(0, (def.wandTempShield || 0) - absorbed);
      }
      remainingDmg -= absorbed;
      if (def.shield <= 0) {
        def.shield = 0;
        def.wandTempShield = 0;
        def.effects = def.effects.filter(e => e.type !== 'shield' && e.type !== 'golden_bell_shield');
      }
    }
    if (hasStatus(def, 'energy_coat') && remainingDmg > 0 && def.sp > 0) {
      const coatEf = def.effects.find(e => e.type === 'energy_coat');
      const coatRatio = coatEf?.value ?? (skillsData.statusRules as any).energy_coat?.damageToSpPct ?? 0.40;
      const spDmgMax = Math.round(remainingDmg * coatRatio);
      const spAbsorbed = Math.min(def.sp, spDmgMax);
      def.sp = Math.max(0, def.sp - spAbsorbed);
      remainingDmg -= spAbsorbed;
      appliedEffects.push(`🛡️ Energy Coat: ซับดาเมจ ${spAbsorbed} เข้า SP แทน (เหลือ SP ${Math.round(def.sp)}/${def.baseStats.maxSp})`);
    }
    def.hp -= remainingDmg;

    if (isCrit && this.options.enableAbilities && att.abilityId === 'colossal_tremor') {
      const shockwaveDmg = Math.max(1, Math.round(attStats.atk * 0.25));
      def.hp = Math.max(0, def.hp - shockwaveDmg);
      appliedEffects.push(`คลื่นกระแทกแผ่นดินไหว 💥 -${shockwaveDmg} HP`);
    }

    if (this.options.enableAbilities && att.abilityId === 'oceanic_surge' && Math.random() < 0.40) {
      att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
      spChanged += 15;
      appliedEffects.push(`Ability [${att.abilityName}] (40%) ฟื้นฟู +15 SP`);
    }

    if (this.options.enableAbilities && att.abilityId === 'static_discharge' && Math.random() < 0.45) {
      const boltDmg = Math.max(1, Math.round(attStats.atk * 0.30));
      def.hp = Math.max(0, def.hp - boltDmg);
      appliedEffects.push(`สายฟ้าแฉลบผ่าซ้ำ ⚡ -${boltDmg} HP`);
    }

    if (isCrit && this.options.enableAbilities && att.abilityId === 'vacuum_sickle_trinity' && Math.random() < 0.50) {
      const slashDmg = Math.max(1, Math.round(attStats.atk * 0.35));
      def.hp = Math.max(0, def.hp - slashDmg);
      appliedEffects.push(`Ability [${att.abilityName}] คมเคียวสุญญากาศฟันซ้ำ 🌪️ -${slashDmg} HP`);
    }

    if (def.hp <= 0 && this.options.enableAbilities && att.abilityId === 'static_discharge') {
      att.gauge = Math.min(100, att.gauge + 25);
      appliedEffects.push(`Ability [${att.abilityName}] สังหารศัตรูสำเร็จ ได้รับเกจ +25`);
    }

    if (this.options.enableAbilities && att.abilityId === 'psionic_spirit_orbs' && def.hp > 0) {
      const orb = att.effects.find(e => e.type === 'spirit_orb');
      if (orb && (orb.stacks ?? 1) >= 4 && Math.random() < 0.20) {
        att.effects = att.effects.filter(e => e.type !== 'spirit_orb');
        const burstDmg = Math.max(1, Math.round(attStats.atk * 0.90));
        def.hp = Math.max(0, def.hp - burstDmg);
        def.sp = Math.max(0, def.sp - 15);
        appliedEffects.push(`Ability [${att.abilityName}] (20%) ระเบิดพลังลูกแก้วจิตวิญญาณ 4 ลูกมหาประลัย 💥 -${burstDmg} HP & ตัด SP -15 (สลายลูกแก้วเริ่มสะสมใหม่)`);
      }
    }

    if (dmg > 0) {
      const defSigCfg = heroesData.signatureByClass[def.rarity];
      def.gauge += defSigCfg.gainOnHit;
    }

    const abilityLs =
      this.options.enableAbilities && att.abilityId === 'glacial_fang_hunt'
        ? 0.12
        : this.options.enableAbilities && att.abilityId === 'duat_soul_eater'
        ? 0.12
        : this.options.enableAbilities && shadowProc
        ? 0.12
        : this.options.enableAbilities && orcaLs
        ? 0.15
        : this.options.enableAbilities && perentieLs
        ? 0.15
        : this.options.enableAbilities && cloudedLs
        ? 0.15
        : this.options.enableAbilities && deathstalkerLs
        ? 0.15
        : this.options.enableAbilities && snowLeopardLs
        ? 0.15
        : this.options.enableAbilities && jaguarLs
        ? 0.15
        : this.options.enableAbilities && mambaLs
        ? 0.12
        : this.options.enableAbilities && krakenLs
        ? 0.18
        : this.options.enableAbilities && wendigoLs
        ? 0.20
        : this.options.enableAbilities && camazotzLs
        ? 0.15
        : this.options.enableAbilities && att.abilityId === 'abyssal_blood_siphon'
        ? 0.18
        : 0;
    const lifestealPct = hasStatus(att, 'stone_curse') ? 0 : (((sk as { lifestealPct?: number } | undefined)?.lifestealPct ?? 0) + abilityLs);
    if ((this.options.enableSkillEffects || abilityLs > 0) && lifestealPct > 0 && remainingDmg > 0) {
      const ls = remainingDmg * lifestealPct;
      att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
      healed += ls;
      appliedEffects.push(`ดูดเลือด +${Math.round(ls)}`);
    }

    if (actionType === 'signature' && att.id === 'verdant_hydra' && remainingDmg > 0 && !hasStatus(att, 'stone_curse')) {
      const drain = Math.round(remainingDmg * 0.25);
      att.hp = Math.min(att.baseStats.maxHp, att.hp + drain);
      healed += drain;
      appliedEffects.push(`เก้าเศียรกลืนชีพ: สูบเลือด +${drain} HP`);
    }

    if (this.options.enableAbilities && att.abilityId === 'thorn_regrowth' && remainingDmg > 0 && !hasStatus(att, 'vulnerable')) {
      const sh = Math.round(remainingDmg * 0.15);
      if (sh > 0) {
        att.shield = Math.min(att.baseStats.maxHp * 0.50, att.shield + sh);
        const ex = att.effects.find(e => e.type === 'shield');
        if (ex) ex.duration = Math.max(ex.duration, 2);
        else att.effects.push({ type: 'shield', duration: 2 });
        shieldGained += sh;
        appliedEffects.push(`เกราะหนามพฤกษา +${sh}`);
      }
    }
    if (this.options.enableAbilities && actionType === 'skill' && att.abilityId === 'abyssal_maelstrom_pull' && Math.random() < 0.55) {
      def.sp = Math.max(0, def.sp - 10);
      def.gauge = Math.max(0, def.gauge - 10);
      appliedEffects.push(`Ability [${att.abilityName}] (55%) วังวนดูด SP -10 & ตัดเกจ -10`);
    }

    if (this.options.enableSkillEffects) {
      if (sk && sk.effects) {
        for (const rawEf of sk.effects) {
          const ef = rawEf as {
            type: string;
            target?: string;
            chance?: number;
            value?: number;
            duration?: number;
            stacks?: number;
            bonusChanceIfSlowed?: number;
            ifTargetHasStatus?: string;
          };
          if (ef.ifTargetHasStatus && !hasStatus(def, ef.ifTargetHasStatus)) {
            continue;
          }
          const bonusChance = ef.bonusChanceIfSlowed && hasStatus(def, 'slow') ? ef.bonusChanceIfSlowed : 0;
          const chance = (ef.chance ?? 1.0) + bonusChance;
          if (Math.random() < chance) {
            const tgt = ef.target === 'self' ? att : def;
            const hpBefore = tgt.hp;
            const shBefore = tgt.shield;
            const spBefore = tgt.sp;
            const res = applyEffectToTarget(tgt, ef, this.options.enableAbilities);
            if (res) appliedEffects.push(res);
            healed += Math.max(0, tgt.hp - hpBefore);
            shieldGained += Math.max(0, tgt.shield - shBefore);
            if (tgt === att) spChanged += tgt.sp - spBefore;
          }
        }
      }
      if (meta.sigEffect && Math.random() < (meta.sigEffectChance ?? 0.5)) {
        const appliedBeforeSig = appliedEffects.length;
        if (ATOMIC_SIGNATURE_EFFECT_TYPES.has(meta.sigEffect.type)) {
          const isSelf = isSelfTargetingAtomicEffectType(meta.sigEffect.type, meta.sigEffect.value);
          const tgt = isSelf ? att : def;
          const res = applyEffectToTarget(tgt, meta.sigEffect, this.options.enableAbilities);
          if (res) appliedEffects.push(res);
        }
        if (actionType === 'signature' && att.id === 'squirrel') {
          att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
          spChanged += 15;
          appliedEffects.push(`ฟื้นฟู +15 SP`);
        }
        if (actionType === 'signature' && att.id === 'firefly') {
          const clRes = applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
          if (clRes) appliedEffects.push(clRes);
        }
        if (actionType === 'signature' && att.id === 'lion') {
          applyEffectToTarget(att, { type: 'buff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'buff_spd', value: 0.15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`คำรามปลุกขวัญ: บัฟทีม ATK+20% & SPD+15% (2 เทิร์น)`);
        }
        if (actionType === 'signature' && att.id === 'turtle') {
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.15, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
          appliedEffects.push(`ม่านวารีคุ้มทัพ: เกราะทีม 15% Max HP & ล้าง 1 ดีบัฟ`);
          if (shRes) shieldGained += att.shield;
        }
        if (actionType === 'signature' && att.id === 'squirrel') {
          applyEffectToTarget(att, { type: 'buff_hit', value: 20, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'buff_cri', value: 12, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ประกายหางนำทัพ: บัฟทีม HIT+20 & CRI+12% (2 เทิร์น)`);
        }
        if (actionType === 'signature' && att.id === 'peacock') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'confusion', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`รำแพนแสงสะกดสมรภูมิ: ลด ATK ศัตรู 20% & สับสน 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'snail') {
          applyEffectToTarget(def, { type: 'debuff_spd', value: 0.15, duration: 2 }, this.options.enableAbilities);
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`เมือกเหมันต์คุ้มกัน: ลด SPD ศัตรู 15% & เกราะทีม 12%`);
        }
        if (actionType === 'signature' && att.id === 'rabbit') {
          applyEffectToTarget(att, { type: 'buff_spd', value: 0.15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`บัฟ SPD +15%`);
        }
        if (actionType === 'signature' && att.id === 'sea_lion') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          if (Math.random() < 0.40) {
            applyEffectToTarget(def, { type: 'freeze', duration: 1 }, this.options.enableAbilities);
          }
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`สึนามิน้ำแข็ง: สโลว์ + โอกาส 40% แช่แข็ง & เกราะทีม 12%`);
        }
        if (actionType === 'signature' && att.id === 'bat') {
          if (Math.random() < 0.35) {
            applyEffectToTarget(def, { type: 'blind', duration: 1 }, this.options.enableAbilities);
          }
          applyEffectToTarget(def, { type: 'silence', duration: 1 }, this.options.enableAbilities);
          const h = att.baseStats.maxHp * 0.08;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
          healed += h;
          appliedEffects.push(`ฝูงค้างคาว: ตาบอด 35%, ติดใบ้ 1 เทิร์น & ดูดเลือดฮีลทีม +${Math.round(h)} HP`);
        }
        if (actionType === 'signature' && att.id === 'porcupine') {
          if (Math.random() < 0.30) {
            applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities);
          }
          applyEffectToTarget(att, { type: 'buff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`สลัดขนหนามรอบทิศ: โอกาส 30% สตัน & บัฟ DEF+20%`);
        }
        if (actionType === 'signature' && att.id === 'frog') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ลด ATK ศัตรู 15%`);
        }
        if (actionType === 'signature' && att.id === 'pangolin') {
          applyEffectToTarget(def, { type: 'debuff_spd', value: 0.25, duration: 2 }, this.options.enableAbilities);
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ลูกเหล็กกวาดแนวรบ: ลด SPD 25% & เกราะ 20%`);
        }
        if (actionType === 'signature' && att.id === 'deer') {
          const h = att.baseStats.maxHp * 0.12;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
          healed += h;
          att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
          spChanged += 15;
          appliedEffects.push(`ฟื้นฟู +${Math.round(h)} HP & +15 SP`);
        }
        if (actionType === 'signature' && att.id === 'phoenix') {
          applyEffectToTarget(def, { type: 'burn', duration: 2 }, this.options.enableAbilities);
          const h = att.baseStats.maxHp * 0.15;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
          healed += h;
          applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
          appliedEffects.push(`เพลิงอมตะชุบวิญญาณ: เผาไหม้ + ฮีลทีม +${Math.round(h)} HP & ล้างดีบัฟ`);
        }
        if (actionType === 'signature' && att.id === 'naga') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          def.gauge = Math.max(0, def.gauge - 20);
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`นาคราชกลืนมหาพิภพ: สโลว์, ตัดเกจไม้ตาย -20 & เกราะทีม 20%`);
        }
        if (actionType === 'signature' && att.id === 'azure_dragon') {
          applyEffectToTarget(att, { type: 'buff_spd', value: 0.20, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'buff_cri', value: 15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`มหาทัณฑ์สวรรค์: สายฟ้าชิ่งกระจาย & บัฟทีม SPD+20%, CRI+15%`);
        }
        if (actionType === 'signature' && att.id === 'black_panther') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ลด DEF ศัตรู 25%`);
        }
        if (actionType === 'signature' && att.id === 'shark') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ขากรรไกรฉลามขาว: ติดเลือดไหล 2 เทิร์น & ลด DEF 30%`);
        }
        if (actionType === 'signature' && att.id === 'falcon') {
          applyEffectToTarget(att, { type: 'buff_cri', value: 15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`บัฟ CRI +15%`);
        }
        if (actionType === 'signature' && att.id === 'bighorn' && Math.random() < 0.25) {
          applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`เกราะเขาเกลียว 12% Max HP`);
        }
        if (actionType === 'signature' && att.id === 'yak') {
          applyEffectToTarget(att, { type: 'shield', value: 0.15, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
          appliedEffects.push(`ปราการวายุ: เกราะทีม 15% Max HP & ล้าง 1 ดีบัฟ`);
        }
        if (actionType === 'signature' && att.id === 'ostrich') {
          def.gauge = Math.max(0, def.gauge - 15);
          appliedEffects.push(`เตะสกัดตัดเกจศัตรู -15`);
        }
        if (actionType === 'signature' && att.id === 'cheetah') {
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push(`เร่งเกจตนเอง +15`);
        }
        if (actionType === 'signature' && att.id === 'owl') {
          applyEffectToTarget(def, { type: 'confusion', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'blind', duration: 1 }, this.options.enableAbilities);
          appliedEffects.push(`พายุสะกดจิตปีกราตรี: สับสน 2 เทิร์น & ตาบอด 1 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'qilin') {
          applyEffectToTarget(def, { type: 'confusion', duration: 2 }, this.options.enableAbilities);
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push(`มหาญาณทิพย์กิเลนพิพากษา: สับสน 2 เทิร์น & เร่งเกจตนเอง +15`);
        }
        if (actionType === 'signature' && att.id === 'manatee') {
          applyEffectToTarget(def, { type: 'taunt', duration: 2, sourceId: att.id }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'buff_def', value: 0.15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`มหาคลื่นจิตธาราคุ้มภัย: ยั่วยุ 2 เทิร์น & บัฟ DEF +15%`);
        }
        if (actionType === 'signature' && att.id === 'snapping_turtle') {
          applyEffectToTarget(att, { type: 'buff_def', value: 0.22, duration: 2 }, this.options.enableAbilities);
          const stunned = Math.random() < 0.45 && Boolean(applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities));
          appliedEffects.push(`กรามเหล็กสะบั้นปฐพี: บัฟ DEF +22% (2 เทิร์น)${stunned ? ' & ศัตรูติดสตัน 1 เทิร์น' : ''}`);
        }
        if (actionType === 'signature' && att.id === 'buffalo') {
          applyEffectToTarget(def, { type: 'taunt', duration: 2, sourceId: att.id }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`เขาเหล็กชนแหลก: สโลว์ 2 เทิร์น & ยั่วยุ 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'cassowary') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`กรงเล็บสังหารสะบั้นลม: ติดเลือดไหล 2 เทิร์น & ลด DEF 30%`);
        }
        if (actionType === 'signature' && att.id === 'tapir') {
          applyEffectToTarget(def, { type: 'sleep', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ละอองนิทรากลืนฝัน: หลับใหล 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'vampire_squid') {
          applyEffectToTarget(def, { type: 'silence', duration: 2 }, this.options.enableAbilities);
          const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_hit', 'buff_flee', 'shield'];
          def.effects = def.effects.filter(e => !buffTypes.includes(e.type));
          appliedEffects.push(`มหาพายุหมึกรัตติกาล: ใบ้ 2 เทิร์น & ล้างบัฟศัตรูทั้งหมด`);
        }
        if (actionType === 'signature' && att.id === 'pistol_shrimp') {
          applyEffectToTarget(def, { type: 'vulnerable', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ก้ามพลาสม่าสุญญากาศ: เปราะบาง 2 เทิร์น & ลด DEF 20%`);
        }
        if (actionType === 'signature' && att.id === 'crocodile') {
          applyEffectToTarget(def, { type: 'vulnerable', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`มหากาลคชสารฟาดหาง: เปราะบาง 2 เทิร์น & สโลว์ 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'platypus') {
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`คลื่นเหนี่ยวนำประจุจิต: มอบเกราะ 15% Max HP (2 เทิร์น)`);
          if (shRes) shieldGained += att.shield;
        }
        if (actionType === 'signature' && att.id === 'hamster') {
          const h = att.baseStats.maxHp * 0.15;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
          att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
          healed += h;
          appliedEffects.push(`คลื่นจิตเกื้อหนุนดวงใจ: ฮีลตนเอง 15% และฟื้นฟู +15 SP`);
        }
        if (actionType === 'signature' && att.id === 'crane') {
          const h = att.baseStats.maxHp * 0.20;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
          applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
          healed += h;
          appliedEffects.push(`ระบำจิตชำระมลทิน: ฮีลตนเอง 20% Max HP และล้าง 1 ดีบัฟ`);
        }
        if (actionType === 'signature' && att.id === 'blue_whale') {
          const h = att.baseStats.maxHp * 0.25;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
          att.sp = Math.min(att.baseStats.maxSp, att.sp + 20);
          applyEffectToTarget(att, { type: 'buff_hit', value: 15, duration: 2 }, this.options.enableAbilities);
          healed += h;
          appliedEffects.push(`คลื่นโซนาร์จิตมหาสมุทร: ฮีลตนเอง 25%, ฟื้นฟู +20 SP และบัฟ HIT +15 (2 เทิร์น)`);
        }
        if (actionType === 'signature' && att.id === 'white_lion') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'blind', duration: 2 }, this.options.enableAbilities);
          def.gauge = Math.max(0, def.gauge - 10);
          appliedEffects.push(`คำรามสุริยะพิพากษา: ลด ATK 20%, ตาบอด 2 เทิร์น & ตัดเกจ -10`);
        }
        if (actionType === 'signature' && att.id === 'giant_dragonfly') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          if (Math.random() < 0.65) {
            applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities);
          }
          appliedEffects.push(`วาตภัยปีกกระพือสะท้าน: สโลว์ 2 เทิร์น & โอกาส 65% สตัน`);
        }
        if (actionType === 'signature' && att.id === 'crow') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ติดสโลว์ 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'condor') {
          if (Math.random() < 0.70) {
            applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities);
          }
          const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_hit', 'buff_flee', 'shield'];
          def.effects = def.effects.filter(e => !buffTypes.includes(e.type));
          appliedEffects.push(`สลายบัฟศัตรูทั้งหมด & สตัน 1 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'gorilla') {
          appliedEffects.push(`หมัดทลายผากัมปนาท`);
        }
        if (actionType === 'signature' && att.id === 'cougar') {
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push(`พุ่งขย้ำ เร่งเกจตนเอง +15`);
        }
        if (actionType === 'signature' && att.id === 'perentie') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`พิษพสุธา สโลว์ 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'prairie_dog') {
          applyEffectToTarget(def, { type: 'blind', duration: 1 }, this.options.enableAbilities);
          appliedEffects.push(`เสียงเตือนป่วนพสุธา ตาบอด 1 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'anteater') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ทลายจอมปลวก ลด ATK 20%`);
        }
        if (actionType === 'signature' && att.id === 'elephant') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          def.gauge = Math.max(0, def.gauge - 15);
          appliedEffects.push(`มหาแผ่นดินไหวสะท้านภพ สโลว์ & ตัดเกจไม้ตาย -15`);
        }
        if (actionType === 'signature' && att.id === 'grizzly') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`อุ้งตีนกริสลี่ถล่มผา ลด DEF 30%`);
        }
        if (actionType === 'signature' && att.id === 'sloth') {
          applyEffectToTarget(att, { type: 'buff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`โอบกอดเถาวัลย์พฤกษา: บัฟ DEF+20% & เกราะ 12%`);
        }
        if (actionType === 'signature' && att.id === 'tapir') {
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`พุ่งชนทลายดงพงไพร: มอบเกราะ 15% Max HP`);
        }
        if (actionType === 'signature' && att.id === 'panda') {
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`มหาพสุธาไผ่พันลำ: มอบเกราะ 20% Max HP`);
        }
        if (actionType === 'signature' && att.id === 'ocelot') {
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push(`กรงเล็บพรานพงไพร: ตาบอด 2 เทิร์น & เร่งเกจตนเอง +15`);
        }
        if (actionType === 'signature' && att.id === 'clouded_leopard') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`โฉบสังหารยอดเรือนไพร: ลด DEF 30% & สโลว์ 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'chameleon') {
          applyEffectToTarget(def, { type: 'debuff_hit', value: 15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`สะกดตาสลับสีลวงตา: ตรึงร่าง 2 เทิร์น & ลด HIT 15`);
        }
        if (actionType === 'signature' && att.id === 'gibbon') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`เถาวัลย์พันธนาการโหนสวาท: สตัน 1 เทิร์น & ลด ATK 20%`);
        }
        if (actionType === 'signature' && att.id === 'orangutan') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          def.gauge = Math.max(0, def.gauge - 15);
          appliedEffects.push(`มหาพฤกษาทลายภพ: สตัน, สโลว์ & ตัดเกจไม้ตาย -15`);
        }
        if (actionType === 'signature' && att.id === 'toad') {
          applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`คางคกพ่นยางพิษสกัดทัพ: ติดพิษ & เกราะ 12% Max HP`);
        }
        if (actionType === 'signature' && att.id === 'centipede') {
          applyEffectToTarget(def, { type: 'bleed', duration: 3 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'poison', duration: 3, stacks: 1 }, this.options.enableAbilities);
          appliedEffects.push(`กรงเล็บร้อยขารุมทึ้ง: เลือดไหล & ติดพิษ 3 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'butterfly') {
          def.sp = Math.max(0, def.sp - 20);
          appliedEffects.push(`ระบำปีกผีเสื้อพิษลวงตา: สตัน 1 เทิร์น & ตัด SP -20`);
        }
        if (actionType === 'signature' && att.id === 'gila_monster') {
          applyEffectToTarget(def, { type: 'poison', duration: 3, stacks: 1 }, this.options.enableAbilities);
          appliedEffects.push(`ขากรรไกรพิษบดกระดูก: สตัน 1 เทิร์น & ติดพิษ 3 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'black_widow') {
          applyEffectToTarget(def, { type: 'poison', duration: 3, stacks: 1 }, this.options.enableAbilities);
          appliedEffects.push(`เขี้ยวแม่ม่ายดำปลิดชีพ: ลด DEF 25% & ติดพิษ 3 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'pitohui') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'poison', duration: 3, stacks: 1 }, this.options.enableAbilities);
          appliedEffects.push(`พายุขนนกพิษมึนงง: ตาบอด 2 เทิร์น, สโลว์ & ติดพิษ`);
        }
        if (actionType === 'signature' && att.id === 'stonefish') {
          applyEffectToTarget(att, { type: 'shield', value: 0.18, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ปราการหินทมิฬขย้ำวิญญาณ: สตัน 1 เทิร์น & เกราะ 18% Max HP`);
        }
        if (actionType === 'signature' && att.id === 'deathstalker') {
          applyEffectToTarget(def, { type: 'blind', duration: 1 }, this.options.enableAbilities);
          appliedEffects.push(`หางมัจจุราชแทงวิญญาณ: ติดพิษ 2 ชั้น & ตาบอด 1 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'cone_snail') {
          applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities);
          const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_flee', 'buff_hit', 'buff_ab', 'buff_block', 'shield'];
          def.effects = def.effects.filter(e => !buffTypes.includes(e.type));
          def.shield = 0;
          appliedEffects.push(`มหาฉมวกมรณะดับประสาท: ตรึงร่าง, สตัน & สลายบัฟทั้งหมด`);
        }
        if (actionType === 'signature' && att.id === 'walrus') {
          applyEffectToTarget(def, { type: 'freeze', duration: 1 }, this.options.enableAbilities);
          appliedEffects.push(`งาเหมันต์ทลายธารน้ำแข็ง: สตัน 1 เทิร์น & แช่แข็ง 1 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'leopard_seal') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ขากรรไกรเหมันต์กระชากร่าง: เลือดไหล & สโลว์ 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'wolverine') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`กรงเล็บคลั่งทลายหิมะ: สตัน 1 เทิร์น & ลด DEF 20%`);
        }
        if (actionType === 'signature' && att.id === 'polar_bear') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`มหาอุ้งตีนถล่มขั้วโลก: สตัน 1 เทิร์น & ลด DEF 30%`);
        }
        if (actionType === 'signature' && att.id === 'ermine') {
          appliedEffects.push(`เขี้ยวขาวพริบตาปลิดชีพ: บัฟ CRI+20% (2 เทิร์น)`);
        }
        if (actionType === 'signature' && att.id === 'lynx') {
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push(`กรงเล็บเงาหิมะทะลวงจุดตาย: สโลว์ & เร่งเกจตนเอง +15`);
        }
        if (actionType === 'signature' && att.id === 'snow_leopard') {
          applyEffectToTarget(def, { type: 'freeze', duration: 1 }, this.options.enableAbilities);
          appliedEffects.push(`โผนขย้ำจากยอดผาเยือกแข็ง: ลด DEF 30% & แช่แข็ง 1 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'puffin') {
          def.sp = Math.max(0, def.sp - 20);
          appliedEffects.push(`พายุจะงอยเหมันต์ปั่นป่วน: ตาบอด 2 เทิร์น & ตัด SP -20`);
        }
        if (actionType === 'signature' && att.id === 'narwhal') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`หอกเกลียวน้ำแข็งเสียบสกัดจุด: แช่แข็ง 1 เทิร์น & สโลว์ 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'seagull') {
          appliedEffects.push(`เสียงโวยวายปีกวายุสับสน: ตาบอด 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'armadillo') {
          applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ก้อนเหล็กทมิฬกลิ้งกระแทก: สตัน 1 เทิร์น & เกราะ 12% Max HP`);
        }
        if (actionType === 'signature' && att.id === 'hyena') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`กรามเหล็กขย้ำกระดูกทลายทัพ: สตัน 1 เทิร์น & ลด ATK 20%`);
        }
        if (actionType === 'signature' && att.id === 'sperm_whale') {
          applyEffectToTarget(att, { type: 'shield', value: 0.15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`มหาคลื่นกระแทกอเวจีใต้สมุทร: สตัน 1 เทิร์น & เกราะ 15% Max HP`);
        }
        if (actionType === 'signature' && att.id === 'tasmanian_devil') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`เขี้ยวปีศาจขย้ำแหลก: ลด DEF 20%`);
        }
        if (actionType === 'signature' && att.id === 'black_vulture') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'bleed', duration: 3 }, this.options.enableAbilities);
          appliedEffects.push(`จะงอยทมิฬฉีกกระชากวิญญาณ: เลือดไหล 3 เทิร์น & ลด DEF 20%`);
        }
        if (actionType === 'signature' && att.id === 'jaguar') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`เงาพยัคฆ์ขย้ำกะโหลกปลิดชีพ: ตาบอด 2 เทิร์น & ลด DEF 30%`);
        }
        if (actionType === 'signature' && att.id === 'aye_aye') {
          def.sp = Math.max(0, def.sp - 20);
          appliedEffects.push(`เนตรปีศาจสะกดวิญญาณ: ตาบอด 2 เทิร์น & ตัด SP -20`);
        }
        if (actionType === 'signature' && att.id === 'crow') {
          def.gauge = Math.max(0, def.gauge - 10);
          appliedEffects.push(`พายุขนนกทมิฬกลืนตะวัน: ตาบอด 2 เทิร์น & ตัดเกจ -10`);
        }
        if (actionType === 'signature' && att.id === 'vampire_squid') {
          applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'blind', duration: 2 }, this.options.enableAbilities);
          const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_flee', 'buff_hit', 'buff_ab', 'buff_block', 'shield'];
          def.effects = def.effects.filter(e => !buffTypes.includes(e.type));
          def.shield = 0;
          appliedEffects.push(`มหาพายุหมึกรัตติกาลล้างบัฟ: สตัน, ตาบอด 2 เทิร์น & สลายบัฟทั้งหมด`);
        }
        if (actionType === 'signature' && att.id === 'sand_frog') {
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
          const h = att.baseStats.maxHp * 0.08;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
          healed += h;
          appliedEffects.push(`กายาทรายพองลมสะท้อนสุริยัน: เกราะ 20% & ฟื้น +${Math.round(h)} HP`);
          if (shRes) shieldGained += att.shield;
        }
        if (actionType === 'signature' && att.id === 'camel') {
          applyEffectToTarget(att, { type: 'buff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'regen', value: 0.06, duration: 2 }, this.options.enableAbilities);
          const h = att.baseStats.maxHp * 0.10;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
          healed += h;
          appliedEffects.push(`ปราการโหนกสุริยะ: บัฟ DEF +25%, รีเจน & ฟื้น +${Math.round(h)} HP`);
        }
        if (actionType === 'signature' && att.id === 'white_bison') {
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.22, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'cleanse', count: 1 }, this.options.enableAbilities);
          appliedEffects.push(`เกราะแสงศักดิ์สิทธิ์ไบซันเทวะ: เกราะ 22% Max HP & ล้าง 1 ดีบัฟ`);
          if (shRes) shieldGained += att.shield;
        }
        if (actionType === 'signature' && att.id === 'sand_cat') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`กรงเล็บสุริยันฉีกผืนทราย: เลือดไหล 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'sidewinder') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`อสรพิษไซด์ไวนเดอร์ฉกแสงสุริยัน: ลด DEF 25%`);
        }
        if (actionType === 'signature' && att.id === 'akhal_teke') {
          def.gauge = Math.max(0, def.gauge - 20);
          appliedEffects.push(`บาทาสวรรค์สะท้านสุริยะทองคำ: ตัดเกจไม้ตาย -20 แต้ม`);
        }
        if (actionType === 'signature' && att.id === 'caracal') {
          applyEffectToTarget(att, { type: 'buff_cri', value: 30, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ทะยานตะปบแสงสุริยะสังหาร: บัฟ CRI +30%`);
        }
        if (actionType === 'signature' && att.id === 'gyrfalcon') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.35, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ศรสุริยันดิ่งพิฆาตไจร์ฟอลคอน: เจาะเกราะ ลด DEF 35%`);
        }
        if (actionType === 'signature' && att.id === 'frilled_lizard') {
          applyEffectToTarget(def, { type: 'blind', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`แผ่แผงคอสุริยันสะกดขวัญ: ตาบอด 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'electric_ray') {
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`เกราะสนามไฟฟ้ากระตุกมรณะ: เกราะ 20% & สโลว์ 2 เทิร์น`);
          if (shRes) shieldGained += att.shield;
        }
        if (actionType === 'signature' && att.id === 'african_buffalo') {
          const shRes = applyEffectToTarget(att, { type: 'shield', value: 0.22, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities);
          appliedEffects.push(`มหาเกราะกระดูกเขาอัสนีบาต: สตัน 1 เทิร์น & เกราะ 22% Max HP`);
          if (shRes) shieldGained += att.shield;
        }
        if (actionType === 'signature' && att.id === 'pistol_shrimp') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
          def.sp = Math.max(0, def.sp - 15);
          appliedEffects.push(`ก้ามพลาสม่าคลื่นกระแทก: ลด DEF 20% & ตัด SP -15`);
        }
        if (actionType === 'signature' && att.id === 'tiger_beetle') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 }, this.options.enableAbilities);
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push(`กรามสายฟ้าสับพริบตา: เลือดไหล 2 เทิร์น & เร่งเกจ +15`);
        }
        if (actionType === 'signature' && att.id === 'black_mamba') {
          applyEffectToTarget(def, { type: 'bleed', duration: 3 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_spd', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`อสรพิษดำฉกเขี้ยวอัสนี: เลือดไหล 3 เทิร์น & สโลว์ 20%`);
        }
        if (actionType === 'signature' && att.id === 'electric_catfish') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          def.gauge = Math.max(0, def.gauge - 10);
          appliedEffects.push(`ประจุอัมพาต 350 โวลต์: สโลว์ 2 เทิร์น & ตัดเกจ -10`);
        }
        if (actionType === 'signature' && att.id === 'zebra') {
          applyEffectToTarget(def, { type: 'blind', duration: 2 }, this.options.enableAbilities);
          def.gauge = Math.max(0, def.gauge - 12);
          appliedEffects.push(`แถบสายฟ้าลวงตา: ตาบอด 2 เทิร์น & ตัดเกจ -12`);
        }
        if (actionType === 'signature' && att.id === 'electric_eel') {
          applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities);
          def.gauge = Math.max(0, def.gauge - 20);
          const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_flee', 'buff_hit', 'buff_ab', 'buff_block', 'shield'];
          def.effects = def.effects.filter(e => !buffTypes.includes(e.type));
          def.shield = 0;
          appliedEffects.push(`มหาทัณฑ์อัสนี 860 โวลต์: สตัน 1 เทิร์น, ตัดเกจ -20 & สลายบัฟทั้งหมด`);
        }
        if (actionType === 'signature' && att.id === 'xuanwu') {
          applyEffectToTarget(att, { type: 'shield', value: 0.25, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_cri', value: 20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`กำแพงปฐพีดึกดำบรรพ์: เกราะปฐพี 25% Max HP & ลด CRI ${def.name} 20% (2 เทิร์น)`);
        }
        if (actionType === 'signature' && att.id === 'ziz') {
          applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`กางปีกสกัดมหาวายุ: ม่านวายุคุ้มกาย เกราะ 20% Max HP (2 เทิร์น)`);
        }
        if (actionType === 'signature' && att.id === 'khalkotauroi') {
          applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'burn', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`เพลิงอสูรโลหะหลอมเหลว: เกราะหลอมเหลว 20% Max HP & เผาไหม้ ${def.name} 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'erawan') {
          applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
          if (Math.random() < 0.60) {
            applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities);
            appliedEffects.push(`อัสนีบาตคชสารสะท้านปฐพี: เกราะอัสนี 20% Max HP & สตัน ${def.name} 1 เทิร์น!`);
          } else {
            appliedEffects.push(`อัสนีบาตคชสารสะท้านปฐพี: เกราะอัสนี 20% Max HP`);
          }
        }
        if (actionType === 'signature' && att.id === 'yeti') {
          applyEffectToTarget(att, { type: 'shield', value: 0.25, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.15, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`กำแพงธารน้ำแข็งเยติพิทักษ์: เกราะธารน้ำแข็ง 25% Max HP & ลด ATK ${def.name} 15% (2 เทิร์น)`);
        }
        if (actionType === 'signature' && att.id === 'tarasque') {
          const h = att.baseStats.maxHp * 0.15;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
          applyEffectToTarget(att, { type: 'counter_stance', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`พฤกษากระดองหนามสยบปฐพี: ฟื้น +${Math.round(h)} HP & สะท้อนหนามพฤกษา 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'karkinos') {
          applyEffectToTarget(att, { type: 'shield', value: 0.22, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'poison', stacks: 2, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ก้ามยักษ์ตัดพิภพปล่อยไอพิษ: กระดองไคติน 22% Max HP & พ่นไอพิษ 2 ชั้นใส่ ${def.name}`);
        }
        if (actionType === 'signature' && att.id === 'ammut') {
          const lifesteal = dmg * 0.35;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + lifesteal);
          applyEffectToTarget(def, { type: 'dispel', count: 1 }, this.options.enableAbilities);
          def.gauge = Math.max(0, def.gauge - 15);
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push(`พิพากษากลืนวิญญาณใต้พิภพ: สูบเลือด +${Math.round(lifesteal)} HP, สลาย 1 บัฟ & ขโมยเกจ 15 แต้ม`);
        }
        if (actionType === 'signature' && att.id === 'nemean_lion') {
          applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'buff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`คำรามก้องแสงสุริยะศักดิ์สิทธิ์: ล้างดีบัฟทั้งหมด & บัฟ DEF +25% (2 เทิร์น)`);
        }
        if (actionType === 'signature' && att.id === 'baku') {
          applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 }, this.options.enableAbilities);
          att.sp = Math.min(att.baseStats.maxSp, att.sp + 20);
          if (def.hp > 0) {
            def.atb = Math.max(0, (def.atb ?? 0) - Math.round(ATB_MAX * 0.10));
          }
          appliedEffects.push(`มิติมายากลืนฝันร้ายคืนชีพ: บาเรียพลังจิต 20% Max HP, ฟื้น +20 SP & ตัดเกจ ATB ศัตรู -10%`);
        }
        // SS Assassins Signatures (1v1)
        if (actionType === 'signature' && att.id === 'tsuchigumo') {
          applyEffectToTarget(def, { type: 'root', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 }, this.options.enableAbilities);
          const ls = dmg * 0.20;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          healed += ls;
          appliedEffects.push(`ค่ายกลใยศิลาเขี้ยวอสูรสูบธรณี: ตรึงร่าง (Root 2 เทิร์น), ลด DEF 30% & สูบเลือด +${Math.round(ls)} HP`);
        }
        if (actionType === 'signature' && att.id === 'kraken') {
          applyEffectToTarget(def, { type: 'blind', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'root', duration: 2 }, this.options.enableAbilities);
          def.sp = Math.max(0, def.sp - 20);
          appliedEffects.push(`หมึกทมิฬหนวดอสูรฉุดลงเหวลึก: ตาบอด & ตรึงร่าง 2 เทิร์น พร้อมดูด SP -20`);
        }
        if (actionType === 'signature' && att.id === 'kamaitachi') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'buff_spd', value: 0.25, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`สามคมเคียววายุสะบั้นวิญญาณ: ฟัน 3 จังหวะเลือดไหล 2 เทิร์น & บัฟ SPD +25%`);
        }
        if (actionType === 'signature' && att.id === 'skoll') {
          def.shield = 0;
          applyEffectToTarget(def, { type: 'burn', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`เขี้ยวอุกกาบาตกลืนสุริยัน: ทำลายเกราะ Shield ทันที, เผาไหม้ 2 เทิร์น & ลด ATK/DEF 20%`);
        }
        if (actionType === 'signature' && att.id === 'raiju') {
          applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities);
          def.gauge = Math.max(0, def.gauge - 25);
          appliedEffects.push(`อสุนีบาตเขี้ยวแสงผ่าจุดตาย: ช็อตสตัน 1 เทิร์น & ตัดเกจไม้ตาย -25`);
        }
        if (actionType === 'signature' && att.id === 'wendigo') {
          applyEffectToTarget(def, { type: 'freeze', duration: 1 }, this.options.enableAbilities);
          const ls = dmg * 0.25;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          healed += ls;
          appliedEffects.push(`กรงเล็บเหมันต์ปลิดวิญญาณ: แช่แข็ง 1 เทิร์น & สูบเลือดเหมันต์ +${Math.round(ls)} HP`);
        }
        if (actionType === 'signature' && att.id === 'weretiger_saming') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'confusion', duration: 2 }, this.options.enableAbilities);
          const ls = dmg * 0.20;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          healed += ls;
          appliedEffects.push(`อาคมสมิงพรางดงกระโจนขย้ำคอ: เลือดไหล & สับสน 2 เทิร์น พร้อมฟื้นฟู +${Math.round(ls)} HP`);
        }
        if (actionType === 'signature' && att.id === 'manticore') {
          applyEffectToTarget(def, { type: 'poison', stacks: 2, duration: 3 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ห่าเข็มพิษหางแมงป่องสังหาร: ฝังพิษ 2 ชั้น (3 เทิร์น) & ลด DEF 30%`);
        }
        if (actionType === 'signature' && att.id === 'camazotz') {
          applyEffectToTarget(def, { type: 'silence', duration: 2 }, this.options.enableAbilities);
          def.gauge = Math.max(0, def.gauge - 20);
          att.gauge = Math.min(100, att.gauge + 20);
          const ls = dmg * 0.30;
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          healed += ls;
          appliedEffects.push(`ปีกรัตติกาลบั่นเศียรสูบวิญญาณ: ใบ้สกิล 2 เทิร์น, ขโมยเกจ 20 แต้ม & สูบเลือด +${Math.round(ls)} HP`);
        }
        if (actionType === 'signature' && att.id === 'nue') {
          def.sp = Math.max(0, def.sp - 25);
          applyEffectToTarget(def, { type: 'silence', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'confusion', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`คลื่นจิตอสูรเมฆาทมิฬสะกดชีพ: เผา SP -25, ติดใบ้สกิล & สับสน 2 เทิร์น`);
        }
        // SS Controllers Signatures (1v1)
        if (actionType === 'signature' && att.id === 'catoblepas') {
          applyEffectToTarget(def, { type: 'stone_curse', duration: 1 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.25, duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`มหาเนตรศิลาสาปนิรันดร์: สาปกลายเป็นหิน 1 เทิร์น, ลด DEF 25% & สโลว์ 2 เทิร์น`);
        }
        if (actionType === 'signature' && att.id === 'charybdis') {
          applyEffectToTarget(def, { type: 'root', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'dispel', count: 1 }, this.options.enableAbilities);
          def.sp = Math.max(0, def.sp - 15);
          appliedEffects.push(`วังวนคาริบดิสกลืนห้วงสมุทร: ตรึงร่าง & สโลว์ 2 เทิร์น, สลาย 1 บัฟ & ดูด SP -15`);
        }
        if (actionType === 'signature' && att.id === 'pegasus') {
          applyEffectToTarget(def, { type: 'confusion', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_spd', value: 0.20, duration: 2 }, this.options.enableAbilities);
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push(`พายุสวรรค์ปีกเพกาซัสสลายค่ายกล: สับสน 2 เทิร์น, ลด SPD 20% & เร่งเกจตนเอง +15`);
        }
        if (actionType === 'signature' && att.id === 'chimera') {
          applyEffectToTarget(def, { type: 'burn', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'confusion', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'silence', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`เพลิงกัลป์สามเศียรสะกดสมรภูมิ: เผาไหม้, สับสน, ใบ้สกิล & ลด ATK 20% (2 เทิร์น)`);
        }
        if (actionType === 'signature' && att.id === 'kui') {
          applyEffectToTarget(def, { type: 'paralysis', duration: 2 }, this.options.enableAbilities);
          if (Math.random() < 0.55) {
            applyEffectToTarget(def, { type: 'stun', duration: 1 }, this.options.enableAbilities);
          }
          def.gauge = Math.max(0, def.gauge - 20);
          appliedEffects.push(`มหาเสียงกลองอสูรอัสนีบาตสะกดทัพ: อัมพาต 2 เทิร์น, ช็อตสตัน & ตัดเกจ -20`);
        }
        if (actionType === 'signature' && att.id === 'hraesvelgr') {
          if (Math.random() < 0.65) {
            applyEffectToTarget(def, { type: 'freeze', duration: 1 }, this.options.enableAbilities);
          }
          applyEffectToTarget(def, { type: 'slow', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_spd', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`พญาปีกนิรันดร์กาลเหมันต์สะกดชีพ: แช่แข็ง 1 เทิร์น, สโลว์ & ลด SPD 20% (2 เทิร์น)`);
        }
        if (actionType === 'signature' && att.id === 'bakedanuki') {
          applyEffectToTarget(def, { type: 'root', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'sleep', duration: 1 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 }, this.options.enableAbilities);
          appliedEffects.push(`ค่ายกลไพรสณฑ์ใบไม้สะกดนิทรา: ตรึงร่าง 2 เทิร์น, หลับ 1 เทิร์น & ลด ATK 20%`);
        }
        if (actionType === 'signature' && att.id === 'apophis') {
          applyEffectToTarget(def, { type: 'curse', duration: 999 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'silence', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'blind', duration: 2 }, this.options.enableAbilities);
          def.sp = Math.max(0, def.sp - 20);
          def.gauge = Math.max(0, def.gauge - 20);
          appliedEffects.push(`อเวจีคราสพญางูสาปนิรันดร์: คำสาปถาวร, ใบ้, ตาบอด 2 เทิร์น, เผา SP -20 & ตัดเกจ -20`);
        }
        if (actionType === 'signature' && att.id === 'bai_ze') {
          applyEffectToTarget(def, { type: 'silence', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'blind', duration: 2 }, this.options.enableAbilities);
          applyEffectToTarget(def, { type: 'dispel', count: 2 }, this.options.enableAbilities);
          applyEffectToTarget(att, { type: 'cleanse', count: 99 }, this.options.enableAbilities);
          appliedEffects.push(`มหาผนึกเก้าเนตรสะกดหมื่นอสูร: ใบ้ & ตาบอด 2 เทิร์น, สลายบัฟ 2 อย่าง & ล้างดีบัฟตนเอง`);
        }
        if (
          actionType === 'signature' &&
          !ATOMIC_SIGNATURE_EFFECT_TYPES.has(meta.sigEffect.type) &&
          appliedEffects.length === appliedBeforeSig
        ) {
          const fbRes = applyCompositeSignatureEffectFallback({
            att,
            allies: [att],
            enemies: [def],
            sigEffect: meta.sigEffect as Record<string, unknown>,
            sigName: actionName,
            damageDealt: remainingDmg,
            enableAbilities: this.options.enableAbilities,
            applyEffect: applyEffectToTarget,
            appliedEffects,
          });
          healed += fbRes.healed;
          shieldGained += fbRes.shieldGained;
          spChanged += fbRes.spChanged;
        }
      }
    }

    // วิชาลับ: กระจกยาตะ, กระบวนท่าสวนกลับ, เงามายา
    if (this.options.enableSkillEffects) {
      applyPostHitStatusReactions(att, def, attStats, defStats, appliedEffects, {
        enableAbilities: this.options.enableAbilities,
        applyEffect: (target, ef, en) => applyEffectToTarget(target, ef, en),
        applyDamage: (target, rawDmg) => {
          let rem = rawDmg;
          if (target.shield > 0) {
            const abs = Math.min(target.shield, rem);
            target.shield -= abs;
            rem -= abs;
          }
          target.hp -= rem;
        },
        includeSkinThorns: false,
      });
    }

    // พญาราชินีมด Ability: สละมดทหาร 1 ตัวพุ่งช่วยโจมตีพลังจิต (38% ATK) แล้วมดตัวนั้นหายไปทันที
    if (this.options.enableAbilities && att.abilityId === 'psychic_ant_colony' && def.hp > 0 && getAntSwarmCount(att) >= 1) {
      consumeAntSwarmStacks(att, 1);
      const antDmg = computeAntSwarmDamage(attStats.atk, defStats.def, 0.38);
      applyShieldedDirectDamage(def, antDmg);
      let drainTag = '';
      if (def.hp > 0 && Math.random() < 0.35) {
        def.gauge = Math.max(0, def.gauge - 8);
        drainTag = ' & ตัดเกจ -8';
      }
      appliedEffects.push(`🐜 มดทหารช่วยโจมตี -${antDmg} ดาเมจ${drainTag} (มดหายไป 1 ตัว, เหลือ ${getAntSwarmCount(att)}/3)`);
    }

    // พญาราชินีผึ้ง Ability: ผึ้งทั้งหมดบินรุมต่อยอัดพิษต่อเนื่อง (ไม่ทำดาเมจตรง) แล้วผึ้งที่ต่อยหายไปทันที
    if (this.options.enableAbilities && att.abilityId === 'venomous_bee_hive' && def.hp > 0 && getBeeSwarmCount(att) >= 1) {
      executeBeeSwarmStings(att, [def], {
        enableAbilities: true,
        burstPct: 0.04,
        appliedEffects,
      });
    }

    // เซอร์เบอรัส Ability: สามเศียรฉีกกระชากบัฟ (tartarus_three_fangs)
    if (this.options.enableAbilities && att.abilityId === 'tartarus_three_fangs' && def.hp > 0) {
      if (Math.random() < 0.35) {
        const biteDmg = Math.max(1, Math.round(attStats.atk * 0.35 * (K / (K + defStats.def)) * (0.95 + Math.random() * 0.1)));
        let remBite = biteDmg;
        if (def.shield > 0) {
          const abs = Math.min(def.shield, remBite);
          def.shield -= abs;
          remBite -= abs;
        }
        def.hp = Math.max(0, def.hp - remBite);
        appliedEffects.push(`Ability [${att.abilityName}] (35%) เศียรที่สองฉลามกัดซ้ำ 💥 -${biteDmg} HP`);
      }
      if (Math.random() < 0.30 && def.hp > 0) {
        const dispRes = applyEffectToTarget(def, { type: 'dispel', count: 1 }, true);
        if (dispRes) {
          appliedEffects.push(`Ability [${att.abilityName}] (30%) ${dispRes}`);
        }
      }
    }

    const isArmorBreak = !isBlocked && pierce >= 0.08;
    if (this.options.enableAbilities && isBlocked) {
      applyOnBlockAbilities(att, def, attStats, defStats, appliedEffects, {
        applyEffect: (target, ef, en) => applyEffectToTarget(target, ef, en),
        applyCounterDamage: (target, rawDamage) => {
          let remC = rawDamage;
          if (target.shield > 0) {
            const abs = Math.min(target.shield, remC);
            target.shield -= abs;
            remC -= abs;
          }
          target.hp -= remC;
        },
      });
    }

    if (this.options.enableSkillEffects && hasStatus(def, 'fire_skin') && Math.random() < 0.40) {
      const bRes = applyEffectToTarget(att, { type: 'burn', duration: 2 }, true);
      if (bRes) appliedEffects.push(`${def.name} ผิวกายเพลิง 🔥 (40%) สะท้อนเผาไหม้ใส่ ${att.name}${bRes.includes('Ignite Burst') ? ` [${bRes}]` : ''}`);
    }
    if (this.options.enableSkillEffects && hasStatus(def, 'ice_skin') && Math.random() < 0.40) {
      if (!hasStatus(att, 'freeze')) {
        const fRes = applyEffectToTarget(att, { type: 'freeze', duration: 1 }, true);
        if (fRes) {
          const resisted = fRes.includes('ต้านทาน') || fRes.includes('ภูมิคุ้มกัน') || fRes.includes('ป้องกัน');
          appliedEffects.push(
            resisted
              ? `${def.name} ผิวกายเหมันต์ 🧊 → ${att.name} ${fRes}`
              : `${def.name} ผิวกายเหมันต์ 🧊 (40%) สะท้อนแช่แข็งใส่ ${att.name}`
          );
        }
      }
    }
    if (this.options.enableAbilities && def.abilityId === 'grizzly_berserk' && def.hp > 0 && def.hp < def.baseStats.maxHp * 0.65 && !hasStatus(def, 'berserk') && Math.random() < 0.65) {
      applyEffectToTarget(def, { type: 'berserk', duration: 2 }, true);
      const h = def.baseStats.maxHp * 0.05;
      def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
      appliedEffects.push(`Ability [${def.abilityName}] ทำงาน (65%) เข้าสู่สภาวะคลั่งศึก Berserk 💢 & ฟื้น +${Math.round(h)} HP!`);
    }
    if (this.options.enableAbilities && def.abilityId === 'blubber_ice_fortress' && def.hp > 0 && def.hp < def.baseStats.maxHp * 0.60 && !hasStatus(def, 'ice_skin') && Math.random() < 0.65) {
      applyEffectToTarget(def, { type: 'ice_skin', duration: 2 }, true);
      const h = def.baseStats.maxHp * 0.05;
      def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
      appliedEffects.push(`Ability [${def.abilityName}] ทำงาน (65%) เสริมเกราะผิวกายเหมันต์ Ice Skin 🧊 & ฟื้น +${Math.round(h)} HP!`);
    }

    const spTag = spCost > 0 ? ` (-${spCost} SP)` : '';
    const smartTag = meta.smartReasonTag ? ` ${meta.smartReasonTag}` : '';
    const critTag = isCrit ? ' [CRIT!]' : '';
    const elemTag = elemMult > 1 ? ' (ชนะธาตุ ×1.3)' : elemMult < 1 ? ' (แพ้ธาตุ ×0.85)' : '';
    const effTag = appliedEffects.length ? ` | เอฟเฟกต์: ${appliedEffects.join(', ')}` : '';
    const ev: TurnEvent = {
      turn: this.turn,
      actorSide: attTeam.side,
      actorName: att.name,
      targetName: def.name,
      actionType,
      actionName,
      skillId: sk?.id,
      skillElement,
      skillTier: sk?.tier,
      damage: Math.round(dmg),
      healed: Math.round(healed),
      shieldGained: Math.round(shieldGained),
      spCost,
      spChanged: Math.round(spChanged),
      isCrit,
      isMiss: false,
      isBlocked,
      isArmorBreak,
      elementMult: elemMult,
      appliedEffects,
      message: `[เทิร์น ${this.turn}] ${att.name} ใช้ [${actionName}]${spTag}${smartTag} โจมตี ${def.name} ทำดาเมจ ${Math.round(dmg)}${critTag}${elemTag}${effTag} (HP ${def.name}: ${Math.max(0, Math.round(def.hp))}/${Math.round(def.baseStats.maxHp)}, SP ${att.name}: ${Math.round(att.sp)}/${att.baseStats.maxSp})`,
    };
    this.recordEvent(events, ev);
  }

  private checkKoAndBackup(team: TeamState, events: TurnEvent[]) {
    const active = this.getActive(team);
    if (active.hp > 0) {
      if (team.side === 'A') {
        this.emitHeldItemTrigger('A', active, 'hp_check', events);
        this.emitHeldItemTrigger('A', active, 'status_check', events);
      }
      return;
    }

    // ตรวจสอบเมล็ดพันธุ์คืนชีพ (Vitality Seed — ฝืนรอดตาย 15% Max HP 1 ครั้ง/ไฟต์)
    if (team.side === 'A' && this.emitHeldItemTrigger('A', active, 'lethal_save', events)) {
      return;
    }

    // Phoenix ability: เมื่อได้รับดาเมจถึงตายครั้งแรกในไฟต์ จะฟื้นคืนชีพ 100% (มีโอกาส 80% ฟื้นคืนชีพด้วย HP เต็มหลอด, หากไม่สำเร็จฟื้น 60% HP)
    if (this.options.enableAbilities && active.abilityId === 'rebirth_ashes' && !active.reviveUsed) {
      active.reviveUsed = true;
      const isFullHp = Math.random() < 0.80;
      const hpPct = isFullHp ? 1.0 : 0.60;
      active.hp = Math.round(active.baseStats.maxHp * hpPct);
      active.sp = Math.max(active.sp, Math.round(active.baseStats.maxSp * 0.50));
      active.effects = active.effects.filter(e => e.type.startsWith('buff_') || e.type === 'shield' || e.type === 'fire_skin');
      if (!active.effects.some(e => e.type === 'fire_skin')) active.effects.push({ type: 'fire_skin', duration: 9999 });
      const hpDesc = isFullHp ? 'เต็มหลอด (100%)' : '60%';
      const ev: TurnEvent = {
        turn: this.turn,
        actorSide: team.side,
        actorName: active.name,
        targetName: active.name,
        actionType: 'ability',
        actionName: active.abilityName,
        damage: 0,
        healed: Math.round(active.hp),
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: [`คืนชีพ HP ${hpDesc}`],
        message: `[เทิร์น ${this.turn}] 🔥 ${active.name} แสดงผล Ability [${active.abilityName}] ฟื้นคืนชีพจากกองเถ้าถ่าน 100% พร้อม HP ${Math.round(active.hp)} (${hpDesc})!`,
      };
      this.recordEvent(events, ev);
      return;
    }

    // 4-piece Set Bonus: Immortal Phoenix (ฟื้นคืนชีพ 1 ครั้งต่อศึกด้วย HP 35% + ล้างดีบัฟ!)
    if (active.accessoryStats?.activeSet4pc?.includes('immortal_phoenix') && !active.phoenixSetReviveUsed) {
      active.phoenixSetReviveUsed = true;
      active.hp = Math.max(1, Math.round(active.baseStats.maxHp * 0.35));
      active.effects = active.effects.filter(e => e.type.startsWith('buff_') || e.type === 'shield' || e.type === 'fire_skin');
      const ev: TurnEvent = {
        turn: this.turn,
        actorSide: team.side,
        actorName: active.name,
        targetName: active.name,
        actionType: 'ability',
        actionName: 'เซ็ตฟีนิกซ์สุริยันอมตะ',
        damage: 0,
        healed: Math.round(active.hp),
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: ['คืนชีพ HP 35% & ล้างดีบัฟ'],
        message: `[เทิร์น ${this.turn}] 🔥 ${active.name} แสดงผล [เซ็ตฟีนิกซ์สุริยันอมตะ 4 ชิ้น] ฟื้นคืนชีพพร้อม HP ${Math.round(active.hp)} (35%) และล้างดีบัฟทั้งหมด!`,
      };
      this.recordEvent(events, ev);
      return;
    }

    active.hp = 0;

    if (team.fighters.length > 1) {
      const backupIdx = 1 - team.activeIndex;
      const backup = team.fighters[backupIdx];
      if (backup.hp > 0) {
        team.activeIndex = backupIdx;
        const healAmt = backup.baseStats.maxHp * 0.05;
        backup.hp = Math.min(backup.baseStats.maxHp, backup.hp + healAmt);
        const ev: TurnEvent = {
          turn: this.turn,
          actorSide: team.side,
          actorName: active.name,
          targetName: backup.name,
          actionType: 'ko_swap',
          actionName: 'ตัวสำรองเข้าสนาม',
          damage: 0,
          healed: Math.round(healAmt),
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: ['ฟื้น HP +5%'],
          message: `[เทิร์น ${this.turn}] ${active.name} ล้มลง! ตัวสำรอง ${backup.name} เข้าสนามพร้อมฟื้นฟู +${Math.round(healAmt)} HP (5%)`,
        };
        this.recordEvent(events, ev);
        return;
      }
    }

    this.winner = team.side === 'A' ? 'B' : 'A';
  }

  public runToEnd(): 'A' | 'B' | 'draw' {
    while (!this.winner) {
      this.stepTurn();
    }
    return this.winner;
  }
}
