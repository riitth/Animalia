/**
 * Campaign View (Phase 2 - Task 2.2 & 2.4)
 * หน้าจอด่านผจญภัย บทที่ 1: ป่าฝนต้นกำเนิดวิญญาณ (1v1 Tag Relay & Comprehensive Tutorial)
 */

import {
  campaignManager,
  StageDefinition,
  CampaignBattleResult,
  type CampaignDifficulty,
  type ChapterStarChestStatus,
  type ChapterStarChestRewards,
  type ChapterStarMilestoneTier,
} from '../engine/campaign_manager';
import {
  saveManager,
  EggType,
  GridRow,
  validateTeamRoleLimit,
  MAX_SAME_ROLE_PER_TEAM,
  MAX_TEAM_PRESETS,
  HERO_ROLE_LABELS_TH,
  type TeamPresetMode,
  type Rarity,
} from '../engine/save_manager';
import { getElementStoneMeta } from '../engine/skill_board_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { ACCESSORY_BLUEPRINTS, ACCESSORY_SHARDS } from '../engine/crafting_manager';
import { getAllHeroes, getAllEnemies, getAllElements, getElementMultiplier, getAllSkills, getSkillBranch, getSkillSpCost, BATTLE_STANCE_CONFIG, ELEMENT_STATUS_RESIST_MAP, type BattleStance } from '../engine/combat';
import { getSizeInfo } from '../engine/pet_size';
import { getTribeInfo, computeTeamTribeResonance } from '../engine/pet_tribe';
import { resolveEnemyNatureId, renderNatureBadgeHtml } from '../engine/pet_nature';
import { getBattleItemDef, renderBattleItemIconHtml } from '../engine/battle_items';
import { openHeroHeldItemPickerModal, openTeamHeldItemsManagerModal } from './battle_item_modal';
import { wandManager, renderWandIconHtml } from '../engine/wand_manager';
import { getArenaBackgroundUrl, preloadArenaBackground } from './battle_view';
import { openWandQuickModal } from './wand_view';
import { openTribeGuideModal } from './tribe_guide_modal';
import { getSkillIconUrl } from './skill_board_view';
import { getPetSpriteSet } from './pet_sprites';
import { showToast } from './toast';
import { sideQuestManager } from '../engine/side_quest_manager';
import { openSideQuestModal } from './side_quest_view';
import { audioManager, resolveChapterHubBgmTrack } from '../engine/audio_manager';
import type { NavTab } from './header';

const HERO_MAP = new Map(getAllHeroes().map(h => [h.id, h]));
const ENEMY_MAP = new Map(getAllEnemies().map(e => [e.id, e]));
const ELEMENT_MAP = new Map(getAllElements().map(e => [e.id, e]));
const SKILL_MAP = new Map(getAllSkills().map(s => [s.id, s]));

const RARITY_LEAD_RANK: Record<string, number> = { SS: 4, S: 3, A: 2, B: 1, C: 0 };

/**
 * เลือกศัตรูตัวหลัก/บอสประจำด่านสำหรับแสดงภาพบนแผนที่โลก (บทที่ 1–10)
 * ให้ความสำคัญกับบอส/มินิบอสที่มีชื่อ (อยู่ใน HERO_MAP) ก่อนลูกสมุน Void ทั่วไป
 * ตามด้วยความหายากสูงสุด, เลเวลสูงสุด, การมี statModifiers และการมีสไปรต์จริง
 */
function pickStageLeadEnemy(stage: StageDefinition) {
  const enemies = stage.enemies || [];
  if (enemies.length <= 1) return enemies[0] || null;
  let best = enemies[0];
  let bestScore = -1;
  for (let i = 0; i < enemies.length; i++) {
    const en = enemies[i];
    const isNamedHero = HERO_MAP.has(en.heroId);
    const meta = HERO_MAP.get(en.heroId) || ENEMY_MAP.get(en.heroId);
    const rarityRank = RARITY_LEAD_RANK[String(meta?.rarity || '').toUpperCase()] ?? 0;
    const hasStatMod = en.statModifiers ? 1 : 0;
    const hasSprite = Boolean(getPetSpriteSet(en.heroId)?.idle);
    const score =
      (isNamedHero ? 100000 : 0) +
      rarityRank * 10000 +
      (en.level || 0) * 100 +
      hasStatMod * 50 +
      (hasSprite ? 20 : 0) +
      i;
    if (score > bestScore) {
      bestScore = score;
      best = en;
    }
  }
  return best;
}

const ROW_LABELS_TH: Record<GridRow, string> = {
  front: 'แถวหน้า (Front)',
  mid: 'แถวกลาง (Mid)',
  back: 'แถวหลัง (Back)',
};

const ROW_SHORT_TH: Record<GridRow, string> = {
  front: 'หน้า',
  mid: 'กลาง',
  back: 'หลัง',
};

const ROLE_AFFINITY_META: Record<string, { rows: GridRow[]; preferredLabel: string; bonusText: string }> = {
  Tank: { rows: ['front'], preferredLabel: 'หน้า', bonusText: '+5% DEF / +5% Block' },
  Striker: { rows: ['front'], preferredLabel: 'หน้า', bonusText: '+4% ATK / +4% AB' },
  Assassin: { rows: ['mid'], preferredLabel: 'กลาง', bonusText: '+4% CRI / +3 SPD' },
  Controller: { rows: ['mid', 'back'], preferredLabel: 'กลาง/หลัง', bonusText: '+6 HIT / +5% สถานะ' },
  Supporter: { rows: ['back'], preferredLabel: 'หลัง', bonusText: '+8% ฮีล·เกราะ / +5 Max SP' },
};

/**
 * ตรวจสอบความเข้ากันได้ของสายอาชีพกับแถวที่ยืนในโหมด 2v2 3×3
 */
export function get2v2RoleAffinityInfo(role: string, row: GridRow): {
  isMatch: boolean;
  preferredLabel: string;
  bonusText: string;
} {
  const cfg = ROLE_AFFINITY_META[role];
  if (!cfg) {
    return { isMatch: true, preferredLabel: 'ทุกแถว', bonusText: 'สมดุล' };
  }
  return {
    isMatch: cfg.rows.includes(row),
    preferredLabel: cfg.preferredLabel,
    bonusText: cfg.bonusText,
  };
}

/**
 * หาค่าคอลัมน์ (col 0..2) ที่ไม่ทับซ้อนกับคู่หูในแถวเป้าหมาย
 */
export function resolveFree2v2Col(
  preferredCol: number,
  targetRow: GridRow,
  partner: { row: GridRow; col: number }
): number {
  const safePref = preferredCol === 0 || preferredCol === 1 || preferredCol === 2 ? preferredCol : 1;
  if (partner.row !== targetRow || partner.col !== safePref) return safePref;
  for (const c of [1, 0, 2]) {
    if (c !== partner.col) return c;
  }
  return 0;
}

let activeCampaignChapter = 1;
let campaignViewMode: 'map' | 'list' = 'map';
let activeCampaignDifficulty: CampaignDifficulty = 'normal';
let lastSweepResultBanner: { stageId: string; html: string } | null = null;
let pendingCampaignRefreshAfterBriefing = false;
let lastCampaignExtraCallbacks: { onNavigateTab?: (tab: NavTab) => void; onRefreshApp?: () => void } = {};

interface ChapterWorldMapNodePos {
  stageNumber: number;
  x: number; // 0..100 (%)
  y: number; // 0..100 (%)
  labelPos?: 'bottom' | 'top';
}

interface ChapterWorldMapConfig {
  imageUrl: string;
  nodes: ChapterWorldMapNodePos[];
}

/**
 * แผนที่โลกประจำบท (World Map & Winding Stage Path)
 * รองรับการขยายครบทุกบทโดยเพิ่มข้อมูลภาพและพิกัด 10 ด่านต่อบท
 */
