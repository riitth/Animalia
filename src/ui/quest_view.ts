/**
 * QuestView: หน้าจอภารกิจรายวัน & รายสัปดาห์ (เฟส 4.1)
 *
 * โครงสร้างกระชับ เข้าใจง่ายภายใน 3 วินาที:
 * - แถบแท็บ รายวัน / รายสัปดาห์ + ตัวนับถอยหลังเวลารีเซ็ต (04:00 น.)
 * - แผงแต้มกิจกรรม + หีบรางวัล 5 ขั้น (รายวัน) / 4 ขั้น (รายสัปดาห์)
 * - รายการภารกิจ 1 แถวต่อ 1 ข้อ พร้อมปุ่ม 3 สถานะ (รับ ✨ / ไปเลย ➜ / ✔)
 * - ปุ่ม "รับทั้งหมด" เมื่อมีรางวัลค้างรับ
 * - รองรับ PC, มือถือแนวตั้ง และมือถือแนวนอน (แบ่ง 2 คอลัมน์ซ้าย-ขวา)
 */

import {
  questManager,
  formatQuestCountdown,
  getMsUntilNextDailyReset,
  getMsUntilNextWeeklyReset,
  type QuestScope,
  type QuestChestRewardBundle,
  type QuestClaimSummary,
} from '../engine/quest_manager';
import { audioManager } from '../engine/audio_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { sideQuestManager } from '../engine/side_quest_manager';
import { renderSideQuestPanelHtml, bindSideQuestPanelEvents } from './side_quest_view';
import { setActiveCampaignChapter } from './campaign_view';
import type { NavTab } from './header';

export type QuestViewTabScope = QuestScope | 'side';

const questViewState: {
  activeScope: QuestViewTabScope;
  lastClaimBanner: string | null;
} = {
  activeScope: 'daily',
  lastClaimBanner: null,
};

let questCountdownTimer: number | null = null;

export function setQuestViewScope(scope: QuestViewTabScope): void {
  questViewState.activeScope = scope;
}

export function clearQuestCountdownTimer(): void {
  if (questCountdownTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(questCountdownTimer);
    questCountdownTimer = null;
  }
}

function formatBundleShortLabels(bundle: QuestChestRewardBundle): string[] {
  const parts: string[] = [];
  if (bundle.crystals) parts.push(`💎 ${bundle.crystals}`);
  if (bundle.goldEggs) parts.push(`🟡 ไข่ทอง ×${bundle.goldEggs}`);
  if (bundle.normalEggs) parts.push(`🥚 ไข่ธรรมดา ×${bundle.normalEggs}`);
  const combinedGold = (bundle.gold || 0) + (bundle.food ? Math.round(bundle.food * 0.6) : 0);
  if (combinedGold > 0) parts.push(`🪙 ${combinedGold.toLocaleString()}`);
  if (bundle.warmth) parts.push(`🔥 อบอุ่น ×${bundle.warmth}`);
  if (bundle.enhanceStones) parts.push(`💎 หินตีบวก ×${bundle.enhanceStones}`);
  if (bundle.arcaneDust) parts.push(`✨ ผงมนตรา ×${bundle.arcaneDust}`);
  if (bundle.expeditionCompasses) parts.push(`🧭 เข็มทิศสำรวจ ×${bundle.expeditionCompasses}`);
  if (bundle.researchMagnifiers) parts.push(`🔍 แว่นขยายวิจัย ×${bundle.researchMagnifiers}`);
  if (bundle.randomSkillBooks) parts.push(`📘 คัมภีร์ ×${bundle.randomSkillBooks}`);
  if (bundle.randomElementStones) parts.push(`🔮 หินธาตุ ×${bundle.randomElementStones}`);
  if (bundle.randomRankABlueprints) parts.push(`📜 ใบคราฟท์ A ×${bundle.randomRankABlueprints}`);
  if (bundle.weeklyPointsBonus) parts.push(`📅 +${bundle.weeklyPointsBonus} แต้มสัปดาห์`);
  return parts;
}

