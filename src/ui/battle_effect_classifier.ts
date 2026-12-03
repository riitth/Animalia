import {
  getAllSkills,
  type ActiveEffect,
  type FighterSnapshot,
  type TurnEvent,
} from '../engine/combat';
import {
  formatStatusEffectBadge,
  type FloatingCombatNumberOptions,
} from './battle_view';

const SKILL_META_MAP = new Map(getAllSkills().map(s => [s.id, s]));

export interface BuffPhaseCue {
  side: 'A' | 'B';
  targetFighterName?: string;
  fighterSnap?: FighterSnapshot | null;
  text: string;
  cssClass: string;
  fxType: 'heal' | 'shield' | 'sp' | 'buff' | 'cleanse' | 'ability';
  overlayStatusType?: string;
  numberOpts?: Omit<FloatingCombatNumberOptions, 'side'>;
}

export interface DebuffPhaseCue {
  side: 'A' | 'B';
  targetFighterName?: string;
  fighterSnap?: FighterSnapshot | null;
  text: string;
  cssClass: string;
  ccFxType?: string;
  isPositive?: boolean;
  positiveFxType?: 'shield' | 'buff' | 'heal';
  reflectDamage?: number;
  reflectElement?: string;
  reflectLabel?: string;
  reflectIsMoltenBronze?: boolean;
  extraBiteDamage?: number;
  counterAttackDamage?: number;
  counterAttackElement?: string;
  counterAttackLabel?: string;
  counterAttackIsPincer?: boolean;
}

export interface ClassifiedTurnEventBanners {
  buffCues: BuffPhaseCue[];
  debuffCues: DebuffPhaseCue[];
}

export const RAW_POSITIVE_BUFF_CODES = new Set<string>([
  'buff_atk',
  'buff_def',
  'buff_spd',
  'buff_cri',
  'buff_flee',
  'buff_hit',
  'buff_ab',
  'buff_block',
  'shield',
  'regen',
  'regen_pct',
  'counter_stance',
  'yata_mirror',
  'shadow_clone',
  'raging_thunder',
  'fire_skin',
  'ice_skin',
  'berserk',
  'energy_coat',
  'golden_bell_shield',
  'elemental_ward',
  'iron_body',
  'iron_fortress',
  'ant_swarm',
  'bee_swarm',
  'spirit_orb',
  'item_buff_fury',
  'item_buff_ironbark',
  'item_buff_zephyr',
  'item_buff_purity',
  'campaign_enrage',
]);

export const RAW_NEGATIVE_DEBUFF_CODES = new Set<string>([
  'debuff_atk',
  'debuff_def',
  'debuff_spd',
  'debuff_cri',
  'debuff_hit',
  'vulnerable',
  'slow',
  'wine_mist',
  'armor_break',
]);

export const RAW_CC_CODES = new Set<string>([
  'stun',
  'freeze',
  'sleep',
  'confuse',
  'confusion',
  'silence',
  'petrify',
  'stone_curse',
  'taunt',
  'root',
  'blind',
  'paralysis',
]);

export const RAW_DOT_CODES = new Set<string>([
  'burn',
  'poison',
  'bleed',
  'curse',
]);

const SHIELD_FAMILY_CODES = new Set<string>([
  'shield',
  'energy_coat',
  'golden_bell_shield',
  'elemental_ward',
  'iron_body',
  'iron_fortress',
]);

const SPECIAL_OVERLAY_BUFF_CODES = new Set<string>([
  'shield',
  'energy_coat',
  'golden_bell_shield',
  'elemental_ward',
  'iron_body',
  'iron_fortress',
  'counter_stance',
  'yata_mirror',
  'shadow_clone',
  'raging_thunder',
  'berserk',
  'regen',
  'regen_pct',
  'fire_skin',
  'ice_skin',
  'bee_swarm',
  'ant_swarm',
]);

const POSITIVE_CLAUSE_RE =
  /(ฮีล|บัฟ|เกราะ|กระดองไคติน|บาเรีย|ม่านวายุ|ล้าง(?:ดีบัฟ|\s*\d+\s*ดีบัฟ)|เร่งเกจ|รีเจน|Regen|ฟื้นฟู|ฟื้น\s*\+|เติม\s*\+\d+\s*SP|ดูดเลือด|สูบเลือด|\+\d+\s*SP|อัญเชิญ|เสกมด|ฝูงมด|ฝูงผึ้ง|ขโมยเกจ|สะท้อนหนาม|ดาเมจ\s*\+|\+\d+%?\s*(?:ดาเมจ|คริ|AB)|(?:ATK|DEF|SPD|CRI|AB|HIT|FLEE)%?(?:\/(?:ATK|DEF|SPD|CRI|AB|HIT|FLEE)%?)*\s*\+|เกจ\s*\+|แรงขึ้น\s*\+|พลังคริสะสม|คริติคอล\s*100%|ปลุกจากนิทรา|ตื่นจากนิทรา|สายฟ้าชิ่งกระจาย)/;

const NEGATIVE_CLAUSE_RE =
  /(สตัน|แช่แข็ง|เผาไหม้|พิษ|สโลว์|ตาบอด|สับสน|เลือดไหล|ยั่วยุ|หลับ|ใบ้|เปราะบาง|กลายเป็นหิน|ตรึงร่าง|อัมพาต|คำสาป|ก่อกวน|สะกดศัตรู|สะกด\s+\S+\s+ลด|รุมโจมตี|ลด\s*(?:ATK|DEF|SPD|CRI|HIT|เกจ)|ตัด\s*(?:SP|เกจ)|เผา\s*SP|ดูด\s*SP|สูบ\s*[^+]*-\d+\s*SP|-\d+\s*SP|สลาย(?:บัฟ|\s*\d+\s*บัฟ)|ลบล้างบัฟ|ล้าง\s*(?:\d+\s*)?บัฟ|ทำลายเกราะ)/;

function unwrapBracketStatusCode(text: string): string | null {
  const m = /^ติดสถานะ\s+\[([a-z0-9_]+)\]/i.exec(text.trim());
  return m ? m[1] : null;
}

function humanizeEmbeddedBracketCodes(text: string): string {
  if (!text.includes('ติดสถานะ [')) return text;
  return text.replace(/ติดสถานะ\s+\[([a-z0-9_]+)\]/gi, (_m, rawCode: string) => {
    const normCode = rawCode === 'armor_break' ? 'debuff_def' : rawCode;
    const badge = formatStatusEffectBadge({
      type: normCode as ActiveEffect['type'],
      duration: 2,
    });
    return badge.isBuff ? `บัฟ${badge.name}` : `ติด${badge.name}`;
  });
}

function findSnapshotFighter(
  side: 'A' | 'B',
  nameOrId: string,
  snap?: TurnEvent['snapshot']
): FighterSnapshot | null {
  if (!snap) return null;
  const team = side === 'A' ? snap.teamA : snap.teamB;
  return (
    team.fighters.find(f => f.id === nameOrId || f.name === nameOrId) ||
    team.fighters[team.activeIndex] ||
    null
  );
}

function inferBodyTargetPreference(body: string): 'ally' | 'enemy' | 'resist' {
  const unwrapped = unwrapBracketStatusCode(body) ?? body.trim();
  if (
    body.startsWith('ภูมิคุ้มกัน') ||
    body.startsWith('🛡️ ภูมิคุ้มกัน') ||
    body.startsWith('จิตสงบนิ่ง ต้านทาน') ||
    body.startsWith('ต้านทาน') ||
    body.startsWith('กายาเหล็ก: ป้องกันสถานะ') ||
    body.includes('Energy Coat:')
  ) {
    return 'resist';
  }
  if (RAW_POSITIVE_BUFF_CODES.has(unwrapped)) return 'ally';
  if (
    RAW_NEGATIVE_DEBUFF_CODES.has(unwrapped) ||
    RAW_CC_CODES.has(unwrapped) ||
    RAW_DOT_CODES.has(unwrapped)
  ) {
    return 'enemy';
  }
  if (
    /^(?:ฟื้นฟู\s*(?:HP\s*)?\+|ฟื้น\s*\+|เกราะ\s*\+|กางเกราะ\s*\+|ฟื้นฟู\s*SP\s*\+|ฟื้น\s*SP\s*\+|เร่งเกจ|เกจ\s*\+|ล้างสถานะ|ผิวกายเพลิง|ผิวกายเหมันต์|คลั่งศึก|กางเกราะพลังงาน|กางเกราะระฆังทอง|กางเกราะสลายธาตุ|เข้าสู่สภาวะกายาเหล็ก|ค่ายกลปราการเหล็ก\s*🏰|ไม่สามารถทับซ้อนกับ)/.test(
      body
    )
  ) {
    return 'ally';
  }
  if (
    /^(?:ติด(?:เผาไหม้|พิษ|เลือดไหล|สับสน|ยั่วยุ|หลับใหล|ใบ้|เปราะบาง|ตรึงร่าง|อัมพาต|สตัน|แช่แข็ง|ตาบอด|สโลว์|คำสาป)|กลายเป็นหิน|คำสาปมรณะ|สลายบัฟ|ตัด\s*SP|ลดเกจ|ตัดเกจ|ทุบเกราะแตก|เนตรมรณะพิษอเวจี)/.test(
      body
    )
  ) {
    return 'enemy';
  }
  if (POSITIVE_CLAUSE_RE.test(body) && !NEGATIVE_CLAUSE_RE.test(body)) return 'ally';
  if (NEGATIVE_CLAUSE_RE.test(body) && !POSITIVE_CLAUSE_RE.test(body)) return 'enemy';
  return 'ally';
}

