/**
 * Sanctuary PvP Arena Manager (⚔️ ลานประลองพันธสัญญา — Asynchronous Ghost Arena + Fair-Play Theme Cup + Friend Duel Code)
 *
 * - 2 โหมดการประลอง:
 *   1) Ranked 3v3 League: ใช้ทีมจริง + อุปกรณ์ (บีบส่วนต่าง Stat Cap Compression 40% เพื่อกัน Pay-to-Win) + ห้ามใช้ไอเท็มถือต่อสู้สิ้นเปลือง
 *   2) Fair-Play Theme Cup (หมุนเวียนรายสัปดาห์): ปรับสัตว์ทุกตัวเป็น Lv.40 ★3 เท่ากัน วัดกันที่กลยุทธ์การจัดทีม ธาตุ และไม้กายสิทธิ์
 * - Friend Duel Code: แชร์รหัสทีม 3v3 ให้เพื่อนวางท้าดวลข้ามเครื่อง (ไม่เสียตั๋ว / ไม่ปั๊มทรัพยากร)
 * - ระบบ 7 แรงก์ (Bronze → Grand Champion), ตั๋วฟรี 5 ใบ/วัน + ซื้อเพิ่มด้วยทอง 600 Gold สูงสุด 2 ใบ/วัน
 * - ร้านค้าเหรียญเกียรติยศ (Arena Medal Shop) จำกัดโควต้ารายสัปดาห์ ไม่ทำให้เศรษฐกิจหลักเฟ้อ
 */

import heroesData from '../data/heroes.json';
import { computeHeroStats } from './combat';
import {
  TeamBattleSession,
  type GridCoord,
  type GridRow,
} from './team_combat';
import {
  saveManager,
  type PlayerSaveData,
  type PvpOpponentRecord,
  type PvpProgressData,
} from './save_manager';
import { computeHeroEquippedAccessoryStats, type AccessoryStats } from './equipment_manager';
import { wandManager, WAND_LIST, getWandScaledStats, type WandId } from './wand_manager';
import { playerProfileManager } from './player_profile_manager';
import {
  fetchMyOnlineDefenseStats,
  fetchOnlineMatchmakingOpponents,
  fetchOnlinePvpLeaderboard,
  isOnlinePvpConfigured,
  reportOnlineDefenseResult,
  upsertOnlinePvpRegistration,
  type OnlinePvpSquadPayload,
} from './pvp_online_service';

export const PVP_DEFENSE_MEDAL_PER_WIN = 10;
export const PVP_DEFENSE_MEDAL_DAILY_CAP = 50;

function generateSafeRandomToken(prefix: string, len = 18): string {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = prefix;
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

/** คีย์รีเซ็ตรายวัน (ตัดรอบเวลา 04:00 น. ตามเวลาท้องถิ่น) */
function getDailyResetKey(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() - 4 * 60 * 60 * 1000);
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, '0');
  const d = String(shifted.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** คีย์รีเซ็ตรายสัปดาห์ (ตัดรอบวันจันทร์เวลา 04:00 น.) */
function getWeeklyResetKey(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() - 4 * 60 * 60 * 1000);
  const day = shifted.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(shifted.getFullYear(), shifted.getMonth(), shifted.getDate() + diffToMonday);
  const y = monday.getFullYear();
  const m = String(monday.getMonth() + 1).padStart(2, '0');
  const d = String(monday.getDate()).padStart(2, '0');
  return `W-${y}-${m}-${d}`;
}

export type PvpMode = 'ranked' | 'theme_cup' | 'friend_duel';

export interface PvpRankTierDef {
  id: string;
  name: string;
  icon: string;
  minTrophies: number;
  color: string;
  weeklyMedals: number;
  weeklyCrystals: number;
  firstReachMedals: number;
  firstReachCrystals: number;
}

export const PVP_RANK_TIERS: readonly PvpRankTierDef[] = [
  { id: 'bronze', name: 'Bronze', icon: '🥉', minTrophies: 0, color: '#cd7f32', weeklyMedals: 60, weeklyCrystals: 20, firstReachMedals: 40, firstReachCrystals: 15 },
  { id: 'silver', name: 'Silver', icon: '🥈', minTrophies: 1150, color: '#94a3b8', weeklyMedals: 90, weeklyCrystals: 35, firstReachMedals: 60, firstReachCrystals: 25 },
  { id: 'gold', name: 'Gold', icon: '🥇', minTrophies: 1350, color: '#eab308', weeklyMedals: 130, weeklyCrystals: 50, firstReachMedals: 90, firstReachCrystals: 40 },
  { id: 'platinum', name: 'Platinum', icon: '💠', minTrophies: 1600, color: '#06b6d4', weeklyMedals: 175, weeklyCrystals: 70, firstReachMedals: 120, firstReachCrystals: 55 },
  { id: 'diamond', name: 'Diamond', icon: '💎', minTrophies: 1900, color: '#6366f1', weeklyMedals: 225, weeklyCrystals: 90, firstReachMedals: 160, firstReachCrystals: 75 },
  { id: 'master', name: 'Master', icon: '👑', minTrophies: 2250, color: '#ec4899', weeklyMedals: 280, weeklyCrystals: 110, firstReachMedals: 210, firstReachCrystals: 100 },
  { id: 'grand_champion', name: 'Grand Champion', icon: '🌟', minTrophies: 2600, color: '#f59e0b', weeklyMedals: 350, weeklyCrystals: 120, firstReachMedals: 280, firstReachCrystals: 120 },
];

export interface PvpThemeCupDef {
  id: string;
  name: string;
  icon: string;
  subtitle: string;
  ruleText: string;
  banRaritySS?: boolean;
  bonusElements?: string[];
  bonusElementDamageMult?: number;
}

export const PVP_THEME_CUPS: readonly PvpThemeCupDef[] = [
  {
    id: 'cup_no_ss',
    name: 'ศึกสมดุลไร้ตำนาน (No-SS Cup)',
    icon: '⚖️',
    subtitle: 'ปรับทุกตัวเป็น Lv.40 ★3 • ห้ามลงสัตว์เกรด SS',
    ruleText: 'สัตว์เลี้ยงทุกตัวถูกปรับระดับเป็น Lv.40 ★3 เท่ากัน และจำกัดเฉพาะเกรด B / A / S เท่านั้น!',
    banRaritySS: true,
  },
  {
    id: 'cup_elemental_storm',
    name: 'ศึกพายุจตุรธาตุ (Elemental Storm)',
    icon: '🌊',
    subtitle: 'ปรับทุกตัวเป็น Lv.40 ★3 • ธาตุน้ำ / สายฟ้า / พืช พลังโจมตี +20%',
    ruleText: 'สัตว์เลี้ยงทุกตัวถูกปรับเป็น Lv.40 ★3 เท่ากัน และธาตุน้ำ สายฟ้า พืช ได้รับโบนัสโจมตี +20%!',
    bonusElements: ['water', 'lightning', 'plant'],
    bonusElementDamageMult: 1.2,
  },
  {
    id: 'cup_solar_blaze',
    name: 'ศึกเพลิงสุริยัน (Solar Blaze Cup)',
    icon: '🔥',
    subtitle: 'ปรับทุกตัวเป็น Lv.40 ★3 • ธาตุไฟ / แสง / ดิน พลังโจมตี +20%',
    ruleText: 'สัตว์เลี้ยงทุกตัวถูกปรับเป็น Lv.40 ★3 เท่ากัน และธาตุไฟ แสง ดิน ได้รับโบนัสโจมตี +20%!',
    bonusElements: ['fire', 'light', 'earth'],
    bonusElementDamageMult: 1.2,
  },
];

