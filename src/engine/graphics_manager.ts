/**
 * GraphicsManager: ระบบจัดการความคมชัด เฟรมเรท และเอฟเฟกต์ (Graphics & Performance Settings)
 * ออกแบบเพื่อรองรับทั้งคอมพิวเตอร์และสมาร์ทโฟนทุกระดับ (ป้องกันเครื่องร้อน / เฟรมตกบนจอ High-DPI & 90–120Hz)
 */

export type GraphicsPresetId = 'low' | 'medium' | 'high' | 'custom';
export type ResolutionScaleOption = 0.75 | 1.0 | 1.5 | 2.0;
export type TargetFpsOption = 30 | 45 | 60;
export type VfxQualityOption = 'low' | 'medium' | 'high';

export interface GraphicsSettings {
  preset: GraphicsPresetId;
  resolutionScale: ResolutionScaleOption;
  targetFps: TargetFpsOption;
  vfxQuality: VfxQualityOption;
  reduceUiBlur: boolean;
  showFpsCounter: boolean;
}

export const GRAPHICS_PRESET_CONFIGS: Record<
  Exclude<GraphicsPresetId, 'custom'>,
  Omit<GraphicsSettings, 'showFpsCounter'>
> = {
  low: {
    preset: 'low',
    resolutionScale: 0.75,
    targetFps: 30,
    vfxQuality: 'low',
    reduceUiBlur: true,
  },
  medium: {
    preset: 'medium',
    resolutionScale: 1.0,
    targetFps: 45,
    vfxQuality: 'medium',
    reduceUiBlur: true,
  },
  high: {
    preset: 'high',
    resolutionScale: 2.0,
    targetFps: 60,
    vfxQuality: 'high',
    reduceUiBlur: false,
  },
};

export const VALID_RESOLUTION_SCALES: readonly ResolutionScaleOption[] = [0.75, 1.0, 1.5, 2.0] as const;
export const VALID_TARGET_FPS: readonly TargetFpsOption[] = [30, 45, 60] as const;
export const VALID_VFX_QUALITIES: readonly VfxQualityOption[] = ['low', 'medium', 'high'] as const;

const STORAGE_KEY = 'animalia_graphics_settings_v1';

type GraphicsListener = (settings: GraphicsSettings) => void;

/**
 * ตรวจจับค่าเริ่มต้นที่เหมาะสมกับอุปกรณ์ของผู้ใช้ (มือถือสเปกกลาง/ต่ำ -> สมดุล, คอม/มือถือแรง -> คมชัดสูง)
 */
export function detectRecommendedGraphicsPreset(): Exclude<GraphicsPresetId, 'custom'> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'high';
  }
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 8;
  const mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8;
  const isTouch = 'ontouchstart' in window || (nav.maxTouchPoints ?? 0) > 0;
  const isSmallScreen = Math.min(window.innerWidth || 1024, window.innerHeight || 768) <= 820;

  if (isTouch && isSmallScreen) {
    if (cores <= 4 || mem <= 3) return 'low';
    if (cores <= 6 || mem <= 4) return 'medium';
  }
  return 'high';
}

function buildDefaultSettings(): GraphicsSettings {
  const rec = detectRecommendedGraphicsPreset();
  return {
    ...GRAPHICS_PRESET_CONFIGS[rec],
    showFpsCounter: false,
  };
}

function sanitizeSettings(raw: Partial<GraphicsSettings> | null | undefined): GraphicsSettings {
  const def = buildDefaultSettings();
  if (!raw || typeof raw !== 'object') return def;

  const resolutionScale: ResolutionScaleOption = VALID_RESOLUTION_SCALES.includes(
    raw.resolutionScale as ResolutionScaleOption
  )
    ? (raw.resolutionScale as ResolutionScaleOption)
    : def.resolutionScale;

  const targetFps: TargetFpsOption = VALID_TARGET_FPS.includes(raw.targetFps as TargetFpsOption)
    ? (raw.targetFps as TargetFpsOption)
    : def.targetFps;

  const vfxQuality: VfxQualityOption = VALID_VFX_QUALITIES.includes(raw.vfxQuality as VfxQualityOption)
    ? (raw.vfxQuality as VfxQualityOption)
    : def.vfxQuality;

  const reduceUiBlur = typeof raw.reduceUiBlur === 'boolean' ? raw.reduceUiBlur : def.reduceUiBlur;
  const showFpsCounter = typeof raw.showFpsCounter === 'boolean' ? raw.showFpsCounter : false;

  const matchedPreset = inferPresetFromValues({ resolutionScale, targetFps, vfxQuality, reduceUiBlur });

  return {
    preset: matchedPreset,
    resolutionScale,
    targetFps,
    vfxQuality,
    reduceUiBlur,
    showFpsCounter,
  };
}

function inferPresetFromValues(
  vals: Pick<GraphicsSettings, 'resolutionScale' | 'targetFps' | 'vfxQuality' | 'reduceUiBlur'>
): GraphicsPresetId {
  for (const key of ['low', 'medium', 'high'] as const) {
    const p = GRAPHICS_PRESET_CONFIGS[key];
    if (
      p.resolutionScale === vals.resolutionScale &&
      p.targetFps === vals.targetFps &&
      p.vfxQuality === vals.vfxQuality &&
      p.reduceUiBlur === vals.reduceUiBlur
    ) {
      return key;
    }
  }
  return 'custom';
}

export class GraphicsManager {
  private settings: GraphicsSettings;
  private listeners = new Set<GraphicsListener>();
  private fpsRafId: number | null = null;
  private fpsFrames = 0;
  private fpsLastTick = 0;
  private currentMeasuredFps = 0;

