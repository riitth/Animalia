/**
 * Boss Rush View UI Component (🔥 มหกรรมล่าบอสสะสมดาเมจ — Boss Rush: Titan Trial)
 */

import { saveManager } from '../engine/save_manager';
import { getPetSpriteSet } from './pet_sprites';
import {
  bossRushManager,
  BOSS_RUSH_DAILY_LIMIT,
  BOSS_RUSH_MILESTONES,
  BOSS_RUSH_RANK_TIERS,
  getBossRushRankTier,
  type BossRushRunResult,
} from '../engine/boss_rush_manager';
import { showToast } from './toast';
import { openCustomStageBriefingModal } from './campaign_view';
import { audioManager } from '../engine/audio_manager';
import elementsData from '../data/elements.json';

const ELEMENT_MAP = new Map<string, { id: string; name: string; icon: string }>(
  (elementsData as any).elements.map((e: any) => [e.id, e])
);

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getBossPortraitHtml(bossId: string, name: string): string {
  const sprites = getPetSpriteSet(bossId);
  if (sprites?.idle) {
    return `<img src="${sprites.idle}" class="br-boss-sprite-img" alt="${escapeHtml(name)}" />`;
  }
  return `<span class="br-boss-emoji">👹</span>`;
}

export function renderBossRushViewHtml(now: Date = new Date()): string {
  if (!bossRushManager.isUnlocked()) {
    return `
      <section class="br-page">
        <div class="br-locked-panel">
          <div class="br-locked-icon">🔥🔒</div>
          <h2>กิจกรรม Boss Rush: มหกรรมล่าบอสยังไม่ปลดล็อก</h2>
          <p>พิชิตเนื้อเรื่อง <strong>บทที่ 2 (ด่าน 2-10)</strong> เพื่อปลดล็อกสนามล่าบอส 3v3 สะสมดาเมจประจำสัปดาห์</p>
          <button type="button" class="br-btn-primary" id="btn-br-go-campaign">🗺️ ไปลุยด่านเนื้อเรื่อง</button>
        </div>
      </section>
    `;
  }

  const prog = bossRushManager.ensureReset(now);
  const boss = bossRushManager.getCurrentBoss(now);
  const bossElem = ELEMENT_MAP.get(boss.element);
  const remainingRuns = bossRushManager.getRemainingRunsToday(now);
  const currentTier = getBossRushRankTier(prog.bestWeeklyScore);
  const leaderboard = bossRushManager.getSimulatedLeaderboard(now);
  const pending = prog.pendingSettlement;

  const weakBadges = boss.weakElements
    .map((elId) => {
      const el = ELEMENT_MAP.get(elId);
      return `<span class="br-weak-pill">${el?.icon || '✨'} ${el?.name || elId} (+5%/ตัว)</span>`;
    })
    .join('');

  const milestonesHtml = BOSS_RUSH_MILESTONES.map((ms) => {
    const claimed = prog.claimedMilestoneIds.includes(ms.id);
    const reached = prog.weeklyCumulativeDamage >= ms.targetDamage;
    const canClaim = reached && !claimed;
    const pct = Math.min(100, Math.round((prog.weeklyCumulativeDamage / ms.targetDamage) * 100));
    return `
      <div class="br-ms-card${claimed ? ' is-claimed' : canClaim ? ' is-ready' : ''}">
        <div class="br-ms-top">
          <strong>${ms.title}</strong>
          <span class="br-ms-pct">${pct}%</span>
        </div>
        <div class="br-ms-reward">${ms.rewardSummary}</div>
        <div class="br-ms-bar"><div class="br-ms-fill" style="width:${pct}%"></div></div>
        <button
          type="button"
          class="br-ms-btn${canClaim ? ' ready' : ''}"
          data-br-claim-ms="${ms.id}"
          ${!canClaim ? 'disabled' : ''}
        >
          ${claimed ? '✓ รับแล้ว' : canClaim ? '🎁 กดรับรางวัล' : `${prog.weeklyCumulativeDamage.toLocaleString()}/${ms.targetDamage.toLocaleString()}`}
        </button>
      </div>
    `;
  }).join('');

  const leaderboardHtml = leaderboard
    .map((row) => `
      <div class="br-lb-row${row.isPlayer ? ' is-player' : ''}">
        <span class="br-lb-rank">#${row.rank}</span>
        <span class="br-lb-name">${escapeHtml(row.name)}</span>
        <span class="br-lb-tier">${row.tier ? `${row.tier.icon} ${row.tier.name}` : '—'}</span>
        <strong class="br-lb-score">${row.score.toLocaleString()}</strong>
      </div>
    `)
    .join('');

  const tiersHtml = BOSS_RUSH_RANK_TIERS.map((t) => {
    const isCurrent = currentTier?.id === t.id;
    return `
      <div class="br-tier-row${isCurrent ? ' is-current' : ''}">
        <span class="br-tier-badge">${t.icon} ${t.name}</span>
        <span class="br-tier-req">≥ ${t.minScore.toLocaleString()}</span>
        <span class="br-tier-rew">${t.rewardSummary}</span>
      </div>
    `;
  }).join('');

  return `
    <section class="br-page">
      ${
        pending
          ? `
            <div class="br-settlement-banner">
              <div>
                <strong>🏆 สรุปผล Boss Rush สัปดาห์ที่แล้ว (${escapeHtml(pending.bossName)})</strong>
                <div>คะแนนสูงสุด: ${pending.bestScore.toLocaleString()} • ระดับ <strong>${pending.rankTierId.toUpperCase()}</strong></div>
              </div>
              <button type="button" class="br-btn-claim-settlement" id="btn-br-claim-settlement">🎁 กดรับรางวัลประจำสัปดาห์</button>
            </div>
          `
          : ''
      }

      <div class="br-hero-card">
        <div class="br-boss-showcase">
          <div class="br-boss-avatar">${getBossPortraitHtml(boss.id, boss.name)}</div>
          <div class="br-boss-info">
            <div class="br-boss-eyebrow">🔥 บอสประจำสัปดาห์ • ทีม 3v3 ปะทะบอสยักษ์อมตะ (10 รอบ)</div>
            <h2 class="br-boss-name">${escapeHtml(boss.name)} <span class="br-boss-sub">(${escapeHtml(boss.title)})</span></h2>
            <div class="br-boss-tags">
              <span class="br-elem-pill">${bossElem?.icon || '✨'} ธาตุ${bossElem?.name || boss.element}</span>
              ${weakBadges}
            </div>
            <p class="br-boss-mech">${escapeHtml(boss.mechanicsSummary)}</p>
            <div class="br-phase-rules">
              <span>🛡️ ภูมิคุ้มกันบอสยักษ์: ป้องกันสถานะผิดปกติทุกชนิด 100%</span>
              <span>⚡ รอบ 4–6: ATK +20% (ระดมโจมตีครบ 6 ครั้ง → 💥 Stagger รับดาเมจ ×1.35!)</span>
              <span>💀 รอบ 7–10: ATK +45% • รอดชีวิตครบ 10 รอบรับโบนัส +15%</span>
            </div>
          </div>
        </div>

        <div class="br-stats-actions">
          <div class="br-stat-grid">
            <div class="br-stat-box">
              <span class="lbl">อันดับปัจจุบัน</span>
              <strong>${currentTier ? `${currentTier.icon} ${currentTier.name}` : '— ยังไม่มีอันดับ'}</strong>
            </div>
            <div class="br-stat-box">
              <span class="lbl">คะแนนสูงสุดสัปดาห์นี้</span>
              <strong>${prog.bestWeeklyScore.toLocaleString()}</strong>
            </div>
            <div class="br-stat-box">
              <span class="lbl">ดาเมจสะสมสัปดาห์นี้</span>
              <strong>${prog.weeklyCumulativeDamage.toLocaleString()}</strong>
            </div>
            <div class="br-stat-box">
              <span class="lbl">โควต้าท้าทายวันนี้</span>
              <strong>${remainingRuns}/${BOSS_RUSH_DAILY_LIMIT} รอบ</strong>
            </div>
          </div>

          <div class="br-action-btns">
            <button
              type="button"
              class="br-btn-primary"
              id="btn-br-start-official"
              ${remainingRuns <= 0 ? 'disabled' : ''}
            >
              ⚔️ ท้าทายบอส (${remainingRuns > 0 ? 'ใช้ 1 รอบ' : 'ครบโควต้าวันนี้'})
            </button>
            <button type="button" class="br-btn-secondary" id="btn-br-start-practice">
              🧪 โหมดซ้อมฟรี (ไม่เสียรอบ)
            </button>
          </div>
        </div>
      </div>

      <div class="br-section">
        <h3>🎁 หีบดาเมจสะสมประจำสัปดาห์ (รีเซ็ตจันทร์ 04:00 น.)</h3>
        <div class="br-ms-grid">${milestonesHtml}</div>
      </div>

      <div class="br-two-col">
        <div class="br-section">
          <h3>🏆 กระดานอันดับประจำสัปดาห์</h3>
          <div class="br-lb-list">${leaderboardHtml}</div>
        </div>
        <div class="br-section">
          <h3>🎖️ รางวัลสรุปอันดับ 7 ระดับ (จันทร์ 04:00 น.)</h3>
          <div class="br-tier-list">${tiersHtml}</div>
        </div>
      </div>

      <div id="stage-detail-modal-root"></div>
    </section>
  `;
}

