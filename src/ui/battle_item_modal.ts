/**
 * Battle Held Item Manager & Picker Modals (🎒 หน้าต่างจัดการยุทธภัณฑ์ถือต่อสู้)
 * - openHeroHeldItemPickerModal: เลือก/ถอดไอเท็มถือต่อสู้ให้สัตว์เลี้ยง 1 ตัว (เรียกได้จากหน้าสัตว์เลี้ยงและหน้า Briefing)
 * - openTeamHeldItemsManagerModal: หน้าจัดการกระเป๋ายุทธภัณฑ์รวมทั้งทีมในหน้าเดียว + ตั้งค่า Auto-Restock / สงวนของในด่าน 3★
 */

import { saveManager } from '../engine/save_manager';
import { getAllHeroes } from '../engine/combat';
import {
  BATTLE_ITEM_LIST,
  getBattleItemDef,
  renderBattleItemIconHtml,
  type BattleItemId,
} from '../engine/battle_items';
import { showToast } from './toast';

const HERO_MAP = new Map(getAllHeroes().map(h => [h.id, h]));

function renderHeldItemOptionCardHtml(
  itemId: BattleItemId,
  isSelected: boolean
): string {
  const def = getBattleItemDef(itemId)!;
  const stock = saveManager.getBattleItemCount(itemId);
  const outOfStock = !isSelected && stock <= 0;
  return `
    <button
      type="button"
      class="bhi-item-card${isSelected ? ' is-selected' : ''}${outOfStock ? ' is-empty' : ''} is-cat-${def.category}"
      data-pick-battle-item="${itemId}"
      title="${def.description}"
    >
      <div class="bhi-card-top">
        <span class="bhi-card-icon">${renderBattleItemIconHtml(itemId, 'bhi-icon-img')}</span>
        <div class="bhi-card-meta">
          <div class="bhi-card-name">${def.name}</div>
          <div class="bhi-card-cat">${def.categoryLabel}</div>
        </div>
        <span class="bhi-stock-pill${outOfStock ? ' is-zero' : ''}">${isSelected ? `กำลังถือ • คลัง ×${stock}` : `คงเหลือ ×${stock}`}</span>
      </div>
      <div class="bhi-card-trigger">⏱️ ${def.triggerText}</div>
      <div class="bhi-card-effect">✨ ${def.effectText}</div>
    </button>
  `;
}

/** เปิดหน้าต่างเลือกไอเท็มถือต่อสู้ให้สัตว์เลี้ยง 1 ตัว */
export function openHeroHeldItemPickerModal(
  heroId: string,
  onChanged: () => void
): void {
  const existing = document.getElementById('battle-held-item-picker-backdrop');
  if (existing) existing.remove();

  const meta = HERO_MAP.get(heroId);
  const currentId = saveManager.getHeroHeldItem(heroId);

  const ownedBattleItems = BATTLE_ITEM_LIST.filter(
    bi => saveManager.getBattleItemCount(bi.id) > 0 || bi.id === currentId
  );
  const itemsContentHtml = ownedBattleItems.length > 0
    ? `
      <div class="bhi-items-grid">
        ${ownedBattleItems.map(bi => renderHeldItemOptionCardHtml(bi.id, currentId === bi.id)).join('')}
      </div>
    `
    : `
      <div class="res-item-empty-state">
        <div class="ries-icon">🎒</div>
        <div class="ries-title">ยังไม่มีไอเท็มยุทธภัณฑ์ในคลัง</div>
        <div class="ries-sub">สามารถซื้อไอเท็มถือต่อสู้ด้วยเหรียญทองได้ที่ <strong>🏪 ร้านเสบียง / ตลาดมืด</strong></div>
      </div>
    `;

  const backdrop = document.createElement('div');
  backdrop.id = 'battle-held-item-picker-backdrop';
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="bhi-modal-card">
      <div class="bhi-modal-head">
        <h3>🎒 เลือกยุทธภัณฑ์ถือต่อสู้ — ${meta?.name || heroId}</h3>
        <button type="button" class="btn-modal-close" id="btn-close-bhi-picker">✕</button>
      </div>
      <div class="bhi-modal-body">
        <div class="bhi-info-note">
          💡 ทำงานอัตโนมัติ <strong>1 ครั้ง/ไฟต์</strong> (ไม่เสียเทิร์น) • หักจากคลังทันทีเมื่อติดตั้ง (ถอดออกคืนเข้าคลัง) • ซื้อเพิ่มได้ด้วยเหรียญทองใน <strong>🏪 ร้านเสบียง / ตลาดมืด</strong>
        </div>
        ${itemsContentHtml}
      </div>
      <div class="bhi-modal-foot">
        ${currentId ? `<button type="button" class="btn btn-sm btn-outline" id="btn-bhi-unequip">🗑️ ถอดออก (ไม่ถือไอเท็ม)</button>` : '<span></span>'}
        <button type="button" class="btn btn-sm btn-outline" id="btn-bhi-close-foot">ปิด</button>
      </div>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('#btn-close-bhi-picker')?.addEventListener('click', close);
  backdrop.querySelector('#btn-bhi-close-foot')?.addEventListener('click', close);

  backdrop.querySelector('#btn-bhi-unequip')?.addEventListener('click', () => {
    const prevDef = getBattleItemDef(currentId);
    saveManager.setHeroHeldItem(heroId, null);
    showToast(
      prevDef
        ? `ถอด [${prevDef.name}] ออกจาก [${meta?.name || heroId}] และคืนเข้าคลัง +1 แล้ว`
        : `ถอดยุทธภัณฑ์ออกจาก [${meta?.name || heroId}] แล้ว`,
      'info'
    );
    close();
    onChanged();
  });

  backdrop.querySelectorAll<HTMLButtonElement>('[data-pick-battle-item]').forEach(btn => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.pickBattleItem as BattleItemId;
      const def = getBattleItemDef(itemId);
      if (!def) return;
      if (itemId === currentId) {
        close();
        return;
      }
      const ok = saveManager.setHeroHeldItem(heroId, itemId);
      if (!ok) {
        showToast(`❌ ไอเท็ม [${def.name}] ในคลังไม่เพียงพอ (แวะซื้อเพิ่มได้ที่ร้านเสบียง!)`, 'error');
        return;
      }
      const stock = saveManager.getBattleItemCount(itemId);
      showToast(
        `🎒 ติดตั้ง [${def.name}] ให้ ${meta?.name || heroId} แล้ว (หัก -1 • คลังคงเหลือ ×${stock})`,
        'success'
      );
      close();
      onChanged();
    });
  });

  document.body.appendChild(backdrop);
}

