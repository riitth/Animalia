/**
 * Pet Tribe System (ระบบเผ่าสัตว์เลี้ยง)
 * แบ่งสายพันธุ์สัตว์เลี้ยงและอสูรในอาณาจักร Animalia ออกเป็น 7 เผ่าหลัก
 * เพื่อใช้เป็นฐานข้อมูลกลางสำหรับ:
 * 1. ป้ายสัญลักษณ์เผ่า ตัวกรอง และสมุดสะสม (UI / Codex / Filter)
 * 2. ออปชั่นรองจากเครื่องประดับเพิ่ม/ลดการโจมตีต่อเผ่า (Accessory Enchant Modifiers)
 * 3. ระบบพ้องเผ่าพันธุ์ในโหมดทีม 2v2 (Tribe Resonance)
 */

export type AnimalTribe =
  | 'predator'
  | 'beast'
  | 'avian'
  | 'aquatic'
  | 'reptile'
  | 'insect'
  | 'spirit';

export const ALL_ANIMAL_TRIBES: readonly AnimalTribe[] = [
  'predator',
  'beast',
  'avian',
  'aquatic',
  'reptile',
  'insect',
  'spirit',
] as const;

export interface TribeInfo {
  tribe: AnimalTribe;
  label: string;
  shortName: string;
  name: string;
  icon: string;
  color: string;
  description: string;
  resonanceTitle: string;
  resonanceDesc: string;
  badgeHtml: string;
}

export const TRIBE_INFO_MAP: Record<AnimalTribe, TribeInfo> = {
  predator: {
    tribe: 'predator',
    label: 'เขี้ยวเล็บนักล่า',
    shortName: 'นักล่า',
    name: 'เผ่าเขี้ยวเล็บนักล่า (Predator)',
    icon: '🐺',
    color: '#ef5350',
    description: 'สัตว์เลี้ยงลูกด้วยนมสายนักล่า กินเนื้อ เขี้ยวเล็บแหลมคม ว่องไวและดุดัน (ตระกูลเสือ สิงโต หมาป่า หมี ค้างคาว)',
    resonanceTitle: 'สัญชาตญาณฝูงนักล่า (Predator ×2)',
    resonanceDesc: 'CRI Rate +6%, เจาะเกราะ (Armor Break) +6%',
    badgeHtml: '<span class="pet-tribe-badge tribe-predator" title="เผ่าเขี้ยวเล็บนักล่า (Predator)">🐺 นักล่า</span>',
  },
  beast: {
    tribe: 'beast',
    label: 'จตุบาทพงไพร',
    shortName: 'จตุบาทไพร',
    name: 'เผ่าจตุบาทพงไพร (Wild Beast)',
    icon: '🦌',
    color: '#8bc34a',
    description: 'สัตว์บกมีกีบ-เขา-งา วานร สัตว์ฟันแทะ และสัตว์ป่ากินพืชผู้ทรงพลังแห่งทุ่งกว้างและป่าดง (ช้าง วัว ม้า กวาง กอริลลา กระต่าย)',
    resonanceTitle: 'ปราการแห่งพงไพร (Wild Beast ×2)',
    resonanceDesc: 'Max HP +8%, DEF +6%',
    badgeHtml: '<span class="pet-tribe-badge tribe-beast" title="เผ่าจตุบาทพงไพร (Wild Beast)">🦌 จตุบาทไพร</span>',
  },
  avian: {
    tribe: 'avian',
    label: 'วิหคเวหา',
    shortName: 'วิหค',
    name: 'เผ่าวิหคเวหา (Avian)',
    icon: '🦅',
    color: '#26a69a',
    description: 'สัตว์ปีกมีขนผู้ครองน่านฟ้าและหุบเขา พลิ้วไหว สายตาเฉียบคม (อินทรี เหยี่ยว นกฮูก นกกระจอกเทศ พญาครุฑ ฟีนิกซ์)',
    resonanceTitle: 'สายลมเจ้าเวหา (Avian ×2)',
    resonanceDesc: 'SPD +8, หลบหลีก (FLEE) +6%',
    badgeHtml: '<span class="pet-tribe-badge tribe-avian" title="เผ่าวิหคเวหา (Avian)">🦅 วิหค</span>',
  },
  aquatic: {
    tribe: 'aquatic',
    label: 'วารีสมุทร',
    shortName: 'วารีสมุทร',
    name: 'เผ่าวารีสมุทร (Aquatic)',
    icon: '🦈',
    color: '#29b6f6',
    description: 'สัตว์น้ำและอสูรใต้ทะเลลึก ปลา ฉลาม วาฬ โลมา ปู หมึก แมงกะพรุน รวมถึงเจ้าสมุทรและสัตว์ทะเล Void',
    resonanceTitle: 'กระแสน้ำไร้สิ้นสุด (Aquatic ×2)',
    resonanceDesc: 'Max SP +12, ฟื้น SP ต้นเทิร์น +2',
    badgeHtml: '<span class="pet-tribe-badge tribe-aquatic" title="เผ่าวารีสมุทร (Aquatic)">🦈 วารีสมุทร</span>',
  },
  reptile: {
    tribe: 'reptile',
    label: 'เลื้อยคลานและมังกร',
    shortName: 'เลื้อยคลาน/มังกร',
    name: 'เผ่าเลื้อยคลานและมังกร (Reptile & Dragon)',
    icon: '🐉',
    color: '#66bb6a',
    description: 'สัตว์เลื้อยคลาน เกล็ดแข็ง สัตว์ครึ่งบกครึ่งน้ำ และสายเลือดมังกรบรรพกาล (งู จระเข้ เต่า กบ มังกรฟ้า พญานาค ไฮดรา)',
    resonanceTitle: 'เกล็ดมังกรบรรพกาล (Reptile ×2)',
    resonanceDesc: 'CRI DMG +12%, ต้านทานสถานะ +10%',
    badgeHtml: '<span class="pet-tribe-badge tribe-reptile" title="เผ่าเลื้อยคลานและมังกร (Reptile & Dragon)">🐉 เลื้อยคลาน</span>',
  },
  insect: {
    tribe: 'insect',
    label: 'แมลงและแมง',
    shortName: 'แมลง/แมง',
    name: 'เผ่าแมลงและแมง (Insect & Arachnid)',
    icon: '🦂',
    color: '#ab47bc',
    description: 'แมลงมีปีก-เกราะไคติน แมงมุม แมงป่อง ตะขาบ และราชันย์แห่งรัง (แมนติส ผึ้ง แมงมุม ด้วง ราชินีมด เบลเซบับ)',
    resonanceTitle: 'จิตสำนึกรังรวมพล (Insect ×2)',
    resonanceDesc: 'แม่นยำ (HIT) +10, โอกาสติดสถานะ +6%',
    badgeHtml: '<span class="pet-tribe-badge tribe-insect" title="เผ่าแมลงและแมง (Insect & Arachnid)">🦂 แมลง/แมง</span>',
  },
  spirit: {
    tribe: 'spirit',
    label: 'อสูรตำนานและภูต Void',
    shortName: 'อสูร/ภูต Void',
    name: 'เผ่าอสูรตำนานและภูต Void (Mythic & Void Spirit)',
    icon: '🔮',
    color: '#ba68c8',
    description: 'อสูรลูกผสมข้ามเผ่าพันธุ์ในตำนาน และภูตธาตุ/โกเลม/สไลม์/พฤกษา Void (กิเลน ไคเมรา แมนติคอร์ เบฮีมอธ อัมมิต สไลม์ วิสป์)',
    resonanceTitle: 'มนตราอสูรมายา (Spirit ×2)',
    resonanceDesc: 'เกจไม้ตายเริ่มต้น +10, ดาเมจไม้ตาย +8%',
    badgeHtml: '<span class="pet-tribe-badge tribe-spirit" title="เผ่าอสูรตำนานและภูต Void (Mythic & Void Spirit)">🔮 อสูร/ภูต</span>',
  },
};