interface ParsedNamedEffect {
  hasPrefix: boolean;
  side: 'A' | 'B' | null;
  fighter: FighterSnapshot | null;
  body: string;
}

function parseNamedEffectTarget(
  rawText: string,
  ev: TurnEvent,
  attSide: 'A' | 'B',
  defSide: 'A' | 'B'
): ParsedNamedEffect {
  const colonPos = rawText.indexOf(':');
  if (colonPos <= 0 || !ev.snapshot) {
    return { hasPrefix: false, side: null, fighter: null, body: rawText };
  }
  const prefix = rawText.slice(0, colonPos).trim();
  const body = rawText.slice(colonPos + 1).trim();
  const attTeam = attSide === 'A' ? ev.snapshot.teamA : ev.snapshot.teamB;
  const defTeam = defSide === 'A' ? ev.snapshot.teamA : ev.snapshot.teamB;
  const attMatch = attTeam.fighters.find(f => f.name === prefix || f.id === prefix) || null;
  const defMatch = defTeam.fighters.find(f => f.name === prefix || f.id === prefix) || null;

  if (attMatch && defMatch) {
    // Mirror-match disambiguation: match polarity of the effect body!
    const pref = inferBodyTargetPreference(body);
    if (pref === 'enemy' || pref === 'resist') {
      return { hasPrefix: true, side: defSide, fighter: defMatch, body };
    }
    return { hasPrefix: true, side: attSide, fighter: attMatch, body };
  }
  if (attMatch) {
    return { hasPrefix: true, side: attSide, fighter: attMatch, body };
  }
  if (defMatch) {
    return { hasPrefix: true, side: defSide, fighter: defMatch, body };
  }
  return { hasPrefix: false, side: null, fighter: null, body: rawText };
}

function matchDefenderPassivePrefix(
  rawText: string,
  ev: TurnEvent,
  defSide: 'A' | 'B'
): FighterSnapshot | null {
  if (rawText.startsWith('Ability [')) {
    // Special case: Defender HP-threshold Berserk / Ice Skin in combat.ts
    if (
      rawText.includes('เข้าสู่สภาวะคลั่งศึก') ||
      rawText.includes('เสริมเกราะผิวกายเหมันต์')
    ) {
      return findSnapshotFighter(defSide, ev.targetName, ev.snapshot);
    }
    return null;
  }
  const defTeam = ev.snapshot ? (defSide === 'A' ? ev.snapshot.teamA : ev.snapshot.teamB) : null;
  const defFighters = defTeam?.fighters ?? [];

  for (const f of defFighters) {
    if (
      rawText.startsWith(`${f.name} [`) ||
      rawText.startsWith(`${f.name} ผิวกายเพลิง`) ||
      rawText.startsWith(`${f.name} ผิวกายเหมันต์`)
    ) {
      return f;
    }
  }
  if (
    ev.targetName &&
    (rawText.startsWith(`${ev.targetName} [`) ||
      rawText.startsWith(`${ev.targetName} ผิวกายเพลิง`) ||
      rawText.startsWith(`${ev.targetName} ผิวกายเหมันต์`))
  ) {
    return findSnapshotFighter(defSide, ev.targetName, ev.snapshot);
  }
  return null;
}

function formatCodeBuffCue(
  code: string,
  side: 'A' | 'B',
  fighterSnap: FighterSnapshot | null,
  targetFighterName?: string
): BuffPhaseCue {
  const matchedEf = fighterSnap?.effects.find(e => e.type === code) || {
    type: code as ActiveEffect['type'],
    duration: 2,
  };
  const b = formatStatusEffectBadge(matchedEf);
  const statDetail = b.text.replace(/^[^\s]+\s+/, '');
  const label = code.startsWith('buff_')
    ? `⬆️ ${b.icon} ${b.name} (${statDetail})`
    : `${b.icon} บัฟ${b.name}! (${statDetail})`;
  const isShieldFamily = SHIELD_FAMILY_CODES.has(code);
  const isSpecialOverlay =
    SPECIAL_OVERLAY_BUFF_CODES.has(code) ||
    code.startsWith('buff_') ||
    code.startsWith('item_buff_');

  return {
    side,
    targetFighterName: fighterSnap?.name || targetFighterName,
    fighterSnap,
    text: label,
    cssClass: isShieldFamily ? 'float-shield' : 'float-status-buff',
    fxType: isShieldFamily ? 'shield' : 'buff',
    overlayStatusType: isSpecialOverlay ? code : undefined,
  };
}

function formatCodeDebuffCue(
  code: string,
  side: 'A' | 'B',
  fighterSnap: FighterSnapshot | null,
  targetFighterName?: string
): DebuffPhaseCue | null {
  const normCode = code === 'armor_break' ? 'debuff_def' : code;
  if (RAW_NEGATIVE_DEBUFF_CODES.has(normCode)) {
    const matchedEf = fighterSnap?.effects.find(e => e.type === normCode) || {
      type: normCode as ActiveEffect['type'],
      duration: 2,
    };
    const d = formatStatusEffectBadge(matchedEf);
    const statDetail = d.text.replace(/^[^\s]+\s+/, '');
    const label =
      normCode === 'vulnerable'
        ? `💔 ติดเปราะบาง! (${statDetail})`
        : `⬇️ ${d.icon} ${d.name} (${statDetail})`;
    return {
      side,
      targetFighterName: fighterSnap?.name || targetFighterName,
      fighterSnap,
      text: label,
      cssClass: 'float-status-debuff',
      ccFxType: normCode,
    };
  }
  if (RAW_CC_CODES.has(normCode)) {
    const normType =
      normCode === 'confusion'
        ? 'confuse'
        : normCode === 'stone_curse'
        ? 'petrify'
        : normCode;
    const matchedEf = fighterSnap?.effects.find(
      e => e.type === normCode || e.type === normType
    ) || {
      type: normCode as ActiveEffect['type'],
      duration: 1,
    };
    const d = formatStatusEffectBadge(matchedEf);
    let cssClass = 'float-status-debuff';
    if (normType === 'stun') cssClass = 'float-cc-stun';
    else if (normType === 'freeze') cssClass = 'float-cc-freeze';
    else if (normType === 'sleep') cssClass = 'float-cc-sleep';
    else if (normType === 'petrify') cssClass = 'float-cc-petrify';
    else if (normType === 'silence') cssClass = 'float-cc-silence';
    else if (normType === 'paralysis') cssClass = 'float-dot-thunder';
    return {
      side,
      targetFighterName: fighterSnap?.name || targetFighterName,
      fighterSnap,
      text: `${d.icon} ติด${d.name}! (${d.duration}T)`,
      cssClass,
      ccFxType: normType,
    };
  }
  if (RAW_DOT_CODES.has(normCode)) {
    const matchedEf = fighterSnap?.effects.find(e => e.type === normCode) || {
      type: normCode as ActiveEffect['type'],
      duration: 2,
    };
    const d = formatStatusEffectBadge(matchedEf);
    let cssClass = 'float-status-debuff';
    let label = `${d.icon} ติด${d.name}! (${d.duration}T)`;
    if (normCode === 'burn') {
      cssClass = 'float-dot-burn';
    } else if (normCode === 'poison') {
      cssClass = 'float-dot-poison';
      label = `${d.icon} ติด${d.name} (x${d.stacks || 1} ${d.duration}T)`;
    } else if (normCode === 'bleed') {
      cssClass = 'float-dot-bleed';
    } else if (normCode === 'curse') {
      cssClass = 'float-dot-curse';
      label = `🔮 ติดคำสาปมรณะ! (ลด HP 3%/T)`;
    }
    return {
      side,
      targetFighterName: fighterSnap?.name || targetFighterName,
      fighterSnap,
      text: label,
      cssClass,
      ccFxType: normCode,
    };
  }
  return null;
}