const CHAPTER_WORLD_MAPS: Record<number, ChapterWorldMapConfig> = {
  1: {
    imageUrl: 'assets/maps/chapter1_rainforest_map.jpg',
    nodes: [
      { stageNumber: 1, x: 15, y: 82, labelPos: 'top' },    // ชายป่ารกชัฏ (ลานแสงแดดซ้ายล่าง)
      { stageNumber: 2, x: 17, y: 52, labelPos: 'bottom' }, // หนองน้ำพิษซึม (เห็ดพิษเรืองแสง)
      { stageNumber: 3, x: 29, y: 34, labelPos: 'bottom' }, // หล่มโคลนดูดกลืน (ทางหินข้ามบึง)
      { stageNumber: 4, x: 40, y: 21, labelPos: 'bottom' }, // สายธารหมอกลวง (สะพานไม้เหนือลำธาร)
      { stageNumber: 5, x: 49, y: 45, labelPos: 'bottom' }, // ถิ่นล่าพรานเงาไพร (มินิบอส: โบราณสถานมอสกลางป่า)
      { stageNumber: 6, x: 61, y: 71, labelPos: 'bottom' }, // ลานหินสะท้อนคลื่น (ลานผาระหว่างน้ำตกคู่)
      { stageNumber: 7, x: 64, y: 30, labelPos: 'bottom' }, // ดงรากไม้หวีดหวิว (โคนรากไม้เรืองแสง)
      { stageNumber: 8, x: 86, y: 74, labelPos: 'top' },    // โพรงกรดละลายวิญญาณ (ปากถ้ำกรดขวาล่าง)
      { stageNumber: 9, x: 83, y: 47, labelPos: 'bottom' }, // ทางขึ้นสู่ยอดพฤกษา (บันไดรากไม้เถาวัลย์)
      { stageNumber: 10, x: 86, y: 19, labelPos: 'bottom' }, // ต้นไม้โลกใจกลางป่าฝน (บอสใหญ่: ต้นไม้โลก)
    ],
  },
  2: {
    imageUrl: 'assets/maps/chapter2_abyssal_ocean_map.jpg',
    nodes: [
      { stageNumber: 1, x: 13, y: 82, labelPos: 'top' },    // แนวปะการังต้องสาป (ซุ้มปะการังแสงแดดซ้ายล่าง)
      { stageNumber: 2, x: 24, y: 58, labelPos: 'bottom' }, // ร่องน้ำดูดโลหิต (ร่องเหวปะการังแดงฝั่งซ้าย)
      { stageNumber: 3, x: 14, y: 31, labelPos: 'bottom' }, // ดงหมอกไซเรน (อ่าวแมงกะพรุนเรืองแสงซ้ายบน)
      { stageNumber: 4, x: 37, y: 24, labelPos: 'bottom' }, // แหลมหนามน้ำแข็งลึก (สะพานปะการังน้ำแข็ง)
      { stageNumber: 5, x: 49, y: 49, labelPos: 'bottom' }, // ปราการเต่าพายุสายฟ้า (มินิบอส: ปราการศิลาสายฟ้ากลางแผนที่)
      { stageNumber: 6, x: 59, y: 80, labelPos: 'top' },    // วังน้ำเดือดฝูงปิรันยา (บ่อน้ำพุร้อนใต้ทะเล)
      { stageNumber: 7, x: 66, y: 28, labelPos: 'bottom' }, // สุสานวิญญาณน้ำวน (ซากเรืออับปางและดวงไฟวิญญาณ)
      { stageNumber: 8, x: 84, y: 76, labelPos: 'top' },    // เหวห้วงแสงลวง (โพรงเหวโคมไฟใต้สมุทรขวาล่าง)
      { stageNumber: 9, x: 87, y: 48, labelPos: 'bottom' }, // ด่านฉลามคลั่งกลางเกลียวคลื่น (วังน้ำวนและขั้นบันไดปะการัง)
      { stageNumber: 10, x: 89, y: 19, labelPos: 'bottom' }, // มหาวิหารจ้าวสมุทรเลเวียธาน (บอสใหญ่: วิหารสมุทรครามขวาบน)
    ],
  },
  3: {
    imageUrl: 'assets/maps/chapter3_emberforge_caldera_map.jpg',
    nodes: [
      { stageNumber: 1, x: 13, y: 85, labelPos: 'top' },    // เชิงเขาเถ้าถ่าน (ทางขึ้นภูเขาไฟซ้ายล่าง)
      { stageNumber: 2, x: 26, y: 74, labelPos: 'bottom' }, // ลำธารหินหนืดเดือด (สะพานหินข้ามธารลาวา)
      { stageNumber: 3, x: 26, y: 50, labelPos: 'bottom' }, // ป่าหินออบซิเดียน (ป่าผลึกออบซิเดียนสีม่วงดำ)
      { stageNumber: 4, x: 32, y: 29, labelPos: 'bottom' }, // เตาหลอมหินบะซอลต์โบราณ (เบ้าหลอมหินโบราณ)
      { stageNumber: 5, x: 49, y: 20, labelPos: 'bottom' }, // ด่านหมูป่าคลั่งปล่องพิโรธ (มินิบอส: ปล่องภูเขาไฟมีควัน)
      { stageNumber: 6, x: 56, y: 63, labelPos: 'bottom' }, // แยกหุบเขาแมกมาคู่ (ลานหินกลางน้ำตกแมกมาคู่)
      { stageNumber: 7, x: 68, y: 42, labelPos: 'top' },    // ป้อมปราการตะกวดลาวา (สันกำแพงหินข้ามหุบเหว)
      { stageNumber: 8, x: 82, y: 79, labelPos: 'top' },    // แท่นบูชามังกรโคโมโด (แท่นบูชาคบเพลิงขวาล่าง)
      { stageNumber: 9, x: 91, y: 48, labelPos: 'bottom' }, // ประตูเตาหลอมคัลโคเทารอย (ซุ้มประตูเตาหลอมสำริด)
      { stageNumber: 10, x: 86, y: 17, labelPos: 'bottom' }, // แกนกลางภูเขาไฟ: ปราการเสวียนอู๋ (บอสใหญ่: ปราการยอดปล่องภูเขาไฟ)
    ],
  },
  4: {
    imageUrl: 'assets/maps/chapter4_tartarus_map.jpg',
    nodes: [
      { stageNumber: 1, x: 15, y: 84, labelPos: 'top' },    // ปากถ้ำรอยแยกใต้พิภพ (ซุ้มประตูหินปากถ้ำซ้ายล่าง)
      { stageNumber: 2, x: 21, y: 58, labelPos: 'bottom' }, // อุโมงค์ผลึกอเมทิสต์ (ห้องผลึกอเมทิสต์สีม่วง)
      { stageNumber: 3, x: 16, y: 26, labelPos: 'bottom' }, // ป่าเห็ดเรืองแสงต้องสาป (ดงเห็ดเรืองแสงซ้ายบน)
      { stageNumber: 4, x: 41, y: 25, labelPos: 'bottom' }, // โถงคลื่นเสียงสะท้อน (โถงเสาหินและวงแหวนคริสตัล)
      { stageNumber: 5, x: 53, y: 49, labelPos: 'bottom' }, // มินิบอส: สะพานแม่น้ำสติกซ์ (สะพานหินข้ามแม่น้ำวิญญาณกลางแผนที่)
      { stageNumber: 6, x: 62, y: 80, labelPos: 'top' },    // สุสานนักรบเงา (ห้องโลงศิลาและตะเกียงวิญญาณ)
      { stageNumber: 7, x: 68, y: 24, labelPos: 'bottom' }, // ถ้ำพายุจิตหลอน (โพรงหมอกจิตและผลึกลอยกลางอากาศ)
      { stageNumber: 8, x: 87, y: 78, labelPos: 'top' },    // ลานบูชาวิญญาณมืด (แท่นอักขระไฟสีน้ำเงินขวาล่าง)
      { stageNumber: 9, x: 83, y: 49, labelPos: 'bottom' }, // หน้าประตูขุมนรกทาร์ทารัส (บันไดคบเพลิงวิญญาณคู่)
      { stageNumber: 10, x: 89, y: 22, labelPos: 'bottom' }, // ประตูขุมนรก: พญาสามเศียรเซอร์เบอรัส (บอสใหญ่: ประตูทาร์ทารัสขวาบน)
    ],
  },
  5: {
    imageUrl: 'assets/maps/chapter5_crimson_mines_map.jpg',
    nodes: [
      { stageNumber: 1, x: 15, y: 80, labelPos: 'top' },    // ปากทางเหมืองดินแดง (อุโมงค์ไม้ค้ำยันซ้ายล่าง)
      { stageNumber: 2, x: 32, y: 55, labelPos: 'bottom' }, // รางขนแร่ผลึกเลือด (สะพานรางรถแร่คริสตัลแดง)
      { stageNumber: 3, x: 15, y: 29, labelPos: 'bottom' }, // ลานสกัดผลึก Void (ลานปั้นจั่นสกัดคริสตัลซ้ายบน)
      { stageNumber: 4, x: 40, y: 20, labelPos: 'bottom' }, // อุโมงค์ไอพิษคริสตัล (ถ้ำผลึกแดงหมอกพิษเขียว)
      { stageNumber: 5, x: 52, y: 45, labelPos: 'bottom' }, // โรงหลอมแร่ต้องห้าม: มินิบอสแมนติคอร์ (โรงหลอมเหล็กกลางแผนที่)
      { stageNumber: 6, x: 62, y: 76, labelPos: 'top' },    // สมรภูมิ 3 แนวรบ: เปิดศึก 3v3 SQUAD (ลานประลองเหมืองขั้นบันได)
      { stageNumber: 7, x: 64, y: 21, labelPos: 'bottom' }, // ขบวนรถแร่แห่งความมืด (ชุมทางรางรถขนแร่ด้านบน)
      { stageNumber: 8, x: 88, y: 79, labelPos: 'top' },    // บ่อหลอมกรดผลึกแดง (บ่อกรดสีเขียวเดือดขวาล่าง)
      { stageNumber: 9, x: 82, y: 50, labelPos: 'bottom' }, // ด่านองครักษ์ราชันย์อสรพิษ (บันไดเสางูคู่)
      { stageNumber: 10, x: 90, y: 21, labelPos: 'bottom' }, // ใจกลางเหมืองคริสตัล: ราชันย์บาซิลิสก์ (บอสใหญ่: บัลลังก์ผลึกแม่สีเลือดขวาบน)
    ],
  },
  6: {
    imageUrl: 'assets/maps/chapter6_sunscorched_dunes_map.jpg',
    nodes: [
      { stageNumber: 1, x: 16, y: 82, labelPos: 'top' },    // หลุมทรายยุบเหนือเหมืองถล่ม (หลุมยุบดินแดงซ้ายล่าง)
      { stageNumber: 2, x: 16, y: 50, labelPos: 'bottom' }, // ค่ายธงรบแห่งความว่างเปล่า (ค่ายธงม่วงและกองไฟซ้ายกลาง)
      { stageNumber: 3, x: 16, y: 20, labelPos: 'bottom' }, // ซากเสาโอเบลิสก์ต้องสาป (กลุ่มเสาโอเบลิสก์เรืองแสงซ้ายบน)
      { stageNumber: 4, x: 38, y: 23, labelPos: 'bottom' }, // พายุทรายภาพลวงตา (ซุ้มผาหินทรายและทางทรายทอง)
      { stageNumber: 5, x: 47, y: 52, labelPos: 'bottom' }, // มินิบอส: ประตูพีระมิดสุริยัน (ลานพีระมิดสฟิงซ์กลางแผนที่)
      { stageNumber: 6, x: 61, y: 78, labelPos: 'top' },    // ห้องโถงมัมมี่เพลิงสุริยัน (ลานวิหารกระถางเพลิงม่วงด้านล่าง)
      { stageNumber: 7, x: 66, y: 24, labelPos: 'bottom' }, // ลานพิธีกรรมสุริยคราส (แท่นนาฬิกาแดดวงแหวนคริสตัลแดง)
      { stageNumber: 8, x: 86, y: 77, labelPos: 'top' },    // กองพันออบซิเดียนแห่งวิหาร (สะพานรูปปั้นสุนัขป่าออบซิเดียนขวาล่าง)
      { stageNumber: 9, x: 80, y: 46, labelPos: 'bottom' }, // ด่านองครักษ์ยอดพีระมิด (บันไดพีระมิดเสาสฟิงซ์คู่)
      { stageNumber: 10, x: 91, y: 18, labelPos: 'bottom' }, // บอสใหญ่: ยอดมหาวิหารสุริยัน (บัลลังก์สุริยคราสขวาบน)
    ],
  },
  7: {
    imageUrl: 'assets/maps/chapter7_floating_citadel_map.jpg',
    nodes: [
      { stageNumber: 1, x: 17, y: 80, labelPos: 'top' },    // ท่าจอดเกาะศิลาลอยฟ้า (ท่าเรือลอยฟ้าโคมอำพันซ้ายล่าง)
      { stageNumber: 2, x: 20, y: 55, labelPos: 'bottom' }, // สะพานโซ่พายุลมกรด (สะพานแขวนโซ่ข้ามทะเลเมฆ)
      { stageNumber: 3, x: 21, y: 31, labelPos: 'bottom' }, // หอคอยกังหันวายุชั้นนอก (หอคอยกังหันลมซ้ายบน)
      { stageNumber: 4, x: 41, y: 24, labelPos: 'bottom' }, // ลานสายล่อฟ้า Void (ลานเสาขดลวดสายฟ้า 4 ต้น)
      { stageNumber: 5, x: 52, y: 49, labelPos: 'bottom' }, // มินิบอส: แกนกังหันวายุคามาอิตาจิ (วิหารวงแหวนทองเหลืองกลางแผนที่)
      { stageNumber: 6, x: 62, y: 69, labelPos: 'bottom' }, // ทางเดินเมฆพายุอัสนี (สะพานหินเสาสายฟ้าสีน้ำเงิน)
      { stageNumber: 7, x: 68, y: 28, labelPos: 'bottom' }, // ห้องเครื่องดูดพลังงานเวหา (แท่นปฏิกรณ์คริสตัลสายฟ้า)
      { stageNumber: 8, x: 84, y: 78, labelPos: 'top' },    // กองพันเหยี่ยววายุทมิฬ (ลานป้อมรูปปั้นเหยี่ยวและธงลมขวาล่าง)
      { stageNumber: 9, x: 80, y: 46, labelPos: 'bottom' }, // ด่านองครักษ์หอคอยอัสนี (บันไดศิลาเสาโอเบลิสก์สายฟ้า)
      { stageNumber: 10, x: 89, y: 19, labelPos: 'bottom' }, // บอสใหญ่: ยอดหอคอยแกนอัสนีธันเดอร์เบิร์ด (แท่นตราสายฟ้าทองคำขวาบน)
    ],
  },
  8: {
    imageUrl: 'assets/maps/chapter8_frostbound_city_map.jpg',
    nodes: [
      { stageNumber: 1, x: 16, y: 81, labelPos: 'top' },    // ชานเมืองหิมะถล่ม (ประตูชานเมืองตะเกียงอำพันซ้ายล่าง)
      { stageNumber: 2, x: 24, y: 50, labelPos: 'bottom' }, // จัตุรัสน้ำพุเยือกแข็ง (น้ำพุน้ำแข็งกลางจัตุรัสซ้าย)
      { stageNumber: 3, x: 12, y: 24, labelPos: 'bottom' }, // ตรอกพายุหิมะต้องสาป (ตรอกผลึกน้ำแข็งสีม่วงซ้ายบน)
      { stageNumber: 4, x: 36, y: 24, labelPos: 'bottom' }, // ประตูเมืองชั้นในเยือกแข็ง (ป้อมประตูเมืองน้ำแข็งย้อย)
      { stageNumber: 5, x: 50, y: 53, labelPos: 'bottom' }, // มินิบอส: หอนาฬิกาเยือกแข็งเวนดิโก (หอนาฬิกาโบราณกลางแผนที่)
      { stageNumber: 6, x: 62, y: 74, labelPos: 'bottom' }, // สะพานธารน้ำแข็ง (สะพานโค้งข้ามคลองน้ำแข็ง)
      { stageNumber: 7, x: 66, y: 31, labelPos: 'bottom' }, // มหาวิหารผลึกหิมะ (มหาวิหารโกธิคยอดคริสตัลม่วง)
      { stageNumber: 8, x: 84, y: 80, labelPos: 'top' },    // กองพันอัศวินเหมันต์ (ลานป้อมอัศวินคบเพลิงขวาล่าง)
      { stageNumber: 9, x: 80, y: 49, labelPos: 'bottom' }, // ด่านองครักษ์ปราสาทน้ำแข็ง (บันไดหินเสาผู้พิทักษ์)
      { stageNumber: 10, x: 90, y: 24, labelPos: 'bottom' }, // บอสใหญ่: ลานปราสาทเหมันต์ราชันย์เยติ (ลานปราสาทน้ำแข็งใต้แสงออโรร่าขวาบน)
    ],
  },
  9: {
    imageUrl: 'assets/maps/chapter9_void_corridor_map.jpg',
    nodes: [
      { stageNumber: 1, x: 11, y: 81, labelPos: 'top' },    // ประตูมิติผลึกแตกสลาย (ซุ้มประตูคริสตัลมิติซ้ายล่าง)
      { stageNumber: 2, x: 28, y: 62, labelPos: 'bottom' }, // สะพานนาฬิกาหยุดนิ่ง (สะพานเฟืองนาฬิกาทองคำ)
      { stageNumber: 3, x: 15, y: 29, labelPos: 'bottom' }, // หอคอยกระจกสะท้อนความทรงจำ (หอคอยกระจกผลึกซ้ายบน)
      { stageNumber: 4, x: 38, y: 22, labelPos: 'bottom' }, // ลานคมดาบไร้เงา (ลานศิลากระบี่ลอยฟ้า)
      { stageNumber: 5, x: 50, y: 50, labelPos: 'bottom' }, // มินิบอส: โถงกระจกเก้าหางมายา (ศาลาซุ้มกระจกสีทองชมพูกลางแผนที่)
      { stageNumber: 6, x: 61, y: 74, labelPos: 'bottom' }, // ระเบียงดาวดับสูญ (ระเบียงเสาโคมดาราด้านล่าง)
      { stageNumber: 7, x: 66, y: 24, labelPos: 'bottom' }, // ซุ้มประตูสุริยคราสเงา (ซุ้มประตูสุริยคราสเสี้ยวพระจันทร์)
      { stageNumber: 8, x: 82, y: 79, labelPos: 'top' },    // บันไดบัลลังก์เงา (บันไดศิลาลอยฟ้าขวาล่าง)
      { stageNumber: 9, x: 90, y: 55, labelPos: 'bottom' }, // รองบอส: ประตูรัตติกาลคามาซอตซ์ (เสาปีกค้างคาวออบซิเดียนไฟม่วง)
      { stageNumber: 10, x: 86, y: 23, labelPos: 'bottom' }, // บอสใหญ่: ลานกระจกแตกร้าวร่างแยกราชา Void (บัลลังก์กระจกแตกขวาบน)
    ],
  },
  10: {
    imageUrl: 'assets/maps/chapter10_hollow_nexus_map.jpg',
    nodes: [
      { stageNumber: 1, x: 11, y: 84, labelPos: 'top' },    // ขอบเหวแกนสมดุลแตกสลาย (หน้าผารอยแยกมิติสีม่วงซ้ายล่าง)
      { stageNumber: 2, x: 32, y: 66, labelPos: 'bottom' }, // วงแหวนเพลิงคราส (ลานวงแหวนกระถางเพลิงทองคำ)
      { stageNumber: 3, x: 14, y: 40, labelPos: 'bottom' }, // วิหารปุโรหิตสุญญากาศ (วิหารเสาอักขระเรืองแสงซ้ายบน)
      { stageNumber: 4, x: 39, y: 26, labelPos: 'bottom' }, // กำแพงเอกฐานไร้กาล (ป้อมกำแพงนาฬิกาทรายคริสตัล)
      { stageNumber: 5, x: 49, y: 50, labelPos: 'bottom' }, // มินิบอส: ประตูแกนกลางสฟิงซ์เหล็กกล้า (ซุ้มประตูสฟิงซ์คู่กลางแผนที่)
      { stageNumber: 6, x: 59, y: 69, labelPos: 'bottom' }, // สะพานสูบธาตุทั้งสิบสอง (สะพานคริสตัล 12 ธาตุ)
      { stageNumber: 7, x: 68, y: 34, labelPos: 'bottom' }, // ลานสุริยคราสทมิฬ (ลานหินอ่อนใต้ดวงสุริยคราส)
      { stageNumber: 8, x: 75, y: 80, labelPos: 'top' },    // บันไดบัลลังก์แห่งความว่างเปล่า (บันไดทองคำลอยฟ้าขวาล่าง)
      { stageNumber: 9, x: 90, y: 52, labelPos: 'bottom' }, // รองบอส: แท่นผนึกพญาฟีนิกซ์อมตะ (แท่นปีกเพลิงฟีนิกซ์สีทอง)
      { stageNumber: 10, x: 85, y: 22, labelPos: 'bottom' }, // บอสใหญ่: บัลลังก์ใจกลางสุญญากาศราชา Void (บัลลังก์หน้าหลุมดำสุญญากาศขวาบน)
    ],
  },
  11: {
    imageUrl: 'assets/maps/chapter11_void_rainforest_map.webp',
    nodes: [
      { stageNumber: 1, x: 15, y: 82, labelPos: 'top' },    // ชายป่าหมอกสุญญากาศ (ลานป่าหมอกม่วงซ้ายล่าง)
      { stageNumber: 2, x: 17, y: 52, labelPos: 'bottom' }, // หนองน้ำสปอร์ม่วง (เห็ดพิษเรืองแสงม่วง)
      { stageNumber: 3, x: 29, y: 34, labelPos: 'bottom' }, // หล่มสุญญากาศดูดกลืน (ทางหินข้ามบึงมืด)
      { stageNumber: 4, x: 40, y: 21, labelPos: 'bottom' }, // สายธารหมอกลวงมิติ (สะพานไม้เหนือลำธารม่วง)
      { stageNumber: 5, x: 49, y: 45, labelPos: 'bottom' }, // มินิบอส: ค่ายกลใบไม้มายาพญาทานูกิ (โบราณสถานมอสกลางป่า)
      { stageNumber: 6, x: 61, y: 71, labelPos: 'bottom' }, // ลานน้ำตกสุญญากาศคู่ (ลานผาระหว่างน้ำตกคู่สีม่วง)
      { stageNumber: 7, x: 64, y: 30, labelPos: 'bottom' }, // ดงรากไม้หวีดหวิวต้องสาป (โคนรากไม้เรืองแสงม่วง)
      { stageNumber: 8, x: 86, y: 74, labelPos: 'top' },    // โพรงกรดหมอกม่วง (ปากถ้ำกรดขวาล่าง)
      { stageNumber: 9, x: 83, y: 47, labelPos: 'bottom' }, // รองบอส: บันไดเถาวัลย์พญาเสือสมิง (บันไดรากไม้เถาวัลย์)
      { stageNumber: 10, x: 86, y: 19, labelPos: 'bottom' }, // บอสใหญ่: ต้นไม้โลกหมอกสุญญากาศ — ไฮดราพฤกษา (ต้นไม้โลกต้องสาป)
    ],
  },
  12: {
    imageUrl: 'assets/maps/chapter12_sunken_city_map.webp',
    nodes: [
      { stageNumber: 1, x: 13, y: 82, labelPos: 'top' },    // ซุ้มประตูนครจมสมุทร (ซุ้มประตูหินซ้ายล่าง)
      { stageNumber: 2, x: 24, y: 58, labelPos: 'bottom' }, // ถนนเสาหินต้องคำสาป (แนวเสาหินหักพังฝั่งซ้าย)
      { stageNumber: 3, x: 14, y: 31, labelPos: 'bottom' }, // จัตุรัสโคมไฟอเวจี (จัตุรัสโคมไฟสีม่วงซ้ายบน)
      { stageNumber: 4, x: 37, y: 24, labelPos: 'bottom' }, // คลองแรงดันบาดาล (สะพานหินข้ามคลองบาดาล)
      { stageNumber: 5, x: 49, y: 49, labelPos: 'bottom' }, // มินิบอส: เขื่อนแรงดันวาฬสเปิร์ม (เขื่อนหินกลางแผนที่)
      { stageNumber: 6, x: 59, y: 80, labelPos: 'top' },    // หอคอยปะการังคำสาป (หอคอยปะการังม่วงด้านล่าง)
      { stageNumber: 7, x: 66, y: 28, labelPos: 'bottom' }, // สุสานเรือรบโบราณ (ซากเรือรบอับปาง)
      { stageNumber: 8, x: 84, y: 76, labelPos: 'top' },    // ลานอักขระน้ำวนสุญญากาศ (วงแหวนน้ำวนขวาล่าง)
      { stageNumber: 9, x: 87, y: 48, labelPos: 'bottom' }, // มินิบอส: วิหารบทเพลงไซเรน (วิหารเสาพิณขวา)
      { stageNumber: 10, x: 89, y: 19, labelPos: 'bottom' }, // บอสใหญ่: บัลลังก์ใจกลางนครจมสมุทร — คราเคน (พระราชวังจมสมุทรขวาบน)
    ],
  },
  13: {
    imageUrl: 'assets/maps/chapter13_magma_caldera_map.webp',
    nodes: [
      { stageNumber: 1, x: 13, y: 85, labelPos: 'top' },    // ขอบปล่องแม็กม่าหมอกม่วง (ทางเข้าปล่องภูเขาไฟซ้ายล่าง)
      { stageNumber: 2, x: 26, y: 74, labelPos: 'bottom' }, // สะพานลาวาเดือดพล่าน (สะพานหินข้ามธารแม็กม่า)
      { stageNumber: 3, x: 26, y: 50, labelPos: 'bottom' }, // ทุ่งหินออบซิเดียนปะทุ (เสาหินออบซิเดียนสีม่วงดำ)
      { stageNumber: 4, x: 32, y: 29, labelPos: 'bottom' }, // หุบเขาเถ้าถ่านสุญญากาศ (หุบเหวเถ้าถ่านซ้ายบน)
      { stageNumber: 5, x: 49, y: 46, labelPos: 'bottom' }, // มินิบอส: ป้อมปราการหินหลอมแรดคลั่ง (ป้อมหินหลอมเหลวกลางแผนที่)
      { stageNumber: 6, x: 56, y: 72, labelPos: 'top' },    // ธารลาวาหมอกคราสสองสาย (ลานผาแบ่งน้ำตกลาวาคู่)
      { stageNumber: 7, x: 66, y: 34, labelPos: 'bottom' }, // เตาหลอมแกนพิภพต้องสาป (เตาหลอมไฟม่วงส้ม)
      { stageNumber: 8, x: 82, y: 79, labelPos: 'top' },    // บันไดภูเขาไฟหมอกม่วง (บันไดออบซิเดียนขวาล่าง)
      { stageNumber: 9, x: 86, y: 50, labelPos: 'bottom' }, // มินิบอส: แท่นศิลาเนตรมรณะคาโตเบลปัส (แท่นหินรูปปั้นขวา)
      { stageNumber: 10, x: 87, y: 20, labelPos: 'bottom' }, // บอสใหญ่: ใจกลางปล่องแม็กม่า — เบฮีมอธ (ปากปล่องภูเขาไฟยักษ์ขวาบน)
    ],
  },
  14: {
    imageUrl: 'assets/maps/chapter14_arcane_foundry_map.webp',
    nodes: [
      { stageNumber: 1, x: 13, y: 84, labelPos: 'top' },    // ประตูเหล็กโรงงานใต้พิภพ (ประตูโรงงานซ้ายล่าง)
      { stageNumber: 2, x: 24, y: 62, labelPos: 'bottom' }, // สายพานลำเลียงพลังงานม่วง (แนวสายพานฝั่งซ้าย)
      { stageNumber: 3, x: 16, y: 34, labelPos: 'bottom' }, // โถงฟันเฟืองยักษ์หมุนวน (โถงเฟืองซ้ายบน)
      { stageNumber: 4, x: 37, y: 24, labelPos: 'bottom' }, // แผนกหลอมเกราะและท่อไอน้ำ (เตาหลอมท่อไอน้ำ)
      { stageNumber: 5, x: 49, y: 48, labelPos: 'bottom' }, // มินิบอส: สายพานเกราะหนามเต่าสแนปปิ้ง (ป้อมเหล็กกลางโรงงาน)
      { stageNumber: 6, x: 58, y: 76, labelPos: 'top' },    // ห้องปฏิกรณ์เคมีหมอกม่วง (ถังแก้วเคมีด้านล่าง)
      { stageNumber: 7, x: 66, y: 30, labelPos: 'bottom' }, // ลานประกอบหุ่นจักรกลสุญญากาศ (ลานประกอบหุ่น)
      { stageNumber: 8, x: 83, y: 78, labelPos: 'top' },    // สะพานท่อพลังงานแกนกลาง (สะพานเหล็กขวาล่าง)
      { stageNumber: 9, x: 86, y: 49, labelPos: 'bottom' }, // มินิบอส: เตาปฏิกรณ์สามเศียรไคเมรา (เตาปฏิกรณ์ไฟขวา)
      { stageNumber: 10, x: 88, y: 19, labelPos: 'bottom' }, // บอสใหญ่: ห้องควบคุมตราชั่งจักรกล — พญาไอบิส ธอธ (หอควบคุมขวาบน)
    ],
  },
  15: {
    imageUrl: 'assets/maps/chapter15_storm_powerplant_map.webp',
    nodes: [
      { stageNumber: 1, x: 13, y: 84, labelPos: 'top' },    // ลานหม้อแปลงไฟฟ้าแรงสูง (ลานหม้อแปลงซ้ายล่าง)
      { stageNumber: 2, x: 24, y: 60, labelPos: 'bottom' }, // ทุ่งกังหันลมหมอกม่วง (ทุ่งกังหันฝั่งซ้าย)
      { stageNumber: 3, x: 15, y: 32, labelPos: 'bottom' }, // ทางเดินสายเคเบิลแรงดันสูง (สายเคเบิลซ้ายบน)
      { stageNumber: 4, x: 37, y: 24, labelPos: 'bottom' }, // สถานีเก็บประจุพายุอัสนี (สถานีเก็บประจุ)
      { stageNumber: 5, x: 49, y: 48, labelPos: 'bottom' }, // มินิบอส: หอกังหันสายฟ้าอินทรีเวหา (หอกังหันกลางแผนที่)
      { stageNumber: 6, x: 58, y: 76, labelPos: 'top' },    // อุโมงค์ลมกังหันสุญญากาศ (อุโมงค์ลมด้านล่าง)
      { stageNumber: 7, x: 66, y: 30, labelPos: 'bottom' }, // ห้องกักขังสูบพลังงานสายฟ้า (ห้องสูบพลังงาน)
      { stageNumber: 8, x: 83, y: 78, labelPos: 'top' },    // สะพานขดลวดเทสลามหาประลัย (สะพานเทสลาขวาล่าง)
      { stageNumber: 9, x: 86, y: 49, labelPos: 'bottom' }, // มินิบอส: เตาปฏิกรณ์สายฟ้าแลบไรจู (สถานีปฏิกรณ์ขวา)
      { stageNumber: 10, x: 88, y: 19, labelPos: 'bottom' }, // บอสใหญ่: แกนเครื่องกำเนิดอัสนี — พญาขุย (โดมเครื่องกำเนิดขวาบน)
    ],
  },
  16: {
    imageUrl: 'assets/maps/chapter16_biolab_valley_map.webp',
    nodes: [
      { stageNumber: 1, x: 13, y: 84, labelPos: 'top' },    // ประตูกักกันเชื้อกลางหุบเขา (ประตูกักกันซ้ายล่าง)
      { stageNumber: 2, x: 22, y: 60, labelPos: 'bottom' }, // โถงแคปซูลเพาะเลี้ยงหมอกม่วง (โถงแคปซูลฝั่งซ้าย)
      { stageNumber: 3, x: 16, y: 32, labelPos: 'bottom' }, // ห้องผ่าตัดดัดแปลงพันธุกรรม (โดมผ่าตัดซ้ายบน)
      { stageNumber: 4, x: 36, y: 24, labelPos: 'bottom' }, // ศูนย์ปั่นแยกเซรุ่มสุญญากาศ (หอปั่นเซรุ่ม)
      { stageNumber: 5, x: 38, y: 64, labelPos: 'top' },    // คลังเก็บตัวอย่างต้องห้าม (คลังแช่แข็งซ้ายกลาง)
      { stageNumber: 6, x: 50, y: 48, labelPos: 'bottom' }, // มินิบอส: ห้องทดลองข้ามสายพันธุ์อัมมิต (ห้องทดลองกลางแผนที่)
      { stageNumber: 7, x: 64, y: 28, labelPos: 'bottom' }, // ระเบียงหลอดแก้วเพาะเชื้อร้าย (ระเบียงกระจกด้านบน)
      { stageNumber: 8, x: 82, y: 78, labelPos: 'top' },    // ห้องควบคุมความดันชีวภาพ (ประตูแอร์ล็อกขวาล่าง)
      { stageNumber: 9, x: 86, y: 49, labelPos: 'bottom' }, // มินิบอส: รังเพาะเชื้อพญาราชินีผึ้ง (โดมรังผึ้งหกเหลี่ยมขวา)
      { stageNumber: 10, x: 88, y: 19, labelPos: 'bottom' }, // บอสใหญ่: ห้องปฏิบัติการอเวจี — เบลเซบับ (หอคอยแกนชีวภาพขวาบน)
    ],
  },
  17: {
    imageUrl: 'assets/maps/chapter17_arctic_necropolis_map.webp',
    nodes: [
      { stageNumber: 1, x: 13, y: 84, labelPos: 'top' },    // ประตูธารน้ำแข็งสุญญากาศ
      { stageNumber: 2, x: 23, y: 60, labelPos: 'bottom' }, // ระเบียงโลงแก้วไครโอ
      { stageNumber: 3, x: 16, y: 32, labelPos: 'bottom' }, // คลังหลอดไวรัสพันปี
      { stageNumber: 4, x: 36, y: 24, labelPos: 'bottom' }, // หุบเหวหมอกเยือกแข็ง
      { stageNumber: 5, x: 49, y: 48, labelPos: 'bottom' }, // มินิบอส: เงาล่าแห่งพายุหิมะ (เสือดาวหิมะ)
      { stageNumber: 6, x: 58, y: 76, labelPos: 'top' },    // ห้องละลายน้ำแข็งชีวภาพ
      { stageNumber: 7, x: 66, y: 30, labelPos: 'bottom' }, // สุสานซากทดลองชั้นใน
      { stageNumber: 8, x: 82, y: 78, labelPos: 'top' },    // ลานพายุเกล็ดไวรัส
      { stageNumber: 9, x: 86, y: 49, labelPos: 'bottom' }, // รองบอส: พญาแร้งผู้กลืนลมหนาว (ฮราเอสเวลก์)
      { stageNumber: 10, x: 88, y: 19, labelPos: 'bottom' }, // บอสใหญ่: บัลลังก์หมาป่าเหมันต์เฟนริร์
    ],
  },
  18: {
    imageUrl: 'assets/maps/chapter18_12elements_crystal_map.webp',
    nodes: [
      { stageNumber: 1,  x: 11, y: 84, labelPos: 'top' },    // 🪨 ดิน
      { stageNumber: 2,  x: 20, y: 63, labelPos: 'bottom' }, // 💧 น้ำ
      { stageNumber: 3,  x: 13, y: 36, labelPos: 'bottom' }, // 🌪️ ลม
      { stageNumber: 4,  x: 28, y: 20, labelPos: 'bottom' }, // 🔥 ไฟ
      { stageNumber: 5,  x: 38, y: 46, labelPos: 'bottom' }, // ⚡ สายฟ้า
      { stageNumber: 6,  x: 42, y: 78, labelPos: 'top' },    // ❄️ น้ำแข็ง
      { stageNumber: 7,  x: 56, y: 60, labelPos: 'bottom' }, // 🌿 พืช
      { stageNumber: 8,  x: 54, y: 26, labelPos: 'bottom' }, // ☠️ พิษ
      { stageNumber: 9,  x: 70, y: 42, labelPos: 'bottom' }, // 🌑 มืด
      { stageNumber: 10, x: 74, y: 78, labelPos: 'top' },    // ✨ แสง
      { stageNumber: 11, x: 88, y: 54, labelPos: 'bottom' }, // 🔮 พลังจิต
      { stageNumber: 12, x: 87, y: 20, labelPos: 'bottom' }, // ⚙️ เหล็ก
    ],
  },
  19: {
    imageUrl: 'assets/maps/chapter19_memory_rift_map.webp',
    nodes: [
      { stageNumber: 1, x: 12, y: 82, labelPos: 'top' },    // ความทรงจำ บท 1-2
      { stageNumber: 2, x: 22, y: 58, labelPos: 'bottom' }, // ความทรงจำ บท 3-4
      { stageNumber: 3, x: 16, y: 30, labelPos: 'bottom' }, // ความทรงจำ บท 5-6
      { stageNumber: 4, x: 36, y: 22, labelPos: 'bottom' }, // ความทรงจำ บท 7-8
      { stageNumber: 5, x: 46, y: 48, labelPos: 'bottom' }, // ความทรงจำ บท 9-10
      { stageNumber: 6, x: 52, y: 78, labelPos: 'top' },    // ความทรงจำ บท 11-12
      { stageNumber: 7, x: 66, y: 32, labelPos: 'bottom' }, // ความทรงจำ บท 13-14
      { stageNumber: 8, x: 78, y: 74, labelPos: 'top' },    // ความทรงจำ บท 15-16
      { stageNumber: 9, x: 86, y: 46, labelPos: 'bottom' }, // ความทรงจำ ไคเมรา & ไรจู
      { stageNumber: 10, x: 88, y: 18, labelPos: 'bottom' }, // ความทรงจำ ฮราเอสเวลก์ & เฟนริร์
    ],
  },
  20: {
    imageUrl: 'assets/maps/chapter20_throne_of_emptiness_map.webp',
    nodes: [
      { stageNumber: 1, x: 13, y: 84, labelPos: 'top' },    // แนวหน้าป่าหมอกและบาดาล
      { stageNumber: 2, x: 24, y: 60, labelPos: 'bottom' }, // แนวรบแม็กม่าและจักรกลใต้พิภพ
      { stageNumber: 3, x: 16, y: 32, labelPos: 'bottom' }, // แนวรบพายุอัสนีและชีวภาพอเวจี
      { stageNumber: 4, x: 37, y: 24, labelPos: 'bottom' }, // แนวรบสุสานอาร์กเตติกส์
      { stageNumber: 5, x: 49, y: 48, labelPos: 'bottom' }, // มินิบอส: องครักษ์ผลึก 4 ธาตุหลัก
      { stageNumber: 6, x: 58, y: 76, labelPos: 'top' },    // พายุผลึกอัสนี เหมันต์ และพิษ
      { stageNumber: 7, x: 66, y: 30, labelPos: 'bottom' }, // องครักษ์ผลึกแสง เงา และศาสตรา
      { stageNumber: 8, x: 82, y: 76, labelPos: 'top' },    // กององครักษ์หัวกะทิแห่งห้วงมิติ
      { stageNumber: 9, x: 85, y: 48, labelPos: 'bottom' }, // รองบอส: เงาสะท้อนแห่งราชา Void
      { stageNumber: 10, x: 88, y: 18, labelPos: 'bottom' }, // ศึกตัดสินสุดท้าย: บัลลังก์ความว่างเปล่า (4v1)
    ],
  },
};

