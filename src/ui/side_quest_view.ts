/**
 * SideQuestView & Modal (📜 เควสย่อยประจำบท 1–10)
 *
 * มาตรฐาน UX/UI:
 * - เมนูเลือกบท (บทที่ 1–10) อยู่ทางด้านซ้ายเสมอเพื่อความเป็นระเบียบ (Desktop / Tablet / Mobile)
 * - พื้นที่ด้านขวากระชับ ไม่กินพื้นที่ อ่านครบภายใน 3 วินาที:
 *   แถบความคืบหน้า & หีบตราผู้พิทักษ์ประจำบท (5/5) + รายการเควสย่อย 5 ข้อ (★ / ★★ / ★★★)
 * - รองรับทั้งการฝังเป็นแท็บในหน้า "ภารกิจ" และเปิดเป็นหน้าต่างลัดจากหน้า "โหมดเนื้อเรื่อง"
 */

import {
  sideQuestManager,
  formatSideQuestRewardLabels,
  formatDeliveryCostItems,
  type SideQuestItemStatus,
  type SideQuestKind,
} from '../engine/side_quest_manager';
import { audioManager } from '../engine/audio_manager';
import { showToast } from './toast';
import type { NavTab } from './header';

const SIDE_QUEST_MODAL_ID = 'side-quest-modal-overlay';

let selectedSideQuestChapter = 1;
let lastSideQuestBanner: string | null = null;
let activeSideQuestEscapeHandler: ((e: KeyboardEvent) => void) | null = null;

export function setSelectedSideQuestChapter(chapter: number): void {
  if (chapter >= 1 && chapter <= 10) {
    selectedSideQuestChapter = chapter;
  }
}

function getKindMeta(kind: SideQuestKind): { label: string; cls: string } {
  switch (kind) {
    case 'gather':
      return { label: 'หาของ', cls: 'kind-gather' };
    case 'hunt':
      return { label: 'ล่ามอนสเตอร์', cls: 'kind-hunt' };
    case 'delivery':
      return { label: 'ส่งมอบ', cls: 'kind-delivery' };
    case 'facility':
      return { label: 'ศูนย์ปฏิบัติการ', cls: 'kind-facility' };
    case 'tactical':
      return { label: 'ยุทธวิธี', cls: 'kind-tactical' };
    case 'apex_boss':
      return { label: 'ปราบบอส', cls: 'kind-boss' };
  }
}

function renderDifficultyStars(diff: 1 | 2 | 3): string {
  const label = diff === 1 ? 'ง่าย' : diff === 2 ? 'ปานกลาง' : 'ท้าทาย';
  return `<span class="sq-diff-pill diff-${diff}" title="ความยาก: ${label}">${'★'.repeat(diff)}</span>`;
}

