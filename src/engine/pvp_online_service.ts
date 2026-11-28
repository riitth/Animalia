/**
 * Online PvP Defense Squad Registry Service (Supabase PostgREST + RPC)
 *
 * - ไม่ต้องติดตั้ง SDK ภายนอก ใช้ native fetch() น้ำหนักเบา ทำงานร่วมกับ Vercel ได้ทันที
 * - หากยังไม่ได้ตั้งค่า VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY หรือออฟไลน์
 *   ระบบจะสลับกลับสู่โหมดออฟไลน์/ทีมจำลอง (Ghost Fallback) ให้อัตโนมัติโดยไม่พัง
 */

import type { PvpOpponentRecord } from './save_manager';
import type { WandId } from './wand_manager';

export interface OnlinePvpSquadPayload {
  heroIds: [string, string, string];
  levels: [number, number, number];
  stars: [number, number, number];
  positions: Array<{ row: 'front' | 'mid' | 'back'; col: number }>;
  customSkills?: [string[], string[], string[]];
  wandId: WandId;
  wandLevel: number;
  themeName?: string;
}

export interface OnlinePvpRegistrationRow {
  player_id: string;
  player_name: string;
  title: string;
  trophies: number;
  estimated_bp: number;
  squad_json: OnlinePvpSquadPayload;
  defense_wins: number;
  defense_losses: number;
  updated_at: string;
}

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const rawUrl = (env?.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const rawKey = (env?.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!rawUrl || !rawKey) return null;
  return { url: rawUrl, anonKey: rawKey };
}

export function isOnlinePvpConfigured(): boolean {
  return Boolean(getSupabaseConfig());
}

