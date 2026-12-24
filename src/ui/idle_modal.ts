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
import { saveManager, getHeroExpToNextLevel, getHeroMaxLevel } from '../engine/save_manager';
import heroesData from '../data/heroes.json';
import elementsData from '../data/elements.json';

const HERO_MAP = new Map((heroesData.heroes as Array<{ id: string; name: string; element: string }>).map(h => [h.id, h]));
const ELEMENT_MAP = new Map((elementsData.elements as Array<{ id: string; name: string; icon: string; color: string }>).map(e => [e.id, e]));
import { getPetSpriteSet } from './pet_sprites';

const IDLE_MODAL_HOST_ID = 'idle-harvest-modal-host';
let liveTickTimer: number | null = null;
let isPetPickerOpen = false;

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
  const instantExpPreview = Math.floor(snap.rates.expPerHour * IDLE_INSTANT_TICKET_HOURS);
  const save = saveManager.getData();

  const trainingSlotsHtml = Array.from({ length: snap.maxTrainingSlots }, (_, idx) => {
    const heroId = snap.trainingHeroIds[idx];
    if (!heroId || !save.ownedHeroes[heroId]) {
      return `
        <button type="button" class="idle-train-slot is-empty" data-open-picker="1" ${!snap.isUnlocked ? 'disabled' : ''}>
          <span class="its-plus">＋</span>
          <span class="its-empty-lbl">เลือกสัตว์เลี้ยง</span>
        </button>
      `;
    }
    const owned = save.ownedHeroes[heroId];
    const def = HERO_MAP.get(heroId);
    const el = def ? ELEMENT_MAP.get(def.element) : null;
    const sprite = getPetSpriteSet(heroId);
    const maxLv = getHeroMaxLevel(saveManager.getHeroRebirthCount(heroId), owned.stars || 1);
    const isMax = owned.level >= maxLv;
    const needExp = getHeroExpToNextLevel(owned.level);
    const expPct = isMax ? 100 : Math.min(100, Math.round(((owned.exp || 0) / Math.max(1, needExp)) * 100));
    const perHeroRate = isMax ? 0 : snap.expPerHeroPerHour;

    return `
      <div class="idle-train-slot is-filled${isMax ? ' is-max' : ''}">
        <button type="button" class="its-remove-btn" data-toggle-train-hero="${heroId}" title="นำออกจากค่ายฝึก">✕</button>
        <div class="its-avatar" style="border-color: ${el?.color || '#22c55e'};">
          ${sprite ? `<img src="${sprite.idle}" alt="${def?.name || heroId}" />` : `<span>${el?.icon || '🐾'}</span>`}
        </div>
        <div class="its-info">
          <strong class="its-name">${def?.name || heroId}</strong>
          <div class="its-lv-row">
            <span>Lv.${owned.level}/${maxLv}</span>
            <span class="its-rate">${isMax ? 'MAX (แชร์ EXP)' : `+${perHeroRate.toLocaleString()}/ชม.`}</span>
          </div>
          <div class="its-exp-track">
            <div class="its-exp-fill" style="width:${expPct}%;"></div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const ownedList = Object.values(save.ownedHeroes)
    .map(oh => ({
      owned: oh,
      def: HERO_MAP.get(oh.heroId),
      maxLv: getHeroMaxLevel(saveManager.getHeroRebirthCount(oh.heroId), oh.stars || 1),
    }))
    .filter(item => Boolean(item.def))
    .sort((a, b) => {
      const aIn = snap.trainingHeroIds.includes(a.owned.heroId) ? 0 : 1;
      const bIn = snap.trainingHeroIds.includes(b.owned.heroId) ? 0 : 1;
      if (aIn !== bIn) return aIn - bIn;
      const aMax = a.owned.level >= a.maxLv ? 1 : 0;
      const bMax = b.owned.level >= b.maxLv ? 1 : 0;
      if (aMax !== bMax) return aMax - bMax;
      return b.owned.level - a.owned.level;
    });

  const pickerHtml = isPetPickerOpen
    ? `
      <div class="idle-train-picker">
        <div class="itp-head">
          <span>🐾 เลือกสัตว์เลี้ยงเข้าค่ายฝึก (${snap.trainingHeroIds.length}/${snap.maxTrainingSlots} ช่อง · ไม่ล็อกการต่อสู้)</span>
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-idle-close-picker">เสร็จสิ้น</button>
        </div>
        <div class="itp-grid">
          ${ownedList
            .map(({ owned, def, maxLv }) => {
              const isSelected = snap.trainingHeroIds.includes(owned.heroId);
              const isMax = owned.level >= maxLv;
              const el = def ? ELEMENT_MAP.get(def.element) : null;
              const sprite = getPetSpriteSet(owned.heroId);
              const disabledAdd = !isSelected && snap.trainingHeroIds.length >= snap.maxTrainingSlots;
              return `
                <button
                  type="button"
                  class="itp-pet-chip${isSelected ? ' is-selected' : ''}${isMax ? ' is-max' : ''}"
                  data-toggle-train-hero="${owned.heroId}"
                  ${disabledAdd ? 'disabled' : ''}
                >
                  <span class="itp-pet-img">${sprite ? `<img src="${sprite.idle}" alt="${def!.name}" />` : el?.icon || '🐾'}</span>
                  <span class="itp-pet-meta">
                    <strong>${def!.name}</strong>
                    <small>Lv.${owned.level}/${maxLv}${isMax ? ' · MAX' : ''}</small>
                  </span>
                  <span class="itp-check">${isSelected ? '✓' : '＋'}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    `
    : '';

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
              <h3 class="idle-modal-title">แคมป์เก็บเกี่ยว & ฝึกสัตว์เลี้ยง (Idle)</h3>
              <p class="idle-modal-sub">ฟาร์มทองและฝึก Pet EXP อัตโนมัติแม้ปิดเกม • สัตว์เลี้ยงที่ฝึกยังลงต่อสู้ได้ตามปกติ</p>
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
            <span>✨ Pet EXP/ชม.</span>
            <strong>+${snap.rates.expPerHour.toLocaleString()}${boostActive ? ` <em class="idle-boost-tag">+${snap.rates.boostPct}%</em>` : ''}</strong>
          </div>
        </div>

        <div class="idle-training-section">
          <div class="idle-training-head">
            <div>
              <strong>🏕️ สัตว์เลี้ยงที่กำลังฝึก Idle (${snap.trainingHeroIds.length}/${snap.maxTrainingSlots} ช่อง)</strong>
              <span class="idle-training-hint">${
                snap.activeNonMaxTrainingCount > 0
                  ? `กอง EXP +${snap.rates.expPerHour.toLocaleString()}/ชม. หารเฉลี่ยตัวละ +${snap.expPerHeroPerHour.toLocaleString()} EXP/ชม. (ตัวตันแชร์ให้เพื่อนอัตโนมัติ)`
                  : 'เลือกสัตว์เลี้ยงเข้าฝึกเพื่อรับ Pet EXP อัตโนมัติ (Lv.20 ปลดช่อง 3 · Lv.40 ปลดช่อง 4)'
              }</span>
            </div>
            <button type="button" class="idle-shop-link-btn" id="btn-idle-toggle-picker" ${!snap.isUnlocked ? 'disabled' : ''}>
              ${isPetPickerOpen ? '▲ ซ่อนรายการ' : '🐾 เลือกสัตว์เลี้ยง'}
            </button>
          </div>
          <div class="idle-train-slots-grid">
            ${trainingSlotsHtml}
          </div>
          ${pickerHtml}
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
              <div class="idle-reward-ico">✨</div>
              <div class="idle-reward-info">
                <span class="idle-reward-label">Pet EXP สะสมพร้อมรับ</span>
                <strong class="idle-reward-val" id="idle-pending-exp">${snap.pendingExp.toLocaleString()}</strong>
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
                  ? `🎁 เก็บเกี่ยวรางวัล (${snap.pendingGold.toLocaleString()} ทอง · ${snap.pendingExp.toLocaleString()} EXP)`
                  : '⏳ กำลังสะสมรางวัล (ขั้นต่ำ 1 นาที)'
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
                  <span>เพิ่มทอง & Pet EXP Idle +${IDLE_LANTERN_BONUS_PCT}% นาน ${IDLE_LANTERN_DURATION_HOURS} ชม.</span>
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
                  <span>รับทันที 🪙${instantGoldPreview.toLocaleString()} · ✨${instantExpPreview.toLocaleString()} EXP (วันนี้ ${snap.dailyInstantUses}/${snap.dailyInstantLimit})</span>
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

    host.querySelector('#btn-idle-toggle-picker')?.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      isPetPickerOpen = !isPetPickerOpen;
      renderAndBind();
    });
    host.querySelector('#btn-idle-close-picker')?.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      isPetPickerOpen = false;
      renderAndBind();
    });
    host.querySelectorAll<HTMLElement>('[data-open-picker="1"]').forEach(btn => {
      btn.addEventListener('click', () => {
        audioManager.playSfx('sfx_ui_click');
        isPetPickerOpen = true;
        renderAndBind();
      });
    });
    host.querySelectorAll<HTMLElement>('[data-toggle-train-hero]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const hid = btn.dataset.toggleTrainHero;
        if (!hid) return;
        const res = idleManager.toggleTrainingHero(hid);
        audioManager.playSfx(res.ok ? 'sfx_ui_click' : 'sfx_workshop_error');
        showToast(res.message, res.ok ? 'success' : 'info');
        options?.onStateChanged?.();
        renderAndBind();
      });
    });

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
    const expEl = host.querySelector('#idle-pending-exp');
    if (expEl) expEl.textContent = snap.pendingExp.toLocaleString();
    const boostEl = host.querySelector('#idle-boost-timer');
    if (boostEl && snap.activeBoost) {
      boostEl.textContent = `คงเหลือ ${formatIdleDurationMs(snap.boostRemainingMs)}`;
    }
    const claimBtn = host.querySelector<HTMLButtonElement>('#btn-idle-claim');
    if (claimBtn && snap.isUnlocked) {
      claimBtn.disabled = !snap.canClaim;
      claimBtn.classList.toggle('is-disabled', !snap.canClaim);
      if (snap.canClaim) {
        claimBtn.textContent = `🎁 เก็บเกี่ยวรางวัล (${snap.pendingGold.toLocaleString()} ทอง · ${snap.pendingExp.toLocaleString()} EXP)`;
      }
    }
  }, 1000);
}
