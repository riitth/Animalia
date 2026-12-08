/**
 * Pet Size System (ระบบขนาดสัตว์เลี้ยง)
 * กำหนดขนาด S (เล็ก), M (กลาง), L (ใหญ่) พร้อมข้อมูลกำกับและระบบช่วยเหลือในการคำนวณความเสียหาย
 */

export type AnimalSize = 'S' | 'M' | 'L';

export interface SizeInfo {
  size: AnimalSize;
  label: string;
  name: string;
  icon: string;
  description: string;
  badgeHtml: string;
}

export const SIZE_INFO_MAP: Record<AnimalSize, SizeInfo> = {
  S: {
    size: 'S',
    label: 'เล็ก (S)',
    name: 'ขนาดเล็ก (Small)',
    icon: '🔹',
    description: 'สัตว์ขนาดเล็ก (ต่ำกว่า 15 กก.) — ปราดเปรียว ว่องไว หลบหลีกสูง ซุ่มโจมตี',
    badgeHtml: '<span class="pet-size-badge size-s" title="สัตว์ขนาดเล็ก (Small) — คล่องแคล่ว ปราดเปรียว">🔹 S</span>',
  },
  M: {
    size: 'M',
    label: 'กลาง (M)',
    name: 'ขนาดกลาง (Medium)',
    icon: '🔸',
    description: 'สัตว์ขนาดกลาง (15 - 150 กก.) — รูปร่างสมดุล มีทั้งความเร็วและพละกำลัง',
    badgeHtml: '<span class="pet-size-badge size-m" title="สัตว์ขนาดกลาง (Medium) — สมดุลทั้งความเร็วและพลัง">🔸 M</span>',
  },
  L: {
    size: 'L',
    label: 'ใหญ่ (L)',
    name: 'ขนาดใหญ่ (Large)',
    icon: '🔺',
    description: 'สัตว์ขนาดใหญ่ (เกินกว่า 150 กก. ขึ้นไป) — ร่างกายมหึมา พลังชีวิตสูง ทนทาน โจมตีหนักหน่วง',
    badgeHtml: '<span class="pet-size-badge size-l" title="สัตว์ขนาดใหญ่ (Large) — มหึมา ถึกทน พลังทำลายสูง">🔺 L</span>',
  },
};

/**
 * ดึงข้อมูลขนาดของสัตว์เลี้ยง
 */
export function getSizeInfo(size?: string | null): SizeInfo {
  if (size === 'S' || size === 's') return SIZE_INFO_MAP.S;
  if (size === 'L' || size === 'l' || size === 'XL' || size === 'xl') return SIZE_INFO_MAP.L;
  return SIZE_INFO_MAP.M;
}

/**
 * ตัวคูณความเสียหายพื้นฐานตามขนาด (เตรียมพร้อมสำหรับระบบขยายผล)
 * รองรับการปรับแต่งค่าตัวคูณในอนาคต เช่น สกิลเจาะจงขนาด
 */
export function calculateSizeDamageModifier(
  attackerSize: AnimalSize = 'M',
  defenderSize: AnimalSize = 'M',
  bonusAgainstSize?: { targetSize: AnimalSize; multiplier: number }
): number {
  let mult = 1.0;
  if (bonusAgainstSize && bonusAgainstSize.targetSize === defenderSize) {
    mult *= bonusAgainstSize.multiplier;
  }
  return mult;
}

