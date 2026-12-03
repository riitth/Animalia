/**
 * Skill Board & Presets View (Phase 2 - Task 2.3 & 2.4 - Responsive Compact Icons)
 * หน้าจอกระดานสกิล 12 แถวธาตุ แบบไอคอนเล็กกะทัดรัด ประหยัดพื้นที่หน้าจอ
 * รองรับ Desktop, Smartphone และ Tablet พร้อม Tooltip และ Detail Modal
 */

import {
  skillBoardManager,
  getElementStoneMeta,
  isSkillWeakAgainstHero,
  isSkillRestrictedForHero,
  isOffElementHighTierBlockedForHero,
  getWeakAgainstElementsForHero,
  getSkillElementRestrictionReason,
  SkillRow,
  SkillBoardItem,
  NEUTRAL_BRANCHES,
} from '../engine/skill_board_manager';
import { saveManager } from '../engine/save_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { getAllHeroes, getAllElements } from '../engine/combat';
import { showToast } from './toast';

const HERO_MAP = new Map(getAllHeroes().map(h => [h.id, h]));
const ELEMENT_MAP = new Map(getAllElements().map(e => [e.id, e]));

// ============================================================================
// MMORPG Skill Board View State Architecture (Phase 1)
// ============================================================================
export type SkillCategoryFilter = 'all' | 'element' | 'neutral';

export interface SkillBoardViewState {
  selectedBranchId: string;
  selectedSkillId: string | null;
  selectedHeroId: string | null;
  categoryFilter: SkillCategoryFilter;
  isDetailModalOpen: boolean;
  savedScrollTop: number;
  savedNavScrollTop: number;
}

const skillBoardViewState: SkillBoardViewState = {
  selectedBranchId: 'fire',
  selectedSkillId: 'fire_s',
  selectedHeroId: null,
  categoryFilter: 'all',
  isDetailModalOpen: false,
  savedScrollTop: 0,
  savedNavScrollTop: 0,
};

export function getSkillBoardViewState(): Readonly<SkillBoardViewState> {
  return skillBoardViewState;
}

export function setSkillBoardBranch(branchId: string): void {
  const rows = skillBoardManager.getAllRows();
  const exists = rows.some(r => r.elementId === branchId);
  skillBoardViewState.selectedBranchId = exists ? branchId : 'fire';

  // Auto-select first skill of the newly selected branch for immediate detail panel preview
  const branchRow = rows.find(r => r.elementId === skillBoardViewState.selectedBranchId);
  if (branchRow && branchRow.skills.length > 0) {
    skillBoardViewState.selectedSkillId = branchRow.skills[0].id;
  }
}

export function setSkillBoardSelectedSkill(skillId: string | null): void {
  skillBoardViewState.selectedSkillId = skillId;
  if (skillId) {
    const sk = skillBoardManager.getSkill(skillId);
    if (sk && sk.branch && sk.branch !== skillBoardViewState.selectedBranchId) {
      skillBoardViewState.selectedBranchId = sk.branch;
    }
  }
}

export function setSkillBoardSelectedHero(heroId: string | null): void {
  skillBoardViewState.selectedHeroId = heroId;
}

export function setSkillBoardCategoryFilter(filter: SkillCategoryFilter): void {
  skillBoardViewState.categoryFilter = filter;
}

export function saveSkillBoardScroll(scrollTop: number): void {
  skillBoardViewState.savedScrollTop = scrollTop;
}

export function resetSkillBoardViewState(): void {
  skillBoardViewState.selectedBranchId = 'fire';
  skillBoardViewState.selectedSkillId = 'fire_s';
  skillBoardViewState.selectedHeroId = null;
  skillBoardViewState.categoryFilter = 'all';
  skillBoardViewState.isDetailModalOpen = false;
  skillBoardViewState.savedScrollTop = 0;
  skillBoardViewState.savedNavScrollTop = 0;
}

/**
 * ดึงข้อมูลชื่อสายวิชา ไอคอน สี และหมวดหมู่สำหรับแสดงผล Branch Navigation & Tree
 */
export function getBranchVisuals(row: SkillRow): { name: string; icon: string; color: string; categoryName: string } {
  if (row.category === 'neutral') {
    switch (row.elementId) {
      case 'martial': return { name: 'กระบวนท่า', icon: '🥋', color: '#ffcc80', categoryName: 'ไร้ธาตุ' };
      case 'medical': return { name: 'พยาบาล', icon: '💚', color: '#a5d6a7', categoryName: 'ไร้ธาตุ' };
      case 'trick': return { name: 'เล่ห์กล', icon: '🎭', color: '#ce93d8', categoryName: 'ไร้ธาตุ' };
      case 'catalyst': return { name: 'เร่งประจุ', icon: '⚡', color: '#81d4fa', categoryName: 'ไร้ธาตุ' };
      case 'secret': return { name: 'วิชาลับ', icon: '📜', color: '#ffe082', categoryName: 'ไร้ธาตุ' };
      case 'defense': return { name: 'ป้องกัน', icon: '🛡️', color: '#90caf9', categoryName: 'ไร้ธาตุ' };
      default: return { name: row.name, icon: row.icon, color: '#e0e0e0', categoryName: 'ไร้ธาตุ' };
    }
  }
  const el = ELEMENT_MAP.get(row.elementId);
  return {
    name: `ธาตุ${el?.name || row.elementId}`,
    icon: el?.icon || row.icon || '✨',
    color: el?.color || '#ffd54f',
    categoryName: 'ธาตุ',
  };
}

const BRANCH_COZY_THEME_MAP: Record<string, { border: string; ink: string }> = {
  fire: { border: '#E53935', ink: '#b91c1c' },
  water: { border: '#1E88E5', ink: '#1d4ed8' },
  wind: { border: '#0d9488', ink: '#0f766e' },
  earth: { border: '#8D6E63', ink: '#5d4037' },
  lightning: { border: '#eab308', ink: '#a16207' },
  ice: { border: '#06b6d4', ink: '#0e7490' },
  plant: { border: '#43A047', ink: '#15803d' },
  poison: { border: '#8E24AA', ink: '#7e22ce' },
  dark: { border: '#455A64', ink: '#1e293b' },
  light: { border: '#f59e0b', ink: '#b45309' },
  psychic: { border: '#ab47bc', ink: '#86198f' },
  metal: { border: '#64748b', ink: '#334155' },
  martial: { border: '#ea580c', ink: '#c2410c' },
  medical: { border: '#16a34a', ink: '#15803d' },
  trick: { border: '#9333ea', ink: '#7e22ce' },
  catalyst: { border: '#0284c7', ink: '#0369a1' },
  secret: { border: '#d97706', ink: '#b45309' },
  defense: { border: '#2563eb', ink: '#1d4ed8' },
};

/**
 * ดึงค่าสีประจำธาตุ/สายวิชาสำหรับไฮไลต์ Active และข้อความที่อ่านชัดบนธีม Cozy
 */
export function getBranchCozyTheme(elementId: string, fallbackColor: string): { border: string; ink: string } {
  return BRANCH_COZY_THEME_MAP[elementId] || { border: fallbackColor, ink: '#3d281e' };
}

/**
 * Render MMORPG Skill Branch Navigation (Left Panel)
 */