function buildWorldMapCurveSegmentD(
  a: { x: number; y: number },
  b: { x: number; y: number },
  idx: number
): string {
  const x1 = a.x * 10;
  const y1 = a.y * 5.625;
  const x2 = b.x * 10;
  const y2 = b.y * 5.625;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const bend = (idx % 2 === 0 ? 1 : -1) * Math.min(34, len * 0.16);
  const cx = mx - (dy / len) * bend;
  const cy = my + (dx / len) * bend;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export function setActiveCampaignChapter(chapterNum: number): void {
  activeCampaignChapter = chapterNum;
}

export function getActiveCampaignChapter(): number {
  return activeCampaignChapter;
}

interface RewardChipInput {
  gold?: number;
  food?: number;
  crystals?: number;
  warmth?: number;
  egg?: EggType;
  eggCount?: number;
  skillBook?: string;
  elementStone?: string;
  elementStoneChance?: number;
  enhanceStones?: number;
  enhanceStonesChance?: number;
  arcaneDust?: number;
  arcaneDustChance?: number;
  blueprints?: Record<string, number>;
  accessoryShards?: Record<string, number>;
  shards?: Record<string, number>;
  omniShards?: Partial<Record<Rarity, number>>;
}

function formatEggLabel(egg: EggType): string {
  return egg === 'mythic' ? 'ตำนาน' : egg === 'gold' ? 'ทองคำ' : 'ธรรมดา';
}

function getNextStageBadge(nextStageId: string | null): string {
  if (!nextStageId) return '';
  const next = campaignManager.getStage(nextStageId);
  return next ? `${next.chapter}-${next.stageNumber}` : nextStageId;
}

function renderRewardChipsHtml(rw: RewardChipInput, isGained = false): string {
  const prefix = isGained ? '+' : '';
  const chips: string[] = [];
  if (rw.gold) chips.push(`<span class="rw-chip">🪙 ${prefix}${rw.gold} Gold</span>`);
  const petExpAmt = (rw as { petExp?: number }).petExp || rw.food || 0;
  if (petExpAmt > 0) {
    const expRes = (rw as { petExpResults?: Array<{ leveledUp: boolean }> }).petExpResults;
    const lvUpCnt = expRes ? expRes.filter(r => r.leveledUp).length : 0;
    chips.push(`<span class="rw-chip">✨ ${prefix}${petExpAmt.toLocaleString()} Pet EXP${lvUpCnt > 0 ? ` (🎉 UP ×${lvUpCnt})` : ''}</span>`);
  }
  if (rw.crystals) chips.push(`<span class="rw-chip">💎 ${prefix}${rw.crystals} Crystals</span>`);
  if (rw.warmth) chips.push(`<span class="rw-chip">🔥 ${prefix}${rw.warmth} Warmth</span>`);
  if (rw.enhanceStones) {
    const chance = !isGained && rw.enhanceStonesChance ? ` (${Math.round(rw.enhanceStonesChance * 100)}%)` : '';
    chips.push(`<span class="rw-chip enhance">💠 ${prefix}หินตีบวก ×${rw.enhanceStones}${chance}</span>`);
  }
  if (rw.arcaneDust) {
    const chance = !isGained && rw.arcaneDustChance ? ` (${Math.round(rw.arcaneDustChance * 100)}%)` : '';
    chips.push(`<span class="rw-chip dust">✨ ${prefix}ผงมนตรา ×${rw.arcaneDust}${chance}</span>`);
  }
  if (rw.egg) {
    const label = formatEggLabel(rw.egg);
    const cnt = Math.max(1, rw.eggCount || 1);
    const qtySuffix = cnt > 1 ? ` ×${cnt}` : '';
    chips.push(`<span class="rw-chip gold-egg">🥚 ${isGained ? `ได้รับไข่${label}${qtySuffix}!` : `ไข่${label}${qtySuffix}`}</span>`);
  }
  if (rw.skillBook) {
    const skName = SKILL_MAP.get(rw.skillBook)?.name || rw.skillBook;
    chips.push(`<span class="rw-chip skillbook">📘 คัมภีร์สกิล [${skName}]</span>`);
  }
  if (rw.elementStone) {
    const stoneMeta = getElementStoneMeta(rw.elementStone);
    const chance = !isGained && rw.elementStoneChance !== undefined ? ` (${Math.round(rw.elementStoneChance * 100)}%)` : '';
    chips.push(`<span class="rw-chip stone">${stoneMeta.icon} ${isGained ? '+' : ''}${stoneMeta.label}${chance}</span>`);
  }
  if (rw.blueprints) {
    for (const [bpId, amt] of Object.entries(rw.blueprints)) {
      const bpName = ACCESSORY_BLUEPRINTS[bpId]?.name || bpId;
      chips.push(`<span class="rw-chip blueprint">📜 ใบคราฟ [${bpName}] ×${amt}</span>`);
    }
  }
  if (rw.accessoryShards) {
    for (const [shardId, amt] of Object.entries(rw.accessoryShards)) {
      const shName = ACCESSORY_SHARDS[shardId]?.name || shardId;
      chips.push(`<span class="rw-chip relic-shard">🏺 ${shName} ×${amt}</span>`);
    }
  }
  if (rw.shards) {
    for (const [hId, amt] of Object.entries(rw.shards)) {
      const hName = HERO_MAP.get(hId)?.name || hId;
      chips.push(`<span class="rw-chip shard">🧩 เศษวิญญาณ [${hName}] ×${amt}</span>`);
    }
  }
  if (rw.omniShards) {
    for (const [rar, amt] of Object.entries(rw.omniShards)) {
      if (amt && amt > 0) {
        chips.push(`<span class="rw-chip shard">💎 ${prefix}เศษบริสุทธิ์ ${rar} ×${amt}</span>`);
      }
    }
  }
  return chips.join('');
}

/**
 * ดึงข้อมูลการแสดงผลไอคอน รายละเอียด และสีประจำสกิลสำหรับ Stage Briefing
 */
export function getSkillBriefVisuals(skId: string) {
  const sk = SKILL_MAP.get(skId);
  if (!sk) {
    return {
      name: skId,
      tier: '',
      icon: '❓',
      color: '#9e9e9e',
      branchName: 'ไม่ทราบ',
      spCost: 0,
      description: '',
    };
  }

  const branch = getSkillBranch(sk.id);
  let icon = '✨';
  let color = '#ffd54f';
  let branchName = sk.element;

  if (sk.element === 'neutral' || branch === 'martial' || branch === 'medical' || branch === 'trick' || branch === 'catalyst' || branch === 'secret' || branch === 'defense') {
    switch (branch) {
      case 'martial':
        icon = '🥋';
        color = '#ffcc80';
        branchName = 'กระบวนท่า (ไร้ธาตุ)';
        break;
      case 'medical':
        icon = '💚';
        color = '#a5d6a7';
        branchName = 'พยาบาล (ไร้ธาตุ)';
        break;
      case 'trick':
        icon = '🎭';
        color = '#ce93d8';
        branchName = 'เล่ห์กล (ไร้ธาตุ)';
        break;
      case 'catalyst':
        icon = '🔋';
        color = '#81d4fa';
        branchName = 'เร่งประจุ (ไร้ธาตุ)';
        break;
      case 'secret':
        icon = '📜';
        color = '#ffe082';
        branchName = 'วิชาลับ (ไร้ธาตุ)';
        break;
      case 'defense':
        icon = '🛡️';
        color = '#90caf9';
        branchName = 'วิชาป้องกัน (ไร้ธาตุ)';
        break;
      default:
        icon = '⚪';
        color = '#e0e0e0';
        branchName = 'ไร้ธาตุ';
        break;
    }
  } else {
    const el = ELEMENT_MAP.get(sk.element);
    icon = el?.icon || '✨';
    color = el?.color || '#ffd54f';
    branchName = `ธาตุ${el?.name || sk.element}`;
  }

  const spCost = getSkillSpCost(sk.tier, sk.id);

  return {
    name: sk.name || sk.id,
    tier: sk.tier || 'S',
    icon,
    color,
    branchName,
    spCost,
    description: sk.description || '',
  };
}

/**
 * เรนเดอร์ชิปไอคอนสกิล (Skill Icon Chip Badge) ที่สวยงาม แทนที่ข้อความ ID ดิบ
 */
export function renderSkillBriefBadge(skId: string): string {
  if (!skId) return '';
  const v = getSkillBriefVisuals(skId);
  const tierClass = v.tier ? `tier-${v.tier.toLowerCase()}` : '';
  const tooltip = `${v.name} [Tier ${v.tier}] (${v.branchName})\n💧 ค่าร่าย: ${v.spCost} SP\n${v.description}`;
  const iconUrl = getSkillIconUrl(skId);
  const iconContentHtml = iconUrl
    ? `<img src="${iconUrl}" alt="" class="sk-brief-icon-img" loading="lazy" decoding="async" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'" /><span class="sk-brief-icon-fallback" style="display:none">${v.icon}</span>`
    : v.icon;

  return `
    <span class="sk-brief-chip ${tierClass}" title="${tooltip}" style="border-color: ${v.color}55;">
      <span class="sk-brief-icon-box" style="background: ${v.color}22; border-color: ${v.color}88;">
        <span class="sk-brief-icon">${iconContentHtml}</span>
      </span>
      <span class="sk-brief-name">${v.name}</span>
      ${v.tier ? `<span class="sk-brief-tier ${tierClass}">${v.tier}</span>` : ''}
    </span>
  `;
}

export function renderCampaignViewHtml(): string {
  const save = saveManager.getData();
  const chapters = campaignManager.getChapters();
  const unlockedChapters = chapters.filter(ch => campaignManager.isChapterUnlocked(ch.chapter));
  const visibleChapters = unlockedChapters.length > 0 ? unlockedChapters : [chapters[0]];
  const currentChapterDef =
    visibleChapters.find(ch => ch.chapter === activeCampaignChapter) || visibleChapters[0];
  activeCampaignChapter = currentChapterDef.chapter;

  const isHardView = activeCampaignDifficulty === 'hard';
  const rawStages = campaignManager.getStagesByChapter(currentChapterDef.chapter);
  const stages = isHardView
    ? rawStages.map(st => campaignManager.getStageForDifficulty(st.id, 'hard') || st)
    : rawStages;
  const chapterUnlocked = campaignManager.isChapterUnlocked(currentChapterDef.chapter);
  const chapterTotal = stages.length || 1;
  const chapterCleared = isHardView
    ? stages.filter(st => saveManager.isHardStageCleared(st.id)).length
    : stages.filter(st => saveManager.isStageCleared(st.id)).length;
  const chapterStars = isHardView
    ? stages.reduce((acc, st) => acc + saveManager.getHardStageStars(st.id), 0)
    : stages.reduce((acc, st) => acc + saveManager.getStageStars(st.id), 0);
  const maxChapterStars = chapterTotal * 3;
  const totalAllCleared = isHardView
    ? Object.keys(save.clearedHardStages || {}).length
    : Object.keys(save.clearedStages).length;
  const totalAllStages = campaignManager.getAllStages().length;
  const totalAllStars = isHardView ? saveManager.getTotalHardStars() : saveManager.getTotalStars();
  const maxAllStars = totalAllStages * 3;
  const chapterHardUnlockedCount = rawStages.filter(st => campaignManager.isHardStageUnlocked(st.id)).length;

  const getStageStatus = (stage: StageDefinition) => {
    if (isHardView) {
      const isCleared = saveManager.isHardStageCleared(stage.id);
      const isUnlocked = campaignManager.isHardStageUnlocked(stage.id);
      const stars = saveManager.getHardStageStars(stage.id);
      return { isCleared, isUnlocked, stars };
    }
    const isCleared = saveManager.isStageCleared(stage.id);
    const isUnlocked = campaignManager.isStageUnlocked(stage.id);
    const stars = saveManager.getStageStars(stage.id);
    return { isCleared, isUnlocked, stars };
  };

  const chapterTabsHtml = visibleChapters.map(ch => {
    const chStages = campaignManager.getStagesByChapter(ch.chapter);
    const chCleared = isHardView
      ? chStages.filter(st => saveManager.isHardStageCleared(st.id)).length
      : chStages.filter(st => saveManager.isStageCleared(st.id)).length;
    const chStarClaimable = campaignManager.getClaimableChapterStarChestCount(ch.chapter, activeCampaignDifficulty);
    const isActive = ch.chapter === currentChapterDef.chapter;
    return `
      <button
        type="button"
        class="campaign-chapter-tab ${isActive ? 'active' : ''}${isHardView ? ' is-hard-tab' : ''}${chStarClaimable > 0 ? ' has-star-chest' : ''}"
        data-chapter="${ch.chapter}"
      >
        <div class="ch-tab-top">
          <span class="ch-tab-num">${isHardView ? '🔥' : '🗺️'} บทที่ ${ch.chapter}</span>
          <span class="ch-tab-prog">${chCleared}/${chStages.length}${chStarClaimable > 0 ? `<span class="ch-tab-star-dot" title="มีหีบสะสมดาวพร้อมรับ ${chStarClaimable} หีบ"></span>` : ''}</span>
        </div>
        <div class="ch-tab-name">${ch.chapterName}</div>
      </button>
    `;
  }).join('');

  const has1v1 = stages.some(s => s.battleMode === '1v1');
  const has2v2 = stages.some(s => s.battleMode === '2v2');
  const has3v3 = stages.some(s => s.battleMode === '3v3');
  const has4v4 = stages.some(s => s.battleMode === '4v4');
  const chapterModeLabel = has3v3 && has4v4
    ? 'โหมด 3v3 & 4v4 กระดาน 3×3'
    : has4v4
    ? 'โหมด 4v4 Grand Squad กระดาน 3×3'
    : has2v2 && has3v3
    ? 'โหมด 2v2 & 3v3 กระดาน 3×3'
    : has3v3
    ? 'โหมด 3v3 Squad กระดาน 3×3'
    : has1v1 && has2v2
    ? 'โหมด 1v1 แท็กทีม & 2v2 กระดาน 3×3'
    : has2v2
    ? 'โหมด 2v2 กระดาน 3×3'
    : 'โหมด 1v1 Tag Relay';
  const chapterHeroClass =
    currentChapterDef.chapter === 2
      ? 'chapter-abyssal'
      : currentChapterDef.chapter === 3
      ? 'chapter-volcanic'
      : currentChapterDef.chapter === 4
      ? 'chapter-underworld'
      : currentChapterDef.chapter === 5
      ? 'chapter-crimson-mines'
      : currentChapterDef.chapter === 6
      ? 'chapter-sunscorched-dunes'
      : currentChapterDef.chapter === 7
      ? 'chapter-floating-citadel'
      : currentChapterDef.chapter === 8
      ? 'chapter-frostbound-city'
      : '';
  const reqStage = currentChapterDef.requiredStageId
    ? campaignManager.getStage(currentChapterDef.requiredStageId)
    : null;
  const chapterWorldMap = CHAPTER_WORLD_MAPS[currentChapterDef.chapter] || null;
  const isMapViewActive = Boolean(chapterWorldMap) && campaignViewMode === 'map';
  const chSideQuest = sideQuestManager.getChapterSummary(currentChapterDef.chapter);
  const allSideQuestClaimable = sideQuestManager.getTotalClaimableCount();
  const sweepGlobal = campaignManager.getSweepQuotaInfo();
  const chapterStarChests = campaignManager.getChapterStarChests(currentChapterDef.chapter, activeCampaignDifficulty);
  const normalStarClaimableTotal = campaignManager.getClaimableChapterStarChestCount(undefined, 'normal');
  const hardStarClaimableTotal = campaignManager.getClaimableChapterStarChestCount(undefined, 'hard');
  const starUnitIcon = isHardView ? '🔥' : '⭐';
  const starChestsHtml = chapterStarChests.map((c) => {
    const stateCls = c.isClaimed ? 'is-claimed' : c.canClaim ? 'is-claimable' : 'is-locked';
    const statusTip = c.isClaimed
      ? `${c.def.tierLabel} • รับรางวัลแล้ว (คลิกเพื่อดูรายละเอียด)`
      : c.canClaim
      ? `${c.def.tierLabel} • ครบเงื่อนไขแล้ว! คลิกเพื่อรับรางวัลทันที`
      : `${c.def.tierLabel} • สะสมอีก ${Math.max(0, c.def.starsRequired - c.currentStars)} ${starUnitIcon} เพื่อปลดล็อก (คลิกดูของรางวัล)`;
    return `
      <button
        type="button"
        class="csm-chest-btn ${stateCls}${isHardView ? ' is-hard' : ''}"
        data-chapter="${c.def.chapter}"
        data-difficulty="${c.def.difficulty}"
        data-tier="${c.def.starsRequired}"
        title="${statusTip}"
      >
        <span class="csm-icon">${c.isClaimed ? '✓' : c.def.icon}</span>
        <span class="csm-label">${c.def.starsRequired}${starUnitIcon}</span>
        ${c.canClaim ? '<span class="csm-ready-dot" aria-hidden="true"></span>' : ''}
      </button>
    `;
  }).join('');

  // หาด่านล่าสุดที่ปลดล็อกแต่ยังไม่ผ่าน (หรือด่านสุดท้ายของบทถ้าผ่านครบแล้ว)
  const frontierStage =
    stages.find(st => campaignManager.isStageUnlocked(st.id) && !saveManager.isStageCleared(st.id)) ||
    stages[stages.length - 1] ||
    null;

  const renderWorldMapHtml = (): string => {
    if (!chapterWorldMap) return '';
    const stageByNum = new Map(stages.map(st => [st.stageNumber, st]));
    const orderedNodes = chapterWorldMap.nodes
      .map(pos => {
        const st = stageByNum.get(pos.stageNumber);
        if (!st) return null;
        const status = getStageStatus(st);
        const isCurrent = Boolean(frontierStage && frontierStage.id === st.id && !status.isCleared && status.isUnlocked);
        return { pos, st, ...status, isCurrent };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const pathSegmentsHtml = orderedNodes
      .slice(0, -1)
      .map((node, idx) => {
        const nextNode = orderedNodes[idx + 1];
        const d = buildWorldMapCurveSegmentD(node.pos, nextNode.pos, idx);
        const isTrailUnlocked = node.isCleared && nextNode.isUnlocked;
        const isLeadingToCurrent = isTrailUnlocked && nextNode.isCurrent;
        const segCls = isLeadingToCurrent
          ? 'wmp-seg is-active-frontier'
          : isTrailUnlocked
          ? 'wmp-seg is-cleared'
          : 'wmp-seg is-locked';
        return `
          <path d="${d}" class="wmp-seg-shadow" />
          <path d="${d}" class="${segCls}" />
        `;
      })
      .join('');

    const nodesHtml = orderedNodes
      .map(({ pos, st, isCleared, isUnlocked, stars, isCurrent }) => {
        const isBoss = Boolean(st.isBossStage);
        const isMiniBoss = st.stageNumber === 5;
        const leadEnemy = pickStageLeadEnemy(st);
        const enemyMeta = leadEnemy ? HERO_MAP.get(leadEnemy.heroId) || ENEMY_MAP.get(leadEnemy.heroId) : null;
        const enemyElem = enemyMeta ? ELEMENT_MAP.get(enemyMeta.element) : null;
        const sp = leadEnemy ? getPetSpriteSet(leadEnemy.heroId) : null;

        const stateCls = !isUnlocked
          ? 'is-locked'
          : isCurrent
          ? 'is-current'
          : isCleared
          ? 'is-cleared'
          : 'is-ready';
        const tierCls = isBoss ? 'is-boss' : isMiniBoss ? 'is-miniboss' : '';
        const labelCls = pos.labelPos === 'top' ? 'label-top' : 'label-bottom';

        const medalContent = !isUnlocked
          ? (isBoss && sp?.idle
            ? `<img src="${sp.idle}" alt="${enemyMeta?.name || st.name}" class="wmn-sprite is-locked-preview" loading="lazy" /><span class="wmn-lock-corner" aria-hidden="true">🔒</span>`
            : `<span class="wmn-lock">🔒</span>`)
          : sp?.idle
          ? `<img src="${sp.idle}" alt="${enemyMeta?.name || st.name}" class="wmn-sprite" loading="lazy" />`
          : `<span class="wmn-elem-icon">${enemyElem?.icon || (isBoss ? '👑' : '⚔️')}</span>`;

        const starsMiniHtml = isCleared
          ? `<div class="wmn-stars">${[1, 2, 3].map(n => `<span class="${n <= stars ? 'on' : 'off'}">★</span>`).join('')}</div>`
          : '';

        const roleRibbonHtml = isCurrent
          ? '<span class="wmn-pointer">⚔️ ลุย!</span>'
          : isBoss
          ? '<span class="wmn-role-badge boss">👑 บอส</span>'
          : isMiniBoss
          ? '<span class="wmn-role-badge mini">⚔️ มินิบอส</span>'
          : '';

        const tooltip = `${st.chapter}-${st.stageNumber} ${st.name} (แนะนำ Lv.${st.recommendedLevel})${
          !isUnlocked ? ' • ยังไม่ปลดล็อก' : isCleared ? ` • ผ่านแล้ว (${stars}/3 ดาว)` : ' • คลิกเพื่อเตรียมจัดทัพ!'
        }`;

        return `
          <button
            type="button"
            class="world-map-node ${stateCls} ${tierCls} ${labelCls} ${isUnlocked ? 'btn-open-stage' : ''}"
            style="left: ${pos.x}%; top: ${pos.y}%;"
            data-stage-id="${st.id}"
            ${!isUnlocked ? 'disabled' : ''}
            title="${tooltip}"
            aria-label="${tooltip}"
          >
            ${roleRibbonHtml}
            <span class="wmn-medallion" style="${enemyElem && isUnlocked ? `--node-elem:${enemyElem.color};` : ''}">
              ${medalContent}
              <span class="wmn-num">${st.chapter}-${st.stageNumber}</span>
              ${isCleared ? '<span class="wmn-check" aria-hidden="true">✓</span>' : ''}
            </span>
            ${starsMiniHtml}
            <span class="wmn-label">${st.name}</span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="campaign-world-map-card">
        <div class="campaign-world-map-viewport" id="campaign-world-map-viewport">
          <div class="campaign-world-map-stage">
            <img
              src="${chapterWorldMap.imageUrl}"
              alt="แผนที่บทที่ ${currentChapterDef.chapter}: ${currentChapterDef.chapterName}"
              class="world-map-bg-img"
              draggable="false"
            />
            <div class="world-map-vignette" aria-hidden="true"></div>
            <svg class="world-map-svg-path" viewBox="0 0 1000 562.5" preserveAspectRatio="none" aria-hidden="true">
              ${pathSegmentsHtml}
            </svg>
            <div class="world-map-nodes-layer">
              ${nodesHtml}
            </div>
          </div>
        </div>

        <div class="world-map-footer">
          <div class="wmf-legend">
            <span class="wmf-item"><span class="wmf-dot current"></span>ด่านปัจจุบัน</span>
            <span class="wmf-item"><span class="wmf-dot cleared"></span>ผ่านแล้ว</span>
            <span class="wmf-item"><span class="wmf-dot boss"></span>มินิบอส/บอส</span>
            <span class="wmf-item"><span class="wmf-dot locked"></span>ยังไม่ปลด</span>
            <span class="wmf-pan-hint">👆 ปัดซ้าย-ขวาสำรวจแผนที่</span>
          </div>
          ${frontierStage ? `
            <button type="button" class="btn btn-xs btn-gold btn-open-stage wmf-quick-btn" data-stage-id="${frontierStage.id}">
              ⚔️ เตรียมลุย ${frontierStage.chapter}-${frontierStage.stageNumber}: ${frontierStage.name}
            </button>
          ` : ''}
        </div>
      </div>
    `;
  };

  return `
    <div class="campaign-view-container">
      <div class="campaign-layout">
        <aside class="campaign-chapters-tabs" role="tablist" aria-label="เลือกบทการผจญภัย">
          ${chapterTabsHtml}
        </aside>

        <div class="campaign-main-content">
          <div class="campaign-chapter-hero ${chapterHeroClass}${isHardView ? ' is-hard-mode' : ''}">
            <div class="chapter-hero-top-row">
              <div class="chapter-hero-heading">
                <h2 class="chapter-title">${isHardView ? '🔥 ' : ''}${currentChapterDef.chapterName}${isHardView ? ' — โหมดยาก' : ''}</h2>
                <div class="chapter-badge" title="${isHardView ? 'โหมดยาก (HARD) • ' : ''}บทที่ ${currentChapterDef.chapter} • ${chapterModeLabel} • ภาพรวม ${totalAllCleared}/${totalAllStages} ด่าน (${totalAllStars}/${maxAllStars} ${isHardView ? '🔥' : '⭐'})">${isHardView ? '🔥 HARD • ' : ''}บทที่ ${currentChapterDef.chapter} • ${chapterModeLabel} • ${totalAllCleared}/${totalAllStages} (${totalAllStars}/${maxAllStars} ${isHardView ? '🔥' : '⭐'})</div>
              </div>
              <div class="chapter-hero-top-controls">
                <div class="campaign-diff-toggle" role="group" aria-label="เลือกระดับความยาก">
                  <button type="button" class="cdt-btn btn-campaign-difficulty ${!isHardView ? 'active' : ''}" data-difficulty="normal">🟢 ปกติ${normalStarClaimableTotal > 0 ? '<span class="cdt-alert-dot" title="มีหีบดาวโหมดปกติพร้อมรับ"></span>' : ''}</button>
                  <button type="button" class="cdt-btn is-hard btn-campaign-difficulty ${isHardView ? 'active' : ''}" data-difficulty="hard" title="โหมดยาก: ปลดล็อกรายด่านเมื่อผ่านปกติครบ 3 ดาว (${chapterHardUnlockedCount}/${chapterTotal} ด่านในบทนี้)">🔥 ยาก${chapterHardUnlockedCount > 0 ? ` (${chapterHardUnlockedCount})` : ''}${hardStarClaimableTotal > 0 ? '<span class="cdt-alert-dot" title="มีหีบดาวโหมดยากพร้อมรับ"></span>' : ''}</button>
                </div>
                <span class="csweep-hero-pill" title="โควต้าล้างด่าน 3 ดาวฟรีประจำวัน (5 ครั้ง/วัน • จำกัดสูงสุด 2 ครั้ง/ด่าน • ใช้ร่วมกันทั้งปกติและยาก • รีเซ็ต 04:00 น.)">
                  ⚡ ล้างด่าน: <strong id="campaign-sweep-hero-free">${sweepGlobal.freeRemaining}/${sweepGlobal.freeLimit}</strong>${sweepGlobal.tickets > 0 ? `<span class="csweep-ticket-sub"> • ${renderResourceIconHtml('campaign_sweep_ticket', '⚡', 'csweep-ticket-icon')} ×${sweepGlobal.tickets}</span>` : ''}
                </span>
                <button
                  type="button"
                  class="btn btn-xs sq-campaign-trigger${chSideQuest.totalClaimable > 0 || allSideQuestClaimable > 0 ? ' has-claimable' : ''}"
                  id="btn-open-chapter-side-quests"
                  data-chapter="${currentChapterDef.chapter}"
                  title="เปิดกระดานเควสย่อยประจำบทที่ ${currentChapterDef.chapter} (${chSideQuest.claimedCount}/${chSideQuest.totalCount})"
                >
                  📜 เควสย่อย <strong>${chSideQuest.claimedCount}/${chSideQuest.totalCount}</strong>
                  ${allSideQuestClaimable > 0 ? `<span class="sq-trigger-badge">${allSideQuestClaimable > 9 ? '9+' : allSideQuestClaimable}</span>` : ''}
                </button>
                ${chapterWorldMap && chapterUnlocked ? `
                  <div class="campaign-view-toggle" role="group" aria-label="สลับมุมมองแผนที่หรือรายการ">
                    <button type="button" class="cvt-btn btn-campaign-view-mode ${campaignViewMode === 'map' ? 'active' : ''}" data-view-mode="map">🗺️ แผนที่</button>
                    <button type="button" class="cvt-btn btn-campaign-view-mode ${campaignViewMode === 'list' ? 'active' : ''}" data-view-mode="list">📋 รายการ</button>
                  </div>
                ` : ''}
              </div>
            </div>
            <div class="chapter-subtitle" title="${isHardView ? 'ศัตรูแข็งแกร่งขึ้น (HP ×1.65–2.0 • ATK ×1.3–1.4 • สกิล Lv.2–5 • คลั่งเทิร์น 25) • รางวัลหินตีบวก ผงมนตรา เศษบริสุทธิ์ และโอกาสดรอปเสริม 30%!' : `${currentChapterDef.chapterNameEn} • ${currentChapterDef.chapterDescription}`}">${isHardView ? 'ศัตรูแข็งแกร่งขึ้น (HP ×1.65–2.0 • ATK ×1.3–1.4 • สกิล Lv.2–5 • คลั่งเทิร์น 25) • รางวัลหินตีบวก ผงมนตรา เศษบริสุทธิ์ และโอกาสดรอปเสริม 30%!' : `${currentChapterDef.chapterNameEn} • ${currentChapterDef.chapterDescription}`}</div>
            <div class="chapter-progress-row">
              <div class="chapter-progress-bar-wrap">
                <div class="chapter-progress-bar-fill" style="width: ${(chapterStars / Math.max(1, maxChapterStars)) * 100}%;"></div>
              </div>
              <span class="chapter-progress-text">${isHardView ? `โหมดยากบทที่ ${currentChapterDef.chapter}: ${chapterCleared}/${chapterTotal} ด่าน (${chapterStars}/${maxChapterStars} 🔥 • ปลดล็อก ${chapterHardUnlockedCount}/${chapterTotal})` : `บทที่ ${currentChapterDef.chapter}: ${chapterCleared}/${chapterTotal} ด่าน (${chapterStars}/${maxChapterStars} ⭐)`}</span>
              ${chapterUnlocked ? `
                <div class="chapter-star-milestones" role="group" aria-label="หีบสะสมดาวประจำบท">
                  <span class="csm-prefix">🎁 หีบดาว:</span>
                  ${starChestsHtml}
                </div>
              ` : ''}
            </div>
            ${!chapterUnlocked && currentChapterDef.requiredStageId ? `
              <div class="campaign-chapter-lock-notice">
                🔒 <strong>บทที่ ${currentChapterDef.chapter} ยังไม่ปลดล็อก:</strong> ${reqStage
                  ? `กรุณาผ่านด่าน <strong>${reqStage.chapter}-${reqStage.stageNumber} (${reqStage.name})</strong> ในบทที่ ${reqStage.chapter} ก่อนเพื่อปลดล็อกเส้นทางสู่บทที่ ${currentChapterDef.chapter}!`
                  : `กรุณาผ่านด่านก่อนหน้า (${currentChapterDef.requiredStageId}) เพื่อปลดล็อกบทที่ ${currentChapterDef.chapter}!`}
              </div>
            ` : ''}
          </div>

          ${chapterUnlocked ? (isMapViewActive ? renderWorldMapHtml() : `
          <div class="stages-grid">
        ${stages.map(st => {
          const { isCleared, isUnlocked, stars } = getStageStatus(st);
          const isBoss = st.isBossStage;
          const isMiniBoss = st.stageNumber === 5 && st.chapter !== 18 && st.chapter !== 19;
          const is2v2Stage = st.battleMode === '2v2';
          const is3v3Stage = st.battleMode === '3v3';
          const is4v4Stage = st.battleMode === '4v4';
          const isGridStage = is2v2Stage || is3v3Stage || is4v4Stage;
          const cardClass = !isUnlocked
            ? 'stage-card locked'
            : isCleared
            ? 'stage-card cleared'
            : 'stage-card ready';

          const starsHtml = [1, 2, 3].map(starNum => {
            return `<span class="star-icon ${starNum <= stars ? 'active' : ''}">⭐</span>`;
          }).join('');

          const enemyPreviews = st.enemies.map(en => {
            const h = HERO_MAP.get(en.heroId) || ENEMY_MAP.get(en.heroId);
            const el = h ? ELEMENT_MAP.get(h.element) : null;
            const tribe = h ? getTribeInfo((h as any).tribe) : null;
            return `
              <div class="enemy-micro-chip" title="${h?.name || en.heroId} (ธาตุ${el?.name}${tribe ? ` • ${tribe.name}` : ''})">
                <span class="chip-elem">${el?.icon || '❓'}</span>
                ${tribe ? `<span class="chip-tribe" title="${tribe.name}">${tribe.icon}</span>` : ''}
                <span class="chip-name">${h?.name || en.heroId}</span>
                <span class="chip-lvl">Lv.${en.level}</span>
              </div>
            `;
          }).join('');

          const modeBadge = is4v4Stage
            ? '<span class="stage-tag mode-4v4">🔥 4v4 GRAND</span>'
            : is3v3Stage
            ? '<span class="stage-tag mode-3v3">⚔️ 3v3 SQUAD</span>'
            : is2v2Stage
            ? '<span class="stage-tag mode-2v2">⚔️ 2v2 3×3</span>'
            : '<span class="stage-tag normal">1v1 แท็กทีม</span>';
          const roleBadge = isBoss
            ? '<span class="stage-tag boss">👑 บอสใหญ่</span>'
            : isMiniBoss
            ? '<span class="stage-tag mini-boss">⚔️ มินิบอส</span>'
            : '';
          const tagBadge = roleBadge ? `<span class="stage-tags-group">${roleBadge}${isGridStage ? modeBadge : ''}</span>` : modeBadge;

          return `
            <div class="${cardClass}" data-stage-id="${st.id}">
              <div class="stage-card-header">
                <div class="stage-num-badge">${st.chapter}-${st.stageNumber}</div>
                ${tagBadge}
                <div class="stage-stars-row">${starsHtml}</div>
              </div>

              <div class="stage-card-body">
                <h3 class="stage-card-name" title="${st.name} (${st.nameEn})">${st.name}</h3>

                <div class="stage-enemies-preview">
                  <div class="preview-chips-list">${enemyPreviews}</div>
                </div>

                <div class="stage-tutorial-peek" title="${st.tutorialTopic}">
                  ${st.chapter >= 2 ? '🧭' : '🎓'} ${st.tutorialTopic}
                </div>
              </div>

              <div class="stage-card-footer">
                <span class="stage-card-rec-lvl">แนะนำ Lv.${st.recommendedLevel}</span>
                ${!isUnlocked
                  ? '<button class="btn btn-xs btn-disabled stage-action-btn" disabled>🔒 ล็อก</button>'
                  : isCleared
                  ? `<button class="btn btn-xs btn-cleared btn-open-stage stage-action-btn" data-stage-id="${st.id}">⭐ ฟาร์มด่าน</button>`
                  : `<button class="btn btn-xs btn-primary btn-open-stage stage-action-btn" data-stage-id="${st.id}">⚔️ ท้าทาย</button>`
                }
              </div>
            </div>
          `;
        }).join('')}
          </div>
          `) : ''}
        </div>
      </div>

      <!-- Stage Detail Modal Container -->
      <div id="stage-detail-modal-root"></div>

      <!-- Stage Result Modal Container -->
      <div id="stage-result-modal-root"></div>
    </div>
  `;
}

export function bindCampaignEvents(
  container: HTMLElement,
  onStartBattle: (stageId: string, difficulty?: CampaignDifficulty) => void,
  onNavigateToHeroes: () => void,
  onNavigateToElements?: () => void,
  onNavigateTab?: (tab: NavTab) => void,
  onRefreshApp?: () => void
) {
  if (onNavigateTab || onRefreshApp) {
    lastCampaignExtraCallbacks = { onNavigateTab, onRefreshApp };
  }
  const effNavigateTab = onNavigateTab ?? lastCampaignExtraCallbacks.onNavigateTab;
  const effRefreshApp = onRefreshApp ?? lastCampaignExtraCallbacks.onRefreshApp;
  // Bind chapter tabs switcher
  container.querySelectorAll('.campaign-chapter-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const chNum = Number((btn as HTMLElement).dataset.chapter || 1);
      if (!Number.isNaN(chNum) && chNum !== activeCampaignChapter) {
        activeCampaignChapter = chNum;
        audioManager.unlockAudioContext();
        audioManager.playBgm(resolveChapterHubBgmTrack(chNum));
        container.innerHTML = renderCampaignViewHtml();
        bindCampaignEvents(container, onStartBattle, onNavigateToHeroes, onNavigateToElements, onNavigateTab, onRefreshApp);
      }
    });
  });

  // Bind Normal / Hard difficulty switcher
  container.querySelectorAll('.btn-campaign-difficulty').forEach(btn => {
    btn.addEventListener('click', () => {
      const diff = (btn as HTMLElement).dataset.difficulty as CampaignDifficulty | undefined;
      if (diff && diff !== activeCampaignDifficulty) {
        audioManager.unlockAudioContext();
        audioManager.playSfx('sfx_ui_click');
        activeCampaignDifficulty = diff;
        container.innerHTML = renderCampaignViewHtml();
        bindCampaignEvents(container, onStartBattle, onNavigateToHeroes, onNavigateToElements, onNavigateTab, onRefreshApp);
      }
    });
  });

  // Bind map / list view mode switcher
  container.querySelectorAll('.btn-campaign-view-mode').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = (btn as HTMLElement).dataset.viewMode as 'map' | 'list' | undefined;
      if (mode && mode !== campaignViewMode) {
        campaignViewMode = mode;
        container.innerHTML = renderCampaignViewHtml();
        bindCampaignEvents(container, onStartBattle, onNavigateToHeroes, onNavigateToElements, onNavigateTab, onRefreshApp);
      }
    });
  });

  // Bind chapter side-quests modal button
  container.querySelector<HTMLButtonElement>('#btn-open-chapter-side-quests')?.addEventListener('click', (e) => {
    const chNum = Number((e.currentTarget as HTMLButtonElement).dataset.chapter || activeCampaignChapter);
    openSideQuestModal(chNum, {
      onRefresh: () => {
        if (onRefreshApp) {
          onRefreshApp();
        } else {
          container.innerHTML = renderCampaignViewHtml();
          bindCampaignEvents(container, onStartBattle, onNavigateToHeroes, onNavigateToElements, onNavigateTab, onRefreshApp);
        }
      },
      onGoStage: (stageId, ch) => {
        if (ch !== activeCampaignChapter) {
          activeCampaignChapter = ch;
          container.innerHTML = renderCampaignViewHtml();
          bindCampaignEvents(container, onStartBattle, onNavigateToHeroes, onNavigateToElements, onNavigateTab, onRefreshApp);
        }
        if (campaignManager.isStageUnlocked(stageId)) {
          openStageDetailModal(container, stageId, onStartBattle, onNavigateToHeroes, onNavigateToElements);
        } else {
          showToast('🔒 ด่านเป้าหมายยังไม่ปลดล็อก — ลุยด่านก่อนหน้าในบทนี้เพื่อเปิดเส้นทาง!', 'info');
        }
      },
      onNavigateTab: (tab) => {
        if (onNavigateTab) {
          onNavigateTab(tab);
        }
      },
    });
  });

  // Bind Chapter Star Milestone Chests (10 / 20 / 30 ⭐ or 🔥)
  const refreshCampaignAfterStarClaim = () => {
    if (effRefreshApp) {
      effRefreshApp();
    } else {
      container.innerHTML = renderCampaignViewHtml();
      bindCampaignEvents(container, onStartBattle, onNavigateToHeroes, onNavigateToElements, effNavigateTab, effRefreshApp);
    }
  };

  container.querySelectorAll('.csm-chest-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const el = btn as HTMLElement;
      const chNum = Number(el.dataset.chapter || activeCampaignChapter);
      const diff = (el.dataset.difficulty as CampaignDifficulty) || activeCampaignDifficulty;
      const tier = Number(el.dataset.tier || 10) as ChapterStarMilestoneTier;
      const chests = campaignManager.getChapterStarChests(chNum, diff);
      const target = chests.find(c => c.def.starsRequired === tier);
      if (!target) return;

      audioManager.unlockAudioContext();
      audioManager.playSfx('sfx_ui_click');

      if (target.canClaim) {
        const res = campaignManager.claimChapterStarChest(chNum, diff, tier);
        if (res.success) {
          showToast(res.message, 'success');
          refreshCampaignAfterStarClaim();
        } else {
          showToast(res.message, 'error');
        }
        return;
      }

      openStarChestPreviewModal(target, () => {
        const res = campaignManager.claimChapterStarChest(chNum, diff, tier);
        if (res.success) {
          showToast(res.message, 'success');
          refreshCampaignAfterStarClaim();
        } else {
          showToast(res.message, 'error');
        }
      });
    });
  });

  // Bind click on stage cards & world map nodes
  container.querySelectorAll('.btn-open-stage').forEach(btn => {
    btn.addEventListener('click', () => {
      const stageId = (btn as HTMLElement).dataset.stageId;
      if (stageId) {
        openStageDetailModal(container, stageId, onStartBattle, onNavigateToHeroes, onNavigateToElements, activeCampaignDifficulty);
      }
    });
  });

  // บนมือถือ/แท็บเล็ต เลื่อนแผนที่ไปกึ่งกลางที่ด่านปัจจุบันอัตโนมัติ
  const mapViewport = container.querySelector<HTMLElement>('#campaign-world-map-viewport');
  if (mapViewport && mapViewport.scrollWidth > mapViewport.clientWidth + 8) {
    const focusNode =
      mapViewport.querySelector<HTMLElement>('.world-map-node.is-current') ||
      mapViewport.querySelector<HTMLElement>('.world-map-node.is-ready') ||
      mapViewport.querySelector<HTMLElement>('.world-map-node.is-cleared:last-of-type');
    if (focusNode) {
      const targetScroll = Math.max(0, focusNode.offsetLeft - mapViewport.clientWidth / 2);
      mapViewport.scrollLeft = targetScroll;
    }
  }
}