function formatGrantedSummary(res: QuestClaimSummary): string {
  const g = res.rewardsGranted;
  const parts: string[] = [];
  if (res.pointsGained > 0) parts.push(`+${res.pointsGained} แต้ม`);
  if (g.crystals > 0) parts.push(`${renderResourceIconHtml('crystals', '💎')} +${g.crystals}`);
  if (g.goldEggs > 0) parts.push(`${renderResourceIconHtml('gold_eggs', '🟡')} ไข่ทอง +${g.goldEggs}`);
  if (g.normalEggs > 0) parts.push(`${renderResourceIconHtml('normal_eggs', '🥚')} ไข่ธรรมดา +${g.normalEggs}`);
  const combinedGold = (g.gold || 0) + (g.food > 0 ? Math.round(g.food * 0.6) : 0);
  if (combinedGold > 0) parts.push(`${renderResourceIconHtml('gold', '🪙')} +${combinedGold.toLocaleString()}`);
  if (g.warmth > 0) parts.push(`${renderResourceIconHtml('warmth', '🔥')} +${g.warmth}`);
  if (g.enhanceStones > 0) parts.push(`${renderResourceIconHtml('enhance_stones', '💎')} หินตีบวก +${g.enhanceStones}`);
  if (g.arcaneDust > 0) parts.push(`${renderResourceIconHtml('arcane_dust', '✨')} ผงมนตรา +${g.arcaneDust}`);
  if (g.expeditionCompasses > 0) parts.push(`${renderResourceIconHtml('expedition_compass', '🧭')} เข็มทิศสำรวจ +${g.expeditionCompasses}`);
  if (g.researchMagnifiers > 0) parts.push(`${renderResourceIconHtml('research_magnifier', '🔍')} แว่นขยายวิจัย +${g.researchMagnifiers}`);
  if (g.skillBooks.length > 0) parts.push(`${renderResourceIconHtml('skill_book', '📘')} คัมภีร์ +${g.skillBooks.length}`);
  const totalStones = Object.values(g.elementStones).reduce((s, n) => s + n, 0);
  if (totalStones > 0) parts.push(`${renderResourceIconHtml('el_stone_neutral', '🔮')} หินธาตุ +${totalStones}`);
  if (g.blueprints.length > 0) parts.push(`${renderResourceIconHtml('bp_bracelet_a', '📜')} ใบคราฟท์ A +${g.blueprints.length}`);
  if (res.weeklyPointsGained > 0 && res.pointsGained === 0) {
    parts.push(`📅 +${res.weeklyPointsGained} แต้มสัปดาห์`);
  }
  return parts.length > 0 ? `🎉 ได้รับ: ${parts.join(' • ')}` : res.message;
}

function formatChestMiniHighlight(bundle: QuestChestRewardBundle): string {
  const ico = (id: string, fb: string) => renderResourceIconHtml(id, fb);
  if (bundle.goldEggs) return `${ico('crystals', '💎')} ${bundle.crystals || 0} ${ico('gold_eggs', '🟡')}×${bundle.goldEggs}`;
  if (bundle.crystals) return `${ico('crystals', '💎')} ${bundle.crystals} ${ico('normal_eggs', '🥚')}×${bundle.normalEggs || 1}`;
  if (bundle.randomRankABlueprints) return `${ico('el_stone_neutral', '🔮')}×${bundle.randomElementStones || 0} ${ico('bp_bracelet_a', '📜')}A`;
  if (bundle.randomSkillBooks && bundle.enhanceStones) return `${ico('enhance_stones', '💎')}×${bundle.enhanceStones} ${ico('skill_book', '📘')}×${bundle.randomSkillBooks}`;
  if (bundle.randomSkillBooks) return `${ico('gold', '🪙')} ${ico('skill_book', '📘')}×${bundle.randomSkillBooks}`;
  if (bundle.enhanceStones && bundle.expeditionCompasses) return `${ico('enhance_stones', '💎')}×${bundle.enhanceStones} ${ico('expedition_compass', '🧭')}×${bundle.expeditionCompasses}`;
  if (bundle.enhanceStones) return `${ico('enhance_stones', '💎')}×${bundle.enhanceStones} ${ico('arcane_dust', '✨')}×${bundle.arcaneDust || 0}`;
  if (bundle.gold && bundle.food) return `${ico('gold', '🪙')} ${(bundle.gold + Math.round(bundle.food * 0.6)).toLocaleString()}`;
  if (bundle.food) return `${ico('gold', '🪙')} ${ico('warmth', '🔥')}×${bundle.warmth || 0}`;
  if (bundle.gold) return `${ico('gold', '🪙')} ${bundle.gold.toLocaleString()}`;
  return '🎁';
}

