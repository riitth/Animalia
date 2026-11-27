// src/ui/arena_canvas.ts
var ALL_PROJECTILE_STYLES = [
  "orb",
  "shard",
  "bolt",
  "fireball",
  "crescent_blade",
  "water_droplet",
  "ice_lance",
  "snowflake",
  "poison_needle",
  "rock_boulder",
  "vine_drain",
  "leaf_petal",
  "alcohol_drop",
  "sand_blast",
  "spirit_pulse",
  "saw_gear",
  "steel_spear",
  "herb_bandage",
  "silver_acupuncture",
  "heartbeat_ecg",
  "overcharge_core"
];
var ALL_BEAM_WAVE_KINDS = [
  "beam",
  "lightning",
  "wave",
  "pillar",
  "volcano",
  "tsunami",
  "tornado",
  "quake_fissure",
  "blizzard",
  "vine_snare",
  "toxic_cloud",
  "void_hole",
  "helix_beam",
  "holy_judgement",
  "siphon_tether",
  "anvil_crush",
  "blade_tempest",
  "line_breaker_fist",
  "elemental_fusion_burst",
  "berserk_crimson_thunder",
  "light_ray",
  "lightning_chain",
  "lightning_charge_field",
  "lightning_storm_strikes",
  "psychic_shockwave",
  "psychic_maelstrom"
];
var ALL_SPECIAL_IMPACT_STYLES = [
  "fang_bite",
  "triple_claw",
  "shadow_clone",
  "golden_bell",
  "yata_mirror",
  "smoke_bomb",
  "shield_bash",
  "sinkhole_trap",
  "trap_snare",
  "crimson_rage",
  "qi_fist",
  "sweep_kick_arc",
  "palm_shockwave",
  "eight_trigram_barrage",
  "prism_null_ward",
  "spiked_shield_ram",
  "iron_body_forge",
  "fortress_bastion_wall",
  "divine_healing_palm",
  "lotus_rebirth_bloom",
  "jade_elixir_rain",
  "warhorn_resonance_ring",
  "blinding_sand_gust",
  "puppet_cut_strings",
  "kunai_kill_array",
  "sake_gourd_pour",
  "parry_crossed_blades",
  "ember_claw",
  "earth_dust_crack",
  "volt_snap",
  "venom_drip",
  "shadow_step_claw",
  "metal_xslash",
  "water_splash_pop",
  "ice_crystal_shatter",
  "shadow_eclipse_claw",
  "solar_halo_burst"
];
var ELEMENT_CANVAS_COLORS = {
  fire: { primary: "#ff5722", secondary: "#ff9800", glow: "#fff176" },
  water: { primary: "#0288d1", secondary: "#29b6f6", glow: "#e0f7fa" },
  wind: { primary: "#78909c", secondary: "#cfd8dc", glow: "#ffffff" },
  lightning: { primary: "#fbc02d", secondary: "#ffee58", glow: "#ffffff" },
  electric: { primary: "#fbc02d", secondary: "#ffee58", glow: "#ffffff" },
  ice: { primary: "#00acc1", secondary: "#4dd0e1", glow: "#e0f7fa" },
  earth: { primary: "#8d6e63", secondary: "#ffb74d", glow: "#ffecb3" },
  plant: { primary: "#558b2f", secondary: "#8bc34a", glow: "#dcedc8" },
  poison: { primary: "#8e24aa", secondary: "#ab47bc", glow: "#b9f6ca" },
  dark: { primary: "#512da8", secondary: "#7e57c2", glow: "#e1bee7" },
  light: { primary: "#fbc02d", secondary: "#fff59d", glow: "#ffffff" },
  psychic: { primary: "#d81b60", secondary: "#f06292", glow: "#f8bbd0" },
  metal: { primary: "#607d8b", secondary: "#e2e8f0", glow: "#fbbf24" },
  neutral: { primary: "#90a4ae", secondary: "#cfd8dc", glow: "#eceff1" }
};
var ArenaCanvasController = class {
  canvas = null;
  ctx = null;
  stageEl = null;
  animFrameId = null;
  isRunning = false;
  lastTime = 0;
  dpr = 1;
  width = 800;
  height = 460;
  // Particle pool
  maxParticles = 450;
  particles = [];
  slashArcs = [];
  projectiles = [];
  beamWaves = [];
  specialEffects = [];
  unitCenterOverride = null;
  // Ambient spawn timer
  ambientTimer = 0;
  // Screen Flash & Ultimate Spotlight
  flashColor = "#ffffff";
  flashAlpha = 0;
  spotlightAlpha = 0;
  spotlightX = 400;
  spotlightY = 230;
  spotlightRadius = 140;
  spotlightColor = "#ffd54f";
  constructor() {
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push({
        active: false,
        type: "circle",
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        ax: 0,
        ay: 0,
        radius: 2,
        radiusEnd: 0,
        color: "#ffffff",
        alpha: 1,
        alphaDecay: 0.05,
        life: 0,
        maxLife: 30,
        rotation: 0,
        rotationSpeed: 0,
        blendMode: "lighter",
        lineWidth: 1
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
        color: "#ffc107",
        coreColor: "#ffffff",
        width: 4,
        alpha: 1,
        life: 0,
        maxLife: 15
      });
    }
    for (let i = 0; i < 18; i++) {
      this.projectiles.push({
        active: false,
        style: "orb",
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
        color: "#ff9800",
        secondaryColor: "#ff5722",
        coreColor: "#ffffff",
        radius: 8,
        elapsed: 0,
        duration: 0.2,
        seed: 0
      });
    }
    for (let i = 0; i < 10; i++) {
      this.beamWaves.push({
        active: false,
        kind: "beam",
        x0: 0,
        y0: 0,
        x1: 0,
        y1: 0,
        color: "#ffee58",
        secondaryColor: "#fbc02d",
        coreColor: "#ffffff",
        width: 18,
        elapsed: 0,
        duration: 0.34,
        seed: 0
      });
    }
    for (let i = 0; i < 16; i++) {
      this.specialEffects.push({
        active: false,
        style: "fang_bite",
        x: 0,
        y: 0,
        width: 120,
        height: 120,
        dirX: 1,
        color: "#ff9800",
        secondaryColor: "#ff5722",
        coreColor: "#ffffff",
        elapsed: 0,
        duration: 0.42,
        seed: 0
      });
    }
  }
  setUnitCenterOverride(resolver) {
    this.unitCenterOverride = resolver;
  }
  stepAndRenderForTest(ctx, dt = 0.016) {
    this.ctx = ctx;
    this.update(dt);
    this.render();
  }
  resolveElementColors(element, override) {
    const base = ELEMENT_CANVAS_COLORS[(element || "neutral").toLowerCase()] || ELEMENT_CANVAS_COLORS.neutral;
    if (!override) return base;
    return {
      primary: override.primary || base.primary,
      secondary: override.secondary || base.secondary,
      glow: override.glow || base.glow
    };
  }
  /**
   * เริ่มต้นระบบ Canvas ผูกกับเวทีต่อสู้ #arena-stage
   */
  init(stageOrCanvasId = "arena-stage") {
    if (typeof window === "undefined" || typeof document === "undefined") {
      return false;
    }
    let targetEl = null;
    if (typeof stageOrCanvasId === "string") {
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
      let existingCanvas = targetEl.querySelector("#arena-combat-canvas");
      if (!existingCanvas) {
        existingCanvas = document.createElement("canvas");
        existingCanvas.id = "arena-combat-canvas";
        existingCanvas.className = "arena-combat-canvas";
        targetEl.appendChild(existingCanvas);
      }
      this.canvas = existingCanvas;
    }
    if (!this.canvas) return false;
    this.ctx = this.canvas.getContext("2d");
    if (!this.ctx) return false;
    this.resize();
    this.start();
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("orientationchange", this.handleResize);
    window.addEventListener("resize", this.handleResize);
    window.addEventListener("orientationchange", this.handleResize);
    return true;
  }
  handleResize = () => {
    this.resize();
  };
  /**
   * ปรับขนาด Canvas ให้ตรงกับ Bounding Rect ของ Stage พร้อมรองรับ High-DPI
   */
  resize() {
    if (!this.canvas || !this.stageEl) return;
    const rect = this.stageEl.getBoundingClientRect();
    this.width = Math.max(320, rect.width || 800);
    this.height = Math.max(180, rect.height || 460);
    this.dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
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
  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = typeof performance !== "undefined" ? performance.now() : Date.now();
    this.loop();
  }
  /**
   * หยุดลูปการเรนเดอร์เพื่อประหยัดพลังงาน
   */
  stop() {
    this.isRunning = false;
    if (this.animFrameId !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    this.clearAllParticles();
  }
  /**
   * ล้างอนุภาคและทำลาย Canvas
   */
  destroy() {
    this.stop();
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this.handleResize);
      window.removeEventListener("orientationchange", this.handleResize);
    }
    this.clearAllParticles();
    this.canvas = null;
    this.ctx = null;
    this.stageEl = null;
  }
  /**
   * ล้างอนุภาคทั้งหมด
   */
  clearAllParticles() {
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
  getActivePoolCounts() {
    return {
      particles: this.particles.filter((p) => p.active).length,
      slashArcs: this.slashArcs.filter((s) => s.active).length,
      projectiles: this.projectiles.filter((pr) => pr.active).length,
      beamWaves: this.beamWaves.filter((bw) => bw.active).length,
      specialEffects: this.specialEffects.filter((se) => se.active).length
    };
  }
  /**
   * ลูปแอนิเมชันหลัก (Render & Physics Update)
   */
  loop = () => {
    if (!this.isRunning) return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const dt = Math.min(0.064, (now - this.lastTime) / 1e3);
    this.lastTime = now;
    this.update(dt);
    this.render();
    if (typeof window !== "undefined" && this.isRunning) {
      this.animFrameId = window.requestAnimationFrame(this.loop);
    }
  };
  /**
   * อัปเดตฟิสิกส์ของอนุภาคทั้งหมด
   */
  update(rawDt) {
    const dt = Number.isFinite(rawDt) && rawDt > 0 ? rawDt : 0;
    this.ambientTimer += dt;
    if (this.ambientTimer > 0.12) {
      this.ambientTimer = 0;
      this.spawnAmbientMote();
    }
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life++;
      if (p.life >= p.maxLife || p.alpha <= 0.01) {
        p.active = false;
        continue;
      }
      p.vx += p.ax * dt;
      p.vy += p.ay * dt;
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.rotation += p.rotationSpeed * dt * 60;
      if (p.radiusEnd > 0) {
        const progress = p.life / p.maxLife;
        p.radius = p.radius + (p.radiusEnd - p.radius) * (dt * 5);
      }
      p.alpha = Math.max(0, p.alpha - p.alphaDecay * dt * 60);
    }
    for (const s of this.slashArcs) {
      if (!s.active) continue;
      s.life++;
      s.alpha = Math.max(0, 1 - s.life / s.maxLife);
      if (s.life >= s.maxLife) {
        s.active = false;
      }
    }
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
        const isStreakStyle = pr.style === "shard" || pr.style === "crescent_blade" || pr.style === "ice_lance" || pr.style === "poison_needle";
        trail.type = isStreakStyle ? "streak" : pr.style === "snowflake" || pr.style === "spirit_pulse" ? "star" : "circle";
        trail.x = pr.x + (Math.random() - 0.5) * 8;
        trail.y = pr.y + (Math.random() - 0.5) * 8;
        trail.vx = (pr.prevX - pr.x) * 0.16 + (pr.style === "fireball" ? (Math.random() - 0.5) * 0.4 : 0);
        trail.vy = (pr.prevY - pr.y) * 0.16 + (pr.style === "fireball" ? -0.6 : pr.style === "alcohol_drop" ? 0.5 : 0);
        trail.radius = Math.max(1.8, pr.radius * 0.42);
        trail.radiusEnd = 0.4;
        trail.color = Math.random() > 0.45 ? pr.secondaryColor : pr.color;
        trail.lineWidth = Math.max(1.5, pr.radius * 0.35);
        trail.alpha = 0.82;
        trail.alphaDecay = 0.08;
        trail.life = 0;
        trail.maxLife = 12;
        trail.blendMode = pr.style === "rock_boulder" || pr.style === "sand_blast" ? "source-over" : "lighter";
      }
      if (t >= 1) {
        pr.active = false;
      }
    }
    for (const bw of this.beamWaves) {
      if (!bw.active) continue;
      bw.elapsed += dt;
      if (bw.elapsed >= bw.duration) {
        bw.active = false;
      }
    }
    for (const se of this.specialEffects) {
      if (!se.active) continue;
      se.elapsed += dt;
      if (se.elapsed >= se.duration) {
        se.active = false;
      }
    }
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
  render() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    if (this.spotlightAlpha > 0.01 && typeof ctx.createRadialGradient === "function") {
      ctx.save();
      const vignette = ctx.createRadialGradient(
        this.spotlightX,
        this.spotlightY,
        Math.max(18, this.spotlightRadius * 0.42),
        this.spotlightX,
        this.spotlightY,
        Math.max(this.width, this.height) * 0.72
      );
      vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignette.addColorStop(0.45, `rgba(10, 6, 4, ${Math.min(0.28, this.spotlightAlpha * 0.35).toFixed(3)})`);
      vignette.addColorStop(1, `rgba(6, 4, 3, ${Math.min(0.54, this.spotlightAlpha * 0.65).toFixed(3)})`);
      ctx.globalCompositeOperation = "source-over";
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
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = Math.min(0.26, this.spotlightAlpha * 0.28);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(this.spotlightX, this.spotlightY, this.spotlightRadius * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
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
        case "circle": {
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, p.radius), 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "spark": {
          const speed = Math.hypot(p.vx, p.vy);
          const len = Math.max(p.radius * 2, speed * 2.2);
          ctx.beginPath();
          ctx.moveTo(-len / 2, 0);
          ctx.lineTo(len / 2, 0);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, p.radius * 0.6), 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case "ring":
        case "shockwave": {
          ctx.beginPath();
          ctx.arc(0, 0, Math.max(0.5, p.radius), 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case "cross": {
          const sz = p.radius;
          ctx.beginPath();
          ctx.moveTo(-sz, 0);
          ctx.lineTo(sz, 0);
          ctx.moveTo(0, -sz);
          ctx.lineTo(0, sz);
          ctx.stroke();
          break;
        }
        case "star": {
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
        case "hex": {
          const r = p.radius;
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const angle = Math.PI / 3 * i;
            const hx = r * Math.cos(angle);
            const hy = r * Math.sin(angle);
            if (i === 0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.stroke();
          break;
        }
        case "streak": {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-p.vx * 3, -p.vy * 3);
          ctx.stroke();
          break;
        }
      }
      ctx.restore();
    }
    for (const s of this.slashArcs) {
      if (!s.active || s.alpha <= 0) continue;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = s.alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width * 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2);
      ctx.stroke();
      ctx.strokeStyle = s.coreColor;
      ctx.lineWidth = Math.max(1.5, s.width * 0.7);
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2);
      ctx.stroke();
      ctx.restore();
    }
    for (const bw of this.beamWaves) {
      if (!bw.active) continue;
      this.renderBeamWave(ctx, bw);
    }
    for (const pr of this.projectiles) {
      if (!pr.active) continue;
      this.renderProjectile(ctx, pr);
    }
    for (const se of this.specialEffects) {
      if (!se.active) continue;
      this.renderSpecialEffect(ctx, se);
    }
    if (this.flashAlpha > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = Math.min(0.45, this.flashAlpha);
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.restore();
    }
  }
  // ==========================================================================
  // Particle Allocator & Coordinates Helpers
  // ==========================================================================
  allocParticle() {
    for (let i = 0; i < this.maxParticles; i++) {
      if (!this.particles[i].active) {
        this.particles[i].active = true;
        this.particles[i].ax = 0;
        this.particles[i].ay = 0;
        this.particles[i].rotation = 0;
        this.particles[i].rotationSpeed = 0;
        this.particles[i].radiusEnd = 0;
        this.particles[i].blendMode = "lighter";
        this.particles[i].lineWidth = 1;
        return this.particles[i];
      }
    }
    const p = this.particles[Math.floor(Math.random() * this.maxParticles)];
    p.active = true;
    p.ax = 0;
    p.ay = 0;
    p.rotation = 0;
    p.rotationSpeed = 0;
    p.radiusEnd = 0;
    p.blendMode = "lighter";
    p.lineWidth = 1;
    return p;
  }
  renderProjectile(ctx, pr) {
    const angle = Math.atan2(pr.y - pr.prevY, pr.x - pr.prevX) || 0;
    const isSolidStyle = pr.style === "rock_boulder" || pr.style === "sand_blast";
    ctx.save();
    ctx.globalCompositeOperation = isSolidStyle ? "source-over" : "lighter";
    ctx.strokeStyle = pr.color;
    ctx.lineWidth = pr.style === "crescent_blade" ? pr.radius * 0.55 : pr.radius * 1.1;
    ctx.lineCap = "round";
    ctx.globalAlpha = isSolidStyle ? 0.5 : 0.72;
    ctx.beginPath();
    ctx.moveTo(pr.x - Math.cos(angle) * (pr.radius * 3.4), pr.y - Math.sin(angle) * (pr.radius * 3.4));
    ctx.lineTo(pr.x, pr.y);
    ctx.stroke();
    ctx.translate(pr.x, pr.y);
    ctx.rotate(angle);
    switch (pr.style) {
      case "fireball": {
        const t = pr.elapsed * 22 + pr.seed;
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.moveTo(pr.radius * 2.1, 0);
        for (let k = 1; k <= 7; k++) {
          const a = k / 8 * Math.PI * 2;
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
      case "crescent_blade": {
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
      case "water_droplet": {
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
      case "ice_lance": {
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
      case "snowflake": {
        ctx.rotate(pr.elapsed * 9 + pr.seed);
        const r = pr.radius * 1.45;
        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = pr.secondaryColor;
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          const a = i * Math.PI / 3;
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
      case "poison_needle": {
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
      case "rock_boulder": {
        ctx.rotate(pr.elapsed * 8 + pr.seed);
        const r = pr.radius * 1.45;
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = "#5d4037";
        ctx.strokeStyle = "#d7ccc8";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2;
          const jitter = 0.82 + (i * 7 + Math.round(pr.seed)) % 3 * 0.14;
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
      case "vine_drain": {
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
      case "leaf_petal": {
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
      case "alcohol_drop": {
        const r = pr.radius * 1.2;
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = "#ffb300";
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ce93d8";
        ctx.lineWidth = 1.8;
        ctx.stroke();
        break;
      }
      case "sand_blast": {
        ctx.globalAlpha = 0.82;
        for (let i = 0; i < 5; i++) {
          const ox = (i - 2) * pr.radius * 0.55;
          const oy = Math.sin(pr.elapsed * 24 + i * 2) * pr.radius * 0.75;
          ctx.fillStyle = i % 2 === 0 ? "#d7ccc8" : "#ffcc80";
          ctx.beginPath();
          ctx.arc(ox, oy, pr.radius * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "spirit_pulse": {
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
      case "saw_gear": {
        const r = pr.radius * 1.45;
        const teeth = 8;
        const spin = pr.elapsed * 22 + pr.seed;
        ctx.rotate(spin);
        ctx.globalAlpha = 0.94;
        ctx.fillStyle = pr.secondaryColor;
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const ang = i * Math.PI / teeth;
          const rad = i % 2 === 0 ? r * 1.25 : r * 0.78;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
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
      case "steel_spear": {
        const len = pr.radius * 3.1;
        const halfW = pr.radius * 0.68;
        ctx.globalAlpha = 0.72;
        ctx.strokeStyle = pr.coreColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(-len * 0.2, 0, halfW * 0.55, halfW * 1.55, 0, 0, Math.PI * 2);
        ctx.stroke();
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
        ctx.fillStyle = pr.secondaryColor;
        ctx.beginPath();
        ctx.moveTo(len * 0.95, 0);
        ctx.lineTo(-len * 0.3, halfW * 0.35);
        ctx.lineTo(-len * 0.65, 0);
        ctx.lineTo(-len * 0.3, -halfW * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = pr.coreColor;
        ctx.beginPath();
        ctx.arc(len * 0.62, 0, pr.radius * 0.32, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "herb_bandage": {
        const r = pr.radius * 1.1;
        ctx.globalAlpha = 0.78;
        ctx.strokeStyle = "#f5f5dc";
        ctx.lineWidth = r * 0.62;
        ctx.beginPath();
        ctx.moveTo(-r * 2.2, Math.sin(pr.elapsed * 20) * 4);
        ctx.quadraticCurveTo(-r * 1.1, -r * 0.55, 0, 0);
        ctx.stroke();
        ctx.globalAlpha = 0.96;
        ctx.fillStyle = "#fffde7";
        ctx.strokeStyle = "#66bb6a";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.95, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#2e7d32";
        ctx.beginPath();
        ctx.ellipse(r * 0.35, -r * 0.55, r * 0.48, r * 0.22, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#43a047";
        ctx.fillRect(-r * 0.16, -r * 0.46, r * 0.32, r * 0.92);
        ctx.fillRect(-r * 0.46, -r * 0.16, r * 0.92, r * 0.32);
        break;
      }
      case "silver_acupuncture": {
        const len = pr.radius * 2.9;
        ctx.globalAlpha = 0.52;
        ctx.strokeStyle = "#64ffda";
        ctx.lineWidth = pr.radius * 0.52;
        ctx.beginPath();
        ctx.moveTo(-len * 0.95, 0);
        ctx.lineTo(len * 0.85, 0);
        ctx.stroke();
        ctx.globalAlpha = 0.98;
        ctx.fillStyle = "#eceff1";
        ctx.beginPath();
        ctx.moveTo(len, 0);
        ctx.lineTo(-len * 0.6, pr.radius * 0.22);
        ctx.lineTo(-len * 0.6, -pr.radius * 0.22);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffd54f";
        ctx.fillRect(-len * 0.95, -pr.radius * 0.26, len * 0.38, pr.radius * 0.52);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(len * 0.55, 0, pr.radius * 0.42, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "heartbeat_ecg": {
        const r = pr.radius * 1.1;
        ctx.globalAlpha = 0.92;
        ctx.strokeStyle = "#ff5252";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-r * 3.1, 0);
        ctx.lineTo(-r * 2.1, 0);
        ctx.lineTo(-r * 1.7, -r * 1.25);
        ctx.lineTo(-r * 1.25, r * 0.95);
        ctx.lineTo(-r * 0.8, -r * 0.45);
        ctx.lineTo(0, 0);
        ctx.stroke();
        ctx.fillStyle = "#ff9100";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff3e0";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "overcharge_core": {
        const r = pr.radius * 1.15;
        const spin = pr.elapsed * 16;
        ctx.globalAlpha = 0.88;
        ctx.strokeStyle = "#40c4ff";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.45, r * 0.55, spin, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#ffab00";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.45, r * 0.55, -spin + Math.PI * 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#00e5ff";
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
      case "shard": {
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
      case "bolt": {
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
  renderBeamWave(ctx, bw) {
    const progress = Math.min(1, bw.elapsed / Math.max(0.05, bw.duration));
    const envelope = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);
    if (envelope <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (bw.kind === "lightning") {
      const startX = bw.x1 + Math.sin(bw.seed * 7.3) * 18;
      const startY = Math.max(12, bw.y1 - 240);
      const segments = 7;
      const jitterScale = Math.sin(progress * Math.PI * 6 + bw.seed) * 14;
      const drawBoltPath = (offsetX) => {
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
    } else if (bw.kind === "pillar") {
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
    } else if (bw.kind === "wave") {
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
    } else if (bw.kind === "volcano") {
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
    } else if (bw.kind === "tsunami") {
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
    } else if (bw.kind === "tornado") {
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
    } else if (bw.kind === "quake_fissure") {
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
        ctx.lineTo(bw.x0 + (bw.x1 - bw.x0) * t, startY + (footY - startY) * t + (i % 2 === 0 ? 1 : -1) * 14);
      }
      ctx.lineTo(bw.x1, footY);
      ctx.stroke();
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
    } else if (bw.kind === "blizzard") {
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
        const sy = bw.y1 - 55 + k * 17 % 70 + progress * 35;
        ctx.beginPath();
        ctx.moveTo(sx - 12, sy - 8);
        ctx.lineTo(sx + 12, sy + 8);
        ctx.stroke();
      }
    } else if (bw.kind === "vine_snare") {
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
    } else if (bw.kind === "toxic_cloud") {
      ctx.globalAlpha = envelope * 0.55;
      for (let i = 0; i < 6; i++) {
        const ang = i / 6 * Math.PI * 2 + progress * 2;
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
    } else if (bw.kind === "void_hole") {
      const spin = progress * Math.PI * 4;
      const r = bw.width * (1.2 + Math.sin(progress * Math.PI) * 0.55);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = envelope * 0.88;
      ctx.fillStyle = "#0b0614";
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "lighter";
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
    } else if (bw.kind === "helix_beam") {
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
    } else if (bw.kind === "holy_judgement") {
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
    } else if (bw.kind === "siphon_tether") {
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
    } else if (bw.kind === "anvil_crush") {
      const slamT = Math.min(1, progress * 2.4);
      const dropY = bw.y1 - 150 * (1 - slamT * slamT);
      const headW = Math.max(46, bw.width * 2.1);
      const headH = Math.max(26, bw.width * 1.15);
      ctx.globalAlpha = envelope * 0.42;
      ctx.fillStyle = bw.color;
      ctx.fillRect(bw.x1 - headW * 0.42, Math.max(10, bw.y1 - 180), headW * 0.84, 190);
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
      if (progress > 0.28) {
        const ringP = Math.min(1, (progress - 0.28) / 0.72);
        const hexR = 24 + ringP * 76;
        ctx.globalAlpha = (1 - ringP) * 0.9;
        ctx.strokeStyle = bw.secondaryColor;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + ringP * 0.4;
          const hx = bw.x1 + Math.cos(a) * hexR;
          const hy = bw.y1 + Math.sin(a) * hexR * 0.52;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = bw.coreColor;
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + 0.2;
          const r1 = 16 + ringP * 48;
          const r2 = r1 + 18 * (1 - ringP * 0.5);
          ctx.beginPath();
          ctx.moveTo(bw.x1 + Math.cos(a) * r1, bw.y1 + Math.sin(a) * r1 * 0.65);
          ctx.lineTo(bw.x1 + Math.cos(a) * r2, bw.y1 + Math.sin(a) * r2 * 0.65);
          ctx.stroke();
        }
      }
    } else if (bw.kind === "blade_tempest") {
      const swirlR = Math.max(54, bw.width * 2.5);
      ctx.globalAlpha = envelope * 0.85;
      for (let ring = 0; ring < 3; ring++) {
        const rad = swirlR * (0.55 + ring * 0.28);
        const rot = progress * (10 + ring * 3) * (ring % 2 === 0 ? 1 : -1);
        ctx.strokeStyle = ring === 1 ? bw.coreColor : bw.secondaryColor;
        ctx.lineWidth = ring === 1 ? 2.6 : 3.4;
        ctx.beginPath();
        ctx.ellipse(bw.x1, bw.y1, rad, rad * 0.46, rot * 0.15, rot, rot + Math.PI * 1.15);
        ctx.stroke();
      }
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
      ctx.fillStyle = bw.coreColor;
      ctx.globalAlpha = envelope * 0.85;
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, 10 + Math.sin(progress * Math.PI * 4) * 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (bw.kind === "line_breaker_fist") {
      const dx = bw.x1 - bw.x0;
      const dy = bw.y1 - bw.y0;
      const ang = Math.atan2(dy, dx);
      const t = Math.min(1, progress * 1.45);
      const fx = bw.x0 + dx * t;
      const fy = bw.y0 + dy * t;
      ctx.globalAlpha = envelope * 0.55;
      ctx.strokeStyle = bw.color;
      ctx.lineWidth = Math.max(18, bw.width * 1.35);
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo(fx, fy);
      ctx.stroke();
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(ang);
      const fistR = Math.max(24, bw.width * 1.25);
      ctx.globalAlpha = envelope * 0.95;
      ctx.fillStyle = bw.color;
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = 3;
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
      ctx.strokeStyle = bw.coreColor;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(fistR * 0.3, 0, fistR * 1.15, -Math.PI * 0.48, Math.PI * 0.48);
      ctx.stroke();
      ctx.restore();
      if (progress > 0.35) {
        const impactP = (progress - 0.35) / 0.65;
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = bw.secondaryColor;
        ctx.lineWidth = 2.8;
        for (let i = 0; i < 6; i++) {
          const ca = i / 6 * Math.PI * 2 + 0.3;
          const clen = (24 + impactP * 44) * (i % 2 === 0 ? 1 : 0.72);
          ctx.beginPath();
          ctx.moveTo(bw.x1, bw.y1);
          ctx.lineTo(bw.x1 + Math.cos(ca) * clen * 0.55, bw.y1 + Math.sin(ca) * clen * 0.42);
          ctx.lineTo(bw.x1 + Math.cos(ca + 0.16) * clen, bw.y1 + Math.sin(ca + 0.16) * clen * 0.75);
          ctx.stroke();
        }
      }
    } else if (bw.kind === "elemental_fusion_burst") {
      const dx = bw.x1 - bw.x0;
      const dy = bw.y1 - bw.y0;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const strandColors = ["#ff5252", "#29b6f6", "#ffee58"];
      const steps = 14;
      for (let s = 0; s < 3; s++) {
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = strandColors[s];
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        const phaseOff = s * Math.PI * 2 / 3 + progress * 10;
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
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, 10 + Math.sin(progress * Math.PI) * 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (bw.kind === "berserk_crimson_thunder") {
      const cloudY = bw.y1 - 92;
      ctx.globalAlpha = envelope * 0.9;
      ctx.fillStyle = "#1f1629";
      ctx.strokeStyle = "#ff1744";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(bw.x1 - 24, cloudY, 20, 0, Math.PI * 2);
      ctx.arc(bw.x1 + 2, cloudY - 8, 26, 0, Math.PI * 2);
      ctx.arc(bw.x1 + 26, cloudY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const offsets = [-22, 0, 22];
      for (let b = 0; b < 3; b++) {
        const bx = bw.x1 + offsets[b];
        ctx.globalAlpha = envelope * 0.96;
        ctx.strokeStyle = b === 1 ? "#ffd54f" : "#ff1744";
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
      ctx.globalAlpha = envelope * 0.85;
      ctx.strokeStyle = "#ff5252";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(bw.x1, bw.y1 + 12, 22 + progress * 44, 10 + progress * 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (bw.kind === "light_ray") {
      const curW = Math.max(4, bw.width * 0.65) * Math.min(1, progress * 5);
      ctx.globalAlpha = envelope * 0.52;
      ctx.strokeStyle = bw.color;
      ctx.lineWidth = curW * 2.1;
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo(bw.x1, bw.y1);
      ctx.stroke();
      ctx.globalAlpha = envelope * 0.96;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2, curW * 0.55);
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo(bw.x1, bw.y1);
      ctx.stroke();
      const ringR = 14 + progress * 24;
      ctx.globalAlpha = envelope * 0.88;
      ctx.strokeStyle = bw.secondaryColor;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(bw.x1, bw.y1, 6 + Math.sin(progress * Math.PI) * 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (bw.kind === "lightning_chain") {
      for (let strand = 0; strand < 2; strand++) {
        const spread = strand === 0 ? 18 : -16;
        ctx.globalAlpha = envelope * (strand === 0 ? 0.95 : 0.72);
        ctx.strokeStyle = strand === 0 ? "#fff59d" : "#40c4ff";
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
      for (const u of [0.5, 1]) {
        const nx = bw.x0 + (bw.x1 - bw.x0) * u;
        const ny = bw.y0 + (bw.y1 - bw.y0) * u;
        ctx.globalAlpha = envelope * 0.9;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(nx, ny, u === 1 ? 9 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffeb3b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(nx, ny, (u === 1 ? 16 : 9) + progress * 12, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (bw.kind === "lightning_charge_field") {
      const fieldR = 26 + progress * 22;
      ctx.globalAlpha = envelope * 0.82;
      ctx.strokeStyle = "#ffeb3b";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(bw.x0, bw.y0 + 14, fieldR * 1.15, fieldR * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 3; i++) {
        const ox = bw.x0 + (i - 1) * 18;
        ctx.strokeStyle = "#80d8ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ox, bw.y0 + 12);
        ctx.lineTo(ox + Math.sin(progress * 20 + i) * 7, bw.y0 - 24 - progress * 14);
        ctx.stroke();
      }
      ctx.globalAlpha = envelope * 0.95;
      ctx.strokeStyle = "#fff59d";
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(bw.x0, bw.y0);
      ctx.lineTo((bw.x0 + bw.x1) * 0.5, (bw.y0 + bw.y1) * 0.5 - 12 * Math.sin(progress * 24));
      ctx.lineTo(bw.x1, bw.y1);
      ctx.stroke();
    } else if (bw.kind === "lightning_storm_strikes") {
      const cloudY = bw.y1 - 96;
      ctx.globalAlpha = envelope * 0.86;
      ctx.fillStyle = "#263238";
      ctx.strokeStyle = "#ffeb3b";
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
        ctx.strokeStyle = b === 1 ? "#ffffff" : "#ffeb3b";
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
      ctx.strokeStyle = "#80d8ff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(bw.x1, bw.y1 + 12, 18 + progress * 38, 8 + progress * 14, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (bw.kind === "psychic_shockwave") {
      const cx = bw.x0 + (bw.x1 - bw.x0) * Math.min(1, progress * 1.45);
      const cy = bw.y0 + (bw.y1 - bw.y0) * Math.min(1, progress * 1.45);
      for (let r = 0; r < 3; r++) {
        const radius = 14 + progress * 36 + r * 12;
        ctx.globalAlpha = envelope * (0.9 - r * 0.22);
        ctx.strokeStyle = r === 0 ? "#ffffff" : r === 1 ? "#ea80fc" : "#ab47bc";
        ctx.lineWidth = 3.2 - r * 0.7;
        ctx.beginPath();
        ctx.ellipse(cx, cy, radius * 0.72, radius * 1.08, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (bw.kind === "psychic_maelstrom") {
      const spin = progress * Math.PI * 3.5;
      const baseR = 20 + progress * 34;
      ctx.globalAlpha = envelope * 0.86;
      for (let arm = 0; arm < 3; arm++) {
        const a0 = spin + arm * Math.PI * 2 / 3;
        ctx.strokeStyle = arm % 2 === 0 ? "#e040fb" : "#b388ff";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bw.x1, bw.y1, baseR * (0.65 + arm * 0.16), a0, a0 + Math.PI * 0.95);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(bw.x1, bw.y1, 10 + Math.sin(progress * Math.PI) * 5, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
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
  renderSpecialEffect(ctx, se) {
    const progress = Math.min(1, se.elapsed / Math.max(0.05, se.duration));
    const envelope = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);
    if (envelope <= 0.01) return;
    ctx.save();
    const isSolid = se.style === "smoke_bomb" || se.style === "sinkhole_trap" || se.style === "trap_snare";
    ctx.globalCompositeOperation = isSolid ? "source-over" : "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const span = Math.max(36, se.width * 0.48);
    switch (se.style) {
      case "fang_bite": {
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
      case "triple_claw": {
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
      case "shadow_clone": {
        ctx.globalAlpha = envelope * 0.8;
        for (const side of [-1, 1]) {
          const sx = se.x + side * (1 - progress) * span * 0.9;
          ctx.fillStyle = "#140b24";
          ctx.strokeStyle = se.secondaryColor;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(sx, se.y, span * 0.36, span * 0.65, side * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "golden_bell": {
        const r = span * 0.95;
        ctx.globalAlpha = envelope * 0.78;
        ctx.strokeStyle = "#ffd54f";
        ctx.fillStyle = "rgba(255, 213, 79, 0.22)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(se.x, se.y - 6, r * 0.78, Math.PI, 0, false);
        ctx.lineTo(se.x + r * 0.92, se.y + r * 0.58);
        ctx.lineTo(se.x - r * 0.92, se.y + r * 0.58);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.globalAlpha = envelope * 0.65;
        ctx.strokeStyle = "#fff9c4";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * (0.85 + progress * 0.65), 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "yata_mirror": {
        const r = span * 0.85;
        const mx = se.x + se.dirX * span * 0.55;
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = "#e0f7fa";
        ctx.fillStyle = "rgba(224, 247, 250, 0.24)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * Math.PI * 2 + progress * 1.4;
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
      case "smoke_bomb": {
        ctx.globalAlpha = envelope * 0.78;
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * Math.PI * 2 + se.seed;
          const dist = span * progress * 0.85;
          ctx.fillStyle = i % 2 === 0 ? "#616161" : "#7e57c2";
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(a) * dist, se.y + Math.sin(a) * dist * 0.65, span * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "shield_bash": {
        const r = span * 0.85;
        ctx.globalAlpha = envelope * 0.9;
        ctx.strokeStyle = "#ffd54f";
        ctx.fillStyle = "rgba(255, 224, 130, 0.32)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2;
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
      case "sinkhole_trap": {
        const footY = se.y + 34;
        const r = span * (0.95 - progress * 0.25);
        ctx.globalAlpha = envelope * 0.88;
        ctx.fillStyle = "#261810";
        ctx.strokeStyle = se.secondaryColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(se.x, footY, r, r * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "trap_snare": {
        const footY = se.y + 34;
        const snap = Math.min(1, progress * 2.5);
        ctx.globalAlpha = envelope * 0.94;
        ctx.strokeStyle = "#cfd8dc";
        ctx.lineWidth = 4;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(se.x + side * span * 0.8, footY);
          ctx.lineTo(se.x + side * span * (1 - snap * 0.85), footY - snap * 34);
          ctx.stroke();
        }
        break;
      }
      case "crimson_rage": {
        const r = span * (0.55 + progress * 0.95);
        ctx.globalAlpha = envelope * 0.52;
        const grad = ctx.createLinearGradient(se.x, se.y + span * 0.45, se.x, se.y - span * 1.25);
        grad.addColorStop(0, "#d50000");
        grad.addColorStop(0.55, "#ff1744");
        grad.addColorStop(1, "rgba(255, 23, 68, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(se.x - span * 0.36, se.y - span * 1.25, span * 0.72, span * 1.7);
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = "#ff1744";
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#ffd54f";
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          const a = i / 4 * Math.PI * 2 + Math.PI * 0.25;
          const d0 = span * (0.28 + progress * 0.55);
          const d1 = d0 + span * 0.38;
          ctx.beginPath();
          ctx.moveTo(se.x + Math.cos(a) * d0, se.y + Math.sin(a) * d0);
          ctx.lineTo(se.x + Math.cos(a) * d1, se.y + Math.sin(a) * d1);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(se.x + Math.cos(a) * ((d0 + d1) * 0.5), se.y + Math.sin(a) * ((d0 + d1) * 0.5), 7, 4, a, 0, Math.PI * 2);
          ctx.stroke();
        }
        break;
      }
      case "qi_fist": {
        const punchShift = (1 - Math.min(1, progress * 2.2)) * span * 0.75 * -se.dirX;
        const fx = se.x + punchShift;
        const fy = se.y;
        const crossR = span * (0.38 + progress * 0.36);
        ctx.globalAlpha = envelope * 0.9;
        ctx.strokeStyle = "#ff5252";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(se.x, se.y, crossR, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const a = i * Math.PI / 2 + progress * 0.8;
          ctx.beginPath();
          ctx.moveTo(se.x + Math.cos(a) * (crossR * 0.45), se.y + Math.sin(a) * (crossR * 0.45));
          ctx.lineTo(se.x + Math.cos(a) * (crossR * 1.25), se.y + Math.sin(a) * (crossR * 1.25));
          ctx.stroke();
        }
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
        ctx.globalAlpha = envelope * 0.82;
        ctx.strokeStyle = se.secondaryColor;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(se.x, se.y, span * (0.2 + progress * 0.72), 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "sweep_kick_arc": {
        const groundY = se.y + span * 0.34;
        const rx = span * (0.65 + progress * 0.68);
        const ry = span * (0.22 + progress * 0.12);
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
        ctx.globalAlpha = envelope * 0.72;
        ctx.strokeStyle = "#ffb74d";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(se.x, groundY + 4, span * 0.46, span * 0.16, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#d7a86e";
        for (let i = 0; i < 5; i++) {
          const sx = se.x + ((i - 2) * span * 0.28 + se.dirX * progress * 22);
          const sy = groundY - Math.sin(progress * Math.PI) * (16 + i % 3 * 10);
          ctx.beginPath();
          ctx.arc(sx, sy, 4 + i % 2 * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "palm_shockwave": {
        const scale = 0.72 + Math.min(1, progress * 2.4) * 0.35;
        ctx.save();
        ctx.translate(se.x, se.y);
        ctx.scale(scale, scale);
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
          { x: -0.15, y: -0.22, a: -0.18, len: 0.3 },
          { x: 0, y: -0.28, a: 0, len: 0.34 },
          { x: 0.14, y: -0.23, a: 0.16, len: 0.3 },
          { x: 0.25, y: -0.12, a: 0.35, len: 0.23 }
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
      case "eight_trigram_barrage": {
        const baseY = se.y + span * 0.32;
        const octR = span * (0.72 + progress * 0.28);
        ctx.globalAlpha = envelope * 0.86;
        ctx.strokeStyle = se.secondaryColor;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * Math.PI * 2 + progress * 2.2;
          const px = se.x + Math.cos(a) * octR;
          const py = baseY + Math.sin(a) * octR * 0.38;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const a = i / 4 * Math.PI * 2 + Math.PI * 0.25;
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
        if (progress > 0.32) {
          const p2 = (progress - 0.32) / 0.68;
          const colW = span * (0.48 - p2 * 0.16);
          ctx.globalAlpha = envelope * 0.72;
          const grad = ctx.createLinearGradient(se.x, baseY, se.x, se.y - span * 1.45);
          grad.addColorStop(0, se.color);
          grad.addColorStop(0.55, se.secondaryColor);
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(se.x - colW / 2, se.y - span * 1.45, colW, span * 1.77);
        }
        break;
      }
      case "prism_null_ward": {
        const r = span * (0.68 + Math.sin(progress * Math.PI) * 0.16);
        ctx.globalAlpha = envelope * 0.24;
        ctx.fillStyle = "#4dd0e1";
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2 + progress * 1.4;
          const px = se.x + Math.cos(a) * r;
          const py = se.y + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = "#80deea";
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.strokeStyle = "#ffd54f";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2 - progress * 1.8;
          const px = se.x + Math.cos(a) * r * 0.72;
          const py = se.y + Math.sin(a) * r * 0.72;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        const elemColors = ["#ff5252", "#29b6f6", "#ffee58"];
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2 + 0.5;
          const sparkDist = r * (1.02 + progress * 0.35);
          ctx.fillStyle = elemColors[i % 3];
          ctx.globalAlpha = envelope * (1 - progress * 0.5);
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(a) * sparkDist, se.y + Math.sin(a) * sparkDist, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "spiked_shield_ram": {
        const r = span * 0.56;
        ctx.save();
        ctx.translate(se.x, se.y);
        ctx.globalAlpha = envelope * 0.94;
        ctx.fillStyle = "#546e7a";
        ctx.strokeStyle = "#ffd54f";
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
        ctx.fillStyle = "#eceff1";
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
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = "#40c4ff";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(se.x, se.y, span * (0.45 + progress * 0.8), 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "iron_body_forge": {
        const closeOffset = (1 - Math.min(1, progress * 2.2)) * span * 0.65;
        const plateW = span * 0.42;
        const plateH = span * 0.56;
        ctx.globalAlpha = envelope * 0.92;
        ctx.fillStyle = "#90a4ae";
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.roundRect(se.x - plateW - closeOffset * 0.7, se.y - plateH * 0.5, plateW * 0.9, plateH, 6);
        ctx.roundRect(se.x + plateW * 0.1 + closeOffset * 0.7, se.y - plateH * 0.5, plateW * 0.9, plateH, 6);
        ctx.fill();
        ctx.stroke();
        if (progress > 0.35) {
          ctx.strokeStyle = "#fbbf24";
          ctx.lineWidth = 2.6;
          for (let i = 0; i < 8; i++) {
            const a = i / 8 * Math.PI * 2 + 0.2;
            const d0 = span * 0.35;
            const d1 = span * (0.55 + (progress - 0.35) * 0.9);
            ctx.beginPath();
            ctx.moveTo(se.x + Math.cos(a) * d0, se.y + Math.sin(a) * d0);
            ctx.lineTo(se.x + Math.cos(a) * d1, se.y + Math.sin(a) * d1);
            ctx.stroke();
          }
        }
        break;
      }
      case "fortress_bastion_wall": {
        const rise = Math.min(1, progress * 2.4);
        const wallY = se.y + span * 0.42 - rise * span * 0.48;
        const shieldOffsets = [-span * 0.62, 0, span * 0.62];
        ctx.globalAlpha = envelope * 0.75;
        ctx.strokeStyle = "#fbbf24";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(se.x, se.y + span * 0.36, span * 0.95, span * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < shieldOffsets.length; i++) {
          const sx = se.x + shieldOffsets[i];
          const sw = i === 1 ? span * 0.44 : span * 0.36;
          const sh = i === 1 ? span * 0.76 : span * 0.62;
          ctx.globalAlpha = envelope * 0.92;
          ctx.fillStyle = i === 1 ? "#64748b" : "#475569";
          ctx.strokeStyle = "#fde047";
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
      case "divine_healing_palm": {
        const handY = se.y - span * 0.58 + Math.sin(progress * Math.PI) * 8;
        ctx.globalAlpha = envelope * 0.45;
        ctx.fillStyle = "#a5d6a7";
        ctx.beginPath();
        ctx.arc(se.x, handY, span * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = envelope * 0.94;
        ctx.fillStyle = "#fff59d";
        ctx.strokeStyle = "#4caf50";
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
        ctx.fillStyle = "#69f0ae";
        for (let i = 0; i < 5; i++) {
          const px = se.x + (i - 2) * span * 0.26;
          const py = handY + span * 0.24 + (progress * 1.4 + i * 0.18) % 1 * span * 0.65;
          ctx.globalAlpha = envelope * 0.9;
          ctx.fillRect(px - 2, py - 6, 4, 12);
          ctx.fillRect(px - 6, py - 2, 12, 4);
        }
        break;
      }
      case "lotus_rebirth_bloom": {
        const openR = span * (0.35 + Math.sin(progress * Math.PI * 0.85) * 0.52);
        ctx.save();
        ctx.translate(se.x, se.y + span * 0.12);
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * Math.PI * 2 + progress * 0.6;
          ctx.save();
          ctx.rotate(a);
          ctx.globalAlpha = envelope * 0.88;
          ctx.fillStyle = i % 2 === 0 ? "#69f0ae" : "#ffe082";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(openR * 0.55, 0, openR * 0.48, openR * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
        ctx.globalAlpha = envelope * 0.85;
        ctx.strokeStyle = "#fff59d";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(se.x, se.y, span * (0.55 + progress * 0.45), 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "jade_elixir_rain": {
        const gx = se.x - span * 0.15;
        const gy = se.y - span * 0.58;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(0.55);
        ctx.globalAlpha = envelope * 0.94;
        ctx.fillStyle = "#26a69a";
        ctx.strokeStyle = "#ffe082";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 8, span * 0.19, 0, Math.PI * 2);
        ctx.arc(0, -10, span * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 8; i++) {
          const dropP = (progress * 1.5 + i * 0.14) % 1;
          const dx = se.x + (i - 3.5) * span * 0.22;
          const dy = gy + span * 0.15 + dropP * span * 0.92;
          ctx.globalAlpha = envelope * (1 - dropP * 0.4);
          ctx.fillStyle = i % 2 === 0 ? "#69f0ae" : "#40c4ff";
          ctx.beginPath();
          ctx.ellipse(dx, dy, 3.5, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "warhorn_resonance_ring": {
        for (let ring = 0; ring < 3; ring++) {
          const rp = Math.max(0, progress - ring * 0.16);
          if (rp <= 0) continue;
          ctx.globalAlpha = envelope * (0.9 - ring * 0.22);
          ctx.strokeStyle = ring === 1 ? "#40c4ff" : "#ffd54f";
          ctx.lineWidth = 4 - ring * 0.8;
          ctx.beginPath();
          ctx.ellipse(se.x, se.y + span * 0.22, span * (0.35 + rp * 1.15), span * (0.14 + rp * 0.36), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = "#ffab00";
        for (let i = 0; i < 5; i++) {
          const px = se.x + (i - 2) * span * 0.3;
          const py = se.y + span * 0.2 - progress * span * (0.65 + i % 2 * 0.28);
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
      case "blinding_sand_gust": {
        const spread = span * (0.55 + progress * 0.72);
        ctx.globalAlpha = envelope * 0.85;
        ctx.fillStyle = "#d7a86e";
        for (let i = 0; i < 10; i++) {
          const a = -0.75 + i / 9 * 1.5;
          const dist = spread * (0.35 + (i * 0.23 + progress) % 0.75);
          const sx = se.x + Math.cos(a) * dist * se.dirX * 0.7;
          const sy = se.y + Math.sin(a) * dist * 0.55;
          ctx.beginPath();
          ctx.arc(sx, sy, 3.5 + i % 3 * 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = "#fff8e1";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(se.x, se.y - span * 0.12, span * 0.28, span * 0.15, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#ff7043";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(se.x - span * 0.24, se.y - span * 0.3);
        ctx.lineTo(se.x + span * 0.24, se.y + span * 0.06);
        ctx.stroke();
        break;
      }
      case "puppet_cut_strings": {
        const cutP = Math.min(1, progress * 1.8);
        ctx.globalAlpha = envelope * 0.88;
        ctx.strokeStyle = "#ce93d8";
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
        ctx.strokeStyle = "#ffd54f";
        ctx.lineWidth = 3.6;
        ctx.beginPath();
        ctx.moveTo(se.x - span * 0.58, se.y - 10 + cutP * 14);
        ctx.lineTo(se.x + span * 0.58, se.y + 10 - cutP * 14);
        ctx.stroke();
        break;
      }
      case "kunai_kill_array": {
        const arrR = span * 0.88;
        ctx.globalAlpha = envelope * 0.86;
        ctx.strokeStyle = "#ab47bc";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * Math.PI * 2 + progress * 1.6;
          const px = se.x + Math.cos(a) * arrR;
          const py = se.y + Math.sin(a) * arrR * 0.52;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        const d = arrR * (1.15 - Math.min(1, progress * 1.9) * 0.92);
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2;
          const kx = se.x + Math.cos(a) * d;
          const ky = se.y + Math.sin(a) * d * 0.72;
          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(a + Math.PI);
          ctx.globalAlpha = envelope * 0.95;
          ctx.fillStyle = "#e0e0e0";
          ctx.strokeStyle = "#7e57c2";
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
      case "sake_gourd_pour": {
        const gx = se.x - span * 0.2 * se.dirX;
        const gy = se.y - span * 0.62;
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(0.68 * se.dirX);
        ctx.globalAlpha = envelope * 0.95;
        ctx.fillStyle = "#d97706";
        ctx.strokeStyle = "#fde68a";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, 9, span * 0.2, 0, Math.PI * 2);
        ctx.arc(0, -10, span * 0.13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 7; i++) {
          const dp = (progress * 1.6 + i * 0.15) % 1;
          const dx = se.x + (i - 3) * span * 0.16;
          const dy = gy + span * 0.18 + dp * span * 0.85;
          ctx.globalAlpha = envelope * (1 - dp * 0.35);
          ctx.fillStyle = i % 2 === 0 ? "#ffb300" : "#ce93d8";
          ctx.beginPath();
          ctx.ellipse(dx, dy, 4, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "parry_crossed_blades": {
        const len = span * (0.62 + Math.min(1, progress * 2) * 0.3);
        ctx.globalAlpha = envelope * 0.96;
        for (const sign of [-1, 1]) {
          ctx.strokeStyle = "#90caf9";
          ctx.lineWidth = 6.5;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.72 * sign, se.y - len * 0.56);
          ctx.lineTo(se.x + len * 0.72 * sign, se.y + len * 0.56);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.68 * sign, se.y - len * 0.52);
          ctx.lineTo(se.x + len * 0.68 * sign, se.y + len * 0.52);
          ctx.stroke();
        }
        ctx.fillStyle = "#fff59d";
        ctx.beginPath();
        ctx.arc(se.x, se.y, 10 + Math.sin(progress * Math.PI * 3) * 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "ember_claw": {
        const len = span * 0.62;
        ctx.globalAlpha = envelope * 0.95;
        for (let i = -1; i <= 1; i++) {
          const oy = i * 11;
          ctx.strokeStyle = i === 0 ? "#ffab00" : "#ff3d00";
          ctx.lineWidth = i === 0 ? 4.4 : 3;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.65 * se.dirX, se.y - len * 0.35 + oy);
          ctx.quadraticCurveTo(se.x, se.y + oy - 10, se.x + len * 0.65 * se.dirX, se.y + len * 0.35 + oy);
          ctx.stroke();
        }
        for (let k = 0; k < 5; k++) {
          const ang = k / 5 * Math.PI * 2 + se.seed;
          const dist = 10 + progress * 30;
          ctx.fillStyle = k % 2 === 0 ? "#fff176" : "#ff6d00";
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(ang) * dist, se.y + Math.sin(ang) * dist - progress * 14, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "earth_dust_crack": {
        const groundY = se.y + se.height * 0.24;
        ctx.globalAlpha = envelope * 0.9;
        ctx.strokeStyle = "#8d6e63";
        ctx.lineWidth = 3.2;
        for (let i = -2; i <= 2; i++) {
          const spreadX = i * 14 * (0.4 + progress * 0.8);
          ctx.beginPath();
          ctx.moveTo(se.x, groundY);
          ctx.lineTo(se.x + spreadX * 0.55, groundY - 5);
          ctx.lineTo(se.x + spreadX, groundY + 6);
          ctx.stroke();
        }
        for (let k = 0; k < 5; k++) {
          const dx = (k - 2) * 14 * (0.5 + progress);
          const dy = -Math.sin(progress * Math.PI) * (18 + k % 3 * 8);
          ctx.fillStyle = k % 2 === 0 ? "#bcaaa4" : "#d7ccc8";
          ctx.beginPath();
          ctx.arc(se.x + dx, groundY + dy, 3.6 - progress * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "volt_snap": {
        const r = span * 0.58;
        ctx.globalAlpha = envelope * 0.96;
        for (let b = 0; b < 2; b++) {
          const sgn = b === 0 ? 1 : -1;
          ctx.strokeStyle = b === 0 ? "#fff59d" : "#40c4ff";
          ctx.lineWidth = b === 0 ? 3.8 : 2.4;
          ctx.beginPath();
          ctx.moveTo(se.x - r * 0.5 * sgn, se.y - r * 0.72);
          ctx.lineTo(se.x + r * 0.14 * sgn, se.y - r * 0.12);
          ctx.lineTo(se.x - r * 0.16 * sgn, se.y + r * 0.12);
          ctx.lineTo(se.x + r * 0.48 * sgn, se.y + r * 0.68);
          ctx.stroke();
        }
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(se.x, se.y, 7 + Math.sin(progress * Math.PI) * 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "venom_drip": {
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = "#76ff03";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(se.x - 18, se.y - 14);
        ctx.lineTo(se.x + 18, se.y + 10);
        ctx.stroke();
        for (let d = 0; d < 4; d++) {
          const dx = (d - 1.5) * 13;
          const dy = -6 + progress * (26 + d * 5);
          ctx.fillStyle = d % 2 === 0 ? "#69f0ae" : "#9c27b0";
          ctx.beginPath();
          ctx.ellipse(se.x + dx, se.y + dy, 3.2, 5.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "shadow_step_claw": {
        ctx.globalAlpha = envelope * 0.45;
        ctx.fillStyle = "#311b92";
        ctx.beginPath();
        ctx.ellipse(se.x - 22 * se.dirX * (1 - progress * 0.5), se.y, 18, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        const len = span * 0.62;
        ctx.globalAlpha = envelope * 0.95;
        for (let i = -1; i <= 1; i++) {
          const offset = i * 11;
          ctx.strokeStyle = i === 0 ? "#ce93d8" : "#7e57c2";
          ctx.lineWidth = i === 0 ? 4.2 : 2.8;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.6 * se.dirX, se.y - len * 0.4 + offset);
          ctx.lineTo(se.x + len * 0.6 * se.dirX, se.y + len * 0.4 + offset);
          ctx.stroke();
        }
        break;
      }
      case "metal_xslash": {
        const len = span * 0.6;
        ctx.globalAlpha = envelope * 0.95;
        for (const sgn of [-1, 1]) {
          ctx.strokeStyle = "#90a4ae";
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.62 * sgn, se.y - len * 0.48);
          ctx.lineTo(se.x + len * 0.62 * sgn, se.y + len * 0.48);
          ctx.stroke();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(se.x - len * 0.56 * sgn, se.y - len * 0.44);
          ctx.lineTo(se.x + len * 0.56 * sgn, se.y + len * 0.44);
          ctx.stroke();
        }
        for (let k = 0; k < 4; k++) {
          const a = k * Math.PI / 2 + 0.4;
          const dist = 10 + progress * 24;
          ctx.fillStyle = "#fbbf24";
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(a) * dist, se.y + Math.sin(a) * dist, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "water_splash_pop": {
        const r = 12 + progress * 28;
        ctx.globalAlpha = envelope * 0.85;
        ctx.strokeStyle = "#4fc3f7";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = k / 6 * Math.PI * 2 + se.seed;
          const dist = r * 1.1;
          ctx.fillStyle = k % 2 === 0 ? "#e1f5fe" : "#29b6f6";
          ctx.beginPath();
          ctx.arc(se.x + Math.cos(a) * dist, se.y + Math.sin(a) * dist, 3.2 - progress * 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "ice_crystal_shatter": {
        ctx.globalAlpha = envelope * 0.92;
        for (let k = 0; k < 6; k++) {
          const a = k / 6 * Math.PI * 2;
          const dist = 10 + progress * 26;
          const sx = se.x + Math.cos(a) * dist;
          const sy = se.y + Math.sin(a) * dist;
          ctx.fillStyle = k % 2 === 0 ? "#e0f7fa" : "#4dd0e1";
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
      case "shadow_eclipse_claw": {
        const r = span * 0.65;
        ctx.globalAlpha = envelope * 0.9;
        ctx.strokeStyle = "#512da8";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * 0.62, -Math.PI * 0.65, Math.PI * 0.65);
        ctx.stroke();
        ctx.strokeStyle = "#e1bee7";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r * 0.62, -Math.PI * 0.55, Math.PI * 0.55);
        ctx.stroke();
        for (let i = -1; i <= 1; i += 2) {
          ctx.strokeStyle = "#b388ff";
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(se.x - r * 0.5 * se.dirX, se.y + i * 14);
          ctx.lineTo(se.x + r * 0.55 * se.dirX, se.y - i * 18);
          ctx.stroke();
        }
        break;
      }
      case "solar_halo_burst": {
        const r = 16 + progress * 30;
        ctx.globalAlpha = envelope * 0.92;
        ctx.strokeStyle = "#ffd54f";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(se.x, se.y, r, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 8; k++) {
          const a = k / 8 * Math.PI * 2 + progress * 0.8;
          ctx.strokeStyle = k % 2 === 0 ? "#ffffff" : "#ffca28";
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(se.x + Math.cos(a) * (r * 0.55), se.y + Math.sin(a) * (r * 0.55));
          ctx.lineTo(se.x + Math.cos(a) * (r * 1.25), se.y + Math.sin(a) * (r * 1.25));
          ctx.stroke();
        }
        break;
      }
    }
    ctx.restore();
  }
  allocSlashArc() {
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
  allocProjectile() {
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
  allocBeamWave() {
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
  allocSpecialEffect() {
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
  getUnitCenter(target) {
    if (this.unitCenterOverride) {
      return this.unitCenterOverride(target);
    }
    if (!this.canvas || typeof document === "undefined") return null;
    let el = null;
    if (target === "A" || target === "B") {
      const selector = target === "A" ? ".arena-unit-box.side-player.active-combatant, .arena-unit-box.side-player" : ".arena-unit-box.side-enemy.active-combatant, .arena-unit-box.side-enemy";
      el = document.querySelector(selector);
    } else if (typeof target === "string") {
      el = document.getElementById(target) || document.querySelector(`[data-fighter-id="${target}"]`) || document.querySelector(target);
    } else {
      el = target;
    }
    if (!el || typeof el.getBoundingClientRect !== "function") {
      const isPlayer = target === "A";
      return {
        x: isPlayer ? this.width * 0.28 : this.width * 0.72,
        y: this.height * 0.52,
        width: 120,
        height: 140
      };
    }
    const spriteEl = el.classList.contains("unit-sprite-frame") ? el : (typeof el.querySelector === "function" ? el.querySelector(".unit-sprite-frame") : null) || el;
    const canvasRect = this.canvas.getBoundingClientRect();
    const elRect = spriteEl.getBoundingClientRect();
    return {
      x: elRect.left - canvasRect.left + elRect.width / 2,
      y: elRect.top - canvasRect.top + elRect.height / 2,
      width: elRect.width,
      height: elRect.height
    };
  }
  // ==========================================================================
  // Visual FX Triggers (Phase 0 - Phase 5)
  // ==========================================================================
  /**
   * ละอองแสงธรรมชาติในฉากต่อสู้ (Ambient Mana Motes)
   */
  spawnAmbientMote() {
    const p = this.allocParticle();
    if (!p) return;
    p.type = "circle";
    p.x = Math.random() * this.width;
    p.y = this.height * 0.2 + Math.random() * (this.height * 0.7);
    p.vx = (Math.random() - 0.5) * 0.35;
    p.vy = -0.35 - Math.random() * 0.45;
    p.radius = 1.2 + Math.random() * 2.2;
    p.color = Math.random() > 0.4 ? "rgba(255, 235, 179, 0.7)" : "rgba(129, 212, 250, 0.6)";
    p.alpha = 0.55 + Math.random() * 0.35;
    p.alphaDecay = 8e-3 + Math.random() * 6e-3;
    p.life = 0;
    p.maxLife = 90 + Math.floor(Math.random() * 60);
  }
  /**
   * Phase 1: Elemental Cast Stance & Charge Aura (ออร่าหมุนวนรอบตัวผู้ใช้ตามธาตุ)
   */
  spawnElementalAura(target, element = "neutral", durationMs = 700) {
    const center = this.getUnitCenter(target);
    if (!center) return;
    const colors = ELEMENT_CANVAS_COLORS[element.toLowerCase()] || ELEMENT_CANVAS_COLORS.neutral;
    const count = 35;
    for (let i = 0; i < count; i++) {
      const p = this.allocParticle();
      if (!p) break;
      const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
      const dist = center.width * 0.45 + Math.random() * 15;
      p.x = center.x + Math.cos(angle) * dist;
      p.y = center.y + Math.sin(angle) * (dist * 0.45);
      const tangentAngle = angle + Math.PI / 2;
      p.vx = Math.cos(tangentAngle) * (1.2 + Math.random() * 1.5);
      p.vy = -1.5 - Math.random() * 2.5;
      p.ax = -Math.cos(angle) * 0.4;
      p.type = element === "lightning" || element === "electric" ? "spark" : element === "ice" ? "star" : "circle";
      p.radius = 2 + Math.random() * 3.5;
      p.radiusEnd = 0.8;
      p.color = Math.random() > 0.5 ? colors.primary : colors.glow;
      p.alpha = 0.9;
      p.alphaDecay = 0.022;
      p.life = 0;
      p.maxLife = Math.floor(durationMs / 1e3 * 60 * (0.6 + Math.random() * 0.4));
      p.blendMode = "lighter";
    }
    const ring = this.allocParticle();
    if (ring) {
      ring.type = "ring";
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
      ring.maxLife = Math.floor(durationMs / 1e3 * 60);
      ring.blendMode = "lighter";
    }
  }
  /**
   * Phase 2A: Slash Arc Attack (เส้นทางคมดาบ/คลื่นพลังพุ่งผ่าฟันเป้าหมาย รองรับการหมุนองศาสำหรับ Multi-Strike)
   */
  spawnSlashBurst(attTarget, defTarget, options = {}) {
    const att = this.getUnitCenter(attTarget);
    const def = this.getUnitCenter(defTarget);
    if (!def) return;
    const colors = this.resolveElementColors(options.element, options.colorOverride);
    const isCrit = options.isCrit ?? false;
    const scale = options.scale ?? 1;
    const arc = this.allocSlashArc();
    if (arc) {
      const dirX = att && att.x < def.x ? 1 : -1;
      const angle = options.angleDeg !== void 0 ? options.angleDeg * Math.PI / 180 : (isCrit ? -0.35 : 0.25) * Math.PI;
      const len = def.width * 0.85 * scale;
      arc.x1 = def.x - Math.cos(angle) * len * dirX;
      arc.y1 = def.y - Math.sin(angle) * len;
      arc.x2 = def.x + Math.cos(angle) * len * dirX;
      arc.y2 = def.y + Math.sin(angle) * len;
      arc.cx = def.x + (isCrit ? 15 : -15) * dirX;
      arc.cy = def.y - 12 * scale;
      arc.color = isCrit ? "#ff1744" : colors.primary;
      arc.coreColor = isCrit ? "#ffff00" : "#ffffff";
      arc.width = (isCrit ? 6 : 4) * Math.max(0.8, scale);
      arc.alpha = 1;
      arc.life = 0;
      arc.maxLife = isCrit ? 18 : 13;
    }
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
        arcCross.color = "#ff9100";
        arcCross.coreColor = "#ffffff";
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
  spawnProjectile(attTarget, defTargets, options = {}) {
    const att = this.getUnitCenter(attTarget);
    if (!att) return;
    const targetList = Array.isArray(defTargets) ? defTargets : [defTargets];
    const resolvedDefs = targetList.map((t) => this.getUnitCenter(t)).filter((c) => Boolean(c));
    if (resolvedDefs.length === 0) return;
    const elemKey = options.element?.toLowerCase() || "neutral";
    const colors = this.resolveElementColors(elemKey, options.colorOverride);
    const style = options.style || (elemKey === "fire" ? "fireball" : elemKey === "wind" ? "crescent_blade" : elemKey === "water" ? "water_droplet" : elemKey === "ice" ? "snowflake" : elemKey === "poison" ? "poison_needle" : elemKey === "earth" ? "rock_boulder" : elemKey === "plant" ? "leaf_petal" : elemKey === "lightning" || elemKey === "electric" ? "bolt" : "orb");
    const duration = Math.max(0.08, (options.durationMs ?? 190) / 1e3);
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
        const arcLift = style === "bolt" || style === "crescent_blade" ? spreadIndex * 20 : 26 + spreadIndex * 18;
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
        pr.coreColor = options.isCrit ? "#fff59d" : colors.glow;
        pr.radius = (options.isCrit ? 11 : 8.5) - Math.min(2, volleyCount - 1);
        pr.duration = duration;
        pr.seed = Math.random() * 100;
      }
    }
  }
  /**
   * Phase 2E: Elemental Beams, Lightning Strikes, Expanding Waves & Ground Pillars
   */
  spawnBeamWave(attTarget, defTargets, options = {}) {
    const att = this.getUnitCenter(attTarget);
    if (!att) return;
    const targetList = Array.isArray(defTargets) ? defTargets : [defTargets];
    const resolvedDefs = targetList.map((t) => this.getUnitCenter(t)).filter((c) => Boolean(c));
    if (resolvedDefs.length === 0) return;
    const elemKey = options.element?.toLowerCase() || "neutral";
    const colors = this.resolveElementColors(elemKey, options.colorOverride);
    const kind = options.kind || (elemKey === "lightning" || elemKey === "electric" ? "lightning" : elemKey === "earth" || elemKey === "ice" || elemKey === "plant" ? "pillar" : elemKey === "water" || elemKey === "wind" ? "wave" : "beam");
    const duration = Math.max(0.16, (options.durationMs ?? 360) / 1e3);
    const width = options.width ?? (kind === "pillar" ? 34 : kind === "wave" ? 44 : 18);
    if (kind === "wave" && resolvedDefs.length > 1) {
      const avgX = resolvedDefs.reduce((s, d) => s + d.x, 0) / resolvedDefs.length;
      const avgY = resolvedDefs.reduce((s, d) => s + d.y, 0) / resolvedDefs.length;
      const minY = Math.min(...resolvedDefs.map((d) => d.y));
      const maxY = Math.max(...resolvedDefs.map((d) => d.y));
      const bw = this.allocBeamWave();
      if (bw) {
        bw.kind = "wave";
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
  spawnHeavyCrush(defTarget, element = "earth", colorOverride) {
    const center = this.getUnitCenter(defTarget);
    if (!center) return;
    const colors = this.resolveElementColors(element, colorOverride);
    const footY = center.y + center.height * 0.28;
    for (let r = 0; r < 2; r++) {
      const ring = this.allocParticle();
      if (!ring) break;
      ring.type = "shockwave";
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
      ring.blendMode = "lighter";
    }
    for (let i = 0; i < 20; i++) {
      const p = this.allocParticle();
      if (!p) break;
      const side = Math.random() > 0.5 ? 1 : -1;
      p.type = i % 3 === 0 ? "hex" : "spark";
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
      p.blendMode = "lighter";
    }
  }
  /**
   * Phase 2G: เอฟเฟกต์กระทบ/ร่ายเฉพาะสกิล (เขี้ยวขย้ำ, กรงเล็บ 3 คม, ระฆังทอง, กระจกยาตะ, ระเบิดควัน, กับดัก)
   */
  spawnSpecialImpact(attTarget, defTarget, options) {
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
    se.duration = Math.max(0.18, (options.durationMs ?? 420) / 1e3);
    se.seed = Math.random() * 100;
  }
  /**
   * Phase 2B: Hit Impact Spark & Shockwave (ประกายไฟปะทะและคลื่นกระแทก)
   */
  spawnHitSpark(defTarget, mode = "normal", element) {
    const center = this.getUnitCenter(defTarget);
    if (!center) return;
    const colors = ELEMENT_CANVAS_COLORS[element?.toLowerCase() || "neutral"] || ELEMENT_CANVAS_COLORS.neutral;
    const isCrit = mode === "crit";
    const isGuard = mode === "guard";
    const shock = this.allocParticle();
    if (shock) {
      shock.type = "shockwave";
      shock.x = center.x;
      shock.y = center.y;
      shock.vx = 0;
      shock.vy = 0;
      shock.radius = 8;
      shock.radiusEnd = isCrit ? center.width * 1.1 : center.width * 0.75;
      shock.color = isCrit ? "#ff3d00" : isGuard ? "#00e5ff" : colors.glow;
      shock.lineWidth = isCrit ? 4 : 2.5;
      shock.alpha = 1;
      shock.alphaDecay = isCrit ? 0.045 : 0.06;
      shock.life = 0;
      shock.maxLife = isCrit ? 22 : 16;
      shock.blendMode = "lighter";
    }
    const sparkCount = isCrit ? 42 : isGuard ? 28 : 24;
    for (let i = 0; i < sparkCount; i++) {
      const p = this.allocParticle();
      if (!p) break;
      const angle = Math.random() * Math.PI * 2;
      const speed = (isCrit ? 4.5 : 2.5) + Math.random() * (isCrit ? 6.5 : 4);
      p.type = isGuard ? "hex" : isCrit ? "star" : "spark";
      p.x = center.x + (Math.random() - 0.5) * 12;
      p.y = center.y + (Math.random() - 0.5) * 12;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.ax = 0;
      p.ay = 0.15;
      p.radius = isCrit ? 3.5 + Math.random() * 2 : 2 + Math.random() * 1.5;
      p.radiusEnd = 0.5;
      p.lineWidth = isCrit ? 2.5 : 1.5;
      p.color = isCrit ? Math.random() > 0.4 ? "#ff1744" : "#ffea00" : isGuard ? Math.random() > 0.3 ? "#00e5ff" : "#ffffff" : Math.random() > 0.5 ? colors.primary : colors.glow;
      p.alpha = 1;
      p.alphaDecay = isCrit ? 0.038 : 0.052;
      p.life = 0;
      p.maxLife = isCrit ? 26 : 18;
      p.blendMode = "lighter";
    }
    if (isCrit) {
      this.triggerScreenFlash("#ffeb3b", 0.35);
    }
  }
  /**
   * Phase 2C: Dodge Evade Wind Streaks (เส้นสายลมเมื่อเป้าหมายหลบหลีกการโจมตีได้)
   */
  spawnDodgeTrail(defTarget, evadeDirX = 1) {
    const center = this.getUnitCenter(defTarget);
    if (!center) return;
    const dir = evadeDirX >= 0 ? 1 : -1;
    for (let i = 0; i < 10; i++) {
      const p = this.allocParticle();
      if (!p) break;
      p.type = "streak";
      p.x = center.x + (Math.random() - 0.5) * (center.width * 0.35);
      p.y = center.y + (Math.random() - 0.5) * (center.height * 0.65);
      p.vx = dir * (2.6 + Math.random() * 2.8);
      p.vy = -0.35 + (Math.random() - 0.5) * 0.6;
      p.radius = 2;
      p.lineWidth = 1.6 + Math.random() * 1.2;
      p.color = Math.random() > 0.35 ? "#e0f7fa" : "#ffffff";
      p.alpha = 0.85;
      p.alphaDecay = 0.055;
      p.life = 0;
      p.maxLife = 18;
      p.blendMode = "lighter";
    }
  }
  /**
   * Phase 3: Self-Buff, Heal & Shield Particles (เสาแสงสีทอง ละอองฮีล และเกราะหกเหลี่ยม)
   */
  spawnBuffParticles(target, type = "buff") {
    const center = this.getUnitCenter(target);
    if (!center) return;
    if (type === "heal") {
      for (let i = 0; i < 26; i++) {
        const p = this.allocParticle();
        if (!p) break;
        p.type = i % 3 === 0 ? "cross" : "circle";
        p.x = center.x + (Math.random() - 0.5) * (center.width * 0.7);
        p.y = center.y + center.height * 0.35 - Math.random() * 20;
        p.vx = (Math.random() - 0.5) * 0.8;
        p.vy = -1.8 - Math.random() * 2.2;
        p.radius = p.type === "cross" ? 4 : 2.5 + Math.random() * 2;
        p.color = Math.random() > 0.3 ? "#69f0ae" : "#b9f6ca";
        p.lineWidth = 2;
        p.alpha = 0.95;
        p.alphaDecay = 0.024;
        p.life = 0;
        p.maxLife = 38;
        p.blendMode = "lighter";
      }
    } else if (type === "shield") {
      for (let i = 0; i < 20; i++) {
        const p = this.allocParticle();
        if (!p) break;
        const angle = Math.PI * 2 * i / 20;
        const dist = center.width * 0.45;
        p.type = "hex";
        p.x = center.x + Math.cos(angle) * dist;
        p.y = center.y + Math.sin(angle) * (dist * 0.65);
        p.vx = Math.cos(angle) * 0.6;
        p.vy = Math.sin(angle) * 0.4;
        p.radius = 5 + Math.random() * 3;
        p.color = "#00e5ff";
        p.lineWidth = 1.8;
        p.alpha = 0.9;
        p.alphaDecay = 0.03;
        p.life = 0;
        p.maxLife = 32;
        p.blendMode = "lighter";
      }
    } else if (type === "sp") {
      for (let i = 0; i < 22; i++) {
        const p = this.allocParticle();
        if (!p) break;
        p.type = "circle";
        p.x = center.x + (Math.random() - 0.5) * (center.width * 0.6);
        p.y = center.y + center.height * 0.25 - Math.random() * 15;
        p.vx = (Math.random() - 0.5) * 0.6;
        p.vy = -1.6 - Math.random() * 1.8;
        p.radius = 2.2 + Math.random() * 2;
        p.color = "#40c4ff";
        p.alpha = 0.9;
        p.alphaDecay = 0.028;
        p.life = 0;
        p.maxLife = 34;
        p.blendMode = "lighter";
      }
    } else if (type === "cleanse") {
      for (let i = 0; i < 28; i++) {
        const p = this.allocParticle();
        if (!p) break;
        const angle = Math.random() * Math.PI * 2;
        const spd = 2 + Math.random() * 3.5;
        p.type = "star";
        p.x = center.x;
        p.y = center.y;
        p.vx = Math.cos(angle) * spd;
        p.vy = Math.sin(angle) * spd;
        p.radius = 3.5 + Math.random() * 2.5;
        p.color = "#fff59d";
        p.alpha = 1;
        p.alphaDecay = 0.035;
        p.life = 0;
        p.maxLife = 30;
        p.blendMode = "lighter";
      }
    } else {
      for (let i = 0; i < 24; i++) {
        const p = this.allocParticle();
        if (!p) break;
        p.type = "spark";
        p.x = center.x + (Math.random() - 0.5) * (center.width * 0.7);
        p.y = center.y + center.height * 0.35 - Math.random() * 20;
        p.vx = 0;
        p.vy = -2.2 - Math.random() * 2.5;
        p.radius = 2.5 + Math.random() * 2;
        p.color = Math.random() > 0.4 ? "#ffd54f" : "#ffb300";
        p.alpha = 0.95;
        p.alphaDecay = 0.03;
        p.life = 0;
        p.maxLife = 35;
        p.blendMode = "lighter";
      }
    }
  }
  /**
   * Phase 4: Debuff & Status CC Particles (หมอกมืดกดทับ, ดาวมึนงง, เกล็ดน้ำแข็งแช่แข็ง)
   */
  spawnDebuffParticles(target, statusType = "debuff") {
    const center = this.getUnitCenter(target);
    if (!center) return;
    if (statusType === "stun") {
      for (let i = 0; i < 6; i++) {
        const p = this.allocParticle();
        if (!p) break;
        const startAngle = Math.PI * 2 * i / 6;
        p.type = "star";
        p.x = center.x + Math.cos(startAngle) * (center.width * 0.35);
        p.y = center.y - center.height * 0.45;
        p.vx = -Math.sin(startAngle) * 1.8;
        p.vy = Math.cos(startAngle) * 0.6;
        p.radius = 4;
        p.color = "#ffeb3b";
        p.alpha = 1;
        p.alphaDecay = 0.02;
        p.life = 0;
        p.maxLife = 45;
        p.blendMode = "lighter";
      }
    } else if (statusType === "freeze") {
      for (let i = 0; i < 22; i++) {
        const p = this.allocParticle();
        if (!p) break;
        p.type = "star";
        p.x = center.x + (Math.random() - 0.5) * (center.width * 0.7);
        p.y = center.y + center.height * 0.4 - Math.random() * 15;
        p.vx = (Math.random() - 0.5) * 0.5;
        p.vy = -0.8 - Math.random() * 1.4;
        p.radius = 3 + Math.random() * 3;
        p.color = "#80deea";
        p.alpha = 0.9;
        p.alphaDecay = 0.025;
        p.life = 0;
        p.maxLife = 38;
        p.blendMode = "lighter";
      }
    } else if (statusType === "burn") {
      for (let i = 0; i < 22; i++) {
        const p = this.allocParticle();
        if (!p) break;
        p.type = "circle";
        p.x = center.x + (Math.random() - 0.5) * (center.width * 0.6);
        p.y = center.y + (Math.random() - 0.5) * (center.height * 0.5);
        p.vx = (Math.random() - 0.5) * 0.8;
        p.vy = -1.8 - Math.random() * 2.2;
        p.radius = 3 + Math.random() * 3;
        p.color = Math.random() > 0.4 ? "#ff5722" : "#ffab00";
        p.alpha = 0.9;
        p.alphaDecay = 0.035;
        p.life = 0;
        p.maxLife = 28;
        p.blendMode = "lighter";
      }
    } else if (statusType === "poison") {
      for (let i = 0; i < 20; i++) {
        const p = this.allocParticle();
        if (!p) break;
        p.type = "circle";
        p.x = center.x + (Math.random() - 0.5) * (center.width * 0.6);
        p.y = center.y + center.height * 0.3 - Math.random() * 15;
        p.vx = (Math.random() - 0.5) * 0.5;
        p.vy = -1.2 - Math.random() * 1.5;
        p.radius = 3.5 + Math.random() * 3.5;
        p.color = Math.random() > 0.5 ? "#ab47bc" : "#66bb6a";
        p.alpha = 0.85;
        p.alphaDecay = 0.028;
        p.life = 0;
        p.maxLife = 34;
        p.blendMode = "lighter";
      }
    } else {
      for (let i = 0; i < 24; i++) {
        const p = this.allocParticle();
        if (!p) break;
        p.type = "circle";
        p.x = center.x + (Math.random() - 0.5) * (center.width * 0.7);
        p.y = center.y - center.height * 0.4 + Math.random() * 15;
        p.vx = (Math.random() - 0.5) * 0.6;
        p.vy = 1.8 + Math.random() * 2;
        p.radius = 3 + Math.random() * 3;
        p.color = Math.random() > 0.4 ? "#d32f2f" : "#7b1fa2";
        p.alpha = 0.9;
        p.alphaDecay = 0.03;
        p.life = 0;
        p.maxLife = 32;
        p.blendMode = "lighter";
      }
    }
  }
  /**
   * Phase 3A: วงแสงสปอตไลท์และรูนออร่าพุ่งขึ้นสำหรับท่าไม้ตาย (Ultimate Spotlight)
   */
  spawnUltimateSpotlight(casterTarget, element = "neutral") {
    const center = this.getUnitCenter(casterTarget);
    if (!center) return;
    const colors = ELEMENT_CANVAS_COLORS[element.toLowerCase()] || ELEMENT_CANVAS_COLORS.neutral;
    this.spotlightX = center.x;
    this.spotlightY = center.y;
    this.spotlightRadius = Math.max(88, center.width * 0.92);
    this.spotlightColor = colors.primary;
    this.spotlightAlpha = 0.88;
    for (let r = 0; r < 2; r++) {
      const ring = this.allocParticle();
      if (!ring) break;
      ring.type = "shockwave";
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
      ring.blendMode = "lighter";
    }
    const footY = center.y + center.height * 0.3;
    for (let i = 0; i < 22; i++) {
      const p = this.allocParticle();
      if (!p) break;
      p.type = i % 3 === 0 ? "star" : "spark";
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
      p.blendMode = "lighter";
    }
  }
  /**
   * Phase 0 Signature Engine: ระเบิดบรรยากาศ Domain เต็มสนามสำหรับท่าไม้ตายระดับ S และ SS
   */
  spawnSignatureDomainBurst(domainStyle, primaryColor, glowColor, intensity = 1.2) {
    const w = this.width || 640;
    const h = this.height || 360;
    const count = Math.min(68, Math.max(20, Math.round(34 * intensity)));
    this.flashColor = glowColor;
    this.flashAlpha = Math.min(0.42, 0.22 * intensity);
    for (let i = 0; i < count; i++) {
      const p = this.allocParticle();
      if (!p) break;
      p.life = 0;
      p.blendMode = "lighter";
      if (domainStyle === "hellfire") {
        p.type = i % 3 === 0 ? "star" : "spark";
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
      } else if (domainStyle === "radiant_feathers") {
        p.type = i % 2 === 0 ? "star" : "circle";
        p.x = Math.random() * w;
        p.y = -12 + Math.random() * (h * 0.35);
        p.vx = (Math.random() - 0.5) * 1.6;
        p.vy = 1.4 + Math.random() * 2.2;
        p.ay = 0.01;
        p.rotationSpeed = 0.14;
        p.radius = 3.2 + Math.random() * 3.5;
        p.color = i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? glowColor : primaryColor;
        p.alpha = 0.95;
        p.alphaDecay = 0.02;
        p.maxLife = 46;
      } else if (domainStyle === "siren_chorus" || domainStyle === "abyssal_tide") {
        p.type = i % 4 === 0 ? "ring" : "circle";
        p.x = Math.random() * w;
        p.y = h * (0.25 + Math.random() * 0.7);
        p.vx = (domainStyle === "abyssal_tide" ? 2.6 : 1.2) * (Math.random() > 0.5 ? 1 : -1);
        p.vy = -1.2 - Math.random() * 1.8;
        p.radius = p.type === "ring" ? 8 : 3 + Math.random() * 3.5;
        p.radiusEnd = p.type === "ring" ? 38 : p.radius;
        p.lineWidth = 2;
        p.color = i % 2 === 0 ? glowColor : primaryColor;
        p.alpha = 0.88;
        p.alphaDecay = 0.022;
        p.maxLife = 42;
      } else if (domainStyle === "fortress_quake") {
        p.type = "hex";
        p.x = Math.random() * w;
        p.y = h * (0.7 + Math.random() * 0.3);
        p.vx = (Math.random() - 0.5) * 1.1;
        p.vy = -2.2 - Math.random() * 3;
        p.ay = 0.06;
        p.rotationSpeed = (Math.random() - 0.5) * 0.2;
        p.radius = 4 + Math.random() * 4.5;
        p.color = i % 2 === 0 ? primaryColor : glowColor;
        p.alpha = 0.9;
        p.alphaDecay = 0.024;
        p.maxLife = 38;
      } else {
        const angle = Math.PI * 2 * i / count;
        p.type = i % 2 === 0 ? "spark" : "star";
        p.x = w * 0.5 + Math.cos(angle) * 28;
        p.y = h * 0.52 + Math.sin(angle) * 20;
        p.vx = Math.cos(angle) * (3.2 + Math.random() * 3);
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
  spawnSignatureRuneSigil(target, primaryColor, glowColor, scale = 1.15) {
    const center = this.getUnitCenter(target);
    if (!center) return;
    const baseR = Math.max(26, center.width * 0.42 * scale);
    for (let r = 0; r < 2; r++) {
      const ring = this.allocParticle();
      if (!ring) break;
      ring.type = "shockwave";
      ring.x = center.x;
      ring.y = center.y + center.height * 0.14;
      ring.radius = baseR * (0.45 + r * 0.22);
      ring.radiusEnd = baseR * (1.45 + r * 0.4);
      ring.color = r === 0 ? glowColor : primaryColor;
      ring.lineWidth = r === 0 ? 3.2 : 2;
      ring.alpha = 0.94;
      ring.alphaDecay = 0.03;
      ring.life = 0;
      ring.maxLife = 30 + r * 6;
      ring.blendMode = "lighter";
    }
    for (let i = 0; i < 12; i++) {
      const p = this.allocParticle();
      if (!p) break;
      const angle = Math.PI * 2 * i / 12;
      p.type = i % 2 === 0 ? "star" : "hex";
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
      p.blendMode = "lighter";
    }
  }
  /**
   * Phase 3B: เอฟเฟกต์สลายพลังเมื่อยูนิตหมดสภาพ (Dramatic KO Soul & Shatter Burst)
   */
  spawnKoBurst(target, element = "neutral") {
    const center = this.getUnitCenter(target);
    if (!center) return;
    const colors = ELEMENT_CANVAS_COLORS[element.toLowerCase()] || ELEMENT_CANVAS_COLORS.neutral;
    const fadeRing = this.allocParticle();
    if (fadeRing) {
      fadeRing.type = "ring";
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
      fadeRing.blendMode = "lighter";
    }
    for (let i = 0; i < 24; i++) {
      const p = this.allocParticle();
      if (!p) break;
      const isWisp = i % 2 === 0;
      p.type = isWisp ? "circle" : "hex";
      p.x = center.x + (Math.random() - 0.5) * (center.width * 0.58);
      p.y = center.y + (Math.random() - 0.5) * (center.height * 0.52);
      p.vx = (Math.random() - 0.5) * (isWisp ? 1.2 : 3.2);
      p.vy = isWisp ? -1.4 - Math.random() * 1.9 : -0.8 + (Math.random() - 0.5) * 2.4;
      p.ay = isWisp ? -0.02 : 0.06;
      p.radius = isWisp ? 3.5 + Math.random() * 3.5 : 2.5 + Math.random() * 2.2;
      p.rotationSpeed = isWisp ? 0 : (Math.random() - 0.5) * 0.18;
      p.color = i % 3 === 0 ? "#e0e0e0" : i % 2 === 0 ? colors.secondary : colors.primary;
      p.alpha = 0.9;
      p.alphaDecay = 0.028;
      p.life = 0;
      p.maxLife = 34;
      p.blendMode = "lighter";
    }
  }
  /**
   * Phase 3C: ลำแสงและวงเวทอัญเชิญยูนิตสำรองลงสนาม (Tag Swap Summon Column)
   */
  spawnSwapSummon(target, element = "neutral") {
    const center = this.getUnitCenter(target);
    if (!center) return;
    const colors = ELEMENT_CANVAS_COLORS[element.toLowerCase()] || ELEMENT_CANVAS_COLORS.gold;
    const footY = center.y + center.height * 0.28;
    const groundRing = this.allocParticle();
    if (groundRing) {
      groundRing.type = "shockwave";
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
      groundRing.blendMode = "lighter";
    }
    for (let i = 0; i < 18; i++) {
      const p = this.allocParticle();
      if (!p) break;
      p.type = i % 3 === 0 ? "star" : "spark";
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
      p.blendMode = "lighter";
    }
  }
  /**
   * กระพริบหน้าจอเต็มพื้นที่ Canvas ชั่วขณะ
   */
  triggerScreenFlash(color = "#ffffff", alpha = 0.35) {
    this.flashColor = color;
    this.flashAlpha = alpha;
  }
};
var arenaCanvas = new ArenaCanvasController();

// src/sim/test_skill_vfx_phase1.ts
function assert(condition, msg) {
  if (!condition) throw new Error(`[FAIL] ${msg}`);
  console.log(`  \u2713 ${msg}`);
}
function createMockCtx(spy) {
  let _strokeStyle = "#ffffff";
  let _fillStyle = "#ffffff";
  return {
    save() {
    },
    restore() {
    },
    clearRect() {
    },
    fillRect() {
      spy.fillCount++;
    },
    translate() {
    },
    rotate() {
    },
    scale() {
    },
    beginPath() {
    },
    closePath() {
    },
    moveTo() {
    },
    lineTo() {
    },
    quadraticCurveTo() {
    },
    bezierCurveTo() {
    },
    arc() {
    },
    ellipse() {
    },
    roundRect() {
    },
    createLinearGradient() {
      return { addColorStop() {
      } };
    },
    fill() {
      spy.fillCount++;
    },
    stroke() {
      spy.strokeCount++;
    },
    set globalCompositeOperation(_v) {
    },
    set globalAlpha(_v) {
    },
    set lineCap(_v) {
    },
    set lineJoin(_v) {
    },
    set lineWidth(_v) {
    },
    set strokeStyle(v) {
      _strokeStyle = String(v);
      spy.lastStrokeStyle = _strokeStyle;
    },
    get strokeStyle() {
      return _strokeStyle;
    },
    set fillStyle(v) {
      _fillStyle = String(v);
      spy.lastFillStyle = _fillStyle;
    },
    get fillStyle() {
      return _fillStyle;
    }
  };
}
console.log("======================================================================");
console.log("  \u0E17\u0E14\u0E2A\u0E2D\u0E1A Skill VFX System Phase 1: Canvas Primitives & Shape Library   ");
console.log("======================================================================\n");
console.log("\u3010 1. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E42\u0E17\u0E19\u0E2A\u0E35\u0E18\u0E32\u0E15\u0E38\u0E25\u0E21 (\u0E43\u0E1A\u0E21\u0E35\u0E14\u0E25\u0E21\u0E2A\u0E35\u0E40\u0E17\u0E32\u0E40\u0E07\u0E34\u0E19) \u0E41\u0E25\u0E30\u0E08\u0E33\u0E19\u0E27\u0E19\u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A\u0E43\u0E2B\u0E21\u0E48 \u3011");
assert(
  ELEMENT_CANVAS_COLORS.wind.primary === "#78909c" && ELEMENT_CANVAS_COLORS.wind.secondary === "#cfd8dc",
  `wind palette \u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E35\u0E40\u0E17\u0E32\u0E40\u0E07\u0E34\u0E19 (${ELEMENT_CANVAS_COLORS.wind.primary} / ${ELEMENT_CANVAS_COLORS.wind.secondary})`
);
assert(ALL_PROJECTILE_STYLES.length === 21, `ProjectileStyle \u0E21\u0E35\u0E04\u0E23\u0E1A 21 \u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A (\u0E23\u0E27\u0E21\u0E2A\u0E32\u0E22\u0E41\u0E1E\u0E17\u0E22\u0E4C\u0E41\u0E25\u0E30\u0E40\u0E23\u0E48\u0E07\u0E1B\u0E0F\u0E34\u0E01\u0E34\u0E23\u0E34\u0E22\u0E32)`);
assert(ALL_BEAM_WAVE_KINDS.length === 26, `BeamWaveKind \u0E21\u0E35\u0E04\u0E23\u0E1A 26 \u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A (\u0E23\u0E27\u0E21\u0E42\u0E08\u0E21\u0E15\u0E35\u0E1B\u0E01\u0E15\u0E34\u0E18\u0E32\u0E15\u0E38\u0E41\u0E2A\u0E07\u0E41\u0E25\u0E30\u0E2A\u0E01\u0E34\u0E25\u0E2A\u0E32\u0E22\u0E1F\u0E49\u0E32/\u0E08\u0E34\u0E15\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E17\u0E32\u0E07)`);
assert(ALL_SPECIAL_IMPACT_STYLES.length === 37, `SpecialImpactStyle \u0E21\u0E35\u0E04\u0E23\u0E1A 37 \u0E23\u0E39\u0E1B\u0E41\u0E1A\u0E1A (\u0E23\u0E27\u0E21\u0E42\u0E08\u0E21\u0E15\u0E35\u0E1B\u0E01\u0E15\u0E34\u0E23\u0E32\u0E22\u0E18\u0E32\u0E15\u0E38\u0E41\u0E25\u0E30\u0E2A\u0E01\u0E34\u0E25\u0E40\u0E09\u0E1E\u0E32\u0E30\u0E17\u0E32\u0E07)`);
var ctrl = new ArenaCanvasController();
ctrl.setUnitCenterOverride((target) => {
  if (target === "A") return { x: 220, y: 240, width: 120, height: 140 };
  return { x: 580, y: 240, width: 120, height: 140 };
});
console.log("\n\u3010 2. \u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E27\u0E32\u0E14 ProjectileStyle \u0E04\u0E23\u0E1A 15 \u0E41\u0E1A\u0E1A \u3011");
for (const style of ALL_PROJECTILE_STYLES) {
  const spy = { fillCount: 0, strokeCount: 0, lastStrokeStyle: "", lastFillStyle: "" };
  const ctx = createMockCtx(spy);
  ctrl.spawnProjectile("A", "B", { style, element: style === "crescent_blade" ? "wind" : "fire", durationMs: 220 });
  ctrl.stepAndRenderForTest(ctx, 0.08);
  assert(spy.fillCount + spy.strokeCount > 0, `ProjectileStyle '${style}' \u0E27\u0E32\u0E14\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 (${spy.fillCount} fills, ${spy.strokeCount} strokes)`);
  ctrl.stepAndRenderForTest(ctx, 0.4);
}
console.log("\n\u3010 3. \u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E27\u0E32\u0E14 BeamWaveKind \u0E04\u0E23\u0E1A 15 \u0E41\u0E1A\u0E1A \u3011");
for (const kind of ALL_BEAM_WAVE_KINDS) {
  const spy = { fillCount: 0, strokeCount: 0, lastStrokeStyle: "", lastFillStyle: "" };
  const ctx = createMockCtx(spy);
  ctrl.spawnBeamWave("A", "B", { kind, element: kind === "volcano" ? "fire" : kind === "tornado" ? "wind" : "psychic", durationMs: 320 });
  ctrl.stepAndRenderForTest(ctx, 0.1);
  assert(spy.fillCount + spy.strokeCount > 0, `BeamWaveKind '${kind}' \u0E27\u0E32\u0E14\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 (${spy.fillCount} fills, ${spy.strokeCount} strokes)`);
  ctrl.stepAndRenderForTest(ctx, 0.5);
}
console.log("\n\u3010 4. \u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E27\u0E32\u0E14 SpecialImpactStyle \u0E04\u0E23\u0E1A 10 \u0E41\u0E1A\u0E1A & Color Override \u3011");
for (const style of ALL_SPECIAL_IMPACT_STYLES) {
  const spy = { fillCount: 0, strokeCount: 0, lastStrokeStyle: "", lastFillStyle: "" };
  const ctx = createMockCtx(spy);
  ctrl.spawnSpecialImpact("A", "B", {
    style,
    element: "neutral",
    durationMs: 340,
    colorOverride: { primary: "#ff6f00", secondary: "#ffd54f", glow: "#ffffff" }
  });
  ctrl.stepAndRenderForTest(ctx, 0.12);
  assert(spy.fillCount + spy.strokeCount > 0, `SpecialImpactStyle '${style}' \u0E27\u0E32\u0E14\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 (${spy.fillCount} fills, ${spy.strokeCount} strokes)`);
  ctrl.stepAndRenderForTest(ctx, 0.5);
}
console.log("\n\u3010 5. \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A Backward Compatibility \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E04\u0E33\u0E2A\u0E31\u0E48\u0E07\u0E40\u0E14\u0E34\u0E21 \u3011");
{
  const spy = { fillCount: 0, strokeCount: 0, lastStrokeStyle: "", lastFillStyle: "" };
  const ctx = createMockCtx(spy);
  ctrl.spawnSlashBurst("A", "B", { element: "dark", isCrit: true });
  ctrl.spawnHeavyCrush("B", "earth");
  ctrl.stepAndRenderForTest(ctx, 0.05);
  assert(spy.fillCount + spy.strokeCount > 0, "spawnSlashBurst \u0E41\u0E25\u0E30 spawnHeavyCrush \u0E17\u0E33\u0E07\u0E32\u0E19\u0E2A\u0E21\u0E1A\u0E39\u0E23\u0E13\u0E4C");
}
console.log("\n\u2705 \u0E1C\u0E48\u0E32\u0E19\u0E01\u0E32\u0E23\u0E17\u0E14\u0E2A\u0E2D\u0E1A Skill VFX System Phase 1 \u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 100%!");
