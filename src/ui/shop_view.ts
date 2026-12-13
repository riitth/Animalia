/**
 * Shop View UI Component (ร้านค้า 4 แท็บ: ร้านเสบียง, ร้านพรีเมียม, ตลาดมืด, ชุดคุ้มค่า)
 */

import { saveManager } from '../engine/save_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import {
  shopManager,
  type ShopTabId,
  type ShopCatalogItem,
  type ShopSelectableOption,
} from '../engine/shop_manager';
import { getSkillIconUrl } from './skill_board_view';
import { showToast } from './toast';

interface SkillGroupMeta {
  key: string;
  filterKey: string;
  name: string;
  icon: string;
  color: string;
}

const SKILL_BOOK_GROUP_ORDER: readonly SkillGroupMeta[] = [
  { key: 'fire', filterKey: 'fire', name: 'ธาตุไฟ', icon: '🔥', color: '#e53935' },
  { key: 'water', filterKey: 'water', name: 'ธาตุน้ำ', icon: '💧', color: '#1e88e5' },
  { key: 'wind', filterKey: 'wind', name: 'ธาตุลม', icon: '🌪️', color: '#26a69a' },
  { key: 'earth', filterKey: 'earth', name: 'ธาตุดิน', icon: '🪨', color: '#8d6e63' },
  { key: 'lightning', filterKey: 'lightning', name: 'ธาตุสายฟ้า', icon: '⚡', color: '#d97706' },
  { key: 'ice', filterKey: 'ice', name: 'ธาตุน้ำแข็ง', icon: '❄️', color: '#0288d1' },
  { key: 'plant', filterKey: 'plant', name: 'ธาตุพืช', icon: '🌿', color: '#43a047' },
  { key: 'poison', filterKey: 'poison', name: 'ธาตุพิษ', icon: '☠️', color: '#8e24aa' },
  { key: 'dark', filterKey: 'dark', name: 'ธาตุมืด', icon: '🌑', color: '#5e35b1' },
  { key: 'light', filterKey: 'light', name: 'ธาตุแสง', icon: '☀️', color: '#d97706' },
  { key: 'psychic', filterKey: 'psychic', name: 'ธาตุพลังจิต', icon: '🔮', color: '#ab47bc' },
  { key: 'metal', filterKey: 'metal', name: 'ธาตุเหล็ก', icon: '⚙️', color: '#546e7a' },
  { key: 'martial', filterKey: 'neutral', name: 'สายกระบวนท่า (ไร้ธาตุ)', icon: '🥋', color: '#d97706' },
  { key: 'medical', filterKey: 'neutral', name: 'สายพยาบาล (ไร้ธาตุ)', icon: '💚', color: '#2e7d32' },
  { key: 'trick', filterKey: 'neutral', name: 'สายเล่ห์กล (ไร้ธาตุ)', icon: '🎭', color: '#6d28d9' },
  { key: 'catalyst', filterKey: 'neutral', name: 'สายเร่งประจุ (ไร้ธาตุ)', icon: '🔋', color: '#0284c7' },
  { key: 'secret', filterKey: 'neutral', name: 'สายวิชาลับ (ไร้ธาตุ)', icon: '📜', color: '#4338ca' },
  { key: 'defense', filterKey: 'neutral', name: 'สายป้องกัน (ไร้ธาตุ)', icon: '🛡️', color: '#475569' },
];

const SKILL_BOOK_FILTER_PILLS: ReadonlyArray<{ key: string; label: string; icon: string }> = [
  { key: 'all', label: 'ทั้งหมด', icon: '📚' },
  { key: 'fire', label: 'ไฟ', icon: '🔥' },
  { key: 'water', label: 'น้ำ', icon: '💧' },
  { key: 'wind', label: 'ลม', icon: '🌪️' },
  { key: 'earth', label: 'ดิน', icon: '🪨' },
  { key: 'lightning', label: 'สายฟ้า', icon: '⚡' },
  { key: 'ice', label: 'น้ำแข็ง', icon: '❄️' },
  { key: 'plant', label: 'พืช', icon: '🌿' },
  { key: 'poison', label: 'พิษ', icon: '☠️' },
  { key: 'dark', label: 'มืด', icon: '🌑' },
  { key: 'light', label: 'แสง', icon: '☀️' },
  { key: 'psychic', label: 'พลังจิต', icon: '🔮' },
  { key: 'metal', label: 'เหล็ก', icon: '⚙️' },
  { key: 'neutral', label: 'ไร้ธาตุ', icon: '⚪' },
];