function renderStarChestRewardChipsHtml(rewards: ChapterStarChestRewards): string {
  const chips: string[] = [];
  if (rewards.gold) chips.push(`<span class="rw-chip gold">${renderResourceIconHtml('gold', '🪙')} +${rewards.gold.toLocaleString()}</span>`);
  if (rewards.food) chips.push(`<span class="rw-chip food">${renderResourceIconHtml('food', '🍖')} +${rewards.food.toLocaleString()}</span>`);
  if (rewards.warmth) chips.push(`<span class="rw-chip warmth">${renderResourceIconHtml('warmth', '🔥')} +${rewards.warmth}</span>`);
  if (rewards.crystals) chips.push(`<span class="rw-chip crystal">${renderResourceIconHtml('crystals', '💎')} +${rewards.crystals.toLocaleString()}</span>`);
  if (rewards.enhanceStones) chips.push(`<span class="rw-chip enhance">${renderResourceIconHtml('enhance_stones', '🔨')} +${rewards.enhanceStones}</span>`);
  if (rewards.arcaneDust) chips.push(`<span class="rw-chip dust">${renderResourceIconHtml('arcane_dust', '✨')} +${rewards.arcaneDust}</span>`);
  if (rewards.normalEggs) chips.push(`<span class="rw-chip egg">${renderResourceIconHtml('normal_eggs', '🥚')} ไข่ธรรมดา ×${rewards.normalEggs}</span>`);
  if (rewards.goldEggs) chips.push(`<span class="rw-chip egg">${renderResourceIconHtml('gold_eggs', '🌟')} ไข่ทอง ×${rewards.goldEggs}</span>`);
  if (rewards.expeditionCompasses) chips.push(`<span class="rw-chip">${renderResourceIconHtml('expedition_compass', '🧭')} เข็มทิศ ×${rewards.expeditionCompasses}</span>`);
  if (rewards.researchMagnifiers) chips.push(`<span class="rw-chip">${renderResourceIconHtml('research_magnifier', '🔍')} แว่นขยาย ×${rewards.researchMagnifiers}</span>`);
  if (rewards.dungeonTickets) chips.push(`<span class="rw-chip">${renderResourceIconHtml('dungeon_ticket', '🗝️')} ตั๋วดันเจี้ยน ×${rewards.dungeonTickets}</span>`);
  if (rewards.campaignSweepTickets) chips.push(`<span class="rw-chip">${renderResourceIconHtml('campaign_sweep_ticket', '⚡')} ตั๋วล้างด่าน ×${rewards.campaignSweepTickets}</span>`);
  if (rewards.randomSkillBooks) chips.push(`<span class="rw-chip book">${renderResourceIconHtml('skill_book', '📘')} คัมภีร์สกิลสุ่ม ×${rewards.randomSkillBooks}</span>`);
  if (rewards.omniShards) {
    for (const [rar, qty] of Object.entries(rewards.omniShards)) {
      if (!qty || qty <= 0) continue;
      chips.push(`<span class="rw-chip shard">${renderResourceIconHtml(`omni_shard_${rar.toLowerCase()}`, '💠')} เศษบริสุทธิ์ ${rar} ×${qty}</span>`);
    }
  }
  if (rewards.accessoryShards) {
    for (const [shardId, qty] of Object.entries(rewards.accessoryShards)) {
      if (!qty || qty <= 0) continue;
      const meta = ACCESSORY_SHARDS[shardId];
      chips.push(`<span class="rw-chip shard">${renderResourceIconHtml(shardId, '🧩')} ${meta?.name || shardId} ×${qty}</span>`);
    }
  }
  return chips.join('');
}