export interface PvpShopItemDef {
  id: string;
  name: string;
  icon: string;
  resourceIconId?: string;
  desc: string;
  medalCost: number;
  weeklyLimit: number;
  rewardKind:
    | 'enhance_protect_ore'
    | 'enhance_luck_ore'
    | 'conductor_crystal'
    | 'wand_core'
    | 'cert_nature_deep'
    | 'cert_genetic_potential'
    | 'omni_shard_b'
    | 'omni_shard_a'
    | 'omni_shard_s'
    | 'tower_key';
  quantity: number;
}

export const PVP_MEDAL_SHOP_ITEMS: readonly PvpShopItemDef[] = [
  {
    id: 'pvp_shop_protect_ore',
    name: 'แร่ศิลาพิทักษ์ระดับ ×1',
    icon: '🛡️',
    resourceIconId: 'enhance_protect_ore',
    desc: 'ป้องกันตีบวกลด 100% เมื่อพลาด (+7/+8/+10/+11)',
    medalCost: 110,
    weeklyLimit: 2,
    rewardKind: 'enhance_protect_ore',
    quantity: 1,
  },
  {
    id: 'pvp_shop_luck_ore',
    name: 'แร่เสริมโชคตีบวก ×1',
    icon: '🌟',
    resourceIconId: 'enhance_luck_ore',
    desc: 'เพิ่มโอกาสตีบวกสำเร็จ +15% (+6 ขึ้นไป)',
    medalCost: 55,
    weeklyLimit: 4,
    rewardKind: 'enhance_luck_ore',
    quantity: 1,
  },
  {
    id: 'pvp_shop_tower_key',
    name: 'กุญแจหอคอย ×1',
    icon: '🔑',
    resourceIconId: 'tower_key',
    desc: 'เพิ่มรอบพิชิตหอคอยท้าทาย +1 รอบเมื่อโควต้าฟรี (5/5) หมด (หักเฉพาะตอนชนะ)',
    medalCost: 45,
    weeklyLimit: 3,
    rewardKind: 'tower_key',
    quantity: 1,
  },
  {
    id: 'pvp_shop_conductor_crystal',
    name: 'ผลึกวาทยากร ×1',
    icon: '💠',
    resourceIconId: 'conductor_crystal',
    desc: 'วัตถุดิบหลอมและอัปเกรดไม้กายสิทธิ์วาทยากร',
    medalCost: 100,
    weeklyLimit: 2,
    rewardKind: 'conductor_crystal',
    quantity: 1,
  },
  {
    id: 'pvp_shop_wand_core',
    name: 'แก่นไม้โบราณ ×1',
    icon: '🪵',
    resourceIconId: 'wand_core',
    desc: 'วัตถุดิบหลักสำหรับหลอมสร้างไม้กายสิทธิ์',
    medalCost: 45,
    weeklyLimit: 4,
    rewardKind: 'wand_core',
    quantity: 1,
  },
  {
    id: 'pvp_shop_cert_nature_deep',
    name: 'ใบรับรองวิจัยพฤติกรรมเชิงลึก ×1',
    icon: '🧬',
    resourceIconId: 'research_cert_nature_deep',
    desc: 'อัปเกรดระดับนิสัยสัตว์เลี้ยง (Lv.1 → Lv.5)',
    medalCost: 140,
    weeklyLimit: 1,
    rewardKind: 'cert_nature_deep',
    quantity: 1,
  },
  {
    id: 'pvp_shop_cert_genetic',
    name: 'ใบรับรองปรับพันธุกรรม ×1',
    icon: '⚡',
    resourceIconId: 'research_cert_genetic_potential',
    desc: 'อัปเกรดศักยภาพ Ability ประจำตัว (Lv.0 → Lv.5)',
    medalCost: 180,
    weeklyLimit: 1,
    rewardKind: 'cert_genetic_potential',
    quantity: 1,
  },
  {
    id: 'pvp_shop_omni_a',
    name: 'เศษวิญญาณบริสุทธิ์ (A) ×5',
    icon: '🧩',
    resourceIconId: 'omni_shard_a',
    desc: 'แปลงเป็นเศษสัตว์เลี้ยงเกรด A ตัวใดก็ได้',
    medalCost: 90,
    weeklyLimit: 3,
    rewardKind: 'omni_shard_a',
    quantity: 5,
  },
  {
    id: 'pvp_shop_omni_s',
    name: 'เศษวิญญาณบริสุทธิ์ (S) ×3',
    icon: '🧩',
    resourceIconId: 'omni_shard_s',
    desc: 'แปลงเป็นเศษสัตว์เลี้ยงเกรด S ตัวใดก็ได้',
    medalCost: 160,
    weeklyLimit: 2,
    rewardKind: 'omni_shard_s',
    quantity: 3,
  },
];

export const PVP_DAILY_FREE_TICKETS = 5;
export const PVP_DAILY_GOLD_TICKET_LIMIT = 2;
export const PVP_GOLD_TICKET_COST = 600;
export const PVP_DAILY_FREE_REFRESHES = 3;
export const PVP_GOLD_REFRESH_COST = 200;

export interface PvpBattleContext {
  mode: PvpMode;
  opponent: PvpOpponentRecord;
  themeCup?: PvpThemeCupDef;
}

export interface PvpBattleResult {
  mode: PvpMode;
  victory: boolean;
  opponentName: string;
  rounds: number;
  trophyDelta: number;
  newTrophies: number;
  rankTier: PvpRankTierDef;
  rankUpTier?: PvpRankTierDef | null;
  medalsGained: number;
  goldGained: number;
  playerExpGained: number;
  streakBonus: number;
  winStreak: number;
}

const ALL_HERO_META = (heroesData.heroes as Array<{ id: string; name: string; rarity: string; element: string; role: string }>);
const HERO_BY_ID = new Map(ALL_HERO_META.map((h) => [h.id, h]));

const RIVAL_NAMES = [
  'อัศวินพนาลัย',
  'นักดนตรีสายลม',
  'ปราชญ์พงไพร',
  'ผู้คุมสมดุล',
  'จอมยุทธ์คริสตัล',
  'นักล่าอัสนี',
  'แม่ทัพปฐพี',
  'วาทยากรแสงจันทร์',
  'เจ้าแห่งวารี',
  'ผู้เฝ้าหอคอย',
  'นักสำรวจรุ่งอรุณ',
  'พรานเพลิงนิรันดร์',
];

const RIVAL_TITLES = [
  'ผู้พิทักษ์ป่าฝน',
  'วาทยากรไร้พ่าย',
  'นักปราชญ์สัตว์โลก',
  'จอมทัพสามประสาน',
  'ผู้ท้าทายหอคอย',
  'ช่างหลอมระดับตำนาน',
];

const RIVAL_THEMES: ReadonlyArray<{ name: string; preferredElements: string[]; preferredWand: WandId }> = [
  { name: '🔥 ทัพเพลิงโหมบุก', preferredElements: ['fire', 'lightning', 'metal'], preferredWand: 'ember_baton' },
  { name: '🌿 ทัพพฤกษาอมตะ', preferredElements: ['plant', 'water', 'light'], preferredWand: 'verdant_wand' },
  { name: '🛡️ ปราการศิลาเหล็ก', preferredElements: ['earth', 'metal', 'ice'], preferredWand: 'aegis_scepter' },
  { name: '🔮 ทัพมนตราสะกดจิต', preferredElements: ['psychic', 'poison', 'dark'], preferredWand: 'arcane_tempo' },
  { name: '🌟 จตุรธาตุประสาน', preferredElements: ['light', 'wind', 'water', 'fire'], preferredWand: 'harmony_conductor' },
  { name: '🌈 พ้องธาตุนิรันดร์', preferredElements: ['lightning', 'ice', 'wind'], preferredWand: 'elemental_prism' },
];

