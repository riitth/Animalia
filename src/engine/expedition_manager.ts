/**
 * Wild Expedition Manager (🧭 ระบบส่งสัตว์เลี้ยงออกสำรวจ)
 *
 * - ปลดล็อกเมื่อผ่านด่าน 1-6 (stage_1_6)
 * - จำนวนทีมสำรวจพร้อมกัน: 2 ทีม (เริ่มต้น) -> 3 ทีม (เคลียร์บท 3) -> 4 ทีม (เคลียร์บท 6), ทีมละสูงสุด 3 ตัว
 * - กติกาแบบ A: สัตว์ที่กำลังสำรวจยังลงต่อสู้ในโหมดอื่นได้ตามปกติ แต่ห้ามส่งซ้ำ 2 ภารกิจพร้อมกัน
 * - โซนสำรวจ 6 พื้นที่ + โบนัสสัตว์ตรงสาย (ธาตุ +10%, เผ่า +8%, บทบาท/ขนาด +6% เพดาน +60%)
 * - Great Success (เพดาน 80%): รางวัล ×1.5 + ของแถมพิเศษ (รวมเศษวิญญาณ B/A/S ในโซนซากโบราณ ไม่ดรอป SS)
 * - ไอเท็มเร่งเวลาใหม่: เข็มทิศเร่งเดินทาง (expedition_compass) ลดเวลาสำรวจ -2 ชม./ชิ้น
 */

import heroesData from '../data/heroes.json' with { type: 'json' };
import {
  saveManager,
  type ActiveExpeditionSlot,
  type ExpeditionDurationHours,
  type ExpeditionProgressData,
  type Rarity,
} from './save_manager';
import { getDailyResetKey } from './quest_manager';
import { sideQuestManager } from './side_quest_manager';
import { getTribeInfo, type AnimalTribe } from './pet_tribe';
import type { AnimalSize } from './pet_size';
import { playerProfileManager } from './player_profile_manager';

export const EXPEDITION_UNLOCK_STAGE_ID = 'stage_1_6';
export const EXPEDITION_MAX_SLOTS = 4;
export const EXPEDITION_TEAM_SIZE = 3;
export const EXPEDITION_COMPASS_REDUCE_MS = 2 * 60 * 60 * 1000; // 2 ชั่วโมง
export const EXPEDITION_ANCIENT_RUINS_DAILY_LIMIT = 1;
export const EXPEDITION_YIELD_BONUS_CAP = 60;
export const EXPEDITION_GREAT_SUCCESS_CAP = 80;

export const EXPEDITION_DURATIONS: Record<
  ExpeditionDurationHours,
  { hours: ExpeditionDurationHours; label: string; durationMs: number; mult: number; greatBonusPct: number }
> = {
  2: { hours: 2, label: '2 ชม. (สำรวจด่วน)', durationMs: 2 * 3600 * 1000, mult: 1.0, greatBonusPct: 0 },
  6: { hours: 6, label: '6 ชม. (ภาคสนาม)', durationMs: 6 * 3600 * 1000, mult: 2.4, greatBonusPct: 8 },
  12: { hours: 12, label: '12 ชม. (ข้ามคืน)', durationMs: 12 * 3600 * 1000, mult: 4.0, greatBonusPct: 18 },
};

export interface ExpeditionZoneDef {
  id: string;
  name: string;
  icon: string;
  description: string;
  rewardSummary: string;
  greatBonusSummary: string;
  matchElements: string[];
  matchTribes: AnimalTribe[];
  matchRoles: string[];
  matchSizes: AnimalSize[];
  requiredStageId?: string;
  requiredStageLabel?: string;
  dailyLimit?: number;
  defaultDuration?: ExpeditionDurationHours;
  /** รางวัลฐานสำหรับรอบ 2 ชม. (คูณตามระยะเวลาและ Yield Bonus) */
  baseRewards2h: {
    gold?: number;
    food?: number;
    warmth?: number;
    enhanceStones?: number;
    arcaneDust?: number;
    elementStones?: number;
    accessoryShards?: Record<string, number>;
  };
}

