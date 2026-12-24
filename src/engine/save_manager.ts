/**
 * SaveManager: ระบบจัดการโปรไฟล์ผู้เล่น คลังทรัพยากร และการบันทึกสถานะลงใน LocalStorage
 * พัฒนาขึ้นสำหรับ Phase 2: Graybox Core Loop ตามเอกสาร GDD:
 * - 08_hatching_system.md
 * - 09_progression.md
 * - 11_economy_monetization.md
 * - 18_dev_phases.md
 */

import heroesData from '../data/heroes.json';
import skillsData from '../data/skills.json';
import elementsData from '../data/elements.json';
import { codexManager } from './codex_manager';
import {
  getDeterministicInitialNature,
  isValidPlayerNatureId,
  rollRandomPetNature,
  type PlayerPetNatureId,
  type ResearchFocusCategory,
} from './pet_nature';
import { isValidBattleItemId, type BattleItemId } from './battle_items';
import { isValidResearchItemId, type ResearchItemId } from './research_items';
import type { WandId } from './wand_manager';
import {
  equipmentManager,
  type AccessoryItem,
  type AccessorySlot,
  type EnhanceResult,
  type EnchantResult,
  type EnchantOptions,
  type SalvageResult,
  type BatchSalvageResult,
} from './equipment_manager';
import {
  craftingManager,
  type CraftResult,
  type CraftOptions,
} from './crafting_manager';

export type Rarity = 'B' | 'A' | 'S' | 'SS';
export type EggType = 'normal' | 'gold' | 'mythic';
export type GridRow = 'front' | 'mid' | 'back';

/** กติกาจำกัดสายการต่อสู้ต่อ 1 ทีม: ลงสายเดียวกันได้สูงสุดไม่เกิน 2 ตัว (เช่น Tank ไม่เกิน 2 ตัว) */
export const MAX_SAME_ROLE_PER_TEAM = 2;

const HERO_ROLE_BY_ID: Record<string, string> = {};
for (const h of (heroesData.heroes as Array<{ id: string; role?: string }>)) {
  if (h?.id && h.role) {
    HERO_ROLE_BY_ID[h.id] = h.role;
  }
}

export const HERO_ROLE_LABELS_TH: Record<string, string> = {
  Tank: 'แทงก์ (Tank)',
  Striker: 'สไตรเกอร์ (Striker)',
  Assassin: 'แอสซาซิน (Assassin)',
  Controller: 'คอนโทรลเลอร์ (Controller)',
  Supporter: 'ซัพพอร์ต (Supporter)',
  Bruiser: 'บรูเซอร์ (Bruiser)',
};

export function getHeroCombatRole(heroId: string): string {
  return HERO_ROLE_BY_ID[heroId] || 'Striker';
}

export interface TeamRoleLimitResult {
  valid: boolean;
  counts: Record<string, number>;
  violatedRole?: string;
  violatedCount?: number;
  error?: string;
}

/**
 * ตรวจสอบเงื่อนไขจำกัดสายการต่อสู้ในทีม: ห้ามลงตัวละครสายเดียวกันเกิน maxPerRole (ค่าเริ่มต้น 2 ตัว)
 */
export function validateTeamRoleLimit(
  heroIds: Array<string | null | undefined>,
  maxPerRole: number = MAX_SAME_ROLE_PER_TEAM
): TeamRoleLimitResult {
  const counts: Record<string, number> = {};
  for (const id of heroIds) {
    if (!id) continue;
    const role = getHeroCombatRole(id);
    counts[role] = (counts[role] || 0) + 1;
    if (counts[role] > maxPerRole) {
      const label = HERO_ROLE_LABELS_TH[role] || role;
      return {
        valid: false,
        counts,
        violatedRole: role,
        violatedCount: counts[role],
        error: `จำกัดสายการต่อสู้ไม่เกิน ${maxPerRole} ตัวต่อสาย (ไม่สามารถลงสาย ${label} เกิน ${maxPerRole} ตัวได้)`,
      };
    }
  }
  return { valid: true, counts };
}

export interface EquippedAccessories {
  bracelet?: string; // instanceId
  necklace?: string; // instanceId
  ring_left?: string; // instanceId
  ring_right?: string; // instanceId
}

export interface OwnedHeroData {
  heroId: string;
  level: number; // 1 ถึง 50
  stars: number; // 1 ถึง 5
  exp: number; // EXP สะสมในเลเวลปัจจุบัน
  customSkills: string[]; // สกิล 4 ช่องที่สวมใส่
  preferredRow: GridRow;
  equippedAccessories?: EquippedAccessories;
  /** นิสัยประจำตัวสัตว์เลี้ยง (สุ่มตั้งแต่เปิดไข่ และวิจัยเปลี่ยนได้ในห้องวิจัยมอนสเตอร์) */
  natureId?: PlayerPetNatureId;
  /** เลเวลนิสัยจากการวิจัยพฤติกรรมเชิงลึก (Lv.1..5) */
  natureLevel?: number;
  /** เลเวลนักสำรวจจากการวิจัยเชิงสำรวจ (Lv.0..5 แยกจาก LV ต่อสู้) */
  expeditionLevel?: number;
  /** เลเวลศักยภาพ Ability จากการวิจัยปรับพันธุกรรม (Lv.0..5) */
  abilityLevel?: number;
  /** ขั้นการจุติ / เกิดใหม่ (0..5 — วิจัยการกำเนิดใหม่ที่ห้องวิจัยเมื่อถึง Lv.100+) */
  rebirthCount?: number;
  /** ไอเท็มยุทธภัณฑ์ที่สัตว์เลี้ยงถือเข้าสนาม (1 ช่อง • ทำงานอัตโนมัติ 1 ครั้ง/ไฟต์) */
  heldItemId?: BattleItemId | null;
}

/**
 * ดึงรหัสสกิลประจำธาตุเริ่มต้นระดับ Tier S (เช่น fire_s, water_s, wind_s)
 */
export function getDefaultElementalSkillS(element: string): string {
  const map: Record<string, string> = {
    fire: 'fire_s',
    water: 'water_s',
    wind: 'wind_s',
    earth: 'earth_s',
    lightning: 'lightning_s',
    ice: 'ice_s',
    plant: 'plant_s',
    poison: 'poison_s',
    dark: 'dark_s',
    light: 'light_s',
    psychic: 'psychic_s',
    metal: 'metal_s',
  };
  return map[element] || 'fire_s';
}

/** สกิลเริ่มต้น 18 สกิลแรกระดับ Tier S ทั้งสายธาตุและสายไร้ธาตุ */
export const INITIAL_UNLOCKED_SKILLS: string[] = [
  'fire_s', 'water_s', 'wind_s', 'earth_s', 'lightning_s', 'ice_s', 'plant_s', 'poison_s', 'dark_s', 'light_s', 'psychic_s', 'metal_s',
  'martial_s', 'medical_s', 'trick_s', 'catalyst_s', 'secret_s', 'defense_s'
];

/** แถววิชาเริ่มต้น 18 แถว (12 ธาตุ + 6 ไร้ธาตุ) */
export const INITIAL_UNLOCKED_ELEMENT_ROWS: string[] = [
  'fire', 'water', 'wind', 'earth', 'lightning', 'ice', 'plant', 'poison', 'dark', 'light', 'psychic', 'metal',
  'martial', 'medical', 'trick', 'catalyst', 'secret', 'defense', 'neutral'
];

export interface IncubatorSlot {
  slotIndex: number; // 0 หรือ 1
  eggType: EggType;
  startTime: number; // Timestamp (ms)
  durationMs: number; // ระยะเวลาในการฟักทั้งหมด (ms)
}

export interface StageClearRecord {
  stageId: string; // เช่น "stage_1_1"
  stars: number; // 1-3 ดาว
  clearedAt: number; // Timestamp (ms)
  firstClearClaimed: boolean;
}

export interface DungeonFloorClearRecord {
  floorId: string;
  stars: number; // 1-3 ดาว
  bestRounds: number;
  clearedAt: number;
  clearCount: number;
}

export interface DungeonProgressData {
  lastResetDate: string; // 'YYYY-MM-DD' ตามเวลาท้องถิ่น
  dailyClearsUsed: Record<string, number>; // { [dungeonId]: count }
  clearedFloors: Record<string, DungeonFloorClearRecord>; // { [floorId]: record }
  unlockedLoreIds: string[]; // บันทึกความทรงจำลับที่ปลดล็อกแล้ว
  bonusRiftAvailable?: {
    dungeonId: string;
    expiresDate: string;
  } | null;
}

export interface QuestProgressData {
  dailyKey: string; // 'YYYY-MM-DD' หลังตัดรอบ 04:00 น.
  dailyPoints: number;
  dailyProgress: Record<string, number>;
  dailyClaimed: Record<string, boolean>;
  dailyChestsClaimed: number[];
  weeklyKey: string; // 'YYYY-MM-DD' วันจันทร์ของสัปดาห์ หลังตัดรอบ 04:00 น.
  weeklyPoints: number;
  weeklyDailyChestDays: number; // จำนวนวันที่เปิดหีบรายวัน 100 แต้มในสัปดาห์นี้ (สูงสุด 7)
  weeklyProgress: Record<string, number>;
  weeklyClaimed: Record<string, boolean>;
  weeklyChestsClaimed: number[];
}

export interface SideQuestProgressData {
  /** ความคืบหน้าปัจจุบันของแต่ละเควสย่อยประจำบท { [questId]: count } */
  progress: Record<string, number>;
  /** รายการรหัสเควสย่อยที่รับรางวัลถาวรไปแล้ว (One-Time) */
  claimedQuestIds: string[];
  /** รายการเลขบท (1..10) ที่กดรับหีบตราผู้พิทักษ์ประจำบท (5/5) ไปแล้ว */
  claimedChapterChests: number[];
}

export interface CampaignSweepProgressData {
  /** วันที่รอบปัจจุบัน (รีเซ็ต 04:00 น. เวลาท้องถิ่น) */
  dailyKey: string;
  /** จำนวนโควต้าฟรีรวมที่ใช้ไปแล้ววันนี้ (สูงสุด 5 ครั้ง/วัน) */
  dailyUsedTotal: number;
  /** จำนวนครั้งที่ล้างด่านไปแล้วรายด่านวันนี้ (สูงสุด 2 ครั้ง/ด่าน/วัน) */
  dailyUsedByStage: Record<string, number>;
}

export interface TowerWeeklySettlementReport {
  weekKey: string;
  settledFloor: number;
  rolledBackFrom: number;
  rolledBackTo: number;
  tierId: string;
  tierTitle: string;
  tierIcon: string;
  claimed: boolean;
}

export interface TowerProgressData {
  weeklyKey: string; // 'YYYY-MM-DD' วันจันทร์ของสัปดาห์ (ตัดรอบ 04:00 น.)
  dailyKey?: string; // 'YYYY-MM-DD' รอบวันปัจจุบัน (ตัดรอบ 04:00 น.) สำหรับจำกัดโควต้าพิชิตหอคอย 5 รอบ/วัน
  dailyClearsUsed?: number; // จำนวนครั้งที่ชนะผ่านชั้นด้วยโควต้าฟรีวันนี้ (0..5 • แพ้ไม่เสียรอบ)
  currentFloor: number; // ชั้นปัจจุบันที่พร้อมท้าทาย (1..101)
  highestFloorEver: number; // ชั้นสูงสุดตลอดกาลที่เคยผ่าน (0..100)
  highestFloorThisWeek: number; // ชั้นสูงสุดที่ผ่านแล้วในสัปดาห์นี้ (0..100)
  firstClearedFloors: number[]; // รายการชั้นที่รับรางวัล First Clear ถาวรไปแล้ว
  weeklyClearedFloors: number[]; // รายการชั้นที่ผ่านแล้วในสัปดาห์นี้
  weeklySettlementClaimed?: boolean; // รับรางวัลสรุปผลประจำสัปดาห์ของสัปดาห์ปัจจุบันแล้วหรือยัง
  pendingSettlement?: TowerWeeklySettlementReport | null; // รายงานสรุปผลเมื่อขึ้นสัปดาห์ใหม่
}

export type SaveGameplayEvent =
  | { type: 'campaign_win'; stageId: string; stars: number; isFirstClear: boolean; isNewThreeStar: boolean }
  | { type: 'tower_win'; floor: number }
  | { type: 'hero_level_up'; count: number }
  | { type: 'hero_star_up'; count: number }
  | { type: 'egg_placed'; count: number }
  | { type: 'egg_hatched'; count: number }
  | { type: 'skill_action'; kind: 'unlock' | 'level_up' | 'equip' }
  | { type: 'workshop_upgrade'; kind: 'enhance' | 'enchant' };

export type OmniShardsInventory = Record<Rarity, number>;

export type ExpeditionDurationHours = 2 | 6 | 12;

export interface ActiveExpeditionSlot {
  slotIndex: number; // 0..3
  zoneId: string;
  heroIds: string[]; // 1..3 สัตว์เลี้ยงที่ส่งออกสำรวจ
  durationHours: ExpeditionDurationHours;
  startTime: number; // Timestamp (ms)
  durationMs: number; // ระยะเวลารวม (ms) ลดได้ด้วยเข็มทิศเร่งเดินทาง
  yieldBonusPct: number; // โบนัสปริมาณสูงสุด +60%
  greatSuccessChancePct: number; // โอกาสสำเร็จยอดเยี่ยมสูงสุด 80%
}

export interface IdleYieldBoostState {
  bonusPct: number; // เช่น 30 = +30%
  expiresAt: number; // ms timestamp
  label: string;
}

export interface IdleProgressData {
  /** เวลาเริ่มต้นสะสมรอบปัจจุบัน (ms timestamp) */
  startedAt: number;
  /** เวลาล่าสุดที่เห็นผู้เล่น (กันการย้อนเวลาเครื่อง) */
  lastSeenAt: number;
  /** ชั่วโมงขยายเพดานสะสมพิเศษของรอบปัจจุบัน (จากนาฬิกาทรายค้างคืน +12 ชม./ชิ้น รวมเพดานสูงสุด 48 ชม.) */
  bonusCapHours: number;
  /** บัฟเพิ่มปริมาณทอง/เนื้อจากตะเกียงเก็บเกี่ยว */
  activeYieldBoost?: IdleYieldBoostState | null;
  /** รหัสวันปัจจุบัน (YYYY-MM-DD) สำหรับรีเซ็ตโควต้ารายวัน */
  dailyResetKey: string;
  /** จำนวนชั่วโมง Idle ที่รับไปแล้วในวันนี้ (กันการโกงปรับนาฬิกาเครื่อง — เพดาน 48 ชม./วัน) */
  dailyClaimedHours: number;
  /** จำนวนตั๋วเก็บเกี่ยวทันที (2 ชม.) ที่ใช้ไปแล้ววันนี้ (สูงสุด 3 ครั้ง/วัน) */
  dailyInstantUses: number;
  /** รายชื่อสัตว์เลี้ยงที่เลือกเข้าฝึกเก็บ EXP ในแคมป์ Idle */
  trainingHeroIds?: string[];
  /** สถิติสะสมตลอดชีพ */
  totalClaimCount: number;
  totalGoldClaimed: number;
  totalFoodClaimed: number;
  totalExpClaimed?: number;
}

export interface ExpeditionProgressData {
  dailyKey: string; // 'YYYY-MM-DD' หลังตัดรอบ 04:00 น.
  activeSlots: (ActiveExpeditionSlot | null)[]; // สูงสุด 4 ทีม
  ancientRuinsRunsToday: number; // จำกัดโซนซากโบราณ 1 ครั้ง/วัน
  totalCompleted: number;
}

export type ResearchProjectId = 'quick' | 'standard' | 'deep';

export interface ActiveResearchSlot {
  slotIndex: number;
  targetHeroId: string; // สายพันธุ์เป้าหมายที่กำลังวิจัย
  researcherHeroId: string; // สัตว์เลี้ยงนักวิจัยที่ส่งเข้าห้องแล็บ
  projectId: ResearchProjectId;
  startedAt: number;
  durationMs: number;
  bonusRpPct: number; // โบนัสตรงสายรวม (สูงสุด 40%)
  eurekaChancePct: number; // โอกาสดรอปเสริม (10-40%)
  baseRp: number;
  /** โหมดวิจัย: 'species' (สะสม RP), 'nature' (เดิม), 'nature_reroll' (เปลี่ยนนิสัย), 'nature_deep' (อัป Lv นิสัย), 'expedition_mastery' (อัป Lv สำรวจ), 'ability_potential' (อัปศักยภาพ Ability), 'rebirth' (วิจัยการกำเนิดใหม่/จุติ) */
  mode?: 'species' | 'nature' | 'nature_reroll' | 'nature_deep' | 'expedition_mastery' | 'ability_potential' | 'rebirth';
  /** หมวดนิสัยชี้นำ (ปลดล็อกเมื่อสายพันธุ์ Lv.5 — โอกาส 70% ตกหมวดที่เลือก) */
  natureFocusCategory?: ResearchFocusCategory | null;
  /** แนบบัตรประกันการวิจัยล้มเหลว (80% ป้องกันลดระดับ) */
  usedFailureShield?: boolean;
  /** แนบบัตรประกันหลักสูตรวิจัย (+โอกาสสำเร็จ) */
  usedCurriculumBoost?: boolean;
  /** โบนัสโอกาสสำเร็จเพิ่มเติมจากนักวิจัยพี่เลี้ยงตรงสาย (%) */
  researcherBonusPct?: number;
}

export interface PendingNatureResearchResult {
  heroId: string;
  oldNatureId: PlayerPetNatureId;
  newNatureId: PlayerPetNatureId;
  focusCategory?: ResearchFocusCategory | null;
  createdAt: number;
}

export interface SpeciesResearchRecord {
  rp: number; // แต้มวิจัยสะสมของสายพันธุ์นี้
  level: number; // 0..5
  claimedLevels: number[]; // ขั้นรางวัลที่กดรับแล้ว [1, 2, ...]
}

export interface ResearchProgressData {
  dailyKey: string; // 'YYYY-MM-DD' หลังตัดรอบ 04:00 น.
  activeSlots: (ActiveResearchSlot | null)[]; // สูงสุด 3 ห้องแล็บ
  species: Record<string, SpeciesResearchRecord>; // ความคืบหน้าวิจัยรายสายพันธุ์
  eurekaDropsToday: number; // จำกัดดรอปเสริมสูงสุด 6 ครั้ง/วัน
  bonusCodexExp: number; // EXP สมุดสะสมที่ได้รับจากห้องวิจัย
  totalCompleted: number;
  /** ผลวิจัยนิสัยที่รอผู้เล่นตัดสินใจ (เก็บของเดิม vs รับของใหม่) */
  pendingNatureResult?: PendingNatureResearchResult | null;
}

export interface BossRushProgressData {
  dailyKey: string; // 'YYYY-MM-DD' หลังตัดรอบ 04:00 น.
  weeklyKey: string; // 'YYYY-MM-DD' วันจันทร์ หลังตัดรอบ 04:00 น.
  runsUsedToday: number; // สูงสุด 3 รอบฟรี/วัน
  bestWeeklyScore: number; // คะแนนสูงสุดต่อ 1 รอบในสัปดาห์นี้
  weeklyCumulativeDamage: number; // ดาเมจสะสมรวมตลอดสัปดาห์
  claimedMilestoneIds: string[]; // หีบดาเมจสะสมที่กดรับแล้วในสัปดาห์นี้
  pendingSettlement?: {
    weekKey: string;
    bossName: string;
    bestScore: number;
    rankTierId: string;
  } | null;
}

export interface ShopBlackMarketSlot {
  slotIndex: number;
  offerId: string;
  itemName: string;
  description: string;
  icon: string;
  resourceIconId?: string;
  currency: 'gold' | 'crystals';
  originalPrice: number;
  price: number;
  discountPct: number;
  quantity: number;
  sold: boolean;
  rewardKind:
    | 'food'
    | 'warmth'
    | 'enhance_stones'
    | 'arcane_dust'
    | 'normal_egg'
    | 'gold_egg'
    | 'element_stone'
    | 'blueprint'
    | 'omni_shard'
    | 'random_skill_book'
    | 'expedition_compass'
    | 'research_magnifier'
    | 'battle_item'
    | 'research_item'
    | 'wand_core'
    | 'conductor_crystal'
    | 'enhance_luck_ore'
    | 'enhance_protect_ore'
    | 'enhance_transfer_stone';
  rewardSubId?: string;
}

export interface ShopPurchaseRecord {
  timestamp: number;
  tab: 'supply' | 'premium' | 'black_market' | 'bundles';
  itemName: string;
  quantity: number;
  currency: 'gold' | 'crystals';
  cost: number;
}

export interface ShopProgressData {
  dailyKey: string; // 'YYYY-MM-DD' หลังตัดรอบ 04:00 น.
  weeklyKey: string; // 'YYYY-MM-DD' วันจันทร์ หลังตัดรอบ 04:00 น.
  dailyPurchased: Record<string, number>;
  weeklyPurchased: Record<string, number>;
  oneTimePurchased: Record<string, boolean>;
  blackMarketSlots: ShopBlackMarketSlot[];
  blackMarketManualRefreshesToday: number;
  blackMarketSeedCounter: number;
  purchaseHistory: ShopPurchaseRecord[]; // เก็บสูงสุด 20 รายการล่าสุด
}

