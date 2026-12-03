/**
 * SkillBoardManager: ระบบบริหารจัดการกระดานสกิล (Skill Board & Presets Engine)
 * พัฒนาสำหรับ Phase 2 - งาน 2.3 ตามข้อกำหนด GDD:
 * - 07_skill_slot_system.md (ระบบ Skill Board ปลดล็อก 2 ชั้น: แถวธาตุ -> สกิล -> อัปเลเวล 1-5)
 * - กฎการสวมใส่ 4 ช่อง (ห้ามซ้ำ, จำกัดธาตุ/สายละไม่เกิน 2 ท่า, ต้องปลดล็อกแล้ว)
 * - ระบบ Skill Presets (สร้าง, บันทึก, ลบ, นำไปสวมใส่ให้สัตว์เลี้ยง)
 */

import skillsData from '../data/skills.json' with { type: 'json' };
import elementsData from '../data/elements.json' with { type: 'json' };
import heroesData from '../data/heroes.json' with { type: 'json' };
import { saveManager, SkillPreset } from './save_manager';
import { getSkillBranch, MAX_SKILLS_PER_BRANCH } from './combat';

export interface HeroMetaDef {
  id: string;
  name: string;
  element: string;
  role?: string;
  archetype?: string;
  defaultSkills?: string[];
}

const HERO_MAP = new Map<string, HeroMetaDef>((heroesData as any).heroes.map((h: any) => [h.id, h]));

const ELEMENT_DEF_MAP = new Map<
  string,
  { id: string; name: string; icon: string; weakAgainst?: string[] }
>(
  (elementsData.elements as Array<{ id: string; name: string; icon: string; weakAgainst?: string[] }>).map(e => [
    e.id,
    e,
  ])
);

const SKILL_ELEMENT_MAP = new Map<string, string>(
  (skillsData.skills as Array<{ id: string; element: string }>).map(s => [s.id, s.element])
);

const MULTI_TARGET_SCOPES = new Set(['all_enemies', 'front_enemies', 'all_allies']);

const SKILL_META_MAP = new Map<
  string,
  { id: string; element: string; tier: SkillTier; name: string; targetScope?: string; isAoe: boolean }
>(
  (
    skillsData.skills as Array<{
      id: string;
      element: string;
      tier: SkillTier;
      name: string;
      targetScope?: string;
    }>
  ).map(s => {
    const isAoe =
      s.id.endsWith('_aoe') ||
      s.tier === 'AOE' ||
      Boolean(s.targetScope && MULTI_TARGET_SCOPES.has(s.targetScope));
    const normalizedTier: SkillTier = isAoe
      ? 'AOE'
      : s.tier === 'L'
        ? 'L'
        : s.tier === 'M'
          ? 'M'
          : 'S';
    return [
      s.id,
      {
        id: s.id,
        element: s.element,
        tier: normalizedTier,
        name: s.name,
        targetScope: s.targetScope,
        isAoe,
      },
    ];
  })
);

/** ตรวจสอบว่าสกิลธาตุนี้เป็นธาตุที่แพ้ทางตัวละครหรือไม่ (สายไร้ธาตุใส่ได้เสมอ) */
export function isSkillWeakAgainstElement(heroElement: string, skillElement: string): boolean {
  if (!heroElement || !skillElement || skillElement === 'neutral') return false;
  const elDef = ELEMENT_DEF_MAP.get(heroElement);
  return Boolean(elDef?.weakAgainst?.includes(skillElement));
}

/** ตรวจสอบว่าสัตว์เลี้ยงตัวนี้ไม่สามารถสวมใส่สกิลนี้ได้เนื่องจากเป็นธาตุแพ้ทางหรือไม่ */
export function isSkillWeakAgainstHero(heroId: string, skillId: string): boolean {
  if (!heroId || !skillId) return false;
  const heroMeta = HERO_MAP.get(heroId);
  const skillElement = SKILL_ELEMENT_MAP.get(skillId);
  if (!heroMeta || !skillElement) return false;
  return isSkillWeakAgainstElement(heroMeta.element, skillElement);
}

/** ดึงรายการ ID ธาตุที่แพ้ทางของสัตว์เลี้ยง (3 ธาตุจากตาราง 12 ธาตุ) */
export function getWeakAgainstElementsForHero(heroId: string): string[] {
  const heroMeta = HERO_MAP.get(heroId);
  if (!heroMeta) return [];
  return [...(ELEMENT_DEF_MAP.get(heroMeta.element)?.weakAgainst || [])];
}

/** ข้อความอธิบายเหตุผลเมื่อสกิลถูกบล็อกเพราะเป็นธาตุแพ้ทาง */
export function getWeakElementBlockReason(heroId: string, skillId: string): string | null {
  if (!isSkillWeakAgainstHero(heroId, skillId)) return null;
  const heroMeta = HERO_MAP.get(heroId);
  const skillElement = SKILL_ELEMENT_MAP.get(skillId) || '';
  const heroEl = heroMeta ? ELEMENT_DEF_MAP.get(heroMeta.element) : undefined;
  const skEl = ELEMENT_DEF_MAP.get(skillElement);
  return `สัตว์เลี้ยงธาตุ${heroEl?.icon || ''}${heroEl?.name || heroMeta?.element || ''} ไม่สามารถใส่สกิลธาตุ${skEl?.icon || ''}${skEl?.name || skillElement} ได้ (ธาตุแพ้ทาง)`;
}

/** ตรวจสอบว่าสกิลเป็นระดับ L หรือ AOE ของธาตุอื่น (สัตว์ต่างธาตุใส่ได้เฉพาะ S และ M ส่วนสายไร้ธาตุใส่ได้ทุก Tier) */
export function isOffElementHighTierBlockedForHero(heroId: string, skillId: string): boolean {
  if (!heroId || !skillId) return false;
  const heroMeta = HERO_MAP.get(heroId);
  const skMeta = SKILL_META_MAP.get(skillId);
  if (!heroMeta || !skMeta) return false;
  if (!skMeta.element || skMeta.element === 'neutral') return false;
  if (skMeta.element === heroMeta.element) return false;
  return skMeta.tier === 'L' || skMeta.tier === 'AOE' || skMeta.isAoe;
}

/** ตรวจสอบรวมว่าสกิลนี้ถูกจำกัดไม่ให้สัตว์เลี้ยงตัวนี้สวมใส่หรือไม่ (ธาตุแพ้ทาง หรือ สกิลระดับ L/AOE ต่างธาตุ) */
export function isSkillRestrictedForHero(heroId: string, skillId: string): boolean {
  return isSkillWeakAgainstHero(heroId, skillId) || isOffElementHighTierBlockedForHero(heroId, skillId);
}

/** ข้อความอธิบายเหตุผลรวมเมื่อสกิลถูกจำกัดธาตุหรือระดับ Tier ต่างธาตุ */
export function getSkillElementRestrictionReason(heroId: string, skillId: string): string | null {
  const weakReason = getWeakElementBlockReason(heroId, skillId);
  if (weakReason) return weakReason;
  if (!isOffElementHighTierBlockedForHero(heroId, skillId)) return null;
  const skMeta = SKILL_META_MAP.get(skillId);
  const skEl = skMeta ? ELEMENT_DEF_MAP.get(skMeta.element) : undefined;
  const tierLabel = skMeta?.isAoe || skMeta?.tier === 'AOE' ? 'โจมตีหมู่/ทีม (AOE)' : `ระดับ ${skMeta?.tier || 'L'}`;
  return `สกิล${tierLabel} ธาตุ${skEl?.icon || ''}${skEl?.name || skMeta?.element || ''} สวมใส่ได้เฉพาะสัตว์เลี้ยงธาตุ${skEl?.name || skMeta?.element || ''}เท่านั้น (ต่างธาตุใส่ได้เฉพาะระดับ S และ M)`;
}

