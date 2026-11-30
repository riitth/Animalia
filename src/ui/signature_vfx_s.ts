/**
 * Phase 2: Grand Rank S Signature VFX Profiles (ครบทั้ง 55 ตัว — 11 ธาตุ × 5 บทบาท)
 *
 * มาตรฐาน Rank S (Tier 3 — ดุดัน ตระการตา 3 จังหวะ):
 * - Domain บรรยากาศ (intensity ~1.0)
 * - วงแหวนรูน / สปอตไลท์
 * - ท่าโจมตี / บัฟ / คอนโทรล เฉพาะตัวตามชื่อท่าไม้ตาย
 */

import type { SignatureVfxProfile } from './signature_vfx_registry';

export const S_SIGNATURE_VFX_MAP: Record<string, SignatureVfxProfile> = {
  // ============================================================================
  // 2A. S STRIKERS (11 ธาตุ)
  // ============================================================================
  grizzly: {
    heroId: 'grizzly',
    rarity: 'S',
    accentColor: '#b45309',
    glowColor: '#fde68a',
    domainStyle: 'fortress_quake',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'fortress_quake', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 90, style: 'triple_claw', on: 'targets' },
      { kind: 'heavy_crush', delayMs: 220 },
    ],
  },
  shark: {
    heroId: 'shark',
    rarity: 'S',
    accentColor: '#0284c7',
    glowColor: '#7dd3fc',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 85, style: 'fang_bite', on: 'targets' },
      { kind: 'beam_wave', delayMs: 200, waveKind: 'tsunami', width: 30 },
    ],
  },
  cassowary: {
    heroId: 'cassowary',
    rarity: 'S',
    accentColor: '#14b8a6',
    glowColor: '#99f6e4',
    domainStyle: 'wild_roar',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'wild_roar', intensity: 1.0 },
      { kind: 'slash_flurry', delayMs: 80, hits: 3, intervalMs: 70, heavy: true },
      { kind: 'beam_wave', delayMs: 250, waveKind: 'tornado', width: 28 },
    ],
  },
  fox: {
    heroId: 'fox',
    rarity: 'S',
    accentColor: '#f97316',
    glowColor: '#fef08a',
    domainStyle: 'hellfire',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'hellfire', intensity: 1.05 },
      { kind: 'projectile_volley', delayMs: 80, style: 'fireball', count: 5 },
      { kind: 'beam_wave', delayMs: 220, waveKind: 'volcano', width: 30 },
    ],
  },
  mantis: {
    heroId: 'mantis',
    rarity: 'S',
    accentColor: '#eab308',
    glowColor: '#fef9c3',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.05 },
      { kind: 'slash_flurry', delayMs: 75, hits: 3, intervalMs: 65, heavy: true },
      { kind: 'beam_wave', delayMs: 240, waveKind: 'lightning', width: 28 },
    ],
  },
  polar_bear: {
    heroId: 'polar_bear',
    rarity: 'S',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 90, style: 'triple_claw', on: 'targets' },
      { kind: 'heavy_crush', delayMs: 220 },
      { kind: 'debuff_sigil', delayMs: 300, fxType: 'freeze' },
    ],
  },
  lion: {
    heroId: 'lion',
    rarity: 'S',
    accentColor: '#22c55e',
    glowColor: '#fef08a',
    domainStyle: 'wild_roar',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'wild_roar', intensity: 1.05 },
      { kind: 'rune_sigil', delayMs: 60, on: 'caster', scale: 1.25 },
      { kind: 'special_impact', delayMs: 140, style: 'crimson_rage', on: 'caster' },
      { kind: 'beam_wave', delayMs: 230, waveKind: 'vine_snare', width: 30 },
    ],
  },
  hornet: {
    heroId: 'hornet',
    rarity: 'S',
    accentColor: '#a855f7',
    glowColor: '#fde047',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.0 },
      { kind: 'projectile_volley', delayMs: 75, style: 'poison_needle', count: 4 },
      { kind: 'debuff_sigil', delayMs: 220, fxType: 'poison' },
    ],
  },
  black_panther: {
    heroId: 'black_panther',
    rarity: 'S',
    accentColor: '#9333ea',
    glowColor: '#e9d5ff',
    domainStyle: 'hellfire',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'hellfire', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 80, style: 'fang_bite', on: 'targets' },
      { kind: 'slash_flurry', delayMs: 190, hits: 2, intervalMs: 75, heavy: true },
    ],
  },
  akhal_teke: {
    heroId: 'akhal_teke',
    rarity: 'S',
    accentColor: '#f59e0b',
    glowColor: '#fef9c3',
    domainStyle: 'radiant_feathers',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'radiant_feathers', intensity: 1.05 },
      { kind: 'rune_sigil', delayMs: 65, on: 'caster', scale: 1.25 },
      { kind: 'beam_wave', delayMs: 170, waveKind: 'holy_judgement', width: 30 },
      { kind: 'heavy_crush', delayMs: 280 },
    ],
  },
  harpy_eagle: {
    heroId: 'harpy_eagle',
    rarity: 'S',
    accentColor: '#c084fc',
    glowColor: '#f5d0fe',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.0 },
      { kind: 'special_impact', delayMs: 85, style: 'triple_claw', on: 'targets' },
      { kind: 'beam_wave', delayMs: 200, waveKind: 'helix_beam', width: 28 },
    ],
  },

  // ============================================================================
  // 2B. S TANKS (11 ธาตุ)
  // ============================================================================
  rhino: {
    heroId: 'rhino',
    rarity: 'S',
    accentColor: '#b45309',
    glowColor: '#fde68a',
    domainStyle: 'fortress_quake',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'fortress_quake', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 90, style: 'shield_bash', on: 'targets' },
      { kind: 'beam_wave', delayMs: 210, waveKind: 'quake_fissure', width: 30 },
      { kind: 'buff_wave', delayMs: 290, fxType: 'shield' },
    ],
  },
  hippo: {
    heroId: 'hippo',
    rarity: 'S',
    accentColor: '#0ea5e9',
    glowColor: '#bae6fd',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'tsunami', width: 30 },
      { kind: 'heavy_crush', delayMs: 220 },
      { kind: 'buff_wave', delayMs: 300, fxType: 'shield' },
    ],
  },
  ostrich: {
    heroId: 'ostrich',
    rarity: 'S',
    accentColor: '#2dd4bf',
    glowColor: '#ccfbf1',
    domainStyle: 'wild_roar',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'wild_roar', intensity: 1.0 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'tornado', width: 28 },
      { kind: 'buff_wave', delayMs: 220, fxType: 'buff' },
    ],
  },
  wild_boar: {
    heroId: 'wild_boar',
    rarity: 'S',
    accentColor: '#ea580c',
    glowColor: '#fed7aa',
    domainStyle: 'hellfire',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'hellfire', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 90, style: 'shield_bash', on: 'targets' },
      { kind: 'beam_wave', delayMs: 200, waveKind: 'volcano', width: 28 },
    ],
  },
  african_buffalo: {
    heroId: 'african_buffalo',
    rarity: 'S',
    accentColor: '#eab308',
    glowColor: '#fef9c3',
    domainStyle: 'fortress_quake',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'fortress_quake', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'lightning', width: 28 },
      { kind: 'special_impact', delayMs: 210, style: 'shield_bash', on: 'targets' },
      { kind: 'buff_wave', delayMs: 290, fxType: 'shield' },
    ],
  },
  walrus: {
    heroId: 'walrus',
    rarity: 'S',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'blizzard', width: 30 },
      { kind: 'buff_wave', delayMs: 220, fxType: 'shield' },
    ],
  },
  panda: {
    heroId: 'panda',
    rarity: 'S',
    accentColor: '#16a34a',
    glowColor: '#bbf7d0',
    domainStyle: 'wild_roar',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'wild_roar', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'vine_snare', width: 30 },
      { kind: 'heavy_crush', delayMs: 220 },
      { kind: 'buff_wave', delayMs: 300, fxType: 'shield' },
    ],
  },
  stonefish: {
    heroId: 'stonefish',
    rarity: 'S',
    accentColor: '#9333ea',
    glowColor: '#d8b4fe',
    domainStyle: 'fortress_quake',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'fortress_quake', intensity: 1.0 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'toxic_cloud', width: 30 },
      { kind: 'buff_wave', delayMs: 210, fxType: 'shield' },
      { kind: 'debuff_sigil', delayMs: 290, fxType: 'poison' },
    ],
  },
  sperm_whale: {
    heroId: 'sperm_whale',
    rarity: 'S',
    accentColor: '#7e22ce',
    glowColor: '#c084fc',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.1 },
      { kind: 'beam_wave', delayMs: 95, waveKind: 'void_hole', width: 32 },
      { kind: 'heavy_crush', delayMs: 230 },
    ],
  },
  white_bison: {
    heroId: 'white_bison',
    rarity: 'S',
    accentColor: '#fbbf24',
    glowColor: '#fef9c3',
    domainStyle: 'radiant_feathers',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'radiant_feathers', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 85, style: 'golden_bell', on: 'caster' },
      { kind: 'buff_wave', delayMs: 210, fxType: 'shield' },
    ],
  },
  manatee: {
    heroId: 'manatee',
    rarity: 'S',
    accentColor: '#a855f7',
    glowColor: '#38bdf8',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'helix_beam', width: 30 },
      { kind: 'buff_wave', delayMs: 220, fxType: 'shield' },
    ],
  },
  snapping_turtle: {
    heroId: 'snapping_turtle',
    rarity: 'S',
    accentColor: '#94a3b8',
    glowColor: '#f59e0b',
    domainStyle: 'fortress_quake',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'fortress_quake', intensity: 1.1 },
      { kind: 'special_impact', delayMs: 85, style: 'fang_bite', on: 'targets' },
      { kind: 'special_impact', delayMs: 175, style: 'shield_bash', on: 'targets' },
      { kind: 'buff_wave', delayMs: 250, fxType: 'shield' },
    ],
  },

  // ============================================================================
  // 2C. S ASSASSINS (11 ธาตุ)
  // ============================================================================
  perentie: {
    heroId: 'perentie',
    rarity: 'S',
    accentColor: '#d97706',
    glowColor: '#fde68a',
    domainStyle: 'fortress_quake',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'fortress_quake', intensity: 1.0 },
      { kind: 'special_impact', delayMs: 80, style: 'fang_bite', on: 'targets' },
      { kind: 'slash_flurry', delayMs: 180, hits: 2, intervalMs: 70, heavy: true },
    ],
  },
  orca: {
    heroId: 'orca',
    rarity: 'S',
    accentColor: '#0284c7',
    glowColor: '#bae6fd',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 80, style: 'fang_bite', on: 'targets' },
      { kind: 'beam_wave', delayMs: 195, waveKind: 'tsunami', width: 30 },
    ],
  },
  falcon: {
    heroId: 'falcon',
    rarity: 'S',
    accentColor: '#14b8a6',
    glowColor: '#99f6e4',
    domainStyle: 'wild_roar',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'wild_roar', intensity: 1.0 },
      { kind: 'slash_flurry', delayMs: 70, hits: 3, intervalMs: 60, heavy: true },
      { kind: 'beam_wave', delayMs: 230, waveKind: 'tornado', width: 28 },
    ],
  },
  bullet_ant: {
    heroId: 'bullet_ant',
    rarity: 'S',
    accentColor: '#ef4444',
    glowColor: '#fde047',
    domainStyle: 'hellfire',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'hellfire', intensity: 1.0 },
      { kind: 'projectile_volley', delayMs: 75, style: 'fireball', count: 3 },
      { kind: 'debuff_sigil', delayMs: 210, fxType: 'burn' },
    ],
  },
  eagle: {
    heroId: 'eagle',
    rarity: 'S',
    accentColor: '#facc15',
    glowColor: '#fef9c3',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 80, waveKind: 'lightning', width: 28 },
      { kind: 'special_impact', delayMs: 200, style: 'triple_claw', on: 'targets' },
    ],
  },
  snow_leopard: {
    heroId: 'snow_leopard',
    rarity: 'S',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.0 },
      { kind: 'special_impact', delayMs: 75, style: 'fang_bite', on: 'targets' },
      { kind: 'slash_flurry', delayMs: 185, hits: 2, intervalMs: 70, heavy: true },
      { kind: 'debuff_sigil', delayMs: 270, fxType: 'freeze' },
    ],
  },
  clouded_leopard: {
    heroId: 'clouded_leopard',
    rarity: 'S',
    accentColor: '#16a34a',
    glowColor: '#bbf7d0',
    domainStyle: 'wild_roar',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'wild_roar', intensity: 1.0 },
      { kind: 'special_impact', delayMs: 70, style: 'shadow_clone', on: 'caster' },
      { kind: 'slash_flurry', delayMs: 170, hits: 3, intervalMs: 65, heavy: true },
    ],
  },
  deathstalker: {
    heroId: 'deathstalker',
    rarity: 'S',
    accentColor: '#9333ea',
    glowColor: '#d8b4fe',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.0 },
      { kind: 'projectile_volley', delayMs: 80, style: 'poison_needle', count: 4 },
      { kind: 'debuff_sigil', delayMs: 220, fxType: 'poison' },
    ],
  },
  jaguar: {
    heroId: 'jaguar',
    rarity: 'S',
    accentColor: '#7e22ce',
    glowColor: '#f43f5e',
    domainStyle: 'hellfire',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'hellfire', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 75, style: 'shadow_clone', on: 'caster' },
      { kind: 'special_impact', delayMs: 175, style: 'fang_bite', on: 'targets' },
    ],
  },
  gyrfalcon: {
    heroId: 'gyrfalcon',
    rarity: 'S',
    accentColor: '#f59e0b',
    glowColor: '#fef9c3',
    domainStyle: 'radiant_feathers',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'radiant_feathers', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 85, waveKind: 'holy_judgement', width: 28 },
      { kind: 'slash_flurry', delayMs: 205, hits: 2, intervalMs: 70, heavy: true },
    ],
  },
  anaconda: {
    heroId: 'anaconda',
    rarity: 'S',
    accentColor: '#c084fc',
    glowColor: '#f5d0fe',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.0 },
      { kind: 'special_impact', delayMs: 80, style: 'trap_snare', on: 'targets' },
      { kind: 'beam_wave', delayMs: 190, waveKind: 'siphon_tether', width: 28 },
    ],
  },

  // ============================================================================
  // 2D. S CONTROLLERS (11 ธาตุ)
  // ============================================================================
  elephant: {
    heroId: 'elephant',
    rarity: 'S',
    accentColor: '#b45309',
    glowColor: '#fde68a',
    domainStyle: 'fortress_quake',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'fortress_quake', intensity: 1.1 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'quake_fissure', width: 32 },
      { kind: 'debuff_sigil', delayMs: 230, fxType: 'stun' },
    ],
  },
  jellyfish: {
    heroId: 'jellyfish',
    rarity: 'S',
    accentColor: '#0ea5e9',
    glowColor: '#7dd3fc',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.0 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'wave', width: 30 },
      { kind: 'debuff_sigil', delayMs: 220, fxType: 'debuff' },
    ],
  },
  condor: {
    heroId: 'condor',
    rarity: 'S',
    accentColor: '#14b8a6',
    glowColor: '#ccfbf1',
    domainStyle: 'wild_roar',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'wild_roar', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'tornado', width: 32 },
      { kind: 'debuff_sigil', delayMs: 230, fxType: 'debuff' },
    ],
  },
  komodo: {
    heroId: 'komodo',
    rarity: 'S',
    accentColor: '#ea580c',
    glowColor: '#fde047',
    domainStyle: 'hellfire',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'hellfire', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'volcano', width: 30 },
      { kind: 'debuff_sigil', delayMs: 220, fxType: 'burn' },
    ],
  },
  electric_eel: {
    heroId: 'electric_eel',
    rarity: 'S',
    accentColor: '#eab308',
    glowColor: '#fef9c3',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 85, waveKind: 'lightning', width: 32 },
      { kind: 'debuff_sigil', delayMs: 220, fxType: 'stun' },
    ],
  },
  sea_lion: {
    heroId: 'sea_lion',
    rarity: 'S',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'blizzard', width: 32 },
      { kind: 'debuff_sigil', delayMs: 230, fxType: 'freeze' },
    ],
  },
  orangutan: {
    heroId: 'orangutan',
    rarity: 'S',
    accentColor: '#16a34a',
    glowColor: '#bbf7d0',
    domainStyle: 'wild_roar',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'wild_roar', intensity: 1.05 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'vine_snare', width: 32 },
      { kind: 'heavy_crush', delayMs: 220 },
    ],
  },
  cone_snail: {
    heroId: 'cone_snail',
    rarity: 'S',
    accentColor: '#9333ea',
    glowColor: '#d8b4fe',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.0 },
      { kind: 'projectile_volley', delayMs: 80, style: 'poison_needle', count: 4 },
      { kind: 'debuff_sigil', delayMs: 220, fxType: 'poison' },
    ],
  },
  vampire_squid: {
    heroId: 'vampire_squid',
    rarity: 'S',
    accentColor: '#7e22ce',
    glowColor: '#e9d5ff',
    domainStyle: 'hellfire',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'hellfire', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 80, style: 'smoke_bomb', on: 'targets' },
      { kind: 'beam_wave', delayMs: 195, waveKind: 'void_hole', width: 30 },
    ],
  },
  white_lion: {
    heroId: 'white_lion',
    rarity: 'S',
    accentColor: '#f59e0b',
    glowColor: '#fef9c3',
    domainStyle: 'radiant_feathers',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'radiant_feathers', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 80, style: 'golden_bell', on: 'targets' },
      { kind: 'beam_wave', delayMs: 200, waveKind: 'holy_judgement', width: 30 },
    ],
  },
  peacock: {
    heroId: 'peacock',
    rarity: 'S',
    accentColor: '#ec4899',
    glowColor: '#fef08a',
    domainStyle: 'radiant_feathers',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'radiant_feathers', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 80, style: 'yata_mirror', on: 'caster' },
      { kind: 'beam_wave', delayMs: 195, waveKind: 'helix_beam', width: 30 },
      { kind: 'debuff_sigil', delayMs: 290, fxType: 'debuff' },
    ],
  },

  // ============================================================================
  // 2E. S SUPPORTERS (11 ธาตุ)
  // ============================================================================
  giraffe: {
    heroId: 'giraffe',
    rarity: 'S',
    accentColor: '#d97706',
    glowColor: '#fde68a',
    domainStyle: 'fortress_quake',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'fortress_quake', intensity: 1.0 },
      { kind: 'rune_sigil', delayMs: 70, on: 'caster', scale: 1.25 },
      { kind: 'buff_wave', delayMs: 180, fxType: 'heal' },
      { kind: 'buff_wave', delayMs: 280, fxType: 'buff' },
    ],
  },
  dolphin: {
    heroId: 'dolphin',
    rarity: 'S',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    domainStyle: 'siren_chorus',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'siren_chorus', intensity: 1.05 },
      { kind: 'rune_sigil', delayMs: 70, on: 'caster', scale: 1.25 },
      { kind: 'buff_wave', delayMs: 180, fxType: 'heal' },
    ],
  },
  quetzal: {
    heroId: 'quetzal',
    rarity: 'S',
    accentColor: '#2dd4bf',
    glowColor: '#fef9c3',
    domainStyle: 'radiant_feathers',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'radiant_feathers', intensity: 1.05 },
      { kind: 'rune_sigil', delayMs: 70, on: 'caster', scale: 1.25 },
      { kind: 'buff_wave', delayMs: 180, fxType: 'buff' },
    ],
  },
  sun_stag: {
    heroId: 'sun_stag',
    rarity: 'S',
    accentColor: '#f97316',
    glowColor: '#fef08a',
    domainStyle: 'radiant_feathers',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'radiant_feathers', intensity: 1.05 },
      { kind: 'rune_sigil', delayMs: 70, on: 'caster', scale: 1.25 },
      { kind: 'buff_wave', delayMs: 180, fxType: 'heal' },
      { kind: 'buff_wave', delayMs: 280, fxType: 'buff' },
    ],
  },
  okapi: {
    heroId: 'okapi',
    rarity: 'S',
    accentColor: '#eab308',
    glowColor: '#fef9c3',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.0 },
      { kind: 'rune_sigil', delayMs: 70, on: 'caster', scale: 1.25 },
      { kind: 'buff_wave', delayMs: 180, fxType: 'buff' },
    ],
  },
  reindeer: {
    heroId: 'reindeer',
    rarity: 'S',
    accentColor: '#7dd3fc',
    glowColor: '#ffffff',
    domainStyle: 'radiant_feathers',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'radiant_feathers', intensity: 1.05 },
      { kind: 'rune_sigil', delayMs: 70, on: 'caster', scale: 1.25 },
      { kind: 'buff_wave', delayMs: 180, fxType: 'heal' },
    ],
  },
  hornbill: {
    heroId: 'hornbill',
    rarity: 'S',
    accentColor: '#22c55e',
    glowColor: '#dcfce7',
    domainStyle: 'wild_roar',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'wild_roar', intensity: 1.0 },
      { kind: 'rune_sigil', delayMs: 70, on: 'caster', scale: 1.25 },
      { kind: 'buff_wave', delayMs: 180, fxType: 'heal' },
      { kind: 'buff_wave', delayMs: 280, fxType: 'shield' },
    ],
  },
  horseshoe_crab: {
    heroId: 'horseshoe_crab',
    rarity: 'S',
    accentColor: '#38bdf8',
    glowColor: '#d8b4fe',
    domainStyle: 'abyssal_tide',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'abyssal_tide', intensity: 1.05 },
      { kind: 'special_impact', delayMs: 80, style: 'shield_bash', on: 'caster' },
      { kind: 'buff_wave', delayMs: 195, fxType: 'shield' },
    ],
  },
  axolotl: {
    heroId: 'axolotl',
    rarity: 'S',
    accentColor: '#a855f7',
    glowColor: '#f5d0fe',
    domainStyle: 'hellfire',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'hellfire', intensity: 1.0 },
      { kind: 'rune_sigil', delayMs: 70, on: 'caster', scale: 1.25 },
      { kind: 'buff_wave', delayMs: 180, fxType: 'heal' },
    ],
  },
  white_elephant: {
    heroId: 'white_elephant',
    rarity: 'S',
    accentColor: '#fde047',
    glowColor: '#ffffff',
    domainStyle: 'radiant_feathers',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'radiant_feathers', intensity: 1.1 },
      { kind: 'special_impact', delayMs: 80, style: 'golden_bell', on: 'caster' },
      { kind: 'buff_wave', delayMs: 190, fxType: 'heal' },
      { kind: 'buff_wave', delayMs: 290, fxType: 'shield' },
    ],
  },
  blue_whale: {
    heroId: 'blue_whale',
    rarity: 'S',
    accentColor: '#38bdf8',
    glowColor: '#e9d5ff',
    domainStyle: 'siren_chorus',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'siren_chorus', intensity: 1.1 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'wave', width: 32 },
      { kind: 'buff_wave', delayMs: 210, fxType: 'heal' },
    ],
  },
  // ===== ⚙️ METAL RANK S (4) =====
  sawfish: {
    heroId: 'sawfish',
    rarity: 'S',
    accentColor: '#607d8b',
    glowColor: '#fbbf24',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.15 },
      { kind: 'projectile_volley', delayMs: 75, style: 'saw_gear', count: 3 },
      { kind: 'beam_wave', delayMs: 190, waveKind: 'blade_tempest', width: 30 },
      { kind: 'heavy_crush', delayMs: 290 },
    ],
  },
  secretary_bird: {
    heroId: 'secretary_bird',
    rarity: 'S',
    accentColor: '#94a3b8',
    glowColor: '#fef08a',
    domainStyle: 'elemental_surge',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'elemental_surge', intensity: 1.1 },
      { kind: 'special_impact', delayMs: 80, style: 'sweep_kick_arc', on: 'targets' },
      { kind: 'slash_flurry', delayMs: 170, hits: 3, intervalMs: 65, heavy: true },
      { kind: 'special_impact', delayMs: 290, style: 'metal_xslash', on: 'targets' },
    ],
  },
  shoebill: {
    heroId: 'shoebill',
    rarity: 'S',
    accentColor: '#546e7a',
    glowColor: '#e2e8f0',
    domainStyle: 'fortress_quake',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'fortress_quake', intensity: 1.1 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'anvil_crush', width: 30 },
      { kind: 'heavy_crush', delayMs: 210 },
      { kind: 'debuff_sigil', delayMs: 290, fxType: 'stun' },
    ],
  },
  albatross: {
    heroId: 'albatross',
    rarity: 'S',
    accentColor: '#cbd5e1',
    glowColor: '#ffffff',
    domainStyle: 'radiant_feathers',
    phases: [
      { kind: 'domain_burst', delayMs: 0, domainStyle: 'radiant_feathers', intensity: 1.1 },
      { kind: 'rune_sigil', delayMs: 75, on: 'caster', scale: 1.25 },
      { kind: 'buff_wave', delayMs: 185, fxType: 'heal' },
      { kind: 'buff_wave', delayMs: 280, fxType: 'shield' },
    ],
  },
};

