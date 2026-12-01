/**
 * Admin Egg Hatch Rate Tuner Panel (🥚 เรทฟักไข่)
 * ปรับอัตราการสุ่มความหายาก (B / A / S / SS) ของไข่ทั้ง 3 ชนิด (ธรรมดา, ทองคำ, มายา)
 * พร้อมระบบคำนวณเทียบบัญญัติไตรยางค์ปรับสัดส่วนให้ผลรวมเท่ากับ 100.00% อัตโนมัติ
 */

import {
  EggType,
  EggHatchRateConfig,
  EggRarityRatesPct,
  EGG_RARITY_ORDER,
  DEFAULT_EGG_HATCH_RATE_CONFIG,
  getEggHatchRateConfig,
  saveEggHatchRateConfig,
  resetEggHatchRateConfig,
  normalizeRarityRatesTo100,
} from '../engine/save_manager';
import type { Rarity } from '../engine/combat';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { audioManager } from '../engine/audio_manager';
import { pushAdminLiveConfig, renderLiveConfigCloudBannerHtml } from '../engine/live_config_service';
import { showToast } from './toast';

interface EggMeta {
  type: EggType;
  label: string;
  subLabel: string;
  iconResId: string;
  emoji: string;
  accentClass: string;
}

const EGG_META_LIST: EggMeta[] = [
  {
    type: 'normal',
    label: 'ไข่ธรรมดา (Normal Egg)',
    subLabel: 'เวลาฟักพื้นฐาน 10 นาที • เน้นสัตว์ระดับ B–S',
    iconResId: 'normal_eggs',
    emoji: '🥚',
    accentClass: 'is-normal',
  },
  {
    type: 'gold',
    label: 'ไข่ทองคำ (Gold Egg)',
    subLabel: 'เวลาฟักพื้นฐาน 4 ชม. • การันตี SS ครบ 30 ฟอง',
    iconResId: 'gold_eggs',
    emoji: '🟡',
    accentClass: 'is-gold',
  },
  {
    type: 'mythic',
    label: 'ไข่มายา (Mythic Egg)',
    subLabel: 'เวลาฟักพื้นฐาน 12 ชม. • สัตว์ระดับสูง S–SS',
    iconResId: 'mythic_eggs',
    emoji: '🟣',
    accentClass: 'is-mythic',
  },
];

const RARITY_STYLE: Record<Rarity, { label: string; color: string; bg: string }> = {
  B: { label: 'ระดับ B', color: '#4fc3f7', bg: 'rgba(79, 195, 247, 0.22)' },
  A: { label: 'ระดับ A', color: '#81c784', bg: 'rgba(129, 199, 132, 0.22)' },
  S: { label: 'ระดับ S', color: '#ce93d8', bg: 'rgba(206, 147, 216, 0.26)' },
  SS: { label: 'ระดับ SS', color: '#ffb74d', bg: 'rgba(255, 183, 77, 0.30)' },
};

let draftRates: EggHatchRateConfig | null = null;
const simResults: Partial<Record<EggType, Record<Rarity, number>>> = {};

if (typeof window !== 'undefined') {
  window.addEventListener('animalia:live-config-updated', () => {
    draftRates = null;
  });
}

function ensureDraft(): EggHatchRateConfig {
  if (!draftRates) {
    draftRates = getEggHatchRateConfig();
  }
  return draftRates;
}

function fmtPct(v: number): string {
  const fixed = Math.round(v * 100) / 100;
  return Number.isInteger(fixed) ? `${fixed}%` : `${fixed.toFixed(2)}%`;
}

function getRawSum(rates: EggRarityRatesPct): number {
  return Math.round((rates.B + rates.A + rates.S + rates.SS) * 100) / 100;
}

