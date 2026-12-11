/**
 * Hybrid Audio Manager & Procedural Web Audio Synthesizer (Phase 1)
 * ระบบจัดการเสียงหลักของเกม Animalia: Wild Heroes
 * - รองรับทั้ง Web Audio API Synthesizer ในตัว (ไม่ต้องพึ่งไฟล์ภายนอก โหลดไว 0ms)
 * - รองรับการ Override ด้วยไฟล์เสียงภายนอก (.mp3 / .ogg / .wav) ใน public/assets/audio/
 * - จัดการ BGM แยกตามหน้าหลัก, บทที่ 1–20, ฉากต่อสู้ประจำบทที่ 1–20, ด่านบอส, โหมด PvP/Sandbox และไม้กายสิทธิ์ พร้อม Crossfade & Audio Ducking
 * - จัดการ SFX ครบทั้งการโจมตีปกติ, คริติคอล, หลบหลีก, สกิล 12 ธาตุ + 4 สายไร้ธาตุ, ท่าไม้ตาย, ชนะ/แพ้, เวิร์กช็อป และ UI
 */

import audioManifest from './audio_manifest.json';

export type BgmTrackId =
  | 'bgm_hub_sanctuary'
  | 'bgm_chapter_1'
  | 'bgm_chapter_2'
  | 'bgm_chapter_3'
  | 'bgm_chapter_4'
  | 'bgm_chapter_5'
  | 'bgm_chapter_6'
  | 'bgm_chapter_7'
  | 'bgm_chapter_8'
  | 'bgm_chapter_9'
  | 'bgm_chapter_10'
  | 'bgm_chapter_11'
  | 'bgm_chapter_12'
  | 'bgm_chapter_13'
  | 'bgm_chapter_14'
  | 'bgm_chapter_15'
  | 'bgm_chapter_16'
  | 'bgm_chapter_17'
  | 'bgm_chapter_18'
  | 'bgm_chapter_19'
  | 'bgm_chapter_20'
  | 'bgm_battle_ch1_forest'
  | 'bgm_battle_ch2_ocean'
  | 'bgm_battle_ch3_volcano'
  | 'bgm_battle_ch4_tartarus'
  | 'bgm_battle_ch5_mines'
  | 'bgm_battle_ch6_desert'
  | 'bgm_battle_ch7_citadel'
  | 'bgm_battle_ch8_frost'
  | 'bgm_battle_ch9_void'
  | 'bgm_battle_ch10_nexus'
  | 'bgm_battle_ch11_rainforest'
  | 'bgm_battle_ch12_sunken'
  | 'bgm_battle_ch13_magma'
  | 'bgm_battle_ch14_foundry'
  | 'bgm_battle_ch15_powerplant'
  | 'bgm_battle_ch16_biolab'
  | 'bgm_battle_ch17_arctic'
  | 'bgm_battle_ch18_crystal'
  | 'bgm_battle_ch19_memories'
  | 'bgm_battle_ch20_throne'
  | 'bgm_battle_boss'
  | 'bgm_battle_final_boss'
  | 'bgm_battle_sandbox'
  | 'bgm_battle_pvp'
  | 'bgm_wand_ember_baton'
  | 'bgm_wand_verdant_wand'
  | 'bgm_wand_aegis_scepter'
  | 'bgm_wand_arcane_tempo'
  | 'bgm_wand_harmony_conductor'
  | 'bgm_wand_elemental_prism';

export type SfxId =
  // จังหวะเริ่มศึกและสลับตัว
  | 'sfx_battle_start'
  | 'sfx_swap_in'
  | 'sfx_cast_windup'
  // จังหวะปะทะและป้องกัน
  | 'sfx_hit_normal'
  | 'sfx_hit_crit'
  | 'sfx_dodge_miss'
  | 'sfx_shield_block'
  | 'sfx_shield_shatter'
  // สกิลแยกตาม 9 ธาตุ
  | 'sfx_skill_fire'
  | 'sfx_skill_water'
  | 'sfx_skill_wind'
  | 'sfx_skill_lightning'
  | 'sfx_skill_ice'
  | 'sfx_skill_plant'
  | 'sfx_skill_earth'
  | 'sfx_skill_poison'
  | 'sfx_skill_psychic'
  | 'sfx_skill_metal'
  | 'sfx_skill_light'
  | 'sfx_skill_dark'
  // สกิลสายไร้ธาตุ
  | 'sfx_skill_martial'
  | 'sfx_skill_defense'
  | 'sfx_skill_medical'
  | 'sfx_skill_trick'
  // ท่าไม้ตาย Signature Ultimate
  | 'sfx_sig_cutin'
  | 'sfx_sig_impact'
  // สถานะ บัฟ ดีบัฟ ฟื้นฟู และหมดสภาพ
  | 'sfx_heal'
  | 'sfx_buff'
  | 'sfx_debuff'
  | 'sfx_status_cc'
  | 'sfx_status_stun'
  | 'sfx_status_sleep'
  | 'sfx_status_freeze'
  | 'sfx_status_confusion'
  | 'sfx_status_paralysis'
  | 'sfx_status_petrify'
  | 'sfx_status_silence'
  | 'sfx_status_root'
  | 'sfx_status_blind'
  | 'sfx_status_taunt'
  | 'sfx_status_burn'
  | 'sfx_status_poison'
  | 'sfx_status_bleed'
  | 'sfx_status_curse'
  | 'sfx_unit_ko'
  // ผลแพ้-ชนะ และดาว
  | 'sfx_victory_fanfare'
  | 'sfx_defeat_jingle'
  | 'sfx_star_tick'
  // เสียง UI หน้าเมนูหลัก
  | 'sfx_ui_click'
  | 'sfx_ui_modal'
  | 'sfx_egg_hatch'
  | 'sfx_upgrade_success'
  // เสียงโต๊ะคราฟท์ & เวิร์กช็อป (หลอมสร้าง, ตีบวก, สลักมนตรา, ย่อยสลาย)
  | 'sfx_craft_success'
  | 'sfx_enhance_hammer'
  | 'sfx_enhance_success'
  | 'sfx_enhance_fail'
  | 'sfx_enchant_cast'
  | 'sfx_salvage_dismantle'
  | 'sfx_workshop_error';

export interface BgmTrackMeta {
  id: BgmTrackId;
  title: string;
  subtitle: string;
  bpm: number;
  /** เส้นทางไฟล์เสียงภายนอกเริ่มต้น (หากผู้ใช้ใส่ไฟล์ไว้ใน public/assets/audio/bgm/) */
  defaultExternalUrl?: string;
}

export interface AudioSettings {
  bgmVolume: number; // 0.0 - 1.0
  sfxVolume: number; // 0.0 - 1.0
  isMuted: boolean;
  /** เปิด/ปิดเสียงตอนตีบวกสำเร็จ (sfx_enhance_success) */
  enhanceSuccessSfxEnabled: boolean;
  /** เปิด/ปิดเสียงตอนตีบวกล้มเหลว (sfx_enhance_fail) */
  enhanceFailSfxEnabled: boolean;
}

export interface PlaySfxOptions {
  /** ตัวคูณความเร็วตามสปีดการรบ 1x / 2x / 3x */
  speedRate?: number;
  /** ปรับระดับความดังเฉพาะครั้ง (0.1 - 1.5) */
  volumeScale?: number;
  /** ปรับความถี่เสียงเล็กน้อยเพื่อความหลากหลาย */
  pitchShift?: number;
  /** ข้ามตัวปิดเสียงเฉพาะหมวด (ใช้สำหรับปุ่มทดสอบเสียงในหน้าตั้งค่า) */
  ignoreCategoryToggle?: boolean;
}

export interface StageBgmContext {
  chapter?: number;
  stageId?: string | null;
  battleSource?: 'campaign' | 'dungeon' | 'sandbox' | 'pvp';
  isBoss?: boolean;
}

export const AUDIO_SETTINGS_STORAGE_KEY = 'animalia_audio_settings_v1';

export const DEFAULT_AUDIO_SETTINGS: Readonly<AudioSettings> = {
  bgmVolume: 0.55,
  sfxVolume: 0.75,
  isMuted: false,
  enhanceSuccessSfxEnabled: true,
  enhanceFailSfxEnabled: true,
};

export const BGM_TRACK_METADATA: Readonly<Record<BgmTrackId, BgmTrackMeta>> = {
  bgm_hub_sanctuary: {
    id: 'bgm_hub_sanctuary',
    title: 'วิหารพนาลัยแห่งพันธสัญญา (ค่าเริ่มต้น)',
    subtitle: 'เพลงประจำหน้าหลักค่าเริ่มต้นเมื่อบทนั้นยังไม่ได้อัปโหลดดนตรีประจำบท',
    bpm: 104,
  },
  bgm_chapter_1: {
    id: 'bgm_chapter_1',
    title: 'ดนตรีประจำบทที่ 1: ป่าฝนต้นกำเนิดวิญญาณ',
    subtitle: 'ป่าฝนอบอุ่น ขลุ่ยไม้ และเสียงธรรมชาติแห่งการเริ่มต้น',
    bpm: 102,
  },
  bgm_chapter_2: {
    id: 'bgm_chapter_2',
    title: 'ดนตรีประจำบทที่ 2: ห้วงสมุทรครามไร้ก้นบึ้ง',
    subtitle: 'พิณน้ำและท่วงทำนองกังวานลึกลับใต้ผืนสมุทร',
    bpm: 96,
  },
  bgm_chapter_3: {
    id: 'bgm_chapter_3',
    title: 'ดนตรีประจำบทที่ 3: หุบเขาภูเขาไฟอัคนีพิโรธ',
    subtitle: 'กลองศึกทุ้มลึกและเสียงเหล็กหลอมแห่งหุบเขาอัคคี',
    bpm: 112,
  },
  bgm_chapter_4: {
    id: 'bgm_chapter_4',
    title: 'ดนตรีประจำบทที่ 4: ขุมนรกใต้พิภพทาร์ทารัส',
    subtitle: 'ดนตรีออร์แกนลึกลับและเชลโล่หม่นแห่งแดนใต้พิภพ',
    bpm: 92,
  },
  bgm_chapter_5: {
    id: 'bgm_chapter_5',
    title: 'ดนตรีประจำบทที่ 5: เหมืองคริสตัลแดงบรรพกาล',
    subtitle: 'จังหวะเหมืองแร่ กังวานผลึกคริสตัล และความตึงเครียดลึกลับ',
    bpm: 108,
  },
  bgm_chapter_6: {
    id: 'bgm_chapter_6',
    title: 'ดนตรีประจำบทที่ 6: ทะเลทรายสุริยคราสทมิฬ',
    subtitle: 'พิณอู๊ดตะวันออกกลาง ขลุ่ยทะเลทราย และเงาสุริยคราส',
    bpm: 106,
  },
  bgm_chapter_7: {
    id: 'bgm_chapter_7',
    title: 'ดนตรีประจำบทที่ 7: ดินแดนลอยฟ้าพายุอัสนี Void',
    subtitle: 'ออร์เคสตราเวหาอันยิ่งใหญ่ ผสานเสียงสายลมและอัสนีบาต',
    bpm: 118,
  },
  bgm_chapter_8: {
    id: 'bgm_chapter_8',
    title: 'ดนตรีประจำบทที่ 8: นครเยือกแข็งแห่งความว่างเปล่า',
    subtitle: 'กล่องดนตรีคริสตัล เปียโนหิมะ และเสียงไวโอลินอันเยือกเย็น',
    bpm: 90,
  },
  bgm_chapter_9: {
    id: 'bgm_chapter_9',
    title: 'ดนตรีประจำบทที่ 9: ระเบียงกระจกเงาแห่งสุญญากาศ',
    subtitle: 'เสียงระฆังแก้ว นาฬิกาหยุดนิ่ง และออร์เคสตรามิติลี้ลับ',
    bpm: 100,
  },
  bgm_chapter_10: {
    id: 'bgm_chapter_10',
    title: 'ดนตรีประจำบทที่ 10: บัลลังก์ใจกลางสุญญากาศ',
    subtitle: 'ออร์เคสตราประสานเสียงอลังการแห่งบทสรุปใจกลาง Void',
    bpm: 116,
  },
  bgm_chapter_11: {
    id: 'bgm_chapter_11',
    title: 'ดนตรีประจำบทที่ 11: ป่าฝนหมอกสุญญากาศ',
    subtitle: 'ป่าฝนฝันร้ายใต้หมอกสีม่วงอเมทิสต์ ขลุ่ยไม้ มาริมบา และซินธ์สุญญากาศ',
    bpm: 98,
  },
  bgm_chapter_12: {
    id: 'bgm_chapter_12',
    title: 'ดนตรีประจำบทที่ 12: นครต้องสาปใต้ห้วงสมุทร',
    subtitle: 'วิหารแอตแลนติสจมน้ำ เยือกเย็น ลึกลับ กังวานด้วยพิณแก้วและเชลโล่ห้วงลึก',
    bpm: 88,
  },
  bgm_chapter_13: {
    id: 'bgm_chapter_13',
    title: 'ดนตรีประจำบทที่ 13: ดินแดนแม็กม่าปะทุนิรันดร์',
    subtitle: 'ปล่องภูเขาไฟแกนโลก เสียงทั่งเหล็กหลอม กลองศึก และแรงสั่นสะเทือนแผ่นดินไหว',
    bpm: 92,
  },
  bgm_chapter_14: {
    id: 'bgm_chapter_14',
    title: 'ดนตรีประจำบทที่ 14: โรงงานอุตสาหกรรมประหลาดใต้พิภพ',
    subtitle: 'จังหวะฟันเฟืองนาฬิกา สตีมพังก์อาร์เคน ไอน้ำ และฮาร์ปซิคอร์ดลึกลับ',
    bpm: 106,
  },
  bgm_chapter_15: {
    id: 'bgm_chapter_15',
    title: 'ดนตรีประจำบทที่ 15: โรงไฟฟ้าพายุอัสนีสุญญากาศ',
    subtitle: 'ประจุไฟฟ้าแรงสูง ขดลวดเทสลา กังหันลมยักษ์กลางพายุ และซินธ์สายฟ้า',
    bpm: 112,
  },
  bgm_chapter_16: {
    id: 'bgm_chapter_16',
    title: 'ดนตรีประจำบทที่ 16: โรงงานทดลองเพาะเชื้อดัดแปลงพันธุกรรม',
    subtitle: 'ห้องแล็บชีวภาพเถื่อน เย็นยะเยือก เปียโนหม่น จังหวะชีพจร และซินธ์กลายพันธุ์',
    bpm: 96,
  },
  bgm_chapter_17: {
    id: 'bgm_chapter_17',
    title: 'ดนตรีประจำบทที่ 17: สุสานแช่แข็งแห่งอาร์กเตติกส์',
    subtitle: 'ธารน้ำแข็งโลงแก้วไครโอเจนิค กล่องดนตรีน้ำแข็ง และกลิ่นอายนอร์สใต้แสงออโรร่า',
    bpm: 86,
  },
  bgm_chapter_18: {
    id: 'bgm_chapter_18',
    title: 'ดนตรีประจำบทที่ 18: ดินแดนผลึก 12 ธาตุอโคจร',
    subtitle: 'แดนมหัศจรรย์ผลึกปริซึม 12 ธาตุ ระฆังแก้ว พิณ และซินธ์สีรุ้งลึกลับ',
    bpm: 108,
  },
  bgm_chapter_19: {
    id: 'bgm_chapter_19',
    title: 'ดนตรีประจำบทที่ 19: ห้วงมิติแห่งความทรงจำ',
    subtitle: 'ความว่างเปล่าเหนือกาลเวลา เปียโนเดี่ยว เครื่องสายหวนรำลึก และหมอกสีเงิน',
    bpm: 80,
  },
  bgm_chapter_20: {
    id: 'bgm_chapter_20',
    title: 'ดนตรีประจำบทที่ 20: บัลลังก์ความว่างเปล่า (ศึกตัดสินสุดท้าย)',
    subtitle: 'ออร์แกนโบสถ์มืด ออร์เคสตราอวกาศ และระฆังแห่งโชคชะตาหน้าบัลลังก์ต้องสาป',
    bpm: 90,
  },
  bgm_battle_ch1_forest: {
    id: 'bgm_battle_ch1_forest',
    title: 'พงไพรต้นกำเนิดวิญญาณ (บทที่ 1)',
    subtitle: 'จังหวะกลองชนเผ่าและสายลมแห่งป่าดึกดำบรรพ์',
    bpm: 136,
  },
  bgm_battle_ch2_ocean: {
    id: 'bgm_battle_ch2_ocean',
    title: 'ห้วงลึกมหาสมุทรสีคราม (บทที่ 2)',
    subtitle: 'ท่วงทำนองกังวานลึกลับใต้ผืนสมุทร',
    bpm: 124,
  },
  bgm_battle_ch3_volcano: {
    id: 'bgm_battle_ch3_volcano',
    title: 'หุบเขาอัคคีหลอมวิญญาณ (บทที่ 3)',
    subtitle: 'จังหวะศึกเดือดหน้าปากปล่องภูเขาไฟลาวา',
    bpm: 148,
  },
  bgm_battle_ch4_tartarus: {
    id: 'bgm_battle_ch4_tartarus',
    title: 'ศึกขุมนรกใต้พิภพทาร์ทารัส (บทที่ 4)',
    subtitle: 'ทำนองออร์แกนโกธิคและจังหวะต่อสู้อันเร้นลับใต้พิภพ',
    bpm: 142,
  },
  bgm_battle_ch5_mines: {
    id: 'bgm_battle_ch5_mines',
    title: 'ศึกเหมืองคริสตัลแดงบรรพกาล (บทที่ 5)',
    subtitle: 'จังหวะเหล็กกระทบแร่ผลึกเลือดและเสียงกังวานในอุโมงค์เหมือง',
    bpm: 146,
  },
  bgm_battle_ch6_desert: {
    id: 'bgm_battle_ch6_desert',
    title: 'ศึกทะเลทรายสุริยคราสทมิฬ (บทที่ 6)',
    subtitle: 'ท่วงทำนองพิณตะวันออกกลางและกลองศึกกลางพายุทราย',
    bpm: 144,
  },
  bgm_battle_ch7_citadel: {
    id: 'bgm_battle_ch7_citadel',
    title: 'ศึกป้อมเวหาพายุอัสนี (บทที่ 7)',
    subtitle: 'จังหวะรวดเร็วเร่งเร้ากลางพายุสายฟ้าและป้อมลอยฟ้า',
    bpm: 152,
  },
  bgm_battle_ch8_frost: {
    id: 'bgm_battle_ch8_frost',
    title: 'ศึกมหานครเหมันต์เยือกแข็ง (บทที่ 8)',
    subtitle: 'ทำนองผลึกน้ำแข็งแหลมคมผสานเครื่องสายศึกฤดูหนาว',
    bpm: 138,
  },
  bgm_battle_ch9_void: {
    id: 'bgm_battle_ch9_void',
    title: 'ศึกระเบียงมิติแตกร้าว (บทที่ 9)',
    subtitle: 'ทำนองกระจกมิติแตกสลายและจังหวะปะทะข้ามกาลเวลา',
    bpm: 150,
  },
  bgm_battle_ch10_nexus: {
    id: 'bgm_battle_ch10_nexus',
    title: 'ศึกแกนกลางสุญญากาศ (บทที่ 10)',
    subtitle: 'เพลงต่อสู้มหาสงครามหน้าบัลลังก์ใจกลาง Void (บทที่ 10)',
    bpm: 156,
  },
  bgm_battle_ch11_rainforest: {
    id: 'bgm_battle_ch11_rainforest',
    title: 'ศึกป่าฝนหมอกสุญญากาศ (บทที่ 11)',
    subtitle: 'กลองชนเผ่า ไวโอลินสับเร็ว และซินธ์หมอกสุญญากาศในป่าฝนฝันร้าย',
    bpm: 144,
  },
  bgm_battle_ch12_sunken: {
    id: 'bgm_battle_ch12_sunken',
    title: 'ศึกนครต้องสาปใต้ห้วงสมุทร (บทที่ 12)',
    subtitle: 'กลองบาดาลแรงดันน้ำลึก ฮาร์ปซิคอร์ด และเครื่องสายโถมกระหน่ำใต้สมุทร',
    bpm: 140,
  },
  bgm_battle_ch13_magma: {
    id: 'bgm_battle_ch13_magma',
    title: 'ศึกดินแดนแม็กม่าปะทุนิรันดร์ (บทที่ 13)',
    subtitle: 'ซิมโฟนิกร็อกภูเขาไฟ เสียงทั่งเหล็กหลอม และกลองศึกเดือดพล่าน',
    bpm: 148,
  },
  bgm_battle_ch14_foundry: {
    id: 'bgm_battle_ch14_foundry',
    title: 'ศึกโรงงานอุตสาหกรรมใต้พิภพ (บทที่ 14)',
    subtitle: 'อิเล็กโทร-สตีมพังก์ จังหวะจักรกลเหล็กกล้า และไวโอลินเฉียบคมกลางสายพาน',
    bpm: 146,
  },
  bgm_battle_ch15_powerplant: {
    id: 'bgm_battle_ch15_powerplant',
    title: 'ศึกโรงไฟฟ้าพายุอัสนีสุญญากาศ (บทที่ 15)',
    subtitle: 'อิเล็กโทรร็อกสายฟ้าแรงสูง กีตาร์ไฟฟ้า และจังหวะพายุอัสนีความเร็วสูง',
    bpm: 154,
  },
  bgm_battle_ch16_biolab: {
    id: 'bgm_battle_ch16_biolab',
    title: 'ศึกห้องทดลองชีวภาพแห่งความมืดมิด (บทที่ 16)',
    subtitle: 'ไซเบอร์-กอธิคห้องแล็บเถื่อน เบรกบีต ซินธ์กรด และไวโอลินฝูงแมลงอเวจี',
    bpm: 150,
  },
  bgm_battle_ch17_arctic: {
    id: 'bgm_battle_ch17_arctic',
    title: 'ศึกสุสานแช่แข็งแห่งอาร์กเตติกส์ (บทที่ 17)',
    subtitle: 'กลองศึกนอร์ส เครื่องสายพายุหิมะ และซินธ์ผลึกน้ำแข็งอันคมกริบ',
    bpm: 150,
  },
  bgm_battle_ch18_crystal: {
    id: 'bgm_battle_ch18_crystal',
    title: 'ศึกดินแดนผลึก 12 ธาตุอโคจร (บทที่ 18)',
    subtitle: 'บททดสอบฝูง Mini-Void 12 ธาตุ ซินธ์ผลึกปริซึม และจังหวะเร้าใจหลากสีสัน',
    bpm: 152,
  },
  bgm_battle_ch19_memories: {
    id: 'bgm_battle_ch19_memories',
    title: 'ศึกห้วงมิติแห่งความทรงจำ (บทที่ 19)',
    subtitle: 'ศึกย้อนรอยบอสความทรงจำ เปียโนบรรเลงรัวประสานเครื่องสายอลังการซาบซึ้ง',
    bpm: 150,
  },
  bgm_battle_ch20_throne: {
    id: 'bgm_battle_ch20_throne',
    title: 'ศึกแนวป้องกันบัลลังก์ความว่างเปล่า (บทที่ 20)',
    subtitle: 'เพลงกรีฑาทัพฝ่ากองทัพ Void สุดท้ายก่อนศึกตัดสิน 4 รุม 1',
    bpm: 156,
  },
  bgm_battle_boss: {
    id: 'bgm_battle_boss',
    title: 'ศึกตัดสินราชันอสูรบรรพกาล (Boss Battle)',
    subtitle: 'เพลงประจำด่านมินิบอสและบอสใหญ่ประจำบท (บทที่ 1–20)',
    bpm: 160,
  },
  bgm_battle_final_boss: {
    id: 'bgm_battle_final_boss',
    title: 'ศึกตัดสินราชาแห่งสุญญากาศ (บอสสุดท้าย 10-10 & 20-10)',
    subtitle: 'เพลงต่อสู้มหากาพย์ประจำด่าน 10-10 และศึกตัดสินสุดท้าย 20-10 บัลลังก์ความว่างเปล่า',
    bpm: 168,
  },
  bgm_battle_sandbox: {
    id: 'bgm_battle_sandbox',
    title: 'ลานประลองยุทธจำลอง (Sandbox Arena)',
    subtitle: 'เพลงประจำโหมดทดสอบจัดทัพ 1v1 และ 2v2',
    bpm: 140,
  },
  bgm_battle_pvp: {
    id: 'bgm_battle_pvp',
    title: 'สังเวียนพันธสัญญา PvP (Grand Sanctuary Arena)',
    subtitle: 'เพลงประลองโหมด PvP 3v3 — ฮึกเหิม กระฉับกระเฉง สไตล์ทัวร์นาเมนต์แฟนตาซี',
    bpm: 148,
    defaultExternalUrl: '/assets/audio/bgm/bgm_battle_pvp.mp3',
  },
  bgm_wand_ember_baton: {
    id: 'bgm_wand_ember_baton',
    title: 'บทเพลงโหมโจมตี (คทาเพลิงโหมบุก)',
    subtitle: 'จังหวะมาร์ชอัคคีเร่งเร้าขณะเปิดใช้คทาเพลิงโหมบุก',
    bpm: 158,
  },
  bgm_wand_verdant_wand: {
    id: 'bgm_wand_verdant_wand',
    title: 'บทเพลงฟื้นฟูชีวิต (คทาพฤกษาเยียวยา)',
    subtitle: 'ทำนองขลุ่ยไม้และพิณป่าอันอบอุ่นขณะเปิดใช้คทาพฤกษาเยียวยา',
    bpm: 112,
  },
  bgm_wand_aegis_scepter: {
    id: 'bgm_wand_aegis_scepter',
    title: 'บทเพลงตั้งรับปราการ (คทาปราการศิลา)',
    subtitle: 'แตรทองเหลืองและกลองศึกหนักแน่นขณะเปิดใช้คทาปราการศิลา',
    bpm: 126,
  },
  bgm_wand_arcane_tempo: {
    id: 'bgm_wand_arcane_tempo',
    title: 'บทเพลงสะกดศัตรู (คทาจังหวะมนตรา)',
    subtitle: 'ทำนองพิศวงเปี่ยมพลังจิตและระฆังแก้วขณะเปิดใช้คทาจังหวะมนตรา',
    bpm: 136,
  },
  bgm_wand_harmony_conductor: {
    id: 'bgm_wand_harmony_conductor',
    title: 'ซิมโฟนีวาทยากร (คทาประสานจตุรธาตุ)',
    subtitle: 'ออร์เคสตราประสานเสียงอลังการขณะเปิดใช้คทาประสานจตุรธาตุ',
    bpm: 144,
  },
  bgm_wand_elemental_prism: {
    id: 'bgm_wand_elemental_prism',
    title: 'บทเพลงพ้องธาตุนิรันดร์ (คทาสื่อธาตุนิรันดร์)',
    subtitle: 'ท่วงทำนองผลึกคริสตัลส่องประกายขณะเปิดใช้คทาสื่อธาตุนิรันดร์',
    bpm: 148,
  },
};