/**
 * ตรวจสอบว่ารหัสเผ่าตรงกับ 1 ใน 7 เผ่าที่กำหนดหรือไม่
 */
export function isValidTribe(tribe?: string | null): tribe is AnimalTribe {
  if (!tribe) return false;
  return (ALL_ANIMAL_TRIBES as readonly string[]).includes(tribe.toLowerCase());
}

/**
 * ดึงข้อมูลเมตาของเผ่าสัตว์เลี้ยง (fallback เป็น 'beast' อย่างปลอดภัยหากไม่มีข้อมูล)
 */
export function getTribeInfo(tribe?: string | null): TribeInfo {
  const key = tribe?.toLowerCase();
  if (key && key in TRIBE_INFO_MAP) {
    return TRIBE_INFO_MAP[key as AnimalTribe];
  }
  return TRIBE_INFO_MAP.beast;
}

export interface TribeResonanceBonus {
  mode: 'same_tribe' | 'mixed_tribe';
  tribe?: AnimalTribe;
  title: string;
  description: string;
  icon: string;
  hpMult: number;
  atkMult: number;
  defMult: number;
  spdMult: number;
  spdBonus: number;
  spBonus: number;
  spRegenPerTurn: number;
  criBonus: number;
  criDmgBonus: number;
  abBonus: number;
  fleeBonus: number;
  hitBonus: number;
  statusResistPct: number;
  statusChanceBonus: number;
  startGaugeBonus: number;
  signatureDmgMult: number;
}

