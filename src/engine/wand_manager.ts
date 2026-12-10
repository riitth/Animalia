/**
 * Conductor's Wand System (🪄 ระบบไม้กายสิทธิ์วาทยากร — ควบคุมจังหวะ Smart Combat AI กลางสนามรบ)
 *
 * คอนเซปต์หลัก:
 * - เป็นอาวุธควบคุมจังหวะของผู้เล่นหลัก (สวมใส่ได้ 1 ชิ้น) ไม่เสียเทิร์นสัตว์เลี้ยงเมื่อกดใช้
 * - เมื่อกดโบกคำสั่งกลางไฟต์ จะเพิ่มน้ำหนักโอกาสออกสกิลของสายที่สั่งเป็นเวลา 2–4 เทิร์น/รอบ (มี Cooldown และจำกัด 1–2 ครั้ง/ไฟต์)
 * - ยังคงเคารพกฎ Anti-Waste และเพดานความน่าจะเป็นของ Smart AI เพื่อไม่ให้เสียสมดุล
 * - มีโหมด Auto-Wand ("🪄 โบกไม้อัตโนมัติเมื่อถึงจังหวะเหมาะสม") สำหรับสายปล่อย Auto
 */

import { saveManager, type PlayerSaveData } from './save_manager';

export const WAND_UNLOCK_STAGE_ID = 'stage_2_3';
export const WAND_MAX_LEVEL = 5;

/** เพดาน Max HP สูงสุดของศัตรูที่ใช้คำนวณดาเมจ % Max HP จากไม้กายสิทธิ์ (กันบอสไททันโดนดาเมจเกินสมดุล) */
export const WAND_ON_CAST_MAX_HP_CAP = 5000;

/** พูลสถานะ CC ที่สุ่มใส่ศัตรูเมื่อเปิดใช้คทาจังหวะมนตรา (1 เทิร์น เคารพภูมิคุ้มกันบอสและสกิลต้านสถานะ) */
export const WAND_RANDOM_CC_POOL = ['stun', 'freeze', 'silence', 'blind', 'confusion', 'slow'] as const;
export type WandRandomCcType = (typeof WAND_RANDOM_CC_POOL)[number];

export const WAND_CC_LABELS: Record<WandRandomCcType, string> = {
  stun: 'มึนงง',
  freeze: 'แช่แข็ง',
  silence: 'ใบ้',
  blind: 'ตาบอด',
  confusion: 'สับสน',
  slow: 'เชื่องช้า',
};

/** แว่นขยายนักวิจัยลดเวลาหลอมไม้กายสิทธิ์ -2 ชั่วโมง/ชิ้น (เท่ากับศูนย์วิจัย) */
export const WAND_MAGNIFIER_REDUCE_MS = 2 * 60 * 60 * 1000;

/** ระยะเวลาหลอมสร้างไม้กายสิทธิ์แต่ละชนิด (มิลลิวินาที) */
export function getWandCraftDurationMs(wandId: WandId): number {
  if (wandId === 'harmony_conductor') return 8 * 60 * 60 * 1000; // 8 ชม.
  if (wandId === 'elemental_prism') return 6 * 60 * 60 * 1000;   // 6 ชม.
  return 4 * 60 * 60 * 1000;                                     // 4 ชม. (คทามาตรฐาน 4 สาย)
}

