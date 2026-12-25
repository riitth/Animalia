/**
 * Tutorial & Progressive Onboarding Manager (Phase 1: Core Engine + 6 First Steps)
 *
 * รองรับ:
 * 1. Interactive Spotlight Tours สำหรับ 6 ก้าวแรก (town, campaign, incubator, heroes, skill_board, workshop)
 * 2. แถบภารกิจนำทางมือใหม่ 6 ขั้นพร้อมรางวัลจูงใจ (Beginner Roadmap Checklist)
 * 3. บันทึกสถานะใน saveManager.getData().tutorialFlags (ซิงก์คลาวด์ได้อัตโนมัติ)
 */

import { saveManager } from './save_manager';
import { questManager } from './quest_manager';
import { dungeonManager } from './dungeon_manager';
import { expeditionManager } from './expedition_manager';
import { pvpManager } from './pvp_manager';
import { wandManager } from './wand_manager';
import { towerManager } from './tower_manager';
import { bossRushManager } from './boss_rush_manager';
import { researchManager } from './research_manager';
import type { NavTab } from '../ui/header';

export type SpotlightTourId =
  | 'town'
  | 'campaign'
  | 'incubator'
  | 'heroes'
  | 'skill_board'
  | 'workshop_craft'
  | 'workshop_enhance'
  | 'workshop_enchant'
  | 'workshop_salvage'
  | 'workshop_wand'
  | 'dungeon'
  | 'tower'
  | 'boss_rush'
  | 'pvp'
  | 'quests'
  | 'shop'
  | 'inventory'
  | 'codex'
  | 'elements'
  | 'expedition'
  | 'research';

export interface SpotlightStepDef {
  id: string;
  /** CSS selectors เรียงตามลำดับความสำคัญ — หากไม่พบจะแสดงเป็นกล่อง Mascot กลางจออย่างนุ่มนวล */
  selectors: string[];
  title: string;
  body: string;
  tip?: string;
}

export interface SpotlightTourDef {
  id: SpotlightTourId;
  name: string;
  icon: string;
  steps: SpotlightStepDef[];
}

export interface BeginnerGuideStepDef {
  id: string;
  order: number;
  icon: string;
  title: string;
  subtitle: string;
  targetTab: NavTab;
  tourId: SpotlightTourId;
  rewardLabel: string;
  rewards: {
    gold?: number;
    crystals?: number;
    food?: number;
    warmth?: number;
    normalEggs?: number;
  };
  isCompleted: () => boolean;
}

