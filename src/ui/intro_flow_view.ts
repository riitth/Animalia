/**
 * Intro Flow, Title Screen, Account Auth Modal, Story Prologue Cutscene & Guided Onboarding Coach
 */

import {
  STUDIO_BRAND_CONFIG,
  TITLE_SCREEN_CONFIG,
  INTRO_PROLOGUE_SCENES,
  formatPrologueText,
  type ChapterCutsceneData,
} from '../data/intro_story';
import {
  authManager,
  EMAIL_BIND_CRYSTAL_REWARD,
  type PlayerAccount,
} from '../engine/auth_manager';
import {
  saveManager,
  type OnboardingStateInfo,
} from '../engine/save_manager';
import {
  claimActiveTabSession,
  cloudLoginAccount,
  cloudRegisterAccount,
  cloudSetRecoveryCode,
  cloudResetPasswordWithRecovery,
  isCloudSaveConfigured,
  pullCurrentAccountFromCloudNow,
  runWithSuppressedCloudAutoSync,
  syncCloudOnStartupOrSwitch,
  syncCurrentAccountToCloudNow,
  waitForPendingCloudStartupSync,
} from '../engine/cloud_save_service';
import { audioManager } from '../engine/audio_manager';
import { showToast } from './toast';

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ============================================================================
// 1. STUDIO SPLASH SCREEN (LANNA GAMING)
// ============================================================================

export function renderStudioSplashHtml(): string {
  return `
    <div class="intro-splash-screen" id="intro-splash-root" role="button" tabindex="0" aria-label="แตะเพื่อข้ามฉากเปิดตัวค่ายเกม">
      <div class="splash-ambient-glow"></div>
      <div class="splash-content-card">
        <div class="splash-emblem-ring">
          <span class="splash-emblem-icon">${STUDIO_BRAND_CONFIG.logoIcon}</span>
        </div>
        <div class="splash-presents-label">PRESENTED BY</div>
        <h1 class="splash-studio-title">${escapeHtml(STUDIO_BRAND_CONFIG.studioName)}</h1>
        <div class="splash-studio-sub">${escapeHtml(STUDIO_BRAND_CONFIG.studioNameTh)}</div>
        <div class="splash-studio-tagline">${escapeHtml(STUDIO_BRAND_CONFIG.tagline)}</div>
      </div>
      <div class="splash-skip-hint">แตะหน้าจอเพื่อข้าม ⏭</div>
    </div>
  `;
}

export function bindStudioSplashEvents(
  container: HTMLElement,
  onFinishSplash: () => void
): () => void {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    window.clearTimeout(timerId);
    onFinishSplash();
  };

  const timerId = window.setTimeout(finish, STUDIO_BRAND_CONFIG.durationMs);
  const splashEl = container.querySelector<HTMLElement>('#intro-splash-root');
  const onClick = () => {
    audioManager.playSfx('sfx_ui_click');
    finish();
  };
  splashEl?.addEventListener('click', onClick);

  return () => {
    finished = true;
    window.clearTimeout(timerId);
    splashEl?.removeEventListener('click', onClick);
  };
}

// ============================================================================
// 2. TITLE SCREEN (KEY ART + ACCOUNT STATUS + START / REGISTER / GUEST)
// ============================================================================

export function renderTitleScreenHtml(): string {
  const account = authManager.getCurrentAccount();
  const save = saveManager.getData();
  const heroCount = Object.keys(save.ownedHeroes).length;

  const accountBadgeHtml = account
    ? `
      <div class="title-account-pill ${account.type === 'email' ? 'is-email' : 'is-guest'}">
        <span class="acc-icon">${account.type === 'email' ? '📧' : '👤'}</span>
        <div class="acc-text">
          <div class="acc-name">${escapeHtml(account.displayName)}</div>
          <div class="acc-sub">${account.type === 'email' ? escapeHtml(account.email || 'ผูกอีเมลแล้ว') : 'บัญชีผู้เยี่ยมชม (Guest)'}</div>
        </div>
        ${
          account.type === 'guest'
            ? `<button type="button" class="btn-title-mini gold" id="btn-title-bind-email" title="ผูกบัญชีอีเมลรับฟรี +${EMAIL_BIND_CRYSTAL_REWARD} คริสตัล">🔗 ผูกอีเมล (+${EMAIL_BIND_CRYSTAL_REWARD}💎)</button>`
            : ''
        }
        <button type="button" class="btn-title-mini" id="btn-title-switch-account">🔄 สลับบัญชี</button>
      </div>
    `
    : `
      <div class="title-account-pill is-none">
        <span class="acc-icon">✨</span>
        <div class="acc-text">
          <div class="acc-name">ยังไม่ได้เข้าสู่ระบบ</div>
          <div class="acc-sub">เลือกผูกอีเมลหรือเข้าเล่นแบบ Guest</div>
        </div>
      </div>
    `;

  const mainActionHtml = account
    ? `
      <div class="title-cta-box">
        <button type="button" class="btn-title-start-main pulse-glow" id="btn-title-enter-world">
          <span class="cta-main-line">▶ แตะเพื่อเข้าสู่โลก ANIMALIA</span>
          <span class="cta-sub-line">ผู้อัญเชิญ: ${escapeHtml(save.playerName)} • สัตว์ฮีโร่ในครอบครอง ${heroCount} ตัว</span>
        </button>
        <div class="title-secondary-actions">
          <button type="button" class="btn-title-sec" id="btn-title-replay-prologue">📖 ดูฉากเนื้อเรื่องเปิดเกม</button>
          <button type="button" class="btn-title-sec" id="btn-title-new-journey">🆕 เริ่มผจญภัยใหม่ (ไอดีเริ่มต้น)</button>
        </div>
      </div>
    `
    : `
      <div class="title-cta-box">
        <div class="title-quick-name-row">
          <label for="title-summoner-name-input">✨ ชื่อผู้อัญเชิญของคุณ:</label>
          <input
            type="text"
            id="title-summoner-name-input"
            class="title-name-input"
            maxlength="24"
            placeholder="ตั้งชื่อผู้อัญเชิญ (เช่น อารอน, ลานนา)"
            value=""
          />
        </div>
        <div class="title-login-buttons-row">
          <button type="button" class="btn-title-start-main pulse-glow" id="btn-title-guest-start">
            <span class="cta-main-line">⚡ เข้าสู่ระบบแบบ Guest (เริ่มทันที)</span>
            <span class="cta-sub-line">รับ 1,000 Gold • 100 เพชร • 500 เนื้อ • ไข่อัญเชิญ 2 ฟอง</span>
          </button>
          <button type="button" class="btn-title-email-auth" id="btn-title-open-email-modal">
            <span class="cta-main-line">📧 ลงทะเบียน / เข้าสู่ระบบด้วยอีเมล</span>
            <span class="cta-sub-line">ผูกบัญชีปลอดภัย พร้อมรับโบนัสผู้อัญเชิญ</span>
          </button>
        </div>
      </div>
    `;

  return `
    <div class="title-screen-root" id="title-screen-root" style="background-image: url('${TITLE_SCREEN_CONFIG.keyArtUrl}');">
      <div class="title-backdrop-overlay"></div>

      <!-- Top Utility Bar -->
      <header class="title-top-bar">
        <div class="title-studio-badge">
          <span>${STUDIO_BRAND_CONFIG.logoIcon}</span>
          <span>${escapeHtml(STUDIO_BRAND_CONFIG.studioName)}</span>
        </div>
        <div class="title-top-right">
          ${accountBadgeHtml}
        </div>
      </header>

      <!-- Center Emblem & CTA -->
      <main class="title-center-stage">
        <div class="title-logo-card">
          <div class="title-book-crest">📖✨</div>
          <h1 class="title-game-logo">${escapeHtml(TITLE_SCREEN_CONFIG.gameTitle)}</h1>
          <div class="title-game-subtitle">${escapeHtml(TITLE_SCREEN_CONFIG.gameSubtitle)}</div>
          <div class="title-game-th">${escapeHtml(TITLE_SCREEN_CONFIG.gameTitleTh)}</div>
        </div>

        ${mainActionHtml}
      </main>

      <footer class="title-footer-bar">
        <span>${escapeHtml(TITLE_SCREEN_CONFIG.versionLabel)}</span>
        <span>•</span>
        <span>ทวงคืนโลกแห่งสัตว์ฮีโร่จากราชา Void</span>
      </footer>

      <div id="title-auth-modal-mount"></div>
    </div>
  `;
}

