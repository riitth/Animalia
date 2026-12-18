/**
 * Admin Status / Buff / Debuff VFX Tester Panel
 * หน้าสำหรับดูและทดสอบ VFX ของสถานะผิดปกติ บัพ และดีบัพทุกสถานะ (ครบ 44 รายการตาม status_vfx_checklist.md)
 *
 * ใช้เอนจินภาพจริงเดียวกับในสนามรบ:
 * - One-shot Trigger FX: triggerStatusCCOverlay + getCombatFxClassForStatus
 * - Persistent Loop FX: renderPersistentStatusLayerHtml + resolvePersistentStatusVisuals + syncUnitStatusVisuals
 * - Fox Spirit Orbs: renderFoxSpiritOrbsHtml
 * - Canvas Particles: arenaCanvas.spawnBuffParticles / arenaCanvas.spawnDebuffParticles
 * - Real Battle Badges: renderOverheadEffectsHtml + renderStatusEffectsListHtml + formatStatusEffectBadge
 */

import heroesData from '../data/heroes.json';
import { audioManager } from '../engine/audio_manager';
import type { ActiveEffect } from '../engine/combat';
import { arenaCanvas, type BuffFxTheme } from './arena_canvas';
import {
  formatStatusEffectBadge,
  getCombatFxClassForStatus,
  getFighterAvatarEmoji,
  renderFoxSpiritOrbsHtml,
  renderOverheadEffectsHtml,
  renderPersistentStatusLayerHtml,
  renderStatusEffectsListHtml,
  resolvePersistentStatusVisuals,
  triggerStatusCCOverlay,
} from './battle_view';
import { getPetSpriteSet } from './pet_sprites';

export type StatusCategoryKey =
  | 'hard_cc'
  | 'semi_cc'
  | 'dot'
  | 'shield_skin'
  | 'stance_special'
  | 'stat_item';

interface StatusVfxEntry {
  index: number;
  id: string;
  name: string;
  icon: string;
  category: StatusCategoryKey;
  kind: 'cc' | 'debuff' | 'dot' | 'buff' | 'shield' | 'item';
  effectSummary: string;
  upgradeNote: string;
  defaultDuration: number;
  defaultValue?: number;
  maxStacks?: number;
  aliases?: string[];
  canvasFx?: { kind: 'buff'; theme: BuffFxTheme } | { kind: 'debuff'; statusType: string };
  preferHeroId?: string;
}

interface RawHeroItem {
  id: string;
  name: string;
  rarity: string;
  element: string;
}

const ALL_HEROES: RawHeroItem[] = ((heroesData as { heroes?: RawHeroItem[] }).heroes || []).slice();

const CATEGORY_META: Record<StatusCategoryKey, { label: string; shortLabel: string; color: string }> = {
  hard_cc: { label: '🧊 Hard CC (หยุดการกระทำ)', shortLabel: 'Hard CC', color: '#38bdf8' },
  semi_cc: { label: '🌀 Semi-CC & Tactical Debuff', shortLabel: 'Semi-CC', color: '#a855f7' },
  dot: { label: '🔥 DoT (ดาเมจต่อเนื่อง)', shortLabel: 'DoT', color: '#f97316' },
  shield_skin: { label: '🛡️ เกราะ & ผิวกายธาตุ', shortLabel: 'เกราะ/ผิว', color: '#22d3ee' },
  stance_special: { label: '⚔️ กระบวนท่า อัญเชิญ & บัพพิเศษ', shortLabel: 'ท่าพิเศษ', color: '#f59e0b' },
  stat_item: { label: '📈 Stat Buff / Debuff & Item', shortLabel: 'Stat/Item', color: '#10b981' },
};