export const PHASE1_SPOTLIGHT_TOURS: Record<SpotlightTourId, SpotlightTourDef> = {
  town: {
    id: 'town',
    name: 'บทสอนเมืองหลัก (Sanctuary Hub)',
    icon: '🏡',
    steps: [
      {
        id: 'town_welcome',
        selectors: ['.town-hub-map-wrap', '.town-hub-map-img'],
        title: 'ยินดีต้อนรับสู่อาณาจักร Animalia!',
        body: 'นี่คือ “เมืองหลัก Sanctuary” ศูนย์รวมอาคารสำคัญทั้งหมด คุณสามารถแตะที่อาคารบนแผนที่ หรือเลือกจากแถบเมนูด้านข้างได้ตลอดเวลา',
        tip: 'เริ่มก้าวแรกด้วยการกดเข้าไปที่โหมด “🗺️ ผจญภัย” เพื่อปะทะกองทัพ Void ด่าน 1-1!',
      },
      {
        id: 'town_adventure',
        selectors: ['[data-town-target="campaign"]', '.nav-tab-btn[data-tab="campaign"]', '#btn-mobile-bottom-adventure'],
        title: 'ปุ่มเข้าสู่โหมดผจญภัยเนื้อเรื่อง',
        body: 'กดที่นี่เพื่อออกลุยด่านเนื้อเรื่อง 10 บท (100 ด่าน) การผ่านด่านครั้งแรกจะแจกเหรียญทอง คริสตัล และไข่สุ่มฟรีมากมาย!',
      },
      {
        id: 'town_resources',
        selectors: ['.currencies-cluster'],
        title: 'แถบทรัพยากรและปุ่มย้อนกลับ',
        body: 'ด้านบนแสดงเหรียญทอง 🪙 และคริสตัล 💎 ของคุณ และเมื่อคุณกดวาร์ปไปหน้าอื่นจะมีปุ่ม “← กลับ” โผล่ที่มุมซ้ายบนให้ย้อนกลับได้ในคลิกเดียว',
      },
    ],
  },
  campaign: {
    id: 'campaign',
    name: 'บทสอนด่านผจญภัย & การจัดทัพ',
    icon: '🗺️',
    steps: [
      {
        id: 'camp_stage',
        selectors: ['.wmf-quick-btn', '.stage-action-btn', '[data-stage-id="stage_1_1"]'],
        title: 'เลือกด่านเพื่อดูข้อมูลและจัดทัพก่อนสู้',
        body: 'กดที่ปุ่ม “⚔️ ท้าทาย” หรือโหนดด่านบนแผนที่เพื่อเปิดหน้าต่างสรุปข้อมูลด่าน เช็กธาตุศัตรู และจัดทีมของคุณก่อนเริ่มต่อสู้',
        tip: 'ธาตุชนะทางจะตีแรงขึ้น +30%! สามารถกดดูตาราง 12 ธาตุได้ในหน้าต่างก่อนสู้',
      },
      {
        id: 'camp_chests',
        selectors: ['.chapter-star-chests-bar', '.campaign-chapter-tabs', '.campaign-header'],
        title: 'สะสมดาวเปิดหีบสมบัติประจำบท',
        body: 'การผ่านแต่ละด่านครบ 3 ดาวจะสะสมแต้มดาวเปิดหีบรางวัลใหญ่ และปลดล็อกปุ่ม “⚡ ล้างด่านด่วน (Sweep)” สำหรับฟาร์มทรัพยากรไวๆ!',
      },
    ],
  },
  incubator: {
    id: 'incubator',
    name: 'บทสอนตู้ฟักไข่สัตว์เลี้ยง',
    icon: '🥚',
    steps: [
      {
        id: 'inc_place',
        selectors: ['.btn-place-egg', '.incubator-slots-grid', '.inc-slot-card'],
        title: 'วางไข่เพื่อฟักสัตว์ฮีโร่ตัวใหม่',
        body: 'กดปุ่มวางไข่ (ไข่ธรรมดา / ไข่ทอง / ไข่ตำนาน) ลงในตู้ฟักที่ว่าง เพื่ออัญเชิญสัตว์เลี้ยงคู่หูใหม่ๆ เข้าสู่ทีมของคุณ!',
      },
      {
        id: 'inc_warmth',
        selectors: ['.currency-pill.warmth', '.incubator-warmth-bar', '.incubator-header'],
        title: 'ใช้พลังอบอุ่น 🔥 เร่งเวลาฟักไข่',
        body: 'พลังอบอุ่นที่ได้จากการผ่านด่านสามารถกดใช้เร่งเวลาฟักไข่ได้ทันที (-10 นาทีต่อ 1 แต้ม) ทำให้รับสัตว์ใหม่มาช่วยสู้ได้เลยไม่ต้องรอนาน!',
      },
    ],
  },
  heroes: {
    id: 'heroes',
    name: 'บทสอนพัฒนาสัตว์เลี้ยง',
    icon: '🐾',
    steps: [
      {
        id: 'hero_lvl',
        selectors: ['.hero-exp-progress-box', '.btn-hero-toggle-idle-train', '.pet-detail-tabs'],
        title: 'เก็บ Pet EXP จากการสู้ & ค่ายฝึก Idle 🏕️',
        body: 'สัตว์เลี้ยงจะได้รับ EXP และเลเวลอัปอัตโนมัติเมื่อลงต่อสู้ในทุกโหมด หรือกด “🏕️ ส่งเข้าฝึก Idle” เพื่อฝากเก็บ EXP แม้ออฟไลน์ (ตัวที่เลเวลตันจะแชร์ EXP ให้เพื่อนอัตโนมัติ)!',
      },
      {
        id: 'hero_skills_equip',
        selectors: ['[data-pet-tab="skills"]', '.btn-auto-equip-skills', '[data-pet-tab="equipment"]'],
        title: 'ติดตั้งสกิล 4 ช่อง & เครื่องประดับ',
        body: 'สลับไปแท็บ “สกิล” เพื่อกดจัดสกิลอัตโนมัติ (Auto-Equip) และแท็บ “อุปกรณ์” เพื่อสวมใส่เครื่องประดับรับโบนัสเซต 2 ชิ้น / 4 ชิ้น',
      },
    ],
  },
  skill_board: {
    id: 'skill_board',
    name: 'บทสอนกระดานสกิล 12 ธาตุ + 6 สายไร้ธาตุ',
    icon: '📜',
    steps: [
      {
        id: 'sb_overview',
        selectors: ['.skill-board-view-container .sb-elem-row', '.skill-board-view-container'],
        title: 'ปลดล็อกและอัปเลเวลสกิลถาวรทั้งบัญชี',
        body: 'สกิลที่ปลดล็อกในกระดานนี้สามารถนำไปใส่ให้สัตว์เลี้ยงได้ทุกตัว! แนะนำเริ่มปลดล็อกแถวธาตุที่ตรงกับตัวหลักของคุณก่อนเพื่อรับโบนัสธาตุตรงกัน +20%',
        tip: 'กฎธาตุ: สัตว์ต่างธาตุใส่สกิลธาตุอื่นได้เฉพาะระดับ S และ M (ระดับ L/AOE เฉพาะเจ้าของธาตุ ส่วน 6 สายไร้ธาตุใส่ได้ทุกระดับ!)',
      },
    ],
  },
  workshop_craft: {
    id: 'workshop_craft',
    name: 'บทสอนหลอมสร้างเครื่องประดับ (Craft)',
    icon: '🔨',
    steps: [
      {
        id: 'ws_craft_tabs',
        selectors: ['.ws-tab-btn[data-tab="craft"]', '.ws-tabs-bar', '.workshop-page-shell'],
        title: 'โรงตีเหล็ก 5 หมวดครบวงจร',
        body: 'แถบด้านบนสลับได้ครบทั้ง 🔨 คราฟต์, ⚒️ ตีบวก, ✨ สลักมนตรา, ♻️ ย่อยสลาย และ 🪄 ไม้กายสิทธิ์ — ในหน้านี้ใช้ใบแปลน + เศษศิลาสร้างเครื่องประดับใหม่!',
      },
      {
        id: 'ws_craft_focus',
        selectors: ['.craft-focus-set-bar', '#btn-do-craft', '.craft-outcomes-section'],
        title: '🎯 เน้นเซตเป้าหมาย (โอกาสออก 60% ฟรี!)',
        body: 'เลือกกดปุ่มชื่อเซตที่ต้องการก่อนกดคราฟต์ เพื่อเพิ่มโอกาสได้ชิ้นส่วนของเซตนั้นเป็น 60% โดยไม่เสียค่าใช้จ่ายเพิ่ม!',
        tip: 'หากใช้คริสตัลเสริมโชค จะมีโอกาสเลื่อนขั้นเกรดไอเทมขึ้น 1 ระดับ (B→A, A→S) ด้วย!',
      },
    ],
  },
  workshop_enhance: {
    id: 'workshop_enhance',
    name: 'บทสอนตีบวกเสริมพลัง (Enhance +1..+12)',
    icon: '⚒️',
    steps: [
      {
        id: 'ws_enh_main',
        selectors: ['#btn-do-enhance', '.ws-tab-btn[data-tab="enhance"]', '.workshop-page-shell'],
        title: 'ตีบวกเพิ่มสเตตัส & ปลดช่องสลักมนตรา',
        body: 'เลือกเครื่องประดับแล้วกดตีบวกด้วยหินเสริมพลัง + ทอง ขั้น +3 / +6 / +9 / +12 จะปลดล็อกช่องสลักมนตราเพิ่มทีละช่อง!',
        tip: 'ขั้น +3, +6 และ +9 เป็นจุดปลอดภัย (Safe Checkpoint) ตีพลาดไม่ลดต่ำกว่านั้น และทุกครั้งที่พลาดจะสะสมโชค +5%!',
      },
    ],
  },
  workshop_enchant: {
    id: 'workshop_enchant',
    name: 'บทสอนสลักมนตราออปชันรอง (Enchant)',
    icon: '✨',
    steps: [
      {
        id: 'ws_enc_main',
        selectors: ['.ws-tab-btn[data-tab="enchant"]', '#btn-do-enchant', '.workshop-page-shell'],
        title: 'สุ่มออปชันแก้ทางเผ่า / ขนาด / ธาตุ',
        body: 'เครื่องประดับที่ตีบวกตั้งแต่ +3 ขึ้นไปสามารถใช้ผงมนตราสุ่มออปชันเสริมได้ เช่น ตีเผ่า/ขนาดแรงขึ้น หรือเพิ่มโอกาสออกสกิลตามธาตุ!',
        tip: 'ได้ออปชันดีๆ แล้วกดไอคอน 🔒 ล็อกไว้ก่อนสุ่มช่องที่เหลือ เพื่อไม่ให้ของดีหายไป',
      },
    ],
  },
  workshop_salvage: {
    id: 'workshop_salvage',
    name: 'บทสอนย่อยสลายอุปกรณ์ (Salvage)',
    icon: '♻️',
    steps: [
      {
        id: 'ws_sal_main',
        selectors: ['.ws-tab-btn[data-tab="salvage"]', '#btn-do-salvage', '.workshop-page-shell'],
        title: 'แปรรูปเครื่องประดับเก่าเป็นวัสดุคืน',
        body: 'ย่อยเครื่องประดับที่ไม่ใช้แล้วเพื่อรับทอง หินเสริมพลัง ผงมนตรา และมีโอกาสกู้คืนใบคราฟต์! ไอเทมที่กดล็อก 🔒 หรือใส่อยู่จะปลอดภัยไม่ถูกย่อย',
      },
    ],
  },
  workshop_wand: {
    id: 'workshop_wand',
    name: 'บทสอนไม้กายสิทธิ์วาทยากร (Conductor Wand)',
    icon: '🪄',
    steps: [
      {
        id: 'ws_wand_main',
        selectors: ['.ws-tab-btn[data-tab="wand"]', '.wand-view-container', '.workshop-page-shell'],
        title: 'คทาควบคุมจังหวะ Smart AI กลางสนามรบ',
        body: 'สร้างและสวมใส่ไม้กายสิทธิ์ 5 สาย (โหมบุก / เยียวยา / ปราการ / คุมเกม / ประสานจตุรธาตุ) กดโบกกลางไฟต์ได้โดยไม่เสียเทิร์นเพื่อเร่งโอกาสออกสกิลสายที่ต้องการ!',
        tip: 'รองรับโหมด Auto-Wand โบกอัตโนมัติให้ในจังหวะวิกฤตด้วย!',
      },
    ],
  },
  dungeon: {
    id: 'dungeon',
    name: 'บทสอนดันเจี้ยนท้าทาย (8 ดันเจี้ยนฟาร์ม)',
    icon: '🏰',
    steps: [
      {
        id: 'dng_list',
        selectors: ['.dungeon-list-grid', '.dungeon-card', '.dungeon-view-container'],
        title: 'เลือกดันเจี้ยนตามทรัพยากรที่ต้องการ',
        body: 'มีดันเจี้ยนแยกชัดเจนทั้งหินธาตุ (หมุนเวียน จ.–อา.), หินตีบวก & ผงมนตรา, ใบคราฟต์, คัมภีร์สกิล, บอสวิญญาณ, ล่าไข่ (อ./พฤ./อา.), อาหาร และคลังทอง!',
      },
      {
        id: 'dng_mod',
        selectors: ['.dungeon-modifiers-bar', '.dungeon-floor-list', '.dungeon-header'],
        title: 'ผ่าน 3★ เพื่อกวาดล้างด่วน & ศิลาคำสาปเพิ่มดรอป',
        body: 'ผ่านแต่ละชั้นครบ 3 ดาวจะปลดล็อกปุ่ม “⚡ ล้างด่านด่วน (Sweep)” และสามารถเปิดกฎท้าทาย “ศิลาคำสาป” เพื่อเพิ่มอัตราดรอปอีก +15% ถึง +20%!',
      },
    ],
  },
  tower: {
    id: 'tower',
    name: 'บทสอนหอคอยไร้ที่สิ้นสุด (Infinite Tower)',
    icon: '🗼',
    steps: [
      {
        id: 'twr_main',
        selectors: ['.tower-floor-card', '.tower-view-container', '.tower-header'],
        title: 'ไต่หอคอย 100 ชั้นรับรางวัลผ่านครั้งแรกทุกชั้น',
        body: 'ใช้กุญแจหอคอยฟรีทุกวันไต่ขึ้นไปเรื่อยๆ (ไม่หักกุญแจหากแพ้!) ทุกชั้นลงท้าย 5 และ 0 จะเป็นมินิบอสและบอสใหญ่พร้อมรางวัลคริสตัลก้อนโต',
        tip: 'ทุกวันจันทร์ระบบจะสรุปอันดับตามชั้นสูงสุดที่ไปถึงและแจกรางวัลประจำสัปดาห์!',
      },
    ],
  },
  boss_rush: {
    id: 'boss_rush',
    name: 'บทสอนล่าบอสไททัน (Boss Rush)',
    icon: '🔥',
    steps: [
      {
        id: 'br_main',
        selectors: ['.boss-rush-stage-card', '.boss-rush-container', '.boss-rush-header'],
        title: 'จัดทัพ 3v3 ซัดดาเมจสะสมเปิดหีบไททัน',
        body: 'ท้าทายบอสยักษ์ประจำสัปดาห์ได้ฟรีวันละ 3 รอบ (หรือลองจัดทีมในโหมดฝึกซ้อมได้ไม่จำกัด) ทำดาเมจสะสมตลอดสัปดาห์เพื่อเปิดหีบของรางวัลระดับสูง!',
        tip: 'ดูธาตุและเผ่าของบอสประจำสัปดาห์ แล้วใส่เซต Celestial Dragon หรือออปชันตีเผ่าจะดันคะแนนพุ่งมาก!',
      },
    ],
  },
  pvp: {
    id: 'pvp',
    name: 'บทสอนลานประลอง PvP 3v3 (Colosseum)',
    icon: '🏆',
    steps: [
      {
        id: 'pvp_main',
        selectors: ['.pvp-opponents-grid', '.pvp-view-container', '.pvp-header'],
        title: 'จัดทีม 3v3 ประชันกลยุทธ์ไต่อันดับแรงก์',
        body: 'อย่าลืมตั้ง “🛡️ ทีมป้องกัน” ไว้รับมือผู้ท้าชิง จากนั้นเลือกคู่แข่งที่ชนะทางธาตุเพื่อเก็บแต้มแรงก์และเหรียญเกียรติยศไปแลกของหายากในร้าน PvP!',
      },
    ],
  },
  quests: {
    id: 'quests',
    name: 'บทสอนภารกิจรายวัน รายสัปดาห์ & เควสย่อย',
    icon: '📋',
    steps: [
      {
        id: 'q_chests',
        selectors: ['.quest-chests-row', '.quest-milestone-panel', '.quest-view-container'],
        title: 'เก็บแต้มเปิดหีบรับคริสตัล & ไข่ทองฟรีทุกสัปดาห์',
        body: 'ทำภารกิจรายวัน (รีเซ็ต 04:00 น.) และรายสัปดาห์เพื่อสะสมแต้มเปิดหีบด้านบน และกดปุ่ม “ไปทำ” ข้างแต่ละภารกิจเพื่อวาร์ปไปยังหน้านั้นได้ทันที!',
      },
    ],
  },
  shop: {
    id: 'shop',
    name: 'บทสอนร้านค้า 4 หมวด & ตลาดมืด',
    icon: '🛒',
    steps: [
      {
        id: 'shop_tabs',
        selectors: ['.shop-tabs-bar', '.shop-tabs', '.shop-view-container'],
        title: '4 หมวดร้านค้า: เสบียง / พรีเมียม / ตลาดมืด / ชุดคุ้มค่า',
        body: 'ร้านเสบียงใช้เหรียญทอง 🪙 ซื้อยุทธภัณฑ์และใบรับรองวิจัยได้ทุกวัน ส่วนร้านพรีเมียมใช้คริสตัล 💎 และตลาดมืดจะมีของลดราคาสุ่มหมุนเวียน!',
        tip: 'ยิ่งซื้อของบ่อย Rank ร้านค้ายิ่งสูงขึ้น ช่วยปลดล็อกสินค้าหายากและเพิ่มโควต้าซื้อต่อวัน!',
      },
    ],
  },
  inventory: {
    id: 'inventory',
    name: 'บทสอนกระเป๋าและคลังสมบัติ',
    icon: '🎒',
    steps: [
      {
        id: 'inv_main',
        selectors: ['.inv-tabs-bar', '.inv-grid', '.inventory-view-container'],
        title: 'จัดการเครื่องประดับ วัตถุดิบ และยุทธภัณฑ์',
        body: 'ตรวจสอบจำนวนหินธาตุ ใบคราฟต์ คัมภีร์สกิล และเครื่องประดับทั้งหมดได้ที่นี่ — แนะนำกดล็อก 🔒 เครื่องประดับชิ้นเก่งไว้กันเผลอย่อยสลาย!',
      },
    ],
  },
  codex: {
    id: 'codex',
    name: 'บทสอนสมุดภาพสัตว์โลก (Codex)',
    icon: '📖',
    steps: [
      {
        id: 'codex_main',
        selectors: ['.codex-header', '.codex-grid', '.codex-view-container'],
        title: 'สะสมสัตว์ครบ 241 ชนิด รับรางวัลถาวร & ปลดล็อกห้องวิจัย',
        body: 'ทุกครั้งที่ได้สัตว์เลี้ยงตัวใหม่หรืออัปดาว จะเพิ่ม EXP สมุดสะสม (Codex LV) ช่วยปลดล็อกช่องห้องวิจัยที่ 2 (Lv.5) และช่องที่ 3 (Lv.10) พร้อมโบนัสทั้งทีม!',
      },
    ],
  },
  elements: {
    id: 'elements',
    name: 'บทสอนตาราง 12 ธาตุ & 6 สายไร้ธาตุ',
    icon: '☯️',
    steps: [
      {
        id: 'el_main',
        selectors: ['.elements-view-container', '.elem-grid', '.elements-header'],
        title: 'รู้เขารู้เรา: ชนะธาตุ +30% / แพ้ธาตุ -15%',
        body: 'ทุกธาตุจะชนะทาง 3 ธาตุ และแพ้ทาง 3 ธาตุ หากใช้สกิลธาตุเดียวกับตัวสัตว์จะได้รับโบนัสดาเมจ +20% และโอกาสติดสถานะ ×1.2 ส่วน 6 สายไร้ธาตุจะไม่แพ้ทางธาตุใดๆ!',
      },
    ],
  },
  expedition: {
    id: 'expedition',
    name: 'บทสอนศูนย์สำรวจสัตว์ป่า (Expedition)',
    icon: '🧭',
    steps: [
      {
        id: 'exp_main',
        selectors: ['.exp-missions-grid', '.expedition-view-container', '.exp-header'],
        title: 'ส่งทีมสำรวจรับทรัพยากรอัตโนมัติ (ลงสู้ได้ปกติ!)',
        body: 'ส่งสัตว์เลี้ยงออกสำรวจเพื่อรับทอง เสบียง หินธาตุ และแก่นไม้โบราณ โดยสัตว์ที่ส่งสำรวจยังนำไปลงสู้ในด่านได้ตามปกติ!',
        tip: 'จัดสัตว์ให้ตรงธาตุ/เผ่า/ขนาดที่ภารกิจแนะนำ เพื่อรับโอกาสสำเร็จยอดเยี่ยม (รางวัล ×1.5)!',
      },
    ],
  },
  research: {
    id: 'research',
    name: 'บทสอนศูนย์วิจัยมอนสเตอร์ (Research Lab)',
    icon: '🔬',
    steps: [
      {
        id: 'res_nav',
        selectors: ['.res-left-nav', '.res-shell', '.research-view-container'],
        title: '4 สายวิจัย: พฤติกรรม / สำรวจ / ศักยภาพ / สายพันธุ์',
        body: 'เลือกหมวดวิจัยด้านซ้ายเพื่ออัปเกรดนิสัย ปรับเปลี่ยนพฤติกรรม ขยายพลัง Ability พิเศษ หรือสะสมแต้มสายพันธุ์รับโบนัสถาวร!',
      },
      {
        id: 'res_items',
        selectors: ['.res-item-slots-row', '.res-lab-slots-bar', '.res-detail-panel'],
        title: 'ใส่ใบรับรอง / บัตรประกัน & วาร์ปไปซื้อได้ทันที',
        body: 'คลิกช่องใบรับรองหรือบัตรประกันเพื่อเลือกไอเท็มจากคลัง (หากยังไม่มีสามารถกดปุ่ม “🛒 ไปซื้อที่ร้านค้า” จากหน้าต่างเลือกไอเท็มได้เลย!)',
      },
    ],
  },
};

