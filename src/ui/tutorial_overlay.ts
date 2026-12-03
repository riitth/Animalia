/**
 * Interactive Spotlight Coach-Mark Overlay & Beginner Guide Banner (Phase 1)
 *
 * - เจาะแสง Spotlight ชี้ปุ่มจริงบนหน้าจอ พร้อมกรอบคำพูดจาก 🦉 จิตวิญญาณแห่งหนังสือสัตว์โลก
 * - คำนวณตำแหน่ง Tooltip อัตโนมัติไม่ให้ตกขอบจอทั้ง Desktop และ Mobile Landscape (667x375)
 * - แถบภารกิจนำทางมือใหม่ (🧭 เส้นทางผู้อัญเชิญมือใหม่ 6 ขั้น) พร้อมปุ่ม "👉 พาไปทำ" และรับรางวัล
 */

import {
  tutorialManager,
  mapNavTabToSpotlightTourId,
  isSpotlightTourUnlocked,
  isTabUnlockedForTutorial,
  type SpotlightTourId,
  type SpotlightStepDef,
} from '../engine/tutorial_manager';
import { audioManager } from '../engine/audio_manager';
import { showToast } from './toast';
import type { NavTab } from './header';

const OVERLAY_ROOT_ID = 'animalia-spotlight-tour-root';

let activeCleanup: (() => void) | null = null;
let autoTriggerTimer: number | null = null;

function isElementVisible(el: HTMLElement): boolean {
  const rect = el.getBoundingClientRect();
  if (rect.width < 4 || rect.height < 4) return false;
  const style = window.getComputedStyle(el);
  return style.display !== 'none' && style.visibility !== 'hidden' && Number(style.opacity || '1') > 0;
}

function findFirstVisibleTarget(selectors: string[]): HTMLElement | null {
  for (const sel of selectors) {
    try {
      const list = document.querySelectorAll<HTMLElement>(sel);
      for (const el of Array.from(list)) {
        if (isElementVisible(el)) return el;
      }
    } catch {
      // Ignore invalid selector
    }
  }
  return null;
}

export function closeActiveInteractiveTour(): void {
  if (autoTriggerTimer !== null) {
    window.clearTimeout(autoTriggerTimer);
    autoTriggerTimer = null;
  }
  if (activeCleanup) {
    const fn = activeCleanup;
    activeCleanup = null;
    fn();
  }
  document.getElementById(OVERLAY_ROOT_ID)?.remove();
}