export const EXPEDITION_ZONES: readonly ExpeditionZoneDef[] = [
  {
    id: 'ancient_forest',
    name: 'ป่าโบราณอุดมสมบูรณ์',
    icon: '🌲',
    description: 'ออกหาสมบัติธรรมชาติและผลไม้ป่าหายากให้กองทัพสัตว์เลี้ยง',
    rewardSummary: '🪙 เหรียญทองจำนวนมาก + ✨ Pet EXP',
    greatBonusSummary: 'ทอง ×1.5 + 🔥 พลังอบอุ่น',
    matchElements: ['plant', 'wind'],
    matchTribes: ['beast', 'avian'],
    matchRoles: [],
    matchSizes: ['S', 'M'],
    baseRewards2h: { food: 400 },
  },
  {
    id: 'abandoned_mine',
    name: 'เหมืองแร่ทองคำร้าง',
    icon: '⛏️',
    description: 'ขุดค้นสายแร่ทองคำโบราณ (สัตว์ขนาดใหญ่ L ขนแร่ได้เยอะเป็นพิเศษ)',
    rewardSummary: '🪙 เหรียญทองคำ + 🪨 เศษศิลา B',
    greatBonusSummary: 'ทอง ×1.5 + 🔨 หินเสริมพลัง',
    matchElements: ['earth', 'metal'],
    matchTribes: ['beast', 'reptile'],
    matchRoles: [],
    matchSizes: ['L'],
    baseRewards2h: { gold: 550, accessoryShards: { shard_accessory_b: 2 } },
  },
  {
    id: 'elemental_rift',
    name: 'รอยแยกศิลาธาตุ',
    icon: '🌋',
    description: 'เก็บผลึกหินธาตุบริสุทธิ์ตามธาตุของสัตว์เลี้ยงที่ส่งออกไป',
    rewardSummary: '🔶 หินธาตุ (ตรงธาตุสัตว์ที่ส่ง)',
    greatBonusSummary: 'หินธาตุเพิ่ม +1 ถึง +2 ก้อน',
    matchElements: ['fire', 'water', 'lightning'], // เสริมจากหมุนเวียนประจำวัน
    matchTribes: [],
    matchRoles: ['Controller', 'Striker'],
    matchSizes: [],
    baseRewards2h: { elementStones: 1 },
  },
  {
    id: 'arcane_forge',
    name: 'เตาหลอมอาร์เคน',
    icon: '⚒️',
    description: 'เก็บเศษศิลาตีบวกและผงมนตราจากเตาหลอมบรรพกาล',
    rewardSummary: '🔨 หินเสริมพลัง + ✨ ผงมนตรา + 🔮 เศษศิลา A',
    greatBonusSummary: 'วัตถุดิบทั้งหมด ×1.5',
    matchElements: ['fire', 'lightning', 'metal'],
    matchTribes: [],
    matchRoles: ['Tank', 'Striker'],
    matchSizes: [],
    baseRewards2h: { enhanceStones: 2, arcaneDust: 4, accessoryShards: { shard_accessory_a: 2 } },
  },
  {
    id: 'warm_nest_valley',
    name: 'หุบเขารังอบอุ่น',
    icon: '🥚',
    description: 'รวบรวมเปลวไฟแห่งชีวิต (พลังอบอุ่น) และลุ้นพบไข่สัตว์ป่า',
    rewardSummary: '🔥 พลังอบอุ่น',
    greatBonusSummary: 'พลังอบอุ่น ×1.5 + โอกาส 🥚 ไข่ธรรมดา ×1',
    matchElements: ['water', 'light', 'ice'],
    matchTribes: ['avian', 'aquatic', 'spirit'],
    matchRoles: ['Supporter'],
    matchSizes: [],
    baseRewards2h: { warmth: 4 },
  },
  {
    id: 'ancient_ruins',
    name: 'ซากโบราณสถานลึกลับ',
    icon: '🌌',
    description: 'สำรวจวิหารลับเพื่อปลุกเศษวิญญาณของสัตว์ที่ส่งไป (ระดับ B/A/S, จำกัด 1 ครั้ง/วัน)',
    rewardSummary: '🪙 ทอง + ✨ ผงมนตรา + 💎 เศษศิลา S + 🧩 เศษสัตว์ (B/A/S)',
    greatBonusSummary: 'เศษสัตว์ ×2 + โอกาส 💎 10–20 คริสตัล',
    matchElements: ['dark', 'psychic'],
    matchTribes: ['spirit', 'predator', 'insect'],
    matchRoles: [],
    matchSizes: [],
    requiredStageId: 'stage_4_10',
    requiredStageLabel: 'ด่าน 4-10',
    dailyLimit: EXPEDITION_ANCIENT_RUINS_DAILY_LIMIT,
    defaultDuration: 12,
    baseRewards2h: { gold: 300, arcaneDust: 3, accessoryShards: { shard_accessory_s: 2 } },
  },
];

export interface ExpeditionTeamEvaluation {
  yieldBonusPct: number;
  greatSuccessChancePct: number;
  perfectMatch: boolean;
  matchedHeroCount: number;
  estimatedText: string;
}

export interface ExpeditionClaimRewardSummary {
  gold: number;
  food: number;
  petExp: number;
  petLevelUps?: Array<{ heroId: string; oldLevel: number; newLevel: number; expGained: number }>;
  warmth: number;
  crystals: number;
  enhanceStones: number;
  arcaneDust: number;
  normalEggs: number;
  elementStones: Record<string, number>;
  heroShards: Record<string, number>;
  accessoryShards: Record<string, number>;
}

export interface ExpeditionClaimResult {
  success: boolean;
  message: string;
  zoneName?: string;
  isGreatSuccess?: boolean;
  rewards?: ExpeditionClaimRewardSummary;
}

const HERO_MAP = new Map<string, any>((heroesData as any).heroes.map((h: any) => [h.id, h]));
const ALL_12_ELEMS = ['fire', 'water', 'wind', 'earth', 'lightning', 'ice', 'plant', 'poison', 'dark', 'light', 'psychic', 'metal'];