export const BEGINNER_GUIDE_STEPS: readonly BeginnerGuideStepDef[] = [
  {
    id: 'step_1_campaign',
    order: 1,
    icon: '⚔️',
    title: 'พิชิตด่านแรก 1-1',
    subtitle: 'เข้าสู่โหมดผจญภัยและเอาชนะด่าน 1-1 ชายป่ารกชัฏ',
    targetTab: 'campaign',
    tourId: 'campaign',
    rewardLabel: '🪙 300',
    rewards: { gold: 300 },
    isCompleted: () => saveManager.isStageCleared('stage_1_1'),
  },
  {
    id: 'step_2_incubator',
    order: 2,
    icon: '🥚',
    title: 'ฟักไข่คู่หูตัวใหม่',
    subtitle: 'วางไข่ในตู้ฟักไข่ หรือมีสัตว์เลี้ยงในคลังตั้งแต่ 2 ตัวขึ้นไป',
    targetTab: 'incubator',
    tourId: 'incubator',
    rewardLabel: '🔥 10 + 🪙 300',
    rewards: { warmth: 10, gold: 300 },
    isCompleted: () => {
      const save = saveManager.getData();
      const hasEggInSlot = (save.incubatorSlots || []).some(Boolean);
      const ownedCount = Object.keys(save.ownedHeroes || {}).length;
      return hasEggInSlot || ownedCount >= 2;
    },
  },
  {
    id: 'step_3_hero_level',
    order: 3,
    icon: '🐾',
    title: 'อัปเลเวลสัตว์เลี้ยงถึง Lv.3',
    subtitle: 'ใช้เสบียงอัปเกรดสัตว์เลี้ยงคู่ใจในหน้าสัตว์เลี้ยง',
    targetTab: 'heroes',
    tourId: 'heroes',
    rewardLabel: '🪙 150 ทอง',
    rewards: { food: 250 },
    isCompleted: () => {
      const heroes = Object.values(saveManager.getData().ownedHeroes || {});
      return heroes.some((h) => (h.level || 1) >= 3);
    },
  },
  {
    id: 'step_4_skill_board',
    order: 4,
    icon: '📜',
    title: 'ศึกษากระดานสกิล',
    subtitle: 'เปิดดูบทสอนกระดานสกิล หรือปลดล็อกสกิลเพิ่มในกระดาน',
    targetTab: 'skill_board',
    tourId: 'skill_board',
    rewardLabel: '💎 20 + 🪙 400',
    rewards: { crystals: 20, gold: 400 },
    isCompleted: () => {
      const save = saveManager.getData();
      const tourDone = Boolean(save.tutorialFlags?.completedSpotlightTours?.includes('skill_board'));
      return tourDone || (save.unlockedSkills?.length || 0) >= 5;
    },
  },
  {
    id: 'step_5_workshop',
    order: 5,
    icon: '⚒️',
    title: 'เยี่ยมชมโรงตีเหล็ก',
    subtitle: 'เรียนรู้การคราฟต์/ตีบวกเครื่องประดับ หรือตีบวกอุปกรณ์อย่างน้อย +1',
    targetTab: 'workshop_craft',
    tourId: 'workshop_craft',
    rewardLabel: '💎 25 + 🪙 500',
    rewards: { crystals: 25, gold: 500 },
    isCompleted: () => {
      const save = saveManager.getData();
      const tours = save.tutorialFlags?.completedSpotlightTours || [];
      const tourDone = tours.includes('workshop_craft') || tours.includes('workshop_enhance') || tours.includes('workshop');
      const anyEnhanced = Object.values(save.inventory.accessories || {}).some((a) => (a.enhanceLevel || 0) >= 1);
      return tourDone || anyEnhanced;
    },
  },
  {
    id: 'step_6_clear_1_3',
    order: 6,
    icon: '🏆',
    title: 'พิชิตด่าน 1-3 ปลดล็อกภารกิจรายวัน',
    subtitle: 'ลุยเนื้อเรื่องถึงด่าน 1-3 เพื่อรับรางวัลใหญ่ปิดบทสอนมือใหม่!',
    targetTab: 'campaign',
    tourId: 'campaign',
    rewardLabel: '💎 50 + 🥚 ×1',
    rewards: { crystals: 50, normalEggs: 1 },
    isCompleted: () => saveManager.isStageCleared('stage_1_3'),
  },
];