/** แปลงเวลาที่เหลือเป็นข้อความอ่านง่าย เช่น "3 ชม. 45 น. 12 วิ" */
export function formatWandCraftRemaining(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  if (totalSec <= 0) return 'พร้อมรับแล้ว!';
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h} ชม. ${m} น. ${s} วิ`;
  if (m > 0) return `${m} น. ${s} วิ`;
  return `${s} วิ`;
}

export interface WandCraftingStatus {
  wandId: WandId;
  def: WandDef;
  startedAt: number;
  durationMs: number;
  elapsedMs: number;
  remainingMs: number;
  progressPct: number;
  isReady: boolean;
}

export type WandId =
  | 'ember_baton'
  | 'verdant_wand'
  | 'aegis_scepter'
  | 'arcane_tempo'
  | 'harmony_conductor'
  | 'elemental_prism';

export type WandFocusType = 'damage' | 'heal' | 'shield' | 'debuff' | 'adaptive' | 'elemental';

export const PRISM_ELEMENT_UNLOCK_GOLD = 1500;
export const PRISM_ELEMENT_UNLOCK_STONES = 8;
export const ALL_12_WAND_ELEMENTS: readonly string[] = [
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

export interface WandDef {
  id: WandId;
  name: string;
  shortName: string;
  icon: string;
  element: string;
  focus: WandFocusType;
  accentColor: string;
  description: string;
  commandName: string;
  /** ค่าฐาน Lv.1 และค่าเพิ่มต่อเลเวล */
  baseAiMult: number;
  aiMultPerLv: number;
  baseBonusPct: number; // เช่น 0.04 = +4%
  bonusPctPerLv: number;
  craftCost: {
    gold: number;
    wandCores: number;
    conductorCrystals: number;
    arcaneDust: number;
    elementStones: number;
  };
}

export interface WandOnCastStats {
  damagePct: number;
  damageIsElemental: boolean;
  healPct: number;
  shieldPct: number;
  shieldDurationTurns: number;
  randomCcAllEnemies: boolean;
  spGain: number;
  summaryText: string;
}

export interface WandOnCastTargetImpact {
  side: 'A' | 'B';
  fighterId: string;
  fighterName: string;
  damage?: number;
  healed?: number;
  shieldGained?: number;
  elementMult?: number;
  elementId?: string;
  appliedCc?: string;
  resistedCc?: string;
  ko?: boolean;
}

export interface WandCommandResult {
  success: boolean;
  message: string;
  impacts?: WandOnCastTargetImpact[];
  winnerTriggered?: boolean;
}

export interface WandScaledStats {
  level: number;
  aiMult: number;
  bonusPct: number;
  durationTurns: number;
  maxUsesPerBattle: number;
  cooldownTurns: number;
  onCast: WandOnCastStats;
  summaryText: string;
}

export interface ActiveWandBattleState {
  wandId: WandId;
  level: number;
  usesLeft: number;
  maxUses: number;
  activeTurnsLeft: number;
  cooldownLeft: number;
  autoCast: boolean;
  /** ธาตุเป้าหมายเฉพาะสำหรับคทาสื่อธาตุนิรันดร์ (elemental_prism) */
  targetElement?: string;
}

export const WAND_DEFINITIONS: Record<WandId, WandDef> = {
  ember_baton: {
    id: 'ember_baton',
    name: 'คทาเพลิงโหมบุก',
    shortName: 'เพลิงโหมบุก',
    icon: '🔥',
    element: 'fire',
    focus: 'damage',
    accentColor: '#ef4444',
    commandName: 'บทเพลงโหมโจมตี!',
    description: 'เมื่อเริ่มใช้: ยิงดาเมจไร้ธาตุใส่ศัตรูทันที 8%–12% Max HP (เพดานคำนวณ 5,000) และเร่งให้สัตว์เลี้ยงออกสกิลโจมตีพร้อมเพิ่มความแรงสกิล',
    baseAiMult: 1.35,
    aiMultPerLv: 0.075,
    baseBonusPct: 0.04,
    bonusPctPerLv: 0.015,
    craftCost: { gold: 3000, wandCores: 3, conductorCrystals: 1, arcaneDust: 15, elementStones: 5 },
  },
  verdant_wand: {
    id: 'verdant_wand',
    name: 'คทาพฤกษาเยียวยา',
    shortName: 'พฤกษาเยียวยา',
    icon: '💚',
    element: 'plant',
    focus: 'heal',
    accentColor: '#10b981',
    commandName: 'บทเพลงฟื้นฟูชีวิต!',
    description: 'เมื่อเริ่มใช้: ฮีลทีมตัวเองทันที 5%–11% Max HP และเร่งให้ทีมใช้สกิลรักษา/ล้างดีบัฟพร้อมเพิ่มประสิทธิภาพการฮีล',
    baseAiMult: 1.50,
    aiMultPerLv: 0.0875,
    baseBonusPct: 0.06,
    bonusPctPerLv: 0.02,
    craftCost: { gold: 3000, wandCores: 3, conductorCrystals: 1, arcaneDust: 15, elementStones: 5 },
  },
  aegis_scepter: {
    id: 'aegis_scepter',
    name: 'คทาปราการศิลา',
    shortName: 'ปราการศิลา',
    icon: '🛡️',
    element: 'earth',
    focus: 'shield',
    accentColor: '#0ea5e9',
    commandName: 'บทเพลงตั้งรับปราการ!',
    description: 'เมื่อเริ่มใช้: กางเกราะป้องกัน 25%–35% Max HP นาน 1 เทิร์นให้ทีมตัวเองทันที และเร่งสกิลโล่/ลดดาเมจที่ได้รับ',
    baseAiMult: 1.50,
    aiMultPerLv: 0.0875,
    baseBonusPct: 0.04,
    bonusPctPerLv: 0.0125,
    craftCost: { gold: 3200, wandCores: 3, conductorCrystals: 1, arcaneDust: 15, elementStones: 5 },
  },
  arcane_tempo: {
    id: 'arcane_tempo',
    name: 'คทาจังหวะมนตรา',
    shortName: 'จังหวะมนตรา',
    icon: '🔮',
    element: 'psychic',
    focus: 'debuff',
    accentColor: '#8b5cf6',
    commandName: 'บทเพลงสะกดศัตรู!',
    description: 'เมื่อเริ่มใช้: สุ่มดีบัพ CC 1 อย่าง (1 เทิร์น, เคารพภูมิคุ้มกันบอส) ใส่ศัตรูทุกตัว + ฟื้น +3 SP และเพิ่มโอกาสติดสถานะของทีม',
    baseAiMult: 1.45,
    aiMultPerLv: 0.0875,
    baseBonusPct: 0.05,
    bonusPctPerLv: 0.0125,
    craftCost: { gold: 3400, wandCores: 4, conductorCrystals: 2, arcaneDust: 18, elementStones: 5 },
  },
  harmony_conductor: {
    id: 'harmony_conductor',
    name: 'คทาประสานจตุรธาตุ',
    shortName: 'ประสานจตุรธาตุ',
    icon: '🌟',
    element: 'light',
    focus: 'adaptive',
    accentColor: '#f59e0b',
    commandName: 'บทเพลงประสานจตุรธาตุ!',
    description: 'เมื่อเริ่มใช้: โจมตีไร้ธาตุศัตรูทุกตัว + ฮีลฝั่งเราทุกตัว + กางเกราะ 1 เทิร์นฝั่งเราทุกตัว (3%–6% Max HP) พร้อมปรับจังหวะทีมและเร่งเกจไม้ตาย',
    baseAiMult: 1.45,
    aiMultPerLv: 0.075,
    baseBonusPct: 4, // +4..+8 gauge/turn
    bonusPctPerLv: 1,
    craftCost: { gold: 5500, wandCores: 6, conductorCrystals: 4, arcaneDust: 30, elementStones: 8 },
  },
  elemental_prism: {
    id: 'elemental_prism',
    name: 'คทาสื่อธาตุนิรันดร์',
    shortName: 'คทาสื่อธาตุ',
    icon: '🌈',
    element: 'neutral',
    focus: 'elemental',
    accentColor: '#ec4899',
    commandName: 'บทเพลงเรโซแนนซ์ธาตุ!',
    description: 'เมื่อเริ่มใช้: โจมตีด้วยธาตุหัวผลึกที่เลือกใส่ศัตรูทันที 5%–9% Max HP (คำนวณแพ้-ชนะธาตุ & โบนัสพลังธาตุ, เพดาน 5,000) + เร่งสกิลธาตุที่เลือก',
    baseAiMult: 1.60,
    aiMultPerLv: 0.125, // 1.60 -> 2.10
    baseBonusPct: 0.08, // +8% -> +16%
    bonusPctPerLv: 0.02,
    craftCost: { gold: 4200, wandCores: 5, conductorCrystals: 3, arcaneDust: 24, elementStones: 6 },
  },
};

export const WAND_LIST: readonly WandDef[] = Object.values(WAND_DEFINITIONS);

export function isValidWandId(id: unknown): id is WandId {
  return typeof id === 'string' && id in WAND_DEFINITIONS;
}

export function getWandDef(id?: WandId | null): WandDef | null {
  if (!id || !WAND_DEFINITIONS[id]) return null;
  return WAND_DEFINITIONS[id];
}

/** คืนค่า URL รูปภาพไม้กายสิทธิ์ใน public/assets/icons/items/ */
export function getWandImageUrl(id: WandId): string {
  return `/assets/icons/items/wand_${id}.png`;
}

/** เรนเดอร์ HTML รูปภาพไม้กายสิทธิ์พร้อม Fallback เป็นอิโมจิอัตโนมัติ */
export function renderWandIconHtml(id: WandId, className = 'wc-icon-img'): string {
  const def = WAND_DEFINITIONS[id];
  const fallback = def?.icon || '🪄';
  const url = getWandImageUrl(id);
  return `<img src="${url}" alt="${def?.name || id}" class="${className}" loading="lazy" decoding="async" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'" /><span class="wand-icon-fallback" style="display:none">${fallback}</span>`;
}

