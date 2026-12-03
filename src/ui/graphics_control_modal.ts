/**
 * Graphics Settings Modal UI (ตั้งค่าความคมชัด เฟรมเรท และโหมดประหยัดพลังงานสำหรับมือถือ)
 */

import {
  graphicsManager,
  detectRecommendedGraphicsPreset,
  type GraphicsPresetId,
  type ResolutionScaleOption,
  type TargetFpsOption,
  type VfxQualityOption,
} from '../engine/graphics_manager';
import { audioManager } from '../engine/audio_manager';
import { showToast } from './toast';

const GRAPHICS_MODAL_ID = 'animalia-graphics-settings-modal';

/** ปุ่มตั้งค่ากราฟิกสำหรับ Desktop Header */
export function renderHeaderGraphicsControlHtml(): string {
  const s = graphicsManager.getSettings();
  const presetLabel =
    s.preset === 'low' ? 'ต่ำ' : s.preset === 'medium' ? 'กลาง' : s.preset === 'high' ? 'สูง' : 'กำหนดเอง';
  return `
    <button
      type="button"
      class="btn btn-xs btn-outline-secondary btn-header-graphics-settings"
      id="btn-header-graphics-settings"
      title="ตั้งค่าความคมชัดและเฟรมเรท (ปัจจุบัน: ${presetLabel} • ${s.targetFps} FPS)"
      aria-label="ตั้งค่ากราฟิกและเฟรมเรท"
    >
      🖥️ กราฟิก
    </button>
  `;
}

