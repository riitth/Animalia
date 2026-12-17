/**
 * Research Certificates & Insurance Cards (ใบรับรองวิจัย & บัตรประกันการวิจัย 6 ชนิด)
 *
 * ออกแบบสมดุลเศรษฐกิจแบบ Dual-Currency:
 * - ใบรับรองปรับเปลี่ยนพฤติกรรม: 2,800 Gold (ร้านเสบียง 2 ใบ/วัน + ตลาดมืด) -> ระบายทองช่วงท้ายเกม
 * - ใบรับรองวิจัยพฤติกรรมเชิงลึก: 45 💎 (ร้านพรีเมียม 4 ใบ/สัปดาห์)
 * - ใบรับรองการวิจัยเชิงสำรวจ: 30 💎 (ร้านพรีเมียม 5 ใบ/สัปดาห์)
 * - ใบรับรองปรับพันธุกรรม: 65 💎 (ร้านพรีเมียม 3 ใบ/สัปดาห์, Shop Rank 2+)
 * - บัตรประกันการวิจัยล้มเหลว (80% กันลดระดับ): 35 💎 (ร้านพรีเมียม 3 ใบ/สัปดาห์)
 * - บัตรประกันหลักสูตรวิจัย (+12% / +8% สำเร็จ): 50 💎 (ร้านพรีเมียม 2 ใบ/สัปดาห์ + ตลาดมืด)
 */

export type ResearchItemId =
  | 'cert_nature_reroll'
  | 'cert_nature_deep'
  | 'cert_expedition'
  | 'cert_genetic_potential'
  | 'cert_rebirth'
  | 'ins_failure_shield'
  | 'ins_curriculum_boost';

export type ResearchItemKind = 'certificate' | 'insurance';

export interface ResearchItemDef {
  id: ResearchItemId;
  name: string;
  shortName: string;
  icon: string;
  kind: ResearchItemKind;
  description: string;
  effectText: string;
  shopTab: 'supply' | 'premium';
  currency: 'gold' | 'crystals';
  price: number;
  limitPeriod: 'daily' | 'weekly';
  baseLimit: number;
  minShopRank: 1 | 2 | 3 | 4;
  badge?: string;
  accentColor: string;
}