function classifyThaiDebuffText(
  bodyDef: string,
  side: 'A' | 'B',
  fighterSnap: FighterSnapshot | null,
  targetFighterName?: string
): DebuffPhaseCue {
  const tName = fighterSnap?.name || targetFighterName;

  if (bodyDef.includes('Ignite Burst')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `🔥 เผาไหม้ซ้ำ (Ignite Burst!)`,
      cssClass: 'float-dot-burn',
      ccFxType: 'burn',
    };
  }
  if (bodyDef.includes('ทุบเกราะแตก')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `🔨 ทุบเกราะแตก! (DEF-30% 2T & สตัน 1T)`,
      cssClass: 'float-status-debuff',
      ccFxType: 'stun',
    };
  }
  if (bodyDef.includes('เนตรมรณะพิษอเวจี')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `☠️ เนตรมรณะพิษอเวจี! (พิษ x2 & DEF-30%)`,
      cssClass: 'float-dot-poison',
      ccFxType: 'poison',
    };
  }
  if (bodyDef.includes('ติดใบ้') && bodyDef.includes('คำสาปมรณะ')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `🔕🔮 ใบ้ + คำสาปมรณะ + สลายบัฟ!`,
      cssClass: 'float-dispel',
      ccFxType: 'silence',
    };
  }
  if (bodyDef.includes('สลายบัฟทั้งหมด และ')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `✨ สลายบัฟทั้งหมด & ตาบอด (2T)`,
      cssClass: 'float-dispel',
      ccFxType: 'blind',
    };
  }
  if (
    bodyDef.startsWith('สลายบัฟ [') ||
    /(?:สลาย|ลบล้าง|ล้าง)\s*(?:\d+\s*)?บัฟ|ทำลายเกราะ/.test(bodyDef)
  ) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `✨ ${bodyDef}`,
      cssClass: 'float-dispel',
    };
  }
  if (/(?:ตัด|เผา|ดูด)\s*SP|-\d+\s*SP/.test(bodyDef) && !bodyDef.includes('ตาบอด') && !bodyDef.includes('ตรึงร่าง') && !bodyDef.includes('ก่อกวน')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `💧 ${bodyDef}`,
      cssClass: 'float-sp-drain',
    };
  }
  if (bodyDef === 'ติดพิษ' || /^ติดพิษ(?:สะสม)?\s*\(/.test(bodyDef)) {
    const matchedEf = fighterSnap?.effects.find(e => e.type === 'poison') || {
      type: 'poison' as ActiveEffect['type'],
      duration: 3,
      stacks: 1,
    };
    const d = formatStatusEffectBadge(matchedEf);
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `${d.icon} ติด${d.name} (x${d.stacks || 1} ${d.duration}T)`,
      cssClass: 'float-dot-poison',
      ccFxType: 'poison',
    };
  }
  if (/^ติดเผาไหม้\s*\(/.test(bodyDef)) {
    const matchedEf = fighterSnap?.effects.find(e => e.type === 'burn') || {
      type: 'burn' as ActiveEffect['type'],
      duration: 2,
    };
    const d = formatStatusEffectBadge(matchedEf);
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `🔥 ติดเผาไหม้! (${d.duration}T)`,
      cssClass: 'float-dot-burn',
      ccFxType: 'burn',
    };
  }
  if (/^ติดเลือดไหล\s*\(/.test(bodyDef)) {
    const matchedEf = fighterSnap?.effects.find(e => e.type === 'bleed') || {
      type: 'bleed' as ActiveEffect['type'],
      duration: 2,
    };
    const d = formatStatusEffectBadge(matchedEf);
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `🩸 ติดเลือดไหล! (${d.duration}T)`,
      cssClass: 'float-dot-bleed',
      ccFxType: 'bleed',
    };
  }
  if (bodyDef.includes('ติดเลือดไหลซ้ำ') || bodyDef.includes('แผลเปิดเลือดไหลซ้ำ')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: bodyDef.startsWith('🩸') ? bodyDef : `🩸 ${bodyDef}`,
      cssClass: 'float-dot-bleed',
      ccFxType: 'bleed',
    };
  }
  if (bodyDef.startsWith('กลายเป็นหิน')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `🗿 ${bodyDef.replace(/\s*🗿\s*/g, ' ').trim()}`,
      cssClass: 'float-cc-petrify',
      ccFxType: 'petrify',
    };
  }
  if (bodyDef.startsWith('ติดอัมพาต')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `⚡ ${bodyDef.replace(/\s*⚡\s*/g, ' ').trim()}`,
      cssClass: 'float-dot-thunder',
      ccFxType: 'paralysis',
    };
  }
  if (/^ติดคำสาปมรณะ|^คำสาปมรณะ/.test(bodyDef)) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `🔮 ${bodyDef.replace(/\s*🔮\s*/g, ' ').trim()}`,
      cssClass: 'float-dot-curse',
      ccFxType: 'curse',
    };
  }
  if (/^ติดหลับใหล\s*\(/.test(bodyDef)) {
    const dur = /\((\d+)/.exec(bodyDef)?.[1] || '2';
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `💤 ติดหลับใหล! (${dur}T)`,
      cssClass: 'float-cc-sleep',
      ccFxType: 'sleep',
    };
  }
  if (/^ติดใบ้\s*\(/.test(bodyDef)) {
    const dur = /\((\d+)/.exec(bodyDef)?.[1] || '2';
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `🔕 ติดใบ้! (${dur}T)`,
      cssClass: 'float-cc-silence',
      ccFxType: 'silence',
    };
  }
  if (/^ติดสับสน\s*\(/.test(bodyDef)) {
    const dur = /\((\d+)/.exec(bodyDef)?.[1] || '2';
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `🌀 ติดสับสน! (${dur}T)`,
      cssClass: 'float-status-debuff',
      ccFxType: 'confuse',
    };
  }
  if (/^ติดตรึงร่าง\s*\(/.test(bodyDef)) {
    const dur = /\((\d+)/.exec(bodyDef)?.[1] || '2';
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `🌿 ติดตรึงร่าง! (${dur}T)`,
      cssClass: 'float-status-debuff',
      ccFxType: 'root',
    };
  }
  if (/^ติดยั่วยุ\s*\(/.test(bodyDef)) {
    const dur = /\((\d+)/.exec(bodyDef)?.[1] || '2';
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `💢 ติดยั่วยุ! (${dur}T)`,
      cssClass: 'float-status-debuff',
      ccFxType: 'taunt',
    };
  }
  if (/^ติดเปราะบาง\s*\(/.test(bodyDef)) {
    const dur = /\((\d+)/.exec(bodyDef)?.[1] || '2';
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `💔 ติดเปราะบาง! (${dur}T)`,
      cssClass: 'float-status-debuff',
      ccFxType: 'vulnerable',
    };
  }
  if (bodyDef.includes('ฝูงผึ้ง') && bodyDef.includes('รุมต่อย')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: bodyDef.startsWith('🐝') ? bodyDef : `🐝 ${bodyDef}`,
      cssClass: 'float-dot-poison',
      ccFxType: 'poison',
    };
  }
  if (bodyDef.startsWith('ลดเกจ') || bodyDef.includes('ตัดเกจ')) {
    return {
      side,
      targetFighterName: tName,
      fighterSnap,
      text: `⚡ ${bodyDef}`,
      cssClass: 'float-status-debuff',
    };
  }

  // Strip signature title prefix like "อุ้งตีนกริสลี่ถล่มผา: ลด DEF เป้าหมาย 30%" -> clean body
  const colonIdx = bodyDef.indexOf(':');
  const displayBody =
    colonIdx > 0 && colonIdx < bodyDef.length - 1
      ? bodyDef.slice(colonIdx + 1).trim()
      : bodyDef;

  // Match dominant ailment visual style for rich Thai debuff descriptions
  if (displayBody.includes('แช่แข็ง')) {
    return { side, targetFighterName: tName, fighterSnap, text: `❄️ ${displayBody}`, cssClass: 'float-cc-freeze', ccFxType: 'freeze' };
  }
  if (displayBody.includes('สตัน') || displayBody.includes('ช็อตสตัน')) {
    return { side, targetFighterName: tName, fighterSnap, text: `💫 ${displayBody}`, cssClass: 'float-cc-stun', ccFxType: 'stun' };
  }
  if (displayBody.includes('กลายเป็นหิน')) {
    return { side, targetFighterName: tName, fighterSnap, text: `🗿 ${displayBody}`, cssClass: 'float-cc-petrify', ccFxType: 'petrify' };
  }
  if (displayBody.includes('หลับ')) {
    return { side, targetFighterName: tName, fighterSnap, text: `💤 ${displayBody}`, cssClass: 'float-cc-sleep', ccFxType: 'sleep' };
  }
  if (displayBody.includes('ใบ้')) {
    return { side, targetFighterName: tName, fighterSnap, text: `🔕 ${displayBody}`, cssClass: 'float-cc-silence', ccFxType: 'silence' };
  }
  if (displayBody.includes('อัมพาต')) {
    return { side, targetFighterName: tName, fighterSnap, text: `⚡ ${displayBody}`, cssClass: 'float-dot-thunder', ccFxType: 'paralysis' };
  }
  if (displayBody.includes('คำสาป')) {
    return { side, targetFighterName: tName, fighterSnap, text: `🔮 ${displayBody}`, cssClass: 'float-dot-curse', ccFxType: 'curse' };
  }
  if (displayBody.includes('เผาไหม้')) {
    return { side, targetFighterName: tName, fighterSnap, text: `🔥 ${displayBody}`, cssClass: 'float-dot-burn', ccFxType: 'burn' };
  }
  if (displayBody.includes('พิษ')) {
    return { side, targetFighterName: tName, fighterSnap, text: `☠️ ${displayBody}`, cssClass: 'float-dot-poison', ccFxType: 'poison' };
  }
  if (displayBody.includes('เลือดไหล')) {
    return { side, targetFighterName: tName, fighterSnap, text: `🩸 ${displayBody}`, cssClass: 'float-dot-bleed', ccFxType: 'bleed' };
  }
  if (displayBody.includes('เปราะบาง')) {
    return { side, targetFighterName: tName, fighterSnap, text: `💔 ${displayBody}`, cssClass: 'float-status-debuff', ccFxType: 'vulnerable' };
  }
  if (displayBody.includes('ตาบอด')) {
    return { side, targetFighterName: tName, fighterSnap, text: `🌑 ${displayBody}`, cssClass: 'float-status-debuff', ccFxType: 'blind' };
  }
  if (displayBody.includes('สับสน')) {
    return { side, targetFighterName: tName, fighterSnap, text: `🌀 ${displayBody}`, cssClass: 'float-status-debuff', ccFxType: 'confuse' };
  }
  if (displayBody.includes('ตรึงร่าง')) {
    return { side, targetFighterName: tName, fighterSnap, text: `🌿 ${displayBody}`, cssClass: 'float-status-debuff', ccFxType: 'root' };
  }
  if (displayBody.includes('ยั่วยุ')) {
    return { side, targetFighterName: tName, fighterSnap, text: `💢 ${displayBody}`, cssClass: 'float-status-debuff', ccFxType: 'taunt' };
  }
  if (displayBody.includes('สโลว์') || displayBody.includes('ลด SPD')) {
    return { side, targetFighterName: tName, fighterSnap, text: `🐌 ${displayBody}`, cssClass: 'float-status-debuff', ccFxType: 'slow' };
  }
  if (/ลด\s*(?:ATK|DEF|CRI|HIT)|ตัดเกจ|ลดเกจ|ก่อกวน|รุมโจมตี|สะกด/.test(displayBody)) {
    return { side, targetFighterName: tName, fighterSnap, text: `🔻 ${displayBody}`, cssClass: 'float-status-debuff' };
  }

  return {
    side,
    targetFighterName: tName,
    fighterSnap,
    text: `🔻 ${displayBody}`,
    cssClass: 'float-status-debuff',
  };
}

function classifyDefenderPassiveReaction(
  effText: string,
  defSnap: FighterSnapshot | null,
  attSnap: FighterSnapshot | null,
  ev: TurnEvent,
  attSide: 'A' | 'B',
  defSide: 'A' | 'B',
  debuffCues: DebuffPhaseCue[]
): void {
  const defName = defSnap?.name || ev.targetName;
  const attName = attSnap?.name || ev.actorName;

  // 1) Defender passive self-awakening Berserk / Ice Skin
  if (effText.includes('เข้าสู่สภาวะคลั่งศึก')) {
    debuffCues.push({
      side: defSide,
      targetFighterName: defName,
      fighterSnap: defSnap,
      text: `💢 คลั่งศึก! (ATK+30% / SPD+20%)`,
      cssClass: 'float-status-buff',
      isPositive: true,
      positiveFxType: 'buff',
    });
    return;
  }
  if (effText.includes('เสริมเกราะผิวกายเหมันต์')) {
    debuffCues.push({
      side: defSide,
      targetFighterName: defName,
      fighterSnap: defSnap,
      text: `🧊 ผิวกายเหมันต์! (DEF+20% & สะท้อนแช่แข็ง)`,
      cssClass: 'float-shield',
      isPositive: true,
      positiveFxType: 'shield',
    });
    return;
  }

  // 2) Defender reflects status ailments onto Attacker (attSide)
  if (effText.includes('ไอกรดพิษแพร่พิษใส่')) {
    debuffCues.push({
      side: defSide,
      targetFighterName: defName,
      fighterSnap: defSnap,
      text: '☠️ ไอกรดพิษทำงาน!',
      cssClass: 'float-ability',
      isPositive: true,
      positiveFxType: 'buff',
    });
    debuffCues.push({
      side: attSide,
      targetFighterName: attName,
      fighterSnap: attSnap,
      text: '☠️ ติดพิษ! (ไอกรดพิษ 3T)',
      cssClass: 'float-dot-poison',
      ccFxType: 'poison',
      isPositive: false,
    });
    return;
  }
  if (effText.includes('สะท้อนเผาไหม้ใส่')) {
    debuffCues.push({
      side: attSide,
      targetFighterName: attName,
      fighterSnap: attSnap,
      text: '🔥 ติดเผาไหม้! (สะท้อนผิวกายเพลิง)',
      cssClass: 'float-dot-burn',
      ccFxType: 'burn',
      isPositive: false,
    });
    return;
  }
  if (effText.includes('สะท้อนแช่แข็งใส่')) {
    debuffCues.push({
      side: attSide,
      targetFighterName: attName,
      fighterSnap: attSnap,
      text: '❄️ ติดแช่แข็ง! (สะท้อนผิวกายเหมันต์)',
      cssClass: 'float-cc-freeze',
      ccFxType: 'freeze',
      isPositive: false,
    });
    return;
  }
  if (effText.includes('ลูกแก้วสะกดจิตสะท้อนใส่')) {
    debuffCues.push({
      side: defSide,
      targetFighterName: defName,
      fighterSnap: defSnap,
      text: '🔮 ลูกแก้วสะกดจิตทำงาน!',
      cssClass: 'float-ability',
      isPositive: true,
      positiveFxType: 'buff',
    });
    debuffCues.push({
      side: attSide,
      targetFighterName: attName,
      fighterSnap: attSnap,
      text: '🌀 ติดสับสน! (ลูกแก้วสะกดจิต)',
      cssClass: 'float-status-debuff',
      ccFxType: 'confuse',
      isPositive: false,
    });
    return;
  }
  if (effText.includes('สะท้อนแสงจ้า!')) {
    debuffCues.push({
      side: defSide,
      targetFighterName: defName,
      fighterSnap: defSnap,
      text: '🪞 กระจกยาตะทำงาน!',
      cssClass: 'float-shield',
      isPositive: true,
      positiveFxType: 'shield',
    });
    debuffCues.push({
      side: attSide,
      targetFighterName: attName,
      fighterSnap: attSnap,
      text: '🌑 ติดตาบอด! (กระจกยาตะ 2T)',
      cssClass: 'float-status-debuff',
      ccFxType: 'blind',
      isPositive: false,
    });
    return;
  }
  if (
    effText.includes('แสงกระพริบตาบอดใส่') ||
    effText.includes('พ่นหมึกทำให้') ||
    effText.includes('ม่านพิษไซเรนทำให้') ||
    effText.includes('ทรายดูดกลืน สโลว์ใส่') ||
    effText.includes('ล่อหลอกตัดเกจ') ||
    effText.includes('สะท้อนไฟฟ้าสถิต') ||
    effText.includes('สะท้อนเข็มพิษเนมาโทซิสต์') ||
    effText.includes('บล็อกสำเร็จสาป') ||
    effText.includes('บล็อกสำเร็จปลดปล่อยไอเย็นแช่แข็ง') ||
    effText.includes('บล็อกสำเร็จละอองพิษเกาะกุม') ||
    effText.includes('บล็อกสำเร็จแพร่พิษ')
  ) {
    debuffCues.push({
      side: defSide,
      targetFighterName: defName,
      fighterSnap: defSnap,
      text: `✨ ${effText}`,
      cssClass: 'float-ability',
      isPositive: true,
      positiveFxType: 'buff',
    });
    const reflectedText =
      effText.includes('กลายเป็นหิน')
        ? '🗿 ติดกลายเป็นหิน!'
        : effText.includes('แช่แข็ง')
        ? '❄️ ติดแช่แข็ง!'
        : effText.includes('อัมพาต')
        ? '⚡ ติดอัมพาต!'
        : effText.includes('พิษ')
        ? '☠️ ติดพิษ!'
        : effText.includes('ตาบอด')
        ? '🌑 ติดตาบอด!'
        : effText.includes('สโลว์')
        ? '🐌 ติดสโลว์!'
        : '⚡ ถูกตัดเกจ!';
    const reflectedClass =
      effText.includes('กลายเป็นหิน')
        ? 'float-cc-petrify'
        : effText.includes('แช่แข็ง')
        ? 'float-cc-freeze'
        : effText.includes('อัมพาต')
        ? 'float-dot-thunder'
        : effText.includes('พิษ')
        ? 'float-dot-poison'
        : 'float-status-debuff';
    const reflectedCc =
      effText.includes('กลายเป็นหิน')
        ? 'petrify'
        : effText.includes('แช่แข็ง')
        ? 'freeze'
        : effText.includes('อัมพาต')
        ? 'paralysis'
        : effText.includes('พิษ')
        ? 'poison'
        : effText.includes('ตาบอด')
        ? 'blind'
        : effText.includes('สโลว์')
        ? 'slow'
        : undefined;
    debuffCues.push({
      side: attSide,
      targetFighterName: attName,
      fighterSnap: attSnap,
      text: reflectedText,
      cssClass: reflectedClass,
      ccFxType: reflectedCc,
      isPositive: false,
    });
    return;
  }

  // 3) Defender counter-attack / reflect damage
  if (effText.includes('สวนกลับ') || effText.includes('สะท้อน')) {
    const reflectDmgMatch = /(?:สะท้อน(?:เพลิงโลหะ|คมโลหะ|คมขนทองคำ|พิษ)?|สวนกลับ)\s+(\d+)/.exec(effText);
    const reflectDamage = reflectDmgMatch ? parseInt(reflectDmgMatch[1], 10) : 0;
    const isMoltenBronze = effText.includes('สะท้อนเพลิงโลหะ');
    const isMetalReflect = effText.includes('สะท้อนคมโลหะ') || effText.includes('สะท้อนคมขนทองคำ');
    const isPincerCounter = effText.includes('หนีบสวนกลับ');
    const isCarapaceCounter = effText.includes('กระดองหนามสวนกลับ') || effText.includes('สะท้อนหนามสวนกลับ');
    const isHornCounter = effText.includes('ขวิดสายฟ้าสวนกลับ');
    const isBurrowCounter = effText.includes('ดำดินแทงสวนกลับ');
    const isLeafCounter = effText.includes('คมมีดใบไม้สวนกลับ');
    const isSnowCounter = effText.includes('ระบำหิมะสวนกลับ');
    const isMeleeCounter =
      effText.includes('สวนกลับ') &&
      reflectDamage > 0 &&
      !isMoltenBronze &&
      !effText.includes('สะท้อน');
    const defElem = defSnap?.element || 'fire';
    const reflectElement = isMoltenBronze
      ? 'fire'
      : isMetalReflect || isCarapaceCounter
      ? 'metal'
      : isPincerCounter
      ? 'water'
      : isHornCounter
      ? 'lightning'
      : isBurrowCounter
      ? 'earth'
      : isLeafCounter
      ? 'plant'
      : isSnowCounter
      ? 'ice'
      : effText.includes('สะท้อนพิษ')
      ? 'poison'
      : defElem;
    const reflectLabel = isMoltenBronze
      ? '🔥 สะท้อนเพลิงโลหะ'
      : isMetalReflect
      ? '⚙️ สะท้อนคมโลหะ'
      : isPincerCounter
      ? '🦀 หนีบสวนกลับ'
      : isCarapaceCounter
      ? '🐢 กระดองหนามสวนกลับ'
      : isHornCounter
      ? '⚡ ขวิดสายฟ้าสวนกลับ'
      : isBurrowCounter
      ? '🪨 ดำดินแทงสวนกลับ'
      : isLeafCounter
      ? '🌿 คมมีดใบไม้สวนกลับ'
      : isSnowCounter
      ? '❄️ ระบำหิมะสวนกลับ'
      : effText.includes('สวนกลับ')
      ? `${reflectElement === 'fire' ? '🔥' : '⚡'} สวนกลับ`
      : '🛡️ สะท้อนดาเมจ';

    if (isMeleeCounter) {
      debuffCues.push({
        side: defSide,
        targetFighterName: defName,
        fighterSnap: defSnap,
        text: isPincerCounter
          ? '🦀 ก้ามปูหนีบสวนกลับ!'
          : isCarapaceCounter
          ? '🐢 กระดองหนามกัดสวนกลับ!'
          : isHornCounter
          ? '⚡ ขวิดสายฟ้าสวนกลับ!'
          : `${reflectLabel}!`,
        cssClass: 'float-ability',
        isPositive: true,
        positiveFxType: 'buff',
        counterAttackDamage: reflectDamage,
        counterAttackElement: reflectElement,
        counterAttackLabel: reflectLabel,
        counterAttackIsPincer: isPincerCounter || isCarapaceCounter,
      });
    } else {
      debuffCues.push({
        side: defSide,
        targetFighterName: defName,
        fighterSnap: defSnap,
        text: isMoltenBronze
          ? `🔥 สะท้อนเพลิงโลหะ!`
          : reflectDamage > 0
          ? `${reflectLabel}!`
          : `🛡️ ${effText}`,
        cssClass: 'float-ability',
        isPositive: true,
        positiveFxType: isMoltenBronze || effText.includes('สะท้อน') ? 'shield' : 'buff',
        reflectDamage: reflectDamage > 0 ? reflectDamage : undefined,
        reflectElement,
        reflectLabel,
        reflectIsMoltenBronze: isMoltenBronze,
      });
    }
    return;
  }

  // 4) Defender passive mitigation, shield, Energy Coat, heal, SP siphon, or defensive buff
  const isEnergyCoat = effText.includes('Energy Coat') || effText.includes('กางเกราะพลังงาน') || effText.includes('ปลดปล่อยเกราะพลังงาน');
  const isShield =
    isEnergyCoat ||
    effText.includes('บล็อกสำเร็จ') ||
    effText.includes('บล็อคสำเร็จ') ||
    effText.includes('ลดดาเมจ') ||
    effText.includes('เกราะ') ||
    effText.includes('ปราการ') ||
    effText.includes('ลดคริ');
  const isHeal =
    effText.includes('ฟื้น +') ||
    effText.includes('เถาวัลย์พฤกษาดูดเลือด') ||
    effText.includes('เถาวัลย์ดูดเลือด');

  debuffCues.push({
    side: defSide,
    targetFighterName: defName,
    fighterSnap: defSnap,
    text: isEnergyCoat
      ? `🛡️⚡ ${effText}`
      : isShield
      ? `🛡️ ${effText}`
      : isHeal
      ? `💚 ${effText}`
      : `✨ ${effText}`,
    cssClass: isShield ? 'float-shield' : isHeal ? 'float-heal' : 'float-status-buff',
    isPositive: true,
    positiveFxType: isShield ? 'shield' : isHeal ? 'heal' : 'buff',
  });
}

/**
 * จำแนกรายการป้ายลอย (Phase 3 บัฟ/ฮีล/เกราะ/ล้างสถานะ และ Phase 4 ดีบัฟ/CC/DoT/ปฏิกิริยาตั้งรับ)
 * จาก TurnEvent อย่างแม่นยำ 100% รองรับทั้ง 1v1, 2v2/3v3, ฝั่งผู้เล่น (Side A), ฝั่งศัตรู (Side B) และ Mirror Match
 */
export function classifyTurnEventBanners(ev: TurnEvent): ClassifiedTurnEventBanners {
  const buffCues: BuffPhaseCue[] = [];
  const debuffCues: DebuffPhaseCue[] = [];

  const hasBuffOrDebuff =
    (ev.appliedEffects && ev.appliedEffects.length > 0) ||
    ev.healed > 0 ||
    ev.shieldGained > 0 ||
    Boolean(ev.spChanged && ev.spChanged > 0);
  if (!hasBuffOrDebuff) {
    return { buffCues, debuffCues };
  }

  const attSide = ev.actorSide;
  const defSide: 'A' | 'B' = attSide === 'A' ? 'B' : 'A';
  const attFighterSnap = findSnapshotFighter(attSide, ev.actorName, ev.snapshot);
  const defFighterSnap = findSnapshotFighter(defSide, ev.targetName, ev.snapshot);

  const skillMeta = ev.skillId ? SKILL_META_MAP.get(ev.skillId) : undefined;
  const isPureAllySupportSkill = Boolean(
    skillMeta &&
      (skillMeta.damageMult ?? 0) === 0 &&
      (skillMeta.targetScope === 'self' || skillMeta.targetScope === 'all_allies') &&
      (skillMeta.effects || []).every((ef: any) => ef.target !== 'enemy')
  );

  const parsedAppliedEffects = (ev.appliedEffects ?? []).map(raw => ({
    raw,
    parsed: parseNamedEffectTarget(raw, ev, attSide, defSide),
  }));

  const hasNamedAllyHealReports = parsedAppliedEffects.some(
    x =>
      x.parsed.hasPrefix &&
      x.parsed.side === attSide &&
      /^ฟื้นฟู\s*(?:HP\s*)?\+\d+/.test(x.parsed.body)
  );
  const hasNamedAllyShieldReports = parsedAppliedEffects.some(
    x =>
      x.parsed.hasPrefix &&
      x.parsed.side === attSide &&
      /^(?:กาง)?เกราะ\s*\+\d+/.test(x.parsed.body)
  );
  const hasNamedAllySpReports = parsedAppliedEffects.some(
    x =>
      x.parsed.hasPrefix &&
      x.parsed.side === attSide &&
      /^ฟื้น(?:ฟู)?\s*SP\s*\+\d+/.test(x.parsed.body)
  );

  // 1) Top-level Heal / Shield / SP cues for caster (unless named per-ally reports exist)
  if (ev.healed > 0 && !hasNamedAllyHealReports) {
    buffCues.push({
      side: attSide,
      targetFighterName: ev.actorName,
      fighterSnap: attFighterSnap,
      text: `💚 ฟื้นฟู +${ev.healed} HP`,
      cssClass: 'float-heal',
      fxType: 'heal',
      numberOpts: { value: ev.healed, kind: 'heal', subLabel: '💚 ฟื้นฟู' },
    });
  }

  if (ev.shieldGained > 0 && !hasNamedAllyShieldReports) {
    buffCues.push({
      side: attSide,
      targetFighterName: ev.actorName,
      fighterSnap: attFighterSnap,
      text: `🛡️ เกราะป้องกัน +${ev.shieldGained}`,
      cssClass: 'float-shield',
      fxType: 'shield',
      numberOpts: { value: ev.shieldGained, kind: 'shield', subLabel: '🛡️ เกราะป้องกัน' },
    });
  }

  if (ev.spChanged && ev.spChanged > 0 && !hasNamedAllySpReports) {
    const spLabel =
      ev.actionType === 'normal'
        ? `💧 พักหายใจ +${ev.spChanged} SP`
        : `💧 ฟื้นฟู +${ev.spChanged} SP`;
    buffCues.push({
      side: attSide,
      targetFighterName: ev.actorName,
      fighterSnap: attFighterSnap,
      text: spLabel,
      cssClass: 'float-sp-gain',
      fxType: 'sp',
    });
  }

  const debuffTextsForPhase4: string[] = [];

  for (const { raw: effText, parsed } of parsedAppliedEffects) {
    const bodyEff = parsed.body;
    const unwrappedCode = unwrapBracketStatusCode(bodyEff) ?? bodyEff;
    const cueSide: 'A' | 'B' = parsed.side ?? attSide;
    const cueSnap: FighterSnapshot | null = parsed.fighter ?? attFighterSnap;
    const cueName = cueSnap?.name || ev.actorName;

    // 0) Skip already-shown impact/action lines
    if (
      effText.includes('เลือดไหลจากการเคลื่อนไหว') ||
      effText.includes('กางโล่รับดาเมจแทน') ||
      bodyEff.startsWith('พักหายใจ +') ||
      (!parsed.hasPrefix && ev.healed > 0 && /^ฟื้นฟู\s*(?:HP\s*)?\+\d+/.test(bodyEff)) ||
      (!parsed.hasPrefix && ev.shieldGained > 0 && /^(?:กาง)?เกราะ\s*\+\d+/.test(bodyEff)) ||
      (!parsed.hasPrefix && ev.spChanged && ev.spChanged > 0 && /^ฟื้น(?:ฟู)?\s*SP\s*\+\d+/.test(bodyEff))
    ) {
      continue;
    }

    // 1) Defender passive reactions (${def.name} [...], ${def.name} ผิวกายเพลิง/เหมันต์, Ability [def] ทำงาน)
    const matchedDefPassive = matchDefenderPassivePrefix(effText, ev, defSide);
    if (matchedDefPassive) {
      classifyDefenderPassiveReaction(
        effText,
        matchedDefPassive,
        attFighterSnap,
        ev,
        attSide,
        defSide,
        debuffCues
      );
      continue;
    }

    // 2) Standalone Defender mitigation / set procs (always on defSide, positive)
    if (
      effText.includes('เบฮีมอธ 4 ชิ้น') ||
      effText.includes('Energy Coat:') ||
      effText.includes('🛡️ บล็อกสำเร็จ') ||
      (effText.includes('ค่ายกลปราการเหล็ก:') && effText.includes('ลดดาเมจ')) ||
      (effText.includes('เกราะสลายธาตุ:') && effText.includes('ลดดาเมจ'))
    ) {
      const targetSide = parsed.hasPrefix ? cueSide : defSide;
      const targetSnap = parsed.hasPrefix ? cueSnap : defFighterSnap;
      debuffCues.push({
        side: targetSide,
        targetFighterName: targetSnap?.name || ev.targetName,
        fighterSnap: targetSnap,
        text: effText.startsWith('🛡️') || effText.startsWith('🏰') || effText.startsWith('💠') || effText.startsWith('🪨')
          ? effText
          : `🛡️ ${effText}`,
        cssClass: 'float-shield',
        isPositive: true,
        positiveFxType: 'shield',
      });
      continue;
    }

    if (effText.includes('หนามทาร์ทารัส 4 ชิ้น')) {
      const refMatch = /สะท้อน\s+(\d+)/.exec(effText);
      const reflectDamage = refMatch ? parseInt(refMatch[1], 10) : 0;
      debuffCues.push({
        side: defSide,
        targetFighterName: defFighterSnap?.name || ev.targetName,
        fighterSnap: defFighterSnap,
        text: '🌋 หนามทาร์ทารัสสะท้อน!',
        cssClass: 'float-ability',
        isPositive: true,
        positiveFxType: 'shield',
        reflectDamage: reflectDamage > 0 ? reflectDamage : undefined,
        reflectElement: 'fire',
        reflectLabel: '🌋 หนามทาร์ทารัส',
      });
      continue;
    }

    // 3) Standalone Iron Body self-tradeoff reminder / Taunt penalty / Vulnerable amplification
    if (effText.includes('ลดดาเมจผู้ใช้เอง')) {
      buffCues.push({
        side: attSide,
        targetFighterName: ev.actorName,
        fighterSnap: attFighterSnap,
        text: effText.startsWith('🦾') ? effText : `🦾 ${effText}`,
        cssClass: 'float-shield',
        fxType: 'shield',
      });
      continue;
    }
    if (effText.includes('💔 เปราะบาง: รับดาเมจ')) {
      debuffCues.push({
        side: defSide,
        targetFighterName: defFighterSnap?.name || ev.targetName,
        fighterSnap: defFighterSnap,
        text: effText,
        cssClass: 'float-status-debuff',
        ccFxType: 'vulnerable',
      });
      continue;
    }
    if (effText.includes('💢 ยั่วยุ: ดาเมจลดลง')) {
      debuffCues.push({
        side: attSide,
        targetFighterName: ev.actorName,
        fighterSnap: attFighterSnap,
        text: effText,
        cssClass: 'float-status-debuff',
        ccFxType: 'taunt',
      });
      continue;
    }

    // 4) Heal / Shield / SP / Gauge numeric reports (both 1v1 and 3v3 formats, named or unprefixed)
    const healNumMatch = /^ฟื้นฟู\s*(?:HP\s*)?\+(\d+)/.exec(bodyEff);
    if (healNumMatch) {
      const hVal = parseInt(healNumMatch[1], 10);
      if (hVal > 0) {
        buffCues.push({
          side: cueSide,
          targetFighterName: cueName,
          fighterSnap: cueSnap,
          text: `💚 ฟื้นฟู +${hVal} HP`,
          cssClass: 'float-heal',
          fxType: 'heal',
          numberOpts: { value: hVal, kind: 'heal', subLabel: '💚 ฟื้นฟู' },
        });
      }
      continue;
    }
    const shieldNumMatch = /^(?:กาง)?เกราะ\s*\+(\d+)/.exec(bodyEff);
    if (shieldNumMatch) {
      const sVal = parseInt(shieldNumMatch[1], 10);
      if (sVal > 0) {
        buffCues.push({
          side: cueSide,
          targetFighterName: cueName,
          fighterSnap: cueSnap,
          text: `🛡️ เกราะป้องกัน +${sVal}`,
          cssClass: 'float-shield',
          fxType: 'shield',
          numberOpts: { value: sVal, kind: 'shield', subLabel: '🛡️ เกราะป้องกัน' },
        });
      }
      continue;
    }
    const spGainMatch = /^(?:ฟื้น(?:ฟู)?\s*SP\s*\+(\d+)|ฟื้นฟู\s*\+(\d+)\s*SP)/.exec(bodyEff);
    if (spGainMatch) {
      const spVal = parseInt(spGainMatch[1] || spGainMatch[2], 10);
      if (spVal > 0) {
        buffCues.push({
          side: cueSide,
          targetFighterName: cueName,
          fighterSnap: cueSnap,
          text: `💧 ฟื้นฟู +${spVal} SP`,
          cssClass: 'float-sp-gain',
          fxType: 'sp',
        });
      }
      continue;
    }
    const gaugeGainMatch = /^(?:เกจ|เร่งเกจ(?:ไม้ตาย|ตนเอง|ฝ่ายตนเอง|ทีม)?)\s*\+(\d+)/.exec(bodyEff);
    if (gaugeGainMatch) {
      const gVal = parseInt(gaugeGainMatch[1], 10);
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `⚡ เกจไม้ตาย +${gVal}`,
        cssClass: 'float-ability',
        fxType: 'ability',
      });
      continue;
    }

    // 5) Atomic positive buff codes (both bare `buff_atk` and `ติดสถานะ [buff_atk] (2 เทิร์น)`)
    if (RAW_POSITIVE_BUFF_CODES.has(unwrappedCode)) {
      buffCues.push(formatCodeBuffCue(unwrappedCode, cueSide, cueSnap, cueName));
      continue;
    }

    // 6) Specific positive Thai status & shield banners from applyEffectToTarget
    if (bodyEff.includes('ผิวกายเพลิง') && !bodyEff.includes('สะท้อนเผาไหม้ใส่')) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `🔥 ผิวกายเพลิง! (ดาเมจไฟ+20% & สะท้อนเผาไหม้)`,
        cssClass: 'float-status-buff',
        fxType: 'buff',
        overlayStatusType: 'fire_skin',
      });
      continue;
    }
    if (bodyEff.includes('ผิวกายเหมันต์') && !bodyEff.includes('สะท้อนแช่แข็งใส่')) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `🧊 ผิวกายเหมันต์! (DEF+20% & สะท้อนแช่แข็ง)`,
        cssClass: 'float-status-buff',
        fxType: 'buff',
        overlayStatusType: 'ice_skin',
      });
      continue;
    }
    if (bodyEff.includes('คลั่งศึก')) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `💢 คลั่งศึก! (ATK+30% / SPD+20%)`,
        cssClass: 'float-status-buff',
        fxType: 'buff',
        overlayStatusType: 'berserk',
      });
      continue;
    }
    if (bodyEff.includes('กางเกราะพลังงาน')) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `🛡️⚡ กางเกราะพลังงาน (Energy Coat)!`,
        cssClass: 'float-shield',
        fxType: 'shield',
        overlayStatusType: 'energy_coat',
      });
      continue;
    }
    if (bodyEff.includes('กางเกราะระฆังทอง')) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `🔔 กางเกราะระฆังทอง!`,
        cssClass: 'float-shield',
        fxType: 'shield',
        overlayStatusType: 'golden_bell_shield',
      });
      continue;
    }
    if (bodyEff.includes('กางเกราะสลายธาตุ')) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `💠 กางเกราะสลายธาตุ!`,
        cssClass: 'float-shield',
        fxType: 'shield',
        overlayStatusType: 'elemental_ward',
      });
      continue;
    }
    if (bodyEff.includes('เข้าสู่สภาวะกายาเหล็ก')) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `🦾 กายาเหล็ก! (DEF+50% / กันสตัน 100%)`,
        cssClass: 'float-shield',
        fxType: 'shield',
        overlayStatusType: 'iron_body',
      });
      continue;
    }
    if (bodyEff.includes('ค่ายกลปราการเหล็ก')) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `🏰 ค่ายกลปราการเหล็ก! (ลดดาเมจ 15%)`,
        cssClass: 'float-shield',
        fxType: 'shield',
        overlayStatusType: 'iron_fortress',
      });
      continue;
    }
    if (bodyEff.includes('ไม่สามารถทับซ้อนกับ')) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `🛡️ ${bodyEff}`,
        cssClass: 'float-shield',
        fxType: 'shield',
      });
      continue;
    }
    if (bodyEff.startsWith('ล้างสถานะ')) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `✨ ${bodyEff}`,
        cssClass: 'float-cleanse',
        fxType: 'cleanse',
      });
      continue;
    }
    if (
      bodyEff.startsWith('ภูมิคุ้มกัน') ||
      bodyEff.startsWith('🛡️ ภูมิคุ้มกัน') ||
      bodyEff.startsWith('จิตสงบนิ่ง ต้านทาน') ||
      bodyEff.startsWith('ต้านทาน') ||
      bodyEff.startsWith('กายาเหล็ก: ป้องกันสถานะ')
    ) {
      const resistSide = parsed.hasPrefix ? cueSide : defSide;
      const resistSnap = parsed.hasPrefix ? cueSnap : defFighterSnap;
      buffCues.push({
        side: resistSide,
        targetFighterName: resistSnap?.name || ev.targetName,
        fighterSnap: resistSnap,
        text: bodyEff.startsWith('🛡️') ? bodyEff : `🛡️ ${bodyEff}`,
        cssClass: 'float-cleanse',
        fxType: 'cleanse',
      });
      continue;
    }

    // 7) Attacker abilities, equipment sets, and bonus-hit announcements
    if (effText.includes('กัดซ้ำ')) {
      const biteDmgMatch = /กัดซ้ำ[^0-9]*-?(\d+)/.exec(effText);
      const extraBiteDamage = biteDmgMatch ? parseInt(biteDmgMatch[1], 10) : 0;
      debuffCues.push({
        side: defSide,
        targetFighterName: defFighterSnap?.name || ev.targetName,
        fighterSnap: defFighterSnap,
        text: '🦷 เศียรที่สองกัดซ้ำ!',
        cssClass: 'float-ability',
        isPositive: false,
        extraBiteDamage: extraBiteDamage > 0 ? extraBiteDamage : undefined,
      });
      continue;
    }
    if (
      effText.includes('Ability [') ||
      effText.includes('คำรามพยัคฆ์') ||
      effText.includes('คริติคอลทะลุเกราะ') ||
      effText.includes('ทะลวงเกราะ') ||
      effText.includes('เจาะเกราะ 25%') ||
      effText.includes('สุราติดไฟ') ||
      effText.includes('เงามายาฟันซ้ำ') ||
      effText.includes('พายุการูด้า 4 ชิ้น') ||
      effText.includes('เขี้ยวหมาป่า 4 ชิ้น') ||
      effText.includes('มังกรสวรรค์ 4 ชิ้น') ||
      effText.includes('ค้างคาวโลหิต 4 ชิ้น') ||
      effText.includes('คลื่นกระแทกแผ่นดินไหว') ||
      effText.includes('สายฟ้าแฉลบผ่าซ้ำ') ||
      effText.includes('มดทหารช่วยโจมตี') ||
      effText.includes('เกราะกระแทก:') ||
      effText.includes('หมัดทลายผากัมปนาท') ||
      effText.includes('ปลุกจากนิทรา') ||
      effText.includes('ตื่นจากนิทรา')
    ) {
      const isVampHeal = effText.includes('ค้างคาวโลหิต 4 ชิ้น');
      const cleanAbilityText = humanizeEmbeddedBracketCodes(effText);
      buffCues.push({
        side: attSide,
        targetFighterName: ev.actorName,
        fighterSnap: attFighterSnap,
        text: /^[✨👥🔥⚡🐺🐉🦇🐜🛡️💤]/.test(cleanAbilityText) ? cleanAbilityText : `✨ ${cleanAbilityText}`,
        cssClass: isVampHeal ? 'float-heal' : 'float-ability',
        fxType: isVampHeal ? 'heal' : 'ability',
      });
      continue;
    }

    // 8) Atomic negative / CC / DoT codes -> go straight to Phase 4 cleanly
    if (
      RAW_NEGATIVE_DEBUFF_CODES.has(unwrappedCode) ||
      RAW_CC_CODES.has(unwrappedCode) ||
      RAW_DOT_CODES.has(unwrappedCode)
    ) {
      debuffTextsForPhase4.push(effText);
      continue;
    }

    // 9) Multi-clause skill/signature summaries (split positive ally clauses to Phase 3 & negative enemy clauses to Phase 4)
    if (POSITIVE_CLAUSE_RE.test(bodyEff)) {
      const colonIdx = !parsed.hasPrefix ? bodyEff.indexOf(':') : -1;
      const bodyText = colonIdx >= 0 ? bodyEff.slice(colonIdx + 1).trim() : bodyEff;
      const parts = bodyText
        .split(/(?:,|&|·|\s+\+\s+| และ | พร้อม)/)
        .map(s => s.trim())
        .filter(Boolean);

      const remainingDebuffParts: string[] = [];
      let pushedPositiveCount = 0;

      for (const part of parts) {
        const isNeg = NEGATIVE_CLAUSE_RE.test(part);
        const isPos = POSITIVE_CLAUSE_RE.test(part);
        if (isPos && !isNeg) {
          const isCleanse = /ล้าง(?:ดีบัฟ|\s*\d+\s*ดีบัฟ)/.test(part);
          const isShield = /เกราะ|กระดองไคติน|บาเรีย|ม่านวายุ|สะท้อนหนาม/.test(part);
          const isHeal = /ฮีล|ฟื้นฟู|ฟื้น\s*\+\d+\s*HP|ดูดเลือด|สูบเลือด|รีเจน|Regen/.test(part);
          const isSp = /\+\d+\s*SP|ฟื้น(?:ฟู)?\s*\+\d+\s*SP|เติม\s*\+\d+\s*SP/.test(part);
          buffCues.push({
            side: cueSide,
            targetFighterName: cueName,
            fighterSnap: cueSnap,
            text: isCleanse
              ? `✨ ${part}`
              : isShield
              ? `🛡️ ${part}`
              : isHeal
              ? `💚 ${part}`
              : isSp
              ? `💧 ${part}`
              : `⬆️ ${part}`,
            cssClass: isCleanse
              ? 'float-cleanse'
              : isShield
              ? 'float-shield'
              : isHeal
              ? 'float-heal'
              : isSp
              ? 'float-sp-gain'
              : 'float-status-buff',
            fxType: isCleanse ? 'cleanse' : isShield ? 'shield' : isHeal ? 'heal' : isSp ? 'sp' : 'buff',
          });
          pushedPositiveCount++;
        } else if (isNeg && !isPos) {
          remainingDebuffParts.push(part);
        } else if (isPos && isNeg) {
          // Mixed clause like "ล้างดีบัฟทั้งหมด (ล้างสถานะ ...)" or "ดูดเลือดฮีลทีม +X HP"
          if (/ล้างดีบัฟ/.test(part) && !/สลายบัฟ|ล้าง\s*\d*\s*บัฟ/.test(part)) {
            buffCues.push({
              side: cueSide,
              targetFighterName: cueName,
              fighterSnap: cueSnap,
              text: `✨ ${part}`,
              cssClass: 'float-cleanse',
              fxType: 'cleanse',
            });
            pushedPositiveCount++;
          } else {
            remainingDebuffParts.push(part);
          }
        }
      }

      if (remainingDebuffParts.length > 0) {
        debuffTextsForPhase4.push(remainingDebuffParts.join(' & '));
      } else if (pushedPositiveCount === 0) {
        // Fallback positive cue if whole text matched POSITIVE_CLAUSE_RE
        buffCues.push({
          side: cueSide,
          targetFighterName: cueName,
          fighterSnap: cueSnap,
          text: `⬆️ ${bodyText}`,
          cssClass: 'float-status-buff',
          fxType: 'buff',
        });
      }
      continue;
    }

    // 10) Defense-in-depth: pure ally support skills never send unknown strings to red enemy debuffs
    if (
      isPureAllySupportSkill &&
      !bodyEff.includes('เปราะบาง:') &&
      !bodyEff.includes('ระงับการฟื้นฟู')
    ) {
      buffCues.push({
        side: cueSide,
        targetFighterName: cueName,
        fighterSnap: cueSnap,
        text: `✨ ${bodyEff}`,
        cssClass: 'float-status-buff',
        fxType: 'buff',
      });
      continue;
    }

    // 11) Everything else goes to Phase 4 (Debuffs / CC / DoTs / Dispel / Drains)
    debuffTextsForPhase4.push(effText);
  }

  // Phase 4 classification
  for (const effText of debuffTextsForPhase4) {
    const parsedDef = parseNamedEffectTarget(effText, ev, attSide, defSide);
    const bodyDef = parsedDef.body;
    const unwrappedCode = unwrapBracketStatusCode(bodyDef) ?? bodyDef;
    const targetSide: 'A' | 'B' = parsedDef.side ?? defSide;
    const targetSnap: FighterSnapshot | null = parsedDef.fighter ?? defFighterSnap;
    const targetName = targetSnap?.name || ev.targetName;

    // Stone curse / Vulnerable blocking a support skill's heal/shield -> show on caster cleanly
    if (bodyDef.includes('ระงับการฟื้นฟู HP') || bodyDef.includes('ป้องกันการสร้างเกราะ')) {
      const blockedSide = parsedDef.hasPrefix ? targetSide : attSide;
      const blockedSnap = parsedDef.hasPrefix ? targetSnap : attFighterSnap;
      debuffCues.push({
        side: blockedSide,
        targetFighterName: blockedSnap?.name || ev.actorName,
        fighterSnap: blockedSnap,
        text: bodyDef.includes('กลายเป็นหิน') ? `🗿 ${bodyDef}` : `💔 ${bodyDef}`,
        cssClass: bodyDef.includes('กลายเป็นหิน') ? 'float-cc-petrify' : 'float-status-debuff',
        ccFxType: bodyDef.includes('กลายเป็นหิน') ? 'petrify' : 'vulnerable',
      });
      continue;
    }

    // Try atomic code formatting first (handles both 1v1 raw codes and 3v3 `ติดสถานะ [...]`)
    const codeCue = formatCodeDebuffCue(unwrappedCode, targetSide, targetSnap, targetName);
    if (codeCue) {
      debuffCues.push(codeCue);
      continue;
    }

    // Styled Thai debuff/CC/DoT/Dispel/Drain classifier (zero raw `⚠️` fallbacks!)
    debuffCues.push(classifyThaiDebuffText(bodyDef, targetSide, targetSnap, targetName));
  }

  return { buffCues, debuffCues };
}