function renderQuestCardHtml(item: SideQuestItemStatus): string {
  const { def } = item;
  const kindMeta = getKindMeta(def.kind);
  const pct = Math.min(100, Math.round((item.progress / Math.max(1, item.target)) * 100));
  const rewardChips = formatSideQuestRewardLabels(def.rewards)
    .map((lbl) => `<span class="sq-rw-chip">${lbl}</span>`)
    .join('');

  const stateCls = item.isClaimed
    ? 'is-claimed'
    : item.canClaim
    ? 'is-claimable'
    : !item.chapterUnlocked
    ? 'is-locked'
    : 'is-active';

  let progressBlockHtml = '';
  if (def.kind === 'delivery' && def.deliveryCost) {
    const costItems = formatDeliveryCostItems(def.deliveryCost);
    const pills = costItems
      .map(
        (c) =>
          `<span class="sq-cost-chip ${c.isEnough || item.isClaimed ? 'is-ok' : 'is-short'}">${c.label} <strong>${
            item.isClaimed ? `${c.required}/${c.required}` : `${c.owned}/${c.required}`
          }</strong></span>`
      )
      .join('');
    progressBlockHtml = `<div class="sq-cost-row"><span class="sq-cost-lbl">ส่งมอบ:</span>${pills}</div>`;
  } else {
    progressBlockHtml = `
      <div class="sq-prog-row">
        <div class="sq-prog-bar"><div class="sq-prog-fill" style="width:${pct}%"></div></div>
        <span class="sq-prog-num">${item.progress}/${item.target}</span>
      </div>
    `;
  }

  let actionBtnHtml = '';
  if (!item.chapterUnlocked) {
    actionBtnHtml = `<span class="sq-done-pill is-lock">🔒 ล็อก</span>`;
  } else if (item.isClaimed) {
    actionBtnHtml = `<span class="sq-done-pill">✔ สำเร็จแล้ว</span>`;
  } else if (def.kind === 'delivery') {
    actionBtnHtml = `
      <button
        type="button"
        class="sq-act-btn ${item.canAffordDelivery ? 'is-claim' : 'is-disabled'}"
        data-sq-claim="${def.id}"
        ${item.canAffordDelivery ? '' : 'disabled'}
        title="${item.canAffordDelivery ? 'ส่งมอบวัตถุดิบเพื่อรับรางวัลทันที' : `ยังขาด: ${item.missingDeliveryHints.join(', ')}`}"
      >
        📦 ส่งมอบ
      </button>
    `;
  } else if (item.canClaim) {
    actionBtnHtml = `
      <button type="button" class="sq-act-btn is-claim" data-sq-claim="${def.id}">
        รับรางวัล ✨
      </button>
    `;
  } else if (def.actionTarget.type === 'stage') {
    actionBtnHtml = `
      <button
        type="button"
        class="sq-act-btn is-go"
        data-sq-go-stage="${def.actionTarget.stageId}"
        data-sq-go-chapter="${def.chapter}"
      >
        ${def.actionTarget.label} ➜
      </button>
    `;
  } else if (def.actionTarget.type === 'tab') {
    actionBtnHtml = `
      <button type="button" class="sq-act-btn is-go" data-sq-go-tab="${def.actionTarget.tab}">
        ${def.actionTarget.label} ➜
      </button>
    `;
  }

  return `
    <div class="sq-card ${stateCls}">
      <div class="sq-card-icon" aria-hidden="true">${def.icon}</div>
      <div class="sq-card-body">
        <div class="sq-card-head">
          <span class="sq-kind-pill ${kindMeta.cls}">${kindMeta.label}</span>
          ${renderDifficultyStars(def.difficulty)}
          <strong class="sq-card-title">${def.title}</strong>
        </div>
        <div class="sq-card-desc">${def.description}</div>
        <div class="sq-card-meta-row">
          ${progressBlockHtml}
          <div class="sq-rw-row">${rewardChips}</div>
        </div>
      </div>
      <div class="sq-card-action">
        ${actionBtnHtml}
      </div>
    </div>
  `;
}

/**
 * เรนเดอร์เนื้อหาหลักแบบ 2 คอลัมน์ (เมนูบทด้านซ้ายเสมอ | รายละเอียดเควสย่อยด้านขวา)
 */