export function mapNavTabToSpotlightTourId(tab: NavTab): SpotlightTourId | null {
  switch (tab) {
    case 'town':
    case 'campaign':
    case 'incubator':
    case 'heroes':
    case 'skill_board':
    case 'workshop_craft':
    case 'workshop_enhance':
    case 'workshop_enchant':
    case 'workshop_salvage':
    case 'workshop_wand':
    case 'dungeon':
    case 'tower':
    case 'boss_rush':
    case 'pvp':
    case 'quests':
    case 'shop':
    case 'inventory':
    case 'codex':
    case 'elements':
    case 'expedition':
    case 'research':
      return tab;
    default:
      return null;
  }
}

/** ตรวจสอบว่าโหมด/หน้าของบทสอนนั้นปลดล็อกเปิดให้เล่นแล้วหรือยัง */
export function isSpotlightTourUnlocked(tourId: SpotlightTourId): boolean {
  switch (tourId) {
    case 'quests':
      return questManager.isUnlocked();
    case 'dungeon':
      return dungeonManager.isDungeonModeUnlocked();
    case 'expedition':
      return expeditionManager.isUnlocked();
    case 'pvp':
      return pvpManager.isUnlocked();
    case 'workshop_wand':
      return wandManager.isUnlocked();
    case 'tower':
      return towerManager.isUnlocked();
    case 'boss_rush':
      return bossRushManager.isUnlocked();
    case 'research':
      return researchManager.isUnlocked();
    default:
      return true;
  }
}

