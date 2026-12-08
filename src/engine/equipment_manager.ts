/**
 * Pet Accessory & Equipment System (ระบบเครื่องประดับและเครื่องรางสัตว์เลี้ยง 4 ช่อง)
 * 
 * รองรับ:
 * 1. 4 ช่องสวมใส่:
 *    - bracelet: กำไลข้อเท้า / ปลอกแขนมนตรา (เน้น ATK, Armor Break, Block)
 *    - necklace: สร้อยคอ / เครื่องรางศิลา (เน้น HP, Max SP, DEF)
 *    - ring_left: แหวนข้างซ้าย: สัญชาตญาณวายุ (เน้น SPD, HIT, CRI Rate)
 *    - ring_right: แหวนข้างขวา: ความต้านทานปฐพี (เน้น DEF, FLEE, CRI DMG, ต้านทานสถานะ)
 * 2. การคำนวณสเตตัสรวมหลัง Enhance (+1 ถึง +12) และ Enchant (Sub-stats)
 * 3. ระบบเซ็ตโบนัส (Set Bonus 2 ชิ้น และ 4 ชิ้น)
 * 4. การเชื่อมโยงสเตตัสเข้ากับ combat.ts และ save_manager.ts
 */

import type { PlayerSaveData } from './save_manager';
import type { AnimalSize } from './pet_size';
import { type AnimalTribe, ALL_ANIMAL_TRIBES, TRIBE_INFO_MAP, getTribeInfo } from './pet_tribe';
import heroesData from '../data/heroes.json';

const HERO_NAME_MAP = new Map<string, string>(
  (heroesData.heroes as Array<{ id: string; name: string }>).map(h => [h.id, h.name])
);

export type AccessorySlot = 'bracelet' | 'necklace' | 'ring_left' | 'ring_right';
export type AccessoryType = 'bracelet' | 'necklace' | 'ring';
export type AccessoryRarity = 'B' | 'A' | 'S' | 'SS';

/**
 * คืนค่า URL รูปไอคอน PNG ของเครื่องประดับจาก defId (ถ้ามีในระบบ)
 */
export function getAccessoryIconUrl(defId?: string | null): string | null {
  if (!defId) return null;
  if (!(defId in ACCESSORY_TEMPLATES)) return null;
  try {
    if (typeof window !== 'undefined') {
      const dRaw = window.localStorage?.getItem('animalia_custom_icon_dataurls_v1');
      if (dRaw) {
        const dMap = JSON.parse(dRaw);
        if (dMap?.[`accessories:${defId}`]) return dMap[`accessories:${defId}`];
      }
      const vRaw = window.localStorage?.getItem('animalia_custom_icon_versions_v1');
      if (vRaw) {
        const vMap = JSON.parse(vRaw);
        const ver = vMap?.[`accessories:${defId}`];
        if (ver) return `/assets/icons/accessories/${defId}.png?v=${ver}`;
      }
    }
  } catch {
    // ignore storage errors
  }
  return `/assets/icons/accessories/${defId}.png`;
}

/**
 * เรนเดอร์ HTML รูปไอคอนเครื่องประดับ PNG พร้อม Fallback เป็น Emoji อัตโนมัติหากโหลดภาพไม่ได้
 */
export function renderAccessoryIconHtml(
  defId?: string | null,
  fallbackEmoji = '💍',
  className = 'acc-item-icon-img'
): string {
  const safeFallback = fallbackEmoji || '💍';
  const url = getAccessoryIconUrl(defId);
  if (!url) return safeFallback;
  return `<img src="${url}" alt="" class="${className}" loading="lazy" decoding="async" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'" /><span class="acc-item-icon-fallback" style="display:none">${safeFallback}</span>`;
}

export type AccessoryNumericStatKey =
  | 'maxHp'
  | 'maxSp'
  | 'atk'
  | 'def'
  | 'spd'
  | 'hit'
  | 'flee'
  | 'cri'
  | 'criDmg'
  | 'armorBreak'
  | 'block';

export const TRIBE_DMG_BONUS_CAP_PCT = 50; // เพดานโบนัสดาเมจต่อเผ่าสูงสุด +50%
export const TRIBE_DMG_RED_CAP_PCT = 45;   // เพดานลดดาเมจที่ได้รับจากเผ่าสูงสุด 45%
export const SIZE_DMG_BONUS_CAP_PCT = 40;  // เพดานโบนัสดาเมจต่อขนาดสูงสุด +40%
export const SIZE_DMG_RED_CAP_PCT = 40;    // เพดานลดดาเมจที่ได้รับจากขนาดสูงสุด 40%
export const ELEMENT_SKILL_CHANCE_CAP_PCT = 30; // เพดานโบนัสโอกาสออกสกิลตามธาตุ/ไร้ธาตุ +30%
export const ELEMENT_SAME_WEARER_SKILL_CHANCE_CAP_PCT = 12; // เพดานโบนัสเพิ่มเติมเมื่อธาตุผู้สวมใส่ตรงกับธาตุสกิล +12%
export const ELEMENT_SKILL_CHANCE_TOTAL_CAP_PCT = 35; // เพดานสุทธิรวมทั้งหมด (พื้นฐาน + ตรงธาตุผู้สวมใส่) +35%
export const ELEMENT_DMG_BONUS_CAP_PCT = 30;    // เพดานเพิ่มความเสียหายธาตุ +30%
export const ELEMENT_DMG_RED_CAP_PCT = 30;      // เพดานลดความเสียหายจากธาตุ -30%

export const ALL_ELEMENTAL_AFFIX_KEYS = [
  'fire', 'water', 'wind', 'earth', 'lightning', 'ice', 'plant', 'poison', 'dark', 'light', 'psychic', 'metal',
] as const;

export const ELEMENTAL_THAI_NAMES: Record<string, { name: string; icon: string }> = {
  fire: { name: 'ธาตุไฟ', icon: '🔥' },
  water: { name: 'ธาตุน้ำ', icon: '💧' },
  wind: { name: 'ธาตุลม', icon: '🌪️' },
  earth: { name: 'ธาตุดิน', icon: '🪨' },
  lightning: { name: 'ธาตุสายฟ้า', icon: '⚡' },
  ice: { name: 'ธาตุน้ำแข็ง', icon: '❄️' },
  plant: { name: 'ธาตุพืช', icon: '🌿' },
  poison: { name: 'ธาตุพิษ', icon: '☠️' },
  dark: { name: 'ธาตุมืด', icon: '🌑' },
  light: { name: 'ธาตุแสง', icon: '✨' },
  psychic: { name: 'ธาตุจิต', icon: '🔮' },
  metal: { name: 'ธาตุเหล็ก', icon: '⚙️' },
  neutral: { name: 'ไร้ธาตุ', icon: '🥋' },
};

export interface AccessoryStats {
  maxHp?: number;
  maxSp?: number;
  atk?: number;
  def?: number;
  spd?: number;
  hit?: number;
  flee?: number;
  cri?: number;        // Flat CRI %
  criDmg?: number;     // Flat CRI DMG %
  armorBreak?: number; // Flat Armor Break %
  block?: number;      // Flat Block %
  activeSet2pc?: string[]; // รายการรหัสเซ็ตที่เปิดใช้งานโบนัส 2 ชิ้น
  activeSet4pc?: string[]; // รายการรหัสเซ็ตที่เปิดใช้งานโบนัส 4 ชิ้น (เช่น 'roaring_beast', 'forest_guardian')
  tribeDamageBonus?: Partial<Record<AnimalTribe, number>>;     // % โบนัสดาเมจต่อเผ่าเป้าหมาย
  tribeDamageReduction?: Partial<Record<AnimalTribe, number>>; // % ลดดาเมจที่ได้รับจากเผ่าผู้โจมตี
  sizeDamageBonus?: Partial<Record<AnimalSize, number>>;       // % โบนัสดาเมจต่อขนาดเป้าหมาย
  sizeDamageReduction?: Partial<Record<AnimalSize, number>>;   // % ลดดาเมจที่ได้รับจากขนาดผู้โจมตี
  elementSkillProcBonus?: Partial<Record<string, number>>;     // % เพิ่มโอกาสออกสกิลตามธาตุ (11 ธาตุ + neutral)
  elementSameWearerSkillProcBonus?: Partial<Record<string, number>>; // % โบนัสเพิ่มเติมเมื่อสัตว์ผู้สวมใส่เป็นธาตุเดียวกัน (1-4%)
  elementDamageBonus?: Partial<Record<string, number>>;        // % เพิ่มดาเมจสกิล/โจมตีธาตุ (เฉพาะ 11 ธาตุ)
  elementDamageReduction?: Partial<Record<string, number>>;    // % ลดดาเมจที่ได้รับจากธาตุ (เฉพาะ 11 ธาตุ)
}

export interface EnchantAffix {
  id: string;
  name: string;
  statKey:
    | AccessoryNumericStatKey
    | 'bonusDmgAgainstSize'
    | 'dmgRedFromSize'
    | 'bonusDmgAgainstTribe'
    | 'dmgRedFromTribe'
    | 'bonusSkillChanceElement'
    | 'bonusDmgElement'
    | 'dmgRedElement';
  secondaryStatKey?: AccessoryNumericStatKey;
  secondaryValue?: number;
  value: number;
  minValue?: number; // ขอบเขตค่าต่ำสุดของช่วงสุ่ม (Phase 1 Fair Play Display)
  maxValue?: number; // ขอบเขตค่าสูงสุดของช่วงสุ่ม (Phase 1 Fair Play Display)
  isPercentage?: boolean;
  sizeTarget?: AnimalSize;   // สำหรับโบนัสเฉพาะขนาดสัตว์ เช่น 'L', 'S', 'M'
  tribeTarget?: AnimalTribe; // สำหรับโบนัสเพิ่ม/ลดดาเมจเฉพาะเผ่าสัตว์
  elementTarget?: string;    // สำหรับโบนัสโอกาสออกสกิล/เพิ่ม-ลดดาเมจตามธาตุ
  sameElementBonus?: number; // โบนัสโอกาสออกสกิลเพิ่มเติม (1-4%) เมื่อสัตว์ผู้สวมใส่มีธาตุตรงกัน
  description: string;
}

export interface AccessoryItem {
  instanceId: string;  // รหัสเฉพาะประจำไอเทม เช่น "acc_1731145000000_1"
  defId: string;       // รหัสแม่แบบไอเทม
  name: string;
  slotType: AccessoryType;
  rarity: AccessoryRarity;
  enhanceLevel: number; // 0 ถึง 12
  baseStats: AccessoryStats;
  enchants: EnchantAffix[];
  setId?: string;
  icon: string;
  description: string;
  createdAt: number;
  isLocked?: boolean; // ป้องกันการย่อยสลายหรือขายโดยไม่ได้ตั้งใจ (Phase 1.2)
  pityBonusRate?: number; // แต้มโบนัสสะสมความพยายามเสริมพลัง (+5% เมื่อล้มเหลว รีเซ็ตเมื่อสำเร็จ) (Phase 3)
}

export interface AccessoryTemplate {
  defId: string;
  name: string;
  slotType: AccessoryType;
  rarity: AccessoryRarity;
  baseStats: AccessoryStats;
  setId?: string;
  icon: string;
  description: string;
}

export interface SetBonusConfig {
  setId: string;
  name: string;
  description2pc: string;
  description4pc: string;
  stats2pc: AccessoryStats;
  stats4pc: AccessoryStats;
}

// ============================================================================
// 1. แคตตาล็อกแม่แบบชุดเซ็ตเครื่องประดับ (Accessory Set Configurations)
// ============================================================================
export const ACCESSORY_SETS: Record<string, SetBonusConfig> = {
  roaring_beast: {
    setId: 'roaring_beast',
    name: 'เซ็ตพยัคฆ์คำราม (Roaring Beast)',
    description2pc: 'เพิ่มอัตราคริติคอล CRI Rate +15%',
    description4pc: 'เมื่อโจมตีติดคริติคอล เจาะเกราะ (Ignore DEF) เพิ่มอีก 25% (พร้อม ATK +30, เจาะเกราะ +25%)',
    stats2pc: { cri: 15 },
    stats4pc: { armorBreak: 25, atk: 30 },
  },
  forest_guardian: {
    setId: 'forest_guardian',
    name: 'เซ็ตผู้พิทักษ์ป่าลึก (Forest Guardian)',
    description2pc: 'เพิ่มพลังชีวิตสูงสุด Max HP +200',
    description4pc: 'เมื่อเข้าสู่สนามรบ กางม่านเกราะป้องกัน 25% Max HP นาน 2 เทิร์น (พร้อม DEF +40, บล็อก +20%)',
    stats2pc: { maxHp: 200 },
    stats4pc: { def: 40, block: 20 },
  },
  zephyr_swift: {
    setId: 'zephyr_swift',
    name: 'เซ็ตวายุพริบตา (Zephyr Swift)',
    description2pc: 'เพิ่มความเร็ว SPD +18',
    description4pc: 'เปิดฉากต่อสู้ เพิ่มเกจท่าไม้ตาย Signature ทันที +25% (พร้อม SPD +25, หลบหลีก +20)',
    stats2pc: { spd: 18 },
    stats4pc: { spd: 25, flee: 20 },
  },
  titan_granite: {
    setId: 'titan_granite',
    name: 'เซ็ตปราการศิลาไททัน (Titan Granite)',
    description2pc: 'เพิ่มพลังป้องกัน DEF +25',
    description4pc: 'ต้านทานสถานะควบคุมผิดปกติ (CC Resistance) +35% (พร้อม DEF +50, บล็อก +25%)',
    stats2pc: { def: 25 },
    stats4pc: { def: 50, block: 25 },
  },
  abyssal_leviathan: {
    setId: 'abyssal_leviathan',
    name: 'เซ็ตเลเวียธานสมุทรลึก (Abyssal Leviathan)',
    description2pc: 'เพิ่มพลังงานสูงสุด Max SP +30 และพลังป้องกัน DEF +20',
    description4pc: 'จบเทิร์นฟื้นฟู SP +6 ทันที (พร้อม ATK +35, Max SP +40 และ CRI Rate +12%)',
    stats2pc: { maxSp: 30, def: 20 },
    stats4pc: { atk: 35, maxSp: 40, cri: 12 },
  },
  celestial_dragon: {
    setId: 'celestial_dragon',
    name: 'เซ็ตมังกรสวรรค์บรรพกาล (Celestial Dragon)',
    description2pc: 'เพิ่มพลังโจมตี ATK +45 และพลังชีวิตสูงสุด Max HP +250',
    description4pc: 'ทุกครั้งที่โจมตีติดคริติคอล สะสม ATK +6% (สูงสุด 5 ชั้น = +30%) พร้อม CRI +20%, CRI DMG +40%, เจาะเกราะ +20%',
    stats2pc: { atk: 45, maxHp: 250 },
    stats4pc: { cri: 20, criDmg: 40, armorBreak: 20 },
  },
  primordial_behemoth: {
    setId: 'primordial_behemoth',
    name: 'เซ็ตเบฮีมอธพสุธาบรรพกาล (Primordial Behemoth)',
    description2pc: 'เพิ่มพลังชีวิตสูงสุด Max HP +350 และพลังป้องกัน DEF +40',
    description4pc: 'เมื่อ HP ต่ำกว่า 50% ลดดาเมจที่ได้รับลงอีก 20% (พร้อม Block +30%, Max HP +300, DEF +50)',
    stats2pc: { maxHp: 350, def: 40 },
    stats4pc: { block: 30, maxHp: 300, def: 50 },
  },
  feral_fang: {
    setId: 'feral_fang',
    name: 'เซ็ตเขี้ยวหมาป่าล่าเหยื่อ (Feral Fang)',
    description2pc: 'เพิ่มพลังโจมตี ATK +18 และความเร็ว SPD +8',
    description4pc: 'โจมตีเป้าหมายที่ HP ต่ำกว่า 50% แรงขึ้น +15% (พร้อม ATK +24, CRI Rate +10%)',
    stats2pc: { atk: 18, spd: 8 },
    stats4pc: { atk: 24, cri: 10 },
  },
  sacred_lotus: {
    setId: 'sacred_lotus',
    name: 'เซ็ตดอกบัวเยียวยา (Sacred Lotus)',
    description2pc: 'เพิ่มพลังชีวิตสูงสุด Max HP +180 และ Max SP +25',
    description4pc: 'แรงฮีลและโล่ที่สร้างให้ทีมเพิ่มขึ้น +20% และฟื้น SP +4 เมื่อจบเทิร์น (พร้อม DEF +25, Max SP +20)',
    stats2pc: { maxHp: 180, maxSp: 25 },
    stats4pc: { def: 25, maxSp: 20 },
  },
  venomous_oracle: {
    setId: 'venomous_oracle',
    name: 'เซ็ตอสรพิษคำสาป (Venomous Oracle)',
    description2pc: 'เพิ่มความแม่นยำ HIT +20 และความเร็ว SPD +12',
    description4pc: 'เพิ่มโอกาสติดสถานะผิดปกติ +20% และดาเมจ DoT (พิษ/เผาไหม้/เลือดไหล) แรงขึ้น +25% (พร้อม ATK +25, Max SP +20)',
    stats2pc: { hit: 20, spd: 12 },
    stats4pc: { atk: 25, maxSp: 20 },
  },
  crimson_vampire: {
    setId: 'crimson_vampire',
    name: 'เซ็ตค้างคาวโลหิต (Crimson Vampire)',
    description2pc: 'เพิ่มพลังโจมตี ATK +28 และพลังชีวิตสูงสุด Max HP +220',
    description4pc: 'ดูดเลือด (Lifesteal) 15% จากดาเมจที่ทำได้ทุกครั้ง (พร้อม ATK +30, DEF +20)',
    stats2pc: { atk: 28, maxHp: 220 },
    stats4pc: { atk: 30, def: 20 },
  },
  storm_garuda: {
    setId: 'storm_garuda',
    name: 'เซ็ตพายุอัสนีการูด้า (Storm Garuda)',
    description2pc: 'เพิ่มความเร็ว SPD +26 และอัตราคริติคอล CRI Rate +14%',
    description4pc: 'เปิดฉากเพิ่มเกจไม้ตาย +35% และโจมตีเทิร์นแรกแรงขึ้น +25% (พร้อม SPD +24, CRI DMG +30%)',
    stats2pc: { spd: 26, cri: 14 },
    stats4pc: { spd: 24, criDmg: 30 },
  },
  immortal_phoenix: {
    setId: 'immortal_phoenix',
    name: 'เซ็ตฟีนิกซ์สุริยันอมตะ (Immortal Phoenix)',
    description2pc: 'เพิ่มพลังชีวิตสูงสุด Max HP +320 และ Max SP +35',
    description4pc: 'แรงฮีล +25% และเมื่อได้รับดาเมจถึงตาย ฟื้นคืนชีพ 1 ครั้งต่อศึกด้วย HP 35% พร้อมล้างดีบัฟ! (พร้อม DEF +35, Max SP +30)',
    stats2pc: { maxHp: 320, maxSp: 35 },
    stats4pc: { def: 35, maxSp: 30 },
  },
  tartarus_thorn: {
    setId: 'tartarus_thorn',
    name: 'เซ็ตหนามศิลาทาร์ทารัส (Tartarus Thorn)',
    description2pc: 'เพิ่มพลังป้องกัน DEF +45 และพลังชีวิตสูงสุด Max HP +300',
    description4pc: 'สะท้อนดาเมจ 20% กลับใส่ผู้โจมตี (30% หาก Block ติด) และฟื้น SP +5 เมื่อถูกโจมตี (พร้อม Block +20%, DEF +40)',
    stats2pc: { def: 45, maxHp: 300 },
    stats4pc: { block: 20, def: 40 },
  },
};