export function groupSkillBookOptionsByElement(
  opts: ShopSelectableOption[],
  elementFilter = 'all',
  searchQuery = ''
): Array<{ meta: SkillGroupMeta; items: ShopSelectableOption[] }> {
  const q = searchQuery.trim().toLowerCase();
  const metaMap = new Map(SKILL_BOOK_GROUP_ORDER.map((m) => [m.key, m]));
  const buckets = new Map<string, ShopSelectableOption[]>();

  for (const opt of opts) {
    const groupKey = opt.element === 'neutral' ? (opt.branch || 'martial') : (opt.element || 'fire');
    const meta = metaMap.get(groupKey);
    const filterKey = meta?.filterKey || (opt.element === 'neutral' ? 'neutral' : groupKey);
    if (elementFilter !== 'all' && filterKey !== elementFilter) continue;
    if (q) {
      const hay = `${opt.skillName || opt.label} ${opt.id} ${opt.tier || ''} ${meta?.name || ''} ${opt.description || ''}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }
    if (!buckets.has(groupKey)) buckets.set(groupKey, []);
    buckets.get(groupKey)!.push(opt);
  }

  const result: Array<{ meta: SkillGroupMeta; items: ShopSelectableOption[] }> = [];
  for (const meta of SKILL_BOOK_GROUP_ORDER) {
    const items = buckets.get(meta.key);
    if (items && items.length > 0) {
      result.push({ meta, items });
    }
  }
  return result;
}

let activeShopTab: ShopTabId = 'supply';
let showHistoryModal = false;
let pendingHighlightCatalogId: string | null = null;

/** สลับแท็บร้านค้าและเลื่อนโฟกัสไปยังการ์ดสินค้าที่ต้องการ (ใช้เมื่อนำทางมาจากหน้าวิจัย) */
export function focusShopTabAndItem(tab: ShopTabId, highlightCatalogId?: string): void {
  activeShopTab = tab;
  showHistoryModal = false;
  pendingModal = null;
  pendingHighlightCatalogId = highlightCatalogId || null;
}

interface PendingPurchaseModal {
  mode: 'confirm' | 'choose';
  kind: 'catalog' | 'black_market';
  itemId?: string;
  slotIndex?: number;
  title: string;
  description: string;
  currency: 'gold' | 'crystals';
  price: number;
  selectableKind?: ShopCatalogItem['selectableKind'];
  selectedChoiceId?: string;
  searchQuery?: string;
  selectedElementFilter?: string;
}

let pendingModal: PendingPurchaseModal | null = null;

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderCurrencyBadge(currency: 'gold' | 'crystals', amount: number, originalAmount?: number): string {
  const iconHtml =
    currency === 'gold'
      ? renderResourceIconHtml('gold', '🪙', 'shop-cur-icon')
      : renderResourceIconHtml('crystals', '💎', 'shop-cur-icon');
  const strikeHtml =
    originalAmount && originalAmount > amount
      ? `<span class="shop-price-strike">${originalAmount.toLocaleString()}</span>`
      : '';
  return `<span class="shop-price-pill ${currency}">${iconHtml}${strikeHtml}<span>${amount.toLocaleString()}</span></span>`;
}

function renderCatalogCardHtml(item: ShopCatalogItem, rank: number, now: Date): string {
  const inv = saveManager.getData().inventory;
  const isLocked = rank < item.minShopRank;
  const maxLimit = shopManager.getEffectiveLimit(item);
  const remaining = shopManager.getRemainingCount(item, now);
  const isSoldOut = remaining <= 0;
  const hasMoney = item.currency === 'gold' ? inv.gold >= item.price : inv.crystals >= item.price;
  const disabled = isLocked || isSoldOut || !hasMoney;

  const periodLabel =
    item.limitPeriod === 'daily'
      ? 'วันนี้'
      : item.limitPeriod === 'weekly'
      ? 'สัปดาห์นี้'
      : item.limitPeriod === 'once'
      ? 'จำกัด 1 ครั้ง'
      : 'ช่องคลัง';

  const stockText = isLocked
    ? `🔒 ต้อง Rank ${item.minShopRank}`
    : isSoldOut
    ? item.limitPeriod === 'storage_cap'
      ? 'คลังเต็มเพดานแล้ว'
      : 'หมดรอบนี้แล้ว'
    : `เหลือ ${remaining}/${maxLimit} (${periodLabel})`;

  const iconHtml = renderResourceIconHtml(item.resourceIconId, item.icon, 'shop-item-img');

  return `
    <div class="shop-card${isSoldOut ? ' is-sold-out' : ''}${isLocked ? ' is-locked' : ''}" data-shop-item-card="${item.id}">
      ${item.badge ? `<span class="shop-card-badge">${escapeHtml(item.badge)}</span>` : ''}
      <div class="shop-card-top">
        <div class="shop-card-icon">${iconHtml}</div>
        <div class="shop-card-meta">
          <div class="shop-card-name">${escapeHtml(item.name)}</div>
          <div class="shop-card-desc">${escapeHtml(item.description)}</div>
        </div>
      </div>
      <div class="shop-card-footer">
        <span class="shop-stock-pill${isSoldOut ? ' sold' : ''}${isLocked ? ' locked' : ''}">${stockText}</span>
        <button
          type="button"
          class="shop-buy-btn ${item.currency}${disabled ? ' is-disabled' : ''}"
          data-shop-buy-catalog="${item.id}"
          ${disabled ? 'disabled' : ''}
        >
          ${isLocked ? `🔒 Rank ${item.minShopRank}` : isSoldOut ? 'หมดแล้ว' : renderCurrencyBadge(item.currency, item.price)}
        </button>
      </div>
    </div>
  `;
}

function renderBlackMarketTabHtml(now: Date): string {
  const bm = shopManager.getBlackMarketState(now);
  const inv = saveManager.getData().inventory;

  if (!bm.isUnlocked) {
    return `
      <div class="shop-locked-panel">
        <div class="shop-locked-icon">🎲🔒</div>
        <h3>ตลาดมืดยังไม่เปิดให้บริการ</h3>
        <p>พิชิตเนื้อเรื่อง <strong>บทที่ 3 (ด่าน 3-10)</strong> เพื่ออัปเกรดร้านค้าเป็น <strong>Rank 2</strong> และปลดล็อกตลาดมืดลดราคา 20–40%</p>
      </div>
    `;
  }

  const canRefresh = bm.nextRefreshCost !== null && inv.crystals >= bm.nextRefreshCost;
  const refreshBtnText =
    bm.nextRefreshCost !== null
      ? `🔄 รีเฟรชตลาดมืด (${renderCurrencyBadge('crystals', bm.nextRefreshCost)})`
      : '🔄 รีเฟรชครบ 4/4 ครั้งวันนี้แล้ว';

  const cardsHtml = bm.slots
    .map((slot) => {
      const hasMoney = slot.currency === 'gold' ? inv.gold >= slot.price : inv.crystals >= slot.price;
      const disabled = slot.sold || !hasMoney;
      const iconHtml = renderResourceIconHtml(slot.resourceIconId, slot.icon, 'shop-item-img');
      return `
        <div class="shop-card shop-card-bm${slot.sold ? ' is-sold-out' : ''}">
          <span class="shop-card-badge discount">ลด ${slot.discountPct}%</span>
          <div class="shop-card-top">
            <div class="shop-card-icon">${iconHtml}</div>
            <div class="shop-card-meta">
              <div class="shop-card-name">${escapeHtml(slot.itemName)}</div>
              <div class="shop-card-desc">${escapeHtml(slot.description)}</div>
            </div>
          </div>
          <div class="shop-card-footer">
            <span class="shop-stock-pill${slot.sold ? ' sold' : ''}">${slot.sold ? 'ซื้อแล้ว (1/1)' : 'เหลือ 1/1 ชิ้น'}</span>
            <button
              type="button"
              class="shop-buy-btn ${slot.currency}${disabled ? ' is-disabled' : ''}"
              data-shop-buy-bm="${slot.slotIndex}"
              ${disabled ? 'disabled' : ''}
            >
              ${slot.sold ? 'ซื้อแล้ว' : renderCurrencyBadge(slot.currency, slot.price, slot.originalPrice)}
            </button>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="shop-bm-bar">
      <div class="shop-bm-info">
        <span>🎲 สินค้าสุ่มลดราคา 20–40% เปลี่ยนใหม่อัตโนมัติทุกวัน 04:00 น.</span>
        <span class="shop-bm-quota">รีเฟรชด้วยคริสตัลวันนี้: <strong>${bm.manualRefreshesUsed}/${bm.maxManualRefreshes}</strong></span>
      </div>
      <button
        type="button"
        class="shop-refresh-btn${!canRefresh ? ' is-disabled' : ''}"
        data-shop-bm-refresh
        ${!canRefresh ? 'disabled' : ''}
      >
        ${refreshBtnText}
      </button>
    </div>
    <div class="shop-grid">${cardsHtml}</div>
  `;
}

function renderPendingModalHtml(): string {
  if (!pendingModal) return '';
  const inv = saveManager.getData().inventory;
  const walletAfter =
    pendingModal.currency === 'gold'
      ? inv.gold - pendingModal.price
      : inv.crystals - pendingModal.price;

  if (pendingModal.mode === 'choose' && pendingModal.selectableKind) {
    const allOpts = shopManager.getSelectableOptions(pendingModal.selectableKind);
    const q = (pendingModal.searchQuery || '').trim().toLowerCase();
    const isSkillBook = pendingModal.selectableKind === 'skill_book';

    if (isSkillBook) {
      const saveData = saveManager.getData();
      const unlockedSet = new Set<string>(saveData.unlockedSkills || []);
      const skillLevels = saveData.skillLevels || {};
      const elemFilter = pendingModal.selectedElementFilter || 'all';
      const grouped = groupSkillBookOptionsByElement(allOpts, elemFilter, pendingModal.searchQuery || '');
      const totalMatched = grouped.reduce((sum, g) => sum + g.items.length, 0);
      const selectedOpt = allOpts.find((o) => o.id === pendingModal?.selectedChoiceId);
      const selectedOwned = selectedOpt ? (inv.skillBooks?.[selectedOpt.id] || 0) : 0;
      const selectedMeta = selectedOpt
        ? SKILL_BOOK_GROUP_ORDER.find(
            (m) => m.key === (selectedOpt.element === 'neutral' ? (selectedOpt.branch || 'martial') : (selectedOpt.element || 'fire'))
          )
        : undefined;
      const selectedIconUrl = selectedOpt ? getSkillIconUrl(selectedOpt.id) : '';

      const filterBarHtml = SKILL_BOOK_FILTER_PILLS.map(
        (pill) => `
          <button
            type="button"
            class="shop-elem-pill${elemFilter === pill.key ? ' is-active' : ''}"
            data-shop-elem-filter="${pill.key}"
          >
            <span>${pill.icon}</span>
            <span>${pill.label}</span>
          </button>
        `
      ).join('');

      const groupsHtml =
        grouped.length > 0
          ? grouped
              .map(({ meta, items }) => {
                const cardsHtml = items
                  .map((opt) => {
                    const selected = pendingModal?.selectedChoiceId === opt.id;
                    const ownedBooks = inv.skillBooks?.[opt.id] || 0;
                    const isUnlocked = unlockedSet.has(opt.id);
                    const skillLv = isUnlocked ? (skillLevels[opt.id] || 1) : 0;
                    const skillIconUrl = getSkillIconUrl(opt.id);
                    const iconInner = skillIconUrl
                      ? `<img src="${skillIconUrl}" alt="" class="shop-skill-icon-img" loading="lazy" decoding="async" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'" /><span class="shop-skill-icon-fallback" style="display:none">${meta.icon}</span>`
                      : `<span class="shop-skill-icon-fallback">${meta.icon}</span>`;
                    const tierText = opt.tier || 'S';
                    const tierCls = tierText.toLowerCase();
                    const descText = opt.description || '';
                    const cardTitle = `${opt.skillName || opt.label} (${tierText})${opt.spCost ? ` • ${opt.spCost} SP` : ''}${descText ? ` — ${descText}` : ''}`;
                    return `
                      <button
                        type="button"
                        class="shop-skill-choice-card${selected ? ' is-selected' : ''}"
                        data-shop-pick-choice="${opt.id}"
                        title="${escapeHtml(cardTitle)}"
                      >
                        <span class="shop-skill-icon-box" style="border-color:${meta.color}44;">
                          ${iconInner}
                        </span>
                        <span class="shop-skill-choice-body">
                          <span class="shop-skill-choice-top">
                            <span class="shop-skill-choice-name">${escapeHtml(opt.skillName || opt.label)}</span>
                            <span class="shop-skill-tier-pill tier-${tierCls}">${tierText}</span>
                            ${selected ? '<span class="shop-choice-check">✓</span>' : ''}
                          </span>
                          <span class="shop-skill-choice-meta">
                            <span class="shop-skill-lv-pill${isUnlocked ? ' is-unlocked' : ' is-locked'}">${isUnlocked ? `Lv.${skillLv}` : 'ยังไม่ปลด'}</span>
                            <span class="shop-skill-owned-count${ownedBooks > 0 ? ' has-books' : ''}">มี ${ownedBooks} เล่ม</span>
                            ${opt.spCost ? `<span class="shop-skill-sp-pill">${opt.spCost} SP</span>` : ''}
                          </span>
                          ${descText ? `<span class="shop-skill-choice-desc">${escapeHtml(descText)}</span>` : ''}
                        </span>
                      </button>
                    `;
                  })
                  .join('');

                return `
                  <section class="shop-skill-group">
                    <div class="shop-skill-group-header" style="border-left-color:${meta.color};">
                      <span class="shop-skill-group-title">${meta.icon} ${escapeHtml(meta.name)}</span>
                      <span class="shop-skill-group-count">${items.length} ท่า</span>
                    </div>
                    <div class="shop-skill-group-grid">${cardsHtml}</div>
                  </section>
                `;
              })
              .join('')
          : `<div class="shop-skill-empty">ไม่พบคัมภีร์สกิลที่ตรงกับคำค้นหา</div>`;

      const selectedPreviewHtml = selectedOpt
        ? `
          <span class="shop-skill-preview-icon">
            ${
              selectedIconUrl
                ? `<img src="${selectedIconUrl}" alt="" class="shop-skill-preview-img" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'" /><span style="display:none">${selectedMeta?.icon || '📘'}</span>`
                : `<span>${selectedMeta?.icon || '📘'}</span>`
            }
          </span>
          <span class="shop-skill-preview-text">
            <span class="shop-skill-preview-head">
              <strong>${escapeHtml(selectedOpt.skillName || selectedOpt.label)}</strong>
              <span class="shop-skill-tier-pill tier-${(selectedOpt.tier || 'S').toLowerCase()}">${selectedOpt.tier || 'S'}</span>
              <span class="shop-skill-preview-owned">มี ${selectedOwned} เล่ม</span>
            </span>
            ${
              selectedOpt.description
                ? `<span class="shop-skill-preview-desc" title="${escapeHtml(selectedOpt.description)}">${escapeHtml(selectedOpt.description)}</span>`
                : ''
            }
          </span>
        `
        : `<span class="shop-skill-preview-empty">กรุณาเลือกคัมภีร์สกิลที่ต้องการ</span>`;

      return `
        <div class="shop-modal-backdrop" data-shop-modal-close>
          <div class="shop-modal-card is-skill-book-modal" onclick="event.stopPropagation()">
            <div class="shop-modal-header shop-skill-topbar">
              <div class="shop-skill-title-wrap">
                <h3>${escapeHtml(pendingModal.title)}</h3>
                <span class="shop-skill-total-pill">${totalMatched} ท่า</span>
                <span class="shop-modal-sub-inline">${escapeHtml(pendingModal.description)}</span>
              </div>
              <div class="shop-skill-topbar-right">
                <input
                  type="text"
                  class="shop-choice-search"
                  data-shop-choice-search
                  placeholder="🔍 ค้นหาชื่อสกิล ธาตุ ระดับ หรือเอฟเฟกต์..."
                  value="${escapeHtml(pendingModal.searchQuery || '')}"
                />
                <button type="button" class="shop-modal-x" data-shop-modal-close aria-label="ปิด">✕</button>
              </div>
            </div>
            <div class="shop-elem-filter-bar">${filterBarHtml}</div>
            <div class="shop-skill-groups-scroll">${groupsHtml}</div>
            <div class="shop-modal-footer shop-skill-footer">
              <div class="shop-skill-selected-preview">${selectedPreviewHtml}</div>
              <div class="shop-modal-footer-btns">
                <button type="button" class="shop-btn-cancel" data-shop-modal-close>ยกเลิก</button>
                <button
                  type="button"
                  class="shop-btn-confirm"
                  data-shop-modal-confirm
                  ${!pendingModal.selectedChoiceId ? 'disabled' : ''}
                >
                  ยืนยันซื้อ ${renderCurrencyBadge(pendingModal.currency, pendingModal.price)}
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const filtered = q ? allOpts.filter((o) => o.label.toLowerCase().includes(q)) : allOpts;
    return `
      <div class="shop-modal-backdrop" data-shop-modal-close>
        <div class="shop-modal-card" onclick="event.stopPropagation()">
          <div class="shop-modal-header">
            <h3>${escapeHtml(pendingModal.title)}</h3>
            <button type="button" class="shop-modal-x" data-shop-modal-close>✕</button>
          </div>
          <p class="shop-modal-sub">${escapeHtml(pendingModal.description)}</p>
          <div class="shop-choice-list">
            ${filtered
              .map((opt) => {
                const selected = pendingModal?.selectedChoiceId === opt.id;
                const iconHtml = renderResourceIconHtml(opt.resourceIconId, opt.icon, 'shop-choice-img');
                return `
                  <button
                    type="button"
                    class="shop-choice-btn${selected ? ' is-selected' : ''}"
                    data-shop-pick-choice="${opt.id}"
                  >
                    <span class="shop-choice-icon">${iconHtml}</span>
                    <span class="shop-choice-label">${escapeHtml(opt.label)}</span>
                    ${selected ? '<span class="shop-choice-check">✓</span>' : ''}
                  </button>
                `;
              })
              .join('')}
          </div>
          <div class="shop-modal-footer">
            <button type="button" class="shop-btn-cancel" data-shop-modal-close>ยกเลิก</button>
            <button
              type="button"
              class="shop-btn-confirm"
              data-shop-modal-confirm
              ${!pendingModal.selectedChoiceId ? 'disabled' : ''}
            >
              ยืนยันซื้อ ${renderCurrencyBadge(pendingModal.currency, pendingModal.price)}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div class="shop-modal-backdrop" data-shop-modal-close>
      <div class="shop-modal-card compact" onclick="event.stopPropagation()">
        <div class="shop-modal-header">
          <h3>ยืนยันการซื้อสินค้า</h3>
          <button type="button" class="shop-modal-x" data-shop-modal-close>✕</button>
        </div>
        <div class="shop-confirm-body">
          <div class="shop-confirm-title">${escapeHtml(pendingModal.title)}</div>
          <div class="shop-confirm-desc">${escapeHtml(pendingModal.description)}</div>
          <div class="shop-confirm-cost">
            <span>ราคา:</span>
            ${renderCurrencyBadge(pendingModal.currency, pendingModal.price)}
          </div>
          <div class="shop-confirm-after">
            คงเหลือหลังซื้อ: <strong>${Math.max(0, walletAfter).toLocaleString()} ${pendingModal.currency === 'gold' ? 'เหรียญทอง' : 'คริสตัล'}</strong>
          </div>
        </div>
        <div class="shop-modal-footer">
          <button type="button" class="shop-btn-cancel" data-shop-modal-close>ยกเลิก</button>
          <button type="button" class="shop-btn-confirm" data-shop-modal-confirm>ยืนยันการซื้อ</button>
        </div>
      </div>
    </div>
  `;
}

