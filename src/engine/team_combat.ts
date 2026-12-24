import heroesData from '../data/heroes.json' with { type: 'json' };
import skillsData from '../data/skills.json' with { type: 'json' };
import elementsData from '../data/elements.json' with { type: 'json' };
import enemiesData from '../data/enemies.json' with { type: 'json' };
import type { BattleItemId } from './battle_items';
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
import {
  type ElementId,
  type Rarity,
  type DerivedStats,
  type ActiveEffect,
  type FighterState,
  type TeamSnapshot,
  type TurnEvent,
  type CombatOptions,
  createFighter,
  applyPlayerProfileCombatBonusesToFighter,
  getElementMultiplier,
  getEffectiveElement,
  getEffectiveStats,
  getSkillSpCost,
  getSignatureConfig,
  getCleanseSmartProcBonus,
  getDefenseLowHpProcBonus,
  getHealSmartProcBonus,
  computeAntiWasteContextMultiplier,
  computeTacticalReadMultiplier,
  applySmartSkillProbCaps,
  computeBattleStanceMultiplier,
  computeNatureSkillAiMultiplier,
  shouldHoldSupportSignature,
  BATTLE_STANCE_CONFIG,
  buildSmartSkillReasonTag,
  rollWeightedSkillSlot,
  pickForcedWeightedSkillSlot,
  getPetNatureDef,
  tryTriggerBattleHeldItem,
  applyShieldedDirectDamage,
  grantWandTempShield,
  tickWandTempShield,
  type AiIqTier,
  type BattleStance,
  type PetNatureId,
  type WeightedSkillCandidate,
  hasActiveExclusiveShield,
  getAntSwarmCount,
  addAntSwarmStacks,
  consumeAntSwarmStacks,
  computeAntSwarmDamage,
  getBeeSwarmCount,
  addBeeSwarmStacks,
  consumeBeeSwarmStacks,
  executeBeeSwarmStings,
  executeQueenBeeSignature,
  replenishBeeSwarmAtTurnStart,
  cloneCleanEffects,
  runWithSelfBuffProtection,
  applyEffectWithSelfBuffTracking,
  tickFighterEndOfTurnEffects,
  BLOCK_DAMAGE_REDUCTION_PCT,
  CAMPAIGN_ENRAGE_WARN_TURN,
  CAMPAIGN_ENRAGE_TURN,
  ATB_MAX,
  ATB_PUSHBACK_SEMI_CC_PCT,
  VIRTUAL_ROUND_SEC,
  computeAtbRate,
  applyStatusAtbPushback,
  getStatusAtbPushbackPct,
  estimateActiveStartOfTurnDotPct,
  rollElementStatusResistance,
  applyElementalWardAilmentDmgReduction,
  type BlockResolutionResult,
  canDefenderBlock,
  resolveBlockAndPierce,
  applyOnBlockAbilities,
  checkMetalAbilityStatusImmunity,
  applyMetalOffensiveAbilities,
  applyMetalDefensiveAbilities,
  applyMetalStartOfTurnAbilities,
  isNegativeStatusType,
  ATOMIC_SIGNATURE_EFFECT_TYPES,
  isSelfTargetingAtomicEffectType,
  applyCompositeSignatureEffectFallback,
  getSkillLevelDamageMultiplier,
  getSkillLevelProcChanceBonus,
  applyPostHitStatusReactions,
} from './combat.ts';
import { computeEquipmentCombatModifiers, computeEquipmentSkillProcBonus, type AccessoryStats } from './equipment_manager';
import { computeTeamTribeResonance, type TribeResonanceBonus } from './pet_tribe';

export type GridRow = 'front' | 'mid' | 'back';

export interface GridCoord {
  row: GridRow;
  col: number; // 0, 1, 2
}

export interface TeamFighterState extends FighterState {
  side: 'A' | 'B';
  slotIndex: number;
  pos: GridCoord;
  roleAffinityActive: boolean;
  roleAffinityDesc: string;
  roleStatusChanceBonus?: number;
  roleHealShieldMult?: number;
  tribeStatusResistPct?: number;
  tribeStatusChanceBonus?: number;
  tribeSignatureDmgMult?: number;
  bossRushStatusImmune?: boolean;
}

export interface TeamSquadState {
  side: 'A' | 'B';
  fighters: TeamFighterState[];
  autoCastSignature: boolean;
  queuedSignature?: boolean;
  tribeResonance?: TribeResonanceBonus | null;
}

export interface TeamCombatOptions extends CombatOptions {
  teamAPositions?: GridCoord[];
  teamBPositions?: GridCoord[];
  enableTribeResonance?: boolean;
  bossRushMode?: boolean;
  bossRushMaxRounds?: number;
  bossRushBossHp?: number;
  /** ไม้กายสิทธิ์ของฝั่งคู่แข่ง PvP (แสดงแจ้งเตือนอย่างเดียว ไม่เปลี่ยนเพลง BGM) */
  teamBWandState?: ActiveWandBattleState | null;
  /** เปิดกฎ PvP Sudden Death (Fever Time ตั้งแต่รอบที่ 12 เป็นต้นไป) */
  enablePvpFever?: boolean;
  pvpFeverStartRound?: number;
  /** ธาตุที่ได้รับโบนัสพิเศษใน Weekly Theme Cup */
  pvpBonusElements?: string[];
  pvpBonusElementDamageMult?: number;
}

const HERO_MAP = new Map([...heroesData.heroes, ...enemiesData.enemies].map(h => [h.id, h]));
const SKILL_MAP = new Map(skillsData.skills.map(s => [s.id, s]));

export const ROW_PRIORITY: GridRow[] = ['front', 'mid', 'back'];
export const ENEMY_VITALS_LOW_HP_RATIO = 0.35;
export const ENEMY_VITALS_DEBUFF_THRESHOLD = 2;

/** ปรับค่า backlineChance ให้เป็นทศนิยม [0, 1] เสมอ (กันพลาดกรณีใส่เป็นเปอร์เซ็นต์) */
export function normalizeBacklineChance(raw?: number): number {
  if (!raw || raw <= 0 || Number.isNaN(raw)) return 0;
  if (raw > 1) return Math.min(1, raw / 100);
  return raw;
}

/** นับจำนวนชนิดดีบัฟลบที่ศัตรูกำลังติดอยู่ */
export function countEnemyNegativeDebuffs(f: FighterState): number {
  const types = new Set<string>();
  for (const eff of f.effects) {
    if (isNegativeStatusType(eff.type)) {
      types.add(eff.type);
    }
  }
  return types.size;
}

/** ระบบจับสัญญาณชีพศัตรู: ค้นหาเป้าหมายที่ใกล้ตาย (HP <= 35%) หรือติดดีบัฟเยอะ (>= 2 ชนิด) */
export function evaluateEnemyVitals(candidates: TeamFighterState[]): {
  lowHpTarget: TeamFighterState | null;
  heavyDebuffTarget: TeamFighterState | null;
  bothTarget: TeamFighterState | null;
} {
  if (!candidates.length) {
    return { lowHpTarget: null, heavyDebuffTarget: null, bothTarget: null };
  }
  const withMetrics = candidates.map((f) => ({
    fighter: f,
    hpRatio: f.hp / Math.max(1, f.baseStats.maxHp),
    debuffCount: countEnemyNegativeDebuffs(f),
  }));

  const lowHpList = withMetrics
    .filter((m) => m.hpRatio <= ENEMY_VITALS_LOW_HP_RATIO)
    .sort((a, b) => a.hpRatio - b.hpRatio);

  const debuffList = withMetrics
    .filter((m) => m.debuffCount >= ENEMY_VITALS_DEBUFF_THRESHOLD)
    .sort((a, b) => b.debuffCount - a.debuffCount || a.hpRatio - b.hpRatio);

  const bothList = withMetrics
    .filter(
      (m) =>
        m.hpRatio <= ENEMY_VITALS_LOW_HP_RATIO &&
        m.debuffCount >= ENEMY_VITALS_DEBUFF_THRESHOLD
    )
    .sort((a, b) => a.hpRatio - b.hpRatio || b.debuffCount - a.debuffCount);

  return {
    lowHpTarget: lowHpList[0]?.fighter ?? null,
    heavyDebuffTarget: debuffList[0]?.fighter ?? null,
    bothTarget: bothList[0]?.fighter ?? null,
  };
}

export const CONTROLLER_HIGH_HP_RATIO = 0.65;

/** นับจำนวนบัพที่ยังทำงานอยู่บนตัวละคร (ใช้เกณฑ์เดียวกับระบบ Dispel) */
export function countActiveBuffs(f: TeamFighterState): number {
  let count = 0;
  let hasShieldEffect = false;
  for (const e of f.effects) {
    const t = e.type;
    if (
      t.startsWith('buff_') ||
      t === 'shield' ||
      t === 'regen' ||
      t === 'regen_pct' ||
      t === 'fire_skin' ||
      t === 'ice_skin' ||
      t === 'berserk' ||
      t === 'counter_stance' ||
      t === 'yata_mirror' ||
      t === 'shadow_clone' ||
      t === 'energy_coat' ||
      t === 'golden_bell_shield' ||
      t === 'elemental_ward' ||
      t === 'iron_body' ||
      t === 'iron_fortress'
    ) {
      count++;
      if (t === 'shield' || t === 'golden_bell_shield') hasShieldEffect = true;
    }
  }
  if (!hasShieldEffect && f.shield > 0) count++;
  return count;
}

function hasHardCcStatus(f: TeamFighterState): boolean {
  return (
    hasStatus(f, 'stun') ||
    hasStatus(f, 'freeze') ||
    hasStatus(f, 'sleep') ||
    hasStatus(f, 'stone_curse')
  );
}

/** ระบบเลือกเป้าหมายสายป่วน (Controller Disruptor): ค้นหาศัตรูที่มีบัพและเลือดสูง */
export function evaluateControllerDisruptorTargets(candidates: TeamFighterState[]): {
  buffedHighHpTarget: TeamFighterState | null;
  mostBuffedTarget: TeamFighterState | null;
  highHpTarget: TeamFighterState | null;
} {
  if (!candidates.length) {
    return { buffedHighHpTarget: null, mostBuffedTarget: null, highHpTarget: null };
  }
  const metrics = candidates.map(f => ({
    fighter: f,
    hpRatio: f.hp / Math.max(1, f.baseStats.maxHp),
    buffCount: countActiveBuffs(f),
    isHardCc: hasHardCcStatus(f),
  }));

  const buffedHighHpList = metrics
    .filter(m => m.buffCount >= 1 && m.hpRatio >= CONTROLLER_HIGH_HP_RATIO)
    .sort(
      (a, b) =>
        Number(a.isHardCc) - Number(b.isHardCc) ||
        b.buffCount - a.buffCount ||
        b.hpRatio - a.hpRatio ||
        b.fighter.hp - a.fighter.hp
    );

  const mostBuffedList = metrics
    .filter(m => m.buffCount >= 1)
    .sort(
      (a, b) =>
        b.buffCount - a.buffCount ||
        Number(a.isHardCc) - Number(b.isHardCc) ||
        b.hpRatio - a.hpRatio
    );

  const highHpList = metrics
    .filter(m => m.hpRatio >= CONTROLLER_HIGH_HP_RATIO && !m.isHardCc)
    .sort((a, b) => b.hpRatio - a.hpRatio || b.fighter.hp - a.fighter.hp);

  return {
    buffedHighHpTarget: buffedHighHpList[0]?.fighter ?? null,
    mostBuffedTarget: mostBuffedList[0]?.fighter ?? null,
    highHpTarget: highHpList[0]?.fighter ?? null,
  };
}

const CONTROLLER_DISPEL_EFFECTS = new Set(['dispel', 'dispel_and_sp_drain', 'dispel_all_and_blind']);
const CONTROLLER_CC_EFFECTS = new Set([
  'stun', 'freeze', 'sleep', 'silence', 'blind', 'slow', 'paralysis', 'root', 'confusion', 'stone_curse',
]);
const CONTROLLER_DEBUFF_EFFECTS = new Set([
  'debuff_atk', 'debuff_def', 'debuff_spd', 'debuff_cri', 'debuff_hit',
  'vulnerable', 'burn', 'poison', 'bleed', 'curse',
]);

/** เสริมน้ำหนักสกิลสายป่วน (Dispel / CC / Debuff) ให้ Controller เมื่อเป้าหมายมีบัพหรือเลือดสูง */
export function computeControllerSkillDisruptMultiplier(
  caster: TeamFighterState,
  skill: { effects?: ReadonlyArray<{ type: string }>; targetScope?: string },
  primaryEnemy: TeamFighterState | undefined,
  livingEnemies: TeamFighterState[]
): number {
  const role = HERO_MAP.get(caster.id)?.role;
  if (role !== 'Controller') return 1.0;

  const effects = skill.effects ?? [];
  if (!effects.length) return 1.0;

  const hasDispel = effects.some(e => CONTROLLER_DISPEL_EFFECTS.has(e.type));
  const hasCc = effects.some(e => CONTROLLER_CC_EFFECTS.has(e.type));
  const hasDebuff = effects.some(e => CONTROLLER_DEBUFF_EFFECTS.has(e.type));
  if (!hasDispel && !hasCc && !hasDebuff) return 1.0;

  const checkTargets =
    skill.targetScope === 'all_enemies'
      ? livingEnemies
      : primaryEnemy
      ? [primaryEnemy]
      : livingEnemies;

  const hasBuffedTarget = checkTargets.some(t => countActiveBuffs(t) >= 1);
  const hasHighHpFreeTarget = checkTargets.some(
    t => t.hp / Math.max(1, t.baseStats.maxHp) >= CONTROLLER_HIGH_HP_RATIO && !hasHardCcStatus(t)
  );

  if (hasDispel && hasBuffedTarget) return 1.45;
  if ((hasCc || hasDebuff) && (hasBuffedTarget || hasHighHpFreeTarget)) return 1.25;
  return 1.0;
}

/**
 * คำนวณและมอบโบนัส Role Affinity เมื่อวางถูกแถวบนกระดาน 3x3:
 * - Tank อยู่ front: DEF +5%, Block +5%
 * - Striker อยู่ front: ATK +4%, AB +4%
 * - Assassin อยู่ mid: CRI +4%, SPD +3
 * - Controller อยู่ mid/back: HIT +6, โอกาสติดสถานะ +5%
 * - Supporter อยู่ back: ประสิทธิภาพฮีล/เกราะ +8%, Max SP +5
 */
export function applyRoleAffinityBonus(f: TeamFighterState): void {
  const h = HERO_MAP.get(f.id);
  if (!h) return;
  const role = h.role;
  const row = f.pos.row;

  f.roleAffinityActive = false;
  f.roleAffinityDesc = '';
  f.roleStatusChanceBonus = 0;
  f.roleHealShieldMult = 1;

  if (role === 'Tank' && row === 'front') {
    f.roleAffinityActive = true;
    f.baseStats.def = Math.round(f.baseStats.def * 1.05);
    f.baseStats.block += 5;
    f.roleAffinityDesc = 'Tank แนวหน้า (DEF +5%, Block +5%, โอกาส 60% รับดาเมจแทนเพื่อน 40% เมื่อ HP > 50%)';
  } else if (role === 'Striker' && row === 'front') {
    f.roleAffinityActive = true;
    f.baseStats.atk = Math.round(f.baseStats.atk * 1.04);
    f.baseStats.ab += 4;
    f.roleAffinityDesc = 'Striker แนวหน้า (ATK +4%, AB +4%)';
  } else if (role === 'Assassin' && row === 'mid') {
    f.roleAffinityActive = true;
    f.baseStats.cri += 4;
    f.baseStats.spd += 3;
    f.roleAffinityDesc = 'Assassin แถวกลาง (CRI +4%, SPD +3)';
  } else if (role === 'Controller' && (row === 'mid' || row === 'back')) {
    f.roleAffinityActive = true;
    f.baseStats.hit += 6;
    f.roleStatusChanceBonus = 0.05;
    f.roleAffinityDesc = `Controller แถว${row === 'mid' ? 'กลาง' : 'หลัง'} (HIT +6, โอกาสสถานะ +5%)`;
  } else if (role === 'Supporter' && row === 'back') {
    f.roleAffinityActive = true;
    f.roleHealShieldMult = 1.08;
    f.baseStats.maxSp += 5;
    f.sp = f.baseStats.maxSp;
    f.roleAffinityDesc = 'Supporter แถวหลัง (ฮีล/เกราะ +8%, Max SP +5)';
  }
}

/**
 * คำนวณและมอบโบนัสพ้องเผ่าพันธุ์ (Tribe Resonance) ให้สมาชิกทีม 2v2:
 * - Same-Tribe ×2: มอบโบนัสประจำเผ่านั้นทั้งทีม
 * - Mixed Synergy: มอบ All Core Stats +3% เมื่อจับคู่คนละเผ่า
 */
export function applyTribeResonanceToSquad(squad: TeamSquadState): TribeResonanceBonus | null {
  if (squad.fighters.length < 2) {
    squad.tribeResonance = null;
    return null;
  }
  const res = computeTeamTribeResonance(...squad.fighters.map(f => f.tribe));
  squad.tribeResonance = res;
  if (!res) return null;

  for (const f of squad.fighters) {
    if (res.hpMult !== 1) {
      f.baseStats.maxHp = Math.round(f.baseStats.maxHp * res.hpMult);
      f.hp = f.baseStats.maxHp;
    }
    if (res.atkMult !== 1) {
      f.baseStats.atk = Math.round(f.baseStats.atk * res.atkMult);
    }
    if (res.defMult !== 1) {
      f.baseStats.def = Math.round(f.baseStats.def * res.defMult);
    }
    if (res.spdMult !== 1) {
      f.baseStats.spd = Math.round(f.baseStats.spd * res.spdMult * 10) / 10;
    }
    if (res.spdBonus) {
      f.baseStats.spd += res.spdBonus;
    }
    if (res.spBonus) {
      f.baseStats.maxSp += res.spBonus;
      f.sp = f.baseStats.maxSp;
    }
    if (res.spRegenPerTurn) {
      f.baseStats.spRegen += res.spRegenPerTurn;
    }
    if (res.criBonus) {
      f.baseStats.cri += res.criBonus;
    }
    if (res.criDmgBonus) {
      f.baseStats.criDmg += res.criDmgBonus;
    }
    if (res.abBonus) {
      f.baseStats.ab += res.abBonus;
    }
    if (res.fleeBonus) {
      f.baseStats.flee += res.fleeBonus;
    }
    if (res.hitBonus) {
      f.baseStats.hit += res.hitBonus;
    }
    if (res.startGaugeBonus) {
      f.gauge = Math.min(100, f.gauge + res.startGaugeBonus);
    }
    if (res.statusResistPct > 0) {
      f.tribeStatusResistPct = (f.tribeStatusResistPct || 0) + res.statusResistPct;
    }
    if (res.statusChanceBonus > 0) {
      f.tribeStatusChanceBonus = (f.tribeStatusChanceBonus || 0) + res.statusChanceBonus;
    }
    if (res.signatureDmgMult !== 1) {
      f.tribeSignatureDmgMult = (f.tribeSignatureDmgMult ?? 1) * res.signatureDmgMult;
    }
  }
  return res;
}

/**
 * สร้างตัวละครสำหรับระบบทีม 2v2 พร้อมพิกัดบนกระดาน 3x3
 */
export function createTeamFighter(
  heroId: string,
  side: 'A' | 'B',
  slotIndex: number,
  customPos?: GridCoord,
  customSkills?: string[],
  level = 1,
  stars = 1,
  accessoryStats?: AccessoryStats | null,
  natureId?: PetNatureId | null,
  natureLevel = 1,
  abilityLevel = 0,
  rebirthCount = 0
): TeamFighterState {
  const baseF = createFighter(heroId, customSkills, level, stars, accessoryStats, natureId, natureLevel, abilityLevel, rebirthCount);
  const heroMeta = HERO_MAP.get(heroId);

  // กำหนดตำแหน่งเริ่มต้น หากผู้เล่นไม่ได้ระบุ ให้เลือกตาม preferredRow
  const defaultRow: GridRow = (heroMeta?.preferredRow as GridRow) || 'mid';
  const pos: GridCoord = customPos || {
    row: defaultRow,
    col: slotIndex % 3,
  };

  const tf: TeamFighterState = {
    ...baseF,
    side,
    slotIndex,
    pos,
    roleAffinityActive: false,
    roleAffinityDesc: '',
  };

  applyRoleAffinityBonus(tf);
  return tf;
}

function hasStatus(f: FighterState, type: string): boolean {
  return f.effects.some(e => e.type === type);
}

let activeSelfBuffActor2v2: FighterState | null = null;
let activePendingEndOfRoundTicks2v2: Map<TeamFighterState, Map<ActiveEffect, number>> | null = null;
let activeCurrentTurnActor2v2: TeamFighterState | null = null;
let activeCurrentTurnPreEffects2v2: Map<ActiveEffect, number> | null = null;

function applyEffectToTarget(
  target: FighterState,
  effect: {
    type: string;
    chance?: number;
    value?: number;
    duration?: number;
    stacks?: number;
    count?: number;
    sourceId?: string;
  },
  enableAbilities = true
): string | null {
  // เช็คเงื่อนไขตายก่อนเงื่อนไขอื่นเสมอ: หากเป้าหมาย HP เหลือ 0 แล้ว ห้ามแปะดีบัฟ/สถานะใดๆ เพิ่ม
  if (target.hp <= 0) return null;
  const hadStatusBefore = target.effects.some(e => e.type === effect.type);
  let result = applyEffectWithSelfBuffTracking(target, effect.type, activeSelfBuffActor2v2, () =>
    applyEffectToTargetCore(target, effect, enableAbilities)
  );
  // หากแปะ/รีเฟรชสถานะสำเร็จใส่เป้าหมายที่ออกแอ็กชันไปแล้วในรอบนี้ (หรือกำลังออกแอ็กชันอยู่)
  // ให้ถอดสถานะนั้นออกจากคิวลดเทิร์นท้ายรอบ เพื่อไม่ให้สถานะที่เพิ่งแปะใหม่หายทันทีเมื่อขึ้นรอบถัดไป
  if (
    result &&
    !result.includes('ไม่สามารถ') &&
    !result.includes('ป้องกัน') &&
    !result.includes('ต้านทาน') &&
    !result.includes('ภูมิคุ้มกัน')
  ) {
    if (!hadStatusBefore && target.effects.some(e => e.type === effect.type)) {
      const isBoss = Boolean(
        (target as TeamFighterState).bossRushStatusImmune ||
          (target as { isBoss?: boolean }).isBoss ||
          target.id.startsWith('boss_')
      );
      const pushed = applyStatusAtbPushback(target, effect.type, isBoss);
      if (pushed > 0) {
        result = `${result} (ลด ATB -${Math.round((pushed / ATB_MAX) * 100)}%)`;
      }
    }
    const preMap = activePendingEndOfRoundTicks2v2?.get(target as TeamFighterState);
    if (preMap) {
      for (const ef of target.effects) {
        if (ef.type === effect.type) {
          preMap.delete(ef);
          if (ef.skipNextTurnTick) ef.skipNextTurnTick = false;
        }
      }
    }
    if (activeCurrentTurnActor2v2 === target && activeCurrentTurnPreEffects2v2) {
      for (const ef of target.effects) {
        if (ef.type === effect.type) {
          activeCurrentTurnPreEffects2v2.delete(ef);
          if (ef.skipNextTurnTick) ef.skipNextTurnTick = false;
        }
      }
    }
  }
  return result;
}

function applyEffectToTargetCore(
  target: FighterState,
  effect: {
    type: string;
    chance?: number;
    value?: number;
    duration?: number;
    stacks?: number;
    count?: number;
    sourceId?: string;
  },
  enableAbilities = true
): string | null {
  if (target.hp <= 0) return null;
  // Boss Rush Titan Boss: ป้องกันสถานะผิดปกติและดีบัฟทุกชนิด 100%
  if ((target as TeamFighterState).bossRushStatusImmune && isNegativeStatusType(effect.type, effect.value)) {
    return `🛡️ ภูมิคุ้มกันบอสยักษ์: ป้องกันสถานะผิดปกติ [${effect.type}] 100%!`;
  }
  if (enableAbilities && target.abilityId === 'omniscient_gaze' && isNegativeStatusType(effect.type, effect.value)) {
    return `ภูมิคุ้มกันสถานะลบสมบูรณ์แบบ (${target.abilityName})`;
  }
  if (enableAbilities && effect.type === 'blind' && (target.abilityId === 'hawk_eye' || target.abilityId === 'solar_piercing_crest')) {
    return `ภูมิคุ้มกันตาบอด (${target.abilityName})`;
  }
  if (enableAbilities && effect.type === 'stun' && (target.abilityId === 'colossal_tremor' || target.abilityId === 'lightning_conductor_trunk')) {
    return `ภูมิคุ้มกันสตัน (${target.abilityName})`;
  }
  if (enableAbilities && (effect.type === 'confusion' || effect.type === 'sleep') && target.abilityId === 'nightmare_eater_barrier') {
    return `ภูมิคุ้มกันสับสน/หลับ (${target.abilityName})`;
  }
  if (enableAbilities && (effect.type === 'freeze' || effect.type === 'slow') && target.abilityId === 'abominable_resilience') {
    return `ภูมิคุ้มกันแช่แข็ง/สโลว์ (${target.abilityName})`;
  }
  if ((effect.type === 'stun' || effect.type === 'paralysis') && hasStatus(target, 'iron_body')) {
    return `กายาเหล็ก: ป้องกันสถานะ [${effect.type === 'stun' ? 'สตัน' : 'อัมพาต'}] 100%!`;
  }
  if (enableAbilities && (effect.type === 'root' || effect.type === 'slow') && target.abilityId === 'sky_rending_talons') {
    return `ภูมิคุ้มกันตรึงร่าง/สโลว์ (${target.abilityName})`;
  }
  if (enableAbilities && effect.type === 'stone_curse' && target.abilityId === 'petrifying_earth_gaze') {
    return `ภูมิคุ้มกันกลายเป็นหิน (${target.abilityName})`;
  }
  if (enableAbilities && effect.type === 'confusion' && target.abilityId === 'trihead_discord_roar') {
    return `ภูมิคุ้มกันสับสน (${target.abilityName})`;
  }
  if (enableAbilities && (effect.type === 'stun' || effect.type === 'paralysis') && target.abilityId === 'thunder_drum_resonance') {
    return `ภูมิคุ้มกันสตัน/อัมพาต (${target.abilityName})`;
  }
  if (enableAbilities && effect.type === 'freeze' && target.abilityId === 'arctic_gale_dominion') {
    return `ภูมิคุ้มกันแช่แข็ง (${target.abilityName})`;
  }
  if (enableAbilities && effect.type === 'poison' && target.abilityId === 'venomous_bee_hive') {
    return `ภูมิคุ้มกันพิษ (${target.abilityName})`;
  }
  if (enableAbilities && (effect.type === 'blind' || effect.type === 'curse') && target.abilityId === 'eternal_eclipse_coil') {
    return `ภูมิคุ้มกันตาบอด/คำสาป (${target.abilityName})`;
  }
  if (enableAbilities && (effect.type === 'silence' || effect.type === 'confusion') && target.abilityId === 'sacred_bestiary_seal') {
    return `ภูมิคุ้มกันใบ้/สับสน (${target.abilityName})`;
  }
  if (enableAbilities && effect.type === 'stone_curse' && target.abilityId === 'eternal_scarab_carapace') {
    return `ภูมิคุ้มกันกลายเป็นหิน (${target.abilityName})`;
  }
  if (enableAbilities && (effect.type === 'silence' || effect.type === 'sleep') && target.abilityId === 'siren_tidal_lullaby') {
    return `ภูมิคุ้มกันใบ้/หลับ (${target.abilityName})`;
  }
  if (enableAbilities && (effect.type === 'poison' || effect.type === 'curse') && target.abilityId === 'plague_absorbing_plumage') {
    return `ภูมิคุ้มกันพิษ/คำสาป (${target.abilityName})`;
  }
  if (enableAbilities && effect.type === 'root' && target.abilityId === 'living_fleece_sanctuary') {
    return `ภูมิคุ้มกันตรึงร่าง (${target.abilityName})`;
  }
  if (enableAbilities && effect.type === 'poison' && target.abilityId === 'elixir_alchemy_glands') {
    return `ภูมิคุ้มกันพิษ (${target.abilityName})`;
  }
  if (enableAbilities && (effect.type === 'poison' || effect.type === 'confusion') && target.abilityId === 'alicorn_purity_aura') {
    return `ภูมิคุ้มกันพิษ/สับสน (${target.abilityName})`;
  }
  if (enableAbilities && (effect.type === 'silence' || effect.type === 'confusion') && target.abilityId === 'psychic_ant_colony') {
    return `ภูมิคุ้มกันใบ้/สับสน (${target.abilityName})`;
  }
  if (enableAbilities && (effect.type === 'poison' || effect.type === 'curse') && target.abilityId === 'lord_of_flies_feast') {
    return `ภูมิคุ้มกันพิษ/คำสาป (${target.abilityName})`;
  }
  const elemResistMsg = rollElementStatusResistance(target, effect.type);
  if (elemResistMsg) return elemResistMsg;
  if (hasStatus(target, 'elemental_ward') && isNegativeStatusType(effect.type, effect.value)) {
    const wardRule = (skillsData.statusRules as any).elemental_ward;
    const statusResistPct = wardRule?.statusResistPct ?? 0.3;
    if (Math.random() < statusResistPct) {
      return `เกราะสลายธาตุ ต้านทานสถานะ [${effect.type}]!`;
    }
  }
  if (effect.type === 'cleanse') {
    const count = effect.count ?? 1;
    const removed: string[] = [];
    const debuffTypes = ['burn', 'poison', 'slow', 'blind', 'stun', 'freeze', 'root', 'confusion', 'bleed', 'taunt', 'sleep', 'silence', 'vulnerable', 'stone_curse', 'curse', 'paralysis', 'wine_mist', 'debuff_atk', 'debuff_def', 'debuff_spd', 'debuff_cri', 'debuff_hit'];
    for (let i = 0; i < count; i++) {
      const idx = target.effects.findIndex(e => debuffTypes.includes(e.type));
      if (idx !== -1) {
        removed.push(target.effects[idx].type);
        target.effects.splice(idx, 1);
      }
    }
    return removed.length ? `ล้างสถานะ [${removed.join(', ')}]` : null;
  }

  if (effect.type === 'dispel') {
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

    const count = effect.count ?? 1;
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

  // Ability zen_mind & Metal status immunities
  if (enableAbilities) {
    const metalImmuneMsg = checkMetalAbilityStatusImmunity(target, effect.type);
    if (metalImmuneMsg) return metalImmuneMsg;
  }
  const isNegativeStatus = isNegativeStatusType(effect.type, effect.value);
  if (enableAbilities && target.abilityId === 'zen_mind' && isNegativeStatus) {
    if (Math.random() < 0.25) {
      return `จิตสงบนิ่ง ต้านทานสถานะลบ (${target.abilityName})`;
    }
  }

  // พ้องเผ่าพันธุ์ Reptile ×2: ต้านทานสถานะผิดปกติ/ดีบัฟ +10%
  const tribeResist = (target as TeamFighterState).tribeStatusResistPct || 0;
  if (isNegativeStatus && tribeResist > 0 && Math.random() < tribeResist) {
    return `ต้านทานสถานะ [${effect.type}] (${Math.round(tribeResist * 100)}% พ้องเผ่าเลื้อยคลาน/มังกร)`;
  }

  // 4-piece Set Bonus: Titan Granite (ต้านทานสถานะควบคุมผิดปกติ CC Resistance 35%)
  if (
    (effect.type === 'stun' || effect.type === 'paralysis' || effect.type === 'freeze' || effect.type === 'root' || effect.type === 'sleep' || effect.type === 'stone_curse') &&
    target.accessoryStats?.activeSet4pc?.includes('titan_granite')
  ) {
    if (Math.random() < 0.35) {
      return `ต้านทานสถานะ [${effect.type}] สำเร็จ (ปราการศิลาไททัน 4 ชิ้น 35%)`;
    }
  }

  if (hasStatus(target, 'item_buff_purity') && isNegativeStatusType(effect.type, effect.value)) {
    return `ต้านทานสถานะ [${effect.type}] ด้วยใบไม้ชำระมลทิน 🌿`;
  }
  const hardCcTypes = ['stun', 'freeze', 'root', 'sleep', 'stone_curse'];
  if (hardCcTypes.includes(effect.type)) {
    const resistChance = Math.min(0.9, target.ccResistStacks * skillsData.statusRules.ccResistancePerStack);
    if (Math.random() < resistChance) {
      return `ต้านทานสถานะ [${effect.type}] สำเร็จ (ความต้านทานสะสม ${Math.round(resistChance * 100)}%)`;
    }
    target.ccResistStacks = Math.min(2, target.ccResistStacks + 1);
    target.ccResistTurns = skillsData.statusRules.ccResistanceDuration;
  }

  const activeCasterHealShieldMult =
    ((activeSelfBuffActor2v2 as TeamFighterState | null)?.roleHealShieldMult ?? 1) *
    ((activeSelfBuffActor2v2 as TeamFighterState | null)?.natureHealShieldMult ?? 1);

  if (effect.type === 'shield') {
    if (hasStatus(target, 'vulnerable')) {
      return `เปราะบาง: ป้องกันการสร้างเกราะ!`;
    }
    if (target.effects.some(e => ['golden_bell_shield', 'elemental_ward', 'iron_body', 'iron_fortress'].includes(e.type))) {
      return `ไม่สามารถทับซ้อนกับเกราะวิชาป้องกันได้!`;
    }
    const val = effect.value ?? 0.15;
    const shieldAmt = Math.round(target.baseStats.maxHp * val * activeCasterHealShieldMult);
    target.shield = (target.shield || 0) + shieldAmt;
    target.effects = target.effects.filter(e => e.type !== 'shield');
    target.effects.push({
      type: 'shield',
      value: val,
      duration: effect.duration ?? 2,
    });
    return `กางเกราะ +${shieldAmt} (${Math.round(val * 100)}% Max HP, ${effect.duration ?? 2} เทิร์น)`;
  }

  if (effect.type === 'heal_pct') {
    if (hasStatus(target, 'stone_curse')) {
      return `กลายเป็นหิน 🗿 ระงับการฟื้นฟู HP!`;
    }
    const val = effect.value ?? 0.10;
    const healAmt = Math.round(target.baseStats.maxHp * val * activeCasterHealShieldMult);
    target.hp = Math.min(target.baseStats.maxHp, target.hp + healAmt);
    return `ฟื้นฟู HP +${healAmt}`;
  }

  if (effect.type === 'sp_change') {
    const val = effect.value ?? 10;
    target.sp = Math.min(target.baseStats.maxSp, Math.max(0, target.sp + val));
    return val >= 0 ? `ฟื้นฟู SP +${val}` : `ตัด SP ${val}`;
  }

  if (effect.type === 'gauge_change') {
    const val = effect.value ?? 10;
    target.gauge = Math.min(100, Math.max(0, target.gauge + val));
    return val >= 0 ? `เร่งเกจไม้ตาย +${val}` : `ลดเกจ ${val}`;
  }

  if (effect.type === 'poison') {
    const addStacks = effect.stacks ?? 1;
    const ex = target.effects.find(e => e.type === 'poison');
    if (ex) {
      ex.stacks = Math.min(skillsData.statusRules.poison.maxStacks, (ex.stacks ?? 1) + addStacks);
      ex.duration = Math.max(ex.duration, effect.duration ?? 3);
      return `ติดพิษสะสม (${ex.stacks} ชั้น, ${ex.duration} เทิร์น)`;
    }
    target.effects.push({
      type: 'poison',
      duration: effect.duration ?? 3,
      stacks: addStacks,
    });
    return `ติดพิษ (${addStacks} ชั้น, ${effect.duration ?? 3} เทิร์น)`;
  }

  if (effect.type === 'confusion') {
    const ex = target.effects.find(e => e.type === 'confusion');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
    } else {
      target.effects.push({ type: 'confusion', duration: effect.duration ?? 2 });
    }
    return `ติดสับสน (${effect.duration ?? 2} เทิร์น)`;
  }

  if (effect.type === 'bleed') {
    const ex = target.effects.find(e => e.type === 'bleed');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
    } else {
      target.effects.push({ type: 'bleed', duration: effect.duration ?? 2 });
    }
    return `ติดเลือดไหล (${effect.duration ?? 2} เทิร์น)`;
  }

  if (effect.type === 'taunt') {
    const ex = target.effects.find(e => e.type === 'taunt');
    const srcId = effect.sourceId;
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
      if (srcId) ex.sourceId = srcId;
    } else {
      target.effects.push({ type: 'taunt', duration: effect.duration ?? 2, sourceId: srcId });
    }
    return `ติดยั่วยุ (${effect.duration ?? 2} เทิร์น)`;
  }

  if (effect.type === 'sleep') {
    const ex = target.effects.find(e => e.type === 'sleep');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
    } else {
      target.effects.push({ type: 'sleep', duration: effect.duration ?? 2 });
    }
    return `ติดหลับใหล (${effect.duration ?? 2} เทิร์น)`;
  }

  if (effect.type === 'silence') {
    const ex = target.effects.find(e => e.type === 'silence');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
    } else {
      target.effects.push({ type: 'silence', duration: effect.duration ?? 2 });
    }
    return `ติดใบ้ (${effect.duration ?? 2} เทิร์น)`;
  }

  if (effect.type === 'vulnerable') {
    const ex = target.effects.find(e => e.type === 'vulnerable');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
    } else {
      target.effects.push({ type: 'vulnerable', duration: effect.duration ?? 2 });
    }
    return `ติดเปราะบาง (${effect.duration ?? 2} เทิร์น)`;
  }

  if (effect.type === 'root') {
    const ex = target.effects.find(e => e.type === 'root');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
    } else {
      target.effects.push({ type: 'root', duration: effect.duration ?? 2 });
    }
    return `ติดตรึงร่าง (${effect.duration ?? 2} เทิร์น)`;
  }

  if (effect.type === 'armor_break') {
    return applyEffectToTarget(target, { type: 'debuff_def', value: effect.value ?? 0.20, duration: effect.duration ?? 2 }, enableAbilities);
  }

  if (effect.type === 'armor_break_and_stun') {
    const defRed = (effect as { defRedPct?: number }).defRedPct ?? effect.value ?? 0.30;
    applyEffectToTarget(target, { type: 'debuff_def', value: defRed, duration: 2 }, enableAbilities);
    const stunRes = applyEffectToTarget(target, { type: 'stun', duration: effect.duration ?? 1 }, enableAbilities);
    const stunTag = stunRes?.includes('ติดสถานะ [stun]') || stunRes === 'stun' ? 'ติดสตัน (1 เทิร์น)' : stunRes;
    return `ทุบเกราะแตก (ลด DEF ${Math.round(defRed * 100)}% 2 เทิร์น) และ${stunTag}`;
  }

  if (effect.type === 'max_poison_and_armor_break') {
    applyEffectToTarget(target, { type: 'poison', stacks: 2, duration: 3 }, enableAbilities);
    const defRed = (effect as { defRedPct?: number }).defRedPct ?? effect.value ?? 0.30;
    applyEffectToTarget(target, { type: 'debuff_def', value: defRed, duration: 2 }, enableAbilities);
    return `เนตรมรณะพิษอเวจี: ติดพิษสูงสุด 2 ชั้น (3 เทิร์น) & ลด DEF 30% (2 เทิร์น)`;
  }

  if (effect.type === 'dispel_and_sp_drain') {
    const cl = applyEffectToTarget(target, { type: 'dispel', count: effect.count ?? 1 }, enableAbilities);
    const spDelta = effect.value ?? 25;
    target.sp = Math.max(0, target.sp - spDelta);
    const dispTag = cl ? `${cl} & ` : '';
    return `${dispTag}ตัด SP -${spDelta}`;
  }

  if (effect.type === 'sp_drain') {
    const delta = effect.value ?? 0;
    target.sp = Math.max(0, target.sp - delta);
    return `ตัด SP -${delta}`;
  }

  if (effect.type === 'stun_and_gauge_drain') {
    const stunRes = applyEffectToTarget(target, { type: 'stun', duration: effect.duration ?? 1 }, enableAbilities);
    const drainVal = effect.value ?? 25;
    target.gauge = Math.max(0, target.gauge - drainVal);
    const stunTag = stunRes?.includes('ภูมิคุ้มกันสตัน') ? stunRes : 'ติดสตัน 1 เทิร์น';
    return `${stunTag} & ตัดเกจ -${drainVal}`;
  }

  if (effect.type === 'curse') {
    const ex = target.effects.find(e => e.type === 'curse');
    if (ex) {
      return `คำสาปมรณะยังคงมีผล`;
    } else {
      target.effects.push({ type: 'curse', duration: 999 }); // Permanent until cleansed
      return `ติดคำสาปมรณะ 🔮 (ลด HP 3%/เทิร์น)`;
    }
  }

  if (effect.type === 'curse_and_silence') {
    applyEffectToTarget(target, { type: 'silence', duration: effect.duration ?? 2 }, enableAbilities);
    applyEffectToTarget(target, { type: 'curse', duration: 999 }, enableAbilities);
    const allBuffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_flee', 'buff_hit', 'buff_ab', 'buff_block', 'shield', 'regen', 'regen_pct', 'fire_skin', 'ice_skin', 'berserk', 'counter_stance', 'yata_mirror', 'shadow_clone', 'raging_thunder', 'energy_coat', 'golden_bell_shield', 'elemental_ward', 'iron_body', 'iron_fortress'];
    target.effects = target.effects.filter(e => !e.type.startsWith('buff_') && !allBuffTypes.includes(e.type));
    target.shield = 0;
    return `ติดใบ้ (2 เทิร์น), ติดคำสาปมรณะ 🔮 และสลายบัฟทั้งหมด!`;
  }

  if (effect.type === 'dispel_all_and_blind') {
    const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_flee', 'buff_hit', 'buff_ab', 'buff_block', 'shield', 'regen', 'regen_pct', 'fire_skin', 'ice_skin', 'berserk', 'counter_stance', 'yata_mirror', 'shadow_clone', 'raging_thunder', 'energy_coat', 'golden_bell_shield', 'elemental_ward', 'iron_body', 'iron_fortress'];
    target.effects = target.effects.filter(e => !buffTypes.includes(e.type));
    target.shield = 0;
    const blindRes = applyEffectToTarget(target, { type: 'blind', duration: effect.duration ?? 2 }, enableAbilities);
    const blindTag = blindRes?.includes('ภูมิคุ้มกันตาบอด') ? blindRes : 'ติดตาบอด (2 เทิร์น)';
    return `สลายบัฟทั้งหมด และ${blindTag}`;
  }

  if (effect.type === 'paralysis') {
    const ex = target.effects.find(e => e.type === 'paralysis');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
    } else {
      target.effects.push({ type: 'paralysis', duration: effect.duration ?? 2 });
    }
    return `ติดอัมพาต ⚡ (SPD -25%, ชะงัก 60% ${effect.duration ?? 2} เทิร์น)`;
  }

  if (effect.type === 'energy_coat') {
    if (target.effects.some(e => ['golden_bell_shield', 'elemental_ward', 'iron_body', 'iron_fortress'].includes(e.type))) {
      return `ไม่สามารถทับซ้อนกับเกราะวิชาป้องกันได้!`;
    }
    const ex = target.effects.find(e => e.type === 'energy_coat');
    const ratio = effect.value ?? (skillsData.statusRules as any).energy_coat?.damageToSpPct ?? 0.40;
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 3);
      ex.value = ratio;
    } else {
      target.effects.push({ type: 'energy_coat', duration: effect.duration ?? 3, value: ratio });
    }
    return `กางเกราะพลังงาน 🛡️⚡ (Energy Coat: ซับดาเมจ ${Math.round(ratio * 100)}% เข้า SP ${effect.duration ?? 3} เทิร์น)`;
  }

  if (effect.type === 'golden_bell_shield') {
    if (hasStatus(target, 'vulnerable')) {
      return `เปราะบาง: ป้องกันการสร้างเกราะระฆังทอง!`;
    }
    if (hasActiveExclusiveShield(target)) {
      return `ไม่สามารถทับซ้อนกับสกิลเกราะตนเองและเกราะอื่นๆ ได้!`;
    }
    const ratio = effect.value ?? (skillsData.statusRules as any).golden_bell_shield?.shieldHpPct ?? 0.50;
    const sh = Math.round(target.baseStats.maxHp * ratio * activeCasterHealShieldMult);
    const dur = Math.min(2, effect.duration ?? 2);
    target.shield = sh;
    target.effects.push({ type: 'golden_bell_shield', value: ratio, duration: dur });
    return `กางเกราะระฆังทอง 🔔 (+${sh} HP เกราะ, SPD -30% นาน ${dur} เทิร์น)`;
  }

  if (effect.type === 'elemental_ward') {
    if (hasActiveExclusiveShield(target)) {
      return `ไม่สามารถทับซ้อนกับสกิลเกราะตนเองและเกราะอื่นๆ ได้!`;
    }
    const wardRule = (skillsData.statusRules as any).elemental_ward;
    const ratio = effect.value ?? wardRule?.elemDmgRedPct ?? 0.4;
    const dur = effect.duration ?? wardRule?.duration ?? 3;
    const resistPct = Math.round((wardRule?.statusResistPct ?? 0.3) * 100);
    const ailmentPct = Math.round((wardRule?.ailmentDmgRedPct ?? 0.3) * 100);
    target.effects.push({ type: 'elemental_ward', value: ratio, duration: dur });
    return `กางเกราะสลายธาตุ 💠 (ลดดาเมจธาตุ -${Math.round(ratio * 100)}%, ต้านทานสถานะ ${resistPct}%, ลดดาเมจพิษ/สับสน/เลือดไหล -${ailmentPct}% นาน ${dur} เทิร์น)`;
  }

  if (effect.type === 'iron_body') {
    if (hasActiveExclusiveShield(target)) {
      return `ไม่สามารถทับซ้อนกับสกิลเกราะตนเองและเกราะอื่นๆ ได้!`;
    }
    const dur = effect.duration ?? 5;
    target.effects = target.effects.filter(e => e.type !== 'stun' && e.type !== 'paralysis');
    target.effects.push({ type: 'iron_body', duration: dur });
    return `เข้าสู่สภาวะกายาเหล็ก 🦾 (DEF+50%, ลดดาเมจผู้ใช้เองลง 30%, CRI+40, SPD-50%, กันสตัน/อัมพาต 100% นาน ${dur} เทิร์น)`;
  }

  if (effect.type === 'iron_fortress') {
    if (hasActiveExclusiveShield(target)) {
      return `ไม่สามารถทับซ้อนกับสกิลเกราะและการป้องกันอื่นๆ ได้!`;
    }
    const fortRule = (skillsData.statusRules as any).iron_fortress;
    const ratio = effect.value ?? fortRule?.dmgRedPct ?? 0.15;
    const dur = effect.duration ?? fortRule?.duration ?? 3;
    target.effects.push({ type: 'iron_fortress', value: ratio, duration: dur });
    return `ค่ายกลปราการเหล็ก 🏰 (ลดดาเมจที่ได้รับ -${Math.round(ratio * 100)}% นาน ${dur} เทิร์น)`;
  }

  if (effect.type === 'shadow_clone') {
    if (hasStatus(target, 'counter_stance')) {
      return `ไม่สามารถใช้เงามายาทับซ้อนกับกระบวนท่าสวนกลับได้!`;
    }
    const dur = effect.duration ?? 6;
    const ex = target.effects.find(e => e.type === 'shadow_clone');
    if (ex) {
      ex.duration = Math.max(ex.duration, dur);
    } else {
      target.effects.push({ type: 'shadow_clone', duration: dur, stacks: 0 });
    }
    return `เงามายา 👥 (นาน ${dur} เทิร์น, โจมตีเสริม +10%/ครั้ง สูงสุด 5 ชั้น)`;
  }

  if (effect.type === 'counter_stance') {
    if (hasStatus(target, 'shadow_clone')) {
      return `ไม่สามารถใช้กระบวนท่าสวนกลับทับซ้อนกับเงามายาได้!`;
    }
    const dur = effect.duration ?? 4;
    const ex = target.effects.find(e => e.type === 'counter_stance');
    if (ex) {
      ex.duration = Math.max(ex.duration, dur);
    } else {
      target.effects.push({ type: 'counter_stance', duration: dur });
    }
    return `กระบวนท่าสวนกลับ ⚔️ (นาน ${dur} เทิร์น)`;
  }

  if (effect.type === 'burn') {
    const ex = target.effects.find(e => e.type === 'burn');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
      const dotBaseHp = target.baseStats.maxHp >= 1_000_000 ? 50_000 : target.baseStats.maxHp;
      const burstDmg = Math.max(1, Math.round(dotBaseHp * 0.03));
      target.hp = Math.max(0, target.hp - burstDmg);
      return `ติดเผาไหม้ซ้ำ (Ignite Burst -${burstDmg} HP!)`;
    }
    target.effects.push({ type: 'burn', duration: effect.duration ?? 2 });
    return `ติดเผาไหม้ (${effect.duration ?? 2} เทิร์น)`;
  }

  if (effect.type === 'stone_curse') {
    const ex = target.effects.find(e => e.type === 'stone_curse');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 1);
    } else {
      target.effects.push({ type: 'stone_curse', duration: effect.duration ?? 1 });
    }
    return `กลายเป็นหิน 🗿 (ธาตุดิน ${effect.duration ?? 1} เทิร์น)`;
  }

  if (effect.type === 'fire_skin') {
    const ex = target.effects.find(e => e.type === 'fire_skin');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
    } else {
      target.effects.push({ type: 'fire_skin', duration: effect.duration ?? 2 });
    }
    return `ผิวกายเพลิง 🔥 (ดาเมจไฟ+20% & เผาไหม้สะท้อน)`;
  }

  if (effect.type === 'ice_skin') {
    const ex = target.effects.find(e => e.type === 'ice_skin');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
    } else {
      target.effects.push({ type: 'ice_skin', duration: effect.duration ?? 2 });
    }
    return `ผิวกายเหมันต์ 🧊 (DEF+20%, SPD-30% & แช่แข็งสะท้อน)`;
  }

  if (effect.type === 'berserk') {
    const ex = target.effects.find(e => e.type === 'berserk');
    if (ex) {
      ex.duration = Math.max(ex.duration, effect.duration ?? 2);
    } else {
      target.effects.push({ type: 'berserk', duration: effect.duration ?? 2 });
    }
    return `คลั่งศึก 💢 (ATK+30%, SPD+20%, DEF-20%, HIT-10)`;
  }

  const existingEf = target.effects.find(e => e.type === effect.type);
  if (existingEf) {
    existingEf.duration = Math.max(existingEf.duration, effect.duration ?? 2);
    if (effect.value !== undefined) existingEf.value = effect.value;
  } else {
    target.effects.push({
      type: effect.type,
      duration: effect.duration ?? 2,
      value: effect.value,
    });
  }
  return `ติดสถานะ [${effect.type}] (${effect.duration ?? 2} เทิร์น)`;
}

/**
 * TeamBattleSession: ระบบจำลองการต่อสู้ 2v2 บนกระดาน 3x3
 */
export interface PreparedAtbAction {
  actorSide: 'A' | 'B';
  actorSlot: number;
  actorName: string;
  actorRole: string;
  isHardCcSkipped: boolean;
  legalEnemySlots: number[];
  lockedReasonBySlot: Record<number, string>;
  atbStart: { teamA: number[]; teamB: number[] };
  preActionAtb: { teamA: number[]; teamB: number[] };
  waitSec: number;
  roundStartEvents: TurnEvent[];
}

export class TeamBattleSession {
  public round = 0;
  public totalActions = 0;
  public squadA: TeamSquadState;
  public squadB: TeamSquadState;
  public logs: TurnEvent[] = [];
  public consumedHeldItems: Array<{ heroId: string; itemId: BattleItemId }> = [];
  public winner: 'A' | 'B' | 'DRAW' | null = null;
  public bossRushTotalDamage = 0;
  public bossRushStaggerTriggers = 0;
  public bossRushPhase: 1 | 2 | 3 = 1;
  private bossRushBaseAtk = 0;
  private bossRushLastStaggerRound = 0;
  private bossRushPhaseHitCount = 0;
  private bossRushStaggerActiveUntilRound = 0;
  private campaignEnrageWarned = false;
  private campaignEnrageTriggered = false;
  private pendingAtbStart: { teamA: number[]; teamB: number[] } | null = null;
  private pendingPreActionAtb: { teamA: number[]; teamB: number[] } | null = null;
  private pendingAtbWaitSec: number | null = null;
  private pendingAtbActorToReset: TeamFighterState | null = null;
  private currentTurnActorSlot: number | undefined = undefined;
  private atbRoundClockSec = 0;
  private preparedAtbActor: TeamFighterState | null = null;
  private manualTargetOverrideSlot: number | null = null;
  private manualRoundActive = false;
  private manualRoundSteps = 0;
  public options: Required<Omit<TeamCombatOptions, 'customSkillsA' | 'customSkillsB' | 'teamAPositions' | 'teamBPositions' | 'teamALevels' | 'teamAStars' | 'teamBLevels' | 'teamBStars' | 'skillLevelsA' | 'skillLevelsB' | 'accessoryStatsA' | 'accessoryStatsB' | 'teamANatures' | 'teamANatureLevels' | 'teamAAbilityLevels' | 'playerProfileCombatBonuses' | 'teamBNatures' | 'teamAHeldItems' | 'teamAWandState' | 'teamBWandState' | 'pvpBonusElements'>> &
    Pick<TeamCombatOptions, 'customSkillsA' | 'customSkillsB' | 'teamAPositions' | 'teamBPositions' | 'teamALevels' | 'teamAStars' | 'teamBLevels' | 'teamBStars' | 'skillLevelsA' | 'skillLevelsB' | 'accessoryStatsA' | 'accessoryStatsB' | 'teamANatures' | 'teamANatureLevels' | 'teamAAbilityLevels' | 'playerProfileCombatBonuses' | 'teamBNatures' | 'teamAHeldItems' | 'teamAWandState' | 'teamBWandState' | 'pvpBonusElements'>;
  public wandStateA: ActiveWandBattleState | null = null;
  public wandStateB: ActiveWandBattleState | null = null;
  /** แจ้งเตือนล่าสุดเมื่อฝั่งศัตรูโบกไม้กายสิทธิ์ใน PvP (แสดงเฉพาะข้อความ ไม่เล่นเพลงทับซ้อน) */
  public lastEnemyWandAlert: { wandId: string; text: string; round: number; seq: number } | null = null;
  private enemyWandAlertSeq = 0;
  /** คิวสถานะที่ผ่านคิวของตัวละครในรอบปัจจุบันแล้ว เพื่อลด/ล้างตอนจบรอบ (ไม่ให้สถานะ 1 เทิร์นหายกลางรอบ) */
  private pendingEndOfRoundTicks: Map<TeamFighterState, Map<ActiveEffect, number>> = new Map();
  private currentTurnPreEffects: Map<ActiveEffect, number> | null = null;

  constructor(
    teamAHeroIds: string[],
    teamBHeroIds: string[],
    options: TeamCombatOptions = {}
  ) {
    const enableSkillEffects = options.enableSkillEffects ?? true;
    const bossRushMode = Boolean(options.bossRushMode);
    const bossRushMaxRounds = options.bossRushMaxRounds ?? 10;
    const bossRushBossHp = options.bossRushBossHp ?? 999_999_999;
    this.options = {
      maxTurns: bossRushMode ? bossRushMaxRounds : (options.maxTurns ?? 100),
      enableSkillEffects,
      enableSameElementBonus: options.enableSameElementBonus ?? enableSkillEffects,
      enableAbilities: options.enableAbilities ?? enableSkillEffects,
      enableTribeResonance: options.enableTribeResonance ?? true,
      aiIqA: options.aiIqA ?? 3,
      aiIqB: options.aiIqB ?? (bossRushMode ? 3 : 2),
      battleStanceA: options.battleStanceA ?? 'balanced',
      battleStanceB: options.battleStanceB ?? 'balanced',
      enableSmartSwapA: options.enableSmartSwapA ?? false,
      enableSmartSwapB: options.enableSmartSwapB ?? false,
      enableCampaignEnrage: options.enableCampaignEnrage ?? false,
      campaignEnrageWarnTurn: options.campaignEnrageWarnTurn ?? CAMPAIGN_ENRAGE_WARN_TURN,
      campaignEnrageTurn: options.campaignEnrageTurn ?? CAMPAIGN_ENRAGE_TURN,
      turnSystem: options.turnSystem ?? 'atb',
      forcedElementAdvantage: options.forcedElementAdvantage ?? 'actual',
      bossRushMode,
      bossRushMaxRounds,
      bossRushBossHp,
      teamAPositions: options.teamAPositions,
      teamBPositions: options.teamBPositions,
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
      teamBWandState: options.teamBWandState,
      enablePvpFever: options.enablePvpFever ?? false,
      pvpFeverStartRound: options.pvpFeverStartRound ?? 12,
      pvpBonusElements: options.pvpBonusElements,
      pvpBonusElementDamageMult: options.pvpBonusElementDamageMult ?? 1.2,
    };
    this.wandStateA = options.teamAWandState ? { ...options.teamAWandState } : null;
    this.wandStateB = options.teamBWandState ? { ...options.teamBWandState } : null;

    this.squadA = {
      side: 'A',
      autoCastSignature: true,
      fighters: teamAHeroIds.map((id, idx) => {
        const tf = createTeamFighter(
          id,
          'A',
          idx,
          this.options.teamAPositions?.[idx],
          this.options.customSkillsA?.[idx],
          this.options.teamALevels?.[idx] ?? 1,
          this.options.teamAStars?.[idx] ?? 1,
          this.options.accessoryStatsA?.[idx],
          this.options.teamANatures?.[idx],
          this.options.teamANatureLevels?.[idx] ?? 1,
          this.options.teamAAbilityLevels?.[idx] ?? 0,
          this.options.teamARebirths?.[idx] ?? 0
        );
        applyPlayerProfileCombatBonusesToFighter(tf, this.options.playerProfileCombatBonuses);
        tf.heldItemId = this.options.teamAHeldItems?.[idx] ?? null;
        tf.heldItemUsed = false;
        return tf;
      }),
    };

    this.squadB = {
      side: 'B',
      autoCastSignature: true,
      fighters: teamBHeroIds.map((id, idx) => {
        const tf = createTeamFighter(
          id,
          'B',
          idx,
          this.options.teamBPositions?.[idx],
          this.options.customSkillsB?.[idx],
          this.options.teamBLevels?.[idx] ?? 1,
          this.options.teamBStars?.[idx] ?? 1,
          this.options.accessoryStatsB?.[idx],
          this.options.teamBNatures?.[idx],
          1,
          0,
          this.options.teamBRebirths?.[idx] ?? 0
        );
        if (this.options.teamBAlwaysCastSkill?.[idx]) {
          tf.alwaysCastSkill = true;
        }
        return tf;
      }),
    };

    if (this.options.enableTribeResonance) {
      applyTribeResonanceToSquad(this.squadA);
      applyTribeResonanceToSquad(this.squadB);
    }

    // เริ่มไฟต์: ตรวจสอบลูกอมเปิดจังหวะ (Battle Held Candies)
    for (const f of this.squadA.fighters) {
      tryTriggerBattleHeldItem(f, 'battle_start', this.consumedHeldItems);
    }

    if (this.options.enableAbilities) {
      for (const sq of [this.squadA, this.squadB]) {
        for (const f of sq.fighters) {
          if (f.abilityId === 'psychic_ant_colony') {
            addAntSwarmStacks(f, 1);
          }
          if (f.abilityId === 'venomous_bee_hive') {
            addBeeSwarmStacks(f, 3);
          }
        }
      }
    }

    if (this.options.bossRushMode && this.squadB.fighters[0]) {
      const boss = this.squadB.fighters[0];
      this.bossRushBaseAtk = boss.baseStats.atk;
      boss.baseStats.maxHp = this.options.bossRushBossHp;
      boss.hp = this.options.bossRushBossHp;
      boss.bossRushStatusImmune = true;
    }
  }

  public getLivingFighters(squad: TeamSquadState): TeamFighterState[] {
    return squad.fighters.filter(f => f.hp > 0);
  }

  public isSquadWiped(squad: TeamSquadState): boolean {
    return this.getLivingFighters(squad).length === 0;
  }

  public getLivingSquad(side: 'A' | 'B'): TeamSquadState {
    return side === 'A' ? this.squadA : this.squadB;
  }

  public getOpposingSquad(side: 'A' | 'B'): TeamSquadState {
    return side === 'A' ? this.squadB : this.squadA;
  }

  /**
   * ค้นหาศัตรูในแถวหน้าสุดที่ยังมีชีวิตอยู่ (front -> mid -> back)
   */
  public getFrontmostLivingRow(squad: TeamSquadState): GridRow | null {
    const living = this.getLivingFighters(squad);
    if (!living.length) return null;
    for (const r of ROW_PRIORITY) {
      if (living.some(f => f.pos.row === r)) return r;
    }
    return null;
  }

  /** แท็กเหตุผลการเลือกเป้าหมาย (เช่น จับสัญญาณชีพ) สำหรับแนบลง Combat Log */
  private lastTargetReasonTag = '';

  public getLastTargetReasonTag(): string {
    return this.lastTargetReasonTag;
  }

  /**
   * ระบบเลือกเป้าหมายตามกฎแถว + บทบาท + จับสัญญาณชีพศัตรู:
   * 0. Taunt (ยั่วยุ): บังคับตีผู้ยั่วยุเสมอ (ชนะทุกกฎ)
   * 1. Tank (โดยเฉพาะแถวหน้า): ตีแถวหน้าสุดที่ยังมีชีวิต (front -> mid -> back) ทุกกรณี
   * 2. Striker แถวหน้า: ตีแถวหน้าสุด และมีโอกาสโจมตีแถวกลาง (20% พื้นฐาน / จับสัญญาณชีพแถวกลาง: ใกล้ตาย 55%, ดีบัฟเยอะ 40%, ทั้งคู่ 70%)
   * 3. Assassin แถวกลาง: จับสัญญาณชีพศัตรูทุกแถว (ใกล้ตาย 70%, ดีบัฟเยอะ 45%) ก่อนตกไปใช้ backlineChance เดิม
   * 4. Controller (ตัวป่วน): เล็งศัตรูที่มีบัพ + เลือดสูง (≥65%) เพื่อขัดจังหวะ (มีบัพ+เลือดสูง 75%, มีบัพ 60%, เลือดสูงไม่ติด CC 50%) ก่อนตกไปใช้ล่าธาตุแพ้ทาง/backlineChance เดิม
   * 5. ตำแหน่งและอาชีพอื่น (กลาง/หลัง): ใช้สัดส่วน backlineChance เดิม -> แถวหน้าสุดที่ยังมีชีวิต
   */
  public selectTargets(
    attacker: TeamFighterState,
    targetScope: string = 'single_enemy',
    attackElement?: ElementId,
    skillEffects?: ReadonlyArray<{ type: string; target?: string }>,
    skillDamageMult?: number
  ): TeamFighterState[] {
    this.lastTargetReasonTag = '';
    const opposingSquad = this.getOpposingSquad(attacker.side);
    const friendlySquad = this.getLivingSquad(attacker.side);
    const livingEnemies = this.getLivingFighters(opposingSquad);
    const livingAllies = this.getLivingFighters(friendlySquad);

    if (!livingEnemies.length) return [];

    if (targetScope === 'all_allies') {
      return livingAllies;
    }

    if (targetScope === 'all_enemies') {
      return livingEnemies;
    }

    if (targetScope === 'front_enemies') {
      const frontRow = this.getFrontmostLivingRow(opposingSquad);
      if (!frontRow) return livingEnemies;
      return livingEnemies.filter(f => f.pos.row === frontRow);
    }

    if (targetScope === 'front_mid_enemies') {
      const frontMid = livingEnemies.filter(f => f.pos.row === 'front' || f.pos.row === 'mid');
      return frontMid.length > 0 ? frontMid : livingEnemies;
    }

    // 0. Single Target: ตรวจสอบสถานะยั่วยุ (Taunt) ก่อนเสมอ
    const tauntEff = attacker.effects.find(e => e.type === 'taunt');
    if (tauntEff) {
      if (tauntEff.sourceId) {
        const taunter = livingEnemies.find(f => f.id === tauntEff.sourceId || `${f.side}_${f.slotIndex}` === tauntEff.sourceId);
        if (taunter) return [taunter];
      }
      if (livingEnemies.length > 0) return [livingEnemies[0]];
    }

    // 0b. โหมดเลือกเป้าเอง (Manual Target Override): ใช้เฉพาะฝั่งผู้เล่น (A) และต้องอยู่ในรายชื่อเป้าที่ถูกกฎ 3×3 เท่านั้น
    if (attacker.side === 'A' && this.manualTargetOverrideSlot !== null) {
      const legal = this.getLegalSingleEnemyTargets(attacker);
      const chosen = legal.targets.find(t => t.slotIndex === this.manualTargetOverrideSlot);
      if (chosen) {
        this.lastTargetReasonTag = '🎯 [เลือกเป้าเอง]';
        return [chosen];
      }
    }

    const pickFrontmostTarget = (): TeamFighterState[] => {
      const frontRow = this.getFrontmostLivingRow(opposingSquad);
      const rowEnemies = livingEnemies.filter(f => f.pos.row === frontRow);
      if (rowEnemies.length > 0) {
        const sameCol = rowEnemies.find(f => f.pos.col === attacker.pos.col);
        if (sameCol) return [sameCol];
        rowEnemies.sort((a, b) => a.hp - b.hp);
        return [rowEnemies[0]];
      }
      return [livingEnemies[0]];
    };

    const heroMeta = HERO_MAP.get(attacker.id);
    const role = heroMeta?.role || '';
    const row = attacker.pos.row;
    const aiIq: AiIqTier = attacker.side === 'A' ? this.options.aiIqA : this.options.aiIqB;
    const iqTargetScale = aiIq <= 1 ? 0 : aiIq === 2 ? 0.5 : 1.0;
    const actorStance = attacker.side === 'A' ? this.options.battleStanceA : this.options.battleStanceB;
    const controlInterruptBonus = actorStance === 'control' ? 0.20 : 0;
    const aggressiveFocusBonus = actorStance === 'aggressive' ? 0.15 : 0;
    const natureExecBonus = attacker.natureId ? (getPetNatureDef(attacker.natureId).ai.executeTargetBonus ?? 0) : 0;

    const findWeakElementTarget = (pool: TeamFighterState[]): TeamFighterState | null => {
      const effectiveAttackElem = attackElement && attackElement !== 'neutral' ? attackElement : attacker.element;
      if (!effectiveAttackElem || effectiveAttackElem === 'neutral') return null;
      const weak = pool.filter(
        e =>
          getElementMultiplier(
            effectiveAttackElem,
            getEffectiveElement(e),
            attacker.side,
            this.options.forcedElementAdvantage
          ) > 1.0
      );
      if (weak.length === 0) return null;
      weak.sort((a, b) => a.hp - b.hp);
      return weak[0];
    };

    const hasEquippedFireSkill = attacker.skillSlots.some(
      sid => SKILL_MAP.get(sid)?.element === 'fire'
    );
    const isActiveFireAttack = attackElement === 'fire' || attacker.element === 'fire';
    const canExploitWineMist = isActiveFireAttack || hasEquippedFireSkill;
    const wineMistFocusChance = (isActiveFireAttack ? 0.45 : 0.30) * iqTargetScale;

    const findWineMistTarget = (pool: TeamFighterState[]): TeamFighterState | null => {
      if (!canExploitWineMist || wineMistFocusChance <= 0) return null;
      const soaked = pool.filter(e => e.effects.some(ef => ef.type === 'wine_mist'));
      if (soaked.length === 0) return null;
      soaked.sort((a, b) => {
        const aBurn = a.effects.some(ef => ef.type === 'burn') ? 1 : 0;
        const bBurn = b.effects.some(ef => ef.type === 'burn') ? 1 : 0;
        if (aBurn !== bBurn) return bBurn - aBurn;
        return a.hp - b.hp;
      });
      return soaked[0];
    };

    // Phase 1 Smart AI Helpers: ATB Sniping / Ultimate Threat Intercept / DoT Spread Cap Avoidance
    const isCastingInterruptSkill = Boolean(
      skillEffects?.some(
        e =>
          e.target !== 'self' &&
          e.target !== 'all_allies' &&
          (getStatusAtbPushbackPct(e.type) >= ATB_PUSHBACK_SEMI_CC_PCT ||
            e.type === 'gauge_change' ||
            e.type === 'stun_and_gauge_drain' ||
            e.type === 'armor_break_and_stun')
      )
    );
    const isCastingStartDotSkill = Boolean(
      skillEffects?.some(
        e =>
          e.target !== 'self' &&
          e.target !== 'all_allies' &&
          (e.type === 'burn' || e.type === 'poison' || e.type === 'curse')
      )
    );
    const findUltOrAtbInterruptTarget = (
      pool: TeamFighterState[]
    ): { target: TeamFighterState; reasonTag: string } | null => {
      if (iqTargetScale <= 0 || pool.length <= 1) return null;
      // 1) Ultimate Threat Intercept: ศัตรูเกจท่าไม้ตาย >= 80% และยังไม่ติด Hard CC / Silence
      const ultThreats = pool.filter(
        e =>
          e.gauge >= 80 &&
          !e.effects.some(
            ef =>
              ef.type === 'stun' ||
              ef.type === 'freeze' ||
              ef.type === 'sleep' ||
              ef.type === 'stone_curse' ||
              ef.type === 'silence'
          )
      );
      if (ultThreats.length > 0) {
        ultThreats.sort((a, b) => (b.gauge - a.gauge) || ((b.atb ?? 0) - (a.atb ?? 0)));
        return { target: ultThreats[0], reasonTag: '⚡ [สกัดไม้ตาย: ขัดจังหวะเกจเต็ม!]' };
      }
      // 2) ATB Sniping: ศัตรูแถบ ATB >= 70% ยังไม่ติด Hard CC และยังไม่ชนเพดาน Anti-Stunlock
      const highAtbTargets = pool.filter(
        e =>
          (e.atb ?? 0) >= Math.round(ATB_MAX * 0.70) &&
          (e.atbPushbackUsedThisCycle ?? 0) < Math.round(ATB_MAX * 0.35) &&
          !e.effects.some(
            ef => ef.type === 'stun' || ef.type === 'freeze' || ef.type === 'sleep' || ef.type === 'stone_curse'
          )
      );
      if (highAtbTargets.length > 0) {
        highAtbTargets.sort((a, b) => (b.atb ?? 0) - (a.atb ?? 0));
        return { target: highAtbTargets[0], reasonTag: '⏱️ [ตัดเกจ ATB: ขัดจังหวะใกล้เต็ม!]' };
      }
      return null;
    };
    const findUncappedDotTarget = (pool: TeamFighterState[]): TeamFighterState | null => {
      if (iqTargetScale <= 0 || !isCastingStartDotSkill || pool.length <= 1) return null;
      const dotCapPct = (skillsData.statusRules as { startOfTurnDotMaxHpPctCap?: number }).startOfTurnDotMaxHpPctCap ?? 0.12;
      const anyCapped = pool.some(e => estimateActiveStartOfTurnDotPct(e) >= dotCapPct - 1e-6);
      if (!anyCapped) return null;
      const uncapped = pool.filter(e => estimateActiveStartOfTurnDotPct(e) < dotCapPct - 1e-6);
      if (uncapped.length === 0) return null;
      uncapped.sort((a, b) => estimateActiveStartOfTurnDotPct(a) - estimateActiveStartOfTurnDotPct(b));
      return uncapped[0];
    };

    // Phase 2 Smart AI Helpers: Sleep Wake-Up Discipline & Squad Focus-Fire Coordination
    const isHeavyNukeAttack = (skillDamageMult ?? 0) >= 1.8;
    const avoidWakingSleep = (pool: TeamFighterState[]): TeamFighterState[] => {
      if (iqTargetScale <= 0 || isHeavyNukeAttack || pool.length <= 1) return pool;
      const awake = pool.filter(e => !e.effects.some(ef => ef.type === 'sleep'));
      return awake.length > 0 ? awake : pool;
    };
    const findSleepWakeNukeTarget = (pool: TeamFighterState[]): TeamFighterState | null => {
      if (iqTargetScale <= 0 || !isHeavyNukeAttack) return null;
      const sleeping = pool.filter(e => e.effects.some(ef => ef.type === 'sleep'));
      if (sleeping.length === 0) return null;
      sleeping.sort((a, b) => a.hp - b.hp);
      return sleeping[0];
    };
    const findSquadFocusTarget = (pool: TeamFighterState[]): TeamFighterState | null => {
      if (iqTargetScale <= 0 || pool.length < 2) return null;
      const safePool = avoidWakingSleep(pool);
      const focusCandidates = safePool.filter(
        e =>
          (e.baseStats.maxHp > 0 && e.hp / e.baseStats.maxHp <= 0.45) ||
          e.effects.some(ef => ef.type === 'vulnerable' || ef.type === 'debuff_def')
      );
      if (focusCandidates.length === 0) return null;
      focusCandidates.sort((a, b) => {
        const aRatio = a.hp / Math.max(1, a.baseStats.maxHp);
        const bRatio = b.hp / Math.max(1, b.baseStats.maxHp);
        return aRatio - bRatio;
      });
      return focusCandidates[0];
    };

    // 1. Tank (แถวหน้า / ทุกแถว): โจมตีแถวหน้าสุดที่มีชีวิตทุกกรณี (หลีกเลี่ยงการตีปลุกตัวติดหลับหากมีเป้าหน้าอื่นตื่นอยู่)
    if (role === 'Tank') {
      const frontRow = this.getFrontmostLivingRow(opposingSquad);
      if (frontRow) {
        const frontEnemies = avoidWakingSleep(livingEnemies.filter(f => f.pos.row === frontRow));
        const sameCol = frontEnemies.find(f => f.pos.col === attacker.pos.col);
        if (sameCol) return [sameCol];
        if (frontEnemies.length > 0) {
          frontEnemies.sort((a, b) => a.hp - b.hp);
          return [frontEnemies[0]];
        }
      }
      return pickFrontmostTarget();
    }

    // 2. Striker แถวหน้า: ตีแถวหน้า และมีโอกาสโจมตีแถวกลาง + จับสัญญาณชีพแถวกลาง + อ่านธาตุ (เฉพาะหน้า/กลาง)
    if (row === 'front' && role === 'Striker') {
      const midEnemies = livingEnemies.filter(f => f.pos.row === 'mid');
      if (midEnemies.length > 0) {
        const vitals = evaluateEnemyVitals(midEnemies);
        if (vitals.bothTarget && Math.random() < 0.70) {
          this.lastTargetReasonTag = '🎯 [จับสัญญาณชีพ: ปิดฉากแนวกลาง]';
          return [vitals.bothTarget];
        }
        if (vitals.lowHpTarget && Math.random() < 0.55) {
          this.lastTargetReasonTag = '🎯 [จับสัญญาณชีพ: ปิดฉากแนวกลาง]';
          return [vitals.lowHpTarget];
        }
        if (vitals.heavyDebuffTarget && Math.random() < 0.40) {
          this.lastTargetReasonTag = '🎯 [จับสัญญาณชีพ: ซ้ำเติมแนวกลาง]';
          return [vitals.heavyDebuffTarget];
        }
      }
      if (iqTargetScale > 0) {
        const reachablePool = livingEnemies.filter(f => f.pos.row === 'front' || f.pos.row === 'mid');
        const sleepNuke = findSleepWakeNukeTarget(reachablePool);
        if (sleepNuke && Math.random() < 0.85 * iqTargetScale) {
          this.lastTargetReasonTag = '💤 [ปลุกสังหาร: คริการันตี ×1.3!]';
          return [sleepNuke];
        }
        if (isCastingInterruptSkill || actorStance === 'control') {
          const intRes = findUltOrAtbInterruptTarget(reachablePool);
          if (intRes && Math.random() < Math.min(0.95, (0.65 + controlInterruptBonus) * iqTargetScale)) {
            this.lastTargetReasonTag = intRes.reasonTag;
            return [intRes.target];
          }
        }
        const dotSpread = findUncappedDotTarget(reachablePool);
        if (dotSpread && Math.random() < 0.65 * iqTargetScale) {
          this.lastTargetReasonTag = '☠️ [อ่านเกม: กระจาย DoT ไม่ชนเพดาน]';
          return [dotSpread];
        }
        const focusTarget = findSquadFocusTarget(reachablePool);
        if (focusTarget && Math.random() < Math.min(0.85, (0.60 + aggressiveFocusBonus) * iqTargetScale)) {
          this.lastTargetReasonTag = '🎯 [รุมปิดจ็อบ: เป้าหมายโฟกัสร่วม]';
          return [focusTarget];
        }
        const wineMistTarget = findWineMistTarget(avoidWakingSleep(reachablePool));
        if (wineMistTarget && Math.random() < wineMistFocusChance) {
          this.lastTargetReasonTag = '🔥 [อ่านเกม: ล่าเป้าฝนสุรา]';
          return [wineMistTarget];
        }
        const weakTarget = findWeakElementTarget(reachablePool);
        if (weakTarget && Math.random() < 0.35 * iqTargetScale) {
          this.lastTargetReasonTag = '⚡ [อ่านธาตุ: ล่าเป้าแพ้ทาง]';
          return [weakTarget];
        }
      }
      if (midEnemies.length > 0 && Math.random() < 0.20) {
        const sameColMid = midEnemies.find(f => f.pos.col === attacker.pos.col);
        if (sameColMid) return [sameColMid];
        midEnemies.sort((a, b) => a.hp - b.hp);
        return [midEnemies[0]];
      }
      return pickFrontmostTarget();
    }

    // 3. Assassin แถวกลาง: จับสัญญาณชีพศัตรูทุกแถว -> ตัดกำลังซัพพอร์ต (25%) -> ล่าธาตุแพ้ทาง (35%)
    if (row === 'mid' && role === 'Assassin') {
      const vitals = evaluateEnemyVitals(livingEnemies);
      const execTarget = vitals.bothTarget || vitals.lowHpTarget;
      if (execTarget && Math.random() < Math.min(0.95, 0.70 + natureExecBonus)) {
        this.lastTargetReasonTag = '🩸 [จับสัญญาณชีพ: ล่าปิดฉาก]';
        return [execTarget];
      }
      if (vitals.heavyDebuffTarget && Math.random() < 0.45) {
        this.lastTargetReasonTag = '🩸 [จับสัญญาณชีพ: ล่าซ้ำเติม]';
        return [vitals.heavyDebuffTarget];
      }
      if (iqTargetScale > 0) {
        const sleepNuke = findSleepWakeNukeTarget(livingEnemies);
        if (sleepNuke && Math.random() < 0.85 * iqTargetScale) {
          this.lastTargetReasonTag = '💤 [ปลุกสังหาร: คริการันตี ×1.3!]';
          return [sleepNuke];
        }
        if (isCastingInterruptSkill || actorStance === 'control') {
          const intRes = findUltOrAtbInterruptTarget(livingEnemies);
          if (intRes && Math.random() < Math.min(0.95, (0.65 + controlInterruptBonus) * iqTargetScale)) {
            this.lastTargetReasonTag = intRes.reasonTag;
            return [intRes.target];
          }
        }
        const dotSpread = findUncappedDotTarget(livingEnemies);
        if (dotSpread && Math.random() < 0.65 * iqTargetScale) {
          this.lastTargetReasonTag = '☠️ [อ่านเกม: กระจาย DoT ไม่ชนเพดาน]';
          return [dotSpread];
        }
        const focusTarget = findSquadFocusTarget(livingEnemies);
        if (focusTarget && Math.random() < Math.min(0.85, (0.60 + aggressiveFocusBonus) * iqTargetScale)) {
          this.lastTargetReasonTag = '🎯 [รุมปิดจ็อบ: เป้าหมายโฟกัสร่วม]';
          return [focusTarget];
        }
        const enemySupporters = avoidWakingSleep(livingEnemies).filter(e => HERO_MAP.get(e.id)?.role === 'Supporter');
        if (enemySupporters.length > 0 && Math.random() < Math.min(0.85, (0.25 + natureExecBonus) * iqTargetScale)) {
          enemySupporters.sort((a, b) => a.hp - b.hp);
          this.lastTargetReasonTag = '🗡️ [ตัดกำลัง: ล่าสายซัพพอร์ต]';
          return [enemySupporters[0]];
        }
        const wineMistTarget = findWineMistTarget(livingEnemies);
        if (wineMistTarget && Math.random() < wineMistFocusChance) {
          this.lastTargetReasonTag = '🔥 [อ่านเกม: ล่าเป้าฝนสุรา]';
          return [wineMistTarget];
        }
        const weakTarget = findWeakElementTarget(livingEnemies);
        if (weakTarget && Math.random() < 0.35 * iqTargetScale) {
          this.lastTargetReasonTag = '⚡ [อ่านธาตุ: ล่าเป้าแพ้ทาง]';
          return [weakTarget];
        }
      }
    }

    const frontmostRow = this.getFrontmostLivingRow(opposingSquad);
    const frontmostPool = frontmostRow
      ? livingEnemies.filter(f => f.pos.row === frontmostRow)
      : livingEnemies;
    // Assassin / Controller / Supporter ที่ยืนแถวหน้า ไม่สามารถล้วงโจมตีข้ามไปแถวกลางและหลังได้
    const isFrontlineNoBypass =
      row === 'front' && (role === 'Assassin' || role === 'Controller' || role === 'Supporter');

    // 4. Controller (ตัวป่วน): เน้นป่วนศัตรูที่มีบัพและเลือดสูง (จำกัดเฉพาะแถวหน้าสุดเมื่อยืนหน้า) -> ล่าธาตุแพ้ทาง (35%)
    if (role === 'Controller') {
      const controllerPool = isFrontlineNoBypass ? frontmostPool : livingEnemies;
      const disruptScale =
        (row === 'mid' || row === 'back' ? 1.0 : 0.6) *
        (aiIq <= 1 ? 0.5 : aiIq === 2 ? 0.75 : 1.0);
      const disrupt = evaluateControllerDisruptorTargets(controllerPool);
      if (iqTargetScale > 0 && (isCastingInterruptSkill || controllerPool.length > 1)) {
        const intRes = findUltOrAtbInterruptTarget(controllerPool);
        if (intRes && Math.random() < (isCastingInterruptSkill ? 0.80 : 0.45) * disruptScale) {
          this.lastTargetReasonTag = intRes.reasonTag;
          return [intRes.target];
        }
      }
      const ctrlDotSpread = findUncappedDotTarget(controllerPool);
      if (ctrlDotSpread && Math.random() < 0.70 * disruptScale) {
        this.lastTargetReasonTag = '☠️ [อ่านเกม: กระจาย DoT ไม่ชนเพดาน]';
        return [ctrlDotSpread];
      }
      if (disrupt.buffedHighHpTarget && Math.random() < 0.75 * disruptScale) {
        this.lastTargetReasonTag = '🔮 [ป่วนแนวรบ: ขัดตัวบัพเลือดสูง]';
        return [disrupt.buffedHighHpTarget];
      }
      if (disrupt.mostBuffedTarget && Math.random() < 0.60 * disruptScale) {
        this.lastTargetReasonTag = '🔮 [ป่วนแนวรบ: ล้าง/กดดันตัวมีบัพ]';
        return [disrupt.mostBuffedTarget];
      }
      if (disrupt.highHpTarget && Math.random() < 0.50 * disruptScale) {
        this.lastTargetReasonTag = '🔮 [ป่วนแนวรบ: คุมตัวเลือดสูง]';
        return [disrupt.highHpTarget];
      }
      if (iqTargetScale > 0) {
        const wineMistTarget = findWineMistTarget(controllerPool);
        if (wineMistTarget && Math.random() < wineMistFocusChance) {
          this.lastTargetReasonTag = '🔥 [อ่านเกม: ล่าเป้าฝนสุรา]';
          return [wineMistTarget];
        }
        const weakTarget = findWeakElementTarget(controllerPool);
        if (weakTarget && Math.random() < 0.35 * iqTargetScale) {
          this.lastTargetReasonTag = '⚡ [อ่านธาตุ: ล่าเป้าแพ้ทาง]';
          return [weakTarget];
        }
      }
    } else if (iqTargetScale > 0) {
      const isStriker = role === 'Striker';
      const frontMidRaw = livingEnemies.filter(f => f.pos.row === 'front' || f.pos.row === 'mid');
      const frontMidPool = frontMidRaw.length > 0 ? frontMidRaw : livingEnemies;

      // - Assassin / Supporter ยืนแถวหน้า: เลือกได้เฉพาะแถวหน้าสุดที่มีชีวิต (ห้ามล้วงกลาง/หลัง)
      // - Striker ทุกแถว: จำกัดระยะเฉพาะแถวหน้า/แถวกลางเท่านั้น (ห้ามล้วงแถวหลัง)
      const wineMistPool = isFrontlineNoBypass
        ? frontmostPool
        : isStriker
          ? frontMidPool
          : livingEnemies;
      const wineMistTarget = findWineMistTarget(wineMistPool);
      if (wineMistTarget && Math.random() < wineMistFocusChance) {
        this.lastTargetReasonTag = '🔥 [อ่านเกม: ล่าเป้าฝนสุรา]';
        return [wineMistTarget];
      }
      if (isStriker || role === 'Assassin') {
        // - Assassin แถวหน้า: โจมตีได้เฉพาะแถวหน้าสุดที่มีชีวิต (ห้ามล้วงกลาง/หลัง)
        // - Striker ทุกแถว: ล่าธาตุแพ้ทางเฉพาะแถวหน้า/แถวกลาง (ห้ามล้วงแถวหลัง)
        // - Assassin แถวอื่น (หลัง): ล่าธาตุแพ้ทางได้ทุกแถว
        const weakPool = isFrontlineNoBypass
          ? frontmostPool
          : isStriker
            ? frontMidPool
            : livingEnemies;
        const weakTarget = findWeakElementTarget(weakPool);
        if (weakTarget && Math.random() < 0.35 * iqTargetScale) {
          this.lastTargetReasonTag = '⚡ [อ่านธาตุ: ล่าเป้าแพ้ทาง]';
          return [weakTarget];
        }
      }
    }

    // 5. สัดส่วนเจาะแนวหลังเดิม (Backline Infiltration — ปิดสำหรับ Assassin/Controller/Supporter แถวหน้า และ Striker ทุกแถว)
    const isBacklineBlocked = isFrontlineNoBypass || role === 'Striker';
    const backlineChance = isBacklineBlocked ? 0 : normalizeBacklineChance(heroMeta?.backlineChance);
    const canInfiltrate = backlineChance > 0 && Math.random() < backlineChance;

    if (canInfiltrate) {
      // เล็งศัตรูแถวหลังสุดที่มีชีวิต (back -> mid -> front)
      const reversedRows: GridRow[] = ['back', 'mid', 'front'];
      for (const r of reversedRows) {
        const rowEnemies = livingEnemies.filter(f => f.pos.row === r);
        if (rowEnemies.length > 0) {
          rowEnemies.sort((a, b) => a.hp - b.hp);
          return [rowEnemies[0]];
        }
      }
    }

    // เป้าหมายปกติ: เล็งแถวหน้าสุดที่ยังมีชีวิต
    return pickFrontmostTarget();
  }

  /**
   * คืนรายชื่อศัตรูที่ตัวละครนี้สามารถเลือกโจมตีแบบเดี่ยวได้อย่างถูกกฎ 3×3 (Taunt, Tank, Striker, Assassin/Controller/Supporter, isFrontlineNoBypass)
   */
  public getLegalSingleEnemyTargets(attacker: TeamFighterState): {
    targets: TeamFighterState[];
    lockedReasonBySlot: Record<number, string>;
  } {
    const opposingSquad = this.getOpposingSquad(attacker.side);
    const livingEnemies = this.getLivingFighters(opposingSquad);
    const lockedReasonBySlot: Record<number, string> = {};
    if (!livingEnemies.length) return { targets: [], lockedReasonBySlot };

    // 1) ติดสถานะยั่วยุ (Taunt): บังคับตีเฉพาะผู้ยั่วยุ
    const tauntEff = attacker.effects.find(e => e.type === 'taunt');
    if (tauntEff) {
      const taunter = tauntEff.sourceId
        ? livingEnemies.find(f => f.id === tauntEff.sourceId || `${f.side}_${f.slotIndex}` === tauntEff.sourceId)
        : livingEnemies[0];
      const allowed = taunter ? [taunter] : [livingEnemies[0]];
      for (const e of livingEnemies) {
        if (!allowed.includes(e)) lockedReasonBySlot[e.slotIndex] = '🛡️ ติดยั่วยุ';
      }
      return { targets: allowed, lockedReasonBySlot };
    }

    const heroMeta = HERO_MAP.get(attacker.id);
    const role = heroMeta?.role || attacker.role || '';
    const row = attacker.pos.row;
    const frontRow = this.getFrontmostLivingRow(opposingSquad);
    const frontPool = frontRow ? livingEnemies.filter(f => f.pos.row === frontRow) : livingEnemies;

    // 2) Tank: ตีได้เฉพาะแถวหน้าสุดที่มีชีวิต
    if (role === 'Tank') {
      for (const e of livingEnemies) {
        if (!frontPool.includes(e)) lockedReasonBySlot[e.slotIndex] = '🔒 แทงก์ตีแถวหน้า';
      }
      return { targets: frontPool, lockedReasonBySlot };
    }

    // 3) Assassin / Controller / Supporter ที่ยืนแถวหน้า: ห้ามล้วงข้ามแนวไปแถวกลาง/หลัง
    if (row === 'front' && (role === 'Assassin' || role === 'Controller' || role === 'Supporter')) {
      for (const e of livingEnemies) {
        if (!frontPool.includes(e)) lockedReasonBySlot[e.slotIndex] = '🔒 แถวหน้าห้ามล้วง';
      }
      return { targets: frontPool, lockedReasonBySlot };
    }

    // 4) Striker: ตีได้แถวหน้าและแถวกลาง (หากหมดทั้ง 2 แถวจึงจะตีแถวหลังได้)
    if (role === 'Striker') {
      const frontMid = livingEnemies.filter(f => f.pos.row === 'front' || f.pos.row === 'mid');
      const allowed = frontMid.length > 0 ? frontMid : livingEnemies;
      for (const e of livingEnemies) {
        if (!allowed.includes(e)) lockedReasonBySlot[e.slotIndex] = '🔒 แถวหลัง';
      }
      return { targets: allowed, lockedReasonBySlot };
    }

    // 5) Assassin / Controller / Supporter (แถวกลาง/หลัง): ตีได้ครบทั้ง 3 แถว
    return { targets: livingEnemies, lockedReasonBySlot };
  }

  /**
   * เดินเกจ ATB ไปจนถึงตัวละครถัดไปที่พร้อมออกแอ็กชัน (ใช้สำหรับโหมดเลือกเป้าเองแบบ Semi-Manual)
   * โดยไม่กระทบ stepRound() เดิมสำหรับโหมด Auto / Test
   */
  public prepareNextAtbAction(): PreparedAtbAction | null {
    if (this.winner) return null;
    if (this.isSquadWiped(this.squadA)) {
      this.winner = 'B';
      return null;
    }
    if (!this.options.bossRushMode && this.isSquadWiped(this.squadB)) {
      this.winner = 'A';
      return null;
    }

    const roundStartEvents: TurnEvent[] = [];
    if (!this.manualRoundActive) {
      this.round++;
      this.manualRoundActive = true;
      this.manualRoundSteps = 0;
      this.pendingEndOfRoundTicks.clear();
      activePendingEndOfRoundTicks2v2 = this.pendingEndOfRoundTicks;

      const prevLogLen = this.logs.length;
      const bossRushBoss = this.options.bossRushMode ? this.squadB.fighters[0] ?? null : null;
      if (bossRushBoss) this.checkBossRushPhaseAndStagger(bossRushBoss);

      if (this.options.enableCampaignEnrage && !this.options.bossRushMode) {
        const warnTurn = this.options.campaignEnrageWarnTurn ?? CAMPAIGN_ENRAGE_WARN_TURN;
        const enrageTurn = this.options.campaignEnrageTurn ?? CAMPAIGN_ENRAGE_TURN;
        const livingEnemies = this.getLivingFighters(this.squadB);
        const leadEnemy = livingEnemies[0];
        if (this.round === warnTurn && !this.campaignEnrageWarned && leadEnemy) {
          this.campaignEnrageWarned = true;
          this.logs.push({
            turn: this.round,
            actorSide: 'B',
            actorName: leadEnemy.name,
            targetName: '-',
            actionType: 'ability',
            actionName: `⚠️ ศัตรูเริ่มสะสมความโกรธเกรี้ยว (คลั่งในอีก ${Math.max(1, enrageTurn - warnTurn)} เทิร์น)`,
            damage: 0,
            healed: 0,
            shieldGained: 0,
            isCrit: false,
            isMiss: false,
            elementMult: 1,
            appliedEffects: [],
            message: `[เทิร์น ${this.round}] ⚠️ บรรยากาศตึงเครียด! ศัตรูเริ่มสะสมความโกรธเกรี้ยว หากไม่รีบปิดฉากจะเข้าสู่โหมดคลั่งในเทิร์นที่ ${enrageTurn}!`,
            snapshot: this.captureSnapshot(),
          });
        }
        if (this.round >= enrageTurn && !this.campaignEnrageTriggered && livingEnemies.length > 0) {
          for (const enemy of livingEnemies) {
            if (!enemy.effects.some(e => e.type === 'campaign_enrage')) {
              enemy.effects.push({ type: 'campaign_enrage', duration: 9999 });
            }
          }
          if (leadEnemy) {
            this.campaignEnrageTriggered = true;
            this.logs.push({
              turn: this.round,
              actorSide: 'B',
              actorName: leadEnemy.name,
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
              message: `[เทิร์น ${this.round}] 🩸 ศัตรูเข้าสู่โหมดคลั่งขีดสุด! ร่างกายแผ่ไอสีแดงเลือด พลังโจมตีเพิ่มขึ้น 5 เท่า (ATK ×5)!`,
              snapshot: this.captureSnapshot(),
            });
          }
        }
      }

      if (this.options.enablePvpFever && this.round >= (this.options.pvpFeverStartRound ?? 12)) {
        const feverStep = this.round - (this.options.pvpFeverStartRound ?? 12) + 1;
        const allAliveFever = [
          ...this.getLivingFighters(this.squadA),
          ...this.getLivingFighters(this.squadB),
        ];
        for (const u of allAliveFever) {
          u.baseStats.atk = Math.round(u.baseStats.atk * 1.15);
        }
        const leadAny = allAliveFever[0];
        if (leadAny) {
          this.logs.push({
            turn: this.round,
            actorSide: leadAny.side,
            actorName: 'ลานประลอง PvP',
            targetName: '-',
            actionType: 'ability',
            actionName: `🔥 Fever Time รอบที่ ${this.round}! (ATK ทุกตัว +15% สะสมขั้น ${feverStep})`,
            damage: 0,
            healed: 0,
            shieldGained: 0,
            isCrit: false,
            isMiss: false,
            elementMult: 1,
            appliedEffects: [],
            message: `[รอบ ${this.round}] 🔥 ช่วงตัดสิน Fever Time! พลังโจมตีของสัตว์เลี้ยงทั้งสองฝั่งพุ่งสูงขึ้น (+15% สะสม)`,
            snapshot: this.captureSnapshot(),
          });
        }
      }

      if (this.logs.length > prevLogLen) {
        roundStartEvents.push(...this.logs.slice(prevLogLen));
      }
    }

    const livingNow = [
      ...this.getLivingFighters(this.squadA),
      ...this.getLivingFighters(this.squadB),
    ];
    if (!livingNow.length) {
      this.winner = 'DRAW';
      return null;
    }

    let minDt = Infinity;
    const rateMap = new Map<TeamFighterState, number>();
    for (const f of livingNow) {
      const spd = getEffectiveStats(f, this.options.enableAbilities).spd;
      const rate = computeAtbRate(spd);
      rateMap.set(f, rate);
      const dt = Math.max(0, (ATB_MAX - (f.atb ?? 0)) / rate);
      if (dt < minDt) minDt = dt;
    }
    if (!Number.isFinite(minDt)) return null;

    const atbStart = {
      teamA: this.squadA.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
      teamB: this.squadB.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
    };
    this.pendingAtbStart = atbStart;

    for (const f of livingNow) {
      const rate = rateMap.get(f) ?? computeAtbRate(1);
      f.atb = (f.atb ?? 0) + rate * minDt;
    }
    this.atbRoundClockSec += minDt;

    livingNow.sort((a, b) => {
      const diffAtb = (b.atb ?? 0) - (a.atb ?? 0);
      if (Math.abs(diffAtb) > 0.001) return diffAtb;
      const diffRate = (rateMap.get(b) ?? 0) - (rateMap.get(a) ?? 0);
      if (diffRate !== 0) return diffRate;
      return a.side === 'A' ? -1 : 1;
    });

    const actor = livingNow[0];
    if (!actor || actor.hp <= 0) return null;

    const preActionAtb = {
      teamA: this.squadA.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
      teamB: this.squadB.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
    };
    this.pendingPreActionAtb = preActionAtb;
    this.pendingAtbWaitSec = minDt;
    this.pendingAtbActorToReset = actor;
    this.preparedAtbActor = actor;

    const actorSquad = actor.side === 'A' ? this.squadA : this.squadB;
    const resolvedActorSlot = actorSquad.fighters.indexOf(actor);
    this.currentTurnActorSlot = resolvedActorSlot >= 0 ? resolvedActorSlot : undefined;

    const isHardCcSkipped =
      hasStatus(actor, 'stun') ||
      hasStatus(actor, 'freeze') ||
      hasStatus(actor, 'sleep') ||
      hasStatus(actor, 'stone_curse');
    const legalRes = actor.side === 'A'
      ? this.getLegalSingleEnemyTargets(actor)
      : { targets: [], lockedReasonBySlot: {} as Record<number, string> };
    const heroMeta = HERO_MAP.get(actor.id);

    return {
      actorSide: actor.side,
      actorSlot: resolvedActorSlot >= 0 ? resolvedActorSlot : actor.slotIndex,
      actorName: actor.name,
      actorRole: heroMeta?.role || actor.role || '',
      isHardCcSkipped,
      legalEnemySlots: legalRes.targets.map(t => t.slotIndex),
      lockedReasonBySlot: legalRes.lockedReasonBySlot,
      atbStart,
      preActionAtb,
      waitSec: minDt,
      roundStartEvents,
    };
  }

  /**
   * ดำเนินการเทิร์นของตัวละครที่เตรียมไว้จาก prepareNextAtbAction()
   * พร้อมรับ manualTargetSlot (ถ้าผู้เล่นคลิกเลือกเป้าเอง) และคืนอีเวนต์ที่เกิดขึ้นทันที
   */
  public executePreparedAtbAction(manualTargetSlot?: number | null): {
    events: TurnEvent[];
    roundCompleted: boolean;
    battleFinished: boolean;
  } {
    const actor = this.preparedAtbActor;
    if (!actor || this.winner) {
      return { events: [], roundCompleted: false, battleFinished: Boolean(this.winner) };
    }
    this.preparedAtbActor = null;
    this.manualTargetOverrideSlot = actor.side === 'A' && manualTargetSlot !== undefined ? manualTargetSlot : null;
    activePendingEndOfRoundTicks2v2 = this.pendingEndOfRoundTicks;

    const logStartIdx = this.logs.length;
    const bossRushBoss = this.options.bossRushMode ? this.squadB.fighters[0] ?? null : null;
    const preBossHp = bossRushBoss ? bossRushBoss.hp : 0;

    try {
      this.executeFighterTurn(actor);
      if (this.pendingAtbActorToReset) {
        this.pendingAtbActorToReset.atb = Math.max(0, (this.pendingAtbActorToReset.atb ?? 0) - ATB_MAX);
        this.pendingAtbActorToReset = null;
      }
      this.flushActorStatusTicks(actor);
      actor.atbPushbackUsedThisCycle = 0;
      actor.bleedOnHitCountThisCycle = 0;
      if (this.logs.length > logStartIdx) {
        this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
      }
      if (bossRushBoss) {
        const deltaDmg = Math.max(0, Math.round(preBossHp - bossRushBoss.hp));
        if (deltaDmg > 0) this.bossRushTotalDamage += deltaDmg;
        if (bossRushBoss.hp <= 1000) bossRushBoss.hp = this.options.bossRushBossHp;
        this.checkBossRushPhaseAndStagger(bossRushBoss, actor.side === 'A' && deltaDmg > 0);
      }
    } finally {
      this.manualTargetOverrideSlot = null;
      this.pendingAtbStart = null;
      this.pendingPreActionAtb = null;
      this.pendingAtbWaitSec = null;
      this.pendingAtbActorToReset = null;
      this.currentTurnActorSlot = undefined;
      activePendingEndOfRoundTicks2v2 = null;
      activeCurrentTurnActor2v2 = null;
      activeCurrentTurnPreEffects2v2 = null;
    }

    this.manualRoundSteps++;
    let roundCompleted = false;

    if (this.isSquadWiped(this.squadA)) {
      this.pendingEndOfRoundTicks.clear();
      this.winner = 'B';
      if (this.logs.length > 0) this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
      this.manualRoundActive = false;
    } else if (!this.options.bossRushMode && this.isSquadWiped(this.squadB)) {
      this.pendingEndOfRoundTicks.clear();
      this.winner = 'A';
      if (this.logs.length > 0) this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
      this.manualRoundActive = false;
    } else if (this.atbRoundClockSec >= VIRTUAL_ROUND_SEC || this.manualRoundSteps >= 16) {
      if (this.atbRoundClockSec >= VIRTUAL_ROUND_SEC) {
        this.atbRoundClockSec = Math.max(0, this.atbRoundClockSec % VIRTUAL_ROUND_SEC);
      }
      this.flushEndOfRoundStatusTicks();
      this.tickPlayerWandAfterRound();
      this.manualRoundActive = false;
      roundCompleted = true;

      if (this.options.bossRushMode && this.round >= this.options.bossRushMaxRounds) {
        this.winner = 'A';
      } else if (this.round >= this.options.maxTurns) {
        if (this.options.enableCampaignEnrage) {
          this.winner = 'B';
        } else {
          const hpPctA =
            this.squadA.fighters.reduce((s, f) => s + Math.max(0, f.hp), 0) /
            Math.max(1, this.squadA.fighters.reduce((s, f) => s + f.baseStats.maxHp, 0));
          const hpPctB =
            this.squadB.fighters.reduce((s, f) => s + Math.max(0, f.hp), 0) /
            Math.max(1, this.squadB.fighters.reduce((s, f) => s + f.baseStats.maxHp, 0));
          this.winner = hpPctA > hpPctB ? 'A' : hpPctB > hpPctA ? 'B' : 'DRAW';
        }
      }
      if (this.logs.length > 0) {
        this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
      }
    }

    return {
      events: this.logs.slice(logStartIdx),
      roundCompleted,
      battleFinished: Boolean(this.winner),
    };
  }

  /**
   * ดำเนินการ 1 รอบ (Round):
   * 1. นำนักสู้ทุกคนที่ยังมีชีวิตมาจัดคิวตาม SPD (Individual Speed Queue)
   * 2. แต่ละตัวออกแอ็กชันตามลำดับคิว
   */
  /** ตรวจสอบและอัปเดตเฟส + กลไก Stagger + ภูมิคุ้มกันสถานะของโหมด Boss Rush */
  private checkBossRushPhaseAndStagger(boss: TeamFighterState, hitOccurred = false): void {
    if (!this.options.bossRushMode) return;

    // ภูมิคุ้มกันสถานะผิดปกติทุกชนิด 100% (กวาดล้างป้องกันกรณีมีการยัดสถานะลบตรงเข้า effects)
    if (boss.effects.length > 0) {
      boss.effects = boss.effects.filter(e => !isNegativeStatusType(e.type, e.value));
    }

    const prevPhase = this.bossRushPhase;
    const nextPhase: 1 | 2 | 3 = this.round >= 7 ? 3 : this.round >= 4 ? 2 : 1;
    if (nextPhase !== prevPhase) {
      this.bossRushPhase = nextPhase;
      const mult = nextPhase === 3 ? 1.45 : nextPhase === 2 ? 1.20 : 1.0;
      boss.baseStats.atk = Math.round(this.bossRushBaseAtk * mult);
      this.recordEvent({
        turn: this.round,
        actorSide: 'B',
        actorName: boss.name,
        targetName: '-',
        actionType: 'status',
        actionName: `Phase ${nextPhase}`,
        damage: 0,
        healed: 0,
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: [`ATK +${Math.round((mult - 1) * 100)}%`, '🛡️ ต้านสถานะ 100%'],
        message:
          nextPhase === 2
            ? `[รอบ ${this.round}] 🔥 ${boss.name} เข้าสู่ Phase 2: พิโรธ! (ATK +20% · โจมตีสะสมครบ 6 ครั้งเพื่อทำให้เกราะแตก!)`
            : `[รอบ ${this.round}] 💀 ${boss.name} เข้าสู่ Phase 3: คลั่งสุดขีด! (ATK +45%)`,
      });
    }

    if (hitOccurred && this.round >= 4) {
      this.bossRushPhaseHitCount++;
    }

    // กลไก Stagger (ตั้งแต่ Phase 2 / รอบ 4 ขึ้นไป): โจมตีบอสสะสมครบ 6 ครั้ง -> เกราะแตก (รับดาเมจ ×1.35 นาน 1 รอบ โดยไม่ติดสถานะผิดปกติ)
    if (
      this.round >= 4 &&
      this.bossRushLastStaggerRound < this.round &&
      this.bossRushPhaseHitCount >= 6
    ) {
      this.bossRushPhaseHitCount = 0;
      this.bossRushLastStaggerRound = this.round;
      this.bossRushStaggerActiveUntilRound = this.round + 1;
      this.bossRushStaggerTriggers++;
      this.recordEvent({
        turn: this.round,
        actorSide: 'A',
        actorName: boss.name,
        targetName: boss.name,
        actionType: 'status',
        actionName: 'Stagger เกราะแตก',
        damage: 0,
        healed: 0,
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: ['💥 Stagger! รับดาเมจ ×1.35 (1 รอบ)'],
        message: `[รอบ ${this.round}] 💥 เกราะบอสแตก (Stagger)! ทีมระดมโจมตีครบ 6 ครั้งใส่ ${boss.name} รับดาเมจ +35% นาน 1 รอบ!`,
      });
    }
  }

  public stepRound(): boolean {
    if (this.winner) return true;
    this.round++;

    const bossRushBoss = this.options.bossRushMode ? this.squadB.fighters[0] ?? null : null;
    if (bossRushBoss) {
      this.checkBossRushPhaseAndStagger(bossRushBoss);
    }

    // โหมดเนื้อเรื่อง: เตือนและเข้าโหมดคลั่ง (ATK ×5) ตามเกณฑ์เทิร์น (ปกติ 25/30 • ยาก 20/25)
    if (this.options.enableCampaignEnrage && !this.options.bossRushMode) {
      const warnTurn = this.options.campaignEnrageWarnTurn ?? CAMPAIGN_ENRAGE_WARN_TURN;
      const enrageTurn = this.options.campaignEnrageTurn ?? CAMPAIGN_ENRAGE_TURN;
      const livingEnemies = this.getLivingFighters(this.squadB);
      const leadEnemy = livingEnemies[0];
      if (this.round === warnTurn && !this.campaignEnrageWarned && leadEnemy) {
        this.campaignEnrageWarned = true;
        this.logs.push({
          turn: this.round,
          actorSide: 'B',
          actorName: leadEnemy.name,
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
          message: `[เทิร์น ${this.round}] ⚠️ คำเตือน! พลังความคลั่งของศัตรูกำลังปะทุ — ศัตรูจะเข้าสู่โหมดคลั่งขีดสุด (ATK ×5) ในเทิร์นที่ ${enrageTurn}! รีบเตรียมรับมือและปิดฉากการต่อสู้!`,
          snapshot: this.captureSnapshot(),
        });
      }
      if (this.round >= enrageTurn && livingEnemies.length > 0) {
        for (const enemy of livingEnemies) {
          if (!enemy.effects.some(e => e.type === 'campaign_enrage')) {
            enemy.effects.push({ type: 'campaign_enrage', duration: 9999 });
          }
        }
        if (!this.campaignEnrageTriggered && leadEnemy) {
          this.campaignEnrageTriggered = true;
          this.logs.push({
            turn: this.round,
            actorSide: 'B',
            actorName: leadEnemy.name,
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
            message: `[เทิร์น ${this.round}] 🩸 ศัตรูเข้าสู่โหมดคลั่งขีดสุด! ร่างกายแผ่ไอสีแดงเลือด พลังโจมตีเพิ่มขึ้น 5 เท่า (ATK ×5)!`,
            snapshot: this.captureSnapshot(),
          });
        }
      }
    }

    // กฎ PvP Sudden Death (Fever Time ตั้งแต่รอบที่ 12+ เพิ่มพลังโจมตีทั้งสองฝั่งเร่งปิดเกม)
    if (this.options.enablePvpFever && this.round >= (this.options.pvpFeverStartRound ?? 12)) {
      const feverStep = this.round - (this.options.pvpFeverStartRound ?? 12) + 1;
      const allAliveFever = [
        ...this.getLivingFighters(this.squadA),
        ...this.getLivingFighters(this.squadB),
      ];
      for (const u of allAliveFever) {
        u.baseStats.atk = Math.round(u.baseStats.atk * 1.15);
      }
      const leadAny = allAliveFever[0];
      if (leadAny) {
        this.logs.push({
          turn: this.round,
          actorSide: leadAny.side,
          actorName: 'ลานประลอง PvP',
          targetName: '-',
          actionType: 'ability',
          actionName: `🔥 Fever Time รอบที่ ${this.round}! (ATK ทุกตัว +15% สะสมขั้น ${feverStep})`,
          damage: 0,
          healed: 0,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [],
          message: `[รอบ ${this.round}] 🔥 ช่วงตัดสิน Fever Time! พลังโจมตีของสัตว์เลี้ยงทั้งสองฝั่งพุ่งสูงขึ้น (+15% สะสม)`,
          snapshot: this.captureSnapshot(),
        });
      }
    }

    // เก็บรายชื่อนักสู้ที่มีชีวิตจากทั้งสองฝั่ง
    const allLiving = [
      ...this.getLivingFighters(this.squadA),
      ...this.getLivingFighters(this.squadB),
    ];

    if (!allLiving.length) {
      this.winner = 'DRAW';
      return true;
    }

    this.pendingEndOfRoundTicks.clear();
    activePendingEndOfRoundTicks2v2 = this.pendingEndOfRoundTicks;

    try {
      if (this.options.turnSystem !== 'round') {
        // ★ Discrete Turn-Based ATB + Fixed Virtual Round Clock (2.60 วิ/รอบ — ความเร็วอิสระไม่หักล้างกันเอง) ★
        let steps = 0;

        while (this.atbRoundClockSec < VIRTUAL_ROUND_SEC && steps < 16) {
          if (this.isSquadWiped(this.squadA)) {
            this.pendingEndOfRoundTicks.clear();
            this.winner = 'B';
            if (this.logs.length > 0) this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
            return true;
          }
          if (!this.options.bossRushMode && this.isSquadWiped(this.squadB)) {
            this.pendingEndOfRoundTicks.clear();
            this.winner = 'A';
            if (this.logs.length > 0) this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
            return true;
          }

          const livingNow = [
            ...this.getLivingFighters(this.squadA),
            ...this.getLivingFighters(this.squadB),
          ];
          if (!livingNow.length) break;

          let minDt = Infinity;
          const rateMap = new Map<TeamFighterState, number>();
          for (const f of livingNow) {
            const spd = getEffectiveStats(f, this.options.enableAbilities).spd;
            const rate = computeAtbRate(spd);
            rateMap.set(f, rate);
            const dt = Math.max(0, (ATB_MAX - (f.atb ?? 0)) / rate);
            if (dt < minDt) minDt = dt;
          }
          if (!Number.isFinite(minDt)) break;

          this.pendingAtbStart = {
            teamA: this.squadA.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
            teamB: this.squadB.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
          };

          for (const f of livingNow) {
            const rate = rateMap.get(f) ?? computeAtbRate(1);
            f.atb = (f.atb ?? 0) + rate * minDt;
          }
          this.atbRoundClockSec += minDt;

          // เลือกนักสู้ที่เกจ ATB สูงสุด (ถ้าเท่ากันเลือก SPD สูงกว่า -> ฝั่ง A)
          livingNow.sort((a, b) => {
            const diffAtb = (b.atb ?? 0) - (a.atb ?? 0);
            if (Math.abs(diffAtb) > 0.001) return diffAtb;
            const diffRate = (rateMap.get(b) ?? 0) - (rateMap.get(a) ?? 0);
            if (diffRate !== 0) return diffRate;
            return a.side === 'A' ? -1 : 1;
          });
          const actor = livingNow[0];
          if (!actor || actor.hp <= 0) break;

          this.pendingPreActionAtb = {
            teamA: this.squadA.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
            teamB: this.squadB.fighters.map(x => (x.hp <= 0 ? 0 : Math.min(ATB_MAX, Math.round(x.atb ?? 0)))),
          };
          this.pendingAtbWaitSec = minDt;
          this.pendingAtbActorToReset = actor;
          const actorSquad = actor.side === 'A' ? this.squadA : this.squadB;
          const resolvedActorSlot = actorSquad.fighters.indexOf(actor);
          this.currentTurnActorSlot = resolvedActorSlot >= 0 ? resolvedActorSlot : undefined;
          const logStartIdx = this.logs.length;

          const preBossHp = bossRushBoss ? bossRushBoss.hp : 0;
          this.executeFighterTurn(actor);
          if (this.pendingAtbActorToReset) {
            this.pendingAtbActorToReset.atb = Math.max(0, (this.pendingAtbActorToReset.atb ?? 0) - ATB_MAX);
            this.pendingAtbActorToReset = null;
          }
          // Per-Actor Status Tick: ลด duration เฉพาะบนเจ้าของเทิร์นหลังจบแอ็กชัน/ข้ามเทิร์นของตัวเอง (1 รอบของตัวละครนั้น = -1 เทิร์น)
          this.flushActorStatusTicks(actor);
          actor.atbPushbackUsedThisCycle = 0;
          actor.bleedOnHitCountThisCycle = 0;
          if (this.logs.length > logStartIdx) {
            this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
          }
          this.pendingAtbStart = null;
          this.pendingPreActionAtb = null;
          this.pendingAtbWaitSec = null;
          this.currentTurnActorSlot = undefined;

          if (bossRushBoss) {
            const deltaDmg = Math.max(0, Math.round(preBossHp - bossRushBoss.hp));
            if (deltaDmg > 0) this.bossRushTotalDamage += deltaDmg;
            if (bossRushBoss.hp <= 1000) {
              bossRushBoss.hp = this.options.bossRushBossHp;
            }
            this.checkBossRushPhaseAndStagger(bossRushBoss, actor.side === 'A' && deltaDmg > 0);
          }

          steps++;
        }
        if (this.atbRoundClockSec >= VIRTUAL_ROUND_SEC) {
          this.atbRoundClockSec = Math.max(0, this.atbRoundClockSec % VIRTUAL_ROUND_SEC);
        }
      } else {
        // โหมดเดิม (Round-based): จัดเรียงคิวแอ็กชันตาม effective SPD (มากไปน้อย)
        allLiving.sort((a, b) => {
          const spdA = getEffectiveStats(a, this.options.enableAbilities).spd;
          const spdB = getEffectiveStats(b, this.options.enableAbilities).spd;
          return spdB - spdA;
        });

        for (const actor of allLiving) {
          if (actor.hp <= 0) continue; // ตายระหว่างรอบ ข้ามคิว
          if (this.isSquadWiped(this.squadA)) {
            this.pendingEndOfRoundTicks.clear();
            this.winner = 'B';
            if (this.logs.length > 0) this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
            return true;
          }
          if (!this.options.bossRushMode && this.isSquadWiped(this.squadB)) {
            this.pendingEndOfRoundTicks.clear();
            this.winner = 'A';
            if (this.logs.length > 0) this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
            return true;
          }

          const preBossHp = bossRushBoss ? bossRushBoss.hp : 0;
          this.executeFighterTurn(actor);
          if (bossRushBoss) {
            const deltaDmg = Math.max(0, Math.round(preBossHp - bossRushBoss.hp));
            if (deltaDmg > 0) this.bossRushTotalDamage += deltaDmg;
            if (bossRushBoss.hp <= 1000) {
              bossRushBoss.hp = this.options.bossRushBossHp;
            }
            this.checkBossRushPhaseAndStagger(bossRushBoss, actor.side === 'A' && deltaDmg > 0);
          }
        }

        this.flushEndOfRoundStatusTicks();
      }
    } finally {
      this.pendingAtbStart = null;
      this.pendingPreActionAtb = null;
      this.pendingAtbWaitSec = null;
      this.pendingAtbActorToReset = null;
      this.currentTurnActorSlot = undefined;
      activePendingEndOfRoundTicks2v2 = null;
      activeCurrentTurnActor2v2 = null;
      activeCurrentTurnPreEffects2v2 = null;
    }

    if (this.isSquadWiped(this.squadA)) {
      this.winner = 'B';
      if (this.logs.length > 0) this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
      return true;
    }
    if (!this.options.bossRushMode && this.isSquadWiped(this.squadB)) {
      this.winner = 'A';
      if (this.logs.length > 0) this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
      return true;
    }

    if (this.options.bossRushMode && this.round >= this.options.bossRushMaxRounds) {
      this.winner = 'A';
      if (this.logs.length > 0) this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
      return true;
    }

    if (this.round >= this.options.maxTurns) {
      // ครบจำนวนรอบสูงสุด (maxTurns): ในด่านผจญภัย (enableCampaignEnrage) หากยังกำจัดศัตรูไม่หมดถือว่าแพ้ (ฝั่ง B ชนะ)
      // ส่วนโหมด PvP / Sandbox ตัดสินด้วย % HP รวมที่เหลือ
      if (this.options.enableCampaignEnrage) {
        this.winner = 'B';
      } else {
        const hpPctA = this.squadA.fighters.reduce((s, f) => s + Math.max(0, f.hp), 0) /
          Math.max(1, this.squadA.fighters.reduce((s, f) => s + f.baseStats.maxHp, 0));
        const hpPctB = this.squadB.fighters.reduce((s, f) => s + Math.max(0, f.hp), 0) /
          Math.max(1, this.squadB.fighters.reduce((s, f) => s + f.baseStats.maxHp, 0));
        this.winner = hpPctA > hpPctB ? 'A' : hpPctB > hpPctA ? 'B' : 'DRAW';
      }
      if (this.logs.length > 0) this.logs[this.logs.length - 1].snapshot = this.captureSnapshot();
      return true;
    }

    return false;
  }

  private executeFighterTurn(f: TeamFighterState) {
    this.totalActions++;
    const preTurnEffects = new Map<ActiveEffect, number>();
    for (const ef of f.effects) {
      preTurnEffects.set(ef, ef.duration);
    }
    this.currentTurnPreEffects = preTurnEffects;
    activeCurrentTurnActor2v2 = f;
    activeCurrentTurnPreEffects2v2 = preTurnEffects;

    // 1. จัดการ DoT (เผาไหม้/พิษ/คำสาป), Regen, อัสนีคลั่ง และ SP Regen ต้นเทิร์น (ทำงานแม้ติด CC)
    this.processStartOfTurn(f);
    if (f.hp <= 0) {
      this.recordEvent({
        turn: this.round,
        actorSide: f.side,
        actorName: f.name,
        targetName: '-',
        actionType: 'status',
        actionName: 'ล้มลงจากสถานะผิดปกติ',
        damage: 0,
        healed: 0,
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: [],
        message: `[รอบ ${this.round}] ${f.name} (ฝั่ง ${f.side}) ล้มลงในสนาม!`,
      });
      this.currentTurnPreEffects = null;
      activeCurrentTurnActor2v2 = null;
      activeCurrentTurnPreEffects2v2 = null;
      return;
    }

    // 2. ตรวจสอบสถานะสตัน / แช่แข็ง / หลับใหล / กลายเป็นหิน
    if (hasStatus(f, 'stun') || hasStatus(f, 'freeze') || hasStatus(f, 'sleep') || hasStatus(f, 'stone_curse')) {
      const isSleep = hasStatus(f, 'sleep');
      const isStone = hasStatus(f, 'stone_curse');
      const isFreeze = hasStatus(f, 'freeze');
      const skipActionName = isStone
        ? 'กลายเป็นหิน'
        : isSleep
          ? 'หลับใหล'
          : isFreeze
            ? 'แช่แข็ง'
            : 'มึนงง';
      const skipMessage = isStone
        ? `[รอบ ${this.round}] 🗿 ${f.name} (ฝั่ง ${f.side}) กลายเป็นหิน ข้ามแอ็กชัน!`
        : isSleep
          ? `[รอบ ${this.round}] 💤 ${f.name} (ฝั่ง ${f.side}) อยู่ในห้วงหลับใหลลึก ข้ามแอ็กชัน!`
          : isFreeze
            ? `[รอบ ${this.round}] ❄️ ${f.name} (ฝั่ง ${f.side}) ถูกแช่แข็ง ข้ามแอ็กชัน!`
            : `[รอบ ${this.round}] 💫 ${f.name} (ฝั่ง ${f.side}) ติดสถานะสตัน ข้ามแอ็กชัน!`;
      this.recordEvent({
        turn: this.round,
        actorSide: f.side,
        actorName: f.name,
        targetName: '-',
        actionType: 'skip',
        actionName: skipActionName,
        damage: 0,
        healed: 0,
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: [],
        message: skipMessage,
      });
      this.tickStatuses(f);
      return;
    }

    // 2.2 ตรวจสอบสถานะอัมพาต (Paralysis)
    if (hasStatus(f, 'paralysis')) {
      const flinchChance = (skillsData.statusRules as any).paralysis?.flinchChance ?? 0.60;
      if (Math.random() < flinchChance) {
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
          targetName: '-',
          actionType: 'skip',
          actionName: 'อัมพาต',
          damage: 0,
          healed: 0,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [],
          message: `[รอบ ${this.round}] ⚡ ${f.name} (ฝั่ง ${f.side}) เกิดอาการชะงักจากอัมพาต (Paralysis ${Math.round(flinchChance * 100)}%) ข้ามแอ็กชันในเทิร์นนี้!`,
        });
        this.tickStatuses(f);
        return;
      }
    }

    // 2.5 ตรวจสอบสถานะสับสน (Confusion)
    if (hasStatus(f, 'confusion')) {
      if (Math.random() < 0.60) {
        const selfDmg = applyElementalWardAilmentDmgReduction(f, Math.round(f.baseStats.maxHp * 0.12));
        this.applyDamageToTarget(f, selfDmg);
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
          targetName: f.name,
          actionType: 'status',
          actionName: 'สับสน',
          damage: selfDmg,
          healed: 0,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [],
          message: `[รอบ ${this.round}] 🌀 ${f.name} (ฝั่ง ${f.side}) เกิดอาการสับสนอย่างรุนแรง! หันมาทำร้ายตัวเอง -${selfDmg} HP (12% Max HP) และข้ามแอ็กชันในรอบนี้! (HP ${Math.round(f.hp)}/${f.baseStats.maxHp})`,
        });
        this.tickStatuses(f);
        return;
      } else {
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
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
          message: `[รอบ ${this.round}] 🌀 ${f.name} (ฝั่ง ${f.side}) ติดสถานะสับสน แต่สามารถรวบรวมสมาธิตั้งสติได้ และเตรียมออกแอ็กชัน!`,
        });
      }
    }

    // 2.7 เลือดไหลจากการเคลื่อนไหว (Bleed Action Damage)
    if (hasStatus(f, 'bleed')) {
      const bleedBaseHp = f.baseStats.maxHp >= 1_000_000 ? 50_000 : f.baseStats.maxHp;
      const bAct = applyElementalWardAilmentDmgReduction(f, Math.round(bleedBaseHp * skillsData.statusRules.bleed.actionDamageHpPct));
      this.applyDamageToTarget(f, bAct);
      this.recordEvent({
        turn: this.round,
        actorSide: f.side,
        actorName: f.name,
        targetName: f.name,
        actionType: 'status',
        actionName: 'เลือดไหล',
        damage: bAct,
        healed: 0,
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: [],
        message: `[รอบ ${this.round}] 🩸 ${f.name} (ฝั่ง ${f.side}) เสียเลือดจากการเคลื่อนไหว -${bAct} HP! (HP ${Math.round(f.hp)}/${f.baseStats.maxHp})`,
      });
      if (f.hp <= 0) {
        this.tickStatuses(f);
        return;
      }
    }

    // 3. ตรวจสอบไอเท็มถือต่อสู้ (ล้างสถานะ / ฟื้น HP / ฟื้น SP) ก่อนออกแอ็กชัน
    if (f.side === 'A' && f.hp > 0) {
      for (const trig of ['status_check', 'hp_check', 'sp_check'] as const) {
        const res = tryTriggerBattleHeldItem(f, trig, this.consumedHeldItems);
        if (res.triggered) {
          this.recordEvent({
            turn: this.round,
            actorSide: 'A',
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
            message: `[รอบ ${this.round}] 🎒 [ยุทธภัณฑ์ติดตัว] ${f.name} ใช้ [${res.itemName}] → ${res.summary}`,
          });
        }
      }
    }

    // 3. คิดเกจท่าไม้ตาย และตัดสินใจออกท่า (หากไม่ติดใบ้)
    const isSilenced = hasStatus(f, 'silence');
    const sigCfg = getSignatureConfig(f.rarity);
    if (!isSilenced) {
      f.gauge = Math.min(100, f.gauge + sigCfg.gainPerTurn);
    }

    const mySquadSig = f.side === 'A' ? this.squadA : this.squadB;
    const isManualSigQueued = f.side === 'A' && Boolean(mySquadSig.queuedSignature);
    const canCastSig = f.side === 'B' || mySquadSig.autoCastSignature || isManualSigQueued;

    if (!isSilenced && f.gauge >= 100 && canCastSig) {
      const heroMetaSig = HERO_MAP.get(f.id) as { customSigMult?: number } | undefined;
      const sigDmgMult = heroMetaSig?.customSigMult !== undefined ? heroMetaSig.customSigMult : sigCfg.damageMult;
      const aiIqSig: AiIqTier = f.side === 'A' ? this.options.aiIqA : this.options.aiIqB;
      const curHold = (f as TeamFighterState & { sigHoldTurns?: number }).sigHoldTurns ?? 0;
      const holdSig = isManualSigQueued
        ? false
        : shouldHoldSupportSignature({
            sigDmgMult,
            aiIq: aiIqSig,
            holdTurns: curHold,
            alliesOnField: this.getLivingFighters(mySquadSig),
          });
      if (holdSig) {
        (f as TeamFighterState & { sigHoldTurns?: number }).sigHoldTurns = curHold + 1;
      } else {
        (f as TeamFighterState & { sigHoldTurns?: number }).sigHoldTurns = 0;
        if (isManualSigQueued) {
          mySquadSig.queuedSignature = false;
        }
        f.gauge = 0;
        f.sigUsedCount++;
        runWithSelfBuffProtection(
          f,
          actor => {
            activeSelfBuffActor2v2 = actor;
          },
          () => this.performSignature(f)
        );
        this.tickStatuses(f);
        return;
      }
    }

    // 4. สกิล 4 ช่อง (ไม่สามารถร่ายได้หากติดใบ้) — Phase 1 & 2: Weighted Proc Roll + Anti-Waste + Tactical Read
    if (!isSilenced) {
      const mySquad = f.side === 'A' ? this.squadA : this.squadB;
      const oppSquad = f.side === 'A' ? this.squadB : this.squadA;
      const livingAllies = this.getLivingFighters(mySquad);
      const livingEnemies = this.getLivingFighters(oppSquad);
      const skillLevels = f.side === 'A' ? this.options.skillLevelsA : this.options.skillLevelsB;
      const aiIq: AiIqTier = f.side === 'A' ? this.options.aiIqA : this.options.aiIqB;
      const stance: BattleStance = f.side === 'A' ? this.options.battleStanceA : this.options.battleStanceB;
      const stanceCfg = BATTLE_STANCE_CONFIG[stance];
      const enemyImmuneToStatus = Boolean(this.options.bossRushMode && f.side === 'A');
      const frontRow = this.getFrontmostLivingRow(oppSquad);
      const primaryEnemy =
        livingEnemies.find(e => e.pos.row === frontRow && e.pos.col === f.pos.col) ||
        livingEnemies.find(e => e.pos.row === frontRow) ||
        livingEnemies[0] ||
        null;

      const eligibleSkills: Array<{ sk: (typeof skillsData.skills)[number]; spCost: number }> = [];
      for (const slotId of f.skillSlots) {
        const sk = SKILL_MAP.get(slotId);
        if (!sk) continue;
        // ป้องกันการร่ายวิชาลับเงามายาและกระบวนท่าสวนกลับซ้ำหรือทับซ้อนกัน
        if (sk.id === 'secret_l' && (hasStatus(f, 'shadow_clone') || hasStatus(f, 'counter_stance'))) continue;
        if (sk.id === 'secret_m2' && (hasStatus(f, 'counter_stance') || hasStatus(f, 'shadow_clone'))) continue;
        // ป้องกันการร่ายสกิลเกราะทับซ้อนกับเกราะตนเองและเกราะอื่นๆ
        if ((sk.id === 'defense_s' || sk.id === 'defense_m1' || sk.id === 'defense_l') && hasActiveExclusiveShield(f)) continue;
        if (sk.damageMult === 0 && sk.effects.every((e: any) => e.type === 'shield') && hasActiveExclusiveShield(f)) continue;
        const spCost = getSkillSpCost(sk.tier, sk.id);
        if (f.sp < spCost) continue;
        eligibleSkills.push({ sk, spCost });
      }

      // บอสโหมดเนื้อเรื่อง: หาก SP ไม่พอสกิลใดเลย ยังคงสุ่มใช้สกิลที่ติดตั้งไว้ (จ่ายเท่าที่มี) เพื่อไม่ให้ตีปกติ
      if (f.alwaysCastSkill && eligibleSkills.length === 0) {
        for (const slotId of f.skillSlots) {
          const sk = SKILL_MAP.get(slotId);
          if (!sk) continue;
          if (sk.id === 'secret_l' && (hasStatus(f, 'shadow_clone') || hasStatus(f, 'counter_stance'))) continue;
          if (sk.id === 'secret_m2' && (hasStatus(f, 'counter_stance') || hasStatus(f, 'shadow_clone'))) continue;
          if ((sk.id === 'defense_s' || sk.id === 'defense_m1' || sk.id === 'defense_l') && hasActiveExclusiveShield(f)) continue;
          if (sk.damageMult === 0 && sk.effects.every((e: any) => e.type === 'shield') && hasActiveExclusiveShield(f)) continue;
          eligibleSkills.push({ sk, spCost: Math.min(f.sp, getSkillSpCost(sk.tier, sk.id)) });
        }
        if (eligibleSkills.length === 0) {
          for (const slotId of f.skillSlots) {
            const sk = SKILL_MAP.get(slotId);
            if (!sk) continue;
            eligibleSkills.push({ sk, spCost: Math.min(f.sp, getSkillSpCost(sk.tier, sk.id)) });
          }
        }
      }

      const maxAffordableDamageMult = eligibleSkills.reduce(
        (mx, item) => Math.max(mx, item.sk.damageMult ?? 0),
        0
      );
      const candidates: WeightedSkillCandidate<(typeof skillsData.skills)[number]>[] = [];

      const natureAi = f.natureId ? getPetNatureDef(f.natureId).ai : {};
      const defLowHpThresh = Math.max(stanceCfg.defenseLowHpThreshold, natureAi.lowHpDefThreshold ?? 0);
      const healMissingThresh = Math.max(0.10, stanceCfg.healMissingThreshold + (natureAi.healMissingDelta ?? 0));
      const hasExecuteEnemy = livingEnemies.some(en => en.baseStats.maxHp > 0 && en.hp / en.baseStats.maxHp <= 0.30);
      const hasInjuredAlly = livingAllies.some(u => u !== f && u.baseStats.maxHp > 0 && u.hp / u.baseStats.maxHp < 0.35);

      for (const { sk, spCost } of eligibleSkills) {
        const isSameElem = this.options.enableSameElementBonus && sk.element === f.element;
        const equipSkillProcBonus = computeEquipmentSkillProcBonus(f.accessoryStats, sk.element, f.element);
        const skillLevelProcBonus = getSkillLevelProcChanceBonus(sk.id, skillLevels);
        const cleanseSmartBonus = getCleanseSmartProcBonus(sk, f, mySquad.fighters);
        const defenseLowHpBonus = getDefenseLowHpProcBonus(sk, f, defLowHpThresh);
        const healSmartBonus = getHealSmartProcBonus(sk, f, mySquad.fighters, healMissingThresh);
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
          caster: f,
          alliesOnField: livingAllies,
          enemiesOnField: livingEnemies,
          enemyImmuneToStatus,
        });
        const tactical = computeTacticalReadMultiplier(sk as any, {
          caster: f,
          casterSide: f.side,
          aiIq,
          primaryEnemy,
          alliesOnField: livingAllies,
          enemiesOnField: livingEnemies,
          maxAffordableDamageMult,
          forcedElementAdvantage: this.options.forcedElementAdvantage,
        });
        const stanceMult = computeBattleStanceMultiplier(sk, stance);
        const natureMult = computeNatureSkillAiMultiplier(sk, f.natureId, { hasExecuteEnemy, hasInjuredAlly });
        // 🪄 ตรวจสอบ Auto-Wand และคำนวณตัวคูณไม้กายสิทธิ์วาทยากร (ฝั่ง A และฝั่งคู่แข่ง B ใน PvP)
        let wandMult = 1.0;
        let activeWandForSide: ActiveWandBattleState | null = null;
        if (f.side === 'A' && this.wandStateA) {
          const livingA = this.getLivingFighters(this.squadA);
          const ratios = livingA.map((u) => u.hp / Math.max(1, u.baseStats.maxHp));
          const avgHp = ratios.length > 0 ? ratios.reduce((s, r) => s + r, 0) / ratios.length : 1;
          const minHp = ratios.length > 0 ? Math.min(...ratios) : 1;
          if (
            this.wandStateA.autoCast &&
            this.wandStateA.activeTurnsLeft <= 0 &&
            this.wandStateA.usesLeft > 0 &&
            this.wandStateA.cooldownLeft <= 0 &&
            shouldAutoTriggerWandCommand(this.wandStateA.wandId, avgHp, minHp, this.round)
          ) {
            this.triggerWandCommand();
          }
          if (this.wandStateA.activeTurnsLeft > 0) {
            activeWandForSide = this.wandStateA;
            wandMult = computeWandSkillAiMultiplier(
              sk as any,
              this.wandStateA.wandId,
              this.wandStateA.level,
              avgHp,
              this.wandStateA.targetElement
            );
          }
        } else if (f.side === 'B' && this.wandStateB) {
          const livingB = this.getLivingFighters(this.squadB);
          const ratios = livingB.map((u) => u.hp / Math.max(1, u.baseStats.maxHp));
          const avgHp = ratios.length > 0 ? ratios.reduce((s, r) => s + r, 0) / ratios.length : 1;
          const minHp = ratios.length > 0 ? Math.min(...ratios) : 1;
          if (
            this.wandStateB.activeTurnsLeft <= 0 &&
            this.wandStateB.usesLeft > 0 &&
            this.wandStateB.cooldownLeft <= 0 &&
            shouldAutoTriggerWandCommand(this.wandStateB.wandId, avgHp, minHp, this.round)
          ) {
            this.triggerEnemyWandCommand();
          }
          if (this.wandStateB.activeTurnsLeft > 0) {
            activeWandForSide = this.wandStateB;
            wandMult = computeWandSkillAiMultiplier(
              sk as any,
              this.wandStateB.wandId,
              this.wandStateB.level,
              avgHp,
              this.wandStateB.targetElement
            );
          }
        }
        const controllerDisruptMult = computeControllerSkillDisruptMultiplier(
          f,
          sk,
          primaryEnemy,
          livingEnemies
        );
        const rawCombined = rawProcChance * antiWasteMult * stanceMult * natureMult * wandMult * controllerDisruptMult;
        const wandCap = activeWandForSide?.wandId === 'elemental_prism' && wandMult > 1.2 ? 0.75 : 0.68;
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

      const chosen = f.alwaysCastSkill
        ? pickForcedWeightedSkillSlot(candidates)
        : rollWeightedSkillSlot(candidates);
      if (chosen) {
        f.sp -= chosen.spCost;
        runWithSelfBuffProtection(
          f,
          actor => {
            activeSelfBuffActor2v2 = actor;
          },
          () => this.performSkill(f, chosen.skill, chosen.spCost, chosen.reasonTag)
        );
        this.tickStatuses(f);
        return;
      }
    }

    // 5. โจมตีธรรมดา + โบนัสพักหายใจ (0 SP หากติดใบ้)
    const breathBonus = isSilenced ? 0 : ((heroesData.statFormula as { spNormalAttackBonus?: number }).spNormalAttackBonus ?? 6);
    if (breathBonus > 0) {
      f.sp = Math.min(f.baseStats.maxSp, f.sp + breathBonus);
    }
    runWithSelfBuffProtection(
      f,
      actor => {
        activeSelfBuffActor2v2 = actor;
      },
      () => this.performNormalAttack(f, breathBonus)
    );
    this.tickStatuses(f);
  }

  private processStartOfTurn(f: TeamFighterState) {
    // ลด HP จาก Burn และ Poison และฟื้นฟูจาก Regen
    const dotBaseHp = f.baseStats.maxHp >= 1_000_000 ? 50_000 : f.baseStats.maxHp;
    let dotDmg = 0;
    const dotSources: string[] = [];
    let regenHeal = 0;
    if (this.options.enableSkillEffects) {
      const oppSquad = f.side === 'A' ? this.squadB : this.squadA;
      const venomDotMult = this.getLivingFighters(oppSquad).some(e => e.accessoryStats?.activeSet4pc?.includes('venomous_oracle')) ? 1.25 : 1.0;
      for (const ef of f.effects) {
        if (ef.type === 'burn') {
          const wineMistMult = hasStatus(f, 'wine_mist') ? 1.5 : 1.0;
          dotDmg += dotBaseHp * skillsData.statusRules.burn.hpLossPctPerTurn * wineMistMult * venomDotMult;
          if (!dotSources.includes('เผาไหม้')) dotSources.push('เผาไหม้');
        } else if (ef.type === 'poison') {
          const stacks = ef.stacks ?? 1;
          const poisonRule = skillsData.statusRules.poison as { hpLossPctPerTurn: number; maxHpLossPctPerTurn?: number };
          const poisonPct = Math.min(poisonRule.maxHpLossPctPerTurn ?? 0.08, poisonRule.hpLossPctPerTurn * stacks);
          dotDmg += applyElementalWardAilmentDmgReduction(f, dotBaseHp * poisonPct * venomDotMult);
          if (!dotSources.includes('พิษ')) dotSources.push('พิษ');
        } else if (ef.type === 'curse') {
          dotDmg += dotBaseHp * skillsData.statusRules.curse.hpLossPctPerTurn * venomDotMult;
          if (!dotSources.includes('คำสาปมรณะ')) dotSources.push('คำสาปมรณะ');
        } else if (ef.type === 'regen' || ef.type === 'regen_pct') {
          regenHeal += dotBaseHp * (ef.value ?? 0.06);
        } else if (ef.type === 'raging_thunder') {
          const enemySquad = f.side === 'A' ? this.squadB : this.squadA;
          const friendlySquad = f.side === 'A' ? this.squadA : this.squadB;
          const livingEnemies = this.getLivingFighters(enemySquad);
          const livingAllies = this.getLivingFighters(friendlySquad);
          const isFriendly = Math.random() < 0.30;
          const pool = isFriendly ? (livingAllies.length ? livingAllies : livingEnemies) : (livingEnemies.length ? livingEnemies : livingAllies);
          if (pool.length) {
            const tgt = pool[Math.floor(Math.random() * pool.length)];
            const tDef = getEffectiveStats(tgt, this.options.enableAbilities).def;
            const tDmg = Math.max(1, Math.round(f.baseStats.atk * 0.70 - tDef * 0.5));
            this.applyDamageToTarget(tgt, tDmg);
            const tag = isFriendly ? '⚡💥 อัสนีคลั่งแฉลบผ่าพวกเดียวกันเอง!' : '⚡ อัสนีคลั่งผ่าใส่ศัตรู!';
            this.recordEvent({
              turn: this.round,
              actorSide: f.side,
              actorName: f.name,
              targetName: tgt.name,
              actionType: 'status',
              actionName: 'อัสนีคลั่ง',
              damage: tDmg,
              healed: 0,
              shieldGained: 0,
              isCrit: false,
              isMiss: false,
              elementMult: 1,
              appliedEffects: [],
              message: `[รอบ ${this.round}] ${tag} ${tgt.name} เสีย HP -${tDmg}`,
            });
          }
        }
      }
    }

    if (dotDmg > 0) {
      const dotReduction = this.options.enableAbilities && f.abilityId === 'mud_hide' ? 0.60 : (this.options.enableAbilities && f.abilityId === 'duat_soul_eater' ? 0.65 : 1.0);
      dotDmg = Math.round(dotDmg * dotReduction);
      const startDotCapPct = (skillsData.statusRules as { startOfTurnDotMaxHpPctCap?: number }).startOfTurnDotMaxHpPctCap ?? 0.12;
      const maxStartDotDmg = Math.max(1, Math.round(dotBaseHp * startDotCapPct));
      if (dotDmg > maxStartDotDmg) {
        dotDmg = maxStartDotDmg;
      }
      f.hp = Math.max(0, f.hp - dotDmg);
      const dotLabel = dotSources.length > 0 ? dotSources.join('/') : 'สถานะผิดปกติ';
      this.recordEvent({
        turn: this.round,
        actorSide: f.side,
        actorName: f.name,
        targetName: '-',
        actionType: 'status',
        actionName: `ดาเมจจาก${dotLabel}`,
        damage: Math.round(dotDmg),
        healed: 0,
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: [],
        message: `[รอบ ${this.round}] ${f.name} เสีย HP จาก${dotLabel} -${Math.round(dotDmg)} (HP ${Math.round(f.hp)}/${f.baseStats.maxHp})`,
      });
    }

    if (regenHeal > 0 && f.hp > 0) {
      if (hasStatus(f, 'stone_curse')) {
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
          targetName: f.name,
          actionType: 'status',
          actionName: 'กลายเป็นหิน',
          damage: 0,
          healed: 0,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: ['กลายเป็นหิน 🗿 ระงับการฟื้นฟูทั้งหมด!'],
          message: `[รอบ ${this.round}] 🗿 ${f.name} ติดสถานะกลายเป็นหิน ระงับการฟื้นฟูจากฟื้นฟูต่อเนื่อง!`,
        });
      } else {
        const healedAmt = Math.round(regenHeal);
        f.hp = Math.min(f.baseStats.maxHp, f.hp + healedAmt);
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
          targetName: f.name,
          actionType: 'status',
          actionName: 'ฟื้นฟูต่อเนื่อง',
          damage: 0,
          healed: healedAmt,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [`ฟื้นฟู +${healedAmt} HP`],
          message: `[รอบ ${this.round}] 💚 ${f.name} ฟื้นฟูต่อเนื่อง +${healedAmt} HP (HP ${Math.round(f.hp)}/${f.baseStats.maxHp})`,
        });
      }
    }

    // ฟื้นฟู SP ต้นเทิร์น +6 SP (ถูกระงับเมื่อติดใบ้ Silence)
    if (!hasStatus(f, 'silence') && f.sp < f.baseStats.maxSp) {
      const spGain = Math.min(f.baseStats.maxSp - f.sp, f.baseStats.spRegen);
      f.sp += spGain;
    }

    if (this.options.enableAbilities && (f.abilityId === 'thorn_regrowth' || f.abilityId === 'ironwood_regrowth') && f.hp > 0 && !hasStatus(f, 'stone_curse')) {
      const h = Math.round(f.baseStats.maxHp * 0.04);
      f.hp = Math.min(f.baseStats.maxHp, f.hp + h);
      this.recordEvent({
        turn: this.round,
        actorSide: f.side,
        actorName: f.name,
        targetName: '-',
        actionType: 'status',
        actionName: 'หนามงอกเงยคืนชีพ',
        damage: 0,
        healed: h,
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: [`ฟื้น +${h} HP`],
        message: `[รอบ ${this.round}] Ability [${f.abilityName}] ฟื้นฟูชีวาหนามงอกเงย +${h} HP (HP ${Math.round(f.hp)}/${f.baseStats.maxHp})`,
      });
    }

    if (this.options.enableAbilities && f.abilityId === 'high_voltage_organ' && f.hp > 0 && Math.random() < 0.50) {
      const enemies = this.getLivingFighters(this.getOpposingSquad(f.side));
      if (enemies.length > 0) {
        const randTarget = enemies[Math.floor(Math.random() * enemies.length)];
        applyEffectToTarget(randTarget, { type: 'paralysis', duration: 2 }, true);
        randTarget.gauge = Math.max(0, randTarget.gauge - 10);
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
          targetName: randTarget.name,
          actionType: 'ability',
          actionName: 'อวัยวะไฟฟ้าแรงดันสูง 860V',
          damage: 0,
          healed: 0,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [],
          message: `[รอบ ${this.round}] Ability [${f.abilityName}] ทำงาน (50%) ปล่อยกระแสไฟฟ้าแรงสูง 860V ใส่ ${randTarget.name} ติดอัมพาต (2 เทิร์น) & ตัดเกจ -10!`,
        });
      }
    }

    if (this.options.enableAbilities && f.abilityId === 'zen_mind' && f.hp > 0 && Math.random() < 0.40) {
      const allies = this.getLivingFighters(this.getLivingSquad(f.side));
      if (allies.length > 0) {
        allies.sort((a: TeamFighterState, b: TeamFighterState) => (a.hp / a.baseStats.maxHp) - (b.hp / b.baseStats.maxHp));
        const targetAlly = allies[0];
        applyEffectToTarget(targetAlly, { type: 'energy_coat', duration: 2 }, true);
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
          targetName: targetAlly.name,
          actionType: 'ability',
          actionName: 'จิตสงบนิ่ง',
          damage: 0,
          healed: 0,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [],
          message: `[รอบ ${this.round}] Ability [${f.abilityName}] ทำงาน (40%) จิตสงบนิ่ง มอบเกราะพลังงาน (Energy Coat 2 เทิร์น) ให้ ${targetAlly.name}!`,
        });
      }
    }

    if (this.options.enableAbilities && f.hp > 0) {
      const enemies = this.getLivingFighters(this.getOpposingSquad(f.side));
      if (enemies.length > 0) {
        const randTarget = enemies[Math.floor(Math.random() * enemies.length)];
        if (f.abilityId === 'petrifying_earth_gaze' && Math.random() < 0.50) {
          applyEffectToTarget(randTarget, { type: 'slow', duration: 2 }, true);
          applyEffectToTarget(randTarget, { type: 'debuff_hit', value: 12, duration: 2 }, true);
        } else if (f.abilityId === 'celestial_gale_tempo' && Math.random() < 0.55) {
          f.gauge = Math.min(100, f.gauge + 10);
          randTarget.gauge = Math.max(0, randTarget.gauge - 8);
        } else if (f.abilityId === 'thunder_drum_resonance' && Math.random() < 0.55) {
          applyEffectToTarget(randTarget, { type: 'paralysis', duration: 2 }, true);
          randTarget.gauge = Math.max(0, randTarget.gauge - 8);
        } else if (f.abilityId === 'arctic_gale_dominion' && Math.random() < 0.55) {
          applyEffectToTarget(randTarget, { type: 'debuff_spd', value: 0.15, duration: 2 }, true);
          randTarget.gauge = Math.max(0, randTarget.gauge - 8);
        } else if (f.abilityId === 'illusive_leaf_trickery' && Math.random() < 0.55) {
          const picked = Math.random() < 0.55 ? 'confusion' : 'root';
          applyEffectToTarget(randTarget, { type: picked, duration: picked === 'confusion' ? 2 : 1 }, true);
        } else if (f.abilityId === 'eternal_eclipse_coil' && Math.random() < 0.50) {
          applyEffectToTarget(randTarget, { type: 'blind', duration: 1 }, true);
          randTarget.gauge = Math.max(0, randTarget.gauge - 8);
        } else if (f.abilityId === 'sacred_bestiary_seal' && Math.random() < 0.60) {
          applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
          applyEffectToTarget(randTarget, { type: 'debuff_atk', value: 0.15, duration: 2 }, true);
        }
      }

      if (f.abilityId === 'eternal_scarab_carapace' && Math.random() < 0.60) {
        applyEffectToTarget(f, { type: 'shield', value: 0.05, duration: 2 }, true);
      } else if ((f.abilityId === 'siren_tidal_lullaby' || f.abilityId === 'sacred_amrita_spout') && Math.random() < 0.60) {
        applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
        f.hp = Math.min(f.baseStats.maxHp, f.hp + Math.round(f.baseStats.maxHp * 0.04));
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 6);
      } else if (f.abilityId === 'sacred_simurgh_feathers' && Math.random() < 0.60) {
        f.hp = Math.min(f.baseStats.maxHp, f.hp + Math.round(f.baseStats.maxHp * 0.04));
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
      } else if (f.abilityId === 'solar_crow_guidance' && Math.random() < 0.60) {
        f.gauge = Math.min(100, f.gauge + 10);
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
      } else if (f.abilityId === 'plague_absorbing_plumage' && Math.random() < 0.65) {
        applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
        f.hp = Math.min(f.baseStats.maxHp, f.hp + Math.round(f.baseStats.maxHp * 0.04));
      } else if (f.abilityId === 'living_fleece_sanctuary' && Math.random() < 0.60) {
        f.hp = Math.min(f.baseStats.maxHp, f.hp + Math.round(f.baseStats.maxHp * 0.05));
        applyEffectToTarget(f, { type: 'shield', value: 0.05, duration: 2 }, true);
      } else if (f.abilityId === 'elixir_alchemy_glands' && Math.random() < 0.60) {
        f.hp = Math.min(f.baseStats.maxHp, f.hp + Math.round(f.baseStats.maxHp * 0.04));
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 10);
      } else if (f.abilityId === 'lord_of_flies_feast' && Math.random() < 0.65) {
        const allies = this.getLivingFighters(this.getLivingSquad(f.side));
        const debuffedTarget = allies.find(a => a.effects.some(e =>
          ['burn', 'poison', 'slow', 'blind', 'stun', 'freeze', 'root', 'confusion', 'bleed', 'taunt', 'sleep', 'silence', 'vulnerable', 'stone_curse', 'curse', 'paralysis', 'debuff_atk', 'debuff_def', 'debuff_spd', 'debuff_cri', 'debuff_hit'].includes(e.type)
        )) || f;
        applyEffectToTarget(debuffedTarget, { type: 'cleanse', count: 1 }, true);
        f.sp = Math.min(f.baseStats.maxSp, f.sp + 8);
        f.gauge = Math.min(100, f.gauge + 6);
      } else if (f.abilityId === 'alicorn_purity_aura' && Math.random() < 0.65) {
        applyEffectToTarget(f, { type: 'cleanse', count: 1 }, true);
        f.hp = Math.min(f.baseStats.maxHp, f.hp + Math.round(f.baseStats.maxHp * 0.04));
      }

      const metalStartRes = applyMetalStartOfTurnAbilities({
        actor: f,
        allies: this.getLivingFighters(this.getLivingSquad(f.side)),
        enemies: this.getLivingFighters(this.getOpposingSquad(f.side)),
        isTeamMode: true,
        enemyImmuneToStatus: Boolean(this.options.bossRushMode && f.side === 'A'),
        applyEffect: (t, ef, en) => applyEffectToTarget(t, ef, en),
      });
      if (metalStartRes.notes.length > 0) {
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
          targetName: metalStartRes.targetName,
          actionType: 'ability',
          actionName: metalStartRes.actionName,
          damage: 0,
          healed: metalStartRes.healed,
          shieldGained: metalStartRes.shieldGained,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: metalStartRes.notes,
          message: `[รอบ ${this.round}] ⚙️ ${f.name} — ${metalStartRes.notes.join(' | ')}`,
        });
      }
    }

    if (this.options.enableAbilities && f.abilityId === 'psychic_ant_colony' && f.hp > 0) {
      const curAnts = getAntSwarmCount(f);
      let summoned = 0;
      if (curAnts < 3 && (curAnts === 0 || Math.random() < 0.75)) {
        summoned = addAntSwarmStacks(f, 1);
      }
      const allies = this.getLivingFighters(this.getLivingSquad(f.side));
      const hurtAllies = allies
        .filter(a => !hasStatus(a, 'stone_curse') && a.hp < a.baseStats.maxHp * 0.90)
        .sort((a, b) => (a.hp / a.baseStats.maxHp) - (b.hp / b.baseStats.maxHp));
      const hurtAlly = hurtAllies[0];
      if (hurtAlly && getAntSwarmCount(f) >= 1) {
        consumeAntSwarmStacks(f, 1);
        const h = Math.round(hurtAlly.baseStats.maxHp * 0.10);
        hurtAlly.hp = Math.min(hurtAlly.baseStats.maxHp, hurtAlly.hp + h);
        const sumTag = summoned > 0 ? 'เรียกมด +1 & ' : '';
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
          targetName: hurtAlly.name,
          actionType: 'ability',
          actionName: '🐜 มดงานฟื้นฟูรัง',
          damage: 0,
          healed: h,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [`💚 ฟื้นฟู +${h}`],
          message: `[รอบ ${this.round}] 🐜 ${f.name} [${f.abilityName}] ${sumTag}สละมดงาน 1 ตัวรักษา ${hurtAlly.name} +${h} HP (มดหายไป 1 ตัว, เหลือ ${getAntSwarmCount(f)}/3)!`,
        });
      } else if (summoned > 0) {
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
          targetName: f.name,
          actionType: 'ability',
          actionName: '🐜 เรียกมดพิทักษ์',
          damage: 0,
          healed: 0,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [],
          message: `[รอบ ${this.round}] 🐜 ${f.name} [${f.abilityName}] เรียกมดพิทักษ์ +1 ตัว (${getAntSwarmCount(f)}/3)`,
        });
      }
    }

    if (this.options.enableAbilities && f.abilityId === 'venomous_bee_hive' && f.hp > 0) {
      const addedBees = replenishBeeSwarmAtTurnStart(f);
      if (addedBees > 0) {
        this.recordEvent({
          turn: this.round,
          actorSide: f.side,
          actorName: f.name,
          targetName: f.name,
          actionType: 'ability',
          actionName: '🐝 เรียกฝูงผึ้งพิษ',
          damage: 0,
          healed: 0,
          shieldGained: 0,
          isCrit: false,
          isMiss: false,
          elementMult: 1,
          appliedEffects: [],
          message: `[รอบ ${this.round}] 🐝 ${f.name} [${f.abilityName}] เสกฝูงผึ้ง +${addedBees} ตัว (${getBeeSwarmCount(f)}/3)`,
        });
      }
    }
  }

  private applyNineLivesDodgeHeal(
    def: TeamFighterState,
    defenderHeals: NonNullable<TurnEvent['defenderHeals']>,
    isCritDodge = false
  ): number {
    const h = Math.round(def.baseStats.maxHp * 0.08);
    def.hp = Math.min(def.baseStats.maxHp, def.hp + h);
    defenderHeals.push({
      targetName: def.name,
      healed: h,
      label: isCritDodge ? `💚 หลบคริติคอล (${def.abilityName})` : `💚 ${def.abilityName}`,
    });
    return h;
  }

  /**
   * พญาราชินีมด (2v2): เมื่อพญาราชินีหรือเพื่อนร่วมทีมโจมตีโดนศัตรู
   * จะสละมดทหาร 1 ตัวช่วยโจมตีพลังจิต (24% ATK เพื่อสมดุล 2v2) และมดที่โจมตีหายไปทันที
   */
  private applyTeamAntSwarmAssist(
    att: TeamFighterState,
    def: TeamFighterState,
    appliedEffects: string[]
  ): number {
    if (!this.options.enableAbilities || def.hp <= 0) return 0;
    const queen = this.getLivingFighters(this.getLivingSquad(att.side)).find(
      u => u.abilityId === 'psychic_ant_colony' && getAntSwarmCount(u) >= 1
    );
    if (!queen) return 0;
    consumeAntSwarmStacks(queen, 1);
    const queenStats = getEffectiveStats(queen, true);
    const defStats = getEffectiveStats(def, true);
    const antDmg = computeAntSwarmDamage(queenStats.atk, defStats.def, 0.24);
    this.applyDamageToTarget(def, antDmg);
    let drainTag = '';
    if (def.hp > 0 && Math.random() < 0.30) {
      def.gauge = Math.max(0, def.gauge - 6);
      drainTag = ' & ตัดเกจ -6';
    }
    const actorTag = att === queen ? '🐜 มดทหารรุมช่วยโจมตี' : `🐜 มดทหารของ ${queen.name} พุ่งช่วยโจมตี`;
    appliedEffects.push(`${actorTag} -${antDmg} ดาเมจ${drainTag} (มดหายไป 1 ตัว, เหลือ ${getAntSwarmCount(queen)}/3)`);
    return antDmg;
  }

  private performNormalAttack(att: TeamFighterState, breathBonus: number) {
    const targets = this.selectTargets(att, 'single_enemy', att.element);
    if (!targets.length) return;
    const def = targets[0];

    const attStats = getEffectiveStats(att, this.options.enableAbilities);
    const defStats = getEffectiveStats(def, this.options.enableAbilities);

    const hitChance = Math.max(0.5, Math.min(1.0, (attStats.hit - defStats.flee) / 100));
    if (Math.random() > hitChance) {
      const defenderHeals: NonNullable<TurnEvent['defenderHeals']> = [];
      let dodgeNote = '';
      if (this.options.enableAbilities && def.abilityId === 'nine_lives') {
        const h = this.applyNineLivesDodgeHeal(def, defenderHeals, false);
        dodgeNote = ` · 🐾 ${def.name} [${def.abilityName}] ฟื้น +${h} HP`;
      }
      this.recordEvent({
        turn: this.round,
        actorSide: att.side,
        actorName: att.name,
        targetName: def.name,
        actionType: 'normal',
        actionName: 'โจมตีธรรมดา',
        skillElement: att.element,
        damage: 0,
        healed: 0,
        defenderHeals: defenderHeals.length ? defenderHeals : undefined,
        shieldGained: 0,
        isCrit: false,
        isMiss: true,
        elementMult: 1,
        appliedEffects: [`พักหายใจ +${breathBonus} SP`],
        message: `[รอบ ${this.round}] ${att.name} ใช้ [โจมตีธรรมดา] ใส่ ${def.name} แต่พลาด (MISS)!${dodgeNote} (พักหายใจ +${breathBonus} SP)`,
      });
      return;
    }

    const elemMult = getElementMultiplier(att.element, getEffectiveElement(def), att.side, this.options.forcedElementAdvantage);
    const wasAsleep = hasStatus(def, 'sleep');
    const blockRes = resolveBlockAndPierce(attStats.ab, defStats.block, {
      canBlock: !wasAsleep && canDefenderBlock(def),
      defAbilityId: def.abilityId,
      enableAbilities: this.options.enableAbilities,
    });
    let isCrit = blockRes.isBlocked ? false : Math.random() < attStats.cri / 100;
    let critMult = isCrit ? attStats.criDmg : 1.0;
    const appliedEffects: string[] = [`พักหายใจ +${breathBonus} SP`];

    if (wasAsleep) {
      isCrit = true;
      critMult = attStats.criDmg * skillsData.statusRules.sleep.wakeDmgMult;
      def.effects = def.effects.filter(e => e.type !== 'sleep');
      appliedEffects.push('💤 ปลุกจากนิทรา! (Wake-up Strike: คริติคอล 100% & ดาเมจ +30%)');
    }

    if (isCrit && this.options.enableAbilities && def.abilityId === 'nine_lives' && Math.random() < 0.20) {
      const defenderHeals: NonNullable<TurnEvent['defenderHeals']> = [];
      const h = this.applyNineLivesDodgeHeal(def, defenderHeals, true);
      this.recordEvent({
        turn: this.round,
        actorSide: att.side,
        actorName: att.name,
        targetName: def.name,
        actionType: 'normal',
        actionName: 'โจมตีธรรมดา',
        skillElement: att.element,
        damage: 0,
        healed: 0,
        defenderHeals,
        shieldGained: 0,
        isCrit: false,
        isMiss: true,
        elementMult: 1,
        appliedEffects,
        message: `[รอบ ${this.round}] 🐾 ${def.name} [${def.abilityName}] หลบการโจมตีคริติคอลของ ${att.name} ได้พริ้วไหว (+${h} HP)! (พักหายใจ +${breathBonus} SP)`,
      });
      return;
    }

    let { finalDmg } = this.computeTeamHitDamage(
      att,
      def,
      attStats.atk,
      defStats,
      attStats,
      1.0,
      elemMult,
      isCrit,
      critMult,
      appliedEffects,
      undefined,
      blockRes,
      att.element
    );

    if (hasStatus(def, 'vulnerable')) {
      finalDmg = Math.round(finalDmg * (1 + skillsData.statusRules.vulnerable.extraDmgPct));
      appliedEffects.push('💔 เปราะบาง: รับดาเมจ +25%');
    }

    if (hasStatus(att, 'taunt')) {
      finalDmg = Math.round(finalDmg * (1 - skillsData.statusRules.taunt.dmgReductionPct));
      appliedEffects.push('💢 ยั่วยุ: ดาเมจลดลง 10%');
    }

    if (hasStatus(att, 'iron_body')) {
      const redPct = (skillsData.statusRules as any).iron_body?.selfDmgRedPct ?? 0.30;
      finalDmg = Math.round(finalDmg * (1 - redPct));
      appliedEffects.push(`🦾 กายาเหล็ก: ลดดาเมจผู้ใช้เองลง ${Math.round(redPct * 100)}%`);
    }

    if (hasStatus(def, 'elemental_ward') && att.element !== 'neutral') {
      const wardEf = def.effects.find(e => e.type === 'elemental_ward');
      const redPct = wardEf?.value ?? (skillsData.statusRules as any).elemental_ward?.elemDmgRedPct ?? 0.10;
      finalDmg = Math.round(finalDmg * (1 - redPct));
      appliedEffects.push(`💠 เกราะสลายธาตุ: ลดดาเมจธาตุลง ${Math.round(redPct * 100)}%`);
    }
    if (hasStatus(def, 'iron_fortress')) {
      const fortEf = def.effects.find(e => e.type === 'iron_fortress');
      const redPct = fortEf?.value ?? (skillsData.statusRules as any).iron_fortress?.dmgRedPct ?? 0.15;
      finalDmg = Math.round(finalDmg * (1 - redPct));
      appliedEffects.push(`🏰 ค่ายกลปราการเหล็ก: ลดดาเมจที่ได้รับลง ${Math.round(redPct * 100)}%`);
    }

    if (this.options.enableAbilities) {
      const metalOffMult = applyMetalOffensiveAbilities({
        att,
        def,
        actionType: 'normal',
        isCrit,
        enemyImmuneToStatus: Boolean(this.options.bossRushMode && att.side === 'A'),
        otherEnemies: this.getLivingFighters(this.getOpposingSquad(att.side)),
        appliedEffects,
        applyEffect: (t, ef, en) => applyEffectToTarget(t, ef, en),
      });
      if (metalOffMult !== 1.0) finalDmg = Math.round(finalDmg * metalOffMult);
      const metalDefMult = applyMetalDefensiveAbilities({ def, appliedEffects });
      if (metalDefMult !== 1.0) finalDmg = Math.round(finalDmg * metalDefMult);

      if (def.abilityId === 'mud_hide' && Math.random() < 0.50) {
        finalDmg = Math.round(finalDmg * 0.75);
        appliedEffects.push(`${def.name} [${def.abilityName}] (50%) หนังเหนียว ลดดาเมจ 25%`);
      }
      if (def.abilityId === 'viscous_elastic_body' && Math.random() < 0.60) {
        finalDmg = Math.round(finalDmg * 0.80);
        appliedEffects.push(`${def.name} [${def.abilityName}] (60%) กายเนื้อหยุ่นตัวลดดาเมจ 20%`);
      }
      if (def.abilityId === 'bufotoxin_skin') {
        finalDmg = Math.round(finalDmg * 0.90);
        if (Math.random() < 0.55) {
          applyEffectToTarget(att, { type: 'poison', duration: 3, stacks: 1 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (55%) ยางพิษลดดาเมจ 10% & แพร่พิษใส่ ${att.name}`);
        }
      }
      if (def.abilityId === 'caustic_venom_aura' && Math.random() < 0.40) {
        applyEffectToTarget(att, { type: 'poison', duration: 3, stacks: 1 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (40%) ไอกรดพิษแพร่พิษใส่ ${att.name}`);
      }
      if (att.abilityId === 'glacial_fang_hunt' && (hasStatus(def, 'freeze') || hasStatus(def, 'ice_skin'))) {
        finalDmg = Math.round(finalDmg * 1.30);
        appliedEffects.push(`Ability [${att.abilityName}] ขยี้ศัตรูแช่แข็ง/Ice Skin ดาเมจ +30%`);
      }
      if (att.abilityId === 'caustic_venom_aura' && hasStatus(def, 'poison')) {
        finalDmg = Math.round(finalDmg * 1.25);
        appliedEffects.push(`Ability [${att.abilityName}] ไอกรดพิษขยี้เป้าหมายติดพิษ ดาเมจ +25%`);
      }
      if (def.abilityId === 'ancient_bulwark') {
        finalDmg = Math.round(finalDmg * 0.88);
        if (def.hp < def.baseStats.maxHp * 0.65 && !hasStatus(def, 'energy_coat')) {
          applyEffectToTarget(def, { type: 'energy_coat', duration: 3 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] กายาจิตนิรันดร์ กางเกราะพลังงาน (Energy Coat 3 เทิร์น)`);
        }
      }
      if (def.abilityId === 'electro_sense' && Math.random() < 0.45) {
        applyEffectToTarget(def, { type: 'energy_coat', duration: 2 }, true);
        applyEffectToTarget(att, { type: 'debuff_hit', value: 10, duration: 2 }, true);
        appliedEffects.push(`${def.name} [${def.abilityName}] (45%) สัมผัสกระแสจิตคุ้มภัย กางเกราะพลังงาน (Energy Coat 2 เทิร์น) & ลด HIT ${att.name} 10 แต้ม`);
      }
      if (def.abilityId === 'nematocyst_paralysis' && Math.random() < 0.50) {
        applyEffectToTarget(att, { type: 'paralysis', duration: 2 }, true);
        att.gauge = Math.max(0, att.gauge - 8);
        appliedEffects.push(`${def.name} [${def.abilityName}] (50%) สัมผัสกัลปังหาพิษชา สะท้อนเข็มพิษเนมาโทซิสต์ ติดอัมพาต 2 เทิร์น & ตัดเกจ -8`);
      }
      if (att.abilityId === 'neurotoxic_stinger' && hasStatus(def, 'poison') && Math.random() < 0.65) {
        finalDmg = Math.round(finalDmg * 1.18);
        appliedEffects.push(`Ability [${att.abilityName}] (65%) เหล็กในพิษอัมพาต ดาเมจ+18%`);
        if (Math.random() < 0.50) {
          applyEffectToTarget(def, { type: 'paralysis', duration: 2 }, true);
          appliedEffects.push(`Ability [${att.abilityName}] ศัตรูติดอัมพาต 2 เทิร์น`);
        }
      }
      if (att.abilityId === 'nematocyst_paralysis' && Math.random() < 0.50) {
        applyEffectToTarget(def, { type: 'paralysis', duration: 2 }, true);
        def.gauge = Math.max(0, def.gauge - 8);
        appliedEffects.push(`Ability [${att.abilityName}] (50%) สัมผัสกัลปังหาพิษชา ศัตรูติดอัมพาต 2 เทิร์น & ตัดเกจ -8`);
      }
      if (def.abilityId === 'bronze_furnace_hide') {
        if (att.element === 'fire') {
          finalDmg = Math.round(finalDmg * 0.50);
          appliedEffects.push(`${def.name} [${def.abilityName}] กายทองแดงดูดซับไฟ ลดดาเมจไฟ 50%`);
        }
        if (Math.random() < 0.50) {
          const reflect = Math.round(defStats.atk * 0.25);
          this.applyDamageToTarget(att, reflect);
          appliedEffects.push(`${def.name} [${def.abilityName}] (50%) สะท้อนเพลิงโลหะ ${reflect} ดาเมจใส่ ${att.name}`);
        }
      }
      if (def.abilityId === 'bony_scutes') {
        finalDmg = Math.round(finalDmg * 0.90);
        if (Math.random() < 0.55) {
          const reflect = Math.max(1, Math.round(finalDmg * 0.15));
          this.applyDamageToTarget(att, reflect);
          appliedEffects.push(`${def.name} [${def.abilityName}] (55%) ลดดาเมจ 10% & สะท้อน ${reflect}`);
        }
      }
      if (def.abilityId === 'gilded_bristle_aegis') {
        finalDmg = Math.round(finalDmg * 0.85);
        if (Math.random() < 0.60) {
          const reflect = Math.max(1, Math.round(finalDmg * 0.22));
          this.applyDamageToTarget(att, reflect);
          appliedEffects.push(`${def.name} [${def.abilityName}] (60%) ลดดาเมจ 15% & สะท้อนคมขนทองคำ ${reflect}`);
        }
      }
      if (def.abilityId === 'spiked_iron_carapace') {
        finalDmg = Math.round(finalDmg * 0.90);
        if (isCrit) {
          finalDmg = Math.round(finalDmg * 0.75);
          appliedEffects.push(`${def.name} [${def.abilityName}] กระดองหนามเหล็กกล้าลดดาเมจคริติคอล 25%`);
        }
      }
      if (def.abilityId === 'invulnerable_golden_pelt') {
        finalDmg = Math.round(finalDmg * 0.85);
        appliedEffects.push(`${def.name} [${def.abilityName}] ขนทองคำลดดาเมจกายภาพ 15%`);
      }
      if (def.abilityId === 'ironwood_regrowth' && Math.random() < 0.40) {
        const leech = Math.round(def.baseStats.maxHp * 0.03);
        this.applyDamageToTarget(att, leech);
        def.hp = Math.min(def.baseStats.maxHp, def.hp + leech);
        appliedEffects.push(`${def.name} [${def.abilityName}] (40%) เถาวัลย์ดูดเลือด ${leech} HP จาก ${att.name}`);
      }
      if (def.abilityId === 'lightning_conductor_trunk' && finalDmg > 0) {
        def.sp = Math.min(def.baseStats.maxSp, def.sp + 10);
        const shieldGained = Math.round(finalDmg * 0.30);
        def.shield = Math.min(def.baseStats.maxHp * 0.50, def.shield + shieldGained);
        appliedEffects.push(`${def.name} [${def.abilityName}] เสาล่อฟ้า ฟื้น +10 SP & แปลงดาเมจ 30% (+${shieldGained}) เป็นเกราะ`);
      }
      if (blockRes.isBlocked) {
        applyOnBlockAbilities(att, def, attStats, defStats, appliedEffects, {
          applyEffect: (target, ef, en) => applyEffectToTarget(target, ef, en),
          applyCounterDamage: (target, rawDamage) => {
            this.applyDamageToTarget(target as TeamFighterState, Math.round(rawDamage));
          },
        });
      }
    }

    const coverRes = this.applySingleTargetDamageWithTankCover(def, finalDmg, appliedEffects);

    if (this.options.enableAbilities && (att.abilityId === 'glacial_fang_hunt' || att.abilityId === 'duat_soul_eater') && finalDmg > 0 && !hasStatus(att, 'stone_curse')) {
      const ls = Math.round(finalDmg * 0.12);
      att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
      appliedEffects.push(`ดูดเลือด +${ls} HP`);
    }

    if (this.options.enableAbilities && att.abilityId === 'thorn_regrowth' && finalDmg > 0 && !hasStatus(att, 'vulnerable')) {
      const sh = Math.round(finalDmg * 0.15);
      if (sh > 0) {
        att.shield = Math.min(att.baseStats.maxHp * 0.50, att.shield + sh);
        const ex = att.effects.find(e => e.type === 'shield');
        if (ex) ex.duration = Math.max(ex.duration, 2);
        else att.effects.push({ type: 'shield', duration: 2 });
        appliedEffects.push(`เกราะหนามพฤกษา +${sh}`);
      }
    }

    if (this.options.enableAbilities && att.abilityId === 'oceanic_surge' && Math.random() < 0.40) {
      att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
      appliedEffects.push(`Ability [${att.abilityName}] (40%) ฟื้นฟู +15 SP`);
    }

    if (this.options.enableAbilities && att.abilityId === 'static_discharge' && Math.random() < 0.45) {
      const boltDmg = Math.max(1, Math.round(attStats.atk * 0.30));
      this.applyDamageToTarget(def, boltDmg);
      appliedEffects.push(`สายฟ้าแฉลบผ่าซ้ำ ⚡ -${boltDmg} HP`);
    }

    if (def.hp <= 0 && this.options.enableAbilities && att.abilityId === 'static_discharge') {
      att.gauge = Math.min(100, att.gauge + 25);
      appliedEffects.push(`Ability [${att.abilityName}] สังหารศัตรูสำเร็จ ได้รับเกจ +25`);
    }

    if (isCrit && this.options.enableAbilities && att.abilityId === 'colossal_tremor') {
      const enemySquad = att.side === 'A' ? this.squadB : this.squadA;
      const livingEnemies = this.getLivingFighters(enemySquad);
      const shockwaveDmg = Math.max(1, Math.round(attStats.atk * 0.25));
      for (const en of livingEnemies) {
        this.applyDamageToTarget(en, shockwaveDmg);
      }
      appliedEffects.push(`คลื่นกระแทกแผ่นดินไหว 💥 -${shockwaveDmg} HP ใส่ศัตรูทั้งหมด`);
    }

    if (this.options.enableAbilities && att.abilityId === 'tartarus_three_fangs' && def.hp > 0) {
      if (Math.random() < 0.35) {
        const biteDmg = Math.max(1, Math.round(attStats.atk * 0.35));
        this.applyDamageToTarget(def, biteDmg);
        appliedEffects.push(`Ability [${att.abilityName}] (35%) เศียรที่สองฉลามกัดซ้ำ 💥 -${biteDmg} HP`);
      }
      if (Math.random() < 0.30 && def.hp > 0) {
        const dispRes = applyEffectToTarget(def, { type: 'dispel', count: 1 }, true);
        if (dispRes) {
          appliedEffects.push(`Ability [${att.abilityName}] (30%) ${dispRes}`);
        }
      }
    }

    if (this.options.enableAbilities && att.abilityId === 'psionic_spirit_orbs') {
      const orb = att.effects.find(e => e.type === 'spirit_orb');
      if (orb && (orb.stacks ?? 1) >= 4 && Math.random() < 0.20) {
        att.effects = att.effects.filter(e => e.type !== 'spirit_orb');
        const enemySquad = att.side === 'A' ? this.squadB : this.squadA;
        const livingEnemies = this.getLivingFighters(enemySquad);
        const burstDmg = Math.max(1, Math.round(attStats.atk * 0.65));
        for (const en of livingEnemies) {
          this.applyDamageToTarget(en, burstDmg);
          en.sp = Math.max(0, en.sp - 15);
        }
        appliedEffects.push(`Ability [${att.abilityName}] (20%) ระเบิดพลังลูกแก้วจิตวิญญาณ 4 ลูกมหาประลัย 💥 -${burstDmg} HP & ตัด SP -15 ศัตรูทุกคน (สลายลูกแก้วเริ่มสะสมใหม่)`);
      }
    }

    if (this.options.enableAbilities && def.abilityId === 'psionic_spirit_orbs' && def.hp > 0 && Math.random() < 0.35) {
      const confRes = applyEffectToTarget(att, { type: 'confusion', duration: 2 }, true);
      if (confRes) {
        appliedEffects.push(`${def.name} [${def.abilityName}] (35%) ลูกแก้วสะกดจิตสะท้อนใส่ ${att.name} ${confRes}`);
      }
    }

    this.applyTeamAntSwarmAssist(att, def, appliedEffects);

    if (this.options.enableAbilities && att.abilityId === 'venomous_bee_hive' && getBeeSwarmCount(att) >= 1) {
      const others = this.getLivingFighters(this.getOpposingSquad(att.side)).filter(e => e !== def);
      executeBeeSwarmStings(att, [def, ...others], {
        enableAbilities: true,
        burstPct: 0.03,
        appliedEffects,
        applyEffect: applyEffectToTarget,
      });
    }

    if (hasStatus(def, 'bleed')) {
      const maxBleedHits = (skillsData.statusRules.bleed as { maxOnHitPerCycle?: number }).maxOnHitPerCycle ?? 2;
      if ((def.bleedOnHitCountThisCycle ?? 0) < maxBleedHits) {
        def.bleedOnHitCountThisCycle = (def.bleedOnHitCountThisCycle ?? 0) + 1;
        const bHit = applyElementalWardAilmentDmgReduction(def, Math.round(def.baseStats.maxHp * skillsData.statusRules.bleed.onHitDamageHpPct));
        this.applyDamageToTarget(def, bHit);
        appliedEffects.push(`🩸 ติดเลือดไหลซ้ำ -${bHit} HP`);
      }
    }

    if (this.options.enableSkillEffects) {
      applyPostHitStatusReactions(att, def, attStats, defStats, appliedEffects, {
        enableAbilities: this.options.enableAbilities,
        applyEffect: (target, ef, en) => applyEffectToTarget(target, ef, en),
        applyDamage: (target, rawDmg) => {
          this.applyDamageToTarget(target as TeamFighterState, Math.round(rawDmg));
        },
        includeSkinThorns: true,
      });
    }

    const critTag = isCrit ? ' [CRIT!]' : '';
    const elemTag = elemMult > 1 ? ' (ชนะธาตุ ×1.3)' : elemMult < 1 ? ' (แพ้ธาตุ ×0.85)' : '';

    const normalTargetHits: TurnEvent['targetHits'] =
      coverRes.coverTank && coverRes.tankAbsorbed > 0
        ? [
            {
              targetName: def.name,
              damage: coverRes.allyDmg,
              isCrit,
              isMiss: false,
              isBlocked: blockRes.isBlocked,
              isArmorBreak: blockRes.isArmorBreak,
              elementMult: elemMult,
            },
            {
              targetName: coverRes.coverTank.name,
              damage: coverRes.tankAbsorbed,
              isCrit: false,
              isMiss: false,
              isBlocked: true,
              isArmorBreak: false,
              elementMult: 1,
              isTankCover: true,
            },
          ]
        : undefined;

    this.recordEvent({
      turn: this.round,
      actorSide: att.side,
      actorName: att.name,
      targetName: def.name,
      actionType: 'normal',
      actionName: 'โจมตีธรรมดา',
      skillElement: att.element,
      targetHits: normalTargetHits,
      damage: finalDmg,
      healed: 0,
      shieldGained: 0,
      isCrit,
      isMiss: false,
      isBlocked: blockRes.isBlocked,
      isArmorBreak: blockRes.isArmorBreak,
      elementMult: elemMult,
      appliedEffects,
      message: `[รอบ ${this.round}] ${att.name} ใช้ [โจมตีธรรมดา] โจมตี ${def.name} ทำดาเมจ ${finalDmg}${critTag}${elemTag}${coverRes.coverTank ? ` (🛡️ ${coverRes.coverTank.name} รับแทน ${coverRes.tankAbsorbed})` : ''} | พักหายใจ +${breathBonus} SP (HP ${def.name}: ${Math.round(def.hp)}/${def.baseStats.maxHp})`,
    });
  }

  private performSkill(att: TeamFighterState, sk: (typeof skillsData.skills)[number], spCost: number, smartReasonTag = '') {
    const scope = (sk as { targetScope?: string }).targetScope || 'single_enemy';
    const targets = this.selectTargets(att, scope, sk.damageMult > 0 ? (sk.element as ElementId) : undefined, sk.effects, sk.damageMult);
    const appliedEffects: string[] = [];
    const smartTag = smartReasonTag ? ` ${smartReasonTag}` : '';
    const targetTag = this.lastTargetReasonTag ? ` ${this.lastTargetReasonTag}` : '';

    // สกิลไม่ทำดาเมจ (ฮีล/บัฟ/เกราะ หรือ ดีบัฟสถานะ)
    if (sk.damageMult === 0) {
      let totalHeal = 0;
      let totalShield = 0;
      const targetReports: string[] = [];

      for (const ef of sk.effects) {
        const efTarget = (ef as { target?: string }).target;
        const rawChance = (ef as { chance?: number }).chance ?? 1.0;
        const isEnemyEffect =
          efTarget === 'enemy' ||
          efTarget === 'all_enemies' ||
          (!efTarget && scope !== 'self' && scope !== 'all_allies');
        const statusBonus = isEnemyEffect
          ? (att.tribeStatusChanceBonus || 0) + (att.roleStatusChanceBonus || 0) + (att.natureStatusChanceBonus || 0)
          : 0;
        const chance = Math.min(1.0, rawChance + statusBonus);
        if (Math.random() > chance) continue;

        let recipients: TeamFighterState[] = [];
        if (efTarget === 'self') {
          recipients = [att];
        } else if (efTarget === 'all_allies' || scope === 'all_allies') {
          recipients = this.getLivingFighters(this.getLivingSquad(att.side));
        } else if (efTarget === 'all_enemies' || scope === 'all_enemies') {
          recipients = this.getLivingFighters(this.getOpposingSquad(att.side));
        } else {
          recipients = targets;
        }

        for (const tgt of recipients) {
          const hpBefore = tgt.hp;
          const shBefore = tgt.shield;
          const efPayload = { ...ef, sourceId: `${att.side}_${att.slotIndex}` };
          const res = applyEffectToTarget(tgt, efPayload as { type: string; value?: number; duration?: number; sourceId?: string });
          totalHeal += Math.max(0, Math.round(tgt.hp - hpBefore));
          totalShield += Math.max(0, Math.round(tgt.shield - shBefore));
          if (res) targetReports.push(`${tgt.name}: ${res}`);
        }
      }

      if (this.options.enableAbilities && att.abilityId === 'venomous_bee_hive' && getBeeSwarmCount(att) >= 1) {
        const enemies = this.getLivingFighters(this.getOpposingSquad(att.side));
        executeBeeSwarmStings(att, enemies, {
          enableAbilities: true,
          burstPct: 0.03,
          appliedEffects: targetReports,
          applyEffect: applyEffectToTarget,
        });
      }

      const namedTargets = targetReports.filter(r => r.includes(':')).map(r => r.split(':')[0]);
      this.recordEvent({
        turn: this.round,
        actorSide: att.side,
        actorName: att.name,
        targetName: namedTargets.length ? namedTargets.join(', ') : (targets.length ? targets.map(t => t.name).join(', ') : att.name),
        actionType: 'skill',
        actionName: sk.name,
        skillId: sk.id,
        skillElement: sk.element,
        skillTier: sk.tier,
        targetScope: scope as TurnEvent['targetScope'],
        damage: 0,
        healed: totalHeal,
        shieldGained: totalShield,
        spCost,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: targetReports,
        message: `[รอบ ${this.round}] ${att.name} ใช้ [${sk.name}] (-${spCost} SP)${smartTag} → ${targetReports.join(', ')}`,
      });
      return;
    }

    // สกิลทำดาเมจ (เป้าเดี่ยว, แถวหน้า หรือ ทั้งสนาม)
    if (this.options.enableAbilities && att.abilityId === 'psionic_spirit_orbs') {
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

    const attStats = getEffectiveStats(att, this.options.enableAbilities);
    const hitReports: string[] = [];
    const targetHits: NonNullable<TurnEvent['targetHits']> = [];
    const defenderHeals: NonNullable<TurnEvent['defenderHeals']> = [];
    let totalDamage = 0;
    let totalSkillHeal = 0;
    let totalSkillShield = 0;
    let anyCrit = false;
    let anyBlocked = false;
    let anyArmorBreak = false;
    let hitLandedCount = 0;
    let elemMultSample = 1;
    let antAssistUsed = false;
    const skillLevels = att.side === 'A' ? this.options.skillLevelsA : this.options.skillLevelsB;
    const skillLvlMult = getSkillLevelDamageMultiplier(sk.id, skillLevels);
    const bonusIf = (sk as { bonusIfTargetHas?: { status: string; extraMult: number } }).bonusIfTargetHas;
    const skillLifestealPct = (sk as { lifestealPct?: number }).lifestealPct ?? 0;
    const splashDamagePct = (sk as { splashDamagePct?: number }).splashDamagePct ?? 0;

    for (const def of targets) {
      const defStats = getEffectiveStats(def, this.options.enableAbilities);
      const hitChance = Math.max(0.5, Math.min(1.0, (attStats.hit - defStats.flee) / 100));
      if (Math.random() > hitChance) {
        if (this.options.enableAbilities && def.abilityId === 'nine_lives') {
          const h = this.applyNineLivesDodgeHeal(def, defenderHeals, false);
          hitReports.push(`${def.name} หลบได้ (MISS · ฟื้น +${h} HP)`);
        } else {
          hitReports.push(`${def.name} หลบได้ (MISS)`);
        }
        targetHits.push({ targetName: def.name, damage: 0, isCrit: false, isMiss: true });
        continue;
      }

      const elemMult = getElementMultiplier(sk.element, getEffectiveElement(def), att.side, this.options.forcedElementAdvantage);
      const wasAsleep = hasStatus(def, 'sleep');
      const skillBonusAb = (sk as { bonusAb?: number }).bonusAb ?? 0;
      const blockRes = resolveBlockAndPierce(attStats.ab + skillBonusAb, defStats.block, {
        canBlock: !wasAsleep && canDefenderBlock(def),
        defAbilityId: def.abilityId,
        enableAbilities: this.options.enableAbilities,
      });
      let isCrit = blockRes.isBlocked ? false : Math.random() < attStats.cri / 100;
      let critMult = isCrit ? attStats.criDmg : 1.0;

      if (wasAsleep) {
        isCrit = true;
        critMult = attStats.criDmg * skillsData.statusRules.sleep.wakeDmgMult;
        def.effects = def.effects.filter(e => e.type !== 'sleep');
        appliedEffects.push('💤 ปลุกจากนิทรา! (Wake-up Strike: คริติคอล 100% & ดาเมจ +30%)');
      }

      if (isCrit && this.options.enableAbilities && def.abilityId === 'nine_lives' && Math.random() < 0.20) {
        const h = this.applyNineLivesDodgeHeal(def, defenderHeals, true);
        hitReports.push(`${def.name} หลบคริติคอล (+${h} HP)`);
        targetHits.push({ targetName: def.name, damage: 0, isCrit: false, isMiss: true });
        continue;
      }

      const baseAtkStat = (sk as any).useDefForAtk ? attStats.def : attStats.atk;
      if ((sk as any).useDefForAtk) {
        appliedEffects.push(`🛡️ เกราะกระแทก: ใช้ค่า DEF (${attStats.def}) คำนวณพลังโจมตีแทน ATK`);
      }
      let effectiveSkillMult = sk.damageMult * skillLvlMult;
      if (this.options.enableSkillEffects && bonusIf) {
        const condMet =
          bonusIf.status === 'burn_or_poison'
            ? hasStatus(def, 'burn') || hasStatus(def, 'poison')
            : hasStatus(def, bonusIf.status);
        if (condMet) {
          effectiveSkillMult *= 1 + bonusIf.extraMult;
        }
      }
      let { finalDmg } = this.computeTeamHitDamage(
        att,
        def,
        baseAtkStat,
        defStats,
        attStats,
        effectiveSkillMult,
        elemMult,
        isCrit,
        critMult,
        appliedEffects,
        undefined,
        blockRes,
        sk.element as ElementId
      );

      if (this.options.enableSameElementBonus && sk.element === att.element) {
        finalDmg = Math.round(finalDmg * (1 + elementsData.multipliers.sameElementDamageBonus));
      }

      if (this.options.enableAbilities && att.abilityId === 'oceanic_surge' && att.sp >= att.baseStats.maxSp * 0.50 && sk.element === 'water') {
        finalDmg = Math.round(finalDmg * 1.20);
        appliedEffects.push(`Ability [${att.abilityName}] จ้าวคลั่งสมุทร (SP≥50%) ดาเมจน้ำ +20%`);
      }

      if (hasStatus(def, 'vulnerable')) {
        finalDmg = Math.round(finalDmg * (1 + skillsData.statusRules.vulnerable.extraDmgPct));
        appliedEffects.push('💔 เปราะบาง: รับดาเมจ +25%');
      }

      if (hasStatus(att, 'taunt')) {
        finalDmg = Math.round(finalDmg * (1 - skillsData.statusRules.taunt.dmgReductionPct));
        appliedEffects.push('💢 ยั่วยุ: ดาเมจลดลง 10%');
      }

      if (hasStatus(att, 'iron_body')) {
        const redPct = (skillsData.statusRules as any).iron_body?.selfDmgRedPct ?? 0.30;
        finalDmg = Math.round(finalDmg * (1 - redPct));
        appliedEffects.push(`🦾 กายาเหล็ก: ลดดาเมจผู้ใช้เองลง ${Math.round(redPct * 100)}%`);
      }

      if (hasStatus(def, 'elemental_ward') && sk.element !== 'neutral') {
        const wardEf = def.effects.find(e => e.type === 'elemental_ward');
        const redPct = wardEf?.value ?? (skillsData.statusRules as any).elemental_ward?.elemDmgRedPct ?? 0.10;
        finalDmg = Math.round(finalDmg * (1 - redPct));
        appliedEffects.push(`💠 เกราะสลายธาตุ: ลดดาเมจธาตุลง ${Math.round(redPct * 100)}%`);
      }
      if (hasStatus(def, 'iron_fortress')) {
        const fortEf = def.effects.find(e => e.type === 'iron_fortress');
        const redPct = fortEf?.value ?? (skillsData.statusRules as any).iron_fortress?.dmgRedPct ?? 0.15;
        finalDmg = Math.round(finalDmg * (1 - redPct));
        appliedEffects.push(`🏰 ค่ายกลปราการเหล็ก: ลดดาเมจที่ได้รับลง ${Math.round(redPct * 100)}%`);
      }

      if (this.options.enableAbilities) {
        const metalOffMult = applyMetalOffensiveAbilities({
          att,
          def,
          actionType: 'skill',
          isCrit,
          enemyImmuneToStatus: Boolean(this.options.bossRushMode && att.side === 'A'),
          otherEnemies: this.getLivingFighters(this.getOpposingSquad(att.side)),
          appliedEffects,
          applyEffect: (t, ef, en) => applyEffectToTarget(t, ef, en),
        });
        if (metalOffMult !== 1.0) finalDmg = Math.round(finalDmg * metalOffMult);
        const metalDefMult = applyMetalDefensiveAbilities({ def, appliedEffects });
        if (metalDefMult !== 1.0) finalDmg = Math.round(finalDmg * metalDefMult);

        if (def.abilityId === 'mud_hide' && Math.random() < 0.50) {
          finalDmg = Math.round(finalDmg * 0.75);
          appliedEffects.push(`${def.name} [${def.abilityName}] (50%) หนังเหนียว ลดดาเมจ 25%`);
        }
        if (def.abilityId === 'viscous_elastic_body' && Math.random() < 0.60) {
          finalDmg = Math.round(finalDmg * 0.80);
          appliedEffects.push(`${def.name} [${def.abilityName}] (60%) กายเนื้อหยุ่นตัวลดดาเมจ 20%`);
        }
        if (def.abilityId === 'bufotoxin_skin') {
          finalDmg = Math.round(finalDmg * 0.90);
          if (Math.random() < 0.55) {
            applyEffectToTarget(att, { type: 'poison', duration: 3, stacks: 1 }, true);
            appliedEffects.push(`${def.name} [${def.abilityName}] (55%) ยางพิษลดดาเมจ 10% & แพร่พิษใส่ ${att.name}`);
          }
        }
        if (def.abilityId === 'caustic_venom_aura' && Math.random() < 0.40) {
          applyEffectToTarget(att, { type: 'poison', duration: 3, stacks: 1 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (40%) ไอกรดพิษแพร่พิษใส่ ${att.name}`);
        }
        if (att.abilityId === 'glacial_fang_hunt' && (hasStatus(def, 'freeze') || hasStatus(def, 'ice_skin'))) {
          finalDmg = Math.round(finalDmg * 1.30);
          appliedEffects.push(`Ability [${att.abilityName}] ขยี้ศัตรูแช่แข็ง/Ice Skin ดาเมจ +30%`);
        }
        if (att.abilityId === 'caustic_venom_aura' && hasStatus(def, 'poison')) {
          finalDmg = Math.round(finalDmg * 1.25);
          appliedEffects.push(`Ability [${att.abilityName}] ไอกรดพิษขยี้เป้าหมายติดพิษ ดาเมจ +25%`);
        }
        if (def.abilityId === 'ancient_bulwark') {
          finalDmg = Math.round(finalDmg * 0.88);
          if (def.hp < def.baseStats.maxHp * 0.65 && !hasStatus(def, 'energy_coat')) {
            applyEffectToTarget(def, { type: 'energy_coat', duration: 3 }, true);
            appliedEffects.push(`${def.name} [${def.abilityName}] กายาจิตนิรันดร์ กางเกราะพลังงาน (Energy Coat 3 เทิร์น)`);
          }
        }
        if (def.abilityId === 'electro_sense' && Math.random() < 0.45) {
          applyEffectToTarget(def, { type: 'energy_coat', duration: 2 }, true);
          applyEffectToTarget(att, { type: 'debuff_hit', value: 10, duration: 2 }, true);
          appliedEffects.push(`${def.name} [${def.abilityName}] (45%) สัมผัสกระแสจิตคุ้มภัย กางเกราะพลังงาน (Energy Coat 2 เทิร์น) & ลด HIT ${att.name} 10 แต้ม`);
        }
        if (def.abilityId === 'nematocyst_paralysis' && Math.random() < 0.50) {
          applyEffectToTarget(att, { type: 'paralysis', duration: 2 }, true);
          att.gauge = Math.max(0, att.gauge - 8);
          appliedEffects.push(`${def.name} [${def.abilityName}] (50%) สัมผัสกัลปังหาพิษชา สะท้อนเข็มพิษเนมาโทซิสต์ ติดอัมพาต 2 เทิร์น & ตัดเกจ -8`);
        }
        if (att.abilityId === 'neurotoxic_stinger' && hasStatus(def, 'poison') && Math.random() < 0.65) {
          finalDmg = Math.round(finalDmg * 1.18);
          appliedEffects.push(`Ability [${att.abilityName}] (65%) เหล็กในพิษอัมพาต ดาเมจ+18%`);
          if (Math.random() < 0.50) {
            applyEffectToTarget(def, { type: 'paralysis', duration: 2 }, true);
            appliedEffects.push(`Ability [${att.abilityName}] ศัตรูติดอัมพาต 2 เทิร์น`);
          }
        }
        if (att.abilityId === 'nematocyst_paralysis' && Math.random() < 0.50) {
          applyEffectToTarget(def, { type: 'paralysis', duration: 2 }, true);
          def.gauge = Math.max(0, def.gauge - 8);
          appliedEffects.push(`Ability [${att.abilityName}] (50%) สัมผัสกัลปังหาพิษชา ศัตรูติดอัมพาต 2 เทิร์น & ตัดเกจ -8`);
        }
        if (att.abilityId === 'trihead_discord_roar') {
          const hasBad = hasStatus(def, 'burn') || def.effects.some(e => !e.type.startsWith('buff_') && e.type !== 'shield');
          if (hasBad) {
            finalDmg = Math.round(finalDmg * 1.20);
            appliedEffects.push(`Ability [${att.abilityName}] ขย้ำศัตรูติดเผาไหม้/ดีบัฟ ดาเมจ+20%`);
          }
          if (Math.random() < 0.50) {
            applyEffectToTarget(def, { type: 'debuff_atk', value: 0.15, duration: 2 }, true);
            appliedEffects.push(`Ability [${att.abilityName}] (50%) เสียงคำรามลด ATK -15%`);
          }
        }
        if (att.abilityId === 'abyssal_maelstrom_pull' && Math.random() < 0.55) {
          def.sp = Math.max(0, def.sp - 10);
          def.gauge = Math.max(0, def.gauge - 10);
          appliedEffects.push(`Ability [${att.abilityName}] (55%) วังวนดูด SP -10 & ตัดเกจ -10`);
        }
        if (def.abilityId === 'nightmare_eater_barrier') {
          const drain = Math.min(att.sp, 15);
          att.sp -= drain;
          def.sp = Math.min(def.baseStats.maxSp, def.sp + drain);
          appliedEffects.push(`${def.name} [${def.abilityName}] กลืนกินฝันร้าย ดูดซับ SP -${drain} จาก ${att.name} คืนตนเอง`);
        }
        if (def.abilityId === 'imperial_pixiu_ward') {
          def.sp = Math.min(def.baseStats.maxSp, def.sp + 6);
          appliedEffects.push(`${def.name} [${def.abilityName}] ดูดซับปราณอัสนีฟื้น +6 SP`);
        }
        if (def.abilityId === 'bronze_furnace_hide') {
          if (sk.element === 'fire') {
            finalDmg = Math.round(finalDmg * 0.50);
            appliedEffects.push(`${def.name} [${def.abilityName}] กายทองแดงดูดซับไฟ ลดดาเมจไฟ 50%`);
          }
          if (Math.random() < 0.50) {
            const reflect = Math.round(defStats.atk * 0.25);
            this.applyDamageToTarget(att, reflect);
            appliedEffects.push(`${def.name} [${def.abilityName}] (50%) สะท้อนเพลิงโลหะ ${reflect} ดาเมจใส่ ${att.name}`);
          }
        }
        if (def.abilityId === 'invulnerable_golden_pelt' && sk.element === 'neutral') {
          finalDmg = Math.round(finalDmg * 0.85);
          appliedEffects.push(`${def.name} [${def.abilityName}] ขนทองคำลดดาเมจกายภาพ 15%`);
        }
        if (def.abilityId === 'ironwood_regrowth' && Math.random() < 0.40) {
          const leech = Math.round(def.baseStats.maxHp * 0.03);
          this.applyDamageToTarget(att, leech);
          def.hp = Math.min(def.baseStats.maxHp, def.hp + leech);
          appliedEffects.push(`${def.name} [${def.abilityName}] (40%) เถาวัลย์ดูดเลือด ${leech} HP จาก ${att.name}`);
        }
        if (def.abilityId === 'lightning_conductor_trunk' && finalDmg > 0) {
          def.sp = Math.min(def.baseStats.maxSp, def.sp + 10);
          const shieldGained = Math.round(finalDmg * 0.30);
          def.shield = Math.min(def.baseStats.maxHp * 0.50, def.shield + shieldGained);
          appliedEffects.push(`${def.name} [${def.abilityName}] เสาล่อฟ้า ฟื้น +10 SP & แปลงดาเมจ 30% (+${shieldGained}) เป็นเกราะ`);
        }
        if (blockRes.isBlocked) {
          applyOnBlockAbilities(att, def, attStats, defStats, appliedEffects, {
            applyEffect: (target, ef, en) => applyEffectToTarget(target, ef, en),
            applyCounterDamage: (target, rawDamage) => {
              this.applyDamageToTarget(target as TeamFighterState, Math.round(rawDamage));
            },
          });
        }
      }

      let coverRes: { allyDmg: number; tankAbsorbed: number; coverTank: TeamFighterState | null } = {
        allyDmg: finalDmg,
        tankAbsorbed: 0,
        coverTank: null,
      };
      if (scope === 'single_enemy') {
        coverRes = this.applySingleTargetDamageWithTankCover(def, finalDmg, appliedEffects);
      } else {
        this.applyDamageToTarget(def, finalDmg);
      }

      if (this.options.enableSkillEffects && skillLifestealPct > 0 && finalDmg > 0 && !hasStatus(att, 'stone_curse')) {
        const ls = Math.round(finalDmg * skillLifestealPct);
        if (ls > 0) {
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          totalSkillHeal += ls;
          appliedEffects.push(`ดูดเลือด +${ls} HP`);
        }
      }

      if (this.options.enableAbilities && (att.abilityId === 'glacial_fang_hunt' || att.abilityId === 'duat_soul_eater') && finalDmg > 0 && !hasStatus(att, 'stone_curse')) {
        const ls = Math.round(finalDmg * 0.12);
        att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
        totalSkillHeal += ls;
        appliedEffects.push(`ดูดเลือด +${ls} HP`);
      }

      if (this.options.enableAbilities && att.abilityId === 'thorn_regrowth' && finalDmg > 0 && !hasStatus(att, 'vulnerable')) {
        const sh = Math.round(finalDmg * 0.15);
        if (sh > 0) {
          att.shield = Math.min(att.baseStats.maxHp * 0.50, att.shield + sh);
          const ex = att.effects.find(e => e.type === 'shield');
          if (ex) ex.duration = Math.max(ex.duration, 2);
          else att.effects.push({ type: 'shield', duration: 2 });
          appliedEffects.push(`เกราะหนามพฤกษา +${sh}`);
        }
      }

      if (this.options.enableAbilities && att.abilityId === 'oceanic_surge' && Math.random() < 0.40) {
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
        appliedEffects.push(`Ability [${att.abilityName}] (40%) ฟื้นฟู +15 SP`);
      }

      if (this.options.enableAbilities && att.abilityId === 'static_discharge' && Math.random() < 0.45) {
        const boltDmg = Math.max(1, Math.round(attStats.atk * 0.30));
        this.applyDamageToTarget(def, boltDmg);
        appliedEffects.push(`สายฟ้าแฉลบผ่าซ้ำ ⚡ -${boltDmg} HP`);
      }

      if (def.hp <= 0 && this.options.enableAbilities && att.abilityId === 'static_discharge') {
        att.gauge = Math.min(100, att.gauge + 25);
        appliedEffects.push(`Ability [${att.abilityName}] สังหารศัตรูสำเร็จ ได้รับเกจ +25`);
      }

      if (isCrit && this.options.enableAbilities && att.abilityId === 'colossal_tremor') {
        const enemySquad = att.side === 'A' ? this.squadB : this.squadA;
        const livingEnemies = this.getLivingFighters(enemySquad);
        const shockwaveDmg = Math.max(1, Math.round(attStats.atk * 0.25));
        for (const en of livingEnemies) {
          this.applyDamageToTarget(en, shockwaveDmg);
        }
        appliedEffects.push(`คลื่นกระแทกแผ่นดินไหว 💥 -${shockwaveDmg} HP ใส่ศัตรูทั้งหมด`);
      }

      if (this.options.enableAbilities && att.abilityId === 'tartarus_three_fangs' && def.hp > 0) {
        if (Math.random() < 0.35) {
          const biteDmg = Math.max(1, Math.round(attStats.atk * 0.35));
          this.applyDamageToTarget(def, biteDmg);
          appliedEffects.push(`Ability [${att.abilityName}] (35%) เศียรที่สองฉลามกัดซ้ำ 💥 -${biteDmg} HP`);
        }
        if (Math.random() < 0.30 && def.hp > 0) {
          const dispRes = applyEffectToTarget(def, { type: 'dispel', count: 1 }, true);
          if (dispRes) {
            appliedEffects.push(`Ability [${att.abilityName}] (30%) ${dispRes}`);
          }
        }
      }

      if (this.options.enableAbilities && att.abilityId === 'psionic_spirit_orbs') {
        const orb = att.effects.find(e => e.type === 'spirit_orb');
        if (orb && (orb.stacks ?? 1) >= 4 && Math.random() < 0.20) {
          att.effects = att.effects.filter(e => e.type !== 'spirit_orb');
          const enemySquad = att.side === 'A' ? this.squadB : this.squadA;
          const livingEnemies = this.getLivingFighters(enemySquad);
          const burstDmg = Math.max(1, Math.round(attStats.atk * 0.65));
          for (const en of livingEnemies) {
            this.applyDamageToTarget(en, burstDmg);
            en.sp = Math.max(0, en.sp - 15);
          }
          appliedEffects.push(`Ability [${att.abilityName}] (20%) ระเบิดพลังลูกแก้วจิตวิญญาณ 4 ลูกมหาประลัย 💥 -${burstDmg} HP & ตัด SP -15 ศัตรูทุกคน (สลายลูกแก้วเริ่มสะสมใหม่)`);
        }
      }

      if (this.options.enableAbilities && def.abilityId === 'psionic_spirit_orbs' && def.hp > 0 && Math.random() < 0.35) {
        const confRes = applyEffectToTarget(att, { type: 'confusion', duration: 2 }, true);
        if (confRes) {
          appliedEffects.push(`${def.name} [${def.abilityName}] (35%) ลูกแก้วสะกดจิตสะท้อนใส่ ${att.name} ${confRes}`);
        }
      }

      if (!antAssistUsed && this.applyTeamAntSwarmAssist(att, def, appliedEffects) > 0) {
        antAssistUsed = true;
      }

      if (hasStatus(def, 'bleed')) {
        const maxBleedHits = (skillsData.statusRules.bleed as { maxOnHitPerCycle?: number }).maxOnHitPerCycle ?? 2;
        if ((def.bleedOnHitCountThisCycle ?? 0) < maxBleedHits) {
          def.bleedOnHitCountThisCycle = (def.bleedOnHitCountThisCycle ?? 0) + 1;
          const bHit = applyElementalWardAilmentDmgReduction(def, Math.round(def.baseStats.maxHp * skillsData.statusRules.bleed.onHitDamageHpPct));
          this.applyDamageToTarget(def, bHit);
          appliedEffects.push(`🩸 ติดเลือดไหลซ้ำ -${bHit} HP`);
        }
      }

      if (this.options.enableSkillEffects) {
        applyPostHitStatusReactions(att, def, attStats, defStats, appliedEffects, {
          enableAbilities: this.options.enableAbilities,
          applyEffect: (target, ef, en) => applyEffectToTarget(target, ef, en),
          applyDamage: (target, rawDmg) => {
            this.applyDamageToTarget(target as TeamFighterState, Math.round(rawDmg));
          },
          includeSkinThorns: true,
        });
      }

      // แปะเอฟเฟกต์สถานะ (ถ้าเป็น self ส่งให้คนร่าย ถ้าเป็น enemy ส่งให้เป้าหมาย)
      for (const ef of sk.effects) {
        const reqStatus = (ef as { ifTargetHasStatus?: string }).ifTargetHasStatus;
        if (reqStatus && !hasStatus(def, reqStatus)) {
          continue;
        }
        const efTarget = (ef as { target?: string }).target;
        const rawChance = (ef as { chance?: number }).chance ?? 1.0;
        const slowBonus =
          (ef as { bonusChanceIfSlowed?: number }).bonusChanceIfSlowed && hasStatus(def, 'slow')
            ? (ef as { bonusChanceIfSlowed?: number }).bonusChanceIfSlowed!
            : 0;
        const statusBonus =
          efTarget === 'self'
            ? 0
            : (att.tribeStatusChanceBonus || 0) + (att.roleStatusChanceBonus || 0) + slowBonus;
        const chance = Math.min(1.0, rawChance + statusBonus);
        if (Math.random() < chance) {
          const recipient = efTarget === 'self' ? att : def;
          const hpBefore = recipient.hp;
          const shBefore = recipient.shield;
          const efPayload = { ...ef, sourceId: `${att.side}_${att.slotIndex}` };
          const res = applyEffectToTarget(recipient, efPayload as { type: string; value?: number; duration?: number; sourceId?: string });
          if (recipient === att) {
            totalSkillHeal += Math.max(0, Math.round(recipient.hp - hpBefore));
            totalSkillShield += Math.max(0, Math.round(recipient.shield - shBefore));
          }
          if (res) appliedEffects.push(res);
        }
      }

      totalDamage += finalDmg;
      if (isCrit) anyCrit = true;
      if (blockRes.isBlocked) anyBlocked = true;
      if (blockRes.isArmorBreak) anyArmorBreak = true;
      hitLandedCount++;
      elemMultSample = elemMult;
      targetHits.push({
        targetName: def.name,
        damage: coverRes.allyDmg,
        isCrit,
        isMiss: false,
        isBlocked: blockRes.isBlocked,
        isArmorBreak: blockRes.isArmorBreak,
        elementMult: elemMult,
      });
      if (coverRes.coverTank && coverRes.tankAbsorbed > 0) {
        targetHits.push({
          targetName: coverRes.coverTank.name,
          damage: coverRes.tankAbsorbed,
          isCrit: false,
          isMiss: false,
          isBlocked: true,
          isArmorBreak: false,
          elementMult: 1,
          isTankCover: true,
        });
      }
      hitReports.push(
        `${def.name} โดนดาเมจ ${coverRes.allyDmg}${coverRes.coverTank ? ` (🛡️ ${coverRes.coverTank.name} รับแทน ${coverRes.tankAbsorbed})` : ''}${isCrit ? ' [CRIT!]' : ''}${blockRes.isBlocked ? ' [BLOCK]' : ''}`
      );

      // สกิลเป้าเดี่ยวที่มีแรงกระแทกกระจายสู่ทีมศัตรู (เช่น สกิลธาตุ Tier L: ศัตรูตัวอื่นในทีมโดน 50% ของดาเมจที่ทำได้)
      if (splashDamagePct > 0 && finalDmg > 0 && scope === 'single_enemy') {
        const splashTargets = this.getLivingFighters(this.getOpposingSquad(att.side)).filter(e => e !== def);
        const splashPctLabel = Math.round(splashDamagePct * 100);
        for (const splashTgt of splashTargets) {
          const splashDmg = Math.max(1, Math.round(finalDmg * splashDamagePct));
          this.applyDamageToTarget(splashTgt, splashDmg);
          totalDamage += splashDmg;
          targetHits.push({
            targetName: splashTgt.name,
            damage: splashDmg,
            isCrit: false,
            isMiss: false,
            isBlocked: false,
            isArmorBreak: false,
            elementMult: elemMult,
            isSplash: true,
          });
          hitReports.push(`${splashTgt.name} โดนแรงกระแทก ${splashDmg} (${splashPctLabel}%)`);
        }
      }
    }

    if (this.options.enableAbilities && att.abilityId === 'venomous_bee_hive' && hitLandedCount > 0 && getBeeSwarmCount(att) >= 1) {
      const others = this.getLivingFighters(this.getOpposingSquad(att.side)).filter(e => !targets.includes(e));
      executeBeeSwarmStings(att, [...targets.filter(t => t.hp > 0), ...others], {
        enableAbilities: true,
        burstPct: 0.03,
        appliedEffects,
        applyEffect: applyEffectToTarget,
      });
    }

    this.recordEvent({
      turn: this.round,
      actorSide: att.side,
      actorName: att.name,
      targetName: targets.map(t => t.name).join(', '),
      actionType: 'skill',
      actionName: sk.name,
      skillId: sk.id,
      skillElement: sk.element,
      skillTier: sk.tier,
      targetScope: scope as TurnEvent['targetScope'],
      targetHits,
      damage: totalDamage,
      healed: totalSkillHeal,
      defenderHeals: defenderHeals.length ? defenderHeals : undefined,
      shieldGained: totalSkillShield,
      spCost,
      isCrit: anyCrit,
      isMiss: hitLandedCount === 0 && targetHits.some(h => h.isMiss),
      isBlocked: anyBlocked,
      isArmorBreak: anyArmorBreak,
      elementMult: elemMultSample,
      appliedEffects,
      message: `[รอบ ${this.round}] ${att.name} ใช้ [${sk.name}] (-${spCost} SP)${smartTag}${targetTag} โจมตี [${hitReports.join(' | ')}]`,
    });
  }

  private performSignature(att: TeamFighterState) {
    const heroMeta = HERO_MAP.get(att.id);
    const sigCfg = getSignatureConfig(att.rarity);
    const baseSigMult = (heroMeta as { customSigMult?: number })?.customSigMult !== undefined ? (heroMeta as { customSigMult?: number }).customSigMult! : sigCfg.damageMult;
    const damageMult = baseSigMult > 0 ? baseSigMult * (att.tribeSignatureDmgMult ?? 1.0) : 0;
    const appliedEffects: string[] = [];

    // กำหนดกลุ่มเป้าหมายตามชนิดท่าไม้ตาย
    const friendlyLiving = this.getLivingFighters(this.getLivingSquad(att.side));
    const enemyLiving = this.getLivingFighters(this.getOpposingSquad(att.side));
    const allyHpBeforeSig = new Map<TeamFighterState, number>(friendlyLiving.map(a => [a, a.hp]));
    let sigQueenHeal = 0;
    let sigQueenShield = 0;
    let sigSpChanged = 0;
    let sigAntDmg = 0;
    let sigAntTargetName = '';
    let sigAntTargets: NonNullable<TurnEvent['targetHits']> = [];
    let sigAntElemMult = 1;
    let sigCustomScope: TurnEvent['targetScope'] = 'all_allies';
    let sigCustomTargets = '';

    // 1. สกิลบัฟ/ฮีลหมู่ (เช่น สิงโต, กวาง, เต่า, กระรอก)
    if (att.id === 'lion') {
      for (const ally of friendlyLiving) {
        applyEffectToTarget(ally, { type: 'buff_atk', value: 0.20, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_spd', value: 0.15, duration: 2 });
      }
      appliedEffects.push('คำรามปลุกขวัญ: บัฟสมาชิกทุกคน ATK +20%, SPD +15% (2 เทิร์น)');
    } else if (att.id === 'deer') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.12);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'shield', value: 0.15, duration: 2 });
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 15);
      }
      appliedEffects.push('เขากวางศักดิ์สิทธิ์: ฮีลเพื่อนทุกคน 12%, เกราะ 15% และฟื้นฟู +15 SP');
    } else if (att.id === 'turtle') {
      for (const ally of friendlyLiving) {
        applyEffectToTarget(ally, { type: 'shield', value: 0.15, duration: 2 });
        applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
      }
      appliedEffects.push('ปราการกระดองวารี: มอบเกราะทีม 15% Max HP และล้าง 1 ดีบัฟ');
    } else if (att.id === 'squirrel') {
      for (const ally of friendlyLiving) {
        applyEffectToTarget(ally, { type: 'buff_hit', value: 20, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_cri', value: 12, duration: 2 });
      }
      appliedEffects.push('ลำแสงพวงหาง: บัฟทีม HIT +20 และ CRI% +12% (2 เทิร์น)');
    } else if (att.id === 'flamingo') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.15);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 15);
        applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
      }
      appliedEffects.push('ระบำเพลิงพิทักษ์ฝูง: ฮีลเพื่อนทุกคน 15%, +15 SP และล้าง 1 ดีบัฟ');
    } else if (att.id === 'capybara') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.18);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.20, duration: 2 });
      }
      appliedEffects.push('วารีอุ่นเยียวยาวิญญาณ: ฮีลเพื่อนทุกคน 18% และบัฟ DEF +20% (2 เทิร์น)');
    } else if (att.id === 'sun_stag') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 25);
        applyEffectToTarget(ally, { type: 'buff_atk', value: 0.25, duration: 2 });
      }
      appliedEffects.push('แสงอรุณแห่งการเกิดใหม่: ฮีลเพื่อนทุกคน 25%, +25 SP และบัฟ ATK +25% (2 เทิร์น)');
    } else if (att.id === 'starfish') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.15);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.15, duration: 2 });
      }
      appliedEffects.push('หัตถ์ดาราสมุทรฟื้นชีวา: ฮีลเพื่อนทุกคน 15% และบัฟ DEF +15% (2 เทิร์น)');
    } else if (att.id === 'sea_otter') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.18);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 15);
        applyEffectToTarget(ally, { type: 'shield', value: 0.12, duration: 2 });
      }
      appliedEffects.push('ไข่มุกวารีคุ้มทัพ: ฮีลเพื่อนทุกคน 18%, +15 SP และกางเกราะทีม 12% Max HP');
    } else if (att.id === 'dolphin') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'buff_spd', value: 0.20, duration: 2 });
      }
      appliedEffects.push('คลื่นเสียงแห่งปาฏิหาริย์: ฮีลเพื่อนทุกคน 25%, ล้างดีบัฟทั้งหมด และบัฟ SPD +20% (2 เทิร์น)');
    } else if (att.id === 'dove') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.15);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'buff_spd', value: 0.15, duration: 2 });
      }
      appliedEffects.push('ปีกสันติภาพเยียวยา: ฮีลเพื่อนทุกคน 15% และบัฟ SPD +15% (2 เทิร์น)');
    } else if (att.id === 'swan') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.18);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'shield', value: 0.12, duration: 2 });
        applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
      }
      appliedEffects.push('ระบำวายุพิทักษ์ชีวา: ฮีลเพื่อนทุกคน 18%, กางเกราะทีม 12% Max HP และล้าง 1 ดีบัฟ');
    } else if (att.id === 'quetzal') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'buff_spd', value: 0.25, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_flee', value: 15, duration: 2 });
      }
      appliedEffects.push('มหาพรแห่งเทพเจ้าสายลม: ฮีลเพื่อนทุกคน 25%, ล้างดีบัฟทั้งหมด และบัฟ SPD +25%/FLEE +15 (2 เทิร์น)');
    } else if (att.id === 'pig') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.15);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.15, duration: 2 });
      }
      appliedEffects.push('โคลนแร่ธาตุเยียวยา: ฮีลเพื่อนทุกคน 15% และบัฟ DEF +15% (2 เทิร์น)');
    } else if (att.id === 'wombat') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.18);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'shield', value: 0.12, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.20, duration: 2 });
      }
      appliedEffects.push('ปราการโพรงดินพิทักษ์: ฮีลเพื่อนทุกคน 18%, เกราะทีม 12% Max HP และบัฟ DEF +20% (2 เทิร์น)');
    } else if (att.id === 'giraffe') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.25, duration: 2 });
      }
      appliedEffects.push('พรมิ่งขวัญแห่งผืนดิน: ฮีลเพื่อนทุกคน 25%, ล้างดีบัฟทั้งหมด และบัฟ DEF +25% (2 เทิร์น)');
    } else if (att.id === 'koala') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.15);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.15, duration: 2 });
      }
      appliedEffects.push('ไออุ่นพฤกษาโอบนิทรา: ฮีลเพื่อนทุกคน 15% และบัฟ DEF +15% (2 เทิร์น)');
    } else if (att.id === 'hornbill') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'regen', value: 0.06, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.25, duration: 2 });
      }
      appliedEffects.push('พรมหาวนาลัยพิทักษ์ชีพ: ฮีลเพื่อนทุกคน 25%, ล้างดีบัฟทั้งหมด, รีเจน 6% และบัฟ DEF +25% (2 เทิร์น)');
    } else if (att.id === 'bee') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.15);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.15, duration: 2 });
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 10);
      }
      appliedEffects.push('ละอองนมผึ้งฟื้นฟูรัง: ฮีลเพื่อนทุกคน 15%, บัฟ DEF +15% (2 เทิร์น) และ +10 SP');
    } else if (att.id === 'salamander') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.18);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
        applyEffectToTarget(ally, { type: 'regen', value: 0.06, duration: 2 });
      }
      appliedEffects.push('หัตถ์สมานวิญญาณซาลาแมนเดอร์: ฮีลเพื่อนทุกคน 18%, ล้างดีบัฟ 1 สถานะ และรีเจน 6% (2 เทิร์น)');
    } else if (att.id === 'horseshoe_crab') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'shield', value: 0.15, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.25, duration: 2 });
      }
      appliedEffects.push('มหาปราการโลหิตครามล้างกัลป์: ฮีลเพื่อนทุกคน 25%, ล้างดีบัฟทั้งหมด, เกราะทีม 15% Max HP และบัฟ DEF +25% (2 เทิร์น)');
    } else if (att.id === 'albatross') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'shield', value: 0.18, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_spd', value: 0.20, duration: 2 });
      }
      appliedEffects.push('ปีกเงินปัดเป่ามรสุม: ฮีลเพื่อนทุกคน 25%, ล้างดีบัฟทั้งหมด, เกราะทีม 18% Max HP และบัฟ SPD +20% (2 เทิร์น)');
    } else if (att.id === 'krill') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.15);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.15, duration: 2 });
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 10);
      }
      appliedEffects.push('ละอองแสงออโรราฝูงเคยฟื้นชีวา: ฮีลเพื่อนทุกคน 15%, บัฟ DEF +15% (2 เทิร์น) และ +10 SP');
    } else if (att.id === 'beluga') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.18);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
        applyEffectToTarget(ally, { type: 'shield', value: 0.12, duration: 2 });
      }
      appliedEffects.push('คลื่นเพลงบริสุทธิ์สมานทัพ: ฮีลเพื่อนทุกคน 18%, ล้างดีบัฟ 1 สถานะ และเกราะทีม 12% Max HP (2 เทิร์น)');
    } else if (att.id === 'reindeer') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'regen', value: 0.06, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.25, duration: 2 });
      }
      appliedEffects.push('มหาพรมงกุฎแสงเหนือชุบวิญญาณ: ฮีลเพื่อนทุกคน 25%, ล้างดีบัฟทั้งหมด, รีเจน 6% (2 เทิร์น) และบัฟ DEF +25% (2 เทิร์น)');
    } else if (att.id === 'cockroach') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.15);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.15, duration: 2 });
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 10);
      }
      appliedEffects.push('ฟีโรโมนทมิฬรวมฝูงคืนชีพ: ฮีลเพื่อนทุกคน 15%, บัฟ DEF +15% (2 เทิร์น) และ +10 SP');
    } else if (att.id === 'tokay_gecko') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.18);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
        applyEffectToTarget(ally, { type: 'shield', value: 0.12, duration: 2 });
      }
      appliedEffects.push('กู่ก้องสมานวิญญาณรัตติกาล: ฮีลเพื่อนทุกคน 18%, ล้างดีบัฟ 1 สถานะ และเกราะทีม 12% Max HP (2 เทิร์น)');
    } else if (att.id === 'axolotl') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'regen', value: 0.06, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.25, duration: 2 });
      }
      appliedEffects.push('มหาปาฏิหาริย์ชุบวิญญาณแห่งเงามืด: ฮีลเพื่อนทุกคน 25%, ล้างดีบัฟทั้งหมด, รีเจน 6% (2 เทิร์น) และบัฟ DEF +25% (2 เทิร์น)');
    } else if (att.id === 'alpaca') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.18);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
        applyEffectToTarget(ally, { type: 'shield', value: 0.12, duration: 2 });
      }
      appliedEffects.push('ไออุ่นปุยขนสุริยะโอบอุ้ม: ฮีลเพื่อนทุกคน 18%, ล้างดีบัฟ 1 สถานะ และเกราะทีม 12% Max HP (2 เทิร์น)');
    } else if (att.id === 'white_elephant') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.26);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.25, duration: 2 });
      }
      appliedEffects.push('มหาบารมีคชสารเผือกแสงทิพย์คุ้มเกล้า: ฮีลเพื่อนทุกคน 26%, ล้างดีบัฟทั้งหมด และบัฟ DEF +25% (2 เทิร์น)');
    } else if (att.id === 'star_nosed_mole') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.15);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 15);
      }
      appliedEffects.push('สัมผัสประสาทความเร็วแสงนำทัพ: ฮีลเพื่อนทุกคน 15% และเติม +15 SP');
    } else if (att.id === 'mouflon') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.18);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'shield', value: 0.12, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_spd', value: 0.15, duration: 2 });
      }
      appliedEffects.push('เกราะประจุไฟฟ้าสถิตขนแกะคุ้มภัย: ฮีลเพื่อนทุกคน 18%, เกราะทีม 12% Max HP และบัฟ SPD +15% (2 เทิร์น)');
    } else if (att.id === 'okapi') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.26);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'buff_atk', value: 0.20, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_spd', value: 0.20, duration: 2 });
      }
      appliedEffects.push('มหากระตุ้นชีพจรสายฟ้าพงไพรลึกลับ: ฮีลเพื่อนทุกคน 26%, ล้างดีบัฟทั้งหมด, บัฟ ATK +20% & SPD +20% (2 เทิร์น)');
    } else if (att.id === 'hamster') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.15);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 15);
      }
      appliedEffects.push('คลื่นจิตเกื้อหนุนดวงใจ: ฮีลเพื่อนทุกคน 15% และฟื้นฟู +15 SP');
    } else if (att.id === 'crane') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.20);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
      }
      appliedEffects.push('ระบำจิตชำระมลทิน: ฮีลเพื่อนทุกคน 20% Max HP และล้าง 1 ดีบัฟ');
    } else if (att.id === 'blue_whale') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 20);
        applyEffectToTarget(ally, { type: 'buff_hit', value: 15, duration: 2 });
      }
      appliedEffects.push('คลื่นโซนาร์จิตมหาสมุทร: ฮีลเพื่อนทุกคน 25%, ฟื้นฟู +20 SP และบัฟ HIT +15 (2 เทิร์น)');
    } else if (att.id === 'manatee') {
      for (const ally of friendlyLiving) {
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.15, duration: 2 });
      }
      appliedEffects.push('มหาคลื่นจิตธาราคุ้มภัย: บัฟทีม DEF +15% (2 เทิร์น)');
    } else if (att.id === 'snapping_turtle') {
      for (const ally of friendlyLiving) {
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.22, duration: 2 });
      }
      appliedEffects.push('กรามเหล็กสะบั้นปฐพี: บัฟทีม DEF +22% (2 เทิร์น)');
    } else if (att.id === 'pegasus') {
      for (const ally of friendlyLiving) {
        ally.gauge = Math.min(100, ally.gauge + 15);
      }
      appliedEffects.push('พายุสวรรค์ปีกเพกาซัสสลายค่ายกล: เร่งเกจฝ่ายตนเอง +15');
    } else if (att.id === 'bai_ze') {
      for (const ally of friendlyLiving) {
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
      }
      appliedEffects.push('มหาผนึกเก้าเนตรสะกดหมื่นอสูร: ล้างดีบัฟทีมตนเองทั้งหมด');
    } else if (att.id === 'scarab') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.28);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'shield', value: 0.20, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.25, duration: 2 });
      }
      appliedEffects.push('ปฐพีนิรันดร์สคารับคืนชีพ: ฮีลทีม 28%, เกราะปฐพี 20% และบัฟ DEF +25% (2 เทิร์น)');
    } else if (att.id === 'makara') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.28);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 16);
      }
      for (const en of enemyLiving) {
        if (Math.random() < 0.50) {
          applyEffectToTarget(en, { type: 'confusion', duration: 1 }, this.options.enableAbilities);
        }
        applyEffectToTarget(en, { type: 'debuff_atk', value: 0.15, duration: 2 }, this.options.enableAbilities);
      }
      appliedEffects.push('มหาบทเพลงไซเรนกล่อมสมุทร: ฮีลทีม 28%, ล้างดีบัฟทั้งหมด, ฟื้น +16 SP พร้อมสะกดศัตรู (สับสน 50% + ลด ATK -15%)');
    } else if (att.id === 'simurgh') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.28);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'buff_spd', value: 0.25, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_flee', value: 15, duration: 2 });
      }
      appliedEffects.push('ขนนกวิเศษพฤกษาโอสถแห่งซีมูร์ก: ฮีลทีม 28%, ล้างดีบัฟทั้งหมด และบัฟ SPD+25%/Flee+15%');
    } else if (att.id === 'yatagarasu') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.25);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'buff_atk', value: 0.25, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_cri', value: 15, duration: 2 });
        ally.gauge = Math.min(100, ally.gauge + 15);
      }
      appliedEffects.push('สุริยันสามไตรภพนำทัพสู่ชัย: ฮีลทีม 25%, บัฟ ATK+25%/CRI+15% และเร่งเกจทีม +15');
    } else if (att.id === 'pixiu') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.26);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'shield', value: 0.18, duration: 2 });
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 25);
      }
      appliedEffects.push('อัสนีสมบัติสวรรค์ปัดเป่าเคราะห์: ฮีลทีม 26%, เกราะอัสนี 18%, +25 SP และล้างดีบัฟทั้งหมด');
    } else if (att.id === 'caladrius') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.32);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'regen', value: 0.08, duration: 2 });
      }
      appliedEffects.push('ปีกหิมะพิสุทธิ์ดูดซับมลทินนิรันดร์: ฮีลทีม 32%, ล้างดีบัฟทั้งหมด และมอบ Regen 8% (2 เทิร์น)');
    } else if (att.id === 'barometz') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.30);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'regen', value: 0.08, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.20, duration: 2 });
      }
      appliedEffects.push('พฤกษาชีพนิรันดร์แห่งแกะสวรรค์: ฮีลทีม 30%, Regen 8%, ล้างดีบัฟทั้งหมด และบัฟ DEF +20%');
    } else if (att.id === 'jin_chan') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.28);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 20);
        applyEffectToTarget(ally, { type: 'buff_atk', value: 0.18, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.18, duration: 2 });
      }
      appliedEffects.push('โอสถทองกลั่นพิษคืนอายุวัฒนะ: ฮีลทีม 28%, ล้างดีบัฟ, +20 SP และบัฟ ATK/DEF +18%');
    } else if (att.id === 'beelzebub') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.26);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        const shBefore = ally.shield;
        applyEffectToTarget(ally, { type: 'shield', value: 0.16, duration: 2 });
        applyEffectToTarget(ally, { type: 'cleanse', count: 2 });
        applyEffectToTarget(ally, { type: 'buff_atk', value: 0.20, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_spd', value: 0.15, duration: 2 });
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 12);
        if (ally === att) {
          sigQueenHeal = healAmt;
          sigQueenShield = Math.max(0, Math.round(ally.shield - shBefore));
          sigSpChanged = 12;
        }
      }
      const drainedNames: string[] = [];
      for (const en of enemyLiving) {
        en.sp = Math.max(0, en.sp - 12);
        let blindNote = '';
        if (Math.random() < 0.75) {
          const bRes = applyEffectToTarget(en, { type: 'blind', duration: 1 }, this.options.enableAbilities);
          if (bRes) blindNote = '+ตาบอด';
        }
        drainedNames.push(`${en.name}(-12 SP${blindNote})`);
      }
      const disruptStr = drainedNames.length > 0 ? ` · ก่อกวน ${drainedNames.join(', ')}` : '';
      appliedEffects.push(`งานเลี้ยงฝูงแมลงวันอเวจี: ฮีลทีม 26%, เกราะ 16%, ล้าง 2 ดีบัฟ, บัฟ ATK+20%/SPD+15% & +12 SP${disruptStr}`);
    } else if (att.id === 'unicorn') {
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.32);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        applyEffectToTarget(ally, { type: 'shield', value: 0.20, duration: 2 });
        applyEffectToTarget(ally, { type: 'buff_def', value: 0.25, duration: 2 });
      }
      appliedEffects.push('เขาศักดิ์สิทธิ์บริสุทธิ์พิทักษ์ภพ: ฮีลทีม 32%, ล้างดีบัฟทั้งหมด, เกราะ 20% และบัฟ DEF +25%');
    } else if (att.id === 'queen_ant') {
      const summoned = addAntSwarmStacks(att, 2);
      for (const ally of friendlyLiving) {
        const healAmt = Math.round(ally.baseStats.maxHp * 0.24);
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + healAmt);
        applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
        const shBefore = ally.shield;
        applyEffectToTarget(ally, { type: 'shield', value: 0.15, duration: 2 });
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 15);
        if (ally === att) {
          sigQueenHeal = healAmt;
          sigQueenShield = Math.max(0, Math.round(ally.shield - shBefore));
          sigSpChanged = 15;
        }
      }
      const activeAnts = getAntSwarmCount(att);
      const antEnemies = this.selectTargets(att, 'single_enemy');
      let antChargeTag = '';
      if (activeAnts > 0 && antEnemies.length > 0) {
        const enemy = antEnemies[0];
        consumeAntSwarmStacks(att, activeAnts);
        const attStats = getEffectiveStats(att, this.options.enableAbilities);
        const defStats = getEffectiveStats(enemy, this.options.enableAbilities);
        sigAntElemMult = getElementMultiplier(att.element, getEffectiveElement(enemy), att.side, this.options.forcedElementAdvantage);
        sigAntDmg = computeAntSwarmDamage(attStats.atk, defStats.def, 0.65 * activeAnts, sigAntElemMult);
        this.applyDamageToTarget(enemy, sigAntDmg);
        applyEffectToTarget(enemy, { type: 'debuff_spd', value: 0.15, duration: 2 }, this.options.enableAbilities);
        sigAntTargetName = enemy.name;
        sigAntTargets = [{ targetName: enemy.name, damage: sigAntDmg, isCrit: false, isMiss: false, elementMult: sigAntElemMult }];
        antChargeTag = ` & ส่งฝูงมด ${activeAnts} ตัวรุมโจมตี ${enemy.name} -${sigAntDmg} HP & ลด SPD 15% (มดที่โจมตีหายไปทั้งหมด)`;
      }
      const sumTag = summoned > 0 ? `เสกมด +${summoned} ตัว, ` : '';
      appliedEffects.push(`บัญชานางพญามดรุมทัพและฟื้นฟูรัง: ${sumTag}ฮีลทีม 24%, ล้างดีบัฟทั้งหมด, เกราะ 15% & +15 SP${antChargeTag}`);
    } else if (att.id === 'queen_bee') {
      sigCustomScope = 'all_enemies';
      sigCustomTargets = enemyLiving.map(t => t.name).join(', ');
      executeQueenBeeSignature(att, enemyLiving, {
        enableAbilities: this.options.enableAbilities,
        burstPct: 0.03,
        appliedEffects,
        applyEffect: applyEffectToTarget,
      });
    } else if (damageMult === 0 && heroMeta?.signatureEffect) {
      const sigEf = heroMeta.signatureEffect as Record<string, unknown>;
      const sigEfType = String(sigEf.type || '');
      if (ATOMIC_SIGNATURE_EFFECT_TYPES.has(sigEfType)) {
        const isSelf = isSelfTargetingAtomicEffectType(sigEfType, typeof sigEf.value === 'number' ? sigEf.value : undefined);
        const recipients = isSelf ? (sigEf.target === 'all_allies' ? friendlyLiving : [att]) : enemyLiving;
        for (const r of recipients) {
          const res = applyEffectToTarget(r, sigEf as { type: string; value?: number; duration?: number }, this.options.enableAbilities);
          if (res) appliedEffects.push(recipients.length > 1 ? `${r.name}: ${res}` : res);
        }
      } else {
        const fb = applyCompositeSignatureEffectFallback({
          att,
          allies: friendlyLiving,
          enemies: enemyLiving,
          sigEffect: sigEf,
          sigName: att.signatureName,
          damageDealt: 0,
          enableAbilities: this.options.enableAbilities,
          applyEffect: applyEffectToTarget,
          appliedEffects,
        });
        sigQueenShield += fb.shieldGained;
        sigSpChanged += fb.spChanged;
      }
    }

    // ปรับแต่งผลการฮีลหมู่จากท่าไม้ตายสายสนับสนุน (ระงับเมื่อติดกลายเป็นหิน และคูณโบนัส Supporter แถวหลัง +8%)
    const sigHealBonusMult = (att.roleHealShieldMult ?? 1) * (att.natureHealShieldMult ?? 1);
    let sigTotalTeamHeal = 0;
    for (const ally of friendlyLiving) {
      const before = allyHpBeforeSig.get(ally);
      if (before === undefined || ally.hp <= before) continue;
      if (hasStatus(ally, 'stone_curse')) {
        ally.hp = before;
        continue;
      }
      const rawHealed = ally.hp - before;
      if (sigHealBonusMult > 1) {
        const extraHeal = Math.round(rawHealed * (sigHealBonusMult - 1));
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + extraHeal);
      }
      sigTotalTeamHeal += Math.max(0, Math.round(ally.hp - before));
    }
    if (sigQueenHeal === 0 && sigTotalTeamHeal > 0) {
      sigQueenHeal = sigTotalTeamHeal;
    }

    // 2. ดาเมจ (ถ้ามี)
    if (damageMult > 0) {
      if (this.options.enableAbilities && att.abilityId === 'psionic_spirit_orbs') {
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

      // ดาเมจต้องเล็งเฉพาะศัตรูเสมอ ห้ามนำ target: "all_allies" ของบัฟมาใช้เป็นเป้าหมายดาเมจ
      const sigEffectMeta = heroMeta?.signatureEffect as { target?: string; count?: number } | undefined;
      const effectTarget = sigEffectMeta?.target;
      const isRandomMultiTarget = effectTarget === 'random_enemies';
      const randomHitCount = isRandomMultiTarget ? Math.max(1, Number(sigEffectMeta?.count) || 3) : 0;
      const scope =
        effectTarget === 'all_enemies' ? 'all_enemies' :
        effectTarget === 'front_mid_enemies' ? 'front_mid_enemies' :
        effectTarget === 'front_enemies' ? 'front_enemies' : 'single_enemy';

      const targets = isRandomMultiTarget
        ? Array.from({ length: randomHitCount }, () => enemyLiving[Math.floor(Math.random() * enemyLiving.length)]).filter(Boolean)
        : scope === 'all_enemies'
        ? enemyLiving
        : this.selectTargets(att, scope, att.element);
      const hitReports: string[] = [];
      const targetHits: NonNullable<TurnEvent['targetHits']> = [];
      const defenderHeals: NonNullable<TurnEvent['defenderHeals']> = [];
      let totalDamage = 0;
      let anyCrit = false;
      let anyBlocked = false;
      let anyArmorBreak = false;
      let elemMultSample = 1;
      let antAssistUsed = false;

      for (const rawDef of targets) {
        const alivePool = enemyLiving.filter(e => e.hp > 0);
        const def = isRandomMultiTarget
          ? alivePool.length > 0
            ? alivePool[Math.floor(Math.random() * alivePool.length)]
            : null
          : rawDef;
        if (!def) break;
        const elemMult = getElementMultiplier(att.element, getEffectiveElement(def), att.side, this.options.forcedElementAdvantage);
        const attStats = getEffectiveStats(att, this.options.enableAbilities);
        const defStats = getEffectiveStats(def, this.options.enableAbilities);

        const wasAsleep = hasStatus(def, 'sleep');
        const isGuaranteedCrit = att.id === 'garuda' || wasAsleep;
        const blockRes = resolveBlockAndPierce(attStats.ab, defStats.block, {
          canBlock: !isGuaranteedCrit && canDefenderBlock(def),
          defAbilityId: def.abilityId,
          enableAbilities: this.options.enableAbilities,
        });

        let isCrit = false;
        let critMult = 1.0;
        if (att.id === 'garuda') {
          isCrit = true;
          critMult = attStats.criDmg;
        }
        if (wasAsleep) {
          isCrit = true;
          critMult = attStats.criDmg * skillsData.statusRules.sleep.wakeDmgMult;
          def.effects = def.effects.filter(e => e.type !== 'sleep');
          appliedEffects.push('💤 ปลุกจากนิทรา! (Wake-up Strike: คริติคอล 100% & ดาเมจ +30%)');
        }
        if (isCrit && this.options.enableAbilities && def.abilityId === 'nine_lives' && Math.random() < 0.20) {
          const h = this.applyNineLivesDodgeHeal(def, defenderHeals, true);
          hitReports.push(`${def.name} หลบคริติคอล (+${h} HP)`);
          targetHits.push({ targetName: def.name, damage: 0, isCrit: false, isMiss: true });
          continue;
        }

        let { finalDmg } = this.computeTeamHitDamage(
          att,
          def,
          attStats.atk,
          defStats,
          attStats,
          damageMult,
          elemMult,
          isCrit,
          critMult,
          appliedEffects,
          att.id === 'nine_tailed_fox' ? { extraIgnoreDefPct: 0.25, label: 'เจาะเกราะ 25% (Ignore DEF 25%)' } : undefined,
          blockRes,
          att.element
        );

        if (hasStatus(def, 'vulnerable')) {
          finalDmg = Math.round(finalDmg * (1 + skillsData.statusRules.vulnerable.extraDmgPct));
          appliedEffects.push('💔 เปราะบาง: รับดาเมจ +25%');
        }

        if (hasStatus(att, 'taunt')) {
          finalDmg = Math.round(finalDmg * (1 - skillsData.statusRules.taunt.dmgReductionPct));
          appliedEffects.push('💢 ยั่วยุ: ดาเมจลดลง 10%');
        }

        if (hasStatus(att, 'iron_body')) {
          const redPct = (skillsData.statusRules as any).iron_body?.selfDmgRedPct ?? 0.30;
          finalDmg = Math.round(finalDmg * (1 - redPct));
          appliedEffects.push(`🦾 กายาเหล็ก: ลดดาเมจผู้ใช้เองลง ${Math.round(redPct * 100)}%`);
        }

        if (hasStatus(def, 'elemental_ward') && att.element !== 'neutral') {
          const wardEf = def.effects.find(e => e.type === 'elemental_ward');
          const redPct = wardEf?.value ?? (skillsData.statusRules as any).elemental_ward?.elemDmgRedPct ?? 0.10;
          finalDmg = Math.round(finalDmg * (1 - redPct));
          appliedEffects.push(`💠 เกราะสลายธาตุ: ลดดาเมจธาตุลง ${Math.round(redPct * 100)}%`);
        }
        if (hasStatus(def, 'iron_fortress')) {
          const fortEf = def.effects.find(e => e.type === 'iron_fortress');
          const redPct = fortEf?.value ?? (skillsData.statusRules as any).iron_fortress?.dmgRedPct ?? 0.15;
          finalDmg = Math.round(finalDmg * (1 - redPct));
          appliedEffects.push(`🏰 ค่ายกลปราการเหล็ก: ลดดาเมจที่ได้รับลง ${Math.round(redPct * 100)}%`);
        }

        if (this.options.enableAbilities && att.abilityId === 'oceanic_surge' && att.sp >= att.baseStats.maxSp * 0.50 && att.element === 'water') {
          finalDmg = Math.round(finalDmg * 1.20);
          appliedEffects.push(`Ability [${att.abilityName}] จ้าวคลั่งสมุทร (SP≥50%) ดาเมจน้ำ +20%`);
        }

        if (this.options.enableAbilities) {
          const metalOffMult = applyMetalOffensiveAbilities({
            att,
            def,
            actionType: 'signature',
            isCrit,
            enemyImmuneToStatus: Boolean(this.options.bossRushMode && att.side === 'A'),
            otherEnemies: this.getLivingFighters(this.getOpposingSquad(att.side)),
            appliedEffects,
            applyEffect: (t, ef, en) => applyEffectToTarget(t, ef, en),
          });
          if (metalOffMult !== 1.0) finalDmg = Math.round(finalDmg * metalOffMult);
          const metalDefMult = applyMetalDefensiveAbilities({ def, appliedEffects });
          if (metalDefMult !== 1.0) finalDmg = Math.round(finalDmg * metalDefMult);

          if (def.abilityId === 'mud_hide' && Math.random() < 0.50) {
            finalDmg = Math.round(finalDmg * 0.75);
            appliedEffects.push(`${def.name} [${def.abilityName}] (50%) หนังเหนียว ลดดาเมจ 25%`);
          }
          if (def.abilityId === 'viscous_elastic_body' && Math.random() < 0.60) {
            finalDmg = Math.round(finalDmg * 0.80);
            appliedEffects.push(`${def.name} [${def.abilityName}] (60%) กายเนื้อหยุ่นตัวลดดาเมจ 20%`);
          }
          if (def.abilityId === 'bufotoxin_skin') {
            finalDmg = Math.round(finalDmg * 0.90);
            if (Math.random() < 0.55) {
              applyEffectToTarget(att, { type: 'poison', duration: 3, stacks: 1 }, true);
              appliedEffects.push(`${def.name} [${def.abilityName}] (55%) ยางพิษลดดาเมจ 10% & แพร่พิษใส่ ${att.name}`);
            }
          }
          if (def.abilityId === 'caustic_venom_aura' && Math.random() < 0.40) {
            applyEffectToTarget(att, { type: 'poison', duration: 3, stacks: 1 }, true);
            appliedEffects.push(`${def.name} [${def.abilityName}] (40%) ไอกรดพิษแพร่พิษใส่ ${att.name}`);
          }
          if (att.abilityId === 'glacial_fang_hunt' && (hasStatus(def, 'freeze') || hasStatus(def, 'ice_skin'))) {
            finalDmg = Math.round(finalDmg * 1.30);
            appliedEffects.push(`Ability [${att.abilityName}] ขยี้ศัตรูแช่แข็ง/Ice Skin ดาเมจ +30%`);
          }
          if (att.abilityId === 'caustic_venom_aura' && hasStatus(def, 'poison')) {
            finalDmg = Math.round(finalDmg * 1.25);
            appliedEffects.push(`Ability [${att.abilityName}] ไอกรดพิษขยี้เป้าหมายติดพิษ ดาเมจ +25%`);
          }
          if (def.abilityId === 'ancient_bulwark') {
            finalDmg = Math.round(finalDmg * 0.88);
            if (def.hp < def.baseStats.maxHp * 0.65 && !hasStatus(def, 'energy_coat')) {
              applyEffectToTarget(def, { type: 'energy_coat', duration: 3 }, true);
              appliedEffects.push(`${def.name} [${def.abilityName}] กายาจิตนิรันดร์ กางเกราะพลังงาน (Energy Coat 3 เทิร์น)`);
            }
          }
          if (def.abilityId === 'electro_sense' && Math.random() < 0.45) {
            applyEffectToTarget(def, { type: 'energy_coat', duration: 2 }, true);
            applyEffectToTarget(att, { type: 'debuff_hit', value: 10, duration: 2 }, true);
            appliedEffects.push(`${def.name} [${def.abilityName}] (45%) สัมผัสกระแสจิตคุ้มภัย กางเกราะพลังงาน (Energy Coat 2 เทิร์น) & ลด HIT ${att.name} 10 แต้ม`);
          }
          if (def.abilityId === 'imperial_pixiu_ward') {
            def.sp = Math.min(def.baseStats.maxSp, def.sp + 6);
            appliedEffects.push(`${def.name} [${def.abilityName}] ดูดซับปราณอัสนีฟื้น +6 SP`);
          }
          if (def.abilityId === 'nematocyst_paralysis' && Math.random() < 0.50) {
            applyEffectToTarget(att, { type: 'paralysis', duration: 2 }, true);
            att.gauge = Math.max(0, att.gauge - 8);
            appliedEffects.push(`${def.name} [${def.abilityName}] (50%) สัมผัสกัลปังหาพิษชา สะท้อนเข็มพิษเนมาโทซิสต์ ติดอัมพาต 2 เทิร์น & ตัดเกจ -8`);
          }
          if (att.abilityId === 'neurotoxic_stinger' && hasStatus(def, 'poison') && Math.random() < 0.65) {
            finalDmg = Math.round(finalDmg * 1.18);
            appliedEffects.push(`Ability [${att.abilityName}] (65%) เหล็กในพิษอัมพาต ดาเมจ+18%`);
            if (Math.random() < 0.50) {
              applyEffectToTarget(def, { type: 'paralysis', duration: 2 }, true);
              appliedEffects.push(`Ability [${att.abilityName}] ศัตรูติดอัมพาต 2 เทิร์น`);
            }
          }
          if (att.abilityId === 'nematocyst_paralysis' && Math.random() < 0.50) {
            applyEffectToTarget(def, { type: 'paralysis', duration: 2 }, true);
            def.gauge = Math.max(0, def.gauge - 8);
            appliedEffects.push(`Ability [${att.abilityName}] (50%) สัมผัสกัลปังหาพิษชา ศัตรูติดอัมพาต 2 เทิร์น & ตัดเกจ -8`);
          }
          if (blockRes.isBlocked) {
            applyOnBlockAbilities(att, def, attStats, defStats, appliedEffects, {
              applyEffect: (target, ef, en) => applyEffectToTarget(target, ef, en),
              applyCounterDamage: (target, rawDamage) => {
                this.applyDamageToTarget(target as TeamFighterState, Math.round(rawDamage));
              },
            });
          }
        }

        let sigCoverRes: { allyDmg: number; tankAbsorbed: number; coverTank: TeamFighterState | null } = {
          allyDmg: finalDmg,
          tankAbsorbed: 0,
          coverTank: null,
        };
        if (scope === 'single_enemy') {
          sigCoverRes = this.applySingleTargetDamageWithTankCover(def, finalDmg, appliedEffects);
        } else {
          this.applyDamageToTarget(def, finalDmg);
        }

        if (this.options.enableAbilities && att.abilityId === 'glacial_fang_hunt' && finalDmg > 0 && !hasStatus(att, 'stone_curse')) {
          const ls = Math.round(finalDmg * 0.12);
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          appliedEffects.push(`ดูดเลือด +${ls} HP`);
        }

        if (att.id === 'verdant_hydra' && finalDmg > 0 && !hasStatus(att, 'stone_curse')) {
          const drain = Math.round(finalDmg * 0.25);
          att.hp = Math.min(att.baseStats.maxHp, att.hp + drain);
          appliedEffects.push(`เก้าเศียรกลืนชีพ: สูบเลือด +${drain} HP`);
        }

        if (this.options.enableAbilities && att.abilityId === 'thorn_regrowth' && finalDmg > 0 && !hasStatus(att, 'vulnerable')) {
          const sh = Math.round(finalDmg * 0.15);
          if (sh > 0) {
            att.shield = Math.min(att.baseStats.maxHp * 0.50, att.shield + sh);
            const ex = att.effects.find(e => e.type === 'shield');
            if (ex) ex.duration = Math.max(ex.duration, 2);
            else att.effects.push({ type: 'shield', duration: 2 });
            appliedEffects.push(`เกราะหนามพฤกษา +${sh}`);
          }
        }

      if (this.options.enableAbilities && att.abilityId === 'oceanic_surge' && Math.random() < 0.40) {
        att.sp = Math.min(att.baseStats.maxSp, att.sp + 15);
        appliedEffects.push(`Ability [${att.abilityName}] (40%) ฟื้นฟู +15 SP`);
      }

      if (this.options.enableAbilities && att.abilityId === 'static_discharge' && Math.random() < 0.45) {
        const boltDmg = Math.max(1, Math.round(attStats.atk * 0.30));
        this.applyDamageToTarget(def, boltDmg);
        appliedEffects.push(`สายฟ้าแฉลบผ่าซ้ำ ⚡ -${boltDmg} HP`);
      }

      if (def.hp <= 0 && this.options.enableAbilities && att.abilityId === 'static_discharge') {
        att.gauge = Math.min(100, att.gauge + 25);
        appliedEffects.push(`Ability [${att.abilityName}] สังหารศัตรูสำเร็จ ได้รับเกจ +25`);
      }

      if (isCrit && this.options.enableAbilities && att.abilityId === 'colossal_tremor') {
        const enemySquad = att.side === 'A' ? this.squadB : this.squadA;
        const livingEnemies = this.getLivingFighters(enemySquad);
        const shockwaveDmg = Math.max(1, Math.round(attStats.atk * 0.25));
        for (const en of livingEnemies) {
          this.applyDamageToTarget(en, shockwaveDmg);
        }
        appliedEffects.push(`คลื่นกระแทกแผ่นดินไหว 💥 -${shockwaveDmg} HP ใส่ศัตรูทั้งหมด`);
      }

      if (this.options.enableAbilities && att.abilityId === 'tartarus_three_fangs' && def.hp > 0) {
        if (Math.random() < 0.35) {
          const biteDmg = Math.max(1, Math.round(attStats.atk * 0.35));
          this.applyDamageToTarget(def, biteDmg);
          appliedEffects.push(`Ability [${att.abilityName}] (35%) เศียรที่สองฉลามกัดซ้ำ 💥 -${biteDmg} HP`);
        }
        if (Math.random() < 0.30 && def.hp > 0) {
          const dispRes = applyEffectToTarget(def, { type: 'dispel', count: 1 }, true);
          if (dispRes) {
            appliedEffects.push(`Ability [${att.abilityName}] (30%) ${dispRes}`);
          }
        }
      }

      if (this.options.enableAbilities && att.abilityId === 'psionic_spirit_orbs') {
        const orb = att.effects.find(e => e.type === 'spirit_orb');
        if (orb && (orb.stacks ?? 1) >= 4 && Math.random() < 0.20) {
          att.effects = att.effects.filter(e => e.type !== 'spirit_orb');
          const enemySquad = att.side === 'A' ? this.squadB : this.squadA;
          const livingEnemies = this.getLivingFighters(enemySquad);
          const burstDmg = Math.max(1, Math.round(attStats.atk * 0.65));
          for (const en of livingEnemies) {
            this.applyDamageToTarget(en, burstDmg);
            en.sp = Math.max(0, en.sp - 15);
          }
          appliedEffects.push(`Ability [${att.abilityName}] (20%) ระเบิดพลังลูกแก้วจิตวิญญาณ 4 ลูกมหาประลัย 💥 -${burstDmg} HP & ตัด SP -15 ศัตรูทุกคน (สลายลูกแก้วเริ่มสะสมใหม่)`);
        }
      }

      if (this.options.enableAbilities && def.abilityId === 'psionic_spirit_orbs' && def.hp > 0 && Math.random() < 0.35) {
        const confRes = applyEffectToTarget(att, { type: 'confusion', duration: 2 }, true);
        if (confRes) {
          appliedEffects.push(`${def.name} [${def.abilityName}] (35%) ลูกแก้วสะกดจิตสะท้อนใส่ ${att.name} ${confRes}`);
        }
      }

      if (!antAssistUsed && this.applyTeamAntSwarmAssist(att, def, appliedEffects) > 0) {
        antAssistUsed = true;
      }

        if (hasStatus(def, 'bleed')) {
          const maxBleedHits = (skillsData.statusRules.bleed as { maxOnHitPerCycle?: number }).maxOnHitPerCycle ?? 2;
          if ((def.bleedOnHitCountThisCycle ?? 0) < maxBleedHits) {
            def.bleedOnHitCountThisCycle = (def.bleedOnHitCountThisCycle ?? 0) + 1;
            const bHit = applyElementalWardAilmentDmgReduction(def, Math.round(def.baseStats.maxHp * skillsData.statusRules.bleed.onHitDamageHpPct));
            this.applyDamageToTarget(def, bHit);
            appliedEffects.push(`🩸 ติดเลือดไหลซ้ำ -${bHit} HP`);
          }
        }

        if (this.options.enableSkillEffects) {
          applyPostHitStatusReactions(att, def, attStats, defStats, appliedEffects, {
            enableAbilities: this.options.enableAbilities,
            applyEffect: (target, ef, en) => applyEffectToTarget(target, ef, en),
            applyDamage: (target, rawDmg) => {
              this.applyDamageToTarget(target as TeamFighterState, Math.round(rawDmg));
            },
            includeSkinThorns: true,
          });
        }

        totalDamage += finalDmg;
        if (isCrit) anyCrit = true;
        if (blockRes.isBlocked) anyBlocked = true;
        if (blockRes.isArmorBreak) anyArmorBreak = true;
        elemMultSample = elemMult;
        targetHits.push({
          targetName: def.name,
          damage: sigCoverRes.allyDmg,
          isCrit,
          isMiss: false,
          isBlocked: blockRes.isBlocked,
          isArmorBreak: blockRes.isArmorBreak,
          elementMult: elemMult,
        });
        if (sigCoverRes.coverTank && sigCoverRes.tankAbsorbed > 0) {
          targetHits.push({
            targetName: sigCoverRes.coverTank.name,
            damage: sigCoverRes.tankAbsorbed,
            isCrit: false,
            isMiss: false,
            isBlocked: true,
            isArmorBreak: false,
            elementMult: 1,
            isTankCover: true,
          });
        }
        hitReports.push(
          `${def.name} -${sigCoverRes.allyDmg} HP${sigCoverRes.coverTank ? ` (🛡️ ${sigCoverRes.coverTank.name} รับแทน ${sigCoverRes.tankAbsorbed})` : ''}${isCrit ? ' [CRIT!]' : ''}${blockRes.isBlocked ? ' [BLOCK]' : ''}`
        );

        // เอฟเฟกต์สถานะเดี่ยวมาตรฐานจากข้อมูล signatureEffect พื้นฐาน (เฉพาะ atomic types เท่านั้น ไม่ส่งรหัสผสมเข้า applyEffectToTarget)
        if (heroMeta?.signatureEffect) {
          const ef = heroMeta.signatureEffect as { type: string; value?: number; duration?: number; chance?: number; target?: string };
          if (ATOMIC_SIGNATURE_EFFECT_TYPES.has(ef.type)) {
            const isSelfBuff = isSelfTargetingAtomicEffectType(ef.type, ef.value);
            if (!isSelfBuff) {
              const chance = Math.min(1.0, (ef.chance ?? sigCfg.effectChance) + (att.tribeStatusChanceBonus || 0) + (att.roleStatusChanceBonus || 0));
              if (Math.random() < chance) {
                const efPayload = { ...ef, sourceId: `${att.side}_${att.slotIndex}` };
                const res = applyEffectToTarget(def, efPayload as { type: string; value?: number; duration?: number; sourceId?: string }, this.options.enableAbilities);
                if (res && !appliedEffects.includes(res)) appliedEffects.push(res);
              }
            } else if (def === targets[0]) {
              const chance = Math.min(1.0, ef.chance ?? sigCfg.effectChance);
              if (Math.random() < chance) {
                const recipients = ef.target === 'all_allies' ? friendlyLiving : [att];
                for (const r of recipients) {
                  const res = applyEffectToTarget(r, ef as { type: string; value?: number; duration?: number }, this.options.enableAbilities);
                  if (res) {
                    const entry = recipients.length > 1 ? `${r.name}: ${res}` : res;
                    if (!appliedEffects.includes(entry)) appliedEffects.push(entry);
                  }
                }
              }
            }
          }
        }

        // เอฟเฟกต์เฉพาะตัวเพิ่มเติม
        if (att.id === 'peacock') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 });
          applyEffectToTarget(def, { type: 'confusion', duration: 2 });
        } else if (att.id === 'owl') {
          applyEffectToTarget(def, { type: 'confusion', duration: 2 });
          applyEffectToTarget(def, { type: 'blind', duration: 1 });
        } else if (att.id === 'qilin') {
          applyEffectToTarget(def, { type: 'confusion', duration: 2 });
          att.gauge = Math.min(100, att.gauge + 15);
        } else if (att.id === 'platypus') {
          applyEffectToTarget(att, { type: 'shield', value: 0.15, duration: 2 });
          appliedEffects.push('คลื่นเหนี่ยวนำประจุจิต: มอบเกราะ 15% Max HP (2 เทิร์น)');
        } else if (att.id === 'white_lion') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 });
          applyEffectToTarget(def, { type: 'blind', duration: 2 });
          def.gauge = Math.max(0, def.gauge - 10);
        } else if (att.id === 'giant_dragonfly') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          if (Math.random() < 0.65) applyEffectToTarget(def, { type: 'stun', duration: 1 });
        } else if (att.id === 'sea_lion') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          if (Math.random() < 0.40) applyEffectToTarget(def, { type: 'freeze', duration: 1 });
        } else if (att.id === 'porcupine' && Math.random() < 0.30) {
          applyEffectToTarget(def, { type: 'stun', duration: 1 });
        } else if (att.id === 'phoenix') {
          applyEffectToTarget(def, { type: 'burn', duration: 2 });
        } else if (att.id === 'naga') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          def.gauge = Math.max(0, def.gauge - 20);
        } else if (att.id === 'beetle' && Math.random() < 0.45) {
          applyEffectToTarget(att, { type: 'shield', value: 0.18, duration: 2 });
          appliedEffects.push('เขากว่างหนีบเพลิงกัลป์: มอบเกราะ 18% Max HP');
        } else if (att.id === 'crab' && Math.random() < 0.25) {
          applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 });
          appliedEffects.push('ก้ามวารีสกัดคลื่น: มอบเกราะ 12% Max HP');
        } else if (att.id === 'bighorn' && Math.random() < 0.25) {
          applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 });
          appliedEffects.push('เขาเกลียวพสุธาวายุ: มอบเกราะ 12% Max HP');
        } else if (att.id === 'yak') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'shield', value: 0.15, duration: 2 });
            applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
          }
          appliedEffects.push('ปราการวายุหิมาลัย: เกราะทีม 15% Max HP & ล้าง 1 ดีบัฟ');
        } else if (att.id === 'cheetah') {
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push('กรามล่าความเร็ว: เร่งเกจตนเอง +15');
        } else if (att.id === 'ostrich') {
          def.gauge = Math.max(0, def.gauge - 15);
          appliedEffects.push('เตะสกัดพายุคลั่ง: ตัดเกจเป้าหมาย -15');
        } else if (att.id === 'owl') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          appliedEffects.push('พายุสะกดจิตปีกราตรี: สโลว์เป้าหมาย (2 เทิร์น)');
        } else if (att.id === 'crow') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          appliedEffects.push('พายุขนนกสับสน: สโลว์เป้าหมาย (2 เทิร์น)');
        } else if (att.id === 'condor') {
          if (Math.random() < 0.70) {
            applyEffectToTarget(def, { type: 'stun', duration: 1 });
          }
          const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_hit', 'buff_flee', 'shield'];
          def.effects = def.effects.filter(e => !buffTypes.includes(e.type));
          appliedEffects.push('ไซโคลนมหาวาตภัย: สลายบัฟเป้าหมายทั้งหมด & สตัน 1 เทิร์น');
        } else if (att.id === 'cougar') {
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push('พุ่งขย้ำจากผาหิน: เร่งเกจตนเอง +15');
        } else if (att.id === 'perentie') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          appliedEffects.push('คมเขี้ยวพสุธาปลิดชีพ: สโลว์เป้าหมาย (2 เทิร์น)');
        } else if (att.id === 'prairie_dog') {
          applyEffectToTarget(def, { type: 'blind', duration: 1 });
          appliedEffects.push('เสียงเตือนป่วนพสุธา: ตาบอด 1 เทิร์น');
        } else if (att.id === 'anteater') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 });
          appliedEffects.push('กรงเล็บทลายจอมปลวก: ลด ATK เป้าหมาย 20% (2 เทิร์น)');
        } else if (att.id === 'elephant') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          def.gauge = Math.max(0, def.gauge - 15);
          appliedEffects.push('มหาแผ่นดินไหวสะท้านภพ: สโลว์ & ตัดเกจเป้าหมาย -15');
        } else if (att.id === 'grizzly') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 });
          appliedEffects.push('อุ้งตีนกริสลี่ถล่มผา: ลด DEF เป้าหมาย 30% (2 เทิร์น)');
        } else if (att.id === 'sloth') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'buff_def', value: 0.20, duration: 2 });
            applyEffectToTarget(ally, { type: 'shield', value: 0.12, duration: 2 });
          }
          appliedEffects.push('โอบกอดเถาวัลย์พฤกษา: บัฟ DEF +20% & เกราะ 12% ให้ทีม');
        } else if (att.id === 'tapir') {
          applyEffectToTarget(def, { type: 'sleep', duration: 2 });
          appliedEffects.push('ท่องนิทรากลืนฝัน: หลับใหล 2 เทิร์น');
        } else if (att.id === 'panda') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'shield', value: 0.20, duration: 2 });
          }
          appliedEffects.push('มหาพสุธาไผ่พันลำ: มอบเกราะ 20% Max HP ให้เพื่อนทุกคน');
        } else if (att.id === 'ocelot') {
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push('กรงเล็บพรานพงไพร: เร่งเกจตนเอง +15');
        } else if (att.id === 'clouded_leopard') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          appliedEffects.push('โฉบสังหารยอดเรือนไพร: สโลว์เป้าหมาย (2 เทิร์น)');
        } else if (att.id === 'chameleon') {
          applyEffectToTarget(def, { type: 'debuff_hit', value: 15, duration: 2 });
          appliedEffects.push('สะกดตาสลับสีลวงตา: ลด HIT เป้าหมาย 15 แต้ม (2 เทิร์น)');
        } else if (att.id === 'gibbon') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 });
          appliedEffects.push('เถาวัลย์พันธนาการโหนสวาท: ลด ATK เป้าหมาย 20% (2 เทิร์น)');
        } else if (att.id === 'orangutan') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          def.gauge = Math.max(0, def.gauge - 15);
          appliedEffects.push('มหาพฤกษาทลายภพ: สโลว์ & ตัดเกจเป้าหมาย -15');
        } else if (att.id === 'toad') {
          applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 });
          appliedEffects.push('คางคกพ่นยางพิษสกัดทัพ: เกราะ 12% Max HP');
        } else if (att.id === 'centipede') {
          applyEffectToTarget(def, { type: 'bleed', duration: 3 });
          applyEffectToTarget(def, { type: 'poison', duration: 3, stacks: 1 });
          appliedEffects.push('กรงเล็บร้อยขารุมทึ้ง: เลือดไหล & ติดพิษ 3 เทิร์น');
        } else if (att.id === 'butterfly') {
          def.sp = Math.max(0, def.sp - 20);
          appliedEffects.push('ระบำปีกผีเสื้อพิษลวงตา: ตัด SP ศัตรู -20');
        } else if (att.id === 'gila_monster') {
          applyEffectToTarget(def, { type: 'poison', duration: 3, stacks: 1 });
          appliedEffects.push('ขากรรไกรพิษบดกระดูก: สตัน & ติดพิษ 3 เทิร์น');
        } else if (att.id === 'black_widow') {
          applyEffectToTarget(def, { type: 'poison', duration: 3, stacks: 1 });
          appliedEffects.push('เขี้ยวแม่ม่ายดำปลิดชีพ: ลด DEF 25% & ติดพิษ 3 เทิร์น');
        } else if (att.id === 'pitohui') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          applyEffectToTarget(def, { type: 'poison', duration: 3, stacks: 1 });
          appliedEffects.push('พายุขนนกพิษมึนงง: สโลว์ & ติดพิษ');
        } else if (att.id === 'stonefish') {
          applyEffectToTarget(att, { type: 'shield', value: 0.18, duration: 2 });
          appliedEffects.push('ปราการหินทมิฬขย้ำวิญญาณ: เกราะพิษ 18% Max HP');
        } else if (att.id === 'deathstalker') {
          applyEffectToTarget(def, { type: 'blind', duration: 1 });
          appliedEffects.push('หางมัจจุราชแทงวิญญาณ: ติดพิษ 2 ชั้น & ตาบอด 1 เทิร์น');
        } else if (att.id === 'cone_snail') {
          applyEffectToTarget(def, { type: 'stun', duration: 1 });
          const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_flee', 'buff_hit', 'buff_ab', 'buff_block', 'shield'];
          def.effects = def.effects.filter(e => !buffTypes.includes(e.type));
          def.shield = 0;
          appliedEffects.push('มหาฉมวกมรณะดับประสาท: ตรึงร่าง, สตัน & สลายบัฟทั้งหมด');
        } else if (att.id === 'walrus') {
          applyEffectToTarget(def, { type: 'freeze', duration: 1 });
          appliedEffects.push('งาเหมันต์ทลายธารน้ำแข็ง: สตัน 1 เทิร์น & แช่แข็ง 1 เทิร์น');
        } else if (att.id === 'leopard_seal') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          appliedEffects.push('ขากรรไกรเหมันต์กระชากร่าง: เลือดไหล & สโลว์ 2 เทิร์น');
        } else if (att.id === 'wolverine') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 });
          appliedEffects.push('กรงเล็บคลั่งทลายหิมะ: สตัน 1 เทิร์น & ลด DEF 20%');
        } else if (att.id === 'polar_bear') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 });
          appliedEffects.push('มหาอุ้งตีนถล่มขั้วโลก: สตัน 1 เทิร์น & ลด DEF 30%');
        } else if (att.id === 'ermine') {
          appliedEffects.push('เขี้ยวขาวพริบตาปลิดชีพ: บัฟ CRI+20% (2 เทิร์น)');
        } else if (att.id === 'lynx') {
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push('กรงเล็บเงาหิมะทะลวงจุดตาย: สโลว์ & เร่งเกจตนเอง +15');
        } else if (att.id === 'snow_leopard') {
          applyEffectToTarget(def, { type: 'freeze', duration: 1 });
          appliedEffects.push('โผนขย้ำจากยอดผาเยือกแข็ง: ลด DEF 30% & แช่แข็ง 1 เทิร์น');
        } else if (att.id === 'puffin') {
          def.sp = Math.max(0, def.sp - 20);
          appliedEffects.push('พายุจะงอยเหมันต์ปั่นป่วน: ตาบอด 2 เทิร์น & ตัด SP -20');
        } else if (att.id === 'narwhal') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          appliedEffects.push('หอกเกลียวน้ำแข็งเสียบสกัดจุด: แช่แข็ง 1 เทิร์น & สโลว์ 2 เทิร์น');
        } else if (att.id === 'seagull') {
          appliedEffects.push('เสียงโวยวายปีกวายุสับสน: ตาบอด 2 เทิร์น');
        } else if (att.id === 'armadillo') {
          applyEffectToTarget(att, { type: 'shield', value: 0.12, duration: 2 });
          appliedEffects.push('ก้อนเหล็กทมิฬกลิ้งกระแทก: สตัน 1 เทิร์น & เกราะ 12% Max HP');
        } else if (att.id === 'hyena') {
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 });
          appliedEffects.push('กรามเหล็กขย้ำกระดูกทลายทัพ: สตัน 1 เทิร์น & ลด ATK 20%');
        } else if (att.id === 'sperm_whale') {
          const allySquad = this.getLivingSquad(att.side);
          for (const ally of this.getLivingFighters(allySquad)) {
            applyEffectToTarget(ally, { type: 'shield', value: 0.15, duration: 2 });
          }
          appliedEffects.push('มหาคลื่นกระแทกอเวจีใต้สมุทร: สตัน 1 เทิร์น & เกราะทีม 15% Max HP');
        } else if (att.id === 'tasmanian_devil') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 });
          appliedEffects.push('เขี้ยวปีศาจขย้ำแหลก: ลด DEF 20%');
        } else if (att.id === 'black_vulture') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 });
          applyEffectToTarget(def, { type: 'bleed', duration: 3 });
          appliedEffects.push('จะงอยทมิฬฉีกกระชากวิญญาณ: เลือดไหล 3 เทิร์น & ลด DEF 20%');
        } else if (att.id === 'jaguar') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 });
          appliedEffects.push('เงาพยัคฆ์ขย้ำกะโหลกปลิดชีพ: ตาบอด 2 เทิร์น & ลด DEF 30%');
        } else if (att.id === 'aye_aye') {
          def.sp = Math.max(0, def.sp - 20);
          appliedEffects.push('เนตรปีศาจสะกดวิญญาณ: ตาบอด 2 เทิร์น & ตัด SP -20');
        } else if (att.id === 'crow') {
          def.gauge = Math.max(0, def.gauge - 10);
          appliedEffects.push('พายุขนนกทมิฬกลืนตะวัน: ตาบอด 2 เทิร์น & ตัดเกจ -10');
        } else if (att.id === 'vampire_squid') {
          applyEffectToTarget(def, { type: 'silence', duration: 2 });
          const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_flee', 'buff_hit', 'buff_ab', 'buff_block', 'shield'];
          def.effects = def.effects.filter(e => !buffTypes.includes(e.type));
          def.shield = 0;
          appliedEffects.push('ม่านหมึกดูดเลือด: ใบ้ 2 เทิร์น & ลบล้างบัฟทั้งหมด');
        } else if (att.id === 'sand_frog') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'shield', value: 0.15, duration: 2 });
          }
          appliedEffects.push('กายาทรายพองลมสะท้อนสุริยัน: เกราะทีม 15% Max HP');
        } else if (att.id === 'camel') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'buff_def', value: 0.20, duration: 2 });
          }
          appliedEffects.push('ปราการโหนกสุริยะแห่งทะเลทราย: บัฟ DEF +20% (2 เทิร์น) ให้ทีม');
        } else if (att.id === 'white_bison') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'shield', value: 0.22, duration: 2 });
            applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
          }
          appliedEffects.push('เกราะแสงศักดิ์สิทธิ์ไบซันเทวะ: เกราะทีม 22% Max HP & ล้าง 1 ดีบัฟ');
        } else if (att.id === 'sand_cat') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 });
          appliedEffects.push('กรงเล็บสุริยันฉีกผืนทราย: เลือดไหล 2 เทิร์น');
        } else if (att.id === 'sidewinder') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.25, duration: 2 });
          appliedEffects.push('อสรพิษไซด์ไวนเดอร์ฉกแสงสุริยัน: ลด DEF 25%');
        } else if (att.id === 'akhal_teke') {
          def.gauge = Math.max(0, def.gauge - 20);
          appliedEffects.push('บาทาสวรรค์สะท้านสุริยะทองคำ: ตัดเกจเป้าหมาย -20 แต้ม');
        } else if (att.id === 'caracal') {
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push('ทะยานตะปบแสงสุริยะสังหาร: เร่งเกจตนเอง +15');
        } else if (att.id === 'gyrfalcon') {
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.35, duration: 2 });
          appliedEffects.push('ศรสุริยันดิ่งพิฆาตไจร์ฟอลคอน: ลด DEF เป้าหมาย 35%');
        } else if (att.id === 'frilled_lizard') {
          applyEffectToTarget(def, { type: 'blind', duration: 2 });
          appliedEffects.push('แผ่แผงคอสุริยันสะกดขวัญ: ตาบอด 2 เทิร์น');
        } else if (att.id === 'electric_ray') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'shield', value: 0.15, duration: 2 });
          }
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          appliedEffects.push('เกราะสนามไฟฟ้ากระตุกมรณะ: เกราะทีม 15% Max HP & สโลว์เป้าหมาย');
        } else if (att.id === 'african_buffalo') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'shield', value: 0.20, duration: 2 });
          }
          applyEffectToTarget(def, { type: 'stun', duration: 1 });
          appliedEffects.push('มหาเกราะกระดูกเขาอัสนีบาตพุ่งชน: เกราะทีม 20% Max HP & สตันเป้าหมาย');
        } else if (att.id === 'pistol_shrimp') {
          applyEffectToTarget(def, { type: 'vulnerable', duration: 2 });
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 });
          def.sp = Math.max(0, def.sp - 15);
          appliedEffects.push('กระสุนฟองอากาศ: เปราะบาง 2 เทิร์น & ลด DEF 20% & ตัด SP -15');
        } else if (att.id === 'shark') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 });
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 });
          appliedEffects.push('มหากัดขย้ำ: ติดเลือดไหล 2 เทิร์น & ลด DEF 30%');
        } else if (att.id === 'cassowary') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 });
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 });
          appliedEffects.push('กรงเล็บสังหาร: ติดเลือดไหล 2 เทิร์น & ลด DEF 30%');
        } else if (att.id === 'buffalo') {
          applyEffectToTarget(def, { type: 'taunt', duration: 2, sourceId: `${att.side}_${att.slotIndex}` });
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          appliedEffects.push('เหล็กชนแหลก: ยั่วยุ 2 เทิร์น & สโลว์ 2 เทิร์น');
        } else if (att.id === 'crocodile') {
          applyEffectToTarget(def, { type: 'vulnerable', duration: 2 });
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          appliedEffects.push('มหากัดสะบัดหาง: เปราะบาง 2 เทิร์น & สโลว์ 2 เทิร์น');
        } else if (att.id === 'manatee') {
          applyEffectToTarget(def, { type: 'taunt', duration: 2, sourceId: `${att.side}_${att.slotIndex}` });
          appliedEffects.push('มหาคลื่นจิตธาราคุ้มภัย: ยั่วยุ 2 เทิร์น');
        } else if (att.id === 'snapping_turtle') {
          if (Math.random() < 0.45 && applyEffectToTarget(def, { type: 'stun', duration: 1 })) {
            appliedEffects.push('กรามเหล็กสะบั้นปฐพี: ศัตรูติดสตัน 1 เทิร์น');
          }
        } else if (att.id === 'tiger_beetle') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 });
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push('กรามสายฟ้าสับพริบตาปลิดชีพ: เลือดไหล 2 เทิร์น & เร่งเกจ +15');
        } else if (att.id === 'black_mamba') {
          applyEffectToTarget(def, { type: 'bleed', duration: 3 });
          applyEffectToTarget(def, { type: 'debuff_spd', value: 0.20, duration: 2 });
          appliedEffects.push('อสรพิษดำฉกเขี้ยวอัสนีปลิดชีพ: เลือดไหล 3 เทิร์น & สโลว์ 20%');
        } else if (att.id === 'electric_catfish') {
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          def.gauge = Math.max(0, def.gauge - 10);
          appliedEffects.push('ประจุอัมพาต 350 โวลต์ช็อตกระตุก: สโลว์ & ตัดเกจ -10');
        } else if (att.id === 'zebra') {
          applyEffectToTarget(def, { type: 'blind', duration: 2 });
          def.gauge = Math.max(0, def.gauge - 12);
          appliedEffects.push('แถบสายฟ้าลวงตาโมชันแดซเซิล: ตาบอด 2 เทิร์น & ตัดเกจ -12');
        } else if (att.id === 'electric_eel') {
          applyEffectToTarget(def, { type: 'stun', duration: 1 });
          def.gauge = Math.max(0, def.gauge - 20);
          const buffTypes = ['buff_atk', 'buff_def', 'buff_spd', 'buff_cri', 'buff_flee', 'buff_hit', 'buff_ab', 'buff_block', 'shield'];
          def.effects = def.effects.filter(e => !buffTypes.includes(e.type));
          def.shield = 0;
          appliedEffects.push('มหาทัณฑ์อัสนี 860 โวลต์ถล่มสมรภูมิ: สตัน 1 เทิร์น, ตัดเกจ -20 & สลายบัฟทั้งหมด');
        } else if (att.id === 'xuanwu') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'shield', value: 0.25, duration: 2 });
          }
          applyEffectToTarget(def, { type: 'debuff_cri', value: 20, duration: 2 });
          appliedEffects.push('กำแพงปฐพีดึกดำบรรพ์: เกราะทีม 25% Max HP & ลด CRI ศัตรู 20% (2 เทิร์น)');
        } else if (att.id === 'ziz') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'shield', value: 0.20, duration: 2 });
          }
          appliedEffects.push('กางปีกสกัดมหาวายุ: ม่านวายุคุ้มกาย เกราะทีม 20% Max HP (2 เทิร์น)');
        } else if (att.id === 'khalkotauroi') {
          applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 });
          applyEffectToTarget(def, { type: 'burn', duration: 2 });
          appliedEffects.push('เพลิงอสูรโลหะหลอมเหลว: เกราะหลอมเหลว 20% Max HP & เผาไหม้ 2 เทิร์น');
        } else if (att.id === 'erawan') {
          applyEffectToTarget(att, { type: 'shield', value: 0.20, duration: 2 });
          if (Math.random() < 0.60) {
            applyEffectToTarget(def, { type: 'stun', duration: 1 });
            appliedEffects.push('อัสนีบาตคชสารสะท้านปฐพี: เกราะอัสนี 20% Max HP & สตัน 1 เทิร์น');
          } else {
            appliedEffects.push('อัสนีบาตคชสารสะท้านปฐพี: เกราะอัสนี 20% Max HP');
          }
        } else if (att.id === 'yeti') {
          applyEffectToTarget(att, { type: 'shield', value: 0.25, duration: 2 });
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.15, duration: 2 });
          appliedEffects.push('กำแพงธารน้ำแข็งเยติพิทักษ์: เกราะธารน้ำแข็ง 25% Max HP & ลด ATK เป้าหมาย 15% (2 เทิร์น)');
        } else if (att.id === 'tarasque') {
          const h = Math.round(att.baseStats.maxHp * 0.15);
          att.hp = Math.min(att.baseStats.maxHp, att.hp + h);
          applyEffectToTarget(att, { type: 'counter_stance', duration: 2 });
          appliedEffects.push(`พฤกษากระดองหนามสยบปฐพี: ฟื้น +${h} HP & สะท้อนหนามพฤกษา 2 เทิร์น`);
        } else if (att.id === 'karkinos') {
          applyEffectToTarget(att, { type: 'shield', value: 0.22, duration: 2 });
          applyEffectToTarget(def, { type: 'poison', stacks: 2, duration: 2 });
          appliedEffects.push('ก้ามยักษ์ตัดพิภพปล่อยไอพิษ: กระดองไคติน 22% Max HP & พ่นไอพิษ 2 ชั้น');
        } else if (att.id === 'ammut') {
          const ls = Math.round(finalDmg * 0.35);
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          applyEffectToTarget(def, { type: 'dispel', count: 1 });
          def.gauge = Math.max(0, def.gauge - 15);
          att.gauge = Math.min(100, att.gauge + 15);
          appliedEffects.push(`พิพากษากลืนวิญญาณใต้พิภพ: ดูดเลือด +${ls} HP, ล้าง 1 บัฟ & ขโมยเกจ 15 แต้ม`);
        } else if (att.id === 'nemean_lion') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'cleanse', count: 99 });
            applyEffectToTarget(ally, { type: 'buff_def', value: 0.25, duration: 2 });
          }
          appliedEffects.push('คำรามก้องแสงสุริยะศักดิ์สิทธิ์: ล้างดีบัฟทีมทั้งหมด & บัฟ DEF +25% (2 เทิร์น)');
        } else if (att.id === 'baku') {
          for (const ally of friendlyLiving) {
            applyEffectToTarget(ally, { type: 'shield', value: 0.20, duration: 2 });
            ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + 20);
          }
          if (def.hp > 0) {
            def.atb = Math.max(0, (def.atb ?? 0) - Math.round(ATB_MAX * 0.10));
          }
          appliedEffects.push('มิติมายากลืนฝันร้ายคืนชีพ: บาเรียพลังจิต 20%, ฟื้น +20 SP ให้ทีม & ตัดเกจ ATB ศัตรู -10%');
        } else if (att.id === 'tsuchigumo') {
          applyEffectToTarget(def, { type: 'root', duration: 2 });
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 });
          const ls = Math.round(finalDmg * 0.20);
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          appliedEffects.push(`ค่ายกลใยศิลาเขี้ยวอสูรสูบธรณี: ตรึงร่าง 2 เทิร์น, ลด DEF 30% & สูบเลือด +${ls} HP`);
        } else if (att.id === 'kraken') {
          applyEffectToTarget(def, { type: 'blind', duration: 2 });
          applyEffectToTarget(def, { type: 'root', duration: 2 });
          def.sp = Math.max(0, def.sp - 20);
          appliedEffects.push('หมึกทมิฬหนวดอสูรฉุดลงเหวลึก: ตาบอด & ตรึงร่าง 2 เทิร์น พร้อมดูด SP -20');
        } else if (att.id === 'kamaitachi') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 });
          applyEffectToTarget(att, { type: 'buff_spd', value: 0.25, duration: 2 });
          appliedEffects.push('สามคมเคียววายุสะบั้นวิญญาณ: ฟัน 3 จังหวะเลือดไหล 2 เทิร์น & บัฟ SPD +25%');
        } else if (att.id === 'skoll') {
          def.shield = 0;
          applyEffectToTarget(def, { type: 'burn', duration: 2 });
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 });
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.20, duration: 2 });
          appliedEffects.push('เขี้ยวอุกกาบาตกลืนสุริยัน: ทำลายเกราะ Shield ทันที, เผาไหม้ 2 เทิร์น & ลด ATK/DEF 20%');
        } else if (att.id === 'raiju') {
          applyEffectToTarget(def, { type: 'stun', duration: 1 });
          def.gauge = Math.max(0, def.gauge - 25);
          appliedEffects.push('อสุนีบาตเขี้ยวแสงผ่าจุดตาย: ช็อตสตัน 1 เทิร์น & ตัดเกจไม้ตาย -25');
        } else if (att.id === 'wendigo') {
          applyEffectToTarget(def, { type: 'freeze', duration: 1 });
          const ls = Math.round(finalDmg * 0.25);
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          appliedEffects.push(`กรงเล็บเหมันต์ปลิดวิญญาณ: แช่แข็ง 1 เทิร์น & สูบเลือด +${ls} HP`);
        } else if (att.id === 'weretiger_saming') {
          applyEffectToTarget(def, { type: 'bleed', duration: 2 });
          applyEffectToTarget(def, { type: 'confusion', duration: 2 });
          const ls = Math.round(finalDmg * 0.20);
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          appliedEffects.push(`อาคมสมิงพรางดงกระโจนขย้ำคอ: เลือดไหล & สับสน 2 เทิร์น พร้อมฟื้นฟู +${ls} HP`);
        } else if (att.id === 'manticore') {
          applyEffectToTarget(def, { type: 'poison', stacks: 2, duration: 3 });
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.30, duration: 2 });
          appliedEffects.push('ห่าเข็มพิษหางแมงป่องสังหาร: ฝังพิษ 2 ชั้น (3 เทิร์น) & ลด DEF 30%');
        } else if (att.id === 'camazotz') {
          applyEffectToTarget(def, { type: 'silence', duration: 2 });
          def.gauge = Math.max(0, def.gauge - 20);
          att.gauge = Math.min(100, att.gauge + 20);
          const ls = Math.round(finalDmg * 0.30);
          att.hp = Math.min(att.baseStats.maxHp, att.hp + ls);
          appliedEffects.push(`ปีกรัตติกาลบั่นเศียรสูบวิญญาณ: ใบ้สกิล 2 เทิร์น, ขโมยเกจ 20 แต้ม & สูบเลือด +${ls} HP`);
        } else if (att.id === 'nue') {
          def.sp = Math.max(0, def.sp - 25);
          applyEffectToTarget(def, { type: 'silence', duration: 2 });
          applyEffectToTarget(def, { type: 'confusion', duration: 2 });
          appliedEffects.push('คลื่นจิตอสูรเมฆาทมิฬสะกดชีพ: เผา SP -25, ติดใบ้สกิล & สับสน 2 เทิร์น');
        } else if (att.id === 'catoblepas') {
          applyEffectToTarget(def, { type: 'stone_curse', duration: 1 });
          applyEffectToTarget(def, { type: 'debuff_def', value: 0.25, duration: 2 });
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          appliedEffects.push('มหาเนตรศิลาสาปนิรันดร์: สาปกลายเป็นหิน 1 เทิร์น, ลด DEF 25% & สโลว์ 2 เทิร์น');
        } else if (att.id === 'charybdis') {
          applyEffectToTarget(def, { type: 'root', duration: 2 });
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          applyEffectToTarget(def, { type: 'dispel', count: 1 });
          def.sp = Math.max(0, def.sp - 15);
          appliedEffects.push('วังวนคาริบดิสกลืนห้วงสมุทร: ตรึงร่าง & สโลว์ 2 เทิร์น, สลาย 1 บัฟ & ดูด SP -15');
        } else if (att.id === 'pegasus') {
          applyEffectToTarget(def, { type: 'confusion', duration: 2 });
          applyEffectToTarget(def, { type: 'debuff_spd', value: 0.20, duration: 2 });
          appliedEffects.push('พายุสวรรค์ปีกเพกาซัสสลายค่ายกล: สับสน 2 เทิร์น & ลด SPD 20%');
        } else if (att.id === 'chimera') {
          applyEffectToTarget(def, { type: 'burn', duration: 2 });
          applyEffectToTarget(def, { type: 'confusion', duration: 2 });
          applyEffectToTarget(def, { type: 'silence', duration: 2 });
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 });
          appliedEffects.push('เพลิงกัลป์สามเศียรสะกดสมรภูมิ: เผาไหม้, สับสน, ใบ้สกิล & ลด ATK 20% (2 เทิร์น)');
        } else if (att.id === 'kui') {
          applyEffectToTarget(def, { type: 'paralysis', duration: 2 });
          if (Math.random() < 0.55) applyEffectToTarget(def, { type: 'stun', duration: 1 });
          def.gauge = Math.max(0, def.gauge - 20);
          appliedEffects.push('มหาเสียงกลองอสูรอัสนีบาตสะกดทัพ: อัมพาต 2 เทิร์น, ช็อตสตัน & ตัดเกจ -20');
        } else if (att.id === 'hraesvelgr') {
          if (Math.random() < 0.65) applyEffectToTarget(def, { type: 'freeze', duration: 1 });
          applyEffectToTarget(def, { type: 'slow', duration: 2 });
          applyEffectToTarget(def, { type: 'debuff_spd', value: 0.20, duration: 2 });
          appliedEffects.push('พญาปีกนิรันดร์กาลเหมันต์สะกดชีพ: แช่แข็ง 1 เทิร์น, สโลว์ & ลด SPD 20%');
        } else if (att.id === 'bakedanuki') {
          applyEffectToTarget(def, { type: 'root', duration: 2 });
          applyEffectToTarget(def, { type: 'sleep', duration: 1 });
          applyEffectToTarget(def, { type: 'debuff_atk', value: 0.20, duration: 2 });
          appliedEffects.push('ค่ายกลไพรสณฑ์ใบไม้สะกดนิทรา: ตรึงร่าง 2 เทิร์น, หลับ 1 เทิร์น & ลด ATK 20%');
        } else if (att.id === 'apophis') {
          applyEffectToTarget(def, { type: 'curse', duration: 999 });
          applyEffectToTarget(def, { type: 'silence', duration: 2 });
          applyEffectToTarget(def, { type: 'blind', duration: 2 });
          def.sp = Math.max(0, def.sp - 20);
          def.gauge = Math.max(0, def.gauge - 20);
          appliedEffects.push('อเวจีคราสพญางูสาปนิรันดร์: คำสาปถาวร, ใบ้, ตาบอด 2 เทิร์น, เผา SP -20 & ตัดเกจ -20');
        } else if (att.id === 'bai_ze') {
          applyEffectToTarget(def, { type: 'silence', duration: 2 });
          applyEffectToTarget(def, { type: 'blind', duration: 2 });
          applyEffectToTarget(def, { type: 'dispel', count: 2 });
          appliedEffects.push('มหาผนึกเก้าเนตรสะกดหมื่นอสูร: ใบ้ & ตาบอด 2 เทิร์น, สลายบัฟศัตรู 2 อย่าง');
        }
      }

      if (att.id === 'phoenix') {
        for (const ally of friendlyLiving) {
          const heal = Math.round(ally.baseStats.maxHp * 0.15);
          ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + heal);
          applyEffectToTarget(ally, { type: 'cleanse', count: 1 });
        }
        appliedEffects.push('เพลิงอมตะ: ฮีลทีม +15% HP และล้างดีบัฟ');
      } else if (
        heroMeta?.signatureEffect &&
        !ATOMIC_SIGNATURE_EFFECT_TYPES.has((heroMeta.signatureEffect as { type: string }).type) &&
        appliedEffects.length === 0
      ) {
        const fb = applyCompositeSignatureEffectFallback({
          att,
          allies: friendlyLiving,
          enemies: targets,
          sigEffect: heroMeta.signatureEffect as Record<string, unknown>,
          sigName: att.signatureName,
          damageDealt: totalDamage,
          enableAbilities: this.options.enableAbilities,
          applyEffect: applyEffectToTarget,
          appliedEffects,
        });
        sigQueenHeal += fb.healed;
        sigQueenShield += fb.shieldGained;
        sigSpChanged += fb.spChanged;
      }

      const allMissed = targetHits.length > 0 && targetHits.every(h => h.isMiss);
      this.recordEvent({
        turn: this.round,
        actorSide: att.side,
        actorName: att.name,
        targetName: targets.map(t => t.name).join(', '),
        actionType: 'signature',
        actionName: att.signatureName,
        skillElement: att.element,
        targetScope: scope as TurnEvent['targetScope'],
        targetHits,
        damage: totalDamage,
        healed: sigQueenHeal,
        defenderHeals: defenderHeals.length ? defenderHeals : undefined,
        shieldGained: sigQueenShield,
        spChanged: sigSpChanged || undefined,
        isCrit: anyCrit || hitReports.some(r => r.includes('[CRIT!]')),
        isMiss: allMissed,
        isBlocked: anyBlocked,
        isArmorBreak: anyArmorBreak,
        elementMult: elemMultSample,
        appliedEffects,
        message: `[รอบ ${this.round}] ★ ${att.name} ปลดปล่อยท่าไม้ตาย [${att.signatureName}]! (${hitReports.join(', ')}) ${appliedEffects.join(' · ')}`,
      });
      return;
    }

    this.recordEvent({
      turn: this.round,
      actorSide: att.side,
      actorName: att.name,
      targetName: sigCustomTargets || sigAntTargetName || friendlyLiving.map(t => t.name).join(', '),
      actionType: 'signature',
      actionName: att.signatureName,
      skillElement: att.element,
      targetScope: sigCustomScope,
      targetHits: sigAntTargets.length ? sigAntTargets : undefined,
      damage: sigAntDmg,
      healed: sigQueenHeal,
      shieldGained: sigQueenShield,
      spChanged: sigSpChanged || undefined,
      isCrit: false,
      isMiss: false,
      elementMult: sigAntDmg > 0 ? sigAntElemMult : 1,
      appliedEffects,
      message: `[รอบ ${this.round}] ★ ${att.name} ปลดปล่อยท่าไม้ตาย [${att.signatureName}]! ${appliedEffects.join(' · ')}`,
    });
  }

  /**
   * คำนวณดาเมจหลักร่วมกันสำหรับ Normal / Skill / Signature ในโหมด 2v2 พร้อมตัวกันค่าผิดปกติ (NaN / ค่าติดลบ)
   */
  private computeTeamHitDamage(
    att: TeamFighterState,
    def: TeamFighterState,
    baseAtkStat: number,
    defStats: DerivedStats,
    attStats: DerivedStats,
    skillMult: number,
    elemMult: number,
    isCrit: boolean,
    critMult: number,
    appliedEffects: string[],
    extraIgnore?: { extraIgnoreDefPct: number; label: string },
    blockRes?: BlockResolutionResult,
    attackElement?: ElementId
  ): { finalDmg: number } {
    const K = heroesData.statFormula.defConstantK;
    const resolvedBlock =
      blockRes ??
      resolveBlockAndPierce(attStats.ab, defStats.block, {
        canBlock: false,
        defAbilityId: def.abilityId,
        enableAbilities: this.options.enableAbilities,
      });
    const pierce = resolvedBlock.pierce;
    let effDef = Math.max(0, defStats.def * (1 - pierce));
    if (extraIgnore) {
      effDef *= Math.max(0, 1 - extraIgnore.extraIgnoreDefPct);
      appliedEffects.push(extraIgnore.label);
    }
    if (isCrit && att.accessoryStats?.activeSet4pc?.includes('roaring_beast')) {
      effDef *= 0.75;
      appliedEffects.push('คำรามพยัคฆ์ 4 ชิ้น: คริติคอลทะลุเกราะ 25% (Ignore DEF 25%)');
    }
    const safeAtk = Number.isFinite(baseAtkStat) ? Math.max(1, baseAtkStat) : 1;
    const safeSkillMult = Number.isFinite(skillMult) ? Math.max(0, skillMult) : 1;
    const baseDmg = Math.max(1, safeAtk * safeSkillMult * (K / (K + effDef)));
    let adjCritMult = Number.isFinite(critMult) ? Math.max(0.5, critMult) : 1.0;
    if (isCrit && this.options.enableAbilities && def.abilityId === 'abominable_resilience') {
      adjCritMult *= 0.65;
      appliedEffects.push(`${def.name} [${def.abilityName}] กายาอสูรหิมะ ลดดาเมจคริติคอลเหลือ 65%`);
    }
    const equipCombatMod = computeEquipmentCombatModifiers(
      att.accessoryStats,
      def.tribe,
      def.size,
      def.accessoryStats,
      att.tribe,
      att.size,
      attackElement ?? att.element
    );
    if (equipCombatMod.damageMultiplier !== 1) {
      for (const note of equipCombatMod.notes) {
        if (!appliedEffects.includes(note)) appliedEffects.push(note);
      }
    }
    let statusFireMult = 1.0;
    const isFireHit = (attackElement ?? att.element) === 'fire' || att.element === 'fire';
    if (this.options.enableSkillEffects && isFireHit) {
      if (hasStatus(def, 'wine_mist')) {
        statusFireMult *= 1.30;
        if (!appliedEffects.includes('สุราติดไฟ (ดาเมจไฟ +30%)')) {
          appliedEffects.push('สุราติดไฟ (ดาเมจไฟ +30%)');
        }
      }
      if (hasStatus(att, 'fire_skin')) {
        statusFireMult *= 1.20;
        if (!appliedEffects.includes('ผิวกายเพลิง 🔥 (ดาเมจไฟ +20%)')) {
          appliedEffects.push('ผิวกายเพลิง 🔥 (ดาเมจไฟ +20%)');
        }
      }
    }
    if (resolvedBlock.isBlocked) {
      const blockNote = `🛡️ บล็อกสำเร็จ (-${Math.round(BLOCK_DAMAGE_REDUCTION_PCT * 100)}% ดาเมจ)`;
      if (!appliedEffects.includes(blockNote)) appliedEffects.push(blockNote);
    }
    let setDmgMult = 1.0;
    if (att.accessoryStats?.activeSet4pc?.includes('feral_fang') && def.hp < def.baseStats.maxHp * 0.50) {
      setDmgMult *= 1.15;
      appliedEffects.push('🐺 เขี้ยวหมาป่า 4 ชิ้น: ศัตรู HP < 50% ดาเมจ +15%');
    }
    if (att.accessoryStats?.activeSet4pc?.includes('storm_garuda') && !att.stormGarudaTurn1Used) {
      att.stormGarudaTurn1Used = true;
      setDmgMult *= 1.25;
      appliedEffects.push('⚡ พายุการูด้า 4 ชิ้น: โจมตีเทิร์นแรกแรงขึ้น +25%');
    }
    if (att.accessoryStats?.activeSet4pc?.includes('celestial_dragon')) {
      if (isCrit) {
        att.celestialDragonStacks = Math.min(5, (att.celestialDragonStacks || 0) + 1);
      }
      const cdStacks = att.celestialDragonStacks || 0;
      if (cdStacks > 0) {
        setDmgMult *= 1 + cdStacks * 0.06;
        appliedEffects.push(`🐉 มังกรสวรรค์ 4 ชิ้น: พลังคริสะสม +${cdStacks * 6}% (${cdStacks}/5)`);
      }
    }
    if (def.accessoryStats?.activeSet4pc?.includes('primordial_behemoth') && def.hp < def.baseStats.maxHp * 0.50) {
      setDmgMult *= 0.80;
      appliedEffects.push('🪨 เบฮีมอธ 4 ชิ้น: HP < 50% ลดดาเมจที่ได้รับ -20%');
    }

    const rawDmg =
      baseDmg *
      (Number.isFinite(elemMult) ? elemMult : 1) *
      adjCritMult *
      resolvedBlock.blockDmgMult *
      statusFireMult *
      equipCombatMod.damageMultiplier *
      setDmgMult;
    const finalDmg = Number.isFinite(rawDmg) ? Math.max(0, Math.round(rawDmg)) : 0;

    // 4-piece Set Post-Hit Effects: Crimson Vampire (ดูดเลือด 15%) & Tartarus Thorn (สะท้อน 20%/30% + SP +5)
    if (finalDmg > 0 && att.hp > 0 && att.accessoryStats?.activeSet4pc?.includes('crimson_vampire') && !hasStatus(att, 'stone_curse')) {
      const vampHeal = Math.max(1, Math.round(finalDmg * 0.15));
      att.hp = Math.min(att.baseStats.maxHp, att.hp + vampHeal);
      appliedEffects.push(`🦇 ค้างคาวโลหิต 4 ชิ้น: ดูดเลือด +${vampHeal} HP (15%)`);
    }
    if (finalDmg > 0 && def.hp > 0 && def.accessoryStats?.activeSet4pc?.includes('tartarus_thorn')) {
      const thornPct = resolvedBlock.isBlocked ? 0.30 : 0.20;
      const thornReflect = Math.max(1, Math.round(finalDmg * thornPct));
      att.hp = Math.max(0, att.hp - thornReflect);
      def.sp = Math.min(def.baseStats.maxSp, def.sp + 5);
      appliedEffects.push(`🌋 หนามทาร์ทารัส 4 ชิ้น: สะท้อน ${thornReflect} ดาเมจ (${Math.round(thornPct * 100)}%) & ฟื้น +5 SP`);
    }

    return { finalDmg };
  }

  /**
   * ค้นหา Tank แนวหน้าที่มีชีวิต (HP > 50%) และไม่ติดสถานะ CC รุนแรง เพื่อช่วยแบ่งรับดาเมจแทนพันธมิตรที่ไม่ใช่ Tank
   */
  private findFrontlineCoverTank(defender: TeamFighterState): TeamFighterState | null {
    const defRole = HERO_MAP.get(defender.id)?.role ?? (defender as { role?: string }).role;
    if (defRole === 'Tank') return null;

    const livingAllies = this.getLivingFighters(this.getLivingSquad(defender.side));
    const candidates = livingAllies.filter(f => {
      if (f === defender || f.hp <= 0) return false;
      if (f.hp / Math.max(1, f.baseStats.maxHp) <= 0.50) return false;
      const role = HERO_MAP.get(f.id)?.role ?? (f as { role?: string }).role;
      if (role !== 'Tank') return false;
      if (f.pos?.row !== 'front') return false;
      if (
        hasStatus(f, 'stun') ||
        hasStatus(f, 'freeze') ||
        hasStatus(f, 'sleep') ||
        hasStatus(f, 'stone_curse') ||
        hasStatus(f, 'root')
      ) {
        return false;
      }
      return true;
    });

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.hp - a.hp);
    return candidates[0];
  }

  /**
   * ใช้กับการโจมตีเดี่ยว (Single-Target): หากมี Tank ยืนแถวหน้า จะมีโอกาส 60% ช่วยรับดาเมจแทน 40%
   * (เช่น ดาเมจ 100 -> เป้าหมายรับ 60, Tank รับ 40)
   */
  private applySingleTargetDamageWithTankCover(
    def: TeamFighterState,
    finalDmg: number,
    appliedEffects: string[]
  ): { allyDmg: number; tankAbsorbed: number; coverTank: TeamFighterState | null } {
    if (!Number.isFinite(finalDmg) || finalDmg <= 0) {
      return { allyDmg: 0, tankAbsorbed: 0, coverTank: null };
    }
    const coverTank = finalDmg > 1 ? this.findFrontlineCoverTank(def) : null;
    if (!coverTank || Math.random() >= 0.60) {
      this.applyDamageToTarget(def, finalDmg);
      return { allyDmg: finalDmg, tankAbsorbed: 0, coverTank: null };
    }
    const tankAbsorbed = Math.max(1, Math.round(finalDmg * 0.40));
    const allyShare = Math.max(0, finalDmg - tankAbsorbed);
    this.applyDamageToTarget(def, allyShare);
    this.applyDamageToTarget(coverTank, tankAbsorbed);
    appliedEffects.push(`🛡️ ${coverTank.name} กางโล่รับดาเมจแทน ${def.name} (${tankAbsorbed} ดาเมจ)`);
    return { allyDmg: allyShare, tankAbsorbed, coverTank };
  }

  private applyDamageToTarget(target: TeamFighterState, damage: number) {
    if (!Number.isFinite(damage) || damage <= 0) return;
    if (target.shield > 0) {
      if (target.shield >= damage) {
        target.shield -= damage;
        if ((target.wandTempShield || 0) > 0) {
          target.wandTempShield = Math.max(0, (target.wandTempShield || 0) - damage);
        }
        if (target.shield <= 0) {
          target.shield = 0;
          target.wandTempShield = 0;
          target.effects = target.effects.filter(e => e.type !== 'shield' && e.type !== 'golden_bell_shield');
        }
        return;
      }
      const absorbedAll = target.shield;
      damage -= absorbedAll;
      target.shield = 0;
      target.wandTempShield = 0;
      target.effects = target.effects.filter(e => e.type !== 'shield' && e.type !== 'golden_bell_shield');
    }
    if (hasStatus(target, 'energy_coat') && damage > 0 && target.sp > 0) {
      const coatEf = target.effects.find(e => e.type === 'energy_coat');
      const coatRatio = coatEf?.value ?? (skillsData.statusRules as any).energy_coat?.damageToSpPct ?? 0.40;
      const spDmgMax = Math.round(damage * coatRatio);
      const spAbsorbed = Math.min(target.sp, spDmgMax);
      target.sp = Math.max(0, target.sp - spAbsorbed);
      damage -= spAbsorbed;
    }
    if (this.options.bossRushMode && target.side === 'B') {
      const effectiveDmg =
        this.round <= this.bossRushStaggerActiveUntilRound
          ? Math.round(damage * 1.35)
          : damage;
      target.hp = Math.max(1, target.hp - effectiveDmg);
    } else {
      target.hp = Math.max(0, target.hp - damage);
    }

    // ตรวจสอบไอเท็มถือต่อสู้หลังรับดาเมจ: เมล็ดพันธุ์คืนชีพ (กันตาย 15% HP) หรือ โอสถฟื้น HP ฉุกเฉิน
    if (target.side === 'A') {
      if (target.hp <= 0) {
        const seedRes = tryTriggerBattleHeldItem(target, 'lethal_save', this.consumedHeldItems);
        if (seedRes.triggered) {
          this.recordEvent({
            turn: this.round,
            actorSide: 'A',
            actorName: target.name,
            targetName: target.name,
            actionType: 'ability',
            actionName: `${seedRes.icon || '🌱'} ${seedRes.itemName}`,
            damage: 0,
            healed: seedRes.healed ?? 0,
            shieldGained: 0,
            isCrit: false,
            isMiss: false,
            elementMult: 1,
            appliedEffects: [seedRes.summary],
            message: `[รอบ ${this.round}] 🎒 [ยุทธภัณฑ์ติดตัว] ${target.name} ใช้ [${seedRes.itemName}] → ${seedRes.summary}`,
          });
          return;
        }
      } else {
        const hpRes = tryTriggerBattleHeldItem(target, 'hp_check', this.consumedHeldItems);
        if (hpRes.triggered) {
          this.recordEvent({
            turn: this.round,
            actorSide: 'A',
            actorName: target.name,
            targetName: target.name,
            actionType: 'ability',
            actionName: `${hpRes.icon || '🧪'} ${hpRes.itemName}`,
            damage: 0,
            healed: hpRes.healed ?? 0,
            shieldGained: hpRes.shieldGained ?? 0,
            isCrit: false,
            isMiss: false,
            elementMult: 1,
            appliedEffects: [hpRes.summary],
            message: `[รอบ ${this.round}] 🎒 [ยุทธภัณฑ์ติดตัว] ${target.name} ใช้ [${hpRes.itemName}] → ${hpRes.summary}`,
          });
        }
      }
    }

    // Phoenix ability: เมื่อได้รับดาเมจถึงตายครั้งแรกในไฟต์ จะฟื้นคืนชีพ 100% (มีโอกาส 80% ฟื้นคืนชีพด้วย HP เต็มหลอด, หากไม่สำเร็จฟื้น 60% HP)
    if (target.hp <= 0 && this.options.enableAbilities && target.abilityId === 'rebirth_ashes' && !target.reviveUsed) {
      target.reviveUsed = true;
      const isFullHp = Math.random() < 0.80;
      const hpPct = isFullHp ? 1.0 : 0.60;
      target.hp = Math.round(target.baseStats.maxHp * hpPct);
      target.sp = Math.max(target.sp, Math.round(target.baseStats.maxSp * 0.50));
      target.effects = target.effects.filter(e => e.type.startsWith('buff_') || e.type === 'shield' || e.type === 'fire_skin');
      if (!target.effects.some(e => e.type === 'fire_skin')) target.effects.push({ type: 'fire_skin', duration: 9999 });
      const hpDesc = isFullHp ? 'เต็มหลอด (100%)' : '60%';
      this.recordEvent({
        turn: this.round,
        actorSide: target.side,
        actorName: target.name,
        targetName: target.name,
        actionType: 'ability',
        actionName: target.abilityName,
        damage: 0,
        healed: Math.round(target.hp),
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: [`คืนชีพ HP ${hpDesc}`],
        message: `[รอบ ${this.round}] 🔥 ${target.name} แสดงผล Ability [${target.abilityName}] ฟื้นคืนชีพจากกองเถ้าถ่าน 100% พร้อม HP ${Math.round(target.hp)} (${hpDesc})!`,
      });
    }

    // 4-piece Set Bonus: Immortal Phoenix (ฟื้นคืนชีพ 1 ครั้งต่อศึกด้วย HP 35% + ล้างดีบัฟ!)
    if (target.hp <= 0 && target.accessoryStats?.activeSet4pc?.includes('immortal_phoenix') && !target.phoenixSetReviveUsed) {
      target.phoenixSetReviveUsed = true;
      target.hp = Math.max(1, Math.round(target.baseStats.maxHp * 0.35));
      target.effects = target.effects.filter(e => e.type.startsWith('buff_') || e.type === 'shield' || e.type === 'fire_skin');
      this.recordEvent({
        turn: this.round,
        actorSide: target.side,
        actorName: target.name,
        targetName: target.name,
        actionType: 'ability',
        actionName: 'เซ็ตฟีนิกซ์สุริยันอมตะ',
        damage: 0,
        healed: Math.round(target.hp),
        shieldGained: 0,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: ['คืนชีพ HP 35% & ล้างดีบัฟ'],
        message: `[รอบ ${this.round}] 🔥 ${target.name} แสดงผล [เซ็ตฟีนิกซ์สุริยันอมตะ 4 ชิ้น] ฟื้นคืนชีพพร้อม HP ${Math.round(target.hp)} (35%) และล้างดีบัฟทั้งหมด!`,
      });
    }
  }

  private tickStatuses(f: TeamFighterState) {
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
    const preTurnEffects = this.currentTurnPreEffects;
    this.currentTurnPreEffects = null;
    activeCurrentTurnActor2v2 = null;
    activeCurrentTurnPreEffects2v2 = null;
    if (preTurnEffects) {
      // สถานะที่เพิ่งถูกแปะใหม่ระหว่างเทิร์นของตัวเองจะยังไม่ถูกลดในรอบนี้ (ไม่ตัด skipNextTurnTick ซ้ำในรอบหน้า)
      for (const ef of f.effects) {
        if (!preTurnEffects.has(ef) && ef.skipNextTurnTick) {
          ef.skipNextTurnTick = false;
        }
      }
      this.pendingEndOfRoundTicks.set(f, preTurnEffects);
    } else {
      f.effects = tickFighterEndOfTurnEffects(f.effects);
      if (!hasStatus(f, 'shield') && !hasStatus(f, 'golden_bell_shield')) f.shield = 0;
    }
  }

  /** ลด duration เฉพาะบนเจ้าของเทิร์น (ใช้ในระบบ ATB เพื่อไม่ให้สถานะเพี้ยนเมื่อตัวไวออกถี่กว่าตัวช้า) */
  private flushActorStatusTicks(f: TeamFighterState) {
    const preTurnEffects = this.pendingEndOfRoundTicks.get(f);
    if (!preTurnEffects) return;
    const effectsToTick: ActiveEffect[] = [];
    const effectsToKeep: ActiveEffect[] = [];
    for (const ef of f.effects) {
      const prevDur = preTurnEffects.get(ef);
      if (prevDur === undefined || ef.duration > prevDur) {
        if (ef.skipNextTurnTick) ef.skipNextTurnTick = false;
        effectsToKeep.push(ef);
      } else {
        effectsToTick.push(ef);
      }
    }
    const ticked = tickFighterEndOfTurnEffects(effectsToTick);
    f.effects = [...ticked, ...effectsToKeep];
    if (!hasStatus(f, 'shield') && !hasStatus(f, 'golden_bell_shield')) f.shield = 0;
    this.pendingEndOfRoundTicks.delete(f);
  }

  /** ลด duration และล้างสถานะที่ผ่านคิวแล้วตอนจบรอบ (End of Round) เพื่อไม่ให้สถานะ 1 เทิร์นหายกลางรอบ */
  private flushEndOfRoundStatusTicks() {
    for (const [f, preTurnEffects] of this.pendingEndOfRoundTicks.entries()) {
      const effectsToTick: ActiveEffect[] = [];
      const effectsToKeep: ActiveEffect[] = [];
      for (const ef of f.effects) {
        const prevDur = preTurnEffects.get(ef);
        if (prevDur === undefined || ef.duration > prevDur) {
          if (ef.skipNextTurnTick) ef.skipNextTurnTick = false;
          effectsToKeep.push(ef);
        } else {
          effectsToTick.push(ef);
        }
      }
      const ticked = tickFighterEndOfTurnEffects(effectsToTick);
      f.effects = [...ticked, ...effectsToKeep];
      if (!hasStatus(f, 'shield') && !hasStatus(f, 'golden_bell_shield')) f.shield = 0;
    }
    this.pendingEndOfRoundTicks.clear();
  }

  /** ประมวลผลเอฟเฟกต์ On-Cast ทันทีเมื่อเริ่มใช้ไม้กายสิทธิ์ (ใช้ร่วมกันทั้งฝั่ง A และคู่แข่ง B ใน PvP) */
  private executeWandOnCastForSide(
    casterSide: 'A' | 'B',
    ws: ActiveWandBattleState
  ): {
    summaryParts: string[];
    appliedLogNotes: string[];
    impacts: WandOnCastTargetImpact[];
    totalDmg: number;
    totalHeal: number;
    totalShield: number;
    winnerTriggered: boolean;
  } {
    const def = getWandDef(ws.wandId);
    const st = getWandScaledStats(ws.wandId, ws.level);
    const onCast = st.onCast;
    const allySquad = casterSide === 'A' ? this.squadA : this.squadB;
    const enemySquad = casterSide === 'A' ? this.squadB : this.squadA;
    const enemySide: 'A' | 'B' = casterSide === 'A' ? 'B' : 'A';

    const livingAllies = this.getLivingFighters(allySquad);
    const livingEnemies = this.getLivingFighters(enemySquad);

    const impacts: WandOnCastTargetImpact[] = [];
    const summaryParts: string[] = [];
    const appliedLogNotes: string[] = [];
    let totalDmg = 0;
    let totalHeal = 0;
    let totalShield = 0;
    let winnerTriggered = false;

    // 1) ฟื้น SP ทันที (จังหวะมนตรา +3 SP)
    if (onCast.spGain > 0) {
      for (const ally of livingAllies) {
        ally.sp = Math.min(ally.baseStats.maxSp, ally.sp + onCast.spGain);
      }
      summaryParts.push(`+${onCast.spGain} SP`);
      appliedLogNotes.push(`ฟื้น +${onCast.spGain} SP ทั้งทีม`);
    }

    // 2) ฮีลทีมตัวเองทุกตัว (พฤกษาเยียวยา / ประสานจตุรธาตุ)
    if (onCast.healPct > 0) {
      for (const ally of livingAllies) {
        const rawHeal = Math.max(1, Math.round(ally.baseStats.maxHp * onCast.healPct * (ally.natureHealShieldMult ?? 1)));
        const before = ally.hp;
        ally.hp = Math.min(ally.baseStats.maxHp, ally.hp + rawHeal);
        const actualHeal = Math.max(0, Math.round(ally.hp - before));
        totalHeal += actualHeal;
        if (actualHeal > 0) {
          impacts.push({ side: casterSide, fighterId: ally.id, fighterName: ally.name, healed: actualHeal });
        }
      }
      if (totalHeal > 0) {
        summaryParts.push(`ฮีลทีม +${totalHeal} HP`);
        appliedLogNotes.push(`ฟื้นฟูทีมรวม +${totalHeal} HP`);
      }
    }

    // 3) สร้างเกราะชั่วคราว 1 เทิร์นให้ทีมตัวเองทุกตัว (ปราการศิลา / ประสานจตุรธาตุ)
    if (onCast.shieldPct > 0) {
      for (const ally of livingAllies) {
        const shAmt = grantWandTempShield(
          ally,
          Math.max(1, Math.round(ally.baseStats.maxHp * onCast.shieldPct * (ally.natureHealShieldMult ?? 1))),
          onCast.shieldDurationTurns || 1
        );
        totalShield += shAmt;
        if (shAmt > 0) {
          const existing = impacts.find(i => i.side === casterSide && i.fighterId === ally.id);
          if (existing) existing.shieldGained = (existing.shieldGained || 0) + shAmt;
          else impacts.push({ side: casterSide, fighterId: ally.id, fighterName: ally.name, shieldGained: shAmt });
        }
      }
      if (totalShield > 0) {
        summaryParts.push(`เกราะทีม +${totalShield} (${onCast.shieldDurationTurns} รอบ)`);
        appliedLogNotes.push(`กางเกราะชั่วคราวทีมรวม +${totalShield} (1 รอบ)`);
      }
    }

    // 4) โจมตีทันทีใส่ศัตรูทุกตัวในสนาม (เพลิงโหมบุก / ประสานจตุรธาตุ / คทาสื่อธาตุ — เพดาน Max HP 5,000)
    if (onCast.damagePct > 0 && livingEnemies.length > 0) {
      const pvpBonusEls = this.options.pvpBonusElements;
      const pvpElMult = this.options.pvpBonusElementDamageMult ?? 1.2;
      for (const enemy of livingEnemies) {
        const cappedMaxHp = Math.min(enemy.baseStats.maxHp, WAND_ON_CAST_MAX_HP_CAP);
        let rawDmg = cappedMaxHp * onCast.damagePct;
        let elemMult = 1;
        let wandEl: ElementId | undefined;
        if (onCast.damageIsElemental) {
          wandEl = (ws.targetElement || def?.element || 'fire') as ElementId;
          elemMult = getElementMultiplier(wandEl, getEffectiveElement(enemy), casterSide, this.options.forcedElementAdvantage);
          rawDmg *= elemMult * (1 + st.bonusPct);
          if (pvpBonusEls && pvpBonusEls.includes(wandEl)) {
            rawDmg *= pvpElMult;
          }
        }
        const finalDmg = Math.max(1, Math.round(rawDmg));
        const preHp = enemy.hp;
        applyShieldedDirectDamage(enemy, finalDmg);
        totalDmg += finalDmg;

        // นับดาเมจรวมและกันบอสไททัน HP หมดในโหมด Boss Rush
        if (this.options.bossRushMode && enemySide === 'B') {
          const deltaDmg = Math.max(0, Math.round(preHp - enemy.hp));
          if (deltaDmg > 0) this.bossRushTotalDamage += deltaDmg;
          if (enemy.hp <= 1000) {
            enemy.hp = this.options.bossRushBossHp;
          }
        }

        const isKo = enemy.hp <= 0;
        impacts.push({
          side: enemySide,
          fighterId: enemy.id,
          fighterName: enemy.name,
          damage: finalDmg,
          elementMult: elemMult,
          elementId: wandEl,
          ko: isKo,
        });
        const elTag = onCast.damageIsElemental && elemMult !== 1 ? ` (×${elemMult.toFixed(2)})` : '';
        appliedLogNotes.push(`โจมตี ${enemy.name} ${finalDmg} ดาเมจ${elTag}${isKo ? ' [KO!]' : ''}`);
      }
      if (totalDmg > 0) {
        summaryParts.push(`ดาเมจรวม ${totalDmg}`);
      }
      if (!this.options.bossRushMode && this.getLivingFighters(enemySquad).length === 0) {
        this.winner = casterSide;
        winnerTriggered = true;
        appliedLogNotes.push(`ศัตรูทั้งหมดหมดสภาพ! ฝั่ง ${casterSide} ชนะการต่อสู้!`);
      }
    }

    // 5) สุ่มดีบัพ CC 1 อย่างใส่ศัตรูทุกตัวที่ยังมีชีวิต (จังหวะมนตรา — เคารพกฎบอสและภูมิคุ้มกัน 100%)
    if (onCast.randomCcAllEnemies) {
      const stillAliveEnemies = this.getLivingFighters(enemySquad);
      let appliedCount = 0;
      let resistedCount = 0;
      for (const enemy of stillAliveEnemies) {
        const ccType = WAND_RANDOM_CC_POOL[Math.floor(Math.random() * WAND_RANDOM_CC_POOL.length)];
        const ccLabel = WAND_CC_LABELS[ccType] || ccType;
        const resNote = applyEffectToTarget(enemy, { type: ccType, duration: 1 }, this.options.enableAbilities);
        const resisted = Boolean(
          resNote && (resNote.includes('ภูมิคุ้มกัน') || resNote.includes('ต้านทาน') || resNote.includes('ป้องกันสถานะ'))
        );
        if (resisted) {
          resistedCount += 1;
          impacts.push({ side: enemySide, fighterId: enemy.id, fighterName: enemy.name, resistedCc: ccLabel });
          appliedLogNotes.push(resNote || `${enemy.name} ต้านทาน ${ccLabel}`);
        } else {
          appliedCount += 1;
          impacts.push({ side: enemySide, fighterId: enemy.id, fighterName: enemy.name, appliedCc: ccLabel });
          appliedLogNotes.push(`${enemy.name} ติดสถานะ [${ccLabel}] 1 เทิร์น`);
        }
      }
      if (appliedCount > 0) summaryParts.push(`ติด CC ${appliedCount} ตัว`);
      else if (resistedCount > 0) summaryParts.push(`ศัตรูต้านทาน CC (${resistedCount})`);
    }

    return { summaryParts, appliedLogNotes, impacts, totalDmg, totalHeal, totalShield, winnerTriggered };
  }

  /** สั่งโบกไม้กายสิทธิ์วาทยากรกลางสนามรบ 2v2/3v3 (ไม่เสียเทิร์นสัตว์เลี้ยง) พร้อมเอฟเฟกต์ On-Cast ทันที */
  public triggerWandCommand(): WandCommandResult {
    const ws = this.wandStateA;
    if (!ws) return { success: false, message: 'ยังไม่ได้สวมใส่ไม้กายสิทธิ์' };
    if (ws.activeTurnsLeft > 0) return { success: false, message: `บทเพลงควบคุมกำลังทำงานอยู่ (เหลือ ${ws.activeTurnsLeft} รอบ)` };
    if (ws.usesLeft <= 0) return { success: false, message: 'ใช้ไม้กายสิทธิ์ครบจำนวนครั้งของไฟต์นี้แล้ว' };
    if (ws.cooldownLeft > 0) return { success: false, message: `ไม้กายสิทธิ์ติดคูลดาวน์อีก ${ws.cooldownLeft} รอบ` };

    const def = getWandDef(ws.wandId);
    const st = getWandScaledStats(ws.wandId, ws.level);
    ws.activeTurnsLeft = st.durationTurns;
    ws.usesLeft -= 1;
    ws.cooldownLeft = st.cooldownTurns;

    const outcome = this.executeWandOnCastForSide('A', ws);
    const detailSuffix = outcome.summaryParts.length > 0 ? ` — ${outcome.summaryParts.join(' • ')}` : '';
    const fullMsg = `🪄 ${def?.icon || ''} ${def?.name || 'ไม้กายสิทธิ์'} Lv.${ws.level}: ${def?.commandName || 'เริ่มควบคุมจังหวะ!'}${detailSuffix} (${st.durationTurns} รอบ)`;

    const leadA = this.getLivingFighters(this.squadA)[0] || this.squadA.fighters[0];
    if (leadA) {
      this.logs.push({
        turn: this.round,
        actorSide: 'A',
        actorName: leadA.name,
        targetName: '-',
        actionType: 'ability',
        actionName: `🪄 ${def?.name || 'ไม้กายสิทธิ์'} Lv.${ws.level}`,
        damage: outcome.totalDmg,
        healed: outcome.totalHeal,
        shieldGained: outcome.totalShield,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: outcome.appliedLogNotes,
        message: `[รอบ ${this.round}] ${fullMsg}`,
        snapshot: this.captureSnapshot(),
      });
    }

    return {
      success: true,
      message: fullMsg,
      impacts: outcome.impacts,
      winnerTriggered: outcome.winnerTriggered,
    };
  }

  /** สั่งโบกไม้กายสิทธิ์ของฝั่งคู่แข่ง PvP (มีเอฟเฟกต์ On-Cast ยุติธรรมเท่ากัน แต่ไม่เปลี่ยนเพลง BGM เพื่อกันเพลงทับซ้อน) */
  public triggerEnemyWandCommand(): void {
    const ws = this.wandStateB;
    if (!ws || ws.activeTurnsLeft > 0 || ws.usesLeft <= 0 || ws.cooldownLeft > 0) return;

    const def = getWandDef(ws.wandId);
    const st = getWandScaledStats(ws.wandId, ws.level);
    ws.activeTurnsLeft = st.durationTurns;
    ws.usesLeft -= 1;
    ws.cooldownLeft = st.cooldownTurns;

    const outcome = this.executeWandOnCastForSide('B', ws);
    const detailSuffix = outcome.summaryParts.length > 0 ? ` — ${outcome.summaryParts.join(' • ')}` : '';
    const alertText = `⚠️ คู่แข่งโบกไม้กายสิทธิ์: ${def?.icon || '🪄'} ${def?.name || 'คทาวาทยากร'} Lv.${ws.level}${detailSuffix} (${st.durationTurns} รอบ)`;
    this.enemyWandAlertSeq += 1;
    this.lastEnemyWandAlert = {
      wandId: ws.wandId,
      text: alertText,
      round: this.round,
      seq: this.enemyWandAlertSeq,
    };

    const leadB = this.getLivingFighters(this.squadB)[0] || this.squadB.fighters[0];
    if (leadB) {
      this.logs.push({
        turn: this.round,
        actorSide: 'B',
        actorName: leadB.name,
        targetName: '-',
        actionType: 'ability',
        actionName: alertText,
        damage: outcome.totalDmg,
        healed: outcome.totalHeal,
        shieldGained: outcome.totalShield,
        isCrit: false,
        isMiss: false,
        elementMult: 1,
        appliedEffects: outcome.appliedLogNotes,
        message: `[รอบ ${this.round}] ${alertText}`,
        snapshot: this.captureSnapshot(),
      });
    }
  }

  /** นับถอยหลังระยะเวลาและคูลดาวน์ของไม้กายสิทธิ์ทั้งฝั่งเราและคู่แข่งเมื่อจบรอบ 2v2/3v3 */
  public tickPlayerWandAfterRound(): void {
    const tickSide = (ws: ActiveWandBattleState | null, squad: TeamSquadState) => {
      tickWandTempShield(squad.fighters);
      if (!ws) return;
      if (ws.activeTurnsLeft > 0) {
        if (ws.wandId === 'harmony_conductor') {
          const gain = Math.round(getWandScaledStats(ws.wandId, ws.level).bonusPct);
          for (const f of squad.fighters) {
            if (f.hp > 0) f.gauge = Math.min(100, f.gauge + gain);
          }
        }
        ws.activeTurnsLeft = Math.max(0, ws.activeTurnsLeft - 1);
      } else if (ws.cooldownLeft > 0) {
        ws.cooldownLeft = Math.max(0, ws.cooldownLeft - 1);
      }
    };
    tickSide(this.wandStateA, this.squadA);
    tickSide(this.wandStateB, this.squadB);
  }

  public captureSnapshot(): { teamA: TeamSnapshot; teamB: TeamSnapshot; winner: 'A' | 'B' | 'draw' | null } {
    const snapSquad = (s: TeamSquadState): TeamSnapshot => {
      const firstLivingIdx = s.fighters.findIndex(f => f.hp > 0);
      return {
        side: s.side,
        activeIndex: firstLivingIdx >= 0 ? firstLivingIdx : 0,
        swapCooldown: 0,
        tribeResonance: s.tribeResonance ?? null,
        fighters: s.fighters.map(f => ({
          id: f.id,
          name: f.name,
          rarity: f.rarity,
          element: f.element,
          role: f.role,
          size: f.size || 'M',
          tribe: f.tribe || 'beast',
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
      };
    };
    return {
      teamA: snapSquad(this.squadA),
      teamB: snapSquad(this.squadB),
      winner: this.winner === 'DRAW' ? 'draw' : this.winner,
    };
  }

  private recordEvent(ev: TurnEvent) {
    if (ev.actorSlot === undefined && this.currentTurnActorSlot !== undefined) {
      const squad = ev.actorSide === 'A' ? this.squadA : this.squadB;
      if (squad.fighters[this.currentTurnActorSlot]?.name === ev.actorName) {
        ev.actorSlot = this.currentTurnActorSlot;
      }
    }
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
    if (
      this.lastTargetReasonTag &&
      (ev.actionType === 'normal' || ev.actionType === 'skill' || ev.actionType === 'signature')
    ) {
      ev.message = `${ev.message} · ${this.lastTargetReasonTag}`;
      this.lastTargetReasonTag = '';
    }
    ev.snapshot = this.captureSnapshot();
    this.logs.push(ev);
  }

  public runToEnd(): 'A' | 'B' | 'DRAW' {
    while (!this.winner) {
      this.stepRound();
    }
    return this.winner;
  }
}
