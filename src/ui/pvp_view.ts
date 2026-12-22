/**
 * Sanctuary PvP Arena View (⚔️ ลานประลองพันธสัญญา — Ranked 3v3, Fair-Play Theme Cup, Friend Duel Code & Medal Shop)
 */

import heroesData from '../data/heroes.json';
import elementsData from '../data/elements.json';
import { saveManager, type PvpOpponentRecord } from '../engine/save_manager';
import {
  pvpManager,
  PVP_DAILY_FREE_REFRESHES,
  PVP_DAILY_GOLD_TICKET_LIMIT,
  PVP_DEFENSE_MEDAL_DAILY_CAP,
  PVP_DEFENSE_MEDAL_PER_WIN,
  PVP_GOLD_REFRESH_COST,
  PVP_GOLD_TICKET_COST,
  PVP_MEDAL_SHOP_ITEMS,
  PVP_RANK_TIERS,
  type PvpBattleResult,
  type PvpMode,
} from '../engine/pvp_manager';
import { getWandDef, renderWandIconHtml, wandManager } from '../engine/wand_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { getPetSpriteSet } from './pet_sprites';
import { openWandQuickModal } from './wand_view';
import { showToast } from './toast';
import { audioManager } from '../engine/audio_manager';

type PvpSubTab = 'ranked' | 'theme_cup' | 'leaderboard' | 'friend_duel' | 'shop';
type PvpSlotKey = 'front' | 'mid' | 'back';

const HERO_MAP = new Map<string, any>((heroesData.heroes as any[]).map((h) => [h.id, h]));
const ELEMENT_MAP = new Map<string, any>((elementsData.elements as any[]).map((e) => [e.id, e]));

const ROLE_LABELS: Record<string, string> = {
  Tank: '🛡️ Tank',
  Striker: '⚔️ Striker',
  Assassin: '🗡️ Assassin',
  Controller: '🔮 Controller',
  Supporter: '💚 Supporter',
};

const SLOT_META: ReadonlyArray<{ key: PvpSlotKey; label: string; shortLabel: string; icon: string; hint: string }> = [
  { key: 'front', label: 'แถวหน้า (Front)', shortLabel: 'หน้า', icon: '🛡️', hint: 'รับดาเมจ / เปิดแนวรบ' },
  { key: 'mid', label: 'แถวกลาง (Mid)', shortLabel: 'กลาง', icon: '⚔️', hint: 'ทำดาเมจ / ปิดฉาก' },
  { key: 'back', label: 'แถวหลัง (Back)', shortLabel: 'หลัง', icon: '🏹', hint: 'ซัพพอร์ต / ควบคุม' },
];

let activePvpSubTab: PvpSubTab = 'ranked';
let highlightedPvpShopItemId: string | null = null;

export function focusPvpShopItem(itemId?: string): void {
  activePvpSubTab = 'shop';
  highlightedPvpShopItemId = itemId || null;
}
let friendCodeInputCache = '';

// State สำหรับหน้าต่างจัดทีม 3v3 ภายในลานประลอง
let isTeamModalOpen = false;
let draftFormation: Record<PvpSlotKey, string> = { front: '', mid: '', back: '' };
let pickingSlot: PvpSlotKey | null = null;
let pickerRoleFilter = 'ALL';
let pickerElemFilter = 'ALL';

function openPvpTeamModal(initialPickingSlot: PvpSlotKey | null = null): void {
  const cur = pvpManager.getPlayer3v3Formation();
  draftFormation = { front: cur.front, mid: cur.mid, back: cur.back };
  isTeamModalOpen = true;
  pickingSlot = initialPickingSlot;
  pickerRoleFilter = 'ALL';
  pickerElemFilter = 'ALL';
}