function renderHistoryModalHtml(now: Date): string {
  if (!showHistoryModal) return '';
  const history = shopManager.getPurchaseHistory(now);
  const tabLabels: Record<ShopTabId, string> = {
    supply: 'เสบียง',
    premium: 'พรีเมียม',
    black_market: 'ตลาดมืด',
    bundles: 'ชุดคุ้มค่า',
  };

  const rowsHtml =
    history.length === 0
      ? '<div class="shop-history-empty">ยังไม่มีประวัติการซื้อสินค้า</div>'
      : history
          .map((rec) => {
            const dt = new Date(rec.timestamp);
            const timeStr = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
            return `
              <div class="shop-history-row">
                <span class="shop-history-tab">${tabLabels[rec.tab] || rec.tab}</span>
                <span class="shop-history-name">${escapeHtml(rec.itemName)}</span>
                <span class="shop-history-cost">${renderCurrencyBadge(rec.currency, rec.cost)}</span>
                <span class="shop-history-time">${timeStr}</span>
              </div>
            `;
          })
          .join('');

  return `
    <div class="shop-modal-backdrop" data-shop-history-close>
      <div class="shop-modal-card" onclick="event.stopPropagation()">
        <div class="shop-modal-header">
          <h3>🧾 ประวัติการซื้อล่าสุด (20 รายการ)</h3>
          <button type="button" class="shop-modal-x" data-shop-history-close>✕</button>
        </div>
        <div class="shop-history-list">${rowsHtml}</div>
        <div class="shop-modal-footer">
          <button type="button" class="shop-btn-cancel" data-shop-history-close>ปิดหน้าต่าง</button>
        </div>
      </div>
    </div>
  `;
}

