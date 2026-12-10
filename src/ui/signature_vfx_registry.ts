/**
 * Signature Ultimate VFX Registry (Phase 0 Foundation + Rarity Tier Scaling B/A/S/SS)
 *
 * จัดการแอนิเมชันท่าไม้ตายแบบซิกเนเจอร์เฉพาะตัวของสัตว์เลี้ยงแต่ละตัว
 * พร้อมปรับความอลังการตามระดับความหายาก:
 * - Rank B : พื้นฐาน กระชับ คมชัด (1 จังหวะ ไม่ดิมฉาก)
 * - Rank A : เฉียบคม มีพลัง (2 จังหวะ + รูนใต้เท้า + จอสั่นเบา)
 * - Rank S : ดุดัน ตระการตา (2-3 จังหวะ + ดิมฉาก + สปอตไลท์ + แฟลช)
 * - Rank SS: ยิ่งใหญ่ อลังการระดับตำนาน (SS Mythic Cut-In + Domain ทั้งสนาม + 3-4 จังหวะ + แฟลช/สั่นหนัก)
 */

import {
  arenaCanvas,
  ELEMENT_CANVAS_COLORS,
  type BeamWaveKind,
  type ProjectileStyle,
  type SpecialImpactStyle,
} from './arena_canvas';
import { SS_SIGNATURE_VFX_MAP } from './signature_vfx_ss';
import { S_SIGNATURE_VFX_MAP } from './signature_vfx_s';
import { A_SIGNATURE_VFX_MAP } from './signature_vfx_a';
import { B_SIGNATURE_VFX_MAP } from './signature_vfx_b';

export type SignatureRarity = 'B' | 'A' | 'S' | 'SS';

export type SignatureDomainStyle =
  | 'hellfire'
  | 'radiant_feathers'
  | 'abyssal_tide'
  | 'fortress_quake'
  | 'siren_chorus'
  | 'wild_roar'
  | 'elemental_surge';

export interface RarityVfxTierConfig {
  tier: 1 | 2 | 3 | 4;
  label: string;
  windupMs: number;
  focusDurationMs: number;
  useDim: boolean;
  useSpotlight: boolean;
  useCutInBanner: boolean;
  useDomain: boolean;
  particleScale: number;
  shakePower: 0 | 1 | 2 | 3;
}

export const RARITY_VFX_TIERS: Record<SignatureRarity, RarityVfxTierConfig> = {
  B: {
    tier: 1,
    label: 'SIGNATURE',
    windupMs: 240,
    focusDurationMs: 460,
    useDim: false,
    useSpotlight: false,
    useCutInBanner: false,
    useDomain: false,
    particleScale: 0.72,
    shakePower: 0,
  },
  A: {
    tier: 2,
    label: 'ULTIMATE',
    windupMs: 320,
    focusDurationMs: 620,
    useDim: false,
    useSpotlight: true,
    useCutInBanner: false,
    useDomain: false,
    particleScale: 1.0,
    shakePower: 1,
  },
  S: {
    tier: 3,
    label: 'GRAND ULTIMATE',
    windupMs: 420,
    focusDurationMs: 840,
    useDim: true,
    useSpotlight: true,
    useCutInBanner: false,
    useDomain: true,
    particleScale: 1.3,
    shakePower: 2,
  },
  SS: {
    tier: 4,
    label: 'MYTHIC ULTIMATE',
    windupMs: 950,
    focusDurationMs: 2950,
    useDim: true,
    useSpotlight: true,
    useCutInBanner: true,
    useDomain: true,
    particleScale: 1.65,
    shakePower: 3,
  },
};

export type SignaturePhaseStep =
  | {
      kind: 'domain_burst';
      delayMs: number;
      domainStyle: SignatureDomainStyle;
      intensity?: number;
    }
  | {
      kind: 'rune_sigil';
      delayMs: number;
      on: 'caster' | 'targets';
      scale?: number;
    }
  | {
      kind: 'slash_flurry';
      delayMs: number;
      hits: number;
      intervalMs?: number;
      heavy?: boolean;
    }
  | {
      kind: 'beam_wave';
      delayMs: number;
      waveKind: BeamWaveKind;
      width?: number;
    }
  | {
      kind: 'projectile_volley';
      delayMs: number;
      style: ProjectileStyle;
      count?: number;
    }
  | {
      kind: 'special_impact';
      delayMs: number;
      style: SpecialImpactStyle;
      on?: 'caster' | 'targets' | 'allies';
    }
  | {
      kind: 'heavy_crush';
      delayMs: number;
    }
  | {
      kind: 'buff_wave';
      delayMs: number;
      fxType: 'heal' | 'shield' | 'buff';
    }
  | {
      kind: 'debuff_sigil';
      delayMs: number;
      fxType: 'debuff' | 'burn' | 'poison' | 'freeze' | 'stun';
    };