// ============================================================================
// 2. แม่แบบไอเทมเครื่องประดับตั้งต้น (Accessory Templates Catalog)
// ============================================================================
export const ACCESSORY_TEMPLATES: Record<string, AccessoryTemplate> = {
  // --- Starter Standalone Accessories ---
  acc_bracelet_leather: {
    defId: 'acc_bracelet_leather',
    name: 'ปลอกแขนหนังสัตว์ดิบ',
    slotType: 'bracelet',
    rarity: 'B',
    baseStats: { atk: 12, def: 5 },
    icon: '🦾',
    description: 'ปลอกแขนหนังสัตว์พื้นฐาน มอบความกระชับและพละกำลังเบื้องต้น',
  },
  acc_necklace_wood: {
    defId: 'acc_necklace_wood',
    name: 'สร้อยร้อยลูกปัดไม้พงไพร',
    slotType: 'necklace',
    rarity: 'B',
    baseStats: { maxHp: 100, maxSp: 10 },
    icon: '📿',
    description: 'สร้อยร้อยลูกปัดไม้ช่วยให้จิตใจสงบนิ่งและหล่อเลี้ยงพลังชีวิต',
  },
  acc_ring_copper_left: {
    defId: 'acc_ring_copper_left',
    name: 'แหวนทองแดงสัญชาตญาณ',
    slotType: 'ring',
    rarity: 'B',
    baseStats: { spd: 6, hit: 8 },
    icon: '💍',
    description: 'แหวนทองแดงเก่าสลักลายช่วยเสริมความว่องไวและแม่นยำ',
  },
  acc_ring_copper_right: {
    defId: 'acc_ring_copper_right',
    name: 'แหวนทองแดงความอดทน',
    slotType: 'ring',
    rarity: 'B',
    baseStats: { def: 10, flee: 6 },
    icon: '💍',
    description: 'แหวนทองแดงหนักแน่นช่วยเสริมการตั้งรับและการหลบหลีก',
  },

  // --- Set 1: Roaring Beast (Rank S) ---
  acc_bracelet_beast: {
    defId: 'acc_bracelet_beast',
    name: 'กำไลกรงเล็บพยัคฆ์',
    slotType: 'bracelet',
    rarity: 'S',
    setId: 'roaring_beast',
    baseStats: { atk: 35, armorBreak: 10 },
    icon: '🦾',
    description: 'กำไลข้อเท้าสลักลวดลายกรงเล็บพยัคฆ์ มอบพลังทำลายล้างฉีกกระชาก',
  },
  acc_necklace_beast: {
    defId: 'acc_necklace_beast',
    name: 'สร้อยเขี้ยวพยัคฆ์คำราม',
    slotType: 'necklace',
    rarity: 'S',
    setId: 'roaring_beast',
    baseStats: { maxHp: 180, def: 15 },
    icon: '📿',
    description: 'สร้อยร้อยเขี้ยวเสือสมิงคำราม คอยปลุกเร้าสัญชาตญาณดิบให้ตื่นตัว',
  },
  acc_ring_beast_1: {
    defId: 'acc_ring_beast_1',
    name: 'แหวนตาเสือทองคำ',
    slotType: 'ring',
    rarity: 'S',
    setId: 'roaring_beast',
    baseStats: { spd: 8, cri: 12 },
    icon: '💍',
    description: 'แหวนฝังอัญมณีตาเสือ เปล่งประกายมองทะลุจุดตายของเหยื่อ',
  },
  acc_ring_beast_2: {
    defId: 'acc_ring_beast_2',
    name: 'แหวนเขี้ยวพยัคฆ์ขาว',
    slotType: 'ring',
    rarity: 'S',
    setId: 'roaring_beast',
    baseStats: { criDmg: 20, hit: 10 },
    icon: '💍',
    description: 'แหวนเขี้ยวพยัคฆ์ขาวหิมาลัย เพิ่มความรุนแรงของการโจมตีคริติคอล',
  },

  // --- Set 2: Forest Guardian (Rank A) ---
  acc_bracelet_guardian: {
    defId: 'acc_bracelet_guardian',
    name: 'กำไลเถาวัลย์พฤกษา',
    slotType: 'bracelet',
    rarity: 'A',
    setId: 'forest_guardian',
    baseStats: { atk: 20, block: 15 },
    icon: '🦾',
    description: 'กำไลสานจากเถาวัลย์พันปี เหนียวแน่นและช่วยปัดป้องการโจมตี',
  },
  acc_necklace_guardian: {
    defId: 'acc_necklace_guardian',
    name: 'สร้อยมรกตไพรสณฑ์',
    slotType: 'necklace',
    rarity: 'A',
    setId: 'forest_guardian',
    baseStats: { maxHp: 250, def: 25 },
    icon: '📿',
    description: 'สร้อยคอฝังผลึกมรกตแห่งป่าดึกดำบรรพ์ เพิ่มพลังชีวิตมหาศาล',
  },
  acc_ring_guardian_1: {
    defId: 'acc_ring_guardian_1',
    name: 'แหวนศิลาพฤกษา',
    slotType: 'ring',
    rarity: 'A',
    setId: 'forest_guardian',
    baseStats: { def: 20, flee: 10 },
    icon: '💍',
    description: 'แหวนหินแกะสลักลวดลายต้นไม้ใหญ่ เพิ่มความมั่นคงในการยืนหยัด',
  },
  acc_ring_guardian_2: {
    defId: 'acc_ring_guardian_2',
    name: 'แหวนหยดน้ำค้างศักดิ์สิทธิ์',
    slotType: 'ring',
    rarity: 'A',
    setId: 'forest_guardian',
    baseStats: { maxSp: 25, block: 10 },
    icon: '💍',
    description: 'แหวนแกะสลักรูปหยดน้ำค้าง คอยฟื้นคืนพลังวิญญาณและความต้านทาน',
  },

  // --- Set 3: Zephyr Swift (Rank A) ---
  acc_bracelet_zephyr: {
    defId: 'acc_bracelet_zephyr',
    name: 'ปลอกแขนขนนกวายุ',
    slotType: 'bracelet',
    rarity: 'A',
    setId: 'zephyr_swift',
    baseStats: { atk: 22, spd: 10 },
    icon: '🦾',
    description: 'ปลอกแขนประดับขนนกอินทรีพายุ เคลื่อนไหวได้รวดเร็วดั่งสายลม',
  },
  acc_necklace_zephyr: {
    defId: 'acc_necklace_zephyr',
    name: 'สร้อยสายลมกู่ร้อง',
    slotType: 'necklace',
    rarity: 'A',
    setId: 'zephyr_swift',
    baseStats: { maxHp: 150, spd: 8 },
    icon: '📿',
    description: 'สร้อยคอร้อยลูกปัดสายลม ผสานจังหวะก้าววิ่งให้เบาหวิว',
  },
  acc_ring_zephyr_1: {
    defId: 'acc_ring_zephyr_1',
    name: 'แหวนพายุหมุนวน',
    slotType: 'ring',
    rarity: 'A',
    setId: 'zephyr_swift',
    baseStats: { spd: 14, flee: 15 },
    icon: '💍',
    description: 'แหวนสลักอักขระพายุ เพิ่มความคล่องตัวและการหลบหลีก',
  },
  acc_ring_zephyr_2: {
    defId: 'acc_ring_zephyr_2',
    name: 'แหวนอัสนีคะนอง',
    slotType: 'ring',
    rarity: 'A',
    setId: 'zephyr_swift',
    baseStats: { spd: 12, hit: 15 },
    icon: '💍',
    description: 'แหวนประจุสายฟ้าสถิต ช่วยให้สายตาฉับไวและแม่นยำสูง',
  },

  // --- Set 4: Titan Granite (Rank B) ---
  acc_bracelet_titan: {
    defId: 'acc_bracelet_titan',
    name: 'กำไลหินผาพันปี',
    slotType: 'bracelet',
    rarity: 'B',
    setId: 'titan_granite',
    baseStats: { def: 18, block: 10 },
    icon: '🦾',
    description: 'กำไลศิลาแกรนิตหนักแน่น ทนทานต่อแรงกระแทก',
  },
  acc_necklace_titan: {
    defId: 'acc_necklace_titan',
    name: 'สร้อยศิลาทมิฬ',
    slotType: 'necklace',
    rarity: 'B',
    setId: 'titan_granite',
    baseStats: { maxHp: 160, def: 15 },
    icon: '📿',
    description: 'สร้อยคอหินภูเขาไฟ เสริมความหนาทนทานของเกราะธรรมชาติ',
  },
  acc_ring_titan_1: {
    defId: 'acc_ring_titan_1',
    name: 'แหวนแก่นปฐพี',
    slotType: 'ring',
    rarity: 'B',
    setId: 'titan_granite',
    baseStats: { def: 12, block: 8 },
    icon: '💍',
    description: 'แหวนหินแร่ดิบ ช่วยเสริมกำลังในการตั้งการ์ดปัดป้อง',
  },
  acc_ring_titan_2: {
    defId: 'acc_ring_titan_2',
    name: 'แหวนแร่เหล็กไหล',
    slotType: 'ring',
    rarity: 'B',
    setId: 'titan_granite',
    baseStats: { maxHp: 120, def: 10 },
    icon: '💍',
    description: 'แหวนโลหะธรรมชาติใต้พิภพ เพิ่มพลังชีวิตและความถึกทน',
  },

  // --- Set 5: Abyssal Leviathan (Rank S) ---
  acc_bracelet_leviathan: {
    defId: 'acc_bracelet_leviathan',
    name: 'ปลอกแขนเกล็ดคลื่นสมุทร',
    slotType: 'bracelet',
    rarity: 'S',
    setId: 'abyssal_leviathan',
    baseStats: { atk: 32, maxSp: 20 },
    icon: '🦾',
    description: 'ปลอกแขนสลักเกล็ดอสูรใต้สมุทรลึก ช่วยฟื้นคืนและหล่อเลี้ยงพลังงาน SP',
  },
  acc_necklace_leviathan: {
    defId: 'acc_necklace_leviathan',
    name: 'สร้อยผลึกวารีอเวจี',
    slotType: 'necklace',
    rarity: 'S',
    setId: 'abyssal_leviathan',
    baseStats: { maxHp: 220, maxSp: 35 },
    icon: '📿',
    description: 'สร้อยคอห้อยผลึกน้ำแข็งอเวจีใต้ก้นมหาสมุทร เพิ่มพลังชีวิตและสมาธิสูงสุด',
  },
  acc_ring_leviathan_1: {
    defId: 'acc_ring_leviathan_1',
    name: 'แหวนกระแสน้ำวน',
    slotType: 'ring',
    rarity: 'S',
    setId: 'abyssal_leviathan',
    baseStats: { spd: 10, hit: 15, flee: 12 },
    icon: '💍',
    description: 'แหวนสะกดพลังน้ำวน ช่วยให้การเคลื่อนไหวไหลลื่นและหลบหลีกคมชัด',
  },
  acc_ring_leviathan_2: {
    defId: 'acc_ring_leviathan_2',
    name: 'แหวนไข่มุกดำมหาพายุ',
    slotType: 'ring',
    rarity: 'S',
    setId: 'abyssal_leviathan',
    baseStats: { cri: 12, maxSp: 15, criDmg: 15 },
    icon: '💍',
    description: 'แหวนประดับไข่มุกดำดึกดำบรรพ์ เสริมความแรงและความถี่ในการจู่โจมคริติคอล',
  },

  // --- Set 6: Celestial Dragon (Rank SS - Mythical) ---
  acc_bracelet_dragon: {
    defId: 'acc_bracelet_dragon',
    name: 'ปลอกแขนเกล็ดมังกรทอง',
    slotType: 'bracelet',
    rarity: 'SS',
    setId: 'celestial_dragon',
    baseStats: { atk: 55, armorBreak: 15, block: 10 },
    icon: '🦾',
    description: 'ปลอกแขนเกล็ดมังกรทองสวรรค์ พลังทำลายล้างทะลวงทะลุทุกแนวเกราะป้องกัน',
  },
  acc_necklace_dragon: {
    defId: 'acc_necklace_dragon',
    name: 'สร้อยมุกดวงตามังกรสวรรค์',
    slotType: 'necklace',
    rarity: 'SS',
    setId: 'celestial_dragon',
    baseStats: { maxHp: 400, maxSp: 30, def: 35 },
    icon: '📿',
    description: 'สร้อยร้อยศิลาดวงตามังกรบรรพกาล ส่องสว่างปกป้องกายเนื้อและเพิ่มพลังชีวิตมหาศาล',
  },
  acc_ring_dragon_1: {
    defId: 'acc_ring_dragon_1',
    name: 'แหวนกรงเล็บสุริยันเทวะ',
    slotType: 'ring',
    rarity: 'SS',
    setId: 'celestial_dragon',
    baseStats: { spd: 20, cri: 18, hit: 20 },
    icon: '💍',
    description: 'แหวนกรงเล็บสุริยัน พลุ่งพล่านด้วยพลังความเร็วและแม่นยำระดับตำนาน',
  },
  acc_ring_dragon_2: {
    defId: 'acc_ring_dragon_2',
    name: 'แหวนเพลิงอมตะมังกร',
    slotType: 'ring',
    rarity: 'SS',
    setId: 'celestial_dragon',
    baseStats: { criDmg: 35, def: 25, flee: 15 },
    icon: '💍',
    description: 'แหวนเพลิงอมตะนิรันดร์ เพิ่มความรุนแรงของคริติคอลอย่างมหาศาล',
  },

  // --- Set 7: Primordial Behemoth (Rank SS - Mythical) ---
  acc_bracelet_behemoth: {
    defId: 'acc_bracelet_behemoth',
    name: 'กำไลศิลาโลกันตร์เบฮีมอธ',
    slotType: 'bracelet',
    rarity: 'SS',
    setId: 'primordial_behemoth',
    baseStats: { atk: 40, block: 25, def: 20 },
    icon: '🦾',
    description: 'กำไลหลอมจากแก่นศิลาเบฮีมอธ เพิ่มพละกำลังและอัตราการบล็อกระดับสูงสุด',
  },
  acc_necklace_behemoth: {
    defId: 'acc_necklace_behemoth',
    name: 'สร้อยหัวใจแผ่นดินเบฮีมอธ',
    slotType: 'necklace',
    rarity: 'SS',
    setId: 'primordial_behemoth',
    baseStats: { maxHp: 550, def: 55 },
    icon: '📿',
    description: 'สร้อยผลึกแก่นโลก เพิ่มพลังชีวิตและความทนทานประดุจภูผาที่ไม่สั่นคลอน',
  },
  acc_ring_behemoth_1: {
    defId: 'acc_ring_behemoth_1',
    name: 'แหวนแกนพลังงานปฐพี',
    slotType: 'ring',
    rarity: 'SS',
    setId: 'primordial_behemoth',
    baseStats: { def: 35, block: 15, maxSp: 25 },
    icon: '💍',
    description: 'แหวนแร่ธาตุโบราณใต้พิภพ เสริมความแกร่งของเกราะป้องกันและการฟื้นพลัง',
  },
  acc_ring_behemoth_2: {
    defId: 'acc_ring_behemoth_2',
    name: 'แหวนปราการศิลาดึกดำบรรพ์',
    slotType: 'ring',
    rarity: 'SS',
    setId: 'primordial_behemoth',
    baseStats: { maxHp: 300, def: 30, flee: 10 },
    icon: '💍',
    description: 'แหวนหินหลอมเหลวแกร่ง เสริมพลังชีวิตและการยืนหยัดในสนามรบยาวนาน',
  },

  // --- Set 8: Feral Fang (Rank B - Starter Striker) ---
  acc_bracelet_fang: {
    defId: 'acc_bracelet_fang',
    name: 'ปลอกแขนเขี้ยวหมาป่า',
    slotType: 'bracelet',
    rarity: 'B',
    setId: 'feral_fang',
    baseStats: { atk: 18, armorBreak: 5 },
    icon: '🦾',
    description: 'ปลอกแขนประดับเขี้ยวหมาป่าล่าเนื้อ เพิ่มคมเขี้ยวในการทะลวงเกราะเบื้องต้น',
  },
  acc_necklace_fang: {
    defId: 'acc_necklace_fang',
    name: 'สร้อยเขี้ยวฝูงจ่าฝูง',
    slotType: 'necklace',
    rarity: 'B',
    setId: 'feral_fang',
    baseStats: { maxHp: 130, atk: 10 },
    icon: '📿',
    description: 'สร้อยเขี้ยวหมาป่าจ่าฝูง กระตุ้นสัญชาตญาณนักล่าให้ดุดันขึ้น',
  },
  acc_ring_fang_1: {
    defId: 'acc_ring_fang_1',
    name: 'แหวนกรงเล็บจู่โจม',
    slotType: 'ring',
    rarity: 'B',
    setId: 'feral_fang',
    baseStats: { spd: 8, cri: 7 },
    icon: '💍',
    description: 'แหวนโลหะรูปกรงเล็บ ช่วยให้พุ่งโจมตีได้ไวและคมกริบ',
  },
  acc_ring_fang_2: {
    defId: 'acc_ring_fang_2',
    name: 'แหวนดวงตาหมาป่า',
    slotType: 'ring',
    rarity: 'B',
    setId: 'feral_fang',
    baseStats: { hit: 10, criDmg: 12 },
    icon: '💍',
    description: 'แหวนฝังหินอำพันสีเหลืองดุจตาหมาป่า มองเห็นจุดอ่อนของเหยื่อที่บาดเจ็บ',
  },

  // --- Set 9: Sacred Lotus (Rank A - Healer / Supporter) ---
  acc_bracelet_lotus: {
    defId: 'acc_bracelet_lotus',
    name: 'กำไลกลีบบัวศักดิ์สิทธิ์',
    slotType: 'bracelet',
    rarity: 'A',
    setId: 'sacred_lotus',
    baseStats: { maxSp: 22, def: 16 },
    icon: '🦾',
    description: 'กำไลหยกสลักกลีบบัวขาว แผ่พลังงานอันสงบหล่อเลี้ยงจิตวิญญาณ',
  },
  acc_necklace_lotus: {
    defId: 'acc_necklace_lotus',
    name: 'สร้อยหยกบัวทิพย์',
    slotType: 'necklace',
    rarity: 'A',
    setId: 'sacred_lotus',
    baseStats: { maxHp: 220, maxSp: 30 },
    icon: '📿',
    description: 'สร้อยจี้ดอกบัวหยกเรืองแสง เพิ่มพลังชีวิตและคลังพลังงานสำหรับสายสนับสนุน',
  },
  acc_ring_lotus_1: {
    defId: 'acc_ring_lotus_1',
    name: 'แหวนน้ำค้างกลีบบัว',
    slotType: 'ring',
    rarity: 'A',
    setId: 'sacred_lotus',
    baseStats: { spd: 10, maxSp: 18 },
    icon: '💍',
    description: 'แหวนแก้วใสบรรจุหยดน้ำค้างทิพย์ ช่วยเร่งจังหวะร่ายเวทเยียวยา',
  },
  acc_ring_lotus_2: {
    defId: 'acc_ring_lotus_2',
    name: 'แหวนปทุมคุ้มภัย',
    slotType: 'ring',
    rarity: 'A',
    setId: 'sacred_lotus',
    baseStats: { def: 18, block: 12 },
    icon: '💍',
    description: 'แหวนกลีบบัวทองคำช่วยกางม่านพลังป้องกันให้ผู้สวมใส่ยืนหยัดดูแลทีม',
  },

  // --- Set 10: Venomous Oracle (Rank S - Controller / DoT / Debuff) ---
  acc_bracelet_venom: {
    defId: 'acc_bracelet_venom',
    name: 'ปลอกแขนเกล็ดอสรพิษ',
    slotType: 'bracelet',
    rarity: 'S',
    setId: 'venomous_oracle',
    baseStats: { atk: 30, hit: 14 },
    icon: '🦾',
    description: 'ปลอกแขนเกล็ดอสรพิษสีมรกตม่วง อาบไอพิษแทรกซึมทุกการโจมตี',
  },
  acc_necklace_venom: {
    defId: 'acc_necklace_venom',
    name: 'สร้อยต่อมพิษพญางู',
    slotType: 'necklace',
    rarity: 'S',
    setId: 'venomous_oracle',
    baseStats: { maxHp: 200, maxSp: 28 },
    icon: '📿',
    description: 'สร้อยผลึกอเมทิสต์บรรจุแก่นพิษโบราณ เสริมพลังคำสาปและสถานะผิดปกติ',
  },
  acc_ring_venom_1: {
    defId: 'acc_ring_venom_1',
    name: 'แหวนเขี้ยวพิษอสรพิษ',
    slotType: 'ring',
    rarity: 'S',
    setId: 'venomous_oracle',
    baseStats: { spd: 12, hit: 18 },
    icon: '💍',
    description: 'แหวนรูปเขี้ยวงูคู่ เพิ่มความแม่นยำและความไวในการร่ายคำสาป',
  },
  acc_ring_venom_2: {
    defId: 'acc_ring_venom_2',
    name: 'แหวนเนตรพยากรณ์ทมิฬ',
    slotType: 'ring',
    rarity: 'S',
    setId: 'venomous_oracle',
    baseStats: { atk: 18, flee: 14, maxSp: 15 },
    icon: '💍',
    description: 'แหวนอัญมณีตาอสรพิษ สะกดศัตรูให้ติดสถานะและหลบหลีกการตอบโต้',
  },

  // --- Set 11: Crimson Vampire (Rank S - Bruiser / Lifesteal Sustain) ---
  acc_bracelet_vampire: {
    defId: 'acc_bracelet_vampire',
    name: 'ปลอกแขนปีกค้างคาวโลหิต',
    slotType: 'bracelet',
    rarity: 'S',
    setId: 'crimson_vampire',
    baseStats: { atk: 34, maxHp: 140 },
    icon: '🦾',
    description: 'ปลอกแขนทับทิมสีเลือด ดูดกลืนพลังชีวิตของศัตรูทุกครั้งที่ฟาดฟัน',
  },
  acc_necklace_vampire: {
    defId: 'acc_necklace_vampire',
    name: 'สร้อยทับทิมจันทร์สีเลือด',
    slotType: 'necklace',
    rarity: 'S',
    setId: 'crimson_vampire',
    baseStats: { maxHp: 260, def: 20 },
    icon: '📿',
    description: 'สร้อยจี้ทับทิมแดงเข้มดุจพระจันทร์สีเลือด หล่อเลี้ยงชีพไม่ให้มอดดับ',
  },
  acc_ring_vampire_1: {
    defId: 'acc_ring_vampire_1',
    name: 'แหวนเขี้ยวราตรี',
    slotType: 'ring',
    rarity: 'S',
    setId: 'crimson_vampire',
    baseStats: { atk: 20, cri: 10 },
    icon: '💍',
    description: 'แหวนเงินสลักเขี้ยวค้างคาวราตรี เพิ่มพลังโจมตีเพื่อดูดเลือดได้แรงยิ่งขึ้น',
  },
  acc_ring_vampire_2: {
    defId: 'acc_ring_vampire_2',
    name: 'แหวนผนึกโลหิตอมตะ',
    slotType: 'ring',
    rarity: 'S',
    setId: 'crimson_vampire',
    baseStats: { maxHp: 180, def: 16, block: 10 },
    icon: '💍',
    description: 'แหวนทับทิมล้อมกรอบดำ ช่วยเสริมความทนทานสำหรับการยืนแลกแถวหน้า',
  },

  // --- Set 12: Storm Garuda (Rank SS - Speed Assassin / Ult Rush) ---
  acc_bracelet_garuda: {
    defId: 'acc_bracelet_garuda',
    name: 'ปลอกแขนปีกอัสนีการูด้า',
    slotType: 'bracelet',
    rarity: 'SS',
    setId: 'storm_garuda',
    baseStats: { atk: 48, spd: 18, armorBreak: 12 },
    icon: '🦾',
    description: 'ปลอกแขนขนทองประจุสายฟ้าพญาครุฑ พุ่งทะยานเปิดฉากได้ไวกว่าทุกสรรพสิ่ง',
  },
  acc_necklace_garuda: {
    defId: 'acc_necklace_garuda',
    name: 'สร้อยหัวใจพายุครุฑา',
    slotType: 'necklace',
    rarity: 'SS',
    setId: 'storm_garuda',
    baseStats: { maxHp: 320, spd: 16, maxSp: 25 },
    icon: '📿',
    description: 'สร้อยอัญมณีสายฟ้ากลางพายุ ชาร์จพลังวิญญาณและท่าไม้ตายให้พร้อมตั้งแต่เปิดศึก',
  },
  acc_ring_garuda_1: {
    defId: 'acc_ring_garuda_1',
    name: 'แหวนกรงเล็บสายฟ้าฟาด',
    slotType: 'ring',
    rarity: 'SS',
    setId: 'storm_garuda',
    baseStats: { spd: 24, cri: 16, hit: 18 },
    icon: '💍',
    description: 'แหวนกรงเล็บทองคำเปล่งประกายอสนีบาต มอบความเร็วและอัตราคริติคอลขั้นสูงสุด',
  },
  acc_ring_garuda_2: {
    defId: 'acc_ring_garuda_2',
    name: 'แหวนพายุหวนคืน',
    slotType: 'ring',
    rarity: 'SS',
    setId: 'storm_garuda',
    baseStats: { spd: 18, flee: 22, criDmg: 25 },
    icon: '💍',
    description: 'แหวนลมกรดศักดิ์สิทธิ์ พลิ้วไหวหลบหลีกคมดาบพร้อมสวนกลับอย่างรุนแรง',
  },

  // --- Set 13: Immortal Phoenix (Rank SS - Legendary Support / Revive) ---
  acc_bracelet_phoenix: {
    defId: 'acc_bracelet_phoenix',
    name: 'กำไลขนเพลิงอมตะฟีนิกซ์',
    slotType: 'bracelet',
    rarity: 'SS',
    setId: 'immortal_phoenix',
    baseStats: { maxSp: 35, def: 28, atk: 24 },
    icon: '🦾',
    description: 'กำไลทองประดับขนเพลิงวิหคอมตะ แผ่ไออุ่นเยียวยาบาดแผลให้ทั้งกองทัพ',
  },
  acc_necklace_phoenix: {
    defId: 'acc_necklace_phoenix',
    name: 'สร้อยน้ำตาฟีนิกซ์สุริยัน',
    slotType: 'necklace',
    rarity: 'SS',
    setId: 'immortal_phoenix',
    baseStats: { maxHp: 460, maxSp: 45, def: 30 },
    icon: '📿',
    description: 'สร้อยผลึกน้ำตาฟีนิกซ์สีทองแดง เก็บกักปาฏิหาริย์แห่งการคืนชีพจากเถ้าถ่าน',
  },
  acc_ring_phoenix_1: {
    defId: 'acc_ring_phoenix_1',
    name: 'แหวนเปลวสุริยันเยียวยา',
    slotType: 'ring',
    rarity: 'SS',
    setId: 'immortal_phoenix',
    baseStats: { spd: 16, maxSp: 25, def: 22 },
    icon: '💍',
    description: 'แหวนเพลิงทองบริสุทธิ์ เร่งความเร็วในการฟื้นฟูและชำระล้างคำสาป',
  },
  acc_ring_phoenix_2: {
    defId: 'acc_ring_phoenix_2',
    name: 'แหวนเถ้าถ่านนิรันดร์',
    slotType: 'ring',
    rarity: 'SS',
    setId: 'immortal_phoenix',
    baseStats: { maxHp: 280, block: 18, flee: 14 },
    icon: '💍',
    description: 'แหวนขนนกเพลิงพันรอบอัญมณีสีส้มทอง ปกป้องผู้สวมใส่จนกว่าจะถึงยามคืนชีพ',
  },

  // --- Set 14: Tartarus Thorn (Rank SS - Counter / Reflect Tank) ---
  acc_bracelet_thorn: {
    defId: 'acc_bracelet_thorn',
    name: 'ปลอกแขนหนามออบซิเดียน',
    slotType: 'bracelet',
    rarity: 'SS',
    setId: 'tartarus_thorn',
    baseStats: { def: 38, block: 22, atk: 28 },
    icon: '🦾',
    description: 'ปลอกแขนหนามหินภูเขาไฟจากขุมนรกทาร์ทารัส ทิ่มแทงทุกคมเขี้ยวที่กล้าฟาดฟันเข้ามา',
  },
  acc_necklace_thorn: {
    defId: 'acc_necklace_thorn',
    name: 'สร้อยโซ่ตรวนทาร์ทารัส',
    slotType: 'necklace',
    rarity: 'SS',
    setId: 'tartarus_thorn',
    baseStats: { maxHp: 500, def: 48, maxSp: 20 },
    icon: '📿',
    description: 'สร้อยโซ่เหล็กดำฝังแก่นหินลาวา เปลี่ยนแรงปะทะให้กลายเป็นพลังงานย้อนกลับ',
  },
  acc_ring_thorn_1: {
    defId: 'acc_ring_thorn_1',
    name: 'แหวนเข็มศิลาสะท้อนกลับ',
    slotType: 'ring',
    rarity: 'SS',
    setId: 'tartarus_thorn',
    baseStats: { def: 32, block: 18, hit: 12 },
    icon: '💍',
    description: 'แหวนหนามเหล็กไหลแห่งยมโลก เพิ่มพลังปัดป้องและสะท้อนแรงกระแทก',
  },
  acc_ring_thorn_2: {
    defId: 'acc_ring_thorn_2',
    name: 'แหวนแก่นอเวจีปะทุ',
    slotType: 'ring',
    rarity: 'SS',
    setId: 'tartarus_thorn',
    baseStats: { maxHp: 320, def: 34, block: 12 },
    icon: '💍',
    description: 'แหวนออบซิเดียนเรืองแสงสีแดงเพลิง ยิ่งรับแรงปะทะยิ่งปลุกพลังตอบโต้',
  },
};

