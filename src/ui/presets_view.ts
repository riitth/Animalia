/**
 * Preset Manager View (🗂️ จัดการพรีเซ็ต)
 *
 * หน้าจัดการพรีเซ็ตทีมแบบแยกเมนูชัดเจน:
 * - แบ่งหมวดหมู่ชัดเจน: ทีม 2v2 / ทีม 3v3 / ทีม 4v4
 * - แสดงไอคอนตัวละคร + ชื่อตัวละคร + ตำแหน่งแถว (หน้า/กลาง/หลัง) ในแต่ละพรีเซ็ต
 * - จัดทีมพรีเซ็ต (เลือกสัตว์เลี้ยง/แถว/แผนการรบ) และสลับใช้งานได้ทันทีในหน้านี้
 */

import heroesData from '../data/heroes.json';
import elementsData from '../data/elements.json';
import {
  saveManager,
  MAX_TEAM_PRESETS,
  validateTeamRoleLimit,
  getHeroCombatRole,
  type TeamPresetMode,
  type TeamPreset,
  type TeamPresetSlot,
  type GridRow,
} from '../engine/save_manager';
import { getPetSpriteSet } from './pet_sprites';
import { getFighterAvatarEmoji } from './battle_view';
import { showToast } from './toast';
import { audioManager } from '../engine/audio_manager';

type BattleStance = 'aggressive' | 'balanced' | 'defensive' | 'control';

interface HeroMeta {
  id: string;
  name: string;
  element: string;
  rarity?: string;
  role?: string;
}

interface TeamEditorState {
  mode: TeamPresetMode;
  slotIndex: number;
  name: string;
  battleStance: BattleStance;
  slots: Array<{ heroId: string; row: GridRow; col: number }>;
  activeSlotIdx: number;
  search: string;
  elemFilter: string;
}

const HERO_MAP = new Map<string, HeroMeta>(
  ((heroesData as any).heroes || []).map((h: HeroMeta) => [h.id, h])
);
const ELEMENT_LIST: Array<{ id: string; name: string; icon: string }> =
  (elementsData as any).elements || [];
const ELEMENT_MAP = new Map<string, { id: string; name: string; icon: string }>(
  ELEMENT_LIST.map((e) => [e.id, e])
);

const STANCE_OPTIONS: Array<{ id: BattleStance; icon: string; label: string }> = [
  { id: 'aggressive', icon: '🔥', label: 'เน้นรุก' },
  { id: 'balanced', icon: '⚖️', label: 'สมดุล' },
  { id: 'defensive', icon: '🛡️', label: 'เน้นรับ' },
  { id: 'control', icon: '🌀', label: 'คุมเกม' },
];

const STANCE_LABELS: Record<string, { icon: string; label: string }> = {
  aggressive: { icon: '🔥', label: 'เน้นรุก' },
  balanced: { icon: '⚖️', label: 'สมดุล' },
  defensive: { icon: '🛡️', label: 'เน้นรับ' },
  control: { icon: '🌀', label: 'คุมเกม' },
};

const ROW_LABELS: Record<GridRow, string> = {
  front: 'หน้า',
  mid: 'กลาง',
  back: 'หลัง',
};

const ROLE_SHORT_TH: Record<string, string> = {
  Tank: 'แทงก์',
  Striker: 'ดาเมจ',
  Assassin: 'แอสฯ',
  Controller: 'คุมเกม',
  Supporter: 'ซัพพอร์ต',
  Bruiser: 'บรูเซอร์',
};

const CATEGORY_META: Array<{ id: TeamPresetMode; icon: string; label: string; sub: string; accent: string }> = [
  { id: '2v2', icon: '⚔️', label: 'ทีม 2v2', sub: '2 ตัวละคร', accent: '#0ea5e9' },
  { id: '3v3', icon: '🛡️', label: 'ทีม 3v3', sub: '3 ตัวละคร', accent: '#f59e0b' },
  { id: '4v4', icon: '👑', label: 'ทีม 4v4', sub: '4 ตัวละคร', accent: '#8b5cf6' },
];

let activeCategory: TeamPresetMode = '3v3';
let teamEditor: TeamEditorState | null = null;