export function renderSideQuestPanelHtml(overrideChapter?: number): string {
  if (overrideChapter && overrideChapter >= 1 && overrideChapter <= 10) {
    selectedSideQuestChapter = overrideChapter;
  }

  const allSummaries = sideQuestManager.getAllChapterSummaries();
  const activeSummary =
    allSummaries.find((s) => s.chapter === selectedSideQuestChapter) || allSummaries[0];
  selectedSideQuestChapter = activeSummary.chapter;

  const sidebarHtml = allSummaries
    .map((ch) => {
      const isActive = ch.chapter === activeSummary.chapter;
      const isComplete = ch.claimedCount >= ch.totalCount && ch.chestClaimed;
      let statusBadge = '';
      if (!ch.isUnlocked) {
        statusBadge = `<span class="sq-nav-badge is-lock">🔒</span>`;
      } else if (ch.totalClaimable > 0) {
        statusBadge = `<span class="sq-nav-badge is-alert">${ch.totalClaimable}</span>`;
      } else if (isComplete) {
        statusBadge = `<span class="sq-nav-badge is-done">✔</span>`;
      } else {
        statusBadge = `<span class="sq-nav-badge">${ch.claimedCount}/${ch.totalCount}</span>`;
      }

      return `
        <button
          type="button"
          class="sq-nav-item${isActive ? ' active' : ''}${!ch.isUnlocked ? ' is-locked' : ''}"
          data-sq-chapter="${ch.chapter}"
          aria-current="${isActive ? 'true' : 'false'}"
        >
          <span class="sq-nav-top">
            <span class="sq-nav-ch">บท ${ch.chapter}</span>
            ${statusBadge}
          </span>
          <span class="sq-nav-name">${ch.chapterName}</span>
        </button>
      `;
    })
    .join('');

  const chestPct = Math.min(
    100,
    Math.round((activeSummary.claimedCount / Math.max(1, activeSummary.totalCount)) * 100)
  );
  const chestRewardsHtml = formatSideQuestRewardLabels(activeSummary.chestDef.rewards)
    .map((lbl) => `<span class="sq-chest-rw-chip">${lbl}</span>`)
    .join('');

  // เรียงเควส: พร้อมรับก่อน -> กำลังทำ -> รับแล้ว
  const sortedQuests = [...activeSummary.quests].sort((a, b) => {
    const rank = (x: SideQuestItemStatus) => (x.canClaim ? 0 : !x.isClaimed ? 1 : 2);
    const diff = rank(a) - rank(b);
    return diff !== 0 ? diff : a.def.order - b.def.order;
  });

  const questsHtml = sortedQuests.map(renderQuestCardHtml).join('');

  return `
    <div class="sq-panel" data-sq-active-chapter="${activeSummary.chapter}">
      <!-- Left Sidebar: เมนูเลือกบท 1–10 (อยู่ด้านซ้ายเสมอ) -->
      <aside class="sq-sidebar" aria-label="เลือกบทเควสย่อย">
        <div class="sq-sidebar-title">📜 บทที่ 1–10</div>
        <div class="sq-sidebar-list">
          ${sidebarHtml}
        </div>
      </aside>

      <!-- Right Detail Pane: หีบประจำบท + รายการเควสย่อย 5 ข้อ -->
      <div class="sq-detail-pane">
        ${lastSideQuestBanner ? `
          <div class="sq-feedback-bar" role="status">
            <span>${lastSideQuestBanner}</span>
            <button type="button" class="sq-feedback-close" id="btn-sq-close-feedback" aria-label="ปิด">✕</button>
          </div>
        ` : ''}

        <!-- Compact Chapter Seal & 5/5 Completion Chest -->
        <div class="sq-chapter-banner${!activeSummary.isUnlocked ? ' is-locked' : ''}">
          <div class="sq-ch-head">
            <div class="sq-ch-title-wrap">
              <span class="sq-ch-seal-icon">${activeSummary.chestDef.sealIcon}</span>
              <div>
                <h3 class="sq-ch-title">บทที่ ${activeSummary.chapter}: ${activeSummary.chapterName}</h3>
                <div class="sq-ch-sub">
                  ${activeSummary.isUnlocked
                    ? `พิชิตครบ ${activeSummary.totalCount}/${activeSummary.totalCount} ข้อเพื่อรับ <strong>${activeSummary.chestDef.sealName}</strong>`
                    : `🔒 ผ่านด่านบอสบทที่ ${activeSummary.chapter - 1} ก่อนเพื่อปลดล็อกเควสย่อยบทนี้`}
                </div>
              </div>
            </div>
            <div class="sq-ch-chest-act">
              ${activeSummary.chestClaimed
                ? `<span class="sq-chest-done">🏆 รับหีบแล้ว</span>`
                : activeSummary.chestCanClaim
                ? `<button type="button" class="sq-act-btn is-chest" data-sq-claim-chest="${activeSummary.chapter}">🎁 รับหีบ (5/5)</button>`
                : `<span class="sq-chest-count">${activeSummary.claimedCount}/${activeSummary.totalCount} เควส</span>`}
            </div>
          </div>

          <div class="sq-ch-prog-row">
            <div class="sq-ch-prog-bar"><div class="sq-ch-prog-fill" style="width:${chestPct}%"></div></div>
            <div class="sq-chest-rw-list">${chestRewardsHtml}</div>
          </div>
        </div>

        <!-- 5 Side-Quests List -->
        <div class="sq-list">
          ${questsHtml}
        </div>
      </div>
    </div>
  `;
}

