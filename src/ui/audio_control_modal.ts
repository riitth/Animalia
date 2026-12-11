/**
 * Audio Settings Modal & Quick Mute Controls (Phase 1)
 * หน้าต่างตั้งค่าระบบเสียง (BGM / SFX / Mute / Jukebox Preview)
 * และปุ่มเปิด-ปิดเสียงด่วนบน Header หน้าหลัก และ Top HUD ในฉากต่อสู้
 */

import {
  audioManager,
  BGM_TRACK_METADATA,
  type BgmTrackId,
} from '../engine/audio_manager';

export const AUDIO_MODAL_OVERLAY_ID = 'audio-settings-modal-overlay';

let activeAudioModalCleanup: (() => void) | null = null;

/**
 * เรนเดอร์ปุ่มควบคุมเสียงด่วนสำหรับแถบ Header หน้าหลัก
 */
export function renderHeaderAudioControlsHtml(): string {
  const s = audioManager.getSettings();
  const icon = s.isMuted ? '🔇' : '🔊';
  const muteLabel = s.isMuted ? 'เปิดเสียง' : 'ปิดเสียง';

  return `
    <div class="audio-quick-controls">
      <button
        type="button"
        class="btn btn-xs btn-outline audio-mute-toggle-btn ${s.isMuted ? 'is-muted' : ''}"
        id="btn-header-mute-toggle"
        title="${muteLabel} (คลิกเพื่อสลับเปิด/ปิดเสียงทั้งหมด)"
        aria-label="${muteLabel}"
      >
        <span class="audio-mute-icon">${icon}</span>
      </button>
      <button
        type="button"
        class="btn btn-xs btn-outline audio-settings-open-btn"
        id="btn-header-audio-settings"
        title="ตั้งค่าระดับเสียงเพลงประกอบ (BGM) และเอฟเฟกต์ (SFX)"
      >
        🎵 เสียง
      </button>
    </div>
  `;
}

/**
 * เรนเดอร์ปุ่มสลับเปิด/ปิดเสียงด่วนบน Top HUD ในฉากต่อสู้
 */
export function renderBattleHudMuteButtonHtml(): string {
  const s = audioManager.getSettings();
  const icon = s.isMuted ? '🔇' : '🔊';
  const label = s.isMuted ? 'เสียง: ปิด' : 'เสียง: เปิด';

  return `
    <button
      type="button"
      class="btn-hud-action btn-audio-mute audio-mute-toggle-btn ${s.isMuted ? 'is-muted' : ''}"
      id="btn-battle-mute-toggle"
      title="สลับเปิด/ปิดเสียงด่วน"
    >
      <span class="audio-mute-icon">${icon}</span> <span class="audio-mute-text">${label}</span>
    </button>
  `;
}

/**
 * ซิงก์ไอคอนและสถานะของปุ่มเปิด/ปิดเสียงทั้งหมดในหน้าจอให้ตรงกับ audioManager
 */
export function syncAudioMuteButtonsInDom(root: ParentNode = typeof document !== 'undefined' ? document : ({} as ParentNode)): void {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  const s = audioManager.getSettings();
  const icon = s.isMuted ? '🔇' : '🔊';
  const battleText = s.isMuted ? 'เสียง: ปิด' : 'เสียง: เปิด';

  root.querySelectorAll<HTMLElement>('.audio-mute-toggle-btn').forEach(btn => {
    btn.classList.toggle('is-muted', s.isMuted);
    const iconEl = btn.querySelector('.audio-mute-icon');
    if (iconEl) iconEl.textContent = icon;
    const textEl = btn.querySelector('.audio-mute-text');
    if (textEl) textEl.textContent = battleText;
  });
}

/**
 * สร้าง HTML ของหน้าต่างตั้งค่าระบบเสียง (Audio Settings Modal)
 */
