/**
 * Conductor's Wand Workshop & Quick Equip UI (🪄 หน้าโรงหลอม & หน้าต่างเลือกไม้กายสิทธิ์วาทยากร)
 *
 * UI/UX Layout แบบ Split Master-Detail:
 * - ด้านซ้าย: รายการไอคอนไม้กายสิทธิ์ทั้งหมด (Icon List) พร้อมสถานะสวมใส่/เลเวล/จุดแจ้งเตือนพร้อมสร้าง
 * - ด้านขวา: พื้นที่รายละเอียดครบถ้วนของไม้ที่เลือก (ค่าพลัง, วัตถุดิบ, แหล่งหาพร้อมปุ่มนำทาง, ปุ่มหลอม/อัปเกรด/สวมใส่)
 * - รองรับ Responsive มือถืออัตโนมัติ (จัดไอคอนเป็นแถบกริดด้านบน และรายละเอียดด้านล่าง ไม่ทับเมนูอื่น)
 */

import elementsData from '../data/elements.json';
import { saveManager } from '../engine/save_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { audioManager } from '../engine/audio_manager';
import {
  wandManager,
  WAND_LIST,
  WAND_MAX_LEVEL,
  WAND_MAGNIFIER_REDUCE_MS,
  ALL_12_WAND_ELEMENTS,
  PRISM_ELEMENT_UNLOCK_GOLD,
  PRISM_ELEMENT_UNLOCK_STONES,
  getWandCraftDurationMs,
  formatWandCraftRemaining,
  getWandScaledStats,
  getWandUpgradeCost,
  renderWandIconHtml,
  type WandId,
} from '../engine/wand_manager';
import { showToast } from './toast';

const ELEMENT_MAP = new Map<string, { id: string; name: string; icon: string }>(
  ((elementsData as any).elements || []).map((e: any) => [e.id, e])
);

interface WandMaterialSourceEntry {
  icon: string;
  label: string;
  note: string;
  targetTab: string;
  ctaLabel: string;
  shopTab?: 'supply' | 'premium' | 'black_market' | 'bundles';
  shopItemId?: string;
  pvpItemId?: string;
}

interface WandMaterialGuide {
  id: string;
  name: string;
  iconKey: string;
  fallbackIcon: string;
  stock: number;
  sources: WandMaterialSourceEntry[];
}

/** เก็บไม้กายสิทธิ์ที่กำลังเลือกดูรายละเอียดใน Master-Detail */
let selectedWandId: WandId | null = null;

/** เก็บ ID วัสดุที่ผู้เล่นกำลังกดดูแหล่งหาของอยู่ (null = พับไว้แบบกะทัดรัด) */
let activeInspectMaterialId: string | null = null;

/** Handler กลางสำหรับนำทางไปยังแท็บหลักของเกม (ใช้ได้ทั้งจากหน้า Workshop และ Quick Modal) */
export interface WandNavigatePayload {
  shopTab?: 'supply' | 'premium' | 'black_market' | 'bundles';
  shopItemId?: string;
  pvpItemId?: string;
}
let globalWandNavigateHandler: ((targetTab: string, payload?: WandNavigatePayload) => void) | null = null;

interface WandSummaryModalData {
  wandId: WandId;
  title: string;
  badgeText: string;
  headline: string;
  rows: Array<{ label: string; value: string; accent?: 'success' | 'info' | 'warn' }>;
  canQuickEquip?: boolean;
}
let activeWandSummary: WandSummaryModalData | null = null;

function renderWandSummaryModalHtml(): string {
  if (!activeWandSummary) return '';
  const data = activeWandSummary;
  const def = WAND_LIST.find((w) => w.id === data.wandId);
  if (!def) return '';
  const rowsHtml = data.rows
    .map(
      (r) => `
      <div class="res-sum-row">
        <span class="res-sum-row-label">${r.label}</span>
        <span class="res-sum-row-val${r.accent ? ` is-${r.accent}` : ''}">${r.value}</span>
      </div>
    `
    )
    .join('');

  return `
    <div class="res-modal-backdrop wand-summary-backdrop" id="wand-summary-modal-backdrop" role="dialog" aria-modal="true" aria-label="${data.title}">
      <div class="res-summary-card is-success wand-summary-card" style="--wand-accent:${def.accentColor};">
        <div class="res-summary-head">
          <div class="res-summary-title-group">
            <span class="res-summary-icon wand-sum-icon">${renderWandIconHtml(def.id, 'wand-sum-icon-img')}</span>
            <div>
              <h3>${data.title}</h3>
              <p>${def.name}</p>
            </div>
          </div>
          <button type="button" class="res-modal-close" id="btn-wand-summary-close" aria-label="ปิดหน้าต่าง">✕</button>
        </div>
        <div class="res-summary-body">
          <div class="res-sum-entry is-success">
            <div class="res-sum-entry-meta">
              <span class="res-sum-badge is-success">${data.badgeText}</span>
              <span class="res-sum-hero">${def.commandName}</span>
            </div>
            <div class="res-sum-headline">${data.headline}</div>
            <div class="res-sum-rows">${rowsHtml}</div>
          </div>
        </div>
        <div class="res-summary-foot wand-sum-foot">
          ${data.canQuickEquip ? `<button type="button" class="btn btn-outline wand-sum-equip-btn" id="btn-wand-summary-equip" data-wand-id="${def.id}">🪄 สวมใส่ออกรบ</button>` : ''}
          <button type="button" class="btn btn-gold res-summary-ok-btn" id="btn-wand-summary-ok">ตกลง</button>
        </div>
      </div>
    </div>
  `;
}

export function registerWandNavigateHandler(handler: (targetTab: string, payload?: WandNavigatePayload) => void): void {
  globalWandNavigateHandler = handler;
}