export function getWandScaledStats(wandId: WandId, level = 1): WandScaledStats {
  const def = WAND_DEFINITIONS[wandId];
  const lv = Math.max(1, Math.min(WAND_MAX_LEVEL, Math.floor(level || 1)));
  const aiMult = Math.round((def.baseAiMult + (lv - 1) * def.aiMultPerLv) * 100) / 100;
  const bonusPct = Math.round((def.baseBonusPct + (lv - 1) * def.bonusPctPerLv) * 1000) / 1000;
  const durationTurns = lv >= 5 ? 4 : lv >= 3 ? 3 : 2;
  const maxUsesPerBattle = lv >= 3 ? 2 : 1;
  const cooldownTurns = lv >= 5 ? 4 : 5;

  const fmtPct = (p: number) => {
    const val = Math.round(p * 1000) / 10;
    return Number.isInteger(val) ? `${val}%` : `${val.toFixed(1)}%`;
  };

  const onCast: WandOnCastStats = {
    damagePct: 0,
    damageIsElemental: false,
    healPct: 0,
    shieldPct: 0,
    shieldDurationTurns: 1,
    randomCcAllEnemies: false,
    spGain: 0,
    summaryText: '',
  };

  let bonusDesc = '';
  if (def.focus === 'damage') {
    onCast.damagePct = Math.round((0.08 + (lv - 1) * 0.01) * 1000) / 1000; // 8% -> 12%
    onCast.summaryText = `เริ่มใช้: ดาเมจไร้ธาตุ ${fmtPct(onCast.damagePct)} Max HP ศัตรู (เพดาน 5,000)`;
    bonusDesc = `${onCast.summaryText} • สกิลโจมตี ×${aiMult.toFixed(2)} • ดาเมจสกิล +${Math.round(bonusPct * 100)}%`;
  } else if (def.focus === 'heal') {
    onCast.healPct = Math.round((0.05 + (lv - 1) * 0.015) * 1000) / 1000; // 5% -> 11%
    onCast.summaryText = `เริ่มใช้: ฮีลทีม ${fmtPct(onCast.healPct)} Max HP`;
    bonusDesc = `${onCast.summaryText} • สกิลรักษา ×${aiMult.toFixed(2)} • ฮีลแรงขึ้น +${Math.round(bonusPct * 100)}%`;
  } else if (def.focus === 'shield') {
    onCast.shieldPct = Math.round((0.25 + (lv - 1) * 0.025) * 1000) / 1000; // 25% -> 35%
    onCast.shieldDurationTurns = 1;
    onCast.summaryText = `เริ่มใช้: เกราะ ${fmtPct(onCast.shieldPct)} Max HP (1 เทิร์น) ทั้งทีม`;
    bonusDesc = `${onCast.summaryText} • สกิลโล่ ×${aiMult.toFixed(2)} • ลดดาเมจ -${Math.round(bonusPct * 100)}%`;
  } else if (def.focus === 'debuff') {
    onCast.randomCcAllEnemies = true;
    onCast.spGain = 3;
    onCast.summaryText = 'เริ่มใช้: สุ่ม CC 1 อย่างใส่ศัตรูทุกตัว (1 เทิร์น) + 3 SP';
    bonusDesc = `${onCast.summaryText} • สกิล CC ×${aiMult.toFixed(2)} • ติดสถานะ +${Math.round(bonusPct * 100)}%`;
  } else if (def.focus === 'elemental') {
    onCast.damagePct = Math.round((0.05 + (lv - 1) * 0.01) * 1000) / 1000; // 5% -> 9%
    onCast.damageIsElemental = true;
    onCast.summaryText = `เริ่มใช้: ดาเมจธาตุที่เลือก ${fmtPct(onCast.damagePct)} Max HP ศัตรู (คูณธาตุ, เพดาน 5,000)`;
    bonusDesc = `${onCast.summaryText} • สกิลธาตุ ×${aiMult.toFixed(2)} • พลังธาตุ +${Math.round(bonusPct * 100)}%${lv >= 5 ? ' • ลด SP -1' : ''}`;
  } else {
    const triPct = Math.round((0.03 + (lv - 1) * 0.0075) * 10000) / 10000; // 3% -> 6%
    onCast.damagePct = triPct;
    onCast.healPct = triPct;
    onCast.shieldPct = triPct;
    onCast.shieldDurationTurns = 1;
    onCast.summaryText = `เริ่มใช้: ตีไร้ธาตุ + ฮีลทีม + เกราะ 1 เทิร์น (${fmtPct(triPct)} Max HP)`;
    bonusDesc = `${onCast.summaryText} • ปรับจังหวะ ×${aiMult.toFixed(2)} • เกจไม้ตาย +${Math.round(bonusPct)}/เทิร์น`;
  }

  return {
    level: lv,
    aiMult,
    bonusPct,
    durationTurns,
    maxUsesPerBattle,
    cooldownTurns,
    onCast,
    summaryText: `${bonusDesc} (${durationTurns} เทิร์น • ${maxUsesPerBattle} ครั้ง/ไฟต์)`,
  };
}