function estimateHeroBp(heroId: string, level: number, stars: number, accStats?: AccessoryStats | null): number {
  const s = computeHeroStats(heroId, level, stars, true, accStats);
  return Math.round(s.maxHp * 0.45 + s.atk * 4.2 + s.def * 3.1 + s.spd * 2.5 + s.cri * 6);
}

/** บีบส่วนต่างโบนัสอุปกรณ์ใน Ranked PvP ลง 40% เพื่อให้การจัดธาตุและไม้กายสิทธิ์มีผลเหนือกว่า Pay-to-Win */
function compressPvpAccessoryStats(raw: AccessoryStats | null | undefined): AccessoryStats | null {
  if (!raw) return null;
  const out: AccessoryStats = {};
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'number') {
      (out as Record<string, number>)[k] = Math.round(v * 0.6 * 100) / 100;
    } else if (v && typeof v === 'object') {
      (out as Record<string, unknown>)[k] = v;
    }
  }
  return out;
}

class PvpManager {
  public isUnlocked(save: PlayerSaveData = saveManager.getData()): boolean {
    return Boolean(save.clearedStages?.['stage_2_3'] || Object.keys(save.clearedStages || {}).length >= 13);
  }

  public getRankTier(trophies: number): PvpRankTierDef {
    let best = PVP_RANK_TIERS[0];
    for (const t of PVP_RANK_TIERS) {
      if (trophies >= t.minTrophies) best = t;
    }
    return best;
  }

  public getActiveThemeCup(now: Date = new Date()): PvpThemeCupDef {
    const wk = getWeeklyResetKey(now);
    let hash = 0;
    for (let i = 0; i < wk.length; i++) hash = (hash * 31 + wk.charCodeAt(i)) >>> 0;
    return PVP_THEME_CUPS[hash % PVP_THEME_CUPS.length];
  }

  public getPlayer3v3SquadIds(save: PlayerSaveData = saveManager.getData()): [string, string, string] {
    const owned = Object.keys(save.ownedHeroes || {});
    const s0 = save.activeTeam3v3?.slot0?.heroId || save.activeTeam2v2?.slot0?.heroId || owned[0] || 'buffalo';
    const s1 = save.activeTeam3v3?.slot1?.heroId || save.activeTeam2v2?.slot1?.heroId || owned.find((id) => id !== s0) || owned[1] || 'cat';
    const s2 = save.activeTeam3v3?.slot2?.heroId || owned.find((id) => id !== s0 && id !== s1) || owned[2] || 'rooster';
    return [s0, s1, s2];
  }

  public getPlayer3v3Positions(save: PlayerSaveData = saveManager.getData()): GridCoord[] {
    return [
      { row: (save.activeTeam3v3?.slot0?.row || 'front') as GridRow, col: save.activeTeam3v3?.slot0?.col ?? 1 },
      { row: (save.activeTeam3v3?.slot1?.row || 'mid') as GridRow, col: save.activeTeam3v3?.slot1?.col ?? 1 },
      { row: (save.activeTeam3v3?.slot2?.row || 'back') as GridRow, col: save.activeTeam3v3?.slot2?.col ?? 1 },
    ];
  }

  /** ดึงผังทีม 3v3 แยกตามตำแหน่ง หน้า / กลาง / หลัง สำหรับหน้าจัดทีม PvP */
  public getPlayer3v3Formation(save: PlayerSaveData = saveManager.getData()): {
    front: string;
    mid: string;
    back: string;
  } {
    const t3 = save.activeTeam3v3;
    const rawSlots = [t3?.slot0, t3?.slot1, t3?.slot2].filter(
      (s): s is { heroId: string; row: GridRow; col: number } => Boolean(s?.heroId && save.ownedHeroes?.[s.heroId])
    );

    const assigned: { front: string; mid: string; back: string } = { front: '', mid: '', back: '' };
    const leftovers: string[] = [];

    for (const s of rawSlots) {
      if (s.row === 'front' && !assigned.front) assigned.front = s.heroId;
      else if (s.row === 'mid' && !assigned.mid) assigned.mid = s.heroId;
      else if (s.row === 'back' && !assigned.back) assigned.back = s.heroId;
      else leftovers.push(s.heroId);
    }

    const fallbackIds = this.getPlayer3v3SquadIds(save).filter((id) => Boolean(save.ownedHeroes?.[id]));
    const pool = [...leftovers, ...fallbackIds].filter(
      (id) => id && id !== assigned.front && id !== assigned.mid && id !== assigned.back
    );
    const takeNext = (): string => pool.shift() || '';

    if (!assigned.front) assigned.front = takeNext();
    if (!assigned.mid) assigned.mid = takeNext();
    if (!assigned.back) assigned.back = takeNext();
    return assigned;
  }

  /** บันทึกทีม 3v3 ตามตำแหน่ง หน้า / กลาง / หลัง ลงเซฟจริง */
  public savePlayer3v3Formation(formation: {
    front: string;
    mid: string;
    back: string;
  }): { success: boolean; error?: string } {
    if (!formation.front || !formation.mid || !formation.back) {
      return { success: false, error: 'กรุณาเลือกสัตว์เลี้ยงให้ครบทั้ง 3 ตำแหน่ง (หน้า / กลาง / หลัง)' };
    }
    return saveManager.setActiveTeam3v3(
      { heroId: formation.front, row: 'front', col: 1 },
      { heroId: formation.mid, row: 'mid', col: 1 },
      { heroId: formation.back, row: 'back', col: 1 }
    );
  }

  /** จัดทีม 3v3 อัตโนมัติตามบทบาท (หน้า: Tank/Striker, กลาง: Striker/Assassin/Controller, หลัง: Supporter/Controller/Assassin) */
  public autoRecommend3v3Formation(
    mode: PvpMode = 'ranked',
    save: PlayerSaveData = saveManager.getData()
  ): { front: string; mid: string; back: string } {
    const cup = mode === 'theme_cup' ? this.getActiveThemeCup() : null;
    const rarityScore: Record<string, number> = { SS: 4, S: 3, A: 2, B: 1 };
    const candidates = Object.keys(save.ownedHeroes || {})
      .map((id) => {
        const meta = HERO_BY_ID.get(id);
        const owned = save.ownedHeroes[id];
        if (!meta || !owned) return null;
        if (cup?.banRaritySS && meta.rarity === 'SS') return null;
        const cupBonus = cup?.bonusElements?.includes(meta.element) ? 250 : 0;
        const power =
          mode === 'theme_cup'
            ? (rarityScore[meta.rarity] || 1) * 100 + cupBonus
            : owned.level * 15 + owned.stars * 45 + (rarityScore[meta.rarity] || 1) * 60 + cupBonus;
        return { id, role: meta.role, power };
      })
      .filter((x): x is { id: string; role: string; power: number } => Boolean(x))
      .sort((a, b) => b.power - a.power);

    const used = new Set<string>();
    const pick = (preferredRoles: string[]): string => {
      const found =
        candidates.find((c) => !used.has(c.id) && preferredRoles.includes(c.role)) ||
        candidates.find((c) => !used.has(c.id));
      if (!found) return '';
      used.add(found.id);
      return found.id;
    };

    const front = pick(['Tank', 'Striker']);
    const back = pick(['Supporter', 'Controller', 'Assassin']);
    const mid = pick(['Striker', 'Assassin', 'Controller', 'Supporter', 'Tank']);
    return { front, mid, back };
  }

