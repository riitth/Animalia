/**
 * Admin Shop Pricing & Item Icon Management Panel (🛒 ปรับราคาสินค้า & จัดการภาพไอเท็ม)
 *
 * มี 2 หมวดย่อย:
 * 1. 💰 ปรับราคาสินค้าในร้านค้า: แก้ราคา, สกุลเงิน (ทอง/คริสตัล), โควต้า/รอบ มีผลทันทีกับร้านค้า
 * 2. 🖼️ จัดการภาพไอเท็ม & เครื่องประดับ: ดูภาพไอคอนทั้งหมด + อัปโหลด PNG ใหม่ (ย่อ 256×256 + ตัดพื้นขาวอัตโนมัติได้)
 */

import {
  STATIC_SHOP_CATALOG,
  getShopPriceOverrides,
  saveShopPriceOverrides,
  resetShopPriceOverrides,
  type ShopPriceOverrideMap,
} from '../engine/shop_manager';
import {
  CUSTOM_RESOURCE_ICON_IDS,
  renderResourceIconHtml,
  registerUpdatedItemIcon,
  getCustomItemIconDataUrlMap,
} from '../engine/storage_manager';
import { pushAdminLiveConfig, renderLiveConfigCloudBannerHtml } from '../engine/live_config_service';
import { ACCESSORY_TEMPLATES, renderAccessoryIconHtml } from '../engine/equipment_manager';
import { audioManager } from '../engine/audio_manager';
import { showToast } from './toast';

type ShopItemsSubMode = 'prices' | 'icons';
type PriceTabFilter = 'all' | 'supply' | 'premium' | 'bundles';
type IconCatFilter = 'resources' | 'accessories';

let activeSubMode: ShopItemsSubMode = 'prices';
let priceTabFilter: PriceTabFilter = 'all';
let priceSearch = '';
let iconCatFilter: IconCatFilter = 'resources';
let iconSearch = '';
let iconGreenScreen = false;
let iconAutoRemoveBg = true;

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getTabLabelTh(tab: 'supply' | 'premium' | 'bundles'): string {
  if (tab === 'supply') return '🪙 เสบียง';
  if (tab === 'premium') return '💎 พรีเมียม';
  return '🎁 ชุดคุ้มค่า';
}