export function renderBossRushResultModalHtml(result: BossRushRunResult): string {
  return `
    <div class="br-result-backdrop" id="boss-rush-result-modal-backdrop">
      <div class="br-result-card">
        <div class="br-result-head">
          <div class="br-grade-badge grade-${result.grade.toLowerCase()}">${result.grade}</div>
          <div>
            <h3>${result.isPractice ? '🧪 สรุปผลการซ้อม Boss Rush' : '🔥 สรุปผลศึก Boss Rush'}</h3>
            <div class="br-result-boss">${escapeHtml(result.boss.name)} • จบรอบที่ ${result.roundsCompleted}/10</div>
          </div>
          ${result.isNewBestScore ? '<span class="br-new-record">✨ NEW RECORD!</span>' : ''}
        </div>

        <div class="br-result-rows">
          <div class="br-r-row"><span>💥 ดาเมจรวมที่ทำได้</span><strong>${result.totalDamage.toLocaleString()}</strong></div>
          <div class="br-r-row"><span>🛡️ โบนัสอยู่รอดครบ 10 รอบ (${result.survivingAllies}/${result.totalAllies})</span><strong>+${result.survivalBonusPct}%</strong></div>
          <div class="br-r-row"><span>☯️ โบนัสธาตุชนะทาง (${result.weakElementHeroCount} ตัว)</span><strong>+${result.elementBonusPct}%</strong></div>
          <div class="br-r-row"><span>💫 จำนวนครั้งที่ทำ Stagger (เกราะแตก)</span><strong>${result.staggerTriggers} ครั้ง</strong></div>
          <div class="br-r-row highlight"><span>🏆 คะแนนรอบนี้ (Final Score)</span><strong>${result.finalScore.toLocaleString()}</strong></div>
          <div class="br-r-row"><span>🎖️ อันดับปัจจุบัน</span><strong>${result.rankTier ? `${result.rankTier.icon} ${result.rankTier.name}` : 'ยังไม่ติดอันดับ'}</strong></div>
        </div>

        <div class="br-result-rewards">
          ${
            result.isPractice
              ? '<div class="br-practice-note">🧪 โหมดซ้อม: ไม่หักโควต้ารายวัน ไม่บันทึกคะแนน และไม่แจกรางวัล</div>'
              : `<div class="br-reward-pills">🎁 รางวัลจบรอบ: <span>🪙 +${result.perRunGold.toLocaleString()} Gold</span> <span>🍖 +${result.perRunFood.toLocaleString()} Food</span></div>`
          }
        </div>

        <div class="br-result-actions">
          <button type="button" class="br-btn-primary" id="btn-br-result-back">กลับหน้ากิจกรรม Boss Rush</button>
        </div>
      </div>
    </div>
  `;
}

