/**
 * Heroes & Progression View (Phase 2 - Task 2.1 & 2.4 - Extended Roster System)
 * หน้าคลังสัตว์เลี้ยงและการพัฒนา:
 * - ตัวกรองตามธาตุ (11 ธาตุ), แร็งค์ (SS/S/A/B), สายบทบาท (5 Roles), สถานะด่วน (ในทีม/พร้อมอัปเวล/พร้อมอัปดาว/สกิลว่าง)
 * - การจัดเรียง (ตามเลเวล, แร็งค์, ดาว, พลังรบ BP, ธาตุ, ATK, HP, SPD, ชื่อ) ทั้งแบบมากไปน้อยและน้อยไปมาก
 * - ระบบตรึงตัวหลัก/ตัวสำรองไว้บนสุด (Pin Active Team)
 * - ช่องค้นหาแบบ Real-time ค้นหาตามชื่อ, สายวิชา, ธาตุ
 * - อัปเลเวล (Food + Gold), อัปดาว (Shards), และจัดทีม 1v1
 */

import {
  saveManager,
  getLevelUpCost,
  getCumulativeLevelUpCost,
  getHeroExpToNextLevel,
  getHeroMaxLevel,
  STAR_UPGRADE_COSTS,
  MAX_HERO_LEVEL,
  MAX_HERO_STARS,
  type PlayerSaveData,
  type OwnedHeroData,
} from '../engine/save_manager';
import { idleManager } from '../engine/idle_manager';
import { computeHeroStats, getAllHeroes, getAllElements, ELEMENT_STATUS_RESIST_MAP } from '../engine/combat';
import { skillBoardManager, autoEquipHeroSkills } from '../engine/skill_board_manager';
import { getSkillEmoji, renderSkillIconHtml, getSkillBranchInfo, openSkillPickerModal } from './skill_board_view';
import { showToast } from './toast';
import { syncHeaderCurrenciesInDom } from './header';
import heroesData from '../data/heroes.json';
import signatureDescriptions from '../data/signature_descriptions.json';
import { getAnimalLore } from '../data/animal_lore';
import { getPetSpriteSet, type PetSpritePose } from './pet_sprites';
import { getSizeInfo, type AnimalSize } from '../engine/pet_size';
import { ALL_ANIMAL_TRIBES, getTribeInfo, type AnimalTribe } from '../engine/pet_tribe';
import { renderNatureBadgeHtml } from '../engine/pet_nature';
import { getBattleItemDef, renderBattleItemIconHtml } from '../engine/battle_items';
import { openHeroHeldItemPickerModal, openTeamHeldItemsManagerModal } from './battle_item_modal';
import { openTribeGuideModal } from './tribe_guide_modal';
import {
  equipmentManager,
  computeHeroEquippedAccessoryStats,
  getAccessoryTotalStats,
  renderAccessoryIconHtml,
  getMaxEnchantSlots,
  ELEMENTAL_THAI_NAMES,
  type AccessorySlot,
  type AccessoryItem,
  type AccessoryStats,
  type AccessoryNumericStatKey,
  ACCESSORY_SETS,
} from '../engine/equipment_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { openWorkshopModal } from './workshop_modal';

const HERO_MAP = new Map(getAllHeroes().map(h => [h.id, h]));
const ELEMENT_MAP = new Map(getAllElements().map(e => [e.id, e]));
const SIG_DESC_MAP: Record<string, string> = signatureDescriptions as Record<string, string>;

/**
 * แปลงรายละเอียดท่าไม้ตาย Signature Ultimate ให้เป็นคำอธิบายภาษาไทยที่ถูกต้อง สมบูรณ์ และเข้าใจง่าย
 */