function renderTeamSetupModalHtml(mode: 'ranked' | 'theme_cup'): string {
  if (!isTeamModalOpen) return '';
  const save = saveManager.getData();
  const isThemeCup = mode === 'theme_cup';
  const themeCup = isThemeCup ? pvpManager.getActiveThemeCup() : null;
  const filledCount = (['front', 'mid', 'back'] as PvpSlotKey[]).filter((k) => Boolean(draftFormation[k])).length;

  // โหมดเลือกสัตว์เลี้ยงลงช่องที่คลิก
  if (pickingSlot) {
    const slotInfo = SLOT_META.find((s) => s.key === pickingSlot)!;
    const rarityOrder: Record<string, number> = { SS: 4, S: 3, A: 2, B: 1 };
    const ownedList = Object.entries(save.ownedHeroes || {})
      .map(([id, h]) => ({ id, owned: h, meta: HERO_MAP.get(id) }))
      .filter((x) => Boolean(x.meta))
      .filter((x) => pickerRoleFilter === 'ALL' || x.meta.role === pickerRoleFilter)
      .filter((x) => pickerElemFilter === 'ALL' || x.meta.element === pickerElemFilter)
      .sort((a, b) => {
        const aBonus = themeCup?.bonusElements?.includes(a.meta.element) ? 1 : 0;
        const bBonus = themeCup?.bonusElements?.includes(b.meta.element) ? 1 : 0;
        if (bBonus !== aBonus) return bBonus - aBonus;
        const rDiff = (rarityOrder[b.meta.rarity] || 0) - (rarityOrder[a.meta.rarity] || 0);
        if (rDiff !== 0) return rDiff;
        return (b.owned.level || 1) - (a.owned.level || 1);
      });

    const elemOptions = (elementsData.elements as Array<{ id: string; name: string; icon: string }>)
      .map((e) => `<option value="${e.id}"${pickerElemFilter === e.id ? ' selected' : ''}>${e.icon} ${e.name}</option>`)
      .join('');

    const cardsHtml = ownedList.length
      ? ownedList
          .map(({ id, owned, meta }) => {
            const el = ELEMENT_MAP.get(meta.element);
            const sprite = getPetSpriteSet(id)?.idle;
            const lv = isThemeCup ? 40 : owned.level || 1;
            const st = isThemeCup ? 3 : owned.stars || 1;
            const isBannedSS = Boolean(themeCup?.banRaritySS && meta.rarity === 'SS');
            const isCupBonus = Boolean(themeCup?.bonusElements?.includes(meta.element));
            const placedKey = (['front', 'mid', 'back'] as PvpSlotKey[]).find((k) => draftFormation[k] === id);
            const placedMeta = placedKey ? SLOT_META.find((s) => s.key === placedKey) : null;
            const isCurrentSlot = placedKey === pickingSlot;

            return `
              <button
                type="button"
                class="pvp-pick-card${isCurrentSlot ? ' is-current' : ''}${placedKey && !isCurrentSlot ? ' is-placed' : ''}${isBannedSS ? ' is-banned' : ''}"
                data-pvp-pick-hero="${id}"
                ${isBannedSS ? 'disabled' : ''}
              >
                <div class="ppc-badges">
                  <span class="ppc-rarity r-${(meta.rarity || 'B').toLowerCase()}">${meta.rarity}</span>
                  ${isCupBonus ? `<span class="ppc-cup-bonus">⭐ +15%</span>` : ''}
                  ${isBannedSS ? `<span class="ppc-banned-tag">🚫 ห้าม SS</span>` : ''}
                  ${placedMeta ? `<span class="ppc-placed-tag">${placedMeta.icon} ${placedMeta.shortLabel}</span>` : ''}
                </div>
                <div class="ppc-art">
                  ${sprite ? `<img src="${sprite}" alt="${meta.name}" loading="lazy" decoding="async" />` : `<span>${el?.icon || '🐾'}</span>`}
                  <span class="ppc-el">${el?.icon || ''}</span>
                </div>
                <div class="ppc-name">${meta.name}</div>
                <div class="ppc-sub">Lv.${lv} ★${st} • ${meta.role}</div>
              </button>
            `;
          })
          .join('')
      : `<div class="pvp-pick-empty">ไม่พบสัตว์เลี้ยงตามตัวกรองนี้</div>`;

    return `
      <div class="modal-backdrop pvp-team-backdrop" id="pvp-team-modal-backdrop">
        <div class="pvp-team-modal is-picker" role="dialog" aria-modal="true" aria-label="เลือกสัตว์เลี้ยงลงตำแหน่ง">
          <div class="ptm-head">
            <button type="button" class="btn btn-xs btn-outline" id="btn-pvp-picker-back">← กลับ</button>
            <div class="ptm-head-title">
              <h4>${slotInfo.icon} เลือกสัตว์เลี้ยง — ${slotInfo.label}</h4>
              <span>${slotInfo.hint} (คลิกตัวที่อยู่ในช่องอื่นเพื่อสลับตำแหน่งอัตโนมัติ)</span>
            </div>
            <button type="button" class="ptm-close-x" id="btn-pvp-team-close" aria-label="ปิด">✕</button>
          </div>

          <div class="ptm-filters">
            <div class="ptm-role-pills">
              ${(['ALL', 'Tank', 'Striker', 'Assassin', 'Controller', 'Supporter'] as const)
                .map(
                  (r) => `
                  <button type="button" class="ptm-filter-pill${pickerRoleFilter === r ? ' active' : ''}" data-pvp-role-filter="${r}">
                    ${r === 'ALL' ? 'ทั้งหมด' : ROLE_LABELS[r]}
                  </button>
                `
                )
                .join('')}
            </div>
            <select class="ptm-elem-select" id="pvp-picker-elem-select" aria-label="กรองตามธาตุ">
              <option value="ALL"${pickerElemFilter === 'ALL' ? ' selected' : ''}>🌈 ทุกธาตุ</option>
              ${elemOptions}
            </select>
          </div>

          <div class="pvp-pick-grid">
            ${cardsHtml}
          </div>
        </div>
      </div>
    `;
  }

  // โหมดแสดงผังทีม 3 ช่อง (หน้า • กลาง • หลัง) แบบกรอบเส้นประ + รูปบวก
  const slotsHtml = SLOT_META.map((slot) => {
    const heroId = draftFormation[slot.key];
    const meta = heroId ? HERO_MAP.get(heroId) : null;
    const owned = heroId ? save.ownedHeroes?.[heroId] : null;
    const el = meta ? ELEMENT_MAP.get(meta.element) : null;
    const sprite = heroId ? getPetSpriteSet(heroId)?.idle : null;
    const lv = isThemeCup ? 40 : owned?.level || 1;
    const st = isThemeCup ? 3 : owned?.stars || 1;
    const isBannedSS = Boolean(themeCup?.banRaritySS && meta?.rarity === 'SS');
    const isCupBonus = Boolean(themeCup?.bonusElements?.includes(meta?.element));

    if (!heroId || !meta || !owned) {
      return `
        <div class="pvp-slot-col">
          <div class="pvp-slot-label">${slot.icon} ${slot.shortLabel}</div>
          <button
            type="button"
            class="pvp-dashed-slot is-empty"
            data-pvp-open-slot="${slot.key}"
            title="คลิกเพื่อเลือกสัตว์เลี้ยงลงตำแหน่ง${slot.label}"
          >
            <span class="pds-plus">＋</span>
            <span class="pds-empty-txt">เลือกสัตว์เลี้ยง</span>
            <span class="pds-hint">${slot.hint}</span>
          </button>
        </div>
      `;
    }

    return `
      <div class="pvp-slot-col">
        <div class="pvp-slot-label">${slot.icon} ${slot.shortLabel}</div>
        <div class="pvp-dashed-slot is-filled${isBannedSS ? ' is-banned' : ''}" data-pvp-open-slot="${slot.key}" role="button" tabindex="0" title="คลิกเพื่อเปลี่ยนสัตว์เลี้ยงในตำแหน่ง${slot.label}">
          <button
            type="button"
            class="pds-clear-btn"
            data-pvp-clear-slot="${slot.key}"
            title="นำออกจากช่องนี้"
            aria-label="นำออกจากช่อง${slot.shortLabel}"
          >✕</button>
          <div class="pds-top-tags">
            <span class="ppc-rarity r-${(meta.rarity || 'B').toLowerCase()}">${meta.rarity}</span>
            ${isCupBonus ? `<span class="ppc-cup-bonus">⭐ +15%</span>` : ''}
            ${isBannedSS ? `<span class="ppc-banned-tag">🚫 ห้าม SS</span>` : ''}
          </div>
          <div class="pds-art">
            ${sprite ? `<img src="${sprite}" alt="${meta.name}" loading="lazy" decoding="async" />` : `<span>${el?.icon || '🐾'}</span>`}
            <span class="pds-el">${el?.icon || ''}</span>
          </div>
          <div class="pds-name">${meta.name}</div>
          <div class="pds-meta">Lv.${lv} ★${st} • ${meta.role}</div>
          <div class="pds-swap-hint">คลิกเพื่อเปลี่ยน</div>
        </div>
      </div>
    `;
  }).join('');

  const hasBannedInDraft =
    Boolean(themeCup?.banRaritySS) &&
    (['front', 'mid', 'back'] as PvpSlotKey[]).some((k) => HERO_MAP.get(draftFormation[k])?.rarity === 'SS');

  return `
    <div class="modal-backdrop pvp-team-backdrop" id="pvp-team-modal-backdrop">
      <div class="pvp-team-modal" role="dialog" aria-modal="true" aria-label="จัดทีมประลอง 3v3">
        <div class="ptm-head">
          <div class="ptm-head-title">
            <h4>🐾 จัดทีมประลอง 3v3</h4>
            <span>คลิกที่ช่อง หน้า • กลาง • หลัง เพื่อเลือกหรือเปลี่ยนสัตว์เลี้ยง</span>
          </div>
          <button type="button" class="ptm-close-x" id="btn-pvp-team-close" aria-label="ปิด">✕</button>
        </div>

        ${
          themeCup
            ? `<div class="ptm-cup-note">${themeCup.icon} <strong>${themeCup.name}:</strong> ${themeCup.ruleText}</div>`
            : ''
        }

        <div class="ptm-quick-bar">
          <button type="button" class="btn btn-xs btn-outline" id="btn-pvp-auto-team">✨ จัดทีมแนะนำอัตโนมัติ</button>
          <button type="button" class="btn btn-xs btn-outline" id="btn-pvp-clear-all-slots">🧹 ล้างช่องทั้งหมด</button>
        </div>

        <div class="pvp-formation-row">
          ${slotsHtml}
        </div>

        ${
          hasBannedInDraft
            ? `<div class="ptm-warn-note">⚠️ ถ้วยสมดุลสัปดาห์นี้ห้ามใช้สัตว์เกรด SS กรุณาเปลี่ยนตัวที่ติดป้าย 🚫 ออกก่อนลงแข่ง</div>`
            : ''
        }

        <div class="ptm-foot">
          <button type="button" class="btn btn-sm btn-outline" id="btn-pvp-team-cancel">ยกเลิก</button>
          <button
            type="button"
            class="btn btn-sm btn-gold"
            id="btn-pvp-team-save"
            ${filledCount < 3 ? 'disabled' : ''}
          >
            ${filledCount < 3 ? `เลือกให้ครบ 3 ตำแหน่ง (${filledCount}/3)` : '✓ บันทึกทีม 3v3'}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderMiniHeroAvatar(heroId: string, lv: number, stars: number, posBadge?: string): string {
  const meta = HERO_MAP.get(heroId);
  const el = meta ? ELEMENT_MAP.get(meta.element) : null;
  const sprite = getPetSpriteSet(heroId)?.idle;
  return `
    <div class="pvp-mini-hero" title="${meta?.name || heroId} Lv.${lv} ★${stars}${posBadge ? ` (${posBadge})` : ''}">
      <div class="pmh-pic">
        ${sprite ? `<img src="${sprite}" alt="${meta?.name || heroId}" loading="lazy" decoding="async" />` : `<span>${el?.icon || '🐾'}</span>`}
        <span class="pmh-el">${el?.icon || ''}</span>
        ${posBadge ? `<span class="pmh-pos">${posBadge}</span>` : ''}
      </div>
      <span class="pmh-lv">Lv.${lv} ★${stars}</span>
    </div>
  `;
}

// State สำหรับหน้าต่างลงทะเบียนทีมตั้งรับ & กระดานอันดับออนไลน์
let isRegisterModalOpen = false;
let registerNameDraft = '';
let isRegisterSubmitting = false;
let isRefreshingOnline = false;
let isLeaderboardLoading = false;
let leaderboardLoadedOnce = false;
let leaderboardIsOnline = false;
let leaderboardEntries: PvpOpponentRecord[] = [];
let didInitialOnlineSync = false;

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderRegisterDefenseModalHtml(): string {
  if (!isRegisterModalOpen) return '';
  const save = saveManager.getData();
  const prog = pvpManager.ensureProgress();
  const formation = pvpManager.getPlayer3v3Formation(save);
  const eqWand = wandManager.getEquippedWand(save);
  const bp = pvpManager.getPlayerEstimatedBp('ranked', save);
  const isOnlineReady = pvpManager.isOnlineRegistryReady();
  const nameVal = registerNameDraft || prog.registeredName || save.playerName || 'ผู้อัญเชิญ';
  const isComplete = Boolean(formation.front && formation.mid && formation.back);

  return `
    <div class="modal-backdrop pvp-team-backdrop" id="pvp-register-modal-backdrop">
      <div class="pvp-team-modal pvp-register-modal" role="dialog" aria-modal="true" aria-label="ลงทะเบียนทีมตั้งรับ PvP">
        <div class="ptm-head">
          <div class="ptm-head-title">
            <h4>📤 ลงทะเบียนทีมตั้งรับเข้าลานประลอง</h4>
            <span>${
              isOnlineReady
                ? '🌐 เชื่อมต่อฐานข้อมูลออนไลน์พร้อมแล้ว — ผู้เล่นอื่นจะสุ่มเจอทีมนี้ของคุณได้ทันที'
                : '📋 โหมดบันทึกในเครื่อง (ตั้งค่า Supabase ใน .env / Vercel เพื่อเปิดสุ่มเจอผู้เล่นจริงออนไลน์)'
            }</span>
          </div>
          <button type="button" class="ptm-close-x" id="btn-pvp-reg-close" aria-label="ปิด">✕</button>
        </div>

        <div class="pvp-reg-field">
          <label for="pvp-reg-name-input">🏷️ ชื่อผู้อัญเชิญที่แสดงในลานประลอง</label>
          <input
            type="text"
            id="pvp-reg-name-input"
            class="pvp-reg-input"
            maxlength="28"
            placeholder="กรอกชื่อผู้อัญเชิญ (2–28 ตัวอักษร)"
            value="${escapeHtml(nameVal)}"
          />
        </div>

        <div class="pvp-reg-preview">
          <div class="prp-head">
            <strong>🐾 ทีมตั้งรับ 3v3 ที่จะลงทะเบียน</strong>
            <span>⚡ BP ~${bp.toLocaleString()}</span>
          </div>
          <div class="prp-slots">
            ${SLOT_META.map((slot) => {
              const id = formation[slot.key];
              const h = id ? save.ownedHeroes[id] : null;
              if (!id || !h) {
                return `<div class="prp-slot is-empty">${slot.icon} ${slot.shortLabel}: ยังว่าง</div>`;
              }
              return `
                <div class="prp-slot">
                  ${renderMiniHeroAvatar(id, h.level || 1, h.stars || 1, slot.shortLabel)}
                  <span class="prp-slot-name">${HERO_MAP.get(id)?.name || id}</span>
                </div>
              `;
            }).join('')}
          </div>
          <div class="prp-wand-row">
            <span>🪄 ไม้กายสิทธิ์ตั้งรับ: <strong>${eqWand ? `${eqWand.def.shortName} Lv.${eqWand.level}` : 'คทาสันติภาพ Lv.1'}</strong></span>
            <button type="button" class="btn btn-xs btn-outline" id="btn-pvp-reg-edit-team">✏️ แก้ไขทีม 3v3</button>
          </div>
        </div>

        <div class="pvp-reg-perk">
          🛡️ <strong>สิทธิพิเศษทีมตั้งรับ:</strong> ทุกครั้งที่ผู้เล่นอื่นมาท้าสู้แล้วแพ้ทีมของคุณ รับโบนัส <strong>+${PVP_DEFENSE_MEDAL_PER_WIN} เหรียญเกียรติยศ/ครั้ง</strong> (สูงสุด ${PVP_DEFENSE_MEDAL_DAILY_CAP} เหรียญ/วัน)
          ${
            prog.registeredAt
              ? `<div class="prp-stats-line">📊 สถิติทีมตั้งรับล่าสุด: ชนะป้องกัน <strong>${prog.defenseWinsSynced || 0}</strong> • แพ้ <strong>${prog.defenseLossesSynced || 0}</strong></div>`
              : ''
          }
        </div>

        <div class="ptm-foot">
          <button type="button" class="btn btn-sm btn-outline" id="btn-pvp-reg-cancel">ยกเลิก</button>
          <button
            type="button"
            class="btn btn-sm btn-gold"
            id="btn-pvp-reg-submit"
            ${!isComplete || isRegisterSubmitting ? 'disabled' : ''}
          >
            ${
              isRegisterSubmitting
                ? '⏳ กำลังลงทะเบียน...'
                : prog.registeredAt
                  ? '🔄 อัปเดตทีมลงทะเบียน'
                  : '📤 ลงทะเบียนทีมเข้าลานประลอง'
            }
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderPvpInlineIcon(id: 'arena_medal' | 'pvp_ticket' | 'pvp_trophy' | 'pvp_weekly_chest', fallback: string): string {
  return renderResourceIconHtml(id, fallback, 'pvp-inline-res-img');
}

function renderOpponentCardsHtml(
  opponents: PvpOpponentRecord[],
  mode: 'ranked' | 'theme_cup',
  ticketsLeft: number
): string {
  const trophyIcon = renderPvpInlineIcon('pvp_trophy', '🏆');
  const ticketIcon = renderPvpInlineIcon('pvp_ticket', '🎟️');
  return opponents
    .map((opp) => {
      const diffBadge =
        opp.tierDifficulty === 'hard'
          ? `<span class="pvp-diff-pill is-hard">🔴 ท้าทาย (+32 ${trophyIcon})</span>`
          : opp.tierDifficulty === 'even'
            ? `<span class="pvp-diff-pill is-even">🟡 สมน้ำสมเนื้อ (+24 ${trophyIcon})</span>`
            : `<span class="pvp-diff-pill is-easy">🟢 สูสี (+18 ${trophyIcon})</span>`;
      const wandDef = getWandDef(opp.wandId);
      const dispLevels: [number, number, number] = mode === 'theme_cup' ? [40, 40, 40] : opp.levels;
      const dispStars: [number, number, number] = mode === 'theme_cup' ? [3, 3, 3] : opp.stars;

      return `
        <div class="pvp-opp-card${opp.defeated ? ' is-defeated' : ''}">
          <div class="poc-head">
            <div class="poc-name-wrap">
              <strong>${escapeHtml(opp.name)} ${
                opp.isRealPlayer
                  ? '<span class="poc-origin-tag is-real" title="ทีมที่ผู้เล่นจริงลงทะเบียนไว้">🌐 ผู้เล่นจริง</span>'
                  : '<span class="poc-origin-tag is-ghost" title="ทีมจำลองประจำลานประลอง">🤖 ทีมจำลอง</span>'
              }</strong>
              <span class="poc-title">${escapeHtml(opp.title)} • ${trophyIcon} ${opp.trophies}</span>
            </div>
            ${diffBadge}
          </div>
          <div class="poc-theme-row">
            <span class="poc-theme">${opp.themeName}</span>
            <span class="poc-wand" title="ไม้กายสิทธิ์ของคู่แข่ง (แสดงแจ้งเตือนเมื่อใช้ ไม่รบกวนเพลงของเรา)">
              ${renderWandIconHtml(opp.wandId, 'pvp-inline-wand-img')} ${wandDef?.shortName || 'คทา'} Lv.${opp.wandLevel}
            </span>
          </div>
          <div class="poc-squad-row">
            ${opp.heroIds.map((hid, i) => renderMiniHeroAvatar(hid, dispLevels[i], dispStars[i])).join('')}
          </div>
          <div class="poc-foot">
            <span class="poc-bp">${mode === 'theme_cup' ? '⚖️ Lv.40 ★3 เท่ากัน' : `⚡ BP ~${opp.estimatedBp.toLocaleString()}`}</span>
            <button
              type="button"
              class="btn btn-sm ${opp.defeated ? 'btn-outline-secondary' : 'btn-gold'} btn-pvp-challenge"
              data-pvp-challenge-id="${opp.id}"
              data-pvp-mode="${mode}"
              ${ticketsLeft <= 0 || opp.defeated ? 'disabled' : ''}
            >
              ${opp.defeated ? '✓ ชนะแล้ว' : `⚔️ ท้าประลอง (1 ${ticketIcon})`}
            </button>
          </div>
        </div>
      `;
    })
    .join('');
}

export function renderPvpViewHtml(): string {
  const save = saveManager.getData();
  const unlocked = pvpManager.isUnlocked(save);

  if (!unlocked) {
    return `
      <section class="pvp-wrap">
        <div class="pvp-locked-card">
          <div class="pvp-locked-icon">⚔️🔒</div>
          <h3>ลานประลองพันธสัญญา (PvP Arena) ยังไม่ปลดล็อก</h3>
          <p>ผ่านด่านเนื้อเรื่อง <strong>2-3</strong> เพื่อปลดล็อกลานประลอง 3v3, ถ้วยสมดุลประจำสัปดาห์, รหัสท้าดวลเพื่อน และร้านค้าเหรียญเกียรติยศ!</p>
          <button type="button" class="btn btn-gold" data-pvp-goto="campaign">🗺️ ไปลุยด่านเนื้อเรื่อง</button>
        </div>
      </section>
    `;
  }

  const prog = pvpManager.ensureProgress();
  const rank = pvpManager.getRankTier(prog.trophies);
  const nextRank = PVP_RANK_TIERS.find((t) => t.minTrophies > rank.minTrophies) || null;
  const medals = save.inventory.arenaMedals || 0;
  const canWeekly = pvpManager.canClaimWeeklyChest();
  const freeRefLeft = Math.max(0, PVP_DAILY_FREE_REFRESHES - prog.refreshesUsedToday);
  const canBuyTicket = prog.ticketsBoughtToday < PVP_DAILY_GOLD_TICKET_LIMIT;
  const themeCup = pvpManager.getActiveThemeCup();
  const myFormation = pvpManager.getPlayer3v3Formation(save);
  const eqWand = wandManager.getEquippedWand(save);
  const myBp = pvpManager.getPlayerEstimatedBp(activePvpSubTab === 'theme_cup' ? 'theme_cup' : 'ranked', save);

  let bodyHtml = '';

  if (activePvpSubTab === 'ranked' || activePvpSubTab === 'theme_cup') {
    const mode = activePvpSubTab;
    bodyHtml = `
      ${
        mode === 'theme_cup'
          ? `
            <div class="pvp-cup-banner">
              <div class="pcb-icon">${themeCup.icon}</div>
              <div class="pcb-body">
                <strong>${themeCup.name}</strong>
                <p>${themeCup.ruleText}</p>
              </div>
              <span class="pcb-tag">⚖️ Fair-Play</span>
            </div>
          `
          : `
            <div class="pvp-rule-strip">
              <span>🛡️ บีบส่วนต่างอุปกรณ์ 40% (กัน Pay-to-Win)</span>
              <span>🚫 งดไอเท็มถือสิ้นเปลือง</span>
              <span>🔥 Fever Time รอบที่ 12+</span>
            </div>
          `
      }

      <div class="pvp-my-squad-bar">
        <div class="pms-left">
          <span class="pms-lbl">ทีม 3v3 ของเรา (${mode === 'theme_cup' ? 'Lv.40 ★3' : `BP ~${myBp.toLocaleString()}`})</span>
          <div class="pms-heroes is-clickable-formation">
            ${SLOT_META.map((slot) => {
              const id = myFormation[slot.key];
              const h = id ? save.ownedHeroes[id] : null;
              if (!id || !h) {
                return `
                  <button type="button" class="pvp-mini-slot-empty" data-pvp-quick-edit-slot="${slot.key}" title="คลิกเพื่อเลือกสัตว์เลี้ยงตำแหน่ง${slot.shortLabel}">
                    <span class="pmse-plus">＋</span>
                    <span class="pmse-pos">${slot.shortLabel}</span>
                  </button>
                `;
              }
              const lv = mode === 'theme_cup' ? 40 : h.level || 1;
              const st = mode === 'theme_cup' ? 3 : h.stars || 1;
              return `
                <button type="button" class="pvp-mini-slot-btn" data-pvp-quick-edit-slot="${slot.key}" title="คลิกเพื่อปรับสัตว์เลี้ยงตำแหน่ง${slot.label}">
                  ${renderMiniHeroAvatar(id, lv, st, slot.shortLabel)}
                </button>
              `;
            }).join('')}
          </div>
        </div>
        <div class="pms-right">
          <button type="button" class="btn btn-xs btn-outline" id="btn-pvp-pick-wand">
            ${eqWand ? `${renderWandIconHtml(eqWand.wandId, 'pvp-inline-wand-img')} ${eqWand.def.shortName} Lv.${eqWand.level}` : '🪄 เลือกไม้กายสิทธิ์'}
          </button>
          <button type="button" class="btn btn-xs btn-outline" id="btn-pvp-open-team-modal">🐾 จัดทีม 3v3</button>
          <button
            type="button"
            class="btn btn-xs ${prog.registeredAt ? 'btn-outline pvp-reg-done-btn' : 'btn-success'}"
            id="btn-pvp-open-register"
            title="ลงทะเบียนทีม 3v3 เพื่อให้ผู้เล่นคนอื่นสุ่มเจอและเก็บโบนัสป้องกัน"
          >
            ${prog.registeredAt ? '🌐 อัปเดตทีมตั้งรับ' : '📤 ลงทะเบียนทีม PvP'}
          </button>
          <button type="button" class="btn btn-xs btn-gold" id="btn-pvp-refresh" ${isRefreshingOnline ? 'disabled' : ''}>
            ${isRefreshingOnline ? '⏳ กำลังสุ่ม...' : `🔄 สุ่มคู่แข่ง (${freeRefLeft > 0 ? `ฟรี ${freeRefLeft}` : `🪙 ${PVP_GOLD_REFRESH_COST}`})`}
          </button>
        </div>
      </div>

      ${
        prog.registeredAt
          ? `
            <div class="pvp-reg-status-strip">
              <span>${pvpManager.isOnlineRegistryReady() ? '🌐' : '📋'} ลงทะเบียนทีมตั้งรับแล้วในชื่อ <strong>${escapeHtml(prog.registeredName || save.playerName || 'ผู้อัญเชิญ')}</strong> (BP ~${(prog.registeredBp || myBp).toLocaleString()})</span>
              <span>🛡️ ชนะป้องกัน: <strong>${prog.defenseWinsSynced || 0}</strong> ครั้ง</span>
            </div>
          `
          : `
            <div class="pvp-reg-status-strip is-prompt">
              <span>💡 ยังไม่ได้ลงทะเบียนทีมตั้งรับ — กด <strong>📤 ลงทะเบียนทีม PvP</strong> เพื่อให้ผู้เล่นคนอื่นสุ่มเจอทีมของคุณและรับโบนัสเหรียญเกียรติยศ!</span>
            </div>
          `
      }

      <div class="pvp-opp-grid">
        ${renderOpponentCardsHtml(prog.opponents, mode, prog.ticketsLeft)}
      </div>
    `;
  } else if (activePvpSubTab === 'leaderboard') {
    const trophyIcon = renderPvpInlineIcon('pvp_trophy', '🏆');
    const rowsHtml = isLeaderboardLoading
      ? `<div class="pvp-lb-empty">⏳ กำลังโหลดตารางอันดับผู้เล่นที่ลงทะเบียน...</div>`
      : leaderboardEntries.length === 0
        ? `<div class="pvp-lb-empty">ยังไม่มีข้อมูลผู้เล่นลงทะเบียน — กด <strong>📤 ลงทะเบียนทีม PvP</strong> เพื่อเป็นคนแรกบนกระดานอันดับ!</div>`
        : leaderboardEntries
            .map((entry, idx) => {
              const rankNo = idx + 1;
              const rankMedal = rankNo === 1 ? '🥇' : rankNo === 2 ? '🥈' : rankNo === 3 ? '🥉' : `#${rankNo}`;
              const isMe = entry.remotePlayerId === prog.playerId;
              return `
                <div class="pvp-lb-row${isMe ? ' is-me' : ''}">
                  <div class="plb-rank">${rankMedal}</div>
                  <div class="plb-info">
                    <div class="plb-name">
                      <strong>${escapeHtml(entry.name)}</strong>
                      ${isMe ? '<span class="poc-origin-tag is-real">คุณ</span>' : ''}
                    </div>
                    <div class="plb-sub">
                      ${trophyIcon} ${entry.trophies.toLocaleString()} • ⚡ BP ~${entry.estimatedBp.toLocaleString()}
                      ${typeof entry.defenseWins === 'number' ? ` • 🛡️ ชนะป้องกัน ${entry.defenseWins}` : ''}
                    </div>
                  </div>
                  <div class="plb-squad">
                    ${entry.heroIds.map((hid, i) => renderMiniHeroAvatar(hid, entry.levels[i], entry.stars[i])).join('')}
                  </div>
                  <div class="plb-act">
                    ${
                      isMe
                        ? `<button type="button" class="btn btn-xs btn-outline" id="btn-pvp-lb-update-me">🔄 อัปเดตทีม</button>`
                        : `<button type="button" class="btn btn-xs btn-gold" data-pvp-lb-spar="${idx}">⚔️ ดวลฟรี</button>`
                    }
                  </div>
                </div>
              `;
            })
            .join('');

    bodyHtml = `
      <div class="pvp-lb-head">
        <div>
          <h4>👑 กระดานอันดับผู้เล่นที่ลงทะเบียน (${leaderboardIsOnline ? '🌐 ออนไลน์จริง' : '📋 โหมดในเครื่อง'})</h4>
          <p>สามารถกด <strong>⚔️ ดวลฟรี</strong> เพื่อทดสอบฝีมือกับทีมตั้งรับของผู้เล่นบนอันดับได้โดยไม่เสียตั๋วประลอง</p>
        </div>
        <div class="pvp-lb-actions">
          <button type="button" class="btn btn-xs btn-outline" id="btn-pvp-open-register">📤 ลงทะเบียน/อัปเดตทีม</button>
          <button type="button" class="btn btn-xs btn-gold" id="btn-pvp-lb-refresh" ${isLeaderboardLoading ? 'disabled' : ''}>🔄 รีเฟรชอันดับ</button>
        </div>
      </div>
      <div class="pvp-lb-list">
        ${rowsHtml}
      </div>
    `;
  } else if (activePvpSubTab === 'friend_duel') {
    const myCode = pvpManager.exportMyDuelCode(save);
    bodyHtml = `
      <div class="pvp-friend-grid">
        <div class="pvp-friend-card">
          <h4>📤 รหัสทีมท้าดวลของคุณ</h4>
          <p>คัดลอกรหัสนี้ส่งให้เพื่อนทางแชต เพื่อนสามารถวางรหัสเพื่อท้าดวลทีม 3v3 และไม้กายสิทธิ์ของคุณได้ทันที!</p>
          <textarea class="pvp-code-box" id="pvp-my-duel-code" readonly rows="3">${myCode}</textarea>
          <button type="button" class="btn btn-sm btn-gold" id="btn-pvp-copy-code">📋 คัดลอกรหัสทีมของฉัน</button>
        </div>
        <div class="pvp-friend-card">
          <h4>📥 วางรหัสทีมของเพื่อนเพื่อท้าดวล</h4>
          <p>โหมดกระชับมิตรไม่เสียตั๋วประลองและไม่กระทบคะแนนแรงก์ เหมาะสำหรับลองจัดทีมแก้ทางกับเพื่อน!</p>
          <textarea class="pvp-code-box" id="pvp-friend-code-input" rows="3" placeholder="วางรหัสที่ขึ้นต้นด้วย ANM-DUEL-...">${friendCodeInputCache}</textarea>
          <button type="button" class="btn btn-sm btn-success" id="btn-pvp-start-friend-duel">⚔️ เริ่มดวลกับเพื่อนทันที (ฟรี)</button>
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="pvp-shop-grid">
        ${PVP_MEDAL_SHOP_ITEMS.map((item) => {
          const bought = prog.weeklyShopPurchased[item.id] || 0;
          const soldOut = bought >= item.weeklyLimit;
          const canBuy = !soldOut && medals >= item.medalCost;
          const isTracked = highlightedPvpShopItemId === item.id;
          return `
            <div class="pvp-shop-card${soldOut ? ' is-soldout' : ''}${isTracked ? ' is-tracked-highlight' : ''}" data-pvp-shop-id="${item.id}">
              <div class="psc-top">
                <span class="psc-icon">${renderResourceIconHtml(item.resourceIconId, item.icon, 'pvp-shop-res-img')}</span>
                <div class="psc-info">
                  <strong>${item.name}</strong>
                  <p>${item.desc}</p>
                </div>
              </div>
              <div class="psc-foot">
                <span class="psc-limit">รายสัปดาห์: ${bought}/${item.weeklyLimit}</span>
                <button
                  type="button"
                  class="btn btn-xs ${canBuy ? 'btn-gold' : 'btn-outline-secondary'}"
                  data-pvp-buy="${item.id}"
                  ${canBuy ? '' : 'disabled'}
                >
                  ${soldOut ? 'หมดสัปดาห์นี้' : `${renderPvpInlineIcon('arena_medal', '🏅')} ${item.medalCost}`}
                </button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  return `
    <section class="pvp-wrap">
      <div class="pvp-header-strip">
        <div class="phs-rank">
          <span class="phs-rank-icon" style="border-color:${rank.color};">${rank.icon}</span>
          <div>
            <div class="phs-rank-name" style="color:${rank.color};">${rank.name} <small>${renderPvpInlineIcon('pvp_trophy', '🏆')} ${prog.trophies.toLocaleString()}</small></div>
            <div class="phs-rank-sub">
              ชนะ ${prog.wins} • แพ้ ${prog.losses}${prog.winStreak >= 2 ? ` • 🔥 ชนะติด ${prog.winStreak}` : ''}
              ${nextRank ? ` • ถัดไป ${nextRank.icon} ${nextRank.minTrophies}` : ' • แรงก์สูงสุด!'}
            </div>
          </div>
        </div>
        <div class="phs-resources">
          <span class="phs-pill">${renderPvpInlineIcon('pvp_ticket', '🎟️')} ตั๋ว: <strong>${prog.ticketsLeft}</strong></span>
          <button
            type="button"
            class="btn btn-xs btn-outline"
            id="btn-pvp-buy-ticket"
            ${canBuyTicket ? '' : 'disabled'}
            title="ซื้อตั๋วประลองด้วยทอง (สูงสุด ${PVP_DAILY_GOLD_TICKET_LIMIT} ใบ/วัน)"
          >
            +1 ${renderPvpInlineIcon('pvp_ticket', '🎟️')} (${renderResourceIconHtml('gold', '🪙', 'pvp-inline-res-img')} ${PVP_GOLD_TICKET_COST})
          </button>
          <span class="phs-pill is-medal">${renderPvpInlineIcon('arena_medal', '🏅')} เหรียญเกียรติยศ: <strong>${medals.toLocaleString()}</strong></span>
          <button
            type="button"
            class="btn btn-xs ${canWeekly ? 'btn-gold' : 'btn-outline-secondary'}"
            id="btn-pvp-weekly-chest"
            ${canWeekly ? '' : 'disabled'}
            title="หีบสรุปผลแรงก์ประจำสัปดาห์ (${rank.weeklyMedals} เหรียญ + ${rank.weeklyCrystals} คริสตัล)"
          >
            ${renderPvpInlineIcon('pvp_weekly_chest', '🎁')} ${canWeekly ? 'รับหีบสัปดาห์!' : 'รับหีบแล้ว'}
          </button>
        </div>
      </div>

      <div class="pvp-subtabs">
        <button type="button" class="pvp-subtab-btn${activePvpSubTab === 'ranked' ? ' active' : ''}" data-pvp-tab="ranked">${renderPvpInlineIcon('pvp_trophy', '🏆')} ลีกแรงก์ 3v3</button>
        <button type="button" class="pvp-subtab-btn${activePvpSubTab === 'theme_cup' ? ' active' : ''}" data-pvp-tab="theme_cup">⚖️ ถ้วยสมดุลสัปดาห์</button>
        <button type="button" class="pvp-subtab-btn${activePvpSubTab === 'leaderboard' ? ' active' : ''}" data-pvp-tab="leaderboard">👑 อันดับผู้เล่น</button>
        <button type="button" class="pvp-subtab-btn${activePvpSubTab === 'friend_duel' ? ' active' : ''}" data-pvp-tab="friend_duel">🤝 ท้าดวลเพื่อน</button>
        <button type="button" class="pvp-subtab-btn${activePvpSubTab === 'shop' ? ' active' : ''}" data-pvp-tab="shop">${renderPvpInlineIcon('arena_medal', '🏅')} ร้านเกียรติยศ</button>
      </div>

      <div class="pvp-body">
        ${bodyHtml}
      </div>
      ${renderTeamSetupModalHtml(activePvpSubTab === 'theme_cup' ? 'theme_cup' : 'ranked')}
      ${renderRegisterDefenseModalHtml()}
    </section>
  `;
}

export function bindPvpEvents(
  container: HTMLElement,
  onStartPvpBattle: (mode: PvpMode, opponent: PvpOpponentRecord) => void,
  onNavigate: (tab: any) => void,
  onRerender: () => void
): void {
  const loadLeaderboard = () => {
    if (isLeaderboardLoading) return;
    isLeaderboardLoading = true;
    onRerender();
    void pvpManager.fetchLeaderboardEntries().then((res) => {
      leaderboardIsOnline = res.isOnline;
      leaderboardEntries = res.entries;
      leaderboardLoadedOnce = true;
      isLeaderboardLoading = false;
      onRerender();
    });
  };

  // ซิงก์สถิติป้องกันและคู่แข่งออนไลน์ครั้งแรกเมื่อเข้าลานประลอง
  if (!didInitialOnlineSync && pvpManager.isOnlineRegistryReady()) {
    didInitialOnlineSync = true;
    void pvpManager.syncDefenseWinRewards().then((defRes) => {
      if (defRes.newWins > 0) {
        showToast(
          `🛡️ ทีมตั้งรับของคุณชนะผู้ท้าชิง +${defRes.newWins} ครั้ง!${defRes.medalsAwarded > 0 ? ` รับ +${defRes.medalsAwarded} 🏅` : ''}`,
          'success'
        );
        onRerender();
      }
    });
    const curProg = pvpManager.ensureProgress();
    if (!curProg.opponents.some((o) => o.isRealPlayer)) {
      void pvpManager.refreshOpponentsOnline(false).then((mRes) => {
        if (mRes.realCount > 0) onRerender();
      });
    }
  }

  if (activePvpSubTab === 'leaderboard' && !leaderboardLoadedOnce && !isLeaderboardLoading) {
    loadLeaderboard();
  }

  container.querySelectorAll<HTMLButtonElement>('[data-pvp-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      activePvpSubTab = btn.dataset.pvpTab as PvpSubTab;
      if (activePvpSubTab === 'leaderboard') {
        leaderboardLoadedOnce = false;
      }
      onRerender();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pvp-goto]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const t = btn.dataset.pvpGoto;
      if (t) onNavigate(t);
    });
  });

  container.querySelector('#btn-pvp-pick-wand')?.addEventListener('click', () => {
    openWandQuickModal(onRerender);
  });

  // เปิดหน้าต่างจัดทีม 3v3 (หน้า / กลาง / หลัง)
  container.querySelector('#btn-pvp-open-team-modal')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    openPvpTeamModal(null);
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pvp-quick-edit-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const slotKey = btn.dataset.pvpQuickEditSlot as PvpSlotKey;
      openPvpTeamModal(slotKey || null);
      onRerender();
    });
  });

  const closeTeamModal = () => {
    isTeamModalOpen = false;
    pickingSlot = null;
    onRerender();
  };
  container.querySelector('#btn-pvp-team-close')?.addEventListener('click', closeTeamModal);
  container.querySelector('#btn-pvp-team-cancel')?.addEventListener('click', closeTeamModal);
  const teamBackdrop = container.querySelector('#pvp-team-modal-backdrop');
  teamBackdrop?.addEventListener('click', (e) => {
    if (e.target === teamBackdrop) closeTeamModal();
  });

  container.querySelectorAll<HTMLElement>('[data-pvp-open-slot]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if ((e.target as HTMLElement)?.closest('[data-pvp-clear-slot]')) return;
      audioManager.playSfx('sfx_ui_click');
      pickingSlot = (el.dataset.pvpOpenSlot as PvpSlotKey) || 'front';
      onRerender();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pvp-clear-slot]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audioManager.playSfx('sfx_ui_click');
      const slotKey = btn.dataset.pvpClearSlot as PvpSlotKey;
      if (slotKey) {
        draftFormation[slotKey] = '';
        onRerender();
      }
    });
  });

  container.querySelector('#btn-pvp-clear-all-slots')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    draftFormation = { front: '', mid: '', back: '' };
    onRerender();
  });

  container.querySelector('#btn-pvp-auto-team')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    const mode: PvpMode = activePvpSubTab === 'theme_cup' ? 'theme_cup' : 'ranked';
    draftFormation = pvpManager.autoRecommend3v3Formation(mode);
    showToast('✨ จัดทีม 3v3 แนะนำให้เรียบร้อยแล้ว', 'info');
    onRerender();
  });

  container.querySelector('#btn-pvp-team-save')?.addEventListener('click', () => {
    const res = pvpManager.savePlayer3v3Formation(draftFormation);
    if (!res.success) {
      showToast(`❌ ${res.error || 'ไม่สามารถบันทึกทีมได้'}`, 'error');
      return;
    }
    audioManager.playSfx('sfx_ui_click');
    isTeamModalOpen = false;
    pickingSlot = null;
    showToast('✅ บันทึกผังทีม 3v3 (หน้า • กลาง • หลัง) เรียบร้อยแล้ว!', 'success');
    onRerender();
  });

  // อีเวนต์ภายในหน้าเลือกสัตว์เลี้ยง (Pet Picker)
  container.querySelector('#btn-pvp-picker-back')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    pickingSlot = null;
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pvp-role-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      pickerRoleFilter = btn.dataset.pvpRoleFilter || 'ALL';
      onRerender();
    });
  });

  container.querySelector<HTMLSelectElement>('#pvp-picker-elem-select')?.addEventListener('change', (e) => {
    pickerElemFilter = (e.target as HTMLSelectElement).value || 'ALL';
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pvp-pick-hero]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!pickingSlot) return;
      const heroId = btn.dataset.pvpPickHero;
      if (!heroId) return;
      audioManager.playSfx('sfx_ui_click');
      const existingSlot = (['front', 'mid', 'back'] as PvpSlotKey[]).find((k) => draftFormation[k] === heroId);
      const prevInTarget = draftFormation[pickingSlot];
      if (existingSlot && existingSlot !== pickingSlot) {
        // สลับตำแหน่งให้อัตโนมัติ ไม่ต้องกดลบก่อน
        draftFormation[existingSlot] = prevInTarget;
      }
      draftFormation[pickingSlot] = heroId;
      pickingSlot = null;
      onRerender();
    });
  });

  // เปิดหน้าต่างลงทะเบียนทีมตั้งรับ
  const openRegisterModal = () => {
    audioManager.playSfx('sfx_ui_click');
    const prog = pvpManager.ensureProgress();
    registerNameDraft = prog.registeredName || saveManager.getData().playerName || 'ผู้อัญเชิญ';
    isRegisterModalOpen = true;
    onRerender();
  };
  container.querySelector('#btn-pvp-open-register')?.addEventListener('click', openRegisterModal);
  container.querySelector('#btn-pvp-lb-update-me')?.addEventListener('click', openRegisterModal);

  const closeRegisterModal = () => {
    if (isRegisterSubmitting) return;
    isRegisterModalOpen = false;
    onRerender();
  };
  container.querySelector('#btn-pvp-reg-close')?.addEventListener('click', closeRegisterModal);
  container.querySelector('#btn-pvp-reg-cancel')?.addEventListener('click', closeRegisterModal);
  const regBackdrop = container.querySelector('#pvp-register-modal-backdrop');
  regBackdrop?.addEventListener('click', (e) => {
    if (e.target === regBackdrop) closeRegisterModal();
  });

  const regNameInput = container.querySelector<HTMLInputElement>('#pvp-reg-name-input');
  regNameInput?.addEventListener('input', () => {
    registerNameDraft = regNameInput.value;
  });

  container.querySelector('#btn-pvp-reg-edit-team')?.addEventListener('click', () => {
    isRegisterModalOpen = false;
    openPvpTeamModal(null);
    onRerender();
  });

  container.querySelector('#btn-pvp-reg-submit')?.addEventListener('click', () => {
    if (isRegisterSubmitting) return;
    isRegisterSubmitting = true;
    onRerender();
    void pvpManager.registerDefenseSquad(registerNameDraft).then((res) => {
      isRegisterSubmitting = false;
      if (res.success) {
        isRegisterModalOpen = false;
        leaderboardLoadedOnce = false;
      }
      showToast(res.message, res.success ? 'success' : 'error');
      onRerender();
    });
  });

  // ปุ่มรีเฟรชและท้าดวลกระชับมิตรบนกระดานอันดับ
  container.querySelector('#btn-pvp-lb-refresh')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    loadLeaderboard();
  });
  container.querySelectorAll<HTMLButtonElement>('[data-pvp-lb-spar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.pvpLbSpar);
      const entry = leaderboardEntries[idx];
      if (!entry) return;
      onStartPvpBattle('friend_duel', entry);
    });
  });

  container.querySelector('#btn-pvp-refresh')?.addEventListener('click', () => {
    if (isRefreshingOnline) return;
    isRefreshingOnline = true;
    onRerender();
    void pvpManager.refreshOpponentsOnline(true).then((res) => {
      isRefreshingOnline = false;
      showToast(res.message, res.success ? 'success' : 'error');
      onRerender();
    });
  });

  container.querySelector('#btn-pvp-buy-ticket')?.addEventListener('click', () => {
    const res = pvpManager.buyGoldTicket();
    showToast(res.message, res.success ? 'success' : 'error');
    onRerender();
  });

  container.querySelector('#btn-pvp-weekly-chest')?.addEventListener('click', () => {
    const res = pvpManager.claimWeeklyChest();
    showToast(res.message, res.success ? 'success' : 'info');
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pvp-challenge-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const oppId = btn.dataset.pvpChallengeId;
      const mode = (btn.dataset.pvpMode || 'ranked') as PvpMode;
      const prog = pvpManager.ensureProgress();
      const opp = prog.opponents.find((o) => o.id === oppId);
      if (!opp) return;
      onStartPvpBattle(mode, opp);
    });
  });

  container.querySelector('#btn-pvp-copy-code')?.addEventListener('click', () => {
    const el = container.querySelector<HTMLTextAreaElement>('#pvp-my-duel-code');
    if (!el) return;
    el.select();
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(el.value);
    }
    showToast('📋 คัดลอกรหัสทีมท้าดวลแล้ว ส่งให้เพื่อนได้เลย!', 'success');
  });

  const inputEl = container.querySelector<HTMLTextAreaElement>('#pvp-friend-code-input');
  inputEl?.addEventListener('input', () => {
    friendCodeInputCache = inputEl.value;
  });

  container.querySelector('#btn-pvp-start-friend-duel')?.addEventListener('click', () => {
    const raw = inputEl?.value || friendCodeInputCache;
    const parsed = pvpManager.parseFriendDuelCode(raw);
    if (!parsed.ok) {
      showToast(`❌ ${parsed.error}`, 'error');
      return;
    }
    onStartPvpBattle('friend_duel', parsed.opponent);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pvp-buy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.pvpBuy;
      if (!id) return;
      const res = pvpManager.buyShopItem(id);
      showToast(res.message, res.success ? 'success' : 'error');
      onRerender();
    });
  });
}

