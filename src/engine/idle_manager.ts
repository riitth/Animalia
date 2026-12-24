/**
 * Idle Harvest Camp Manager (🏕️ ระบบฟาร์มอัตโนมัติออฟไลน์ — ทอง & เสบียงเนื้อ)
 *
 * ออกแบบสมดุลเศรษฐกิจและเกมเพลย์:
 * - ปลดล็อกเมื่อผ่านด่าน 1-3 (stage_1_3) หรือมีเลเวลนักผจญภัย >= 3
 * - ฟาร์มเฉพาะ "ทอง (Gold)" และ "เสบียงเนื้อ (Food)" เท่านั้น (ไม่ทับซ้อนหินธาตุ/คริสตัล/ไข่/EXP จากด่านและ Expedition)
 * - อัตรารายได้ต่อชั่วโมงอิงจากเลเวลนักผจญภัย (Lv.1–60) ด้วยกราฟ Concave Curve (ช่วยมือใหม่และไม่เฟ้อช่วงปลายเกม)
 * - เพดานเวลาฐานตามเลเวลนักผจญภัย: Lv.1–19 = 12 ชม. | Lv.20–39 = 18 ชม. | Lv.40–60 = 24 ชม.
 * - ขยายเพดานด้วย "⏳ นาฬิกาทรายค้างคืน" (+12 ชม./ชิ้น) ได้สูงสุด 48 ชม.
 * - Soft Diminishing Returns: ช่วง 0–24 ชม. อัตรา 100%, ช่วง 24–48 ชม. อัตรา 70% (กระตุ้น Daily Login โดยไม่ลงโทษคนไม่ว่าง)
 * - Anti-Exploit: ป้องกันย้อนเวลาเครื่อง + เพดานรับสะสมสูงสุด 48 ชม./วันปฏิทิน + ตั๋วเก็บเกี่ยวทันทีจำกัด 3 ครั้ง/วัน
 */

import {
  saveManager,
  getHeroMaxLevel,
  type HeroExpGrantResult,
  type IdleProgressData,
  type IdleYieldBoostState,
  type PlayerSaveData,
} from './save_manager';
import heroesData from '../data/heroes.json';

const HERO_MAP = new Map((heroesData.heroes as Array<{ id: string; name: string }>).map(h => [h.id, h]));
import { MAX_PLAYER_LEVEL } from './player_profile_manager';
import { getDailyResetKey } from './quest_manager';

export const IDLE_UNLOCK_STAGE_ID = 'stage_1_3';
export const IDLE_UNLOCK_MIN_LEVEL = 3;

export const IDLE_MIN_CLAIM_MS = 60 * 1000; // สะสมขั้นต่ำ 1 นาทีจึงกดรับได้
export const IDLE_MAX_CAP_HOURS = 48;
export const IDLE_FULL_RATE_HOURS = 24;
export const IDLE_OVERTIME_RATE_MULT = 0.7; // ช่วง 24–48 ชม. อัตรา 70%
export const IDLE_DAILY_MAX_CLAIM_HOURS = 48; // เพดานรับสูงสุดต่อวันปฏิทิน (กันโกงเวลาเครื่อง)

export const IDLE_HOURGLASS_BONUS_HOURS = 12;
export const IDLE_LANTERN_BONUS_PCT = 30;
export const IDLE_LANTERN_DURATION_HOURS = 24;
export const IDLE_LANTERN_MAX_DURATION_HOURS = 48;
export const IDLE_INSTANT_TICKET_HOURS = 2;
export const IDLE_DAILY_INSTANT_LIMIT = 3;

export interface IdleRateInfo {
  level: number;
  baseGoldPerHour: number;
  baseExpPerHour: number;
  baseFoodPerHour: number;
  boostPct: number;
  goldPerHour: number;
  expPerHour: number;
  foodPerHour: number;
}