export type SkillTier = 'S' | 'M' | 'L' | 'AOE';

export interface AutoEquipSkillsOptions {
  forceRebuild?: boolean;
}

export interface AutoEquipSkillsResult {
  success: boolean;
  changed: boolean;
  equippedSkills: string[];
  newlyEquippedCount: number;
  replacedCount: number;
  message: string;
  error?: string;
}

/**
 * คำนวณคะแนนความเหมาะสมของสกิลสำหรับฮีโร่/สัตว์เลี้ยงแต่ละตัว (Priority Scoring Engine)
 * เกณฑ์การคิดคะแนน:
 * 1. ธาตุตรงกับสัตว์เลี้ยง: +50 คะแนน (ได้รับโบนัสโอกาสออกสกิล ×1.2 ในการรบจริง)
 * 2. เลเวลของสกิล: +10 คะแนนต่อเลเวล (Lv.1 - Lv.5)
 * 3. ระดับ Tier: L = +30, M = +20, S = +10
 * 4. Role & Archetype Synergy: +15 คะแนน (สายโจมตีชอบดาเมจ/คริ/พิษ/เผาไหม้, แทงค์ชอบเกราะ/ฟื้นฟู/ดิน)
 */
export function computeSkillScoreForHero(
  sk: SkillBoardItem,
  heroMeta: { element: string; role?: string; archetype?: string },
  skillLevel: number
): number {
  let score = 0;

  // 1. ธาตุตรงกับสัตว์เลี้ยง (+50 คะแนน)
  if (sk.element === heroMeta.element) {
    score += 50;
  }

  // 2. ระดับเลเวลของสกิล (+10 คะแนน ต่อเลเวล Lv.1 - Lv.5)
  score += Math.max(1, skillLevel) * 10;

  // 3. ระดับ Tier ของสกิล (Tier L: 30, Tier M: 20, Tier S: 10)
  if (sk.tier === 'L') score += 30;
  else if (sk.tier === 'M') score += 20;
  else score += 10;

  // 4. Role & Archetype Synergy (+15 คะแนน)
  const role = (heroMeta.role || '').toLowerCase();
  const desc = (sk.description || '').toLowerCase();
  const branch = (sk.branch || '').toLowerCase();

  if (role === 'striker' || role === 'assassin') {
    // สายโจมตี/ลอบสังหาร: เน้นดาเมจสูง, คริติคอล, ติดสถานะเผาไหม้/พิษ/เลือดออก หรือสายกายภาพ (martial)
    if (sk.damageMult >= 1.8) score += 10;
    if (
      desc.includes('เผาไหม้') ||
      desc.includes('พิษ') ||
      desc.includes('เลือดออก') ||
      desc.includes('คริติคอล') ||
      branch === 'martial'
    ) {
      score += 5;
    }
  } else if (role === 'tank') {
    // สายป้องกัน/แทงค์: เน้นโล่, เกราะ, ยั่วยุ, ต้านทาน, ฟื้นฟู, ธาตุดิน หรือสายเวชศาสตร์ (medical)
    if (
      desc.includes('เกราะ') ||
      desc.includes('ป้องกัน') ||
      desc.includes('ลดดาเมจ') ||
      desc.includes('ต้านทาน') ||
      branch === 'medical' ||
      sk.element === 'earth'
    ) {
      score += 15;
    }
  } else if (role === 'controller') {
    // สายควบคุม: เน้น CC, มึนงง, แช่แข็ง, ใบ้, ลด SP หรือสายเล่ห์เหลี่ยม (trick/secret)
    if (
      desc.includes('มึนงง') ||
      desc.includes('แช่แข็ง') ||
      desc.includes('ใบ้') ||
      desc.includes('ลด sp') ||
      branch === 'trick' ||
      branch === 'secret'
    ) {
      score += 15;
    }
  } else if (role === 'supporter') {
    // สายซัพพอร์ต: เน้นฮีลฟื้นฟู, บัฟทีม, เพิ่ม SP, ล้างสถานะ หรือสายเวชศาสตร์ (medical)
    if (
      desc.includes('ฟื้นฟู') ||
      desc.includes('เพิ่ม sp') ||
      desc.includes('ชำระล้าง') ||
      desc.includes('บัฟ') ||
      branch === 'medical' ||
      branch === 'catalyst'
    ) {
      score += 15;
    }
  }

  return score;
}

export interface SkillBoardItem {
  id: string;
  name: string;
  element: string;
  branch: string;
  tier: SkillTier;
  spCost: number;
  baseChance: number;
  damageMult: number;
  description: string;
  isUnlocked: boolean;
  level: number; // 0 if locked, 1-5 if unlocked
  unlockCost: {
    gold: number;
    books: number;
    crystals: number;
    stones?: number;
    stoneElement?: string | null;
  };
  levelUpCost: SkillLevelUpCost | null;
  prerequisiteSkillId?: string;
}

export interface SkillLevelUpCost {
  books: number;
  gold: number;
  stones: number;
  stoneElement: string | null;
}

export interface SkillRow {
  elementId: string;
  name: string;
  icon: string;
  category: 'element' | 'neutral';
  isUnlocked: boolean;
  unlockCostStones: number;
  skills: SkillBoardItem[];
}

export interface NeutralBranchDef {
  id: string;
  name: string;
  fullName: string;
  icon: string;
  description: string;
}

export const NEUTRAL_BRANCHES: NeutralBranchDef[] = [
  { id: 'martial', name: 'สายกระบวนท่า', fullName: '🥋 สายกระบวนท่า (Martial Arts)', icon: '🥋', description: 'ตีไร้ธาตุ & สถานะผิดปกติ' },
  { id: 'medical', name: 'สายพยาบาล', fullName: '💚 สายพยาบาล (Medical Arts)', icon: '💚', description: 'ฟื้นฟู HP & ล้างดีบัฟ & เติม SP' },
  { id: 'trick', name: 'สายเล่ห์กล', fullName: '🎭 สายเล่ห์กล (Trick Arts)', icon: '🎭', description: 'ตีเบา & ลดสถานะศัตรู & ตัด SP' },
  { id: 'catalyst', name: 'สายเร่งปฏิกิริยา', fullName: '⚡ สายเร่งปฏิกิริยา (Catalyst Arts)', icon: '⚡', description: 'เร่งบัฟ & เร่งเกจไม้ตาย' },
  { id: 'secret', name: 'สายวิชาลับ', fullName: '📜 สายวิชาลับ (Secret Arts)', icon: '📜', description: 'กลไกพิเศษ โต้กลับ & เงามายา' },
  { id: 'defense', name: 'สายวิชาป้องกัน', fullName: '🛡️ สายวิชาป้องกัน (Defense Arts)', icon: '🛡️', description: 'เคล็ดลับวิชาป้องกันความเสียหาย & ลดทอนดาเมจ' },
];