export function renderPvpResultModalHtml(res: PvpBattleResult): string {
  const isFriend = res.mode === 'friend_duel';
  return `
    <div class="modal-backdrop pvp-result-backdrop" id="pvp-result-modal">
      <div class="pvp-result-card ${res.victory ? 'is-win' : 'is-lose'}">
        <div class="prc-banner">${res.victory ? '🏆 ชัยชนะในลานประลอง!' : '⚔️ พ่ายแพ้การประลอง'}</div>
        <p class="prc-sub">คู่แข่ง: <strong>${res.opponentName}</strong> • จบใน ${res.rounds} รอบ</p>
        ${
          !isFriend
            ? `
              <div class="prc-stats">
                <div class="prc-pill">
                  <span>คะแนนแรงก์</span>
                  <strong class="${res.trophyDelta >= 0 ? 'is-pos' : 'is-neg'}">${res.trophyDelta >= 0 ? `+${res.trophyDelta}` : res.trophyDelta} ${renderPvpInlineIcon('pvp_trophy', '🏆')}</strong>
                  <small>รวม ${res.newTrophies} (${res.rankTier.icon} ${res.rankTier.name})</small>
                </div>
                <div class="prc-pill">
                  <span>รางวัลที่ได้รับ</span>
                  <strong>+${res.medalsGained} ${renderPvpInlineIcon('arena_medal', '🏅')} • +${res.goldGained} ${renderResourceIconHtml('gold', '🪙', 'pvp-inline-res-img')}</strong>
                  <small>+${res.playerExpGained} EXP ผู้อัญเชิญ${res.streakBonus > 0 ? ` • 🔥 โบนัสชนะติด +${res.streakBonus} 🏆` : ''}</small>
                </div>
              </div>
              ${
                res.rankUpTier
                  ? `<div class="prc-rankup">🎉 เลื่อนแรงก์เป็น ${res.rankUpTier.icon} ${res.rankUpTier.name}! รับโบนัส +${res.rankUpTier.firstReachMedals} ${renderPvpInlineIcon('arena_medal', '🏅')} และ +${res.rankUpTier.firstReachCrystals} ${renderResourceIconHtml('crystals', '💎', 'pvp-inline-res-img')}</div>`
                  : ''
              }
            `
            : `<div class="prc-friend-note">🤝 แมตช์กระชับมิตรเสร็จสิ้น (ไม่เสียตั๋วและไม่กระทบคะแนนแรงก์)</div>`
        }
        <div class="prc-actions">
          <button type="button" class="btn btn-gold" id="btn-pvp-result-back">⚔️ กลับสู่ลานประลอง PvP</button>
        </div>
      </div>
    </div>
  `;
}