const DEFAULT_RESONANCE_BASE: Omit<TribeResonanceBonus, 'mode' | 'title' | 'description' | 'icon'> = {
  hpMult: 1,
  atkMult: 1,
  defMult: 1,
  spdMult: 1,
  spdBonus: 0,
  spBonus: 0,
  spRegenPerTurn: 0,
  criBonus: 0,
  criDmgBonus: 0,
  abBonus: 0,
  fleeBonus: 0,
  hitBonus: 0,
  statusResistPct: 0,
  statusChanceBonus: 0,
  startGaugeBonus: 0,
  signatureDmgMult: 1,
};

const SAME_TRIBE_MODIFIERS: Record<AnimalTribe, Partial<TribeResonanceBonus>> = {
  predator: { criBonus: 6, abBonus: 6 },
  beast: { hpMult: 1.08, defMult: 1.06 },
  avian: { spdBonus: 8, fleeBonus: 6 },
  aquatic: { spBonus: 12, spRegenPerTurn: 2 },
  reptile: { criDmgBonus: 0.12, statusResistPct: 0.10 },
  insect: { hitBonus: 10, statusChanceBonus: 0.06 },
  spirit: { startGaugeBonus: 10, signatureDmgMult: 1.08 },
};

/**
 * คำนวณโบนัสพ้องเผ่าพันธุ์สำหรับทีม 2v2 และ 3v3 (Tribe Resonance)
 * - ทีม 3v3 เผ่าเดียวกันครบ 3 ตัว (Same-Tribe ×3): ได้รับโบนัสเอกลักษณ์ประจำเผ่านั้นแบบเสริมพลัง ×1.5
 * - เผ่าเดียวกัน 2 ตัวขึ้นไป (Same-Tribe ×2): ได้รับโบนัสเอกลักษณ์ประจำเผ่านั้น
 * - ทีม 3v3 ต่างเผ่าครบ 3 ตัว (Tri-Tribe Synergy): All Core Stats +4%
 * - ทีม 2v2 ต่างเผ่า (Mixed Synergy): All Core Stats +3%
 */