export interface SideQuestInteractionCallbacks {
  onRefresh: () => void;
  onGoStage?: (stageId: string, chapter: number) => void;
  onNavigateTab?: (tab: NavTab) => void;
}

/**
 * ผูกอีเวนต์ในพื้นที่ SideQuestPanel (ใช้ได้ทั้งแบบฝังในหน้าภารกิจ และแบบ Modal)
 */
export function bindSideQuestPanelEvents(
  rootEl: HTMLElement,
  callbacks: SideQuestInteractionCallbacks,
  rerenderInPlace: () => void
): void {
  const captureScroll = () => ({
    side: rootEl.querySelector<HTMLElement>('.sq-sidebar-list')?.scrollTop || 0,
    detail: rootEl.querySelector<HTMLElement>('.sq-detail-pane')?.scrollTop || 0,
  });

  const restoreScroll = (snap: { side: number; detail: number }) => {
    const s = rootEl.querySelector<HTMLElement>('.sq-sidebar-list');
    const d = rootEl.querySelector<HTMLElement>('.sq-detail-pane');
    if (s) s.scrollTop = snap.side;
    if (d) d.scrollTop = snap.detail;
  };

  rootEl.querySelector('#btn-sq-close-feedback')?.addEventListener('click', () => {
    lastSideQuestBanner = null;
    const snap = captureScroll();
    rerenderInPlace();
    restoreScroll(snap);
  });

  // เลือกบทจากแถบซ้าย
  rootEl.querySelectorAll<HTMLButtonElement>('[data-sq-chapter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = Number(btn.dataset.sqChapter || 1);
      if (ch === selectedSideQuestChapter) return;
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      const snap = captureScroll();
      selectedSideQuestChapter = ch;
      lastSideQuestBanner = null;
      rerenderInPlace();
      const s = rootEl.querySelector<HTMLElement>('.sq-sidebar-list');
      if (s) s.scrollTop = snap.side;
    });
  });

  // กดรับรางวัลเควสย่อย หรือ ส่งมอบวัตถุดิบ
  rootEl.querySelectorAll<HTMLButtonElement>('[data-sq-claim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qid = btn.dataset.sqClaim;
      if (!qid) return;
      audioManager.unlockAudioContext();
      const res = sideQuestManager.claimSideQuest(qid);
      if (res.success) {
        audioManager.playSfx('sfx_ui_click');
        lastSideQuestBanner = res.message;
        showToast(res.message, 'success');
        const snap = captureScroll();
        callbacks.onRefresh();
        rerenderInPlace();
        restoreScroll(snap);
      } else {
        showToast(res.message, 'error');
      }
    });
  });

  // กดรับหีบตราผู้พิทักษ์ประจำบท (5/5)
  rootEl.querySelectorAll<HTMLButtonElement>('[data-sq-claim-chest]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const ch = Number(btn.dataset.sqClaimChest || 0);
      if (!ch) return;
      audioManager.unlockAudioContext();
      const res = sideQuestManager.claimChapterChest(ch);
      if (res.success) {
        audioManager.playSfx('sfx_ui_click');
        lastSideQuestBanner = res.message;
        showToast(res.message, 'success');
        const snap = captureScroll();
        callbacks.onRefresh();
        rerenderInPlace();
        restoreScroll(snap);
      } else {
        showToast(res.message, 'error');
      }
    });
  });

  // วาร์ปไปด่านเป้าหมาย
  rootEl.querySelectorAll<HTMLButtonElement>('[data-sq-go-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const stageId = btn.dataset.sqGoStage;
      const ch = Number(btn.dataset.sqGoChapter || selectedSideQuestChapter);
      if (!stageId) return;
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      if (callbacks.onGoStage) {
        callbacks.onGoStage(stageId, ch);
      } else if (callbacks.onNavigateTab) {
        callbacks.onNavigateTab('campaign');
      }
    });
  });

  // วาร์ปไปศูนย์สำรวจ / ห้องวิจัย
  rootEl.querySelectorAll<HTMLButtonElement>('[data-sq-go-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.sqGoTab as NavTab | undefined;
      if (!tab) return;
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      callbacks.onNavigateTab?.(tab);
    });
  });
}