function openStarChestPreviewModal(chest: ChapterStarChestStatus, onClaim?: () => void): void {
  const existing = document.getElementById('star-chest-preview-backdrop');
  if (existing) existing.remove();

  const isHard = chest.def.difficulty === 'hard';
  const starUnit = isHard ? '🔥' : '⭐';
  const backdrop = document.createElement('div');
  backdrop.id = 'star-chest-preview-backdrop';
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="star-chest-preview-modal${isHard ? ' is-hard' : ''}">
      <div class="scpm-header">
        <h3 class="scpm-title">${chest.def.icon} ${chest.def.tierLabel} — บทที่ ${chest.def.chapter}${isHard ? ' (🔥 โหมดยาก)' : ''}</h3>
        <button type="button" class="btn-modal-close" id="btn-close-scpm">✕</button>
      </div>
      <div class="scpm-body">
        <div class="scpm-progress-pill">
          ${chest.isClaimed
            ? `✅ รับรางวัลหีบนี้เข้าคลังเรียบร้อยแล้ว (${chest.currentStars}/30 ${starUnit})`
            : chest.canClaim
            ? `🎉 สะสมครบเงื่อนไขแล้ว! (${chest.currentStars}/${chest.def.starsRequired} ${starUnit}) กดรับรางวัลได้เลย`
            : `🔒 ความคืบหน้าปัจจุบัน: <strong>${chest.currentStars}/${chest.def.starsRequired} ${starUnit}</strong> (ต้องการอีก ${Math.max(0, chest.def.starsRequired - chest.currentStars)} ${starUnit})`}
        </div>
        <div class="scpm-rewards-grid">
          ${renderStarChestRewardChipsHtml(chest.def.rewards)}
        </div>
      </div>
      <div class="scpm-footer">
        <button type="button" class="btn btn-sm btn-outline" id="btn-cancel-scpm">ปิดหน้าต่าง</button>
        ${chest.canClaim ? `<button type="button" class="btn btn-sm btn-gold" id="btn-claim-scpm">🎁 รับรางวัล</button>` : ''}
      </div>
    </div>
  `;

  const close = () => backdrop.remove();
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  backdrop.querySelector('#btn-close-scpm')?.addEventListener('click', close);
  backdrop.querySelector('#btn-cancel-scpm')?.addEventListener('click', close);
  backdrop.querySelector('#btn-claim-scpm')?.addEventListener('click', () => {
    close();
    if (onClaim) onClaim();
  });

  document.body.appendChild(backdrop);
}

interface PlayerBriefCardParams {
  slotKey: 'main' | 'backup' | 'slot0' | 'slot1' | 'slot2' | 'slot3';
  slotClass: 'main' | 'backup' | 'third' | 'fourth';
  slotLabel: string;
  titleHint: string;
  heroId: string;
  heroData: any;
  is2v2: boolean;
  row?: GridRow;
}

function renderPlayerBriefCardHtml(params: PlayerBriefCardParams): string {
  const { slotKey, slotClass, slotLabel, titleHint, heroId, heroData, is2v2, row } = params;
  const meta = HERO_MAP.get(heroId);
  const elem = meta ? ELEMENT_MAP.get(meta.element) : null;
  const elemResist = meta ? ELEMENT_STATUS_RESIST_MAP[meta.element] : undefined;
  const roleRangeTip =
    meta?.role === 'Tank'
      ? 'ตีแถวหน้าสุดเท่านั้น'
      : meta?.role === 'Striker'
      ? 'ตีได้แถวหน้าและแถวกลาง'
      : row === 'front'
      ? 'ยืนแถวหน้า: ตีได้เฉพาะแถวหน้าสุด (ห้ามล้วง)'
      : 'ยืนกลาง/หลัง: โจมตีได้ครบทั้ง 3 แถว';
  const skills = (heroData?.customSkills || []).filter(Boolean) as string[];
  const skillsHtml = skills.length > 0
    ? skills.map(skId => renderSkillBriefBadge(skId)).join('')
    : '<span class="sk-brief-empty">ยังไม่มีสกิลติดตั้ง</span>';

  let rowControlsHtml = '';
  if (is2v2 && row) {
    const affinity = get2v2RoleAffinityInfo(meta?.role || 'Striker', row);
    const rowButtonsHtml = ((['front', 'mid', 'back'] as GridRow[]).map(r => `
      <button
        type="button"
        class="row-pill-btn btn-2v2-set-row ${row === r ? 'active' : ''}"
        data-slot="${slotKey}"
        data-row="${r}"
        title="ย้ายไป${ROW_LABELS_TH[r]}"
      >${ROW_SHORT_TH[r]}</button>
    `)).join('');
    rowControlsHtml = `
      <div class="row-selector-controls">
        <span class="row-ctrl-label">แถวที่ยืน:</span>
        <div class="row-selector-pills">${rowButtonsHtml}</div>
      </div>
      <div class="affinity-pill ${affinity.isMatch ? 'active' : 'hint'}" title="สาย ${meta?.role || 'Striker'} แนะนำแถว${affinity.preferredLabel} (${affinity.bonusText})">
        ${affinity.isMatch
          ? `✓ โบนัสแถว${affinity.preferredLabel}: ${affinity.bonusText}`
          : `💡 แนะนำวางแถว${affinity.preferredLabel} (${affinity.bonusText})`}
      </div>
    `;
  }

  return `
    <div class="player-hero-brief ${slotClass} clickable-hero-brief" data-slot="${slotKey}" title="${titleHint}">
      <div class="brief-card-header">
        <div class="slot-tag">${slotLabel}</div>
        <button class="btn-quick-change-hero" data-slot="${slotKey}" title="${titleHint}">🔄 เปลี่ยนตัว</button>
      </div>
      <div class="h-name-row">
        <span class="h-elem" title="${elemResist ? `ธาตุ${elem?.name || ''} • ต้านทาน${elemResist.labelTh} +50%` : `ธาตุ${elem?.name || ''}`}">${elem?.icon || '🐾'}</span>
        <span class="h-name">${meta?.name || heroId}</span>
        <span class="h-lvl">Lv.${heroData?.level || 1} (★${heroData?.stars || 1})</span>
        ${is2v2 && meta?.role ? `<span class="h-role-tag" title="${roleRangeTip}">สาย ${meta.role}</span>` : ''}
      </div>
      ${elemResist ? `<div class="brief-elem-resist-mini" title="ความต้านทานสถานะประจำธาตุ (+50%)">🛡️ ต้าน${elemResist.labelTh} +50%</div>` : ''}
      ${rowControlsHtml}
      <div class="h-skills-chips">${skillsHtml}</div>
      ${(() => {
        const heldId = saveManager.getHeroHeldItem(heroId);
        const heldDef = getBattleItemDef(heldId);
        const stock = heldId ? saveManager.getBattleItemCount(heldId) : 0;
        return `
          <button type="button" class="brief-held-item-btn btn-brief-held-item" data-hero-id="${heroId}" title="${heldDef ? `${heldDef.name}: ${heldDef.triggerText} → ${heldDef.effectText}` : 'คลิกเพื่อเลือกไอเท็มถือต่อสู้ (ยา/ลูกอม/เครื่องราง)'}">
            ${heldDef ? `${renderBattleItemIconHtml(heldDef.id, 'bhi-mini-icon')} ${heldDef.name} (คลัง ×${stock})` : '🎒 + ถือไอเท็มต่อสู้'}
          </button>
        `;
      })()}
    </div>
  `;
}

export interface StageBriefingOverrides {
  headerTag?: string;
  customRewardsHtml?: string;
  guideIcon?: string;
  guideHeading?: string;
  launchButtonLabel?: string;
}

/**
 * เรนเดอร์ HTML ของหน้าต่างโมดอลสรุปข้อมูลด่านและจัดทัพก่อนสู้ (Stage Briefing Modal)
 */
export function renderStageBriefingModalHtml(
  stage: StageDefinition,
  saveData?: any,
  showElementsButton: boolean = true,
  overrides?: StageBriefingOverrides,
  difficulty: CampaignDifficulty = 'normal'
): string {
  const save = saveData || saveManager.getData();
  const isHard = !overrides && difficulty === 'hard';
  const isHardUnlocked = !overrides && campaignManager.isHardStageUnlocked(stage.id);
  const isCleared = isHard ? saveManager.isHardStageCleared(stage.id) : saveManager.isStageCleared(stage.id);
  const currentStars = isHard ? saveManager.getHardStageStars(stage.id) : saveManager.getStageStars(stage.id);
  const is4v4 = stage.battleMode === '4v4';
  const is3v3 = stage.battleMode === '3v3';
  const is2v2 = stage.battleMode === '2v2';
  const isGridMode = is2v2 || is3v3 || is4v4;

  // ข้อมูลทีมผู้เล่นปัจจุบัน (1v1, 2v2, 3v3 หรือ 4v4 ขึ้นกับโหมดของด่าน)
  const ownedIds = Object.keys(save.ownedHeroes || {});
  const fallbackMainId = save.activeTeam1v1.mainHeroId;
  const fallbackBackupId = save.activeTeam1v1.backupHeroId;
  const fallbackThirdId = ownedIds.find(id => id !== fallbackMainId && id !== fallbackBackupId) || ownedIds[2] || '';
  const fallbackFourthId =
    ownedIds.find(id => id !== fallbackMainId && id !== fallbackBackupId && id !== fallbackThirdId) || ownedIds[3] || '';
  const slot0 = is4v4
    ? (save.activeTeam4v4?.slot0 ?? { heroId: save.activeTeam3v3?.slot0?.heroId || fallbackMainId, row: 'front' as GridRow, col: 0 })
    : is3v3
    ? (save.activeTeam3v3?.slot0 ?? { heroId: save.activeTeam2v2?.slot0?.heroId || fallbackMainId, row: 'front' as GridRow, col: 1 })
    : (save.activeTeam2v2?.slot0 ?? { heroId: fallbackMainId, row: 'front' as GridRow, col: 1 });
  const slot1 = is4v4
    ? (save.activeTeam4v4?.slot1 ?? { heroId: save.activeTeam3v3?.slot1?.heroId || fallbackBackupId, row: 'front' as GridRow, col: 2 })
    : is3v3
    ? (save.activeTeam3v3?.slot1 ?? { heroId: save.activeTeam2v2?.slot1?.heroId || fallbackBackupId, row: 'mid' as GridRow, col: 1 })
    : (save.activeTeam2v2?.slot1 ?? { heroId: fallbackBackupId, row: 'back' as GridRow, col: 1 });
  const slot2 = is4v4
    ? (save.activeTeam4v4?.slot2 ?? { heroId: save.activeTeam3v3?.slot2?.heroId || fallbackThirdId, row: 'mid' as GridRow, col: 1 })
    : (save.activeTeam3v3?.slot2 ?? { heroId: fallbackThirdId, row: 'back' as GridRow, col: 1 });
  const slot3 = save.activeTeam4v4?.slot3 ?? { heroId: fallbackFourthId, row: 'back' as GridRow, col: 1 };

  const leadHeroId = isGridMode ? slot0.heroId : fallbackMainId;
  const leadMeta = HERO_MAP.get(leadHeroId);

  // เปรียบเทียบธาตุตัวหลัก/ตัวที่ 1 ของเรา vs ศัตรูตัวแรก
  const firstEnemy = stage.enemies[0];
  const firstEnemyMeta = firstEnemy ? (HERO_MAP.get(firstEnemy.heroId) || ENEMY_MAP.get(firstEnemy.heroId)) : null;
  const enemyElem = firstEnemyMeta ? ELEMENT_MAP.get(firstEnemyMeta.element) : null;
  const matchupMult = leadMeta && firstEnemyMeta ? getElementMultiplier(leadMeta.element, firstEnemyMeta.element, 'A', 'actual') : 1.0;
  let matchupBadge = '<span class="matchup-pill matchup-neu">⚪ สมดุลธาตุ ×1.0</span>';
  if (matchupMult > 1) {
    matchupBadge = `<span class="matchup-pill matchup-adv">🟢 ชนะธาตุ ${enemyElem?.name || ''} ×${matchupMult}</span>`;
  } else if (matchupMult < 1) {
    matchupBadge = `<span class="matchup-pill matchup-dis">🔴 แพ้ธาตุ ${enemyElem?.name || ''} ×${matchupMult}</span>`;
  }

  const playerCardsHtml = is4v4
    ? [
        renderPlayerBriefCardHtml({
          slotKey: 'slot0',
          slotClass: 'main',
          slotLabel: 'หน่วย 1 (Unit 1)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่หน่วย 1',
          heroId: slot0.heroId,
          heroData: save.ownedHeroes[slot0.heroId],
          is2v2: true,
          row: slot0.row,
        }),
        renderPlayerBriefCardHtml({
          slotKey: 'slot1',
          slotClass: 'backup',
          slotLabel: 'หน่วย 2 (Unit 2)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่หน่วย 2',
          heroId: slot1.heroId,
          heroData: save.ownedHeroes[slot1.heroId],
          is2v2: true,
          row: slot1.row,
        }),
        renderPlayerBriefCardHtml({
          slotKey: 'slot2',
          slotClass: 'third',
          slotLabel: 'หน่วย 3 (Unit 3)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่หน่วย 3',
          heroId: slot2.heroId,
          heroData: save.ownedHeroes[slot2.heroId],
          is2v2: true,
          row: slot2.row,
        }),
        renderPlayerBriefCardHtml({
          slotKey: 'slot3',
          slotClass: 'fourth',
          slotLabel: 'หน่วย 4 (Unit 4)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่หน่วย 4',
          heroId: slot3.heroId,
          heroData: save.ownedHeroes[slot3.heroId],
          is2v2: true,
          row: slot3.row,
        }),
      ].join('')
    : is3v3
    ? [
        renderPlayerBriefCardHtml({
          slotKey: 'slot0',
          slotClass: 'main',
          slotLabel: 'หน่วย 1 (Unit 1)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่หน่วย 1',
          heroId: slot0.heroId,
          heroData: save.ownedHeroes[slot0.heroId],
          is2v2: true,
          row: slot0.row,
        }),
        renderPlayerBriefCardHtml({
          slotKey: 'slot1',
          slotClass: 'backup',
          slotLabel: 'หน่วย 2 (Unit 2)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่หน่วย 2',
          heroId: slot1.heroId,
          heroData: save.ownedHeroes[slot1.heroId],
          is2v2: true,
          row: slot1.row,
        }),
        renderPlayerBriefCardHtml({
          slotKey: 'slot2',
          slotClass: 'third',
          slotLabel: 'หน่วย 3 (Unit 3)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่หน่วย 3',
          heroId: slot2.heroId,
          heroData: save.ownedHeroes[slot2.heroId],
          is2v2: true,
          row: slot2.row,
        }),
      ].join('')
    : is2v2
    ? [
        renderPlayerBriefCardHtml({
          slotKey: 'slot0',
          slotClass: 'main',
          slotLabel: 'คู่หู 1 (Unit 1)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่คู่หู 1',
          heroId: slot0.heroId,
          heroData: save.ownedHeroes[slot0.heroId],
          is2v2: true,
          row: slot0.row,
        }),
        renderPlayerBriefCardHtml({
          slotKey: 'slot1',
          slotClass: 'backup',
          slotLabel: 'คู่หู 2 (Unit 2)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่คู่หู 2',
          heroId: slot1.heroId,
          heroData: save.ownedHeroes[slot1.heroId],
          is2v2: true,
          row: slot1.row,
        }),
      ].join('')
    : [
        renderPlayerBriefCardHtml({
          slotKey: 'main',
          slotClass: 'main',
          slotLabel: 'ตัวหลัก (Main)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่ตัวหลัก',
          heroId: fallbackMainId,
          heroData: save.ownedHeroes[fallbackMainId],
          is2v2: false,
        }),
        renderPlayerBriefCardHtml({
          slotKey: 'backup',
          slotClass: 'backup',
          slotLabel: 'ตัวสำรอง (Backup)',
          titleHint: 'คลิกเพื่อเปลี่ยนฮีโร่ตัวสำรอง',
          heroId: fallbackBackupId,
          heroData: save.ownedHeroes[fallbackBackupId],
          is2v2: false,
        }),
      ].join('');

  return `
    <div class="modal-backdrop" id="stage-modal-backdrop" data-stage-id="${stage.id}" data-difficulty="${difficulty}">
      <div class="stage-briefing-modal${isHard ? ' is-hard-mode' : ''}">
        <div class="modal-header">
          <div>
            <div class="modal-chapter-tag">${overrides?.headerTag || `${isHard ? '🔥 โหมดยาก (HARD) • ' : ''}ด่าน ${stage.chapter}-${stage.stageNumber} • ${is4v4 ? 'โหมด 4v4 GRAND SQUAD กระดาน 3×3 • ' : is3v3 ? 'โหมด 3v3 SQUAD กระดาน 3×3 • ' : is2v2 ? 'โหมด 2v2 กระดาน 3×3 • ' : ''}${stage.nameEn}`}</div>
            <h2 class="modal-stage-title">${isHard ? '🔥 ' : ''}${stage.name}</h2>
          </div>
          <div class="briefing-header-right">
            ${!overrides ? `
              <div class="briefing-diff-toggle" role="group" aria-label="สลับโหมดปกติและโหมดยาก">
                <button type="button" class="bdt-btn ${!isHard ? 'active' : ''}" data-briefing-diff="normal">🟢 ปกติ</button>
                <button type="button" class="bdt-btn is-hard ${isHard ? 'active' : ''}" data-briefing-diff="hard" ${isHardUnlocked ? '' : 'disabled'} title="${isHardUnlocked ? 'สลับเป็นโหมดยาก (Hard Mode)' : 'ผ่านโหมดปกติครบ 3 ดาวเพื่อปลดล็อกโหมดยาก'}">${isHardUnlocked ? '🔥 ยาก' : '🔒 ยาก (3★)'}</button>
              </div>
            ` : ''}
            <button class="modal-close-btn" id="btn-close-stage-modal">✕</button>
          </div>
        </div>

        <div class="modal-body-scrollable is-briefing-compact-body">
          <!-- Top Compact Story & Collapsible Guides Strip -->
          <div class="briefing-top-strip">
            <div class="story-dialogue-box is-compact-story">
              <span class="story-icon">📜</span>
              <div class="story-text">"${stage.storyDialogue.intro}"</div>
            </div>

            <div class="briefing-guides-inline">
              <details class="tutorial-guide-card is-compact-guide">
                <summary class="tut-header">
                  <span class="tut-icon">${overrides?.guideIcon || (stage.chapter >= 2 ? '🧭' : '🎓')}</span>
                  <span class="tut-topic">${overrides?.guideHeading || (stage.chapter >= 2 ? 'กลยุทธ์รับมือ:' : 'บทเรียน:')} ${stage.tutorialTopic}</span>
                  <span class="tut-toggle-hint">ดูรายละเอียด ▾</span>
                </summary>
                <ul class="tut-points">
                  ${(stage.tutorialGuide || []).map(point => `<li>${point}</li>`).join('')}
                </ul>
              </details>

              ${isGridMode ? `
                <details class="tutorial-guide-card tutorial-2v2-box is-compact-guide">
                  <summary class="tut-header">
                    <span class="tut-icon">📘</span>
                    <span class="tut-topic">${is4v4 ? 'กฎ 4v4 กระดาน 3×3: ลงสูงสุด 2 ตัว/สาย • หน้า=Tank/Striker • กลาง=Assassin • หลัง=Support (3★ ≤ 14 รอบ)' : is3v3 ? 'กฎ 3v3 กระดาน 3×3: ลงสูงสุด 2 ตัว/สาย • หน้า=Tank/Striker • กลาง=Assassin • หลัง=Support (3★ ≤ 12 รอบ)' : 'กฎ 2v2 กระดาน 3×3: หน้า=Tank/Striker • กลาง=Assassin • หลัง=Support (3★ ≤ 10 รอบ)'}</span>
                    <span class="tut-toggle-hint">คู่มือ ▾</span>
                  </summary>
                  <ul class="tut-points">
                    <li><strong>รูปแบบกระดาน 3×3:</strong> ส่งฮีโร่ลงสนามพร้อมกัน ${is4v4 ? '4 ตัว' : is3v3 ? '3 ตัว' : '2 ตัว'} (เลือกยืนใน <strong>แถวหน้า · แถวกลาง · แถวหลัง</strong>) ผลัดกันออกแอ็กชันเป็นรอบ (Round) ตามความเร็ว SPD</li>
                    ${(is3v3 || is4v4) ? `<li><strong>กติกาจำกัดสายการต่อสู้:</strong> ลงตัวละครสายเดียวกันได้สูงสุดไม่เกิน <strong>${MAX_SAME_ROLE_PER_TEAM} ตัวต่อสาย</strong> (เช่น ลง Tank ได้สูงสุด 2 ตัว) เพื่อส่งเสริมการจัดทัพหลากหลายบทบาท</li>` : ''}
                    <li><strong>ระยะโจมตี &amp; การกำบัง:</strong> การโจมตีปกติจะเล็งศัตรูที่อยู่ <strong>แถวหน้าสุด</strong> ก่อน ส่วนสกิลสาย Assassin หรือสกิล AOE สามารถโจมตีข้ามไปแนวหลังได้</li>
                    <li><strong>โบนัสตำแหน่งประจำสาย (Role Affinity):</strong> <strong>Tank / Striker</strong> → <code>หน้า</code> • <strong>Assassin</strong> → <code>กลาง</code> • <strong>Controller</strong> → <code>กลาง/หลัง</code> • <strong>Supporter</strong> → <code>หลัง</code></li>
                    <li><strong>เงื่อนไข 3 ดาว (${is4v4 ? '4v4' : is3v3 ? '3v3' : '2v2'}):</strong> ชนะการต่อสู้ + ชนะภายใน <strong>${is4v4 ? '14 รอบ' : is3v3 ? '12 รอบ' : '10 รอบ'}</strong> + สมาชิกทั้ง ${is4v4 ? '4 ตัว' : is3v3 ? '3 ตัว' : '2 ตัว'}<strong>รอดชีวิตครบ</strong></li>
                  </ul>
                </details>
              ` : ''}
            </div>
          </div>

          <!-- Main 2-Column Compact Workspace (Left: Enemies & Rewards | Right: Player Squad & Controls) -->
          <div class="briefing-workspace-grid">
            <div class="briefing-col-left">
              <!-- Enemies Section -->
              <div class="briefing-section is-compact-section">
                <h4 class="section-title">👾 ศัตรูที่ต้องเผชิญหน้า (${stage.enemies.length})</h4>
                <div class="enemy-cards-row">
                  ${stage.enemies.map((en, idx) => {
                    const eMeta = HERO_MAP.get(en.heroId) || ENEMY_MAP.get(en.heroId);
                    const eEl = eMeta ? ELEMENT_MAP.get(eMeta.element) : null;
                    const eTribe = getTribeInfo((eMeta as any)?.tribe);
                    const eSize = getSizeInfo((eMeta as any)?.size);
                    const enemyRow = ((en as { row?: GridRow }).row || 'front') as GridRow;
                    const roleTag = isGridMode
                      ? ROW_LABELS_TH[enemyRow]
                      : idx === 0
                      ? 'ตัวหลัก'
                      : 'ตัวสำรอง';
                    return `
                      <div class="briefing-enemy-card">
                        <div class="e-card-top">
                          <div class="role-badge ${idx === 0 ? 'main' : 'backup'}">${roleTag}</div>
                          <span class="e-lv-pill">Lv.${en.level} (★${en.stars})</span>
                        </div>
                        <div class="e-header">
                          <span class="e-icon">${eEl?.icon || '👾'}</span>
                          <div class="e-info-col">
                            <div class="e-name">${eMeta?.name || en.heroId}</div>
                            <div class="e-details">ธาตุ${eEl?.name} • ${eMeta?.role || 'Fighter'}</div>
                          </div>
                        </div>
                        <div class="e-tribe-size-row">
                          ${eTribe.badgeHtml}
                          <span class="size-pill size-${((eMeta as any)?.size || 'M').toLowerCase()}">${eSize.icon} ${eSize.label}</span>
                          ${renderNatureBadgeHtml(
                            resolveEnemyNatureId({
                              heroId: en.heroId,
                              role: eMeta?.role,
                              mode: 'campaign',
                              chapter: stage.chapter,
                              stageNumber: stage.stageNumber,
                              isBoss: Boolean(stage.isBossStage || stage.stageNumber === 10),
                              isMiniBoss: stage.stageNumber === 5,
                              difficulty,
                            }),
                            true
                          )}
                        </div>
                        <div class="e-skills-tags">
                          ${(en.customSkills || []).filter(Boolean).map(skId => renderSkillBriefBadge(skId)).join('')}
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>

              <!-- Rewards Preview -->
              <div class="briefing-section is-compact-section">
                <h4 class="section-title">🎁 รางวัลจากการต่อสู้</h4>
                <div class="rewards-preview-box">
                  ${overrides?.customRewardsHtml
                    ? overrides.customRewardsHtml
                    : !isCleared
                    ? `
                      <div class="reward-col first-clear">
                        <div class="rw-title">🏆 รางวัลผ่านด่านครั้งแรก (First Clear):</div>
                        <div class="rw-items">
                          ${renderRewardChipsHtml(stage.rewards.firstClear, false)}
                        </div>
                      </div>
                    `
                    : `
                      <div class="reward-col repeat-clear">
                        <div class="rw-title">🌾 รางวัลฟาร์มด่านซ้ำ (Repeat Clear):</div>
                        <div class="rw-items">
                          ${renderRewardChipsHtml(stage.rewards.repeatClear, false)}
                        </div>
                      </div>
                    `
                  }
                </div>
              </div>
            </div>

            <div class="briefing-col-right">
              <!-- Player Team Section -->
              <div class="briefing-section is-compact-section">
                <div class="briefing-team-head">
                  <h4 class="section-title" style="margin-bottom:0;">${is4v4 ? '🐾 ทีมของคุณ (4v4 Grand Squad)' : is3v3 ? '🐾 ทีมของคุณ (3v3 Squad)' : is2v2 ? '🐾 ทีมของคุณ (2v2 Team)' : '🐾 ทีมของคุณ (1v1 Team)'}</h4>
                  <div>${matchupBadge}</div>
                </div>

                <div class="player-team-brief-grid${is4v4 ? ' is-4v4-grid' : is3v3 ? ' is-3v3-grid' : ''}">
                  ${playerCardsHtml}
                </div>

                ${isGridMode ? `
                  <div class="briefing-range-hint-pill" title="กฎระยะโจมตีบนกระดาน 3×3 และโหมดเลือกเป้าเอง">
                    🧭 <strong>ระยะ 3×3:</strong> 🛡️ Tank ตีแถวหน้า · ⚔️ Striker ตีหน้า/กลาง · 🗡️ Assassin/🔮 Controller (กลาง/หลัง) ตีครบ 3 แถว · <em>แถวหน้าห้ามล้วง</em>
                  </div>
                ` : ''}

                ${isGridMode ? (() => {
                  const m0 = HERO_MAP.get(slot0.heroId);
                  const m1 = HERO_MAP.get(slot1.heroId);
                  const m2 = (is3v3 || is4v4) ? HERO_MAP.get(slot2.heroId) : null;
                  const m3 = is4v4 ? HERO_MAP.get(slot3.heroId) : null;
                  const res = is4v4
                    ? computeTeamTribeResonance((m0 as any)?.tribe, (m1 as any)?.tribe, (m2 as any)?.tribe, (m3 as any)?.tribe)
                    : is3v3
                    ? computeTeamTribeResonance((m0 as any)?.tribe, (m1 as any)?.tribe, (m2 as any)?.tribe)
                    : computeTeamTribeResonance((m0 as any)?.tribe, (m1 as any)?.tribe);
                  if (!res) return '';
                  return `
                    <div class="tribe-resonance-banner ${res.mode === 'same_tribe' ? 'is-same' : 'is-mixed'}">
                      <span class="trb-icon">${res.icon}</span>
                      <div class="trb-text">
                        <strong>${res.title}:</strong> ${res.description}
                      </div>
                      <button type="button" class="btn btn-xs btn-outline btn-campaign-tribe-guide" title="เปิดคู่มือระบบ 7 เผ่า">📘 คู่มือเผ่า</button>
                    </div>
                  `;
                })() : ''}

                <div class="briefing-stance-row">
                  <div class="bsr-left">
                    <span class="bsr-label" title="ปรับน้ำหนักโอกาสสกิลบุก/ตั้งรับของ Smart AI (Zero-sum ไม่ใช่บัฟพลังฟรี)">🧠 แผนการรบ:</span>
                    <div class="briefing-stance-toggle" role="group" aria-label="เลือกแผนการรบของทีม">
                      ${(['aggressive', 'balanced', 'defensive', 'control'] as BattleStance[]).map(stId => {
                        const cfg = BATTLE_STANCE_CONFIG[stId];
                        const curStance = saveManager.getBattleStance();
                        return `<button type="button" class="bst-btn btn-set-battle-stance${curStance === stId ? ' active' : ''} is-${stId}" data-stance="${stId}" title="${cfg.shortDesc}">${cfg.icon} ${cfg.label}</button>`;
                      }).join('')}
                    </div>
                  </div>
                  ${!isGridMode ? `
                    <label class="bsr-autoswap-toggle" title="สลับตัวอัตโนมัติในโหมด 1v1 เมื่อตัวหลักแพ้ธาตุหรือ HP < 25%">
                      <input type="checkbox" id="chk-auto-smart-swap" ${saveManager.isAutoSmartSwap1v1Enabled() ? 'checked' : ''} />
                      <span>🔄 สลับตัวอัตโนมัติ (1v1)</span>
                    </label>
                  ` : ''}
                </div>

                ${isGridMode ? (() => {
                  const presetMode: TeamPresetMode = is4v4 ? '4v4' : is3v3 ? '3v3' : '2v2';
                  const slotNumbers = Array.from({ length: MAX_TEAM_PRESETS }, (_, idx) => idx + 1);
                  return `
                    <div class="briefing-presets-row" data-preset-mode="${presetMode}">
                      <span class="bpr-label" title="บันทึกหรือโหลดชุดจัดทัพโปรด (5 ช่องแยกตามขนาดทีม ${presetMode}) พร้อมแผนการรบ">⭐ พรีเซ็ตทีม (${presetMode}):</span>
                      <div class="bpr-slots">
                        ${slotNumbers.map(idx => {
                          const p = saveManager.getTeamPreset(presetMode, idx);
                          if (!p) {
                            return `<button type="button" class="bpr-btn is-empty btn-team-preset-save" data-preset-idx="${idx}" title="บันทึกทีมปัจจุบันลงช่อง ${idx}">＋ ช่อง ${idx}</button>`;
                          }
                          const slotSummary = p.slots.map(s => HERO_MAP.get(s.heroId)?.name || s.heroId).join(' · ');
                          const stanceCfg = p.battleStance ? BATTLE_STANCE_CONFIG[p.battleStance] : null;
                          const tip = `คลิกเพื่อโหลดทีม: ${slotSummary}${stanceCfg ? ` (${stanceCfg.icon} ${stanceCfg.label})` : ''}`;
                          return `
                            <div class="bpr-group" data-preset-idx="${idx}">
                              <button type="button" class="bpr-btn is-saved btn-team-preset-load" data-preset-idx="${idx}" title="${tip}">⭐ ${p.name}</button>
                              <button type="button" class="bpr-icon-btn btn-team-preset-save" data-preset-idx="${idx}" title="บันทึกทีมปัจจุบันทับช่อง ${idx}">💾</button>
                              <button type="button" class="bpr-icon-btn btn-team-preset-rename" data-preset-idx="${idx}" title="เปลี่ยนชื่อพรีเซ็ตช่อง ${idx}">✏️</button>
                              <button type="button" class="bpr-icon-btn is-del btn-team-preset-del" data-preset-idx="${idx}" title="ลบพรีเซ็ตช่อง ${idx}">×</button>
                            </div>
                          `;
                        }).join('')}
                      </div>
                      <div class="bpr-rename-box is-hidden" id="bpr-rename-box">
                        <input type="text" class="bpr-rename-input" id="bpr-rename-input" maxlength="24" placeholder="ตั้งชื่อทีมโปรด..." />
                        <button type="button" class="bpr-btn is-saved" id="bpr-rename-confirm">✓ บันทึกชื่อ</button>
                        <button type="button" class="bpr-icon-btn" id="bpr-rename-cancel">ยกเลิก</button>
                      </div>
                    </div>
                  `;
                })() : ''}

                <div class="team-adjust-actions">
                  <button class="btn btn-xs btn-outline" id="btn-swap-main-backup" title="${is4v4 ? 'หมุนสลับลำดับสมาชิกทั้ง 4 ตัว' : is3v3 ? 'หมุนสลับลำดับสมาชิกทั้ง 3 ตัว' : is2v2 ? 'สลับคู่หู 1 และ 2' : 'สลับตำแหน่งระหว่างตัวหลักและตัวสำรอง'}">${is4v4 ? '🔄 หมุนทีม (1→2→3→4)' : is3v3 ? '🔄 หมุนทีม (1→2→3)' : is2v2 ? '🔄 สลับคู่หู (1⇋2)' : '🔄 สลับหลัก⇋สำรอง'}</button>
                  <button class="btn btn-xs btn-gold" id="btn-open-quick-selector" title="เปิดหน้าต่างเลือกฮีโร่จัดทัพสำหรับด่านนี้">👥 จัดทัพด่วน</button>
                  <button class="btn btn-xs btn-outline btn-bhi-open-manager" id="btn-open-team-held-items" title="ตั้งค่าไอเท็มถือต่อสู้ให้ทั้งทีม (ยา/ลูกอม/เครื่องราง)">🎒 ยุทธภัณฑ์</button>
                  ${(() => {
                    const eqWand = wandManager.getEquippedWand();
                    const wandLabel = eqWand
                      ? `${renderWandIconHtml(eqWand.wandId, 'wand-brief-btn-img')} ${eqWand.def.shortName} Lv.${eqWand.level}`
                      : wandManager.isUnlocked()
                        ? '🪄 ไม้กายสิทธิ์'
                        : '🪄🔒 ไม้กายสิทธิ์ (2-3)';
                    return `<button class="btn btn-xs btn-outline btn-wand-brief-open${eqWand ? ' is-equipped' : ''}" id="btn-open-wand-manager" title="เลือกหรืออัปเกรดไม้กายสิทธิ์วาทยากรสำหรับควบคุม Smart Combat AI">${wandLabel}</button>`;
                  })()}
                  <button class="btn btn-xs btn-outline" id="btn-goto-heroes" title="ไปหน้าคลังสัตว์เลี้ยงเพื่ออัปเกรดหรือดูข้อมูลสัตว์โลก">🐾 คลังสัตว์</button>
                  <button class="btn btn-xs btn-outline btn-campaign-tribe-guide" title="เปิดคู่มือระบบ 7 เผ่า, พ้องเผ่าพันธุ์ และออปชั่นรอง">📘 7 เผ่า</button>
                </div>
              </div>

              <!-- Quick Hero Selector Root (เปิดหน้าต่างเลือกฮีโร่ในหน้านี้ทันที) -->
              <div id="quick-team-selector-root"></div>
            </div>
          </div>
        </div>

        ${!overrides ? (() => {
          const sq = campaignManager.getSweepQuotaInfo(stage.id, new Date(), difficulty);
          const feedbackHtml = lastSweepResultBanner?.stageId === stage.id
            ? `<div class="briefing-sweep-feedback" role="status">${lastSweepResultBanner.html}</div>`
            : '';

          if (!sq.isThreeStarred) {
            return `
              <div class="briefing-sweep-bar is-locked">
                <span class="csweep-lock-note">⚡ <strong>ล้างด่านด่วน${isHard ? ' (โหมดยาก)' : ''}:</strong> ผ่านด่านนี้${isHard ? 'ในโหมดยาก' : ''}ให้ครบ <strong>${isHard ? '🔥🔥🔥' : '⭐⭐⭐'} (3 ดาว)</strong> เพื่อปลดล็อก (สูงสุด ${sq.stageLimit} ครั้ง/ด่าน/วัน • ฟรีรวม ${sq.freeLimit} ครั้ง/วัน)</span>
              </div>
            `;
          }

          const t1Label = sq.willUseTicketNext ? '⚡ ล้าง ×1 (ใช้ตั๋ว 1)' : '⚡ ล้างด่าน ×1';
          const ticketsForTwo = Math.max(0, 2 - sq.freeRemaining);
          const t2Label = ticketsForTwo > 0 ? `⚡ ล้าง ×2 (ใช้ตั๋ว ${ticketsForTwo})` : '⚡ ล้างด่าน ×2';

          return `
            <div class="briefing-sweep-bar">
              ${feedbackHtml}
              <div class="csweep-bar-row">
                <div class="csweep-bar-info">
                  <span class="csweep-bar-title">⚡ ล้างด่านด่วน</span>
                  <span class="csweep-pill">ด่านนี้ <strong>${sq.stageRemaining}/${sq.stageLimit}</strong></span>
                  <span class="csweep-pill">ฟรีวันนี้ <strong>${sq.freeRemaining}/${sq.freeLimit}</strong></span>
                  <span class="csweep-pill is-ticket" title="ตั๋วล้างด่าน (ซื้อได้วันละ 2 ใบในร้านพรีเมียม 15💎)">${renderResourceIconHtml('campaign_sweep_ticket', '⚡', 'csweep-ticket-icon')} ตั๋ว <strong>×${sq.tickets}</strong></span>
                </div>
                <div class="csweep-bar-actions">
                  ${!sq.canSweep && sq.blockedReason ? `<span class="csweep-blocked-txt">${sq.blockedReason}</span>` : ''}
                  <button type="button" class="btn btn-xs csweep-btn" id="btn-sweep-stage-1" data-sweep-count="1" ${sq.canSweep ? '' : 'disabled'}>${t1Label}</button>
                  ${sq.maxSweepNow >= 2 ? `<button type="button" class="btn btn-xs csweep-btn is-multi" id="btn-sweep-stage-2" data-sweep-count="2">${t2Label}</button>` : ''}
                </div>
              </div>
            </div>
          `;
        })() : ''}

        <div class="modal-footer">
          <button class="btn btn-outline" id="btn-cancel-briefing">ยกเลิก</button>
          ${showElementsButton ? `
            <button class="btn btn-outline" id="btn-briefing-elements" title="ดูข้อมูลตารางธาตุและการแพ้ชนะ">
              ☯️ ตารางธาตุ
            </button>
          ` : ''}
          <button class="btn btn-primary btn-lg" id="btn-start-battle-confirmed">
            ${overrides?.launchButtonLabel || '⚔️ เริ่มการต่อสู้! (Start Battle)'}
          </button>
        </div>
      </div>
    </div>
  `;
}

export function openStageDetailModal(
  container: HTMLElement,
  stageId: string,
  onStartBattle: (stageId: string, difficulty?: CampaignDifficulty) => void,
  onNavigateToHeroes: () => void,
  onNavigateToElements?: () => void,
  initialDifficulty: CampaignDifficulty = activeCampaignDifficulty
) {
  const effectiveDiff: CampaignDifficulty =
    initialDifficulty === 'hard' && campaignManager.isHardStageUnlocked(stageId) ? 'hard' : 'normal';
  const stage = campaignManager.getStageForDifficulty(stageId, effectiveDiff);
  if (!stage) return;
  // โหลดภาพพื้นหลังสนามรบล่วงหน้าระหว่างผู้เล่นดูหน้าจัดทัพ เพื่อให้เข้าฉากต่อสู้ได้ทันทีโดยไม่กระพริบ
  void preloadArenaBackground(getArenaBackgroundUrl(stage.chapter));
  activeCampaignChapter = stage.chapter;
  openCustomStageBriefingModal(
    container,
    stage,
    () => onStartBattle(stageId, effectiveDiff),
    onNavigateToHeroes,
    onNavigateToElements,
    undefined,
    effectiveDiff,
    (nextDiff) => {
      activeCampaignDifficulty = nextDiff;
      openStageDetailModal(container, stageId, onStartBattle, onNavigateToHeroes, onNavigateToElements, nextDiff);
    }
  );
}

/**
 * เปิดหน้าต่างเตรียมความพร้อมและจัดทัพก่อนต่อสู้ (ใช้ร่วมกันได้ทั้งโหมดเนื้อเรื่อง และโหมดดันเจี้ยน)
 */
export function openCustomStageBriefingModal(
  container: HTMLElement,
  stage: StageDefinition,
  onStartBattle: () => void,
  onNavigateToHeroes: () => void,
  onNavigateToElements?: () => void,
  overrides?: StageBriefingOverrides,
  difficulty: CampaignDifficulty = 'normal',
  onSwitchDifficulty?: (nextDiff: CampaignDifficulty) => void
) {
  let root = container.querySelector('#stage-detail-modal-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'stage-detail-modal-root';
    container.appendChild(root);
  }

  const stageId = stage.id;

  // เก็บตำแหน่ง Scrollbar เดิมไว้เมื่ออัปเดตสถานะภายในโมดอลเดิม (เช่น คลิก หน้า/กลาง/หลัง หรือสลับคู่หู)
  const prevBackdrop = root.querySelector<HTMLElement>('#stage-modal-backdrop');
  const isSameStageRefresh = Boolean(prevBackdrop && prevBackdrop.getAttribute('data-stage-id') === stageId);
  const prevScrollEl = isSameStageRefresh ? prevBackdrop?.querySelector<HTMLElement>('.modal-body-scrollable') : null;
  const savedBodyScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;
  const savedBackdropScrollTop = isSameStageRefresh && prevBackdrop ? prevBackdrop.scrollTop : 0;

  const reopenSelf = () => {
    openCustomStageBriefingModal(
      container,
      stage,
      onStartBattle,
      onNavigateToHeroes,
      onNavigateToElements,
      overrides,
      difficulty,
      onSwitchDifficulty
    );
  };

  const save = saveManager.getData();
  const is4v4 = stage.battleMode === '4v4';
  const is3v3 = stage.battleMode === '3v3';
  const is2v2 = stage.battleMode === '2v2';
  const isGridMode = is2v2 || is3v3 || is4v4;
  const ownedIds = Object.keys(save.ownedHeroes || {});
  const mainHeroId = save.activeTeam1v1.mainHeroId;
  const backupHeroId = save.activeTeam1v1.backupHeroId;
  const thirdHeroId = ownedIds.find(id => id !== mainHeroId && id !== backupHeroId) || ownedIds[2] || '';
  const fourthHeroId =
    ownedIds.find(id => id !== mainHeroId && id !== backupHeroId && id !== thirdHeroId) || ownedIds[3] || '';
  const mainMeta = HERO_MAP.get(mainHeroId);
  const backupMeta = HERO_MAP.get(backupHeroId);
  const slot0 = is4v4
    ? (save.activeTeam4v4?.slot0 ?? { heroId: save.activeTeam3v3?.slot0?.heroId || mainHeroId, row: 'front' as GridRow, col: 0 })
    : is3v3
    ? (save.activeTeam3v3?.slot0 ?? { heroId: save.activeTeam2v2?.slot0?.heroId || mainHeroId, row: 'front' as GridRow, col: 1 })
    : (save.activeTeam2v2?.slot0 ?? { heroId: mainHeroId, row: 'front' as GridRow, col: 1 });
  const slot1 = is4v4
    ? (save.activeTeam4v4?.slot1 ?? { heroId: save.activeTeam3v3?.slot1?.heroId || backupHeroId, row: 'front' as GridRow, col: 2 })
    : is3v3
    ? (save.activeTeam3v3?.slot1 ?? { heroId: save.activeTeam2v2?.slot1?.heroId || backupHeroId, row: 'mid' as GridRow, col: 1 })
    : (save.activeTeam2v2?.slot1 ?? { heroId: backupHeroId, row: 'back' as GridRow, col: 1 });
  const slot2 = is4v4
    ? (save.activeTeam4v4?.slot2 ?? { heroId: save.activeTeam3v3?.slot2?.heroId || thirdHeroId, row: 'mid' as GridRow, col: 1 })
    : (save.activeTeam3v3?.slot2 ?? { heroId: thirdHeroId, row: 'back' as GridRow, col: 1 });
  const slot3 = save.activeTeam4v4?.slot3 ?? { heroId: fourthHeroId, row: 'back' as GridRow, col: 1 };

  const resolveFreeGridCol = (
    preferredCol: number,
    row: GridRow,
    others: Array<{ row: GridRow; col: number }>
  ): number => {
    const taken = new Set(others.filter(o => o.row === row).map(o => o.col));
    if (!taken.has(preferredCol)) return preferredCol;
    for (const c of [1, 0, 2]) {
      if (!taken.has(c)) return c;
    }
    return preferredCol;
  };

  root.innerHTML = renderStageBriefingModalHtml(stage, save, Boolean(onNavigateToElements), overrides, difficulty);

  if (isSameStageRefresh) {
    const nextBackdrop = root.querySelector<HTMLElement>('#stage-modal-backdrop');
    const nextScrollEl = root.querySelector<HTMLElement>('.modal-body-scrollable');
    if (nextBackdrop) {
      nextBackdrop.classList.add('is-refresh');
      if (savedBackdropScrollTop > 0) {
        nextBackdrop.scrollTop = savedBackdropScrollTop;
      }
    }
    if (nextScrollEl && savedBodyScrollTop > 0) {
      nextScrollEl.scrollTop = savedBodyScrollTop;
    }
    if ((savedBodyScrollTop > 0 || savedBackdropScrollTop > 0) && typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (nextScrollEl && savedBodyScrollTop > 0) {
          nextScrollEl.scrollTop = savedBodyScrollTop;
        }
        if (nextBackdrop && savedBackdropScrollTop > 0) {
          nextBackdrop.scrollTop = savedBackdropScrollTop;
        }
      });
    }
  }

  if (lastSweepResultBanner && lastSweepResultBanner.stageId !== stageId) {
    lastSweepResultBanner = null;
  }

  // Bind modal actions
  const closeModal = () => {
    lastSweepResultBanner = null;
    root.innerHTML = '';
    if (pendingCampaignRefreshAfterBriefing && !overrides) {
      pendingCampaignRefreshAfterBriefing = false;
      if (lastCampaignExtraCallbacks.onRefreshApp) {
        lastCampaignExtraCallbacks.onRefreshApp();
      } else {
        container.innerHTML = renderCampaignViewHtml();
        bindCampaignEvents(
          container,
          () => onStartBattle(),
          onNavigateToHeroes,
          onNavigateToElements,
          lastCampaignExtraCallbacks.onNavigateTab,
          lastCampaignExtraCallbacks.onRefreshApp
        );
      }
    }
  };

  root.querySelector('#btn-close-stage-modal')?.addEventListener('click', closeModal);
  root.querySelector('#btn-cancel-briefing')?.addEventListener('click', closeModal);
  root.querySelector('#stage-modal-backdrop')?.addEventListener('click', e => {
    if ((e.target as HTMLElement).id === 'stage-modal-backdrop') closeModal();
  });

  if (!overrides && onSwitchDifficulty) {
    root.querySelectorAll<HTMLButtonElement>('[data-briefing-diff]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextDiff = btn.dataset.briefingDiff as CampaignDifficulty | undefined;
        if (nextDiff && nextDiff !== difficulty) {
          audioManager.unlockAudioContext();
          audioManager.playSfx('sfx_ui_click');
          lastSweepResultBanner = null;
          onSwitchDifficulty(nextDiff);
        }
      });
    });
  }

  if (!overrides) {
    root.querySelectorAll<HTMLButtonElement>('[data-sweep-count]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cnt = Number(btn.dataset.sweepCount || 1);
        const res = campaignManager.sweepStage(stageId, cnt, new Date(), difficulty);
        if (!res.success) {
          showToast(res.message, 'error');
          return;
        }
        pendingCampaignRefreshAfterBriefing = true;
        audioManager.unlockAudioContext();
        audioManager.playSfx('sfx_victory_fanfare');
        showToast(res.message, 'success');

        const sqChips = res.sideQuestUpdates
          .map(
            u =>
              `<span class="res-sq-chip${u.justCompleted ? ' is-done' : ''}">${u.icon} ${u.droppedItemLabel ? `${u.droppedItemLabel} • ` : ''}${u.title} (${u.progress}/${u.target})${u.justCompleted ? ' ✨ พร้อมรับ!' : ''}</span>`
          )
          .join('');
        lastSweepResultBanner = {
          stageId,
          html: `<div><strong>${res.message}</strong></div>${sqChips ? `<div class="res-sq-list" style="margin-top:4px;">${sqChips}</div>` : ''}`,
        };

        const curInv = saveManager.getData().inventory;
        const hGold = document.getElementById('header-gold');
        if (hGold) hGold.textContent = curInv.gold.toLocaleString();
        const hFood = document.getElementById('header-food');
        if (hFood) hFood.textContent = curInv.food.toLocaleString();
        const hMoreFood = document.getElementById('header-more-food');
        if (hMoreFood) hMoreFood.textContent = curInv.food.toLocaleString();
        const heroFree = container.querySelector('#campaign-sweep-hero-free');
        if (heroFree) {
          const gq = campaignManager.getSweepQuotaInfo();
          heroFree.textContent = `${gq.freeRemaining}/${gq.freeLimit}`;
        }

        reopenSelf();
      });
    });
  }

  // 1. สลับตัวหลัก ⇋ ตัวสำรอง (หรือ คู่หู 1 ⇋ 2 ใน 2v2 / หมุนทีม 3v3 / 4v4)
  root.querySelector('#btn-swap-main-backup')?.addEventListener('click', () => {
    if (is4v4) {
      const next0 = { heroId: slot1.heroId, row: slot0.row, col: slot0.col };
      const next1 = { heroId: slot2.heroId, row: slot1.row, col: resolveFreeGridCol(slot1.col, slot1.row, [next0]) };
      const next2 = { heroId: slot3.heroId, row: slot2.row, col: resolveFreeGridCol(slot2.col, slot2.row, [next0, next1]) };
      const next3 = { heroId: slot0.heroId, row: slot3.row, col: resolveFreeGridCol(slot3.col, slot3.row, [next0, next1, next2]) };
      const res = saveManager.setActiveTeam4v4(next0, next1, next2, next3);
      if (res.success) {
        showToast('🔄 หมุนสลับลำดับสมาชิกทีม 4v4 สำเร็จ!', 'info');
      } else {
        showToast(res.error || 'ไม่สามารถหมุนสลับทีม 4v4 ได้', 'error');
      }
    } else if (is3v3) {
      const next0 = { heroId: slot1.heroId, row: slot0.row, col: slot0.col };
      const next1 = { heroId: slot2.heroId, row: slot1.row, col: resolveFreeGridCol(slot1.col, slot1.row, [next0]) };
      const next2 = { heroId: slot0.heroId, row: slot2.row, col: resolveFreeGridCol(slot2.col, slot2.row, [next0, next1]) };
      const res = saveManager.setActiveTeam3v3(next0, next1, next2);
      if (res.success) {
        showToast('🔄 หมุนสลับลำดับสมาชิกทีม 3v3 สำเร็จ!', 'info');
      } else {
        showToast(res.error || 'ไม่สามารถหมุนสลับทีม 3v3 ได้', 'error');
      }
    } else if (is2v2) {
      const next0 = { ...slot1, col: resolveFree2v2Col(slot1.col, slot1.row, slot0) };
      const next1 = { ...slot0, col: resolveFree2v2Col(slot0.col, slot0.row, next0) };
      const res = saveManager.setActiveTeam2v2(next0, next1);
      if (res.success) {
        const u1Name = HERO_MAP.get(next0.heroId)?.name || next0.heroId;
        const u2Name = HERO_MAP.get(next1.heroId)?.name || next1.heroId;
        showToast(`🔄 สลับคู่หูสำเร็จ: [${u1Name}] & [${u2Name}]`, 'info');
      } else {
        showToast(res.error || 'ไม่สามารถสลับคู่หูได้', 'error');
      }
    } else {
      saveManager.setActiveTeam1v1(backupHeroId, mainHeroId);
      showToast(`🔄 สลับตำแหน่งสำเร็จ: [${backupMeta?.name}] ขึ้นเป็นตัวหลัก!`, 'info');
    }
    reopenSelf();
  });

  // 1b. เปลี่ยนแถวยืน (หน้า / กลาง / หลัง) สำหรับโหมด 2v2 / 3v3 / 4v4
  root.querySelectorAll('.btn-2v2-set-row').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (!isGridMode) return;
      const el = btn as HTMLElement;
      const slot = el.dataset.slot as 'slot0' | 'slot1' | 'slot2' | 'slot3';
      const newRow = el.dataset.row as GridRow;
      if (!slot || !newRow) return;

      if (is4v4) {
        const target = slot === 'slot0' ? slot0 : slot === 'slot1' ? slot1 : slot === 'slot2' ? slot2 : slot3;
        const others = [slot0, slot1, slot2, slot3].filter(s => s !== target);
        const nextTarget = {
          ...target,
          row: newRow,
          col: resolveFreeGridCol(target.col, newRow, others),
        };
        const next0 = slot === 'slot0' ? nextTarget : slot0;
        const next1 = slot === 'slot1' ? nextTarget : slot1;
        const next2 = slot === 'slot2' ? nextTarget : slot2;
        const next3 = slot === 'slot3' ? nextTarget : slot3;
        const res = saveManager.setActiveTeam4v4(next0, next1, next2, next3);
        if (res.success) {
          const hName = HERO_MAP.get(nextTarget.heroId)?.name || nextTarget.heroId;
          showToast(`📍 ย้าย [${hName}] ไปยืน${ROW_LABELS_TH[newRow]}แล้ว`, 'info');
          reopenSelf();
        } else {
          showToast(res.error || 'ไม่สามารถเปลี่ยนแถวได้', 'error');
        }
        return;
      }

      if (is3v3) {
        const target = slot === 'slot0' ? slot0 : slot === 'slot1' ? slot1 : slot2;
        const others = [slot0, slot1, slot2].filter(s => s !== target);
        const nextTarget = {
          ...target,
          row: newRow,
          col: resolveFreeGridCol(target.col, newRow, others),
        };
        const next0 = slot === 'slot0' ? nextTarget : slot0;
        const next1 = slot === 'slot1' ? nextTarget : slot1;
        const next2 = slot === 'slot2' ? nextTarget : slot2;
        const res = saveManager.setActiveTeam3v3(next0, next1, next2);
        if (res.success) {
          const hName = HERO_MAP.get(nextTarget.heroId)?.name || nextTarget.heroId;
          showToast(`📍 ย้าย [${hName}] ไปยืน${ROW_LABELS_TH[newRow]}แล้ว`, 'info');
          reopenSelf();
        } else {
          showToast(res.error || 'ไม่สามารถเปลี่ยนแถวได้', 'error');
        }
        return;
      }

      const target = slot === 'slot0' ? slot0 : slot1;
      const partner = slot === 'slot0' ? slot1 : slot0;
      const nextTarget = {
        ...target,
        row: newRow,
        col: resolveFree2v2Col(target.col, newRow, partner),
      };
      const next0 = slot === 'slot0' ? nextTarget : slot0;
      const next1 = slot === 'slot1' ? nextTarget : slot1;
      const res = saveManager.setActiveTeam2v2(next0, next1);
      if (res.success) {
        const hName = HERO_MAP.get(nextTarget.heroId)?.name || nextTarget.heroId;
        showToast(`📍 ย้าย [${hName}] ไปยืน${ROW_LABELS_TH[newRow]}แล้ว`, 'info');
        reopenSelf();
      } else {
        showToast(res.error || 'ไม่สามารถเปลี่ยนแถวได้', 'error');
      }
    });
  });

  // 1.5 ปุ่มเลือกแผนการรบของทีม (Battle Stance) และสวิตช์สลับตัวอัตโนมัติ (1v1)
  root.querySelectorAll('.btn-set-battle-stance').forEach(btn => {
    btn.addEventListener('click', () => {
      const stance = (btn as HTMLElement).dataset.stance as BattleStance | undefined;
      if (!stance) return;
      saveManager.setBattleStance(stance);
      const cfg = BATTLE_STANCE_CONFIG[stance];
      root.querySelectorAll('.btn-set-battle-stance').forEach(b => {
        b.classList.toggle('active', (b as HTMLElement).dataset.stance === stance);
      });
      showToast(`${cfg.icon} ปรับแผนการรบเป็น [${cfg.label}] — ${cfg.shortDesc}`, 'info');
    });
  });

  root.querySelector<HTMLInputElement>('#chk-auto-smart-swap')?.addEventListener('change', (e) => {
    const enabled = (e.currentTarget as HTMLInputElement).checked;
    saveManager.setAutoSmartSwap1v1(enabled);
    showToast(
      enabled
        ? '🔄 เปิดระบบสลับตัวอัตโนมัติอัจฉริยะ (1v1) แล้ว'
        : '⏸️ ปิดระบบสลับตัวอัตโนมัติ (1v1) — ควบคุมการสลับตัวด้วยตนเอง',
      'info'
    );
  });

  // 1.6 พรีเซ็ตทีมโปรด (Team Presets — 5 ช่องต่อโหมด 2v2 / 3v3 / 4v4)
  const presetsRow = root.querySelector<HTMLElement>('.briefing-presets-row');
  const presetMode = presetsRow?.dataset.presetMode as TeamPresetMode | undefined;
  if (presetsRow && presetMode) {
    let renamingSlotIdx: number | null = null;
    const renameBox = presetsRow.querySelector<HTMLElement>('#bpr-rename-box');
    const renameInput = presetsRow.querySelector<HTMLInputElement>('#bpr-rename-input');

    presetsRow.querySelectorAll('.btn-team-preset-load').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number((btn as HTMLElement).dataset.presetIdx);
        const res = saveManager.applyTeamPreset(presetMode, idx);
        if (res.success && res.preset) {
          showToast(`⭐ โหลดพรีเซ็ตทีม [${res.preset.name}] แล้ว!`, 'success');
          reopenSelf();
        } else {
          showToast(res.error || 'ไม่สามารถโหลดพรีเซ็ตทีมได้', 'error');
        }
      });
    });

    presetsRow.querySelectorAll('.btn-team-preset-save').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number((btn as HTMLElement).dataset.presetIdx);
        const res = saveManager.saveTeamPreset(presetMode, idx);
        if (res.success && res.preset) {
          showToast(`💾 บันทึกทีม [${res.preset.name}] ลงช่อง ${idx} แล้ว!`, 'success');
          reopenSelf();
        } else {
          showToast(res.error || 'ไม่สามารถบันทึกพรีเซ็ตทีมได้', 'error');
        }
      });
    });

    presetsRow.querySelectorAll('.btn-team-preset-del').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number((btn as HTMLElement).dataset.presetIdx);
        if (saveManager.deleteTeamPreset(presetMode, idx)) {
          showToast(`🗑️ ลบพรีเซ็ตช่อง ${idx} แล้ว`, 'info');
          reopenSelf();
        }
      });
    });

    presetsRow.querySelectorAll('.btn-team-preset-rename').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number((btn as HTMLElement).dataset.presetIdx);
        const cur = saveManager.getTeamPreset(presetMode, idx);
        if (!cur || !renameBox || !renameInput) return;
        renamingSlotIdx = idx;
        renameInput.value = cur.name;
        renameBox.classList.remove('is-hidden');
        renameInput.focus();
        renameInput.select();
      });
    });

    const submitRename = () => {
      if (renamingSlotIdx === null || !renameInput) return;
      const res = saveManager.renameTeamPreset(presetMode, renamingSlotIdx, renameInput.value);
      if (res.success) {
        showToast(`✏️ เปลี่ยนชื่อทีมเป็น [${renameInput.value.trim()}] แล้ว`, 'success');
        reopenSelf();
      } else {
        showToast(res.error || 'กรุณากรอกชื่อทีม', 'error');
      }
    };
    presetsRow.querySelector('#bpr-rename-confirm')?.addEventListener('click', submitRename);
    renameInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submitRename();
      if (e.key === 'Escape') {
        renamingSlotIdx = null;
        renameBox?.classList.add('is-hidden');
      }
    });
    presetsRow.querySelector('#bpr-rename-cancel')?.addEventListener('click', () => {
      renamingSlotIdx = null;
      renameBox?.classList.add('is-hidden');
    });
  }

  // 2. เปิดหน้าต่างเลือกฮีโร่ด่วน (Quick Selector) & กระเป๋ายุทธภัณฑ์ทั้งทีม
  root.querySelector('#btn-open-quick-selector')?.addEventListener('click', () => {
    openQuickHeroSelectorModal(container, stage, 'any', reopenSelf);
  });
  root.querySelector('#btn-open-team-held-items')?.addEventListener('click', () => {
    openTeamHeldItemsManagerModal(reopenSelf);
  });
  root.querySelector('#btn-open-wand-manager')?.addEventListener('click', () => {
    openWandQuickModal(reopenSelf);
  });
  root.querySelectorAll<HTMLButtonElement>('.btn-brief-held-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const hid = btn.dataset.heroId;
      if (hid) openHeroHeldItemPickerModal(hid, reopenSelf);
    });
  });

  // 2.1 เปิดคู่มือ 7 เผ่า
  root.querySelectorAll('.btn-campaign-tribe-guide').forEach(btn => {
    btn.addEventListener('click', () => openTribeGuideModal(true));
  });

  // 3. คลิกปุ่มเปลี่ยนตัวฮีโร่
  root.querySelectorAll('.btn-quick-change-hero').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const slot = (btn as HTMLElement).dataset.slot as 'main' | 'backup' | 'slot0' | 'slot1' | 'slot2' | 'slot3';
      openQuickHeroSelectorModal(container, stage, slot || (isGridMode ? 'slot0' : 'main'), reopenSelf);
    });
  });

  // 4. คลิกที่ตัวการ์ดเพื่อเปลี่ยนตัว
  root.querySelectorAll('.clickable-hero-brief').forEach(card => {
    card.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).closest('.btn-quick-change-hero, .row-selector-controls')) return;
      const slot = (card as HTMLElement).dataset.slot as 'main' | 'backup' | 'slot0' | 'slot1' | 'slot2' | 'slot3';
      openQuickHeroSelectorModal(container, stage, slot || (isGridMode ? 'slot0' : 'main'), reopenSelf);
    });
  });

  // 5. ปุ่มไปหน้าคลังสัตว์เลี้ยง
  root.querySelector('#btn-goto-heroes')?.addEventListener('click', () => {
    closeModal();
    onNavigateToHeroes();
  });

  // 6. ปุ่มตารางธาตุ
  root.querySelector('#btn-briefing-elements')?.addEventListener('click', () => {
    closeModal();
    if (onNavigateToElements) onNavigateToElements();
  });

  // 7. ปุ่มเริ่มต่อสู้
  root.querySelector('#btn-start-battle-confirmed')?.addEventListener('click', () => {
    closeModal();
    onStartBattle();
  });
}