function renderEggCardHtml(meta: EggMeta, rawRates: EggRarityRatesPct): string {
  const defRates = DEFAULT_EGG_HATCH_RATE_CONFIG[meta.type];
  const rawSum = getRawSum(rawRates);
  const norm = normalizeRarityRatesTo100(rawRates, defRates);
  const isSum100 = Math.abs(rawSum - 100) < 0.01;
  const sim = simResults[meta.type];

  const barSegmentsHtml = EGG_RARITY_ORDER.map(r => {
    const pct = norm[r];
    if (pct <= 0) return '';
    return `
      <div
        class="adm-egg-bar-seg tier-${r.toLowerCase()}"
        style="width: ${pct}%; background: ${RARITY_STYLE[r].color};"
        title="${r}: ${fmtPct(pct)}"
      >
        ${pct >= 10 ? `<span>${r} ${Math.round(pct)}%</span>` : ''}
      </div>
    `;
  }).join('');

  const rowsHtml = EGG_RARITY_ORDER.map(r => {
    const rawVal = rawRates[r];
    const normVal = norm[r];
    const defVal = defRates[r];
    const st = RARITY_STYLE[r];
    return `
      <div class="adm-egg-rarity-row" data-egg="${meta.type}" data-rarity="${r}">
        <span class="adm-egg-tier-pill" style="color:${st.color}; background:${st.bg}; border-color:${st.color}66;">
          ${r}
        </span>
        <input
          type="range"
          class="adm-egg-slider"
          min="0"
          max="100"
          step="0.5"
          value="${Math.min(100, Math.max(0, rawVal))}"
          data-egg="${meta.type}"
          data-rarity="${r}"
        />
        <input
          type="number"
          class="adm-egg-num-input"
          min="0"
          max="10000"
          step="0.5"
          value="${rawVal}"
          data-egg="${meta.type}"
          data-rarity="${r}"
          aria-label="${meta.label} ${r}"
        />
        <span class="adm-egg-norm-pct" data-norm-egg="${meta.type}" data-norm-rarity="${r}" title="คำนวณเทียบบัญญัติไตรยางค์: (${rawVal} ÷ ${rawSum || 1}) × 100">
          ➜ <strong>${fmtPct(normVal)}</strong>
        </span>
        <span class="adm-egg-def-hint">เดิม ${fmtPct(defVal)}</span>
      </div>
    `;
  }).join('');

  const simHtml = sim
    ? `
      <div class="adm-egg-sim-box">
        <span>🎲 ผลสุ่มจำลอง 1,000 ฟอง:</span>
        ${EGG_RARITY_ORDER.map(r => `<b>${r}:</b> ${sim[r]} (${(sim[r] / 10).toFixed(1)}%)`).join(' • ')}
      </div>
    `
    : '';

  return `
    <section class="adm-egg-card ${meta.accentClass}" data-egg-card="${meta.type}">
      <div class="adm-egg-card-head">
        <div class="adm-egg-title-wrap">
          <span class="adm-egg-icon">${renderResourceIconHtml(meta.iconResId, meta.emoji)}</span>
          <div>
            <h4>${meta.label}</h4>
            <p>${meta.subLabel}</p>
          </div>
        </div>
        <div class="adm-egg-sum-badge ${isSum100 ? 'is-exact' : 'is-scaled'}" data-sum-badge="${meta.type}">
          ${isSum100
            ? '✅ รวม 100% พอดี'
            : `⚖️ ค่าดิบรวม ${rawSum} ➜ ปรับสัดส่วนเป็น 100%`}
        </div>
      </div>

      <div class="adm-egg-stacked-bar" data-bar-egg="${meta.type}">
        ${barSegmentsHtml}
      </div>

      <div class="adm-egg-rows">
        ${rowsHtml}
      </div>

      ${simHtml}

      <div class="adm-egg-card-actions">
        <button type="button" class="btn btn-xs btn-outline-secondary btn-egg-normalize" data-egg="${meta.type}">
          ⚖️ ปรับตัวเลขให้รวม 100% พอดี
        </button>
        <button type="button" class="btn btn-xs btn-outline-secondary btn-egg-simulate" data-egg="${meta.type}">
          🎲 ทดลองสุ่ม 1,000 ฟอง
        </button>
        <button type="button" class="btn btn-xs btn-outline-danger btn-egg-reset-one" data-egg="${meta.type}">
          ↺ รีเซ็ตไข่นี้
        </button>
      </div>
    </section>
  `;
}

