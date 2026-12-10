/**
 * Cloud Save & Email Account Service (Supabase RPC)
 *
 * - รองรับการสมัครสมาชิก, ผูกบัญชี Guest -> Email และเข้าสู่ระบบย้ายเครื่องข้ามอุปกรณ์
 * - ใช้ตาราง public.player_cloud_saves บน Supabase โปรเจกต์เดียวกับระบบ PvP
 * - หากยังไม่ได้ตั้งค่า VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY หรือไม่มีอินเทอร์เน็ต
 *   จะสลับกลับสู่การทำงานแบบ Local Vault ให้อัตโนมัติโดยไม่ทำให้เกมสะดุด
 */

import { authManager } from './auth_manager';
import { saveManager, type PlayerSaveData } from './save_manager';
import { notifyAccountBanned } from './announcement_service';

export interface CloudAuthResponse {
  ok: boolean;
  offline?: boolean;
  accountId?: string;
  email?: string;
  displayName?: string;
  sessionToken?: string;
  saveVersion?: number;
  saveJson?: PlayerSaveData;
  updatedAt?: string;
  code?: string;
  banReason?: string;
  bannedUntil?: string | null;
  error?: string;
}

export interface CloudSaveResponse {
  ok: boolean;
  offline?: boolean;
  saveVersion?: number;
  serverVersion?: number;
  updatedAt?: string;
  code?: string;
  banReason?: string;
  bannedUntil?: string | null;
  error?: string;
}

function getSupabaseConfig(): { url: string; anonKey: string } | null {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const rawUrl = (env?.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const rawKey = (env?.VITE_SUPABASE_ANON_KEY || '').trim();
  if (!rawUrl || !rawKey) return null;
  return { url: rawUrl, anonKey: rawKey };
}

export function isCloudSaveConfigured(): boolean {
  return Boolean(getSupabaseConfig());
}

function buildHeaders(anonKey: string): Record<string, string> {
  const headers: Record<string, string> = {
    apikey: anonKey,
    'Content-Type': 'application/json',
  };
  if (anonKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
}

async function callRpc<T>(
  fnName: string,
  body: Record<string, unknown>,
  opts?: { keepalive?: boolean }
): Promise<{ ok: boolean; offline?: boolean; data?: T; error?: string }> {
  const cfg = getSupabaseConfig();
  if (!cfg) {
    return { ok: false, offline: true, error: 'ยังไม่ได้ตั้งค่าการเชื่อมต่อคลาวด์' };
  }
  try {
    const payload = JSON.stringify(body);
    const useKeepalive = Boolean(opts?.keepalive && payload.length < 60_000);
    const res = await fetch(`${cfg.url}/rest/v1/rpc/${fnName}`, {
      method: 'POST',
      headers: buildHeaders(cfg.anonKey),
      body: payload,
      ...(useKeepalive ? { keepalive: true } : {}),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      return { ok: false, error: txt || `HTTP ${res.status}` };
    }
    const data = (await res.json()) as T;
    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      offline: true,
      error: err instanceof Error ? err.message : 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์คลาวด์ได้',
    };
  }
}

/** ลงทะเบียนบัญชีอีเมลใหม่ หรือผูกบัญชี Guest ปัจจุบันขึ้นคลาวด์พร้อมอัปโหลดเซฟ */
export async function cloudRegisterAccount(params: {
  accountId: string;
  email: string;
  password: string;
  displayName: string;
  saveData: PlayerSaveData;
}): Promise<CloudAuthResponse> {
  const res = await callRpc<Record<string, unknown>>('cloud_register_account', {
    p_account_id: params.accountId,
    p_email: params.email,
    p_password: params.password,
    p_display_name: params.displayName,
    p_save_json: params.saveData,
  });

  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, error: res.error };
  }
  const d = res.data;
  if (!d.ok) {
    return { ok: false, error: String(d.error || 'ไม่สามารถลงทะเบียนบัญชีคลาวด์ได้') };
  }
  return {
    ok: true,
    accountId: String(d.account_id),
    email: String(d.email),
    displayName: String(d.display_name || params.displayName),
    sessionToken: String(d.session_token),
    saveVersion: Number(d.save_version) || 1,
    updatedAt: String(d.updated_at || ''),
  };
}

/** เข้าสู่ระบบบัญชีอีเมลจากเครื่องใดก็ได้ พร้อมรับข้อมูลเซฟล่าสุดจากคลาวด์ */
export async function cloudLoginAccount(params: {
  email: string;
  password: string;
}): Promise<CloudAuthResponse> {
  const res = await callRpc<Record<string, unknown>>('cloud_login_account', {
    p_email: params.email,
    p_password: params.password,
  });

  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, error: res.error };
  }
  const d = res.data;
  if (!d.ok) {
    const code = d.code ? String(d.code) : undefined;
    const banReason = d.ban_reason ? String(d.ban_reason) : undefined;
    const bannedUntil = d.banned_until ? String(d.banned_until) : null;
    if (code === 'ACCOUNT_BANNED') {
      notifyAccountBanned({ reason: banReason, bannedUntil });
    }
    return {
      ok: false,
      code,
      banReason,
      bannedUntil,
      error: String(d.error || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง'),
    };
  }
  return {
    ok: true,
    accountId: String(d.account_id),
    email: String(d.email),
    displayName: String(d.display_name || 'ผู้อัญเชิญ'),
    sessionToken: String(d.session_token),
    saveVersion: Number(d.save_version) || 1,
    saveJson: d.save_json as PlayerSaveData,
    updatedAt: String(d.updated_at || ''),
  };
}