const STATUS_VFX_CATALOG: readonly StatusVfxEntry[] = [
  // 1. Hard CC (4)
  {
    index: 1,
    id: 'freeze',
    name: 'แช่แข็ง',
    icon: '❄️',
    category: 'hard_cc',
    kind: 'cc',
    effectSummary: 'ข้ามเทิร์น 1T · ATB −35%',
    upgradeNote: 'เปลี่ยนเป็นผลึกน้ำแข็ง 2D Cel-Shaded ครอบร่างพร้อมรอยร้าวและละอองหิมะ',
    defaultDuration: 1,
    canvasFx: { kind: 'debuff', statusType: 'freeze' },
  },
  {
    index: 2,
    id: 'stun',
    name: 'สตัน',
    icon: '💫',
    category: 'hard_cc',
    kind: 'cc',
    effectSummary: 'ข้ามเทิร์น 1T · ATB −35%',
    upgradeNote: 'เปลี่ยนเป็นวงแหวนดาวมึนงง 2D Cel-Shaded หมุนเหนือศีรษะพร้อมประกายวิบวับ',
    defaultDuration: 1,
    canvasFx: { kind: 'debuff', statusType: 'stun' },
  },
  {
    index: 3,
    id: 'sleep',
    name: 'หลับใหล',
    icon: '💤',
    category: 'hard_cc',
    kind: 'cc',
    effectSummary: 'ข้ามเทิร์น 2T · โดนตีตื่นทันที (คริ +100%, แรง ×1.3) · ATB −35%',
    upgradeNote: 'เพิ่มฟองอากาศหลับใสและอักษร Zzz แบบ Cel-Shaded ลอยพริ้ว + ประกายฝัน',
    defaultDuration: 2,
    canvasFx: { kind: 'debuff', statusType: 'sleep' },
  },
  {
    index: 4,
    id: 'stone_curse',
    name: 'สาปกลายเป็นหิน',
    icon: '🗿',
    category: 'hard_cc',
    kind: 'cc',
    effectSummary: 'ข้ามเทิร์น 1T · ห้ามฮีล · เปลี่ยนเป็นธาตุดิน · ATB −35%',
    upgradeNote: 'เปลี่ยนเป็นเปลือกศิลาแตกร้าว 2D รอบร่าง + ฝุ่นหินร่วงและแสงรูนดิน',
    defaultDuration: 1,
    aliases: ['petrify'],
    canvasFx: { kind: 'debuff', statusType: 'stone_curse' },
  },

  // 2. Semi-CC & Tactical Debuff (8)
  {
    index: 5,
    id: 'paralysis',
    name: 'อัมพาต / ติดชา',
    icon: '⚡',
    category: 'semi_cc',
    kind: 'debuff',
    effectSummary: 'SPD −25% · โอกาสชะงัก 60% (2T) · ATB −20%',
    upgradeNote: 'ขัดเกลาเส้นสายฟ้า SVG ให้คมชัดสไตล์ Cel-Shaded + จังหวะช็อตกระตุก',
    defaultDuration: 2,
    canvasFx: { kind: 'debuff', statusType: 'paralysis' },
  },
  {
    index: 6,
    id: 'confusion',
    name: 'สับสน',
    icon: '🌀',
    category: 'semi_cc',
    kind: 'debuff',
    effectSummary: 'โอกาส 60% ตีตัวเอง 12% Max HP (2T) · ATB −20%',
    upgradeNote: 'เปลี่ยนเป็นเกลียวจิตสับสนและเครื่องหมายคำถาม 2D Cel-Shaded หมุนรอบหัว',
    defaultDuration: 2,
    aliases: ['confuse'],
    canvasFx: { kind: 'debuff', statusType: 'confusion' },
  },
  {
    index: 7,
    id: 'silence',
    name: 'ใบ้',
    icon: '🤐',
    category: 'semi_cc',
    kind: 'debuff',
    effectSummary: 'ห้ามใช้สกิล/ไม้ตาย · ห้ามรีเจน SP (2T) · ATB −20%',
    upgradeNote: 'เปลี่ยนเป็นตราผนึกโซ่อาคมกากบาท 2D เรืองแสงสีม่วง-เงินล็อกปาก/อก',
    defaultDuration: 2,
    canvasFx: { kind: 'debuff', statusType: 'silence' },
  },
  {
    index: 8,
    id: 'root',
    name: 'ตรึง',
    icon: '🌿',
    category: 'semi_cc',
    kind: 'debuff',
    effectSummary: 'FLEE = 0 · ห้ามสลับตัว (2T) · ATB −20%',
    upgradeNote: 'เปลี่ยนเป็นเถาวัลย์หนาม/รากไม้ 2D Cel-Shaded พันรัดข้อเท้าติดพื้น',
    defaultDuration: 2,
    canvasFx: { kind: 'debuff', statusType: 'root' },
  },
  {
    index: 9,
    id: 'blind',
    name: 'ตาบอด',
    icon: '🕶️',
    category: 'semi_cc',
    kind: 'debuff',
    effectSummary: 'HIT −20 · CRI −10% (2T) · ATB −10%',
    upgradeNote: 'เพิ่มม่านควันดำ-ม่วงพาดระดับดวงตาพร้อมประกายมืดพร่า 2D คมชัด',
    defaultDuration: 2,
    canvasFx: { kind: 'debuff', statusType: 'blind' },
  },
  {
    index: 10,
    id: 'slow',
    name: 'สโลว์ / เคลื่อนที่ช้า',
    icon: '🐌',
    category: 'semi_cc',
    kind: 'debuff',
    effectSummary: 'SPD −20% · FLEE −10 (2T) · ATB −10%',
    upgradeNote: 'เพิ่มเส้นลูกศรชี้ลง/โซ่ถ่วงน้ำหนักสีฟ้าหม่น-น้ำตาลดึงลงพื้น',
    defaultDuration: 2,
    canvasFx: { kind: 'debuff', statusType: 'slow' },
  },
  {
    index: 11,
    id: 'vulnerable',
    name: 'เปราะบาง',
    icon: '💔',
    category: 'semi_cc',
    kind: 'debuff',
    effectSummary: 'รับดาเมจแรงขึ้น +25% · ห้ามสร้างเกราะ (2T)',
    upgradeNote: 'เปลี่ยนเป็นสัญลักษณ์โล่แตกร้าว/เป้าจุดอ่อนสีแดง-ชมพูกะพริบคมชัด',
    defaultDuration: 2,
    canvasFx: { kind: 'debuff', statusType: 'vulnerable' },
  },
  {
    index: 12,
    id: 'wine_mist',
    name: 'ชโลมสุรา',
    icon: '🍶',
    category: 'semi_cc',
    kind: 'debuff',
    effectSummary: 'โดนไฟแรงขึ้น +30% · เผาไหม้แรงขึ้น +50% (3T)',
    upgradeNote: 'เปลี่ยนเป็นฟองสุราสีอำพัน + ละอองไอสุรามันวาวลอยระเหยรอบตัว',
    defaultDuration: 3,
    canvasFx: { kind: 'debuff', statusType: 'wine_mist' },
  },

  // 3. DoT (4)
  {
    index: 13,
    id: 'burn',
    name: 'เผาไหม้',
    icon: '🔥',
    category: 'dot',
    kind: 'dot',
    effectSummary: 'เสีย 6% Max HP/เทิร์น (2T) · ATB −10%',
    upgradeNote: 'เปลี่ยนเป็นเปลวไฟ 2D Cel-Shaded พริ้วไหว + สะเก็ดไฟลอยขึ้นจากลำตัว',
    defaultDuration: 2,
    canvasFx: { kind: 'debuff', statusType: 'burn' },
  },
  {
    index: 14,
    id: 'poison',
    name: 'ติดพิษ',
    icon: '☠️',
    category: 'dot',
    kind: 'dot',
    effectSummary: 'เสีย 5%/ชั้น (สูงสุด 2 ชั้น = 8% Max HP/เทิร์น, 3T) · ATB −10%',
    upgradeNote: 'เปลี่ยนเป็นฟองกรดพิษม่วง-เขียวมะนาวแตกตัว + ควันพิษพวยพุ่ง',
    defaultDuration: 3,
    maxStacks: 2,
    canvasFx: { kind: 'debuff', statusType: 'poison' },
  },
  {
    index: 15,
    id: 'bleed',
    name: 'เลือดไหล',
    icon: '🩸',
    category: 'dot',
    kind: 'dot',
    effectSummary: 'เสีย 6% เมื่อออกแอ็กชัน + 4% เมื่อถูกตี (สูงสุด 2 ครั้ง/รอบ, 2T)',
    upgradeNote: 'เปลี่ยนเป็นหยดโลหิตสีแดงเข้ม 2D หยดลง + รอยกรีดเรืองแสงแดง',
    defaultDuration: 2,
    canvasFx: { kind: 'debuff', statusType: 'bleed' },
  },
  {
    index: 16,
    id: 'curse',
    name: 'คำสาปมรณะ',
    icon: '💀',
    category: 'dot',
    kind: 'dot',
    effectSummary: 'เสีย 3% Max HP ทุกเทิร์นถาวร (ล้างด้วย Cleanse เท่านั้น)',
    upgradeNote: 'เปลี่ยนเป็นวงอักขระคำสาปดำ-ม่วงใต้เท้า + ดวงไฟอาถรรพ์โคจรรอบตัว',
    defaultDuration: 99,
    aliases: ['death_curse'],
    canvasFx: { kind: 'debuff', statusType: 'curse' },
  },

  // 4. Shields & Elemental Skins (8)
  {
    index: 17,
    id: 'shield',
    name: 'เกราะป้องกัน',
    icon: '🛡️',
    category: 'shield_skin',
    kind: 'shield',
    effectSummary: 'โล่ดูดซับความเสียหายตามค่า Max HP',
    upgradeNote: 'เปลี่ยนเป็นโดมบาเรียพลังงานลายหกเหลี่ยมสีฟ้า-ทองโปร่งแสงคมชัด',
    defaultDuration: 2,
    defaultValue: 1200,
    canvasFx: { kind: 'buff', theme: 'shield' },
  },
  {
    index: 18,
    id: 'golden_bell_shield',
    name: 'เกราะระฆังทอง',
    icon: '🔔',
    category: 'shield_skin',
    kind: 'shield',
    effectSummary: 'เกราะ 50% Max HP · SPD −30% (2T)',
    upgradeNote: 'อัปเกรดเป็นโดมระฆังทองคำสลักอักขระ 2D + คลื่นเสียงสั่นพ้องกังวาน',
    defaultDuration: 2,
    defaultValue: 2200,
    canvasFx: { kind: 'buff', theme: 'shield' },
  },
  {
    index: 19,
    id: 'elemental_ward',
    name: 'เกราะสลายธาตุ',
    icon: '💎',
    category: 'shield_skin',
    kind: 'shield',
    effectSummary: 'ลดดาเมจธาตุทุกชนิด −40% (2T)',
    upgradeNote: 'อัปเกรดเป็นโดมผลึกปริซึมหกเหลี่ยมขอบรุ้งหักเหแสงหมุนรอบตัว',
    defaultDuration: 2,
    defaultValue: 0.4,
    canvasFx: { kind: 'buff', theme: 'shield' },
  },
  {
    index: 20,
    id: 'iron_body',
    name: 'กายาเหล็ก',
    icon: '🦾',
    category: 'shield_skin',
    kind: 'shield',
    effectSummary: 'DEF +50% · ลดดาเมจ −30% · CRI +40% · กันสตัน/อัมพาต (5T)',
    upgradeNote: 'อัปเกรดเป็นออร่าเคลือบเงาเหล็กกล้ามันวาว + แสงวาบสะท้อนโลหะ',
    defaultDuration: 5,
    canvasFx: { kind: 'buff', theme: 'shield' },
  },
  {
    index: 21,
    id: 'iron_fortress',
    name: 'ค่ายกลปราการเหล็ก',
    icon: '🏰',
    category: 'shield_skin',
    kind: 'shield',
    effectSummary: 'DEF +25% · Block +20% · ลดดาเมจ −15% ทั้งทีม (2T)',
    upgradeNote: 'อัปเกรดเป็นวงค่ายกลเรขาคณิตสีเงิน-ทองแดง + โล่ว่าวโปร่งแสงคุ้มกัน',
    defaultDuration: 2,
    canvasFx: { kind: 'buff', theme: 'shield' },
  },
  {
    index: 22,
    id: 'energy_coat',
    name: 'เกราะพลังจิต / มานา',
    icon: '🔮',
    category: 'shield_skin',
    kind: 'shield',
    effectSummary: 'แบ่งดาเมจ 40% ไปหัก SP แทน (3T)',
    upgradeNote: 'อัปเกรดเป็นบาเรียออร่าสีฟ้าคราม-ม่วงพร้อมอักขระมานาโคจร',
    defaultDuration: 3,
    canvasFx: { kind: 'buff', theme: 'sp' },
  },
  {
    index: 23,
    id: 'fire_skin',
    name: 'ผิวกายเพลิง',
    icon: '🔥',
    category: 'shield_skin',
    kind: 'shield',
    effectSummary: 'ดาเมจไฟ +20% · โดนตีมีโอกาส 40% เผาไหม้ศัตรู (2T)',
    upgradeNote: 'อัปเกรดเป็นเปลวไฟสีส้มทองห่อหุ้มขอบร่าง + สะเก็ดไฟพุ่งรอบตัว',
    defaultDuration: 2,
    canvasFx: { kind: 'buff', theme: 'buff' },
  },
  {
    index: 24,
    id: 'ice_skin',
    name: 'ผิวกายเยือกแข็ง',
    icon: '❄️',
    category: 'shield_skin',
    kind: 'shield',
    effectSummary: 'DEF +20% · SPD −30% · โดนตีมีโอกาส 40% แช่แข็งศัตรู (2T)',
    upgradeNote: 'อัปเกรดเป็นเกล็ดผลึกน้ำแข็ง 2D เคลือบร่าง + ไอเย็นและคริสตัลโคจร',
    defaultDuration: 2,
    canvasFx: { kind: 'buff', theme: 'shield' },
  },

  // 5. Stances, Summons & Special Buffs (11)
  {
    index: 25,
    id: 'taunt',
    name: 'ยั่วยุ',
    icon: '💢',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'บังคับศัตรูโจมตีตน · ลดดาเมจ −10% (2T)',
    upgradeNote: 'เปลี่ยนเป็นเครื่องหมายยั่วยุ 2D Cel-Shaded + คลื่นออร่าดึงดูดสีแดงทอง',
    defaultDuration: 2,
    canvasFx: { kind: 'buff', theme: 'enrage' },
  },
  {
    index: 26,
    id: 'counter_stance',
    name: 'ตั้งท่าสวนกลับ',
    icon: '⚔️',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'โดนตีมีโอกาส 55% ฟันสวนกลับ 45% ATK (2T)',
    upgradeNote: 'อัปเกรดเป็นออร่าคมดาบไขว้สีขาวทองเรืองแสงพร้อมประกายเตรียมสวน',
    defaultDuration: 2,
    canvasFx: { kind: 'buff', theme: 'ability' },
  },
  {
    index: 27,
    id: 'yata_mirror',
    name: 'กระจกยาตะ',
    icon: '🪞',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'โดนตีมีโอกาส 55% สะท้อนแสงทำให้ติดตาบอด (2T)',
    upgradeNote: 'อัปเกรดเป็นบานกระจกสัมฤทธิ์ 8 กลีบโปร่งแสงโคจรคุ้มกายพร้อมแสงสะท้อน',
    defaultDuration: 2,
    canvasFx: { kind: 'buff', theme: 'cleanse' },
  },
  {
    index: 28,
    id: 'shadow_clone',
    name: 'เงามายา',
    icon: '👤',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'โจมตีแล้วเงาฟันซ้ำ +50% ATK (3T)',
    upgradeNote: 'อัปเกรดเป็นร่างเงาจำแลงสีน้ำเงินครามขอบฟ้าลวงตาเคลื่อนไหวเหลื่อม',
    defaultDuration: 3,
    canvasFx: { kind: 'buff', theme: 'ability' },
  },
  {
    index: 29,
    id: 'berserk',
    name: 'คลั่งศึก',
    icon: '😡',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'ATK +30% · SPD +20% · DEF −20% · HIT −10 (2T)',
    upgradeNote: 'อัปเกรดเป็นเปลวออร่าคลั่งศึกแดงชาดขอบดำทมิฬลุกโชนรอบตัว',
    defaultDuration: 2,
    canvasFx: { kind: 'buff', theme: 'enrage' },
  },
  {
    index: 30,
    id: 'campaign_enrage',
    name: 'บอสคลั่ง (Enrage)',
    icon: '🔥',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'โหมดคลั่งศึกของบอสเมื่อเลือดต่ำหรือครบเทิร์น',
    upgradeNote: 'อัปเกรดเป็นเสาออร่าอสูรแดง-ดำพวยพุ่งและวงแหวนแรงกดดันใต้เท้า',
    defaultDuration: 99,
    canvasFx: { kind: 'buff', theme: 'enrage' },
  },
  {
    index: 31,
    id: 'raging_thunder',
    name: 'เมฆอัสนีคลั่ง',
    icon: '⛈️',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'สุ่มผ่าสายฟ้าต้นเทิร์น (70% ศัตรู / 30% พวกเดียวกัน, 3T)',
    upgradeNote: 'อัปเกรดเป็นก้อนเมฆพายุสีเทาดำ-ม่วงครามลอยเหนือศีรษะพร้อมฟ้าแลบแปลบปลาบ',
    defaultDuration: 3,
    canvasFx: { kind: 'debuff', statusType: 'paralysis' },
  },
  {
    index: 32,
    id: 'regen',
    name: 'ฟื้นฟูต่อเนื่อง (Regen)',
    icon: '💚',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'ฟื้น HP ต้นเทิร์นต่อเนื่องตาม % Max HP',
    upgradeNote: 'อัปเกรดเป็นละอองใบไม้/กากบาทโอสถสีเขียวมรกต-ทองลอยขึ้นอ่อนโยน',
    defaultDuration: 3,
    defaultValue: 0.08,
    aliases: ['regen_pct'],
    canvasFx: { kind: 'buff', theme: 'heal' },
  },
  {
    index: 33,
    id: 'bee_swarm',
    name: 'ฝูงผึ้งพิษ',
    icon: '🐝',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'อัญเชิญผึ้ง 1–3 ตัว บินรุมต่อยอัดพิษ',
    upgradeNote: 'อัปเกรดเป็นตัวผึ้งพิษ 2D จิ๋วปีกขยับโคจรรอบตัวตามจำนวน Stack (1–3)',
    defaultDuration: 3,
    maxStacks: 3,
    canvasFx: { kind: 'buff', theme: 'ability' },
  },
  {
    index: 34,
    id: 'ant_swarm',
    name: 'ฝูงมดพิทักษ์',
    icon: '🐜',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'อัญเชิญมด 1–3 ตัว สละตนฮีลหรือช่วยโจมตีพลังจิต',
    upgradeNote: 'อัปเกรดเป็นมดพิทักษ์ 2D จิ๋วขอบแสงจิตโคจรรอบตัวตามจำนวน Stack (1–3)',
    defaultDuration: 3,
    maxStacks: 3,
    canvasFx: { kind: 'buff', theme: 'ability' },
  },
  {
    index: 35,
    id: 'spirit_orb',
    name: 'ลูกแก้วจิตวิญญาณ',
    icon: '🔮',
    category: 'stance_special',
    kind: 'buff',
    effectSummary: 'สะสม 1–4 ลูก (+5% ATK/ลูก ครบ 4 ลูกรอระเบิดพลังจิต)',
    upgradeNote: '✅ อัปเกรดแล้ว: วงโคจรเอียงลูกแก้ววิญญาณ 1–4 ลูก + เส้นพลังงานเชื่อมเรโซแนนซ์เมื่อครบ 4 ลูก (แสดงได้ทุกตัวละคร)',
    defaultDuration: 99,
    maxStacks: 4,
    canvasFx: { kind: 'buff', theme: 'sp' },
  },

  // 6. Stat Buffs, Stat Debuffs & Item Buffs (9)
  {
    index: 36,
    id: 'buff_atk',
    name: 'บัพสายโจมตี (ATK/CRI/AB/HIT)',
    icon: '⚔️',
    category: 'stat_item',
    kind: 'buff',
    effectSummary: 'เพิ่ม ATK / CRI% / เจาะเกราะ / HIT',
    upgradeNote: 'อัปเกรดลูกศรชี้ขึ้นสีส้มแดง-ทองคมชัด + แสงประกายพุ่งขึ้นตอนติดบัพ',
    defaultDuration: 2,
    defaultValue: 0.2,
    aliases: ['buff_cri', 'buff_ab', 'buff_hit'],
    canvasFx: { kind: 'buff', theme: 'buff' },
  },
  {
    index: 37,
    id: 'buff_def',
    name: 'บัพสายป้องกัน (DEF/Block)',
    icon: '🛡️',
    category: 'stat_item',
    kind: 'buff',
    effectSummary: 'เพิ่ม DEF / Block%',
    upgradeNote: 'อัปเกรดลูกศรชี้ขึ้น + ออร่าโล่สีฟ้าเงิน-ทองตอนติดบัพ',
    defaultDuration: 2,
    defaultValue: 0.25,
    aliases: ['buff_block'],
    canvasFx: { kind: 'buff', theme: 'shield' },
  },
  {
    index: 38,
    id: 'buff_spd',
    name: 'บัพสายความเร็ว (SPD/FLEE)',
    icon: '💨',
    category: 'stat_item',
    kind: 'buff',
    effectSummary: 'เพิ่ม SPD / FLEE',
    upgradeNote: 'อัปเกรดเส้นลมความเร็วสีเขียวมินต์-ฟ้าพุ่งขึ้นตอนติดบัพ',
    defaultDuration: 2,
    defaultValue: 0.2,
    aliases: ['buff_flee'],
    canvasFx: { kind: 'buff', theme: 'buff' },
  },
  {
    index: 39,
    id: 'debuff_def',
    name: 'ดีบัพเกราะแตก (DEF Down)',
    icon: '🔻',
    category: 'stat_item',
    kind: 'debuff',
    effectSummary: 'ลด DEF เป้าหมาย',
    upgradeNote: 'อัปเกรดลูกศรชี้ลงสีม่วง-แดง + สัญลักษณ์เกราะร้าวตอนติดดีบัพ',
    defaultDuration: 2,
    defaultValue: -0.25,
    canvasFx: { kind: 'debuff', statusType: 'debuff_def' },
  },
  {
    index: 40,
    id: 'debuff_atk',
    name: 'ดีบัพค่าสถานะทั่วไป (ATK/SPD/CRI/HIT)',
    icon: '⬇️',
    category: 'stat_item',
    kind: 'debuff',
    effectSummary: 'ลด ATK / SPD / CRI% / HIT',
    upgradeNote: 'อัปเกรดลูกศรชี้ลงสีม่วงหม่น-เทา + คลื่นกดทับลงพื้นตอนติดดีบัพ',
    defaultDuration: 2,
    defaultValue: -0.2,
    aliases: ['debuff_spd', 'debuff_cri', 'debuff_hit'],
    canvasFx: { kind: 'debuff', statusType: 'debuff' },
  },
  {
    index: 41,
    id: 'item_buff_fury',
    name: 'บัพไอเท็ม: โกรธเกรี้ยว',
    icon: '🔥',
    category: 'stat_item',
    kind: 'item',
    effectSummary: 'บัพพลังโจมตีจากไอเท็มถือต่อสู้',
    upgradeNote: 'แยกโทนประกายไฟสีแดง-ทองสไตล์ 2D Cel-Shaded',
    defaultDuration: 3,
    canvasFx: { kind: 'buff', theme: 'item' },
  },
  {
    index: 42,
    id: 'item_buff_ironbark',
    name: 'บัพไอเท็ม: เปลือกไม้เหล็ก',
    icon: '🪵',
    category: 'stat_item',
    kind: 'item',
    effectSummary: 'บัพป้องกันจากไอเท็มถือต่อสู้',
    upgradeNote: 'แยกโทนประกายเกราะสีน้ำตาลทอง-เขียวสไตล์ 2D Cel-Shaded',
    defaultDuration: 3,
    canvasFx: { kind: 'buff', theme: 'item' },
  },
  {
    index: 43,
    id: 'item_buff_zephyr',
    name: 'บัพไอเท็ม: สายลมวายุ',
    icon: '🍃',
    category: 'stat_item',
    kind: 'item',
    effectSummary: 'บัพความเร็ว/หลบหลีกจากไอเท็มถือต่อสู้',
    upgradeNote: 'แยกโทนประกายสายลมสีฟ้า-มินต์สไตล์ 2D Cel-Shaded',
    defaultDuration: 3,
    canvasFx: { kind: 'buff', theme: 'item' },
  },
  {
    index: 44,
    id: 'item_buff_purity',
    name: 'บัพไอเท็ม: พิสุทธิ์',
    icon: '✨',
    category: 'stat_item',
    kind: 'item',
    effectSummary: 'บัพต้านทาน/บริสุทธิ์จากไอเท็มถือต่อสู้',
    upgradeNote: 'แยกโทนประกายแสงขาวมุก-ทองสไตล์ 2D Cel-Shaded',
    defaultDuration: 3,
    canvasFx: { kind: 'buff', theme: 'cleanse' },
  },
];