// ============================================================================
// 3. ฟังก์ชันคำนวณสเตตัสและการทำงาน (Core Equipment Functions)
// ============================================================================

/**
 * คำนวณสเตตัสรวมของเครื่องประดับ 1 ชิ้นหลังคิด Enhance และ Enchant
 * ตัวคูณ Enhance: แต่ละเลเวล (+1 ถึง +12) เพิ่มค่าสเตตัสหลักชิ้นละ +8% ของสเตตัสฐาน
 */
export function getAccessoryTotalStats(item: AccessoryItem): AccessoryStats {
  const result: AccessoryStats = {};
  const enhanceMult = 1 + (Math.max(0, item.enhanceLevel || 0) * 0.08);

  // 1. คิดสเตตัสหลักพื้นฐาน x ตัวคูณ Enhance
  if (item.baseStats) {
    for (const [k, v] of Object.entries(item.baseStats)) {
      if (typeof v === 'number') {
        const key = k as AccessoryNumericStatKey;
        result[key] = Math.round(v * enhanceMult);
      }
    }
  }

  // 2. บวกค่าสเตตัสรองจาก Enchant (Affixes) และเก็บตัวคูณเพิ่ม/ลดดาเมจตามเผ่าและขนาด
  if (Array.isArray(item.enchants)) {
    for (const af of item.enchants) {
      if (!af || typeof af.value !== 'number') continue;

      if (af.statKey === 'bonusDmgAgainstTribe' && af.tribeTarget) {
        if (!result.tribeDamageBonus) result.tribeDamageBonus = {};
        result.tribeDamageBonus[af.tribeTarget] = (result.tribeDamageBonus[af.tribeTarget] || 0) + af.value;
        continue;
      }
      if (af.statKey === 'dmgRedFromTribe' && af.tribeTarget) {
        if (!result.tribeDamageReduction) result.tribeDamageReduction = {};
        result.tribeDamageReduction[af.tribeTarget] = (result.tribeDamageReduction[af.tribeTarget] || 0) + af.value;
        continue;
      }
      if (af.statKey === 'bonusDmgAgainstSize' && af.sizeTarget) {
        if (!result.sizeDamageBonus) result.sizeDamageBonus = {};
        result.sizeDamageBonus[af.sizeTarget] = (result.sizeDamageBonus[af.sizeTarget] || 0) + af.value;
        continue;
      }
      if (af.statKey === 'dmgRedFromSize' && af.sizeTarget) {
        if (!result.sizeDamageReduction) result.sizeDamageReduction = {};
        result.sizeDamageReduction[af.sizeTarget] = (result.sizeDamageReduction[af.sizeTarget] || 0) + af.value;
        continue;
      }
      if (af.statKey === 'bonusSkillChanceElement' && af.elementTarget) {
        if (!result.elementSkillProcBonus) result.elementSkillProcBonus = {};
        result.elementSkillProcBonus[af.elementTarget] = (result.elementSkillProcBonus[af.elementTarget] || 0) + af.value;
        if (typeof af.sameElementBonus === 'number' && af.sameElementBonus > 0 && af.elementTarget !== 'neutral') {
          if (!result.elementSameWearerSkillProcBonus) result.elementSameWearerSkillProcBonus = {};
          result.elementSameWearerSkillProcBonus[af.elementTarget] =
            (result.elementSameWearerSkillProcBonus[af.elementTarget] || 0) + af.sameElementBonus;
        }
        continue;
      }
      if (af.statKey === 'bonusDmgElement' && af.elementTarget) {
        if (!result.elementDamageBonus) result.elementDamageBonus = {};
        result.elementDamageBonus[af.elementTarget] = (result.elementDamageBonus[af.elementTarget] || 0) + af.value;
        continue;
      }
      if (af.statKey === 'dmgRedElement' && af.elementTarget) {
        if (!result.elementDamageReduction) result.elementDamageReduction = {};
        result.elementDamageReduction[af.elementTarget] = (result.elementDamageReduction[af.elementTarget] || 0) + af.value;
        continue;
      }

      // หากมีเงื่อนไขขนาด/เผ่า/ธาตุผู้สวมใส่ จะไม่ถูกบวกเป็น flat numeric stat ทั่วไป
      if (af.sizeTarget || af.tribeTarget || af.elementTarget) continue;

      // หากเป็นค่าสเตตัสทั่วไปใน AccessoryStats
      const statKey = isAccessoryStatKey(af.statKey);
      if (statKey) {
        result[statKey] = (result[statKey] || 0) + af.value;
      }
    }
  }

  return result;
}

/** ตรวจสอบว่าเป็น key ของ AccessoryNumericStatKey หรือไม่ */
function isAccessoryStatKey(key: string): AccessoryNumericStatKey | false {
  const validKeys: Array<AccessoryNumericStatKey> = [
    'maxHp', 'maxSp', 'atk', 'def', 'spd', 'hit', 'flee', 'cri', 'criDmg', 'armorBreak', 'block'
  ];
  return validKeys.includes(key as any) ? (key as AccessoryNumericStatKey) : false;
}

function mergePctMap<K extends string>(
  a?: Partial<Record<K, number>>,
  b?: Partial<Record<K, number>>
): Partial<Record<K, number>> | undefined {
  if (!a && !b) return undefined;
  const out: Partial<Record<K, number>> = {};
  if (a) {
    for (const [k, v] of Object.entries(a)) {
      if (typeof v === 'number') out[k as K] = (out[k as K] || 0) + v;
    }
  }
  if (b) {
    for (const [k, v] of Object.entries(b)) {
      if (typeof v === 'number') out[k as K] = (out[k as K] || 0) + v;
    }
  }
  return out;
}

/**
 * รวมสเตตัสสองก้อนเข้าด้วยกัน
 */
export function combineAccessoryStats(target: AccessoryStats, source: AccessoryStats): AccessoryStats {
  const combined: AccessoryStats = { ...target };
  for (const [k, v] of Object.entries(source)) {
    if (typeof v === 'number') {
      const key = k as AccessoryNumericStatKey;
      combined[key] = (combined[key] || 0) + v;
    }
  }
  if (source.activeSet2pc || target.activeSet2pc) {
    combined.activeSet2pc = Array.from(new Set([...(target.activeSet2pc || []), ...(source.activeSet2pc || [])]));
  }
  if (source.activeSet4pc || target.activeSet4pc) {
    combined.activeSet4pc = Array.from(new Set([...(target.activeSet4pc || []), ...(source.activeSet4pc || [])]));
  }
  const tribeBonus = mergePctMap(target.tribeDamageBonus, source.tribeDamageBonus);
  if (tribeBonus) combined.tribeDamageBonus = tribeBonus;
  const tribeRed = mergePctMap(target.tribeDamageReduction, source.tribeDamageReduction);
  if (tribeRed) combined.tribeDamageReduction = tribeRed;
  const sizeBonus = mergePctMap(target.sizeDamageBonus, source.sizeDamageBonus);
  if (sizeBonus) combined.sizeDamageBonus = sizeBonus;
  const sizeRed = mergePctMap(target.sizeDamageReduction, source.sizeDamageReduction);
  if (sizeRed) combined.sizeDamageReduction = sizeRed;
  const elemSkill = mergePctMap(target.elementSkillProcBonus, source.elementSkillProcBonus);
  if (elemSkill) combined.elementSkillProcBonus = elemSkill;
  const elemSameWearerSkill = mergePctMap(target.elementSameWearerSkillProcBonus, source.elementSameWearerSkillProcBonus);
  if (elemSameWearerSkill) combined.elementSameWearerSkillProcBonus = elemSameWearerSkill;
  const elemDmgBonus = mergePctMap(target.elementDamageBonus, source.elementDamageBonus);
  if (elemDmgBonus) combined.elementDamageBonus = elemDmgBonus;
  const elemDmgRed = mergePctMap(target.elementDamageReduction, source.elementDamageReduction);
  if (elemDmgRed) combined.elementDamageReduction = elemDmgRed;
  return combined;
}

/**
 * ดึงรายการเครื่องประดับที่ฮีโร่สวมใส่อยู่ครบทั้ง 4 ช่อง
 */
export function getHeroEquippedAccessories(
  heroId: string,
  save?: PlayerSaveData
): Record<AccessorySlot, AccessoryItem | null> {
  const result: Record<AccessorySlot, AccessoryItem | null> = {
    bracelet: null,
    necklace: null,
    ring_left: null,
    ring_right: null,
  };

  if (!save || !save.ownedHeroes || !save.ownedHeroes[heroId]) {
    return result;
  }

  const eq = save.ownedHeroes[heroId].equippedAccessories || {};
  const accInventory = save.inventory.accessories || {};

  if (eq.bracelet && accInventory[eq.bracelet]) {
    result.bracelet = accInventory[eq.bracelet];
  }
  if (eq.necklace && accInventory[eq.necklace]) {
    result.necklace = accInventory[eq.necklace];
  }
  if (eq.ring_left && accInventory[eq.ring_left]) {
    result.ring_left = accInventory[eq.ring_left];
  }
  if (eq.ring_right && accInventory[eq.ring_right]) {
    result.ring_right = accInventory[eq.ring_right];
  }

  return result;
}

/**
 * คำนวณเซ็ตโบนัสที่เปิดใช้งานจากการสวมใส่เครื่องประดับของฮีโร่
 */
export function computeActiveSetBonuses(
  heroEquipped: Record<AccessorySlot, AccessoryItem | null>
): Array<{ setConfig: SetBonusConfig; piecesCount: number; active2pc: boolean; active4pc: boolean }> {
  const counts: Record<string, number> = {};

  for (const slot of Object.values(heroEquipped)) {
    if (slot && slot.setId) {
      counts[slot.setId] = (counts[slot.setId] || 0) + 1;
    }
  }

  const activeSets: Array<{ setConfig: SetBonusConfig; piecesCount: number; active2pc: boolean; active4pc: boolean }> = [];

  for (const [setId, count] of Object.entries(counts)) {
    const setCfg = ACCESSORY_SETS[setId];
    if (setCfg && count >= 2) {
      activeSets.push({
        setConfig: setCfg,
        piecesCount: count,
        active2pc: count >= 2,
        active4pc: count >= 4,
      });
    }
  }

  return activeSets;
}

/**
 * คำนวณสเตตัสสุทธิทั้งหมดที่ฮีโร่ได้รับจากเครื่องประดับ (รวมทั้ง 4 ชิ้น + เซ็ตโบนัส)
 */
export function computeHeroEquippedAccessoryStats(
  heroId: string,
  save?: PlayerSaveData
): AccessoryStats {
  if (!save) return {};

  const equipped = getHeroEquippedAccessories(heroId, save);
  let totalStats: AccessoryStats = {};

  // 1. รวมสเตตัสจากเครื่องประดับทีละชิ้น
  const heroMeta = (heroesData.heroes as Array<{ id: string; size?: AnimalSize }>).find(h => h.id === heroId);
  const heroSize = heroMeta?.size || 'M';

  for (const item of Object.values(equipped)) {
    if (item) {
      const itemStats = getAccessoryTotalStats(item);
      totalStats = combineAccessoryStats(totalStats, itemStats);

      // โบนัสสเตตัสพิเศษเจาะจงขนาดสัตว์เลี้ยง (เช่น Nimble Agility เมื่อเป็นตัวเล็ก S, Gigantic Might เมื่อเป็นตัวใหญ่ L)
      if (Array.isArray(item.enchants)) {
        for (const af of item.enchants) {
          if (af && af.sizeTarget && af.sizeTarget === heroSize) {
            const statKey = isAccessoryStatKey(af.statKey);
            if (statKey) {
              totalStats[statKey] = (totalStats[statKey] || 0) + af.value;
            }
            if (af.secondaryStatKey && af.secondaryValue) {
              const secKey = isAccessoryStatKey(af.secondaryStatKey);
              if (secKey) {
                totalStats[secKey] = (totalStats[secKey] || 0) + af.secondaryValue;
              }
            }
          }
        }
      }
    }
  }

  // 2. คำนวณเซ็ตโบนัส (2 ชิ้น และ 4 ชิ้น)
  const activeSets = computeActiveSetBonuses(equipped);
  for (const setInfo of activeSets) {
    if (setInfo.active2pc && setInfo.setConfig.stats2pc) {
      totalStats = combineAccessoryStats(totalStats, setInfo.setConfig.stats2pc);
      if (!totalStats.activeSet2pc) totalStats.activeSet2pc = [];
      if (!totalStats.activeSet2pc.includes(setInfo.setConfig.setId)) {
        totalStats.activeSet2pc.push(setInfo.setConfig.setId);
      }
    }
    if (setInfo.active4pc && setInfo.setConfig.stats4pc) {
      totalStats = combineAccessoryStats(totalStats, setInfo.setConfig.stats4pc);
      if (!totalStats.activeSet4pc) totalStats.activeSet4pc = [];
      if (!totalStats.activeSet4pc.includes(setInfo.setConfig.setId)) {
        totalStats.activeSet4pc.push(setInfo.setConfig.setId);
      }
    }
  }

  // 3. บังคับใช้เพดานตัวคูณเผ่าและขนาดป้องกันค่าเฟ้อ (Hard Caps)
  if (totalStats.tribeDamageBonus) {
    for (const k of Object.keys(totalStats.tribeDamageBonus) as AnimalTribe[]) {
      totalStats.tribeDamageBonus[k] = Math.min(TRIBE_DMG_BONUS_CAP_PCT, Math.max(0, totalStats.tribeDamageBonus[k] || 0));
    }
  }
  if (totalStats.tribeDamageReduction) {
    for (const k of Object.keys(totalStats.tribeDamageReduction) as AnimalTribe[]) {
      totalStats.tribeDamageReduction[k] = Math.min(TRIBE_DMG_RED_CAP_PCT, Math.max(0, totalStats.tribeDamageReduction[k] || 0));
    }
  }
  if (totalStats.sizeDamageBonus) {
    for (const k of Object.keys(totalStats.sizeDamageBonus) as AnimalSize[]) {
      totalStats.sizeDamageBonus[k] = Math.min(SIZE_DMG_BONUS_CAP_PCT, Math.max(0, totalStats.sizeDamageBonus[k] || 0));
    }
  }
  if (totalStats.sizeDamageReduction) {
    for (const k of Object.keys(totalStats.sizeDamageReduction) as AnimalSize[]) {
      totalStats.sizeDamageReduction[k] = Math.min(SIZE_DMG_RED_CAP_PCT, Math.max(0, totalStats.sizeDamageReduction[k] || 0));
    }
  }
  if (totalStats.elementSkillProcBonus) {
    for (const k of Object.keys(totalStats.elementSkillProcBonus)) {
      totalStats.elementSkillProcBonus[k] = Math.min(ELEMENT_SKILL_CHANCE_CAP_PCT, Math.max(0, totalStats.elementSkillProcBonus[k] || 0));
    }
  }
  if (totalStats.elementSameWearerSkillProcBonus) {
    for (const k of Object.keys(totalStats.elementSameWearerSkillProcBonus)) {
      totalStats.elementSameWearerSkillProcBonus[k] = Math.min(
        ELEMENT_SAME_WEARER_SKILL_CHANCE_CAP_PCT,
        Math.max(0, totalStats.elementSameWearerSkillProcBonus[k] || 0)
      );
    }
  }
  if (totalStats.elementDamageBonus) {
    for (const k of Object.keys(totalStats.elementDamageBonus)) {
      totalStats.elementDamageBonus[k] = Math.min(ELEMENT_DMG_BONUS_CAP_PCT, Math.max(0, totalStats.elementDamageBonus[k] || 0));
    }
  }
  if (totalStats.elementDamageReduction) {
    for (const k of Object.keys(totalStats.elementDamageReduction)) {
      totalStats.elementDamageReduction[k] = Math.min(ELEMENT_DMG_RED_CAP_PCT, Math.max(0, totalStats.elementDamageReduction[k] || 0));
    }
  }

  return totalStats;
}