/**
 * แปลงโน้ต MIDI เป็นความถี่ Hz
 */
function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

interface SynthStepPattern {
  lead: (number | null)[];
  arp: (number | null)[];
  bass: (number | null)[];
  leadWave: OscillatorType;
  arpWave: OscillatorType;
  bassWave: OscillatorType;
  percussionEverySteps: number;
}

/**
 * โน้ตเพลงสังเคราะห์ 16 จังหวะ (16-step Sequencer Patterns) สำหรับแต่ละ BGM Track
 */
const BGM_SYNTH_PATTERNS: Record<BgmTrackId, SynthStepPattern> = {
  // F Major / D Minor Pentatonic — อบอุ่น ผ่อนคลาย
  bgm_hub_sanctuary: {
    lead: [65, null, 69, 72, 74, null, 72, 69, 65, null, 62, 65, 69, null, 67, null],
    arp: [53, 57, 60, 57, 50, 53, 57, 53, 58, 62, 65, 62, 55, 60, 64, 60],
    bass: [41, null, null, null, 38, null, null, null, 46, null, null, null, 48, null, null, null],
    leadWave: 'triangle',
    arpWave: 'sine',
    bassWave: 'sine',
    percussionEverySteps: 4,
  },
  // Ch.1 — ป่าฝนอบอุ่น (G Major Pentatonic)
  bgm_chapter_1: {
    lead: [67, null, 71, 74, 76, null, 74, 71, 69, null, 67, 64, 67, null, 71, null],
    arp: [55, 59, 62, 59, 52, 55, 59, 55, 57, 60, 64, 60, 50, 54, 57, 54],
    bass: [43, null, null, null, 40, null, null, null, 45, null, null, null, 38, null, null, null],
    leadWave: 'triangle',
    arpWave: 'sine',
    bassWave: 'sine',
    percussionEverySteps: 4,
  },
  // Ch.2 — ห้วงสมุทรคราม (D Dorian)
  bgm_chapter_2: {
    lead: [69, null, null, 72, 74, null, 72, null, 67, null, 69, null, 65, null, null, null],
    arp: [50, 57, 60, 65, 55, 59, 62, 67, 53, 57, 60, 65, 50, 55, 59, 62],
    bass: [38, null, null, null, 43, null, null, null, 41, null, null, null, 38, null, null, null],
    leadWave: 'sine',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 4,
  },
  // Ch.3 — หุบเขาภูเขาไฟ (E Phrygian)
  bgm_chapter_3: {
    lead: [64, null, 65, 67, 71, null, 67, 65, 64, null, 62, 64, 65, null, 64, null],
    arp: [52, 55, 59, 55, 53, 57, 60, 57, 50, 53, 57, 53, 52, 55, 59, 55],
    bass: [40, null, 40, null, 41, null, 41, null, 38, null, 38, null, 40, null, null, null],
    leadWave: 'triangle',
    arpWave: 'triangle',
    bassWave: 'sawtooth',
    percussionEverySteps: 2,
  },
  // Ch.4 — ขุมนรกทาร์ทารัส (C Harmonic Minor)
  bgm_chapter_4: {
    lead: [60, null, 63, 67, 68, null, 67, 63, 62, null, 59, 62, 60, null, null, null],
    arp: [48, 51, 55, 51, 44, 48, 51, 48, 43, 47, 50, 47, 48, 51, 55, 51],
    bass: [36, null, null, null, 32, null, null, null, 31, null, null, null, 36, null, null, null],
    leadWave: 'sine',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 4,
  },
  // Ch.5 — เหมืองคริสตัลแดง (F Minor)
  bgm_chapter_5: {
    lead: [65, null, 68, 72, 70, null, 68, 67, 65, null, 63, 65, 67, null, 65, null],
    arp: [53, 56, 60, 56, 51, 55, 58, 55, 49, 53, 56, 53, 48, 53, 55, 53],
    bass: [41, null, 41, null, 39, null, 39, null, 37, null, 37, null, 36, null, 41, null],
    leadWave: 'triangle',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // Ch.6 — ทะเลทรายสุริยคราส (D Phrygian Dominant)
  bgm_chapter_6: {
    lead: [62, 63, 66, null, 69, 66, 63, 62, 60, 62, 63, null, 66, 63, 62, null],
    arp: [50, 54, 57, 54, 51, 55, 58, 55, 48, 51, 55, 51, 50, 54, 57, 54],
    bass: [38, null, 38, null, 39, null, 39, null, 36, null, 36, null, 38, null, null, null],
    leadWave: 'triangle',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // Ch.7 — ดินแดนลอยฟ้าพายุอัสนี (A Minor / Lydian Lift)
  bgm_chapter_7: {
    lead: [69, null, 72, 76, 79, null, 76, 74, 72, null, 71, 74, 76, null, 72, null],
    arp: [57, 60, 64, 69, 53, 57, 60, 65, 55, 59, 62, 67, 52, 55, 59, 64],
    bass: [45, null, 45, null, 41, null, 41, null, 43, null, 43, null, 40, null, 45, null],
    leadWave: 'triangle',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // Ch.8 — นครเยือกแข็ง (B Minor Music-Box)
  bgm_chapter_8: {
    lead: [71, null, 74, 78, 76, null, 74, null, 73, null, 71, 69, 71, null, null, null],
    arp: [59, 62, 66, 71, 55, 59, 62, 67, 54, 58, 61, 66, 59, 62, 66, 71],
    bass: [47, null, null, null, 43, null, null, null, 42, null, null, null, 47, null, null, null],
    leadWave: 'sine',
    arpWave: 'sine',
    bassWave: 'sine',
    percussionEverySteps: 4,
  },
  // Ch.9 — ระเบียงกระจกเงาแห่งสุญญากาศ (F# Minor Ethereal)
  bgm_chapter_9: {
    lead: [66, null, 69, 73, 76, null, 73, 71, 69, null, 68, 71, 66, null, 73, null],
    arp: [54, 57, 61, 66, 52, 56, 59, 64, 50, 54, 57, 62, 49, 53, 56, 61],
    bass: [42, null, null, 42, 40, null, null, 40, 38, null, null, 38, 37, null, 42, null],
    leadWave: 'sine',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 4,
  },
  // Ch.10 — บัลลังก์ใจกลางสุญญากาศ (E Harmonic Minor Grand Finale)
  bgm_chapter_10: {
    lead: [64, null, 67, 71, 72, null, 71, 67, 66, null, 63, 66, 64, null, 71, 76],
    arp: [52, 55, 59, 64, 48, 52, 55, 60, 47, 51, 54, 59, 52, 55, 59, 64],
    bass: [40, null, 40, null, 36, null, 36, null, 35, null, 35, null, 40, null, 47, null],
    leadWave: 'sawtooth',
    arpWave: 'triangle',
    bassWave: 'sawtooth',
    percussionEverySteps: 2,
  },
  // Ch.11 — ป่าฝนหมอกสุญญากาศ (D Dorian Dark Mist)
  bgm_chapter_11: {
    lead: [62, null, 65, 69, 71, null, 69, 65, 64, null, 62, 65, 60, null, 62, null],
    arp: [50, 53, 57, 62, 48, 52, 55, 60, 46, 50, 53, 58, 45, 48, 52, 57],
    bass: [38, null, null, 38, 36, null, null, 36, 34, null, null, 34, 33, null, 38, null],
    leadWave: 'triangle',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 4,
  },
  // Ch.12 — นครต้องสาปใต้ห้วงสมุทร (C Minor Abyssal)
  bgm_chapter_12: {
    lead: [60, null, 63, 67, 68, null, 67, 62, 60, null, 58, 62, 55, null, 60, null],
    arp: [48, 51, 55, 60, 44, 48, 51, 56, 46, 50, 53, 58, 43, 47, 50, 55],
    bass: [36, null, null, null, 32, null, null, null, 34, null, null, null, 31, null, 36, null],
    leadWave: 'sine',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 8,
  },
  // Ch.13 — ดินแดนแม็กม่าปะทุนิรันดร์ (E Phrygian Molten)
  bgm_chapter_13: {
    lead: [64, null, 65, 68, 71, null, 68, 65, 64, null, 62, 64, 65, null, 64, null],
    arp: [52, 56, 59, 64, 53, 56, 60, 65, 50, 53, 57, 62, 52, 56, 59, 64],
    bass: [40, null, 40, null, 41, null, 41, null, 38, null, 38, null, 40, null, 40, null],
    leadWave: 'sawtooth',
    arpWave: 'triangle',
    bassWave: 'sawtooth',
    percussionEverySteps: 4,
  },
  // Ch.14 — โรงงานอุตสาหกรรมประหลาดใต้พิภพ (A Minor Clockwork)
  bgm_chapter_14: {
    lead: [69, 72, null, 76, 75, 72, 71, 69, 68, null, 71, 74, 72, 71, 69, null],
    arp: [57, 60, 64, 60, 56, 59, 62, 59, 53, 57, 60, 57, 52, 56, 59, 56],
    bass: [45, null, 52, null, 44, null, 50, null, 41, null, 48, null, 40, null, 47, null],
    leadWave: 'square',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // Ch.15 — โรงไฟฟ้าพายุอัสนีสุญญากาศ (G Minor High-Voltage)
  bgm_chapter_15: {
    lead: [67, null, 70, 74, 77, null, 74, 70, 72, null, 75, 74, 70, null, 67, null],
    arp: [55, 58, 62, 67, 53, 57, 60, 65, 51, 55, 58, 63, 50, 54, 57, 62],
    bass: [43, null, 43, 55, 41, null, 41, 53, 39, null, 39, 51, 38, null, 50, null],
    leadWave: 'sawtooth',
    arpWave: 'square',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // Ch.16 — โรงงานทดลองเพาะเชื้อดัดแปลงพันธุกรรม (F# Minor Bio-Lab)
  bgm_chapter_16: {
    lead: [66, null, 67, 70, 73, null, 70, 67, 66, null, 64, 66, 61, null, 66, null],
    arp: [54, 57, 61, 66, 52, 55, 59, 64, 50, 54, 57, 62, 49, 53, 56, 61],
    bass: [42, null, null, 42, 40, null, null, 40, 38, null, null, 38, 37, null, 42, null],
    leadWave: 'sine',
    arpWave: 'triangle',
    bassWave: 'sine',
    percussionEverySteps: 4,
  },
  // Ch.17 — สุสานแช่แข็งแห่งอาร์กเตติกส์ (C# Minor Arctic)
  bgm_chapter_17: {
    lead: [73, null, 76, 80, 78, null, 76, 75, 73, null, 71, 75, 73, null, 68, null],
    arp: [61, 64, 68, 73, 59, 63, 66, 71, 57, 61, 64, 69, 56, 60, 63, 68],
    bass: [37, null, null, null, 35, null, null, null, 33, null, null, null, 32, null, 37, null],
    leadWave: 'sine',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 8,
  },
  // Ch.18 — ดินแดนผลึก 12 ธาตุอโคจร (B Lydian Crystalline)
  bgm_chapter_18: {
    lead: [71, 75, 78, null, 82, 78, 75, 73, 71, 75, 77, null, 80, 78, 75, null],
    arp: [59, 63, 66, 71, 58, 61, 65, 70, 56, 59, 63, 68, 54, 58, 61, 66],
    bass: [47, null, 54, null, 46, null, 53, null, 44, null, 51, null, 42, null, 49, null],
    leadWave: 'triangle',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 4,
  },
  // Ch.19 — ห้วงมิติแห่งความทรงจำ (Eb Major / C Minor Nostalgic)
  bgm_chapter_19: {
    lead: [75, null, 74, 72, 70, null, 67, null, 68, null, 70, 72, 74, null, 72, null],
    arp: [51, 55, 58, 63, 48, 51, 55, 60, 44, 48, 51, 56, 46, 50, 53, 58],
    bass: [39, null, null, null, 36, null, null, null, 32, null, null, null, 34, null, null, null],
    leadWave: 'sine',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 8,
  },
  // Ch.20 — บัลลังก์ความว่างเปล่า (D Harmonic Minor Apocalyptic)
  bgm_chapter_20: {
    lead: [62, null, 65, 69, 70, null, 69, 65, 64, null, 61, 64, 62, null, 69, 74],
    arp: [50, 53, 57, 62, 46, 50, 53, 58, 45, 49, 52, 57, 50, 53, 57, 62],
    bass: [38, null, 38, null, 34, null, 34, null, 33, null, 33, null, 38, null, 45, null],
    leadWave: 'sawtooth',
    arpWave: 'triangle',
    bassWave: 'sawtooth',
    percussionEverySteps: 4,
  },
  // A Dorian — ป่าฝนชนเผ่า สดใส ตื่นเต้น
  bgm_battle_ch1_forest: {
    lead: [69, null, 72, 74, 76, null, 74, 72, 71, null, 67, 71, 69, null, 64, 67],
    arp: [57, 60, 64, 60, 57, 60, 64, 60, 55, 59, 62, 59, 57, 60, 64, 60],
    bass: [45, null, 45, null, 48, null, 45, null, 43, null, 43, null, 45, null, 40, null],
    leadWave: 'triangle',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // C Minor — ลึกลับ ใต้น้ำ กังวาน
  bgm_battle_ch2_ocean: {
    lead: [72, null, null, 75, 74, null, 70, null, 68, null, 72, null, 67, null, null, null],
    arp: [60, 63, 67, 72, 58, 62, 65, 70, 56, 60, 63, 68, 55, 59, 62, 67],
    bass: [36, null, null, 36, 34, null, null, 34, 32, null, null, 32, 31, null, 38, null],
    leadWave: 'sine',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 4,
  },
  // E Phrygian Dominant — ภูเขาไฟเดือด ดุดัน เร่งเร้า
  bgm_battle_ch3_volcano: {
    lead: [64, 65, 68, null, 71, 68, 65, 64, 62, 64, 65, null, 68, 65, 64, null],
    arp: [52, 56, 59, 56, 52, 56, 59, 56, 50, 53, 57, 53, 52, 56, 59, 56],
    bass: [40, 40, null, 40, 41, 41, null, 41, 38, 38, null, 38, 40, null, 44, null],
    leadWave: 'sawtooth',
    arpWave: 'triangle',
    bassWave: 'sawtooth',
    percussionEverySteps: 2,
  },
  // D Minor Gothic — ศึกทาร์ทารัสใต้พิภพ กดดัน ลึกลับ
  bgm_battle_ch4_tartarus: {
    lead: [62, null, 65, 69, 70, 69, 65, 64, 62, null, 61, 64, 69, null, 65, 62],
    arp: [50, 53, 57, 62, 46, 50, 53, 58, 45, 49, 52, 57, 50, 53, 57, 62],
    bass: [38, null, 38, 38, 34, null, 34, 34, 33, null, 33, 37, 38, null, 45, null],
    leadWave: 'sawtooth',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // F# Minor — ศึกเหมืองคริสตัลแดง หนักแน่น กระแทกจังหวะ
  bgm_battle_ch5_mines: {
    lead: [66, 66, 69, null, 73, 71, 69, 66, 64, 66, 68, null, 71, 69, 66, null],
    arp: [54, 57, 61, 57, 52, 56, 59, 56, 50, 54, 57, 54, 49, 53, 56, 53],
    bass: [42, 42, null, 42, 40, 40, null, 40, 38, 38, null, 38, 37, null, 42, null],
    leadWave: 'square',
    arpWave: 'triangle',
    bassWave: 'sawtooth',
    percussionEverySteps: 2,
  },
  // A Harmonic Minor — ศึกทะเลทรายสุริยคราส พลิ้วไหวและร้อนแรง
  bgm_battle_ch6_desert: {
    lead: [69, null, 70, 73, 76, 73, 70, 69, 67, 69, 70, null, 73, 70, 69, null],
    arp: [57, 61, 64, 69, 58, 62, 65, 70, 55, 58, 62, 67, 57, 61, 64, 69],
    bass: [45, null, 45, 45, 46, null, 46, 45, 43, null, 43, 46, 45, null, 40, null],
    leadWave: 'triangle',
    arpWave: 'sine',
    bassWave: 'sawtooth',
    percussionEverySteps: 2,
  },
  // G Minor — ศึกป้อมเวหาพายุอัสนี ฉับไว ทะยานสูง
  bgm_battle_ch7_citadel: {
    lead: [67, 70, 74, null, 79, 77, 74, 70, 72, 74, 75, 74, 70, 69, 67, null],
    arp: [55, 58, 62, 67, 53, 57, 60, 65, 51, 55, 58, 63, 50, 54, 57, 62],
    bass: [43, 43, 55, 43, 41, 41, 53, 41, 39, 39, 51, 39, 38, 38, 50, 43],
    leadWave: 'sawtooth',
    arpWave: 'square',
    bassWave: 'triangle',
    percussionEverySteps: 1,
  },
  // C# Minor — ศึกมหานครเหมันต์ เยือกเย็น คมกริบ
  bgm_battle_ch8_frost: {
    lead: [73, null, 76, 80, 78, 76, 75, 73, 71, null, 75, 78, 76, 73, 71, null],
    arp: [61, 64, 68, 73, 59, 63, 66, 71, 57, 61, 64, 69, 56, 60, 63, 68],
    bass: [37, null, 49, 37, 35, null, 47, 35, 33, null, 45, 33, 32, null, 44, 37],
    leadWave: 'sine',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // B Phrygian — ศึกระเบียงมิติแตกร้าว แปลกประหลาด เร่งจังหวะ
  bgm_battle_ch9_void: {
    lead: [71, 72, 76, null, 78, 76, 72, 71, 69, 71, 72, 76, 74, 72, 71, null],
    arp: [59, 60, 66, 71, 57, 60, 64, 69, 55, 59, 62, 67, 54, 58, 61, 66],
    bass: [47, 47, null, 48, 45, 45, null, 47, 43, 43, null, 45, 42, 42, 47, null],
    leadWave: 'square',
    arpWave: 'sine',
    bassWave: 'sawtooth',
    percussionEverySteps: 2,
  },
  // E Harmonic Minor — ศึกแกนกลางสุญญากาศ ยิ่งใหญ่และดุเดือด
  bgm_battle_ch10_nexus: {
    lead: [76, 76, 79, 76, 75, null, 71, 75, 72, 71, 69, 67, 71, null, 75, 79],
    arp: [52, 55, 59, 64, 51, 54, 59, 63, 48, 52, 55, 60, 47, 51, 54, 59],
    bass: [40, 40, 52, 40, 39, 39, 51, 39, 36, 36, 48, 36, 35, 35, 47, 40],
    leadWave: 'sawtooth',
    arpWave: 'square',
    bassWave: 'sawtooth',
    percussionEverySteps: 1,
  },
  // Ch.11 Battle — ป่าฝนหมอกสุญญากาศ (D Minor Tribal Void)
  bgm_battle_ch11_rainforest: {
    lead: [69, null, 72, 74, 77, 74, 72, 69, 67, 69, 70, null, 74, 72, 69, null],
    arp: [50, 53, 57, 62, 48, 52, 55, 60, 46, 50, 53, 58, 45, 49, 52, 57],
    bass: [38, 38, null, 38, 36, 36, null, 36, 34, 34, null, 34, 33, null, 38, null],
    leadWave: 'triangle',
    arpWave: 'triangle',
    bassWave: 'sawtooth',
    percussionEverySteps: 2,
  },
  // Ch.12 Battle — นครต้องสาปใต้ห้วงสมุทร (C Minor Deep Pressure)
  bgm_battle_ch12_sunken: {
    lead: [72, null, 75, 79, 80, 79, 75, 74, 72, null, 70, 74, 75, 74, 72, null],
    arp: [48, 51, 55, 60, 44, 48, 51, 56, 46, 50, 53, 58, 43, 47, 50, 55],
    bass: [36, null, 48, 36, 32, null, 44, 32, 34, null, 46, 34, 31, null, 43, 36],
    leadWave: 'sine',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // Ch.13 Battle — ดินแดนแม็กม่าปะทุนิรันดร์ (E Phrygian Dominant Volcanic)
  bgm_battle_ch13_magma: {
    lead: [64, 65, 68, 71, 76, 71, 68, 65, 64, 65, 68, null, 71, 68, 65, 64],
    arp: [52, 56, 59, 64, 53, 57, 60, 65, 50, 53, 57, 62, 52, 56, 59, 64],
    bass: [40, 40, 52, 40, 41, 41, 53, 41, 38, 38, 50, 38, 40, 40, 44, 40],
    leadWave: 'sawtooth',
    arpWave: 'square',
    bassWave: 'sawtooth',
    percussionEverySteps: 1,
  },
  // Ch.14 Battle — โรงงานอุตสาหกรรมใต้พิภพ (A Minor Industrial Steampunk)
  bgm_battle_ch14_foundry: {
    lead: [69, 72, 76, 75, 76, 79, 76, 72, 71, 74, 77, 74, 72, 71, 69, null],
    arp: [57, 60, 64, 69, 56, 59, 62, 68, 53, 57, 60, 65, 52, 56, 59, 64],
    bass: [45, 45, 57, 45, 44, 44, 56, 44, 41, 41, 53, 41, 40, 40, 52, 45],
    leadWave: 'square',
    arpWave: 'triangle',
    bassWave: 'sawtooth',
    percussionEverySteps: 2,
  },
  // Ch.15 Battle — โรงไฟฟ้าพายุอัสนีสุญญากาศ (G Minor High-Voltage Rock)
  bgm_battle_ch15_powerplant: {
    lead: [79, 79, 82, 79, 77, 74, 77, 79, 75, 74, 72, 70, 74, null, 77, 79],
    arp: [55, 58, 62, 67, 53, 57, 60, 65, 51, 55, 58, 63, 50, 54, 57, 62],
    bass: [43, 43, 55, 43, 41, 41, 53, 41, 39, 39, 51, 39, 38, 38, 50, 43],
    leadWave: 'sawtooth',
    arpWave: 'square',
    bassWave: 'sawtooth',
    percussionEverySteps: 1,
  },
  // Ch.16 Battle — ห้องทดลองชีวภาพแห่งความมืดมิด (F# Minor Cyber-Gothic)
  bgm_battle_ch16_biolab: {
    lead: [78, 79, 82, 78, 76, 74, 73, 71, 73, 74, 78, 76, 73, 71, 70, 73],
    arp: [54, 57, 61, 66, 52, 55, 59, 64, 50, 54, 57, 62, 49, 53, 56, 61],
    bass: [42, 42, null, 42, 40, 40, null, 40, 38, 38, null, 38, 37, 37, 42, null],
    leadWave: 'square',
    arpWave: 'sawtooth',
    bassWave: 'sawtooth',
    percussionEverySteps: 1,
  },
  // Ch.17 Battle — สุสานแช่แข็งแห่งอาร์กเตติกส์ (C# Minor Nordic Blizzard)
  bgm_battle_ch17_arctic: {
    lead: [73, 76, 80, null, 85, 83, 80, 76, 78, 80, 81, 80, 76, 75, 73, null],
    arp: [61, 64, 68, 73, 59, 63, 66, 71, 57, 61, 64, 69, 56, 60, 63, 68],
    bass: [37, 37, 49, 37, 35, 35, 47, 35, 33, 33, 45, 33, 32, 32, 44, 37],
    leadWave: 'sawtooth',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 1,
  },
  // Ch.18 Battle — ดินแดนผลึก 12 ธาตุอโคจร (B Minor / Lydian Gauntlet)
  bgm_battle_ch18_crystal: {
    lead: [71, 74, 78, 81, 83, 81, 78, 74, 76, 78, 81, 83, 86, 83, 81, 78],
    arp: [59, 62, 66, 71, 57, 61, 64, 69, 55, 59, 62, 67, 54, 58, 61, 66],
    bass: [47, null, 54, 47, 45, null, 52, 45, 43, null, 50, 43, 42, null, 49, 47],
    leadWave: 'triangle',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // Ch.19 Battle — ห้วงมิติแห่งความทรงจำ (C Minor Heroic Nostalgia)
  bgm_battle_ch19_memories: {
    lead: [72, 74, 75, 79, 84, 82, 79, 75, 74, 75, 79, 82, 80, 79, 75, 74],
    arp: [48, 55, 60, 63, 46, 53, 58, 62, 44, 51, 56, 60, 43, 50, 55, 59],
    bass: [36, null, 48, 36, 34, null, 46, 34, 32, null, 44, 32, 31, null, 43, 35],
    leadWave: 'triangle',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // Ch.20 Battle — แนวป้องกันบัลลังก์ความว่างเปล่า (D Harmonic Minor Final March)
  bgm_battle_ch20_throne: {
    lead: [74, 74, 77, 81, 82, 81, 77, 76, 74, 77, 81, 85, 86, 81, 77, 76],
    arp: [50, 53, 57, 62, 46, 50, 53, 58, 45, 49, 52, 57, 50, 53, 57, 62],
    bass: [38, 38, 50, 38, 34, 34, 46, 34, 33, 33, 45, 33, 38, 38, 50, 45],
    leadWave: 'sawtooth',
    arpWave: 'square',
    bassWave: 'sawtooth',
    percussionEverySteps: 1,
  },
  // D Harmonic Minor — บอสใหญ่อลังการ กดดัน
  bgm_battle_boss: {
    lead: [74, 74, 77, 74, 73, null, 69, null, 70, 69, 67, 65, 69, null, 73, 76],
    arp: [50, 53, 57, 62, 49, 52, 57, 61, 46, 50, 53, 58, 45, 49, 52, 57],
    bass: [38, 38, 50, 38, 37, 37, 49, 37, 34, 34, 46, 34, 33, 33, 45, 37],
    leadWave: 'sawtooth',
    arpWave: 'square',
    bassWave: 'sawtooth',
    percussionEverySteps: 1,
  },
  // C Harmonic Minor — บอสสุดท้าย 10-10 ราชา Void มหากาพย์เร้าใจขั้นสุด
  bgm_battle_final_boss: {
    lead: [72, 75, 79, 80, 79, 75, 74, 71, 72, 79, 83, 84, 80, 79, 75, 74],
    arp: [48, 51, 55, 60, 47, 50, 55, 59, 44, 48, 51, 56, 43, 47, 50, 55],
    bass: [36, 36, 48, 36, 35, 35, 47, 35, 32, 32, 44, 32, 31, 31, 43, 35],
    leadWave: 'sawtooth',
    arpWave: 'square',
    bassWave: 'sawtooth',
    percussionEverySteps: 1,
  },
  // G Mixolydian — ลานประลองจำลอง กระฉับกระเฉง
  bgm_battle_sandbox: {
    lead: [67, null, 71, 74, 72, null, 69, 72, 67, null, 65, 67, 71, null, 74, null],
    arp: [55, 59, 62, 59, 53, 57, 60, 57, 55, 59, 62, 59, 50, 54, 57, 54],
    bass: [43, null, 43, null, 41, null, 41, null, 43, null, 43, null, 38, null, 42, null],
    leadWave: 'square',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // D Dorian / Heroic Tournament Fanfare — สังเวียน PvP 3v3 ฮึกเหิมเร้าใจ
  bgm_battle_pvp: {
    lead: [62, 69, null, 72, 74, null, 72, 69, 65, 69, null, 72, 76, 74, 72, null],
    arp: [50, 57, 62, 57, 53, 57, 60, 57, 55, 59, 62, 59, 57, 60, 64, 60],
    bass: [38, null, 38, 45, 41, null, 41, 45, 43, null, 43, 47, 45, null, 43, 40],
    leadWave: 'sawtooth',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 1,
  },
  // E Phrygian Dominant — บทเพลงโหมโจมตี (Ember Baton)
  bgm_wand_ember_baton: {
    lead: [76, 76, 79, 81, 79, 76, 74, 76, 79, 81, 83, 81, 79, 76, 79, 83],
    arp: [52, 56, 59, 64, 53, 57, 60, 65, 52, 56, 59, 64, 55, 59, 62, 67],
    bass: [40, 40, 52, 40, 41, 41, 53, 41, 40, 40, 52, 40, 43, 43, 55, 43],
    leadWave: 'sawtooth',
    arpWave: 'square',
    bassWave: 'sawtooth',
    percussionEverySteps: 1,
  },
  // F Major — บทเพลงฟื้นฟูชีวิต (Verdant Wand)
  bgm_wand_verdant_wand: {
    lead: [77, null, 76, 77, 81, null, 79, 77, 74, null, 76, 77, 72, null, 76, null],
    arp: [53, 57, 60, 65, 55, 58, 62, 67, 57, 60, 64, 69, 55, 60, 64, 67],
    bass: [41, null, 48, null, 43, null, 50, null, 45, null, 52, null, 48, null, 48, null],
    leadWave: 'triangle',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 4,
  },
  // D Major Heroic — บทเพลงตั้งรับปราการ (Aegis Scepter)
  bgm_wand_aegis_scepter: {
    lead: [74, null, 74, 78, 81, null, 79, 78, 76, null, 78, 81, 86, null, 81, null],
    arp: [50, 54, 57, 62, 55, 59, 62, 67, 57, 61, 64, 69, 50, 54, 57, 62],
    bass: [38, 38, null, 45, 43, 43, null, 50, 45, 45, null, 52, 38, 38, 45, 38],
    leadWave: 'sawtooth',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // C# Harmonic Minor — บทเพลงสะกดศัตรู (Arcane Tempo)
  bgm_wand_arcane_tempo: {
    lead: [73, 76, 80, 79, 76, null, 75, 76, 80, 84, 80, 76, 75, 73, 72, 73],
    arp: [49, 52, 56, 61, 48, 52, 56, 60, 49, 52, 56, 61, 47, 51, 56, 59],
    bass: [37, null, 49, null, 36, null, 48, null, 37, null, 49, null, 35, null, 47, null],
    leadWave: 'square',
    arpWave: 'sine',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // G Major Symphonic — ซิมโฟนีวาทยากร (Harmony Conductor)
  bgm_wand_harmony_conductor: {
    lead: [79, null, 83, 86, 84, 83, 81, 79, 81, null, 84, 88, 86, 83, 81, 83],
    arp: [55, 59, 62, 67, 60, 64, 67, 72, 57, 60, 64, 69, 54, 57, 62, 66],
    bass: [43, null, 50, null, 48, null, 55, null, 45, null, 52, null, 42, null, 50, null],
    leadWave: 'triangle',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
  // A Lydian Crystalline — บทเพลงพ้องธาตุนิรันดร์ (Elemental Prism)
  bgm_wand_elemental_prism: {
    lead: [81, 85, 88, 87, 85, 81, 83, 85, 88, 92, 88, 85, 87, 85, 83, 81],
    arp: [57, 61, 64, 69, 59, 63, 66, 71, 61, 64, 68, 73, 59, 64, 68, 71],
    bass: [45, null, 52, null, 47, null, 54, null, 49, null, 56, null, 47, null, 52, null],
    leadWave: 'sine',
    arpWave: 'triangle',
    bassWave: 'triangle',
    percussionEverySteps: 2,
  },
};

const WAND_BGM_TRACK_MAP: Readonly<Record<string, BgmTrackId>> = {
  ember_baton: 'bgm_wand_ember_baton',
  verdant_wand: 'bgm_wand_verdant_wand',
  aegis_scepter: 'bgm_wand_aegis_scepter',
  arcane_tempo: 'bgm_wand_arcane_tempo',
  harmony_conductor: 'bgm_wand_harmony_conductor',
  elemental_prism: 'bgm_wand_elemental_prism',
};

/** แปลง WandId เป็นรหัสแทร็กบทเพลงประจำไม้กายสิทธิ์ */
export function getWandBgmTrackId(wandId?: string | null): BgmTrackId | null {
  if (!wandId) return null;
  return WAND_BGM_TRACK_MAP[wandId] ?? null;
}

/**
 * แปลงหมายเลขบท (1–20) เป็นรหัสแทร็กดนตรีประจำบท
 */
export function getChapterThemeTrackId(chapter: number): BgmTrackId {
  const clamped = Math.max(1, Math.min(20, Math.floor(chapter || 1)));
  return `bgm_chapter_${clamped}` as BgmTrackId;
}

/**
 * เลือกเพลงพื้นหลังตามบทล่าสุดที่ผู้เล่นปลดล็อก
 * - หากอัปโหลดไฟล์ดนตรีประจำบทนั้นแล้ว จะเล่นเพลงประจำบททันที
 * - หากยังไม่ได้อัปโหลดบทนั้น จะใช้ bgm_hub_sanctuary แทนชั่วคราวเพื่อไม่ให้เสียงขาดตอน
 */
export function resolveChapterHubBgmTrack(latestUnlockedChapter: number): BgmTrackId {
  const chapterTrack = getChapterThemeTrackId(latestUnlockedChapter);
  if (audioManager.hasCustomTrack(chapterTrack)) {
    return chapterTrack;
  }
  if (audioManager.hasCustomTrack('bgm_hub_sanctuary')) {
    return 'bgm_hub_sanctuary';
  }
  return chapterTrack;
}

const CHAPTER_BATTLE_TRACKS: readonly BgmTrackId[] = [
  'bgm_battle_ch1_forest',
  'bgm_battle_ch2_ocean',
  'bgm_battle_ch3_volcano',
  'bgm_battle_ch4_tartarus',
  'bgm_battle_ch5_mines',
  'bgm_battle_ch6_desert',
  'bgm_battle_ch7_citadel',
  'bgm_battle_ch8_frost',
  'bgm_battle_ch9_void',
  'bgm_battle_ch10_nexus',
  'bgm_battle_ch11_rainforest',
  'bgm_battle_ch12_sunken',
  'bgm_battle_ch13_magma',
  'bgm_battle_ch14_foundry',
  'bgm_battle_ch15_powerplant',
  'bgm_battle_ch16_biolab',
  'bgm_battle_ch17_arctic',
  'bgm_battle_ch18_crystal',
  'bgm_battle_ch19_memories',
  'bgm_battle_ch20_throne',
];

/**
 * แปลงหมายเลขบท (1–20) เป็นรหัสแทร็กดนตรีฉากต่อสู้ประจำบทนั้น
 */
export function getChapterBattleTrackId(chapter: number): BgmTrackId {
  const idx = Math.max(0, Math.min(CHAPTER_BATTLE_TRACKS.length - 1, Math.floor(chapter || 1) - 1));
  return CHAPTER_BATTLE_TRACKS[idx];
}

/**
 * ตัดสินใจเลือกเพลง BGM สำหรับฉากต่อสู้จากบริบทของด่าน
 */
export function resolveStageBgmTrack(context: StageBgmContext = {}): BgmTrackId {
  if (context.battleSource === 'pvp') {
    return 'bgm_battle_pvp';
  }
  if (context.battleSource === 'sandbox') {
    return 'bgm_battle_sandbox';
  }
  const stageId = context.stageId || '';
  const normalizedStageId = stageId.toLowerCase();
  const isFinalBossStage =
    normalizedStageId === 'stage_10_10' ||
    normalizedStageId === 'ch10-10' ||
    normalizedStageId === '10-10' ||
    normalizedStageId === 'stage_20_10' ||
    normalizedStageId === 'ch20-10' ||
    normalizedStageId === '20-10' ||
    ((context.chapter === 10 || context.chapter === 20) &&
      (normalizedStageId.endsWith('_10') || normalizedStageId.endsWith('-10')));
  if (isFinalBossStage) {
    return 'bgm_battle_final_boss';
  }
  // บทที่ 18 (12 ธาตุอโคจร ไม่มีบอส) และบทที่ 19 (ห้วงมิติแห่งความทรงจำ) ใช้เพลงประจำบทเฉพาะเว้นแต่ระบุ isBoss
  const isSpecialGauntletChapter = context.chapter === 18 || context.chapter === 19;
  const isBossStage =
    Boolean(context.isBoss) ||
    (!isSpecialGauntletChapter &&
      (stageId.endsWith('_5') ||
        stageId.endsWith('_10') ||
        stageId.endsWith('-5') ||
        stageId.endsWith('-10')));
  if (isBossStage) {
    return 'bgm_battle_boss';
  }
  return getChapterBattleTrackId(context.chapter ?? 1);
}

/**
 * แปลงรหัสธาตุหรือสายวิชาสกิลเป็นรหัสเสียง SfxId
 */
export function resolveElementSkillSfx(elementOrBranch?: string): SfxId {
  switch ((elementOrBranch || '').toLowerCase()) {
    case 'fire':
      return 'sfx_skill_fire';
    case 'water':
      return 'sfx_skill_water';
    case 'wind':
      return 'sfx_skill_wind';
    case 'lightning':
    case 'electric':
      return 'sfx_skill_lightning';
    case 'ice':
      return 'sfx_skill_ice';
    case 'plant':
      return 'sfx_skill_plant';
    case 'earth':
      return 'sfx_skill_earth';
    case 'poison':
      return 'sfx_skill_poison';
    case 'psychic':
      return 'sfx_skill_psychic';
    case 'metal':
      return 'sfx_skill_metal';
    case 'light':
      return 'sfx_skill_light';
    case 'dark':
      return 'sfx_skill_dark';
    case 'martial':
      return 'sfx_skill_martial';
    case 'defense':
      return 'sfx_skill_defense';
    case 'medical':
      return 'sfx_skill_medical';
    case 'trick':
    case 'secret':
    case 'resonance':
    case 'catalyst':
      return 'sfx_skill_trick';
    default:
      return 'sfx_hit_normal';
  }
}

export type AudioSettingsListener = (settings: AudioSettings) => void;

export type AudioSlotCategory = 'bgm' | 'sfx';

export interface AudioManifestEntry {
  id: BgmTrackId | SfxId;
  category: AudioSlotCategory;
  url: string;
  fileName: string;
  ext: string;
  volumeScale: number;
  sizeBytes?: number;
  updatedAt?: string;
}

export interface AudioManifestFile {
  version: number;
  tracks: Partial<Record<BgmTrackId | SfxId, AudioManifestEntry>>;
}

export type AudioSlotGroup =
  | 'bgm_chapters'
  | 'bgm_stages'
  | 'bgm_wands'
  | 'sfx_ui'
  | 'sfx_combat'
  | 'sfx_elements'
  | 'sfx_branches'
  | 'sfx_ultimate_status'
  | 'sfx_result_progress'
  | 'sfx_workshop';

export interface AudioSlotInfo {
  id: BgmTrackId | SfxId;
  kind: AudioSlotCategory;
  group: AudioSlotGroup;
  groupLabel: string;
  title: string;
  description: string;
  keywords: string[];
}

export const ALL_AUDIO_SLOTS: AudioSlotInfo[] = [
  // BGM: ดนตรีประจำบท (20 บท — เล่นอัตโนมัติตามบทล่าสุดของผู้เล่น)
  {
    id: 'bgm_chapter_1',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 1: ป่าฝนต้นกำเนิดวิญญาณ',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 1 (The Primordial Rainforest)',
    keywords: ['bgm_chapter_1', 'chapter_1', 'ch1_theme', 'rainforest_theme'],
  },
  {
    id: 'bgm_chapter_2',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 2: ห้วงสมุทรครามไร้ก้นบึ้ง',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 2 (The Abyssal Ocean)',
    keywords: ['bgm_chapter_2', 'chapter_2', 'ch2_theme', 'ocean_theme'],
  },
  {
    id: 'bgm_chapter_3',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 3: หุบเขาภูเขาไฟอัคนีพิโรธ',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 3 (The Emberforge Caldera)',
    keywords: ['bgm_chapter_3', 'chapter_3', 'ch3_theme', 'volcano_theme', 'caldera'],
  },
  {
    id: 'bgm_chapter_4',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 4: ขุมนรกใต้พิภพทาร์ทารัส',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 4 (Abyss of Tartarus)',
    keywords: ['bgm_chapter_4', 'chapter_4', 'ch4', 'tartarus', 'underworld'],
  },
  {
    id: 'bgm_chapter_5',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 5: เหมืองคริสตัลแดงบรรพกาล',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 5 (Crimson Crystal Mines)',
    keywords: ['bgm_chapter_5', 'chapter_5', 'ch5', 'crimson', 'mines', 'quarry'],
  },
  {
    id: 'bgm_chapter_6',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 6: ทะเลทรายสุริยคราสทมิฬ',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 6 (Sunscorched Void Dunes)',
    keywords: ['bgm_chapter_6', 'chapter_6', 'ch6', 'desert', 'dunes', 'pyramid'],
  },
  {
    id: 'bgm_chapter_7',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 7: ดินแดนลอยฟ้าพายุอัสนี Void',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 7 (Floating Storm Citadel)',
    keywords: ['bgm_chapter_7', 'chapter_7', 'ch7', 'floating', 'citadel', 'storm', 'sky'],
  },
  {
    id: 'bgm_chapter_8',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 8: นครเยือกแข็งแห่งความว่างเปล่า',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 8 (Frostbound Void City)',
    keywords: ['bgm_chapter_8', 'chapter_8', 'ch8', 'frost', 'frostbound', 'snow', 'winter'],
  },
  {
    id: 'bgm_chapter_9',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 9: ระเบียงกระจกเงาแห่งสุญญากาศ',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 9 (Shattered Void Corridor)',
    keywords: ['bgm_chapter_9', 'chapter_9', 'ch9', 'mirror', 'corridor', 'shattered'],
  },
  {
    id: 'bgm_chapter_10',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 10: บัลลังก์ใจกลางสุญญากาศ',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 10 (The Hollow Nexus)',
    keywords: ['bgm_chapter_10', 'chapter_10', 'ch10', 'hollow', 'nexus', 'void_king'],
  },
  {
    id: 'bgm_chapter_11',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 11: ป่าฝนหมอกสุญญากาศ',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 11 (The Void-Misted Rainforest)',
    keywords: ['bgm_chapter_11', 'chapter_11', 'ch11', 'void_rainforest', 'misted_rainforest'],
  },
  {
    id: 'bgm_chapter_12',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 12: นครต้องสาปใต้ห้วงสมุทร',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 12 (The Sunken Cursed Abyssal City)',
    keywords: ['bgm_chapter_12', 'chapter_12', 'ch12', 'sunken_city', 'atlantis', 'abyssal_city'],
  },
  {
    id: 'bgm_chapter_13',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 13: ดินแดนแม็กม่าปะทุนิรันดร์',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 13 (The Eternal Erupting Magma Caldera)',
    keywords: ['bgm_chapter_13', 'chapter_13', 'ch13', 'magma_caldera', 'eternal_magma'],
  },
  {
    id: 'bgm_chapter_14',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 14: โรงงานอุตสาหกรรมประหลาดใต้พิภพ',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 14 (The Subterranean Arcane Foundry)',
    keywords: ['bgm_chapter_14', 'chapter_14', 'ch14', 'foundry', 'factory', 'steampunk'],
  },
  {
    id: 'bgm_chapter_15',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 15: โรงไฟฟ้าพายุอัสนีสุญญากาศ',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 15 (The Void-Storm Power Plant)',
    keywords: ['bgm_chapter_15', 'chapter_15', 'ch15', 'powerplant', 'tesla', 'turbine'],
  },
  {
    id: 'bgm_chapter_16',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 16: โรงงานทดลองเพาะเชื้อดัดแปลงพันธุกรรม',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 16 (The Abyssal Bio-Genetics Laboratory)',
    keywords: ['bgm_chapter_16', 'chapter_16', 'ch16', 'biolab', 'genetics', 'laboratory'],
  },
  {
    id: 'bgm_chapter_17',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 17: สุสานแช่แข็งแห่งอาร์กเตติกส์',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 17 (The Cryogenic Arctic Necropolis)',
    keywords: ['bgm_chapter_17', 'chapter_17', 'ch17', 'arctic', 'cryogenic', 'necropolis'],
  },
  {
    id: 'bgm_chapter_18',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 18: ดินแดนผลึก 12 ธาตุอโคจร',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 18 (The 12-Elemental Cursed Crystal Convergence)',
    keywords: ['bgm_chapter_18', 'chapter_18', 'ch18', '12elements', 'crystal_convergence'],
  },
  {
    id: 'bgm_chapter_19',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 19: ห้วงมิติแห่งความทรงจำ',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 19 (The Ethereal Rift of Memories)',
    keywords: ['bgm_chapter_19', 'chapter_19', 'ch19', 'memory_rift', 'memories'],
  },
  {
    id: 'bgm_chapter_20',
    kind: 'bgm',
    group: 'bgm_chapters',
    groupLabel: 'ดนตรีประจำบท (บทที่ 1–20)',
    title: 'Chapter 20: บัลลังก์ความว่างเปล่า (ศึกตัดสินสุดท้าย)',
    description: 'ดนตรีพื้นหลังเมื่ออยู่ในบทที่ 20 (The Throne of Emptiness: Final Reckoning)',
    keywords: ['bgm_chapter_20', 'chapter_20', 'ch20', 'throne_of_emptiness', 'final_reckoning'],
  },

  // BGM: ฉากหลัก & ฉากต่อสู้ (13)
  {
    id: 'bgm_hub_sanctuary',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Hub Sanctuary Theme',
    description: 'เพลงพื้นหลังหน้าค่ายสัตว์เลี้ยง โรงฟักไข่ และคลังสกิล',
    keywords: ['hub', 'sanctuary', 'town', 'camp', 'home', 'menu'],
  },
  {
    id: 'bgm_battle_ch1_forest',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 1 Primordial Forest',
    description: 'เพลงต่อสู้ด่านป่าดึกดำบรรพ์ (Chapter 1)',
    keywords: ['bgm_battle_ch1', 'battle_ch1', 'ch1', 'chapter1', 'forest', 'jungle', 'woods'],
  },
  {
    id: 'bgm_battle_ch2_ocean',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 2 Abyssal Ocean',
    description: 'เพลงต่อสู้ด่านมหาสมุทรลึก (Chapter 2)',
    keywords: ['bgm_battle_ch2', 'battle_ch2', 'ch2', 'chapter2', 'ocean', 'sea', 'abyss', 'underwater'],
  },
  {
    id: 'bgm_battle_ch3_volcano',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 3 Volcanic Caldera',
    description: 'เพลงต่อสู้ด่านภูเขาไฟลาวา (Chapter 3)',
    keywords: ['bgm_battle_ch3', 'battle_ch3', 'ch3', 'chapter3', 'volcano', 'caldera', 'lava', 'magma'],
  },
  {
    id: 'bgm_battle_ch4_tartarus',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 4 Tartarus Underworld',
    description: 'เพลงต่อสู้ด่านขุมนรกใต้พิภพทาร์ทารัส (Chapter 4)',
    keywords: ['bgm_battle_ch4', 'battle_ch4', 'ch4_battle', 'tartarus_battle', 'underworld_battle'],
  },
  {
    id: 'bgm_battle_ch5_mines',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 5 Crimson Crystal Mines',
    description: 'เพลงต่อสู้ด่านเหมืองคริสตัลแดง (Chapter 5)',
    keywords: ['bgm_battle_ch5', 'battle_ch5', 'ch5_battle', 'mines_battle', 'crimson_battle'],
  },
  {
    id: 'bgm_battle_ch6_desert',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 6 Sunscorched Void Dunes',
    description: 'เพลงต่อสู้ด่านทะเลทรายสุริยคราส (Chapter 6)',
    keywords: ['bgm_battle_ch6', 'battle_ch6', 'ch6_battle', 'desert_battle', 'dunes_battle'],
  },
  {
    id: 'bgm_battle_ch7_citadel',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 7 Floating Storm Citadel',
    description: 'เพลงต่อสู้ด่านป้อมเวหาพายุอัสนี (Chapter 7)',
    keywords: ['bgm_battle_ch7', 'battle_ch7', 'ch7_battle', 'citadel_battle', 'storm_battle'],
  },
  {
    id: 'bgm_battle_ch8_frost',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 8 Frostbound Void City',
    description: 'เพลงต่อสู้ด่านมหานครเหมันต์เยือกแข็ง (Chapter 8)',
    keywords: ['bgm_battle_ch8', 'battle_ch8', 'ch8_battle', 'frost_battle', 'ice_battle'],
  },
  {
    id: 'bgm_battle_ch9_void',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 9 Shattered Void Corridor',
    description: 'เพลงต่อสู้ด่านระเบียงกระจกเงาแห่งสุญญากาศ (Chapter 9)',
    keywords: ['bgm_battle_ch9', 'battle_ch9', 'ch9_battle', 'void_battle', 'corridor_battle'],
  },
  {
    id: 'bgm_battle_ch10_nexus',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 10 Hollow Nexus',
    description: 'เพลงต่อสู้ด่านแกนกลางสุญญากาศ (Chapter 10)',
    keywords: ['bgm_battle_ch10', 'battle_ch10', 'ch10_battle', 'nexus_battle', 'hollow_battle'],
  },
  {
    id: 'bgm_battle_ch11_rainforest',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 11 Void-Misted Rainforest',
    description: 'เพลงต่อสู้ด่านป่าฝนหมอกสุญญากาศ (Chapter 11)',
    keywords: ['bgm_battle_ch11', 'battle_ch11', 'ch11_battle', 'rainforest_battle', 'misted_battle'],
  },
  {
    id: 'bgm_battle_ch12_sunken',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 12 Sunken Abyssal City',
    description: 'เพลงต่อสู้ด่านนครต้องสาปใต้ห้วงสมุทร (Chapter 12)',
    keywords: ['bgm_battle_ch12', 'battle_ch12', 'ch12_battle', 'sunken_battle', 'abyssal_battle'],
  },
  {
    id: 'bgm_battle_ch13_magma',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 13 Eternal Magma Caldera',
    description: 'เพลงต่อสู้ด่านดินแดนแม็กม่าปะทุนิรันดร์ (Chapter 13)',
    keywords: ['bgm_battle_ch13', 'battle_ch13', 'ch13_battle', 'magma_battle', 'caldera_battle'],
  },
  {
    id: 'bgm_battle_ch14_foundry',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 14 Subterranean Foundry',
    description: 'เพลงต่อสู้ด่านโรงงานอุตสาหกรรมใต้พิภพ (Chapter 14)',
    keywords: ['bgm_battle_ch14', 'battle_ch14', 'ch14_battle', 'foundry_battle', 'factory_battle'],
  },
  {
    id: 'bgm_battle_ch15_powerplant',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 15 Void-Storm Power Plant',
    description: 'เพลงต่อสู้ด่านโรงไฟฟ้าพายุอัสนีสุญญากาศ (Chapter 15)',
    keywords: ['bgm_battle_ch15', 'battle_ch15', 'ch15_battle', 'powerplant_battle', 'tesla_battle'],
  },
  {
    id: 'bgm_battle_ch16_biolab',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 16 Abyssal Bio-Lab',
    description: 'เพลงต่อสู้ด่านโรงงานทดลองเพาะเชื้อดัดแปลงพันธุกรรม (Chapter 16)',
    keywords: ['bgm_battle_ch16', 'battle_ch16', 'ch16_battle', 'biolab_battle', 'genetics_battle'],
  },
  {
    id: 'bgm_battle_ch17_arctic',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 17 Cryogenic Arctic Necropolis',
    description: 'เพลงต่อสู้ด่านสุสานแช่แข็งแห่งอาร์กเตติกส์ (Chapter 17)',
    keywords: ['bgm_battle_ch17', 'battle_ch17', 'ch17_battle', 'arctic_battle', 'cryo_battle'],
  },
  {
    id: 'bgm_battle_ch18_crystal',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 18 12-Elemental Crystal Realm',
    description: 'เพลงต่อสู้ด่านดินแดนผลึก 12 ธาตุอโคจร (Chapter 18)',
    keywords: ['bgm_battle_ch18', 'battle_ch18', 'ch18_battle', 'crystal_battle', '12elements_battle'],
  },
  {
    id: 'bgm_battle_ch19_memories',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 19 Ethereal Rift of Memories',
    description: 'เพลงต่อสู้ด่านห้วงมิติแห่งความทรงจำ (Chapter 19)',
    keywords: ['bgm_battle_ch19', 'battle_ch19', 'ch19_battle', 'memories_battle', 'memory_rift_battle'],
  },
  {
    id: 'bgm_battle_ch20_throne',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Chapter 20 Throne of Emptiness',
    description: 'เพลงต่อสู้ด่านแนวป้องกันบัลลังก์ความว่างเปล่า (Chapter 20)',
    keywords: ['bgm_battle_ch20', 'battle_ch20', 'ch20_battle', 'throne_battle', 'emptiness_battle'],
  },
  {
    id: 'bgm_battle_boss',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Guardian Boss',
    description: 'เพลงต่อสู้ศึกบอสประจำบท (บทที่ 1–20) และด่านท้าทายระดับสูง',
    keywords: ['boss', 'guardian', 'elite'],
  },
  {
    id: 'bgm_battle_final_boss',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Final Boss (Stage 10-10 & 20-10)',
    description: 'เพลงต่อสู้ศึกบอสสุดท้าย ด่าน 10-10 และ 20-10 บัลลังก์ความว่างเปล่า (ราชา Void)',
    keywords: ['bgm_battle_final_boss', 'final_boss', 'stage_10_10', '10_10', 'stage_20_10', '20_10', 'void_king', 'sovereign', 'final'],
  },
  {
    id: 'bgm_battle_sandbox',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: Arena & Sandbox',
    description: 'เพลงต่อสู้โหมดซ้อมรบ 1v1 / 2v2 Sandbox',
    keywords: ['sandbox', 'arena', 'training', 'duel'],
  },
  {
    id: 'bgm_battle_pvp',
    kind: 'bgm',
    group: 'bgm_stages',
    groupLabel: 'เพลงประกอบฉาก (BGM)',
    title: 'Battle: PvP Sanctuary Colosseum',
    description: 'เพลงต่อสู้โหมดลานประลอง PvP 3v3 (รองรับไฟล์ /assets/audio/bgm/bgm_battle_pvp.mp3)',
    keywords: ['pvp', 'colosseum', 'arena', 'tournament', 'duel'],
  },

  // BGM: บทเพลงไม้กายสิทธิ์วาทยากร (6 เพลง — เล่นอัตโนมัติระหว่างกดใช้ไม้กายสิทธิ์ในสนามรบ)
  {
    id: 'bgm_wand_ember_baton',
    kind: 'bgm',
    group: 'bgm_wands',
    groupLabel: '🪄 บทเพลงไม้กายสิทธิ์วาทยากร (Wand Themes)',
    title: 'Wand: คทาเพลิงโหมบุก (Ember Baton)',
    description: 'บทเพลงโหมโจมตี เล่นระหว่างเปิดใช้คทาเพลิงโหมบุกในสนามรบ',
    keywords: ['bgm_wand_ember_baton', 'wand_ember_baton', 'ember_baton', 'wand_fire', 'wand_attack'],
  },
  {
    id: 'bgm_wand_verdant_wand',
    kind: 'bgm',
    group: 'bgm_wands',
    groupLabel: '🪄 บทเพลงไม้กายสิทธิ์วาทยากร (Wand Themes)',
    title: 'Wand: คทาพฤกษาเยียวยา (Verdant Wand)',
    description: 'บทเพลงฟื้นฟูชีวิต เล่นระหว่างเปิดใช้คทาพฤกษาเยียวยาในสนามรบ',
    keywords: ['bgm_wand_verdant_wand', 'wand_verdant_wand', 'verdant_wand', 'wand_heal', 'wand_plant'],
  },
  {
    id: 'bgm_wand_aegis_scepter',
    kind: 'bgm',
    group: 'bgm_wands',
    groupLabel: '🪄 บทเพลงไม้กายสิทธิ์วาทยากร (Wand Themes)',
    title: 'Wand: คทาปราการศิลา (Aegis Scepter)',
    description: 'บทเพลงตั้งรับปราการ เล่นระหว่างเปิดใช้คทาปราการศิลาในสนามรบ',
    keywords: ['bgm_wand_aegis_scepter', 'wand_aegis_scepter', 'aegis_scepter', 'wand_shield', 'wand_defense'],
  },
  {
    id: 'bgm_wand_arcane_tempo',
    kind: 'bgm',
    group: 'bgm_wands',
    groupLabel: '🪄 บทเพลงไม้กายสิทธิ์วาทยากร (Wand Themes)',
    title: 'Wand: คทาจังหวะมนตรา (Arcane Tempo)',
    description: 'บทเพลงสะกดศัตรู เล่นระหว่างเปิดใช้คทาจังหวะมนตราในสนามรบ',
    keywords: ['bgm_wand_arcane_tempo', 'wand_arcane_tempo', 'arcane_tempo', 'wand_debuff', 'wand_psychic'],
  },
  {
    id: 'bgm_wand_harmony_conductor',
    kind: 'bgm',
    group: 'bgm_wands',
    groupLabel: '🪄 บทเพลงไม้กายสิทธิ์วาทยากร (Wand Themes)',
    title: 'Wand: คทาประสานจตุรธาตุ (Harmony Conductor)',
    description: 'ซิมโฟนีวาทยากร เล่นระหว่างเปิดใช้คทาประสานจตุรธาตุในสนามรบ',
    keywords: ['bgm_wand_harmony_conductor', 'wand_harmony_conductor', 'harmony_conductor', 'wand_harmony', 'wand_symphony'],
  },
  {
    id: 'bgm_wand_elemental_prism',
    kind: 'bgm',
    group: 'bgm_wands',
    groupLabel: '🪄 บทเพลงไม้กายสิทธิ์วาทยากร (Wand Themes)',
    title: 'Wand: คทาสื่อธาตุนิรันดร์ (Elemental Prism)',
    description: 'บทเพลงพ้องธาตุนิรันดร์ เล่นระหว่างเปิดใช้คทาสื่อธาตุนิรันดร์ในสนามรบ',
    keywords: ['bgm_wand_elemental_prism', 'wand_elemental_prism', 'elemental_prism', 'wand_prism', 'wand_elemental'],
  },

  // SFX: UI & Flow (5)
  {
    id: 'sfx_ui_click',
    kind: 'sfx',
    group: 'sfx_ui',
    groupLabel: 'UI และจังหวะเทิร์น (UI & Flow)',
    title: 'UI Click / Select',
    description: 'เสียงกดปุ่ม เลือกแท็บ และเลือกตัวละคร',
    keywords: ['click', 'button', 'tap', 'select', 'ui_click'],
  },
  {
    id: 'sfx_ui_modal',
    kind: 'sfx',
    group: 'sfx_ui',
    groupLabel: 'UI และจังหวะเทิร์น (UI & Flow)',
    title: 'UI Modal Open / Close',
    description: 'เสียงเปิด-ปิดหน้าต่าง Popup และแผงควบคุม',
    keywords: ['modal', 'popup', 'dialog', 'open', 'panel'],
  },
  {
    id: 'sfx_battle_start',
    kind: 'sfx',
    group: 'sfx_ui',
    groupLabel: 'UI และจังหวะเทิร์น (UI & Flow)',
    title: 'Battle Start Fanfare',
    description: 'เสียงเริ่มเข้าสู่ฉากต่อสู้',
    keywords: ['battle_start', 'start', 'encounter', 'engage'],
  },
  {
    id: 'sfx_swap_in',
    kind: 'sfx',
    group: 'sfx_ui',
    groupLabel: 'UI และจังหวะเทิร์น (UI & Flow)',
    title: 'Unit Swap / Switch',
    description: 'เสียงสลับตำแหน่งหรือเรียกตัวสำรองลงสนาม',
    keywords: ['swap', 'switch', 'tag', 'summon'],
  },
  {
    id: 'sfx_cast_windup',
    kind: 'sfx',
    group: 'sfx_ui',
    groupLabel: 'UI และจังหวะเทิร์น (UI & Flow)',
    title: 'Skill Cast Windup',
    description: 'เสียงร่ายเตรียมออกสกิลของสัตว์เลี้ยง',
    keywords: ['cast', 'windup', 'charge', 'prepare'],
  },

  // SFX: Combat Hits & Defense (5)
  {
    id: 'sfx_hit_normal',
    kind: 'sfx',
    group: 'sfx_combat',
    groupLabel: 'การปะทะและป้องกัน (Combat Hits)',
    title: 'Hit Normal',
    description: 'เสียงโจมตีโดนเป้าหมายปกติ',
    keywords: ['hit_normal', 'hit', 'impact', 'strike', 'punch'],
  },
  {
    id: 'sfx_hit_crit',
    kind: 'sfx',
    group: 'sfx_combat',
    groupLabel: 'การปะทะและป้องกัน (Combat Hits)',
    title: 'Hit Critical!',
    description: 'เสียงโจมตีติด Critical รุนแรง',
    keywords: ['crit', 'critical', 'heavy_hit', 'smash'],
  },
  {
    id: 'sfx_dodge_miss',
    kind: 'sfx',
    group: 'sfx_combat',
    groupLabel: 'การปะทะและป้องกัน (Combat Hits)',
    title: 'Dodge / Miss',
    description: 'เสียงหลบหลีกการโจมตีพ้น (Miss / Evasion)',
    keywords: ['dodge', 'miss', 'evade', 'whoosh', 'swoosh'],
  },
  {
    id: 'sfx_shield_block',
    kind: 'sfx',
    group: 'sfx_combat',
    groupLabel: 'การปะทะและป้องกัน (Combat Hits)',
    title: 'Shield Block / Guard',
    description: 'เสียงเกราะรับดาเมจหรือป้องกันสำเร็จ',
    keywords: ['block', 'guard', 'shield_block', 'parry'],
  },
  {
    id: 'sfx_shield_shatter',
    kind: 'sfx',
    group: 'sfx_combat',
    groupLabel: 'การปะทะและป้องกัน (Combat Hits)',
    title: 'Shield Shatter',
    description: 'เสียงเกราะแตกเมื่อโดนทะลุค่า Shield',
    keywords: ['shatter', 'break', 'shield_break', 'glass'],
  },

  // SFX: Elemental Skills (11)
  {
    id: 'sfx_skill_fire',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Fire (ไฟ)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุไฟ / ระเบิดเพลิง',
    keywords: ['fire', 'flame', 'inferno'],
  },
  {
    id: 'sfx_skill_water',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Water (น้ำ)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุน้ำ / คลื่นวารี',
    keywords: ['water', 'aqua', 'wave', 'splash', 'hydro'],
  },
  {
    id: 'sfx_skill_wind',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Wind (ลม)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุลม / พายุคม',
    keywords: ['wind', 'gale', 'aero', 'gust', 'tornado'],
  },
  {
    id: 'sfx_skill_lightning',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Lightning (สายฟ้า)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุสายฟ้า / อัสนีบาต',
    keywords: ['lightning', 'thunder', 'bolt', 'electric', 'shock', 'spark'],
  },
  {
    id: 'sfx_skill_ice',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Ice (น้ำแข็ง)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุน้ำแข็ง / ผลึกเหมันต์',
    keywords: ['ice', 'frost', 'blizzard', 'cryo'],
  },
  {
    id: 'sfx_skill_plant',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Plant (พืช)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุพืช / เถาวัลย์และหนาม',
    keywords: ['plant', 'nature', 'leaf', 'vine', 'thorn', 'grass'],
  },
  {
    id: 'sfx_skill_earth',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Earth (ดิน)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุดิน / แผ่นดินไหว',
    keywords: ['earth', 'rock', 'stone', 'quake', 'geo', 'ground'],
  },
  {
    id: 'sfx_skill_poison',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Poison (พิษ)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุพิษ / กรดและเขี้ยวอสรพิษ',
    keywords: ['poison', 'venom', 'toxic', 'acid', 'toxin'],
  },
  {
    id: 'sfx_skill_psychic',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Psychic (จิต)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุพลังจิต / คลื่นโทรจิต',
    keywords: ['psychic', 'mind', 'psy', 'mental', 'tele'],
  },
  {
    id: 'sfx_skill_metal',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 12 ธาตุ (Elemental Skills)',
    title: 'Element: Metal (เหล็ก)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุเหล็ก / เสียงคมดาบและเกราะโลหะกระทบกัน',
    keywords: ['metal', 'steel', 'iron', 'blade', 'clang', 'sword'],
  },
  {
    id: 'sfx_skill_light',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Light (แสง)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุแสง / ลำแสงศักดิ์สิทธิ์',
    keywords: ['light', 'holy', 'radiant', 'solar', 'beam'],
  },
  {
    id: 'sfx_skill_dark',
    kind: 'sfx',
    group: 'sfx_elements',
    groupLabel: 'สกิลธาตุทั้ง 11 ธาตุ (Elemental Skills)',
    title: 'Element: Dark (ความมืด)',
    description: 'เสียงเอฟเฟกต์สกิลธาตุความมืด / เงามืด',
    keywords: ['dark', 'shadow', 'void', 'abyssal'],
  },

  // SFX: Neutral Branch Skills (4)
  {
    id: 'sfx_skill_martial',
    kind: 'sfx',
    group: 'sfx_branches',
    groupLabel: 'สายวิชาไร้ธาตุ (Neutral Branches)',
    title: 'Branch: Martial (สายบู๊ / วรยุทธ์)',
    description: 'เสียงท่าโจมตีกายภาพและเพลิงยุทธ์ไร้ธาตุ',
    keywords: ['martial', 'melee', 'slash', 'fist', 'combat'],
  },
  {
    id: 'sfx_skill_defense',
    kind: 'sfx',
    group: 'sfx_branches',
    groupLabel: 'สายวิชาไร้ธาตุ (Neutral Branches)',
    title: 'Branch: Defense (สายป้องกัน / เกราะ)',
    description: 'เสียงร่ายเกราะเสริมแกร่งและท่ารับ',
    keywords: ['defense', 'armor', 'fortify', 'barrier'],
  },
  {
    id: 'sfx_skill_medical',
    kind: 'sfx',
    group: 'sfx_branches',
    groupLabel: 'สายวิชาไร้ธาตุ (Neutral Branches)',
    title: 'Branch: Medical (สายแพทย์ / ฟื้นฟู)',
    description: 'เสียงท่าแพทย์รักษาและชำระล้างสถานะ',
    keywords: ['medical', 'cure', 'remedy', 'cleanse', 'aid'],
  },
  {
    id: 'sfx_skill_trick',
    kind: 'sfx',
    group: 'sfx_branches',
    groupLabel: 'สายวิชาไร้ธาตุ (Neutral Branches)',
    title: 'Branch: Trick / Trap (สายค่ายกล)',
    description: 'เสียงกับดัก ค่ายกล และท่าลวง',
    keywords: ['trick', 'trap', 'tactic', 'illusion', 'decoy'],
  },

  // SFX: Ultimate, Status, Heal & KO (7)
  {
    id: 'sfx_sig_cutin',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Signature Ultimate Cut-in',
    description: 'เสียงเปิดตัวแบนเนอร์คัตอินท่าไม้ตาย 100 SP',
    keywords: ['cutin', 'ultimate', 'signature', 'sig_cutin', 'limit'],
  },
  {
    id: 'sfx_sig_impact',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Signature Ultimate Impact',
    description: 'เสียงระเบิดกระแทกของท่าไม้ตายประจำตัว',
    keywords: ['sig_impact', 'ult_hit', 'finisher', 'explosion'],
  },
  {
    id: 'sfx_heal',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Heal / Recover HP',
    description: 'เสียงฟื้นฟู HP และบัฟฮีลต่อเนื่อง',
    keywords: ['heal', 'recover', 'regen', 'restore'],
  },
  {
    id: 'sfx_buff',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Buff Applied',
    description: 'เสียงได้รับสถานะเสริมพลัง (ATK/DEF/SPD Up)',
    keywords: ['buff', 'powerup', 'boost', 'enhance'],
  },
  {
    id: 'sfx_debuff',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Debuff Applied',
    description: 'เสียงติดสถานะลดพลัง (Burn/Poison/Stat Down)',
    keywords: ['debuff', 'weaken', 'afflict', 'dot'],
  },
  {
    id: 'sfx_status_cc',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Crowd Control (General CC Fallback)',
    description: 'เสียงสถานะควบคุมทั่วไป (ใช้เป็นค่าสำรองเมื่อไม่ได้ระบุสถานะเฉพาะ)',
    keywords: ['cc', 'status_cc', 'disable', 'crowd_control'],
  },
  {
    id: 'sfx_status_stun',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Stun (มึนงง / สตั้น)',
    description: 'เสียงเมื่อติดสถานะมึนงง/สตั้น หรือข้ามเทิร์นจากสตั้น',
    keywords: ['stun', 'dizzy', 'daze', 'status_stun'],
  },
  {
    id: 'sfx_status_sleep',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Sleep (หลับลึก)',
    description: 'เสียงเมื่อติดสถานะหลับลึก หรือข้ามเทิร์นขณะหลับ',
    keywords: ['sleep', 'slumber', 'lullaby', 'status_sleep'],
  },
  {
    id: 'sfx_status_freeze',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Freeze (แช่แข็ง)',
    description: 'เสียงเมื่อติดสถานะแช่แข็ง หรือข้ามเทิร์นจากน้ำแข็งเกาะ',
    keywords: ['freeze', 'frozen', 'frostbite', 'status_freeze'],
  },
  {
    id: 'sfx_status_confusion',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Confusion (สับสน)',
    description: 'เสียงเมื่อติดสถานะสับสน หรือสับสนทำร้ายตัวเอง',
    keywords: ['confusion', 'confuse', 'confused', 'status_confusion'],
  },
  {
    id: 'sfx_status_paralysis',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Paralysis (อัมพาต)',
    description: 'เสียงเมื่อติดสถานะอัมพาต หรือชะงักข้ามเทิร์นจากกระแสไฟฟ้า',
    keywords: ['paralysis', 'paralyze', 'paralyzed', 'status_paralysis'],
  },
  {
    id: 'sfx_status_petrify',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Petrify (กลายเป็นหิน)',
    description: 'เสียงเมื่อติดสถานะกลายเป็นหิน (Stone Curse) หรือข้ามเทิร์นขณะแข็งเป็นหิน',
    keywords: ['petrify', 'petrified', 'stone_curse', 'status_petrify'],
  },
  {
    id: 'sfx_status_silence',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Silence (ใบ้ / ปิดผนึกสกิล)',
    description: 'เสียงเมื่อติดสถานะใบ้ ปิดผนึกการใช้สกิล',
    keywords: ['silence', 'silenced', 'mute_status', 'status_silence'],
  },
  {
    id: 'sfx_status_root',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Root (ตรึงร่าง / พันธนาการ)',
    description: 'เสียงเมื่อถูกเถาวัลย์หรือพลังตรึงร่างไว้กับที่',
    keywords: ['root', 'rooted', 'snare', 'entangle', 'status_root'],
  },
  {
    id: 'sfx_status_blind',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Blind (ตาบอด / พร่ามัว)',
    description: 'เสียงเมื่อติดสถานะตาบอด ลดความแม่นยำในการโจมตี',
    keywords: ['blind', 'blinded', 'smoke_blind', 'status_blind'],
  },
  {
    id: 'sfx_status_taunt',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Taunt (ยั่วยุ)',
    description: 'เสียงเมื่อติดสถานะยั่วยุ บังคับโจมตีเป้าหมาย',
    keywords: ['taunt', 'provoke', 'enrage_taunt', 'status_taunt'],
  },
  {
    id: 'sfx_status_burn',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Burn (เผาไหม้)',
    description: 'เสียงเมื่อติดสถานะเผาไหม้ หรือรับดาเมจไฟลวกต้นเทิร์น',
    keywords: ['burn', 'burned', 'burning', 'status_burn'],
  },
  {
    id: 'sfx_status_poison',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Poison (พิษ)',
    description: 'เสียงเมื่อติดสถานะพิษ หรือรับดาเมจพิษต้นเทิร์น',
    keywords: ['status_poison', 'poisoned', 'poison_dot', 'poison_tick'],
  },
  {
    id: 'sfx_status_bleed',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Bleed (เลือดไหล)',
    description: 'เสียงเมื่อติดสถานะเลือดไหล หรือรับดาเมจเลือดไหลต้นเทิร์น',
    keywords: ['bleed', 'bleeding', 'hemorrhage', 'status_bleed'],
  },
  {
    id: 'sfx_status_curse',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Status: Curse (คำสาปมรณะ)',
    description: 'เสียงเมื่อติดคำสาปมรณะ หรือรับดาเมจคำสาปต้นเทิร์น',
    keywords: ['curse', 'cursed', 'death_curse', 'hex', 'status_curse'],
  },
  {
    id: 'sfx_unit_ko',
    kind: 'sfx',
    group: 'sfx_ultimate_status',
    groupLabel: 'ท่าไม้ตาย & สถานะ (Ultimate & Status)',
    title: 'Unit Knocked Out (KO)',
    description: 'เสียงเมื่อยูนิตหมดสภาพการต่อสู้ (HP = 0)',
    keywords: ['ko', 'faint', 'defeated_unit', 'death', 'down'],
  },

  // SFX: Result & Progression (5)
  {
    id: 'sfx_victory_fanfare',
    kind: 'sfx',
    group: 'sfx_result_progress',
    groupLabel: 'ผลลัพธ์และพัฒนาตัว (Result & Progression)',
    title: 'Victory Fanfare',
    description: 'เสียงฉลองชัยชนะเมื่อจบรอบต่อสู้',
    keywords: ['victory', 'win', 'fanfare', 'clear', 'triumph'],
  },
  {
    id: 'sfx_defeat_jingle',
    kind: 'sfx',
    group: 'sfx_result_progress',
    groupLabel: 'ผลลัพธ์และพัฒนาตัว (Result & Progression)',
    title: 'Defeat Jingle',
    description: 'เสียงเมื่อพ่ายแพ้ในการต่อสู้',
    keywords: ['defeat', 'lose', 'gameover', 'fail'],
  },
  {
    id: 'sfx_star_tick',
    kind: 'sfx',
    group: 'sfx_result_progress',
    groupLabel: 'ผลลัพธ์และพัฒนาตัว (Result & Progression)',
    title: 'Stage Star Tick',
    description: 'เสียงติ๊กดาวคะแนนด่าน 1-3 ดาว',
    keywords: ['star', 'tick', 'rating', 'score'],
  },
  {
    id: 'sfx_egg_hatch',
    kind: 'sfx',
    group: 'sfx_result_progress',
    groupLabel: 'ผลลัพธ์และพัฒนาตัว (Result & Progression)',
    title: 'Egg Hatch / Rare Obtain',
    description: 'เสียงฟักไข่ได้รับสัตว์เลี้ยงตัวใหม่',
    keywords: ['hatch', 'egg', 'obtain', 'gacha'],
  },
  {
    id: 'sfx_upgrade_success',
    kind: 'sfx',
    group: 'sfx_result_progress',
    groupLabel: 'ผลลัพธ์และพัฒนาตัว (Result & Progression)',
    title: 'Upgrade / Level Up Success',
    description: 'เสียงอัปเลเวล อัปดาว หรือปลดล็อกสกิลสำเร็จ',
    keywords: ['upgrade', 'levelup', 'starup', 'progress'],
  },

  // SFX: Workshop — Craft, Enhance, Enchant, Salvage (7)
  {
    id: 'sfx_craft_success',
    kind: 'sfx',
    group: 'sfx_workshop',
    groupLabel: 'โต๊ะคราฟท์ & เวิร์กช็อป (Workshop)',
    title: 'Workshop: Craft Success (หลอมสร้างสำเร็จ)',
    description: 'เสียงหลอมสร้างเครื่องประดับสำเร็จจากโต๊ะคราฟท์',
    keywords: ['craft', 'craft_success', 'forge', 'create', 'blueprint'],
  },
  {
    id: 'sfx_enhance_hammer',
    kind: 'sfx',
    group: 'sfx_workshop',
    groupLabel: 'โต๊ะคราฟท์ & เวิร์กช็อป (Workshop)',
    title: 'Workshop: Enhance Hammer (กำลังตีบวก / ค้อนตีทั่ง)',
    description: 'เสียงค้อนตีทั่งเหล็กจังหวะกำลังตีบวกเสริมพลัง',
    keywords: ['hammer', 'anvil', 'blacksmith', 'enhancing', 'clang', 'smith'],
  },
  {
    id: 'sfx_enhance_success',
    kind: 'sfx',
    group: 'sfx_workshop',
    groupLabel: 'โต๊ะคราฟท์ & เวิร์กช็อป (Workshop)',
    title: 'Workshop: Enhance Success (ตีบวกสำเร็จ)',
    description: 'เสียงตีบวกเสริมพลังเครื่องประดับติดสำเร็จ',
    keywords: ['enhance_success', 'refine_success', 'plus_up', 'powerup_item'],
  },
  {
    id: 'sfx_enhance_fail',
    kind: 'sfx',
    group: 'sfx_workshop',
    groupLabel: 'โต๊ะคราฟท์ & เวิร์กช็อป (Workshop)',
    title: 'Workshop: Enhance Fail (ตีบวกล้มเหลว)',
    description: 'เสียงตีบวกเสริมพลังพลาด / ล้มเหลว',
    keywords: ['enhance_fail', 'refine_fail', 'crack', 'break_fail', 'forge_fail'],
  },
  {
    id: 'sfx_enchant_cast',
    kind: 'sfx',
    group: 'sfx_workshop',
    groupLabel: 'โต๊ะคราฟท์ & เวิร์กช็อป (Workshop)',
    title: 'Workshop: Enchant Cast (สลักมนตรา / ลงอาคม)',
    description: 'เสียงร่ายสลักมนตราและสุ่มออปชั่นรองเครื่องประดับ',
    keywords: ['enchant', 'magic', 'rune', 'arcane', 'reroll', 'spell'],
  },
  {
    id: 'sfx_salvage_dismantle',
    kind: 'sfx',
    group: 'sfx_workshop',
    groupLabel: 'โต๊ะคราฟท์ & เวิร์กช็อป (Workshop)',
    title: 'Workshop: Salvage / Dismantle (ย่อยสลาย)',
    description: 'เสียงย่อยสลายเครื่องประดับเป็นวัตถุดิบและเหรียญทอง',
    keywords: ['salvage', 'dismantle', 'recycle', 'disassemble', 'scrap'],
  },
  {
    id: 'sfx_workshop_error',
    kind: 'sfx',
    group: 'sfx_workshop',
    groupLabel: 'โต๊ะคราฟท์ & เวิร์กช็อป (Workshop)',
    title: 'Workshop: Blocked / Not Enough Materials',
    description: 'เสียงเตือนเมื่อทรัพยากรไม่พอหรือไอเทมถูกล็อกอยู่',
    keywords: ['workshop_error', 'denied', 'locked', 'buzz', 'invalid'],
  },
];

export const AUDIO_SLOT_MAP: Record<BgmTrackId | SfxId, AudioSlotInfo> = ALL_AUDIO_SLOTS.reduce(
  (acc, slot) => {
    acc[slot.id] = slot;
    return acc;
  },
  {} as Record<BgmTrackId | SfxId, AudioSlotInfo>
);

export function getAudioSlotInfo(id: BgmTrackId | SfxId): AudioSlotInfo {
  return AUDIO_SLOT_MAP[id];
}

function clampTrackVolumeScale(val: number): number {
  if (!Number.isFinite(val)) return 1;
  return Math.max(0, Math.min(1.5, val));
}

function isAutoplayBlockedError(err: unknown): boolean {
  const name = (err as { name?: string } | null)?.name;
  const msg = String((err as { message?: string } | null)?.message || err || '').toLowerCase();
  return (
    name === 'NotAllowedError' ||
    msg.includes("user didn't interact") ||
    msg.includes('user gesture') ||
    msg.includes('not allowed')
  );
}

export class AudioManager {
  private settings: AudioSettings;
  private listeners: Set<AudioSettingsListener> = new Set();
  private customTrackUrls: Map<BgmTrackId | SfxId, string> = new Map();
  private customTrackMeta: Map<BgmTrackId | SfxId, AudioManifestEntry> = new Map();
  private trackVolumeScales: Map<BgmTrackId | SfxId, number> = new Map();
  private forceSynthBgm = false;
  private preloadedAudioUrls: Map<string, HTMLAudioElement> = new Map();

  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private currentBgmTrack: BgmTrackId | null = null;
  private isBgmPaused = false;
  private bgmStepIndex = 0;
  private bgmIntervalId: ReturnType<typeof setInterval> | null = null;
  private bgmFadeTimerId: ReturnType<typeof setInterval> | null = null;
  private activeHtmlBgmAudio: HTMLAudioElement | null = null;
  private pendingHtmlBgmUnlock = false;
  private activeHtmlSfxAudios = new Map<HTMLAudioElement, { id: SfxId; baseScale: number }>();

  /** บันทึกเพลงต่อสู้เดิมก่อนสลับเข้าบทเพลงไม้กายสิทธิ์ เพื่อสลับกลับอัตโนมัติเมื่อหมดเทิร์น */
  private wandResumeBgmTrack: BgmTrackId | null = null;
  private isWandThemeActive = false;

  private duckMultiplier = 1.0;
  private duckTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private unlockListenersInstalled = false;

  /** ประวัติการเล่น SFX ล่าสุด (ช่วยในการตรวจสอบและชุดทดสอบอัตโนมัติ) */
  private recentSfxLog: { id: SfxId; timestamp: number }[] = [];

  constructor() {
    this.settings = this.loadSettings();
    this.hydrateManifest(audioManifest as unknown as AudioManifestFile);
  }

  private loadSettings(): AudioSettings {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(AUDIO_SETTINGS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AudioSettings>;
          return {
            bgmVolume: typeof parsed.bgmVolume === 'number' ? clamp01(parsed.bgmVolume) : DEFAULT_AUDIO_SETTINGS.bgmVolume,
            sfxVolume: typeof parsed.sfxVolume === 'number' ? clamp01(parsed.sfxVolume) : DEFAULT_AUDIO_SETTINGS.sfxVolume,
            isMuted: typeof parsed.isMuted === 'boolean' ? parsed.isMuted : DEFAULT_AUDIO_SETTINGS.isMuted,
            enhanceSuccessSfxEnabled:
              typeof parsed.enhanceSuccessSfxEnabled === 'boolean'
                ? parsed.enhanceSuccessSfxEnabled
                : DEFAULT_AUDIO_SETTINGS.enhanceSuccessSfxEnabled,
            enhanceFailSfxEnabled:
              typeof parsed.enhanceFailSfxEnabled === 'boolean'
                ? parsed.enhanceFailSfxEnabled
                : DEFAULT_AUDIO_SETTINGS.enhanceFailSfxEnabled,
          };
        }
      }
    } catch {
      // Ignore storage read errors in restricted/headless environments
    }
    return { ...DEFAULT_AUDIO_SETTINGS };
  }

  private persistSettings(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(AUDIO_SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
      }
    } catch {
      // Ignore storage write errors
    }
  }

  private notifyListeners(): void {
    const snapshot = this.getSettings();
    this.listeners.forEach(cb => {
      try {
        cb(snapshot);
      } catch {
        // Ignore listener errors
      }
    });
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public subscribe(listener: AudioSettingsListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public setBgmVolume(volume: number): void {
    this.settings.bgmVolume = clamp01(volume);
    this.persistSettings();
    this.syncGainNodes();
    this.notifyListeners();
  }

  public setSfxVolume(volume: number): void {
    this.settings.sfxVolume = clamp01(volume);
    this.persistSettings();
    this.syncGainNodes();
    this.notifyListeners();
  }

  public setMuted(muted: boolean): void {
    this.settings.isMuted = Boolean(muted);
    this.persistSettings();
    this.syncGainNodes();
    this.notifyListeners();
  }

  public toggleMute(): boolean {
    this.setMuted(!this.settings.isMuted);
    return this.settings.isMuted;
  }

  public setEnhanceSuccessSfxEnabled(enabled: boolean): void {
    this.settings.enhanceSuccessSfxEnabled = Boolean(enabled);
    this.persistSettings();
    this.notifyListeners();
  }

  public setEnhanceFailSfxEnabled(enabled: boolean): void {
    this.settings.enhanceFailSfxEnabled = Boolean(enabled);
    this.persistSettings();
    this.notifyListeners();
  }

  public resetSettings(): void {
    this.settings = { ...DEFAULT_AUDIO_SETTINGS };
    this.persistSettings();
    this.syncGainNodes();
    this.notifyListeners();
  }

  private preloadCustomUrl(url: string): void {
    if (typeof Audio === 'undefined' || !url || this.preloadedAudioUrls.has(url)) return;
    try {
      const pre = new Audio(url);
      pre.preload = 'auto';
      this.preloadedAudioUrls.set(url, pre);
    } catch {
      // Ignore preload errors in non-browser/restricted environments
    }
  }

  private withManifestCacheBust(url: string, updatedAt?: string): string {
    const clean = url.trim();
    if (!clean || !updatedAt || clean.includes('?')) return clean;
    const stamp = Date.parse(updatedAt);
    const token = Number.isFinite(stamp) ? String(stamp) : encodeURIComponent(updatedAt);
    return `${clean}?v=${token}`;
  }

  private hydrateManifest(manifest?: AudioManifestFile): void {
    const tracks = manifest?.tracks;
    if (!tracks || typeof tracks !== 'object') return;
    for (const [rawId, entry] of Object.entries(tracks)) {
      if (!entry || typeof entry !== 'object') continue;
      const id = (entry.id || rawId) as BgmTrackId | SfxId;
      if (typeof entry.url === 'string' && entry.url.trim().length > 0) {
        const cleanUrl = this.withManifestCacheBust(entry.url, entry.updatedAt);
        this.customTrackUrls.set(id, cleanUrl);
        this.customTrackMeta.set(id, { ...entry, url: cleanUrl });
        this.preloadCustomUrl(cleanUrl);
      }
      if (typeof entry.volumeScale === 'number' && Number.isFinite(entry.volumeScale)) {
        this.trackVolumeScales.set(id, clampTrackVolumeScale(entry.volumeScale));
      }
    }
  }

  public reloadManifestEntries(tracks: Record<string, AudioManifestEntry>): void {
    const activeTrack = this.currentBgmTrack;
    const prevActiveUrl = activeTrack ? this.customTrackUrls.get(activeTrack) : undefined;
    this.customTrackUrls.clear();
    this.customTrackMeta.clear();
    if (!tracks || typeof tracks !== 'object') return;
    for (const [rawId, entry] of Object.entries(tracks)) {
      if (!entry || typeof entry !== 'object') continue;
      const id = (entry.id || rawId) as BgmTrackId | SfxId;
      if (typeof entry.url === 'string' && entry.url.trim().length > 0) {
        const cleanUrl = this.withManifestCacheBust(entry.url, entry.updatedAt);
        this.customTrackUrls.set(id, cleanUrl);
        this.customTrackMeta.set(id, { ...entry, url: cleanUrl });
        this.preloadCustomUrl(cleanUrl);
      }
      if (typeof entry.volumeScale === 'number' && Number.isFinite(entry.volumeScale)) {
        this.trackVolumeScales.set(id, clampTrackVolumeScale(entry.volumeScale));
      }
    }
    this.syncGainNodes();
    if (activeTrack && !this.isBgmPaused) {
      const nextActiveUrl = this.customTrackUrls.get(activeTrack);
      if (nextActiveUrl !== prevActiveUrl) {
        this.startBgmLoopInternal(activeTrack);
      }
    }
  }

  public registerCustomTrackUrl(id: BgmTrackId | SfxId, url: string): void {
    if (!url) {
      this.unregisterCustomTrack(id);
    } else {
      this.registerCustomTrack(id, url);
    }
  }

  public registerCustomTrack(
    id: BgmTrackId | SfxId,
    url: string,
    volumeScale?: number,
    meta?: Partial<AudioManifestEntry>
  ): void {
    if (!url || !url.trim()) {
      this.unregisterCustomTrack(id);
      return;
    }
    const cleanUrl = url.trim();
    this.customTrackUrls.set(id, cleanUrl);
    this.preloadCustomUrl(cleanUrl);
    if (typeof volumeScale === 'number' && Number.isFinite(volumeScale)) {
      this.trackVolumeScales.set(id, clampTrackVolumeScale(volumeScale));
    }
    const slotInfo = AUDIO_SLOT_MAP[id];
    const resolvedScale = this.getTrackVolumeScale(id);
    this.customTrackMeta.set(id, {
      id,
      category: meta?.category || slotInfo?.kind || (id.startsWith('bgm_') ? 'bgm' : 'sfx'),
      url: cleanUrl,
      fileName: meta?.fileName || cleanUrl.split('/').pop() || `${id}`,
      ext: meta?.ext || cleanUrl.split('.').pop()?.split('?')[0] || 'mp3',
      volumeScale: resolvedScale,
      sizeBytes: meta?.sizeBytes,
      updatedAt: meta?.updatedAt || new Date().toISOString(),
    });
    if (id === this.currentBgmTrack) {
      this.syncGainNodes();
    }
  }

  public unregisterCustomTrack(id: BgmTrackId | SfxId): void {
    this.customTrackUrls.delete(id);
    this.customTrackMeta.delete(id);
  }

  public hasCustomTrack(id: BgmTrackId | SfxId): boolean {
    return this.customTrackUrls.has(id);
  }

  public getCustomTrackMeta(id: BgmTrackId | SfxId): AudioManifestEntry | undefined {
    return this.customTrackMeta.get(id);
  }

  public getCustomTrackCount(): { total: number; bgm: number; sfx: number } {
    let bgm = 0;
    let sfx = 0;
    for (const id of this.customTrackUrls.keys()) {
      if (id.startsWith('bgm_')) {
        bgm += 1;
      } else {
        sfx += 1;
      }
    }
    return { total: bgm + sfx, bgm, sfx };
  }

  public setTrackVolumeScale(id: BgmTrackId | SfxId, scale: number): number {
    const clamped = clampTrackVolumeScale(scale);
    this.trackVolumeScales.set(id, clamped);
    const meta = this.customTrackMeta.get(id);
    if (meta) {
      this.customTrackMeta.set(id, { ...meta, volumeScale: clamped });
    }
    if (id === this.currentBgmTrack) {
      this.syncGainNodes();
    }
    return clamped;
  }

  public getTrackVolumeScale(id: BgmTrackId | SfxId): number {
    return this.trackVolumeScales.get(id) ?? 1.0;
  }

  public getCustomTrackUrl(id: BgmTrackId | SfxId): string | undefined {
    return this.customTrackUrls.get(id);
  }

  public getCurrentBgmTrack(): BgmTrackId | null {
    return this.currentBgmTrack;
  }

  public getCurrentBgmMeta(): BgmTrackMeta | null {
    return this.currentBgmTrack ? BGM_TRACK_METADATA[this.currentBgmTrack] : null;
  }

  public isBgmPlaying(): boolean {
    return Boolean(this.currentBgmTrack && !this.isBgmPaused && !this.settings.isMuted);
  }

  public getDuckMultiplier(): number {
    return this.duckMultiplier;
  }

  public getRecentSfxLog(): { id: SfxId; timestamp: number }[] {
    return [...this.recentSfxLog];
  }

  public clearRecentSfxLog(): void {
    this.recentSfxLog = [];
  }

  /**
   * เตรียมและปลดล็อก AudioContext เมื่อผู้ใช้คลิกหรือกดปุ่มครั้งแรก
   */
  public unlockAudioContext(): boolean {
    const ctx = this.ensureAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      void ctx.resume().catch(() => {});
    }
    return true;
  }

  public installGlobalAudioUnlock(): void {
    if (this.unlockListenersInstalled || typeof window === 'undefined') return;
    this.unlockListenersInstalled = true;

    const unlockHandler = () => {
      this.unlockAudioContext();
      if (
        this.activeHtmlBgmAudio &&
        (this.pendingHtmlBgmUnlock || this.activeHtmlBgmAudio.paused) &&
        !this.isBgmPaused &&
        this.currentBgmTrack
      ) {
        const htmlAudio = this.activeHtmlBgmAudio;
        const trackForFallback = this.currentBgmTrack;
        void htmlAudio
          .play()
          .then(() => {
            if (this.activeHtmlBgmAudio === htmlAudio) {
              this.pendingHtmlBgmUnlock = false;
            }
          })
          .catch((err) => {
            if (this.activeHtmlBgmAudio !== htmlAudio || isAutoplayBlockedError(err)) {
              return;
            }
            this.activeHtmlBgmAudio = null;
            this.pendingHtmlBgmUnlock = false;
            if (!this.bgmIntervalId && !this.isBgmPaused) {
              this.startSynthBgmSequencer(trackForFallback);
            }
          });
        return;
      }
      if (this.currentBgmTrack && !this.isBgmPaused && !this.bgmIntervalId && !this.activeHtmlBgmAudio) {
        this.startBgmLoopInternal(this.currentBgmTrack);
      }
    };

    window.addEventListener('pointerdown', unlockHandler, { passive: true });
    window.addEventListener('keydown', unlockHandler, { passive: true });
  }

  private ensureAudioContext(): AudioContext | null {
    if (this.audioCtx) return this.audioCtx;
    if (typeof window === 'undefined') return null;

    const AudioCtxCtor =
      (window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxCtor) return null;

    try {
      const ctx = new AudioCtxCtor();
      const master = ctx.createGain();
      const bgm = ctx.createGain();
      const sfx = ctx.createGain();

      bgm.connect(master);
      sfx.connect(master);
      master.connect(ctx.destination);

      this.audioCtx = ctx;
      this.masterGain = master;
      this.bgmGain = bgm;
      this.sfxGain = sfx;
      this.syncGainNodes();
      return ctx;
    } catch {
      return null;
    }
  }

  private syncGainNodes(): void {
    const effectiveBgm = this.settings.isMuted ? 0 : this.settings.bgmVolume * this.duckMultiplier;
    const effectiveSfx = this.settings.isMuted ? 0 : this.settings.sfxVolume;

    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setValueAtTime(this.settings.isMuted ? 0 : 1, this.audioCtx.currentTime);
    }
    if (this.bgmGain && this.audioCtx) {
      this.bgmGain.gain.setValueAtTime(effectiveBgm, this.audioCtx.currentTime);
    }
    if (this.sfxGain && this.audioCtx) {
      this.sfxGain.gain.setValueAtTime(effectiveSfx, this.audioCtx.currentTime);
    }
    const bgmScale = this.currentBgmTrack ? this.getTrackVolumeScale(this.currentBgmTrack) : 1;
    if (this.activeHtmlBgmAudio) {
      this.activeHtmlBgmAudio.volume = clamp01(effectiveBgm * bgmScale);
      this.activeHtmlBgmAudio.muted = this.settings.isMuted;
    }
    for (const [sfxAudio, entry] of this.activeHtmlSfxAudios.entries()) {
      sfxAudio.volume = clamp01(effectiveSfx * entry.baseScale);
      sfxAudio.muted = this.settings.isMuted;
    }
  }

  /**
   * เริ่มเล่นเพลงประกอบฉากหลัง (BGM) หากเล่นเพลงเดิมอยู่แล้วจะไม่เริ่มซ้ำ
   */
  public playBgm(trackId: BgmTrackId, options: { forceRestart?: boolean } = {}): void {
    if (!trackId.startsWith('bgm_wand_')) {
      this.isWandThemeActive = false;
      this.wandResumeBgmTrack = null;
    }
    if (!options.forceRestart && this.currentBgmTrack === trackId && !this.isBgmPaused) {
      return;
    }
    this.stopBgmInternal();
    this.stopSfx({ onlyIds: ['sfx_battle_start'] });
    this.currentBgmTrack = trackId;
    this.isBgmPaused = false;
    this.bgmStepIndex = 0;
    this.startBgmLoopInternal(trackId);
    this.notifyListeners();
  }

  /** ตรวจสอบว่ากำลังเล่นบทเพลงไม้กายสิทธิ์อยู่หรือไม่ */
  public isPlayingWandTheme(): boolean {
    return this.isWandThemeActive;
  }

  /**
   * สลับเข้าสู่บทเพลงประจำไม้กายสิทธิ์วาทยากรระหว่างที่ผลของไม้กายสิทธิ์กำลังทำงาน
   * พร้อมจำเพลงด่านเดิมไว้เพื่อสลับกลับอัตโนมัติเมื่อหมดระยะเวลาเทิร์น
   */
  public startWandTheme(wandId?: string | null): void {
    const wandTrack = getWandBgmTrackId(wandId);
    if (!wandTrack) return;
    if (this.isWandThemeActive && this.currentBgmTrack === wandTrack && !this.isBgmPaused) {
      return;
    }
    if (!this.isWandThemeActive && this.currentBgmTrack && !this.currentBgmTrack.startsWith('bgm_wand_')) {
      this.wandResumeBgmTrack = this.currentBgmTrack;
    }
    this.isWandThemeActive = true;
    this.playBgm(wandTrack, { forceRestart: true });
  }

  /**
   * จบบทเพลงไม้กายสิทธิ์และสลับกลับไปเล่นเพลงต่อสู้เดิมของด่านอัตโนมัติ
   */
  public stopWandTheme(): void {
    if (!this.isWandThemeActive) return;
    const resumeTrack = this.wandResumeBgmTrack;
    this.isWandThemeActive = false;
    this.wandResumeBgmTrack = null;
    if (resumeTrack) {
      this.playBgm(resumeTrack);
    } else if (this.currentBgmTrack?.startsWith('bgm_wand_')) {
      this.stopBgm();
    }
  }

  public stopBgm(): void {
    this.isWandThemeActive = false;
    this.wandResumeBgmTrack = null;
    this.stopBgmInternal();
    this.currentBgmTrack = null;
    this.isBgmPaused = false;
    this.notifyListeners();
  }

  public stopSfx(options: { onlyIds?: SfxId[]; exceptIds?: SfxId[] } = {}): void {
    for (const [audio, meta] of [...this.activeHtmlSfxAudios.entries()]) {
      if (options.onlyIds && !options.onlyIds.includes(meta.id)) continue;
      if (options.exceptIds && options.exceptIds.includes(meta.id)) continue;
      this.activeHtmlSfxAudios.delete(audio);
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignore HTMLAudioElement pause errors
      }
    }
  }

  /**
   * หยุดเพลงและเสียงประกอบฉากต่อสู้ทั้งหมดทันที (ทั้ง BGM และแทร็ก SFX ยาว เช่น sfx_battle_start)
   */
  public stopBattleAudio(options: { keepResultJingle?: boolean } = {}): void {
    this.stopBgm();
    const exceptIds: SfxId[] = options.keepResultJingle
      ? ['sfx_ui_click', 'sfx_ui_modal', 'sfx_victory_fanfare', 'sfx_defeat_jingle']
      : ['sfx_ui_click', 'sfx_ui_modal'];
    this.stopSfx({ exceptIds });
  }

  public pauseBgm(): void {
    if (!this.currentBgmTrack || this.isBgmPaused) return;
    this.isBgmPaused = true;
    this.stopBgmInternal();
    this.notifyListeners();
  }

  public resumeBgm(): void {
    if (!this.currentBgmTrack || !this.isBgmPaused) return;
    this.isBgmPaused = false;
    this.startBgmLoopInternal(this.currentBgmTrack);
    this.notifyListeners();
  }

  /**
   * หรี่เสียง BGM ชั่วคราว (Audio Ducking) เช่น ตอนปล่อยท่าไม้ตายหรือประกาศผลชนะ
   */
  public duckBgm(durationMs = 1400, duckFactor = 0.25): void {
    if (this.duckTimeoutId) {
      clearTimeout(this.duckTimeoutId);
      this.duckTimeoutId = null;
    }
    this.duckMultiplier = clamp01(duckFactor);
    this.syncGainNodes();

    if (durationMs > 0 && typeof setTimeout === 'function') {
      this.duckTimeoutId = setTimeout(() => {
        this.duckMultiplier = 1.0;
        this.duckTimeoutId = null;
        this.syncGainNodes();
      }, durationMs);
    }
  }

  private stopBgmInternal(): void {
    this.pendingHtmlBgmUnlock = false;
    if (this.bgmFadeTimerId !== null) {
      clearInterval(this.bgmFadeTimerId);
      this.bgmFadeTimerId = null;
    }
    if (this.bgmIntervalId !== null) {
      clearInterval(this.bgmIntervalId);
      this.bgmIntervalId = null;
    }
    if (this.activeHtmlBgmAudio) {
      try {
        this.activeHtmlBgmAudio.loop = false;
        this.activeHtmlBgmAudio.pause();
        this.activeHtmlBgmAudio.currentTime = 0;
      } catch {
        // Ignore HTMLAudioElement pause errors
      }
      this.activeHtmlBgmAudio = null;
    }
  }

  private startBgmLoopInternal(trackId: BgmTrackId): void {
    this.stopBgmInternal();

    // 1. ตรวจสอบว่ามีไฟล์เสียงภายนอกลงทะเบียนไว้หรือไม่
    const forceSynth = this.forceSynthBgm;
    this.forceSynthBgm = false;
    const customUrl = forceSynth ? undefined : this.customTrackUrls.get(trackId);
    const trackScale = this.getTrackVolumeScale(trackId);
    if (customUrl && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(customUrl);
        audio.loop = true;
        audio.preload = 'auto';
        const isWandTrack = trackId.startsWith('bgm_wand_');
        const targetVol = this.settings.isMuted
          ? 0
          : clamp01(this.settings.bgmVolume * this.duckMultiplier * trackScale);
        // บทเพลงไม้กายสิทธิ์: เริ่มเล่นจากช่วงกลางเพลง (~35% ของความยาวเพลง) พร้อม Fade-in นุ่มนวล 350ms
        audio.volume = isWandTrack ? 0 : targetVol;
        audio.muted = this.settings.isMuted;
        this.activeHtmlBgmAudio = audio;
        this.pendingHtmlBgmUnlock = false;

        let midSeekApplied = false;
        const applyWandMidStart = () => {
          if (!isWandTrack || midSeekApplied || this.activeHtmlBgmAudio !== audio) return;
          const dur = audio.duration;
          if (Number.isFinite(dur) && dur >= 12) {
            midSeekApplied = true;
            try {
              audio.currentTime = Math.max(0, Math.min(dur - 4, dur * 0.35));
            } catch {
              // Ignore seek errors on unseekable streams
            }
          }
        };

        const runWandFadeIn = () => {
          if (!isWandTrack || this.activeHtmlBgmAudio !== audio) return;
          if (this.bgmFadeTimerId !== null) {
            clearInterval(this.bgmFadeTimerId);
            this.bgmFadeTimerId = null;
          }
          const steps = 7;
          let step = 0;
          this.bgmFadeTimerId = setInterval(() => {
            if (this.activeHtmlBgmAudio !== audio) {
              if (this.bgmFadeTimerId !== null) {
                clearInterval(this.bgmFadeTimerId);
                this.bgmFadeTimerId = null;
              }
              return;
            }
            step += 1;
            const curTarget = this.settings.isMuted
              ? 0
              : clamp01(this.settings.bgmVolume * this.duckMultiplier * this.getTrackVolumeScale(trackId));
            audio.volume = clamp01(curTarget * (step / steps));
            if (step >= steps && this.bgmFadeTimerId !== null) {
              clearInterval(this.bgmFadeTimerId);
              this.bgmFadeTimerId = null;
            }
          }, 50);
        };

        if (isWandTrack) {
          audio.addEventListener?.('loadedmetadata', applyWandMidStart, { once: true });
          if (audio.readyState >= 1) applyWandMidStart();
        }

        audio.addEventListener?.('error', () => {
          if (this.activeHtmlBgmAudio !== audio) return;
          this.activeHtmlBgmAudio = null;
          this.pendingHtmlBgmUnlock = false;
          if (!this.bgmIntervalId && !this.isBgmPaused) {
            this.startSynthBgmSequencer(trackId);
          }
        });

        void audio
          .play()
          .then(() => {
            if (this.activeHtmlBgmAudio !== audio) {
              try {
                audio.pause();
                audio.currentTime = 0;
              } catch {
                // Ignore HTMLAudioElement pause errors
              }
              return;
            }
            this.pendingHtmlBgmUnlock = false;
            if (isWandTrack) {
              applyWandMidStart();
              runWandFadeIn();
            }
          })
          .catch((err) => {
            if (this.activeHtmlBgmAudio !== audio) return;
            if (isAutoplayBlockedError(err)) {
              // เบราว์เซอร์บล็อก Autoplay ก่อนคลิกแรก: รอให้คลิกแรกปลดล็อกไฟล์จริง ไม่สลับหนีเป็น Synth
              this.pendingHtmlBgmUnlock = true;
              return;
            }
            // หากโหลดหรือเล่นไฟล์ไม่ได้จริง ให้สลับมาใช้ Synthesizer แทนอัตโนมัติ
            this.activeHtmlBgmAudio = null;
            this.pendingHtmlBgmUnlock = false;
            this.startSynthBgmSequencer(trackId);
          });
        return;
      } catch {
        this.activeHtmlBgmAudio = null;
        this.pendingHtmlBgmUnlock = false;
      }
    }

    // 2. ใช้ Built-in Web Audio Synthesizer
    this.startSynthBgmSequencer(trackId);
  }

  private startSynthBgmSequencer(trackId: BgmTrackId): void {
    if (typeof window === 'undefined') return;
    const meta = BGM_TRACK_METADATA[trackId];
    const pattern = BGM_SYNTH_PATTERNS[trackId];
    if (!meta || !pattern) return;

    // 16th-note step duration in ms (60,000 / BPM / 2 for 8th-note feel)
    const stepMs = Math.max(110, Math.round(60000 / meta.bpm / 2));

    this.bgmIntervalId = setInterval(() => {
      if (this.settings.isMuted || this.settings.bgmVolume <= 0.01 || this.isBgmPaused) {
        return;
      }
      const ctx = this.ensureAudioContext();
      if (!ctx || ctx.state !== 'running' || !this.bgmGain) {
        return;
      }

      const step = this.bgmStepIndex % 16;
      this.bgmStepIndex = (this.bgmStepIndex + 1) % 16;
      const stepSec = stepMs / 1000;

      const leadMidi = pattern.lead[step];
      if (leadMidi !== null && leadMidi !== undefined) {
        this.triggerSynthNote(
          ctx,
          this.bgmGain,
          midiToFreq(leadMidi),
          pattern.leadWave,
          stepSec * 0.92,
          0.14
        );
      }

      const arpMidi = pattern.arp[step];
      const synthScale = this.getTrackVolumeScale(trackId);
      if (arpMidi !== null && arpMidi !== undefined) {
        this.triggerSynthNote(
          ctx,
          this.bgmGain,
          midiToFreq(arpMidi),
          pattern.arpWave,
          stepSec * 0.7,
          0.075 * synthScale
        );
      }

      const bassMidi = pattern.bass[step];
      if (bassMidi !== null && bassMidi !== undefined) {
        this.triggerSynthNote(
          ctx,
          this.bgmGain,
          midiToFreq(bassMidi),
          pattern.bassWave,
          stepSec * 1.35,
          0.16 * synthScale
        );
      }

      if (pattern.percussionEverySteps > 0 && step % pattern.percussionEverySteps === 0) {
        const isDownbeat = step % 4 === 0;
        this.triggerPercussionTick(
          ctx,
          this.bgmGain,
          isDownbeat ? 110 : 220,
          (isDownbeat ? 0.08 : 0.04) * synthScale
        );
      }
    }, stepMs);
  }

  private triggerSynthNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    wave: OscillatorType,
    durationSec: number,
    peakGain: number
  ): void {
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.05, durationSec));

      osc.connect(gain);
      gain.connect(dest);

      osc.start(now);
      osc.stop(now + Math.max(0.06, durationSec + 0.01));
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  private triggerPercussionTick(
    ctx: AudioContext,
    dest: AudioNode,
    startFreq: number,
    peakGain: number
  ): void {
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.065);

      gain.gain.setValueAtTime(peakGain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

      osc.connect(gain);
      gain.connect(dest);

      osc.start(now);
      osc.stop(now + 0.075);
    } catch {
      // Ignore Web Audio scheduling errors
    }
  }

  /**
   * ทดลองฟังเสียง BGM แบบสังเคราะห์ดั้งเดิม (ข้ามไฟล์ Custom เพื่อเปรียบเทียบใน Audio Studio)
   */
  public playSynthOnlyBgm(trackId: BgmTrackId): void {
    this.forceSynthBgm = true;
    this.playBgm(trackId, { forceRestart: true });
  }

  /**
   * เล่นเสียงเอฟเฟกต์ (SFX) พร้อมบันทึกประวัติและสังเคราะห์เสียงตามประเภท
   */
  public playSfx(sfxId: SfxId, options: PlaySfxOptions = {}): void {
    this.playSfxInternal(sfxId, options, false);
  }

  /**
   * ทดลองฟังเสียง SFX แบบสังเคราะห์ดั้งเดิม (ข้ามไฟล์ Custom เพื่อเปรียบเทียบใน Audio Studio)
   */
  public playSynthOnlySfx(sfxId: SfxId, options: PlaySfxOptions = {}): void {
    this.playSfxInternal(sfxId, options, true);
  }

  private playSfxInternal(sfxId: SfxId, options: PlaySfxOptions = {}, synthOnly = false): void {
    this.recentSfxLog.push({ id: sfxId, timestamp: Date.now() });
    if (this.recentSfxLog.length > 60) {
      this.recentSfxLog.shift();
    }

    if (this.settings.isMuted || this.settings.sfxVolume <= 0.01) {
      return;
    }

    if (!options.ignoreCategoryToggle) {
      if (sfxId === 'sfx_enhance_success' && !this.settings.enhanceSuccessSfxEnabled) {
        return;
      }
      if (sfxId === 'sfx_enhance_fail' && !this.settings.enhanceFailSfxEnabled) {
        return;
      }
    }

    const combinedScale = clampTrackVolumeScale(
      (options.volumeScale ?? 1) * this.getTrackVolumeScale(sfxId)
    );

    if (sfxId === 'sfx_enhance_success' || sfxId === 'sfx_enhance_fail') {
      this.stopSfx({ onlyIds: ['sfx_enhance_hammer'] });
    }

    // 1. ตรวจสอบไฟล์เสียงภายนอกก่อน (ยกเว้นโหมดฟังเทียบ Synth)
    // ป้องกันเสียงซ้อน: หาก sfx_battle_start เป็นไฟล์เพลงเต็มขนาดใหญ่ (> 350 KB) และกำลังเล่น BGM ฉากต่อสู้อยู่
    // ให้ใช้เสียง Fanfare สังเคราะห์สั้นๆ แทน เพื่อไม่ให้เพลง 2 เพลงเล่นซ้อนกันตลอดทั้งฉาก
    const customMeta = this.customTrackMeta.get(sfxId);
    const isLongBattleStartMusicOverBgm =
      sfxId === 'sfx_battle_start' &&
      Boolean(this.currentBgmTrack) &&
      typeof customMeta?.sizeBytes === 'number' &&
      customMeta.sizeBytes > 350_000;
    const customUrl =
      synthOnly || isLongBattleStartMusicOverBgm ? undefined : this.customTrackUrls.get(sfxId);
    if (customUrl && typeof Audio !== 'undefined') {
      try {
        if (
          sfxId === 'sfx_battle_start' ||
          sfxId === 'sfx_victory_fanfare' ||
          sfxId === 'sfx_defeat_jingle' ||
          sfxId === 'sfx_enhance_hammer'
        ) {
          this.stopSfx({ onlyIds: [sfxId] });
        }
        const audio = new Audio(customUrl);
        audio.preload = 'auto';
        audio.volume = clamp01(this.settings.sfxVolume * combinedScale);
        audio.muted = this.settings.isMuted;
        if (options.speedRate && options.speedRate > 0) {
          audio.playbackRate = Math.max(0.75, Math.min(1.6, options.speedRate));
        }
        this.activeHtmlSfxAudios.set(audio, { id: sfxId, baseScale: combinedScale });
        audio.addEventListener?.('ended', () => {
          this.activeHtmlSfxAudios.delete(audio);
        });
        audio.addEventListener?.('error', () => {
          this.activeHtmlSfxAudios.delete(audio);
        });
        void audio
          .play()
          .then(() => {
            if (!this.activeHtmlSfxAudios.has(audio)) {
              try {
                audio.pause();
                audio.currentTime = 0;
              } catch {
                // Ignore HTMLAudioElement pause errors
              }
            }
          })
          .catch((err) => {
            const stillActive = this.activeHtmlSfxAudios.has(audio);
            this.activeHtmlSfxAudios.delete(audio);
            if (!stillActive || isAutoplayBlockedError(err)) return;
            this.synthesizeSfx(sfxId, { ...options, volumeScale: combinedScale });
          });
        return;
      } catch {
        // Fallback to synth
      }
    }

    // 2. สังเคราะห์เสียงด้วย Web Audio API
    this.synthesizeSfx(sfxId, { ...options, volumeScale: combinedScale });
  }

  private synthesizeSfx(sfxId: SfxId, options: PlaySfxOptions): void {
    const ctx = this.ensureAudioContext();
    if (!ctx || !this.sfxGain) return;
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
      void ctx.resume().catch(() => {});
    }

    const vol = clamp01((options.volumeScale ?? 1) * 0.35);
    const rate = Math.max(0.75, Math.min(2.0, options.speedRate ?? 1));
    const pitch = options.pitchShift ?? 1;

    switch (sfxId) {
      case 'sfx_ui_click':
        this.playSweep(ctx, 560 * pitch, 780 * pitch, 0.045 / rate, 'sine', vol * 0.65);
        break;

      case 'sfx_ui_modal':
        this.playArpNotes(ctx, [523.25, 659.25], 0.055 / rate, 'triangle', vol * 0.7);
        break;

      case 'sfx_battle_start':
        this.playArpNotes(ctx, [392, 493.88, 587.33, 783.99], 0.08 / rate, 'sawtooth', vol * 0.9);
        break;

      case 'sfx_swap_in':
        this.playSweep(ctx, 280, 680, 0.14 / rate, 'triangle', vol * 0.85);
        break;

      case 'sfx_cast_windup':
        this.playSweep(ctx, 310, 620, 0.16 / rate, 'sine', vol * 0.75);
        break;

      case 'sfx_hit_normal':
        this.playSweep(ctx, 190 * pitch, 65 * pitch, 0.095 / rate, 'square', vol * 0.95);
        this.playNoiseBurst(ctx, 0.065 / rate, 900, vol * 0.7);
        break;

      case 'sfx_hit_crit':
        this.playSweep(ctx, 320, 48, 0.16 / rate, 'sawtooth', vol * 1.15);
        this.playNoiseBurst(ctx, 0.13 / rate, 1400, vol * 1.0);
        this.playArpNotes(ctx, [880, 1174.66], 0.05 / rate, 'square', vol * 0.8);
        break;

      case 'sfx_dodge_miss':
        this.playSweep(ctx, 640, 260, 0.11 / rate, 'sine', vol * 0.7);
        this.playNoiseBurst(ctx, 0.08 / rate, 2200, vol * 0.45);
        break;

      case 'sfx_shield_block':
        this.playArpNotes(ctx, [440, 554.37], 0.06 / rate, 'square', vol * 0.85);
        break;

      case 'sfx_shield_shatter':
        this.playNoiseBurst(ctx, 0.16 / rate, 1800, vol * 0.95);
        this.playArpNotes(ctx, [784, 587, 392], 0.055 / rate, 'sawtooth', vol * 0.85);
        break;

      // 9 Elemental Skill SFX
      case 'sfx_skill_fire':
        this.playNoiseBurst(ctx, 0.18 / rate, 1100, vol * 0.95);
        this.playSweep(ctx, 240, 520, 0.17 / rate, 'sawtooth', vol * 0.85);
        break;

      case 'sfx_skill_water':
        this.playArpNotes(ctx, [392, 523.25, 659.25, 587.33], 0.055 / rate, 'sine', vol * 0.85);
        break;

      case 'sfx_skill_wind':
        this.playNoiseBurst(ctx, 0.18 / rate, 2400, vol * 0.75);
        this.playSweep(ctx, 420, 860, 0.15 / rate, 'triangle', vol * 0.75);
        break;

      case 'sfx_skill_lightning':
        this.playArpNotes(ctx, [987.77, 659.25, 1318.5, 523.25], 0.04 / rate, 'sawtooth', vol * 0.95);
        this.playNoiseBurst(ctx, 0.12 / rate, 3000, vol * 0.8);
        break;

      case 'sfx_skill_ice':
        this.playArpNotes(ctx, [1046.5, 1318.5, 1567.98], 0.05 / rate, 'sine', vol * 0.8);
        break;

      case 'sfx_skill_plant':
        this.playArpNotes(ctx, [329.63, 440, 554.37], 0.065 / rate, 'triangle', vol * 0.85);
        break;

      case 'sfx_skill_earth':
        this.playSweep(ctx, 135, 42, 0.22 / rate, 'sawtooth', vol * 1.1);
        this.playNoiseBurst(ctx, 0.15 / rate, 450, vol * 0.95);
        break;

      case 'sfx_skill_poison':
        this.playArpNotes(ctx, [311.13, 293.66, 261.63, 246.94], 0.055 / rate, 'square', vol * 0.75);
        break;

      case 'sfx_skill_psychic':
        this.playSweep(ctx, 740, 440, 0.18 / rate, 'sine', vol * 0.85);
        this.playSweep(ctx, 370, 880, 0.18 / rate, 'triangle', vol * 0.65);
        break;

      case 'sfx_skill_metal':
        this.playArpNotes(ctx, [987.77, 1318.51, 880, 1479.98], 0.035 / rate, 'triangle', vol * 0.9);
        this.playNoiseBurst(ctx, 0.08 / rate, 2400, vol * 0.7);
        break;

      case 'sfx_skill_light':
        this.playArpNotes(ctx, [783.99, 987.77, 1174.66, 1567.98], 0.05 / rate, 'sine', vol * 0.85);
        this.playSweep(ctx, 660, 1320, 0.17 / rate, 'triangle', vol * 0.65);
        break;

      case 'sfx_skill_dark':
        this.playArpNotes(ctx, [246.94, 220, 185, 146.83], 0.06 / rate, 'sawtooth', vol * 0.85);
        this.playSweep(ctx, 260, 68, 0.22 / rate, 'triangle', vol * 0.9);
        this.playNoiseBurst(ctx, 0.14 / rate, 650, vol * 0.75);
        break;

      // Neutral Branch Skill SFX
      case 'sfx_skill_martial':
        this.playSweep(ctx, 280, 75, 0.13 / rate, 'sawtooth', vol * 1.0);
        this.playNoiseBurst(ctx, 0.09 / rate, 1200, vol * 0.85);
        break;

      case 'sfx_skill_defense':
        this.playArpNotes(ctx, [293.66, 440, 587.33], 0.07 / rate, 'triangle', vol * 0.85);
        break;

      case 'sfx_skill_medical':
        this.playArpNotes(ctx, [523.25, 659.25, 783.99, 1046.5], 0.065 / rate, 'sine', vol * 0.8);
        break;

      case 'sfx_skill_trick':
        this.playArpNotes(ctx, [466.16, 622.25, 554.37, 739.99], 0.05 / rate, 'triangle', vol * 0.8);
        break;

      // Signature Ultimate Cut-in & Impact
      case 'sfx_sig_cutin':
        this.duckBgm(1600, 0.22);
        this.playArpNotes(ctx, [440, 554.37, 659.25, 880, 1108.73], 0.07 / rate, 'sawtooth', vol * 1.0);
        break;

      case 'sfx_sig_impact':
        this.playSweep(ctx, 360, 38, 0.28 / rate, 'sawtooth', vol * 1.2);
        this.playNoiseBurst(ctx, 0.24 / rate, 1000, vol * 1.1);
        break;

      // Status, Heal, KO
      case 'sfx_heal':
        this.playArpNotes(ctx, [523.25, 659.25, 783.99, 987.77], 0.065 / rate, 'sine', vol * 0.8);
        break;

      case 'sfx_buff':
        this.playArpNotes(ctx, [440, 554.37, 659.25], 0.06 / rate, 'triangle', vol * 0.75);
        break;

      case 'sfx_debuff':
      case 'sfx_status_cc':
        this.playArpNotes(ctx, [392, 349.23, 311.13], 0.07 / rate, 'sawtooth', vol * 0.75);
        break;

      case 'sfx_status_stun':
        // มึนงง/สตั้น: แรงกระแทกสั้น + เสียงวิ้งแกว่งลง
        this.playSweep(ctx, 240 * pitch, 95 * pitch, 0.1 / rate, 'triangle', vol * 0.85);
        this.playArpNotes(ctx, [784 * pitch, 622.25 * pitch, 740 * pitch, 523.25 * pitch], 0.055 / rate, 'sine', vol * 0.7);
        break;

      case 'sfx_status_sleep':
        // หลับลึก: โน้ตกล่อมเบาๆ ลอยลงช้าๆ
        this.playArpNotes(ctx, [659.25 * pitch, 587.33 * pitch, 493.88 * pitch, 392 * pitch], 0.095 / rate, 'sine', vol * 0.7);
        break;

      case 'sfx_status_freeze':
        // แช่แข็ง: เสียงผลึกน้ำแข็งแหลมใส + ไอเย็นแตกตัว
        this.playArpNotes(ctx, [1567.98 * pitch, 2093 * pitch, 1760 * pitch, 2637 * pitch], 0.04 / rate, 'triangle', vol * 0.65);
        this.playNoiseBurst(ctx, 0.14 / rate, 4200, vol * 0.55);
        break;

      case 'sfx_status_confusion':
        // สับสน: โน้ตเพี้ยนแกว่งขึ้นลงแบบมึนงงจิต
        this.playArpNotes(ctx, [440 * pitch, 554.37 * pitch, 415.3 * pitch, 622.25 * pitch, 369.99 * pitch], 0.052 / rate, 'triangle', vol * 0.72);
        break;

      case 'sfx_status_paralysis':
        // อัมพาต: กระแสไฟฟ้าช็อตเปรี๊ยะๆ ถี่สั้น
        this.playArpNotes(ctx, [1120 * pitch, 680 * pitch, 1340 * pitch, 590 * pitch], 0.032 / rate, 'square', vol * 0.6);
        this.playNoiseBurst(ctx, 0.1 / rate, 3000, vol * 0.65);
        break;

      case 'sfx_status_petrify':
        // กลายเป็นหิน: เสียงหินบดหนักต่ำแข็งทื่อ
        this.playSweep(ctx, 180 * pitch, 62 * pitch, 0.22 / rate, 'sawtooth', vol * 0.85);
        this.playNoiseBurst(ctx, 0.16 / rate, 750, vol * 0.7);
        break;

      case 'sfx_status_silence':
        // ใบ้/ปิดผนึก: เสียงกดปิดความถี่วูบลงเฉียบพลัน
        this.playSweep(ctx, 640 * pitch, 140 * pitch, 0.16 / rate, 'sine', vol * 0.78);
        this.playArpNotes(ctx, [329.63 * pitch, 246.94 * pitch], 0.06 / rate, 'triangle', vol * 0.6);
        break;

      case 'sfx_status_root':
        // ตรึงร่าง: เสียงเถาวัลย์รัดพันแน่น
        this.playArpNotes(ctx, [220 * pitch, 277.18 * pitch, 196 * pitch], 0.055 / rate, 'triangle', vol * 0.75);
        this.playNoiseBurst(ctx, 0.11 / rate, 1400, vol * 0.5);
        break;

      case 'sfx_status_blind':
        // ตาบอด: หมอกควันฟุ้งมืดสั้นๆ
        this.playSweep(ctx, 420 * pitch, 160 * pitch, 0.18 / rate, 'sine', vol * 0.65);
        this.playNoiseBurst(ctx, 0.15 / rate, 1100, vol * 0.55);
        break;

      case 'sfx_status_taunt':
        // ยั่วยุ: เสียงคำราม/แตรท้าทายสั้นหนัก
        this.playArpNotes(ctx, [293.66 * pitch, 369.99 * pitch, 440 * pitch], 0.05 / rate, 'sawtooth', vol * 0.78);
        break;

      case 'sfx_status_burn':
        // เผาไหม้: เสียงเปลวไฟลุกฟู่
        this.playSweep(ctx, 260 * pitch, 520 * pitch, 0.14 / rate, 'sawtooth', vol * 0.62);
        this.playNoiseBurst(ctx, 0.16 / rate, 2200, vol * 0.7);
        break;

      case 'sfx_status_poison':
        // พิษ: ฟองพิษปุดๆ กัดกร่อน
        this.playArpNotes(ctx, [280 * pitch, 340 * pitch, 240 * pitch, 310 * pitch], 0.048 / rate, 'sine', vol * 0.72);
        break;

      case 'sfx_status_bleed':
        // เลือดไหล: เสียงเฉือนคมสั้น + หยดลึก
        this.playSweep(ctx, 980 * pitch, 210 * pitch, 0.11 / rate, 'sawtooth', vol * 0.72);
        this.playNoiseBurst(ctx, 0.08 / rate, 2600, vol * 0.55);
        break;

      case 'sfx_status_curse':
        // คำสาปมรณะ: เสียงโหยหวนต่ำมืดมน
        this.playArpNotes(ctx, [311.13 * pitch, 293.66 * pitch, 233.08 * pitch, 185 * pitch], 0.075 / rate, 'sawtooth', vol * 0.72);
        break;

      case 'sfx_unit_ko':
        this.playSweep(ctx, 300, 52, 0.28 / rate, 'sawtooth', vol * 1.0);
        break;

      // Result Fanfare & Jingles
      case 'sfx_victory_fanfare':
        this.duckBgm(2600, 0.15);
        this.playArpNotes(
          ctx,
          [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5],
          0.11,
          'triangle',
          vol * 1.05
        );
        break;

      case 'sfx_defeat_jingle':
        this.duckBgm(2400, 0.18);
        this.playArpNotes(
          ctx,
          [440, 415.3, 392, 349.23],
          0.16,
          'triangle',
          vol * 0.9
        );
        break;

      case 'sfx_star_tick':
        this.playArpNotes(ctx, [880, 1174.66], 0.06, 'sine', vol * 0.85);
        break;

      case 'sfx_egg_hatch':
      case 'sfx_upgrade_success':
        this.playArpNotes(ctx, [587.33, 739.99, 880, 1174.66], 0.075, 'triangle', vol * 0.9);
        break;

      // Workshop SFX: Craft, Enhance, Enchant, Salvage
      case 'sfx_craft_success':
        this.playSweep(ctx, 1320 * pitch, 987.77 * pitch, 0.11 / rate, 'triangle', vol * 0.65);
        this.playArpNotes(ctx, [587.33, 739.99, 880, 1174.66, 1479.98], 0.068 / rate, 'triangle', vol * 0.95);
        this.playArpNotes(ctx, [1760, 2349.32], 0.09 / rate, 'sine', vol * 0.45);
        break;

      case 'sfx_enhance_hammer':
        this.playSweep(ctx, 210 * pitch, 72 * pitch, 0.085 / rate, 'triangle', vol * 1.0);
        this.playSweep(ctx, 1680 * pitch, 1480 * pitch, 0.16 / rate, 'square', vol * 0.4);
        this.playArpNotes(ctx, [1240 * pitch, 1860 * pitch], 0.025 / rate, 'sine', vol * 0.55);
        this.playNoiseBurst(ctx, 0.075 / rate, 3200, vol * 0.72);
        break;

      case 'sfx_enhance_success':
        this.playSweep(ctx, 1046.5 * pitch, 1567.98 * pitch, 0.11 / rate, 'sine', vol * 0.65);
        this.playArpNotes(ctx, [523.25, 659.25, 783.99, 1046.5, 1318.51], 0.072 / rate, 'triangle', vol * 1.0);
        this.playArpNotes(ctx, [1567.98, 2093], 0.085 / rate, 'sine', vol * 0.55);
        break;

      case 'sfx_enhance_fail':
        this.playSweep(ctx, 185 * pitch, 58 * pitch, 0.22 / rate, 'sawtooth', vol * 0.85);
        this.playNoiseBurst(ctx, 0.14 / rate, 780, vol * 0.8);
        this.playArpNotes(ctx, [349.23, 311.13, 261.63, 207.65], 0.095 / rate, 'triangle', vol * 0.85);
        break;

      case 'sfx_enchant_cast':
        this.playSweep(ctx, 440 * pitch, 1320 * pitch, 0.24 / rate, 'sine', vol * 0.65);
        this.playArpNotes(ctx, [659.25, 830.61, 987.77, 1318.51, 1661.22], 0.055 / rate, 'sine', vol * 0.85);
        this.playArpNotes(ctx, [987.77, 1479.98], 0.09 / rate, 'triangle', vol * 0.45);
        break;

      case 'sfx_salvage_dismantle':
        this.playNoiseBurst(ctx, 0.13 / rate, 2400, vol * 0.85);
        this.playArpNotes(ctx, [783.99, 622.25, 466.16, 349.23], 0.048 / rate, 'square', vol * 0.58);
        this.playSweep(ctx, 520 * pitch, 140 * pitch, 0.18 / rate, 'sawtooth', vol * 0.65);
        this.playArpNotes(ctx, [880, 1174.66], 0.075 / rate, 'sine', vol * 0.5);
        break;

      case 'sfx_workshop_error':
        this.playArpNotes(ctx, [230 * pitch, 175 * pitch], 0.075 / rate, 'square', vol * 0.55);
        break;
    }
  }

  private playSweep(
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    durationSec: number,
    wave: OscillatorType,
    peakGain: number
  ): void {
    if (!this.sfxGain) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = wave;
      osc.frequency.setValueAtTime(Math.max(20, startFreq), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + Math.max(0.03, durationSec));

      gain.gain.setValueAtTime(peakGain, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.035, durationSec));

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now);
      osc.stop(now + Math.max(0.04, durationSec + 0.01));
    } catch {
      // Ignore scheduling errors
    }
  }

  private playArpNotes(
    ctx: AudioContext,
    freqs: number[],
    stepSec: number,
    wave: OscillatorType,
    peakGain: number
  ): void {
    if (!this.sfxGain) return;
    freqs.forEach((freq, idx) => {
      try {
        const start = ctx.currentTime + idx * stepSec;
        const dur = stepSec * 1.15;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = wave;
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(peakGain, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + Math.max(0.035, dur));

        osc.connect(gain);
        gain.connect(this.sfxGain!);

        osc.start(start);
        osc.stop(start + Math.max(0.04, dur + 0.01));
      } catch {
        // Ignore scheduling errors
      }
    });
  }

  private playNoiseBurst(
    ctx: AudioContext,
    durationSec: number,
    cutoffHz: number,
    peakGain: number
  ): void {
    if (!this.sfxGain) return;
    try {
      const sampleRate = ctx.sampleRate || 44100;
      const frameCount = Math.max(128, Math.floor(sampleRate * durationSec));
      const buffer = ctx.createBuffer(1, frameCount, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < frameCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cutoffHz, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(peakGain, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + Math.max(0.03, durationSec));

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);

      noise.start(ctx.currentTime);
      noise.stop(ctx.currentTime + Math.max(0.035, durationSec));
    } catch {
      // Ignore noise buffer errors
    }
  }
}

export function resolveStatusCcSfx(ccType?: string | null): SfxId {
  const key = (ccType || '').trim().toLowerCase();
  switch (key) {
    case 'stun':
      return 'sfx_status_stun';
    case 'sleep':
      return 'sfx_status_sleep';
    case 'freeze':
      return 'sfx_status_freeze';
    case 'confuse':
    case 'confusion':
      return 'sfx_status_confusion';
    case 'paralysis':
    case 'paralyze':
      return 'sfx_status_paralysis';
    case 'petrify':
    case 'stone_curse':
      return 'sfx_status_petrify';
    case 'silence':
      return 'sfx_status_silence';
    case 'root':
      return 'sfx_status_root';
    case 'blind':
      return 'sfx_status_blind';
    case 'taunt':
      return 'sfx_status_taunt';
    case 'burn':
    case 'hellfire':
    case 'blaze':
      return 'sfx_status_burn';
    case 'poison':
    case 'venom':
      return 'sfx_status_poison';
    case 'bleed':
      return 'sfx_status_bleed';
    case 'curse':
    case 'death_curse':
      return 'sfx_status_curse';
    default:
      return 'sfx_status_cc';
  }
}

export const audioManager = new AudioManager();