// ค่าใช้จ่ายในการปลดล็อกแถวธาตุ (ใช้หินธาตุ 3 ชิ้นสำหรับธาตุที่ไม่ได้ปลดฟรีเริ่มต้น)
export const ROW_UNLOCK_STONE_COST = 3;
export const FREE_STARTER_ROWS = [
  'fire',
  'wind',
  'earth',
  'neutral',
  'martial',
  'medical',
  'trick',
  'catalyst',
  'secret',
  'defense',
];

// สูตรค่าใช้จ่ายการปลดล็อกสกิลตาม Tier
export const SKILL_UNLOCK_COSTS: Record<SkillTier, { gold: number; books: number; crystals: number }> = {
  S: { gold: 200, books: 0, crystals: 0 },
  M: { gold: 400, books: 1, crystals: 0 },
  L: { gold: 800, books: 2, crystals: 10 },
  AOE: { gold: 600, books: 1, crystals: 0 },
};

// ค่าใช้จ่ายการปลดล็อกสกิลระดับ S2 (สายแทคติกทั้ง 12 ธาตุ + 6 ไร้ธาตุ): ต้องใช้คัมภีร์ + หินธาตุ/หินไร้ธาตุ + Gold
export const S2_SKILL_UNLOCK_COST = {
  gold: 250,
  books: 1,
  crystals: 0,
  stones: 2,
} as const;

// สูตรค่าใช้จ่ายการอัปเลเวลสกิล (Lv.1 -> Lv.5)
// สมดุลหินธาตุ (สัดส่วน 1:1 กับคัมภีร์ = 1 -> 2 -> 3 -> 5 ก้อน, รวม 11 ก้อนสำหรับ Lv.5 เทียบอัตราเฉลี่ยดรอป ~0.65 ก้อน/ด่าน):
// - Lv.1 -> Lv.2 (+5%): 1 คัมภีร์, 150 Gold, 1 หินธาตุ
// - Lv.2 -> Lv.3 (+5%): 2 คัมภีร์, 300 Gold, 2 หินธาตุ (รวม 3 ก้อน ตรงกับหินธาตุเริ่มต้นของฮีโร่เริ่มต้น)
// - Lv.3 -> Lv.4 (+5%): 3 คัมภีร์, 500 Gold, 3 หินธาตุ (เทียบเท่าค่าปลดแถวธาตุ)
// - Lv.4 -> Lv.5 (+10% Max): 5 คัมภีร์, 1,000 Gold, 5 หินธาตุ
export const SKILL_LEVEL_UP_COSTS: Record<number, { books: number; gold: number; stones: number }> = {
  2: { books: 1, gold: 150, stones: 1 },
  3: { books: 2, gold: 300, stones: 2 },
  4: { books: 3, gold: 500, stones: 3 },
  5: { books: 5, gold: 1000, stones: 5 },
};

export interface ElementStoneMeta {
  id: string;
  name: string;
  icon: string;
  label: string;
}

const ELEMENT_STONE_INFO_MAP = new Map<string, ElementStoneMeta>([
  ...((elementsData as { elements: Array<{ id: string; name: string; icon: string }> }).elements || []).map(el => [
    el.id,
    { id: el.id, name: el.name, icon: el.icon, label: `หินธาตุ${el.name}` },
  ] as const),
  ['neutral', { id: 'neutral', name: 'ไร้ธาตุ', icon: '⚪', label: 'หินไร้ธาตุ' }],
]);

/**
 * ดึงข้อมูลชื่อ ไอคอน และฉลากแสดงผลของหินธาตุแต่ละชนิด (รวมถึงหินไร้ธาตุ)
 */
export function getElementStoneMeta(elementId: string): ElementStoneMeta {
  return ELEMENT_STONE_INFO_MAP.get(elementId) || {
    id: elementId,
    name: elementId,
    icon: '💎',
    label: `หินธาตุ${elementId}`,
  };
}

/**
 * คำนวณค่าใช้จ่ายในการอัปเลเวลสกิลสำหรับสกิลเป้าหมาย (สกิลธาตุใช้หินธาตุประจำธาตุ, สายไร้ธาตุใช้หินไร้ธาตุ)
 */
export function getSkillLevelUpCostForSkill(element: string, targetLevel: number): SkillLevelUpCost | null {
  const baseCost = SKILL_LEVEL_UP_COSTS[targetLevel];
  if (!baseCost) return null;
  const stoneElement = element && element !== 'neutral' ? element : 'neutral';
  return {
    books: baseCost.books,
    gold: baseCost.gold,
    stones: baseCost.stones,
    stoneElement,
  };
}

export interface SkillBoardUnlockNoticeSummary {
  unlockableSkillCount: number;
  unlockableRowCount: number;
  levelUpReadySkillCount: number;
  totalUnlockableCount: number;
  unlockableSkillIds: string[];
  unlockableRowIds: string[];
  levelUpReadySkillIds: string[];
}

export class SkillBoardManager {
  /**
   * สรุปจำนวนสกิลและแถวสายวิชาที่พร้อมปลดล็อคหรืออัปเลเวลได้ทันทีในขณะนี้ (ไม่นับสกิลซ้ำข้ามแถว)
   */
  public getUnlockableNotificationSummary(): SkillBoardUnlockNoticeSummary {
    const unlockableSkillIds: string[] = [];
    const unlockableRowIds: string[] = [];
    const levelUpReadySkillIds: string[] = [];
    const seenSkillIds = new Set<string>();
    const seenLevelUpSkillIds = new Set<string>();
    const seenRowIds = new Set<string>();

    for (const row of this.getAllRows()) {
      if (!row.isUnlocked) {
        if (!seenRowIds.has(row.elementId) && this.canUnlockRow(row.elementId).canUnlock) {
          seenRowIds.add(row.elementId);
          unlockableRowIds.push(row.elementId);
        }
        continue;
      }

      for (const sk of row.skills) {
        if (!sk.isUnlocked) {
          if (!seenSkillIds.has(sk.id) && this.canUnlockSkill(sk.id).canUnlock) {
            seenSkillIds.add(sk.id);
            unlockableSkillIds.push(sk.id);
          }
        } else if (sk.level < 5) {
          if (!seenLevelUpSkillIds.has(sk.id) && this.canLevelUpSkill(sk.id).canLevelUp) {
            seenLevelUpSkillIds.add(sk.id);
            levelUpReadySkillIds.push(sk.id);
          }
        }
      }
    }

    const unlockableSkillCount = unlockableSkillIds.length;
    const unlockableRowCount = unlockableRowIds.length;
    const levelUpReadySkillCount = levelUpReadySkillIds.length;
    return {
      unlockableSkillCount,
      unlockableRowCount,
      levelUpReadySkillCount,
      totalUnlockableCount: unlockableSkillCount + unlockableRowCount + levelUpReadySkillCount,
      unlockableSkillIds,
      unlockableRowIds,
      levelUpReadySkillIds,
    };
  }