/**
 * คำนวณตัวคูณการโจมตีหรือลดดาเมจตามขนาดสัตว์เลี้ยงที่ได้จาก Enchant Affixes
 */
export function computeHeroSizeEnchantModifiers(
  heroId: string,
  targetSize: AnimalSize = 'M',
  save?: PlayerSaveData
): { bonusDmgMultiplier: number; damageReductionMultiplier: number } {
  let bonusDmg = 0;
  let dmgRed = 0;

  if (!save) return { bonusDmgMultiplier: 1.0, damageReductionMultiplier: 1.0 };

  const equipped = getHeroEquippedAccessories(heroId, save);
  for (const item of Object.values(equipped)) {
    if (!item || !Array.isArray(item.enchants)) continue;
    for (const af of item.enchants) {
      if (af.statKey === 'bonusDmgAgainstSize' && af.sizeTarget === targetSize) {
        bonusDmg += af.value;
      }
      if (af.statKey === 'dmgRedFromSize' && af.sizeTarget === targetSize) {
        dmgRed += af.value;
      }
    }
  }

  const cappedBonus = Math.min(SIZE_DMG_BONUS_CAP_PCT, Math.max(0, bonusDmg));
  const cappedRed = Math.min(SIZE_DMG_RED_CAP_PCT, Math.max(0, dmgRed));

  return {
    bonusDmgMultiplier: 1.0 + cappedBonus / 100,
    damageReductionMultiplier: Math.max(0.1, 1.0 - cappedRed / 100),
  };
}

/**
 * คำนวณตัวคูณการโจมตีหรือลดดาเมจตามเผ่าสัตว์เลี้ยงที่ได้จาก Enchant Affixes
 */
export function computeHeroTribeEnchantModifiers(
  heroId: string,
  targetTribe: AnimalTribe = 'beast',
  save?: PlayerSaveData
): { bonusDmgPct: number; dmgRedPct: number; bonusDmgMultiplier: number; damageReductionMultiplier: number } {
  if (!save) {
    return { bonusDmgPct: 0, dmgRedPct: 0, bonusDmgMultiplier: 1.0, damageReductionMultiplier: 1.0 };
  }

  const stats = computeHeroEquippedAccessoryStats(heroId, save);
  const bonusDmgPct = Math.min(TRIBE_DMG_BONUS_CAP_PCT, Math.max(0, stats.tribeDamageBonus?.[targetTribe] || 0));
  const dmgRedPct = Math.min(TRIBE_DMG_RED_CAP_PCT, Math.max(0, stats.tribeDamageReduction?.[targetTribe] || 0));

  return {
    bonusDmgPct,
    dmgRedPct,
    bonusDmgMultiplier: 1.0 + bonusDmgPct / 100,
    damageReductionMultiplier: Math.max(0.1, 1.0 - dmgRedPct / 100),
  };
}

/**
 * คำนวณตัวคูณดาเมจสุทธิระหว่างผู้โจมตีและผู้ป้องกันจาก AccessoryStats (ใช้ร่วมกันทั้ง 1v1, 2v2 และพรีวิว)
 */
export function computeEquipmentSkillProcBonus(
  accessoryStats: AccessoryStats | null | undefined,
  skillElement: string | undefined,
  wearerElement?: string
): number {
  if (!accessoryStats || !skillElement) return 0;
  const basePct = Math.min(
    ELEMENT_SKILL_CHANCE_CAP_PCT,
    Math.max(0, accessoryStats.elementSkillProcBonus?.[skillElement] || 0)
  );
  const isSameWearerElem = Boolean(wearerElement && skillElement !== 'neutral' && wearerElement === skillElement);
  const sameWearerPct = isSameWearerElem
    ? Math.min(
        ELEMENT_SAME_WEARER_SKILL_CHANCE_CAP_PCT,
        Math.max(0, accessoryStats.elementSameWearerSkillProcBonus?.[skillElement] || 0)
      )
    : 0;
  const totalPct = Math.min(ELEMENT_SKILL_CHANCE_TOTAL_CAP_PCT, basePct + sameWearerPct);
  return totalPct / 100;
}

export function computeEquipmentCombatModifiers(
  attackerStats: AccessoryStats | null | undefined,
  defenderTribe: AnimalTribe | undefined,
  defenderSize: AnimalSize | undefined,
  defenderStats: AccessoryStats | null | undefined,
  attackerTribe: AnimalTribe | undefined,
  attackerSize: AnimalSize | undefined,
  attackElement?: string
): {
  damageMultiplier: number;
  tribeBonusPct: number;
  tribeReductionPct: number;
  sizeBonusPct: number;
  sizeReductionPct: number;
  elementBonusPct: number;
  elementReductionPct: number;
  notes: string[];
} {
  const defTribe = defenderTribe || 'beast';
  const defSize = defenderSize || 'M';
  const attTribe = attackerTribe || 'beast';
  const attSize = attackerSize || 'M';
  const isElementalHit = Boolean(attackElement && attackElement !== 'neutral');

  const tribeBonusPct = Math.min(TRIBE_DMG_BONUS_CAP_PCT, Math.max(0, attackerStats?.tribeDamageBonus?.[defTribe] || 0));
  const sizeBonusPct = Math.min(SIZE_DMG_BONUS_CAP_PCT, Math.max(0, attackerStats?.sizeDamageBonus?.[defSize] || 0));
  const tribeReductionPct = Math.min(TRIBE_DMG_RED_CAP_PCT, Math.max(0, defenderStats?.tribeDamageReduction?.[attTribe] || 0));
  const sizeReductionPct = Math.min(SIZE_DMG_RED_CAP_PCT, Math.max(0, defenderStats?.sizeDamageReduction?.[attSize] || 0));

  const elementBonusPct = isElementalHit && attackElement
    ? Math.min(ELEMENT_DMG_BONUS_CAP_PCT, Math.max(0, attackerStats?.elementDamageBonus?.[attackElement] || 0))
    : 0;
  const elementReductionPct = isElementalHit && attackElement
    ? Math.min(ELEMENT_DMG_RED_CAP_PCT, Math.max(0, defenderStats?.elementDamageReduction?.[attackElement] || 0))
    : 0;

  const offMult = (1 + tribeBonusPct / 100) * (1 + sizeBonusPct / 100) * (1 + elementBonusPct / 100);
  const defMult = Math.max(
    0.1,
    (1 - tribeReductionPct / 100) * (1 - sizeReductionPct / 100) * (1 - elementReductionPct / 100)
  );
  const notes: string[] = [];

  if (tribeBonusPct > 0) {
    const info = getTribeInfo(defTribe);
    notes.push(`${info.icon} มนตราตีเผ่า${info.shortName} +${tribeBonusPct}% DMG`);
  }
  if (sizeBonusPct > 0) {
    notes.push(`⚔️ มนตราตีสัตว์ขนาด ${defSize} +${sizeBonusPct}% DMG`);
  }
  if (elementBonusPct > 0 && attackElement) {
    const elInfo = ELEMENTAL_THAI_NAMES[attackElement] || { name: attackElement, icon: '✨' };
    notes.push(`${elInfo.icon} มนตราเสริมดาเมจ${elInfo.name} +${elementBonusPct}% DMG`);
  }
  if (tribeReductionPct > 0) {
    const info = getTribeInfo(attTribe);
    notes.push(`${info.icon} มนตรากันเผ่า${info.shortName} -${tribeReductionPct}% DMG`);
  }
  if (sizeReductionPct > 0) {
    notes.push(`🛡️ มนตรากันสัตว์ขนาด ${attSize} -${sizeReductionPct}% DMG`);
  }
  if (elementReductionPct > 0 && attackElement) {
    const elInfo = ELEMENTAL_THAI_NAMES[attackElement] || { name: attackElement, icon: '🛡️' };
    notes.push(`${elInfo.icon} มนตราต้าน${elInfo.name} -${elementReductionPct}% DMG`);
  }

  return {
    damageMultiplier: offMult * defMult,
    tribeBonusPct,
    tribeReductionPct,
    sizeBonusPct,
    sizeReductionPct,
    elementBonusPct,
    elementReductionPct,
    notes,
  };
}

/**
 * สร้างอินสแตนซ์เครื่องประดับใหม่จากแม่แบบ (Template)
 */
export function createAccessoryInstance(
  templateIdOrTemplate: string | AccessoryTemplate,
  customEnhance = 0,
  customEnchants: EnchantAffix[] = []
): AccessoryItem {
  const tpl = typeof templateIdOrTemplate === 'string'
    ? ACCESSORY_TEMPLATES[templateIdOrTemplate]
    : templateIdOrTemplate;

  if (!tpl) {
    throw new Error(`ไม่พบแม่แบบเครื่องประดับ: ${templateIdOrTemplate}`);
  }

  const timestamp = Date.now();
  const randSuffix = Math.floor(Math.random() * 9000 + 1000);
  const instanceId = `acc_${tpl.defId}_${timestamp}_${randSuffix}`;

  return {
    instanceId,
    defId: tpl.defId,
    name: tpl.name,
    slotType: tpl.slotType,
    rarity: tpl.rarity,
    enhanceLevel: Math.max(0, Math.min(12, customEnhance)),
    baseStats: { ...tpl.baseStats },
    enchants: [...customEnchants],
    setId: tpl.setId,
    icon: tpl.icon,
    description: tpl.description,
    createdAt: timestamp,
  };
}

// ============================================================================
// 4. คลาสผู้จัดการอุปกรณ์ (EquipmentManager Singleton)
// ============================================================================
export interface HeroEmptySlotAlertInfo {
  totalEmptySlots: number;
  equippableSlots: AccessorySlot[];
  freeCountBySlot: Record<AccessorySlot, number>;
  fillableSlotCount: number;
}

export class EquipmentManager {
  private static instance: EquipmentManager;

  public static getInstance(): EquipmentManager {
    if (!EquipmentManager.instance) {
      EquipmentManager.instance = new EquipmentManager();
    }
    return EquipmentManager.instance;
  }

  public getTemplate(defId: string): AccessoryTemplate | undefined {
    return ACCESSORY_TEMPLATES[defId];
  }

  public getAllTemplates(): AccessoryTemplate[] {
    return Object.values(ACCESSORY_TEMPLATES);
  }

  public getSetBonus(setId: string): SetBonusConfig | undefined {
    return ACCESSORY_SETS[setId];
  }

  public getAllSetBonuses(): SetBonusConfig[] {
    return Object.values(ACCESSORY_SETS);
  }

  public createItem(defId: string, enhanceLevel = 0, enchants: EnchantAffix[] = []): AccessoryItem {
    return createAccessoryInstance(defId, enhanceLevel, enchants);
  }

  public getHeroEquipped(heroId: string, save?: PlayerSaveData): Record<AccessorySlot, AccessoryItem | null> {
    return getHeroEquippedAccessories(heroId, save);
  }

  public getHeroEquippedStats(heroId: string, save?: PlayerSaveData): AccessoryStats {
    return computeHeroEquippedAccessoryStats(heroId, save);
  }

  public getHeroSizeModifiers(heroId: string, targetSize: AnimalSize, save?: PlayerSaveData) {
    return computeHeroSizeEnchantModifiers(heroId, targetSize, save);
  }

  public getHeroTribeModifiers(heroId: string, targetTribe: AnimalTribe, save?: PlayerSaveData) {
    return computeHeroTribeEnchantModifiers(heroId, targetTribe, save);
  }

  /**
   * ตรวจสอบว่าช่องสวมใส่และประเภทเครื่องประดับเข้ากันได้หรือไม่
   */
  public isValidSlotForType(slot: AccessorySlot, type: AccessoryType): boolean {
    if (slot === 'bracelet') return type === 'bracelet';
    if (slot === 'necklace') return type === 'necklace';
    if (slot === 'ring_left' || slot === 'ring_right') return type === 'ring';
    return false;
  }

  /**
   * สวมใส่เครื่องประดับลงช่องของฮีโร่
   */
  public equip(
    heroId: string,
    slot: AccessorySlot,
    instanceId: string,
    save: PlayerSaveData
  ): { success: boolean; message: string } {
    if (!save.ownedHeroes[heroId]) {
      return { success: false, message: 'ไม่พบสัตว์เลี้ยงตัวนี้ในคลัง' };
    }

    const item = save.inventory.accessories?.[instanceId];
    if (!item) {
      return { success: false, message: 'ไม่พบเครื่องประดับชิ้นนี้ในคลัง' };
    }

    if (!this.isValidSlotForType(slot, item.slotType)) {
      return { success: false, message: `ไม่สามารถสวมใส่ ${item.name} ในช่อง ${slot} ได้ (ประเภทไม่ตรง)` };
    }

    const hero = save.ownedHeroes[heroId];
    if (!hero.equippedAccessories) {
      hero.equippedAccessories = {};
    }

    // หากมีสัตว์ตัวอื่นสวมใส่อยู่ ให้ปลดออกจากสัตว์ตัวนั้นก่อน (No-Friction Swap)
    for (const otherHeroId in save.ownedHeroes) {
      const otherHero = save.ownedHeroes[otherHeroId];
      if (otherHero && otherHero.equippedAccessories) {
        for (const s of ['bracelet', 'necklace', 'ring_left', 'ring_right'] as AccessorySlot[]) {
          if (otherHero.equippedAccessories[s] === instanceId) {
            delete otherHero.equippedAccessories[s];
          }
        }
      }
    }

    hero.equippedAccessories[slot] = instanceId;
    return { success: true, message: `สวมใส่ ${item.name} เรียบร้อยแล้ว` };
  }

  /**
   * ถอดเครื่องประดับออกจากช่องของฮีโร่
   */
  public unequip(
    heroId: string,
    slot: AccessorySlot,
    save: PlayerSaveData
  ): { success: boolean; message: string } {
    if (!save.ownedHeroes[heroId]) {
      return { success: false, message: 'ไม่พบสัตว์เลี้ยงตัวนี้ในคลัง' };
    }

    const hero = save.ownedHeroes[heroId];
    if (!hero.equippedAccessories || !hero.equippedAccessories[slot]) {
      return { success: false, message: 'ไม่มีเครื่องประดับสวมใส่อยู่ในช่องนี้' };
    }

    delete hero.equippedAccessories[slot];
    return { success: true, message: 'ถอดเครื่องประดับเรียบร้อยแล้ว' };
  }

  /**
   * ถอดเครื่องประดับทั้งหมดทุกช่องออกจากสัตว์เลี้ยง
   */
  public unequipAll(
    heroId: string,
    save: PlayerSaveData
  ): { success: boolean; unequippedCount: number; message: string } {
    if (!save.ownedHeroes[heroId]) {
      return { success: false, unequippedCount: 0, message: 'ไม่พบสัตว์เลี้ยงตัวนี้ในคลัง' };
    }
    const hero = save.ownedHeroes[heroId];
    if (!hero.equippedAccessories) {
      return { success: true, unequippedCount: 0, message: 'ไม่มีเครื่องประดับที่สวมใส่อยู่' };
    }
    let count = 0;
    const slots: AccessorySlot[] = ['bracelet', 'necklace', 'ring_left', 'ring_right'];
    for (const slot of slots) {
      if (hero.equippedAccessories[slot]) {
        delete hero.equippedAccessories[slot];
        count++;
      }
    }
    return {
      success: true,
      unequippedCount: count,
      message: count > 0 ? `ถอดเครื่องประดับทั้งหมด ${count} ชิ้นเรียบร้อยแล้ว` : 'ไม่มีเครื่องประดับที่สวมใส่อยู่',
    };
  }

  /**
   * สลับแหวนซ้ายและขวา
   */
  public swapRings(
    heroId: string,
    save: PlayerSaveData
  ): { success: boolean; message: string } {
    if (!save.ownedHeroes[heroId]) {
      return { success: false, message: 'ไม่พบสัตว์เลี้ยงตัวนี้ในคลัง' };
    }
    const hero = save.ownedHeroes[heroId];
    if (!hero.equippedAccessories) {
      hero.equippedAccessories = {};
    }
    const left = hero.equippedAccessories.ring_left;
    const right = hero.equippedAccessories.ring_right;

    if (!left && !right) {
      return { success: false, message: 'ไม่มีแหวนในช่องซ้ายหรือขวาให้สลับ' };
    }

    if (left) hero.equippedAccessories.ring_right = left;
    else delete hero.equippedAccessories.ring_right;

    if (right) hero.equippedAccessories.ring_left = right;
    else delete hero.equippedAccessories.ring_left;

    return { success: true, message: 'สลับแหวนซ้าย-ขวาเรียบร้อยแล้ว' };
  }

  /**
   * สลับเซ็ตเครื่องประดับทั้งหมดระหว่างฮีโร่สองตัว (Zero-Friction Loadout Swap)
   * ไม่มีค่าใช้จ่าย (0 Gold, 0 Crystals)
   */
  public swapHeroLoadouts(
    heroAId: string,
    heroBId: string,
    save: PlayerSaveData
  ): { success: boolean; heroACount: number; heroBCount: number; message: string } {
    if (!save.ownedHeroes[heroAId] || !save.ownedHeroes[heroBId]) {
      return { success: false, heroACount: 0, heroBCount: 0, message: 'ไม่พบสัตว์เลี้ยงตัวใดตัวหนึ่งในคลัง' };
    }
    if (heroAId === heroBId) {
      return { success: false, heroACount: 0, heroBCount: 0, message: 'ไม่สามารถสลับอุปกรณ์กับตัวเองได้' };
    }

    const heroA = save.ownedHeroes[heroAId];
    const heroB = save.ownedHeroes[heroBId];

    const loadoutA = { ...(heroA.equippedAccessories || {}) };
    const loadoutB = { ...(heroB.equippedAccessories || {}) };

    const slots: AccessorySlot[] = ['bracelet', 'necklace', 'ring_left', 'ring_right'];
    const countA = slots.filter(s => loadoutA[s]).length;
    const countB = slots.filter(s => loadoutB[s]).length;

    if (countA === 0 && countB === 0) {
      return { success: false, heroACount: 0, heroBCount: 0, message: 'ทั้งสองตัวไม่มีเครื่องประดับที่สวมใส่อยู่' };
    }

    heroA.equippedAccessories = loadoutB;
    heroB.equippedAccessories = loadoutA;

    const heroAName = HERO_NAME_MAP.get(heroAId) || heroAId;
    const heroBName = HERO_NAME_MAP.get(heroBId) || heroBId;

    return {
      success: true,
      heroACount: countA,
      heroBCount: countB,
      message: `สลับเซ็ตเครื่องประดับระหว่าง ${heroAName} (${countA} ชิ้น) และ ${heroBName} (${countB} ชิ้น) เรียบร้อยแล้ว (ฟรี 0 Gold)`,
    };
  }