export interface IdleSnapshot {
  isUnlocked: boolean;
  unlockRequirementText: string;
  level: number;
  baseCapHours: number;
  bonusCapHours: number;
  effectiveCapHours: number;
  elapsedMs: number;
  capMs: number;
  fillPct: number;
  isFull: boolean;
  isInOvertimeZone: boolean;
  effectiveHours: number;
  claimableHours: number;
  remainingDailyHours: number;
  rates: IdleRateInfo;
  pendingGold: number;
  pendingExp: number;
  pendingFood: number;
  maxTrainingSlots: number;
  trainingHeroIds: string[];
  activeNonMaxTrainingCount: number;
  expPerHeroPerHour: number;
  canClaim: boolean;
  shouldShowBadge: boolean;
  activeBoost: IdleYieldBoostState | null;
  boostRemainingMs: number;
  dailyInstantUses: number;
  dailyInstantLimit: number;
  hourglasses: number;
  lanterns: number;
  instantTickets: number;
  totalClaimCount: number;
  totalGoldClaimed: number;
  totalFoodClaimed: number;
  totalExpClaimed: number;
}

export interface IdleActionResult {
  ok: boolean;
  message: string;
  goldGained?: number;
  expGained?: number;
  expResults?: HeroExpGrantResult[];
  foodGained?: number;
  claimedHours?: number;
}

/** จำนวนช่องฝึกสัตว์เลี้ยงในแคมป์ Idle ตามเลเวลนักผจญภัย (Lv.1-19: 2 | Lv.20-39: 3 | Lv.40+: 4) */
export function getIdleTrainingMaxSlots(level: number): number {
  const lv = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(level || 1)));
  if (lv >= 40) return 4;
  if (lv >= 20) return 3;
  return 2;
}

const HOUR_MS = 3_600_000;

/** คำนวณเพดานเวลาสะสมฐาน (ชั่วโมง) ตามเลเวลนักผจญภัย */
export function getIdleBaseCapHours(level: number): number {
  const lv = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(level || 1)));
  if (lv >= 40) return 24;
  if (lv >= 20) return 18;
  return 12;
}

/** คำนวณอัตราฐานต่อชั่วโมงตามเลเวลนักผจญภัย (Concave Curve ไม่ทำให้ปลายเกมเฟ้อ) */
export function getIdleRatesPerHour(level: number, boostPct = 0): IdleRateInfo {
  const lv = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(level || 1)));
  const baseGoldPerHour = Math.round(80 + 28 * Math.pow(lv, 0.85));
  const baseExpPerHour = Math.round(60 + 22 * Math.pow(lv, 0.85));
  const safeBoost = Math.max(0, boostPct);
  const mult = 1 + safeBoost / 100;
  const expPerHour = Math.round(baseExpPerHour * mult);
  return {
    level: lv,
    baseGoldPerHour,
    baseExpPerHour,
    baseFoodPerHour: baseExpPerHour,
    boostPct: safeBoost,
    goldPerHour: Math.round(baseGoldPerHour * mult),
    expPerHour,
    foodPerHour: expPerHour,
  };
}

/** แปลงชั่วโมงสะสมจริงเป็นชั่วโมงประสิทธิผล (0–24 ชม. = 100%, 24–48 ชม. = 70%) */
export function computeEffectiveIdleHours(rawHours: number): number {
  const h = Math.max(0, Math.min(IDLE_MAX_CAP_HOURS, rawHours));
  if (h <= IDLE_FULL_RATE_HOURS) return h;
  return IDLE_FULL_RATE_HOURS + (h - IDLE_FULL_RATE_HOURS) * IDLE_OVERTIME_RATE_MULT;
}

/** จัดรูปแบบเวลา HH:MM:SS สำหรับหน้าต่าง Idle */
export function formatIdleDurationMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