  /**
   * ดึงแถวสกิลทั้งหมด (11 แถวธาตุ + 5 แถวสายวิชาไร้ธาตุ = 16 แถว)
   */
  public getAllRows(): SkillRow[] {
    const save = saveManager.getData();
    const rows: SkillRow[] = [];

    // 1. แถววิชาประจำธาตุ 11 ธาตุหลัก
    for (const el of elementsData.elements) {
      const isUnlocked = save.unlockedElementRows.includes(el.id);
      const rowSkills = this.getSkillsForElement(el.id);
      rows.push({
        elementId: el.id,
        name: `ธาตุ${el.name}`,
        icon: el.icon,
        category: 'element',
        isUnlocked,
        unlockCostStones: FREE_STARTER_ROWS.includes(el.id) ? 0 : ROW_UNLOCK_STONE_COST,
        skills: rowSkills,
      });
    }

    // 2. แถวสายวิชาไร้ธาตุ 5 สาย (แยกแถวเดี่ยว ไม่เอามารวมกัน)
    for (const nb of NEUTRAL_BRANCHES) {
      const isUnlocked = save.unlockedElementRows.includes(nb.id) || save.unlockedElementRows.includes('neutral');
      const rowSkills = this.getSkillsForBranch(nb.id);
      rows.push({
        elementId: nb.id,
        name: nb.name,
        icon: nb.icon,
        category: 'neutral',
        isUnlocked,
        unlockCostStones: 0, // 5 สายไร้ธาตุเปิดฟรีทั้งหมดตามหลักการ GDD
        skills: rowSkills,
      });
    }

    return rows;
  }

  /**
   * ดึงข้อมูลแถวธาตุเฉพาะ
   */
  public getRow(elementId: string): SkillRow | undefined {
    return this.getAllRows().find(r => r.elementId === elementId);
  }

  /**
   * ตรวจสอบว่าสามารถปลดล็อกแถวธาตุได้หรือไม่
   */
  public canUnlockRow(elementId: string): { canUnlock: boolean; reason?: string } {
    const save = saveManager.getData();
    if (save.unlockedElementRows.includes(elementId)) {
      return { canUnlock: false, reason: 'แถวธาตุนี้ปลดล็อกแล้ว' };
    }

    if (FREE_STARTER_ROWS.includes(elementId)) {
      return { canUnlock: true };
    }

    const currentStones = save.inventory.elementStones[elementId] || 0;
    if (currentStones < ROW_UNLOCK_STONE_COST) {
      return {
        canUnlock: false,
        reason: `ต้องการหินธาตุ [${elementId}] ${ROW_UNLOCK_STONE_COST} ชิ้น (มีอยู่ ${currentStones} ชิ้น)`,
      };
    }

    return { canUnlock: true };
  }

  /**
   * ปลดล็อกแถวธาตุ
   */
  public unlockRow(elementId: string): { success: boolean; error?: string } {
    const check = this.canUnlockRow(elementId);
    if (!check.canUnlock) {
      return { success: false, error: check.reason };
    }

    const stoneCost = FREE_STARTER_ROWS.includes(elementId) ? 0 : ROW_UNLOCK_STONE_COST;
    return saveManager.unlockElementRow(elementId, stoneCost);
  }

  /**
   * ดึงข้อมูลสกิลแบบละเอียด
   */
  public getSkill(skillId: string): SkillBoardItem | undefined {
    const rawSkill = (skillsData.skills as Array<{
      id: string;
      name: string;
      element: string;
      tier: string;
      baseChance: number;
      damageMult: number;
      description: string;
      spCost?: number;
    }>).find(s => s.id === skillId);

    if (!rawSkill) return undefined;

    const save = saveManager.getData();
    const isUnlocked = save.unlockedSkills.includes(skillId);
    const level = isUnlocked ? (save.skillLevels[skillId] || 1) : 0;
    const branch = getSkillBranch(skillId);

    // กำหนดประเภท Tier ให้เป็นมาตรฐาน S, M, L, AOE
    let tier: SkillTier = 'S';
    if (skillId.endsWith('_aoe')) {
      tier = 'AOE';
    } else if (rawSkill.tier === 'L') {
      tier = 'L';
    } else if (rawSkill.tier === 'M') {
      tier = 'M';
    }

    const stoneElementForS2 = rawSkill.element && rawSkill.element !== 'neutral' ? rawSkill.element : 'neutral';
    const unlockCost = skillId.endsWith('_s2')
      ? {
          gold: S2_SKILL_UNLOCK_COST.gold,
          books: S2_SKILL_UNLOCK_COST.books,
          crystals: S2_SKILL_UNLOCK_COST.crystals,
          stones: S2_SKILL_UNLOCK_COST.stones,
          stoneElement: stoneElementForS2,
        }
      : {
          ...SKILL_UNLOCK_COSTS[tier],
          stones: 0,
          stoneElement: null,
        };
    const nextLevel = level < 5 ? level + 1 : 0;
    const levelUpCost = isUnlocked && nextLevel > 1
      ? getSkillLevelUpCostForSkill(rawSkill.element, nextLevel)
      : null;

    // คำนวณสกิลที่เป็นเงื่อนไขเบื้องต้น (Prerequisite)
    let prerequisiteSkillId: string | undefined;
    if (tier === 'M') {
      // ต้องการสกิล S ในสายเดียวกัน
      prerequisiteSkillId = this.findPrerequisiteSkill(skillId, 'S');
    } else if (tier === 'L') {
      // ต้องการสกิล M ในสายเดียวกัน
      prerequisiteSkillId = this.findPrerequisiteSkill(skillId, 'M');
    }

    const spCost = rawSkill.spCost ?? (tier === 'S' ? 20 : tier === 'M' ? 35 : 55);

    return {
      id: rawSkill.id,
      name: rawSkill.name,
      element: rawSkill.element,
      branch,
      tier,
      spCost,
      baseChance: rawSkill.baseChance,
      damageMult: rawSkill.damageMult,
      description: rawSkill.description,
      isUnlocked,
      level,
      unlockCost,
      levelUpCost,
      prerequisiteSkillId,
    };
  }