/**
 * Modal เลือกฮีโร่จัดทัพด่วนในหน้าเมนูก่อนเริ่มสู้ (Quick Team / Hero Selector)
 * ช่วยให้ผู้เล่นเปลี่ยนตัวหลัก/ตัวสำรองได้ในคลิกเดียว พร้อมแสดงข้อมูลการแพ้ชนะธาตุของด่านนั้น
 */
export interface QuickHeroEnemyTarget {
  index: number;
  heroId: string;
  name: string;
  element: string;
  elemMeta: ReturnType<typeof ELEMENT_MAP.get> | null | undefined;
  row: GridRow;
  roleTag: string;
  pillPrefix: string;
  tagClass: 'main' | 'backup' | 'third';
}

export interface QuickHeroEnemyMatchup {
  enemyIndex: number;
  enemyName: string;
  enemyRoleTag: string;
  pillPrefix: string;
  mult: number;
  matchupClass: 'adv' | 'dis' | 'neu';
  matchupText: string;
}

export interface QuickHeroOption {
  heroId: string;
  name: string;
  rarity: string;
  element: string;
  elemMeta: ReturnType<typeof ELEMENT_MAP.get> | null | undefined;
  role: string;
  level: number;
  stars: number;
  matchups: QuickHeroEnemyMatchup[];
  advCount: number;
  disCount: number;
  totalMult: number;
  cardStateClass: 'has-advantage' | 'has-disadvantage' | '';
  isMain: boolean;
  isBackup: boolean;
  isThird: boolean;
  isFourth: boolean;
  roleBlocked?: boolean;
  roleBlockReason?: string;
}