export function getWandUpgradeCost(wandId: WandId, currentLevel: number): {
  gold: number;
  wandCores: number;
  conductorCrystals: number;
  arcaneDust: number;
  elementStones: number;
} {
  const lv = Math.max(1, Math.min(WAND_MAX_LEVEL - 1, currentLevel));
  const def = WAND_DEFINITIONS[wandId];
  const isEndgame = wandId === 'harmony_conductor';
  const mult = isEndgame ? 1.35 : 1.0;
  return {
    gold: Math.round((1600 + lv * 900) * mult),
    wandCores: Math.round((2 + lv) * mult),
    conductorCrystals: Math.max(1, Math.round(lv * (isEndgame ? 1.5 : 1))),
    arcaneDust: Math.round((10 + lv * 6) * mult),
    elementStones: Math.round((3 + lv * 2) * mult),
  };
}

/** คำนวณตัวคูณน้ำหนักสกิลของ Smart Combat AI ระหว่างที่คำสั่งไม้กายสิทธิ์ทำงานอยู่ */
export function computeWandSkillAiMultiplier(
  skill: {
    element?: string;
    damageMult?: number;
    effects?: Array<{ type: string; target?: string }>;
  },
  wandId: WandId,
  wandLevel: number,
  alliesAvgHpRatio: number,
  targetElement?: string
): number {
  const def = WAND_DEFINITIONS[wandId];
  const st = getWandScaledStats(wandId, wandLevel);
  const dmg = skill.damageMult ?? 0;
  const effs = skill.effects || [];

  if (def.focus === 'elemental') {
    if (targetElement && skill.element === targetElement) {
      return st.aiMult; // ×1.60 -> ×2.10 สำหรับสกิลธาตุที่เจาะจง!
    }
    return 0.85;
  }

  const isHealOrCleanse = effs.some(
    (e) => e.type === 'heal' || e.type === 'regen' || e.type === 'cleanse' || e.type === 'revive'
  );
  const isShieldOrDef = effs.some(
    (e) =>
      e.type === 'shield' ||
      e.type === 'buff_def' ||
      e.type === 'buff_block' ||
      e.type === 'taunt' ||
      e.type === 'iron_fortress' ||
      e.type === 'golden_bell_shield' ||
      e.type === 'counter_stance'
  );
  const isDebuffOrCc = effs.some(
    (e) =>
      e.target !== 'self' &&
      e.target !== 'ally' &&
      [
        'stun',
        'freeze',
        'sleep',
        'petrify',
        'paralysis',
        'silence',
        'confuse',
        'blind',
        'slow',
        'burn',
        'poison',
        'bleed',
        'curse',
        'debuff_atk',
        'debuff_def',
        'debuff_spd',
      ].includes(e.type)
  );

  if (def.focus === 'damage') {
    return dmg > 0 ? st.aiMult : 0.85;
  }
  if (def.focus === 'heal') {
    return isHealOrCleanse ? st.aiMult : 0.9;
  }
  if (def.focus === 'shield') {
    return isShieldOrDef ? st.aiMult : 0.9;
  }
  if (def.focus === 'debuff') {
    return isDebuffOrCc ? st.aiMult : 0.9;
  }
  // adaptive (harmony_conductor)
  if (alliesAvgHpRatio < 0.55) {
    return isHealOrCleanse || isShieldOrDef ? st.aiMult : 0.92;
  }
  return dmg > 0 ? st.aiMult : 0.95;
}