  public getPlayerEstimatedBp(mode: PvpMode = 'ranked', save: PlayerSaveData = saveManager.getData()): number {
    const ids = this.getPlayer3v3SquadIds(save);
    return ids.reduce((sum, id) => {
      if (mode === 'theme_cup') {
        return sum + estimateHeroBp(id, 40, 3, null);
      }
      const h = save.ownedHeroes[id];
      const lv = h?.level || 1;
      const st = h?.stars || 1;
      const acc = compressPvpAccessoryStats(computeHeroEquippedAccessoryStats(id, save));
      return sum + estimateHeroBp(id, lv, st, acc);
    }, 0);
  }

  public ensureProgress(now: Date = new Date()): PvpProgressData {
    const save = saveManager.getData();
    const dailyKey = getDailyResetKey(now);
    const weeklyKey = getWeeklyResetKey(now);

    if (!save.pvpProgress) {
      save.pvpProgress = {
        trophies: 1000,
        peakTrophies: 1000,
        wins: 0,
        losses: 0,
        winStreak: 0,
        dailyKey,
        weeklyKey,
        ticketsLeft: PVP_DAILY_FREE_TICKETS,
        ticketsBoughtToday: 0,
        refreshesUsedToday: 0,
        opponents: [],
        claimedTierRewards: ['bronze'],
        weeklyShopPurchased: {},
      };
    }

    const prog = save.pvpProgress;
    let dirty = false;

    if (!prog.playerId) {
      prog.playerId = generateSafeRandomToken('anm_', 16);
      dirty = true;
    }
    if (!prog.editToken) {
      prog.editToken = generateSafeRandomToken('tok_', 24);
      dirty = true;
    }

    if (prog.dailyKey !== dailyKey) {
      prog.dailyKey = dailyKey;
      prog.ticketsLeft = Math.max(prog.ticketsLeft || 0, PVP_DAILY_FREE_TICKETS);
      prog.ticketsBoughtToday = 0;
      prog.refreshesUsedToday = 0;
      prog.defenseMedalsClaimedToday = 0;
      dirty = true;
    }

    if (prog.weeklyKey !== weeklyKey) {
      // ซีซันรายสัปดาห์ใหม่: ถอยแต้มลงเบาๆ 1 ขั้นย่อย (ไม่ต่ำกว่า 1000) และรีเซ็ตร้านค้าเกียรติยศ
      prog.weeklyKey = weeklyKey;
      prog.trophies = Math.max(1000, prog.trophies - 100);
      prog.weeklyShopPurchased = {};
      dirty = true;
    }

    if (!Array.isArray(prog.opponents) || prog.opponents.length < 3) {
      prog.opponents = this.generateOpponents(save, prog.trophies);
      dirty = true;
    }

    if (dirty) saveManager.save();
    return prog;
  }

  public generateOpponents(save: PlayerSaveData, playerTrophies: number): PvpOpponentRecord[] {
    const squadIds = this.getPlayer3v3SquadIds(save);
    const avgLv = Math.max(
      8,
      Math.round(squadIds.reduce((s, id) => s + (save.ownedHeroes[id]?.level || 10), 0) / 3)
    );
    const avgStar = Math.max(
      1,
      Math.round(squadIds.reduce((s, id) => s + (save.ownedHeroes[id]?.stars || 1), 0) / 3)
    );

    const tiers: Array<{ diff: 'easy' | 'even' | 'hard'; lvOffset: number; trophyOffset: number; wandLv: number }> = [
      { diff: 'easy', lvOffset: -2, trophyOffset: -45, wandLv: 1 },
      { diff: 'even', lvOffset: 0, trophyOffset: 10, wandLv: 2 },
      { diff: 'hard', lvOffset: 3, trophyOffset: 65, wandLv: 3 },
    ];

    const usedNames = new Set<string>();
    return tiers.map((t, idx) => {
      const theme = RIVAL_THEMES[Math.floor(Math.random() * RIVAL_THEMES.length)];
      let name = RIVAL_NAMES[Math.floor(Math.random() * RIVAL_NAMES.length)];
      while (usedNames.has(name)) {
        name = RIVAL_NAMES[Math.floor(Math.random() * RIVAL_NAMES.length)];
      }
      usedNames.add(name);
      const title = RIVAL_TITLES[Math.floor(Math.random() * RIVAL_TITLES.length)];

      const pool = ALL_HERO_META.filter((h) => theme.preferredElements.includes(h.element));
      const fallbackPool = ALL_HERO_META;
      const chosen: string[] = [];
      const pickOne = (preferredRole?: string) => {
        const candidates = (pool.length >= 3 ? pool : fallbackPool).filter(
          (h) => !chosen.includes(h.id) && (!preferredRole || h.role === preferredRole)
        );
        const list = candidates.length > 0 ? candidates : fallbackPool.filter((h) => !chosen.includes(h.id));
        const picked = list[Math.floor(Math.random() * list.length)] || fallbackPool[0];
        chosen.push(picked.id);
      };
      pickOne('Tank');
      pickOne();
      pickOne();

      const baseLv = Math.max(5, Math.min(50, avgLv + t.lvOffset));
      const levels: [number, number, number] = [baseLv, Math.max(5, baseLv - (idx === 0 ? 1 : 0)), baseLv];
      const starVal = Math.max(1, Math.min(5, avgStar + (t.diff === 'hard' ? 1 : 0)));
      const stars: [number, number, number] = [starVal, starVal, Math.max(1, starVal - (t.diff === 'easy' ? 1 : 0))];
      const estimatedBp =
        estimateHeroBp(chosen[0], levels[0], stars[0]) +
        estimateHeroBp(chosen[1], levels[1], stars[1]) +
        estimateHeroBp(chosen[2], levels[2], stars[2]);

      return {
        id: `rival_${Date.now()}_${idx}_${Math.floor(Math.random() * 999)}`,
        name,
        title,
        tierDifficulty: t.diff,
        themeName: theme.name,
        trophies: Math.max(950, playerTrophies + t.trophyOffset),
        heroIds: [chosen[0], chosen[1], chosen[2]],
        levels,
        stars,
        positions: [
          { row: 'front', col: 1 },
          { row: 'mid', col: 0 },
          { row: 'back', col: 2 },
        ],
        wandId: theme.preferredWand,
        wandLevel: t.wandLv,
        estimatedBp,
        defeated: false,
      };
    });
  }

  public refreshOpponents(): { success: boolean; message: string } {
    const prog = this.ensureProgress();
    const isFree = prog.refreshesUsedToday < PVP_DAILY_FREE_REFRESHES;
    if (!isFree) {
      if (!saveManager.consumeResources({ gold: PVP_GOLD_REFRESH_COST })) {
        return { success: false, message: `ทองไม่พอสำหรับสุ่มคู่แข่งใหม่ (ต้องการ ${PVP_GOLD_REFRESH_COST} Gold)` };
      }
    }
    prog.refreshesUsedToday += 1;
    prog.opponents = this.generateOpponents(saveManager.getData(), prog.trophies);
    saveManager.save();
    return {
      success: true,
      message: isFree
        ? `🔄 สุ่มรายชื่อคู่แข่งใหม่ฟรีแล้ว (เหลือฟรี ${Math.max(0, PVP_DAILY_FREE_REFRESHES - prog.refreshesUsedToday)} ครั้ง)`
        : `🔄 ใช้ ${PVP_GOLD_REFRESH_COST} Gold สุ่มรายชื่อคู่แข่งใหม่เรียบร้อย!`,
    };
  }