export const RESEARCH_ITEMS: Record<ResearchItemId, ResearchItemDef> = {
  cert_nature_reroll: {
    id: 'cert_nature_reroll',
    name: 'ใบรับรองวิจัยปรับเปลี่ยนพฤติกรรม',
    shortName: 'ใบปรับพฤติกรรม',
    icon: '🔄',
    kind: 'certificate',
    description: 'ใช้สำหรับโครงการวิจัยปรับเปลี่ยนพฤติกรรมเพื่อสุ่มเปลี่ยนนิสัยสัตว์เลี้ยงใหม่ (มีโอกาสสำเร็จ/ล้มเหลว และเปลี่ยนทันทีเมื่อสำเร็จ)',
    effectText: 'สุ่มเปลี่ยนนิสัยใหม่ (65% สำเร็จ • ไม่มีปุ่มยืนยัน)',
    shopTab: 'supply',
    currency: 'gold',
    price: 2800,
    limitPeriod: 'daily',
    baseLimit: 2,
    minShopRank: 1,
    badge: 'วิจัยนิสัย',
    accentColor: '#f59e0b',
  },
  cert_nature_deep: {
    id: 'cert_nature_deep',
    name: 'ใบรับรองวิจัยพฤติกรรมเชิงลึก',
    shortName: 'ใบพฤติกรรมเชิงลึก',
    icon: '🧬',
    kind: 'certificate',
    description: 'ใช้สำหรับโครงการวิจัยพฤติกรรมเชิงลึกเพื่อยกระดับ LV นิสัยสัตว์เลี้ยงสูงสุด Lv.5 (เพิ่มพลังด้านบวกและลดข้อเสีย)',
    effectText: 'อัปเกรด LV นิสัยสัตว์เลี้ยง (Lv.1 → Lv.5)',
    shopTab: 'premium',
    currency: 'crystals',
    price: 45,
    limitPeriod: 'weekly',
    baseLimit: 4,
    minShopRank: 1,
    badge: 'วิจัยนิสัย',
    accentColor: '#ec4899',
  },
  cert_expedition: {
    id: 'cert_expedition',
    name: 'ใบรับรองการวิจัยเชิงสำรวจ',
    shortName: 'ใบวิจัยสำรวจ',
    icon: '🧭',
    kind: 'certificate',
    description: 'ใช้สำหรับโครงการวิจัยเชิงสำรวจเพื่อเพิ่ม LV สำรวจ (สูงสุด Lv.5) เพิ่มปริมาณทรัพยากรและโอกาสได้พัสดุลับจากการสำรวจ',
    effectText: 'อัปเกรด LV สำรวจ (Lv.0 → Lv.5)',
    shopTab: 'premium',
    currency: 'crystals',
    price: 30,
    limitPeriod: 'weekly',
    baseLimit: 5,
    minShopRank: 1,
    badge: 'วิจัยสำรวจ',
    accentColor: '#10b981',
  },
  cert_genetic_potential: {
    id: 'cert_genetic_potential',
    name: 'ใบรับรองปรับพันธุกรรม',
    shortName: 'ใบปรับพันธุกรรม',
    icon: '⚡',
    kind: 'certificate',
    description: 'ใช้สำหรับโครงการวิจัยศักยภาพเพื่อขยายความสามารถพิเศษ (Ability) ของสัตว์เลี้ยงสูงสุด Lv.5 (+30% ของค่าฐาน)',
    effectText: 'อัปเกรดศักยภาพ Ability (Lv.0 → Lv.5)',
    shopTab: 'premium',
    currency: 'crystals',
    price: 65,
    limitPeriod: 'weekly',
    baseLimit: 3,
    minShopRank: 2,
    badge: 'ระดับสูง',
    accentColor: '#8b5cf6',
  },
  cert_rebirth: {
    id: 'cert_rebirth',
    name: 'ใบรับรองการวิจัยการกำเนิดใหม่',
    shortName: 'ใบวิจัยกำเนิดใหม่',
    icon: '🔥',
    kind: 'certificate',
    description: 'เอกสารสิทธิ์ชั้นสูงสำหรับโหมดวิจัยการกำเนิดใหม่ (จุติ) เพื่อปลุกพลังสัตว์เลี้ยงที่ถึงเกณฑ์เลเวล (Lv.100–140) + ดาวตามขั้น (★1→★5) ให้เกิดใหม่ที่ Lv.1 ด้วยค่าสเตตัสเริ่มต้นสูงขึ้นมหาศาล และเมื่อจุติครบ ✦5 + ★5 ปลดเพดานสูงสุดถึง Lv.200 (สำเร็จ 100%)',
    effectText: 'ใช้จุติสัตว์เลี้ยงในห้องวิจัย (✦1–✦5 • ขยายเพดานรวมกับดาวสูงสุด Lv.200)',
    shopTab: 'supply',
    currency: 'gold',
    price: 25000,
    limitPeriod: 'weekly',
    baseLimit: 2,
    minShopRank: 1,
    badge: 'จุติ Lv.100+',
    accentColor: '#d97706',
  },
  ins_failure_shield: {
    id: 'ins_failure_shield',
    name: 'บัตรประกันการวิจัยล้มเหลว',
    shortName: 'บัตรกันลดระดับ',
    icon: '🛡️',
    kind: 'insurance',
    description: 'แนบก่อนเริ่มวิจัยที่มีความเสี่ยง: หากล้มเหลวแบบลดระดับ มีโอกาส 80% ป้องกันไม่ให้ระดับลดลง',
    effectText: 'ป้องกันการลดระดับ 80% เมื่อวิจัยล้มเหลว',
    shopTab: 'premium',
    currency: 'crystals',
    price: 35,
    limitPeriod: 'weekly',
    baseLimit: 3,
    minShopRank: 1,
    badge: 'ประกัน 80%',
    accentColor: '#0ea5e9',
  },
  ins_curriculum_boost: {
    id: 'ins_curriculum_boost',
    name: 'บัตรประกันหลักสูตรวิจัย',
    shortName: 'บัตรเพิ่มโอกาสสำเร็จ',
    icon: '📜',
    kind: 'insurance',
    description: 'แนบก่อนเริ่มวิจัยเพื่อเพิ่มโอกาสความสำเร็จของโครงการ (+12% สำหรับนิสัย/สำรวจ หรือ +8% สำหรับปรับพันธุกรรม)',
    effectText: 'เพิ่มโอกาสสำเร็จ +12% (พันธุกรรม +8%)',
    shopTab: 'premium',
    currency: 'crystals',
    price: 50,
    limitPeriod: 'weekly',
    baseLimit: 2,
    minShopRank: 1,
    badge: 'เร่งสำเร็จ',
    accentColor: '#eab308',
  },
};

export const RESEARCH_ITEM_LIST: readonly ResearchItemDef[] = Object.values(RESEARCH_ITEMS);

export function isValidResearchItemId(id: unknown): id is ResearchItemId {
  return typeof id === 'string' && id in RESEARCH_ITEMS;
}

export function getResearchItemDef(id: ResearchItemId): ResearchItemDef {
  return RESEARCH_ITEMS[id];
}