export interface QuickHeroSelectorData {
  is4v4: boolean;
  is3v3: boolean;
  is2v2: boolean;
  isGridMode: boolean;
  hasMultiEnemies: boolean;
  slot0Data: { heroId: string; row: GridRow; col: number };
  slot1Data: { heroId: string; row: GridRow; col: number };
  slot2Data: { heroId: string; row: GridRow; col: number };
  slot3Data: { heroId: string; row: GridRow; col: number };
  currentMainId: string;
  currentBackupId: string;
  currentThirdId: string;
  currentFourthId: string;
  slotAKey: 'slot0' | 'main';
  slotBKey: 'slot1' | 'backup';
  slotCKey: 'slot2';
  slotDKey: 'slot3';
  slotATag: string;
  slotBTag: string;
  slotCTag: string;
  slotDTag: string;
  isTargetPrimary: boolean;
  isTargetSecondary: boolean;
  isTargetThird: boolean;
  isTargetFourth: boolean;
  focusEnemyIndex: number | null;
  enemyTargets: QuickHeroEnemyTarget[];
  heroOptions: QuickHeroOption[];
}

export function buildQuickHeroSelectorData(
  stage: StageDefinition,
  targetSlot: 'main' | 'backup' | 'slot0' | 'slot1' | 'slot2' | 'slot3' | 'any',
  save = saveManager.getData()
): QuickHeroSelectorData {
  const is4v4 = stage.battleMode === '4v4';
  const is3v3 = stage.battleMode === '3v3';
  const is2v2 = stage.battleMode === '2v2';
  const isGridMode = is2v2 || is3v3 || is4v4;
  const ownedIdsAll = Object.keys(save.ownedHeroes || {});
  const slot0Data = is4v4
    ? (save.activeTeam4v4?.slot0 ?? { heroId: save.activeTeam3v3?.slot0?.heroId || save.activeTeam1v1.mainHeroId, row: 'front' as GridRow, col: 0 })
    : is3v3
    ? (save.activeTeam3v3?.slot0 ?? { heroId: save.activeTeam2v2?.slot0?.heroId || save.activeTeam1v1.mainHeroId, row: 'front' as GridRow, col: 1 })
    : (save.activeTeam2v2?.slot0 ?? { heroId: save.activeTeam1v1.mainHeroId, row: 'front' as GridRow, col: 1 });
  const slot1Data = is4v4
    ? (save.activeTeam4v4?.slot1 ?? { heroId: save.activeTeam3v3?.slot1?.heroId || save.activeTeam1v1.backupHeroId, row: 'front' as GridRow, col: 2 })
    : is3v3
    ? (save.activeTeam3v3?.slot1 ?? { heroId: save.activeTeam2v2?.slot1?.heroId || save.activeTeam1v1.backupHeroId, row: 'mid' as GridRow, col: 1 })
    : (save.activeTeam2v2?.slot1 ?? { heroId: save.activeTeam1v1.backupHeroId, row: 'back' as GridRow, col: 1 });
  const slot2Data = is4v4
    ? (save.activeTeam4v4?.slot2 ?? {
        heroId: save.activeTeam3v3?.slot2?.heroId || ownedIdsAll.find(id => id !== slot0Data.heroId && id !== slot1Data.heroId) || '',
        row: 'mid' as GridRow,
        col: 1,
      })
    : (save.activeTeam3v3?.slot2 ?? {
        heroId: ownedIdsAll.find(id => id !== slot0Data.heroId && id !== slot1Data.heroId) || '',
        row: 'back' as GridRow,
        col: 1,
      });
  const slot3Data = save.activeTeam4v4?.slot3 ?? {
    heroId: ownedIdsAll.find(id => id !== slot0Data.heroId && id !== slot1Data.heroId && id !== slot2Data.heroId) || '',
    row: 'back' as GridRow,
    col: 1,
  };

  const currentMainId = isGridMode ? slot0Data.heroId : save.activeTeam1v1.mainHeroId;
  const currentBackupId = isGridMode ? slot1Data.heroId : save.activeTeam1v1.backupHeroId;
  const currentThirdId = (is3v3 || is4v4) ? slot2Data.heroId : '';
  const currentFourthId = is4v4 ? slot3Data.heroId : '';
  const slotAKey = isGridMode ? 'slot0' : 'main';
  const slotBKey = isGridMode ? 'slot1' : 'backup';
  const slotCKey = 'slot2';
  const slotDKey = 'slot3';
  const slotATag = (is3v3 || is4v4) ? '⚔️ หน่วย 1' : is2v2 ? '⚔️ คู่หู 1' : '⚔️ ตัวหลัก';
  const slotBTag = (is3v3 || is4v4) ? '🛡️ หน่วย 2' : is2v2 ? '🛡️ คู่หู 2' : '🛡️ ตัวสำรอง';
  const slotCTag = '✨ หน่วย 3';
  const slotDTag = '🔥 หน่วย 4';
  const isTargetPrimary = targetSlot === 'main' || targetSlot === 'slot0';
  const isTargetSecondary = targetSlot === 'backup' || targetSlot === 'slot1';
  const isTargetThird = (is3v3 || is4v4) && targetSlot === 'slot2';
  const isTargetFourth = is4v4 && targetSlot === 'slot3';

  // สร้างรายการศัตรูทั้งหมดในด่าน (รองรับ 1v1, 2v2 และ 3v3)
  const validEnemies = (stage.enemies || []).filter(Boolean);
  const hasMultiEnemies = validEnemies.length > 1;
  const enemyTargets: QuickHeroEnemyTarget[] = validEnemies.map((enemy, idx) => {
    const meta = HERO_MAP.get(enemy.heroId) || ENEMY_MAP.get(enemy.heroId) || null;
    const elemMeta = meta ? ELEMENT_MAP.get(meta.element) : null;
    const defaultRow: GridRow = idx === 0 ? 'front' : idx === 1 && (is3v3 || is4v4) ? 'mid' : 'back';
    const row = ((enemy as { row?: GridRow }).row || defaultRow) as GridRow;
    const roleIcon = idx === 0 ? '⚔️' : idx === 1 ? '🛡️' : idx === 2 ? '✨' : '🔥';
    const roleTag = !hasMultiEnemies
      ? '⚔️ ตัวหลัก'
      : isGridMode
      ? `${roleIcon} ศัตรู ${idx + 1} (${ROW_SHORT_TH[row]})`
      : idx === 0
      ? '⚔️ ตัวหลัก'
      : idx === 1
      ? '🛡️ ตัวสำรอง'
      : `${roleIcon} ศัตรู ${idx + 1}`;
    const pillPrefix = isGridMode
      ? `ศัตรู ${idx + 1}:`
      : idx === 0
      ? 'ตัวหลัก:'
      : idx === 1
      ? 'ตัวสำรอง:'
      : `ศัตรู ${idx + 1}:`;
    const tagClass: 'main' | 'backup' | 'third' = idx === 0 ? 'main' : idx === 1 ? 'backup' : 'third';

    return {
      index: idx,
      heroId: enemy.heroId,
      name: meta?.name || enemy.heroId,
      element: meta?.element || 'fire',
      elemMeta,
      row,
      roleTag,
      pillPrefix,
      tagClass,
    };
  });

  const focusEnemyIndex: number | null =
    targetSlot === 'any' || enemyTargets.length === 0
      ? null
      : isTargetThird
      ? Math.min(2, enemyTargets.length - 1)
      : isTargetSecondary
      ? Math.min(1, enemyTargets.length - 1)
      : 0;

  const ownedHeroIds = Object.keys(save.ownedHeroes || {});
  const heroOptions: QuickHeroOption[] = ownedHeroIds.map(hId => {
    const meta = HERO_MAP.get(hId);
    const data = save.ownedHeroes[hId];
    const el = meta ? ELEMENT_MAP.get(meta.element) : null;

    const matchups: QuickHeroEnemyMatchup[] = enemyTargets.map(target => {
      const mult = meta ? getElementMultiplier(meta.element, target.element, 'A', 'actual') : 1.0;
      let matchupClass: 'adv' | 'dis' | 'neu' = 'neu';
      let matchupText = hasMultiEnemies ? '⚪ สมดุล' : '⚪ สมดุล (1.0x)';
      if (mult > 1) {
        matchupClass = 'adv';
        matchupText = hasMultiEnemies
          ? `🟢 ชนะ (+${Math.round((mult - 1) * 100)}%)`
          : `🟢 ชนะธาตุ (+${Math.round((mult - 1) * 100)}% ดาเมจ)`;
      } else if (mult < 1) {
        matchupClass = 'dis';
        matchupText = hasMultiEnemies
          ? `🔴 แพ้ (-${Math.round((1 - mult) * 100)}%)`
          : `🔴 แพ้ธาตุ (-${Math.round((1 - mult) * 100)}% ดาเมจ)`;
      }
      return {
        enemyIndex: target.index,
        enemyName: target.name,
        enemyRoleTag: target.roleTag,
        pillPrefix: target.pillPrefix,
        mult,
        matchupClass,
        matchupText,
      };
    });

    const advCount = matchups.filter(m => m.matchupClass === 'adv').length;
    const disCount = matchups.filter(m => m.matchupClass === 'dis').length;
    const totalMult = matchups.reduce((sum, m) => sum + m.mult, 0);

    // กำหนดสถานะสีขอบการ์ดตามสล็อตเป้าหมาย (รองรับทั้ง 1v1, 2v2, 3v3)
    let cardStateClass: 'has-advantage' | 'has-disadvantage' | '' = '';
    if (focusEnemyIndex !== null && matchups[focusEnemyIndex]) {
      const focused = matchups[focusEnemyIndex];
      cardStateClass =
        focused.matchupClass === 'adv'
          ? 'has-advantage'
          : focused.matchupClass === 'dis'
          ? 'has-disadvantage'
          : '';
    } else if (matchups.length > 0) {
      if (advCount > disCount) {
        cardStateClass = 'has-advantage';
      } else if (disCount > advCount) {
        cardStateClass = 'has-disadvantage';
      }
    }

    return {
      heroId: hId,
      name: meta?.name || hId,
      rarity: meta?.rarity || 'B',
      element: meta?.element || 'fire',
      elemMeta: el,
      role: meta?.role || 'Fighter',
      level: data?.level || 1,
      stars: data?.stars || 1,
      matchups,
      advCount,
      disCount,
      totalMult,
      cardStateClass,
      isMain: hId === currentMainId,
      isBackup: hId === currentBackupId,
      isThird: (is3v3 || is4v4) && hId === currentThirdId,
      isFourth: is4v4 && hId === currentFourthId,
      ...(() => {
        if (!is3v3 && !is4v4) return {};
        const teamIds = is4v4
          ? [currentMainId, currentBackupId, currentThirdId, currentFourthId]
          : [currentMainId, currentBackupId, currentThirdId];
        // ถ้าตัวนี้อยู่ในทีมอยู่แล้ว การสลับตำแหน่งจะไม่เพิ่มจำนวนสาย
        if (teamIds.includes(hId)) return {};
        // ตรวจสอบว่าถ้าวางลงช่องเป้าหมาย (หรือตรวจภาพรวมเมื่อ targetSlot='any') จะเกิน 2 ตัว/สายหรือไม่
        const otherSlots = isTargetPrimary
          ? teamIds.slice(1)
          : isTargetSecondary
          ? teamIds.filter((_, i) => i !== 1)
          : isTargetThird
          ? teamIds.filter((_, i) => i !== 2)
          : isTargetFourth
          ? teamIds.filter((_, i) => i !== 3)
          : teamIds;
        const candidateCheck = validateTeamRoleLimit([...otherSlots, hId]);
        if (!candidateCheck.valid) {
          return { roleBlocked: true, roleBlockReason: candidateCheck.error };
        }
        return {};
      })(),
    };
  });

  // เรียงลำดับ: ฮีโร่ที่ชนะธาตุขึ้นก่อน (จัดตามสล็อตเป้าหมายหรือคะแนนรวมทุกตัว) ตามด้วยฮีโร่ในทีมปัจจุบัน แล้วตามด้วยเลเวล
  heroOptions.sort((a, b) => {
    if (focusEnemyIndex !== null && a.matchups[focusEnemyIndex] && b.matchups[focusEnemyIndex]) {
      const diffFocused = b.matchups[focusEnemyIndex].mult - a.matchups[focusEnemyIndex].mult;
      if (Math.abs(diffFocused) > 1e-6) return diffFocused;
      const diffTotal = b.totalMult - a.totalMult;
      if (Math.abs(diffTotal) > 1e-6) return diffTotal;
    } else if (enemyTargets.length > 0) {
      const diffTotal = b.totalMult - a.totalMult;
      if (Math.abs(diffTotal) > 1e-6) return diffTotal;
      const diffLead = (b.matchups[0]?.mult ?? 1) - (a.matchups[0]?.mult ?? 1);
      if (Math.abs(diffLead) > 1e-6) return diffLead;
    }
    const aInTeam = a.isMain || a.isBackup || a.isThird || a.isFourth ? 1 : 0;
    const bInTeam = b.isMain || b.isBackup || b.isThird || b.isFourth ? 1 : 0;
    if (aInTeam !== bInTeam) return bInTeam - aInTeam;
    return b.level - a.level;
  });

  return {
    is4v4,
    is3v3,
    is2v2,
    isGridMode,
    hasMultiEnemies,
    slot0Data,
    slot1Data,
    slot2Data,
    slot3Data,
    currentMainId,
    currentBackupId,
    currentThirdId,
    currentFourthId,
    slotAKey,
    slotBKey,
    slotCKey,
    slotDKey,
    slotATag,
    slotBTag,
    slotCTag,
    slotDTag,
    isTargetPrimary,
    isTargetSecondary,
    isTargetThird,
    isTargetFourth,
    focusEnemyIndex,
    enemyTargets,
    heroOptions,
  };
}