  public isOnlineRegistryReady(): boolean {
    return isOnlinePvpConfigured();
  }

  /** สร้างข้อมูลทีมตั้งรับปัจจุบันของผู้เล่นสำหรับลงทะเบียนออนไลน์ */
  private buildMyDefenseSquadPayload(save: PlayerSaveData): OnlinePvpSquadPayload {
    const formation = this.getPlayer3v3Formation(save);
    const heroIds: [string, string, string] = [
      formation.front || this.getPlayer3v3SquadIds(save)[0],
      formation.mid || this.getPlayer3v3SquadIds(save)[1],
      formation.back || this.getPlayer3v3SquadIds(save)[2],
    ];
    const levels = heroIds.map((id) => Math.max(1, save.ownedHeroes[id]?.level || 1)) as [number, number, number];
    const stars = heroIds.map((id) => Math.max(1, save.ownedHeroes[id]?.stars || 1)) as [number, number, number];
    const customSkills = heroIds.map((id) => [...(save.ownedHeroes[id]?.customSkills || [])].slice(0, 4)) as [
      string[],
      string[],
      string[],
    ];
    const eqWand = wandManager.getEquippedWand(save);
    const rank = this.getRankTier(this.ensureProgress().trophies);
    return {
      heroIds,
      levels,
      stars,
      positions: [
        { row: 'front', col: 1 },
        { row: 'mid', col: 1 },
        { row: 'back', col: 1 },
      ],
      customSkills,
      wandId: eqWand?.wandId || 'harmony_conductor',
      wandLevel: eqWand?.level || 1,
      themeName: `${rank.icon} ทีมตั้งรับ ${rank.name}`,
    };
  }

  /** ลงทะเบียนหรืออัปเดตทีมตั้งรับ 3v3 ของผู้เล่นเข้าลานประลองออนไลน์ */
  public async registerDefenseSquad(rawName?: string): Promise<{
    success: boolean;
    onlineSynced: boolean;
    message: string;
  }> {
    const save = saveManager.getData();
    const prog = this.ensureProgress();
    const formation = this.getPlayer3v3Formation(save);
    if (!formation.front || !formation.mid || !formation.back) {
      return {
        success: false,
        onlineSynced: false,
        message: 'กรุณาจัดสัตว์เลี้ยงในทีม 3v3 ให้ครบทั้ง 3 ตำแหน่ง (หน้า • กลาง • หลัง) ก่อนลงทะเบียน',
      };
    }

    const cleanName = (rawName ?? prog.registeredName ?? save.playerName ?? 'ผู้อัญเชิญ')
      .trim()
      .slice(0, 28);
    if (cleanName.length < 2) {
      return { success: false, onlineSynced: false, message: 'ชื่อผู้อัญเชิญต้องมีอย่างน้อย 2 ตัวอักษร' };
    }

    const squad = this.buildMyDefenseSquadPayload(save);
    const bp = this.getPlayerEstimatedBp('ranked', save);
    const rank = this.getRankTier(prog.trophies);
    const title = `${rank.icon} ${rank.name}`;

    // บันทึกสถานะลงทะเบียนในเครื่องทันที
    save.playerName = cleanName;
    prog.registeredName = cleanName;
    prog.registeredAt = Date.now();
    prog.registeredBp = bp;
    prog.registeredHeroIds = [...squad.heroIds];
    saveManager.save();

    const remote = await upsertOnlinePvpRegistration({
      playerId: prog.playerId!,
      editToken: prog.editToken!,
      playerName: cleanName,
      title,
      trophies: prog.trophies,
      estimatedBp: bp,
      squad,
    });

    if (remote.ok) {
      return {
        success: true,
        onlineSynced: true,
        message: `🌐 ลงทะเบียนทีมตั้งรับ "${cleanName}" (BP ~${bp.toLocaleString()}) ขึ้นลานประลองออนไลน์สำเร็จ!`,
      };
    }

    if (remote.offline) {
      return {
        success: true,
        onlineSynced: false,
        message: `📋 บันทึกทีมตั้งรับ "${cleanName}" ในเครื่องแล้ว (รอเชื่อมต่อ Supabase เพื่อเผยแพร่ออนไลน์)`,
      };
    }

    return {
      success: false,
      onlineSynced: false,
      message: `บันทึกในเครื่องแล้ว แต่อัปโหลดออนไลน์ไม่สำเร็จ: ${remote.error || 'โปรดลองอีกครั้ง'}`,
    };
  }

  /** สุ่มจับคู่คู่แข่ง 3 ระดับ โดยดึงจากผู้เล่นจริงที่ลงทะเบียนออนไลน์ก่อน และเติมส่วนที่ขาดด้วยทีม Ghost อัตโนมัติ */
  public async refreshOpponentsOnline(consumeQuota = true): Promise<{
    success: boolean;
    realCount: number;
    message: string;
  }> {
    const save = saveManager.getData();
    const prog = this.ensureProgress();

    if (consumeQuota) {
      const isFree = prog.refreshesUsedToday < PVP_DAILY_FREE_REFRESHES;
      if (!isFree && !saveManager.consumeResources({ gold: PVP_GOLD_REFRESH_COST })) {
        return { success: false, realCount: 0, message: `ทองไม่พอสำหรับสุ่มคู่แข่ง (ต้องการ ${PVP_GOLD_REFRESH_COST} Gold)` };
      }
      prog.refreshesUsedToday += 1;
    }

    const fallback = this.generateOpponents(save, prog.trophies);
    let realCount = 0;

    if (isOnlinePvpConfigured()) {
      const validHeroSet = new Set(ALL_HERO_META.map((h) => h.id));
      const validWandSet = new Set(WAND_LIST.map((w) => w.id));
      const myBp = this.getPlayerEstimatedBp('ranked', save);
      const online = await fetchOnlineMatchmakingOpponents({
        myPlayerId: prog.playerId || '',
        myBp,
        validHeroSet,
        validWandSet,
      });

      const merged: PvpOpponentRecord[] = (['easy', 'even', 'hard'] as const).map((tier, idx) => {
        const real = online.opponents[tier];
        if (real) {
          realCount++;
          return real;
        }
        return fallback[idx];
      });
      prog.opponents = merged;
    } else {
      prog.opponents = fallback;
    }

    saveManager.save();

    if (realCount > 0) {
      return {
        success: true,
        realCount,
        message: `🌐 จับคู่สำเร็จ! พบทีมผู้เล่นจริงที่ลงทะเบียนไว้ ${realCount}/3 คู่แข่ง`,
      };
    }
    return {
      success: true,
      realCount: 0,
      message: consumeQuota
        ? `🔄 สุ่มคู่แข่งใหม่เรียบร้อย!${isOnlinePvpConfigured() ? ' (ยังไม่มีผู้เล่นอื่นในช่วงพลังนี้ ใช้ทีมจำลองแทน)' : ''}`
        : '🔄 โหลดรายชื่อคู่แข่งเรียบร้อย',
    };
  }

