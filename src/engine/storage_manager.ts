/**
 * Storage & Inventory Management System (เฟส 1.2: ระบบคลังเก็บของ)
 * 
 * รับผิดชอบ:
 * 1. ตรวจสอบและบริหารจัดการความจุช่องเก็บเครื่องประดับ (Capacity & Expansion)
 * 2. ระบบล็อกและปลดล็อกไอเทม (Item Lock 🔒) เพื่อป้องกันการย่อยสลายโดยไม่ได้ตั้งใจ
 * 3. ตรวจสอบสถานะการสวมใส่ของไอเทมว่าผูกกับฮีโร่ตัวใด (Equipped by Hero detection)
 * 4. ระบบการค้นหา กรอง (Filter) และจัดเรียง (Sort) เครื่องประดับและไอเทมในคลัง
 * 5. รวมศูนย์ข้อมูลไอเทมทุกประเภท (เครื่องประดับ, วัสดุอัปเกรด, หินธาตุ, เศษวิญญาณ, เสบียงและไข่)
 */

import { saveManager, SHARDS_PER_DUPLICATE, type PlayerSaveData } from './save_manager';
import {
  type AccessoryItem,
  type AccessoryType,
  type AccessoryRarity,
  type AccessorySlot,
  getAccessoryTotalStats,
} from './equipment_manager';
import { getAllHeroes } from './combat';
import { ACCESSORY_BLUEPRINTS, ACCESSORY_SHARDS, CRAFTING_RECIPES } from './crafting_manager';
import stagesData from '../data/stages.json';

export const DEFAULT_STORAGE_CAPACITY = 60;
export const STORAGE_EXPANSION_STEP = 10;
export const MAX_STORAGE_CAPACITY = 200;
export const EXPANSION_COST_GOLD = 1000;
export const EXPANSION_COST_CRYSTALS = 50;

export type InventoryCategory = 'accessories' | 'materials' | 'shards' | 'consumables';

/** รายการ ID ของไอเทม/ทรัพยากรที่มีรูปไอคอน PNG แบบคัสตอมใน public/assets/icons/resources/ */
export const CUSTOM_RESOURCE_ICON_IDS: ReadonlySet<string> = new Set([
  'gold',
  'crystals',
  'food',
  'warmth',
  'normal_eggs',
  'gold_eggs',
  'mythic_eggs',
  'enhance_stones',
  'arcane_dust',
  'shard_accessory_b',
  'shard_accessory_a',
  'shard_accessory_s',
  'el_stone_fire',
  'el_stone_water',
  'el_stone_wind',
  'el_stone_earth',
  'el_stone_lightning',
  'el_stone_ice',
  'el_stone_plant',
  'el_stone_poison',
  'el_stone_dark',
  'el_stone_light',
  'el_stone_psychic',
  'el_stone_metal',
  'el_stone_neutral',
  'bp_bracelet_b',
  'bp_bracelet_a',
  'bp_bracelet_s',
  'bp_bracelet_ss',
  'bp_necklace_b',
  'bp_necklace_a',
  'bp_necklace_s',
  'bp_necklace_ss',
  'bp_ring_b',
  'bp_ring_a',
  'bp_ring_s',
  'bp_ring_ss',
  'omni_shard_b',
  'omni_shard_a',
  'omni_shard_s',
  'omni_shard_ss',
  'skill_book',
  'expedition_compass',
  'research_magnifier',
  'dungeon_ticket',
  'campaign_sweep_ticket',
  'storage_expand',
  'battle_spirit_dew',
  'battle_herb_potion',
  'battle_fury_candy',
  'battle_ironbark_candy',
  'battle_zephyr_candy',
  'battle_purity_leaf',
  'battle_golden_elixir',
  'battle_vitality_seed',
  'research_cert_nature_reroll',
  'research_cert_nature_deep',
  'research_cert_expedition',
  'research_cert_genetic_potential',
  'research_cert_rebirth',
  'research_ins_failure_shield',
  'research_ins_curriculum_boost',
  'enhance_luck_ore',
  'enhance_protect_ore',
  'enhance_transfer_stone',
  'arena_medal',
  'pvp_ticket',
  'pvp_trophy',
  'pvp_weekly_chest',
  'tower_key',
  'idle_camp_chest',
  'idle_hourglass',
  'idle_lantern',
  'idle_instant_ticket',
]);

/** เส้นทางไฟล์รูปคัสตอมที่ไม่ได้ใช้ชื่อตรงกับ resourceId หรือมีชื่อย่อ */
export const CUSTOM_RESOURCE_ICON_PATHS: Readonly<Record<string, string>> = {
  arena_medals: '/assets/icons/resources/arena_medal.png',
  conductor_crystal: '/assets/icons/resources/mat_conductor_crystal.png',
  mat_conductor_crystal: '/assets/icons/resources/mat_conductor_crystal.png',
  wand_core: '/assets/icons/resources/mat_wand_core.png',
  mat_wand_core: '/assets/icons/resources/mat_wand_core.png',
  cert_nature_reroll: '/assets/icons/resources/research_cert_nature_reroll.png',
  cert_nature_deep: '/assets/icons/resources/research_cert_nature_deep.png',
  cert_expedition: '/assets/icons/resources/research_cert_expedition.png',
  cert_genetic_potential: '/assets/icons/resources/research_cert_genetic_potential.png',
  cert_rebirth: '/assets/icons/resources/research_cert_rebirth.png',
  ins_failure_shield: '/assets/icons/resources/research_ins_failure_shield.png',
  ins_curriculum_boost: '/assets/icons/resources/research_ins_curriculum_boost.png',
};

const CUSTOM_ICON_VERSIONS_KEY = 'animalia_custom_icon_versions_v1';
const CUSTOM_ICON_DATAURLS_KEY = 'animalia_custom_icon_dataurls_v1';

let iconVersionMap: Record<string, number> | null = null;
let iconDataUrlMap: Record<string, string> | null = null;

function getIconVersionMap(): Record<string, number> {
  if (iconVersionMap) return iconVersionMap;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(CUSTOM_ICON_VERSIONS_KEY) : null;
    iconVersionMap = raw ? JSON.parse(raw) : {};
  } catch {
    iconVersionMap = {};
  }
  return iconVersionMap!;
}

function getIconDataUrlMap(): Record<string, string> {
  if (iconDataUrlMap) return iconDataUrlMap;
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage?.getItem(CUSTOM_ICON_DATAURLS_KEY) : null;
    iconDataUrlMap = raw ? JSON.parse(raw) : {};
  } catch {
    iconDataUrlMap = {};
  }
  return iconDataUrlMap!;
}

/** ดึงรายการภาพไอคอนที่ปรับแต่ง (DataURL) ทั้งหมดเพื่อซิงก์ขึ้นฐานข้อมูลกลาง */
export function getCustomItemIconDataUrlMap(): Record<string, string> {
  return { ...getIconDataUrlMap() };
}

/** นำเข้าภาพไอคอนจากฐานข้อมูลกลาง (Live Config) ลงแคชในเครื่อง */
export function applyRemoteCustomItemIcons(remoteMap: Record<string, string> | null | undefined): void {
  const clean: Record<string, string> = {};
  if (remoteMap && typeof remoteMap === 'object') {
    for (const [k, v] of Object.entries(remoteMap)) {
      if (typeof v === 'string' && v.startsWith('data:image/')) {
        clean[k] = v;
      }
    }
  }
  iconDataUrlMap = clean;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (Object.keys(clean).length === 0) {
        window.localStorage.removeItem(CUSTOM_ICON_DATAURLS_KEY);
      } else {
        window.localStorage.setItem(CUSTOM_ICON_DATAURLS_KEY, JSON.stringify(clean));
      }
    }
  } catch {
    // ignore quota errors
  }
}