export interface TitleScreenCallbacks {
  onEnterGame: (options: { playPrologue: boolean }) => void;
  onRefreshTitle: () => void;
}

export function bindTitleScreenEvents(
  container: HTMLElement,
  callbacks: TitleScreenCallbacks
): void {
  const unlockAndPlayTitleBgm = () => {
    audioManager.playSfx('sfx_ui_click');
    audioManager.playBgm('bgm_hub_sanctuary');
  };

  // 1. เข้าเล่นทันทีด้วยบัญชีที่ล็อกอินอยู่แล้ว (รอซิงก์เซฟล่าสุดจากคลาวด์ก่อนเข้าโลกเกม)
  const enterWorldBtn = container.querySelector<HTMLButtonElement>('#btn-title-enter-world');
  enterWorldBtn?.addEventListener('click', async () => {
    if (enterWorldBtn.disabled) return;
    unlockAndPlayTitleBgm();

    const acc = authManager.getCurrentAccount();
    if (acc && acc.type === 'email' && isCloudSaveConfigured()) {
      if (!acc.cloudSessionToken) {
        showToast('🔐 กรุณาเข้าสู่ระบบด้วยอีเมลและรหัสผ่านเพื่อดึงเซฟล่าสุดจากคลาวด์', 'info');
        openAuthModal({
          initialMode: 'login',
          prefillEmail: acc.email || '',
          onAuthenticated: ({ isNewAccount }) => {
            callbacks.onEnterGame({ playPrologue: isNewAccount || !saveManager.isIntroPrologueSeen() });
          },
        });
        return;
      }
      const origHtml = enterWorldBtn.innerHTML;
      enterWorldBtn.disabled = true;
      enterWorldBtn.innerHTML = '⏳ กำลังซิงก์เซฟล่าสุดจากคลาวด์...';
      try {
        const syncRes = await waitForPendingCloudStartupSync(3500);
        if (syncRes?.code === 'SESSION_EXPIRED') {
          showToast(
            syncRes.message || '🔐 บัญชีนี้ถูกเข้าสู่ระบบจากเครื่องอื่น กรุณาเข้าสู่ระบบใหม่เพื่อดึงเซฟล่าสุด',
            'info'
          );
          openAuthModal({
            initialMode: 'login',
            prefillEmail: acc.email || '',
            onAuthenticated: ({ isNewAccount }) => {
              callbacks.onEnterGame({ playPrologue: isNewAccount || !saveManager.isIntroPrologueSeen() });
            },
          });
          return;
        }
      } finally {
        enterWorldBtn.disabled = false;
        enterWorldBtn.innerHTML = origHtml;
      }
    }

    const shouldPlayPrologue = !saveManager.isIntroPrologueSeen();
    callbacks.onEnterGame({ playPrologue: shouldPlayPrologue });
  });

  // 2. ดูฉากเนื้อเรื่องเปิดเกมซ้ำ
  container.querySelector('#btn-title-replay-prologue')?.addEventListener('click', () => {
    unlockAndPlayTitleBgm();
    callbacks.onEnterGame({ playPrologue: true });
  });

  // 3. เริ่มผจญภัยใหม่ (รีเซ็ตเป็น Starter Kit แกะกล่อง + เปิด Prologue + Onboarding 6 ขั้นตอน)
  container.querySelector('#btn-title-new-journey')?.addEventListener('click', () => {
    unlockAndPlayTitleBgm();
    const acc = authManager.getCurrentAccount();
    const name = acc?.displayName || saveManager.getData().playerName || 'ผู้อัญเชิญ';
    saveManager.initNewOnboardingAccount(name);
    showToast('🌟 เริ่มต้นการผจญภัยครั้งใหม่! รับไข่อัญเชิญ 2 ฟองและทุนตั้งต้นเรียบร้อย', 'success');
    callbacks.onEnterGame({ playPrologue: true });
  });

  // 4. เข้าเล่นแบบ Guest ทันทีจากหน้าแรก
  container.querySelector('#btn-title-guest-start')?.addEventListener('click', () => {
    unlockAndPlayTitleBgm();
    const nameInput = container.querySelector<HTMLInputElement>('#title-summoner-name-input');
    const customName = nameInput?.value.trim() || undefined;
    const res = authManager.loginAsGuest(customName, true);
    if (res.success && res.account) {
      saveManager.switchAccountSave(res.account.accountId, {
        isNewAccount: true,
        playerName: res.account.displayName,
      });
      showToast(`🎉 ยินดีต้อนรับ "${res.account.displayName}" (บัญชี Guest)`, 'success');
      callbacks.onEnterGame({ playPrologue: true });
    }
  });

  // 5. เปิดหน้าต่างลงทะเบียน / เข้าสู่ระบบด้วยอีเมล
  container.querySelector('#btn-title-open-email-modal')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_modal');
    const nameInput = container.querySelector<HTMLInputElement>('#title-summoner-name-input');
    openAuthModal({
      initialMode: 'register',
      prefillName: nameInput?.value.trim() || '',
      onAuthenticated: ({ isNewAccount }) => {
        callbacks.onEnterGame({ playPrologue: isNewAccount || !saveManager.isIntroPrologueSeen() });
      },
    });
  });

  // 6. ผูกอีเมลจากปุ่มบน Title
  container.querySelector('#btn-title-bind-email')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_modal');
    openAuthModal({
      initialMode: 'bind',
      onAuthenticated: () => {
        callbacks.onRefreshTitle();
      },
    });
  });

  // 7. สลับบัญชี / ออกจากระบบ
  container.querySelector('#btn-title-switch-account')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_modal');
    openAuthModal({
      initialMode: 'login',
      onAuthenticated: ({ isNewAccount }) => {
        if (isNewAccount) {
          callbacks.onEnterGame({ playPrologue: true });
        } else {
          callbacks.onRefreshTitle();
        }
      },
    });
  });
}

// ============================================================================
// 3. AUTH MODAL (REGISTER EMAIL / LOGIN EMAIL / GUEST / BIND GUEST -> EMAIL)
// ============================================================================

export type AuthModalMode = 'register' | 'login' | 'guest' | 'bind' | 'forgot';

export interface OpenAuthModalOptions {
  initialMode?: AuthModalMode;
  prefillName?: string;
  prefillEmail?: string;
  onAuthenticated?: (info: { account: PlayerAccount; isNewAccount: boolean }) => void;
}