export function renderAudioSettingsModalHtml(): string {
  const s = audioManager.getSettings();
  const bgmPct = Math.round(s.bgmVolume * 100);
  const sfxPct = Math.round(s.sfxVolume * 100);
  const currentBgm = audioManager.getCurrentBgmTrack() || 'bgm_hub_sanctuary';
  const currentMeta = BGM_TRACK_METADATA[currentBgm];

  const trackOptionsHtml = (Object.keys(BGM_TRACK_METADATA) as BgmTrackId[])
    .map(trackId => {
      const m = BGM_TRACK_METADATA[trackId];
      const isSelected = trackId === currentBgm;
      return `
        <button
          type="button"
          class="audio-track-pill ${isSelected ? 'active' : ''}"
          data-bgm-track="${trackId}"
          title="${m.subtitle}"
        >
          <span class="track-pill-icon">${isSelected ? '▶️' : '🎵'}</span>
          <span class="track-pill-title">${m.title}</span>
        </button>
      `;
    })
    .join('');

  return `
    <div class="modal-backdrop audio-settings-backdrop" id="${AUDIO_MODAL_OVERLAY_ID}" role="dialog" aria-modal="true" aria-labelledby="audio-modal-title">
      <div class="audio-settings-modal">
        <div class="modal-header">
          <div>
            <div class="modal-chapter-tag">🔊 AUDIO &amp; SOUND SYSTEM</div>
            <h2 class="modal-stage-title" id="audio-modal-title">ตั้งค่าระบบเสียงและดนตรีประกอบ</h2>
          </div>
          <button type="button" class="modal-close-btn" id="btn-close-audio-modal" title="ปิดหน้าต่าง">✕</button>
        </div>

        <div class="audio-modal-body">
          <!-- Master Mute Row -->
          <div class="audio-master-row ${s.isMuted ? 'is-muted' : ''}" id="audio-master-status-box">
            <div class="master-info">
              <span class="master-icon" id="audio-modal-master-icon">${s.isMuted ? '🔇' : '🔊'}</span>
              <div>
                <div class="master-title" id="audio-modal-master-title">
                  ${s.isMuted ? 'ปิดเสียงทั้งหมดอยู่ (Muted)' : 'ระบบเสียงเปิดใช้งานปกติ'}
                </div>
                <div class="master-sub">สามารถปรับความดังของเพลงประกอบและเอฟเฟกต์แยกกันได้อย่างอิสระ</div>
              </div>
            </div>
            <button
              type="button"
              class="btn btn-sm ${s.isMuted ? 'btn-primary' : 'btn-outline'}"
              id="btn-modal-toggle-mute"
            >
              ${s.isMuted ? '🔊 เปิดเสียงกลับมา' : '🔇 ปิดเสียงทั้งหมด'}
            </button>
          </div>

          <!-- BGM Volume Slider -->
          <div class="audio-slider-card">
            <div class="slider-header-row">
              <label for="rng-bgm-volume" class="slider-label">
                <span>🎼 เพลงประกอบฉากหลัง (BGM)</span>
              </label>
              <strong class="slider-val-badge" id="lbl-bgm-volume-pct">${bgmPct}%</strong>
            </div>
            <input
              type="range"
              id="rng-bgm-volume"
              class="audio-range-input"
              min="0"
              max="100"
              step="1"
              value="${bgmPct}"
            />
            <div class="slider-hint">ควบคุมความดังของดนตรีหน้าเมนูหลัก เพลงประจำบทที่ 1–20 และเพลงบอส</div>
          </div>

          <!-- SFX Volume Slider -->
          <div class="audio-slider-card">
            <div class="slider-header-row">
              <label for="rng-sfx-volume" class="slider-label">
                <span>⚔️ เสียงเอฟเฟกต์การต่อสู้และระบบ (SFX)</span>
              </label>
              <strong class="slider-val-badge" id="lbl-sfx-volume-pct">${sfxPct}%</strong>
            </div>
            <input
              type="range"
              id="rng-sfx-volume"
              class="audio-range-input"
              min="0"
              max="100"
              step="1"
              value="${sfxPct}"
            />
            <div class="slider-hint">ควบคุมเสียงโจมตี สกิลธาตุ ท่าไม้ตาย เสียงชนะ/แพ้ และเสียงปุ่มกด</div>

            <div class="sfx-preview-row">
              <span class="preview-lbl">ทดสอบเอฟเฟกต์:</span>
              <button type="button" class="btn btn-xs btn-outline btn-test-sfx" data-sfx="sfx_hit_crit">💥 คริติคอล</button>
              <button type="button" class="btn btn-xs btn-outline btn-test-sfx" data-sfx="sfx_skill_fire">🔥 สกิลไฟ</button>
              <button type="button" class="btn btn-xs btn-outline btn-test-sfx" data-sfx="sfx_sig_cutin">⚡ ท่าไม้ตาย</button>
              <button type="button" class="btn btn-xs btn-outline btn-test-sfx" data-sfx="sfx_victory_fanfare">🏆 ชัยชนะ</button>
              <button type="button" class="btn btn-xs btn-outline btn-test-sfx" data-sfx="sfx_defeat_jingle">💀 พ่ายแพ้</button>
            </div>
          </div>

          <!-- Enhance Success & Fail SFX Settings Card -->
          <div class="audio-slider-card audio-enhance-sfx-card">
            <div class="slider-header-row">
              <span class="slider-label"><span>🔨 ตั้งค่าเสียงตอนตีบวกเสริมพลัง</span></span>
              <span class="audio-enhance-sfx-sub">เปิด-ปิดแยกเสียงตีบวกสำเร็จและล้มเหลวได้อิสระ</span>
            </div>
            <div class="audio-enhance-sfx-list">
              <div class="audio-enhance-sfx-row">
                <label class="audio-enhance-toggle-label" for="chk-enhance-success-sfx">
                  <input
                    type="checkbox"
                    id="chk-enhance-success-sfx"
                    ${s.enhanceSuccessSfxEnabled ? 'checked' : ''}
                  />
                  <span class="audio-enhance-sfx-title">✨ เสียงตีบวกสำเร็จ</span>
                  <span class="audio-enhance-state-pill ${s.enhanceSuccessSfxEnabled ? 'is-on' : 'is-off'}" id="lbl-enhance-success-state">
                    ${s.enhanceSuccessSfxEnabled ? 'เปิด' : 'ปิด'}
                  </span>
                </label>
                <button
                  type="button"
                  class="btn btn-xs btn-outline btn-test-sfx"
                  data-sfx="sfx_enhance_success"
                  title="ทดสอบฟังเสียงตีบวกสำเร็จ"
                >
                  🔊 ทดสอบ
                </button>
              </div>

              <div class="audio-enhance-sfx-row">
                <label class="audio-enhance-toggle-label" for="chk-enhance-fail-sfx">
                  <input
                    type="checkbox"
                    id="chk-enhance-fail-sfx"
                    ${s.enhanceFailSfxEnabled ? 'checked' : ''}
                  />
                  <span class="audio-enhance-sfx-title">💥 เสียงตีบวกล้มเหลว</span>
                  <span class="audio-enhance-state-pill ${s.enhanceFailSfxEnabled ? 'is-on' : 'is-off'}" id="lbl-enhance-fail-state">
                    ${s.enhanceFailSfxEnabled ? 'เปิด' : 'ปิด'}
                  </span>
                </label>
                <button
                  type="button"
                  class="btn btn-xs btn-outline btn-test-sfx"
                  data-sfx="sfx_enhance_fail"
                  title="ทดสอบฟังเสียงตีบวกล้มเหลว"
                >
                  🔊 ทดสอบ
                </button>
              </div>
            </div>
          </div>

          <!-- BGM Track Preview / Jukebox -->
          <div class="audio-jukebox-card">
            <div class="jukebox-header">
              <span>🎧 ทดสอบฟังเพลงประกอบแต่ละฉาก (BGM Preview)</span>
              <span class="jukebox-current" id="lbl-current-bgm-title">กำลังเลือก: ${currentMeta.title}</span>
            </div>
            <div class="jukebox-tracks-grid">
              ${trackOptionsHtml}
            </div>
          </div>
        </div>

        <div class="modal-footer audio-modal-footer">
          <button type="button" class="btn btn-outline btn-sm" id="btn-reset-audio-defaults">
            🔄 คืนค่าเริ่มต้น
          </button>
          <button type="button" class="btn btn-primary btn-sm" id="btn-done-audio-modal">
            ✓ เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * ปิดหน้าต่างตั้งค่าเสียงหากเปิดค้างอยู่
 */
export function closeAudioSettingsModal(): void {
  if (activeAudioModalCleanup) {
    activeAudioModalCleanup();
    activeAudioModalCleanup = null;
  }
  if (typeof document !== 'undefined') {
    document.getElementById(AUDIO_MODAL_OVERLAY_ID)?.remove();
  }
}

/**
 * เปิดหน้าต่างตั้งค่าระบบเสียง (Audio Settings Modal)
 */
export function openAudioSettingsModal(options: { onClose?: () => void } = {}): void {
  closeAudioSettingsModal();
  if (typeof document === 'undefined' || !document.body) return;

  audioManager.unlockAudioContext();
  audioManager.playSfx('sfx_ui_modal');

  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderAudioSettingsModalHtml().trim();
  const overlayEl = wrapper.firstElementChild as HTMLElement | null;
  if (!overlayEl) return;

  document.body.appendChild(overlayEl);

  const syncModalState = () => {
    const s = audioManager.getSettings();
    const bgmPct = Math.round(s.bgmVolume * 100);
    const sfxPct = Math.round(s.sfxVolume * 100);

    const masterBox = overlayEl.querySelector('#audio-master-status-box');
    const masterIcon = overlayEl.querySelector('#audio-modal-master-icon');
    const masterTitle = overlayEl.querySelector('#audio-modal-master-title');
    const muteBtn = overlayEl.querySelector<HTMLButtonElement>('#btn-modal-toggle-mute');
    const bgmRange = overlayEl.querySelector<HTMLInputElement>('#rng-bgm-volume');
    const sfxRange = overlayEl.querySelector<HTMLInputElement>('#rng-sfx-volume');
    const bgmLbl = overlayEl.querySelector('#lbl-bgm-volume-pct');
    const sfxLbl = overlayEl.querySelector('#lbl-sfx-volume-pct');
    const enhSuccChk = overlayEl.querySelector<HTMLInputElement>('#chk-enhance-success-sfx');
    const enhFailChk = overlayEl.querySelector<HTMLInputElement>('#chk-enhance-fail-sfx');
    const enhSuccLbl = overlayEl.querySelector('#lbl-enhance-success-state');
    const enhFailLbl = overlayEl.querySelector('#lbl-enhance-fail-state');

    masterBox?.classList.toggle('is-muted', s.isMuted);
    if (masterIcon) masterIcon.textContent = s.isMuted ? '🔇' : '🔊';
    if (masterTitle) {
      masterTitle.textContent = s.isMuted ? 'ปิดเสียงทั้งหมดอยู่ (Muted)' : 'ระบบเสียงเปิดใช้งานปกติ';
    }
    if (muteBtn) {
      muteBtn.textContent = s.isMuted ? '🔊 เปิดเสียงกลับมา' : '🔇 ปิดเสียงทั้งหมด';
      muteBtn.classList.toggle('btn-primary', s.isMuted);
      muteBtn.classList.toggle('btn-outline', !s.isMuted);
    }
    if (bgmRange && Number(bgmRange.value) !== bgmPct) bgmRange.value = String(bgmPct);
    if (sfxRange && Number(sfxRange.value) !== sfxPct) sfxRange.value = String(sfxPct);
    if (bgmLbl) bgmLbl.textContent = `${bgmPct}%`;
    if (sfxLbl) sfxLbl.textContent = `${sfxPct}%`;
    if (enhSuccChk) enhSuccChk.checked = s.enhanceSuccessSfxEnabled;
    if (enhFailChk) enhFailChk.checked = s.enhanceFailSfxEnabled;
    if (enhSuccLbl) {
      enhSuccLbl.textContent = s.enhanceSuccessSfxEnabled ? 'เปิด' : 'ปิด';
      enhSuccLbl.classList.toggle('is-on', s.enhanceSuccessSfxEnabled);
      enhSuccLbl.classList.toggle('is-off', !s.enhanceSuccessSfxEnabled);
    }
    if (enhFailLbl) {
      enhFailLbl.textContent = s.enhanceFailSfxEnabled ? 'เปิด' : 'ปิด';
      enhFailLbl.classList.toggle('is-on', s.enhanceFailSfxEnabled);
      enhFailLbl.classList.toggle('is-off', !s.enhanceFailSfxEnabled);
    }

    syncAudioMuteButtonsInDom();
  };

  const handleClose = () => {
    audioManager.playSfx('sfx_ui_click');
    closeAudioSettingsModal();
    options.onClose?.();
  };

  overlayEl.querySelector('#btn-close-audio-modal')?.addEventListener('click', handleClose);
  overlayEl.querySelector('#btn-done-audio-modal')?.addEventListener('click', handleClose);
  overlayEl.addEventListener('click', e => {
    if (e.target === overlayEl) handleClose();
  });

  overlayEl.querySelector('#btn-modal-toggle-mute')?.addEventListener('click', () => {
    const nowMuted = audioManager.toggleMute();
    if (!nowMuted) {
      audioManager.playSfx('sfx_ui_click');
    }
    syncModalState();
  });

  const bgmInput = overlayEl.querySelector<HTMLInputElement>('#rng-bgm-volume');
  bgmInput?.addEventListener('input', () => {
    const val = Number(bgmInput.value) / 100;
    if (audioManager.getSettings().isMuted && val > 0) {
      audioManager.setMuted(false);
    }
    audioManager.setBgmVolume(val);
    syncModalState();
  });

  const sfxInput = overlayEl.querySelector<HTMLInputElement>('#rng-sfx-volume');
  sfxInput?.addEventListener('input', () => {
    const val = Number(sfxInput.value) / 100;
    if (audioManager.getSettings().isMuted && val > 0) {
      audioManager.setMuted(false);
    }
    audioManager.setSfxVolume(val);
    syncModalState();
  });
  sfxInput?.addEventListener('change', () => {
    audioManager.playSfx('sfx_ui_click');
  });

  overlayEl.querySelector<HTMLInputElement>('#chk-enhance-success-sfx')?.addEventListener('change', e => {
    const checked = (e.currentTarget as HTMLInputElement).checked;
    audioManager.setEnhanceSuccessSfxEnabled(checked);
    if (checked) {
      audioManager.playSfx('sfx_enhance_success', { ignoreCategoryToggle: true });
    }
    syncModalState();
  });

  overlayEl.querySelector<HTMLInputElement>('#chk-enhance-fail-sfx')?.addEventListener('change', e => {
    const checked = (e.currentTarget as HTMLInputElement).checked;
    audioManager.setEnhanceFailSfxEnabled(checked);
    if (checked) {
      audioManager.playSfx('sfx_enhance_fail', { ignoreCategoryToggle: true });
    }
    syncModalState();
  });

  overlayEl.querySelectorAll<HTMLButtonElement>('.btn-test-sfx').forEach(btn => {
    btn.addEventListener('click', () => {
      const sfxId = btn.dataset.sfx as any;
      if (sfxId) {
        if (audioManager.getSettings().isMuted) {
          audioManager.setMuted(false);
          syncModalState();
        }
        audioManager.playSfx(sfxId, { ignoreCategoryToggle: true });
      }
    });
  });

  overlayEl.querySelectorAll<HTMLButtonElement>('.audio-track-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      const trackId = btn.dataset.bgmTrack as BgmTrackId | undefined;
      if (!trackId) return;
      if (audioManager.getSettings().isMuted) {
        audioManager.setMuted(false);
      }
      audioManager.playBgm(trackId, { forceRestart: true });
      overlayEl.querySelectorAll('.audio-track-pill').forEach(p => {
        const isCurrent = (p as HTMLElement).dataset.bgmTrack === trackId;
        p.classList.toggle('active', isCurrent);
        const iconSpan = p.querySelector('.track-pill-icon');
        if (iconSpan) iconSpan.textContent = isCurrent ? '▶️' : '🎵';
      });
      const currentLbl = overlayEl.querySelector('#lbl-current-bgm-title');
      if (currentLbl) {
        currentLbl.textContent = `กำลังเลือก: ${BGM_TRACK_METADATA[trackId].title}`;
      }
      syncModalState();
    });
  });

  overlayEl.querySelector('#btn-reset-audio-defaults')?.addEventListener('click', () => {
    audioManager.resetSettings();
    audioManager.playSfx('sfx_ui_click');
    syncModalState();
  });

  const keyHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      handleClose();
    }
  };
  document.addEventListener('keydown', keyHandler);

  activeAudioModalCleanup = () => {
    document.removeEventListener('keydown', keyHandler);
    overlayEl.remove();
  };
}