export function renderGraphicsSettingsModalHtml(): string {
  const s = graphicsManager.getSettings();
  const recommended = detectRecommendedGraphicsPreset();
  const rawDpr = typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
  const effDpr = graphicsManager.getEffectiveCanvasDpr(rawDpr);
  const recLabel =
    recommended === 'low' ? 'ประหยัดพลังงาน' : recommended === 'medium' ? 'สมดุล' : 'คมชัดสูง';

  const presetCards: Array<{ id: Exclude<GraphicsPresetId, 'custom'>; icon: string; title: string; sub: string }> = [
    { id: 'low', icon: '🔋', title: 'ประหยัดพลังงาน', sub: '0.75× · 30 FPS · ลดเบลอ' },
    { id: 'medium', icon: '⚖️', title: 'สมดุล (มือถือ)', sub: '1.0× · 45 FPS · ลดเบลอ' },
    { id: 'high', icon: '✨', title: 'คมชัดสูง', sub: '2.0× · 60 FPS · เอฟเฟกต์เต็ม' },
  ];

  const resOptions: Array<{ val: ResolutionScaleOption; label: string; sub: string }> = [
    { val: 0.75, label: 'ต่ำ', sub: '0.75×' },
    { val: 1.0, label: 'ปกติ', sub: '1.0×' },
    { val: 1.5, label: 'สูง', sub: '1.5×' },
    { val: 2.0, label: 'สูงสุด', sub: '2.0×' },
  ];

  const fpsOptions: Array<{ val: TargetFpsOption; label: string; sub: string }> = [
    { val: 30, label: '30 FPS', sub: 'ประหยัดแบต' },
    { val: 45, label: '45 FPS', sub: 'สมดุล' },
    { val: 60, label: '60 FPS', sub: 'ลื่นไหล' },
  ];

  const vfxOptions: Array<{ val: VfxQualityOption; label: string; sub: string }> = [
    { val: 'low', label: 'ต่ำ', sub: 'อนุภาค 35%' },
    { val: 'medium', label: 'กลาง', sub: 'อนุภาค 65%' },
    { val: 'high', label: 'สูง', sub: 'อนุภาค 100%' },
  ];

  return `
    <div class="gfx-modal-backdrop" id="${GRAPHICS_MODAL_ID}">
      <div class="gfx-modal-card" role="dialog" aria-modal="true" aria-label="ตั้งค่ากราฟิกและเฟรมเรท">
        <div class="gfx-modal-header">
          <div>
            <h3>🖥️ ตั้งค่ากราฟิก & เฟรมเรท</h3>
            <p class="gfx-modal-sub">ปรับความคมชัดและเฟรมเรทให้ลื่นไหลบนสมาร์ทโฟนและคอมพิวเตอร์ (มีผลทันที)</p>
          </div>
          <button type="button" class="gfx-modal-close" data-gfx-close aria-label="ปิด">✕</button>
        </div>

        <div class="gfx-status-strip">
          <span>ความละเอียดหน้าจอเครื่อง: <strong>${rawDpr.toFixed(1)}×</strong></span>
          <span>ความคมชัดฉากต่อสู้ที่ใช้จริง: <strong>${effDpr.toFixed(2)}×</strong></span>
          <span>โหมด: <strong>${s.preset === 'custom' ? 'ปรับแต่งเอง' : s.preset === 'low' ? 'ประหยัดพลังงาน' : s.preset === 'medium' ? 'สมดุล' : 'คมชัดสูง'}</strong></span>
        </div>

        <div class="gfx-section">
          <div class="gfx-section-label">โหมดสำเร็จรูป (แนะนำสำหรับเครื่องนี้: ${recLabel})</div>
          <div class="gfx-preset-grid">
            ${presetCards
              .map(
                (p) => `
                <button
                  type="button"
                  class="gfx-preset-btn${s.preset === p.id ? ' is-active' : ''}"
                  data-gfx-preset="${p.id}"
                >
                  <span class="gfx-preset-icon">${p.icon}</span>
                  <span class="gfx-preset-title">${p.title}</span>
                  <span class="gfx-preset-sub">${p.sub}</span>
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="gfx-section">
          <div class="gfx-section-label">ความคมชัดฉากต่อสู้ (Canvas Resolution)</div>
          <div class="gfx-seg-grid cols-4">
            ${resOptions
              .map(
                (opt) => `
                <button
                  type="button"
                  class="gfx-seg-btn${s.resolutionScale === opt.val ? ' is-active' : ''}"
                  data-gfx-res="${opt.val}"
                >
                  <strong>${opt.label}</strong>
                  <span>${opt.sub}</span>
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="gfx-section">
          <div class="gfx-section-label">จำกัดเฟรมเรทเป้าหมาย (Target FPS — ไม่ลดความเร็วเกม)</div>
          <div class="gfx-seg-grid cols-3">
            ${fpsOptions
              .map(
                (opt) => `
                <button
                  type="button"
                  class="gfx-seg-btn${s.targetFps === opt.val ? ' is-active' : ''}"
                  data-gfx-fps="${opt.val}"
                >
                  <strong>${opt.label}</strong>
                  <span>${opt.sub}</span>
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="gfx-section">
          <div class="gfx-section-label">ความหนาแน่นเอฟเฟกต์ & อนุภาค (VFX Quality)</div>
          <div class="gfx-seg-grid cols-3">
            ${vfxOptions
              .map(
                (opt) => `
                <button
                  type="button"
                  class="gfx-seg-btn${s.vfxQuality === opt.val ? ' is-active' : ''}"
                  data-gfx-vfx="${opt.val}"
                >
                  <strong>${opt.label}</strong>
                  <span>${opt.sub}</span>
                </button>
              `
              )
              .join('')}
          </div>
        </div>

        <div class="gfx-toggles-box">
          <label class="gfx-toggle-row">
            <span class="gfx-toggle-info">
              <strong>ลดเอฟเฟกต์เบลอพื้นหลังและเงา UI (Lite UI)</strong>
              <small>ช่วยลดอาการกระตุกเวลาเปิดหน้าต่างเมนูบนสมาร์ทโฟนได้ชัดเจน</small>
            </span>
            <input type="checkbox" data-gfx-toggle="reduceUiBlur" ${s.reduceUiBlur ? 'checked' : ''} />
          </label>
          <label class="gfx-toggle-row">
            <span class="gfx-toggle-info">
              <strong>แสดงตัววัด FPS มุมจอ</strong>
              <small>แสดงค่าเฟรมเรทจริงและความคมชัดมุมบนซ้ายเพื่อทดสอบความลื่นไหล</small>
            </span>
            <input type="checkbox" data-gfx-toggle="showFpsCounter" ${s.showFpsCounter ? 'checked' : ''} />
          </label>
        </div>

        <div class="gfx-modal-footer">
          <button type="button" class="btn btn-xs btn-outline-secondary" data-gfx-reset>
            ✨ ใช้ค่าแนะนำ
          </button>
          <button type="button" class="btn btn-sm btn-primary" data-gfx-close>
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>
  `;
}

export function closeGraphicsSettingsModal(): void {
  const existing = document.getElementById(GRAPHICS_MODAL_ID);
  if (existing) {
    existing.remove();
  }
}

export function openGraphicsSettingsModal(): void {
  if (typeof document === 'undefined') return;
  const alreadyOpen = Boolean(document.getElementById(GRAPHICS_MODAL_ID));
  const mount = () => {
    const existing = document.getElementById(GRAPHICS_MODAL_ID);
    const wrapper = document.createElement('div');
    wrapper.innerHTML = renderGraphicsSettingsModalHtml().trim();
    const modalEl = wrapper.firstElementChild as HTMLElement;

    if (existing) {
      existing.replaceWith(modalEl);
    } else {
      document.body.appendChild(modalEl);
    }

    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) {
        audioManager.playSfx('sfx_ui_click');
        closeGraphicsSettingsModal();
      }
    });

    modalEl.querySelectorAll('[data-gfx-close]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audioManager.playSfx('sfx_ui_click');
        closeGraphicsSettingsModal();
      });
    });

    modalEl.querySelectorAll<HTMLButtonElement>('[data-gfx-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = btn.dataset.gfxPreset as Exclude<GraphicsPresetId, 'custom'>;
        if (!preset) return;
        audioManager.playSfx('sfx_ui_click');
        graphicsManager.applyPreset(preset);
        mount();
      });
    });

    modalEl.querySelectorAll<HTMLButtonElement>('[data-gfx-res]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.gfxRes) as ResolutionScaleOption;
        audioManager.playSfx('sfx_ui_click');
        graphicsManager.updateSettings({ resolutionScale: val });
        mount();
      });
    });

    modalEl.querySelectorAll<HTMLButtonElement>('[data-gfx-fps]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = Number(btn.dataset.gfxFps) as TargetFpsOption;
        audioManager.playSfx('sfx_ui_click');
        graphicsManager.updateSettings({ targetFps: val });
        mount();
      });
    });

    modalEl.querySelectorAll<HTMLButtonElement>('[data-gfx-vfx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.gfxVfx as VfxQualityOption;
        audioManager.playSfx('sfx_ui_click');
        graphicsManager.updateSettings({ vfxQuality: val });
        mount();
      });
    });

    modalEl.querySelectorAll<HTMLInputElement>('[data-gfx-toggle]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const key = chk.dataset.gfxToggle as 'reduceUiBlur' | 'showFpsCounter';
        audioManager.playSfx('sfx_ui_click');
        graphicsManager.updateSettings({ [key]: chk.checked });
        mount();
      });
    });

    modalEl.querySelector('[data-gfx-reset]')?.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const next = graphicsManager.resetToRecommended();
      showToast(`ปรับเป็นค่าแนะนำ (${next.resolutionScale}× • ${next.targetFps} FPS) แล้ว`, 'success');
      mount();
    });
  };

  if (!alreadyOpen) {
    audioManager.unlockAudioContext();
    audioManager.playSfx('sfx_ui_modal');
  }
  mount();
}
