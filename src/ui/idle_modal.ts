import {
  idleManager,
  formatIdleDurationMs,
  IDLE_FULL_RATE_HOURS,
  IDLE_HOURGLASS_BONUS_HOURS,
  IDLE_INSTANT_TICKET_HOURS,
  IDLE_LANTERN_BONUS_PCT,
  IDLE_LANTERN_DURATION_HOURS,
  IDLE_MAX_CAP_HOURS,
  IDLE_OVERTIME_RATE_MULT,
  type IdleSnapshot,
} from '../engine/idle_manager';
import { audioManager } from '../engine/audio_manager';
import { showToast } from './toast';
import { renderResourceIconHtml } from '../engine/storage_manager';

const IDLE_MODAL_HOST_ID = 'idle-harvest-modal-host';
let liveTickTimer: number | null = null;

function stopIdleModalTimer(): void {
  if (liveTickTimer !== null) {
    window.clearInterval(liveTickTimer);
    liveTickTimer = null;
  }
}

export function closeIdleHarvestModal(): void {
  stopIdleModalTimer();
  const host = document.getElementById(IDLE_MODAL_HOST_ID);
  if (host) host.remove();
}

export function renderIdleModalBodyHtml(snap: IdleSnapshot): string {
  const capLabel = `${snap.effectiveCapHours} ชม.${snap.bonusCapHours > 0 ? ` (ฐาน ${snap.baseCapHours} + ขยาย ${snap.bonusCapHours})` : ''}`;
  const elapsedStr = formatIdleDurationMs(snap.elapsedMs);
  const capStr = `${String(snap.effectiveCapHours).padStart(2, '0')}:00:00`;
  const fillPct = Math.max(0, Math.min(100, Math.round(snap.fillPct * 10) / 10));
  const boostActive = Boolean(snap.activeBoost);
  const boostLeftStr = boostActive ? formatIdleDurationMs(snap.boostRemainingMs) : '';

  const instantGoldPreview = Math.floor(snap.rates.goldPerHour * IDLE_INSTANT_TICKET_HOURS);
  const instantFoodPreview = Math.floor(snap.rates.foodPerHour * IDLE_INSTANT_TICKET_HOURS);

  const lockedBanner = !snap.isUnlocked
    ? `
      <div class="idle-locked-banner">
        <strong>🔒 แคมป์เก็บเกี่ยวยังไม่ปลดล็อก</strong>
        <span>เงื่อนไขปลดล็อก: ${snap.unlockRequirementText}</span>
      </div>
    `
    : '';

  return `
    <div class="modal-backdrop idle-modal-backdrop" id="idle-modal-backdrop">
      <div class="modal-dialog idle-modal-dialog" role="dialog" aria-modal="true" aria-label="แคมป์เก็บเกี่ยวอัตโนมัติ">
        <div class="idle-modal-header">
          <div class="idle-modal-title-wrap">
            <span class="idle-modal-icon">${renderResourceIconHtml('idle_camp_chest', '🏕️', 'idle-modal-icon-img')}</span>
            <div>
              <h3 class="idle-modal-title">แคมป์เก็บเกี่ยวอัตโนมัติ (Idle)</h3>
              <p class="idle-modal-sub">ฟาร์มทองและเสบียงเนื้อต่อเนื่องแม้ปิดเกม • อัตราขึ้นอยู่กับเลเวลนักผจญภัย</p>
            </div>
          </div>
          <button type="button" class="idle-modal-close" id="btn-idle-modal-close" aria-label="ปิดหน้าต่าง">✕</button>
        </div>

        ${lockedBanner}

        <div class="idle-rate-strip">
          <div class="idle-rate-pill is-lv">
            <span>🎖️ เลเวลนักผจญภัย</span>
            <strong>Lv.${snap.level}</strong>
          </div>
          <div class="idle-rate-pill is-gold">
            <span>${renderResourceIconHtml('gold', '🪙', 'idle-res-ico')} ทอง/ชม.</span>
            <strong>+${snap.rates.goldPerHour.toLocaleString()}${boostActive ? ` <em class="idle-boost-tag">+${snap.rates.boostPct}%</em>` : ''}</strong>
          </div>
          <div class="idle-rate-pill is-food">
            <span>${renderResourceIconHtml('food', '🍖', 'idle-res-ico')} เนื้อ/ชม.</span>
            <strong>+${snap.rates.foodPerHour.toLocaleString()}${boostActive ? ` <em class="idle-boost-tag">+${snap.rates.boostPct}%</em>` : ''}</strong>
          </div>
        </div>

        ${
          boostActive
            ? `
              <div class="idle-active-boost-bar">
                <span>🏮 กำลังเปิดใช้งาน <strong>ตะเกียงเก็บเกี่ยว +${IDLE_LANTERN_BONUS_PCT}%</strong></span>
                <span class="idle-boost-timer" id="idle-boost-timer">คงเหลือ ${boostLeftStr}</span>
              </div>
            `
            : ''
        }

        <div class="idle-progress-card ${snap.isFull ? 'is-full' : ''}">
          <div class="idle-progress-top">
            <span class="idle-progress-label">
              ${snap.isFull ? '✨ เก็บสะสมเต็มเพดานแล้ว!' : '⏱️ เวลาสะสมรอบปัจจุบัน'}
            </span>
            <span class="idle-progress-time" id="idle-elapsed-text">${elapsedStr} / ${capStr}</span>
          </div>
          <div class="idle-progress-track">
            <div class="idle-progress-fill" id="idle-progress-fill" style="width: ${fillPct}%;"></div>
          </div>
          <div class="idle-progress-meta">
            <span>เพดานรอบนี้: <strong>${capLabel}</strong></span>
            <span>${
              snap.isInOvertimeZone
                ? `🌙 ช่วงเกิน ${IDLE_FULL_RATE_HOURS} ชม. (อัตรา ${Math.round(IDLE_OVERTIME_RATE_MULT * 100)}%)`
                : `☀️ อัตราเต็ม 100% (0–${IDLE_FULL_RATE_HOURS} ชม.)`
            }</span>
          </div>
        </div>

        <div class="idle-reward-box">
          <div class="idle-reward-grid">
            <div class="idle-reward-tile is-gold">
              <div class="idle-reward-ico">${renderResourceIconHtml('gold', '🪙', 'idle-res-ico-lg')}</div>
              <div class="idle-reward-info">
                <span class="idle-reward-label">ทองสะสมพร้อมรับ</span>
                <strong class="idle-reward-val" id="idle-pending-gold">${snap.pendingGold.toLocaleString()}</strong>
              </div>
            </div>
            <div class="idle-reward-tile is-food">
              <div class="idle-reward-ico">${renderResourceIconHtml('food', '🍖', 'idle-res-ico-lg')}</div>
              <div class="idle-reward-info">
                <span class="idle-reward-label">เสบียงเนื้อพร้อมรับ</span>
                <strong class="idle-reward-val" id="idle-pending-food">${snap.pendingFood.toLocaleString()}</strong>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="btn btn-primary idle-claim-btn ${snap.canClaim ? '' : 'is-disabled'}"
            id="btn-idle-claim"
            ${snap.canClaim ? '' : 'disabled'}
          >
            ${
              !snap.isUnlocked
                ? '🔒 ยังไม่ปลดล็อก'
                : snap.canClaim
                  ? `🎁 เก็บเกี่ยวรางวัล (${snap.pendingGold.toLocaleString()} ทอง · ${snap.pendingFood.toLocaleString()} เนื้อ)`
                  : '⏳ กำลังสะสมเสบียง (ขั้นต่ำ 1 นาที)'
            }
          </button>
        </div>

        <div class="idle-boosters-section">
          <div class="idle-boosters-head">
            <h4>🎒 ไอเท็มเสริมแคมป์เก็บเกี่ยว</h4>
            <button type="button" class="idle-shop-link-btn" id="btn-idle-goto-shop">🛒 ซื้อเพิ่มที่ร้านค้า</button>
          </div>
          <div class="idle-boosters-grid">
            <div class="idle-booster-card">
              <div class="idle-booster-top">
                <span class="idle-booster-ico">${renderResourceIconHtml('idle_hourglass', '⏳', 'idle-booster-ico-img')}</span>
                <div class="idle-booster-meta">
                  <strong>นาฬิกาทรายค้างคืน</strong>
                  <span>ขยายเพดานรอบนี้ +${IDLE_HOURGLASS_BONUS_HOURS} ชม. (สูงสุด ${IDLE_MAX_CAP_HOURS} ชม.)</span>
                </div>
                <span class="idle-booster-qty">มี ${snap.hourglasses}</span>
              </div>
              <button
                type="button"
                class="btn btn-sm idle-booster-btn"
                id="btn-idle-use-hourglass"
                ${!snap.isUnlocked || snap.effectiveCapHours >= IDLE_MAX_CAP_HOURS ? 'disabled' : ''}
              >
                ${
                  snap.effectiveCapHours >= IDLE_MAX_CAP_HOURS
                    ? '✓ เพดานเต็ม 48 ชม.'
                    : snap.hourglasses > 0
                      ? '⏳ ใช้ขยายเพดาน (+12 ชม.)'
                      : '🛒 ซื้อที่ร้านค้า'
                }
              </button>
            </div>

            <div class="idle-booster-card">
              <div class="idle-booster-top">
                <span class="idle-booster-ico">${renderResourceIconHtml('idle_lantern', '🏮', 'idle-booster-ico-img')}</span>
                <div class="idle-booster-meta">
                  <strong>ตะเกียงเก็บเกี่ยว +${IDLE_LANTERN_BONUS_PCT}%</strong>
                  <span>เพิ่มทอง & เนื้อ Idle +${IDLE_LANTERN_BONUS_PCT}% นาน ${IDLE_LANTERN_DURATION_HOURS} ชม.</span>
                </div>
                <span class="idle-booster-qty">มี ${snap.lanterns}</span>
              </div>
              <button
                type="button"
                class="btn btn-sm idle-booster-btn"
                id="btn-idle-use-lantern"
                ${!snap.isUnlocked ? 'disabled' : ''}
              >
                ${snap.lanterns > 0 ? '🏮 จุดตะเกียง (+30%)' : '🛒 ซื้อที่ร้านค้า'}
              </button>
            </div>

            <div class="idle-booster-card">
              <div class="idle-booster-top">
                <span class="idle-booster-ico">${renderResourceIconHtml('idle_instant_ticket', '⚡', 'idle-booster-ico-img')}</span>
                <div class="idle-booster-meta">
                  <strong>ตั๋วเก็บเกี่ยวทันที (${IDLE_INSTANT_TICKET_HOURS} ชม.)</strong>
                  <span>รับทันที 🪙${instantGoldPreview.toLocaleString()} · 🍖${instantFoodPreview.toLocaleString()} (วันนี้ ${snap.dailyInstantUses}/${snap.dailyInstantLimit})</span>
                </div>
                <span class="idle-booster-qty">มี ${snap.instantTickets}</span>
              </div>
              <button
                type="button"
                class="btn btn-sm idle-booster-btn"
                id="btn-idle-use-instant"
                ${!snap.isUnlocked || snap.dailyInstantUses >= snap.dailyInstantLimit ? 'disabled' : ''}
              >
                ${
                  snap.dailyInstantUses >= snap.dailyInstantLimit
                    ? `✓ ครบโควต้า (${snap.dailyInstantLimit}/${snap.dailyInstantLimit})`
                    : snap.instantTickets > 0
                      ? '⚡ กดรับทันที 2 ชม.'
                      : '🛒 ซื้อที่ร้านค้า'
                }
              </button>
            </div>
          </div>
        </div>

        <div class="idle-modal-footer-note">
          <span>📌 เพดานฐานตามเลเวล: Lv.1–19 (12 ชม.) · Lv.20–39 (18 ชม.) · Lv.40–60 (24 ชม.) · ขยายได้สูงสุด 48 ชม. (เกิน 24 ชม. คิดอัตรา 70%)</span>
        </div>
      </div>
    </div>
  `;
}