class IdleManager {
  public isUnlocked(save: PlayerSaveData = saveManager.getData()): boolean {
    const level = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(save.playerLevel || 1)));
    if (level >= IDLE_UNLOCK_MIN_LEVEL) return true;
    return Boolean(save.clearedStages?.[IDLE_UNLOCK_STAGE_ID]);
  }

  public ensureProgress(now = Date.now()): IdleProgressData {
    const save = saveManager.getData();
    const todayKey = getDailyResetKey(new Date(now));
    let dirty = false;

    if (!save.idleProgress) {
      save.idleProgress = {
        startedAt: now,
        lastSeenAt: now,
        bonusCapHours: 0,
        activeYieldBoost: null,
        dailyResetKey: todayKey,
        dailyClaimedHours: 0,
        dailyInstantUses: 0,
        trainingHeroIds: [],
        totalClaimCount: 0,
        totalGoldClaimed: 0,
        totalFoodClaimed: 0,
        totalExpClaimed: 0,
      };
      dirty = true;
    }

    const prog = save.idleProgress;
    if (!Array.isArray(prog.trainingHeroIds)) {
      prog.trainingHeroIds = [];
      dirty = true;
    }
    // กรองเฉพาะสัตว์เลี้ยงที่ยังมีอยู่ในคลัง
    const validIds = prog.trainingHeroIds.filter(id => Boolean(save.ownedHeroes[id]));
    if (validIds.length !== prog.trainingHeroIds.length) {
      prog.trainingHeroIds = validIds;
      dirty = true;
    }

    if (prog.dailyResetKey !== todayKey) {
      prog.dailyResetKey = todayKey;
      prog.dailyClaimedHours = 0;
      prog.dailyInstantUses = 0;
      dirty = true;
    }

    // กันการย้อนนาฬิกาเครื่อง: หาก now น้อยกว่า startedAt ให้ไม่ติดลบและรีเซ็ตฐานเวลา
    if (!Number.isFinite(prog.startedAt) || prog.startedAt <= 0) {
      prog.startedAt = now;
      dirty = true;
    }
    if (now > (prog.lastSeenAt || 0)) {
      prog.lastSeenAt = now;
    }

    // ล้างบัฟตะเกียงที่หมดอายุแล้ว
    if (prog.activeYieldBoost && prog.activeYieldBoost.expiresAt <= now) {
      prog.activeYieldBoost = null;
      dirty = true;
    }

    if (dirty) {
      saveManager.save();
    }
    return prog;
  }

  public getSnapshot(now = Date.now()): IdleSnapshot {
    const save = saveManager.getData();
    const unlocked = this.isUnlocked(save);
    const level = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(save.playerLevel || 1)));
    const prog = this.ensureProgress(now);

    const baseCapHours = getIdleBaseCapHours(level);
    const bonusCapHours = Math.max(0, Math.min(IDLE_MAX_CAP_HOURS - baseCapHours, prog.bonusCapHours || 0));
    const effectiveCapHours = Math.min(IDLE_MAX_CAP_HOURS, baseCapHours + bonusCapHours);
    const capMs = effectiveCapHours * HOUR_MS;

    const activeBoost = prog.activeYieldBoost && prog.activeYieldBoost.expiresAt > now ? prog.activeYieldBoost : null;
    const boostRemainingMs = activeBoost ? Math.max(0, activeBoost.expiresAt - now) : 0;
    const boostPct = activeBoost ? activeBoost.bonusPct : 0;
    const rates = getIdleRatesPerHour(level, boostPct);

    const rawElapsedMs = unlocked ? Math.max(0, now - prog.startedAt) : 0;
    const elapsedMs = Math.min(capMs, rawElapsedMs);
    const fillPct = capMs > 0 ? Math.min(100, (elapsedMs / capMs) * 100) : 0;
    const isFull = unlocked && elapsedMs >= capMs;

    const rawHours = elapsedMs / HOUR_MS;
    const isInOvertimeZone = rawHours > IDLE_FULL_RATE_HOURS;
    const remainingDailyHours = Math.max(0, IDLE_DAILY_MAX_CLAIM_HOURS - (prog.dailyClaimedHours || 0));
    const claimableHours = Math.min(rawHours, remainingDailyHours);
    const effectiveHours = computeEffectiveIdleHours(claimableHours);

    const pendingGold = unlocked && elapsedMs >= IDLE_MIN_CLAIM_MS ? Math.floor(effectiveHours * rates.goldPerHour) : 0;
    const maxTrainingSlots = getIdleTrainingMaxSlots(level);
    const trainingHeroIds = (prog.trainingHeroIds || [])
      .filter(id => Boolean(save.ownedHeroes[id]))
      .slice(0, maxTrainingSlots);
    const activeNonMaxTrainingCount = trainingHeroIds.filter(id => {
      const h = save.ownedHeroes[id];
      if (!h) return false;
      const maxLv = getHeroMaxLevel(saveManager.getHeroRebirthCount(id), h.stars || 1);
      return h.level < maxLv;
    }).length;
    // แบบ A: แบ่งกอง EXP/ชม. เท่าๆ กันให้สัตว์เลี้ยงที่ยังไม่ตัน (ตัวตันแชร์ให้เพื่อนอัตโนมัติ)
    const expPerHeroPerHour =
      activeNonMaxTrainingCount > 0 ? Math.floor(rates.expPerHour / activeNonMaxTrainingCount) : 0;
    const pendingExp =
      unlocked && elapsedMs >= IDLE_MIN_CLAIM_MS && activeNonMaxTrainingCount > 0
        ? Math.floor(effectiveHours * rates.expPerHour)
        : 0;
    const canClaim = unlocked && elapsedMs >= IDLE_MIN_CLAIM_MS && (pendingGold > 0 || pendingExp > 0);
    const shouldShowBadge = unlocked && (isFull || elapsedMs >= 2 * HOUR_MS) && canClaim;

    return {
      isUnlocked: unlocked,
      unlockRequirementText: `ผ่านด่าน 1-3 หรือ เลเวลนักผจญภัย Lv.${IDLE_UNLOCK_MIN_LEVEL}`,
      level,
      baseCapHours,
      bonusCapHours,
      effectiveCapHours,
      elapsedMs,
      capMs,
      fillPct,
      isFull,
      isInOvertimeZone,
      effectiveHours,
      claimableHours,
      remainingDailyHours,
      rates,
      pendingGold,
      pendingExp,
      pendingFood: pendingExp,
      maxTrainingSlots,
      trainingHeroIds,
      activeNonMaxTrainingCount,
      expPerHeroPerHour,
      canClaim,
      shouldShowBadge,
      activeBoost,
      boostRemainingMs,
      dailyInstantUses: prog.dailyInstantUses || 0,
      dailyInstantLimit: IDLE_DAILY_INSTANT_LIMIT,
      hourglasses: save.inventory.idleHourglasses || 0,
      lanterns: save.inventory.idleLanterns || 0,
      instantTickets: save.inventory.idleInstantTickets || 0,
      totalClaimCount: prog.totalClaimCount || 0,
      totalGoldClaimed: prog.totalGoldClaimed || 0,
      totalFoodClaimed: prog.totalFoodClaimed || 0,
      totalExpClaimed: prog.totalExpClaimed || 0,
    };
  }

  public isHeroInTraining(heroId: string): boolean {
    const save = saveManager.getData();
    return Boolean(save.idleProgress?.trainingHeroIds?.includes(heroId));
  }

  public setTrainingHeroes(heroIds: string[]): IdleActionResult {
    const save = saveManager.getData();
    const prog = this.ensureProgress();
    const level = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(save.playerLevel || 1)));
    const maxSlots = getIdleTrainingMaxSlots(level);
    const uniqueValid = Array.from(new Set(heroIds.filter(id => Boolean(save.ownedHeroes[id])))).slice(0, maxSlots);
    prog.trainingHeroIds = uniqueValid;
    saveManager.save();
    return {
      ok: true,
      message: `🏕️ อัปเดตสัตว์เลี้ยงฝึกในแคมป์ Idle (${uniqueValid.length}/${maxSlots} ตัว) เรียบร้อย`,
    };
  }

  public toggleTrainingHero(heroId: string): IdleActionResult {
    const save = saveManager.getData();
    if (!save.ownedHeroes[heroId]) {
      return { ok: false, message: 'ไม่พบสัตว์เลี้ยงตัวนี้ในคลัง' };
    }
    const prog = this.ensureProgress();
    const level = Math.max(1, Math.min(MAX_PLAYER_LEVEL, Math.floor(save.playerLevel || 1)));
    const maxSlots = getIdleTrainingMaxSlots(level);
    const current = (prog.trainingHeroIds || []).filter(id => Boolean(save.ownedHeroes[id]));
    const idx = current.indexOf(heroId);
    const name = HERO_MAP.get(heroId)?.name || heroId;

    if (idx >= 0) {
      current.splice(idx, 1);
      prog.trainingHeroIds = current;
      saveManager.save();
      return { ok: true, message: `🏕️ นำ ${name} ออกจากแคมป์ฝึก Idle แล้ว` };
    }

    if (current.length >= maxSlots) {
      return { ok: false, message: `🏕️ ช่องฝึกเต็มแล้ว (${current.length}/${maxSlots} ช่อง) — ถอดตัวเดิมออกก่อน` };
    }
    current.push(heroId);
    prog.trainingHeroIds = current;
    saveManager.save();
    return { ok: true, message: `🏕️ ส่ง ${name} เข้าฝึกเก็บ EXP ในแคมป์ Idle แล้ว!` };
  }

  public claim(now = Date.now()): IdleActionResult {
    const snap = this.getSnapshot(now);
    if (!snap.isUnlocked) {
      return { ok: false, message: `🔒 ยังไม่ปลดล็อกแคมป์เก็บเกี่ยว (${snap.unlockRequirementText})` };
    }
    if (snap.remainingDailyHours <= 0.001) {
      return { ok: false, message: `⏳ วันนี้รับรางวัล Idle ครบเพดานรายวัน (${IDLE_DAILY_MAX_CLAIM_HOURS} ชม./วัน) แล้ว — รอรีเซ็ตวันพรุ่งนี้` };
    }
    if (!snap.canClaim) {
      return { ok: false, message: '⏳ สะสมอย่างน้อย 1 นาทีจึงจะสามารถเก็บเกี่ยวได้' };
    }

    const prog = this.ensureProgress(now);
    saveManager.addGold(snap.pendingGold);

    const expResults =
      snap.pendingExp > 0 && snap.trainingHeroIds.length > 0
        ? saveManager.grantPartyExp(snap.trainingHeroIds, snap.pendingExp, { applyTeamSynergy: false })
        : [];
    const totalExpApplied = expResults.reduce((sum, r) => sum + r.expGained, 0);
    const leveledNames = expResults
      .filter(r => r.leveledUp)
      .map(r => `${HERO_MAP.get(r.heroId)?.name || r.heroId} Lv.${r.levelAfter}`);

    prog.startedAt = now;
    prog.lastSeenAt = now;
    prog.bonusCapHours = 0; // รีเซ็ตเพดานขยายรอบเมื่อกดรับแล้ว
    prog.dailyClaimedHours = Math.min(
      IDLE_DAILY_MAX_CLAIM_HOURS,
      Math.round(((prog.dailyClaimedHours || 0) + snap.claimableHours) * 1000) / 1000
    );
    prog.totalClaimCount = (prog.totalClaimCount || 0) + 1;
    prog.totalGoldClaimed = (prog.totalGoldClaimed || 0) + snap.pendingGold;
    prog.totalExpClaimed = (prog.totalExpClaimed || 0) + totalExpApplied;
    saveManager.save();

    const expMsg =
      totalExpApplied > 0
        ? ` และ ✨ +${totalExpApplied.toLocaleString()} Pet EXP${leveledNames.length > 0 ? ` (🎉 UP: ${leveledNames.join(', ')})` : ''}`
        : snap.trainingHeroIds.length === 0
          ? ' (ยังไม่ได้เลือกสัตว์เลี้ยงเข้าฝึก EXP)'
          : ' (สัตว์เลี้ยงที่ฝึกเลเวลตันแล้ว)';

    return {
      ok: true,
      message: `🏕️ เก็บเกี่ยวสำเร็จ! รับ 🪙 +${snap.pendingGold.toLocaleString()} ทอง${expMsg}`,
      goldGained: snap.pendingGold,
      expGained: totalExpApplied,
      expResults,
      claimedHours: snap.claimableHours,
    };
  }

  /** ใช้ ⏳ นาฬิกาทรายค้างคืน ขยายเพดานสะสมรอบปัจจุบัน +12 ชม. (สูงสุด 48 ชม.) */
  public useHourglass(now = Date.now()): IdleActionResult {
    const snap = this.getSnapshot(now);
    if (!snap.isUnlocked) {
      return { ok: false, message: `🔒 ยังไม่ปลดล็อก (${snap.unlockRequirementText})` };
    }
    if (snap.effectiveCapHours >= IDLE_MAX_CAP_HOURS) {
      return { ok: false, message: `⏳ เพดานสะสมรอบนี้เต็มสูงสุด (${IDLE_MAX_CAP_HOURS} ชม.) แล้ว` };
    }
    if (!saveManager.consumeIdleHourglass(1)) {
      return { ok: false, message: '⏳ ไม่มีนาฬิกาทรายค้างคืนในคลัง (หาซื้อได้ที่ร้านค้าแท็บเสบียง)' };
    }
    const prog = this.ensureProgress(now);
    const maxBonus = Math.max(0, IDLE_MAX_CAP_HOURS - snap.baseCapHours);
    prog.bonusCapHours = Math.min(maxBonus, (prog.bonusCapHours || 0) + IDLE_HOURGLASS_BONUS_HOURS);
    saveManager.save();
    const nextCap = Math.min(IDLE_MAX_CAP_HOURS, snap.baseCapHours + prog.bonusCapHours);
    return {
      ok: true,
      message: `⏳ ขยายเพดานเก็บเกี่ยวรอบนี้เป็น ${nextCap} ชม. เรียบร้อย!`,
    };
  }

  /** ใช้ 🏮 ตะเกียงเก็บเกี่ยวอุดมสมบูรณ์ เพิ่มทอง & เนื้อ Idle +30% นาน 24 ชม. (ต่อเวลาได้สูงสุด 48 ชม.) */
  public useLantern(now = Date.now()): IdleActionResult {
    const snap = this.getSnapshot(now);
    if (!snap.isUnlocked) {
      return { ok: false, message: `🔒 ยังไม่ปลดล็อก (${snap.unlockRequirementText})` };
    }
    const maxExpiresAt = now + IDLE_LANTERN_MAX_DURATION_HOURS * HOUR_MS;
    if (snap.activeBoost && snap.activeBoost.expiresAt >= maxExpiresAt - 60_000) {
      return { ok: false, message: `🏮 บัฟตะเกียงเก็บเกี่ยวเต็มเพดานเวลา (${IDLE_LANTERN_MAX_DURATION_HOURS} ชม.) แล้ว` };
    }
    if (!saveManager.consumeIdleLantern(1)) {
      return { ok: false, message: '🏮 ไม่มีตะเกียงเก็บเกี่ยวในคลัง (หาซื้อได้ที่ร้านค้าแท็บเสบียง)' };
    }
    const prog = this.ensureProgress(now);
    const baseStart = prog.activeYieldBoost && prog.activeYieldBoost.expiresAt > now ? prog.activeYieldBoost.expiresAt : now;
    const nextExpires = Math.min(maxExpiresAt, baseStart + IDLE_LANTERN_DURATION_HOURS * HOUR_MS);
    prog.activeYieldBoost = {
      bonusPct: IDLE_LANTERN_BONUS_PCT,
      expiresAt: nextExpires,
      label: `ตะเกียงเก็บเกี่ยว +${IDLE_LANTERN_BONUS_PCT}%`,
    };
    saveManager.save();
    const totalHoursLeft = Math.round(((nextExpires - now) / HOUR_MS) * 10) / 10;
    return {
      ok: true,
      message: `🏮 จุดตะเกียงเก็บเกี่ยว! ทอง & Pet EXP Idle +${IDLE_LANTERN_BONUS_PCT}% (คงเหลือ ${totalHoursLeft} ชม.)`,
    };
  }

  /** ใช้ ⚡ ตั๋วเก็บเกี่ยวทันที (2 ชม.) จำกัดสูงสุด 3 ครั้ง/วัน */
  public useInstantTicket(now = Date.now()): IdleActionResult {
    const snap = this.getSnapshot(now);
    if (!snap.isUnlocked) {
      return { ok: false, message: `🔒 ยังไม่ปลดล็อก (${snap.unlockRequirementText})` };
    }
    if (snap.dailyInstantUses >= IDLE_DAILY_INSTANT_LIMIT) {
      return { ok: false, message: `⚡ ใช้ตั๋วเก็บเกี่ยวทันทีครบโควต้าวันนี้ (${IDLE_DAILY_INSTANT_LIMIT}/${IDLE_DAILY_INSTANT_LIMIT}) แล้ว` };
    }
    if (!saveManager.consumeIdleInstantTicket(1)) {
      return { ok: false, message: '⚡ ไม่มีตั๋วเก็บเกี่ยวทันทีในคลัง (หาซื้อได้ที่ร้านค้าแท็บเสบียง)' };
    }
    const goldGained = Math.floor(snap.rates.goldPerHour * IDLE_INSTANT_TICKET_HOURS);
    const expPool = Math.floor(snap.rates.expPerHour * IDLE_INSTANT_TICKET_HOURS);
    saveManager.addGold(goldGained);

    const expResults =
      expPool > 0 && snap.trainingHeroIds.length > 0
        ? saveManager.grantPartyExp(snap.trainingHeroIds, expPool, { applyTeamSynergy: false })
        : [];
    const expGained = expResults.reduce((sum, r) => sum + r.expGained, 0);
    const leveledNames = expResults
      .filter(r => r.leveledUp)
      .map(r => `${HERO_MAP.get(r.heroId)?.name || r.heroId} Lv.${r.levelAfter}`);

    const prog = this.ensureProgress(now);
    prog.dailyInstantUses = (prog.dailyInstantUses || 0) + 1;
    prog.totalClaimCount = (prog.totalClaimCount || 0) + 1;
    prog.totalGoldClaimed = (prog.totalGoldClaimed || 0) + goldGained;
    prog.totalExpClaimed = (prog.totalExpClaimed || 0) + expGained;
    saveManager.save();

    const expPart =
      expGained > 0
        ? ` และ ✨ +${expGained.toLocaleString()} Pet EXP${leveledNames.length > 0 ? ` (🎉 UP: ${leveledNames.join(', ')})` : ''}`
        : '';

    return {
      ok: true,
      message: `⚡ เก็บเกี่ยวทันที (${IDLE_INSTANT_TICKET_HOURS} ชม.)! รับ 🪙 +${goldGained.toLocaleString()} ทอง${expPart}`,
      goldGained,
      expGained,
      expResults,
      claimedHours: IDLE_INSTANT_TICKET_HOURS,
    };
  }
}

export const idleManager = new IdleManager();
