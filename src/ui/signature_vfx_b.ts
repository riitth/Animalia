/**
 * Phase 4: Basic Rank B Signature VFX Profiles (ครบทั้ง 56 ตัว — ครบทุกธาตุและบทบาท)
 *
 * มาตรฐาน Rank B (Tier 1 — พื้นฐาน กระชับ คมชัด 1 จังหวะ):
 * - ไม่ดิมฉาก ไม่มีสปอตไลท์ ไม่มี Domain ไม่มี Cut-In และไม่มีวงแหวนรูน
 * - เน้นจังหวะที่รวดเร็ว อ่านง่าย และสะท้อนเอกลักษณ์ของสัตว์แต่ละตัวได้อย่างชัดเจน
 */

import type { SignatureVfxProfile } from './signature_vfx_registry';

export const B_SIGNATURE_VFX_MAP: Record<string, SignatureVfxProfile> = {
  // ============================================================================
  // 4A. B STRIKERS (11 ตัว)
  // ============================================================================
  rooster: {
    heroId: 'rooster',
    rarity: 'B',
    accentColor: '#ef4444',
    glowColor: '#fde047',
    phases: [
      { kind: 'slash_flurry', delayMs: 0, hits: 1, heavy: false },
      { kind: 'debuff_sigil', delayMs: 90, fxType: 'burn' },
    ],
  },
  dog: {
    heroId: 'dog',
    rarity: 'B',
    accentColor: '#22c55e',
    glowColor: '#bbf7d0',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'fang_bite', on: 'targets' },
    ],
  },
  piranha: {
    heroId: 'piranha',
    rarity: 'B',
    accentColor: '#0ea5e9',
    glowColor: '#bae6fd',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'fang_bite', on: 'targets' },
      { kind: 'slash_flurry', delayMs: 85, hits: 1, heavy: false },
    ],
  },
  woodpecker: {
    heroId: 'woodpecker',
    rarity: 'B',
    accentColor: '#14b8a6',
    glowColor: '#99f6e4',
    phases: [
      { kind: 'slash_flurry', delayMs: 0, hits: 3, intervalMs: 55, heavy: false },
    ],
  },
  honey_badger: {
    heroId: 'honey_badger',
    rarity: 'B',
    accentColor: '#d97706',
    glowColor: '#fde68a',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'triple_claw', on: 'targets' },
    ],
  },
  centipede: {
    heroId: 'centipede',
    rarity: 'B',
    accentColor: '#a855f7',
    glowColor: '#d8b4fe',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'poison_needle', count: 2 },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'poison' },
    ],
  },
  leopard_seal: {
    heroId: 'leopard_seal',
    rarity: 'B',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'fang_bite', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'freeze' },
    ],
  },
  tasmanian_devil: {
    heroId: 'tasmanian_devil',
    rarity: 'B',
    accentColor: '#6366f1',
    glowColor: '#c7d2fe',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'crimson_rage', on: 'targets' },
    ],
  },
  sand_cat: {
    heroId: 'sand_cat',
    rarity: 'B',
    accentColor: '#f59e0b',
    glowColor: '#fef3c7',
    phases: [
      { kind: 'slash_flurry', delayMs: 0, hits: 2, intervalMs: 70, heavy: false },
    ],
  },
  pistol_shrimp: {
    heroId: 'pistol_shrimp',
    rarity: 'B',
    accentColor: '#eab308',
    glowColor: '#fef08a',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'bolt', count: 1 },
      { kind: 'beam_wave', delayMs: 80, waveKind: 'lightning', width: 14 },
    ],
  },
  lemur: {
    heroId: 'lemur',
    rarity: 'B',
    accentColor: '#ec4899',
    glowColor: '#fbcfe8',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'spirit_pulse', count: 2 },
    ],
  },

  // ============================================================================
  // 4B. B ASSASSINS (12 ตัว)
  // ============================================================================
  cat: {
    heroId: 'cat',
    rarity: 'B',
    accentColor: '#2dd4bf',
    glowColor: '#ccfbf1',
    phases: [
      { kind: 'slash_flurry', delayMs: 0, hits: 2, intervalMs: 75, heavy: false },
    ],
  },
  horse: {
    heroId: 'horse',
    rarity: 'B',
    accentColor: '#f97316',
    glowColor: '#ffedd5',
    phases: [
      { kind: 'slash_flurry', delayMs: 0, hits: 1, heavy: false },
      { kind: 'beam_wave', delayMs: 85, waveKind: 'wave', width: 16 },
    ],
  },
  rat: {
    heroId: 'rat',
    rarity: 'B',
    accentColor: '#9333ea',
    glowColor: '#e9d5ff',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'poison_needle', count: 2 },
    ],
  },
  rabbit: {
    heroId: 'rabbit',
    rarity: 'B',
    accentColor: '#fbbf24',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'slash_flurry', delayMs: 0, hits: 2, intervalMs: 60, heavy: false },
    ],
  },
  bat: {
    heroId: 'bat',
    rarity: 'B',
    accentColor: '#7c3aed',
    glowColor: '#ddd6fe',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'fang_bite', on: 'targets' },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'siphon_tether', width: 12 },
    ],
  },
  mongoose: {
    heroId: 'mongoose',
    rarity: 'B',
    accentColor: '#f97316',
    glowColor: '#fed7aa',
    phases: [
      { kind: 'slash_flurry', delayMs: 0, hits: 1, heavy: false },
    ],
  },
  flying_fish: {
    heroId: 'flying_fish',
    rarity: 'B',
    accentColor: '#0284c7',
    glowColor: '#7dd3fc',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'water_droplet', count: 3 },
    ],
  },
  mole: {
    heroId: 'mole',
    rarity: 'B',
    accentColor: '#b45309',
    glowColor: '#fcd34d',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'rock_boulder', count: 1 },
      { kind: 'slash_flurry', delayMs: 90, hits: 1, heavy: false },
    ],
  },
  leaf_insect: {
    heroId: 'leaf_insect',
    rarity: 'B',
    accentColor: '#16a34a',
    glowColor: '#86efac',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'leaf_petal', count: 3 },
    ],
  },
  ermine: {
    heroId: 'ermine',
    rarity: 'B',
    accentColor: '#06b6d4',
    glowColor: '#cffafe',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'ice_lance', count: 2 },
    ],
  },
  tiger_beetle: {
    heroId: 'tiger_beetle',
    rarity: 'B',
    accentColor: '#facc15',
    glowColor: '#fef08a',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'bolt', count: 2 },
    ],
  },
  sphynx_cat: {
    heroId: 'sphynx_cat',
    rarity: 'B',
    accentColor: '#d946ef',
    glowColor: '#f5d0fe',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'shadow_clone', on: 'targets' },
    ],
  },

  // ============================================================================
  // 4C. B TANKS (11 ตัว)
  // ============================================================================
  buffalo: {
    heroId: 'buffalo',
    rarity: 'B',
    accentColor: '#a16207',
    glowColor: '#fde68a',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'shield_bash', on: 'targets' },
    ],
  },
  snail: {
    heroId: 'snail',
    rarity: 'B',
    accentColor: '#38bdf8',
    glowColor: '#bae6fd',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'shield' },
      { kind: 'projectile_volley', delayMs: 85, style: 'snowflake', count: 1 },
    ],
  },
  porcupine: {
    heroId: 'porcupine',
    rarity: 'B',
    accentColor: '#eab308',
    glowColor: '#fef08a',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'shield' },
      { kind: 'projectile_volley', delayMs: 85, style: 'bolt', count: 2 },
    ],
  },
  bull: {
    heroId: 'bull',
    rarity: 'B',
    accentColor: '#dc2626',
    glowColor: '#fca5a5',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'shield_bash', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'burn' },
    ],
  },
  crab: {
    heroId: 'crab',
    rarity: 'B',
    accentColor: '#0284c7',
    glowColor: '#bae6fd',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'shield' },
      { kind: 'special_impact', delayMs: 85, style: 'shield_bash', on: 'targets' },
    ],
  },
  bighorn: {
    heroId: 'bighorn',
    rarity: 'B',
    accentColor: '#0d9488',
    glowColor: '#99f6e4',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'shield_bash', on: 'targets' },
    ],
  },
  sloth: {
    heroId: 'sloth',
    rarity: 'B',
    accentColor: '#15803d',
    glowColor: '#bbf7d0',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'heal' },
      { kind: 'buff_wave', delayMs: 90, fxType: 'shield' },
    ],
  },
  toad: {
    heroId: 'toad',
    rarity: 'B',
    accentColor: '#7e22ce',
    glowColor: '#e9d5ff',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'shield' },
      { kind: 'debuff_sigil', delayMs: 90, fxType: 'poison' },
    ],
  },
  armadillo: {
    heroId: 'armadillo',
    rarity: 'B',
    accentColor: '#4f46e5',
    glowColor: '#c7d2fe',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'shield' },
    ],
  },
  sand_frog: {
    heroId: 'sand_frog',
    rarity: 'B',
    accentColor: '#f59e0b',
    glowColor: '#fef3c7',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'shield' },
      { kind: 'projectile_volley', delayMs: 85, style: 'sand_blast', count: 1 },
    ],
  },
  platypus: {
    heroId: 'platypus',
    rarity: 'B',
    accentColor: '#db2777',
    glowColor: '#fbcfe8',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'shield' },
      { kind: 'projectile_volley', delayMs: 85, style: 'spirit_pulse', count: 1 },
    ],
  },

  // ============================================================================
  // 4D. B CONTROLLERS (11 ตัว)
  // ============================================================================
  frog: {
    heroId: 'frog',
    rarity: 'B',
    accentColor: '#0ea5e9',
    glowColor: '#bae6fd',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'water_droplet', count: 2 },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'debuff' },
    ],
  },
  goat: {
    heroId: 'goat',
    rarity: 'B',
    accentColor: '#ea580c',
    glowColor: '#fed7aa',
    phases: [
      { kind: 'beam_wave', delayMs: 0, waveKind: 'wave', width: 16 },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'stun' },
    ],
  },
  seagull: {
    heroId: 'seagull',
    rarity: 'B',
    accentColor: '#14b8a6',
    glowColor: '#ccfbf1',
    phases: [
      { kind: 'beam_wave', delayMs: 0, waveKind: 'tornado', width: 16 },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'debuff' },
    ],
  },
  prairie_dog: {
    heroId: 'prairie_dog',
    rarity: 'B',
    accentColor: '#b45309',
    glowColor: '#fde68a',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'sinkhole_trap', on: 'targets' },
    ],
  },
  chameleon: {
    heroId: 'chameleon',
    rarity: 'B',
    accentColor: '#22c55e',
    glowColor: '#bbf7d0',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'trap_snare', on: 'targets' },
    ],
  },
  butterfly: {
    heroId: 'butterfly',
    rarity: 'B',
    accentColor: '#a855f7',
    glowColor: '#f3e8ff',
    phases: [
      { kind: 'beam_wave', delayMs: 0, waveKind: 'toxic_cloud', width: 16 },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'poison' },
    ],
  },
  puffin: {
    heroId: 'puffin',
    rarity: 'B',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'snowflake', count: 2 },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'freeze' },
    ],
  },
  aye_aye: {
    heroId: 'aye_aye',
    rarity: 'B',
    accentColor: '#6366f1',
    glowColor: '#c7d2fe',
    phases: [
      { kind: 'projectile_volley', delayMs: 0, style: 'orb', count: 1 },
      { kind: 'debuff_sigil', delayMs: 90, fxType: 'debuff' },
    ],
  },
  frilled_lizard: {
    heroId: 'frilled_lizard',
    rarity: 'B',
    accentColor: '#fbbf24',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'beam_wave', delayMs: 0, waveKind: 'beam', width: 14 },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'stun' },
    ],
  },
  electric_catfish: {
    heroId: 'electric_catfish',
    rarity: 'B',
    accentColor: '#facc15',
    glowColor: '#fef08a',
    phases: [
      { kind: 'beam_wave', delayMs: 0, waveKind: 'lightning', width: 16 },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'stun' },
    ],
  },
  basilisk: {
    heroId: 'basilisk',
    rarity: 'B',
    accentColor: '#ec4899',
    glowColor: '#fbcfe8',
    phases: [
      { kind: 'beam_wave', delayMs: 0, waveKind: 'helix_beam', width: 14 },
      { kind: 'debuff_sigil', delayMs: 95, fxType: 'stun' },
    ],
  },

  // ============================================================================
  // 4E. B SUPPORTERS (11 ตัว)
  // ============================================================================
  pig: {
    heroId: 'pig',
    rarity: 'B',
    accentColor: '#d97706',
    glowColor: '#fef3c7',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'heal' },
    ],
  },
  squirrel: {
    heroId: 'squirrel',
    rarity: 'B',
    accentColor: '#fbbf24',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'buff' },
    ],
  },
  flamingo: {
    heroId: 'flamingo',
    rarity: 'B',
    accentColor: '#fb7185',
    glowColor: '#ffe4e6',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'buff' },
    ],
  },
  starfish: {
    heroId: 'starfish',
    rarity: 'B',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'heal' },
    ],
  },
  dove: {
    heroId: 'dove',
    rarity: 'B',
    accentColor: '#2dd4bf',
    glowColor: '#ccfbf1',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'heal' },
    ],
  },
  koala: {
    heroId: 'koala',
    rarity: 'B',
    accentColor: '#22c55e',
    glowColor: '#dcfce7',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'heal' },
    ],
  },
  bee: {
    heroId: 'bee',
    rarity: 'B',
    accentColor: '#a855f7',
    glowColor: '#f3e8ff',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'buff' },
      { kind: 'projectile_volley', delayMs: 85, style: 'poison_needle', count: 1 },
    ],
  },
  krill: {
    heroId: 'krill',
    rarity: 'B',
    accentColor: '#67e8f9',
    glowColor: '#ecfeff',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'heal' },
    ],
  },
  cockroach: {
    heroId: 'cockroach',
    rarity: 'B',
    accentColor: '#6366f1',
    glowColor: '#e0e7ff',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'shield' },
      { kind: 'buff_wave', delayMs: 90, fxType: 'heal' },
    ],
  },
  star_nosed_mole: {
    heroId: 'star_nosed_mole',
    rarity: 'B',
    accentColor: '#eab308',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'buff' },
    ],
  },
  hamster: {
    heroId: 'hamster',
    rarity: 'B',
    accentColor: '#f472b6',
    glowColor: '#fce7f3',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'buff' },
    ],
  },
  // ===== ⚙️ METAL RANK B (5) =====
  mantis_shrimp: {
    heroId: 'mantis_shrimp',
    rarity: 'B',
    accentColor: '#607d8b',
    glowColor: '#fbbf24',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'qi_fist', on: 'targets' },
      { kind: 'heavy_crush', delayMs: 85 },
    ],
  },
  echidna: {
    heroId: 'echidna',
    rarity: 'B',
    accentColor: '#78909c',
    glowColor: '#e2e8f0',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'shield_bash', on: 'caster' },
      { kind: 'buff_wave', delayMs: 90, fxType: 'shield' },
    ],
  },
  shrike: {
    heroId: 'shrike',
    rarity: 'B',
    accentColor: '#64748b',
    glowColor: '#f8fafc',
    phases: [
      { kind: 'slash_flurry', delayMs: 0, hits: 2, intervalMs: 65, heavy: false },
      { kind: 'special_impact', delayMs: 90, style: 'metal_xslash', on: 'targets' },
    ],
  },
  antlion: {
    heroId: 'antlion',
    rarity: 'B',
    accentColor: '#78716c',
    glowColor: '#fcd34d',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'sinkhole_trap', on: 'targets' },
      { kind: 'special_impact', delayMs: 95, style: 'fang_bite', on: 'targets' },
    ],
  },
  weaver_bird: {
    heroId: 'weaver_bird',
    rarity: 'B',
    accentColor: '#94a3b8',
    glowColor: '#fef3c7',
    phases: [
      { kind: 'buff_wave', delayMs: 0, fxType: 'heal' },
      { kind: 'buff_wave', delayMs: 90, fxType: 'shield' },
    ],
  },
};