  /** ดึงอันดับลานประลอง (ออนไลน์จริงหากเชื่อมต่อ หรือแสดงอันดับจำลองรวมทีมผู้เล่นหากออฟไลน์) */
  public async fetchLeaderboardEntries(): Promise<{
    isOnline: boolean;
    entries: PvpOpponentRecord[];
  }> {
    const save = saveManager.getData();
    const prog = this.ensureProgress();
    const validHeroSet = new Set(ALL_HERO_META.map((h) => h.id));
    const validWandSet = new Set(WAND_LIST.map((w) => w.id));

    if (isOnlinePvpConfigured()) {
      const res = await fetchOnlinePvpLeaderboard({ limit: 25, validHeroSet, validWandSet });
      if (res.ok && res.entries.length > 0) {
        return { isOnline: true, entries: res.entries };
      }
    }

    // โหมดออฟไลน์/ยังไม่มีคนลงทะเบียน: แสดงทีมที่ผู้เล่นลงทะเบียนเอง + คู่แข่งจำลองปัจจุบันเรียงตามถ้วย
    const list: PvpOpponentRecord[] = [...prog.opponents];
    if (prog.registeredAt) {
      const sq = this.buildMyDefenseSquadPayload(save);
      const rank = this.getRankTier(prog.trophies);
      list.push({
        id: `me_${prog.playerId}`,
        name: prog.registeredName || save.playerName || 'คุณ',
        title: `${rank.icon} ${rank.name} (ทีมของคุณ)`,
        tierDifficulty: 'even',
        themeName: sq.themeName || 'ทีมตั้งรับของคุณ',
        trophies: prog.trophies,
        heroIds: sq.heroIds,
        levels: sq.levels,
        stars: sq.stars,
        positions: sq.positions,
        customSkills: sq.customSkills,
        wandId: sq.wandId,
        wandLevel: sq.wandLevel,
        estimatedBp: prog.registeredBp || this.getPlayerEstimatedBp('ranked', save),
        isRealPlayer: true,
        remotePlayerId: prog.playerId,
        defenseWins: prog.defenseWinsSynced || 0,
      });
    }
    list.sort((a, b) => b.trophies - a.trophies || b.estimatedBp - a.estimatedBp);
    return { isOnline: false, entries: list };
  }

  /** ซิงก์สถิติทีมตั้งรับออนไลน์และมอบเหรียญโบนัสหากทีมตั้งรับเอาชนะผู้ท้าชิงได้ */
  public async syncDefenseWinRewards(): Promise<{
    synced: boolean;
    newWins: number;
    medalsAwarded: number;
    totalDefenseWins: number;
    totalDefenseLosses: number;
  }> {
    const prog = this.ensureProgress();
    if (!prog.registeredAt || !prog.playerId || !isOnlinePvpConfigured()) {
      return {
        synced: false,
        newWins: 0,
        medalsAwarded: 0,
        totalDefenseWins: prog.defenseWinsSynced || 0,
        totalDefenseLosses: prog.defenseLossesSynced || 0,
      };
    }

    const stats = await fetchMyOnlineDefenseStats(prog.playerId);
    if (!stats?.ok) {
      return {
        synced: false,
        newWins: 0,
        medalsAwarded: 0,
        totalDefenseWins: prog.defenseWinsSynced || 0,
        totalDefenseLosses: prog.defenseLossesSynced || 0,
      };
    }

    const prevClaimed = prog.lastClaimedDefenseWins || 0;
    const newWins = Math.max(0, stats.defenseWins - prevClaimed);
    const claimedToday = prog.defenseMedalsClaimedToday || 0;
    const remainingCap = Math.max(0, PVP_DEFENSE_MEDAL_DAILY_CAP - claimedToday);
    const medalsAwarded = Math.min(remainingCap, newWins * PVP_DEFENSE_MEDAL_PER_WIN);

    prog.defenseWinsSynced = stats.defenseWins;
    prog.defenseLossesSynced = stats.defenseLosses;
    if (newWins > 0) {
      prog.lastClaimedDefenseWins = stats.defenseWins;
      if (medalsAwarded > 0) {
        prog.defenseMedalsClaimedToday = claimedToday + medalsAwarded;
        saveManager.addArenaMedals(medalsAwarded);
      }
    }
    saveManager.save();

    return {
      synced: true,
      newWins,
      medalsAwarded,
      totalDefenseWins: stats.defenseWins,
      totalDefenseLosses: stats.defenseLosses,
    };
  }

  public buyGoldTicket(): { success: boolean; message: string } {
    const prog = this.ensureProgress();
    if (prog.ticketsBoughtToday >= PVP_DAILY_GOLD_TICKET_LIMIT) {
      return { success: false, message: `ซื้อตั๋วประลองครบโควต้าวันนี้แล้ว (${PVP_DAILY_GOLD_TICKET_LIMIT} ใบ/วัน)` };
    }
    if (!saveManager.consumeResources({ gold: PVP_GOLD_TICKET_COST })) {
      return { success: false, message: `ทองไม่พอ (ต้องการ ${PVP_GOLD_TICKET_COST} Gold)` };
    }
    prog.ticketsBoughtToday += 1;
    prog.ticketsLeft += 1;
    saveManager.save();
    return { success: true, message: `🎟️ ซื้อตั๋วประลอง +1 ใบสำเร็จ! (คงเหลือ ${prog.ticketsLeft} ใบ)` };
  }

  public canClaimWeeklyChest(now: Date = new Date()): boolean {
    const prog = this.ensureProgress(now);
    const wk = getWeeklyResetKey(now);
    return prog.claimedWeeklyKey !== wk && (prog.wins + prog.losses > 0 || prog.trophies >= 1000);
  }

  public claimWeeklyChest(now: Date = new Date()): { success: boolean; message: string } {
    const prog = this.ensureProgress(now);
    const wk = getWeeklyResetKey(now);
    if (prog.claimedWeeklyKey === wk) {
      return { success: false, message: 'คุณรับหีบรางวัลประจำสัปดาห์นี้ไปแล้ว' };
    }
    const tier = this.getRankTier(prog.trophies);
    saveManager.addArenaMedals(tier.weeklyMedals);
    saveManager.addCrystals(tier.weeklyCrystals);
    prog.claimedWeeklyKey = wk;
    saveManager.save();
    return {
      success: true,
      message: `🎁 รับหีบแรงก์ ${tier.icon} ${tier.name} สำเร็จ! (+${tier.weeklyMedals} 🏅 เหรียญเกียรติยศ, +${tier.weeklyCrystals} 💎)`,
    };
  }

  public buyShopItem(itemId: string): { success: boolean; message: string } {
    const prog = this.ensureProgress();
    const item = PVP_MEDAL_SHOP_ITEMS.find((x) => x.id === itemId);
    if (!item) return { success: false, message: 'ไม่พบสินค้าที่เลือก' };
    const bought = prog.weeklyShopPurchased[item.id] || 0;
    if (bought >= item.weeklyLimit) {
      return { success: false, message: `แลกสินค้านี้ครบโควต้ารายสัปดาห์แล้ว (${item.weeklyLimit}/${item.weeklyLimit})` };
    }
    if (!saveManager.consumeArenaMedals(item.medalCost)) {
      return { success: false, message: `เหรียญเกียรติยศไม่พอ (ต้องการ ${item.medalCost} 🏅)` };
    }

    switch (item.rewardKind) {
      case 'enhance_protect_ore':
        saveManager.addEnhanceProtectOres(item.quantity);
        break;
      case 'enhance_luck_ore':
        saveManager.addEnhanceLuckOres(item.quantity);
        break;
      case 'conductor_crystal':
        saveManager.addConductorCrystals(item.quantity);
        break;
      case 'wand_core':
        saveManager.addWandCores(item.quantity);
        break;
      case 'cert_nature_deep':
        saveManager.addResearchItem('cert_nature_deep', item.quantity);
        break;
      case 'cert_genetic_potential':
        saveManager.addResearchItem('cert_genetic_potential', item.quantity);
        break;
      case 'omni_shard_b':
        saveManager.addOmniShards('B', item.quantity);
        break;
      case 'omni_shard_a':
        saveManager.addOmniShards('A', item.quantity);
        break;
      case 'tower_key':
        saveManager.addTowerKeys(item.quantity);
        break;
      case 'omni_shard_s':
        saveManager.addOmniShards('S', item.quantity);
        break;
    }

    prog.weeklyShopPurchased[item.id] = bought + 1;
    saveManager.save();
    return { success: true, message: `🏅 แลก [${item.name}] สำเร็จ!` };
  }