export interface PlayerInventory {
  gold: number; // เหรียญทอง
  crystals: number; // คริสตัลสมดุล (พรีเมียม)
  food: number; // เสบียงสัตว์ (ใช้เพิ่มเลเวลฮีโร่)
  warmth: number; // พลังอบอุ่น (ใช้เร่งฟักไข่)
  normalEggs: number; // ไข่ธรรมดาที่ยังไม่ได้นำเข้าตู้ฟัก
  goldEggs: number; // ไข่ทองที่ยังไม่ได้นำเข้าตู้ฟัก
  mythicEggs: number; // ไข่มายาที่ยังไม่ได้นำเข้าตู้ฟัก
  shards: Record<string, number>; // เศษวิญญาณฮีโร่ { [heroId]: count }
  omniShards?: OmniShardsInventory; // เศษวิญญาณบริสุทธิ์แบบเลือกตัวได้แยกตามระดับ B/A/S/SS
  elementStones: Record<string, number>; // หินธาตุ { fire: 5, water: 2, ... }
  skillBooks: Record<string, number>; // คัมภีร์สกิล { poison_m2: 1, ... }
  accessories: Record<string, AccessoryItem>; // คลังเครื่องประดับ { [instanceId]: item }
  enhanceStones: number; // หินเสริมพลังเครื่องประดับ
  arcaneDust: number; // ผงมนตราวิญญาณสัตว์
  dungeonTickets?: number; // ตั๋วเพิ่มรอบดันเจี้ยน +1 รอบ (ซื้อจากร้านค้าพรีเมียม)
  campaignSweepTickets?: number; // ตั๋วเพิ่มรอบล้างด่านเนื้อเรื่อง +1 รอบ (ซื้อจากร้านค้าพรีเมียมด้วยคริสตัล)
  towerKeys?: number; // 🔑 กุญแจหอคอยท้าทาย +1 รอบ (ใช้เมื่อโควต้าฟรี 5/5 หมด • หักเฉพาะตอนชนะ)
  expeditionCompasses?: number; // เข็มทิศเร่งเดินทาง (เร่งเวลาสำรวจ -2 ชั่วโมง/ชิ้น)
  researchMagnifiers?: number; // แว่นขยายนักวิจัย (เร่งเวลาวิจัย -2 ชั่วโมง/ชิ้น)
  idleHourglasses?: number; // ⏳ นาฬิกาทรายค้างคืน (ขยายเพดานสะสม Idle +12 ชั่วโมง สูงสุด 48 ชั่วโมง)
  idleLanterns?: number; // 🏮 ตะเกียงเก็บเกี่ยวอุดมสมบูรณ์ (เพิ่มทองและเนื้อ Idle +30% นาน 24 ชั่วโมง)
  idleInstantTickets?: number; // ⚡ ตั๋วเก็บเกี่ยวทันที (รับทองและเนื้อเทียบเท่า Idle 2 ชั่วโมงทันที สูงสุด 3 ครั้ง/วัน)
  battleItems?: Partial<Record<BattleItemId, number>>; // ไอเท็มถือต่อสู้ (ยา/ลูกอม/เครื่องราง 8 ชนิด)
  researchItems?: Partial<Record<ResearchItemId, number>>; // ใบรับรองวิจัยและบัตรประกันการวิจัย (6 ชนิด)
  wandCores?: number; // 🪵 แก่นไม้โบราณ (วัตถุดิบคราฟต์/อัปเกรดไม้กายสิทธิ์)
  conductorCrystals?: number; // 💠 ผลึกวาทยากร (วัตถุดิบคราฟต์/อัปเกรดไม้กายสิทธิ์)
  enhanceLuckOres?: number; // 🌟 แร่เสริมโชคตีบวก (+15% โอกาสตีบวกติด เมื่อตีบวก +6 ขึ้นไป)
  enhanceProtectOres?: number; // 🛡️ แร่ศิลาพิทักษ์ระดับ (ป้องกันตีบวกลด เมื่อตีบวกขั้นเสี่ยงลด +7/+8/+10/+11)
  enhanceTransferStones?: number; // 🔮 หินสกัดพลังถ่ายโอน (ใช้โอนย้ายระดับตีบวก 100% ระหว่างอุปกรณ์ชนิดเดียวกัน)
  arenaMedals?: number; // 🏅 เหรียญเกียรติยศลานประลอง PvP (ใช้แลกของในร้านเกียรติยศ)
  maxAccessorySlots?: number; // ความจุช่องเก็บเครื่องประดับ (เริ่มต้น 60 ช่อง ขยายได้สูงสุด 200 ช่อง)
  blueprints?: Record<string, number>; // ใบคราฟท์เครื่องประดับ { [blueprintId]: count } (Phase 2 Crafting Engine)
  accessoryShards?: Record<string, number>; // เศษวัตถุดิบเครื่องประดับ { [shardId]: count } (Phase 2 Crafting Engine)
}

export interface SkillPreset {
  id: string;
  name: string;
  description?: string;
  skills: [string, string, string, string];
  createdAt: number;
}

export type TeamPresetMode = '2v2' | '3v3' | '4v4';

export interface TeamPresetSlot {
  heroId: string;
  row: GridRow;
  col: number;
}

export interface TeamPreset {
  id: string; // e.g. '3v3_1' .. '3v3_5'
  slotIndex: number; // 1..5
  mode: TeamPresetMode;
  name: string;
  slots: TeamPresetSlot[];
  battleStance?: 'aggressive' | 'balanced' | 'defensive' | 'control';
  updatedAt: number;
}

export const MAX_TEAM_PRESETS = 5;

export interface WandCraftingSlot {
  wandId: WandId;
  startedAt: number;
  durationMs: number;
}

export interface WandProgressData {
  ownedWands: Partial<Record<WandId, number>>; // { [wandId]: level 1..5 }
  equippedWandId?: WandId | null;
  autoCastWand?: boolean;
  /** ธาตุที่ปลดล็อกหัวผลึกแล้วสำหรับคทาสื่อธาตุนิรันดร์ (12 ธาตุ) */
  unlockedPrismElements?: string[];
  /** ธาตุที่เลือกใช้งานอยู่ปัจจุบันสำหรับคทาสื่อธาตุนิรันดร์ */
  selectedPrismElement?: string;
  /** ช่องคิวการหลอมสร้างไม้กายสิทธิ์แบบมีระยะเวลา (ใช้แว่นขยายเร่งเวลาได้) */
  craftingSlot?: WandCraftingSlot | null;
}

export interface PvpOpponentRecord {
  id: string;
  name: string;
  title: string;
  tierDifficulty: 'easy' | 'even' | 'hard';
  themeName: string;
  trophies: number;
  heroIds: [string, string, string];
  levels: [number, number, number];
  stars: [number, number, number];
  positions: Array<{ row: 'front' | 'mid' | 'back'; col: number }>;
  customSkills?: [string[], string[], string[]];
  wandId: WandId;
  wandLevel: number;
  estimatedBp: number;
  defeated?: boolean;
  isRealPlayer?: boolean;
  remotePlayerId?: string;
  defenseWins?: number;
}

export interface PvpProgressData {
  trophies: number;
  peakTrophies: number;
  wins: number;
  losses: number;
  winStreak: number;
  dailyKey: string;
  weeklyKey: string;
  ticketsLeft: number;
  ticketsBoughtToday: number;
  refreshesUsedToday: number;
  opponents: PvpOpponentRecord[];
  claimedTierRewards: string[];
  claimedWeeklyKey?: string;
  weeklyShopPurchased: Record<string, number>;
  /** ตัวตนและสถานะการลงทะเบียนทีมตั้งรับเข้าลานประลองออนไลน์ */
  playerId?: string;
  editToken?: string;
  registeredName?: string;
  registeredAt?: number;
  registeredBp?: number;
  registeredHeroIds?: [string, string, string];
  defenseWinsSynced?: number;
  defenseLossesSynced?: number;
  lastClaimedDefenseWins?: number;
  defenseMedalsClaimedToday?: number;
}

export interface PlayerProfileData {
  equippedTitleId?: string | null;
  claimedLevelMilestones: number[];
  claimedTitleMilestones: number[];
  totalEggsHatched?: number;
  highestBossRushTier?: string;
  highestAccessoryEnhance?: number;
  hasCraftedRankS?: boolean;
  retroactiveExpSynced?: boolean;
}

export interface PlayerSaveData {
  version: number;
  playerName: string;
  playerLevel: number;
  playerExp: number;
  inventory: PlayerInventory;
  ownedHeroes: Record<string, OwnedHeroData>;
  // การจัดทีม
  activeTeam1v1: {
    mainHeroId: string;
    backupHeroId: string;
  };
  activeTeam2v2: {
    slot0: { heroId: string; row: GridRow; col: number };
    slot1: { heroId: string; row: GridRow; col: number };
  };
  activeTeam3v3: {
    slot0: { heroId: string; row: GridRow; col: number };
    slot1: { heroId: string; row: GridRow; col: number };
    slot2: { heroId: string; row: GridRow; col: number };
  };
  activeTeam4v4?: {
    slot0: { heroId: string; row: GridRow; col: number };
    slot1: { heroId: string; row: GridRow; col: number };
    slot2: { heroId: string; row: GridRow; col: number };
    slot3: { heroId: string; row: GridRow; col: number };
  };
  // ระบบฟักไข่
  incubatorSlots: (IncubatorSlot | null)[];
  pityCounterSS: number; // นับถอยหลังการันตี SS จากไข่ทอง (รีเซ็ตที่ 30)
  totalEggsHatched: number;
  // ระบบด่าน
  clearedStages: Record<string, StageClearRecord>;
  clearedHardStages?: Record<string, StageClearRecord>;
  /** รายการหีบสะสมดาวประจำบท (10/20/30) ที่รับรางวัลถาวรไปแล้ว { "normal_ch1_10": true, "hard_ch1_30": true } */
  claimedChapterStarChests?: Record<string, boolean>;
  currentChapter: number;
  unlockedStages: string[];
  // ระบบดันเจี้ยน (หอจดหมายเหตุแห่งรอยแยก)
  dungeonProgress?: DungeonProgressData;
  // ระบบภารกิจรายวัน & รายสัปดาห์ (เฟส 4.1)
  questProgress?: QuestProgressData;
  // ระบบเควสย่อยประจำบท 1-10 (Chapter Side-Quests)
  sideQuestProgress?: SideQuestProgressData;
  // ระบบล้างด่านเนื้อเรื่อง 3 ดาว (Campaign Sweep)
  campaignSweepProgress?: CampaignSweepProgressData;
  // ระบบหอคอยท้าทาย (เฟส 4.2: หอคอยพันธสัญญาแห่งสมดุล)
  towerProgress?: TowerProgressData;
  // ระบบกิจกรรม Boss Rush (ศึกมหกรรมล่าบอสสะสมดาเมจ)
  bossRushProgress?: BossRushProgressData;
  // ระบบส่งสัตว์เลี้ยงออกสำรวจ (Wild Expedition)
  expeditionProgress?: ExpeditionProgressData;
  // ระบบเก็บเกี่ยวอัตโนมัติออฟไลน์ (Idle Harvest Camp — ทอง & เสบียงเนื้อ)
  idleProgress?: IdleProgressData;
  // ระบบห้องวิจัยมอนสเตอร์ (Monster Research Lab)
  researchProgress?: ResearchProgressData;
  // ระบบร้านค้า (Shop System)
  shopProgress?: ShopProgressData;
  // ระบบ Skill Board
  unlockedElementRows: string[]; // ธาตุที่ปลดล็อกแถวบนกระดานแล้ว
  unlockedSkills: string[]; // สกิลที่ผู้เล่นปลดล็อกและใช้งานได้
  skillLevels: Record<string, number>; // ระดับเลเวลสกิล (Lv.1 - Lv.5)
  skillPresets: Record<string, SkillPreset>; // พรีเซตสกิลที่บันทึกไว้
  teamPresets?: Record<string, TeamPreset>; // พรีเซตทีมโปรด (สูงสุด 5 ช่องต่อโหมด 2v2 / 3v3 / 4v4)
  // ระบบสมุดสะสมสัตว์เลี้ยง (Codex & Bestiary)
  seenHeroes: Record<string, number>; // สัตว์ที่เคยพบเจอในสนามรบ { [heroId]: timestamp }
  claimedHeroResearch: Record<string, number[]>; // รางวัลวิจัยที่รับแล้ว { [heroId]: [1, 2, 3] }
  claimedBondRewards: string[]; // รหัสชุดสายสัมพันธ์ที่กดรับรางวัลแล้ว
  // ตั้งค่า
  battleSpeed: 1 | 2 | 3;
  autoCastSignature: boolean;
  /** แผนการรบของทีม (Phase 3 Smart AI): บุกทะลวง / สมดุล / ตั้งรับ */
  battleStance?: 'aggressive' | 'balanced' | 'defensive' | 'control';
  manualTargetMode?: boolean;
  /** เปิดระบบนับเวลาถอยหลังเข้าต่อสู้ด่านเดิมอัตโนมัติในหน้าสรุปผลการต่อสู้ */
  autoRetryStageResult?: boolean;
  /** เปิดระบบสลับตัวอัตโนมัติอัจฉริยะในโหมด 1v1 Tag Relay */
  autoSmartSwap1v1?: boolean;
  /** สงวนไอเท็มถือต่อสู้ไว้ใช้เฉพาะด่านท้าทาย (งดใช้ในด่านเนื้อเรื่องที่ได้ 3★ แล้ว) */
  conserveBattleItemsOnCleared?: boolean;
  /** เติมไอเท็มถือต่อสู้จากคลังให้อัตโนมัติหลังใช้ไปในไฟต์ */
  autoRestockBattleItems?: boolean;
  /** รายการด่านที่เพิ่งปลดล็อกโหมดใหม่และรอแสดง Modal แจ้งเตือนเมื่อกลับหน้าหลัก */
  pendingFeatureUnlockStages?: string[];
  /** รายการด่านที่แสดง Modal แจ้งเตือนปลดล็อกโหมดไปแล้ว */
  announcedFeatureUnlockStages?: string[];
  /** ข้อมูลโปรไฟล์ผู้อัญเชิญ (LV ผู้เล่นหลัก, ฉายาที่สวมใส่, หมุดหมายที่รับแล้ว) */
  playerProfile?: PlayerProfileData;
  /** ข้อมูลระบบไม้กายสิทธิ์วาทยากร (ครอบครอง, เลเวล, สวมใส่, Auto) */
  wandProgress?: WandProgressData;
  /** ข้อมูลระบบลานประลอง PvP (แรงก์, ตั๋ว, คู่แข่ง, ร้านเกียรติยศ) */
  pvpProgress?: PvpProgressData;
  tutorialFlags?: {
    tribeGuideSeen?: boolean;
    introPrologueSeen?: boolean;
    onboardingActive?: boolean;
    onboardingStep?: OnboardingStepId;
    onboardingTeamAssigned?: boolean;
    onboardingRewardClaimed?: boolean;
    onboardingWorkshopRewardClaimed?: boolean;
    emailBindRewardClaimed?: boolean;
    dungeonGuideSeen?: boolean;
    dungeonGuideRewardClaimed?: boolean;
    pendingChapterEndingCutscene?: {
      chapter: number;
      stageId: string;
      nextStageId?: string | null;
    } | null;
    seenChapterEndings?: number[];
    /** รายการ Interactive Spotlight Tours ที่ผู้เล่นดู/ผ่านแล้ว (Phase 1+ Guided Onboarding) */
    completedSpotlightTours?: string[];
    /** รายการขั้นภารกิจนำทางมือใหม่ที่กดรับรางวัลแล้ว */
    claimedGuideSteps?: string[];
    /** ซ่อนแถบภารกิจนำทางมือใหม่ชั่วคราว/ถาวร */
    beginnerBannerDismissed?: boolean;
  };
  lastSavedAt: number;
}

export type OnboardingStepId =
  | 'go_incubator'
  | 'hatch_eggs'
  | 'level_up_hero'
  | 'assign_team'
  | 'equip_skill'
  | 'clear_stage_1_1'
  | 'craft_accessory'
  | 'enhance_accessory'
  | 'enchant_accessory'
  | 'completed';

export interface OnboardingStateInfo {
  isActive: boolean;
  stepIndex: number; // 1..9 (9 when completed)
  totalSteps: number;
  stepId: OnboardingStepId;
  title: string;
  instruction: string;
  targetTab: string;
  spotlightSelector: string;
  justCompletedReward?: { gold: number; food: number };
  justCompletedWorkshopReward?: { gold: number; enhanceStones: number; arcaneDust: number };
}

export const ONBOARDING_COMPLETION_REWARD = {
  gold: 200,
  food: 100,
} as const;

export const ONBOARDING_WORKSHOP_REWARD = {
  gold: 150,
  enhanceStones: 5,
  arcaneDust: 15,
} as const;

export const SAVE_KEY = 'animalia_wild_heroes_save_v1';
export const MAX_HERO_LEVEL = 100;
export const HERO_STAR_LEVEL_STEP = 10;
export const HERO_REBIRTH_LEVEL_STEP = 10;
export const MAX_HERO_LEVEL_REBIRTH_5 = 200;
export const MAX_HERO_STARS = 5;
export const MAX_HERO_REBIRTH = 5;

/**
 * คืนค่าเลเวลสูงสุดของสัตว์เลี้ยงตามระดับดาว (★1–★5) และขั้นจุติ (✦0–✦5)
 * - ฐาน ★1, ✦0 = Lv.100
 * - เพิ่มเพดาน +10 ต่อ 1 ดาว (★1=100, ★2=110, ★3=120, ★4=130, ★5=140)
 * - เพิ่มเพดานจากจุติ: ✦1=+10, ✦2=+20, ✦3=+30, ✦4=+40, ✦5=+60 (รวมสูงสุด ★5 + ✦5 = Lv.200)
 */
export function getHeroMaxLevel(rebirthCount = 0, stars = 1): number {
  const rb = Math.max(0, Math.min(MAX_HERO_REBIRTH, Math.floor(rebirthCount || 0)));
  const st = Math.max(1, Math.min(MAX_HERO_STARS, Math.floor(stars || 1)));
  const starBonus = (st - 1) * HERO_STAR_LEVEL_STEP;
  const rebirthBonus = rb >= MAX_HERO_REBIRTH ? 60 : rb * HERO_REBIRTH_LEVEL_STEP;
  return Math.min(MAX_HERO_LEVEL_REBIRTH_5, MAX_HERO_LEVEL + starBonus + rebirthBonus);
}

/**
 * คืนค่าเลเวลขั้นต่ำที่ต้องใช้เพื่อเข้าสู่การจุติขั้นถัดไป (currentRebirth -> currentRebirth + 1)
 * ✦0→✦1: Lv.100 • ✦1→✦2: Lv.110 • ✦2→✦3: Lv.120 • ✦3→✦4: Lv.130 • ✦4→✦5: Lv.140
 */
export function getHeroRebirthRequiredLevel(currentRebirth = 0): number {
  const rb = Math.max(0, Math.min(MAX_HERO_REBIRTH - 1, Math.floor(currentRebirth || 0)));
  return MAX_HERO_LEVEL + rb * HERO_REBIRTH_LEVEL_STEP;
}

export const INSTANT_HATCH_CRYSTALS_PER_10_MIN = 5;
export const INSTANT_HATCH_MIN_CRYSTALS = 5;

/**
 * คำนวณค่าเพชร (Crystals) สำหรับเร่งฟักไข่ทันทีตามระยะเวลาคงเหลือ
 * สูตร: 5 💎 ต่อ 10 นาที (ปัดขึ้น, ขั้นต่ำ 5 💎) — สอดคล้องกับพลังอบอุ่น 1 แต้ม = 10 นาที
 * - ไข่ธรรมดา (10 นาที) = 5 💎
 * - ไข่ทองคำ (4 ชม.) = 120 💎
 * - ไข่มายา (12 ชม.) = 360 💎
 */
export function getInstantHatchCrystalCost(remainingMs: number): number {
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return 0;
  const blocksOf10Min = Math.ceil(remainingMs / (10 * 60 * 1000));
  return Math.max(INSTANT_HATCH_MIN_CRYSTALS, blocksOf10Min * INSTANT_HATCH_CRYSTALS_PER_10_MIN);
}

// อัตราดรอปและระยะเวลาฟักไข่ (อิงตาม 08_hatching_system.md)
export const EGG_CONFIG: Record<EggType, { durationMs: number; rates: Record<Rarity, number>; costCrystals: number }> = {
  normal: {
    durationMs: 10 * 60 * 1000, // 10 นาที (600,000 ms)
    rates: { B: 0.80, A: 0.18, S: 0.02, SS: 0.00 },
    costCrystals: 0,
  },
  gold: {
    durationMs: 4 * 60 * 60 * 1000, // 4 ชั่วโมง (14,400,000 ms)
    rates: { B: 0.00, A: 0.55, S: 0.35, SS: 0.10 },
    costCrystals: 500,
  },
  mythic: {
    durationMs: 12 * 60 * 60 * 1000, // 12 ชั่วโมง (43,200,000 ms)
    rates: { B: 0.00, A: 0.00, S: 0.70, SS: 0.30 },
    costCrystals: 1500,
  },
};

export type EggRarityRatesPct = Record<Rarity, number>;
export type EggHatchRateConfig = Record<EggType, EggRarityRatesPct>;

export const EGG_HATCH_RATES_STORAGE_KEY = 'animalia_egg_hatch_rates_v1';
export const EGG_RARITY_ORDER: Rarity[] = ['B', 'A', 'S', 'SS'];

export const DEFAULT_EGG_HATCH_RATE_CONFIG: EggHatchRateConfig = {
  normal: { B: 80, A: 18, S: 2, SS: 0 },
  gold: { B: 0, A: 55, S: 35, SS: 10 },
  mythic: { B: 0, A: 0, S: 70, SS: 30 },
};

/**
 * เทียบบัญญัติไตรยางค์ปรับสัดส่วนเรทฟักไข่ให้ผลรวมเท่ากับ 100.00% พอดี
 */
export function normalizeRarityRatesTo100(
  raw: Partial<Record<Rarity, number>> | undefined,
  fallback: EggRarityRatesPct
): EggRarityRatesPct {
  const clean: EggRarityRatesPct = { B: 0, A: 0, S: 0, SS: 0 };
  let sum = 0;
  for (const r of EGG_RARITY_ORDER) {
    const v = Number(raw?.[r]);
    clean[r] = Number.isFinite(v) && v > 0 ? v : 0;
    sum += clean[r];
  }
  if (sum <= 0) {
    return { ...fallback };
  }
  const normalized: EggRarityRatesPct = { B: 0, A: 0, S: 0, SS: 0 };
  let roundedSum = 0;
  let largestKey: Rarity = 'B';
  let largestVal = -1;
  for (const r of EGG_RARITY_ORDER) {
    const pct = Math.round((clean[r] / sum) * 10000) / 100;
    normalized[r] = pct;
    roundedSum += pct;
    if (clean[r] > largestVal) {
      largestVal = clean[r];
      largestKey = r;
    }
  }
  const residual = Math.round((100 - roundedSum) * 100) / 100;
  if (residual !== 0) {
    normalized[largestKey] = Math.max(0, Math.round((normalized[largestKey] + residual) * 100) / 100);
  }
  return normalized;
}

let cachedEggHatchRateConfig: EggHatchRateConfig | null = null;

function sanitizeEggHatchRateConfig(raw: Partial<EggHatchRateConfig> | null | undefined): EggHatchRateConfig {
  return {
    normal: normalizeRarityRatesTo100(raw?.normal, DEFAULT_EGG_HATCH_RATE_CONFIG.normal),
    gold: normalizeRarityRatesTo100(raw?.gold, DEFAULT_EGG_HATCH_RATE_CONFIG.gold),
    mythic: normalizeRarityRatesTo100(raw?.mythic, DEFAULT_EGG_HATCH_RATE_CONFIG.mythic),
  };
}

export function getEggHatchRateConfig(): EggHatchRateConfig {
  if (cachedEggHatchRateConfig) {
    return {
      normal: { ...cachedEggHatchRateConfig.normal },
      gold: { ...cachedEggHatchRateConfig.gold },
      mythic: { ...cachedEggHatchRateConfig.mythic },
    };
  }
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(EGG_HATCH_RATES_STORAGE_KEY) : null;
    if (raw) {
      cachedEggHatchRateConfig = sanitizeEggHatchRateConfig(JSON.parse(raw));
      return getEggHatchRateConfig();
    }
  } catch {
    // ignore storage errors
  }
  cachedEggHatchRateConfig = sanitizeEggHatchRateConfig(DEFAULT_EGG_HATCH_RATE_CONFIG);
  return getEggHatchRateConfig();
}

export function getEffectiveEggRates(eggType: EggType): Record<Rarity, number> {
  const pct = getEggHatchRateConfig()[eggType] || DEFAULT_EGG_HATCH_RATE_CONFIG[eggType];
  return {
    B: pct.B / 100,
    A: pct.A / 100,
    S: pct.S / 100,
    SS: pct.SS / 100,
  };
}

export function saveEggHatchRateConfig(cfg: Partial<EggHatchRateConfig>): EggHatchRateConfig {
  const sanitized = sanitizeEggHatchRateConfig(cfg);
  cachedEggHatchRateConfig = sanitized;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(EGG_HATCH_RATES_STORAGE_KEY, JSON.stringify(sanitized));
    }
  } catch {
    // ignore storage errors
  }
  return getEggHatchRateConfig();
}