  /**
   * ตรวจสอบว่าสามารถปลดล็อกสกิลได้หรือไม่
   */
  public canUnlockSkill(skillId: string): { canUnlock: boolean; reason?: string } {
    const skill = this.getSkill(skillId);
    if (!skill) return { canUnlock: false, reason: 'ไม่พบสกิลในระบบ' };
    if (skill.isUnlocked) return { canUnlock: false, reason: 'สกิลนี้ปลดล็อกแล้ว' };

    const save = saveManager.getData();

    // 1. ตรวจสอบว่าแถวธาตุหรือแถวสายวิชาปลดล็อกหรือยัง
    const rowId = skill.element === 'neutral' ? skill.branch : skill.element;
    const isRowUnlocked = save.unlockedElementRows.includes(rowId) ||
      save.unlockedElementRows.includes(skill.element) ||
      (skill.element === 'neutral' && save.unlockedElementRows.includes('neutral'));

    if (!isRowUnlocked) {
      return { canUnlock: false, reason: `ต้องปลดล็อกแถวธาตุ [${rowId}] ก่อน` };
    }

    // 2. ตรวจสอบสกิลขั้นก่อนหน้า (Prerequisite: ปลดล็อกสกิลขั้นก่อนหน้าตัวใดตัวหนึ่งในสายเดียวกันก็ผ่าน เช่น S1 หรือ S2)
    if (skill.prerequisiteSkillId) {
      const reqTier: 'S' | 'M' | null = skill.tier === 'M' ? 'S' : skill.tier === 'L' ? 'M' : null;
      const hasAnyInReqTier = reqTier
        ? (skillsData.skills as Array<{ id: string; tier: string }>).some(
            s =>
              getSkillBranch(s.id) === skill.branch &&
              s.tier === reqTier &&
              !s.id.endsWith('_aoe') &&
              save.unlockedSkills.includes(s.id)
          )
        : save.unlockedSkills.includes(skill.prerequisiteSkillId);
      if (!hasAnyInReqTier) {
        const preSkill = this.getSkill(skill.prerequisiteSkillId);
        return {
          canUnlock: false,
          reason: `ต้องปลดล็อกสกิล [${preSkill?.name || skill.prerequisiteSkillId}] ก่อน`,
        };
      }
    }

    // 3. ตรวจสอบทรัพยากร
    if (save.inventory.gold < skill.unlockCost.gold) {
      return {
        canUnlock: false,
        reason: `เหรียญทองไม่พอ (ต้องการ ${skill.unlockCost.gold} Gold, มี ${save.inventory.gold} Gold)`,
      };
    }

    if (skill.unlockCost.books > 0) {
      const currentBooks = save.inventory.skillBooks[skillId] || 0;
      if (currentBooks < skill.unlockCost.books) {
        return {
          canUnlock: false,
          reason: `ต้องการคัมภีร์สกิล ${skill.unlockCost.books} เล่ม (มี ${currentBooks} เล่ม)`,
        };
      }
    }

    if (skill.unlockCost.crystals > 0) {
      if (save.inventory.crystals < skill.unlockCost.crystals) {
        return {
          canUnlock: false,
          reason: `ต้องการคริสตัล ${skill.unlockCost.crystals} ชิ้น (มี ${save.inventory.crystals} ชิ้น)`,
        };
      }
    }

    if ((skill.unlockCost.stones ?? 0) > 0 && skill.unlockCost.stoneElement) {
      const needStones = skill.unlockCost.stones!;
      const stoneEl = skill.unlockCost.stoneElement;
      const currentStones = save.inventory.elementStones?.[stoneEl] || 0;
      if (currentStones < needStones) {
        const stoneMeta = getElementStoneMeta(stoneEl);
        return {
          canUnlock: false,
          reason: `ต้องการ${stoneMeta.label} ${needStones} ก้อน (มี ${currentStones} ก้อน)`,
        };
      }
    }

    return { canUnlock: true };
  }

  /**
   * ปลดล็อกสกิล
   */
  public unlockSkill(skillId: string): { success: boolean; error?: string } {
    const check = this.canUnlockSkill(skillId);
    if (!check.canUnlock) {
      return { success: false, error: check.reason };
    }

    const skill = this.getSkill(skillId)!;

    // หักคริสตัลถ้ามี
    if (skill.unlockCost.crystals > 0) {
      if (!saveManager.consumeResources({ crystals: skill.unlockCost.crystals })) {
        return { success: false, error: 'คริสตัลไม่พอ' };
      }
    }

    return saveManager.unlockSkill(
      skillId,
      skill.unlockCost.gold,
      skill.unlockCost.books,
      skill.unlockCost.stones ?? 0,
      skill.unlockCost.stoneElement ?? undefined
    );
  }

  /**
   * ตรวจสอบว่าสามารถอัปเลเวลสกิลได้หรือไม่ (คัมภีร์ + Gold + หินธาตุสำหรับสกิลสายธาตุ)
   */
  public canLevelUpSkill(skillId: string): {
    canLevelUp: boolean;
    reason?: string;
    cost?: SkillLevelUpCost;
  } {
    const skill = this.getSkill(skillId);
    if (!skill) return { canLevelUp: false, reason: 'ไม่พบสกิลในระบบ' };
    if (!skill.isUnlocked) return { canLevelUp: false, reason: 'ต้องปลดล็อกสกิลก่อนอัปเลเวล' };
    if (skill.level >= 5) return { canLevelUp: false, reason: 'สกิลถึงระดับเลเวลสูงสุด (Lv.5) แล้ว' };

    const nextLevel = skill.level + 1;
    const cost = getSkillLevelUpCostForSkill(skill.element, nextLevel);
    if (!cost) return { canLevelUp: false, reason: 'ไม่พบข้อมูลค่าใช้จ่าย' };

    const save = saveManager.getData();
    if (save.inventory.gold < cost.gold) {
      return {
        canLevelUp: false,
        reason: `เหรียญทองไม่พอ (ต้องการ ${cost.gold} Gold, มี ${save.inventory.gold} Gold)`,
        cost,
      };
    }

    const currentBooks = save.inventory.skillBooks[skillId] || 0;
    if (currentBooks < cost.books) {
      return {
        canLevelUp: false,
        reason: `ต้องการคัมภีร์สกิล ${cost.books} เล่ม (มี ${currentBooks} เล่ม)`,
        cost,
      };
    }

    if (cost.stones > 0 && cost.stoneElement) {
      const currentStones = save.inventory.elementStones?.[cost.stoneElement] || 0;
      if (currentStones < cost.stones) {
        const stMeta = getElementStoneMeta(cost.stoneElement);
        return {
          canLevelUp: false,
          reason: `ต้องการ${stMeta.icon} ${stMeta.label} ${cost.stones} ก้อน (มี ${currentStones} ก้อน)`,
          cost,
        };
      }
    }

    return { canLevelUp: true, cost };
  }

  /**
   * อัปเลเวลสกิล (Lv.1 - Lv.5)
   */
  public levelUpSkill(skillId: string): { success: boolean; newLevel?: number; error?: string } {
    const check = this.canLevelUpSkill(skillId);
    if (!check.canLevelUp || !check.cost) {
      return { success: false, error: check.reason };
    }

    const save = saveManager.getData();
    save.inventory.gold -= check.cost.gold;
    save.inventory.skillBooks[skillId] = Math.max(0, (save.inventory.skillBooks[skillId] || 0) - check.cost.books);
    if (check.cost.stones > 0 && check.cost.stoneElement) {
      save.inventory.elementStones = save.inventory.elementStones || {};
      save.inventory.elementStones[check.cost.stoneElement] = Math.max(
        0,
        (save.inventory.elementStones[check.cost.stoneElement] || 0) - check.cost.stones
      );
    }

    const currentLevel = save.skillLevels[skillId] || 1;
    const newLevel = currentLevel + 1;
    save.skillLevels[skillId] = newLevel;
    saveManager.save();

    return { success: true, newLevel };
  }

  /**
   * คำนวณตัวคูณโบนัสพลังของสกิลตามระดับเลเวล (Lv.1 = ×1.00, Lv.5 = ×1.25)
   */
  public getSkillLevelDamageMultiplier(skillId: string): number {
    const level = saveManager.getSkillLevel(skillId);
    if (level <= 1) return 1.0;
    // เพิ่มดาเมจ +5% ต่อเลเวลที่เกิน 1 (Lv.2 = 1.05, Lv.3 = 1.10, Lv.4 = 1.15, Lv.5 = 1.25)
    return level === 5 ? 1.25 : 1 + (level - 1) * 0.05;
  }

  // ==========================================
  // การติดตั้งสกิลและตรวจสอบความถูกต้อง (Skill Loadout)
  // ==========================================