function escapeHtml(input: string): string {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getHeroAvatarHtml(heroId: string, imgClass = 'pm-hero-av-img', emojiClass = 'pm-hero-av-emoji'): string {
  const hero = HERO_MAP.get(heroId);
  const element = hero?.element || 'neutral';
  const sprite = getPetSpriteSet(heroId);
  const fallback = getFighterAvatarEmoji(heroId, element);
  return sprite?.idle
    ? `<img src="${sprite.idle}" alt="" class="${imgClass}" loading="lazy" decoding="async" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'" /><span class="${emojiClass}" style="display:none">${fallback}</span>`
    : `<span class="${emojiClass}">${fallback}</span>`;
}

function renderHeroChipHtml(heroId: string, row?: string): string {
  const hero = HERO_MAP.get(heroId);
  const name = hero?.name || heroId;
  const element = hero?.element || 'neutral';
  const elInfo = ELEMENT_MAP.get(element);
  const rowLabel = row ? ROW_LABELS[row as GridRow] || row : '';

  return `
    <div class="pm-hero-chip element-${element}" title="${escapeHtml(name)}${elInfo ? ` (${elInfo.name})` : ''}${rowLabel ? ` • แถว${rowLabel}` : ''}">
      <span class="pm-hero-av">${getHeroAvatarHtml(heroId)}</span>
      <span class="pm-hero-meta">
        <span class="pm-hero-name">${escapeHtml(name)}</span>
        ${rowLabel || elInfo ? `<span class="pm-hero-sub">${elInfo?.icon || ''} ${rowLabel ? `แถว${rowLabel}` : elInfo?.name || ''}</span>` : ''}
      </span>
    </div>
  `;
}

function getCurrentActiveSlots(mode: TeamPresetMode): Array<{ heroId: string; row: GridRow; col: number }> {
  const save = saveManager.getData();
  if (mode === '2v2') {
    const t = save.activeTeam2v2;
    return [
      { heroId: t.slot0.heroId, row: t.slot0.row, col: t.slot0.col },
      { heroId: t.slot1.heroId, row: t.slot1.row, col: t.slot1.col },
    ];
  }
  if (mode === '3v3') {
    const t = save.activeTeam3v3;
    return [
      { heroId: t.slot0.heroId, row: t.slot0.row, col: t.slot0.col },
      { heroId: t.slot1.heroId, row: t.slot1.row, col: t.slot1.col },
      { heroId: t.slot2.heroId, row: t.slot2.row, col: t.slot2.col },
    ];
  }
  const t = save.activeTeam4v4;
  if (!t) return [];
  return [
    { heroId: t.slot0.heroId, row: t.slot0.row, col: t.slot0.col },
    { heroId: t.slot1.heroId, row: t.slot1.row, col: t.slot1.col },
    { heroId: t.slot2.heroId, row: t.slot2.row, col: t.slot2.col },
    { heroId: t.slot3.heroId, row: t.slot3.row, col: t.slot3.col },
  ];
}

function isSameAsActiveTeam(preset: TeamPreset): boolean {
  const active = getCurrentActiveSlots(preset.mode);
  if (active.length !== preset.slots.length) return false;
  return preset.slots.every((s, idx) => active[idx] && active[idx].heroId === s.heroId && active[idx].row === s.row);
}

function getSortedOwnedHeroIds(): string[] {
  const owned = saveManager.getData().ownedHeroes || {};
  return Object.keys(owned).sort((a, b) => {
    const oa = owned[a];
    const ob = owned[b];
    if ((ob?.level || 0) !== (oa?.level || 0)) return (ob?.level || 0) - (oa?.level || 0);
    if ((ob?.stars || 0) !== (oa?.stars || 0)) return (ob?.stars || 0) - (oa?.stars || 0);
    const na = HERO_MAP.get(a)?.name || a;
    const nb = HERO_MAP.get(b)?.name || b;
    return na.localeCompare(nb, 'th');
  });
}

// ============================================================
// Team Presets Panel
// ============================================================

function renderTeamPresetsPanelHtml(mode: TeamPresetMode): string {
  const activeSlots = getCurrentActiveSlots(mode);
  const currentStance = saveManager.getBattleStance();
  const stanceInfo = STANCE_LABELS[currentStance] || { icon: '⚖️', label: currentStance };
  const presetsBySlot = new Map<number, TeamPreset>();
  for (const p of saveManager.getTeamPresets(mode)) {
    presetsBySlot.set(p.slotIndex, p);
  }

  const activeStripHtml = activeSlots.length > 0
    ? `
      <div class="pm-active-strip">
        <div class="pm-active-head">
          <span class="pm-active-title">📍 ทีม ${mode} ที่ใช้งานอยู่ตอนนี้</span>
          <span class="pm-stance-pill">${stanceInfo.icon} ${stanceInfo.label}</span>
        </div>
        <div class="pm-heroes-row">
          ${activeSlots.map((s) => renderHeroChipHtml(s.heroId, s.row)).join('')}
        </div>
      </div>
    `
    : `
      <div class="pm-active-strip is-empty">
        <span>⚠️ ยังไม่ได้จัดทีมโหมด ${mode} — สามารถกด <strong>⚙️ จัดทีมลงช่องนี้</strong> ด้านล่างเพื่อจัดทีมและใช้งานได้ทันที</span>
      </div>
    `;

  const slotCardsHtml = Array.from({ length: MAX_TEAM_PRESETS }, (_, idx) => {
    const slotIndex = idx + 1;
    const preset = presetsBySlot.get(slotIndex);

    if (!preset) {
      return `
        <div class="pm-slot-card is-empty">
          <div class="pm-slot-empty-left">
            <span class="pm-slot-num">#${slotIndex}</span>
            <span class="pm-slot-empty-label">ช่องพรีเซ็ตว่าง</span>
          </div>
          <div class="pm-slot-actions">
            <button
              type="button"
              class="btn btn-xs btn-gold"
              data-pm-edit-team="${mode}:${slotIndex}"
              title="เลือกตัวละครจัดทีมลงช่อง #${slotIndex}"
            >
              ⚙️ จัดทีมลงช่องนี้
            </button>
            <button
              type="button"
              class="btn btn-xs btn-outline"
              data-pm-save="${mode}:${slotIndex}"
              ${activeSlots.length === 0 ? 'disabled' : ''}
              title="บันทึกทีม ${mode} ปัจจุบันลงช่อง #${slotIndex}"
            >
              💾 ดึงทีมปัจจุบัน
            </button>
          </div>
        </div>
      `;
    }

    const isActive = isSameAsActiveTeam(preset);
    const pStance = preset.battleStance ? STANCE_LABELS[preset.battleStance] : null;
    return `
      <article class="pm-slot-card is-saved${isActive ? ' is-current' : ''}">
        <div class="pm-slot-top">
          <div class="pm-slot-title-group">
            <span class="pm-slot-num">#${slotIndex}</span>
            <strong class="pm-slot-name">${escapeHtml(preset.name)}</strong>
            ${isActive ? '<span class="pm-badge-current">✓ ใช้อยู่</span>' : ''}
            ${pStance ? `<span class="pm-stance-pill is-small">${pStance.icon} ${pStance.label}</span>` : ''}
          </div>
          <div class="pm-slot-actions">
            <button
              type="button"
              class="btn btn-xs ${isActive ? 'btn-outline' : 'btn-gold'}"
              data-pm-apply="${mode}:${slotIndex}"
              title="นำพรีเซ็ตนี้ไปใช้งานในโหมด ${mode}"
            >
              ${isActive ? 'ใช้งานอยู่' : '✓ ใช้งาน'}
            </button>
            <button
              type="button"
              class="btn btn-xs btn-outline"
              data-pm-edit-team="${mode}:${slotIndex}"
              title="แก้ไขตัวละคร แถว และแผนการรบของพรีเซ็ตนี้"
            >
              ⚙️ แก้ไขทีม
            </button>
            <button
              type="button"
              class="btn btn-xs btn-outline"
              data-pm-overwrite="${mode}:${slotIndex}"
              ${activeSlots.length === 0 ? 'disabled' : ''}
              title="บันทึกทับด้วยทีมปัจจุบัน"
            >
              💾 ทับ
            </button>
            <button
              type="button"
              class="btn btn-xs btn-outline"
              data-pm-rename="${mode}:${slotIndex}"
              title="เปลี่ยนชื่อพรีเซ็ต"
            >
              ✏️
            </button>
            <button
              type="button"
              class="btn btn-xs btn-danger-soft"
              data-pm-delete="${mode}:${slotIndex}"
              title="ลบพรีเซ็ต"
            >
              🗑️
            </button>
          </div>
        </div>
        <div class="pm-heroes-row">
          ${preset.slots.map((s) => renderHeroChipHtml(s.heroId, s.row)).join('')}
        </div>
      </article>
    `;
  }).join('');

  return `
    ${activeStripHtml}
    <div class="pm-slots-list">
      ${slotCardsHtml}
    </div>
  `;
}

// ============================================================
// Team Preset Editor Modal
// ============================================================

function renderTeamEditorPickerGridHtml(editor: TeamEditorState): string {
  const owned = saveManager.getData().ownedHeroes || {};
  const q = editor.search.trim().toLowerCase();
  const ids = getSortedOwnedHeroIds().filter((id) => {
    const hero = HERO_MAP.get(id);
    if (!hero) return false;
    if (editor.elemFilter !== 'all' && hero.element !== editor.elemFilter) return false;
    if (q && !hero.name.toLowerCase().includes(q) && !id.toLowerCase().includes(q)) return false;
    return true;
  });

  if (ids.length === 0) {
    return `<div class="pm-picker-empty">ไม่พบสัตว์เลี้ยงที่ตรงกับตัวกรอง</div>`;
  }

  return ids
    .map((id) => {
      const hero = HERO_MAP.get(id)!;
      const o = owned[id];
      const el = ELEMENT_MAP.get(hero.element);
      const role = getHeroCombatRole(id);
      const roleTh = ROLE_SHORT_TH[role] || role;
      const assignedIdx = editor.slots.findIndex((s) => s.heroId === id);
      const isSelected = assignedIdx >= 0;
      return `
        <button
          type="button"
          class="pm-picker-item${isSelected ? ' is-selected' : ''} element-${hero.element}"
          data-pm-pick-hero="${escapeHtml(id)}"
        >
          <span class="pm-picker-av">${getHeroAvatarHtml(id)}</span>
          <span class="pm-picker-info">
            <strong class="pm-picker-name">${escapeHtml(hero.name)}</strong>
            <span class="pm-picker-sub">${el?.icon || ''} Lv.${o?.level || 1} • ${roleTh}</span>
          </span>
          ${isSelected ? `<span class="pm-picker-badge">ช่อง ${assignedIdx + 1}</span>` : ''}
        </button>
      `;
    })
    .join('');
}

function renderTeamEditorModalHtml(): string {
  if (!teamEditor) return '';
  const ed = teamEditor;
  const required = ed.slots.length;
  const filledCount = ed.slots.filter((s) => Boolean(s.heroId)).length;
  const roleCheck = validateTeamRoleLimit(ed.slots.map((s) => s.heroId || null));
  const canSave = filledCount === required && roleCheck.valid;
  const hasActiveTeam = getCurrentActiveSlots(ed.mode).length === required;

  const ownedIds = getSortedOwnedHeroIds();
  const ownedElems = Array.from(
    new Set(ownedIds.map((id) => HERO_MAP.get(id)?.element).filter(Boolean) as string[])
  );

  const slotsHtml = ed.slots
    .map((slot, idx) => {
      const isFocused = ed.activeSlotIdx === idx;
      const hero = slot.heroId ? HERO_MAP.get(slot.heroId) : null;
      const el = hero ? ELEMENT_MAP.get(hero.element) : null;
      const rowsHtml = (['front', 'mid', 'back'] as GridRow[])
        .map(
          (r) => `
            <button
              type="button"
              class="pm-row-pill${slot.row === r ? ' active' : ''}"
              data-pm-set-row="${idx}:${r}"
            >${ROW_LABELS[r]}</button>
          `
        )
        .join('');

      return `
        <div class="pm-ed-slot${isFocused ? ' is-focused' : ''}${hero ? ' is-filled' : ''}" data-pm-focus-slot="${idx}">
          <div class="pm-ed-slot-head">
            <span class="pm-ed-slot-label">ช่อง ${idx + 1}</span>
            ${hero ? `<button type="button" class="pm-ed-slot-clear" data-pm-clear-slot="${idx}" title="นำออก">✕</button>` : ''}
          </div>
          <div class="pm-ed-slot-body">
            ${
              hero
                ? `
                  <span class="pm-hero-av">${getHeroAvatarHtml(hero.id)}</span>
                  <div class="pm-ed-slot-meta">
                    <strong>${escapeHtml(hero.name)}</strong>
                    <small>${el?.icon || ''} ${ROLE_SHORT_TH[getHeroCombatRole(hero.id)] || ''}</small>
                  </div>
                `
                : `<span class="pm-ed-slot-empty">+ แตะเลือกสัตว์เลี้ยง</span>`
            }
          </div>
          <div class="pm-row-pills" aria-label="ตำแหน่งแถว">
            ${rowsHtml}
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="pm-modal-backdrop" data-pm-close-modal="team">
      <div class="pm-modal-card pm-modal-wide" role="dialog" aria-modal="true" aria-label="จัดทีมพรีเซ็ต">
        <div class="pm-modal-head">
          <div>
            <h3>⚙️ จัดทีมพรีเซ็ต ${ed.mode} (ช่อง #${ed.slotIndex})</h3>
            <p>เลือกสัตว์เลี้ยง ${required} ตัว พร้อมกำหนดแถวยืนและแผนการรบ</p>
          </div>
          <button type="button" class="pm-modal-close" data-pm-close-modal="team" aria-label="ปิด">✕</button>
        </div>

        <div class="pm-modal-body">
          <div class="pm-ed-meta-row">
            <label class="pm-field">
              <span>ชื่อพรีเซ็ต</span>
              <input
                type="text"
                id="pm-team-name-input"
                class="pm-input"
                maxlength="24"
                value="${escapeHtml(ed.name)}"
                placeholder="เว้นว่างเพื่อตั้งชื่ออัตโนมัติ"
              />
            </label>
            <div class="pm-field">
              <span>แผนการรบ</span>
              <div class="pm-stance-group">
                ${STANCE_OPTIONS.map(
                  (st) => `
                    <button
                      type="button"
                      class="pm-stance-btn${ed.battleStance === st.id ? ' active' : ''}"
                      data-pm-set-stance="${st.id}"
                    >${st.icon} ${st.label}</button>
                  `
                ).join('')}
              </div>
            </div>
            ${
              hasActiveTeam
                ? `<button type="button" class="btn btn-xs btn-outline pm-pull-btn" id="btn-pm-pull-active">📋 ดึงทีมปัจจุบัน</button>`
                : ''
            }
          </div>

          <div class="pm-ed-slots-grid cols-${required}">
            ${slotsHtml}
          </div>

          <div class="pm-picker-section">
            <div class="pm-filter-bar">
              <input
                type="search"
                id="pm-team-search"
                class="pm-input pm-search-input"
                value="${escapeHtml(ed.search)}"
                placeholder="🔍 ค้นหาชื่อสัตว์เลี้ยง..."
              />
              <div class="pm-elem-pills">
                <button type="button" class="pm-elem-pill${ed.elemFilter === 'all' ? ' active' : ''}" data-pm-team-elem="all">ทั้งหมด</button>
                ${ownedElems
                  .map((eid) => {
                    const info = ELEMENT_MAP.get(eid);
                    return `<button type="button" class="pm-elem-pill${ed.elemFilter === eid ? ' active' : ''}" data-pm-team-elem="${eid}" title="${escapeHtml(info?.name || eid)}">${info?.icon || '✨'}</button>`;
                  })
                  .join('')}
              </div>
            </div>
            <div class="pm-picker-grid" id="pm-team-picker-grid">
              ${renderTeamEditorPickerGridHtml(ed)}
            </div>
          </div>
        </div>

        <div class="pm-modal-foot">
          <div class="pm-modal-status${!roleCheck.valid ? ' is-error' : ''}">
            ${
              !roleCheck.valid
                ? `⚠️ ${escapeHtml(roleCheck.error || 'เกินจำนวนสายการต่อสู้ที่กำหนด')}`
                : filledCount < required
                  ? `เลือกแล้ว ${filledCount}/${required} ตัว (คลิกสัตว์เลี้ยงเพื่อใส่ในช่อง ${ed.activeSlotIdx + 1})`
                  : `✓ พร้อมบันทึกทีม ${ed.mode} ครบ ${required} ตัวแล้ว`
            }
          </div>
          <div class="pm-modal-actions">
            <button type="button" class="btn btn-xs btn-outline" data-pm-close-modal="team">ยกเลิก</button>
            <button type="button" class="btn btn-xs btn-outline" id="btn-pm-save-team-only" ${canSave ? '' : 'disabled'}>
              💾 บันทึกพรีเซ็ต
            </button>
            <button type="button" class="btn btn-xs btn-gold" id="btn-pm-save-team-apply" ${canSave ? '' : 'disabled'}>
              ✓ บันทึก & ใช้งานทันที
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============================================================
// Main Exported View Renderer
// ============================================================

export function renderPresetsViewHtml(): string {
  const counts: Record<TeamPresetMode, number> = {
    '2v2': saveManager.getTeamPresets('2v2').length,
    '3v3': saveManager.getTeamPresets('3v3').length,
    '4v4': saveManager.getTeamPresets('4v4').length,
  };
  const totalSaved = counts['2v2'] + counts['3v3'] + counts['4v4'];

  const navHtml = CATEGORY_META.map((cat) => {
    const isSel = activeCategory === cat.id;
    return `
      <button
        type="button"
        class="pm-nav-btn${isSel ? ' active' : ''}"
        data-pm-cat="${cat.id}"
        style="--pm-accent:${cat.accent};"
      >
        <span class="pm-nav-icon">${cat.icon}</span>
        <span class="pm-nav-text">
          <strong>${cat.label}</strong>
          <small>${cat.sub}</small>
        </span>
        <span class="pm-nav-count">${counts[cat.id]}/${MAX_TEAM_PRESETS}</span>
      </button>
    `;
  }).join('');

  const curMeta = CATEGORY_META.find((c) => c.id === activeCategory) || CATEGORY_META[1];

  return `
    <section class="presets-manager-wrap" aria-label="จัดการพรีเซ็ตทีม">
      <header class="pm-header">
        <div class="pm-header-title">
          <span class="pm-header-icon">🗂️</span>
          <div>
            <h2>จัดการพรีเซ็ตทีม</h2>
            <p>จัดทีมเลือกตัวละคร แถวยืน และแผนการรบสำหรับทุกโหมด สลับใช้งานได้รวดเร็ว</p>
          </div>
        </div>
        <span class="pm-total-pill">บันทึกแล้ว <strong>${totalSaved}</strong>/${MAX_TEAM_PRESETS * 3} ทีม</span>
      </header>

      <div class="pm-layout">
        <aside class="pm-sidebar" aria-label="หมวดพรีเซ็ตทีม">
          ${navHtml}
        </aside>
        <main class="pm-main" style="--pm-accent:${curMeta.accent};">
          <div class="pm-main-head">
            <span class="pm-main-title">${curMeta.icon} ${curMeta.label}</span>
            <span class="pm-main-sub">${curMeta.sub}</span>
          </div>
          ${renderTeamPresetsPanelHtml(activeCategory)}
        </main>
      </div>
      ${renderTeamEditorModalHtml()}
    </section>
  `;
}

// ============================================================
// Event Binding Helpers
// ============================================================

function openTeamEditor(mode: TeamPresetMode, slotIndex: number): void {
  const existing = saveManager.getTeamPreset(mode, slotIndex);
  const required = mode === '2v2' ? 2 : mode === '3v3' ? 3 : 4;
  const defaultRows: GridRow[] =
    mode === '2v2'
      ? ['front', 'back']
      : mode === '3v3'
        ? ['front', 'mid', 'back']
        : ['front', 'front', 'mid', 'back'];

  const slots = existing
    ? existing.slots.slice(0, required).map((s, idx) => ({
        heroId: s.heroId,
        row: (s.row || defaultRows[idx] || 'front') as GridRow,
        col: typeof s.col === 'number' ? s.col : idx % 3,
      }))
    : Array.from({ length: required }, (_, idx) => ({
        heroId: '',
        row: defaultRows[idx] || 'front',
        col: idx % 3,
      }));

  const firstEmpty = slots.findIndex((s) => !s.heroId);
  teamEditor = {
    mode,
    slotIndex,
    name: existing?.name || '',
    battleStance: (existing?.battleStance || saveManager.getBattleStance()) as BattleStance,
    slots,
    activeSlotIdx: firstEmpty >= 0 ? firstEmpty : 0,
    search: '',
    elemFilter: 'all',
  };
}

function bindTeamPickerClicks(gridEl: HTMLElement, onUpdate: () => void): void {
  gridEl.querySelectorAll<HTMLButtonElement>('[data-pm-pick-hero]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!teamEditor) return;
      const heroId = btn.dataset.pmPickHero;
      if (!heroId) return;
      audioManager.playSfx('sfx_ui_click');

      const existingIdx = teamEditor.slots.findIndex((s) => s.heroId === heroId);
      if (existingIdx >= 0) {
        teamEditor.slots[existingIdx].heroId = '';
        teamEditor.activeSlotIdx = existingIdx;
      } else {
        teamEditor.slots[teamEditor.activeSlotIdx].heroId = heroId;
        const nextEmpty = teamEditor.slots.findIndex((s) => !s.heroId);
        if (nextEmpty >= 0) {
          teamEditor.activeSlotIdx = nextEmpty;
        }
      }
      onUpdate();
    });
  });
}

export function bindPresetsViewEvents(container: HTMLElement, onUpdate: () => void): void {
  // Category tabs
  container.querySelectorAll<HTMLButtonElement>('[data-pm-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.pmCat as TeamPresetMode | undefined;
      if (!cat || cat === activeCategory) return;
      audioManager.playSfx('sfx_ui_click');
      activeCategory = cat;
      onUpdate();
    });
  });

  // Open Team Preset Editor (for both empty & saved slots)
  container.querySelectorAll<HTMLButtonElement>('[data-pm-edit-team]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [mode, slotStr] = (btn.dataset.pmEditTeam || '').split(':');
      const slot = Number(slotStr);
      if (!mode || !Number.isFinite(slot)) return;
      audioManager.playSfx('sfx_ui_click');
      openTeamEditor(mode as TeamPresetMode, slot);
      onUpdate();
    });
  });

  // Quick save current active team
  container.querySelectorAll<HTMLButtonElement>('[data-pm-save]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [mode, slotStr] = (btn.dataset.pmSave || '').split(':');
      const slot = Number(slotStr);
      if (!mode || !Number.isFinite(slot)) return;
      const name = window.prompt(`ตั้งชื่อพรีเซ็ตทีม ${mode} ช่อง #${slot} (เว้นว่างเพื่อตั้งอัตโนมัติ):`, '');
      if (name === null) return;
      const res = saveManager.saveTeamPreset(mode as TeamPresetMode, slot, name);
      if (res.success) {
        audioManager.playSfx('sfx_ui_click');
        showToast(`💾 บันทึกพรีเซ็ต "${res.preset?.name}" เรียบร้อยแล้ว`, 'success');
      } else {
        showToast(`⚠️ ${res.error || 'ไม่สามารถบันทึกพรีเซ็ตได้'}`, 'error');
      }
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pm-overwrite]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [mode, slotStr] = (btn.dataset.pmOverwrite || '').split(':');
      const slot = Number(slotStr);
      if (!mode || !Number.isFinite(slot)) return;
      const existing = saveManager.getTeamPreset(mode as TeamPresetMode, slot);
      if (!window.confirm(`บันทึกทับพรีเซ็ต "${existing?.name || `#${slot}`}" ด้วยทีม ${mode} ปัจจุบัน?`)) return;
      const res = saveManager.saveTeamPreset(mode as TeamPresetMode, slot, existing?.name);
      if (res.success) {
        audioManager.playSfx('sfx_ui_click');
        showToast(`💾 อัปเดตพรีเซ็ต "${res.preset?.name}" เรียบร้อยแล้ว`, 'success');
      } else {
        showToast(`⚠️ ${res.error || 'ไม่สามารถบันทึกทับได้'}`, 'error');
      }
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pm-apply]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [mode, slotStr] = (btn.dataset.pmApply || '').split(':');
      const slot = Number(slotStr);
      if (!mode || !Number.isFinite(slot)) return;
      const res = saveManager.applyTeamPreset(mode as TeamPresetMode, slot);
      if (res.success) {
        audioManager.playSfx('sfx_ui_click');
        showToast(`✓ สลับใช้พรีเซ็ต "${res.preset?.name}" แล้ว`, 'success');
      } else {
        showToast(`⚠️ ${res.error || 'ไม่สามารถสลับทีมได้'}`, 'error');
      }
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pm-rename]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [mode, slotStr] = (btn.dataset.pmRename || '').split(':');
      const slot = Number(slotStr);
      if (!mode || !Number.isFinite(slot)) return;
      const existing = saveManager.getTeamPreset(mode as TeamPresetMode, slot);
      if (!existing) return;
      const nextName = window.prompt('กรอกชื่อพรีเซ็ตใหม่:', existing.name);
      if (nextName === null) return;
      const res = saveManager.renameTeamPreset(mode as TeamPresetMode, slot, nextName);
      if (res.success) {
        showToast(`✏️ เปลี่ยนชื่อเป็น "${nextName.trim()}" เรียบร้อย`, 'success');
      } else {
        showToast(`⚠️ ${res.error || 'ไม่สามารถเปลี่ยนชื่อได้'}`, 'error');
      }
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-pm-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [mode, slotStr] = (btn.dataset.pmDelete || '').split(':');
      const slot = Number(slotStr);
      if (!mode || !Number.isFinite(slot)) return;
      const existing = saveManager.getTeamPreset(mode as TeamPresetMode, slot);
      if (!window.confirm(`ยืนยันลบพรีเซ็ต "${existing?.name || `#${slot}`}"?`)) return;
      const ok = saveManager.deleteTeamPreset(mode as TeamPresetMode, slot);
      if (ok) {
        showToast('🗑️ ลบพรีเซ็ตเรียบร้อยแล้ว', 'info');
      }
      onUpdate();
    });
  });

  // Modal close
  container.querySelectorAll<HTMLElement>('[data-pm-close-modal]').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (el.classList.contains('pm-modal-backdrop') && e.target !== el) return;
      if (el.dataset.pmCloseModal === 'team') {
        teamEditor = null;
        onUpdate();
      }
    });
  });

  // Team Editor Modal Events
  if (teamEditor) {
    container.querySelector<HTMLInputElement>('#pm-team-name-input')?.addEventListener('input', (e) => {
      if (teamEditor) teamEditor.name = (e.target as HTMLInputElement).value;
    });

    container.querySelectorAll<HTMLButtonElement>('[data-pm-set-stance]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!teamEditor) return;
        const st = btn.dataset.pmSetStance as BattleStance | undefined;
        if (!st) return;
        audioManager.playSfx('sfx_ui_click');
        teamEditor.battleStance = st;
        onUpdate();
      });
    });

    container.querySelector('#btn-pm-pull-active')?.addEventListener('click', () => {
      if (!teamEditor) return;
      const active = getCurrentActiveSlots(teamEditor.mode);
      if (active.length !== teamEditor.slots.length) return;
      audioManager.playSfx('sfx_ui_click');
      teamEditor.slots = active.map((s) => ({ ...s }));
      teamEditor.battleStance = saveManager.getBattleStance() as BattleStance;
      onUpdate();
    });

    container.querySelectorAll<HTMLElement>('[data-pm-focus-slot]').forEach((slotEl) => {
      slotEl.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        if (!teamEditor) return;
        const idx = Number(slotEl.dataset.pmFocusSlot);
        if (Number.isFinite(idx)) {
          teamEditor.activeSlotIdx = idx;
          onUpdate();
        }
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-pm-clear-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!teamEditor) return;
        const idx = Number(btn.dataset.pmClearSlot);
        if (!Number.isFinite(idx) || !teamEditor.slots[idx]) return;
        audioManager.playSfx('sfx_ui_click');
        teamEditor.slots[idx].heroId = '';
        teamEditor.activeSlotIdx = idx;
        onUpdate();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-pm-set-row]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!teamEditor) return;
        const [idxStr, row] = (btn.dataset.pmSetRow || '').split(':');
        const idx = Number(idxStr);
        if (!Number.isFinite(idx) || !teamEditor.slots[idx]) return;
        audioManager.playSfx('sfx_ui_click');
        teamEditor.slots[idx].row = row as GridRow;
        onUpdate();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-pm-team-elem]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!teamEditor) return;
        teamEditor.elemFilter = btn.dataset.pmTeamElem || 'all';
        onUpdate();
      });
    });

    const teamPickerGrid = container.querySelector<HTMLElement>('#pm-team-picker-grid');
    if (teamPickerGrid) {
      bindTeamPickerClicks(teamPickerGrid, onUpdate);
      container.querySelector<HTMLInputElement>('#pm-team-search')?.addEventListener('input', (e) => {
        if (!teamEditor) return;
        teamEditor.search = (e.target as HTMLInputElement).value;
        teamPickerGrid.innerHTML = renderTeamEditorPickerGridHtml(teamEditor);
        bindTeamPickerClicks(teamPickerGrid, onUpdate);
      });
    }

    const doSaveTeam = (applyImmediately: boolean) => {
      if (!teamEditor) return;
      const slotsPayload: TeamPresetSlot[] = teamEditor.slots.map((s, idx) => ({
        heroId: s.heroId,
        row: s.row,
        col: typeof s.col === 'number' ? s.col : idx % 3,
      }));
      const res = saveManager.saveCustomTeamPreset(
        teamEditor.mode,
        teamEditor.slotIndex,
        teamEditor.name,
        slotsPayload,
        teamEditor.battleStance
      );
      if (!res.success) {
        showToast(`⚠️ ${res.error || 'ไม่สามารถบันทึกพรีเซ็ตได้'}`, 'error');
        return;
      }
      if (applyImmediately) {
        const applyRes = saveManager.applyTeamPreset(teamEditor.mode, teamEditor.slotIndex);
        if (applyRes.success) {
          audioManager.playSfx('sfx_ui_click');
          showToast(`✓ บันทึกและสลับใช้ทีม "${res.preset?.name}" แล้ว`, 'success');
        } else {
          showToast(`💾 บันทึกแล้ว แต่สลับทีมไม่สำเร็จ: ${applyRes.error || ''}`, 'warning');
        }
      } else {
        audioManager.playSfx('sfx_ui_click');
        showToast(`💾 บันทึกพรีเซ็ต "${res.preset?.name}" เรียบร้อยแล้ว`, 'success');
      }
      teamEditor = null;
      onUpdate();
    };

    container.querySelector('#btn-pm-save-team-only')?.addEventListener('click', () => doSaveTeam(false));
    container.querySelector('#btn-pm-save-team-apply')?.addEventListener('click', () => doSaveTeam(true));
  }
}