/** บันทึกเวอร์ชัน cache-buster หรือ dataURL สำหรับภาพไอเท็ม/เครื่องประดับที่เพิ่งอัปโหลดในหน้า Admin */
export function registerUpdatedItemIcon(
  category: 'resources' | 'accessories',
  iconId: string,
  fallbackDataUrl?: string
): void {
  const key = `${category}:${iconId}`;
  const vMap = getIconVersionMap();
  vMap[key] = Date.now();
  try {
    if (typeof window !== 'undefined') {
      window.localStorage?.setItem(CUSTOM_ICON_VERSIONS_KEY, JSON.stringify(vMap));
    }
  } catch {
    // ignore
  }
  if (fallbackDataUrl) {
    const dMap = getIconDataUrlMap();
    dMap[key] = fallbackDataUrl;
    try {
      if (typeof window !== 'undefined') {
        window.localStorage?.setItem(CUSTOM_ICON_DATAURLS_KEY, JSON.stringify(dMap));
      }
    } catch {
      // ignore quota errors
    }
  } else {
    const dMap = getIconDataUrlMap();
    if (dMap[key]) {
      delete dMap[key];
      try {
        if (typeof window !== 'undefined') {
          window.localStorage?.setItem(CUSTOM_ICON_DATAURLS_KEY, JSON.stringify(dMap));
        }
      } catch {
        // ignore
      }
    }
  }
}

export function resolveIconWithOverride(category: 'resources' | 'accessories', iconId: string, baseUrl: string): string {
  const key = `${category}:${iconId}`;
  const dUrl = getIconDataUrlMap()[key];
  if (dUrl) return dUrl;
  const ver = getIconVersionMap()[key];
  return ver ? `${baseUrl}?v=${ver}` : baseUrl;
}

/** คืนค่า URL รูปไอคอนของทรัพยากร/วัตถุดิบจาก id (ถ้ามีไฟล์ภาพ) */
export function getResourceIconUrl(resourceId?: string | null): string | null {
  if (!resourceId) return null;
  if (CUSTOM_RESOURCE_ICON_PATHS[resourceId]) {
    const pathUrl = CUSTOM_RESOURCE_ICON_PATHS[resourceId];
    const fileId = pathUrl.split('/').pop()?.replace(/\.png$/i, '') || resourceId;
    return resolveIconWithOverride('resources', fileId, pathUrl);
  }
  if (!CUSTOM_RESOURCE_ICON_IDS.has(resourceId)) return null;
  return resolveIconWithOverride('resources', resourceId, `/assets/icons/resources/${resourceId}.png`);
}

/** เรนเดอร์ HTML รูปไอคอนทรัพยากร PNG พร้อม Fallback เป็น Emoji อัตโนมัติ */
export function renderResourceIconHtml(
  resourceId?: string | null,
  fallbackEmoji = '📦',
  className = 'res-item-icon-img'
): string {
  const safeFallback = fallbackEmoji || '📦';
  const url = getResourceIconUrl(resourceId);
  if (!url) return safeFallback;
  return `<img src="${url}" alt="" class="${className}" loading="lazy" decoding="async" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline'" /><span class="res-item-icon-fallback" style="display:none">${safeFallback}</span>`;
}
export type AccessorySortOption = 'rarity' | 'enhance' | 'newest' | 'name' | 'slot';
export type AccessorySlotFilter = 'all' | AccessoryType;
export type AccessoryRarityFilter = 'all' | AccessoryRarity;

export interface StorageFilterOptions {
  slot?: AccessorySlotFilter;
  rarity?: AccessoryRarityFilter;
  sortBy?: AccessorySortOption;
  searchQuery?: string;
  onlyEquipped?: boolean;
  onlyLocked?: boolean;
}

export interface EquippedHeroInfo {
  heroId: string;
  heroName: string;
  slot: AccessorySlot;
}

export interface ItemSourceInfo {
  icon: string;
  label: string;
  detail: string;
}

export interface StorageMaterialItem {
  id: string;
  name: string;
  count: number;
  icon: string;
  category: string;
  description: string;
  obtainSources?: ItemSourceInfo[];
}

export interface StorageShardItem {
  heroId: string;
  heroName: string;
  count: number;
  icon: string;
  element: string;
  currentStars: number;
  requiredForNextStar: number;
  obtainSources?: ItemSourceInfo[];
}

export interface StorageConsumableItem {
  id: string;
  name: string;
  count: number;
  icon: string;
  description: string;
  obtainSources?: ItemSourceInfo[];
}

interface StageDropIndex {
  blueprintFirstClear: Record<string, string[]>;
  accessoryShardFirstClear: Record<string, string[]>;
  heroShardFirstClear: Record<string, string[]>;
  elementStoneRepeat: Record<string, string[]>;
  eggFirstClear: Record<'normal' | 'gold' | 'mythic', string[]>;
  enhanceFirstClearCount: number;
  enhanceRepeatStages: string[];
  arcaneFirstClearCount: number;
  arcaneRepeatStages: string[];
}

let cachedStageDropIndex: StageDropIndex | null = null;

function getStageDropIndex(): StageDropIndex {
  if (cachedStageDropIndex) return cachedStageDropIndex;
  const idx: StageDropIndex = {
    blueprintFirstClear: {},
    accessoryShardFirstClear: {},
    heroShardFirstClear: {},
    elementStoneRepeat: {},
    eggFirstClear: { normal: [], gold: [], mythic: [] },
    enhanceFirstClearCount: 0,
    enhanceRepeatStages: [],
    arcaneFirstClearCount: 0,
    arcaneRepeatStages: [],
  };

  const stages: any[] = Array.isArray((stagesData as any)?.stages) ? (stagesData as any).stages : [];
  for (const st of stages) {
    const stageTag = `${st.chapter}-${st.stageNumber}`;
    const stageFull = `ด่าน ${stageTag} (${st.name})`;
    const fc = st.rewards?.firstClear || {};
    const rc = st.rewards?.repeatClear || {};

    if (fc.blueprints) {
      for (const bpId of Object.keys(fc.blueprints)) {
        if (!idx.blueprintFirstClear[bpId]) idx.blueprintFirstClear[bpId] = [];
        idx.blueprintFirstClear[bpId].push(stageFull);
      }
    }
    if (fc.accessoryShards) {
      for (const [shardId, qty] of Object.entries(fc.accessoryShards)) {
        if (!idx.accessoryShardFirstClear[shardId]) idx.accessoryShardFirstClear[shardId] = [];
        idx.accessoryShardFirstClear[shardId].push(`${stageFull} x${qty}`);
      }
    }
    if (fc.shards) {
      for (const [heroId, qty] of Object.entries(fc.shards)) {
        if (!idx.heroShardFirstClear[heroId]) idx.heroShardFirstClear[heroId] = [];
        idx.heroShardFirstClear[heroId].push(`${stageFull} x${qty}`);
      }
    }
    if (fc.egg === 'normal' || fc.egg === 'gold' || fc.egg === 'mythic') {
      const eggType = fc.egg as 'normal' | 'gold' | 'mythic';
      idx.eggFirstClear[eggType].push(stageFull);
    }
    if (fc.enhanceStones) idx.enhanceFirstClearCount++;
    if (fc.arcaneDust) idx.arcaneFirstClearCount++;

    if (rc.elementStone) {
      const pct = rc.elementStoneChance ? Math.round(rc.elementStoneChance * 100) : 0;
      if (!idx.elementStoneRepeat[rc.elementStone]) idx.elementStoneRepeat[rc.elementStone] = [];
      idx.elementStoneRepeat[rc.elementStone].push(pct > 0 ? `ด่าน ${stageTag} (${pct}%)` : `ด่าน ${stageTag}`);
    }
    if (rc.enhanceStones) {
      const pct = rc.enhanceStonesChance ? Math.round(rc.enhanceStonesChance * 100) : 0;
      idx.enhanceRepeatStages.push(pct > 0 ? `ด่าน ${stageTag} (x${rc.enhanceStones}, ${pct}%)` : `ด่าน ${stageTag}`);
    }
    if (rc.arcaneDust) {
      const pct = rc.arcaneDustChance ? Math.round(rc.arcaneDustChance * 100) : 0;
      idx.arcaneRepeatStages.push(pct > 0 ? `ด่าน ${stageTag} (x${rc.arcaneDust}, ${pct}%)` : `ด่าน ${stageTag}`);
    }
  }

  cachedStageDropIndex = idx;
  return idx;
}