export interface SignatureVfxProfile {
  heroId?: string;
  rarity: SignatureRarity;
  accentColor?: string;
  glowColor?: string;
  cutInTagline?: string;
  domainStyle?: SignatureDomainStyle;
  phases: SignaturePhaseStep[];
}

/**
 * โปรไฟล์ท่าไม้ตายซิกเนเจอร์เฉพาะตัว (ครบทั้ง 221 ตัว — ครอบคลุมครบทุก 4 ระดับ B / A / S / SS)
 */
export const HERO_SIGNATURE_VFX_MAP: Record<string, SignatureVfxProfile> = {
  // ===== RANK B BASIC (ครบทั้ง 56 ตัว จาก signature_vfx_b.ts) =====
  ...B_SIGNATURE_VFX_MAP,

  // ===== RANK A ENHANCED (ครบทั้ง 55 ตัว — 11 ธาตุ × 5 บทบาท จาก signature_vfx_a.ts) =====
  ...A_SIGNATURE_VFX_MAP,

  // ===== RANK S GRAND (ครบทั้ง 55 ตัว — 11 ธาตุ × 5 บทบาท จาก signature_vfx_s.ts) =====
  ...S_SIGNATURE_VFX_MAP,

  // ===== RANK SS MYTHIC (ครบทั้ง 55 ตัว — 11 ธาตุ × 5 บทบาท จาก signature_vfx_ss.ts) =====
  ...SS_SIGNATURE_VFX_MAP,
};

function pickElementalBeam(element: string): BeamWaveKind {
  switch (element.toLowerCase()) {
    case 'water':
      return 'tsunami';
    case 'fire':
      return 'volcano';
    case 'lightning':
      return 'lightning';
    case 'ice':
      return 'blizzard';
    case 'light':
      return 'holy_judgement';
    case 'dark':
      return 'void_hole';
    case 'psychic':
      return 'helix_beam';
    case 'wind':
      return 'tornado';
    case 'earth':
      return 'quake_fissure';
    case 'plant':
      return 'vine_snare';
    case 'poison':
      return 'toxic_cloud';
    default:
      return 'beam';
  }
}

function pickElementalImpact(element: string): SpecialImpactStyle {
  switch (element.toLowerCase()) {
    case 'fire':
      return 'crimson_rage';
    case 'water':
      return 'sinkhole_trap';
    case 'lightning':
      return 'triple_claw';
    case 'ice':
      return 'yata_mirror';
    case 'earth':
      return 'shield_bash';
    case 'plant':
      return 'trap_snare';
    case 'poison':
      return 'smoke_bomb';
    case 'dark':
      return 'fang_bite';
    case 'light':
      return 'golden_bell';
    case 'psychic':
      return 'shadow_clone';
    default:
      return 'triple_claw';
  }
}

function pickDomainForElement(element: string): SignatureDomainStyle {
  switch (element.toLowerCase()) {
    case 'dark':
    case 'fire':
      return 'hellfire';
    case 'light':
      return 'radiant_feathers';
    case 'water':
    case 'ice':
      return 'abyssal_tide';
    case 'earth':
      return 'fortress_quake';
    case 'plant':
    case 'wind':
      return 'wild_roar';
    default:
      return 'elemental_surge';
  }
}

/**
 * คืนค่าโปรไฟล์ท่าไม้ตายของฮีโร่ (ใช้โปรไฟล์เฉพาะตัวก่อน หากยังไม่มีจะสร้างอัตโนมัติตามระดับ B/A/S/SS + ธาตุ + บทบาท)
 */