export function renderSkillBranchNavHtml(
  rows: SkillRow[],
  activeBranchId: string,
  categoryFilter: SkillCategoryFilter,
  save: any
): string {
  const unlockedCount = rows.filter(r => r.isUnlocked).length;
  const elementCount = rows.filter(r => r.category === 'element').length;
  const neutralCount = rows.filter(r => r.category === 'neutral').length;

  const filteredRows = rows.filter(r => {
    if (categoryFilter === 'element') return r.category === 'element';
    if (categoryFilter === 'neutral') return r.category === 'neutral';
    return true;
  });

  return `
    <nav class="skill-branch-nav-panel" aria-label="Skill Branch Navigation">
      <div class="branch-nav-header">
        <div class="branch-nav-title-box">
          <span class="branch-nav-icon">🧭</span>
          <div>
            <h4 class="branch-nav-heading">${rows.length} สายวิชา (Skill Mastery)</h4>
            <div class="branch-nav-stats">ปลดล็อกแล้ว <span class="stats-highlight">${unlockedCount}</span> / ${rows.length} สาย</div>
          </div>
        </div>

        <!-- Filter Tabs -->
        <div class="branch-filter-tabs" role="tablist">
          <button 
            type="button" 
            class="branch-filter-btn ${categoryFilter === 'all' ? 'active' : ''}" 
            data-filter="all"
            role="tab"
            aria-selected="${categoryFilter === 'all'}"
          >
            ทั้งหมด (${rows.length})
          </button>
          <button 
            type="button" 
            class="branch-filter-btn ${categoryFilter === 'element' ? 'active' : ''}" 
            data-filter="element"
            role="tab"
            aria-selected="${categoryFilter === 'element'}"
          >
            ธาตุ (${elementCount})
          </button>
          <button 
            type="button" 
            class="branch-filter-btn ${categoryFilter === 'neutral' ? 'active' : ''}" 
            data-filter="neutral"
            role="tab"
            aria-selected="${categoryFilter === 'neutral'}"
          >
            ไร้ธาตุ (${neutralCount})
          </button>
        </div>
      </div>

      <!-- Branch Items List -->
      <div class="skill-branch-nav-list" role="listbox">
        ${filteredRows.map(row => {
          const isSelected = row.elementId === activeBranchId;
          const visuals = getBranchVisuals(row);
          const branchTheme = getBranchCozyTheme(row.elementId, visuals.color);
          const learnedCount = row.skills.filter(s => s.isUnlocked).length;
          const totalSkills = row.skills.length;
          const isUnlocked = row.isUnlocked;
          const stonesOwned = save.inventory?.elementStones?.[row.elementId] || 0;
          const canUnlock = !isUnlocked && skillBoardManager.canUnlockRow(row.elementId).canUnlock;
          const unlockableSkillCount = isUnlocked
            ? row.skills.filter(
                s =>
                  (!s.isUnlocked && skillBoardManager.canUnlockSkill(s.id).canUnlock) ||
                  (s.isUnlocked && s.level < 5 && skillBoardManager.canLevelUpSkill(s.id).canLevelUp)
              ).length
            : 0;
          const hasUnlockable = canUnlock || unlockableSkillCount > 0;
          const statusTitle = !isUnlocked
            ? (canUnlock ? 'พร้อมปลดล็อกสายวิชานี้ด้วยหินธาตุ' : 'ยังไม่ปลดล็อก')
            : (unlockableSkillCount > 0
                ? `เรียนแล้ว ${learnedCount}/${totalSkills} · พร้อมปลดล็อค ${unlockableSkillCount} สกิล`
                : `เรียนแล้ว ${learnedCount}/${totalSkills}`);

          return `
            <div 
              class="skill-branch-nav-item ${isSelected ? 'is-selected' : ''} ${isUnlocked ? 'is-unlocked' : 'is-locked'} ${hasUnlockable ? 'has-unlockable' : ''}"
              data-branch-id="${row.elementId}"
              data-element="${row.elementId}"
              data-unlockable-count="${unlockableSkillCount}"
              style="--branch-color: ${branchTheme.border}; --branch-ink: ${branchTheme.ink};"
              role="option"
              aria-selected="${isSelected}"
              tabindex="0"
              title="${visuals.name} (${visuals.categoryName}) - ${statusTitle}"
            >
              <div class="branch-icon-box" style="border-color: ${visuals.color}; box-shadow: 0 0 8px ${visuals.color}33;">
                <span class="branch-icon-symbol">${visuals.icon}</span>
                <span class="branch-type-pill" style="background: ${visuals.color}22; color: ${visuals.color};">${visuals.categoryName}</span>
                ${hasUnlockable ? '<span class="branch-unlock-dot" aria-hidden="true"></span>' : ''}
              </div>

              <div class="branch-info-col">
                <div class="branch-name-row">
                  <span class="branch-name">${visuals.name}</span>
                  ${isSelected ? '<span class="branch-active-indicator">◀</span>' : ''}
                </div>
                <div class="branch-progress-bar-wrap">
                  <div class="branch-progress-bar" style="width: ${(learnedCount / totalSkills) * 100}%; background-color: ${visuals.color};"></div>
                </div>
                <div class="branch-progress-meta">
                  <span class="learned-counter">${isUnlocked ? `เรียนแล้ว ${learnedCount}/${totalSkills}` : 'ล็อกอยู่'}</span>
                  ${unlockableSkillCount > 0
                    ? `<span class="unlockable-hint-tag">✨ พร้อมปลด ${unlockableSkillCount}</span>`
                    : (isUnlocked && learnedCount === totalSkills ? '<span class="mastered-tag">⭐ ครบ</span>' : '')}
                </div>
              </div>

              <div class="branch-status-box">
                ${isUnlocked ? (
                  unlockableSkillCount > 0
                    ? `<span class="badge-branch-unlockable" title="มี ${unlockableSkillCount} สกิลที่สามารถเรียนรู้/ปลดล็อคได้ทันที">✨ ${unlockableSkillCount}</span>`
                    : `<span class="badge-branch-unlocked" title="สายวิชานี้เปิดใช้งานแล้ว">✓</span>`
                ) : canUnlock ? `
                  <button 
                    type="button" 
                    class="btn-unlock-branch-quick" 
                    data-branch-id="${row.elementId}" 
                    title="คลิกเพื่อปลดล็อกสายวิชานี้ทันที (ใช้หิน 3 ก้อน)"
                  >
                    🔓 ปลด
                  </button>
                ` : `
                  <span class="badge-branch-locked" title="ต้องการหินธาตุ 3 ชิ้น (มี ${stonesOwned}/3)">
                    🔒 ${stonesOwned}/3
                  </span>
                `}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </nav>
  `;
}

export interface BranchTreeSkills {
  tier1: SkillBoardItem;
  tier1Lower?: SkillBoardItem;
  tier2Upper: SkillBoardItem;
  tier2Lower: SkillBoardItem;
  tier3Upper: SkillBoardItem;
  tier3Lower: SkillBoardItem;
}

/**
 * จัดกลุ่ม 5-6 สกิลของสายวิชาให้ตรงตามตำแหน่ง 3 Tiers ของ MMORPG Skill Tree:
 * - Tier 1 บน/ล่าง: Basic (S1 สายบุกหลัก / S2 สายแทคติกสำหรับสายธาตุ)
 * - Tier 2 บน: Advanced 1 (M1)
 * - Tier 2 ล่าง: Advanced 2 (M2)
 * - Tier 3 บน: Master Single Target (L)
 * - Tier 3 ล่าง: Master AOE / Team Utility (AOE หรือ M3)
 */
export function organizeBranchSkills(skills: SkillBoardItem[]): BranchTreeSkills {
  const sSkills = skills.filter(sk => sk.tier === 'S');
  const s1 = sSkills.find(sk => sk.id.endsWith('_s')) || sSkills[0] || skills[0];
  const s2 = sSkills.find(sk => sk.id !== s1.id);
  const remaining = skills.filter(sk => sk.id !== s1.id && sk.id !== s2?.id);
  const m1 = remaining.find(sk => sk.id.endsWith('_m1')) || remaining[0];
  const m2 = remaining.find(sk => sk.id.endsWith('_m2')) || remaining[1];
  const l = remaining.find(sk => sk.id.endsWith('_l')) || remaining[2];
  const aoe = remaining.find(sk => sk.id.endsWith('_aoe') || sk.id.endsWith('_m3')) || remaining[3];

  return {
    tier1: s1,
    tier1Lower: s2,
    tier2Upper: m1,
    tier2Lower: m2,
    tier3Upper: l,
    tier3Lower: aoe,
  };
}

/**
 * Render MMORPG Skill Tree Node (Node แต่ละปมในต้นไม้สกิล)
 */
export function renderSkillTreeNodeHtml(
  sk: SkillBoardItem,
  isRowUnlocked: boolean,
  currentHeroEquippedSkills: string[],
  selectedSkillId: string | null,
  visuals: { name: string; icon: string; color: string; categoryName: string }
): string {
  const isUnlocked = sk.isUnlocked;
  const equippedSlotIdx = currentHeroEquippedSkills.indexOf(sk.id);
  const isEquipped = equippedSlotIdx !== -1;
  const isSelected = sk.id === selectedSkillId;

  // Prerequisite & resource checks
  const canUnlockCheck = isRowUnlocked && !isUnlocked && skillBoardManager.canUnlockSkill(sk.id);
  const canUnlock = canUnlockCheck ? canUnlockCheck.canUnlock : false;
  const canLevelUpCheck = isUnlocked && sk.level < 5 && skillBoardManager.canLevelUpSkill(sk.id);
  const canLevelUp = canLevelUpCheck ? canLevelUpCheck.canLevelUp : false;
  const hasNotice = canUnlock || canLevelUp;
  const isMaxLevel = isUnlocked && sk.level >= 5;

  const levelMult = skillBoardManager.getSkillLevelDamageMultiplier(sk.id);
  const tooltipText = `${sk.name} [Tier ${sk.tier}] | SP ${sk.spCost} | ดาเมจ ×${(sk.damageMult * levelMult).toFixed(2)}\n${sk.description}`;

  // Border & Glow styling
  let nodeBorderColor = '#3a2d22';
  if (isSelected) {
    nodeBorderColor = '#ffd54f';
  } else if (isEquipped) {
    nodeBorderColor = '#81c784';
  } else if (canUnlock) {
    nodeBorderColor = '#ffd54f';
  } else if (isUnlocked) {
    nodeBorderColor = visuals.color;
  }

  const nodeClasses = [
    'skill-tree-node',
    'is-icon-only',
    `tier-${sk.tier}`,
    isUnlocked ? 'is-unlocked' : 'is-locked',
    isEquipped ? 'is-equipped' : '',
    isSelected ? 'is-selected' : '',
    canUnlock ? 'can-unlock' : '',
    canLevelUp ? 'can-level-up' : '',
    isMaxLevel ? 'is-max-level' : '',
  ].filter(Boolean).join(' ');

  return `
    <div 
      class="${nodeClasses}"
      data-skill-id="${sk.id}"
      data-tier="${sk.tier}"
      data-branch-id="${sk.element === 'neutral' ? sk.branch : sk.element}"
      tabindex="0"
      role="button"
      aria-label="${sk.name}"
      title="${tooltipText}"
    >
      <!-- Top Corner Tag: Tier & Alert / Equipped Slot -->
      <div class="tree-node-top-bar">
        <span class="node-tier-tag tier-${sk.tier}">${sk.tier}</span>
        ${hasNotice ? '<span class="node-notice-sparkle" title="พร้อมปลดล็อก/อัปเกรด!">✨</span>' : isEquipped ? `<span class="node-slot-tag" title="ติดตั้งอยู่ในช่องที่ ${equippedSlotIdx + 1}">ช่อง ${equippedSlotIdx + 1}</span>` : ''}
      </div>

      <!-- Center Skill Icon Only -->
      <div class="tree-node-avatar" style="border-color: ${nodeBorderColor};">
        ${isUnlocked
          ? `<span class="node-avatar-emoji">${renderSkillIconHtml(sk)}</span>`
          : '<span class="node-avatar-lock">🔒</span>'
        }
      </div>

      <!-- Compact Bottom Level/Lock Pill -->
      <div class="tree-node-mini-meta">
        ${isUnlocked ? (
          isMaxLevel
            ? '<span class="node-status-tag max">MAX</span>'
            : `<span class="node-status-tag level">Lv.${sk.level}</span>`
        ) : canUnlock ? (
          '<span class="node-status-tag available">พร้อมเรียน</span>'
        ) : (
          '<span class="node-status-tag locked">ล็อก</span>'
        )}
      </div>
    </div>
  `;
}

/**
 * Render MMORPG Skill Tree Center Panel (Center Column)
 */
export function renderSkillTreeCenterHtml(
  selectedRow: SkillRow,
  activeHeroSkills: string[],
  selectedSkillId: string | null = skillBoardViewState.selectedSkillId
): string {
  const visuals = getBranchVisuals(selectedRow);
  const isUnlocked = selectedRow.isUnlocked;
  const branchStoneKey = selectedRow.category === 'element' ? selectedRow.elementId : 'neutral';
  const branchStoneMeta = getElementStoneMeta(branchStoneKey);
  const branchStonesOwned = saveManager.getData().inventory?.elementStones?.[branchStoneKey] || 0;

  const treeSkills = organizeBranchSkills(selectedRow.skills);
  const s = treeSkills.tier1;
  const s2 = treeSkills.tier1Lower;
  const m1 = treeSkills.tier2Upper;
  const m2 = treeSkills.tier2Lower;
  const l = treeSkills.tier3Upper;
  const aoe = treeSkills.tier3Lower;

  return `
    <div class="skill-tree-center-panel" data-branch-id="${selectedRow.elementId}">
      <!-- Branch Header Banner (Mastery Summary Removed for Compact View) -->
      <div class="tree-branch-header" style="border-left-color: ${visuals.color};">
        <div class="tree-branch-header-left">
          <div class="tree-branch-avatar" style="border-color: ${visuals.color}; background: radial-gradient(circle, ${visuals.color}28 0%, #fffdf8 82%);">
            <span class="tree-branch-avatar-icon">${visuals.icon}</span>
          </div>
          <div class="tree-branch-header-text">
            <div class="tree-branch-title-row">
              <h3 class="tree-branch-title">${visuals.name}</h3>
              <span class="tree-branch-badge" style="color: ${visuals.color}; border-color: ${visuals.color}66;">
                ${visuals.categoryName === 'ธาตุ' ? 'Elemental Branch' : 'Neutral Art Branch'}
              </span>
              ${isUnlocked ? '<span class="tree-unlocked-pill">เปิดใช้งานแล้ว</span>' : '<span class="tree-locked-pill">🔒 ยังไม่ปลดล็อก</span>'}
            </div>
            <p class="tree-branch-desc">
              ${selectedRow.category === 'neutral' 
                ? (NEUTRAL_BRANCHES.find(n => n.id === selectedRow.elementId)?.description || 'วิชาสายไร้ธาตุความชำนาญสูง')
                : `สุดยอดศาสตร์วิชาประจำ${visuals.name} เพิ่มพลังโจมตีและคอมโบตามธาตุ`}
            </p>
          </div>
        </div>

        <div class="tree-branch-header-right">
          <span class="cost-tag tree-stone-stock" title="จำนวน${branchStoneMeta.label}ในคลังสำหรับอัปเกรดสกิลสายนี้">
            ${renderResourceIconHtml(`el_stone_${branchStoneKey}`, branchStoneMeta.icon)} ${branchStoneMeta.label}: ${branchStonesOwned} ก้อน
          </span>
          ${!isUnlocked ? `
            <button type="button" class="btn btn-gold btn-sm btn-unlock-row btn-unlock-branch-banner" data-element-id="${selectedRow.elementId}">
              🔓 ปลดล็อกสายนี้ (หิน 3 ชิ้น)
            </button>
          ` : ''}
        </div>
      </div>

      <!-- Clean Icon Grid Area (No Connection Lines) -->
      <div class="tree-nodes-container">
        <div class="tree-tier-guide-bar is-compact-guide ${s2 ? 'has-six-skills' : ''}">
          <div class="tier-col-label tier-s">Tier 1 • พื้นฐาน (${s2 ? 'S1 / S2' : 'S'})</div>
          <div class="tier-col-label tier-m">Tier 2 • ขั้นกลาง (M1 / M2)</div>
          <div class="tier-col-label tier-l">Tier 3 • ไม้ตาย (L / AOE)</div>
        </div>

        <div class="skill-tree-stage is-icon-grid-stage">
          <div class="skill-tree-grid is-icon-grid ${s2 ? 'has-six-skills' : ''}">
            <div class="tree-col col-tier-1">
              ${renderSkillTreeNodeHtml(s, isUnlocked, activeHeroSkills, selectedSkillId, visuals)}
              ${s2 ? renderSkillTreeNodeHtml(s2, isUnlocked, activeHeroSkills, selectedSkillId, visuals) : ''}
            </div>
            <div class="tree-col col-tier-2">
              ${renderSkillTreeNodeHtml(m1, isUnlocked, activeHeroSkills, selectedSkillId, visuals)}
              ${renderSkillTreeNodeHtml(m2, isUnlocked, activeHeroSkills, selectedSkillId, visuals)}
            </div>
            <div class="tree-col col-tier-3">
              ${renderSkillTreeNodeHtml(l, isUnlocked, activeHeroSkills, selectedSkillId, visuals)}
              ${renderSkillTreeNodeHtml(aoe, isUnlocked, activeHeroSkills, selectedSkillId, visuals)}
            </div>
          </div>
          <div class="skill-icon-tap-hint">💡 แตะไอคอนสกิลเพื่อดูรายละเอียดโดยสังเขปด้านล่าง</div>
        </div>
      </div>
    </div>
  `;
}

/**
 * สร้าง HTML ป้ายแสดงค่าใช้จ่ายหินธาตุสำหรับการปลดล็อกสกิล (เช่น สกิลระดับ S2)
 */
function renderSkillUnlockStoneTagHtml(sk: SkillBoardItem, save: any, compact = false): string {
  const stonesNeed = sk.unlockCost.stones ?? 0;
  const stoneEl = sk.unlockCost.stoneElement;
  if (stonesNeed <= 0 || !stoneEl) return '';
  const owned = save.inventory?.elementStones?.[stoneEl] || 0;
  const meta = getElementStoneMeta(stoneEl);
  const iconHtml = renderResourceIconHtml(`el_stone_${stoneEl}`, meta.icon);
  const stateCls = owned >= stonesNeed ? 'enough' : 'not-enough';
  if (compact) {
    return `<span class="cost-tag ${stateCls}" title="ต้องการ${meta.label} ${stonesNeed} ก้อน (มี ${owned} ก้อน)">${iconHtml} ${stonesNeed}</span>`;
  }
  return `<span class="cost-tag ${stateCls}" title="${meta.label}ที่มีในคลัง ${owned} ก้อน">${iconHtml} ${stonesNeed} ${meta.label} (มี ${owned})</span>`;
}

/**
 * สร้าง HTML แสดงรายการทรัพยากรที่ต้องใช้ในการอัปเลเวลสกิล (คัมภีร์ + Gold + หินธาตุสำหรับสายธาตุ)
 * ใช้ร่วมกันระหว่าง Skill Detail Panel และ Skill Detail Modal
 */
function renderSkillLevelUpCostItemsHtml(
  sk: SkillBoardItem,
  save: any,
  variant: 'panel' | 'modal'
): string {
  const cost = sk.levelUpCost;
  if (!cost) return '';

  const gold = save.inventory?.gold || 0;
  const books = save.inventory?.skillBooks?.[sk.id] || 0;
  const stoneEl = cost.stoneElement;
  const stonesOwned = stoneEl ? (save.inventory?.elementStones?.[stoneEl] || 0) : 0;
  const stoneMeta = stoneEl ? getElementStoneMeta(stoneEl) : null;

  const nextLevel = sk.level + 1;
  const nextLevelMult = nextLevel === 5 ? 1.25 : 1 + (nextLevel - 1) * 0.05;
  const nextDamageText = `(ดาเมจเป็น ×${(sk.damageMult * nextLevelMult).toFixed(2)})`;

  const stoneTagHtml = stoneMeta
    ? `<span class="cost-tag ${stonesOwned >= cost.stones ? 'enough' : 'not-enough'}" title="${stoneMeta.label}ที่มีในคลัง ${stonesOwned} ก้อน">${renderResourceIconHtml(`el_stone_${stoneEl}`, stoneMeta.icon)} ${cost.stones} ${stoneMeta.label} (มี ${stonesOwned})</span>`
    : `<span class="cost-tag" title="ไม่ต้องใช้หินเพิ่มเติม">⚪ ไม่ใช้หิน</span>`;

  const costPills = `
    <span class="cost-tag ${books >= cost.books ? 'enough' : 'not-enough'}">${renderResourceIconHtml('skill_book', '📖')} ${cost.books} คัมภีร์</span>
    <span class="cost-tag ${gold >= cost.gold ? 'enough' : 'not-enough'}">${renderResourceIconHtml('gold', '🪙')} ${cost.gold} Gold</span>
    ${stoneTagHtml}
  `;

  if (variant === 'modal') {
    return `
      <div class="cost-tags-row">
        ${costPills}
        <span style="color:#15803d;">${nextDamageText}</span>
      </div>
    `;
  }

  return `
    <div class="cost-items">
      ${costPills}
      <span style="font-size:0.68rem; color:#81c784;">${nextDamageText}</span>
    </div>
  `;
}

/**
 * Render MMORPG Skill Detail Panel (Right Panel - Top, Phase 4)
 * แสดงข้อมูลสกิลที่เลือกอย่างละเอียดพร้อมปุ่ม Dynamic Action ตามสถานะ:
 * - ปลดล็อกสกิล
 * - อัปเลเวลสกิล
 * - ติดตั้ง/ถอดสกิลลงในช่องของฮีโร่ที่เลือก
 */
export function renderSkillDetailPanelHtml(
  selectedSkillId: string | null,
  activeHeroId: string,
  save: any
): string {
  const sk = (selectedSkillId ? skillBoardManager.getSkill(selectedSkillId) : null)
    || skillBoardManager.getSkill(skillBoardViewState.selectedSkillId || 'fire_s')
    || skillBoardManager.getSkill('fire_s')!;

  const branchInfo = getSkillBranchInfo(sk);
  const heroData = save.ownedHeroes[activeHeroId];
  const heroMeta = HERO_MAP.get(activeHeroId);
  const isUnlocked = sk.isUnlocked;
  const levelMult = skillBoardManager.getSkillLevelDamageMultiplier(sk.id);
  const currentDamageMult = sk.damageMult * (isUnlocked ? levelMult : 1.0);
  const equippedSlotIdx = heroData?.customSkills.indexOf(sk.id) ?? -1;
  const isEquipped = equippedSlotIdx !== -1;

  // Prerequisite Note
  let prereqNoteHtml = '';
  if (!isUnlocked && sk.prerequisiteSkillId) {
    const preSkill = skillBoardManager.getSkill(sk.prerequisiteSkillId);
    const hasPre = save.unlockedSkills.includes(sk.prerequisiteSkillId);
    prereqNoteHtml = `
      <div class="detail-prereq-alert ${hasPre ? 'cleared' : 'missing'}">
        <span>เงื่อนไขก่อนหน้า: ต้องการปลดล็อก [${preSkill?.name || sk.prerequisiteSkillId}]</span>
        <span>${hasPre ? '✅ ผ่าน' : '❌ ยังไม่ปลด'}</span>
      </div>
    `;
  }

  // Row status
  const rowId = sk.element === 'neutral' ? sk.branch : sk.element;
  const isRowUnlocked = save.unlockedElementRows.includes(rowId) ||
    save.unlockedElementRows.includes(sk.element) ||
    (sk.element === 'neutral' && save.unlockedElementRows.includes('neutral'));

  // Unlock and Level up statuses
  const unlockStatus = isRowUnlocked && !isUnlocked
    ? skillBoardManager.canUnlockSkill(sk.id)
    : { canUnlock: false, reason: !isRowUnlocked ? 'ต้องปลดล็อกแถวธาตุก่อน' : 'ปลดล็อกแล้ว' };

  const levelUpStatus = isUnlocked && sk.level < 5
    ? skillBoardManager.canLevelUpSkill(sk.id)
    : { canLevelUp: false, reason: sk.level >= 5 ? 'เลเวลสูงสุดแล้ว' : 'ยังไม่ปลดล็อก' };

  const gold = save.inventory.gold;
  const books = save.inventory.skillBooks[sk.id] || 0;
  const crystals = save.inventory.crystals;

  return `
    <div class="skill-detail-panel-card is-compact-detail" data-skill-id="${sk.id}">
      <div class="detail-card-top-split">
        <!-- Header -->
        <div class="detail-card-header">
          <div class="detail-card-avatar-box tier-${sk.tier}" style="border-color: ${branchInfo.color};">
            <span class="detail-card-avatar-icon">${renderSkillIconHtml(sk)}</span>
            <span class="detail-card-tier-pill tier-${sk.tier}">${sk.tier}</span>
          </div>
          <div class="detail-card-title-box">
            <div class="detail-card-title-row">
              <h4 class="detail-card-skill-name">${sk.name}</h4>
            </div>
            <div class="detail-card-meta-pills">
              <span class="detail-branch-tag" style="color: ${branchInfo.color}; border-color: ${branchInfo.color}55;">
                ${branchInfo.icon} ${branchInfo.name}
              </span>
              ${isUnlocked ? (
                sk.level >= 5
                  ? '<span class="detail-level-tag max">MAX Lv.5</span>'
                  : `<span class="detail-level-tag level">Lv.${sk.level} / 5</span>`
              ) : (
                '<span class="detail-level-tag locked">🔒 ยังไม่ปลดล็อก</span>'
              )}
              ${isEquipped ? `<span class="detail-equipped-tag">ติดตั้งอยู่ (ช่อง ${equippedSlotIdx + 1})</span>` : ''}
            </div>
          </div>
        </div>

        <!-- Concise Stats Grid -->
        <div class="detail-card-stats-grid">
          <div class="stat-pill-box">
            <span class="stat-pill-lbl">💧 ใช้ SP</span>
            <strong class="stat-pill-val">${sk.spCost}</strong>
          </div>
          <div class="stat-pill-box">
            <span class="stat-pill-lbl">⚔️ ตัวคูณดาเมจ</span>
            <strong class="stat-pill-val">×${currentDamageMult.toFixed(2)}</strong>
          </div>
          <div class="stat-pill-box">
            <span class="stat-pill-lbl">🎯 โอกาสออก</span>
            <strong class="stat-pill-val">${Math.min(100, Math.round((sk.baseChance + (isUnlocked ? Math.max(0, sk.level - 1) * 0.03 : 0)) * 100))}%</strong>
          </div>
          <div class="stat-pill-box">
            <span class="stat-pill-lbl">⭐ โบนัสเลเวล</span>
            <strong class="stat-pill-val" style="color: #15803d;">${isUnlocked && sk.level > 1 ? `ดาเมจ +${sk.level >= 5 ? 25 : (sk.level - 1) * 5}% • ออก +${(sk.level - 1) * 3}%` : '+0%'}</strong>
          </div>
        </div>
      </div>

      <div class="detail-card-bottom-split">
        <div class="detail-card-summary-col">
          <!-- Concise Description -->
          <div class="detail-card-desc-box">
            <div class="desc-heading">📖 รายละเอียดโดยสังเขป:</div>
            <p class="desc-text">${sk.description}</p>
          </div>
          <!-- Prerequisite Alert -->
          ${prereqNoteHtml}
        </div>

        <!-- Dynamic Actions Box -->
        <div class="detail-card-actions-box">
        ${!isRowUnlocked ? `
          <div class="detail-cost-summary">
            <div class="cost-reason-error">⚠️ แถววิชา [${branchInfo.name}] ยังถูกล็อกอยู่ (ต้องใช้หินธาตุ 3 ชิ้น)</div>
          </div>
          <button type="button" class="btn btn-gold btn-block btn-unlock-row" data-element-id="${rowId}">
            🔓 ปลดล็อกสายวิชา (3 หินธาตุ)
          </button>
        ` : !isUnlocked ? `
          <div class="detail-cost-summary">
            <div class="cost-title">ค่าใช้จ่ายในการเรียนวิชา:</div>
            <div class="cost-items">
              <span class="cost-tag ${gold >= sk.unlockCost.gold ? 'enough' : 'not-enough'}">🪙 ${sk.unlockCost.gold} Gold</span>
              ${sk.unlockCost.books > 0 ? `<span class="cost-tag ${books >= sk.unlockCost.books ? 'enough' : 'not-enough'}">📖 ${sk.unlockCost.books} คัมภีร์ (มี ${books})</span>` : ''}
              ${renderSkillUnlockStoneTagHtml(sk, save, false)}
              ${sk.unlockCost.crystals > 0 ? `<span class="cost-tag ${crystals >= sk.unlockCost.crystals ? 'enough' : 'not-enough'}">💎 ${sk.unlockCost.crystals} คริสตัล</span>` : ''}
            </div>
            ${!unlockStatus.canUnlock && unlockStatus.reason ? `<div class="cost-reason-error">❌ ${unlockStatus.reason}</div>` : ''}
          </div>
          <button 
            type="button" 
            class="btn btn-primary btn-block btn-panel-unlock-skill" 
            data-skill-id="${sk.id}"
            ${!unlockStatus.canUnlock ? 'disabled' : ''}
          >
            🔓 เรียนและปลดล็อกสกิลนี้
          </button>
        ` : `
          <!-- Unlocked: Level Up Sub-panel -->
          ${sk.level < 5 ? `
            <div class="detail-levelup-box">
              <div class="cost-title">อัปเกรดเป็น Lv.${sk.level + 1}:</div>
              ${renderSkillLevelUpCostItemsHtml(sk, save, 'panel')}
              ${!levelUpStatus.canLevelUp && levelUpStatus.reason ? `<div class="cost-reason-error">❌ ${levelUpStatus.reason}</div>` : ''}
              <button 
                type="button" 
                class="btn btn-gold btn-panel-levelup-skill" 
                data-skill-id="${sk.id}"
                ${!levelUpStatus.canLevelUp ? 'disabled' : ''}
              >
                ⬆️ อัปเลเวลเป็น Lv.${sk.level + 1}
              </button>
            </div>
          ` : `
            <div class="detail-max-banner">
              ⭐ สกิลถึงระดับสูงสุดแล้ว (Max Bonus +25% ดาเมจ)
            </div>
          `}

          <!-- Equip / Unequip Controls (ซ่อนตามคำสั่ง Game Director เพื่อรวมศูนย์การจัดการสกิลที่หน้ารายละเอียดสัตว์เลี้ยง) -->
          ${heroData ? `
            <div class="detail-equip-controls" style="display: none !important;">
              ${isEquipped ? `
                <div class="equipped-indicator">✓ ติดตั้งอยู่ในช่องที่ ${equippedSlotIdx + 1} ของ [${heroMeta?.name || activeHeroId}]</div>
                <button 
                  type="button" 
                  class="btn btn-outline-danger btn-panel-unequip-skill" 
                  data-skill-id="${sk.id}" 
                  data-slot-idx="${equippedSlotIdx}"
                  data-hero-id="${activeHeroId}"
                >
                  ❌ ถอดออกจากช่องที่ ${equippedSlotIdx + 1}
                </button>
              ` : `
                <div class="equip-prompt-label">🎯 ติดตั้งลง [${heroMeta?.name || activeHeroId}]:</div>
                <div class="equip-quick-slots-row">
                  ${[0, 1, 2, 3].map(slotIdx => {
                    const currSkillId = heroData.customSkills[slotIdx];
                    const currSkill = currSkillId ? skillBoardManager.getSkill(currSkillId) : null;
                    return `
                      <button 
                        type="button" 
                        class="btn btn-sm btn-outline btn-panel-equip-slot" 
                        data-slot-idx="${slotIdx}"
                        data-skill-id="${sk.id}"
                        data-hero-id="${activeHeroId}"
                        title="ติดตั้งลงช่องที่ ${slotIdx + 1} ${currSkill ? `(แทนที่ ${currSkill.name})` : '(ช่องว่าง)'}"
                      >
                        ช่อง ${slotIdx + 1}
                      </button>
                    `;
                  }).join('')}
                </div>
              `}
            </div>
          ` : ''}
        `}
        </div>
      </div>
    </div>
  `;
}

/**
 * Render MMORPG Skill Loadout & Presets Panel (Right Panel - Bottom, Phase 5)
 * สวมใส่สกิล 4 ช่อง, การ์ดเลือกฮีโร่, Live Validation กฎ 4 ช่อง, และการจัดการ Presets
 */
export function renderSkillLoadoutPanelHtml(
  activeHeroId: string,
  save: any
): string {
  const ownedHeroesList = Object.values(save.ownedHeroes) as Array<{
    heroId: string;
    level: number;
    stars: number;
    customSkills: [string, string, string, string];
  }>;
  const activeHeroData = save.ownedHeroes[activeHeroId];
  const presets = skillBoardManager.getPresets();

  // Validate current loadout
  const loadoutValidation = activeHeroData
    ? skillBoardManager.validateLoadout(activeHeroData.customSkills, activeHeroId)
    : { valid: true, errors: [] };

  return `
    <div class="loadout-editor-card">
      <div class="loadout-header-row">
        <h4 class="sidebar-title">🎯 สวมใส่สกิล 4 ช่อง (Equip Loadout)</h4>
        <div class="loadout-hero-count">(${ownedHeroesList.length} ฮีโร่ในคลัง)</div>
      </div>
      
      <!-- Hero Selector Section -->
      <div class="hero-selector-section">
        <div class="hero-selector-header">
          <span class="sel-title">🐾 เลือกฮีโร่ที่จะติดตั้งสกิล:</span>
        </div>

        <div class="hero-selector-chips-list">
          ${ownedHeroesList.map(h => {
            const m = HERO_MAP.get(h.heroId);
            const el = m ? ELEMENT_MAP.get(m.element) : null;
            const isSelected = h.heroId === activeHeroId;
            const isMain = h.heroId === save.activeTeam1v1.mainHeroId;
            const isBackup = h.heroId === save.activeTeam1v1.backupHeroId;

            return `
              <div 
                class="hero-select-chip ${isSelected ? 'active' : ''} ${isMain ? 'is-main' : isBackup ? 'is-backup' : ''}" 
                data-hero-id="${h.heroId}"
                title="คลิกเพื่อเลือก [${m?.name || h.heroId}]"
              >
                <div class="chip-avatar-wrap" style="border-color:${el?.color || '#ffd54f'};">
                  <span class="chip-avatar-icon">${el?.icon || '🐾'}</span>
                  <span class="chip-rarity rarity-${m?.rarity}">${m?.rarity}</span>
                </div>

                <div class="chip-info">
                  <div class="chip-name-row">
                    <strong class="chip-name">${m?.name || h.heroId}</strong>
                    ${isMain ? '<span class="chip-role-badge main">ตัวหลัก</span>' : isBackup ? '<span class="chip-role-badge backup">ตัวสำรอง</span>' : ''}
                  </div>
                  <div class="chip-meta-row">
                    <span class="chip-level">Lv.${h.level}</span>
                    <span class="chip-stars">${'★'.repeat(h.stars)}</span>
                    <span class="chip-elem" style="color:${el?.color || '#81d4fa'};">${el?.name || m?.element}</span>
                  </div>
                </div>

                ${isSelected ? '<span class="chip-selected-check">✓</span>' : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- 4 Slots Display -->
      <div class="loadout-slots-box">
        ${[0, 1, 2, 3].map(slotIdx => {
          const skId = activeHeroData?.customSkills[slotIdx];
          const skItem = skId ? skillBoardManager.getSkill(skId) : null;
          const branchInfo = skItem ? getSkillBranchInfo(skItem) : null;
          const skillEmoji = skItem ? renderSkillIconHtml(skItem) : '';

          return `
            <div class="skill-slot-chip ${skItem ? 'has-skill' : 'is-empty'}" data-slot-idx="${slotIdx}" title="คลิกเพื่อเลือกเปลี่ยนสกิลในช่องที่ ${slotIdx + 1}">
              <div class="slot-num">${slotIdx + 1}</div>

              ${skItem && branchInfo ? `
                <!-- Skill Icon Avatar with Tier badge & Element Color border -->
                <div class="slot-sk-avatar tier-${skItem.tier}" style="border-color:${branchInfo.color};" title="${skItem.name} (${skItem.tier})">
                  <span class="slot-avatar-emoji">${skillEmoji}</span>
                  <span class="slot-tier-tag tier-${skItem.tier}">${skItem.tier}</span>
                </div>

                <div class="slot-content">
                  <div class="slot-sk-name-row">
                    <strong class="slot-sk-name">${skItem.name}</strong>
                    <span class="slot-branch-badge" style="color:${branchInfo.color}; border-color:${branchInfo.color}44;">
                      ${branchInfo.icon} ${branchInfo.name}
                    </span>
                  </div>
                  <div class="slot-sk-meta">
                    <span class="slot-sp-cost">💧 SP ${skItem.spCost}</span>
                    <span class="slot-sep">•</span>
                    <span class="slot-level">Lv.${skItem.level}</span>
                  </div>
                </div>

                <div class="slot-action-hint">
                  <button type="button" class="btn-slot-quick-unequip" data-slot-idx="${slotIdx}" data-hero-id="${activeHeroId}" title="ถอดสกิลออกจากช่องที่ ${slotIdx + 1}">✕</button>
                  <span class="slot-edit-icon" title="คลิกเพื่อเปลี่ยนสกิล">🔄</span>
                </div>
              ` : `
                <div class="slot-empty-avatar">
                  <span>➕</span>
                </div>
                <div class="slot-content">
                  <div class="slot-empty-title">ช่องว่าง (แตะเพื่อเลือกสกิล)</div>
                  <div class="slot-sk-meta">เลือกติดตั้งสกิลสำหรับช่องที่ ${slotIdx + 1}</div>
                </div>
              `}
            </div>
          `;
        }).join('')}
      </div>

      <!-- Validation Feedback -->
      <div class="validation-feedback-box ${loadoutValidation.valid ? 'valid' : 'invalid'}">
        <div class="val-header">
          ${loadoutValidation.valid
            ? '✅ ชุดสกิลถูกต้องตามกฎ (พร้อมรบ)'
            : '⚠️ ข้อผิดพลาดตามกฎการติดตั้ง:'
          }
        </div>
        ${!loadoutValidation.valid ? `
          <ul class="val-errors-list">
            ${loadoutValidation.errors.map(err => `<li>${err}</li>`).join('')}
          </ul>
        ` : `
          <div style="font-size:0.75rem; color:#81c784;">
            ครบ 4 ช่อง • ไม่ซ้ำ • ไม่เกิน 2 ท่าต่อสายวิชา
          </div>
        `}
      </div>

      <!-- Presets Section -->
      <div class="presets-section-box">
        <div class="presets-header">
          <h5>📁 พรีเซตสกิล (Skill Presets)</h5>
          <button class="btn btn-xs btn-outline" id="btn-create-new-preset">+ บันทึกใหม่</button>
        </div>

        <div class="presets-list">
          ${presets.map(p => `
            <div class="preset-card-item" data-preset-id="${p.id}">
              <div class="p-info">
                <div class="p-name">${p.name}</div>
                <div class="p-skills-row">
                  ${p.skills.map(s => {
                    const sItem = skillBoardManager.getSkill(s);
                    return `<span class="p-skill-pill">${sItem?.name || s}</span>`;
                  }).join('')}
                </div>
              </div>
              <div class="p-actions">
                <button class="btn btn-xs btn-primary btn-apply-preset" data-preset-id="${p.id}" data-hero-id="${activeHeroId}" title="สวมใส่ให้ฮีโร่ตัวนี้ใน 1 คลิก">
                  ⚡ สวมใส่
                </button>
                <button class="btn btn-xs btn-outline-danger btn-delete-preset" data-preset-id="${p.id}" title="ลบพรีเซตนี้">
                  ✕
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

const BRANCH_SOFT_BG_MAP: Record<string, { bg: string; tileBg: string; border: string; ink: string }> = {
  fire: { bg: '#fff5f5', tileBg: '#ffe8e8', border: '#ef9a9a', ink: '#b91c1c' },
  water: { bg: '#f0f8ff', tileBg: '#e0f2fe', border: '#7dd3fc', ink: '#0369a1' },
  wind: { bg: '#f0fdfa', tileBg: '#ccfbf1', border: '#5eead4', ink: '#0f766e' },
  earth: { bg: '#faf6f2', tileBg: '#efe4d8', border: '#bcaaa4', ink: '#5d4037' },
  lightning: { bg: '#fefce8', tileBg: '#fef9c3', border: '#fde047', ink: '#a16207' },
  ice: { bg: '#ecfeff', tileBg: '#cffafe', border: '#67e8f9', ink: '#0e7490' },
  plant: { bg: '#f2fbf3', tileBg: '#dcfce7', border: '#86efac', ink: '#15803d' },
  poison: { bg: '#faf5ff', tileBg: '#f3e8ff', border: '#d8b4fe', ink: '#7e22ce' },
  dark: { bg: '#f1f5f9', tileBg: '#e2e8f0', border: '#94a3b8', ink: '#334155' },
  light: { bg: '#fffbeb', tileBg: '#fef3c7', border: '#fcd34d', ink: '#b45309' },
  psychic: { bg: '#fdf4ff', tileBg: '#fae8ff', border: '#f0abfc', ink: '#86198f' },
  metal: { bg: '#f8fafc', tileBg: '#e2e8f0', border: '#94a3b8', ink: '#334155' },
  martial: { bg: '#fff7ed', tileBg: '#ffedd5', border: '#fdba74', ink: '#c2410c' },
  medical: { bg: '#f0fdf4', tileBg: '#dcfce7', border: '#86efac', ink: '#15803d' },
  trick: { bg: '#faf5ff', tileBg: '#f3e8ff', border: '#d8b4fe', ink: '#7e22ce' },
  catalyst: { bg: '#f0f9ff', tileBg: '#e0f2fe', border: '#7dd3fc', ink: '#0369a1' },
  secret: { bg: '#fffbeb', tileBg: '#fef3c7', border: '#fcd34d', ink: '#b45309' },
  defense: { bg: '#eff6ff', tileBg: '#dbeafe', border: '#93c5fd', ink: '#1d4ed8' },
};

function renderSkillCategorySidebarHtml(rows: SkillRow[], categoryFilter: SkillCategoryFilter): string {
  const allCount = rows.length;
  const elemCount = rows.filter(r => r.category === 'element').length;
  const neutralCount = rows.filter(r => r.category === 'neutral').length;

  const countRowActionable = (r: SkillRow): number => {
    if (!r.isUnlocked) {
      return skillBoardManager.canUnlockRow(r.elementId).canUnlock ? 1 : 0;
    }
    return r.skills.filter(
      s =>
        (!s.isUnlocked && skillBoardManager.canUnlockSkill(s.id).canUnlock) ||
        (s.isUnlocked && s.level < 5 && skillBoardManager.canLevelUpSkill(s.id).canLevelUp)
    ).length;
  };
  const elemReady = rows.filter(r => r.category === 'element').reduce((acc, r) => acc + countRowActionable(r), 0);
  const neutralReady = rows.filter(r => r.category === 'neutral').reduce((acc, r) => acc + countRowActionable(r), 0);
  const allReady = elemReady + neutralReady;

  const items: Array<{ id: SkillCategoryFilter; icon: string; label: string; count: number; readyCount: number }> = [
    { id: 'all', icon: '🧭', label: 'ทั้งหมด', count: allCount, readyCount: allReady },
    { id: 'element', icon: '🔥', label: 'ธาตุ', count: elemCount, readyCount: elemReady },
    { id: 'neutral', icon: '🥋', label: 'ไร้ธาตุ', count: neutralCount, readyCount: neutralReady },
  ];

  return `
    <aside class="sb-side-cat-menu" aria-label="หมวดหมู่สกิล">
      ${items.map(it => `
        <button
          type="button"
          class="sb-cat-btn branch-filter-btn ${categoryFilter === it.id ? 'active' : ''} ${it.readyCount > 0 ? 'has-ready-alert' : ''}"
          data-filter="${it.id}"
          title="${it.readyCount > 0 ? `${it.label}: มี ${it.readyCount} สกิลพร้อมปลดล็อก/อัปเลเวล` : it.label}"
        >
          ${it.readyCount > 0 ? `<span class="sb-cat-alert-dot" aria-hidden="true"></span>` : ''}
          <span class="sb-cat-icon">${it.icon}</span>
          <span class="sb-cat-label">${it.label}</span>
          <span class="sb-cat-count">${it.count}</span>
        </button>
      `).join('')}
    </aside>
  `;
}

function renderSkillDetailModalHtml(
  selectedSkillId: string | null,
  save: any
): string {
  if (!selectedSkillId) {
    return `
      <div class="sb-skill-modal-card sb-detail-empty">
        <p>คลิกไอคอนสกิลทางซ้ายเพื่อดูรายละเอียด</p>
      </div>
    `;
  }
  const sk = skillBoardManager.getSkill(selectedSkillId);
  if (!sk) return '';

  const branchInfo = getSkillBranchInfo(sk);
  const soft = BRANCH_SOFT_BG_MAP[sk.element === 'neutral' ? sk.branch : sk.element] || {
    bg: '#fffdf8',
    tileBg: '#f5ead9',
    border: '#d7b889',
    ink: '#3d281e',
  };
  const isUnlocked = sk.isUnlocked;
  const levelMult = skillBoardManager.getSkillLevelDamageMultiplier(sk.id);
  const currentDamageMult = sk.damageMult * (isUnlocked ? levelMult : 1.0);

  const rowId = sk.element === 'neutral' ? sk.branch : sk.element;
  const isRowUnlocked =
    save.unlockedElementRows.includes(rowId) ||
    save.unlockedElementRows.includes(sk.element) ||
    (sk.element === 'neutral' && save.unlockedElementRows.includes('neutral'));

  const unlockStatus =
    isRowUnlocked && !isUnlocked
      ? skillBoardManager.canUnlockSkill(sk.id)
      : { canUnlock: false, reason: !isRowUnlocked ? 'ต้องปลดล็อกสายวิชาก่อน' : 'ปลดล็อกแล้ว' };

  const levelUpStatus =
    isUnlocked && sk.level < 5
      ? skillBoardManager.canLevelUpSkill(sk.id)
      : { canLevelUp: false, reason: sk.level >= 5 ? 'เลเวลสูงสุดแล้ว' : 'ยังไม่ปลดล็อก' };

  const gold = save.inventory.gold;
  const books = save.inventory.skillBooks[sk.id] || 0;
  const crystals = save.inventory.crystals;

  let prereqText = '';
  if (!isUnlocked && sk.prerequisiteSkillId) {
    const preSkill = skillBoardManager.getSkill(sk.prerequisiteSkillId);
    const hasPre = save.unlockedSkills.includes(sk.prerequisiteSkillId);
    prereqText = `เงื่อนไข: ปลด [${preSkill?.name || sk.prerequisiteSkillId}] ${hasPre ? '✅' : '❌'}`;
  }

  let actionFooterHtml = '';
  if (!isRowUnlocked) {
    actionFooterHtml = `
      <div class="sb-modal-cost-row">
        <span class="sb-cost-warn">🔒 สายวิชา [${branchInfo.name}] ยังล็อก (ใช้หินธาตุ 3 ก้อน)</span>
        <button type="button" class="btn btn-xs btn-gold btn-unlock-row" data-element-id="${rowId}">
          🔓 ปลดล็อกสาย
        </button>
      </div>
    `;
  } else if (!isUnlocked) {
    actionFooterHtml = `
      <div class="sb-modal-cost-row">
        <div class="sb-cost-pills">
          <span class="cost-tag ${gold >= sk.unlockCost.gold ? 'enough' : 'not-enough'}">🪙 ${sk.unlockCost.gold}</span>
          ${sk.unlockCost.books > 0 ? `<span class="cost-tag ${books >= sk.unlockCost.books ? 'enough' : 'not-enough'}">📖 ${sk.unlockCost.books}</span>` : ''}
          ${renderSkillUnlockStoneTagHtml(sk, save, true)}
          ${sk.unlockCost.crystals > 0 ? `<span class="cost-tag ${crystals >= sk.unlockCost.crystals ? 'enough' : 'not-enough'}">💎 ${sk.unlockCost.crystals}</span>` : ''}
        </div>
        <button
          type="button"
          class="btn btn-xs btn-primary btn-panel-unlock-skill"
          data-skill-id="${sk.id}"
          ${!unlockStatus.canUnlock ? 'disabled' : ''}
        >
          🔓 ปลดล็อกสกิล
        </button>
      </div>
      ${!unlockStatus.canUnlock && unlockStatus.reason ? `<div class="sb-modal-reason-err">⚠️ ${unlockStatus.reason}</div>` : ''}
    `;
  } else if (sk.level < 5) {
    actionFooterHtml = `
      <div class="sb-modal-cost-row">
        <div class="sb-cost-pills">
          ${renderSkillLevelUpCostItemsHtml(sk, save, 'modal')}
        </div>
        <button
          type="button"
          class="btn btn-xs btn-gold btn-panel-levelup-skill ${levelUpStatus.canLevelUp ? 'has-ready-alert' : ''}"
          data-skill-id="${sk.id}"
          ${!levelUpStatus.canLevelUp ? 'disabled' : ''}
        >
          ${levelUpStatus.canLevelUp ? '<span class="sb-btn-alert-dot" aria-hidden="true"></span>' : ''}⬆️ อัป Lv.${sk.level + 1}
        </button>
      </div>
      ${!levelUpStatus.canLevelUp && levelUpStatus.reason ? `<div class="sb-modal-reason-err">⚠️ ${levelUpStatus.reason}</div>` : ''}
    `;
  } else {
    actionFooterHtml = `<div class="sb-modal-max-tag">⭐ ระดับสูงสุดแล้ว (MAX Lv.5 • +25% ดาเมจ)</div>`;
  }

  return `
    <div class="sb-skill-modal-card sb-detail-inline-card" style="--sb-border:${soft.border}; --sb-bg:${soft.bg}; --sb-ink:${soft.ink};">
      <div class="sb-modal-header">
        <div class="sb-modal-title-group">
          <div class="sb-modal-icon-box" style="background:${soft.tileBg}; border-color:${soft.border};">
            <span>${renderSkillIconHtml(sk)}</span>
            <span class="sb-modal-tier-pill tier-${sk.tier}">${sk.tier}</span>
          </div>
          <div>
            <h4 class="sb-modal-skill-name">${sk.name}</h4>
            <div class="sb-modal-meta-row">
              <span class="sb-modal-branch-pill" style="color:${soft.ink}; border-color:${soft.border}; background:${soft.tileBg};">
                ${branchInfo.icon} ${branchInfo.name}
              </span>
              <span class="sb-modal-lv-pill ${isUnlocked ? 'unlocked' : 'locked'}">
                ${isUnlocked ? (sk.level >= 5 ? 'MAX Lv.5' : `Lv.${sk.level}/5`) : '🔒 ยังล็อก'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="sb-modal-stats-strip">
        <div class="sb-stat-chip"><span>💧 SP</span><strong>${sk.spCost}</strong></div>
        <div class="sb-stat-chip"><span>⚔️ ดาเมจ</span><strong>×${currentDamageMult.toFixed(2)}</strong></div>
        <div class="sb-stat-chip"><span>🎯 โอกาส</span><strong>${Math.round(sk.baseChance * 100)}%</strong></div>
        <div class="sb-stat-chip"><span>⭐ โบนัส</span><strong>${isUnlocked && sk.level > 1 ? `+${(sk.level - 1) * 5}%` : '+0%'}</strong></div>
      </div>

      <div class="sb-modal-desc-box">
        <p>${sk.description}</p>
        ${prereqText ? `<div class="sb-modal-prereq">${prereqText}</div>` : ''}
      </div>

      <div class="sb-modal-actions-area">
        ${actionFooterHtml}
      </div>
    </div>
  `;
}

export function renderSkillBoardViewHtml(selectedHeroId?: string): string {
  const save = saveManager.getData();
  const rows = skillBoardManager.getAllRows();
  const ownedHeroesList = Object.values(save.ownedHeroes);
  const activeHeroId = selectedHeroId || save.activeTeam1v1.mainHeroId || ownedHeroesList[0]?.heroId || 'rooster';

  const filteredRows = rows.filter(r => {
    if (skillBoardViewState.categoryFilter === 'element') return r.category === 'element';
    if (skillBoardViewState.categoryFilter === 'neutral') return r.category === 'neutral';
    return true;
  });

  if (!skillBoardViewState.selectedSkillId || !skillBoardManager.getSkill(skillBoardViewState.selectedSkillId)) {
    const firstSkillId = filteredRows[0]?.skills[0]?.id || rows[0]?.skills[0]?.id || null;
    skillBoardViewState.selectedSkillId = firstSkillId;
  }

  const rowsHtml = filteredRows
    .map(row => {
      const visuals = getBranchVisuals(row);
      const soft = BRANCH_SOFT_BG_MAP[row.elementId] || {
        bg: '#fffdf8',
        tileBg: '#f5ead9',
        border: '#d7b889',
        ink: '#3d281e',
      };
      const unlockedInRow = row.skills.filter(s => s.isUnlocked).length;
      const canUnlockRow = !row.isUnlocked && skillBoardManager.canUnlockRow(row.elementId).canUnlock;
      let hasUnlockableInRow = false;
      let readyCountInRow = 0;

      const skillsTilesHtml = row.skills
        .map(sk => {
          const isSelected = skillBoardViewState.selectedSkillId === sk.id;
          const canUnlockSkill = !sk.isUnlocked && row.isUnlocked && skillBoardManager.canUnlockSkill(sk.id).canUnlock;
          const canLevelUpSkill =
            sk.isUnlocked &&
            sk.level < 5 &&
            row.isUnlocked &&
            skillBoardManager.canLevelUpSkill(sk.id).canLevelUp;
          const isSkillReady = canUnlockSkill || canLevelUpSkill;
          if (isSkillReady) {
            hasUnlockableInRow = true;
            readyCountInRow++;
          }

          const stateClass = sk.isUnlocked
            ? `is-unlocked${canLevelUpSkill ? ' is-levelup-ready' : ''}`
            : canUnlockSkill
            ? 'is-unlockable'
            : 'is-locked';
          const lvLabel = sk.isUnlocked
            ? `Lv.${sk.level}${canLevelUpSkill ? '⬆️' : ''}`
            : canUnlockSkill
            ? '🔓 ปลด'
            : '🔒';
          const titleSuffix = sk.isUnlocked
            ? `Lv.${sk.level}/5${canLevelUpSkill ? ' (✨ วัตถุดิบครบ พร้อมอัปเลเวล!)' : ''}`
            : canUnlockSkill
            ? '(✨ พร้อมปลดล็อก! คลิกเพื่อเรียน)'
            : '(ยังไม่ปลดล็อก)';

          return `
            <button
              type="button"
              class="sb-mini-skill-tile ${stateClass} ${isSelected ? 'is-active' : ''}"
              data-skill-id="${sk.id}"
              title="${sk.name} [${sk.tier}] ${titleSuffix}"
              style="--tile-bg:${soft.tileBg}; --tile-border:${soft.border}; --tile-ink:${soft.ink};"
            >
              <span class="sb-tile-tier tier-${sk.tier}">${sk.tier}</span>
              ${isSkillReady ? `<span class="sb-tile-ready-dot ${canLevelUpSkill ? 'is-levelup-dot' : ''}" aria-hidden="true" title="${canLevelUpSkill ? 'พร้อมอัปเลเวล!' : 'พร้อมปลดล็อก!'}"></span>` : ''}
              <span class="sb-tile-icon">${renderSkillIconHtml(sk)}</span>
              <span class="sb-tile-lv">${lvLabel}</span>
            </button>
          `;
        })
        .join('');

      return `
        <div
          class="sb-matrix-row ${row.isUnlocked ? 'unlocked' : 'locked'} ${hasUnlockableInRow ? 'has-unlockable' : ''}"
          data-branch-id="${row.elementId}"
          style="--row-bg:${soft.bg}; --row-border:${soft.border}; --row-ink:${soft.ink};"
        >
          <div class="sb-row-elem-badge" title="${visuals.name} (ปลดล็อกแล้ว ${unlockedInRow}/${row.skills.length}${readyCountInRow > 0 ? ` • พร้อมพัฒนา ${readyCountInRow} สกิล` : ''})">
            <span class="sb-row-elem-icon">${visuals.icon}${(readyCountInRow > 0 || canUnlockRow) ? '<span class="sb-row-alert-dot" aria-hidden="true"></span>' : ''}</span>
            <div class="sb-row-elem-meta">
              <span class="sb-row-elem-name">${visuals.name}</span>
              <span class="sb-row-elem-sub">
                ${row.isUnlocked ? `${unlockedInRow}/${row.skills.length}${readyCountInRow > 0 ? ` · <strong class="sb-row-ready-tag">⬆️${readyCountInRow}</strong>` : ''}` : '🔒 ล็อก'}
              </span>
            </div>
            ${!row.isUnlocked && canUnlockRow ? `
              <button type="button" class="btn-unlock-row sb-mini-unlock-row" data-element-id="${row.elementId}" title="ปลดล็อกสายวิชานี้">🔓</button>
            ` : ''}
          </div>
          <div class="sb-row-skills-strip">
            ${skillsTilesHtml}
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="skill-board-view-container is-compact-board" data-active-hero-id="${activeHeroId}">
      <div class="sb-board-shell">
        ${renderSkillCategorySidebarHtml(rows, skillBoardViewState.categoryFilter)}
        <div class="sb-rows-board-panel">
          ${rowsHtml}
        </div>
        <aside class="sb-detail-pane" id="sb-detail-pane" aria-label="รายละเอียดสกิล">
          ${renderSkillDetailModalHtml(skillBoardViewState.selectedSkillId, save)}
        </aside>
      </div>

      <div id="skill-picker-modal-root"></div>
      <div id="skill-detail-modal-root"></div>
    </div>
  `;
}

/**
 * แสดงผลแถวสกิลแบบกะทัดรัด (Compact Row)
 */
function renderSkillRowCompactHtml(row: SkillRow, currentHeroEquippedSkills: string[]): string {
  const save = saveManager.getData();
  const currentStones = save.inventory.elementStones[row.elementId] || 0;
  const canUnlock = row.isUnlocked ? false : skillBoardManager.canUnlockRow(row.elementId).canUnlock;

  return `
    <div class="board-row-card compact ${row.isUnlocked ? 'unlocked' : 'locked'}">
      <div class="row-card-header compact">
        <div class="row-title-cluster">
          <span class="row-icon">${row.icon}</span>
          <span class="row-name">${row.name}</span>
          <span class="row-count">(${row.skills.length} สกิล)</span>
        </div>

        <div class="row-status-cluster">
          ${row.isUnlocked
            ? (row.category === 'neutral'
                ? '<span class="status-badge unlocked neutral">⚪ สายวิชาไร้ธาตุ (เปิดฟรี)</span>'
                : '<span class="status-badge unlocked">🟢 ปลดแล้ว</span>')
            : `
              <div class="stone-cost-indicator">
                <span>หินธาตุ [${row.elementId}]: ${currentStones}/${row.unlockCostStones}</span>
                <button class="btn btn-xs ${canUnlock ? 'btn-gold' : 'btn-outline-disabled'} btn-unlock-row" data-element-id="${row.elementId}" ${!canUnlock ? 'disabled' : ''}>
                  🔓 ปลดล็อกแถว (3 หิน)
                </button>
              </div>
            `
          }
        </div>
      </div>

      <!-- Skills in row: Compact Icon Badges -->
      <div class="row-skills-compact-grid">
        ${row.skills.map(sk => renderSkillCompactIconHtml(sk, row.isUnlocked, currentHeroEquippedSkills)).join('')}
      </div>
    </div>
  `;
}

/**
 * แสดงผลไอคอนสกิลขนาดเล็กกะทัดรัด (Compact Icon Badge)
 */
function renderSkillCompactIconHtml(
  sk: SkillBoardItem,
  isRowUnlocked: boolean,
  currentHeroEquippedSkills: string[]
): string {
  const isUnlocked = sk.isUnlocked;
  const equippedSlotIdx = currentHeroEquippedSkills.indexOf(sk.id);
  const isEquipped = equippedSlotIdx !== -1;

  // ตรวจสอบว่าสามารถปลดล็อกหรืออัปเลเวลได้หรือไม่ (สำหรับแจ้งเตือนไฟกระพริบ ✨)
  const canUnlock = isRowUnlocked && !isUnlocked && skillBoardManager.canUnlockSkill(sk.id).canUnlock;
  const canLevelUp = isUnlocked && sk.level < 5 && skillBoardManager.canLevelUpSkill(sk.id).canLevelUp;
  const hasNotice = canUnlock || canLevelUp;

  // Tooltip สั้นๆ เมื่อเอาเมาส์วาง (Desktop Hover)
  const levelMult = skillBoardManager.getSkillLevelDamageMultiplier(sk.id);
  const tooltipText = `${sk.name} [Tier ${sk.tier}] | SP ${sk.spCost} | ดาเมจ ×${(sk.damageMult * levelMult).toFixed(2)}\n${sk.description}`;

  return `
    <div 
      class="skill-compact-icon-chip ${isUnlocked ? 'unlocked' : 'locked'} tier-${sk.tier} ${isEquipped ? 'is-equipped' : ''}"
      data-skill-id="${sk.id}"
      data-row-unlocked="${isRowUnlocked}"
      title="${tooltipText}"
    >
      <!-- Tier Badge (Top Left) -->
      <span class="icon-tier-badge tier-${sk.tier}">${sk.tier}</span>

      <!-- Notice Dot (Top Right) if can unlock or level up -->
      ${hasNotice ? '<span class="icon-notice-dot" title="พร้อมปลดล็อก/อัปเกรด!">✨</span>' : ''}

      <!-- Center Skill Graphic / Icon -->
      <div class="icon-center-content">
        ${isUnlocked
          ? `<span class="icon-skill-symbol">${renderSkillIconHtml(sk)}</span>`
          : '<span class="icon-lock-symbol">🔒</span>'
        }
      </div>

      <!-- Skill Name (Shortened) -->
      <div class="icon-skill-name">${sk.name}</div>

      <!-- Bottom Level / Status Indicator -->
      <div class="icon-bottom-badge">
        ${isEquipped ? `
          <span class="badge-equipped-tag">ช่อง ${equippedSlotIdx + 1}</span>
        ` : isUnlocked ? (
          sk.level >= 5
            ? '<span class="badge-max-tag">MAX</span>'
            : `<span class="badge-level-tag">Lv.${sk.level}</span>`
        ) : (
          '<span class="badge-locked-tag">ล็อก</span>'
        )}
      </div>
    </div>
  `;
}

/** รายการ ID ของสกิลที่มีรูปไอคอน PNG แบบคัสตอมใน public/assets/icons/skills/ */
export const CUSTOM_SKILL_ICON_IDS: ReadonlySet<string> = new Set([
  'fire_s', 'fire_s2', 'fire_m1', 'fire_m2', 'fire_l', 'fire_aoe',
  'water_s', 'water_s2', 'water_m1', 'water_m2', 'water_l', 'water_aoe',
  'wind_s', 'wind_s2', 'wind_m1', 'wind_m2', 'wind_l', 'wind_aoe',
  'earth_s', 'earth_s2', 'earth_m1', 'earth_m2', 'earth_l', 'earth_aoe',
  'lightning_s', 'lightning_s2', 'lightning_m1', 'lightning_m2', 'lightning_l', 'lightning_aoe',
  'ice_s', 'ice_s2', 'ice_m1', 'ice_m2', 'ice_l', 'ice_aoe',
  'plant_s', 'plant_s2', 'plant_m1', 'plant_m2', 'plant_l', 'plant_aoe',
  'poison_s', 'poison_s2', 'poison_m1', 'poison_m2', 'poison_l', 'poison_aoe',
  'dark_s', 'dark_s2', 'dark_m1', 'dark_m2', 'dark_l', 'dark_aoe',
  'light_s', 'light_s2', 'light_m1', 'light_m2', 'light_l', 'light_aoe',
  'psychic_s', 'psychic_s2', 'psychic_m1', 'psychic_m2', 'psychic_l', 'psychic_aoe',
  'metal_s', 'metal_s2', 'metal_m1', 'metal_m2', 'metal_l', 'metal_aoe',
  'martial_s', 'martial_s2', 'martial_m1', 'martial_m2', 'martial_l', 'martial_aoe',
  'medical_s', 'medical_s2', 'medical_m1', 'medical_m2', 'medical_l', 'medical_aoe',
  'trick_s', 'trick_s2', 'trick_m1', 'trick_m2', 'trick_l', 'trick_aoe',
  'catalyst_s', 'catalyst_s2', 'catalyst_m1', 'catalyst_m2', 'catalyst_l', 'catalyst_aoe',
  'secret_s', 'secret_s2', 'secret_m1', 'secret_m2', 'secret_m3', 'secret_l',
  'defense_s', 'defense_s2', 'defense_m1', 'defense_m2', 'defense_l', 'defense_aoe',
]);

export function getSkillIconUrl(skillId?: string | null): string | null {
  if (!skillId || !CUSTOM_SKILL_ICON_IDS.has(skillId)) return null;
  return `/assets/icons/skills/${skillId}.png`;
}

export function renderSkillIconHtml(
  sk: SkillBoardItem,
  className = 'skill-item-icon-img'
): string {
  const fallback = getSkillEmoji(sk);
  const url = getSkillIconUrl(sk.id);
  if (!url) return fallback;
  return `<img src="${url}" alt="" class="${className}" loading="lazy" decoding="async" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'" /><span class="skill-item-icon-fallback" style="display:none">${fallback}</span>`;
}

/**
 * ดึงอิโมจิประจำประเภทสกิล/ธาตุ
 */
export function getSkillEmoji(sk: SkillBoardItem): string {
  switch (sk.element) {
    case 'fire': return '🔥';
    case 'water': return '💧';
    case 'wind': return '🌪️';
    case 'earth': return '🪨';
    case 'thunder': return '⚡';
    case 'ice': return '❄️';
    case 'plant': return '🌿';
    case 'poison': return '☠️';
    case 'metal': return '⚔️';
    case 'light': return '✨';
    case 'dark': return '🌑';
    case 'neutral':
      if (sk.branch === 'martial') return '🥋';
      if (sk.branch === 'medical') return '💚';
      if (sk.branch === 'trick') return '🎭';
      if (sk.branch === 'catalyst') return '🔋';
      if (sk.branch === 'secret') return '📜';
      if (sk.branch === 'defense') return '🛡️';
      return '⚪';
    default:
      return '✨';
  }
}

/**
 * ดึงข้อมูลชื่อสายวิชา ไอคอน และสีประจำสายวิชา
 */
export function getSkillBranchInfo(sk: SkillBoardItem): { name: string; icon: string; color: string } {
  if (sk.element === 'neutral') {
    switch (sk.branch) {
      case 'martial': return { name: 'กระบวนท่า', icon: '🥋', color: '#ffcc80' };
      case 'medical': return { name: 'พยาบาล', icon: '💚', color: '#a5d6a7' };
      case 'trick': return { name: 'เล่ห์กล', icon: '🎭', color: '#ce93d8' };
      case 'catalyst': return { name: 'เร่งประจุ', icon: '🔋', color: '#81d4fa' };
      case 'secret': return { name: 'วิชาลับ', icon: '📜', color: '#ffe082' };
      case 'defense': return { name: 'ป้องกัน', icon: '🛡️', color: '#90caf9' };
      default: return { name: 'ไร้ธาตุ', icon: '⚪', color: '#e0e0e0' };
    }
  }
  const el = ELEMENT_MAP.get(sk.element);
  return {
    name: `ธาตุ${el?.name || sk.element}`,
    icon: el?.icon || '✨',
    color: el?.color || '#ffd54f'
  };
}

/**
 * จัดการ Events ต่างๆ บนหน้ากระดานสกิล
 */
export function bindSkillBoardEvents(
  container: HTMLElement,
  currentHeroId: string,
  onBoardChanged: (newHeroId?: string) => void
) {
  // Restore Left Navigation Scroll position
  const navList = container.querySelector('.skill-branch-nav-list') as HTMLElement | null;
  const captureNavScroll = () => {
    if (navList) {
      skillBoardViewState.savedNavScrollTop = Math.max(0, navList.scrollTop || 0);
    }
  };
  if (navList && skillBoardViewState.savedNavScrollTop > 0) {
    navList.scrollTop = skillBoardViewState.savedNavScrollTop;
  }
  navList?.addEventListener('scroll', captureNavScroll, { passive: true });

  // Category Filter Tabs (ทั้งหมด, ธาตุ, ไร้ธาตุ)
  container.querySelectorAll('.branch-filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const filter = (btn as HTMLElement).dataset.filter as SkillCategoryFilter;
      if (filter && filter !== skillBoardViewState.categoryFilter) {
        setSkillBoardCategoryFilter(filter);
        onBoardChanged(currentHeroId);
      }
    });
  });

  // Skill Branch Navigation Selection
  container.querySelectorAll('.skill-branch-nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      // Don't trigger if click was on the quick unlock button
      if ((e.target as HTMLElement).closest('.btn-unlock-branch-quick')) return;
      captureNavScroll();
      const branchId = (item as HTMLElement).dataset.branchId;
      if (branchId && branchId !== skillBoardViewState.selectedBranchId) {
        setSkillBoardBranch(branchId);
        onBoardChanged(currentHeroId);
      }
    });
  });

  // Quick Unlock Branch from Left Navigation (ปุ่มปลดล็อกด่วนสายวิชา)
  container.querySelectorAll('.btn-unlock-branch-quick').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      captureNavScroll();
      const branchId = (btn as HTMLElement).dataset.branchId;
      if (!branchId) return;
      const res = skillBoardManager.unlockRow(branchId);
      if (res.success) {
        showToast(`🔓 ปลดล็อกสายวิชา [${branchId}] สำเร็จ! สามารถเข้าถึงวิชาในสายนี้ได้แล้ว`, 'gold');
        setSkillBoardBranch(branchId);
        onBoardChanged(currentHeroId);
      } else {
        showToast(`❌ ไม่สามารถปลดล็อกสายวิชาได้: ${res.error}`, 'error');
      }
    });
  });

  // Hero selection chips (แทนที่ select dropdown ธรรมดาด้วย list การ์ดไอคอนสัตว์เลี้ยงระดับโปร)
  container.querySelectorAll('.hero-select-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const heroId = (chip as HTMLElement).dataset.heroId;
      if (heroId && heroId !== currentHeroId) {
        onBoardChanged(heroId);
      }
    });
  });

  // Unlock Row (ปุ่มปลดล็อกแถวธาตุ)
  container.querySelectorAll('.btn-unlock-row').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const elemId = (btn as HTMLElement).dataset.elementId;
      if (!elemId) return;
      const res = skillBoardManager.unlockRow(elemId);
      if (res.success) {
        showToast(`🔓 ปลดล็อกแถวธาตุ [${elemId}] สำเร็จ! สามารถเข้าถึงวิชาในแถวนี้ได้แล้ว`, 'gold');
        onBoardChanged(currentHeroId);
      } else {
        showToast(`❌ ไม่สามารถปลดล็อกแถวได้: ${res.error}`, 'error');
      }
    });
  });

  const bindDetailPaneActionButtons = (scope: ParentNode) => {
    scope.querySelectorAll('.btn-unlock-row').forEach(btn => {
      btn.addEventListener('click', () => {
        const elementId = (btn as HTMLElement).dataset.elementId;
        if (!elementId) return;
        const res = skillBoardManager.unlockRow(elementId);
        if (res.success) {
          showToast(`🔓 ปลดล็อกสายวิชาธาตุ [${elementId.toUpperCase()}] สำเร็จ!`, 'gold');
          onBoardChanged(currentHeroId);
        } else {
          showToast(`❌ ไม่สามารถปลดล็อกแถวได้: ${res.error}`, 'error');
        }
      });
    });

    scope.querySelectorAll('.btn-panel-unlock-skill').forEach(btn => {
      btn.addEventListener('click', () => {
        const skillId = (btn as HTMLElement).dataset.skillId;
        if (!skillId) return;
        const res = skillBoardManager.unlockSkill(skillId);
        if (res.success) {
          const sk = skillBoardManager.getSkill(skillId);
          showToast(`✨ ปลดล็อกสกิล [${sk?.name || skillId}] สำเร็จ! พร้อมสวมใส่แล้ว`, 'success');
          onBoardChanged(currentHeroId);
        } else {
          showToast(`❌ ${res.error}`, 'error');
        }
      });
    });

    scope.querySelectorAll('.btn-panel-levelup-skill').forEach(btn => {
      btn.addEventListener('click', () => {
        const skillId = (btn as HTMLElement).dataset.skillId;
        if (!skillId) return;
        const res = skillBoardManager.levelUpSkill(skillId);
        if (res.success) {
          const sk = skillBoardManager.getSkill(skillId);
          showToast(`🎉 อัปเกรด [${sk?.name || skillId}] เป็น Lv.${res.newLevel}! พลังเพิ่มขึ้นแล้ว`, 'gold');
          onBoardChanged(currentHeroId);
        } else {
          showToast(`❌ ${res.error}`, 'error');
        }
      });
    });
  };

  // Click on Skill Tree Node or Compact Matrix Icon -> เลือกสกิล & อัปเดตพาเนลรายละเอียดด้านขวาโดยไม่รีเฟรช!
  const detailPane = container.querySelector('#sb-detail-pane') as HTMLElement | null;
  container.querySelectorAll('.skill-tree-node, .sb-mini-skill-tile').forEach(node => {
    node.addEventListener('click', () => {
      const skillId = (node as HTMLElement).dataset.skillId;
      if (!skillId) return;

      setSkillBoardSelectedSkill(skillId);
      container.querySelectorAll('.sb-mini-skill-tile').forEach(t => {
        t.classList.toggle('is-active', (t as HTMLElement).dataset.skillId === skillId);
      });
      if (detailPane) {
        detailPane.innerHTML = renderSkillDetailModalHtml(skillId, saveManager.getData());
        bindDetailPaneActionButtons(detailPane);
      } else {
        onBoardChanged(currentHeroId);
      }
    });
  });

  bindDetailPaneActionButtons(detailPane || container);

  // Detail Panel: ติดตั้งลงช่องที่เลือก (Quick Equip)
  container.querySelectorAll('.btn-panel-equip-slot').forEach(btn => {
    btn.addEventListener('click', () => {
      const skillId = (btn as HTMLElement).dataset.skillId;
      const slotIdx = Number((btn as HTMLElement).dataset.slotIdx);
      const heroId = (btn as HTMLElement).dataset.heroId || currentHeroId;
      if (!skillId || isNaN(slotIdx)) return;

      const res = skillBoardManager.equipSkillToSlot(heroId, slotIdx, skillId);
      if (res.success) {
        const sk = skillBoardManager.getSkill(skillId);
        showToast(`🎯 ติดตั้ง [${sk?.name || skillId}] ลงช่องที่ ${slotIdx + 1} เรียบร้อย!`, 'success');
        onBoardChanged(heroId);
      } else {
        showToast(`❌ ${res.error}`, 'error');
      }
    });
  });

  // Detail Panel: ถอดสกิลออกจากช่อง
  container.querySelectorAll('.btn-panel-unequip-skill').forEach(btn => {
    btn.addEventListener('click', () => {
      const slotIdx = Number((btn as HTMLElement).dataset.slotIdx);
      const heroId = (btn as HTMLElement).dataset.heroId || currentHeroId;
      if (isNaN(slotIdx)) return;

      const res = skillBoardManager.equipSkillToSlot(heroId, slotIdx, '');
      if (res.success) {
        showToast(`🗑️ ถอดสกิลออกจากช่องที่ ${slotIdx + 1} เรียบร้อยแล้ว`, 'info');
        onBoardChanged(heroId);
      } else {
        showToast(`❌ ${res.error}`, 'error');
      }
    });
  });

  // Quick unequip from slot chip (ปุ่มถอดสกิลออกจากช่องโดยตรง)
  container.querySelectorAll('.btn-slot-quick-unequip').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const slotIdx = Number((btn as HTMLElement).dataset.slotIdx);
      const heroId = (btn as HTMLElement).dataset.heroId || currentHeroId;
      if (isNaN(slotIdx)) return;

      const res = skillBoardManager.equipSkillToSlot(heroId, slotIdx, '');
      if (res.success) {
        showToast(`🗑️ ถอดสกิลออกจากช่องที่ ${slotIdx + 1} เรียบร้อยแล้ว`, 'info');
        onBoardChanged(heroId);
      } else {
        showToast(`❌ ${res.error}`, 'error');
      }
    });
  });

  // Click on Compact Skill Icon -> เปิด Modal หน้ารายละเอียดสกิลทันที!
  container.querySelectorAll('.skill-compact-icon-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const skillId = (chip as HTMLElement).dataset.skillId;
      const isRowUnlocked = (chip as HTMLElement).dataset.rowUnlocked === 'true';
      if (!skillId) return;
      openSkillDetailModal(container, skillId, isRowUnlocked, currentHeroId, onBoardChanged);
    });
  });

  // Apply Preset (1-Click)
  container.querySelectorAll('.btn-apply-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const presetId = (btn as HTMLElement).dataset.presetId;
      const heroId = (btn as HTMLElement).dataset.heroId || currentHeroId;
      if (!presetId || !heroId) return;

      const res = skillBoardManager.applyPresetToHero(heroId, presetId);
      if (res.success) {
        const preset = skillBoardManager.getPreset(presetId);
        const heroMeta = HERO_MAP.get(heroId);
        showToast(`⚡ สวมใส่พรีเซต [${preset?.name}] ให้กับ ${heroMeta?.name || heroId} ใน 1 คลิกสำเร็จ!`, 'success');
        onBoardChanged(heroId);
      } else {
        showToast(`❌ ไม่สามารถสวมใส่พรีเซตได้: ${res.error}`, 'error');
      }
    });
  });

  // Delete Preset
  container.querySelectorAll('.btn-delete-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const presetId = (btn as HTMLElement).dataset.presetId;
      if (!presetId) return;
      if (confirm('คุณต้องการลบพรีเซตสกิลนี้ใช่หรือไม่?')) {
        const res = skillBoardManager.deletePreset(presetId);
        if (res.success) {
          showToast('🗑️ ลบพรีเซตสกิลเรียบร้อยแล้ว', 'info');
          onBoardChanged(currentHeroId);
        }
      }
    });
  });

  // Create new preset
  container.querySelector('#btn-create-new-preset')?.addEventListener('click', () => {
    const save = saveManager.getData();
    const heroData = save.ownedHeroes[currentHeroId];
    if (!heroData) return;

    const presetName = prompt('ตั้งชื่อพรีเซตสกิลใหม่ (จะบันทึกชุดสกิล 4 ท่าปัจจุบันของฮีโร่นี้):');
    if (!presetName || !presetName.trim()) return;

    const newId = `preset_user_${Date.now()}`;
    const skills = [...heroData.customSkills] as [string, string, string, string];
    const res = skillBoardManager.createPreset(newId, presetName.trim(), skills);
    if (res.success) {
      showToast(`📁 บันทึกพรีเซต [${presetName.trim()}] สำเร็จแล้ว!`, 'success');
      onBoardChanged(currentHeroId);
    } else {
      showToast(`❌ ไม่สามารถบันทึกพรีเซตได้: ${res.error}`, 'error');
    }
  });

  // Click on slot chip to open skill picker modal
  container.querySelectorAll('.skill-slot-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const slotIdx = Number((chip as HTMLElement).dataset.slotIdx);
      openSkillPickerModal(container, currentHeroId, slotIdx, onBoardChanged);
    });
  });
}