  /** สร้างรหัสทีม 3v3 สำหรับแชร์ให้เพื่อนท้าดวลข้ามเครื่อง */
  public exportMyDuelCode(save: PlayerSaveData = saveManager.getData()): string {
    const ids = this.getPlayer3v3SquadIds(save);
    const eqWand = wandManager.getEquippedWand(save);
    const payload = {
      v: 1,
      n: (save.playerName || 'ผู้อัญเชิญ').slice(0, 20),
      t: this.ensureProgress().trophies,
      h: ids,
      l: ids.map((id) => save.ownedHeroes[id]?.level || 1),
      s: ids.map((id) => save.ownedHeroes[id]?.stars || 1),
      w: eqWand?.wandId || 'harmony_conductor',
      wl: eqWand?.level || 1,
    };
    const json = JSON.stringify(payload);
    const encoded = typeof btoa === 'function'
      ? btoa(unescape(encodeURIComponent(json)))
      : Buffer.from(json, 'utf8').toString('base64');
    return `ANM-DUEL-${encoded}`;
  }

  /** แปลงรหัสท้าดวลเพื่อนกลับมาเป็นคู่แข่ง 3v3 */
  public parseFriendDuelCode(rawCode: string): { ok: true; opponent: PvpOpponentRecord } | { ok: false; error: string } {
    const trimmed = (rawCode || '').trim();
    if (!trimmed.startsWith('ANM-DUEL-')) {
      return { ok: false, error: 'รูปแบบรหัสไม่ถูกต้อง (ต้องขึ้นต้นด้วย ANM-DUEL-)' };
    }
    try {
      const b64 = trimmed.slice('ANM-DUEL-'.length);
      const json = typeof atob === 'function'
        ? decodeURIComponent(escape(atob(b64)))
        : Buffer.from(b64, 'base64').toString('utf8');
      const data = JSON.parse(json);
      if (!Array.isArray(data?.h) || data.h.length < 3) {
        return { ok: false, error: 'ข้อมูลทีมในรหัสไม่ครบ 3 ตัว' };
      }
      const heroIds: [string, string, string] = [
        HERO_BY_ID.has(data.h[0]) ? data.h[0] : 'buffalo',
        HERO_BY_ID.has(data.h[1]) ? data.h[1] : 'cat',
        HERO_BY_ID.has(data.h[2]) ? data.h[2] : 'rooster',
      ];
      const levels: [number, number, number] = [
        Math.max(1, Math.min(50, Number(data.l?.[0]) || 20)),
        Math.max(1, Math.min(50, Number(data.l?.[1]) || 20)),
        Math.max(1, Math.min(50, Number(data.l?.[2]) || 20)),
      ];
      const stars: [number, number, number] = [
        Math.max(1, Math.min(5, Number(data.s?.[0]) || 2)),
        Math.max(1, Math.min(5, Number(data.s?.[1]) || 2)),
        Math.max(1, Math.min(5, Number(data.s?.[2]) || 2)),
      ];
      const wandId: WandId = WAND_LIST.some((w) => w.id === data.w) ? data.w : 'harmony_conductor';
      const wandLevel = Math.max(1, Math.min(5, Number(data.wl) || 1));
      const estimatedBp =
        estimateHeroBp(heroIds[0], levels[0], stars[0]) +
        estimateHeroBp(heroIds[1], levels[1], stars[1]) +
        estimateHeroBp(heroIds[2], levels[2], stars[2]);

      return {
        ok: true,
        opponent: {
          id: `friend_${Date.now()}`,
          name: String(data.n || 'เพื่อนนักอัญเชิญ').slice(0, 20),
          title: '🤝 คู่ดวลกระชับมิตร',
          tierDifficulty: 'even',
          themeName: '🤝 ทีมท้าดวลของเพื่อน',
          trophies: Number(data.t) || 1000,
          heroIds,
          levels,
          stars,
          positions: [
            { row: 'front', col: 1 },
            { row: 'mid', col: 0 },
            { row: 'back', col: 2 },
          ],
          wandId,
          wandLevel,
          estimatedBp,
        },
      };
    } catch {
      return { ok: false, error: 'ไม่สามารถถอดรหัสทีมได้ กรุณาตรวจสอบว่ารหัสครบถ้วน' };
    }
  }