/** บันทึก/อัปเดตรหัสกู้คืน (Recovery Code) ของบัญชีขึ้นคลาวด์ */
export async function cloudSetRecoveryCode(params: {
  accountId: string;
  sessionToken: string;
  recoveryCode: string;
}): Promise<{ ok: boolean; offline?: boolean; error?: string }> {
  const res = await callRpc<Record<string, unknown>>('cloud_set_recovery_code', {
    p_account_id: params.accountId,
    p_session_token: params.sessionToken,
    p_recovery_code: params.recoveryCode,
  });
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, error: res.error };
  }
  if (!res.data.ok) {
    return { ok: false, error: String(res.data.error || 'ไม่สามารถบันทึกรหัสกู้คืนบนคลาวด์ได้') };
  }
  return { ok: true };
}

/** เปลี่ยนรหัสผ่านบัญชีบนคลาวด์เมื่อล็อกอินอยู่ (ตรวจรหัสผ่านเดิม) */
export async function cloudChangePassword(params: {
  accountId: string;
  sessionToken: string;
  oldPassword: string;
  newPassword: string;
}): Promise<{ ok: boolean; offline?: boolean; sessionToken?: string; error?: string }> {
  const res = await callRpc<Record<string, unknown>>('cloud_change_password', {
    p_account_id: params.accountId,
    p_session_token: params.sessionToken,
    p_old_password: params.oldPassword,
    p_new_password: params.newPassword,
  });
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, error: res.error };
  }
  if (!res.data.ok) {
    return { ok: false, error: String(res.data.error || 'ไม่สามารถเปลี่ยนรหัสผ่านได้') };
  }
  return {
    ok: true,
    sessionToken: res.data.session_token ? String(res.data.session_token) : undefined,
  };
}

/** รีเซ็ตรหัสผ่านบนคลาวด์ด้วย อีเมล + รหัสกู้คืน (Recovery Code) */
export async function cloudResetPasswordWithRecovery(params: {
  email: string;
  recoveryCode: string;
  newPassword: string;
}): Promise<{ ok: boolean; offline?: boolean; email?: string; displayName?: string; error?: string }> {
  const res = await callRpc<Record<string, unknown>>('cloud_reset_password_with_recovery', {
    p_email: params.email,
    p_recovery_code: params.recoveryCode,
    p_new_password: params.newPassword,
  });
  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, error: res.error };
  }
  if (!res.data.ok) {
    return { ok: false, error: String(res.data.error || 'ไม่สามารถรีเซ็ตรหัสผ่านได้') };
  }
  return {
    ok: true,
    email: res.data.email ? String(res.data.email) : params.email,
    displayName: res.data.display_name ? String(res.data.display_name) : undefined,
  };
}

/** อัปโหลดความคืบหน้าล่าสุดขึ้นคลาวด์ (ใช้ทั้ง Auto-Sync และปุ่มซิงก์มือ) */
export async function cloudPushSave(params: {
  accountId: string;
  sessionToken: string;
  displayName: string;
  saveData: PlayerSaveData;
  expectedMinVersion?: number;
  keepalive?: boolean;
}): Promise<CloudSaveResponse> {
  const res = await callRpc<Record<string, unknown>>(
    'cloud_save_progress',
    {
      p_account_id: params.accountId,
      p_session_token: params.sessionToken,
      p_display_name: params.displayName,
      p_save_json: params.saveData,
      p_expected_min_version: params.expectedMinVersion ?? 0,
    },
    { keepalive: params.keepalive }
  );

  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, error: res.error };
  }
  const d = res.data;
  if (!d.ok) {
    const code = d.code ? String(d.code) : undefined;
    const banReason = d.ban_reason ? String(d.ban_reason) : undefined;
    const bannedUntil = d.banned_until ? String(d.banned_until) : null;
    if (code === 'ACCOUNT_BANNED') {
      notifyAccountBanned({ accountId: params.accountId, reason: banReason, bannedUntil });
    }
    return {
      ok: false,
      code,
      banReason,
      bannedUntil,
      serverVersion: d.server_version ? Number(d.server_version) : undefined,
      error: String(d.error || 'อัปโหลดเซฟขึ้นคลาวด์ไม่สำเร็จ'),
    };
  }
  return {
    ok: true,
    saveVersion: Number(d.save_version) || 1,
    updatedAt: String(d.updated_at || ''),
  };
}