export function startInteractiveTour(
  tourId: SpotlightTourId,
  options?: { force?: boolean; onComplete?: () => void }
): boolean {
  if (!isSpotlightTourUnlocked(tourId)) {
    return false;
  }
  if (!options?.force && tutorialManager.isTourCompleted(tourId)) {
    return false;
  }
  const tour = tutorialManager.getTourDef(tourId);
  if (!tour || tour.steps.length === 0) return false;

  closeActiveInteractiveTour();

  let stepIdx = 0;

  const root = document.createElement('div');
  root.id = OVERLAY_ROOT_ID;
  root.className = 'tut-spotlight-root';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  document.body.appendChild(root);

  const finishTour = (skipped: boolean) => {
    tutorialManager.markTourCompleted(tourId);
    closeActiveInteractiveTour();
    if (!skipped) {
      audioManager.playSfx('sfx_ui_click');
    }
    options?.onComplete?.();
  };

  const positionTooltip = (card: HTMLElement, targetRect: DOMRect | null) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const cardRect = card.getBoundingClientRect();
    const cw = Math.min(cardRect.width || 330, vw - margin * 2);
    const ch = cardRect.height || 185;

    if (!targetRect) {
      card.style.left = `${Math.max(margin, Math.round((vw - cw) / 2))}px`;
      card.style.top = `${Math.max(margin, Math.round((vh - ch) / 2))}px`;
      return;
    }

    const spaceBelow = vh - targetRect.bottom - margin;
    const spaceAbove = targetRect.top - margin;
    const spaceRight = vw - targetRect.right - margin;
    const spaceLeft = targetRect.left - margin;

    let left = targetRect.left + targetRect.width / 2 - cw / 2;
    let top = targetRect.bottom + 14;

    if (spaceBelow >= ch + 14) {
      top = targetRect.bottom + 14;
    } else if (spaceAbove >= ch + 14) {
      top = targetRect.top - ch - 14;
    } else if (spaceRight >= cw + 14) {
      left = targetRect.right + 14;
      top = targetRect.top + targetRect.height / 2 - ch / 2;
    } else if (spaceLeft >= cw + 14) {
      left = targetRect.left - cw - 14;
      top = targetRect.top + targetRect.height / 2 - ch / 2;
    } else {
      // Fallback: place neatly at bottom center so it's always readable on mobile landscape
      left = (vw - cw) / 2;
      top = vh - ch - margin;
    }

    left = Math.max(margin, Math.min(vw - cw - margin, left));
    top = Math.max(margin, Math.min(vh - ch - margin, top));

    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
  };

  const renderStep = () => {
    const step: SpotlightStepDef = tour.steps[stepIdx];
    const targetEl = findFirstVisibleTarget(step.selectors);
    if (targetEl) {
      try {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      } catch {
        // ignore
      }
    }

    const isFirst = stepIdx === 0;
    const isLast = stepIdx === tour.steps.length - 1;
    const dotsHtml = tour.steps
      .map((_, i) => `<span class="tut-dot${i === stepIdx ? ' is-active' : i < stepIdx ? ' is-done' : ''}"></span>`)
      .join('');

    root.innerHTML = `
      <div class="tut-spotlight-dimmer${targetEl ? ' has-cutout' : ''}"></div>
      <div class="tut-spotlight-ring" id="tut-spotlight-ring" style="${targetEl ? '' : 'display:none;'}"></div>
      <div class="tut-mascot-card" id="tut-mascot-card">
        <div class="tut-mc-head">
          <div class="tut-mc-speaker">
            <span class="tut-mc-avatar">🦉</span>
            <div>
              <div class="tut-mc-tour-name">${tour.icon} ${tour.name}</div>
              <h4 class="tut-mc-title">${step.title}</h4>
            </div>
          </div>
          <button type="button" class="tut-mc-skip" id="btn-tut-skip" title="ข้ามบทสอนนี้">ข้าม ✕</button>
        </div>
        <p class="tut-mc-body">${step.body}</p>
        ${step.tip ? `<div class="tut-mc-tip">💡 ${step.tip}</div>` : ''}
        <div class="tut-mc-footer">
          <div class="tut-mc-dots">${dotsHtml} <span class="tut-mc-step-num">${stepIdx + 1}/${tour.steps.length}</span></div>
          <div class="tut-mc-btns">
            ${!isFirst ? `<button type="button" class="btn btn-xs btn-outline" id="btn-tut-prev">← ก่อนหน้า</button>` : ''}
            <button type="button" class="btn btn-xs btn-gold" id="btn-tut-next">
              ${isLast ? 'เข้าใจแล้ว ✓' : 'ถัดไป →'}
            </button>
          </div>
        </div>
      </div>
    `;

    const ring = root.querySelector<HTMLElement>('#tut-spotlight-ring');
    const card = root.querySelector<HTMLElement>('#tut-mascot-card');

    const syncGeometry = () => {
      const liveTarget = findFirstVisibleTarget(step.selectors);
      if (liveTarget && ring) {
        const rect = liveTarget.getBoundingClientRect();
        const pad = 6;
        ring.style.display = 'block';
        ring.style.left = `${Math.max(2, Math.round(rect.left - pad))}px`;
        ring.style.top = `${Math.max(2, Math.round(rect.top - pad))}px`;
        ring.style.width = `${Math.round(rect.width + pad * 2)}px`;
        ring.style.height = `${Math.round(rect.height + pad * 2)}px`;
        if (card) positionTooltip(card, rect);
      } else {
        if (ring) ring.style.display = 'none';
        if (card) positionTooltip(card, null);
      }
    };

    requestAnimationFrame(() => {
      syncGeometry();
      window.setTimeout(syncGeometry, 220);
    });

    root.querySelector('#btn-tut-skip')?.addEventListener('click', () => finishTour(true));
    root.querySelector('#btn-tut-prev')?.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      stepIdx = Math.max(0, stepIdx - 1);
      renderStep();
    });
    root.querySelector('#btn-tut-next')?.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      if (isLast) {
        finishTour(false);
      } else {
        stepIdx++;
        renderStep();
      }
    });
  };

  const onResize = () => renderStep();
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') finishTour(true);
  };
  window.addEventListener('resize', onResize);
  document.addEventListener('keydown', onKeyDown);

  activeCleanup = () => {
    window.removeEventListener('resize', onResize);
    document.removeEventListener('keydown', onKeyDown);
  };

  renderStep();
  return true;
}

/**
 * เรียกอัตโนมัติหลังเรนเดอร์หน้าแต่ละแท็บ: หากยังไม่เคยดูบทสอนของแท็บนั้น และไม่มี Modal อื่นเปิดอยู่ จะเปิด Spotlight ให้ทันที
 */
