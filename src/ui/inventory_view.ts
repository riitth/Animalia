/**
 * Inventory & Storage View Component (เฟส 1.2: ส่วนต่อประสานคลังเก็บของแบบ 2 คอลัมน์)
 * 
 * หน้าจอคลังเก็บของแบบรวมศูนย์:
 * 1. ฝั่งซ้าย (Left Pane): ตารางช่องสี่เหลี่ยมจัตุรัสขนาดกะทัดรัด (Square Slot Grid) แสดงเฉพาะไอคอนไอเทม
 * 2. ฝั่งขวา (Right Pane): แสดงรายละเอียดเจาะลึกของไอเทมที่คลิกเลือก (Detailed Inspection Panel)
 * 3. แสดงเฉพาะไอเทมที่มีจำนวนมากกว่า 0 เท่านั้น (Only items with count > 0)
 * 4. รองรับการล็อกไอเทม ขยายคลัง และเปิดเวิร์กช็อปตีบวก/ลงอาคมได้ทันที
 */

import { saveManager } from '../engine/save_manager';
import {
  storageManager,
  renderResourceIconHtml,
  type InventoryCategory,
  type AccessorySlotFilter,
  type AccessoryRarityFilter,
  type AccessorySortOption,
  type StorageMaterialItem,
  type StorageShardItem,
  type StorageConsumableItem,
  type ItemSourceInfo,
  EXPANSION_COST_GOLD,
  EXPANSION_COST_CRYSTALS,
  STORAGE_EXPANSION_STEP,
  MAX_STORAGE_CAPACITY,
} from '../engine/storage_manager';
import {
  type AccessoryItem,
  getAccessoryTotalStats,
  renderAccessoryIconHtml,
  ACCESSORY_SETS,
} from '../engine/equipment_manager';
import { ACCESSORY_SHARDS, CRAFTING_RECIPES } from '../engine/crafting_manager';
import { getTribeInfo } from '../engine/pet_tribe';
import { getFighterAvatarEmoji } from './battle_view';
import { getPetSpriteSet } from './pet_sprites';
import { showToast } from './toast';
import { openWorkshopModal } from './workshop_modal';
import { openOmniShardConverterModal } from './dungeon_view';
import {
  getAccessorySellQuote,
  getMaterialSellQuote,
  getConsumableSellQuote,
  getHeroShardSellQuote,
  sellAccessory,
  batchSellAccessories,
  sellMaterial,
  sellConsumable,
  sellHeroShard,
  type SellQuote,
} from '../engine/sell_manager';

export type OmniShardRarity = 'SS' | 'S' | 'A' | 'B';

export interface InventoryViewState {
  activeCategory: InventoryCategory;
  slotFilter: AccessorySlotFilter;
  rarityFilter: AccessoryRarityFilter;
  sortBy: AccessorySortOption;
  searchQuery: string;
  onlyEquipped: boolean;
  onlyLocked: boolean;
  selectedAccessoryId: string | null;
  selectedMaterialId: string | null;
  selectedShardHeroId: string | null;
  selectedOmniShardRarity: OmniShardRarity | null;
  selectedConsumableId: string | null;
  isDetailModalOpen: boolean;
  isExpandModalOpen: boolean;
  isFiltersExpanded: boolean;
}

const inventoryViewState: InventoryViewState = {
  activeCategory: 'accessories',
  slotFilter: 'all',
  rarityFilter: 'all',
  sortBy: 'rarity',
  searchQuery: '',
  onlyEquipped: false,
  onlyLocked: false,
  selectedAccessoryId: null,
  selectedMaterialId: null,
  selectedShardHeroId: null,
  selectedOmniShardRarity: null,
  selectedConsumableId: null,
  isDetailModalOpen: false,
  isExpandModalOpen: false,
  isFiltersExpanded: false,
};

const OMNI_SHARD_META: Record<
  OmniShardRarity,
  { name: string; icon: string; rarityLabel: string; desc: string }
> = {
  SS: {
    name: 'เศษวิญญาณบริสุทธิ์ (Rank SS)',
    icon: '🌟',
    rarityLabel: 'SS ตำนาน',
    desc: 'เศษวิญญาณสารพัดนึกระดับตำนาน ใช้แปลงเป็นเศษวิญญาณของสัตว์เลี้ยงระดับ SS ที่ครอบครองอยู่ตัวใดก็ได้ (อัตรา 1:1)',
  },
  S: {
    name: 'เศษวิญญาณบริสุทธิ์ (Rank S)',
    icon: '💠',
    rarityLabel: 'S มหากาพย์',
    desc: 'เศษวิญญาณสารพัดนึกระดับมหากาพย์ ใช้แปลงเป็นเศษวิญญาณของสัตว์เลี้ยงระดับ S ที่ครอบครองอยู่ตัวใดก็ได้ (อัตรา 1:1)',
  },
  A: {
    name: 'เศษวิญญาณบริสุทธิ์ (Rank A)',
    icon: '🔷',
    rarityLabel: 'A หายาก',
    desc: 'เศษวิญญาณสารพัดนึกระดับหายาก ใช้แปลงเป็นเศษวิญญาณของสัตว์เลี้ยงระดับ A ที่ครอบครองอยู่ตัวใดก็ได้ (อัตรา 1:1)',
  },
  B: {
    name: 'เศษวิญญาณบริสุทธิ์ (Rank B)',
    icon: '❇️',
    rarityLabel: 'B ทั่วไป',
    desc: 'เศษวิญญาณสารพัดนึกระดับทั่วไป ใช้แปลงเป็นเศษวิญญาณของสัตว์เลี้ยงระดับ B ที่ครอบครองอยู่ตัวใดก็ได้ (อัตรา 1:1)',
  },
};

const OMNI_RARITY_ORDER: readonly OmniShardRarity[] = ['SS', 'S', 'A', 'B'] as const;

export function setInventoryCategory(cat: InventoryCategory): void {
  inventoryViewState.activeCategory = cat;
  inventoryViewState.isDetailModalOpen = false;
}

/**
 * หากคลังมีไอเทมแจ้งเตือนที่พร้อมใช้งานทันที (เช่น เศษวิญญาณบริสุทธิ์แบบเลือกตัวได้)
 * ให้สลับไปหมวดและเลือกไอเทมชิ้นนั้นทันทีเมื่อผู้เล่นเปิดหน้าคลัง
 */
export function focusActionableInventoryItem(): boolean {
  const save = saveManager.getData();
  const omni = save.inventory.omniShards || { B: 0, A: 0, S: 0, SS: 0 };
  const firstActionableOmni = OMNI_RARITY_ORDER.find(r => (omni[r] || 0) > 0) || null;
  if (firstActionableOmni) {
    inventoryViewState.activeCategory = 'shards';
    inventoryViewState.selectedOmniShardRarity = firstActionableOmni;
    inventoryViewState.selectedShardHeroId = null;
    inventoryViewState.isDetailModalOpen = true;
    return true;
  }
  return false;
}

export function setSelectedInventoryAccessory(instanceId: string | null): void {
  inventoryViewState.selectedAccessoryId = instanceId;
  inventoryViewState.isDetailModalOpen = Boolean(instanceId);
}

export function setSelectedInventoryMaterial(materialId: string | null): void {
  inventoryViewState.selectedMaterialId = materialId;
  inventoryViewState.isDetailModalOpen = Boolean(materialId);
}

export function setSelectedInventoryShard(heroId: string | null): void {
  inventoryViewState.selectedShardHeroId = heroId;
  inventoryViewState.selectedOmniShardRarity = null;
  inventoryViewState.isDetailModalOpen = Boolean(heroId);
}

export function setSelectedInventoryOmniShard(rarity: OmniShardRarity | null): void {
  inventoryViewState.selectedOmniShardRarity = rarity;
  inventoryViewState.selectedShardHeroId = null;
  inventoryViewState.isDetailModalOpen = Boolean(rarity);
}

export function setSelectedInventoryConsumable(consumableId: string | null): void {
  inventoryViewState.selectedConsumableId = consumableId;
  inventoryViewState.isDetailModalOpen = Boolean(consumableId);
}

export function closeInventoryDetailModal(): void {
  inventoryViewState.isDetailModalOpen = false;
}