  /**
   * โยกย้ายเครื่องประดับทั้งหมดจากฮีโร่ต้นทางไปยังฮีโร่ปลายทาง (Zero-Friction Gear Transfer)
   * หากฮีโร่ปลายทางมีอุปกรณ์อยู่แล้ว ระบบจะทำการสลับชุดอุปกรณ์ให้โดยอัตโนมัติ
   */
  public transferAllAccessories(
    fromHeroId: string,
    toHeroId: string,
    save: PlayerSaveData
  ): { success: boolean; transferredCount: number; isSwapped: boolean; message: string } {
    if (!save.ownedHeroes[fromHeroId] || !save.ownedHeroes[toHeroId]) {
      return { success: false, transferredCount: 0, isSwapped: false, message: 'ไม่พบสัตว์เลี้ยงตัวใดตัวหนึ่งในคลัง' };
    }
    if (fromHeroId === toHeroId) {
      return { success: false, transferredCount: 0, isSwapped: false, message: 'ไม่สามารถโยกย้ายอุปกรณ์ให้ตัวเองได้' };
    }

    const fromHero = save.ownedHeroes[fromHeroId];
    const toHero = save.ownedHeroes[toHeroId];

    const loadoutFrom = { ...(fromHero.equippedAccessories || {}) };
    const loadoutTo = { ...(toHero.equippedAccessories || {}) };

    const slots: AccessorySlot[] = ['bracelet', 'necklace', 'ring_left', 'ring_right'];
    const fromCount = slots.filter(s => loadoutFrom[s]).length;
    const toCount = slots.filter(s => loadoutTo[s]).length;

    if (fromCount === 0) {
      return { success: false, transferredCount: 0, isSwapped: false, message: 'สัตว์เลี้ยงต้นทางไม่มีเครื่องประดับให้โยกย้าย' };
    }

    const fromName = HERO_NAME_MAP.get(fromHeroId) || fromHeroId;
    const toName = HERO_NAME_MAP.get(toHeroId) || toHeroId;

    if (toCount > 0) {
      // สลับเซ็ตกัน (Loadout Swap)
      fromHero.equippedAccessories = loadoutTo;
      toHero.equippedAccessories = loadoutFrom;
      return {
        success: true,
        transferredCount: fromCount,
        isSwapped: true,
        message: `สลับเซ็ตเครื่องประดับระหว่าง ${fromName} (${fromCount} ชิ้น) และ ${toName} (${toCount} ชิ้น) เรียบร้อยแล้ว (ฟรี 0 Gold)`,
      };
    } else {
      // ย้ายไปตัวเปล่า
      toHero.equippedAccessories = loadoutFrom;
      fromHero.equippedAccessories = {};
      return {
        success: true,
        transferredCount: fromCount,
        isSwapped: false,
        message: `โยกย้ายเครื่องประดับทั้ง ${fromCount} ชิ้นจาก ${fromName} ไปยัง ${toName} เรียบร้อยแล้ว (ฟรี 0 Gold)`,
      };
    }
  }

  /**
   * คำนวณคะแนนประสิทธิภาพของไอเทม (Item Score) สำหรับจัดเรียงและ Auto-Equip
   */
  public calculateItemScore(item: AccessoryItem): number {
    const rarityWeights: Record<AccessoryRarity, number> = {
      SS: 4000,
      S: 3000,
      A: 2000,
      B: 1000,
    };
    let score = rarityWeights[item.rarity] || 0;
    score += (item.enhanceLevel || 0) * 120;
    const stats = getAccessoryTotalStats(item);
    score += (stats.maxHp || 0) * 0.2;
    score += (stats.maxSp || 0) * 0.5;
    score += (stats.atk || 0) * 2;
    score += (stats.def || 0) * 1.5;
    score += (stats.spd || 0) * 3;
    score += (stats.cri || 0) * 5;
    score += (stats.criDmg || 0) * 3;
    score += (stats.armorBreak || 0) * 4;
    score += (stats.block || 0) * 4;
    score += (stats.hit || 0) * 2;
    score += (stats.flee || 0) * 2;
    if (stats.tribeDamageBonus) {
      for (const v of Object.values(stats.tribeDamageBonus)) score += (v || 0) * 4;
    }
    if (stats.tribeDamageReduction) {
      for (const v of Object.values(stats.tribeDamageReduction)) score += (v || 0) * 4;
    }
    if (stats.sizeDamageBonus) {
      for (const v of Object.values(stats.sizeDamageBonus)) score += (v || 0) * 4;
    }
    if (stats.sizeDamageReduction) {
      for (const v of Object.values(stats.sizeDamageReduction)) score += (v || 0) * 4;
    }
    if (item.setId) score += 200;
    return Math.round(score);
  }

  /**
   * ดึงรายการเครื่องประดับทั้งหมดในคลังที่สามารถสวมใส่ในช่องที่กำหนดได้
   * พร้อมข้อมูลว่าสวมใส่อยู่ในช่องนี้ หรือตัวละครอื่น พร้อมจัดเรียงตามลำดับความเหมาะสม
   */
  public getEquippableItemsForSlot(
    slot: AccessorySlot,
    currentHeroId: string,
    save: PlayerSaveData
  ): EquippableItemInfo[] {
    const accessories = save.inventory.accessories || {};
    const results: EquippableItemInfo[] = [];

    // แผนที่ตรวจสอบว่าไอเทมแต่ละชิ้นถูกสวมใส่โดยสัตว์เลี้ยงตัวไหน
    const equippedMap = new Map<string, { heroId: string; heroName: string; slot: AccessorySlot }>();
    if (save.ownedHeroes) {
      for (const [hId, hData] of Object.entries(save.ownedHeroes)) {
        if (!hData || !hData.equippedAccessories) continue;
        const heroName = HERO_NAME_MAP.get(hId) || hId;
        for (const s of ['bracelet', 'necklace', 'ring_left', 'ring_right'] as AccessorySlot[]) {
          const instId = hData.equippedAccessories[s];
          if (instId) {
            equippedMap.set(instId, { heroId: hId, heroName, slot: s });
          }
        }
      }
    }

    for (const item of Object.values(accessories)) {
      if (!item) continue;
      if (!this.isValidSlotForType(slot, item.slotType)) continue;

      const eqInfo = equippedMap.get(item.instanceId);
      const isEquippedInThisSlot = Boolean(eqInfo && eqInfo.heroId === currentHeroId && eqInfo.slot === slot);
      const isEquippedInOtherSlot = Boolean(eqInfo && eqInfo.heroId === currentHeroId && eqInfo.slot !== slot);

      results.push({
        item,
        isEquippedInThisSlot,
        isEquippedInOtherSlot,
        equippedHeroId: eqInfo?.heroId,
        equippedHeroName: eqInfo?.heroName,
        equippedSlot: eqInfo?.slot,
        score: this.calculateItemScore(item),
      });
    }

    // จัดเรียง:
    // 1. ไอเทมที่สวมใส่อยู่ในช่องนี้ขึ้นก่อน
    // 2. ไอเทมว่างในคลัง (ไม่ได้สวมใส่ที่ใด)
    // 3. ไอเทมที่สวมใส่โดยสัตว์เลี้ยงตัวอื่น (สามารถโยกย้ายได้แบบ Zero-Friction)
    // เรียงตามคะแนนความแรง (score) และระดับ Enhance จากมากไปน้อย
    results.sort((a, b) => {
      if (a.isEquippedInThisSlot && !b.isEquippedInThisSlot) return -1;
      if (!a.isEquippedInThisSlot && b.isEquippedInThisSlot) return 1;

      const aFree = !a.equippedHeroId;
      const bFree = !b.equippedHeroId;
      if (aFree && !bFree) return -1;
      if (!aFree && bFree) return 1;

      if (b.score !== a.score) return b.score - a.score;
      if (b.item.enhanceLevel !== a.item.enhanceLevel) return b.item.enhanceLevel - a.item.enhanceLevel;
      return (b.item.createdAt || 0) - (a.item.createdAt || 0);
    });

    return results;
  }

  /**
   * ตรวจสอบช่องอุปกรณ์ที่ยังว่างอยู่ของสัตว์เลี้ยงตัวหนึ่ง ว่ามีเครื่องประดับว่าง (ยังไม่มีตัวอื่นสวมใส่)
   * ที่ตรงประเภทพร้อมสวมใส่กี่ช่อง (ใช้แสดงจุดแดงแจ้งเตือนและจำนวนบนปุ่มสวมใส่ด่วน)
   */
  public getHeroEmptySlotAlertInfo(heroId: string, save: PlayerSaveData): HeroEmptySlotAlertInfo {
    const slots: AccessorySlot[] = ['bracelet', 'necklace', 'ring_left', 'ring_right'];
    const freeCountBySlot: Record<AccessorySlot, number> = {
      bracelet: 0,
      necklace: 0,
      ring_left: 0,
      ring_right: 0,
    };

    const hero = save.ownedHeroes?.[heroId];
    if (!hero) {
      return { totalEmptySlots: 0, equippableSlots: [], freeCountBySlot, fillableSlotCount: 0 };
    }

    const equippedInstanceIds = new Set<string>();
    for (const h of Object.values(save.ownedHeroes || {})) {
      if (h?.equippedAccessories) {
        for (const s of slots) {
          const instId = h.equippedAccessories[s];
          if (instId) equippedInstanceIds.add(instId);
        }
      }
    }

    const freeByType: Record<AccessoryType, number> = { bracelet: 0, necklace: 0, ring: 0 };
    for (const item of Object.values(save.inventory?.accessories || {})) {
      if (item && !equippedInstanceIds.has(item.instanceId)) {
        freeByType[item.slotType] = (freeByType[item.slotType] || 0) + 1;
      }
    }

    const emptySlots = slots.filter(s => !hero.equippedAccessories?.[s]);
    const equippableSlots: AccessorySlot[] = [];

    for (const s of emptySlots) {
      const reqType: AccessoryType = s === 'bracelet' ? 'bracelet' : s === 'necklace' ? 'necklace' : 'ring';
      const cnt = freeByType[reqType] || 0;
      freeCountBySlot[s] = cnt;
      if (cnt > 0) {
        equippableSlots.push(s);
      }
    }

    // คำนวณจำนวนช่องที่ใส่ได้จริง (กรณีแหวนว่าง 2 ช่องแต่มีแหวนว่างในคลัง 1 วง จะนับเป็น 1 ช่อง)
    let fillableSlotCount = 0;
    if (!hero.equippedAccessories?.bracelet && freeByType.bracelet > 0) fillableSlotCount += 1;
    if (!hero.equippedAccessories?.necklace && freeByType.necklace > 0) fillableSlotCount += 1;
    const emptyRingSlots =
      (!hero.equippedAccessories?.ring_left ? 1 : 0) + (!hero.equippedAccessories?.ring_right ? 1 : 0);
    fillableSlotCount += Math.min(emptyRingSlots, freeByType.ring);

    return {
      totalEmptySlots: emptySlots.length,
      equippableSlots,
      freeCountBySlot,
      fillableSlotCount,
    };
  }

  /**
   * ตรวจสอบว่ามีสัตว์เลี้ยงในทีมหลัก (1v1 หรือ 2v2) ตัวใดที่มีช่องอุปกรณ์ว่างและมีของว่างในคลังพร้อมสวมใส่หรือไม่
   */
  public hasAnyActiveTeamEquippableEmptySlot(save: PlayerSaveData): boolean {
    const activeIds = new Set<string>(
      [
        save.activeTeam1v1?.mainHeroId,
        save.activeTeam1v1?.backupHeroId,
        save.activeTeam2v2?.slot0?.heroId,
        save.activeTeam2v2?.slot1?.heroId,
      ].filter((id): id is string => Boolean(id && save.ownedHeroes?.[id]))
    );
    for (const heroId of activeIds) {
      if (this.getHeroEmptySlotAlertInfo(heroId, save).fillableSlotCount > 0) {
        return true;
      }
    }
    return false;
  }

  /**
   * ติดตั้งเครื่องประดับอัตโนมัติ (Auto-Equip): ค้นหาเครื่องประดับที่ดีที่สุดในคลังที่ยังว่างอยู่มาใส่ในช่องที่ยังว่าง
   */
  public autoEquip(
    heroId: string,
    save: PlayerSaveData
  ): { success: boolean; equippedCount: number; message: string } {
    if (!save.ownedHeroes[heroId]) {
      return { success: false, equippedCount: 0, message: 'ไม่พบสัตว์เลี้ยงตัวนี้ในคลัง' };
    }
    const hero = save.ownedHeroes[heroId];
    if (!hero.equippedAccessories) {
      hero.equippedAccessories = {};
    }

    const slots: AccessorySlot[] = ['bracelet', 'necklace', 'ring_left', 'ring_right'];
    const emptySlots = slots.filter(s => !hero.equippedAccessories?.[s]);

    if (emptySlots.length === 0) {
      return { success: false, equippedCount: 0, message: 'สวมใส่เครื่องประดับครบทั้ง 4 ช่องแล้ว' };
    }

    // รวบรวม instanceId ของเครื่องประดับที่ถูกสวมใส่อยู่ในปัจจุบัน เพื่อไม่แย่งจากตัวอื่น
    const equippedInstanceIds = new Set<string>();
    for (const h of Object.values(save.ownedHeroes)) {
      if (h && h.equippedAccessories) {
        for (const s of slots) {
          const instId = h.equippedAccessories[s];
          if (instId) equippedInstanceIds.add(instId);
        }
      }
    }

    let equippedCount = 0;
    const usedInThisPass = new Set<string>();

    for (const slot of emptySlots) {
      const candidates: AccessoryItem[] = [];
      for (const item of Object.values(save.inventory.accessories || {})) {
        if (!item) continue;
        if (equippedInstanceIds.has(item.instanceId) || usedInThisPass.has(item.instanceId)) continue;
        if (this.isValidSlotForType(slot, item.slotType)) {
          candidates.push(item);
        }
      }

      if (candidates.length > 0) {
        candidates.sort((a, b) => this.calculateItemScore(b) - this.calculateItemScore(a));
        const best = candidates[0];
        hero.equippedAccessories[slot] = best.instanceId;
        usedInThisPass.add(best.instanceId);
        equippedInstanceIds.add(best.instanceId);
        equippedCount++;
      }
    }

    if (equippedCount === 0) {
      return {
        success: false,
        equippedCount: 0,
        message: 'ไม่มีเครื่องประดับว่างในคลังที่ตรงกับช่องว่าง',
      };
    }

    return {
      success: true,
      equippedCount,
      message: `ติดตั้งเครื่องประดับอัตโนมัติสำเร็จ ${equippedCount} ช่อง`,
    };
  }

  /**
   * ดึงรายการเซ็ตโบนัสที่เปิดใช้งานสำหรับสัตว์เลี้ยง
   */
  public getHeroActiveSetBonuses(
    heroId: string,
    save?: PlayerSaveData
  ): Array<{ setId: string; config: SetBonusConfig; count: number; active2pc: boolean; active4pc: boolean }> {
    const equipped = this.getHeroEquipped(heroId, save);
    const counts: Record<string, number> = {};
    for (const slotItem of Object.values(equipped)) {
      if (slotItem && slotItem.setId) {
        counts[slotItem.setId] = (counts[slotItem.setId] || 0) + 1;
      }
    }
    const result: Array<{ setId: string; config: SetBonusConfig; count: number; active2pc: boolean; active4pc: boolean }> = [];
    for (const [setId, count] of Object.entries(counts)) {
      const cfg = ACCESSORY_SETS[setId];
      if (cfg) {
        result.push({
          setId,
          config: cfg,
          count,
          active2pc: count >= 2,
          active4pc: count >= 4,
        });
      }
    }
    return result;
  }

  // ============================================================================
  // Phase 3: เวิร์กช็อปตีบวก เสริมพลัง และลงอาคม (Enhance & Enchant Workshop)
  // ============================================================================

  /**
   * คำนวณค่าใช้จ่ายและอัตราความสำเร็จในการเสริมพลัง (+1 ถึง +12)
   */
  public getEnhanceCostAndRate(item: AccessoryItem): EnhanceCostAndRate {
    return getEnhanceCostAndRate(item);
  }

  /**
   * ดำเนินการเสริมพลังเครื่องประดับ (+1 ถึง +12) พร้อมจุดปลอดภัยและระบบ Pity Stack
   */
  public enhance(
    instanceId: string,
    save: PlayerSaveData,
    options?: { forceSuccess?: boolean; forceFail?: boolean; useLuckOre?: boolean; useProtectOre?: boolean }
  ): EnhanceResult {
    return enhanceAccessory(instanceId, save, options);
  }

  public enhanceAccessory(
    instanceId: string,
    save: PlayerSaveData,
    options?: { forceSuccess?: boolean; forceFail?: boolean }
  ): EnhanceResult {
    return enhanceAccessory(instanceId, save, options);
  }

  /**
   * ดึงค่าใช้จ่ายในการลงอาคมสลักมนตราตามระดับความหายาก
   */
  public getEnchantCost(rarity: AccessoryRarity): EnchantCost {
    return getEnchantCost(rarity);
  }

  /**
   * คำนวณจำนวนช่องสลักมนตราที่ปลดล็อกตามระดับเสริมพลัง (+0..+12)
   */
  public getMaxEnchantSlots(enhanceLevel: number): number {
    return getMaxEnchantSlots(enhanceLevel);
  }

  /**
   * คำนวณระดับเสริมพลังเป้าหมายถัดไปที่จะปลดล็อกช่องมนตราเพิ่ม
   */
  public getNextEnchantMilestone(enhanceLevel: number): { nextLevel: number; nextSlots: number } | null {
    return getNextEnchantMilestone(enhanceLevel);
  }

  /**
   * สุ่มออปชั่นรอง (Enchant Affixes) ตามกฎของเกรดไอเทม และ Slot Affinity
   */
  public rollEnchantAffixes(
    rarity: AccessoryRarity,
    existingLockedAffixes: EnchantAffix[] = [],
    slotType?: AccessoryType,
    targetSlotCount?: number
  ): EnchantAffix[] {
    return rollEnchantAffixes(rarity, existingLockedAffixes, slotType, targetSlotCount);
  }

  /**
   * ลงอาคม/รีโรลออปชั่นรองใหม่ให้กับเครื่องประดับ (รองรับการล็อกออปชั่นรอง)
   */
  public enchant(instanceId: string, save: PlayerSaveData, options?: EnchantOptions): EnchantResult {
    return enchantAccessory(instanceId, save, options);
  }

  public enchantAccessory(instanceId: string, save: PlayerSaveData, options?: EnchantOptions): EnchantResult {
    return enchantAccessory(instanceId, save, options);
  }

  /**
   * คำนวณวัตถุดิบและทรัพยากรที่จะได้รับจากการย่อยสลาย
   */
  public getSalvageYield(item: AccessoryItem): SalvageYield {
    return getSalvageYield(item);
  }

  /**
   * ย่อยสลายเครื่องประดับ 1 ชิ้น คืนเป็นเหรียญทอง หินเสริมพลัง และผงมนตรา
   */
  public salvage(
    instanceId: string,
    save: PlayerSaveData,
    options?: { forceBlueprintRefund?: boolean; forceNoBlueprintRefund?: boolean }
  ): SalvageResult {
    return salvageAccessory(instanceId, save, options);
  }

  public salvageAccessory(
    instanceId: string,
    save: PlayerSaveData,
    options?: { forceBlueprintRefund?: boolean; forceNoBlueprintRefund?: boolean }
  ): SalvageResult {
    return salvageAccessory(instanceId, save, options);
  }

  /**
   * ย่อยสลายเครื่องประดับแบบกลุ่ม (Batch Salvage) โดยข้ามไอเทมที่ถูกล็อกโดยอัตโนมัติ
   */
  public batchSalvage(instanceIds: string[], save: PlayerSaveData): BatchSalvageResult {
    return batchSalvageAccessories(instanceIds, save);
  }

  public batchSalvageAccessories(instanceIds: string[], save: PlayerSaveData): BatchSalvageResult {
    return batchSalvageAccessories(instanceIds, save);
  }
}

export interface EquippableItemInfo {
  item: AccessoryItem;
  isEquippedInThisSlot: boolean;
  isEquippedInOtherSlot: boolean;
  equippedHeroId?: string;
  equippedHeroName?: string;
  equippedSlot?: AccessorySlot;
  score: number;
}

// ============================================================================
// Phase 3: โครงสร้างข้อมูลและค่าคงที่สำหรับ Workshop Engine
// ============================================================================

/** โบนัสโอกาสตีบวกสำเร็จจากแร่เสริมโชคตีบวก (+15%) */
export const ENHANCE_LUCK_ORE_BONUS_RATE = 0.15;

export interface EnhanceOreRequirements {
  canUseLuckOre: boolean;
  luckOreCost: number;
  canUseProtectOre: boolean;
  protectOreCost: number;
  isAtSafetyCheckpoint: boolean;
}

/**
 * คำนวณสิทธิ์และจำนวนแร่เสริมตีบวกตามระดับบวกปัจจุบัน (ยิ่งตีบวกสูง ยิ่งใช้แร่มากขึ้น)
 * - แร่เสริมโชค (+15%): ใช้ได้ตั้งแต่ +6 ขึ้นไป (+6:1, +7:1, +8:2, +9:2, +10:3, +11:4)
 * - แร่กันลดระดับ: ใช้ได้เฉพาะขั้นเสี่ยงลด (+7:1, +8:1, +10:2, +11:3) — ล็อกห้ามใช้ฟรีที่จุดปลอดภัย +6/+9
 */
export function getEnhanceOreRequirements(currentLevel: number): EnhanceOreRequirements {
  const lv = Math.max(0, Math.min(12, Math.floor(currentLevel || 0)));
  const isAtSafetyCheckpoint = lv === 3 || lv === 6 || lv === 9;
  const canUseLuckOre = lv >= 6 && lv < 12;
  const luckOreCost =
    lv === 6 || lv === 7 ? 1 :
    lv === 8 || lv === 9 ? 2 :
    lv === 10 ? 3 :
    lv === 11 ? 4 : 0;

  const canUseProtectOre = lv >= 7 && lv < 12 && !isAtSafetyCheckpoint;
  const protectOreCost =
    lv === 7 || lv === 8 ? 1 :
    lv === 10 ? 2 :
    lv === 11 ? 3 : 0;

  return {
    canUseLuckOre,
    luckOreCost,
    canUseProtectOre,
    protectOreCost,
    isAtSafetyCheckpoint,
  };
}