export function renderQuestViewHtml(now: Date = new Date()): string {
  const unlocked = questManager.isUnlocked();
  const sideClaimable = sideQuestManager.getTotalClaimableCount();

  if (!unlocked && questViewState.activeScope !== 'side') {
    return `
      <div class="quest-view-container">
        <div class="quest-header-bar">
          <div class="quest-header-left">
            <span class="quest-header-title">📋 ภารกิจ</span>
            <div class="quest-scope-tabs" role="tablist">
              <button type="button" role="tab" aria-selected="true" class="quest-scope-tab active" data-switch-quest-scope="daily">
                <span>รายวัน / สัปดาห์ 🔒</span>
              </button>
              <button type="button" role="tab" aria-selected="false" class="quest-scope-tab" data-switch-quest-scope="side">
                <span>📜 เควสย่อยบท</span>
                ${sideClaimable > 0 ? `<span class="quest-tab-badge">${sideClaimable}</span>` : ''}
              </button>
            </div>
          </div>
        </div>
        <div class="quest-locked-card">
          <div class="quest-locked-icon">🔒</div>
          <h3>ระบบภารกิจรายวัน & รายสัปดาห์</h3>
          <p>พิชิต <strong>ด่านผจญภัย 1-3</strong> เพื่อปลดล็อกกระดานภารกิจรายวัน/รายสัปดาห์ หรือสลับไปแท็บ <strong>📜 เควสย่อยบท</strong> เพื่อดูเควสประจำบทที่ 1 ได้เลย!</p>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-gold" data-quest-go="campaign">🗺️ ไปลุยด่านผจญภัย</button>
            <button type="button" class="btn btn-outline" data-switch-quest-scope="side">📜 เปิดเควสย่อยประจำบท</button>
          </div>
        </div>
      </div>
    `;
  }

  const activeTabScope = questViewState.activeScope;
  const notif = questManager.getNotificationSummary(now);

  if (activeTabScope === 'side') {
    return `
      <div class="quest-view-container is-side-scope" data-quest-active-scope="side">
        <div class="quest-header-bar">
          <div class="quest-header-left">
            <span class="quest-header-title">📋 ภารกิจ</span>
            <div class="quest-scope-tabs" role="tablist">
              <button type="button" role="tab" aria-selected="false" class="quest-scope-tab" data-switch-quest-scope="daily">
                <span>รายวัน</span>
                ${notif.claimableDailyTotal > 0 ? `<span class="quest-tab-badge">${notif.claimableDailyTotal}</span>` : ''}
              </button>
              <button type="button" role="tab" aria-selected="false" class="quest-scope-tab" data-switch-quest-scope="weekly">
                <span>รายสัปดาห์</span>
                ${notif.claimableWeeklyTotal > 0 ? `<span class="quest-tab-badge">${notif.claimableWeeklyTotal}</span>` : ''}
              </button>
              <button type="button" role="tab" aria-selected="true" class="quest-scope-tab active" data-switch-quest-scope="side">
                <span>📜 เควสย่อยบท</span>
                ${sideClaimable > 0 ? `<span class="quest-tab-badge">${sideClaimable}</span>` : ''}
              </button>
            </div>
          </div>
          <div class="quest-reset-timer" title="เควสย่อยประจำบทนับความคืบหน้าอัตโนมัติและรับรางวัลได้ครั้งเดียวถาวร">
            ✨ <strong>นับอัตโนมัติ (แบบ A)</strong> • รับครั้งเดียวถาวร
          </div>
        </div>

        <div class="quest-side-embed" id="quest-side-embed">
          ${renderSideQuestPanelHtml()}
        </div>
      </div>
    `;
  }

  const scope: QuestScope = activeTabScope;
  const pointsInfo = questManager.getPointsInfo(scope, now);
  const chests = questManager.getChestStatuses(scope, now);
  const quests = questManager.getQuestStatuses(scope, now);
  const resetMs = scope === 'daily' ? getMsUntilNextDailyReset(now) : getMsUntilNextWeeklyReset(now);
  const countdownText = formatQuestCountdown(resetMs, scope);
  const pct = Math.min(100, Math.round((pointsInfo.points / Math.max(1, pointsInfo.cap)) * 100));
  const claimableInScope =
    scope === 'daily' ? notif.claimableDailyTotal : notif.claimableWeeklyTotal;

  const chestsHtml = chests
    .map(ch => {
      const stateCls = ch.isClaimed
        ? 'is-claimed'
        : ch.canClaim
        ? 'is-claimable'
        : 'is-locked';
      const rewardTooltip = formatBundleShortLabels(ch.rewards).join(' • ');
      const highlight = formatChestMiniHighlight(ch.rewards);
      const statusText = ch.isClaimed ? '✔ รับแล้ว' : ch.canClaim ? 'รับ ✨' : `${ch.milestone.pointsRequired} แต้ม`;

      return `
        <button
          type="button"
          class="quest-chest-node ${stateCls}"
          data-claim-chest="${ch.milestone.pointsRequired}"
          data-chest-scope="${scope}"
          title="หีบ ${ch.milestone.pointsRequired} แต้ม: ${rewardTooltip}"
          ${ch.canClaim ? '' : 'data-preview-only="1"'}
        >
          ${ch.canClaim ? '<span class="quest-red-dot" aria-hidden="true"></span>' : ''}
          <span class="q-chest-icon">${ch.isClaimed ? '✅' : ch.milestone.icon}</span>
          <span class="q-chest-pts">${ch.milestone.pointsRequired}</span>
          <span class="q-chest-mini">${highlight}</span>
          <span class="q-chest-status">${statusText}</span>
        </button>
      `;
    })
    .join('');

  const rowsHtml = quests
    .map(item => {
      const rowPct = Math.min(100, Math.round((item.progress / Math.max(1, item.target)) * 100));
      const rowCls = item.canClaim
        ? 'is-ready'
        : item.isClaimed
        ? 'is-claimed'
        : item.def.isPassiveTracker
        ? 'is-tracker'
        : 'is-pending';

      let actionBtnHtml = '';
      if (item.def.isPassiveTracker) {
        actionBtnHtml = item.isCompleted
          ? `<span class="quest-done-pill">✔ ครบแล้ว</span>`
          : `<button type="button" class="quest-act-btn is-go" data-switch-quest-scope="daily" title="ไปเก็บหีบรายวัน 100 แต้ม">รายวัน ➜</button>`;
      } else if (item.canClaim) {
        actionBtnHtml = `
          <button type="button" class="quest-act-btn is-claim" data-claim-quest="${item.def.id}" data-quest-scope="${scope}">
            <span class="quest-red-dot" aria-hidden="true"></span>
            รับ ✨
          </button>
        `;
      } else if (item.isClaimed) {
        actionBtnHtml = `<span class="quest-done-pill">✔ รับแล้ว</span>`;
      } else {
        actionBtnHtml = `
          <button type="button" class="quest-act-btn is-go" data-quest-go="${item.def.targetTab}">
            ไปเลย ➜
          </button>
        `;
      }

      const pointsLabel = item.def.isPassiveTracker
        ? `+20/วัน`
        : `+${item.def.points}`;

      return `
        <div class="quest-row ${rowCls}">
          <div class="quest-row-icon" aria-hidden="true">${item.def.icon}</div>
          <div class="quest-row-main">
            <div class="quest-row-top">
              <span class="quest-row-title" title="${item.def.description}">${item.def.title}</span>
              <span class="quest-row-pts">${pointsLabel} แต้ม</span>
            </div>
            <div class="quest-row-progress-wrap">
              <div class="quest-row-bar">
                <div class="quest-row-bar-fill" style="width: ${rowPct}%;"></div>
              </div>
              <span class="quest-row-frac">${item.progress}/${item.target}</span>
            </div>
          </div>
          <div class="quest-row-action">
            ${actionBtnHtml}
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="quest-view-container" data-quest-active-scope="${scope}">
      <!-- Top Bar: Title + Scope Tabs + Countdown -->
      <div class="quest-header-bar">
        <div class="quest-header-left">
          <span class="quest-header-title">📋 ภารกิจ</span>
          <div class="quest-scope-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected="${scope === 'daily'}"
              class="quest-scope-tab ${scope === 'daily' ? 'active' : ''}"
              data-switch-quest-scope="daily"
            >
              <span>รายวัน</span>
              ${notif.claimableDailyTotal > 0 ? `<span class="quest-tab-badge">${notif.claimableDailyTotal}</span>` : ''}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected="${scope === 'weekly'}"
              class="quest-scope-tab ${scope === 'weekly' ? 'active' : ''}"
              data-switch-quest-scope="weekly"
            >
              <span>รายสัปดาห์</span>
              ${notif.claimableWeeklyTotal > 0 ? `<span class="quest-tab-badge">${notif.claimableWeeklyTotal}</span>` : ''}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected="false"
              class="quest-scope-tab"
              data-switch-quest-scope="side"
            >
              <span>📜 เควสย่อยบท</span>
              ${sideClaimable > 0 ? `<span class="quest-tab-badge">${sideClaimable}</span>` : ''}
            </button>
          </div>
        </div>
        <div class="quest-reset-timer" title="${scope === 'daily' ? 'รีเซ็ตทุกวันเวลา 04:00 น.' : 'รีเซ็ตทุกวันจันทร์เวลา 04:00 น.'}">
          ⏳ รีเซ็ตใน <strong id="quest-countdown-val">${countdownText}</strong>
        </div>
      </div>

      ${questViewState.lastClaimBanner ? `
        <div class="quest-claim-feedback" role="status">
          <span>${questViewState.lastClaimBanner}</span>
          <button type="button" class="quest-feedback-close" id="btn-close-quest-feedback" aria-label="ปิดข้อความ">✕</button>
        </div>
      ` : ''}

      <!-- Responsive Body (Stacked on PC/Mobile Portrait, 2-Column Split on Mobile Landscape) -->
      <div class="quest-main-split">
        <!-- Milestone Points & Chests Panel -->
        <section class="quest-milestone-panel" aria-label="แต้มกิจกรรมและหีบรางวัล">
          <div class="quest-points-head">
            <span class="quest-points-label">${scope === 'daily' ? '⭐ แต้มวันนี้' : '🏆 แต้มสัปดาห์นี้'}</span>
            <span class="quest-points-val"><strong>${pointsInfo.points}</strong> / ${pointsInfo.cap}</span>
          </div>
          <div class="quest-points-track">
            <div class="quest-points-fill" style="width: ${pct}%;"></div>
          </div>
          <div class="quest-chests-row cols-${chests.length}">
            ${chestsHtml}
          </div>
          ${claimableInScope > 0 ? `
            <div class="quest-claim-all-inline">
              <button type="button" class="btn btn-gold quest-claim-all-btn" id="btn-quest-claim-all" data-claim-scope="${scope}">
                ✨ รับทั้งหมด (${claimableInScope})
              </button>
            </div>
          ` : ''}
        </section>

        <!-- Quest List Panel -->
        <section class="quest-list-panel" aria-label="รายการภารกิจ">
          ${rowsHtml}
        </section>
      </div>

      ${claimableInScope > 0 ? `
        <div class="quest-claim-all-sticky">
          <button type="button" class="btn btn-gold quest-claim-all-btn" data-claim-all-sticky="${scope}">
            ✨ รับทั้งหมด (${claimableInScope})
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

export function bindQuestViewEvents(
  container: HTMLElement,
  onRerender: () => void,
  onNavigateTab: (tab: NavTab) => void
): void {
  clearQuestCountdownTimer();

  // Live countdown update every second while viewing Daily/Weekly Quests
  if (typeof window !== 'undefined' && questViewState.activeScope !== 'side') {
    questCountdownTimer = window.setInterval(() => {
      const el = container.querySelector<HTMLElement>('#quest-countdown-val');
      if (!el || questViewState.activeScope === 'side') {
        clearQuestCountdownTimer();
        return;
      }
      const sc = questViewState.activeScope;
      const ms = sc === 'daily' ? getMsUntilNextDailyReset() : getMsUntilNextWeeklyReset();
      el.textContent = formatQuestCountdown(ms, sc);
    }, 1000);
  }

  // Bind embedded Side-Quests panel when activeScope === 'side'
  const sideEmbed = container.querySelector<HTMLElement>('#quest-side-embed');
  if (sideEmbed && questViewState.activeScope === 'side') {
    bindSideQuestPanelEvents(
      sideEmbed,
      {
        onRefresh: onRerender,
        onGoStage: (_stageId, chapter) => {
          setActiveCampaignChapter(chapter);
          clearQuestCountdownTimer();
          onNavigateTab('campaign');
        },
        onNavigateTab: (tab) => {
          clearQuestCountdownTimer();
          onNavigateTab(tab);
        },
      },
      () => {
        sideEmbed.innerHTML = renderSideQuestPanelHtml();
        bindQuestViewEvents(container, onRerender, onNavigateTab);
      }
    );
  }

  container.querySelector('#btn-close-quest-feedback')?.addEventListener('click', () => {
    questViewState.lastClaimBanner = null;
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-switch-quest-scope]').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const next = btn.dataset.switchQuestScope as QuestViewTabScope;
      if (next && next !== questViewState.activeScope) {
        questViewState.activeScope = next;
        questViewState.lastClaimBanner = null;
        onRerender();
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-quest-go]').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const targetTab = btn.dataset.questGo as NavTab;
      if (targetTab) {
        clearQuestCountdownTimer();
        onNavigateTab(targetTab);
      }
    });
  });

  const activeDailyOrWeeklyScope = (): QuestScope =>
    questViewState.activeScope === 'weekly' ? 'weekly' : 'daily';

  container.querySelectorAll<HTMLButtonElement>('[data-claim-quest]').forEach(btn => {
    btn.addEventListener('click', () => {
      const questId = btn.dataset.claimQuest;
      const sc = (btn.dataset.questScope as QuestScope) || activeDailyOrWeeklyScope();
      if (!questId) return;
      const res = questManager.claimQuest(sc, questId);
      if (res.success) {
        audioManager.playSfx('sfx_upgrade_success');
        questViewState.lastClaimBanner = formatGrantedSummary(res);
        onRerender();
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-claim-chest]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pts = Number(btn.dataset.claimChest || 0);
      const sc = (btn.dataset.chestScope as QuestScope) || activeDailyOrWeeklyScope();
      if (!pts) return;
      if (btn.dataset.previewOnly === '1') {
        audioManager.playSfx('sfx_ui_click');
        questViewState.lastClaimBanner = btn.title || `หีบรางวัล ${pts} แต้ม`;
        onRerender();
        return;
      }
      const res = questManager.claimChest(sc, pts);
      if (res.success) {
        audioManager.playSfx('sfx_victory_fanfare');
        questViewState.lastClaimBanner = formatGrantedSummary(res);
        onRerender();
      }
    });
  });

  const handleClaimAll = (sc: QuestScope) => {
    const res = questManager.claimAll(sc);
    if (res.success) {
      audioManager.playSfx('sfx_victory_fanfare');
      questViewState.lastClaimBanner = formatGrantedSummary(res);
      onRerender();
    }
  };

  container.querySelector<HTMLButtonElement>('#btn-quest-claim-all')?.addEventListener('click', (e) => {
    const sc = ((e.currentTarget as HTMLButtonElement).dataset.claimScope as QuestScope) || activeDailyOrWeeklyScope();
    handleClaimAll(sc);
  });

  container.querySelector<HTMLButtonElement>('[data-claim-all-sticky]')?.addEventListener('click', (e) => {
    const sc = ((e.currentTarget as HTMLButtonElement).dataset.claimAllSticky as QuestScope) || activeDailyOrWeeklyScope();
    handleClaimAll(sc);
  });
}