export function renderShopViewHtml(now: Date = new Date()): string {
  shopManager.ensureReset(now);
  const inv = saveManager.getData().inventory;
  const rankInfo = shopManager.getShopRankInfo();
  const countdowns = shopManager.getResetCountdowns(now);
  const rec = shopManager.getSmartRecommendation(now);
  const bmState = shopManager.getBlackMarketState(now);
  const unsoldBmCount = bmState.isUnlocked ? bmState.slots.filter((s) => !s.sold).length : 0;

  let bodyHtml = '';
  if (activeShopTab === 'black_market') {
    bodyHtml = renderBlackMarketTabHtml(now);
  } else {
    const items = shopManager.getCatalogForTab(activeShopTab, now);
    bodyHtml = `<div class="shop-grid">${items.map((item) => renderCatalogCardHtml(item, rankInfo.rank, now)).join('')}</div>`;
  }

  return `
    <section class="shop-page">
      <div class="shop-hero-header">
        <div class="shop-hero-left">
          <div class="shop-title-row">
            <h2>🏪 ร้านค้าแห่งอาณาจักร</h2>
            <span class="shop-rank-badge" title="${escapeHtml(rankInfo.nextRankSummary || 'ปลดล็อกร้านค้าระดับสูงสุดแล้ว')}">
              ⭐ ${escapeHtml(rankInfo.title)}
            </span>
          </div>
          <div class="shop-reset-row">
            <span>🔄 รีเซ็ตรายวัน: <strong>${countdowns.dailyText}</strong></span>
            <span>📅 รีเซ็ตรายสัปดาห์: <strong>${countdowns.weeklyText}</strong></span>
            ${
              rankInfo.nextRankChapter
                ? `<span class="shop-rank-next">🎯 ผ่านบท ${rankInfo.nextRankChapter}: ${escapeHtml(rankInfo.nextRankSummary || '')}</span>`
                : '<span class="shop-rank-next">👑 ปลดล็อกทุกระดับแล้ว (ลิมิตสินค้าทอง ×2)</span>'
            }
          </div>
        </div>
        <div class="shop-hero-right">
          <div class="shop-wallet-pills">
            <span class="shop-wallet-pill gold">${renderResourceIconHtml('gold', '🪙', 'shop-cur-icon')} <strong>${(inv.gold || 0).toLocaleString()}</strong></span>
            <span class="shop-wallet-pill crystals">${renderResourceIconHtml('crystals', '💎', 'shop-cur-icon')} <strong>${(inv.crystals || 0).toLocaleString()}</strong></span>
            <span class="shop-wallet-pill ticket" title="ตั๋วเพิ่มรอบดันเจี้ยนในคลัง">${renderResourceIconHtml('dungeon_ticket', '🎟️', 'shop-cur-icon')} <strong>${inv.dungeonTickets || 0}</strong></span>
            <span class="shop-wallet-pill ticket" title="ตั๋วล้างด่านเนื้อเรื่องในคลัง (ซื้อเพิ่มได้วันละ 2 ใบในแท็บพรีเมียม)">${renderResourceIconHtml('campaign_sweep_ticket', '⚡', 'shop-cur-icon')} <strong>${inv.campaignSweepTickets || 0}</strong></span>
          </div>
          <button type="button" class="shop-history-btn" data-shop-open-history>🧾 ประวัติการซื้อ</button>
        </div>
      </div>

      ${
        rec
          ? `
            <div class="shop-rec-banner">
              <span class="shop-rec-icon">${rec.icon}</span>
              <span class="shop-rec-text"><strong>แนะนำสำหรับคุณ:</strong> ${escapeHtml(rec.reason)}</span>
              ${
                rec.tab !== activeShopTab
                  ? `<button type="button" class="shop-rec-jump" data-shop-tab="${rec.tab}">ไปดูเลย →</button>`
                  : ''
              }
            </div>
          `
          : ''
      }

      <div class="shop-layout">
        <aside class="shop-tabs" role="tablist" aria-label="หมวดหมู่ร้านค้า">
          <div class="shop-side-title">หมวดหมู่</div>
          <button type="button" class="shop-tab-btn${activeShopTab === 'supply' ? ' active' : ''}" data-shop-tab="supply">
            <span class="shop-tab-icon">🪙</span>
            <span class="shop-tab-text">
              <span class="shop-tab-label">ร้านเสบียง</span>
              <span class="shop-tab-sub">ทอง • รายวัน</span>
            </span>
          </button>
          <button type="button" class="shop-tab-btn${activeShopTab === 'premium' ? ' active' : ''}" data-shop-tab="premium">
            <span class="shop-tab-icon">💎</span>
            <span class="shop-tab-text">
              <span class="shop-tab-label">ร้านพรีเมียม</span>
              <span class="shop-tab-sub">คริสตัล • รายสัปดาห์</span>
            </span>
          </button>
          <button type="button" class="shop-tab-btn${activeShopTab === 'black_market' ? ' active' : ''}" data-shop-tab="black_market">
            <span class="shop-tab-icon">🎲</span>
            <span class="shop-tab-text">
              <span class="shop-tab-label">ตลาดมืด</span>
              <span class="shop-tab-sub">${bmState.isUnlocked ? `ลด 20–40% (${unsoldBmCount}/6)` : '🔒 บท 3'}</span>
            </span>
          </button>
          <button type="button" class="shop-tab-btn${activeShopTab === 'bundles' ? ' active' : ''}" data-shop-tab="bundles">
            <span class="shop-tab-icon">🎁</span>
            <span class="shop-tab-text">
              <span class="shop-tab-label">ชุดคุ้มค่า</span>
              <span class="shop-tab-sub">ประหยัดสูงสุด</span>
            </span>
          </button>
        </aside>

        <div class="shop-body">
          ${bodyHtml}
        </div>
      </div>

      ${renderPendingModalHtml()}
      ${renderHistoryModalHtml(now)}
    </section>
  `;
}