export function renderInventoryViewHtml(): string {
  const save = saveManager.getData();
  const state = inventoryViewState;
  const currentCount = storageManager.getAccessoryCount(save);
  const maxCap = storageManager.getCapacity(save);
  const capPercent = Math.min(100, Math.round((currentCount / maxCap) * 100));

  // ดึงเฉพาะรายการที่มีจำนวน > 0 เพื่อแสดง badge ที่ถูกต้อง
  const availableMaterials = storageManager.getMaterialsList(save, true);
  const availableShards = storageManager.getShardsList(save);
  const omni = save.inventory.omniShards || { B: 0, A: 0, S: 0, SS: 0 };
  const availableOmniCount = OMNI_RARITY_ORDER.filter(r => (omni[r] || 0) > 0).length;
  const hasStarUpReadyShard = availableShards.some(
    sh => sh.currentStars > 0 && sh.requiredForNextStar > 0 && sh.count >= sh.requiredForNextStar
  );
  const availableConsumables = storageManager.getConsumablesList(save, true);

  return `
    <div class="inventory-view-container is-split-inventory">
      <!-- 1. COMPACT HEADER & CATEGORY TABS -->
      <div class="inventory-header-panel is-compact-header">
        <div class="inventory-title-cluster">
          <div class="inv-title-icon">🎒</div>
          <div class="inv-title-text">
            <h2>คลังเก็บของ (Storage)</h2>
          </div>
        </div>

        <!-- Category Selector -->
        <div class="inventory-category-tabs">
          <button class="inv-cat-btn ${state.activeCategory === 'accessories' ? 'active' : ''}" data-cat="accessories">
            <span class="cat-icon">💍</span>
            <span class="cat-name">เครื่องประดับ</span>
            <span class="cat-badge">${currentCount}/${maxCap}</span>
          </button>
          <button class="inv-cat-btn ${state.activeCategory === 'materials' ? 'active' : ''}" data-cat="materials">
            <span class="cat-icon">💎</span>
            <span class="cat-name">วัสดุ & หินธาตุ</span>
            <span class="cat-badge">${availableMaterials.length}</span>
          </button>
          <button class="inv-cat-btn ${state.activeCategory === 'shards' ? 'active' : ''} ${availableOmniCount > 0 || hasStarUpReadyShard ? 'has-inv-alert' : ''}" data-cat="shards">
            <span class="cat-icon">🔮</span>
            <span class="cat-name">เศษวิญญาณ</span>
            <span class="cat-badge">${availableShards.length + availableOmniCount}</span>
            ${availableOmniCount > 0 || hasStarUpReadyShard ? '<span class="inv-tab-alert-dot" aria-hidden="true" title="มีเศษวิญญาณพร้อมแปลงหรือปลุกพลังดาว"></span>' : ''}
          </button>
          <button class="inv-cat-btn ${state.activeCategory === 'consumables' ? 'active' : ''}" data-cat="consumables">
            <span class="cat-icon">🍖</span>
            <span class="cat-name">เสบียง & ไข่</span>
            <span class="cat-badge">${availableConsumables.length}</span>
          </button>
        </div>
      </div>

      <!-- 2. CAPACITY & FILTER BAR (Active if category === 'accessories') -->
      ${state.activeCategory === 'accessories' ? renderAccessoryControlsHtml(currentCount, maxCap, capPercent) : ''}

      <!-- 3. MAIN 2-PANE SPLIT LAYOUT (LEFT: COMPACT ICON GRID | RIGHT: COMPACT ITEM DETAIL) -->
      <div class="inventory-main-content">
        ${renderActiveCategoryContentHtml()}
      </div>

      <!-- 4. MODALS (Expansion Modal & Workshop Modal) -->
      ${state.isExpandModalOpen ? renderExpandCapacityModalHtml(currentCount, maxCap) : ''}
      <div id="workshop-modal-root"></div>
    </div>
  `;
}

