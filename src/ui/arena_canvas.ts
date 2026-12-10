/**
 * Arena Canvas 2D + GPU Composite Particle Engine
 * ระบบเรนเดอร์สนามต่อสู้และเอฟเฟกต์อนุภาค (Canvas 2D + Additive Blending FX)
 * เสริมความอลังการของฉากต่อสู้ MMORPG โดยคงโครงสร้าง 5-Phase Combat Choreography เดิมไว้ 100%
 * 
 * คุณสมบัติหลัก:
 * 1. Hardware Accelerated Blending ('lighter' / Additive Composite) สำหรับประกายแสงระเบิดและรอยดาบ
 * 2. Particle Pool ไร้ขยะหน่วยความจำ (Zero GC Pressure) ควบคุมจำนวนสูงสุดไม่ให้กระตุก
 * 3. High-DPI Retina Support ปรับความละเอียดตาม window.devicePixelRatio
 * 4. Coordinate Auto-Sync: ซิงค์พิกัดตัวละครทั้ง 1v1 และ 2v2 ตามตำแหน่งจริงของ DOM Box
 * 5. ปลอดภัยต่อสภาพแวดล้อม Node.js Simulation (CLI Safe)
 */

import { graphicsManager } from '../engine/graphics_manager';

export type BuffFxTheme =
  | 'heal'
  | 'shield'
  | 'buff'
  | 'sp'
  | 'cleanse'
  | 'ability'
  | 'item'
  | 'enrage';

export interface Particle {
  active: boolean;
  type:
    | 'spark'
    | 'circle'
    | 'ring'
    | 'shockwave'
    | 'cross'
    | 'star'
    | 'hex'
    | 'streak'
    | 'slash'
    | 'light_shaft'
    | 'mote'
    | 'ground_halo';
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  radius: number;
  radiusEnd: number;
  color: string;
  colorEnd?: string;
  alpha: number;
  alphaDecay: number;
  life: number;
  maxLife: number;
  rotation: number;
  rotationSpeed: number;
  blendMode: GlobalCompositeOperation;
  lineWidth: number;
  length?: number;
  p1x?: number;
  p1y?: number;
  p2x?: number;
  p2y?: number;
  cx?: number;
  cy?: number;
}

export interface SlashArcData {
  active: boolean;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx: number;
  cy: number;
  color: string;
  coreColor: string;
  width: number;
  alpha: number;
  life: number;
  maxLife: number;
}

export type ProjectileStyle =
  | 'orb'
  | 'shard'
  | 'bolt'
  | 'fireball'
  | 'crescent_blade'
  | 'water_droplet'
  | 'ice_lance'
  | 'snowflake'
  | 'poison_needle'
  | 'rock_boulder'
  | 'vine_drain'
  | 'leaf_petal'
  | 'alcohol_drop'
  | 'sand_blast'
  | 'spirit_pulse'
  | 'saw_gear'
  | 'steel_spear'
  | 'herb_bandage'
  | 'silver_acupuncture'
  | 'heartbeat_ecg'
  | 'overcharge_core';

export const ALL_PROJECTILE_STYLES: readonly ProjectileStyle[] = [
  'orb',
  'shard',
  'bolt',
  'fireball',
  'crescent_blade',
  'water_droplet',
  'ice_lance',
  'snowflake',
  'poison_needle',
  'rock_boulder',
  'vine_drain',
  'leaf_petal',
  'alcohol_drop',
  'sand_blast',
  'spirit_pulse',
  'saw_gear',
  'steel_spear',
  'herb_bandage',
  'silver_acupuncture',
  'heartbeat_ecg',
  'overcharge_core',
] as const;

export interface ProjectileData {
  active: boolean;
  style: ProjectileStyle;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  color: string;
  secondaryColor: string;
  coreColor: string;
  radius: number;
  elapsed: number;
  duration: number;
  seed: number;
}

export type BeamWaveKind =
  | 'beam'
  | 'lightning'
  | 'wave'
  | 'pillar'
  | 'volcano'
  | 'flame_wave'
  | 'chimera_flamethrower'
  | 'tsunami'
  | 'tornado'
  | 'quake_fissure'
  | 'blizzard'
  | 'vine_snare'
  | 'toxic_cloud'
  | 'void_hole'
  | 'helix_beam'
  | 'holy_judgement'
  | 'siphon_tether'
  | 'anvil_crush'
  | 'blade_tempest'
  | 'line_breaker_fist'
  | 'elemental_fusion_burst'
  | 'berserk_crimson_thunder'
  | 'light_ray'
  | 'lightning_chain'
  | 'lightning_charge_field'
  | 'lightning_storm_strikes'
  | 'psychic_shockwave'
  | 'psychic_maelstrom';

export const ALL_BEAM_WAVE_KINDS: readonly BeamWaveKind[] = [
  'beam',
  'lightning',
  'wave',
  'pillar',
  'volcano',
  'flame_wave',
  'chimera_flamethrower',
  'tsunami',
  'tornado',
  'quake_fissure',
  'blizzard',
  'vine_snare',
  'toxic_cloud',
  'void_hole',
  'helix_beam',
  'holy_judgement',
  'siphon_tether',
  'anvil_crush',
  'blade_tempest',
  'line_breaker_fist',
  'elemental_fusion_burst',
  'berserk_crimson_thunder',
  'light_ray',
  'lightning_chain',
  'lightning_charge_field',
  'lightning_storm_strikes',
  'psychic_shockwave',
  'psychic_maelstrom',
] as const;

export interface BeamWaveData {
  active: boolean;
  kind: BeamWaveKind;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  secondaryColor: string;
  coreColor: string;
  width: number;
  elapsed: number;
  duration: number;
  seed: number;
}

export type SpecialImpactStyle =
  | 'fang_bite'
  | 'hydra_nine_bite'
  | 'triple_claw'
  | 'shadow_clone'
  | 'golden_bell'
  | 'yata_mirror'
  | 'smoke_bomb'
  | 'shield_bash'
  | 'sinkhole_trap'
  | 'trap_snare'
  | 'crimson_rage'
  | 'qi_fist'
  | 'sweep_kick_arc'
  | 'palm_shockwave'
  | 'eight_trigram_barrage'
  | 'prism_null_ward'
  | 'spiked_shield_ram'
  | 'iron_body_forge'
  | 'fortress_bastion_wall'
  | 'xuanwu_earth_wall'
  | 'leviathan_mega_tsunami'
  | 'thunderbird_sky_bolt'
  | 'basilisk_poison_swamp'
  | 'cerberus_black_hellfire'
  | 'solar_sky_ascend'
  | 'solar_diagonal_judgement'
  | 'khalkotauroi_flame_fist'
  | 'yeti_ice_wall'
  | 'kamaitachi_clone_split'
  | 'kamaitachi_shadow_trinity'
  | 'manticore_venom_whip'
  | 'phoenix_heatwave'
  | 'garuda_wind_blades'
  | 'behemoth_rockslide'
  | 'fenrir_glacial_jaws'
  | 'tsuchigumo_stone_web_fangs'
  | 'ziz_spiral_cyclone'
  | 'naga_serpent_deluge'
  | 'erawan_thunder_stomp'
  | 'tarasque_thorn_quake'
  | 'karkinos_venom_pincer'
  | 'ammut_soul_judgement'
  | 'nemean_solar_roar'
  | 'baku_nightmare_vortex'
  | 'gullinbursti_golden_aegis'
  | 'divine_healing_palm'
  | 'lotus_rebirth_bloom'
  | 'jade_elixir_rain'
  | 'warhorn_resonance_ring'
  | 'blinding_sand_gust'
  | 'puppet_cut_strings'
  | 'kunai_kill_array'
  | 'sake_gourd_pour'
  | 'parry_crossed_blades'
  | 'ember_claw'
  | 'earth_dust_crack'
  | 'volt_snap'
  | 'venom_drip'
  | 'shadow_step_claw'
  | 'metal_xslash'
  | 'water_splash_pop'
  | 'ice_crystal_shatter'
  | 'shadow_eclipse_claw'
  | 'solar_halo_burst'
  | 'flame_armor'
  | 'water_veil'
  | 'ocean_cleanse'
  | 'pollen_bloom'
  // === Phase 1: Elemental S2 (6) ===
  | 'ember_spiral_ignite'
  | 'aqua_ripple_siphon'
  | 'gale_feather_dash'
  | 'runic_stone_guard'
  | 'volt_overdrive_ring'
  | 'frost_mist_vortex'
  // === Phase 2: Elemental S2 (6) ===
  | 'sprout_dew_bloom'
  | 'acid_corrode_splash'
  | 'shadow_mana_vortex'
  | 'sacred_star_purify'
  | 'mind_eye_ward'
  | 'rivet_pierce_bolt'
  // === Phase 3: Neutral S2 (6) ===
  | 'guard_break_thrust'
  | 'herbal_aroma_mist'
  | 'snare_hourglass_bind'
  | 'focus_reticle_pulse'
  | 'phantom_step_dispel'
  | 'kite_shield_taunt_slam';

export const ALL_SPECIAL_IMPACT_STYLES: readonly SpecialImpactStyle[] = [
  'fang_bite',
  'hydra_nine_bite',
  'triple_claw',
  'shadow_clone',
  'golden_bell',
  'yata_mirror',
  'smoke_bomb',
  'shield_bash',
  'sinkhole_trap',
  'trap_snare',
  'crimson_rage',
  'qi_fist',
  'sweep_kick_arc',
  'palm_shockwave',
  'eight_trigram_barrage',
  'prism_null_ward',
  'spiked_shield_ram',
  'iron_body_forge',
  'fortress_bastion_wall',
  'xuanwu_earth_wall',
  'leviathan_mega_tsunami',
  'thunderbird_sky_bolt',
  'basilisk_poison_swamp',
  'cerberus_black_hellfire',
  'solar_sky_ascend',
  'solar_diagonal_judgement',
  'khalkotauroi_flame_fist',
  'yeti_ice_wall',
  'kamaitachi_clone_split',
  'kamaitachi_shadow_trinity',
  'manticore_venom_whip',
  'phoenix_heatwave',
  'garuda_wind_blades',
  'behemoth_rockslide',
  'fenrir_glacial_jaws',
  'tsuchigumo_stone_web_fangs',
  'ziz_spiral_cyclone',
  'naga_serpent_deluge',
  'erawan_thunder_stomp',
  'tarasque_thorn_quake',
  'karkinos_venom_pincer',
  'ammut_soul_judgement',
  'nemean_solar_roar',
  'baku_nightmare_vortex',
  'gullinbursti_golden_aegis',
  'divine_healing_palm',
  'lotus_rebirth_bloom',
  'jade_elixir_rain',
  'warhorn_resonance_ring',
  'blinding_sand_gust',
  'puppet_cut_strings',
  'kunai_kill_array',
  'sake_gourd_pour',
  'parry_crossed_blades',
  'ember_claw',
  'earth_dust_crack',
  'volt_snap',
  'venom_drip',
  'shadow_step_claw',
  'metal_xslash',
  'water_splash_pop',
  'ice_crystal_shatter',
  'shadow_eclipse_claw',
  'solar_halo_burst',
  'flame_armor',
  'water_veil',
  'ocean_cleanse',
  'pollen_bloom',
  'ember_spiral_ignite',
  'aqua_ripple_siphon',
  'gale_feather_dash',
  'runic_stone_guard',
  'volt_overdrive_ring',
  'frost_mist_vortex',
  'sprout_dew_bloom',
  'acid_corrode_splash',
  'shadow_mana_vortex',
  'sacred_star_purify',
  'mind_eye_ward',
  'rivet_pierce_bolt',
  'guard_break_thrust',
  'herbal_aroma_mist',
  'snare_hourglass_bind',
  'focus_reticle_pulse',
  'phantom_step_dispel',
  'kite_shield_taunt_slam',
] as const;

export interface SpecialEffectData {
  active: boolean;
  style: SpecialImpactStyle;
  x: number;
  y: number;
  width: number;
  height: number;
  dirX: number;
  color: string;
  secondaryColor: string;
  coreColor: string;
  elapsed: number;
  duration: number;
  seed: number;
}

export interface ElementColorPalette {
  primary: string;
  secondary: string;
  glow: string;
}

export const ELEMENT_CANVAS_COLORS: Record<string, ElementColorPalette> = {
  fire: { primary: '#ff5722', secondary: '#ff9800', glow: '#fff176' },
  water: { primary: '#0288d1', secondary: '#29b6f6', glow: '#e0f7fa' },
  wind: { primary: '#78909c', secondary: '#cfd8dc', glow: '#ffffff' },
  lightning: { primary: '#fbc02d', secondary: '#ffee58', glow: '#ffffff' },
  electric: { primary: '#fbc02d', secondary: '#ffee58', glow: '#ffffff' },
  ice: { primary: '#00acc1', secondary: '#4dd0e1', glow: '#e0f7fa' },
  earth: { primary: '#8d6e63', secondary: '#ffb74d', glow: '#ffecb3' },
  plant: { primary: '#558b2f', secondary: '#8bc34a', glow: '#dcedc8' },
  poison: { primary: '#8e24aa', secondary: '#ab47bc', glow: '#b9f6ca' },
  dark: { primary: '#512da8', secondary: '#7e57c2', glow: '#e1bee7' },
  light: { primary: '#fbc02d', secondary: '#fff59d', glow: '#ffffff' },
  psychic: { primary: '#d81b60', secondary: '#f06292', glow: '#f8bbd0' },
  metal: { primary: '#607d8b', secondary: '#e2e8f0', glow: '#fbbf24' },
  neutral: { primary: '#90a4ae', secondary: '#cfd8dc', glow: '#eceff1' },
};

export class ArenaCanvasController {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private stageEl: HTMLElement | null = null;
  private animFrameId: number | null = null;
  private isRunning: boolean = false;
  private lastTime: number = 0;
  private dpr: number = 1;
  private lastRenderTime: number = 0;
  private unsubscribeGraphics: (() => void) | null = null;
  private width: number = 800;
  private height: number = 460;

  // Particle pool
  private readonly maxParticles = 450;
  private particles: Particle[] = [];
  private slashArcs: SlashArcData[] = [];
  private projectiles: ProjectileData[] = [];
  private beamWaves: BeamWaveData[] = [];
  private specialEffects: SpecialEffectData[] = [];
  private unitCenterOverride:
    | ((target: HTMLElement | string | 'A' | 'B') => { x: number; y: number; width: number; height: number } | null)
    | null = null;

  // Ambient spawn timer
  private ambientTimer: number = 0;

  // Screen Flash & Ultimate Spotlight
  private flashColor: string = '#ffffff';
  private flashAlpha: number = 0;
  private spotlightAlpha: number = 0;
  private spotlightX: number = 400;
  private spotlightY: number = 230;
  private spotlightRadius: number = 140;
  private spotlightColor: string = '#ffd54f';

  constructor() {
    // Pre-allocate particles in pool
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        active: false,
        type: 'circle',
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        ax: 0,
        ay: 0,
        radius: 2,
        radiusEnd: 0,
        color: '#ffffff',
        alpha: 1,
        alphaDecay: 0.05,
        life: 0,
        maxLife: 30,
        rotation: 0,
        rotationSpeed: 0,
        blendMode: 'lighter',
        lineWidth: 1,
      });
    }

    for (let i = 0; i < 14; i++) {
      this.slashArcs.push({
        active: false,
        x1: 0,
        y1: 0,
        x2: 0,
        y2: 0,
        cx: 0,
        cy: 0,
        color: '#ffc107',
        coreColor: '#ffffff',
        width: 4,
        alpha: 1,
        life: 0,
        maxLife: 15,
      });
    }

    for (let i = 0; i < 18; i++) {
      this.projectiles.push({
        active: false,
        style: 'orb',
        x0: 0,
        y0: 0,
        x1: 0,
        y1: 0,
        cx: 0,
        cy: 0,
        x: 0,
        y: 0,
        prevX: 0,
        prevY: 0,
        color: '#ff9800',
        secondaryColor: '#ff5722',
        coreColor: '#ffffff',
        radius: 8,
        elapsed: 0,
        duration: 0.2,
        seed: 0,
      });
    }

    for (let i = 0; i < 10; i++) {
      this.beamWaves.push({
        active: false,
        kind: 'beam',
        x0: 0,
        y0: 0,
        x1: 0,
        y1: 0,
        color: '#ffee58',
        secondaryColor: '#fbc02d',
        coreColor: '#ffffff',
        width: 18,
        elapsed: 0,
        duration: 0.34,
        seed: 0,
      });
    }

    for (let i = 0; i < 16; i++) {
      this.specialEffects.push({
        active: false,
        style: 'fang_bite',
        x: 0,
        y: 0,
        width: 120,
        height: 120,
        dirX: 1,
        color: '#ff9800',
        secondaryColor: '#ff5722',
        coreColor: '#ffffff',
        elapsed: 0,
        duration: 0.42,
        seed: 0,
      });
    }
  }

  public setUnitCenterOverride(
    resolver: ((target: HTMLElement | string | 'A' | 'B') => { x: number; y: number; width: number; height: number } | null) | null
  ): void {
    this.unitCenterOverride = resolver;
  }

  public stepAndRenderForTest(ctx: CanvasRenderingContext2D, dt = 0.016): void {
    this.ctx = ctx;
    this.update(dt);
    this.render();
  }

  private resolveElementColors(element?: string, override?: Partial<ElementColorPalette>): ElementColorPalette {
    const base = ELEMENT_CANVAS_COLORS[(element || 'neutral').toLowerCase()] || ELEMENT_CANVAS_COLORS.neutral;
    if (!override) return base;
    return {
      primary: override.primary || base.primary,
      secondary: override.secondary || base.secondary,
      glow: override.glow || base.glow,
    };
  }

  /**
   * เริ่มต้นระบบ Canvas ผูกกับเวทีต่อสู้ #arena-stage
   */
  public init(stageOrCanvasId: string | HTMLElement = 'arena-stage'): boolean {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return false;
    }

    let targetEl: HTMLElement | null = null;
    if (typeof stageOrCanvasId === 'string') {
      targetEl = document.getElementById(stageOrCanvasId);
    } else {
      targetEl = stageOrCanvasId;
    }

    if (!targetEl) return false;

    if (targetEl instanceof HTMLCanvasElement) {
      this.canvas = targetEl;
      this.stageEl = targetEl.parentElement;
    } else {
      this.stageEl = targetEl;
      let existingCanvas = targetEl.querySelector<HTMLCanvasElement>('#arena-combat-canvas');
      if (!existingCanvas) {
        existingCanvas = document.createElement('canvas');
        existingCanvas.id = 'arena-combat-canvas';
        existingCanvas.className = 'arena-combat-canvas';
        // วางแทรกก่อนหน้า .arena-floating-layer หรือใส่ต่อท้ายสุด
        targetEl.appendChild(existingCanvas);
      }
      this.canvas = existingCanvas;
    }

    if (!this.canvas) return false;

    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) return false;

    this.resize();
    this.start();

    // ผูก Resize, Orientation & Graphics Settings Listener (เปลี่ยนความคมชัดมีผลทันที)
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('orientationchange', this.handleResize);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleResize);
    if (this.unsubscribeGraphics) {
      this.unsubscribeGraphics();
    }
    this.unsubscribeGraphics = graphicsManager.subscribe(() => {
      this.resize();
    });

    return true;
  }

  private handleResize = () => {
    this.resize();
  };

  /**
   * ปรับขนาด Canvas ให้ตรงกับ Bounding Rect ของ Stage พร้อมรองรับ High-DPI
   */
  public resize(): void {
    if (!this.canvas || !this.stageEl) return;
    const rect = this.stageEl.getBoundingClientRect();
    this.width = Math.max(320, rect.width || 800);
    this.height = Math.max(180, rect.height || 460);
    this.dpr = graphicsManager.getEffectiveCanvasDpr();

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    if (this.ctx) {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
      this.ctx.scale(this.dpr, this.dpr);
    }
  }

  /**
   * เริ่มลูปการเรนเดอร์ Canvas
   */
  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this.loop();
  }

  /**
   * หยุดลูปการเรนเดอร์เพื่อประหยัดพลังงาน
   */
  public stop(): void {
    this.isRunning = false;
    if (this.animFrameId !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.clearAllParticles();
  }

  /**
   * ล้างอนุภาคและทำลาย Canvas
   */
  public destroy(): void {
    this.stop();
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', this.handleResize);
      window.removeEventListener('orientationchange', this.handleResize);
    }
    if (this.unsubscribeGraphics) {
      this.unsubscribeGraphics();
      this.unsubscribeGraphics = null;
    }
    this.clearAllParticles();
    this.canvas = null;
    this.ctx = null;
    this.stageEl = null;
  }

  /**
   * ล้างอนุภาคทั้งหมด
   */
  public clearAllParticles(): void {
    for (const p of this.particles) {
      p.active = false;
    }
    for (const s of this.slashArcs) {
      s.active = false;
    }
    for (const proj of this.projectiles) {
      proj.active = false;
    }
    for (const beam of this.beamWaves) {
      beam.active = false;
    }
    for (const se of this.specialEffects) {
      se.active = false;
    }
    this.ambientTimer = 0;
    this.flashAlpha = 0;
    this.spotlightAlpha = 0;
  }

  public getActivePoolCounts(): {
    particles: number;
    slashArcs: number;
    projectiles: number;
    beamWaves: number;
    specialEffects: number;
  } {
    return {
      particles: this.particles.filter(p => p.active).length,
      slashArcs: this.slashArcs.filter(s => s.active).length,
      projectiles: this.projectiles.filter(pr => pr.active).length,
      beamWaves: this.beamWaves.filter(bw => bw.active).length,
      specialEffects: this.specialEffects.filter(se => se.active).length,
    };
  }

  /**
   * ลูปแอนิเมชันหลัก (Render & Physics Update)
   */
  private loop = () => {
    if (!this.isRunning) return;

    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const minIntervalMs = graphicsManager.getMinFrameIntervalMs();
    if (minIntervalMs > 0 && this.lastRenderTime > 0 && now - this.lastRenderTime < minIntervalMs) {
      if (typeof window !== 'undefined' && this.isRunning) {
        this.animFrameId = window.requestAnimationFrame(this.loop);
      }
      return;
    }

    const dt = Math.min(0.1, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.lastRenderTime = now;

    this.update(dt);
    this.render();

    if (typeof window !== 'undefined' && this.isRunning) {
      this.animFrameId = window.requestAnimationFrame(this.loop);
    }
  };

  /**
   * อัปเดตฟิสิกส์ของอนุภาคทั้งหมด
   */
  private update(rawDt: number): void {
    const dt = Number.isFinite(rawDt) && rawDt > 0 ? rawDt : 0;
    const frameStep = Math.max(0.5, dt * 60);
    // 1. ละอองแสงธรรมชาติในฉากต่อสู้ (Ambient Motes — ปรับความถี่/ปิดตามระดับ VFX)
    const ambientInterval = graphicsManager.getAmbientMoteIntervalSec();
    if (Number.isFinite(ambientInterval)) {
      this.ambientTimer += dt;
      if (this.ambientTimer > ambientInterval) {
        this.ambientTimer = 0;
        this.spawnAmbientMote();
      }
    }

    // 2. อัปเดตอนุภาคใน Pool
    for (const p of this.particles) {
      if (!p.active) continue;

      p.life += frameStep;
      if (p.life >= p.maxLife || p.alpha <= 0.01) {
        p.active = false;
        continue;
      }

      // Physics
      p.vx += p.ax * dt;
      p.vy += p.ay * dt;
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;

      // Rotation
      p.rotation += p.rotationSpeed * dt * 60;

      // Size interpolation
      if (p.radiusEnd > 0) {
        const progress = p.life / p.maxLife;
        p.radius = p.radius + (p.radiusEnd - p.radius) * (dt * 5);
      }

      // Alpha decay
      p.alpha = Math.max(0, p.alpha - p.alphaDecay * dt * 60);
    }

    // 3. อัปเดต Slash Arcs
    for (const s of this.slashArcs) {
      if (!s.active) continue;
      s.life += frameStep;
      s.alpha = Math.max(0, 1 - (s.life / s.maxLife));
      if (s.life >= s.maxLife) {
        s.active = false;
      }
    }

    // 4. อัปเดต Projectiles (ลูกไฟ, เกล็ดน้ำแข็ง, ใบมีดลม, เข็มพิษ)
    for (const pr of this.projectiles) {
      if (!pr.active) continue;
      pr.elapsed += dt;
      const t = Math.min(1, pr.elapsed / Math.max(0.05, pr.duration));
      const inv = 1 - t;
      pr.prevX = pr.x;
      pr.prevY = pr.y;
      pr.x = inv * inv * pr.x0 + 2 * inv * t * pr.cx + t * t * pr.x1;
      pr.y = inv * inv * pr.y0 + 2 * inv * t * pr.cy + t * t * pr.y1;

      const trail = this.allocParticle();
      if (trail) {
        const isStreakStyle =
          pr.style === 'shard' ||
          pr.style === 'crescent_blade' ||
          pr.style === 'ice_lance' ||
          pr.style === 'poison_needle';
        trail.type = isStreakStyle ? 'streak' : pr.style === 'snowflake' || pr.style === 'spirit_pulse' ? 'star' : 'circle';
        trail.x = pr.x + (Math.random() - 0.5) * 8;
        trail.y = pr.y + (Math.random() - 0.5) * 8;
        trail.vx = (pr.prevX - pr.x) * 0.16 + (pr.style === 'fireball' ? (Math.random() - 0.5) * 0.4 : 0);
        trail.vy = (pr.prevY - pr.y) * 0.16 + (pr.style === 'fireball' ? -0.6 : pr.style === 'alcohol_drop' ? 0.5 : 0);
        trail.radius = Math.max(1.8, pr.radius * 0.42);
        trail.radiusEnd = 0.4;
        trail.color = Math.random() > 0.45 ? pr.secondaryColor : pr.color;
        trail.lineWidth = Math.max(1.5, pr.radius * 0.35);
        trail.alpha = 0.82;
        trail.alphaDecay = 0.08;
        trail.life = 0;
        trail.maxLife = 12;
        trail.blendMode = pr.style === 'rock_boulder' || pr.style === 'sand_blast' ? 'source-over' : 'lighter';
      }

      if (t >= 1) {
        pr.active = false;
      }
    }

    // 5. อัปเดต Beams & Shock Waves
    for (const bw of this.beamWaves) {
      if (!bw.active) continue;
      bw.elapsed += dt;
      if (bw.elapsed >= bw.duration) {
        bw.active = false;
      }
    }

    // 5B. อัปเดต Special Impact Effects
    for (const se of this.specialEffects) {
      if (!se.active) continue;
      se.elapsed += dt;
      if (se.elapsed >= se.duration) {
        se.active = false;
      }
    }

    // 6. แสงสว่างจ้าของหน้าจอ (Screen Flash) & Ultimate Spotlight
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.8);
    }
    if (this.spotlightAlpha > 0) {
      this.spotlightAlpha = Math.max(0, this.spotlightAlpha - dt * 1.35);
    }
  }

  /**
   * วาดฉาก Canvas และคอมโพสิตอนุภาคด้วย Additive Blending
   */
  private render(): void {
    if (!this.ctx) return;
    const ctx = this.ctx;

    // เคลียร์พื้นหลังโปร่งใส
    ctx.clearRect(0, 0, this.width, this.height);

    // Phase 3: Ultimate Stage Spotlight & Subtle Edge Vignette
    if (this.spotlightAlpha > 0.01 && typeof ctx.createRadialGradient === 'function') {
      ctx.save();
      const vignette = ctx.createRadialGradient(
        this.spotlightX,
        this.spotlightY,
        Math.max(18, this.spotlightRadius * 0.42),
        this.spotlightX,
        this.spotlightY,
        Math.max(this.width, this.height) * 0.72
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(0.45, `rgba(10, 6, 4, ${Math.min(0.28, this.spotlightAlpha * 0.35).toFixed(3)})`);
      vignette.addColorStop(1, `rgba(6, 4, 3, ${Math.min(0.54, this.spotlightAlpha * 0.65).toFixed(3)})`);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, this.width, this.height);

      const glow = ctx.createRadialGradient(
        this.spotlightX,
        this.spotlightY,
        4,
        this.spotlightX,
        this.spotlightY,
        this.spotlightRadius * 1.15
      );
      glow.addColorStop(0, this.spotlightColor);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.26, this.spotlightAlpha * 0.28);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(this.spotlightX, this.spotlightY, this.spotlightRadius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // วาดอนุภาค
    for (const p of this.particles) {
      if (!p.active || p.alpha <= 0) continue;

      ctx.save();
      ctx.globalCompositeOperation = p.blendMode;
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));

      ctx.translate(p.x, p.y);
      if (p.rotation !== 0) {
        ctx.rotate(p.rotation);
      }

      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.lineWidth;

      switch (p.type) {
        case 'circle': {
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, p.radius), 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'spark': {
          // ประกายแสงแหลมพุ่งตามทิศทาง
          const speed = Math.hypot(p.vx, p.vy);
          const len = Math.max(p.radius * 2, speed * 2.2);
          ctx.beginPath();
          ctx.moveTo(-len / 2, 0);
          ctx.lineTo(len / 2, 0);
          ctx.stroke();

          // จุดศูนย์กลางประกาย
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, p.radius * 0.6), 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'ring':
        case 'shockwave': {
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, p.radius), 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case 'cross': {
          // เครื่องหมายบวก/กากบาท (ฮีลฟื้นฟู ✚)
          const sz = p.radius;
          ctx.beginPath();
          ctx.moveTo(-sz, 0);
          ctx.lineTo(sz, 0);
          ctx.moveTo(0, -sz);
          ctx.lineTo(0, sz);
          ctx.stroke();
          break;
        }
        case 'star': {
          // ดาวประกาย 4 แฉก
          const sz = p.radius;
          ctx.beginPath();
          ctx.moveTo(0, -sz * 1.5);
          ctx.lineTo(sz * 0.35, -sz * 0.35);
          ctx.lineTo(sz * 1.5, 0);
          ctx.lineTo(sz * 0.35, sz * 0.35);
          ctx.lineTo(0, sz * 1.5);
          ctx.lineTo(-sz * 0.35, sz * 0.35);
          ctx.lineTo(-sz * 1.5, 0);
          ctx.lineTo(-sz * 0.35, -sz * 0.35);
          ctx.closePath();
          ctx.fill();
          break;
        }
        case 'hex': {
          // หกเหลี่ยมเกราะป้องกัน
          const r = p.radius;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i;
            const hx = r * Math.cos(angle);
            const hy = r * Math.sin(angle);
            if (i === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.stroke();
          break;
        }
        case 'streak': {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-p.vx * 3, -p.vy * 3);
          ctx.stroke();
          break;
        }
        case 'light_shaft': {
          // ลำแสงโปร่งแสงแนวตั้งไล่เฉดนุ่มนวล (Rising / Falling Aura Light Shaft)
          const halfW = Math.max(2, p.radius);
          const len = Math.max(36, p.length || 90);
          const progress = Math.min(1, p.life / Math.max(1, p.maxLife));
          const envAlpha = Math.sin(progress * Math.PI);
          const finalAlpha = Math.max(0, Math.min(1, p.alpha * envAlpha));
          if (finalAlpha <= 0.01) break;

          ctx.globalAlpha = finalAlpha;
          const dir = p.vy > 0.15 ? 1 : -1; // พุ่งขึ้น (-1) สำหรับบัพ/SP หรือกดลง (+1) สำหรับดีบัพ
          const endY = dir * len;

          if (typeof ctx.createLinearGradient === 'function') {
            const grad = ctx.createLinearGradient(0, 0, 0, endY);
            grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
            grad.addColorStop(0.28, p.color);
            grad.addColorStop(0.68, p.color);
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = grad;
          }
          ctx.beginPath();
          ctx.moveTo(-halfW, 0);
          ctx.lineTo(halfW, 0);
          ctx.lineTo(halfW * 0.55, endY);
          ctx.lineTo(-halfW * 0.55, endY);
          ctx.closePath();
          ctx.fill();

          // แกนแสงสว่างด้านในบางๆ ให้ความรู้สึกนุ่มนวลและมีมิติ
          const coreW = Math.max(1, halfW * 0.32);
          ctx.globalAlpha = finalAlpha * 0.72;
          if (typeof ctx.createLinearGradient === 'function') {
            const coreGrad = ctx.createLinearGradient(0, 0, 0, endY);
            coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
            coreGrad.addColorStop(0.35, p.colorEnd || '#ffffff');
            coreGrad.addColorStop(0.75, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = coreGrad;
          } else {
            ctx.fillStyle = p.colorEnd || '#ffffff';
          }
          ctx.fillRect(-coreW, dir < 0 ? endY : 0, coreW * 2, len);
          break;
        }
        case 'mote': {
          // ละอองฝุ่นเรืองแสง (Glowing Buff / Mana Dust Mote) พร้อมรัศมีฟุ้งนุ่ม
          const r = Math.max(1.2, p.radius);
          const haloR = r * 2.6;
          const swayX = Math.sin(p.life * 0.16 + p.rotation) * 2.2;
          if (typeof ctx.createRadialGradient === 'function') {
            const grad = ctx.createRadialGradient(swayX, 0, 0, swayX, 0, haloR);
            grad.addColorStop(0, p.colorEnd || '#ffffff');
            grad.addColorStop(0.35, p.color);
            grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = grad;
          }
          ctx.beginPath();
          ctx.arc(swayX, 0, haloR, 0, Math.PI * 2);
          ctx.fill();

          // จุดแกนสว่างเล็กๆ ตรงกลาง
          ctx.fillStyle = p.colorEnd || '#ffffff';
          ctx.beginPath();
          ctx.arc(swayX, 0, Math.max(0.6, r * 0.48), 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'ground_halo': {
          // วงแหวนแสงพื้นแบบ 2.5D ใต้เท้าตัวละคร
          const r = Math.max(6, p.radius);
          ctx.scale(1, 0.34);
          if (typeof ctx.createRadialGradient === 'function') {
            const fillGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
            fillGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
            fillGrad.addColorStop(0.72, p.color);
            fillGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * 0.38));
            ctx.fillStyle = fillGrad;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.beginPath();
          ctx.arc(0, 0, r, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
      }

      ctx.restore();
    }

    // วาด Slash Arcs
    for (const s of this.slashArcs) {
      if (!s.active || s.alpha <= 0) continue;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = s.alpha;

      // Outer glow
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width * 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2);
      ctx.stroke();

      // Inner brilliant core
      ctx.strokeStyle = s.coreColor;
      ctx.lineWidth = Math.max(1.5, s.width * 0.7);
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2);
      ctx.stroke();

      ctx.restore();
    }

    // วาด Beams / Lightning / Waves / Pillars
    for (const bw of this.beamWaves) {
      if (!bw.active) continue;
      this.renderBeamWave(ctx, bw);
    }

    // วาด Projectiles
    for (const pr of this.projectiles) {
      if (!pr.active) continue;
      this.renderProjectile(ctx, pr);
    }

    // วาด Special Impact Effects (เขี้ยวเพลิง, กรงเล็บสามคม, กระจกยาตะ, ระฆังทอง ฯลฯ)
    for (const se of this.specialEffects) {
      if (!se.active) continue;
      this.renderSpecialEffect(ctx, se);
    }

    // Full screen flash overlay (เมื่อติดคริติคอลหนัก หรือใช้ท่าไม้ตาย)
    if (this.flashAlpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = Math.min(0.45, this.flashAlpha);
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }
  }

  // ==========================================================================
  // Particle Allocator & Coordinates Helpers
  // ==========================================================================

  private allocParticle(): Particle | null {
    const effectiveMax = Math.max(40, Math.floor(this.maxParticles * graphicsManager.getParticleScale()));
    for (let i = 0; i < effectiveMax; i++) {
      if (!this.particles[i].active) {
        this.particles[i].active = true;
        this.particles[i].ax = 0;
        this.particles[i].ay = 0;
        this.particles[i].rotation = 0;
        this.particles[i].rotationSpeed = 0;
        this.particles[i].radiusEnd = 0;
        this.particles[i].blendMode = 'lighter';
        this.particles[i].lineWidth = 1;
        return this.particles[i];
      }
    }
    // หากเต็ม สุ่มแทนที่ตัวที่ใกล้หมดอายุ
    const p = this.particles[Math.floor(Math.random() * this.maxParticles)];
    p.active = true;
    p.ax = 0;
    p.ay = 0;
    p.rotation = 0;
    p.rotationSpeed = 0;
    p.radiusEnd = 0;
    p.blendMode = 'lighter';
    p.lineWidth = 1;
    return p;
  }

  private renderProjectile(ctx: CanvasRenderingContext2D, pr: ProjectileData): void {
    const angle = Math.atan2(pr.y - pr.prevY, pr.x - pr.prevX) || 0;
    const isSolidStyle = pr.style === 'rock_boulder' || pr.style === 'sand_blast';
    ctx.save();
    ctx.globalCompositeOperation = isSolidStyle ? 'source-over' : 'lighter';

    // Comet tail streak
    ctx.strokeStyle = pr.color;
    ctx.lineWidth = pr.style === 'crescent_blade' ? pr.radius * 0.55 : pr.radius * 1.1;
    ctx.lineCap = 'round';
    ctx.globalAlpha = isSolidStyle ? 0.5 : 0.72;
    ctx.beginPath();
    ctx.moveTo(pr.x - Math.cos(angle) * (pr.radius * 3.4), pr.y - Math.sin(angle) * (pr.radius * 3.4));
    ctx.lineTo(pr.x, pr.y);
    ctx.stroke();

    ctx.translate(pr.x, pr.y);
    ctx.rotate(angle);

    switch (pr.style) {
      case 'fireball': {
        // ลูกไฟหางเปลวเพลิงหยัก + แกนเหลืองขาว
        const t = pr.elapsed * 22 + pr.seed;
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.moveTo(pr.radius * 2.1, 0);
        for (let k = 1; k <= 7; k++) {
          const a = (k / 8) * Math.PI * 2;
          const flick = pr.radius * (1.45 + Math.sin(t + k * 2.1) * 0.45);
          ctx.lineTo(Math.cos(a) * flick - pr.radius * 0.35, Math.sin(a) * flick);
        }
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = 0.94;
        ctx.fillStyle = pr.secondaryColor;
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius * 1.12, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.arc(pr.radius * 0.18, 0, pr.radius * 0.56, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'crescent_blade': {
        // คลื่นใบมีดลมรูปพระจันทร์เสี้ยวสีเทาเงินคมกริบ
        const span = pr.radius * 2.4;
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.moveTo(pr.radius * 0.6, -span);
        ctx.quadraticCurveTo(pr.radius * 2.4, 0, pr.radius * 0.6, span);
        ctx.quadraticCurveTo(pr.radius * 1.15, 0, pr.radius * 0.6, -span);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = 0.98;
        ctx.strokeStyle = pr.coreColor;
        ctx.lineWidth = Math.max(2, pr.radius * 0.34);
        ctx.beginPath();
        ctx.moveTo(pr.radius * 0.55, -span * 0.92);
        ctx.quadraticCurveTo(pr.radius * 2.25, 0, pr.radius * 0.55, span * 0.92);
        ctx.stroke();
        break;
      }
      case 'water_droplet': {
        // หยดกระสุนน้ำแรงดันสูง + แสงสะท้อนสีขาวฟ้า
        const r = pr.radius * 1.25;
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.moveTo(r * 1.6, 0);
        ctx.quadraticCurveTo(0, r * 1.15, -r * 1.3, 0);
        ctx.quadraticCurveTo(0, -r * 1.15, r * 1.6, 0);
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = 0.95;
        ctx.fillStyle = pr.secondaryColor;
        ctx.beginPath();
        ctx.arc(r * 0.15, 0, r * 0.58, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.arc(r * 0.32, -r * 0.18, r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'ice_lance': {
        // หอกผลึกน้ำแข็งเรียวยาวคมกริบ
        const len = pr.radius * 3.1;
        const hw = pr.radius * 0.62;
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.moveTo(len, 0);
        ctx.lineTo(0, hw);
        ctx.lineTo(-len * 0.95, hw * 0.35);
        ctx.lineTo(-len * 0.75, 0);
        ctx.lineTo(-len * 0.95, -hw * 0.35);
        ctx.lineTo(0, -hw);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = pr.coreColor;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-len * 0.7, 0);
        ctx.lineTo(len, 0);
        ctx.stroke();
        break;
      }
      case 'snowflake': {
        // เกล็ดหิมะ 6 แฉกหมุนตัว
        ctx.rotate(pr.elapsed * 9 + pr.seed);
        const r = pr.radius * 1.45;
        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = pr.secondaryColor;
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * -r, Math.sin(a) * -r);
          ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          ctx.stroke();
        }
        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius * 0.38, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'poison_needle': {
        // เข็มพิษเรียวแหลมปลายม่วง-เขียวนีออน
        const len = pr.radius * 2.7;
        const hw = pr.radius * 0.34;
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = pr.secondaryColor;
        ctx.beginPath();
        ctx.moveTo(len, 0);
        ctx.lineTo(-len * 0.85, hw);
        ctx.lineTo(-len * 0.65, 0);
        ctx.lineTo(-len * 0.85, -hw);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.arc(len * 0.6, 0, pr.radius * 0.25, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'rock_boulder': {
        // ก้อนหินเหลี่ยม 3 มิติหมุนกระแทก
        ctx.rotate(pr.elapsed * 8 + pr.seed);
        const r = pr.radius * 1.45;
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = '#5d4037';
        ctx.strokeStyle = '#d7ccc8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const jitter = 0.82 + ((i * 7 + Math.round(pr.seed)) % 3) * 0.14;
          const rx = Math.cos(a) * r * jitter;
          const ry = Math.sin(a) * r * jitter;
          if (i === 0) ctx.moveTo(rx, ry);
          else ctx.lineTo(rx, ry);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'vine_drain': {
        // ปลายแส้เถาวัลย์หนามสีเขียวสด
        const len = pr.radius * 2.4;
        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = pr.secondaryColor;
        ctx.lineWidth = Math.max(2.6, pr.radius * 0.55);
        ctx.beginPath();
        ctx.moveTo(-len, Math.sin(pr.elapsed * 20) * pr.radius * 0.6);
        ctx.quadraticCurveTo(0, -Math.sin(pr.elapsed * 20) * pr.radius * 0.8, len, 0);
        ctx.stroke();
        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.arc(len, 0, pr.radius * 0.42, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'leaf_petal': {
        // ใบไม้/สมุนไพรหมุนร่อน
        ctx.rotate(Math.sin(pr.elapsed * 14 + pr.seed) * 0.6);
        const r = pr.radius * 1.4;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = pr.secondaryColor;
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.quadraticCurveTo(0, r * 0.8, -r, 0);
        ctx.quadraticCurveTo(0, -r * 0.8, r, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = pr.coreColor;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.7, 0);
        ctx.lineTo(r * 0.7, 0);
        ctx.stroke();
        break;
      }
      case 'alcohol_drop': {
        // หยดฝนสุราสีอำพัน-ม่วง
        const r = pr.radius * 1.2;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = '#ffb300';
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ce93d8';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        break;
      }
      case 'sand_blast': {
        // กรวยพายุทรายสาดใส่เป้า
        ctx.globalAlpha = 0.82;
        for (let i = 0; i < 5; i++) {
          const ox = (i - 2) * pr.radius * 0.55;
          const oy = Math.sin(pr.elapsed * 24 + i * 2) * pr.radius * 0.75;
          ctx.fillStyle = i % 2 === 0 ? '#d7ccc8' : '#ffcc80';
          ctx.beginPath();
          ctx.arc(ox, oy, pr.radius * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'spirit_pulse': {
        // วงคลื่นจิต + ดาว 4 แฉก
        const r = pr.radius * 1.45;
        ctx.globalAlpha = 0.78;
        ctx.strokeStyle = pr.secondaryColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.9);
        ctx.lineTo(r * 0.25, -r * 0.25);
        ctx.lineTo(r * 0.9, 0);
        ctx.lineTo(r * 0.25, r * 0.25);
        ctx.lineTo(0, r * 0.9);
        ctx.lineTo(-r * 0.25, r * 0.25);
        ctx.lineTo(-r * 0.9, 0);
        ctx.lineTo(-r * 0.25, -r * 0.25);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'saw_gear': {
        // ⚙️ จักรเฟืองใบมีดเหล็กหมุนความเร็วสูง + ประกายไฟตีเหล็กสีทอง
        const r = pr.radius * 1.45;
        const teeth = 8;
        const spin = pr.elapsed * 22 + pr.seed;
        ctx.rotate(spin);

        // ขอบฟันเฟืองคมโลหะ
        ctx.globalAlpha = 0.94;
        ctx.fillStyle = pr.secondaryColor;
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const ang = (i * Math.PI) / teeth;
          const rad = i % 2 === 0 ? r * 1.25 : r * 0.78;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // แกนกลางเฟืองและสะเก็ดไฟสีทอง
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = pr.coreColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.95, 0, Math.PI * 1.35);
        ctx.stroke();
        break;
      }
      case 'steel_spear': {
        // 🗡️ หอกเหล็กกล้าพุ่งทะลวง + วงแหวนแหวกอากาศ + สะเก็ดไฟตีเหล็ก
        const len = pr.radius * 3.1;
        const halfW = pr.radius * 0.68;

        // วงแหวนแหวกอากาศ (Sonic Ring)
        ctx.globalAlpha = 0.72;
        ctx.strokeStyle = pr.coreColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(-len * 0.2, 0, halfW * 0.55, halfW * 1.55, 0, 0, Math.PI * 2);
        ctx.stroke();

        // ด้ามและหัวหอกโลหะโครเมียม
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.moveTo(len, 0);
        ctx.lineTo(0, halfW);
        ctx.lineTo(-len * 0.85, halfW * 0.28);
        ctx.lineTo(-len * 0.85, -halfW * 0.28);
        ctx.lineTo(0, -halfW);
        ctx.closePath();
        ctx.fill();

        // สันคมแสงสะท้อนโครเมียม
        ctx.fillStyle = pr.secondaryColor;
        ctx.beginPath();
        ctx.moveTo(len * 0.95, 0);
        ctx.lineTo(-len * 0.3, halfW * 0.35);
        ctx.lineTo(-len * 0.65, 0);
        ctx.lineTo(-len * 0.3, -halfW * 0.35);
        ctx.closePath();
        ctx.fill();

        // ประกายปลายหอกสีทอง
        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.arc(len * 0.62, 0, pr.radius * 0.32, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'herb_bandage': {
        // 🩹🌿 สมุนไพรพันแผล: ม้วนผ้าพันแผลสีครีม + ใบยาสมุนไพรสีมรกต + เครื่องหมายกางเขนฟื้นฟู
        const r = pr.radius * 1.1;
        // ริบบิ้นผ้าพันแผลปลิวด้านหลัง
        ctx.globalAlpha = 0.78;
        ctx.strokeStyle = '#f5f5dc';
        ctx.lineWidth = r * 0.62;
        ctx.beginPath();
        ctx.moveTo(-r * 2.2, Math.sin(pr.elapsed * 20) * 4);
        ctx.quadraticCurveTo(-r * 1.1, -r * 0.55, 0, 0);
        ctx.stroke();

        // ม้วนผ้าพันแผลทรงกลม
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = '#fffde7';
        ctx.strokeStyle = '#66bb6a';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // ใบสมุนไพรคู่สีเขียวมรกต + กากบาทฟื้นฟู
        ctx.fillStyle = '#2e7d32';
        ctx.beginPath();
        ctx.ellipse(r * 0.35, -r * 0.55, r * 0.48, r * 0.22, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#43a047';
        ctx.fillRect(-r * 0.16, -r * 0.46, r * 0.32, r * 0.92);
        ctx.fillRect(-r * 0.46, -r * 0.16, r * 0.92, r * 0.32);
        break;
      }
      case 'silver_acupuncture': {
        // 🪡 เข็มทิพย์ถอนพิษ: เข็มเงินฝังเข็มเรียวแหลมหัวทองคำ + ประกายชำระล้างสีมิ้นต์
        const len = pr.radius * 2.9;
        // ลำแสงประกายมิ้นต์-ขาว
        ctx.globalAlpha = 0.52;
        ctx.strokeStyle = '#64ffda';
        ctx.lineWidth = pr.radius * 0.52;
        ctx.beginPath();
        ctx.moveTo(-len * 0.95, 0);
        ctx.lineTo(len * 0.85, 0);
        ctx.stroke();

        // ตัวเข็มเงินเรียวคม
        ctx.globalAlpha = 0.98;
        ctx.fillStyle = '#eceff1';
        ctx.beginPath();
        ctx.moveTo(len, 0);
        ctx.lineTo(-len * 0.6, pr.radius * 0.22);
        ctx.lineTo(-len * 0.6, -pr.radius * 0.22);
        ctx.closePath();
        ctx.fill();

        // ด้ามเข็มทองคำพันเกลียว
        ctx.fillStyle = '#ffd54f';
        ctx.fillRect(-len * 0.95, -pr.radius * 0.26, len * 0.38, pr.radius * 0.52);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(len * 0.55, 0, pr.radius * 0.42, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'heartbeat_ecg': {
        // ❤️‍🔥 กระตุ้นชีพจร: ลูกคลื่นชีพจรทับทิม + เส้นกราฟหัวใจเต้น (ECG) ไล่ตามหลัง
        const r = pr.radius * 1.1;
        // เส้นกราฟ ECG สีแดงทับทิม-ส้มทอง
        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = '#ff5252';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-r * 3.1, 0);
        ctx.lineTo(-r * 2.1, 0);
        ctx.lineTo(-r * 1.7, -r * 1.25);
        ctx.lineTo(-r * 1.25, r * 0.95);
        ctx.lineTo(-r * 0.8, -r * 0.45);
        ctx.lineTo(0, 0);
        ctx.stroke();

        // แกนลูกคลื่นชีพจรเรืองแสง
        ctx.fillStyle = '#ff9100';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff3e0';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'overcharge_core': {
        // ⚡🔮 เร่งประจุวิญญาณ: แกนคริสตัลหมุนเร็วสีฟ้า-ทอง + วงแหวนประจุไขว้
        const r = pr.radius * 1.15;
        const spin = pr.elapsed * 16;

        ctx.globalAlpha = 0.88;
        ctx.strokeStyle = '#40c4ff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.45, r * 0.55, spin, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#ffab00';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.45, r * 0.55, -spin + Math.PI * 0.5, 0, Math.PI * 2);
        ctx.stroke();

        // แกนกลางคริสตัลทรงเพชร
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r * 0.8, 0);
        ctx.lineTo(0, r * 0.65);
        ctx.lineTo(-r * 0.8, 0);
        ctx.lineTo(0, -r * 0.65);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'shard': {
        const len = pr.radius * 2.2;
        const halfW = pr.radius * 0.72;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = pr.secondaryColor;
        ctx.beginPath();
        ctx.moveTo(len, 0);
        ctx.lineTo(0, halfW);
        ctx.lineTo(-len * 0.75, 0);
        ctx.lineTo(0, -halfW);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.moveTo(len * 0.7, 0);
        ctx.lineTo(0, halfW * 0.45);
        ctx.lineTo(-len * 0.45, 0);
        ctx.lineTo(0, -halfW * 0.45);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'bolt': {
        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = pr.secondaryColor;
        ctx.lineWidth = pr.radius * 0.85;
        ctx.beginPath();
        ctx.moveTo(-pr.radius * 2.6, -pr.radius * 0.35);
        ctx.lineTo(-pr.radius * 0.6, pr.radius * 0.45);
        ctx.lineTo(pr.radius * 1.8, 0);
        ctx.stroke();

        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.arc(pr.radius * 0.9, 0, pr.radius * 0.52, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      default: {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius * 1.65, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.92;
        ctx.fillStyle = pr.secondaryColor;
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius * 0.48, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }

    ctx.restore();
  }

  private renderBeamWave(ctx: CanvasRenderingContext2D, bw: BeamWaveData): void {
    const progress = Math.min(1, bw.elapsed / Math.max(0.05, bw.duration));
    const envelope = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);
    if (envelope <= 0.01) return;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (bw.kind === 'lightning') {
      const startX = bw.x1 + Math.sin(bw.seed * 7.3) * 18;
      const startY = Math.max(12, bw.y1 - 240);
      const segments = 7;
      const jitterScale = Math.sin(progress * Math.PI * 6 + bw.seed) * 14;

      const drawBoltPath = (offsetX: number) => {
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        for (let i = 1; i < segments; i++) {
          const t = i / segments;
          const jag = ((i % 2 === 0 ? 1 : -1) * 18 + Math.sin(bw.seed * 13 + i * 5) * 10 + jitterScale) * (1 - t * 0.35);
          ctx.lineTo(startX + (bw.x1 - startX) * t + jag + offsetX, startY + (bw.y1 - startY) * t);
        }
        ctx.lineTo(bw.x1, bw.y1);
      };

      ctx.globalAlpha = envelope * 0.8;
      ctx.strokeStyle = bw.color;
      ctx.lineWidth = bw.width * 1.45;
      drawBoltPath(0);
      ctx.stroke();

      ctx.globalAlpha = envelope;
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = Math.max(2.5, bw.width * 0.42);
      drawBoltPath(0);
      ctx.stroke();

      ctx.globalAlpha = envelope * 0.65;
      ctx.fillStyle = bw.secondaryColor;
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, bw.width * (1.2 + progress * 0.8), 0, Math.PI * 2);
      ctx.fill();
    } else if (bw.kind === 'pillar') {
      const topY = Math.max(10, bw.y1 - 230);
      const bottomY = bw.y1 + 48;
      const curW = bw.width * (0.75 + Math.sin(progress * Math.PI) * 0.65);

      ctx.globalAlpha = envelope * 0.55;
      ctx.fillStyle = bw.color;
      ctx.fillRect(bw.x1 - curW * 0.85, topY, curW * 1.7, bottomY - topY);

      ctx.globalAlpha = envelope * 0.85;
      ctx.fillStyle = bw.secondaryColor;
      ctx.fillRect(bw.x1 - curW * 0.48, topY + 12, curW * 0.96, bottomY - topY - 12);

      ctx.globalAlpha = envelope;
      ctx.fillStyle = bw.coreColor;
      ctx.fillRect(bw.x1 - curW * 0.18, topY + 24, curW * 0.36, bottomY - topY - 24);

      ctx.globalAlpha = envelope * 0.78;
      ctx.strokeStyle = bw.secondaryColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(bw.x1, bottomY - 12, curW * (1.1 + progress * 0.9), curW * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (bw.kind === 'wave') {
      const travel = Math.min(1.08, progress * 1.32);
      const cx = bw.x0 + (bw.x1 - bw.x0) * travel;
      const cy = bw.y0 + (bw.y1 - bw.y0) * travel;
      const dirX = bw.x1 >= bw.x0 ? 1 : -1;
      const span = bw.width * (1.8 + travel * 1.6);

      ctx.globalAlpha = envelope * 0.8;
      ctx.strokeStyle = bw.color;
      ctx.lineWidth = 10 + travel * 6;
      ctx.beginPath();
      ctx.moveTo(cx - dirX * 14, cy - span);
      ctx.quadraticCurveTo(cx + dirX * span * 0.75, cy, cx - dirX * 14, cy + span);
      ctx.stroke();

      ctx.globalAlpha = envelope;
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - dirX * 8, cy - span * 0.9);
      ctx.quadraticCurveTo(cx + dirX * span * 0.7, cy, cx - dirX * 8, cy + span * 0.9);
      ctx.stroke();
    } else if (bw.kind === 'volcano') {
      // ปล่องภูเขาไฟระเบิด: รอยแยกแมกมา + กรวยลาวาพุ่งขึ้น + หินภูเขาไฟลอย
      const footY = bw.y1 + 38;
      const eruptH = 195 * Math.sin(Math.min(1, progress * 1.3) * Math.PI * 0.6);
      ctx.globalAlpha = envelope * 0.72;
      ctx.fillStyle = bw.color;
      ctx.beginPath();
      ctx.moveTo(bw.x1 - bw.width * 1.15, footY);
      ctx.lineTo(bw.x1 - bw.width * 0.42, footY - eruptH);
      ctx.lineTo(bw.x1 + bw.width * 0.42, footY - eruptH);
      ctx.lineTo(bw.x1 + bw.width * 1.15, footY);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = envelope * 0.94;
      ctx.fillStyle = bw.coreColor;
      ctx.beginPath();
      ctx.moveTo(bw.x1 - bw.width * 0.55, footY);
      ctx.lineTo(bw.x1, footY - eruptH * 0.92);
      ctx.lineTo(bw.x1 + bw.width * 0.55, footY);
      ctx.closePath();
      ctx.fill();

      ctx.globalAlpha = envelope * 0.85;
      ctx.strokeStyle = bw.secondaryColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(bw.x1, footY, bw.width * (1.2 + progress * 0.7), bw.width * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (bw.kind === 'chimera_flamethrower') {
      // 🔥🦁 พ่นไฟต่อเนื่อง Flamethrower 3 จังหวะ (ไคเมรา: เพลิงกัลป์สามเศียรสะกดสมรภูมิ)
      const dx = bw.x1 - bw.x0;
      const dy = bw.y1 - bw.y0;
      const fullLen = Math.max(40, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const reach = Math.min(1, progress / 0.16);
      const streamLen = fullLen * reach;
      // แรงดันไฟกระเพื่อม 3 ระลอกสอดคล้องกับดาเมจ 3 Hit
      const surge3 = 1 + 0.28 * Math.pow(Math.abs(Math.sin(progress * Math.PI * 3)), 1.5);
      const endSpread = Math.max(46, bw.width * 1.15) * surge3;
      const nozzleR = 11 * surge3;
      const phase = progress * 28 + bw.seed;

      ctx.save();
      ctx.translate(bw.x0, bw.y0);
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';

      // 1) ชั้นนอก: ลำเปลวไฟทรงกรวยแดง-ส้มปั่นป่วน
      const segs = 14;
      const outerGrad = ctx.createLinearGradient(0, 0, streamLen, 0);
      outerGrad.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      outerGrad.addColorStop(0.28, 'rgba(249, 115, 22, 0.88)');
      outerGrad.addColorStop(0.75, 'rgba(220, 38, 38, 0.78)');
      outerGrad.addColorStop(1, 'rgba(153, 27, 27, 0.15)');

      ctx.globalAlpha = envelope * 0.9;
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.moveTo(0, -nozzleR * 0.7);
      for (let i = 1; i <= segs; i++) {
        const t = i / segs;
        const x = streamLen * t;
        const spread = nozzleR + (endSpread - nozzleR) * Math.pow(t, 0.85);
        const turb = Math.sin(phase - t * 11 + i) * (7 + t * 13);
        ctx.lineTo(x, -spread + turb);
      }
      for (let i = segs; i >= 1; i--) {
        const t = i / segs;
        const x = streamLen * t;
        const spread = nozzleR + (endSpread - nozzleR) * Math.pow(t, 0.85);
        const turb = Math.cos(phase - t * 10 + i * 1.4) * (7 + t * 13);
        ctx.lineTo(x, spread + turb);
      }
      ctx.lineTo(0, nozzleR * 0.7);
      ctx.closePath();
      ctx.fill();

      // 2) ชั้นกลาง: แกนเปลวเพลิงสีส้ม-ทองร้อนแรง
      const midGrad = ctx.createLinearGradient(0, 0, streamLen, 0);
      midGrad.addColorStop(0, '#ffffff');
      midGrad.addColorStop(0.35, '#fde047');
      midGrad.addColorStop(0.8, '#f97316');
      midGrad.addColorStop(1, 'rgba(234, 88, 12, 0.1)');

      ctx.globalAlpha = envelope * 0.95;
      ctx.fillStyle = midGrad;
      ctx.beginPath();
      ctx.moveTo(0, -nozzleR * 0.42);
      for (let i = 1; i <= segs; i++) {
        const t = i / segs;
        const x = streamLen * t;
        const spread = nozzleR * 0.5 + (endSpread * 0.56 - nozzleR * 0.5) * Math.pow(t, 0.9);
        const turb = Math.sin(phase * 1.25 - t * 13) * (4 + t * 8);
        ctx.lineTo(x, -spread + turb);
      }
      for (let i = segs; i >= 1; i--) {
        const t = i / segs;
        const x = streamLen * t;
        const spread = nozzleR * 0.5 + (endSpread * 0.56 - nozzleR * 0.5) * Math.pow(t, 0.9);
        const turb = Math.cos(phase * 1.2 - t * 12) * (4 + t * 8);
        ctx.lineTo(x, spread + turb);
      }
      ctx.lineTo(0, nozzleR * 0.42);
      ctx.closePath();
      ctx.fill();

      // 3) แกนในสีขาวจ้าจากปากพ่น
      ctx.globalAlpha = envelope;
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = Math.max(4, nozzleR * 0.62);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(streamLen * 0.86, Math.sin(phase) * 5);
      ctx.stroke();

      // 4) ลูกไฟโอบล้อมเผาไหม้ที่เป้าหมาย + สะเก็ดถ่านไฟ 12 จุด
      if (reach >= 0.85) {
        const burnR = endSpread * (0.95 + Math.sin(phase * 0.8) * 0.14);
        const burnGrad = ctx.createRadialGradient(streamLen, 0, 6, streamLen, 0, burnR);
        burnGrad.addColorStop(0, '#ffffff');
        burnGrad.addColorStop(0.32, '#fde047');
        burnGrad.addColorStop(0.68, 'rgba(234, 88, 12, 0.72)');
        burnGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.globalAlpha = envelope * 0.95;
        ctx.fillStyle = burnGrad;
        ctx.beginPath();
        ctx.arc(streamLen, 0, burnR, 0, Math.PI * 2);
        ctx.fill();

        for (let e = 0; e < 12; e++) {
          const frac = ((progress * 2.4 + e / 12) % 1);
          const ex = streamLen * (0.25 + frac * 0.85);
          const ey = Math.sin(phase + e * 2.3) * (endSpread * 0.78 * frac);
          const er = (2.5 + (e % 3) * 1.4) * (1 - frac * 0.45);
          ctx.fillStyle = e % 2 === 0 ? '#fef08a' : '#fb923c';
          ctx.beginPath();
          ctx.arc(ex, ey, er, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // แสงจ้าปากกระบอกไฟฝั่งไคเมรา
      const muzzleGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, nozzleR * 2.1);
      muzzleGrad.addColorStop(0, '#ffffff');
      muzzleGrad.addColorStop(0.45, '#fde047');
      muzzleGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = muzzleGrad;
      ctx.beginPath();
      ctx.arc(0, 0, nozzleR * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    } else if (bw.kind === 'flame_wave') {
      // 🔥 คลื่นเพลิงผลาญทัพ (fire_aoe): กำแพงเปลวเพลิงหยัก 3 ชั้น + ประกายไฟพุ่งกวาดทั้งสนามศัตรู
      const travel = Math.min(1.08, progress * 1.28);
      const cx = bw.x0 + (bw.x1 - bw.x0) * travel;
      const cy = bw.y0 + (bw.y1 - bw.y0) * travel;
      const dirX = bw.x1 >= bw.x0 ? 1 : -1;
      const halfSpan = Math.max(58, bw.width * (2.15 + travel * 1.35));
      const depth = 36 + travel * 28;
      const tongues = 9;
      const phase = progress * 18 + bw.seed;

      // 1) ชั้นนอก: กำแพงเปลวเพลิงแดงส้มหยักเป็นลิ้นไฟ
      ctx.globalAlpha = envelope * 0.78;
      ctx.fillStyle = bw.color || '#ff3d00';
      ctx.beginPath();
      ctx.moveTo(cx - dirX * depth * 0.95, cy - halfSpan);
      for (let i = 0; i <= tongues; i++) {
        const t = i / tongues;
        const py = cy - halfSpan + t * halfSpan * 2;
        const arch = Math.sin(t * Math.PI);
        const flick = Math.sin(phase + i * 2.1) * 10;
        const px = cx + dirX * (arch * depth + (i % 2 === 0 ? 14 : -4) + flick);
        ctx.lineTo(px, py);
      }
      ctx.lineTo(cx - dirX * depth * 0.95, cy + halfSpan);
      ctx.quadraticCurveTo(cx - dirX * depth * 0.15, cy, cx - dirX * depth * 0.95, cy - halfSpan);
      ctx.closePath();
      ctx.fill();

      // 2) ชั้นกลาง: สันคลื่นไฟสีส้มทองร้อนแรง
      ctx.globalAlpha = envelope * 0.92;
      ctx.strokeStyle = bw.secondaryColor || '#ff9100';
      ctx.lineWidth = 10 + travel * 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - dirX * 12, cy - halfSpan * 0.88);
      ctx.quadraticCurveTo(cx + dirX * depth * 1.05, cy, cx - dirX * 12, cy + halfSpan * 0.88);
      ctx.stroke();

      // 3) แกนในสีเหลืองขาว + ประกายไฟปลิวตามแนวคลื่น
      ctx.globalAlpha = envelope;
      ctx.strokeStyle = bw.coreColor || '#fff59d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - dirX * 4, cy - halfSpan * 0.76);
      ctx.quadraticCurveTo(cx + dirX * depth * 0.92, cy, cx - dirX * 4, cy + halfSpan * 0.76);
      ctx.stroke();

      for (let e = 0; e < 8; e++) {
        const et = (e + 0.5) / 8;
        const ey = cy - halfSpan * 0.85 + et * halfSpan * 1.7 + Math.sin(phase + e * 1.7) * 6;
        const ex = cx - dirX * (16 + ((e * 19 + progress * 48) % 38));
        ctx.globalAlpha = envelope * 0.88;
        ctx.fillStyle = e % 2 === 0 ? '#fff59d' : '#ffab00';
        ctx.beginPath();
        ctx.arc(ex, ey, 2.5 + (e % 3) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (bw.kind === 'tsunami') {
      // คลื่นยักษ์สึนามิม้วนเกลียว 3 ชั้น + ฟองคลื่นขาว
      const travel = Math.min(1.06, progress * 1.25);
      const cx = bw.x0 + (bw.x1 - bw.x0) * travel;
      const cy = bw.y0 + (bw.y1 - bw.y0) * travel;
      const dirX = bw.x1 >= bw.x0 ? 1 : -1;
      const h = bw.width * (2.2 + travel * 1.3);

      for (let layer = 0; layer < 2; layer++) {
        const offset = layer * -dirX * 18;
        ctx.globalAlpha = envelope * (layer === 0 ? 0.78 : 0.95);
        ctx.strokeStyle = layer === 0 ? bw.color : bw.coreColor;
        ctx.lineWidth = layer === 0 ? 18 : 6;
        ctx.beginPath();
        ctx.moveTo(cx + offset - dirX * 26, cy + h * 0.85);
        ctx.bezierCurveTo(
          cx + offset + dirX * h * 0.75,
          cy + h * 0.25,
          cx + offset + dirX * h * 0.85,
          cy - h * 0.95,
          cx + offset - dirX * 8,
          cy - h * 0.65
        );
        ctx.stroke();
      }
    } else if (bw.kind === 'tornado') {
      // พายุหมุนทอร์นาโดวงรีซ้อนกัน 5 ชั้น
      const footY = bw.y1 + 42;
      const spin = progress * Math.PI * 6 + bw.seed;
      const layers = 5;
      for (let i = 0; i < layers; i++) {
        const t = i / (layers - 1);
        const ly = footY - t * 140;
        const rx = bw.width * (0.45 + t * 1.15);
        const ry = rx * 0.28;
        const wobble = Math.sin(spin + i * 1.3) * 8;
        ctx.globalAlpha = envelope * (0.65 + (1 - t) * 0.25);
        ctx.strokeStyle = i % 2 === 0 ? bw.secondaryColor : bw.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(bw.x1 + wobble, ly, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = envelope * 0.85;
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(bw.x1, footY - 110, bw.width * 1.3, bw.width * 0.34, 0, 0, Math.PI * 1.4);
      ctx.stroke();
    } else if (bw.kind === 'quake_fissure') {
      // รอยแยกแผ่นดินไหวซิกแซกจากผู้ร่าย + เสาหินหนามผุดขึ้น
      const footY = bw.y1 + 36;
      const startY = bw.y0 + 34;
      ctx.globalAlpha = envelope * 0.92;
      ctx.strokeStyle = bw.secondaryColor;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(bw.x0, startY);
      const segs = 6;
      for (let i = 1; i < segs; i++) {
        const t = i / segs;
        ctx.lineTo(bw.x0 + (bw.x1 - bw.x0) * t, startY + (footY - startY) * t + ((i % 2 === 0 ? 1 : -1) * 14));
      }
      ctx.lineTo(bw.x1, footY);
      ctx.stroke();

      // 3 เสาหินแหลมผุดใต้เป้า
      const rise = Math.sin(Math.min(1, progress * 1.4) * Math.PI * 0.55);
      for (let s = -1; s <= 1; s++) {
        const sx = bw.x1 + s * 22;
        const sh = (s === 0 ? 78 : 56) * rise;
        ctx.fillStyle = s === 0 ? bw.secondaryColor : bw.color;
        ctx.beginPath();
        ctx.moveTo(sx - 12, footY);
        ctx.lineTo(sx, footY - sh);
        ctx.lineTo(sx + 12, footY);
        ctx.closePath();
        ctx.fill();
      }
    } else if (bw.kind === 'blizzard') {
      // พายุหิมะ: แท่งน้ำแข็ง 3 แท่ง + หิมะพัดเฉียง
      const footY = bw.y1 + 36;
      ctx.globalAlpha = envelope * 0.82;
      for (let s = -1; s <= 1; s++) {
        const ix = bw.x1 + s * 24;
        const ih = (s === 0 ? 85 : 60) * Math.min(1, progress * 2.4);
        ctx.fillStyle = s === 0 ? bw.coreColor : bw.secondaryColor;
        ctx.beginPath();
        ctx.moveTo(ix - 10, footY);
        ctx.lineTo(ix, footY - ih);
        ctx.lineTo(ix + 10, footY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = 2.2;
      for (let k = 0; k < 6; k++) {
        const sx = bw.x1 - 55 + k * 22 + progress * 28;
        const sy = bw.y1 - 55 + ((k * 17) % 70) + progress * 35;
        ctx.beginPath();
        ctx.moveTo(sx - 12, sy - 8);
        ctx.lineTo(sx + 12, sy + 8);
        ctx.stroke();
      }
    } else if (bw.kind === 'vine_snare') {
      // เถาวัลย์รากไม้ยักษ์พันขึ้นจากใต้เท้า
      const footY = bw.y1 + 40;
      const topY = bw.y1 - 48;
      for (let v = -1; v <= 1; v += 2) {
        ctx.globalAlpha = envelope * 0.9;
        ctx.strokeStyle = v > 0 ? bw.secondaryColor : bw.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(bw.x1 + v * 28, footY);
        ctx.bezierCurveTo(
          bw.x1 - v * 42,
          bw.y1 + 14,
          bw.x1 + v * 42,
          bw.y1 - 22,
          bw.x1 - v * 16,
          topY
        );
        ctx.stroke();
      }
    } else if (bw.kind === 'toxic_cloud') {
      // กลุ่มหมอกพิษ + บ่อกรดเดือดฟองก๊าซ
      ctx.globalAlpha = envelope * 0.55;
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + progress * 2;
        const cx = bw.x1 + Math.cos(ang) * bw.width * 0.65;
        const cy = bw.y1 + Math.sin(ang) * bw.width * 0.45 - progress * 16;
        ctx.fillStyle = i % 2 === 0 ? bw.color : bw.secondaryColor;
        ctx.beginPath();
        ctx.arc(cx, cy, bw.width * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = envelope * 0.78;
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(bw.x1, bw.y1 + 36, bw.width * 1.15, bw.width * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (bw.kind === 'void_hole') {
      // หลุมดำ/วงเวทย์อเวจีหมุนดูดกลืน
      const spin = progress * Math.PI * 4;
      const r = bw.width * (1.2 + Math.sin(progress * Math.PI) * 0.55);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = envelope * 0.88;
      ctx.fillStyle = '#0b0614';
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, r * 0.72, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = bw.secondaryColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, r, spin, spin + Math.PI * 1.5);
      ctx.stroke();
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, r * 0.55, -spin, -spin + Math.PI * 1.4);
      ctx.stroke();
    } else if (bw.kind === 'helix_beam') {
      // ลำแสงเกลียวคู่พลังจิต (Twin Helix)
      const dx = bw.x1 - bw.x0;
      const dy = bw.y1 - bw.y0;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const steps = 18;

      ctx.globalAlpha = envelope * 0.85;
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = Math.max(3, bw.width * 0.35);
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo(bw.x1, bw.y1);
      ctx.stroke();

      for (const sign of [-1, 1]) {
        ctx.strokeStyle = sign > 0 ? bw.color : bw.secondaryColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const amp = Math.sin(t * Math.PI * 4 - progress * 14) * bw.width * 0.72 * sign;
          const px = bw.x0 + dx * t + nx * amp;
          const py = bw.y0 + dy * t + ny * amp;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    } else if (bw.kind === 'holy_judgement') {
      // วงเวทย์ศักดิ์สิทธิ์เหนือหัว + เสาแสงทองพิพากษา
      const topY = Math.max(14, bw.y1 - 195);
      const bottomY = bw.y1 + 36;
      const curW = bw.width * (0.7 + Math.sin(progress * Math.PI) * 0.5);

      ctx.globalAlpha = envelope * 0.9;
      ctx.strokeStyle = bw.secondaryColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(bw.x1, topY, curW * 1.35, curW * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = envelope * 0.55;
      ctx.fillStyle = bw.color;
      ctx.fillRect(bw.x1 - curW * 0.75, topY, curW * 1.5, bottomY - topY);
      ctx.globalAlpha = envelope * 0.95;
      ctx.fillStyle = bw.coreColor;
      ctx.fillRect(bw.x1 - curW * 0.25, topY, curW * 0.5, bottomY - topY);
    } else if (bw.kind === 'siphon_tether') {
      // สายธารดูดกลืนพลังจากเป้าหมายย้อนกลับมาหาผู้ร่าย
      const mx = (bw.x0 + bw.x1) / 2;
      const my = Math.min(bw.y0, bw.y1) - 48;
      ctx.globalAlpha = envelope * 0.85;
      ctx.strokeStyle = bw.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(bw.x1, bw.y1);
      ctx.quadraticCurveTo(mx, my, bw.x0, bw.y0);
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const t = (progress * 1.4 + i * 0.28) % 1;
        const inv = 1 - t;
        const orbX = inv * inv * bw.x1 + 2 * inv * t * mx + t * t * bw.x0;
        const orbY = inv * inv * bw.y1 + 2 * inv * t * my + t * t * bw.y0;
        ctx.fillStyle = bw.coreColor;
        ctx.beginPath();
        ctx.arc(orbX, orbY, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (bw.kind === 'anvil_crush') {
      // 🔨 ค้อนทั่งเหล็กฟาดลงจากฟ้า + คลื่นกระแทกหกเหลี่ยม + สะเก็ดไฟตีเหล็กสีทอง
      const slamT = Math.min(1, progress * 2.4);
      const dropY = bw.y1 - 150 * (1 - slamT * slamT);
      const headW = Math.max(46, bw.width * 2.1);
      const headH = Math.max(26, bw.width * 1.15);

      // เสาแสงโลหะนำร่อง
      ctx.globalAlpha = envelope * 0.42;
      ctx.fillStyle = bw.color;
      ctx.fillRect(bw.x1 - headW * 0.42, Math.max(10, bw.y1 - 180), headW * 0.84, 190);

      // หัวค้อน/ทั่งเหล็กกล้า
      ctx.globalAlpha = envelope * 0.94;
      ctx.fillStyle = bw.color;
      ctx.strokeStyle = bw.secondaryColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bw.x1 - headW * 0.55, dropY - headH * 0.5);
      ctx.lineTo(bw.x1 + headW * 0.55, dropY - headH * 0.5);
      ctx.lineTo(bw.x1 + headW * 0.42, dropY + headH * 0.5);
      ctx.lineTo(bw.x1 - headW * 0.42, dropY + headH * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // คลื่นกระแทกหกเหลี่ยม + สะเก็ดไฟตีเหล็กตอนกระแทก
      if (progress > 0.28) {
        const ringP = Math.min(1, (progress - 0.28) / 0.72);
        const hexR = 24 + ringP * 76;
        ctx.globalAlpha = (1 - ringP) * 0.9;
        ctx.strokeStyle = bw.secondaryColor;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 + ringP * 0.4;
          const hx = bw.x1 + Math.cos(a) * hexR;
          const hy = bw.y1 + Math.sin(a) * hexR * 0.52;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();

        // สะเก็ดไฟตีเหล็กสีทองพุ่งกระจาย 8 ทิศ
        ctx.strokeStyle = bw.coreColor;
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + 0.2;
          const r1 = 16 + ringP * 48;
          const r2 = r1 + 18 * (1 - ringP * 0.5);
          ctx.beginPath();
          ctx.moveTo(bw.x1 + Math.cos(a) * r1, bw.y1 + Math.sin(a) * r1 * 0.65);
          ctx.lineTo(bw.x1 + Math.cos(a) * r2, bw.y1 + Math.sin(a) * r2 * 0.65);
          ctx.stroke();
        }
      }
    } else if (bw.kind === 'blade_tempest') {
      // 🌪️⚙️ พายุใบมีดจักรกลหมุนกวาด + รอยฟันกากบาทสีเงินโครเมียม + สะเก็ดไฟ
      const swirlR = Math.max(54, bw.width * 2.5);
      ctx.globalAlpha = envelope * 0.85;

      // วงใบมีดหมุน 3 ชั้นรอบจุดเป้าหมาย
      for (let ring = 0; ring < 3; ring++) {
        const rad = swirlR * (0.55 + ring * 0.28);
        const rot = progress * (10 + ring * 3) * (ring % 2 === 0 ? 1 : -1);
        ctx.strokeStyle = ring === 1 ? bw.coreColor : bw.secondaryColor;
        ctx.lineWidth = ring === 1 ? 2.6 : 3.4;
        ctx.beginPath();
        ctx.ellipse(bw.x1, bw.y1, rad, rad * 0.46, rot * 0.15, rot, rot + Math.PI * 1.15);
        ctx.stroke();
      }

      // รอยฟันกากบาทคมเหล็ก 3 แนว
      ctx.strokeStyle = bw.secondaryColor;
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 3; i++) {
        const ang = -0.75 + i * 0.72 + progress * 0.8;
        const len = swirlR * 0.92;
        ctx.beginPath();
        ctx.moveTo(bw.x1 - Math.cos(ang) * len, bw.y1 - Math.sin(ang) * len * 0.72);
        ctx.lineTo(bw.x1 + Math.cos(ang) * len, bw.y1 + Math.sin(ang) * len * 0.72);
        ctx.stroke();
      }

      // ประกายแกนกลางสีทอง
      ctx.fillStyle = bw.coreColor;
      ctx.globalAlpha = envelope * 0.85;
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, 10 + Math.sin(progress * Math.PI * 4) * 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (bw.kind === 'line_breaker_fist') {
      // 🥋💥 คลื่นหมัดยักษ์ผ่าแนวรบ: กำปั้นปราณทองยักษ์พุ่งกวาดทะลุแนวหน้า + รอยร้าวเจาะเกราะ
      const dx = bw.x1 - bw.x0;
      const dy = bw.y1 - bw.y0;
      const ang = Math.atan2(dy, dx);
      const t = Math.min(1, progress * 1.45);
      const fx = bw.x0 + dx * t;
      const fy = bw.y0 + dy * t;

      // ร่องคลื่นกระแทกแนวกว้างด้านหลังหมัด
      ctx.globalAlpha = envelope * 0.55;
      ctx.strokeStyle = bw.color;
      ctx.lineWidth = Math.max(18, bw.width * 1.35);
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      // วาดกำปั้นปราณทองยักษ์ที่หัวคลื่น
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(ang);
      const fistR = Math.max(24, bw.width * 1.25);
      ctx.globalAlpha = envelope * 0.95;
      ctx.fillStyle = bw.color;
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = 3;
      // ตัวกำปั้นทรงแปดเหลี่ยมโค้ง + ข้อนิ้ว 4 ข้อ
      ctx.beginPath();
      ctx.roundRect(-fistR * 0.85, -fistR * 0.65, fistR * 1.5, fistR * 1.3, 10);
      ctx.fill();
      ctx.stroke();
      for (let k = 0; k < 4; k++) {
        const ky = -fistR * 0.45 + k * (fistR * 0.3);
        ctx.fillStyle = bw.secondaryColor;
        ctx.beginPath();
        ctx.arc(fistR * 0.62, ky, fistR * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
      // คลื่นแหวกอากาศโค้งหน้าหมัด (Sonic Cone)
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(fistR * 0.3, 0, fistR * 1.15, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();
      ctx.restore();

      // รอยร้าวเจาะเกราะสีทองอำพันตรงจุดปะทะ
      if (progress > 0.35) {
        const impactP = (progress - 0.35) / 0.65;
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = bw.secondaryColor;
        ctx.lineWidth = 2.8;
        for (let i = 0; i < 6; i++) {
          const ca = (i / 6) * Math.PI * 2 + 0.3;
          const clen = (24 + impactP * 44) * (i % 2 === 0 ? 1 : 0.72);
          ctx.beginPath();
          ctx.moveTo(bw.x1, bw.y1);
          ctx.lineTo(bw.x1 + Math.cos(ca) * clen * 0.55, bw.y1 + Math.sin(ca) * clen * 0.42);
          ctx.lineTo(bw.x1 + Math.cos(ca + 0.16) * clen, bw.y1 + Math.sin(ca + 0.16) * clen * 0.75);
          ctx.stroke();
        }
      }
    } else if (bw.kind === 'elemental_fusion_burst') {
      // 🌈💥 ระเบิดปฏิกิริยาธาตุ: สายพลังงาน 3 สี (ไฟแดง + น้ำฟ้า + สายฟ้าเหลือง) วิ่งเกลียวชนกันแล้วระเบิดปริซึม
      const dx = bw.x1 - bw.x0;
      const dy = bw.y1 - bw.y0;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const strandColors = ['#ff5252', '#29b6f6', '#ffee58'];
      const steps = 14;

      for (let s = 0; s < 3; s++) {
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = strandColors[s];
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        const phaseOff = (s * Math.PI * 2) / 3 + progress * 10;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const amp = Math.sin(u * Math.PI) * 18 * (1 - progress * 0.45);
          const px = bw.x0 + dx * u + nx * Math.sin(u * Math.PI * 3 + phaseOff) * amp;
          const py = bw.y0 + dy * u + ny * Math.sin(u * Math.PI * 3 + phaseOff) * amp;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // ระเบิดปริซึม 3 สีตรงจุดปะทะ
      const burstR = 16 + progress * 56;
      for (let s = 0; s < 3; s++) {
        ctx.globalAlpha = envelope * (0.85 - s * 0.15);
        ctx.strokeStyle = strandColors[s];
        ctx.lineWidth = 3.4 - s * 0.6;
        ctx.beginPath();
        ctx.arc(bw.x1, bw.y1, burstR * (1 - s * 0.22), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = envelope * 0.92;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, 10 + Math.sin(progress * Math.PI) * 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (bw.kind === 'berserk_crimson_thunder') {
      // 🌩️🩸 อัสนีคลั่ง: เมฆพายุทมิฬขอบแดง + สายฟ้าคลั่งสีแดงฉาน-ทองผ่าฟาดลงมา 3 สาย
      const cloudY = bw.y1 - 92;
      ctx.globalAlpha = envelope * 0.9;
      ctx.fillStyle = '#1f1629';
      ctx.strokeStyle = '#ff1744';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(bw.x1 - 24, cloudY, 20, 0, Math.PI * 2);
      ctx.arc(bw.x1 + 2, cloudY - 8, 26, 0, Math.PI * 2);
      ctx.arc(bw.x1 + 26, cloudY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // สายฟ้าคลั่ง 3 สาย (แดงฉานสลับทอง) ผ่าลงเป้าหมาย
      const offsets = [-22, 0, 22];
      for (let b = 0; b < 3; b++) {
        const bx = bw.x1 + offsets[b];
        ctx.globalAlpha = envelope * 0.96;
        ctx.strokeStyle = b === 1 ? '#ffd54f' : '#ff1744';
        ctx.lineWidth = b === 1 ? 4.2 : 3;
        ctx.beginPath();
        ctx.moveTo(bx, cloudY + 12);
        const segs = 5;
        for (let s = 1; s <= segs; s++) {
          const u = s / segs;
          const jitter = s === segs ? 0 : Math.sin(progress * 28 + b * 2.1 + s * 3.7) * 14;
          ctx.lineTo(bx + jitter, cloudY + 12 + (bw.y1 - cloudY - 12) * u);
        }
        ctx.stroke();
      }

      // วงแตกกระแทกสีแดง-ทองตรงพื้น
      ctx.globalAlpha = envelope * 0.85;
      ctx.strokeStyle = '#ff5252';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(bw.x1, bw.y1 + 12, 22 + progress * 44, 10 + progress * 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (bw.kind === 'light_ray') {
      // ✨ ลำแสงบางโจมตีปกติธาตุแสง + วงแหวนส่องสว่างที่เป้า
      const curW = Math.max(4, bw.width * 0.65) * Math.min(1, progress * 5);
      ctx.globalAlpha = envelope * 0.52;
      ctx.strokeStyle = bw.color;
      ctx.lineWidth = curW * 2.1;
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo(bw.x1, bw.y1);
      ctx.stroke();

      ctx.globalAlpha = envelope * 0.96;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(2, curW * 0.55);
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo(bw.x1, bw.y1);
      ctx.stroke();

      // วงแหวนส่องประกายที่เป้า
      const ringR = 14 + progress * 24;
      ctx.globalAlpha = envelope * 0.88;
      ctx.strokeStyle = bw.secondaryColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, ringR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, 6 + Math.sin(progress * Math.PI) * 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (bw.kind === 'lightning_chain') {
      // ⚡ โซ่สายฟ้า (lightning_m1): สายฟ้าแตกแขนงเชื่อมจุดช็อต 2 สายพร้อมโหนดประจุ
      for (let strand = 0; strand < 2; strand++) {
        const spread = strand === 0 ? 18 : -16;
        ctx.globalAlpha = envelope * (strand === 0 ? 0.95 : 0.72);
        ctx.strokeStyle = strand === 0 ? '#fff59d' : '#40c4ff';
        ctx.lineWidth = strand === 0 ? 3.8 : 2.4;
        ctx.beginPath();
        ctx.moveTo(bw.x0, bw.y0);
        const segs = 6;
        for (let i = 1; i <= segs; i++) {
          const u = i / segs;
          const jitter = i === segs ? 0 : Math.sin(progress * 32 + i * 2.9 + strand * 4.1 + bw.seed) * spread;
          const lx = bw.x0 + (bw.x1 - bw.x0) * u;
          const ly = bw.y0 + (bw.y1 - bw.y0) * u + jitter;
          ctx.lineTo(lx, ly);
        }
        ctx.stroke();
      }
      // โหนดประจุไฟฟ้ากลางทางและปลายทาง
      for (const u of [0.5, 1]) {
        const nx = bw.x0 + (bw.x1 - bw.x0) * u;
        const ny = bw.y0 + (bw.y1 - bw.y0) * u;
        ctx.globalAlpha = envelope * 0.9;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(nx, ny, u === 1 ? 9 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffeb3b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(nx, ny, (u === 1 ? 16 : 9) + progress * 12, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (bw.kind === 'lightning_charge_field') {
      // ⚡🔋 สนามชาร์จพลัง (lightning_m2): วงแหวนสนามแม่เหล็กไฟฟ้าที่ผู้ร่าย + พุ่งช็อตเป้า
      const fieldR = 26 + progress * 22;
      ctx.globalAlpha = envelope * 0.82;
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(bw.x0, bw.y0 + 14, fieldR * 1.15, fieldR * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();

      // เส้นประจุพุ่งขึ้นรอบผู้ร่าย
      for (let i = 0; i < 3; i++) {
        const ox = bw.x0 + (i - 1) * 18;
        ctx.strokeStyle = '#80d8ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ox, bw.y0 + 12);
        ctx.lineTo(ox + Math.sin(progress * 20 + i) * 7, bw.y0 - 24 - progress * 14);
        ctx.stroke();
      }

      // เส้นสายฟ้าชาร์จยิงตรงเข้าเป้า
      ctx.globalAlpha = envelope * 0.95;
      ctx.strokeStyle = '#fff59d';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo((bw.x0 + bw.x1) * 0.5, (bw.y0 + bw.y1) * 0.5 - 12 * Math.sin(progress * 24));
      ctx.lineTo(bw.x1, bw.y1);
      ctx.stroke();
    } else if (bw.kind === 'lightning_storm_strikes') {
      // ⛈️⚡ พายุอัสนีบาตฟาดสาย (lightning_aoe): เมฆพายุ + สายฟ้า 3 สายฟาดจากฟ้าลงเป้า
      const cloudY = bw.y1 - 96;
      ctx.globalAlpha = envelope * 0.86;
      ctx.fillStyle = '#263238';
      ctx.strokeStyle = '#ffeb3b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(bw.x1 - 24, cloudY, 18, 0, Math.PI * 2);
      ctx.arc(bw.x1, cloudY - 7, 24, 0, Math.PI * 2);
      ctx.arc(bw.x1 + 24, cloudY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const offsets = [-24, 0, 24];
      for (let b = 0; b < 3; b++) {
        const bx = bw.x1 + offsets[b];
        ctx.globalAlpha = envelope * 0.95;
        ctx.strokeStyle = b === 1 ? '#ffffff' : '#ffeb3b';
        ctx.lineWidth = b === 1 ? 4 : 2.6;
        ctx.beginPath();
        ctx.moveTo(bx, cloudY + 12);
        for (let s = 1; s <= 5; s++) {
          const u = s / 5;
          const j = s === 5 ? 0 : Math.sin(progress * 30 + b * 2.5 + s * 3.1) * 11;
          ctx.lineTo(bx + j, cloudY + 12 + (bw.y1 - cloudY - 12) * u);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = envelope * 0.8;
      ctx.strokeStyle = '#80d8ff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(bw.x1, bw.y1 + 12, 18 + progress * 38, 8 + progress * 14, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (bw.kind === 'psychic_shockwave') {
      // 🔮🌊 คลื่นกระแทกจิตสำนึก (psychic_m2): วงคลื่นพลังจิตซ้อนกัน 3 ชั้นขยายตัวจากผู้ร่ายไปเป้า
      const cx = bw.x0 + (bw.x1 - bw.x0) * Math.min(1, progress * 1.45);
      const cy = bw.y0 + (bw.y1 - bw.y0) * Math.min(1, progress * 1.45);
      for (let r = 0; r < 3; r++) {
        const radius = 14 + progress * 36 + r * 12;
        ctx.globalAlpha = envelope * (0.9 - r * 0.22);
        ctx.strokeStyle = r === 0 ? '#ffffff' : r === 1 ? '#ea80fc' : '#ab47bc';
        ctx.lineWidth = 3.2 - r * 0.7;
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius * 0.72, radius * 1.08, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (bw.kind === 'psychic_maelstrom') {
      // 🔮🌀 พายุจิตวิญญาณปั่นป่วน (psychic_aoe): วังวนพลังจิตหมุนวนพร้อมอักขระโคจรรอบเป้า
      const spin = progress * Math.PI * 3.5;
      const baseR = 20 + progress * 34;
      ctx.globalAlpha = envelope * 0.86;
      for (let arm = 0; arm < 3; arm++) {
        const a0 = spin + (arm * Math.PI * 2) / 3;
        ctx.strokeStyle = arm % 2 === 0 ? '#e040fb' : '#b388ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bw.x1, bw.y1, baseR * (0.65 + arm * 0.16), a0, a0 + Math.PI * 0.95);
        ctx.stroke();
      }
      // ดวงตาพลังจิตตรงศูนย์กลาง
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(bw.x1, bw.y1, 10 + Math.sin(progress * Math.PI) * 5, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Focused elemental energy beam
      const pulse = 0.85 + Math.sin(progress * Math.PI * 5) * 0.2;
      const curW = bw.width * pulse * Math.min(1, progress * 4.5);

      ctx.globalAlpha = envelope * 0.55;
      ctx.strokeStyle = bw.color;
      ctx.lineWidth = curW * 1.9;
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo(bw.x1, bw.y1);
      ctx.stroke();

      ctx.globalAlpha = envelope * 0.88;
      ctx.strokeStyle = bw.secondaryColor;
      ctx.lineWidth = curW;
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo(bw.x1, bw.y1);
      ctx.stroke();

      ctx.globalAlpha = envelope;
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = Math.max(2, curW * 0.36);
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo(bw.x1, bw.y1);
      ctx.stroke();

      ctx.globalAlpha = envelope * 0.8;
      ctx.fillStyle = bw.secondaryColor;
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, curW * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private renderSpecialEffect(ctx: CanvasRenderingContext2D, se: SpecialEffectData): void {
    const progress = Math.min(1, se.elapsed / Math.max(0.05, se.duration));
    const envelope = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);
    if (envelope <= 0.01) return;

    ctx.save();
    const isSolid = se.style === 'smoke_bomb' || se.style === 'sinkhole_trap' || se.style === 'trap_snare';
    ctx.globalCompositeOperation = isSolid ? 'source-over' : 'lighter';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const span = Math.max(36, se.width * 0.48);

    switch (se.style) {
      case 'fang_bite': {
        // กรามเขี้ยวบน-ล่างงับเข้าหากันบนตัวเป้าหมาย
        const gap = Math.max(2, (1 - Math.min(1, progress * 2.2)) * span * 0.72);
        ctx.globalAlpha = envelope * 0.95;
        for (const sign of [-1, 1]) {
          ctx.fillStyle = sign < 0 ? se.secondaryColor : se.color;
          ctx.strokeStyle = se.coreColor;
          ctx.lineWidth = 2;
          for (const fx of [-span * 0.42, 0, span * 0.42]) {
            const baseY = se.y + sign * (gap + 4);
            const tipY = se.y + sign * (gap - (fx === 0 ? 18 : 26));
            ctx.beginPath();
            ctx.moveTo(se.x + fx - 8, baseY);
            ctx.lineTo(se.x + fx, tipY);
            ctx.lineTo(se.x + fx + 8, baseY);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
        break;
      }
      case 'hydra_nine_bite': {
        // ไฮดราพฤกษาเก้าเศียร: รอยเขี้ยวกัดขย้ำ 9 แผลต่อเนื่องกระจายทั่วร่างเป้าหมาย พร้อมรอยเขี้ยวเรืองแสงและละอองพิษพฤกษา
        const biteSlots: ReadonlyArray<{ ox: number; oy: number; rot: number }> = [
          { ox: -0.58, oy: -0.52, rot: -0.32 },
          { ox: 0.56, oy: -0.46, rot: 0.28 },
          { ox: 0.0, oy: -0.62, rot: 0.05 },
          { ox: -0.64, oy: 0.04, rot: -0.18 },
          { ox: 0.62, oy: 0.08, rot: 0.22 },
          { ox: -0.44, oy: 0.54, rot: 0.34 },
          { ox: 0.46, oy: 0.5, rot: -0.3 },
          { ox: 0.02, oy: 0.46, rot: 0.12 },
          { ox: 0.0, oy: -0.02, rot: -0.08 }, // แผลที่ 9 กลางลำตัว (เศียรหลักปิดฉาก)
        ];
        const spreadX = Math.max(46, se.width * 0.58);
        const spreadY = Math.max(46, se.height * 0.52);

        for (let i = 0; i < biteSlots.length; i++) {
          const slot = biteSlots[i];
          const startP = i * 0.072; // 9 แผลไล่งับต่อเนื่องตั้งแต่ 0.00 -> 0.58
          if (progress < startP) continue;
          const localP = Math.min(1, (progress - startP) / (1 - startP));
          const isFinalHead = i === 8;
          const biteRadius = isFinalHead ? 22 : 15;
          const bx = se.x + slot.ox * spreadX;
          const by = se.y + slot.oy * spreadY;
          const localFade = localP < 0.72 ? 1 : Math.max(0, 1 - (localP - 0.72) / 0.28);

          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(slot.rot);

          // 1) จังหวะเขี้ยวบน-ล่างงับลงมา (ช่วงแรกของแต่ละแผล)
          if (localP < 0.42) {
            const snapT = Math.min(1, localP / 0.18);
            const jawGap = Math.max(1.5, (1 - snapT) * biteRadius * 1.15);
            ctx.globalAlpha = Math.min(1, (1 - localP / 0.42) * 1.35);
            for (const sign of [-1, 1]) {
              ctx.fillStyle = sign < 0 ? se.secondaryColor : se.color;
              ctx.strokeStyle = se.coreColor;
              ctx.lineWidth = isFinalHead ? 2 : 1.5;
              const fangOffsets = isFinalHead
                ? [-biteRadius * 0.65, -biteRadius * 0.22, biteRadius * 0.22, biteRadius * 0.65]
                : [-biteRadius * 0.55, 0, biteRadius * 0.55];
              for (const fx of fangOffsets) {
                const baseY = sign * (jawGap + 3);
                const tipY = sign * (jawGap - (Math.abs(fx) > biteRadius * 0.4 ? biteRadius * 0.75 : biteRadius * 0.52));
                const halfW = isFinalHead ? 4.5 : 3.4;
                ctx.beginPath();
                ctx.moveTo(fx - halfW, baseY);
                ctx.lineTo(fx, tipY);
                ctx.lineTo(fx + halfW, baseY);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
              }
            }
          }

          // 2) รอยแผลกัดเรืองแสง 2 โค้งบน-ล่าง + รูเขี้ยวเจาะ (ค้างให้เห็นชัดครบทั้ง 9 แผล)
          ctx.globalAlpha = localFade * (isFinalHead ? 0.96 : 0.88);
          ctx.strokeStyle = isFinalHead ? '#4ade80' : se.color;
          ctx.lineWidth = isFinalHead ? 3.2 : 2.3;
          for (const sign of [-1, 1]) {
            ctx.beginPath();
            ctx.arc(0, sign * (biteRadius * 0.42), biteRadius * 0.72, sign < 0 ? 0.22 * Math.PI : 1.22 * Math.PI, sign < 0 ? 0.78 * Math.PI : 1.78 * Math.PI);
            ctx.stroke();
          }

          // รอยเจาะเขี้ยว (Puncture marks) สีแดงอมเขียวมรกต
          const punctures = isFinalHead
            ? [
                [-biteRadius * 0.56, -biteRadius * 0.28],
                [-biteRadius * 0.2, -biteRadius * 0.36],
                [biteRadius * 0.2, -biteRadius * 0.36],
                [biteRadius * 0.56, -biteRadius * 0.28],
                [-biteRadius * 0.52, biteRadius * 0.28],
                [0, biteRadius * 0.36],
                [biteRadius * 0.52, biteRadius * 0.28],
              ]
            : [
                [-biteRadius * 0.48, -biteRadius * 0.26],
                [0, -biteRadius * 0.34],
                [biteRadius * 0.48, -biteRadius * 0.26],
                [-biteRadius * 0.44, biteRadius * 0.26],
                [biteRadius * 0.44, biteRadius * 0.26],
              ];
          for (const [px, py] of punctures) {
            ctx.fillStyle = '#dc2626';
            ctx.beginPath();
            ctx.arc(px, py, isFinalHead ? 3.1 : 2.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = se.coreColor;
            ctx.beginPath();
            ctx.arc(px, py, isFinalHead ? 1.4 : 1.0, 0, Math.PI * 2);
            ctx.fill();
          }

          // 3) วงคลื่นกระแทกและละอองพิษพฤกษาแตกกระจายตอนงับโดน
          if (localP < 0.35) {
            const burstT = localP / 0.35;
            ctx.globalAlpha = (1 - burstT) * 0.8;
            ctx.strokeStyle = se.secondaryColor;
            ctx.lineWidth = isFinalHead ? 2.6 : 1.8;
            ctx.beginPath();
            ctx.arc(0, 0, biteRadius * (0.45 + burstT * 0.95), 0, Math.PI * 2);
            ctx.stroke();
          }

          ctx.restore();
        }
        break;
      }
      case 'triple_claw': {
        // รอยกรงเล็บ 3 เส้นเฉียงขนานกัน
        const reveal = Math.min(1, progress * 2.8);
        ctx.globalAlpha = envelope;
        for (const offset of [-14, 0, 14]) {
          ctx.strokeStyle = se.color;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(se.x - span * 0.75 * se.dirX, se.y - span * 0.55 + offset);
          ctx.lineTo(
            se.x + (-span * 0.75 + span * 1.5 * reveal) * se.dirX,
            se.y - span * 0.55 + span * 1.1 * reveal + offset
          );
          ctx.stroke();

          ctx.strokeStyle = se.coreColor;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        break;
      }
      case 'shadow_clone': {
        // ร่างเงาสลับทิศพุ่งกระแทกพร้อมหมอกดำขอบม่วง
        ctx.globalAlpha = envelope * 0.8;
        for (const side of [-1, 1]) {
          const sx = se.x + side * (1 - progress) * span * 0.9;
          ctx.fillStyle = '#140b24';
          ctx.strokeStyle = se.secondaryColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(sx, se.y, span * 0.36, span * 0.65, side * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'golden_bell': {
        // ระฆังทองคำเรืองแสงครอบตัว + คลื่นกังวาน
        const r = span * 0.95;
        ctx.globalAlpha = envelope * 0.78;
        ctx.strokeStyle = '#ffd54f';
        ctx.fillStyle = 'rgba(255, 213, 79, 0.22)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(se.x, se.y - 6, r * 0.78, Math.PI, 0, false);
        ctx.lineTo(se.x + r * 0.92, se.y + r * 0.58);
        ctx.lineTo(se.x - r * 0.92, se.y + r * 0.58);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.globalAlpha = envelope * 0.65;
        ctx.strokeStyle = '#fff9c4';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * (0.85 + progress * 0.65), 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'yata_mirror': {
        // กระจกแปดเหลี่ยมรูนสะท้อนแสงหน้าตัวละคร
        const r = span * 0.85;
        const mx = se.x + se.dirX * span * 0.55;
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = '#e0f7fa';
        ctx.fillStyle = 'rgba(224, 247, 250, 0.24)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + progress * 1.4;
          const px = mx + Math.cos(a) * r * 0.42;
          const py = se.y + Math.sin(a) * r * 0.82;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'smoke_bomb': {
        // เมฆควันสีเทา-ม่วงหนาทึบ
        ctx.globalAlpha = envelope * 0.78;
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2 + se.seed;
          const dist = span * progress * 0.85;
          ctx.fillStyle = i % 2 === 0 ? '#616161' : '#7e57c2';
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(a) * dist, se.y + Math.sin(a) * dist * 0.65, span * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'shield_bash': {
        // โล่พลังหกเหลี่ยมกระแทกหน้าเป้าหมาย
        const r = span * 0.85;
        ctx.globalAlpha = envelope * 0.9;
        ctx.strokeStyle = '#ffd54f';
        ctx.fillStyle = 'rgba(255, 224, 130, 0.32)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const px = se.x + Math.cos(a) * r;
          const py = se.y + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'sinkhole_trap': {
        // หลุมยุบดินดูดลงใต้เท้า
        const footY = se.y + 34;
        const r = span * (0.95 - progress * 0.25);
        ctx.globalAlpha = envelope * 0.88;
        ctx.fillStyle = '#261810';
        ctx.strokeStyle = se.secondaryColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(se.x, footY, r, r * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'trap_snare': {
        // เขี้ยวกับดักเหล็กงับขึ้นจากพื้น
        const footY = se.y + 34;
        const snap = Math.min(1, progress * 2.5);
        ctx.globalAlpha = envelope * 0.94;
        ctx.strokeStyle = '#cfd8dc';
        ctx.lineWidth = 4;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(se.x + side * span * 0.8, footY);
          ctx.lineTo(se.x + side * span * (1 - snap * 0.85), footY - snap * 34);
          ctx.stroke();
        }
        break;
      }
      case 'crimson_rage': {
        // ⛓️🔥 ขีดจำกัดสายเลือด (อัปเกรด): โซ่ตรวนสีทองแตกร้าวกระจายออก + เสาออร่าโลหิตสีแดงฉาน
        const r = span * (0.55 + progress * 0.95);
        // เสาออร่าโลหิตพุ่งจากพื้น
        ctx.globalAlpha = envelope * 0.52;
        const grad = ctx.createLinearGradient(se.x, se.y + span * 0.45, se.x, se.y - span * 1.25);
        grad.addColorStop(0, '#d50000');
        grad.addColorStop(0.55, '#ff1744');
        grad.addColorStop(1, 'rgba(255, 23, 68, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(se.x - span * 0.36, se.y - span * 1.25, span * 0.72, span * 1.7);

        // วงคลื่นคลั่ง 2 ชั้น
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = '#ff1744';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.stroke();

        // โซ่ตรวนสีทองแตกร้าวพุ่งกระจาย 4 ทิศ
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
          const d0 = span * (0.28 + progress * 0.55);
          const d1 = d0 + span * 0.38;
          ctx.beginPath();
          ctx.moveTo(se.x + Math.cos(a) * d0, se.y + Math.sin(a) * d0);
          ctx.lineTo(se.x + Math.cos(a) * d1, se.y + Math.sin(a) * d1);
          ctx.stroke();
          // ห่วงโซ่แตก
          ctx.beginPath();
          ctx.ellipse(se.x + Math.cos(a) * ((d0 + d1) * 0.5), se.y + Math.sin(a) * ((d0 + d1) * 0.5), 7, 4, a, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case 'qi_fist': {
        // 🥋 หมัดกระแทกจุดตาย: หมัดปราณทอง-ชาดพุ่งเจาะ + เป้าเล็งสกัดจุด (Acupoint Crosshair)
        const punchShift = (1 - Math.min(1, progress * 2.2)) * span * 0.75 * -se.dirX;
        const fx = se.x + punchShift;
        const fy = se.y;

        // เป้าเล็งจุดตาย (Acupoint Crosshair) กะพริบแตกตรงจุดปะทะ
        const crossR = span * (0.38 + progress * 0.36);
        ctx.globalAlpha = envelope * 0.9;
        ctx.strokeStyle = '#ff5252';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(se.x, se.y, crossR, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + progress * 0.8;
          ctx.beginPath();
          ctx.moveTo(se.x + Math.cos(a) * (crossR * 0.45), se.y + Math.sin(a) * (crossR * 0.45));
          ctx.lineTo(se.x + Math.cos(a) * (crossR * 1.25), se.y + Math.sin(a) * (crossR * 1.25));
          ctx.stroke();
        }

        // หมัดปราณทองคำพุ่งกระแทก
        ctx.save();
        ctx.translate(fx, fy);
        if (se.dirX < 0) ctx.scale(-1, 1);
        const fr = span * 0.34;
        ctx.globalAlpha = envelope * 0.95;
        ctx.fillStyle = se.color;
        ctx.strokeStyle = se.coreColor;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(-fr * 0.9, -fr * 0.65, fr * 1.6, fr * 1.3, 8);
        ctx.fill();
        ctx.stroke();
        for (let k = 0; k < 4; k++) {
          ctx.fillStyle = se.secondaryColor;
          ctx.beginPath();
          ctx.arc(fr * 0.68, -fr * 0.42 + k * fr * 0.28, fr * 0.16, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // วงกระแทกจุดตายระเบิดออก
        ctx.globalAlpha = envelope * 0.82;
        ctx.strokeStyle = se.secondaryColor;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(se.x, se.y, span * (0.2 + progress * 0.72), 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'sweep_kick_arc': {
        // 🦵 เตะตัดขาพสุธา: คมคลื่นลูกเตะกวาดแนวราบต่ำ + วงแหวนตรึงข้อเท้า + เศษหินกระเด็น
        const groundY = se.y + span * 0.34;
        const rx = span * (0.65 + progress * 0.68);
        const ry = span * (0.22 + progress * 0.12);

        // คลื่นลูกเตะกวาดโค้งระดับพื้นดิน 2 ชั้น
        ctx.globalAlpha = envelope * 0.94;
        ctx.strokeStyle = se.color;
        ctx.lineWidth = 8 * (1 - progress * 0.45);
        ctx.beginPath();
        ctx.ellipse(se.x, groundY, rx, ry, 0, Math.PI * 0.1, Math.PI * 1.25);
        ctx.stroke();

        ctx.strokeStyle = se.coreColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(se.x, groundY, rx * 0.86, ry * 0.75, 0, Math.PI * 0.15, Math.PI * 1.15);
        ctx.stroke();

        // วงแหวนตรึงข้อเท้า (Root Ring)
        ctx.globalAlpha = envelope * 0.72;
        ctx.strokeStyle = '#ffb74d';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(se.x, groundY + 4, span * 0.46, span * 0.16, 0, 0, Math.PI * 2);
        ctx.stroke();

        // เศษดินหินกระเด็น 5 ก้อน
        ctx.fillStyle = '#d7a86e';
        for (let i = 0; i < 5; i++) {
          const sx = se.x + ((i - 2) * span * 0.28 + se.dirX * progress * 22);
          const sy = groundY - Math.sin(progress * Math.PI) * (16 + (i % 3) * 10);
          ctx.beginPath();
          ctx.arc(sx, sy, 4 + (i % 2) * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'palm_shockwave': {
        // 🖐️ ฝ่ามือสะท้านทรวง: รอยฝ่ามือปราณสีส้มเพลิง-ทองประทับกลางตัว + คลื่นกระแทกซ้อน 3 วง
        const scale = 0.72 + Math.min(1, progress * 2.4) * 0.35;
        ctx.save();
        ctx.translate(se.x, se.y);
        ctx.scale(scale, scale);

        // รอยฝ่ามือ (อุ้งมือ + นิ้วทั้ง 5)
        ctx.globalAlpha = envelope * 0.92;
        ctx.fillStyle = se.color;
        ctx.strokeStyle = se.coreColor;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, span * 0.1, span * 0.24, span * 0.26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        const fingers = [
          { x: -0.26, y: 0.04, a: -0.55, len: 0.24 },
          { x: -0.15, y: -0.22, a: -0.18, len: 0.30 },
          { x: 0.0, y: -0.28, a: 0, len: 0.34 },
          { x: 0.14, y: -0.23, a: 0.16, len: 0.30 },
          { x: 0.25, y: -0.12, a: 0.35, len: 0.23 },
        ];
        for (const f of fingers) {
          ctx.save();
          ctx.translate(f.x * span, f.y * span);
          ctx.rotate(f.a);
          ctx.beginPath();
          ctx.roundRect(-span * 0.055, -span * f.len * 0.5, span * 0.11, span * f.len, 6);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // คลื่นกระแทกซ้อน 3 วงระเบิดออกจากภายใน
        for (let ring = 0; ring < 3; ring++) {
          const rp = Math.max(0, progress - ring * 0.14);
          if (rp <= 0) continue;
          ctx.globalAlpha = envelope * (0.85 - ring * 0.2);
          ctx.strokeStyle = ring === 0 ? se.coreColor : se.secondaryColor;
          ctx.lineWidth = 4 - ring * 0.9;
          ctx.beginPath();
          ctx.arc(se.x, se.y, span * (0.25 + rp * 1.05), 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case 'eight_trigram_barrage': {
        // ☯️ เพลงยุทธ์สยบมาร: ยันต์แปดเหลี่ยมหมุนใต้เท้า + เงาหมัดทองพุ่ง 4 ทิศ + เสาปราณปราบมาร
        const baseY = se.y + span * 0.32;
        const octR = span * (0.72 + progress * 0.28);

        // ยันต์แปดเหลี่ยมหมุนใต้เท้า
        ctx.globalAlpha = envelope * 0.86;
        ctx.strokeStyle = se.secondaryColor;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + progress * 2.2;
          const px = se.x + Math.cos(a) * octR;
          const py = baseY + Math.sin(a) * octR * 0.38;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        // เงาหมัดทองคำพุ่งกระหน่ำเข้าหาเป้าหมายจาก 4 ทิศ
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
          const dist = span * (1.05 - Math.min(1, progress * 1.8) * 0.78);
          const bx = se.x + Math.cos(a) * dist;
          const by = se.y + Math.sin(a) * dist * 0.7;
          ctx.globalAlpha = envelope * 0.92;
          ctx.fillStyle = se.color;
          ctx.strokeStyle = se.coreColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(bx, by, span * 0.16, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // เสาปราณปราบมารพุ่งขึ้นฟ้าช่วงท้าย
        if (progress > 0.32) {
          const p2 = (progress - 0.32) / 0.68;
          const colW = span * (0.48 - p2 * 0.16);
          ctx.globalAlpha = envelope * 0.72;
          const grad = ctx.createLinearGradient(se.x, baseY, se.x, se.y - span * 1.45);
          grad.addColorStop(0, se.color);
          grad.addColorStop(0.55, se.secondaryColor);
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(se.x - colW / 2, se.y - span * 1.45, colW, span * 1.77);
        }
        break;
      }
      case 'prism_null_ward': {
        // 💠 เกราะสลายธาตุ: โดมปริซึมหกเหลี่ยมหมุนรอบตัว + ละอองธาตุ (ไฟ/น้ำ/สายฟ้า) ชนแล้วแตกสลาย
        const r = span * (0.68 + Math.sin(progress * Math.PI) * 0.16);
        ctx.globalAlpha = envelope * 0.24;
        ctx.fillStyle = '#4dd0e1';
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + progress * 1.4;
          const px = se.x + Math.cos(a) * r;
          const py = se.y + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = '#80deea';
        ctx.lineWidth = 3.2;
        ctx.stroke();

        // หกเหลี่ยมชั้นในหมุนสวนทาง
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 - progress * 1.8;
          const px = se.x + Math.cos(a) * r * 0.72;
          const py = se.y + Math.sin(a) * r * 0.72;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        // ละออง 3 ธาตุ (ไฟ/น้ำ/สายฟ้า) แตกสลายบนผิวโดม
        const elemColors = ['#ff5252', '#29b6f6', '#ffee58'];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + 0.5;
          const sparkDist = r * (1.02 + progress * 0.35);
          ctx.fillStyle = elemColors[i % 3];
          ctx.globalAlpha = envelope * (1 - progress * 0.5);
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(a) * sparkDist, se.y + Math.sin(a) * sparkDist, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'spiked_shield_ram': {
        // 🛡️⚡ เกราะกระแทก: โล่ศึกหนามเหล็กอัดกระแทก + คลื่นช็อตอัมพาตสีทอง-ฟ้า
        const r = span * 0.56;
        ctx.save();
        ctx.translate(se.x, se.y);
        ctx.globalAlpha = envelope * 0.94;
        ctx.fillStyle = '#546e7a';
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.85, -r * 0.52);
        ctx.lineTo(r * 0.72, r * 0.45);
        ctx.lineTo(0, r * 1.05);
        ctx.lineTo(-r * 0.72, r * 0.45);
        ctx.lineTo(-r * 0.85, -r * 0.52);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // หนามเหล็ก 4 มุมรอบโล่
        ctx.fillStyle = '#eceff1';
        const spikeAngles = [-Math.PI * 0.75, -Math.PI * 0.25, Math.PI * 0.25, Math.PI * 0.75];
        for (const sa of spikeAngles) {
          ctx.beginPath();
          ctx.moveTo(Math.cos(sa) * r * 0.75, Math.sin(sa) * r * 0.75);
          ctx.lineTo(Math.cos(sa) * r * 1.28, Math.sin(sa) * r * 1.28);
          ctx.lineTo(Math.cos(sa + 0.22) * r * 0.75, Math.sin(sa + 0.22) * r * 0.75);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // คลื่นช็อตอัมพาตสีฟ้า-ทอง
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = '#40c4ff';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(se.x, se.y, span * (0.45 + progress * 0.8), 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'iron_body_forge': {
        // 🦾 กายาเหล็ก: ออร่าเหล็กกล้าสีเทา-เงินคลุมตัว + ม่านคลื่นพลังป้องกัน 3 ระลอก + เกราะหกเหลี่ยมโปร่งแสง
        const swell = Math.sin(Math.min(1, progress) * Math.PI);
        const auraR = span * (0.62 + swell * 0.22);

        // 1. วงคลื่นฐานใต้เท้า (Heavy Grounded Stance)
        ctx.save();
        ctx.globalAlpha = envelope * 0.78;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(se.x, se.y + span * 0.36, span * (0.52 + progress * 0.45), span * (0.14 + progress * 0.1), 0, 0, Math.PI * 2);
        ctx.stroke();

        // 2. ออร่าสีเทา-เงินคลุมตัว (Metallic Steel Body Aura)
        const auraGrad = ctx.createRadialGradient(se.x, se.y - span * 0.05, auraR * 0.12, se.x, se.y, auraR * 1.15);
        auraGrad.addColorStop(0, 'rgba(241, 245, 249, 0.62)');
        auraGrad.addColorStop(0.48, 'rgba(148, 163, 184, 0.50)');
        auraGrad.addColorStop(0.78, 'rgba(71, 85, 105, 0.28)');
        auraGrad.addColorStop(1, 'rgba(51, 65, 85, 0)');
        ctx.globalAlpha = envelope * 0.95;
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(se.x, se.y, auraR * 1.15, 0, Math.PI * 2);
        ctx.fill();

        // 3. เกราะม่านพลังหกเหลี่ยมโปร่งแสงหมุนช้าๆ รอบตัว
        const hexR = span * (0.58 + Math.sin(progress * Math.PI) * 0.12);
        const hexRot = progress * 0.55;
        ctx.globalAlpha = envelope * 0.72;
        ctx.strokeStyle = '#e2e8f0';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = hexRot + (i / 6) * Math.PI * 2 - Math.PI / 2;
          const px = se.x + Math.cos(a) * hexR;
          const py = se.y + Math.sin(a) * hexR * 1.06;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 4. ม่านคลื่นพลังป้องกัน 3 ระลอกแผ่ขยายรอบตัว (Concentric Defensive Wave Barrier)
        for (let w = 0; w < 3; w++) {
          const wp = Math.max(0, Math.min(1, progress * 1.35 - w * 0.22));
          if (wp <= 0) continue;
          const waveR = span * (0.38 + wp * 0.88);
          const waveAlpha = (1 - wp) * envelope * (w === 0 ? 0.92 : 0.72);
          ctx.globalAlpha = Math.max(0, waveAlpha);
          ctx.strokeStyle = w === 0 ? '#f1f5f9' : w === 1 ? '#cbd5e1' : '#94a3b8';
          ctx.lineWidth = (3.4 - w * 0.6) * (1 - wp * 0.45);
          ctx.beginPath();
          ctx.arc(se.x, se.y, waveR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 5. ประกายแสงโลหะวาบแนวตั้งคลุมตัว
        const sheenY = se.y + span * 0.55 - progress * span * 1.1;
        const sheenGrad = ctx.createLinearGradient(se.x - span * 0.45, sheenY, se.x + span * 0.45, sheenY);
        sheenGrad.addColorStop(0, 'rgba(226, 232, 240, 0)');
        sheenGrad.addColorStop(0.5, 'rgba(248, 250, 252, 0.82)');
        sheenGrad.addColorStop(1, 'rgba(226, 232, 240, 0)');
        ctx.globalAlpha = envelope * 0.85;
        ctx.strokeStyle = sheenGrad;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(se.x - span * 0.42, sheenY);
        ctx.lineTo(se.x + span * 0.42, sheenY);
        ctx.stroke();
        ctx.restore();
        break;
      }
      case 'fortress_bastion_wall': {
        // 🏰 ค่ายกลปราการเหล็ก: กำแพงโล่อัศวิน 3 บาน + แนวป้อมเหล็กผุดขึ้นเชื่อมกันเป็นค่ายกลคุ้มกัน
        const rise = Math.min(1, progress * 2.4);
        const wallY = se.y + span * 0.42 - rise * span * 0.48;
        const shieldOffsets = [-span * 0.62, 0, span * 0.62];

        // วงค่ายกลเชื่อมใต้ฐาน
        ctx.globalAlpha = envelope * 0.75;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(se.x, se.y + span * 0.36, span * 0.95, span * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();

        // โล่ปราการ 3 บานเรียงแนวหน้า
        for (let i = 0; i < shieldOffsets.length; i++) {
          const sx = se.x + shieldOffsets[i];
          const sw = i === 1 ? span * 0.44 : span * 0.36;
          const sh = i === 1 ? span * 0.76 : span * 0.62;
          ctx.globalAlpha = envelope * 0.92;
          ctx.fillStyle = i === 1 ? '#64748b' : '#475569';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(sx - sw / 2, wallY - sh * 0.42);
          ctx.lineTo(sx, wallY - sh * 0.56);
          ctx.lineTo(sx + sw / 2, wallY - sh * 0.42);
          ctx.lineTo(sx + sw / 2, wallY + sh * 0.38);
          ctx.lineTo(sx, wallY + sh * 0.52);
          ctx.lineTo(sx - sw / 2, wallY + sh * 0.38);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'xuanwu_earth_wall': {
        // 🐢🪨 กำแพงปฐพีดึกดำบรรพ์เสวียนอู่: กำแพงศิลาขนาดมหึมา 5 แท่งผสานลายกระดองเต่า พุ่งแทงทะลุพื้นดินขึ้นมาอย่างทรงพลัง
        const thrustRaw = Math.min(1, progress * 3.1);
        const rise = 1 - Math.pow(1 - thrustRaw, 3); // พุ่งแทงขึ้นจากพื้นอย่างเร็วแล้วล็อกนิ่งแข็งแกร่ง
        const baseY = se.y + span * 0.58;
        const wallScale = Math.max(1.15, se.width / 82);

        // 1) รอยแยกพื้นดิน + แสงอำพันพุ่งขึ้นจากใต้ฐาน
        ctx.save();
        ctx.globalAlpha = envelope * 0.9;
        const crackGrad = ctx.createRadialGradient(se.x, baseY, 4, se.x, baseY, span * 1.15);
        crackGrad.addColorStop(0, '#fde68a');
        crackGrad.addColorStop(0.45, 'rgba(217, 119, 6, 0.72)');
        crackGrad.addColorStop(1, 'rgba(28, 25, 23, 0)');
        ctx.fillStyle = crackGrad;
        ctx.beginPath();
        ctx.ellipse(se.x, baseY, span * 1.15, span * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();

        // เส้นรอยแยกแผ่นดินแผ่ซ้าย-ขวา
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(se.x, baseY);
          ctx.lineTo(se.x + dir * span * 0.45, baseY + 5);
          ctx.lineTo(se.x + dir * span * 0.85, baseY - 3);
          ctx.lineTo(se.x + dir * span * 1.18, baseY + 4);
          ctx.stroke();
        }
        ctx.restore();

        // 2) แท่งกำแพงศิลาขนาดมหึมา 5 ชั้น (กลางสูงใหญ่สุด + ขนาบข้างลดหลั่นทรงป้อมปราการปลายแหลมพุ่งแทง)
        const slabs: ReadonlyArray<{ ox: number; w: number; h: number; tilt: number; delay: number; isCenter?: boolean }> = [
          { ox: -0.82, w: 0.42, h: 1.02, tilt: -0.14, delay: 0.08 },
          { ox: 0.82, w: 0.42, h: 1.02, tilt: 0.14, delay: 0.08 },
          { ox: -0.44, w: 0.52, h: 1.38, tilt: -0.06, delay: 0.04 },
          { ox: 0.44, w: 0.52, h: 1.38, tilt: 0.06, delay: 0.04 },
          { ox: 0.0, w: 0.68, h: 1.72, tilt: 0, delay: 0.0, isCenter: true },
        ];

        ctx.save();
        // ตัดคลิปใต้เส้นฐานเพื่อให้ดูเหมือนกำแพงพุ่งทะลุขึ้นมาจากใต้พื้นดินจริง
        ctx.beginPath();
        ctx.rect(se.x - span * 1.8, baseY - span * 2.5, span * 3.6, span * 2.56);
        ctx.clip();

        for (const slab of slabs) {
          const localP = Math.max(0, Math.min(1, (progress - slab.delay) * 3.3));
          const localRise = 1 - Math.pow(1 - localP, 3);
          if (localRise <= 0.01) continue;

          const sx = se.x + slab.ox * span * wallScale * 0.92;
          const sw = slab.w * span * wallScale;
          const sh = slab.h * span * wallScale;
          const topY = baseY - sh * localRise;

          ctx.save();
          ctx.translate(sx, baseY);
          ctx.rotate(slab.tilt);
          ctx.globalAlpha = envelope * 0.97;

          // เงาหินด้านหลัง + ตัวกำแพงศิลาหนาแข็งแกร่ง
          const bodyGrad = ctx.createLinearGradient(-sw / 2, topY - baseY, sw / 2, 0);
          bodyGrad.addColorStop(0, slab.isCenter ? '#57534e' : '#44403c');
          bodyGrad.addColorStop(0.5, slab.isCenter ? '#3f3a36' : '#292524');
          bodyGrad.addColorStop(1, '#1c1917');
          ctx.fillStyle = bodyGrad;
          ctx.strokeStyle = slab.isCenter ? '#fde68a' : '#d97706';
          ctx.lineWidth = slab.isCenter ? 3.2 : 2.3;

          ctx.beginPath();
          ctx.moveTo(-sw * 0.54, 4);
          ctx.lineTo(-sw * 0.48, topY - baseY + sh * 0.24);
          ctx.lineTo(-sw * 0.16, topY - baseY + sh * 0.06);
          ctx.lineTo(0, topY - baseY); // ยอดศิลาปลายแหลมพุ่งแทงขึ้นฟ้า
          ctx.lineTo(sw * 0.16, topY - baseY + sh * 0.06);
          ctx.lineTo(sw * 0.48, topY - baseY + sh * 0.24);
          ctx.lineTo(sw * 0.54, 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // สันเหลี่ยมแสงด้านซ้ายให้ดูเป็นศิลา 3 มิติหนาทึบ
          ctx.fillStyle = 'rgba(254, 243, 199, 0.18)';
          ctx.beginPath();
          ctx.moveTo(-sw * 0.48, topY - baseY + sh * 0.24);
          ctx.lineTo(0, topY - baseY);
          ctx.lineTo(-sw * 0.06, 2);
          ctx.lineTo(-sw * 0.5, 2);
          ctx.closePath();
          ctx.fill();

          // ลายอักขระกระดองเต่าหกเหลี่ยมสีทองเรืองแสงบนแผ่นกำแพงกลาง
          if (slab.isCenter && localRise > 0.45) {
            const hexY = (topY - baseY) * 0.48;
            const hexR = sw * 0.28;
            ctx.strokeStyle = '#fde68a';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const ang = (Math.PI / 3) * k - Math.PI / 6;
              const hx = Math.cos(ang) * hexR;
              const hy = hexY + Math.sin(ang) * hexR;
              if (k === 0) ctx.moveTo(hx, hy);
              else ctx.lineTo(hx, hy);
            }
            ctx.closePath();
            ctx.stroke();

            // เส้นรอยร้าวพลังปฐพีวิ่งเชื่อมจากฐานขึ้นสู่ยอด
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(0, hexY + hexR);
            ctx.lineTo(0, -4);
            ctx.moveTo(0, hexY - hexR);
            ctx.lineTo(0, topY - baseY + sh * 0.14);
            ctx.stroke();
          }

          ctx.restore();
        }
        ctx.restore();

        // 3) เศษหินและกลุ่มควันดินระเบิดพุ่งกระจายจากฐานขณะกำแพงแทงขึ้น
        ctx.save();
        const debrisP = Math.min(1, progress * 1.45);
        for (let i = 0; i < 8; i++) {
          const angle = -Math.PI * (0.12 + (i / 7) * 0.76);
          const dist = span * (0.35 + (i % 3) * 0.22) * debrisP;
          const dx = se.x + Math.cos(angle) * dist * 1.25;
          const dy = baseY + Math.sin(angle) * dist * 1.1 + debrisP * debrisP * 26;
          const sz = (4 + (i % 3) * 2.5) * (1 - debrisP * 0.45);
          ctx.globalAlpha = envelope * (1 - debrisP * 0.7) * 0.92;
          ctx.fillStyle = i % 2 === 0 ? '#78716c' : '#d97706';
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(debrisP * 4 + i);
          ctx.fillRect(-sz / 2, -sz / 2, sz, sz * 0.85);
          ctx.restore();
        }

        // กลุ่มฝุ่นปฐพีฟุ้งที่ฐานกำแพง
        if (rise > 0.15) {
          ctx.globalAlpha = envelope * 0.45 * (1 - progress * 0.5);
          ctx.fillStyle = '#d6d3d1';
          for (const ox of [-0.75, -0.32, 0.32, 0.75]) {
            ctx.beginPath();
            ctx.arc(
              se.x + ox * span * (0.85 + progress * 0.3),
              baseY - 4 - progress * 10,
              span * (0.18 + progress * 0.14),
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
        ctx.restore();
        break;
      }
      case 'leviathan_mega_tsunami': {
        // 🌊🐋 มหาสึนามิกลืนสมุทร (เลเวียธาน): คลื่นสึนามิยักษ์ม้วนเกลียวสูงตระหง่าน ถล่มซัดลงมาพร้อมฟองคลื่นและละอองน้ำแตกกระจายสุดอลังการ
        const dir = se.dirX >= 0 ? 1 : -1;
        const baseY = se.y + span * 0.62;
        const scale = Math.max(1.2, se.width / 82);
        const waveW = span * 2.35 * scale;
        const maxWaveH = span * 2.05 * scale;

        // 3 เฟส: (1) คลื่นก่อตัวสูงตระหง่าน 0..0.44 -> (2) ยอดคลื่นม้วนถล่มซัดลง 0.44..0.74 -> (3) กระแสน้ำและละอองฟองสาดกระจาย 0.74..1.0
        const riseT = Math.min(1, progress / 0.44);
        const easeRise = 1 - Math.pow(1 - riseT, 3);
        const crashT = Math.max(0, Math.min(1, (progress - 0.36) / 0.34));
        const easeCrash = crashT * crashT * (3 - 2 * crashT);
        const surgeX = se.x - dir * waveW * (0.55 - easeRise * 0.42 - easeCrash * 0.24);
        const curH = maxWaveH * easeRise * (1 - Math.max(0, (progress - 0.68) / 0.32) * 0.58);

        ctx.save();

        // 1) เงาคลื่นทะเลลึกด้านหลัง (Back Swell Layer) เพิ่มความลึกและยิ่งใหญ่
        ctx.globalAlpha = envelope * 0.72;
        const backGrad = ctx.createLinearGradient(surgeX, baseY - curH * 1.05, surgeX, baseY + 12);
        backGrad.addColorStop(0, '#0369a1');
        backGrad.addColorStop(0.55, '#0c4a6e');
        backGrad.addColorStop(1, '#082f49');
        ctx.fillStyle = backGrad;
        ctx.beginPath();
        ctx.moveTo(surgeX - dir * waveW * 0.68, baseY + 8);
        ctx.quadraticCurveTo(
          surgeX - dir * waveW * 0.15,
          baseY - curH * 1.12,
          surgeX + dir * waveW * (0.18 + easeCrash * 0.26),
          baseY - curH * (0.86 - easeCrash * 0.46)
        );
        ctx.quadraticCurveTo(
          surgeX + dir * waveW * (0.36 + easeCrash * 0.24),
          baseY - curH * (0.28 - easeCrash * 0.18),
          surgeX + dir * waveW * 0.62,
          baseY + 8
        );
        ctx.closePath();
        ctx.fill();

        // 2) มวลคลื่นสึนามิยักษ์หลักพร้อมยอดม้วนโค้งแบบ Hokusai (Main Curling Tsunami)
        ctx.globalAlpha = envelope * 0.96;
        const mainGrad = ctx.createLinearGradient(surgeX, baseY - curH, surgeX, baseY + 10);
        mainGrad.addColorStop(0, '#7dd3fc');
        mainGrad.addColorStop(0.28, '#0ea5e9');
        mainGrad.addColorStop(0.68, '#0284c7');
        mainGrad.addColorStop(1, '#0c4a6e');
        ctx.fillStyle = mainGrad;

        const crestTipX = surgeX + dir * waveW * (0.26 + easeCrash * 0.34);
        const crestTipY = baseY - curH * (0.76 - easeCrash * 0.68);
        const archPeakX = surgeX + dir * waveW * (0.04 + easeCrash * 0.16);
        const archPeakY = baseY - curH * (1.06 - easeCrash * 0.22);

        ctx.beginPath();
        ctx.moveTo(surgeX - dir * waveW * 0.56, baseY + 10);
        // แนวหลังคลื่นพุ่งสูงขึ้นสู่ยอด
        ctx.bezierCurveTo(
          surgeX - dir * waveW * 0.42,
          baseY - curH * 0.55,
          surgeX - dir * waveW * 0.18,
          baseY - curH * 1.08,
          archPeakX,
          archPeakY
        );
        // ยอดคลื่นม้วนเกลียวโถมซัดลงมาด้านหน้า
        ctx.bezierCurveTo(
          archPeakX + dir * waveW * 0.24,
          archPeakY + curH * 0.04,
          crestTipX + dir * waveW * 0.1,
          crestTipY - curH * 0.14,
          crestTipX,
          crestTipY
        );
        // ท้องคลื่นโค้งเว้าด้านใน (Hollow Barrel)
        ctx.bezierCurveTo(
          crestTipX - dir * waveW * 0.14,
          crestTipY + curH * 0.12,
          surgeX + dir * waveW * 0.04,
          baseY - curH * 0.34,
          surgeX + dir * waveW * 0.28,
          baseY + 10
        );
        ctx.closePath();
        ctx.fill();

        // เส้นริ้วน้ำเรืองแสงสีฟ้าอ่อนไหลตามแนวโค้งของคลื่น
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
        ctx.lineWidth = 2.6;
        for (let s = 0; s < 3; s++) {
          const frac = 0.22 + s * 0.22;
          ctx.beginPath();
          ctx.moveTo(surgeX - dir * waveW * (0.44 - s * 0.08), baseY - curH * frac * 0.35);
          ctx.quadraticCurveTo(
            surgeX - dir * waveW * (0.04 - s * 0.06),
            baseY - curH * (0.62 + frac * 0.35),
            crestTipX - dir * waveW * (0.08 + s * 0.04),
            crestTipY + curH * (0.04 + s * 0.08)
          );
          ctx.stroke();
        }

        // 3) ยอดฟองคลื่นสีขาว-ไซอันแตกเป็นกรงเล็บน้ำ (Whitecap Foam Crest)
        ctx.globalAlpha = envelope * 0.96;
        ctx.fillStyle = '#f0f9ff';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        for (let f = 0; f < 6; f++) {
          const t = f / 5;
          const fx = archPeakX + (crestTipX - archPeakX) * t + dir * (f % 2 === 0 ? 5 : -3);
          const fy = archPeakY + (crestTipY - archPeakY) * t + (f % 2 === 0 ? -4 : 4);
          const fr = (7 + (5 - f) * 1.4) * scale * (0.7 + easeRise * 0.45);
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // 4) จังหวะคลื่นถล่มกระแทกพื้น (Cataclysmic Crash Splash & Geyser)
        if (crashT > 0.12) {
          const splashT = Math.min(1, (crashT - 0.12) / 0.88);
          const impactX = se.x + dir * span * 0.12;

          // วงคลื่นน้ำกระแทกพื้นแผ่กว้าง
          ctx.globalAlpha = envelope * (1 - splashT * 0.55) * 0.92;
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 4.2 * (1 - splashT * 0.4);
          ctx.beginPath();
          ctx.ellipse(impactX, baseY, span * (0.45 + splashT * 1.35), span * (0.14 + splashT * 0.28), 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(impactX, baseY + 2, span * (0.28 + splashT * 1.05), span * (0.1 + splashT * 0.2), 0, 0, Math.PI * 2);
          ctx.stroke();

          // แนวเสาน้ำและฟองคลื่นพวยพุ่งขึ้นฟ้าตอนกระแทก
          ctx.fillStyle = 'rgba(224, 242, 254, 0.88)';
          for (let g = 0; g < 5; g++) {
            const gx = impactX + (g - 2) * span * 0.34;
            const gh = span * (0.62 + (g === 2 ? 0.45 : g % 2 === 0 ? 0.15 : 0.28)) * Math.sin(splashT * Math.PI);
            if (gh > 4) {
              ctx.beginPath();
              ctx.moveTo(gx - 10, baseY);
              ctx.quadraticCurveTo(gx, baseY - gh * 1.2, gx + 10, baseY);
              ctx.closePath();
              ctx.fill();
            }
          }
        }

        // 5) ละอองน้ำและฟองทะเล 14 หยดสาดกระจายทั่วหน้าจอ
        const sprayP = Math.min(1, progress * 1.25);
        for (let i = 0; i < 14; i++) {
          const ang = -Math.PI * (0.08 + (i / 13) * 0.84);
          const dist = span * (0.45 + (i % 4) * 0.32) * sprayP;
          const px = se.x + Math.cos(ang) * dist * 1.35 + dir * sprayP * 22;
          const py = baseY - span * 0.25 + Math.sin(ang) * dist * 1.15 + sprayP * sprayP * 32;
          const pr = (3.2 + (i % 3) * 2.1) * (1 - sprayP * 0.45);
          ctx.globalAlpha = envelope * (1 - sprayP * 0.65) * 0.92;
          ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#bae6fd' : '#38bdf8';
          ctx.beginPath();
          ctx.arc(px, py, Math.max(1.2, pr), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        break;
      }
      case 'thunderbird_sky_bolt': {
        // ⚡🦅 มหาอัสนีบาตผ่าพิภพ (ธันเดอร์เบิร์ด): ฉากจางมืดลงก่อนปล่อยสายฟ้า -> ฟ้าผ่าขนาดมหึมาฟาดลงมาจากท้องฟ้าอย่างรุนแรง + กิ่งสายฟ้าแตกกระจาย
        const cw = ctx.canvas.width / (window.devicePixelRatio || 1);
        const ch = ctx.canvas.height / (window.devicePixelRatio || 1);
        const baseY = se.y + span * 0.52;

        // 1) ม่านพายุทำให้ฉากจางมืดลงก่อนสายฟ้าฟาด (0.00 -> 0.28 มืดลง, ค้างระหว่างผ่า, จางออกตอนจบ)
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        const dimIn = Math.min(1, progress / 0.22);
        const dimOut = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;
        const dimAlpha = dimIn * dimOut * 0.28;
        if (dimAlpha > 0.005) {
          ctx.fillStyle = `rgba(6, 10, 28, ${dimAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, cw, ch);
        }

        // กลุ่มเมฆพายุทมิฬเหนือจุดตกของสายฟ้า
        if (progress < 0.78) {
          const cloudAlpha = Math.min(1, progress / 0.18) * (progress > 0.58 ? Math.max(0, 1 - (progress - 0.58) / 0.2) : 1) * 0.65;
          const cloudGrad = ctx.createRadialGradient(se.x, 14, 8, se.x, 18, span * 2.1);
          cloudGrad.addColorStop(0, `rgba(15, 23, 42, ${cloudAlpha.toFixed(3)})`);
          cloudGrad.addColorStop(0.6, `rgba(30, 41, 59, ${(cloudAlpha * 0.65).toFixed(3)})`);
          cloudGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = cloudGrad;
          ctx.beginPath();
          ctx.ellipse(se.x, 18, span * 2.2, Math.max(46, span * 0.85), 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 2) ประจุอัสนีสะสมบนท้องฟ้าและรอบเป้าหมายก่อนผ่า (0.04 -> 0.28)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (progress < 0.32) {
          const chargeT = Math.min(1, progress / 0.26);
          ctx.globalAlpha = chargeT * 0.88;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(se.x, baseY, span * (0.95 - chargeT * 0.35), span * 0.22, 0, 0, Math.PI * 2);
          ctx.stroke();

          // ประกายไฟฟ้ารวมตัวจากเมฆพายุด้านบน
          for (let c = 0; c < 4; c++) {
            const cx = se.x + (c - 1.5) * span * 0.45;
            ctx.strokeStyle = c % 2 === 0 ? '#fef08a' : '#38bdf8';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(cx, 12);
            ctx.lineTo(cx + Math.sin(se.seed * 7 + c * 3 + progress * 40) * 14, 34 + chargeT * 28);
            ctx.stroke();
          }
        }

        // 3) สายฟ้าฟาดขนาดมหึมาผ่าลงมาจากฟ้าอย่างรุนแรง (0.26 -> 0.82 พร้อมจังหวะฟาดซ้ำ 0.56..0.68)
        if (progress >= 0.24) {
          const strikeP = (progress - 0.24) / 0.76;
          const isPrimaryStrike = strikeP < 0.38;
          const isAftershock = strikeP >= 0.44 && strikeP < 0.62;
          const boltIntensity = isPrimaryStrike
            ? Math.sin(Math.min(1, strikeP / 0.38) * Math.PI) * 1.0
            : isAftershock
            ? Math.sin(((strikeP - 0.44) / 0.18) * Math.PI) * 0.85
            : Math.max(0, 1 - strikeP) * 0.32;

          // แฟลชสว่างวาบทั้งจอตอนสายฟ้าลงถึงพื้น
          if (strikeP < 0.14 || (strikeP >= 0.45 && strikeP < 0.52)) {
            const flashAlpha = strikeP < 0.14 ? (1 - strikeP / 0.14) * 0.26 : 0.14;
            ctx.fillStyle = `rgba(254, 249, 195, ${flashAlpha.toFixed(3)})`;
            ctx.fillRect(0, 0, cw, ch);
          }

          if (boltIntensity > 0.04) {
            const segs = 11;
            const jitterTick = Math.floor(progress * 28);
            const pts: Array<{ x: number; y: number }> = [];
            for (let i = 0; i <= segs; i++) {
              const t = i / segs;
              const py = -12 + (baseY + 12) * t;
              const jitter =
                i === 0 || i === segs
                  ? 0
                  : Math.sin(se.seed * 19 + i * 7.3 + jitterTick * 3.1) * (24 + (1 - Math.abs(t - 0.5) * 2) * 20);
              pts.push({ x: se.x + jitter, y: py });
            }

            const drawPath = () => {
              ctx.beginPath();
              ctx.moveTo(pts[0].x, pts[0].y);
              for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
              ctx.stroke();
            };

            // ลำแสงออร่าสายฟ้าขนาดยักษ์ชั้นนอก (ฟ้า-ทอง)
            ctx.globalAlpha = boltIntensity * 0.42;
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = (isPrimaryStrike ? 52 : 36) * boltIntensity;
            drawPath();

            // ลำสายฟ้าหลักสีเหลืองทองรุนแรง
            ctx.globalAlpha = boltIntensity * 0.92;
            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = (isPrimaryStrike ? 22 : 15) * boltIntensity;
            drawPath();

            // แกนพลาสมาสีขาวเจิดจ้าตรงกลาง
            ctx.globalAlpha = boltIntensity;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = (isPrimaryStrike ? 9 : 6) * boltIntensity;
            drawPath();

            // กิ่งสายฟ้าแตกแขนง 6 กิ่งพุ่งฉีกออกไปด้านข้าง
            for (let b = 0; b < 6; b++) {
              const pIdx = 2 + (b % 7);
              const origin = pts[Math.min(pts.length - 2, pIdx)];
              const bDir = b % 2 === 0 ? -1 : 1;
              const bLen = span * (0.75 + (b % 3) * 0.32);
              const midX = origin.x + bDir * bLen * 0.52;
              const midY = origin.y + bLen * 0.36;
              const endX = origin.x + bDir * bLen;
              const endY = origin.y + bLen * 0.82;

              ctx.globalAlpha = boltIntensity * 0.82;
              ctx.strokeStyle = b % 3 === 0 ? '#7dd3fc' : '#fde047';
              ctx.lineWidth = 4.2 * boltIntensity;
              ctx.beginPath();
              ctx.moveTo(origin.x, origin.y);
              ctx.lineTo(midX, midY);
              ctx.lineTo(endX, endY);
              ctx.stroke();

              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.8 * boltIntensity;
              ctx.stroke();
            }
          }

          // 4) ระเบิดพลาสมาและวงคลื่นอัสนีแผ่กระจายบนพื้นจุดตก
          const impactT = Math.min(1, strikeP * 1.35);
          ctx.globalAlpha = (1 - impactT * 0.72) * 0.95;
          const coreGrad = ctx.createRadialGradient(se.x, baseY, 4, se.x, baseY, span * (0.85 + impactT * 0.65));
          coreGrad.addColorStop(0, '#ffffff');
          coreGrad.addColorStop(0.32, '#fef08a');
          coreGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.55)');
          coreGrad.addColorStop(1, 'rgba(234, 179, 8, 0)');
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.ellipse(se.x, baseY, span * (0.95 + impactT * 0.75), span * (0.34 + impactT * 0.25), 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3.6 * (1 - impactT * 0.5);
          ctx.beginPath();
          ctx.ellipse(se.x, baseY, span * (0.45 + impactT * 1.25), span * (0.14 + impactT * 0.28), 0, 0, Math.PI * 2);
          ctx.stroke();

          // ประกายสายฟ้า 10 เส้นกระเด็นกระจายรอบจุดตก
          for (let s = 0; s < 10; s++) {
            const ang = -Math.PI * (0.06 + (s / 9) * 0.88);
            const dist = span * (0.4 + (s % 3) * 0.35) * impactT;
            const sx = se.x + Math.cos(ang) * dist * 1.35;
            const sy = baseY + Math.sin(ang) * dist * 1.1;
            ctx.globalAlpha = (1 - impactT) * 0.95;
            ctx.strokeStyle = s % 2 === 0 ? '#ffffff' : '#facc15';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + Math.cos(ang) * 14, sy + Math.sin(ang) * 14);
            ctx.stroke();
          }
        }

        ctx.restore();
        break;
      }
      case 'basilisk_poison_swamp': {
        // ☠️🐍 บึงพิษอเวจี (บาซิลิสก์): บึงพิษสีม่วงเข้มขนาดใหญ่แผ่ใต้เท้าเป้าหมาย พร้อมฟองพิษสีม่วงเข้มลอยเดือดแตกกระจายและไอกรดพิษ
        const feetY = se.y + span * 0.56;
        const spreadT = Math.min(1, progress / 0.28);
        const spread = 1 - Math.pow(1 - spreadT, 3);
        const fadeOut = progress > 0.76 ? Math.max(0, 1 - (progress - 0.76) / 0.24) : 1;
        const poolRx = span * 1.58 * spread;
        const poolRy = span * 0.44 * spread;

        ctx.save();
        ctx.globalCompositeOperation = 'source-over';

        // 1) แอ่งบึงพิษสีม่วงเข้มขนาดใหญ่ใต้เท้า (3 ชั้นซ้อนให้ดูลึกและหนืดเป็นโคลนพิษ)
        if (poolRx > 4) {
          // เงาขอบบึงด้านนอก
          ctx.globalAlpha = fadeOut * 0.9;
          const swampGrad = ctx.createRadialGradient(se.x, feetY, poolRy * 0.15, se.x, feetY, poolRx);
          swampGrad.addColorStop(0, '#581c87');
          swampGrad.addColorStop(0.52, '#3b0764');
          swampGrad.addColorStop(0.84, '#2e1065');
          swampGrad.addColorStop(1, 'rgba(24, 5, 48, 0)');
          ctx.fillStyle = swampGrad;
          ctx.beginPath();
          ctx.ellipse(se.x, feetY, poolRx, poolRy, 0, 0, Math.PI * 2);
          ctx.fill();

          // แอ่งย่อยขอบบึงไม่สมมาตรให้ดูเป็นบึงพิษธรรมชาติ
          const lobes: ReadonlyArray<{ ox: number; oy: number; rx: number; ry: number }> = [
            { ox: -0.78, oy: 0.08, rx: 0.52, ry: 0.24 },
            { ox: 0.76, oy: -0.05, rx: 0.54, ry: 0.25 },
            { ox: -0.25, oy: 0.24, rx: 0.46, ry: 0.19 },
            { ox: 0.34, oy: 0.22, rx: 0.42, ry: 0.18 },
          ];
          ctx.fillStyle = 'rgba(59, 7, 100, 0.82)';
          for (const lobe of lobes) {
            ctx.beginPath();
            ctx.ellipse(
              se.x + lobe.ox * poolRx * 0.72,
              feetY + lobe.oy * poolRy * 0.9,
              poolRx * lobe.rx,
              poolRy * lobe.ry,
              0,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }

          // ขอบเรืองแสงพิษสีม่วงสด + ริ้วพิษวนในบึง
          ctx.globalAlpha = fadeOut * 0.78;
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.ellipse(se.x, feetY, poolRx * 0.92, poolRy * 0.88, 0, 0, Math.PI * 2);
          ctx.stroke();

          // วงคลื่นน้ำพิษกระเพื่อมเดือดกลางบึง
          const rippleP = (progress * 2.2) % 1;
          ctx.globalAlpha = fadeOut * (1 - rippleP) * 0.7;
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(se.x, feetY, poolRx * (0.28 + rippleP * 0.62), poolRy * (0.28 + rippleP * 0.62), 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 2) ฟองพิษสีม่วงเข้ม 14 ฟอง ผุดเดือดบนผิวบึงและลอยสูงขึ้นมาจากใต้เท้า
        for (let i = 0; i < 14; i++) {
          const cycleDelay = (i % 7) * 0.085;
          if (progress < cycleDelay) continue;
          const localP = ((progress - cycleDelay) * 1.45) % 1;
          const isFloatingBubble = i % 2 === 0;
          const bxBase = se.x + Math.sin(se.seed * 13 + i * 2.35) * poolRx * 0.76;
          const byBase = feetY + Math.cos(se.seed * 17 + i * 3.1) * poolRy * 0.56;

          if (isFloatingBubble) {
            // ฟองพิษลอยสูงขึ้นมาจากใต้เท้าพร้อมโคลงเคลงเล็กน้อย
            const riseH = span * (0.85 + (i % 3) * 0.34) * localP;
            const bx = bxBase + Math.sin(localP * Math.PI * 3 + i) * 7;
            const by = byBase - riseH;
            const br = (5.5 + (i % 4) * 2.4) * (localP < 0.82 ? 0.65 + localP * 0.55 : Math.max(0.2, 1 - (localP - 0.82) / 0.18));
            const bAlpha = fadeOut * (localP < 0.82 ? 0.92 : Math.max(0, 1 - (localP - 0.82) / 0.18));

            ctx.globalAlpha = bAlpha;
            const bGrad = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, br * 0.1, bx, by, br);
            bGrad.addColorStop(0, '#c084fc');
            bGrad.addColorStop(0.45, '#6b21a8');
            bGrad.addColorStop(1, '#2e1065');
            ctx.fillStyle = bGrad;
            ctx.strokeStyle = '#d8b4fe';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(bx, by, Math.max(1.5, br), 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // จุดแสงสะท้อนมันวาวบนฟองพิษ
            ctx.fillStyle = 'rgba(243, 232, 255, 0.85)';
            ctx.beginPath();
            ctx.arc(bx - br * 0.32, by - br * 0.32, Math.max(1, br * 0.28), 0, Math.PI * 2);
            ctx.fill();

            // วงฟองแตกตอนลอยถึงจุดสูงสุด
            if (localP >= 0.82) {
              const popT = (localP - 0.82) / 0.18;
              ctx.globalAlpha = fadeOut * (1 - popT) * 0.85;
              ctx.strokeStyle = '#e9d5ff';
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(bx, by, br * (1.2 + popT * 1.4), 0, Math.PI * 2);
              ctx.stroke();
            }
          } else {
            // ฟองเดือดปุดๆ บนผิวบึงพิษใต้เท้า (พองตัวแล้วแตกเป็นวงกรด)
            const br = (6 + (i % 3) * 3.2) * Math.sin(Math.min(1, localP / 0.72) * Math.PI * 0.5);
            if (localP < 0.72) {
              ctx.globalAlpha = fadeOut * 0.9;
              ctx.fillStyle = '#4c1d95';
              ctx.strokeStyle = '#a855f7';
              ctx.lineWidth = 1.8;
              ctx.beginPath();
              ctx.arc(bxBase, byBase - br * 0.25, Math.max(1.5, br), Math.PI, Math.PI * 2);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = 'rgba(216, 180, 254, 0.75)';
              ctx.beginPath();
              ctx.arc(bxBase - br * 0.25, byBase - br * 0.55, Math.max(1, br * 0.22), 0, Math.PI * 2);
              ctx.fill();
            } else {
              const popT = (localP - 0.72) / 0.28;
              ctx.globalAlpha = fadeOut * (1 - popT) * 0.85;
              ctx.strokeStyle = '#c084fc';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.ellipse(bxBase, byBase, br * (0.9 + popT * 1.2), br * 0.38 * (0.9 + popT * 1.2), 0, 0, Math.PI * 2);
              ctx.stroke();
            }
          }
        }

        // 3) ไอหมอกพิษสีม่วงเข้มลอยคลุ้งขึ้นจากบึง
        for (let m = 0; m < 4; m++) {
          const mp = (progress * 1.15 + m * 0.23) % 1;
          const mx = se.x + (m - 1.5) * poolRx * 0.42 + Math.sin(mp * Math.PI * 2 + m) * 10;
          const my = feetY - mp * span * 0.95;
          const mr = span * (0.24 + mp * 0.22);
          ctx.globalAlpha = fadeOut * Math.sin(mp * Math.PI) * 0.34;
          const mistGrad = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
          mistGrad.addColorStop(0, '#7e22ce');
          mistGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
          ctx.fillStyle = mistGrad;
          ctx.beginPath();
          ctx.arc(mx, my, mr, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        break;
      }
      case 'cerberus_black_hellfire': {
        // 🔥🖤 เพลิงทมิฬทาร์ทารัส (เซอร์เบอรัส): ระเบิดลูกไฟเพลิงสีดำทมิฬขอบแดง-ม่วงอเวจี ลุกโชนเผาผลาญเป้าหมายพร้อมเถ้าถ่านเพลิงดำ
        const burstT = Math.min(1, progress / 0.25);
        const expand = 1 - Math.pow(1 - burstT, 3);
        const fade = progress > 0.62 ? Math.max(0, 1 - (progress - 0.62) / 0.38) : 1;

        ctx.save();
        ctx.globalCompositeOperation = 'source-over';

        // 1) วงรัศมีเพลิงทมิฬชั้นนอก (แดงเลือด-ม่วงเข้ม)
        const auraR = span * (0.72 + expand * 0.62);
        ctx.globalAlpha = fade * 0.88;
        const auraGrad = ctx.createRadialGradient(se.x, se.y, auraR * 0.12, se.x, se.y, auraR);
        auraGrad.addColorStop(0, '#09030d');
        auraGrad.addColorStop(0.45, '#1e052b');
        auraGrad.addColorStop(0.75, 'rgba(220, 38, 38, 0.72)');
        auraGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(se.x, se.y, auraR, 0, Math.PI * 2);
        ctx.fill();

        // 2) ลิ้นเปลวเพลิงสีดำทมิฬ 7 แฉก พุ่งลุกโชนขึ้นรอบตัวเป้าหมายพร้อมขอบสีแดงเพลิง-ม่วง
        for (let i = 0; i < 7; i++) {
          const offsetAngle = ((i - 3) / 3) * 0.55;
          const fx = se.x + (i - 3) * span * 0.24;
          const baseFlameY = se.y + span * 0.34;
          const flameH = span * (0.95 + (i === 3 ? 0.52 : i % 2 === 0 ? 0.22 : 0.36)) * expand;
          const flameW = span * (i === 3 ? 0.34 : 0.22);
          const sway = Math.sin(progress * 14 + i * 1.9 + se.seed) * 8;

          ctx.save();
          ctx.translate(fx, baseFlameY);
          ctx.rotate(offsetAngle * 0.35);
          ctx.globalAlpha = fade * 0.96;

          // ขอบเพลิงแดง-ม่วงอเวจี
          ctx.strokeStyle = i % 2 === 0 ? '#ef4444' : '#a855f7';
          ctx.lineWidth = i === 3 ? 3.5 : 2.4;
          const flameGrad = ctx.createLinearGradient(0, 0, 0, -flameH);
          flameGrad.addColorStop(0, '#050208');
          flameGrad.addColorStop(0.65, '#1a0426');
          flameGrad.addColorStop(1, '#581c87');
          ctx.fillStyle = flameGrad;

          ctx.beginPath();
          ctx.moveTo(-flameW * 0.55, 0);
          ctx.quadraticCurveTo(-flameW * 0.72, -flameH * 0.45, sway, -flameH);
          ctx.quadraticCurveTo(flameW * 0.72, -flameH * 0.45, flameW * 0.55, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // 3) วงคลื่นกระแทกเพลิงดำ-แดงแผ่กระจายออกตอนลูกไฟปะทะ
        if (progress < 0.65) {
          const ringT = progress / 0.65;
          ctx.globalAlpha = (1 - ringT) * 0.92;
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 4 * (1 - ringT * 0.5);
          ctx.beginPath();
          ctx.arc(se.x, se.y, span * (0.35 + ringT * 1.15), 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 2.2 * (1 - ringT * 0.5);
          ctx.beginPath();
          ctx.arc(se.x, se.y, span * (0.22 + ringT * 0.88), 0, Math.PI * 2);
          ctx.stroke();
        }

        // 4) สะเก็ดเถ้าถ่านเพลิงทมิฬ-แดง 10 ดวงกระเด็นกระจาย
        for (let e = 0; e < 10; e++) {
          const ang = (Math.PI * 2 * e) / 10 + se.seed;
          const dist = span * (0.35 + (e % 3) * 0.28) * Math.min(1, progress * 1.35);
          const ex = se.x + Math.cos(ang) * dist;
          const ey = se.y + Math.sin(ang) * dist - progress * 24;
          const er = (3.4 + (e % 3) * 1.6) * (1 - progress * 0.5);
          ctx.globalAlpha = fade * 0.94;
          ctx.fillStyle = e % 3 === 0 ? '#09030d' : e % 3 === 1 ? '#ef4444' : '#c084fc';
          ctx.strokeStyle = '#fca5a5';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.arc(ex, ey, Math.max(1.2, er), 0, Math.PI * 2);
          ctx.fill();
          if (e % 3 === 0) ctx.stroke();
        }

        ctx.restore();
        break;
      }
      case 'solar_sky_ascend': {
        // ☀️🦅 ยิงลำแสงสุริยะขึ้นสู่ท้องฟ้า (เฟสเปิดฉาก พญากริฟฟอนสุริยัน)
        const shootT = Math.min(1, progress / 0.36);
        const easeShoot = 1 - Math.pow(1 - shootT, 3);
        const fade = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;
        const startY = se.y + span * 0.25;
        const topY = startY - (startY + 24) * easeShoot;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // วงแหวนสุริยะใต้ตัวผู้ร่าย
        ctx.globalAlpha = fade * 0.9;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(se.x, se.y + span * 0.45, span * (0.75 + progress * 0.45), span * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();

        // ลำแสงสุริยะพุ่งตรงขึ้นฟ้า 3 ชั้น
        const pillarW = span * (0.65 + Math.sin(progress * Math.PI) * 0.35);
        ctx.globalAlpha = fade * 0.48;
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = pillarW;
        ctx.beginPath();
        ctx.moveTo(se.x, startY);
        ctx.lineTo(se.x, topY);
        ctx.stroke();

        ctx.globalAlpha = fade * 0.88;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = pillarW * 0.52;
        ctx.beginPath();
        ctx.moveTo(se.x, startY);
        ctx.lineTo(se.x, topY);
        ctx.stroke();

        ctx.globalAlpha = fade;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(6, pillarW * 0.22);
        ctx.beginPath();
        ctx.moveTo(se.x, startY);
        ctx.lineTo(se.x, topY);
        ctx.stroke();

        // แสงแฟลร์สุริยะเบ่งบานที่ปลายยอดบนท้องฟ้า
        if (shootT > 0.6) {
          const flareT = (shootT - 0.6) / 0.4;
          const flareR = span * (0.8 + flareT * 0.9);
          ctx.globalAlpha = fade * 0.95;
          const flareGrad = ctx.createRadialGradient(se.x, 12, 4, se.x, 12, flareR);
          flareGrad.addColorStop(0, '#ffffff');
          flareGrad.addColorStop(0.35, '#fef08a');
          flareGrad.addColorStop(0.75, 'rgba(245, 158, 11, 0.5)');
          flareGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = flareGrad;
          ctx.beginPath();
          ctx.arc(se.x, 12, flareR, 0, Math.PI * 2);
          ctx.fill();
        }

        // ละอองขนนกแสงทองลอยพุ่งขึ้นไปตามลำแสง
        for (let i = 0; i < 8; i++) {
          const frac = (progress * 1.6 + i * 0.12) % 1;
          const px = se.x + Math.sin(i * 2.4 + progress * 10) * pillarW * 0.55;
          const py = startY - frac * (startY + 10);
          ctx.globalAlpha = fade * Math.sin(frac * Math.PI) * 0.92;
          ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#fde047';
          ctx.beginPath();
          ctx.arc(px, py, 3.2 + (i % 2) * 1.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        break;
      }
      case 'solar_diagonal_judgement': {
        // ☀️⚡ แสงสุริยะพิพากษา (พญากริฟฟอนสุริยัน): ยิงแสงบีมขนาดมหึมาลงมาในแนวเฉียงจากฟ้า + แสงสว่างวาบทั้งสนาม โดนศัตรูทุกตัว
        const cw = ctx.canvas.width / (window.devicePixelRatio || 1);
        const ch = ctx.canvas.height / (window.devicePixelRatio || 1);
        const dir = se.dirX >= 0 ? 1 : -1;
        const targetX = se.x;
        const targetY = se.y + span * 0.34;
        const skyX = targetX - dir * Math.max(190, span * 2.8);
        const skyY = -24;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1) เฟสเล็งแสงเฉียงจากดวงอาทิตย์ด้านบน (0.00 -> 0.22)
        if (progress < 0.28) {
          const lockT = Math.min(1, progress / 0.22);
          ctx.globalAlpha = lockT * 0.85;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 4 + lockT * 6;
          ctx.beginPath();
          ctx.moveTo(skyX, skyY);
          ctx.lineTo(skyX + (targetX - skyX) * lockT, skyY + (targetY - skyY) * lockT);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }

        // 2) เฟสยิงแสงบีมแนวเฉียงขนาดยักษ์ + แสงสว่างวาบทั้งสนาม (0.20 -> 1.00)
        if (progress >= 0.18) {
          const beamP = (progress - 0.18) / 0.82;
          const beamEnv = beamP < 0.18 ? beamP / 0.18 : Math.max(0, 1 - (beamP - 0.18) / 0.82);

          // แสงสว่างวาบสีขาวทองทั้งหน้าจอตอนลำแสงกระแทก (คุมความโปร่งแสงให้พอดีแม้โดน 3 ตัวพร้อมกัน)
          if (beamP < 0.32) {
            const flashT = beamP < 0.1 ? beamP / 0.1 : Math.max(0, 1 - (beamP - 0.1) / 0.22);
            ctx.fillStyle = `rgba(255, 251, 235, ${(flashT * 0.26).toFixed(3)})`;
            ctx.fillRect(0, 0, cw, ch);
          }

          if (beamEnv > 0.02) {
            const beamW = (46 + Math.sin(beamP * Math.PI) * 20) * (0.35 + beamEnv * 0.65);

            // รัศมีสุริยะชั้นนอกสีทองอำพัน
            ctx.globalAlpha = beamEnv * 0.45;
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = beamW * 1.45;
            ctx.beginPath();
            ctx.moveTo(skyX, skyY);
            ctx.lineTo(targetX, targetY);
            ctx.stroke();

            // ลำแสงบีมหลักสีเหลืองทองเจิดจ้า
            ctx.globalAlpha = beamEnv * 0.9;
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = beamW * 0.72;
            ctx.beginPath();
            ctx.moveTo(skyX, skyY);
            ctx.lineTo(targetX, targetY);
            ctx.stroke();

            // แกนลำแสงสีขาวสว่างจ้า
            ctx.globalAlpha = beamEnv;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(7, beamW * 0.3);
            ctx.beginPath();
            ctx.moveTo(skyX, skyY);
            ctx.lineTo(targetX, targetY);
            ctx.stroke();

            // ลำแสงเส้นย่อยขนานแนวเฉียงเพิ่มความอลังการ
            for (const offset of [-1, 1]) {
              ctx.globalAlpha = beamEnv * 0.65;
              ctx.strokeStyle = '#fef9c3';
              ctx.lineWidth = 3 * beamEnv;
              ctx.beginPath();
              ctx.moveTo(skyX + offset * 28, skyY);
              ctx.lineTo(targetX + offset * 20, targetY);
              ctx.stroke();
            }

            // ระเบิดแสงแฉกสุริยะ 8 ทิศ + วงคลื่นแสง ณ จุดปะทะ
            const burstR = span * (0.65 + beamP * 0.95);
            ctx.globalAlpha = beamEnv * 0.95;
            const impactGrad = ctx.createRadialGradient(targetX, targetY, 4, targetX, targetY, burstR);
            impactGrad.addColorStop(0, '#ffffff');
            impactGrad.addColorStop(0.35, '#fef08a');
            impactGrad.addColorStop(0.7, 'rgba(245, 158, 11, 0.55)');
            impactGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = impactGrad;
            ctx.beginPath();
            ctx.arc(targetX, targetY, burstR, 0, Math.PI * 2);
            ctx.fill();

            // ดาวแฉกแสงพิพากษา
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3.2 * beamEnv;
            for (let k = 0; k < 4; k++) {
              const ang = (Math.PI / 4) * k + beamP * 0.4;
              const rayLen = span * (0.75 + (k % 2 === 0 ? 0.55 : 0.25)) * beamEnv;
              ctx.beginPath();
              ctx.moveTo(targetX - Math.cos(ang) * rayLen, targetY - Math.sin(ang) * rayLen);
              ctx.lineTo(targetX + Math.cos(ang) * rayLen, targetY + Math.sin(ang) * rayLen);
              ctx.stroke();
            }

            // วงแหวนแสงกระแทกพื้น
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 3.5 * beamEnv;
            ctx.beginPath();
            ctx.ellipse(targetX, targetY + 6, span * (0.45 + beamP * 1.25), span * (0.14 + beamP * 0.26), 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        ctx.restore();
        break;
      }
      case 'khalkotauroi_flame_fist': {
        // 👊🔥 หมัดเพลิงอสูรโลหะหลอมเหลว (คัลโคเทารอย): รูปกำปั้นเพลิงขนาดใหญ่พุ่งปะทะศัตรูอย่างรุนแรง + คลื่นกระแทกเพลิงและสะเก็ดลาวา
        const dir = se.dirX >= 0 ? 1 : -1;
        const punchT = Math.min(1, progress / 0.42);
        // พุ่งเร่งความเร็วเข้าปะทะ (ease-in-out cubic)
        const easePunch = punchT < 0.5 ? 4 * punchT * punchT * punchT : 1 - Math.pow(-2 * punchT + 2, 3) / 2;
        const fistScale = Math.max(1.05, se.width / 82);
        const startX = se.x - dir * span * 2.1 * fistScale;
        const impactX = se.x + dir * span * 0.08;
        const fistX = startX + (impactX - startX) * easePunch;
        const fistY = se.y - span * 0.04;
        const fistFade = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;

        ctx.save();

        // 1) เปลวเพลิงพ่นตามท้ายหมัดและเส้นลมเพลิง (Flame Wake Trail)
        if (fistFade > 0.02) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const trailLen = span * (1.55 + easePunch * 0.65) * fistScale;
          const trailGrad = ctx.createLinearGradient(fistX, fistY, fistX - dir * trailLen, fistY);
          trailGrad.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
          trailGrad.addColorStop(0.35, 'rgba(249, 115, 22, 0.78)');
          trailGrad.addColorStop(0.75, 'rgba(220, 38, 38, 0.42)');
          trailGrad.addColorStop(1, 'rgba(153, 27, 27, 0)');
          ctx.globalAlpha = fistFade * 0.92;
          ctx.fillStyle = trailGrad;
          ctx.beginPath();
          ctx.moveTo(fistX, fistY - span * 0.46 * fistScale);
          ctx.quadraticCurveTo(
            fistX - dir * trailLen * 0.45,
            fistY - span * 0.62 * fistScale,
            fistX - dir * trailLen,
            fistY - span * 0.08
          );
          ctx.lineTo(fistX - dir * trailLen, fistY + span * 0.08);
          ctx.quadraticCurveTo(
            fistX - dir * trailLen * 0.45,
            fistY + span * 0.62 * fistScale,
            fistX,
            fistY + span * 0.46 * fistScale
          );
          ctx.closePath();
          ctx.fill();

          // ลิ้นเปลวไฟพุ่งลู่ไปด้านหลัง 5 แฉก
          for (let f = 0; f < 5; f++) {
            const fy = fistY + (f - 2) * span * 0.2 * fistScale;
            const flen = trailLen * (0.55 + (f % 2 === 0 ? 0.3 : 0.12));
            ctx.strokeStyle = f % 2 === 0 ? '#fde047' : '#fb923c';
            ctx.lineWidth = (4.5 - Math.abs(f - 2) * 0.7) * fistFade;
            ctx.beginPath();
            ctx.moveTo(fistX - dir * span * 0.18, fy);
            ctx.lineTo(fistX - dir * flen, fy + Math.sin(progress * 24 + f * 2) * 7);
            ctx.stroke();
          }
          ctx.restore();

          // 2) ตัวรูปกำปั้นเพลิงขนาดใหญ่ (Sculpted Clenched Flame Fist)
          ctx.save();
          ctx.translate(fistX, fistY);
          ctx.scale(dir * fistScale, fistScale);
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = fistFade * 0.96;

          const fw = span * 0.92;
          const fh = span * 0.78;

          // ออร่าไฟรอบหมัด
          const fistAura = ctx.createRadialGradient(fw * 0.1, 0, fw * 0.15, 0, 0, fw * 0.95);
          fistAura.addColorStop(0, '#fef08a');
          fistAura.addColorStop(0.45, 'rgba(249, 115, 22, 0.72)');
          fistAura.addColorStop(1, 'rgba(220, 38, 38, 0)');
          ctx.fillStyle = fistAura;
          ctx.beginPath();
          ctx.arc(0, 0, fw * 0.95, 0, Math.PI * 2);
          ctx.fill();

          // ท่อนข้อมือ & หลังมือโลหะเพลิงหลอมเหลว
          const fistGrad = ctx.createLinearGradient(-fw * 0.65, -fh * 0.5, fw * 0.55, fh * 0.5);
          fistGrad.addColorStop(0, '#9a3412');
          fistGrad.addColorStop(0.38, '#ea580c');
          fistGrad.addColorStop(0.76, '#facc15');
          fistGrad.addColorStop(1, '#fffbeb');
          ctx.fillStyle = fistGrad;
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3;

          // รูปทรงหลังหมัดหนาแข็งแกร่ง
          ctx.beginPath();
          ctx.moveTo(-fw * 0.66, -fh * 0.34);
          ctx.lineTo(fw * 0.18, -fh * 0.44);
          ctx.quadraticCurveTo(fw * 0.48, -fh * 0.42, fw * 0.52, -fh * 0.16);
          ctx.lineTo(fw * 0.52, fh * 0.22);
          ctx.quadraticCurveTo(fw * 0.46, fh * 0.46, fw * 0.16, fh * 0.46);
          ctx.lineTo(-fw * 0.66, fh * 0.34);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // สันข้อนิ้วทั้ง 4 นิ้วที่กำแน่นพุ่งชนด้านหน้า (4 Knuckles)
          for (let k = 0; k < 4; k++) {
            const ky = -fh * 0.32 + k * (fh * 0.215);
            const kr = fh * 0.125;
            const kx = fw * (k === 1 || k === 2 ? 0.48 : 0.43);
            ctx.fillStyle = k === 1 || k === 2 ? '#fef08a' : '#fb923c';
            ctx.strokeStyle = '#7c2d12';
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.ellipse(kx, ky, kr * 1.15, kr * 0.95, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }

          // นิ้วโป้งงอพาดด้านล่างกำปั้น
          ctx.fillStyle = '#f97316';
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(fw * 0.12, fh * 0.34, fw * 0.28, fh * 0.14, -0.18, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // รอยแตกแมกมาร้อนจัดกลางหลังหมัด
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-fw * 0.38, -fh * 0.08);
          ctx.lineTo(-fw * 0.08, 0);
          ctx.lineTo(fw * 0.22, -fh * 0.1);
          ctx.moveTo(-fw * 0.08, 0);
          ctx.lineTo(fw * 0.16, fh * 0.12);
          ctx.stroke();

          ctx.restore();
        }

        // 3) แรงระเบิดเพลิงและวงคลื่นกระแทกตอนหมัดพุ่งปะทะเป้าหมาย (0.38 -> 1.00)
        if (progress >= 0.36) {
          const impT = (progress - 0.36) / 0.64;
          const impFade = Math.max(0, 1 - impT);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';

          // วงคลื่นกระแทกเพลิงแนวตั้ง + แนวนอน
          ctx.globalAlpha = impFade * 0.95;
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 5 * impFade;
          ctx.beginPath();
          ctx.ellipse(impactX, fistY, span * (0.28 + impT * 0.55), span * (0.55 + impT * 1.15), 0, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = '#f97316';
          ctx.lineWidth = 3.6 * impFade;
          ctx.beginPath();
          ctx.arc(impactX, fistY, span * (0.4 + impT * 1.05), 0, Math.PI * 2);
          ctx.stroke();

          // แฟลร์ระเบิดไฟจุดปะทะ
          const burstGrad = ctx.createRadialGradient(impactX, fistY, 4, impactX, fistY, span * (0.75 + impT * 0.7));
          burstGrad.addColorStop(0, '#ffffff');
          burstGrad.addColorStop(0.32, '#fef08a');
          burstGrad.addColorStop(0.68, 'rgba(249, 115, 22, 0.72)');
          burstGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
          ctx.fillStyle = burstGrad;
          ctx.beginPath();
          ctx.arc(impactX, fistY, span * (0.75 + impT * 0.7), 0, Math.PI * 2);
          ctx.fill();

          // สะเก็ดเพลิงหลอมเหลว 12 ดวงพุ่งกระเด็นรอบทิศ
          for (let s = 0; s < 12; s++) {
            const ang = (Math.PI * 2 * s) / 12 + se.seed;
            const dist = span * (0.35 + (s % 3) * 0.34) * impT;
            const sx = impactX + Math.cos(ang) * dist * 1.25;
            const sy = fistY + Math.sin(ang) * dist * 1.15;
            const sr = (3.4 + (s % 3) * 1.6) * impFade;
            ctx.globalAlpha = impFade * 0.95;
            ctx.fillStyle = s % 3 === 0 ? '#ffffff' : s % 3 === 1 ? '#fde047' : '#f97316';
            ctx.beginPath();
            ctx.arc(sx, sy, Math.max(1.2, sr), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        ctx.restore();
        break;
      }
      case 'yeti_ice_wall': {
        // ❄️🦍 กำแพงธารน้ำแข็งเยติพิทักษ์: กำแพงคริสตัลน้ำแข็งขนาดมหึมา 7 แท่งพุ่งแทงทะลุขึ้นมาจากพื้นน้ำแข็ง พร้อมเกล็ดน้ำแข็งและไอเย็น
        const thrustRaw = Math.min(1, progress * 3.0);
        const rise = 1 - Math.pow(1 - thrustRaw, 3);
        const fade = progress > 0.74 ? Math.max(0, 1 - (progress - 0.74) / 0.26) : 1;
        const baseY = se.y + span * 0.58;
        const wallScale = Math.max(1.15, se.width / 82);

        // 1) พื้นน้ำแข็งแตกร้าวและรัศมีไอเย็นใต้ฐาน
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade * 0.9;
        const frostGrad = ctx.createRadialGradient(se.x, baseY, 4, se.x, baseY, span * 1.28);
        frostGrad.addColorStop(0, '#ffffff');
        frostGrad.addColorStop(0.38, 'rgba(103, 232, 249, 0.78)');
        frostGrad.addColorStop(0.75, 'rgba(2, 132, 199, 0.45)');
        frostGrad.addColorStop(1, 'rgba(12, 74, 110, 0)');
        ctx.fillStyle = frostGrad;
        ctx.beginPath();
        ctx.ellipse(se.x, baseY, span * 1.28, span * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();

        // รอยร้าวน้ำแข็งแผ่ซ้าย-ขวา
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.6;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(se.x, baseY);
          ctx.lineTo(se.x + dir * span * 0.48, baseY + 5);
          ctx.lineTo(se.x + dir * span * 0.92, baseY - 3);
          ctx.lineTo(se.x + dir * span * 1.25, baseY + 4);
          ctx.stroke();
        }
        ctx.restore();

        // 2) กำแพงคริสตัลน้ำแข็งขนาดมหึมา 7 แท่งพุ่งทะลุขึ้นมาจากพื้น (Clipped ใต้ baseY)
        const spires: ReadonlyArray<{ ox: number; w: number; h: number; tilt: number; delay: number; isCenter?: boolean }> = [
          { ox: -1.02, w: 0.32, h: 0.92, tilt: -0.22, delay: 0.1 },
          { ox: 1.02, w: 0.32, h: 0.92, tilt: 0.22, delay: 0.1 },
          { ox: -0.66, w: 0.42, h: 1.32, tilt: -0.12, delay: 0.06 },
          { ox: 0.66, w: 0.42, h: 1.32, tilt: 0.12, delay: 0.06 },
          { ox: -0.32, w: 0.48, h: 1.6, tilt: -0.05, delay: 0.03 },
          { ox: 0.32, w: 0.48, h: 1.6, tilt: 0.05, delay: 0.03 },
          { ox: 0.0, w: 0.62, h: 1.88, tilt: 0, delay: 0.0, isCenter: true },
        ];

        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.beginPath();
        ctx.rect(se.x - span * 2.0, baseY - span * 2.8, span * 4.0, span * 2.86);
        ctx.clip();

        for (const sp of spires) {
          const localP = Math.max(0, Math.min(1, (progress - sp.delay) * 3.4));
          const localRise = 1 - Math.pow(1 - localP, 3);
          if (localRise <= 0.01) continue;

          const sx = se.x + sp.ox * span * wallScale * 0.92;
          const sw = sp.w * span * wallScale;
          const sh = sp.h * span * wallScale;
          const topY = baseY - sh * localRise;

          ctx.save();
          ctx.translate(sx, baseY);
          ctx.rotate(sp.tilt);
          ctx.globalAlpha = fade * 0.94;

          // เนื้อน้ำแข็งคริสตัลไล่เฉดฟ้าเข้ม -> ไซอัน -> ขาวหิมะ
          const iceGrad = ctx.createLinearGradient(-sw / 2, topY - baseY, sw / 2, 0);
          iceGrad.addColorStop(0, '#e0f2fe');
          iceGrad.addColorStop(0.28, '#67e8f9');
          iceGrad.addColorStop(0.68, '#0284c7');
          iceGrad.addColorStop(1, '#0c4a6e');
          ctx.fillStyle = iceGrad;
          ctx.strokeStyle = sp.isCenter ? '#ffffff' : '#bae6fd';
          ctx.lineWidth = sp.isCenter ? 2.8 : 2.0;

          ctx.beginPath();
          ctx.moveTo(-sw * 0.54, 4);
          ctx.lineTo(-sw * 0.44, topY - baseY + sh * 0.32);
          ctx.lineTo(0, topY - baseY); // ยอดผลึกน้ำแข็งแหลมคมพุ่งแทงขึ้นฟ้า
          ctx.lineTo(sw * 0.44, topY - baseY + sh * 0.32);
          ctx.lineTo(sw * 0.54, 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // เหลี่ยมสะท้อนแสงคริสตัลด้านซ้าย (Specular Glacial Facet)
          ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
          ctx.beginPath();
          ctx.moveTo(-sw * 0.44, topY - baseY + sh * 0.32);
          ctx.lineTo(0, topY - baseY);
          ctx.lineTo(-sw * 0.04, 2);
          ctx.lineTo(-sw * 0.48, 2);
          ctx.closePath();
          ctx.fill();

          // รอยแตกร้าวภายในผลึกน้ำแข็ง
          ctx.strokeStyle = 'rgba(240, 249, 255, 0.72)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(0, topY - baseY + sh * 0.16);
          ctx.lineTo(-sw * 0.16, (topY - baseY) * 0.45);
          ctx.lineTo(sw * 0.14, (topY - baseY) * 0.2);
          ctx.stroke();

          ctx.restore();
        }
        ctx.restore();

        // 3) เกล็ดคริสตัลน้ำแข็ง 10 ชิ้นและหมอกไอเย็นพุ่งกระจายจากฐาน
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const shardP = Math.min(1, progress * 1.45);
        for (let i = 0; i < 10; i++) {
          const ang = -Math.PI * (0.08 + (i / 9) * 0.84);
          const dist = span * (0.4 + (i % 3) * 0.28) * shardP;
          const dx = se.x + Math.cos(ang) * dist * 1.3;
          const dy = baseY + Math.sin(ang) * dist * 1.15 + shardP * shardP * 24;
          const sz = (5 + (i % 3) * 2.4) * (1 - shardP * 0.45);
          ctx.globalAlpha = fade * (1 - shardP * 0.65) * 0.95;
          ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#67e8f9';
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(shardP * 5 + i);
          ctx.beginPath();
          ctx.moveTo(0, -sz);
          ctx.lineTo(sz * 0.55, 0);
          ctx.lineTo(0, sz);
          ctx.lineTo(-sz * 0.55, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // หมอกหิมะเย็นจัดฟุ้งรอบฐานกำแพง
        if (rise > 0.15) {
          ctx.globalAlpha = fade * 0.42 * (1 - progress * 0.45);
          ctx.fillStyle = '#e0f2fe';
          for (const ox of [-0.85, -0.35, 0.35, 0.85]) {
            ctx.beginPath();
            ctx.arc(
              se.x + ox * span * (0.88 + progress * 0.32),
              baseY - 4 - progress * 12,
              span * (0.2 + progress * 0.14),
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
        }
        ctx.restore();
        break;
      }
      case 'kamaitachi_clone_split': {
        // 🌪️🦊 แยกร่างเงาวายุ 2 ตัวออกจากร่างจริงของคามาอิตาจิ (เฟสเปิดฉากบนตัวผู้ร่าย)
        const splitT = Math.min(1, progress / 0.55);
        const easeSplit = 1 - Math.pow(1 - splitT, 3);
        const fade = progress > 0.65 ? Math.max(0, 1 - (progress - 0.65) / 0.35) : 1;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // วงพายุหมุนใต้เท้าตอนแยกร่าง
        ctx.globalAlpha = fade * 0.85;
        ctx.strokeStyle = '#5eead4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(se.x, se.y + span * 0.44, span * (0.65 + easeSplit * 0.75), span * 0.2, 0, 0, Math.PI * 2);
        ctx.stroke();

        // ร่างเงาสายลม 2 ตัวแยกซ้าย-ขวาพร้อมเคียววายุเรืองแสง
        for (const side of [-1, 1]) {
          const cx = se.x + side * span * (0.22 + easeSplit * 0.92);
          const cy = se.y - span * 0.08 * easeSplit + side * 8;

          // เงาร่างโปร่งแสงสีเขียวมรกต-ฟ้าอมเขียว
          ctx.globalAlpha = fade * 0.82;
          const cloneGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, span * 0.52);
          cloneGrad.addColorStop(0, '#ccfbf1');
          cloneGrad.addColorStop(0.45, 'rgba(20, 184, 166, 0.78)');
          cloneGrad.addColorStop(1, 'rgba(13, 148, 136, 0)');
          ctx.fillStyle = cloneGrad;
          ctx.beginPath();
          ctx.ellipse(cx, cy, span * 0.34, span * 0.56, side * 0.16, 0, Math.PI * 2);
          ctx.fill();

          // ขอบร่างเงา + ดวงตาวาว
          ctx.strokeStyle = '#99f6e4';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(cx + side * 4, cy - span * 0.2, 2.8, 0, Math.PI * 2);
          ctx.fill();

          // คมเคียวสายลมโค้งข้างลำตัวเงา
          ctx.strokeStyle = '#5eead4';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(cx + side * span * 0.14, cy, span * 0.38, side > 0 ? -0.9 : Math.PI - 0.9, side > 0 ? 0.7 : Math.PI + 0.7);
          ctx.stroke();
        }

        ctx.restore();
        break;
      }
      case 'kamaitachi_shadow_trinity': {
        // 🌪️⚔️ สามคมเคียววายุสะบั้นวิญญาณ (คามาอิตาจิ): เงาที่ 1 ฟัน (1.0) -> เงาที่ 2 ฟัน (1.0) -> ร่างจริงปิดฉาก (2.3)
        const dir = se.dirX >= 0 ? 1 : -1;

        const drawDashCloneAndSlash = (
          localP: number,
          startX: number,
          startY: number,
          endX: number,
          endY: number,
          isRealBody: boolean
        ) => {
          if (localP <= 0 || localP >= 1) return;
          const dashT = Math.min(1, localP / 0.42);
          const easeDash = 1 - Math.pow(1 - dashT, 3);
          const slashFade = localP < 0.35 ? localP / 0.35 : Math.max(0, 1 - (localP - 0.35) / 0.65);
          const curX = startX + (endX - startX) * easeDash;
          const curY = startY + (endY - startY) * easeDash;
          const ang = Math.atan2(endY - startY, endX - startX);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';

          // ร่างเงา/ร่างจริงที่พุ่งผ่านเป้าหมายพร้อมเส้นลมสปีดไลน์
          if (localP < 0.65) {
            const ghostAlpha = (1 - localP / 0.65) * (isRealBody ? 0.96 : 0.8);
            ctx.globalAlpha = ghostAlpha;
            ctx.strokeStyle = isRealBody ? '#fef08a' : '#5eead4';
            ctx.lineWidth = isRealBody ? 6 : 3.5;
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(curX, curY);
            ctx.stroke();

            // ซิลูเอตร่างที่พุ่งฟัน
            ctx.save();
            ctx.translate(curX, curY);
            ctx.rotate(ang);
            ctx.fillStyle = isRealBody ? '#ffffff' : '#2dd4bf';
            ctx.strokeStyle = isRealBody ? '#14b8a6' : '#ccfbf1';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.ellipse(0, 0, span * (isRealBody ? 0.48 : 0.36), span * (isRealBody ? 0.24 : 0.18), 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // รอยฟันเคียววายุโค้งบนตัวเป้าหมาย
          if (slashFade > 0.02) {
            const slashR = span * (isRealBody ? 1.25 : 0.92);
            ctx.save();
            ctx.translate(se.x, se.y);
            ctx.rotate(ang);
            ctx.globalAlpha = slashFade * (isRealBody ? 1.0 : 0.92);

            // คมเคียวชั้นนอก
            ctx.strokeStyle = isRealBody ? '#14b8a6' : '#2dd4bf';
            ctx.lineWidth = isRealBody ? 14 * slashFade : 8 * slashFade;
            ctx.beginPath();
            ctx.moveTo(-slashR, -span * 0.12);
            ctx.quadraticCurveTo(0, span * 0.32, slashR, -span * 0.08);
            ctx.stroke();

            // แกนคมเคียวสีขาวสว่างจ้า
            ctx.strokeStyle = isRealBody ? '#ffffff' : '#ccfbf1';
            ctx.lineWidth = isRealBody ? 5.5 * slashFade : 3 * slashFade;
            ctx.stroke();

            // ร่างจริงปิดฉากมีรอยกากบาทเคียวคู่ + วงคลื่นสุญญากาศระเบิด
            if (isRealBody) {
              ctx.rotate(Math.PI * 0.48);
              ctx.strokeStyle = '#5eead4';
              ctx.lineWidth = 11 * slashFade;
              ctx.beginPath();
              ctx.moveTo(-slashR * 0.95, 0);
              ctx.lineTo(slashR * 0.95, 0);
              ctx.stroke();
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 4.5 * slashFade;
              ctx.stroke();
            }
            ctx.restore();

            if (isRealBody) {
              ctx.globalAlpha = slashFade * 0.9;
              ctx.strokeStyle = '#99f6e4';
              ctx.lineWidth = 4 * slashFade;
              ctx.beginPath();
              ctx.arc(se.x, se.y, span * (0.45 + localP * 1.15), 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          ctx.restore();
        };

        // เงาที่ 1 (ซ้ายบน -> ขวาล่าง) : 0.00 .. 0.42
        drawDashCloneAndSlash(
          progress / 0.42,
          se.x - dir * span * 1.45,
          se.y - span * 0.85,
          se.x + dir * span * 1.25,
          se.y + span * 0.72,
          false
        );

        // เงาที่ 2 (ซ้ายล่าง -> ขวาบน) : 0.26 .. 0.68
        drawDashCloneAndSlash(
          (progress - 0.26) / 0.42,
          se.x - dir * span * 1.45,
          se.y + span * 0.82,
          se.x + dir * span * 1.25,
          se.y - span * 0.75,
          false
        );

        // ร่างจริงปิดฉาก (พุ่งทะลวงตรงกลางรุนแรง ×2.3) : 0.52 .. 1.00
        drawDashCloneAndSlash(
          (progress - 0.52) / 0.48,
          se.x - dir * span * 1.75,
          se.y,
          se.x + dir * span * 1.55,
          se.y,
          true
        );
        break;
      }
      case 'manticore_venom_whip': {
        // 🦂💜 แส้เข็มพิษหางแมงป่อง (แมนติคอร์): แส้เข็มพิษสีม่วงพุ่งเสียบด้วยความเร็วสูงเข้าทะลวงเป้าหมาย + หยดพิษม่วงแตกกระจาย
        const dir = se.dirX >= 0 ? 1 : -1;
        const strikeT = Math.min(1, progress / 0.34);
        const easeStrike = 1 - Math.pow(1 - strikeT, 3);
        const fade = progress > 0.55 ? Math.max(0, 1 - (progress - 0.55) / 0.45) : 1;
        const tiltSign = (Math.floor(se.seed * 10) % 3) - 1; // -1, 0, +1 สลับมุมแทงแต่ละเส้น

        const tailStartX = se.x - dir * span * 2.55;
        const tailStartY = se.y + tiltSign * span * 0.72;
        const tipTargetX = se.x + dir * span * 0.38;
        const tipTargetY = se.y - tiltSign * span * 0.14;
        const tipX = tailStartX + (tipTargetX - tailStartX) * easeStrike;
        const tipY = tailStartY + (tipTargetY - tailStartY) * easeStrike;

        // จุดดัดโค้งแบบแส้สะบัดความเร็วสูง (Whip S-curve)
        const whipAmp = (1 - easeStrike * 0.65) * span * 0.52 * (tiltSign === 0 ? 1 : -tiltSign);
        const ctrl1X = tailStartX + (tipX - tailStartX) * 0.35;
        const ctrl1Y = tailStartY + (tipY - tailStartY) * 0.35 + whipAmp;
        const ctrl2X = tailStartX + (tipX - tailStartX) * 0.72;
        const ctrl2Y = tailStartY + (tipY - tailStartY) * 0.72 - whipAmp * 0.65;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1) ตัวเส้นแส้พิษสีม่วง 3 ชั้น (ออร่าม่วงเข้ม -> เส้นแส้ม่วงสด -> แกนเข็มสีม่วงขาวเจิดจ้า)
        ctx.globalAlpha = fade * 0.52;
        ctx.strokeStyle = '#7e22ce';
        ctx.lineWidth = 15 * fade;
        ctx.beginPath();
        ctx.moveTo(tailStartX, tailStartY);
        ctx.bezierCurveTo(ctrl1X, ctrl1Y, ctrl2X, ctrl2Y, tipX, tipY);
        ctx.stroke();

        ctx.globalAlpha = fade * 0.94;
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 6.5 * fade;
        ctx.stroke();

        ctx.globalAlpha = fade;
        ctx.strokeStyle = '#faf5ff';
        ctx.lineWidth = 2.6 * fade;
        ctx.stroke();

        // 2) ปลายเข็มเหล็กในแมงป่องแหลมคมพุ่งเสียบทะลุเป้าหมาย
        const headAng = Math.atan2(tipY - ctrl2Y, tipX - ctrl2X);
        ctx.save();
        ctx.translate(tipX, tipY);
        ctx.rotate(headAng);
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#e9d5ff';
        ctx.strokeStyle = '#9333ea';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(-10, -7);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-10, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // 3) วงคลื่นเจาะทะลวงความเร็วสูง + หยดพิษสีม่วง 8 หยดแตกกระจายตอนเข็มเสียบโดน (0.28 -> 1.0)
        if (progress >= 0.26) {
          const impT = (progress - 0.26) / 0.74;
          const impFade = Math.max(0, 1 - impT);

          // วงคลื่นโซนิคเจาะทะลวงแนวตั้ง
          ctx.globalAlpha = impFade * 0.95;
          ctx.strokeStyle = '#d8b4fe';
          ctx.lineWidth = 3.5 * impFade;
          ctx.beginPath();
          ctx.ellipse(se.x, se.y, span * (0.18 + impT * 0.42), span * (0.48 + impT * 0.72), headAng, 0, Math.PI * 2);
          ctx.stroke();

          // แฉกประกายเสียบทะลุ
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.6 * impFade;
          const flareLen = span * (0.55 + impT * 0.45);
          ctx.beginPath();
          ctx.moveTo(se.x - Math.cos(headAng) * flareLen, se.y - Math.sin(headAng) * flareLen);
          ctx.lineTo(se.x + Math.cos(headAng) * flareLen, se.y + Math.sin(headAng) * flareLen);
          ctx.stroke();

          // หยดพิษสีม่วง 8 หยดกระเด็นรอบแผลเสียบ
          for (let d = 0; d < 8; d++) {
            const ang = (Math.PI * 2 * d) / 8 + se.seed;
            const dist = span * (0.3 + (d % 3) * 0.28) * impT;
            const dx = se.x + Math.cos(ang) * dist * 1.25;
            const dy = se.y + Math.sin(ang) * dist * 1.15;
            const dr = (3.2 + (d % 2) * 1.8) * impFade;
            ctx.globalAlpha = impFade * 0.95;
            ctx.fillStyle = d % 2 === 0 ? '#a855f7' : '#f3e8ff';
            ctx.beginPath();
            ctx.arc(dx, dy, Math.max(1.2, dr), 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.restore();
        break;
      }
      case 'phoenix_heatwave': {
        // 🔥🦅 คลื่นความร้อนสูงเพลิงอมตะ (ฟีนิกซ์): พ่นคลื่นความร้อนและเปลวเพลิงสุริยะพัดโหมซัดใส่ศัตรูทุกตัว + ริ้วคลื่นความร้อน 4 ชั้น
        const dir = se.dirX >= 0 ? 1 : -1;
        const sweepT = Math.min(1, progress / 0.45);
        const easeSweep = 1 - Math.pow(1 - sweepT, 3);
        const fade = progress > 0.68 ? Math.max(0, 1 - (progress - 0.68) / 0.32) : 1;

        const originX = se.x - dir * span * 2.35;
        const frontX = originX + dir * span * 3.45 * easeSweep;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1) กรวยลำคลื่นความร้อนสูงแผ่กว้างพ่นซัดผ่านร่างเป้าหมาย
        ctx.globalAlpha = fade * 0.88;
        const coneGrad = ctx.createLinearGradient(originX, se.y, frontX, se.y);
        coneGrad.addColorStop(0, 'rgba(255, 251, 235, 0.25)');
        coneGrad.addColorStop(0.35, 'rgba(253, 224, 71, 0.72)');
        coneGrad.addColorStop(0.72, 'rgba(249, 115, 22, 0.88)');
        coneGrad.addColorStop(1, 'rgba(220, 38, 38, 0.15)');
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(originX, se.y - span * 0.22);
        ctx.quadraticCurveTo(
          (originX + frontX) * 0.5,
          se.y - span * (0.95 + Math.sin(progress * 18) * 0.08),
          frontX,
          se.y - span * 1.15
        );
        ctx.quadraticCurveTo(frontX + dir * span * 0.32, se.y, frontX, se.y + span * 1.15);
        ctx.quadraticCurveTo(
          (originX + frontX) * 0.5,
          se.y + span * (0.95 - Math.sin(progress * 18) * 0.08),
          originX,
          se.y + span * 0.22
        );
        ctx.closePath();
        ctx.fill();

        // 2) คลื่นความร้อนโค้ง 4 ชั้น (Rolling Scorching Heatwave Arcs) พัดซัดทะลุผ่านเป้าหมายต่อเนื่อง
        for (let w = 0; w < 4; w++) {
          const wDelay = w * 0.13;
          if (progress < wDelay) continue;
          const wp = Math.min(1, (progress - wDelay) / 0.58);
          const wx = se.x - dir * span * 1.25 + dir * span * 2.4 * wp;
          const wr = span * (0.58 + wp * 0.75);
          const wAlpha = fade * Math.sin(wp * Math.PI) * (w === 0 ? 0.98 : 0.86);

          ctx.globalAlpha = wAlpha;
          // ชั้นนอกสีส้มแดงร้อนจัด
          ctx.strokeStyle = '#ea580c';
          ctx.lineWidth = (12 - w * 1.5) * (1 - wp * 0.35);
          ctx.beginPath();
          ctx.arc(wx - dir * wr * 0.45, se.y, wr, dir > 0 ? -0.82 : Math.PI - 0.82, dir > 0 ? 0.82 : Math.PI + 0.82);
          ctx.stroke();

          // ชั้นในสีเหลืองขาวแผดเผา
          ctx.strokeStyle = w % 2 === 0 ? '#fffbeb' : '#fde047';
          ctx.lineWidth = (4.5 - w * 0.5) * (1 - wp * 0.35);
          ctx.stroke();
        }

        // 3) ริ้วอากาศบิดเบี้ยวจากความร้อนสูง (Heat Shimmer Ribbons) ลอยพลิ้วรอบเป้าหมาย
        ctx.globalAlpha = fade * 0.72;
        for (let h = 0; h < 3; h++) {
          const hx = se.x + (h - 1) * span * 0.48;
          ctx.strokeStyle = h === 1 ? '#fef08a' : '#fb923c';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          for (let s = 0; s <= 6; s++) {
            const frac = s / 6;
            const px = hx + Math.sin(progress * 20 + frac * 5 + h * 2) * 9;
            const py = se.y + span * 0.55 - frac * span * 1.35;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }

        // 4) สะเก็ดเพลิงฟีนิกซ์ 12 ดวงปลิวว่อนตามแรงคลื่นความร้อน
        for (let e = 0; e < 12; e++) {
          const ep = (progress * 1.35 + e * 0.08) % 1;
          const ex = se.x - dir * span * 1.1 + dir * span * 2.4 * ep;
          const ey = se.y + Math.sin(se.seed * 11 + e * 2.1) * span * 0.82 - ep * 22;
          const er = (2.8 + (e % 3) * 1.7) * Math.sin(ep * Math.PI);
          ctx.globalAlpha = fade * Math.sin(ep * Math.PI) * 0.95;
          ctx.fillStyle = e % 3 === 0 ? '#ffffff' : e % 3 === 1 ? '#fde047' : '#f97316';
          ctx.beginPath();
          ctx.arc(ex, ey, Math.max(1.2, er), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
        break;
      }
      case 'garuda_wind_blades': {
        // 🌪️🦅 วายุสลาตันฉีกนภา (พญาครุฑ): ใบมีดลมคมกริบความเร็วสูง 3 เส้นพุ่งเฉือนผ่านร่างเป้าหมาย + รอยตัดสุญญากาศและประกายลมทอง-มรกต
        const dir = se.dirX >= 0 ? 1 : -1;
        const blades: ReadonlyArray<{ delay: number; angle: number; yOff: number; isFinisher?: boolean }> = [
          { delay: 0.0, angle: -0.42, yOff: -0.26 },
          { delay: 0.22, angle: 0.38, yOff: 0.24 },
          { delay: 0.44, angle: 0.0, yOff: 0.0, isFinisher: true },
        ];

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        for (let b = 0; b < blades.length; b++) {
          const bl = blades[b];
          if (progress < bl.delay) continue;
          const lp = Math.min(1, (progress - bl.delay) / (1 - bl.delay));
          const sweepT = Math.min(1, lp / 0.38);
          const easeSweep = 1 - Math.pow(1 - sweepT, 3);
          const fade = lp < 0.25 ? lp / 0.25 : Math.max(0, 1 - (lp - 0.25) / 0.75);
          if (fade <= 0.02) continue;

          const cy = se.y + bl.yOff * span;
          const travelLen = span * (bl.isFinisher ? 3.2 : 2.7);
          const curDist = -travelLen * 0.55 + travelLen * easeSweep;
          const bx = se.x + Math.cos(bl.angle) * curDist * dir;
          const by = cy + Math.sin(bl.angle) * curDist;

          // 1) เส้นรอยตัดสุญญากาศคมกริบยาวพาดผ่านเป้าหมาย (Razor Vacuum Slash Line)
          ctx.save();
          ctx.translate(se.x, cy);
          ctx.rotate(bl.angle * dir);
          const lineLen = span * (bl.isFinisher ? 1.85 : 1.5) * easeSweep;
          ctx.globalAlpha = fade * 0.65;
          ctx.strokeStyle = bl.isFinisher ? '#fde047' : '#14b8a6';
          ctx.lineWidth = (bl.isFinisher ? 12 : 8) * fade;
          ctx.beginPath();
          ctx.moveTo(-lineLen, 0);
          ctx.lineTo(lineLen, 0);
          ctx.stroke();

          ctx.globalAlpha = fade;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = (bl.isFinisher ? 3.8 : 2.6) * fade;
          ctx.stroke();
          ctx.restore();

          // 2) ตัวใบมีดลมรูปจันทร์เสี้ยวคมกริบความเร็วสูง (High-Speed Crescent Wind Blade)
          if (lp < 0.68) {
            const bladeAlpha = (1 - lp / 0.68) * 0.98;
            const bladeR = span * (bl.isFinisher ? 0.92 : 0.72);
            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate(bl.angle * dir);
            ctx.scale(dir, 1);
            ctx.globalAlpha = bladeAlpha;

            // เงาใบมีดลมชั้นนอก (มรกต-ทอง)
            const bladeGrad = ctx.createLinearGradient(-bladeR * 0.5, 0, bladeR * 0.6, 0);
            bladeGrad.addColorStop(0, 'rgba(20, 184, 166, 0)');
            bladeGrad.addColorStop(0.55, bl.isFinisher ? '#facc15' : '#2dd4bf');
            bladeGrad.addColorStop(1, '#ffffff');
            ctx.fillStyle = bladeGrad;
            ctx.beginPath();
            ctx.moveTo(bladeR * 0.55, 0);
            ctx.quadraticCurveTo(bladeR * 0.15, -bladeR * 0.78, -bladeR * 0.45, -bladeR * 0.88);
            ctx.quadraticCurveTo(bladeR * 0.08, -bladeR * 0.32, bladeR * 0.12, 0);
            ctx.quadraticCurveTo(bladeR * 0.08, bladeR * 0.32, -bladeR * 0.45, bladeR * 0.88);
            ctx.quadraticCurveTo(bladeR * 0.15, bladeR * 0.78, bladeR * 0.55, 0);
            ctx.closePath();
            ctx.fill();

            // สันคมใบมีดสีขาวเจิดจ้า
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = bl.isFinisher ? 3.2 : 2.2;
            ctx.beginPath();
            ctx.moveTo(-bladeR * 0.42, -bladeR * 0.85);
            ctx.quadraticCurveTo(bladeR * 0.35, -bladeR * 0.42, bladeR * 0.55, 0);
            ctx.quadraticCurveTo(bladeR * 0.35, bladeR * 0.42, -bladeR * 0.42, bladeR * 0.85);
            ctx.stroke();
            ctx.restore();
          }

          // 3) สะเก็ดลมและประกายคมมีดแตกกระจายตอนเฉือนผ่าน
          for (let s = 0; s < 5; s++) {
            const ang = bl.angle * dir + ((s - 2) / 2) * 0.7;
            const dist = span * (0.35 + (s % 3) * 0.32) * lp;
            const sx = se.x + Math.cos(ang) * dist * dir;
            const sy = cy + Math.sin(ang) * dist;
            ctx.globalAlpha = fade * 0.9;
            ctx.strokeStyle = s % 2 === 0 ? '#ffffff' : bl.isFinisher ? '#fef08a' : '#5eead4';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx + Math.cos(ang) * 14 * dir, sy + Math.sin(ang) * 14);
            ctx.stroke();
          }
        }

        ctx.restore();
        break;
      }
      case 'behemoth_rockslide': {
        // 🪨🌋 พสุธากัมปนาทถล่มโลกันตร์ (เบฮีมอธ): ก้อนหินขนาดใหญ่พร้อมหินกลางและเศษดินเล็กคละปะปน ถล่มลงมาจากเบื้องบน 3 ระลอก
        const baseY = se.y + span * 0.54;
        const waves: ReadonlyArray<{ delay: number; ox: number; size: number; rotDir: number }> = [
          { delay: 0.0, ox: -0.28, size: 25, rotDir: 1 },
          { delay: 0.24, ox: 0.3, size: 28, rotDir: -1 },
          { delay: 0.48, ox: 0.0, size: 35, rotDir: 1 }, // ก้อนหินมหึมาปิดฉากตรงกลาง
        ];

        const drawJaggedRock = (cx: number, cy: number, r: number, rot: number, tone: 'dark' | 'mid' | 'dirt') => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rot);
          const fillCol = tone === 'dark' ? '#44403c' : tone === 'mid' ? '#78716c' : '#a16207';
          const lightCol = tone === 'dark' ? '#78716c' : tone === 'mid' ? '#a8a29e' : '#ca8a04';
          ctx.fillStyle = fillCol;
          ctx.strokeStyle = tone === 'dirt' ? '#713f12' : '#1c1917';
          ctx.lineWidth = r > 18 ? 2.6 : 1.5;

          const sides = r > 18 ? 7 : 6;
          ctx.beginPath();
          for (let i = 0; i < sides; i++) {
            const ang = (Math.PI * 2 * i) / sides;
            const jag = 0.78 + ((i * 37 + Math.round(r)) % 5) * 0.08;
            const px = Math.cos(ang) * r * jag;
            const py = Math.sin(ang) * r * jag * 0.9;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // สันหินรับแสง + รอยแยกแมกมาอำพันสำหรับก้อนหินใหญ่
          if (r > 18) {
            ctx.fillStyle = lightCol;
            ctx.beginPath();
            ctx.moveTo(-r * 0.45, -r * 0.5);
            ctx.lineTo(r * 0.15, -r * 0.62);
            ctx.lineTo(r * 0.28, -r * 0.12);
            ctx.lineTo(-r * 0.3, -r * 0.05);
            ctx.closePath();
            ctx.fill();

            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(-r * 0.35, -r * 0.15);
            ctx.lineTo(0, r * 0.05);
            ctx.lineTo(r * 0.32, r * 0.34);
            ctx.stroke();
          }
          ctx.restore();
        };

        ctx.save();
        ctx.globalCompositeOperation = 'source-over';

        for (let w = 0; w < waves.length; w++) {
          const wv = waves[w];
          if (progress < wv.delay) continue;
          const lp = Math.min(1, (progress - wv.delay) / (1 - wv.delay));
          const fallT = Math.min(1, lp / 0.34);
          const easeFall = fallT * fallT; // เร่งความเร็วตามแรงโน้มถ่วงตอนตกลงมา
          const fade = lp > 0.72 ? Math.max(0, 1 - (lp - 0.72) / 0.28) : 1;

          const landX = se.x + wv.ox * span;
          const startY = -48;
          const curY = startY + (baseY - wv.size * 0.45 - startY) * easeFall;

          // 1) ก้อนหินขนาดใหญ่หลักตกลงมาจากเบื้องบน
          if (lp < 0.78) {
            ctx.globalAlpha = fade * 0.98;
            // เส้นลมแหวกอากาศด้านหลังก้อนหินขณะร่วง
            if (fallT < 1) {
              ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(landX - wv.size * 0.5, curY - wv.size * 1.6);
              ctx.lineTo(landX - wv.size * 0.5, curY - wv.size * 0.3);
              ctx.moveTo(landX + wv.size * 0.5, curY - wv.size * 1.4);
              ctx.lineTo(landX + wv.size * 0.5, curY - wv.size * 0.2);
              ctx.stroke();
            }
            drawJaggedRock(landX, curY, wv.size, easeFall * 2.4 * wv.rotDir + w, 'dark');
          }

          // 2) หินขนาดกลาง 2 ก้อน + เศษดินเล็ก 8 ก้อน คละปะปนตกลงมาพร้อมกัน
          for (let k = 0; k < 10; k++) {
            const isMed = k < 2;
            const subDelay = (k % 4) * 0.045;
            if (lp < subDelay) continue;
            const subFallT = Math.min(1, (lp - subDelay) / (isMed ? 0.38 : 0.44));
            const sx = se.x + ((k - 4.5) / 4.5) * span * 1.15 + Math.sin(se.seed * 7 + k * 2.1 + w) * 14;
            const sy = -28 - (k % 3) * 28 + (baseY + 4 + (k % 3) * 28) * (subFallT * subFallT);
            const r = isMed ? 11 + (k % 2) * 4 : 3.5 + (k % 4) * 1.4;
            ctx.globalAlpha = fade * (subFallT >= 1 ? Math.max(0, 1 - (lp - subDelay - 0.38) * 2.2) : 0.92);
            if (ctx.globalAlpha > 0.04) {
              drawJaggedRock(sx, sy, r, subFallT * 5 * (k % 2 === 0 ? 1 : -1) + k, isMed ? 'mid' : 'dirt');
            }
          }

          // 3) ฝุ่นดินระเบิดฟุ้ง + คลื่นกระแทกแผ่นดินไหวตอนก้อนหินใหญ่ตกกระแทกพื้น (fallT >= 0.92)
          if (lp >= 0.32) {
            const impT = Math.min(1, (lp - 0.32) / 0.68);
            const impFade = Math.max(0, 1 - impT);

            // วงคลื่นกระแทกพื้นสีทองอำพัน
            ctx.globalAlpha = impFade * 0.9;
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 4 * impFade;
            ctx.beginPath();
            ctx.ellipse(landX, baseY, span * (0.4 + impT * 1.25), span * (0.14 + impT * 0.28), 0, 0, Math.PI * 2);
            ctx.stroke();

            // กลุ่มฝุ่นดินหนาทึบพวยพุ่งซ้าย-ขวา
            ctx.globalAlpha = impFade * 0.65;
            ctx.fillStyle = '#a8a29e';
            for (const ox of [-0.75, -0.25, 0.25, 0.75]) {
              ctx.beginPath();
              ctx.arc(
                landX + ox * span * (0.65 + impT * 0.75),
                baseY - 4 - impT * 24,
                span * (0.2 + impT * 0.22),
                0,
                Math.PI * 2
              );
              ctx.fill();
            }

            // เศษหินกระเด็นแตกออกจากจุดตกกระแทก 6 ชิ้น
            for (let d = 0; d < 6; d++) {
              const ang = -Math.PI * (0.1 + (d / 5) * 0.8);
              const dist = span * (0.35 + (d % 3) * 0.32) * impT;
              const dx = landX + Math.cos(ang) * dist * 1.3;
              const dy = baseY + Math.sin(ang) * dist * 1.1 + impT * impT * 30;
              ctx.globalAlpha = impFade * 0.95;
              ctx.fillStyle = d % 2 === 0 ? '#57534e' : '#b45309';
              ctx.fillRect(dx - 3, dy - 3, 6, 5);
            }
          }
        }

        ctx.restore();
        break;
      }
      case 'fenrir_glacial_jaws': {
        // ❄️🐺 เขี้ยวรัตติกาลกลืนเหมันต์ (เฟนริร์): ไอหมอกเหมันต์ล่องลอยทั่วฉาก -> เขี้ยวหมาป่าน้ำแข็งสีน้ำเงินขนาดมหึมากัดขย้ำเป้าหมาย
        const cw = ctx.canvas.width / (window.devicePixelRatio || 1);
        const ch = ctx.canvas.height / (window.devicePixelRatio || 1);
        const mistFadeIn = Math.min(1, progress / 0.22);
        const mistFadeOut = progress > 0.72 ? Math.max(0, 1 - (progress - 0.72) / 0.28) : 1;
        const mistAlpha = mistFadeIn * mistFadeOut;

        // 1) ไอหมอกน้ำแข็งล่องลอยทั่วฉาก (0.00 -> 1.00 หนาสุดช่วง 0.00 -> 0.45)
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        if (mistAlpha > 0.01) {
          // ม่านไอเย็นสีฟ้าหมอกจางๆ ทั่วสนาม
          const veilGrad = ctx.createRadialGradient(se.x, se.y, span * 0.4, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.75);
          veilGrad.addColorStop(0, `rgba(186, 230, 253, ${(mistAlpha * 0.14).toFixed(3)})`);
          veilGrad.addColorStop(0.55, `rgba(14, 116, 144, ${(mistAlpha * 0.26).toFixed(3)})`);
          veilGrad.addColorStop(1, `rgba(8, 47, 73, ${(mistAlpha * 0.42).toFixed(3)})`);
          ctx.fillStyle = veilGrad;
          ctx.fillRect(0, 0, cw, ch);

          // กลุ่มไอหมอกล่องลอย 12 ก้อนเคลื่อนที่ช้าๆ ผ่านสนามรบ
          for (let m = 0; m < 12; m++) {
            const driftX = ((m / 11) * cw + progress * (m % 2 === 0 ? 75 : -60) + cw) % (cw + 120) - 60;
            const driftY = ch * (0.16 + ((m * 37) % 72) / 100) + Math.sin(progress * 5 + m) * 14;
            const mr = 52 + (m % 4) * 26;
            const fogGrad = ctx.createRadialGradient(driftX, driftY, 6, driftX, driftY, mr);
            fogGrad.addColorStop(0, `rgba(224, 242, 254, ${(mistAlpha * 0.34).toFixed(3)})`);
            fogGrad.addColorStop(0.6, `rgba(125, 211, 252, ${(mistAlpha * 0.16).toFixed(3)})`);
            fogGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
            ctx.fillStyle = fogGrad;
            ctx.beginPath();
            ctx.ellipse(driftX, driftY, mr * 1.45, mr * 0.72, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();

        // ดวงตาหมาป่าสีฟ้าน้ำแข็งวาวขึ้นในหมอกก่อนเขี้ยวจะงับ (0.16 -> 0.46)
        if (progress >= 0.14 && progress < 0.48) {
          const eyeT = Math.sin(((progress - 0.14) / 0.34) * Math.PI);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = eyeT * 0.92;
          for (const side of [-1, 1]) {
            const ex = se.x + side * span * 0.44;
            const ey = se.y - span * 0.68;
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.ellipse(ex, ey, 11, 4.5, side * -0.22, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(ex, ey, 5, 2.2, side * -0.22, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        // 2) รูปเขี้ยวขนาดใหญ่สีน้ำเงินน้ำแข็งกัดขย้ำเป้าหมาย (0.36 -> 1.00)
        if (progress >= 0.36) {
          const jawP = (progress - 0.36) / 0.64;
          const snapT = Math.min(1, jawP / 0.28);
          const easeSnap = snapT * snapT * snapT; // งับลงมาอย่างรุนแรงฉับพลัน
          const jawFade = jawP > 0.65 ? Math.max(0, 1 - (jawP - 0.65) / 0.35) : 1;
          const jawScale = Math.max(1.18, se.width / 80);
          const jawSpan = span * 1.15 * jawScale;
          const openGap = jawSpan * 0.96 * (1 - easeSnap) + 2;

          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = jawFade * 0.97;

          // วาดกรามบน (-1) และกรามล่าง (+1) พร้อมเขี้ยวยักษ์ 5 ซี่ต่อกราม
          const fangLayout: ReadonlyArray<{ fx: number; len: number; halfW: number }> = [
            { fx: -0.78, len: 0.72, halfW: 0.16 },
            { fx: -0.44, len: 1.04, halfW: 0.22 }, // เขี้ยวหลักซ้ายขนาดมหึมา
            { fx: 0.0, len: 0.64, halfW: 0.15 },
            { fx: 0.44, len: 1.04, halfW: 0.22 }, // เขี้ยวหลักขวาขนาดมหึมา
            { fx: 0.78, len: 0.72, halfW: 0.16 },
          ];

          for (const sign of [-1, 1]) {
            // แนวสันกรามน้ำแข็งโค้งเชื่อมต่อเขี้ยวทุกซี่
            const gumY = se.y + sign * (openGap + jawSpan * 0.24);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 7 * jawFade;
            ctx.beginPath();
            ctx.moveTo(se.x - jawSpan * 0.96, gumY + sign * 10);
            ctx.quadraticCurveTo(se.x, gumY - sign * 14, se.x + jawSpan * 0.96, gumY + sign * 10);
            ctx.stroke();

            for (const f of fangLayout) {
              const bx = se.x + f.fx * jawSpan;
              const by = se.y + sign * (openGap + jawSpan * 0.16);
              const tipY = by - sign * (f.len * jawSpan * 0.72);
              const hw = f.halfW * jawSpan * 0.56;

              const fangGrad = ctx.createLinearGradient(bx, by, bx, tipY);
              fangGrad.addColorStop(0, '#0c4a6e');
              fangGrad.addColorStop(0.35, '#0284c7');
              fangGrad.addColorStop(0.75, '#38bdf8');
              fangGrad.addColorStop(1, '#f0f9ff');
              ctx.fillStyle = fangGrad;
              ctx.strokeStyle = '#e0f2fe';
              ctx.lineWidth = 2.4;

              ctx.beginPath();
              ctx.moveTo(bx - hw, by);
              ctx.quadraticCurveTo(bx - hw * 0.35, (by + tipY) * 0.5, bx, tipY);
              ctx.quadraticCurveTo(bx + hw * 0.35, (by + tipY) * 0.5, bx + hw, by);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();

              // สันผลึกสะท้อนแสงกลางเขี้ยว
              ctx.fillStyle = 'rgba(240, 249, 255, 0.5)';
              ctx.beginPath();
              ctx.moveTo(bx - hw * 0.45, by);
              ctx.lineTo(bx, tipY);
              ctx.lineTo(bx, by);
              ctx.closePath();
              ctx.fill();
            }
          }
          ctx.restore();

          // 3) แรงระเบิดเกล็ดน้ำแข็งและวงคลื่นเยือกแข็งตอนเขี้ยวงับประสานกัน (jawP >= 0.26)
          if (jawP >= 0.25) {
            const impT = Math.min(1, (jawP - 0.25) / 0.75);
            const impFade = Math.max(0, 1 - impT);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';

            // วงคลื่นเยือกแข็งแตกกระจาย
            ctx.globalAlpha = impFade * 0.96;
            ctx.strokeStyle = '#7dd3fc';
            ctx.lineWidth = 4.5 * impFade;
            ctx.beginPath();
            ctx.arc(se.x, se.y, span * (0.45 + impT * 1.25), 0, Math.PI * 2);
            ctx.stroke();

            // แสงแฟลชสีฟ้าน้ำแข็งตรงจุดเขี้ยวกัด
            const biteFlash = ctx.createRadialGradient(se.x, se.y, 4, se.x, se.y, span * (0.85 + impT * 0.55));
            biteFlash.addColorStop(0, '#ffffff');
            biteFlash.addColorStop(0.35, '#7dd3fc');
            biteFlash.addColorStop(0.72, 'rgba(2, 132, 199, 0.55)');
            biteFlash.addColorStop(1, 'rgba(2, 132, 199, 0)');
            ctx.fillStyle = biteFlash;
            ctx.beginPath();
            ctx.arc(se.x, se.y, span * (0.85 + impT * 0.55), 0, Math.PI * 2);
            ctx.fill();

            // เกล็ดคริสตัลน้ำแข็ง 14 ชิ้นแตกกระจายรอบทิศ
            for (let s = 0; s < 14; s++) {
              const ang = (Math.PI * 2 * s) / 14 + se.seed;
              const dist = span * (0.38 + (s % 3) * 0.34) * impT;
              const sx = se.x + Math.cos(ang) * dist * 1.25;
              const sy = se.y + Math.sin(ang) * dist * 1.15;
              const sz = (5 + (s % 3) * 2.4) * impFade;
              ctx.globalAlpha = impFade * 0.95;
              ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#38bdf8';
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(ang + impT * 3);
              ctx.beginPath();
              ctx.moveTo(0, -sz);
              ctx.lineTo(sz * 0.5, 0);
              ctx.lineTo(0, sz);
              ctx.lineTo(-sz * 0.5, 0);
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
            ctx.restore();
          }
        }
        break;
      }
      case 'tsuchigumo_stone_web_fangs': {
        // 🕷️🪨 ค่ายกลใยศิลาเขี้ยวอสูรสูบธรณี (ซึจิกุโมะ):
        // Act 1 (0.00-0.45): กางค่ายกลใยแมงมุมศิลา 8 แฉก + ผลึกศิลาตรึงร่าง
        // Act 2 (0.34-0.78): เขี้ยวแมงมุมอสูรยักษ์คู่งับขย้ำ + ระเบิดหินเจาะเกราะ
        // Act 3 (0.56-1.00): พลังธรณีสีทอง-มรกตไหลสูบย้อนกลับสู่ซึจิกุโมะ
        const webScale = Math.max(1.12, se.width / 82);
        const webR = span * 1.18 * webScale;
        const webDeploy = Math.min(1, progress / 0.24);
        const webFade = progress > 0.76 ? Math.max(0, 1 - (progress - 0.76) / 0.24) : 1;

        // 1) ค่ายกลใยศิลา 8 แฉก + หินผาตรึงจุดตัด
        if (webFade > 0.01) {
          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = webFade * 0.94;

          // ออร่าพื้นดินแตกร้าวสีน้ำตาลหิน-อำพันใต้ค่ายกล
          const groundGrad = ctx.createRadialGradient(se.x, se.y, 6, se.x, se.y, webR * webDeploy * 1.08);
          groundGrad.addColorStop(0, 'rgba(41, 37, 36, 0.72)');
          groundGrad.addColorStop(0.55, 'rgba(180, 83, 9, 0.34)');
          groundGrad.addColorStop(1, 'rgba(180, 83, 9, 0)');
          ctx.fillStyle = groundGrad;
          ctx.beginPath();
          ctx.ellipse(se.x, se.y + span * 0.12, webR * webDeploy * 1.12, webR * webDeploy * 0.88, 0, 0, Math.PI * 2);
          ctx.fill();

          // ซี่ใยศิลา 8 แฉก (8 Radial Spokes)
          const spokes = 8;
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 2.4;
          for (let i = 0; i < spokes; i++) {
            const ang = (Math.PI * 2 * i) / spokes + Math.PI / 8;
            const ex = se.x + Math.cos(ang) * webR * webDeploy;
            const ey = se.y + Math.sin(ang) * webR * 0.86 * webDeploy;
            ctx.beginPath();
            ctx.moveTo(se.x, se.y);
            ctx.lineTo(ex, ey);
            ctx.stroke();
          }

          // วงใยซ้อน 3 ชั้น (Concentric Stone-Silk Rings)
          const ringFracs = [0.34, 0.64, 0.94];
          for (let rIdx = 0; rIdx < ringFracs.length; rIdx++) {
            const rFrac = ringFracs[rIdx] * webDeploy;
            if (rFrac <= 0.05) continue;
            ctx.strokeStyle = rIdx === 2 ? '#f59e0b' : '#fef3c7';
            ctx.lineWidth = rIdx === 2 ? 3.0 : 1.9;
            ctx.beginPath();
            for (let i = 0; i <= spokes; i++) {
              const ang = (Math.PI * 2 * (i % spokes)) / spokes + Math.PI / 8;
              const rx = se.x + Math.cos(ang) * webR * rFrac;
              const ry = se.y + Math.sin(ang) * webR * 0.86 * rFrac;
              if (i === 0) ctx.moveTo(rx, ry);
              else ctx.lineTo(rx, ry);
            }
            ctx.closePath();
            ctx.stroke();
          }

          // แท่งศิลา-อำพันตรึงขอบค่ายกล 8 จุด (Petrified Stone Nodes)
          if (progress >= 0.14) {
            const stoneT = Math.min(1, (progress - 0.14) / 0.16);
            for (let i = 0; i < spokes; i++) {
              const ang = (Math.PI * 2 * i) / spokes + Math.PI / 8;
              const nx = se.x + Math.cos(ang) * webR * 0.94 * webDeploy;
              const ny = se.y + Math.sin(ang) * webR * 0.86 * 0.94 * webDeploy;
              const sz = 7.5 * stoneT;
              ctx.fillStyle = i % 2 === 0 ? '#78716c' : '#d97706';
              ctx.strokeStyle = '#fef3c7';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(nx, ny - sz * 1.35);
              ctx.lineTo(nx + sz * 0.85, ny);
              ctx.lineTo(nx, ny + sz * 0.9);
              ctx.lineTo(nx - sz * 0.85, ny);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // 2) เขี้ยวแมงมุมอสูรยักษ์คู่ (Colossal Curved Demon Spider Fangs — 0.34 -> 0.82)
        if (progress >= 0.34 && progress <= 0.86) {
          const biteP = (progress - 0.34) / 0.52;
          const snapT = Math.min(1, biteP / 0.26);
          const easeSnap = snapT * snapT * snapT;
          const fangFade = biteP > 0.62 ? Math.max(0, 1 - (biteP - 0.62) / 0.38) : 1;
          const fSpan = span * 1.15 * webScale;
          const openSpread = fSpan * 0.72 * (1 - easeSnap);

          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = fangFade * 0.98;

          // เขี้ยวแมงมุมโค้งเข้าหากันซ้าย-ขวา (Upper Curved Chelicerae Fangs) + เขี้ยวล่างรองรับ
          for (const side of [-1, 1]) {
            const baseX = se.x + side * (fSpan * 0.52 + openSpread * 0.55);
            const baseY = se.y - fSpan * 0.62 - openSpread * 0.28;
            const tipX = se.x + side * (8 + openSpread * 0.35);
            const tipY = se.y + fSpan * 0.26 - openSpread * 0.12;
            const ctrlOutX = se.x + side * (fSpan * 0.82 + openSpread * 0.35);
            const ctrlOutY = se.y - fSpan * 0.08;
            const ctrlInX = se.x + side * (fSpan * 0.38 + openSpread * 0.35);
            const ctrlInY = se.y - fSpan * 0.16;

            const fangGrad = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
            fangGrad.addColorStop(0, '#292524');
            fangGrad.addColorStop(0.5, '#b45309');
            fangGrad.addColorStop(0.85, '#f59e0b');
            fangGrad.addColorStop(1, '#fffbeb');

            ctx.fillStyle = fangGrad;
            ctx.strokeStyle = '#fef3c7';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(baseX - side * 14, baseY);
            ctx.quadraticCurveTo(ctrlOutX, ctrlOutY, tipX, tipY);
            ctx.quadraticCurveTo(ctrlInX, ctrlInY, baseX + side * 12, baseY + 14);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // เขี้ยวคู่ล่างงับสวนขึ้น (Lower Pincer Fangs)
            const lbX = se.x + side * (fSpan * 0.42 + openSpread * 0.4);
            const lbY = se.y + fSpan * 0.62 + openSpread * 0.22;
            const ltX = se.x + side * (12 + openSpread * 0.3);
            const ltY = se.y - fSpan * 0.06 + openSpread * 0.12;
            ctx.fillStyle = '#44403c';
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(lbX - side * 9, lbY);
            ctx.quadraticCurveTo(se.x + side * fSpan * 0.6, se.y + fSpan * 0.22, ltX, ltY);
            ctx.quadraticCurveTo(se.x + side * fSpan * 0.28, se.y + fSpan * 0.26, lbX + side * 9, lbY - 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();

          // แรงปะทะหินแตก + คลื่นเจาะเกราะสีส้มอำพันตอนเขี้ยวงับประสาน (biteP >= 0.24)
          if (biteP >= 0.24) {
            const impT = Math.min(1, (biteP - 0.24) / 0.76);
            const impFade = Math.max(0, 1 - impT);
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = impFade * 0.95;

            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 4.5 * impFade;
            ctx.beginPath();
            ctx.arc(se.x, se.y, span * (0.35 + impT * 1.25), 0, Math.PI * 2);
            ctx.stroke();

            const flashGrad = ctx.createRadialGradient(se.x, se.y, 4, se.x, se.y, span * (0.75 + impT * 0.45));
            flashGrad.addColorStop(0, '#ffffff');
            flashGrad.addColorStop(0.35, '#fbbf24');
            flashGrad.addColorStop(0.75, 'rgba(234, 88, 12, 0.5)');
            flashGrad.addColorStop(1, 'rgba(234, 88, 12, 0)');
            ctx.fillStyle = flashGrad;
            ctx.beginPath();
            ctx.arc(se.x, se.y, span * (0.75 + impT * 0.45), 0, Math.PI * 2);
            ctx.fill();

            // เศษศิลาและสะเก็ดอำพัน 12 ชิ้นแตกกระจาย
            for (let s = 0; s < 12; s++) {
              const ang = (Math.PI * 2 * s) / 12 + se.seed;
              const dist = span * (0.32 + (s % 3) * 0.36) * impT;
              const sx = se.x + Math.cos(ang) * dist * 1.2;
              const sy = se.y + Math.sin(ang) * dist * 1.1;
              const sz = (5 + (s % 3) * 2.5) * impFade;
              ctx.fillStyle = s % 3 === 0 ? '#fef3c7' : s % 3 === 1 ? '#f59e0b' : '#a8a29e';
              ctx.save();
              ctx.translate(sx, sy);
              ctx.rotate(ang + impT * 4);
              ctx.fillRect(-sz * 0.6, -sz * 0.45, sz * 1.2, sz * 0.9);
              ctx.restore();
            }
            ctx.restore();
          }
        }

        // 3) สูบธรณี — ลูกแก้วและสายใยพลังงานธรณีไหลย้อนกลับหาซึจิกุโมะ (0.56 -> 1.00)
        if (progress >= 0.56) {
          const drainT = (progress - 0.56) / 0.44;
          const drainFade = Math.sin(drainT * Math.PI);
          const pullDir = -se.dirX; // ไหลย้อนกลับฝั่งผู้ร่าย
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = drainFade * 0.92;

          for (let d = 0; d < 6; d++) {
            const laneOffset = (d - 2.5) * 18;
            const travel = span * (0.2 + drainT * 2.15 + (d % 3) * 0.18);
            const ox = se.x + pullDir * travel;
            const oy = se.y + laneOffset * (1 - drainT * 0.65) + Math.sin(drainT * 8 + d) * 10;

            // เส้นสายพลังงานสูบธรณี
            ctx.strokeStyle = d % 2 === 0 ? '#fbbf24' : '#34d399';
            ctx.lineWidth = 2.6 * drainFade;
            ctx.beginPath();
            ctx.moveTo(se.x + pullDir * Math.max(0, travel - 46), oy + 4);
            ctx.lineTo(ox, oy);
            ctx.stroke();

            // ลูกแก้วพลังชีวิตธรณี
            ctx.fillStyle = d % 2 === 0 ? '#fef3c7' : '#6ee7b7';
            ctx.beginPath();
            ctx.arc(ox, oy, 4.8 * drainFade, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        break;
      }
      case 'ziz_spiral_cyclone': {
        // 🌪️🦅 เกลียวพายุหมุนค่อยๆ ไต่ระดับขึ้นฟ้า 3 ระลอก (ซิซ: กางปีกสกัดมหาวายุ)
        const footY = se.y + se.height * 0.44;
        const maxH = Math.max(165, se.height * 2.15);
        const rise = Math.min(1, progress / 0.68);
        const curH = maxH * rise;
        const fade = progress > 0.78 ? Math.max(0, 1 - (progress - 0.78) / 0.22) : Math.min(1, progress / 0.1);
        const baseR = Math.max(18, span * 0.3);
        const topR = Math.max(66, span * 1.15);
        const spin = progress * Math.PI * 10 + se.seed;
        const pulse3 = 1 + 0.18 * Math.pow(Math.abs(Math.sin(progress * Math.PI * 3)), 1.6);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1) ฐานวงพายุหมุนที่พื้นใต้เป้าหมาย
        ctx.globalAlpha = fade * 0.85;
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.ellipse(se.x, footY, baseR * 1.65 * pulse3, baseR * 0.52 * pulse3, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 2) ลำกรวยพายุโปร่งแสงสีเขียวมิ้นต์-ฟ้าอ่อน
        const coneGrad = ctx.createLinearGradient(se.x, footY, se.x, footY - curH);
        coneGrad.addColorStop(0, 'rgba(13, 148, 136, 0.34)');
        coneGrad.addColorStop(0.55, 'rgba(45, 212, 191, 0.24)');
        coneGrad.addColorStop(1, 'rgba(204, 251, 241, 0.05)');
        ctx.globalAlpha = fade * 0.85;
        ctx.fillStyle = coneGrad;
        ctx.beginPath();
        ctx.moveTo(se.x - baseR, footY);
        ctx.lineTo(se.x - (baseR + (topR - baseR) * rise) * pulse3, footY - curH);
        ctx.lineTo(se.x + (baseR + (topR - baseR) * rise) * pulse3, footY - curH);
        ctx.lineTo(se.x + baseR, footY);
        ctx.closePath();
        ctx.fill();

        // 3) วงแหวนลมเกลียว 7 ชั้นค่อยๆ ลอยหมุนไต่ขึ้นจากล่างขึ้นบน
        const ringCount = 7;
        for (let r = 0; r < ringCount; r++) {
          const frac = ((r / ringCount) + progress * 1.35) % 1;
          if (frac > rise) continue;
          const ry = footY - frac * maxH;
          const rx = (baseR + (topR - baseR) * frac) * pulse3;
          const wobbleX = Math.sin(spin * 0.6 + frac * 7) * (6 + frac * 10);
          ctx.globalAlpha = fade * (0.35 + (1 - frac) * 0.55);
          ctx.strokeStyle = r % 2 === 0 ? '#5eead4' : '#f0fdfa';
          ctx.lineWidth = 2.2 + (1 - frac) * 2.4;
          ctx.beginPath();
          ctx.ellipse(se.x + wobbleX, ry, rx, rx * 0.32, Math.sin(spin + r) * 0.12, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 4) เส้นเกลียวพายุคู่ 3 เส้น (Triple Helix Spirals) พันขึ้นไปตามความสูง
        const helixColors = ['#14b8a6', '#5eead4', '#ffffff'];
        const helixWidths = [4.2, 3.0, 2.0];
        const steps = 28;
        for (let h = 0; h < 3; h++) {
          const hOffset = (Math.PI * 2 * h) / 3;
          ctx.globalAlpha = fade * (h === 2 ? 0.96 : 0.84);
          ctx.strokeStyle = helixColors[h];
          ctx.lineWidth = helixWidths[h];
          ctx.lineCap = 'round';
          ctx.beginPath();
          for (let s = 0; s <= steps; s++) {
            const t = (s / steps) * rise;
            const py = footY - t * maxH;
            const rad = (baseR + (topR - baseR) * t) * pulse3;
            const theta = t * Math.PI * 6.5 - spin + hOffset;
            const px = se.x + Math.cos(theta) * rad;
            const pzOffset = Math.sin(theta) * rad * 0.24;
            if (s === 0) ctx.moveTo(px, py + pzOffset);
            else ctx.lineTo(px, py + pzOffset);
          }
          ctx.stroke();
        }

        // 5) ขนนกวายุและใบมีดลม 10 ชิ้นหมุนวนไต่ขึ้นตามเกลียวพายุ
        for (let f = 0; f < 10; f++) {
          const t = ((f / 10 + progress * 1.2) % 1) * rise;
          const rad = (baseR + (topR - baseR) * t) * 1.06 * pulse3;
          const theta = t * Math.PI * 7 - spin + f * 1.1;
          const fx = se.x + Math.cos(theta) * rad;
          const fy = footY - t * maxH + Math.sin(theta) * rad * 0.22;
          const fLen = 8 + (f % 3) * 3;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(theta + Math.PI * 0.5);
          ctx.globalAlpha = fade * 0.92;
          ctx.fillStyle = f % 2 === 0 ? '#ccfbf1' : '#2dd4bf';
          ctx.beginPath();
          ctx.ellipse(0, 0, fLen, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.restore();
        break;
      }
      case 'naga_serpent_deluge': {
        // 💧🐉 มหาสมุทรนาคราชกลืนมหาพิภพ (พญานาค): น้ำวนมหาสมุทร + ร่างลำน้ำพญานาคโค้งกระแทก 2 ระลอก
        const footY = se.y + se.height * 0.44;
        const fade = progress > 0.78 ? Math.max(0, 1 - (progress - 0.78) / 0.22) : Math.min(1, progress / 0.1);
        const vortexR = Math.max(58, span * 1.15);
        const spin = progress * Math.PI * 7 + se.seed;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1) น้ำวนมหาสมุทรหมุนดูดใต้เท้าเป้าหมาย
        for (let r = 0; r < 4; r++) {
          const rf = 0.35 + r * 0.22;
          ctx.globalAlpha = fade * (0.85 - r * 0.14);
          ctx.strokeStyle = r % 2 === 0 ? '#0ea5e9' : '#5eead4';
          ctx.lineWidth = 4 - r * 0.6;
          ctx.beginPath();
          ctx.ellipse(se.x, footY, vortexR * rf, vortexR * rf * 0.34, 0, spin + r, spin + r + Math.PI * 1.65);
          ctx.stroke();
        }

        // 2) ลำน้ำเงาร่างพญานาคเรืองแสงเลื้อยโค้งทะยานขึ้นแล้วฟาดลงกลางน้ำวน
        const serpentReach = Math.min(1, progress / 0.55);
        const segs = 22;
        ctx.globalAlpha = fade * 0.94;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 14 * (1 - progress * 0.25);
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const t = (i / segs) * serpentReach;
          const sx = se.x - se.dirX * vortexR * 0.95 * (1 - t) + Math.sin(t * Math.PI * 2.6 - spin * 0.6) * 26;
          const sy = footY - Math.sin(t * Math.PI) * (span * 1.65) - t * 18;
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();

        // แกนในสีขาวมรกตกลางลำตัวพญานาค
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 5;
        ctx.stroke();

        // 3) น้ำพุกีย์เซอร์และหยดน้ำ 12 จุดพุ่งกระจายตอนกลืนมหาพิภพ (progress >= 0.36)
        if (progress >= 0.36) {
          const surgeT = (progress - 0.36) / 0.64;
          const surgeFade = Math.max(0, 1 - surgeT);
          const geyserH = span * 1.75 * Math.sin(Math.min(1, surgeT * 1.5) * Math.PI);
          const gGrad = ctx.createLinearGradient(se.x, footY, se.x, footY - geyserH);
          gGrad.addColorStop(0, 'rgba(14, 165, 233, 0.78)');
          gGrad.addColorStop(0.6, 'rgba(94, 234, 212, 0.52)');
          gGrad.addColorStop(1, 'rgba(224, 242, 254, 0)');
          ctx.globalAlpha = surgeFade * 0.92;
          ctx.fillStyle = gGrad;
          ctx.beginPath();
          ctx.moveTo(se.x - vortexR * 0.42, footY);
          ctx.lineTo(se.x - vortexR * 0.72, footY - geyserH);
          ctx.lineTo(se.x + vortexR * 0.72, footY - geyserH);
          ctx.lineTo(se.x + vortexR * 0.42, footY);
          ctx.closePath();
          ctx.fill();

          for (let d = 0; d < 12; d++) {
            const ang = -Math.PI * 0.15 - (d / 11) * Math.PI * 0.7;
            const dist = span * (0.45 + surgeT * 1.35 + (d % 3) * 0.2);
            const dx = se.x + Math.cos(ang) * dist * 0.95;
            const dy = footY + Math.sin(ang) * dist * 1.25;
            ctx.fillStyle = d % 2 === 0 ? '#bae6fd' : '#2dd4bf';
            ctx.beginPath();
            ctx.arc(dx, dy, 4.2 * surgeFade, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
        break;
      }
      case 'erawan_thunder_stomp': {
        // ⚡🐘 อัสนีบาตคชสารสะท้านปฐพี (เอราวัณ): รอยแยกปฐพีสีทอง + สายฟ้าสามเศียรฟาด 3 ระลอก
        const footY = se.y + se.height * 0.44;
        const fade = progress > 0.82 ? Math.max(0, 1 - (progress - 0.82) / 0.18) : 1;
        const ringR = Math.max(55, span * 1.15);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1) รอยแยกปฐพีและวงคลื่นสั่นสะเทือนสีทองที่พื้น
        ctx.globalAlpha = fade * 0.88;
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(se.x, footY, ringR * Math.min(1, progress * 2.2), ringR * 0.36 * Math.min(1, progress * 2.2), 0, 0, Math.PI * 2);
        ctx.stroke();

        // 2) สายฟ้าสามเศียรสีทอง-ขาว 3 เส้นฟาดต่อเนื่อง (0.10, 0.36, 0.62)
        const boltStarts = [0.1, 0.36, 0.62];
        const boltOffsets = [-34, 34, 0];
        for (let b = 0; b < 3; b++) {
          const bt = (progress - boltStarts[b]) / 0.36;
          if (bt < 0 || bt > 1) continue;
          const bFade = Math.sin(bt * Math.PI);
          const bx = se.x + boltOffsets[b];
          const topY = Math.max(0, se.y - span * 2.6);

          ctx.globalAlpha = bFade * 0.96;
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = (b === 2 ? 11 : 8) * bFade;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(bx + (b - 1) * 14, topY);
          const zigSteps = 7;
          for (let z = 1; z <= zigSteps; z++) {
            const zf = z / zigSteps;
            const zx = bx + (z < zigSteps ? Math.sin(z * 3.7 + b * 2.1 + se.seed) * 18 : 0);
            const zy = topY + (footY - topY) * zf;
            ctx.lineTo(zx, zy);
          }
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = (b === 2 ? 4.5 : 3.2) * bFade;
          ctx.stroke();

          // วงระเบิดสายฟ้าที่พื้นตอนฟ้าผ่าลง
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 3.5 * bFade;
          ctx.beginPath();
          ctx.ellipse(bx, footY, (24 + bt * 68), (9 + bt * 24), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        break;
      }
      case 'tarasque_thorn_quake': {
        // 🌿🛡️ พฤกษากระดองหนามสยบปฐพี (ทาแร็สก์): แผงหนามพฤกษา-ศิลาพุ่งเสย 7 แฉก + ใบไม้ฟื้นฟู
        const footY = se.y + se.height * 0.44;
        const rise = Math.min(1, progress / 0.34);
        const fade = progress > 0.74 ? Math.max(0, 1 - (progress - 0.74) / 0.26) : 1;

        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = fade * 0.96;

        // 1) พื้นดินแตกร้าวสีเขียวมรกต-น้ำตาล
        const gGrad = ctx.createRadialGradient(se.x, footY, 4, se.x, footY, span * 1.15);
        gGrad.addColorStop(0, 'rgba(22, 163, 74, 0.55)');
        gGrad.addColorStop(0.65, 'rgba(120, 53, 15, 0.35)');
        gGrad.addColorStop(1, 'rgba(22, 163, 74, 0)');
        ctx.fillStyle = gGrad;
        ctx.beginPath();
        ctx.ellipse(se.x, footY, span * 1.2 * rise, span * 0.42 * rise, 0, 0, Math.PI * 2);
        ctx.fill();

        // 2) แผงหนามพฤกษากระดอง 7 แท่งพุ่งเสยขึ้นจากพื้น
        const spikes = [-0.88, -0.58, -0.28, 0, 0.28, 0.58, 0.88];
        for (let i = 0; i < spikes.length; i++) {
          const sx = se.x + spikes[i] * span * 0.92;
          const hMult = 1 - Math.abs(spikes[i]) * 0.42;
          const spikeH = span * 1.38 * hMult * rise;
          const halfW = (10 + (i % 2) * 3.5);
          const tilt = spikes[i] * 24;

          const sGrad = ctx.createLinearGradient(sx, footY, sx + tilt, footY - spikeH);
          sGrad.addColorStop(0, '#3f6212');
          sGrad.addColorStop(0.55, '#16a34a');
          sGrad.addColorStop(1, '#bbf7d0');
          ctx.fillStyle = sGrad;
          ctx.strokeStyle = '#dcfce7';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(sx - halfW, footY + 4);
          ctx.lineTo(sx + tilt, footY - spikeH);
          ctx.lineTo(sx + halfW, footY + 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        // 3) ใบไม้และละอองแสงฟื้นฟูปลิวกระจาย
        ctx.globalCompositeOperation = 'lighter';
        for (let p = 0; p < 10; p++) {
          const ang = (Math.PI * 2 * p) / 10 + se.seed;
          const dist = span * (0.28 + progress * 1.15);
          const px = se.x + Math.cos(ang) * dist;
          const py = se.y - progress * 48 + Math.sin(ang) * dist * 0.65;
          ctx.globalAlpha = fade * 0.9;
          ctx.fillStyle = p % 2 === 0 ? '#4ade80' : '#fef08a';
          ctx.beginPath();
          ctx.ellipse(px, py, 6, 3, ang + progress * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'karkinos_venom_pincer': {
        // ☠️🦀 ก้ามยักษ์ตัดพิภพปล่อยไอพิษ (คาร์คิโนส): ก้ามปูยักษ์คู่หนีบตัดเป็นกากบาท + หมอกพิษระเบิด
        const pSpan = span * 1.18;
        const snapT = Math.min(1, progress / 0.32);
        const easeSnap = snapT * snapT * snapT;
        const pincerFade = progress > 0.64 ? Math.max(0, 1 - (progress - 0.64) / 0.36) : 1;
        const openGap = pSpan * 0.78 * (1 - easeSnap);

        // 1) ก้ามปูยักษ์คู่สีม่วง-แดงเข้มหนีบตัดเข้าหากัน
        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = pincerFade * 0.96;
        for (const side of [-1, 1]) {
          const cx = se.x + side * (openGap + 6);
          const cy = se.y;
          const pGrad = ctx.createLinearGradient(cx + side * pSpan * 0.85, cy, cx, cy);
          pGrad.addColorStop(0, '#581c87');
          pGrad.addColorStop(0.55, '#a855f7');
          pGrad.addColorStop(1, '#f0abfc');
          ctx.fillStyle = pGrad;
          ctx.strokeStyle = '#fae8ff';
          ctx.lineWidth = 2.4;

          // ขาก้ามบนโค้งงอ
          ctx.beginPath();
          ctx.moveTo(cx + side * pSpan * 0.82, cy - 8);
          ctx.quadraticCurveTo(cx + side * pSpan * 0.42, cy - pSpan * 0.72, cx - side * 8, cy - 6);
          ctx.quadraticCurveTo(cx + side * pSpan * 0.32, cy - pSpan * 0.22, cx + side * pSpan * 0.76, cy + 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // ขาก้ามล่างโค้งรับ
          ctx.beginPath();
          ctx.moveTo(cx + side * pSpan * 0.82, cy + 8);
          ctx.quadraticCurveTo(cx + side * pSpan * 0.42, cy + pSpan * 0.72, cx - side * 8, cy + 6);
          ctx.quadraticCurveTo(cx + side * pSpan * 0.32, cy + pSpan * 0.22, cx + side * pSpan * 0.76, cy - 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();

        // 2) รอยเฉือนกากบาท + ระเบิดหมอกพิษและฟองกรดเมื่อก้ามหนีบชนกัน (progress >= 0.3)
        if (progress >= 0.3) {
          const toxT = (progress - 0.3) / 0.7;
          const toxFade = Math.max(0, 1 - toxT);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';

          // รอยเฉือนตัดพิภพ X
          ctx.globalAlpha = toxFade * 0.96;
          ctx.strokeStyle = '#e879f9';
          ctx.lineWidth = 6 * toxFade;
          ctx.lineCap = 'round';
          for (const dir of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(se.x - pSpan * 0.75, se.y - dir * pSpan * 0.65);
            ctx.lineTo(se.x + pSpan * 0.75, se.y + dir * pSpan * 0.65);
            ctx.stroke();
          }

          // กลุ่มหมอกพิษม่วง-เขียวเรืองแสง 8 ก้อน
          for (let m = 0; m < 8; m++) {
            const ang = (Math.PI * 2 * m) / 8 + se.seed;
            const dist = pSpan * (0.25 + toxT * 0.95);
            const mx = se.x + Math.cos(ang) * dist;
            const my = se.y + Math.sin(ang) * dist * 0.78 - toxT * 18;
            const mr = (22 + (m % 3) * 10) * (0.6 + toxT * 0.6);
            const mGrad = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
            mGrad.addColorStop(0, m % 2 === 0 ? 'rgba(192, 132, 252, 0.72)' : 'rgba(132, 204, 22, 0.68)');
            mGrad.addColorStop(1, 'rgba(88, 28, 135, 0)');
            ctx.globalAlpha = toxFade * 0.88;
            ctx.fillStyle = mGrad;
            ctx.beginPath();
            ctx.arc(mx, my, mr, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        break;
      }
      case 'ammut_soul_judgement': {
        // 🌑🐊 พิพากษากลืนวิญญาณใต้พิภพ (อัมมิต): ตาชั่งแห่งความตาย -> กรามอสูรงับกลืน -> สูบดวงวิญญาณ
        const fade = progress > 0.78 ? Math.max(0, 1 - (progress - 0.78) / 0.22) : Math.min(1, progress / 0.12);
        const jSpan = span * 1.12;

        // 1) เงาตาชั่งพิพากษาสีทอง-ม่วงเหนือเป้าหมาย (0.00 -> 0.55)
        if (progress <= 0.6) {
          const scFade = progress > 0.42 ? Math.max(0, 1 - (progress - 0.42) / 0.18) : Math.min(1, progress / 0.16);
          const scY = se.y - span * 0.92;
          const tilt = Math.sin(progress * 10) * 0.18;
          ctx.save();
          ctx.translate(se.x, scY);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = scFade * 0.94;
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3;
          // เสาตาชั่ง + คานตาชั่งเอียงพิพากษา
          ctx.beginPath();
          ctx.moveTo(0, -18);
          ctx.lineTo(0, 16);
          ctx.moveTo(-42, -6 - tilt * 24);
          ctx.lineTo(42, -6 + tilt * 24);
          ctx.stroke();
          // ถาดตาชั่งซ้าย-ขวา
          for (const side of [-1, 1]) {
            const px = side * 40;
            const py = -6 + side * tilt * 24 + 18;
            ctx.beginPath();
            ctx.arc(px, py, 10, 0, Math.PI);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 2) กรามอสูรจระเข้-สิงโตใต้พิภพงับกลืน (0.24 -> 0.78)
        if (progress >= 0.24 && progress <= 0.82) {
          const bp = (progress - 0.24) / 0.58;
          const snap = Math.min(1, bp / 0.3);
          const easeSnap = snap * snap * snap;
          const bFade = bp > 0.65 ? Math.max(0, 1 - (bp - 0.65) / 0.35) : 1;
          const openY = jSpan * 0.82 * (1 - easeSnap) + 2;

          ctx.save();
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = bFade * 0.96;
          for (const sign of [-1, 1]) {
            const gumY = se.y + sign * (openY + 14);
            ctx.strokeStyle = '#a855f7';
            ctx.lineWidth = 5.5;
            ctx.beginPath();
            ctx.moveTo(se.x - jSpan * 0.85, gumY);
            ctx.quadraticCurveTo(se.x, gumY - sign * 12, se.x + jSpan * 0.85, gumY);
            ctx.stroke();

            for (let t = -2; t <= 2; t++) {
              const fx = se.x + t * jSpan * 0.34;
              const fLen = (t === -1 || t === 1 ? 36 : 24) * (1 - bp * 0.1);
              ctx.fillStyle = t % 2 === 0 ? '#581c87' : '#f43f5e';
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(fx - 9, gumY);
              ctx.lineTo(fx, gumY - sign * fLen);
              ctx.lineTo(fx + 9, gumY);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // 3) ดวงวิญญาณสีฟ้า-ม่วงถูกสูบย้อนกลับหาอัมมิต (0.48 -> 1.00)
        if (progress >= 0.48) {
          const st = (progress - 0.48) / 0.52;
          const pullDir = -se.dirX;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (let w = 0; w < 6; w++) {
            const tr = span * (0.25 + st * 2.1 + (w % 3) * 0.18);
            const wx = se.x + pullDir * tr;
            const wy = se.y + (w - 2.5) * 16 * (1 - st * 0.6) + Math.sin(st * 9 + w) * 9;
            ctx.globalAlpha = fade * 0.92;
            ctx.fillStyle = w % 2 === 0 ? '#c084fc' : '#f43f5e';
            ctx.beginPath();
            ctx.arc(wx, wy, 5.5 * (1 - st * 0.35), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        break;
      }
      case 'nemean_solar_roar': {
        // ✨🦁 คำรามก้องแสงสุริยะศักดิ์สิทธิ์ (สิงโตเนเมีย): แผงคอสุริยัน + คลื่นเสียงคำราม 3 ระลอก
        const fade = progress > 0.8 ? Math.max(0, 1 - (progress - 0.8) / 0.2) : 1;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1) รัศมีสุริยะศักดิ์สิทธิ์ 12 แฉกรอบเป้าหมาย
        const sunGrad = ctx.createRadialGradient(se.x, se.y, 6, se.x, se.y, span * 1.35);
        sunGrad.addColorStop(0, '#ffffff');
        sunGrad.addColorStop(0.35, 'rgba(254, 240, 138, 0.78)');
        sunGrad.addColorStop(0.75, 'rgba(245, 158, 11, 0.38)');
        sunGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.globalAlpha = fade * 0.9;
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(se.x, se.y, span * 1.35, 0, Math.PI * 2);
        ctx.fill();

        for (let r = 0; r < 12; r++) {
          const ang = (Math.PI * 2 * r) / 12 + progress * 1.4;
          const len = span * (0.85 + (r % 2) * 0.45) * Math.min(1, progress * 2.4);
          ctx.globalAlpha = fade * 0.72;
          ctx.strokeStyle = r % 2 === 0 ? '#fef9c3' : '#f59e0b';
          ctx.lineWidth = r % 2 === 0 ? 3.5 : 2;
          ctx.beginPath();
          ctx.moveTo(se.x + Math.cos(ang) * 14, se.y + Math.sin(ang) * 14);
          ctx.lineTo(se.x + Math.cos(ang) * len, se.y + Math.sin(ang) * len);
          ctx.stroke();
        }

        // 2) คลื่นเสียงคำรามสุริยะ 3 ระลอกซ้อน (0.08, 0.36, 0.64)
        const waveStarts = [0.08, 0.36, 0.64];
        for (let w = 0; w < 3; w++) {
          const wt = (progress - waveStarts[w]) / 0.42;
          if (wt < 0 || wt > 1) continue;
          const wFade = Math.sin(wt * Math.PI);
          const rad = span * (0.28 + wt * 1.48);
          ctx.globalAlpha = wFade * 0.96;
          ctx.strokeStyle = w === 2 ? '#ffffff' : '#fbbf24';
          ctx.lineWidth = (7 - w) * wFade;
          ctx.beginPath();
          ctx.arc(se.x, se.y, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        break;
      }
      case 'baku_nightmare_vortex': {
        // 🔮🌙 มิติมายากลืนฝันร้ายคืนชีพ (บาคุ): ดวงจันทร์เสี้ยว + หลุมมิติหมุนกลืนฝันร้าย + ละอองดาวฟื้นฟู
        const fade = progress > 0.78 ? Math.max(0, 1 - (progress - 0.78) / 0.22) : Math.min(1, progress / 0.14);
        const vR = span * 1.22;
        const spin = progress * Math.PI * 7 + se.seed;

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1) หลุมมิติฝันร้ายหมุนวน 5 ชั้น
        const bgGrad = ctx.createRadialGradient(se.x, se.y, 4, se.x, se.y, vR);
        bgGrad.addColorStop(0, 'rgba(30, 27, 75, 0.92)');
        bgGrad.addColorStop(0.5, 'rgba(126, 34, 206, 0.58)');
        bgGrad.addColorStop(1, 'rgba(192, 132, 252, 0)');
        ctx.globalAlpha = fade * 0.92;
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.arc(se.x, se.y, vR * Math.min(1, progress * 2.5), 0, Math.PI * 2);
        ctx.fill();

        for (let a = 0; a < 5; a++) {
          const af = 0.3 + a * 0.17;
          ctx.globalAlpha = fade * (0.9 - a * 0.12);
          ctx.strokeStyle = a % 2 === 0 ? '#c084fc' : '#f5d0fe';
          ctx.lineWidth = 3.5 - a * 0.4;
          ctx.beginPath();
          ctx.arc(se.x, se.y, vR * af, spin + a * 1.2, spin + a * 1.2 + Math.PI * 1.25);
          ctx.stroke();
        }

        // 2) ดวงจันทร์เสี้ยวมายาเรืองแสงลอยเหนือหลุมมิติ
        const moonY = se.y - span * 0.9;
        ctx.globalAlpha = fade * 0.95;
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(se.x, moonY, 18, 0.35, Math.PI * 1.75);
        ctx.arc(se.x + 7, moonY - 3, 14, Math.PI * 1.75, 0.35, true);
        ctx.closePath();
        ctx.fill();

        // 3) ละอองดาวฝันดีไหลย้อนกลับหาบาคุ (0.50 -> 1.00)
        if (progress >= 0.5) {
          const dt = (progress - 0.5) / 0.5;
          const pullDir = -se.dirX;
          for (let s = 0; s < 8; s++) {
            const tr = span * (0.2 + dt * 2.0 + (s % 3) * 0.16);
            const sx = se.x + pullDir * tr;
            const sy = se.y + (s - 3.5) * 14 * (1 - dt * 0.6) + Math.sin(dt * 10 + s) * 8;
            ctx.fillStyle = s % 2 === 0 ? '#f5d0fe' : '#67e8f9';
            ctx.beginPath();
            ctx.arc(sx, sy, 4 * fade, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
        break;
      }
      case 'gullinbursti_golden_aegis': {
        // ⚙️🐗 ปราการขนทองอมตะ (กูลลินเบิร์สตี): รัศมีขนทองคำ + โดมเกราะหกเหลี่ยมแอสการ์ด
        const fade = progress > 0.78 ? Math.max(0, 1 - (progress - 0.78) / 0.22) : Math.min(1, progress / 0.15);
        const domeR = Math.max(66, span * 1.28);
        const deploy = Math.min(1, progress / 0.28);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // 1) รัศมีขนโลหะทองคำ 16 แฉกส่องสว่างออกจากตัวกูลลินเบิร์สตี
        for (let b = 0; b < 16; b++) {
          const ang = (Math.PI * 2 * b) / 16 + progress * 0.8;
          const len = domeR * (0.78 + (b % 2) * 0.32) * deploy;
          ctx.globalAlpha = fade * 0.72;
          ctx.strokeStyle = b % 2 === 0 ? '#fde047' : '#f59e0b';
          ctx.lineWidth = b % 2 === 0 ? 3.2 : 1.8;
          ctx.beginPath();
          ctx.moveTo(se.x + Math.cos(ang) * 16, se.y + Math.sin(ang) * 16);
          ctx.lineTo(se.x + Math.cos(ang) * len, se.y + Math.sin(ang) * len);
          ctx.stroke();
        }

        // 2) โดมเกราะหกเหลี่ยมสีทองอมตะ 2 ชั้นหมุนสวนทางกัน
        const dGrad = ctx.createRadialGradient(se.x, se.y, 12, se.x, se.y, domeR * deploy);
        dGrad.addColorStop(0, 'rgba(254, 249, 195, 0.25)');
        dGrad.addColorStop(0.7, 'rgba(245, 158, 11, 0.32)');
        dGrad.addColorStop(1, 'rgba(251, 191, 36, 0.65)');
        ctx.globalAlpha = fade * 0.9;
        ctx.fillStyle = dGrad;
        ctx.beginPath();
        ctx.arc(se.x, se.y, domeR * deploy, 0, Math.PI * 2);
        ctx.fill();

        for (let layer = 0; layer < 2; layer++) {
          const rot = progress * (layer === 0 ? 1.8 : -1.4);
          const r = domeR * (layer === 0 ? 1.0 : 0.74) * deploy;
          ctx.globalAlpha = fade * (layer === 0 ? 0.96 : 0.78);
          ctx.strokeStyle = layer === 0 ? '#fef08a' : '#f59e0b';
          ctx.lineWidth = layer === 0 ? 3.5 : 2.2;
          ctx.beginPath();
          for (let i = 0; i <= 6; i++) {
            const a = (Math.PI * 2 * (i % 6)) / 6 + rot;
            const px = se.x + Math.cos(a) * r;
            const py = se.y + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
        }
        ctx.restore();
        break;
      }
      case 'divine_healing_palm': {
        // ✋💚 หัตถ์เทวะฟื้นชีพ: ฝ่ามือแสงมรกต-ทองคำลอยประคองเหนือศีรษะ + โปรยเครื่องหมายกางเขนฟื้นฟู (+)
        const handY = se.y - span * 0.58 + Math.sin(progress * Math.PI) * 8;
        ctx.globalAlpha = envelope * 0.45;
        ctx.fillStyle = '#a5d6a7';
        ctx.beginPath();
        ctx.arc(se.x, handY, span * 0.42, 0, Math.PI * 2);
        ctx.fill();

        // ฝ่ามือแสงทอง-มรกต
        ctx.globalAlpha = envelope * 0.94;
        ctx.fillStyle = '#fff59d';
        ctx.strokeStyle = '#4caf50';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(se.x, handY + 4, span * 0.18, span * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        for (let f = -2; f <= 2; f++) {
          ctx.beginPath();
          ctx.roundRect(se.x + f * span * 0.08 - 3.5, handY - span * 0.24, 7, span * 0.22, 4);
          ctx.fill();
          ctx.stroke();
        }

        // เครื่องหมายกางเขนฟื้นฟู (+) ลอยโปรยลงมา 5 จุด
        ctx.fillStyle = '#69f0ae';
        for (let i = 0; i < 5; i++) {
          const px = se.x + (i - 2) * span * 0.26;
          const py = handY + span * 0.24 + ((progress * 1.4 + i * 0.18) % 1) * span * 0.65;
          ctx.globalAlpha = envelope * 0.9;
          ctx.fillRect(px - 2, py - 6, 4, 12);
          ctx.fillRect(px - 6, py - 2, 12, 4);
        }
        break;
      }
      case 'lotus_rebirth_bloom': {
        // 🪷✨ ปาฏิหาริย์แห่งชีวิต: ดอกบัวทิพย์ 8 กลีบผลิบานสีทอง-มรกต + วงแหวนชีวิตห่อหุ้ม
        const openR = span * (0.35 + Math.sin(progress * Math.PI * 0.85) * 0.52);
        ctx.save();
        ctx.translate(se.x, se.y + span * 0.12);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + progress * 0.6;
          ctx.save();
          ctx.rotate(a);
          ctx.globalAlpha = envelope * 0.88;
          ctx.fillStyle = i % 2 === 0 ? '#69f0ae' : '#ffe082';
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(openR * 0.55, 0, openR * 0.48, openR * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // วงแหวนโล่ชีวิตเรืองแสงรอบตัว
        ctx.globalAlpha = envelope * 0.85;
        ctx.strokeStyle = '#fff59d';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(se.x, se.y, span * (0.55 + progress * 0.45), 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case 'jade_elixir_rain': {
        // 🍶💧 โอสถประสานชีวิต: น้ำเต้าหยกเอียงโปรยสายฝนโอสถสีทอง-มิ้นต์ (HP) และหยดฟ้าใส (SP)
        const gx = se.x - span * 0.15;
        const gy = se.y - span * 0.58;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(0.55);
        ctx.globalAlpha = envelope * 0.94;
        ctx.fillStyle = '#26a69a';
        ctx.strokeStyle = '#ffe082';
        ctx.lineWidth = 2.4;
        // ตัวน้ำเต้าหยก 2 กระเปาะ
        ctx.beginPath();
        ctx.arc(0, 8, span * 0.19, 0, Math.PI * 2);
        ctx.arc(0, -10, span * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // สายฝนหยดโอสถ (เขียวมิ้นต์สลับฟ้า SP) 8 หยด
        for (let i = 0; i < 8; i++) {
          const dropP = (progress * 1.5 + i * 0.14) % 1;
          const dx = se.x + (i - 3.5) * span * 0.22;
          const dy = gy + span * 0.15 + dropP * span * 0.92;
          ctx.globalAlpha = envelope * (1 - dropP * 0.4);
          ctx.fillStyle = i % 2 === 0 ? '#69f0ae' : '#40c4ff';
          ctx.beginPath();
          ctx.ellipse(dx, dy, 3.5, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'warhorn_resonance_ring': {
        // 📯⚡ คลื่นปลุกเร้าจิตวิญญาณ: วงแหวนกังวานปลุกใจสีทอง-ฟ้าขยายรัศมีกว้าง + เปลวไฟฮึกเหิม
        for (let ring = 0; ring < 3; ring++) {
          const rp = Math.max(0, progress - ring * 0.16);
          if (rp <= 0) continue;
          ctx.globalAlpha = envelope * (0.9 - ring * 0.22);
          ctx.strokeStyle = ring === 1 ? '#40c4ff' : '#ffd54f';
          ctx.lineWidth = 4 - ring * 0.8;
          ctx.beginPath();
          ctx.ellipse(se.x, se.y + span * 0.22, span * (0.35 + rp * 1.15), span * (0.14 + rp * 0.36), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // แฉกดาวปลุกใจลอยพุ่งขึ้น
        ctx.fillStyle = '#ffab00';
        for (let i = 0; i < 5; i++) {
          const px = se.x + (i - 2) * span * 0.3;
          const py = se.y + span * 0.2 - progress * span * (0.65 + (i % 2) * 0.28);
          ctx.globalAlpha = envelope * 0.9;
          ctx.beginPath();
          ctx.moveTo(px, py - 9);
          ctx.lineTo(px + 5, py + 4);
          ctx.lineTo(px - 5, py + 4);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'blinding_sand_gust': {
        // 🏜️👁️ ทรายพรางตา: คลื่นพัดพายุทรายละเอียดเข้าตา + สัญลักษณ์ดวงตาพร่ามัว
        const spread = span * (0.55 + progress * 0.72);
        ctx.globalAlpha = envelope * 0.85;
        ctx.fillStyle = '#d7a86e';
        for (let i = 0; i < 10; i++) {
          const a = -0.75 + (i / 9) * 1.5;
          const dist = spread * (0.35 + ((i * 0.23 + progress) % 0.75));
          const sx = se.x + Math.cos(a) * dist * se.dirX * 0.7;
          const sy = se.y + Math.sin(a) * dist * 0.55;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.5 + (i % 3) * 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        // สัญลักษณ์ดวงตาพร่ามัวถูกขีดฆ่า
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = '#fff8e1';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(se.x, se.y - span * 0.12, span * 0.28, span * 0.15, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ff7043';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(se.x - span * 0.24, se.y - span * 0.3);
        ctx.lineTo(se.x + span * 0.24, se.y + span * 0.06);
        ctx.stroke();
        break;
      }
      case 'puppet_cut_strings': {
        // 🧵✂️ กลลวงตัดกำลัง: เส้นด้ายหุ่นเชิดสีม่วง-ทองตรึงร่าง + คมกรรไกรเงาตัดขาด
        const cutP = Math.min(1, progress * 1.8);
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = '#ce93d8';
        ctx.lineWidth = 2.2;
        for (let i = -2; i <= 2; i++) {
          const sx = se.x + i * span * 0.16;
          ctx.beginPath();
          ctx.moveTo(sx, se.y - span * 0.78);
          ctx.lineTo(sx, se.y - span * 0.06 - cutP * 8);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(sx + cutP * 6 * (i >= 0 ? 1 : -1), se.y + span * 0.08 + cutP * 10);
          ctx.lineTo(sx, se.y + span * 0.45);
          ctx.stroke();
        }
        // รอยกรรไกรเงาตัดขวางสีทอง-ม่วง
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(se.x - span * 0.58, se.y - 10 + cutP * 14);
        ctx.lineTo(se.x + span * 0.58, se.y + 10 - cutP * 14);
        ctx.stroke();
        break;
      }
      case 'kunai_kill_array': {
        // 🗡️🔮 ค่ายกลลวงสังหาร: วงเวทแปดเหลี่ยมสีม่วงดำ + มีดสั้นคุไนเงา 6 เล่มพุ่งปักเข้าจุดศูนย์กลาง
        const arrR = span * 0.88;
        ctx.globalAlpha = envelope * 0.86;
        ctx.strokeStyle = '#ab47bc';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + progress * 1.6;
          const px = se.x + Math.cos(a) * arrR;
          const py = se.y + Math.sin(a) * arrR * 0.52;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        // มีดสั้นคุไน 6 เล่มพุ่งเข้าจุดกลาง
        const d = arrR * (1.15 - Math.min(1, progress * 1.9) * 0.92);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const kx = se.x + Math.cos(a) * d;
          const ky = se.y + Math.sin(a) * d * 0.72;
          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(a + Math.PI);
          ctx.globalAlpha = envelope * 0.95;
          ctx.fillStyle = '#e0e0e0';
          ctx.strokeStyle = '#7e57c2';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(14, 0);
          ctx.lineTo(-4, 5);
          ctx.lineTo(-10, 0);
          ctx.lineTo(-4, -5);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        break;
      }
      case 'sake_gourd_pour': {
        // 🍶✨ ฝนสุรา: น้ำเต้าสุราโบราณสีอำพันเอียงเทสายสุราเรืองแสงสีทอง-ม่วงลงใส่ศัตรู
        const gx = se.x - span * 0.2 * se.dirX;
        const gy = se.y - span * 0.62;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(0.68 * se.dirX);
        ctx.globalAlpha = envelope * 0.95;
        ctx.fillStyle = '#d97706';
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 9, span * 0.2, 0, Math.PI * 2);
        ctx.arc(0, -10, span * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // สายหยดสุราอำพัน-ม่วง 7 หยด
        for (let i = 0; i < 7; i++) {
          const dp = (progress * 1.6 + i * 0.15) % 1;
          const dx = se.x + (i - 3) * span * 0.16;
          const dy = gy + span * 0.18 + dp * span * 0.85;
          ctx.globalAlpha = envelope * (1 - dp * 0.35);
          ctx.fillStyle = i % 2 === 0 ? '#ffb300' : '#ce93d8';
          ctx.beginPath();
          ctx.ellipse(dx, dy, 4, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'parry_crossed_blades': {
        // ⚔️✨ กระบวนท่าสวนกลับ: คมดาบคู่ไขว้สีเงิน-ฟ้าปัดป้อง + ประกายไฟสวนกลับ
        const len = span * (0.62 + Math.min(1, progress * 2) * 0.3);
        ctx.globalAlpha = envelope * 0.96;
        // ดาบซ้าย-ขวาไขว้กันเป็นกากบาท X
        for (const sign of [-1, 1]) {
          ctx.strokeStyle = '#90caf9';
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.72 * sign, se.y - len * 0.56);
          ctx.lineTo(se.x + len * 0.72 * sign, se.y + len * 0.56);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.68 * sign, se.y - len * 0.52);
          ctx.lineTo(se.x + len * 0.68 * sign, se.y + len * 0.52);
          ctx.stroke();
        }
        // ประกายไฟจุดปัดป้องตรงกลาง
        ctx.fillStyle = '#fff59d';
        ctx.beginPath();
        ctx.arc(se.x, se.y, 10 + Math.sin(progress * Math.PI * 3) * 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'ember_claw': {
        // 🔥 โจมตีปกติธาตุไฟ: รอยกรงเล็บเปลวไฟลากโค้ง + ประกายถ่านไฟลอยขึ้น
        const len = span * 0.62;
        ctx.globalAlpha = envelope * 0.95;
        for (let i = -1; i <= 1; i++) {
          const oy = i * 11;
          ctx.strokeStyle = i === 0 ? '#ffab00' : '#ff3d00';
          ctx.lineWidth = i === 0 ? 4.4 : 3;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.65 * se.dirX, se.y - len * 0.35 + oy);
          ctx.quadraticCurveTo(se.x, se.y + oy - 10, se.x + len * 0.65 * se.dirX, se.y + len * 0.35 + oy);
          ctx.stroke();
        }
        // ประกายไฟลอยกระจาย
        for (let k = 0; k < 5; k++) {
          const ang = (k / 5) * Math.PI * 2 + se.seed;
          const dist = 10 + progress * 30;
          ctx.fillStyle = k % 2 === 0 ? '#fff176' : '#ff6d00';
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(ang) * dist, se.y + Math.sin(ang) * dist - progress * 14, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'earth_dust_crack': {
        // 🪨 โจมตีปกติธาตุดิน: รอยแตกร้าวหิน + ก้อนกรวดและฝุ่นฟุ้งตอนกระแทก
        const groundY = se.y + se.height * 0.24;
        ctx.globalAlpha = envelope * 0.9;
        ctx.strokeStyle = '#8d6e63';
        ctx.lineWidth = 3.2;
        for (let i = -2; i <= 2; i++) {
          const spreadX = i * 14 * (0.4 + progress * 0.8);
          ctx.beginPath();
          ctx.moveTo(se.x, groundY);
          ctx.lineTo(se.x + spreadX * 0.55, groundY - 5);
          ctx.lineTo(se.x + spreadX, groundY + 6);
          ctx.stroke();
        }
        // ก้อนกรวดและฝุ่นฟุ้ง
        for (let k = 0; k < 5; k++) {
          const dx = (k - 2) * 14 * (0.5 + progress);
          const dy = -Math.sin(progress * Math.PI) * (18 + (k % 3) * 8);
          ctx.fillStyle = k % 2 === 0 ? '#bcaaa4' : '#d7ccc8';
          ctx.beginPath();
          ctx.arc(se.x + dx, groundY + dy, 3.6 - progress * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'volt_snap': {
        // ⚡ โจมตีปกติธาตุสายฟ้า: แฟลชฟ้าผ่าสั้นเฉียบคมที่เป้าหมาย
        const r = span * 0.58;
        ctx.globalAlpha = envelope * 0.96;
        for (let b = 0; b < 2; b++) {
          const sgn = b === 0 ? 1 : -1;
          ctx.strokeStyle = b === 0 ? '#fff59d' : '#40c4ff';
          ctx.lineWidth = b === 0 ? 3.8 : 2.4;
          ctx.beginPath();
          ctx.moveTo(se.x - r * 0.5 * sgn, se.y - r * 0.72);
          ctx.lineTo(se.x + r * 0.14 * sgn, se.y - r * 0.12);
          ctx.lineTo(se.x - r * 0.16 * sgn, se.y + r * 0.12);
          ctx.lineTo(se.x + r * 0.48 * sgn, se.y + r * 0.68);
          ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(se.x, se.y, 7 + Math.sin(progress * Math.PI) * 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'venom_drip': {
        // ☠️ โจมตีปกติธาตุพิษ: รอยกัดพิษสั้นๆ พร้อมหยดพิษเขียวหยดลง
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = '#76ff03';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(se.x - 18, se.y - 14);
        ctx.lineTo(se.x + 18, se.y + 10);
        ctx.stroke();

        for (let d = 0; d < 4; d++) {
          const dx = (d - 1.5) * 13;
          const dy = -6 + progress * (26 + d * 5);
          ctx.fillStyle = d % 2 === 0 ? '#69f0ae' : '#9c27b0';
          ctx.beginPath();
          ctx.ellipse(se.x + dx, se.y + dy, 3.2, 5.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'shadow_step_claw': {
        // 🌑 โจมตีปกติธาตุมืด: เงาติดตา + รอยข่วนสามรอยสีม่วงเข้ม
        ctx.globalAlpha = envelope * 0.45;
        ctx.fillStyle = '#311b92';
        ctx.beginPath();
        ctx.ellipse(se.x - 22 * se.dirX * (1 - progress * 0.5), se.y, 18, 28, 0, 0, Math.PI * 2);
        ctx.fill();

        const len = span * 0.62;
        ctx.globalAlpha = envelope * 0.95;
        for (let i = -1; i <= 1; i++) {
          const offset = i * 11;
          ctx.strokeStyle = i === 0 ? '#ce93d8' : '#7e57c2';
          ctx.lineWidth = i === 0 ? 4.2 : 2.8;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.6 * se.dirX, se.y - len * 0.4 + offset);
          ctx.lineTo(se.x + len * 0.6 * se.dirX, se.y + len * 0.4 + offset);
          ctx.stroke();
        }
        break;
      }
      case 'metal_xslash': {
        // ⚙️ โจมตีปกติธาตุโลหะ: ฟันเฉียงสองครั้งรูปกากบาท X สีเงิน + ประกายโลหะสีทอง
        const len = span * 0.6;
        ctx.globalAlpha = envelope * 0.95;
        for (const sgn of [-1, 1]) {
          ctx.strokeStyle = '#90a4ae';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.62 * sgn, se.y - len * 0.48);
          ctx.lineTo(se.x + len * 0.62 * sgn, se.y + len * 0.48);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.56 * sgn, se.y - len * 0.44);
          ctx.lineTo(se.x + len * 0.56 * sgn, se.y + len * 0.44);
          ctx.stroke();
        }
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2 + 0.4;
          const dist = 10 + progress * 24;
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(a) * dist, se.y + Math.sin(a) * dist, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'water_splash_pop': {
        // 💧 โจมตีปกติธาตุน้ำ: ละอองน้ำแตกกระจายรอบเป้าหมาย
        const r = 12 + progress * 28;
        ctx.globalAlpha = envelope * 0.85;
        ctx.strokeStyle = '#4fc3f7';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.stroke();

        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + se.seed;
          const dist = r * 1.1;
          ctx.fillStyle = k % 2 === 0 ? '#e1f5fe' : '#29b6f6';
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(a) * dist, se.y + Math.sin(a) * dist, 3.2 - progress * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'ice_crystal_shatter': {
        // ❄️ โจมตีปกติธาตุน้ำแข็ง: ผลึกน้ำแข็งแตกกระจายเป็นแฉก
        ctx.globalAlpha = envelope * 0.92;
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const dist = 10 + progress * 26;
          const sx = se.x + Math.cos(a) * dist;
          const sy = se.y + Math.sin(a) * dist;
          ctx.fillStyle = k % 2 === 0 ? '#e0f7fa' : '#4dd0e1';
          ctx.beginPath();
          ctx.moveTo(sx + Math.cos(a) * 7, sy + Math.sin(a) * 7);
          ctx.lineTo(sx - Math.sin(a) * 3, sy + Math.cos(a) * 3);
          ctx.lineTo(sx - Math.cos(a) * 5, sy - Math.sin(a) * 5);
          ctx.lineTo(sx + Math.sin(a) * 3, sy - Math.cos(a) * 3);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'shadow_eclipse_claw': {
        // 🌑🌙 เล็บเงา (dark_s): จันทร์เสี้ยวเงามืด + รอยข่วนเฉือนสีม่วงทมิฬ
        const r = span * 0.65;
        ctx.globalAlpha = envelope * 0.9;
        ctx.strokeStyle = '#512da8';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * 0.62, -Math.PI * 0.65, Math.PI * 0.65);
        ctx.stroke();

        ctx.strokeStyle = '#e1bee7';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * 0.62, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.stroke();

        // 2 เส้นเฉือนทแยงจากเงา
        for (let i = -1; i <= 1; i += 2) {
          ctx.strokeStyle = '#b388ff';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(se.x - r * 0.5 * se.dirX, se.y + i * 14);
          ctx.lineTo(se.x + r * 0.55 * se.dirX, se.y - i * 18);
          ctx.stroke();
        }
        break;
      }
      case 'solar_halo_burst': {
        // ✨☀️ ลำแสงศักดิ์สิทธิ์ (light_s): วงแหวนสุริยัน 8 แฉกระเบิดสว่างตรงจุดปะทะ
        const r = 16 + progress * 30;
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.stroke();

        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2 + progress * 0.8;
          ctx.strokeStyle = k % 2 === 0 ? '#ffffff' : '#ffca28';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(se.x + Math.cos(a) * (r * 0.55), se.y + Math.sin(a) * (r * 0.55));
          ctx.lineTo(se.x + Math.cos(a) * (r * 1.25), se.y + Math.sin(a) * (r * 1.25));
          ctx.stroke();
        }
        break;
      }
      case 'flame_armor': {
        // 🔥🛡️ เกราะเปลวอัคคี (fire_m2): โดมเกราะไฟสีส้ม-ทองห่อหุ้มตัวผู้ร่าย + ลิ้นไฟลุกโชนรอบวง
        const baseR = Math.max(30, span * 0.62);
        const r = baseR * (0.72 + Math.sin(Math.min(1, progress * 1.25) * Math.PI * 0.6) * 0.42);
        const grad = ctx.createRadialGradient(se.x, se.y, r * 0.2, se.x, se.y, r * 1.15);
        grad.addColorStop(0, 'rgba(255, 245, 157, 0.12)');
        grad.addColorStop(0.65, 'rgba(255, 109, 0, 0.34)');
        grad.addColorStop(1, 'rgba(255, 61, 0, 0)');

        ctx.globalAlpha = envelope * 0.92;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * 1.15, 0, Math.PI * 2);
        ctx.fill();

        // วงแหวนเกราะเพลิงชั้นนอก-ชั้นใน
        ctx.strokeStyle = se.color || '#ff3d00';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = se.coreColor || '#fff59d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * 0.84, 0, Math.PI * 2);
        ctx.stroke();

        // ลิ้นไฟ 8 แฉกลุกโชนหมุนรอบเกราะ
        const tongues = 8;
        for (let k = 0; k < tongues; k++) {
          const a = (k / tongues) * Math.PI * 2 + progress * 2.4;
          const bx = se.x + Math.cos(a) * r;
          const by = se.y + Math.sin(a) * r;
          const tipLen = 10 + Math.sin(progress * 14 + k * 1.9) * 5;
          const tx = se.x + Math.cos(a) * (r + tipLen);
          const ty = se.y + Math.sin(a) * (r + tipLen) - 4;
          const perpX = -Math.sin(a) * 5;
          const perpY = Math.cos(a) * 5;

          ctx.globalAlpha = envelope * 0.9;
          ctx.fillStyle = k % 2 === 0 ? '#ff9100' : '#ff3d00';
          ctx.beginPath();
          ctx.moveTo(bx - perpX, by - perpY);
          ctx.lineTo(tx, ty);
          ctx.lineTo(bx + perpX, by + perpY);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'water_veil': {
        // 💧✨ ม่านน้ำชำระล้าง (water_m2): โดมม่านน้ำใสเรืองแสง + คลื่นกระเพื่อม + ฟองละอองชำระล้างลอยขึ้นรอบตัวผู้ร่าย
        const baseR = Math.max(30, span * 0.64);
        const r = baseR * (0.76 + Math.sin(Math.min(1, progress * 1.2) * Math.PI * 0.6) * 0.34);
        const grad = ctx.createRadialGradient(se.x, se.y, r * 0.18, se.x, se.y, r * 1.12);
        grad.addColorStop(0, 'rgba(224, 247, 250, 0.14)');
        grad.addColorStop(0.68, 'rgba(79, 195, 247, 0.32)');
        grad.addColorStop(1, 'rgba(2, 136, 209, 0)');

        ctx.globalAlpha = envelope * 0.92;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * 1.12, 0, Math.PI * 2);
        ctx.fill();

        // วงม่านน้ำชั้นนอก-ชั้นใน
        ctx.strokeStyle = se.secondaryColor || '#4fc3f7';
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = se.coreColor || '#e0f7fa';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * 0.82, progress * Math.PI, progress * Math.PI + Math.PI * 1.45);
        ctx.stroke();

        // ฟองน้ำชำระล้างลอยขึ้นรอบตัว
        for (let b = 0; b < 7; b++) {
          const angle = (b / 7) * Math.PI * 2 + progress * 1.4;
          const bx = se.x + Math.cos(angle) * r * (0.45 + (b % 3) * 0.22);
          const by = se.y + Math.sin(angle) * r * 0.55 - progress * 24;
          const br = 3 + (b % 3) * 1.4;
          ctx.globalAlpha = envelope * 0.9;
          ctx.strokeStyle = '#e0f7fa';
          ctx.fillStyle = 'rgba(128, 222, 234, 0.45)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'ocean_cleanse': {
        // 🌊💧 คลื่นสมุทรชำระล้าง (water_aoe): วงคลื่นสมุทรขยายใต้เท้า + ริ้วสายน้ำเกลียวคู่ + ละอองฟื้นฟูสว่างรอบเพื่อนร่วมทีม
        const footY = se.y + Math.max(24, se.height * 0.36);
        const ringRx = Math.max(32, span * (0.65 + progress * 0.85));
        const ringRy = ringRx * 0.3;

        // วงคลื่นสมุทรขยายออกที่พื้น 2 ชั้น
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = se.color || '#00acc1';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(se.x, footY, ringRx, ringRy, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = envelope * 0.95;
        ctx.strokeStyle = se.coreColor || '#e0f7fa';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(se.x, footY, ringRx * 0.72, ringRy * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();

        // ริ้วสายน้ำชำระล้างเกลียวคู่หมุนพวยพุ่งขึ้น
        const riseH = Math.max(58, se.height * 0.85);
        for (let strand = 0; strand < 2; strand++) {
          const offset = strand * Math.PI;
          ctx.globalAlpha = envelope * 0.86;
          ctx.strokeStyle = strand === 0 ? (se.secondaryColor || '#80deea') : (se.coreColor || '#e0f7fa');
          ctx.lineWidth = strand === 0 ? 3.5 : 2.2;
          ctx.beginPath();
          for (let s = 0; s <= 12; s++) {
            const t = s / 12;
            const sy = footY - t * riseH * Math.min(1, progress * 1.35);
            const sx = se.x + Math.sin(t * Math.PI * 2.4 + progress * 7 + offset) * (span * 0.48 * (1 - t * 0.35));
            if (s === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }

        // ประกายหยดน้ำชำระล้างสีฟ้า-ขาว
        for (let d = 0; d < 6; d++) {
          const dt = (d + 0.5) / 6;
          const dx = se.x + Math.cos(dt * Math.PI * 2 + progress * 3.5) * span * 0.55;
          const dy = footY - (0.2 + dt * 0.75) * riseH * progress;
          ctx.globalAlpha = envelope * 0.95;
          ctx.fillStyle = d % 2 === 0 ? '#e0f7fa' : '#4dd0e1';
          ctx.beginPath();
          ctx.arc(dx, dy, 2.4 + (d % 2) * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'pollen_bloom': {
        // 🌿✨ ละอองเกสรฟื้นไพร (plant_aoe): วงแสงพฤกษา + กลีบใบไม้เขียวอ่อน + ละอองเกสรสีทองลอยฟื้นฟูรอบเพื่อนร่วมทีม
        const footY = se.y + Math.max(22, se.height * 0.34);
        const r = Math.max(28, span * (0.62 + progress * 0.55));

        // วงแสงสีเขียว-ทองอ่อนใต้เท้า
        const grad = ctx.createRadialGradient(se.x, se.y, r * 0.15, se.x, se.y, r * 1.15);
        grad.addColorStop(0, 'rgba(255, 245, 157, 0.22)');
        grad.addColorStop(0.6, 'rgba(174, 213, 129, 0.26)');
        grad.addColorStop(1, 'rgba(85, 139, 47, 0)');
        ctx.globalAlpha = envelope * 0.9;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * 1.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = envelope * 0.85;
        ctx.strokeStyle = se.secondaryColor || '#aed581';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.ellipse(se.x, footY, r * 0.95, r * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();

        // กลีบใบไม้เขียวอ่อน 5 ใบหมุนลอยขึ้น
        const riseH = Math.max(54, se.height * 0.8);
        for (let l = 0; l < 5; l++) {
          const a = (l / 5) * Math.PI * 2 + progress * 2.6;
          const lx = se.x + Math.cos(a) * (span * 0.52);
          const ly = footY - (0.15 + ((l * 0.19 + progress * 0.85) % 0.85)) * riseH;
          ctx.save();
          ctx.translate(lx, ly);
          ctx.rotate(a + progress * 2);
          ctx.globalAlpha = envelope * 0.92;
          ctx.fillStyle = l % 2 === 0 ? '#aed581' : '#7cb342';
          ctx.beginPath();
          ctx.ellipse(0, 0, 6.5, 3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // ละอองเกสรสีทองเรืองแสง 9 เม็ดลอยฟุ้ง
        for (let p = 0; p < 9; p++) {
          const pa = (p / 9) * Math.PI * 2 + progress * 1.8;
          const px = se.x + Math.cos(pa) * (r * (0.35 + (p % 3) * 0.24));
          const py = footY - (0.1 + ((p * 0.13 + progress * 0.9) % 0.9)) * riseH;
          ctx.globalAlpha = envelope * 0.95;
          ctx.fillStyle = p % 2 === 0 ? '#fff59d' : '#dce775';
          ctx.beginPath();
          ctx.arc(px, py, 2.2 + (p % 3) * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'ember_spiral_ignite': {
        // 🔥 ประกายโหมเพลิง (fire_s2): เกลียวสะเก็ดเพลิงหมุนวนขึ้น + วงไฟปะทุส้ม-แดง
        const footY = se.y + Math.max(20, se.height * 0.3);
        const riseH = Math.max(60, se.height * 0.9);
        const baseR = Math.max(22, span * 0.48);

        ctx.globalAlpha = envelope * 0.9;
        for (let strand = 0; strand < 2; strand++) {
          ctx.strokeStyle = strand === 0 ? (se.color || '#ff5722') : (se.secondaryColor || '#ffab00');
          ctx.lineWidth = strand === 0 ? 4 : 2.5;
          ctx.beginPath();
          for (let step = 0; step <= 20; step++) {
            const t = step / 20;
            const ang = t * Math.PI * 3.5 + progress * 7 + strand * Math.PI;
            const rad = baseR * (1 - t * 0.55) * (0.65 + progress * 0.5);
            const sx = se.x + Math.cos(ang) * rad;
            const sy = footY - t * riseH * Math.min(1, progress * 1.45);
            if (step === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }

        // วงปะทุเปลวไฟ + สะเก็ดทอง 8 เม็ด
        const burstR = baseR * (0.4 + progress * 0.85);
        ctx.globalAlpha = envelope * 0.78;
        ctx.strokeStyle = se.coreColor || '#fff59d';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(se.x, se.y, burstR, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + progress * 3.2;
          const dist = burstR * (0.65 + (i % 2) * 0.45);
          ctx.fillStyle = i % 2 === 0 ? '#fff59d' : '#ff6d00';
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(a) * dist, se.y + Math.sin(a) * dist - progress * 14, 2.5 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'aqua_ripple_siphon': {
        // 💧 หยาดวารีรินไหล (water_s2): วงกระเพื่อมน้ำใส 3 ชั้น + หยดมานาเรืองแสงลอยวน
        const baseR = Math.max(24, span * 0.52);
        for (let ring = 0; ring < 3; ring++) {
          const rp = Math.max(0, Math.min(1, progress * 1.35 - ring * 0.2));
          if (rp <= 0) continue;
          const rr = baseR * (0.35 + rp * 0.95);
          ctx.globalAlpha = envelope * (1 - rp * 0.65) * 0.85;
          ctx.strokeStyle = ring === 0 ? '#e0f7fa' : ring === 1 ? '#4fc3f7' : '#00bcd4';
          ctx.lineWidth = 3.2 - ring * 0.7;
          ctx.beginPath();
          ctx.ellipse(se.x, se.y + 8, rr, rr * 0.44, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        // หยดมานา 7 เม็ดหมุนลอยขึ้นพร้อมเส้นประกาย
        for (let d = 0; d < 7; d++) {
          const a = (d / 7) * Math.PI * 2 - progress * 4.2;
          const rad = baseR * (0.95 - progress * 0.4);
          const dx = se.x + Math.cos(a) * rad;
          const dy = se.y + Math.sin(a) * rad * 0.55 - progress * 24;
          ctx.globalAlpha = envelope * 0.95;
          ctx.fillStyle = d % 2 === 0 ? '#80deea' : '#e0f7fa';
          ctx.beginPath();
          ctx.arc(dx, dy, 3 + (d % 2) * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'gale_feather_dash': {
        // 🌪️ พริ้วไหวสายลม (wind_s2): ริบบิ้นลมสีเขียวมรกตโค้งพริ้ว + ขนนกความเร็วโปรยกระจาย
        const arcR = Math.max(30, span * 0.68);
        ctx.globalAlpha = envelope * 0.92;
        for (let rib = 0; rib < 2; rib++) {
          ctx.strokeStyle = rib === 0 ? '#26a69a' : '#80cbc4';
          ctx.lineWidth = rib === 0 ? 4.5 : 2.6;
          ctx.beginPath();
          const startA = -Math.PI * 0.8 + progress * 2.2 + rib * 0.35;
          const endA = startA + Math.PI * 1.15;
          ctx.ellipse(se.x, se.y, arcR * (0.85 + rib * 0.2), arcR * 0.42, (rib === 0 ? -0.35 : 0.25) * se.dirX, startA, endA);
          ctx.stroke();
        }
        // ขนนกเรืองแสง 6 ชิ้นโปรยตามแนวลม
        for (let f = 0; f < 6; f++) {
          const fa = (f / 6) * Math.PI * 2 + progress * 3.5;
          const fx = se.x + Math.cos(fa) * arcR * (0.4 + progress * 0.6);
          const fy = se.y + Math.sin(fa) * arcR * 0.55 - progress * 12;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(fa + 0.6);
          ctx.globalAlpha = envelope * 0.9;
          ctx.fillStyle = f % 2 === 0 ? '#e0f2f1' : '#4db6ac';
          ctx.beginPath();
          ctx.ellipse(0, 0, 8, 2.6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }

      case 'runic_stone_guard': {
        // 🪨 เกราะศิลาแกร่ง (earth_s2): โล่ศิลาหกเหลี่ยมสีอำพัน + เศษหินอักษรรูนสีทอง 4 ก้อนโคจร
        const r = Math.max(28, span * 0.56) * (0.75 + Math.sin(Math.min(1, progress * 1.3) * Math.PI * 0.6) * 0.3);
        ctx.globalAlpha = envelope * 0.88;
        ctx.fillStyle = 'rgba(141, 110, 99, 0.24)';
        ctx.strokeStyle = se.secondaryColor || '#ffb74d';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        for (let v = 0; v < 6; v++) {
          const a = (v / 6) * Math.PI * 2 - Math.PI / 2;
          const vx = se.x + Math.cos(a) * r;
          const vy = se.y + Math.sin(a) * r;
          if (v === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // เศษหินรูน 4 ก้อนโคจรรอบวง
        for (let k = 0; k < 4; k++) {
          const ka = (k / 4) * Math.PI * 2 + progress * 3.6;
          const kx = se.x + Math.cos(ka) * (r * 1.12);
          const ky = se.y + Math.sin(ka) * (r * 0.72);
          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(ka);
          ctx.fillStyle = '#8d6e63';
          ctx.strokeStyle = '#ffecb3';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(0, -7);
          ctx.lineTo(6, 0);
          ctx.lineTo(0, 7);
          ctx.lineTo(-6, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        break;
      }

      case 'volt_overdrive_ring': {
        // ⚡ ประจุเร่งกระแส (lightning_s2): วงแหวนประจุสีทอง-ฟ้าขาวบีบอัด + สายฟ้าเจาะเกราะทะลุกลางเป้า
        const r = Math.max(24, span * 0.58) * (1.2 - progress * 0.45);
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = '#fdd835';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(se.x, se.y, Math.max(10, r), 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#40c4ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(se.x, se.y, Math.max(8, r * 0.68), progress * 5, progress * 5 + Math.PI * 1.4);
        ctx.stroke();

        // เส้นประจุเจาะทะลุแนวขวาง
        const boltLen = span * (0.75 + progress * 0.55);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(se.x - boltLen * 0.55 * se.dirX, se.y);
        ctx.lineTo(se.x - boltLen * 0.12 * se.dirX, se.y - 9);
        ctx.lineTo(se.x + boltLen * 0.14 * se.dirX, se.y + 8);
        ctx.lineTo(se.x + boltLen * 0.55 * se.dirX, se.y);
        ctx.stroke();
        break;
      }

      case 'frost_mist_vortex': {
        // ❄️ หมอกเยือกแข็ง (ice_s2): หมอกเหมันต์หมุนวนระดับพื้น + เกล็ดผลึกน้ำแข็ง 6 แฉก
        const footY = se.y + Math.max(20, se.height * 0.3);
        const rx = Math.max(30, span * (0.55 + progress * 0.45));
        const ry = rx * 0.36;
        const grad = ctx.createRadialGradient(se.x, footY, rx * 0.1, se.x, footY, rx * 1.1);
        grad.addColorStop(0, 'rgba(224, 247, 250, 0.52)');
        grad.addColorStop(0.65, 'rgba(77, 208, 225, 0.32)');
        grad.addColorStop(1, 'rgba(0, 172, 193, 0)');
        ctx.globalAlpha = envelope * 0.92;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(se.x, footY, rx * 1.1, ry * 1.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // วงหมุนหมอกเหมันต์ 2 ชั้น
        ctx.strokeStyle = '#b2ebf2';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(se.x, footY, rx * 0.85, ry * 0.85, 0, progress * 4, progress * 4 + Math.PI * 1.45);
        ctx.stroke();

        // เกล็ดผลึกน้ำแข็ง 6 แฉกกลางเป้า
        const crystalR = Math.max(14, span * 0.28) * (0.7 + progress * 0.4);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        for (let arm = 0; arm < 6; arm++) {
          const a = (arm / 6) * Math.PI * 2 + progress * 1.6;
          ctx.beginPath();
          ctx.moveTo(se.x, se.y);
          ctx.lineTo(se.x + Math.cos(a) * crystalR, se.y + Math.sin(a) * crystalR);
          ctx.stroke();
        }
        break;
      }

      case 'sprout_dew_bloom': {
        // 🌿 หน่อพฤกษาฟื้นใจ (plant_s2): หน่อพฤกษาผุด + ใบมรกตโอบ + หยดน้ำค้างทอง-เขียวลอยขึ้น
        const footY = se.y + Math.max(20, se.height * 0.32);
        const sproutH = Math.max(36, se.height * 0.56) * Math.min(1, progress * 1.5);
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = '#43a047';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(se.x, footY);
        ctx.quadraticCurveTo(se.x - 6, footY - sproutH * 0.5, se.x, footY - sproutH);
        ctx.stroke();

        // ใบอ่อน 2 ข้าง
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(se.x + side * 4, footY - sproutH * 0.85);
          ctx.rotate(side * (0.55 - progress * 0.2));
          ctx.fillStyle = side === -1 ? '#66bb6a' : '#81c784';
          ctx.beginPath();
          ctx.ellipse(side * 10, 0, 12, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // หยดน้ำค้างสีทอง-เขียว 6 เม็ดลอยขึ้น
        for (let d = 0; d < 6; d++) {
          const da = (d / 6) * Math.PI * 2 + progress * 2.4;
          const dx = se.x + Math.cos(da) * (span * 0.45);
          const dy = footY - (0.2 + ((d * 0.16 + progress * 0.85) % 0.85)) * (sproutH + 26);
          ctx.fillStyle = d % 2 === 0 ? '#fff59d' : '#b9f6ca';
          ctx.beginPath();
          ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'acid_corrode_splash': {
        // ☠️ ละอองพิษกัดเกราะ (poison_s2): ฟองกรดม่วง-เขียวนีออนสาดแตก + รอยร้าวเกราะกัดกร่อน
        const r = Math.max(24, span * 0.5) * (0.55 + progress * 0.65);
        ctx.globalAlpha = envelope * 0.88;
        ctx.fillStyle = 'rgba(142, 36, 170, 0.24)';
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.fill();

        // เส้นรอยร้าวเกราะสีเขียวนีออน 5 แฉก
        ctx.strokeStyle = '#69f0ae';
        ctx.lineWidth = 2.6;
        for (let c = 0; c < 5; c++) {
          const ca = (c / 5) * Math.PI * 2 + 0.3;
          const midR = r * 0.48;
          ctx.beginPath();
          ctx.moveTo(se.x, se.y);
          ctx.lineTo(se.x + Math.cos(ca + 0.18) * midR, se.y + Math.sin(ca + 0.18) * midR);
          ctx.lineTo(se.x + Math.cos(ca) * r, se.y + Math.sin(ca) * r);
          ctx.stroke();
        }

        // หยดกรด 8 เม็ดแตกกระจาย
        for (let b = 0; b < 8; b++) {
          const ba = (b / 8) * Math.PI * 2 + progress * 1.5;
          const dist = r * (0.65 + progress * 0.55);
          ctx.fillStyle = b % 2 === 0 ? '#69f0ae' : '#ba68c8';
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(ba) * dist, se.y + Math.sin(ba) * dist + progress * 10, 3 + (b % 3), 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'shadow_mana_vortex': {
        // 🌑 เงาดูดกลืนพลัง (dark_s2): วังวนเงาสีคราม-ม่วงบานเย็น + เส้นมานาสีฟ้าถูกดูดออก
        const r = Math.max(28, span * 0.58);
        const grad = ctx.createRadialGradient(se.x, se.y, r * 0.1, se.x, se.y, r);
        grad.addColorStop(0, 'rgba(26, 11, 46, 0.72)');
        grad.addColorStop(0.65, 'rgba(106, 27, 154, 0.36)');
        grad.addColorStop(1, 'rgba(49, 27, 146, 0)');
        ctx.globalAlpha = envelope * 0.95;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.fill();

        // เส้นวนวังวน 3 แขน
        for (let arm = 0; arm < 3; arm++) {
          ctx.strokeStyle = arm === 0 ? '#ce93d8' : '#7e57c2';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          for (let s = 0; s <= 14; s++) {
            const t = s / 14;
            const a = (arm / 3) * Math.PI * 2 + t * Math.PI * 2.2 - progress * 6.5;
            const rr = r * (1 - t * 0.85);
            const vx = se.x + Math.cos(a) * rr;
            const vy = se.y + Math.sin(a) * rr;
            if (s === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.stroke();
        }

        // เม็ดมานา SP สีฟ้าถูกดึงย้อนกลับทิศผู้ร่าย
        for (let m = 0; m < 6; m++) {
          const mp = (progress + m * 0.14) % 1;
          const mx = se.x - se.dirX * mp * (span * 0.95) + Math.cos(m * 1.9) * 14;
          const my = se.y + Math.sin(m * 2.1 + progress * 5) * 18;
          ctx.fillStyle = '#40c4ff';
          ctx.beginPath();
          ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'sacred_star_purify': {
        // ✨ พรแสงบริสุทธิ์ (light_s2): ตราดาว 8 แฉกสีทองขาวหมุนวาบ + ขนนกทองชำระล้าง 6 ชิ้น
        const r = Math.max(26, span * 0.56) * (0.65 + Math.sin(Math.min(1, progress * 1.3) * Math.PI * 0.6) * 0.45);
        ctx.globalAlpha = envelope * 0.95;
        ctx.fillStyle = 'rgba(255, 245, 157, 0.32)';
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let p = 0; p < 16; p++) {
          const a = (p / 16) * Math.PI * 2 + progress * 2.2;
          const rr = p % 2 === 0 ? r : r * 0.42;
          const px = se.x + Math.cos(a) * rr;
          const py = se.y + Math.sin(a) * rr;
          if (p === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // ขนนกทองชำระล้าง 6 ชิ้นลอยขึ้น
        for (let f = 0; f < 6; f++) {
          const fa = (f / 6) * Math.PI * 2 + progress * 2.8;
          const fx = se.x + Math.cos(fa) * r * 0.9;
          const fy = se.y + Math.sin(fa) * r * 0.55 - progress * 22;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(fa + 0.5);
          ctx.fillStyle = f % 2 === 0 ? '#ffffff' : '#ffe082';
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }

      case 'mind_eye_ward': {
        // 🔮 ม่านจิตต้านทาน (psychic_s2): โดมม่านจิตโปร่งแสงรูปดวงตาโทรจิต + วงคลื่นม่วงบานเย็น
        const rx = Math.max(30, span * 0.62) * (0.75 + progress * 0.35);
        const ry = rx * 0.52;
        ctx.globalAlpha = envelope * 0.9;
        ctx.fillStyle = 'rgba(213, 0, 249, 0.16)';
        ctx.strokeStyle = '#ea80fc';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(se.x - rx, se.y);
        ctx.quadraticCurveTo(se.x, se.y - ry * 1.45, se.x + rx, se.y);
        ctx.quadraticCurveTo(se.x, se.y + ry * 1.45, se.x - rx, se.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // ม่านตาดวงตาจิตกลางวง
        const eyeR = Math.max(9, rx * 0.28);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(se.x, se.y, eyeR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#d500f9';
        ctx.beginPath();
        ctx.arc(se.x, se.y, eyeR * 0.45, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'rivet_pierce_bolt': {
        // ⚙️ ตอกหมุดทลายโล่ (metal_s2): หมุดเหล็กกล้าพุ่งเจาะทะลุวงโล่ + ประกายไฟสีส้มสาดด้านหลัง
        const len = Math.max(46, span * 0.92);
        ctx.globalAlpha = envelope * 0.95;
        // วงโล่ที่ถูกเจาะแตก
        ctx.strokeStyle = '#90a4ae';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(se.x, se.y, span * 0.36, -Math.PI * 0.7, Math.PI * 0.7);
        ctx.stroke();

        // เส้นหมุดสว่านเหล็กพุ่งทะลุตรงกลาง
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(se.x - len * 0.55 * se.dirX, se.y);
        ctx.lineTo(se.x + len * 0.55 * se.dirX, se.y);
        ctx.stroke();

        // ประกายไฟสีส้ม-ทองสาดออกด้านหลังจุดเจาะ
        for (let s = 0; s < 7; s++) {
          const sa = ((s - 3) / 3) * 0.75;
          const dist = span * (0.35 + progress * 0.75);
          ctx.strokeStyle = s % 2 === 0 ? '#fbbf24' : '#ff6d00';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(se.x + 8 * se.dirX, se.y);
          ctx.lineTo(se.x + Math.cos(sa) * dist * se.dirX, se.y + Math.sin(sa) * dist);
          ctx.stroke();
        }
        break;
      }

      case 'guard_break_thrust': {
        // 🥋 ก้าวย่างทลายการ์ด (martial_s2): วงแหวนคลื่นกระแทกสีแดง-ทองแตกกระจาย + เส้นหมัดทะลวง
        const r = Math.max(26, span * 0.56) * (0.55 + progress * 0.65);
        ctx.globalAlpha = envelope * 0.94;
        ctx.strokeStyle = '#ff6d00';
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.ellipse(se.x, se.y, r * 0.48, r, 0, 0, Math.PI * 2);
        ctx.stroke();

        // เส้นหมัดพุ่งตรงสีทอง-แดงทะลุกลางวง
        const thrustLen = span * (0.65 + progress * 0.55);
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(se.x - thrustLen * 0.5 * se.dirX, se.y);
        ctx.lineTo(se.x + thrustLen * 0.55 * se.dirX, se.y);
        ctx.stroke();

        // ประกายทลายการ์ด 8 แฉก
        for (let k = 0; k < 8; k++) {
          const ka = (k / 8) * Math.PI * 2 + 0.2;
          const d0 = r * 0.45;
          const d1 = r * (0.95 + progress * 0.45);
          ctx.strokeStyle = k % 2 === 0 ? '#ff3d00' : '#fff59d';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(se.x + Math.cos(ka) * d0, se.y + Math.sin(ka) * d0);
          ctx.lineTo(se.x + Math.cos(ka) * d1, se.y + Math.sin(ka) * d1);
          ctx.stroke();
        }
        break;
      }

      case 'herbal_aroma_mist': {
        // 💊 ยาหอมปลุกพลัง (medical_s2): ไอสมุนไพรสีทอง-หยกลอยโอบ + หยดมานาสีฟ้าฟื้น SP
        const r = Math.max(26, span * 0.58) * (0.65 + progress * 0.45);
        const grad = ctx.createRadialGradient(se.x, se.y, r * 0.1, se.x, se.y, r);
        grad.addColorStop(0, 'rgba(255, 245, 157, 0.36)');
        grad.addColorStop(0.6, 'rgba(105, 240, 174, 0.28)');
        grad.addColorStop(1, 'rgba(38, 166, 154, 0)');
        ctx.globalAlpha = envelope * 0.92;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.fill();

        // ควันยาหอมโค้งลอยขึ้น 2 เส้น + หยดมานาสีฟ้า 6 เม็ด
        for (let w = 0; w < 2; w++) {
          ctx.strokeStyle = w === 0 ? '#ffe082' : '#69f0ae';
          ctx.lineWidth = 3;
          ctx.beginPath();
          for (let s = 0; s <= 12; s++) {
            const t = s / 12;
            const wx = se.x + (w === 0 ? -8 : 8) + Math.sin(t * Math.PI * 2.5 + progress * 5 + w) * 12;
            const wy = se.y + 18 - t * (span * 0.95) * Math.min(1, progress * 1.4);
            if (s === 0) ctx.moveTo(wx, wy);
            else ctx.lineTo(wx, wy);
          }
          ctx.stroke();
        }
        for (let m = 0; m < 6; m++) {
          const ma = (m / 6) * Math.PI * 2 + progress * 2.5;
          ctx.fillStyle = m % 2 === 0 ? '#40c4ff' : '#a5d6a7';
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(ma) * r * 0.72, se.y + Math.sin(ma) * r * 0.5 - progress * 18, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'snare_hourglass_bind': {
        // 🎭 บ่วงลวงสกัดจังหวะ (trick_s2): บ่วงเชือกม่วงรัดตัว + นาฬิกาทรายสีทองร้าวแตก
        const r = Math.max(24, span * 0.5);
        ctx.globalAlpha = envelope * 0.92;
        // วงบ่วงเชือก 2 วงรัดเป้าหมาย
        for (let b = 0; b < 2; b++) {
          ctx.strokeStyle = b === 0 ? '#7e57c2' : '#ce93d8';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.ellipse(se.x, se.y + (b === 0 ? -6 : 8), r * (1.1 - progress * 0.22), r * 0.32, (b === 0 ? 0.2 : -0.2), 0, Math.PI * 2);
          ctx.stroke();
        }
        // สัญลักษณ์นาฬิกาทรายสีทองตรงกลาง
        const hg = Math.max(12, span * 0.22);
        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(se.x - hg, se.y - hg);
        ctx.lineTo(se.x + hg, se.y - hg);
        ctx.lineTo(se.x - hg, se.y + hg);
        ctx.lineTo(se.x + hg, se.y + hg);
        ctx.closePath();
        ctx.stroke();
        break;
      }

      case 'focus_reticle_pulse': {
        // 🔋 สมาธิรวมจิต (catalyst_s2): วงเล็งสีทอง-ฟ้าครามหมุนล็อกเป้า + ดาวคริติคอลสว่างวาบ
        const r = Math.max(26, span * 0.56) * (1.2 - progress * 0.45);
        ctx.globalAlpha = envelope * 0.95;
        ctx.strokeStyle = '#00e5ff';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(se.x, se.y, Math.max(10, r), 0, Math.PI * 2);
        ctx.stroke();

        // เส้นกากบาทเล็ง 4 ทิศหมุนล็อกเป้า
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + progress * 2.4;
          ctx.strokeStyle = '#ffd54f';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(se.x + Math.cos(a) * (r * 0.55), se.y + Math.sin(a) * (r * 0.55));
          ctx.lineTo(se.x + Math.cos(a) * (r * 1.25), se.y + Math.sin(a) * (r * 1.25));
          ctx.stroke();
        }

        // ดาวคริติคอลสว่างวาบตรงกลาง
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(se.x, se.y, 4.5 + (1 - progress) * 4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'phantom_step_dispel': {
        // 📜 ก้าวลวงเงาพราย (secret_s2): เงาโฉบสีน้ำเงินเข้ม + เสี้ยวแสงสีเงิน-ม่วงตัดสลายบัฟ
        const r = Math.max(30, span * 0.64);
        ctx.globalAlpha = envelope * 0.92;
        // เสี้ยวแสงตัดสลายบัฟ 2 โค้งไขว้
        for (let sl = 0; sl < 2; sl++) {
          ctx.strokeStyle = sl === 0 ? '#e0e7ff' : '#9575cd';
          ctx.lineWidth = sl === 0 ? 4 : 2.8;
          ctx.beginPath();
          const a0 = (sl === 0 ? -0.9 : 2.1) + progress * 1.8;
          ctx.arc(se.x, se.y, r * (0.72 + sl * 0.18), a0, a0 + Math.PI * 0.95);
          ctx.stroke();
        }
        // เศษบัฟที่ถูกสลายปลิวกระจาย 6 ชิ้น
        for (let d = 0; d < 6; d++) {
          const da = (d / 6) * Math.PI * 2 + progress * 3;
          const dist = r * (0.35 + progress * 0.85);
          ctx.fillStyle = d % 2 === 0 ? '#c5cae9' : '#7e57c2';
          ctx.fillRect(se.x + Math.cos(da) * dist - 2.5, se.y + Math.sin(da) * dist - 2.5, 5, 5);
        }
        break;
      }

      case 'kite_shield_taunt_slam': {
        // 🛡️ โล่กระแทกตั้งรับ (defense_s2): โล่เหล็ก-บรอนซ์กระแทกคลื่นสีอำพัน + ประกายยั่วยุสีแดง
        const r = Math.max(26, span * 0.54) * (0.7 + Math.sin(Math.min(1, progress * 1.35) * Math.PI * 0.6) * 0.35);
        ctx.globalAlpha = envelope * 0.94;
        // รูปโล่ Kite Shield กลางจุดปะทะ
        ctx.fillStyle = 'rgba(100, 116, 139, 0.32)';
        ctx.strokeStyle = '#ffb300';
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(se.x, se.y - r);
        ctx.lineTo(se.x + r * 0.78, se.y - r * 0.42);
        ctx.lineTo(se.x + r * 0.56, se.y + r * 0.45);
        ctx.lineTo(se.x, se.y + r);
        ctx.lineTo(se.x - r * 0.56, se.y + r * 0.45);
        ctx.lineTo(se.x - r * 0.78, se.y - r * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // คลื่นกระแทกสีอำพัน + ประกายยั่วยุสีแดง 3 แฉกด้านบน
        const ty = se.y - r * 1.15 - progress * 10;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.8;
        for (const ox of [-10, 0, 10]) {
          ctx.beginPath();
          ctx.moveTo(se.x + ox * 0.6, ty + 8);
          ctx.lineTo(se.x + ox, ty - 6);
          ctx.stroke();
        }
        break;
      }
    }

    ctx.restore();
  }

  private allocSlashArc(): SlashArcData | null {
    let oldest = this.slashArcs[0];
    let maxRatio = -1;
    for (const s of this.slashArcs) {
      if (!s.active) {
        s.active = true;
        s.life = 0;
        return s;
      }
      const r = s.life / Math.max(1, s.maxLife);
      if (r > maxRatio) {
        maxRatio = r;
        oldest = s;
      }
    }
    if (oldest) {
      oldest.active = true;
      oldest.life = 0;
      return oldest;
    }
    return null;
  }

  private allocProjectile(): ProjectileData | null {
    let oldest = this.projectiles[0];
    let maxRatio = -1;
    for (const pr of this.projectiles) {
      if (!pr.active) {
        pr.active = true;
        pr.elapsed = 0;
        return pr;
      }
      const r = pr.elapsed / Math.max(0.05, pr.duration);
      if (r > maxRatio) {
        maxRatio = r;
        oldest = pr;
      }
    }
    if (oldest) {
      oldest.active = true;
      oldest.elapsed = 0;
      return oldest;
    }
    return null;
  }

  private allocBeamWave(): BeamWaveData | null {
    let oldest = this.beamWaves[0];
    let maxRatio = -1;
    for (const bw of this.beamWaves) {
      if (!bw.active) {
        bw.active = true;
        bw.elapsed = 0;
        return bw;
      }
      const r = bw.elapsed / Math.max(0.05, bw.duration);
      if (r > maxRatio) {
        maxRatio = r;
        oldest = bw;
      }
    }
    if (oldest) {
      oldest.active = true;
      oldest.elapsed = 0;
      return oldest;
    }
    return null;
  }

  private allocSpecialEffect(): SpecialEffectData | null {
    let oldest = this.specialEffects[0];
    let maxRatio = -1;
    for (const se of this.specialEffects) {
      if (!se.active) {
        se.active = true;
        se.elapsed = 0;
        return se;
      }
      const r = se.elapsed / Math.max(0.05, se.duration);
      if (r > maxRatio) {
        maxRatio = r;
        oldest = se;
      }
    }
    if (oldest) {
      oldest.active = true;
      oldest.elapsed = 0;
      return oldest;
    }
    return null;
  }

  /**
   * ค้นหาพิกัดกึ่งกลางของตัวละคร (Relative to Canvas)
   */
  public getUnitCenter(target: HTMLElement | string | 'A' | 'B'): { x: number; y: number; width: number; height: number } | null {
    if (this.unitCenterOverride) {
      return this.unitCenterOverride(target);
    }
    if (!this.canvas || typeof document === 'undefined') return null;

    let el: HTMLElement | null = null;
    if (target === 'A' || target === 'B') {
      const selector =
        target === 'A'
          ? '.arena-unit-box.side-player.active-combatant, .arena-unit-box.side-player'
          : '.arena-unit-box.side-enemy.active-combatant, .arena-unit-box.side-enemy';
      el = document.querySelector<HTMLElement>(selector);
    } else if (typeof target === 'string') {
      el =
        document.getElementById(target) ||
        document.querySelector<HTMLElement>(`[data-fighter-id="${target}"]`) ||
        document.querySelector<HTMLElement>(target);
    } else {
      el = target;
    }

    if (!el || typeof el.getBoundingClientRect !== 'function') {
      // ค่าสำรองกึ่งกลางซ้าย-ขวาตามมาตรฐานหากหา element ไม่พบ
      const isPlayer = target === 'A';
      return {
        x: isPlayer ? this.width * 0.28 : this.width * 0.72,
        y: this.height * 0.52,
        width: 120,
        height: 140,
      };
    }

    const spriteEl = el.classList.contains('unit-sprite-frame')
      ? el
      : (typeof el.querySelector === 'function' ? el.querySelector<HTMLElement>('.unit-sprite-frame') : null) || el;

    const canvasRect = this.canvas.getBoundingClientRect();
    const elRect = spriteEl.getBoundingClientRect();

    return {
      x: elRect.left - canvasRect.left + elRect.width / 2,
      y: elRect.top - canvasRect.top + elRect.height / 2,
      width: elRect.width,
      height: elRect.height,
    };
  }

  // ==========================================================================
  // Visual FX Triggers (Phase 0 - Phase 5)
  // ==========================================================================

  /**
   * ละอองแสงธรรมชาติในฉากต่อสู้ (Ambient Mana Motes)
   */
  private spawnAmbientMote(): void {
    const p = this.allocParticle();
    if (!p) return;

    p.type = 'circle';
    p.x = Math.random() * this.width;
    p.y = this.height * 0.2 + Math.random() * (this.height * 0.7);
    p.vx = (Math.random() - 0.5) * 0.35;
    p.vy = -0.35 - Math.random() * 0.45;
    p.radius = 1.2 + Math.random() * 2.2;
    p.color = Math.random() > 0.4 ? 'rgba(255, 235, 179, 0.7)' : 'rgba(129, 212, 250, 0.6)';
    p.alpha = 0.55 + Math.random() * 0.35;
    p.alphaDecay = 0.008 + Math.random() * 0.006;
    p.life = 0;
    p.maxLife = 90 + Math.floor(Math.random() * 60);
  }

  /**
   * Phase 1: Elemental Cast Stance & Charge Aura (ออร่าหมุนวนรอบตัวผู้ใช้ตามธาตุ)
   */
  public spawnElementalAura(
    target: HTMLElement | string | 'A' | 'B',
    element: string = 'neutral',
    durationMs: number = 700
  ): void {
    const center = this.getUnitCenter(target);
    if (!center) return;

    const colors = ELEMENT_CANVAS_COLORS[element.toLowerCase()] || ELEMENT_CANVAS_COLORS.neutral;
    const count = 35;

    for (let i = 0; i < count; i++) {
      const p = this.allocParticle();
      if (!p) break;

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = center.width * 0.45 + Math.random() * 15;
      p.x = center.x + Math.cos(angle) * dist;
      p.y = center.y + Math.sin(angle) * (dist * 0.45);

      // ความเร็วหมุนวนเกลียวขึ้นด้านบน
      const tangentAngle = angle + Math.PI / 2;
      p.vx = Math.cos(tangentAngle) * (1.2 + Math.random() * 1.5);
      p.vy = -1.5 - Math.random() * 2.5;
      p.ax = -Math.cos(angle) * 0.4; // แรงดึงเข้าแกนกลาง

      p.type = (element === 'lightning' || element === 'electric') ? 'spark' : element === 'ice' ? 'star' : 'circle';
      p.radius = 2 + Math.random() * 3.5;
      p.radiusEnd = 0.8;
      p.color = Math.random() > 0.5 ? colors.primary : colors.glow;
      p.alpha = 0.9;
      p.alphaDecay = 0.022;
      p.life = 0;
      p.maxLife = Math.floor((durationMs / 1000) * 60 * (0.6 + Math.random() * 0.4));
      p.blendMode = 'lighter';
    }

    // วงแหวนพลังบนพื้นใต้เท้า (Ground Rune Ring)
    const ring = this.allocParticle();
    if (ring) {
      ring.type = 'ring';
      ring.x = center.x;
      ring.y = center.y + center.height * 0.42;
      ring.vx = 0;
      ring.vy = 0;
      ring.radius = center.width * 0.2;
      ring.radiusEnd = center.width * 0.55;
      ring.color = colors.glow;
      ring.lineWidth = 2.5;
      ring.alpha = 0.85;
      ring.alphaDecay = 0.025;
      ring.life = 0;
      ring.maxLife = Math.floor((durationMs / 1000) * 60);
      ring.blendMode = 'lighter';
    }
  }

  /**
   * Phase 2A: Slash Arc Attack (เส้นทางคมดาบ/คลื่นพลังพุ่งผ่าฟันเป้าหมาย รองรับการหมุนองศาสำหรับ Multi-Strike)
   */
  public spawnSlashBurst(
    attTarget: HTMLElement | string | 'A' | 'B',
    defTarget: HTMLElement | string | 'A' | 'B',
    options: { isCrit?: boolean; isSpecial?: boolean; element?: string; angleDeg?: number; scale?: number; colorOverride?: Partial<ElementColorPalette> } = {}
  ): void {
    const att = this.getUnitCenter(attTarget);
    const def = this.getUnitCenter(defTarget);
    if (!def) return;

    const colors = this.resolveElementColors(options.element, options.colorOverride);
    const isCrit = options.isCrit ?? false;
    const scale = options.scale ?? 1;

    // 1. เส้นทางวิถีฟันโค้งผ่าตัวเป้าหมาย
    const arc = this.allocSlashArc();
    if (arc) {
      const dirX = att && att.x < def.x ? 1 : -1;
      const angle =
        options.angleDeg !== undefined
          ? (options.angleDeg * Math.PI) / 180
          : (isCrit ? -0.35 : 0.25) * Math.PI;
      const len = def.width * 0.85 * scale;

      arc.x1 = def.x - Math.cos(angle) * len * dirX;
      arc.y1 = def.y - Math.sin(angle) * len;
      arc.x2 = def.x + Math.cos(angle) * len * dirX;
      arc.y2 = def.y + Math.sin(angle) * len;
      arc.cx = def.x + (isCrit ? 15 : -15) * dirX;
      arc.cy = def.y - 12 * scale;
      arc.color = isCrit ? '#ff1744' : colors.primary;
      arc.coreColor = isCrit ? '#ffff00' : '#ffffff';
      arc.width = (isCrit ? 6 : 4) * Math.max(0.8, scale);
      arc.alpha = 1;
      arc.life = 0;
      arc.maxLife = isCrit ? 18 : 13;
    }

    // หากเป็น Critical เพิ่มคมดาบกากบาทตัดขวางอีกทิศทาง
    if (isCrit) {
      const arcCross = this.allocSlashArc();
      if (arcCross) {
        const len = def.width * 0.8 * scale;
        arcCross.x1 = def.x - len * 0.7;
        arcCross.y1 = def.y + len * 0.6;
        arcCross.x2 = def.x + len * 0.7;
        arcCross.y2 = def.y - len * 0.6;
        arcCross.cx = def.x;
        arcCross.cy = def.y;
        arcCross.color = '#ff9100';
        arcCross.coreColor = '#ffffff';
        arcCross.width = 5 * Math.max(0.8, scale);
        arcCross.alpha = 1;
        arcCross.life = 0;
        arcCross.maxLife = 18;
      }
    }
  }

  /**
   * Phase 2D: Traveling Elemental Projectiles (ลูกไฟ, กระสุนน้ำ, เกล็ดน้ำแข็ง, ใบมีดลม, เข็มพิษ)
   */
  public spawnProjectile(
    attTarget: HTMLElement | string | 'A' | 'B',
    defTargets: Array<HTMLElement | string | 'A' | 'B'> | HTMLElement | string | 'A' | 'B',
    options: {
      element?: string;
      style?: ProjectileStyle;
      durationMs?: number;
      count?: number;
      isCrit?: boolean;
      colorOverride?: Partial<ElementColorPalette>;
    } = {}
  ): void {
    const att = this.getUnitCenter(attTarget);
    if (!att) return;

    const targetList = Array.isArray(defTargets) ? defTargets : [defTargets];
    const resolvedDefs = targetList
      .map(t => this.getUnitCenter(t))
      .filter((c): c is { x: number; y: number; width: number; height: number } => Boolean(c));
    if (resolvedDefs.length === 0) return;

    const elemKey = options.element?.toLowerCase() || 'neutral';
    const colors = this.resolveElementColors(elemKey, options.colorOverride);
    const style: ProjectileStyle =
      options.style ||
      (elemKey === 'fire'
        ? 'fireball'
        : elemKey === 'wind'
          ? 'crescent_blade'
          : elemKey === 'water'
            ? 'water_droplet'
            : elemKey === 'ice'
              ? 'snowflake'
              : elemKey === 'poison'
                ? 'poison_needle'
                : elemKey === 'earth'
                  ? 'rock_boulder'
                  : elemKey === 'plant'
                    ? 'leaf_petal'
                    : elemKey === 'lightning' || elemKey === 'electric'
                      ? 'bolt'
                      : 'orb');
    const duration = Math.max(0.08, (options.durationMs ?? 190) / 1000);
    const volleyCount = Math.max(1, options.count ?? 1);

    for (const def of resolvedDefs) {
      const dirX = def.x >= att.x ? 1 : -1;
      for (let i = 0; i < volleyCount; i++) {
        const pr = this.allocProjectile();
        if (!pr) break;

        const spreadIndex = i - (volleyCount - 1) / 2;
        const x0 = att.x + dirX * (att.width * 0.3);
        const y0 = att.y - att.height * 0.08 + spreadIndex * 14;
        const x1 = def.x - dirX * (def.width * 0.12);
        const y1 = def.y + spreadIndex * 10;
        const arcLift = style === 'bolt' || style === 'crescent_blade' ? spreadIndex * 20 : 26 + spreadIndex * 18;

        pr.style = style;
        pr.x0 = x0;
        pr.y0 = y0;
        pr.x1 = x1;
        pr.y1 = y1;
        pr.cx = (x0 + x1) / 2;
        pr.cy = Math.min(y0, y1) - arcLift;
        pr.x = x0;
        pr.y = y0;
        pr.prevX = x0;
        pr.prevY = y0;
        pr.color = colors.primary;
        pr.secondaryColor = colors.secondary;
        pr.coreColor = options.isCrit ? '#fff59d' : colors.glow;
        pr.radius = (options.isCrit ? 11 : 8.5) - Math.min(2, volleyCount - 1);
        pr.duration = duration;
        pr.seed = Math.random() * 100;
      }
    }
  }

  /**
   * Phase 2E: Elemental Beams, Lightning Strikes, Expanding Waves & Ground Pillars
   */
  public spawnBeamWave(
    attTarget: HTMLElement | string | 'A' | 'B',
    defTargets: Array<HTMLElement | string | 'A' | 'B'> | HTMLElement | string | 'A' | 'B',
    options: {
      element?: string;
      kind?: BeamWaveKind;
      durationMs?: number;
      width?: number;
      colorOverride?: Partial<ElementColorPalette>;
    } = {}
  ): void {
    const att = this.getUnitCenter(attTarget);
    if (!att) return;

    const targetList = Array.isArray(defTargets) ? defTargets : [defTargets];
    const resolvedDefs = targetList
      .map(t => this.getUnitCenter(t))
      .filter((c): c is { x: number; y: number; width: number; height: number } => Boolean(c));
    if (resolvedDefs.length === 0) return;

    const elemKey = options.element?.toLowerCase() || 'neutral';
    const colors = this.resolveElementColors(elemKey, options.colorOverride);
    const kind: BeamWaveKind =
      options.kind ||
      (elemKey === 'lightning' || elemKey === 'electric'
        ? 'lightning'
        : elemKey === 'earth' || elemKey === 'ice' || elemKey === 'plant'
          ? 'pillar'
          : elemKey === 'water' || elemKey === 'wind'
            ? 'wave'
            : 'beam');
    const duration = Math.max(0.16, (options.durationMs ?? 360) / 1000);
    const width = options.width ?? (kind === 'pillar' ? 34 : kind === 'wave' || kind === 'flame_wave' ? 44 : 18);

    if ((kind === 'wave' || kind === 'flame_wave') && resolvedDefs.length > 1) {
      const avgX = resolvedDefs.reduce((s, d) => s + d.x, 0) / resolvedDefs.length;
      const avgY = resolvedDefs.reduce((s, d) => s + d.y, 0) / resolvedDefs.length;
      const minY = Math.min(...resolvedDefs.map(d => d.y));
      const maxY = Math.max(...resolvedDefs.map(d => d.y));
      const bw = this.allocBeamWave();
      if (bw) {
        bw.kind = kind;
        bw.x0 = att.x;
        bw.y0 = att.y;
        bw.x1 = avgX;
        bw.y1 = avgY;
        bw.color = colors.primary;
        bw.secondaryColor = colors.secondary;
        bw.coreColor = colors.glow;
        bw.width = Math.max(width, (maxY - minY) * 0.45 + 32);
        bw.duration = duration;
        bw.seed = Math.random() * 100;
      }
      return;
    }

    const dirX = resolvedDefs[0].x >= att.x ? 1 : -1;
    for (const def of resolvedDefs) {
      const bw = this.allocBeamWave();
      if (!bw) break;
      bw.kind = kind;
      bw.x0 = att.x + dirX * (att.width * 0.25);
      bw.y0 = att.y - att.height * 0.08;
      bw.x1 = def.x;
      bw.y1 = def.y;
      bw.color = colors.primary;
      bw.secondaryColor = colors.secondary;
      bw.coreColor = colors.glow;
      bw.width = width;
      bw.duration = duration;
      bw.seed = Math.random() * 100;
    }
  }

  /**
   * Phase 2F: Heavy Earth Crush & Ground Fissure Shockwave (สกิลกระแทกหนักและทุบพื้น)
   */
  public spawnHeavyCrush(
    defTarget: HTMLElement | string | 'A' | 'B',
    element: string = 'earth',
    colorOverride?: Partial<ElementColorPalette>
  ): void {
    const center = this.getUnitCenter(defTarget);
    if (!center) return;

    const colors = this.resolveElementColors(element, colorOverride);
    const footY = center.y + center.height * 0.28;

    for (let r = 0; r < 2; r++) {
      const ring = this.allocParticle();
      if (!ring) break;
      ring.type = 'shockwave';
      ring.x = center.x;
      ring.y = footY;
      ring.radius = 12 + r * 14;
      ring.radiusEnd = center.width * (1.05 + r * 0.4);
      ring.color = r === 0 ? colors.glow : colors.primary;
      ring.lineWidth = 4 - r;
      ring.alpha = 0.95;
      ring.alphaDecay = 0.045;
      ring.life = 0;
      ring.maxLife = 22 + r * 5;
      ring.blendMode = 'lighter';
    }

    for (let i = 0; i < 20; i++) {
      const p = this.allocParticle();
      if (!p) break;
      const side = Math.random() > 0.5 ? 1 : -1;
      p.type = i % 3 === 0 ? 'hex' : 'spark';
      p.x = center.x + (Math.random() - 0.5) * (center.width * 0.65);
      p.y = footY;
      p.vx = side * (1.2 + Math.random() * 3.8);
      p.vy = -3.6 - Math.random() * 4.2;
      p.ay = 0.3;
      p.radius = 2.6 + Math.random() * 2.5;
      p.lineWidth = 2;
      p.color = Math.random() > 0.45 ? colors.secondary : colors.primary;
      p.alpha = 0.95;
      p.alphaDecay = 0.042;
      p.life = 0;
      p.maxLife = 24;
      p.blendMode = 'lighter';
    }
  }

  /**
   * Phase 2G: เอฟเฟกต์กระทบ/ร่ายเฉพาะสกิล (เขี้ยวขย้ำ, กรงเล็บ 3 คม, ระฆังทอง, กระจกยาตะ, ระเบิดควัน, กับดัก)
   */
  public spawnSpecialImpact(
    attTarget: HTMLElement | string | 'A' | 'B',
    defTarget: HTMLElement | string | 'A' | 'B',
    options: {
      style: SpecialImpactStyle;
      element?: string;
      durationMs?: number;
      colorOverride?: Partial<ElementColorPalette>;
    }
  ): void {
    const att = this.getUnitCenter(attTarget);
    const def = this.getUnitCenter(defTarget);
    if (!def) return;

    const se = this.allocSpecialEffect();
    if (!se) return;

    const colors = this.resolveElementColors(options.element, options.colorOverride);
    se.style = options.style;
    se.x = def.x;
    se.y = def.y;
    se.width = def.width;
    se.height = def.height;
    se.dirX = att && att.x <= def.x ? 1 : -1;
    se.color = colors.primary;
    se.secondaryColor = colors.secondary;
    se.coreColor = colors.glow;
    se.duration = Math.max(0.18, (options.durationMs ?? 420) / 1000);
    se.seed = Math.random() * 100;
  }

  /**
   * Phase 2B: Hit Impact Spark & Shockwave (ประกายไฟปะทะและคลื่นกระแทก)
   */
  public spawnHitSpark(
    defTarget: HTMLElement | string | 'A' | 'B',
    mode: 'normal' | 'crit' | 'guard' = 'normal',
    element?: string
  ): void {
    const center = this.getUnitCenter(defTarget);
    if (!center) return;

    const colors = ELEMENT_CANVAS_COLORS[element?.toLowerCase() || 'neutral'] || ELEMENT_CANVAS_COLORS.neutral;
    const isCrit = mode === 'crit';
    const isGuard = mode === 'guard';

    // 1. คลื่นกระแทกทรงกลม (Shockwave Ring)
    const shock = this.allocParticle();
    if (shock) {
      shock.type = 'shockwave';
      shock.x = center.x;
      shock.y = center.y;
      shock.vx = 0;
      shock.vy = 0;
      shock.radius = 8;
      shock.radiusEnd = isCrit ? center.width * 1.1 : center.width * 0.75;
      shock.color = isCrit ? '#ff3d00' : isGuard ? '#00e5ff' : colors.glow;
      shock.lineWidth = isCrit ? 4 : 2.5;
      shock.alpha = 1;
      shock.alphaDecay = isCrit ? 0.045 : 0.06;
      shock.life = 0;
      shock.maxLife = isCrit ? 22 : 16;
      shock.blendMode = 'lighter';
    }

    // 2. ฝูงประกายไฟระเบิดพุ่งกระจาย (Sparks Fountain)
    const sparkCount = isCrit ? 42 : isGuard ? 28 : 24;
    for (let i = 0; i < sparkCount; i++) {
      const p = this.allocParticle();
      if (!p) break;

      const angle = Math.random() * Math.PI * 2;
      const speed = (isCrit ? 4.5 : 2.5) + Math.random() * (isCrit ? 6.5 : 4.0);

      p.type = isGuard ? 'hex' : isCrit ? 'star' : 'spark';
      p.x = center.x + (Math.random() - 0.5) * 12;
      p.y = center.y + (Math.random() - 0.5) * 12;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.ax = 0;
      p.ay = 0.15; // แรงโน้มถ่วงเบาๆ

      p.radius = isCrit ? 3.5 + Math.random() * 2 : 2.0 + Math.random() * 1.5;
      p.radiusEnd = 0.5;
      p.lineWidth = isCrit ? 2.5 : 1.5;
      p.color = isCrit
        ? Math.random() > 0.4
          ? '#ff1744'
          : '#ffea00'
        : isGuard
          ? Math.random() > 0.3
            ? '#00e5ff'
            : '#ffffff'
          : Math.random() > 0.5
            ? colors.primary
            : colors.glow;

      p.alpha = 1;
      p.alphaDecay = isCrit ? 0.038 : 0.052;
      p.life = 0;
      p.maxLife = isCrit ? 26 : 18;
      p.blendMode = 'lighter';
    }

    // 3. กระพริบหน้าจอเมื่อติดคริติคอล
    if (isCrit) {
      this.triggerScreenFlash('#ffeb3b', 0.35);
    }
  }

  /**
   * Phase 2C: Dodge Evade Wind Streaks (เส้นสายลมเมื่อเป้าหมายหลบหลีกการโจมตีได้)
   */
  public spawnDodgeTrail(
    defTarget: HTMLElement | string | 'A' | 'B',
    evadeDirX: number = 1
  ): void {
    const center = this.getUnitCenter(defTarget);
    if (!center) return;

    const dir = evadeDirX >= 0 ? 1 : -1;
    for (let i = 0; i < 10; i++) {
      const p = this.allocParticle();
      if (!p) break;

      p.type = 'streak';
      p.x = center.x + (Math.random() - 0.5) * (center.width * 0.35);
      p.y = center.y + (Math.random() - 0.5) * (center.height * 0.65);
      p.vx = dir * (2.6 + Math.random() * 2.8);
      p.vy = -0.35 + (Math.random() - 0.5) * 0.6;
      p.radius = 2;
      p.lineWidth = 1.6 + Math.random() * 1.2;
      p.color = Math.random() > 0.35 ? '#e0f7fa' : '#ffffff';
      p.alpha = 0.85;
      p.alphaDecay = 0.055;
      p.life = 0;
      p.maxLife = 18;
      p.blendMode = 'lighter';
    }
  }

  /**
   * Phase 3: Self-Buff, Heal, SP, Item & Shield Particles
   * เอฟเฟกต์ 3 ชั้น: วงแหวนแสงพื้น (Ground Halo) + ลำแสงส่องขึ้น (Light Shafts) + ละอองฝุ่นเรืองแสงและประกายดาว
   */
  public spawnBuffParticles(
    target: HTMLElement | string | 'A' | 'B',
    type: BuffFxTheme = 'buff'
  ): void {
    const center = this.getUnitCenter(target);
    if (!center) return;

    const footY = center.y + center.height * 0.38;
    const baseW = Math.max(54, center.width);
    const baseH = Math.max(68, center.height);

    const spawnHalo = (color: string, maxR: number, lineWidth = 2.4) => {
      const halo = this.allocParticle();
      if (!halo) return;
      halo.type = 'ground_halo';
      halo.x = center.x;
      halo.y = footY;
      halo.vx = 0;
      halo.vy = 0;
      halo.radius = Math.max(14, baseW * 0.24);
      halo.radiusEnd = maxR;
      halo.color = color;
      halo.lineWidth = lineWidth;
      halo.alpha = 0.82;
      halo.alphaDecay = 0.022;
      halo.life = 0;
      halo.maxLife = 36;
      halo.blendMode = 'lighter';
    };

    const spawnShafts = (
      count: number,
      colors: string[],
      coreColor: string,
      opts?: { widthScale?: number; heightScale?: number; alpha?: number }
    ) => {
      const widthScale = opts?.widthScale ?? 1;
      const heightScale = opts?.heightScale ?? 1;
      const alpha = opts?.alpha ?? 0.56;
      for (let i = 0; i < count; i++) {
        const shaft = this.allocParticle();
        if (!shaft) break;
        const spread = count === 1 ? 0 : (i / (count - 1) - 0.5) * (baseW * 0.68);
        const isCenter = Math.abs(spread) < baseW * 0.14;
        shaft.type = 'light_shaft';
        shaft.x = center.x + spread + (Math.random() - 0.5) * 6;
        shaft.y = footY + (Math.random() - 0.5) * 6;
        shaft.vx = 0;
        shaft.vy = -(0.65 + Math.random() * 0.55);
        shaft.radius = (isCenter ? 11 : 6 + Math.random() * 4) * widthScale;
        shaft.length = baseH * (isCenter ? 1.18 : 0.85 + Math.random() * 0.28) * heightScale;
        shaft.color = colors[i % colors.length];
        shaft.colorEnd = coreColor;
        shaft.alpha = isCenter ? alpha : alpha * 0.8;
        shaft.alphaDecay = 0.004; // ใช้ bell-curve fade ใน render()
        shaft.life = 0;
        shaft.maxLife = 34 + Math.floor(Math.random() * 10);
        shaft.blendMode = 'lighter';
      }
    };

    const spawnDustMotes = (
      count: number,
      colors: string[],
      coreColor: string,
      opts?: { speedMin?: number; speedMax?: number; sizeMin?: number; sizeMax?: number }
    ) => {
      const speedMin = opts?.speedMin ?? 1.05;
      const speedMax = opts?.speedMax ?? 2.35;
      const sizeMin = opts?.sizeMin ?? 2.0;
      const sizeMax = opts?.sizeMax ?? 4.0;
      for (let i = 0; i < count; i++) {
        const p = this.allocParticle();
        if (!p) break;
        p.type = 'mote';
        p.x = center.x + (Math.random() - 0.5) * (baseW * 0.82);
        p.y = footY - Math.random() * (baseH * 0.42);
        p.vx = (Math.random() - 0.5) * 0.45;
        p.vy = -(speedMin + Math.random() * (speedMax - speedMin));
        p.ay = -0.015;
        p.radius = sizeMin + Math.random() * (sizeMax - sizeMin);
        p.radiusEnd = 0.5;
        p.color = colors[i % colors.length];
        p.colorEnd = coreColor;
        p.rotation = Math.random() * Math.PI * 2;
        p.alpha = 0.88;
        p.alphaDecay = 0.02;
        p.life = 0;
        p.maxLife = 38 + Math.floor(Math.random() * 14);
        p.blendMode = 'lighter';
      }
    };

    const spawnTwinkleStars = (count: number, colors: string[]) => {
      for (let i = 0; i < count; i++) {
        const p = this.allocParticle();
        if (!p) break;
        p.type = 'star';
        p.x = center.x + (Math.random() - 0.5) * (baseW * 0.78);
        p.y = footY - Math.random() * (baseH * 0.55);
        p.vx = (Math.random() - 0.5) * 0.4;
        p.vy = -(1.1 + Math.random() * 1.4);
        p.radius = 2.4 + Math.random() * 2.2;
        p.color = colors[i % colors.length];
        p.rotation = Math.random() * Math.PI;
        p.rotationSpeed = (Math.random() > 0.5 ? 1 : -1) * (0.06 + Math.random() * 0.08);
        p.alpha = 0.95;
        p.alphaDecay = 0.024;
        p.life = 0;
        p.maxLife = 36 + Math.floor(Math.random() * 10);
        p.blendMode = 'lighter';
      }
    };

    if (type === 'sp') {
      // 💧 พักหายใจ / เพิ่ม SP (Azure-Cyan Mana Uplift)
      spawnHalo('#38bdf8', baseW * 0.62, 2.2);
      spawnShafts(3, ['#0ea5e9', '#38bdf8', '#7dd3fc'], '#e0f2fe', { widthScale: 0.95, alpha: 0.52 });
      spawnDustMotes(22, ['#38bdf8', '#7dd3fc', '#bae6fd'], '#ffffff', { speedMin: 1.0, speedMax: 2.2 });
      spawnTwinkleStars(8, ['#e0f2fe', '#7dd3fc', '#ffffff']);
    } else if (type === 'heal') {
      // 💚 ฟื้นฟู HP / Regen (Emerald-Mint Sanctuary Light)
      spawnHalo('#4ade80', baseW * 0.66, 2.4);
      spawnShafts(3, ['#22c55e', '#4ade80', '#86efac'], '#fef9c3', { widthScale: 1.05, alpha: 0.54 });
      spawnDustMotes(18, ['#4ade80', '#69f0ae', '#bbf7d0', '#fef08a'], '#ffffff', { speedMin: 0.95, speedMax: 2.0 });
      spawnTwinkleStars(6, ['#fef08a', '#bbf7d0']);
      for (let i = 0; i < 8; i++) {
        const p = this.allocParticle();
        if (!p) break;
        p.type = 'cross';
        p.x = center.x + (Math.random() - 0.5) * (baseW * 0.72);
        p.y = footY - Math.random() * (baseH * 0.45);
        p.vx = (Math.random() - 0.5) * 0.45;
        p.vy = -(1.3 + Math.random() * 1.4);
        p.radius = 3.5 + Math.random() * 1.8;
        p.color = i % 2 === 0 ? '#69f0ae' : '#dcfce7';
        p.lineWidth = 2;
        p.alpha = 0.94;
        p.alphaDecay = 0.023;
        p.life = 0;
        p.maxLife = 40;
        p.blendMode = 'lighter';
      }
    } else if (type === 'shield') {
      // 🛡️ เกราะป้องกัน / สะท้อน (Crystalline Aegis Halo)
      spawnHalo('#22d3ee', baseW * 0.68, 2.6);
      spawnShafts(2, ['#06b6d4', '#67e8f9'], '#ecfeff', { widthScale: 0.9, heightScale: 0.92, alpha: 0.44 });
      spawnDustMotes(14, ['#22d3ee', '#67e8f9', '#bae6fd'], '#ffffff', { speedMin: 0.8, speedMax: 1.7 });
      for (let i = 0; i < 14; i++) {
        const p = this.allocParticle();
        if (!p) break;
        const angle = (Math.PI * 2 * i) / 14;
        const dist = baseW * 0.42;
        p.type = 'hex';
        p.x = center.x + Math.cos(angle) * dist;
        p.y = center.y + Math.sin(angle) * (dist * 0.58);
        p.vx = Math.cos(angle) * 0.45;
        p.vy = Math.sin(angle) * 0.25 - 0.55;
        p.radius = 4.5 + Math.random() * 2.8;
        p.color = i % 2 === 0 ? '#22d3ee' : '#a5f3fc';
        p.lineWidth = 1.7;
        p.rotationSpeed = 0.04;
        p.alpha = 0.88;
        p.alphaDecay = 0.026;
        p.life = 0;
        p.maxLife = 36;
        p.blendMode = 'lighter';
      }
    } else if (type === 'cleanse') {
      // 🧼 ล้างสถานะ (Pure White-Gold Purification Beam)
      spawnHalo('#fef08a', baseW * 0.7, 2.4);
      spawnShafts(3, ['#fde047', '#fef9c3', '#ffffff'], '#ffffff', { widthScale: 1.1, heightScale: 1.15, alpha: 0.62 });
      spawnDustMotes(16, ['#fef08a', '#ffffff', '#e0f2fe'], '#ffffff', { speedMin: 1.1, speedMax: 2.3 });
      for (let i = 0; i < 16; i++) {
        const p = this.allocParticle();
        if (!p) break;
        const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.2;
        const spd = 1.5 + Math.random() * 2.4;
        p.type = 'star';
        p.x = center.x;
        p.y = center.y;
        p.vx = Math.cos(angle) * spd;
        p.vy = Math.sin(angle) * spd - 0.6;
        p.radius = 3.0 + Math.random() * 2.2;
        p.color = i % 2 === 0 ? '#ffffff' : '#fef08a';
        p.rotationSpeed = 0.1;
        p.alpha = 0.98;
        p.alphaDecay = 0.03;
        p.life = 0;
        p.maxLife = 34;
        p.blendMode = 'lighter';
      }
    } else if (type === 'item') {
      // 🎒 ยุทธภัณฑ์ติดตัว / ไอเท็มต่อสู้ (Amber-Violet Arcane Sparkle)
      spawnHalo('#c084fc', baseW * 0.66, 2.4);
      spawnShafts(3, ['#a855f7', '#fbbf24', '#c084fc'], '#fef3c7', { widthScale: 1.0, alpha: 0.56 });
      spawnDustMotes(22, ['#c084fc', '#e9d5ff', '#fbbf24', '#fde68a'], '#ffffff', { speedMin: 1.1, speedMax: 2.3 });
      spawnTwinkleStars(10, ['#fde68a', '#d8b4fe', '#ffffff']);
    } else if (type === 'enrage') {
      // 🩸 ศัตรูเข้าสู่โหมดคลั่ง (Crimson Surge)
      spawnHalo('#ef4444', baseW * 0.72, 2.8);
      spawnShafts(4, ['#dc2626', '#ef4444', '#f97316'], '#fee2e2', { widthScale: 1.15, heightScale: 1.15, alpha: 0.65 });
      spawnDustMotes(22, ['#ef4444', '#f97316', '#fca5a5'], '#fff1f2', { speedMin: 1.4, speedMax: 2.8 });
    } else {
      // ⬆️ บัพสเตตัส / พลังแฝงทั่วไป (Golden Radiant Ascension)
      spawnHalo('#fbbf24', baseW * 0.66, 2.4);
      spawnShafts(4, ['#f59e0b', '#fbbf24', '#fde68a'], '#ffffff', { widthScale: 1.0, alpha: 0.56 });
      spawnDustMotes(20, ['#fbbf24', '#fcd34d', '#fef08a'], '#ffffff', { speedMin: 1.1, speedMax: 2.4 });
      spawnTwinkleStars(10, ['#fef08a', '#fbbf24', '#ffffff']);
    }
  }

  /**
   * Phase 4: Debuff & Status CC Particles (หมอกมืดกดทับ, ดาวมึนงง, เกล็ดน้ำแข็งแช่แข็ง)
   */
  public spawnDebuffParticles(
    target: HTMLElement | string | 'A' | 'B',
    statusType: string = 'debuff'
  ): void {
    const center = this.getUnitCenter(target);
    if (!center) return;

    if (statusType === 'stun') {
      // ดาวสีทองหมุนวนเหนือศีรษะ (Dizzy Stars)
      for (let i = 0; i < 6; i++) {
        const p = this.allocParticle();
        if (!p) break;

        const startAngle = (Math.PI * 2 * i) / 6;
        p.type = 'star';
        p.x = center.x + Math.cos(startAngle) * (center.width * 0.35);
        p.y = center.y - center.height * 0.45;
        p.vx = -Math.sin(startAngle) * 1.8;
        p.vy = Math.cos(startAngle) * 0.6;
        p.radius = 4;
        p.color = '#ffeb3b';
        p.alpha = 1;
        p.alphaDecay = 0.02;
        p.life = 0;
        p.maxLife = 45;
        p.blendMode = 'lighter';
      }
    } else if (statusType === 'freeze') {
      // เกล็ดน้ำแข็งพุ่งจากพื้นขึ้นมาเกาะกุม
      for (let i = 0; i < 22; i++) {
        const p = this.allocParticle();
        if (!p) break;

        p.type = 'star';
        p.x = center.x + (Math.random() - 0.5) * (center.width * 0.7);
        p.y = center.y + center.height * 0.4 - Math.random() * 15;
        p.vx = (Math.random() - 0.5) * 0.5;
        p.vy = -0.8 - Math.random() * 1.4;
        p.radius = 3 + Math.random() * 3;
        p.color = '#80deea';
        p.alpha = 0.9;
        p.alphaDecay = 0.025;
        p.life = 0;
        p.maxLife = 38;
        p.blendMode = 'lighter';
      }
    } else if (statusType === 'burn') {
      // เปลวไฟปะทุขึ้นจากตัว
      for (let i = 0; i < 22; i++) {
        const p = this.allocParticle();
        if (!p) break;

        p.type = 'circle';
        p.x = center.x + (Math.random() - 0.5) * (center.width * 0.6);
        p.y = center.y + (Math.random() - 0.5) * (center.height * 0.5);
        p.vx = (Math.random() - 0.5) * 0.8;
        p.vy = -1.8 - Math.random() * 2.2;
        p.radius = 3 + Math.random() * 3;
        p.color = Math.random() > 0.4 ? '#ff5722' : '#ffab00';
        p.alpha = 0.9;
        p.alphaDecay = 0.035;
        p.life = 0;
        p.maxLife = 28;
        p.blendMode = 'lighter';
      }
    } else if (statusType === 'poison') {
      // ฟองไอพิษสีม่วง-เขียวลอยขึ้น
      for (let i = 0; i < 20; i++) {
        const p = this.allocParticle();
        if (!p) break;

        p.type = 'circle';
        p.x = center.x + (Math.random() - 0.5) * (center.width * 0.6);
        p.y = center.y + center.height * 0.3 - Math.random() * 15;
        p.vx = (Math.random() - 0.5) * 0.5;
        p.vy = -1.2 - Math.random() * 1.5;
        p.radius = 3.5 + Math.random() * 3.5;
        p.color = Math.random() > 0.5 ? '#ab47bc' : '#66bb6a';
        p.alpha = 0.85;
        p.alphaDecay = 0.028;
        p.life = 0;
        p.maxLife = 34;
        p.blendMode = 'lighter';
      }
    } else {
      // ดีบัฟทั่วไป: ลำแสงกดทับและละอองหมอกสีแดง-ม่วงเข้มลอยกดลงมาอย่างนุ่มนวล
      const baseW = Math.max(54, center.width);
      const baseH = Math.max(68, center.height);
      const topY = center.y - baseH * 0.48;
      for (let i = 0; i < 3; i++) {
        const shaft = this.allocParticle();
        if (!shaft) break;
        const spread = (i - 1) * (baseW * 0.28);
        shaft.type = 'light_shaft';
        shaft.x = center.x + spread;
        shaft.y = topY;
        shaft.vx = 0;
        shaft.vy = 0.85 + Math.random() * 0.45;
        shaft.radius = i === 1 ? 10 : 6;
        shaft.length = baseH * 0.92;
        shaft.color = i % 2 === 0 ? '#9333ea' : '#dc2626';
        shaft.colorEnd = '#fca5a5';
        shaft.alpha = 0.46;
        shaft.alphaDecay = 0.005;
        shaft.life = 0;
        shaft.maxLife = 32;
        shaft.blendMode = 'lighter';
      }
      for (let i = 0; i < 20; i++) {
        const p = this.allocParticle();
        if (!p) break;

        p.type = 'mote';
        p.x = center.x + (Math.random() - 0.5) * (baseW * 0.72);
        p.y = topY + Math.random() * (baseH * 0.35);
        p.vx = (Math.random() - 0.5) * 0.45;
        p.vy = 1.15 + Math.random() * 1.45;
        p.radius = 2.4 + Math.random() * 2.4;
        p.radiusEnd = 0.6;
        p.color = Math.random() > 0.45 ? '#ef4444' : '#9333ea';
        p.colorEnd = '#fecaca';
        p.rotation = Math.random() * Math.PI * 2;
        p.alpha = 0.85;
        p.alphaDecay = 0.025;
        p.life = 0;
        p.maxLife = 34;
        p.blendMode = 'lighter';
      }
    }
  }

  /**
   * Phase 3A: วงแสงสปอตไลท์และรูนออร่าพุ่งขึ้นสำหรับท่าไม้ตาย (Ultimate Spotlight)
   */
  public spawnUltimateSpotlight(
    casterTarget: HTMLElement | string | 'A' | 'B',
    element: string = 'neutral'
  ): void {
    const center = this.getUnitCenter(casterTarget);
    if (!center) return;

    const colors = ELEMENT_CANVAS_COLORS[element.toLowerCase()] || ELEMENT_CANVAS_COLORS.neutral;
    this.spotlightX = center.x;
    this.spotlightY = center.y;
    this.spotlightRadius = Math.max(88, center.width * 0.92);
    this.spotlightColor = colors.primary;
    this.spotlightAlpha = 0.88;

    // Double expanding focus rings around caster
    for (let r = 0; r < 2; r++) {
      const ring = this.allocParticle();
      if (!ring) break;
      ring.type = 'shockwave';
      ring.x = center.x;
      ring.y = center.y;
      ring.radius = Math.max(24, center.width * (0.45 + r * 0.16));
      ring.radiusEnd = center.width * (1.28 + r * 0.35);
      ring.color = r === 0 ? colors.glow : colors.primary;
      ring.lineWidth = r === 0 ? 3.2 : 2.2;
      ring.alpha = 0.92;
      ring.alphaDecay = 0.036;
      ring.life = 0;
      ring.maxLife = 28 + r * 6;
      ring.blendMode = 'lighter';
    }

    // Rising elemental spire sparks & rune stars
    const footY = center.y + center.height * 0.3;
    for (let i = 0; i < 22; i++) {
      const p = this.allocParticle();
      if (!p) break;
      p.type = i % 3 === 0 ? 'star' : 'spark';
      p.x = center.x + (Math.random() - 0.5) * (center.width * 0.78);
      p.y = footY - Math.random() * (center.height * 0.35);
      p.vx = (Math.random() - 0.5) * 0.7;
      p.vy = -2.4 - Math.random() * 2.8;
      p.ay = -0.04;
      p.radius = 2.6 + Math.random() * 2.6;
      p.lineWidth = 2;
      p.rotationSpeed = i % 3 === 0 ? 0.12 : 0;
      p.color = i % 2 === 0 ? colors.glow : colors.primary;
      p.alpha = 0.96;
      p.alphaDecay = 0.034;
      p.life = 0;
      p.maxLife = 28;
      p.blendMode = 'lighter';
    }
  }

  /**
   * Phase 0 Signature Engine: ระเบิดบรรยากาศ Domain เต็มสนามสำหรับท่าไม้ตายระดับ S และ SS
   */
  public spawnSignatureDomainBurst(
    domainStyle: string,
    primaryColor: string,
    glowColor: string,
    intensity: number = 1.2
  ): void {
    const w = this.width || 640;
    const h = this.height || 360;
    const count = Math.min(68, Math.max(20, Math.round(34 * intensity)));

    // Subtle colored flash for Mythic/Grand Ultimates
    this.flashColor = glowColor;
    this.flashAlpha = Math.min(0.42, 0.22 * intensity);

    for (let i = 0; i < count; i++) {
      const p = this.allocParticle();
      if (!p) break;
      p.life = 0;
      p.blendMode = 'lighter';

      if (domainStyle === 'hellfire') {
        // Rising crimson-violet Tartarus flames & embers across the arena
        p.type = i % 3 === 0 ? 'star' : 'spark';
        p.x = Math.random() * w;
        p.y = h * (0.65 + Math.random() * 0.38);
        p.vx = (Math.random() - 0.5) * 1.4;
        p.vy = -2.8 - Math.random() * 3.8;
        p.ay = -0.05;
        p.radius = 3 + Math.random() * 4;
        p.color = i % 2 === 0 ? primaryColor : glowColor;
        p.alpha = 0.92;
        p.alphaDecay = 0.022;
        p.maxLife = 42;
      } else if (domainStyle === 'radiant_feathers') {
        // Falling golden-white sacred feathers / stars from the sky
        p.type = i % 2 === 0 ? 'star' : 'circle';
        p.x = Math.random() * w;
        p.y = -12 + Math.random() * (h * 0.35);
        p.vx = (Math.random() - 0.5) * 1.6;
        p.vy = 1.4 + Math.random() * 2.2;
        p.ay = 0.01;
        p.rotationSpeed = 0.14;
        p.radius = 3.2 + Math.random() * 3.5;
        p.color = i % 3 === 0 ? '#ffffff' : i % 2 === 0 ? glowColor : primaryColor;
        p.alpha = 0.95;
        p.alphaDecay = 0.02;
        p.maxLife = 46;
      } else if (domainStyle === 'siren_chorus' || domainStyle === 'abyssal_tide') {
        // Sweeping moonlit ocean ripples & pearl bubbles
        p.type = i % 4 === 0 ? 'ring' : 'circle';
        p.x = Math.random() * w;
        p.y = h * (0.25 + Math.random() * 0.7);
        p.vx = (domainStyle === 'abyssal_tide' ? 2.6 : 1.2) * (Math.random() > 0.5 ? 1 : -1);
        p.vy = -1.2 - Math.random() * 1.8;
        p.radius = p.type === 'ring' ? 8 : 3 + Math.random() * 3.5;
        p.radiusEnd = p.type === 'ring' ? 38 : p.radius;
        p.lineWidth = 2;
        p.color = i % 2 === 0 ? glowColor : primaryColor;
        p.alpha = 0.88;
        p.alphaDecay = 0.022;
        p.maxLife = 42;
      } else if (domainStyle === 'fortress_quake') {
        // Rising obsidian/golden earth hex monolith shards
        p.type = 'hex';
        p.x = Math.random() * w;
        p.y = h * (0.7 + Math.random() * 0.3);
        p.vx = (Math.random() - 0.5) * 1.1;
        p.vy = -2.2 - Math.random() * 3.0;
        p.ay = 0.06;
        p.rotationSpeed = (Math.random() - 0.5) * 0.2;
        p.radius = 4 + Math.random() * 4.5;
        p.color = i % 2 === 0 ? primaryColor : glowColor;
        p.alpha = 0.9;
        p.alphaDecay = 0.024;
        p.maxLife = 38;
      } else {
        // Wild roar / Elemental surge radiating from center
        const angle = (Math.PI * 2 * i) / count;
        p.type = i % 2 === 0 ? 'spark' : 'star';
        p.x = w * 0.5 + Math.cos(angle) * 28;
        p.y = h * 0.52 + Math.sin(angle) * 20;
        p.vx = Math.cos(angle) * (3.2 + Math.random() * 3.0);
        p.vy = Math.sin(angle) * (2.2 + Math.random() * 2.4);
        p.radius = 3 + Math.random() * 3.5;
        p.color = i % 2 === 0 ? primaryColor : glowColor;
        p.alpha = 0.92;
        p.alphaDecay = 0.026;
        p.maxLife = 34;
      }
    }
  }

  /**
   * Phase 0 Signature Engine: วงแหวนรูนเวทและดาวแฉกใต้เท้า/รอบเป้าหมาย
   */
  public spawnSignatureRuneSigil(
    target: HTMLElement | string | 'A' | 'B',
    primaryColor: string,
    glowColor: string,
    scale: number = 1.15
  ): void {
    const center = this.getUnitCenter(target);
    if (!center) return;

    const baseR = Math.max(26, center.width * 0.42 * scale);
    for (let r = 0; r < 2; r++) {
      const ring = this.allocParticle();
      if (!ring) break;
      ring.type = 'shockwave';
      ring.x = center.x;
      ring.y = center.y + center.height * 0.14;
      ring.radius = baseR * (0.45 + r * 0.22);
      ring.radiusEnd = baseR * (1.45 + r * 0.4);
      ring.color = r === 0 ? glowColor : primaryColor;
      ring.lineWidth = r === 0 ? 3.2 : 2.0;
      ring.alpha = 0.94;
      ring.alphaDecay = 0.03;
      ring.life = 0;
      ring.maxLife = 30 + r * 6;
      ring.blendMode = 'lighter';
    }

    for (let i = 0; i < 12; i++) {
      const p = this.allocParticle();
      if (!p) break;
      const angle = (Math.PI * 2 * i) / 12;
      p.type = i % 2 === 0 ? 'star' : 'hex';
      p.x = center.x + Math.cos(angle) * baseR * 0.8;
      p.y = center.y + Math.sin(angle) * baseR * 0.45;
      p.vx = Math.cos(angle) * 1.4;
      p.vy = -1.6 - Math.random() * 1.6;
      p.rotationSpeed = 0.16;
      p.radius = 2.8 + Math.random() * 2.2;
      p.color = i % 2 === 0 ? glowColor : primaryColor;
      p.alpha = 0.95;
      p.alphaDecay = 0.032;
      p.life = 0;
      p.maxLife = 28;
      p.blendMode = 'lighter';
    }
  }

  /**
   * Phase 3B: เอฟเฟกต์สลายพลังเมื่อยูนิตหมดสภาพ (Dramatic KO Soul & Shatter Burst)
   */
  public spawnKoBurst(
    target: HTMLElement | string | 'A' | 'B',
    element: string = 'neutral'
  ): void {
    const center = this.getUnitCenter(target);
    if (!center) return;

    const colors = ELEMENT_CANVAS_COLORS[element.toLowerCase()] || ELEMENT_CANVAS_COLORS.neutral;

    const fadeRing = this.allocParticle();
    if (fadeRing) {
      fadeRing.type = 'ring';
      fadeRing.x = center.x;
      fadeRing.y = center.y;
      fadeRing.radius = Math.max(16, center.width * 0.25);
      fadeRing.radiusEnd = center.width * 1.15;
      fadeRing.color = colors.secondary;
      fadeRing.lineWidth = 2.5;
      fadeRing.alpha = 0.85;
      fadeRing.alphaDecay = 0.032;
      fadeRing.life = 0;
      fadeRing.maxLife = 28;
      fadeRing.blendMode = 'lighter';
    }

    for (let i = 0; i < 24; i++) {
      const p = this.allocParticle();
      if (!p) break;
      const isWisp = i % 2 === 0;
      p.type = isWisp ? 'circle' : 'hex';
      p.x = center.x + (Math.random() - 0.5) * (center.width * 0.58);
      p.y = center.y + (Math.random() - 0.5) * (center.height * 0.52);
      p.vx = (Math.random() - 0.5) * (isWisp ? 1.2 : 3.2);
      p.vy = isWisp ? -1.4 - Math.random() * 1.9 : -0.8 + (Math.random() - 0.5) * 2.4;
      p.ay = isWisp ? -0.02 : 0.06;
      p.radius = isWisp ? 3.5 + Math.random() * 3.5 : 2.5 + Math.random() * 2.2;
      p.rotationSpeed = isWisp ? 0 : (Math.random() - 0.5) * 0.18;
      p.color = i % 3 === 0 ? '#e0e0e0' : i % 2 === 0 ? colors.secondary : colors.primary;
      p.alpha = 0.9;
      p.alphaDecay = 0.028;
      p.life = 0;
      p.maxLife = 34;
      p.blendMode = 'lighter';
    }
  }

  /**
   * Phase 3C: ลำแสงและวงเวทอัญเชิญยูนิตสำรองลงสนาม (Tag Swap Summon Column)
   */
  public spawnSwapSummon(
    target: HTMLElement | string | 'A' | 'B',
    element: string = 'neutral'
  ): void {
    const center = this.getUnitCenter(target);
    if (!center) return;

    const colors = ELEMENT_CANVAS_COLORS[element.toLowerCase()] || ELEMENT_CANVAS_COLORS.gold;
    const footY = center.y + center.height * 0.28;

    const groundRing = this.allocParticle();
    if (groundRing) {
      groundRing.type = 'shockwave';
      groundRing.x = center.x;
      groundRing.y = footY;
      groundRing.radius = 12;
      groundRing.radiusEnd = center.width * 0.95;
      groundRing.color = colors.glow;
      groundRing.lineWidth = 3;
      groundRing.alpha = 0.95;
      groundRing.alphaDecay = 0.04;
      groundRing.life = 0;
      groundRing.maxLife = 24;
      groundRing.blendMode = 'lighter';
    }

    for (let i = 0; i < 18; i++) {
      const p = this.allocParticle();
      if (!p) break;
      p.type = i % 3 === 0 ? 'star' : 'spark';
      p.x = center.x + (Math.random() - 0.5) * (center.width * 0.6);
      p.y = footY - Math.random() * 14;
      p.vx = (Math.random() - 0.5) * 0.9;
      p.vy = -2.6 - Math.random() * 2.5;
      p.radius = 2.5 + Math.random() * 2.4;
      p.lineWidth = 2;
      p.rotationSpeed = i % 3 === 0 ? 0.1 : 0;
      p.color = i % 2 === 0 ? colors.glow : colors.primary;
      p.alpha = 0.95;
      p.alphaDecay = 0.042;
      p.life = 0;
      p.maxLife = 24;
      p.blendMode = 'lighter';
    }
  }

  /**
   * กระพริบหน้าจอเต็มพื้นที่ Canvas ชั่วขณะ
   */
  public triggerScreenFlash(color: string = '#ffffff', alpha: number = 0.35): void {
    this.flashColor = color;
    this.flashAlpha = alpha;
  }
}

// Global Singleton Instance
export const arenaCanvas = new ArenaCanvasController();

/**
   * Helper เริ่มต้น Arena Canvas
   */
export function initArenaCanvas(stageOrCanvasId: string | HTMLElement = 'arena-stage'): ArenaCanvasController {
  arenaCanvas.init(stageOrCanvasId);
  return arenaCanvas;
}

/**
 * Helper เข้าถึง Arena Canvas
 */
export function getArenaCanvas(): ArenaCanvasController {
  return arenaCanvas;
}