export function openAuthModal(options: OpenAuthModalOptions = {}): void {
  document.getElementById('animalia-auth-modal-backdrop')?.remove();

  const currentAcc = authManager.getCurrentAccount();
  let mode: AuthModalMode = options.initialMode || (currentAcc?.type === 'guest' ? 'bind' : 'register');
  let prefillEmail = options.prefillEmail || '';

  const backdrop = document.createElement('div');
  backdrop.id = 'animalia-auth-modal-backdrop';
  backdrop.className = 'auth-modal-backdrop';

  const renderModalInner = () => {
    const liveCurrentAcc = authManager.getCurrentAccount();
    const isBindMode = mode === 'bind' && liveCurrentAcc?.type === 'guest';
    const isCloudReady = isCloudSaveConfigured();
    const isCurrentCloudEmail = liveCurrentAcc?.type === 'email';
    const lastSyncText = liveCurrentAcc?.lastCloudSyncAt
      ? new Date(liveCurrentAcc.lastCloudSyncAt).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })
      : '';
    const existingAccounts = Object.values(authManager.getAllAccounts()).sort(
      (a, b) => b.lastLoginAt - a.lastLoginAt
    );

    const cloudStatusBoxHtml = isCurrentCloudEmail
      ? `
        <div class="auth-cloud-box">
          <div class="acb-top">
            <span class="acb-badge ${liveCurrentAcc?.cloudSynced ? 'is-synced' : 'is-local'}">
              ${liveCurrentAcc?.cloudSynced ? '☁️ ซิงก์คลาวด์แล้ว' : '📱 บัญชีในเครื่อง'}
            </span>
            <span class="acb-email">${escapeHtml(liveCurrentAcc?.email || '')}${lastSyncText ? ` • ซิงก์ล่าสุด ${lastSyncText}` : ''}</span>
          </div>
          <div class="acb-sub">
            ${
              isCloudReady
                ? 'ระบบจะบันทึกเซฟขึ้นคลาวด์อัตโนมัติทุกครั้งที่เล่น — สามารถล็อกอินด้วยอีเมลนี้บนมือถือหรือคอมเครื่องอื่นเพื่อเล่นต่อได้ทันที'
                : 'ยังไม่ได้ตั้งค่าคลาวด์ Supabase — เซฟยังคงบันทึกอยู่ในเครื่องนี้อย่างปลอดภัย'
            }
          </div>
          ${
            isCloudReady
              ? `
                <div class="auth-cloud-actions">
                  <button type="button" class="btn btn-xs btn-gold" id="btn-auth-cloud-push">☁️ อัปโหลดเซฟขึ้นคลาวด์ตอนนี้</button>
                  <button type="button" class="btn btn-xs btn-outline" id="btn-auth-cloud-pull">📥 ดึงเซฟล่าสุดจากคลาวด์</button>
                </div>
              `
              : ''
          }
        </div>
      `
      : '';

    backdrop.innerHTML = `
      <div class="auth-modal-card" role="dialog" aria-modal="true">
        <div class="auth-modal-header">
          <div>
            <h3>${isBindMode ? `🔗 ผูกบัญชีอีเมล (+${EMAIL_BIND_CRYSTAL_REWARD} 💎 คริสตัลฟรี!)` : '🛡️ บัญชีผู้อัญเชิญ Animalia'}</h3>
            <div class="auth-modal-sub">
              ${
                isBindMode
                  ? `อัปเกรดบัญชี Guest "${escapeHtml(liveCurrentAcc?.displayName || '')}" เป็นบัญชีอีเมล${isCloudReady ? 'พร้อมซิงก์เซฟขึ้นคลาวด์ ย้ายเครื่องเล่นได้ 100%!' : ' ข้อมูลสัตว์เลี้ยงและไอเท็มทั้งหมดจะคงอยู่ครบ 100%'}`
                  : isCloudReady
                    ? '☁️ รองรับ Cloud Save ข้ามอุปกรณ์ — ล็อกอินด้วยอีเมลเพื่อย้ายเครื่องเล่นได้ทันที'
                    : 'เลือกลงทะเบียนผูกอีเมล เข้าสู่ระบบ หรือเข้าเล่นแบบผู้เยี่ยมชม (Guest)'
              }
            </div>
          </div>
          <button type="button" class="auth-modal-close" id="btn-auth-modal-close" aria-label="ปิด">✕</button>
        </div>

        ${cloudStatusBoxHtml}

        <div class="auth-tabs-bar">
          ${
            liveCurrentAcc?.type === 'guest'
              ? `<button type="button" class="auth-tab-btn ${mode === 'bind' ? 'active' : ''}" data-auth-tab="bind">🔗 ผูกอีเมล (+${EMAIL_BIND_CRYSTAL_REWARD}💎)</button>`
              : ''
          }
          <button type="button" class="auth-tab-btn ${mode === 'register' ? 'active' : ''}" data-auth-tab="register">📝 ลงทะเบียนอีเมลใหม่</button>
          <button type="button" class="auth-tab-btn ${mode === 'login' ? 'active' : ''}" data-auth-tab="login">🔑 เข้าสู่ระบบอีเมล</button>
          <button type="button" class="auth-tab-btn ${mode === 'forgot' ? 'active' : ''}" data-auth-tab="forgot">🛡️ ลืมรหัสผ่าน</button>
          <button type="button" class="auth-tab-btn ${mode === 'guest' ? 'active' : ''}" data-auth-tab="guest">⚡ เข้าเล่น Guest ใหม่</button>
        </div>

        <form class="auth-form-body" id="auth-modal-form" novalidate>
          ${
            mode !== 'login' && mode !== 'forgot'
              ? `
            <div class="auth-field">
              <label for="auth-input-name">✨ ชื่อผู้อัญเชิญ (แสดงในเนื้อเรื่องและเกม)</label>
              <input
                type="text"
                id="auth-input-name"
                maxlength="24"
                placeholder="เช่น อารอน, ลานนา, ผู้พิทักษ์"
                value="${escapeHtml(isBindMode ? currentAcc?.displayName || '' : options.prefillName || '')}"
              />
            </div>
          `
              : ''
          }

          ${
            mode === 'forgot'
              ? `
            <div class="auth-field">
              <label for="auth-input-email">📧 อีเมลที่ลงทะเบียน</label>
              <input
                type="email"
                id="auth-input-email"
                placeholder="hero@animalia.com"
                autocomplete="email"
                value="${escapeHtml(prefillEmail)}"
                required
              />
            </div>
            <div class="auth-field">
              <label for="auth-input-recovery-code">🛡️ รหัสกู้คืนบัญชี (Recovery Code)</label>
              <input
                type="text"
                id="auth-input-recovery-code"
                placeholder="เช่น ANML-7K9P-3Q2X"
                autocomplete="off"
                required
              />
            </div>
            <div class="auth-field">
              <label for="auth-input-password">🔒 รหัสผ่านใหม่ (อย่างน้อย 4 ตัวอักษร)</label>
              <input
                type="password"
                id="auth-input-password"
                placeholder="••••••"
                autocomplete="new-password"
                required
              />
            </div>
            <div class="auth-field">
              <label for="auth-input-password-confirm">🔒 ยืนยันรหัสผ่านใหม่</label>
              <input
                type="password"
                id="auth-input-password-confirm"
                placeholder="••••••"
                autocomplete="new-password"
                required
              />
            </div>
            <div class="auth-guest-perks-box" style="font-size:0.78rem;">
              💡 ดูรหัสกู้คืนได้ในหน้า <b>โปรไฟล์ผู้อัญเชิญ → 🔐 บัญชี &amp; รหัสผ่าน</b> • หากทำรหัสกู้คืนหาย สามารถติดต่อผู้ดูแลระบบเพื่อขอรีเซ็ตรหัสผ่านได้
            </div>
          `
              : mode !== 'guest'
              ? `
            <div class="auth-field">
              <label for="auth-input-email">📧 อีเมล (Email Address)</label>
              <input
                type="email"
                id="auth-input-email"
                placeholder="hero@animalia.com"
                autocomplete="email"
                value="${escapeHtml(prefillEmail)}"
                required
              />
            </div>
            <div class="auth-field">
              <label for="auth-input-password">🔒 รหัสผ่าน (อย่างน้อย 4 ตัวอักษร)</label>
              <input
                type="password"
                id="auth-input-password"
                placeholder="••••••"
                autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}"
                required
              />
            </div>
            ${
              mode === 'login'
                ? `<div style="text-align:right;margin-top:-4px;margin-bottom:6px;"><button type="button" id="btn-auth-goto-forgot" style="background:none;border:none;color:#d97706;font-weight:700;font-size:0.78rem;cursor:pointer;text-decoration:underline;">🛡️ ลืมรหัสผ่าน? กู้คืนด้วยรหัสกู้คืน</button></div>`
                : ''
            }
          `
              : `
            <div class="auth-guest-perks-box">
              <div>🎁 <b>ทุนตั้งต้นสำหรับผู้อัญเชิญใหม่:</b></div>
              <ul>
                <li>🪙 เงิน <b>1,000 Gold</b> • 💎 เพชร <b>100 Crystals</b> • 🍖 เนื้อ <b>500 หน่วย</b></li>
                <li>🥚 <b>ไข่อัญเชิญระดับธรรมดา 2 ฟอง</b> พร้อม 🔥 <b>พลังอบอุ่น 10 หน่วย</b></li>
                <li>🔗 สามารถกดผูกบัญชีอีเมลภายหลังได้ตลอดเวลาโดยข้อมูลไม่หาย!</li>
              </ul>
            </div>
          `
          }

          <div class="auth-error-msg" id="auth-error-box" style="display:none;"></div>

          <button type="submit" class="btn-auth-submit">
            ${
              mode === 'bind'
                ? `🔗 ยืนยันผูกอีเมล & รับ +${EMAIL_BIND_CRYSTAL_REWARD} คริสตัล`
                : mode === 'register'
                ? '📝 ลงทะเบียน & เริ่มการผจญภัย'
                : mode === 'forgot'
                ? '🔑 ยืนยันรีเซ็ตรหัสผ่านใหม่'
                : mode === 'login'
                ? '🔑 เข้าสู่ระบบ'
                : '⚡ เริ่มผจญภัยในฐานะ Guest'
            }
          </button>
        </form>

        ${
          existingAccounts.length > 0
            ? `
          <div class="auth-saved-accounts-box">
            <div class="saved-acc-title">📂 บัญชีที่บันทึกไว้ในเครื่องนี้ (${existingAccounts.length} บัญชี):</div>
            <div class="saved-acc-list">
              ${existingAccounts
                .map(
                  acc => `
                <button
                  type="button"
                  class="saved-acc-item ${acc.accountId === currentAcc?.accountId ? 'is-current' : ''}"
                  data-quick-account-id="${escapeHtml(acc.accountId)}"
                >
                  <span>${acc.type === 'email' ? '📧' : '👤'} <b>${escapeHtml(acc.displayName)}</b> <small>(${acc.type === 'email' ? escapeHtml(acc.email || '') : 'Guest'})</small></span>
                  <span class="saved-acc-tag">${acc.accountId === currentAcc?.accountId ? '✓ กำลังใช้งาน' : 'สลับใช้ ➔'}</span>
                </button>
              `
                )
                .join('')}
            </div>
          </div>
        `
            : ''
        }
      </div>
    `;

    backdrop.querySelector('#btn-auth-modal-close')?.addEventListener('click', () => {
      backdrop.remove();
    });

    backdrop.querySelector('#btn-auth-goto-forgot')?.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      prefillEmail = (backdrop.querySelector<HTMLInputElement>('#auth-input-email')?.value || '').trim();
      mode = 'forgot';
      renderModalInner();
    });

    backdrop.querySelectorAll('[data-auth-tab]').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        audioManager.playSfx('sfx_ui_click');
        mode = (tabBtn as HTMLElement).dataset.authTab as AuthModalMode;
        renderModalInner();
      });
    });

    // สลับบัญชีด่วนจากรายการในเครื่อง (พร้อมดึงเซฟล่าสุดจากคลาวด์อัตโนมัติสำหรับบัญชีอีเมล)
    backdrop.querySelectorAll('[data-quick-account-id]').forEach(accBtn => {
      accBtn.addEventListener('click', async () => {
        const targetId = (accBtn as HTMLElement).dataset.quickAccountId;
        if (!targetId) return;
        const all = authManager.getAllAccounts();
        const found = all[targetId];
        if (!found) return;
        audioManager.playSfx('sfx_ui_click');
        runWithSuppressedCloudAutoSync(() => {
          if (found.type === 'guest') {
            authManager.loginAsGuest(found.displayName, false);
          } else {
            authManager.switchToSavedAccount(found.accountId);
          }
          saveManager.switchAccountSave(found.accountId, {
            isNewAccount: false,
            playerName: found.displayName,
          });
        });

        let toastMsg = `🔄 สลับไปยังบัญชี "${found.displayName}" เรียบร้อย`;
        let toastType: 'info' | 'success' = 'info';
        if (found.type === 'email' && isCloudSaveConfigured()) {
          if (found.cloudSessionToken) {
            const syncRes = await syncCloudOnStartupOrSwitch();
            if (syncRes.updated && syncRes.message) {
              toastMsg = syncRes.message;
              toastType = 'success';
            } else if (syncRes.code === 'SESSION_EXPIRED' && syncRes.message) {
              toastMsg = syncRes.message;
            }
          } else {
            toastMsg = `🔄 สลับบัญชี "${found.displayName}" แล้ว — กรุณาเข้าสู่ระบบด้วยรหัสผ่านอีกครั้งเพื่อดึงเซฟล่าสุดจากคลาวด์`;
          }
        }
        showToast(toastMsg, toastType);
        claimActiveTabSession((authManager.getCurrentAccount() || found).accountId);
        backdrop.remove();
        options.onAuthenticated?.({ account: authManager.getCurrentAccount() || found, isNewAccount: false });
      });
    });

    const form = backdrop.querySelector<HTMLFormElement>('#auth-modal-form');
    const submitBtn = backdrop.querySelector<HTMLButtonElement>('.btn-auth-submit');
    const errorBox = backdrop.querySelector<HTMLElement>('#auth-error-box');
    const showError = (msg: string) => {
      if (!errorBox) return;
      errorBox.textContent = `⚠️ ${msg}`;
      errorBox.style.display = 'block';
    };
    const clearError = () => {
      if (!errorBox) return;
      errorBox.textContent = '';
      errorBox.style.display = 'none';
    };

    // ปุ่มซิงก์เซฟคลาวด์ด้วยตนเอง (อัปโหลด / ดึงเซฟล่าสุด)
    const cloudPushBtn = backdrop.querySelector<HTMLButtonElement>('#btn-auth-cloud-push');
    cloudPushBtn?.addEventListener('click', async () => {
      if (!cloudPushBtn) return;
      const origText = cloudPushBtn.textContent || '';
      cloudPushBtn.disabled = true;
      cloudPushBtn.textContent = '⏳ กำลังอัปโหลด...';
      const res = await syncCurrentAccountToCloudNow({ forceIgnoreVersion: true });
      cloudPushBtn.disabled = false;
      cloudPushBtn.textContent = origText;
      if (res.ok) {
        audioManager.playSfx('sfx_upgrade_success');
        showToast(res.message, 'success');
        renderModalInner();
      } else {
        showToast(`⚠️ ${res.message}`, 'error');
      }
    });

    const cloudPullBtn = backdrop.querySelector<HTMLButtonElement>('#btn-auth-cloud-pull');
    cloudPullBtn?.addEventListener('click', async () => {
      if (!cloudPullBtn) return;
      const origText = cloudPullBtn.textContent || '';
      cloudPullBtn.disabled = true;
      cloudPullBtn.textContent = '⏳ กำลังโหลด...';
      const res = await pullCurrentAccountFromCloudNow();
      cloudPullBtn.disabled = false;
      cloudPullBtn.textContent = origText;
      if (res.ok) {
        audioManager.playSfx('sfx_upgrade_success');
        showToast(res.message, 'success');
        const refreshedAcc = authManager.getCurrentAccount();
        backdrop.remove();
        if (refreshedAcc) {
          options.onAuthenticated?.({ account: refreshedAcc, isNewAccount: false });
        }
      } else {
        showToast(`⚠️ ${res.message}`, 'error');
      }
    });

    let isSubmitting = false;
    form?.addEventListener('submit', async e => {
      e.preventDefault();
      if (isSubmitting) return;
      clearError();

      const nameVal = backdrop.querySelector<HTMLInputElement>('#auth-input-name')?.value.trim() || '';
      const emailVal = backdrop.querySelector<HTMLInputElement>('#auth-input-email')?.value.trim() || '';
      const passVal = backdrop.querySelector<HTMLInputElement>('#auth-input-password')?.value || '';

      const setLoading = (loading: boolean, label?: string) => {
        isSubmitting = loading;
        if (!submitBtn) return;
        submitBtn.disabled = loading;
        if (label) submitBtn.textContent = label;
      };

      if (mode === 'forgot') {
        const recCode = (backdrop.querySelector<HTMLInputElement>('#auth-input-recovery-code')?.value || '').trim();
        const confirmVal = backdrop.querySelector<HTMLInputElement>('#auth-input-password-confirm')?.value || '';
        if (!emailVal || !recCode) {
          showError('กรุณากรอกอีเมลและรหัสกู้คืนบัญชีให้ครบถ้วน');
          return;
        }
        if (passVal.length < 4) {
          showError('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 4 ตัวอักษร');
          return;
        }
        if (passVal !== confirmVal) {
          showError('รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน');
          return;
        }

        if (isCloudSaveConfigured()) {
          setLoading(true, '⏳ กำลังตรวจสอบรหัสกู้คืนและตั้งรหัสผ่านใหม่...');
          const cloudRes = await cloudResetPasswordWithRecovery({
            email: emailVal,
            recoveryCode: recCode,
            newPassword: passVal,
          });
          setLoading(false, '🔑 ยืนยันรีเซ็ตรหัสผ่านใหม่');
          if (cloudRes.ok) {
            authManager.syncLocalPasswordAfterCloudReset(emailVal, passVal);
            audioManager.playSfx('sfx_upgrade_success');
            showToast('🔑 รีเซ็ตรหัสผ่านใหม่สำเร็จแล้ว! กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่', 'success');
            prefillEmail = emailVal;
            mode = 'login';
            renderModalInner();
            return;
          }
          if (!cloudRes.offline) {
            showError(cloudRes.error || 'รหัสกู้คืนไม่ถูกต้องหรือไม่พบบัญชี');
            return;
          }
        }

        const localRes = authManager.resetLocalPasswordWithRecovery(emailVal, recCode, passVal);
        if (!localRes.success) {
          showError(localRes.error || 'ไม่สามารถรีเซ็ตรหัสผ่านได้');
          return;
        }
        audioManager.playSfx('sfx_upgrade_success');
        showToast('🔑 รีเซ็ตรหัสผ่านใหม่สำเร็จแล้ว! กรุณาเข้าสู่ระบบด้วยรหัสผ่านใหม่', 'success');
        prefillEmail = emailVal;
        mode = 'login';
        renderModalInner();
        return;
      }

      if (mode === 'bind') {
        const res = authManager.bindCurrentGuestToEmail(emailVal, passVal, nameVal || undefined);
        if (!res.success || !res.account) {
          showError(res.error || 'ไม่สามารถผูกอีเมลได้');
          return;
        }
        const saveData = saveManager.getData();
        if (nameVal) {
          saveData.playerName = nameVal;
        }
        const rewarded = saveManager.claimEmailBindRewardIfEligible(EMAIL_BIND_CRYSTAL_REWARD);

        let cloudTag = '';
        if (isCloudSaveConfigured()) {
          setLoading(true, '⏳ กำลังผูกบัญชีและอัปโหลดเซฟขึ้นคลาวด์...');
          const cloudRes = await cloudRegisterAccount({
            accountId: res.account.accountId,
            email: emailVal,
            password: passVal,
            displayName: res.account.displayName,
            saveData: saveManager.getData(),
          });
          setLoading(false);
          if (cloudRes.ok && cloudRes.accountId && cloudRes.sessionToken) {
            const finalAcc = authManager.upsertCloudSessionAccount({
              accountId: cloudRes.accountId,
              email: emailVal,
              displayName: cloudRes.displayName || res.account.displayName,
              password: passVal,
              cloudSessionToken: cloudRes.sessionToken,
              cloudSaveVersion: cloudRes.saveVersion || 1,
            });
            if (cloudRes.accountId !== res.account.accountId) {
              runWithSuppressedCloudAutoSync(() => {
                saveManager.importAccountSaveData(cloudRes.accountId!, saveManager.getData(), finalAcc.displayName);
              });
            }
            res.account = finalAcc;
            const recCode = authManager.ensureRecoveryCodeForAccount(finalAcc.accountId);
            if (recCode) {
              void cloudSetRecoveryCode({
                accountId: finalAcc.accountId,
                sessionToken: cloudRes.sessionToken,
                recoveryCode: recCode,
              });
            }
            cloudTag = ' ☁️ (ซิงก์คลาวด์พร้อมย้ายเครื่องแล้ว!)';
          } else if (!cloudRes.offline && cloudRes.error) {
            cloudTag = ` (บันทึกในเครื่องแล้ว • คลาวด์: ${cloudRes.error})`;
          }
        }

        audioManager.playSfx('sfx_upgrade_success');
        showToast(
          rewarded > 0
            ? `🎉 ผูกอีเมล ${res.account.email} สำเร็จ! รับโบนัส +${rewarded} 💎${cloudTag}`
            : `🎉 ผูกอีเมล ${res.account.email} สำเร็จ!${cloudTag}`,
          'success'
        );
        backdrop.remove();
        options.onAuthenticated?.({ account: res.account, isNewAccount: false });
        return;
      }

      if (mode === 'register') {
        const normEmail = emailVal.trim().toLowerCase();
        const displayName = nameVal || normEmail.split('@')[0] || 'ผู้อัญเชิญ';

        if (isCloudSaveConfigured()) {
          setLoading(true, '⏳ กำลังลงทะเบียนบัญชีคลาวด์...');
          const tempId = `acc_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;
          const starterSave = saveManager.getNewAccountOnboardingStarterData(displayName);
          const cloudRes = await cloudRegisterAccount({
            accountId: tempId,
            email: normEmail,
            password: passVal,
            displayName,
            saveData: starterSave,
          });
          setLoading(false, '📝 ลงทะเบียน & เริ่มการผจญภัย');

          if (cloudRes.ok && cloudRes.accountId && cloudRes.sessionToken) {
            const acc = authManager.upsertCloudSessionAccount({
              accountId: cloudRes.accountId,
              email: normEmail,
              displayName: cloudRes.displayName || displayName,
              password: passVal,
              cloudSessionToken: cloudRes.sessionToken,
              cloudSaveVersion: cloudRes.saveVersion || 1,
            });
            saveManager.switchAccountSave(acc.accountId, {
              isNewAccount: true,
              playerName: acc.displayName,
            });
            const recCode = authManager.ensureRecoveryCodeForAccount(acc.accountId);
            if (recCode) {
              void cloudSetRecoveryCode({
                accountId: acc.accountId,
                sessionToken: cloudRes.sessionToken,
                recoveryCode: recCode,
              });
            }
            audioManager.playSfx('sfx_upgrade_success');
            showToast(`☁️ ลงทะเบียนบัญชีคลาวด์ "${acc.displayName}" สำเร็จ! (ดูรหัสกู้คืนได้ในหน้าโปรไฟล์)`, 'success');
            backdrop.remove();
            options.onAuthenticated?.({ account: acc, isNewAccount: true });
            return;
          }

          if (!cloudRes.offline) {
            showError(cloudRes.error || 'ลงทะเบียนคลาวด์ไม่สำเร็จ');
            return;
          }
        }

        const res = authManager.registerWithEmail(emailVal, passVal, nameVal || undefined);
        if (!res.success || !res.account) {
          showError(res.error || 'ลงทะเบียนไม่สำเร็จ');
          return;
        }
        saveManager.switchAccountSave(res.account.accountId, {
          isNewAccount: true,
          playerName: res.account.displayName,
        });
        audioManager.playSfx('sfx_upgrade_success');
        showToast(`🎉 ลงทะเบียนบัญชี "${res.account.displayName}" สำเร็จ!`, 'success');
        backdrop.remove();
        options.onAuthenticated?.({ account: res.account, isNewAccount: true });
        return;
      }

      if (mode === 'login') {
        if (isCloudSaveConfigured()) {
          setLoading(true, '⏳ กำลังเข้าสู่ระบบและโหลดเซฟจากคลาวด์...');
          const cloudRes = await cloudLoginAccount({ email: emailVal, password: passVal });
          setLoading(false, '🔑 เข้าสู่ระบบ');

          if (cloudRes.ok && cloudRes.accountId && cloudRes.sessionToken) {
            const acc = authManager.upsertCloudSessionAccount({
              accountId: cloudRes.accountId,
              email: cloudRes.email || emailVal,
              displayName: cloudRes.displayName || 'ผู้อัญเชิญ',
              password: passVal,
              cloudSessionToken: cloudRes.sessionToken,
              cloudSaveVersion: cloudRes.saveVersion || 1,
            });
            if (cloudRes.saveJson && typeof cloudRes.saveJson === 'object' && Object.keys(cloudRes.saveJson).length > 0) {
              runWithSuppressedCloudAutoSync(() => {
                saveManager.importAccountSaveData(acc.accountId, cloudRes.saveJson!, acc.displayName);
              });
            } else {
              runWithSuppressedCloudAutoSync(() => {
                saveManager.switchAccountSave(acc.accountId, {
                  isNewAccount: false,
                  playerName: acc.displayName,
                });
              });
            }
            audioManager.playSfx('sfx_upgrade_success');
            claimActiveTabSession(acc.accountId);
            showToast(`☁️ ยินดีต้อนรับกลับมา "${acc.displayName}"! โหลดเซฟคลาวด์สำเร็จ`, 'success');
            backdrop.remove();
            options.onAuthenticated?.({ account: acc, isNewAccount: false });
            return;
          }

          // หากบัญชีเดิมเคยสมัครแบบ Local ไว้ก่อนมีคลาวด์ ให้ลองตรวจ Local แล้วช่วยอัปโหลดขึ้นคลาวด์อัตโนมัติ
          if (!cloudRes.offline) {
            const localFallback = authManager.loginWithEmail(emailVal, passVal);
            if (localFallback.success && localFallback.account) {
              saveManager.switchAccountSave(localFallback.account.accountId, {
                isNewAccount: false,
                playerName: localFallback.account.displayName,
              });
              const migrated = await cloudRegisterAccount({
                accountId: localFallback.account.accountId,
                email: emailVal,
                password: passVal,
                displayName: localFallback.account.displayName,
                saveData: saveManager.getData(),
              });
              if (migrated.ok && migrated.accountId && migrated.sessionToken) {
                const upgraded = authManager.upsertCloudSessionAccount({
                  accountId: migrated.accountId,
                  email: emailVal,
                  displayName: localFallback.account.displayName,
                  password: passVal,
                  cloudSessionToken: migrated.sessionToken,
                  cloudSaveVersion: migrated.saveVersion || 1,
                });
                if (migrated.accountId !== localFallback.account.accountId) {
                  saveManager.importAccountSaveData(migrated.accountId, saveManager.getData(), upgraded.displayName);
                }
                showToast(`☁️ เข้าสู่ระบบ "${upgraded.displayName}" และอัปเกรดเซฟขึ้นคลาวด์ให้อัตโนมัติแล้ว!`, 'success');
                backdrop.remove();
                options.onAuthenticated?.({ account: upgraded, isNewAccount: false });
                return;
              }
            }
            showError(cloudRes.error || 'เข้าสู่ระบบไม่สำเร็จ');
            return;
          }
        }

        const res = authManager.loginWithEmail(emailVal, passVal);
        if (!res.success || !res.account) {
          showError(res.error || 'เข้าสู่ระบบไม่สำเร็จ');
          return;
        }
        saveManager.switchAccountSave(res.account.accountId, {
          isNewAccount: false,
          playerName: res.account.displayName,
        });
        audioManager.playSfx('sfx_ui_click');
        showToast(`👋 ยินดีต้อนรับกลับมา "${res.account.displayName}"!`, 'success');
        backdrop.remove();
        options.onAuthenticated?.({ account: res.account, isNewAccount: false });
        return;
      }

      if (mode === 'guest') {
        const res = authManager.loginAsGuest(nameVal || undefined, true);
        if (!res.success || !res.account) {
          showError(res.error || 'ไม่สามารถสร้างบัญชี Guest ได้');
          return;
        }
        saveManager.switchAccountSave(res.account.accountId, {
          isNewAccount: true,
          playerName: res.account.displayName,
        });
        audioManager.playSfx('sfx_upgrade_success');
        showToast(`⚡ เริ่มการผจญภัยในชื่อ "${res.account.displayName}"!`, 'success');
        backdrop.remove();
        options.onAuthenticated?.({ account: res.account, isNewAccount: true });
      }
    });
  };

  renderModalInner();
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) backdrop.remove();
  });
  document.body.appendChild(backdrop);
}

// ============================================================================
// 4. STORY PROLOGUE CUTSCENE (4 ILLUSTRATED SCENES + DIALOGUE + TYPEWRITER)
// ============================================================================

export function renderStoryPrologueHtml(playerName = 'ผู้อัญเชิญ'): string {
  const firstScene = INTRO_PROLOGUE_SCENES[0];
  const firstLine = firstScene.lines[0];
  const formattedSpeaker = formatPrologueText(firstLine.speaker, playerName);
  const formattedText = formatPrologueText(firstLine.text, playerName);

  return `
    <div class="prologue-cutscene-root theme-${firstScene.ambientTheme}" id="prologue-cutscene-root">
      <!-- Illustrated Scene Layer -->
      <div class="prologue-art-viewport" id="prologue-art-viewport">
        <div
          class="prologue-art-image is-ken-burns"
          id="prologue-art-image"
          style="background-image: url('${firstScene.imageUrl}');"
        ></div>
        <div class="prologue-vignette-overlay"></div>

        <!-- Top Controls Overlay -->
        <div class="prologue-top-bar">
          <div class="prologue-chapter-pill" id="prologue-chapter-pill">
            <span class="ch-num">ฉากที่ ${firstScene.sceneNumber}/${INTRO_PROLOGUE_SCENES.length}</span>
            <span class="ch-title">${escapeHtml(firstScene.title)}</span>
          </div>
          <div class="prologue-scene-dots" id="prologue-scene-dots">
            ${INTRO_PROLOGUE_SCENES.map(
              (s, idx) => `<span class="scene-dot ${idx === 0 ? 'active' : ''}" data-scene-idx="${idx}"></span>`
            ).join('')}
          </div>
          <div class="prologue-top-actions">
            <button type="button" class="btn-prologue-ctrl" id="btn-prologue-prev" title="ย้อนกลับ">◀ ย้อน</button>
            <button type="button" class="btn-prologue-ctrl" id="btn-prologue-auto" title="เล่นอัตโนมัติ">▶ AUTO</button>
            <button type="button" class="btn-prologue-ctrl skip" id="btn-prologue-skip" title="ข้ามเนื้อเรื่องเข้าสู่เกม">ข้าม ⏭</button>
          </div>
        </div>
      </div>

      <!-- Bottom Visual Novel Dialogue Box -->
      <div class="prologue-dialogue-panel" id="prologue-dialogue-panel" role="button" tabindex="0">
        <div class="prologue-speaker-row">
          <div class="prologue-speaker-badge tone-${firstLine.speakerTone}" id="prologue-speaker-badge">
            <span class="spk-icon" id="prologue-speaker-icon">${firstLine.speakerIcon}</span>
            <span class="spk-name" id="prologue-speaker-name">${escapeHtml(formattedSpeaker)}</span>
            <span class="spk-role" id="prologue-speaker-role">${escapeHtml(firstLine.speakerRole || '')}</span>
          </div>
          <div class="prologue-line-counter" id="prologue-line-counter">1 / ${firstScene.lines.length}</div>
        </div>

        <div class="prologue-dialogue-text" id="prologue-dialogue-text">${escapeHtml(formattedText)}</div>

        <div class="prologue-dialogue-footer">
          <span class="prologue-starter-gift-hint">
            🎁 รางวัลเริ่มต้นหลังจบเนื้อเรื่อง: <b>1,000 Gold • 100 เพชร • 500 เนื้อ • ไข่อัญเชิญ 2 ฟอง</b>
          </span>
          <button type="button" class="btn-prologue-next" id="btn-prologue-next">
            อ่านต่อ ▶
          </button>
        </div>
      </div>
    </div>
  `;
}

export function bindStoryPrologueEvents(
  container: HTMLElement,
  playerName: string,
  onCompletePrologue: () => void
): () => void {
  let sceneIdx = 0;
  let lineIdx = 0;
  let isTyping = false;
  let fullLineText = '';
  let charPos = 0;
  let typeTimerId: number | null = null;
  let autoTimerId: number | null = null;
  let isAutoPlay = false;

  const rootEl = container.querySelector<HTMLElement>('#prologue-cutscene-root');
  const artEl = container.querySelector<HTMLElement>('#prologue-art-image');
  const chapterPillEl = container.querySelector<HTMLElement>('#prologue-chapter-pill');
  const dotsEl = container.querySelector<HTMLElement>('#prologue-scene-dots');
  const speakerBadgeEl = container.querySelector<HTMLElement>('#prologue-speaker-badge');
  const speakerIconEl = container.querySelector<HTMLElement>('#prologue-speaker-icon');
  const speakerNameEl = container.querySelector<HTMLElement>('#prologue-speaker-name');
  const speakerRoleEl = container.querySelector<HTMLElement>('#prologue-speaker-role');
  const lineCounterEl = container.querySelector<HTMLElement>('#prologue-line-counter');
  const textEl = container.querySelector<HTMLElement>('#prologue-dialogue-text');
  const nextBtnEl = container.querySelector<HTMLButtonElement>('#btn-prologue-next');
  const autoBtnEl = container.querySelector<HTMLButtonElement>('#btn-prologue-auto');

  const clearTimers = () => {
    if (typeTimerId !== null) {
      window.clearInterval(typeTimerId);
      typeTimerId = null;
    }
    if (autoTimerId !== null) {
      window.clearTimeout(autoTimerId);
      autoTimerId = null;
    }
  };

  const isLastStep = () =>
    sceneIdx === INTRO_PROLOGUE_SCENES.length - 1 &&
    lineIdx === INTRO_PROLOGUE_SCENES[sceneIdx].lines.length - 1;

  const scheduleAutoAdvanceIfEnabled = () => {
    if (!isAutoPlay) return;
    if (autoTimerId !== null) window.clearTimeout(autoTimerId);
    autoTimerId = window.setTimeout(() => {
      if (!isTyping) {
        advanceNext();
      }
    }, 2400);
  };

  const finishTypewriterImmediately = () => {
    if (typeTimerId !== null) {
      window.clearInterval(typeTimerId);
      typeTimerId = null;
    }
    isTyping = false;
    if (textEl) textEl.textContent = fullLineText;
    scheduleAutoAdvanceIfEnabled();
  };

  const renderCurrentStep = (animateSceneChange = false) => {
    clearTimers();
    const scene = INTRO_PROLOGUE_SCENES[sceneIdx];
    const line = scene.lines[lineIdx];
    if (!scene || !line) return;

    if (rootEl) {
      rootEl.className = `prologue-cutscene-root theme-${scene.ambientTheme}`;
    }

    if (artEl && animateSceneChange) {
      artEl.classList.remove('is-ken-burns');
      artEl.style.backgroundImage = `url('${scene.imageUrl}')`;
      void artEl.offsetWidth;
      artEl.classList.add('is-ken-burns');
    } else if (artEl) {
      artEl.style.backgroundImage = `url('${scene.imageUrl}')`;
    }

    if (chapterPillEl) {
      chapterPillEl.innerHTML = `
        <span class="ch-num">ฉากที่ ${scene.sceneNumber}/${INTRO_PROLOGUE_SCENES.length}</span>
        <span class="ch-title">${escapeHtml(scene.title)}</span>
      `;
    }

    if (dotsEl) {
      dotsEl.querySelectorAll('.scene-dot').forEach((d, idx) => {
        d.classList.toggle('active', idx === sceneIdx);
        d.classList.toggle('done', idx < sceneIdx);
      });
    }

    const spkName = formatPrologueText(line.speaker, playerName);
    fullLineText = formatPrologueText(line.text, playerName);

    if (speakerBadgeEl) {
      speakerBadgeEl.className = `prologue-speaker-badge tone-${line.speakerTone}`;
    }
    if (speakerIconEl) speakerIconEl.textContent = line.speakerIcon;
    if (speakerNameEl) speakerNameEl.textContent = spkName;
    if (speakerRoleEl) speakerRoleEl.textContent = line.speakerRole || '';
    if (lineCounterEl) {
      lineCounterEl.textContent = `บทพูด ${lineIdx + 1} / ${scene.lines.length}`;
    }

    if (nextBtnEl) {
      nextBtnEl.innerHTML = isLastStep()
        ? '🥚 รับไข่อัญเชิญ 2 ฟอง & เริ่มการผจญภัย!'
        : 'อ่านต่อ ▶';
      nextBtnEl.classList.toggle('is-final-cta', isLastStep());
    }

    // Typewriter animation
    isTyping = true;
    charPos = 0;
    if (textEl) textEl.textContent = '';
    typeTimerId = window.setInterval(() => {
      charPos += 2;
      if (charPos >= fullLineText.length) {
        finishTypewriterImmediately();
      } else if (textEl) {
        textEl.textContent = fullLineText.slice(0, charPos);
      }
    }, 18);
  };

  const finishPrologue = () => {
    clearTimers();
    saveManager.markIntroPrologueSeen();
    audioManager.playSfx('sfx_upgrade_success');
    onCompletePrologue();
  };

  const advanceNext = () => {
    if (isTyping) {
      finishTypewriterImmediately();
      return;
    }
    audioManager.playSfx('sfx_ui_click');
    const scene = INTRO_PROLOGUE_SCENES[sceneIdx];
    if (lineIdx < scene.lines.length - 1) {
      lineIdx++;
      renderCurrentStep(false);
    } else if (sceneIdx < INTRO_PROLOGUE_SCENES.length - 1) {
      sceneIdx++;
      lineIdx = 0;
      renderCurrentStep(true);
    } else {
      finishPrologue();
    }
  };

  const goBack = () => {
    audioManager.playSfx('sfx_ui_click');
    if (lineIdx > 0) {
      lineIdx--;
      renderCurrentStep(false);
    } else if (sceneIdx > 0) {
      sceneIdx--;
      lineIdx = INTRO_PROLOGUE_SCENES[sceneIdx].lines.length - 1;
      renderCurrentStep(true);
    }
  };

  container.querySelector('#prologue-dialogue-panel')?.addEventListener('click', e => {
    const tgt = e.target as HTMLElement;
    if (tgt.closest('#btn-prologue-next')) return;
    advanceNext();
  });

  nextBtnEl?.addEventListener('click', e => {
    e.stopPropagation();
    advanceNext();
  });

  container.querySelector('#btn-prologue-prev')?.addEventListener('click', e => {
    e.stopPropagation();
    goBack();
  });

  autoBtnEl?.addEventListener('click', e => {
    e.stopPropagation();
    isAutoPlay = !isAutoPlay;
    autoBtnEl.classList.toggle('active', isAutoPlay);
    autoBtnEl.textContent = isAutoPlay ? '⏸ AUTO ON' : '▶ AUTO';
    if (isAutoPlay && !isTyping) {
      scheduleAutoAdvanceIfEnabled();
    } else if (!isAutoPlay && autoTimerId !== null) {
      window.clearTimeout(autoTimerId);
      autoTimerId = null;
    }
  });

  container.querySelector('#btn-prologue-skip')?.addEventListener('click', e => {
    e.stopPropagation();
    finishPrologue();
  });

  renderCurrentStep(true);

  return () => {
    clearTimers();
  };
}

// ============================================================================
// 4B. CHAPTER ENDING CUTSCENE PLAYER (คัทซีนเนื้อเรื่องจบบทที่ 1–4)
// ============================================================================

export function renderChapterCutsceneHtml(
  cutscene: ChapterCutsceneData,
  playerName: string
): string {
  const firstLine = cutscene.lines[0];
  const formattedSpeaker = formatPrologueText(firstLine.speaker, playerName);
  const formattedText = formatPrologueText(firstLine.text, playerName);

  return `
    <div class="prologue-cutscene-root theme-${cutscene.ambientTheme}" id="chapter-cutscene-root">
      <div class="prologue-art-viewport">
        <div
          class="prologue-art-image is-ken-burns"
          id="ch-cutscene-art-image"
          style="background-image: url('${cutscene.imageUrl}');"
        ></div>
        <div class="prologue-vignette-overlay"></div>

        <div class="prologue-top-bar">
          <div class="prologue-chapter-pill">
            <span class="ch-num">บทที่ ${cutscene.chapter}</span>
            <span class="ch-title">${escapeHtml(cutscene.title)}</span>
          </div>
          <div class="prologue-scene-dots" id="ch-cutscene-dots">
            ${cutscene.lines
              .map((_, idx) => `<span class="scene-dot ${idx === 0 ? 'active' : ''}" data-line-idx="${idx}"></span>`)
              .join('')}
          </div>
          <div class="prologue-top-actions">
            <button type="button" class="btn-prologue-ctrl" id="btn-ch-cutscene-prev" title="ย้อนกลับ">◀ ย้อน</button>
            <button type="button" class="btn-prologue-ctrl" id="btn-ch-cutscene-auto" title="เล่นอัตโนมัติ">▶ AUTO</button>
            <button type="button" class="btn-prologue-ctrl skip" id="btn-ch-cutscene-skip" title="ข้ามคัทซีน">ข้าม ⏭</button>
          </div>
        </div>
      </div>

      <div class="prologue-dialogue-panel" id="ch-cutscene-dialogue-panel" role="button" tabindex="0">
        <div class="prologue-speaker-row">
          <div class="prologue-speaker-badge tone-${firstLine.speakerTone}" id="ch-cutscene-speaker-badge">
            <span class="spk-icon" id="ch-cutscene-speaker-icon">${firstLine.speakerIcon}</span>
            <span class="spk-name" id="ch-cutscene-speaker-name">${escapeHtml(formattedSpeaker)}</span>
            <span class="spk-role" id="ch-cutscene-speaker-role">${escapeHtml(firstLine.speakerRole || '')}</span>
          </div>
          <div class="prologue-line-counter" id="ch-cutscene-line-counter">บทพูด 1 / ${cutscene.lines.length}</div>
        </div>

        <div class="prologue-dialogue-text" id="ch-cutscene-dialogue-text">${escapeHtml(formattedText)}</div>

        <div class="prologue-dialogue-footer">
          <span class="prologue-starter-gift-hint">${escapeHtml(cutscene.footerHint)}</span>
          <button type="button" class="btn-prologue-next" id="btn-ch-cutscene-next">
            อ่านต่อ ▶
          </button>
        </div>
      </div>
    </div>
  `;
}

export function bindChapterCutsceneEvents(
  container: HTMLElement,
  cutscene: ChapterCutsceneData,
  playerName: string,
  onComplete: () => void
): () => void {
  let lineIdx = 0;
  let isTyping = false;
  let fullLineText = '';
  let charPos = 0;
  let typeTimerId: number | null = null;
  let autoTimerId: number | null = null;
  let isAutoPlay = false;

  const dotsEl = container.querySelector<HTMLElement>('#ch-cutscene-dots');
  const speakerBadgeEl = container.querySelector<HTMLElement>('#ch-cutscene-speaker-badge');
  const speakerIconEl = container.querySelector<HTMLElement>('#ch-cutscene-speaker-icon');
  const speakerNameEl = container.querySelector<HTMLElement>('#ch-cutscene-speaker-name');
  const speakerRoleEl = container.querySelector<HTMLElement>('#ch-cutscene-speaker-role');
  const lineCounterEl = container.querySelector<HTMLElement>('#ch-cutscene-line-counter');
  const textEl = container.querySelector<HTMLElement>('#ch-cutscene-dialogue-text');
  const nextBtnEl = container.querySelector<HTMLButtonElement>('#btn-ch-cutscene-next');
  const autoBtnEl = container.querySelector<HTMLButtonElement>('#btn-ch-cutscene-auto');

  const clearTimers = () => {
    if (typeTimerId !== null) {
      window.clearInterval(typeTimerId);
      typeTimerId = null;
    }
    if (autoTimerId !== null) {
      window.clearTimeout(autoTimerId);
      autoTimerId = null;
    }
  };

  const isLastStep = () => lineIdx === cutscene.lines.length - 1;

  const scheduleAutoAdvanceIfEnabled = () => {
    if (!isAutoPlay) return;
    if (autoTimerId !== null) window.clearTimeout(autoTimerId);
    autoTimerId = window.setTimeout(() => {
      if (!isTyping) advanceNext();
    }, 2400);
  };

  const finishTypewriterImmediately = () => {
    if (typeTimerId !== null) {
      window.clearInterval(typeTimerId);
      typeTimerId = null;
    }
    isTyping = false;
    if (textEl) textEl.textContent = fullLineText;
    scheduleAutoAdvanceIfEnabled();
  };

  const renderStep = () => {
    clearTimers();
    const line = cutscene.lines[lineIdx];
    if (!line) return;

    if (dotsEl) {
      dotsEl.querySelectorAll('.scene-dot').forEach((d, idx) => {
        d.classList.toggle('active', idx === lineIdx);
        d.classList.toggle('done', idx < lineIdx);
      });
    }

    const spkName = formatPrologueText(line.speaker, playerName);
    fullLineText = formatPrologueText(line.text, playerName);

    if (speakerBadgeEl) speakerBadgeEl.className = `prologue-speaker-badge tone-${line.speakerTone}`;
    if (speakerIconEl) speakerIconEl.textContent = line.speakerIcon;
    if (speakerNameEl) speakerNameEl.textContent = spkName;
    if (speakerRoleEl) speakerRoleEl.textContent = line.speakerRole || '';
    if (lineCounterEl) lineCounterEl.textContent = `บทพูด ${lineIdx + 1} / ${cutscene.lines.length}`;

    if (nextBtnEl) {
      nextBtnEl.innerHTML = isLastStep() ? escapeHtml(cutscene.ctaLabel) : 'อ่านต่อ ▶';
      nextBtnEl.classList.toggle('is-final-cta', isLastStep());
    }

    isTyping = true;
    charPos = 0;
    if (textEl) textEl.textContent = '';
    typeTimerId = window.setInterval(() => {
      charPos += 2;
      if (charPos >= fullLineText.length) {
        finishTypewriterImmediately();
      } else if (textEl) {
        textEl.textContent = fullLineText.slice(0, charPos);
      }
    }, 18);
  };

  const finishCutscene = () => {
    clearTimers();
    audioManager.playSfx('sfx_upgrade_success');
    onComplete();
  };

  const advanceNext = () => {
    if (isTyping) {
      finishTypewriterImmediately();
      return;
    }
    audioManager.playSfx('sfx_ui_click');
    if (lineIdx < cutscene.lines.length - 1) {
      lineIdx++;
      renderStep();
    } else {
      finishCutscene();
    }
  };

  const goBack = () => {
    if (lineIdx <= 0) return;
    audioManager.playSfx('sfx_ui_click');
    lineIdx--;
    renderStep();
  };

  container.querySelector('#ch-cutscene-dialogue-panel')?.addEventListener('click', e => {
    const tgt = e.target as HTMLElement;
    if (tgt.closest('#btn-ch-cutscene-next')) return;
    advanceNext();
  });

  nextBtnEl?.addEventListener('click', e => {
    e.stopPropagation();
    advanceNext();
  });

  container.querySelector('#btn-ch-cutscene-prev')?.addEventListener('click', e => {
    e.stopPropagation();
    goBack();
  });

  autoBtnEl?.addEventListener('click', e => {
    e.stopPropagation();
    isAutoPlay = !isAutoPlay;
    autoBtnEl.classList.toggle('active', isAutoPlay);
    autoBtnEl.textContent = isAutoPlay ? '⏸ AUTO ON' : '▶ AUTO';
    if (isAutoPlay && !isTyping) {
      scheduleAutoAdvanceIfEnabled();
    } else if (!isAutoPlay && autoTimerId !== null) {
      window.clearTimeout(autoTimerId);
      autoTimerId = null;
    }
  });

  container.querySelector('#btn-ch-cutscene-skip')?.addEventListener('click', e => {
    e.stopPropagation();
    finishCutscene();
  });

  renderStep();

  return () => {
    clearTimers();
  };
}

// ============================================================================
// 5. GUIDED ONBOARDING COACH BAR & SPOTLIGHT HIGHLIGHT (6 ขั้นตอน)
// ============================================================================

export function renderOnboardingCoachBarHtml(info: OnboardingStateInfo, currentTab: string): string {
  if (!info.isActive) return '';

  const stepsPillsHtml = Array.from({ length: info.totalSteps }, (_, idx) => {
    const num = idx + 1;
    const statusClass = num < info.stepIndex ? 'done' : num === info.stepIndex ? 'current' : 'pending';
    return `<span class="onboard-step-dot ${statusClass}">${num < info.stepIndex ? '✓' : num}</span>`;
  }).join('');

  const needTabSwitch = info.targetTab && info.targetTab !== currentTab;

  return `
    <div class="onboarding-coach-banner" id="onboarding-coach-banner" data-step-id="${info.stepId}">
      <div class="onboard-coach-left">
        <div class="onboard-avatar-badge">🦉</div>
        <div class="onboard-text-col">
          <div class="onboard-top-row">
            <span class="onboard-tag">คู่มือผู้อัญเชิญใหม่</span>
            <div class="onboard-dots-row">${stepsPillsHtml}</div>
            <strong class="onboard-step-title">${escapeHtml(info.title)}</strong>
          </div>
          <div class="onboard-instruction">${escapeHtml(info.instruction)}</div>
        </div>
      </div>
      <div class="onboard-coach-actions">
        <button type="button" class="btn-onboard-go pulse-btn" id="btn-onboarding-focus-action" data-target-tab="${escapeHtml(info.targetTab)}">
          ${needTabSwitch ? '🎯 พาไปเมนูนี้ทันที' : '✨ ชี้เป้าปุ่มที่ต้องกด'}
        </button>
        <button type="button" class="btn-onboard-skip" id="btn-onboarding-skip-all" title="ปิดคำแนะนำการสอน">
          ข้ามการสอน
        </button>
      </div>
    </div>
  `;
}

export function applyOnboardingSpotlightInDom(
  root: HTMLElement | Document,
  info: OnboardingStateInfo
): void {
  root.querySelectorAll('.onboarding-spotlight-target').forEach(el => {
    el.classList.remove('onboarding-spotlight-target');
  });
  if (!info.isActive || !info.spotlightSelector) return;

  try {
    const matches = root.querySelectorAll<HTMLElement>(info.spotlightSelector);
    matches.forEach((el, idx) => {
      if (idx < 3) {
        el.classList.add('onboarding-spotlight-target');
      }
    });
  } catch {
    // Ignore selector error
  }
}