/** ตรวจสอบจังหวะเหมาะสมสำหรับโหมด "🪄 โบกไม้อัตโนมัติ" */
export function shouldAutoTriggerWandCommand(
  wandId: WandId,
  alliesAvgHpRatio: number,
  lowestAllyHpRatio: number,
  turnNumber: number
): boolean {
  const def = WAND_DEFINITIONS[wandId];
  if (def.focus === 'heal') {
    return lowestAllyHpRatio < 0.52 || alliesAvgHpRatio < 0.60;
  }
  if (def.focus === 'shield') {
    return lowestAllyHpRatio < 0.65 || turnNumber >= 3;
  }
  if (def.focus === 'damage' || def.focus === 'debuff') {
    return turnNumber >= 2;
  }
  // adaptive
  return lowestAllyHpRatio < 0.55 || turnNumber >= 2;
}

class WandManager {
  private static instance: WandManager;

  public static getInstance(): WandManager {
    if (!WandManager.instance) {
      WandManager.instance = new WandManager();
    }
    return WandManager.instance;
  }

  public isUnlocked(): boolean {
    return saveManager.isStageCleared(WAND_UNLOCK_STAGE_ID);
  }

  public ensureWandProgress(save: PlayerSaveData = saveManager.getData()) {
    if (!save.wandProgress) {
      save.wandProgress = {
        ownedWands: {},
        equippedWandId: null,
        autoCastWand: false,
        unlockedPrismElements: ['fire'],
        selectedPrismElement: 'fire',
      };
    }
    if (!save.wandProgress.ownedWands) {
      save.wandProgress.ownedWands = {};
    }
    if (!Array.isArray(save.wandProgress.unlockedPrismElements) || save.wandProgress.unlockedPrismElements.length === 0) {
      save.wandProgress.unlockedPrismElements = ['fire'];
    }
    if (!save.wandProgress.selectedPrismElement) {
      save.wandProgress.selectedPrismElement = save.wandProgress.unlockedPrismElements[0] || 'fire';
    }
    return save.wandProgress;
  }

  public getUnlockedPrismElements(save: PlayerSaveData = saveManager.getData()): string[] {
    return [...(this.ensureWandProgress(save).unlockedPrismElements || ['fire'])];
  }

  public getSelectedPrismElement(save: PlayerSaveData = saveManager.getData()): string {
    const wp = this.ensureWandProgress(save);
    return wp.selectedPrismElement || wp.unlockedPrismElements?.[0] || 'fire';
  }

  public selectPrismElement(element: string): { success: boolean; message: string } {
    const wp = this.ensureWandProgress();
    if (!wp.unlockedPrismElements?.includes(element)) {
      return { success: false, message: 'ยังไม่ได้ปลดล็อกหัวผลึกธาตุนี้' };
    }
    wp.selectedPrismElement = element;
    saveManager.save();
    return { success: true, message: `🌈 สลับหัวผลึกคทาสื่อธาตุเป็นธาตุ [${element}] เรียบร้อย!` };
  }

