/**
 * Workshop Modal: หน้าต่างเวิร์กช็อปตีบวก เสริมพลัง ลงอาคม ย่อยสลาย และหลอมสร้าง (Phase 3 MMORPG Workshop)
 * 
 * รองรับ:
 * 1. เสริมพลัง (Enhance +1 ถึง +12) พร้อมอัตราความสำเร็จ, จุดปลอดภัย +3/+6/+9 และสะสม Pity Stack (+5% ต่อการพลาด)
 * 2. ลงอาคม (Enchant Sub-Stats) สุ่มออปชั่นรองและออปชั่นเจาะจงขนาดสัตว์เลี้ยง (Bonus vs S/M/L)
 * 3. ย่อยสลาย (Salvage) คืนเหรียญทอง หินเสริมพลัง ผงมนตรา และมีโอกาสกู้คืนใบคราฟท์ พร้อมระบบป้องกันไอเทมล็อก
 * 4. หลอมสร้าง (Crafting Workshop) คราฟท์เครื่องประดับด้วยใบคราฟท์และเศษวัตถุดิบ พร้อมระบบเสริมโชคด้วยเพชร (B->A, A->S)
 *    และนโยบายคืนใบคราฟท์ 20% โดยไอเทมเริ่มต้นที่ +0 ออฟว่างตามกฎ Milestone +3 Fair Play
 */

import { saveManager, type PlayerSaveData } from '../engine/save_manager';
import { shopManager } from '../engine/shop_manager';
import { storageManager, renderResourceIconHtml, type ItemSourceInfo } from '../engine/storage_manager';
import { getAllHeroes } from '../engine/combat';
import { getTribeInfo } from '../engine/pet_tribe';
import { openTribeGuideModal } from './tribe_guide_modal';
import { openFeatureGuideModal, navTabToGuideTopic } from './feature_guide_modal';
import {
  equipmentManager,
  getEnhanceCostAndRate,
  getEnhanceTransferPreview,
  transferAccessoryEnhance,
  getAccessoryTotalStats,
  getEnchantCost,
  getMaxEnchantSlots,
  getNextEnchantMilestone,
  getSalvageYield,
  renderAccessoryIconHtml,
  ACCESSORY_SETS,
  ACCESSORY_TEMPLATES,
  type AccessoryItem,
  type AccessoryNumericStatKey,
  type AccessoryRarity,
  type AccessoryStats,
  type EnhanceResult,
} from '../engine/equipment_manager';
import {
  ACCESSORY_BLUEPRINTS,
  ACCESSORY_SHARDS,
  CRAFTING_RECIPES,
  checkCraftingAvailability,
  type CraftResult,
} from '../engine/crafting_manager';
import { showToast } from './toast';
import { audioManager } from '../engine/audio_manager';
import { renderWandWorkshopHtml, bindWandWorkshopEvents } from './wand_view';

export type WorkshopTab = 'enhance' | 'transfer' | 'enchant' | 'salvage' | 'craft' | 'wand';
export type AutoEnhanceTarget = 3 | 6 | 9 | 12;
export type CraftSlotFilter = 'all' | 'bracelet' | 'necklace' | 'ring';
export type CraftRarityFilter = 'all' | 'B' | 'A' | 'S' | 'SS';
export type WorkshopRouteHandler = (tab: WorkshopTab) => void;

export interface EnhanceResultDisplay {
  result: EnhanceResult;
  statsBefore: Record<string, number>;
  statsAfter: Record<string, number>;
  statsDiff: Record<string, number>;
  unlockedEnchantSlot?: number | null;
}

export interface WorkshopModalState {
  currentInstanceId: string | null;
  activeTab: WorkshopTab;
  selectedRecipeId: string;
  slotFilter: CraftSlotFilter;
  rarityFilter: CraftRarityFilter;
  useGemUpgrade: boolean;
  focusSetId?: string | null;
  lastCraftResult: CraftResult | null;
  lockedAffixIds: Set<string>;
  useLuckOre?: boolean;
  useProtectOre?: boolean;
  isEnhancing?: boolean;
  isAutoEnhancing?: boolean;
  autoEnhanceTarget?: AutoEnhanceTarget;
  autoEnhanceProgress?: {
    target: AutoEnhanceTarget;
    attempts: number;
    successes: number;
    fails: number;
    goldSpent: number;
    stonesSpent: number;
  } | null;
  lastEnhanceResult?: EnhanceResultDisplay | null;
  transferSourceId?: string | null;
  transferTargetId?: string | null;
  transferPickMode?: 'source' | 'target';
  savedItemGridScrollTop?: number;
  savedCraftListScrollTop?: number;
  savedPageScrollY?: number;
  savedMainColScrollTop?: number;
}

export interface WorkshopPageState extends WorkshopModalState {
  itemSlotFilter: CraftSlotFilter;
  returnTab: string | null;
  isActionModalOpen: boolean;
}

const HERO_NAME_MAP = new Map(getAllHeroes().map(h => [h.id, h.name]));

const workshopPageState: WorkshopPageState = {
  currentInstanceId: null,
  activeTab: 'craft',
  selectedRecipeId: 'recipe_bracelet_b',
  slotFilter: 'all',
  rarityFilter: 'all',
  itemSlotFilter: 'all',
  useGemUpgrade: false,
  lastCraftResult: null,
  lockedAffixIds: new Set<string>(),
  useLuckOre: false,
  useProtectOre: false,
  isEnhancing: false,
  isAutoEnhancing: false,
  autoEnhanceTarget: 3,
  autoEnhanceProgress: null,
  lastEnhanceResult: null,
  transferSourceId: null,
  transferTargetId: null,
  transferPickMode: 'source',
  returnTab: null,
  savedItemGridScrollTop: 0,
  savedCraftListScrollTop: 0,
  savedPageScrollY: 0,
  savedMainColScrollTop: 0,
  isActionModalOpen: false,
};

export type WorkshopShopNavigateHandler = (tab: 'supply' | 'premium', catalogId: string) => void;

let globalWorkshopRouteHandler: WorkshopRouteHandler | null = null;
let globalWorkshopShopNavigateHandler: WorkshopShopNavigateHandler | null = null;
let getCurrentAppTabHandler: (() => string) | null = null;
let pendingEnhanceTimer: ReturnType<typeof setTimeout> | null = null;
let pendingAutoEnhanceTimer: ReturnType<typeof setTimeout> | null = null;
let pendingEnhanceSfxTimers: ReturnType<typeof setTimeout>[] = [];

function clearPendingAutoEnhanceTimer(state?: WorkshopModalState): void {
  if (pendingAutoEnhanceTimer) {
    clearTimeout(pendingAutoEnhanceTimer);
    pendingAutoEnhanceTimer = null;
  }
  if (state) {
    state.isAutoEnhancing = false;
    state.autoEnhanceProgress = null;
  }
}

function clearPendingEnhanceSfxTimers(): void {
  for (const t of pendingEnhanceSfxTimers) {
    clearTimeout(t);
  }
  pendingEnhanceSfxTimers = [];
}

export function registerWorkshopRouteHandler(
  handler: WorkshopRouteHandler | null,
  getCurrentTab?: () => string
): void {
  globalWorkshopRouteHandler = handler;
  getCurrentAppTabHandler = getCurrentTab || null;
}

export function registerWorkshopShopNavigateHandler(
  handler: WorkshopShopNavigateHandler | null
): void {
  globalWorkshopShopNavigateHandler = handler;
}

/**
 * หน้าต่างทางลัดเมื่อไม่มีแร่เสริมโชค แร่กันลดระดับ หรือหินสกัดพลังถ่ายโอนในคลัง — แสดงข้อมูลสินค้าและนำทางไปโฟกัสที่ร้านค้าทันที
 */
function openEnhanceOreShopPromptModal(
  oreKind: 'luck' | 'protect' | 'transfer',
  ownedCount: number,
  neededCount: number,
  onBeforeNavigate?: () => void
): void {
  const existing = document.getElementById('ws-ore-shop-modal-backdrop');
  if (existing) existing.remove();

  const isLuck = oreKind === 'luck';
  const isTransfer = oreKind === 'transfer';
  const shopTab: 'supply' | 'premium' = isLuck ? 'supply' : 'premium';
  const catalogId = isLuck
    ? 'supply_enhance_luck_ore'
    : isTransfer
    ? 'prem_enhance_transfer_stone'
    : 'prem_enhance_protect_ore';
  const liveItem = shopManager.getCatalogForTab(shopTab).find((c) => c.id === catalogId);

  const itemName = isLuck
    ? 'แร่เสริมโชคตีบวก'
    : isTransfer
    ? 'หินสกัดพลังถ่ายโอน'
    : 'แร่ศิลาพิทักษ์ระดับ (กันลดระดับ)';
  const itemIconHtml = isLuck
    ? renderResourceIconHtml('enhance_luck_ore', '🌟', 'res-item-icon-img')
    : isTransfer
    ? renderResourceIconHtml('enhance_transfer_stone', '🔮', 'res-item-icon-img')
    : renderResourceIconHtml('enhance_protect_ore', '🛡️', 'res-item-icon-img');
  const effectDesc = isLuck
    ? 'ใช้เมื่อตีบวก +6 ขึ้นไป เพื่อเพิ่มโอกาสตีบวกสำเร็จ +15%'
    : isTransfer
    ? 'ใช้สกัดและโอนย้ายระดับตีบวก (+1 ถึง +12) และมนตราทั้งหมด 100% ไปยังอุปกรณ์ชนิดเดียวกัน (ต้นทางเหลือ +0)'
    : 'ใช้เมื่อตีบวกขั้นเสี่ยงลดระดับ (+7/+8/+10/+11) ป้องกันระดับลด 100% เมื่อพลาด';
  const shopTabLabel = shopTab === 'premium' ? 'ร้านพรีเมียม' : 'ร้านเสบียง';
  const price = liveItem?.price ?? (isLuck ? 1200 : isTransfer ? 40 : 25);
  const currency = liveItem?.currency ?? (isLuck ? 'gold' : 'crystals');
  const priceIcon = currency === 'crystals' ? '💎' : '🪙';
  const statusHeadline =
    ownedCount <= 0
      ? `ยังไม่มี "${itemName}" ในคลัง`
      : `"${itemName}" ไม่เพียงพอ (มี ${ownedCount} / ต้องใช้ ${neededCount} ก้อน)`;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="res-modal-backdrop ws-ore-shop-modal-backdrop" id="ws-ore-shop-modal-backdrop" role="dialog" aria-modal="true" aria-label="ซื้อไอเทมตีบวกที่ร้านค้า">
      <div class="res-modal-card res-modal-card--compact">
        <div class="res-modal-head">
          <div>
            <h3>${isLuck ? '🌟 แร่เสริมโชคตีบวก' : isTransfer ? '🔮 หินสกัดพลังถ่ายโอน' : '🛡️ แร่กันลดระดับ'}</h3>
            <p class="res-modal-sub">นำทางไปยังสินค้าในร้านค้าโดยอัตโนมัติ</p>
          </div>
          <button type="button" class="res-modal-close" id="btn-ws-ore-shop-close" aria-label="ปิดหน้าต่าง">✕</button>
        </div>
        <div class="res-item-empty-state">
          <div class="ries-icon">${itemIconHtml}</div>
          <div class="ries-title">${statusHeadline}</div>
          <div class="ries-sub">${effectDesc}</div>
          <div class="res-item-shop-cta-box">
            <span class="ries-price-pill">ราคา ${priceIcon} ${price.toLocaleString()} / ชิ้น • ${shopTabLabel}</span>
            <button type="button" class="btn btn-gold res-item-go-shop-btn" id="btn-ws-ore-go-shop">
              🛒 ไปซื้อที่${shopTabLabel} →
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const backdrop = wrapper.firstElementChild as HTMLElement | null;
  if (!backdrop) return;
  document.body.appendChild(backdrop);

  const closePrompt = () => backdrop.remove();
  backdrop.querySelector('#btn-ws-ore-shop-close')?.addEventListener('click', closePrompt);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closePrompt();
  });
  backdrop.querySelector('#btn-ws-ore-go-shop')?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    closePrompt();
    onBeforeNavigate?.();
    document.getElementById('workshop-modal-backdrop')?.remove();
    if (globalWorkshopShopNavigateHandler) {
      globalWorkshopShopNavigateHandler(shopTab, catalogId);
    } else {
      showToast(`เปิดเมนูร้านค้า > ${shopTabLabel} เพื่อซื้อ ${itemName}`, 'info');
    }
  });
}

export function getWorkshopPageState(): Readonly<WorkshopPageState> {
  return workshopPageState;
}

export function clearWorkshopReturnTab(): void {
  workshopPageState.returnTab = null;
}

export function setWorkshopActionModalOpen(open: boolean): void {
  workshopPageState.isActionModalOpen = open;
}

export function openWorkshopItemForOnboarding(tab: 'craft' | 'enhance' | 'enchant'): boolean {
  const save = saveManager.getData();

  if (tab === 'craft') {
    const preferredOrder = ['recipe_bracelet_b', 'recipe_necklace_b', 'recipe_ring_b'];
    const readyId =
      preferredOrder.find(id => checkCraftingAvailability(id, save, { useGems: false }).available) ||
      Object.keys(CRAFTING_RECIPES).find(id => checkCraftingAvailability(id, save, { useGems: false }).available) ||
      'recipe_bracelet_b';
    workshopPageState.activeTab = 'craft';
    workshopPageState.selectedRecipeId = readyId;
    workshopPageState.isActionModalOpen = true;
    workshopPageState.lastCraftResult = null;
    return true;
  }

  const items = Object.values(save.inventory?.accessories || {});
  if (items.length === 0) return false;

  let chosen: AccessoryItem | undefined;
  if (tab === 'enchant') {
    chosen = items.find(it => (it.enhanceLevel || 0) >= 3) || items[0];
  } else {
    const under3 = items.filter(it => (it.enhanceLevel || 0) < 3).sort((a, b) => (b.enhanceLevel || 0) - (a.enhanceLevel || 0));
    chosen = under3[0] || items[0];
  }

  if (!chosen) return false;
  workshopPageState.activeTab = tab;
  workshopPageState.currentInstanceId = chosen.instanceId;
  workshopPageState.isActionModalOpen = true;
  workshopPageState.lastEnhanceResult = null;
  return true;
}

function formatBaseStatsSnippets(stats?: AccessoryStats | null): string[] {
  if (!stats) return [];
  const defs: Array<[AccessoryNumericStatKey, string, string]> = [
    ['atk', 'ATK', ''],
    ['maxHp', 'HP', ''],
    ['def', 'DEF', ''],
    ['spd', 'SPD', ''],
    ['cri', 'CRI', '%'],
    ['criDmg', 'CRI DMG', '%'],
    ['armorBreak', 'เจาะเกราะ', '%'],
    ['block', 'บล็อก', '%'],
    ['hit', 'HIT', ''],
    ['flee', 'FLEE', ''],
    ['maxSp', 'SP', ''],
  ];
  const snippets: string[] = [];
  for (const [key, label, suffix] of defs) {
    const val = stats[key];
    if (typeof val === 'number' && val !== 0) {
      snippets.push(`${label} +${val}${suffix}`);
    }
  }
  return snippets;
}

function buildAccessoryOwnerMap(save: PlayerSaveData): Map<string, string> {
  const ownerMap = new Map<string, string>();
  if (!save.ownedHeroes) return ownerMap;
  for (const [heroId, heroData] of Object.entries(save.ownedHeroes)) {
    if (!heroData?.equippedAccessories) continue;
    const heroName = HERO_NAME_MAP.get(heroId) || heroId;
    for (const instanceId of Object.values(heroData.equippedAccessories)) {
      if (instanceId) {
        ownerMap.set(instanceId, heroName);
      }
    }
  }
  return ownerMap;
}

/**
 * เรนเดอร์ HTML ของหน้าต่างเวิร์กช็อปทั้งระบบ (Pure rendering function สำหรับทดสอบและ UI)
 */