export function resetEggHatchRateConfig(): EggHatchRateConfig {
  cachedEggHatchRateConfig = sanitizeEggHatchRateConfig(DEFAULT_EGG_HATCH_RATE_CONFIG);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(EGG_HATCH_RATES_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return getEggHatchRateConfig();
}

// เศษวิญญาณที่ได้รับเมื่อสุ่มได้สัตว์เลี้ยงซ้ำ (Duplicate Shards)
export const SHARDS_PER_DUPLICATE: Record<Rarity, number> = {
  B: 10,
  A: 20,
  S: 50,
  SS: 100,
};

// ค่าใช้จ่ายเศษวิญญาณในการอัปดาว (Star Awakening)
export const STAR_UPGRADE_COSTS: Record<number, number> = {
  2: 20,
  3: 50,
  4: 100,
  5: 200,
};

// ตัวคูณสเตตัสตามจำนวนดาว (แนวทาง A: ★1=1.00 | ★2=+8% | ★3=+18% | ★4=+32% | ★5=+50%)
export const STAR_STAT_MULTIPLIERS: Record<number, number> = {
  1: 1.00,
  2: 1.08, // +8%
  3: 1.18, // +18%
  4: 1.32, // +32%
  5: 1.50, // +50%
};

// โบนัสค่ารองสะสมตามระดับดาว (Max SP, SPD, CRI, Block, HIT, FLEE)
export const STAR_SECONDARY_BONUSES: Record<
  number,
  { maxSp: number; spd: number; cri: number; block: number; hit: number; flee: number }
> = {
  1: { maxSp: 0, spd: 0, cri: 0, block: 0, hit: 0, flee: 0 },
  2: { maxSp: 5, spd: 1, cri: 1, block: 1, hit: 1, flee: 1 },
  3: { maxSp: 10, spd: 2, cri: 2, block: 2, hit: 2, flee: 2 },
  4: { maxSp: 15, spd: 3, cri: 3, block: 3, hit: 3, flee: 3 },
  5: { maxSp: 25, spd: 5, cri: 5, block: 5, hit: 5, flee: 5 },
};

// สูตรคำนวณค่าใช้จ่ายในการอัปเลเวล (เดิม — คงไว้เพื่อรองรับการคำนวณย้อนหลัง)
export function getLevelUpCost(currentLevel: number): { food: number; gold: number } {
  return {
    food: currentLevel * 60,
    gold: currentLevel * 40,
  };
}

// สูตร EXP ที่ต้องใช้ในการเลื่อนจาก currentLevel -> currentLevel + 1 (อิงสมดุลฐานเดิม ×60)
export function getHeroExpToNextLevel(currentLevel: number): number {
  const lv = Math.max(1, Math.floor(currentLevel || 1));
  return lv * 60;
}

export interface HeroExpGrantResult {
  heroId: string;
  expGained: number;
  levelBefore: number;
  levelAfter: number;
  leveledUp: boolean;
  isMaxLevel: boolean;
}

// คำนวณยอดรวมเสบียงและเหรียญทองที่ใช้ในการอัปเลเวลตั้งแต่ Lv.1 จนถึงเลเวลปัจจุบัน (สำหรับคืนค่า 100%)
export function getCumulativeLevelUpCost(currentLevel: number): { food: number; gold: number } {
  let food = 0;
  let gold = 0;
  const lvCap = Math.max(1, Math.min(MAX_HERO_LEVEL_REBIRTH_5, Math.floor(currentLevel)));
  for (let lv = 1; lv < lvCap; lv++) {
    const c = getLevelUpCost(lv);
    food += c.food;
    gold += c.gold;
  }
  return { food, gold };
}

// ตัวคูณสเตตัสตามเลเวล (+2% ต่อเลเวลที่เกิน 1)
export function getLevelStatMultiplier(level: number): number {
  return 1 + (Math.max(1, level) - 1) * 0.02;
}

export class SaveManager {
  private data: PlayerSaveData;
  private activeSaveKey: string = SAVE_KEY;
  private lastPartyExpResults: HeroExpGrantResult[] = [];

  public consumeLastPartyExpResults(): HeroExpGrantResult[] {
    const out = this.lastPartyExpResults.slice();
    this.lastPartyExpResults = [];
    return out;
  }
  private gameplayEventListeners: Array<(ev: SaveGameplayEvent) => void> = [];
  private saveListeners: Array<(data: PlayerSaveData) => void> = [];

  constructor() {
    this.data = this.load();
  }

  public onSave(listener: (data: PlayerSaveData) => void): () => void {
    this.saveListeners.push(listener);
    return () => {
      this.saveListeners = this.saveListeners.filter(fn => fn !== listener);
    };
  }

  private emitSave(): void {
    for (const listener of this.saveListeners) {
      try {
        listener(this.data);
      } catch {
        // Ignore secondary UI listener failures
      }
    }
  }

  public onGameplayEvent(listener: (ev: SaveGameplayEvent) => void): () => void {
    this.gameplayEventListeners.push(listener);
    return () => {
      this.gameplayEventListeners = this.gameplayEventListeners.filter(fn => fn !== listener);
    };
  }

  private emitGameplayEvent(ev: SaveGameplayEvent): void {
    for (const listener of this.gameplayEventListeners) {
      try {
        listener(ev);
      } catch {
        // Ignore secondary listener failures
      }
    }
  }

  public getAccountSaveKey(accountId?: string | null): string {
    if (!accountId) return SAVE_KEY;
    return `${SAVE_KEY}__${accountId}`;
  }

  /**
   * ชุดข้อมูลเริ่มต้นสำหรับบัญชีผู้เล่นใหม่แกะกล่องหลังจบ Intro Prologue:
   * - Gold 1,000 / Crystals 100 / Food 500 / Warmth 10 / ไข่ธรรมดา 2 ฟอง
   * - เริ่มต้นที่ 0 สัตว์เลี้ยง เพื่อให้ระบบนำทางช่วยสอนพาไปฟักไข่ 2 ฟองแรก อัปเลเวล จัดทัพตัวหลัก/รอง และติดสกิล
   */
  public getNewAccountOnboardingStarterData(playerName = 'ผู้อัญเชิญ'): PlayerSaveData {
    const base = this.getStarterData();
    return {
      ...base,
      playerName: (playerName || 'ผู้อัญเชิญ').trim() || 'ผู้อัญเชิญ',
      inventory: {
        ...base.inventory,
        gold: 1200,
        crystals: 100,
        food: 0,
        warmth: 10,
        normalEggs: 2,
        goldEggs: 0,
        mythicEggs: 0,
        accessories: {}, // ล้างอุปกรณ์ทดสอบออกให้หมด เริ่มต้นสร้างเองในบทสอนหลอมสร้าง
        enhanceStones: 25,
        arcaneDust: 50,
        blueprints: {
          bp_bracelet_b: 2,
          bp_necklace_b: 2,
          bp_ring_b: 2,
          bp_bracelet_a: 1,
        },
        accessoryShards: {
          shard_accessory_b: 30,
          shard_accessory_a: 20,
        },
      },
      ownedHeroes: {},
      activeTeam1v1: {
        mainHeroId: '',
        backupHeroId: '',
      },
      activeTeam2v2: {
        slot0: { heroId: '', row: 'front', col: 1 },
        slot1: { heroId: '', row: 'mid', col: 1 },
      },
      activeTeam3v3: {
        slot0: { heroId: '', row: 'front', col: 1 },
        slot1: { heroId: '', row: 'mid', col: 1 },
        slot2: { heroId: '', row: 'back', col: 1 },
      },
      activeTeam4v4: {
        slot0: { heroId: '', row: 'front', col: 0 },
        slot1: { heroId: '', row: 'front', col: 2 },
        slot2: { heroId: '', row: 'mid', col: 1 },
        slot3: { heroId: '', row: 'back', col: 1 },
      },
      incubatorSlots: [null, null],
      totalEggsHatched: 0,
      clearedStages: {},
      unlockedStages: ['stage_1_1'],
      seenHeroes: {},
      tutorialFlags: {
        tribeGuideSeen: false,
        introPrologueSeen: false,
        onboardingActive: true,
        onboardingStep: 'go_incubator',
        onboardingTeamAssigned: false,
        onboardingRewardClaimed: false,
        onboardingWorkshopRewardClaimed: false,
        emailBindRewardClaimed: false,
      },
      lastSavedAt: Date.now(),
    };
  }

  /**
   * สลับหรือเริ่มต้นเซฟตามบัญชีผู้เล่น (Account Vault 2A)
   */
  public switchAccountSave(
    accountId: string,
    options?: { isNewAccount?: boolean; playerName?: string; migrateLegacyIfEmpty?: boolean }
  ): PlayerSaveData {
    this.activeSaveKey = this.getAccountSaveKey(accountId);
    const hasStorage = typeof window !== 'undefined' && Boolean(window.localStorage);

    if (options?.isNewAccount) {
      this.data = this.getNewAccountOnboardingStarterData(options.playerName);
      this.save();
      return this.data;
    }

    if (hasStorage) {
      const existingRaw = window.localStorage.getItem(this.activeSaveKey);
      if (!existingRaw && options?.migrateLegacyIfEmpty) {
        const legacyRaw = window.localStorage.getItem(SAVE_KEY);
        if (legacyRaw) {
          try {
            window.localStorage.setItem(this.activeSaveKey, legacyRaw);
          } catch {
            // Ignore
          }
        }
      }
      if (!existingRaw && !options?.migrateLegacyIfEmpty) {
        this.data = this.getNewAccountOnboardingStarterData(options?.playerName);
        this.save();
        return this.data;
      }
    }

    this.data = this.load();
    if (options?.playerName && this.data.playerName !== options.playerName) {
      this.data.playerName = options.playerName;
      this.save();
    }
    return this.data;
  }

  /**
   * นำเข้าเซฟจากระบบคลาวด์ (Cloud Save) ลงบัญชีเป้าหมายแล้วรันระบบตรวจสอบ/Migration ให้สมบูรณ์
   */
  public importAccountSaveData(
    accountId: string,
    remoteSave: PlayerSaveData,
    fallbackName?: string
  ): PlayerSaveData {
    this.activeSaveKey = this.getAccountSaveKey(accountId);
    const hasStorage = typeof window !== 'undefined' && Boolean(window.localStorage);

    if (remoteSave && typeof remoteSave === 'object') {
      const prepared: PlayerSaveData = {
        ...remoteSave,
        version: remoteSave.version || 1,
        playerName: remoteSave.playerName || fallbackName || 'ผู้อัญเชิญ',
      };
      let storedOk = false;
      if (hasStorage) {
        try {
          const serialized = JSON.stringify(prepared);
          window.localStorage.setItem(this.activeSaveKey, serialized);
          if (this.activeSaveKey !== SAVE_KEY) {
            window.localStorage.setItem(SAVE_KEY, serialized);
          }
          storedOk = true;
        } catch {
          // Ignore quota errors
        }
      }
      this.data = storedOk ? this.load() : prepared;
      this.emitSave();
      return this.data;
    }

    return this.switchAccountSave(accountId, { isNewAccount: false, playerName: fallbackName });
  }

  /**
   * รีเซ็ตเซฟปัจจุบันเป็นบัญชีผู้เล่นใหม่พร้อมระบบนำทางช่วยสอน (Onboarding Mode)
   */
  public initNewOnboardingAccount(playerName = 'ผู้อัญเชิญ'): PlayerSaveData {
    this.data = this.getNewAccountOnboardingStarterData(playerName);
    this.save();
    return this.data;
  }

  /**
   * ดึงชุดข้อมูลเริ่มต้นสำหรับผู้เล่นใหม่ (Starter Kit)
   */
  public getStarterData(): PlayerSaveData {
    // ผู้เล่นเริ่มต้นด้วยฮีโร่ 3 ตัว (ไฟ / ลม / ดิน ครบ 3 สาย: Striker, Assassin, Tank)
    // แต่ละตัวมีสกิลประจำธาตุ 1 สกิลระดับ S ติดตั้งไว้ตั้งแต่เริ่มต้น
    const starterBraceletInstanceId = 'acc_starter_bracelet_rooster';
    const starterNecklaceInstanceId = 'acc_starter_necklace_rooster';

    const initialHeroes: Record<string, OwnedHeroData> = {
      rooster: {
        heroId: 'rooster',
        level: 1,
        stars: 1,
        exp: 0,
        customSkills: ['fire_s'],
        preferredRow: 'front',
        equippedAccessories: {
          bracelet: starterBraceletInstanceId,
          necklace: starterNecklaceInstanceId,
        },
      },
      cat: {
        heroId: 'cat',
        level: 1,
        stars: 1,
        exp: 0,
        customSkills: ['wind_s'],
        preferredRow: 'mid',
        equippedAccessories: {},
      },
      buffalo: {
        heroId: 'buffalo',
        level: 1,
        stars: 1,
        exp: 0,
        customSkills: ['earth_s'],
        preferredRow: 'front',
        equippedAccessories: {},
      },
    };

    return {
      version: 1,
      playerName: 'ผู้พิทักษ์สัตว์ป่า',
      playerLevel: 1,
      playerExp: 0,
      inventory: {
        gold: 1500,
        crystals: 150,
        food: 800,
        warmth: 30,
        normalEggs: 2, // แจกไข่ธรรมดาเริ่มต้น 2 ฟอง
        goldEggs: 1,   // แจกไข่ทองเริ่มต้น 1 ฟองเพื่อลุ้นตัวแรร์
        mythicEggs: 0,
        shards: {},
        omniShards: { B: 0, A: 0, S: 0, SS: 0 },
        elementStones: {
          fire: 3,
          wind: 3,
          earth: 3,
          water: 1,
          plant: 1,
          neutral: 3,
        },
        skillBooks: {},
        accessories: {
          [starterBraceletInstanceId]: {
            instanceId: starterBraceletInstanceId,
            defId: 'acc_bracelet_leather',
            name: 'ปลอกแขนหนังสัตว์ดิบ',
            slotType: 'bracelet',
            rarity: 'B',
            enhanceLevel: 1,
            baseStats: { atk: 12, def: 5 },
            enchants: [],
            icon: '🦾',
            description: 'ปลอกแขนหนังสัตว์พื้นฐาน มอบความกระชับและพละกำลังเบื้องต้น',
            createdAt: Date.now(),
          },
          [starterNecklaceInstanceId]: {
            instanceId: starterNecklaceInstanceId,
            defId: 'acc_necklace_wood',
            name: 'สร้อยร้อยลูกปัดไม้พงไพร',
            slotType: 'necklace',
            rarity: 'B',
            enhanceLevel: 0,
            baseStats: { maxHp: 100, maxSp: 10 },
            enchants: [],
            icon: '📿',
            description: 'สร้อยร้อยลูกปัดไม้ช่วยให้จิตใจสงบนิ่งและหล่อเลี้ยงพลังชีวิต',
            createdAt: Date.now(),
          },
        },
        enhanceStones: 25,
        arcaneDust: 50,
        expeditionCompasses: 2,
      researchMagnifiers: 2,
        idleHourglasses: 1,
        idleLanterns: 1,
        idleInstantTickets: 1,
        maxAccessorySlots: 60,
        blueprints: {
          bp_bracelet_b: 2,
          bp_necklace_b: 2,
          bp_ring_b: 2,
          bp_bracelet_a: 1,
        },
        accessoryShards: {
          shard_accessory_b: 30,
          shard_accessory_a: 20,
        },
      },
      ownedHeroes: initialHeroes,
      activeTeam1v1: {
        mainHeroId: 'rooster',
        backupHeroId: 'cat',
      },
      activeTeam2v2: {
        slot0: { heroId: 'buffalo', row: 'front', col: 1 },
        slot1: { heroId: 'cat', row: 'mid', col: 1 },
      },
      activeTeam3v3: {
        slot0: { heroId: 'buffalo', row: 'front', col: 1 },
        slot1: { heroId: 'cat', row: 'mid', col: 1 },
        slot2: { heroId: 'rooster', row: 'back', col: 1 },
      },
      activeTeam4v4: {
        slot0: { heroId: 'buffalo', row: 'front', col: 0 },
        slot1: { heroId: 'cat', row: 'front', col: 2 },
        slot2: { heroId: 'rooster', row: 'mid', col: 1 },
        slot3: { heroId: '', row: 'back', col: 1 },
      },
      incubatorSlots: [null, null], // 2 สล็อตสำหรับตู้ฟักไข่
      pityCounterSS: 0,
      totalEggsHatched: 0,
      clearedStages: {},
      currentChapter: 1,
      unlockedStages: ['stage_1_1'], // ปลดล็อกด่านแรกของบทที่ 1
      dungeonProgress: {
        lastResetDate: '',
        dailyClearsUsed: {},
        clearedFloors: {},
        unlockedLoreIds: [],
        bonusRiftAvailable: null,
      },
      unlockedElementRows: [...INITIAL_UNLOCKED_ELEMENT_ROWS], // ปลดล็อกแถวเริ่มต้นครบ 16 แถว (11 ธาตุ + 5 สายไร้ธาตุ)
      unlockedSkills: [...INITIAL_UNLOCKED_SKILLS], // ปลดล็อกสกิลแรก (Tier S) ของทุกสายวิชาตั้งแต่เริ่มเกม
      skillLevels: {
        fire_s: 1, water_s: 1, wind_s: 1, earth_s: 1, lightning_s: 1, ice_s: 1, plant_s: 1, poison_s: 1, dark_s: 1, light_s: 1, psychic_s: 1, metal_s: 1,
        martial_s: 1, medical_s: 1, trick_s: 1, catalyst_s: 1, secret_s: 1
      },
      skillPresets: {
        preset_balanced: {
          id: 'preset_balanced',
          name: 'สมดุลรุกรับ',
          description: 'ผสมผสานโจมตีกายภาพ ธาตุไฟ ลม และดิน',
          skills: ['fire_s', 'wind_s', 'earth_s', 'martial_s'],
          createdAt: Date.now(),
        },
        preset_fire_burst: {
          id: 'preset_fire_burst',
          name: 'เพลิงเผาผลาญ',
          description: 'เน้นความเสียหายรุนแรงและสถานะเผาไหม้',
          skills: ['fire_s', 'lightning_s', 'martial_s', 'catalyst_s'],
          createdAt: Date.now(),
        },
        preset_earth_tank: {
          id: 'preset_earth_tank',
          name: 'ปราการพสุธา',
          description: 'เน้นการป้องกัน บล็อก เกราะ และฟื้นฟู',
          skills: ['earth_s', 'water_s', 'medical_s', 'trick_s'],
          createdAt: Date.now(),
        },
      },
      seenHeroes: {
        rooster: Date.now(),
        cat: Date.now(),
        buffalo: Date.now(),
      },
      claimedHeroResearch: {},
      claimedBondRewards: [],
      battleSpeed: 1,
      autoCastSignature: true,
      tutorialFlags: {
        tribeGuideSeen: false,
      },
      lastSavedAt: Date.now(),
    };
  }

  /**
   * โหลดข้อมูลจาก LocalStorage
   */
  public load(): PlayerSaveData {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return this.getStarterData();
      }
      const raw = window.localStorage.getItem(this.activeSaveKey);
      if (!raw) {
        const fresh = this.getStarterData();
        this.save(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw) as PlayerSaveData;
      // ตรวจสอบความถูกต้องเบื้องต้น
      if (!parsed.version || !parsed.inventory || !parsed.ownedHeroes) {
        console.warn('[SaveManager] ข้อมูลเซฟเดิมเสียหาย กำลังสร้างข้อมูลเซฟเริ่มต้นใหม่...');
        const fresh = this.getStarterData();
        this.save(fresh);
        return fresh;
      }
      // Migration: แปลงเสบียงเนื้อคงค้างจากระบบเก่าเป็นเหรียญทองอัตโนมัติ (1:1)
      if ((parsed.inventory.food ?? 0) > 0) {
        parsed.inventory.gold = (parsed.inventory.gold || 0) + Math.floor(parsed.inventory.food);
        parsed.inventory.food = 0;
      }
      if (!parsed.skillLevels) {
        parsed.skillLevels = {};
        for (const s of (parsed.unlockedSkills || [])) {
          parsed.skillLevels[s] = 1;
        }
      }
      if (!parsed.skillPresets) {
        parsed.skillPresets = this.getStarterData().skillPresets;
      }

      // ตรวจสอบและอัปเดตสกิลเริ่มต้น 16 สกิลแรก (Tier S) และแถววิชาให้ปลดล็อกครบถ้วน
      if (!parsed.unlockedElementRows) parsed.unlockedElementRows = [];
      for (const row of INITIAL_UNLOCKED_ELEMENT_ROWS) {
        if (!parsed.unlockedElementRows.includes(row)) {
          parsed.unlockedElementRows.push(row);
        }
      }

      if (!parsed.unlockedSkills) parsed.unlockedSkills = [];
      for (const skId of INITIAL_UNLOCKED_SKILLS) {
        if (!parsed.unlockedSkills.includes(skId)) {
          parsed.unlockedSkills.push(skId);
        }
        if (!parsed.skillLevels[skId]) {
          parsed.skillLevels[skId] = 1;
        }
      }

      // Migration: แปลงสัตว์ SS ธาตุมืดสาย Supporter เดิม (cait_sith) เป็น เบลเซบับ (beelzebub)
      if (parsed.ownedHeroes && parsed.ownedHeroes['cait_sith']) {
        const oldHero = parsed.ownedHeroes['cait_sith'];
        if (!parsed.ownedHeroes['beelzebub']) {
          parsed.ownedHeroes['beelzebub'] = { ...oldHero, heroId: 'beelzebub' };
        }
        delete parsed.ownedHeroes['cait_sith'];
      }
      if (parsed.inventory?.shards && parsed.inventory.shards['cait_sith']) {
        parsed.inventory.shards['beelzebub'] = (parsed.inventory.shards['beelzebub'] || 0) + parsed.inventory.shards['cait_sith'];
        delete parsed.inventory.shards['cait_sith'];
      }
      if (parsed.seenHeroes && parsed.seenHeroes['cait_sith']) {
        parsed.seenHeroes['beelzebub'] = parsed.seenHeroes['beelzebub'] || parsed.seenHeroes['cait_sith'];
        delete parsed.seenHeroes['cait_sith'];
      }
      if (parsed.claimedHeroResearch && parsed.claimedHeroResearch['cait_sith']) {
        parsed.claimedHeroResearch['beelzebub'] = parsed.claimedHeroResearch['beelzebub'] || parsed.claimedHeroResearch['cait_sith'];
        delete parsed.claimedHeroResearch['cait_sith'];
      }
      if (parsed.activeTeam1v1) {
        if (parsed.activeTeam1v1.mainHeroId === 'cait_sith') parsed.activeTeam1v1.mainHeroId = 'beelzebub';
        if (parsed.activeTeam1v1.backupHeroId === 'cait_sith') parsed.activeTeam1v1.backupHeroId = 'beelzebub';
      }
      if (parsed.activeTeam2v2) {
        if (parsed.activeTeam2v2.slot0?.heroId === 'cait_sith') parsed.activeTeam2v2.slot0.heroId = 'beelzebub';
        if (parsed.activeTeam2v2.slot1?.heroId === 'cait_sith') parsed.activeTeam2v2.slot1.heroId = 'beelzebub';
      }

      // ตรวจสอบฮีโร่: ปรับให้สกิลตรงตามที่สัตว์นั้นมีจริง (กรองเอาเฉพาะสกิลที่ปลดล็อกแล้วในเซฟ)
      if (parsed.ownedHeroes) {
        for (const hId in parsed.ownedHeroes) {
          const hero = parsed.ownedHeroes[hId];
          const heroMeta = (heroesData.heroes as Array<{ id: string; element?: string; defaultSkills?: string[] }>).find(h => h.id === hId);
          const defaultS = getDefaultElementalSkillS(heroMeta?.element || 'fire');

          if (!hero.customSkills || hero.customSkills.length === 0) {
            hero.customSkills = [defaultS];
          } else {
            // หากยังมีสกิล 4 สกิลที่ตรงกับ defaultSkills เดิมใน Phase 1 ให้ปรับเป็นสกิลเริ่มต้นประจำธาตุ 1 สกิลระดับ S
            const defSkills = heroMeta?.defaultSkills;
            const isOldDefault4 = Boolean(defSkills &&
              hero.customSkills.length === 4 &&
              hero.customSkills.every((s, i) => s === defSkills[i]));

            if (isOldDefault4) {
              hero.customSkills = [defaultS];
            } else {
              // กรองเฉพาะสกิลที่ปลดล็อกแล้วเท่านั้นในเซฟ
              const filtered = hero.customSkills.filter(sk => Boolean(sk) && parsed.unlockedSkills.includes(sk));
              hero.customSkills = filtered.length > 0 ? filtered : [defaultS];
            }
          }
        }
      }

      // ตรวจสอบและเริ่มต้นโครงสร้างระบบสมุดสะสมสัตว์เลี้ยง (Codex) หากยังไม่มี
      if (!parsed.seenHeroes) {
        parsed.seenHeroes = {};
        for (const hId in (parsed.ownedHeroes || {})) {
          parsed.seenHeroes[hId] = Date.now();
        }
      }
      if (!parsed.claimedHeroResearch) {
        parsed.claimedHeroResearch = {};
      }
      if (!parsed.claimedBondRewards) {
        parsed.claimedBondRewards = [];
      }
      if (!parsed.claimedChapterStarChests) {
        parsed.claimedChapterStarChests = {};
      }
      if (!parsed.tutorialFlags) {
        parsed.tutorialFlags = { tribeGuideSeen: false };
      }

      // ตรวจสอบและเริ่มต้นโครงสร้างระบบเครื่องประดับ (Accessory System) หากยังไม่มี
      if (!parsed.inventory.accessories) {
        parsed.inventory.accessories = {};
      }
      if (parsed.inventory.enhanceStones === undefined) {
        parsed.inventory.enhanceStones = 25;
      }
      if (parsed.inventory.arcaneDust === undefined) {
        parsed.inventory.arcaneDust = 50;
      }
      if (!parsed.inventory.maxAccessorySlots) {
        parsed.inventory.maxAccessorySlots = 60;
      }
      if (!parsed.inventory.blueprints) {
        parsed.inventory.blueprints = {
          bp_bracelet_b: 2,
          bp_necklace_b: 2,
          bp_ring_b: 2,
          bp_bracelet_a: 1,
        };
      }
      if (!parsed.inventory.accessoryShards) {
        parsed.inventory.accessoryShards = {
          shard_accessory_b: 30,
          shard_accessory_a: 20,
        };
      }
      if (!parsed.inventory.omniShards) {
        parsed.inventory.omniShards = { B: 0, A: 0, S: 0, SS: 0 };
      } else {
        parsed.inventory.omniShards.B = parsed.inventory.omniShards.B || 0;
        parsed.inventory.omniShards.A = parsed.inventory.omniShards.A || 0;
        parsed.inventory.omniShards.S = parsed.inventory.omniShards.S || 0;
        parsed.inventory.omniShards.SS = parsed.inventory.omniShards.SS || 0;
      }
      if (!parsed.dungeonProgress) {
        parsed.dungeonProgress = {
          lastResetDate: '',
          dailyClearsUsed: {},
          clearedFloors: {},
          unlockedLoreIds: [],
          bonusRiftAvailable: null,
        };
      } else {
        if (!parsed.dungeonProgress.dailyClearsUsed) parsed.dungeonProgress.dailyClearsUsed = {};
        if (!parsed.dungeonProgress.clearedFloors) parsed.dungeonProgress.clearedFloors = {};
        if (!Array.isArray(parsed.dungeonProgress.unlockedLoreIds)) parsed.dungeonProgress.unlockedLoreIds = [];
      }
      if (parsed.ownedHeroes) {
        for (const hId in parsed.ownedHeroes) {
          if (!parsed.ownedHeroes[hId].equippedAccessories) {
            parsed.ownedHeroes[hId].equippedAccessories = {};
          }
          if (!isValidPlayerNatureId(parsed.ownedHeroes[hId].natureId)) {
            parsed.ownedHeroes[hId].natureId = getDeterministicInitialNature(hId);
          }
        }
      }

      // Migration: เปลี่ยนตัวละคร 'talos' (ยักษ์สัมฤทธิ์) -> 'gullinbursti' (พญาหมูป่าขนทอง กูลลินเบิร์สตี)
      if (parsed.ownedHeroes && parsed.ownedHeroes['talos']) {
        if (!parsed.ownedHeroes['gullinbursti']) {
          parsed.ownedHeroes['gullinbursti'] = { ...parsed.ownedHeroes['talos'] };
        }
        delete parsed.ownedHeroes['talos'];
      }
      if (parsed.inventory?.shards?.['talos']) {
        parsed.inventory.shards['gullinbursti'] =
          (parsed.inventory.shards['gullinbursti'] || 0) + parsed.inventory.shards['talos'];
        delete parsed.inventory.shards['talos'];
      }
      if (parsed.inventory?.accessories) {
        for (const acc of Object.values(parsed.inventory.accessories) as Array<{ equippedByHeroId?: string | null }>) {
          if (acc && acc.equippedByHeroId === 'talos') acc.equippedByHeroId = 'gullinbursti';
        }
      }
      if (parsed.activeTeam1v1) {
        if (parsed.activeTeam1v1.mainHeroId === 'talos') parsed.activeTeam1v1.mainHeroId = 'gullinbursti';
        if (parsed.activeTeam1v1.backupHeroId === 'talos') parsed.activeTeam1v1.backupHeroId = 'gullinbursti';
      }
      if (parsed.activeTeam2v2) {
        if (parsed.activeTeam2v2.slot0?.heroId === 'talos') parsed.activeTeam2v2.slot0.heroId = 'gullinbursti';
        if (parsed.activeTeam2v2.slot1?.heroId === 'talos') parsed.activeTeam2v2.slot1.heroId = 'gullinbursti';
      }
      if (parsed.activeTeam3v3) {
        if (parsed.activeTeam3v3.slot0?.heroId === 'talos') parsed.activeTeam3v3.slot0.heroId = 'gullinbursti';
        if (parsed.activeTeam3v3.slot1?.heroId === 'talos') parsed.activeTeam3v3.slot1.heroId = 'gullinbursti';
        if (parsed.activeTeam3v3.slot2?.heroId === 'talos') parsed.activeTeam3v3.slot2.heroId = 'gullinbursti';
      }
      if (parsed.pvpProgress?.opponents) {
        for (const opp of parsed.pvpProgress.opponents) {
          if (Array.isArray(opp.heroIds)) {
            opp.heroIds = opp.heroIds.map((hid: string) => (hid === 'talos' ? 'gullinbursti' : hid)) as [string, string, string];
          }
        }
      }

      const ownedIds = Object.keys(parsed.ownedHeroes);
      const isOnboardingUnassigned =
        Boolean(parsed.tutorialFlags?.onboardingActive) && !parsed.tutorialFlags?.onboardingTeamAssigned;

      if (ownedIds.length === 0) {
        parsed.activeTeam1v1 = { mainHeroId: '', backupHeroId: '' };
        parsed.activeTeam2v2 = {
          slot0: { heroId: '', row: 'front', col: 1 },
          slot1: { heroId: '', row: 'mid', col: 1 },
        };
        parsed.activeTeam3v3 = {
          slot0: { heroId: '', row: 'front', col: 1 },
          slot1: { heroId: '', row: 'mid', col: 1 },
          slot2: { heroId: '', row: 'back', col: 1 },
        };
      } else if (!isOnboardingUnassigned) {
        if (
          !parsed.activeTeam1v1 ||
          !parsed.ownedHeroes[parsed.activeTeam1v1.mainHeroId] ||
          (ownedIds.length >= 2 && !parsed.ownedHeroes[parsed.activeTeam1v1.backupHeroId])
        ) {
          parsed.activeTeam1v1 = {
            mainHeroId: ownedIds[0] || '',
            backupHeroId: ownedIds[1] || '',
          };
        }
      } else {
        if (!parsed.activeTeam1v1) {
          parsed.activeTeam1v1 = { mainHeroId: '', backupHeroId: '' };
        } else {
          if (parsed.activeTeam1v1.mainHeroId && !parsed.ownedHeroes[parsed.activeTeam1v1.mainHeroId]) {
            parsed.activeTeam1v1.mainHeroId = '';
          }
          if (parsed.activeTeam1v1.backupHeroId && !parsed.ownedHeroes[parsed.activeTeam1v1.backupHeroId]) {
            parsed.activeTeam1v1.backupHeroId = '';
          }
        }
      }

      if (
        ownedIds.length >= 2 &&
        (!parsed.activeTeam2v2 ||
          !parsed.activeTeam2v2.slot0 ||
          !parsed.activeTeam2v2.slot1 ||
          !parsed.ownedHeroes[parsed.activeTeam2v2.slot0.heroId] ||
          !parsed.ownedHeroes[parsed.activeTeam2v2.slot1.heroId] ||
          parsed.activeTeam2v2.slot0.heroId === parsed.activeTeam2v2.slot1.heroId)
      ) {
        const h0 = parsed.ownedHeroes[parsed.activeTeam1v1?.mainHeroId] ? parsed.activeTeam1v1.mainHeroId : ownedIds[0];
        const h1 = ownedIds.find(id => id !== h0) || ownedIds[1] || h0;
        parsed.activeTeam2v2 = {
          slot0: { heroId: h0, row: 'front', col: 1 },
          slot1: { heroId: h1, row: 'mid', col: 1 },
        };
      }

      // Migration: activeTeam3v3 (สำหรับโหมด 3v3 ตั้งแต่บทที่ 5-6 เป็นต้นไป)
      const t3 = parsed.activeTeam3v3;
      const t3HeroIds = t3 ? [t3.slot0?.heroId, t3.slot1?.heroId, t3.slot2?.heroId] : [];
      const t3DistinctCount = new Set(t3HeroIds.filter(Boolean)).size;
      const t3Invalid =
        !t3 ||
        !t3.slot0 ||
        !t3.slot1 ||
        !t3.slot2 ||
        (ownedIds.length >= 3 &&
          (!parsed.ownedHeroes[t3.slot0.heroId] ||
            !parsed.ownedHeroes[t3.slot1.heroId] ||
            !parsed.ownedHeroes[t3.slot2.heroId] ||
            t3DistinctCount < 3));

      if (t3Invalid) {
        const h0 = parsed.ownedHeroes[parsed.activeTeam2v2?.slot0?.heroId]
          ? parsed.activeTeam2v2.slot0.heroId
          : ownedIds[0] || '';
        const h1 = parsed.ownedHeroes[parsed.activeTeam2v2?.slot1?.heroId] && parsed.activeTeam2v2.slot1.heroId !== h0
          ? parsed.activeTeam2v2.slot1.heroId
          : ownedIds.find(id => id !== h0) || '';
        const h2 = ownedIds.find(id => id !== h0 && id !== h1) || '';
        parsed.activeTeam3v3 = {
          slot0: { heroId: h0, row: 'front', col: 1 },
          slot1: { heroId: h1, row: 'mid', col: 1 },
          slot2: { heroId: h2, row: 'back', col: 1 },
        };
      }

      // Migration: activeTeam4v4 (สำหรับโหมด 4v4 ตั้งแต่ด่าน 12-6 เป็นต้นไป)
      const t4 = parsed.activeTeam4v4;
      const t4HeroIds = t4 ? [t4.slot0?.heroId, t4.slot1?.heroId, t4.slot2?.heroId, t4.slot3?.heroId] : [];
      const t4DistinctCount = new Set(t4HeroIds.filter(Boolean)).size;
      const t4Invalid =
        !t4 ||
        !t4.slot0 ||
        !t4.slot1 ||
        !t4.slot2 ||
        !t4.slot3 ||
        (ownedIds.length >= 4 &&
          (!parsed.ownedHeroes[t4.slot0.heroId] ||
            !parsed.ownedHeroes[t4.slot1.heroId] ||
            !parsed.ownedHeroes[t4.slot2.heroId] ||
            !parsed.ownedHeroes[t4.slot3.heroId] ||
            t4DistinctCount < 4));

      if (t4Invalid) {
        const sortedByPower = [...ownedIds].sort(
          (a, b) => (parsed.ownedHeroes[b]?.level || 1) - (parsed.ownedHeroes[a]?.level || 1)
        );
        const h0 = parsed.ownedHeroes[parsed.activeTeam3v3?.slot0?.heroId]
          ? parsed.activeTeam3v3.slot0.heroId
          : sortedByPower[0] || '';
        const h1 = parsed.ownedHeroes[parsed.activeTeam3v3?.slot1?.heroId] && parsed.activeTeam3v3.slot1.heroId !== h0
          ? parsed.activeTeam3v3.slot1.heroId
          : sortedByPower.find(id => id !== h0) || '';
        const h2 = parsed.ownedHeroes[parsed.activeTeam3v3?.slot2?.heroId] &&
          parsed.activeTeam3v3.slot2.heroId !== h0 &&
          parsed.activeTeam3v3.slot2.heroId !== h1
          ? parsed.activeTeam3v3.slot2.heroId
          : sortedByPower.find(id => id !== h0 && id !== h1) || '';
        const picked3 = [h0, h1, h2].filter(Boolean);
        const h3 =
          sortedByPower.find(id => !picked3.includes(id) && validateTeamRoleLimit([...picked3, id]).valid) ||
          sortedByPower.find(id => !picked3.includes(id)) ||
          '';
        parsed.activeTeam4v4 = {
          slot0: { heroId: h0, row: 'front', col: 0 },
          slot1: { heroId: h1, row: 'front', col: 2 },
          slot2: { heroId: h2, row: 'mid', col: 1 },
          slot3: { heroId: h3, row: 'back', col: 1 },
        };
      }

      if (!Array.isArray(parsed.unlockedStages)) {
        parsed.unlockedStages = ['stage_1_1'];
      }
      if (!parsed.clearedStages) {
        parsed.clearedStages = {};
      }
      if (!parsed.clearedHardStages) {
        parsed.clearedHardStages = {};
      }
      // Migration: ผู้เล่นที่ผ่านด่าน 1-10 แล้วก่อนมีบทที่ 2 จะปลดล็อกด่าน 2-1 อัตโนมัติ
      if (parsed.clearedStages['stage_1_10'] && !parsed.unlockedStages.includes('stage_2_1')) {
        parsed.unlockedStages.push('stage_2_1');
      }
      // Migration: ผู้เล่นที่ผ่านด่าน 2-10 แล้วก่อนมีบทที่ 3 จะปลดล็อกด่าน 3-1 อัตโนมัติ
      if (parsed.clearedStages['stage_2_10'] && !parsed.unlockedStages.includes('stage_3_1')) {
        parsed.unlockedStages.push('stage_3_1');
      }
      // Migration: ผู้เล่นที่ผ่านด่าน 3-10 แล้วก่อนมีบทที่ 4 จะปลดล็อกด่าน 4-1 อัตโนมัติ
      if (parsed.clearedStages['stage_3_10'] && !parsed.unlockedStages.includes('stage_4_1')) {
        parsed.unlockedStages.push('stage_4_1');
      }
      // Migration: ผู้เล่นที่ผ่านด่าน 4-10 แล้วก่อนมีบทที่ 5 จะปลดล็อกด่าน 5-1 อัตโนมัติ
      if (parsed.clearedStages['stage_4_10'] && !parsed.unlockedStages.includes('stage_5_1')) {
        parsed.unlockedStages.push('stage_5_1');
      }
      // Migration: ผู้เล่นที่ผ่านด่าน 5-10 แล้วก่อนมีบทที่ 6 จะปลดล็อกด่าน 6-1 อัตโนมัติ
      if (parsed.clearedStages['stage_5_10'] && !parsed.unlockedStages.includes('stage_6_1')) {
        parsed.unlockedStages.push('stage_6_1');
      }
      // Migration: ผู้เล่นที่ผ่านด่าน 6-10 แล้วก่อนมีบทที่ 7 จะปลดล็อกด่าน 7-1 อัตโนมัติ
      if (parsed.clearedStages['stage_6_10'] && !parsed.unlockedStages.includes('stage_7_1')) {
        parsed.unlockedStages.push('stage_7_1');
      }
      // Migration: ผู้เล่นที่ผ่านด่าน 7-10 แล้วก่อนมีบทที่ 8 จะปลดล็อกด่าน 8-1 อัตโนมัติ
      if (parsed.clearedStages['stage_7_10'] && !parsed.unlockedStages.includes('stage_8_1')) {
        parsed.unlockedStages.push('stage_8_1');
      }

      // Migration: ถอดสกิลธาตุแพ้ทาง และสกิลระดับ L / AOE ต่างธาตุที่อาจค้างอยู่ในเซฟเก่าออกอย่างปลอดภัย
      const weakMap = new Map<string, Set<string>>(
        (elementsData.elements as Array<{ id: string; weakAgainst?: string[] }>).map(e => [
          e.id,
          new Set(e.weakAgainst || []),
        ])
      );
      const heroDefMap = new Map<string, { element: string; defaultSkills?: string[] }>(
        (heroesData.heroes as Array<{ id: string; element: string; defaultSkills?: string[] }>).map(h => [h.id, h])
      );
      const multiTargetScopes = new Set(['all_enemies', 'front_enemies', 'all_allies']);
      const skillMetaMap = new Map<string, { element: string; isHighTierOrAoe: boolean }>(
        (
          skillsData.skills as Array<{ id: string; element: string; tier?: string; targetScope?: string }>
        ).map(s => [
          s.id,
          {
            element: s.element,
            isHighTierOrAoe:
              s.id.endsWith('_aoe') ||
              s.tier === 'L' ||
              s.tier === 'AOE' ||
              Boolean(s.targetScope && multiTargetScopes.has(s.targetScope)),
          },
        ])
      );
      for (const [hId, owned] of Object.entries(parsed.ownedHeroes || {})) {
        if (!owned || !Array.isArray(owned.customSkills)) continue;
        const hDef = heroDefMap.get(hId);
        const hEl = hDef?.element;
        if (!hEl) continue;
        const weakSet = weakMap.get(hEl);
        let strippedAny = false;
        owned.customSkills = owned.customSkills.map(sId => {
          if (!sId) return '';
          const skMeta = skillMetaMap.get(sId);
          if (!skMeta || !skMeta.element || skMeta.element === 'neutral') return sId;
          if (weakSet?.has(skMeta.element)) {
            strippedAny = true;
            return '';
          }
          if (skMeta.element !== hEl && skMeta.isHighTierOrAoe) {
            strippedAny = true;
            return '';
          }
          return sId;
        });
        if (strippedAny && owned.customSkills.every(s => !s)) {
          const fallbackS = hDef?.defaultSkills?.[0] || `${hEl}_s`;
          if (fallbackS) {
            owned.customSkills = [fallbackS];
          }
        }
      }

      return parsed;
    } catch (err) {
      console.error('[SaveManager] โหลดเซฟล้มเหลว:', err);
      return this.getStarterData();
    }
  }

  /**
   * บันทึกข้อมูลลงใน LocalStorage
   */
  public save(customData?: PlayerSaveData): void {
    try {
      if (customData) this.data = customData;
      this.data.lastSavedAt = Date.now();
      if (typeof window !== 'undefined' && window.localStorage) {
        const serialized = JSON.stringify(this.data);
        window.localStorage.setItem(this.activeSaveKey, serialized);
        if (this.activeSaveKey !== SAVE_KEY) {
          window.localStorage.setItem(SAVE_KEY, serialized);
        }
      }
      this.emitSave();
    } catch (err) {
      console.error('[SaveManager] บันทึกเซฟล้มเหลว:', err);
    }
  }

  /**
   * ล้างข้อมูลเซฟและรีเซ็ตกลับเป็นค่าเริ่มต้น
   */
  public reset(): PlayerSaveData {
    this.data = this.getStarterData();
    this.save();
    return this.data;
  }

  public getData(): PlayerSaveData {
    return this.data;
  }

  // ==========================================
  // การจัดการทรัพยากร (Inventory Management)
  // ==========================================

  public addGold(amt: number): void {
    this.data.inventory.gold = Math.max(0, this.data.inventory.gold + amt);
    this.save();
  }

  public addCrystals(amt: number): void {
    this.data.inventory.crystals = Math.max(0, this.data.inventory.crystals + amt);
    this.save();
  }

  public addFood(amt: number): void {
    // ระบบเสบียงเนื้อถูกแทนที่ด้วย EXP จากการต่อสู้ & แคมป์ฝึก Idle แล้ว — แปลงค่าที่ค้างจากรางวัลเก่าเป็นเหรียญทองอัตโนมัติ
    if (amt > 0) {
      this.data.inventory.gold = Math.max(0, this.data.inventory.gold + Math.round(amt * 0.6));
      this.save();
    }
  }

  public addWarmth(amt: number): void {
    this.data.inventory.warmth = Math.max(0, this.data.inventory.warmth + amt);
    this.save();
  }

  public addEggs(type: EggType, count = 1): void {
    if (type === 'normal') this.data.inventory.normalEggs += count;
    else if (type === 'gold') this.data.inventory.goldEggs += count;
    else if (type === 'mythic') this.data.inventory.mythicEggs += count;
    this.save();
  }

  public addShards(heroId: string, count: number): void {
    if (count <= 0) return;
    this.data.inventory.shards[heroId] = (this.data.inventory.shards[heroId] || 0) + count;
    this.save();
  }

  public getOmniShards(rarity: Rarity): number {
    return this.data.inventory.omniShards?.[rarity] || 0;
  }

  public addOmniShards(rarity: Rarity, count: number): void {
    if (count <= 0) return;
    if (!this.data.inventory.omniShards) {
      this.data.inventory.omniShards = { B: 0, A: 0, S: 0, SS: 0 };
    }
    this.data.inventory.omniShards[rarity] = (this.data.inventory.omniShards[rarity] || 0) + count;
    this.save();
  }

  /** บันทึกว่าผ่านคู่มือนำทางดันเจี้ยนแล้ว และแจกของขวัญต้อนรับครั้งแรก (200 Gold + เศษเลือกได้ Rank B x5) */
  public completeDungeonGuide(): { grantedWelcomeReward: boolean } {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    this.data.tutorialFlags.dungeonGuideSeen = true;
    let grantedWelcomeReward = false;
    if (!this.data.tutorialFlags.dungeonGuideRewardClaimed) {
      this.data.tutorialFlags.dungeonGuideRewardClaimed = true;
      this.data.inventory.gold += 200;
      if (!this.data.inventory.omniShards) {
        this.data.inventory.omniShards = { B: 0, A: 0, S: 0, SS: 0 };
      }
      this.data.inventory.omniShards.B = (this.data.inventory.omniShards.B || 0) + 5;
      grantedWelcomeReward = true;
    }
    this.save();
    return { grantedWelcomeReward };
  }

  /**
   * แปลงเศษวิญญาณบริสุทธิ์แบบเลือกตัวได้ (Omni-Shards) เป็นเศษวิญญาณของสัตว์เลี้ยงที่เจาะจง
   * (อัตรา 1:1 ตามระดับความหายาก B / A / S / SS ของสัตว์เลี้ยงเป้าหมาย)
   */
  public convertOmniShardsToHero(
    heroId: string,
    amount: number
  ): {
    success: boolean;
    message: string;
    rarity?: Rarity;
    newHeroShards?: number;
    remainingOmni?: number;
  } {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { success: false, message: 'จำนวนเศษวิญญาณที่ต้องการแปลงต้องมากกว่า 0' };
    }
    const heroDef = (heroesData.heroes as Array<{ id: string; name: string; rarity: Rarity }>).find(
      h => h.id === heroId
    );
    if (!heroDef) {
      return { success: false, message: `ไม่พบข้อมูลสัตว์เลี้ยงรหัส ${heroId}` };
    }
    const rarity = heroDef.rarity;
    const currentOmni = this.getOmniShards(rarity);
    if (currentOmni < amount) {
      return {
        success: false,
        message: `เศษวิญญาณบริสุทธิ์ระดับ ${rarity} ไม่เพียงพอ (มี ${currentOmni} / ต้องการ ${amount})`,
      };
    }
    if (!this.data.inventory.omniShards) {
      this.data.inventory.omniShards = { B: 0, A: 0, S: 0, SS: 0 };
    }
    this.data.inventory.omniShards[rarity] = currentOmni - amount;
    this.data.inventory.shards[heroId] = (this.data.inventory.shards[heroId] || 0) + amount;
    this.save();
    return {
      success: true,
      message: `แปลงเศษวิญญาณบริสุทธิ์ระดับ ${rarity} x${amount} เป็นเศษของ ${heroDef.name} สำเร็จ!`,
      rarity,
      newHeroShards: this.data.inventory.shards[heroId],
      remainingOmni: this.data.inventory.omniShards[rarity],
    };
  }

  public addElementStone(element: string, count = 1): void {
    if (count <= 0) return;
    this.data.inventory.elementStones[element] = (this.data.inventory.elementStones[element] || 0) + count;
    this.save();
  }

  public addSkillBook(skillId: string, count = 1): void {
    if (count <= 0) return;
    this.data.inventory.skillBooks[skillId] = (this.data.inventory.skillBooks[skillId] || 0) + count;
    this.save();
  }

  public consumeResources(costs: {
    gold?: number;
    crystals?: number;
    food?: number;
    warmth?: number;
    normalEggs?: number;
    goldEggs?: number;
    mythicEggs?: number;
    enhanceStones?: number;
    arcaneDust?: number;
    expeditionCompasses?: number;
    researchMagnifiers?: number;
    campaignSweepTickets?: number;
    towerKeys?: number;
    wandCores?: number;
    conductorCrystals?: number;
    enhanceLuckOres?: number;
    enhanceProtectOres?: number;
    enhanceTransferStones?: number;
  }): boolean {
    const inv = this.data.inventory;
    if ((costs.gold ?? 0) > inv.gold) return false;
    if ((costs.crystals ?? 0) > inv.crystals) return false;
    if ((costs.food ?? 0) > inv.food) return false;
    if ((costs.warmth ?? 0) > inv.warmth) return false;
    if ((costs.normalEggs ?? 0) > inv.normalEggs) return false;
    if ((costs.goldEggs ?? 0) > inv.goldEggs) return false;
    if ((costs.mythicEggs ?? 0) > inv.mythicEggs) return false;
    if ((costs.enhanceStones ?? 0) > (inv.enhanceStones || 0)) return false;
    if ((costs.arcaneDust ?? 0) > (inv.arcaneDust || 0)) return false;
    if ((costs.expeditionCompasses ?? 0) > (inv.expeditionCompasses || 0)) return false;
    if ((costs.researchMagnifiers ?? 0) > (inv.researchMagnifiers || 0)) return false;
    if ((costs.campaignSweepTickets ?? 0) > (inv.campaignSweepTickets || 0)) return false;
    if ((costs.towerKeys ?? 0) > (inv.towerKeys || 0)) return false;
    if ((costs.wandCores ?? 0) > (inv.wandCores || 0)) return false;
    if ((costs.conductorCrystals ?? 0) > (inv.conductorCrystals || 0)) return false;
    if ((costs.enhanceLuckOres ?? 0) > (inv.enhanceLuckOres || 0)) return false;
    if ((costs.enhanceProtectOres ?? 0) > (inv.enhanceProtectOres || 0)) return false;
    if ((costs.enhanceTransferStones ?? 0) > (inv.enhanceTransferStones || 0)) return false;

    if (costs.gold) inv.gold -= costs.gold;
    if (costs.crystals) inv.crystals -= costs.crystals;
    if (costs.food) inv.food -= costs.food;
    if (costs.warmth) inv.warmth -= costs.warmth;
    if (costs.normalEggs) inv.normalEggs -= costs.normalEggs;
    if (costs.goldEggs) inv.goldEggs -= costs.goldEggs;
    if (costs.mythicEggs) inv.mythicEggs -= costs.mythicEggs;
    if (costs.enhanceStones) inv.enhanceStones = (inv.enhanceStones || 0) - costs.enhanceStones;
    if (costs.arcaneDust) inv.arcaneDust = (inv.arcaneDust || 0) - costs.arcaneDust;
    if (costs.expeditionCompasses) inv.expeditionCompasses = (inv.expeditionCompasses || 0) - costs.expeditionCompasses;
    if (costs.researchMagnifiers) inv.researchMagnifiers = (inv.researchMagnifiers || 0) - costs.researchMagnifiers;
    if (costs.campaignSweepTickets) inv.campaignSweepTickets = (inv.campaignSweepTickets || 0) - costs.campaignSweepTickets;
    if (costs.towerKeys) inv.towerKeys = (inv.towerKeys || 0) - costs.towerKeys;
    if (costs.wandCores) inv.wandCores = (inv.wandCores || 0) - costs.wandCores;
    if (costs.conductorCrystals) inv.conductorCrystals = (inv.conductorCrystals || 0) - costs.conductorCrystals;
    if (costs.enhanceLuckOres) inv.enhanceLuckOres = (inv.enhanceLuckOres || 0) - costs.enhanceLuckOres;
    if (costs.enhanceProtectOres) inv.enhanceProtectOres = (inv.enhanceProtectOres || 0) - costs.enhanceProtectOres;
    if (costs.enhanceTransferStones) inv.enhanceTransferStones = (inv.enhanceTransferStones || 0) - costs.enhanceTransferStones;

    this.save();
    return true;
  }

  public addEnhanceStones(amount: number): void {
    if (amount <= 0) return;
    this.data.inventory.enhanceStones = Math.max(0, (this.data.inventory.enhanceStones || 0) + amount);
    this.save();
  }

  public addArcaneDust(amount: number): void {
    if (amount <= 0) return;
    this.data.inventory.arcaneDust = Math.max(0, (this.data.inventory.arcaneDust || 0) + amount);
    this.save();
  }

  public addDungeonTickets(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.dungeonTickets = Math.max(0, (this.data.inventory.dungeonTickets || 0) + amount);
    this.save();
  }

  public addCampaignSweepTickets(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.campaignSweepTickets = Math.max(0, (this.data.inventory.campaignSweepTickets || 0) + amount);
    this.save();
  }

  public addTowerKeys(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.towerKeys = Math.max(0, (this.data.inventory.towerKeys || 0) + amount);
    this.save();
  }

  public consumeTowerKey(): boolean {
    const cur = this.data.inventory.towerKeys || 0;
    if (cur <= 0) return false;
    this.data.inventory.towerKeys = cur - 1;
    this.save();
    return true;
  }

  public addExpeditionCompasses(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.expeditionCompasses = Math.max(0, (this.data.inventory.expeditionCompasses || 0) + amount);
    this.save();
  }

  public addResearchMagnifiers(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.researchMagnifiers = Math.max(0, (this.data.inventory.researchMagnifiers || 0) + amount);
    this.save();
  }

  public addIdleHourglasses(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.idleHourglasses = Math.max(0, (this.data.inventory.idleHourglasses || 0) + amount);
    this.save();
  }

  public consumeIdleHourglass(amount = 1): boolean {
    const cur = this.data.inventory.idleHourglasses || 0;
    if (amount <= 0 || cur < amount) return false;
    this.data.inventory.idleHourglasses = cur - amount;
    this.save();
    return true;
  }

  public addIdleLanterns(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.idleLanterns = Math.max(0, (this.data.inventory.idleLanterns || 0) + amount);
    this.save();
  }

  public consumeIdleLantern(amount = 1): boolean {
    const cur = this.data.inventory.idleLanterns || 0;
    if (amount <= 0 || cur < amount) return false;
    this.data.inventory.idleLanterns = cur - amount;
    this.save();
    return true;
  }

  public addIdleInstantTickets(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.idleInstantTickets = Math.max(0, (this.data.inventory.idleInstantTickets || 0) + amount);
    this.save();
  }

  public consumeIdleInstantTicket(amount = 1): boolean {
    const cur = this.data.inventory.idleInstantTickets || 0;
    if (amount <= 0 || cur < amount) return false;
    this.data.inventory.idleInstantTickets = cur - amount;
    this.save();
    return true;
  }

  public addWandCores(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.wandCores = Math.max(0, (this.data.inventory.wandCores || 0) + amount);
    this.save();
  }

  public addConductorCrystals(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.conductorCrystals = Math.max(0, (this.data.inventory.conductorCrystals || 0) + amount);
    this.save();
  }

  public addEnhanceLuckOres(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.enhanceLuckOres = Math.max(0, (this.data.inventory.enhanceLuckOres || 0) + amount);
    this.save();
  }

  public addEnhanceProtectOres(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.enhanceProtectOres = Math.max(0, (this.data.inventory.enhanceProtectOres || 0) + amount);
    this.save();
  }

  public addEnhanceTransferStones(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.enhanceTransferStones = Math.max(
      0,
      (this.data.inventory.enhanceTransferStones || 0) + amount
    );
    this.save();
  }

  public addArenaMedals(amount = 1): void {
    if (amount <= 0) return;
    this.data.inventory.arenaMedals = Math.max(0, (this.data.inventory.arenaMedals || 0) + amount);
    this.save();
  }

  public consumeArenaMedals(amount: number): boolean {
    const have = this.data.inventory.arenaMedals || 0;
    if (amount <= 0 || have < amount) return false;
    this.data.inventory.arenaMedals = have - amount;
    this.save();
    return true;
  }

  public addAccessory(item: AccessoryItem): void {
    if (!this.data.inventory.accessories) {
      this.data.inventory.accessories = {};
    }
    this.data.inventory.accessories[item.instanceId] = item;
    this.save();
  }

  public removeAccessory(instanceId: string): void {
    if (!this.data.inventory.accessories) return;
    delete this.data.inventory.accessories[instanceId];
    // ปลดออกจากสัตว์เลี้ยงที่สวมใส่อยู่ทุกตัว
    for (const hId in this.data.ownedHeroes) {
      const eq = this.data.ownedHeroes[hId].equippedAccessories;
      if (eq) {
        if (eq.bracelet === instanceId) delete eq.bracelet;
        if (eq.necklace === instanceId) delete eq.necklace;
        if (eq.ring_left === instanceId) delete eq.ring_left;
        if (eq.ring_right === instanceId) delete eq.ring_right;
      }
    }
    this.save();
  }

  public setHeroEquippedAccessory(heroId: string, slot: AccessorySlot, instanceId?: string): void {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return;
    if (!hero.equippedAccessories) {
      hero.equippedAccessories = {};
    }
    if (instanceId) {
      // ปลดจากสัตว์ตัวอื่นก่อน
      for (const otherHeroId in this.data.ownedHeroes) {
        const otherEq = this.data.ownedHeroes[otherHeroId]?.equippedAccessories;
        if (otherEq) {
          if (otherEq.bracelet === instanceId) delete otherEq.bracelet;
          if (otherEq.necklace === instanceId) delete otherEq.necklace;
          if (otherEq.ring_left === instanceId) delete otherEq.ring_left;
          if (otherEq.ring_right === instanceId) delete otherEq.ring_right;
        }
      }
      hero.equippedAccessories[slot] = instanceId;
    } else {
      delete hero.equippedAccessories[slot];
    }
    this.save();
  }

  public unequipAccessory(heroId: string, slot: AccessorySlot): void {
    this.setHeroEquippedAccessory(heroId, slot, undefined);
  }

  public unequipAllAccessories(heroId: string): number {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero || !hero.equippedAccessories) return 0;
    let count = 0;
    const slots: AccessorySlot[] = ['bracelet', 'necklace', 'ring_left', 'ring_right'];
    for (const slot of slots) {
      if (hero.equippedAccessories[slot]) {
        delete hero.equippedAccessories[slot];
        count++;
      }
    }
    if (count > 0) this.save();
    return count;
  }

  public swapHeroRings(heroId: string): boolean {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return false;
    if (!hero.equippedAccessories) hero.equippedAccessories = {};
    const left = hero.equippedAccessories.ring_left;
    const right = hero.equippedAccessories.ring_right;
    if (!left && !right) return false;
    hero.equippedAccessories.ring_left = right;
    hero.equippedAccessories.ring_right = left;
    this.save();
    return true;
  }

  public swapHeroLoadouts(heroAId: string, heroBId: string) {
    const res = equipmentManager.swapHeroLoadouts(heroAId, heroBId, this.data);
    if (res.success) this.save();
    return res;
  }

  public transferAllAccessories(fromHeroId: string, toHeroId: string) {
    const res = equipmentManager.transferAllAccessories(fromHeroId, toHeroId, this.data);
    if (res.success) this.save();
    return res;
  }

  // ==========================================
  // เวิร์กช็อปเครื่องประดับ (Accessory Workshop: Enhance, Enchant & Salvage)
  // ==========================================

  public enhanceAccessory(
    instanceId: string,
    options?: { forceSuccess?: boolean; forceFail?: boolean; useLuckOre?: boolean; useProtectOre?: boolean }
  ): EnhanceResult {
    const res = equipmentManager.enhance(instanceId, this.data, options);
    this.save();
    if (res.success || Boolean(res.cost)) {
      this.emitGameplayEvent({ type: 'workshop_upgrade', kind: 'enhance' });
    }
    return res;
  }

  public enchantAccessory(instanceId: string, options?: EnchantOptions): EnchantResult {
    const res = equipmentManager.enchant(instanceId, this.data, options);
    if (res.success) {
      this.save();
      this.emitGameplayEvent({ type: 'workshop_upgrade', kind: 'enchant' });
    }
    return res;
  }

  public salvageAccessory(instanceId: string): SalvageResult {
    const res = equipmentManager.salvage(instanceId, this.data);
    if (res.success) this.save();
    return res;
  }

  public batchSalvageAccessories(instanceIds: string[]): BatchSalvageResult {
    const res = equipmentManager.batchSalvage(instanceIds, this.data);
    if (res.success) this.save();
    return res;
  }

  // ==========================================
  // Phase 2: ระบบคราฟท์เครื่องประดับ (Accessory Crafting Engine)
  // ==========================================

  public craftAccessory(recipeId: string, options?: CraftOptions): CraftResult {
    const res = craftingManager.craft(recipeId, this.data, options);
    if (res.success) this.save();
    return res;
  }

  public addBlueprint(bpId: string, count = 1): void {
    if (!this.data.inventory.blueprints) {
      this.data.inventory.blueprints = {};
    }
    this.data.inventory.blueprints[bpId] = (this.data.inventory.blueprints[bpId] || 0) + count;
    this.save();
  }

  public addAccessoryShard(shardId: string, count = 1): void {
    if (!this.data.inventory.accessoryShards) {
      this.data.inventory.accessoryShards = {};
    }
    this.data.inventory.accessoryShards[shardId] = (this.data.inventory.accessoryShards[shardId] || 0) + count;
    this.save();
  }

  // ==========================================
  // การพัฒนาสัตว์เลี้ยง (Progression: Level & Stars)
  // ==========================================

  /**
   * เพิ่มสัตว์เลี้ยงเข้าคลัง หากมีอยู่แล้วจะแปลงเป็นเศษวิญญาณ
   */
  public acquireHero(heroId: string): { isNew: boolean; hero: OwnedHeroData; shardsGained?: number } {
    const heroMeta = (heroesData.heroes as Array<{ id: string; rarity: string; element?: string; defaultSkills: string[]; preferredRow?: string }>).find(h => h.id === heroId);
    if (!heroMeta) throw new Error(`ไม่พบฮีโร่ ${heroId}`);

    if (this.data.ownedHeroes[heroId]) {
      const rarity = heroMeta.rarity as Rarity;
      const shards = SHARDS_PER_DUPLICATE[rarity] || 10;
      this.addShards(heroId, shards);
      return { isNew: false, hero: this.data.ownedHeroes[heroId], shardsGained: shards };
    }

    const defaultSkill = getDefaultElementalSkillS(heroMeta.element || 'fire');

    const newHero: OwnedHeroData = {
      heroId,
      level: 1,
      stars: 1,
      exp: 0,
      customSkills: [defaultSkill], // สัตว์เลี้ยงที่ได้ใหม่จากไข่จะมีสกิลเริ่มต้นประจำธาตุ 1 สกิลระดับ S
      preferredRow: (heroMeta.preferredRow as GridRow) || 'mid',
      natureId: rollRandomPetNature(),
    };

    this.data.ownedHeroes[heroId] = newHero;
    if (!this.data.seenHeroes) this.data.seenHeroes = {};
    this.data.seenHeroes[heroId] = Date.now(); // บันทึกลงสมุดสะสมอัตโนมัติเมื่อได้รับตัวใหม่
    this.save();
    return { isNew: true, hero: newHero };
  }

  /**
   * มอบ EXP ให้สัตว์เลี้ยง 1 ตัว พร้อมคำนวณเลเวลอัปอัตโนมัติและคืนค่า EXP ส่วนเกินหากถึง Max Level
   */
  public grantHeroExp(
    heroId: string,
    expAmount: number,
    options?: { skipSave?: boolean }
  ): HeroExpGrantResult & { overflowExp: number } {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) {
      return {
        heroId,
        expGained: 0,
        levelBefore: 1,
        levelAfter: 1,
        leveledUp: false,
        isMaxLevel: true,
        overflowExp: Math.max(0, Math.floor(expAmount)),
      };
    }

    const maxLv = getHeroMaxLevel(this.getHeroRebirthCount(heroId), hero.stars || 1);
    const levelBefore = Math.max(1, Math.floor(hero.level || 1));
    hero.level = Math.min(maxLv, levelBefore);
    hero.exp = Math.max(0, Math.floor(hero.exp || 0));

    if (hero.level >= maxLv || expAmount <= 0) {
      if (hero.level >= maxLv) hero.exp = 0;
      return {
        heroId,
        expGained: 0,
        levelBefore,
        levelAfter: hero.level,
        leveledUp: false,
        isMaxLevel: hero.level >= maxLv,
        overflowExp: Math.max(0, Math.floor(expAmount)),
      };
    }

    let remaining = Math.floor(expAmount);
    let levelsGained = 0;
    let applied = 0;

    while (remaining > 0 && hero.level < maxLv) {
      const need = getHeroExpToNextLevel(hero.level) - hero.exp;
      if (remaining >= need) {
        remaining -= need;
        applied += need;
        hero.level += 1;
        hero.exp = 0;
        levelsGained += 1;
      } else {
        hero.exp += remaining;
        applied += remaining;
        remaining = 0;
      }
    }

    if (hero.level >= maxLv) {
      hero.exp = 0;
    }

    if (!options?.skipSave && applied > 0) {
      this.save();
    }
    if (levelsGained > 0) {
      this.emitGameplayEvent({ type: 'hero_level_up', count: levelsGained });
    }

    return {
      heroId,
      expGained: applied,
      levelBefore,
      levelAfter: hero.level,
      leveledUp: levelsGained > 0,
      isMaxLevel: hero.level >= maxLv,
      overflowExp: remaining,
    };
  }

  /**
   * แจกจ่ายกอง EXP ให้กลุ่มสัตว์เลี้ยง (ใช้ทั้งจากการต่อสู้จริงและค่ายฝึก Idle)
   * - ตัวที่เลเวลตันแล้วจะแชร์ EXP ส่วนเกินให้เพื่อนที่ยังไม่ตันโดยอัตโนมัติ
   * - ตัวที่ KO ระหว่างต่อสู้ยังคงได้รับสัดส่วน 50% (weight = 0.5)
   */
  public grantPartyExp(
    heroIds: string[],
    totalExpPool: number,
    options?: { koHeroIds?: string[]; applyTeamSynergy?: boolean }
  ): HeroExpGrantResult[] {
    const uniqueIds = Array.from(new Set(heroIds.filter(id => Boolean(id && this.data.ownedHeroes[id]))));
    if (uniqueIds.length === 0 || totalExpPool <= 0) return [];

    const koSet = new Set(options?.koHeroIds || []);
    const synergyMult = options?.applyTeamSynergy ? 1 + Math.max(0, uniqueIds.length - 1) * 0.25 : 1;
    let pool = Math.max(0, Math.round(totalExpPool * synergyMult));

    const resultsMap = new Map<string, HeroExpGrantResult>();
    for (const id of uniqueIds) {
      const h = this.data.ownedHeroes[id];
      const maxLv = getHeroMaxLevel(this.getHeroRebirthCount(id), h.stars || 1);
      resultsMap.set(id, {
        heroId: id,
        expGained: 0,
        levelBefore: Math.max(1, Math.floor(h.level || 1)),
        levelAfter: Math.max(1, Math.floor(h.level || 1)),
        leveledUp: false,
        isMaxLevel: h.level >= maxLv,
      });
    }

    // วนแจกจ่ายซ้ำสูงสุด 5 รอบเพื่อส่งต่อ EXP ส่วนเกินจากตัวที่เพิ่งเลเวลตันให้เพื่อนที่ยังไม่ตัน
    for (let pass = 0; pass < 5 && pool > 0; pass++) {
      const eligible = uniqueIds.filter(id => {
        const h = this.data.ownedHeroes[id];
        const maxLv = getHeroMaxLevel(this.getHeroRebirthCount(id), h.stars || 1);
        return h.level < maxLv;
      });
      if (eligible.length === 0) break;

      const weights = eligible.map(id => (koSet.has(id) ? 0.5 : 1.0));
      const totalWeight = weights.reduce((a, b) => a + b, 0) || eligible.length;
      let nextOverflow = 0;

      for (let i = 0; i < eligible.length; i++) {
        const id = eligible[i];
        const share = i === eligible.length - 1
          ? Math.max(0, pool - Math.floor((pool * (totalWeight - weights[i])) / totalWeight))
          : Math.floor((pool * weights[i]) / totalWeight);
        if (share <= 0) continue;

        const res = this.grantHeroExp(id, share, { skipSave: true });
        nextOverflow += res.overflowExp;

        const acc = resultsMap.get(id)!;
        acc.expGained += res.expGained;
        acc.levelAfter = res.levelAfter;
        acc.leveledUp = acc.levelAfter > acc.levelBefore;
        acc.isMaxLevel = res.isMaxLevel;
      }

      pool = nextOverflow;
    }

    this.save();
    const out = uniqueIds.map(id => resultsMap.get(id)!);
    this.lastPartyExpResults = out;
    return out;
  }

  /**
   * อัปเลเวลสัตว์เลี้ยง (Legacy — ระบบหลักเปลี่ยนเป็นการเก็บ EXP จากการต่อสู้และค่ายฝึก Idle แล้ว)
   */
  public levelUpHero(heroId: string): { success: boolean; newLevel?: number; error?: string } {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return { success: false, error: 'ไม่พบฮีโร่ตัวนี้ในคลัง' };
    return { success: false, error: 'สัตว์เลี้ยงจะเพิ่มเลเวลจากการต่อสู้และค่ายฝึก Idle' };
  }

  /**
   * คืนค่าอัปเลเวลสัตว์เลี้ยงกลับเป็น Lv.1 พร้อมคืนเสบียงสัตว์ป่าและเหรียญทองที่ใช้ไปทั้งหมด 100%
   * (ระดับดาว, สกิลที่ติดตั้ง และเครื่องประดับยังคงอยู่ครบ)
   */
  public resetHeroLevel(heroId: string): {
    success: boolean;
    previousLevel?: number;
    refundedFood?: number;
    refundedGold?: number;
    error?: string;
  } {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return { success: false, error: 'ไม่พบสัตว์เลี้ยงตัวนี้ในคลัง' };
    if (hero.level <= 1) return { success: false, error: 'สัตว์เลี้ยงตัวนี้อยู่ที่ Lv.1 อยู่แล้ว' };

    const previousLevel = hero.level;
    const refund = getCumulativeLevelUpCost(previousLevel);

    hero.level = 1;
    hero.exp = 0;
    this.data.inventory.food += refund.food;
    this.data.inventory.gold += refund.gold;
    this.save();

    return {
      success: true,
      previousLevel,
      refundedFood: refund.food,
      refundedGold: refund.gold,
    };
  }

  /**
   * อัปดาวสัตว์เลี้ยง (Star Awakening ★1 -> ★5)
   */
  public starUpHero(heroId: string): { success: boolean; newStars?: number; error?: string } {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return { success: false, error: 'ไม่พบฮีโร่ตัวนี้ในคลัง' };
    if (hero.stars >= MAX_HERO_STARS) return { success: false, error: 'ฮีโร่ถึงระดับ 5 ดาวสูงสุดแล้ว' };

    const nextStar = hero.stars + 1;
    const requiredShards = STAR_UPGRADE_COSTS[nextStar] || 50;
    const currentShards = this.data.inventory.shards[heroId] || 0;

    if (currentShards < requiredShards) {
      return { success: false, error: `เศษวิญญาณไม่พอ (ต้องการ ${requiredShards} ชิ้น, มีอยู่ ${currentShards} ชิ้น)` };
    }

    this.data.inventory.shards[heroId] -= requiredShards;
    hero.stars = nextStar;
    this.save();
    this.emitGameplayEvent({ type: 'hero_star_up', count: 1 });
    return { success: true, newStars: hero.stars };
  }

  /**
   * บันทึกสกิล 4 ช่องที่สวมใส่
   */
  public setHeroSkills(heroId: string, skills: string[]): { success: boolean; error?: string } {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return { success: false, error: 'ไม่พบฮีโร่ตัวนี้ในคลัง' };
    hero.customSkills = [...skills.slice(0, 4)];
    this.save();
    this.emitGameplayEvent({ type: 'skill_action', kind: 'equip' });
    return { success: true };
  }

  /**
   * จัดทีมต่อสู้ 1v1 (ตัวหลัก + ตัวสำรอง) รองรับการตั้งค่าทีละตำแหน่งระหว่าง Onboarding
   */
  public setActiveTeam1v1(mainHeroId: string, backupHeroId: string): { success: boolean; error?: string } {
    if (mainHeroId && !this.data.ownedHeroes[mainHeroId]) {
      return { success: false, error: `ไม่พบฮีโร่ ${mainHeroId} ในครอบครอง` };
    }
    if (backupHeroId && !this.data.ownedHeroes[backupHeroId]) {
      return { success: false, error: `ไม่พบฮีโร่ ${backupHeroId} ในครอบครอง` };
    }
    if (mainHeroId && backupHeroId && mainHeroId === backupHeroId) {
      return { success: false, error: 'ฮีโร่ตัวหลักและตัวสำรองต้องไม่ซ้ำกัน' };
    }
    this.data.activeTeam1v1 = { mainHeroId, backupHeroId };
    if (
      mainHeroId &&
      backupHeroId &&
      mainHeroId !== backupHeroId &&
      this.data.ownedHeroes[mainHeroId] &&
      this.data.ownedHeroes[backupHeroId]
    ) {
      if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
      this.data.tutorialFlags.onboardingTeamAssigned = true;
    }
    this.save();
    return { success: true };
  }

  /**
   * จัดทีมต่อสู้ 2v2 บนกระดาน 3x3 (Slot 0 + Slot 1)
   */
  public setActiveTeam2v2(
    slot0: { heroId: string; row: GridRow; col: number },
    slot1: { heroId: string; row: GridRow; col: number }
  ): { success: boolean; error?: string } {
    if (!this.data.ownedHeroes[slot0.heroId]) return { success: false, error: `ไม่พบฮีโร่ ${slot0.heroId} ในครอบครอง` };
    if (!this.data.ownedHeroes[slot1.heroId]) return { success: false, error: `ไม่พบฮีโร่ ${slot1.heroId} ในครอบครอง` };
    if (slot0.heroId === slot1.heroId) return { success: false, error: 'ห้ามใช้ฮีโร่ตัวเดียวกันใน 2 ช่อง' };
    if (slot0.row === slot1.row && slot0.col === slot1.col) return { success: false, error: 'ห้ามวางฮีโร่ซ้อนกันบนพิกัดเดียวกัน' };
    if (slot0.col < 0 || slot0.col > 2 || slot1.col < 0 || slot1.col > 2) return { success: false, error: 'พิกัด Col ต้องอยู่ระหว่าง 0-2' };
    this.data.activeTeam2v2 = { slot0, slot1 };
    this.save();
    return { success: true };
  }

  /**
   * จัดทีมต่อสู้ 3v3 บนกระดาน 3x3 (Slot 0 + Slot 1 + Slot 2)
   */
  public setActiveTeam3v3(
    slot0: { heroId: string; row: GridRow; col: number },
    slot1: { heroId: string; row: GridRow; col: number },
    slot2: { heroId: string; row: GridRow; col: number }
  ): { success: boolean; error?: string } {
    const slots = [slot0, slot1, slot2];
    for (const s of slots) {
      if (!this.data.ownedHeroes[s.heroId]) {
        return { success: false, error: `ไม่พบฮีโร่ ${s.heroId} ในครอบครอง` };
      }
      if (s.col < 0 || s.col > 2) {
        return { success: false, error: 'พิกัด Col ต้องอยู่ระหว่าง 0-2' };
      }
    }
    const heroSet = new Set(slots.map(s => s.heroId));
    if (heroSet.size < 3) {
      return { success: false, error: 'ห้ามใช้ฮีโร่ตัวเดียวกันซ้ำในทีม 3v3' };
    }
    const posSet = new Set(slots.map(s => `${s.row}:${s.col}`));
    if (posSet.size < 3) {
      return { success: false, error: 'ห้ามวางฮีโร่ซ้อนกันบนพิกัดเดียวกัน' };
    }
    const roleCheck = validateTeamRoleLimit(slots.map(s => s.heroId));
    if (!roleCheck.valid) {
      return { success: false, error: roleCheck.error };
    }
    this.data.activeTeam3v3 = { slot0, slot1, slot2 };
    this.save();
    return { success: true };
  }

  /**
   * จัดทีมต่อสู้ 4v4 บนกระดาน 3x3 (Slot 0 + Slot 1 + Slot 2 + Slot 3 — ตั้งแต่ด่าน 12-6 เป็นต้นไป)
   */
  public setActiveTeam4v4(
    slot0: { heroId: string; row: GridRow; col: number },
    slot1: { heroId: string; row: GridRow; col: number },
    slot2: { heroId: string; row: GridRow; col: number },
    slot3: { heroId: string; row: GridRow; col: number }
  ): { success: boolean; error?: string } {
    const slots = [slot0, slot1, slot2, slot3];
    for (const s of slots) {
      if (!this.data.ownedHeroes[s.heroId]) {
        return { success: false, error: `ไม่พบฮีโร่ ${s.heroId} ในครอบครอง` };
      }
      if (s.col < 0 || s.col > 2) {
        return { success: false, error: 'พิกัด Col ต้องอยู่ระหว่าง 0-2' };
      }
    }
    const heroSet = new Set(slots.map(s => s.heroId));
    if (heroSet.size < 4) {
      return { success: false, error: 'ห้ามใช้ฮีโร่ตัวเดียวกันซ้ำในทีม 4v4' };
    }
    const posSet = new Set(slots.map(s => `${s.row}:${s.col}`));
    if (posSet.size < 4) {
      return { success: false, error: 'ห้ามวางฮีโร่ซ้อนกันบนพิกัดเดียวกัน' };
    }
    const roleCheck = validateTeamRoleLimit(slots.map(s => s.heroId));
    if (!roleCheck.valid) {
      return { success: false, error: roleCheck.error };
    }
    this.data.activeTeam4v4 = { slot0, slot1, slot2, slot3 };
    this.save();
    return { success: true };
  }

  // ==========================================
  // ตู้ฟักไข่ (Incubator System)
  // ==========================================

  /**
   * วางไข่ลงในช่องฟัก
   */
  public placeEgg(slotIndex: number, eggType: EggType): { success: boolean; error?: string } {
    if (slotIndex < 0 || slotIndex >= 2) return { success: false, error: 'สล็อตไม่ถูกต้อง' };
    if (this.data.incubatorSlots[slotIndex]) return { success: false, error: 'ช่องฟักนี้มีไข่อยู่แล้ว' };

    // หักไข่ออกจากคลัง
    const req: Partial<PlayerInventory> = {};
    if (eggType === 'normal') req.normalEggs = 1;
    else if (eggType === 'gold') req.goldEggs = 1;
    else if (eggType === 'mythic') req.mythicEggs = 1;

    if (!this.consumeResources(req)) {
      return { success: false, error: `ไม่มีไข่ประเภท ${eggType} ในกระเป๋า` };
    }

    const cfg = EGG_CONFIG[eggType];
    const hatchReductionPct = codexManager.getHatchTimeReductionPct(this.data);
    const effectiveDurationMs = Math.round(cfg.durationMs * (1 - hatchReductionPct / 100));

    this.data.incubatorSlots[slotIndex] = {
      slotIndex,
      eggType,
      startTime: Date.now(),
      durationMs: effectiveDurationMs,
    };

    this.save();
    this.emitGameplayEvent({ type: 'egg_placed', count: 1 });
    return { success: true };
  }

  /**
   * ตรวจสอบว่าไข่พร้อมฟักหรือยัง
   */
  public isEggReady(slotIndex: number): boolean {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return false;
    return Date.now() - slot.startTime >= slot.durationMs;
  }

  /**
   * ดึงเวลาคงเหลือในการฟัก (ms)
   */
  public getRemainingTimeMs(slotIndex: number): number {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return 0;
    const elapsed = Date.now() - slot.startTime;
    return Math.max(0, slot.durationMs - elapsed);
  }

  /**
   * ใช้พลังอบอุ่น (Warmth) เร่งเวลาฟัก
   */
  public applyWarmth(slotIndex: number, warmthToUse: number): { success: boolean; minutesReduced?: number; error?: string } {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return { success: false, error: 'ไม่มีไข่ในช่องนี้' };
    if (this.data.inventory.warmth < warmthToUse) return { success: false, error: 'พลังอบอุ่นไม่พอ' };

    // 1 พลังอบอุ่น = ลดเวลา 10 นาที (600,000 ms)
    const reduceMs = warmthToUse * 10 * 60 * 1000;
    slot.startTime -= reduceMs;
    this.data.inventory.warmth -= warmthToUse;
    this.save();
    return { success: true, minutesReduced: warmthToUse * 10 };
  }

  /**
   * คำนวณค่าเพชรสำหรับเร่งฟักไข่ในสล็อตเป้าหมายตามเวลาคงเหลือจริง
   */
  public getSlotInstantHatchCrystalCost(slotIndex: number): number {
    const remainingMs = this.getRemainingTimeMs(slotIndex);
    return getInstantHatchCrystalCost(remainingMs);
  }

  /**
   * ใช้เพชร (Crystals) เร่งฟักไข่ทันทีตามระยะเวลาคงเหลือจริง
   */
  public instantHatchSlotWithCrystals(slotIndex: number): {
    success: boolean;
    crystalsSpent?: number;
    error?: string;
  } {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return { success: false, error: 'ไม่มีไข่ในช่องนี้' };
    const remainingMs = this.getRemainingTimeMs(slotIndex);
    if (remainingMs <= 0) {
      return { success: false, error: 'ไข่พร้อมกะเทาะอยู่แล้ว ไม่จำเป็นต้องใช้เพชร' };
    }
    const cost = getInstantHatchCrystalCost(remainingMs);
    if (this.data.inventory.crystals < cost) {
      return {
        success: false,
        error: `เพชรไม่เพียงพอ (ต้องการ ${cost.toLocaleString()} 💎 แต่มี ${this.data.inventory.crystals.toLocaleString()} 💎)`,
      };
    }
    this.data.inventory.crystals -= cost;
    slot.startTime = Date.now() - slot.durationMs;
    this.save();
    return { success: true, crystalsSpent: cost };
  }

  /**
   * เร่งฟักทันที (โหมดทดสอบ Graybox / QA / Unit Test)
   */
  public instantHatchSlot(slotIndex: number): boolean {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return false;
    slot.startTime = Date.now() - slot.durationMs;
    this.save();
    return true;
  }

  /**
   * กะเทาะเปลือกไข่ (Hatch Egg) และรับสัตว์เลี้ยง
   */
  public hatchEgg(slotIndex: number): {
    success: boolean;
    hero?: OwnedHeroData;
    isNew?: boolean;
    shardsGained?: number;
    error?: string;
  } {
    const slot = this.data.incubatorSlots[slotIndex];
    if (!slot) return { success: false, error: 'ไม่มีไข่ในช่องนี้' };
    if (!this.isEggReady(slotIndex)) {
      return { success: false, error: 'ไข่ยังไม่พร้อมฟัก (เวลายังไม่ครบ)' };
    }

    const effectiveRates = getEffectiveEggRates(slot.eggType);
    let selectedRarity: Rarity = 'B';

    // เช็ก Pity ไข่ทอง: ครบ 30 ฟอง (หรือ 28 ฟองหากมีบัฟ Codex Mastery Lv.15) การันตี SS แน่นอน
    if (slot.eggType === 'gold') {
      this.data.pityCounterSS += 1;
      const codexLvlInfo = codexManager.getCodexLevelInfo(this.data);
      const targetPity = codexLvlInfo.currentLevel >= 15 ? 28 : 30;

      if (this.data.pityCounterSS >= targetPity) {
        selectedRarity = 'SS';
        this.data.pityCounterSS = 0;
      }
    }

    if (selectedRarity !== 'SS') {
      const roll = Math.random();
      let cumulative = 0;
      for (const r of ['B', 'A', 'S', 'SS'] as Rarity[]) {
        cumulative += effectiveRates[r];
        if (roll <= cumulative) {
          selectedRarity = r;
          break;
        }
      }
    }

    if (selectedRarity === 'SS') {
      this.data.pityCounterSS = 0; // รีเซ็ต Pity เมื่อได้ SS
    }

    // สุ่มตัวละครตาม Rarity ที่ได้ + ระบบคุ้มครองไข่ 2 ฟองแรก (แบบ A: สมดุลสายโจมตี + สายป้องกัน/สนับสนุน และไม่ซ้ำตัว/ธาตุ 100%)
    const allHeroes = heroesData.heroes as Array<{ id: string; rarity: string; role?: string; element?: string }>;
    const ownedIds = Object.keys(this.data.ownedHeroes);
    let candidateHeroes = allHeroes.filter(h => h.rarity === selectedRarity);

    if (ownedIds.length === 0) {
      // ฟองที่ 1 ของบัญชีใหม่: การันตีสายโจมตี (Striker / Assassin)
      const offensiveInRarity = candidateHeroes.filter(h => h.role === 'Striker' || h.role === 'Assassin');
      if (offensiveInRarity.length > 0) {
        candidateHeroes = offensiveInRarity;
      } else {
        const fallbackOffensive = allHeroes.filter(
          h => (h.rarity === 'B' || h.rarity === 'A') && (h.role === 'Striker' || h.role === 'Assassin')
        );
        if (fallbackOffensive.length > 0) candidateHeroes = fallbackOffensive;
      }
    } else if (ownedIds.length === 1) {
      // ฟองที่ 2 ของบัญชีใหม่: การันตีสายป้องกัน/ควบคุม/สนับสนุน (Tank / Controller / Supporter) คนละตัวและคนละธาตุกับตัวแรก
      const firstId = ownedIds[0];
      const firstMeta = allHeroes.find(h => h.id === firstId);
      const isTacticalRole = (role?: string) =>
        role === 'Tank' || role === 'Controller' || role === 'Supporter';
      const tacticalInRarity = candidateHeroes.filter(
        h => h.id !== firstId && h.element !== firstMeta?.element && isTacticalRole(h.role)
      );
      if (tacticalInRarity.length > 0) {
        candidateHeroes = tacticalInRarity;
      } else {
        const fallbackTactical = allHeroes.filter(
          h =>
            (h.rarity === 'B' || h.rarity === 'A') &&
            h.id !== firstId &&
            h.element !== firstMeta?.element &&
            isTacticalRole(h.role)
        );
        if (fallbackTactical.length > 0) {
          candidateHeroes = fallbackTactical;
        } else {
          candidateHeroes = allHeroes.filter(h => h.id !== firstId);
        }
      }
    }

    const chosen = candidateHeroes[Math.floor(Math.random() * candidateHeroes.length)];

    const res = this.acquireHero(chosen.id);

    // หากไม่ได้อยู่ในโหมดฝึกจัดทัพ Onboarding และทีมยังว่างอยู่ ให้เติมเข้าทีมอัตโนมัติ
    const updatedOwnedIds = Object.keys(this.data.ownedHeroes);
    if (!this.data.tutorialFlags?.onboardingActive) {
      if (!this.data.activeTeam1v1.mainHeroId && updatedOwnedIds[0]) {
        this.data.activeTeam1v1.mainHeroId = updatedOwnedIds[0];
      }
      if (!this.data.activeTeam1v1.backupHeroId && updatedOwnedIds[1]) {
        this.data.activeTeam1v1.backupHeroId = updatedOwnedIds[1];
      }
    }
    if (
      updatedOwnedIds.length >= 2 &&
      (!this.data.activeTeam2v2?.slot0?.heroId || !this.data.activeTeam2v2?.slot1?.heroId)
    ) {
      this.data.activeTeam2v2 = {
        slot0: { heroId: updatedOwnedIds[0], row: 'front', col: 1 },
        slot1: { heroId: updatedOwnedIds[1], row: 'mid', col: 1 },
      };
    }
    if (
      updatedOwnedIds.length >= 3 &&
      (!this.data.activeTeam3v3?.slot0?.heroId ||
        !this.data.activeTeam3v3?.slot1?.heroId ||
        !this.data.activeTeam3v3?.slot2?.heroId)
    ) {
      const s0 = this.data.activeTeam2v2?.slot0?.heroId || updatedOwnedIds[0];
      const s1 = this.data.activeTeam2v2?.slot1?.heroId || updatedOwnedIds.find(id => id !== s0) || updatedOwnedIds[1];
      const s2 = updatedOwnedIds.find(id => id !== s0 && id !== s1) || updatedOwnedIds[2];
      this.data.activeTeam3v3 = {
        slot0: { heroId: s0, row: 'front', col: 1 },
        slot1: { heroId: s1, row: 'mid', col: 1 },
        slot2: { heroId: s2, row: 'back', col: 1 },
      };
    }
    if (
      updatedOwnedIds.length >= 4 &&
      (!this.data.activeTeam4v4?.slot0?.heroId ||
        !this.data.activeTeam4v4?.slot1?.heroId ||
        !this.data.activeTeam4v4?.slot2?.heroId ||
        !this.data.activeTeam4v4?.slot3?.heroId)
    ) {
      const s0 = this.data.activeTeam3v3?.slot0?.heroId || updatedOwnedIds[0];
      const s1 = this.data.activeTeam3v3?.slot1?.heroId || updatedOwnedIds.find(id => id !== s0) || updatedOwnedIds[1];
      const s2 = this.data.activeTeam3v3?.slot2?.heroId || updatedOwnedIds.find(id => id !== s0 && id !== s1) || updatedOwnedIds[2];
      const picked3 = [s0, s1, s2];
      const s3 =
        updatedOwnedIds.find(id => !picked3.includes(id) && validateTeamRoleLimit([...picked3, id]).valid) ||
        updatedOwnedIds.find(id => !picked3.includes(id)) ||
        updatedOwnedIds[3];
      this.data.activeTeam4v4 = {
        slot0: { heroId: s0, row: 'front', col: 0 },
        slot1: { heroId: s1, row: 'front', col: 2 },
        slot2: { heroId: s2, row: 'mid', col: 1 },
        slot3: { heroId: s3, row: 'back', col: 1 },
      };
    }

    // เคลียร์สล็อตฟักไข่
    this.data.incubatorSlots[slotIndex] = null;
    this.data.totalEggsHatched += 1;
    this.save();
    this.emitGameplayEvent({ type: 'egg_hatched', count: 1 });

    return {
      success: true,
      hero: res.hero,
      isNew: res.isNew,
      shardsGained: res.shardsGained,
    };
  }

  // ==========================================
  // ด่านผจญภัย (Campaign Stages)
  // ==========================================

  public recordStageClear(
    stageId: string,
    stars: number,
    rewards: {
      gold?: number;
      food?: number;
      crystals?: number;
      warmth?: number;
      egg?: EggType;
      eggCount?: number;
      enhanceStones?: number;
      arcaneDust?: number;
      blueprints?: Record<string, number>;
      accessoryShards?: Record<string, number>;
      unlockedNextStageId?: string;
    }
  ): void {
    const existing = this.data.clearedStages[stageId];
    const firstClear = !existing;
    const isNewThreeStar = stars >= 3 && (existing?.stars || 0) < 3;

    this.data.clearedStages[stageId] = {
      stageId,
      stars: Math.max(existing?.stars || 0, stars),
      clearedAt: Date.now(),
      firstClearClaimed: true,
    };

    // บันทึกคิวแจ้งเตือน Modal ปลดล็อกโหมดใหม่เมื่อผ่านด่านเงื่อนไขครั้งแรก
    const UNLOCK_MILESTONE_STAGES = new Set([
      'stage_1_3',
      'stage_1_5',
      'stage_1_6',
      'stage_2_3',
      'stage_2_5',
      'stage_2_10',
      'stage_3_5',
      'stage_3_10',
      'stage_4_10',
      'stage_6_10',
    ]);
    if (firstClear && UNLOCK_MILESTONE_STAGES.has(stageId)) {
      const announced = this.data.announcedFeatureUnlockStages || [];
      if (!announced.includes(stageId)) {
        if (!Array.isArray(this.data.pendingFeatureUnlockStages)) {
          this.data.pendingFeatureUnlockStages = [];
        }
        if (!this.data.pendingFeatureUnlockStages.includes(stageId)) {
          this.data.pendingFeatureUnlockStages.push(stageId);
        }
      }
    }

    if (rewards.gold) this.addGold(rewards.gold);
    if (rewards.food) this.addFood(rewards.food);
    if (rewards.crystals) this.addCrystals(rewards.crystals);
    if (rewards.warmth) this.addWarmth(rewards.warmth);
    if (rewards.egg) this.addEggs(rewards.egg, Math.max(1, rewards.eggCount || 1));
    if (rewards.enhanceStones) this.addEnhanceStones(rewards.enhanceStones);
    if (rewards.arcaneDust) this.addArcaneDust(rewards.arcaneDust);
    if (rewards.blueprints) {
      for (const [bpId, count] of Object.entries(rewards.blueprints)) {
        if (count > 0) this.addBlueprint(bpId, count);
      }
    }
    if (rewards.accessoryShards) {
      for (const [shardId, count] of Object.entries(rewards.accessoryShards)) {
        if (count > 0) this.addAccessoryShard(shardId, count);
      }
    }

    if (rewards.unlockedNextStageId && !this.data.unlockedStages.includes(rewards.unlockedNextStageId)) {
      this.data.unlockedStages.push(rewards.unlockedNextStageId);
    }

    this.save();
    this.emitGameplayEvent({
      type: 'campaign_win',
      stageId,
      stars,
      isFirstClear: firstClear,
      isNewThreeStar,
    });
  }

  public getStageClear(stageId: string): StageClearRecord | undefined {
    return this.data.clearedStages[stageId];
  }

  public isStageCleared(stageId: string): boolean {
    return !!this.data.clearedStages[stageId];
  }

  public getPendingFeatureUnlockStage(): string | null {
    const queue = this.data.pendingFeatureUnlockStages;
    if (!Array.isArray(queue) || queue.length === 0) return null;
    return queue[0] || null;
  }

  public markFeatureUnlockAnnounced(stageId: string): void {
    if (Array.isArray(this.data.pendingFeatureUnlockStages)) {
      this.data.pendingFeatureUnlockStages = this.data.pendingFeatureUnlockStages.filter((id) => id !== stageId);
    }
    if (!Array.isArray(this.data.announcedFeatureUnlockStages)) {
      this.data.announcedFeatureUnlockStages = [];
    }
    if (!this.data.announcedFeatureUnlockStages.includes(stageId)) {
      this.data.announcedFeatureUnlockStages.push(stageId);
    }
    this.save();
  }

  public getTotalStars(): number {
    return Object.values(this.data.clearedStages).reduce((acc, cur) => acc + (cur.stars || 0), 0);
  }

  public getStageStars(stageId: string): number {
    return this.data.clearedStages[stageId]?.stars || 0;
  }

  public recordHardStageClear(
    stageId: string,
    stars: number,
    rewards: {
      gold?: number;
      food?: number;
      crystals?: number;
      warmth?: number;
      enhanceStones?: number;
      arcaneDust?: number;
      blueprints?: Record<string, number>;
      accessoryShards?: Record<string, number>;
      omniShards?: Partial<Record<Rarity, number>>;
    }
  ): void {
    if (!this.data.clearedHardStages) {
      this.data.clearedHardStages = {};
    }
    const existing = this.data.clearedHardStages[stageId];
    const firstClear = !existing;
    const isNewThreeStar = stars >= 3 && (existing?.stars || 0) < 3;

    this.data.clearedHardStages[stageId] = {
      stageId,
      stars: Math.max(existing?.stars || 0, stars),
      clearedAt: Date.now(),
      firstClearClaimed: true,
    };

    if (rewards.gold) this.addGold(rewards.gold);
    if (rewards.food) this.addFood(rewards.food);
    if (rewards.crystals) this.addCrystals(rewards.crystals);
    if (rewards.warmth) this.addWarmth(rewards.warmth);
    if (rewards.enhanceStones) this.addEnhanceStones(rewards.enhanceStones);
    if (rewards.arcaneDust) this.addArcaneDust(rewards.arcaneDust);
    if (rewards.blueprints) {
      for (const [bpId, count] of Object.entries(rewards.blueprints)) {
        if (count > 0) this.addBlueprint(bpId, count);
      }
    }
    if (rewards.accessoryShards) {
      for (const [shardId, count] of Object.entries(rewards.accessoryShards)) {
        if (count > 0) this.addAccessoryShard(shardId, count);
      }
    }
    if (rewards.omniShards) {
      for (const [rar, count] of Object.entries(rewards.omniShards)) {
        if (count && count > 0) this.addOmniShards(rar as Rarity, count);
      }
    }

    this.save();
    this.emitGameplayEvent({
      type: 'campaign_win',
      stageId,
      stars,
      isFirstClear: firstClear,
      isNewThreeStar,
    });
  }

  public isHardStageCleared(stageId: string): boolean {
    return !!this.data.clearedHardStages?.[stageId];
  }

  public getHardStageStars(stageId: string): number {
    return this.data.clearedHardStages?.[stageId]?.stars || 0;
  }

  public getTotalHardStars(): number {
    return Object.values(this.data.clearedHardStages || {}).reduce((acc, cur) => acc + (cur.stars || 0), 0);
  }

  public hasClaimedChapterStarChest(chestKey: string): boolean {
    return Boolean(this.data.claimedChapterStarChests?.[chestKey]);
  }

  public markChapterStarChestClaimed(chestKey: string): void {
    if (!this.data.claimedChapterStarChests) {
      this.data.claimedChapterStarChests = {};
    }
    this.data.claimedChapterStarChests[chestKey] = true;
    this.save();
  }

  public getBattleStance(): 'aggressive' | 'balanced' | 'defensive' | 'control' {
    return this.data.battleStance || 'balanced';
  }

  public setBattleStance(stance: 'aggressive' | 'balanced' | 'defensive' | 'control'): void {
    this.data.battleStance = stance;
    this.save();
  }

  public getManualTargetMode(): boolean {
    return Boolean(this.data.manualTargetMode);
  }

  public setManualTargetMode(enabled: boolean): void {
    this.data.manualTargetMode = enabled;
    this.save();
  }

  public isAutoRetryStageResultEnabled(): boolean {
    return this.data.autoRetryStageResult ?? true;
  }

  public setAutoRetryStageResult(enabled: boolean): void {
    this.data.autoRetryStageResult = enabled;
    this.save();
  }

  public isAutoSmartSwap1v1Enabled(): boolean {
    return this.data.autoSmartSwap1v1 ?? true;
  }

  public setAutoSmartSwap1v1(enabled: boolean): void {
    this.data.autoSmartSwap1v1 = enabled;
    this.save();
  }

  // ==========================================
  // ระบบพรีเซ็ตทีมโปรด (Team Presets — 5 ช่องต่อโหมด 2v2 / 3v3 / 4v4)
  // ==========================================

  private makeTeamPresetKey(mode: TeamPresetMode, slotIndex: number): string {
    return `${mode}_${slotIndex}`;
  }

  public getTeamPresets(mode?: TeamPresetMode): TeamPreset[] {
    const map = this.data.teamPresets || {};
    const list = Object.values(map).filter(p => !mode || p.mode === mode);
    list.sort((a, b) => a.slotIndex - b.slotIndex);
    return list;
  }

  public getTeamPreset(mode: TeamPresetMode, slotIndex: number): TeamPreset | null {
    const key = this.makeTeamPresetKey(mode, slotIndex);
    return this.data.teamPresets?.[key] ?? null;
  }

  public saveTeamPreset(
    mode: TeamPresetMode,
    slotIndex: number,
    customName?: string
  ): { success: boolean; preset?: TeamPreset; error?: string } {
    if (slotIndex < 1 || slotIndex > MAX_TEAM_PRESETS) {
      return { success: false, error: `ช่องพรีเซ็ตต้องอยู่ระหว่าง 1–${MAX_TEAM_PRESETS}` };
    }
    let slots: TeamPresetSlot[] = [];
    if (mode === '2v2') {
      const t = this.data.activeTeam2v2;
      slots = [
        { heroId: t.slot0.heroId, row: t.slot0.row, col: t.slot0.col },
        { heroId: t.slot1.heroId, row: t.slot1.row, col: t.slot1.col },
      ];
    } else if (mode === '3v3') {
      const t = this.data.activeTeam3v3;
      slots = [
        { heroId: t.slot0.heroId, row: t.slot0.row, col: t.slot0.col },
        { heroId: t.slot1.heroId, row: t.slot1.row, col: t.slot1.col },
        { heroId: t.slot2.heroId, row: t.slot2.row, col: t.slot2.col },
      ];
    } else {
      const t = this.data.activeTeam4v4;
      if (!t) {
        return { success: false, error: 'ยังไม่ได้จัดทีม 4v4' };
      }
      slots = [
        { heroId: t.slot0.heroId, row: t.slot0.row, col: t.slot0.col },
        { heroId: t.slot1.heroId, row: t.slot1.row, col: t.slot1.col },
        { heroId: t.slot2.heroId, row: t.slot2.row, col: t.slot2.col },
        { heroId: t.slot3.heroId, row: t.slot3.row, col: t.slot3.col },
      ];
    }

    for (const s of slots) {
      if (!s.heroId || !this.data.ownedHeroes[s.heroId]) {
        return { success: false, error: 'ทีมปัจจุบันยังมีฮีโร่ไม่ครบหรือไม่ถูกต้อง' };
      }
    }

    const key = this.makeTeamPresetKey(mode, slotIndex);
    const existing = this.data.teamPresets?.[key];
    const cleanedName = (customName ?? '').trim().slice(0, 24);
    const autoName =
      cleanedName ||
      existing?.name ||
      slots
        .slice(0, 2)
        .map(s => (heroesData.heroes as Array<{ id: string; name?: string }>).find(h => h.id === s.heroId)?.name || s.heroId)
        .join('+')
        .slice(0, 18) ||
      `ทีม ${mode} #${slotIndex}`;

    const preset: TeamPreset = {
      id: key,
      slotIndex,
      mode,
      name: autoName,
      slots,
      battleStance: this.getBattleStance(),
      updatedAt: Date.now(),
    };
    if (!this.data.teamPresets) this.data.teamPresets = {};
    this.data.teamPresets[key] = preset;
    this.save();
    return { success: true, preset };
  }

  public applyTeamPreset(mode: TeamPresetMode, slotIndex: number): { success: boolean; preset?: TeamPreset; error?: string } {
    const preset = this.getTeamPreset(mode, slotIndex);
    if (!preset) {
      return { success: false, error: `ยังไม่มีพรีเซ็ตในช่อง ${slotIndex}` };
    }
    if (mode === '2v2' && preset.slots.length >= 2) {
      const res = this.setActiveTeam2v2(preset.slots[0], preset.slots[1]);
      if (!res.success) return res;
    } else if (mode === '3v3' && preset.slots.length >= 3) {
      const res = this.setActiveTeam3v3(preset.slots[0], preset.slots[1], preset.slots[2]);
      if (!res.success) return res;
    } else if (mode === '4v4' && preset.slots.length >= 4) {
      const res = this.setActiveTeam4v4(preset.slots[0], preset.slots[1], preset.slots[2], preset.slots[3]);
      if (!res.success) return res;
    } else {
      return { success: false, error: 'ข้อมูลพรีเซ็ตไม่ตรงกับรูปแบบทีม' };
    }
    if (preset.battleStance) {
      this.setBattleStance(preset.battleStance);
    }
    return { success: true, preset };
  }

  public renameTeamPreset(mode: TeamPresetMode, slotIndex: number, newName: string): { success: boolean; error?: string } {
    const key = this.makeTeamPresetKey(mode, slotIndex);
    const preset = this.data.teamPresets?.[key];
    if (!preset) return { success: false, error: 'ไม่พบพรีเซ็ตที่ต้องการเปลี่ยนชื่อ' };
    const cleaned = newName.trim().slice(0, 24);
    if (!cleaned) return { success: false, error: 'กรุณากรอกชื่อทีม' };
    preset.name = cleaned;
    preset.updatedAt = Date.now();
    this.save();
    return { success: true };
  }

  public saveCustomTeamPreset(
    mode: TeamPresetMode,
    slotIndex: number,
    customName: string,
    slots: TeamPresetSlot[],
    battleStance?: 'aggressive' | 'balanced' | 'defensive' | 'control'
  ): { success: boolean; preset?: TeamPreset; error?: string } {
    if (slotIndex < 1 || slotIndex > MAX_TEAM_PRESETS) {
      return { success: false, error: `ช่องพรีเซ็ตต้องอยู่ระหว่าง 1–${MAX_TEAM_PRESETS}` };
    }
    const requiredCount = mode === '2v2' ? 2 : mode === '3v3' ? 3 : 4;
    if (!Array.isArray(slots) || slots.length !== requiredCount) {
      return { success: false, error: `โหมด ${mode} ต้องเลือกตัวละครให้ครบ ${requiredCount} ตัว` };
    }
    const seen = new Set<string>();
    for (const s of slots) {
      if (!s.heroId || !this.data.ownedHeroes[s.heroId]) {
        return { success: false, error: 'กรุณาเลือกสัตว์เลี้ยงที่ครอบครองให้ครบทุกช่อง' };
      }
      if (seen.has(s.heroId)) {
        return { success: false, error: 'ไม่สามารถเลือกสัตว์เลี้ยงซ้ำตัวกันในทีมเดียวได้' };
      }
      seen.add(s.heroId);
    }
    const roleCheck = validateTeamRoleLimit(slots.map(s => s.heroId));
    if (!roleCheck.valid) {
      return { success: false, error: roleCheck.error || 'เกินจำนวนสายการต่อสู้ที่กำหนดต่อทีม' };
    }

    const key = this.makeTeamPresetKey(mode, slotIndex);
    const cleanedName = (customName || '').trim().slice(0, 24);
    const autoName =
      cleanedName ||
      slots
        .slice(0, 2)
        .map(s => (heroesData.heroes as Array<{ id: string; name?: string }>).find(h => h.id === s.heroId)?.name || s.heroId)
        .join('+')
        .slice(0, 18) ||
      `ทีม ${mode} #${slotIndex}`;

    const preset: TeamPreset = {
      id: key,
      slotIndex,
      mode,
      name: autoName,
      slots: slots.map((s, idx) => ({
        heroId: s.heroId,
        row: s.row || 'front',
        col: typeof s.col === 'number' ? s.col : idx % 3,
      })),
      battleStance: battleStance || this.getBattleStance(),
      updatedAt: Date.now(),
    };
    if (!this.data.teamPresets) this.data.teamPresets = {};
    this.data.teamPresets[key] = preset;
    this.save();
    return { success: true, preset };
  }

  public deleteTeamPreset(mode: TeamPresetMode, slotIndex: number): boolean {
    const key = this.makeTeamPresetKey(mode, slotIndex);
    if (!this.data.teamPresets || !this.data.teamPresets[key]) return false;
    delete this.data.teamPresets[key];
    this.save();
    return true;
  }

  public getHeroNature(heroId: string): PlayerPetNatureId {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return getDeterministicInitialNature(heroId);
    if (!isValidPlayerNatureId(hero.natureId)) {
      hero.natureId = getDeterministicInitialNature(heroId);
      this.save();
    }
    return hero.natureId;
  }

  public setHeroNature(heroId: string, natureId: PlayerPetNatureId): boolean {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero || !isValidPlayerNatureId(natureId)) return false;
    hero.natureId = natureId;
    this.save();
    return true;
  }

  public getHeroNatureLevel(heroId: string): number {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return 1;
    const lv = typeof hero.natureLevel === 'number' ? Math.floor(hero.natureLevel) : 1;
    return Math.max(1, Math.min(5, lv));
  }

  public setHeroNatureLevel(heroId: string, level: number): boolean {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return false;
    hero.natureLevel = Math.max(1, Math.min(5, Math.floor(level)));
    this.save();
    return true;
  }

  public getHeroExpeditionLevel(heroId: string): number {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return 0;
    const lv = typeof hero.expeditionLevel === 'number' ? Math.floor(hero.expeditionLevel) : 0;
    return Math.max(0, Math.min(5, lv));
  }

  public setHeroExpeditionLevel(heroId: string, level: number): boolean {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return false;
    hero.expeditionLevel = Math.max(0, Math.min(5, Math.floor(level)));
    this.save();
    return true;
  }

  public getHeroAbilityLevel(heroId: string): number {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return 0;
    const lv = typeof hero.abilityLevel === 'number' ? Math.floor(hero.abilityLevel) : 0;
    return Math.max(0, Math.min(5, lv));
  }

  public setHeroAbilityLevel(heroId: string, level: number): boolean {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return false;
    hero.abilityLevel = Math.max(0, Math.min(5, Math.floor(level)));
    this.save();
    return true;
  }

  public getHeroRebirthCount(heroId: string): number {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return 0;
    const rc = typeof hero.rebirthCount === 'number' ? Math.floor(hero.rebirthCount) : 0;
    return Math.max(0, Math.min(MAX_HERO_REBIRTH, rc));
  }

  /** บันทึกการจุติสำเร็จ: เพิ่มขั้นจุติ +1 (สูงสุด 5) และรีเซ็ตเลเวลกลับเป็น Lv.1 โดยคงดาว/สกิล/อุปกรณ์/นิสัยไว้ทั้งหมด */
  public applyHeroRebirth(heroId: string): { success: boolean; oldRebirth: number; newRebirth: number } {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return { success: false, oldRebirth: 0, newRebirth: 0 };
    const oldRebirth = this.getHeroRebirthCount(heroId);
    if (oldRebirth >= MAX_HERO_REBIRTH) {
      return { success: false, oldRebirth, newRebirth: oldRebirth };
    }
    const newRebirth = oldRebirth + 1;
    hero.rebirthCount = newRebirth;
    hero.level = 1;
    hero.exp = 0;
    this.save();
    return { success: true, oldRebirth, newRebirth };
  }

  // ==========================================
  // ระบบไอเท็มวิจัย & บัตรประกันการวิจัย (Research Certificates & Insurance)
  // ==========================================

  public getResearchItemCount(itemId: ResearchItemId): number {
    return Math.max(0, this.data.inventory.researchItems?.[itemId] || 0);
  }

  public addResearchItem(itemId: ResearchItemId, count = 1): void {
    if (count <= 0 || !isValidResearchItemId(itemId)) return;
    if (!this.data.inventory.researchItems) {
      this.data.inventory.researchItems = {};
    }
    this.data.inventory.researchItems[itemId] = (this.data.inventory.researchItems[itemId] || 0) + count;
    this.save();
  }

  public consumeResearchItem(itemId: ResearchItemId, count = 1): boolean {
    if (count <= 0 || !isValidResearchItemId(itemId)) return false;
    const cur = this.getResearchItemCount(itemId);
    if (cur < count) return false;
    if (!this.data.inventory.researchItems) {
      this.data.inventory.researchItems = {};
    }
    this.data.inventory.researchItems[itemId] = cur - count;
    this.save();
    return true;
  }

  // ==========================================
  // ระบบไอเท็มถือต่อสู้ (Battle Held Consumables)
  // ==========================================

  public getBattleItemCount(itemId: BattleItemId): number {
    return Math.max(0, this.data.inventory.battleItems?.[itemId] || 0);
  }

  public addBattleItem(itemId: BattleItemId, count = 1): void {
    if (count <= 0 || !isValidBattleItemId(itemId)) return;
    if (!this.data.inventory.battleItems) {
      this.data.inventory.battleItems = {};
    }
    this.data.inventory.battleItems[itemId] = (this.data.inventory.battleItems[itemId] || 0) + count;
    this.save();
  }

  public consumeBattleItem(itemId: BattleItemId, count = 1): boolean {
    if (count <= 0 || !isValidBattleItemId(itemId)) return false;
    const cur = this.getBattleItemCount(itemId);
    if (cur < count) return false;
    if (!this.data.inventory.battleItems) {
      this.data.inventory.battleItems = {};
    }
    this.data.inventory.battleItems[itemId] = cur - count;
    this.save();
    return true;
  }

  public getHeroHeldItem(heroId: string): BattleItemId | null {
    const id = this.data.ownedHeroes[heroId]?.heldItemId;
    return isValidBattleItemId(id) ? id : null;
  }

  /** ติดตั้ง/เปลี่ยน/ถอดไอเท็มถือต่อสู้ — หักจำนวนจากคลังทันทีเมื่อติดตั้ง และคืนเข้าคลัง +1 เมื่อถอดออกหรือเปลี่ยนชิ้น */
  public setHeroHeldItem(heroId: string, itemId: BattleItemId | null): boolean {
    const hero = this.data.ownedHeroes[heroId];
    if (!hero) return false;
    if (itemId !== null && !isValidBattleItemId(itemId)) return false;

    const prevId = this.getHeroHeldItem(heroId);
    if (prevId === itemId) return true;

    // ตรวจสอบว่าคลังมีของพอสำหรับชิ้นใหม่ก่อนดำเนินการ
    if (itemId !== null && this.getBattleItemCount(itemId) < 1) {
      return false;
    }

    if (!this.data.inventory.battleItems) {
      this.data.inventory.battleItems = {};
    }

    // คืนชิ้นเดิมกลับเข้าคลัง +1 (ถ้าเคยถืออยู่)
    if (prevId !== null) {
      this.data.inventory.battleItems[prevId] = (this.data.inventory.battleItems[prevId] || 0) + 1;
    }

    // หักชิ้นใหม่ออกจากคลัง -1 (ถ้าเป็นการติดตั้ง)
    if (itemId !== null) {
      this.data.inventory.battleItems[itemId] = Math.max(0, (this.data.inventory.battleItems[itemId] || 0) - 1);
    }

    hero.heldItemId = itemId;
    this.save();
    return true;
  }

  public isConserveBattleItemsEnabled(): boolean {
    return this.data.conserveBattleItemsOnCleared ?? true;
  }

  public setConserveBattleItemsEnabled(enabled: boolean): void {
    this.data.conserveBattleItemsOnCleared = enabled;
    this.save();
  }

  public isAutoRestockBattleItemsEnabled(): boolean {
    return this.data.autoRestockBattleItems ?? true;
  }

  public setAutoRestockBattleItemsEnabled(enabled: boolean): void {
    this.data.autoRestockBattleItems = enabled;
    this.save();
  }

  /** ดึงรายการไอเท็มถือต่อสู้ที่พร้อมใช้งานจริงสำหรับทีมผู้เล่น (ชิ้นที่ถืออยู่ถูกหักจากคลังตอนติดตั้งแล้ว และรองรับการสงวนของในด่านฟาร์ม 3★) */
  public resolveTeamHeldItemsForBattle(
    heroIds: string[],
    options: { conserveIfCleared3Star?: boolean } = {}
  ): (BattleItemId | null)[] {
    if (options.conserveIfCleared3Star && this.isConserveBattleItemsEnabled()) {
      return heroIds.map(() => null);
    }
    return heroIds.map(hid => this.getHeroHeldItem(hid));
  }

  /** อัปเดตสล็อตไอเท็มที่ถูกใช้งานจริงหลังจบไฟต์ (ชิ้นที่ใช้ไปถูกหักตั้งแต่ตอนติดตั้งแล้ว หากเปิด Auto-Restock และยังมีของในคลังจะหักคลัง -1 เพื่อเติมชิ้นใหม่ให้) */
  public applyConsumedBattleItems(consumed: Array<{ heroId: string; itemId: BattleItemId }>): void {
    if (!consumed || consumed.length === 0) return;
    const autoRestock = this.isAutoRestockBattleItemsEnabled();
    if (!this.data.inventory.battleItems) {
      this.data.inventory.battleItems = {};
    }
    for (const entry of consumed) {
      const hero = this.data.ownedHeroes[entry.heroId];
      if (!hero || hero.heldItemId !== entry.itemId) continue;
      if (autoRestock && this.getBattleItemCount(entry.itemId) > 0) {
        this.data.inventory.battleItems[entry.itemId] = Math.max(
          0,
          (this.data.inventory.battleItems[entry.itemId] || 0) - 1
        );
      } else {
        hero.heldItemId = null;
      }
    }
    this.save();
  }

  // ==========================================
  // ระบบ Skill Board
  // ==========================================

  public unlockElementRow(element: string, stoneCost = 3): { success: boolean; error?: string } {
    if (this.data.unlockedElementRows.includes(element)) {
      return { success: false, error: 'แถวธาตุนี้ปลดล็อกแล้ว' };
    }
    const stones = this.data.inventory.elementStones[element] || 0;
    if (stones < stoneCost) {
      return { success: false, error: `หินธาตุ ${element} ไม่พอ (ต้องการ ${stoneCost} ชิ้น, มี ${stones} ชิ้น)` };
    }

    this.data.inventory.elementStones[element] -= stoneCost;
    this.data.unlockedElementRows.push(element);
    this.save();
    return { success: true };
  }

  public unlockSkill(
    skillId: string,
    goldCost: number,
    bookCost = 0,
    stoneCost = 0,
    stoneElement?: string
  ): { success: boolean; error?: string } {
    if (this.data.unlockedSkills.includes(skillId)) {
      return { success: false, error: 'สกิลนี้ปลดล็อกแล้ว' };
    }
    const sk = (skillsData.skills as Array<{ id: string; element: string }>).find(s => s.id === skillId);
    if (!sk) return { success: false, error: 'ไม่พบสกิลในระบบ' };

    // เช็กว่าแถวธาตุหรือสายวิชาเปิดหรือยัง
    let branch = sk.element;
    if (sk.element === 'neutral') {
      if (skillId.startsWith('martial_')) branch = 'martial';
      else if (skillId.startsWith('medical_')) branch = 'medical';
      else if (skillId.startsWith('trick_')) branch = 'trick';
      else if (skillId.startsWith('catalyst_')) branch = 'catalyst';
      else if (skillId.startsWith('secret_')) branch = 'secret';
      else if (skillId.startsWith('defense_')) branch = 'defense';
    }

    const isRowUnlocked = this.data.unlockedElementRows.includes(sk.element) ||
      this.data.unlockedElementRows.includes(branch) ||
      (sk.element === 'neutral' && this.data.unlockedElementRows.includes('neutral'));

    if (!isRowUnlocked) {
      return { success: false, error: `ต้องปลดล็อกแถว [${branch}] ก่อน` };
    }

    if (this.data.inventory.gold < goldCost) {
      return { success: false, error: `เหรียญทองไม่พอ (ต้องการ ${goldCost} เหรียญ)` };
    }

    if (bookCost > 0) {
      const books = this.data.inventory.skillBooks[skillId] || 0;
      if (books < bookCost) {
        return { success: false, error: `ต้องการคัมภีร์สกิล ${bookCost} เล่ม (มี ${books} เล่ม)` };
      }
    }

    const resolvedStoneEl = stoneElement || (sk.element !== 'neutral' ? sk.element : 'neutral');
    if (stoneCost > 0) {
      if (!this.data.inventory.elementStones) {
        this.data.inventory.elementStones = {};
      }
      const stones = this.data.inventory.elementStones[resolvedStoneEl] || 0;
      if (stones < stoneCost) {
        return { success: false, error: `หินธาตุไม่พอ (ต้องการ ${stoneCost} ก้อน, มี ${stones} ก้อน)` };
      }
    }

    // หักทรัพยากรทั้งหมดแบบ Atomic หลังผ่านเงื่อนไขครบ
    if (bookCost > 0) {
      this.data.inventory.skillBooks[skillId] -= bookCost;
    }
    if (stoneCost > 0) {
      this.data.inventory.elementStones[resolvedStoneEl] =
        (this.data.inventory.elementStones[resolvedStoneEl] || 0) - stoneCost;
    }
    this.data.inventory.gold -= goldCost;
    this.data.unlockedSkills.push(skillId);
    if (!this.data.skillLevels[skillId]) {
      this.data.skillLevels[skillId] = 1;
    }
    this.save();
    this.emitGameplayEvent({ type: 'skill_action', kind: 'unlock' });
    return { success: true };
  }

  public getSkillLevel(skillId: string): number {
    return this.data.skillLevels[skillId] || (this.data.unlockedSkills.includes(skillId) ? 1 : 0);
  }

  public setSkillLevel(skillId: string, level: number): void {
    this.data.skillLevels[skillId] = Math.max(1, Math.min(5, level));
    this.save();
    this.emitGameplayEvent({ type: 'skill_action', kind: 'level_up' });
  }

  public getSkillPresets(): Record<string, SkillPreset> {
    return this.data.skillPresets;
  }

  public saveSkillPreset(preset: SkillPreset): void {
    this.data.skillPresets[preset.id] = { ...preset };
    this.save();
  }

  public deleteSkillPreset(presetId: string): boolean {
    if (!this.data.skillPresets[presetId]) return false;
    delete this.data.skillPresets[presetId];
    this.save();
    return true;
  }

  // ==========================================
  // ระบบ Intro Prologue & นำทางช่วยสอน (Guided Onboarding 6 ขั้นตอน)
  // ==========================================

  public isIntroPrologueSeen(): boolean {
    return Boolean(this.data.tutorialFlags?.introPrologueSeen);
  }

  public markIntroPrologueSeen(): void {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    this.data.tutorialFlags.introPrologueSeen = true;
    this.save();
  }

  public getPendingChapterEndingCutscene(): {
    chapter: number;
    stageId: string;
    nextStageId: string | null;
  } | null {
    const pending = this.data.tutorialFlags?.pendingChapterEndingCutscene;
    if (!pending || typeof pending.chapter !== 'number' || !pending.stageId) {
      return null;
    }
    return {
      chapter: pending.chapter,
      stageId: pending.stageId,
      nextStageId: pending.nextStageId ?? null,
    };
  }

  public setPendingChapterEndingCutscene(
    chapter: number,
    stageId: string,
    nextStageId: string | null = null
  ): void {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    this.data.tutorialFlags.pendingChapterEndingCutscene = {
      chapter,
      stageId,
      nextStageId,
    };
    this.save();
  }

  public hasSeenChapterEndingCutscene(chapter: number): boolean {
    const seen = this.data.tutorialFlags?.seenChapterEndings;
    return Array.isArray(seen) && seen.includes(chapter);
  }

  public markChapterEndingCutsceneSeen(chapter: number): void {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    const prev = Array.isArray(this.data.tutorialFlags.seenChapterEndings)
      ? this.data.tutorialFlags.seenChapterEndings
      : [];
    if (!prev.includes(chapter)) {
      this.data.tutorialFlags.seenChapterEndings = [...prev, chapter];
    }
    if (this.data.tutorialFlags.pendingChapterEndingCutscene?.chapter === chapter) {
      this.data.tutorialFlags.pendingChapterEndingCutscene = null;
    }
    this.save();
  }

  public clearPendingChapterEndingCutscene(): void {
    if (!this.data.tutorialFlags?.pendingChapterEndingCutscene) return;
    this.data.tutorialFlags.pendingChapterEndingCutscene = null;
    this.save();
  }

  public claimEmailBindRewardIfEligible(rewardCrystals = 100): number {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    if (this.data.tutorialFlags.emailBindRewardClaimed) return 0;
    this.data.tutorialFlags.emailBindRewardClaimed = true;
    this.addCrystals(rewardCrystals);
    this.save();
    return rewardCrystals;
  }

  public skipOnboardingTutorial(): void {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    this.data.tutorialFlags.onboardingActive = false;
    this.data.tutorialFlags.onboardingStep = 'completed';
    const ownedIds = Object.keys(this.data.ownedHeroes);
    if (ownedIds.length >= 1 && !this.data.activeTeam1v1.mainHeroId) {
      this.data.activeTeam1v1.mainHeroId = ownedIds[0];
    }
    if (ownedIds.length >= 2 && !this.data.activeTeam1v1.backupHeroId) {
      this.data.activeTeam1v1.backupHeroId = ownedIds[1];
    }
    this.save();
  }

  /**
   * ประเมินสถานะและขั้นตอนปัจจุบันของระบบนำทางช่วยสอนแบบ State-Driven (9 ขั้นตอน)
   * - ขั้น 1–6: ฟักไข่, อัปเลเวล, จัดทัพ, ติดสกิล, ผ่านด่าน 1-1 (+200 Gold, +100 Food)
   * - ขั้น 7–9: หลอมสร้างอุปกรณ์, ตีบวกเครื่องประดับสู่ +3 และสลักมนตรา (+150 Gold, +5 หินเสริมพลัง, +15 ผงมนตรา)
   */
  public evaluateOnboardingState(currentNavTab = 'campaign'): OnboardingStateInfo {
    const TOTAL_STEPS = 9;
    const flags = this.data.tutorialFlags || {};
    if (!flags.onboardingActive) {
      return {
        isActive: false,
        stepIndex: TOTAL_STEPS,
        totalSteps: TOTAL_STEPS,
        stepId: 'completed',
        title: 'เสร็จสิ้นการฝึกผู้อัญเชิญ',
        instruction: '',
        targetTab: currentNavTab,
        spotlightSelector: '',
      };
    }

    const ownedHeroes = Object.values(this.data.ownedHeroes);
    const ownedCount = ownedHeroes.length;
    const anyIncubating = Boolean(this.data.incubatorSlots[0] || this.data.incubatorSlots[1]);

    // ขั้นที่ 1 & 2: ฟักไข่อัญเชิญ 2 ฟองแรกด้วยพลังอบอุ่นจนได้สัตว์ครบ 2 ตัว
    if (ownedCount < 2) {
      if (currentNavTab !== 'incubator' && !anyIncubating && ownedCount === 0) {
        this.updateOnboardingStepFlag('go_incubator');
        return {
          isActive: true,
          stepIndex: 1,
          totalSteps: TOTAL_STEPS,
          stepId: 'go_incubator',
          title: `ขั้นที่ 1/${TOTAL_STEPS}: เข้าสู่ตู้ฟักไข่อัญเชิญ`,
          instruction: 'คุณได้รับไข่อัญเชิญระดับธรรมดา 2 ฟอง! คลิกเมนู “🥚 ตู้ฟักไข่” เพื่อเริ่มปลุกชีวิตสัตว์ฮีโร่คู่หู',
          targetTab: 'incubator',
          spotlightSelector: '#nav-incubator',
        };
      }

      this.updateOnboardingStepFlag('hatch_eggs');
      const hasEmptySlot = !this.data.incubatorSlots[0] || !this.data.incubatorSlots[1];
      const canPlaceNormal = hasEmptySlot && this.data.inventory.normalEggs > 0 && ownedCount + (this.data.incubatorSlots[0] ? 1 : 0) + (this.data.incubatorSlots[1] ? 1 : 0) < 2;
      const anyReady = this.isEggReady(0) || this.isEggReady(1);

      if (canPlaceNormal) {
        return {
          isActive: true,
          stepIndex: 2,
          totalSteps: TOTAL_STEPS,
          stepId: 'hatch_eggs',
          title: `ขั้นที่ 2/${TOTAL_STEPS}: วางไข่อัญเชิญลงตู้ฟัก (${ownedCount}/2 ตัว)`,
          instruction: 'กดปุ่ม “🥚 วางไข่ธรรมดา” ลงในช่องฟักไข่เพื่อเริ่มกระบวนการฟักสัตว์ฮีโร่ทั้ง 2 ฟอง',
          targetTab: 'incubator',
          spotlightSelector: '.btn-place-egg[data-egg-type="normal"]',
        };
      }
      if (!anyReady && anyIncubating) {
        return {
          isActive: true,
          stepIndex: 2,
          totalSteps: TOTAL_STEPS,
          stepId: 'hatch_eggs',
          title: `ขั้นที่ 2/${TOTAL_STEPS}: ใช้พลังอบอุ่นเร่งการฟักไข่ (${ownedCount}/2 ตัว)`,
          instruction: 'กดปุ่ม “🔥 พลังอบอุ่น -10 นาที” เพื่อใช้ไอเท็มพลังอบอุ่นเร่งเวลาให้ไข่พร้อมฟักทันที!',
          targetTab: 'incubator',
          spotlightSelector: '.btn-warm-slot',
        };
      }
      return {
        isActive: true,
        stepIndex: 2,
        totalSteps: TOTAL_STEPS,
        stepId: 'hatch_eggs',
        title: `ขั้นที่ 2/${TOTAL_STEPS}: กะเทาะเปลือกไข่อัญเชิญ (${ownedCount}/2 ตัว)`,
        instruction: 'ไข่ส่องแสงพร้อมแล้ว! กดปุ่ม “🐣 กะเทาะไข่!” เพื่อรับสัตว์ฮีโร่เข้าสู่ทีมให้ครบ 2 ตัว',
        targetTab: 'incubator',
        spotlightSelector: '.btn-hatch-egg, #btn-close-hatch-modal',
      };
    }

    // ขั้นที่ 3: อัปเลเวลสัตว์เลี้ยงอย่างน้อย 1 ตัวขึ้น Lv.2+
    const hasLeveledHero = ownedHeroes.some(h => h.level >= 2);
    if (!hasLeveledHero) {
      this.updateOnboardingStepFlag('level_up_hero');
      return {
        isActive: true,
        stepIndex: 3,
        totalSteps: TOTAL_STEPS,
        stepId: 'level_up_hero',
        title: `ขั้นที่ 3/${TOTAL_STEPS}: อัปเลเวลสัตว์ฮีโร่ (Lv.1 ➔ Lv.2)`,
        instruction: 'ไปที่ “🐾 คลังสัตว์เลี้ยง” ➔ คลิกเลือกสัตว์ฮีโร่ ➔ แท็บ “📈 อัปเกรด” แล้วกดปุ่ม “⬆️ อัปเลเวล” (ใช้เนื้อ 80 + เงิน 40)',
        targetTab: 'heroes',
        spotlightSelector: '#nav-heroes, #btn-detail-levelup, .pet-detail-tab-btn[data-tab="growth"], .pet-icon-card',
      };
    }

    // ขั้นที่ 4: จัดทัพเลือกตัวหลัก (Main) และตัวสำรอง (Backup) ครบ 2 ตัว
    const mainId = this.data.activeTeam1v1?.mainHeroId || '';
    const backupId = this.data.activeTeam1v1?.backupHeroId || '';
    const isTeamReady =
      Boolean(mainId && backupId && mainId !== backupId && this.data.ownedHeroes[mainId] && this.data.ownedHeroes[backupId]) &&
      Boolean(this.data.tutorialFlags?.onboardingTeamAssigned);

    if (!isTeamReady) {
      this.updateOnboardingStepFlag('assign_team');
      const missingRole = !mainId ? '⚔️ ตั้งเป็นตัวหลัก' : '🛡️ ตั้งเป็นตัวสำรอง';
      return {
        isActive: true,
        stepIndex: 4,
        totalSteps: TOTAL_STEPS,
        stepId: 'assign_team',
        title: `ขั้นที่ 4/${TOTAL_STEPS}: จัดทัพตัวหลัก & ตัวสำรอง`,
        instruction: `ในหน้าคลังสัตว์เลี้ยง ให้เลือกสัตว์ตัวแรกกด “⚔️ ตั้งเป็นตัวหลัก” และเลือกสัตว์อีกตัวกด “🛡️ ตั้งเป็นตัวสำรอง” (ขณะนี้รอ: ${missingRole})`,
        targetTab: 'heroes',
        spotlightSelector: '.btn-set-main, .btn-set-backup, .pet-icon-card',
      };
    }

    // ขั้นที่ 5: ติดตั้งสกิลเสริมอย่างน้อย 1 ช่อง (รวมมีสกิล >= 2 ช่อง)
    const hasEquippedSecondSkill = ownedHeroes.some(
      h => Array.isArray(h.customSkills) && h.customSkills.filter(Boolean).length >= 2
    );
    if (!hasEquippedSecondSkill) {
      this.updateOnboardingStepFlag('equip_skill');
      return {
        isActive: true,
        stepIndex: 5,
        totalSteps: TOTAL_STEPS,
        stepId: 'equip_skill',
        title: `ขั้นที่ 5/${TOTAL_STEPS}: ติดตั้งสกิลเพิ่มเติม`,
        instruction: 'ในหน้ารายละเอียดสัตว์เลี้ยง เปิดแท็บ “⚡ สกิล” แล้วคลิกช่องสกิลว่าง (ช่องที่ 2) เพื่อติดตั้งสกิลเสริมให้คู่หูของคุณ!',
        targetTab: 'heroes',
        spotlightSelector: '.pet-detail-tab-btn[data-tab="skills"], .btn-open-skill-picker, .skill-slot-box, .btn-auto-equip-hero-skills',
      };
    }

    // ขั้นที่ 6: ออกศึกพิชิตด่าน 1-1 ชายป่ารกชัฏ
    if (!this.isStageCleared('stage_1_1')) {
      this.updateOnboardingStepFlag('clear_stage_1_1');
      return {
        isActive: true,
        stepIndex: 6,
        totalSteps: TOTAL_STEPS,
        stepId: 'clear_stage_1_1',
        title: `ขั้นที่ 6/${TOTAL_STEPS}: ออกศึกด่าน 1-1 ทวงคืนป่าฝน!`,
        instruction: 'กองทัพพร้อมรบแล้ว! ไปที่หน้า “🗺️ ผจญภัย” เลือกด่าน “1-1 ชายป่ารกชัฏ” แล้วกดเริ่มต่อสู้เพื่อรับโบนัส (+200 Gold & +100 เนื้อ)!',
        targetTab: 'campaign',
        spotlightSelector: '#nav-campaign, .stage-node-card[data-stage-id="stage_1_1"], #btn-launch-stage',
      };
    }

    // มอบรางวัลช่วงที่ 1 (+200 Gold & +100 Food) ทันทีเมื่อชนะด่าน 1-1
    let justCompletedReward: { gold: number; food: number } | undefined;
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    if (!this.data.tutorialFlags.onboardingRewardClaimed) {
      this.data.tutorialFlags.onboardingRewardClaimed = true;
      this.addGold(ONBOARDING_COMPLETION_REWARD.gold);
      this.addFood(ONBOARDING_COMPLETION_REWARD.food);
      justCompletedReward = { ...ONBOARDING_COMPLETION_REWARD };
      this.save();
    }

    const accessoriesList = Object.values(this.data.inventory.accessories || {});

    // ขั้นที่ 7: หลอมสร้างเครื่องประดับชิ้นแรก (Craft Accessory)
    if (accessoriesList.length === 0) {
      this.updateOnboardingStepFlag('craft_accessory');
      return {
        isActive: true,
        stepIndex: 7,
        totalSteps: TOTAL_STEPS,
        stepId: 'craft_accessory',
        title: `ขั้นที่ 7/${TOTAL_STEPS}: หลอมสร้างเครื่องประดับชิ้นแรก`,
        instruction: 'ไปที่เมนู “📜 หลอมสร้าง” เลือกแบบแปลนระดับ B (เช่น กำไลพงไพรโบราณ) แล้วกด “🔥 เริ่มหลอมสร้าง!” เพื่อสร้างอุปกรณ์ชิ้นแรกของคุณ!',
        targetTab: 'workshop_craft',
        spotlightSelector: '#nav-workshop_craft, #btn-do-craft, .craft-recipe-card.is-ready',
        justCompletedReward,
      };
    }

    // ขั้นที่ 8: ตีบวกเสริมพลังเครื่องประดับอย่างน้อย 1 ชิ้นถึง +3 (ปลดล็อกช่องสลักมนตราแรก)
    const hasEnhancedPlus3 = accessoriesList.some(item => (item.enhanceLevel || 0) >= 3);
    if (!hasEnhancedPlus3) {
      this.updateOnboardingStepFlag('enhance_accessory');
      return {
        isActive: true,
        stepIndex: 8,
        totalSteps: TOTAL_STEPS,
        stepId: 'enhance_accessory',
        title: `ขั้นที่ 8/${TOTAL_STEPS}: ตีบวกเสริมพลังเครื่องประดับ (+3)`,
        instruction: 'ไปที่เมนู “🔨 ตีบวกเสริมพลัง” เลือกเครื่องประดับที่เพิ่งหลอมสร้าง แล้วตีบวกให้ถึง +3 เพื่อเพิ่มค่าสเตตัสและปลดล็อกช่องสลักมนตราช่องแรก!',
        targetTab: 'workshop_enhance',
        spotlightSelector: '#nav-workshop_enhance, #btn-goto-enhance-new, #btn-do-enhance, .ws-icon-tile.btn-select-workshop-item',
        justCompletedReward,
      };
    }

    // ขั้นที่ 9: สลักมนตรา (Enchant) ให้เครื่องประดับอย่างน้อย 1 ชิ้น
    const hasEnchantedAccessory = accessoriesList.some(
      item => Array.isArray(item.enchants) && item.enchants.length >= 1
    );
    if (!hasEnchantedAccessory) {
      this.updateOnboardingStepFlag('enchant_accessory');
      return {
        isActive: true,
        stepIndex: 9,
        totalSteps: TOTAL_STEPS,
        stepId: 'enchant_accessory',
        title: `ขั้นที่ 9/${TOTAL_STEPS}: สลักมนตราเพิ่มออปชั่นรอง`,
        instruction: 'เครื่องประดับ +3 ปลดช่องมนตราแล้ว! ไปที่ “✨ สลักมนตรา” แล้วกด “✨ สลักมนตรา / สุ่มออปชั่นใหม่” เพื่อรับออปชั่นเสริมพิเศษ!',
        targetTab: 'workshop_enchant',
        spotlightSelector: '#nav-workshop_enchant, #btn-quick-goto-enchant, #btn-do-enchant, .ws-icon-tile.btn-select-workshop-item',
        justCompletedReward,
      };
    }

    // ผ่านครบทั้ง 8 ขั้นตอน! มอบรางวัลจบการฝึกตีบวกและสลักมนตรา (+150 Gold, +5 หินเสริมพลัง, +15 ผงมนตรา)
    let justCompletedWorkshopReward: { gold: number; enhanceStones: number; arcaneDust: number } | undefined;
    if (!this.data.tutorialFlags.onboardingWorkshopRewardClaimed) {
      this.data.tutorialFlags.onboardingWorkshopRewardClaimed = true;
      this.addGold(ONBOARDING_WORKSHOP_REWARD.gold);
      this.data.inventory.enhanceStones = (this.data.inventory.enhanceStones || 0) + ONBOARDING_WORKSHOP_REWARD.enhanceStones;
      this.data.inventory.arcaneDust = (this.data.inventory.arcaneDust || 0) + ONBOARDING_WORKSHOP_REWARD.arcaneDust;
      justCompletedWorkshopReward = { ...ONBOARDING_WORKSHOP_REWARD };
    }
    this.data.tutorialFlags.onboardingActive = false;
    this.data.tutorialFlags.onboardingStep = 'completed';
    this.save();

    return {
      isActive: false,
      stepIndex: TOTAL_STEPS,
      totalSteps: TOTAL_STEPS,
      stepId: 'completed',
      title: 'สำเร็จภารกิจฝึกผู้อัญเชิญ!',
      instruction: '',
      targetTab: currentNavTab,
      spotlightSelector: '',
      justCompletedReward,
      justCompletedWorkshopReward,
    };
  }

  private updateOnboardingStepFlag(step: OnboardingStepId): void {
    if (!this.data.tutorialFlags) this.data.tutorialFlags = {};
    if (this.data.tutorialFlags.onboardingStep !== step) {
      this.data.tutorialFlags.onboardingStep = step;
      this.save();
    }
  }
}

// Instance หลักแบบ Singleton
export const saveManager = new SaveManager();