export function bindShopViewEvents(container: HTMLElement, onUpdate: () => void): void {
  // เปลี่ยนแท็บ
  container.querySelectorAll<HTMLButtonElement>('[data-shop-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.shopTab as ShopTabId | undefined;
      if (next && next !== activeShopTab) {
        activeShopTab = next;
        pendingModal = null;
        onUpdate();
      }
    });
  });

  // เปิด/ปิดประวัติการซื้อ
  container.querySelector('[data-shop-open-history]')?.addEventListener('click', () => {
    showHistoryModal = true;
    onUpdate();
  });
  container.querySelectorAll('[data-shop-history-close]').forEach((el) => {
    el.addEventListener('click', () => {
      showHistoryModal = false;
      onUpdate();
    });
  });

  // ซื้อสินค้าจากแท็บ supply / premium / bundles
  container.querySelectorAll<HTMLButtonElement>('[data-shop-buy-catalog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.shopBuyCatalog;
      if (!itemId) return;
      const now = new Date();
      const all = [
        ...shopManager.getCatalogForTab('supply', now),
        ...shopManager.getCatalogForTab('premium', now),
        ...shopManager.getCatalogForTab('bundles', now),
      ];
      const item = all.find((i) => i.id === itemId);
      if (!item) return;

      if (item.selectableKind) {
        const opts = shopManager.getSelectableOptions(item.selectableKind);
        pendingModal = {
          mode: 'choose',
          kind: 'catalog',
          itemId: item.id,
          title: item.name,
          description: item.description,
          currency: item.currency,
          price: item.price,
          selectableKind: item.selectableKind,
          selectedChoiceId: opts[0]?.id,
          searchQuery: '',
        };
        onUpdate();
        return;
      }

      if (shopManager.requiresConfirmation(item.currency, item.price)) {
        pendingModal = {
          mode: 'confirm',
          kind: 'catalog',
          itemId: item.id,
          title: item.name,
          description: item.description,
          currency: item.currency,
          price: item.price,
        };
        onUpdate();
        return;
      }

      const res = shopManager.purchaseCatalogItem(item.id);
      showToast(res.message, res.success ? 'success' : 'error');
      onUpdate();
    });
  });

  // ซื้อสินค้าจากตลาดมืด
  container.querySelectorAll<HTMLButtonElement>('[data-shop-buy-bm]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.shopBuyBm);
      if (Number.isNaN(idx)) return;
      const slot = shopManager.getBlackMarketState().slots.find((s) => s.slotIndex === idx);
      if (!slot || slot.sold) return;

      if (shopManager.requiresConfirmation(slot.currency, slot.price)) {
        pendingModal = {
          mode: 'confirm',
          kind: 'black_market',
          slotIndex: idx,
          title: `${slot.itemName} (ลด ${slot.discountPct}%)`,
          description: slot.description,
          currency: slot.currency,
          price: slot.price,
        };
        onUpdate();
        return;
      }

      const res = shopManager.purchaseBlackMarketSlot(idx);
      showToast(res.message, res.success ? 'success' : 'error');
      onUpdate();
    });
  });

  // รีเฟรชตลาดมืด
  container.querySelector('[data-shop-bm-refresh]')?.addEventListener('click', () => {
    const res = shopManager.refreshBlackMarket();
    showToast(res.message, res.success ? 'info' : 'error');
    onUpdate();
  });

  // Modal เลือกตัวเลือก / ยืนยันการซื้อ
  container.querySelectorAll('[data-shop-modal-close]').forEach((el) => {
    el.addEventListener('click', () => {
      pendingModal = null;
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-shop-elem-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!pendingModal) return;
      pendingModal.selectedElementFilter = btn.dataset.shopElemFilter || 'all';
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-shop-pick-choice]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!pendingModal) return;
      pendingModal.selectedChoiceId = btn.dataset.shopPickChoice;
      onUpdate();
    });
  });

  const searchInput = container.querySelector<HTMLInputElement>('[data-shop-choice-search]');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      if (!pendingModal) return;
      pendingModal.searchQuery = searchInput.value;
      onUpdate();
      const reopened = container.querySelector<HTMLInputElement>('[data-shop-choice-search]');
      if (reopened) {
        reopened.focus();
        reopened.setSelectionRange(reopened.value.length, reopened.value.length);
      }
    });
  }

  container.querySelector('[data-shop-modal-confirm]')?.addEventListener('click', () => {
    if (!pendingModal) return;
    const modal = pendingModal;
    pendingModal = null;

    if (modal.kind === 'black_market' && modal.slotIndex !== undefined) {
      const res = shopManager.purchaseBlackMarketSlot(modal.slotIndex);
      showToast(res.message, res.success ? 'success' : 'error');
    } else if (modal.itemId) {
      const res = shopManager.purchaseCatalogItem(modal.itemId, { choiceId: modal.selectedChoiceId });
      showToast(res.message, res.success ? 'success' : 'error');
    }
    onUpdate();
  });

  // หากนำทางมาจากหน้าวิจัย ให้เลื่อนไปยังการ์ดสินค้าเป้าหมายและกะพริบไฮไลต์ให้เห็นชัดเจน
  if (pendingHighlightCatalogId) {
    const targetId = pendingHighlightCatalogId;
    pendingHighlightCatalogId = null;
    requestAnimationFrame(() => {
      const card = container.querySelector<HTMLElement>(`[data-shop-item-card="${targetId}"]`);
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('is-nav-highlighted');
        window.setTimeout(() => card.classList.remove('is-nav-highlighted'), 2600);
      }
    });
  }
}