/** เปิดหน้าต่างจัดการกระเป๋ายุทธภัณฑ์รวมทั้งทีมในหน้าเดียว */
export function openTeamHeldItemsManagerModal(onChanged: () => void): void {
  const existing = document.getElementById('team-held-items-manager-backdrop');
  if (existing) existing.remove();

  const renderInner = () => {
    const save = saveManager.getData();
    const activeIds = new Set<string>([
      save.activeTeam1v1?.mainHeroId,
      save.activeTeam1v1?.backupHeroId,
      save.activeTeam2v2?.slot0?.heroId,
      save.activeTeam2v2?.slot1?.heroId,
      save.activeTeam3v3?.slot0?.heroId,
      save.activeTeam3v3?.slot1?.heroId,
      save.activeTeam3v3?.slot2?.heroId,
      save.activeTeam4v4?.slot0?.heroId,
      save.activeTeam4v4?.slot1?.heroId,
      save.activeTeam4v4?.slot2?.heroId,
      save.activeTeam4v4?.slot3?.heroId,
    ].filter(Boolean) as string[]);

    const ownedIds = Object.keys(save.ownedHeroes).sort((a, b) => {
      const aAct = activeIds.has(a) ? 0 : 1;
      const bAct = activeIds.has(b) ? 0 : 1;
      if (aAct !== bAct) return aAct - bAct;
      return (save.ownedHeroes[b]?.level || 1) - (save.ownedHeroes[a]?.level || 1);
    });

    const rowsHtml = ownedIds.map(hid => {
      const meta = HERO_MAP.get(hid);
      const owned = save.ownedHeroes[hid];
      const heldId = saveManager.getHeroHeldItem(hid);
      const heldDef = getBattleItemDef(heldId);
      const heldStock = heldId ? saveManager.getBattleItemCount(heldId) : 0;
      const isAct = activeIds.has(hid);
      return `
        <div class="bhi-team-row${isAct ? ' is-active-team' : ''}">
          <div class="bhi-tr-hero">
            <span class="bhi-tr-name">${meta?.name || hid}</span>
            <span class="bhi-tr-sub">Lv.${owned?.level || 1}${isAct ? ' • ⚔️ ทีมหลัก' : ''}</span>
          </div>
          <div class="bhi-tr-slot">
            ${
              heldDef
                ? `<span class="bhi-equipped-pill">${renderBattleItemIconHtml(heldDef.id, 'bhi-mini-icon')} <strong>${heldDef.name}</strong> (คลัง ×${heldStock})</span>`
                : '<span class="bhi-none-pill">ยังไม่ได้ถือไอเท็ม</span>'
            }
            <button type="button" class="btn btn-xs btn-outline btn-bhi-change-hero" data-hero-id="${hid}">🎒 เปลี่ยน</button>
          </div>
        </div>
      `;
    }).join('');

    const ownedStockItems = BATTLE_ITEM_LIST.filter(bi => saveManager.getBattleItemCount(bi.id) > 0);
    const stockChipsHtml = ownedStockItems.length > 0
      ? ownedStockItems.map(bi => {
          const cnt = saveManager.getBattleItemCount(bi.id);
          return `<span class="bhi-inv-chip" title="${bi.description}">${renderBattleItemIconHtml(bi.id, 'bhi-mini-icon')} ${bi.name} <strong>×${cnt}</strong></span>`;
        }).join('')
      : '<span class="bhi-none-pill">ยังไม่มีไอเท็มยุทธภัณฑ์ในคลัง</span>';

    return `
      <div class="bhi-modal-card is-wide">
        <div class="bhi-modal-head">
          <h3>🎒 จัดกระเป๋ายุทธภัณฑ์ต่อสู้ทั้งทีม</h3>
          <button type="button" class="btn-modal-close" id="btn-close-bhi-manager">✕</button>
        </div>
        <div class="bhi-modal-body">
          <div class="bhi-toggles-bar">
            <label class="bhi-chk-label" title="เมื่อเปิดไว้ ระบบจะงดใช้ไอเท็มสิ้นเปลืองในด่านเนื้อเรื่องที่ผ่าน 3 ดาวแล้ว เพื่อไม่ให้เปลืองตอนฟาร์มซ้ำ">
              <input type="checkbox" id="chk-bhi-conserve" ${saveManager.isConserveBattleItemsEnabled() ? 'checked' : ''} />
              <span>🔒 สงวนไว้ใช้เฉพาะด่านท้าทาย (งดใช้ในด่าน 3★ ที่ฟาร์มซ้ำ)</span>
            </label>
            <label class="bhi-chk-label" title="หากคลังยังมีของอยู่ จะคงการสวมใส่ไอเท็มชนิดเดิมไว้ให้โดยอัตโนมัติหลังใช้ไปในไฟต์">
              <input type="checkbox" id="chk-bhi-autorestock" ${saveManager.isAutoRestockBattleItemsEnabled() ? 'checked' : ''} />
              <span>🔄 เติมจากคลังอัตโนมัติ</span>
            </label>
          </div>
          <div class="bhi-stock-summary">${stockChipsHtml}</div>
          <div class="bhi-team-list">${rowsHtml}</div>
        </div>
        <div class="bhi-modal-foot">
          <span class="bhi-foot-hint">🏪 ซื้อยุทธภัณฑ์เพิ่มด้วยเหรียญทองได้ที่แท็บ <strong>ร้านเสบียง / ตลาดมืด</strong></span>
          <button type="button" class="btn btn-sm btn-primary" id="btn-bhi-manager-done">เสร็จสิ้น</button>
        </div>
      </div>
    `;
  };

  const backdrop = document.createElement('div');
  backdrop.id = 'team-held-items-manager-backdrop';
  backdrop.className = 'modal-backdrop';

  const mount = () => {
    backdrop.innerHTML = renderInner();
    const close = () => {
      backdrop.remove();
      onChanged();
    };
    backdrop.querySelector('#btn-close-bhi-manager')?.addEventListener('click', close);
    backdrop.querySelector('#btn-bhi-manager-done')?.addEventListener('click', close);
    backdrop.querySelector<HTMLInputElement>('#chk-bhi-conserve')?.addEventListener('change', (e) => {
      saveManager.setConserveBattleItemsEnabled((e.currentTarget as HTMLInputElement).checked);
    });
    backdrop.querySelector<HTMLInputElement>('#chk-bhi-autorestock')?.addEventListener('change', (e) => {
      saveManager.setAutoRestockBattleItemsEnabled((e.currentTarget as HTMLInputElement).checked);
    });
    backdrop.querySelectorAll<HTMLButtonElement>('.btn-bhi-change-hero').forEach(btn => {
      btn.addEventListener('click', () => {
        const hid = btn.dataset.heroId;
        if (!hid) return;
        openHeroHeldItemPickerModal(hid, () => {
          mount();
        });
      });
    });
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      backdrop.remove();
      onChanged();
    }
  });

  mount();
  document.body.appendChild(backdrop);
}

