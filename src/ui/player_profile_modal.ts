/**
 * Summoner Profile Modal (🎖️ โปรไฟล์ผู้อัญเชิญ: ระบบ LV ผู้เล่นหลัก & ระบบฉายา 18 แบบ)
 *
 * เปิดได้จากการคลิกแถบชื่อ/เลเวลผู้เล่นบน Header ด้านบน
 * แบ่งเป็น 2 แท็บสะอาดตา:
 * 1) 🎖️ ระดับผู้อัญเชิญ (LV, แถบ EXP, ยศ, โบนัสติดตัวถาวร, หีบหมุดหมายทุก 5 เลเวล)
 * 2) 🏷️ คลังฉายา (18 ฉายา 6 หมวด, สวมใส่สลับตามกิจกรรมได้ฟรี, หีบสะสมฉายา 3/6/10/14)
 */

import { saveManager } from '../engine/save_manager';
import { authManager } from '../engine/auth_manager';
import {
  isCloudSaveConfigured,
  cloudSetRecoveryCode,
  cloudChangePassword,
} from '../engine/cloud_save_service';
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

type ProfileModalTab = 'level' | 'titles' | 'security';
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

function renderSecurityTabHtml(): string {
  const acc = authManager.getCurrentAccount();
  if (!acc || acc.type !== 'email' || !acc.email) {
    return `
      <div class="ppm-section" style="text-align:center;padding:18px 12px;">
        <div style="font-size:2rem;margin-bottom:6px;">👤</div>
        <h4 style="margin:0 0 6px;">คุณกำลังเล่นในโหมดผู้เยี่ยมชม (Guest)</h4>
        <p style="margin:0;font-size:0.82rem;opacity:0.85;">
          บัญชี Guest ยังไม่มีรหัสผ่านและรหัสกู้คืน • กดปุ่ม <strong>บัญชี / ผูกอีเมล</strong> บนแถบด้านบนเพื่อผูกอีเมล รับโบนัส +100 💎 และปลดล็อกระบบกู้คืนบัญชีข้ามอุปกรณ์
        </p>
      </div>
    `;
  }

  const recoveryCode = authManager.ensureRecoveryCodeForAccount(acc.accountId) || '';
  return `
    <div class="ppm-section" style="margin-bottom:12px;">
      <div class="ppm-sec-title">🛡️ รหัสกู้คืนบัญชี (Recovery Code)</div>
      <p style="margin:4px 0 8px;font-size:0.78rem;color:#6b4f3a;">
        ใช้คู่กับอีเมล <strong>${acc.email}</strong> เพื่อตั้งรหัสผ่านใหม่ในหน้า <strong>ลืมรหัสผ่าน</strong> หากจำรหัสไม่ได้ กรุณาจดหรือคัดลอกเก็บไว้ในที่ปลอดภัย
      </p>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:#fff8eb;border:1.5px dashed #d97706;border-radius:10px;padding:10px 12px;">
        <code id="ppm-recovery-code-text" style="font-size:1.05rem;font-weight:900;letter-spacing:0.08em;color:#92400e;flex:1 1 auto;">${recoveryCode}</code>
        <button type="button" class="btn btn-xs btn-gold" id="btn-ppm-copy-recovery">📋 คัดลอก</button>
        <button type="button" class="btn btn-xs btn-outline" id="btn-ppm-regen-recovery">🔄 สร้างรหัสใหม่</button>
      </div>
    </div>

    <div class="ppm-section">
      <div class="ppm-sec-title">🔒 เปลี่ยนรหัสผ่านบัญชี</div>
      <form id="form-ppm-change-password" style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
        <input type="password" name="oldPassword" class="admin-input" placeholder="รหัสผ่านเดิม" autocomplete="current-password" required />
        <input type="password" name="newPassword" class="admin-input" placeholder="รหัสผ่านใหม่ (อย่างน้อย 4 ตัวอักษร)" autocomplete="new-password" minlength="4" required />
        <input type="password" name="confirmPassword" class="admin-input" placeholder="ยืนยันรหัสผ่านใหม่" autocomplete="new-password" minlength="4" required />
        <button type="submit" class="btn btn-sm btn-primary" id="btn-ppm-submit-pw">🔒 บันทึกรหัสผ่านใหม่</button>
      </form>
    </div>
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
          <button type="button" class="ppm-tab-btn${activeTab === 'security' ? ' active' : ''}" data-ppm-tab="security">
            🔐 บัญชี &amp; รหัสผ่าน
          </button>
        </div>
        <div class="ppm-modal-body">
          ${activeTab === 'level' ? renderLevelTabHtml() : activeTab === 'titles' ? renderTitlesTabHtml() : renderSecurityTabHtml()}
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

    // Security tab handlers: Copy Recovery Code, Regenerate Recovery Code, Change Password
    backdrop.querySelector('#btn-ppm-copy-recovery')?.addEventListener('click', async () => {
      const code = backdrop.querySelector('#ppm-recovery-code-text')?.textContent?.trim() || '';
      if (!code) return;
      try {
        await navigator.clipboard?.writeText(code);
        showToast(`📋 คัดลอกรหัสกู้คืน ${code} เรียบร้อยแล้ว`, 'success');
      } catch {
        showToast(`🛡️ รหัสกู้คืนของคุณคือ: ${code}`, 'info');
      }
    });

    backdrop.querySelector('#btn-ppm-regen-recovery')?.addEventListener('click', async () => {
      const acc = authManager.getCurrentAccount();
      if (!acc || acc.type !== 'email') return;
      if (!window.confirm('ยืนยันสร้างรหัสกู้คืนใหม่? รหัสกู้คืนเดิมจะไม่สามารถใช้งานได้อีก')) return;
      const newCode = authManager.ensureRecoveryCodeForAccount(acc.accountId, true);
      if (!newCode) return;
      if (isCloudSaveConfigured() && acc.cloudSessionToken) {
        const cloudRes = await cloudSetRecoveryCode({
          accountId: acc.accountId,
          sessionToken: acc.cloudSessionToken,
          recoveryCode: newCode,
        });
        if (!cloudRes.ok && !cloudRes.offline) {
          showToast(`⚠️ บันทึกในเครื่องแล้ว แต่คลาวด์แจ้ง: ${cloudRes.error}`, 'info');
          mount();
          return;
        }
      }
      showToast(`🛡️ สร้างรหัสกู้คืนใหม่สำเร็จ: ${newCode}`, 'success');
      mount();
    });

    const changePwForm = backdrop.querySelector<HTMLFormElement>('#form-ppm-change-password');
    changePwForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const acc = authManager.getCurrentAccount();
      if (!acc || acc.type !== 'email') return;
      const oldPw = changePwForm.querySelector<HTMLInputElement>('[name="oldPassword"]')?.value || '';
      const newPw = changePwForm.querySelector<HTMLInputElement>('[name="newPassword"]')?.value || '';
      const confirmPw = changePwForm.querySelector<HTMLInputElement>('[name="confirmPassword"]')?.value || '';
      if (newPw.length < 4) {
        showToast('⚠️ รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร', 'error');
        return;
      }
      if (newPw !== confirmPw) {
        showToast('⚠️ รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน', 'error');
        return;
      }

      const submitBtn = changePwForm.querySelector<HTMLButtonElement>('#btn-ppm-submit-pw');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '⏳ กำลังบันทึกรหัสผ่านใหม่...';
      }

      try {
        if (isCloudSaveConfigured() && acc.cloudSessionToken) {
          const cloudRes = await cloudChangePassword({
            accountId: acc.accountId,
            sessionToken: acc.cloudSessionToken,
            oldPassword: oldPw,
            newPassword: newPw,
          });
          if (!cloudRes.ok && !cloudRes.offline) {
            showToast(`❌ ${cloudRes.error || 'เปลี่ยนรหัสผ่านไม่สำเร็จ'}`, 'error');
            return;
          }
          if (cloudRes.ok) {
            if (cloudRes.sessionToken) {
              authManager.updateCloudSyncMeta(acc.accountId, { cloudSessionToken: cloudRes.sessionToken });
            }
            if (acc.email) {
              authManager.syncLocalPasswordAfterCloudReset(acc.email, newPw);
            }
            showToast('🔒 เปลี่ยนรหัสผ่านบนคลาวด์สำเร็จแล้ว!', 'success');
            changePwForm.reset();
            return;
          }
        }

        const localRes = authManager.changeLocalPassword(acc.accountId, oldPw, newPw);
        if (!localRes.success) {
          showToast(`❌ ${localRes.error || 'เปลี่ยนรหัสผ่านไม่สำเร็จ'}`, 'error');
          return;
        }
        showToast('🔒 เปลี่ยนรหัสผ่านสำเร็จแล้ว!', 'success');
        changePwForm.reset();
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = '🔒 บันทึกรหัสผ่านใหม่';
        }
      }
    });
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.remove();
  });

  mount();
  document.body.appendChild(backdrop);
}