const STARTER_BLUEPRINTS = new Set(['bp_bracelet_b', 'bp_necklace_b', 'bp_ring_b', 'bp_bracelet_a']);
const STARTER_ELEMENT_STONES = new Set(['fire', 'wind', 'earth', 'water', 'plant', 'neutral']);

export class StorageManager {
  private static instance: StorageManager;

  public static getInstance(): StorageManager {
    if (!StorageManager.instance) {
      StorageManager.instance = new StorageManager();
    }
    return StorageManager.instance;
  }

  /**
   * ดึงความจุสูงสุดของช่องเก็บเครื่องประดับ
   */
  public getCapacity(save?: PlayerSaveData): number {
    const s = save || saveManager.getData();
    const baseCap = s.inventory?.maxAccessorySlots || DEFAULT_STORAGE_CAPACITY;
    const lvBonus = Math.min(30, Math.floor(Math.max(1, s.playerLevel || 1) / 10) * 5);
    return baseCap + lvBonus;
  }

  /**
   * ดึงจำนวนเครื่องประดับที่มีอยู่ในคลังปัจจุบัน
   */
  public getAccessoryCount(save?: PlayerSaveData): number {
    const s = save || saveManager.getData();
    const accessories = s.inventory?.accessories || {};
    return Object.keys(accessories).length;
  }

  /**
   * ตรวจสอบว่าคลังเครื่องประดับเต็มแล้วหรือไม่
   */
  public isFull(save?: PlayerSaveData): boolean {
    return this.getAccessoryCount(save) >= this.getCapacity(save);
  }

  /**
   * ตรวจสอบว่าสามารถขยายช่องเก็บเพิ่มได้หรือไม่ (ยังไม่ชนเพดาน MAX)
   */
  public canExpand(save?: PlayerSaveData): boolean {
    return this.getCapacity(save) < MAX_STORAGE_CAPACITY;
  }

  /**
   * ค่าใช้จ่ายในการขยายช่องเก็บ +10 ช่อง
   */
  public getExpansionCost() {
    return {
      gold: EXPANSION_COST_GOLD,
      crystals: EXPANSION_COST_CRYSTALS,
      slotsGained: STORAGE_EXPANSION_STEP,
    };
  }

  /**
   * ดำเนินการขยายช่องเก็บคลังเครื่องประดับ
   */
  public expandStorage(
    currency: 'gold' | 'crystals',
    save?: PlayerSaveData
  ): { success: boolean; message: string; newCapacity?: number } {
    const s = save || saveManager.getData();
    const currentCap = this.getCapacity(s);

    if (currentCap >= MAX_STORAGE_CAPACITY) {
      return { success: false, message: `คลังเก็บของขยายเต็มเพดานสูงสุดแล้ว (${MAX_STORAGE_CAPACITY} ช่อง)` };
    }

    if (currency === 'gold') {
      if (s.inventory.gold < EXPANSION_COST_GOLD) {
        return { success: false, message: `เหรียญทองไม่เพียงพอ (ต้องการ ${EXPANSION_COST_GOLD} 🪙)` };
      }
      s.inventory.gold -= EXPANSION_COST_GOLD;
    } else {
      if (s.inventory.crystals < EXPANSION_COST_CRYSTALS) {
        return { success: false, message: `คริสตัลไม่เพียงพอ (ต้องการ ${EXPANSION_COST_CRYSTALS} 💎)` };
      }
      s.inventory.crystals -= EXPANSION_COST_CRYSTALS;
    }

    const newCap = Math.min(MAX_STORAGE_CAPACITY, currentCap + STORAGE_EXPANSION_STEP);
    s.inventory.maxAccessorySlots = newCap;

    if (!save) {
      saveManager.save();
    }

    return {
      success: true,
      message: `ขยายความจุคลังเก็บของเป็น ${newCap} ช่อง สำเร็จแล้ว! (+${STORAGE_EXPANSION_STEP} ช่อง)`,
      newCapacity: newCap,
    };
  }

  /**
   * ล็อกหรือปลดล็อกเครื่องประดับ (Toggle Lock)
   */
  public toggleLock(
    instanceId: string,
    save?: PlayerSaveData
  ): { success: boolean; isLocked: boolean; message: string } {
    const s = save || saveManager.getData();
    const item = s.inventory?.accessories?.[instanceId];

    if (!item) {
      return { success: false, isLocked: false, message: 'ไม่พบเครื่องประดับในคลัง' };
    }

    item.isLocked = !item.isLocked;

    if (!save) {
      saveManager.save();
    }

    return {
      success: true,
      isLocked: !!item.isLocked,
      message: item.isLocked ? `🔒 ล็อก ${item.name} เรียบร้อยแล้ว (ปลอดภัยจากการย่อย)` : `🔓 ปลดล็อก ${item.name} แล้ว`,
    };
  }

  /**
   * ค้นหาว่ามีสัตว์เลี้ยงตัวใดกำลังสวมใส่เครื่องประดับชิ้นนี้อยู่
   */
  public getEquippedHero(instanceId: string, save?: PlayerSaveData): EquippedHeroInfo | null {
    const s = save || saveManager.getData();
    const heroes = s.ownedHeroes || {};
    const heroDefs = getAllHeroes();
    const heroNameMap = new Map(heroDefs.map(h => [h.id, h.name]));

    for (const heroId in heroes) {
      const eq = heroes[heroId].equippedAccessories;
      if (!eq) continue;

      if (eq.bracelet === instanceId) {
        return { heroId, heroName: heroNameMap.get(heroId) || heroId, slot: 'bracelet' };
      }
      if (eq.necklace === instanceId) {
        return { heroId, heroName: heroNameMap.get(heroId) || heroId, slot: 'necklace' };
      }
      if (eq.ring_left === instanceId) {
        return { heroId, heroName: heroNameMap.get(heroId) || heroId, slot: 'ring_left' };
      }
      if (eq.ring_right === instanceId) {
        return { heroId, heroName: heroNameMap.get(heroId) || heroId, slot: 'ring_right' };
      }
    }

    return null;
  }

  /**
   * กรองและจัดเรียงรายการเครื่องประดับในคลังตามเงื่อนไข
   */
  public getFilteredAccessories(options: StorageFilterOptions = {}, save?: PlayerSaveData): AccessoryItem[] {
    const s = save || saveManager.getData();
    const itemsMap = s.inventory?.accessories || {};
    let list: AccessoryItem[] = Object.values(itemsMap);

    // 1. กรองประเภทสล็อต (bracelet, necklace, ring)
    if (options.slot && options.slot !== 'all') {
      list = list.filter(item => item.slotType === options.slot);
    }

    // 2. กรองระดับความหายาก (SS, S, A, B)
    if (options.rarity && options.rarity !== 'all') {
      list = list.filter(item => item.rarity === options.rarity);
    }

    // 3. กรองเฉพาะที่สวมใส่อยู่
    if (options.onlyEquipped) {
      list = list.filter(item => this.getEquippedHero(item.instanceId, s) !== null);
    }

    // 4. กรองเฉพาะที่ล็อกไว้
    if (options.onlyLocked) {
      list = list.filter(item => !!item.isLocked);
    }

    // 5. ค้นหาตามชื่อหรือชื่อเซ็ต
    if (options.searchQuery && options.searchQuery.trim() !== '') {
      const q = options.searchQuery.trim().toLowerCase();
      list = list.filter(item =>
        item.name.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.setId && item.setId.toLowerCase().includes(q))
      );
    }