function resolveActiveSelectedWandId(): WandId {
  if (selectedWandId && WAND_LIST.some((w) => w.id === selectedWandId)) {
    return selectedWandId;
  }
  const save = saveManager.getData();
  const craftStatus = wandManager.getCraftingStatus(save);
  if (craftStatus) {
    selectedWandId = craftStatus.wandId;
    return selectedWandId;
  }
  const equipped = wandManager.getEquippedWand(save);
  if (equipped) {
    selectedWandId = equipped.wandId;
    return selectedWandId;
  }
  const firstOwned = WAND_LIST.find((w) => wandManager.getWandLevel(w.id, save) > 0);
  selectedWandId = firstOwned?.id || WAND_LIST[0].id;
  return selectedWandId;
}

function getWandMaterialGuide(matId: string): WandMaterialGuide | null {
  const save = saveManager.getData();
  const inv = save.inventory;

  if (matId === 'wand_core') {
    return {
      id: 'wand_core',
      name: 'แก่นไม้โบราณ',
      iconKey: 'wand_core',
      fallbackIcon: '🪵',
      stock: inv.wandCores || 0,
      sources: [
        {
          icon: '🧭',
          label: 'ศูนย์สำรวจ (ป่าโบราณ / ซากวิหาร)',
          note: 'ส่งทีมสัตว์เลี้ยงออกสำรวจเพื่อหาแก่นไม้',
          targetTab: 'expedition',
          ctaLabel: 'ไปสำรวจ',
        },
        {
          icon: '🏪',
          label: 'ร้านค้าเสบียง (จำกัด 3 ชิ้น/วัน)',
          note: 'แลกซื้อด้วยทองคำได้ทุกวัน',
          targetTab: 'shop',
          ctaLabel: 'ไปร้านค้า',
          shopTab: 'supply',
          shopItemId: 'supply_wand_core',
        },
        {
          icon: '⚔️',
          label: 'ร้านสังเวียน PvP',
          note: 'แลกด้วยเหรียญสังเวียนจากการประลอง 3v3',
          targetTab: 'pvp',
          ctaLabel: 'ไป PvP',
          pvpItemId: 'pvp_shop_wand_core',
        },
      ],
    };
  }

  if (matId === 'conductor_crystal') {
    return {
      id: 'conductor_crystal',
      name: 'ผลึกวาทยากร',
      iconKey: 'conductor_crystal',
      fallbackIcon: '💠',
      stock: inv.conductorCrystals || 0,
      sources: [
        {
          icon: '🏪',
          label: 'ร้านค้าพรีเมียม (จำกัด 4 ชิ้น/สัปดาห์)',
          note: 'แลกซื้อด้วยคริสตัลในแท็บพรีเมียม',
          targetTab: 'shop',
          ctaLabel: 'ไปร้านค้า',
          shopTab: 'premium',
          shopItemId: 'prem_conductor_crystal',
        },
        {
          icon: '⚔️',
          label: 'ร้านสังเวียน PvP',
          note: 'แลกซื้อด้วยเหรียญสังเวียน PvP',
          targetTab: 'pvp',
          ctaLabel: 'ไป PvP',
          pvpItemId: 'pvp_shop_conductor_crystal',
        },
        {
          icon: '🗼',
          label: 'หอคอยท้าทาย & ล่าบอส',
          note: 'รางวัลพิเศษจากการไต่หอคอยและ Boss Rush',
          targetTab: 'tower',
          ctaLabel: 'ไปหอคอย',
        },
      ],
    };
  }

  if (matId === 'research_magnifier') {
    return {
      id: 'research_magnifier',
      name: 'แว่นขยายนักวิจัย',
      iconKey: 'research_magnifier',
      fallbackIcon: '🔍',
      stock: inv.researchMagnifiers || 0,
      sources: [
        {
          icon: '🏪',
          label: 'ร้านค้า (เสบียง / พรีเมียม)',
          note: 'ซื้อไว้เร่งเวลาหลอมไม้กายสิทธิ์ -2 ชม./ชิ้น',
          targetTab: 'shop',
          ctaLabel: 'ไปร้านค้า',
          shopTab: 'supply',
          shopItemId: 'supply_research_magnifier',
        },
        {
          icon: '📋',
          label: 'ภารกิจรายวัน & รายสัปดาห์',
          note: 'รับฟรีจากหีบรางวัลภารกิจประจำวัน',
          targetTab: 'quests',
          ctaLabel: 'ไปภารกิจ',
        },
        {
          icon: '🔬',
          label: 'ห้องวิจัย & ศูนย์สำรวจ',
          note: 'ได้รับจากรางวัลความคืบหน้าและการสำรวจ',
          targetTab: 'research',
          ctaLabel: 'ไปวิจัย',
        },
      ],
    };
  }

  if (matId === 'arcane_dust') {
    return {
      id: 'arcane_dust',
      name: 'ผงมนตราวิญญาณสัตว์',
      iconKey: 'arcane_dust',
      fallbackIcon: '✨',
      stock: inv.arcaneDust || 0,
      sources: [
        {
          icon: '🌀',
          label: 'ดันเจี้ยน: เหมืองศิลาตีบวก & มนตรา',
          note: 'การันตีดรอป 8–70 ชิ้น/รอบ (2 รอบ/วัน)',
          targetTab: 'dungeon',
          ctaLabel: 'ไปดันเจี้ยน',
        },
        {
          icon: '♻️',
          label: 'ย่อยสลายเครื่องประดับ',
          note: 'ย่อยอุปกรณ์ส่วนเกินรับผงมนตรา 5–60 ชิ้น',
          targetTab: 'workshop_salvage',
          ctaLabel: 'ไปย่อยสลาย',
        },
        {
          icon: '🗺️',
          label: 'ด่านผจญภัย First Clear',
          note: 'รางวัลผ่านด่านครั้งแรกในบทที่ 2–4',
          targetTab: 'campaign',
          ctaLabel: 'ไปผจญภัย',
        },
      ],
    };
  }

  if (matId === 'gold') {
    return {
      id: 'gold',
      name: 'ทองคำ (Gold)',
      iconKey: 'gold',
      fallbackIcon: '🪙',
      stock: inv.gold || 0,
      sources: [
        {
          icon: '🗺️',
          label: 'ด่านผจญภัยเนื้อเรื่อง',
          note: 'ฟาร์มทองและกวาดล้างด่านที่ผ่าน 3 ดาวแล้ว',
          targetTab: 'campaign',
          ctaLabel: 'ไปผจญภัย',
        },
        {
          icon: '📋',
          label: 'ภารกิจรายวัน & หีบรางวัล',
          note: 'รับทองจำนวนมากจากการทำเควสประจำวัน',
          targetTab: 'quests',
          ctaLabel: 'ไปภารกิจ',
        },
        {
          icon: '🌀',
          label: 'ดันเจี้ยน & ศูนย์สำรวจ',
          note: 'รับทองเพิ่มเติมจากดันเจี้ยนและส่งทีมสำรวจ',
          targetTab: 'dungeon',
          ctaLabel: 'ไปดันเจี้ยน',
        },
      ],
    };
  }

  if (matId.startsWith('el_stone_')) {
    const elId = matId.replace('el_stone_', '');
    const elInfo = ELEMENT_MAP.get(elId);
    const elName = elInfo ? `ศิลาธาตุ${elInfo.name}` : 'ศิลาธาตุ';
    return {
      id: matId,
      name: elName,
      iconKey: matId,
      fallbackIcon: elInfo?.icon || '🔮',
      stock: inv.elementStones?.[elId] || 0,
      sources: [
        {
          icon: '🌀',
          label: 'ดันเจี้ยน: วิหารศิลาธาตุบรรพกาล',
          note: 'ดรอป 1–8 ก้อน/รอบ (วันอาทิตย์เปิดครบทุกธาตุ!)',
          targetTab: 'dungeon',
          ctaLabel: 'ไปดันเจี้ยน',
        },
        {
          icon: '🏪',
          label: 'ร้านค้าเสบียง / ตลาดมืด',
          note: 'มีหีบ/ศิลาธาตุหมุนเวียนให้แลกซื้อ',
          targetTab: 'shop',
          ctaLabel: 'ไปร้านค้า',
          shopTab: 'black_market',
        },
        {
          icon: '🧭',
          label: 'ศูนย์สำรวจ & ผจญภัย',
          note: 'ส่งทีมสำรวจและรับรางวัลผ่านด่านเนื้อเรื่อง',
          targetTab: 'expedition',
          ctaLabel: 'ไปสำรวจ',
        },
      ],
    };
  }

  return null;
}