/** ตรวจสอบว่าแท็บปัจจุบันปลดล็อกแล้วหรือไม่ สำหรับการแสดงตัวช่วยนำทางและบทสอนเล่น */
export function isTabUnlockedForTutorial(tab: NavTab): boolean {
  const tourId = mapNavTabToSpotlightTourId(tab);
  if (!tourId) return true;
  return isSpotlightTourUnlocked(tourId);
}

class TutorialManager {
  private ensureFlags() {
    const save = saveManager.getData();
    if (!save.tutorialFlags) {
      save.tutorialFlags = {};
    }
    if (!Array.isArray(save.tutorialFlags.completedSpotlightTours)) {
      save.tutorialFlags.completedSpotlightTours = [];
    }
    if (!Array.isArray(save.tutorialFlags.claimedGuideSteps)) {
      save.tutorialFlags.claimedGuideSteps = [];
    }
    return save.tutorialFlags;
  }

  public isTourCompleted(tourId: SpotlightTourId): boolean {
    const flags = saveManager.getData().tutorialFlags;
    return Boolean(flags?.completedSpotlightTours?.includes(tourId));
  }

  public markTourCompleted(tourId: SpotlightTourId): void {
    const flags = this.ensureFlags();
    if (!flags.completedSpotlightTours!.includes(tourId)) {
      flags.completedSpotlightTours!.push(tourId);
      saveManager.save();
    }
  }