function renderPricesSubTabHtml(): string {
  const overrides = getShopPriceOverrides();
  const q = priceSearch.trim().toLowerCase();

  const items = STATIC_SHOP_CATALOG.filter((it) => {
    if (priceTabFilter !== 'all' && it.tab !== priceTabFilter) return false;
    if (q && !it.name.toLowerCase().includes(q) && !it.id.toLowerCase().includes(q)) return false;
    return true;
  });

  const modifiedCount = Object.keys(overrides).length;

  const rowsHtml = items
    .map((it) => {
      const ov = overrides[it.id];
      const curPrice = ov?.price ?? it.price;
      const curCurrency = ov?.currency ?? it.currency;
      const curLimit = ov?.baseLimit ?? it.baseLimit;
      const isModified = Boolean(ov);

      return `
        <tr class="${isModified ? 'is-price-modified' : ''}" data-price-row="${it.id}">
          <td class="adm-shop-item-cell">
            <span class="adm-shop-mini-icon">${renderResourceIconHtml(it.resourceIconId, it.icon, 'adm-shop-icon-img')}</span>
            <div class="adm-shop-item-meta">
              <strong>${escapeHtml(it.name)}</strong>
              <small><code>${it.id}</code> • ${getTabLabelTh(it.tab)}</small>
            </div>
          </td>
          <td>
            <select class="adm-shop-select" data-pr-field="currency" data-pr-id="${it.id}">
              <option value="gold" ${curCurrency === 'gold' ? 'selected' : ''}>🪙 ทอง</option>
              <option value="crystals" ${curCurrency === 'crystals' ? 'selected' : ''}>💎 คริสตัล</option>
            </select>
          </td>
          <td>
            <input
              type="number"
              min="1"
              max="9999999"
              step="1"
              class="adm-diff-num adm-shop-price-inp"
              data-pr-field="price"
              data-pr-id="${it.id}"
              value="${curPrice}"
            />
            ${isModified && curPrice !== it.price ? `<div class="adm-orig-hint">เดิม: ${it.price.toLocaleString()}</div>` : ''}
          </td>
          <td>
            <input
              type="number"
              min="1"
              max="999"
              step="1"
              class="adm-diff-num"
              data-pr-field="baseLimit"
              data-pr-id="${it.id}"
              value="${curLimit}"
              ${it.limitPeriod === 'storage_cap' ? 'disabled title="อิงตามเพดานคลัง"' : ''}
            />
          </td>
          <td>
            ${
              isModified
                ? `<button type="button" class="btn btn-xs btn-outline-danger" data-pr-reset="${it.id}" title="คืนค่าเดิมเฉพาะรายการนี้">↩️</button>`
                : '<span style="opacity:0.4;font-size:0.72rem;">ปกติ</span>'
            }
          </td>
        </tr>
      `;
    })
    .join('');

  return `
    <div class="adm-diff-card">
      <div class="adm-shop-toolbar">
        <div class="adm-diff-presets-row">
          <button type="button" class="btn btn-xs ${priceTabFilter === 'all' ? 'btn-primary' : 'btn-outline-secondary'}" data-pr-tab="all">ทั้งหมด (${STATIC_SHOP_CATALOG.length})</button>
          <button type="button" class="btn btn-xs ${priceTabFilter === 'supply' ? 'btn-primary' : 'btn-outline-secondary'}" data-pr-tab="supply">🪙 ร้านเสบียง</button>
          <button type="button" class="btn btn-xs ${priceTabFilter === 'premium' ? 'btn-primary' : 'btn-outline-secondary'}" data-pr-tab="premium">💎 ร้านพรีเมียม</button>
          <button type="button" class="btn btn-xs ${priceTabFilter === 'bundles' ? 'btn-primary' : 'btn-outline-secondary'}" data-pr-tab="bundles">🎁 ชุดคุ้มค่า</button>
        </div>
        <div class="adm-shop-search-wrap">
          <input type="search" id="adm-pr-search" class="adm-shop-search" placeholder="🔍 ค้นหาชื่อหรือรหัสสินค้า..." value="${escapeHtml(priceSearch)}" />
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-adm-pr-disc20" title="ลดราคาสินค้าที่แสดงอยู่ -20%">🏷️ ลด -20%</button>
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-adm-pr-copy">📋 คัดลอก JSON</button>
          <button type="button" class="btn btn-xs btn-outline-danger" id="btn-adm-pr-reset-all" ${modifiedCount === 0 ? 'disabled' : ''}>🔄 คืนค่าทั้งหมด (${modifiedCount})</button>
          <button type="button" class="btn btn-xs btn-primary" id="btn-adm-pr-save">💾 บันทึกราคา</button>
        </div>
      </div>

      <div class="adm-diff-table-wrap">
        <table class="adm-diff-table adm-shop-table">
          <thead>
            <tr>
              <th style="text-align:left;padding-left:10px;">สินค้าในร้านค้า (${items.length} รายการ)</th>
              <th>สกุลเงิน</th>
              <th>ราคา</th>
              <th>โควต้า/รอบ</th>
              <th>รีเซ็ต</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || '<tr><td colspan="5" style="padding:18px;color:#7c624e;">ไม่พบสินค้าที่ตรงกับคำค้นหา</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderIconsSubTabHtml(): string {
  const q = iconSearch.trim().toLowerCase();

  const resourceIds = Array.from(CUSTOM_RESOURCE_ICON_IDS);
  const accessoryList = Object.values(ACCESSORY_TEMPLATES);

  const cardsHtml =
    iconCatFilter === 'resources'
      ? resourceIds
          .filter((id) => !q || id.toLowerCase().includes(q))
          .map(
            (id) => `
              <div class="adm-icon-card">
                <div class="adm-icon-preview${iconGreenScreen ? ' is-greenscreen' : ''}">
                  ${renderResourceIconHtml(id, '📦', 'adm-icon-preview-img')}
                </div>
                <div class="adm-icon-meta">
                  <strong title="${id}">${id}</strong>
                  <small>resources/${id}.png</small>
                </div>
                <button type="button" class="btn btn-xs btn-outline-secondary adm-icon-upload-btn" data-upload-cat="resources" data-upload-id="${id}">
                  📤 เปลี่ยนภาพ
                </button>
              </div>
            `
          )
          .join('')
      : accessoryList
          .filter((acc) => !q || acc.defId.toLowerCase().includes(q) || acc.name.toLowerCase().includes(q))
          .map(
            (acc) => `
              <div class="adm-icon-card">
                <div class="adm-icon-preview${iconGreenScreen ? ' is-greenscreen' : ''}">
                  ${renderAccessoryIconHtml(acc.defId, acc.icon || '💍', 'adm-icon-preview-img')}
                </div>
                <div class="adm-icon-meta">
                  <strong title="${escapeHtml(acc.name)}">${escapeHtml(acc.name)}</strong>
                  <small>${acc.defId} (${acc.rarity})</small>
                </div>
                <button type="button" class="btn btn-xs btn-outline-secondary adm-icon-upload-btn" data-upload-cat="accessories" data-upload-id="${acc.defId}">
                  📤 เปลี่ยนภาพ
                </button>
              </div>
            `
          )
          .join('');

  return `
    <div class="adm-diff-card">
      <div class="adm-shop-toolbar">
        <div class="adm-diff-presets-row">
          <button type="button" class="btn btn-xs ${iconCatFilter === 'resources' ? 'btn-primary' : 'btn-outline-secondary'}" data-icon-cat="resources">📦 ทรัพยากร &amp; ไอเท็ม (${resourceIds.length})</button>
          <button type="button" class="btn btn-xs ${iconCatFilter === 'accessories' ? 'btn-primary' : 'btn-outline-secondary'}" data-icon-cat="accessories">💍 เครื่องประดับ (${accessoryList.length})</button>
        </div>
        <div class="adm-shop-search-wrap">
          <input type="search" id="adm-icon-search" class="adm-shop-search" placeholder="🔍 ค้นหาชื่อหรือรหัสไอเท็ม..." value="${escapeHtml(iconSearch)}" />
          <label class="adm-icon-opt-pill">
            <input type="checkbox" id="chk-adm-icon-gs" ${iconGreenScreen ? 'checked' : ''} />
            <span>🟩 Green Screen</span>
          </label>
          <label class="adm-icon-opt-pill" title="ตัดพื้นหลังสีขาวรอบนอกอัตโนมัติและย่อเป็น PNG 256×256">
            <input type="checkbox" id="chk-adm-icon-nobg" ${iconAutoRemoveBg ? 'checked' : ''} />
            <span>🪄 ตัดพื้นขาวอัตโนมัติ</span>
          </label>
        </div>
      </div>

      <input type="file" id="adm-icon-file-input" accept="image/png,image/jpeg,image/webp" style="display:none;" />

      <div class="adm-icon-grid">
        ${cardsHtml || '<div style="padding:18px;color:#7c624e;">ไม่พบไอเท็มที่ตรงกับคำค้นหา</div>'}
      </div>
    </div>
  `;
}

export function renderAdminShopItemsPanelHtml(): string {
  return `
    <div class="admin-diff-panel" id="admin-shop-items-panel">
      <div class="adm-diff-header">
        <div>
          <h3>🛒 จัดการราคาสินค้า &amp; ภาพไอเท็ม (Shop Prices &amp; Item Icons)</h3>
          <p>ปรับราคา สกุลเงิน โควต้าร้านค้า และอัปโหลดเปลี่ยนภาพไอคอน PNG ของทรัพยากร/เครื่องประดับได้ทันทีจากหลังบ้าน</p>
        </div>
        <div class="adm-diff-header-actions">
          <button type="button" class="btn btn-sm ${activeSubMode === 'prices' ? 'btn-primary' : 'btn-outline-secondary'}" data-shop-items-mode="prices">
            💰 ปรับราคาสินค้า
          </button>
          <button type="button" class="btn btn-sm ${activeSubMode === 'icons' ? 'btn-primary' : 'btn-outline-secondary'}" data-shop-items-mode="icons">
            🖼️ จัดการภาพไอเท็ม
          </button>
        </div>
      </div>

      ${renderLiveConfigCloudBannerHtml(activeSubMode === 'icons' ? 'custom_item_icons' : 'shop_price_overrides')}
      ${activeSubMode === 'prices' ? renderPricesSubTabHtml() : renderIconsSubTabHtml()}
    </div>
  `;
}

/** ประมวลผลภาพที่อัปโหลด: ย่อ 256×256 PNG + เลือกตัดพื้นหลังสีขาวรอบนอกอัตโนมัติ */
async function processUploadedIconFile(file: File, removeWhiteBg: boolean): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('อ่านไฟล์ภาพไม่สำเร็จ'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไม่สามารถถอดรหัสไฟล์ภาพได้'));
      img.onload = () => {
        const size = 256;
        const pad = 10;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        const inner = size - pad * 2;
        const scale = Math.min(inner / Math.max(1, img.width), inner / Math.max(1, img.height));
        const nw = Math.round(img.width * scale);
        const nh = Math.round(img.height * scale);
        const ox = Math.floor((size - nw) / 2);
        const oy = Math.floor((size - nh) / 2);
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, ox, oy, nw, nh);

        if (removeWhiteBg) {
          const imgData = ctx.getImageData(0, 0, size, size);
          const data = imgData.data;
          const isBgWhite = (idx: number) => {
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const a = data[idx + 3];
            return a > 20 && r >= 232 && g >= 232 && b >= 232 && Math.max(r, g, b) - Math.min(r, g, b) <= 26;
          };
          const visited = new Uint8Array(size * size);
          const queue = new Int32Array(size * size);
          let head = 0;
          let tail = 0;
          const trySeed = (x: number, y: number) => {
            const pos = y * size + x;
            if (!visited[pos] && isBgWhite(pos * 4)) {
              visited[pos] = 1;
              queue[tail++] = pos;
            }
          };
          for (let x = 0; x < size; x++) {
            trySeed(x, 0);
            trySeed(x, size - 1);
          }
          for (let y = 0; y < size; y++) {
            trySeed(0, y);
            trySeed(size - 1, y);
          }
          while (head < tail) {
            const curr = queue[head++];
            data[curr * 4 + 3] = 0;
            const cx = curr % size;
            const cy = (curr - cx) / size;
            if (cx > 0) trySeed(cx - 1, cy);
            if (cx < size - 1) trySeed(cx + 1, cy);
            if (cy > 0) trySeed(cx, cy - 1);
            if (cy < size - 1) trySeed(cx, cy + 1);
          }
          ctx.putImageData(imgData, 0, 0);
        }

        resolve(canvas.toDataURL('image/png'));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

function collectPriceOverridesFromDom(root: HTMLElement): ShopPriceOverrideMap {
  const next: ShopPriceOverrideMap = { ...getShopPriceOverrides() };
  const baseById = new Map(STATIC_SHOP_CATALOG.map((it) => [it.id, it]));

  root.querySelectorAll<HTMLTableRowElement>('tr[data-price-row]').forEach((row) => {
    const id = row.dataset.priceRow || '';
    const base = baseById.get(id);
    if (!base) return;
    const curSel = row.querySelector<HTMLSelectElement>('select[data-pr-field="currency"]');
    const priceInp = row.querySelector<HTMLInputElement>('input[data-pr-field="price"]');
    const limitInp = row.querySelector<HTMLInputElement>('input[data-pr-field="baseLimit"]');

    const currency = (curSel?.value === 'crystals' ? 'crystals' : 'gold') as 'gold' | 'crystals';
    const price = Math.max(1, Math.round(Number(priceInp?.value || base.price)));
    const baseLimit = Math.max(1, Math.round(Number(limitInp?.value || base.baseLimit)));

    if (currency === base.currency && price === base.price && baseLimit === base.baseLimit) {
      delete next[id];
    } else {
      next[id] = { currency, price, baseLimit };
    }
  });

  return next;
}

export function bindAdminShopItemsPanelEvents(root: HTMLElement, onStateChange: () => void): void {
  root.querySelectorAll<HTMLButtonElement>('[data-shop-items-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.shopItemsMode as ShopItemsSubMode;
      if (m && m !== activeSubMode) {
        audioManager.playSfx('sfx_ui_click');
        activeSubMode = m;
        onStateChange();
      }
    });
  });

  // --- Prices Sub-Tab Events ---
  root.querySelectorAll<HTMLButtonElement>('[data-pr-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      priceTabFilter = (btn.dataset.prTab || 'all') as PriceTabFilter;
      onStateChange();
    });
  });

  const prSearchEl = root.querySelector<HTMLInputElement>('#adm-pr-search');
  prSearchEl?.addEventListener('input', () => {
    priceSearch = prSearchEl.value;
    const pos = prSearchEl.selectionStart || priceSearch.length;
    onStateChange();
    const reopened = document.querySelector<HTMLInputElement>('#adm-pr-search');
    if (reopened) {
      reopened.focus();
      try {
        reopened.setSelectionRange(pos, pos);
      } catch {
        // ignore
      }
    }
  });

  root.querySelector('#btn-adm-pr-save')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    const next = collectPriceOverridesFromDom(root);
    saveShopPriceOverrides(next);
    const sync = await pushAdminLiveConfig('shop_price_overrides', next);
    if (sync.synced) {
      showToast(`☁️ บันทึกราคาสินค้าขึ้นคลาวด์แล้ว (${Object.keys(next).length} รายการ) มีผลทุกเบราว์เซอร์`, 'success');
    } else if (!sync.ok) {
      showToast(`⚠️ บันทึกในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
    } else {
      showToast(`💾 บันทึกราคาสินค้าเรียบร้อยแล้ว (ปรับแต่ง ${Object.keys(next).length} รายการ)`, 'success');
    }
    onStateChange();
  });

  root.querySelector('#btn-adm-pr-disc20')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    root.querySelectorAll<HTMLInputElement>('input[data-pr-field="price"]').forEach((inp) => {
      const cur = Number(inp.value || 1);
      inp.value = String(Math.max(1, Math.round(cur * 0.8)));
    });
    const next = collectPriceOverridesFromDom(root);
    saveShopPriceOverrides(next);
    const sync = await pushAdminLiveConfig('shop_price_overrides', next);
    if (sync.synced) {
      showToast('☁️ ลดราคาสินค้า -20% และซิงก์ขึ้นคลาวด์เรียบร้อยแล้ว!', 'success');
    } else if (!sync.ok) {
      showToast(`⚠️ ลดราคาในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
    } else {
      showToast('🏷️ ลดราคาสินค้าที่แสดงอยู่ -20% และบันทึกเรียบร้อยแล้ว!', 'success');
    }
    onStateChange();
  });

  root.querySelectorAll<HTMLButtonElement>('[data-pr-reset]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.prReset || '';
      if (!id) return;
      audioManager.playSfx('sfx_ui_click');
      const cur = { ...getShopPriceOverrides() };
      delete cur[id];
      saveShopPriceOverrides(cur);
      const sync = await pushAdminLiveConfig('shop_price_overrides', cur);
      if (sync.synced) {
        showToast('☁️ คืนค่าราคาเดิมของรายการนี้บนคลาวด์แล้ว', 'info');
      } else {
        showToast('↩️ คืนค่าราคาเดิมของรายการนี้แล้ว', 'info');
      }
      onStateChange();
    });
  });

  root.querySelector('#btn-adm-pr-reset-all')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    resetShopPriceOverrides();
    const sync = await pushAdminLiveConfig('shop_price_overrides', null);
    if (sync.synced) {
      showToast('☁️ คืนค่าราคาสินค้าทั้งหมดกลับเป็นค่าเริ่มต้นบนคลาวด์แล้ว', 'info');
    } else if (!sync.ok) {
      showToast(`⚠️ คืนค่าในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
    } else {
      showToast('🔄 คืนค่าราคาสินค้าทั้งหมดกลับเป็นค่าเริ่มต้นแล้ว', 'info');
    }
    onStateChange();
  });

  root.querySelector('#btn-adm-pr-copy')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    const next = collectPriceOverridesFromDom(root);
    try {
      await navigator.clipboard.writeText(JSON.stringify(next, null, 2));
      showToast('📋 คัดลอก JSON ราคาสินค้าลงคลิปบอร์ดแล้ว!', 'success');
    } catch {
      showToast('❌ ไม่สามารถคัดลอกลงคลิปบอร์ดได้', 'error');
    }
  });

  // --- Icons Sub-Tab Events ---
  root.querySelectorAll<HTMLButtonElement>('[data-icon-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      iconCatFilter = (btn.dataset.iconCat === 'accessories' ? 'accessories' : 'resources') as IconCatFilter;
      onStateChange();
    });
  });

  const iconSearchEl = root.querySelector<HTMLInputElement>('#adm-icon-search');
  iconSearchEl?.addEventListener('input', () => {
    iconSearch = iconSearchEl.value;
    const pos = iconSearchEl.selectionStart || iconSearch.length;
    onStateChange();
    const reopened = document.querySelector<HTMLInputElement>('#adm-icon-search');
    if (reopened) {
      reopened.focus();
      try {
        reopened.setSelectionRange(pos, pos);
      } catch {
        // ignore
      }
    }
  });

  root.querySelector<HTMLInputElement>('#chk-adm-icon-gs')?.addEventListener('change', (e) => {
    iconGreenScreen = (e.currentTarget as HTMLInputElement).checked;
    onStateChange();
  });

  root.querySelector<HTMLInputElement>('#chk-adm-icon-nobg')?.addEventListener('change', (e) => {
    iconAutoRemoveBg = (e.currentTarget as HTMLInputElement).checked;
  });

  let pendingUploadTarget: { category: 'resources' | 'accessories'; iconId: string } | null = null;
  const fileInput = root.querySelector<HTMLInputElement>('#adm-icon-file-input');

  root.querySelectorAll<HTMLButtonElement>('.adm-icon-upload-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = (btn.dataset.uploadCat === 'accessories' ? 'accessories' : 'resources') as 'resources' | 'accessories';
      const iconId = btn.dataset.uploadId || '';
      if (!iconId || !fileInput) return;
      pendingUploadTarget = { category: cat, iconId };
      fileInput.value = '';
      fileInput.click();
    });
  });

  fileInput?.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file || !pendingUploadTarget) return;
    const { category, iconId } = pendingUploadTarget;
    pendingUploadTarget = null;

    try {
      showToast(`⏳ กำลังประมวลผลและอัปโหลดภาพ ${iconId}.png...`, 'info');
      const dataUrl = await processUploadedIconFile(file, iconAutoRemoveBg);

      let savedToDisk = false;
      try {
        const resp = await fetch('/api/upload-item-icon', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category, iconId, dataUrl }),
        });
        if (resp.ok) {
          const json = await resp.json();
          if (json?.success) savedToDisk = true;
        }
      } catch {
        // Static/PROD fallback below
      }

      if (savedToDisk) {
        registerUpdatedItemIcon(category, iconId, dataUrl);
        const sync = await pushAdminLiveConfig('custom_item_icons', getCustomItemIconDataUrlMap());
        if (sync.synced) {
          showToast(`☁️ บันทึกไฟล์ ${iconId}.png และซิงก์ภาพขึ้นคลาวด์เรียบร้อยแล้ว!`, 'success');
        } else {
          showToast(`✅ บันทึกไฟล์ public/assets/icons/${category}/${iconId}.png เรียบร้อยแล้ว!`, 'success');
        }
      } else {
        registerUpdatedItemIcon(category, iconId, dataUrl);
        const sync = await pushAdminLiveConfig('custom_item_icons', getCustomItemIconDataUrlMap());
        if (sync.synced) {
          showToast(`☁️ อัปเดตภาพ ${iconId} ขึ้นคลาวด์แล้ว! มีผลทุกเบราว์เซอร์`, 'success');
        } else if (!sync.ok) {
          showToast(`⚠️ อัปเดตภาพ ${iconId} ในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
        } else {
          showToast(`✅ อัปเดตภาพ ${iconId} ในเบราว์เซอร์เรียบร้อยแล้ว`, 'success');
        }
      }
      onStateChange();
    } catch (err: any) {
      showToast(`❌ อัปโหลดภาพไม่สำเร็จ: ${err?.message || 'เกิดข้อผิดพลาด'}`, 'error');
    }
  });
}
