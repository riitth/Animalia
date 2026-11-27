/**
 * Conductor's Wand Workshop & Quick Equip UI (🪄 หน้าโรงหลอม & หน้าต่างเลือกไม้กายสิทธิ์วาทยากร)
 *
 * - renderWandWorkshopHtml / bindWandWorkshopEvents: แท็บ "🪄 ไม้กายสิทธิ์" ในโรงหลอม (Workshop)
 * - openWandQuickModal: หน้าต่างเลือกสวมใส่/สร้าง/อัปเกรดไม้กายสิทธิ์อย่างรวดเร็วจากหน้าก่อนเริ่มต่อสู้ (Briefing)
 */

import elementsData from '../data/elements.json';
import { saveManager } from '../engine/save_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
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

  const cardsHtml = WAND_LIST.map((def) => {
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

    const canAfford =
      gold >= cost.gold &&
      cores >= cost.wandCores &&
      crystals >= cost.conductorCrystals &&
      dust >= cost.arcaneDust &&
      elStock >= cost.elementStones;

    return `
      <div class="wand-card${owned ? ' is-owned' : ''}${isEq ? ' is-equipped' : ''}${isCraftingThis ? ' is-crafting' : ''}" style="--wand-accent:${def.accentColor};">
        <div class="wc-top">
          <span class="wc-icon">${renderWandIconHtml(def.id, 'wc-icon-img')}</span>
          <div class="wc-title-col">
            <div class="wc-name-row">
              <strong>${def.name}</strong>
              ${
                owned
                  ? `<span class="wc-lv-pill">Lv.${lv}/${WAND_MAX_LEVEL}</span>`
                  : isCraftingThis
                    ? `<span class="wc-lv-pill is-crafting">${craftStatus?.isReady ? '✨ พร้อมรับ!' : '🔥 กำลังหลอม...'}</span>`
                    : '<span class="wc-lv-pill is-unowned">ยังไม่สร้าง</span>'
              }
              ${isEq ? '<span class="wc-eq-pill">✓ สวมใส่อยู่</span>' : ''}
            </div>
            <div class="wc-cmd">🎵 ${def.commandName}</div>
          </div>
        </div>

        <p class="wc-desc">${def.description}</p>
        <div class="wc-stats-box">
          <div class="wc-stat-line"><strong>${owned ? `ผล Lv.${lv}:` : 'ผลเมื่อสร้าง (Lv.1):'}</strong> ${stats.summaryText}</div>
          ${nextStats ? `<div class="wc-stat-next">⬆️ Lv.${lv + 1}: ${nextStats.summaryText}</div>` : ''}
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
              <div class="wc-cost-row">
                <span class="wcc-pill${gold >= cost.gold ? '' : ' is-lack'}">${renderResourceIconHtml('gold', '🪙', 'wand-inline-res-icon')} ${cost.gold.toLocaleString()}</span>
                <span class="wcc-pill${cores >= cost.wandCores ? '' : ' is-lack'}">${renderResourceIconHtml('wand_core', '🪵', 'wand-inline-res-icon')} ${cost.wandCores}/${cores}</span>
                <span class="wcc-pill${crystals >= cost.conductorCrystals ? '' : ' is-lack'}">${renderResourceIconHtml('conductor_crystal', '💠', 'wand-inline-res-icon')} ${cost.conductorCrystals}/${crystals}</span>
                <span class="wcc-pill${dust >= cost.arcaneDust ? '' : ' is-lack'}">${renderResourceIconHtml('arcane_dust', '✨', 'wand-inline-res-icon')} ${cost.arcaneDust}</span>
                <span class="wcc-pill${elStock >= cost.elementStones ? '' : ' is-lack'}">${renderResourceIconHtml(`el_stone_${def.element}`, el?.icon || '🔮', 'wand-inline-res-icon')} ${cost.elementStones}/${elStock}</span>
                ${!owned ? `<span class="wcc-pill is-time" title="ระยะเวลาหลอมสร้าง (ใช้แว่นขยายเร่งเวลา -2 ชม./ชิ้นได้)">⏱️ ${craftHours} ชม.</span>` : ''}
              </div>
            `
            : isCraftingThis
              ? `<div class="wc-crafting-note">🔥 กำลังหลอมอยู่ในเตาด้านบน (${craftStatus?.isReady ? 'เสร็จแล้ว!' : formatWandCraftRemaining(craftStatus?.remainingMs || 0)})</div>`
              : '<div class="wc-max-note">🏅 อัปเกรดถึงระดับสูงสุด Lv.5 แล้ว!</div>'
        }

        <div class="wc-actions">
          ${
            !owned
              ? isCraftingThis
                ? craftStatus?.isReady
                  ? `<button type="button" class="wc-btn-claim" data-wand-claim="1">🎁 รับไม้กายสิทธิ์เข้าคลัง!</button>`
                  : `<button type="button" class="wc-btn-speedup" data-wand-speedup="1" ${magnifiers > 0 ? '' : 'disabled'}>${renderResourceIconHtml('research_magnifier', '🔍', 'wand-inline-res-icon')} เร่งเวลา -2 ชม. (มี ${magnifiers})</button>`
                : `<button type="button" class="wc-btn-primary" data-wand-craft="${def.id}" ${canAfford && !isOtherCrafting ? '' : 'disabled'}>${isOtherCrafting ? '⏳ รอเตาหลอมว่าง' : `🔨 เริ่มหลอม (${craftHours} ชม.)`}</button>`
              : `
                ${
                  isEq
                    ? `<button type="button" class="wc-btn-outline" data-wand-equip="">ถอดออก</button>`
                    : `<button type="button" class="wc-btn-equip" data-wand-equip="${def.id}">🪄 สวมใส่</button>`
                }
                ${
                  !isMax
                    ? `<button type="button" class="wc-btn-primary" data-wand-upgrade="${def.id}" ${canAfford ? '' : 'disabled'}>⬆️ อัปเกรด Lv.${lv + 1}</button>`
                    : ''
                }
              `
          }
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="wand-workshop-wrap">
      <div class="wand-top-strip">
        <div class="wts-materials">
          <span class="wts-pill" title="หาได้จากศูนย์สำรวจ (ป่าโบราณ/ซากโบราณ) และร้านเสบียง">${renderResourceIconHtml('wand_core', '🪵', 'wand-inline-res-icon')} แก่นไม้โบราณ: <strong>${cores}</strong></span>
          <span class="wts-pill" title="หาได้จากร้านพรีเมียม / หอคอย / Boss Rush">${renderResourceIconHtml('conductor_crystal', '💠', 'wand-inline-res-icon')} ผลึกวาทยากร: <strong>${crystals}</strong></span>
          <span class="wts-pill" title="ใช้เร่งเวลาหลอมสร้างไม้กายสิทธิ์ -2 ชั่วโมง/ชิ้น">${renderResourceIconHtml('research_magnifier', '🔍', 'wand-inline-res-icon')} แว่นขยาย: <strong>${magnifiers}</strong></span>
          <span class="wts-pill">${renderResourceIconHtml('arcane_dust', '✨', 'wand-inline-res-icon')} ผงมนตรา: <strong>${dust}</strong></span>
          <span class="wts-pill">${renderResourceIconHtml('gold', '🪙', 'wand-inline-res-icon')} ทอง: <strong>${gold.toLocaleString()}</strong></span>
        </div>
        <label class="wts-auto-toggle" title="หากเปิดไว้ ระบบจะโบกไม้กายสิทธิ์ให้อัตโนมัติเมื่อถึงจังหวะวิกฤตหรือเทิร์นที่เหมาะสม">
          <input type="checkbox" id="chk-wand-auto-cast" ${autoWand ? 'checked' : ''} />
          <span>🪄 โบกไม้อัตโนมัติเมื่อถึงจังหวะเหมาะสม</span>
        </label>
      </div>

      ${craftingBannerHtml}

      <div class="wand-cards-grid">${cardsHtml}</div>
    </div>
  `;
}

export function bindWandWorkshopEvents(container: HTMLElement, onUpdate: () => void): void {
  container.querySelector<HTMLInputElement>('#chk-wand-auto-cast')?.addEventListener('change', (e) => {
    wandManager.setAutoCastWandEnabled((e.currentTarget as HTMLInputElement).checked);
    onUpdate();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-wand-craft]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.wandCraft as WandId;
      if (!id) return;
      const res = wandManager.craftWand(id);
      showToast(res.message, res.success ? 'success' : 'error');
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-wand-upgrade]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.wandUpgrade as WandId;
      if (!id) return;
      const res = wandManager.upgradeWand(id);
      showToast(res.message, res.success ? 'success' : 'error');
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
      showToast(res.message, res.success ? 'success' : 'error');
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
      <div class="wand-modal-card">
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
    bindWandWorkshopEvents(backdrop, () => {
      mount();
      onChanged?.();
    });
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.remove();
  });

  mount();
  document.body.appendChild(backdrop);
}

