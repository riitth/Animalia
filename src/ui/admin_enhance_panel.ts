/**
 * Admin Enhance Rate Settings Panel (⚒️ ตั้งค่าเรทการตีบวกอุปกรณ์)
 *
 * ปรับโอกาสสำเร็จแต่ละขั้น (+0→+1 ถึง +11→+12), โบนัสอีเวนต์รวม,
 * แต้ม Pity สะสม, โบนัสแร่เสริมโชค และโหมด No-Downgrade Event ได้ทันทีจากหลังบ้าน
 */

import {
  getEnhanceRateConfig,
  saveEnhanceRateConfig,
  resetEnhanceRateConfig,
  ENHANCE_SAFETY_CHECKPOINTS,
  type EnhanceRateConfig,
} from '../engine/equipment_manager';
import { audioManager } from '../engine/audio_manager';
import { pushAdminLiveConfig, renderLiveConfigCloudBannerHtml } from '../engine/live_config_service';
import { showToast } from './toast';

export function renderAdminEnhancePanelHtml(): string {
  const cfg = getEnhanceRateConfig();

  const rowsHtml = Array.from({ length: 12 }, (_, lv) => {
    const basePct = cfg.baseRatesPct[lv] ?? 15;
    const effPct = Math.max(1, Math.min(100, basePct + cfg.globalBonusPct));
    const isCheckpoint = ENHANCE_SAFETY_CHECKPOINTS.includes(lv);
    const isSafeFromDrop = !cfg.allowDowngradeOnFail || lv <= 3 || isCheckpoint;
    const riskBadge = !cfg.allowDowngradeOnFail
      ? '<span style="color:#15803d;font-weight:800;">🛡️ อีเวนต์ไม่ลดระดับ</span>'
      : lv <= 2
        ? '<span style="color:#15803d;font-weight:700;">🟢 ปลอดภัย 100%</span>'
        : isCheckpoint
          ? `<span style="color:#0369a1;font-weight:800;">🛡️ จุดปลอดภัย (+${lv})</span>`
          : '<span style="color:#b45309;font-weight:700;">⚠️ พลาดลด -1 ขั้น</span>';

    const unlockNote =
      lv === 2 ? '✨ ปลดช่องมนตรา 1' :
      lv === 5 ? '✨ ปลดช่องมนตรา 2' :
      lv === 8 ? '✨ ปลดช่องมนตรา 3' :
      lv === 11 ? '👑 ปลดช่องมนตรา 4 (MAX)' : '—';

    return `
      <tr>
        <td class="adm-diff-band-lbl"><strong>+${lv} ➜ +${lv + 1}</strong></td>
        <td>
          <input
            type="number"
            min="1"
            max="100"
            step="1"
            class="adm-diff-num"
            data-enh-lv="${lv}"
            value="${basePct}"
          /> %
        </td>
        <td>
          <strong class="adm-enh-eff-preview" data-enh-eff="${lv}" style="color:${effPct >= 70 ? '#15803d' : effPct >= 40 ? '#b45309' : '#b91c1c'};">
            ${effPct}%
          </strong>
        </td>
        <td>${riskBadge}</td>
        <td style="font-size:0.74rem;color:${isSafeFromDrop ? '#4a3527' : '#7c2d12'};">${unlockNote}</td>
      </tr>
    `;
  }).join('');

  return `
    <div class="admin-diff-panel" id="admin-enhance-panel">
      ${renderLiveConfigCloudBannerHtml('enhance_rates')}
      <div class="adm-diff-header">
        <div>
          <h3>⚒️ ตั้งค่าเรทการตีบวกเครื่องประดับ (Enhance Rate Tuner)</h3>
          <p>ปรับโอกาสสำเร็จของแต่ละขั้น (+0 ถึง +12), โบนัสอีเวนต์ตีบวก, แต้ม Pity และกฎกันลดระดับได้ทันที มีผลกับโรงตีเหล็กทันที!</p>
        </div>
        <div class="adm-diff-header-actions">
          <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-adm-enh-copy">📋 คัดลอก JSON</button>
          <button type="button" class="btn btn-sm btn-outline-danger" id="btn-adm-enh-reset">🔄 คืนค่าเริ่มต้น</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-adm-enh-save">💾 บันทึกเรทตีบวก</button>
        </div>
      </div>

      <!-- Quick Presets & Global Modifiers -->
      <div class="adm-diff-card">
        <div class="adm-diff-card-title">🎉 พรีเซ็ตอีเวนต์ตีบวก &amp; ตัวแปรระบบ</div>
        <div class="adm-diff-presets-row">
          <button type="button" class="btn btn-xs btn-outline-secondary" data-enh-preset="default">⚖️ มาตรฐาน (0%)</button>
          <button type="button" class="btn btn-xs btn-outline-secondary" data-enh-preset="event10">🎉 อีเวนต์ตีบวก (+10%)</button>
          <button type="button" class="btn btn-xs btn-outline-secondary" data-enh-preset="festival20">🌟 เทศกาลสุดปัง (+20% &amp; ไม่ลดขั้น)</button>
          <button type="button" class="btn btn-xs btn-outline-secondary" data-enh-preset="hardcore">🔥 สายโหด (-10%)</button>
        </div>

        <div class="adm-diff-global-grid">
          <label class="adm-diff-field is-wide">
            <span>โบนัสโอกาสตีบวกรวมทุกขั้น (Event Bonus): <strong id="adm-enh-bonus-val">${cfg.globalBonusPct >= 0 ? `+${cfg.globalBonusPct}` : cfg.globalBonusPct}%</strong></span>
            <input type="range" id="adm-enh-bonus-range" min="-30" max="50" step="5" value="${cfg.globalBonusPct}" />
            <small>บวก/ลบเปอร์เซ็นต์สำเร็จให้ทุกขั้นทันที (จำกัดผลลัพธ์สุทธิระหว่าง 1%–100%)</small>
          </label>

          <label class="adm-diff-field">
            <span>🍀 โบนัส Pity ต่อครั้งที่พลาด (%)</span>
            <input type="number" id="adm-enh-pity" min="0" max="50" step="1" value="${cfg.pityStepPct}" />
            <small>ค่าเริ่มต้น: +5% ทุกครั้งที่ตีพลาด</small>
          </label>

          <label class="adm-diff-field">
            <span>🌟 โบนัสแร่เสริมโชค (%)</span>
            <input type="number" id="adm-enh-luck-ore" min="0" max="60" step="1" value="${cfg.luckOreBonusPct}" />
            <small>ค่าเริ่มต้น: +15% เมื่อใช้แร่เสริมโชค</small>
          </label>

          <label class="adm-diff-check-field">
            <input type="checkbox" id="adm-enh-no-downgrade" ${!cfg.allowDowngradeOnFail ? 'checked' : ''} />
            <span>
              <strong>🛡️ เปิดโหมด “ตีพลาดไม่ลดระดับ” (No-Downgrade Event)</strong>
              <small>เมื่อติ๊กเปิด ระดับตีบวกจะไม่ลดลงแม้ตีพลาดในทุกขั้น</small>
            </span>
          </label>
        </div>
      </div>

      <!-- Per-Level Rate Table -->
      <div class="adm-diff-card">
        <div class="adm-diff-card-title">📊 ตารางโอกาสสำเร็จแต่ละขั้น (+0→+1 ถึง +11→+12)</div>
        <div class="adm-diff-table-wrap">
          <table class="adm-diff-table">
            <thead>
              <tr>
                <th>ระดับการตีบวก</th>
                <th>โอกาสพื้นฐาน (%)</th>
                <th>โอกาสสุทธิ (+อีเวนต์)</th>
                <th>สถานะความเสี่ยง</th>
                <th>รางวัลปลดล็อก</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function collectEnhanceConfigFromDom(root: HTMLElement): EnhanceRateConfig {
  const cur = getEnhanceRateConfig();
  const next: EnhanceRateConfig = JSON.parse(JSON.stringify(cur));

  const readNum = (selector: string, fallback: number): number => {
    const el = root.querySelector<HTMLInputElement>(selector);
    if (!el) return fallback;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : fallback;
  };

  next.globalBonusPct = readNum('#adm-enh-bonus-range', cur.globalBonusPct);
  next.pityStepPct = readNum('#adm-enh-pity', cur.pityStepPct);
  next.luckOreBonusPct = readNum('#adm-enh-luck-ore', cur.luckOreBonusPct);
  const chkNoDrop = root.querySelector<HTMLInputElement>('#adm-enh-no-downgrade');
  if (chkNoDrop) next.allowDowngradeOnFail = !chkNoDrop.checked;

  root.querySelectorAll<HTMLInputElement>('input[data-enh-lv]').forEach((inp) => {
    const lv = Number(inp.dataset.enhLv);
    const val = Number(inp.value);
    if (Number.isInteger(lv) && lv >= 0 && lv <= 11 && Number.isFinite(val)) {
      next.baseRatesPct[lv] = val;
    }
  });

  return next;
}

export function bindAdminEnhancePanelEvents(root: HTMLElement, onStateChange: () => void): void {
  const rangeEl = root.querySelector<HTMLInputElement>('#adm-enh-bonus-range');
  const bonusValEl = root.querySelector<HTMLElement>('#adm-enh-bonus-val');

  const refreshLivePreviews = () => {
    const bonus = Number(rangeEl?.value || 0);
    if (bonusValEl) bonusValEl.textContent = `${bonus >= 0 ? `+${bonus}` : bonus}%`;
    root.querySelectorAll<HTMLInputElement>('input[data-enh-lv]').forEach((inp) => {
      const lv = inp.dataset.enhLv;
      const base = Number(inp.value || 15);
      const eff = Math.max(1, Math.min(100, Math.round(base + bonus)));
      const cell = root.querySelector<HTMLElement>(`[data-enh-eff="${lv}"]`);
      if (cell) {
        cell.textContent = `${eff}%`;
        cell.style.color = eff >= 70 ? '#15803d' : eff >= 40 ? '#b45309' : '#b91c1c';
      }
    });
  };

  rangeEl?.addEventListener('input', refreshLivePreviews);
  root.querySelectorAll<HTMLInputElement>('input[data-enh-lv]').forEach((inp) => {
    inp.addEventListener('input', refreshLivePreviews);
  });

  root.querySelectorAll<HTMLButtonElement>('[data-enh-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const preset = btn.dataset.enhPreset || 'default';
      const collected = collectEnhanceConfigFromDom(root);
      if (preset === 'default') {
        collected.globalBonusPct = 0;
        collected.allowDowngradeOnFail = true;
      } else if (preset === 'event10') {
        collected.globalBonusPct = 10;
        collected.allowDowngradeOnFail = true;
      } else if (preset === 'festival20') {
        collected.globalBonusPct = 20;
        collected.allowDowngradeOnFail = false;
      } else if (preset === 'hardcore') {
        collected.globalBonusPct = -10;
        collected.allowDowngradeOnFail = true;
      }
      const saved = saveEnhanceRateConfig(collected);
      void pushAdminLiveConfig('enhance_rates', saved).then((sync) => {
        if (sync.synced) {
          showToast('☁️ บันทึกพรีเซ็ตเรทตีบวกขึ้นคลาวด์แล้ว! มีผลทุกเบราว์เซอร์', 'success');
        } else if (!sync.ok) {
          showToast(`⚠️ บันทึกในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
        } else {
          showToast('⚒️ นำพรีเซ็ตเรทตีบวกไปใช้งานและบันทึกเรียบร้อยแล้ว!', 'success');
        }
      });
      onStateChange();
    });
  });

  root.querySelector('#btn-adm-enh-save')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    const collected = collectEnhanceConfigFromDom(root);
    const saved = saveEnhanceRateConfig(collected);
    const sync = await pushAdminLiveConfig('enhance_rates', saved);
    if (sync.synced) {
      showToast('☁️ บันทึกเรทการตีบวกขึ้นคลาวด์แล้ว! มีผลทุกเบราว์เซอร์', 'success');
    } else if (!sync.ok) {
      showToast(`⚠️ บันทึกในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
    } else {
      showToast('💾 บันทึกเรทการตีบวกเรียบร้อยแล้ว มีผลกับโรงตีเหล็กทันที!', 'success');
    }
    onStateChange();
  });

  root.querySelector('#btn-adm-enh-reset')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    resetEnhanceRateConfig();
    const sync = await pushAdminLiveConfig('enhance_rates', null);
    if (sync.synced) {
      showToast('☁️ คืนค่าเรทการตีบวกเป็นค่าเริ่มต้นบนคลาวด์แล้ว', 'info');
    } else if (!sync.ok) {
      showToast(`⚠️ คืนค่าในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
    } else {
      showToast('🔄 คืนค่าเรทการตีบวกกลับเป็นค่าเริ่มต้นแล้ว', 'info');
    }
    onStateChange();
  });

  root.querySelector('#btn-adm-enh-copy')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    const collected = collectEnhanceConfigFromDom(root);
    try {
      await navigator.clipboard.writeText(JSON.stringify(collected, null, 2));
      showToast('📋 คัดลอกค่า JSON เรทตีบวกลงคลิปบอร์ดแล้ว!', 'success');
    } catch {
      showToast('❌ ไม่สามารถคัดลอกลงคลิปบอร์ดได้', 'error');
    }
  });
}