  constructor() {
    this.settings = this.loadFromStorage();
  }

  private loadFromStorage(): GraphicsSettings {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          return sanitizeSettings(JSON.parse(raw));
        }
      }
    } catch {
      // Ignore storage access errors in headless/sandbox environments
    }
    return buildDefaultSettings();
  }

  private persist(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
      }
    } catch {
      // Ignore storage write errors
    }
  }

  private notify(): void {
    const snap = this.getSettings();
    this.applyToDocument();
    for (const fn of this.listeners) {
      try {
        fn(snap);
      } catch {
        // Isolate subscriber errors
      }
    }
  }

  public getSettings(): GraphicsSettings {
    return { ...this.settings };
  }

  public subscribe(listener: GraphicsListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public applyPreset(preset: Exclude<GraphicsPresetId, 'custom'>): GraphicsSettings {
    const cfg = GRAPHICS_PRESET_CONFIGS[preset];
    this.settings = {
      ...cfg,
      showFpsCounter: this.settings.showFpsCounter,
    };
    this.persist();
    this.notify();
    return this.getSettings();
  }

  public updateSettings(patch: Partial<Omit<GraphicsSettings, 'preset'>>): GraphicsSettings {
    const next = sanitizeSettings({
      ...this.settings,
      ...patch,
    });
    this.settings = next;
    this.persist();
    this.notify();
    return this.getSettings();
  }

  public resetToRecommended(): GraphicsSettings {
    const rec = detectRecommendedGraphicsPreset();
    return this.applyPreset(rec);
  }

  /**
   * คำนวณ DPR จริงของ Canvas โดยจำกัดไม่ให้เกินทั้ง devicePixelRatio ของเครื่อง (เมื่อ > 1) และค่าที่ผู้เล่นเลือก
   * (กรณีเลือก 0.75x จะลดความละเอียดลงต่ำกว่า 1x ได้จริงเพื่อช่วยมือถือสเปกต่ำ)
   */
  public getEffectiveCanvasDpr(devicePixelRatio?: number): number {
    const rawDpr =
      typeof devicePixelRatio === 'number' && Number.isFinite(devicePixelRatio) && devicePixelRatio > 0
        ? devicePixelRatio
        : typeof window !== 'undefined' && window.devicePixelRatio
        ? window.devicePixelRatio
        : 1;
    const scale = this.settings.resolutionScale;
    if (scale < 1) {
      return scale;
    }
    return Math.min(rawDpr, scale);
  }

  /** ระยะห่างต่ำสุดระหว่างเฟรม (ms) สำหรับคุม Target FPS (มีเผื่อ VSync jitter 1.5ms) */
  public getMinFrameIntervalMs(): number {
    if (this.settings.targetFps >= 60) return 0;
    return Math.max(0, 1000 / this.settings.targetFps - 1.5);
  }

  /** อัตราส่วนจำนวนอนุภาค Canvas ตามระดับ VFX Quality */
  public getParticleScale(): number {
    if (this.settings.vfxQuality === 'low') return 0.35;
    if (this.settings.vfxQuality === 'medium') return 0.65;
    return 1.0;
  }

  /** ช่วงเวลาเกิดละอองแสงพื้นหลัง (วินาที) — คืน Infinity เพื่อปิดในโหมด Low */
  public getAmbientMoteIntervalSec(): number {
    if (this.settings.vfxQuality === 'low') return Number.POSITIVE_INFINITY;
    if (this.settings.vfxQuality === 'medium') return 0.28;
    return 0.12;
  }

  /** นำค่ากราฟิกไปปรับใช้กับ Document (Lite UI CSS + FPS Counter) */
  public applyToDocument(): void {
    if (typeof document === 'undefined' || !document.documentElement) return;
    const root = document.documentElement;
    root.dataset.gfxPreset = this.settings.preset;
    root.dataset.gfxVfx = this.settings.vfxQuality;
    if (this.settings.reduceUiBlur) {
      root.dataset.gfxLiteUi = 'true';
    } else {
      delete root.dataset.gfxLiteUi;
    }
    this.syncFpsCounterOverlay();
  }

  private syncFpsCounterOverlay(): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const existing = document.getElementById('animalia-fps-badge');
    if (!this.settings.showFpsCounter) {
      if (existing) existing.remove();
      if (this.fpsRafId !== null) {
        window.cancelAnimationFrame(this.fpsRafId);
        this.fpsRafId = null;
      }
      return;
    }

    let badge = existing;
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'animalia-fps-badge';
      badge.className = 'animalia-fps-badge';
      badge.textContent = `-- FPS • ${this.settings.resolutionScale}×`;
      document.body.appendChild(badge);
    }

    if (this.fpsRafId === null) {
      this.fpsFrames = 0;
      this.fpsLastTick = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const tick = (now: number) => {
        if (!this.settings.showFpsCounter) {
          this.fpsRafId = null;
          return;
        }
        this.fpsFrames++;
        const elapsed = now - this.fpsLastTick;
        if (elapsed >= 500) {
          this.currentMeasuredFps = Math.round((this.fpsFrames * 1000) / elapsed);
          this.fpsFrames = 0;
          this.fpsLastTick = now;
          const el = document.getElementById('animalia-fps-badge');
          if (el) {
            const shownFps = Math.min(this.currentMeasuredFps, this.settings.targetFps);
            el.textContent = `${shownFps}/${this.settings.targetFps} FPS • ${this.settings.resolutionScale}×`;
          }
        }
        this.fpsRafId = window.requestAnimationFrame(tick);
      };
      this.fpsRafId = window.requestAnimationFrame(tick);
    }
  }
}

export const graphicsManager = new GraphicsManager();