export function resolveHeroSignatureVfxProfile(params: {
  heroId?: string;
  rarity?: string;
  element?: string;
  role?: string;
  isAttackAction?: boolean;
}): SignatureVfxProfile {
  const heroId = params.heroId || '';
  if (heroId && HERO_SIGNATURE_VFX_MAP[heroId]) {
    return HERO_SIGNATURE_VFX_MAP[heroId];
  }

  const rarity = (['B', 'A', 'S', 'SS'].includes((params.rarity || '').toUpperCase())
    ? (params.rarity || 'B').toUpperCase()
    : 'B') as SignatureRarity;
  const elem = (params.element || 'neutral').toLowerCase();
  const role = params.role || 'Striker';
  const isAttack = params.isAttackAction ?? true;
  const palette = ELEMENT_CANVAS_COLORS[elem] || ELEMENT_CANVAS_COLORS.neutral;

  if (!isAttack) {
    // Support / Defensive Ultimates scaled by Rarity
    if (rarity === 'B') {
      return {
        rarity,
        accentColor: palette.primary,
        glowColor: palette.glow,
        phases: [{ kind: 'buff_wave', delayMs: 0, fxType: role === 'Tank' ? 'shield' : 'heal' }],
      };
    }
    if (rarity === 'A') {
      return {
        rarity,
        accentColor: palette.primary,
        glowColor: palette.glow,
        phases: [
          { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
          { kind: 'buff_wave', delayMs: 110, fxType: role === 'Tank' ? 'shield' : 'heal' },
        ],
      };
    }
    if (rarity === 'S') {
      return {
        rarity,
        accentColor: palette.primary,
        glowColor: palette.glow,
        domainStyle: pickDomainForElement(elem),
        phases: [
          { kind: 'domain_burst', delayMs: 0, domainStyle: pickDomainForElement(elem), intensity: 1.0 },
          { kind: 'rune_sigil', delayMs: 60, on: 'caster', scale: 1.25 },
          { kind: 'buff_wave', delayMs: 160, fxType: role === 'Tank' ? 'shield' : 'heal' },
        ],
      };
    }
    return {
      rarity: 'SS',
      accentColor: palette.primary,
      glowColor: palette.glow,
      domainStyle: pickDomainForElement(elem),
      phases: [
        { kind: 'domain_burst', delayMs: 0, domainStyle: pickDomainForElement(elem), intensity: 1.45 },
        { kind: 'rune_sigil', delayMs: 70, on: 'caster', scale: 1.45 },
        { kind: 'buff_wave', delayMs: 180, fxType: role === 'Tank' ? 'shield' : 'heal' },
        { kind: 'special_impact', delayMs: 280, style: pickElementalImpact(elem), on: 'caster' },
      ],
    };
  }

  // Offensive Ultimates scaled by Rarity B -> A -> S -> SS
  if (rarity === 'B') {
    return {
      rarity,
      accentColor: palette.primary,
      glowColor: palette.glow,
      phases: [{ kind: 'slash_flurry', delayMs: 0, hits: 1, heavy: false }],
    };
  }
  if (rarity === 'A') {
    return {
      rarity,
      accentColor: palette.primary,
      glowColor: palette.glow,
      phases: [
        { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
        { kind: 'special_impact', delayMs: 110, style: pickElementalImpact(elem), on: 'targets' },
      ],
    };
  }
  if (rarity === 'S') {
    return {
      rarity,
      accentColor: palette.primary,
      glowColor: palette.glow,
      domainStyle: pickDomainForElement(elem),
      phases: [
        { kind: 'domain_burst', delayMs: 0, domainStyle: pickDomainForElement(elem), intensity: 1.0 },
        { kind: 'rune_sigil', delayMs: 60, on: 'caster', scale: 1.25 },
        { kind: 'beam_wave', delayMs: 150, waveKind: pickElementalBeam(elem), width: 28 },
        { kind: 'special_impact', delayMs: 270, style: pickElementalImpact(elem), on: 'targets' },
      ],
    };
  }
  return {
    rarity: 'SS',
    accentColor: palette.primary,
    glowColor: palette.glow,
    domainStyle: pickDomainForElement(elem),
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: pickDomainForElement(elem), intensity: 1.5 },
      { kind: 'rune_sigil', delayMs: 70, on: 'targets', scale: 1.45 },
      { kind: 'beam_wave', delayMs: 170, waveKind: pickElementalBeam(elem), width: 36 },
      { kind: 'special_impact', delayMs: 310, style: pickElementalImpact(elem), on: 'targets' },
      { kind: 'heavy_crush', delayMs: 380 },
    ],
  };
}

export interface PlaySignatureVfxContext {
  profile: SignatureVfxProfile;
  element: string;
  attBox: HTMLElement | null;
  defBoxes: HTMLElement[];
  allyBoxes?: HTMLElement[];
  speedDiv: number;
}