export function closeSideQuestModal(): void {
  if (typeof document === 'undefined') return;
  document.getElementById(SIDE_QUEST_MODAL_ID)?.remove();
  if (activeSideQuestEscapeHandler) {
    document.removeEventListener('keydown', activeSideQuestEscapeHandler);
    activeSideQuestEscapeHandler = null;
  }
}

/**
 * เปิดหน้าต่าง Modal เควสย่อยประจำบท (เข้าจากหน้าโหมดเนื้อเรื่อง)
 */
export function openSideQuestModal(
  initialChapter: number,
  callbacks: SideQuestInteractionCallbacks
): void {
  if (typeof document === 'undefined') return;
  selectedSideQuestChapter = Math.min(10, Math.max(1, initialChapter || 1));
  lastSideQuestBanner = null;
  closeSideQuestModal();

  const overlay = document.createElement('div');
  overlay.className = 'modal-backdrop sq-modal-backdrop';
  overlay.id = SIDE_QUEST_MODAL_ID;
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'sq-modal-title');

  const mountBody = () => {
    const totalClaimable = sideQuestManager.getTotalClaimableCount();
    overlay.innerHTML = `
      <div class="sq-modal">
        <div class="sq-modal-header">
          <div class="sq-modal-header-left">
            <span class="sq-modal-badge">📜 เควสย่อยประจำบท</span>
            <div>
              <h2 id="sq-modal-title">กระดานสัญญาภารกิจเสริม (บทที่ 1–10)</h2>
              <p class="sq-modal-sub">นับความคืบหน้าอัตโนมัติทุกบทที่ปลดล็อก • รับรางวัลครั้งเดียวถาวร • พิชิตครบ 5/5 รับหีบตราผู้พิทักษ์</p>
            </div>
          </div>
          <div class="sq-modal-header-right">
            ${totalClaimable > 0 ? `<span class="sq-modal-alert-pill">🎁 รอรับ ${totalClaimable}</span>` : ''}
            <button type="button" class="modal-close-btn sq-close-btn" id="btn-close-sq-modal" title="ปิด">✕</button>
          </div>
        </div>
        <div class="sq-modal-body" id="sq-modal-body">
          ${renderSideQuestPanelHtml(selectedSideQuestChapter)}
        </div>
      </div>
    `;

    overlay.querySelector('#btn-close-sq-modal')?.addEventListener('click', () => {
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      closeSideQuestModal();
    });

    const bodyEl = overlay.querySelector<HTMLElement>('#sq-modal-body');
    if (bodyEl) {
      bindSideQuestPanelEvents(
        bodyEl,
        {
          onRefresh: () => {
            callbacks.onRefresh();
          },
          onGoStage: (stageId, ch) => {
            closeSideQuestModal();
            callbacks.onGoStage?.(stageId, ch);
          },
          onNavigateTab: (tab) => {
            closeSideQuestModal();
            callbacks.onNavigateTab?.(tab);
          },
        },
        mountBody
      );
    }
  };

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSideQuestModal();
  });

  activeSideQuestEscapeHandler = (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeSideQuestModal();
  };
  document.addEventListener('keydown', activeSideQuestEscapeHandler);

  document.body.appendChild(overlay);
  mountBody();
}