export function maybeAutoStartTourForTab(tab: NavTab, onComplete?: () => void): void {
  if (autoTriggerTimer !== null) {
    window.clearTimeout(autoTriggerTimer);
    autoTriggerTimer = null;
  }
  const tourId = mapNavTabToSpotlightTourId(tab);
  if (!tourId || !isSpotlightTourUnlocked(tourId) || tutorialManager.isTourCompleted(tourId)) return;

  autoTriggerTimer = window.setTimeout(() => {
    autoTriggerTimer = null;
    // ไม่รบกวนหากมีหน้าต่าง Modal, บอร์ดประกาศ หรือ Feature Unlock เปิดอยู่
    const hasOpenModal = Boolean(
      document.querySelector(
        '.modal-backdrop, .res-modal-backdrop, .nb-modal-backdrop, #animalia-notice-board-modal, #feature-unlock-modal-overlay, #feature-guide-modal-overlay, #animalia-spotlight-tour-root'
      )
    );
    if (hasOpenModal) return;
    startInteractiveTour(tourId, { force: false, onComplete });
  }, 320);
}

/**
 * เรนเดอร์แถบ “🧭 เส้นทางผู้อัญเชิญมือใหม่” แบบกะทัดรัด (แสดงเหนือเนื้อหาหลักจนกว่าจะรับรางวัลครบ 6 ขั้น)
 */
export function renderBeginnerGuideBannerHtml(currentTab: NavTab): string {
  if (currentTab === 'admin' || currentTab === 'sandbox' || currentTab === 'sprites' || currentTab === 'audio_studio') {
    return '';
  }
  if (!isTabUnlockedForTutorial(currentTab)) return '';
  if (tutorialManager.isBannerDismissed()) return '';
  const prog = tutorialManager.getGuideProgress();
  if (prog.allClaimed || !prog.activeStep) return '';

  const step = prog.activeStep;
  const rawTourId = mapNavTabToSpotlightTourId(currentTab);
  const currentTourId = rawTourId && isSpotlightTourUnlocked(rawTourId) ? rawTourId : null;

  return `
    <div class="beginner-guide-banner${prog.activeStepReady ? ' is-ready' : ''}" id="beginner-guide-banner">
      <div class="bgb-left">
        <span class="bgb-badge">🧭 มือใหม่ ${prog.claimedCount}/${prog.totalCount}</span>
        <span class="bgb-step-text">
          <strong>${step.icon} ${step.title}</strong>
          <small class="bgb-sub">${step.subtitle}</small>
        </span>
      </div>
      <div class="bgb-actions">
        <span class="bgb-reward-pill" title="รางวัลเมื่อสำเร็จขั้นนี้">🎁 ${step.rewardLabel}</span>
        ${
          prog.activeStepReady
            ? `<button type="button" class="btn btn-xs btn-gold bgb-cta-claim" id="btn-bgb-claim" data-guide-step-id="${step.id}">🎁 รับรางวัล</button>`
            : `<button type="button" class="btn btn-xs btn-primary bgb-cta-go" id="btn-bgb-go" data-guide-tab="${step.targetTab}" data-guide-tour="${step.tourId}">👉 พาไปทำ</button>`
        }
        ${
          currentTourId
            ? `<button type="button" class="btn btn-xs btn-outline bgb-replay-btn" id="btn-bgb-replay-tour" data-tour-id="${currentTourId}" title="เล่นบทสอนชี้ปุ่มของหน้านี้อีกครั้ง">🎓 สอนหน้านี้</button>`
            : ''
        }
        <button type="button" class="bgb-close-btn" id="btn-bgb-dismiss" title="ซ่อนแถบนำทางมือใหม่">✕</button>
      </div>
    </div>
  `;
}

export function bindBeginnerGuideBannerEvents(
  container: HTMLElement,
  options: {
    onNavigateToTab: (tab: NavTab, autoTourId?: SpotlightTourId) => void;
    onStateChange: () => void;
  }
): void {
  container.querySelector<HTMLButtonElement>('#btn-bgb-go')?.addEventListener('click', (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const tab = btn.dataset.guideTab as NavTab | undefined;
    const tourId = btn.dataset.guideTour as SpotlightTourId | undefined;
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    if (tab) {
      options.onNavigateToTab(tab, tourId);
    }
  });

  container.querySelector<HTMLButtonElement>('#btn-bgb-claim')?.addEventListener('click', (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const stepId = btn.dataset.guideStepId || '';
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    const res = tutorialManager.claimGuideStepReward(stepId);
    showToast(res.message, res.success ? 'success' : 'error');
    options.onStateChange();
  });

  container.querySelector<HTMLButtonElement>('#btn-bgb-replay-tour')?.addEventListener('click', (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const tourId = btn.dataset.tourId as SpotlightTourId | undefined;
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    if (tourId) {
      startInteractiveTour(tourId, { force: true, onComplete: options.onStateChange });
    }
  });

  container.querySelector<HTMLButtonElement>('#btn-bgb-dismiss')?.addEventListener('click', () => {
    tutorialManager.setBannerDismissed(true);
    options.onStateChange();
  });
}