export function bindBossRushViewEvents(
  container: HTMLElement,
  onStartBattle: (opts: { isPractice: boolean }) => void,
  onUpdate: () => void,
  onGoCampaign: () => void,
  onNavigateToHeroes?: () => void,
  onNavigateToElements?: (elementId?: string) => void
): void {
  container.querySelector('#btn-br-go-campaign')?.addEventListener('click', onGoCampaign);

  const openBossRushFormationModal = (isPractice: boolean) => {
    if (!isPractice) {
      const chk = bossRushManager.canStartOfficialRun();
      if (!chk.canStart) {
        showToast(chk.reason || 'ใช้สิทธิ์ท้าทายครบโควต้าวันนี้แล้ว', 'error');
        return;
      }
    }

    audioManager.playSfx('sfx_ui_modal');
    const boss = bossRushManager.getCurrentBoss();
    const stageDef = bossRushManager.toStageBriefingDefinition({ isPractice });
    const remainingRuns = bossRushManager.getRemainingRunsToday();

    const customRewardsHtml = isPractice
      ? '<span class="reward-chip">🧪 โหมดซ้อมฟรี (ไม่หักโควต้า • ไม่บันทึกคะแนน)</span>'
      : `
        <span class="reward-chip">🪙 1,500–2,800 Gold/รอบ</span>
        <span class="reward-chip">🍖 900–1,600 Food/รอบ</span>
        <span class="reward-chip">🏆 สะสมดาเมจหีบ & อันดับสัปดาห์</span>
      `;

    openCustomStageBriefingModal(
      container,
      stageDef,
      () => onStartBattle({ isPractice }),
      onNavigateToHeroes || onGoCampaign,
      onNavigateToElements ? () => onNavigateToElements(boss.element) : undefined,
      {
        headerTag: isPractice
          ? `🧪 โหมดซ้อม Boss Rush • 3v3 vs บอสยักษ์ (10 รอบ)`
          : `🔥 ศึก Boss Rush (เหลือ ${remainingRuns}/${BOSS_RUSH_DAILY_LIMIT} รอบ) • 3v3 vs บอสยักษ์`,
        customRewardsHtml,
        guideIcon: isPractice ? '🧪' : '🔥',
        guideHeading: 'ข้อมูลบอส & เคล็ดลับทำคะแนนสูงสุด:',
        launchButtonLabel: isPractice
          ? '🧪 เริ่มซ้อมปะทะบอส (ฟรี)'
          : '🔥 เริ่มศึกท้าทายบอส (ใช้ 1 รอบ)',
      }
    );
  };

  container.querySelector('#btn-br-start-official')?.addEventListener('click', () => {
    openBossRushFormationModal(false);
  });

  container.querySelector('#btn-br-start-practice')?.addEventListener('click', () => {
    openBossRushFormationModal(true);
  });

  container.querySelector('#btn-br-claim-settlement')?.addEventListener('click', () => {
    const res = bossRushManager.claimWeeklySettlement();
    showToast(res.message, res.success ? 'success' : 'error');
    onUpdate();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-br-claim-ms]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.brClaimMs;
      if (!id) return;
      const res = bossRushManager.claimMilestone(id);
      showToast(res.message, res.success ? 'success' : 'error');
      onUpdate();
    });
  });

  // Sync save cleanly
  saveManager.getData();
}