  public getTourDef(tourId: SpotlightTourId): SpotlightTourDef {
    return PHASE1_SPOTLIGHT_TOURS[tourId];
  }

  public isBannerDismissed(): boolean {
    return Boolean(saveManager.getData().tutorialFlags?.beginnerBannerDismissed);
  }

  public setBannerDismissed(dismissed: boolean): void {
    const flags = this.ensureFlags();
    flags.beginnerBannerDismissed = dismissed;
    saveManager.save();
  }

  public getGuideProgress(): {
    claimedCount: number;
    totalCount: number;
    allClaimed: boolean;
    activeStep: BeginnerGuideStepDef | null;
    activeStepReady: boolean;
  } {
    const claimed = new Set(saveManager.getData().tutorialFlags?.claimedGuideSteps || []);
    const totalCount = BEGINNER_GUIDE_STEPS.length;
    const claimedCount = BEGINNER_GUIDE_STEPS.filter((s) => claimed.has(s.id)).length;
    const activeStep =
      BEGINNER_GUIDE_STEPS.find((s) => !claimed.has(s.id) && isTabUnlockedForTutorial(s.targetTab)) || null;
    return {
      claimedCount,
      totalCount,
      allClaimed: claimedCount >= totalCount,
      activeStep,
      activeStepReady: Boolean(activeStep && activeStep.isCompleted()),
    };
  }