/**
 * Modal หน้ารายละเอียดสกิลเต็มรูปแบบ (Skill Detail Modal)
 * รองรับการคลิก/แตะดูรายละเอียด ปลดล็อก อัปเลเวล และติดตั้งลงฮีโร่ในที่เดียว
 */
function openSkillDetailModal(
  container: HTMLElement,
  skillId: string,
  isRowUnlocked: boolean,
  heroId: string,
  onBoardChanged: (heroId?: string) => void
) {
  const root = container.querySelector('#skill-detail-modal-root');
  if (!root) return;

  const save = saveManager.getData();
  const sk = skillBoardManager.getSkill(skillId);
  if (!sk) return;

  const heroData = save.ownedHeroes[heroId];
  const heroMeta = HERO_MAP.get(heroId);
  const isUnlocked = sk.isUnlocked;
  const levelMult = skillBoardManager.getSkillLevelDamageMultiplier(sk.id);
  const currentDamageMult = sk.damageMult * (isUnlocked ? levelMult : 1.0);

  // Prerequisite Note
  let prereqNote = '';
  if (!isUnlocked && sk.prerequisiteSkillId) {
    const preSkill = skillBoardManager.getSkill(sk.prerequisiteSkillId);
    const hasPre = save.unlockedSkills.includes(sk.prerequisiteSkillId);
    prereqNote = `
      <div class="modal-detail-prereq ${hasPre ? 'cleared' : 'missing'}">
        <span>เงื่อนไขก่อนหน้า: ต้องการปลดล็อก [${preSkill?.name || sk.prerequisiteSkillId}] ก่อน</span>
        <span>${hasPre ? '✅ ปลดล็อกแล้ว' : '❌ ยังไม่ปลดล็อก'}</span>
      </div>
    `;
  }

  // Cost and Status Checks
  const unlockStatus = isRowUnlocked && !isUnlocked
    ? skillBoardManager.canUnlockSkill(sk.id)
    : { canUnlock: false, reason: !isRowUnlocked ? 'ต้องปลดล็อกแถวธาตุก่อน' : 'ปลดล็อกแล้ว' };

  const levelUpStatus = isUnlocked && sk.level < 5
    ? skillBoardManager.canLevelUpSkill(sk.id)
    : { canLevelUp: false, reason: sk.level >= 5 ? 'เลเวลสูงสุดแล้ว' : 'ยังไม่ปลดล็อก' };

  root.innerHTML = `
    <div class="modal-backdrop" id="detail-modal-backdrop">
      <div class="skill-detail-modal tier-${sk.tier}">
        <!-- Modal Top Banner -->
        <div class="detail-modal-header">
          <div class="detail-header-left">
            <span class="detail-skill-icon">${renderSkillIconHtml(sk)}</span>
            <div>
              <div class="detail-skill-title-row">
                <span class="sk-tier-tag tier-${sk.tier}">${sk.tier}</span>
                <h3 class="detail-skill-name">${sk.name}</h3>
              </div>
              <div class="detail-skill-meta">
                <span>ธาตุ: ${sk.element}</span> • <span>สายวิชา: ${sk.branch}</span>
                ${isUnlocked ? ` • <strong style="color:#15803d;">Lv.${sk.level} / 5</strong>` : ' • <span style="color:#b91c1c;">(ยังไม่ปลดล็อก)</span>'}
              </div>
            </div>
          </div>
          <button class="modal-close-btn" id="btn-close-detail">✕</button>
        </div>

        <!-- Modal Body: Stats & Description -->
        <div class="detail-modal-body">
          <div class="detail-stats-grid">
            <div class="d-stat-box">
              <span class="d-stat-label">💧 ใช้ SP</span>
              <span class="d-stat-val">${sk.spCost} แต้ม</span>
            </div>
            <div class="d-stat-box">
              <span class="d-stat-label">⚔️ ตัวคูณดาเมจ</span>
              <span class="d-stat-val">×${currentDamageMult.toFixed(2)} ${isUnlocked && sk.level > 1 ? `<small style="color:#15803d;">(+${(sk.level - 1) * 5}%)</small>` : ''}</span>
            </div>
            <div class="d-stat-box">
              <span class="d-stat-label">🎯 โอกาสออกท่า</span>
              <span class="d-stat-val">${Math.round(sk.baseChance * 100)}%</span>
            </div>
            <div class="d-stat-box">
              <span class="d-stat-label">🌟 ระดับสกิล</span>
              <span class="d-stat-val">${isUnlocked ? `Lv.${sk.level} ${sk.level >= 5 ? '(MAX)' : ''}` : 'ยังไม่ปลด'}</span>
            </div>
          </div>

          <div class="detail-description-box">
            <h5>📖 คุณสมบัติและเอฟเฟกต์:</h5>
            <p>${sk.description}</p>
          </div>

          ${prereqNote}

          <!-- Upgrade & Unlock Actions -->
          <div class="detail-management-box">
            ${!isRowUnlocked ? `
              <div class="alert-box-warn">
                ⚠️ แถวธาตุ [${sk.element}] ยังถูกล็อกอยู่ — กรุณาใช้หินธาตุ 3 ชิ้นปลดล็อกแถวก่อน
              </div>
            ` : !isUnlocked ? `
              <div class="detail-action-card unlock-card">
                <div class="action-info">
                  <strong>ค่าใช้จ่ายในการปลดล็อก:</strong>
                  <div class="cost-tags-row">
                    <span>🪙 ${sk.unlockCost.gold} Gold</span>
                    ${sk.unlockCost.books > 0 ? `<span>📖 ${sk.unlockCost.books} คัมภีร์</span>` : ''}
                    ${renderSkillUnlockStoneTagHtml(sk, save, false)}
                    ${sk.unlockCost.crystals > 0 ? `<span>💎 ${sk.unlockCost.crystals} คริสตัล</span>` : ''}
                  </div>
                  ${!unlockStatus.canUnlock && unlockStatus.reason ? `
                    <div class="missing-text">${unlockStatus.reason}</div>
                  ` : ''}
                </div>
                <button class="btn btn-primary btn-do-unlock-skill" ${!unlockStatus.canUnlock ? 'disabled' : ''}>
                  🔓 ปลดล็อกสกิลนี้
                </button>
              </div>
            ` : `
              <div class="detail-action-card levelup-card">
                <div class="action-info">
                  <strong>ระดับปัจจุบัน: Lv.${sk.level} / 5</strong>
                  ${sk.level < 5 ? `
                    ${renderSkillLevelUpCostItemsHtml(sk, save, 'modal')}
                    ${!levelUpStatus.canLevelUp && levelUpStatus.reason ? `
                      <div class="missing-text">${levelUpStatus.reason}</div>
                    ` : ''}
                  ` : `
                    <div style="color:#ffd54f; font-size:0.85rem; font-weight:bold;">⭐ เลเวลสูงสุดแล้ว (+25% ดาเมจ Max Bonus)</div>
                  `}
                </div>
                ${sk.level < 5 ? `
                  <button class="btn btn-success btn-do-levelup-skill" ${!levelUpStatus.canLevelUp ? 'disabled' : ''}>
                    ⬆️ อัปเลเวลเป็น Lv.${sk.level + 1}
                  </button>
                ` : ''}
              </div>
            `}
          </div>

          <!-- Quick Equip Section (ซ่อนตามคำสั่ง Game Director เพื่อรวมศูนย์การจัดการสกิลที่หน้ารายละเอียดสัตว์เลี้ยง) -->
          ${isUnlocked && heroData ? `
            <div class="detail-equip-section" style="display: none !important;">
              <h5>🎯 สวมใส่ให้ [${heroMeta?.name || heroId}]:</h5>
              <div class="equip-slots-buttons-row">
                ${[0, 1, 2, 3].map(slotIdx => {
                  const isCurrentInSlot = heroData.customSkills[slotIdx] === sk.id;
                  return `
                    <button class="btn btn-sm ${isCurrentInSlot ? 'btn-success is-equipped-slot' : 'btn-outline'} btn-equip-to-slot" data-slot-idx="${slotIdx}">
                      ${isCurrentInSlot ? `✓ ช่องที่ ${slotIdx + 1}` : `ใส่ช่องที่ ${slotIdx + 1}`}
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;

  const closeDetail = () => {
    root.innerHTML = '';
  };

  root.querySelector('#btn-close-detail')?.addEventListener('click', closeDetail);
  root.querySelector('#detail-modal-backdrop')?.addEventListener('click', e => {
    if ((e.target as HTMLElement).id === 'detail-modal-backdrop') closeDetail();
  });

  // ปลดล็อกสกิลจากใน Modal
  root.querySelector('.btn-do-unlock-skill')?.addEventListener('click', () => {
    const res = skillBoardManager.unlockSkill(sk.id);
    if (res.success) {
      showToast(`✨ ปลดล็อกสกิล [${sk.name}] สำเร็จ! พร้อมสวมใส่แล้ว`, 'success');
      closeDetail();
      onBoardChanged(heroId);
    } else {
      showToast(`❌ ${res.error}`, 'error');
    }
  });

  // อัปเลเวลสกิลจากใน Modal
  root.querySelector('.btn-do-levelup-skill')?.addEventListener('click', () => {
    const res = skillBoardManager.levelUpSkill(sk.id);
    if (res.success) {
      showToast(`🎉 อัปเกรด [${sk.name}] เป็น Lv.${res.newLevel}! พลังเพิ่มขึ้นแล้ว`, 'gold');
      closeDetail();
      onBoardChanged(heroId);
    } else {
      showToast(`❌ ${res.error}`, 'error');
    }
  });

  // ติดตั้งลงช่อง 1-4 ทันทีจากใน Modal
  root.querySelectorAll('.btn-equip-to-slot').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetSlot = Number((btn as HTMLElement).dataset.slotIdx);
      const equipRes = skillBoardManager.equipSkillToSlot(heroId, targetSlot, sk.id);
      if (equipRes.success) {
        showToast(`✓ ติดตั้ง [${sk.name}] ลงในช่องที่ ${targetSlot + 1} เรียบร้อย!`, 'success');
        closeDetail();
        onBoardChanged(heroId);
      } else {
        showToast(`⚠️ ผิดกฎการติดตั้ง: ${equipRes.error}`, 'error');
      }
    });
  });
}

const BRANCH_LABEL_TH: Record<string, { icon: string; name: string }> = {
  martial: { icon: '🥊', name: 'ต่อสู้' },
  defense: { icon: '🛡️', name: 'ป้องกัน' },
  medical: { icon: '💚', name: 'รักษา' },
  trick: { icon: '🎭', name: 'กลยุทธ์' },
  catalyst: { icon: '⚡', name: 'เร่งพลัง' },
  secret: { icon: '🔮', name: 'วิชาลับ' },
};

function getPickerCategoryInfo(catKey: string): { icon: string; name: string; color: string } {
  const el = ELEMENT_MAP.get(catKey);
  if (el) {
    return { icon: el.icon || '✨', name: el.name || catKey, color: el.color || '#d97706' };
  }
  const br = BRANCH_LABEL_TH[catKey];
  if (br) {
    return { icon: br.icon, name: br.name, color: '#6b5744' };
  }
  return { icon: '📜', name: catKey, color: '#6b5744' };
}

/**
 * Modal สำหรับเลือกสกิลจากคลังใส่ช่อง (Slot Picker Modal — 2 คอลัมน์ เมนูธาตุซ้าย + รายการสกิลขวา)
 */
export function openSkillPickerModal(
  container: HTMLElement,
  heroId: string,
  targetSlotIdx: number,
  onBoardChanged: (heroId?: string) => void
) {
  const root = container.querySelector('#skill-picker-modal-root');
  if (!root) return;

  const save = saveManager.getData();
  const heroData = save.ownedHeroes[heroId];
  if (!heroData) return;

  const heroMeta = HERO_MAP.get(heroId);
  const heroElement = heroMeta?.element || '';
  const weakElementSet = new Set<string>(getWeakAgainstElementsForHero(heroId));

  // สกิลที่ปลดล็อกแล้วในบัญชีผู้เล่น
  const unlockedSkills = save.unlockedSkills
    .map(id => skillBoardManager.getSkill(id)!)
    .filter(Boolean);

  // จัดกลุ่มหมวดธาตุ/สายวิชาที่มีสกิลปลดล็อกแล้ว
  const getSkillCatKey = (sk: any): string => {
    if (sk.element && ELEMENT_MAP.has(sk.element)) return sk.element;
    return sk.branch || sk.element || 'other';
  };

  const countByCat = new Map<string, number>();
  for (const sk of unlockedSkills) {
    const key = getSkillCatKey(sk);
    countByCat.set(key, (countByCat.get(key) || 0) + 1);
  }

  // เรียงเมนูซ้าย: ธาตุตรงตัวละครขึ้นก่อน -> ธาตุปกติ -> สายไร้ธาตุ -> ธาตุแพ้ทาง (ล็อก) อยู่ท้ายสุด
  const catKeys = Array.from(countByCat.keys()).sort((a, b) => {
    const aWeak = weakElementSet.has(a) ? 1 : 0;
    const bWeak = weakElementSet.has(b) ? 1 : 0;
    if (aWeak !== bWeak) return aWeak - bWeak;
    if (a === heroElement && b !== heroElement) return -1;
    if (b === heroElement && a !== heroElement) return 1;
    const aIsEl = ELEMENT_MAP.has(a) ? 0 : 1;
    const bIsEl = ELEMENT_MAP.has(b) ? 0 : 1;
    if (aIsEl !== bIsEl) return aIsEl - bIsEl;
    return a.localeCompare(b);
  });

  let activeCategory = 'all';

  const closePicker = () => {
    root.innerHTML = '';
  };

  const renderSkillRowsHtml = (cat: string): string => {
    const filtered = (cat === 'all'
      ? unlockedSkills
      : unlockedSkills.filter(sk => getSkillCatKey(sk) === cat)
    ).slice().sort((a, b) => {
      const aRest = isSkillRestrictedForHero(heroId, a.id) ? 1 : 0;
      const bRest = isSkillRestrictedForHero(heroId, b.id) ? 1 : 0;
      if (aRest !== bRest) return aRest - bRest;
      const aCur = heroData.customSkills[targetSlotIdx] === a.id ? -2 : 0;
      const bCur = heroData.customSkills[targetSlotIdx] === b.id ? -2 : 0;
      if (aCur !== bCur) return aCur - bCur;
      const aMatch = a.element === heroElement ? -1 : 0;
      const bMatch = b.element === heroElement ? -1 : 0;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return (b.level || 1) - (a.level || 1);
    });

    if (filtered.length === 0) {
      return `
        <div class="picker-empty-state">
          <span>📜</span>
          <p>ยังไม่มีสกิลในหมวดนี้ที่ปลดล็อกแล้ว</p>
          <small>สามารถปลดล็อกสกิลเพิ่มได้จากหน้ากระดานสกิล</small>
        </div>
      `;
    }

    return filtered
      .map(sk => {
        const isCurrentSlot = heroData.customSkills[targetSlotIdx] === sk.id;
        const isEquippedInOtherSlot = heroData.customSkills.includes(sk.id) && !isCurrentSlot;
        const isWeakBlocked = isSkillWeakAgainstHero(heroId, sk.id);
        const isHighTierBlocked = !isWeakBlocked && isOffElementHighTierBlockedForHero(heroId, sk.id);
        const restrictReason = getSkillElementRestrictionReason(heroId, sk.id);
        const isElementBlocked = Boolean(restrictReason);
        const catInfo = getPickerCategoryInfo(getSkillCatKey(sk));
        const elemColor = catInfo.color;
        const skillEmoji = renderSkillIconHtml(sk);
        const isSameElement = Boolean(heroElement && sk.element === heroElement);

        return `
          <div class="picker-skill-row ${isEquippedInOtherSlot || isElementBlocked ? 'disabled' : ''} ${isElementBlocked ? 'is-weak-element' : ''} ${isCurrentSlot ? 'current-slot' : ''}" data-skill-id="${sk.id}">
            <div class="picker-skill-avatar tier-${sk.tier}" style="border-color: ${elemColor};" title="${sk.name} (${sk.tier})">
              <span class="p-sk-icon">${skillEmoji}</span>
              <span class="p-sk-tier-badge tier-${sk.tier}">${sk.tier}</span>
            </div>

            <div class="p-sk-info">
              <div class="p-sk-title">
                <strong class="p-sk-name">${sk.name}</strong>
                <span class="p-sk-elem-tag" style="color:${elemColor}; border-color:${elemColor}55;">
                  ${catInfo.icon} ${catInfo.name}
                </span>
                <span class="p-sk-level-tag">Lv.${sk.level}</span>
                ${isSameElement ? '<span class="p-sk-same-tag">⭐ ตรงธาตุ</span>' : ''}
                ${isWeakBlocked ? '<span class="p-sk-weak-tag">🚫 ธาตุแพ้ทาง</span>' : ''}
                ${isHighTierBlocked ? `<span class="p-sk-weak-tag">🔒 เฉพาะธาตุ${catInfo.name}</span>` : ''}
              </div>
              <div class="p-sk-desc">${sk.description}</div>
            </div>

            <div class="p-sk-action">
              ${isCurrentSlot && !isElementBlocked ? `
                <span class="slot-status-badge equipped" title="ติดตั้งอยู่ในช่องที่ ${targetSlotIdx + 1} แล้ว">✓ ใส่อยู่</span>
              ` : isWeakBlocked ? `
                <span class="slot-status-badge is-weak-blocked" title="${restrictReason}">🚫 แพ้ทาง</span>
              ` : isHighTierBlocked ? `
                <span class="slot-status-badge is-weak-blocked" title="${restrictReason}">🔒 เฉพาะธาตุ</span>
              ` : isEquippedInOtherSlot ? `
                <span class="slot-status-badge in-other" title="สกิลนี้ถูกสวมใส่ในช่องอื่นแล้ว">🔒 ช่องอื่น</span>
              ` : `
                <button type="button" class="btn-equip-action btn-choose-skill" data-skill-id="${sk.id}" title="ติดตั้ง [${sk.name}] ลงช่องที่ ${targetSlotIdx + 1}">
                  ติดตั้ง
                </button>
              `}
            </div>
          </div>
        `;
      })
      .join('');
  };

  const renderSidebarHtml = (): string => {
    const equippableCount = unlockedSkills.filter(sk => !isSkillRestrictedForHero(heroId, sk.id)).length;
    const allItem = `
      <button type="button" class="picker-cat-btn${activeCategory === 'all' ? ' active' : ''}" data-picker-cat="all">
        <span class="picker-cat-left"><span class="picker-cat-ico">✨</span><span class="picker-cat-name">ทั้งหมด</span></span>
        <span class="picker-cat-cnt">${equippableCount}</span>
      </button>
    `;

    const catItems = catKeys
      .map(key => {
        const info = getPickerCategoryInfo(key);
        const cnt = countByCat.get(key) || 0;
        const isHeroEl = key === heroElement;
        const isWeakEl = weakElementSet.has(key);
        return `
          <button
            type="button"
            class="picker-cat-btn${activeCategory === key ? ' active' : ''}${isHeroEl ? ' is-hero-elem' : ''}${isWeakEl ? ' is-weak-elem' : ''}"
            data-picker-cat="${key}"
            title="${isWeakEl ? `ธาตุแพ้ทางของ ${heroMeta?.name || 'ตัวละครนี้'} (ไม่สามารถสวมใส่ได้)` : info.name}"
          >
            <span class="picker-cat-left">
              <span class="picker-cat-ico">${info.icon}</span>
              <span class="picker-cat-name">${info.name}${isHeroEl ? ' ★' : isWeakEl ? ' 🚫' : ''}</span>
            </span>
            <span class="picker-cat-cnt">${isWeakEl ? 'ล็อก' : cnt}</span>
          </button>
        `;
      })
      .join('');

    return allItem + catItems;
  };

  root.innerHTML = `
    <div class="modal-backdrop" id="picker-backdrop">
      <div class="skill-picker-modal skill-picker-modal-wide">
        <div class="modal-header picker-compact-header">
          <div class="picker-head-title">
            <h3>📜 เลือกสกิลสำหรับช่องที่ ${targetSlotIdx + 1}</h3>
            <span class="picker-head-sub">ปลดล็อกแล้ว ${unlockedSkills.length} สกิล${heroMeta ? ` • ${heroMeta.name}` : ''}</span>
          </div>
          <div class="picker-head-actions">
            ${heroData.customSkills[targetSlotIdx] ? `
              <button type="button" class="btn btn-xs btn-outline btn-unequip-slot" title="ถอดสกิลออกจากช่องที่ ${targetSlotIdx + 1}">
                🗑️ ถอดสกิล
              </button>
            ` : ''}
            <button type="button" class="modal-close-btn" id="btn-close-picker" aria-label="ปิดหน้าต่าง">✕</button>
          </div>
        </div>

        <div class="picker-split-body">
          <aside class="picker-elem-sidebar" id="picker-elem-sidebar" aria-label="กรองสกิลตามธาตุ">
            ${renderSidebarHtml()}
          </aside>
          <div class="picker-skills-pane">
            <div class="picker-skills-list" id="picker-skills-list">
              ${renderSkillRowsHtml(activeCategory)}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const bindChooseSkillEvents = () => {
    root.querySelectorAll('.btn-choose-skill').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosenSkillId = (btn as HTMLElement).dataset.skillId;
        if (!chosenSkillId) return;

        const equipRes = skillBoardManager.equipSkillToSlot(heroId, targetSlotIdx, chosenSkillId);
        if (equipRes.success) {
          const sk = skillBoardManager.getSkill(chosenSkillId);
          showToast(`✓ ติดตั้ง [${sk?.name || chosenSkillId}] ในช่องที่ ${targetSlotIdx + 1} แล้ว`, 'success');
          closePicker();
          onBoardChanged(heroId);
        } else {
          showToast(`⚠️ ผิดกฎการติดตั้ง: ${equipRes.error}`, 'error');
        }
      });
    });
  };

  const bindCategoryEvents = () => {
    root.querySelectorAll<HTMLButtonElement>('[data-picker-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextCat = btn.dataset.pickerCat || 'all';
        if (nextCat === activeCategory) return;
        activeCategory = nextCat;

        const sidebarEl = root.querySelector<HTMLElement>('#picker-elem-sidebar');
        const listEl = root.querySelector<HTMLElement>('#picker-skills-list');
        const savedSidebarScroll = sidebarEl?.scrollTop || 0;

        if (sidebarEl) {
          sidebarEl.innerHTML = renderSidebarHtml();
          sidebarEl.scrollTop = savedSidebarScroll;
          bindCategoryEvents();
        }
        if (listEl) {
          listEl.innerHTML = renderSkillRowsHtml(activeCategory);
          listEl.scrollTop = 0;
          bindChooseSkillEvents();
        }
      });
    });
  };

  root.querySelector('#btn-close-picker')?.addEventListener('click', closePicker);
  root.querySelector('#picker-backdrop')?.addEventListener('click', e => {
    if ((e.target as HTMLElement).id === 'picker-backdrop') closePicker();
  });

  // ถอดสกิลออกจากช่องนี้
  root.querySelector('.btn-unequip-slot')?.addEventListener('click', () => {
    const unequipRes = skillBoardManager.equipSkillToSlot(heroId, targetSlotIdx, '');
    if (unequipRes.success) {
      showToast(`🗑️ ถอดสกิลออกจากช่องที่ ${targetSlotIdx + 1} เรียบร้อยแล้ว`, 'info');
      closePicker();
      onBoardChanged(heroId);
    } else {
      showToast(`❌ ${unequipRes.error}`, 'error');
    }
  });

  bindCategoryEvents();
  bindChooseSkillEvents();
}