interface StatusVfxTesterState {
  categoryFilter: 'ALL' | StatusCategoryKey;
  searchQuery: string;
  selectedId: string;
  persistentEnabled: boolean;
  multiStackMode: boolean;
  stackedIds: string[];
  stackCount: number;
  previewHeroId: string;
  stageZoom: 1 | 1.5 | 2;
  stageBg: 'dark' | 'light';
  enableSfx: boolean;
  autoPulse: boolean;
}

const DEFAULT_HERO_CANDIDATES = [
  'phoenix',
  'nine_tailed_fox',
  'behemoth',
  'buffalo',
  'cat',
  'leviathan',
  'thunderbird',
  'polar_bear',
  'cobra',
  'basilisk',
];

function getInitialHeroId(): string {
  for (const id of DEFAULT_HERO_CANDIDATES) {
    if (ALL_HEROES.some((h) => h.id === id)) return id;
  }
  return ALL_HEROES[0]?.id || 'cat';
}

const state: StatusVfxTesterState = {
  categoryFilter: 'ALL',
  searchQuery: '',
  selectedId: 'freeze',
  persistentEnabled: true,
  multiStackMode: false,
  stackedIds: ['freeze'],
  stackCount: 2,
  previewHeroId: getInitialHeroId(),
  stageZoom: 1.5,
  stageBg: 'dark',
  enableSfx: true,
  autoPulse: false,
};