  public claimGuideStepReward(stepId: string): { success: boolean; message: string } {
    const step = BEGINNER_GUIDE_STEPS.find((s) => s.id === stepId);
    if (!step) return { success: false, message: 'ไม่พบภารกิจนำทางนี้' };
    const flags = this.ensureFlags();
    if (flags.claimedGuideSteps!.includes(stepId)) {
      return { success: false, message: 'รับรางวัลขั้นนี้ไปแล้ว' };
    }
    if (!step.isCompleted()) {
      return { success: false, message: 'ยังไม่ผ่านเงื่อนไขของขั้นนี้' };
    }

    const inv = saveManager.getData().inventory;
    if (step.rewards.gold) inv.gold = (inv.gold || 0) + step.rewards.gold;
    if (step.rewards.crystals) inv.crystals = (inv.crystals || 0) + step.rewards.crystals;
    if (step.rewards.food) inv.gold = (inv.gold || 0) + Math.round(step.rewards.food * 0.6);
    if (step.rewards.warmth) inv.warmth = (inv.warmth || 0) + step.rewards.warmth;
    if (step.rewards.normalEggs) inv.normalEggs = (inv.normalEggs || 0) + step.rewards.normalEggs;

    flags.claimedGuideSteps!.push(stepId);
    saveManager.save();

    const isLast = flags.claimedGuideSteps!.length >= BEGINNER_GUIDE_STEPS.length;
    return {
      success: true,
      message: isLast
        ? `🎉 ยินดีด้วย! ผ่านเส้นทางผู้อัญเชิญมือใหม่ครบ 6 ขั้นแล้ว รับ ${step.rewardLabel}!`
        : `🎁 สำเร็จขั้น ${step.order}/6 (${step.title})! รับรางวัล ${step.rewardLabel}`,
    };
  }

  public resetAllTours(): void {
    const flags = this.ensureFlags();
    flags.completedSpotlightTours = [];
    flags.beginnerBannerDismissed = false;
    saveManager.save();
  }
}

export const tutorialManager = new TutorialManager();
