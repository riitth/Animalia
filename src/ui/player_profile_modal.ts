/**
 * Summoner Profile Modal (🎖️ โปรไฟล์ผู้อัญเชิญ: ระบบ LV ผู้เล่นหลัก & ระบบฉายา 18 แบบ)
 *
 * เปิดได้จากการคลิกแถบชื่อ/เลเวลผู้เล่นบน Header ด้านบน
 * แบ่งเป็น 2 แท็บสะอาดตา:
 * 1) 🎖️ ระดับผู้อัญเชิญ (LV, แถบ EXP, ยศ, โบนัสติดตัวถาวร, หีบหมุดหมายทุก 5 เลเวล)
 * 2) 🏷️ คลังฉายา (18 ฉายา 6 หมวด, สวมใส่สลับตามกิจกรรมได้ฟรี, หีบสะสมฉายา 3/6/10/14)
 */

import { saveManager } from '../engine/save_manager';
import {
  playerProfileManager,
  MAX_PLAYER_LEVEL,
  PLAYER_LEVEL_MILESTONES,
  TITLE_COLLECTION_MILESTONES,
  getPlayerExpRequiredForLevel,
  getPlayerLevelPerks,
  getSummonerRankInfo,
  type PlayerTitleCategory,
  type PlayerTitleId,
} from '../engine/player_profile_manager';
import { showToast } from './toast';

type ProfileModalTab = 'level' | 'titles';
type TitleFilterCat = 'all' | PlayerTitleCategory;

let activeTab: ProfileModalTab = 'level';
let activeTitleCat: TitleFilterCat = 'all';

const CATEGORY_LABELS: Record<TitleFilterCat, string> = {
  all: 'ทั้งหมด',
  adventure: '🗺️ ผจญภัย',
  challenge: '🗼 ท้าทาย',
  collector: '🐾 สะสม',
  research_exp: '🔬 วิจัย·สำรวจ',
  craft: '⚒️ ช่างฝีมือ',
  level: '👑 เลเวลหลัก',
};

const RARITY_LABELS: Record<string, string> = {
  common: 'ทั่วไป',
  rare: 'หายาก',
  epic: 'มหากาพย์',
  legendary: 'ตำนาน',
};