let autoPulseTimerId: number | null = null;

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getSelectedEntry(): StatusVfxEntry {
  return STATUS_VFX_CATALOG.find((s) => s.id === state.selectedId) || STATUS_VFX_CATALOG[0];
}

function getPreviewHero(): RawHeroItem {
  return ALL_HEROES.find((h) => h.id === state.previewHeroId) || ALL_HEROES[0] || {
    id: 'cat',
    name: 'แมว',
    rarity: 'B',
    element: 'neutral',
  };
}

function getFilteredStatuses(): StatusVfxEntry[] {
  const q = state.searchQuery.trim().toLowerCase();
  return STATUS_VFX_CATALOG.filter((entry) => {
    if (state.categoryFilter !== 'ALL' && entry.category !== state.categoryFilter) return false;
    if (q) {
      const hay = `${entry.name} ${entry.id} ${(entry.aliases || []).join(' ')} ${entry.effectSummary} ${entry.upgradeNote}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function buildEffectForEntry(entry: StatusVfxEntry): ActiveEffect {
  const stacks = entry.maxStacks ? Math.max(1, Math.min(entry.maxStacks, state.stackCount)) : undefined;
  return {
    type: entry.id,
    duration: entry.defaultDuration,
    value: entry.defaultValue,
    stacks,
  };
}

function getActivePreviewEffects(): ActiveEffect[] {
  if (!state.persistentEnabled) return [];
  if (state.multiStackMode) {
    const ids = state.stackedIds.length > 0 ? state.stackedIds : [state.selectedId];
    return ids
      .map((id) => STATUS_VFX_CATALOG.find((s) => s.id === id))
      .filter((s): s is StatusVfxEntry => Boolean(s))
      .map((entry) => buildEffectForEntry(entry));
  }
  return [buildEffectForEntry(getSelectedEntry())];
}

function stopAutoPulse(): void {
  if (autoPulseTimerId !== null && typeof window !== 'undefined') {
    window.clearInterval(autoPulseTimerId);
  }
  autoPulseTimerId = null;
}

export function cleanupAdminStatusVfxTester(): void {
  stopAutoPulse();
  arenaCanvas.stop();
}

function playStatusTriggerVfx(container: HTMLElement, entry: StatusVfxEntry): void {
  const stage = container.querySelector<HTMLElement>('#admin-status-vfx-stage');
  const unitBox = container.querySelector<HTMLElement>('#status-vfx-preview-unit');
  if (!stage || !unitBox) return;

  arenaCanvas.init(stage);

  // 1) One-shot CSS/DOM Overlay FX (เหมือนในสนามรบจริง)
  triggerStatusCCOverlay(unitBox, entry.id, 950);

  // 2) Canvas Particles (Buff / Debuff)
  if (entry.canvasFx) {
    if (entry.canvasFx.kind === 'buff') {
      arenaCanvas.spawnBuffParticles(unitBox, entry.canvasFx.theme);
    } else {
      arenaCanvas.spawnDebuffParticles(unitBox, entry.canvasFx.statusType);
    }
  }

  // 3) Floating status callout (เหมือนป๊อปอัปตอนติดสถานะ)
  const isPositive = entry.kind === 'buff' || entry.kind === 'shield' || entry.kind === 'item';
  const floatLayer = unitBox.querySelector<HTMLElement>('.floating-layer');
  if (floatLayer) {
    const tag = document.createElement('div');
    tag.textContent = `${entry.icon} ${entry.name}`;
    tag.style.cssText = [
      'position:absolute',
      'left:50%',
      'top:14%',
      'transform:translate(-50%, 0)',
      'white-space:nowrap',
      'font-size:0.78rem',
      'font-weight:800',
      'padding:2px 8px',
      'border-radius:999px',
      `background:${isPositive ? 'rgba(16,185,129,0.92)' : 'rgba(225,29,72,0.92)'}`,
      'color:#fff',
      'box-shadow:0 2px 10px rgba(0,0,0,0.45)',
      'pointer-events:none',
      'transition:transform 0.85s ease-out, opacity 0.85s ease-out',
      'opacity:1',
    ].join(';');
    floatLayer.appendChild(tag);
    window.requestAnimationFrame(() => {
      tag.style.transform = 'translate(-50%, -26px)';
      tag.style.opacity = '0';
    });
    window.setTimeout(() => tag.remove(), 900);
  }

  // 4) Optional SFX
  if (state.enableSfx) {
    if (entry.kind === 'shield' || entry.kind === 'buff' || entry.kind === 'item') {
      audioManager.playSfx('sfx_buff', { volumeScale: 0.72 });
    } else {
      audioManager.playSfx('sfx_debuff', { volumeScale: 0.72 });
    }
  }
}

export function renderAdminStatusVfxTesterPanelHtml(): string {
  const filtered = getFilteredStatuses();
  const selected = getSelectedEntry();
  const hero = getPreviewHero();
  const activeEffects = getActivePreviewEffects();
  const statusVisuals = resolvePersistentStatusVisuals(activeEffects, false);
  const selectedEffect = buildEffectForEntry(selected);
  const selectedVisuals = resolvePersistentStatusVisuals([selectedEffect], false);
  const triggerFxClass = getCombatFxClassForStatus(selected.id);
  const badgeInfo = formatStatusEffectBadge(selectedEffect);
  const hasEnrage = activeEffects.some((e) => e.type === 'campaign_enrage');

  const spriteSet = getPetSpriteSet(hero.id);
  const avatarEmoji = getFighterAvatarEmoji(hero.id, hero.element);

  const stageBgStyle =
    state.stageBg === 'dark'
      ? 'background:radial-gradient(ellipse at 50% 35%, #1e293b 0%, #0f172a 68%, #020617 100%);border:2px solid rgba(56,189,248,0.38);'
      : 'background:radial-gradient(ellipse at 50% 35%, #fef9c3 0%, #e0f2fe 58%, #cbd5e1 100%);border:2px solid rgba(14,165,233,0.45);';

  const floorStyle =
    state.stageBg === 'dark'
      ? 'background:linear-gradient(180deg, rgba(30,41,59,0.22) 0%, rgba(15,23,42,0.88) 100%);border-top:1px solid rgba(148,163,184,0.18);'
      : 'background:linear-gradient(180deg, rgba(186,230,253,0.35) 0%, rgba(148,163,184,0.45) 100%);border-top:1px solid rgba(100,116,139,0.28);';

  const heroOptionsHtml = ALL_HEROES
    .slice()
    .sort((a, b) => {
      const aPref = DEFAULT_HERO_CANDIDATES.indexOf(a.id);
      const bPref = DEFAULT_HERO_CANDIDATES.indexOf(b.id);
      if (aPref !== -1 || bPref !== -1) {
        return (aPref === -1 ? 999 : aPref) - (bPref === -1 ? 999 : bPref);
      }
      return a.name.localeCompare(b.name, 'th');
    })
    .map(
      (h) =>
        `<option value="${h.id}"${h.id === hero.id ? ' selected' : ''}>${escapeHtml(h.name)} (${h.id}) [${h.rarity}]</option>`
    )
    .join('');

  const listHtml =
    filtered.length === 0
      ? `<div style="padding:22px;text-align:center;color:#94a3b8;font-size:0.84rem;">ไม่พบสถานะตามคำค้นหาหรือหมวดหมู่ที่เลือก</div>`
      : filtered
          .map((entry) => {
            const isSel = entry.id === selected.id;
            const isStacked = state.multiStackMode && state.stackedIds.includes(entry.id);
            const cat = CATEGORY_META[entry.category];
            const hasTrigger = Boolean(getCombatFxClassForStatus(entry.id));
            const loopRes = resolvePersistentStatusVisuals([buildEffectForEntry(entry)], false);
            const hasLoop = loopRes.overlayKeys.length > 0 || entry.id === 'spirit_orb';
            return `
              <button
                type="button"
                class="status-vfx-pick-btn${isSel ? ' is-selected' : ''}"
                data-status-vfx-id="${entry.id}"
                style="display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 9px;border-radius:10px;border:1px solid ${
                  isSel ? '#f59e0b' : isStacked ? '#38bdf8' : 'rgba(148,163,184,0.2)'
                };background:${
                  isSel
                    ? 'rgba(245,158,11,0.18)'
                    : isStacked
                    ? 'rgba(56,189,248,0.14)'
                    : 'rgba(15,23,42,0.58)'
                };color:#f8fafc;cursor:pointer;"
              >
                <span style="font-size:1.15rem;width:24px;text-align:center;flex-shrink:0;">${entry.icon}</span>
                <div style="min-width:0;flex:1;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                    <strong style="font-size:0.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">#${entry.index} ${escapeHtml(entry.name)}</strong>
                    <span style="font-size:0.62rem;font-weight:800;padding:1px 6px;border-radius:999px;background:${cat.color};color:#0f172a;flex-shrink:0;">${cat.shortLabel}</span>
                  </div>
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:2px;font-size:0.68rem;color:#94a3b8;">
                    <code style="color:#cbd5e1;">${entry.id}</code>
                    <span style="flex-shrink:0;" title="T = Trigger FX, L = Persistent Loop FX">
                      ${hasTrigger ? '🟢T' : '⚪T'} ${hasLoop ? '🔵L' : '⚪L'}${isStacked ? ' ✓' : ''}
                    </span>
                  </div>
                </div>
              </button>
            `;
          })
          .join('');

  const activeTagsHtml =
    activeEffects.length === 0
      ? `<span style="color:#94a3b8;font-size:0.74rem;">(ปิด Persistent Loop อยู่ — กดปุ่ม "เล่น Trigger FX" หรือเปิด Loop ด้านบน)</span>`
      : activeEffects
          .map((ef) => {
            const meta = STATUS_VFX_CATALOG.find((s) => s.id === ef.type);
            return `
              <span style="display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.32);color:#f8fafc;font-size:0.72rem;font-weight:700;">
                ${meta?.icon || '✨'} ${escapeHtml(meta?.name || ef.type)}${ef.stacks ? ` ×${ef.stacks}` : ''}
                ${
                  state.multiStackMode
                    ? `<button type="button" data-remove-stack-id="${ef.type}" style="border:none;background:transparent;color:#f87171;cursor:pointer;font-weight:800;padding:0 2px;">×</button>`
                    : ''
                }
              </span>
            `;
          })
          .join('');

  return `
    <div class="admin-status-vfx-wrap" style="display:grid;grid-template-columns:minmax(275px,340px) 1fr;gap:16px;align-items:start;">
      <!-- ซ้าย: ค้นหา กรองหมวด และรายชื่อสถานะทั้ง 44 รายการ -->
      <section class="admin-panel-card" style="display:flex;flex-direction:column;gap:10px;">
        <div class="admin-panel-header" style="margin-bottom:0;display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <h3>🧪 สถานะ บัพ &amp; ดีบัพ (${filtered.length}/${STATUS_VFX_CATALOG.length})</h3>
          <span style="font-size:0.68rem;color:#94a3b8;">🟢T=Trigger 🔵L=Loop</span>
        </div>

        <input
          type="search"
          id="status-vfx-search"
          placeholder="🔍 ค้นหาชื่อสถานะ / id / ผลกระทบ..."
          value="${escapeHtml(state.searchQuery)}"
          style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:#0f172a;color:#f8fafc;font-size:0.82rem;"
        />

        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          <button
            type="button"
            class="btn btn-xs ${state.categoryFilter === 'ALL' ? 'btn-primary' : 'btn-outline-secondary'}"
            data-status-cat="ALL"
          >ทั้งหมด (${STATUS_VFX_CATALOG.length})</button>
          ${(Object.keys(CATEGORY_META) as StatusCategoryKey[])
            .map((catKey) => {
              const count = STATUS_VFX_CATALOG.filter((s) => s.category === catKey).length;
              return `
                <button
                  type="button"
                  class="btn btn-xs ${state.categoryFilter === catKey ? 'btn-primary' : 'btn-outline-secondary'}"
                  data-status-cat="${catKey}"
                >${CATEGORY_META[catKey].shortLabel} (${count})</button>
              `;
            })
            .join('')}
        </div>

        <div
          id="status-vfx-list"
          style="display:flex;flex-direction:column;gap:6px;max-height:560px;overflow-y:auto;padding-right:4px;"
        >
          ${listHtml}
        </div>
      </section>

      <!-- ขวา: เวทีจำลองสนามรบจริง + ปุ่มควบคุม + ข้อมูลเทคนิค -->
      <section class="admin-panel-card" style="display:flex;flex-direction:column;gap:12px;">
        <!-- แถบหัวข้อสถานะที่เลือก & ปุ่มเล่น Trigger -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span style="font-size:1.35rem;">${selected.icon}</span>
              <h3 style="margin:0;font-size:1.05rem;">#${selected.index} ${escapeHtml(selected.name)}</h3>
              <code style="padding:2px 7px;border-radius:6px;background:rgba(15,23,42,0.8);border:1px solid rgba(148,163,184,0.28);color:#fde68a;font-size:0.76rem;">${selected.id}</code>
              <span style="font-size:0.7rem;font-weight:800;padding:2px 8px;border-radius:999px;background:${CATEGORY_META[selected.category].color};color:#0f172a;">
                ${CATEGORY_META[selected.category].label}
              </span>
            </div>
            <div style="font-size:0.78rem;color:#cbd5e1;margin-top:3px;">${escapeHtml(selected.effectSummary)}</div>
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm btn-gold" id="btn-status-play-trigger" style="font-weight:800;">
              ▶️ เล่น Trigger FX + Canvas
            </button>
            <button type="button" class="btn btn-sm ${state.autoPulse ? 'btn-primary' : 'btn-outline-secondary'}" id="btn-status-auto-pulse">
              ${state.autoPulse ? '⏹️ หยุดเล่นซ้ำอัตโนมัติ' : '🔁 เล่น Trigger ซ้ำทุก 1.6 วิ'}
            </button>
          </div>
        </div>

        <!-- แถบควบคุมตัวเลือกการทดสอบ -->
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:9px 11px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.2);font-size:0.78rem;">
          <button
            type="button"
            class="btn btn-xs ${state.persistentEnabled ? 'btn-primary' : 'btn-outline-secondary'}"
            id="btn-status-toggle-loop"
          >
            ${state.persistentEnabled ? '🔵 Persistent Loop: เปิด' : '⚪ Persistent Loop: ปิด'}
          </button>

          <button
            type="button"
            class="btn btn-xs ${state.multiStackMode ? 'btn-primary' : 'btn-outline-secondary'}"
            id="btn-status-toggle-multi"
            title="เปิดเพื่อทดลองซ้อนหลายสถานะพร้อมกันบนหุ่นเดียว"
          >
            ${state.multiStackMode ? '📚 ซ้อนหลายสถานะ: เปิด' : '🎯 ทีละสถานะ'}
          </button>

          ${
            state.multiStackMode
              ? `<button type="button" class="btn btn-xs btn-outline-danger" id="btn-status-clear-stacks">🧹 ล้างที่ซ้อน</button>`
              : ''
          }

          ${
            selected.maxStacks
              ? `
                <div style="display:inline-flex;align-items:center;gap:4px;">
                  <span style="color:#94a3b8;">Stack:</span>
                  ${Array.from({ length: selected.maxStacks }, (_, idx) => idx + 1)
                    .map(
                      (n) => `
                        <button
                          type="button"
                          class="btn btn-xs ${state.stackCount === n ? 'btn-primary' : 'btn-outline-secondary'}"
                          data-status-stack="${n}"
                        >×${n}</button>
                      `
                    )
                    .join('')}
                </div>
              `
              : ''
          }

          <div style="display:inline-flex;align-items:center;gap:4px;">
            <span style="color:#94a3b8;">ซูม:</span>
            ${([1, 1.5, 2] as const)
              .map(
                (z) => `
                  <button
                    type="button"
                    class="btn btn-xs ${state.stageZoom === z ? 'btn-primary' : 'btn-outline-secondary'}"
                    data-status-zoom="${z}"
                  >${z}x</button>
                `
              )
              .join('')}
          </div>

          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-status-toggle-bg">
            ${state.stageBg === 'dark' ? '🌙 ฉากมืด' : '☀️ ฉากสว่าง'}
          </button>

          <button type="button" class="btn btn-xs ${state.enableSfx ? 'btn-primary' : 'btn-outline-secondary'}" id="btn-status-toggle-sfx">
            ${state.enableSfx ? '🔊 เสียงเปิด' : '🔇 ปิดเสียง'}
          </button>

          <label style="display:inline-flex;align-items:center;gap:5px;margin-left:auto;color:#cbd5e1;">
            <span>หุ่นทดสอบ:</span>
            <select
              id="status-vfx-hero-select"
              style="padding:3px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:#0f172a;color:#f8fafc;font-size:0.76rem;max-width:210px;"
            >
              ${heroOptionsHtml}
            </select>
          </label>
        </div>

        ${
          selected.preferHeroId && hero.id !== selected.preferHeroId
            ? `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;border-radius:10px;background:rgba(168,85,247,0.16);border:1px solid rgba(192,132,252,0.45);font-size:0.78rem;color:#f3e8ff;">
                <span>💡 สถานะ <strong>${escapeHtml(selected.name)}</strong> มีเอฟเฟกต์ลูกแก้วพิเศษเฉพาะหุ่น <code>${selected.preferHeroId}</code></span>
                <button type="button" class="btn btn-xs btn-primary" data-switch-hero-id="${selected.preferHeroId}">
                  🦊 สลับเป็นจิ้งจอกเก้าหางทันที
                </button>
              </div>
            `
            : ''
        }

        <!-- เวทีจำลองสนามรบจริง (ใช้ DOM/CSS Class จริงของ battle_view.ts 100%) -->
        <div
          id="admin-status-vfx-stage"
          class="arena-stage"
          style="position:relative;width:100%;height:370px;border-radius:16px;overflow:hidden;${stageBgStyle}display:flex;flex-direction:column;align-items:center;justify-content:center;box-sizing:border-box;"
        >
          <div style="position:absolute;left:0;right:0;bottom:0;height:38%;${floorStyle}pointer-events:none;"></div>

          <div style="position:relative;z-index:2;transform:scale(${state.stageZoom});transform-origin:center center;transition:transform 0.18s ease;">
            <div
              id="status-vfx-preview-unit"
              class="arena-unit-box side-player${hasEnrage ? ' is-enraged' : ''}"
              data-status-body="${statusVisuals.bodyStatus || ''}"
              style="position:relative;width:146px;min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px 6px;box-sizing:border-box;"
            >
              <div class="damage-pop-layer" style="position:absolute;inset:0;pointer-events:none;z-index:40;"></div>
              <div class="floating-layer" style="position:absolute;inset:0;pointer-events:none;z-index:41;"></div>

              <!-- Overhead Status Badges (เหมือนบนหัวตัวละครในสนามรบจริง) -->
              <div class="unit-overhead-effects" style="margin-bottom:4px;min-height:20px;display:flex;gap:3px;justify-content:center;flex-wrap:wrap;">
                ${renderOverheadEffectsHtml(activeEffects)}
              </div>

              <!-- Sprite Frame จริง (จุดยึดของ .unit-status-loop-host และ .unit-fx-overlay) -->
              <div
                class="unit-sprite-frame ${spriteSet ? 'has-pet-sprite' : ''}"
                style="position:relative;width:104px;height:104px;display:flex;align-items:center;justify-content:center;border:none;background:transparent;"
              >
                ${
                  spriteSet?.idle
                    ? `<img src="${spriteSet.idle}" alt="${escapeHtml(hero.name)}" class="unit-sprite-img pose-idle" style="width:96px;height:96px;object-fit:contain;image-rendering:pixelated;" />`
                    : `<span class="unit-sprite-emoji" style="font-size:3.2rem;line-height:1;">${avatarEmoji}</span>`
                }
                <div class="unit-status-loop-host" data-status-sig="${statusVisuals.signature}">${renderPersistentStatusLayerHtml(activeEffects, false)}</div>
                <div class="fox-spirit-orbs-host">${renderFoxSpiritOrbsHtml(hero.id, activeEffects, false)}</div>
              </div>

              <div style="margin-top:4px;font-size:0.72rem;font-weight:700;color:${state.stageBg === 'dark' ? '#e0f2fe' : '#0f172a'};text-shadow:${state.stageBg === 'dark' ? '0 1px 3px #000' : '0 1px 2px rgba(255,255,255,0.8)'};">
                ${escapeHtml(hero.name)}
              </div>
            </div>
          </div>

          <!-- แถบสถานะที่กำลังทำงานอยู่ด้านล่างเวที -->
          <div style="position:absolute;left:12px;right:12px;bottom:10px;z-index:5;display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;">
            ${activeTagsHtml}
          </div>
        </div>

        <!-- ตัวอย่าง Status Badge จริงจาก battle_view.ts -->
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:9px 12px;border-radius:10px;background:rgba(15,23,42,0.5);border:1px solid rgba(148,163,184,0.18);font-size:0.78rem;">
          <span style="color:#94a3b8;font-weight:700;">Badge ในสนามรบ:</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            ${renderStatusEffectsListHtml(activeEffects.length > 0 ? activeEffects : [selectedEffect])}
          </div>
          <span style="margin-left:auto;color:#94a3b8;font-size:0.72rem;">Tooltip: ${escapeHtml(badgeInfo.description)}</span>
        </div>

        <!-- กล่องข้อมูลเทคนิค VFX สำหรับนักพัฒนา -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;padding:12px 14px;border-radius:12px;background:rgba(15,23,42,0.6);border:1px solid rgba(148,163,184,0.22);font-size:0.8rem;">
          <div>
            <div style="color:#94a3b8;font-size:0.72rem;">Trigger FX (One-shot ตอนติด)</div>
            <div style="margin-top:3px;color:${triggerFxClass ? '#86efac' : '#fca5a5'};font-weight:700;">
              ${triggerFxClass ? `<code>.${triggerFxClass}</code>` : '❌ ยังไม่มี Trigger FX ใน getCombatFxClassForStatus'}
            </div>
            ${
              selected.aliases && selected.aliases.length > 0
                ? `<div style="margin-top:4px;font-size:0.7rem;color:#94a3b8;">Aliases: ${selected.aliases.map((a) => `<code>${a}</code>`).join(', ')}</div>`
                : ''
            }
          </div>

          <div>
            <div style="color:#94a3b8;font-size:0.72rem;">Persistent Loop FX &amp; Body Filter</div>
            <div style="margin-top:3px;color:${selectedVisuals.overlayKeys.length > 0 ? '#93c5fd' : '#fcd34d'};">
              Loop Keys: ${
                selectedVisuals.overlayKeys.length > 0
                  ? selectedVisuals.overlayKeys.map((k) => `<code>${k}</code>`).join(', ')
                  : selected.id === 'spirit_orb'
                  ? '<code>fox-spirit-orbs</code> (เฉพาะจิ้งจอกเก้าหาง)'
                  : '<em>ไม่มี Persistent Loop (แสดงเฉพาะตอนติด)</em>'
              }
            </div>
            <div style="margin-top:3px;font-size:0.72rem;color:#cbd5e1;">
              Body Filter: <code>${selectedVisuals.bodyStatus || 'none'}</code> • Canvas: <code>${
                selected.canvasFx
                  ? selected.canvasFx.kind === 'buff'
                    ? `spawnBuffParticles('${selected.canvasFx.theme}')`
                    : `spawnDebuffParticles('${selected.canvasFx.statusType}')`
                  : 'none'
              }</code>
            </div>
          </div>

          <div>
            <div style="color:#94a3b8;font-size:0.72rem;">แผนอัปเกรด (จาก status_vfx_checklist.md)</div>
            <div style="margin-top:3px;color:#fde68a;line-height:1.45;">
              ${escapeHtml(selected.upgradeNote)}
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

export function bindAdminStatusVfxTesterEvents(
  container: HTMLElement,
  onStateChange: () => void
): void {
  const stage = container.querySelector<HTMLElement>('#admin-status-vfx-stage');
  if (stage) {
    arenaCanvas.init(stage);
  }

  // จัดการ auto-pulse interval ให้ซิงค์กับ DOM ปัจจุบัน
  stopAutoPulse();
  if (state.autoPulse) {
    autoPulseTimerId = window.setInterval(() => {
      if (!document.body.contains(container)) {
        stopAutoPulse();
        return;
      }
      playStatusTriggerVfx(container, getSelectedEntry());
    }, 1600);
  }

  // ค้นหา
  const searchInput = container.querySelector<HTMLInputElement>('#status-vfx-search');
  searchInput?.addEventListener('input', () => {
    state.searchQuery = searchInput.value;
    const pos = searchInput.selectionStart ?? searchInput.value.length;
    onStateChange();
    window.setTimeout(() => {
      const next = document.querySelector<HTMLInputElement>('#status-vfx-search');
      if (next) {
        next.focus();
        try {
          next.setSelectionRange(pos, pos);
        } catch {
          // ignore
        }
      }
    }, 0);
  });

  // กรองหมวดหมู่
  container.querySelectorAll<HTMLButtonElement>('[data-status-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.statusCat as 'ALL' | StatusCategoryKey | undefined;
      if (!cat) return;
      state.categoryFilter = cat;
      audioManager.playSfx('sfx_ui_click');
      onStateChange();
    });
  });

  // เลือกสถานะจากรายการ (เลือกแล้วเล่น Trigger FX ทันทีเพื่อให้เห็นภาพครบทั้ง Trigger + Loop)
  container.querySelectorAll<HTMLButtonElement>('[data-status-vfx-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.statusVfxId;
      if (!id) return;
      state.selectedId = id;
      if (state.multiStackMode) {
        if (state.stackedIds.includes(id)) {
          state.stackedIds = state.stackedIds.filter((x) => x !== id);
        } else {
          state.stackedIds = [...state.stackedIds, id];
        }
      } else {
        state.stackedIds = [id];
      }
      const entry = STATUS_VFX_CATALOG.find((s) => s.id === id);
      if (entry?.id === 'spirit_orb') {
        state.stackCount = 4;
      } else if (entry?.maxStacks && state.stackCount > entry.maxStacks) {
        state.stackCount = entry.maxStacks;
      }
      onStateChange();
      // เล่น Trigger FX หลัง re-render ทันที
      window.setTimeout(() => {
        const currentEntry = STATUS_VFX_CATALOG.find((s) => s.id === id);
        const currentRoot = document.querySelector<HTMLElement>('#admin-console-body');
        if (currentEntry && currentRoot) {
          playStatusTriggerVfx(currentRoot, currentEntry);
        }
      }, 30);
    });
  });

  // ปุ่มเล่น Trigger FX + Canvas
  container.querySelector('#btn-status-play-trigger')?.addEventListener('click', () => {
    playStatusTriggerVfx(container, getSelectedEntry());
  });

  // ปุ่มเล่นซ้ำอัตโนมัติ
  container.querySelector('#btn-status-auto-pulse')?.addEventListener('click', () => {
    state.autoPulse = !state.autoPulse;
    audioManager.playSfx('sfx_ui_click');
    onStateChange();
    if (state.autoPulse) {
      window.setTimeout(() => {
        const currentRoot = document.querySelector<HTMLElement>('#admin-console-body');
        if (currentRoot) playStatusTriggerVfx(currentRoot, getSelectedEntry());
      }, 30);
    }
  });

  // เปิด/ปิด Persistent Loop
  container.querySelector('#btn-status-toggle-loop')?.addEventListener('click', () => {
    state.persistentEnabled = !state.persistentEnabled;
    audioManager.playSfx('sfx_ui_click');
    onStateChange();
  });

  // เปิด/ปิดโหมดซ้อนหลายสถานะ
  container.querySelector('#btn-status-toggle-multi')?.addEventListener('click', () => {
    state.multiStackMode = !state.multiStackMode;
    if (state.multiStackMode && !state.stackedIds.includes(state.selectedId)) {
      state.stackedIds = [state.selectedId];
    }
    audioManager.playSfx('sfx_ui_click');
    onStateChange();
  });

  // ล้างสถานะที่ซ้อนอยู่ทั้งหมด
  container.querySelector('#btn-status-clear-stacks')?.addEventListener('click', () => {
    state.stackedIds = [];
    audioManager.playSfx('sfx_ui_click');
    onStateChange();
  });

  // ลบทีละสถานะในโหมดซ้อน
  container.querySelectorAll<HTMLButtonElement>('[data-remove-stack-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.removeStackId;
      if (!id) return;
      state.stackedIds = state.stackedIds.filter((x) => x !== id);
      onStateChange();
    });
  });

  // เปลี่ยนจำนวน Stack (×1..×4)
  container.querySelectorAll<HTMLButtonElement>('[data-status-stack]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const n = Number(btn.dataset.statusStack);
      if (!Number.isFinite(n) || n < 1) return;
      state.stackCount = n;
      audioManager.playSfx('sfx_ui_click');
      onStateChange();
    });
  });

  // ซูมเวที (1x / 1.5x / 2x)
  container.querySelectorAll<HTMLButtonElement>('[data-status-zoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const z = Number(btn.dataset.statusZoom);
      if (z === 1 || z === 1.5 || z === 2) {
        state.stageZoom = z;
        audioManager.playSfx('sfx_ui_click');
        onStateChange();
      }
    });
  });

  // สลับพื้นหลังมืด/สว่าง
  container.querySelector('#btn-status-toggle-bg')?.addEventListener('click', () => {
    state.stageBg = state.stageBg === 'dark' ? 'light' : 'dark';
    audioManager.playSfx('sfx_ui_click');
    onStateChange();
  });

  // เปิด/ปิดเสียง
  container.querySelector('#btn-status-toggle-sfx')?.addEventListener('click', () => {
    state.enableSfx = !state.enableSfx;
    onStateChange();
  });

  // เปลี่ยนหุ่นทดสอบ
  const heroSelect = container.querySelector<HTMLSelectElement>('#status-vfx-hero-select');
  heroSelect?.addEventListener('change', () => {
    if (heroSelect.value) {
      state.previewHeroId = heroSelect.value;
      onStateChange();
    }
  });

  // ปุ่มสลับหุ่นแนะนำ (เช่น จิ้งจอกเก้าหางสำหรับ spirit_orb)
  container.querySelectorAll<HTMLButtonElement>('[data-switch-hero-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetHero = btn.dataset.switchHeroId;
      if (!targetHero) return;
      state.previewHeroId = targetHero;
      audioManager.playSfx('sfx_ui_click');
      onStateChange();
    });
  });
}