function renderMaterialSourceDrawerHtml(): string {
  if (!activeInspectMaterialId) {
    return `
      <div class="wand-source-hint-bar" id="wand-source-panel">
        <span class="wsh-text">💡 แตะที่วัสดุชิ้นใดก็ได้เพื่อดู <strong>แหล่งหา</strong> และ <strong>ปุ่มนำทาง</strong> ทันที</span>
        <div class="wsh-quick-btns">
          <button type="button" class="wsh-chip" data-wand-inspect-mat="wand_core">🪵 แก่นไม้</button>
          <button type="button" class="wsh-chip" data-wand-inspect-mat="conductor_crystal">💠 ผลึกวาทยากร</button>
          <button type="button" class="wsh-chip" data-wand-inspect-mat="arcane_dust">✨ ผงมนตรา</button>
        </div>
      </div>
    `;
  }

  const guide = getWandMaterialGuide(activeInspectMaterialId);
  if (!guide) return '';

  return `
    <div class="wand-source-panel" id="wand-source-panel" role="region" aria-label="แหล่งหาวัสดุ ${guide.name}">
      <div class="wsp-head">
        <div class="wsp-title">
          ${renderResourceIconHtml(guide.iconKey, guide.fallbackIcon, 'wand-inline-res-icon')}
          <strong>แหล่งหา ${guide.name}</strong>
          <span class="wsp-stock-pill">มีในคลัง: ${guide.stock.toLocaleString()}</span>
        </div>
        <button type="button" class="wsp-close-btn" id="btn-wand-source-close" title="พับแถบแหล่งหาวัสดุ" aria-label="ปิด">✕</button>
      </div>
      <div class="wsp-sources-grid">
        ${guide.sources
          .map(
            (src) => `
              <div class="wsp-source-item">
                <div class="wsp-src-info">
                  <div class="wsp-src-label"><span aria-hidden="true">${src.icon}</span> ${src.label}</div>
                  <div class="wsp-src-note">${src.note}</div>
                </div>
                <button
                  type="button"
                  class="wsp-go-btn"
                  data-wand-goto-tab="${src.targetTab}"
                  ${src.shopTab ? `data-wand-shop-tab="${src.shopTab}"` : ''}
                  ${src.shopItemId ? `data-wand-shop-item="${src.shopItemId}"` : ''}
                  ${src.pvpItemId ? `data-wand-pvp-item="${src.pvpItemId}"` : ''}
                  title="นำทางไปยัง ${src.label}"
                >
                  ${src.ctaLabel} ›
                </button>
              </div>
            `
          )
          .join('')}
      </div>
    </div>
  `;
}