export function renderAdminEggRatesPanelHtml(): string {
  const draft = ensureDraft();

  return `
    <div class="adm-egg-panel">
      ${renderLiveConfigCloudBannerHtml('egg_hatch_rates')}
      <div class="adm-diff-header-card">
        <div>
          <h3>🥚 ตั้งค่าเรทการฟักไข่ (Egg Hatch Rate Tuner)</h3>
          <p>
            ปรับสัดส่วนโอกาสสุ่มระดับ <strong>B / A / S / SS</strong> ของไข่แต่ละชนิดได้อิสระ
            ระบบจะ<strong>เทียบบัญญัติไตรยางค์</strong> <code>(ค่าที่กรอก ÷ ผลรวม) × 100</code> ให้รวมเท่ากับ <strong>100% เสมอ</strong>
            และมีผลทันทีทั้งในหน้าตู้ฟักไข่และการสุ่มฟักจริง
          </p>
        </div>
        <div class="adm-diff-preset-row">
          <button type="button" class="btn btn-xs btn-outline-secondary btn-egg-preset" data-preset="standard">⚖️ มาตรฐาน</button>
          <button type="button" class="btn btn-xs btn-outline-secondary btn-egg-preset" data-preset="rate_up">✨ Rate-Up (S/SS ×1.5)</button>
          <button type="button" class="btn btn-xs btn-outline-secondary btn-egg-preset" data-preset="generous">🎉 เทศกาลแจกหนัก</button>
        </div>
      </div>

      <div class="adm-egg-grid">
        ${EGG_META_LIST.map(meta => renderEggCardHtml(meta, draft[meta.type])).join('')}
      </div>

      <div class="adm-diff-footer-bar">
        <div class="adm-diff-footer-left">
          <button type="button" class="btn btn-sm btn-primary" id="btn-adm-egg-save">
            💾 บันทึกเรทฟักไข่ทั้งหมด (Normalize 100%)
          </button>
          <button type="button" class="btn btn-sm btn-outline-danger" id="btn-adm-egg-reset-all">
            ↺ คืนค่าเริ่มต้นทั้งหมด
          </button>
          <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-adm-egg-copy-json">
            📋 คัดลอก JSON
          </button>
        </div>
        <div class="adm-diff-footer-hint">
          * ไข่ทองคำยังคงระบบการันตี SS ครบ 30 ฟอง (28 ฟองเมื่อ Codex Lv.15) ตามปกติ
        </div>
      </div>
    </div>
  `;
}

function updateEggCardLiveDom(root: HTMLElement, eggType: EggType) {
  const draft = ensureDraft();
  const rawRates = draft[eggType];
  const rawSum = getRawSum(rawRates);
  const norm = normalizeRarityRatesTo100(rawRates, DEFAULT_EGG_HATCH_RATE_CONFIG[eggType]);
  const isSum100 = Math.abs(rawSum - 100) < 0.01;

  const badge = root.querySelector<HTMLElement>(`[data-sum-badge="${eggType}"]`);
  if (badge) {
    badge.className = `adm-egg-sum-badge ${isSum100 ? 'is-exact' : 'is-scaled'}`;
    badge.textContent = isSum100
      ? '✅ รวม 100% พอดี'
      : `⚖️ ค่าดิบรวม ${rawSum} ➜ ปรับสัดส่วนเป็น 100%`;
  }

  const bar = root.querySelector<HTMLElement>(`[data-bar-egg="${eggType}"]`);
  if (bar) {
    bar.innerHTML = EGG_RARITY_ORDER.map(r => {
      const pct = norm[r];
      if (pct <= 0) return '';
      return `
        <div
          class="adm-egg-bar-seg tier-${r.toLowerCase()}"
          style="width: ${pct}%; background: ${RARITY_STYLE[r].color};"
          title="${r}: ${fmtPct(pct)}"
        >
          ${pct >= 10 ? `<span>${r} ${Math.round(pct)}%</span>` : ''}
        </div>
      `;
    }).join('');
  }

  for (const r of EGG_RARITY_ORDER) {
    const normEl = root.querySelector<HTMLElement>(`[data-norm-egg="${eggType}"][data-norm-rarity="${r}"]`);
    if (normEl) {
      normEl.innerHTML = `➜ <strong>${fmtPct(norm[r])}</strong>`;
      normEl.title = `คำนวณเทียบบัญญัติไตรยางค์: (${rawRates[r]} ÷ ${rawSum || 1}) × 100`;
    }
  }
}