function buildHeaders(anonKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: anonKey,
    'Content-Type': 'application/json',
  };
  // ส่ง Authorization Bearer เฉพาะกรณีเป็น JWT anon key แบบเดิม (eyJ...) เพื่อให้รองรับทั้ง anon JWT และ sb_publishable_ รุ่นใหม่
  if (anonKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

function sanitizeRowToOpponent(
  row: OnlinePvpRegistrationRow,
  tierDifficulty: 'easy' | 'even' | 'hard',
  validHeroSet: ReadonlySet<string>,
  validWandSet: ReadonlySet<string>
): PvpOpponentRecord | null {
  const sq = row?.squad_json;
  if (!sq || !Array.isArray(sq.heroIds) || sq.heroIds.length !== 3) return null;
  const heroIds = sq.heroIds.map((h) => String(h || '')) as [string, string, string];
  if (new Set(heroIds).size < 3 || heroIds.some((id) => !validHeroSet.has(id))) return null;

  const levels = [0, 1, 2].map((i) =>
    Math.max(1, Math.min(100, Math.round(Number(sq.levels?.[i]) || 1)))
  ) as [number, number, number];
  const stars = [0, 1, 2].map((i) =>
    Math.max(1, Math.min(5, Math.round(Number(sq.stars?.[i]) || 1)))
  ) as [number, number, number];

  const defaultRows: Array<'front' | 'mid' | 'back'> = ['front', 'mid', 'back'];
  const positions = [0, 1, 2].map((i) => {
    const p = sq.positions?.[i];
    const r = p?.row === 'front' || p?.row === 'mid' || p?.row === 'back' ? p.row : defaultRows[i];
    const c = typeof p?.col === 'number' && p.col >= 0 && p.col <= 2 ? Math.round(p.col) : 1;
    return { row: r, col: c };
  });

  const wandId: WandId = validWandSet.has(String(sq.wandId || ''))
    ? (sq.wandId as WandId)
    : 'harmony_conductor';
  const wandLevel = Math.max(1, Math.min(10, Math.round(Number(sq.wandLevel) || 1)));
  const customSkills =
    Array.isArray(sq.customSkills) && sq.customSkills.length === 3
      ? (sq.customSkills.map((arr) => (Array.isArray(arr) ? arr.slice(0, 4).map(String) : [])) as [
          string[],
          string[],
          string[],
        ])
      : undefined;

  return {
    id: `online_${row.player_id}_${Date.now().toString(36).slice(-4)}`,
    name: String(row.player_name || 'ผู้อัญเชิญปริศนา').slice(0, 28),
    title: String(row.title || '🌐 ผู้เล่นลงทะเบียน').slice(0, 40),
    tierDifficulty,
    themeName: String(sq.themeName || '🌐 ทีมตั้งรับผู้เล่นจริง'),
    trophies: Math.max(1000, Math.round(Number(row.trophies) || 1000)),
    heroIds,
    levels,
    stars,
    positions,
    customSkills,
    wandId,
    wandLevel,
    estimatedBp: Math.max(100, Math.round(Number(row.estimated_bp) || 1000)),
    isRealPlayer: true,
    remotePlayerId: row.player_id,
    defenseWins: Math.max(0, Math.round(Number(row.defense_wins) || 0)),
  };
}

/** ลงทะเบียนหรืออัปเดตทีมตั้งรับ 3v3 ขึ้นฐานข้อมูลออนไลน์ */
export async function upsertOnlinePvpRegistration(params: {
  playerId: string;
  editToken: string;
  playerName: string;
  title: string;
  trophies: number;
  estimatedBp: number;
  squad: OnlinePvpSquadPayload;
}): Promise<{ ok: boolean; offline?: boolean; error?: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, offline: true, error: 'ยังไม่ได้ตั้งค่าฐานข้อมูลออนไลน์ (บันทึกทีมตั้งรับไว้ในเครื่องเรียบร้อย)' };
  }

  try {
    const res = await fetch(`${cfg.url}/rest/v1/rpc/upsert_pvp_registration`, {
      method: 'POST',
      headers: buildHeaders(cfg.anonKey),
      body: JSON.stringify({
        p_player_id: params.playerId,
        p_edit_token: params.editToken,
        p_player_name: params.playerName,
        p_title: params.title,
        p_trophies: Math.round(params.trophies),
        p_estimated_bp: Math.round(params.estimatedBp),
        p_squad_json: params.squad,
      }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      return { ok: false, error: text || `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, offline: true, error: err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' };
  }
}

/** ดึงคู่แข่งจากผู้เล่นจริงที่ลงทะเบียนไว้ แยกตาม 3 ระดับความยาก (สูสี / สมน้ำสมเนื้อ / ท้าทาย) */
export async function fetchOnlineMatchmakingOpponents(params: {
  myPlayerId: string;
  myBp: number;
  validHeroSet: ReadonlySet<string>;
  validWandSet: ReadonlySet<string>;
}): Promise<{
  ok: boolean;
  offline?: boolean;
  opponents: Partial<Record<'easy' | 'even' | 'hard', PvpOpponentRecord>>;
}> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, offline: true, opponents: {} };

  try {
    const url =
      `${cfg.url}/rest/v1/pvp_registrations_public` +
      `?select=player_id,player_name,title,trophies,estimated_bp,squad_json,defense_wins,defense_losses,updated_at` +
      `&player_id=neq.${encodeURIComponent(params.myPlayerId)}` +
      `&order=updated_at.desc&limit=60`;

    const res = await fetch(url, { headers: buildHeaders(cfg.anonKey) });
    if (!res.ok) return { ok: false, opponents: {} };
    const rows = (await res.json()) as OnlinePvpRegistrationRow[];
    if (!Array.isArray(rows) || rows.length === 0) {
      return { ok: true, opponents: {} };
    }

    const baseBp = Math.max(500, params.myBp);
    const usedIds = new Set<string>();
    const pickForRange = (
      tier: 'easy' | 'even' | 'hard',
      minRatio: number,
      maxRatio: number
    ): PvpOpponentRecord | undefined => {
      const inRange = rows.filter((r) => {
        if (usedIds.has(r.player_id)) return false;
        const ratio = (r.estimated_bp || 1000) / baseBp;
        return ratio >= minRatio && ratio <= maxRatio;
      });
      const pool =
        inRange.length > 0
          ? inRange
          : rows
              .filter((r) => !usedIds.has(r.player_id))
              .sort(
                (a, b) =>
                  Math.abs((a.estimated_bp || 1000) / baseBp - (minRatio + maxRatio) / 2) -
                  Math.abs((b.estimated_bp || 1000) / baseBp - (minRatio + maxRatio) / 2)
              )
              .slice(0, 4);

      if (pool.length === 0) return undefined;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      const parsed = sanitizeRowToOpponent(chosen, tier, params.validHeroSet, params.validWandSet);
      if (parsed) usedIds.add(chosen.player_id);
      return parsed || undefined;
    };

    const easy = pickForRange('easy', 0.65, 0.96);
    const even = pickForRange('even', 0.96, 1.14);
    const hard = pickForRange('hard', 1.14, 1.55);

    return { ok: true, opponents: { easy, even, hard } };
  } catch {
    return { ok: false, offline: true, opponents: {} };
  }
}

/** ดึงตารางอันดับ Leaderboard ผู้เล่นที่ลงทะเบียนสูงสุด */
export async function fetchOnlinePvpLeaderboard(params: {
  limit?: number;
  validHeroSet: ReadonlySet<string>;
  validWandSet: ReadonlySet<string>;
}): Promise<{ ok: boolean; offline?: boolean; entries: PvpOpponentRecord[] }> {
  const cfg = getSupabaseConfig();
  if (!cfg) return { ok: false, offline: true, entries: [] };

  try {
    const lim = Math.max(5, Math.min(50, params.limit || 25));
    const url =
      `${cfg.url}/rest/v1/pvp_registrations_public` +
      `?select=player_id,player_name,title,trophies,estimated_bp,squad_json,defense_wins,defense_losses,updated_at` +
      `&order=trophies.desc,estimated_bp.desc&limit=${lim}`;

    const res = await fetch(url, { headers: buildHeaders(cfg.anonKey) });
    if (!res.ok) return { ok: false, entries: [] };
    const rows = (await res.json()) as OnlinePvpRegistrationRow[];
    const entries: PvpOpponentRecord[] = [];
    for (const r of rows) {
      const opp = sanitizeRowToOpponent(r, 'even', params.validHeroSet, params.validWandSet);
      if (opp) entries.push(opp);
    }
    return { ok: true, entries };
  } catch {
    return { ok: false, offline: true, entries: [] };
  }
}

/** ดึงสถิติทีมตั้งรับของเราเอง (เช็กว่ามีคนมาแพ้ทีมเราไปกี่ครั้ง) */
export async function fetchMyOnlineDefenseStats(
  myPlayerId: string
): Promise<{ ok: boolean; defenseWins: number; defenseLosses: number } | null> {
  const cfg = getSupabaseConfig();
  if (!cfg || !myPlayerId) return null;
  try {
    const url =
      `${cfg.url}/rest/v1/pvp_registrations_public` +
      `?select=defense_wins,defense_losses&player_id=eq.${encodeURIComponent(myPlayerId)}&limit=1`;
    const res = await fetch(url, { headers: buildHeaders(cfg.anonKey) });
    if (!res.ok) return null;
    const rows = (await res.json()) as Array<{ defense_wins: number; defense_losses: number }>;
    if (!rows?.[0]) return null;
    return {
      ok: true,
      defenseWins: Math.max(0, Number(rows[0].defense_wins) || 0),
      defenseLosses: Math.max(0, Number(rows[0].defense_losses) || 0),
    };
  } catch {
    return null;
  }
}

/** รายงานผลการประลองกลับไปยังทีมตั้งรับของผู้เล่นคนอื่น (Fire-and-forget) */
export async function reportOnlineDefenseResult(
  targetPlayerId: string,
  challengerWon: boolean
): Promise<void> {
  const cfg = getSupabaseConfig();
  if (!cfg || !targetPlayerId) return;
  try {
    await fetch(`${cfg.url}/rest/v1/rpc/report_pvp_defense_result`, {
      method: 'POST',
      headers: buildHeaders(cfg.anonKey),
      body: JSON.stringify({
        p_target_player_id: targetPlayerId,
        p_challenger_won: challengerWon,
      }),
    });
  } catch {
    // ละเว้นเงียบ ๆ หากเครือข่ายขัดข้อง
  }
}