export interface EnhanceCostAndRate {
  currentLevel: number;
  targetLevel: number;
  baseSuccessRate: number;      // 0.0 - 1.0 (เช่น 0.85 คือ 85%)
  pityBonusRate: number;        // โบนัสจาก Pity ปัจจุบันของไอเทม
  luckOreBonusRate: number;     // โบนัสจากแร่เสริมโชค (+0.15 เมื่อเปิดใช้)
  effectiveSuccessRate: number; // min(1.0, baseSuccessRate + pityBonusRate + luckOreBonusRate)
  goldCost: number;
  stonesCost: number;
  safetyCheckpoint: number;     // 0, 3, 6, 9
  isMaxLevel: boolean;
  oreReq: EnhanceOreRequirements;
}

export interface EnhanceResult {
  success: boolean;
  error?: string;
  previousLevel: number;
  newLevel: number;
  dropped: boolean;
  safetyProtected: boolean;
  oreProtected?: boolean;
  usedLuckOreCount?: number;
  usedProtectOreCount?: number;
  pityBonusRate: number;
  cost?: { gold: number; stones: number; luckOres?: number; protectOres?: number };
  message: string;
}

/** ตารางโอกาสสำเร็จพื้นฐานของการตีบวก (+0 -> +1 ถึง +11 -> +12) */
export const ENHANCE_BASE_RATES: Record<number, number> = {
  0: 1.00,  // +0 -> +1: 100%
  1: 1.00,  // +1 -> +2: 100%
  2: 1.00,  // +2 -> +3: 100%
  3: 0.85,  // +3 -> +4: 85%
  4: 0.70,  // +4 -> +5: 70%
  5: 0.60,  // +5 -> +6: 60%
  6: 0.50,  // +6 -> +7: 50%
  7: 0.40,  // +7 -> +8: 40%
  8: 0.30,  // +8 -> +9: 30%
  9: 0.25,  // +9 -> +10: 25%
  10: 0.20, // +10 -> +11: 20%
  11: 0.15, // +11 -> +12: 15%
};

export interface EnhanceRateConfig {
  /** โอกาสสำเร็จพื้นฐานแต่ละขั้นในหน่วย % (0..11 => 1..100%) */
  baseRatesPct: Record<number, number>;
  /** โบนัสอีเวนต์รวมทุกขั้นในหน่วย % (เช่น +10% ช่วงอีเวนต์, 0 = ปกติ) */
  globalBonusPct: number;
  /** แต้ม Pity ที่สะสมเพิ่มเมื่อตีพลาด (%) ค่าเริ่มต้น 5% */
  pityStepPct: number;
  /** โบนัสจากแร่เสริมโชคตีบวก (%) ค่าเริ่มต้น 15% */
  luckOreBonusPct: number;
  /** อนุญาตให้ระดับลดลงเมื่อตีพลาดหรือไม่ (false = อีเวนต์ตีบวกไม่ลดระดับ) */
  allowDowngradeOnFail: boolean;
}

export const ENHANCE_RATE_STORAGE_KEY = 'animalia_enhance_rate_config_v1';

export const DEFAULT_ENHANCE_RATE_CONFIG: EnhanceRateConfig = {
  baseRatesPct: {
    0: 100,
    1: 100,
    2: 100,
    3: 85,
    4: 70,
    5: 60,
    6: 50,
    7: 40,
    8: 30,
    9: 25,
    10: 20,
    11: 15,
  },
  globalBonusPct: 0,
  pityStepPct: 5,
  luckOreBonusPct: 15,
  allowDowngradeOnFail: true,
};

function cloneDefaultEnhanceRateConfig(): EnhanceRateConfig {
  return JSON.parse(JSON.stringify(DEFAULT_ENHANCE_RATE_CONFIG));
}

function sanitizeEnhanceRateConfig(raw: Partial<EnhanceRateConfig> | null | undefined): EnhanceRateConfig {
  const base = cloneDefaultEnhanceRateConfig();
  if (!raw || typeof raw !== 'object') return base;
  if (raw.baseRatesPct && typeof raw.baseRatesPct === 'object') {
    for (let lv = 0; lv <= 11; lv++) {
      const n = Number(raw.baseRatesPct[lv]);
      if (Number.isFinite(n)) {
        base.baseRatesPct[lv] = Math.round(Math.max(1, Math.min(100, n)));
      }
    }
  }
  if (Number.isFinite(Number(raw.globalBonusPct))) {
    base.globalBonusPct = Math.round(Math.max(-50, Math.min(80, Number(raw.globalBonusPct))));
  }
  if (Number.isFinite(Number(raw.pityStepPct))) {
    base.pityStepPct = Math.round(Math.max(0, Math.min(50, Number(raw.pityStepPct))));
  }
  if (Number.isFinite(Number(raw.luckOreBonusPct))) {
    base.luckOreBonusPct = Math.round(Math.max(0, Math.min(60, Number(raw.luckOreBonusPct))));
  }
  if (typeof raw.allowDowngradeOnFail === 'boolean') {
    base.allowDowngradeOnFail = raw.allowDowngradeOnFail;
  }
  return base;
}

let cachedEnhanceRateConfig: EnhanceRateConfig | null = null;

export function getEnhanceRateConfig(): EnhanceRateConfig {
  if (cachedEnhanceRateConfig) return cachedEnhanceRateConfig;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(ENHANCE_RATE_STORAGE_KEY) : null;
    if (raw) {
      cachedEnhanceRateConfig = sanitizeEnhanceRateConfig(JSON.parse(raw));
      return cachedEnhanceRateConfig;
    }
  } catch {
    // ignore storage errors
  }
  cachedEnhanceRateConfig = cloneDefaultEnhanceRateConfig();
  return cachedEnhanceRateConfig;
}

export function saveEnhanceRateConfig(next: Partial<EnhanceRateConfig>): EnhanceRateConfig {
  const clean = sanitizeEnhanceRateConfig(next);
  cachedEnhanceRateConfig = clean;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage?.setItem(ENHANCE_RATE_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // ignore storage errors
  }
  return clean;
}