export function bindAdminEggRatesPanelEvents(root: HTMLElement, onStateChange: () => void): void {
  const draft = ensureDraft();

  // Slider -> update draft + number input + live rule-of-three display
  root.querySelectorAll<HTMLInputElement>('.adm-egg-slider').forEach(slider => {
    slider.addEventListener('input', () => {
      const egg = slider.dataset.egg as EggType;
      const rarity = slider.dataset.rarity as Rarity;
      const val = Math.max(0, Number(slider.value) || 0);
      draft[egg][rarity] = val;
      const numInput = root.querySelector<HTMLInputElement>(
        `.adm-egg-num-input[data-egg="${egg}"][data-rarity="${rarity}"]`
      );
      if (numInput) numInput.value = String(val);
      updateEggCardLiveDom(root, egg);
    });
  });

  // Number input -> update draft + slider + live rule-of-three display
  root.querySelectorAll<HTMLInputElement>('.adm-egg-num-input').forEach(input => {
    input.addEventListener('input', () => {
      const egg = input.dataset.egg as EggType;
      const rarity = input.dataset.rarity as Rarity;
      const parsed = Number(input.value);
      const val = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
      draft[egg][rarity] = val;
      const slider = root.querySelector<HTMLInputElement>(
        `.adm-egg-slider[data-egg="${egg}"][data-rarity="${rarity}"]`
      );
      if (slider) slider.value = String(Math.min(100, val));
      updateEggCardLiveDom(root, egg);
    });
  });

  // Normalize 1 egg to exact 100%
  root.querySelectorAll<HTMLButtonElement>('.btn-egg-normalize').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const egg = btn.dataset.egg as EggType;
      draft[egg] = normalizeRarityRatesTo100(draft[egg], DEFAULT_EGG_HATCH_RATE_CONFIG[egg]);
      showToast('⚖️ ปรับสัดส่วนเทียบบัญญัติไตรยางค์ให้รวม 100% เรียบร้อย!', 'info');
      onStateChange();
    });
  });

  // Simulate 1,000 rolls for 1 egg
  root.querySelectorAll<HTMLButtonElement>('.btn-egg-simulate').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const egg = btn.dataset.egg as EggType;
      const norm = normalizeRarityRatesTo100(draft[egg], DEFAULT_EGG_HATCH_RATE_CONFIG[egg]);
      const counts: Record<Rarity, number> = { B: 0, A: 0, S: 0, SS: 0 };
      for (let i = 0; i < 1000; i++) {
        const roll = Math.random() * 100;
        let acc = 0;
        let picked: Rarity = 'B';
        for (const r of EGG_RARITY_ORDER) {
          acc += norm[r];
          if (roll <= acc) {
            picked = r;
            break;
          }
        }
        counts[picked] += 1;
      }
      simResults[egg] = counts;
      onStateChange();
    });
  });

  // Reset 1 egg
  root.querySelectorAll<HTMLButtonElement>('.btn-egg-reset-one').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const egg = btn.dataset.egg as EggType;
      draft[egg] = { ...DEFAULT_EGG_HATCH_RATE_CONFIG[egg] };
      delete simResults[egg];
      showToast('↺ คืนค่าเรทเริ่มต้นของไข่ชนิดนี้แล้ว (กดบันทึกเพื่อยืนยัน)', 'info');
      onStateChange();
    });
  });

  // Presets
  root.querySelectorAll<HTMLButtonElement>('.btn-egg-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const preset = btn.dataset.preset;
      if (preset === 'standard') {
        draftRates = {
          normal: { ...DEFAULT_EGG_HATCH_RATE_CONFIG.normal },
          gold: { ...DEFAULT_EGG_HATCH_RATE_CONFIG.gold },
          mythic: { ...DEFAULT_EGG_HATCH_RATE_CONFIG.mythic },
        };
      } else if (preset === 'rate_up') {
        draftRates = {
          normal: normalizeRarityRatesTo100({ B: 75, A: 20, S: 4.5, SS: 0.5 }, DEFAULT_EGG_HATCH_RATE_CONFIG.normal),
          gold: normalizeRarityRatesTo100({ B: 0, A: 42.5, S: 42.5, SS: 15 }, DEFAULT_EGG_HATCH_RATE_CONFIG.gold),
          mythic: normalizeRarityRatesTo100({ B: 0, A: 0, S: 55, SS: 45 }, DEFAULT_EGG_HATCH_RATE_CONFIG.mythic),
        };
      } else if (preset === 'generous') {
        draftRates = {
          normal: normalizeRarityRatesTo100({ B: 60, A: 28, S: 10, SS: 2 }, DEFAULT_EGG_HATCH_RATE_CONFIG.normal),
          gold: normalizeRarityRatesTo100({ B: 0, A: 30, S: 45, SS: 25 }, DEFAULT_EGG_HATCH_RATE_CONFIG.gold),
          mythic: normalizeRarityRatesTo100({ B: 0, A: 0, S: 40, SS: 60 }, DEFAULT_EGG_HATCH_RATE_CONFIG.mythic),
        };
      }
      showToast('✨ โหลดพรีเซตเรทฟักไข่แล้ว (กดบันทึกเพื่อใช้งานจริง)', 'info');
      onStateChange();
    });
  });

  // Save all
  root.querySelector('#btn-adm-egg-save')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    const saved = saveEggHatchRateConfig(draft);
    draftRates = saved;
    const sync = await pushAdminLiveConfig('egg_hatch_rates', saved);
    if (sync.synced) {
      showToast('☁️ บันทึกเรทฟักไข่ (100%) ขึ้นคลาวด์แล้ว! มีผลทุกเบราว์เซอร์', 'success');
    } else if (!sync.ok) {
      showToast(`⚠️ บันทึกในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
    } else {
      showToast('💾 บันทึกเรทการฟักไข่ (รวม 100%) มีผลทันทีในตู้ฟักไข่!', 'success');
    }
    onStateChange();
  });

  // Reset all
  root.querySelector('#btn-adm-egg-reset-all')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    draftRates = resetEggHatchRateConfig();
    delete simResults.normal;
    delete simResults.gold;
    delete simResults.mythic;
    const sync = await pushAdminLiveConfig('egg_hatch_rates', null);
    if (sync.synced) {
      showToast('☁️ รีเซ็ตเรทฟักไข่กลับเป็นค่าเริ่มต้นบนคลาวด์แล้ว', 'info');
    } else if (!sync.ok) {
      showToast(`⚠️ รีเซ็ตในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
    } else {
      showToast('↺ รีเซ็ตเรทการฟักไข่ทั้งหมดกลับเป็นค่าเริ่มต้นแล้ว', 'info');
    }
    onStateChange();
  });

  // Copy JSON
  root.querySelector('#btn-adm-egg-copy-json')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    const normalizedAll: EggHatchRateConfig = {
      normal: normalizeRarityRatesTo100(draft.normal, DEFAULT_EGG_HATCH_RATE_CONFIG.normal),
      gold: normalizeRarityRatesTo100(draft.gold, DEFAULT_EGG_HATCH_RATE_CONFIG.gold),
      mythic: normalizeRarityRatesTo100(draft.mythic, DEFAULT_EGG_HATCH_RATE_CONFIG.mythic),
    };
    const text = JSON.stringify(normalizedAll, null, 2);
    try {
      await navigator.clipboard.writeText(text);
      showToast('📋 คัดลอก JSON เรทฟักไข่ (100%) เรียบร้อย!', 'success');
    } catch {
      showToast('ไม่สามารถคัดลอกลงคลิปบอร์ดอัตโนมัติได้', 'error');
    }
  });
}
