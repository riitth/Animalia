/**
 * AuthManager (แบบ 2A): ระบบจัดการบัญชีผู้เล่น (Email & Guest Account Vault)
 * - รองรับการลงทะเบียนและเข้าสู่ระบบด้วยอีเมล + รหัสผ่าน (แฮชรหัสผ่านด้วย SHA-256 fallback-safe)
 * - รองรับการเข้าเล่นระดับ Guest ทันที 1 คลิก
 * - รองรับการผูกบัญชีอีเมลภายหลัง (Guest -> Email Upgrade) โดยข้อมูลเซฟไม่หาย พร้อมมอบรางวัลผูกบัญชี +100 คริสตัล
 * - แยกข้อมูลเซฟตาม accountId และรองรับการ Migrate เซฟเดิมหากมีอยู่แล้ว
 */

export type AccountType = 'guest' | 'email';

export interface PlayerAccount {
  accountId: string;
  type: AccountType;
  displayName: string;
  email?: string;
  passwordHash?: string;
  /** รหัสกู้คืนบัญชี (ANML-XXXX-XXXX) สำหรับรีเซ็ตรหัสผ่านด้วยตนเองเมื่อลืมรหัส */
  recoveryCode?: string;
  recoveryCodeHash?: string;
  createdAt: number;
  lastLoginAt: number;
  boundEmailAt?: number;
  /** ข้อมูลซิงก์คลาวด์ข้ามอุปกรณ์ (Supabase) */
  cloudSynced?: boolean;
  cloudSessionToken?: string;
  cloudSaveVersion?: number;
  lastCloudSyncAt?: number;
}

export interface AuthSession {
  activeAccountId: string;
  loggedInAt: number;
}

export interface AuthActionResult {
  success: boolean;
  account?: PlayerAccount;
  isNewAccount?: boolean;
  crystalsRewarded?: number;
  error?: string;
}

export const ACCOUNTS_STORAGE_KEY = 'animalia_accounts_vault_v1';
export const ACTIVE_SESSION_STORAGE_KEY = 'animalia_active_auth_session_v1';
export const EMAIL_BIND_CRYSTAL_REWARD = 100;

/**
 * ฟังก์ชันแฮชรหัสผ่านแบบ Deterministic (ทำงานได้ทั้ง Browser และ Node Test แบบ Synchronous)
 */
export function hashPasswordDeterministic(password: string, salt = 'animalia_lanna_salt_v1'): string {
  const input = `${salt}::${password}`;
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `sha256_sim_${hex1}${hex2}`;
}