export function renderWorkshopModalHtml(state: WorkshopModalState, save: PlayerSaveData): string {
  const item = state.currentInstanceId ? save.inventory.accessories?.[state.currentInstanceId] : null;
  const inv = save.inventory;

  const modalRarityClass = item ? `rarity-${item.rarity.toLowerCase()}` : 'forge-mode';

  return `
    <div class="modal-backdrop workshop-backdrop" id="workshop-backdrop">
      <div class="workshop-modal ${modalRarityClass} ${state.activeTab === 'craft' ? 'craft-tab-active' : ''}">
        <!-- Header -->
        <div class="workshop-modal-header">
          <div class="workshop-title-group">
            <span class="workshop-title-icon">⚒️</span>
            <div class="workshop-title-texts">
              <h3>เวิร์กช็อปเครื่องประดับ (Accessory Workshop)</h3>
              <p class="workshop-subtitle">หลอมสร้าง เสริมพลัง สลักมนตรา และย่อยสลายคืนวัตถุดิบ</p>
            </div>
          </div>
          <div class="workshop-modal-header-actions">
            <button type="button" class="btn btn-xs btn-outline fg-inline-guide-btn" id="btn-workshop-guide" title="เปิดคู่มือการใช้งานเวิร์กช็อป">
              ❓ คู่มือ
            </button>
            <button class="modal-close-btn" id="btn-close-workshop" title="ปิดหน้าต่าง">✕</button>
          </div>
        </div>

        <!-- Item / Forge Highlight Bar -->
        ${item ? renderItemHighlightBar(item) : renderForgeHighlightBar()}

        <!-- Workshop Tabs Navigation (4 แท็บ MMORPG) -->
        <div class="workshop-tabs-nav">
          <button class="ws-tab-btn ${state.activeTab === 'craft' ? 'active' : ''}" data-tab="craft">
            📜 หลอมสร้าง (Craft)
          </button>
          <button class="ws-tab-btn ${state.activeTab === 'enhance' ? 'active' : ''}" data-tab="enhance">
            🔨 เสริมพลัง (+1..+12)
          </button>
          <button class="ws-tab-btn ${state.activeTab === 'enchant' ? 'active' : ''}" data-tab="enchant">
            ✨ สลักมนตรา (Enchant)
          </button>
          <button class="ws-tab-btn ${state.activeTab === 'salvage' ? 'active' : ''}" data-tab="salvage">
            ♻️ ย่อยสลาย (Salvage)
          </button>
          <button class="ws-tab-btn ${state.activeTab === 'wand' ? 'active' : ''}" data-tab="wand">
            🪄 ไม้กายสิทธิ์
          </button>
        </div>

        <!-- Workshop Body -->
        <div class="workshop-modal-body">
          ${state.activeTab === 'craft' ? renderCraftTabHtml(state, save) : ''}
          ${state.activeTab === 'wand' ? renderWandWorkshopHtml() : ''}
          ${state.activeTab === 'enhance'
            ? (item ? renderEnhanceTabHtml(item, inv, state) : renderAccessorySelectorHtml(save, 'enhance'))
            : ''}
          ${state.activeTab === 'enchant'
            ? (item ? renderEnchantTabHtml(item, inv, state.lockedAffixIds) : renderAccessorySelectorHtml(save, 'enchant'))
            : ''}
          ${state.activeTab === 'salvage'
            ? (item ? renderSalvageTabHtml(item, buildAccessoryOwnerMap(save).get(item.instanceId)) : renderAccessorySelectorHtml(save, 'salvage'))
            : ''}
        </div>

        <!-- Footer -->
        <div class="workshop-modal-footer">
          <div class="workshop-footer-vault-info">
            <span class="vault-info-icon">🎒</span>
            <span class="vault-info-text">คลังเครื่องประดับ: <strong>${Object.keys(inv.accessories || {}).length}/${inv.maxAccessorySlots || 60}</strong></span>
          </div>
          <button class="btn btn-outline" id="btn-cancel-workshop">ปิดหน้าต่าง</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * แถบแสดงไอเทมที่เลือกอยู่ด้านบน
 */
function renderItemHighlightBar(item: AccessoryItem): string {
  const setCfg = item.setId ? ACCESSORY_SETS[item.setId] : null;
  const slotLabel = item.slotType === 'bracelet' ? 'กำไล/ปลอกแขน' : item.slotType === 'necklace' ? 'สร้อยคอ/เครื่องราง' : 'แหวนมนตรา';

  return `
    <div class="workshop-item-bar rarity-${item.rarity.toLowerCase()}">
      <div class="item-bar-icon-box rarity-${item.rarity.toLowerCase()}">
        <span class="item-bar-icon">${renderAccessoryIconHtml(item.defId, item.icon || '💍')}</span>
        <span class="item-bar-enhance">+${item.enhanceLevel}</span>
      </div>
      <div class="item-bar-details">
        <div class="item-bar-name-row">
          <strong class="item-bar-name">${item.name}</strong>
          ${item.enhanceLevel > 0 ? `<span class="item-bar-plus">+${item.enhanceLevel}</span>` : ''}
          <span class="item-bar-rank rarity-${item.rarity.toLowerCase()}">${item.rarity}</span>
          <span class="item-bar-slot">${slotLabel}</span>
          ${item.isLocked ? '<span class="item-bar-lock">🔒 ล็อก</span>' : ''}
        </div>
        ${setCfg ? `<div class="item-bar-set">✨ ${setCfg.name}</div>` : ''}
      </div>
      <button class="btn btn-xs btn-outline-warning" id="btn-switch-workshop-item" title="เปลี่ยนชิ้นหรือไปเลือกไอเทมอื่น">
        🔄 เปลี่ยนชิ้น
      </button>
    </div>
  `;
}

/**
 * แถบแสดงสถานะแท่นหลอมสร้างเมื่อยังไม่ได้เลือกไอเทมชิ้นใด
 */
function renderForgeHighlightBar(): string {
  return `
    <div class="workshop-item-bar forge-mode-bar">
      <div class="item-bar-icon-box forge-icon-box">
        <span class="item-bar-icon">🔥</span>
      </div>
      <div class="item-bar-details">
        <div class="item-bar-name-row">
          <strong class="item-bar-name">แท่นหลอมสร้างเครื่องประดับโบราณ (Ancient Relic Forge)</strong>
          <span class="item-bar-rank rarity-forge">FORGE</span>
        </div>
        <div class="item-bar-forge-desc">
          สร้างไอเทมใหม่เริ่มต้นที่ +0 ออฟว่าง · ปลดล็อกออปชั่นรองผ่านการ Enchant ทุกๆ +3 (Milestone +3 Fair Play)
        </div>
      </div>
    </div>
  `;
}

function getFilteredCraftRecipes(state: WorkshopModalState) {
  return Object.values(CRAFTING_RECIPES).filter(r => {
    if (state.slotFilter !== 'all' && r.slotType !== state.slotFilter) return false;
    if (state.rarityFilter !== 'all' && r.baseRarity !== state.rarityFilter) return false;
    return true;
  });
}

function renderCraftFiltersBarHtml(state: WorkshopModalState): string {
  return `
    <div class="craft-filters-bar">
      <div class="filter-group-slots">
        <span class="filter-label">ช่องสวมใส่:</span>
        <button class="craft-filter-slot ${state.slotFilter === 'all' ? 'active' : ''}" data-slot="all">ทั้งหมด</button>
        <button class="craft-filter-slot ${state.slotFilter === 'bracelet' ? 'active' : ''}" data-slot="bracelet">กำไล</button>
        <button class="craft-filter-slot ${state.slotFilter === 'necklace' ? 'active' : ''}" data-slot="necklace">สร้อยคอ</button>
        <button class="craft-filter-slot ${state.slotFilter === 'ring' ? 'active' : ''}" data-slot="ring">แหวน</button>
      </div>

      <div class="filter-group-rarities">
        <span class="filter-label">ระดับ:</span>
        <button class="craft-filter-rarity ${state.rarityFilter === 'all' ? 'active' : ''}" data-rarity="all">ทั้งหมด</button>
        <button class="craft-filter-rarity rarity-b ${state.rarityFilter === 'B' ? 'active' : ''}" data-rarity="B">Rank B</button>
        <button class="craft-filter-rarity rarity-a ${state.rarityFilter === 'A' ? 'active' : ''}" data-rarity="A">Rank A</button>
        <button class="craft-filter-rarity rarity-s ${state.rarityFilter === 'S' ? 'active' : ''}" data-rarity="S">Rank S</button>
        <button class="craft-filter-rarity rarity-ss ${state.rarityFilter === 'SS' ? 'active' : ''}" data-rarity="SS">Rank SS</button>
      </div>
    </div>
  `;
}

function renderCraftRecipesGridHtml(
  filteredRecipes: ReturnType<typeof getFilteredCraftRecipes>,
  activeRecipeId: string,
  save: PlayerSaveData,
  highlightSelected: boolean,
  fullWidth: boolean
): string {
  return `
    <div class="craft-recipes-container ${fullWidth ? 'craft-grid-fullwidth' : ''}">
      <div class="craft-recipes-head">
        <h5 class="craft-section-title">📜 สูตรหลอมสร้าง (${filteredRecipes.length})</h5>
        <span class="craft-section-hint">${fullWidth ? 'คลิกสูตรที่ต้องการเพื่อเปิดหน้าต่างดูรายละเอียดและหลอมสร้าง' : 'เลือกไอคอนเพื่อดูรายละเอียด'}</span>
      </div>
      <div class="craft-recipes-list craft-recipes-icon-grid ${fullWidth ? 'ws-fullwidth-grid' : ''}">
        ${filteredRecipes.map(r => {
          const isSelected = highlightSelected && r.recipeId === activeRecipeId;
          const rCheck = checkCraftingAvailability(r.recipeId, save, { useGems: false });
          const rSlotShort = r.slotType === 'bracelet' ? 'กำไล' : r.slotType === 'necklace' ? 'สร้อย' : 'แหวน';
          const rIcon = r.slotType === 'bracelet' ? '🦾' : r.slotType === 'necklace' ? '📿' : '💍';

          return `
            <button
              type="button"
              class="craft-recipe-card craft-recipe-icon-tile ${isSelected ? 'active' : ''} ${rCheck.available ? 'is-ready' : 'is-missing'} rarity-${r.baseRarity.toLowerCase()}"
              data-recipe-id="${r.recipeId}"
              title="${r.name} — ${rCheck.available ? 'วัตถุดิบครบพร้อมหลอม' : (rCheck.reason || 'ขาดวัตถุดิบ')}"
            >
              <div class="recipe-icon-box rarity-${r.baseRarity.toLowerCase()}">
                <span class="recipe-rank-badge rarity-${r.baseRarity.toLowerCase()}">${r.baseRarity}</span>
                <span class="recipe-slot-icon">${renderResourceIconHtml(r.blueprintId, rIcon)}</span>
                <span class="recipe-ready-dot ${rCheck.available ? 'ready' : 'missing'}" title="${rCheck.available ? 'พร้อมหลอม' : 'ขาดวัตถุดิบ'}">
                  ${rCheck.available ? '✓' : '!'}
                </span>
              </div>
              <span class="recipe-short-label">${rSlotShort} ${r.baseRarity}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderCraftWorkbenchCardHtml(
  state: WorkshopModalState,
  save: PlayerSaveData,
  activeRecipe: ReturnType<typeof getFilteredCraftRecipes>[number],
  isModalPopup: boolean = false
): string {
  const inv = save.inventory;
  const availability = checkCraftingAvailability(activeRecipe.recipeId, save, { useGems: state.useGemUpgrade });
  const bpDef = ACCESSORY_BLUEPRINTS[activeRecipe.blueprintId];
  const shardDef = ACCESSORY_SHARDS[activeRecipe.shardId];
  const nextRank = activeRecipe.baseRarity === 'B' ? 'Rank A' : activeRecipe.baseRarity === 'A' ? 'Rank S' : 'Rank SS';

  if (state.lastCraftResult) {
    return renderCraftResultCelebrationHtml(state.lastCraftResult, isModalPopup);
  }

  return `
    <div class="craft-workbench-card ${isModalPopup ? 'ws-compact-workbench' : ''} rarity-${activeRecipe.baseRarity.toLowerCase()}">
      <!-- Recipe Header -->
      <div class="workbench-header">
        <div class="wb-title-row">
          <h4 class="wb-recipe-title">${activeRecipe.name}</h4>
          <span class="wb-rarity-pill rarity-${activeRecipe.baseRarity.toLowerCase()}">ระดับ ${activeRecipe.baseRarity}</span>
          ${isModalPopup ? `<button type="button" class="ws-modal-close-x" id="btn-close-ws-action-modal" title="ปิดหน้าต่าง">✕</button>` : ''}
        </div>
        <div class="wb-badges-row">
          <span class="craft-badge fair-play" title="เครื่องประดับที่หลอมสร้างใหม่ทุกชิ้นจะเริ่มต้นที่ +0 ออฟว่าง">
            🌱 เริ่มต้นที่ +0 ออฟว่าง (Enchant ทุกๆ +3)
          </span>
          <span class="craft-badge refund-chance" title="โอกาสคืนใบคราฟท์ไม่ให้สูญสลายเมื่อหลอมสร้างสำเร็จ">
            🍀 โอกาสคืนใบคราฟท์ 20%
          </span>
        </div>
      </div>

      <div class="${isModalPopup ? 'ws-modal-scroll-body' : ''}">
        <!-- Possible Outcomes Preview -->
        <div class="craft-outcomes-section">
          <h5 class="wb-subtitle">📦 ผลลัพธ์ที่เป็นไปได้ (Possible Outcomes):</h5>
          ${(() => {
            const recipeSetIds = Array.from(
              new Set(
                activeRecipe.possibleOutcomeDefs
                  .map(defId => ACCESSORY_TEMPLATES[defId]?.setId)
                  .filter((sid): sid is string => Boolean(sid && ACCESSORY_SETS[sid]))
              )
            );
            if (recipeSetIds.length < 2) return '';
            const activeFocus = state.focusSetId && recipeSetIds.includes(state.focusSetId) ? state.focusSetId : null;
            return `
              <div class="craft-focus-set-bar">
                <span class="craft-focus-label">🎯 เน้นเซตเป้าหมาย (โอกาสออก 60% ฟรี):</span>
                <div class="craft-focus-pills">
                  <button type="button" class="craft-focus-pill ${!activeFocus ? 'active' : ''}" data-focus-set="">สุ่มเท่ากัน</button>
                  ${recipeSetIds.map(sid => {
                    const sName = ACCESSORY_SETS[sid].name.split(' (')[0].replace(/^เซ็ต/, '');
                    return `<button type="button" class="craft-focus-pill ${activeFocus === sid ? 'active' : ''}" data-focus-set="${sid}">${sName}</button>`;
                  }).join('')}
                </div>
              </div>
            `;
          })()}
          <div class="craft-outcomes-grid">
            ${activeRecipe.possibleOutcomeDefs.map(defId => {
              const tpl = ACCESSORY_TEMPLATES[defId];
              if (!tpl) return '';
              const setCfg = tpl.setId ? ACCESSORY_SETS[tpl.setId] : null;
              const statSnippets = formatBaseStatsSnippets(tpl.baseStats);
              const isFocused = Boolean(state.focusSetId && tpl.setId === state.focusSetId);

              return `
                <div class="craft-outcome-mini-card rarity-${tpl.rarity.toLowerCase()} ${isFocused ? 'is-set-focused' : ''}">
                  <div class="mini-card-head">
                    <span class="mini-card-icon">${renderAccessoryIconHtml(tpl.defId, tpl.icon || '💍')}</span>
                    <strong class="mini-card-name">${tpl.name}</strong>
                  </div>
                  ${setCfg ? `<div class="mini-card-set">${isFocused ? '🎯 ' : '✨ '}${setCfg.name.split(' (')[0]}</div>` : ''}
                  <div class="mini-card-stats">${statSnippets.join(', ')}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Gem Luck Upgrade Section (ถ้ามีตัวเลือกเสริมโชค) -->
        ${activeRecipe.gemUpgradeCost ? `
          <div class="craft-gem-upgrade-box ${state.useGemUpgrade ? 'active' : ''}">
            <div class="gem-upgrade-header">
              <label class="gem-upgrade-checkbox-label">
                <input type="checkbox" id="chk-use-gems" ${state.useGemUpgrade ? 'checked' : ''} />
                <span class="gem-checkbox-custom"></span>
                <strong class="gem-upgrade-title">💎 เสริมโชคด้วย ${activeRecipe.gemUpgradeCost} คริสตัล</strong>
              </label>
              <span class="gem-chance-pill">โอกาส ${Math.round((activeRecipe.gemUpgradeChance || 0) * 100)}% เลื่อนขั้นเป็น ${nextRank}</span>
            </div>
            <div class="gem-balance-status ${inv.crystals >= activeRecipe.gemUpgradeCost ? 'can-afford' : 'lacking'}">
              คริสตัลที่มี: <strong>${inv.crystals.toLocaleString()}</strong> Crystals
              ${inv.crystals < activeRecipe.gemUpgradeCost ? ' (คริสตัลไม่พอสำหรับเสริมโชค)' : ''}
            </div>
            ${state.useGemUpgrade ? `
              <div class="gem-upgraded-outcomes-preview">
                <span class="preview-title">✨ หากติดโชคพิเศษ จะได้รับไอเทมระดับสูงขึ้นทันที:</span>
                <div class="craft-outcomes-grid">
                  ${(activeRecipe.upgradedOutcomeDefs || []).map(defId => {
                    const tpl = ACCESSORY_TEMPLATES[defId];
                    if (!tpl) return '';
                    return `
                      <div class="craft-outcome-mini-card upgraded-card rarity-${tpl.rarity.toLowerCase()}">
                        <div class="mini-card-head">
                          <span class="mini-card-icon">${renderAccessoryIconHtml(tpl.defId, tpl.icon || '💍')}</span>
                          <strong class="mini-card-name">${tpl.name}</strong>
                          <span class="mini-card-rank">${tpl.rarity}</span>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        ` : `
          <div class="craft-gem-max-tier-note">
            <span class="gem-icon">👑</span>
            <span>สูตรระดับ Rank SS คือเครื่องประดับระดับมายาสูงสุดในตำนานแล้ว!</span>
          </div>
        `}

        <!-- Required Materials Checklist -->
        <div class="craft-materials-box">
          <h5 class="wb-subtitle">🎒 วัตถุดิบและทรัพยากรที่ต้องใช้:</h5>
          <div class="craft-materials-grid">
            <div class="craft-mat-chip ${availability.canAffordBlueprint ? 'afford' : 'lacking'}">
              <div class="mat-chip-main">
                <span class="mat-chip-icon">${renderResourceIconHtml(activeRecipe.blueprintId, '📜')}</span>
                <div class="mat-chip-info">
                  <span class="mat-chip-name" title="${bpDef ? bpDef.name : 'ใบคราฟท์'}">${bpDef ? bpDef.name : 'ใบคราฟท์'}</span>
                  <span class="mat-chip-count">ใช้ ${activeRecipe.blueprintCount} ใบ (มี ${availability.currentBlueprints})</span>
                </div>
              </div>
              ${renderCraftMatSourcesHtml(storageManager.getMaterialSources(activeRecipe.blueprintId))}
            </div>

            <div class="craft-mat-chip ${availability.canAffordShards ? 'afford' : 'lacking'}">
              <div class="mat-chip-main">
                <span class="mat-chip-icon">${renderResourceIconHtml(activeRecipe.shardId, shardDef ? shardDef.icon : '💎')}</span>
                <div class="mat-chip-info">
                  <span class="mat-chip-name" title="${shardDef ? shardDef.name : 'เศษวัตถุดิบ'}">${shardDef ? shardDef.name : 'เศษวัตถุดิบ'}</span>
                  <span class="mat-chip-count">ใช้ ${activeRecipe.shardCount} ชิ้น (มี ${availability.currentShards})</span>
                </div>
              </div>
              ${renderCraftMatSourcesHtml(storageManager.getMaterialSources(activeRecipe.shardId))}
            </div>

            <div class="craft-mat-chip ${availability.canAffordGold ? 'afford' : 'lacking'}">
              <div class="mat-chip-main">
                <span class="mat-chip-icon">${renderResourceIconHtml('gold', '🪙')}</span>
                <div class="mat-chip-info">
                  <span class="mat-chip-name">เหรียญทอง</span>
                  <span class="mat-chip-count">ใช้ ${activeRecipe.goldCost.toLocaleString()} Gold (มี ${availability.currentGold.toLocaleString()})</span>
                </div>
              </div>
              ${renderCraftMatSourcesHtml(storageManager.getConsumableSources('gold'))}
            </div>

            ${state.useGemUpgrade && activeRecipe.gemUpgradeCost ? `
              <div class="craft-mat-chip ${availability.canAffordGems ? 'afford' : 'lacking'}">
                <div class="mat-chip-main">
                  <span class="mat-chip-icon">${renderResourceIconHtml('crystals', '💎')}</span>
                  <div class="mat-chip-info">
                    <span class="mat-chip-name">คริสตัลเสริมโชค</span>
                    <span class="mat-chip-count">ใช้ ${activeRecipe.gemUpgradeCost} Crystals (มี ${availability.currentGems})</span>
                  </div>
                </div>
                ${renderCraftMatSourcesHtml(storageManager.getConsumableSources('crystals'))}
              </div>
            ` : ''}

            <div class="craft-mat-chip ${availability.hasCapacity ? 'afford' : 'lacking'}">
              <div class="mat-chip-main">
                <span class="mat-chip-icon">📦</span>
                <div class="mat-chip-info">
                  <span class="mat-chip-name">พื้นที่คลังเครื่องประดับ</span>
                  <span class="mat-chip-count">${Object.keys(inv.accessories || {}).length}/${inv.maxAccessorySlots || 60} ช่อง</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Button Row -->
      <div class="craft-action-row ${isModalPopup ? 'ws-modal-footer-row' : ''}">
        <button
          class="btn btn-craft-submit ${availability.available ? 'ready' : 'disabled'}"
          id="btn-do-craft"
          ${!availability.available ? 'disabled' : ''}
        >
          ${availability.available
            ? `⚒️ เริ่มการหลอมสร้าง (${activeRecipe.name.split(' (')[0]})`
            : `🔒 ${availability.reason || 'ทรัพยากรไม่เพียงพอ'}`
          }
        </button>
        ${isModalPopup ? `<button type="button" class="btn btn-outline ws-modal-close-footer" id="btn-close-ws-action-footer">ปิด</button>` : ''}
      </div>
    </div>
  `;
}

function renderCraftPageGridHtml(state: WorkshopPageState, save: PlayerSaveData): string {
  const allRecipes = Object.values(CRAFTING_RECIPES);
  const filteredRecipes = getFilteredCraftRecipes(state);
  const activeRecipe =
    filteredRecipes.find(r => r.recipeId === state.selectedRecipeId) ||
    filteredRecipes[0] ||
    CRAFTING_RECIPES[state.selectedRecipeId] ||
    allRecipes[0];
  if (activeRecipe && state.selectedRecipeId !== activeRecipe.recipeId) {
    state.selectedRecipeId = activeRecipe.recipeId;
  }

  return `
    <div class="ws-master-detail-layout ws-craft-master-detail">
      <aside class="ws-sidebar-pane" aria-label="หมวดหมู่และสูตรหลอมสร้าง">
        <div class="ws-sidebar-filters">
          <div class="ws-sidebar-filter-row" aria-label="กรองตามช่องสวมใส่">
            <button type="button" class="craft-filter-slot ${state.slotFilter === 'all' ? 'active' : ''}" data-slot="all">ทั้งหมด</button>
            <button type="button" class="craft-filter-slot ${state.slotFilter === 'bracelet' ? 'active' : ''}" data-slot="bracelet">กำไล</button>
            <button type="button" class="craft-filter-slot ${state.slotFilter === 'necklace' ? 'active' : ''}" data-slot="necklace">สร้อย</button>
            <button type="button" class="craft-filter-slot ${state.slotFilter === 'ring' ? 'active' : ''}" data-slot="ring">แหวน</button>
          </div>
          <div class="ws-sidebar-filter-row" aria-label="กรองตามระดับ">
            <button type="button" class="craft-filter-rarity ${state.rarityFilter === 'all' ? 'active' : ''}" data-rarity="all">ทุกระดับ</button>
            <button type="button" class="craft-filter-rarity rarity-b ${state.rarityFilter === 'B' ? 'active' : ''}" data-rarity="B">B</button>
            <button type="button" class="craft-filter-rarity rarity-a ${state.rarityFilter === 'A' ? 'active' : ''}" data-rarity="A">A</button>
            <button type="button" class="craft-filter-rarity rarity-s ${state.rarityFilter === 'S' ? 'active' : ''}" data-rarity="S">S</button>
            <button type="button" class="craft-filter-rarity rarity-ss ${state.rarityFilter === 'SS' ? 'active' : ''}" data-rarity="SS">SS</button>
          </div>
        </div>

        <div class="ws-sidebar-list-head">
          <span>📜 สูตร (${filteredRecipes.length})</span>
        </div>

        <div class="craft-recipes-list ws-sidebar-list">
          ${filteredRecipes.map(r => {
            const isSelected = r.recipeId === activeRecipe?.recipeId;
            const rCheck = checkCraftingAvailability(r.recipeId, save, { useGems: false });
            const rSlotShort = r.slotType === 'bracelet' ? 'กำไล' : r.slotType === 'necklace' ? 'สร้อยคอ' : 'แหวน';
            const rIcon = r.slotType === 'bracelet' ? '🦾' : r.slotType === 'necklace' ? '📿' : '💍';

            return `
              <button
                type="button"
                class="craft-recipe-card ws-sidebar-item ${isSelected ? 'active' : ''} ${rCheck.available ? 'is-ready' : 'is-missing'} rarity-${r.baseRarity.toLowerCase()}"
                data-recipe-id="${r.recipeId}"
                title="${r.name} — ${rCheck.available ? 'วัตถุดิบครบพร้อมหลอม' : (rCheck.reason || 'ขาดวัตถุดิบ')}"
              >
                <div class="ws-sidebar-thumb rarity-${r.baseRarity.toLowerCase()}">
                  <span class="ws-sidebar-rank rarity-${r.baseRarity.toLowerCase()}">${r.baseRarity}</span>
                  <span class="ws-sidebar-emoji">${rIcon}</span>
                  <span class="ws-sidebar-dot ${rCheck.available ? 'ready' : 'missing'}">${rCheck.available ? '✓' : '!'}</span>
                </div>
                <div class="ws-sidebar-info">
                  <div class="ws-sidebar-name">${rSlotShort} Rank ${r.baseRarity}</div>
                  <div class="ws-sidebar-sub ${rCheck.available ? 'is-ready' : ''}">${rCheck.available ? '✓ พร้อมหลอม' : 'ขาดวัตถุดิบ'}</div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </aside>

      <section class="ws-detail-pane">
        ${activeRecipe ? renderCraftWorkbenchCardHtml(state, save, activeRecipe, false) : ''}
      </section>
    </div>
  `;
}

function renderCraftPageActionModalHtml(state: WorkshopPageState, save: PlayerSaveData): string {
  const allRecipes = Object.values(CRAFTING_RECIPES);
  const filteredRecipes = getFilteredCraftRecipes(state);
  const activeRecipe = CRAFTING_RECIPES[state.selectedRecipeId] || filteredRecipes[0] || allRecipes[0];
  return `
    <div class="modal-backdrop ws-action-modal-backdrop" id="ws-action-modal-backdrop">
      <div class="modal-dialog ws-action-modal-dialog" role="dialog" aria-modal="true" aria-label="รายละเอียดสูตรหลอมสร้าง">
        ${renderCraftWorkbenchCardHtml(state, save, activeRecipe, true)}
      </div>
    </div>
  `;
}

/**
 * เรนเดอร์แท็บการหลอมสร้าง (Craft Tab HTML สำหรับ Modal Fallback และการทดสอบ)
 */
export function renderCraftTabHtml(state: WorkshopModalState, save: PlayerSaveData): string {
  const allRecipes = Object.values(CRAFTING_RECIPES);
  const filteredRecipes = getFilteredCraftRecipes(state);
  const activeRecipe = CRAFTING_RECIPES[state.selectedRecipeId] || filteredRecipes[0] || allRecipes[0];

  return `
    <div class="ws-panel-craft">
      ${renderCraftFiltersBarHtml(state)}
      <div class="craft-tab-layout">
        ${renderCraftRecipesGridHtml(filteredRecipes, activeRecipe.recipeId, save, true, false)}
        <div class="craft-workbench-container">
          ${renderCraftWorkbenchCardHtml(state, save, activeRecipe, false)}
        </div>
      </div>
    </div>
  `;
}

/**
 * เรนเดอร์รายการแหล่งที่มาแบบกะทัดรัดใต้การ์ดวัตถุดิบในโต๊ะหลอมสร้าง
 */
function renderCraftMatSourcesHtml(sources: ItemSourceInfo[]): string {
  if (!sources || sources.length === 0) return '';
  return `
    <details class="mat-chip-sources">
      <summary class="mat-chip-sources-title">📍 แหล่งที่มา (${sources.length})</summary>
      <div class="mat-chip-sources-list">
        ${sources.map(src => `
          <div class="mat-chip-source-row">
            <span class="src-mini-icon">${src.icon}</span>
            <span class="src-mini-text"><strong>${src.label}:</strong> ${src.detail}</span>
          </div>
        `).join('')}
      </div>
    </details>
  `;
}

/**
 * เรนเดอร์กล่องเฉลิมฉลองผลลัพธ์หลังการคราฟท์สำเร็จ
 */
function renderCraftResultCelebrationHtml(result: CraftResult, isModalPopup: boolean = false): string {
  const item = result.craftedItem;
  if (!item) return '';

  const setCfg = item.setId ? ACCESSORY_SETS[item.setId] : null;
  const statSnippets = formatBaseStatsSnippets(item.baseStats);

  return `
    <div class="craft-result-card ${isModalPopup ? 'ws-compact-workbench' : ''} rarity-${item.rarity.toLowerCase()} ${result.isUpgraded ? 'is-upgraded' : ''}">
      <!-- Result Banner -->
      <div class="craft-result-header ${result.isUpgraded ? 'upgraded' : 'normal'}">
        ${result.isUpgraded
          ? '<span class="res-icon">🎉</span><div class="res-text"><strong>ปาฏิหาริย์แห่งการหลอมสร้าง!</strong><span>พลังคริสตัลเสริมโชคสำเร็จ ได้รับไอเทมเลื่อนขั้นเป็น Rank ' + item.rarity + '!</span></div>'
          : '<span class="res-icon">✨</span><div class="res-text"><strong>หลอมสร้างเครื่องประดับสำเร็จ!</strong><span>ได้รับไอเทมใหม่เข้าสู่คลังเก็บของเรียบร้อย</span></div>'
        }
        ${isModalPopup ? `<button type="button" class="ws-modal-close-x" id="btn-close-ws-action-modal" title="ปิดหน้าต่าง">✕</button>` : ''}
      </div>

      <!-- Blueprint Refund Banner (ถ้าติดโอกาส 20%) -->
      ${result.blueprintRefunded ? `
        <div class="craft-refund-alert">
          <span class="refund-icon">📜</span>
          <span class="refund-text"><strong>สุดยอดโชคดี!</strong> ใบคราฟท์ไม่สูญสลาย (ได้รับใบคราฟท์คืนเข้ากระเป๋า 100% จากอัตราคืน 20%)</span>
        </div>
      ` : ''}

      <!-- Item Showcase Card -->
      <div class="craft-showcase-item rarity-${item.rarity.toLowerCase()}">
        <div class="showcase-icon-box rarity-${item.rarity.toLowerCase()}">
          <span class="showcase-icon">${renderAccessoryIconHtml(item.defId, item.icon || '💍')}</span>
          <span class="showcase-plus">+0</span>
        </div>
        <div class="showcase-info">
          <div class="showcase-name-row">
            <strong class="showcase-name">${item.name}</strong>
            <span class="showcase-rank rarity-${item.rarity.toLowerCase()}">Rank ${item.rarity}</span>
          </div>
          ${setCfg ? `<div class="showcase-set">✨ ${setCfg.name}</div>` : ''}
          <div class="showcase-stats">${statSnippets.join(', ')}</div>
          <div class="showcase-milestone-hint">
            <span>✨ 0/4 ช่องสลักมนตรา (นำไปเสริมพลังที่แท็บ 'เสริมพลัง' ถึง +3 เพื่อปลดล็อกช่องแรก)</span>
          </div>
        </div>
      </div>

      <!-- Result Action Buttons -->
      <div class="craft-result-actions">
        <button class="btn btn-primary btn-goto-enhance" id="btn-goto-enhance-new" data-instance-id="${item.instanceId}">
          🔨 ไปตีบวกชิ้นนี้ทันที
        </button>
        <button class="btn btn-outline" id="btn-craft-another">
          ⚒️ หลอมชิ้นต่อไป
        </button>
        ${isModalPopup ? `<button type="button" class="btn btn-outline ws-modal-close-footer" id="btn-close-ws-action-footer">ปิด</button>` : ''}
      </div>
    </div>
  `;
}

/**
 * ตัวเลือกเครื่องประดับจากคลังเมื่อเข้าแท็บ Enhance/Enchant/Salvage โดยยังไม่ได้เลือกไอเทม
 */
export function renderAccessorySelectorHtml(save: PlayerSaveData, targetTab: 'enhance' | 'enchant' | 'salvage'): string {
  const allAccessories = Object.values(save.inventory.accessories || {});
  const ownerMap = targetTab === 'salvage' ? buildAccessoryOwnerMap(save) : null;
  const accessories = targetTab === 'salvage' && ownerMap
    ? allAccessories.filter(it => !ownerMap.has(it.instanceId))
    : allAccessories;
  const tabTitle = targetTab === 'enhance' ? 'เสริมพลัง (+1..+12)' : targetTab === 'enchant' ? 'สลักมนตรา (Enchant)' : 'ย่อยสลาย (Salvage)';

  if (allAccessories.length === 0) {
    return `
      <div class="ws-no-items-box">
        <span class="no-items-icon">💍</span>
        <h4>ยังไม่มีเครื่องประดับในคลังเก็บของ</h4>
        <p>คุณสามารถสร้างเครื่องประดับชิ้นแรกได้ที่เมนู 'หลอมสร้าง' (Craft)</p>
        <button class="btn btn-primary" id="btn-goto-craft-empty">
          📜 ไปที่เมนูหลอมสร้าง
        </button>
      </div>
    `;
  }

  if (targetTab === 'salvage' && accessories.length === 0) {
    return `
      <div class="ws-no-items-box">
        <span class="no-items-icon">🐾</span>
        <h4>ไม่มีเครื่องประดับที่พร้อมย่อยสลาย</h4>
        <p>เครื่องประดับทั้งหมด (${allAccessories.length} ชิ้น) กำลังติดตั้งอยู่กับสัตว์เลี้ยง กรุณาถอดออกก่อนจึงจะสามารถย่อยสลายได้</p>
      </div>
    `;
  }

  return `
    <div class="ws-item-selector-panel">
      <div class="selector-header">
        <h5>🎒 เลือกเครื่องประดับจากคลังเพื่อดำเนินการ: <strong>${tabTitle}</strong></h5>
        <span class="selector-count">พบ ${accessories.length} ชิ้น</span>
      </div>

      <div class="selector-items-grid selector-compact-icon-grid">
        ${accessories.map(item => {
          const rarityLower = item.rarity.toLowerCase();
          return `
            <button
              type="button"
              class="selector-item-card selector-icon-tile btn-select-workshop-item rarity-${rarityLower} ${item.isLocked ? 'is-locked' : ''}"
              data-instance-id="${item.instanceId}"
              title="${item.name} (+${item.enhanceLevel})"
            >
              <div class="sel-card-icon-box rarity-${rarityLower}">
                <span class="sel-rank rarity-${rarityLower}">${item.rarity}</span>
                <span class="sel-icon">${renderAccessoryIconHtml(item.defId, item.icon || '💍')}</span>
                ${item.enhanceLevel > 0 ? `<span class="sel-plus">+${item.enhanceLevel}</span>` : ''}
                ${item.isLocked ? '<span class="sel-lock">🔒</span>' : ''}
              </div>
              <span class="sel-name">${item.name}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

/**
 * แปลงชื่อรหัสสเตตัสเป็นชื่อภาษาไทยที่อ่านง่ายและกระชับ
 */
export function formatAccessoryStatName(key: string): string {
  const map: Record<string, string> = {
    maxHp: 'Max HP (พลังชีวิต)',
    maxSp: 'Max SP (พลังวิญญาณ)',
    atk: 'ATK (พลังโจมตี)',
    def: 'DEF (พลังป้องกัน)',
    spd: 'SPD (ความเร็ว)',
    hit: 'HIT (ความแม่นยำ)',
    flee: 'FLEE (หลบหลีก)',
    cri: 'CRI (อัตราคริติคอล %)',
    criDmg: 'CRI DMG (แรงคริ %)',
    armorBreak: 'เจาะเกราะ (%)',
    block: 'บล็อกความเสียหาย (%)',
  };
  return map[key] || key.toUpperCase();
}

/**
 * ดึงไอคอนประจำสเตตัสเครื่องประดับ
 */
export function formatAccessoryStatIcon(key: string): string {
  const map: Record<string, string> = {
    maxHp: '❤️',
    maxSp: '🔷',
    atk: '⚔️',
    def: '🛡️',
    spd: '⚡',
    hit: '🎯',
    flee: '💨',
    cri: '💥',
    criDmg: '🔥',
    armorBreak: '🗡️',
    block: '🛡️',
  };
  return map[key] || '📊';
}

/**
 * เรนเดอร์การ์ดแสดงผลลัพธ์การตีบวก (Enhance Result Card) ทั้งกรณีสำเร็จและไม่สำเร็จ
 * พร้อมแจกแจงสเตตัสที่บวกเพิ่มขึ้นมาอย่างละเอียด และคงหน้าจอไว้
 */
export function renderEnhanceResultCardHtml(data: EnhanceResultDisplay): string {
  const { result, statsBefore, statsAfter, statsDiff, unlockedEnchantSlot } = data;
  const isSuccess = result.success;

  if (isSuccess) {
    const diffEntries = Object.entries(statsDiff);
    return `
      <div class="enhance-result-card success" id="enhance-result-card">
        <div class="result-badge-row">
          <span class="result-badge success-pill">🎉 เสริมพลังสำเร็จ! (SUCCESS)</span>
          <span class="result-level-change">+${result.previousLevel} ➔ +${result.newLevel}</span>
        </div>
        <div class="result-summary-msg">
          ระดับการเสริมพลังเพิ่มขึ้นสำเร็จ! สเตตัสหลักแข็งแกร่งขึ้น (+8% ต่อระดับ รวม +${result.newLevel * 8}%)
        </div>

        ${diffEntries.length > 0 ? `
          <div class="enhance-stat-diff-container">
            <div class="diff-header">📊 สเตตัสที่บวกเพิ่มขึ้นมา (Stat Gains):</div>
            <div class="diff-grid">
              ${diffEntries.map(([key, diffVal]) => {
                const bVal = statsBefore[key] ?? 0;
                const aVal = statsAfter[key] ?? 0;
                const icon = formatAccessoryStatIcon(key);
                const name = formatAccessoryStatName(key);
                return `
                  <div class="stat-diff-chip">
                    <span class="diff-chip-name">${icon} ${name}</span>
                    <span class="diff-chip-vals">${bVal} ➔ <strong>${aVal}</strong></span>
                    <span class="diff-chip-plus">+${diffVal}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

        ${unlockedEnchantSlot ? `
          <div class="milestone-unlocked-card">
            <div class="milestone-text-group">
              <span class="milestone-icon">🔓</span>
              <div class="milestone-info">
                <strong>บรรลุ Milestone +${result.newLevel}!</strong>
                <span>ปลดล็อกช่องสลักมนตรา ช่องที่ ${unlockedEnchantSlot} สำเร็จ!</span>
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-quick-goto-enchant" id="btn-quick-goto-enchant">
              ✨ ไปสลักมนตราทันที
            </button>
          </div>
        ` : ''}
      </div>
    `;
  } else {
    return `
      <div class="enhance-result-card failed" id="enhance-result-card">
        <div class="result-badge-row">
          <span class="result-badge failed-pill">💥 เสริมพลังล้มเหลว (FAILED)</span>
          <span class="result-level-change">+${result.previousLevel} ➔ +${result.newLevel}</span>
        </div>

        <div class="result-fail-details">
          ${result.safetyProtected ? `
            <div class="fail-note safety-protect">
              🛡️ <strong>จุดปลอดภัย (Safety Checkpoint) ทำงาน!</strong> ระดับการตีบวกไม่ลดต่ำกว่า +${result.newLevel}
            </div>
          ` : result.dropped ? `
            <div class="fail-note level-dropped">
              ⚠️ ระดับการเสริมพลังลดลงเหลือ +${result.newLevel}
            </div>
          ` : `
            <div class="fail-note level-stay">
              ระดับการเสริมพลังคงเดิมที่ +${result.newLevel}
            </div>
          `}
          <div class="fail-note pity-stack-gain">
            🍀 <strong>ได้รับ Pity Stack สะสม +5%!</strong> โอกาสสำเร็จในครั้งถัดไปเพิ่มเป็น ${Math.round(result.pityBonusRate * 100)}%
          </div>
        </div>
      </div>
    `;
  }
}

/**
 * เรนเดอร์หน้าต่าง Modal แยกสำหรับแอนิเมชันตีบวก & ผลลัพธ์การตีบวก (เพื่อไม่ให้เบียดเลย์เอาต์หน้าตีบวกหลัก)
 */
export function renderEnhanceFxOverlayModalHtml(state?: WorkshopModalState): string {
  const isForging = Boolean(state?.isEnhancing);
  const resultData = state?.lastEnhanceResult;
  if (!isForging && !resultData) return '';

  let nextStepHtml = '';
  let continueBtnHtml = '';

  if (!isForging && resultData && state?.currentInstanceId) {
    const save = saveManager.getData();
    const inv = save.inventory;
    const item = inv.accessories?.[state.currentInstanceId];
    if (item) {
      const baseNext = getEnhanceCostAndRate(item);
      if (!baseNext.isMaxLevel) {
        const oreReq = baseNext.oreReq;
        const luckStock = inv.enhanceLuckOres || 0;
        const protectStock = inv.enhanceProtectOres || 0;
        const canAffordLuck = oreReq.canUseLuckOre && luckStock >= oreReq.luckOreCost;
        const canAffordProtect = oreReq.canUseProtectOre && protectStock >= oreReq.protectOreCost;
        const activeLuckOre = Boolean(state.useLuckOre && canAffordLuck);
        const activeProtectOre = Boolean(state.useProtectOre && canAffordProtect);

        const nextInfo = getEnhanceCostAndRate(item, { useLuckOre: activeLuckOre });
        const canAffordGold = inv.gold >= nextInfo.goldCost;
        const canAffordStones = (inv.enhanceStones || 0) >= nextInfo.stonesCost;
        const canContinue = canAffordGold && canAffordStones;
        const nextPct = Math.round(nextInfo.effectiveSuccessRate * 100);

        const modalOresHtml = oreReq.canUseLuckOre
          ? `
            <div class="enhance-fx-next-ores">
              <button
                type="button"
                id="btn-modal-toggle-luck-ore"
                class="enhance-fx-ore-chip is-luck${activeLuckOre ? ' is-selected' : ''}${canAffordLuck ? '' : ' is-lack is-shop-link'}"
                title="${canAffordLuck ? `แร่เสริมโชคตีบวก +15% (ใช้ ${oreReq.luckOreCost} / มี ${luckStock})` : `แร่เสริมโชคตีบวกไม่พอ (มี ${luckStock}/${oreReq.luckOreCost}) — คลิกเพื่อไปซื้อที่ร้านค้า`}"
              >
                ${renderResourceIconHtml('enhance_luck_ore', '🌟', 'eot-icon')}
                <span>${canAffordLuck ? `โชค +15% (${oreReq.luckOreCost}/${luckStock})` : `โชค +15% (${luckStock}/${oreReq.luckOreCost}) 🛒`}</span>
              </button>
              ${
                oreReq.isAtSafetyCheckpoint
                  ? `<span class="enhance-fx-ore-chip is-safe-note">🛡️ จุดปลอดภัย +${item.enhanceLevel}</span>`
                  : `
                    <button
                      type="button"
                      id="btn-modal-toggle-protect-ore"
                      class="enhance-fx-ore-chip is-protect${activeProtectOre ? ' is-selected' : ''}${canAffordProtect ? '' : ' is-lack is-shop-link'}"
                      title="${canAffordProtect ? `แร่ศิลาพิทักษ์ระดับ กันลด 100% (ใช้ ${oreReq.protectOreCost} / มี ${protectStock})` : `แร่กันลดระดับไม่พอ (มี ${protectStock}/${oreReq.protectOreCost}) — คลิกเพื่อไปซื้อที่ร้านค้า`}"
                    >
                      ${renderResourceIconHtml('enhance_protect_ore', '🛡️', 'eot-icon')}
                      <span>${canAffordProtect ? `กันลด (${oreReq.protectOreCost}/${protectStock})` : `กันลด (${protectStock}/${oreReq.protectOreCost}) 🛒`}</span>
                    </button>
                  `
              }
            </div>
          `
          : '';

        nextStepHtml = `
          <div class="enhance-fx-next-bar">
            <div class="enhance-fx-next-meta">
              <span class="fx-next-lvl">ขั้นถัดไป <strong>+${item.enhanceLevel}→+${nextInfo.targetLevel}</strong></span>
              <span class="fx-next-rate ${nextPct >= 70 ? 'high' : nextPct >= 40 ? 'med' : 'low'}">🎯 ${nextPct}%</span>
              <span class="fx-next-cost ${canAffordGold ? '' : 'is-lack'}">${renderResourceIconHtml('gold', '🪙', 'eot-icon')} ${nextInfo.goldCost.toLocaleString()}</span>
              <span class="fx-next-cost ${canAffordStones ? '' : 'is-lack'}">${renderResourceIconHtml('enhance_stones', '💎', 'eot-icon')} ${nextInfo.stonesCost}</span>
            </div>
            ${modalOresHtml}
          </div>
        `;

        continueBtnHtml = `
          <button
            type="button"
            class="btn btn-primary btn-sm enhance-fx-continue-btn${canContinue ? '' : ' is-lack'}"
            id="btn-continue-enhance"
            ${canContinue ? '' : 'disabled'}
          >
            ${canContinue ? `🔨 ตีบวกต่อ (+${nextInfo.targetLevel})` : '⚠️ ทรัพยากรไม่พอ'}
          </button>
        `;
      } else {
        nextStepHtml = `
          <div class="enhance-fx-max-locked-bar">
            <span>🔒 บรรลุระดับสูงสุด (+12 MAX) — ล็อกโหมดตีบวกของอุปกรณ์ชิ้นนี้แล้ว</span>
          </div>
        `;
      }
    }
  }

  return `
    <div class="modal-backdrop enhance-fx-modal-backdrop" id="enhance-fx-modal-backdrop">
      <div class="modal-dialog enhance-fx-modal-dialog" role="dialog" aria-modal="true" aria-label="สถานะการตีบวกเสริมพลัง">
        <div class="enhance-fx-modal-card">
          ${isForging ? `
            <div class="enhance-forging-stage is-modal-stage" id="enhance-forging-stage">
              <div class="forging-anvil-wrapper">
                <span class="forging-sparks spark-left">✨</span>
                <span class="forging-sparks spark-top">💥</span>
                <span class="forging-sparks spark-right">⚡</span>
                <span class="forging-hammer-icon">🔨</span>
                <span class="forging-anvil-icon">🪨</span>
              </div>
              <div class="forging-status-title">🔥 กำลังตีบวกเสริมพลัง...</div>
              <div class="forging-status-desc">ค้อนมนตรากำลังหลอมรวมพลังลงสู่อุปกรณ์</div>
              <div class="forging-progress-track">
                <div class="forging-progress-bar"></div>
              </div>
            </div>
          ` : resultData ? `
            <div class="enhance-fx-result-wrap">
              ${renderEnhanceResultCardHtml(resultData)}
              ${nextStepHtml}
              <div class="enhance-fx-modal-footer${continueBtnHtml ? ' has-continue' : ''}">
                <button type="button" class="btn ${continueBtnHtml ? 'btn-secondary enhance-fx-close-btn' : 'btn-primary'} btn-sm" id="btn-close-enhance-fx-modal">
                  ${continueBtnHtml ? '✕ ปิด' : '✓ ตกลง'}
                </button>
                ${continueBtnHtml}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    </div>
  `;
}

/**
 * เรนเดอร์แท็บเสริมพลัง (Enhance Tab HTML - Compact 2-Column Layout)
 */
export function renderEnhanceTabHtml(
  item: AccessoryItem,
  inv: PlayerSaveData['inventory'],
  state?: WorkshopModalState
): string {
  const baseInfo = getEnhanceCostAndRate(item);
  const oreReq = baseInfo.oreReq;
  const luckStock = inv.enhanceLuckOres || 0;
  const protectStock = inv.enhanceProtectOres || 0;
  const canAffordLuck = oreReq.canUseLuckOre && luckStock >= oreReq.luckOreCost;
  const canAffordProtect = oreReq.canUseProtectOre && protectStock >= oreReq.protectOreCost;
  const activeLuckOre = Boolean(state?.useLuckOre && canAffordLuck);
  const activeProtectOre = Boolean(state?.useProtectOre && canAffordProtect);

  const info = getEnhanceCostAndRate(item, { useLuckOre: activeLuckOre });
  const isMax = info.isMaxLevel;
  const canAffordGold = inv.gold >= info.goldCost;
  const canAffordStones = (inv.enhanceStones || 0) >= info.stonesCost;
  const canAfford = canAffordGold && canAffordStones;
  const isForging = state?.isEnhancing ?? false;
  const isAutoRunning = Boolean(state?.isAutoEnhancing);
  const isBusy = isForging || isAutoRunning;

  const AUTO_TARGETS: readonly AutoEnhanceTarget[] = [3, 6, 9, 12];
  const currentLvl = item.enhanceLevel || 0;
  const defaultAutoTarget: AutoEnhanceTarget = AUTO_TARGETS.find(t => t > currentLvl) ?? 12;
  const selectedAutoTarget: AutoEnhanceTarget =
    state?.autoEnhanceTarget && state.autoEnhanceTarget > currentLvl
      ? state.autoEnhanceTarget
      : defaultAutoTarget;
  const autoProg = state?.autoEnhanceProgress;

  const pityPct = Math.round(info.pityBonusRate * 100);
  const luckPct = Math.round(info.luckOreBonusRate * 100);
  const effectivePct = Math.round(info.effectiveSuccessRate * 100);

  const oresStripHtml = oreReq.canUseLuckOre
    ? `
      <div class="enhance-ores-strip">
        <button
          type="button"
          id="btn-toggle-enhance-luck-ore"
          class="enhance-ore-toggle is-luck${activeLuckOre ? ' is-selected' : ''}${canAffordLuck ? '' : ' is-lack is-shop-link'}"
          ${isBusy ? 'disabled' : ''}
          title="${canAffordLuck ? `แร่เสริมโชคตีบวก: เพิ่มโอกาสสำเร็จ +15% (ขั้น +${item.enhanceLevel}→+${info.targetLevel} ใช้ ${oreReq.luckOreCost} ชิ้น • มี ${luckStock} ชิ้น)` : `แร่เสริมโชคตีบวกไม่พอ (มี ${luckStock} / ใช้ ${oreReq.luckOreCost} ชิ้น) — คลิกเพื่อไปซื้อที่ร้านค้า`}"
        >
          <span class="eot-top">${renderResourceIconHtml('enhance_luck_ore', '🌟', 'eot-icon')} <span>เสริมโชค +15%</span></span>
          <span class="eot-sub">${canAffordLuck ? `${activeLuckOre ? '✓ เปิดใช้ • ' : ''}ใช้ ${oreReq.luckOreCost}/${luckStock}` : `ขาด (${luckStock}/${oreReq.luckOreCost}) • 🛒 ซื้อ`}</span>
        </button>

        ${
          oreReq.isAtSafetyCheckpoint
            ? `
              <div class="enhance-ore-toggle is-safe-note" title="ระดับ +${item.enhanceLevel} เป็นจุดปลอดภัยอยู่แล้ว หากตีพลาดระดับจะไม่ลด จึงไม่ต้องใช้แร่กันลด">
                <span class="eot-top">🛡️ จุดปลอดภัย +${item.enhanceLevel}</span>
                <span class="eot-sub">ไม่ลดระดับอยู่แล้ว</span>
              </div>
            `
            : `
              <button
                type="button"
                id="btn-toggle-enhance-protect-ore"
                class="enhance-ore-toggle is-protect${activeProtectOre ? ' is-selected' : ''}${canAffordProtect ? '' : ' is-lack is-shop-link'}"
                ${isBusy ? 'disabled' : ''}
                title="${canAffordProtect ? `แร่ศิลาพิทักษ์ระดับ: ป้องกันระดับตีบวกลด 100% เมื่อพลาด (ขั้น +${item.enhanceLevel}→+${info.targetLevel} ใช้ ${oreReq.protectOreCost} ชิ้น • มี ${protectStock} ชิ้น)` : `แร่กันลดระดับไม่พอ (มี ${protectStock} / ใช้ ${oreReq.protectOreCost} ชิ้น) — คลิกเพื่อไปซื้อที่ร้านค้า`}"
              >
                <span class="eot-top">${renderResourceIconHtml('enhance_protect_ore', '🛡️', 'eot-icon')} <span>กันลดระดับ</span></span>
                <span class="eot-sub">${canAffordProtect ? `${activeProtectOre ? '✓ เปิดใช้ • ' : ''}ใช้ ${oreReq.protectOreCost}/${protectStock}` : `ขาด (${protectStock}/${oreReq.protectOreCost}) • 🛒 ซื้อ`}</span>
              </button>
            `
        }
      </div>
    `
    : '';

  return `
    <div class="ws-panel-enhance is-compact-enhance">
      ${!isMax ? `
        <div class="enhance-compact-split">
          <!-- ช่องซ้าย: ข้อมูลระดับและโอกาสสำเร็จแบบกระชับ -->
          <div class="enhance-info-col">
            <div class="enhance-level-banner is-compact">
              <div class="level-box current">
                <span class="lvl-label">ปัจจุบัน</span>
                <span class="lvl-val">+${item.enhanceLevel}</span>
              </div>
              <div class="level-arrow">➔</div>
              <div class="level-box next">
                <span class="lvl-label">เป้าหมาย</span>
                <span class="lvl-val">+${info.targetLevel}</span>
              </div>
            </div>

            <div class="enhance-metrics-compact">
              <div class="metric-pill">
                <span class="m-lbl">🎯 โอกาสสำเร็จ</span>
                <strong class="m-val ${effectivePct >= 70 ? 'high' : effectivePct >= 40 ? 'med' : 'low'}">
                  ${effectivePct}%
                  ${luckPct > 0 ? `<small class="m-luck-tag">+${luckPct}% แร่</small>` : ''}
                  ${pityPct > 0 ? `<small>(+${pityPct}% Pity)</small>` : ''}
                </strong>
              </div>
              <div class="metric-pill">
                <span class="m-lbl">🛡️ จุดปลอดภัย</span>
                <strong class="m-val">+${info.safetyCheckpoint}</strong>
              </div>
              <div class="metric-pill">
                <span class="m-lbl">🍀 Pity สะสม</span>
                <strong class="m-val">${pityPct > 0 ? `+${pityPct}%` : '0%'}</strong>
              </div>
              <div class="metric-pill">
                <span class="m-lbl">📈 โบนัสพื้นฐาน</span>
                <strong class="m-val">+${info.targetLevel * 8}%</strong>
              </div>
            </div>
          </div>

          <!-- ช่องขวา: ทรัพยากร แร่เสริม (+6↑) และปุ่มตีบวกขนาดกะทัดรัด -->
          <div class="enhance-action-col">
            <div class="enhance-costs-compact">
              <div class="costs-title">🎒 ทรัพยากรที่ใช้</div>
              <div class="cost-chip-compact ${canAffordGold ? 'afford' : 'lacking'}">
                <span>${renderResourceIconHtml('gold', '🪙')} Gold</span>
                <strong>${info.goldCost.toLocaleString()} <small>(มี ${inv.gold.toLocaleString()})</small></strong>
              </div>
              <div class="cost-chip-compact ${canAffordStones ? 'afford' : 'lacking'}">
                <span>${renderResourceIconHtml('enhance_stones', '💎')} หินเสริมพลัง</span>
                <strong>${info.stonesCost} <small>(มี ${inv.enhanceStones || 0})</small></strong>
              </div>
            </div>

            ${oresStripHtml}

            <button
              type="button"
              class="btn btn-enhance-compact ${isBusy ? 'forging disabled' : (canAfford ? 'ready' : 'disabled')}"
              id="btn-do-enhance"
              ${(!canAfford || isBusy) ? 'disabled' : ''}
            >
              ${isAutoRunning ? `⚡ กำลังตีบวกออโต้...` : isForging ? '⏳ กำลังตีบวก...' : `🔨 ตีบวก (+${info.targetLevel})`}
            </button>

            <div class="enhance-auto-box${isAutoRunning ? ' is-running' : ''}">
              <div class="enhance-auto-head">
                <span class="eah-lbl">⚡ ตีบวกออโต้ถึง</span>
                <div class="enhance-auto-targets" role="group" aria-label="เลือกระดับเป้าหมายตีบวกออโต้">
                  ${AUTO_TARGETS.map(t => {
                    const reached = currentLvl >= t;
                    const active = !reached && t === selectedAutoTarget;
                    return `<button
                      type="button"
                      class="btn-auto-target-pill${active ? ' is-selected' : ''}${reached ? ' is-reached' : ''}"
                      data-auto-enhance-target="${t}"
                      ${(reached || isBusy) ? 'disabled' : ''}
                      title="${reached ? `ระดับปัจจุบันถึง +${t} แล้ว` : `ตั้งเป้าหมายตีบวกออโต้ถึง +${t}`}"
                    >+${t}</button>`;
                  }).join('')}
                </div>
              </div>
              ${isAutoRunning ? `
                <div class="enhance-auto-running-row">
                  <span class="ear-status">🔨 กำลังตีถึง <strong>+${autoProg?.target ?? selectedAutoTarget}</strong> (ครั้งที่ ${autoProg?.attempts ?? 0})</span>
                  <button type="button" class="btn btn-auto-enhance-stop" id="btn-auto-enhance-stop">⏹️ หยุด</button>
                </div>
              ` : `
                <button
                  type="button"
                  class="btn btn-auto-enhance-start${(!canAfford || isBusy || selectedAutoTarget <= currentLvl) ? ' disabled' : ''}"
                  id="btn-auto-enhance-start"
                  data-target-level="${selectedAutoTarget}"
                  ${(!canAfford || isBusy || selectedAutoTarget <= currentLvl) ? 'disabled' : ''}
                >
                  ⚡ ตีบวกออโต้ถึง +${selectedAutoTarget}
                </button>
              `}
            </div>
          </div>
        </div>
      ` : `
        <div class="enhance-max-note is-compact is-locked-max">
          <span class="max-icon">🔒</span>
          <div class="max-note-body">
            <h4>ล็อกโหมดตีบวก — ระดับสูงสุด (+12 MAX)</h4>
            <p>อุปกรณ์ชิ้นนี้เสริมพลังถึงขั้นสูงสุด (+96% สเตตัสหลัก) แล้ว ระบบได้ล็อกการตีบวกเพื่อป้องกันการตีซ้ำ</p>
          </div>
          <button
            type="button"
            class="btn btn-enhance-compact disabled is-max-locked"
            id="btn-do-enhance"
            disabled
          >
            🔒 ล็อกการตีบวก (+12 MAX)
          </button>
        </div>
      `}
    </div>
  `;
}

/**
 * เรนเดอร์แท็บสลักมนตรา (Enchant Tab HTML)
 */
export function renderEnchantTabHtml(
  item: AccessoryItem,
  inv: PlayerSaveData['inventory'],
  lockedIds: Set<string>
): string {
  const cost = getEnchantCost(item.rarity, lockedIds.size);
  const maxSlots = getMaxEnchantSlots(item.enhanceLevel || 0);
  const nextMilestone = getNextEnchantMilestone(item.enhanceLevel || 0);
  const canAffordGold = inv.gold >= cost.goldCost;
  const canAffordDust = (inv.arcaneDust || 0) >= cost.dustCost;
  const isLevelGated = maxSlots === 0;
  const isAllAvailableLocked = lockedIds.size >= maxSlots && (item.enchants?.length || 0) >= maxSlots;
  const canEnchant = !isLevelGated && !isAllAvailableLocked && canAffordGold && canAffordDust;
  const lockedCount = lockedIds.size;

  return `
    <div class="ws-panel-enchant is-compact-enchant-wrap">
      <div class="enchant-compact-split">
        <!-- ช่องซ้าย: สถานะ Milestone + ช่องมนตรา 4 ช่องแบบกระชับ -->
        <div class="enchant-info-col">
          <div class="enchant-top-strip">
            <div class="enchant-strip-left">
              <div class="enchant-strip-title">
                <span>✨ ช่องมนตรา <b>${maxSlots}/4</b></span>
                <span class="m-enhance-pill" title="ระดับเสริมพลังปัจจุบัน">+${item.enhanceLevel || 0}</span>
              </div>
              <div class="milestone-mini-pills" aria-label="ระดับปลดล็อกช่องมนตรา">
                ${[0, 1, 2, 3].map(idx => {
                  const reqLvl = (idx + 1) * 3;
                  const isUnlocked = idx < maxSlots;
                  const isNextTarget = !isUnlocked && idx === maxSlots;
                  return `
                    <span
                      class="m-step-pill ${isUnlocked ? 'unlocked' : isNextTarget ? 'next-target' : 'locked'}"
                      title="ช่อง ${idx + 1} ปลดที่เสริมพลัง +${reqLvl}"
                    >${isUnlocked ? '💎' : isNextTarget ? '🎯' : '🔒'}+${reqLvl}</span>
                  `;
                }).join('')}
              </div>
            </div>
            <div class="enchant-strip-tools">
              ${isLevelGated || nextMilestone ? `
                <button type="button" class="enchant-tool-chip is-accent btn-quick-goto-enhance" id="btn-goto-enhance-from-enchant" title="ไปหน้าตีบวกเพื่อปลดล็อกช่องถัดไป">
                  🔨 ${isLevelGated ? 'ตีบวก +3' : `ปลด +${nextMilestone?.nextLevel}`}
                </button>
              ` : ''}
              <button type="button" class="enchant-tool-chip btn-workshop-tribe-guide" title="ดูรายละเอียด 7 เผ่าสัตว์เลี้ยงและค่าขีดจำกัดมนตรา">📘 7 เผ่า</button>
            </div>
          </div>

          <div class="enchant-milestone-slots-list enchant-milestone-slots-grid is-compact-grid">
            ${[0, 1, 2, 3].map(slotIdx => {
              const reqLevel = (slotIdx + 1) * 3;
              const isUnlocked = slotIdx < maxSlots;
              const affix = item.enchants ? item.enchants[slotIdx] : undefined;
              const isLocked = affix ? lockedIds.has(affix.id) : false;

              if (!isUnlocked) {
                const diff = reqLevel - (item.enhanceLevel || 0);
                return `
                  <div class="enchant-milestone-slot-card locked-slot is-compact-slot">
                    <div class="slot-inline-row">
                      <span class="slot-badge locked">#${slotIdx + 1}</span>
                      <span class="slot-locked-inline">🔒 ปลดที่ <strong>+${reqLevel}</strong></span>
                      <span class="milestone-pill-tag">${diff > 0 ? `อีก ${diff}` : 'ล็อก'}</span>
                    </div>
                  </div>
                `;
              }

              if (!affix) {
                return `
                  <div class="enchant-milestone-slot-card empty-slot is-compact-slot">
                    <div class="slot-inline-row">
                      <span class="slot-badge unlocked">#${slotIdx + 1}</span>
                      <span class="slot-empty-inline">✨ ว่าง — พร้อมสลักมนตรา</span>
                      <span class="slot-status-pill empty">พร้อม</span>
                    </div>
                  </div>
                `;
              }

              const rangeText = (affix.minValue !== undefined && affix.maxValue !== undefined)
                ? `${affix.minValue}–${affix.maxValue}${affix.isPercentage ? '%' : ''}`
                : '';

              const tribeInfo = affix.tribeTarget ? getTribeInfo(affix.tribeTarget) : null;
              return `
                <div class="enchant-milestone-slot-card active-slot is-compact-slot ${affix.sizeTarget ? 'size-synergy' : ''} ${affix.tribeTarget ? 'tribe-synergy' : ''} ${isLocked ? 'is-locked-affix' : ''}">
                  <div class="slot-card-header">
                    <div class="header-badges-left">
                      <span class="slot-badge unlocked">#${slotIdx + 1}</span>
                      <strong class="affix-title">${affix.name}</strong>
                      ${affix.sizeTarget ? `<span class="size-pill size-${affix.sizeTarget.toLowerCase()}">ไซส์ ${affix.sizeTarget}</span>` : ''}
                      ${tribeInfo ? `<span class="tribe-pill tribe-${affix.tribeTarget}">${tribeInfo.icon} ${tribeInfo.shortName}</span>` : ''}
                      ${rangeText ? `<span class="fair-play-range-pill" title="ขอบเขต Min-Max">${rangeText}</span>` : ''}
                    </div>
                    <button
                      type="button"
                      class="btn-toggle-affix-lock ${isLocked ? 'active' : ''}"
                      data-affix-id="${affix.id}"
                      title="${isLocked ? 'ปลดล็อกช่องนี้' : 'ล็อกช่องนี้เพื่อคงค่าไว้เมื่อสุ่มใหม่'}"
                    >
                      ${isLocked ? '🔒 ล็อก' : '🔓'}
                    </button>
                  </div>
                  <div class="enchant-card-body-row">
                    <span class="enchant-card-desc">${affix.description}</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- ช่องขวา: ทรัพยากรที่ต้องใช้และปุ่มสลักมนตราขนาดกะทัดรัด -->
        <div class="enchant-action-col">
          <div class="enhance-costs-compact">
            <div class="costs-title">🎒 ทรัพยากรที่ใช้</div>
            <div class="cost-chip-compact ${canAffordGold ? 'afford' : 'lacking'}">
              <span>${renderResourceIconHtml('gold', '🪙')} Gold</span>
              <strong>${cost.goldCost.toLocaleString()} <small>(มี ${inv.gold.toLocaleString()})</small></strong>
            </div>
            <div class="cost-chip-compact ${canAffordDust ? 'afford' : 'lacking'}">
              <span>${renderResourceIconHtml('arcane_dust', '🔮')} ผงมนตรา</span>
              <strong>${cost.dustCost} <small>(มี ${inv.arcaneDust || 0})</small></strong>
            </div>
            ${lockedCount > 0 ? `<div class="enchant-lock-fee-note">🔒 รวมค่าล็อก ${lockedCount} ช่อง</div>` : ''}
          </div>

          <button
            type="button"
            class="btn btn-enchant-compact ${canEnchant ? 'ready' : 'disabled'}"
            id="btn-do-enchant"
            ${!canEnchant ? 'disabled' : ''}
          >
            ${isLevelGated
              ? '🔒 ต้องตีบวก +3 ก่อน'
              : isAllAvailableLocked
              ? '🔒 ล็อกครบทุกช่อง'
              : `✨ สลักมนตรา ${lockedCount > 0 ? `(คงไว้ ${lockedCount})` : ''}`
            }
          </button>
        </div>
      </div>
    </div>
  `;
}

/**
 * เรนเดอร์แท็บย่อยสลาย (Salvage Tab HTML)
 */
export function renderSalvageTabHtml(item: AccessoryItem, equippedOwnerName?: string): string {
  const yieldRes = getSalvageYield(item);

  return `
    <div class="ws-panel-salvage">
      <div class="salvage-warning-box">
        <span class="warn-icon">⚠️</span>
        <div class="warn-texts">
          <strong>คำเตือนการย่อยสลาย:</strong>
          <p>การย่อยสลายจะทำลายเครื่องประดับชิ้นนี้อย่างถาวรและคืนเป็นทรัพยากรพัฒนา 100% พร้อมเศษวัตถุดิบและโอกาสกู้คืนใบคราฟท์ (เฉพาะอุปกรณ์ที่ไม่ได้ติดตั้งให้กับสัตว์เลี้ยง)</p>
        </div>
      </div>

      ${equippedOwnerName ? `
        <div class="salvage-lock-box salvage-equipped-box">
          <span class="lock-icon">🐾</span>
          <div class="lock-texts">
            <h4>อุปกรณ์นี้กำลังติดตั้งอยู่กับสัตว์เลี้ยง (${equippedOwnerName})</h4>
            <p>ไม่สามารถย่อยสลายอุปกรณ์ที่สวมใส่อยู่ได้ กรุณาถอดอุปกรณ์ออกจากสัตว์เลี้ยงก่อนดำเนินการ</p>
          </div>
        </div>
      ` : item.isLocked ? `
        <div class="salvage-lock-box">
          <span class="lock-icon">🔒</span>
          <div class="lock-texts">
            <h4>ไอเทมนี้ถูกล็อกอยู่</h4>
            <p>ระบบล็อกป้องกันการย่อยสลายหรือขายโดยไม่ได้ตั้งใจ กรุณาปลดล็อกก่อนดำเนินการ</p>
          </div>
          <button class="btn btn-outline" id="btn-workshop-unlock" data-instance-id="${item.instanceId}">
            🔓 ปลดล็อกไอเทม
          </button>
        </div>
      ` : `
        <!-- Yields Preview -->
        <div class="salvage-yield-box">
          <h5 class="yield-title">♻️ ทรัพยากรที่จะได้รับคืนจากการย่อย:</h5>
          <div class="yield-chips-grid">
            <div class="yield-chip gold">
              <span class="y-icon">${renderResourceIconHtml('gold', '🪙')}</span>
              <div class="y-details">
                <span class="y-lbl">เหรียญทอง:</span>
                <span class="y-val">+${yieldRes.gold.toLocaleString()} Gold</span>
              </div>
            </div>
            <div class="yield-chip stones">
              <span class="y-icon">${renderResourceIconHtml('enhance_stones', '💎')}</span>
              <div class="y-details">
                <span class="y-lbl">หินเสริมพลัง:</span>
                <span class="y-val">+${yieldRes.enhanceStones} ก้อน</span>
              </div>
            </div>
            <div class="yield-chip dust">
              <span class="y-icon">${renderResourceIconHtml('arcane_dust', '🔮')}</span>
              <div class="y-details">
                <span class="y-lbl">ผงมนตรา:</span>
                <span class="y-val">+${yieldRes.arcaneDust} หน่วย</span>
              </div>
            </div>
            <div class="yield-chip shards">
              <span class="y-icon">${renderResourceIconHtml(yieldRes.shards?.shardId, '🔶')}</span>
              <div class="y-details">
                <span class="y-lbl">เศษวัตถุดิบ:</span>
                <span class="y-val">+${yieldRes.shards?.count || 0} ชิ้น (${yieldRes.shards ? (ACCESSORY_SHARDS[yieldRes.shards.shardId]?.tier || 'แรร์') : '-'})</span>
              </div>
            </div>
          </div>
          <div class="salvage-blueprint-note">
            📜 โอกาสกู้คืนใบคราฟท์: <strong>${item.rarity === 'SS' ? 40 : item.rarity === 'S' ? 35 : item.rarity === 'A' ? 30 : 25}%</strong>
          </div>
        </div>

        <!-- Action Button -->
        <div class="enhance-action-row">
          <button class="btn btn-salvage-submit danger" id="btn-do-salvage">
            ♻️ ยืนยันการย่อยสลายไอเทม
          </button>
        </div>
      `}
    </div>
  `;
}

/**
 * สกัดค่าสเตตัสเฉพาะที่เป็นตัวเลขเพื่อนำไปคำนวณส่วนต่างสเตตัส (+X)
 */
export function extractNumericStats(stats?: AccessoryStats | null): Record<string, number> {
  const result: Record<string, number> = {};
  if (!stats) return result;
  for (const [k, v] of Object.entries(stats)) {
    if (typeof v === 'number') {
      result[k] = v;
    }
  }
  return result;
}

/**
 * เปิดหน้าต่าง Workshop Modal (รองรับทั้งโหมดเลือกไอเทมมาเจาะจง และโหมดเปิดเข้าโต๊ะคราฟท์โดยตรง)
 */
/**
 * ตรวจสอบและกำหนดไอเทมเริ่มต้นที่เลือกอัตโนมัติในหน้าต่างแบบ Split View (Sidebar -> Right Panel)
 */
function ensureSelectedAccessory(state: WorkshopPageState, save: PlayerSaveData): AccessoryItem | null {
  const accessoriesMap = save.inventory?.accessories || {};
  if (state.currentInstanceId && accessoriesMap[state.currentInstanceId]) {
    return accessoriesMap[state.currentInstanceId];
  }
  const allItems = Object.values(accessoriesMap);
  if (allItems.length === 0) {
    state.currentInstanceId = null;
    return null;
  }
  const slotFilter = state.itemSlotFilter || 'all';
  const filtered = slotFilter === 'all' ? allItems : allItems.filter(it => it.slotType === slotFilter);
  const pool = filtered.length > 0 ? filtered : allItems;
  const rarityRank: Record<string, number> = { SS: 6, S: 5, A: 4, B: 3, C: 2, D: 1 };
  const ownerMap = buildAccessoryOwnerMap(save);
  const sorted = [...pool].sort((a, b) => {
    const aOwned = ownerMap.has(a.instanceId) ? 1 : 0;
    const bOwned = ownerMap.has(b.instanceId) ? 1 : 0;
    if (bOwned !== aOwned) return bOwned - aOwned;
    const rDiff = (rarityRank[b.rarity] || 0) - (rarityRank[a.rarity] || 0);
    if (rDiff !== 0) return rDiff;
    const eDiff = (b.enhanceLevel || 0) - (a.enhanceLevel || 0);
    if (eDiff !== 0) return eDiff;
    return a.name.localeCompare(b.name);
  });
  state.currentInstanceId = sorted[0]?.instanceId || null;
  return state.currentInstanceId ? accessoriesMap[state.currentInstanceId] || null : null;
}

/**
 * แปลงรหัสประเภทช่องสวมใส่เป็นข้อความภาษาไทยที่อ่านง่าย
 */
function formatSlotLabelThai(slotType: AccessoryItem['slotType']): string {
  if (slotType === 'bracelet') return 'กำไล/ปลอกแขน';
  if (slotType === 'necklace') return 'สร้อยคอ/เครื่องราง';
  return 'แหวนมนตรา';
}

function getSortedFilteredWorkshopItems(slotFilter: CraftSlotFilter, save: PlayerSaveData) {
  const allItems = Object.values(save.inventory?.accessories || {});
  const filteredItems = slotFilter === 'all'
    ? allItems
    : allItems.filter(it => it.slotType === slotFilter);

  const rarityRank: Record<string, number> = { SS: 6, S: 5, A: 4, B: 3, C: 2, D: 1 };
  const ownerMap = buildAccessoryOwnerMap(save);
  const sortFn = (a: AccessoryItem, b: AccessoryItem) => {
    const aOwned = ownerMap.has(a.instanceId) ? 1 : 0;
    const bOwned = ownerMap.has(b.instanceId) ? 1 : 0;
    if (bOwned !== aOwned) return bOwned - aOwned;
    const rDiff = (rarityRank[b.rarity] || 0) - (rarityRank[a.rarity] || 0);
    if (rDiff !== 0) return rDiff;
    const eDiff = (b.enhanceLevel || 0) - (a.enhanceLevel || 0);
    if (eDiff !== 0) return eDiff;
    return a.name.localeCompare(b.name);
  };

  return {
    allItems,
    filteredItems,
    sortedItems: [...filteredItems].sort(sortFn),
    ownerMap,
  };
}

/**
 * เรนเดอร์ตารางไอเทมเต็มความกว้างสำหรับหน้าตีบวก / ลงอาคม / ย่อยสลาย (คลิกเพื่อเปิด Modal ดำเนินการ)
 */
function renderWorkshopItemGridPanelHtml(
  tab: 'enhance' | 'enchant' | 'salvage',
  state: WorkshopPageState,
  save: PlayerSaveData
): string {
  const slotFilter = state.itemSlotFilter || 'all';
  const { allItems, sortedItems: rawSortedItems, ownerMap } = getSortedFilteredWorkshopItems(slotFilter, save);

  if (allItems.length === 0) {
    return renderAccessorySelectorHtml(save, tab);
  }

  // แท็บย่อยสลายแสดงเฉพาะอุปกรณ์ที่ไม่ได้ติดตั้งให้กับสัตว์เลี้ยง
  const eligibleAllCount = tab === 'salvage'
    ? allItems.filter(it => !ownerMap.has(it.instanceId)).length
    : allItems.length;
  const sortedItems = tab === 'salvage'
    ? rawSortedItems.filter(it => !ownerMap.has(it.instanceId))
    : rawSortedItems;

  if (tab === 'salvage' && eligibleAllCount === 0) {
    return renderAccessorySelectorHtml(save, 'salvage');
  }

  const selectedItem =
    (state.currentInstanceId && sortedItems.find(it => it.instanceId === state.currentInstanceId)) ||
    sortedItems[0] ||
    null;
  if (selectedItem && state.currentInstanceId !== selectedItem.instanceId) {
    state.currentInstanceId = selectedItem.instanceId;
  }

  let detailHtml = '';
  if (!selectedItem) {
    detailHtml = `
      <div class="ws-icon-grid-empty">
        <span>🔍</span>
        <p>${tab === 'salvage' ? 'ไม่พบเครื่องประดับที่ไม่ได้ติดตั้งในหมวดหมู่นี้' : 'ไม่พบเครื่องประดับในหมวดหมู่นี้'}</p>
      </div>
    `;
  } else {
    const ownerName = ownerMap.get(selectedItem.instanceId);
    const totalStats = getAccessoryTotalStats(selectedItem);
    const statSnippets = formatBaseStatsSnippets(totalStats);
    const maxSlots = getMaxEnchantSlots(selectedItem.enhanceLevel || 0);
    const setCfg = selectedItem.setId ? ACCESSORY_SETS[selectedItem.setId] : null;
    const enchantCount = selectedItem.enchants?.length || 0;

    let opHtml = '';
    if (tab === 'enhance') {
      opHtml = renderEnhanceTabHtml(selectedItem, save.inventory, state);
    } else if (tab === 'enchant') {
      opHtml = renderEnchantTabHtml(selectedItem, save.inventory, state.lockedAffixIds);
    } else {
      opHtml = renderSalvageTabHtml(selectedItem, ownerName);
    }

    detailHtml = `
      <div class="ws-action-modal-card ws-inline-detail-card rarity-${selectedItem.rarity.toLowerCase()}">
        <div class="ws-selected-item-summary ws-modal-compact-summary rarity-${selectedItem.rarity.toLowerCase()}">
          <div class="ws-summary-top-row">
            <div class="ws-summary-icon-box rarity-${selectedItem.rarity.toLowerCase()}">
              <span class="ws-summary-emoji">${renderAccessoryIconHtml(selectedItem.defId, selectedItem.icon || '💍')}</span>
              <span class="ws-summary-plus">+${selectedItem.enhanceLevel || 0}</span>
            </div>

            <div class="ws-summary-ident">
              <div class="ws-summary-name-line">
                <h3 class="ws-summary-name">${selectedItem.name}</h3>
                <span class="item-bar-rank rarity-${selectedItem.rarity.toLowerCase()}">Rank ${selectedItem.rarity}</span>
                <span class="item-bar-slot">${formatSlotLabelThai(selectedItem.slotType)}</span>
              </div>
              <div class="ws-summary-meta-line">
                ${ownerName
                  ? `<span class="ws-meta-pill owner">🐾 ${ownerName}</span>`
                  : `<span class="ws-meta-pill storage">📦 ในคลัง</span>`
                }
                <span class="ws-meta-pill enchants">🔮 มนตรา ${enchantCount}/${maxSlots}</span>
                ${setCfg ? `<span class="ws-meta-pill set">✨ ${setCfg.name}</span>` : ''}
              </div>
            </div>

            <div class="ws-summary-actions">
              ${state.activeTab === 'enhance' ? `
                ${(selectedItem.enhanceLevel || 0) > 0 ? `
                  <button
                    type="button"
                    class="btn btn-xs btn-outline ws-btn-shortcut-transfer"
                    id="btn-workshop-goto-transfer"
                    title="โอนย้ายระดับตีบวก +${selectedItem.enhanceLevel} ของอุปกรณ์ชิ้นนี้ไปยังอุปกรณ์ชนิดเดียวกัน"
                    ${state.isEnhancing ? 'disabled' : ''}
                  >
                    🔄 โอนตีบวก
                  </button>
                ` : ''}
                <button
                  type="button"
                  class="btn btn-xs btn-outline ws-btn-shortcut-enchant"
                  id="btn-workshop-goto-enchant"
                  title="ไปหน้าสลักมนตราของอุปกรณ์ชิ้นนี้"
                  ${state.isEnhancing ? 'disabled' : ''}
                >
                  ✨ มนตรา
                </button>
              ` : state.activeTab === 'enchant' ? `
                <button
                  type="button"
                  class="btn btn-xs btn-outline ws-btn-shortcut-enhance"
                  id="btn-workshop-goto-enhance"
                  title="${(selectedItem.enhanceLevel || 0) >= 12 ? 'อุปกรณ์ถึงระดับ +12 สูงสุดแล้ว (ล็อกโหมดตีบวก)' : 'ไปหน้าตีบวกของอุปกรณ์ชิ้นนี้'}"
                  ${state.isEnhancing || (selectedItem.enhanceLevel || 0) >= 12 ? 'disabled' : ''}
                >
                  ${(selectedItem.enhanceLevel || 0) >= 12 ? '🔒 ตีบวกเต็ม +12' : '🔨 ตีบวก'}
                </button>
              ` : ''}
              <button
                type="button"
                class="btn btn-xs ${selectedItem.isLocked ? 'btn-outline-warning' : 'btn-outline'} ws-btn-lock-toggle"
                id="btn-workshop-toggle-lock"
                title="${selectedItem.isLocked ? 'ปลดล็อกไอเทม' : 'ล็อกไอเทมป้องกันการย่อย'}"
              >
                ${selectedItem.isLocked ? '🔒 ล็อกอยู่' : '🔓 ไม่ล็อก'}
              </button>
            </div>
          </div>

          <div class="ws-summary-stats-row">
            ${statSnippets.length > 0
              ? statSnippets.map(s => `<span class="ws-summary-stat-pill">${s}</span>`).join('')
              : '<span class="ws-summary-stat-empty">ยังไม่มีสเตตัสพื้นฐาน</span>'}
          </div>
        </div>

        <div class="ws-operation-card">
          ${opHtml}
        </div>
      </div>
    `;
  }

  return `
    <div class="ws-master-detail-layout">
      <aside class="ws-sidebar-pane" aria-label="หมวดหมู่และรายการเครื่องประดับ">
        <div class="ws-sidebar-filters">
          <div class="ws-sidebar-filter-row">
            <button type="button" class="ws-item-filter-slot ${slotFilter === 'all' ? 'active' : ''}" data-slot="all">ทั้งหมด</button>
            <button type="button" class="ws-item-filter-slot ${slotFilter === 'bracelet' ? 'active' : ''}" data-slot="bracelet">🦾 กำไล</button>
            <button type="button" class="ws-item-filter-slot ${slotFilter === 'necklace' ? 'active' : ''}" data-slot="necklace">📿 สร้อย</button>
            <button type="button" class="ws-item-filter-slot ${slotFilter === 'ring' ? 'active' : ''}" data-slot="ring">💍 แหวน</button>
          </div>
        </div>

        <div class="ws-sidebar-list-head">
          <span>${tab === 'salvage' ? `♻️ อุปกรณ์พร้อมย่อย (${sortedItems.length}/${eligibleAllCount})` : `🎒 อุปกรณ์ (${sortedItems.length}/${allItems.length})`}</span>
        </div>

        <div class="ws-items-icon-grid ws-sidebar-list">
          ${sortedItems.length === 0 ? `
            <div class="ws-icon-grid-empty">
              <span>🔍</span>
              <p>ไม่มีไอเทมในหมวดนี้</p>
            </div>
          ` : sortedItems.map(item => {
            const isSelected = item.instanceId === selectedItem?.instanceId;
            const itemOwner = ownerMap.get(item.instanceId);
            const eCount = item.enchants?.length || 0;
            const isMaxEnhance = (item.enhanceLevel || 0) >= 12;
            const enhanceLockedInTab = tab === 'enhance' && isMaxEnhance;
            return `
              <button
                type="button"
                class="ws-icon-tile btn-select-workshop-item ws-sidebar-item ${isSelected ? 'active' : ''} ${enhanceLockedInTab ? 'is-enhance-max-locked' : ''} rarity-${item.rarity.toLowerCase()}"
                data-instance-id="${item.instanceId}"
                title="${item.name} (+${item.enhanceLevel}) · Rank ${item.rarity}${itemOwner ? ` · สวมใส่โดย ${itemOwner}` : ''}${isMaxEnhance ? ' · ล็อกตีบวก (+12 MAX)' : ''}${item.isLocked ? ' · ล็อกอยู่' : ''}"
              >
                <div class="ws-sidebar-thumb rarity-${item.rarity.toLowerCase()}">
                  <span class="ws-sidebar-rank rarity-${item.rarity.toLowerCase()}">${item.rarity}</span>
                  <span class="ws-sidebar-emoji">${renderAccessoryIconHtml(item.defId, item.icon || '💍')}</span>
                  <span class="ws-sidebar-plus ${item.enhanceLevel > 0 ? '' : 'zero'} ${isMaxEnhance ? 'is-max' : ''}">+${item.enhanceLevel || 0}</span>
                  ${item.isLocked ? `<span class="ws-sidebar-lock" title="ล็อกอยู่">🔒</span>` : ''}
                </div>
                <div class="ws-sidebar-info">
                  <div class="ws-sidebar-name">${item.name}</div>
                  <div class="ws-sidebar-sub">
                    ${itemOwner ? `🐾 ${itemOwner}` : '📦 ในคลัง'}${eCount > 0 ? ` · ✦${eCount}` : ''}${enhanceLockedInTab ? ' · <span class="ws-enhance-max-badge">🔒 MAX</span>' : ''}
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </aside>

      <section class="ws-detail-pane">
        ${detailHtml}
      </section>
    </div>
  `;
}

/**
 * เรนเดอร์หน้าต่าง Modal แสดงรายละเอียดไอเทมและการดำเนินการ (ตีบวก / ลงอาคม / ย่อยสลาย)
 */
function renderWorkshopItemActionModalHtml(
  tab: 'enhance' | 'enchant' | 'salvage',
  state: WorkshopPageState,
  save: PlayerSaveData
): string {
  const selectedItem = state.currentInstanceId ? save.inventory?.accessories?.[state.currentInstanceId] : null;
  if (!selectedItem) return '';

  const ownerMap = buildAccessoryOwnerMap(save);
  const ownerName = ownerMap.get(selectedItem.instanceId);
  const totalStats = getAccessoryTotalStats(selectedItem);
  const statSnippets = formatBaseStatsSnippets(totalStats);
  const maxSlots = getMaxEnchantSlots(selectedItem.enhanceLevel || 0);
  const setCfg = selectedItem.setId ? ACCESSORY_SETS[selectedItem.setId] : null;
  const setBonusActive = selectedItem.enchants?.length || 0;

  let opHtml = '';
  if (tab === 'enhance') {
    opHtml = renderEnhanceTabHtml(selectedItem, save.inventory, state);
  } else if (tab === 'enchant') {
    opHtml = renderEnchantTabHtml(selectedItem, save.inventory, state.lockedAffixIds);
  } else {
    opHtml = renderSalvageTabHtml(selectedItem, ownerName);
  }

  return `
    <div class="modal-backdrop ws-action-modal-backdrop" id="ws-action-modal-backdrop">
      <div class="modal-dialog ws-action-modal-dialog" role="dialog" aria-modal="true" aria-label="รายละเอียดและจัดการอุปกรณ์">
        <div class="ws-action-modal-card rarity-${selectedItem.rarity.toLowerCase()}">
          <!-- Compact Item Summary Header -->
          <div class="ws-selected-item-summary ws-modal-compact-summary rarity-${selectedItem.rarity.toLowerCase()}">
            <div class="ws-summary-top-row">
              <div class="ws-summary-icon-box rarity-${selectedItem.rarity.toLowerCase()}">
                <span class="ws-summary-emoji">${renderAccessoryIconHtml(selectedItem.defId, selectedItem.icon || '💍')}</span>
                <span class="ws-summary-plus">+${selectedItem.enhanceLevel || 0}</span>
              </div>

              <div class="ws-summary-ident">
                <div class="ws-summary-name-line">
                  <h3 class="ws-summary-name">${selectedItem.name}</h3>
                  <span class="item-bar-rank rarity-${selectedItem.rarity.toLowerCase()}">Rank ${selectedItem.rarity}</span>
                  <span class="item-bar-slot">${formatSlotLabelThai(selectedItem.slotType)}</span>
                </div>
                <div class="ws-summary-meta-line">
                  ${ownerName
                    ? `<span class="ws-meta-pill owner">🐾 ${ownerName}</span>`
                    : `<span class="ws-meta-pill storage">📦 ในคลัง</span>`
                  }
                  <span class="ws-meta-pill enchants">🔮 มนตรา ${setBonusActive}/${maxSlots}</span>
                  ${setCfg ? `<span class="ws-meta-pill set">✨ ${setCfg.name}</span>` : ''}
                </div>
              </div>

              <div class="ws-summary-actions">
                ${state.activeTab === 'enhance' ? `
                  <button
                    type="button"
                    class="btn btn-xs btn-outline ws-btn-shortcut-enchant"
                    id="btn-workshop-goto-enchant"
                    title="ไปหน้าสลักมนตราของอุปกรณ์ชิ้นนี้"
                    ${state.isEnhancing ? 'disabled' : ''}
                  >
                    ✨ มนตรา
                  </button>
                ` : state.activeTab === 'enchant' ? `
                  <button
                    type="button"
                    class="btn btn-xs btn-outline ws-btn-shortcut-enhance"
                    id="btn-workshop-goto-enhance"
                    title="ไปหน้าตีบวกของอุปกรณ์ชิ้นนี้"
                    ${state.isEnhancing ? 'disabled' : ''}
                  >
                    🔨 ตีบวก
                  </button>
                ` : ''}
                <button
                  type="button"
                  class="btn btn-xs ${selectedItem.isLocked ? 'btn-outline-warning' : 'btn-outline'} ws-btn-lock-toggle"
                  id="btn-workshop-toggle-lock"
                  title="${selectedItem.isLocked ? 'ปลดล็อกไอเทม' : 'ล็อกไอเทมป้องกันการย่อย'}"
                >
                  ${selectedItem.isLocked ? '🔒 ล็อกอยู่' : '🔓 ไม่ล็อก'}
                </button>
                <button type="button" class="ws-modal-close-x" id="btn-close-ws-action-modal" title="ปิดหน้าต่าง" ${state.isEnhancing ? 'disabled' : ''}>✕</button>
              </div>
            </div>

            <div class="ws-summary-stats-row">
              ${statSnippets.length > 0
                ? statSnippets.map(s => `<span class="ws-summary-stat-pill">${s}</span>`).join('')
                : '<span class="ws-summary-stat-empty">ยังไม่มีสเตตัสพื้นฐาน</span>'}
            </div>
          </div>

          <!-- Compact Scrollable Operation Body -->
          <div class="ws-operation-card ws-modal-scroll-body">
            ${opHtml}
          </div>

          <!-- Modal Footer -->
          <div class="ws-modal-footer-row ws-item-modal-footer">
            <button type="button" class="btn btn-outline ws-modal-close-footer" id="btn-close-ws-action-footer" ${state.isEnhancing ? 'disabled' : ''}>
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      </div>
    </div>
    ${tab === 'enhance' ? renderEnhanceFxOverlayModalHtml(state) : ''}
  `;
}

const STAT_LABEL_THAI_MAP: Record<AccessoryNumericStatKey, { label: string; suffix?: string }> = {
  maxHp: { label: 'HP' },
  maxSp: { label: 'Max SP' },
  atk: { label: 'ATK' },
  def: { label: 'DEF' },
  spd: { label: 'SPD' },
  hit: { label: 'HIT' },
  flee: { label: 'FLEE' },
  cri: { label: 'CRI', suffix: '%' },
  criDmg: { label: 'CRI DMG', suffix: '%' },
  armorBreak: { label: 'AB', suffix: '%' },
  block: { label: 'Block', suffix: '%' },
};

/**
 * หน้าต่างยืนยันการโอนย้ายระดับตีบวก (แสดงสรุปก่อน-หลังและเตือนการล้างมนตราต้นทางชัดเจน)
 */
function openEnhanceTransferConfirmModal(
  source: AccessoryItem,
  target: AccessoryItem,
  onConfirm: () => void
): void {
  const existing = document.getElementById('ws-transfer-confirm-backdrop');
  if (existing) existing.remove();

  const preview = getEnhanceTransferPreview(source, target);
  if (!preview.canTransfer) return;

  const movedCount = preview.transferredEnchantsCount;
  const replacedCount = preview.replacedTargetEnchantsCount;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="res-modal-backdrop ws-ore-shop-modal-backdrop" id="ws-transfer-confirm-backdrop" role="dialog" aria-modal="true" aria-label="ยืนยันการโอนย้ายตีบวกและมนตรา">
      <div class="res-modal-card res-modal-card--compact ws-transfer-confirm-card">
        <div class="res-modal-head">
          <div>
            <h3>🔄 ยืนยันการโอนย้ายตีบวก &amp; มนตรา</h3>
            <p class="res-modal-sub">โอนพลังทั้งหมด 100% ระหว่างอุปกรณ์ชนิดเดียวกัน (${formatSlotLabelThai(source.slotType)})</p>
          </div>
          <button type="button" class="res-modal-close" id="btn-ws-transfer-confirm-close" aria-label="ปิดหน้าต่าง">✕</button>
        </div>

        <div class="ws-tc-pair">
          <div class="ws-tc-box is-source">
            <span class="ws-tc-role">ต้นทาง (ถูกรีเซ็ต)</span>
            <div class="ws-tc-item-row">
              <span class="ws-tc-icon">${renderAccessoryIconHtml(source.defId, source.icon || '💍')}</span>
              <div class="ws-tc-texts">
                <strong>${source.name}</strong>
                <span class="ws-tc-lvl-change is-down">+${preview.sourceLevelBefore} ➔ +0${movedCount > 0 ? ` • ✨${movedCount}➔0` : ''}</span>
              </div>
            </div>
          </div>

          <div class="ws-tc-arrow">➔</div>

          <div class="ws-tc-box is-target">
            <span class="ws-tc-role">ปลายทาง (รับพลัง 100%)</span>
            <div class="ws-tc-item-row">
              <span class="ws-tc-icon">${renderAccessoryIconHtml(target.defId, target.icon || '💍')}</span>
              <div class="ws-tc-texts">
                <strong>${target.name}</strong>
                <span class="ws-tc-lvl-change is-up">+${preview.targetLevelBefore} ➔ +${preview.targetLevelAfter}${movedCount > 0 ? ` • ✨+${movedCount}` : ''}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="ws-tc-warnings">
          <div>• อุปกรณ์ต้นทาง <strong>${source.name}</strong> จะยังอยู่ในคลัง แต่ระดับตีบวกเหลือ <strong>+0</strong></div>
          ${movedCount > 0
            ? `<div>• ✨ มนตรา (Enchant) จากต้นทางทั้งหมด <strong>${movedCount} ช่อง</strong> จะถูกโอนย้ายไปยัง <strong>${target.name}</strong> ครบ 100%</div>`
            : `<div>• อุปกรณ์ต้นทางไม่มีมนตรา — โอนย้ายเฉพาะระดับตีบวก <strong>+${preview.sourceLevelBefore}</strong></div>`
          }
          ${replacedCount > 0
            ? `<div class="is-danger">• ⚠️ มนตราเดิมของชิ้นปลายทาง (${replacedCount} ช่อง) จะถูกแทนที่ด้วยมนตราจากชิ้นต้นทาง</div>`
            : ''
          }
        </div>

        <div class="ws-tc-cost-strip">
          <span>ใช้ทรัพยากร:</span>
          <strong>${renderResourceIconHtml('enhance_transfer_stone', '🔮', 'eot-icon')} ${preview.cost.transferStones} ก้อน</strong>
          <strong>${renderResourceIconHtml('gold', '🪙', 'eot-icon')} ${preview.cost.goldCost.toLocaleString()} Gold</strong>
        </div>

        <div class="ws-tc-actions">
          <button type="button" class="btn btn-sm btn-outline" id="btn-ws-transfer-confirm-cancel">ยกเลิก</button>
          <button type="button" class="btn btn-sm btn-gold" id="btn-ws-transfer-confirm-ok">🔄 ยืนยันโอนย้ายทันที</button>
        </div>
      </div>
    </div>
  `;

  const backdrop = wrapper.firstElementChild as HTMLElement | null;
  if (!backdrop) return;
  document.body.appendChild(backdrop);

  const close = () => backdrop.remove();
  backdrop.querySelector('#btn-ws-transfer-confirm-close')?.addEventListener('click', close);
  backdrop.querySelector('#btn-ws-transfer-confirm-cancel')?.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('#btn-ws-transfer-confirm-ok')?.addEventListener('click', () => {
    close();
    onConfirm();
  });
}

/**
 * หน้าต่างกล่องข้อความแจ้งเตือนยืนยันการย่อยสลาย (แสดงไอคอนและรายละเอียดอุปกรณ์เพื่อตรวจสอบความถูกต้องก่อนย่อย)
 */
function openSalvageConfirmModal(
  item: AccessoryItem,
  onConfirm: () => void
): void {
  const existing = document.getElementById('ws-salvage-confirm-backdrop');
  if (existing) existing.remove();

  const yieldRes = getSalvageYield(item);
  const rarityLower = item.rarity.toLowerCase();
  const enchantCount = item.enchants?.length || 0;
  const setCfg = item.setId ? ACCESSORY_SETS[item.setId] : null;
  const bpChance = item.rarity === 'SS' ? 40 : item.rarity === 'S' ? 35 : item.rarity === 'A' ? 30 : 25;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div class="res-modal-backdrop ws-ore-shop-modal-backdrop" id="ws-salvage-confirm-backdrop" role="dialog" aria-modal="true" aria-label="ยืนยันการย่อยสลายอุปกรณ์">
      <div class="res-modal-card res-modal-card--compact ws-salvage-confirm-card">
        <div class="res-modal-head">
          <div>
            <h3>♻️ ยืนยันการย่อยสลายอุปกรณ์</h3>
            <p class="res-modal-sub">กรุณาตรวจสอบไอคอนและชื่ออุปกรณ์ให้ถูกต้องก่อนดำเนินการ</p>
          </div>
          <button type="button" class="res-modal-close" id="btn-ws-salvage-confirm-close" aria-label="ปิดหน้าต่าง">✕</button>
        </div>

        <div class="ws-sc-item-card rarity-${rarityLower}">
          <div class="ws-sc-icon-box rarity-${rarityLower}">
            <span class="ws-sc-rank rarity-${rarityLower}">${item.rarity}</span>
            <span class="ws-sc-icon">${renderAccessoryIconHtml(item.defId, item.icon || '💍')}</span>
            <span class="ws-sc-plus ${item.enhanceLevel > 0 ? '' : 'zero'}">+${item.enhanceLevel || 0}</span>
          </div>
          <div class="ws-sc-item-info">
            <strong class="ws-sc-name">${item.name}</strong>
            <div class="ws-sc-meta">
              <span class="ws-sc-pill">Rank ${item.rarity}</span>
              <span class="ws-sc-pill">${formatSlotLabelThai(item.slotType)}</span>
              ${enchantCount > 0 ? `<span class="ws-sc-pill is-enchant">🔮 มนตรา ${enchantCount} ช่อง</span>` : ''}
            </div>
            ${setCfg ? `<div class="ws-sc-set">✨ เซ็ต: ${setCfg.name}</div>` : ''}
          </div>
        </div>

        <div class="ws-tc-warnings ws-sc-warnings">
          <div class="is-danger">• ⚠️ การย่อยสลายจะทำลายอุปกรณ์ชิ้นนี้ถาวร ไม่สามารถกู้คืนได้</div>
          ${(item.enhanceLevel || 0) > 0 ? `<div>• ระดับตีบวก <strong>+${item.enhanceLevel}</strong> จะถูกคืนเป็นทรัพยากรตามอัตราส่วน</div>` : ''}
          ${enchantCount > 0 ? `<div>• มนตราทั้งหมด <strong>${enchantCount} ช่อง</strong> บนอุปกรณ์นี้จะหายไปพร้อมการย่อยสลาย</div>` : ''}
        </div>

        <div class="ws-tc-cost-strip ws-sc-yield-strip">
          <span>จะได้รับคืน:</span>
          <strong>${renderResourceIconHtml('gold', '🪙', 'eot-icon')} +${yieldRes.gold.toLocaleString()}</strong>
          <strong>${renderResourceIconHtml('enhance_stones', '💎', 'eot-icon')} +${yieldRes.enhanceStones}</strong>
          <strong>${renderResourceIconHtml('arcane_dust', '🔮', 'eot-icon')} +${yieldRes.arcaneDust}</strong>
          ${yieldRes.shards ? `<strong>${renderResourceIconHtml(yieldRes.shards.shardId, '🔶', 'eot-icon')} +${yieldRes.shards.count}</strong>` : ''}
          <span class="ws-sc-bp-note">📜 ใบคราฟท์ ${bpChance}%</span>
        </div>

        <div class="ws-tc-actions ws-sc-actions">
          <button type="button" class="btn btn-sm btn-outline" id="btn-ws-salvage-confirm-cancel">ยกเลิก</button>
          <button type="button" class="btn btn-sm btn-salvage-submit danger" id="btn-ws-salvage-confirm-ok">♻️ ยืนยันย่อยสลายทันที</button>
        </div>
      </div>
    </div>
  `;

  const backdrop = wrapper.firstElementChild as HTMLElement | null;
  if (!backdrop) return;
  document.body.appendChild(backdrop);

  const close = () => backdrop.remove();
  backdrop.querySelector('#btn-ws-salvage-confirm-close')?.addEventListener('click', close);
  backdrop.querySelector('#btn-ws-salvage-confirm-cancel')?.addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('#btn-ws-salvage-confirm-ok')?.addEventListener('click', () => {
    close();
    onConfirm();
  });
}

/**
 * เรนเดอร์หน้าโอนย้ายระดับตีบวก (Enhance Level Transfer) — แยกซ้าย (รายการของ) และขวา (รายละเอียด & โอนย้าย) ชัดเจน
 */
function renderEnhanceTransferPageHtml(state: WorkshopPageState, save: PlayerSaveData): string {
  const slotFilter = state.itemSlotFilter || 'all';
  const { allItems, ownerMap } = getSortedFilteredWorkshopItems('all', save);

  if (allItems.length === 0) {
    return renderAccessorySelectorHtml(save, 'enhance');
  }

  // ตรวจสอบความถูกต้องของ Source / Target ปัจจุบัน
  let sourceItem: AccessoryItem | null =
    state.transferSourceId && save.inventory.accessories?.[state.transferSourceId]
      ? save.inventory.accessories[state.transferSourceId]
      : null;
  if (sourceItem && (sourceItem.enhanceLevel || 0) <= 0) {
    sourceItem = null;
    state.transferSourceId = null;
  }

  let targetItem: AccessoryItem | null =
    state.transferTargetId && save.inventory.accessories?.[state.transferTargetId]
      ? save.inventory.accessories[state.transferTargetId]
      : null;
  const canTransferLevelAndEnchant = (src: AccessoryItem, tgt: AccessoryItem): boolean => {
    const srcLv = src.enhanceLevel || 0;
    const tgtLv = tgt.enhanceLevel || 0;
    const srcHasEnchants = (src.enchants?.length || 0) > 0;
    return (
      tgt.instanceId !== src.instanceId &&
      tgt.slotType === src.slotType &&
      (tgtLv < srcLv || (tgtLv === srcLv && srcHasEnchants))
    );
  };

  if (targetItem && (!sourceItem || !canTransferLevelAndEnchant(sourceItem, targetItem))) {
    targetItem = null;
    state.transferTargetId = null;
  }

  const pickMode: 'source' | 'target' =
    state.transferPickMode === 'target' && sourceItem ? 'target' : 'source';
  state.transferPickMode = pickMode;

  const rarityScore: Record<AccessoryRarity, number> = { SS: 4, S: 3, A: 2, B: 1 };

  // รายการด้านซ้ายตามโหมดเลือกปัจจุบัน
  let leftItems: AccessoryItem[] = [];
  if (pickMode === 'source') {
    leftItems = allItems
      .filter((it) => (it.enhanceLevel || 0) > 0 && (slotFilter === 'all' || it.slotType === slotFilter))
      .sort((a, b) => {
        if ((b.enhanceLevel || 0) !== (a.enhanceLevel || 0)) return (b.enhanceLevel || 0) - (a.enhanceLevel || 0);
        if (rarityScore[b.rarity] !== rarityScore[a.rarity]) return rarityScore[b.rarity] - rarityScore[a.rarity];
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  } else if (sourceItem) {
    leftItems = allItems
      .filter((it) => canTransferLevelAndEnchant(sourceItem!, it))
      .sort((a, b) => {
        if (rarityScore[b.rarity] !== rarityScore[a.rarity]) return rarityScore[b.rarity] - rarityScore[a.rarity];
        if ((b.enhanceLevel || 0) !== (a.enhanceLevel || 0)) return (b.enhanceLevel || 0) - (a.enhanceLevel || 0);
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }

  const inv = save.inventory;
  const stonesOwned = inv.enhanceTransferStones || 0;
  const preview = sourceItem && targetItem ? getEnhanceTransferPreview(sourceItem, targetItem) : null;

  const renderSlotCard = (role: 'source' | 'target', item: AccessoryItem | null) => {
    const isActivePick = pickMode === role;
    const isSource = role === 'source';
    if (!item) {
      const hintText = isSource
        ? 'คลิกเลือกอุปกรณ์ตีบวก (+1↑) จากรายการด้านซ้าย'
        : sourceItem
        ? `เลือก${formatSlotLabelThai(sourceItem.slotType)}ที่ต้องการรับระดับ +${sourceItem.enhanceLevel}`
        : 'กรุณาเลือกอุปกรณ์ต้นทางก่อน';
      return `
        <button
          type="button"
          class="ws-transfer-slot-card is-empty ${isActivePick ? 'is-picking' : ''}"
          data-transfer-focus-mode="${role}"
          ${!isSource && !sourceItem ? 'disabled' : ''}
        >
          <span class="wst-role-badge ${isSource ? 'is-source' : 'is-target'}">${isSource ? '1. อุปกรณ์ต้นทาง' : '2. อุปกรณ์ปลายทาง'}</span>
          <div class="wst-empty-plus">${isSource ? '📤' : '📥'}</div>
          <div class="wst-empty-title">${isSource ? 'เลือกต้นทาง' : 'เลือกปลายทาง'}</div>
          <div class="wst-empty-sub">${hintText}</div>
        </button>
      `;
    }

    const owner = ownerMap.get(item.instanceId);
    const eCount = item.enchants?.length || 0;
    const lvlBefore = item.enhanceLevel || 0;
    const lvlAfter = isSource ? 0 : sourceItem ? sourceItem.enhanceLevel : lvlBefore;

    return `
      <div
        class="ws-transfer-slot-card is-filled rarity-${item.rarity.toLowerCase()} ${isActivePick ? 'is-picking' : ''}"
        data-transfer-focus-mode="${role}"
        role="button"
        tabindex="0"
      >
        <div class="wst-card-head">
          <span class="wst-role-badge ${isSource ? 'is-source' : 'is-target'}">${isSource ? '1. ต้นทาง' : '2. ปลายทาง'}</span>
          <button
            type="button"
            class="wst-clear-btn"
            data-transfer-clear="${role}"
            title="ล้างรายการที่เลือก"
          >✕</button>
        </div>

        <div class="wst-item-main">
          <div class="ws-summary-icon-box rarity-${item.rarity.toLowerCase()} wst-icon-box">
            <span class="ws-summary-emoji">${renderAccessoryIconHtml(item.defId, item.icon || '💍')}</span>
            <span class="ws-summary-plus">+${lvlBefore}</span>
          </div>
          <div class="wst-item-info">
            <div class="wst-item-name">${item.name}</div>
            <div class="wst-item-tags">
              <span class="item-bar-rank rarity-${item.rarity.toLowerCase()}">Rank ${item.rarity}</span>
              <span class="item-bar-slot">${formatSlotLabelThai(item.slotType)}</span>
            </div>
            <div class="wst-item-owner">
              ${owner ? `🐾 ${owner}` : '📦 ในคลัง'}${eCount > 0 ? ` • ✨ มนตรา ${eCount}` : ''}
            </div>
          </div>
        </div>

        <div class="wst-level-transition ${isSource ? 'is-down' : 'is-up'}">
          <span>ระดับตีบวก</span>
          <strong>+${lvlBefore} ➔ +${lvlAfter}</strong>
        </div>

        ${isSource && item.isLocked ? `
          <div class="wst-inline-warn is-lock">
            <span>🔒 ถูกล็อกอยู่</span>
            <button type="button" class="btn btn-xs btn-outline-warning" id="btn-transfer-unlock-source">🔓 ปลดล็อก</button>
          </div>
        ` : isSource && eCount > 0 ? `
          <div class="wst-inline-note">✨ โอนย้ายมนตราทั้งหมด ${eCount} ช่อง ไปยังปลายทางด้วย</div>
        ` : !isSource ? `
          <div class="wst-inline-note">✨ รับมนตราจากต้นทาง ${sourceItem?.enchants?.length || 0} ช่อง • ช่องมนตรา ${getMaxEnchantSlots(lvlBefore)} ➔ ${getMaxEnchantSlots(lvlAfter)}</div>
        ` : `
          <div class="wst-inline-note is-muted">📦 คงอุปกรณ์ต้นทางไว้ในคลังที่ +0</div>
        `}
      </div>
    `;
  };

  let previewBodyHtml = '';
  if (!sourceItem) {
    previewBodyHtml = `
      <div class="ws-transfer-guide-box">
        <div class="wst-guide-title">✨ ขั้นตอนการโอนย้ายตีบวก &amp; มนตรา</div>
        <ol class="wst-guide-steps">
          <li>เลือก <strong>อุปกรณ์ต้นทาง</strong> ที่ตีบวกแล้ว (<code>+1</code> ขึ้นไป) จากรายการด้านซ้าย</li>
          <li>ระบบจะกรองแสดงเฉพาะ <strong>อุปกรณ์ชนิดเดียวกัน</strong> (เช่น กำไล ➔ กำไล) ที่สามารถรับพลังต่อได้</li>
          <li>ใช้ <strong>หินสกัดพลังถ่ายโอน</strong> และเหรียญทอง เพื่อโอนทั้ง <strong>ระดับตีบวก 100% และมนตราทั้งหมด</strong></li>
        </ol>
      </div>
    `;
  } else if (!targetItem) {
    const slotLabel = formatSlotLabelThai(sourceItem.slotType);
    const hasSrcEnchants = (sourceItem.enchants?.length || 0) > 0;
    previewBodyHtml = `
      <div class="ws-transfer-guide-box is-step2">
        <div class="wst-guide-title">📥 กรุณาเลือก${slotLabel}ปลายทางจากรายการด้านซ้าย</div>
        <p class="wst-guide-desc">
          ระบบกรองเฉพาะ <strong>${slotLabel}</strong> ที่มีระดับตีบวก${hasSrcEnchants ? 'ไม่เกิน' : 'ต่ำกว่า'} <strong>+${sourceItem.enhanceLevel}</strong> ให้เรียบร้อยแล้ว
          ${leftItems.length === 0 ? `<br><span class="wst-no-target-hint">⚠️ ยังไม่มี${slotLabel}ชิ้นอื่นที่รับโอนย้ายได้ในคลัง</span>` : ''}
        </p>
      </div>
    `;
  } else if (preview) {
    const statDiffChips: string[] = [];
    (Object.keys(STAT_LABEL_THAI_MAP) as AccessoryNumericStatKey[]).forEach((key) => {
      const beforeVal = Math.round(preview.targetStatsBefore[key] || 0);
      const afterVal = Math.round(preview.targetStatsAfter[key] || 0);
      const diff = afterVal - beforeVal;
      if (diff !== 0) {
        const meta = STAT_LABEL_THAI_MAP[key];
        const sfx = meta.suffix || '';
        const diffLabel = diff > 0 ? `+${diff}${sfx}` : `${diff}${sfx}`;
        statDiffChips.push(`
          <div class="ws-transfer-stat-chip">
            <span class="wtsc-lbl">${meta.label}</span>
            <span class="wtsc-val">${beforeVal}${sfx} ➔ <strong>${afterVal}${sfx}</strong> <em style="${diff < 0 ? 'color:#f87171;' : ''}">${diffLabel}</em></span>
          </div>
        `);
      }
    });

    const enoughStones = stonesOwned >= preview.cost.transferStones;
    const enoughGold = inv.gold >= preview.cost.goldCost;
    const canExecute = preview.canTransfer && enoughStones && enoughGold;

    previewBodyHtml = `
      <div class="ws-transfer-preview-panel">
        <div class="ws-transfer-section-title">📊 ค่าพลังอุปกรณ์ปลายทางหลังโอนย้าย (+${preview.targetLevelBefore} ➔ +${preview.targetLevelAfter})</div>
        <div class="ws-transfer-stats-grid">
          ${statDiffChips.join('')}
          <div class="ws-transfer-stat-chip is-milestone">
            <span class="wtsc-lbl">ช่องมนตรา</span>
            <span class="wtsc-val">${preview.targetMaxEnchantsBefore} ➔ <strong>${preview.targetMaxEnchantsAfter} ช่อง</strong>${preview.targetMaxEnchantsAfter > preview.targetMaxEnchantsBefore ? ` <em>+${preview.targetMaxEnchantsAfter - preview.targetMaxEnchantsBefore}</em>` : ''}</span>
          </div>
        </div>

        <div class="ws-transfer-cost-box">
          <div class="ws-transfer-section-title">🎒 ทรัพยากรที่ใช้โอนถ่าย</div>
          <div class="ws-transfer-cost-row">
            <button
              type="button"
              id="btn-transfer-stone-cost"
              class="ws-transfer-cost-pill ${enoughStones ? 'is-afford' : 'is-lack is-shop-link'}"
              title="${enoughStones ? `หินสกัดพลังถ่ายโอน (ใช้ ${preview.cost.transferStones} / มี ${stonesOwned} ก้อน)` : `หินสกัดพลังถ่ายโอนไม่พอ — คลิกเพื่อไปซื้อที่ร้านค้าพรีเมียม`}"
            >
              <span class="wtcp-left">${renderResourceIconHtml('enhance_transfer_stone', '🔮', 'eot-icon')} หินสกัดพลังถ่ายโอน</span>
              <strong class="wtcp-right">
                ${preview.cost.transferStones} ก้อน <small>(มี ${stonesOwned})</small>
                ${!enoughStones ? `<span class="wtcp-buy-tag">🛒 ซื้อ</span>` : ''}
              </strong>
            </button>

            <div class="ws-transfer-cost-pill ${enoughGold ? 'is-afford' : 'is-lack'}">
              <span class="wtcp-left">${renderResourceIconHtml('gold', '🪙', 'eot-icon')} เหรียญทอง</span>
              <strong class="wtcp-right">${preview.cost.goldCost.toLocaleString()} <small>(มี ${inv.gold.toLocaleString()})</small></strong>
            </div>
          </div>
        </div>

        ${!preview.canTransfer && preview.reason ? `
          <div class="ws-transfer-error-banner">⚠️ ${preview.reason}</div>
        ` : ''}

        <div class="ws-transfer-rules-note">
          ✓ โอนทั้งระดับตีบวก 100% และมนตราทั้งหมด (เฉพาะอุปกรณ์ชนิดเดียวกัน) • ต้นทางเก็บไว้ที่ +0
        </div>

        <button
          type="button"
          id="btn-do-enhance-transfer"
          class="btn btn-enhance-compact ${canExecute ? 'ready' : 'disabled'}"
          ${!canExecute ? 'disabled' : ''}
        >
          ${!preview.canTransfer
            ? `🔒 ${preview.reason || 'ไม่สามารถโอนย้ายได้'}`
            : !enoughStones
            ? '🔮 หินสกัดพลังถ่ายโอนไม่พอ (คลิกช่องหินเพื่อซื้อ)'
            : !enoughGold
            ? '🪙 เหรียญทองไม่พอ'
            : `🔄 โอนย้ายตีบวก +${preview.sourceLevelBefore}${preview.transferredEnchantsCount > 0 ? ` + มนตรา ${preview.transferredEnchantsCount} ช่อง` : ''} ➔ ${targetItem.name}`
          }
        </button>
      </div>
    `;
  }

  return `
    <div class="ws-master-detail-layout ws-transfer-layout">
      <!-- ด้านซ้าย: โหมดเลือก + ตัวกรองชนิด + รายการอุปกรณ์ -->
      <aside class="ws-sidebar-pane" aria-label="รายการอุปกรณ์สำหรับโอนย้ายระดับตีบวก">
        <div class="ws-transfer-mode-tabs">
          <button
            type="button"
            class="ws-transfer-mode-btn ${pickMode === 'source' ? 'active' : ''}"
            data-transfer-mode="source"
          >
            1. ต้นทาง ${sourceItem ? `(+${sourceItem.enhanceLevel})` : ''}
          </button>
          <button
            type="button"
            class="ws-transfer-mode-btn ${pickMode === 'target' ? 'active' : ''}"
            data-transfer-mode="target"
            ${!sourceItem ? 'disabled' : ''}
          >
            2. ปลายทาง ${targetItem ? '✓' : ''}
          </button>
        </div>

        ${pickMode === 'source' ? `
          <div class="ws-sidebar-filters">
            <div class="ws-sidebar-filter-row">
              <button type="button" class="ws-item-filter-slot ${slotFilter === 'all' ? 'active' : ''}" data-slot="all">ทั้งหมด</button>
              <button type="button" class="ws-item-filter-slot ${slotFilter === 'bracelet' ? 'active' : ''}" data-slot="bracelet">🦾 กำไล</button>
              <button type="button" class="ws-item-filter-slot ${slotFilter === 'necklace' ? 'active' : ''}" data-slot="necklace">📿 สร้อย</button>
              <button type="button" class="ws-item-filter-slot ${slotFilter === 'ring' ? 'active' : ''}" data-slot="ring">💍 แหวน</button>
            </div>
          </div>
        ` : sourceItem ? `
          <div class="ws-transfer-locked-filter">
            🔒 กรองเฉพาะ <strong>${formatSlotLabelThai(sourceItem.slotType)}</strong> ที่ระดับต่ำกว่า +${sourceItem.enhanceLevel}
          </div>
        ` : ''}

        <div class="ws-sidebar-list-head">
          <span>${pickMode === 'source' ? `📤 อุปกรณ์ตีบวกแล้ว (${leftItems.length})` : `📥 ปลายทางที่รับโอนได้ (${leftItems.length})`}</span>
        </div>

        <div class="ws-items-icon-grid ws-sidebar-list">
          ${leftItems.length === 0 ? `
            <div class="ws-icon-grid-empty">
              <span>${pickMode === 'source' ? '🔨' : '🔍'}</span>
              <p>${pickMode === 'source'
                ? 'ยังไม่มีอุปกรณ์ที่ตีบวก (+1 ขึ้นไป) ในหมวดนี้'
                : `ไม่พบ${sourceItem ? formatSlotLabelThai(sourceItem.slotType) : 'อุปกรณ์'}ที่ระดับต่ำกว่าต้นทาง`
              }</p>
              ${pickMode === 'source' ? `
                <button type="button" class="btn btn-xs btn-primary" id="btn-transfer-goto-enhance" style="margin-top:6px;">
                  🔨 ไปหน้าตีบวก
                </button>
              ` : ''}
            </div>
          ` : leftItems.map((item) => {
            const isSelected =
              (pickMode === 'source' && item.instanceId === sourceItem?.instanceId) ||
              (pickMode === 'target' && item.instanceId === targetItem?.instanceId);
            const itemOwner = ownerMap.get(item.instanceId);
            const eCount = item.enchants?.length || 0;
            return `
              <button
                type="button"
                class="ws-icon-tile btn-select-transfer-item ws-sidebar-item ${isSelected ? 'active' : ''} rarity-${item.rarity.toLowerCase()}"
                data-transfer-item-id="${item.instanceId}"
                title="${item.name} (+${item.enhanceLevel}) · Rank ${item.rarity} · ${formatSlotLabelThai(item.slotType)}"
              >
                <div class="ws-sidebar-thumb rarity-${item.rarity.toLowerCase()}">
                  <span class="ws-sidebar-rank rarity-${item.rarity.toLowerCase()}">${item.rarity}</span>
                  <span class="ws-sidebar-emoji">${renderAccessoryIconHtml(item.defId, item.icon || '💍')}</span>
                  <span class="ws-sidebar-plus ${item.enhanceLevel > 0 ? '' : 'zero'}">+${item.enhanceLevel || 0}</span>
                  ${item.isLocked ? `<span class="ws-sidebar-lock" title="ล็อกอยู่">🔒</span>` : ''}
                </div>
                <div class="ws-sidebar-info">
                  <div class="ws-sidebar-name">${item.name}</div>
                  <div class="ws-sidebar-sub">
                    ${formatSlotLabelThai(item.slotType)} · ${itemOwner ? `🐾 ${itemOwner}` : '📦 คลัง'}${eCount > 0 ? ` · ✦${eCount}` : ''}
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </aside>

      <!-- ด้านขวา: พื้นที่รายละเอียด ต้นทาง ➔ ปลายทาง และปุ่มดำเนินการ -->
      <section class="ws-detail-pane">
        <div class="ws-action-modal-card ws-inline-detail-card ws-transfer-detail-card">
          <div class="ws-transfer-pair-grid">
            ${renderSlotCard('source', sourceItem)}
            <div class="ws-transfer-bridge">
              <span class="wst-bridge-arrow">➔</span>
              <span class="wst-bridge-pct">100%</span>
            </div>
            ${renderSlotCard('target', targetItem)}
          </div>

          ${previewBodyHtml}
        </div>
      </section>
    </div>
  `;
}

/**
 * เรนเดอร์หน้าต่างหลักของโต๊ะคราฟท์ & เวิร์กช็อปภายใน Content Frame (ด้านขวาของ Menu Sidebar)
 */
export function renderWorkshopPageHtml(activeTab?: WorkshopTab): string {
  const save = saveManager.getData();
  const inv = save.inventory;
  if (activeTab && activeTab !== workshopPageState.activeTab) {
    workshopPageState.activeTab = activeTab;
    workshopPageState.isActionModalOpen = false;
    workshopPageState.lastCraftResult = null;
    workshopPageState.lastEnhanceResult = null;
  }
  const currentTab = workshopPageState.activeTab;

  if (currentTab !== 'craft' && workshopPageState.isActionModalOpen) {
    const selectedStillExists = Boolean(
      workshopPageState.currentInstanceId && inv.accessories?.[workshopPageState.currentInstanceId]
    );
    if (!selectedStillExists) {
      workshopPageState.isActionModalOpen = false;
      workshopPageState.currentInstanceId = null;
    }
  }

  const tabMeta: Record<WorkshopTab, { icon: string; title: string; subtitle: string }> = {
    craft: {
      icon: '🔥',
      title: 'หลอมสร้างอุปกรณ์ (Craft)',
      subtitle: 'เลือกสูตรจากตารางด้านล่าง เพื่อเปิดหน้าต่างดูรายละเอียดวัตถุดิบและเริ่มหลอมสร้าง',
    },
    enhance: {
      icon: '🔨',
      title: 'ตีบวกเสริมพลัง (Enhance)',
      subtitle: 'คลิกเลือกเครื่องประดับจากคลัง เพื่อเปิดหน้าต่างตรวจสอบโอกาสสำเร็จและตีบวก',
    },
    transfer: {
      icon: '🔄',
      title: 'โอนย้ายตีบวก & มนตรา (Enhance Transfer)',
      subtitle: 'โอนระดับตีบวก 100% และมนตราทั้งหมดไปยังอุปกรณ์ชนิดเดียวกันด้วยหินสกัดพลังถ่ายโอน (ต้นทางเหลือ +0)',
    },
    enchant: {
      icon: '✨',
      title: 'สลักมนตรา (Enchant)',
      subtitle: 'คลิกเลือกเครื่องประดับจากคลัง เพื่อเปิดหน้าต่างสลักมนตราและสุ่มออปชั่นเสริม',
    },
    salvage: {
      icon: '♻️',
      title: 'ย่อยสลายไอเทม (Salvage)',
      subtitle: 'คลิกเลือกเครื่องประดับจากคลัง เพื่อดูทรัพยากรที่ได้รับคืนก่อนทำการย่อยสลาย',
    },
    wand: {
      icon: '🪄',
      title: 'ไม้กายสิทธิ์วาทยากร (Conductor Wand)',
      subtitle: 'สร้างและอัปเกรดไม้กายสิทธิ์ 5 สาย เพื่อควบคุมจังหวะ Smart Combat AI กลางสนามรบ',
    },
  };

  const meta = tabMeta[currentTab];
  const totalBlueprints = Object.values(inv.blueprints || {}).reduce((sum, n) => sum + (Number(n) || 0), 0);
  const itemCount = Object.keys(inv.accessories || {}).length;
  const maxItems = inv.maxAccessorySlots || 60;

  let bodyHtml = '';
  let modalHtml = '';
  if (currentTab === 'craft') {
    bodyHtml = renderCraftPageGridHtml(workshopPageState, save);
  } else if (currentTab === 'wand') {
    bodyHtml = renderWandWorkshopHtml();
  } else if (currentTab === 'transfer') {
    bodyHtml = renderEnhanceTransferPageHtml(workshopPageState, save);
  } else {
    bodyHtml = renderWorkshopItemGridPanelHtml(currentTab, workshopPageState, save);
    if (currentTab === 'enhance') {
      modalHtml = renderEnhanceFxOverlayModalHtml(workshopPageState);
    }
  }

  return `
    <div class="workshop-page-shell" id="ws-page-root" data-active-workshop-tab="${currentTab}">
      <!-- หัวหน้าต่างเวิร์กช็อป + แถบทรัพยากรประจำโต๊ะคราฟท์ -->
      <div class="workshop-page-header">
        <div class="workshop-page-title-block">
          <div class="workshop-page-icon-badge">${meta.icon}</div>
          <div class="workshop-page-title-texts">
            <div class="workshop-page-title-line">
              <h2 class="workshop-page-title">${meta.title}</h2>
              <button
                type="button"
                class="btn btn-xs btn-outline fg-inline-guide-btn"
                id="btn-workshop-guide"
                title="เปิดคู่มือการใช้งาน${meta.title}"
              >
                ❓ คู่มือ
              </button>
              ${workshopPageState.returnTab ? `
                <button type="button" class="btn btn-xs btn-outline ws-btn-return" id="btn-workshop-return-back">
                  ← กลับหน้าก่อนหน้า
                </button>
              ` : ''}
            </div>
            <p class="workshop-page-subtitle">${meta.subtitle}</p>
          </div>
        </div>

        <div class="workshop-page-res-bar">
          ${currentTab === 'transfer' ? `
            <button
              type="button"
              class="ws-res-chip is-clickable"
              id="btn-header-transfer-stone-shop"
              title="หินสกัดพลังถ่ายโอน — คลิกเพื่อไปซื้อเพิ่มที่ร้านพรีเมียม"
            >
              <span class="ws-res-icon">${renderResourceIconHtml('enhance_transfer_stone', '🔮')}</span>
              <span class="ws-res-label">หินถ่ายโอน</span>
              <strong class="ws-res-val">${(inv.enhanceTransferStones || 0).toLocaleString()}</strong>
            </button>
          ` : `
            <div class="ws-res-chip" title="ใบคราฟท์ทั้งหมดที่มี">
              <span class="ws-res-icon">📜</span>
              <span class="ws-res-label">ใบคราฟท์</span>
              <strong class="ws-res-val">${totalBlueprints}</strong>
            </div>
          `}
          <div class="ws-res-chip" title="หินเสริมพลังสำหรับตีบวก">
            <span class="ws-res-icon">${renderResourceIconHtml('enhance_stones', '💎')}</span>
            <span class="ws-res-label">หินตีบวก</span>
            <strong class="ws-res-val">${(inv.enhanceStones || 0).toLocaleString()}</strong>
          </div>
          <div class="ws-res-chip" title="ผงมนตราสำหรับสลักออฟชั่น">
            <span class="ws-res-icon">${renderResourceIconHtml('arcane_dust', '🔮')}</span>
            <span class="ws-res-label">ผงมนตรา</span>
            <strong class="ws-res-val">${(inv.arcaneDust || 0).toLocaleString()}</strong>
          </div>
          <div class="ws-res-chip" title="คลังเครื่องประดับ">
            <span class="ws-res-icon">🎒</span>
            <span class="ws-res-label">คลัง</span>
            <strong class="ws-res-val">${itemCount}/${maxItems}</strong>
          </div>
        </div>
      </div>

      <!-- พื้นที่ทำงานหลักประจำเมนูย่อย (Full-Width Grid) -->
      <div class="workshop-page-body">
        ${bodyHtml}
      </div>

      ${modalHtml}
    </div>
  `;
}

function captureWorkshopListScroll(rootEl: HTMLElement, state: WorkshopModalState): void {
  const itemGrid = rootEl.querySelector<HTMLElement>('.ws-items-icon-grid');
  if (itemGrid) {
    state.savedItemGridScrollTop = Math.max(0, itemGrid.scrollTop || 0);
  }
  const craftList = rootEl.querySelector<HTMLElement>('.craft-recipes-list');
  if (craftList) {
    state.savedCraftListScrollTop = Math.max(0, craftList.scrollTop || 0);
  }
  state.savedPageScrollY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
  const mainCol = document.querySelector<HTMLElement>('.core-main-column');
  if (mainCol) {
    state.savedMainColScrollTop = Math.max(0, mainCol.scrollTop || 0);
  }
}

function restoreWorkshopListScroll(rootEl: HTMLElement, state: WorkshopModalState): void {
  const applyScroll = () => {
    const itemGrid = rootEl.querySelector<HTMLElement>('.ws-items-icon-grid');
    if (itemGrid && (state.savedItemGridScrollTop || 0) > 0) {
      itemGrid.scrollTop = state.savedItemGridScrollTop!;
    }
    const craftList = rootEl.querySelector<HTMLElement>('.craft-recipes-list');
    if (craftList && (state.savedCraftListScrollTop || 0) > 0) {
      craftList.scrollTop = state.savedCraftListScrollTop!;
    }
    const mainCol = document.querySelector<HTMLElement>('.core-main-column');
    if (mainCol && (state.savedMainColScrollTop || 0) > 0) {
      mainCol.scrollTop = state.savedMainColScrollTop!;
    }
    if ((state.savedPageScrollY || 0) > 0) {
      window.scrollTo({ top: state.savedPageScrollY!, behavior: 'instant' as ScrollBehavior });
    }
  };
  applyScroll();
  requestAnimationFrame(applyScroll);
}

/**
 * ผูกเหตุการณ์ร่วมระหว่างหน้า Workshop เต็มจอและ Modal Fallback
 */
function bindWorkshopInteractiveEvents(
  rootEl: HTMLElement,
  state: WorkshopModalState,
  remount: () => void,
  opts?: {
    isPageMode?: boolean;
    onNavigateTab?: (tab: WorkshopTab) => void;
    onReturnBack?: (returnTab: string) => void;
  }
) {
  restoreWorkshopListScroll(rootEl, state);
  const itemGridEl = rootEl.querySelector<HTMLElement>('.ws-items-icon-grid');
  itemGridEl?.addEventListener('scroll', () => {
    state.savedItemGridScrollTop = Math.max(0, itemGridEl.scrollTop || 0);
  }, { passive: true });
  const craftListEl = rootEl.querySelector<HTMLElement>('.craft-recipes-list');
  craftListEl?.addEventListener('scroll', () => {
    state.savedCraftListScrollTop = Math.max(0, craftListEl.scrollTop || 0);
  }, { passive: true });

  const remountPreservingScroll = () => {
    captureWorkshopListScroll(rootEl, state);
    remount();
  };

  const switchTab = (nextTab: WorkshopTab, keepActionModalOpen = false) => {
    if (state.isEnhancing) return;
    clearPendingAutoEnhanceTimer(state);
    state.activeTab = nextTab;
    state.lastCraftResult = null;
    state.lastEnhanceResult = null;
    state.savedItemGridScrollTop = 0;
    state.savedCraftListScrollTop = 0;
    if (opts?.isPageMode) {
      workshopPageState.isActionModalOpen = keepActionModalOpen;
    }
    if (opts?.isPageMode && opts.onNavigateTab) {
      opts.onNavigateTab(nextTab);
    } else {
      remount();
    }
  };

  // ปิดหน้าต่าง Modal แสดงรายละเอียด/ดำเนินการบนหน้าเวิร์กช็อป
  const closeWsActionModal = () => {
    if (state.isEnhancing || !opts?.isPageMode) return;
    clearPendingAutoEnhanceTimer(state);
    audioManager.stopSfx({ onlyIds: ['sfx_enhance_hammer'] });
    workshopPageState.isActionModalOpen = false;
    state.lastCraftResult = null;
    state.lastEnhanceResult = null;
    remountPreservingScroll();
  };
  rootEl.querySelector('#btn-close-ws-action-modal')?.addEventListener('click', closeWsActionModal);
  rootEl.querySelector('#btn-close-ws-action-footer')?.addEventListener('click', closeWsActionModal);
  const wsActionBackdrop = rootEl.querySelector('#ws-action-modal-backdrop');
  wsActionBackdrop?.addEventListener('click', (e) => {
    if (e.target === wsActionBackdrop) {
      closeWsActionModal();
    }
  });

  // ปุ่มเปิดคู่มือการใช้งานเวิร์กช็อปตรงตามแท็บปัจจุบัน
  rootEl.querySelector('#btn-workshop-guide')?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    openFeatureGuideModal(navTabToGuideTopic(state.activeTab));
  });

  // ปุ่มกลับหน้าเดิม (เมื่อเข้าทางปุ่มลัดจากสัตว์เลี้ยง / คลัง)
  rootEl.querySelector('#btn-workshop-return-back')?.addEventListener('click', () => {
    if (state.isEnhancing) return;
    clearPendingAutoEnhanceTimer(state);
    const target = workshopPageState.returnTab;
    workshopPageState.returnTab = null;
    if (target && opts?.onReturnBack) {
      opts.onReturnBack(target);
    }
  });

  // เปลี่ยนชิ้นไอเทมใน Modal Selector
  rootEl.querySelector('#btn-switch-workshop-item')?.addEventListener('click', () => {
    if (state.isEnhancing) return;
    clearPendingAutoEnhanceTimer(state);
    state.currentInstanceId = null;
    state.lastEnhanceResult = null;
    remount();
  });

  // เลือกไอเทมจากรายการไอคอนด้านข้าง (อัปเดตพาเนลด้านขวาทันที)
  rootEl.querySelectorAll('.btn-select-workshop-item').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.isEnhancing) return;
      clearPendingAutoEnhanceTimer(state);
      const id = (btn as HTMLElement).dataset.instanceId;
      if (id && id !== state.currentInstanceId) {
        audioManager.unlockAudioContext();
        audioManager.playSfx('sfx_ui_click');
        state.currentInstanceId = id;
        state.lockedAffixIds.clear();
        state.lastEnhanceResult = null;
        remountPreservingScroll();
      }
    });
  });

  // ตัวกรองสล็อตในคลัง Split Pane
  rootEl.querySelectorAll('.ws-item-filter-slot').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.isEnhancing) return;
      const slot = (btn as HTMLElement).dataset.slot as CraftSlotFilter;
      if (slot && opts?.isPageMode) {
        workshopPageState.itemSlotFilter = slot;
        state.savedItemGridScrollTop = 0;
        const save = saveManager.getData();
        const cur = workshopPageState.currentInstanceId ? save.inventory.accessories?.[workshopPageState.currentInstanceId] : null;
        if (cur && slot !== 'all' && cur.slotType !== slot) {
          workshopPageState.currentInstanceId = null;
          ensureSelectedAccessory(workshopPageState, save);
        }
        remount();
      }
    });
  });

  // ปุ่มทางลัดสลับระหว่าง ตีบวก <-> โอนตีบวก <-> สลักมนตรา ของไอเทมชิ้นเดิม
  rootEl.querySelector('#btn-workshop-goto-transfer')?.addEventListener('click', () => {
    if (state.isEnhancing || !state.currentInstanceId) return;
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    state.transferSourceId = state.currentInstanceId;
    state.transferTargetId = null;
    state.transferPickMode = 'target';
    switchTab('transfer', false);
  });

  rootEl.querySelector('#btn-workshop-goto-enchant')?.addEventListener('click', () => {
    if (state.isEnhancing) return;
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    switchTab('enchant', true);
  });

  rootEl.querySelector('#btn-workshop-goto-enhance')?.addEventListener('click', () => {
    if (state.isEnhancing) return;
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    switchTab('enhance', true);
  });

  // ปุ่มล็อก/ปลดล็อกด่วนในการ์ดรายละเอียดไอเทม
  rootEl.querySelector('#btn-workshop-toggle-lock')?.addEventListener('click', () => {
    if (state.isEnhancing || !state.currentInstanceId) return;
    const save = saveManager.getData();
    const it = save.inventory.accessories?.[state.currentInstanceId];
    if (!it) return;
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    it.isLocked = !it.isLocked;
    saveManager.save();
    showToast(it.isLocked ? '🔒 ล็อกไอเทมเรียบร้อยแล้ว' : '🔓 ปลดล็อกไอเทมเรียบร้อยแล้ว', 'info');
    remountPreservingScroll();
  });

  // ปุ่มไปแท็บหลอมสร้างเมื่อคลังว่าง
  rootEl.querySelector('#btn-goto-craft-empty')?.addEventListener('click', () => {
    switchTab('craft');
  });

  // --- CRAFT TAB EVENTS ---
  rootEl.querySelectorAll('.craft-filter-slot').forEach(btn => {
    btn.addEventListener('click', () => {
      const slot = (btn as HTMLElement).dataset.slot as CraftSlotFilter;
      if (slot) {
        state.slotFilter = slot;
        state.savedCraftListScrollTop = 0;
        remount();
      }
    });
  });

  rootEl.querySelectorAll('.craft-filter-rarity').forEach(btn => {
    btn.addEventListener('click', () => {
      const rarity = (btn as HTMLElement).dataset.rarity as CraftRarityFilter;
      if (rarity) {
        state.rarityFilter = rarity;
        state.savedCraftListScrollTop = 0;
        remount();
      }
    });
  });

  rootEl.querySelectorAll('.craft-recipe-card').forEach(card => {
    card.addEventListener('click', () => {
      const recipeId = (card as HTMLElement).dataset.recipeId;
      if (recipeId && recipeId !== state.selectedRecipeId) {
        audioManager.unlockAudioContext();
        audioManager.playSfx('sfx_ui_click');
        state.selectedRecipeId = recipeId;
        state.focusSetId = null;
        state.lastCraftResult = null;
        remountPreservingScroll();
      }
    });
  });

  rootEl.querySelectorAll<HTMLButtonElement>('[data-focus-set]').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      const sid = btn.dataset.focusSet || '';
      state.focusSetId = sid ? sid : null;
      remountPreservingScroll();
    });
  });

  const chkGems = rootEl.querySelector('#chk-use-gems') as HTMLInputElement | null;
  chkGems?.addEventListener('change', () => {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_click');
    state.useGemUpgrade = chkGems.checked;
    remountPreservingScroll();
  });

  rootEl.querySelector('#btn-do-craft')?.addEventListener('click', () => {
    audioManager.unlockAudioContext();
    const res = saveManager.craftAccessory(state.selectedRecipeId, {
      useGems: state.useGemUpgrade,
      focusSetId: state.focusSetId || null,
    });
    if (res.success && res.craftedItem) {
      audioManager.playSfx(
        'sfx_craft_success',
        res.isUpgraded ? { pitchShift: 1.08, volumeScale: 1.1 } : {}
      );
      state.lastCraftResult = res;
      showToast(res.message, 'success');
      remountPreservingScroll();
    } else {
      audioManager.playSfx('sfx_workshop_error');
      showToast(res.error || res.message, 'error');
    }
  });

  rootEl.querySelector('#btn-goto-enhance-new')?.addEventListener('click', (e) => {
    const newId = (e.currentTarget as HTMLElement).dataset.instanceId;
    if (newId) {
      state.currentInstanceId = newId;
      state.lastCraftResult = null;
      switchTab('enhance', true);
    }
  });

  rootEl.querySelector('#btn-craft-another')?.addEventListener('click', () => {
    state.lastCraftResult = null;
    remountPreservingScroll();
  });

  rootEl.querySelector('#btn-quick-goto-enchant')?.addEventListener('click', () => {
    state.lastEnhanceResult = null;
    switchTab('enchant', true);
  });

  const closeEnhanceFxModal = () => {
    if (state.isEnhancing) return;
    audioManager.stopSfx({ onlyIds: ['sfx_enhance_hammer'] });
    state.lastEnhanceResult = null;
    remountPreservingScroll();
  };
  rootEl.querySelector('#btn-close-enhance-fx-modal')?.addEventListener('click', closeEnhanceFxModal);
  const enhanceFxBackdrop = rootEl.querySelector('#enhance-fx-modal-backdrop');
  enhanceFxBackdrop?.addEventListener('click', (e) => {
    if (e.target === enhanceFxBackdrop && !state.isEnhancing) {
      closeEnhanceFxModal();
    }
  });

  rootEl.querySelector('#btn-goto-enhance-from-enchant')?.addEventListener('click', () => {
    switchTab('enhance', true);
  });

  // --- ENHANCE TAB EVENTS ---
  const cleanupOverlaysBeforeShopNav = () => {
    state.lastEnhanceResult = null;
    if (opts?.isPageMode) {
      workshopPageState.isActionModalOpen = false;
    }
  };

  const toggleLuckOre = () => {
    if (state.isEnhancing || !state.currentInstanceId) return;
    const save = saveManager.getData();
    const it = save.inventory.accessories?.[state.currentInstanceId];
    if (!it) return;
    const oreReq = getEnhanceCostAndRate(it).oreReq;
    const luckStock = save.inventory.enhanceLuckOres || 0;
    if (!oreReq.canUseLuckOre || luckStock < oreReq.luckOreCost) {
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      openEnhanceOreShopPromptModal('luck', luckStock, oreReq.luckOreCost, cleanupOverlaysBeforeShopNav);
      return;
    }
    state.useLuckOre = !state.useLuckOre;
    remountPreservingScroll();
  };
  const toggleProtectOre = () => {
    if (state.isEnhancing || !state.currentInstanceId) return;
    const save = saveManager.getData();
    const it = save.inventory.accessories?.[state.currentInstanceId];
    if (!it) return;
    const oreReq = getEnhanceCostAndRate(it).oreReq;
    const protectStock = save.inventory.enhanceProtectOres || 0;
    if (!oreReq.canUseProtectOre || protectStock < oreReq.protectOreCost) {
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      openEnhanceOreShopPromptModal('protect', protectStock, oreReq.protectOreCost, cleanupOverlaysBeforeShopNav);
      return;
    }
    state.useProtectOre = !state.useProtectOre;
    remountPreservingScroll();
  };

  rootEl.querySelector('#btn-toggle-enhance-luck-ore')?.addEventListener('click', toggleLuckOre);
  rootEl.querySelector('#btn-modal-toggle-luck-ore')?.addEventListener('click', toggleLuckOre);
  rootEl.querySelector('#btn-toggle-enhance-protect-ore')?.addEventListener('click', toggleProtectOre);
  rootEl.querySelector('#btn-modal-toggle-protect-ore')?.addEventListener('click', toggleProtectOre);

  const triggerEnhance = () => {
    if (!state.currentInstanceId || state.isEnhancing || state.isAutoEnhancing) return;
    audioManager.unlockAudioContext();
    const save = saveManager.getData();
    const it = save.inventory.accessories?.[state.currentInstanceId];
    if (!it) return;

    const info = getEnhanceCostAndRate(it);
    if ((it.enhanceLevel || 0) >= 12 || info.isMaxLevel) {
      audioManager.playSfx('sfx_workshop_error');
      showToast('อุปกรณ์เสริมพลังถึงระดับสูงสุด (+12) และถูกล็อกโหมดตีบวกแล้ว', 'info');
      return;
    }

    const canAffordGold = save.inventory.gold >= info.goldCost;
    const canAffordStones = (save.inventory.enhanceStones || 0) >= info.stonesCost;
    if (!canAffordGold || !canAffordStones) {
      audioManager.playSfx('sfx_workshop_error');
      showToast('ทรัพยากร (Gold หรือ หินเสริมพลัง) ไม่เพียงพอสำหรับการตีบวก', 'error');
      return;
    }

    const statsBefore = extractNumericStats(getAccessoryTotalStats(it));
    const levelBefore = it.enhanceLevel || 0;
    const slotsBefore = getMaxEnchantSlots(levelBefore);

    state.isEnhancing = true;
    state.lastEnhanceResult = null;
    remountPreservingScroll();

    if (pendingEnhanceTimer) {
      clearTimeout(pendingEnhanceTimer);
      pendingEnhanceTimer = null;
    }
    clearPendingEnhanceSfxTimers();
    audioManager.stopSfx({ onlyIds: ['sfx_enhance_hammer', 'sfx_enhance_success', 'sfx_enhance_fail'] });

    // เล่นเสียงเพลง/ค้อนตีทั่งระหว่างอนิเมชันตีบวก (2.2 วินาที)
    // หากเป็นไฟล์เสียงยาว (> 45 KB) ให้เล่นต่อเนื่อง 1 ครั้งแล้วตัดออกเมื่อแสดงสรุปผล; ถ้าเป็น Synth/เสียงสั้น ให้เคาะ 3 จังหวะ
    const customHammerMeta = audioManager.hasCustomTrack('sfx_enhance_hammer')
      ? audioManager.getCustomTrackMeta('sfx_enhance_hammer')
      : undefined;
    const isLongHammerTrack =
      typeof customHammerMeta?.sizeBytes === 'number' && customHammerMeta.sizeBytes > 45_000;

    if (isLongHammerTrack) {
      audioManager.playSfx('sfx_enhance_hammer');
    } else {
      audioManager.playSfx('sfx_enhance_hammer', { pitchShift: 0.96 });
      pendingEnhanceSfxTimers.push(
        setTimeout(() => {
          if (state.isEnhancing) {
            audioManager.playSfx('sfx_enhance_hammer', { pitchShift: 1.05 });
          }
        }, 640),
        setTimeout(() => {
          if (state.isEnhancing) {
            audioManager.playSfx('sfx_enhance_hammer', { pitchShift: 1.15, volumeScale: 1.08 });
          }
        }, 1280)
      );
    }

    const targetInstanceId = state.currentInstanceId;
    pendingEnhanceTimer = setTimeout(() => {
      pendingEnhanceTimer = null;
      clearPendingEnhanceSfxTimers();
      const res = saveManager.enhanceAccessory(targetInstanceId, {
        useLuckOre: Boolean(state.useLuckOre),
        useProtectOre: Boolean(state.useProtectOre),
      });
      const updatedSave = saveManager.getData();
      const itAfter = updatedSave.inventory.accessories?.[targetInstanceId];
      if (itAfter) {
        const nextOre = getEnhanceCostAndRate(itAfter).oreReq;
        if (!nextOre.canUseLuckOre || (updatedSave.inventory.enhanceLuckOres || 0) < nextOre.luckOreCost) {
          state.useLuckOre = false;
        }
        if (!nextOre.canUseProtectOre || (updatedSave.inventory.enhanceProtectOres || 0) < nextOre.protectOreCost) {
          state.useProtectOre = false;
        }
      }
      const statsAfter = itAfter ? extractNumericStats(getAccessoryTotalStats(itAfter)) : {};
      const levelAfter = itAfter ? (itAfter.enhanceLevel || 0) : levelBefore;
      const slotsAfter = getMaxEnchantSlots(levelAfter);

      const statsDiff: Record<string, number> = {};
      for (const [k, v] of Object.entries(statsAfter)) {
        const bVal = statsBefore[k] ?? 0;
        const diff = v - bVal;
        if (diff !== 0) {
          statsDiff[k] = diff;
        }
      }

      // เมื่อแสดงหน้าสรุปผลตีบวก ให้ตัดเสียงเพลงตีทั่งออกทันที แล้วเล่นเสียงผลลัพธ์ต่อ
      audioManager.stopSfx({ onlyIds: ['sfx_enhance_hammer'] });

      state.isEnhancing = false;
      state.lastEnhanceResult = {
        result: res,
        statsBefore,
        statsAfter,
        statsDiff,
        unlockedEnchantSlot: slotsAfter > slotsBefore ? slotsAfter : null,
      };

      if (res.success) {
        audioManager.playSfx('sfx_enhance_success');
        showToast(res.message, 'success');
      } else {
        audioManager.playSfx('sfx_enhance_fail');
        showToast(res.message, 'info');
      }

      if (!opts?.isPageMode || !getCurrentAppTabHandler || getCurrentAppTabHandler().startsWith('workshop_')) {
        remount();
      }
    }, 2200);
  };

  rootEl.querySelector('#btn-do-enhance')?.addEventListener('click', triggerEnhance);
  rootEl.querySelector('#btn-continue-enhance')?.addEventListener('click', triggerEnhance);

  // --- AUTO-ENHANCE (+3 / +6 / +9 / +12) ---
  rootEl.querySelectorAll<HTMLButtonElement>('[data-auto-enhance-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.isEnhancing || state.isAutoEnhancing) return;
      const t = Number(btn.dataset.autoEnhanceTarget) as AutoEnhanceTarget;
      if (t !== 3 && t !== 6 && t !== 9 && t !== 12) return;
      audioManager.playSfx('sfx_ui_click');
      state.autoEnhanceTarget = t;
      remountPreservingScroll();
    });
  });

  rootEl.querySelector('#btn-auto-enhance-stop')?.addEventListener('click', () => {
    if (!state.isAutoEnhancing) return;
    const prog = state.autoEnhanceProgress;
    const curLvl = state.currentInstanceId
      ? (saveManager.getData().inventory.accessories?.[state.currentInstanceId]?.enhanceLevel || 0)
      : 0;
    clearPendingAutoEnhanceTimer(state);
    audioManager.playSfx('sfx_ui_click');
    showToast(
      `⏹️ หยุดตีบวกออโต้ที่ +${curLvl}${prog ? ` (ตีไป ${prog.attempts} ครั้ง • ใช้ 🪙 ${prog.goldSpent.toLocaleString()} / 💎 ${prog.stonesSpent})` : ''}`,
      'info'
    );
    remount();
  });

  rootEl.querySelector('#btn-auto-enhance-start')?.addEventListener('click', () => {
    if (!state.currentInstanceId || state.isEnhancing || state.isAutoEnhancing) return;
    const targetBtn = rootEl.querySelector<HTMLButtonElement>('#btn-auto-enhance-start');
    const targetLevel = Number(targetBtn?.dataset.targetLevel || state.autoEnhanceTarget || 3) as AutoEnhanceTarget;
    if (targetLevel !== 3 && targetLevel !== 6 && targetLevel !== 9 && targetLevel !== 12) return;

    const initialSave = saveManager.getData();
    const targetInstanceId = state.currentInstanceId;
    const startItem = initialSave.inventory.accessories?.[targetInstanceId];
    if (!startItem) return;
    const levelBeforeAuto = startItem.enhanceLevel || 0;
    if (levelBeforeAuto >= targetLevel) return;

    const firstCost = getEnhanceCostAndRate(startItem);
    if (initialSave.inventory.gold < firstCost.goldCost || (initialSave.inventory.enhanceStones || 0) < firstCost.stonesCost) {
      audioManager.playSfx('sfx_workshop_error');
      showToast('❌ ทองหรือหินเสริมพลังไม่เพียงพอสำหรับเริ่มตีบวกออโต้', 'error');
      return;
    }

    audioManager.unlockAudioContext();
    const statsBeforeAuto = extractNumericStats(getAccessoryTotalStats(startItem));
    const slotsBeforeAuto = getMaxEnchantSlots(levelBeforeAuto);

    state.autoEnhanceTarget = targetLevel;
    state.isAutoEnhancing = true;
    state.lastEnhanceResult = null;
    state.autoEnhanceProgress = {
      target: targetLevel,
      attempts: 0,
      successes: 0,
      fails: 0,
      goldSpent: 0,
      stonesSpent: 0,
    };

    const finishAutoEnhance = (
      reason: 'reached' | 'insufficient' | 'missing',
      lastRes: EnhanceResult | null
    ) => {
      const prog = state.autoEnhanceProgress;
      clearPendingAutoEnhanceTimer(state);

      const endSave = saveManager.getData();
      const itAfter = endSave.inventory.accessories?.[targetInstanceId];
      const levelAfter = itAfter ? (itAfter.enhanceLevel || 0) : levelBeforeAuto;
      const statsAfter = itAfter ? extractNumericStats(getAccessoryTotalStats(itAfter)) : {};
      const slotsAfter = getMaxEnchantSlots(levelAfter);

      const statsDiff: Record<string, number> = {};
      for (const [k, v] of Object.entries(statsAfter)) {
        const diff = v - (statsBeforeAuto[k] ?? 0);
        if (diff !== 0) statsDiff[k] = diff;
      }

      if (reason === 'reached' && lastRes && prog) {
        state.lastEnhanceResult = {
          result: {
            ...lastRes,
            success: true,
            newLevel: levelAfter,
            message: `⚡ ตีบวกออโต้ถึง +${levelAfter} สำเร็จ! (ตีทั้งหมด ${prog.attempts} ครั้ง • สำเร็จ ${prog.successes} / พลาด ${prog.fails} • ใช้ 🪙 ${prog.goldSpent.toLocaleString()} / 💎 ${prog.stonesSpent})`,
          },
          statsBefore: statsBeforeAuto,
          statsAfter,
          statsDiff,
          unlockedEnchantSlot: slotsAfter > slotsBeforeAuto ? slotsAfter : null,
        };
        audioManager.playSfx('sfx_enhance_success');
        showToast(
          `🎉 ตีบวกออโต้ถึง +${levelAfter} สำเร็จ! (${prog.attempts} ครั้ง • 🪙 ${prog.goldSpent.toLocaleString()} / 💎 ${prog.stonesSpent})`,
          'success'
        );
      } else if (reason === 'insufficient' && prog) {
        audioManager.playSfx('sfx_enhance_fail');
        showToast(
          `⚠️ หยุดตีบวกออโต้ที่ +${levelAfter}: ทรัพยากรไม่เพียงพอ (ตีไป ${prog.attempts} ครั้ง • ใช้ 🪙 ${prog.goldSpent.toLocaleString()} / 💎 ${prog.stonesSpent})`,
          'info'
        );
      }

      if (!opts?.isPageMode || !getCurrentAppTabHandler || getCurrentAppTabHandler().startsWith('workshop_')) {
        remount();
      }
    };

    const runNextAutoStep = () => {
      pendingAutoEnhanceTimer = null;
      if (!state.isAutoEnhancing || state.currentInstanceId !== targetInstanceId) {
        clearPendingAutoEnhanceTimer(state);
        return;
      }
      if (opts?.isPageMode && getCurrentAppTabHandler && !getCurrentAppTabHandler().startsWith('workshop_')) {
        clearPendingAutoEnhanceTimer(state);
        return;
      }

      const curSave = saveManager.getData();
      const curItem = curSave.inventory.accessories?.[targetInstanceId];
      if (!curItem) {
        finishAutoEnhance('missing', null);
        return;
      }

      const curLevel = curItem.enhanceLevel || 0;
      if (curLevel >= targetLevel) {
        finishAutoEnhance('reached', null);
        return;
      }

      const baseStepInfo = getEnhanceCostAndRate(curItem);
      const canUseLuck =
        Boolean(state.useLuckOre) &&
        baseStepInfo.oreReq.canUseLuckOre &&
        (curSave.inventory.enhanceLuckOres || 0) >= baseStepInfo.oreReq.luckOreCost;
      const canUseProtect =
        Boolean(state.useProtectOre) &&
        baseStepInfo.oreReq.canUseProtectOre &&
        (curSave.inventory.enhanceProtectOres || 0) >= baseStepInfo.oreReq.protectOreCost;

      if (state.useLuckOre && !canUseLuck && baseStepInfo.oreReq.canUseLuckOre) {
        state.useLuckOre = false;
      }
      if (state.useProtectOre && !canUseProtect && baseStepInfo.oreReq.canUseProtectOre) {
        state.useProtectOre = false;
      }

      if (
        curSave.inventory.gold < baseStepInfo.goldCost ||
        (curSave.inventory.enhanceStones || 0) < baseStepInfo.stonesCost
      ) {
        finishAutoEnhance('insufficient', null);
        return;
      }

      const res = saveManager.enhanceAccessory(targetInstanceId, {
        useLuckOre: canUseLuck,
        useProtectOre: canUseProtect,
      });

      const prog = state.autoEnhanceProgress;
      if (prog) {
        prog.attempts += 1;
        if (res.success) prog.successes += 1;
        else prog.fails += 1;
        prog.goldSpent += baseStepInfo.goldCost;
        prog.stonesSpent += baseStepInfo.stonesCost;
      }

      audioManager.playSfx('sfx_enhance_hammer', {
        volumeScale: 0.45,
        pitchShift: res.success ? 1.12 : 0.94,
      });

      const afterSave = saveManager.getData();
      const afterItem = afterSave.inventory.accessories?.[targetInstanceId];
      if (!afterItem) {
        finishAutoEnhance('missing', res);
        return;
      }

      const nextOre = getEnhanceCostAndRate(afterItem).oreReq;
      if (!nextOre.canUseLuckOre || (afterSave.inventory.enhanceLuckOres || 0) < nextOre.luckOreCost) {
        state.useLuckOre = false;
      }
      if (!nextOre.canUseProtectOre || (afterSave.inventory.enhanceProtectOres || 0) < nextOre.protectOreCost) {
        state.useProtectOre = false;
      }

      if ((afterItem.enhanceLevel || 0) >= targetLevel) {
        finishAutoEnhance('reached', res);
        return;
      }

      const nextStepCost = getEnhanceCostAndRate(afterItem);
      if (
        nextStepCost.isMaxLevel ||
        afterSave.inventory.gold < nextStepCost.goldCost ||
        (afterSave.inventory.enhanceStones || 0) < nextStepCost.stonesCost
      ) {
        finishAutoEnhance('insufficient', res);
        return;
      }

      remountPreservingScroll();
      pendingAutoEnhanceTimer = setTimeout(runNextAutoStep, 180);
    };

    remountPreservingScroll();
    pendingAutoEnhanceTimer = setTimeout(runNextAutoStep, 120);
  });

  // --- ENCHANT TAB EVENTS ---
  rootEl.querySelector('#btn-do-enchant')?.addEventListener('click', () => {
    if (!state.currentInstanceId) return;
    audioManager.unlockAudioContext();
    const res = saveManager.enchantAccessory(state.currentInstanceId, {
      lockedAffixIds: Array.from(state.lockedAffixIds),
    });
    if (res.success) {
      audioManager.playSfx('sfx_enchant_cast');
      showToast(res.message, 'success');
      const currentIds = new Set(res.newEnchants.map(e => e.id));
      for (const id of Array.from(state.lockedAffixIds)) {
        if (!currentIds.has(id)) state.lockedAffixIds.delete(id);
      }
    } else {
      audioManager.playSfx('sfx_workshop_error');
      showToast(res.error || res.message, 'info');
    }
    remountPreservingScroll();
  });

  rootEl.querySelectorAll('.btn-workshop-tribe-guide').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_modal');
      openTribeGuideModal(true);
    });
  });

  rootEl.querySelectorAll('.btn-toggle-affix-lock').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audioManager.unlockAudioContext();
      const affId = (btn as HTMLElement).dataset.affixId;
      if (!affId || !state.currentInstanceId) return;
      const save = saveManager.getData();
      const it = save.inventory.accessories?.[state.currentInstanceId];
      if (!it) return;

      if (state.lockedAffixIds.has(affId)) {
        state.lockedAffixIds.delete(affId);
        audioManager.playSfx('sfx_ui_click');
      } else {
        const maxSlots = getMaxEnchantSlots(it.enhanceLevel || 0);
        if (state.lockedAffixIds.size >= maxSlots - 1 && (it.enchants?.length || 0) >= maxSlots) {
          audioManager.playSfx('sfx_workshop_error');
          showToast('ต้องเหลืออย่างน้อย 1 ช่องเพื่อทำการสุ่มใหม่', 'info');
          return;
        }
        state.lockedAffixIds.add(affId);
        audioManager.playSfx('sfx_ui_click');
      }
      remountPreservingScroll();
    });
  });

  // Unlock action (in salvage warning box)
  rootEl.querySelector('#btn-workshop-unlock')?.addEventListener('click', () => {
    if (!state.currentInstanceId) return;
    const save = saveManager.getData();
    const it = save.inventory.accessories?.[state.currentInstanceId];
    if (it) {
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      it.isLocked = false;
      saveManager.save();
      showToast('🔓 ปลดล็อกไอเทมเรียบร้อยแล้ว', 'info');
      remountPreservingScroll();
    }
  });

  // Salvage action (ตรวจสอบว่าไม่ได้ติดตั้งกับสัตว์เลี้ยง + เปิดหน้าต่างยืนยันพร้อมแสดงไอคอนก่อนย่อย)
  rootEl.querySelector('#btn-do-salvage')?.addEventListener('click', () => {
    if (!state.currentInstanceId) return;
    audioManager.unlockAudioContext();
    const currentSave = saveManager.getData();
    const targetItem = currentSave.inventory.accessories?.[state.currentInstanceId];
    if (!targetItem) return;

    const ownerName = buildAccessoryOwnerMap(currentSave).get(targetItem.instanceId);
    if (ownerName) {
      audioManager.playSfx('sfx_workshop_error');
      showToast(`ไม่สามารถย่อยสลายได้ เนื่องจากอุปกรณ์นี้กำลังติดตั้งอยู่กับ ${ownerName} กรุณาถอดออกก่อน`, 'error');
      return;
    }

    if (targetItem.isLocked) {
      audioManager.playSfx('sfx_workshop_error');
      showToast('ไอเทมถูกล็อกไว้ 🔒 กรุณาปลดล็อกก่อนย่อยสลาย', 'error');
      return;
    }

    audioManager.playSfx('sfx_ui_click');
    const targetId = targetItem.instanceId;
    openSalvageConfirmModal(targetItem, () => {
      const res = saveManager.salvageAccessory(targetId);
      if (res.success) {
        audioManager.playSfx('sfx_salvage_dismantle');
        showToast(res.message, 'success');
        state.currentInstanceId = null;
        state.lockedAffixIds.clear();
        if (opts?.isPageMode) {
          workshopPageState.isActionModalOpen = false;
        }
        remountPreservingScroll();
      } else {
        audioManager.playSfx('sfx_workshop_error');
        showToast(res.error || res.message, 'error');
      }
    });
  });

  // --- ENHANCE TRANSFER TAB EVENTS ---
  if (state.activeTab === 'transfer') {
    const cleanupBeforeShop = () => {
      state.lastEnhanceResult = null;
      if (opts?.isPageMode) workshopPageState.isActionModalOpen = false;
    };

    rootEl.querySelector('#btn-header-transfer-stone-shop')?.addEventListener('click', () => {
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      const owned = saveManager.getData().inventory.enhanceTransferStones || 0;
      openEnhanceOreShopPromptModal('transfer', owned, Math.max(1, owned + 1), cleanupBeforeShop);
    });

    rootEl.querySelector('#btn-transfer-goto-enhance')?.addEventListener('click', () => {
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      switchTab('enhance', false);
    });

    rootEl.querySelectorAll<HTMLButtonElement>('[data-transfer-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.transferMode as 'source' | 'target';
        if (mode === 'target' && !state.transferSourceId) return;
        audioManager.unlockAudioContext();
        audioManager.playSfx('sfx_ui_click');
        state.transferPickMode = mode;
        state.savedItemGridScrollTop = 0;
        remountPreservingScroll();
      });
    });

    rootEl.querySelectorAll<HTMLElement>('[data-transfer-focus-mode]').forEach((card) => {
      card.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('[data-transfer-clear], #btn-transfer-unlock-source')) return;
        const mode = card.dataset.transferFocusMode as 'source' | 'target';
        if (mode === 'target' && !state.transferSourceId) return;
        if (state.transferPickMode !== mode) {
          audioManager.unlockAudioContext();
          audioManager.playSfx('sfx_ui_click');
          state.transferPickMode = mode;
          state.savedItemGridScrollTop = 0;
          remountPreservingScroll();
        }
      });
    });

    rootEl.querySelectorAll<HTMLButtonElement>('[data-transfer-clear]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const role = btn.dataset.transferClear as 'source' | 'target';
        audioManager.unlockAudioContext();
        audioManager.playSfx('sfx_ui_click');
        if (role === 'source') {
          state.transferSourceId = null;
          state.transferTargetId = null;
          state.transferPickMode = 'source';
        } else {
          state.transferTargetId = null;
          state.transferPickMode = 'target';
        }
        remountPreservingScroll();
      });
    });

    rootEl.querySelector('#btn-transfer-unlock-source')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!state.transferSourceId) return;
      const save = saveManager.getData();
      const src = save.inventory.accessories?.[state.transferSourceId];
      if (!src) return;
      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      src.isLocked = false;
      saveManager.save();
      showToast(`🔓 ปลดล็อก ${src.name} เรียบร้อยแล้ว`, 'info');
      remountPreservingScroll();
    });

    rootEl.querySelectorAll<HTMLButtonElement>('.btn-select-transfer-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.transferItemId;
        if (!id) return;
        const save = saveManager.getData();
        const picked = save.inventory.accessories?.[id];
        if (!picked) return;
        audioManager.unlockAudioContext();
        audioManager.playSfx('sfx_ui_click');

        if (state.transferPickMode === 'target' && state.transferSourceId) {
          const src = save.inventory.accessories?.[state.transferSourceId];
          const srcLv = src?.enhanceLevel || 0;
          const pickedLv = picked.enhanceLevel || 0;
          const srcHasEnchants = (src?.enchants?.length || 0) > 0;
          if (
            src &&
            picked.slotType === src.slotType &&
            picked.instanceId !== src.instanceId &&
            (pickedLv < srcLv || (pickedLv === srcLv && srcHasEnchants))
          ) {
            state.transferTargetId = id;
          }
        } else {
          state.transferSourceId = id;
          // หากปลายทางเดิมคนละชนิดหรือรับโอนย้ายไม่ได้ ให้ล้างปลายทางออกแล้วพาไปเลือกปลายทางทันที
          const curTarget = state.transferTargetId ? save.inventory.accessories?.[state.transferTargetId] : null;
          const pickedLv = picked.enhanceLevel || 0;
          const pickedHasEnchants = (picked.enchants?.length || 0) > 0;
          const curTargetLv = curTarget?.enhanceLevel || 0;
          if (
            !curTarget ||
            curTarget.instanceId === id ||
            curTarget.slotType !== picked.slotType ||
            curTargetLv > pickedLv ||
            (curTargetLv === pickedLv && !pickedHasEnchants)
          ) {
            state.transferTargetId = null;
          }
          state.transferPickMode = 'target';
          state.savedItemGridScrollTop = 0;
        }
        remountPreservingScroll();
      });
    });

    rootEl.querySelector('#btn-transfer-stone-cost')?.addEventListener('click', () => {
      if (!state.transferSourceId || !state.transferTargetId) return;
      const save = saveManager.getData();
      const src = save.inventory.accessories?.[state.transferSourceId];
      const tgt = save.inventory.accessories?.[state.transferTargetId];
      if (!src || !tgt) return;
      const preview = getEnhanceTransferPreview(src, tgt);
      const owned = save.inventory.enhanceTransferStones || 0;
      if (owned < preview.cost.transferStones) {
        audioManager.unlockAudioContext();
        audioManager.playSfx('sfx_ui_click');
        openEnhanceOreShopPromptModal('transfer', owned, preview.cost.transferStones, cleanupBeforeShop);
      }
    });

    rootEl.querySelector('#btn-do-enhance-transfer')?.addEventListener('click', () => {
      if (!state.transferSourceId || !state.transferTargetId) return;
      const save = saveManager.getData();
      const src = save.inventory.accessories?.[state.transferSourceId];
      const tgt = save.inventory.accessories?.[state.transferTargetId];
      if (!src || !tgt) return;

      const preview = getEnhanceTransferPreview(src, tgt);
      if (!preview.canTransfer) {
        audioManager.playSfx('sfx_workshop_error');
        showToast(preview.reason || 'ไม่สามารถโอนย้ายระดับตีบวกได้', 'error');
        return;
      }

      const ownedStones = save.inventory.enhanceTransferStones || 0;
      if (ownedStones < preview.cost.transferStones) {
        audioManager.unlockAudioContext();
        audioManager.playSfx('sfx_ui_click');
        openEnhanceOreShopPromptModal('transfer', ownedStones, preview.cost.transferStones, cleanupBeforeShop);
        return;
      }

      if (save.inventory.gold < preview.cost.goldCost) {
        audioManager.playSfx('sfx_workshop_error');
        showToast(`เหรียญทองไม่เพียงพอ (ต้องการ ${preview.cost.goldCost.toLocaleString()} Gold)`, 'error');
        return;
      }

      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');
      openEnhanceTransferConfirmModal(src, tgt, () => {
        const res = transferAccessoryEnhance(src.instanceId, tgt.instanceId, save);
        if (res.success) {
          saveManager.save();
          audioManager.playSfx('sfx_enhance_success');
          showToast(res.message, 'gold');
          // หลังโอนเสร็จ ให้เลือกอุปกรณ์ปลายทางเป็น currentInstanceId และล้างช่องเลือกเพื่อป้องกันกดซ้ำ
          state.currentInstanceId = tgt.instanceId;
          state.transferSourceId = null;
          state.transferTargetId = null;
          state.transferPickMode = 'source';
          remountPreservingScroll();
        } else {
          audioManager.playSfx('sfx_workshop_error');
          showToast(res.error || res.message, 'error');
        }
      });
    });
  }

  // 🪄 Bind Conductor's Wand workshop actions (craft / upgrade / equip / auto-cast / material navigation)
  if (state.activeTab === 'wand') {
    bindWandWorkshopEvents(rootEl, remountPreservingScroll, (targetTab) => {
      if (targetTab.startsWith('workshop_') && opts?.onNavigateTab) {
        const wsMap: Record<string, WorkshopTab> = {
          workshop_craft: 'craft',
          workshop_enhance: 'enhance',
          workshop_transfer: 'transfer',
          workshop_enchant: 'enchant',
          workshop_salvage: 'salvage',
          workshop_wand: 'wand',
        };
        const mapped = wsMap[targetTab];
        if (mapped) {
          opts.onNavigateTab(mapped);
          return;
        }
      }
      if (opts?.onReturnBack) {
        opts.onReturnBack(targetTab);
      }
    });
  }
}

/**
 * ผูกเหตุการณ์สำหรับหน้าต่างเวิร์กช็อปที่ฝังอยู่ในพื้นที่ Content ด้านขวาของ Menu Sidebar
 */
export function bindWorkshopPageEvents(
  container: HTMLElement,
  onFullRerender: () => void,
  onNavigateTab: (tab: WorkshopTab) => void,
  onReturnBack?: (returnTab: string) => void
): void {
  const rootEl = container.querySelector('#ws-page-root') as HTMLElement | null;
  if (!rootEl) return;

  bindWorkshopInteractiveEvents(rootEl, workshopPageState, onFullRerender, {
    isPageMode: true,
    onNavigateTab,
    onReturnBack,
  });
}

/**
 * เปิดหน้าต่าง Workshop (ส่งต่อเข้าหน้าหลักผ่าน Menu Sidebar หากลงทะเบียน Router ไว้ หรือเปิด Modal เป็น Fallback)
 */
export function openWorkshopModal(
  container: HTMLElement,
  instanceId?: string | null,
  onRefresh: () => void = () => {},
  initialTab: WorkshopTab = instanceId ? 'enhance' : 'craft',
  initialRecipeId?: string
) {
  // หากเปิดใช้งานในโหมด Menu Sidebar ให้สลับไปหน้าเมนูย่อยใน Content ด้านขวาแทนป๊อปอัพ
  if (globalWorkshopRouteHandler) {
    if (workshopPageState.isEnhancing) return;
    const currentAppTab = getCurrentAppTabHandler ? getCurrentAppTabHandler() : '';
    if (currentAppTab && !currentAppTab.startsWith('workshop_')) {
      workshopPageState.returnTab = currentAppTab;
    }
    workshopPageState.activeTab = initialTab;
    if (instanceId !== undefined) {
      workshopPageState.currentInstanceId = instanceId || null;
    }
    if (initialRecipeId && CRAFTING_RECIPES[initialRecipeId]) {
      workshopPageState.selectedRecipeId = initialRecipeId;
    }
    workshopPageState.lastCraftResult = null;
    workshopPageState.lastEnhanceResult = null;
    workshopPageState.lockedAffixIds.clear();
    workshopPageState.isActionModalOpen = Boolean(instanceId || initialRecipeId);
    if (initialTab !== 'craft' && instanceId) {
      ensureSelectedAccessory(workshopPageState, saveManager.getData());
    }
    globalWorkshopRouteHandler(initialTab);
    return;
  }

  // Fallback Modal สำหรับสภาพแวดล้อมที่ไม่ได้ลงทะเบียน Sidebar Router
  const root = document.getElementById('workshop-modal-root') || (typeof document !== 'undefined' ? document.body : container);

  const state: WorkshopModalState = {
    currentInstanceId: instanceId || null,
    activeTab: initialTab,
    selectedRecipeId: initialRecipeId && CRAFTING_RECIPES[initialRecipeId] ? initialRecipeId : 'recipe_bracelet_b',
    slotFilter: 'all',
    rarityFilter: 'all',
    useGemUpgrade: false,
    lastCraftResult: null,
    lockedAffixIds: new Set<string>(),
    isEnhancing: false,
    lastEnhanceResult: null,
  };

  function mountModal() {
    const existing = document.getElementById('workshop-backdrop') || root.querySelector('#workshop-backdrop');
    if (existing) existing.remove();

    const save = saveManager.getData();
    const temp = document.createElement('div');
    temp.innerHTML = renderWorkshopModalHtml(state, save);
    const modalEl = temp.firstElementChild as HTMLElement;
    if (!modalEl) return;
    root.appendChild(modalEl);

    bindEvents(modalEl);
  }

  function bindEvents(modalEl: HTMLElement) {
    const closeModal = () => {
      if (state.isEnhancing) return;
      const existing = document.getElementById('workshop-backdrop') || root.querySelector('#workshop-backdrop') || modalEl;
      if (existing) existing.remove();
      if (typeof onRefresh === 'function') {
        onRefresh();
      }
    };

    modalEl.querySelector('#btn-close-workshop')?.addEventListener('click', closeModal);
    modalEl.querySelector('#btn-cancel-workshop')?.addEventListener('click', closeModal);

    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal();
    });

    modalEl.querySelectorAll('.ws-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.isEnhancing) return;
        const tab = (btn as HTMLElement).dataset.tab as WorkshopTab;
        if (tab && tab !== state.activeTab) {
          state.activeTab = tab;
          state.lastCraftResult = null;
          state.lastEnhanceResult = null;
          mountModal();
        }
      });
    });

    bindWorkshopInteractiveEvents(modalEl, state, mountModal);
  }

  mountModal();
}