/** ดึงข้อมูลเซฟล่าสุดจากคลาวด์ลงเครื่องปัจจุบัน */
export async function cloudPullSave(params: {
  accountId: string;
  sessionToken: string;
}): Promise<CloudAuthResponse> {
  const res = await callRpc<Record<string, unknown>>('cloud_load_progress', {
    p_account_id: params.accountId,
    p_session_token: params.sessionToken,
  });

  if (!res.ok || !res.data) {
    return { ok: false, offline: res.offline, error: res.error };
  }
  const d = res.data;
  if (!d.ok) {
    const code = d.code ? String(d.code) : undefined;
    const banReason = d.ban_reason ? String(d.ban_reason) : undefined;
    const bannedUntil = d.banned_until ? String(d.banned_until) : null;
    if (code === 'ACCOUNT_BANNED') {
      notifyAccountBanned({ accountId: params.accountId, reason: banReason, bannedUntil });
    }
    return {
      ok: false,
      code,
      banReason,
      bannedUntil,
      error: String(d.error || 'ดึงข้อมูลเซฟจากคลาวด์ไม่สำเร็จ'),
    };
  }
  return {
    ok: true,
    accountId: String(d.account_id),
    email: String(d.email),
    displayName: String(d.display_name || 'ผู้อัญเชิญ'),
    saveVersion: Number(d.save_version) || 1,
    saveJson: d.save_json as PlayerSaveData,
    updatedAt: String(d.updated_at || ''),
  };
}

/* =========================================================================
   Duplicate Login & Concurrent Session Guard (Cross-Device + Multi-Tab)
   ========================================================================= */

export interface DuplicateLoginState {
  accountId: string;
  email?: string;
  reason: 'remote_device' | 'same_browser_tab';
  message: string;
  detectedAt: number;
}