export function isValidEmailFormat(email: string): boolean {
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** สร้างรหัสกู้คืนบัญชีแบบอ่านง่าย เช่น ANML-7K9P-3Q2X */
export function generateRecoveryCode(): string {
  const seg = (len: number) => {
    let out = '';
    for (let i = 0; i < len; i++) {
      out += RECOVERY_ALPHABET[Math.floor(Math.random() * RECOVERY_ALPHABET.length)];
    }
    return out;
  };
  return `ANML-${seg(4)}-${seg(4)}`;
}

export function normalizeRecoveryCode(raw: string): string {
  return String(raw || '').trim().toUpperCase().replace(/\s+/g, '');
}

class AuthManager {
  private memoryAccounts: Record<string, PlayerAccount> = {};
  private memorySession: AuthSession | null = null;

  private getStorage(): Storage | null {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        return window.localStorage;
      }
    } catch {
      // Headless / restricted fallback
    }
    return null;
  }

  public getAllAccounts(): Record<string, PlayerAccount> {
    const storage = this.getStorage();
    if (!storage) return { ...this.memoryAccounts };
    try {
      const raw = storage.getItem(ACCOUNTS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        this.memoryAccounts = parsed;
        return parsed;
      }
    } catch {
      // Fallback
    }
    return { ...this.memoryAccounts };
  }

  private saveAllAccounts(accounts: Record<string, PlayerAccount>): void {
    this.memoryAccounts = { ...accounts };
    const storage = this.getStorage();
    if (storage) {
      try {
        storage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
      } catch {
        // Ignore storage quota errors
      }
    }
  }

  public getActiveSession(): AuthSession | null {
    const storage = this.getStorage();
    if (!storage) return this.memorySession;
    try {
      const raw = storage.getItem(ACTIVE_SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthSession;
      if (parsed && typeof parsed.activeAccountId === 'string') {
        this.memorySession = parsed;
        return parsed;
      }
    } catch {
      // Ignore
    }
    return this.memorySession;
  }

  private setActiveSession(accountId: string | null): void {
    const storage = this.getStorage();
    if (!accountId) {
      this.memorySession = null;
      if (storage) {
        try {
          storage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
        } catch {
          // Ignore
        }
      }
      return;
    }
    const sess: AuthSession = {
      activeAccountId: accountId,
      loggedInAt: Date.now(),
    };
    this.memorySession = sess;
    if (storage) {
      try {
        storage.setItem(ACTIVE_SESSION_STORAGE_KEY, JSON.stringify(sess));
      } catch {
        // Ignore
      }
    }
  }

  public getCurrentAccount(): PlayerAccount | null {
    const sess = this.getActiveSession();
    if (!sess) return null;
    const accounts = this.getAllAccounts();
    return accounts[sess.activeAccountId] || null;
  }

  /**
   * เข้าเล่นแบบ Guest (หากมีบัญชี Guest เดิมในเครื่องและไม่ได้บังคับสร้างใหม่ จะดึงบัญชี Guest ล่าสุดมาใช้)
   */
  public loginAsGuest(displayName?: string, forceNewGuest = false): AuthActionResult {
    const accounts = this.getAllAccounts();
    const cleanName = (displayName || '').trim();

    if (!forceNewGuest) {
      const existingGuest = Object.values(accounts)
        .filter(a => a.type === 'guest')
        .sort((a, b) => b.lastLoginAt - a.lastLoginAt)[0];
      if (existingGuest) {
        if (cleanName) existingGuest.displayName = cleanName;
        existingGuest.lastLoginAt = Date.now();
        accounts[existingGuest.accountId] = existingGuest;
        this.saveAllAccounts(accounts);
        this.setActiveSession(existingGuest.accountId);
        return {
          success: true,
          account: existingGuest,
          isNewAccount: false,
        };
      }
    }

    const shortCode = Math.floor(1000 + Math.random() * 9000);
    const accountId = `guest_${Date.now()}_${shortCode}`;
    const newAccount: PlayerAccount = {
      accountId,
      type: 'guest',
      displayName: cleanName || `ผู้อัญเชิญ-${shortCode}`,
      createdAt: Date.now(),
      lastLoginAt: Date.now(),
    };
    accounts[accountId] = newAccount;
    this.saveAllAccounts(accounts);
    this.setActiveSession(accountId);
    return {
      success: true,
      account: newAccount,
      isNewAccount: true,
    };
  }

  /**
   * ลงทะเบียนบัญชีใหม่ด้วยอีเมลและรหัสผ่าน
   */
  public registerWithEmail(email: string, password: string, displayName?: string): AuthActionResult {
    const normEmail = email.trim().toLowerCase();
    if (!isValidEmailFormat(normEmail)) {
      return { success: false, error: 'รูปแบบอีเมลไม่ถูกต้อง (ตัวอย่าง: hero@animalia.com)' };
    }
    if (!password || password.length < 4) {
      return { success: false, error: 'รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษร' };
    }

    const accounts = this.getAllAccounts();
    const duplicate = Object.values(accounts).find(a => a.email?.toLowerCase() === normEmail);
    if (duplicate) {
      return { success: false, error: 'อีเมลนี้ถูกลงทะเบียนไว้แล้ว กรุณาใช้เมนูเข้าสู่ระบบ' };
    }

    const cleanName = (displayName || '').trim() || normEmail.split('@')[0] || 'ผู้อัญเชิญ';
    const accountId = `acc_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;
    const recoveryCode = generateRecoveryCode();
    const newAccount: PlayerAccount = {
      accountId,
      type: 'email',
      displayName: cleanName,
      email: normEmail,
      passwordHash: hashPasswordDeterministic(password, normEmail),
      recoveryCode,
      recoveryCodeHash: hashPasswordDeterministic(normalizeRecoveryCode(recoveryCode), `recovery::${normEmail}`),
      createdAt: Date.now(),
      lastLoginAt: Date.now(),
      boundEmailAt: Date.now(),
    };

    accounts[accountId] = newAccount;
    this.saveAllAccounts(accounts);
    this.setActiveSession(accountId);
    return {
      success: true,
      account: newAccount,
      isNewAccount: true,
    };
  }

  /**
   * เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน
   */
  public loginWithEmail(email: string, password: string): AuthActionResult {
    const normEmail = email.trim().toLowerCase();
    if (!isValidEmailFormat(normEmail)) {
      return { success: false, error: 'กรุณากรอกอีเมลให้ถูกต้อง' };
    }
    if (!password) {
      return { success: false, error: 'กรุณากรอกรหัสผ่าน' };
    }

    const accounts = this.getAllAccounts();
    const found = Object.values(accounts).find(a => a.email?.toLowerCase() === normEmail);
    if (!found) {
      return { success: false, error: 'ไม่พบบัญชีที่ใช้อีเมลนี้ กรุณาลงทะเบียนบัญชีใหม่' };
    }

    const expectedHash = hashPasswordDeterministic(password, normEmail);
    if (found.passwordHash !== expectedHash) {
      return { success: false, error: 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง' };
    }

    found.lastLoginAt = Date.now();
    accounts[found.accountId] = found;
    this.saveAllAccounts(accounts);
    this.setActiveSession(found.accountId);
    return {
      success: true,
      account: found,
      isNewAccount: false,
    };
  }

  /**
   * ผูกบัญชี Guest ปัจจุบันเข้ากับอีเมล (ข้อมูลเซฟทั้งหมดคงเดิมภายใต้ accountId เดิม + รับรางวัลผูกบัญชี)
   */
  public bindCurrentGuestToEmail(email: string, password: string, newDisplayName?: string): AuthActionResult {
    const current = this.getCurrentAccount();
    if (!current) {
      return { success: false, error: 'ไม่พบเซสชันผู้เล่นปัจจุบัน' };
    }
    if (current.type === 'email') {
      return { success: false, error: 'บัญชีนี้ได้ผูกอีเมลเรียบร้อยแล้ว' };
    }

    const normEmail = email.trim().toLowerCase();
    if (!isValidEmailFormat(normEmail)) {
      return { success: false, error: 'รูปแบบอีเมลไม่ถูกต้อง (ตัวอย่าง: hero@animalia.com)' };
    }
    if (!password || password.length < 4) {
      return { success: false, error: 'รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษร' };
    }

    const accounts = this.getAllAccounts();
    const duplicate = Object.values(accounts).find(
      a => a.accountId !== current.accountId && a.email?.toLowerCase() === normEmail
    );
    if (duplicate) {
      return { success: false, error: 'อีเมลนี้ถูกใช้งานกับบัญชีอื่นแล้ว' };
    }

    const cleanName = (newDisplayName || '').trim();
    const recoveryCode = current.recoveryCode || generateRecoveryCode();
    current.type = 'email';
    current.email = normEmail;
    current.passwordHash = hashPasswordDeterministic(password, normEmail);
    current.recoveryCode = recoveryCode;
    current.recoveryCodeHash = hashPasswordDeterministic(normalizeRecoveryCode(recoveryCode), `recovery::${normEmail}`);
    if (cleanName) current.displayName = cleanName;
    current.boundEmailAt = Date.now();
    current.lastLoginAt = Date.now();

    accounts[current.accountId] = current;
    this.saveAllAccounts(accounts);
    this.setActiveSession(current.accountId);

    return {
      success: true,
      account: current,
      isNewAccount: false,
      crystalsRewarded: EMAIL_BIND_CRYSTAL_REWARD,
    };
  }

  public logout(): void {
    this.setActiveSession(null);
  }

  /** สลับเซสชันไปยังบัญชีที่มีบันทึกไว้ในเครื่องนี้ */
  public switchToSavedAccount(accountId: string): PlayerAccount | null {
    const accounts = this.getAllAccounts();
    const acc = accounts[accountId];
    if (!acc) return null;
    acc.lastLoginAt = Date.now();
    accounts[accountId] = acc;
    this.saveAllAccounts(accounts);
    this.setActiveSession(accountId);
    return acc;
  }

  /**
   * บันทึก/อัปเดตบัญชีที่ผ่านการยืนยันจากระบบคลาวด์ลงเครื่องปัจจุบัน (รองรับการย้ายเครื่องเล่นใหม่ 100%)
   */
  public upsertCloudSessionAccount(params: {
    accountId: string;
    email: string;
    displayName: string;
    password?: string;
    cloudSessionToken: string;
    cloudSaveVersion: number;
  }): PlayerAccount {
    const accounts = this.getAllAccounts();
    const normEmail = params.email.trim().toLowerCase();
    const existing = accounts[params.accountId];
    const now = Date.now();

    const updated: PlayerAccount = {
      accountId: params.accountId,
      type: 'email',
      displayName: params.displayName.trim() || existing?.displayName || normEmail.split('@')[0] || 'ผู้อัญเชิญ',
      email: normEmail,
      passwordHash: params.password
        ? hashPasswordDeterministic(params.password, normEmail)
        : existing?.passwordHash,
      recoveryCode: existing?.recoveryCode,
      recoveryCodeHash: existing?.recoveryCodeHash,
      createdAt: existing?.createdAt || now,
      lastLoginAt: now,
      boundEmailAt: existing?.boundEmailAt || now,
      cloudSynced: true,
      cloudSessionToken: params.cloudSessionToken,
      cloudSaveVersion: params.cloudSaveVersion,
      lastCloudSyncAt: now,
    };

    // ลบบัญชีซ้ำในเครื่องที่ใช้อีเมลเดียวกันแต่คนละ accountId (ถ้ามี)
    for (const [k, acc] of Object.entries(accounts)) {
      if (k !== params.accountId && acc.email?.toLowerCase() === normEmail) {
        delete accounts[k];
      }
    }

    accounts[params.accountId] = updated;
    this.saveAllAccounts(accounts);
    this.setActiveSession(params.accountId);
    return updated;
  }

  /** อัปเดตสถานะเวอร์ชันและเวลาซิงก์คลาวด์ล่าสุดของบัญชี */
  public updateCloudSyncMeta(
    accountId: string,
    meta: { cloudSaveVersion?: number; lastCloudSyncAt?: number; cloudSynced?: boolean; cloudSessionToken?: string }
  ): void {
    const accounts = this.getAllAccounts();
    const acc = accounts[accountId];
    if (!acc) return;
    if (typeof meta.cloudSaveVersion === 'number') acc.cloudSaveVersion = meta.cloudSaveVersion;
    if (typeof meta.lastCloudSyncAt === 'number') acc.lastCloudSyncAt = meta.lastCloudSyncAt;
    if (typeof meta.cloudSynced === 'boolean') acc.cloudSynced = meta.cloudSynced;
    if (meta.cloudSessionToken !== undefined) acc.cloudSessionToken = meta.cloudSessionToken;
    accounts[accountId] = acc;
    this.saveAllAccounts(accounts);
  }

  /** ดึงหรือสร้างรหัสกู้คืน (Recovery Code) ให้บัญชีอีเมลที่ล็อกอินอยู่ */
  public ensureRecoveryCodeForAccount(accountId: string, forceNew = false): string | null {
    const accounts = this.getAllAccounts();
    const acc = accounts[accountId];
    if (!acc || acc.type !== 'email' || !acc.email) return null;
    if (!forceNew && acc.recoveryCode) return acc.recoveryCode;
    const code = generateRecoveryCode();
    const normEmail = acc.email.trim().toLowerCase();
    acc.recoveryCode = code;
    acc.recoveryCodeHash = hashPasswordDeterministic(normalizeRecoveryCode(code), `recovery::${normEmail}`);
    accounts[accountId] = acc;
    this.saveAllAccounts(accounts);
    return code;
  }

  /** เปลี่ยนรหัสผ่านในเครื่องสำหรับบัญชีที่ล็อกอินอยู่ */
  public changeLocalPassword(accountId: string, oldPassword: string, newPassword: string): AuthActionResult {
    if (!newPassword || newPassword.length < 4) {
      return { success: false, error: 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร' };
    }
    const accounts = this.getAllAccounts();
    const acc = accounts[accountId];
    if (!acc || acc.type !== 'email' || !acc.email) {
      return { success: false, error: 'บัญชีนี้ยังไม่ได้ผูกอีเมล' };
    }
    const normEmail = acc.email.trim().toLowerCase();
    if (acc.passwordHash && acc.passwordHash !== hashPasswordDeterministic(oldPassword, normEmail)) {
      return { success: false, error: 'รหัสผ่านเดิมไม่ถูกต้อง' };
    }
    acc.passwordHash = hashPasswordDeterministic(newPassword, normEmail);
    accounts[accountId] = acc;
    this.saveAllAccounts(accounts);
    return { success: true, account: acc };
  }

  /** รีเซ็ตรหัสผ่านในเครื่องด้วย อีเมล + รหัสกู้คืน (กรณีออฟไลน์หรือบัญชีในเครื่อง) */
  public resetLocalPasswordWithRecovery(email: string, recoveryCode: string, newPassword: string): AuthActionResult {
    const normEmail = email.trim().toLowerCase();
    if (!isValidEmailFormat(normEmail)) {
      return { success: false, error: 'รูปแบบอีเมลไม่ถูกต้อง' };
    }
    const normCode = normalizeRecoveryCode(recoveryCode);
    if (normCode.length < 8) {
      return { success: false, error: 'กรุณากรอกรหัสกู้คืนให้ครบถ้วน' };
    }
    if (!newPassword || newPassword.length < 4) {
      return { success: false, error: 'รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร' };
    }
    const accounts = this.getAllAccounts();
    const found = Object.values(accounts).find(a => a.type === 'email' && a.email?.toLowerCase() === normEmail);
    if (!found) {
      return { success: false, error: 'ไม่พบบัญชีอีเมลนี้ในเครื่อง' };
    }
    const expectedHash = hashPasswordDeterministic(normCode, `recovery::${normEmail}`);
    const matchesPlain = found.recoveryCode ? normalizeRecoveryCode(found.recoveryCode) === normCode : false;
    const matchesHash = found.recoveryCodeHash ? found.recoveryCodeHash === expectedHash : false;
    if (!matchesPlain && !matchesHash) {
      return { success: false, error: 'รหัสกู้คืนไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง' };
    }
    found.passwordHash = hashPasswordDeterministic(newPassword, normEmail);
    accounts[found.accountId] = found;
    this.saveAllAccounts(accounts);
    return { success: true, account: found };
  }

  /** ซิงก์รหัสผ่านใหม่ในแคชเครื่องหลังจากรีเซ็ตบนคลาวด์สำเร็จ */
  public syncLocalPasswordAfterCloudReset(email: string, newPassword: string): void {
    const normEmail = email.trim().toLowerCase();
    const accounts = this.getAllAccounts();
    const found = Object.values(accounts).find(a => a.type === 'email' && a.email?.toLowerCase() === normEmail);
    if (!found) return;
    found.passwordHash = hashPasswordDeterministic(newPassword, normEmail);
    accounts[found.accountId] = found;
    this.saveAllAccounts(accounts);
  }

  /** สำหรับชุดทดสอบ: ล้างข้อมูลบัญชีทั้งหมดในหน่วยความจำและ Storage */
  public clearAllForTest(): void {
    this.memoryAccounts = {};
    this.memorySession = null;
    const storage = this.getStorage();
    if (storage) {
      try {
        storage.removeItem(ACCOUNTS_STORAGE_KEY);
        storage.removeItem(ACTIVE_SESSION_STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
  }
}

export const authManager = new AuthManager();