  /** เริ่มการต่อสู้ PvP 3v3 (รองรับ Ranked, Theme Cup และ Friend Duel) */
  public startPvpBattle(
    mode: PvpMode,
    opponent: PvpOpponentRecord
  ): { ok: true; session: TeamBattleSession; context: PvpBattleContext } | { ok: false; error: string } {
    const save = saveManager.getData();
    const prog = this.ensureProgress();

    if (mode !== 'friend_duel') {
      if (!this.isUnlocked(save)) {
        return { ok: false, error: 'ต้องผ่านด่านเนื้อเรื่อง 2-3 ก่อนจึงจะปลดล็อกลานประลอง PvP' };
      }
      if (prog.ticketsLeft <= 0) {
        return { ok: false, error: 'ตั๋วประลองหมดแล้ว (ซื้อเพิ่มด้วยทองได้วันละ 2 ใบ หรือรอรีเซ็ต 04:00 น.)' };
      }
    }

    const teamAHeroIds = this.getPlayer3v3SquadIds(save);
    const themeCup = mode === 'theme_cup' ? this.getActiveThemeCup() : undefined;

    // ตรวจสอบกฎ Ban SS ใน Theme Cup
    if (themeCup?.banRaritySS) {
      const banned = teamAHeroIds.find((id) => HERO_BY_ID.get(id)?.rarity === 'SS');
      if (banned) {
        const meta = HERO_BY_ID.get(banned);
        return {
          ok: false,
          error: `⚖️ ถ้วยสมดุลสัปดาห์นี้ห้ามลงสัตว์เกรด SS (กรุณาเปลี่ยน "${meta?.name || banned}" ออกจากทีม 3v3 ก่อน)`,
        };
      }
    }

    if (mode !== 'friend_duel') {
      prog.ticketsLeft = Math.max(0, prog.ticketsLeft - 1);
      saveManager.save();
    }

    const isThemeCup = mode === 'theme_cup';
    const teamALevels = isThemeCup ? [40, 40, 40] : teamAHeroIds.map((id) => save.ownedHeroes[id]?.level || 1);
    const teamAStars = isThemeCup ? [3, 3, 3] : teamAHeroIds.map((id) => save.ownedHeroes[id]?.stars || 1);
    const teamBLevels = isThemeCup ? [40, 40, 40] : [...opponent.levels];
    const teamBStars = isThemeCup ? [3, 3, 3] : [...opponent.stars];
    const accessoryStatsA = isThemeCup
      ? [null, null, null]
      : teamAHeroIds.map((id) => compressPvpAccessoryStats(computeHeroEquippedAccessoryStats(id, save)));

    // ไม้กายสิทธิ์คู่แข่งฝั่ง B (จำกัด 1 ครั้งต่อไฟต์ และแจ้งเตือนเท่านั้น ไม่เปิดเพลงทับซ้อน!)
    const enemyWandScaled = getWandScaledStats(opponent.wandId, opponent.wandLevel);
    const teamBWandState = {
      wandId: opponent.wandId,
      level: opponent.wandLevel,
      usesLeft: 1,
      maxUses: 1,
      activeTurnsLeft: 0,
      cooldownLeft: 0,
      autoCast: true,
      targetElement: opponent.wandId === 'elemental_prism' ? HERO_BY_ID.get(opponent.heroIds[0])?.element || 'fire' : undefined,
    };

    const session = new TeamBattleSession(teamAHeroIds, [...opponent.heroIds], {
      teamAPositions: this.getPlayer3v3Positions(save),
      teamBPositions: opponent.positions.map((p) => ({ row: p.row as GridRow, col: p.col })),
      customSkillsA: teamAHeroIds.map((id) => save.ownedHeroes[id]?.customSkills || []),
      customSkillsB: opponent.customSkills,
      teamALevels,
      teamAStars,
      teamBLevels,
      teamBStars,
      skillLevelsA: save.skillLevels,
      accessoryStatsA,
      teamANatures: teamAHeroIds.map((id) => saveManager.getHeroNature(id)),
      teamANatureLevels: teamAHeroIds.map((id) => saveManager.getHeroNatureLevel(id)),
      teamAAbilityLevels: teamAHeroIds.map((id) => saveManager.getHeroAbilityLevel(id)),
      teamARebirths: teamAHeroIds.map((id) => saveManager.getHeroRebirthCount(id)),
      playerProfileCombatBonuses: isThemeCup ? undefined : playerProfileManager.getCombinedBonuses(),
      // PvP Fair-Play: ไม่ใช้ไอเท็มถือต่อสู้แบบสิ้นเปลือง
      teamAHeldItems: [null, null, null],
      teamAWandState: wandManager.createBattleWandState(save),
      teamBWandState,
      aiIqA: 3,
      aiIqB: 3,
      battleStanceA: saveManager.getBattleStance(),
      enableSkillEffects: true,
      enableAbilities: true,
      enableSameElementBonus: true,
      enableCampaignEnrage: false,
      enablePvpFever: true,
      pvpFeverStartRound: 12,
      pvpBonusElements: themeCup?.bonusElements,
      pvpBonusElementDamageMult: themeCup?.bonusElementDamageMult,
    });

    // บัฟธาตุประจำสัปดาห์ใน Theme Cup ให้ทั้งสองฝั่งอย่างเท่าเทียม
    if (themeCup?.bonusElements?.length) {
      const mult = themeCup.bonusElementDamageMult || 1.2;
      for (const f of [...session.squadA.fighters, ...session.squadB.fighters]) {
        if (themeCup.bonusElements.includes(f.element)) {
          f.baseStats.atk = Math.round(f.baseStats.atk * mult);
        }
      }
    }

    // ป้องกัน unused warning บน enemyWandScaled
    void enemyWandScaled;

    return {
      ok: true,
      session,
      context: { mode, opponent, themeCup },
    };
  }

  /** สรุปผลและมอบรางวัลเมื่อจบแมตช์ PvP */
  public resolvePvpBattle(context: PvpBattleContext, session: TeamBattleSession): PvpBattleResult {
    const prog = this.ensureProgress();
    const victory = session.winner === 'A';
    const rounds = session.round;

    if (context.mode === 'friend_duel') {
      return {
        mode: 'friend_duel',
        victory,
        opponentName: context.opponent.name,
        rounds,
        trophyDelta: 0,
        newTrophies: prog.trophies,
        rankTier: this.getRankTier(prog.trophies),
        rankUpTier: null,
        medalsGained: 0,
        goldGained: 0,
        playerExpGained: 0,
        streakBonus: 0,
        winStreak: prog.winStreak,
      };
    }

    const prevTier = this.getRankTier(prog.trophies);
    let trophyDelta = 0;
    let streakBonus = 0;
    let medalsGained = 10;
    let goldGained = 100;
    let playerExpGained = 12;

    if (victory) {
      prog.wins += 1;
      prog.winStreak += 1;
      const basePts =
        context.opponent.tierDifficulty === 'hard' ? 32 : context.opponent.tierDifficulty === 'even' ? 24 : 18;
      streakBonus = prog.winStreak >= 3 ? 5 : 0;
      trophyDelta = basePts + streakBonus;
      medalsGained =
        context.opponent.tierDifficulty === 'hard' ? 35 : context.opponent.tierDifficulty === 'even' ? 30 : 25;
      goldGained =
        context.opponent.tierDifficulty === 'hard' ? 300 : context.opponent.tierDifficulty === 'even' ? 240 : 180;
      playerExpGained = 25;

      const opp = prog.opponents.find((o) => o.id === context.opponent.id);
      if (opp) opp.defeated = true;
    } else {
      prog.losses += 1;
      prog.winStreak = 0;
      const lossPenalty = context.opponent.tierDifficulty === 'easy' ? 10 : 8;
      // ไม่ตกข้าม Tier หลัก
      const floorTrophies = Math.max(1000, prevTier.minTrophies);
      const nextTrophies = Math.max(floorTrophies, prog.trophies - lossPenalty);
      trophyDelta = nextTrophies - prog.trophies;
    }

    prog.trophies = Math.max(1000, prog.trophies + trophyDelta);
    if (prog.trophies > prog.peakTrophies) prog.peakTrophies = prog.trophies;

    const newTier = this.getRankTier(prog.trophies);
    let rankUpTier: PvpRankTierDef | null = null;
    if (newTier.minTrophies > prevTier.minTrophies && !prog.claimedTierRewards.includes(newTier.id)) {
      prog.claimedTierRewards.push(newTier.id);
      rankUpTier = newTier;
      medalsGained += newTier.firstReachMedals;
      saveManager.addCrystals(newTier.firstReachCrystals);
    }

    saveManager.addArenaMedals(medalsGained);
    saveManager.addGold(goldGained);
    playerProfileManager.addPlayerExp(playerExpGained);

    // รายงานผลการประลองให้ทีมตั้งรับผู้เล่นจริง (เพิ่มสถิติ defense_wins / defense_losses ออนไลน์)
    if (context.opponent.isRealPlayer && context.opponent.remotePlayerId) {
      void reportOnlineDefenseResult(context.opponent.remotePlayerId, victory);
    }

    // หากเอาชนะครบทั้ง 3 คู่แข่งแล้ว รีเฟรชชุดใหม่ให้อัตโนมัติ
    if (prog.opponents.every((o) => o.defeated)) {
      prog.opponents = this.generateOpponents(saveManager.getData(), prog.trophies);
    }

    saveManager.save();

    return {
      mode: context.mode,
      victory,
      opponentName: context.opponent.name,
      rounds,
      trophyDelta,
      newTrophies: prog.trophies,
      rankTier: newTier,
      rankUpTier,
      medalsGained,
      goldGained,
      playerExpGained,
      streakBonus,
      winStreak: prog.winStreak,
    };
  }
}

export const pvpManager = new PvpManager();