export function openIdleHarvestModal(options?: {
  onStateChanged?: () => void;
  onGoShop?: () => void;
}): void {
  closeIdleHarvestModal();

  const host = document.createElement('div');
  host.id = IDLE_MODAL_HOST_ID;
  document.body.appendChild(host);

  const renderAndBind = () => {
    const snap = idleManager.getSnapshot();
    host.innerHTML = renderIdleModalBodyHtml(snap);

    host.querySelector('#btn-idle-modal-close')?.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      closeIdleHarvestModal();
    });
    host.querySelector('#idle-modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        audioManager.playSfx('sfx_ui_click');
        closeIdleHarvestModal();
      }
    });

    const goShop = () => {
      audioManager.playSfx('sfx_ui_click');
      closeIdleHarvestModal();
      options?.onGoShop?.();
    };
    host.querySelector('#btn-idle-goto-shop')?.addEventListener('click', goShop);

    host.querySelector('#btn-idle-claim')?.addEventListener('click', () => {
      const res = idleManager.claim();
      if (res.ok) {
        audioManager.playSfx('sfx_buff');
        showToast(res.message, 'gold');
        options?.onStateChanged?.();
        renderAndBind();
      } else {
        audioManager.playSfx('sfx_workshop_error');
        showToast(res.message, 'info');
      }
    });

    host.querySelector('#btn-idle-use-hourglass')?.addEventListener('click', () => {
      const latest = idleManager.getSnapshot();
      if (latest.hourglasses <= 0) {
        goShop();
        return;
      }
      const res = idleManager.useHourglass();
      if (res.ok) {
        audioManager.playSfx('sfx_buff');
        showToast(res.message, 'gold');
        options?.onStateChanged?.();
        renderAndBind();
      } else {
        audioManager.playSfx('sfx_workshop_error');
        showToast(res.message, 'info');
      }
    });

    host.querySelector('#btn-idle-use-lantern')?.addEventListener('click', () => {
      const latest = idleManager.getSnapshot();
      if (latest.lanterns <= 0) {
        goShop();
        return;
      }
      const res = idleManager.useLantern();
      if (res.ok) {
        audioManager.playSfx('sfx_buff');
        showToast(res.message, 'gold');
        options?.onStateChanged?.();
        renderAndBind();
      } else {
        audioManager.playSfx('sfx_workshop_error');
        showToast(res.message, 'info');
      }
    });

    host.querySelector('#btn-idle-use-instant')?.addEventListener('click', () => {
      const latest = idleManager.getSnapshot();
      if (latest.instantTickets <= 0) {
        goShop();
        return;
      }
      const res = idleManager.useInstantTicket();
      if (res.ok) {
        audioManager.playSfx('sfx_buff');
        showToast(res.message, 'gold');
        options?.onStateChanged?.();
        renderAndBind();
      } else {
        audioManager.playSfx('sfx_workshop_error');
        showToast(res.message, 'info');
      }
    });
  };

  renderAndBind();

  // อัปเดตตัวเลขเวลาสะสมและทอง/เนื้อแบบสดทุก 1 วินาทีขณะเปิดหน้าต่าง
  liveTickTimer = window.setInterval(() => {
    if (!document.getElementById(IDLE_MODAL_HOST_ID)) {
      stopIdleModalTimer();
      return;
    }
    const snap = idleManager.getSnapshot();
    const elapsedEl = host.querySelector('#idle-elapsed-text');
    if (elapsedEl) {
      elapsedEl.textContent = `${formatIdleDurationMs(snap.elapsedMs)} / ${String(snap.effectiveCapHours).padStart(2, '0')}:00:00`;
    }
    const fillEl = host.querySelector<HTMLElement>('#idle-progress-fill');
    if (fillEl) {
      fillEl.style.width = `${Math.max(0, Math.min(100, Math.round(snap.fillPct * 10) / 10))}%`;
    }
    const goldEl = host.querySelector('#idle-pending-gold');
    if (goldEl) goldEl.textContent = snap.pendingGold.toLocaleString();
    const foodEl = host.querySelector('#idle-pending-food');
    if (foodEl) foodEl.textContent = snap.pendingFood.toLocaleString();
    const boostEl = host.querySelector('#idle-boost-timer');
    if (boostEl && snap.activeBoost) {
      boostEl.textContent = `คงเหลือ ${formatIdleDurationMs(snap.boostRemainingMs)}`;
    }
    const claimBtn = host.querySelector<HTMLButtonElement>('#btn-idle-claim');
    if (claimBtn && snap.isUnlocked) {
      claimBtn.disabled = !snap.canClaim;
      claimBtn.classList.toggle('is-disabled', !snap.canClaim);
      if (snap.canClaim) {
        claimBtn.textContent = `🎁 เก็บเกี่ยวรางวัล (${snap.pendingGold.toLocaleString()} ทอง · ${snap.pendingFood.toLocaleString()} เนื้อ)`;
      }
    }
  }, 1000);
}