export function resetEnhanceRateConfig(): EnhanceRateConfig {
  const clean = cloneDefaultEnhanceRateConfig();
  cachedEnhanceRateConfig = clean;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage?.removeItem(ENHANCE_RATE_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return clean;
}

/** จุดปลอดภัย (Safety Checkpoints): ระดับการตีบวกจะไม่ลดต่ำลงกว่าจุดนี้แม้จะล้มเหลว */
export const ENHANCE_SAFETY_CHECKPOINTS = [3, 6, 9];

export function getEnhanceCostAndRate(
  item: AccessoryItem,
  options?: { useLuckOre?: boolean }
): EnhanceCostAndRate {
  const currentLevel = Math.max(0, Math.min(12, item.enhanceLevel || 0));
  const oreReq = getEnhanceOreRequirements(currentLevel);
  if (currentLevel >= 12) {
    return {
      currentLevel: 12,
      targetLevel: 12,
      baseSuccessRate: 0,
      pityBonusRate: 0,
      luckOreBonusRate: 0,
      effectiveSuccessRate: 0,
      goldCost: 0,
      stonesCost: 0,
      safetyCheckpoint: 9,
      isMaxLevel: true,
      oreReq,
    };
  }

  const rateCfg = getEnhanceRateConfig();
  const targetLevel = currentLevel + 1;
  const rawBasePct = rateCfg.baseRatesPct[currentLevel] ?? Math.round((ENHANCE_BASE_RATES[currentLevel] ?? 0.15) * 100);
  const adjustedBasePct = Math.max(1, Math.min(100, rawBasePct + rateCfg.globalBonusPct));
  const baseSuccessRate = Number((adjustedBasePct / 100).toFixed(4));
  const pityBonusRate = item.pityBonusRate || 0;
  const luckOreBonusRate =
    options?.useLuckOre && oreReq.canUseLuckOre ? Number((rateCfg.luckOreBonusPct / 100).toFixed(4)) : 0;
  const effectiveSuccessRate = Math.min(1.0, baseSuccessRate + pityBonusRate + luckOreBonusRate);

  // หินเสริมพลัง:
  let stonesCost = 1;
  if (currentLevel >= 9) {
    stonesCost = item.rarity === 'SS' ? 8 : item.rarity === 'S' ? 6 : 5;
  } else if (currentLevel >= 6) {
    stonesCost = item.rarity === 'SS' ? 5 : item.rarity === 'S' ? 4 : 3;
  } else if (currentLevel >= 3) {
    stonesCost = item.rarity === 'SS' ? 3 : 2;
  }

  // เหรียญทอง (ปรับสมดุลลดลง ~20% เพื่อรองรับการปั้นทีม 3v3):
  const baseGold = item.rarity === 'SS' ? 320 : item.rarity === 'S' ? 200 : item.rarity === 'A' ? 100 : 50;
  const goldCost = Math.round(baseGold * (1 + currentLevel * 0.45));

  const safetyCheckpoint = currentLevel >= 9 ? 9 : currentLevel >= 6 ? 6 : currentLevel >= 3 ? 3 : 0;

  return {
    currentLevel,
    targetLevel,
    baseSuccessRate,
    pityBonusRate,
    luckOreBonusRate,
    effectiveSuccessRate,
    goldCost,
    stonesCost,
    safetyCheckpoint,
    isMaxLevel: false,
    oreReq,
  };
}

export function enhanceAccessory(
  instanceId: string,
  save: PlayerSaveData,
  options?: { forceSuccess?: boolean; forceFail?: boolean; useLuckOre?: boolean; useProtectOre?: boolean }
): EnhanceResult {
  const item = save.inventory.accessories?.[instanceId];
  if (!item) {
    return {
      success: false,
      error: 'ไม่พบเครื่องประดับชิ้นนี้ในคลัง',
      previousLevel: 0,
      newLevel: 0,
      dropped: false,
      safetyProtected: false,
      pityBonusRate: 0,
      message: 'ไม่พบเครื่องประดับชิ้นนี้ในคลัง',
    };
  }

  const prevLevel = item.enhanceLevel || 0;
  if (prevLevel >= 12) {
    return {
      success: false,
      error: 'ไอเทมเสริมพลังถึงระดับสูงสุด (+12) แล้ว',
      previousLevel: prevLevel,
      newLevel: prevLevel,
      dropped: false,
      safetyProtected: true,
      pityBonusRate: 0,
      message: 'ไอเทมเสริมพลังถึงระดับสูงสุด (+12) แล้ว ไม่สามารถเสริมพลังต่อได้',
    };
  }

  const oreReq = getEnhanceOreRequirements(prevLevel);
  const applyLuckOre = Boolean(options?.useLuckOre && oreReq.canUseLuckOre);
  const applyProtectOre = Boolean(options?.useProtectOre && oreReq.canUseProtectOre);
  const costInfo = getEnhanceCostAndRate(item, { useLuckOre: applyLuckOre });
  const inv = save.inventory;

  if (inv.gold < costInfo.goldCost) {
    return {
      success: false,
      error: `เหรียญทองไม่เพียงพอ (ต้องการ ${costInfo.goldCost.toLocaleString()} Gold, มี ${inv.gold.toLocaleString()} Gold)`,
      previousLevel: prevLevel,
      newLevel: prevLevel,
      dropped: false,
      safetyProtected: false,
      pityBonusRate: item.pityBonusRate || 0,
      message: `เหรียญทองไม่เพียงพอ (ต้องการ ${costInfo.goldCost.toLocaleString()} Gold)`,
    };
  }

  if ((inv.enhanceStones || 0) < costInfo.stonesCost) {
    return {
      success: false,
      error: `หินเสริมพลังไม่เพียงพอ (ต้องการ ${costInfo.stonesCost} ก้อน, มี ${inv.enhanceStones || 0} ก้อน)`,
      previousLevel: prevLevel,
      newLevel: prevLevel,
      dropped: false,
      safetyProtected: false,
      pityBonusRate: item.pityBonusRate || 0,
      message: `หินเสริมพลังไม่เพียงพอ (ต้องการ ${costInfo.stonesCost} ก้อน)`,
    };
  }

  if (applyLuckOre && (inv.enhanceLuckOres || 0) < oreReq.luckOreCost) {
    return {
      success: false,
      error: `แร่เสริมโชคตีบวกไม่เพียงพอ (ต้องการ ${oreReq.luckOreCost} ชิ้น, มี ${inv.enhanceLuckOres || 0} ชิ้น)`,
      previousLevel: prevLevel,
      newLevel: prevLevel,
      dropped: false,
      safetyProtected: false,
      pityBonusRate: item.pityBonusRate || 0,
      message: `แร่เสริมโชคตีบวกไม่เพียงพอ (ต้องการ ${oreReq.luckOreCost} ชิ้น)`,
    };
  }

  if (applyProtectOre && (inv.enhanceProtectOres || 0) < oreReq.protectOreCost) {
    return {
      success: false,
      error: `แร่ศิลาพิทักษ์ระดับไม่เพียงพอ (ต้องการ ${oreReq.protectOreCost} ชิ้น, มี ${inv.enhanceProtectOres || 0} ชิ้น)`,
      previousLevel: prevLevel,
      newLevel: prevLevel,
      dropped: false,
      safetyProtected: false,
      pityBonusRate: item.pityBonusRate || 0,
      message: `แร่ศิลาพิทักษ์ระดับไม่เพียงพอ (ต้องการ ${oreReq.protectOreCost} ชิ้น)`,
    };
  }

  // หักทรัพยากร
  inv.gold -= costInfo.goldCost;
  inv.enhanceStones = (inv.enhanceStones || 0) - costInfo.stonesCost;
  const usedLuckOreCount = applyLuckOre ? oreReq.luckOreCost : 0;
  const usedProtectOreCount = applyProtectOre ? oreReq.protectOreCost : 0;
  if (usedLuckOreCount > 0) {
    inv.enhanceLuckOres = Math.max(0, (inv.enhanceLuckOres || 0) - usedLuckOreCount);
  }
  if (usedProtectOreCount > 0) {
    inv.enhanceProtectOres = Math.max(0, (inv.enhanceProtectOres || 0) - usedProtectOreCount);
  }

  // ตรวจสอบอัตราสำเร็จ
  const roll = Math.random();
  const isSuccess = options?.forceSuccess ? true : options?.forceFail ? false : roll < costInfo.effectiveSuccessRate;

  if (isSuccess) {
    item.enhanceLevel = prevLevel + 1;
    item.pityBonusRate = 0; // รีเซ็ต Pity เมื่อสำเร็จ
    return {
      success: true,
      previousLevel: prevLevel,
      newLevel: item.enhanceLevel,
      dropped: false,
      safetyProtected: false,
      oreProtected: false,
      usedLuckOreCount,
      usedProtectOreCount,
      pityBonusRate: 0,
      cost: {
        gold: costInfo.goldCost,
        stones: costInfo.stonesCost,
        ...(usedLuckOreCount > 0 ? { luckOres: usedLuckOreCount } : {}),
        ...(usedProtectOreCount > 0 ? { protectOres: usedProtectOreCount } : {}),
      },
      message: `🎉 เสริมพลังสำเร็จ! ${item.name} เลื่อนระดับเป็น +${item.enhanceLevel}`,
    };
  } else {
    // ล้มเหลว: สะสม Pity ตามการตั้งค่า (ค่าเริ่มต้น +5%)
    const rateCfg = getEnhanceRateConfig();
    item.pityBonusRate = Number(((item.pityBonusRate || 0) + rateCfg.pityStepPct / 100).toFixed(4));

    // คำนวณจุดเซฟตี้ & แร่ศิลาพิทักษ์ระดับ (รองรับโหมด No-Downgrade Event จาก Admin)
    const checkpoint = prevLevel >= 9 ? 9 : prevLevel >= 6 ? 6 : prevLevel >= 3 ? 3 : 0;
    const rawNewLvl = rateCfg.allowDowngradeOnFail ? Math.max(checkpoint, prevLevel - 1) : prevLevel;
    const oreProtected = applyProtectOre && rawNewLvl < prevLevel;
    const newLvl = oreProtected ? prevLevel : rawNewLvl;
    const dropped = newLvl < prevLevel;
    const safetyProtected =
      !oreProtected && (!rateCfg.allowDowngradeOnFail || prevLevel === checkpoint || (dropped && newLvl === checkpoint));

    item.enhanceLevel = newLvl;

    const pityPercent = Math.round((item.pityBonusRate || 0) * 100);
    const safetyMsg = oreProtected
      ? ` (🛡️ แร่ศิลาพิทักษ์คุ้มครองระดับไว้ที่ +${prevLevel} ไม่ลดลง!)`
      : safetyProtected
      ? ` (ได้รับการคุ้มครองโดยจุดปลอดภัย +${checkpoint} ระดับไม่ลด)`
      : dropped
      ? ` (ระดับลดลงเหลือ +${newLvl})`
      : '';

    return {
      success: false,
      previousLevel: prevLevel,
      newLevel: newLvl,
      dropped,
      safetyProtected,
      oreProtected,
      usedLuckOreCount,
      usedProtectOreCount,
      pityBonusRate: item.pityBonusRate,
      cost: {
        gold: costInfo.goldCost,
        stones: costInfo.stonesCost,
        ...(usedLuckOreCount > 0 ? { luckOres: usedLuckOreCount } : {}),
        ...(usedProtectOreCount > 0 ? { protectOres: usedProtectOreCount } : {}),
      },
      message: `💔 เสริมพลังล้มเหลว!${safetyMsg} สะสม Pity สำเร็จ +5% (สะสมรวม: +${pityPercent}%)`,
    };
  }
}

// ============================================================================
// Phase 3.5: ระบบโอนย้ายระดับตีบวก (Enhance Level Transfer)
// ============================================================================

export interface EnhanceTransferCost {
  transferStones: number;
  goldCost: number;
}

export interface EnhanceTransferPreview {
  canTransfer: boolean;
  reason?: string;
  sourceLevelBefore: number;
  sourceLevelAfter: number;
  sourceClearedEnchantsCount: number;
  transferredEnchantsCount: number;
  replacedTargetEnchantsCount: number;
  targetLevelBefore: number;
  targetLevelAfter: number;
  targetStatsBefore: AccessoryStats;
  targetStatsAfter: AccessoryStats;
  targetMaxEnchantsBefore: number;
  targetMaxEnchantsAfter: number;
  cost: EnhanceTransferCost;
}

export interface EnhanceTransferResult {
  success: boolean;
  error?: string;
  transferredLevel: number;
  transferredEnchants: number;
  replacedTargetEnchants: number;
  sourcePreviousLevel: number;
  targetPreviousLevel: number;
  clearedSourceEnchants: number;
  cost?: EnhanceTransferCost;
  message: string;
}

const SLOT_TYPE_THAI_LABEL: Record<AccessoryType, string> = {
  bracelet: 'กำไล',
  necklace: 'สร้อยคอ',
  ring: 'แหวน',
};

/**
 * คำนวณค่าใช้จ่ายหินสกัดพลังถ่ายโอนและเหรียญทองสำหรับการโอนระดับตีบวก 100%
 * - หินสกัดพลังถ่ายโอน: +1..+3 = 1 | +4..+6 = 2 | +7..+9 = 3 | +10..+11 = 5 | +12 = 7 ก้อน
 * - เหรียญทอง: level × 400 × ตัวคูณ Rarity ปลายทาง (B ×1.0, A ×1.25, S ×1.75, SS ×2.5)
 */
export function getEnhanceTransferCost(
  sourceLevel: number,
  targetRarity: AccessoryRarity
): EnhanceTransferCost {
  const lv = Math.max(0, Math.min(12, Math.floor(sourceLevel || 0)));
  if (lv <= 0) {
    return { transferStones: 0, goldCost: 0 };
  }
  const transferStones =
    lv >= 12 ? 7 :
    lv >= 10 ? 5 :
    lv >= 7 ? 3 :
    lv >= 4 ? 2 : 1;

  const rarityMult =
    targetRarity === 'SS' ? 2.5 :
    targetRarity === 'S' ? 1.75 :
    targetRarity === 'A' ? 1.25 : 1.0;

  return {
    transferStones,
    goldCost: Math.round(lv * 400 * rarityMult),
  };
}

/**
 * ตรวจสอบเงื่อนไขและคำนวณพรีวิวสเตตัสก่อน–หลังการโอนย้ายทั้งหมด (ระดับตีบวก 100% + มนตราทั้งหมด)
 */
export function getEnhanceTransferPreview(
  source: AccessoryItem,
  target: AccessoryItem
): EnhanceTransferPreview {
  const srcLv = Math.max(0, Math.floor(source.enhanceLevel || 0));
  const tgtLv = Math.max(0, Math.floor(target.enhanceLevel || 0));
  const srcEnchants = Array.isArray(source.enchants) ? source.enchants.map((e) => ({ ...e })) : [];
  const tgtEnchantsCount = Array.isArray(target.enchants) ? target.enchants.length : 0;
  const targetStatsBefore = getAccessoryTotalStats(target);
  const simulatedTarget: AccessoryItem = {
    ...target,
    enhanceLevel: Math.max(srcLv, tgtLv),
    enchants: srcEnchants,
  };
  const targetStatsAfter = getAccessoryTotalStats(simulatedTarget);
  const cost = getEnhanceTransferCost(srcLv, target.rarity);

  let canTransfer = true;
  let reason: string | undefined;

  if (source.instanceId === target.instanceId) {
    canTransfer = false;
    reason = 'ไม่สามารถโอนย้ายไปยังอุปกรณ์ชิ้นเดียวกันได้';
  } else if (source.slotType !== target.slotType) {
    canTransfer = false;
    reason = `ต้องเป็นอุปกรณ์ชนิดเดียวกันเท่านั้น (${SLOT_TYPE_THAI_LABEL[source.slotType]} ➔ ${SLOT_TYPE_THAI_LABEL[source.slotType]})`;
  } else if (source.isLocked) {
    canTransfer = false;
    reason = 'อุปกรณ์ต้นทางถูกล็อกอยู่ กรุณาปลดล็อกก่อนโอนย้าย';
  } else if (srcLv <= 0) {
    canTransfer = false;
    reason = 'อุปกรณ์ต้นทางต้องมีระดับตีบวกอย่างน้อย +1 ขึ้นไป';
  } else if (srcLv < tgtLv || (srcLv === tgtLv && srcEnchants.length === 0)) {
    canTransfer = false;
    reason =
      srcLv === tgtLv
        ? `อุปกรณ์ต้นทาง (+${srcLv}) ต้องมีระดับสูงกว่าปลายทาง หรือมีมนตราให้โอนย้าย`
        : `ระดับตีบวกต้นทาง (+${srcLv}) ต้องไม่ต่ำกว่าปลายทาง (+${tgtLv})`;
  }

  return {
    canTransfer,
    reason,
    sourceLevelBefore: srcLv,
    sourceLevelAfter: 0,
    sourceClearedEnchantsCount: 0,
    transferredEnchantsCount: canTransfer ? srcEnchants.length : 0,
    replacedTargetEnchantsCount: canTransfer ? tgtEnchantsCount : 0,
    targetLevelBefore: tgtLv,
    targetLevelAfter: canTransfer ? srcLv : tgtLv,
    targetStatsBefore,
    targetStatsAfter: canTransfer ? targetStatsAfter : targetStatsBefore,
    targetMaxEnchantsBefore: getMaxEnchantSlots(tgtLv),
    targetMaxEnchantsAfter: getMaxEnchantSlots(canTransfer ? srcLv : tgtLv),
    cost,
  };
}

/**
 * ดำเนินการโอนย้ายทั้งหมด (ระดับตีบวก 100% + มนตราทั้งหมด) จากอุปกรณ์ต้นทางไปยังปลายทางชนิดเดียวกัน
 * - ต้นทาง: ยังคงอยู่ แต่ระดับตีบวกรีเซ็ตเป็น +0, รีเซ็ต Pity และย้ายมนตราออกไปทั้งหมด
 * - ปลายทาง: ได้รับระดับตีบวก 100% และมนตราทั้งหมดจากต้นทางแทนที่ของเดิม
 */
export function transferAccessoryEnhance(
  sourceInstanceId: string,
  targetInstanceId: string,
  save: PlayerSaveData
): EnhanceTransferResult {
  const source = save.inventory.accessories?.[sourceInstanceId];
  const target = save.inventory.accessories?.[targetInstanceId];
  if (!source || !target) {
    return {
      success: false,
      error: 'ไม่พบอุปกรณ์ต้นทางหรือปลายทางในคลัง',
      transferredLevel: 0,
      transferredEnchants: 0,
      replacedTargetEnchants: 0,
      sourcePreviousLevel: 0,
      targetPreviousLevel: 0,
      clearedSourceEnchants: 0,
      message: 'ไม่พบอุปกรณ์ในคลัง',
    };
  }

  const preview = getEnhanceTransferPreview(source, target);
  if (!preview.canTransfer) {
    return {
      success: false,
      error: preview.reason || 'ไม่สามารถโอนย้ายระดับตีบวกและมนตราได้',
      transferredLevel: 0,
      transferredEnchants: 0,
      replacedTargetEnchants: 0,
      sourcePreviousLevel: preview.sourceLevelBefore,
      targetPreviousLevel: preview.targetLevelBefore,
      clearedSourceEnchants: 0,
      message: preview.reason || 'เงื่อนไขการโอนย้ายไม่ถูกต้อง',
    };
  }

  const inv = save.inventory;
  const stonesOwned = inv.enhanceTransferStones || 0;
  if (stonesOwned < preview.cost.transferStones) {
    const err = `หินสกัดพลังถ่ายโอนไม่เพียงพอ (ต้องการ ${preview.cost.transferStones} ก้อน, มี ${stonesOwned} ก้อน)`;
    return {
      success: false,
      error: err,
      transferredLevel: 0,
      transferredEnchants: 0,
      replacedTargetEnchants: 0,
      sourcePreviousLevel: preview.sourceLevelBefore,
      targetPreviousLevel: preview.targetLevelBefore,
      clearedSourceEnchants: 0,
      cost: preview.cost,
      message: err,
    };
  }

  if (inv.gold < preview.cost.goldCost) {
    const err = `เหรียญทองไม่เพียงพอ (ต้องการ ${preview.cost.goldCost.toLocaleString()} Gold, มี ${inv.gold.toLocaleString()} Gold)`;
    return {
      success: false,
      error: err,
      transferredLevel: 0,
      transferredEnchants: 0,
      replacedTargetEnchants: 0,
      sourcePreviousLevel: preview.sourceLevelBefore,
      targetPreviousLevel: preview.targetLevelBefore,
      clearedSourceEnchants: 0,
      cost: preview.cost,
      message: err,
    };
  }

  // หักทรัพยากรและโอนย้ายระดับตีบวก 100% + มนตราทั้งหมด
  inv.enhanceTransferStones = stonesOwned - preview.cost.transferStones;
  inv.gold -= preview.cost.goldCost;

  const movedEnchants = Array.isArray(source.enchants) ? source.enchants.map((e) => ({ ...e })) : [];
  const replacedTargetEnchants = Array.isArray(target.enchants) ? target.enchants.length : 0;
  const transferredLevel = preview.sourceLevelBefore;

  target.enhanceLevel = transferredLevel;
  target.pityBonusRate = 0;
  target.enchants = movedEnchants;

  source.enhanceLevel = 0;
  source.pityBonusRate = 0;
  source.enchants = [];

  return {
    success: true,
    transferredLevel,
    transferredEnchants: movedEnchants.length,
    replacedTargetEnchants,
    sourcePreviousLevel: preview.sourceLevelBefore,
    targetPreviousLevel: preview.targetLevelBefore,
    clearedSourceEnchants: 0,
    cost: preview.cost,
    message: `🔄 โอนย้ายตีบวก +${transferredLevel}${movedEnchants.length > 0 ? ` และมนตรา ${movedEnchants.length} ช่อง` : ''} สำเร็จ! ${target.name} รับพลังครบ 100% (${source.name} รีเซ็ตเป็น +0)`,
  };
}

// ============================================================================
// Phase 3: ระบบลงอาคมและออปชั่นรอง (Enchant Workshop)
// ============================================================================

export interface EnchantCost {
  goldCost: number;
  dustCost: number;
}

export interface EnchantResult {
  success: boolean;
  error?: string;
  previousEnchants: EnchantAffix[];
  newEnchants: EnchantAffix[];
  cost?: EnchantCost;
  message: string;
}

export interface EnchantOptions {
  lockedAffixIds?: string[];
}

export function getEnchantCost(rarity: AccessoryRarity, lockedCount = 0): EnchantCost {
  let baseGold = 80;
  let baseDust = 5;
  switch (rarity) {
    case 'SS': baseGold = 800; baseDust = 35; break;
    case 'S':  baseGold = 450; baseDust = 20; break;
    case 'A':  baseGold = 200; baseDust = 10; break;
    case 'B':
    default:   baseGold = 80; baseDust = 5; break;
  }
  const extraGold = Math.max(0, lockedCount) * (rarity === 'SS' ? 300 : rarity === 'S' ? 200 : 100);
  const extraDust = Math.max(0, lockedCount) * (rarity === 'SS' ? 15 : rarity === 'S' ? 10 : 5);
  return {
    goldCost: baseGold + extraGold,
    dustCost: baseDust + extraDust,
  };
}

/**
 * คำนวณจำนวนช่องสลักมนตรา (Enchant Slots) สูงสุดที่ปลดล็อกตามระดับการเสริมพลัง (+0..+12)
 * กฎ Milestone +3 Enchant: ปลดล็อก 1 ช่องทุกๆ +3 (สูงสุด 4 ช่องสำหรับทุกระดับความหายาก B/A/S/SS)
 * - +0 ถึง +2: 0 ช่อง (ยังไม่สามารถสลักมนตราได้)
 * - +3 ถึง +5: 1 ช่อง
 * - +6 ถึง +8: 2 ช่อง
 * - +9 ถึง +11: 3 ช่อง
 * - +12: 4 ช่อง
 */
export function getMaxEnchantSlots(enhanceLevel: number): number {
  const lvl = Math.max(0, Math.floor(enhanceLevel || 0));
  if (lvl >= 12) return 4;
  if (lvl >= 9) return 3;
  if (lvl >= 6) return 2;
  if (lvl >= 3) return 1;
  return 0;
}

/**
 * คำนวณระดับเสริมพลังเป้าหมายถัดไปที่จะปลดล็อกช่องมนตราเพิ่ม
 */
export function getNextEnchantMilestone(enhanceLevel: number): { nextLevel: number; nextSlots: number } | null {
  const lvl = Math.max(0, Math.floor(enhanceLevel || 0));
  if (lvl >= 12) return null;
  if (lvl >= 9) return { nextLevel: 12, nextSlots: 4 };
  if (lvl >= 6) return { nextLevel: 9, nextSlots: 3 };
  if (lvl >= 3) return { nextLevel: 6, nextSlots: 2 };
  return { nextLevel: 3, nextSlots: 1 };
}

export interface AffixDefinition {
  id: string;
  name: string;
  statKey:
    | AccessoryNumericStatKey
    | 'bonusDmgAgainstSize'
    | 'dmgRedFromSize'
    | 'bonusDmgAgainstTribe'
    | 'dmgRedFromTribe'
    | 'bonusSkillChanceElement'
    | 'bonusDmgElement'
    | 'dmgRedElement';
  secondaryStatKey?: AccessoryNumericStatKey;
  secondaryValue?: number;
  isPercentage?: boolean;
  sizeTarget?: AnimalSize;
  tribeTarget?: AnimalTribe;
  elementTarget?: string;
  categoryWeight?: number; // น้ำหนักพื้นฐานเพื่อควบคุมสมดุลระหว่าง Base Stats กับ Synergy Affixes
  preferredSlots?: AccessoryType[]; // ความชอบสอดคล้องตามตำแหน่งเครื่องประดับ (Slot Affinity)
  rollRange: Record<AccessoryRarity, [number, number]>;
  sameElementBonusRange?: Record<AccessoryRarity, [number, number]>;
  descriptionFn: (val: number, minVal?: number, maxVal?: number, sameElemBonus?: number) => string;
}

const TRIBE_AFFIX_TITLES: Record<AnimalTribe, { atkName: string; defName: string }> = {
  predator: {
    atkName: 'พรานสยบเขี้ยวเล็บ (Predator Bane)',
    defName: 'เกราะต้านเขี้ยวเล็บ (Predator Ward)',
  },
  beast: {
    atkName: 'พิชิตเจ้าทุ่งไพร (Wild Herd Breaker)',
    defName: 'ปราการต้านพสุธา (Stampede Guard)',
  },
  avian: {
    atkName: 'ศรสอยปีกเวหา (Sky Piercer)',
    defName: 'ม่านโล่ต้านลมเวหา (Gale Canopy)',
  },
  aquatic: {
    atkName: 'ฉมวกปราบเจ้าสมุทร (Abyssal Harpoon)',
    defName: 'เกราะต้านคลื่นสมุทร (Tidal Aegis)',
  },
  reptile: {
    atkName: 'คมดาบสังหารมังกร (Wyrm Slayer)',
    defName: 'เกราะเกล็ดต้านมังกร (Scale Ward)',
  },
  insect: {
    atkName: 'เพลิงกวาดล้างฝูงแมลง (Swarm Bane)',
    defName: 'ตาข่ายเกราะกันแมลง (Chitin Mesh)',
  },
  spirit: {
    atkName: 'มนตราชำระล้างภูตอสูร (Void Exorcist)',
    defName: 'ยันต์คุ้มภัยภูต Void (Abyssal Ward)',
  },
};

function buildTribeEnchantAffixes(): AffixDefinition[] {
  const list: AffixDefinition[] = [];
  for (const tribe of ALL_ANIMAL_TRIBES) {
    const info = TRIBE_INFO_MAP[tribe];
    const titles = TRIBE_AFFIX_TITLES[tribe];
    list.push({
      id: `affix_tribe_atk_${tribe}`,
      name: titles.atkName,
      statKey: 'bonusDmgAgainstTribe',
      tribeTarget: tribe,
      isPercentage: true,
      categoryWeight: 1,
      preferredSlots: ['bracelet', 'ring'],
      rollRange: { B: [6, 9], A: [9, 13], S: [13, 16], SS: [16, 22] },
      descriptionFn: (v) => `เพิ่มความเสียหายต่อ${info.name} +${v}%`,
    });
    list.push({
      id: `affix_tribe_def_${tribe}`,
      name: titles.defName,
      statKey: 'dmgRedFromTribe',
      tribeTarget: tribe,
      isPercentage: true,
      categoryWeight: 1,
      preferredSlots: ['necklace', 'ring'],
      rollRange: { B: [5, 8], A: [8, 11], S: [11, 14], SS: [14, 18] },
      descriptionFn: (v) => `ลดความเสียหายที่ได้รับจาก${info.name} ลง ${v}%`,
    });
  }
  return list;
}

function buildElementEnchantAffixes(): AffixDefinition[] {
  const list: AffixDefinition[] = [];
  const skillChanceRange: Record<AccessoryRarity, [number, number]> = {
    B: [5, 6],
    A: [6, 8],
    S: [8, 9],
    SS: [9, 10],
  };
  const elementDmgRange: Record<AccessoryRarity, [number, number]> = {
    B: [5, 6],
    A: [6, 8],
    S: [8, 9],
    SS: [9, 10],
  };

  const sameElementWearerRange: Record<AccessoryRarity, [number, number]> = {
    B: [1, 2],
    A: [1, 3],
    S: [2, 4],
    SS: [3, 4],
  };

  // 1. เพิ่มโอกาสออกสกิลตามธาตุ (11 ธาตุ: +5-10% และหากผู้สวมใส่ธาตุตรงกัน +1-4%) และไร้ธาตุ (5 - 10%)
  for (const key of [...ALL_ELEMENTAL_AFFIX_KEYS, 'neutral']) {
    const info = ELEMENTAL_THAI_NAMES[key] || { name: key, icon: '✨' };
    const isRealElement = key !== 'neutral';
    list.push({
      id: `affix_skill_chance_${key}`,
      name: `สัญชาตญาณ${info.name}`,
      statKey: 'bonusSkillChanceElement',
      elementTarget: key,
      isPercentage: true,
      categoryWeight: 1,
      preferredSlots: ['ring', 'bracelet'],
      rollRange: skillChanceRange,
      sameElementBonusRange: isRealElement ? sameElementWearerRange : undefined,
      descriptionFn: (v, _min, _max, sameBonus) =>
        isRealElement && sameBonus
          ? `เพิ่มโอกาสออกสกิล${info.name} +${v}% (${info.name}สวมใส่ +${sameBonus}%)`
          : `เพิ่มโอกาสออกสกิล${info.name} +${v}%`,
    });
  }

  // 2. เพิ่ม และ ลด ความเสียหายจากธาตุ (เฉพาะ 11 ธาตุเท่านั้น 5 - 10%)
  for (const elem of ALL_ELEMENTAL_AFFIX_KEYS) {
    const info = ELEMENTAL_THAI_NAMES[elem] || { name: elem, icon: '✨' };
    list.push({
      id: `affix_elem_dmg_up_${elem}`,
      name: `มนตราเสริมพลัง${info.name}`,
      statKey: 'bonusDmgElement',
      elementTarget: elem,
      isPercentage: true,
      categoryWeight: 1,
      preferredSlots: ['bracelet', 'ring'],
      rollRange: elementDmgRange,
      descriptionFn: (v) => `เพิ่มความเสียหายจาก${info.name} +${v}%`,
    });
    list.push({
      id: `affix_elem_dmg_red_${elem}`,
      name: `ยันต์ต้าน${info.name}`,
      statKey: 'dmgRedElement',
      elementTarget: elem,
      isPercentage: true,
      categoryWeight: 1,
      preferredSlots: ['necklace', 'ring'],
      rollRange: elementDmgRange,
      descriptionFn: (v) => `ลดความเสียหายที่ได้รับจาก${info.name} ลง ${v}%`,
    });
  }

  return list;
}

export const ENCHANT_AFFIX_POOL: AffixDefinition[] = [
  {
    id: 'affix_atk',
    name: 'พลังสังหาร (Might)',
    statKey: 'atk',
    categoryWeight: 3,
    preferredSlots: ['bracelet'],
    rollRange: { B: [5, 10], A: [10, 18], S: [18, 28], SS: [28, 40] },
    descriptionFn: (v) => `เพิ่มพลังโจมตี ATK +${v}`,
  },
  {
    id: 'affix_def',
    name: 'ศิลาคุ้มภัย (Bastion)',
    statKey: 'def',
    categoryWeight: 3,
    preferredSlots: ['necklace'],
    rollRange: { B: [5, 10], A: [10, 18], S: [18, 28], SS: [28, 38] },
    descriptionFn: (v) => `เพิ่มพลังป้องกัน DEF +${v}`,
  },
  {
    id: 'affix_hp',
    name: 'พลังชีวิตยืนยง (Vitality)',
    statKey: 'maxHp',
    categoryWeight: 3,
    preferredSlots: ['necklace'],
    rollRange: { B: [40, 80], A: [80, 150], S: [150, 250], SS: [250, 360] },
    descriptionFn: (v) => `เพิ่มพลังชีวิตสูงสุด Max HP +${v}`,
  },
  {
    id: 'affix_sp',
    name: 'ธารพลังงาน (Arcane Well)',
    statKey: 'maxSp',
    categoryWeight: 3,
    preferredSlots: ['necklace'],
    rollRange: { B: [8, 15], A: [15, 25], S: [25, 35], SS: [35, 48] },
    descriptionFn: (v) => `เพิ่มพลังงานสูงสุด Max SP +${v}`,
  },
  {
    id: 'affix_spd',
    name: 'สายลมเร่งรุด (Swiftness)',
    statKey: 'spd',
    categoryWeight: 3,
    preferredSlots: ['ring'],
    rollRange: { B: [2, 5], A: [5, 8], S: [8, 12], SS: [12, 18] },
    descriptionFn: (v) => `เพิ่มความเร็ว SPD +${v}`,
  },
  {
    id: 'affix_cri',
    name: 'จุดตายอำมหิต (Precision)',
    statKey: 'cri',
    isPercentage: true,
    categoryWeight: 3,
    preferredSlots: ['ring'],
    rollRange: { B: [2, 4], A: [4, 6], S: [6, 8], SS: [8, 12] },
    descriptionFn: (v) => `เพิ่มอัตราคริติคอล CRI Rate +${v}%`,
  },
  {
    id: 'affix_cri_dmg',
    name: 'ทำลายล้างรุนแรง (Devastation)',
    statKey: 'criDmg',
    isPercentage: true,
    categoryWeight: 3,
    preferredSlots: ['ring'],
    rollRange: { B: [5, 10], A: [10, 15], S: [15, 20], SS: [20, 30] },
    descriptionFn: (v) => `เพิ่มความแรงคริติคอล CRI DMG +${v}%`,
  },
  {
    id: 'affix_ab',
    name: 'เจาะเกราะทลายทัพ (Sunder)',
    statKey: 'armorBreak',
    isPercentage: true,
    categoryWeight: 3,
    preferredSlots: ['bracelet'],
    rollRange: { B: [2, 5], A: [5, 8], S: [8, 12], SS: [12, 18] },
    descriptionFn: (v) => `เพิ่มเจาะเกราะ Armor Break +${v}%`,
  },
  {
    id: 'affix_block',
    name: 'เกราะปัดป้อง (Aegis)',
    statKey: 'block',
    isPercentage: true,
    categoryWeight: 3,
    preferredSlots: ['bracelet'],
    rollRange: { B: [2, 5], A: [5, 8], S: [8, 12], SS: [12, 18] },
    descriptionFn: (v) => `เพิ่มอัตราบล็อก Block +${v}%`,
  },
  {
    id: 'affix_hit',
    name: 'ตาอินทรี (Eagle Eye)',
    statKey: 'hit',
    categoryWeight: 3,
    preferredSlots: ['ring'],
    rollRange: { B: [4, 8], A: [8, 12], S: [12, 16], SS: [16, 24] },
    descriptionFn: (v) => `เพิ่มความแม่นยำ HIT +${v}`,
  },
  {
    id: 'affix_flee',
    name: 'เงาล่องหน (Mirage)',
    statKey: 'flee',
    categoryWeight: 3,
    preferredSlots: ['ring'],
    rollRange: { B: [4, 8], A: [8, 12], S: [12, 16], SS: [16, 22] },
    descriptionFn: (v) => `เพิ่มการหลบหลีก FLEE +${v}`,
  },

  // Pet Size Synergy Affixes (Section 4 GDD)
  {
    id: 'affix_colossus_hunter',
    name: 'พรานล่าสัตว์ใหญ่ (Colossus Hunter)',
    statKey: 'bonusDmgAgainstSize',
    sizeTarget: 'L',
    isPercentage: true,
    categoryWeight: 2,
    preferredSlots: ['bracelet', 'ring'],
    rollRange: { B: [5, 8], A: [8, 12], S: [12, 14], SS: [14, 18] },
    descriptionFn: (v) => `เพิ่มความเสียหายต่อสัตว์ขนาดใหญ่ (L) +${v}%`,
  },
  {
    id: 'affix_small_bulwark',
    name: 'เกราะคุ้มภัยสัตว์เล็ก (Small Bulwark)',
    statKey: 'dmgRedFromSize',
    sizeTarget: 'S',
    isPercentage: true,
    categoryWeight: 2,
    preferredSlots: ['necklace'],
    rollRange: { B: [6, 8], A: [8, 10], S: [10, 11], SS: [11, 15] },
    descriptionFn: (v) => `ลดดาเมจที่ได้รับจากสัตว์ขนาดเล็ก (S) ลง ${v}%`,
  },
  {
    id: 'affix_nimble_agility',
    name: 'สรีระคล่องตัว (Nimble Agility)',
    statKey: 'spd',
    secondaryStatKey: 'flee',
    secondaryValue: 8,
    sizeTarget: 'S',
    categoryWeight: 2,
    preferredSlots: ['ring'],
    rollRange: { B: [5, 7], A: [7, 9], S: [9, 11], SS: [11, 15] },
    descriptionFn: (v) => `หากผู้สวมใส่เป็นสัตว์ขนาดเล็ก (S) เพิ่ม SPD +${v} และ FLEE +8`,
  },
  {
    id: 'affix_gigantic_might',
    name: 'พลังทำลายมหึมา (Gigantic Might)',
    statKey: 'armorBreak',
    sizeTarget: 'L',
    isPercentage: true,
    categoryWeight: 2,
    preferredSlots: ['bracelet'],
    rollRange: { B: [5, 7], A: [7, 9], S: [9, 11], SS: [11, 15] },
    descriptionFn: (v) => `หากผู้สวมใส่เป็นสัตว์ขนาดใหญ่ (L) เจาะเกราะ +${v}%`,
  },

  // Pet Tribe Combat Modifiers (เพิ่ม/ลดความเสียหายเฉพาะเผ่าทั้ง 7 เผ่า)
  ...buildTribeEnchantAffixes(),

  // Elemental Skill Proc Chance (11 ธาตุ + ไร้ธาตุ) & Elemental Damage +/- (เฉพาะ 11 ธาตุ) (5-10%)
  ...buildElementEnchantAffixes(),
];

export function rollEnchantAffixes(
  rarity: AccessoryRarity,
  existingLockedAffixes: EnchantAffix[] = [],
  slotType?: AccessoryType,
  targetSlotCount?: number
): EnchantAffix[] {
  // หากระบุ targetSlotCount มาให้ใช้ค่านั้น (เช่น มาจาก getMaxEnchantSlots(item.enhanceLevel))
  // หากไม่ระบุ ให้คำนวณตามโควตามาตรฐาน
  let targetCount = targetSlotCount !== undefined ? targetSlotCount : 4;
  if (targetSlotCount === undefined) {
    if (rarity === 'SS') targetCount = 4;
    else if (rarity === 'S') targetCount = Math.random() < 0.5 ? 3 : 4;
    else if (rarity === 'A') targetCount = Math.random() < 0.5 ? 2 : 3;
    else targetCount = Math.random() < 0.5 ? 1 : 2;
  }

  // จำกัดไม่เกิน 4 ช่อง
  targetCount = Math.min(4, Math.max(0, targetCount));

  // แถวที่ล็อกไว้จะคงอยู่ตามจำนวนโควตา
  const lockedToKeep = existingLockedAffixes.slice(0, targetCount);
  const neededRolls = Math.max(0, targetCount - lockedToKeep.length);

  if (neededRolls === 0) {
    return lockedToKeep;
  }

  // ค้นหา template IDs ของออปชั่นที่ถูกล็อกเพื่อไม่ให้สุ่มซ้ำประเภท
  const lockedPoolIds = new Set(
    lockedToKeep.map(af => {
      const match = ENCHANT_AFFIX_POOL.find(p => p.name === af.name);
      return match ? match.id : af.id;
    })
  );

  const availablePool = ENCHANT_AFFIX_POOL.filter(p => !lockedPoolIds.has(p.id));

  // สุ่มแบบถ่วงน้ำหนักตามหมวด (Base Stats > Size > Tribe) ร่วมกับ Slot Affinity (preferredSlots)
  const weightedPool: AffixDefinition[] = [];
  for (const def of availablePool) {
    const baseW = def.categoryWeight ?? 1;
    const isPreferred = Boolean(slotType && def.preferredSlots && def.preferredSlots.includes(slotType));
    const slotMult = isPreferred ? (def.tribeTarget ? 2 : 3) : 1;
    const weight = baseW * slotMult;
    for (let w = 0; w < weight; w++) {
      weightedPool.push(def);
    }
  }

  const pickedDefs: AffixDefinition[] = [];
  const chosenDefIds = new Set<string>();

  while (pickedDefs.length < neededRolls && chosenDefIds.size < availablePool.length) {
    const randomIndex = Math.floor(Math.random() * weightedPool.length);
    const candidate = weightedPool[randomIndex];
    if (!chosenDefIds.has(candidate.id)) {
      chosenDefIds.add(candidate.id);
      pickedDefs.push(candidate);
    }
  }

  const rolledAffixes: EnchantAffix[] = pickedDefs.map((tpl, idx) => {
    const [minVal, maxVal] = tpl.rollRange[rarity] || [5, 10];
    const val = Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;

    let sameElementBonus: number | undefined;
    if (tpl.sameElementBonusRange) {
      const [sMin, sMax] = tpl.sameElementBonusRange[rarity];
      sameElementBonus = Math.floor(Math.random() * (sMax - sMin + 1)) + sMin;
    }

    return {
      id: `${tpl.id}_${Date.now()}_${idx}`,
      name: tpl.name,
      statKey: tpl.statKey,
      secondaryStatKey: tpl.secondaryStatKey,
      secondaryValue: tpl.secondaryValue,
      value: val,
      minValue: minVal,
      maxValue: maxVal,
      isPercentage: tpl.isPercentage,
      sizeTarget: tpl.sizeTarget,
      tribeTarget: tpl.tribeTarget,
      elementTarget: tpl.elementTarget,
      sameElementBonus,
      description: tpl.descriptionFn(val, minVal, maxVal, sameElementBonus),
    };
  });

  return [...lockedToKeep, ...rolledAffixes];
}

export function enchantAccessory(
  instanceId: string,
  save: PlayerSaveData,
  options?: EnchantOptions
): EnchantResult {
  const item = save.inventory.accessories?.[instanceId];
  if (!item) {
    return {
      success: false,
      error: 'ไม่พบเครื่องประดับชิ้นนี้ในคลัง',
      previousEnchants: [],
      newEnchants: [],
      message: 'ไม่พบเครื่องประดับชิ้นนี้ในคลัง',
    };
  }

  // กฎ Milestone +3 Enchant: ปลดล็อกช่องสลักมนตราตามระดับ Enhance
  const maxSlots = getMaxEnchantSlots(item.enhanceLevel || 0);
  if (maxSlots === 0) {
    const nextMs = getNextEnchantMilestone(item.enhanceLevel || 0);
    const msg = `เครื่องประดับต้องได้รับการเสริมพลังอย่างน้อย +${nextMs?.nextLevel ?? 3} ก่อน เพื่อปลดล็อกช่องสลักมนตรา (ปลดล็อก 1 ช่องทุกๆ +3)`;
    return {
      success: false,
      error: msg,
      previousEnchants: [...(item.enchants || [])],
      newEnchants: [...(item.enchants || [])],
      message: msg,
    };
  }

  const rawLockedIds = options?.lockedAffixIds || [];
  const lockedAffixes = (item.enchants || []).filter(af => rawLockedIds.includes(af.id));

  // ป้องกันการล็อกทุกช่องหากช่องปลดล็อกทั้งหมดถูกล็อกแล้ว
  if (lockedAffixes.length >= maxSlots && (item.enchants?.length || 0) >= maxSlots) {
    return {
      success: false,
      error: 'ไม่สามารถล็อกออปชั่นทั้งหมดได้ (ต้องเหลืออย่างน้อย 1 ช่องเพื่อสุ่มมนตรา)',
      previousEnchants: [...item.enchants],
      newEnchants: [...item.enchants],
      message: 'ไม่สามารถล็อกออปชั่นทั้งหมดได้ (ต้องเหลืออย่างน้อย 1 ช่องเพื่อสุ่มมนตรา)',
    };
  }

  const cost = getEnchantCost(item.rarity, lockedAffixes.length);
  const inv = save.inventory;

  if (inv.gold < cost.goldCost) {
    return {
      success: false,
      error: `เหรียญทองไม่เพียงพอ (ต้องการ ${cost.goldCost.toLocaleString()} Gold, มี ${inv.gold.toLocaleString()} Gold)`,
      previousEnchants: [...item.enchants],
      newEnchants: [...item.enchants],
      message: `เหรียญทองไม่เพียงพอ (ต้องการ ${cost.goldCost.toLocaleString()} Gold)`,
    };
  }

  if ((inv.arcaneDust || 0) < cost.dustCost) {
    return {
      success: false,
      error: `ผงมนตราไม่เพียงพอ (ต้องการ ${cost.dustCost} หน่วย, มี ${inv.arcaneDust || 0} หน่วย)`,
      previousEnchants: [...item.enchants],
      newEnchants: [...item.enchants],
      message: `ผงมนตราไม่เพียงพอ (ต้องการ ${cost.dustCost} หน่วย)`,
    };
  }

  // หักทรัพยากร
  inv.gold -= cost.goldCost;
  inv.arcaneDust = (inv.arcaneDust || 0) - cost.dustCost;

  const prevEnchants = [...item.enchants];
  const newEnchants = rollEnchantAffixes(item.rarity, lockedAffixes, item.slotType, maxSlots);
  item.enchants = newEnchants;

  const lockedMsg = lockedAffixes.length > 0 ? ` (คงไว้ ${lockedAffixes.length} แถว)` : '';

  return {
    success: true,
    previousEnchants: prevEnchants,
    newEnchants,
    cost,
    message: `✨ สลักมนตราสำเร็จ! ${item.name} ได้รับออปชั่นรอง (${newEnchants.length}/${maxSlots} ช่อง)${lockedMsg}`,
  };
}

// ============================================================================
// Phase 3: ระบบย่อยสลายคืนวัตถุดิบ (Salvage System)
// ============================================================================

export interface SalvageYield {
  gold: number;
  enhanceStones: number;
  arcaneDust: number;
}

export interface SalvageResult {
  success: boolean;
  error?: string;
  salvagedItemName?: string;
  yielded?: SalvageYield;
  message: string;
}

export interface BatchSalvageResult {
  success: boolean;
  salvagedCount: number;
  skippedLockedCount: number;
  totalYield: SalvageYield;
  message: string;
}

export interface SalvageYield {
  gold: number;
  enhanceStones: number;
  arcaneDust: number;
  shards?: { shardId: string; count: number };
  refundedBlueprintId?: string; // ถ้าสุ่มได้ใบคราฟท์คืน (Optional Enhancement #2)
}

export function getSalvageYield(
  item: AccessoryItem,
  options?: { forceBlueprintRefund?: boolean; forceNoBlueprintRefund?: boolean }
): SalvageYield {
  const baseYield: Record<AccessoryRarity, SalvageYield> = {
    B: { gold: 60, enhanceStones: 2, arcaneDust: 5 },
    A: { gold: 180, enhanceStones: 5, arcaneDust: 15 },
    S: { gold: 450, enhanceStones: 10, arcaneDust: 30 },
    SS: { gold: 1200, enhanceStones: 20, arcaneDust: 60 },
  };

  const base = baseYield[item.rarity] || baseYield.B;
  const enhance = Math.max(0, item.enhanceLevel || 0);

  const stoneMult = item.rarity === 'SS' ? 3 : item.rarity === 'S' ? 2 : 1;
  const bonusStones = enhance * stoneMult;
  const bonusGold = enhance * 60;

  // เศษวัตถุดิบเครื่องประดับ (Accessory Shards) ตามเกรด
  const shardMap: Record<AccessoryRarity, string> = {
    B: 'shard_accessory_b',
    A: 'shard_accessory_a',
    S: 'shard_accessory_s',
    SS: 'shard_accessory_s',
  };
  const baseShards: Record<AccessoryRarity, number> = {
    B: 3,
    A: 6,
    S: 12,
    SS: 20,
  };
  const shardId = shardMap[item.rarity] || 'shard_accessory_b';
  const shardCount = (baseShards[item.rarity] || 3) + Math.floor(enhance * 0.5);

  // โอกาสได้รับใบคราฟท์คืนเมื่อย่อยสลาย (Blueprint Recovery: B=25%, A=30%, S=35%, SS=40%)
  const bpTier = item.rarity.toLowerCase();
  const bpId = `bp_${item.slotType}_${bpTier}`;
  const bpRate = item.rarity === 'SS' ? 0.40 : item.rarity === 'S' ? 0.35 : item.rarity === 'A' ? 0.30 : 0.25;
  const isRefunded = options?.forceBlueprintRefund ? true : options?.forceNoBlueprintRefund ? false : Math.random() < bpRate;

  return {
    gold: base.gold + bonusGold,
    enhanceStones: base.enhanceStones + bonusStones,
    arcaneDust: base.arcaneDust,
    shards: { shardId, count: shardCount },
    refundedBlueprintId: isRefunded ? bpId : undefined,
  };
}

function findAccessoryEquippedHeroId(
  instanceId: string,
  save: PlayerSaveData
): string | null {
  if (!save.ownedHeroes) return null;
  for (const hId in save.ownedHeroes) {
    const eq = save.ownedHeroes[hId]?.equippedAccessories;
    if (!eq) continue;
    for (const slot of ['bracelet', 'necklace', 'ring_left', 'ring_right'] as AccessorySlot[]) {
      if (eq[slot] === instanceId) {
        return hId;
      }
    }
  }
  return null;
}

export function salvageAccessory(
  instanceId: string,
  save: PlayerSaveData,
  options?: { forceBlueprintRefund?: boolean; forceNoBlueprintRefund?: boolean }
): SalvageResult {
  const item = save.inventory.accessories?.[instanceId];
  if (!item) {
    return {
      success: false,
      error: 'ไม่พบเครื่องประดับชิ้นนี้ในคลัง',
      message: 'ไม่พบเครื่องประดับชิ้นนี้ในคลัง',
    };
  }

  if (item.isLocked) {
    return {
      success: false,
      error: 'ไอเทมถูกล็อกไว้ 🔒 ป้องกันการย่อยสลาย กรุณาปลดล็อกก่อน',
      message: 'ไอเทมถูกล็อกไว้ 🔒 ป้องกันการย่อยสลาย กรุณาปลดล็อกก่อน',
    };
  }

  const equippedHeroId = findAccessoryEquippedHeroId(instanceId, save);
  if (equippedHeroId) {
    const errMsg = 'ไม่สามารถย่อยสลายได้ เนื่องจากอุปกรณ์นี้กำลังติดตั้งอยู่กับสัตว์เลี้ยง กรุณาถอดออกก่อน';
    return {
      success: false,
      error: errMsg,
      message: errMsg,
    };
  }

  const yieldRes = getSalvageYield(item, options);
  const itemName = item.name;

  // ลบออกจากคลัง
  delete save.inventory.accessories[instanceId];

  // เพิ่มทรัพยากรที่ย่อยได้
  save.inventory.gold += yieldRes.gold;
  save.inventory.enhanceStones = (save.inventory.enhanceStones || 0) + yieldRes.enhanceStones;
  save.inventory.arcaneDust = (save.inventory.arcaneDust || 0) + yieldRes.arcaneDust;

  // เพิ่มเศษวัตถุดิบ (Phase 2 Shards)
  if (yieldRes.shards) {
    if (!save.inventory.accessoryShards) save.inventory.accessoryShards = {};
    save.inventory.accessoryShards[yieldRes.shards.shardId] =
      (save.inventory.accessoryShards[yieldRes.shards.shardId] || 0) + yieldRes.shards.count;
  }

  // เพิ่มใบคราฟท์หากกู้คืนสำเร็จ (Phase 2 Blueprint Refund)
  if (yieldRes.refundedBlueprintId) {
    if (!save.inventory.blueprints) save.inventory.blueprints = {};
    save.inventory.blueprints[yieldRes.refundedBlueprintId] =
      (save.inventory.blueprints[yieldRes.refundedBlueprintId] || 0) + 1;
  }

  const shardNote = yieldRes.shards ? `, เศษวัตถุดิบ ${yieldRes.shards.count} ชิ้น` : '';
  const bpNote = yieldRes.refundedBlueprintId ? ` 📜 [กู้คืนใบคราฟท์สำเร็จ!]` : '';

  return {
    success: true,
    salvagedItemName: itemName,
    yielded: yieldRes,
    message: `♻️ ย่อยสลาย ${itemName} สำเร็จ! ได้รับ ${yieldRes.gold.toLocaleString()} Gold, หินเสริมพลัง ${yieldRes.enhanceStones} ก้อน, ผงมนตรา ${yieldRes.arcaneDust} หน่วย${shardNote}${bpNote}`,
  };
}

export function batchSalvageAccessories(
  instanceIds: string[],
  save: PlayerSaveData
): BatchSalvageResult {
  let salvagedCount = 0;
  let skippedLockedCount = 0;
  let skippedEquippedCount = 0;
  const totalYield: SalvageYield = { gold: 0, enhanceStones: 0, arcaneDust: 0 };

  for (const id of instanceIds) {
    const item = save.inventory.accessories?.[id];
    if (!item) continue;
    if (item.isLocked) {
      skippedLockedCount++;
      continue;
    }
    if (findAccessoryEquippedHeroId(id, save)) {
      skippedEquippedCount++;
      continue;
    }

    const res = salvageAccessory(id, save);
    if (res.success && res.yielded) {
      salvagedCount++;
      totalYield.gold += res.yielded.gold;
      totalYield.enhanceStones += res.yielded.enhanceStones;
      totalYield.arcaneDust += res.yielded.arcaneDust;
    }
  }

  const skipNotes: string[] = [];
  if (skippedLockedCount > 0) skipNotes.push(`ข้ามไอเทมล็อก ${skippedLockedCount} ชิ้น`);
  if (skippedEquippedCount > 0) skipNotes.push(`ข้ามอุปกรณ์ที่ติดตั้งอยู่ ${skippedEquippedCount} ชิ้น`);
  const skipText = skipNotes.length > 0 ? ` (${skipNotes.join(', ')})` : '';

  return {
    success: salvagedCount > 0,
    salvagedCount,
    skippedLockedCount,
    totalYield,
    message: salvagedCount > 0
      ? `♻️ ย่อยสลายสำเร็จ ${salvagedCount} ชิ้น${skipText} ได้รับ ${totalYield.gold.toLocaleString()} Gold, หินเสริมพลัง ${totalYield.enhanceStones} ก้อน, ผงมนตรา ${totalYield.arcaneDust} หน่วย`
      : 'ไม่มีไอเทมที่สามารถย่อยสลายได้',
  };
}

export const equipmentManager = EquipmentManager.getInstance();

// ============================================================================
// ฟังก์ชันอำนวยความสะดวกแบบ Standalone สำหรับเรียกใช้ตรง (Standalone Helpers)
// ============================================================================

export function equipAccessory(
  heroId: string,
  slot: AccessorySlot,
  instanceId: string,
  save: PlayerSaveData
): { success: boolean; message: string } {
  return equipmentManager.equip(heroId, slot, instanceId, save);
}

export function unequipAccessory(
  heroId: string,
  slot: AccessorySlot,
  save: PlayerSaveData
): { success: boolean; message: string } {
  return equipmentManager.unequip(heroId, slot, save);
}

export function unequipAllAccessories(
  heroId: string,
  save: PlayerSaveData
): { success: boolean; unequippedCount: number; message: string } {
  return equipmentManager.unequipAll(heroId, save);
}

export function swapHeroRings(
  heroId: string,
  save: PlayerSaveData
): { success: boolean; message: string } {
  return equipmentManager.swapRings(heroId, save);
}

export function swapHeroLoadouts(
  heroAId: string,
  heroBId: string,
  save: PlayerSaveData
): { success: boolean; heroACount: number; heroBCount: number; message: string } {
  return equipmentManager.swapHeroLoadouts(heroAId, heroBId, save);
}

export function transferAllAccessories(
  fromHeroId: string,
  toHeroId: string,
  save: PlayerSaveData
): { success: boolean; transferredCount: number; isSwapped: boolean; message: string } {
  return equipmentManager.transferAllAccessories(fromHeroId, toHeroId, save);
}

export function autoEquipAccessories(
  heroId: string,
  save: PlayerSaveData
): { success: boolean; equippedCount: number; message: string } {
  return equipmentManager.autoEquip(heroId, save);
}

export function getEquippableItemsForSlot(
  slot: AccessorySlot,
  currentHeroId: string,
  save: PlayerSaveData
): EquippableItemInfo[] {
  return equipmentManager.getEquippableItemsForSlot(slot, currentHeroId, save);
}

export function getHeroActiveSetBonuses(
  heroId: string,
  save?: PlayerSaveData
): Array<{ setId: string; config: SetBonusConfig; count: number; active2pc: boolean; active4pc: boolean }> {
  return equipmentManager.getHeroActiveSetBonuses(heroId, save);
}