  public unlockPrismElement(element: string): { success: boolean; message: string } {
    if (!ALL_12_WAND_ELEMENTS.includes(element)) {
      return { success: false, message: 'ไม่พบธาตุที่เลือก' };
    }
    const save = saveManager.getData();
    const wp = this.ensureWandProgress(save);
    if ((wp.ownedWands.elemental_prism || 0) <= 0) {
      return { success: false, message: 'กรุณาสร้าง 🌈 คทาสื่อธาตุนิรันดร์ ก่อนปลดล็อกหัวผลึกธาตุ' };
    }
    if (wp.unlockedPrismElements?.includes(element)) {
      return this.selectPrismElement(element);
    }
    const inv = save.inventory;
    if ((inv.gold || 0) < PRISM_ELEMENT_UNLOCK_GOLD) {
      return { success: false, message: `เหรียญทองไม่พอ (ต้องการ ${PRISM_ELEMENT_UNLOCK_GOLD.toLocaleString()} 🪙)` };
    }
    if ((inv.elementStones?.[element] || 0) < PRISM_ELEMENT_UNLOCK_STONES) {
      return { success: false, message: `หินธาตุไม่พอ (ต้องการ ${PRISM_ELEMENT_UNLOCK_STONES} ก้อน)` };
    }

    saveManager.consumeResources({ gold: PRISM_ELEMENT_UNLOCK_GOLD });
    inv.elementStones[element] = Math.max(0, (inv.elementStones[element] || 0) - PRISM_ELEMENT_UNLOCK_STONES);
    wp.unlockedPrismElements!.push(element);
    wp.selectedPrismElement = element;
    saveManager.save();
    return { success: true, message: `✨ ปลดล็อกและติดตั้งหัวผลึกธาตุ [${element}] สำเร็จ!` };
  }

  public getWandLevel(wandId: WandId, save: PlayerSaveData = saveManager.getData()): number {
    const wp = this.ensureWandProgress(save);
    return wp.ownedWands[wandId] || 0;
  }

  public getEquippedWand(save: PlayerSaveData = saveManager.getData()): {
    wandId: WandId;
    def: WandDef;
    level: number;
    stats: WandScaledStats;
  } | null {
    const wp = this.ensureWandProgress(save);
    const id = wp.equippedWandId;
    if (!id || !isValidWandId(id)) return null;
    const lv = wp.ownedWands[id] || 0;
    if (lv <= 0) return null;
    return {
      wandId: id,
      def: WAND_DEFINITIONS[id],
      level: lv,
      stats: getWandScaledStats(id, lv),
    };
  }

  public isAutoCastWandEnabled(save: PlayerSaveData = saveManager.getData()): boolean {
    return Boolean(this.ensureWandProgress(save).autoCastWand);
  }

  public setAutoCastWandEnabled(enabled: boolean): void {
    const wp = this.ensureWandProgress();
    wp.autoCastWand = Boolean(enabled);
    saveManager.save();
  }

  public equipWand(wandId: WandId | null): { success: boolean; message: string } {
    const wp = this.ensureWandProgress();
    if (!wandId) {
      wp.equippedWandId = null;
      saveManager.save();
      return { success: true, message: 'ถอดไม้กายสิทธิ์ที่สวมใส่อยู่แล้ว' };
    }
    if (!isValidWandId(wandId)) return { success: false, message: 'ไม่พบไม้กายสิทธิ์ที่เลือก' };
    const lv = wp.ownedWands[wandId] || 0;
    if (lv <= 0) return { success: false, message: 'ยังไม่ได้สร้างไม้กายสิทธิ์ชิ้นนี้' };
    wp.equippedWandId = wandId;
    saveManager.save();
    const def = WAND_DEFINITIONS[wandId];
    return { success: true, message: `🪄 สวมใส่ [${def.icon} ${def.name} Lv.${lv}] เรียบร้อย!` };
  }

  /** อ่านสถานะการหลอมสร้างไม้กายสิทธิ์ที่กำลังดำเนินการอยู่ (ถ้ามี) */
  public getCraftingStatus(save: PlayerSaveData = saveManager.getData(), now = Date.now()): WandCraftingStatus | null {
    const slot = save.wandProgress?.craftingSlot;
    if (!slot || !isValidWandId(slot.wandId)) return null;
    const def = WAND_DEFINITIONS[slot.wandId];
    const durationMs = Math.max(1000, slot.durationMs || getWandCraftDurationMs(slot.wandId));
    const elapsedMs = Math.max(0, now - slot.startedAt);
    const remainingMs = Math.max(0, durationMs - elapsedMs);
    const progressPct = Math.min(100, Math.round((elapsedMs / durationMs) * 100));
    return {
      wandId: slot.wandId,
      def,
      startedAt: slot.startedAt,
      durationMs,
      elapsedMs,
      remainingMs,
      progressPct,
      isReady: remainingMs <= 0,
    };
  }