function openQuickHeroSelectorModal(
  container: HTMLElement,
  stage: StageDefinition,
  targetSlot: 'main' | 'backup' | 'slot0' | 'slot1' | 'slot2' | 'slot3' | 'any',
  onReopenBriefing: () => void
) {
  const root = container.querySelector('#quick-team-selector-root') || document.body;
  const save = saveManager.getData();

  const {
    is4v4,
    is3v3,
    is2v2,
    isGridMode,
    hasMultiEnemies,
    slot0Data,
    slot1Data,
    slot2Data,
    slot3Data,
    currentMainId,
    currentBackupId,
    currentThirdId,
    currentFourthId,
    slotAKey,
    slotBKey,
    slotCKey,
    slotDKey,
    slotATag,
    slotBTag,
    slotCTag,
    slotDTag,
    isTargetPrimary,
    isTargetSecondary,
    isTargetThird,
    isTargetFourth,
    enemyTargets,
    heroOptions,
  } = buildQuickHeroSelectorData(stage, targetSlot, save);

  const firstEnemyTarget = enemyTargets[0];
  const currentTeamIdsForRoleBar = is4v4
    ? [currentMainId, currentBackupId, currentThirdId, currentFourthId]
    : is3v3
    ? [currentMainId, currentBackupId, currentThirdId]
    : [];
  const roleCountMap = validateTeamRoleLimit(currentTeamIdsForRoleBar).counts;
  const roleLimitSummaryHtml = (is3v3 || is4v4)
    ? `<div class="quick-role-limit-bar">🛡️ <strong>จำกัดสูงสุด ${MAX_SAME_ROLE_PER_TEAM} ตัว/สาย:</strong> ${
        Object.entries(roleCountMap)
          .map(([r, c]) => `<span class="qrl-pill ${c >= MAX_SAME_ROLE_PER_TEAM ? 'is-full' : ''}">${HERO_ROLE_LABELS_TH[r] || r} ${c}/${MAX_SAME_ROLE_PER_TEAM}</span>`)
          .join(' ')
      }</div>`
    : '';

  const slotTitle = isTargetPrimary
    ? (is3v3 || is4v4) ? 'เลือกหน่วย 1 (Unit 1)' : is2v2 ? 'เลือกคู่หู 1 (Unit 1)' : 'เลือกตัวหลัก (Main)'
    : isTargetSecondary
    ? (is3v3 || is4v4) ? 'เลือกหน่วย 2 (Unit 2)' : is2v2 ? 'เลือกคู่หู 2 (Unit 2)' : 'เลือกตัวสำรอง (Backup)'
    : isTargetThird
    ? 'เลือกหน่วย 3 (Unit 3)'
    : isTargetFourth
    ? 'เลือกหน่วย 4 (Unit 4)'
    : is4v4 ? 'จัดทัพ 4v4 GRAND SQUAD (กระดาน 3×3)' : is3v3 ? 'จัดทัพ 3v3 SQUAD (กระดาน 3×3)' : is2v2 ? 'จัดทัพ 2v2 (กระดาน 3×3)' : 'จัดทัพฮีโร่';

  const modalEl = document.createElement('div');
  modalEl.className = 'quick-hero-selector-overlay';
  modalEl.id = 'quick-hero-selector-backdrop';
  modalEl.innerHTML = `
    <div class="quick-hero-selector-modal">
      <div class="quick-selector-header">
        <div class="quick-selector-header-info">
          <h3 class="quick-selector-title">👥 จัดทัพด่วน: ${slotTitle}</h3>
          ${roleLimitSummaryHtml}
          <div class="quick-selector-subtitle">
            ${hasMultiEnemies ? `
              <div class="quick-selector-enemies-bar">
                <span class="quick-enemy-lead">เผชิญหน้า:</span>
                ${enemyTargets.map(et => `
                  <span class="quick-enemy-tag ${et.tagClass}" title="${et.roleTag}">
                    <span class="qe-slot">${et.roleTag}:</span>
                    <strong class="qe-name">${et.name}</strong>
                    <span class="qe-elem">${et.elemMeta?.icon || ''} ${et.elemMeta?.name || ''}</span>
                  </span>
                `).join('')}
              </div>
            ` : `
              <div class="quick-selector-enemies-bar">
                <span class="quick-enemy-lead">เผชิญหน้า:</span>
                <span class="quick-enemy-tag main">
                  <strong class="qe-name">${firstEnemyTarget?.name || ''}</strong>
                  <span class="qe-elem">${firstEnemyTarget?.elemMeta?.icon || ''} ธาตุ${firstEnemyTarget?.elemMeta?.name || ''}</span>
                </span>
                <span class="quick-enemy-tip">ชนะธาตุรับดาเมจ +30%</span>
              </div>
            `}
          </div>
        </div>
        <button class="modal-close-btn" id="btn-close-quick-selector" aria-label="ปิดหน้าต่าง">✕</button>
      </div>

      <div class="quick-hero-list-scroll">
        ${heroOptions.map(opt => {
          const sp = getPetSpriteSet(opt.heroId);
          const avatarInner = sp?.idle
            ? `<img src="${sp.idle}" class="quick-hero-sprite-img" alt="${opt.name}" loading="lazy" />`
            : `<span class="quick-hero-avatar-fallback">${opt.elemMeta?.icon || '🐾'}</span>`;
          return `
          <div class="quick-hero-card ${opt.cardStateClass} ${opt.isMain || opt.isBackup || opt.isThird ? 'is-in-squad' : ''}">
            <div class="quick-hero-card-left">
              <div class="quick-hero-avatar-wrap" style="border-color:${opt.elemMeta?.color || '#d5bfa4'};">
                <span class="quick-hero-rarity rarity-${opt.rarity}">${opt.rarity}</span>
                ${avatarInner}
                <span class="quick-hero-elem-dot" style="background-color:${opt.elemMeta?.color || '#b45309'};" title="ธาตุ${opt.elemMeta?.name || ''}">${opt.elemMeta?.icon || '✨'}</span>
              </div>
              <div class="quick-hero-info">
                <div class="quick-hero-name-row">
                  <span class="quick-hero-name">${opt.name}</span>
                  <span class="quick-hero-lvl">Lv.${opt.level}</span>
                  <span class="quick-hero-stars">${'★'.repeat(opt.stars)}</span>
                  ${opt.isMain ? `<span class="quick-hero-active-tag is-main">${slotATag}</span>` : ''}
                  ${opt.isBackup ? `<span class="quick-hero-active-tag is-backup">${slotBTag}</span>` : ''}
                  ${opt.isThird ? `<span class="quick-hero-active-tag is-third">${slotCTag}</span>` : ''}
                </div>
                <div class="quick-hero-meta-row">
                  <span class="qh-elem-chip" style="--elem-color:${opt.elemMeta?.color || '#8d6e63'};">${opt.elemMeta?.icon || ''} ธาตุ${opt.elemMeta?.name || ''}</span>
                  <span class="qh-role-chip">สาย ${opt.role}${isGridMode && ROLE_AFFINITY_META[opt.role] ? ` • แนะนำแถว${ROLE_AFFINITY_META[opt.role].preferredLabel}` : ''}</span>
                </div>
                <div class="quick-hero-matchup-row">
                  ${hasMultiEnemies ? opt.matchups.map(m => `
                    <span class="hero-matchup-pill ${m.matchupClass}" title="เปรียบเทียบกับ${m.enemyRoleTag}: ${m.enemyName}">
                      <span class="matchup-slot-label">${m.pillPrefix}</span> ${m.matchupText}
                    </span>
                  `).join('') : `
                    <span class="hero-matchup-pill ${opt.matchups[0]?.matchupClass || 'neu'}">${opt.matchups[0]?.matchupText || '⚪ สมดุล (1.0x)'}</span>
                  `}
                </div>
              </div>
            </div>

            <div class="quick-hero-card-right">
              ${opt.roleBlocked && (isTargetPrimary || isTargetSecondary || isTargetThird || isTargetFourth) ? `
                <button class="btn btn-xs btn-outline-disabled" disabled title="${opt.roleBlockReason || 'เต็มโควตาสายการต่อสู้ (2/2)'}">
                  🔒 เต็มสาย (2/2)
                </button>
              ` : isTargetPrimary ? `
                <button class="btn btn-xs ${opt.isMain ? 'btn-outline-disabled' : 'btn-success'} btn-apply-hero" data-hero-id="${opt.heroId}" data-target-slot="${slotAKey}" ${opt.isMain ? 'disabled' : ''}>
                  ${opt.isMain ? `✓ ${slotATag}` : `${(is3v3 || is4v4) ? '⚔️ เลือกหน่วย 1' : is2v2 ? '⚔️ เลือกคู่หู 1' : '⚔️ เลือกตัวหลัก'}`}
                </button>
              ` : isTargetSecondary ? `
                <button class="btn btn-xs ${opt.isBackup ? 'btn-outline-disabled' : 'btn-primary'} btn-apply-hero" data-hero-id="${opt.heroId}" data-target-slot="${slotBKey}" ${opt.isBackup ? 'disabled' : ''}>
                  ${opt.isBackup ? `✓ ${slotBTag}` : `${(is3v3 || is4v4) ? '🛡️ เลือกหน่วย 2' : is2v2 ? '🛡️ เลือกคู่หู 2' : '🛡️ เลือกตัวสำรอง'}`}
                </button>
              ` : isTargetThird ? `
                <button class="btn btn-xs ${opt.isThird ? 'btn-outline-disabled' : 'btn-gold'} btn-apply-hero" data-hero-id="${opt.heroId}" data-target-slot="${slotCKey}" ${opt.isThird ? 'disabled' : ''}>
                  ${opt.isThird ? `✓ ${slotCTag}` : '✨ เลือกหน่วย 3'}
                </button>
              ` : isTargetFourth ? `
                <button class="btn btn-xs ${opt.isFourth ? 'btn-outline-disabled' : 'btn-gold'} btn-apply-hero" data-hero-id="${opt.heroId}" data-target-slot="${slotDKey}" ${opt.isFourth ? 'disabled' : ''}>
                  ${opt.isFourth ? `✓ ${slotDTag}` : '🔥 เลือกหน่วย 4'}
                </button>
              ` : `
                <button class="btn btn-xs ${opt.isMain ? 'btn-outline-disabled' : 'btn-success'} btn-apply-hero" data-hero-id="${opt.heroId}" data-target-slot="${slotAKey}" ${opt.isMain ? 'disabled' : ''} title="ตั้งเป็น${slotATag}">
                  ${opt.isMain ? `✓ ${slotATag}` : slotATag}
                </button>
                <button class="btn btn-xs ${opt.isBackup ? 'btn-outline-disabled' : 'btn-primary'} btn-apply-hero" data-hero-id="${opt.heroId}" data-target-slot="${slotBKey}" ${opt.isBackup ? 'disabled' : ''} title="ตั้งเป็น${slotBTag}">
                  ${opt.isBackup ? `✓ ${slotBTag}` : slotBTag}
                </button>
                ${(is3v3 || is4v4) ? `
                  <button class="btn btn-xs ${opt.isThird ? 'btn-outline-disabled' : 'btn-gold'} btn-apply-hero" data-hero-id="${opt.heroId}" data-target-slot="${slotCKey}" ${opt.isThird ? 'disabled' : ''} title="ตั้งเป็น${slotCTag}">
                    ${opt.isThird ? `✓ ${slotCTag}` : slotCTag}
                  </button>
                ` : ''}
                ${is4v4 ? `
                  <button class="btn btn-xs ${opt.isFourth ? 'btn-outline-disabled' : 'btn-gold'} btn-apply-hero" data-hero-id="${opt.heroId}" data-target-slot="${slotDKey}" ${opt.isFourth ? 'disabled' : ''} title="ตั้งเป็น${slotDTag}">
                    ${opt.isFourth ? `✓ ${slotDTag}` : slotDTag}
                  </button>
                ` : ''}
              `}
            </div>
          </div>
          `;
        }).join('')}
      </div>

      <div class="quick-selector-footer">
        <button class="btn btn-sm btn-outline" id="btn-cancel-quick-selector">ปิดหน้าต่าง</button>
      </div>
    </div>
  `;

  root.appendChild(modalEl);

  const closeQuickSelector = () => {
    modalEl.remove();
  };

  modalEl.querySelector('#btn-close-quick-selector')?.addEventListener('click', closeQuickSelector);
  modalEl.querySelector('#btn-cancel-quick-selector')?.addEventListener('click', closeQuickSelector);
  modalEl.addEventListener('click', e => {
    if ((e.target as HTMLElement).id === 'quick-hero-selector-backdrop') closeQuickSelector();
  });

  modalEl.querySelectorAll('.btn-apply-hero').forEach(btn => {
    btn.addEventListener('click', () => {
      const heroId = (btn as HTMLElement).dataset.heroId;
      const slot = (btn as HTMLElement).dataset.targetSlot as 'main' | 'backup' | 'slot0' | 'slot1' | 'slot2' | 'slot3';
      if (!heroId) return;

      if (is4v4) {
        let new0 = currentMainId;
        let new1 = currentBackupId;
        let new2 = currentThirdId;
        let new3 = currentFourthId;

        if (slot === 'slot0') {
          if (heroId === currentBackupId) new1 = currentMainId;
          else if (heroId === currentThirdId) new2 = currentMainId;
          else if (heroId === currentFourthId) new3 = currentMainId;
          new0 = heroId;
        } else if (slot === 'slot1') {
          if (heroId === currentMainId) new0 = currentBackupId;
          else if (heroId === currentThirdId) new2 = currentBackupId;
          else if (heroId === currentFourthId) new3 = currentBackupId;
          new1 = heroId;
        } else if (slot === 'slot2') {
          if (heroId === currentMainId) new0 = currentThirdId;
          else if (heroId === currentBackupId) new1 = currentThirdId;
          else if (heroId === currentFourthId) new3 = currentThirdId;
          new2 = heroId;
        } else {
          if (heroId === currentMainId) new0 = currentFourthId;
          else if (heroId === currentBackupId) new1 = currentFourthId;
          else if (heroId === currentThirdId) new2 = currentFourthId;
          new3 = heroId;
        }

        const resolveFreeCol4 = (preferred: number, row: GridRow, others: Array<{ row: GridRow; col: number }>) => {
          const taken = new Set(others.filter(o => o.row === row).map(o => o.col));
          if (!taken.has(preferred)) return preferred;
          for (const c of [1, 0, 2]) {
            if (!taken.has(c)) return c;
          }
          return preferred;
        };

        const next0 = { heroId: new0, row: slot0Data.row, col: slot0Data.col };
        const next1 = { heroId: new1, row: slot1Data.row, col: resolveFreeCol4(slot1Data.col, slot1Data.row, [next0]) };
        const next2 = { heroId: new2, row: slot2Data.row, col: resolveFreeCol4(slot2Data.col, slot2Data.row, [next0, next1]) };
        const next3 = { heroId: new3, row: slot3Data.row, col: resolveFreeCol4(slot3Data.col, slot3Data.row, [next0, next1, next2]) };

        const res = saveManager.setActiveTeam4v4(next0, next1, next2, next3);
        if (res.success) {
          const n0 = HERO_MAP.get(new0)?.name || new0;
          const n1 = HERO_MAP.get(new1)?.name || new1;
          const n2 = HERO_MAP.get(new2)?.name || new2;
          const n3 = HERO_MAP.get(new3)?.name || new3;
          showToast(`⚔️ จัดทัพ 4v4 สำเร็จ! [${n0}] • [${n1}] • [${n2}] • [${n3}]`, 'success');
          closeQuickSelector();
          onReopenBriefing();
        } else {
          showToast(res.error || 'ไม่สามารถจัดทัพ 4v4 ได้', 'error');
        }
        return;
      }

      if (is3v3) {
        let new0 = currentMainId;
        let new1 = currentBackupId;
        let new2 = currentThirdId;

        if (slot === 'slot0') {
          if (heroId === currentBackupId) new1 = currentMainId;
          else if (heroId === currentThirdId) new2 = currentMainId;
          new0 = heroId;
        } else if (slot === 'slot1') {
          if (heroId === currentMainId) new0 = currentBackupId;
          else if (heroId === currentThirdId) new2 = currentBackupId;
          new1 = heroId;
        } else {
          if (heroId === currentMainId) new0 = currentThirdId;
          else if (heroId === currentBackupId) new1 = currentThirdId;
          new2 = heroId;
        }

        const resolveFreeCol3 = (preferred: number, row: GridRow, others: Array<{ row: GridRow; col: number }>) => {
          const taken = new Set(others.filter(o => o.row === row).map(o => o.col));
          if (!taken.has(preferred)) return preferred;
          for (const c of [1, 0, 2]) {
            if (!taken.has(c)) return c;
          }
          return preferred;
        };

        const next0 = { heroId: new0, row: slot0Data.row, col: slot0Data.col };
        const next1 = { heroId: new1, row: slot1Data.row, col: resolveFreeCol3(slot1Data.col, slot1Data.row, [next0]) };
        const next2 = { heroId: new2, row: slot2Data.row, col: resolveFreeCol3(slot2Data.col, slot2Data.row, [next0, next1]) };

        const res = saveManager.setActiveTeam3v3(next0, next1, next2);
        if (res.success) {
          const n0 = HERO_MAP.get(new0)?.name || new0;
          const n1 = HERO_MAP.get(new1)?.name || new1;
          const n2 = HERO_MAP.get(new2)?.name || new2;
          showToast(`⚔️ จัดทัพ 3v3 สำเร็จ! [${n0}] • [${n1}] • [${n2}]`, 'success');
          closeQuickSelector();
          onReopenBriefing();
        } else {
          showToast(res.error || 'ไม่สามารถจัดทัพ 3v3 ได้', 'error');
        }
        return;
      }

      const assignPrimary = slot === 'main' || slot === 'slot0';
      let newMain = currentMainId;
      let newBackup = currentBackupId;

      if (assignPrimary) {
        if (heroId === currentBackupId) {
          newMain = heroId;
          newBackup = currentMainId;
        } else {
          newMain = heroId;
        }
      } else {
        if (heroId === currentMainId) {
          newBackup = heroId;
          newMain = currentBackupId;
        } else {
          newBackup = heroId;
        }
      }

      if (is2v2) {
        const next0 = {
          heroId: newMain,
          row: slot0Data.row,
          col: resolveFree2v2Col(slot0Data.col, slot0Data.row, slot1Data),
        };
        const next1 = {
          heroId: newBackup,
          row: slot1Data.row,
          col: resolveFree2v2Col(slot1Data.col, slot1Data.row, next0),
        };
        const res = saveManager.setActiveTeam2v2(next0, next1);
        if (res.success) {
          const mName = HERO_MAP.get(newMain)?.name || newMain;
          const bName = HERO_MAP.get(newBackup)?.name || newBackup;
          showToast(`⚔️ จัดทัพ 2v2 สำเร็จ! คู่หู 1: [${mName}], คู่หู 2: [${bName}]`, 'success');
          closeQuickSelector();
          onReopenBriefing();
        } else {
          showToast(res.error || 'ไม่สามารถจัดทัพ 2v2 ได้', 'error');
        }
      } else {
        const res = saveManager.setActiveTeam1v1(newMain, newBackup);
        if (res.success) {
          const mName = HERO_MAP.get(newMain)?.name || newMain;
          const bName = HERO_MAP.get(newBackup)?.name || newBackup;
          showToast(`⚔️ จัดทัพสำเร็จ! ตัวหลัก: [${mName}], ตัวสำรอง: [${bName}]`, 'success');
          closeQuickSelector();
          onReopenBriefing();
        } else {
          showToast(res.error || 'ไม่สามารถจัดทัพได้', 'error');
        }
      }
    });
  });
}

export const STAGE_RESULT_AUTO_RETRY_SECONDS = 5;

export interface StageResultModalOptions {
  countdownSeconds?: number;
  tickMs?: number;
  enableAutoRetry?: boolean;
  onWatchChapterCutscene?: (chapter: number, stageId: string, nextStageId: string | null) => void;
}

let activeResultModalCleanup: (() => void) | null = null;

/**
 * ปิด Modal สรุปผลด่านที่เปิดค้างอยู่พร้อมหยุด Timer นับถอยหลังทันที
 */
export function closeStageResultModal(): void {
  if (activeResultModalCleanup) {
    activeResultModalCleanup();
    activeResultModalCleanup = null;
  }
}

/**
 * แสดง Modal สรุปผลการต่อสู้หลังจบด่าน (Victory / Defeat)
 * มีระบบ Idle Countdown 5 วินาทีเพื่อสู้ใหม่อัตโนมัติหากผู้เล่นไม่ได้กดปุ่มดำเนินการใดๆ
 */
export function showStageResultModal(
  container: HTMLElement,
  stageId: string,
  result: CampaignBattleResult,
  onNextStage: ((nextStageId: string) => void) | null,
  onReturnToStages: () => void,
  onRetryStage: (stageId: string) => void,
  options?: StageResultModalOptions
) {
  closeStageResultModal();

  const _root = container.querySelector('#stage-result-modal-root') || document.body;
  void _root;
  const stage = campaignManager.getStage(stageId);
  if (!stage) return;
  activeCampaignChapter = stage.chapter;

  const isWin = result.isVictory;
  const isHard = result.difficulty === 'hard';
  const stars = result.stars;
  const is4v4 = stage.battleMode === '4v4';
  const is3v3 = stage.battleMode === '3v3';
  const is2v2 = stage.battleMode === '2v2';
  const isGridMode = is2v2 || is3v3 || is4v4;
  const roundUnit = isGridMode ? 'รอบ' : 'เทิร์น';
  const turnLimit = is4v4 ? 14 : is3v3 ? 12 : is2v2 ? 10 : 15;
  const underTurns = result.starConditions ? result.starConditions.underTurns : result.rounds <= turnLimit;
  const noKnockout = result.starConditions ? result.starConditions.noKnockout : stars === 3;
  const chapterStages = campaignManager.getStagesByChapter(stage.chapter);
  const lastStageInChapter = chapterStages[chapterStages.length - 1];
  const isChapterFinalStage = Boolean(
    stage.stageNumber === 10 ||
      stage.isBossStage ||
      (lastStageInChapter && lastStageInChapter.id === stage.id)
  );
  const showChapterCutsceneBtn = !isHard && isWin && isChapterFinalStage && Boolean(result.isFirstClear);
  const canAdvanceNextStage = Boolean(
    isWin &&
      stage.nextStageId &&
      (!isHard || campaignManager.isHardStageUnlocked(stage.nextStageId))
  );
  const showAutoRetryControls = !showChapterCutsceneBtn && options?.enableAutoRetry !== false;
  let autoRetryEnabled = showAutoRetryControls
    ? (options?.enableAutoRetry === true ? true : saveManager.isAutoRetryStageResultEnabled())
    : false;
  const totalSeconds = Math.max(1, Math.round(options?.countdownSeconds ?? STAGE_RESULT_AUTO_RETRY_SECONDS));
  const tickMs = Math.max(1, options?.tickMs ?? 1000);
  let remainingSeconds = autoRetryEnabled ? totalSeconds : 0;
  let isPaused = false;
  let closed = false;
  let countdownTimer: ReturnType<typeof setInterval> | null = null;

  const starsHtml = [1, 2, 3].map(num => `
    <span class="res-star ${num <= stars ? 'active' : ''}">⭐</span>
  `).join('');

  const modalEl = document.createElement('div');
  modalEl.className = `modal-backdrop stage-result-backdrop${showChapterCutsceneBtn ? ' is-cutscene-mandatory' : ''}`;
  modalEl.innerHTML = `
    <div class="stage-result-modal ${isWin ? 'victory' : 'defeat'}${showChapterCutsceneBtn ? ' is-cutscene-mandatory' : ''}">
      <div class="result-header">
        <div class="res-trophy">${isWin ? '🏆' : '💀'}</div>
        <h2 class="res-title">${isWin ? (isHard ? '🔥 พิชิตโหมดยากสำเร็จ!' : 'ชัยชนะเหนือมลทิน!') : 'พ่ายแพ้ในการรบ'}</h2>
        <div class="res-stage-name">ด่าน ${stage.chapter}-${stage.stageNumber}${isHard ? ' [🔥 HARD]' : ''}: ${stage.name} (${result.rounds} ${roundUnit})</div>
      </div>

      ${isWin ? `
        <div class="res-stars-row">
          ${starsHtml}
        </div>
        <div class="res-stars-checklist">
          <div class="check-item checked">✓ ชนะการต่อสู้ (+1 ⭐)</div>
          <div class="check-item ${underTurns ? 'checked' : 'failed'}">
            ${underTurns ? '✓' : '✕'} เอาชนะได้ภายใน ${turnLimit} ${roundUnit} (+1 ⭐)
          </div>
          <div class="check-item ${noKnockout ? 'checked' : 'failed'}">
            ${noKnockout ? '✓' : '✕'} สมาชิกในทีมรอดชีวิตครบ 100% (+1 ⭐)
          </div>
        </div>

        <div class="res-rewards-box">
          <h4 style="color:#b45309; margin-bottom:8px;">🎁 รางวัลที่ได้รับเข้าคลัง:</h4>
          <div class="res-chips-list">
            ${renderRewardChipsHtml(result.rewardsGained, true)}
          </div>
        </div>

        ${result.sideQuestUpdates && result.sideQuestUpdates.length > 0 ? `
          <div class="res-sidequest-updates">
            <div class="res-sq-title">📜 ความคืบหน้าเควสย่อยประจำบท:</div>
            <div class="res-sq-list">
              ${result.sideQuestUpdates.map((u) => `
                <span class="res-sq-chip${u.justCompleted ? ' is-done' : ''}">
                  ${u.icon} ${u.droppedItemLabel ? `${u.droppedItemLabel} • ` : ''}${u.title} (${u.progress}/${u.target})${u.justCompleted ? ' ✨ พร้อมรับ!' : ''}
                </span>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${result.isFirstClear ? `
          <div class="res-dialogue-victory">
            "${stage.storyDialogue.victory}"
          </div>
        ` : ''}
      ` : `
        <div class="res-defeat-hint">
          <strong>💡 เคล็ดลับการวางแผน:</strong><br/>
          ${stage.tutorialGuide?.[0] || 'ศึกษาธาตุที่แพ้ทางและจัดชุดสกิลให้เหมาะสม'}<br/>
          ลองอัปเลเวลฮีโร่ในหน้าสัตว์เลี้ยง หรือปรับเปลี่ยนสกิลข้ามสายเพื่อแก้ทางธาตุศัตรู!
        </div>
      `}

      <div class="result-actions${showChapterCutsceneBtn ? ' result-actions-single' : ''}">
        ${showChapterCutsceneBtn ? `
          <button class="btn btn-gold btn-res-cutscene-only" id="btn-res-cutscene" data-chapter="${stage.chapter}">🎬 ดูเนื้อเรื่องคัทซีน (จบบทที่ ${stage.chapter})</button>
        ` : `
          <button class="btn btn-outline" id="btn-res-return">🗺️ กลับหน้าด่าน</button>
          <button class="btn btn-outline btn-res-retry-idle" id="btn-res-retry">
            <span class="retry-btn-text">🔄 สู้ใหม่อีกครั้ง</span>
            ${showAutoRetryControls ? `<span class="res-retry-countdown-pill${autoRetryEnabled ? '' : ' is-hidden'}" id="res-retry-countdown"${autoRetryEnabled ? '' : ' style="display:none"'}>${remainingSeconds}</span>` : ''}
          </button>
          ${canAdvanceNextStage && stage.nextStageId ? `
            <button class="btn btn-primary" id="btn-res-next">⏩ ด่านถัดไป${isHard ? ' (🔥 HARD)' : ''} (${getNextStageBadge(stage.nextStageId)})</button>
          ` : ''}
        `}
      </div>

      ${showAutoRetryControls ? `
        <div class="res-idle-countdown-bar${autoRetryEnabled ? '' : ' is-disabled'}" id="res-idle-hint">
          <label class="res-auto-retry-checkbox" for="chk-res-auto-retry">
            <input type="checkbox" id="chk-res-auto-retry" ${autoRetryEnabled ? 'checked' : ''} />
            <span>สู้ด่านเดิมอัตโนมัติ</span>
          </label>
          <span id="res-idle-status-text">${autoRetryEnabled
            ? `⏳ เริ่มสู้ใหม่อัตโนมัติใน <strong id="res-idle-seconds">${remainingSeconds}</strong> วินาที`
            : '⏹️ ปิดการนับถอยหลังอัตโนมัติ (จำค่าไว้ให้แล้ว)'}</span>
          <button type="button" class="btn-res-idle-toggle" id="btn-res-idle-toggle"${autoRetryEnabled ? '' : ' style="display:none"'}>⏸️ หยุดนับ</button>
        </div>
      ` : ''}
    </div>
  `;

  document.body.appendChild(modalEl);

  const setTimer = typeof window !== 'undefined' && typeof window.setInterval === 'function'
    ? window.setInterval.bind(window)
    : globalThis.setInterval;
  const clearTimer = typeof window !== 'undefined' && typeof window.clearInterval === 'function'
    ? window.clearInterval.bind(window)
    : globalThis.clearInterval;

  const stopCountdownTimer = () => {
    if (countdownTimer !== null) {
      clearTimer(countdownTimer);
      countdownTimer = null;
    }
  };

  const syncCountdownDisplay = () => {
    const barEl = modalEl.querySelector('#res-idle-hint') as HTMLElement | null;
    const badgeEl = modalEl.querySelector('#res-retry-countdown') as HTMLElement | null;
    const hintSecEl = modalEl.querySelector('#res-idle-seconds') as HTMLElement | null;
    const statusTextEl = modalEl.querySelector('#res-idle-status-text') as HTMLElement | null;
    const toggleBtnEl = modalEl.querySelector('#btn-res-idle-toggle') as HTMLElement | null;

    if (barEl) {
      barEl.classList.toggle('is-disabled', !autoRetryEnabled);
    }
    if (badgeEl) {
      if (badgeEl.style) badgeEl.style.display = autoRetryEnabled ? '' : 'none';
      badgeEl.classList.toggle('is-hidden', !autoRetryEnabled);
      badgeEl.textContent = isPaused ? '⏸' : String(Math.max(0, remainingSeconds));
      badgeEl.classList.toggle('is-paused', isPaused);
      badgeEl.classList.toggle('is-urgent', autoRetryEnabled && !isPaused && remainingSeconds <= 2 && remainingSeconds > 0);
    }
    if (hintSecEl) {
      hintSecEl.textContent = String(Math.max(0, remainingSeconds));
    }
    if (statusTextEl) {
      statusTextEl.innerHTML = !autoRetryEnabled
        ? '⏹️ ปิดการนับถอยหลังอัตโนมัติ (จำค่าไว้ให้แล้ว)'
        : isPaused
        ? '⏸️ หยุดนับถอยหลังชั่วคราว (เลือกปุ่มด้านบนได้ตามต้องการ)'
        : `⏳ เริ่มสู้ใหม่อัตโนมัติใน <strong id="res-idle-seconds">${Math.max(0, remainingSeconds)}</strong> วินาที`;
    }
    if (toggleBtnEl) {
      if (toggleBtnEl.style) toggleBtnEl.style.display = autoRetryEnabled ? '' : 'none';
      toggleBtnEl.textContent = isPaused ? '▶️ นับต่อ' : '⏸️ หยุดนับ';
    }
  };

  const handleMandatoryEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  if (showChapterCutsceneBtn && typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('keydown', handleMandatoryEscape, true);
  }

  const cleanModal = () => {
    if (closed) return;
    closed = true;
    stopCountdownTimer();
    if (showChapterCutsceneBtn && typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
      document.removeEventListener('keydown', handleMandatoryEscape, true);
    }
    modalEl.remove();
    if (activeResultModalCleanup === cleanModal) {
      activeResultModalCleanup = null;
    }
  };

  activeResultModalCleanup = cleanModal;

  const triggerRetry = () => {
    if (closed) return;
    cleanModal();
    onRetryStage(stageId);
  };

  const startCountdownTimer = () => {
    stopCountdownTimer();
    if (!autoRetryEnabled || closed) return;
    countdownTimer = setTimer(() => {
      if (closed || !autoRetryEnabled || isPaused) return;
      remainingSeconds -= 1;
      if (remainingSeconds <= 0) {
        remainingSeconds = 0;
        syncCountdownDisplay();
        triggerRetry();
        return;
      }
      syncCountdownDisplay();
    }, tickMs);
  };

  if (autoRetryEnabled) {
    startCountdownTimer();
  }

  modalEl.querySelector<HTMLInputElement>('#chk-res-auto-retry')?.addEventListener('change', (e) => {
    if (closed) return;
    const checked = Boolean((e.currentTarget as HTMLInputElement | null)?.checked);
    autoRetryEnabled = checked;
    saveManager.setAutoRetryStageResult(checked);
    isPaused = false;
    if (checked) {
      remainingSeconds = totalSeconds;
      syncCountdownDisplay();
      startCountdownTimer();
    } else {
      remainingSeconds = 0;
      stopCountdownTimer();
      syncCountdownDisplay();
    }
  });

  modalEl.querySelector('#btn-res-idle-toggle')?.addEventListener('click', () => {
    if (closed || !autoRetryEnabled) return;
    isPaused = !isPaused;
    syncCountdownDisplay();
  });

  modalEl.querySelector('#btn-res-return')?.addEventListener('click', () => {
    if (closed) return;
    cleanModal();
    onReturnToStages();
  });

  modalEl.querySelector('#btn-res-retry')?.addEventListener('click', () => {
    triggerRetry();
  });

  modalEl.querySelector('#btn-res-cutscene')?.addEventListener('click', () => {
    if (closed) return;
    cleanModal();
    if (options?.onWatchChapterCutscene) {
      options.onWatchChapterCutscene(stage.chapter, stage.id, stage.nextStageId || null);
    } else {
      onReturnToStages();
    }
  });

  modalEl.querySelector('#btn-res-next')?.addEventListener('click', () => {
    if (closed) return;
    cleanModal();
    if (stage.nextStageId && onNextStage) {
      const next = campaignManager.getStage(stage.nextStageId);
      if (next) activeCampaignChapter = next.chapter;
      onNextStage(stage.nextStageId);
    } else {
      onReturnToStages();
    }
  });
}