  /**
   * ตรวจสอบความถูกต้องของชุดสกิล 4 ช่อง
   * ตามเงื่อนไข:
   * 1. สกิลต้องปลดล็อกแล้วในบัญชี
   * 2. ห้ามมีสกิลซ้ำกัน
   * 3. ธาตุหรือสายเดียวกันใส่ได้ไม่เกิน 2 ท่า
   */
  public validateLoadout(skillIds: string[], heroId?: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const save = saveManager.getData();
    const seen = new Set<string>();
    const branchCounts = new Map<string, number>();

    const activeSkills = skillIds.filter(Boolean);
    if (activeSkills.length !== 4) {
      errors.push(`ต้องติดตั้งสกิลให้ครบ 4 ช่อง (ปัจจุบันมี ${activeSkills.length} ช่อง)`);
    }

    for (let i = 0; i < activeSkills.length; i++) {
      const id = activeSkills[i];

      // ตรวจสอบว่ามีสกิลนี้อยู่จริงไหม
      const sk = this.getSkill(id);
      if (!sk) {
        errors.push(`ช่องที่ ${i + 1}: ไม่พบสกิลรหัส [${id}] ในระบบ`);
        continue;
      }

      // ตรวจสอบว่าปลดล็อกหรือยัง
      if (!save.unlockedSkills.includes(id)) {
        errors.push(`ช่องที่ ${i + 1}: สกิล [${sk.name}] ยังไม่ได้ปลดล็อกในกระดานสกิล`);
      }

      // ตรวจสอบกฎจำกัดธาตุ (ธาตุแพ้ทาง และสกิลระดับ L/AOE ต่างธาตุ)
      if (heroId) {
        const restrictReason = getSkillElementRestrictionReason(heroId, id);
        if (restrictReason) {
          errors.push(`ช่องที่ ${i + 1}: ${restrictReason}`);
        }
      }

      // ตรวจสอบสกิลซ้ำ
      if (seen.has(id)) {
        errors.push(`ช่องที่ ${i + 1}: สกิล [${sk.name}] ถูกสวมใส่ซ้ำ`);
      }
      seen.add(id);

      // ตรวจสอบโควตาสาย/ธาตุละไม่เกิน 2 ท่า
      const branch = sk.branch;
      const count = (branchCounts.get(branch) || 0) + 1;
      branchCounts.set(branch, count);
      if (count > MAX_SKILLS_PER_BRANCH) {
        errors.push(`สาย [${branch}] สวมใส่เกินโควตา ${MAX_SKILLS_PER_BRANCH} ท่า`);
      }
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * ตรวจสอบความถูกต้องของการติดตั้งสกิลลงในช่องเป้าหมาย (0-3) ของฮีโร่
   * รองรับการติดตั้งทีละช่องสำหรับสัตว์เลี้ยงใหม่ที่ยังไม่มีสกิลครบ 4 ช่อง
   * กฎที่ตรวจสอบ:
   * 1. สกิลต้องปลดล็อกแล้วในกระดานสกิล
   * 2. ห้ามสวมใส่สกิลซ้ำกับช่องอื่น
   * 3. สายวิชาเดียวกันใส่ได้ไม่เกิน 2 ท่า
   */
  public validateSlotEquip(
    heroId: string,
    slotIdx: number,
    skillId: string
  ): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const save = saveManager.getData();
    const hero = save.ownedHeroes[heroId];
    if (!hero) {
      return { valid: false, errors: [`ไม่พบสัตว์เลี้ยง [${heroId}] ในคลัง`] };
    }

    if (slotIdx < 0 || slotIdx > 3) {
      return { valid: false, errors: [`ช่องเป้าหมายไม่ถูกต้อง (${slotIdx + 1})`] };
    }

    // กรณีถอดสกิลออก (unequip) ให้ผ่านได้เสมอ
    if (!skillId) {
      return { valid: true, errors: [] };
    }

    const sk = this.getSkill(skillId);
    if (!sk) {
      return { valid: false, errors: [`ไม่พบสกิลรหัส [${skillId}] ในระบบ`] };
    }

    if (!save.unlockedSkills.includes(skillId)) {
      return { valid: false, errors: [`สกิล [${sk.name}] ยังไม่ได้ปลดล็อกในกระดานสกิล`] };
    }

    // ตรวจสอบกฎจำกัดธาตุ (ธาตุแพ้ทาง และสกิลระดับ L/AOE ต่างธาตุ)
    const restrictReason = getSkillElementRestrictionReason(heroId, skillId);
    if (restrictReason) {
      return { valid: false, errors: [restrictReason] };
    }

    // ดึง 4 ช่องปัจจุบันของฮีโร่
    const currentSlots: string[] = [
      hero.customSkills[0] || '',
      hero.customSkills[1] || '',
      hero.customSkills[2] || '',
      hero.customSkills[3] || '',
    ];

    // ตรวจสอบว่าสกิลนี้ถูกสวมใส่ในช่องอื่นอยู่แล้วหรือไม่
    for (let i = 0; i < 4; i++) {
      if (i !== slotIdx && currentSlots[i] === skillId) {
        errors.push(`สกิล [${sk.name}] ถูกสวมใส่ในช่องที่ ${i + 1} แล้ว (ห้ามสวมใส่สกิลซ้ำ)`);
      }
    }

    // วางสกิลลงในช่องเป้าหมาย
    currentSlots[slotIdx] = skillId;

    // ตรวจสอบโควตาสาย/ธาตุละไม่เกิน 2 ท่า
    const branchCounts = new Map<string, number>();
    for (const sId of currentSlots) {
      if (!sId) continue;
      const sItem = this.getSkill(sId);
      if (!sItem) continue;
      const count = (branchCounts.get(sItem.branch) || 0) + 1;
      branchCounts.set(sItem.branch, count);
      if (count > MAX_SKILLS_PER_BRANCH) {
        errors.push(`สายวิชา [${sItem.branch}] สวมใส่เกินโควตา ${MAX_SKILLS_PER_BRANCH} ท่า`);
        break;
      }
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * ติดตั้งสกิลลงในช่องเป้าหมาย (0-3) ของสัตว์เลี้ยง
   * รองรับการใส่สกิลทีละช่องสำหรับสัตว์เลี้ยงใหม่
   */
  public equipSkillToSlot(
    heroId: string,
    slotIdx: number,
    skillId: string
  ): { success: boolean; error?: string } {
    const check = this.validateSlotEquip(heroId, slotIdx, skillId);
    if (!check.valid) {
      return { success: false, error: check.errors.join(' | ') };
    }

    const save = saveManager.getData();
    const hero = save.ownedHeroes[heroId];
    if (!hero) return { success: false, error: `ไม่พบสัตว์เลี้ยง [${heroId}]` };

    const newSlots: string[] = [
      hero.customSkills[0] || '',
      hero.customSkills[1] || '',
      hero.customSkills[2] || '',
      hero.customSkills[3] || '',
    ];
    newSlots[slotIdx] = skillId;

    return saveManager.setHeroSkills(heroId, newSlots);
  }

  /**
   * ติดตั้งชุดสกิลให้กับฮีโร่
   */
  public equipSkillsToHero(
    heroId: string,
    skillIds: string[],
    allowPartial = false
  ): { success: boolean; error?: string } {
    const activeSkills = skillIds.filter(Boolean);

    // หากส่งมาครบ 4 ช่อง หรือไม่อนุญาตให้เว้นว่าง
    if (activeSkills.length === 4 || !allowPartial) {
      const check = this.validateLoadout(skillIds, heroId);
      if (!check.valid) {
        return { success: false, error: check.errors.join(' | ') };
      }
      return saveManager.setHeroSkills(heroId, skillIds);
    }

    // กรณีอนุญาต partial loadout
    const save = saveManager.getData();
    const seen = new Set<string>();
    const branchCounts = new Map<string, number>();

    for (let i = 0; i < skillIds.length; i++) {
      const id = skillIds[i];
      if (!id) continue;
      const sk = this.getSkill(id);
      if (!sk) return { success: false, error: `ช่องที่ ${i + 1}: ไม่พบสกิลรหัส [${id}]` };
      if (!save.unlockedSkills.includes(id)) return { success: false, error: `ช่องที่ ${i + 1}: สกิล [${sk.name}] ยังไม่ได้ปลดล็อก` };
      const restrictReason = getSkillElementRestrictionReason(heroId, id);
      if (restrictReason) return { success: false, error: `ช่องที่ ${i + 1}: ${restrictReason}` };
      if (seen.has(id)) return { success: false, error: `สกิล [${sk.name}] ถูกสวมใส่ซ้ำ` };
      seen.add(id);
      const count = (branchCounts.get(sk.branch) || 0) + 1;
      branchCounts.set(sk.branch, count);
      if (count > MAX_SKILLS_PER_BRANCH) return { success: false, error: `สาย [${sk.branch}] สวมใส่เกินโควตา ${MAX_SKILLS_PER_BRANCH} ท่า` };
    }

    const newSlots: string[] = [
      skillIds[0] || '',
      skillIds[1] || '',
      skillIds[2] || '',
      skillIds[3] || '',
    ];
    return saveManager.setHeroSkills(heroId, newSlots);
  }

  // ==========================================
  // ระบบ Skill Presets (พรีเซตสกิล)
  // ==========================================

  public getPresets(): SkillPreset[] {
    const presetsObj = saveManager.getSkillPresets();
    return Object.values(presetsObj).sort((a, b) => a.createdAt - b.createdAt);
  }

  public getPreset(presetId: string): SkillPreset | undefined {
    return saveManager.getSkillPresets()[presetId];
  }

  public createPreset(
    id: string,
    name: string,
    skills: [string, string, string, string],
    description?: string
  ): { success: boolean; preset?: SkillPreset; error?: string } {
    const check = this.validateLoadout(skills);
    if (!check.valid) {
      return { success: false, error: check.errors.join(' | ') };
    }

    const preset: SkillPreset = {
      id,
      name,
      description,
      skills,
      createdAt: Date.now(),
    };

    saveManager.saveSkillPreset(preset);
    return { success: true, preset };
  }

  public applyPresetToHero(heroId: string, presetId: string): { success: boolean; error?: string } {
    const preset = this.getPreset(presetId);
    if (!preset) return { success: false, error: 'ไม่พบพรีเซตสกิลนี้' };

    return this.equipSkillsToHero(heroId, preset.skills);
  }

  public deletePreset(presetId: string): { success: boolean; error?: string } {
    const res = saveManager.deleteSkillPreset(presetId);
    if (!res) return { success: false, error: 'ไม่พบพรีเซตที่ต้องการลบ' };
    return { success: true };
  }

  // ==========================================
  // ระบบจัดเรียงสกิลอัตโนมัติ (Smart Auto-Equip Engine)
  // ==========================================

  /**
   * จัดเรียงและติดตั้งสกิล 4 ช่องอัตโนมัติสำหรับสัตว์เลี้ยง (Smart Auto-Equip Engine)
   * คัดเลือกสกิลที่ดีที่สุดจากคลังที่ปลดล็อกแล้ว โดยคำนึงถึง:
   * 1. กฎกติกา: ปลดล็อกแล้ว, ห้ามซ้ำ, ธาตุ/สายวิชาละไม่เกิน 2 ท่า (MAX_SKILLS_PER_BRANCH = 2)
   * 2. ความเข้ากันได้: ธาตุตรง (+โบนัสโอกาสออกสกิล ×1.2), เลเวลสกิล (Lv.1-5), Tier (S/M/L), Role Synergy
   * 3. การเติมเต็มช่องว่าง (Fill Empty Slots) หรือการอัปเกรดเป็นชุดที่ดีกว่า
   */
  public autoEquipSkills(
    heroId: string,
    options?: AutoEquipSkillsOptions
  ): AutoEquipSkillsResult {
    const save = saveManager.getData();
    const hero = save.ownedHeroes[heroId];
    if (!hero) {
      return {
        success: false,
        changed: false,
        equippedSkills: [],
        newlyEquippedCount: 0,
        replacedCount: 0,
        message: `ไม่พบสัตว์เลี้ยง [${heroId}] ในคลังครอบครอง`,
        error: 'HERO_NOT_FOUND',
      };
    }

    const unlockedSkillIds = (save.unlockedSkills || []).filter(id => Boolean(this.getSkill(id)));
    if (unlockedSkillIds.length === 0) {
      return {
        success: false,
        changed: false,
        equippedSkills: [...(hero.customSkills || [])],
        newlyEquippedCount: 0,
        replacedCount: 0,
        message: 'ยังไม่มีสกิลที่ปลดล็อกในบัญชีของคุณ',
        error: 'NO_UNLOCKED_SKILLS',
      };
    }

    const heroMeta: HeroMetaDef = HERO_MAP.get(heroId) || {
      id: heroId,
      name: heroId,
      element: 'neutral',
      role: 'Striker',
      archetype: 'ATK',
    };

    // 4 ช่องปัจจุบันของฮีโร่
    const currentSlots: string[] = [
      hero.customSkills?.[0] || '',
      hero.customSkills?.[1] || '',
      hero.customSkills?.[2] || '',
      hero.customSkills?.[3] || '',
    ];
    const currentFilledCount = currentSlots.filter(Boolean).length;

    // คำนวณคะแนนของสกิลที่ปลดล็อกแล้วทั้งหมด (ตัดสกิลธาตุแพ้ทางและสกิลระดับ L/AOE ต่างธาตุออกเสมอ)
    const candidateList = unlockedSkillIds
      .filter(skId => !isSkillRestrictedForHero(heroId, skId))
      .map(skId => {
        const sk = this.getSkill(skId)!;
        const level = saveManager.getSkillLevel(skId);
        const score = computeSkillScoreForHero(sk, heroMeta, level);
        return { sk, level, score };
      });
    // เรียงลำดับตามคะแนนความเหมาะสมสูงสุดลงมา
    candidateList.sort((a, b) => b.score - a.score);

    // ฟังก์ชันช่วยเลือกสกิลที่เหมาะสมที่สุดตามกฎ MAX_SKILLS_PER_BRANCH = 2
    const pickOptimalSkills = (maxCount = 4): string[] => {
      const chosen: string[] = [];
      const branchCounts = new Map<string, number>();

      for (const item of candidateList) {
        if (chosen.length >= maxCount) break;
        const branch = item.sk.branch;
        const count = branchCounts.get(branch) || 0;
        if (count < MAX_SKILLS_PER_BRANCH) {
          chosen.push(item.sk.id);
          branchCounts.set(branch, count + 1);
        }
      }
      return chosen;
    };

    let targetSlots: string[] = [];
    let newlyEquippedCount = 0;
    let replacedCount = 0;

    const hasIllegalWeakInCurrent = currentSlots.some(sId => Boolean(sId) && isSkillRestrictedForHero(heroId, sId));

    if (options?.forceRebuild) {
      // โหมดบังคับสร้างใหม่ทั้งหมด (Force Rebuild)
      const optimal = pickOptimalSkills(4);
      targetSlots = [
        optimal[0] || '',
        optimal[1] || '',
        optimal[2] || '',
        optimal[3] || '',
      ];
    } else if (currentFilledCount < 4 || hasIllegalWeakInCurrent) {
      // โหมดเติมเต็มช่องว่าง (Fill Empty Slots) หรือแทนที่สกิลที่ไม่เข้ากฎธาตุเดิม
      // ตรวจสอบและเก็บรักษาช่องที่ใส่สกิลถูกต้องไว้
      const preservedSlots: string[] = ['', '', '', ''];
      const seenSkills = new Set<string>();
      const branchCounts = new Map<string, number>();

      for (let i = 0; i < 4; i++) {
        const sId = currentSlots[i];
        if (!sId) continue;
        const sk = this.getSkill(sId);
        if (!sk || !unlockedSkillIds.includes(sId) || seenSkills.has(sId) || isSkillRestrictedForHero(heroId, sId)) {
          // สกิลไม่ถูกต้อง ซ้ำ หรือติดกฎจำกัดธาตุ จะถูกล้างเพื่อให้เลือกใหม่
          continue;
        }
        const b = sk.branch;
        const count = branchCounts.get(b) || 0;
        if (count >= MAX_SKILLS_PER_BRANCH) {
          // สกิลในสายนี้เกินโควตา จะถูกล้างเพื่อให้เลือกใหม่
          continue;
        }
        branchCounts.set(b, count + 1);
        seenSkills.add(sId);
        preservedSlots[i] = sId;
      }

      // นำ candidate มาเติมใส่ช่องว่าง
      for (let i = 0; i < 4; i++) {
        if (!preservedSlots[i]) {
          const nextCand = candidateList.find(c =>
            !seenSkills.has(c.sk.id) &&
            (branchCounts.get(c.sk.branch) || 0) < MAX_SKILLS_PER_BRANCH
          );
          if (nextCand) {
            preservedSlots[i] = nextCand.sk.id;
            seenSkills.add(nextCand.sk.id);
            branchCounts.set(nextCand.sk.branch, (branchCounts.get(nextCand.sk.branch) || 0) + 1);
          }
        }
      }
      targetSlots = preservedSlots;
    } else {
      // กรณีใส่ครบ 4 ช่องอยู่แล้ว (currentFilledCount === 4)
      // คำนวณคะแนนของชุดปัจจุบัน
      let currentTotalScore = 0;
      for (const sId of currentSlots) {
        const item = candidateList.find(c => c.sk.id === sId);
        currentTotalScore += item ? item.score : 0;
      }

      const optimal = pickOptimalSkills(4);
      let optimalTotalScore = 0;
      for (const sId of optimal) {
        const item = candidateList.find(c => c.sk.id === sId);
        optimalTotalScore += item ? item.score : 0;
      }

      // ถ้าชุดปัจจุบันมีคะแนนเท่ากับหรือมากกว่า optimal แสดงว่าเป็นชุดที่ดีที่สุดแล้ว
      if (optimalTotalScore <= currentTotalScore) {
        return {
          success: true,
          changed: false,
          equippedSkills: currentSlots,
          newlyEquippedCount: 0,
          replacedCount: 0,
          message: 'สัตว์เลี้ยงติดตั้งชุดสกิลที่ดีที่สุดครบทั้ง 4 ช่องอยู่แล้ว',
        };
      }

      // หากมีชุดที่ดีกว่า ให้อัปเกรดเป็น optimal
      targetSlots = [
        optimal[0] || '',
        optimal[1] || '',
        optimal[2] || '',
        optimal[3] || '',
      ];
    }

    // คำนวณจำนวนช่องที่เพิ่มใหม่หรือถูกแทนที่
    for (let i = 0; i < 4; i++) {
      const oldId = currentSlots[i];
      const newId = targetSlots[i];
      if (!oldId && newId) newlyEquippedCount++;
      else if (oldId && newId && oldId !== newId) replacedCount++;
    }

    const isChanged = newlyEquippedCount > 0 || replacedCount > 0;
    if (!isChanged) {
      return {
        success: true,
        changed: false,
        equippedSkills: currentSlots,
        newlyEquippedCount: 0,
        replacedCount: 0,
        message: 'สัตว์เลี้ยงติดตั้งชุดสกิลที่ดีที่สุดครบทั้ง 4 ช่องอยู่แล้ว',
      };
    }

    // บันทึกเข้า SaveData
    const saveRes = saveManager.setHeroSkills(heroId, targetSlots);
    if (!saveRes.success) {
      return {
        success: false,
        changed: false,
        equippedSkills: currentSlots,
        newlyEquippedCount: 0,
        replacedCount: 0,
        message: `บันทึกชุดสกิลไม่สำเร็จ: ${saveRes.error}`,
        error: saveRes.error,
      };
    }

    // ดึงชื่อสกิลเพื่อแสดงผลในข้อความ
    const activeSkillNames = targetSlots
      .filter(Boolean)
      .map(id => this.getSkill(id)?.name || id)
      .join(', ');

    let msg = '';
    if (newlyEquippedCount > 0 && replacedCount === 0) {
      msg = `⚡ ติดตั้งสกิลอัตโนมัติ ${targetSlots.filter(Boolean).length} ช่องสำเร็จ: [${activeSkillNames}]`;
    } else if (replacedCount > 0 && newlyEquippedCount === 0) {
      msg = `⚡ อัปเกรดและจัดเรียงสกิลที่ดีกว่า ${replacedCount} ช่องสำเร็จ: [${activeSkillNames}]`;
    } else {
      msg = `⚡ จัดเรียงสกิลอัตโนมัติสำเร็จ: [${activeSkillNames}]`;
    }

    return {
      success: true,
      changed: true,
      equippedSkills: targetSlots,
      newlyEquippedCount,
      replacedCount,
      message: msg,
    };
  }

  // ==========================================
  // Helper Methods
  // ==========================================

  private getSkillsForElement(elementId: string): SkillBoardItem[] {
    const all = (skillsData.skills as Array<{ id: string; element: string }>).filter(s => s.element === elementId);
    return all.map(s => this.getSkill(s.id)!).filter(Boolean);
  }

  public getSkillsForBranch(branchId: string): SkillBoardItem[] {
    const all = (skillsData.skills as Array<{ id: string; element: string }>).filter(s => {
      if (s.element !== 'neutral') return s.element === branchId;
      return getSkillBranch(s.id) === branchId;
    });
    return all.map(s => this.getSkill(s.id)!).filter(Boolean);
  }

  private findPrerequisiteSkill(skillId: string, targetTier: 'S' | 'M'): string | undefined {
    const currentBranch = getSkillBranch(skillId);
    const candidate = (skillsData.skills as Array<{ id: string; tier: string }>)
      .filter(s => getSkillBranch(s.id) === currentBranch && s.tier === targetTier)
      .map(s => s.id)[0];
    return candidate;
  }
}

// Instance หลักแบบ Singleton
export const skillBoardManager = new SkillBoardManager();

/**
 * ฟังก์ชันผู้ช่วยภายนอกสำหรับจัดเรียงและติดตั้งสกิลอัตโนมัติ
 */
export function autoEquipHeroSkills(
  heroId: string,
  options?: AutoEquipSkillsOptions
): AutoEquipSkillsResult {
  return skillBoardManager.autoEquipSkills(heroId, options);
}