function renderAccessoryControlsHtml(currentCount: number, maxCap: number, capPercent: number): string {
  const state = inventoryViewState;
  const isNearFull = capPercent >= 90;
  const activeFilterCount =
    (state.slotFilter !== 'all' ? 1 : 0) +
    (state.rarityFilter !== 'all' ? 1 : 0) +
    (state.onlyEquipped ? 1 : 0) +
    (state.onlyLocked ? 1 : 0) +
    (state.searchQuery.trim() ? 1 : 0);

  return `
    <div class="inventory-controls-panel is-compact-controls">
      <!-- Slim 1-Line Capacity + Compact Actions + Filter Toggle -->
      <div class="inv-cap-slim-row">
        <div class="inv-cap-slim-left">
          <span class="cap-lbl">📦 ความจุ:</span>
          <span class="cap-val ${isNearFull ? 'text-warning' : ''}"><strong>${currentCount}</strong>/${maxCap}</span>
          <span class="cap-percent">(${capPercent}%)</span>
          <div class="storage-cap-progress is-slim-cap-bar">
            <div class="storage-cap-fill ${isNearFull ? 'fill-warning' : ''}" style="width: ${capPercent}%;"></div>
          </div>
        </div>

        <div class="inv-cap-slim-actions">
          <button type="button" class="btn btn-xs btn-outline inv-slim-btn" id="btn-open-expand-modal" title="ขยายความจุคลังเครื่องประดับ +10 ช่อง">
            ➕ +10
          </button>
          <button type="button" class="btn btn-xs btn-warning inv-slim-btn" id="btn-open-workshop-craft" title="เปิดโต๊ะคราฟท์เครื่องประดับ">
            ⚒️ คราฟท์
          </button>
          <button
            type="button"
            class="btn btn-xs ${state.isFiltersExpanded || activeFilterCount > 0 ? 'btn-primary' : 'btn-outline'} inv-slim-btn"
            id="btn-toggle-inv-filters"
            aria-expanded="${state.isFiltersExpanded ? 'true' : 'false'}"
            title="${state.isFiltersExpanded ? 'ซ่อนแถบตัวกรองและค้นหา' : 'แสดงตัวกรองและค้นหา'}"
          >
            ${state.isFiltersExpanded ? '🔼 ซ่อนตัวกรอง' : '🔽 ตัวกรอง'}${activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </button>
        </div>
      </div>

      ${state.isFiltersExpanded ? `
        <!-- Collapsible Compact Filters & Sorting Bar -->
        <div class="inventory-filters-row is-compact-filters">
          <div class="filter-group">
            <label class="filter-lbl">ประเภท:</label>
            <div class="filter-pills">
              <button class="pill-btn ${state.slotFilter === 'all' ? 'active' : ''}" data-filter-slot="all">ทั้งหมด</button>
              <button class="pill-btn ${state.slotFilter === 'bracelet' ? 'active' : ''}" data-filter-slot="bracelet">🦾 กำไล</button>
              <button class="pill-btn ${state.slotFilter === 'necklace' ? 'active' : ''}" data-filter-slot="necklace">📿 สร้อย</button>
              <button class="pill-btn ${state.slotFilter === 'ring' ? 'active' : ''}" data-filter-slot="ring">💍 แหวน</button>
            </div>
          </div>

          <div class="filter-group">
            <label class="filter-lbl">ระดับ:</label>
            <div class="filter-pills">
              <button class="pill-btn ${state.rarityFilter === 'all' ? 'active' : ''}" data-filter-rarity="all">ทุกเกรด</button>
              <button class="pill-btn rarity-ss ${state.rarityFilter === 'SS' ? 'active' : ''}" data-filter-rarity="SS">SS</button>
              <button class="pill-btn rarity-s ${state.rarityFilter === 'S' ? 'active' : ''}" data-filter-rarity="S">S</button>
              <button class="pill-btn rarity-a ${state.rarityFilter === 'A' ? 'active' : ''}" data-filter-rarity="A">A</button>
              <button class="pill-btn rarity-b ${state.rarityFilter === 'B' ? 'active' : ''}" data-filter-rarity="B">B</button>
            </div>
          </div>

          <div class="filter-group toggle-group">
            <button class="pill-toggle ${state.onlyEquipped ? 'active' : ''}" id="btn-toggle-equipped">🐾 สวมใส่</button>
            <button class="pill-toggle ${state.onlyLocked ? 'active' : ''}" id="btn-toggle-locked">🔒 ล็อก</button>
          </div>

          <div class="filter-group sort-group">
            <select class="inv-select is-slim-select" id="inv-sort-select" aria-label="เรียงตาม">
              <option value="rarity" ${state.sortBy === 'rarity' ? 'selected' : ''}>เกรด (SS→B)</option>
              <option value="enhance" ${state.sortBy === 'enhance' ? 'selected' : ''}>บวก (+12→+0)</option>
              <option value="newest" ${state.sortBy === 'newest' ? 'selected' : ''}>ล่าสุด</option>
              <option value="name" ${state.sortBy === 'name' ? 'selected' : ''}>ชื่อ (ก-ฮ)</option>
              <option value="slot" ${state.sortBy === 'slot' ? 'selected' : ''}>ประเภท</option>
            </select>
          </div>

          <div class="filter-group search-group">
            <input
              type="text"
              class="inv-search-input is-slim-search"
              id="inv-search-input"
              placeholder="🔍 ค้นหาชื่อ/เซ็ต..."
              value="${state.searchQuery}"
            />
            ${state.searchQuery ? '<button class="btn-clear-search" id="btn-clear-search">✕</button>' : ''}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderActiveCategoryContentHtml(): string {
  const state = inventoryViewState;

  switch (state.activeCategory) {
    case 'accessories':
      return renderAccessoriesGridHtml();
    case 'materials':
      return renderMaterialsGridHtml();
    case 'shards':
      return renderShardsGridHtml();
    case 'consumables':
      return renderConsumablesGridHtml();
    default:
      return '<div class="empty-state">ไม่พบข้อมูล</div>';
  }
}

function renderSplitPaneShellHtml(opts: {
  countLabel: string;
  emptyIcon: string;
  emptyTitle: string;
  emptyDesc: string;
  slotsHtml: string;
  hasItems: boolean;
  detailHtml: string;
}): string {
  return `
    <div class="inventory-split-layout">
      <!-- LEFT PANE (Slightly wider): Compact Square Item Icons Grid -->
      <div class="inventory-grid-panel inv-split-left">
        <div class="inventory-slot-grid-header is-compact-grid-hdr">
          <span class="slot-count-info">${opts.countLabel}</span>
          <span class="slot-tip-hint">คลิกไอคอนเพื่อดูรายละเอียดด้านขวา</span>
        </div>

        ${!opts.hasItems ? `
          <div class="inventory-empty-state is-compact-empty">
            <div class="empty-icon">${opts.emptyIcon}</div>
            <h3>${opts.emptyTitle}</h3>
            <p>${opts.emptyDesc}</p>
          </div>
        ` : `
          <div class="inventory-slots-grid is-compact-slots-grid">
            ${opts.slotsHtml}
          </div>
        `}
      </div>

      <!-- RIGHT PANE: Compact Item Detail Inspector -->
      <aside class="inv-split-right" aria-label="รายละเอียดไอเทม">
        ${opts.detailHtml || `
          <div class="inv-detail-empty-placeholder">
            <span class="placeholder-icon">${opts.emptyIcon}</span>
            <div class="placeholder-title">เลือกไอเทมทางซ้าย</div>
            <p class="placeholder-desc">คลิกที่ไอคอนไอเทมเพื่อดูรายละเอียดและจัดการ</p>
          </div>
        `}
      </aside>
    </div>
  `;
}

// ============================================================================
// 1. หมวดเครื่องประดับ (Accessories Split Grid + Inline Detail)
// ============================================================================

function renderAccessoriesGridHtml(): string {
  const state = inventoryViewState;
  const save = saveManager.getData();
  const items = storageManager.getFilteredAccessories({
    slot: state.slotFilter,
    rarity: state.rarityFilter,
    sortBy: state.sortBy,
    searchQuery: state.searchQuery,
    onlyEquipped: state.onlyEquipped,
    onlyLocked: state.onlyLocked,
  }, save);

  // Auto-select first item if current selection isn't in filtered list
  let activeItem = items.find(i => i.instanceId === state.selectedAccessoryId) || null;
  if (!activeItem && items.length > 0) {
    activeItem = items[0];
    state.selectedAccessoryId = activeItem.instanceId;
  }

  const slotsHtml = items.map(item => {
    const isSelected = Boolean(activeItem && item.instanceId === activeItem.instanceId);
    const equipped = storageManager.getEquippedHero(item.instanceId, save);
    return `
      <button
        type="button"
        class="inv-slot-box rarity-${item.rarity.toLowerCase()} ${isSelected ? 'is-selected' : ''} ${item.isLocked ? 'is-locked' : ''} ${equipped ? 'is-equipped' : ''}"
        data-item-type="accessory"
        data-instance-id="${item.instanceId}"
        title="${item.name} ${item.enhanceLevel > 0 ? `(+${item.enhanceLevel})` : ''} [${item.rarity}]"
      >
        <span class="inv-slot-icon">${renderAccessoryIconHtml(item.defId, item.icon)}</span>
        ${item.isLocked ? '<span class="inv-slot-lock" title="ล็อกอยู่">🔒</span>' : ''}
        ${item.enhanceLevel > 0 ? `<span class="inv-slot-enhance">+${item.enhanceLevel}</span>` : ''}
        ${equipped ? `<span class="inv-slot-equipped" title="สวมใส่โดย ${equipped.heroName}">🐾</span>` : ''}
      </button>
    `;
  }).join('');

  const sellableRankB = items.filter(i => i.rarity === 'B' && getAccessorySellQuote(i, save).sellable);
  const sellableRankBTotal = sellableRankB.reduce((sum, i) => sum + getAccessorySellQuote(i, save).unitPrice, 0);
  const batchSellHtml = sellableRankB.length > 0
    ? ` <button type="button" class="btn btn-xs btn-sell-batch" id="btn-batch-sell-b" title="ขายเครื่องประดับเกรด B ที่ไม่ล็อกและไม่สวมใส่ทั้งหมด">🪙 ขายเกรด B (${sellableRankB.length} ชิ้น • +${sellableRankBTotal.toLocaleString()})</button>`
    : '';

  return renderSplitPaneShellHtml({
    countLabel: `💍 เครื่องประดับ: <strong>${items.length}</strong> ชิ้น${batchSellHtml}`,
    emptyIcon: '💍',
    emptyTitle: 'ไม่พบเครื่องประดับ',
    emptyDesc: 'ลองปรับตัวกรอง หรือค้นหาด้วยคำอื่น',
    slotsHtml,
    hasItems: items.length > 0,
    detailHtml: activeItem ? renderAccessoryDetailPaneHtml(activeItem) : '',
  });
}

function renderSellBoxHtml(opts: {
  itemType: 'material' | 'consumable' | 'shard';
  itemId: string;
  itemName: string;
  quote: SellQuote;
}): string {
  const { itemType, itemId, itemName, quote } = opts;
  if (!quote.sellable || quote.maxQuantity <= 0) {
    return `
      <div class="inv-sell-box is-disabled">
        <span class="inv-sell-disabled-note">🚫 ${quote.reason || 'ไม่สามารถขายไอเทมนี้ได้'}</span>
      </div>
    `;
  }
  const initQty = 1;
  return `
    <div class="inv-sell-box" data-sell-type="${itemType}" data-sell-id="${itemId}" data-sell-name="${itemName}" data-unit-price="${quote.unitPrice}" data-max-qty="${quote.maxQuantity}">
      <div class="inv-sell-header">
        <span class="inv-sell-title">🪙 ขายออกรับทอง</span>
        <span class="inv-sell-unit">${quote.unitPrice.toLocaleString()} 🪙 / ชิ้น</span>
      </div>
      <div class="inv-sell-controls">
        <div class="inv-sell-qty-group">
          <button type="button" class="btn-sell-step" data-step="-1" title="ลด 1">-1</button>
          <input type="number" class="inv-sell-qty-input" min="1" max="${quote.maxQuantity}" value="${initQty}" inputmode="numeric" aria-label="จำนวนที่ต้องการขาย" />
          <button type="button" class="btn-sell-step" data-step="+1" title="เพิ่ม 1">+1</button>
          <button type="button" class="btn-sell-step" data-step="+10" title="เพิ่ม 10">+10</button>
          <button type="button" class="btn-sell-step" data-step="half" title="ขาย 50%">50%</button>
          <button type="button" class="btn-sell-step" data-step="max" title="ขายทั้งหมด">หมด</button>
        </div>
        <button type="button" class="btn btn-xs btn-sell-confirm" data-sell-action="confirm">
          🪙 ขาย (<span class="inv-sell-total">${quote.unitPrice.toLocaleString()}</span>)
        </button>
      </div>
    </div>
  `;
}

function renderAccessoryDetailPaneHtml(item: AccessoryItem): string {
  const totalStats = getAccessoryTotalStats(item);
  const equipped = storageManager.getEquippedHero(item.instanceId);
  const setConfig = item.setId ? ACCESSORY_SETS[item.setId] : null;
  const enhanceMult = 1 + (item.enhanceLevel * 0.08);
  const slotName = item.slotType === 'bracelet' ? 'กำไล' : item.slotType === 'necklace' ? 'สร้อยคอ' : 'แหวน';
  const sellQuote = getAccessorySellQuote(item);

  return `
    <div class="inventory-detail-card is-inline-detail rarity-${item.rarity.toLowerCase()}">
      <div class="detail-header is-compact">
        <div class="detail-icon-wrap rarity-${item.rarity.toLowerCase()}">
          <span class="detail-icon">${renderAccessoryIconHtml(item.defId, item.icon)}</span>
          ${item.enhanceLevel > 0 ? `<span class="detail-enhance-badge">+${item.enhanceLevel}</span>` : ''}
        </div>
        <div class="detail-title-info">
          <div class="detail-name">${item.name}</div>
          <div class="detail-sub-badges">
            <span class="rarity-badge rarity-${item.rarity.toLowerCase()}">${item.rarity}</span>
            <span class="slot-badge">${slotName}</span>
            ${item.isLocked ? '<span class="lock-badge">🔒 ล็อก</span>' : ''}
            ${equipped ? `<span class="slot-badge equipped-pill">🐾 ${equipped.heroName}</span>` : ''}
          </div>
        </div>
      </div>

      <div class="detail-inline-body">
        <div class="detail-desc detail-desc-compact">${item.description}</div>

        <div class="detail-section">
          <div class="section-title">📊 สเตตัสหลัก (×${enhanceMult.toFixed(2)})</div>
          <div class="stats-table is-compact-stats">
            ${Object.entries(item.baseStats).map(([key, val]) => {
              const totalVal = (totalStats as Record<string, number>)[key] || val;
              const bonusVal = totalVal - (val as number);
              return `
                <div class="stat-row">
                  <span class="stat-name">${formatStatKeyName(key)}</span>
                  <span class="stat-val">
                    ${totalVal}${bonusVal > 0 ? ` <span class="stat-bonus">(+${bonusVal})</span>` : ''}
                  </span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="detail-section">
          <div class="section-title">✨ มนตราอาคม</div>
          ${item.enchants.length > 0 ? `
            <div class="enchants-list">
              ${item.enchants.map(en => {
                const tribeBadge = en.tribeTarget ? (() => {
                  const ti = getTribeInfo(en.tribeTarget);
                  return `<span class="tribe-pill tribe-${en.tribeTarget}">${ti.icon} ${ti.shortName}</span>`;
                })() : '';
                const sizeBadge = en.sizeTarget ? `<span class="size-pill size-${en.sizeTarget.toLowerCase()}">ไซส์ ${en.sizeTarget}</span>` : '';
                return `
                  <div class="enchant-row">
                    <span class="en-name">🔹 ${en.name}:</span>
                    <span class="en-desc">${en.description}</span>
                    ${tribeBadge}${sizeBadge}
                  </div>
                `;
              }).join('')}
            </div>
          ` : `
            <div class="empty-enchant">ยังไม่ได้สลักมนตรา</div>
          `}
        </div>

        ${setConfig ? `
          <div class="detail-section set-bonus-section">
            <div class="section-title">🛡️ เซ็ต: ${setConfig.name}</div>
            <div class="set-bonus-box">
              <div class="set-pc-row"><span class="pc-tag">2 ชิ้น:</span><span class="pc-desc">${setConfig.description2pc}</span></div>
              <div class="set-pc-row"><span class="pc-tag">4 ชิ้น:</span><span class="pc-desc">${setConfig.description4pc}</span></div>
            </div>
          </div>
        ` : ''}

        ${renderObtainSourcesSectionHtml(storageManager.getAccessorySources(item))}
      </div>

      <div class="detail-action-toolbar is-compact-actions">
        <button type="button" class="btn btn-xs btn-warning" id="btn-open-workshop-detail" data-instance-id="${item.instanceId}">
          🔨 ตีบวก/ลงอาคม
        </button>
        <button type="button" class="btn btn-xs btn-outline" id="btn-toggle-lock-detail" data-instance-id="${item.instanceId}">
          ${item.isLocked ? '🔓 ปลดล็อก' : '🔒 ล็อก'}
        </button>
        <button
          type="button"
          class="btn btn-xs btn-sell-confirm"
          id="btn-sell-accessory-detail"
          data-instance-id="${item.instanceId}"
          data-sell-price="${sellQuote.unitPrice}"
          data-item-name="${item.name}"
          data-item-rarity="${item.rarity}"
          ${!sellQuote.sellable ? `disabled title="${sellQuote.reason || 'ไม่สามารถขายได้'}"` : `title="ขายออกรับทองสด (ไม่ได้วัตถุดิบคืน)"`}
        >
          ${sellQuote.sellable ? `🪙 ขาย (+${sellQuote.unitPrice.toLocaleString()})` : '🪙 ขายไม่ได้'}
        </button>
      </div>
    </div>
  `;
}

// ============================================================================
// 2. หมวดวัสดุและหินธาตุ (Materials Split Grid + Inline Detail)
// ============================================================================

function renderMaterialsGridHtml(): string {
  const state = inventoryViewState;
  const save = saveManager.getData();
  const items = storageManager.getMaterialsList(save, true);

  let activeItem = items.find(m => m.id === state.selectedMaterialId) || null;
  if (!activeItem && items.length > 0) {
    activeItem = items[0];
    state.selectedMaterialId = activeItem.id;
  }

  const slotsHtml = items.map(m => {
    const isSelected = Boolean(activeItem && m.id === activeItem.id);
    const isCraftMat = m.category === 'ใบคราฟท์' || m.category === 'เศษวัตถุดิบ' || m.category === 'เศษวัตถุดิบคราฟท์' || m.id.startsWith('bp_') || m.id.startsWith('shard_accessory_');
    return `
      <button
        type="button"
        class="inv-slot-box item-mat ${isCraftMat ? 'is-craft-mat' : ''} ${isSelected ? 'is-selected' : ''}"
        data-item-type="material"
        data-item-id="${m.id}"
        title="${m.name} (${m.count.toLocaleString()} ชิ้น)"
      >
        <span class="inv-slot-icon">${renderResourceIconHtml(m.id, m.icon)}</span>
        <span class="inv-slot-count">${formatCompactNumber(m.count)}</span>
      </button>
    `;
  }).join('');

  return renderSplitPaneShellHtml({
    countLabel: `💎 วัสดุ & หินธาตุ: <strong>${items.length}</strong> ชนิด`,
    emptyIcon: '💎',
    emptyTitle: 'ยังไม่มีวัสดุหรือหินธาตุ',
    emptyDesc: 'พิชิตด่านผจญภัยหรือดันเจี้ยนเพื่อรับวัสดุ',
    slotsHtml,
    hasItems: items.length > 0,
    detailHtml: activeItem ? renderMaterialDetailPaneHtml(activeItem) : '',
  });
}

function renderMaterialDetailPaneHtml(m: StorageMaterialItem): string {
  const sources = m.obtainSources || storageManager.getMaterialSources(m.id);
  const isCraftMat = m.category === 'ใบคราฟท์' || m.category === 'เศษวัตถุดิบ' || m.category === 'เศษวัตถุดิบคราฟท์' || m.id.startsWith('bp_') || m.id.startsWith('shard_accessory_');
  const usageText =
    m.id === 'enhance_stones' ? 'ใช้ตีบวกเครื่องประดับ (+1 ถึง +12) ที่เวิร์กช็อป' :
    m.id === 'arcane_dust' ? 'ใช้สลักมนตราและสุ่มออปชั่นรอง (Enchant) ที่เวิร์กช็อป' :
    m.id === 'el_stone_neutral' ? 'ใช้อัปเกรดสกิลสายไร้ธาตุในกระดานสกิล' :
    m.id.startsWith('el_stone_') ? 'ใช้ปลดล็อกแถวและอัปเกรดสกิลธาตุนี้' :
    isCraftMat ? 'ใช้หลอมสร้างเครื่องประดับที่โต๊ะคราฟท์' : '';

  return `
    <div class="inventory-detail-card is-inline-detail item-mat-detail">
      <div class="detail-header is-compact">
        <div class="detail-icon-wrap material-icon-wrap">
          <span class="detail-icon">${renderResourceIconHtml(m.id, m.icon)}</span>
        </div>
        <div class="detail-title-info">
          <div class="detail-name">${m.name}</div>
          <div class="detail-sub-badges">
            <span class="category-badge">${m.category}</span>
            <span class="slot-badge qty-inline-pill">มี <strong>${m.count.toLocaleString()}</strong></span>
          </div>
        </div>
      </div>

      <div class="detail-inline-body">
        <div class="detail-desc detail-desc-compact">${m.description}${usageText ? ` • <strong>ใช้สำหรับ:</strong> ${usageText}` : ''}</div>
        ${m.id.startsWith('bp_') ? renderBlueprintRecipePreviewHtml(m.id) : ''}
        ${renderSellBoxHtml({
          itemType: 'material',
          itemId: m.id,
          itemName: m.name,
          quote: getMaterialSellQuote(m.id),
        })}
        ${renderObtainSourcesSectionHtml(sources)}
      </div>

      ${isCraftMat ? `
        <div class="detail-action-toolbar is-compact-actions">
          <button type="button" class="btn btn-xs btn-warning btn-craft-from-material" data-material-id="${m.id}">
            ⚒️ ไปหลอมสร้าง
          </button>
        </div>
      ` : ''}
    </div>
  `;
}

function renderBlueprintRecipePreviewHtml(blueprintId: string): string {
  const recipe = Object.values(CRAFTING_RECIPES).find(r => r.blueprintId === blueprintId);
  if (!recipe) return '';
  const shardDef = ACCESSORY_SHARDS[recipe.shardId];
  const slotLabel = recipe.slotType === 'bracelet' ? 'กำไลข้อมือ' : recipe.slotType === 'necklace' ? 'สร้อยคอ' : 'แหวนมนตรา';
  return `
    <div class="detail-section">
      <div class="section-title">⚒️ สูตรหลอมสร้าง (${recipe.name})</div>
      <div class="blueprint-recipe-preview compact-bp-grid">
        <div class="bp-recipe-row"><span>ผลลัพธ์:</span><strong>${slotLabel} Rank ${recipe.baseRarity}</strong></div>
        <div class="bp-recipe-row"><span>ใช้ทอง:</span><strong>${recipe.goldCost.toLocaleString()} Gold</strong></div>
        <div class="bp-recipe-row bp-wide-row"><span>วัตถุดิบ:</span><strong>${shardDef?.name || recipe.shardId} x${recipe.shardCount}</strong></div>
        ${recipe.gemUpgradeChance > 0 ? `<div class="bp-recipe-row bp-wide-row"><span>เสริมโชค:</span><span>${recipe.gemUpgradeCost} Crystals (โอกาส ${Math.round(recipe.gemUpgradeChance * 100)}% เลื่อนเกรด)</span></div>` : ''}
      </div>
    </div>
  `;
}

function renderObtainSourcesSectionHtml(sources: ItemSourceInfo[]): string {
  if (!sources || sources.length === 0) return '';
  return `
    <div class="detail-section obtain-sources-section">
      <div class="section-title">📍 แหล่งที่หาได้ (Obtain Sources)</div>
      <ul class="obtain-sources-list">
        ${sources.map(src => `
          <li class="obtain-source-item">
            <span class="src-icon">${src.icon}</span>
            <div class="src-body">
              <span class="src-inline-text"><strong>${src.label}:</strong> ${src.detail}</span>
            </div>
          </li>
        `).join('')}
      </ul>
    </div>
  `;
}

// ============================================================================
// 3. หมวดเศษวิญญาณสัตว์เลี้ยง + เศษวิญญาณบริสุทธิ์แบบไอคอน (Shards Split Grid + Inline Detail)
// ============================================================================

function renderShardsGridHtml(): string {
  const state = inventoryViewState;
  const save = saveManager.getData();
  const items = storageManager.getShardsList(save);
  const omni = save.inventory.omniShards || { B: 0, A: 0, S: 0, SS: 0 };
  const ownedOmniTiers = OMNI_RARITY_ORDER.filter(r => (omni[r] || 0) > 0);

  // Resolve current selection (Omni-Shard OR Hero Shard), auto-selecting first available
  let activeOmni: OmniShardRarity | null =
    state.selectedOmniShardRarity && (omni[state.selectedOmniShardRarity] || 0) > 0
      ? state.selectedOmniShardRarity
      : null;
  let activeShard: StorageShardItem | null =
    !activeOmni && state.selectedShardHeroId
      ? items.find(s => s.heroId === state.selectedShardHeroId) || null
      : null;

  if (!activeOmni && !activeShard) {
    if (ownedOmniTiers.length > 0) {
      activeOmni = ownedOmniTiers[0];
      state.selectedOmniShardRarity = activeOmni;
      state.selectedShardHeroId = null;
    } else if (items.length > 0) {
      activeShard = items[0];
      state.selectedShardHeroId = activeShard.heroId;
      state.selectedOmniShardRarity = null;
    }
  }

  // Omni-Shards rendered as distinct glowing icon slots right inside the grid!
  const omniSlotsHtml = ownedOmniTiers.map(rarity => {
    const count = omni[rarity] || 0;
    const meta = OMNI_SHARD_META[rarity];
    const isSelected = activeOmni === rarity;
    return `
      <button
        type="button"
        class="inv-slot-box is-omni-shard has-action-alert omni-${rarity.toLowerCase()} ${isSelected ? 'is-selected' : ''}"
        data-item-type="omni_shard"
        data-omni-rarity="${rarity}"
        title="${meta.name} (${count} ชิ้น) — คลิกเพื่อแปลงเป็นเศษสัตว์เลี้ยง"
      >
        <span class="inv-slot-omni-tag">${rarity}</span>
        <span class="inv-slot-alert-dot" aria-hidden="true"></span>
        <span class="inv-slot-icon">${renderResourceIconHtml(`omni_shard_${rarity.toLowerCase()}`, meta.icon)}</span>
        <span class="inv-slot-count">${formatCompactNumber(count)}</span>
      </button>
    `;
  }).join('');

  const heroSlotsHtml = items.map(sh => {
    const isSelected = Boolean(activeShard && sh.heroId === activeShard.heroId);
    const avatar = getFighterAvatarEmoji(sh.heroId, sh.element);
    const canStarUp = sh.currentStars > 0 && sh.requiredForNextStar > 0 && sh.count >= sh.requiredForNextStar;
    return `
      <button
        type="button"
        class="inv-slot-box item-shard ${canStarUp ? 'has-action-alert is-starup-ready-shard' : ''} ${isSelected ? 'is-selected' : ''}"
        data-item-type="shard"
        data-item-id="${sh.heroId}"
        title="${sh.heroName} (${sh.count} ชิ้น)${canStarUp ? ' — ⭐ เศษครบพร้อมปลุกพลังดาว!' : ''}"
      >
        ${canStarUp ? '<span class="inv-slot-alert-dot" aria-hidden="true"></span>' : ''}
        <span class="inv-slot-icon">${renderHeroShardJigsawHtml(sh.heroId, sh.element, avatar)}</span>
        <span class="inv-slot-count">${sh.count}</span>
      </button>
    `;
  }).join('');

  const totalCount = ownedOmniTiers.length + items.length;
  const detailHtml = activeOmni
    ? renderOmniShardDetailPaneHtml(activeOmni, omni[activeOmni] || 0)
    : activeShard
    ? renderShardDetailPaneHtml(activeShard)
    : '';

  return renderSplitPaneShellHtml({
    countLabel: `🔮 เศษวิญญาณ: <strong>${totalCount}</strong> รายการ${ownedOmniTiers.length > 0 ? ` <span class="omni-inline-note">(✨ บริสุทธิ์ ${ownedOmniTiers.length})</span>` : ''}`,
    emptyIcon: '🔮',
    emptyTitle: 'ยังไม่มีเศษวิญญาณในคลัง',
    emptyDesc: 'หาได้จากการฟักไข่ซ้ำ, บทหลัก First Clear หรือดันเจี้ยนบอสวิญญาณ',
    slotsHtml: omniSlotsHtml + heroSlotsHtml,
    hasItems: totalCount > 0,
    detailHtml,
  });
}

function renderOmniShardDetailPaneHtml(rarity: OmniShardRarity, count: number): string {
  const meta = OMNI_SHARD_META[rarity];
  return `
    <div class="inventory-detail-card is-inline-detail item-omni-detail omni-${rarity.toLowerCase()}">
      <div class="detail-header is-compact">
        <div class="detail-icon-wrap omni-icon-wrap omni-${rarity.toLowerCase()}">
          <span class="detail-icon">${renderResourceIconHtml(`omni_shard_${rarity.toLowerCase()}`, meta.icon)}</span>
        </div>
        <div class="detail-title-info">
          <div class="detail-name">${meta.name}</div>
          <div class="detail-sub-badges">
            <span class="rarity-badge rarity-${rarity.toLowerCase()}">${meta.rarityLabel}</span>
            <span class="slot-badge qty-inline-pill">✨ มี <strong>${count.toLocaleString()}</strong> ชิ้น</span>
          </div>
        </div>
      </div>

      <div class="detail-inline-body">
        <div class="detail-desc detail-desc-compact">${meta.desc}</div>
        ${renderObtainSourcesSectionHtml([
          { icon: '⛩️', label: 'แท่นศิลาบอสวิญญาณ', detail: 'พิชิตบอสรายวันในดันเจี้ยนเพื่อรับเศษวิญญาณบริสุทธิ์แบบเลือกได้' },
        ])}
      </div>

      <div class="detail-action-toolbar is-compact-actions">
        <button type="button" class="btn btn-xs btn-gold" id="btn-inv-open-omni-converter" data-omni-rarity="${rarity}">
          ✨ เลือกแปลงเป็นเศษสัตว์เลี้ยง (${meta.rarityLabel})
        </button>
      </div>
    </div>
  `;
}

function renderHeroShardJigsawHtml(heroId: string, element: string, fallbackEmoji: string): string {
  const sprite = getPetSpriteSet(heroId);
  const portraitHtml = sprite?.idle
    ? `<img src="${sprite.idle}" alt="" class="hero-shard-jigsaw-sprite" loading="lazy" decoding="async" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'" /><span class="hero-shard-jigsaw-emoji" style="display:none">${fallbackEmoji}</span>`
    : `<span class="hero-shard-jigsaw-emoji">${fallbackEmoji}</span>`;

  return `
    <span class="hero-shard-jigsaw-box element-${element}">
      <span class="hero-shard-jigsaw-window">${portraitHtml}</span>
      <img src="/assets/icons/resources/hero_shard_jigsaw_frame.png" alt="" class="hero-shard-jigsaw-frame" loading="lazy" decoding="async" />
    </span>
  `;
}

function renderShardDetailPaneHtml(sh: StorageShardItem): string {
  const avatar = getFighterAvatarEmoji(sh.heroId, sh.element);
  const progressPercent = sh.requiredForNextStar > 0
    ? Math.min(100, Math.round((sh.count / sh.requiredForNextStar) * 100))
    : 100;

  return `
    <div class="inventory-detail-card is-inline-detail item-shard-detail">
      <div class="detail-header is-compact">
        <div class="detail-icon-wrap shard-icon-wrap">
          <span class="detail-icon">${renderHeroShardJigsawHtml(sh.heroId, sh.element, avatar)}</span>
        </div>
        <div class="detail-title-info">
          <div class="detail-name">${sh.heroName}</div>
          <div class="detail-sub-badges">
            <span class="element-badge element-${sh.element}">${sh.element}</span>
            <span class="star-badge">${sh.currentStars > 0 ? '★'.repeat(sh.currentStars) : 'ยังไม่ครอบครอง'}</span>
            <span class="slot-badge qty-inline-pill">มี <strong>${sh.count}</strong></span>
          </div>
        </div>
      </div>

      <div class="detail-inline-body">
        <div class="detail-desc detail-desc-compact">ใช้ปลุกพลังเพิ่มดาวให้สัตว์เลี้ยงเพื่อเพิ่มตัวคูณสเตตัสพื้นฐาน</div>

        <div class="detail-section">
          <div class="section-title">⭐ ความคืบหน้าอัปดาว</div>
          ${sh.requiredForNextStar > 0 ? `
            <div class="shard-progress-box">
              <div class="shard-progress-labels">
                <span>ขั้นถัดไป:</span>
                <span><strong>${sh.count}</strong> / ${sh.requiredForNextStar} (${progressPercent}%)</span>
              </div>
              <div class="progress-bar-track">
                <div class="progress-bar-fill" style="width: ${progressPercent}%;"></div>
              </div>
            </div>
          ` : `
            <div class="alert alert-success">★5 ระดับดาวสูงสุดแล้ว</div>
          `}
        </div>

        ${renderSellBoxHtml({
          itemType: 'shard',
          itemId: sh.heroId,
          itemName: `เศษ ${sh.heroName}`,
          quote: getHeroShardSellQuote(sh.heroId),
        })}

        ${renderObtainSourcesSectionHtml(sh.obtainSources || storageManager.getShardSources(sh.heroId))}
      </div>
    </div>
  `;
}

// ============================================================================
// 4. หมวดเสบียงและไข่ (Consumables Split Grid + Inline Detail)
// ============================================================================

function renderConsumablesGridHtml(): string {
  const state = inventoryViewState;
  const save = saveManager.getData();
  const items = storageManager.getConsumablesList(save, true);

  let activeItem = items.find(c => c.id === state.selectedConsumableId) || null;
  if (!activeItem && items.length > 0) {
    activeItem = items[0];
    state.selectedConsumableId = activeItem.id;
  }

  const slotsHtml = items.map(c => {
    const isSelected = Boolean(activeItem && c.id === activeItem.id);
    return `
      <button
        type="button"
        class="inv-slot-box item-con ${isSelected ? 'is-selected' : ''}"
        data-item-type="consumable"
        data-item-id="${c.id}"
        title="${c.name} (${c.count.toLocaleString()})"
      >
        <span class="inv-slot-icon">${renderResourceIconHtml(c.id, c.icon)}</span>
        <span class="inv-slot-count">${formatCompactNumber(c.count)}</span>
      </button>
    `;
  }).join('');

  return renderSplitPaneShellHtml({
    countLabel: `🍖 เสบียง & ไข่: <strong>${items.length}</strong> ชนิด`,
    emptyIcon: '🍖',
    emptyTitle: 'ไม่มีเสบียงหรือไข่ในคลัง',
    emptyDesc: 'รับเสบียงและไข่ได้จากการผจญภัย เควสต์ หรือร้านค้า',
    slotsHtml,
    hasItems: items.length > 0,
    detailHtml: activeItem ? renderConsumableDetailPaneHtml(activeItem) : '',
  });
}

function renderConsumableDetailPaneHtml(c: StorageConsumableItem): string {
  const usageText =
    c.id.includes('eggs') ? 'นำไปฟักได้ที่ตู้ฟักไข่สัตว์เลี้ยง (Incubator)' :
    c.id === 'food' ? 'ใช้เพิ่มเลเวลสัตว์เลี้ยงที่หน้าคลังสัตว์เลี้ยง' :
    c.id === 'gold' ? 'ใช้เป็นค่าธรรมเนียมอัปเกรด ตีบวก และขยายคลัง' :
    c.id === 'crystals' ? 'ใช้ขยายคลัง เสริมโชคคราฟท์ และเร่งฟักไข่' :
    c.id === 'warmth' ? 'ใช้เร่งเวลาฟักไข่ในตู้อบ (-10 นาที/แต้ม)' : '';

  return `
    <div class="inventory-detail-card is-inline-detail item-con-detail">
      <div class="detail-header is-compact">
        <div class="detail-icon-wrap consumable-icon-wrap">
          <span class="detail-icon">${renderResourceIconHtml(c.id, c.icon)}</span>
        </div>
        <div class="detail-title-info">
          <div class="detail-name">${c.name}</div>
          <div class="detail-sub-badges">
            <span class="slot-badge qty-inline-pill">คงเหลือ <strong>${c.count.toLocaleString()}</strong></span>
          </div>
        </div>
      </div>

      <div class="detail-inline-body">
        <div class="detail-desc detail-desc-compact">${c.description}${usageText ? ` • <strong>ใช้สำหรับ:</strong> ${usageText}` : ''}</div>
        ${renderSellBoxHtml({
          itemType: 'consumable',
          itemId: c.id,
          itemName: c.name,
          quote: getConsumableSellQuote(c.id),
        })}
        ${renderObtainSourcesSectionHtml(c.obtainSources || storageManager.getConsumableSources(c.id))}
      </div>
    </div>
  `;
}

function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) {
    return (num / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 10_000) {
    return (num / 1_000).toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return num.toLocaleString();
}

/**
 * เรนเดอร์หน้าต่างขยายช่องเก็บคลัง (Expand Storage Modal)
 */
function renderExpandCapacityModalHtml(currentCount: number, currentCap: number): string {
  const save = saveManager.getData();
  const nextCap = Math.min(MAX_STORAGE_CAPACITY, currentCap + STORAGE_EXPANSION_STEP);
  const isMax = currentCap >= MAX_STORAGE_CAPACITY;

  return `
    <div class="modal-backdrop" id="expand-modal-backdrop">
      <div class="modal-dialog expand-storage-dialog">
        <div class="modal-header">
          <h3>📦 ขยายความจุคลังเครื่องประดับ</h3>
          <button class="modal-close-btn" id="btn-close-expand">✕</button>
        </div>

        <div class="modal-body">
          <div class="expand-preview-box">
            <div class="preview-metric">
              <span class="metric-lbl">ความจุปัจจุบัน</span>
              <span class="metric-val">${currentCap} ช่อง</span>
            </div>
            <div class="preview-arrow">➔</div>
            <div class="preview-metric new-val">
              <span class="metric-lbl">ความจุใหม่</span>
              <span class="metric-val text-success">${nextCap} ช่อง</span>
            </div>
          </div>

          <p class="expand-desc">
            เพิ่มพื้นที่จัดเก็บเครื่องประดับและเครื่องรางอีก <strong>+${STORAGE_EXPANSION_STEP} ช่อง</strong> 
            เพื่อรองรับการสะสมไอเทมเซ็ตและการจัดกระเป๋า (ความจุสูงสุด ${MAX_STORAGE_CAPACITY} ช่อง)
          </p>

          ${isMax ? `
            <div class="alert alert-warning">คลังเก็บของขยายเต็มเพดานสูงสุดแล้ว (${MAX_STORAGE_CAPACITY} ช่อง)</div>
          ` : `
            <div class="expansion-options">
              <button class="expand-opt-btn btn-gold" id="btn-expand-with-gold" ${save.inventory.gold < EXPANSION_COST_GOLD ? 'disabled' : ''}>
                <div class="opt-curr">🪙 เหรียญทอง</div>
                <div class="opt-cost">${EXPANSION_COST_GOLD.toLocaleString()} Gold</div>
                <div class="opt-have">(มีอยู่ ${save.inventory.gold.toLocaleString()})</div>
              </button>

              <button class="expand-opt-btn btn-crystals" id="btn-expand-with-crystals" ${save.inventory.crystals < EXPANSION_COST_CRYSTALS ? 'disabled' : ''}>
                <div class="opt-curr">💎 คริสตัลสมดุล</div>
                <div class="opt-cost">${EXPANSION_COST_CRYSTALS.toLocaleString()} Crystals</div>
                <div class="opt-have">(มีอยู่ ${save.inventory.crystals.toLocaleString()})</div>
              </button>
            </div>
          `}
        </div>

        <div class="modal-footer">
          <button class="btn btn-outline" id="btn-cancel-expand">ยกเลิก</button>
        </div>
      </div>
    </div>
  `;
}

function formatStatKeyName(key: string): string {
  const map: Record<string, string> = {
    maxHp: 'พลังชีวิตสูงสุด (Max HP)',
    maxSp: 'พลังวิญญาณ (Max SP)',
    atk: 'พลังโจมตี (ATK)',
    def: 'พลังป้องกัน (DEF)',
    spd: 'ความเร็ว (SPD)',
    hit: 'ความแม่นยำ (HIT)',
    flee: 'การหลบหลีก (FLEE)',
    cri: 'อัตราคริติคอล (CRI Rate %)',
    criDmg: 'ความแรงคริติคอล (CRI DMG %)',
    armorBreak: 'เจาะเกราะ (Armor Break %)',
    block: 'บล็อกความเสียหาย (Block %)',
  };
  return map[key] || key;
}

/**
 * เชื่อมโยง Event Listeners สำหรับหน้าจอคลังเก็บของ
 */
export function bindInventoryEvents(container: HTMLElement, onRerender: () => void): void {
  const state = inventoryViewState;

  // 1. หมวดหมู่หลัก (Category Tabs)
  const omniConverterBtn = container.querySelector<HTMLButtonElement>('#btn-inv-open-omni-converter');
  omniConverterBtn?.addEventListener('click', () => {
    const targetRarity = omniConverterBtn.dataset.omniRarity as OmniShardRarity | undefined;
    openOmniShardConverterModal(() => onRerender(), targetRarity);
  });

  // 1.5 ปุ่มซ่อน/แสดงแถบตัวกรองเครื่องประดับ
  container.querySelector('#btn-toggle-inv-filters')?.addEventListener('click', () => {
    state.isFiltersExpanded = !state.isFiltersExpanded;
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('.inv-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat as InventoryCategory;
      if (cat && state.activeCategory !== cat) {
        state.activeCategory = cat;
        state.isDetailModalOpen = false;
        onRerender();
      }
    });
  });

  // 2. ตัวกรองสล็อต (Slot Filter)
  container.querySelectorAll<HTMLButtonElement>('[data-filter-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      const slot = btn.dataset.filterSlot as AccessorySlotFilter;
      if (slot) {
        state.slotFilter = slot;
        onRerender();
      }
    });
  });

  // 3. ตัวกรองระดับความหายาก (Rarity Filter)
  container.querySelectorAll<HTMLButtonElement>('[data-filter-rarity]').forEach(btn => {
    btn.addEventListener('click', () => {
      const rar = btn.dataset.filterRarity as AccessoryRarityFilter;
      if (rar) {
        state.rarityFilter = rar;
        onRerender();
      }
    });
  });

  // 4. สลับโหมดเฉพาะที่สวมใส่ / เฉพาะที่ล็อก
  const toggleEqBtn = container.querySelector('#btn-toggle-equipped');
  toggleEqBtn?.addEventListener('click', () => {
    state.onlyEquipped = !state.onlyEquipped;
    onRerender();
  });

  const toggleLockBtn = container.querySelector('#btn-toggle-locked');
  toggleLockBtn?.addEventListener('click', () => {
    state.onlyLocked = !state.onlyLocked;
    onRerender();
  });

  // 5. เรียงลำดับ (Sort Select)
  const sortSelect = container.querySelector<HTMLSelectElement>('#inv-sort-select');
  sortSelect?.addEventListener('change', () => {
    state.sortBy = sortSelect.value as AccessorySortOption;
    onRerender();
  });

  // 6. ช่องค้นหา (Search Input)
  const searchInput = container.querySelector<HTMLInputElement>('#inv-search-input');
  searchInput?.addEventListener('input', () => {
    state.searchQuery = searchInput.value;
    onRerender();
  });

  const clearSearchBtn = container.querySelector('#btn-clear-search');
  clearSearchBtn?.addEventListener('click', () => {
    state.searchQuery = '';
    onRerender();
  });

  // 7. การคลิกเลือกช่องไอเทมเพื่อเปิดหน้าต่างรายละเอียด (Item Detail Modal)
  container.querySelectorAll<HTMLButtonElement>('.inv-slot-box').forEach(slot => {
    slot.addEventListener('click', () => {
      const itemType = slot.dataset.itemType;
      if (itemType === 'accessory') {
        const id = slot.dataset.instanceId;
        if (id) {
          state.selectedAccessoryId = id;
          state.isDetailModalOpen = true;
          onRerender();
        }
      } else if (itemType === 'material') {
        const id = slot.dataset.itemId;
        if (id) {
          state.selectedMaterialId = id;
          state.isDetailModalOpen = true;
          onRerender();
        }
      } else if (itemType === 'omni_shard') {
        const rarity = slot.dataset.omniRarity as OmniShardRarity | undefined;
        if (rarity) {
          state.selectedOmniShardRarity = rarity;
          state.selectedShardHeroId = null;
          state.isDetailModalOpen = true;
          onRerender();
        }
      } else if (itemType === 'shard') {
        const id = slot.dataset.itemId;
        if (id) {
          state.selectedShardHeroId = id;
          state.selectedOmniShardRarity = null;
          state.isDetailModalOpen = true;
          onRerender();
        }
      } else if (itemType === 'consumable') {
        const id = slot.dataset.itemId;
        if (id) {
          state.selectedConsumableId = id;
          state.isDetailModalOpen = true;
          onRerender();
        }
      }
    });
  });

  // 7.1 ปิดหน้าต่างรายละเอียดไอเทม (Close Button / Footer Button / Backdrop Click)
  const closeDetailModal = () => {
    state.isDetailModalOpen = false;
    onRerender();
  };
  container.querySelector('#btn-close-item-detail')?.addEventListener('click', closeDetailModal);
  container.querySelector('#btn-close-item-detail-footer')?.addEventListener('click', closeDetailModal);
  const detailBackdrop = container.querySelector('#item-detail-modal-backdrop');
  detailBackdrop?.addEventListener('click', (e) => {
    if (e.target === detailBackdrop) {
      closeDetailModal();
    }
  });

  // 8. ปุ่มล็อกไอเทมในหน้าต่างรายละเอียด
  const toggleLockDetailBtn = container.querySelector<HTMLButtonElement>('#btn-toggle-lock-detail');
  toggleLockDetailBtn?.addEventListener('click', () => {
    const id = toggleLockDetailBtn.dataset.instanceId;
    if (id) {
      const res = storageManager.toggleLock(id);
      showToast(res.message, res.isLocked ? 'success' : 'info');
      onRerender();
    }
  });

  // 9. ปุ่มเปิด Workshop ตีบวก/ลงอาคม จากหน้าต่างรายละเอียด
  const openWorkshopDetailBtn = container.querySelector<HTMLButtonElement>('#btn-open-workshop-detail');
  openWorkshopDetailBtn?.addEventListener('click', () => {
    const id = openWorkshopDetailBtn.dataset.instanceId;
    if (id) {
      state.isDetailModalOpen = false;
      container.querySelector('#item-detail-modal-backdrop')?.remove();
      openWorkshopModal(container, id, () => {
        onRerender();
      });
    }
  });

  // 10. เปิดหน้าต่างขยายคลัง (Expand Modal)
  const openExpandBtn = container.querySelector('#btn-open-expand-modal');
  openExpandBtn?.addEventListener('click', () => {
    state.isExpandModalOpen = true;
    onRerender();
  });

  const closeExpandBtn = container.querySelector('#btn-close-expand');
  closeExpandBtn?.addEventListener('click', () => {
    state.isExpandModalOpen = false;
    onRerender();
  });

  const cancelExpandBtn = container.querySelector('#btn-cancel-expand');
  cancelExpandBtn?.addEventListener('click', () => {
    state.isExpandModalOpen = false;
    onRerender();
  });

  // ขยายคลังด้วยทอง
  const expandGoldBtn = container.querySelector('#btn-expand-with-gold');
  expandGoldBtn?.addEventListener('click', () => {
    const res = storageManager.expandStorage('gold');
    if (res.success) {
      showToast(`🎉 ${res.message}`, 'success');
      state.isExpandModalOpen = false;
      onRerender();
    } else {
      showToast(`⚠️ ${res.message}`, 'error');
    }
  });

  // ขยายคลังด้วยคริสตัล
  const expandCrystalsBtn = container.querySelector('#btn-expand-with-crystals');
  expandCrystalsBtn?.addEventListener('click', () => {
    const res = storageManager.expandStorage('crystals');
    if (res.success) {
      showToast(`🎉 ${res.message}`, 'success');
      state.isExpandModalOpen = false;
      onRerender();
    } else {
      showToast(`⚠️ ${res.message}`, 'error');
    }
  });

  // 11. ปุ่มเปิดโต๊ะคราฟท์จากแถบ Capacity Bar ของ Storage Vault
  const openCraftBtn = container.querySelector('#btn-open-workshop-craft');
  openCraftBtn?.addEventListener('click', () => {
    openWorkshopModal(container, null, () => {
      onRerender();
    }, 'craft');
  });

  // 12. ปุ่มไปหลอมสร้างจากการ์ดใบคราฟท์หรือเศษวัตถุดิบ
  container.querySelectorAll<HTMLButtonElement>('.btn-craft-from-material').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const matId = btn.dataset.materialId;
      let recipeId: string | undefined;
      if (matId) {
        if (matId.startsWith('bp_')) {
          recipeId = matId.replace('bp_', 'recipe_');
        } else if (matId.startsWith('shard_accessory_')) {
          recipeId = matId.replace('shard_accessory_', 'recipe_bracelet_');
        }
      }
      state.isDetailModalOpen = false;
      container.querySelector('#item-detail-modal-backdrop')?.remove();
      openWorkshopModal(container, null, () => {
        onRerender();
      }, 'craft', recipeId);
    });
  });

  // 13. ระบบขายของออกจากคลัง (Sell Accessory / Batch Sell Rank B / Sell Stackables)
  const sellAccBtn = container.querySelector<HTMLButtonElement>('#btn-sell-accessory-detail');
  sellAccBtn?.addEventListener('click', () => {
    const id = sellAccBtn.dataset.instanceId;
    if (!id) return;
    const rarity = sellAccBtn.dataset.itemRarity || 'B';
    const name = sellAccBtn.dataset.itemName || 'เครื่องประดับ';
    const price = Number(sellAccBtn.dataset.sellPrice || 0);
    if ((rarity === 'S' || rarity === 'SS' || price >= 1000) && !window.confirm(`ยืนยันขาย "${name}" (${rarity}) รับ +${price.toLocaleString()} 🪙?\n(จะไม่ได้รับวัตถุดิบคืนเหมือนการย่อยสลาย)`)) {
      return;
    }
    const res = sellAccessory(id);
    if (res.success) {
      showToast(res.message, 'success');
      state.selectedAccessoryId = null;
      onRerender();
    } else {
      showToast(`⚠️ ${res.message}`, 'error');
    }
  });

  const batchSellBBtn = container.querySelector<HTMLButtonElement>('#btn-batch-sell-b');
  batchSellBBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const save = saveManager.getData();
    const filtered = storageManager.getFilteredAccessories({
      slot: state.slotFilter,
      rarity: state.rarityFilter,
      sortBy: state.sortBy,
      searchQuery: state.searchQuery,
      onlyEquipped: state.onlyEquipped,
      onlyLocked: state.onlyLocked,
    }, save);
    const ids = filtered.filter(i => i.rarity === 'B' && getAccessorySellQuote(i, save).sellable).map(i => i.instanceId);
    if (ids.length === 0) return;
    const total = ids.reduce((sum, id) => sum + getAccessorySellQuote(save.inventory.accessories[id], save).unitPrice, 0);
    if (!window.confirm(`ยืนยันขายเครื่องประดับเกรด B ที่ไม่ล็อกและไม่สวมใส่ทั้งหมด ${ids.length} ชิ้น?\nรับทองรวม +${total.toLocaleString()} 🪙`)) {
      return;
    }
    const res = batchSellAccessories(ids);
    if (res.success) {
      showToast(res.message, 'success');
      state.selectedAccessoryId = null;
      onRerender();
    } else {
      showToast(`⚠️ ${res.message}`, 'error');
    }
  });

  container.querySelectorAll<HTMLElement>('.inv-sell-box[data-sell-type]').forEach(box => {
    const sellType = box.dataset.sellType as 'material' | 'consumable' | 'shard';
    const sellId = box.dataset.sellId || '';
    const sellName = box.dataset.sellName || sellId;
    const unitPrice = Number(box.dataset.unitPrice || 0);
    const maxQty = Math.max(1, Number(box.dataset.maxQty || 1));
    const input = box.querySelector<HTMLInputElement>('.inv-sell-qty-input');
    const totalSpan = box.querySelector<HTMLElement>('.inv-sell-total');
    const confirmBtn = box.querySelector<HTMLButtonElement>('[data-sell-action="confirm"]');

    const syncQty = (raw: number) => {
      const clamped = Math.max(1, Math.min(maxQty, Math.floor(Number.isFinite(raw) ? raw : 1)));
      if (input) input.value = String(clamped);
      if (totalSpan) totalSpan.textContent = (clamped * unitPrice).toLocaleString();
      return clamped;
    };

    input?.addEventListener('input', () => {
      syncQty(Number(input.value));
    });

    box.querySelectorAll<HTMLButtonElement>('.btn-sell-step').forEach(btn => {
      btn.addEventListener('click', () => {
        const cur = Number(input?.value || 1);
        const step = btn.dataset.step;
        if (step === '-1') syncQty(cur - 1);
        else if (step === '+1') syncQty(cur + 1);
        else if (step === '+10') syncQty(cur + 10);
        else if (step === 'half') syncQty(Math.max(1, Math.floor(maxQty / 2)));
        else if (step === 'max') syncQty(maxQty);
      });
    });

    confirmBtn?.addEventListener('click', () => {
      const qty = syncQty(Number(input?.value || 1));
      const totalGold = qty * unitPrice;
      const isRareBp = sellType === 'material' && (sellId.startsWith('bp_') && !sellId.endsWith('_b'));
      if ((isRareBp || totalGold >= 2000) && !window.confirm(`ยืนยันขาย "${sellName}" จำนวน ${qty.toLocaleString()} ชิ้น รับ +${totalGold.toLocaleString()} 🪙?`)) {
        return;
      }
      const res =
        sellType === 'material'
          ? sellMaterial(sellId, qty)
          : sellType === 'consumable'
            ? sellConsumable(sellId, qty)
            : sellHeroShard(sellId, qty);
      if (res.success) {
        showToast(res.message, 'success');
        onRerender();
      } else {
        showToast(`⚠️ ${res.message}`, 'error');
      }
    });
  });
}