  /** ใช้ 🔍 แว่นขยายนักวิจัยลดเวลาการหลอมสร้างไม้กายสิทธิ์ (-2 ชม./ชิ้น) */
  public speedUpCrafting(magnifierCount = 1, now = Date.now()): { success: boolean; message: string; isReadyNow?: boolean } {
    const save = saveManager.getData();
    const wp = this.ensureWandProgress(save);
    const slot = wp.craftingSlot;
    if (!slot || !isValidWandId(slot.wandId)) {
      return { success: false, message: 'ไม่มีไม้กายสิทธิ์ที่กำลังหลอมสร้างอยู่ในขณะนี้' };
    }
    const status = this.getCraftingStatus(save, now);
    if (!status || status.isReady) {
      return { success: false, message: 'ไม้กายสิทธิ์หลอมเสร็จพร้อมรับแล้ว ไม่ต้องใช้แว่นขยาย' };
    }
    const maxNeeded = Math.max(1, Math.ceil(status.remainingMs / WAND_MAGNIFIER_REDUCE_MS));
    const useCount = Math.min(maxNeeded, Math.max(1, Math.floor(magnifierCount)));
    const have = save.inventory.researchMagnifiers || 0;
    if (have < useCount) {
      return { success: false, message: `แว่นขยายไม่พอ (ต้องการ ${useCount} ชิ้น • มี ${have} ชิ้น)` };
    }
    const ok = saveManager.consumeResources({ researchMagnifiers: useCount });
    if (!ok) {
      return { success: false, message: 'ไม่สามารถใช้แว่นขยายได้ในขณะนี้' };
    }
    slot.startedAt -= useCount * WAND_MAGNIFIER_REDUCE_MS;
    saveManager.save();

    const after = this.getCraftingStatus(save, now);
    const isReadyNow = Boolean(after?.isReady);
    return {
      success: true,
      isReadyNow,
      message: isReadyNow
        ? `🔍 ใช้แว่นขยาย ×${useCount} เร่งเวลาสำเร็จ! [${status.def.name}] พร้อมรับแล้ว!`
        : `🔍 ใช้แว่นขยาย ×${useCount} ลดเวลา -${useCount * 2} ชม. (เหลือ ${formatWandCraftRemaining(after?.remainingMs || 0)})`,
    };
  }

  /** กดรับไม้กายสิทธิ์ที่หลอมสร้างเสร็จสมบูรณ์แล้วเข้าคลัง */
  public claimCraftedWand(now = Date.now()): { success: boolean; message: string; wandId?: WandId } {
    const save = saveManager.getData();
    const wp = this.ensureWandProgress(save);
    const status = this.getCraftingStatus(save, now);
    if (!status) {
      return { success: false, message: 'ไม่มีไม้กายสิทธิ์ที่รอรับในขณะนี้' };
    }
    if (!status.isReady) {
      return { success: false, message: `ยังหลอมไม่เสร็จ (เหลือเวลาอีก ${formatWandCraftRemaining(status.remainingMs)})` };
    }
    wp.ownedWands[status.wandId] = Math.max(1, wp.ownedWands[status.wandId] || 0);
    if (!wp.equippedWandId) {
      wp.equippedWandId = status.wandId;
    }
    wp.craftingSlot = null;
    saveManager.save();
    return {
      success: true,
      wandId: status.wandId,
      message: `🪄 รับ [${status.def.icon} ${status.def.name} Lv.1] เข้าคลังเรียบร้อย!`,
    };
  }