export function renderWandWorkshopHtml(): string {
  if (!wandManager.isUnlocked()) {
    return `
      <div class="wand-locked-box">
        <div class="wand-locked-icon">🪄🔒</div>
        <h3>ระบบไม้กายสิทธิ์วาทยากรยังไม่ปลดล็อก</h3>
        <p>ผ่านด่านเนื้อเรื่อง <strong>2-3</strong> เพื่อปลดล็อกการสร้างไม้กายสิทธิ์ควบคุมจังหวะ Smart Combat AI กลางสนามรบ!</p>
      </div>
    `;
  }

  const save = saveManager.getData();
  const inv = save.inventory;
  const equipped = wandManager.getEquippedWand(save);
  const autoWand = wandManager.isAutoCastWandEnabled(save);
  const cores = inv.wandCores || 0;
  const crystals = inv.conductorCrystals || 0;
  const dust = inv.arcaneDust || 0;
  const gold = inv.gold || 0;
  const magnifiers = inv.researchMagnifiers || 0;
  const craftStatus = wandManager.getCraftingStatus(save);
  const currentId = resolveActiveSelectedWandId();

  const craftingBannerHtml = craftStatus
    ? (() => {
        const neededToFinish = Math.max(1, Math.ceil(craftStatus.remainingMs / WAND_MAGNIFIER_REDUCE_MS));
        const canFinishNow = !craftStatus.isReady && neededToFinish > 1 && magnifiers >= neededToFinish;
        return `
          <div class="wand-crafting-banner${craftStatus.isReady ? ' is-ready' : ''}" data-wand-craft-active="${craftStatus.wandId}" style="--wand-accent:${craftStatus.def.accentColor};">
            <div class="wcb-left">
              ${renderWandIconHtml(craftStatus.wandId, 'wc-icon-img')}
              <div class="wcb-info">
                <div class="wcb-title">
                  ${craftStatus.isReady ? '✨ หลอมสร้างเสร็จสมบูรณ์:' : '🔥 กำลังหลอมสร้าง:'}
                  <strong>${craftStatus.def.name}</strong>
                </div>
                <div class="wcb-meta">
                  <span class="wcb-timer" data-wand-craft-timer>${craftStatus.isReady ? '🎉 พร้อมรับเข้าคลังแล้ว!' : `⏱️ เหลือเวลา: ${formatWandCraftRemaining(craftStatus.remainingMs)}`}</span>
                  <span class="wcb-pct" data-wand-craft-pct>${craftStatus.progressPct}%</span>
                </div>
                <div class="wcb-bar-track">
                  <div class="wcb-bar-fill" data-wand-craft-bar style="width:${craftStatus.progressPct}%;"></div>
                </div>
              </div>
            </div>
            <div class="wcb-actions">
              ${
                craftStatus.isReady
                  ? `<button type="button" class="wc-btn-claim" data-wand-claim="1">🎁 รับไม้กายสิทธิ์เข้าคลัง!</button>`
                  : `
                    <button type="button" class="wc-btn-speedup" data-wand-speedup="1" ${magnifiers > 0 ? '' : 'disabled'} title="ใช้แว่นขยาย 1 ชิ้น ลดเวลา -2 ชั่วโมง">
                      ${renderResourceIconHtml('research_magnifier', '🔍', 'wand-inline-res-icon')} เร่ง -2 ชม. (มี ${magnifiers})
                    </button>
                    ${
                      canFinishNow
                        ? `<button type="button" class="wc-btn-speedup is-instant" data-wand-speedup="${neededToFinish}" title="ใช้แว่นขยาย ${neededToFinish} ชิ้น เพื่อหลอมเสร็จทันที">⚡ เสร็จทันที (×${neededToFinish})</button>`
                        : ''
                    }
                  `
              }
            </div>
          </div>
        `;
      })()
    : '';

  // ด้านซ้าย: รายการไอคอนไม้กายสิทธิ์ (Left Icon List)
  const iconListHtml = WAND_LIST.map((def) => {
    const lv = wandManager.getWandLevel(def.id, save);
    const owned = lv > 0;
    const isEq = equipped?.wandId === def.id;
    const isCraftingThis = craftStatus?.wandId === def.id;
    const isMax = lv >= WAND_MAX_LEVEL;
    const isSelected = currentId === def.id;
    const cost = owned ? getWandUpgradeCost(def.id, lv) : def.craftCost;
    const elStock = inv.elementStones?.[def.element] || 0;
    const canAfford =
      !isMax &&
      !isCraftingThis &&
      gold >= cost.gold &&
      cores >= cost.wandCores &&
      crystals >= cost.conductorCrystals &&
      dust >= cost.arcaneDust &&
      elStock >= cost.elementStones &&
      (owned || !craftStatus);

    const statusBadge = isEq
      ? `<span class="wml-tag is-eq">✓ ใส่ • Lv.${lv}</span>`
      : owned
        ? `<span class="wml-tag is-lv">Lv.${lv}/${WAND_MAX_LEVEL}</span>`
        : isCraftingThis
          ? `<span class="wml-tag is-craft">${craftStatus?.isReady ? '✨ พร้อมรับ' : '🔥 หลอมอยู่'}</span>`
          : `<span class="wml-tag is-lock">ยังไม่สร้าง</span>`;

    return `
      <button
        type="button"
        class="wand-list-item${isSelected ? ' active' : ''}${owned ? ' is-owned' : ' is-unowned'}${isEq ? ' is-equipped' : ''}${isCraftingThis ? ' is-crafting' : ''}"
        data-wand-select="${def.id}"
        style="--wand-accent:${def.accentColor};"
        aria-pressed="${isSelected ? 'true' : 'false'}"
        title="${def.name}"
      >
        <span class="wml-icon-wrap">
          ${renderWandIconHtml(def.id, 'wml-icon-img')}
          ${canAfford ? '<span class="wml-ready-dot" title="วัตถุดิบพร้อมสร้าง/อัปเกรด!"></span>' : ''}
        </span>
        <span class="wml-meta">
          <strong class="wml-name">${def.shortName}</strong>
          ${statusBadge}
        </span>
        <span class="wml-caret" aria-hidden="true">›</span>
      </button>
    `;
  }).join('');

  // ด้านขวา: รายละเอียดของไม้กายสิทธิ์ที่เลือก (Right Detail Panel)
  const def = WAND_LIST.find((w) => w.id === currentId) || WAND_LIST[0];
  const lv = wandManager.getWandLevel(def.id, save);
  const owned = lv > 0;
  const isCraftingThis = craftStatus?.wandId === def.id;
  const isOtherCrafting = Boolean(craftStatus && craftStatus.wandId !== def.id);
  const isEq = equipped?.wandId === def.id;
  const isMax = lv >= WAND_MAX_LEVEL;
  const stats = getWandScaledStats(def.id, Math.max(1, lv));
  const nextStats = owned && !isMax ? getWandScaledStats(def.id, lv + 1) : null;
  const cost = owned ? getWandUpgradeCost(def.id, lv) : def.craftCost;
  const craftHours = Math.round(getWandCraftDurationMs(def.id) / (60 * 60 * 1000));
  const el = ELEMENT_MAP.get(def.element);
  const elStock = inv.elementStones?.[def.element] || 0;
  const elMatId = `el_stone_${def.element}`;

  const canAfford =
    gold >= cost.gold &&
    cores >= cost.wandCores &&
    crystals >= cost.conductorCrystals &&
    dust >= cost.arcaneDust &&
    elStock >= cost.elementStones;

  const costMaterials = [
    {
      id: 'gold',
      iconKey: 'gold',
      fallback: '🪙',
      label: 'ทองคำ',
      need: cost.gold,
      have: gold,
      displayVal: `${cost.gold.toLocaleString()}`,
      subVal: `มี ${gold.toLocaleString()}`,
    },
    {
      id: 'wand_core',
      iconKey: 'wand_core',
      fallback: '🪵',
      label: 'แก่นไม้โบราณ',
      need: cost.wandCores,
      have: cores,
      displayVal: `${cores}/${cost.wandCores}`,
      subVal: cores >= cost.wandCores ? 'เพียงพอ' : `ขาด ${cost.wandCores - cores}`,
    },
    {
      id: 'conductor_crystal',
      iconKey: 'conductor_crystal',
      fallback: '💠',
      label: 'ผลึกวาทยากร',
      need: cost.conductorCrystals,
      have: crystals,
      displayVal: `${crystals}/${cost.conductorCrystals}`,
      subVal: crystals >= cost.conductorCrystals ? 'เพียงพอ' : `ขาด ${cost.conductorCrystals - crystals}`,
    },
    {
      id: 'arcane_dust',
      iconKey: 'arcane_dust',
      fallback: '✨',
      label: 'ผงมนตรา',
      need: cost.arcaneDust,
      have: dust,
      displayVal: `${dust}/${cost.arcaneDust}`,
      subVal: dust >= cost.arcaneDust ? 'เพียงพอ' : `ขาด ${cost.arcaneDust - dust}`,
    },
    {
      id: elMatId,
      iconKey: elMatId,
      fallback: def.element === 'neutral' ? '⚪' : el?.icon || '🔮',
      label: def.element === 'neutral' ? 'ศิลาธาตุปกติ' : `ศิลา${el?.name || def.element}`,
      need: cost.elementStones,
      have: elStock,
      displayVal: `${elStock}/${cost.elementStones}`,
      subVal: elStock >= cost.elementStones ? 'เพียงพอ' : `ขาด ${cost.elementStones - elStock}`,
    },
  ];

  const detailPanelHtml = `
    <div class="wand-detail-pane${owned ? ' is-owned' : ''}${isEq ? ' is-equipped' : ''}${isCraftingThis ? ' is-crafting' : ''}" style="--wand-accent:${def.accentColor};">
      <div class="wd-header">
        <div class="wd-hero-icon">${renderWandIconHtml(def.id, 'wd-hero-icon-img')}</div>
        <div class="wd-header-info">
          <div class="wc-name-row">
            <h3 class="wd-name">${def.name}</h3>
            ${
              owned
                ? `<span class="wc-lv-pill">Lv.${lv}/${WAND_MAX_LEVEL}</span>`
                : isCraftingThis
                  ? `<span class="wc-lv-pill is-crafting">${craftStatus?.isReady ? '✨ พร้อมรับ!' : '🔥 กำลังหลอม...'}</span>`
                  : '<span class="wc-lv-pill is-unowned">ยังไม่สร้าง</span>'
            }
            ${isEq ? '<span class="wc-eq-pill">✓ สวมใส่อยู่</span>' : ''}
          </div>
          <div class="wc-cmd">🎵 คำสั่งวาทยากร: ${def.commandName}</div>
          <p class="wd-desc">${def.description}</p>
        </div>
      </div>

      <div class="wd-stats-card">
        <div class="wc-stat-line"><strong>${owned ? `✨ พลังปัจจุบัน (Lv.${lv}):` : '✨ พลังเมื่อสร้าง (Lv.1):'}</strong> ${stats.summaryText}</div>
        ${nextStats ? `<div class="wc-stat-next">⬆️ อัปเกรด Lv.${lv + 1}: ${nextStats.summaryText}</div>` : ''}
      </div>

      ${
        def.id === 'elemental_prism' && owned
          ? (() => {
              const unlockedEls = wandManager.getUnlockedPrismElements(save);
              const selectedEl = wandManager.getSelectedPrismElement(save);
              return `
                <div class="wc-prism-box">
                  <div class="wcp-head">💎 หัวผลึกธาตุที่เลือก (ปลดธาตุใหม่: 🪙 ${PRISM_ELEMENT_UNLOCK_GOLD.toLocaleString()} + หินธาตุ ×${PRISM_ELEMENT_UNLOCK_STONES})</div>
                  <div class="wcp-grid">
                    ${ALL_12_WAND_ELEMENTS.map((eid) => {
                      const em = ELEMENT_MAP.get(eid);
                      const isUnl = unlockedEls.includes(eid);
                      const isSel = selectedEl === eid;
                      const stCnt = inv.elementStones?.[eid] || 0;
                      return `
                        <button
                          type="button"
                          class="wcp-btn${isSel ? ' active' : ''}${isUnl ? ' is-unlocked' : ' is-locked'}"
                          data-wand-prism-el="${eid}"
                          data-wand-prism-unlocked="${isUnl ? '1' : '0'}"
                          title="${isUnl ? `คลิกเพื่อสลับเป็นธาตุ${em?.name || eid}` : `ปลดล็อกหัวผลึกธาตุ${em?.name || eid} (ใช้ 🪙 ${PRISM_ELEMENT_UNLOCK_GOLD} + หินธาตุ ${stCnt}/${PRISM_ELEMENT_UNLOCK_STONES})`}"
                        >
                          ${em?.icon || '🔮'} ${em?.name || eid}${isUnl ? '' : ' 🔒'}
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              `;
            })()
          : ''
      }

      ${
        !isMax && !isCraftingThis
          ? `
            <div class="wd-materials-section">
              <div class="wd-mat-head">
                <span>📦 ${owned ? `วัตถุดิบอัปเกรด Lv.${lv + 1}` : 'วัตถุดิบหลอมสร้าง'} <small>(แตะวัสดุเพื่อดูแหล่งหาและนำทาง)</small></span>
                ${!owned ? `<span class="wcc-pill is-time" title="ระยะเวลาหลอมสร้าง (ใช้แว่นขยายเร่งเวลา -2 ชม./ชิ้นได้)">⏱️ ใช้เวลาหลอม ${craftHours} ชม.</span>` : ''}
              </div>
              <div class="wd-cost-grid">
                ${costMaterials
                  .map((m) => {
                    const isLack = m.have < m.need;
                    const isInsp = activeInspectMaterialId === m.id;
                    return `
                      <button
                        type="button"
                        class="wd-mat-tile${isLack ? ' is-lack' : ' is-ok'}${isInsp ? ' is-inspecting' : ''}"
                        data-wand-inspect-mat="${m.id}"
                        title="คลิกดูแหล่งหา${m.label}และปุ่มนำทาง"
                      >
                        <span class="wd-mat-ico">${renderResourceIconHtml(m.iconKey, m.fallback, 'wand-inline-res-icon')}</span>
                        <span class="wd-mat-text">
                          <span class="wd-mat-label">${m.label}</span>
                          <strong class="wd-mat-val">${m.displayVal}</strong>
                          <span class="wd-mat-sub">${m.subVal}</span>
                        </span>
                        <span class="wd-mat-q" aria-hidden="true">?</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          `
          : isCraftingThis
            ? `<div class="wc-crafting-note">🔥 กำลังหลอมอยู่ในเตาด้านบน (${craftStatus?.isReady ? 'เสร็จแล้ว!' : formatWandCraftRemaining(craftStatus?.remainingMs || 0)})</div>`
            : '<div class="wc-max-note">🏅 อัปเกรดถึงระดับสูงสุด Lv.5 แล้ว!</div>'
      }

      ${renderMaterialSourceDrawerHtml()}

      <div class="wd-actions">
        ${
          !owned
            ? isCraftingThis
              ? craftStatus?.isReady
                ? `<button type="button" class="wc-btn-claim" data-wand-claim="1">🎁 รับไม้กายสิทธิ์เข้าคลัง!</button>`
                : `<button type="button" class="wc-btn-speedup" data-wand-speedup="1" ${magnifiers > 0 ? '' : 'disabled'}>${renderResourceIconHtml('research_magnifier', '🔍', 'wand-inline-res-icon')} เร่งเวลา -2 ชม. (มี ${magnifiers})</button>`
              : `<button type="button" class="wc-btn-primary" data-wand-craft="${def.id}" ${canAfford && !isOtherCrafting ? '' : 'disabled'}>${isOtherCrafting ? '⏳ รอเตาหลอมว่าง' : `🔨 เริ่มหลอมสร้าง (${craftHours} ชม.)`}</button>`
            : `
              ${
                isEq
                  ? `<button type="button" class="wc-btn-outline" data-wand-equip="">ถอดไม้กายสิทธิ์</button>`
                  : `<button type="button" class="wc-btn-equip" data-wand-equip="${def.id}">🪄 สวมใส่ออกรบ</button>`
              }
              ${
                !isMax
                  ? `<button type="button" class="wc-btn-primary" data-wand-upgrade="${def.id}" ${canAfford ? '' : 'disabled'}>⬆️ อัปเกรดเป็น Lv.${lv + 1}</button>`
                  : ''
              }
            `
        }
      </div>
    </div>
  `;

  return `
    <div class="wand-workshop-wrap">
      <div class="wand-top-strip">
        <div class="wts-materials">
          <button type="button" class="wts-pill is-clickable${activeInspectMaterialId === 'wand_core' ? ' is-active' : ''}" data-wand-inspect-mat="wand_core" title="คลิกเพื่อดูแหล่งหาแก่นไม้โบราณและปุ่มนำทาง">
            ${renderResourceIconHtml('wand_core', '🪵', 'wand-inline-res-icon')} แก่นไม้: <strong>${cores}</strong> <span class="wts-info-mark" aria-hidden="true">?</span>
          </button>
          <button type="button" class="wts-pill is-clickable${activeInspectMaterialId === 'conductor_crystal' ? ' is-active' : ''}" data-wand-inspect-mat="conductor_crystal" title="คลิกเพื่อดูแหล่งหาผลึกวาทยากรและปุ่มนำทาง">
            ${renderResourceIconHtml('conductor_crystal', '💠', 'wand-inline-res-icon')} ผลึก: <strong>${crystals}</strong> <span class="wts-info-mark" aria-hidden="true">?</span>
          </button>
          <button type="button" class="wts-pill is-clickable${activeInspectMaterialId === 'research_magnifier' ? ' is-active' : ''}" data-wand-inspect-mat="research_magnifier" title="คลิกเพื่อดูแหล่งหาแว่นขยายนักวิจัยและปุ่มนำทาง">
            ${renderResourceIconHtml('research_magnifier', '🔍', 'wand-inline-res-icon')} แว่นขยาย: <strong>${magnifiers}</strong> <span class="wts-info-mark" aria-hidden="true">?</span>
          </button>
          <button type="button" class="wts-pill is-clickable${activeInspectMaterialId === 'arcane_dust' ? ' is-active' : ''}" data-wand-inspect-mat="arcane_dust" title="คลิกเพื่อดูแหล่งหาผงมนตราและปุ่มนำทาง">
            ${renderResourceIconHtml('arcane_dust', '✨', 'wand-inline-res-icon')} ผงมนตรา: <strong>${dust}</strong> <span class="wts-info-mark" aria-hidden="true">?</span>
          </button>
          <button type="button" class="wts-pill is-clickable${activeInspectMaterialId === 'gold' ? ' is-active' : ''}" data-wand-inspect-mat="gold" title="คลิกเพื่อดูแหล่งหาทองคำและปุ่มนำทาง">
            ${renderResourceIconHtml('gold', '🪙', 'wand-inline-res-icon')} ทอง: <strong>${gold.toLocaleString()}</strong> <span class="wts-info-mark" aria-hidden="true">?</span>
          </button>
        </div>
        <label class="wts-auto-toggle" title="หากเปิดไว้ ระบบจะโบกไม้กายสิทธิ์ให้อัตโนมัติเมื่อถึงจังหวะวิกฤตหรือเทิร์นที่เหมาะสม">
          <input type="checkbox" id="chk-wand-auto-cast" ${autoWand ? 'checked' : ''} />
          <span>🪄 โบกไม้อัตโนมัติ</span>
        </label>
      </div>

      ${craftingBannerHtml}

      <div class="wand-split-layout">
        <aside class="wand-master-list" role="listbox" aria-label="รายการไม้กายสิทธิ์">
          <div class="wml-header">🪄 ไม้กายสิทธิ์ (${WAND_LIST.filter((w) => wandManager.getWandLevel(w.id, save) > 0).length}/${WAND_LIST.length})</div>
          <div class="wml-items">${iconListHtml}</div>
        </aside>
        <section class="wand-detail-col" aria-label="รายละเอียดไม้กายสิทธิ์">
          ${detailPanelHtml}
        </section>
      </div>
      ${renderWandSummaryModalHtml()}
    </div>
  `;
}

export function bindWandWorkshopEvents(
  container: HTMLElement,
  onUpdate: () => void,
  onNavigateAppTab?: (targetTab: string, payload?: WandNavigatePayload) => void
): void {
  const navigateTo = (targetTab: string, payload?: WandNavigatePayload) => {
    if (!targetTab) return;
    audioManager.playSfx('sfx_ui_click');
    if (onNavigateAppTab) {
      onNavigateAppTab(targetTab, payload);
    } else if (globalWandNavigateHandler) {
      globalWandNavigateHandler(targetTab, payload);
    }
  };

  // เลือกไม้กายสิทธิ์จากแถบไอคอนด้านซ้าย
  container.querySelectorAll<HTMLButtonElement>('[data-wand-select]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wid = btn.dataset.wandSelect as WandId | undefined;
      if (!wid || wid === selectedWandId) return;
      audioManager.playSfx('sfx_ui_click');
      selectedWandId = wid;
      activeInspectMaterialId = null;
      onUpdate();
    });
  });

  // คลิกวัสดุเพื่อเปิด/ปิดแถบแหล่งหาและปุ่มนำทาง
  container.querySelectorAll<HTMLButtonElement>('[data-wand-inspect-mat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const matId = btn.dataset.wandInspectMat || '';
      if (!matId) return;
      audioManager.playSfx('sfx_ui_click');
      activeInspectMaterialId = activeInspectMaterialId === matId ? null : matId;
      onUpdate();
    });
  });

  container.querySelector('#btn-wand-source-close')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    activeInspectMaterialId = null;
    onUpdate();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-wand-goto-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.wandGotoTab;
      if (!tab) return;
      const payload: WandNavigatePayload = {
        shopTab: btn.dataset.wandShopTab as WandNavigatePayload['shopTab'],
        shopItemId: btn.dataset.wandShopItem || undefined,
        pvpItemId: btn.dataset.wandPvpItem || undefined,
      };
      activeInspectMaterialId = null;
      navigateTo(tab, payload);
    });
  });

  container.querySelector<HTMLInputElement>('#chk-wand-auto-cast')?.addEventListener('change', (e) => {
    wandManager.setAutoCastWandEnabled((e.currentTarget as HTMLInputElement).checked);
    onUpdate();
  });

  const closeWandSummary = () => {
    activeWandSummary = null;
    onUpdate();
  };
  container.querySelector('#btn-wand-summary-close')?.addEventListener('click', closeWandSummary);
  container.querySelector('#btn-wand-summary-ok')?.addEventListener('click', closeWandSummary);
  const wandSumBackdrop = container.querySelector('#wand-summary-modal-backdrop');
  wandSumBackdrop?.addEventListener('click', (e) => {
    if (e.target === wandSumBackdrop) closeWandSummary();
  });
  container.querySelector<HTMLButtonElement>('#btn-wand-summary-equip')?.addEventListener('click', (e) => {
    const wid = (e.currentTarget as HTMLButtonElement).dataset.wandId as WandId | undefined;
    if (wid) {
      const eqRes = wandManager.equipWand(wid);
      showToast(eqRes.message, eqRes.success ? 'success' : 'error');
    }
    activeWandSummary = null;
    onUpdate();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-wand-craft]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.wandCraft as WandId;
      if (!id) return;
      const res = wandManager.craftWand(id);
      if (res.success) {
        const hrs = Math.round(getWandCraftDurationMs(id) / (60 * 60 * 1000));
        const st = getWandScaledStats(id, 1);
        activeWandSummary = {
          wandId: id,
          title: 'เริ่มหลอมสร้างไม้กายสิทธิ์',
          badgeText: '🔥 กำลังหลอม',
          headline: `นำเข้าเตาหลอมเรียบร้อยแล้ว (ใช้เวลา ${hrs} ชม.)`,
          rows: [
            { label: 'ระยะเวลาหลอม', value: `${hrs} ชั่วโมง`, accent: 'info' },
            { label: 'พลังเมื่อเสร็จ (Lv.1)', value: st.summaryText },
            { label: 'เร่งเวลาได้', value: 'ใช้แว่นขยายนักวิจัย (-2 ชม./ชิ้น)' },
          ],
        };
      } else {
        showToast(res.message, 'error');
      }
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-wand-upgrade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.wandUpgrade as WandId;
      if (!id) return;
      const oldLv = wandManager.getWandLevel(id);
      const res = wandManager.upgradeWand(id);
      if (res.success) {
        const newLv = wandManager.getWandLevel(id);
        const st = getWandScaledStats(id, Math.max(1, newLv));
        activeWandSummary = {
          wandId: id,
          title: 'อัปเกรดไม้กายสิทธิ์สำเร็จ!',
          badgeText: `Lv.${oldLv} → Lv.${newLv}`,
          headline: `เสริมพลังไม้กายสิทธิ์เป็น Lv.${newLv} เรียบร้อย`,
          rows: [
            { label: 'ระดับ', value: `Lv.${oldLv} → Lv.${newLv}`, accent: 'success' },
            { label: 'พลังปัจจุบัน', value: st.summaryText, accent: 'success' },
          ],
        };
      } else {
        showToast(res.message, 'error');
      }
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-wand-equip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = (btn.dataset.wandEquip || '') as WandId | '';
      const res = wandManager.equipWand(id ? id : null);
      showToast(res.message, res.success ? 'success' : 'error');
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-wand-speedup]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const count = Math.max(1, Number(btn.dataset.wandSpeedup || 1));
      const res = wandManager.speedUpCrafting(count);
      showToast(res.message, res.success ? 'success' : 'error');
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-wand-claim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const res = wandManager.claimCraftedWand();
      if (res.success && res.wandId) {
        const st = getWandScaledStats(res.wandId, 1);
        const isAlreadyEq = wandManager.getEquippedWand()?.wandId === res.wandId;
        activeWandSummary = {
          wandId: res.wandId,
          title: 'หลอมสร้างไม้กายสิทธิ์สำเร็จ!',
          badgeText: '✨ ได้รับ Lv.1',
          headline: 'ไม้กายสิทธิ์ถูกเพิ่มเข้าสู่คลังพร้อมใช้งานแล้ว',
          rows: [
            { label: 'ระดับเริ่มต้น', value: `Lv.1 / ${WAND_MAX_LEVEL}`, accent: 'success' },
            { label: 'พลังของไม้กายสิทธิ์', value: st.summaryText, accent: 'success' },
          ],
          canQuickEquip: !isAlreadyEq,
        };
      } else {
        showToast(res.message, 'error');
      }
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-wand-prism-el]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const eid = btn.dataset.wandPrismEl;
      const isUnl = btn.dataset.wandPrismUnlocked === '1';
      if (!eid) return;
      const res = isUnl ? wandManager.selectPrismElement(eid) : wandManager.unlockPrismElement(eid);
      showToast(res.message, res.success ? 'success' : 'error');
      onUpdate();
    });
  });

  // นับถอยหลังเวลาหลอมสร้างแบบเรียลไทม์ทุก 1 วินาที (หยุดอัตโนมัติเมื่อปิดหน้า)
  const banner = container.querySelector<HTMLElement>('.wand-crafting-banner');
  if (banner && typeof window !== 'undefined') {
    const tick = window.setInterval(() => {
      if (!document.body.contains(banner)) {
        window.clearInterval(tick);
        return;
      }
      const st = wandManager.getCraftingStatus();
      if (!st) {
        window.clearInterval(tick);
        return;
      }
      if (st.isReady && !banner.classList.contains('is-ready')) {
        window.clearInterval(tick);
        onUpdate();
        return;
      }
      const timerEl = banner.querySelector<HTMLElement>('[data-wand-craft-timer]');
      const pctEl = banner.querySelector<HTMLElement>('[data-wand-craft-pct]');
      const barEl = banner.querySelector<HTMLElement>('[data-wand-craft-bar]');
      if (timerEl) timerEl.textContent = st.isReady ? '🎉 พร้อมรับเข้าคลังแล้ว!' : `⏱️ เหลือเวลา: ${formatWandCraftRemaining(st.remainingMs)}`;
      if (pctEl) pctEl.textContent = `${st.progressPct}%`;
      if (barEl) barEl.style.width = `${st.progressPct}%`;
    }, 1000);
  }
}