const SESSION_HEALTH_INTERVAL_MS = 30_000;
const SESSION_HEALTH_MIN_GAP_MS = 10_000;
const TAB_CLAIM_CHANNEL_NAME = 'animalia_active_session_v1';
const TAB_CLAIM_STORAGE_KEY = 'animalia_active_tab_claim_v1';
const CURRENT_TAB_ID = `tab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;

let activeDuplicateLoginState: DuplicateLoginState | null = null;
const duplicateLoginListeners = new Set<(state: DuplicateLoginState | null) => void>();
let sessionHealthInFlight = false;
let lastSessionHealthCheckAt = 0;
let tabClaimChannel: BroadcastChannel | null = null;

function emitDuplicateLoginUpdate(): void {
  const snap = activeDuplicateLoginState;
  for (const fn of duplicateLoginListeners) {
    try {
      fn(snap);
    } catch {
      /* ignore listener errors */
    }
  }
}

export function getDuplicateLoginState(): DuplicateLoginState | null {
  if (!activeDuplicateLoginState) return null;
  const acc = authManager.getCurrentAccount();
  if (acc && activeDuplicateLoginState.accountId && acc.accountId !== activeDuplicateLoginState.accountId) {
    activeDuplicateLoginState = null;
    return null;
  }
  return activeDuplicateLoginState;
}

export function clearDuplicateLoginState(): void {
  if (!activeDuplicateLoginState) return;
  activeDuplicateLoginState = null;
  emitDuplicateLoginUpdate();
}

export function onDuplicateLogin(listener: (state: DuplicateLoginState | null) => void): () => void {
  duplicateLoginListeners.add(listener);
  return () => {
    duplicateLoginListeners.delete(listener);
  };
}

export function notifyDuplicateLogin(params: Omit<DuplicateLoginState, 'detectedAt'>): void {
  cancelPendingCloudAutoSync();
  const prev = activeDuplicateLoginState;
  const next: DuplicateLoginState = {
    accountId: params.accountId,
    email: params.email,
    reason: params.reason,
    message: params.message,
    detectedAt: Date.now(),
  };
  const changed =
    !prev ||
    prev.accountId !== next.accountId ||
    prev.reason !== next.reason ||
    prev.message !== next.message;
  activeDuplicateLoginState = next;
  if (changed) emitDuplicateLoginUpdate();
}

function handleRemoteSessionExpired(
  acc: { accountId: string; email?: string },
  customMessage?: string
): string {
  authManager.updateCloudSyncMeta(acc.accountId, { cloudSessionToken: '' });
  const msg =
    customMessage ||
    'บัญชีนี้ถูกเข้าสู่ระบบจากอุปกรณ์หรือเบราว์เซอร์อื่นแล้ว กรุณาเข้าสู่ระบบใหม่อีกครั้งเพื่อดึงเซฟล่าสุดจากคลาวด์';
  notifyDuplicateLogin({
    accountId: acc.accountId,
    email: acc.email,
    reason: 'remote_device',
    message: msg,
  });
  return msg;
}

function handleIncomingTabClaimPayload(payload: unknown): void {
  if (!payload || typeof payload !== 'object') return;
  const p = payload as { type?: string; tabId?: string; accountId?: string };
  if (p.type !== 'CLAIM_TAB' || !p.tabId || p.tabId === CURRENT_TAB_ID || !p.accountId) return;
  const acc = authManager.getCurrentAccount();
  if (!acc || acc.accountId !== p.accountId) return;
  notifyDuplicateLogin({
    accountId: acc.accountId,
    email: acc.email,
    reason: 'same_browser_tab',
    message:
      'ตรวจพบการเปิดบัญชีนี้ซ้อนในอีกแท็บหนึ่งของเบราว์เซอร์นี้ ระบบจึงหยุดหน้าจอนี้ไว้เพื่อป้องกันเซฟทับกัน',
  });
}

/** ประกาศสิทธิ์การเล่นบัญชีปัจจุบันบนแท็บนี้ (และแจ้งเตือนแท็บเก่าที่เปิดบัญชีเดียวกันให้หยุดทำงาน) */
export function claimActiveTabSession(explicitAccountId?: string): void {
  const accId = explicitAccountId || authManager.getCurrentAccount()?.accountId;
  if (!accId) return;
  clearDuplicateLoginState();
  const payload = {
    type: 'CLAIM_TAB',
    tabId: CURRENT_TAB_ID,
    accountId: accId,
    ts: Date.now(),
  };
  try {
    tabClaimChannel?.postMessage(payload);
  } catch {
    /* ignore */
  }
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(TAB_CLAIM_STORAGE_KEY, JSON.stringify(payload));
    }
  } catch {
    /* ignore */
  }
}

/** ตรวจสอบสถานะเซสชันคลาวด์ว่าถูกเครื่องอื่นเข้าสู่ระบบซ้อนหรือไม่ */
export async function checkCloudSessionHealth(opts?: {
  force?: boolean;
}): Promise<{ ok: boolean; expired?: boolean }> {
  if (!isCloudSaveConfigured()) return { ok: true };
  const acc = authManager.getCurrentAccount();
  if (!acc || acc.type !== 'email' || !acc.cloudSessionToken) return { ok: true };
  if (getDuplicateLoginState()) return { ok: false, expired: true };

  const now = Date.now();
  if (!opts?.force && now - lastSessionHealthCheckAt < SESSION_HEALTH_MIN_GAP_MS) {
    return { ok: true };
  }
  if (sessionHealthInFlight) return { ok: true };

  sessionHealthInFlight = true;
  try {
    const res = await cloudPullSave({
      accountId: acc.accountId,
      sessionToken: acc.cloudSessionToken,
    });
    lastSessionHealthCheckAt = Date.now();
    if (!res.ok && res.code === 'SESSION_EXPIRED') {
      handleRemoteSessionExpired(acc);
      return { ok: false, expired: true };
    }
    if (res.ok && res.saveJson && !cloudAutoSyncInFlight && !cloudAutoSyncDirty) {
      const localSave = saveManager.getData();
      const remoteVer = res.saveVersion ?? 1;
      const localVer = acc.cloudSaveVersion ?? 0;
      const remoteTs = Number(res.saveJson.lastSavedAt || 0);
      const localTs = Number(localSave.lastSavedAt || 0);
      if (remoteVer > localVer || remoteTs > localTs) {
        runWithSuppressedCloudAutoSync(() => {
          saveManager.importAccountSaveData(acc.accountId, res.saveJson!, res.displayName || acc.displayName);
          authManager.updateCloudSyncMeta(acc.accountId, {
            cloudSynced: true,
            cloudSaveVersion: remoteVer,
            lastCloudSyncAt: Date.now(),
          });
        });
        syncMilestoneSnapshot(acc.accountId, saveManager.getData());
        emitCloudSavePulled({
          version: remoteVer,
          message: `☁️ ซิงก์เซฟล่าสุดจากคลาวด์ (v${remoteVer}) เรียบร้อยแล้ว!`,
        });
      }
    }
    return { ok: true };
  } finally {
    sessionHealthInFlight = false;
  }
}

/* =========================================================================
   Cloud Save Auto-Sync Coordinator (Immediate Milestone + Fast Debounce + Dirty Queue)
   ========================================================================= */

const AUTO_SYNC_DEBOUNCE_MS = 800;
const AUTO_SYNC_MAX_RETRIES = 3;

let cloudAutoSyncTimer: ReturnType<typeof setTimeout> | null = null;
let cloudAutoSyncRetryTimer: ReturnType<typeof setTimeout> | null = null;
let cloudAutoSyncRetryCount = 0;
let cloudAutoSyncInFlight = false;
let cloudAutoSyncDirty = false;
let cloudAutoSyncInitialized = false;
let suppressNextAutoSync = false;
let startupCloudSyncInFlight: Promise<{ ok: boolean; updated?: boolean; code?: string; message?: string }> | null =
  null;
let lastMilestoneSnapshot: {
  accountId: string;
  heroCount: number;
  stageCount: number;
  playerLevel: number;
} | null = null;

const cloudPullListeners = new Set<(info: { version: number; message: string }) => void>();

export function onCloudSavePulled(listener: (info: { version: number; message: string }) => void): () => void {
  cloudPullListeners.add(listener);
  return () => {
    cloudPullListeners.delete(listener);
  };
}

function emitCloudSavePulled(info: { version: number; message: string }): void {
  for (const fn of cloudPullListeners) {
    try {
      fn(info);
    } catch {
      /* ignore listener errors */
    }
  }
}

function computeMilestoneSnapshot(accountId: string, data: PlayerSaveData) {
  return {
    accountId,
    heroCount: Object.keys(data.ownedHeroes || {}).length,
    stageCount: Object.keys(data.clearedStages || {}).length,
    playerLevel: Number(data.playerLevel || 1),
  };
}

function syncMilestoneSnapshot(accountId: string, data: PlayerSaveData): void {
  lastMilestoneSnapshot = computeMilestoneSnapshot(accountId, data);
}

function isMajorMilestoneGain(accountId: string, data: PlayerSaveData): boolean {
  const next = computeMilestoneSnapshot(accountId, data);
  const prev = lastMilestoneSnapshot;
  lastMilestoneSnapshot = next;
  if (!prev || prev.accountId !== accountId) {
    return false;
  }
  return (
    next.heroCount > prev.heroCount ||
    next.stageCount > prev.stageCount ||
    next.playerLevel > prev.playerLevel
  );
}

function clearRetryTimer(): void {
  if (cloudAutoSyncRetryTimer) {
    clearTimeout(cloudAutoSyncRetryTimer);
    cloudAutoSyncRetryTimer = null;
  }
}

function scheduleAutoSyncRetry(): void {
  if (cloudAutoSyncRetryCount >= AUTO_SYNC_MAX_RETRIES) return;
  clearRetryTimer();
  const delayMs = 3000 * Math.pow(2, cloudAutoSyncRetryCount);
  cloudAutoSyncRetryCount += 1;
  cloudAutoSyncRetryTimer = setTimeout(() => {
    cloudAutoSyncRetryTimer = null;
    if (cloudAutoSyncDirty && !cloudAutoSyncInFlight && !getDuplicateLoginState()) {
      void syncCurrentAccountToCloudNow();
    }
  }, delayMs);
}

/** ยกเลิกตัวนับ Auto-Sync ที่ค้างอยู่ (เช่น ก่อนสลับบัญชีหรือดึงเซฟจากคลาวด์) */
export function cancelPendingCloudAutoSync(): void {
  if (cloudAutoSyncTimer) {
    clearTimeout(cloudAutoSyncTimer);
    cloudAutoSyncTimer = null;
  }
  clearRetryTimer();
  cloudAutoSyncRetryCount = 0;
  cloudAutoSyncDirty = false;
}

/** รันงานนำเข้าเซฟโดยไม่กระตุ้น Auto-Sync ย้อนกลับขึ้นคลาวด์ทันที */
export function runWithSuppressedCloudAutoSync<T>(fn: () => T): T {
  cancelPendingCloudAutoSync();
  suppressNextAutoSync = true;
  try {
    return fn();
  } finally {
    suppressNextAutoSync = false;
  }
}

/** ซิงก์เซฟบัญชีอีเมลปัจจุบันขึ้นคลาวด์ทันที (ใช้ได้ทั้ง Auto-Sync และปุ่มกดเอง) */
export async function syncCurrentAccountToCloudNow(opts?: {
  forceIgnoreVersion?: boolean;
  keepalive?: boolean;
}): Promise<{ ok: boolean; offline?: boolean; queued?: boolean; code?: string; message: string }> {
  if (!isCloudSaveConfigured()) {
    return { ok: false, offline: true, message: 'ยังไม่ได้ตั้งค่าการเชื่อมต่อคลาวด์ (Supabase)' };
  }
  const acc = authManager.getCurrentAccount();
  if (!acc || acc.type !== 'email' || !acc.cloudSessionToken) {
    return {
      ok: false,
      code: 'NOT_CLOUD_SESSION',
      message: 'บัญชีนี้ยังไม่ได้ยืนยันเซสชันคลาวด์ กรุณาเข้าสู่ระบบด้วยอีเมลใหม่อีกครั้ง',
    };
  }
  const dup = getDuplicateLoginState();
  if (dup && dup.accountId === acc.accountId) {
    return {
      ok: false,
      code: 'DUPLICATE_LOGIN',
      message: dup.message,
    };
  }

  // หากกำลังซิงก์คลาวด์ตอนเปิดเกมอยู่ ให้รอจนดึงเซฟเสร็จก่อนเพื่อไม่ให้เซฟเก่าในเครื่องไปทับคลาวด์
  if (startupCloudSyncInFlight && !opts?.forceIgnoreVersion && !opts?.keepalive) {
    cloudAutoSyncDirty = true;
    await startupCloudSyncInFlight.catch(() => undefined);
    // หาก startup pull นำเข้าเซฟคลาวด์ใหม่กว่าแล้ว cancelPendingCloudAutoSync จะล้าง dirty ให้เอง
    if (!cloudAutoSyncDirty) {
      return { ok: true, message: '☁️ ซิงก์เซฟล่าสุดจากคลาวด์เรียบร้อยแล้ว!' };
    }
  }

  // หากมีการซิงก์ค้างอยู่ อย่าทิ้งเซฟใหม่! ตั้งธง dirty ไว้เพื่อให้ยิงซ้ำทันทีเมื่อรอบนี้จบ
  if (cloudAutoSyncInFlight) {
    cloudAutoSyncDirty = true;
    return { ok: true, queued: true, message: 'กำลังซิงก์เซฟล่าสุดขึ้นคลาวด์...' };
  }

  if (cloudAutoSyncTimer) {
    clearTimeout(cloudAutoSyncTimer);
    cloudAutoSyncTimer = null;
  }
  clearRetryTimer();
  cloudAutoSyncDirty = false;
  cloudAutoSyncInFlight = true;
  let shouldRetry = false;
  try {
    const freshAcc = authManager.getCurrentAccount();
    if (!freshAcc || freshAcc.accountId !== acc.accountId || !freshAcc.cloudSessionToken) {
      return {
        ok: false,
        code: 'NOT_CLOUD_SESSION',
        message: 'บัญชีนี้ยังไม่ได้ยืนยันเซสชันคลาวด์ กรุณาเข้าสู่ระบบด้วยอีเมลใหม่อีกครั้ง',
      };
    }
    const save = saveManager.getData();
    const res = await cloudPushSave({
      accountId: freshAcc.accountId,
      sessionToken: freshAcc.cloudSessionToken,
      displayName: save.playerName || freshAcc.displayName,
      saveData: save,
      expectedMinVersion: opts?.forceIgnoreVersion ? 0 : freshAcc.cloudSaveVersion || 0,
      keepalive: opts?.keepalive,
    });

    if (res.ok) {
      cloudAutoSyncRetryCount = 0;
      authManager.updateCloudSyncMeta(freshAcc.accountId, {
        cloudSynced: true,
        cloudSaveVersion: res.saveVersion ?? (freshAcc.cloudSaveVersion || 0) + 1,
        lastCloudSyncAt: Date.now(),
      });
      return { ok: true, message: '☁️ บันทึกเซฟขึ้นคลาวด์เรียบร้อยแล้ว!' };
    }

    // หากเกิด VERSION_CONFLICT (เช่น ตัวเลขเวอร์ชันในเครื่องคลาดเคลื่อนจากเซิร์ฟเวอร์)
    // ให้ดึงข้อมูลคลาวด์มาเทียบเวลา lastSavedAt:
    // - ถ้าเซฟในเครื่องใหม่กว่าหรือเท่ากัน -> อัปโหลดทับเวอร์ชันล่าสุดทันที
    // - ถ้าเซฟบนคลาวด์ใหม่กว่า -> นำเข้าเซฟคลาวด์ลงเครื่องจริง ๆ (ไม่ปล่อยค้างเซฟเก่าไว้!)
    if (res.code === 'VERSION_CONFLICT' && !opts?.forceIgnoreVersion) {
      const pulled = await cloudPullSave({
        accountId: freshAcc.accountId,
        sessionToken: freshAcc.cloudSessionToken,
      });
      if (pulled.ok && pulled.saveJson) {
        const localTs = Number(save.lastSavedAt || 0);
        const remoteTs = Number(pulled.saveJson.lastSavedAt || 0);
        const serverVer = pulled.saveVersion ?? res.serverVersion ?? freshAcc.cloudSaveVersion ?? 1;
        if (localTs >= remoteTs) {
          const retry = await cloudPushSave({
            accountId: freshAcc.accountId,
            sessionToken: freshAcc.cloudSessionToken,
            displayName: save.playerName || freshAcc.displayName,
            saveData: save,
            expectedMinVersion: serverVer,
            keepalive: opts?.keepalive,
          });
          if (retry.ok) {
            cloudAutoSyncRetryCount = 0;
            authManager.updateCloudSyncMeta(freshAcc.accountId, {
              cloudSynced: true,
              cloudSaveVersion: retry.saveVersion ?? serverVer + 1,
              lastCloudSyncAt: Date.now(),
            });
            return { ok: true, message: '☁️ บันทึกเซฟขึ้นคลาวด์เรียบร้อยแล้ว!' };
          }
        } else {
          runWithSuppressedCloudAutoSync(() => {
            saveManager.importAccountSaveData(
              freshAcc.accountId,
              pulled.saveJson!,
              pulled.displayName || freshAcc.displayName
            );
            authManager.updateCloudSyncMeta(freshAcc.accountId, {
              cloudSynced: true,
              cloudSaveVersion: serverVer,
              lastCloudSyncAt: Date.now(),
            });
          });
          syncMilestoneSnapshot(freshAcc.accountId, saveManager.getData());
          const pullMsg = `☁️ ซิงก์เซฟล่าสุดจากคลาวด์ (v${serverVer}) เรียบร้อยแล้ว!`;
          emitCloudSavePulled({ version: serverVer, message: pullMsg });
          return { ok: true, message: pullMsg };
        }
      }
    }

    if (res.code === 'SESSION_EXPIRED') {
      handleRemoteSessionExpired(freshAcc);
    } else if (res.offline || (res.code !== 'NOT_FOUND' && res.code !== 'ACCOUNT_BANNED')) {
      cloudAutoSyncDirty = true;
      shouldRetry = true;
    }
    return {
      ok: false,
      offline: res.offline,
      code: res.code,
      message: res.error || 'ไม่สามารถซิงก์เซฟขึ้นคลาวด์ได้',
    };
  } finally {
    cloudAutoSyncInFlight = false;
    if (shouldRetry) {
      scheduleAutoSyncRetry();
    } else if (cloudAutoSyncDirty && !getDuplicateLoginState()) {
      // มีการเซฟใหม่เข้ามาขณะกำลังอัปโหลดรอบก่อน -> ส่งซ้ำทันทีเพื่อไม่ให้เซฟใหม่ตกหล่น
      setTimeout(() => {
        if (cloudAutoSyncDirty && !cloudAutoSyncInFlight && !getDuplicateLoginState()) {
          void syncCurrentAccountToCloudNow();
        }
      }, 0);
    }
  }
}

/** ดึงเซฟล่าสุดจากคลาวด์ลงเครื่องปัจจุบัน */
export async function pullCurrentAccountFromCloudNow(): Promise<{
  ok: boolean;
  code?: string;
  saveVersion?: number;
  message: string;
}> {
  if (!isCloudSaveConfigured()) {
    return { ok: false, message: 'ยังไม่ได้ตั้งค่าการเชื่อมต่อคลาวด์ (Supabase)' };
  }
  const acc = authManager.getCurrentAccount();
  if (!acc || acc.type !== 'email' || !acc.cloudSessionToken) {
    return {
      ok: false,
      code: 'NOT_CLOUD_SESSION',
      message: 'กรุณาเข้าสู่ระบบด้วยอีเมลและรหัสผ่านเพื่อดึงเซฟจากคลาวด์',
    };
  }

  const res = await cloudPullSave({
    accountId: acc.accountId,
    sessionToken: acc.cloudSessionToken,
  });
  if (!res.ok || !res.saveJson) {
    if (res.code === 'SESSION_EXPIRED') {
      handleRemoteSessionExpired(acc);
    }
    return { ok: false, code: res.code, message: res.error || 'ดึงข้อมูลเซฟจากคลาวด์ไม่สำเร็จ' };
  }

  runWithSuppressedCloudAutoSync(() => {
    saveManager.importAccountSaveData(acc.accountId, res.saveJson!, res.displayName || acc.displayName);
    authManager.updateCloudSyncMeta(acc.accountId, {
      cloudSynced: true,
      cloudSaveVersion: res.saveVersion ?? acc.cloudSaveVersion ?? 1,
      lastCloudSyncAt: Date.now(),
    });
  });
  syncMilestoneSnapshot(acc.accountId, saveManager.getData());
  return {
    ok: true,
    saveVersion: res.saveVersion ?? 1,
    message: `📥 ดึงเซฟคลาวด์ล่าสุด (v${res.saveVersion || 1}) เรียบร้อยแล้ว!`,
  };
}

/**
 * ตรวจสอบและดึงเซฟคลาวด์ล่าสุดอัตโนมัติเมื่อเปิดเกมหรือสลับบัญชีบนอุปกรณ์อื่น
 * (ป้องกันปัญหาเปิดเครื่องรองที่เคยล็อกอินค้างไว้แล้วเห็นเซฟเก่าใน localStorage)
 */
export async function syncCloudOnStartupOrSwitch(opts?: {
  onPulled?: (info: { version: number; message: string }) => void;
  onSessionExpired?: (message: string) => void;
}): Promise<{ ok: boolean; updated?: boolean; code?: string; message?: string }> {
  if (!isCloudSaveConfigured()) return { ok: false };
  const acc = authManager.getCurrentAccount();
  if (!acc || acc.type !== 'email' || !acc.cloudSessionToken) {
    return { ok: false, code: 'NOT_CLOUD_SESSION' };
  }

  if (startupCloudSyncInFlight) {
    const existingRes = await startupCloudSyncInFlight;
    if (existingRes.updated && existingRes.message) {
      opts?.onPulled?.({ version: authManager.getCurrentAccount()?.cloudSaveVersion || 1, message: existingRes.message });
    } else if (existingRes.code === 'SESSION_EXPIRED' && existingRes.message) {
      opts?.onSessionExpired?.(existingRes.message);
    }
    return existingRes;
  }

  const runSync = async (): Promise<{ ok: boolean; updated?: boolean; code?: string; message?: string }> => {
    const res = await cloudPullSave({
      accountId: acc.accountId,
      sessionToken: acc.cloudSessionToken!,
    });
    if (!res.ok || !res.saveJson) {
      if (res.code === 'SESSION_EXPIRED') {
        const msg = handleRemoteSessionExpired(
          acc,
          '⚠️ บัญชีนี้ถูกเข้าสู่ระบบจากเครื่องอื่น กรุณาเข้าสู่ระบบด้วยอีเมลใหม่อีกครั้งเพื่อดึงเซฟล่าสุด'
        );
        opts?.onSessionExpired?.(msg);
        return { ok: false, code: 'SESSION_EXPIRED', message: msg };
      }
      return { ok: false, code: res.code, message: res.error };
    }

    const localSave = saveManager.getData();
    const remoteVer = res.saveVersion ?? 1;
    const localVer = acc.cloudSaveVersion ?? 0;
    const remoteTs = Number(res.saveJson.lastSavedAt || 0);
    const localTs = Number(localSave.lastSavedAt || 0);

    if (remoteVer > localVer || remoteTs > localTs) {
      runWithSuppressedCloudAutoSync(() => {
        saveManager.importAccountSaveData(acc.accountId, res.saveJson!, res.displayName || acc.displayName);
        authManager.updateCloudSyncMeta(acc.accountId, {
          cloudSynced: true,
          cloudSaveVersion: remoteVer,
          lastCloudSyncAt: Date.now(),
        });
      });
      syncMilestoneSnapshot(acc.accountId, saveManager.getData());
      const msg = `☁️ ซิงก์เซฟล่าสุดจากคลาวด์ (v${remoteVer}) เรียบร้อยแล้ว!`;
      opts?.onPulled?.({ version: remoteVer, message: msg });
      emitCloudSavePulled({ version: remoteVer, message: msg });
      return { ok: true, updated: true, message: msg };
    }

    authManager.updateCloudSyncMeta(acc.accountId, {
      cloudSynced: true,
      cloudSaveVersion: Math.max(localVer, remoteVer),
      lastCloudSyncAt: Date.now(),
    });
    syncMilestoneSnapshot(acc.accountId, localSave);

    // หากเซฟในเครื่องใหม่กว่าคลาวด์จริง ๆ (เช่น เคยเล่นแบบออฟไลน์แล้วกลับมาออนไลน์) ให้รีบอัปโหลดขึ้นคลาวด์ทันที
    if (localTs > remoteTs + 1000) {
      cloudAutoSyncDirty = true;
      setTimeout(() => {
        if (cloudAutoSyncDirty && !cloudAutoSyncInFlight && !getDuplicateLoginState()) {
          void syncCurrentAccountToCloudNow();
        }
      }, 0);
    }

    return { ok: true, updated: false };
  };

  startupCloudSyncInFlight = runSync().finally(() => {
    startupCloudSyncInFlight = null;
  });
  return startupCloudSyncInFlight;
}

/** รอผลการซิงก์คลาวด์ตอนเปิดเกม (ใช้ก่อนกดเข้าสู่โลกเกมเพื่อดึงเซฟล่าสุดจากคลาวด์ให้เรียบร้อย) */
export async function waitForPendingCloudStartupSync(
  timeoutMs = 3500
): Promise<{ ok: boolean; updated?: boolean; code?: string; message?: string } | null> {
  if (!isCloudSaveConfigured()) return null;
  const acc = authManager.getCurrentAccount();
  if (!acc || acc.type !== 'email' || !acc.cloudSessionToken) return null;

  const pending = startupCloudSyncInFlight || syncCloudOnStartupOrSwitch();
  return Promise.race([
    pending,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
  ]);
}

/** เปิดใช้งาน Auto-Sync อัตโนมัติ (Immediate สำหรับสัตว์เลี้ยง/ด่านใหม่ + Debounce 0.8 วินาที + Retry + Flush เมื่อปิดหน้า) */
export function initCloudAutoSync(): void {
  if (cloudAutoSyncInitialized) return;
  cloudAutoSyncInitialized = true;

  const initialAcc = authManager.getCurrentAccount();
  if (initialAcc) {
    syncMilestoneSnapshot(initialAcc.accountId, saveManager.getData());
  }

  saveManager.onSave((data) => {
    if (suppressNextAutoSync) return;
    if (!isCloudSaveConfigured()) return;
    if (getDuplicateLoginState()) return;
    const acc = authManager.getCurrentAccount();
    if (!acc || acc.type !== 'email' || !acc.cloudSessionToken) return;

    const immediate = isMajorMilestoneGain(acc.accountId, data);
    cloudAutoSyncDirty = true;

    if (cloudAutoSyncTimer) {
      clearTimeout(cloudAutoSyncTimer);
      cloudAutoSyncTimer = null;
    }

    if (immediate) {
      // ได้สัตว์เลี้ยงใหม่ / ผ่านด่านใหม่ / อัปเลเวล -> ซิงก์ขึ้นคลาวด์ทันทีไม่ต้องรอ!
      void syncCurrentAccountToCloudNow();
      return;
    }

    cloudAutoSyncTimer = setTimeout(() => {
      cloudAutoSyncTimer = null;
      void syncCurrentAccountToCloudNow();
    }, AUTO_SYNC_DEBOUNCE_MS);
  });

  const flushOnLeave = () => {
    if (!cloudAutoSyncTimer && !cloudAutoSyncDirty) return;
    if (cloudAutoSyncTimer) {
      clearTimeout(cloudAutoSyncTimer);
      cloudAutoSyncTimer = null;
    }
    if (getDuplicateLoginState()) return;
    void syncCurrentAccountToCloudNow({ keepalive: true });
  };

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      tabClaimChannel = new BroadcastChannel(TAB_CLAIM_CHANNEL_NAME);
      tabClaimChannel.addEventListener('message', (ev) => {
        handleIncomingTabClaimPayload(ev.data);
      });
    } catch {
      tabClaimChannel = null;
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (ev) => {
      if (ev.key !== TAB_CLAIM_STORAGE_KEY || !ev.newValue) return;
      try {
        handleIncomingTabClaimPayload(JSON.parse(ev.newValue));
      } catch {
        /* ignore malformed storage event */
      }
    });
    window.addEventListener('pagehide', flushOnLeave);
    window.addEventListener('online', () => {
      if (cloudAutoSyncDirty && !cloudAutoSyncInFlight && !getDuplicateLoginState()) {
        cloudAutoSyncRetryCount = 0;
        void syncCurrentAccountToCloudNow();
      }
    });
    window.addEventListener('focus', () => {
      void checkCloudSessionHealth();
    });
    window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      void checkCloudSessionHealth();
    }, SESSION_HEALTH_INTERVAL_MS);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushOnLeave();
      } else if (document.visibilityState === 'visible') {
        void checkCloudSessionHealth();
      }
    });
  }

  // ประกาศสิทธิ์แท็บปัจจุบันสำหรับบัญชีที่ใช้งานอยู่ (ป้องกันเปิด 2 แท็บพร้อมกันในเบราว์เซอร์เดียว)
  claimActiveTabSession();
}