function hashKey(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class ExpeditionManager {
  private static instance: ExpeditionManager;

  public static getInstance(): ExpeditionManager {
    if (!ExpeditionManager.instance) {
      ExpeditionManager.instance = new ExpeditionManager();
    }
    return ExpeditionManager.instance;
  }

  public isUnlocked(): boolean {
    return saveManager.isStageCleared(EXPEDITION_UNLOCK_STAGE_ID);
  }

  /** จำนวนช่องทีมสำรวจที่ปลดล็อกแล้ว: 2 (เริ่มต้น) -> 3 (บท 3) -> 4 (บท 6) */
  public getUnlockedSlotCount(): number {
    if (!this.isUnlocked()) return 0;
    let slots = 2;
    if (saveManager.isStageCleared('stage_3_10')) slots = 3;
    if (saveManager.isStageCleared('stage_6_10')) slots = 4;
    return slots;
  }

  public getZone(zoneId: string): ExpeditionZoneDef | undefined {
    return EXPEDITION_ZONES.find((z) => z.id === zoneId);
  }

  public isZoneUnlocked(zone: ExpeditionZoneDef): boolean {
    if (!zone.requiredStageId) return true;
    return saveManager.isStageCleared(zone.requiredStageId);
  }

  /** ธาตุหมุนเวียน 3 ธาตุประจำวันสำหรับโซนรอยแยกศิลาธาตุ */
  public getDailyRiftElements(now: Date = new Date()): string[] {
    const key = getDailyResetKey(now);
    const seed = hashKey(`exp_rift#${key}`);
    const out: string[] = [];
    for (let i = 0; i < 3; i++) {
      out.push(ALL_12_ELEMS[(seed + i * 4) % ALL_12_ELEMS.length]);
    }
    return out;
  }

  public ensureReset(now: Date = new Date()): ExpeditionProgressData {
    const save = saveManager.getData();
    const dailyKey = getDailyResetKey(now);
    if (!save.expeditionProgress) {
      save.expeditionProgress = {
        dailyKey,
        activeSlots: [null, null, null, null],
        ancientRuinsRunsToday: 0,
        totalCompleted: 0,
      };
      saveManager.save();
      return save.expeditionProgress;
    }

    const prog = save.expeditionProgress;
    let dirty = false;
    if (!Array.isArray(prog.activeSlots) || prog.activeSlots.length < EXPEDITION_MAX_SLOTS) {
      const next = Array.from({ length: EXPEDITION_MAX_SLOTS }, (_, i) => prog.activeSlots?.[i] ?? null);
      prog.activeSlots = next;
      dirty = true;
    }
    if (prog.dailyKey !== dailyKey) {
      prog.dailyKey = dailyKey;
      prog.ancientRuinsRunsToday = 0;
      dirty = true;
    }
    if (dirty) saveManager.save();
    return prog;
  }

  /** รายชื่อ heroId ที่กำลังติดภารกิจสำรวจหรือห้องวิจัยอยู่ (แบบ A: ห้ามส่งซ้อน 2 งาน แต่ลงต่อสู้ได้ปกติ) */
  public getBusyHeroIds(now: Date = new Date()): Set<string> {
    const prog = this.ensureReset(now);
    const save = saveManager.getData();
    const busy = new Set<string>();
    for (const slot of prog.activeSlots) {
      if (!slot) continue;
      for (const hid of slot.heroIds) busy.add(hid);
    }
    for (const rSlot of save.researchProgress?.activeSlots || []) {
      if (rSlot?.researcherHeroId) busy.add(rSlot.researcherHeroId);
    }
    return busy;
  }

  /** คำนวณโบนัสตรงสาย (Yield Bonus สูงสุด +60%) และโอกาส Great Success (สูงสุด 80%) */
  public evaluateTeam(
    zoneId: string,
    heroIds: string[],
    durationHours: ExpeditionDurationHours,
    now: Date = new Date()
  ): ExpeditionTeamEvaluation {
    const zone = this.getZone(zoneId);
    const dur = EXPEDITION_DURATIONS[durationHours];
    if (!zone || heroIds.length === 0) {
      return {
        yieldBonusPct: 0,
        greatSuccessChancePct: 10 + (dur?.greatBonusPct || 0),
        perfectMatch: false,
        matchedHeroCount: 0,
        estimatedText: '-',
      };
    }

    const save = saveManager.getData();
    const matchElems = new Set(zone.id === 'elemental_rift' ? this.getDailyRiftElements(now) : zone.matchElements);
    const matchTribes = new Set(zone.matchTribes);
    const matchRoles = new Set(zone.matchRoles);
    const matchSizes = new Set(zone.matchSizes);

    let yieldBonus = 0;
    let greatChance = 10 + dur.greatBonusPct;
    let matchedHeroCount = 0;

    for (const hid of heroIds) {
      const meta = HERO_MAP.get(hid);
      const owned = save.ownedHeroes[hid];
      if (!meta) continue;
      const tribe = getTribeInfo(meta.tribe).tribe;
      const size = (meta.size || 'M') as AnimalSize;

      let heroMatched = false;
      if (matchElems.has(meta.element)) {
        yieldBonus += 10;
        heroMatched = true;
      }
      if (matchTribes.has(tribe)) {
        yieldBonus += 8;
        heroMatched = true;
      }
      if (matchRoles.has(meta.role) || matchSizes.has(size)) {
        yieldBonus += 6;
        heroMatched = true;
      }
      if (heroMatched) matchedHeroCount++;

      // Rarity + Stars + Level -> Great Success
      const rar = (meta.rarity || 'B') as Rarity;
      greatChance += rar === 'SS' ? 10 : rar === 'S' ? 7 : rar === 'A' ? 4 : 2;
      const stars = owned?.stars || 1;
      greatChance += Math.max(0, stars - 1) * 2;
      const lv = owned?.level || 1;
      if (lv >= 40) greatChance += 5;
      else if (lv >= 20) greatChance += 3;

      // 🧭 โบนัสจาก LV สำรวจ (วิจัยเชิงสำรวจ Lv.0..5): +5% ปริมาณ และ +2% Great Success ต่อเลเวล
      const expLv = saveManager.getHeroExpeditionLevel(hid);
      if (expLv > 0) {
        yieldBonus += expLv * 5;
        greatChance += expLv * 2;
      }
    }

    const perfectMatch = heroIds.length >= EXPEDITION_TEAM_SIZE && matchedHeroCount >= EXPEDITION_TEAM_SIZE;
    if (perfectMatch) greatChance += 15;

    const totalExpLv = heroIds.reduce((sum, hid) => sum + saveManager.getHeroExpeditionLevel(hid), 0);
    const profBonus = playerProfileManager.getCombinedBonuses(save);
    yieldBonus += profBonus.expYieldPct;
    greatChance += profBonus.expGreatPct;
    const dynamicYieldCap = EXPEDITION_YIELD_BONUS_CAP + Math.min(75, totalExpLv * 5) + profBonus.expYieldPct;
    const dynamicGreatCap = Math.min(95, EXPEDITION_GREAT_SUCCESS_CAP + Math.min(12, totalExpLv) + profBonus.expGreatPct);
    const finalYield = Math.min(dynamicYieldCap, yieldBonus);
    const finalGreat = Math.min(dynamicGreatCap, greatChance);

    const scale = dur.mult * (1 + finalYield / 100);
    const parts: string[] = [];
    const baseGoldEst = (zone.baseRewards2h.gold || 0) + (zone.baseRewards2h.food ? Math.round(zone.baseRewards2h.food * 0.6) : 0);
    if (baseGoldEst > 0) parts.push(`🪙 ~${Math.round(baseGoldEst * scale).toLocaleString()}`);
    const estPetExp = Math.round(this.computeBasePetExp2h(zone.id, save) * scale);
    if (estPetExp > 0) parts.push(`✨ Pet EXP ~${estPetExp.toLocaleString()}`);
    if (zone.baseRewards2h.warmth) parts.push(`🔥 ~${Math.max(1, Math.round(zone.baseRewards2h.warmth * scale))}`);
    if (zone.baseRewards2h.enhanceStones) parts.push(`🔨 ~${Math.max(1, Math.round(zone.baseRewards2h.enhanceStones * scale))}`);
    if (zone.baseRewards2h.arcaneDust) parts.push(`✨ ~${Math.max(1, Math.round(zone.baseRewards2h.arcaneDust * scale))}`);
    if (zone.baseRewards2h.elementStones) parts.push(`🔶 ~${Math.max(1, Math.round(zone.baseRewards2h.elementStones * scale))}`);
    if (zone.baseRewards2h.accessoryShards) {
      for (const [sid, baseCnt] of Object.entries(zone.baseRewards2h.accessoryShards)) {
        const icon = sid === 'shard_accessory_s' ? '💎' : sid === 'shard_accessory_a' ? '🔮' : '🪨';
        const tierTag = sid === 'shard_accessory_s' ? 'S' : sid === 'shard_accessory_a' ? 'A' : 'B';
        parts.push(`${icon} เศษศิลา ${tierTag} ~${Math.max(1, Math.round(baseCnt * scale))}`);
      }
    }
    if (zone.id === 'ancient_ruins') parts.push('🧩 เศษสัตว์ B/A/S');

    return {
      yieldBonusPct: finalYield,
      greatSuccessChancePct: finalGreat,
      perfectMatch,
      matchedHeroCount,
      estimatedText: parts.join(' • '),
    };
  }

  /** จัดทีมสัตว์ที่ว่างและตรงสายที่สุดอัตโนมัติสูงสุด 3 ตัว (Auto-Fill) */
  public autoPickBestTeam(
    zoneId: string,
    durationHours: ExpeditionDurationHours,
    now: Date = new Date()
  ): string[] {
    const save = saveManager.getData();
    const busy = this.getBusyHeroIds(now);
    const available = Object.keys(save.ownedHeroes).filter((id) => !busy.has(id) && HERO_MAP.has(id));
    if (available.length === 0) return [];

    const scored = available.map((id) => {
      const ev = this.evaluateTeam(zoneId, [id], durationHours, now);
      return { id, score: ev.yieldBonusPct * 3 + ev.greatSuccessChancePct };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, EXPEDITION_TEAM_SIZE).map((s) => s.id);
  }

  public getRemainingMs(slot: ActiveExpeditionSlot, now: Date = new Date()): number {
    return Math.max(0, slot.startTime + slot.durationMs - now.getTime());
  }

  public isSlotReady(slot: ActiveExpeditionSlot | null, now: Date = new Date()): boolean {
    if (!slot) return false;
    return this.getRemainingMs(slot, now) <= 0;
  }

  /** ส่งทีมสัตว์เลี้ยงออกสำรวจ */
  public startExpedition(
    slotIndex: number,
    zoneId: string,
    heroIds: string[],
    durationHours: ExpeditionDurationHours,
    now: Date = new Date()
  ): { success: boolean; message: string } {
    if (!this.isUnlocked()) {
      return { success: false, message: 'ต้องผ่านด่าน 1-6 เพื่อปลดล็อกศูนย์สำรวจสัตว์ป่า' };
    }
    const unlocked = this.getUnlockedSlotCount();
    if (slotIndex < 0 || slotIndex >= unlocked) {
      return { success: false, message: `ช่องสำรวจที่ ${slotIndex + 1} ยังไม่ปลดล็อก` };
    }
    const prog = this.ensureReset(now);
    if (prog.activeSlots[slotIndex]) {
      return { success: false, message: 'ช่องสำรวจนี้กำลังทำงานอยู่แล้ว' };
    }
    const zone = this.getZone(zoneId);
    if (!zone) return { success: false, message: 'ไม่พบโซนสำรวจนี้' };
    if (!this.isZoneUnlocked(zone)) {
      return { success: false, message: `ต้องผ่าน${zone.requiredStageLabel || 'ด่านที่กำหนด'} เพื่อปลดล็อกโซนนี้` };
    }
    if (zone.id === 'ancient_ruins' && prog.ancientRuinsRunsToday >= EXPEDITION_ANCIENT_RUINS_DAILY_LIMIT) {
      return { success: false, message: 'โซนซากโบราณสถานลึกลับส่งสำรวจได้วันละ 1 ครั้งเท่านั้น' };
    }

    const uniqueIds = Array.from(new Set(heroIds)).slice(0, EXPEDITION_TEAM_SIZE);
    if (uniqueIds.length === 0) {
      return { success: false, message: 'กรุณาเลือกสัตว์เลี้ยงอย่างน้อย 1 ตัว' };
    }

    const save = saveManager.getData();
    const busy = this.getBusyHeroIds(now);
    for (const hid of uniqueIds) {
      if (!save.ownedHeroes[hid]) return { success: false, message: `ไม่พบสัตว์เลี้ยง ${hid} ในคลัง` };
      if (busy.has(hid)) return { success: false, message: 'มีสัตว์เลี้ยงที่กำลังติดภารกิจสำรวจอื่นอยู่' };
    }

    const durCfg = EXPEDITION_DURATIONS[durationHours];
    const evalRes = this.evaluateTeam(zoneId, uniqueIds, durationHours, now);

    prog.activeSlots[slotIndex] = {
      slotIndex,
      zoneId,
      heroIds: uniqueIds,
      durationHours,
      startTime: now.getTime(),
      durationMs: durCfg.durationMs,
      yieldBonusPct: evalRes.yieldBonusPct,
      greatSuccessChancePct: evalRes.greatSuccessChancePct,
    };
    if (zone.id === 'ancient_ruins') {
      prog.ancientRuinsRunsToday = (prog.ancientRuinsRunsToday || 0) + 1;
    }
    saveManager.save();

    return {
      success: true,
      message: `ส่งทีม ${uniqueIds.length} ตัว ออกสำรวจ [${zone.name}] (${durationHours} ชม.) เรียบร้อย!`,
    };
  }

  /** คำนวณเปอร์เซ็นต์ความคืบหน้าของช่องสำรวจ (รองรับการใช้เข็มทิศลดเวลาอย่างถูกต้อง) */
  public getSlotProgressPct(slot: ActiveExpeditionSlot, now: Date = new Date()): number {
    const remMs = this.getRemainingMs(slot, now);
    if (remMs <= 0) return 100;
    const baseTotalMs = EXPEDITION_DURATIONS[slot.durationHours]?.durationMs || slot.durationMs;
    const totalMs = Math.max(1, slot.durationMs, baseTotalMs);
    return Math.max(0, Math.min(100, Math.round(((totalMs - remMs) / totalMs) * 100)));
  }

  /** ใช้เข็มทิศเร่งเดินทาง (-2 ชม./ชิ้น) เพื่อลดเวลาสำรวจ */
  public speedUpExpedition(
    slotIndex: number,
    compassCount = 1,
    now: Date = new Date()
  ): { success: boolean; message: string; isNowReady?: boolean } {
    const prog = this.ensureReset(now);
    const slot = prog.activeSlots[slotIndex];
    if (!slot) return { success: false, message: 'ไม่พบภารกิจสำรวจในช่องนี้' };
    if (this.isSlotReady(slot, now)) {
      return { success: false, message: 'การสำรวจเสร็จสิ้นแล้ว สามารถกดรับรางวัลได้ทันที' };
    }
    const count = Math.max(1, Math.floor(compassCount));
    if (!saveManager.consumeResources({ expeditionCompasses: count })) {
      return { success: false, message: 'เข็มทิศเร่งเดินทางไม่เพียงพอ (หาซื้อได้จากร้านเสบียงหรือภารกิจ)' };
    }

    const reduced = count * EXPEDITION_COMPASS_REDUCE_MS;
    // เลื่อน startTime ย้อนหลังแทนการลด durationMs เพื่อให้แถบ Progress Bar แสดงความคืบหน้าเพิ่มขึ้นทันที
    slot.startTime -= reduced;
    saveManager.save();

    const isNowReady = this.isSlotReady(slot, now);
    return {
      success: true,
      message: isNowReady
        ? `🧭 ใช้เข็มทิศเร่งเดินทาง ×${count} — การสำรวจเสร็จสมบูรณ์พร้อมรับรางวัลแล้ว!`
        : `🧭 ใช้เข็มทิศเร่งเดินทาง ×${count} ลดเวลาลง ${count * 2} ชั่วโมง!`,
      isNowReady,
    };
  }

  /** ยกเลิกภารกิจสำรวจกลางคัน (คืนสัตว์ทันที, ไม่ได้รางวัล) */
  public cancelExpedition(slotIndex: number, now: Date = new Date()): { success: boolean; message: string } {
    const prog = this.ensureReset(now);
    const slot = prog.activeSlots[slotIndex];
    if (!slot) return { success: false, message: 'ไม่มีภารกิจที่กำลังทำงานในช่องนี้' };
    if (slot.zoneId === 'ancient_ruins' && prog.ancientRuinsRunsToday > 0) {
      prog.ancientRuinsRunsToday = Math.max(0, prog.ancientRuinsRunsToday - 1);
    }
    prog.activeSlots[slotIndex] = null;
    saveManager.save();
    return { success: true, message: 'ยกเลิกการสำรวจและเรียกสัตว์เลี้ยงกลับคลังแล้ว' };
  }

  /** กดรับรางวัลจากการสำรวจที่เสร็จแล้ว */
  public claimExpedition(
    slotIndex: number,
    options: { now?: Date; forceGreatSuccess?: boolean } = {}
  ): ExpeditionClaimResult {
    const now = options.now || new Date();
    const prog = this.ensureReset(now);
    const slot = prog.activeSlots[slotIndex];
    if (!slot) return { success: false, message: 'ไม่พบภารกิจในช่องนี้' };
    if (!this.isSlotReady(slot, now)) {
      return { success: false, message: 'การสำรวจยังไม่เสร็จสิ้น' };
    }
    const zone = this.getZone(slot.zoneId);
    if (!zone) return { success: false, message: 'ไม่พบข้อมูลโซนสำรวจ' };

    const durCfg = EXPEDITION_DURATIONS[slot.durationHours];
    const isGreatSuccess =
      options.forceGreatSuccess !== undefined
        ? options.forceGreatSuccess
        : Math.random() * 100 < slot.greatSuccessChancePct;

    const baseMult = durCfg.mult * (1 + slot.yieldBonusPct / 100);
    const finalMult = isGreatSuccess ? baseMult * 1.5 : baseMult;

    const rewards: ExpeditionClaimRewardSummary = {
      gold: 0,
      food: 0,
      petExp: 0,
      petLevelUps: [],
      warmth: 0,
      crystals: 0,
      enhanceStones: 0,
      arcaneDust: 0,
      normalEggs: 0,
      elementStones: {},
      heroShards: {},
      accessoryShards: {},
    };

    const petExpPool = Math.max(30, Math.round(this.computeBasePetExp2h(zone.id, saveManager.getData()) * finalMult));
    rewards.petExp = petExpPool;

    if (zone.baseRewards2h.gold) rewards.gold = Math.round(zone.baseRewards2h.gold * finalMult);
    if (zone.baseRewards2h.food) rewards.food = Math.round(zone.baseRewards2h.food * finalMult);
    if (zone.baseRewards2h.warmth) rewards.warmth = Math.max(1, Math.round(zone.baseRewards2h.warmth * finalMult));
    if (zone.baseRewards2h.enhanceStones) rewards.enhanceStones = Math.max(1, Math.round(zone.baseRewards2h.enhanceStones * finalMult));
    if (zone.baseRewards2h.arcaneDust) rewards.arcaneDust = Math.max(1, Math.round(zone.baseRewards2h.arcaneDust * finalMult));
    if (zone.baseRewards2h.accessoryShards) {
      for (const [sid, baseCnt] of Object.entries(zone.baseRewards2h.accessoryShards)) {
        if (baseCnt > 0) {
          rewards.accessoryShards[sid] = Math.max(1, Math.round(baseCnt * finalMult));
        }
      }
    }

    // โบนัสเฉพาะโซน
    if (zone.id === 'ancient_forest' && isGreatSuccess) {
      rewards.warmth += Math.max(3, Math.round(3 * durCfg.mult));
      saveManager.addWandCores(1);
    } else if (zone.id === 'abandoned_mine' && isGreatSuccess) {
      rewards.enhanceStones += Math.max(2, Math.round(2 * durCfg.mult));
    } else if (zone.id === 'elemental_rift') {
      const count = Math.max(1, Math.round((zone.baseRewards2h.elementStones || 1) * baseMult)) + (isGreatSuccess ? 2 : 0);
      const petElems = slot.heroIds
        .map((id) => HERO_MAP.get(id)?.element)
        .filter((e): e is string => Boolean(e));
      const pool = petElems.length > 0 ? petElems : this.getDailyRiftElements(now);
      for (let i = 0; i < count; i++) {
        const el = pool[i % pool.length];
        rewards.elementStones[el] = (rewards.elementStones[el] || 0) + 1;
      }
    } else if (zone.id === 'warm_nest_valley' && isGreatSuccess) {
      if (slot.durationHours >= 6 || Math.random() < 0.5) {
        rewards.normalEggs += 1;
      }
    } else if (zone.id === 'ancient_ruins') {
      // เศษวิญญาณสัตว์ที่ส่งไป: เฉพาะระดับ B/A/S (ไม่ดรอป SS)
      for (const hid of slot.heroIds) {
        const meta = HERO_MAP.get(hid);
        if (!meta) continue;
        const rar = meta.rarity as Rarity;
        if (rar === 'SS') continue;
        let baseShard = rar === 'B' ? 4 : rar === 'A' ? 2 : 1;
        if (slot.durationHours === 12) baseShard += rar === 'B' ? 1 : rar === 'A' ? 1 : 0;
        const totalShard = isGreatSuccess ? baseShard * 2 : baseShard;
        rewards.heroShards[hid] = (rewards.heroShards[hid] || 0) + totalShard;
      }
      if (isGreatSuccess) {
        rewards.crystals += 10 + Math.floor(Math.random() * 11); // 10..20 crystals
        saveManager.addWandCores(1);
      }
    }

    // แจกรางวัลเข้าเซฟ
    if (rewards.gold > 0) saveManager.addGold(rewards.gold);
    if (rewards.food > 0) saveManager.addFood(rewards.food);
    if (rewards.warmth > 0) saveManager.addWarmth(rewards.warmth);
    if (rewards.crystals > 0) saveManager.addCrystals(rewards.crystals);
    if (rewards.enhanceStones > 0) saveManager.addEnhanceStones(rewards.enhanceStones);
    if (rewards.arcaneDust > 0) saveManager.addArcaneDust(rewards.arcaneDust);
    if (rewards.normalEggs > 0) saveManager.addEggs('normal', rewards.normalEggs);
    for (const [el, cnt] of Object.entries(rewards.elementStones)) {
      if (cnt > 0) saveManager.addElementStone(el, cnt);
    }
    for (const [hid, cnt] of Object.entries(rewards.heroShards)) {
      if (cnt > 0) saveManager.addShards(hid, cnt);
    }
    for (const [sid, cnt] of Object.entries(rewards.accessoryShards)) {
      if (cnt > 0) saveManager.addAccessoryShard(sid, cnt);
    }

    // 🧭 พัสดุลับนักสำรวจ (ปลดล็อกเมื่อสัตว์ในทีมมี LV สำรวจ >= 3 และสำรวจ 6–12 ชม. — ไม่แจกคริสตัล/เศษ SS)
    let explorerCacheNote = '';
    const maxTeamExpLv = slot.heroIds.reduce((mx, hid) => Math.max(mx, saveManager.getHeroExpeditionLevel(hid)), 0);
    if (maxTeamExpLv >= 3 && slot.durationHours >= 6) {
      const cacheChance = maxTeamExpLv >= 5 ? 0.10 : maxTeamExpLv === 4 ? 0.07 : 0.04;
      if (Math.random() < cacheChance) {
        const roll = Math.random();
        if (roll < 0.35) {
          saveManager.addExpeditionCompasses(1);
          explorerCacheNote = ' • 🎁 พัสดุลับนักสำรวจ: 🧭 เข็มทิศเร่งเดินทาง ×1';
        } else if (roll < 0.70) {
          saveManager.addResearchMagnifiers(1);
          explorerCacheNote = ' • 🎁 พัสดุลับนักสำรวจ: 🔍 แว่นขยายนักวิจัย ×1';
        } else {
          saveManager.addEnhanceStones(3);
          rewards.enhanceStones += 3;
          explorerCacheNote = ' • 🎁 พัสดุลับนักสำรวจ: 🔨 หินเสริมพลัง ×3';
        }
      }
    }

    // แจก Pet EXP ให้สัตว์เลี้ยงที่ส่งออกสำรวจ (แบ่งเท่าๆ กัน พร้อมกระจายส่วนเกินหากตัวใดเลเวลตันแล้ว)
    if (rewards.petExp > 0 && slot.heroIds.length > 0) {
      const expResults = saveManager.grantPartyExp(slot.heroIds, rewards.petExp, { applyTeamSynergy: false });
      rewards.petLevelUps = expResults
        .filter((r) => r.expGained > 0 || r.leveledUp)
        .map((r) => ({
          heroId: r.heroId,
          oldLevel: r.levelBefore,
          newLevel: r.levelAfter,
          expGained: r.expGained,
        }));
    }

    prog.activeSlots[slotIndex] = null;
    prog.totalCompleted = (prog.totalCompleted || 0) + 1;
    saveManager.save();
    sideQuestManager.recordExpeditionClaim(zone.id);
    const expReward = slot.durationHours === 12 ? 40 : slot.durationHours === 6 ? 25 : 15;
    playerProfileManager.addPlayerExp(expReward);

    const parts: string[] = [];
    const totalGoldGain = (rewards.gold || 0) + (rewards.food ? Math.round(rewards.food * 0.6) : 0);
    if (totalGoldGain > 0) parts.push(`🪙 +${totalGoldGain.toLocaleString()}`);
    if (rewards.petExp > 0) parts.push(`✨ Pet EXP +${rewards.petExp.toLocaleString()}`);
    if (rewards.warmth) parts.push(`🔥 +${rewards.warmth}`);
    if (rewards.crystals) parts.push(`💎 +${rewards.crystals}`);
    if (rewards.enhanceStones) parts.push(`🔨 +${rewards.enhanceStones}`);
    if (rewards.arcaneDust) parts.push(`✨ +${rewards.arcaneDust}`);
    if (rewards.normalEggs) parts.push(`🥚 +${rewards.normalEggs}`);
    const totalElStones = Object.values(rewards.elementStones).reduce((s, n) => s + n, 0);
    if (totalElStones) parts.push(`🔶 หินธาตุ +${totalElStones}`);
    const totalShards = Object.values(rewards.heroShards).reduce((s, n) => s + n, 0);
    if (totalShards) parts.push(`🧩 เศษสัตว์ +${totalShards}`);
    for (const [sid, cnt] of Object.entries(rewards.accessoryShards)) {
      if (cnt > 0) {
        const icon = sid === 'shard_accessory_s' ? '💎' : sid === 'shard_accessory_a' ? '🔮' : '🪨';
        const tierTag = sid === 'shard_accessory_s' ? 'S' : sid === 'shard_accessory_a' ? 'A' : 'B';
        parts.push(`${icon} เศษศิลา ${tierTag} +${cnt}`);
      }
    }

    return {
      success: true,
      zoneName: zone.name,
      isGreatSuccess,
      rewards,
      message: `${isGreatSuccess ? '🌟 สำเร็จยอดเยี่ยม! ' : '✅ สำรวจสำเร็จ! '}[${zone.name}] ได้รับ ${parts.join(', ')}${explorerCacheNote}`,
    };
  }

  public claimAllReady(now: Date = new Date()): {
    claimedCount: number;
    greatSuccessCount: number;
    zoneNames: string[];
    aggregatedRewards: ExpeditionClaimRewardSummary;
    messages: string[];
  } {
    const prog = this.ensureReset(now);
    let claimedCount = 0;
    let greatSuccessCount = 0;
    const zoneNames: string[] = [];
    const messages: string[] = [];
    const aggregatedRewards: ExpeditionClaimRewardSummary = {
      gold: 0,
      food: 0,
      petExp: 0,
      petLevelUps: [],
      warmth: 0,
      crystals: 0,
      enhanceStones: 0,
      arcaneDust: 0,
      normalEggs: 0,
      elementStones: {},
      heroShards: {},
      accessoryShards: {},
    };

    for (let i = 0; i < prog.activeSlots.length; i++) {
      if (this.isSlotReady(prog.activeSlots[i], now)) {
        const res = this.claimExpedition(i, { now });
        if (res.success && res.rewards) {
          claimedCount++;
          if (res.isGreatSuccess) greatSuccessCount++;
          if (res.zoneName) zoneNames.push(res.zoneName);
          messages.push(res.message);

          aggregatedRewards.gold += res.rewards.gold;
          aggregatedRewards.food += res.rewards.food;
          aggregatedRewards.petExp += res.rewards.petExp || 0;
          if (res.rewards.petLevelUps && res.rewards.petLevelUps.length > 0) {
            aggregatedRewards.petLevelUps!.push(...res.rewards.petLevelUps);
          }
          aggregatedRewards.warmth += res.rewards.warmth;
          aggregatedRewards.crystals += res.rewards.crystals;
          aggregatedRewards.enhanceStones += res.rewards.enhanceStones;
          aggregatedRewards.arcaneDust += res.rewards.arcaneDust;
          aggregatedRewards.normalEggs += res.rewards.normalEggs;
          for (const [el, cnt] of Object.entries(res.rewards.elementStones)) {
            aggregatedRewards.elementStones[el] = (aggregatedRewards.elementStones[el] || 0) + cnt;
          }
          for (const [hid, cnt] of Object.entries(res.rewards.heroShards)) {
            aggregatedRewards.heroShards[hid] = (aggregatedRewards.heroShards[hid] || 0) + cnt;
          }
          for (const [sid, cnt] of Object.entries(res.rewards.accessoryShards)) {
            aggregatedRewards.accessoryShards[sid] = (aggregatedRewards.accessoryShards[sid] || 0) + cnt;
          }
        }
      }
    }
    return { claimedCount, greatSuccessCount, zoneNames, aggregatedRewards, messages };
  }

  /** คำนวณฐาน Pet EXP Pool สำหรับการสำรวจรอบ 2 ชม. (ปรับตามความคืบหน้าด่านและโซน) */
  private computeBasePetExp2h(zoneId: string, save: { clearedStages?: Record<string, unknown> }): number {
    const clearedCount = Object.values(save.clearedStages || {}).filter(Boolean).length;
    const zoneMult = zoneId === 'ancient_ruins' ? 1.35 : zoneId === 'ancient_forest' ? 1.15 : 1.0;
    return Math.max(120, Math.round((120 + clearedCount * 14) * zoneMult));
  }

  public getNotificationSummary(now: Date = new Date()): {
    isUnlocked: boolean;
    readyCount: number;
    idleSlotCount: number;
    activeCount: number;
    unlockedSlots: number;
    hasAlert: boolean;
    badgeText: string;
    tooltip: string;
  } {
    const isUnlocked = this.isUnlocked();
    if (!isUnlocked) {
      return {
        isUnlocked: false,
        readyCount: 0,
        idleSlotCount: 0,
        activeCount: 0,
        unlockedSlots: 0,
        hasAlert: false,
        badgeText: '🔒 1-6',
        tooltip: 'ผ่านด่าน 1-6 เพื่อปลดล็อกศูนย์สำรวจสัตว์ป่า',
      };
    }
    const prog = this.ensureReset(now);
    const unlockedSlots = this.getUnlockedSlotCount();
    let readyCount = 0;
    let activeCount = 0;
    for (let i = 0; i < unlockedSlots; i++) {
      const slot = prog.activeSlots[i];
      if (!slot) continue;
      activeCount++;
      if (this.isSlotReady(slot, now)) readyCount++;
    }
    const idleSlotCount = Math.max(0, unlockedSlots - activeCount);
    const hasAlert = readyCount > 0;
    return {
      isUnlocked: true,
      readyCount,
      idleSlotCount,
      activeCount,
      unlockedSlots,
      hasAlert,
      badgeText: readyCount > 0 ? `🎁 ${readyCount}` : `${activeCount}/${unlockedSlots}`,
      tooltip:
        readyCount > 0
          ? `ศูนย์สำรวจ: มีทีมสำรวจเสร็จสิ้นพร้อมรับรางวัล ${readyCount} ทีม!`
          : `ศูนย์สำรวจสัตว์ป่า: กำลังออกสำรวจ ${activeCount}/${unlockedSlots} ทีม`,
    };
  }
}

export const expeditionManager = ExpeditionManager.getInstance();