export function formatHeroSignatureDescription(hero: any): string {
  if (!hero) return 'ปลดปล่อยพลังสัตว์ป่าขั้นสูงสุด โจมตีสร้างความเสียหายอย่างรุนแรงและแสดงพลังประจำธาตุ';
  
  const descFromMap = SIG_DESC_MAP[hero.id] || SIG_DESC_MAP[hero.name];
  const sigCfg = (heroesData as any).signatureByClass?.[hero.rarity];
  const sigDmgMult = hero.customSigMult ?? sigCfg?.damageMult ?? (hero.rarity === 'SS' ? 4.5 : hero.rarity === 'S' ? 3.6 : hero.rarity === 'A' ? 2.8 : 2.0);

  if (descFromMap) {
    if (sigDmgMult <= 0 || descFromMap.includes('ตี') || descFromMap.includes('ดาเมจ') || descFromMap.includes('×') || descFromMap.includes('เท่า') || descFromMap.includes('เพลิงเผาศัตรู')) {
      return descFromMap;
    }
    return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · ${descFromMap}`;
  }

  const ef = hero.signatureEffect;
  if (typeof ef === 'string') return ef;
  if (!ef || typeof ef !== 'object') {
    return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า ปลดปล่อยพลังประจำธาตุ`;
  }

  const dur = ef.duration || 2;
  const chance = ef.chance ? Math.round(ef.chance * 100) : (sigCfg ? Math.round(sigCfg.effectChance * 100) : 25);
  
  switch (ef.type) {
    case 'burn': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · โอกาส ${chance}% ติดเผาไหม้ (${dur} เทิร์น)`;
    case 'poison': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · โอกาส ${chance}% ติดพิษ (${dur} เทิร์น)`;
    case 'bleed': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · โอกาส ${chance}% ติดเลือดไหล (${dur} เทิร์น)`;
    case 'stun': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · โอกาส ${chance}% ติดสตัน (${dur} เทิร์น)`;
    case 'freeze': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · โอกาส ${chance}% แช่แข็ง (${dur} เทิร์น)`;
    case 'root': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · โอกาส ${chance}% ติดตรึง (${dur} เทิร์น)`;
    case 'blind': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · โอกาส ${chance}% ติดตาบอด (${dur} เทิร์น)`;
    case 'confusion': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · โอกาส ${chance}% ติดสับสน (${dur} เทิร์น)`;
    case 'slow': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · โอกาส ${chance}% ติดสโลว์ (${dur} เทิร์น)`;
    case 'buff_spd': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · โอกาส ${chance}% บัฟ SPD +${Math.round((ef.value || 0.15) * 100)}% (${dur} เทิร์น)`;
    case 'buff_def': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · บัฟ DEF +${Math.round((ef.value || 0.2) * 100)}% (${dur} เทิร์น)`;
    case 'buff_atk': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · บัฟ ATK +${Math.round((ef.value || 0.2) * 100)}% (${dur} เทิร์น)`;
    case 'shield': return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า · มอบเกราะ ${Math.round((ef.value || ef.shield || 0.15) * 100)}% Max HP (${dur} เทิร์น)`;
    default: return `โจมตีสร้างความเสียหาย ${sigDmgMult} เท่า ปลดปล่อยพลังประจำธาตุ`;
  }
}

export type SortCriteria = 'level' | 'rank' | 'stars' | 'bp' | 'element' | 'atk' | 'hp' | 'spd' | 'name';
export type SortDirection = 'desc' | 'asc';
export type StatusFilter = 'all' | 'in_team' | 'can_level' | 'can_star' | 'empty_skills';

export interface RosterFilterState {
  search: string;
  sortBy: SortCriteria;
  sortOrder: SortDirection;
  element: string; // 'all' หรือ id ของธาตุ (earth, fire, water, etc.)
  rarity: string;  // 'all' | 'SS' | 'S' | 'A' | 'B'
  role: string;    // 'all' | 'Striker' | 'Tank' | 'Assassin' | 'Supporter' | 'Controller'
  size: 'all' | AnimalSize; // 'all' | 'S' | 'M' | 'L'
  tribe: 'all' | AnimalTribe; // 'all' | 7 tribes
  status: StatusFilter;
  pinActiveTeam: boolean;
}

// ============================================================================
// MMORPG Pet View State Architecture (Phase 1)
// ============================================================================
export type PetViewMode = 'collection' | 'detail';
export type PetDetailTab = 'overview' | 'status' | 'skills' | 'growth' | 'lore' | 'equipment';

export interface PetViewState {
  viewMode: PetViewMode;
  selectedHeroId: string | null;
  activeTab: PetDetailTab;
  selectedEquipmentSlot: AccessorySlot;
  isEquipmentDetailModalOpen: boolean;
  savedScrollTop: number;
  isFilterPanelOpen: boolean;
}

const petViewState: PetViewState = {
  viewMode: 'collection',
  selectedHeroId: null,
  activeTab: 'overview',
  selectedEquipmentSlot: 'bracelet',
  isEquipmentDetailModalOpen: false,
  savedScrollTop: 0,
  isFilterPanelOpen: false,
};

export function getPetViewState(): Readonly<PetViewState> {
  return petViewState;
}

export function setRosterFilterOpen(open: boolean) {
  petViewState.isFilterPanelOpen = open;
}

export function isRosterFilterOpen(): boolean {
  return petViewState.isFilterPanelOpen;
}

export function setPetViewMode(mode: PetViewMode, heroId?: string | null) {
  petViewState.viewMode = mode;
  petViewState.isEquipmentDetailModalOpen = false;
  if (heroId !== undefined) {
    petViewState.selectedHeroId = heroId;
  }
}

export function setPetDetailTab(tab: PetDetailTab) {
  petViewState.activeTab = tab;
  petViewState.isEquipmentDetailModalOpen = false;
}

export function savePetCollectionScroll(scrollTop: number) {
  petViewState.savedScrollTop = scrollTop;
}

export function resetPetViewState() {
  petViewState.viewMode = 'collection';
  petViewState.selectedHeroId = null;
  petViewState.activeTab = 'overview';
  petViewState.selectedEquipmentSlot = 'bracelet';
  petViewState.savedScrollTop = 0;
  petViewState.isFilterPanelOpen = false;
}

let activeDetailKeyHandler: ((e: KeyboardEvent) => void) | null = null;

// จดจำสถานะตัวกรองและการจัดเรียงตลอดทั้งเซสชัน เพื่อไม่ให้ตัวเลือกเด้งรีเซ็ตเวลาอัปเวลหรือเปลี่ยนทีม
const filterState: RosterFilterState = {
  search: '',
  sortBy: 'level',
  sortOrder: 'desc',
  element: 'all',
  rarity: 'all',
  role: 'all',
  size: 'all',
  tribe: 'all',
  status: 'all',
  pinActiveTeam: true,
};

const RARITY_ORDER: Record<string, number> = {
  SS: 4,
  S: 3,
  A: 2,
  B: 1,
};

const ELEMENT_ORDER: Record<string, number> = {
  fire: 1,
  water: 2,
  wind: 3,
  earth: 4,
  lightning: 5,
  ice: 6,
  plant: 7,
  poison: 8,
  dark: 9,
  light: 10,
  psychic: 11,
  metal: 12,
};

/** คำนวณพลังรบรวม (Battle Power - BP) */
export function computeHeroBattlePower(stats: ReturnType<typeof computeHeroStats>): number {
  return Math.round(
    (stats.maxHp * 0.25) +
    (stats.atk * 2.0) +
    (stats.def * 1.5) +
    (stats.spd * 1.2) +
    (stats.cri * 2.5) +
    (stats.block * 2.5)
  );
}

/** คัดกรองและจัดเรียงรายชื่อฮีโร่ตามเงื่อนไข */
function getFilteredAndSortedHeroes(
  ownedHeroes: OwnedHeroData[],
  save: PlayerSaveData,
  mainId: string,
  backupId: string
): OwnedHeroData[] {
  const query = filterState.search.trim().toLowerCase();

  // 1. กรอง (Filter)
  const filtered = ownedHeroes.filter(hData => {
    const meta = HERO_MAP.get(hData.heroId);
    if (!meta) return false;
    const el = ELEMENT_MAP.get(meta.element);
    const tribeInfo = getTribeInfo((meta as any).tribe);

    // ค้นหาตามข้อความ
    if (query) {
      const matchName = meta.name.toLowerCase().includes(query);
      const matchId = meta.id.toLowerCase().includes(query);
      const matchRole = meta.role.toLowerCase().includes(query);
      const matchArchetype = meta.archetype.toLowerCase().includes(query);
      const matchElem = el ? el.name.toLowerCase().includes(query) : false;
      const matchSig = meta.signatureName.toLowerCase().includes(query);
      const matchTribe =
        tribeInfo.name.toLowerCase().includes(query) ||
        tribeInfo.shortName.toLowerCase().includes(query) ||
        tribeInfo.tribe.includes(query);
      if (!matchName && !matchId && !matchRole && !matchArchetype && !matchElem && !matchSig && !matchTribe) {
        return false;
      }
    }

    // กรองตามธาตุ
    if (filterState.element !== 'all' && meta.element !== filterState.element) {
      return false;
    }

    // กรองตามแร็งค์
    if (filterState.rarity !== 'all' && meta.rarity !== filterState.rarity) {
      return false;
    }

    // กรองตามสายบทบาท
    if (filterState.role !== 'all' && meta.role !== filterState.role) {
      return false;
    }

    // กรองตามขนาดสัตว์เลี้ยง (S, M, L)
    if (filterState.size !== 'all' && (meta as any).size !== filterState.size) {
      return false;
    }

    // กรองตามเผ่าสัตว์เลี้ยง (7 เผ่า)
    if (filterState.tribe !== 'all' && tribeInfo.tribe !== filterState.tribe) {
      return false;
    }

    // กรองตามสถานะความพร้อม
    if (filterState.status === 'in_team') {
      if (hData.heroId !== mainId && hData.heroId !== backupId) return false;
    } else if (filterState.status === 'can_level') {
      if (hData.level >= getHeroMaxLevel(hData.rebirthCount || 0, hData.stars || 1)) return false;
      const cost = getLevelUpCost(hData.level);
      if (save.inventory.food < cost.food || save.inventory.gold < cost.gold) return false;
    } else if (filterState.status === 'can_star') {
      if (hData.stars >= MAX_HERO_STARS) return false;
      const nextStar = hData.stars + 1;
      const cost = STAR_UPGRADE_COSTS[nextStar] || 50;
      const currentShards = save.inventory.shards[hData.heroId] || 0;
      if (currentShards < cost) return false;
    } else if (filterState.status === 'empty_skills') {
      if (hData.customSkills.filter(Boolean).length >= 4) return false;
    }

    return true;
  });

  // 2. จัดเรียง (Sort)
  const isAsc = filterState.sortOrder === 'asc';

  return filtered.sort((a, b) => {
    // หากเปิดตัวเลือกตรึงทีม ให้ตัวหลักและตัวสำรองขึ้นก่อนเสมอ
    if (filterState.pinActiveTeam) {
      const aTeamScore = a.heroId === mainId ? -2 : a.heroId === backupId ? -1 : 0;
      const bTeamScore = b.heroId === mainId ? -2 : b.heroId === backupId ? -1 : 0;
      if (aTeamScore !== bTeamScore) {
        return aTeamScore - bTeamScore;
      }
    }

    const aMeta = HERO_MAP.get(a.heroId)!;
    const bMeta = HERO_MAP.get(b.heroId)!;
    const aAccStats = computeHeroEquippedAccessoryStats(a.heroId, save);
    const bAccStats = computeHeroEquippedAccessoryStats(b.heroId, save);
    const aStats = computeHeroStats(a.heroId, a.level, a.stars, true, aAccStats, a.rebirthCount || 0);
    const bStats = computeHeroStats(b.heroId, b.level, b.stars, true, bAccStats, b.rebirthCount || 0);

    let cmp = 0;
    switch (filterState.sortBy) {
      case 'level':
        cmp = a.level - b.level;
        break;
      case 'rank': {
        const aRank = RARITY_ORDER[aMeta.rarity] || 0;
        const bRank = RARITY_ORDER[bMeta.rarity] || 0;
        cmp = aRank - bRank;
        break;
      }
      case 'stars':
        cmp = a.stars - b.stars;
        break;
      case 'bp': {
        const aBp = computeHeroBattlePower(aStats);
        const bBp = computeHeroBattlePower(bStats);
        cmp = aBp - bBp;
        break;
      }
      case 'element': {
        const aElemOrder = ELEMENT_ORDER[aMeta.element] || 99;
        const bElemOrder = ELEMENT_ORDER[bMeta.element] || 99;
        cmp = aElemOrder - bElemOrder;
        break;
      }
      case 'atk':
        cmp = aStats.atk - bStats.atk;
        break;
      case 'hp':
        cmp = aStats.maxHp - bStats.maxHp;
        break;
      case 'spd':
        cmp = aStats.spd - bStats.spd;
        break;
      case 'name':
        cmp = aMeta.name.localeCompare(bMeta.name, 'th');
        break;
    }

    // กลับทิศทางตาม Asc / Desc (ยกเว้นกรณีเสมอ)
    if (cmp !== 0) {
      return isAsc ? cmp : -cmp;
    }

    // กรณีค่าเท่ากัน ใช้ BP มากกว่า -> ชื่อตัวอักษร เป็นตัวตัดสิน
    const aBp = computeHeroBattlePower(aStats);
    const bBp = computeHeroBattlePower(bStats);
    if (bBp !== aBp) return bBp - aBp;
    return aMeta.name.localeCompare(bMeta.name, 'th');
  });
}

export function renderHeroesViewHtml(): string {
  const save = saveManager.getData();
  const ownedHeroesList = Object.values(save.ownedHeroes);
  const mainId = save.activeTeam1v1.mainHeroId;
  const backupId = save.activeTeam1v1.backupHeroId;

  // ตรวจสอบความถูกต้องของ selectedHeroId หากไม่มีในคลัง ให้ fallback กลับมา Collection
  if (petViewState.viewMode === 'detail') {
    if (!petViewState.selectedHeroId || !save.ownedHeroes[petViewState.selectedHeroId]) {
      petViewState.viewMode = 'collection';
      petViewState.selectedHeroId = null;
    }
  }

  return renderPetCollectionViewHtml(ownedHeroesList, save, mainId, backupId);
}

/** เรนเดอร์หน้าคลังสัตว์เลี้ยงแบบ Master-Detail (เมนูไอคอนด้านซ้าย + รายละเอียดด้านขวา) */
function renderPetCollectionViewHtml(
  ownedHeroesList: OwnedHeroData[],
  save: PlayerSaveData,
  mainId: string,
  backupId: string
): string {
  const allElements = getAllElements();

  // นับจำนวนสัตว์เลี้ยงในแต่ละธาตุของผู้เล่น
  const elementCounts: Record<string, number> = {};
  for (const h of ownedHeroesList) {
    const meta = HERO_MAP.get(h.heroId);
    if (meta) {
      elementCounts[meta.element] = (elementCounts[meta.element] || 0) + 1;
    }
  }

  const filteredList = getFilteredAndSortedHeroes(ownedHeroesList, save, mainId, backupId);
  const selectedId =
    petViewState.selectedHeroId && save.ownedHeroes[petViewState.selectedHeroId]
      ? petViewState.selectedHeroId
      : filteredList[0]?.heroId || (save.ownedHeroes[mainId] ? mainId : ownedHeroesList[0]?.heroId) || null;
  if (selectedId && petViewState.selectedHeroId !== selectedId) {
    petViewState.selectedHeroId = selectedId;
  }

  return `
    <div class="heroes-view-container pet-master-detail-mode">
      <!-- Hero Collection Header & Roster Controls -->
      <div class="roster-toolbar-box">
        <div class="roster-header-row">
          <div>
            <h3>🐾 คลังสัตว์เลี้ยง (${ownedHeroesList.length} / ${HERO_MAP.size} ตัว)</h3>
          </div>
          <div class="roster-quick-actions">
            <button
              type="button"
              class="btn btn-xs ${petViewState.isFilterPanelOpen ? 'btn-gold' : 'btn-outline'} btn-toggle-roster-filter"
              id="btn-toggle-roster-filter"
              aria-expanded="${petViewState.isFilterPanelOpen ? 'true' : 'false'}"
              title="เปิดหรือซ่อนช่องค้นหาและตัวกรองสัตว์เลี้ยง"
            >
              ${petViewState.isFilterPanelOpen ? '🔍 ซ่อนค้นหา ▲' : '🔍 ค้นหา / ตัวกรอง ▼'}
            </button>
            <button class="btn btn-xs btn-gold" id="btn-open-tribe-guide" title="เปิดคู่มือแนะนำ 7 เผ่า, พ้องเผ่าพันธุ์ และออปชั่นรองเครื่องประดับ">
              📘 คู่มือ 7 เผ่า
            </button>
            <button class="btn btn-xs btn-outline" id="btn-roster-reset-all" title="ล้างการค้นหาและคืนค่าตัวกรองเริ่มต้น">
              🔄 รีเซ็ตตัวกรอง
            </button>
          </div>
        </div>

        <!-- Filter & Sort Panel (ซ่อนเป็นค่าเริ่มต้นเมื่อเข้าเมนู เพื่อประหยัดพื้นที่หน้าจอ) -->
        <div class="roster-controls-panel ${petViewState.isFilterPanelOpen ? '' : 'is-collapsed'}" id="roster-controls-panel">
          <!-- Row 1: Search, Sort By, Sort Order, Pin Active Team -->
          <div class="roster-controls-top-row">
            <div class="roster-search-wrapper">
              <span class="search-icon">🔍</span>
              <input
                type="text"
                id="roster-search-input"
                class="roster-search-input"
                placeholder="ค้นหาชื่อสัตว์เลี้ยง, ธาตุ, สายวิชา..."
                value="${filterState.search}"
                autocomplete="off"
              />
              ${filterState.search ? `<button class="search-clear-btn" id="btn-search-clear" title="ล้างข้อความค้นหา">✕</button>` : ''}
            </div>

            <div class="roster-sort-group">
              <span class="sort-lbl">จัดเรียง:</span>
              <select id="roster-sort-by" class="roster-select" title="เลือกเกณฑ์การจัดเรียง">
                <option value="level" ${filterState.sortBy === 'level' ? 'selected' : ''}>เลเวล (Level)</option>
                <option value="rank" ${filterState.sortBy === 'rank' ? 'selected' : ''}>แร็งค์ / ความหายาก (Rank)</option>
                <option value="stars" ${filterState.sortBy === 'stars' ? 'selected' : ''}>ระดับดาว (Stars ★)</option>
                <option value="bp" ${filterState.sortBy === 'bp' ? 'selected' : ''}>พลังรบรวม (Battle Power - BP)</option>
                <option value="element" ${filterState.sortBy === 'element' ? 'selected' : ''}>ธาตุ (Element)</option>
                <option value="atk" ${filterState.sortBy === 'atk' ? 'selected' : ''}>พลังโจมตี (ATK)</option>
                <option value="hp" ${filterState.sortBy === 'hp' ? 'selected' : ''}>พลังชีวิต (HP)</option>
                <option value="spd" ${filterState.sortBy === 'spd' ? 'selected' : ''}>ความเร็ว (SPD)</option>
                <option value="name" ${filterState.sortBy === 'name' ? 'selected' : ''}>ชื่อสัตว์เลี้ยง (Name ก-ฮ)</option>
              </select>

              <button id="btn-sort-order-toggle" class="btn-sort-order" title="คลิกเพื่อสลับทิศทางการจัดเรียง">
                ${filterState.sortOrder === 'desc' ? '⬇️ มากไปน้อย' : '⬆️ น้อยไปมาก'}
              </button>

              <label class="pin-team-toggle-lbl" title="ตรึงฮีโร่ตัวหลักและตัวสำรองไว้บนสุดเสมอ เพื่อให้หาง่าย">
                <input type="checkbox" id="roster-pin-team-chk" ${filterState.pinActiveTeam ? 'checked' : ''} />
                <span>📌 นำทีมขึ้นก่อน</span>
              </label>
            </div>
          </div>

          <!-- Row 2: Element Filter Chips -->
          <div class="roster-elem-chips-container">
            <span class="chips-lbl">ธาตุ:</span>
            <div class="roster-elements-chips-bar custom-scrollbar">
              <button class="roster-elem-chip ${filterState.element === 'all' ? 'active' : ''}" data-elem="all">
                🌟 ทั้งหมด <span class="chip-count">(${ownedHeroesList.length})</span>
              </button>
              ${allElements.map(el => {
                const count = elementCounts[el.id] || 0;
                const isActive = filterState.element === el.id;
                return `
                  <button
                    class="roster-elem-chip ${isActive ? 'active' : ''} ${count === 0 ? 'zero-count' : ''}"
                    data-elem="${el.id}"
                    style="${isActive ? `background:${el.color}; border-color:${el.color}; color:#fff;` : ''}"
                    title="${el.name} (มีในคลัง ${count} ตัว)"
                  >
                    <span>${el.icon}</span> <span>${el.name}</span> <span class="chip-count">(${count})</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Row 3: Secondary Filters (Rarity, Role, Quick Status, Summary) -->
          <div class="roster-secondary-filters-row">
            <div class="filter-dropdown-item">
              <span class="f-lbl">แร็งค์:</span>
              <select id="roster-filter-rarity" class="roster-select-sm">
                <option value="all" ${filterState.rarity === 'all' ? 'selected' : ''}>ทั้งหมด</option>
                <option value="SS" ${filterState.rarity === 'SS' ? 'selected' : ''}>แร็งค์ SS</option>
                <option value="S" ${filterState.rarity === 'S' ? 'selected' : ''}>แร็งค์ S</option>
                <option value="A" ${filterState.rarity === 'A' ? 'selected' : ''}>แร็งค์ A</option>
                <option value="B" ${filterState.rarity === 'B' ? 'selected' : ''}>แร็งค์ B</option>
              </select>
            </div>

            <div class="filter-dropdown-item">
              <span class="f-lbl">สายบทบาท:</span>
              <select id="roster-filter-role" class="roster-select-sm">
                <option value="all" ${filterState.role === 'all' ? 'selected' : ''}>ทั้งหมด</option>
                <option value="Striker" ${filterState.role === 'Striker' ? 'selected' : ''}>⚔️ Striker (จู่โจม)</option>
                <option value="Assassin" ${filterState.role === 'Assassin' ? 'selected' : ''}>🗡️ Assassin (สังหาร)</option>
                <option value="Tank" ${filterState.role === 'Tank' ? 'selected' : ''}>🛡️ Tank (ป้องกัน)</option>
                <option value="Supporter" ${filterState.role === 'Supporter' ? 'selected' : ''}>💖 Supporter (สนับสนุน)</option>
                <option value="Controller" ${filterState.role === 'Controller' ? 'selected' : ''}>💫 Controller (ควบคุม)</option>
              </select>
            </div>

            <div class="filter-dropdown-item">
              <span class="f-lbl">ขนาดสัตว์:</span>
              <select id="roster-filter-size" class="roster-select-sm">
                <option value="all" ${filterState.size === 'all' ? 'selected' : ''}>ทั้งหมด (ทุกขนาด)</option>
                <option value="S" ${filterState.size === 'S' ? 'selected' : ''}>🔹 เล็ก (S)</option>
                <option value="M" ${filterState.size === 'M' ? 'selected' : ''}>🔸 กลาง (M)</option>
                <option value="L" ${filterState.size === 'L' ? 'selected' : ''}>🔺 ใหญ่ (L)</option>
              </select>
            </div>

            <div class="filter-dropdown-item">
              <span class="f-lbl">เผ่าพันธุ์:</span>
              <select id="roster-filter-tribe" class="roster-select-sm">
                <option value="all" ${filterState.tribe === 'all' ? 'selected' : ''}>🐾 ทุกเผ่า (7 เผ่า)</option>
                ${ALL_ANIMAL_TRIBES.map(t => {
                  const ti = getTribeInfo(t);
                  return `<option value="${t}" ${filterState.tribe === t ? 'selected' : ''}>${ti.icon} ${ti.label}</option>`;
                }).join('')}
              </select>
            </div>

            <div class="filter-dropdown-item">
              <span class="f-lbl">สถานะด่วน:</span>
              <select id="roster-filter-status" class="roster-select-sm">
                <option value="all" ${filterState.status === 'all' ? 'selected' : ''}>ทั้งหมด</option>
                <option value="in_team" ${filterState.status === 'in_team' ? 'selected' : ''}>⚔️ อยู่ในทีม (หลัก/สำรอง)</option>
                <option value="can_level" ${filterState.status === 'can_level' ? 'selected' : ''}>🍖 พร้อมอัปเลเวล</option>
                <option value="can_star" ${filterState.status === 'can_star' ? 'selected' : ''}>⭐ พร้อมอัปดาว</option>
                <option value="empty_skills" ${filterState.status === 'empty_skills' ? 'selected' : ''}>🧩 สกิลยังไม่ครบ 4 ช่อง</option>
              </select>
            </div>

            <div class="roster-active-summary" id="roster-summary-text">
              แสดง <strong>${filteredList.length}</strong> / ${ownedHeroesList.length} ตัว
            </div>
          </div>
        </div>
      </div>

      <!-- Master-Detail Split Layout: Left Icon Sidebar + Right Detail Pane -->
      <div class="pets-master-detail-layout">
        <aside class="pets-sidebar-pane" id="heroes-card-grid-container" aria-label="รายการสัตว์เลี้ยง">
          ${renderHeroesGridHtml(filteredList, save, mainId, backupId)}
        </aside>

        <section class="pets-detail-pane" id="pets-detail-pane">
          ${selectedId
            ? renderPetDetailViewHtml(selectedId, save, mainId, backupId)
            : `<div class="roster-empty-state"><div class="empty-icon">🐾</div><h4>ยังไม่มีสัตว์เลี้ยงในคลัง</h4></div>`
          }
        </section>
      </div>
    </div>
  `;
}

/** เรนเดอร์หน้ารายละเอียดสัตว์เลี้ยงสไตล์ MMORPG (แสดงในพาเนลด้านขวา) */
function renderPetDetailViewHtml(
  heroId: string,
  save: PlayerSaveData,
  mainId: string,
  backupId: string
): string {
  const heroMeta = HERO_MAP.get(heroId);
  const heroData = save.ownedHeroes[heroId];
  if (!heroMeta || !heroData) {
    return `
      <div class="roster-empty-state">
        <h4>ไม่พบข้อมูลสัตว์เลี้ยงตัวนี้ในคลัง</h4>
      </div>
    `;
  }

  const el = ELEMENT_MAP.get(heroMeta.element);
  const accStats = computeHeroEquippedAccessoryStats(heroId, save);
  const stats = computeHeroStats(heroId, heroData.level, heroData.stars, true, accStats, heroData.rebirthCount || 0);
  const bp = computeHeroBattlePower(stats);
  const isMain = heroId === mainId;
  const isBackup = heroId === backupId;

  return `
    <div class="pet-detail-inline-wrap">
      <!-- Single-Column Full-Width Tab Panel (ย้ายข้อมูลสัตว์เลี้ยงเข้าไปในแท็บภาพรวมเพื่อประหยัดพื้นที่หน้าจอ) -->
      <div class="pet-detail-dual-panel is-single-panel">
        <div class="pet-info-panel">
          <!-- MMORPG Tab Navigation Bar -->
          <div class="pet-detail-tabs-bar">
            <button class="pet-detail-tab-btn ${petViewState.activeTab === 'overview' ? 'active' : ''}" data-tab="overview">
              📋 ภาพรวม
            </button>
            <button class="pet-detail-tab-btn ${petViewState.activeTab === 'status' ? 'active' : ''}" data-tab="status">
              📊 ค่าสเตตัส
            </button>
            <button class="pet-detail-tab-btn ${petViewState.activeTab === 'skills' ? 'active' : ''}" data-tab="skills">
              ⚡ สกิล 4 ช่อง
            </button>
            <button class="pet-detail-tab-btn ${petViewState.activeTab === 'growth' ? 'active' : ''}${
              heroData.stars < MAX_HERO_STARS &&
              (save.inventory.shards[heroId] || 0) >= (STAR_UPGRADE_COSTS[heroData.stars + 1] || 50)
                ? ' has-starup-alert'
                : ''
            }" data-tab="growth">
              ${renderResourceIconHtml('food', '🍖')} พัฒนา${
                heroData.stars < MAX_HERO_STARS &&
                (save.inventory.shards[heroId] || 0) >= (STAR_UPGRADE_COSTS[heroData.stars + 1] || 50)
                  ? '<span class="pet-starup-alert-dot" aria-hidden="true" title="เศษวิญญาณครบพร้อมปลุกพลังดาว!"></span>'
                  : ''
              }
            </button>
            <button class="pet-detail-tab-btn ${petViewState.activeTab === 'lore' ? 'active' : ''}" data-tab="lore">
              📖 ข้อมูลสัตว์โลก
            </button>
            <button class="pet-detail-tab-btn ${petViewState.activeTab === 'equipment' ? 'active' : ''}" data-tab="equipment">
              🛡️ อุปกรณ์${
                equipmentManager.getHeroEmptySlotAlertInfo(heroId, save).fillableSlotCount > 0
                  ? `<span class="equip-tab-red-badge" title="มีเครื่องประดับว่างพร้อมสวมใส่">${equipmentManager.getHeroEmptySlotAlertInfo(heroId, save).fillableSlotCount}</span>`
                  : ''
              }
            </button>
          </div>

          <!-- Active Tab Content Frame -->
          <div class="pet-tab-content-frame">
            ${renderPetDetailActiveTabHtml(heroId, heroMeta, heroData, stats, el, save, { bp, isMain, isBackup })}
          </div>
        </div>
      </div>

      <!-- Skill Selection Modal Root -->
      <div id="skill-picker-modal-root"></div>

      <!-- Growth Confirmation Modal Root (Phase 4: Level Up & Star Up Dialog) -->
      <div id="growth-confirm-modal-root"></div>

      <!-- Accessory Picker Modal Root (Phase 2: Equipment & Transfer Modal) -->
      <div id="accessory-picker-modal-root"></div>

      <!-- Workshop Modal Root (Phase 3: Enhance, Enchant & Salvage) -->
      <div id="workshop-modal-root"></div>
    </div>
  `;
}

/** เรนเดอร์เนื้อหาภายใน Tab ที่เลือกของ Pet Detail */
function renderPetDetailActiveTabHtml(
  heroId: string,
  heroMeta: NonNullable<ReturnType<typeof HERO_MAP.get>>,
  heroData: OwnedHeroData,
  stats: ReturnType<typeof computeHeroStats>,
  el: ReturnType<typeof ELEMENT_MAP.get>,
  save: PlayerSaveData,
  overviewMeta: { bp: number; isMain: boolean; isBackup: boolean }
): string {
  switch (petViewState.activeTab) {
    case 'overview': {
      const sizeInfo = getSizeInfo((heroMeta as any).size);
      const tribeInfo = getTribeInfo((heroMeta as any).tribe);
      const elemResist = ELEMENT_STATUS_RESIST_MAP[heroMeta.element];
      const roleRangeHint =
        heroMeta.role === 'Tank'
          ? 'ระยะโจมตี 3×3: โจมตีแถวหน้าสุด + ยืนแถวหน้ามีโอกาส 60% รับดาเมจแทนเพื่อน'
          : heroMeta.role === 'Striker'
          ? 'ระยะโจมตี 3×3: โจมตีได้แถวหน้าและแถวกลาง'
          : 'ระยะโจมตี 3×3: ยืนแถวกลาง/หลังตีครบ 3 แถว (หากยืนแถวหน้าจะตีได้เฉพาะแถวหน้าสุด)';
      const abilityLv = saveManager.getHeroAbilityLevel(heroId);
      const spriteSet = getPetSpriteSet(heroId);
      const { bp, isMain, isBackup } = overviewMeta;
      const preferredRowLabel =
        heroMeta.preferredRow === 'front'
          ? 'แนวหน้า'
          : heroMeta.preferredRow === 'back'
          ? 'แนวหลัง'
          : 'ยืดหยุ่น';

      return `
        <div class="pet-tab-overview">
          <!-- Section 1: Unified Pet Hero Summary Card (รวมข้อมูลสำคัญจากกรอบซ้ายและภาพรวมโดยไม่ซ้ำซ้อน) -->
          <div class="pet-overview-hero-card">
            <div class="poh-visual-col">
              <div class="pet-preview-avatar-box is-overview-avatar ${spriteSet ? 'has-pixel-sprite' : ''}" data-elem="${heroMeta.element || ''}" style="border-color:${el?.color || 'var(--accent-gold)'};">
                ${
                  spriteSet
                    ? `
                  <img
                    src="${spriteSet.idle}"
                    id="pet-detail-preview-sprite"
                    data-idle-src="${spriteSet.idle}"
                    data-attack-src="${spriteSet.attack}"
                    data-hit-src="${spriteSet.hit}"
                    class="pet-preview-sprite-img pose-idle"
                    alt="${heroMeta.name}"
                  />
                  <span class="pet-preview-avatar-icon" style="display: none;">${el?.icon || '🐾'}</span>
                `
                    : `<span class="pet-preview-avatar-icon">${el?.icon || '🐾'}</span>`
                }
                <div class="pet-preview-rank-tag rarity-${heroMeta.rarity}">${heroMeta.rarity}</div>
              </div>
              ${
                spriteSet
                  ? `
                <div class="pet-pose-preview-bar is-overview-pose" role="group" aria-label="ดูท่าทางแอนิเมชัน">
                  <button type="button" class="btn-pose-preview active" data-pose="idle" title="ท่ายืนเตรียมพร้อม (Idle)">🧍 ท่ายืน</button>
                  <button type="button" class="btn-pose-preview" data-pose="attack" title="ท่าพุ่งโจมตี (Attack)">⚔️ โจมตี</button>
                  <button type="button" class="btn-pose-preview" data-pose="hit" title="ท่ารับดาเมจ (Hit)">💥 ถูกตี</button>
                </div>
              `
                  : ''
              }
            </div>

            <div class="poh-info-col">
              <div class="poh-top-row">
                <div class="poh-name-group">
                  <h2 class="poh-name">${heroMeta.name}</h2>
                  ${(heroData.rebirthCount || 0) > 0 ? `<span class="pet-rebirth-badge" title="จุติขั้น ${heroData.rebirthCount} — สเตตัสฐานสูงขึ้นถาวร">🔥 ✦${heroData.rebirthCount}</span>` : ''}
                  <span class="poh-level">Lv.<strong>${heroData.level}</strong>/${getHeroMaxLevel(heroData.rebirthCount || 0, heroData.stars || 1)}</span>
                  <span class="roster-stars-badge">${'★'.repeat(heroData.stars)}${'☆'.repeat(MAX_HERO_STARS - heroData.stars)}</span>
                </div>
                <div class="pet-preview-bp-badge is-overview-bp" title="พลังรบรวม (Battle Power)">
                  ⚡ BP <strong>${bp.toLocaleString()}</strong>
                </div>
              </div>

              <div class="poh-badges-row">
                <span class="roster-elem-pill" style="background:${el?.color || '#333'};" title="${elemResist ? `ธาตุ${el?.name} • ต้านทานสถานะ [${elemResist.labelTh}] +50%` : `ธาตุ${el?.name || ''}`}">${el?.icon} ${el?.name}</span>
                ${elemResist ? `<span class="pet-tag-chip is-elem-resist-pill" title="สัตว์เลี้ยงธาตุ${elemResist.elementLabelTh} ลดโอกาสติดสถานะ [${elemResist.labelTh}] ลง 50%">🛡️ ต้าน${elemResist.labelTh} +50%</span>` : ''}
                <span class="pet-preview-role-tag" title="${roleRangeHint}">สาย ${heroMeta.role} • ${heroMeta.archetype}</span>
                <span class="pet-preview-size-pill size-${((heroMeta as any).size || 'M').toLowerCase()}" title="${sizeInfo.description}">${sizeInfo.icon} ${sizeInfo.name}</span>
                ${tribeInfo.badgeHtml}
                <span class="pet-tag-chip is-compact-row">📍 ${preferredRowLabel}</span>
                ${renderNatureBadgeHtml(saveManager.getHeroNature(heroId), false, saveManager.getHeroNatureLevel(heroId))}
              </div>

              <p class="pet-lore-desc is-overview-lore">${(heroMeta as { personality?: string }).personality || 'สัตว์ป่าผู้ทรงพลังแห่งพงไพร พร้อมยืนหยัดเคียงข้างผู้พิทักษ์'}</p>

              <div class="pet-preview-actions is-overview-actions">
                <button class="btn btn-xs ${isMain ? 'btn-primary active' : 'btn-outline'} btn-set-main" data-hero-id="${heroId}">
                  ${isMain ? '✓ ตัวหลัก 1v1' : '⚔️ ตั้งตัวหลัก'}
                </button>
                <button class="btn btn-xs ${isBackup ? 'btn-secondary active' : 'btn-outline'} btn-set-backup" data-hero-id="${heroId}">
                  ${isBackup ? '✓ ตัวสำรอง 1v1' : '🛡️ ตั้งตัวสำรอง'}
                </button>
              </div>
            </div>
          </div>

          <!-- Section 2 & 3: Compact 2-Column Innate Ability & Signature Ultimate -->
          <div class="pet-overview-duo-grid is-compact-duo">
            <div class="pet-compact-skill-card is-ability">
              <div class="pcsc-head">
                <div class="pcsc-title-group">
                  <span class="pcsc-type-badge is-ability">✨ Ability</span>
                  <strong class="pcsc-name">${heroMeta.ability.name}</strong>
                </div>
                <span class="pcsc-meta-pill">${abilityLv > 0 ? `ศักยภาพ Lv.${abilityLv}` : 'ติดตัว'}</span>
              </div>
              <p class="pcsc-desc">${heroMeta.ability.description}</p>
            </div>

            <div class="pet-compact-skill-card is-signature">
              <div class="pcsc-head">
                <div class="pcsc-title-group">
                  <span class="pcsc-type-badge is-signature">🔥 ท่าไม้ตาย</span>
                  <strong class="pcsc-name">${heroMeta.signatureName}</strong>
                </div>
                <span class="pcsc-meta-pill is-sig">⚡ 100 แต้ม</span>
              </div>
              <p class="pcsc-desc">${formatHeroSignatureDescription(heroMeta)}</p>
            </div>
          </div>
        </div>
      `;
    }

    case 'status': {
      const baseStats = computeHeroStats(heroId, 1, 1);
      const bonusHp = Math.round(stats.maxHp - baseStats.maxHp);
      const bonusAtk = Math.round(stats.atk - baseStats.atk);
      const bonusDef = Math.round(stats.def - baseStats.def);
      const bonusSpd = Math.round(stats.spd - baseStats.spd);

      return `
        <div class="pet-tab-status">
          <!-- Group 1: Offensive Stats -->
          <div class="stat-group-card offensive">
            <h4 class="group-title">⚔️ สถิติการโจมตี (Offensive Stats)</h4>
            <div class="stat-grid-rows">
              <div class="stat-row">
                <span class="stat-name">พลังโจมตี (ATK)</span>
                <span class="stat-val highlight">
                  ${Math.round(stats.atk)}
                  <small class="stat-split-note">(พื้นฐาน ${Math.round(baseStats.atk)} <span class="bonus-stat">+${bonusAtk}</span>)</small>
                </span>
              </div>
              <div class="stat-row"><span class="stat-name">โอกาสคริติคอล (CRI%)</span><span class="stat-val">${stats.cri.toFixed(1)}%</span></div>
              <div class="stat-row"><span class="stat-name">ความแรงคริติคอล (CRI DMG)</span><span class="stat-val">${Math.round(stats.criDmg * 100)}%</span></div>
              <div class="stat-row"><span class="stat-name">ความแม่นยำ (HIT)</span><span class="stat-val">${Math.round(stats.hit)}</span></div>
              <div class="stat-row"><span class="stat-name">เจาะเกราะ (Armor Break - AB)</span><span class="stat-val">${Math.round(stats.ab)}%</span></div>
            </div>
          </div>

          <!-- Group 2: Defensive Stats -->
          <div class="stat-group-card defensive">
            <h4 class="group-title">🛡️ สถิติการป้องกัน (Defensive Stats)</h4>
            <div class="stat-grid-rows">
              <div class="stat-row">
                <span class="stat-name">พลังชีวิตสูงสุด (Max HP)</span>
                <span class="stat-val highlight">
                  ${Math.round(stats.maxHp)}
                  <small class="stat-split-note">(พื้นฐาน ${Math.round(baseStats.maxHp)} <span class="bonus-stat">+${bonusHp}</span>)</small>
                </span>
              </div>
              <div class="stat-row">
                <span class="stat-name">พลังป้องกัน (DEF)</span>
                <span class="stat-val">
                  ${Math.round(stats.def)}
                  <small class="stat-split-note">(พื้นฐาน ${Math.round(baseStats.def)} <span class="bonus-stat">+${bonusDef}</span>)</small>
                </span>
              </div>
              <div class="stat-row"><span class="stat-name">อัตราบล็อก (Block Rate)</span><span class="stat-val">${Math.round(stats.block)}%</span></div>
              <div class="stat-row">
                <span class="stat-name">ต้านทานสถานะ (RESIST)</span>
                <span class="stat-val">${Math.round(stats.sta * 0.5)}% <small class="stat-split-note">(คำนวณจาก STA)</small></span>
              </div>
            </div>
          </div>

          <!-- Group 3: Utility Stats -->
          <div class="stat-group-card utility">
            <h4 class="group-title">⚡ สถิติความเร็วและความคล่องตัว (Utility Stats)</h4>
            <div class="stat-grid-rows">
              <div class="stat-row">
                <span class="stat-name">ความเร็วออกแอ็กชัน (SPD)</span>
                <span class="stat-val highlight">
                  ${Math.round(stats.spd)}
                  <small class="stat-split-note">(พื้นฐาน ${Math.round(baseStats.spd)} <span class="bonus-stat">+${bonusSpd}</span>)</small>
                </span>
              </div>
              <div class="stat-row"><span class="stat-name">อัตราหลบหลีก (FLEE)</span><span class="stat-val">${Math.round(stats.flee)}</span></div>
              <div class="stat-row"><span class="stat-name">มานาสูงสุด (Max SP)</span><span class="stat-val">${Math.round(stats.maxSp)}</span></div>
              <div class="stat-row"><span class="stat-name">ฟื้นฟู SP ต่อเทิร์น</span><span class="stat-val">+${stats.spRegen} SP/เทิร์น</span></div>
            </div>
          </div>

          <!-- Group 4: Primary Attributes -->
          <div class="stat-group-card attributes">
            <h4 class="group-title">🌟 คุณสมบัติพื้นฐาน 3 สาย (Core Attributes)</h4>
            <div class="stat-grid-rows">
              <div class="stat-row"><span class="stat-name">พลังกาย (STR - Strength)</span><span class="stat-val str-color">${stats.str}</span></div>
              <div class="stat-row"><span class="stat-name">ความคล่องแคล่ว (AGI - Agility)</span><span class="stat-val agi-color">${stats.agi}</span></div>
              <div class="stat-row"><span class="stat-name">ความอึดทน (STA - Stamina)</span><span class="stat-val sta-color">${stats.sta}</span></div>
            </div>
          </div>
        </div>
      `;
    }

    case 'skills': {
      return `
        <div class="pet-tab-skills">
          <div class="tab-desc-note">
            ⚡ สกิลทั้ง 4 ช่องที่สัตว์เลี้ยงตัวนี้สวมใส่ สามารถคลิกที่ช่องใดก็ได้เพื่อเลือกติดตั้งจากคลังวิชา หรือกดปุ่ม <strong>[ ⚡ จัดเรียงอัตโนมัติ ]</strong> หรือ <strong>[ ⚙️ ปรับแต่งสกิล ]</strong>
          </div>
          ${renderHeroEquippedSkillsVerticalHtml(heroData.customSkills, heroId)}
        </div>
      `;
    }

    case 'growth': {
      const maxHeroLv = getHeroMaxLevel(heroData.rebirthCount || 0, heroData.stars || 1);
      const isMaxLevel = heroData.level >= maxHeroLv;
      const expToNext = getHeroExpToNextLevel(heroData.level);
      const curExp = isMaxLevel ? expToNext : Math.max(0, Math.floor(heroData.exp || 0));
      const expPct = isMaxLevel ? 100 : Math.min(100, Math.round((curExp / Math.max(1, expToNext)) * 100));
      const isInIdleTrain = idleManager.isHeroInTraining(heroId);
      const idleSnap = idleManager.getSnapshot();

      const accStats = computeHeroEquippedAccessoryStats(heroId, save);
      const nextLevelStats = !isMaxLevel ? computeHeroStats(heroId, heroData.level + 1, heroData.stars, true, accStats, heroData.rebirthCount || 0) : null;
      const currentBp = computeHeroBattlePower(stats);
      const nextLevelBp = nextLevelStats ? computeHeroBattlePower(nextLevelStats) : null;

      const isMaxStars = heroData.stars >= MAX_HERO_STARS;
      const nextStar = heroData.stars + 1;
      const starCost = !isMaxStars ? (STAR_UPGRADE_COSTS[nextStar] || 50) : null;
      const currentShards = save.inventory.shards[heroId] || 0;
      const canStarUp = starCost ? currentShards >= starCost : false;

      const nextStarStats = !isMaxStars ? computeHeroStats(heroId, heroData.level, nextStar, true, accStats, heroData.rebirthCount || 0) : null;
      const nextStarBp = nextStarStats ? computeHeroBattlePower(nextStarStats) : null;
      const nextStarMaxLv = !isMaxStars ? getHeroMaxLevel(heroData.rebirthCount || 0, nextStar) : maxHeroLv;
      const nextStarBonusPct = nextStar === 2 ? 8 : nextStar === 3 ? 10 : nextStar === 4 ? 14 : 18;
      const nextStarTotalPct = nextStar === 2 ? 8 : nextStar === 3 ? 18 : nextStar === 4 ? 32 : 50;
      const nextStarSpDiff = nextStarStats ? Math.round(nextStarStats.maxSp - stats.maxSp) : 0;
      const nextStarSpdDiff = nextStarStats ? Number((nextStarStats.spd - stats.spd).toFixed(1)) : 0;
      const nextStarSecDiff = nextStar === 5 ? 2 : 1;

      return `
        <div class="pet-tab-growth">
          <!-- Pet EXP & Idle Training Card -->
          <div class="growth-action-card is-compact-level-card">
            <div class="growth-card-header is-compact">
              <span class="growth-title">✨ ค่าประสบการณ์สัตว์เลี้ยง (Pet EXP)</span>
              <div class="glc-head-right">
                ${!isMaxLevel ? `<span class="glc-bp-pill" title="พลังรบเพิ่มจาก ${currentBp.toLocaleString()} เป็น ${nextLevelBp!.toLocaleString()}">⚡ BP +${(nextLevelBp! - currentBp).toLocaleString()}</span>` : ''}
                <span class="growth-badge">Lv.${heroData.level} / ${maxHeroLv}</span>
              </div>
            </div>

            <div class="hero-exp-progress-box">
              <div class="hep-top">
                <span>${isMaxLevel ? '🌟 เลเวลสูงสุดของระดับดาวปัจจุบัน' : `EXP ถัดไปสู่ Lv.${heroData.level + 1}`}</span>
                <strong>${isMaxLevel ? 'MAX' : `${curExp.toLocaleString()} / ${expToNext.toLocaleString()} (${expPct}%)`}</strong>
              </div>
              <div class="hep-track">
                <div class="hep-fill${isMaxLevel ? ' is-max' : ''}" style="width: ${expPct}%;"></div>
              </div>
              <div class="hep-hint">⚔️ รับ EXP จากการพาสัตว์เลี้ยงลงต่อสู้ในทุกโหมด หรือส่งเข้าฝึกในแคมป์ Idle</div>
            </div>

            ${isMaxLevel
              ? `<div class="growth-max-badge is-compact">✨ เลเวลสูงสุดแล้ว (Lv.${maxHeroLv}) — ปลุกพลังดาวเพื่อขยายเพดานเลเวล</div>`
              : `
                <div class="glc-stats-strip" title="ค่าสเตตัสที่จะเพิ่มขึ้นเมื่อเลื่อนเป็น Lv.${heroData.level + 1}">
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">HP</span>
                    <span class="glc-val">${Math.round(nextLevelStats!.maxHp)} <em>+${Math.round(nextLevelStats!.maxHp - stats.maxHp)}</em></span>
                  </div>
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">ATK</span>
                    <span class="glc-val">${Math.round(nextLevelStats!.atk)} <em>+${Math.round(nextLevelStats!.atk - stats.atk)}</em></span>
                  </div>
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">DEF</span>
                    <span class="glc-val">${Math.round(nextLevelStats!.def)} <em>+${Math.round(nextLevelStats!.def - stats.def)}</em></span>
                  </div>
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">SPD</span>
                    <span class="glc-val">${Math.round(nextLevelStats!.spd)} <em>+${(nextLevelStats!.spd - stats.spd).toFixed(1)}</em></span>
                  </div>
                </div>
              `
            }

            <div class="glc-footer-bar">
              <div class="glc-costs">
                <span class="glc-cost-pill ${isInIdleTrain ? 'is-ok' : ''}">
                  🏕️ แคมป์ฝึก Idle: <strong>${idleSnap.trainingHeroIds.length}/${idleSnap.maxTrainingSlots}</strong> ช่อง
                </span>
              </div>
              <div class="glc-actions">
                <button
                  type="button"
                  class="btn btn-sm ${isInIdleTrain ? 'btn-outline-secondary' : 'btn-success'} btn-hero-toggle-idle-train"
                  data-hero-id="${heroId}"
                  ${!idleSnap.isUnlocked ? 'disabled title="ปลดล็อกแคมป์ Idle เมื่อผ่านด่าน 1-3 หรือ Lv.3"' : ''}
                >
                  ${!idleSnap.isUnlocked ? '🔒 แคมป์ Idle (ด่าน 1-3)' : isInIdleTrain ? '🏕️ กำลังฝึก Idle (นำออก)' : '🏕️ ส่งเข้าฝึก Idle'}
                </button>
              </div>
            </div>
          </div>

          <!-- Star Awakening Card (Compact) -->
          <div class="growth-action-card is-compact-level-card is-compact-star-card">
            <div class="growth-card-header is-compact">
              <span class="growth-title">⭐ ปลุกพลังดาว</span>
              <div class="glc-head-right">
                ${!isMaxStars ? `<span class="glc-bp-pill" title="ปลุกพลังดาวเพิ่มเพดานเลเวล +10 (จาก Lv.${maxHeroLv} เป็น Lv.${nextStarMaxLv})">🔓 เพดาน Lv.${nextStarMaxLv}</span>` : ''}
                ${!isMaxStars ? `<span class="glc-bp-pill is-gold" title="พลังรบเพิ่มจาก ${currentBp.toLocaleString()} เป็น ${nextStarBp!.toLocaleString()}">⚡ BP +${(nextStarBp! - currentBp).toLocaleString()}</span>` : ''}
                <span class="growth-badge">${'★'.repeat(heroData.stars)}${'☆'.repeat(MAX_HERO_STARS - heroData.stars)}</span>
              </div>
            </div>

            ${isMaxStars
              ? `<div class="growth-max-badge is-compact">🌟 ดาวระดับสูงสุดแล้ว (★${MAX_HERO_STARS})</div>`
              : `
                <div class="glc-stats-strip" title="ผลลัพธ์เมื่อปลุกพลังดาวเป็น ★${nextStar} (โบนัสดาวสะสมรวม +${nextStarTotalPct}%)">
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">โบนัสสเตตัส</span>
                    <span class="glc-val">★${nextStar} <em class="is-gold">+${nextStarBonusPct}%</em></span>
                  </div>
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">HP</span>
                    <span class="glc-val">${Math.round(nextStarStats!.maxHp)} <em class="is-gold">+${Math.round(nextStarStats!.maxHp - stats.maxHp)}</em></span>
                  </div>
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">ATK</span>
                    <span class="glc-val">${Math.round(nextStarStats!.atk)} <em class="is-gold">+${Math.round(nextStarStats!.atk - stats.atk)}</em></span>
                  </div>
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">DEF</span>
                    <span class="glc-val">${Math.round(nextStarStats!.def)} <em class="is-gold">+${Math.round(nextStarStats!.def - stats.def)}</em></span>
                  </div>
                </div>
                <div class="glc-stats-strip" style="margin-top:4px;opacity:0.95;" title="โบนัสค่ารองเพิ่มเติมเมื่อปลุกพลังเป็น ★${nextStar}">
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">Max SP</span>
                    <span class="glc-val">${Math.round(nextStarStats!.maxSp)} <em class="is-gold">+${nextStarSpDiff}</em></span>
                  </div>
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">SPD</span>
                    <span class="glc-val">${Math.round(nextStarStats!.spd)} <em class="is-gold">+${nextStarSpdDiff}</em></span>
                  </div>
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">CRI / BLK</span>
                    <span class="glc-val"><em class="is-gold">+${nextStarSecDiff}%</em></span>
                  </div>
                  <div class="glc-stat-cell">
                    <span class="glc-lbl">HIT / FLEE</span>
                    <span class="glc-val"><em class="is-gold">+${nextStarSecDiff}</em></span>
                  </div>
                </div>

                <div class="glc-footer-bar">
                  <div class="glc-costs">
                    <span class="glc-cost-pill ${canStarUp ? 'is-ok' : 'is-short'}" title="เศษวิญญาณสัตว์เลี้ยง: มี ${currentShards} / ต้องการ ${starCost} ชิ้น">
                      🧩 <strong>${currentShards}</strong><small>/${starCost} ชิ้น</small>
                    </span>
                  </div>
                  <div class="glc-actions">
                    <button class="btn btn-sm ${canStarUp ? 'btn-gold has-starup-alert' : 'btn-outline-disabled'} btn-hero-star-up" data-hero-id="${heroId}" ${!canStarUp ? 'disabled' : ''}>
                      ${canStarUp ? '<span class="pet-starup-btn-dot" aria-hidden="true"></span>' : ''}⭐ ปลุกพลัง ★${nextStar}
                    </button>
                  </div>
                </div>
              `
            }
          </div>
        </div>
      `;
    }

    case 'lore': {
      const lore = getAnimalLore(heroId, heroMeta);
      const elColor = el?.color || '#ffd54f';
      const elIcon = el?.icon || '✨';
      const elName = el?.name || 'ทั่วไป';

      return `
        <div class="pet-tab-lore">
          <!-- Top Header: Lore Book Title Banner -->
          <div class="lore-header-banner" style="border-left: 4px solid ${elColor};">
            <div class="lore-header-left">
              <div class="lore-book-badge">📖 สารานุกรมสัตว์โลกแห่ง Animalia</div>
              <h3 class="lore-animal-name">
                ${heroMeta.name}
                <small class="lore-sci-name">(${lore.scientificName})</small>
              </h3>
              <div class="lore-category-tag">
                <span class="lore-pill">🐾 ${lore.category}</span>
                <span class="lore-pill" style="color: ${elColor};">ธาตุ${elName} ${elIcon}</span>
                <span class="lore-pill">บทบาท: ${heroMeta.role}</span>
              </div>
            </div>
            <div class="lore-header-right">
              <div class="lore-element-seal" style="border-color: ${elColor}55; background: radial-gradient(circle, ${elColor}22 0%, transparent 70%);">
                <span class="seal-icon">${elIcon}</span>
                <span class="seal-name" style="color: ${elColor};">${elName}</span>
              </div>
            </div>
          </div>

          <!-- Section 1: Fantasy Elemental Origin (ทำไมสัตว์ตัวนี้ถึงเป็นธาตุนี้) -->
          <div class="lore-section-card elemental-origin-card" style="border-color: ${elColor}55; background: linear-gradient(135deg, ${elColor}18 0%, #fffaf0 100%);">
            <div class="lore-section-header">
              <span class="lore-section-icon">🔮</span>
              <h4 class="lore-section-title" style="color: ${elColor};">กำเนิดพลังธาตุแฟนตาซี: ทำไม ${heroMeta.name} ถึงเป็นธาตุ${elName}?</h4>
            </div>
            <p class="lore-elemental-text">${lore.elementalOrigin}</p>
          </div>

          <!-- Section 2: Real-World Wildlife Facts (สารานุกรมชีววิทยาตามธรรมชาติ) -->
          <div class="lore-section-card wildlife-facts-card">
            <div class="lore-section-header">
              <span class="lore-section-icon">🌿</span>
              <h4 class="lore-section-title">ความรู้รอบตัวตามธรรมชาติ (Real-World Wildlife)</h4>
            </div>
            <div class="wildlife-facts-grid">
              <div class="wildlife-fact-item">
                <div class="fact-label">🌍 ถิ่นที่อยู่อาศัยตามธรรมชาติ</div>
                <div class="fact-value">${lore.naturalHabitat}</div>
              </div>
              <div class="wildlife-fact-item">
                <div class="fact-label">🥗 ประเภทอาหารและการกิน</div>
                <div class="fact-value">${lore.diet}</div>
              </div>
              <div class="wildlife-fact-item full-width">
                <div class="fact-label">🐾 ลักษณะทางกายภาพเด่น</div>
                <div class="fact-value">${lore.physicalFeatures}</div>
              </div>
              <div class="wildlife-fact-item full-width">
                <div class="fact-label">🕰️ พฤติกรรมในชีวิตประจำวัน</div>
                <div class="fact-value">${lore.natureBehavior}</div>
              </div>
            </div>
          </div>

          <!-- Section 3: Did You Know? (เกร็ดความรู้ชวนทึ่ง) -->
          <div class="lore-section-card did-you-know-card">
            <div class="lore-section-header">
              <span class="lore-section-icon">💡</span>
              <h4 class="lore-section-title">เกร็ดความรู้น่าทึ่ง (Did You Know?)</h4>
            </div>
            <p class="did-you-know-text">${lore.didYouKnow}</p>
          </div>

          <!-- Section 4: From Nature to Battle Skill (จากธรรมชาติสู่สังเวียนการรบ) -->
          <div class="lore-section-card combat-connection-card">
            <div class="lore-section-header">
              <span class="lore-section-icon">⚔️</span>
              <h4 class="lore-section-title">จากธรรมชาติสู่สังเวียนการรบ (From Nature to Skills)</h4>
            </div>
            <p class="combat-connection-text">${lore.combatConnection}</p>
          </div>
        </div>
      `;
    }

    case 'equipment': {
      return renderPetEquipmentTabHtml(heroId, save);
    }
  }
}

interface SlotMeta {
  slot: AccessorySlot;
  name: string;
  shortName: string;
  subName: string;
  categoryLabel: string;
  icon: string;
  focusHint: string;
}

const EQUIPMENT_SLOT_METAS: SlotMeta[] = [
  {
    slot: 'bracelet',
    name: 'กำไล / ปลอกแขนมนตรา',
    shortName: 'กำไล',
    subName: 'Bracelet',
    categoryLabel: 'เครื่องสวมใส่หลัก',
    icon: '🦾',
    focusHint: 'เน้น ATK, Armor Break, Block',
  },
  {
    slot: 'necklace',
    name: 'สร้อยคอ / เครื่องรางศิลา',
    shortName: 'สร้อยคอ',
    subName: 'Necklace',
    categoryLabel: 'เครื่องสวมใส่หลัก',
    icon: '📿',
    focusHint: 'เน้น Max HP, Max SP, DEF',
  },
  {
    slot: 'ring_left',
    name: 'แหวนข้างซ้าย: สัญชาตญาณวายุ',
    shortName: 'แหวนซ้าย',
    subName: 'Left Ring',
    categoryLabel: 'แหวนมนตรา',
    icon: '💍',
    focusHint: 'เน้น SPD, HIT, CRI Rate',
  },
  {
    slot: 'ring_right',
    name: 'แหวนข้างขวา: ความต้านทานปฐพี',
    shortName: 'แหวนขวา',
    subName: 'Right Ring',
    categoryLabel: 'แหวนมนตรา',
    icon: '💍',
    focusHint: 'เน้น DEF, FLEE, CRI DMG, Block',
  },
];

const EQUIPMENT_SLOT_META_MAP = new Map<AccessorySlot, SlotMeta>(
  EQUIPMENT_SLOT_METAS.map(m => [m.slot, m])
);

const EQUIPMENT_SLOT_CATEGORIES: Array<{
  id: 'main_gear' | 'rings';
  title: string;
  subtitle: string;
  slots: AccessorySlot[];
}> = [
  {
    id: 'main_gear',
    title: '⚔️ เครื่องสวมใส่หลัก',
    subtitle: 'กำไล • สร้อยคอ',
    slots: ['bracelet', 'necklace'],
  },
  {
    id: 'rings',
    title: '💍 แหวนมนตรา',
    subtitle: 'ซ้าย • ขวา',
    slots: ['ring_left', 'ring_right'],
  },
];

const ACCESSORY_STAT_META: Array<{
  key: AccessoryNumericStatKey;
  short: string;
  thai: string;
  suffix: string;
}> = [
  { key: 'atk', short: 'ATK', thai: 'พลังโจมตี', suffix: '' },
  { key: 'maxHp', short: 'HP', thai: 'พลังชีวิตสูงสุด', suffix: '' },
  { key: 'def', short: 'DEF', thai: 'พลังป้องกัน', suffix: '' },
  { key: 'spd', short: 'SPD', thai: 'ความเร็ว', suffix: '' },
  { key: 'cri', short: 'CRI', thai: 'อัตราคริติคอล', suffix: '%' },
  { key: 'criDmg', short: 'CRI DMG', thai: 'ความแรงคริ', suffix: '%' },
  { key: 'armorBreak', short: 'AB', thai: 'เจาะเกราะ', suffix: '%' },
  { key: 'block', short: 'Block', thai: 'บล็อกดาเมจ', suffix: '%' },
  { key: 'hit', short: 'HIT', thai: 'ความแม่นยำ', suffix: '' },
  { key: 'flee', short: 'FLEE', thai: 'หลบหลีก', suffix: '' },
  { key: 'maxSp', short: 'SP', thai: 'พลังวิญญาณ', suffix: '' },
];

const ACCESSORY_STAT_META_MAP = new Map(ACCESSORY_STAT_META.map(s => [s.key, s]));

function formatAccessoryStatsList(stats: AccessoryStats): string[] {
  const parts: string[] = [];
  for (const meta of ACCESSORY_STAT_META) {
    const val = stats[meta.key];
    if (val) parts.push(`${meta.short} +${val}${meta.suffix}`);
  }
  return parts;
}

/** เรนเดอร์ช่องไอคอนสวมใส่ขนาดกะทัดรัด (Left Pane Slot Tile) */
function renderCompactEquipSlotTileHtml(
  slotMeta: SlotMeta,
  item: AccessoryItem | null,
  isSelected: boolean
): string {
  const selectedClass = isSelected ? ' is-selected' : '';

  if (!item) {
    return `
      <button
        type="button"
        class="equip-slot-tile is-empty${selectedClass}"
        data-action="select-equip-slot"
        data-slot="${slotMeta.slot}"
        aria-pressed="${isSelected}"
        title="${slotMeta.name} (ว่างอยู่) — คลิกเพื่อดูคำแนะนำและสวมใส่"
      >
        <div class="equip-slot-icon-tile is-empty">
          <span class="equip-tile-empty-icon" aria-hidden="true">${slotMeta.icon}</span>
          <span class="equip-tile-plus-tag" aria-hidden="true">＋</span>
        </div>
        <div class="equip-tile-caption">
          <span class="equip-tile-slot-name">${slotMeta.shortName}</span>
          <span class="equip-tile-item-caption is-empty">ว่างอยู่</span>
        </div>
      </button>
    `;
  }

  const rarityLower = item.rarity.toLowerCase();
  const enhTag = item.enhanceLevel > 0
    ? `<span class="equip-tile-enhance">+${item.enhanceLevel}</span>`
    : '';
  const lockTag = item.isLocked
    ? `<span class="equip-tile-lock" title="ล็อกป้องกันการย่อย">🔒</span>`
    : '';

  return `
    <button
      type="button"
      class="equip-slot-tile is-equipped${selectedClass}"
      data-action="select-equip-slot"
      data-slot="${slotMeta.slot}"
      aria-pressed="${isSelected}"
      title="${slotMeta.name}: ${item.name}${item.enhanceLevel > 0 ? ` +${item.enhanceLevel}` : ''}"
    >
      <div class="equip-slot-icon-tile is-equipped rarity-${rarityLower}">
        <span class="equip-tile-rank rarity-${rarityLower}">${item.rarity}</span>
        ${enhTag}
        <span class="equip-tile-icon" aria-hidden="true">${renderAccessoryIconHtml(item.defId, item.icon || slotMeta.icon)}</span>
        ${lockTag}
      </div>
      <div class="equip-tile-caption">
        <span class="equip-tile-slot-name">${slotMeta.shortName}</span>
        <span class="equip-tile-item-caption">${item.name}</span>
      </div>
    </button>
  `;
}

/** เรนเดอร์แผงข้อมูลและช่องดำเนินการด้านขวามือสำหรับช่องที่เลือก */
function renderEquipmentInspectorPanelHtml(
  heroId: string,
  slot: AccessorySlot,
  equipped: Record<AccessorySlot, AccessoryItem | null>,
  save: PlayerSaveData
): string {
  const slotMeta = EQUIPMENT_SLOT_META_MAP.get(slot) || EQUIPMENT_SLOT_METAS[0];
  const item = equipped[slot];

  if (!item) {
    const candidates = equipmentManager.getEquippableItemsForSlot(slot, heroId, save);
    const freeCount = candidates.filter(c => !c.equippedHeroId && !c.isEquippedInOtherSlot).length;
    const otherPetCount = candidates.filter(c => Boolean(c.equippedHeroId) && c.equippedHeroId !== heroId).length;

    return `
      <div class="equip-inspector-card is-empty" data-slot="${slotMeta.slot}">
        <div class="equip-inspector-context-bar">
          <span class="equip-context-path">📌 ${slotMeta.categoryLabel} › ${slotMeta.name}</span>
          <span class="equip-status-pill is-empty">ช่องว่าง</span>
        </div>

        <div class="equip-inspector-identity">
          <div class="equip-inspector-icon-wrap is-empty">
            <span class="equip-inspector-icon">${slotMeta.icon}</span>
          </div>
          <div class="equip-inspector-title-block">
            <div class="equip-inspector-name">${slotMeta.name}</div>
            <div class="equip-inspector-badges">
              <span class="equip-meta-tag">${slotMeta.subName}</span>
              <span class="equip-meta-tag muted">ยังไม่ได้สวมใส่ไอเทม</span>
            </div>
          </div>
        </div>

        <div class="equip-inspector-body">
          <div class="equip-inspector-section">
            <div class="equip-section-header">
              <span>🧭 ข้อมูลจำเพาะของช่องสวมใส่</span>
            </div>
            <div class="equip-slot-guide-box">
              <div class="guide-row">
                <span class="guide-label">ค่าสเตตัสเด่น:</span>
                <span class="guide-value accent">${slotMeta.focusHint}</span>
              </div>
              <div class="guide-row">
                <span class="guide-label">ความพร้อมในคลัง:</span>
                <span class="guide-value">
                  ${freeCount > 0
                    ? `📦 พบ <strong>${freeCount}</strong> ชิ้นว่างพร้อมสวมใส่ทันที`
                    : `ไม่มีชิ้นว่างในคลัง`}
                  ${otherPetCount > 0 ? ` <span class="muted">(${otherPetCount} ชิ้นอยู่กับสัตว์เลี้ยงตัวอื่น)</span>` : ''}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="equip-inspector-actions-box">
          <div class="equip-actions-title">⚙️ ช่องดำเนินการ</div>
          <div class="equip-inspector-actions-row">
            <button type="button" class="btn-slot-action equip-primary" data-action="open-accessory-picker" data-slot="${slotMeta.slot}">
              ➕ เลือกสวมใส่ในช่องนี้
            </button>
            <button type="button" class="btn-slot-action enhance" data-action="open-crafting-workshop">
              ⚒️ ไปโต๊ะคราฟท์
            </button>
          </div>
        </div>
      </div>
    `;
  }

  const rarityLower = item.rarity.toLowerCase();
  const enhanceLevel = Math.max(0, item.enhanceLevel || 0);
  const enhanceMult = 1 + enhanceLevel * 0.08;
  const effectiveStats = getAccessoryTotalStats(item);
  const setCfg = item.setId ? ACCESSORY_SETS[item.setId] : null;
  const activeSets = equipmentManager.getHeroActiveSetBonuses(heroId, save);
  const matchedSetProgress = item.setId ? activeSets.find(s => s.setId === item.setId) : undefined;
  const maxEnchantSlots = equipmentManager.getMaxEnchantSlots(enhanceLevel);

  const statRowsHtml = Object.entries(item.baseStats || {})
    .filter(([, val]) => typeof val === 'number' && val !== 0)
    .map(([key, baseVal]) => {
      const statMeta = ACCESSORY_STAT_META_MAP.get(key as AccessoryNumericStatKey);
      const totalVal = (effectiveStats as Record<string, number>)[key] ?? (baseVal as number);
      const enhanceDelta = totalVal - (baseVal as number);
      const suffix = statMeta?.suffix || '';
      return `
        <div class="equip-stat-row">
          <span class="equip-stat-label">${statMeta ? `${statMeta.short} · ${statMeta.thai}` : key}</span>
          <span class="equip-stat-val">
            +${totalVal}${suffix}
            ${enhanceDelta > 0 ? `<span class="equip-stat-boost">(+${enhanceDelta}${suffix})</span>` : ''}
          </span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="equip-inspector-card is-equipped rarity-${rarityLower}" data-slot="${slotMeta.slot}">
      <div class="equip-inspector-context-bar">
        <span class="equip-context-path">📌 ${slotMeta.categoryLabel} › ${slotMeta.name}</span>
        <span class="equip-status-pill is-equipped">กำลังสวมใส่</span>
      </div>

      <div class="equip-inspector-identity">
        <div class="equip-inspector-icon-wrap rarity-${rarityLower}">
          <span class="equip-inspector-icon">${renderAccessoryIconHtml(item.defId, item.icon || slotMeta.icon)}</span>
          ${enhanceLevel > 0 ? `<span class="equip-inspector-enh-badge">+${enhanceLevel}</span>` : ''}
        </div>
        <div class="equip-inspector-title-block">
          <div class="equip-inspector-name">
            <span>${item.name}</span>
            ${enhanceLevel > 0 ? `<span class="name-enhance">+${enhanceLevel}</span>` : ''}
          </div>
          <div class="equip-inspector-badges">
            <span class="rarity-badge rarity-${rarityLower}">Rank ${item.rarity}</span>
            <span class="equip-meta-tag">${slotMeta.shortName}</span>
            ${setCfg ? `<span class="equip-set-tag">✨ ${setCfg.name}</span>` : ''}
            ${item.isLocked ? `<span class="equip-meta-tag locked">🔒 ล็อก</span>` : ''}
          </div>
          ${item.description ? `<p class="equip-inspector-desc">${item.description}</p>` : ''}
        </div>
      </div>

      <div class="equip-inspector-body">
        <div class="equip-inspector-section">
          <div class="equip-section-header">
            <span>📊 ข้อมูลค่าสเตตัส</span>
            <span class="equip-section-chip">${enhanceLevel > 0 ? `ตีบวก +${enhanceLevel} • ×${enhanceMult.toFixed(2)}` : 'ระดับพื้นฐาน +0'}</span>
          </div>
          <div class="equip-inspector-stats-grid">
            ${statRowsHtml || '<div class="equip-empty-line">ไม่มีค่าสเตตัสพื้นฐาน</div>'}
          </div>
        </div>

        <div class="equip-inspector-section">
          <div class="equip-section-header">
            <span>✨ ออปชั่นมนตราอาคม</span>
            <span class="equip-section-chip">${item.enchants?.length || 0}/${maxEnchantSlots} ช่อง</span>
          </div>
          ${item.enchants && item.enchants.length > 0 ? `
            <div class="equip-inspector-enchants">
              ${item.enchants.map(e => {
                const tribeBadge = e.tribeTarget ? (() => {
                  const ti = getTribeInfo(e.tribeTarget);
                  return `<span class="tribe-pill tribe-${e.tribeTarget}">${ti.icon} ${ti.shortName}</span>`;
                })() : '';
                const sizeBadge = e.sizeTarget ? `<span class="size-pill size-${e.sizeTarget.toLowerCase()}">ไซส์ ${e.sizeTarget}</span>` : '';
                return `
                  <div class="equip-enchant-item">
                    <span class="enchant-name">🔹 ${e.name} ${tribeBadge}${sizeBadge}</span>
                    <span class="enchant-desc">${e.description || `+${e.value}${e.isPercentage ? '%' : ''}`}</span>
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="equip-empty-line">
              ยังไม่ได้สลักมนตรา — เปิด <strong>ตีบวก / ลงมนตรา</strong> ด้านล่างเพื่อเสริมพลัง
            </div>
          `}
        </div>

        ${setCfg ? `
          <div class="equip-inspector-section is-set-box">
            <div class="equip-section-header">
              <span>🛡️ ชุดเซ็ต: ${setCfg.name}</span>
              <span class="equip-section-chip">${matchedSetProgress ? `${matchedSetProgress.count}/4 ชิ้น` : '1/4 ชิ้น'}</span>
            </div>
            <div class="equip-set-mini-tiers">
              <div class="mini-tier ${matchedSetProgress?.active2pc ? 'active' : ''}">
                <strong>[2 ชิ้น]</strong> ${setCfg.description2pc}
              </div>
              <div class="mini-tier ${matchedSetProgress?.active4pc ? 'active' : ''}">
                <strong>[4 ชิ้น]</strong> ${setCfg.description4pc}
              </div>
            </div>
          </div>
        ` : ''}
      </div>

      <div class="equip-inspector-actions-box">
        <div class="equip-actions-title">⚙️ ช่องดำเนินการ</div>
        <div class="equip-inspector-actions-row">
          <button
            type="button"
            class="btn-slot-action enhance"
            data-action="open-workshop-modal"
            data-instance-id="${item.instanceId}"
            title="เปิดเวิร์กช็อปตีบวก เสริมพลัง และสลักมนตรา"
          >
            🔨 ตีบวก / ลงมนตรา
          </button>
          <button
            type="button"
            class="btn-slot-action change"
            data-action="open-accessory-picker"
            data-slot="${slotMeta.slot}"
          >
            🔄 เปลี่ยน
          </button>
          <button
            type="button"
            class="btn-slot-action unequip"
            data-action="unequip-accessory"
            data-slot="${slotMeta.slot}"
          >
            ❌ ถอด
          </button>
        </div>
      </div>
    </div>
  `;
}

/** เรนเดอร์แท็บอุปกรณ์และเครื่องประดับสไตล์ MMORPG (Tab 6: Compact Slot Grid + Right Inspector) */
function renderPetEquipmentTabHtml(heroId: string, save: PlayerSaveData): string {
  const equipped = equipmentManager.getHeroEquipped(heroId, save);
  const totalStats = computeHeroEquippedAccessoryStats(heroId, save);
  const activeSets = equipmentManager.getHeroActiveSetBonuses(heroId, save);
  const selectedSlot = petViewState.selectedEquipmentSlot || 'bracelet';
  const equippedCount = EQUIPMENT_SLOT_METAS.filter(m => Boolean(equipped[m.slot])).length;
  const emptyAlert = equipmentManager.getHeroEmptySlotAlertInfo(heroId, save);
  const tribeBonusEntries = Object.entries(totalStats.tribeDamageBonus || {}).filter(([, v]) => (v || 0) > 0) as [AnimalTribe, number][];
  const tribeRedEntries = Object.entries(totalStats.tribeDamageReduction || {}).filter(([, v]) => (v || 0) > 0) as [AnimalTribe, number][];
  const sizeBonusEntries = Object.entries(totalStats.sizeDamageBonus || {}).filter(([, v]) => (v || 0) > 0) as [AnimalSize, number][];
  const sizeRedEntries = Object.entries(totalStats.sizeDamageReduction || {}).filter(([, v]) => (v || 0) > 0) as [AnimalSize, number][];
  const elemSkillEntries = Object.entries(totalStats.elementSkillProcBonus || {}).filter(([, v]) => (v || 0) > 0) as [string, number][];
  const elemBonusEntries = Object.entries(totalStats.elementDamageBonus || {}).filter(([, v]) => (v || 0) > 0) as [string, number][];
  const elemRedEntries = Object.entries(totalStats.elementDamageReduction || {}).filter(([, v]) => (v || 0) > 0) as [string, number][];
  const hasAnyNumericStats = (['maxHp', 'maxSp', 'atk', 'def', 'spd', 'cri', 'criDmg', 'hit', 'flee', 'armorBreak', 'block'] as const)
    .some(k => Boolean(totalStats[k] && totalStats[k]! > 0));
  const hasAnyModifierStats =
    tribeBonusEntries.length > 0 ||
    tribeRedEntries.length > 0 ||
    sizeBonusEntries.length > 0 ||
    sizeRedEntries.length > 0 ||
    elemSkillEntries.length > 0 ||
    elemBonusEntries.length > 0 ||
    elemRedEntries.length > 0;
  const hasAnyStats = hasAnyNumericStats || hasAnyModifierStats;

  return `
    <div class="pet-tab-equipment pet-tab-equipment-active is-compact-equip-tab">
      <!-- 0. ช่องถือไอเท็มต่อสู้ (Battle Held Consumable — 1 ช่อง/ตัว) -->
      ${(() => {
        const heldId = saveManager.getHeroHeldItem(heroId);
        const heldDef = getBattleItemDef(heldId);
        const heldStock = heldId ? saveManager.getBattleItemCount(heldId) : 0;
        return `
          <div class="pet-held-item-bar">
            <div class="phi-left">
              <strong>🎒 ยุทธภัณฑ์ถือต่อสู้:</strong>
              ${
                heldDef
                  ? `<span class="bhi-equipped-pill" title="${heldDef.description}">${renderBattleItemIconHtml(heldDef.id, 'bhi-mini-icon')} <strong>${heldDef.name}</strong> (ถืออยู่ ×1 • คลัง ×${heldStock}) • ${heldDef.triggerText}</span>`
                  : '<span class="bhi-none-pill">ยังไม่ได้ถือไอเท็ม (1 ครั้ง/ไฟต์ • ไม่เสียเทิร์น)</span>'
              }
            </div>
            <div class="phi-actions">
              <button type="button" class="btn btn-xs btn-gold" id="btn-pet-pick-held-item" data-hero-id="${heroId}">🎒 เลือกไอเท็ม</button>
              <button type="button" class="btn btn-xs btn-outline" id="btn-pet-open-team-held-items" title="ตั้งค่ายุทธภัณฑ์ถือต่อสู้ให้ทั้งทีมในหน้าเดียว">📋 จัดทั้งทีม</button>
            </div>
          </div>
        `;
      })()}

      <!-- 1. แถบเครื่องมือจัดการด่วนแบบกะทัดรัด -->
      <div class="equipment-quick-toolbar is-compact-toolbar">
        <div class="equip-toolbar-group manage">
          <button
            type="button"
            class="eq-tool-btn primary${emptyAlert.fillableSlotCount > 0 ? ' has-quick-equip-alert' : ''}"
            data-action="auto-equip-accessories"
            ${emptyAlert.fillableSlotCount === 0 ? 'disabled' : ''}
            title="${emptyAlert.fillableSlotCount > 0 ? `สวมใส่เครื่องประดับว่างที่ดีที่สุดลงช่องว่าง ${emptyAlert.fillableSlotCount} ช่องทันที` : 'ไม่มีช่องว่างหรือไม่มีเครื่องประดับว่างในคลัง'}"
          >
            <span class="btn-icon">⚡</span> สวมใส่ด่วน${emptyAlert.fillableSlotCount > 0 ? ` (${emptyAlert.fillableSlotCount})` : ''}
          </button>
          <button type="button" class="eq-tool-btn success" data-action="open-transfer-modal" title="โยกย้ายหรือสลับเซ็ตเครื่องประดับทั้ง 4 ชิ้นกับสัตว์เลี้ยงตัวอื่นทันที">
            <span class="btn-icon">🔀</span> ย้ายเซ็ต
          </button>
          <button type="button" class="eq-tool-btn" data-action="swap-hero-rings" title="สลับแหวนช่องซ้ายและขวา">
            <span class="btn-icon">🔄</span> สลับแหวน
          </button>
          <button
            type="button"
            class="eq-tool-btn danger"
            data-action="unequip-all-accessories"
            ${equippedCount === 0 ? 'disabled' : ''}
            title="ถอดเครื่องประดับทั้งหมดกลับเข้าคลัง"
          >
            <span class="btn-icon">🗑️</span> ถอดทั้งหมด
          </button>
        </div>
        <div class="equip-toolbar-group links">
          <button type="button" class="eq-tool-btn info" data-action="goto-inventory-accessories" title="เปิดหน้าคลังเครื่องประดับรวม">
            <span class="btn-icon">🎒</span> คลัง
          </button>
          <button type="button" class="eq-tool-btn warning" data-action="open-crafting-workshop" title="เปิดโต๊ะคราฟท์และเวิร์กช็อปเครื่องประดับ">
            <span class="btn-icon">⚒️</span> คราฟท์
          </button>
        </div>
      </div>

      <!-- 2. รายการช่องสวมใส่อุปกรณ์ 4 ช่องเรียงแนวตั้ง (กำไล, สร้อยคอ, แหวนซ้าย, แหวนขวา) -->
      <section class="equip-list-container" aria-label="รายการช่องสวมใส่อุปกรณ์ 4 ช่อง">
        <div class="equip-left-header">
          <span class="equip-left-title">🛡️ ช่องสวมใส่อุปกรณ์ (แตะเพื่อดูรายละเอียดและจัดการ)</span>
          <span class="equip-left-count">${equippedCount}/4 ชิ้น</span>
        </div>

        <div class="equip-list-stack">
          ${EQUIPMENT_SLOT_METAS.map(meta => {
            const item = equipped[meta.slot];
            const isSelected = petViewState.isEquipmentDetailModalOpen && selectedSlot === meta.slot;
            if (!item) {
              const freeForSlot = emptyAlert.freeCountBySlot[meta.slot] || 0;
              const hasEquipAlert = freeForSlot > 0;
              return `
                <button
                  type="button"
                  class="equip-list-row is-empty ${hasEquipAlert ? 'has-equip-alert' : ''} ${isSelected ? 'is-selected' : ''}"
                  data-action="select-equip-slot"
                  data-slot="${meta.slot}"
                  title="${meta.name} (ว่างอยู่)${hasEquipAlert ? ` — มีของว่างพร้อมสวมใส่ ${freeForSlot} ชิ้น!` : ' — แตะเพื่อเลือกสวมใส่'}"
                >
                  <div class="equip-row-icon-box is-empty">
                    <span>${meta.icon}</span>
                    ${hasEquipAlert ? '<span class="equip-slot-red-dot" aria-hidden="true"></span>' : ''}
                  </div>
                  <div class="equip-row-main">
                    <div class="equip-row-top">
                      <span class="equip-row-slot-label">${meta.shortName}</span>
                      ${
                        hasEquipAlert
                          ? `<span class="equip-ready-tag">พร้อมใส่ (${freeForSlot})</span>`
                          : '<span class="equip-row-empty-tag">ว่างอยู่</span>'
                      }
                    </div>
                    <div class="equip-row-sub">${meta.focusHint}</div>
                  </div>
                  <span class="equip-row-chevron">＋ สวมใส่ ›</span>
                </button>
              `;
            }

            const totalItemStats = getAccessoryTotalStats(item);
            const statSnippets = formatAccessoryStatsList(totalItemStats).slice(0, 3).join(' · ');
            const rarityLower = item.rarity.toLowerCase();
            const enchantCount = item.enchants?.length || 0;
            const maxEnchant = getMaxEnchantSlots(item.enhanceLevel || 0);

            return `
              <button
                type="button"
                class="equip-list-row is-equipped rarity-${rarityLower} ${isSelected ? 'is-selected' : ''}"
                data-action="select-equip-slot"
                data-slot="${meta.slot}"
                title="${item.name} (+${item.enhanceLevel}) — แตะเพื่อดูรายละเอียดและจัดการ"
              >
                <div class="equip-row-icon-box rarity-${rarityLower}">
                  <span>${renderAccessoryIconHtml(item.defId, item.icon || meta.icon)}</span>
                  ${item.enhanceLevel > 0 ? `<em class="equip-row-plus">+${item.enhanceLevel}</em>` : ''}
                </div>
                <div class="equip-row-main">
                  <div class="equip-row-top">
                    <span class="equip-row-slot-label">${meta.shortName}</span>
                    <strong class="equip-row-item-name">${item.name}</strong>
                    <span class="equip-row-rank rarity-${rarityLower}">${item.rarity}</span>
                  </div>
                  <div class="equip-row-sub">
                    ${statSnippets || 'ไม่มีสเตตัส'} ${maxEnchant > 0 ? `• 🔮 ${enchantCount}/${maxEnchant}` : ''}
                  </div>
                </div>
                <span class="equip-row-chevron">จัดการ ›</span>
              </button>
            `;
          }).join('')}
        </div>
      </section>

      ${petViewState.isEquipmentDetailModalOpen ? `
        <div class="modal-backdrop equip-slot-modal-backdrop" id="equip-slot-detail-modal-backdrop">
          <div class="modal-dialog equip-slot-modal-dialog" role="dialog" aria-modal="true" aria-label="รายละเอียดช่องอุปกรณ์">
            <div class="equip-slot-modal-card">
              <div class="equip-slot-modal-top-bar">
                <span class="equip-slot-modal-title">🛡️ จัดการอุปกรณ์: ${EQUIPMENT_SLOT_META_MAP.get(selectedSlot)?.name || ''}</span>
                <button type="button" class="equip-slot-modal-close" id="btn-close-equip-slot-modal" title="ปิดหน้าต่าง">✕</button>
              </div>
              <div class="equip-slot-modal-body" id="equip-inspector-panel">
                ${renderEquipmentInspectorPanelHtml(heroId, selectedSlot, equipped, save)}
              </div>
            </div>
          </div>
        </div>
      ` : ''}

      <!-- 3. สรุปพลังรวม & เซ็ตโบนัสของสัตว์เลี้ยง -->
      <div class="equipment-summary-dual-grid">
        <div class="equipment-stats-summary-card">
          <div class="summary-card-header">
            <span class="summary-icon">📊</span>
            <h4>สเตตัสรวมจากเครื่องประดับทั้งหมด</h4>
          </div>
          ${hasAnyStats ? `
            <div class="summary-stats-grid">
              ${totalStats.maxHp ? `<div class="sum-stat-chip hp"><span class="chip-k">Max HP</span><span class="chip-v">+${Math.round(totalStats.maxHp)}</span></div>` : ''}
              ${totalStats.maxSp ? `<div class="sum-stat-chip sp"><span class="chip-k">Max SP</span><span class="chip-v">+${Math.round(totalStats.maxSp)}</span></div>` : ''}
              ${totalStats.atk ? `<div class="sum-stat-chip atk"><span class="chip-k">ATK</span><span class="chip-v">+${Math.round(totalStats.atk)}</span></div>` : ''}
              ${totalStats.def ? `<div class="sum-stat-chip def"><span class="chip-k">DEF</span><span class="chip-v">+${Math.round(totalStats.def)}</span></div>` : ''}
              ${totalStats.spd ? `<div class="sum-stat-chip spd"><span class="chip-k">SPD</span><span class="chip-v">+${totalStats.spd.toFixed(1)}</span></div>` : ''}
              ${totalStats.cri ? `<div class="sum-stat-chip cri"><span class="chip-k">CRI%</span><span class="chip-v">+${totalStats.cri}%</span></div>` : ''}
              ${totalStats.criDmg ? `<div class="sum-stat-chip cridmg"><span class="chip-k">CRI DMG</span><span class="chip-v">+${totalStats.criDmg}%</span></div>` : ''}
              ${totalStats.hit ? `<div class="sum-stat-chip hit"><span class="chip-k">HIT</span><span class="chip-v">+${Math.round(totalStats.hit)}</span></div>` : ''}
              ${totalStats.flee ? `<div class="sum-stat-chip flee"><span class="chip-k">FLEE</span><span class="chip-v">+${Math.round(totalStats.flee)}</span></div>` : ''}
              ${totalStats.armorBreak ? `<div class="sum-stat-chip ab"><span class="chip-k">Armor Break</span><span class="chip-v">+${totalStats.armorBreak}%</span></div>` : ''}
              ${totalStats.block ? `<div class="sum-stat-chip block"><span class="chip-k">Block</span><span class="chip-v">+${totalStats.block}%</span></div>` : ''}
            </div>
            ${hasAnyModifierStats ? `
              <div class="summary-modifiers-section">
                <div class="summary-modifiers-title">⚔️/🛡️ โบนัสเพิ่ม-ลดดาเมจเฉพาะเผ่าและขนาด (Tribe &amp; Size Modifiers)</div>
                <div class="summary-modifiers-chips">
                  ${tribeBonusEntries.map(([t, v]) => {
                    const ti = getTribeInfo(t);
                    return `<div class="sum-mod-chip offense"><span class="chip-k">${ti.icon} ตีเผ่า${ti.shortName}</span><span class="chip-v">+${v}%</span></div>`;
                  }).join('')}
                  ${tribeRedEntries.map(([t, v]) => {
                    const ti = getTribeInfo(t);
                    return `<div class="sum-mod-chip defense"><span class="chip-k">${ti.icon} กันเผ่า${ti.shortName}</span><span class="chip-v">-${v}%</span></div>`;
                  }).join('')}
                  ${sizeBonusEntries.map(([s, v]) => `<div class="sum-mod-chip offense"><span class="chip-k">⚔️ ตีไซส์ ${s}</span><span class="chip-v">+${v}%</span></div>`).join('')}
                  ${sizeRedEntries.map(([s, v]) => `<div class="sum-mod-chip defense"><span class="chip-k">🛡️ กันไซส์ ${s}</span><span class="chip-v">-${v}%</span></div>`).join('')}
                  ${elemSkillEntries.map(([elKey, v]) => {
                    const ei = ELEMENTAL_THAI_NAMES[elKey] || { name: elKey, icon: '✨' };
                    return `<div class="sum-mod-chip offense"><span class="chip-k">${ei.icon} ออกสกิล${ei.name}</span><span class="chip-v">+${v}%</span></div>`;
                  }).join('')}
                  ${elemBonusEntries.map(([elKey, v]) => {
                    const ei = ELEMENTAL_THAI_NAMES[elKey] || { name: elKey, icon: '✨' };
                    return `<div class="sum-mod-chip offense"><span class="chip-k">${ei.icon} ดาเมจ${ei.name}</span><span class="chip-v">+${v}%</span></div>`;
                  }).join('')}
                  ${elemRedEntries.map(([elKey, v]) => {
                    const ei = ELEMENTAL_THAI_NAMES[elKey] || { name: elKey, icon: '🛡️' };
                    return `<div class="sum-mod-chip defense"><span class="chip-k">${ei.icon} ต้าน${ei.name}</span><span class="chip-v">-${v}%</span></div>`;
                  }).join('')}
                </div>
              </div>
            ` : ''}
          ` : `
            <div class="summary-empty-note">
              <span>🛡️ ยังไม่มีเครื่องประดับสวมใส่ — เลือกช่องทางซ้ายหรือกด <strong>[⚡ สวมใส่อัตโนมัติ]</strong></span>
            </div>
          `}
        </div>

        <div class="equipment-set-bonuses-card">
          <div class="summary-card-header">
            <span class="summary-icon">✨</span>
            <h4>ชุดเซ็ตโบนัส (Active Set Bonuses)</h4>
          </div>
          ${activeSets.length > 0 ? `
            <div class="active-sets-list">
              ${activeSets.map(s => `
                <div class="active-set-box ${s.active4pc ? 'set-tier-4' : s.active2pc ? 'set-tier-2' : ''}">
                  <div class="set-box-title-row">
                    <span class="set-box-name"><strong>${s.config.name}</strong></span>
                    <span class="set-box-pieces-badge ${s.count >= 4 ? 'full' : s.count >= 2 ? 'half' : ''}">${s.count}/4 ชิ้น</span>
                  </div>
                  <div class="set-box-tiers">
                    <div class="set-tier-item ${s.active2pc ? 'active' : 'inactive'}">
                      <span class="tier-badge">${s.active2pc ? '✅ เปิดใช้งาน' : '⚪ ยังไม่ปลด'}</span>
                      <span class="tier-label">[โบนัส 2 ชิ้น]:</span>
                      <span class="tier-desc">${s.config.description2pc}</span>
                    </div>
                    <div class="set-tier-item ${s.active4pc ? 'active' : 'inactive'}">
                      <span class="tier-badge">${s.active4pc ? '✅ เปิดใช้งาน' : '⚪ ยังไม่ปลด'}</span>
                      <span class="tier-label">[โบนัส 4 ชิ้น]:</span>
                      <span class="tier-desc">${s.config.description4pc}</span>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="summary-empty-note">
              <span>🔮 ยังไม่มีเซ็ตโบนัสที่เปิดใช้งาน — สวมใส่เซ็ตเดียวกัน 2 หรือ 4 ชิ้นเพื่อเปิดพลังพิเศษ</span>
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

/** เรนเดอร์รายการสกิล 4 ช่องที่สวมใส่ เรียงลงมาเป็นแถวแนวตั้ง พร้อมไอคอนและชื่อสกิล */
function renderHeroEquippedSkillsVerticalHtml(customSkills: string[], heroId: string): string {
  const skills = customSkills || [];
  const rows: string[] = [];

  for (let slotIdx = 0; slotIdx < 4; slotIdx++) {
    const skId = skills[slotIdx];
    const sk = skId ? skillBoardManager.getSkill(skId) : null;

    if (sk) {
      const branchInfo = getSkillBranchInfo(sk);
      const skillEmoji = renderSkillIconHtml(sk);

      rows.push(`
        <div class="r-skill-row-item has-skill" data-hero-id="${heroId}" data-slot-idx="${slotIdx}" title="คลิกเพื่อเลือกหรือเปลี่ยนสกิลในช่องที่ ${slotIdx + 1} (${sk.name})">
          <div class="r-sk-slot-idx">${slotIdx + 1}</div>
          <div class="r-sk-icon-avatar tier-${sk.tier}" style="border-color: ${branchInfo.color};">
            <span class="r-sk-emoji">${skillEmoji}</span>
            <span class="r-sk-tier-tag tier-${sk.tier}">${sk.tier}</span>
          </div>
          <div class="r-sk-meta">
            <div class="r-sk-title-line">
              <span class="r-sk-name">${sk.name}</span>
              <span class="r-sk-branch-badge" style="color:${branchInfo.color}; border-color:${branchInfo.color}55;">
                ${branchInfo.icon} ${branchInfo.name}
              </span>
            </div>
            <div class="r-sk-sub-line">
              <span class="r-sk-sp">💧 SP ${sk.spCost}</span>
              <span class="r-sk-lvl">Lv.${sk.level}</span>
            </div>
          </div>
          <span class="r-sk-edit-hint" title="คลิกเพื่อเปลี่ยนสกิล">✏️</span>
        </div>
      `);
    } else {
      rows.push(`
        <div class="r-skill-row-item is-empty" data-hero-id="${heroId}" data-slot-idx="${slotIdx}" title="คลิกเพื่อเลือกติดตั้งสกิลลงในช่องที่ ${slotIdx + 1}">
          <div class="r-sk-slot-idx empty">${slotIdx + 1}</div>
          <div class="r-sk-icon-avatar empty">
            <span class="r-sk-empty-plus">➕</span>
          </div>
          <div class="r-sk-meta empty">
            <span class="r-sk-empty-text">ช่องว่าง (คลิกเพื่อติดตั้งสกิล)</span>
          </div>
          <span class="r-sk-edit-hint add" title="คลิกเพื่อติดตั้งสกิล">➕</span>
        </div>
      `);
    }
  }

  return `
    <div class="roster-skills-preview">
      <div class="skills-preview-header">
        <span class="skills-lbl">⚡ สกิล 4 ช่องที่สวมใส่:</span>
        <div class="skills-header-actions">
          <button class="btn-auto-equip-skills" data-hero-id="${heroId}" title="คลิกเพื่อจัดเรียงและติดตั้งสกิลที่เหมาะสมที่สุดลงในช่อง 4 ช่องโดยอัตโนมัติ">
            ⚡ จัดเรียงอัตโนมัติ
          </button>
          <button class="btn-goto-skill-board" data-hero-id="${heroId}" title="คลิกเพื่อเปิดหน้าต่างเลือกสกิลสำหรับสัตว์เลี้ยงตัวนี้">
            ⚙️ ปรับแต่งสกิล
          </button>
        </div>
      </div>
      <div class="r-skills-vertical-list">
        ${rows.join('')}
      </div>
    </div>
  `;
}

/** เรนเดอร์การ์ดสัตว์เลี้ยงในคลัง (Page A: MMORPG Pet Icon Cards) */
function renderHeroesGridHtml(
  heroesList: OwnedHeroData[],
  save: PlayerSaveData,
  mainId: string,
  backupId: string
): string {
  if (heroesList.length === 0) {
    return `
      <div class="roster-empty-state">
        <div class="empty-icon">🐾</div>
        <h4>ไม่พบสัตว์เลี้ยงที่ตรงตามเงื่อนไขที่เลือก</h4>
        <p>ลองปรับเปลี่ยนคำค้นหา หรือรีเซ็ตตัวกรองเพื่อดูสัตว์เลี้ยงทั้งหมดในคลังของคุณ</p>
        <button class="btn btn-sm btn-gold" id="btn-empty-reset-filters">
          🔄 ล้างตัวกรองทั้งหมด
        </button>
      </div>
    `;
  }

  return `
    <div class="heroes-card-grid">
      ${heroesList.map(hData => {
        const heroMeta = HERO_MAP.get(hData.heroId);
        if (!heroMeta) return '';
        const el = ELEMENT_MAP.get(heroMeta.element);
        const accStats = computeHeroEquippedAccessoryStats(hData.heroId, save);
        const stats = computeHeroStats(hData.heroId, hData.level, hData.stars, true, accStats, hData.rebirthCount || 0);
        const bp = computeHeroBattlePower(stats);
        const sizeInfo = getSizeInfo((heroMeta as any).size);
        const tribeInfo = getTribeInfo((heroMeta as any).tribe);
        const isMain = hData.heroId === mainId;
        const isBackup = hData.heroId === backupId;
        const isSelected = petViewState.selectedHeroId === hData.heroId;

        const levelCost = hData.level < getHeroMaxLevel(hData.rebirthCount || 0, hData.stars || 1) ? getLevelUpCost(hData.level) : null;
        const canLevelUp = levelCost
          ? save.inventory.food >= levelCost.food && save.inventory.gold >= levelCost.gold
          : false;

        const nextStar = hData.stars + 1;
        const starCost = hData.stars < MAX_HERO_STARS ? (STAR_UPGRADE_COSTS[nextStar] || 50) : null;
        const currentShards = save.inventory.shards[hData.heroId] || 0;
        const canStarUp = starCost ? currentShards >= starCost : false;

        const notifyTitle = canLevelUp && canStarUp
          ? 'พร้อมอัปเลเวล & ปลุกพลังดาว'
          : canLevelUp
            ? 'พร้อมอัปเลเวล'
            : 'พร้อมปลุกพลังดาว';

        const spriteSet = getPetSpriteSet(hData.heroId);

        return `
          <button
            type="button"
            class="pet-sidebar-item ${isSelected ? 'active' : ''} ${isMain ? 'active-main' : isBackup ? 'active-backup' : ''} ${canStarUp ? 'is-starup-ready' : ''}"
            data-hero-id="${hData.heroId}"
            aria-label="${heroMeta.name}"
            aria-pressed="${isSelected ? 'true' : 'false'}"
            title="${heroMeta.name} [${heroMeta.rarity}] • ${el?.name || ''} • Lv.${hData.level} ★${hData.stars} • BP ${bp.toLocaleString()}${canStarUp ? ' • ⭐ เศษครบพร้อมปลุกพลังดาว!' : ''}"
          >
            <div class="pet-sidebar-thumb rarity-${heroMeta.rarity}" style="border-color:${el?.color || '#d97706'};">
              ${spriteSet
                ? `<img src="${spriteSet.idle}" class="pet-sidebar-sprite" alt="${heroMeta.name}" />`
                : `<span class="pet-sidebar-elem">${el?.icon || '🐾'}</span>`
              }
              ${(canLevelUp || canStarUp) ? `<span class="pet-sidebar-dot${canStarUp ? ' is-active-starup' : ''}" title="${notifyTitle}"></span>` : ''}
            </div>
            <div class="pet-sidebar-info">
              <div class="pet-sidebar-name-row">
                <span class="pet-sidebar-name">${heroMeta.name}</span>
                <span class="pet-sidebar-elem-mini">${el?.icon || ''}</span>
              </div>
              <div class="pet-sidebar-meta-row">
                <span class="pet-sidebar-lvl">Lv.${hData.level}</span>
                <span class="pet-sidebar-stars">★${hData.stars}</span>
                ${canStarUp ? `<span class="pet-sidebar-starup-tag" title="เศษครบพร้อมปลุกพลังดาว">★↑</span>` : ''}
                ${isMain ? `<span class="pet-sidebar-badge main">หลัก</span>` : isBackup ? `<span class="pet-sidebar-badge backup">สำรอง</span>` : ''}
              </div>
            </div>
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function renderTeamHeroMini(heroId: string, roleLabel: string): string {
  const save = saveManager.getData();
  const heroData = heroId ? save.ownedHeroes[heroId] : undefined;
  const heroMeta = heroId ? HERO_MAP.get(heroId) : undefined;
  if (!heroId || !heroData || !heroMeta) {
    return `
      <div class="team-mini-card is-empty-slot" data-hero-id="" title="ยังไม่ได้กำหนด ${roleLabel}">
        <div class="mini-role-tag">${roleLabel}</div>
        <div class="mini-main-info">
          <span class="mini-elem">➕</span>
          <div>
            <div class="mini-name" style="opacity:0.75;">ยังไม่ได้เลือกสัตว์</div>
            <div class="mini-level">คลิกเลือกสัตว์ด้านล่างเพื่อตั้งค่า</div>
          </div>
        </div>
        <div class="mini-stats">
          <span>รอการจัดทัพ</span>
        </div>
      </div>
    `;
  }
  const el = ELEMENT_MAP.get(heroMeta.element);
  const stats = computeHeroStats(heroId, heroData.level, heroData.stars, true, undefined, heroData.rebirthCount || 0);
  const bp = computeHeroBattlePower(stats);
  const spriteSet = getPetSpriteSet(heroId);

  return `
    <div class="team-mini-card" data-hero-id="${heroId}" title="คลิกเพื่อดูรายละเอียด ${heroMeta.name}">
      <div class="mini-role-tag">${roleLabel}</div>
      <div class="mini-main-info">
        ${
          spriteSet
            ? `<img src="${spriteSet.idle}" class="mini-sprite-img" alt="${heroMeta.name}" /><span class="mini-elem" style="display: none;">${el?.icon || '🐾'}</span>`
            : `<span class="mini-elem">${el?.icon || '🐾'}</span>`
        }
        <div>
          <div class="mini-name">${heroMeta.name}</div>
          <div class="mini-level">Lv.${heroData.level} • ★${heroData.stars} • ⚡ BP ${bp.toLocaleString()}</div>
        </div>
      </div>
      <div class="mini-stats">
        <span>HP ${Math.round(stats.maxHp)}</span> | <span>ATK ${Math.round(stats.atk)}</span>
      </div>
    </div>
  `;
}

/** ผูกเหตุการณ์ภายใน Sidebar รายการสัตว์เลี้ยง (คลิกเพื่อแสดงรายละเอียดด้านขวาโดยไม่รีเฟรชหน้า) */
function bindCardEvents(
  gridContainer: HTMLElement,
  _container: HTMLElement,
  onSelectPetInPlace: () => void,
  onRosterChanged: () => void
) {
  gridContainer.querySelectorAll('.pet-sidebar-item').forEach(cardEl => {
    cardEl.addEventListener('click', () => {
      const heroId = (cardEl as HTMLElement).dataset.heroId;
      if (!heroId) return;
      petViewState.selectedHeroId = heroId;
      petViewState.isEquipmentDetailModalOpen = false;
      gridContainer.querySelectorAll('.pet-sidebar-item').forEach(el => {
        const active = (el as HTMLElement).dataset.heroId === heroId;
        el.classList.toggle('active', active);
        el.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      onSelectPetInPlace();
    });
  });

  // Empty state reset button
  gridContainer.querySelector('#btn-empty-reset-filters')?.addEventListener('click', () => {
    resetFilters();
    onRosterChanged();
  });
}

function resetFilters() {
  filterState.search = '';
  filterState.sortBy = 'level';
  filterState.sortOrder = 'desc';
  filterState.element = 'all';
  filterState.rarity = 'all';
  filterState.role = 'all';
  filterState.size = 'all';
  filterState.tribe = 'all';
  filterState.status = 'all';
  filterState.pinActiveTeam = true;
}

export function bindHeroesEvents(
  container: HTMLElement,
  onRosterChanged: () => void,
  onNavigateToSkillBoard?: (heroId: string) => void
) {
  if (activeDetailKeyHandler) {
    window.removeEventListener('keydown', activeDetailKeyHandler);
    activeDetailKeyHandler = null;
  }

  const detailPane = container.querySelector('#pets-detail-pane') as HTMLElement | null;
  const sidebarPane = container.querySelector('#heroes-card-grid-container') as HTMLElement | null;

  const refreshDetailInPlace = () => {
    const save = saveManager.getData();
    const mainId = save.activeTeam1v1.mainHeroId;
    const backupId = save.activeTeam1v1.backupHeroId;
    const heroId = petViewState.selectedHeroId;

    if (detailPane && heroId && save.ownedHeroes[heroId]) {
      detailPane.innerHTML = renderPetDetailViewHtml(heroId, save, mainId, backupId);
      bindPetDetailEvents(detailPane, refreshDetailAndSidebar, onNavigateToSkillBoard);
      syncHeaderCurrenciesInDom();
    } else {
      onRosterChanged();
    }
  };

  const refreshDetailAndSidebar = () => {
    const save = saveManager.getData();
    const ownedHeroesList = Object.values(save.ownedHeroes);
    const mainId = save.activeTeam1v1.mainHeroId;
    const backupId = save.activeTeam1v1.backupHeroId;
    const filteredList = getFilteredAndSortedHeroes(ownedHeroesList, save, mainId, backupId);

    if (sidebarPane) {
      sidebarPane.innerHTML = renderHeroesGridHtml(filteredList, save, mainId, backupId);
      bindCardEvents(sidebarPane, container, refreshDetailInPlace, onRosterChanged);
    }
    refreshDetailInPlace();
    syncHeaderCurrenciesInDom();
  };

  if (detailPane) {
    bindPetDetailEvents(detailPane, refreshDetailAndSidebar, onNavigateToSkillBoard);
  }
  bindPetCollectionEvents(container, onRosterChanged, refreshDetailInPlace);
}

interface GrowthConfirmConfig {
  type: 'level' | 'star';
  heroId: string;
  heroMeta: NonNullable<ReturnType<typeof HERO_MAP.get>>;
  heroData: OwnedHeroData;
  currentStats: ReturnType<typeof computeHeroStats>;
  nextStats: ReturnType<typeof computeHeroStats>;
  costs: { name: string; icon: string; amount: number; current: number }[];
  onConfirm: () => void;
}

/** เปิด Modal ยืนยันการพัฒนา (Level Up / Star Awakening) เพื่อป้องกันการกดพลาด */
function openGrowthConfirmModal(
  _container: HTMLElement,
  config: GrowthConfirmConfig
) {
  const root = document.body;
  const { type, heroMeta, heroData, currentStats, nextStats, costs, onConfirm } = config;
  const el = ELEMENT_MAP.get(heroMeta.element);
  const currentBp = computeHeroBattlePower(currentStats);
  const nextBp = computeHeroBattlePower(nextStats);
  const spriteSet = getPetSpriteSet(config.heroId);

  const modalHtml = `
    <div class="modal-backdrop growth-confirm-backdrop" id="growth-confirm-backdrop">
      <div class="growth-confirm-modal is-compact-growth ${type === 'star' ? 'star-theme' : 'level-theme'}">
        <div class="growth-modal-header">
          <div class="modal-title-wrap">
            <span class="modal-icon">${type === 'star' ? '⭐' : renderResourceIconHtml('food', '🍖')}</span>
            <h3>${type === 'star' ? 'ยืนยันการปลุกพลังดาว' : 'ยืนยันการอัปเลเวล'}</h3>
          </div>
          <button type="button" class="modal-close-btn" id="btn-close-growth-modal" title="ปิดหน้าต่าง">✕</button>
        </div>

        <div class="growth-modal-body">
          <!-- Compact Pet Summary + Upgrade Step + BP -->
          <div class="growth-modal-pet-bar">
            <div class="modal-pet-avatar" style="border-color:${el?.color || '#ffd54f'};">
              ${spriteSet ? `<img src="${spriteSet.idle}" alt="${heroMeta.name}" class="modal-pet-sprite" />` : `<span>${el?.icon || '🐾'}</span>`}
            </div>
            <div class="modal-pet-info">
              <div class="modal-pet-name">
                <strong>${heroMeta.name}</strong>
                <span class="pet-card-rank rarity-${heroMeta.rarity}">${heroMeta.rarity}</span>
                <span class="modal-pet-elem" style="color:${el?.color || '#ffd54f'};">${el?.icon} ${el?.name}</span>
              </div>
              <div class="modal-upgrade-step-row">
                <span class="modal-upgrade-step">
                  ${type === 'star'
                    ? `<span class="step-from">★${heroData.stars}</span> ➔ <span class="step-to gold">★${heroData.stars + 1}</span>`
                    : `<span class="step-from">Lv.${heroData.level}</span> ➔ <span class="step-to green">Lv.${heroData.level + 1}</span>`
                  }
                </span>
                <span class="modal-bp-pill">⚡ BP ${currentBp.toLocaleString()} ➔ ${nextBp.toLocaleString()} <strong>(+${nextBp - currentBp})</strong></span>
              </div>
            </div>
          </div>

          <!-- Compact 2x2 Stat Diff Grid -->
          <div class="growth-modal-stats-box ${type === 'star' ? 'gold-glow' : ''}">
            <div class="growth-stats-grid">
              <div class="g-stat-item">
                <span class="g-stat-lbl">HP</span>
                <span class="g-stat-val">${Math.round(currentStats.maxHp)}➔${Math.round(nextStats.maxHp)}</span>
                <span class="g-stat-diff ${type === 'star' ? 'gold' : ''}">+${Math.round(nextStats.maxHp - currentStats.maxHp)}</span>
              </div>
              <div class="g-stat-item">
                <span class="g-stat-lbl">ATK</span>
                <span class="g-stat-val">${Math.round(currentStats.atk)}➔${Math.round(nextStats.atk)}</span>
                <span class="g-stat-diff ${type === 'star' ? 'gold' : ''}">+${Math.round(nextStats.atk - currentStats.atk)}</span>
              </div>
              <div class="g-stat-item">
                <span class="g-stat-lbl">DEF</span>
                <span class="g-stat-val">${Math.round(currentStats.def)}➔${Math.round(nextStats.def)}</span>
                <span class="g-stat-diff ${type === 'star' ? 'gold' : ''}">+${Math.round(nextStats.def - currentStats.def)}</span>
              </div>
              <div class="g-stat-item">
                <span class="g-stat-lbl">SPD</span>
                <span class="g-stat-val">${Math.round(currentStats.spd)}➔${Math.round(nextStats.spd)}</span>
                <span class="g-stat-diff ${type === 'star' ? 'gold' : ''}">+${(nextStats.spd - currentStats.spd).toFixed(1)}</span>
              </div>
              ${type === 'star' ? `
                <div class="g-stat-item">
                  <span class="g-stat-lbl">Max SP</span>
                  <span class="g-stat-val">${Math.round(currentStats.maxSp)}➔${Math.round(nextStats.maxSp)}</span>
                  <span class="g-stat-diff gold">+${Math.round(nextStats.maxSp - currentStats.maxSp)}</span>
                </div>
                <div class="g-stat-item">
                  <span class="g-stat-lbl">CRI/BLK/HIT/FLEE</span>
                  <span class="g-stat-val">โบนัสดาว</span>
                  <span class="g-stat-diff gold">+${heroData.stars + 1 === 5 ? 2 : 1}</span>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Compact Inline Cost Bar -->
          <div class="growth-modal-costs-box">
            <span class="costs-inline-label">🎒 ใช้:</span>
            <div class="growth-costs-list">
              ${costs.map(c => `
                <div class="g-cost-pill">
                  <span class="g-cost-name">${c.icon} ${c.name}</span>
                  <span class="g-cost-amount"><strong>${c.amount.toLocaleString()}</strong></span>
                  <span class="g-cost-rem">(${c.current.toLocaleString()}➔${(c.current - c.amount).toLocaleString()})</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="growth-modal-actions">
          <button type="button" class="btn btn-sm btn-outline" id="btn-cancel-growth">
            ยกเลิก
          </button>
          <button type="button" class="btn btn-sm ${type === 'star' ? 'btn-gold' : 'btn-success'}" id="btn-confirm-growth">
            ${type === 'star' ? '⭐ ยืนยันปลุกพลังดาว' : `${renderResourceIconHtml('food', '🍖')} ยืนยันอัปเลเวล`}
          </button>
        </div>
      </div>
    </div>
  `;

  const existingBackdrop = document.getElementById('growth-confirm-backdrop');
  if (existingBackdrop) existingBackdrop.remove();

  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  const modalEl = temp.firstElementChild as HTMLElement;
  root.appendChild(modalEl);

  const closeModal = () => {
    modalEl.remove();
  };

  modalEl.querySelector('#btn-close-growth-modal')?.addEventListener('click', closeModal);
  modalEl.querySelector('#btn-cancel-growth')?.addEventListener('click', closeModal);

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) closeModal();
  });

  modalEl.querySelector('#btn-confirm-growth')?.addEventListener('click', () => {
    closeModal();
    onConfirm();
  });
}

/** เปิด Modal เลือกสวมใส่หรือโยกย้ายเครื่องประดับ (Phase 2: Accessory Picker Modal with Zero-Friction Transfer) */
function openAccessoryPickerModal(
  container: HTMLElement,
  heroId: string,
  slot: AccessorySlot,
  onRefresh: () => void
) {
  const root = container.querySelector('#accessory-picker-modal-root') || document.body;
  const save = saveManager.getData();
  const heroMeta = HERO_MAP.get(heroId);
  const heroName = heroMeta ? heroMeta.name : heroId;
  const slotMeta = EQUIPMENT_SLOT_METAS.find(s => s.slot === slot)!;
  const items = equipmentManager.getEquippableItemsForSlot(slot, heroId, save);

  const modalHtml = `
    <div class="modal-backdrop accessory-picker-backdrop" id="accessory-picker-backdrop">
      <div class="accessory-picker-modal">
        <div class="picker-modal-header">
          <div class="picker-title-group">
            <span class="picker-title-icon">${slotMeta.icon}</span>
            <div class="picker-title-texts">
              <h3>เลือกสวมใส่: ${slotMeta.name}</h3>
              <p class="picker-subtitle">สำหรับ: <strong>${heroName}</strong> • พบในคลัง ${items.length} ชิ้น (${slotMeta.focusHint})</p>
            </div>
          </div>
          <button class="modal-close-btn" id="btn-close-accessory-modal" title="ปิดหน้าต่าง">✕</button>
        </div>

        <div class="picker-modal-body">
          ${items.length === 0 ? `
            <div class="picker-empty-state">
              <span class="empty-icon">🎒</span>
              <h4>ไม่มีเครื่องประดับประเภท ${slotMeta.subName} ในคลัง</h4>
              <p>สามารถหาได้รับจากการสำรวจด่านเนื้อเรื่อง ดันเจี้ยน หรือเปิดหีบสมบัติ</p>
            </div>
          ` : `
            <div class="picker-items-scroll-list">
              ${items.map(info => {
                const item = info.item;
                const statPills = formatAccessoryStatsList(item.baseStats);
                const setCfg = item.setId ? ACCESSORY_SETS[item.setId] : null;

                return `
                  <div class="picker-item-card rarity-${item.rarity} ${info.isEquippedInThisSlot ? 'is-current-slot' : ''}">
                    <div class="p-card-icon-box rarity-${item.rarity}">
                      <span class="p-card-icon">${renderAccessoryIconHtml(item.defId, item.icon || '💍')}</span>
                      <span class="p-card-enhance">+${item.enhanceLevel}</span>
                    </div>
                    <div class="p-card-details">
                      <div class="p-card-headline">
                        <strong class="p-card-name">${item.name}</strong>
                        ${item.enhanceLevel > 0 ? `<span class="p-card-plus">+${item.enhanceLevel}</span>` : ''}
                        <span class="p-card-rank rarity-${item.rarity}">${item.rarity}</span>
                        ${setCfg ? `<span class="p-card-set">✨ ${setCfg.name}</span>` : ''}
                      </div>
                      <div class="p-card-stats-row">
                        ${statPills.map(p => `<span class="p-stat-pill">${p}</span>`).join('')}
                        ${item.enchants?.map(e => {
                          const ti = e.tribeTarget ? getTribeInfo(e.tribeTarget) : null;
                          const tag = ti ? ` (${ti.icon} ${ti.shortName})` : e.sizeTarget ? ` (ไซส์ ${e.sizeTarget})` : '';
                          const sign = e.statKey === 'dmgRedFromTribe' || e.statKey === 'dmgRedFromSize' ? '-' : '+';
                          return `<span class="p-enchant-pill ${e.tribeTarget ? 'is-tribe-pill' : ''}">🔹 ${e.name}${tag}: ${sign}${e.value}${e.isPercentage ? '%' : ''}</span>`;
                        }).join('') || ''}
                      </div>
                      <div class="p-card-location-row">
                        ${info.isEquippedInThisSlot 
                          ? `<span class="loc-badge current">✅ สวมใส่อยู่ในช่องนี้</span>`
                          : info.isEquippedInOtherSlot
                          ? `<span class="loc-badge current-other">สวมใส่อยู่ในช่องอื่นของตัวนี้</span>`
                          : info.equippedHeroName
                          ? `<span class="loc-badge other">👤 สวมใส่โดย: <strong>${info.equippedHeroName}</strong></span>`
                          : `<span class="loc-badge free">📦 ว่างอยู่ในคลัง</span>`
                        }
                      </div>
                    </div>
                    <div class="p-card-actions">
                      ${info.isEquippedInThisSlot ? `
                        <button class="btn-picker-action unequip" data-action="picker-unequip" data-slot="${slot}">
                          ❌ ถอดออก
                        </button>
                      ` : info.equippedHeroId ? `
                        <button class="btn-picker-action transfer" data-action="picker-transfer" data-instance-id="${item.instanceId}" data-slot="${slot}" title="โยกย้ายทันทีโดยไม่มีค่าธรรมเนียม (Zero-Friction Gear Transfer)">
                          🔀 โยกย้ายทันที
                        </button>
                      ` : `
                        <button class="btn-picker-action equip" data-action="picker-equip" data-instance-id="${item.instanceId}" data-slot="${slot}">
                          ✨ สวมใส่
                        </button>
                      `}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <div class="picker-modal-footer">
          <button class="btn btn-outline" id="btn-cancel-accessory-modal">
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  `;

  const existing = root.querySelector('#accessory-picker-backdrop');
  if (existing) existing.remove();

  const temp = document.createElement('div');
  temp.innerHTML = modalHtml;
  const modalEl = temp.firstElementChild as HTMLElement;
  root.appendChild(modalEl);

  const closeModal = () => {
    modalEl.remove();
  };

  modalEl.querySelector('#btn-close-accessory-modal')?.addEventListener('click', closeModal);
  modalEl.querySelector('#btn-cancel-accessory-modal')?.addEventListener('click', closeModal);

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) closeModal();
  });

  // สวมใส่ (Equip)
  modalEl.querySelectorAll('[data-action="picker-equip"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const instId = (btn as HTMLElement).dataset.instanceId;
      if (!instId) return;
      const s = saveManager.getData();
      const item = s.inventory.accessories?.[instId];
      saveManager.setHeroEquippedAccessory(heroId, slot, instId);
      showToast(item ? `สวมใส่ ${item.name} เรียบร้อยแล้ว` : 'สวมใส่เรียบร้อยแล้ว', 'success');
      closeModal();
      onRefresh();
    });
  });

  // โยกย้าย (Zero-Friction Transfer)
  modalEl.querySelectorAll('[data-action="picker-transfer"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const instId = (btn as HTMLElement).dataset.instanceId;
      if (!instId) return;
      const s = saveManager.getData();
      const item = s.inventory.accessories?.[instId];
      saveManager.setHeroEquippedAccessory(heroId, slot, instId);
      showToast(item ? `✨ โยกย้าย ${item.name} มายัง ${heroName} เรียบร้อยแล้ว (Zero-Friction)` : 'โยกย้ายเรียบร้อยแล้ว', 'success');
      closeModal();
      onRefresh();
    });
  });

  // ถอดออก (Unequip)
  modalEl.querySelectorAll('[data-action="picker-unequip"]').forEach(btn => {
    btn.addEventListener('click', () => {
      saveManager.setHeroEquippedAccessory(heroId, slot, undefined);
      showToast('ถอดเครื่องประดับเรียบร้อยแล้ว', 'info');
      closeModal();
      onRefresh();
    });
  });
}

/**
 * หน้าต่างโมดอลโยกย้ายและสลับเซ็ตเครื่องประดับแบบไร้แรงเสียดทาน (Zero-Friction Gear Transfer Modal)
 */
function openGearTransferModal(
  container: HTMLElement,
  currentHeroId: string,
  onRefresh: () => void
) {
  const root = container.querySelector('#accessory-picker-modal-root') || document.body;
  const save = saveManager.getData();
  const currentHeroMeta = HERO_MAP.get(currentHeroId);
  const currentHeroData = save.ownedHeroes[currentHeroId];
  if (!currentHeroMeta || !currentHeroData) return;

  // รายชื่อสัตว์เลี้ยงตัวอื่นทั้งหมดในคลัง
  const otherHeroes = Object.keys(save.ownedHeroes)
    .filter(hId => hId !== currentHeroId)
    .map(hId => {
      const meta = HERO_MAP.get(hId);
      const data = save.ownedHeroes[hId];
      const eq = data.equippedAccessories || {};
      const slots: AccessorySlot[] = ['bracelet', 'necklace', 'ring_left', 'ring_right'];
      const eqCount = slots.filter(s => eq[s]).length;
      return {
        id: hId,
        name: meta ? meta.name : hId,
        element: meta ? meta.element : 'neutral',
        level: data.level,
        stars: data.stars,
        eqCount,
      };
    });

  if (otherHeroes.length === 0) {
    showToast('คุณมีสัตว์เลี้ยงเพียงตัวเดียวในคลัง ไม่สามารถโยกย้ายอุปกรณ์ข้ามตัวได้', 'info');
    return;
  }

  let selectedTargetId = otherHeroes[0].id;

  const modalEl = document.createElement('div');
  modalEl.id = 'gear-transfer-modal-wrapper';

  const updateModalContent = () => {
    const currentEquipped = equipmentManager.getHeroEquipped(currentHeroId, save);
    const targetEquipped = equipmentManager.getHeroEquipped(selectedTargetId, save);
    const targetHeroMeta = HERO_MAP.get(selectedTargetId);
    const targetHeroData = save.ownedHeroes[selectedTargetId];

    const slots: AccessorySlot[] = ['bracelet', 'necklace', 'ring_left', 'ring_right'];
    const currentCount = slots.filter(s => currentEquipped[s]).length;
    const targetCount = slots.filter(s => targetEquipped[s]).length;
    const isSwapMode = targetCount > 0;

    const currentSets = equipmentManager.getHeroActiveSetBonuses(currentHeroId, save);
    const targetSets = equipmentManager.getHeroActiveSetBonuses(selectedTargetId, save);

    modalEl.innerHTML = `
      <div class="modal-backdrop gear-transfer-backdrop" id="gear-transfer-backdrop">
        <div class="gear-transfer-modal">
          <div class="transfer-modal-header">
            <div class="transfer-title-group">
              <span class="transfer-title-icon">🔀</span>
              <div class="transfer-title-texts">
                <h3>โยกย้ายและสลับเซ็ตเครื่องประดับ (Zero-Friction Gear Transfer)</h3>
                <p class="transfer-subtitle">
                  สลับหรือโอนย้ายเครื่องประดับทั้ง 4 ช่องในคลิกเดียว • <strong>ฟรี 0 Gold / 0 Crystals ไม่ผูกมัดตัวละคร (No Soulbound)</strong>
                </p>
              </div>
            </div>
            <button class="modal-close-btn" id="btn-close-transfer-modal" title="ปิดหน้าต่าง">✕</button>
          </div>

          <div class="transfer-modal-body">
            <!-- Source Hero Card (Current) -->
            <div class="transfer-hero-column source-column">
              <div class="transfer-hero-header">
                <span class="column-role-tag">สัตว์เลี้ยงต้นทาง (Current)</span>
                <div class="hero-id-badge">
                  <span class="hero-name-txt">${currentHeroMeta.name}</span>
                  <span class="hero-lvl-txt">Lv.${currentHeroData.level} ★${currentHeroData.stars}</span>
                </div>
              </div>
              <div class="transfer-gear-preview">
                <div class="transfer-gear-title">เครื่องประดับที่สวมใส่อยู่ (${currentCount}/4 ชิ้น)</div>
                <div class="transfer-gear-items-list">
                  ${EQUIPMENT_SLOT_METAS.map(m => {
                    const it = currentEquipped[m.slot];
                    if (!it) {
                      return `<div class="transfer-slot-pill empty"><span class="slot-mini-ico">${m.icon}</span> <span class="slot-mini-name">${m.subName}:</span> <span class="val-empty">ว่าง</span></div>`;
                    }
                    const setBadge = it.setId ? `[${ACCESSORY_SETS[it.setId]?.name.split(' ')[0] || it.setId}]` : '';
                    return `
                      <div class="transfer-slot-pill filled rarity-${it.rarity}">
                        <span class="slot-mini-ico">${it.icon || m.icon}</span>
                        <span class="slot-mini-name">${it.name}</span>
                        <span class="slot-mini-enh">+${it.enhanceLevel}</span>
                        ${it.isLocked ? '<span class="lock-mini-badge" title="ล็อกไว้">🔒</span>' : ''}
                        ${setBadge ? `<span class="set-mini-badge">${setBadge}</span>` : ''}
                      </div>
                    `;
                  }).join('')}
                </div>
                ${currentSets.length > 0 ? `
                  <div class="transfer-active-sets-summary">
                    ${currentSets.map(sb => `
                      <span class="active-set-tag ${sb.active4pc ? 'full' : 'half'}">
                        ✨ ${sb.config.name.split(' ')[0]} (${sb.count}/4)
                      </span>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            </div>

            <!-- Direction Indicator Center Divider -->
            <div class="transfer-center-divider">
              <div class="transfer-mode-badge ${isSwapMode ? 'swap' : 'transfer'}">
                <span class="mode-icon">${isSwapMode ? '🔁' : '➡️'}</span>
                <span class="mode-text">${isSwapMode ? 'สลับเซ็ตอุปกรณ์' : 'โอนย้ายอุปกรณ์'}</span>
              </div>
              <div class="transfer-cost-pill">
                <span class="cost-free-badge">🪙 ฟรี 0 Gold • 💎 0 Crystals</span>
              </div>
              <div class="transfer-arrow-visual">${isSwapMode ? '⇄' : '→'}</div>
            </div>

            <!-- Target Hero Column -->
            <div class="transfer-hero-column target-column">
              <div class="transfer-hero-header">
                <span class="column-role-tag">สัตว์เลี้ยงเป้าหมาย (Target)</span>
                <div class="target-selector-wrapper">
                  <select id="transfer-target-select" class="transfer-target-select">
                    ${otherHeroes.map(h => `
                      <option value="${h.id}" ${h.id === selectedTargetId ? 'selected' : ''}>
                        ${h.name} (Lv.${h.level} ★${h.stars}) [สวมอยู่ ${h.eqCount}/4 ชิ้น]
                      </option>
                    `).join('')}
                  </select>
                </div>
              </div>
              <div class="transfer-gear-preview">
                <div class="transfer-gear-title">เครื่องประดับที่สวมใส่อยู่ (${targetCount}/4 ชิ้น)</div>
                <div class="transfer-gear-items-list">
                  ${EQUIPMENT_SLOT_METAS.map(m => {
                    const it = targetEquipped[m.slot];
                    if (!it) {
                      return `<div class="transfer-slot-pill empty"><span class="slot-mini-ico">${m.icon}</span> <span class="slot-mini-name">${m.subName}:</span> <span class="val-empty">ว่าง</span></div>`;
                    }
                    const setBadge = it.setId ? `[${ACCESSORY_SETS[it.setId]?.name.split(' ')[0] || it.setId}]` : '';
                    return `
                      <div class="transfer-slot-pill filled rarity-${it.rarity}">
                        <span class="slot-mini-ico">${it.icon || m.icon}</span>
                        <span class="slot-mini-name">${it.name}</span>
                        <span class="slot-mini-enh">+${it.enhanceLevel}</span>
                        ${it.isLocked ? '<span class="lock-mini-badge" title="ล็อกไว้">🔒</span>' : ''}
                        ${setBadge ? `<span class="set-mini-badge">${setBadge}</span>` : ''}
                      </div>
                    `;
                  }).join('')}
                </div>
                ${targetSets.length > 0 ? `
                  <div class="transfer-active-sets-summary">
                    ${targetSets.map(sb => `
                      <span class="active-set-tag ${sb.active4pc ? 'full' : 'half'}">
                        ✨ ${sb.config.name.split(' ')[0]} (${sb.count}/4)
                      </span>
                    `).join('')}
                  </div>
                ` : ''}
              </div>
            </div>
          </div>

          <!-- Policy Guarantee Callout -->
          <div class="transfer-policy-callout">
            <span class="policy-icon">🛡️</span>
            <div class="policy-text">
              <strong>นโยบายไร้แรงเสียดทาน (Zero-Friction Guarantee):</strong>
              โยกย้ายและสลับเครื่องประดับได้ทันทีโดยไม่เสียเงินหรือคริสตัล ไม่สูญเสียระดับการตีบวก (+1..+12) หรือออปชั่นมนตราที่สลักไว้ และไอเทมที่ติดสถานะล็อก 🔒 ยังคงได้รับการปกป้องอย่างปลอดภัย 100%
            </div>
          </div>

          <div class="transfer-modal-footer">
            <button class="btn btn-outline" id="btn-transfer-cancel">ยกเลิก</button>
            <button class="btn-transfer-confirm ${currentCount === 0 && targetCount === 0 ? 'disabled' : ''}" id="btn-transfer-confirm" ${currentCount === 0 && targetCount === 0 ? 'disabled' : ''}>
              ${isSwapMode ? '🔁 ยืนยันการสลับเซ็ตอุปกรณ์' : '⚡ ยืนยันการโอนย้ายอุปกรณ์'}
            </button>
          </div>
        </div>
      </div>
    `;

    // ผูกเหตุการณ์ปุ่มต่างๆ
    const closeModal = () => {
      window.removeEventListener('keydown', handleKey);
      modalEl.remove();
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', handleKey);

    modalEl.querySelector('#gear-transfer-backdrop')?.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).id === 'gear-transfer-backdrop') closeModal();
    });

    modalEl.querySelector('#btn-close-transfer-modal')?.addEventListener('click', closeModal);
    modalEl.querySelector('#btn-transfer-cancel')?.addEventListener('click', closeModal);

    const sel = modalEl.querySelector('#transfer-target-select') as HTMLSelectElement | null;
    sel?.addEventListener('change', () => {
      if (sel.value) {
        selectedTargetId = sel.value;
        updateModalContent();
      }
    });

    modalEl.querySelector('#btn-transfer-confirm')?.addEventListener('click', () => {
      if (currentCount === 0 && targetCount === 0) return;
      const res = saveManager.transferAllAccessories(currentHeroId, selectedTargetId);
      if (res.success) {
        showToast(`🔀 ${res.message}`, 'success');
        closeModal();
        onRefresh();
      } else {
        showToast(res.message, 'error');
      }
    });
  };

  updateModalContent();
  root.appendChild(modalEl);
}

/** ผูกเหตุการณ์หน้ารายละเอียดสัตว์เลี้ยงสไตล์ MMORPG */
function bindPetDetailEvents(
  container: HTMLElement,
  onRosterChanged: () => void,
  onNavigateToSkillBoard?: (heroId: string) => void
) {
  // 1. ปุ่มย้อนกลับคลังสัตว์เลี้ยง (ทั้งแถบบน และปุ่มในพาเนลซ้าย)
  container.querySelectorAll('#btn-pet-detail-back, #btn-pet-preview-back').forEach(btn => {
    btn.addEventListener('click', () => {
      petViewState.viewMode = 'collection';
      onRosterChanged();
    });
  });

  // 2. ปุ่มสัตว์ก่อนหน้า (Prev Hero)
  container.querySelector('#btn-pet-detail-prev')?.addEventListener('click', () => {
    const save = saveManager.getData();
    const ownedHeroesList = Object.values(save.ownedHeroes);
    const mainId = save.activeTeam1v1.mainHeroId;
    const backupId = save.activeTeam1v1.backupHeroId;
    const filteredList = getFilteredAndSortedHeroes(ownedHeroesList, save, mainId, backupId);
    if (filteredList.length === 0) return;
    const currentIndex = filteredList.findIndex(h => h.heroId === petViewState.selectedHeroId);
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : filteredList.length - 1;
    petViewState.selectedHeroId = filteredList[prevIndex].heroId;
    onRosterChanged();
  });

  // 3. ปุ่มสัตว์ถัดไป (Next Hero)
  container.querySelector('#btn-pet-detail-next')?.addEventListener('click', () => {
    const save = saveManager.getData();
    const ownedHeroesList = Object.values(save.ownedHeroes);
    const mainId = save.activeTeam1v1.mainHeroId;
    const backupId = save.activeTeam1v1.backupHeroId;
    const filteredList = getFilteredAndSortedHeroes(ownedHeroesList, save, mainId, backupId);
    if (filteredList.length === 0) return;
    const currentIndex = filteredList.findIndex(h => h.heroId === petViewState.selectedHeroId);
    const nextIndex = currentIndex < filteredList.length - 1 ? currentIndex + 1 : 0;
    petViewState.selectedHeroId = filteredList[nextIndex].heroId;
    onRosterChanged();
  });

  // 4. สลับ Tab ใน Pet Detail
  container.querySelectorAll('.pet-detail-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = (btn as HTMLElement).dataset.tab as PetDetailTab;
      if (tab) {
        petViewState.activeTab = tab;
        onRosterChanged();
      }
    });
  });

  // 5. ตั้งเป็นตัวหลัก
  container.querySelectorAll('.pet-preview-actions .btn-set-main').forEach(btn => {
    btn.addEventListener('click', () => {
      const heroId = (btn as HTMLElement).dataset.heroId;
      if (!heroId) return;
      const save = saveManager.getData();
      if (save.activeTeam1v1.mainHeroId === heroId) return;
      const backupId = save.activeTeam1v1.backupHeroId === heroId ? save.activeTeam1v1.mainHeroId : save.activeTeam1v1.backupHeroId;
      saveManager.setActiveTeam1v1(heroId, backupId);
      const meta = HERO_MAP.get(heroId);
      showToast(`⚔️ ตั้งค่า ${meta?.name || heroId} เป็นนักสู้ตัวหลักประจำทีม 1v1 แล้ว`, 'info');
      onRosterChanged();
    });
  });

  // 6. ตั้งเป็นตัวสำรอง
  container.querySelectorAll('.pet-preview-actions .btn-set-backup').forEach(btn => {
    btn.addEventListener('click', () => {
      const heroId = (btn as HTMLElement).dataset.heroId;
      if (!heroId) return;
      const save = saveManager.getData();
      if (save.activeTeam1v1.backupHeroId === heroId) return;
      const mainId = save.activeTeam1v1.mainHeroId === heroId ? save.activeTeam1v1.backupHeroId : save.activeTeam1v1.mainHeroId;
      saveManager.setActiveTeam1v1(mainId, heroId);
      const meta = HERO_MAP.get(heroId);
      showToast(`🛡️ ตั้งค่า ${meta?.name || heroId} เป็นนักสู้ตัวสำรองประจำทีม 1v1 แล้ว`, 'info');
      onRosterChanged();
    });
  });

  // 7. อัปเลเวลใน Tab Growth (คลิกแล้วอัปเลเวลทันทีโดยไม่ต้องเปิด Modal ยืนยันซ้ำ)
  container.querySelectorAll('.pet-tab-growth .btn-hero-level-up').forEach(btn => {
    btn.addEventListener('click', () => {
      const heroId = (btn as HTMLElement).dataset.heroId;
      if (!heroId) return;
      const save = saveManager.getData();
      const heroMeta = HERO_MAP.get(heroId);
      const heroData = save.ownedHeroes[heroId];
      if (!heroMeta || !heroData) return;

      if (heroData.level >= getHeroMaxLevel(heroData.rebirthCount || 0, heroData.stars || 1)) {
        showToast('✨ สัตว์เลี้ยงตัวนี้เลเวลสูงสุดแล้ว', 'info');
        return;
      }

      const cost = getLevelUpCost(heroData.level);
      if (save.inventory.food < cost.food || save.inventory.gold < cost.gold) {
        showToast('❌ เสบียงหรือเหรียญทองไม่เพียงพอสำหรับการอัปเลเวล', 'error');
        return;
      }

      const res = saveManager.levelUpHero(heroId);
      if (res.success) {
        showToast(`🎉 ${heroMeta.name} เลเวลอัปเป็น Lv.${res.newLevel}! สเตตัสและ BP เพิ่มขึ้นแล้ว`, 'success');
        onRosterChanged();
      } else {
        showToast(`❌ ไม่สามารถอัปเลเวลได้: ${res.error}`, 'error');
      }
    });
  });

  // 7.4 ส่ง/ถอดสัตว์เลี้ยงเข้าแคมป์ฝึก Idle EXP โดยตรงจากหน้าพัฒนา
  container.querySelectorAll('.pet-tab-growth .btn-hero-toggle-idle-train').forEach(btn => {
    btn.addEventListener('click', () => {
      const heroId = (btn as HTMLElement).dataset.heroId;
      if (!heroId) return;
      const res = idleManager.toggleTrainingHero(heroId);
      showToast(res.message, res.ok ? 'success' : 'info');
      onRosterChanged();
    });
  });

  // 7.5 คืนค่าอัปเลเวลสัตว์เลี้ยง (Reset Level ➔ Lv.1 พร้อมคืนเสบียงสัตว์ป่า + เหรียญทอง 100%)
  container.querySelectorAll('.pet-tab-growth .btn-hero-reset-level').forEach(btn => {
    btn.addEventListener('click', () => {
      const heroId = (btn as HTMLElement).dataset.heroId;
      if (!heroId) return;
      const save = saveManager.getData();
      const heroMeta = HERO_MAP.get(heroId);
      const heroData = save.ownedHeroes[heroId];
      if (!heroMeta || !heroData || heroData.level <= 1) return;

      const refund = getCumulativeLevelUpCost(heroData.level);
      const el = ELEMENT_MAP.get(heroMeta.element);
      const spriteSet = getPetSpriteSet(heroId);

      const existing = document.getElementById('reset-level-confirm-backdrop');
      if (existing) existing.remove();

      const modalHtml = `
        <div class="growth-confirm-backdrop reset-level-backdrop" id="reset-level-confirm-backdrop">
          <div class="growth-confirm-modal reset-level-modal">
            <div class="modal-header reset-level-header">
              <div class="reset-level-title-group">
                <span class="reset-level-icon">🔄</span>
                <h3>ยืนยันการคืนค่าเลเวลสัตว์เลี้ยง</h3>
              </div>
              <button type="button" class="btn-close-modal" id="btn-close-reset-level" aria-label="ปิดหน้าต่าง">✕</button>
            </div>

            <div class="modal-body reset-level-body">
              <div class="reset-level-pet-bar">
                <div class="reset-level-pet-avatar" style="border-color:${el?.color || '#d97706'};">
                  ${spriteSet ? `<img src="${spriteSet.idle}" alt="${heroMeta.name}" class="reset-level-pet-sprite" />` : `<span class="reset-level-pet-fallback">${el?.icon || '🐾'}</span>`}
                </div>
                <div class="reset-level-pet-info">
                  <div class="reset-level-pet-name">
                    <strong>${heroMeta.name}</strong>
                    <span class="badge-rarity r-${heroMeta.rarity}">${heroMeta.rarity}</span>
                  </div>
                  <div class="reset-level-pet-meta">
                    <span class="rl-lv-pill">Lv.${heroData.level} ➔ <strong>Lv.1</strong></span>
                    <span class="rl-star-pill">★${heroData.stars}</span>
                  </div>
                </div>
              </div>

              <div class="reset-level-refund-box">
                <div class="reset-level-refund-title">🎁 ทรัพยากรที่จะได้รับคืนทั้งหมด (100%)</div>
                <div class="reset-level-refund-chips">
                  <span class="reset-refund-chip">
                    ${renderResourceIconHtml('food', '🍖')} เสบียงสัตว์ป่า <strong>+${refund.food.toLocaleString()}</strong>
                  </span>
                  <span class="reset-refund-chip">
                    ${renderResourceIconHtml('gold', '🪙')} เหรียญทอง <strong>+${refund.gold.toLocaleString()}</strong>
                  </span>
                </div>
              </div>

              <div class="reset-level-note">
                ⭐ ระดับดาว (★${heroData.stars}), สกิลที่ติดตั้ง และเครื่องประดับทั้งหมดจะยังคงอยู่ครบถ้วน
              </div>
            </div>

            <div class="modal-footer reset-level-footer">
              <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-cancel-reset-level">ยกเลิก</button>
              <button type="button" class="btn btn-sm btn-gold" id="btn-confirm-reset-level">🔄 ยืนยันคืนค่าเลเวล</button>
            </div>
          </div>
        </div>
      `;

      const temp = document.createElement('div');
      temp.innerHTML = modalHtml;
      const modalEl = temp.firstElementChild as HTMLElement;
      document.body.appendChild(modalEl);

      const closeModal = () => modalEl.remove();
      modalEl.querySelector('#btn-close-reset-level')?.addEventListener('click', closeModal);
      modalEl.querySelector('#btn-cancel-reset-level')?.addEventListener('click', closeModal);
      modalEl.addEventListener('click', (e) => {
        if (e.target === modalEl) closeModal();
      });

      modalEl.querySelector('#btn-confirm-reset-level')?.addEventListener('click', () => {
        const res = saveManager.resetHeroLevel(heroId);
        closeModal();
        if (res.success) {
          showToast(
            `🔄 คืนค่าเลเวล ${heroMeta.name} (Lv.${res.previousLevel} ➔ Lv.1) สำเร็จ! คืนเสบียง +${(res.refundedFood || 0).toLocaleString()} และทอง +${(res.refundedGold || 0).toLocaleString()}`,
            'success'
          );
          onRosterChanged();
        } else {
          showToast(`❌ ไม่สามารถคืนค่าเลเวลได้: ${res.error}`, 'error');
        }
      });
    });
  });

  // 8. อัปดาวใน Tab Growth (เปิด Modal ยืนยันก่อนหักเศษวิญญาณ)
  container.querySelectorAll('.pet-tab-growth .btn-hero-star-up').forEach(btn => {
    btn.addEventListener('click', () => {
      const heroId = (btn as HTMLElement).dataset.heroId;
      if (!heroId) return;
      const save = saveManager.getData();
      const heroMeta = HERO_MAP.get(heroId);
      const heroData = save.ownedHeroes[heroId];
      if (!heroMeta || !heroData) return;

      if (heroData.stars >= MAX_HERO_STARS) {
        showToast('🌟 สัตว์เลี้ยงตัวนี้ระดับดาวสูงสุดแล้ว', 'info');
        return;
      }

      const nextStar = heroData.stars + 1;
      const cost = STAR_UPGRADE_COSTS[nextStar] || 50;
      const currentShards = save.inventory.shards[heroId] || 0;
      if (currentShards < cost) {
        showToast('❌ เศษวิญญาณไม่เพียงพอสำหรับการปลุกพลังดาว', 'error');
        return;
      }

      const accStats = computeHeroEquippedAccessoryStats(heroId, save);
      const currentStats = computeHeroStats(heroId, heroData.level, heroData.stars, true, accStats, heroData.rebirthCount || 0);
      const nextStats = computeHeroStats(heroId, heroData.level, nextStar, true, accStats, heroData.rebirthCount || 0);

      openGrowthConfirmModal(container, {
        type: 'star',
        heroId,
        heroMeta,
        heroData,
        currentStats,
        nextStats,
        costs: [
          { name: 'เศษวิญญาณ (Shards)', icon: '🧩', amount: cost, current: currentShards },
        ],
        onConfirm: () => {
          const res = saveManager.starUpHero(heroId);
          if (res.success) {
            showToast(`⭐ ปลุกพลังดาว! ${heroMeta.name} เลื่อนขั้นเป็น ★${res.newStars}! พลังเพิ่มขึ้นอย่างมหาศาล`, 'gold');
            onRosterChanged();
          } else {
            showToast(`❌ ไม่สามารถปลุกพลังดาวได้: ${res.error}`, 'error');
          }
        },
      });
    });
  });

  // 9. เลือกสกิลใน Tab Skills
  container.querySelectorAll('.pet-tab-skills .r-skill-row-item').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const heroId = (el as HTMLElement).dataset.heroId;
      const slotIdx = Number((el as HTMLElement).dataset.slotIdx);
      if (heroId && !isNaN(slotIdx)) {
        const modalContainer = container.querySelector('#skill-picker-modal-root') ? container : document.body;
        openSkillPickerModal(modalContainer, heroId, slotIdx, () => {
          onRosterChanged();
        });
      }
    });
  });

  container.querySelectorAll('.pet-tab-skills .btn-goto-skill-board').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const heroId = (el as HTMLElement).dataset.heroId;
      if (!heroId) return;
      const save = saveManager.getData();
      const heroData = save.ownedHeroes[heroId];
      const emptyIdx = heroData ? heroData.customSkills.findIndex(s => !s) : -1;
      const targetSlot = emptyIdx !== -1 ? emptyIdx : 0;
      const modalContainer = container.querySelector('#skill-picker-modal-root') ? container : document.body;
      openSkillPickerModal(modalContainer, heroId, targetSlot, () => {
        onRosterChanged();
      });
    });
  });

  // 10.1 ปุ่มจัดเรียงสกิลอัตโนมัติ (Auto-Equip Skills) ใน Tab Skills
  container.querySelectorAll('.pet-tab-skills .btn-auto-equip-skills').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const heroId = (el as HTMLElement).dataset.heroId;
      if (!heroId) return;

      const res = autoEquipHeroSkills(heroId);
      if (res.success) {
        if (res.changed) {
          showToast(res.message, 'gold');
        } else {
          showToast(res.message, 'info');
        }
        onRosterChanged();
      } else {
        showToast(`❌ ${res.message || res.error}`, 'error');
      }
    });
  });

  // 11. ปุ่มสลับดูท่าทาง 2D Pixel Art Sprite (Idle / Attack / Hit) ในหน้า Pet Detail
  container.querySelectorAll('.btn-pose-preview').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pose = ((btn as HTMLElement).dataset.pose || 'idle') as PetSpritePose;
      const spriteImg = container.querySelector('#pet-detail-preview-sprite') as HTMLImageElement | null;
      if (!spriteImg) return;

      container.querySelectorAll('.btn-pose-preview').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const nextSrc =
        pose === 'attack'
          ? spriteImg.dataset.attackSrc
          : pose === 'hit'
          ? spriteImg.dataset.hitSrc
          : spriteImg.dataset.idleSrc;
      if (nextSrc && spriteImg.getAttribute('src') !== nextSrc) {
        spriteImg.setAttribute('src', nextSrc);
      }

      spriteImg.classList.remove('pose-idle', 'pose-attack', 'pose-hit');
      void spriteImg.offsetWidth;
      spriteImg.classList.add(`pose-${pose}`);
    });
  });

  // 11.1 จัดการเหตุการณ์ในแท็บอุปกรณ์เครื่องประดับ (Tab 6: Equipment Split Inspector Events)
  const bindEquipmentInspectorActions = (inspectorRoot: HTMLElement | null) => {
    if (!inspectorRoot) return;

    inspectorRoot.querySelectorAll('[data-action="open-workshop-modal"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const instanceId = (btn as HTMLElement).dataset.instanceId;
        if (!instanceId) return;
        openWorkshopModal(container, instanceId, () => {
          onRosterChanged();
        });
      });
    });

    inspectorRoot.querySelectorAll('[data-action="open-crafting-workshop"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openWorkshopModal(container, null, () => {
          onRosterChanged();
        }, 'craft');
      });
    });

    inspectorRoot.querySelectorAll('[data-action="open-accessory-picker"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slot = (btn as HTMLElement).dataset.slot as AccessorySlot;
        if (!slot || !petViewState.selectedHeroId) return;
        openAccessoryPickerModal(container, petViewState.selectedHeroId, slot, () => {
          onRosterChanged();
        });
      });
    });

    inspectorRoot.querySelectorAll('[data-action="unequip-accessory"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slot = (btn as HTMLElement).dataset.slot as AccessorySlot;
        if (!slot || !petViewState.selectedHeroId) return;
        saveManager.setHeroEquippedAccessory(petViewState.selectedHeroId, slot, undefined);
        petViewState.isEquipmentDetailModalOpen = false;
        showToast('ถอดเครื่องประดับเรียบร้อยแล้ว', 'info');
        onRosterChanged();
      });
    });
  };

  const equipInspectorPanel = container.querySelector<HTMLElement>('#equip-inspector-panel');
  bindEquipmentInspectorActions(equipInspectorPanel);

  // ปิด Modal รายละเอียดช่องอุปกรณ์
  const closeEquipSlotModal = () => {
    petViewState.isEquipmentDetailModalOpen = false;
    onRosterChanged();
  };
  container.querySelector('#btn-close-equip-slot-modal')?.addEventListener('click', (e) => {
    e.stopPropagation();
    closeEquipSlotModal();
  });
  const equipSlotBackdrop = container.querySelector('#equip-slot-detail-modal-backdrop');
  equipSlotBackdrop?.addEventListener('click', (e) => {
    if (e.target === equipSlotBackdrop) {
      closeEquipSlotModal();
    }
  });

  // คลิกเลือกช่องอุปกรณ์ในรายการ -> เปิด Modal แสดงรายละเอียดและปุ่มดำเนินการ
  container.querySelectorAll<HTMLButtonElement>('[data-action="select-equip-slot"]').forEach(tileBtn => {
    tileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const slot = tileBtn.dataset.slot as AccessorySlot;
      if (!slot || !petViewState.selectedHeroId) return;

      petViewState.selectedEquipmentSlot = slot;
      petViewState.isEquipmentDetailModalOpen = true;
      onRosterChanged();
    });
  });

  // ปุ่มเปิดโต๊ะคราฟท์จาก Quick Toolbar
  container.querySelector('.equipment-quick-toolbar [data-action="open-crafting-workshop"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openWorkshopModal(container, null, () => {
      onRosterChanged();
    }, 'craft');
  });

  // ปุ่มสวมใส่อัตโนมัติ (Auto-Equip)
  container.querySelector('#btn-pet-pick-held-item')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!petViewState.selectedHeroId) return;
    openHeroHeldItemPickerModal(petViewState.selectedHeroId, onRosterChanged);
  });

  container.querySelector('#btn-pet-open-team-held-items')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openTeamHeldItemsManagerModal(onRosterChanged);
  });

  container.querySelector('[data-action="auto-equip-accessories"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!petViewState.selectedHeroId) return;
    const save = saveManager.getData();
    const res = equipmentManager.autoEquip(petViewState.selectedHeroId, save);
    if (res.success) {
      saveManager.save();
      showToast(`⚡ ${res.message}`, 'success');
      onRosterChanged();
    } else {
      showToast(res.message, 'info');
    }
  });

  // ปุ่มเปิดหน้าต่างโยกย้าย/สลับเซ็ตเครื่องประดับ (Zero-Friction Gear Transfer)
  container.querySelector('[data-action="open-transfer-modal"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!petViewState.selectedHeroId) return;
    openGearTransferModal(container, petViewState.selectedHeroId, () => {
      onRosterChanged();
    });
  });

  // ปุ่มสลับแหวนซ้าย-ขวา (Swap Rings)
  container.querySelector('[data-action="swap-hero-rings"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!petViewState.selectedHeroId) return;
    const save = saveManager.getData();
    const res = equipmentManager.swapRings(petViewState.selectedHeroId, save);
    if (res.success) {
      saveManager.save();
      showToast(`🔄 ${res.message}`, 'info');
      onRosterChanged();
    } else {
      showToast(res.message, 'info');
    }
  });

  // ปุ่มถอดเครื่องประดับทั้งหมด (Unequip All)
  container.querySelector('[data-action="unequip-all-accessories"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!petViewState.selectedHeroId) return;
    const save = saveManager.getData();
    const res = equipmentManager.unequipAll(petViewState.selectedHeroId, save);
    if (res.unequippedCount > 0) {
      saveManager.save();
      showToast(`🗑️ ${res.message}`, 'info');
      onRosterChanged();
    } else {
      showToast(res.message, 'info');
    }
  });

  // ปุ่มลัดไปที่แท็บคลังเก็บของ
  container.querySelector('[data-action="goto-inventory-accessories"]')?.addEventListener('click', (e) => {
    e.stopPropagation();
    const invBtn = document.querySelector('.nav-tab-btn[data-tab="inventory"]') as HTMLButtonElement | null;
    if (invBtn) {
      invBtn.click();
    } else {
      showToast('เปิดแท็บคลังเก็บของที่เมนูด้านบน', 'info');
    }
  });

  // 12. Keyboard Navigation (ArrowLeft / ArrowRight / Escape)
  if (activeDetailKeyHandler) {
    window.removeEventListener('keydown', activeDetailKeyHandler);
  }

  activeDetailKeyHandler = (e: KeyboardEvent) => {
    // หากมี modal เปิดอยู่ ให้ Esc ปิด modal ก่อน
    const confirmModal = container.querySelector('#growth-confirm-backdrop');
    if (confirmModal) {
      if (e.key === 'Escape') {
        confirmModal.remove();
        e.preventDefault();
      }
      return;
    }

    const wsModal = container.querySelector('#workshop-backdrop') || document.querySelector('#workshop-backdrop');
    if (wsModal) {
      if (e.key === 'Escape') {
        wsModal.remove();
        e.preventDefault();
      }
      return;
    }

    const accModal = container.querySelector('#accessory-picker-backdrop');
    if (accModal) {
      if (e.key === 'Escape') {
        accModal.remove();
        e.preventDefault();
      }
      return;
    }

    const pickerModal = container.querySelector('#picker-backdrop');
    if (pickerModal) {
      if (e.key === 'Escape') {
        pickerModal.remove();
        e.preventDefault();
      }
      return;
    }

    if (e.key === 'ArrowLeft') {
      const prevBtn = container.querySelector('#btn-pet-detail-prev') as HTMLButtonElement | null;
      if (prevBtn && !prevBtn.disabled) {
        prevBtn.click();
        e.preventDefault();
      }
    } else if (e.key === 'ArrowRight') {
      const nextBtn = container.querySelector('#btn-pet-detail-next') as HTMLButtonElement | null;
      if (nextBtn && !nextBtn.disabled) {
        nextBtn.click();
        e.preventDefault();
      }
    } else if (e.key === 'Escape') {
      petViewState.viewMode = 'collection';
      onRosterChanged();
      e.preventDefault();
    }
  };

  window.addEventListener('keydown', activeDetailKeyHandler);
}

/** ผูกเหตุการณ์หน้าคลังสัตว์เลี้ยง (Master-Detail Sidebar & Filters) */
function bindPetCollectionEvents(
  container: HTMLElement,
  onRosterChanged: () => void,
  onSelectPetInPlace: () => void
) {
  // ผูกการ์ดสัตว์เลี้ยงเริ่มต้น
  const gridContainer = container.querySelector('#heroes-card-grid-container') as HTMLElement | null;
  if (gridContainer) {
    bindCardEvents(gridContainer, container, onSelectPetInPlace, onRosterChanged);
  }

  // ฟังก์ชันรีเฟรชเฉพาะ Sidebar และ Summary โดยไม่ต้องกระพริบทั้งหน้า
  const refreshGridOnly = () => {
    const save = saveManager.getData();
    const ownedHeroesList = Object.values(save.ownedHeroes);
    const mainId = save.activeTeam1v1.mainHeroId;
    const backupId = save.activeTeam1v1.backupHeroId;
    const filteredList = getFilteredAndSortedHeroes(ownedHeroesList, save, mainId, backupId);

    if (gridContainer) {
      gridContainer.innerHTML = renderHeroesGridHtml(filteredList, save, mainId, backupId);
      bindCardEvents(gridContainer, container, onSelectPetInPlace, onRosterChanged);
    }

    const summaryText = container.querySelector('#roster-summary-text');
    if (summaryText) {
      summaryText.innerHTML = `แสดง <strong>${filteredList.length}</strong> / ${ownedHeroesList.length} ตัว`;
    }
  };

  // 1. Search Input (Real-time Typing)
  const searchInput = container.querySelector('#roster-search-input') as HTMLInputElement | null;
  searchInput?.addEventListener('input', () => {
    filterState.search = searchInput.value;
    refreshGridOnly();

    // จัดการปุ่ม Clear
    let clearBtn = container.querySelector('#btn-search-clear');
    if (filterState.search && !clearBtn) {
      const wrapper = container.querySelector('.roster-search-wrapper');
      if (wrapper) {
        const btn = document.createElement('button');
        btn.id = 'btn-search-clear';
        btn.className = 'search-clear-btn';
        btn.title = 'ล้างข้อความค้นหา';
        btn.textContent = '✕';
        btn.addEventListener('click', () => {
          filterState.search = '';
          searchInput.value = '';
          btn.remove();
          refreshGridOnly();
        });
        wrapper.appendChild(btn);
      }
    } else if (!filterState.search && clearBtn) {
      clearBtn.remove();
    }
  });

  // Search Clear Button
  container.querySelector('#btn-search-clear')?.addEventListener('click', () => {
    filterState.search = '';
    if (searchInput) searchInput.value = '';
    container.querySelector('#btn-search-clear')?.remove();
    refreshGridOnly();
  });

  // 2. Sort By Select
  const sortBySelect = container.querySelector('#roster-sort-by') as HTMLSelectElement | null;
  sortBySelect?.addEventListener('change', () => {
    filterState.sortBy = sortBySelect.value as SortCriteria;
    refreshGridOnly();
  });

  // 3. Sort Order Toggle
  const sortOrderBtn = container.querySelector('#btn-sort-order-toggle') as HTMLButtonElement | null;
  sortOrderBtn?.addEventListener('click', () => {
    filterState.sortOrder = filterState.sortOrder === 'desc' ? 'asc' : 'desc';
    sortOrderBtn.textContent = filterState.sortOrder === 'desc' ? '⬇️ มากไปน้อย' : '⬆️ น้อยไปมาก';
    refreshGridOnly();
  });

  // 4. Pin Active Team Toggle
  const pinTeamChk = container.querySelector('#roster-pin-team-chk') as HTMLInputElement | null;
  pinTeamChk?.addEventListener('change', () => {
    filterState.pinActiveTeam = pinTeamChk.checked;
    refreshGridOnly();
  });

  // 5. Element Filter Chips
  container.querySelectorAll('.roster-elem-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const targetElem = (chip as HTMLElement).dataset.elem || 'all';
      filterState.element = targetElem;

      // ปรับ class active ให้ตรงกัน
      container.querySelectorAll('.roster-elem-chip').forEach(c => {
        const elId = (c as HTMLElement).dataset.elem;
        if (elId === targetElem) {
          c.classList.add('active');
          if (elId !== 'all') {
            const el = ELEMENT_MAP.get(elId);
            if (el) (c as HTMLElement).style.background = el.color;
          }
        } else {
          c.classList.remove('active');
          if (elId !== 'all') {
            (c as HTMLElement).style.background = '';
            (c as HTMLElement).style.borderColor = '';
          }
        }
      });

      refreshGridOnly();
    });
  });

  // 6. Rarity Filter
  const raritySelect = container.querySelector('#roster-filter-rarity') as HTMLSelectElement | null;
  raritySelect?.addEventListener('change', () => {
    filterState.rarity = raritySelect.value;
    refreshGridOnly();
  });

  // 7. Role Filter
  const roleSelect = container.querySelector('#roster-filter-role') as HTMLSelectElement | null;
  roleSelect?.addEventListener('change', () => {
    filterState.role = roleSelect.value;
    refreshGridOnly();
  });

  // 7.1. Size Filter
  const sizeSelect = container.querySelector('#roster-filter-size') as HTMLSelectElement | null;
  sizeSelect?.addEventListener('change', () => {
    filterState.size = sizeSelect.value as any;
    refreshGridOnly();
  });

  // 7.2. Tribe Filter (7 เผ่า)
  const tribeSelect = container.querySelector('#roster-filter-tribe') as HTMLSelectElement | null;
  tribeSelect?.addEventListener('change', () => {
    filterState.tribe = tribeSelect.value as any;
    refreshGridOnly();
  });

  // 7.3. คู่มือระบบเผ่า (เปิดดูได้จากปุ่มคู่มือ ปิดการแสดงอัตโนมัติ)
  container.querySelector('#btn-open-tribe-guide')?.addEventListener('click', () => {
    openTribeGuideModal(true);
  });

  // 8. Quick Status Filter
  const statusSelect = container.querySelector('#roster-filter-status') as HTMLSelectElement | null;
  statusSelect?.addEventListener('change', () => {
    filterState.status = statusSelect.value as StatusFilter;
    refreshGridOnly();
  });

  // 9. Reset All Filters Button
  container.querySelector('#btn-roster-reset-all')?.addEventListener('click', () => {
    resetFilters();
    onRosterChanged();
  });

  // 9.1 Toggle Collapsible Search & Filter Panel
  const toggleFilterBtn = container.querySelector('#btn-toggle-roster-filter') as HTMLButtonElement | null;
  const controlsPanel = container.querySelector('#roster-controls-panel') as HTMLElement | null;
  toggleFilterBtn?.addEventListener('click', () => {
    petViewState.isFilterPanelOpen = !petViewState.isFilterPanelOpen;
    if (controlsPanel) {
      controlsPanel.classList.toggle('is-collapsed', !petViewState.isFilterPanelOpen);
    }
    toggleFilterBtn.setAttribute('aria-expanded', petViewState.isFilterPanelOpen ? 'true' : 'false');
    toggleFilterBtn.classList.toggle('btn-gold', petViewState.isFilterPanelOpen);
    toggleFilterBtn.classList.toggle('btn-outline', !petViewState.isFilterPanelOpen);
    toggleFilterBtn.textContent = petViewState.isFilterPanelOpen ? '🔍 ซ่อนค้นหา ▲' : '🔍 ค้นหา / ตัวกรอง ▼';
    if (petViewState.isFilterPanelOpen) {
      (container.querySelector('#roster-search-input') as HTMLInputElement | null)?.focus?.();
    }
  });

  // 10. Swap Team Pair
  container.querySelector('#btn-team-swap-pair')?.addEventListener('click', () => {
    const save = saveManager.getData();
    saveManager.setActiveTeam1v1(save.activeTeam1v1.backupHeroId, save.activeTeam1v1.mainHeroId);
    showToast('🔄 สลับตำแหน่งตัวหลักและตัวสำรองเรียบร้อยแล้ว', 'info');
    onRosterChanged();
  });

  // 11. คลิกที่การ์ดมินิในแถบทีม 1v1 เพื่อเปิดดูรายละเอียดสัตว์เลี้ยง
  container.querySelectorAll('.team-mini-card[data-hero-id]').forEach(miniCard => {
    miniCard.addEventListener('click', () => {
      const heroId = (miniCard as HTMLElement).dataset.heroId;
      if (heroId) {
        petViewState.savedScrollTop = window.scrollY || document.documentElement.scrollTop;
        petViewState.viewMode = 'detail';
        petViewState.selectedHeroId = heroId;
        onRosterChanged();
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    });
  });
}