function renderLevelTabHtml(): string {
  const save = saveManager.getData();
  const prof = playerProfileManager.ensureProfileData(save);
  const lv = save.playerLevel || 1;
  const exp = save.playerExp || 0;
  const req = getPlayerExpRequiredForLevel(lv);
  const pct = lv >= MAX_PLAYER_LEVEL ? 100 : Math.min(100, Math.round((exp / Math.max(1, req)) * 100));
  const rank = getSummonerRankInfo(lv);
  const perks = getPlayerLevelPerks(lv);
  const activeTitle = playerProfileManager.getEquippedTitle(save);

  const milestonesHtml = PLAYER_LEVEL_MILESTONES.map((ms) => {
    const reached = lv >= ms.level;
    const claimed = prof.claimedLevelMilestones.includes(ms.level);
    const canClaim = reached && !claimed;
    return `
      <div class="ppm-ms-row${claimed ? ' is-claimed' : canClaim ? ' is-ready' : ''}">
        <div class="ppm-ms-left">
          <span class="ppm-ms-lv">Lv.${ms.level}</span>
          <span class="ppm-ms-icon">${ms.icon}</span>
          <span class="ppm-ms-rw">${ms.rewardSummary}</span>
        </div>
        <div class="ppm-ms-right">
          ${
            claimed
              ? '<span class="ppm-state-tag is-done">✓ รับแล้ว</span>'
              : canClaim
                ? `<button type="button" class="ppm-btn-claim" data-ppm-claim-lv="${ms.level}">🎁 รับรางวัล</button>`
                : `<span class="ppm-state-tag">ยังไม่ถึง</span>`
          }
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="ppm-hero-banner" style="--ppm-rank-color:${rank.color}; --ppm-rank-bg:${rank.bgTint};">
      <div class="ppm-rank-crest">${rank.icon}</div>
      <div class="ppm-hero-meta">
        <div class="ppm-name-line">
          <strong>${save.playerName}</strong>
          <span class="ppm-rank-pill">${rank.name}</span>
          ${activeTitle ? `<span class="ppm-title-pill is-${activeTitle.rarity}">${activeTitle.icon} ${activeTitle.name}</span>` : ''}
        </div>
        <div class="ppm-exp-row">
          <span class="ppm-lv-big">Lv.${lv} <small>/ ${MAX_PLAYER_LEVEL}</small></span>
          <span class="ppm-exp-num">${lv >= MAX_PLAYER_LEVEL ? 'MAX LEVEL' : `EXP ${exp.toLocaleString()} / ${req.toLocaleString()} (${pct}%)`}</span>
        </div>
        <div class="ppm-exp-bar"><div class="ppm-exp-fill" style="width:${pct}%"></div></div>
      </div>
    </div>

    <div class="ppm-section">
      <div class="ppm-sec-title">✨ โบนัสติดตัวถาวรจาก LV ผู้อัญเชิญ (ผลรวมทั้งไอดี)</div>
      <div class="ppm-perks-grid">
        <div class="ppm-perk-card">
          <span class="ppk-icon">⚔️</span>
          <div>
            <strong>HP / ATK / DEF ทั้งทีม</strong>
            <div class="ppk-val">+${Math.round(perks.combatAtkPct * 100)}% <small>(สูงสุด +6%)</small></div>
          </div>
        </div>
        <div class="ppm-perk-card">
          <span class="ppk-icon">🥚</span>
          <div>
            <strong>ลดเวลาฟักไข่</strong>
            <div class="ppk-val">-${perks.hatchTimeRedPct}% <small>(สูงสุด -10%)</small></div>
          </div>
        </div>
        <div class="ppm-perk-card">
          <span class="ppk-icon">📦</span>
          <div>
            <strong>ช่องเก็บเครื่องประดับฟรี</strong>
            <div class="ppk-val">+${perks.bonusStorageSlots} ช่อง <small>(สูงสุด +30)</small></div>
          </div>
        </div>
        <div class="ppm-perk-card">
          <span class="ppk-icon">🪙</span>
          <div>
            <strong>ทอง & เสบียงจากด่าน</strong>
            <div class="ppk-val">+${perks.stageGoldFoodBonusPct}% <small>(สูงสุด +12%)</small></div>
          </div>
        </div>
      </div>
    </div>

    <div class="ppm-section">
      <div class="ppm-sec-title">🎁 หีบหมุดหมายทุก 5 เลเวล (Lv.5 – Lv.60)</div>
      <div class="ppm-ms-list">${milestonesHtml}</div>
    </div>
  `;
}

function renderTitlesTabHtml(): string {
  const save = saveManager.getData();
  const prof = playerProfileManager.ensureProfileData(save);
  const statuses = playerProfileManager.getTitleStatuses(save);
  const unlockedCount = statuses.filter((s) => s.unlocked).length;
  const activeTitle = playerProfileManager.getEquippedTitle(save);

  const filtered = statuses.filter((s) => activeTitleCat === 'all' || s.def.category === activeTitleCat);
  filtered.sort((a, b) => {
    if (a.equipped !== b.equipped) return a.equipped ? -1 : 1;
    if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
    return 0;
  });

  const colMilestonesHtml = TITLE_COLLECTION_MILESTONES.map((ms) => {
    const reached = unlockedCount >= ms.count;
    const claimed = prof.claimedTitleMilestones.includes(ms.count);
    const canClaim = reached && !claimed;
    return `
      <div class="ppm-col-chip${claimed ? ' is-claimed' : canClaim ? ' is-ready' : ''}">
        <div class="pcc-top">${ms.icon} <strong>ครบ ${ms.count} ฉายา</strong></div>
        <div class="pcc-rw">${ms.rewardSummary}</div>
        ${
          claimed
            ? '<span class="ppm-state-tag is-done">✓ รับแล้ว</span>'
            : canClaim
              ? `<button type="button" class="ppm-btn-claim ppm-btn-claim--xs" data-ppm-claim-tcol="${ms.count}">🎁 รับ</button>`
              : `<span class="ppm-state-tag">${unlockedCount}/${ms.count}</span>`
        }
      </div>
    `;
  }).join('');

  const cardsHtml = filtered
    .map(({ def, current, target, unlocked, equipped }) => {
      const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
      return `
        <div class="ppm-title-card is-${def.rarity}${unlocked ? ' is-unlocked' : ' is-locked'}${equipped ? ' is-equipped' : ''}">
          <div class="ptc-top">
            <span class="ptc-icon">${def.icon}</span>
            <div class="ptc-head">
              <div class="ptc-name-row">
                <strong>${def.name}</strong>
                <span class="ptc-rar is-${def.rarity}">${RARITY_LABELS[def.rarity] || def.rarity}</span>
              </div>
              <div class="ptc-req">${def.requirementText}</div>
            </div>
            <div class="ptc-action">
              ${
                equipped
                  ? `<button type="button" class="ppm-btn-unequip" data-ppm-equip-title="">ถอดออก</button>`
                  : unlocked
                    ? `<button type="button" class="ppm-btn-equip" data-ppm-equip-title="${def.id}">สวมใส่</button>`
                    : `<span class="ptc-prog-num">${current}/${target}</span>`
              }
            </div>
          </div>
          <div class="ptc-bonus">✨ <strong>โบนัสเมื่อสวมใส่:</strong> ${def.bonusText}</div>
          ${!unlocked ? `<div class="ptc-prog-bar"><div class="ptc-prog-fill" style="width:${pct}%"></div></div>` : ''}
        </div>
      `;
    })
    .join('');

  return `
    <div class="ppm-active-title-strip">
      <div>
        <div class="pats-label">ฉายาที่สวมใส่อยู่ (เลือกใส่ได้ครั้งละ 1 ฉายา • สลับได้ฟรีตลอดเวลา)</div>
        <div class="pats-val">
          ${
            activeTitle
              ? `<span class="ppm-title-pill is-${activeTitle.rarity}">${activeTitle.icon} ${activeTitle.name}</span> <span class="pats-bonus">${activeTitle.bonusText}</span>`
              : '<span class="pats-none">ยังไม่ได้สวมใส่ฉายา — เลือกฉายาที่ปลดล็อกด้านล่างได้เลย</span>'
          }
        </div>
      </div>
      <div class="pats-count">ปลดล็อกแล้ว <strong>${unlockedCount}/${statuses.length}</strong></div>
    </div>

    <div class="ppm-col-strip">${colMilestonesHtml}</div>

    <div class="ppm-cat-chips">
      ${(Object.keys(CATEGORY_LABELS) as TitleFilterCat[])
        .map(
          (cat) =>
            `<button type="button" class="ppm-cat-btn${activeTitleCat === cat ? ' active' : ''}" data-ppm-cat="${cat}">${CATEGORY_LABELS[cat]}</button>`
        )
        .join('')}
    </div>

    <div class="ppm-titles-list">${cardsHtml}</div>
  `;
}

export function openPlayerProfileModal(
  initialTab: ProfileModalTab = 'level',
  onUpdated?: () => void
): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('player-profile-modal-backdrop');
  if (existing) existing.remove();

  activeTab = initialTab;
  const backdrop = document.createElement('div');
  backdrop.id = 'player-profile-modal-backdrop';
  backdrop.className = 'modal-backdrop ppm-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'โปรไฟล์ผู้อัญเชิญ');

  const mount = () => {
    const save = saveManager.getData();
    const prof = playerProfileManager.ensureProfileData(save);
    const lv = save.playerLevel || 1;
    const lvAlert = PLAYER_LEVEL_MILESTONES.filter(
      (m) => lv >= m.level && !prof.claimedLevelMilestones.includes(m.level)
    ).length;
    const unlockedTitles = playerProfileManager.getTitleStatuses(save).filter((t) => t.unlocked).length;
    const titleAlert = TITLE_COLLECTION_MILESTONES.filter(
      (m) => unlockedTitles >= m.count && !prof.claimedTitleMilestones.includes(m.count)
    ).length;

    backdrop.innerHTML = `
      <div class="ppm-modal-card">
        <div class="ppm-modal-head">
          <h3>🎖️ โปรไฟล์ผู้อัญเชิญ (Summoner Profile)</h3>
          <button type="button" class="ppm-close-btn" id="btn-ppm-close" aria-label="ปิด">✕</button>
        </div>
        <div class="ppm-tabs-bar">
          <button type="button" class="ppm-tab-btn${activeTab === 'level' ? ' active' : ''}" data-ppm-tab="level">
            🎖️ ระดับผู้อัญเชิญ (Lv.${lv}) ${lvAlert > 0 ? `<span class="ppm-tab-badge">${lvAlert}</span>` : ''}
          </button>
          <button type="button" class="ppm-tab-btn${activeTab === 'titles' ? ' active' : ''}" data-ppm-tab="titles">
            🏷️ คลังฉายา (${unlockedTitles}/18) ${titleAlert > 0 ? `<span class="ppm-tab-badge">${titleAlert}</span>` : ''}
          </button>
        </div>
        <div class="ppm-modal-body">
          ${activeTab === 'level' ? renderLevelTabHtml() : renderTitlesTabHtml()}
        </div>
      </div>
    `;

    backdrop.querySelector('#btn-ppm-close')?.addEventListener('click', () => backdrop.remove());

    backdrop.querySelectorAll<HTMLButtonElement>('[data-ppm-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.ppmTab as ProfileModalTab;
        if (!t || t === activeTab) return;
        activeTab = t;
        mount();
      });
    });

    backdrop.querySelectorAll<HTMLButtonElement>('[data-ppm-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = btn.dataset.ppmCat as TitleFilterCat;
        if (!c || c === activeTitleCat) return;
        activeTitleCat = c;
        mount();
      });
    });

    backdrop.querySelectorAll<HTMLButtonElement>('[data-ppm-claim-lv]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetLv = Number(btn.dataset.ppmClaimLv || 0);
        const res = playerProfileManager.claimLevelMilestone(targetLv);
        showToast(res.message, res.success ? 'success' : 'error');
        mount();
        onUpdated?.();
      });
    });

    backdrop.querySelectorAll<HTMLButtonElement>('[data-ppm-claim-tcol]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cnt = Number(btn.dataset.ppmClaimTcol || 0);
        const res = playerProfileManager.claimTitleCollectionMilestone(cnt);
        showToast(res.message, res.success ? 'success' : 'error');
        mount();
        onUpdated?.();
      });
    });

    backdrop.querySelectorAll<HTMLButtonElement>('[data-ppm-equip-title]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = (btn.dataset.ppmEquipTitle || '') as PlayerTitleId | '';
        const res = playerProfileManager.equipTitle(tid ? tid : null);
        showToast(res.message, res.success ? 'success' : 'error');
        mount();
        onUpdated?.();
      });
    });
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.remove();
  });

  mount();
  document.body.appendChild(backdrop);
}