  public craftWand(wandId: WandId, now = Date.now()): { success: boolean; message: string } {
    if (!this.isUnlocked()) {
      return { success: false, message: 'ต้องผ่านด่าน 2-3 ก่อนจึงจะปลดล็อกระบบไม้กายสิทธิ์' };
    }
    const save = saveManager.getData();
    const wp = this.ensureWandProgress(save);
    if ((wp.ownedWands[wandId] || 0) > 0) {
      return { success: false, message: 'คุณมีไม้กายสิทธิ์ชิ้นนี้อยู่แล้ว สามารถกดอัปเกรดเลเวลได้' };
    }
    if (wp.craftingSlot) {
      const activeDef = WAND_DEFINITIONS[wp.craftingSlot.wandId];
      return {
        success: false,
        message: `กำลังหลอม [${activeDef?.name || wp.craftingSlot.wandId}] อยู่ กรุณารอให้เสร็จหรือใช้แว่นขยายเร่งเวลาก่อน`,
      };
    }
    const def = WAND_DEFINITIONS[wandId];
    const cost = def.craftCost;
    const inv = save.inventory;
    if ((inv.gold || 0) < cost.gold) return { success: false, message: `เหรียญทองไม่พอ (ต้องการ ${cost.gold.toLocaleString()} 🪙)` };
    if ((inv.wandCores || 0) < cost.wandCores) return { success: false, message: `แก่นไม้โบราณไม่พอ (ต้องการ ${cost.wandCores} 🪵)` };
    if ((inv.conductorCrystals || 0) < cost.conductorCrystals) return { success: false, message: `ผลึกวาทยากรไม่พอ (ต้องการ ${cost.conductorCrystals} 💠)` };
    if ((inv.arcaneDust || 0) < cost.arcaneDust) return { success: false, message: `ผงมนตราไม่พอ (ต้องการ ${cost.arcaneDust} ✨)` };
    if ((inv.elementStones?.[def.element] || 0) < cost.elementStones) {
      const stoneLabel = def.element === 'neutral' ? 'ศิลาธาตุปกติ' : `หินธาตุ (${def.element})`;
      return { success: false, message: `${stoneLabel} ไม่พอ (ต้องการ ${cost.elementStones} ก้อน)` };
    }

    saveManager.consumeResources({
      gold: cost.gold,
      wandCores: cost.wandCores,
      conductorCrystals: cost.conductorCrystals,
      arcaneDust: cost.arcaneDust,
    });
    inv.elementStones[def.element] = Math.max(0, (inv.elementStones[def.element] || 0) - cost.elementStones);

    const durationMs = getWandCraftDurationMs(wandId);
    wp.craftingSlot = {
      wandId,
      startedAt: now,
      durationMs,
    };
    saveManager.save();
    const hours = Math.round(durationMs / (60 * 60 * 1000));
    return {
      success: true,
      message: `🔨 เริ่มหลอม [${def.icon} ${def.name}] แล้ว! (ใช้เวลา ${hours} ชม. • ใช้ 🔍 แว่นขยายเร่งเวลาได้)`,
    };
  }

  public upgradeWand(wandId: WandId): { success: boolean; message: string } {
    const save = saveManager.getData();
    const wp = this.ensureWandProgress(save);
    const curLv = wp.ownedWands[wandId] || 0;
    if (curLv <= 0) return { success: false, message: 'กรุณาสร้างไม้กายสิทธิ์ชิ้นนี้ก่อน' };
    if (curLv >= WAND_MAX_LEVEL) return { success: false, message: 'ไม้กายสิทธิ์ชิ้นนี้อัปเกรดเต็ม Lv.5 แล้ว!' };

    const def = WAND_DEFINITIONS[wandId];
    const cost = getWandUpgradeCost(wandId, curLv);
    const inv = save.inventory;
    if ((inv.gold || 0) < cost.gold) return { success: false, message: `เหรียญทองไม่พอ (ต้องการ ${cost.gold.toLocaleString()} 🪙)` };
    if ((inv.wandCores || 0) < cost.wandCores) return { success: false, message: `แก่นไม้โบราณไม่พอ (ต้องการ ${cost.wandCores} 🪵)` };
    if ((inv.conductorCrystals || 0) < cost.conductorCrystals) return { success: false, message: `ผลึกวาทยากรไม่พอ (ต้องการ ${cost.conductorCrystals} 💠)` };
    if ((inv.arcaneDust || 0) < cost.arcaneDust) return { success: false, message: `ผงมนตราไม่พอ (ต้องการ ${cost.arcaneDust} ✨)` };
    if ((inv.elementStones?.[def.element] || 0) < cost.elementStones) {
      const stoneLabel = def.element === 'neutral' ? 'ศิลาธาตุปกติ' : `หินธาตุ (${def.element})`;
      return { success: false, message: `${stoneLabel} ไม่พอ (ต้องการ ${cost.elementStones} ก้อน)` };
    }

    saveManager.consumeResources({
      gold: cost.gold,
      wandCores: cost.wandCores,
      conductorCrystals: cost.conductorCrystals,
      arcaneDust: cost.arcaneDust,
    });
    inv.elementStones[def.element] = Math.max(0, (inv.elementStones[def.element] || 0) - cost.elementStones);

    wp.ownedWands[wandId] = curLv + 1;
    saveManager.save();
    return { success: true, message: `✨ อัปเกรด [${def.icon} ${def.name}] เป็น Lv.${curLv + 1} สำเร็จ!` };
  }

  /** สร้างสถานะไม้กายสิทธิ์เริ่มต้นสำหรับ 1 ไฟต์ */
  public createBattleWandState(save: PlayerSaveData = saveManager.getData()): ActiveWandBattleState | null {
    const eq = this.getEquippedWand(save);
    if (!eq) return null;
    return {
      wandId: eq.wandId,
      level: eq.level,
      usesLeft: eq.stats.maxUsesPerBattle,
      maxUses: eq.stats.maxUsesPerBattle,
      activeTurnsLeft: 0,
      cooldownLeft: 0,
      autoCast: this.isAutoCastWandEnabled(save),
      targetElement: eq.wandId === 'elemental_prism' ? this.getSelectedPrismElement(save) : undefined,
    };
  }
}

export const wandManager = WandManager.getInstance();