    // 6. จัดเรียงลำดับ (Sort)
    const rarityWeight: Record<AccessoryRarity, number> = { SS: 4, S: 3, A: 2, B: 1 };

    switch (options.sortBy || 'rarity') {
      case 'rarity':
        list.sort((a, b) => {
          const rwA = rarityWeight[a.rarity] || 0;
          const rwB = rarityWeight[b.rarity] || 0;
          if (rwB !== rwA) return rwB - rwA;
          return (b.enhanceLevel || 0) - (a.enhanceLevel || 0);
        });
        break;

      case 'enhance':
        list.sort((a, b) => {
          const elDiff = (b.enhanceLevel || 0) - (a.enhanceLevel || 0);
          if (elDiff !== 0) return elDiff;
          return (rarityWeight[b.rarity] || 0) - (rarityWeight[a.rarity] || 0);
        });
        break;

      case 'newest':
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        break;

      case 'name':
        list.sort((a, b) => a.name.localeCompare(b.name, 'th'));
        break;

      case 'slot':
        list.sort((a, b) => a.slotType.localeCompare(b.slotType));
        break;
    }

    return list;
  }

  /**
   * ดึงรายการวัสดุเสริมพลังและหินธาตุในคลัง
   * @param save ข้อมูลเซฟ (ถ้ามี)
   * @param onlyAvailable กรองเฉพาะรายการที่มีจำนวนมากกว่า 0 (default: false เพื่อรักษา compatibility กับ test)
   */
  public getMaterialsList(save?: PlayerSaveData, onlyAvailable: boolean = false): StorageMaterialItem[] {
    const s = save || saveManager.getData();
    const inv = s.inventory;
    let list: StorageMaterialItem[] = [];

    // 1. หินเสริมพลังเครื่องประดับ
    list.push({
      id: 'enhance_stones',
      name: 'หินเสริมพลังเครื่องประดับ',
      count: inv.enhanceStones || 0,
      icon: '💎',
      category: 'วัสดุตีบวก',
      description: 'แร่ธาตุธรรมชาติที่อัดแน่นด้วยพลัง ใช้ในการตีบวกเลเวลเครื่องประดับ +1 ถึง +12',
      obtainSources: this.getMaterialSources('enhance_stones'),
    });

    list.push({
      id: 'enhance_luck_ore',
      name: 'แร่เสริมโชคตีบวก',
      count: inv.enhanceLuckOres || 0,
      icon: '🌟',
      category: 'วัสดุตีบวก',
      description: 'แร่ประกายดาวสำหรับตีบวกเครื่องประดับ +6 ขึ้นไป เพิ่มโอกาสตีบวกสำเร็จ +15% (ยิ่งบวกสูงยิ่งใช้หลายชิ้น)',
      obtainSources: this.getMaterialSources('enhance_luck_ore'),
    });

    list.push({
      id: 'enhance_protect_ore',
      name: 'แร่ศิลาพิทักษ์ระดับ',
      count: inv.enhanceProtectOres || 0,
      icon: '🛡️',
      category: 'วัสดุตีบวก',
      description: 'ศิลาคุ้มครองสำหรับตีบวกเครื่องประดับขั้นเสี่ยงลดระดับ (+7/+8/+10/+11) ป้องกันการลดระดับ 100% เมื่อพลาด',
      obtainSources: this.getMaterialSources('enhance_protect_ore'),
    });

    list.push({
      id: 'enhance_transfer_stone',
      name: 'หินสกัดพลังถ่ายโอน',
      count: inv.enhanceTransferStones || 0,
      icon: '🔮',
      category: 'วัสดุตีบวก',
      description: 'ศิลาเวทสำหรับสกัดและโอนย้ายระดับตีบวก (+1 ถึง +12) และมนตราทั้งหมด 100% ไปยังอุปกรณ์ชนิดเดียวกัน (ต้นทางจะเหลือ +0)',
      obtainSources: this.getMaterialSources('enhance_transfer_stone'),
    });

    // 2. ผงมนตราวิญญาณสัตว์
    list.push({
      id: 'arcane_dust',
      name: 'ผงมนตราวิญญาณสัตว์',
      count: inv.arcaneDust || 0,
      icon: '✨',
      category: 'วัสดุอาคม',
      description: 'ละอองวิญญาณส่องประกาย ใช้สลักมนตราและสุ่มออปชั่นรอง (Enchant) ให้เครื่องประดับ',
      obtainSources: this.getMaterialSources('arcane_dust'),
    });

    // 2.5 วัตถุดิบไม้กายสิทธิ์วาทยากร (แก่นไม้โบราณ & ผลึกวาทยากร)
    list.push({
      id: 'wand_core',
      name: 'แก่นไม้โบราณ',
      count: inv.wandCores || 0,
      icon: '🪵',
      category: 'วัสดุไม้กายสิทธิ์',
      description: 'แก่นไม้เวทมนตร์โบราณ ใช้หลอมและอัปเกรดไม้กายสิทธิ์วาทยากรในโรงช่าง',
      obtainSources: this.getMaterialSources('wand_core'),
    });

    list.push({
      id: 'conductor_crystal',
      name: 'ผลึกวาทยากร',
      count: inv.conductorCrystals || 0,
      icon: '💠',
      category: 'วัสดุไม้กายสิทธิ์',
      description: 'ผลึกพลังจิตแห่งจังหวะการรบ ใช้หลอมและอัปเกรดไม้กายสิทธิ์วาทยากรในโรงช่าง',
      obtainSources: this.getMaterialSources('conductor_crystal'),
    });

    // 3. หินธาตุ 11 ชนิด + หินไร้ธาตุ
    const elementNames: Record<string, { name: string; icon: string }> = {
      fire: { name: 'ศิลาเพลิง (Fire Stone)', icon: '🔥' },
      water: { name: 'ศิลาวารี (Water Stone)', icon: '💧' },
      wind: { name: 'ศิลาวายุ (Wind Stone)', icon: '🌪️' },
      earth: { name: 'ศิลาปฐพี (Earth Stone)', icon: '⛰️' },
      lightning: { name: 'ศิลาอัสนี (Lightning Stone)', icon: '⚡' },
      ice: { name: 'ศิลาเหมันต์ (Ice Stone)', icon: '❄️' },
      plant: { name: 'ศิลาพฤกษา (Plant Stone)', icon: '🌿' },
      poison: { name: 'ศิลาพิษ (Poison Stone)', icon: '☠️' },
      dark: { name: 'ศิลาความมืด (Dark Stone)', icon: '🌑' },
      light: { name: 'ศิลาแสงสว่าง (Light Stone)', icon: '☀️' },
      psychic: { name: 'ศิลาพลังจิต (Psychic Stone)', icon: '🔮' },
      metal: { name: 'ศิลาเหล็ก (Metal Stone)', icon: '⚙️' },
      neutral: { name: 'ศิลาไร้ธาตุ (Neutral Stone)', icon: '⚪' },
    };

    for (const [el, info] of Object.entries(elementNames)) {
      const count = inv.elementStones?.[el] || 0;
      const isNeutral = el === 'neutral';
      const matId = `el_stone_${el}`;
      list.push({
        id: matId,
        name: info.name,
        count,
        icon: info.icon,
        category: 'หินธาตุ',
        description: isNeutral
          ? 'หินพลังงานบริสุทธิ์ไร้ธาตุ ใช้สำหรับอัปเกรดระดับพลังสกิลสายวิชาไร้ธาตุทั้ง 6 สาย'
          : `หินพลังงานธาตุบริสุทธิ์ ใช้ในการปลดล็อกและอัปเกรดกระดานสกิลสายธาตุ ${el}`,
        obtainSources: this.getMaterialSources(matId),
      });
    }

    // 4. ใบคราฟท์เครื่องประดับ (Blueprints)
    for (const [bpId, bpDef] of Object.entries(ACCESSORY_BLUEPRINTS)) {
      const count = inv.blueprints?.[bpId] || 0;
      if (onlyAvailable && count <= 0) continue;
      list.push({
        id: bpId,
        name: bpDef.name || bpId,
        count,
        icon: bpDef.icon || '📜',
        category: 'ใบคราฟท์',
        description: bpDef.description || 'แบบร่างโบราณสำหรับใช้หลอมสร้างเครื่องประดับ',
        obtainSources: this.getMaterialSources(bpId),
      });
    }

    // 5. เศษวัตถุดิบเครื่องประดับ (Accessory Shards)
    for (const [shardId, shDef] of Object.entries(ACCESSORY_SHARDS)) {
      const count = inv.accessoryShards?.[shardId] || 0;
      if (onlyAvailable && count <= 0) continue;
      list.push({
        id: shardId,
        name: shDef.name || shardId,
        count,
        icon: shDef.icon || '💎',
        category: 'เศษวัตถุดิบ',
        description: shDef.description || 'เศษแร่วัตถุดิบโบราณสำหรับหลอมสร้างเครื่องประดับ',
        obtainSources: this.getMaterialSources(shardId),
      });
    }

    if (onlyAvailable) {
      list = list.filter(m => m.count > 0);
    }

    return list;
  }

  /**
   * ดึงรายการเศษวิญญาณฮีโร่ในคลัง
   */
  public getShardsList(save?: PlayerSaveData): StorageShardItem[] {
    const s = save || saveManager.getData();
    const heroDefs = getAllHeroes();
    const heroDefMap = new Map(heroDefs.map(h => [h.id, h]));
    const list: StorageShardItem[] = [];

    const shardCounts = s.inventory.shards || {};
    for (const [heroId, count] of Object.entries(shardCounts)) {
      if (count <= 0) continue;
      const hero = heroDefMap.get(heroId);
      const owned = s.ownedHeroes[heroId];
      const currentStars = owned ? owned.stars : 0;
      const requiredForNextStar = currentStars >= 5 ? 0 : (currentStars === 0 ? 20 : [0, 20, 30, 50, 80][currentStars] || 50);

      list.push({
        heroId,
        heroName: hero?.name || heroId,
        count,
        icon: (hero as any)?.icon || '🐾',
        element: hero?.element || 'neutral',
        currentStars,
        requiredForNextStar,
        obtainSources: this.getShardSources(heroId),
      });
    }

    return list.sort((a, b) => b.count - a.count);
  }

  /**
   * ดึงรายการเสบียงและไข่ในคลัง
   * @param save ข้อมูลเซฟ (ถ้ามี)
   * @param onlyAvailable กรองเฉพาะรายการที่มีจำนวนมากกว่า 0 (default: false เพื่อรักษา compatibility กับ test)
   */
  public getConsumablesList(save?: PlayerSaveData, onlyAvailable: boolean = false): StorageConsumableItem[] {
    const s = save || saveManager.getData();
    const inv = s.inventory;

    let list: StorageConsumableItem[] = [
      {
        id: 'gold',
        name: 'เหรียญทอง (Gold)',
        count: inv.gold,
        icon: '🪙',
        description: 'เหรียญทองกิลด์ ใช้ในการอัปเลเวล อัปเกรดสกิล ตีบวก และขยายคลัง',
      },
      {
        id: 'crystals',
        name: 'คริสตัลสมดุล (Crystals)',
        count: inv.crystals,
        icon: '💎',
        description: 'อัญมณีล้ำค่าพรีเมียม ใช้ซื้อสิ่งอำนวยความสะดวกและขยายช่องคลังทันที',
      },
      {
        id: 'food',
        name: 'เสบียงสัตว์ป่า (Food)',
        count: inv.food,
        icon: '🍖',
        description: 'อาหารสูตรพิเศษอุดมสารอาหาร ใช้ในการเพิ่มเลเวลสัตว์เลี้ยง',
      },
      {
        id: 'warmth',
        name: 'พลังอบอุ่น (Warmth)',
        count: inv.warmth,
        icon: '🔥',
        description: 'เปลวไฟแห่งชีวิต ใช้เร่งเวลาฟักไข่ในตู้อบ (-10 นาทีต่อ 1 แต้ม)',
      },
      {
        id: 'expedition_compass',
        name: 'เข็มทิศเร่งเดินทาง (Expedition Compass)',
        count: inv.expeditionCompasses || 0,
        icon: '🧭',
        description: 'เข็มทิศเวทมนตร์ ใช้เร่งเวลาสำรวจสัตว์ป่าลดลง -2 ชั่วโมงต่อ 1 ชิ้น',
        obtainSources: [
          { icon: '🏪', label: 'ร้านเสบียง (ทอง)', detail: 'ซื้อได้ในร้านเสบียง 450 Gold (3 ชิ้น/วัน) และตลาดมืด' },
          { icon: '📋', label: 'ภารกิจรายวัน', detail: 'เปิดหีบภารกิจรายวัน 60 แต้ม รับ +1 ชิ้น' },
          { icon: '🔥', label: 'กิจกรรม Boss Rush', detail: 'รับจากหีบดาเมจสะสมรายสัปดาห์ (ขั้น 1 และขั้น 3)' },
        ],
      },
      {
        id: 'research_magnifier',
        name: 'แว่นขยายนักวิจัย (Researcher Magnifier)',
        count: inv.researchMagnifiers || 0,
        icon: '🔍',
        description: 'แว่นขยายคริสตัล ใช้เร่งเวลาโครงการในห้องวิจัยมอนสเตอร์ลดลง -2 ชั่วโมงต่อ 1 ชิ้น',
        obtainSources: [
          { icon: '🏪', label: 'ร้านเสบียง (ทอง)', detail: 'ซื้อได้ในร้านเสบียง 500 Gold (3 ชิ้น/วัน) และตลาดมืด' },
          { icon: '📋', label: 'ภารกิจรายวัน', detail: 'เปิดหีบภารกิจรายวัน 60 แต้ม รับ +1 ชิ้น' },
          { icon: '🔥', label: 'กิจกรรม Boss Rush', detail: 'รับจากหีบดาเมจสะสมรายสัปดาห์ (ขั้น 2)' },
        ],
      },
      {
        id: 'campaign_sweep_ticket',
        name: 'ตั๋วล้างด่านเนื้อเรื่อง (Sweep Ticket)',
        count: inv.campaignSweepTickets || 0,
        icon: '⚡',
        description: 'ใช้ล้างด่านเนื้อเรื่องที่พิชิตครบ 3 ดาวแล้วเพิ่มอีก 1 รอบเมื่อโควต้าฟรีประจำวัน (5/5) หมด',
        obtainSources: [
          { icon: '💎', label: 'ร้านค้าพรีเมียม', detail: 'ซื้อด้วยคริสตัล 15 💎/ใบ (จำกัด 2 ใบ/วัน • เก็บสะสมได้)' },
        ],
      },
      {
        id: 'tower_key',
        name: 'กุญแจหอคอย (Tower Key)',
        count: inv.towerKeys || 0,
        icon: '🔑',
        description: 'ใช้พิชิตหอคอยท้าทายเพิ่มอีก 1 รอบเมื่อโควต้าฟรีประจำวัน (5/5) หมด — หักเฉพาะตอนชนะผ่านชั้นเท่านั้น (แพ้ไม่เสียกุญแจ)',
        obtainSources: [
          { icon: '💎', label: 'ร้านค้าพรีเมียม', detail: 'ซื้อด้วยคริสตัล 15 💎/ดอก (จำกัด 2 ดอก/วัน • เก็บสะสมได้)' },
          { icon: '🏅', label: 'ร้านเกียรติยศ PvP', detail: 'แลกด้วยเหรียญเกียรติยศ 45 🏅 (จำกัด 3 ดอก/สัปดาห์)' },
        ],
      },
      {
        id: 'normal_eggs',
        name: 'ไข่สัตว์ป่าธรรมดา (Normal Egg)',
        count: inv.normalEggs,
        icon: '🥚',
        description: 'ไข่สัตว์ป่าทั่วไป มีโอกาสฟักได้สัตว์ระดับ B และ A',
      },
      {
        id: 'gold_eggs',
        name: 'ไข่ทองคำพงไพร (Gold Egg)',
        count: inv.goldEggs,
        icon: '🟡',
        description: 'ไข่ทองคำเปล่งประกาย การันตีโอกาสได้สัตว์ระดับ A ขึ้นไป และลุ้นระดับ S/SS',
      },
      {
        id: 'mythic_eggs',
        name: 'ไข่มายาในตำนาน (Mythic Egg)',
        count: inv.mythicEggs || 0,
        icon: '🟣',
        description: 'ไข่ศักดิ์สิทธิ์หาได้ยากยิ่ง โอกาสฟักได้สัตว์เทวะและสัตว์มายาระดับ SS สูงสุด',
      },
    ];

    for (const item of list) {
      item.obtainSources = this.getConsumableSources(item.id);
    }

    if (onlyAvailable) {
      list = list.filter(c => c.count > 0);
    }

    return list;
  }

  /**
   * ดึงรายการแหล่งที่หาได้ของเครื่องประดับแต่ละชิ้น (คราฟท์ / ด่านดรอปใบคราฟท์ / ของเริ่มต้น)
   */
  public getAccessorySources(item: AccessoryItem): ItemSourceInfo[] {
    const sources: ItemSourceInfo[] = [];
    const idx = getStageDropIndex();
    const recipes = Object.values(CRAFTING_RECIPES);

    if (item.defId.startsWith('acc_starter_')) {
      sources.push({
        icon: '🐾',
        label: 'อุปกรณ์ประจำตัวเริ่มต้น',
        detail: 'ติดตัวสัตว์เลี้ยงตั้งแต่แรก (ไม่สามารถหลอมสร้างหรือหาเพิ่มจากด่าน)',
      });
      return sources;
    }

    const normalRecipes = recipes.filter(r => r.possibleOutcomeDefs.includes(item.defId));
    const upgradedRecipes = recipes.filter(r => r.upgradedOutcomeDefs?.includes(item.defId));

    for (const r of normalRecipes) {
      const bpDef = ACCESSORY_BLUEPRINTS[r.blueprintId];
      const shardDef = ACCESSORY_SHARDS[r.shardId];
      sources.push({
        icon: '⚒️',
        label: `หลอมสร้างที่เวิร์กช็อป (${r.name})`,
        detail: `ใช้ ${bpDef?.name || r.blueprintId} x${r.blueprintCount} + ${shardDef?.name || r.shardId} x${r.shardCount} + ${r.goldCost.toLocaleString()} Gold`,
      });
      const bpStages = idx.blueprintFirstClear[r.blueprintId];
      if (bpStages?.length) {
        sources.push({
          icon: '🗺️',
          label: `ด่านดรอปใบแปลน (${bpDef?.name || r.blueprintId})`,
          detail: `${bpStages.join(', ')} (First Clear)`,
        });
      }
    }

    for (const r of upgradedRecipes) {
      sources.push({
        icon: '💎',
        label: `เสริมโชคเลื่อนเกรดตอนหลอม (${r.name})`,
        detail: `โอกาส ${Math.round(r.gemUpgradeChance * 100)}% เลื่อนขั้นเป็นเกรด ${item.rarity} เมื่อใช้ ${r.gemUpgradeCost} Crystals`,
      });
    }

    if (item.defId === 'acc_bracelet_leather' || item.defId === 'acc_necklace_wood') {
      sources.push({
        icon: '🎁',
        label: 'ของขวัญเริ่มต้นผู้เล่นใหม่',
        detail: 'มอบให้เป็นอุปกรณ์พื้นฐานในคลังเมื่อเริ่มผจญภัย',
      });
    }

    if (sources.length === 0) {
      sources.push({
        icon: '🔨',
        label: 'เวิร์กช็อปและด่านผจญภัย',
        detail: `หลอมสร้างจากใบคราฟท์ Rank ${item.rarity} หรือกิจกรรมพิเศษ`,
      });
    }

    return sources;
  }

  /**
   * ดึงรายการแหล่งที่หาได้ของวัสดุตีบวก หินธาตุ ใบคราฟท์ และเศษวัตถุดิบ
   */
  public getMaterialSources(materialId: string): ItemSourceInfo[] {
    const idx = getStageDropIndex();
    const sources: ItemSourceInfo[] = [];

    if (materialId === 'enhance_stones') {
      sources.push({
        icon: '🌀',
        label: 'ดันเจี้ยน: เหมืองศิลาตีบวก & มนตรา (2 รอบ/วัน)',
        detail: 'การันตีดรอป 4–32 ชิ้น/รอบ ตามระดับความยาก Tier I–V (แพ้ไม่หักรอบ)',
      });
      sources.push({
        icon: '🗺️',
        label: `ด่านผจญภัย First Clear (${idx.enhanceFirstClearCount} ด่าน)`,
        detail: 'รางวัลผ่านครั้งแรกในบทที่ 2–4 (ด่านฟาร์มซ้ำบทหลักไม่ดรอปแล้ว)',
      });
      sources.push({
        icon: '♻️',
        label: 'เวิร์กช็อป (ย่อยสลายเครื่องประดับ)',
        detail: 'ได้ 2 / 5 / 10 / 20 ชิ้นตามเกรด B / A / S / SS (บวกโบนัสเพิ่มตามเลเวลตีบวก)',
      });
      return sources;
    }

    if (materialId === 'arcane_dust') {
      sources.push({
        icon: '🌀',
        label: 'ดันเจี้ยน: เหมืองศิลาตีบวก & มนตรา (2 รอบ/วัน)',
        detail: 'การันตีดรอป 8–70 ชิ้น/รอบ ตามระดับความยาก Tier I–V (แพ้ไม่หักรอบ)',
      });
      sources.push({
        icon: '🗺️',
        label: `ด่านผจญภัย First Clear (${idx.arcaneFirstClearCount} ด่าน)`,
        detail: 'รางวัลผ่านครั้งแรกในบทที่ 2–4 (ด่านฟาร์มซ้ำบทหลักไม่ดรอปแล้ว)',
      });
      sources.push({
        icon: '♻️',
        label: 'เวิร์กช็อป (ย่อยสลายเครื่องประดับ)',
        detail: 'ได้ 5 / 15 / 30 / 60 ชิ้นตามเกรด B / A / S / SS',
      });
      return sources;
    }

    if (materialId === 'enhance_luck_ore') {
      sources.push({
        icon: '🛒',
        label: 'ร้านค้าเสบียง (1,200 Gold • จำกัด 5 ชิ้น/วัน)',
        detail: 'แลกซื้อด้วยทองคำในแท็บเสบียงได้ทุกวัน',
      });
      sources.push({
        icon: '🌀',
        label: 'ดันเจี้ยน: เหมืองศิลาตีบวก & มนตรา (Tier IV–V)',
        detail: 'มีโอกาสดรอปเสริม 1–2 ชิ้น/รอบเมื่อพิชิตระดับสูง',
      });
      return sources;
    }

    if (materialId === 'enhance_protect_ore') {
      sources.push({
        icon: '🛒',
        label: 'ร้านค้าพรีเมียม (25 💎 • จำกัด 6 ชิ้น/สัปดาห์) & ตลาดมืด',
        detail: 'แลกซื้อด้วยคริสตัลในแท็บพรีเมียมหรือรอลดราคาในตลาดมืด',
      });
      sources.push({
        icon: '🌀',
        label: 'ดันเจี้ยนเหมืองศิลา Tier V & หอคอย/Boss Rush',
        detail: 'มีโอกาสดรอปในเหมืองศิลา Tier V (25%) และรางวัลกิจกรรมระดับสูง',
      });
      return sources;
    }

    if (materialId === 'enhance_transfer_stone') {
      sources.push({
        icon: '🛒',
        label: 'ร้านค้าพรีเมียม (40 💎 • จำกัด 5 ชิ้น/สัปดาห์) & ตลาดมืด',
        detail: 'ใช้โอนย้ายระดับตีบวกและมนตราทั้งหมด 100% ระหว่างอุปกรณ์ชนิดเดียวกัน (ใช้ 1–7 ก้อนตามระดับตีบวก)',
      });
      return sources;
    }

    if (materialId === 'wand_core') {
      sources.push({
        icon: '🧭',
        label: 'ศูนย์สำรวจ (ป่าโบราณ / ซากวิหารโบราณ)',
        detail: 'มีโอกาสดรอปเมื่อส่งทีมสัตว์เลี้ยงออกสำรวจ',
      });
      sources.push({
        icon: '🛒',
        label: 'ร้านค้าเสบียง (จำกัด 3 ชิ้น/วัน)',
        detail: 'แลกซื้อด้วยทองคำในแท็บเสบียง',
      });
      return sources;
    }

    if (materialId === 'conductor_crystal') {
      sources.push({
        icon: '🛒',
        label: 'ร้านค้าพรีเมียม (จำกัด 4 ชิ้น/สัปดาห์)',
        detail: 'แลกซื้อด้วยคริสตัลในแท็บพรีเมียม',
      });
      sources.push({
        icon: '🏰',
        label: 'หอคอยท้าทาย & Boss Rush',
        detail: 'ได้รับเป็นรางวัลพิเศษจากการไต่หอคอยและพิชิตบอส',
      });
      return sources;
    }

    if (materialId.startsWith('el_stone_')) {
      const el = materialId.replace('el_stone_', '');
      sources.push({
        icon: '🌀',
        label: 'ดันเจี้ยน: วิหารศิลาธาตุบรรพกาล (2 รอบ/วัน)',
        detail: 'หมุนเวียนครบทั้ง 11 ธาตุ + ไร้ธาตุ จ.–ส. และเปิดครบทุกธาตุในวันอาทิตย์ (ดรอป 1–8 ก้อน/รอบ)',
      });
      if (STARTER_ELEMENT_STONES.has(el)) {
        sources.push({
          icon: '🎁',
          label: 'คลังเริ่มต้นผู้เล่นใหม่',
          detail: 'มีมอบให้เบื้องต้นในคลังเพื่อปลดล็อกกระดานสกิลระยะแรก',
        });
      }
      return sources;
    }

    if (materialId.startsWith('bp_')) {
      const bpDef = ACCESSORY_BLUEPRINTS[materialId];
      const tier = bpDef?.tier || 'B';
      const refundRate = tier === 'SS' ? 40 : tier === 'S' ? 35 : tier === 'A' ? 30 : 25;
      const stages = idx.blueprintFirstClear[materialId];

      sources.push({
        icon: '🌀',
        label: `ดันเจี้ยน: หอแบบร่างโบราณ (Rank ${tier})`,
        detail: 'ดรอปใบคราฟท์ตามชั้นความยาก Tier I–V (จำกัด 2 รอบ/วัน)',
      });
      if (stages?.length) {
        sources.push({
          icon: '🏆',
          label: 'พิชิตด่านผจญภัยครั้งแรก (First Clear)',
          detail: stages.join(', '),
        });
      }
      if (STARTER_BLUEPRINTS.has(materialId)) {
        sources.push({
          icon: '🎁',
          label: 'คลังเริ่มต้นผู้เล่นใหม่',
          detail: 'ได้รับใบแปลนพื้นฐานติดตัวตั้งแต่เริ่มเกมสำหรับฝึกหลอมที่เวิร์กช็อป',
        });
      }
      sources.push({
        icon: '♻️',
        label: 'เวิร์กช็อป (คืนใบคราฟท์ & ย่อยสลาย)',
        detail: `โอกาสคืนใบคราฟท์ 20% เมื่อหลอมสร้าง หรือโอกาส ${refundRate}% เมื่อย่อยเครื่องประดับ Rank ${tier} ช่องเดียวกัน`,
      });
      return sources;
    }

    if (materialId.startsWith('shard_accessory_')) {
      const stages = idx.accessoryShardFirstClear[materialId];
      sources.push({
        icon: '🌀',
        label: 'ดันเจี้ยน: หอแบบร่างโบราณ (2 รอบ/วัน)',
        detail: 'การันตีดรอปเศษศิลาเครื่องประดับตามระดับ Tier I–V ทุกรอบที่ชนะ',
      });
      if (materialId === 'shard_accessory_b') {
        sources.push({
          icon: '🧭',
          label: 'ส่งออกสำรวจ: เหมืองแร่ทองคำร้าง',
          detail: 'ได้รับเศษศิลา B เพิ่มเติมทุกรอบสำรวจ (ประมาณ 2–8 ชิ้นตามระยะเวลา)',
        });
        sources.push({
          icon: '🏪',
          label: 'ร้านค้าเสบียง (จำกัด 2 แพ็ก/วัน)',
          detail: 'ซื้อเศษศิลา B ×5 ได้ด้วย 350 Gold (ระดับร้านค้า Rank 1+)',
        });
      } else if (materialId === 'shard_accessory_a') {
        sources.push({
          icon: '🧭',
          label: 'ส่งออกสำรวจ: เตาหลอมอาร์เคน',
          detail: 'ได้รับเศษผลึก A เพิ่มเติมทุกรอบสำรวจ (ประมาณ 2–8 ชิ้นตามระยะเวลา)',
        });
        sources.push({
          icon: '🏪',
          label: 'ร้านค้าเสบียง (จำกัด 2 แพ็ก/วัน)',
          detail: 'ซื้อเศษผลึก A ×5 ได้ด้วย 750 Gold (ระดับร้านค้า Rank 2+)',
        });
      } else if (materialId === 'shard_accessory_s') {
        sources.push({
          icon: '🧭',
          label: 'ส่งออกสำรวจ: ซากโบราณสถานลึกลับ (ปลดล็อกด่าน 4-10)',
          detail: 'ได้รับเศษแกนเทวะ S เพิ่มเติมต่อรอบสำรวจ (ประมาณ 6–12 ชิ้น/วัน)',
        });
        sources.push({
          icon: '🏪',
          label: 'ร้านค้าเสบียง (จำกัด 2 แพ็ก/วัน)',
          detail: 'ซื้อเศษแกนเทวะ S ×5 ได้ด้วย 1,600 Gold (ระดับร้านค้า Rank 3+)',
        });
      }
      if (stages?.length) {
        sources.push({
          icon: '🗺️',
          label: 'ด่านผจญภัย First Clear',
          detail: stages.join(', '),
        });
      }
      if (materialId === 'shard_accessory_b') {
        sources.push({
          icon: '♻️',
          label: 'ย่อยสลายเครื่องประดับเกรด B (และของขวัญเริ่มต้น x30)',
          detail: 'ได้ 3+ ชิ้นต่อการย่อยเครื่องประดับ Rank B 1 ชิ้นที่เวิร์กช็อป',
        });
      } else if (materialId === 'shard_accessory_a') {
        sources.push({
          icon: '♻️',
          label: 'ย่อยสลายเครื่องประดับเกรด A (และของขวัญเริ่มต้น x20)',
          detail: 'ได้ 6+ ชิ้นต่อการย่อยเครื่องประดับ Rank A 1 ชิ้นที่เวิร์กช็อป',
        });
      } else if (materialId === 'shard_accessory_s') {
        sources.push({
          icon: '♻️',
          label: 'ย่อยสลายเครื่องประดับเกรด S / SS',
          detail: 'ได้ 12+ ชิ้นจากเกรด S และ 20+ ชิ้นจากเกรด SS ต่อชิ้นที่เวิร์กช็อป',
        });
      }
      return sources;
    }

    return [{
      icon: '🗺️',
      label: 'ด่านผจญภัยและเวิร์กช็อป',
      detail: 'ได้รับจากการผ่านด่านผจญภัยและการจัดการอุปกรณ์ในเวิร์กช็อป',
    }];
  }

  /**
   * ดึงรายการแหล่งที่หาได้ของเศษวิญญาณสัตว์เลี้ยงแต่ละตัว
   */
  public getShardSources(heroId: string): ItemSourceInfo[] {
    const idx = getStageDropIndex();
    const sources: ItemSourceInfo[] = [];
    const hero = getAllHeroes().find(h => h.id === heroId);
    const rarity = (hero?.rarity || 'B') as keyof typeof SHARDS_PER_DUPLICATE;
    const dupShards = SHARDS_PER_DUPLICATE[rarity] || 10;

    const stages = idx.heroShardFirstClear[heroId];
    if (stages?.length) {
      sources.push({
        icon: '🏆',
        label: 'พิชิตด่านบอส/มินิบอส (First Clear)',
        detail: stages.join(', '),
      });
    }

    const eggSourcesByRarity: Record<keyof typeof SHARDS_PER_DUPLICATE, string> = {
      B: 'ไข่สัตว์ป่าธรรมดา (Normal Egg — โอกาส 80%)',
      A: 'ไข่สัตว์ป่าธรรมดา (18%) และ ไข่ทองคำพงไพร (55%)',
      S: 'ไข่ทองคำพงไพร (35%), ไข่มายา (70%) และ ไข่ธรรมดา (2%)',
      SS: 'ไข่ทองคำพงไพร (10% / การันตี Pity 30 ฟอง) และ ไข่มายาในตำนาน (30%)',
    };

    sources.push({
      icon: '🌀',
      label: `ดันเจี้ยน: แท่นศิลาบอสวิญญาณ (เศษสุ่ม & เศษเลือกตัวได้ Rank ${rarity})`,
      detail: 'ดรอปเศษสัตว์สุ่มตามบอสประจำวัน พร้อมเศษวิญญาณบริสุทธิ์แบบเลือกแปลงให้ตัวใดก็ได้ 1:1',
    });

    sources.push({
      icon: '🥚',
      label: `ตู้ฟักไข่ (เมื่อสุ่มได้ซ้ำรับ +${dupShards} ชิ้น)`,
      detail: `มีโอกาสฟักได้จาก ${eggSourcesByRarity[rarity]}`,
    });

    return sources;
  }

  /**
   * ดึงรายการแหล่งที่หาได้ของเสบียงและไข่แต่ละชนิด
   */
  public getConsumableSources(consumableId: string): ItemSourceInfo[] {
    const idx = getStageDropIndex();
    switch (consumableId) {
      case 'gold':
        return [
          { icon: '🗺️', label: 'ด่านผจญภัย (First Clear & ฟาร์มซ้ำ)', detail: 'ได้รับเหรียญทองทุกด่านในบทที่ 1–3 ทั้งการผ่านครั้งแรกและฟาร์มซ้ำ' },
          { icon: '♻️', label: 'เวิร์กช็อป (ย่อยสลายเครื่องประดับ)', detail: 'ได้ 60–1,200+ Gold ต่อชิ้นตามเกรด B–SS และระดับตีบวก' },
          { icon: '📖', label: 'สมุดสะสมสัตว์เลี้ยง (Codex)', detail: 'รางวัลวิจัยรายตัว, เซ็ตสายสัมพันธ์ และโบนัสเลเวล Codex' },
        ];
      case 'crystals':
        return [
          { icon: '🏆', label: 'พิชิตด่านผจญภัยครั้งแรก (First Clear)', detail: 'ได้รับคริสตัลทุกด่านเมื่อผ่านครั้งแรก (โดยเฉพาะด่านบอส)' },
          { icon: '📖', label: 'สมุดสะสมสัตว์เลี้ยง (Codex & Research)', detail: 'รางวัลอัปเลเวล Codex, รางวัลวิจัยระดับ 1–3 และเซ็ตสายสัมพันธ์' },
        ];
      case 'food':
        return [
          { icon: '🗺️', label: 'ด่านผจญภัย (First Clear & ฟาร์มซ้ำ)', detail: 'ได้รับเสบียงทุกด่านในบทที่ 1–3 ทั้งครั้งแรกและฟาร์มซ้ำ (พร้อมแจกเริ่มต้น 800)' },
        ];
      case 'warmth':
        return [
          { icon: '🏆', label: 'ด่านผจญภัย (First Clear)', detail: 'ได้รับพลังอบอุ่นจากการผ่านด่านใหม่ครั้งแรกในทุกบท' },
          { icon: '📖', label: 'สมุดสะสมสัตว์เลี้ยง (Codex Mastery)', detail: 'รางวัลเลื่อนระดับ Codex Mastery Lv.5 (+30), Lv.12 (+50) และ Lv.18 (+80)' },
        ];
      case 'normal_eggs':
        return [
          { icon: '🗺️', label: 'ด่านผจญภัย First Clear', detail: `${idx.eggFirstClear.normal.join(', ')} (พร้อมแจกเริ่มต้น 2 ฟอง)` },
        ];
      case 'gold_eggs':
        return [
          { icon: '👑', label: 'พิชิตมินิบอส & บอสใหญ่ (First Clear)', detail: `${idx.eggFirstClear.gold.join(', ')} (พร้อมแจกเริ่มต้น 1 ฟอง)` },
          { icon: '📖', label: 'สมุดสะสมสัตว์เลี้ยง (Codex Mastery)', detail: 'รางวัลเมื่ออัปถึง Codex Mastery Lv.10 (+2 ฟอง) และ Lv.15 (+2 ฟอง)' },
        ];
      case 'mythic_eggs':
        return [
          { icon: '📖', label: 'รางวัลสูงสุดสมุดสะสมสัตว์เลี้ยง (Codex Mastery Lv.20)', detail: 'ปลดล็อกตำแหน่งปราชญ์แห่งสัตว์โลกสูงสุดเพื่อรับไข่มายาในตำนาน 1 ฟอง' },
        ];
      default:
        return [
          { icon: '🗺️', label: 'ด่านผจญภัยและสมุดสะสม', detail: 'ได้รับจากการผจญภัยในด่านต่างๆ และรางวัลความสำเร็จ' },
        ];
    }
  }
}

export const storageManager = StorageManager.getInstance();