/**
 * รันลำดับแอนิเมชันท่าไม้ตายตามโปรไฟล์ (รองรับ speedDiv 1x/2x/3x อัตโนมัติ)
 */
export function playHeroSignatureVfx(ctx: PlaySignatureVfxContext): void {
  const { profile, element, attBox, defBoxes, allyBoxes, speedDiv } = ctx;
  const palette = ELEMENT_CANVAS_COLORS[element.toLowerCase()] || ELEMENT_CANVAS_COLORS.neutral;
  const primary = profile.accentColor || palette.primary;
  const glow = profile.glowColor || palette.glow;
  const colorOverride = { primary, glow };
  const safeSpeed = Math.max(0.5, speedDiv || 1);
  const isMythicSs = profile.rarity === 'SS';
  // ยืดระยะเวลาเฟสเอฟเฟกต์ท่าไม้ตายระดับ SS ให้เล่นเต็มอารมณ์รวมประมาณ ~3 วินาทีที่ความเร็ว 1x
  const delayScale = isMythicSs ? 2.1 : 1.0;
  const targets = defBoxes.length > 0 ? defBoxes : attBox ? [attBox] : [];
  const allies = allyBoxes && allyBoxes.length > 0 ? allyBoxes : attBox ? [attBox] : [];

  for (const step of profile.phases) {
    const runStep = () => {
      switch (step.kind) {
        case 'domain_burst':
          arenaCanvas.spawnSignatureDomainBurst(
            step.domainStyle,
            primary,
            glow,
            step.intensity ?? RARITY_VFX_TIERS[profile.rarity].particleScale
          );
          break;

        case 'rune_sigil': {
          const list = step.on === 'caster' ? (attBox ? [attBox] : []) : targets;
          for (const el of list) {
            arenaCanvas.spawnSignatureRuneSigil(el, primary, glow, step.scale ?? 1.15);
          }
          break;
        }

        case 'slash_flurry': {
          const hits = Math.max(1, step.hits);
          const interval = Math.max(40, Math.round(((step.intervalMs ?? 85) * delayScale) / safeSpeed));
          for (let i = 0; i < hits; i++) {
            const fireSlash = () => {
              for (const t of targets) {
                if (attBox) {
                  arenaCanvas.spawnSlashBurst(attBox, t, {
                    element,
                    colorOverride,
                    isCrit: Boolean(step.heavy),
                  });
                }
              }
            };
            if (i === 0) fireSlash();
            else setTimeout(fireSlash, i * interval);
          }
          break;
        }

        case 'beam_wave':
          if (attBox && targets.length > 0) {
            arenaCanvas.spawnBeamWave(attBox, targets, {
              element,
              kind: step.waveKind,
              width: step.width ?? 30,
              durationMs: isMythicSs ? Math.round(1150 / safeSpeed) : undefined,
              colorOverride,
            });
          }
          break;

        case 'projectile_volley':
          if (attBox && targets.length > 0) {
            arenaCanvas.spawnProjectile(attBox, targets, {
              element,
              style: step.style,
              count: step.count ?? 3,
              durationMs: isMythicSs ? Math.round(560 / safeSpeed) : undefined,
              colorOverride,
            });
          }
          break;

        case 'special_impact': {
          const list =
            step.on === 'caster'
              ? attBox
                ? [attBox]
                : []
              : step.on === 'allies'
                ? allies
                : targets;
          for (const t of list) {
            if (attBox) {
              arenaCanvas.spawnSpecialImpact(attBox, t, {
                element,
                style: step.style,
                durationMs: isMythicSs ? Math.round(1550 / safeSpeed) : undefined,
                colorOverride,
              });
            }
          }
          break;
        }

        case 'heavy_crush':
          for (const t of targets) {
            arenaCanvas.spawnHeavyCrush(t, element, colorOverride);
          }
          break;

        case 'buff_wave':
          for (const a of allies) {
            arenaCanvas.spawnBuffParticles(a, step.fxType);
          }
          break;

        case 'debuff_sigil':
          for (const t of targets) {
            if (t.classList.contains('is-ko')) continue;
            arenaCanvas.spawnDebuffParticles(t, step.fxType);
          }
          break;
      }
    };

    const waitMs = Math.round(((step.delayMs || 0) * delayScale) / safeSpeed);
    if (waitMs <= 0) {
      runStep();
    } else {
      setTimeout(runStep, waitMs);
    }
  }
}

