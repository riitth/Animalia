/**
 * Phase 3: Enhanced Rank A Signature VFX Profiles (ครบทั้ง 55 ตัว — 11 ธาตุ × 5 บทบาท)
 *
 * มาตรฐาน Rank A (Tier 2 — เฉียบคม มีพลัง 2 จังหวะ):
 * - วงแหวนรูนใต้เท้า + สปอตไลท์เบา (ไม่ดิมฉาก ไม่มี Domain ไม่มี Cut-In)
 * - ท่าโจมตี / บัฟ / คอนโทรล 2 จังหวะสอดคล้องกับชื่อท่าไม้ตายแต่ละตัว
 */

import type { SignatureVfxProfile } from './signature_vfx_registry';

export const A_SIGNATURE_VFX_MAP: Record<string, SignatureVfxProfile> = {
  // ============================================================================
  // 3A. A STRIKERS (11 ธาตุ)
  // ============================================================================
  gorilla: {
    heroId: 'gorilla',
    rarity: 'A',
    accentColor: '#b45309',
    glowColor: '#fde68a',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'heavy_crush', delayMs: 110 },
    ],
  },
  crocodile: {
    heroId: 'crocodile',
    rarity: 'A',
    accentColor: '#0284c7',
    glowColor: '#7dd3fc',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'special_impact', delayMs: 95, style: 'fang_bite', on: 'targets' },
      { kind: 'beam_wave', delayMs: 200, waveKind: 'wave', width: 24 },
    ],
  },
  kangaroo: {
    heroId: 'kangaroo',
    rarity: 'A',
    accentColor: '#14b8a6',
    glowColor: '#99f6e4',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'slash_flurry', delayMs: 85, hits: 2, intervalMs: 80, heavy: true },
    ],
  },
  tiger: {
    heroId: 'tiger',
    rarity: 'A',
    accentColor: '#ea580c',
    glowColor: '#fef08a',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'special_impact', delayMs: 90, style: 'triple_claw', on: 'targets' },
      { kind: 'beam_wave', delayMs: 205, waveKind: 'volcano', width: 24 },
    ],
  },
  leopard: {
    heroId: 'leopard',
    rarity: 'A',
    accentColor: '#eab308',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'slash_flurry', delayMs: 80, hits: 2, intervalMs: 70, heavy: true },
      { kind: 'beam_wave', delayMs: 200, waveKind: 'lightning', width: 22 },
    ],
  },
  wolverine: {
    heroId: 'wolverine',
    rarity: 'A',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'special_impact', delayMs: 90, style: 'triple_claw', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 200, fxType: 'freeze' },
    ],
  },
  moose: {
    heroId: 'moose',
    rarity: 'A',
    accentColor: '#16a34a',
    glowColor: '#bbf7d0',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'special_impact', delayMs: 95, style: 'shield_bash', on: 'targets' },
    ],
  },
  snake: {
    heroId: 'snake',
    rarity: 'A',
    accentColor: '#9333ea',
    glowColor: '#d8b4fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 0.95 },
      { kind: 'special_impact', delayMs: 85, style: 'fang_bite', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 185, fxType: 'poison' },
    ],
  },
  black_vulture: {
    heroId: 'black_vulture',
    rarity: 'A',
    accentColor: '#7e22ce',
    glowColor: '#e9d5ff',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'slash_flurry', delayMs: 85, hits: 2, intervalMs: 80, heavy: true },
    ],
  },
  sidewinder: {
    heroId: 'sidewinder',
    rarity: 'A',
    accentColor: '#f59e0b',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'special_impact', delayMs: 85, style: 'fang_bite', on: 'targets' },
      { kind: 'beam_wave', delayMs: 190, waveKind: 'beam', width: 22 },
    ],
  },
  serow: {
    heroId: 'serow',
    rarity: 'A',
    accentColor: '#c084fc',
    glowColor: '#f5d0fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'beam_wave', delayMs: 100, waveKind: 'helix_beam', width: 24 },
    ],
  },

  // ============================================================================
  // 3B. A TANKS (11 ธาตุ)
  // ============================================================================
  pangolin: {
    heroId: 'pangolin',
    rarity: 'A',
    accentColor: '#d97706',
    glowColor: '#fde68a',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'heavy_crush', delayMs: 105 },
      { kind: 'buff_wave', delayMs: 185, fxType: 'shield' },
    ],
  },
  turtle: {
    heroId: 'turtle',
    rarity: 'A',
    accentColor: '#0ea5e9',
    glowColor: '#bae6fd',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'special_impact', delayMs: 90, style: 'shield_bash', on: 'caster' },
      { kind: 'buff_wave', delayMs: 185, fxType: 'shield' },
    ],
  },
  yak: {
    heroId: 'yak',
    rarity: 'A',
    accentColor: '#2dd4bf',
    glowColor: '#ccfbf1',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'beam_wave', delayMs: 95, waveKind: 'tornado', width: 24 },
      { kind: 'buff_wave', delayMs: 195, fxType: 'shield' },
    ],
  },
  beetle: {
    heroId: 'beetle',
    rarity: 'A',
    accentColor: '#ea580c',
    glowColor: '#fed7aa',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'special_impact', delayMs: 90, style: 'shield_bash', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 190, fxType: 'burn' },
    ],
  },
  electric_ray: {
    heroId: 'electric_ray',
    rarity: 'A',
    accentColor: '#eab308',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'beam_wave', delayMs: 95, waveKind: 'lightning', width: 24 },
      { kind: 'buff_wave', delayMs: 195, fxType: 'shield' },
    ],
  },
  penguin: {
    heroId: 'penguin',
    rarity: 'A',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'beam_wave', delayMs: 95, waveKind: 'blizzard', width: 24 },
      { kind: 'buff_wave', delayMs: 195, fxType: 'shield' },
    ],
  },
  tapir: {
    heroId: 'tapir',
    rarity: 'A',
    accentColor: '#22c55e',
    glowColor: '#bbf7d0',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'special_impact', delayMs: 95, style: 'smoke_bomb', on: 'targets' },
      { kind: 'buff_wave', delayMs: 195, fxType: 'shield' },
    ],
  },
  gila_monster: {
    heroId: 'gila_monster',
    rarity: 'A',
    accentColor: '#9333ea',
    glowColor: '#d8b4fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'special_impact', delayMs: 90, style: 'fang_bite', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 190, fxType: 'poison' },
    ],
  },
  hyena: {
    heroId: 'hyena',
    rarity: 'A',
    accentColor: '#7e22ce',
    glowColor: '#e9d5ff',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'special_impact', delayMs: 90, style: 'fang_bite', on: 'targets' },
      { kind: 'heavy_crush', delayMs: 195 },
    ],
  },
  camel: {
    heroId: 'camel',
    rarity: 'A',
    accentColor: '#fbbf24',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'shield' },
      { kind: 'buff_wave', delayMs: 195, fxType: 'heal' },
    ],
  },
  giant_tortoise: {
    heroId: 'giant_tortoise',
    rarity: 'A',
    accentColor: '#c084fc',
    glowColor: '#f5d0fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'special_impact', delayMs: 90, style: 'yata_mirror', on: 'caster' },
      { kind: 'buff_wave', delayMs: 190, fxType: 'shield' },
    ],
  },

  // ============================================================================
  // 3C. A ASSASSINS (11 ธาตุ)
  // ============================================================================
  cougar: {
    heroId: 'cougar',
    rarity: 'A',
    accentColor: '#d97706',
    glowColor: '#fde68a',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 0.95 },
      { kind: 'special_impact', delayMs: 85, style: 'fang_bite', on: 'targets' },
    ],
  },
  swordfish: {
    heroId: 'swordfish',
    rarity: 'A',
    accentColor: '#0284c7',
    glowColor: '#bae6fd',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 0.95 },
      { kind: 'slash_flurry', delayMs: 80, hits: 2, intervalMs: 70, heavy: true },
    ],
  },
  cheetah: {
    heroId: 'cheetah',
    rarity: 'A',
    accentColor: '#14b8a6',
    glowColor: '#99f6e4',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'shadow_clone', on: 'caster' },
      { kind: 'slash_flurry', delayMs: 85, hits: 2, intervalMs: 60, heavy: true },
    ],
  },
  monkey: {
    heroId: 'monkey',
    rarity: 'A',
    accentColor: '#f97316',
    glowColor: '#fef08a',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 0.95 },
      { kind: 'slash_flurry', delayMs: 80, hits: 2, intervalMs: 75, heavy: true },
    ],
  },
  black_mamba: {
    heroId: 'black_mamba',
    rarity: 'A',
    accentColor: '#facc15',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 0.95 },
      { kind: 'special_impact', delayMs: 80, style: 'fang_bite', on: 'targets' },
      { kind: 'beam_wave', delayMs: 180, waveKind: 'lightning', width: 20 },
    ],
  },
  lynx: {
    heroId: 'lynx',
    rarity: 'A',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 0.95 },
      { kind: 'special_impact', delayMs: 85, style: 'triple_claw', on: 'targets' },
    ],
  },
  ocelot: {
    heroId: 'ocelot',
    rarity: 'A',
    accentColor: '#16a34a',
    glowColor: '#bbf7d0',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 0.95 },
      { kind: 'special_impact', delayMs: 85, style: 'triple_claw', on: 'targets' },
    ],
  },
  black_widow: {
    heroId: 'black_widow',
    rarity: 'A',
    accentColor: '#9333ea',
    glowColor: '#d8b4fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'targets', scale: 0.95 },
      { kind: 'special_impact', delayMs: 85, style: 'fang_bite', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 180, fxType: 'poison' },
    ],
  },
  wolf: {
    heroId: 'wolf',
    rarity: 'A',
    accentColor: '#7e22ce',
    glowColor: '#e9d5ff',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'special_impact', delayMs: 85, style: 'fang_bite', on: 'targets' },
    ],
  },
  caracal: {
    heroId: 'caracal',
    rarity: 'A',
    accentColor: '#f59e0b',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 0.95 },
      { kind: 'slash_flurry', delayMs: 80, hits: 2, intervalMs: 70, heavy: true },
    ],
  },
  slow_loris: {
    heroId: 'slow_loris',
    rarity: 'A',
    accentColor: '#c084fc',
    glowColor: '#f5d0fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'targets', scale: 0.95 },
      { kind: 'special_impact', delayMs: 85, style: 'fang_bite', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 180, fxType: 'debuff' },
    ],
  },

  // ============================================================================
  // 3D. A CONTROLLERS (11 ธาตุ)
  // ============================================================================
  anteater: {
    heroId: 'anteater',
    rarity: 'A',
    accentColor: '#b45309',
    glowColor: '#fde68a',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'special_impact', delayMs: 90, style: 'triple_claw', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 190, fxType: 'debuff' },
    ],
  },
  octopus: {
    heroId: 'octopus',
    rarity: 'A',
    accentColor: '#0ea5e9',
    glowColor: '#7dd3fc',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'targets', scale: 1.0 },
      { kind: 'special_impact', delayMs: 90, style: 'sinkhole_trap', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 195, fxType: 'debuff' },
    ],
  },
  giant_dragonfly: {
    heroId: 'giant_dragonfly',
    rarity: 'A',
    accentColor: '#14b8a6',
    glowColor: '#ccfbf1',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'tornado', width: 24 },
    ],
  },
  parrot: {
    heroId: 'parrot',
    rarity: 'A',
    accentColor: '#ea580c',
    glowColor: '#fde047',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'wave', width: 22 },
      { kind: 'debuff_sigil', delayMs: 190, fxType: 'debuff' },
    ],
  },
  zebra: {
    heroId: 'zebra',
    rarity: 'A',
    accentColor: '#eab308',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'special_impact', delayMs: 0, style: 'shadow_clone', on: 'caster' },
      { kind: 'beam_wave', delayMs: 95, waveKind: 'lightning', width: 22 },
      { kind: 'debuff_sigil', delayMs: 195, fxType: 'debuff' },
    ],
  },
  narwhal: {
    heroId: 'narwhal',
    rarity: 'A',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'beam', width: 22 },
      { kind: 'debuff_sigil', delayMs: 190, fxType: 'freeze' },
    ],
  },
  gibbon: {
    heroId: 'gibbon',
    rarity: 'A',
    accentColor: '#16a34a',
    glowColor: '#bbf7d0',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'targets', scale: 1.0 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'vine_snare', width: 24 },
    ],
  },
  pitohui: {
    heroId: 'pitohui',
    rarity: 'A',
    accentColor: '#9333ea',
    glowColor: '#d8b4fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'toxic_cloud', width: 24 },
      { kind: 'debuff_sigil', delayMs: 195, fxType: 'poison' },
    ],
  },
  crow: {
    heroId: 'crow',
    rarity: 'A',
    accentColor: '#7e22ce',
    glowColor: '#e9d5ff',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'targets', scale: 1.0 },
      { kind: 'special_impact', delayMs: 90, style: 'smoke_bomb', on: 'targets' },
      { kind: 'debuff_sigil', delayMs: 195, fxType: 'debuff' },
    ],
  },
  firefly: {
    heroId: 'firefly',
    rarity: 'A',
    accentColor: '#f59e0b',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'beam', width: 22 },
      { kind: 'buff_wave', delayMs: 190, fxType: 'buff' },
    ],
  },
  owl: {
    heroId: 'owl',
    rarity: 'A',
    accentColor: '#c084fc',
    glowColor: '#f5d0fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'targets', scale: 1.0 },
      { kind: 'beam_wave', delayMs: 90, waveKind: 'helix_beam', width: 24 },
      { kind: 'debuff_sigil', delayMs: 195, fxType: 'debuff' },
    ],
  },

  // ============================================================================
  // 3E. A SUPPORTERS (11 ธาตุ)
  // ============================================================================
  wombat: {
    heroId: 'wombat',
    rarity: 'A',
    accentColor: '#d97706',
    glowColor: '#fde68a',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'shield' },
    ],
  },
  sea_otter: {
    heroId: 'sea_otter',
    rarity: 'A',
    accentColor: '#38bdf8',
    glowColor: '#e0f2fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'heal' },
    ],
  },
  swan: {
    heroId: 'swan',
    rarity: 'A',
    accentColor: '#2dd4bf',
    glowColor: '#ccfbf1',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'heal' },
      { kind: 'buff_wave', delayMs: 190, fxType: 'buff' },
    ],
  },
  capybara: {
    heroId: 'capybara',
    rarity: 'A',
    accentColor: '#f97316',
    glowColor: '#fef08a',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'heal' },
    ],
  },
  mouflon: {
    heroId: 'mouflon',
    rarity: 'A',
    accentColor: '#eab308',
    glowColor: '#fef9c3',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'shield' },
    ],
  },
  beluga: {
    heroId: 'beluga',
    rarity: 'A',
    accentColor: '#7dd3fc',
    glowColor: '#ffffff',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'heal' },
    ],
  },
  deer: {
    heroId: 'deer',
    rarity: 'A',
    accentColor: '#22c55e',
    glowColor: '#dcfce7',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'heal' },
      { kind: 'buff_wave', delayMs: 190, fxType: 'buff' },
    ],
  },
  salamander: {
    heroId: 'salamander',
    rarity: 'A',
    accentColor: '#a855f7',
    glowColor: '#e9d5ff',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'heal' },
    ],
  },
  tokay_gecko: {
    heroId: 'tokay_gecko',
    rarity: 'A',
    accentColor: '#9333ea',
    glowColor: '#f5d0fe',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'heal' },
    ],
  },
  alpaca: {
    heroId: 'alpaca',
    rarity: 'A',
    accentColor: '#fde047',
    glowColor: '#ffffff',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'heal' },
      { kind: 'buff_wave', delayMs: 190, fxType: 'shield' },
    ],
  },
  crane: {
    heroId: 'crane',
    rarity: 'A',
    accentColor: '#e879f9',
    glowColor: '#fdf4ff',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'buff_wave', delayMs: 100, fxType: 'buff' },
      { kind: 'buff_wave', delayMs: 190, fxType: 'heal' },
    ],
  },
  // ===== ⚙️ METAL RANK A (5) =====
  oryx: {
    heroId: 'oryx',
    rarity: 'A',
    accentColor: '#607d8b',
    glowColor: '#fbbf24',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.0 },
      { kind: 'projectile_volley', delayMs: 85, style: 'steel_spear', count: 2 },
      { kind: 'special_impact', delayMs: 190, style: 'metal_xslash', on: 'targets' },
    ],
  },
  sturgeon: {
    heroId: 'sturgeon',
    rarity: 'A',
    accentColor: '#546e7a',
    glowColor: '#e2e8f0',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'special_impact', delayMs: 90, style: 'iron_body_forge', on: 'caster' },
      { kind: 'buff_wave', delayMs: 185, fxType: 'shield' },
    ],
  },
  barracuda: {
    heroId: 'barracuda',
    rarity: 'A',
    accentColor: '#94a3b8',
    glowColor: '#f8fafc',
    phases: [
      { kind: 'slash_flurry', delayMs: 0, hits: 3, intervalMs: 65, heavy: false },
      { kind: 'special_impact', delayMs: 120, style: 'fang_bite', on: 'targets' },
      { kind: 'special_impact', delayMs: 210, style: 'metal_xslash', on: 'targets' },
    ],
  },
  archerfish: {
    heroId: 'archerfish',
    rarity: 'A',
    accentColor: '#64748b',
    glowColor: '#bae6fd',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'targets', scale: 1.0 },
      { kind: 'projectile_volley', delayMs: 80, style: 'steel_spear', count: 3 },
      { kind: 'debuff_sigil', delayMs: 200, fxType: 'debuff' },
    ],
  },
  beaver: {
    heroId: 'beaver',
    rarity: 'A',
    accentColor: '#78909c',
    glowColor: '#fde68a',
    phases: [
      { kind: 'rune_sigil', delayMs: 0, on: 'caster', scale: 1.05 },
      { kind: 'special_impact', delayMs: 95, style: 'fortress_bastion_wall', on: 'caster' },
      { kind: 'buff_wave', delayMs: 195, fxType: 'heal' },
    ],
  },
};