export function computeTeamTribeResonance(
  ...rawTribes: Array<string | null | undefined>
): TribeResonanceBonus | null {
  const validTribes = rawTribes
    .filter((t): t is string => Boolean(t))
    .map(t => getTribeInfo(t).tribe);

  if (validTribes.length < 2) return null;

  const counts = new Map<AnimalTribe, number>();
  for (const t of validTribes) {
    counts.set(t, (counts.get(t) || 0) + 1);
  }

  const sortedTribes = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const topTribe: AnimalTribe | null = sortedTribes[0]?.[0] || null;
  const topCount = sortedTribes[0]?.[1] || 0;
  const secondTribe: AnimalTribe | null = sortedTribes[1]?.[0] || null;
  const secondCount = sortedTribes[1]?.[1] || 0;

  // 4-of-4 Same-Tribe Grand Resonance (×1.85)
  if (topTribe && topCount >= 4) {
    const info = TRIBE_INFO_MAP[topTribe];
    const mods = SAME_TRIBE_MODIFIERS[topTribe];
    const scaleMult = (m?: number) => (m && m !== 1 ? Number((1 + (m - 1) * 1.85).toFixed(3)) : 1);
    const scaleFlat = (v?: number) => (v ? Math.round(v * 1.85) : 0);
    const scaleDec = (v?: number) => (v ? Number((v * 1.85).toFixed(3)) : 0);

    return {
      ...DEFAULT_RESONANCE_BASE,
      hpMult: scaleMult(mods.hpMult),
      atkMult: scaleMult(mods.atkMult),
      defMult: scaleMult(mods.defMult),
      spdMult: scaleMult(mods.spdMult),
      spdBonus: scaleFlat(mods.spdBonus),
      spBonus: scaleFlat(mods.spBonus),
      spRegenPerTurn: scaleFlat(mods.spRegenPerTurn),
      criBonus: scaleFlat(mods.criBonus),
      criDmgBonus: scaleDec(mods.criDmgBonus),
      abBonus: scaleFlat(mods.abBonus),
      fleeBonus: scaleFlat(mods.fleeBonus),
      hitBonus: scaleFlat(mods.hitBonus),
      statusResistPct: scaleDec(mods.statusResistPct),
      statusChanceBonus: scaleDec(mods.statusChanceBonus),
      startGaugeBonus: scaleFlat(mods.startGaugeBonus),
      signatureDmgMult: scaleMult(mods.signatureDmgMult),
      mode: 'same_tribe',
      tribe: topTribe,
      title: info.resonanceTitle.replace('×2', '×4'),
      description: `${info.resonanceDesc} (มหาพ้องเผ่าพันธุ์ ×4)`,
      icon: info.icon,
    };
  }

  if (topTribe && topCount >= 3) {
    const info = TRIBE_INFO_MAP[topTribe];
    const mods = SAME_TRIBE_MODIFIERS[topTribe];
    const scaleMult = (m?: number) => (m && m !== 1 ? Number((1 + (m - 1) * 1.5).toFixed(3)) : 1);
    const scaleFlat = (v?: number) => (v ? Math.round(v * 1.5) : 0);
    const scaleDec = (v?: number) => (v ? Number((v * 1.5).toFixed(3)) : 0);

    return {
      ...DEFAULT_RESONANCE_BASE,
      hpMult: scaleMult(mods.hpMult),
      atkMult: scaleMult(mods.atkMult),
      defMult: scaleMult(mods.defMult),
      spdMult: scaleMult(mods.spdMult),
      spdBonus: scaleFlat(mods.spdBonus),
      spBonus: scaleFlat(mods.spBonus),
      spRegenPerTurn: scaleFlat(mods.spRegenPerTurn),
      criBonus: scaleFlat(mods.criBonus),
      criDmgBonus: scaleDec(mods.criDmgBonus),
      abBonus: scaleFlat(mods.abBonus),
      fleeBonus: scaleFlat(mods.fleeBonus),
      hitBonus: scaleFlat(mods.hitBonus),
      statusResistPct: scaleDec(mods.statusResistPct),
      statusChanceBonus: scaleDec(mods.statusChanceBonus),
      startGaugeBonus: scaleFlat(mods.startGaugeBonus),
      signatureDmgMult: scaleMult(mods.signatureDmgMult),
      mode: 'same_tribe',
      tribe: topTribe,
      title: info.resonanceTitle.replace('×2', '×3'),
      description: `${info.resonanceDesc} (เสริมพลัง ×3)`,
      icon: info.icon,
    };
  }

  // 2+2 Dual-Tribe Resonance (4v4): โบนัสเผ่าหลัก ×2 + All Core Stats +2%
  if (validTribes.length >= 4 && topTribe && topCount === 2 && secondTribe && secondCount === 2) {
    const info = TRIBE_INFO_MAP[topTribe];
    const info2 = TRIBE_INFO_MAP[secondTribe];
    const mods = SAME_TRIBE_MODIFIERS[topTribe];
    const addTwoPct = (m?: number) => Number((((m || 1) - 1) + 1.02).toFixed(3));
    return {
      ...DEFAULT_RESONANCE_BASE,
      ...mods,
      hpMult: addTwoPct(mods.hpMult),
      atkMult: addTwoPct(mods.atkMult),
      defMult: addTwoPct(mods.defMult),
      spdMult: addTwoPct(mods.spdMult),
      mode: 'same_tribe',
      tribe: topTribe,
      title: `ผสานคู่เผ่าพันธุ์ (${info.shortName} ×2 + ${info2.shortName} ×2)`,
      description: `${info.resonanceDesc} + All Stats +2%`,
      icon: info.icon,
    };
  }

  if (topTribe && topCount >= 2) {
    const info = TRIBE_INFO_MAP[topTribe];
    const mods = SAME_TRIBE_MODIFIERS[topTribe];
    return {
      ...DEFAULT_RESONANCE_BASE,
      ...mods,
      mode: 'same_tribe',
      tribe: topTribe,
      title: info.resonanceTitle,
      description: info.resonanceDesc,
      icon: info.icon,
    };
  }

  if (validTribes.length >= 4) {
    return {
      ...DEFAULT_RESONANCE_BASE,
      mode: 'mixed_tribe',
      title: 'ผสาน 4 เผ่าพันธุ์ (Quad-Tribe Synergy)',
      description: 'HP +5%, ATK +5%, DEF +5%, SPD +5%',
      icon: '🌐',
      hpMult: 1.05,
      atkMult: 1.05,
      defMult: 1.05,
      spdMult: 1.05,
    };
  }

  if (validTribes.length >= 3) {
    return {
      ...DEFAULT_RESONANCE_BASE,
      mode: 'mixed_tribe',
      title: 'ผสาน 3 เผ่าพันธุ์ (Tri-Tribe Synergy)',
      description: 'HP +4%, ATK +4%, DEF +4%, SPD +4%',
      icon: '🌐',
      hpMult: 1.04,
      atkMult: 1.04,
      defMult: 1.04,
      spdMult: 1.04,
    };
  }

  return {
    ...DEFAULT_RESONANCE_BASE,
    mode: 'mixed_tribe',
    title: 'ผสานต่างเผ่า (Mixed Synergy)',
    description: 'HP +3%, ATK +3%, DEF +3%, SPD +3%',
    icon: '🌐',
    hpMult: 1.03,
    atkMult: 1.03,
    defMult: 1.03,
    spdMult: 1.03,
  };
}