/** เปิดหน้าต่างเลือก/สร้าง/อัปเกรดไม้กายสิทธิ์อย่างรวดเร็วจากหน้าก่อนต่อสู้ (Briefing) */
export function openWandQuickModal(onChanged?: () => void): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('wand-quick-modal-backdrop');
  if (existing) existing.remove();

  const backdrop = document.createElement('div');
  backdrop.id = 'wand-quick-modal-backdrop';
  backdrop.className = 'modal-backdrop wand-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'ไม้กายสิทธิ์วาทยากร');

  const mount = () => {
    backdrop.innerHTML = `
      <div class="wand-modal-card wand-modal-wide">
        <div class="wand-modal-head">
          <h3>🪄 ไม้กายสิทธิ์วาทยากร (ควบคุม Smart Combat AI)</h3>
          <button type="button" class="ppm-close-btn" id="btn-wand-modal-close" aria-label="ปิด">✕</button>
        </div>
        <div class="wand-modal-body">
          ${renderWandWorkshopHtml()}
        </div>
      </div>
    `;
    backdrop.querySelector('#btn-wand-modal-close')?.addEventListener('click', () => backdrop.remove());
    bindWandWorkshopEvents(
      backdrop,
      () => {
        mount();
        onChanged?.();
      },
      (targetTab, payload) => {
        backdrop.remove();
        globalWandNavigateHandler?.(targetTab, payload);
      }
    );
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.remove();
  });

  mount();
  document.body.appendChild(backdrop);
}
