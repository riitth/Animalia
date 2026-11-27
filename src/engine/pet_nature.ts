/**
 * Pet & Enemy Nature System (ระบบนิสัยสัตว์เลี้ยง & นิสัยศัตรู)
 *
 * หลักการออกแบบ:
 * - Positive Asymmetric Trade-off: เพิ่มค่าเด่น (+7%..+10%) ลดค่าด้อยเพียงเล็กน้อย (-3%..-4%)
 *   เพื่อไม่ให้สัตว์ที่เพิ่งฟักจากไข่รู้สึกพิการ แต่หากวิจัยจนตรงสายจะเก่งและมีเอกลักษณ์ชัดเจน
 * - ผูกเข้ากับ Smart Combat AI (ปรับน้ำหนักโอกาสสกิล/เป้าหมายเล็กน้อยให้สัตว์มีบุคลิกจริงในสนามรบ)
 * - 12 นิสัยสำหรับสัตว์เลี้ยงผู้เล่น (สุ่มติดตัวตั้งแต่เปิดไข่ และวิจัยปรับนิสัยได้ในห้องวิจัย Lv.3+/Lv.5)
 * - 4 นิสัยพิเศษเฉพาะบอสใหญ่ (Apex Boss Temperaments) ที่มีทั้งความน่าเกรงขามและช่องโหว่ให้ผู้เล่นแก้ทาง
 */

export type NatureCategory = 'offense' | 'defense' | 'speed_control' | 'support' | 'balanced' | 'apex_boss';

export type PlayerPetNatureId =
  | 'ferocious'     // ก้าวร้าว
  | 'reckless'      // มุทะลุ
  | 'ruthless'      // เลือดเย็น
  | 'steadfast'     // แน่วแน่
  | 'resilient'     // อดทน
  | 'valiant'       // กล้าหาญ
  | 'nimble'        // ปราดเปรียว
  | 'cunning'       // เจ้าเล่ห์
  | 'astute'        // รอบคอบ
  | 'compassionate' // อ่อนโยน
  | 'devoted'       // เปี่ยมศรัทธา
  | 'composed';     // สุขุม (สมดุล)

export type ApexBossNatureId =
  | 'apex_frenzied' // กระหายเลือดมลทิน
  | 'apex_bastion'  // ปราการทรราช
  | 'apex_schemer'  // จอมบงการสุญญากาศ
  | 'apex_tempest'; // พายุคลั่งไร้ปรานี

export type PetNatureId = PlayerPetNatureId | ApexBossNatureId;

export type ResearchFocusCategory = 'offense' | 'defense' | 'speed_control' | 'support';

export interface NatureStatMods {
  atkPct?: number;         // เช่น +0.08 = +8%, -0.03 = -3%
  defPct?: number;
  maxHpPct?: number;
  spdPct?: number;
  maxSpPct?: number;
  criFlat?: number;        // แต้ม % ตรง เช่น +6, -3
  fleeFlat?: number;       // แต้มตรง เช่น +4, -3
  hitFlat?: number;        // แต้มตรง เช่น +7
  abFlat?: number;         // แต้ม % ตรง เช่น +4
  blockFlat?: number;      // แต้ม % ตรง เช่น +5, -3
  healShieldPct?: number;  // เช่น +0.10 = ฮีลและโล่แรงขึ้น +10%
  statusChancePct?: number;// เช่น +0.05 = โอกาสติดสถานะศัตรู +5%
}

export interface NatureAiBehaviorMods {
  damageSkillMult?: number;     // ตัวคูณน้ำหนักสกิลดาเมจ (เช่น 1.08)
  defenseSkillMult?: number;    // ตัวคูณน้ำหนักสกิลโล่/ป้องกัน (เช่น 1.08)
  debuffSkillMult?: number;     // ตัวคูณน้ำหนักสกิลดีบัฟ/ควบคุม (เช่น 1.08)
  supportSkillMult?: number;    // ตัวคูณน้ำหนักสกิลล้างดีบัฟ/บัฟหมู่ (เช่น 1.08)
  finisherBonusMult?: number;   // โบนัสเพิ่มเติมเมื่อศัตรูเลือดน้อย (เช่น 1.10)
  tankPeelMult?: number;        // โบนัสเพิ่มเติมเมื่อเพื่อนเลือดน้อย (เช่น 1.10)
  lowHpDefThreshold?: number;   // เกณฑ์ HP สำหรับกางเกราะรับมือตัวเอง (เช่น 0.40)
  healMissingDelta?: number;    // ปรับเกณฑ์ฮีลเร็วขึ้น (เช่น -0.05 => ฮีลตั้งแต่ HP < 70%)
  executeTargetBonus?: number;  // เพิ่มโอกาสเล็งเป้าเลือดน้อย/ซัพพอร์ต (เช่น +0.08)
  smartSwapHpBonus?: number;    // เพิ่มเกณฑ์ HP สลับตัวหนีตายใน 1v1 (เช่น +0.05)
}

export interface PetNatureDefinition {
  id: PetNatureId;
  name: string;
  nameEn: string;
  icon: string;
  category: NatureCategory;
  isBossOnly: boolean;
  upsideText: string;
  downsideText: string;
  aiHintText: string;
  counterTip?: string; // เคล็ดลับแก้ทางสำหรับบอส
  stats: NatureStatMods;
  ai: NatureAiBehaviorMods;
}

export const RESEARCH_FOCUS_CATEGORIES: readonly {
  id: ResearchFocusCategory;
  icon: string;
  label: string;
  shortDesc: string;
}[] = [
  { id: 'offense', icon: '⚔️', label: 'สายรุก', shortDesc: 'ก้าวร้าว • มุทะลุ • เลือดเย็น' },
  { id: 'defense', icon: '🛡️', label: 'สายปราการ', shortDesc: 'แน่วแน่ • อดทน • กล้าหาญ' },
  { id: 'speed_control', icon: '🌪️', label: 'ความเร็ว·ควบคุม', shortDesc: 'ปราดเปรียว • เจ้าเล่ห์ • รอบคอบ' },
  { id: 'support', icon: '💚', label: 'สายสนับสนุน', shortDesc: 'อ่อนโยน • เปี่ยมศรัทธา' },
] as const;

export const PET_NATURES: Record<PetNatureId, PetNatureDefinition> = {
  // === ⚔️ สายรุก (Offense) ===
  ferocious: {
    id: 'ferocious',
    name: 'ก้าวร้าว',
    nameEn: 'Ferocious',
    icon: '🔥',
    category: 'offense',
    isBossOnly: false,
    upsideText: 'ATK +8%, เจาะเกราะ +4%',
    downsideText: 'DEF -3%',
    aiHintText: 'ชอบออกสกิลโจมตีมากขึ้น (×1.08)',
    stats: { atkPct: 0.08, abFlat: 4, defPct: -0.03 },
    ai: { damageSkillMult: 1.08 },
  },
  reckless: {
    id: 'reckless',
    name: 'มุทะลุ',
    nameEn: 'Reckless',
    icon: '⚡',
    category: 'offense',
    isBossOnly: false,
    upsideText: 'ATK +10%',
    downsideText: 'DEF -3%, Block -3%',
    aiHintText: 'เน้นท่าตัวคูณแรงเมื่อศัตรูใกล้ตาย (×1.10)',
    stats: { atkPct: 0.10, defPct: -0.03, blockFlat: -3 },
    ai: { finisherBonusMult: 1.10 },
  },
  ruthless: {
    id: 'ruthless',
    name: 'เลือดเย็น',
    nameEn: 'Ruthless',
    icon: '🗡️',
    category: 'offense',
    isBossOnly: false,
    upsideText: 'CRI +6%, ATK +4%',
    downsideText: 'Max HP -3%',
    aiHintText: 'เพ่งเล็งเป้าหมายเลือดน้อย/ซัพพอร์ตบ่อยขึ้น (+8%)',
    stats: { criFlat: 6, atkPct: 0.04, maxHpPct: -0.03 },
    ai: { executeTargetBonus: 0.08 },
  },

  // === 🛡️ สายปราการ (Defense) ===
  steadfast: {
    id: 'steadfast',
    name: 'แน่วแน่',
    nameEn: 'Steadfast',
    icon: '🪨',
    category: 'defense',
    isBossOnly: false,
    upsideText: 'DEF +9%, Block +5%',
    downsideText: 'SPD -3%',
    aiHintText: 'ชอบกางโล่และสกิลป้องกันมากขึ้น (×1.08)',
    stats: { defPct: 0.09, blockFlat: 5, spdPct: -0.03 },
    ai: { defenseSkillMult: 1.08 },
  },
  resilient: {
    id: 'resilient',
    name: 'อดทน',
    nameEn: 'Resilient',
    icon: '🌳',
    category: 'defense',
    isBossOnly: false,
    upsideText: 'Max HP +9%',
    downsideText: 'ATK -3%',
    aiHintText: 'กางเกราะรับมือตัวเองไวขึ้น (HP < 40%)',
    stats: { maxHpPct: 0.09, atkPct: -0.03 },
    ai: { lowHpDefThreshold: 0.40 },
  },
  valiant: {
    id: 'valiant',
    name: 'กล้าหาญ',
    nameEn: 'Valiant',
    icon: '🦁',
    category: 'defense',
    isBossOnly: false,
    upsideText: 'DEF +6%, ATK +4%',
    downsideText: 'FLEE -3',
    aiHintText: 'เร่งใช้สกิลยั่วยุ/คุ้มกันเพื่อนเมื่อทีมเจ็บ (×1.10)',
    stats: { defPct: 0.06, atkPct: 0.04, fleeFlat: -3 },
    ai: { tankPeelMult: 1.10 },
  },

  // === 🌪️ สายความเร็ว & ควบคุม (Speed & Control) ===
  nimble: {
    id: 'nimble',
    name: 'ปราดเปรียว',
    nameEn: 'Nimble',
    icon: '💨',
    category: 'speed_control',
    isBossOnly: false,
    upsideText: 'SPD +7%, FLEE +4',
    downsideText: 'Max HP -3%',
    aiHintText: 'ไหวตัวสลับหนีตายใน 1v1 ไวขึ้น',
    stats: { spdPct: 0.07, fleeFlat: 4, maxHpPct: -0.03 },
    ai: { smartSwapHpBonus: 0.05 },
  },
  cunning: {
    id: 'cunning',
    name: 'เจ้าเล่ห์',
    nameEn: 'Cunning',
    icon: '🦊',
    category: 'speed_control',
    isBossOnly: false,
    upsideText: 'HIT +7, ติดสถานะ +5%',
    downsideText: 'ATK -3%',
    aiHintText: 'ชอบใช้สกิลดีบัฟและควบคุมศัตรู (×1.08)',
    stats: { hitFlat: 7, statusChancePct: 0.05, atkPct: -0.03 },
    ai: { debuffSkillMult: 1.08 },
  },
  astute: {
    id: 'astute',
    name: 'รอบคอบ',
    nameEn: 'Astute',
    icon: '🔮',
    category: 'speed_control',
    isBossOnly: false,
    upsideText: 'Max SP +12%, HIT +4',
    downsideText: 'CRI -3%',
    aiHintText: 'สำรอง SP หมุนสกิลใหญ่ได้ต่อเนื่อง',
    stats: { maxSpPct: 0.12, hitFlat: 4, criFlat: -3 },
    ai: {},
  },

  // === 💚 สายสนับสนุน (Support) ===
  compassionate: {
    id: 'compassionate',
    name: 'อ่อนโยน',
    nameEn: 'Compassionate',
    icon: '🌸',
    category: 'support',
    isBossOnly: false,
    upsideText: 'ฮีล/โล่ +10%',
    downsideText: 'ATK -4%',
    aiHintText: 'เริ่มเร่งฮีลเพื่อนเร็วขึ้น (+5% เกณฑ์ HP)',
    stats: { healShieldPct: 0.10, atkPct: -0.04 },
    ai: { healMissingDelta: -0.05 },
  },
  devoted: {
    id: 'devoted',
    name: 'เปี่ยมศรัทธา',
    nameEn: 'Devoted',
    icon: '✨',
    category: 'support',
    isBossOnly: false,
    upsideText: 'Max HP +5%, Max SP +10%',
    downsideText: 'CRI -3%',
    aiHintText: 'ชอบใช้สกิลล้างดีบัฟและบัฟหมู่ (×1.08)',
    stats: { maxHpPct: 0.05, maxSpPct: 0.10, criFlat: -3 },
    ai: { supportSkillMult: 1.08 },
  },

  // === ⚖️ สายสมดุล (Balanced) ===
  composed: {
    id: 'composed',
    name: 'สุขุม',
    nameEn: 'Composed',
    icon: '🌿',
    category: 'balanced',
    isBossOnly: false,
    upsideText: 'ATK +2%, DEF +2%, HP +2%',
    downsideText: 'ไม่มีข้อเสีย',
    aiHintText: 'พฤติกรรมสมดุลมาตรฐานทุกสถานการณ์',
    stats: { atkPct: 0.02, defPct: 0.02, maxHpPct: 0.02 },
    ai: {},
  },

  // === 👑 นิสัยพิเศษเฉพาะบอสใหญ่ (Apex Boss Temperaments) ===
  apex_frenzied: {
    id: 'apex_frenzied',
    name: 'กระหายเลือดมลทิน',
    nameEn: 'Frenzied Apex',
    icon: '🩸',
    category: 'apex_boss',
    isBossOnly: true,
    upsideText: 'ATK +10%, CRI +5%',
    downsideText: 'DEF -5%',
    aiHintText: 'บุกดุและเพ่งเล็งตัวเลือดน้อยหนักขึ้น',
    counterTip: 'ปรับแผน 🛡️ ตั้งรับ หรือระดมยิงสวนเกราะบอสที่บางลง',
    stats: { atkPct: 0.10, criFlat: 5, defPct: -0.05 },
    ai: { damageSkillMult: 1.12, executeTargetBonus: 0.10 },
  },
  apex_bastion: {
    id: 'apex_bastion',
    name: 'ปราการทรราช',
    nameEn: 'Tyrant Bastion',
    icon: '🗿',
    category: 'apex_boss',
    isBossOnly: true,
    upsideText: 'DEF +12%, Block +8%',
    downsideText: 'SPD -6%',
    aiHintText: 'กางเกราะ/บัฟถึกถี่ขึ้น แต่ออกตัวช้า',
    counterTip: 'ใช้สกิลเจาะเกราะ (AB), พิษ·เผาไหม้ (DoT) และตัดเกจก่อนบอสได้เทิร์น',
    stats: { defPct: 0.12, blockFlat: 8, spdPct: -0.06 },
    ai: { defenseSkillMult: 1.15 },
  },
  apex_schemer: {
    id: 'apex_schemer',
    name: 'จอมบงการสุญญากาศ',
    nameEn: 'Void Schemer',
    icon: '👁️',
    category: 'apex_boss',
    isBossOnly: true,
    upsideText: 'ติดสถานะ +8%, HIT +8, SP +15%',
    downsideText: 'Max HP -4%',
    aiHintText: 'ร่ายดีบัฟและสกิลควบคุมถี่และแม่นขึ้น',
    counterTip: 'พกสกิล Cleanse ล้างดีบัฟ + ปรับแผน ⚔️ บุกทะลวง เบิร์สต์เลือดบอส',
    stats: { statusChancePct: 0.08, hitFlat: 8, maxSpPct: 0.15, maxHpPct: -0.04 },
    ai: { debuffSkillMult: 1.15 },
  },
  apex_tempest: {
    id: 'apex_tempest',
    name: 'พายุคลั่งไร้ปรานี',
    nameEn: 'Relentless Tempest',
    icon: '🌪️',
    category: 'apex_boss',
    isBossOnly: true,
    upsideText: 'SPD +8%, ATK +6%',
    downsideText: 'FLEE -6, Block -4%',
    aiHintText: 'เปิดฉากโจมตีก่อนและรัวสกิลไว',
    counterTip: 'บอสหลบและบล็อกแย่ลง ใช้สกิลตัวคูณแรงสวนกลับได้เต็มเม็ดเต็มหน่วย',
    stats: { spdPct: 0.08, atkPct: 0.06, fleeFlat: -6, blockFlat: -4 },
    ai: { damageSkillMult: 1.10 },
  },
};

export const PLAYER_NATURE_IDS: readonly PlayerPetNatureId[] = [
  'ferocious',
  'reckless',
  'ruthless',
  'steadfast',
  'resilient',
  'valiant',
  'nimble',
  'cunning',
  'astute',
  'compassionate',
  'devoted',
  'composed',
] as const;

export const APEX_BOSS_NATURE_IDS: readonly ApexBossNatureId[] = [
  'apex_frenzied',
  'apex_bastion',
  'apex_schemer',
  'apex_tempest',
] as const;

export function isValidPetNatureId(id: unknown): id is PetNatureId {
  return typeof id === 'string' && id in PET_NATURES;
}

export function isValidPlayerNatureId(id: unknown): id is PlayerPetNatureId {
  return typeof id === 'string' && (PLAYER_NATURE_IDS as readonly string[]).includes(id);
}

export function getPetNatureDef(id?: PetNatureId | null): PetNatureDefinition {
  if (id && PET_NATURES[id]) return PET_NATURES[id];
  return PET_NATURES.composed;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** สุ่มนิสัยเริ่มต้นแบบคงที่สำหรับสัตว์ที่มีอยู่เดิมในเซฟเก่า (Migration) */
export function getDeterministicInitialNature(heroId: string): PlayerPetNatureId {
  const idx = hashSeed(`animalia_init_nature_${heroId}`) % PLAYER_NATURE_IDS.length;
  return PLAYER_NATURE_IDS[idx];
}

/**
 * สุ่มนิสัยสัตว์เลี้ยงใหม่ (ใช้ตอนฟักไข่ และตอนวิจัยปรับนิสัย)
 * - หากระบุ excludeId: การันตีไม่ซ้ำนิสัยเดิม 100%
 * - หากระบุ focusCategory (ปลดล็อกที่วิจัยสายพันธุ์ Lv.5): โอกาส 70% ตกในหมวดที่เลือก!
 */
export function rollRandomPetNature(
  options: {
    excludeId?: PlayerPetNatureId | null;
    focusCategory?: ResearchFocusCategory | null;
    rng?: () => number;
  } = {}
): PlayerPetNatureId {
  const rng = options.rng ?? Math.random;
  const pool = PLAYER_NATURE_IDS.filter(id => id !== options.excludeId);
  if (pool.length === 0) return 'composed';

  if (options.focusCategory) {
    const focused = pool.filter(id => PET_NATURES[id].category === options.focusCategory);
    const others = pool.filter(id => PET_NATURES[id].category !== options.focusCategory);
    if (focused.length > 0 && (others.length === 0 || rng() < 0.70)) {
      return focused[Math.floor(rng() * focused.length)];
    }
    if (others.length > 0) {
      return others[Math.floor(rng() * others.length)];
    }
  }

  return pool[Math.floor(rng() * pool.length)];
}

/**
 * กำหนดนิสัยให้ศัตรูตามโหมดและบท:
 * - Campaign Normal บทที่ 1-2: 🌿 สุขุม (ไม่ซับซ้อนสำหรับผู้เล่นใหม่)
 * - Campaign Normal บทที่ 3-10: นิสัยคงที่ตามบทบาท (ด่าน X-10 บอสใหญ่ได้ 👑 Apex Boss Nature)
 * - Campaign Hard Mode: ลูกสมุนได้นิสัยตรงสาย • มินิบอส/บอส (X-5, X-10) ได้ 👑 Apex Boss Nature
 * - Tower / Dungeon / Boss Rush: หมุนเวียนตามชั้น/วัน + บอสใหญ่ได้ 👑 Apex Boss Nature
 */
export function resolveEnemyNatureId(params: {
  heroId: string;
  role?: string;
  mode: 'campaign' | 'tower' | 'dungeon' | 'boss_rush';
  chapter?: number;
  stageNumber?: number;
  isBoss?: boolean;
  isMiniBoss?: boolean;
  difficulty?: 'normal' | 'hard';
  floorOrTier?: number;
  daySeed?: string;
}): PetNatureId {
  const role = params.role || 'Striker';

  // เนื้อเรื่องโหมดปกติ บทที่ 1-2: คงที่ที่ สุขุม เพื่อให้ผู้เล่นใหม่เรียนรู้ระบบหลักก่อน
  if (params.mode === 'campaign' && params.difficulty !== 'hard' && (params.chapter ?? 1) <= 2) {
    return 'composed';
  }

  // บอสใหญ่ได้ 👑 Apex Boss Temperament
  const useApexBoss =
    params.mode === 'boss_rush' ||
    (params.mode === 'campaign' &&
      (params.difficulty === 'hard'
        ? Boolean(params.isBoss || params.isMiniBoss || params.stageNumber === 5 || params.stageNumber === 10)
        : Boolean((params.isBoss || params.stageNumber === 10) && (params.chapter ?? 1) >= 3))) ||
    (params.mode === 'tower' && Boolean(params.isBoss)) ||
    (params.mode === 'dungeon' && Boolean(params.isBoss) && (params.floorOrTier ?? 1) >= 3);

  if (useApexBoss) {
    if (role === 'Tank') return 'apex_bastion';
    if (role === 'Controller' || role === 'Supporter') return 'apex_schemer';
    if (role === 'Assassin') return 'apex_tempest';
    const seedKey = `${params.mode}_${params.heroId}_${params.chapter ?? 0}_${params.stageNumber ?? 0}_${params.floorOrTier ?? 0}`;
    return APEX_BOSS_NATURE_IDS[hashSeed(seedKey) % APEX_BOSS_NATURE_IDS.length];
  }

  // ศัตรูทั่วไปตามบทบาท (Deterministic ในเนื้อเรื่อง • หมุนเวียนในดันเจี้ยน/หอคอย)
  const rolePools: Record<string, PlayerPetNatureId[]> = {
    Striker: ['ferocious', 'reckless', 'valiant'],
    Assassin: ['ruthless', 'nimble', 'ferocious'],
    Tank: ['steadfast', 'resilient', 'valiant'],
    Controller: ['cunning', 'astute', 'nimble'],
    Supporter: ['compassionate', 'devoted', 'astute'],
  };
  const pool = rolePools[role] || ['ferocious', 'steadfast', 'cunning', 'composed'];
  const seedStr =
    params.mode === 'campaign'
      ? `camp_${params.chapter ?? 1}_${params.stageNumber ?? 1}_${params.heroId}`
      : `${params.mode}_${params.daySeed || 'fixed'}_${params.floorOrTier ?? 1}_${params.heroId}`;
  return pool[hashSeed(seedStr) % pool.length];
}

export const NATURE_MAX_LEVEL = 5;

/** ตัวคูณด้านบวกและด้านลบตามเลเวลนิสัย (Lv.1..5) */
export function getNatureLevelMultipliers(natureLevel = 1): {
  level: number;
  upsideMult: number;
  downsideMult: number;
} {
  const lv = Math.max(1, Math.min(NATURE_MAX_LEVEL, Math.floor(natureLevel || 1)));
  const upsideMult = 1 + (lv - 1) * 0.15; // 1.00, 1.15, 1.30, 1.45, 1.60
  const downsideMult = lv >= 5 ? 0.67 : lv === 4 ? 0.84 : 1.0;
  return { level: lv, upsideMult, downsideMult };
}

/** คำนวณสเตตัสนิสัยที่ปรับสเกลตามเลเวลนิสัยแล้ว (Lv.1..5) */
export function getScaledNatureStats(natureId?: PetNatureId | null, natureLevel = 1): NatureStatMods {
  const def = getPetNatureDef(natureId);
  const { upsideMult, downsideMult } = getNatureLevelMultipliers(natureLevel);
  const scaleVal = (v?: number, isPct = true): number | undefined => {
    if (v === undefined || v === 0) return v;
    const mult = v > 0 ? upsideMult : downsideMult;
    const raw = v * mult;
    return isPct ? Math.round(raw * 1000) / 1000 : Math.round(raw);
  };
  const s = def.stats;
  return {
    atkPct: scaleVal(s.atkPct, true),
    defPct: scaleVal(s.defPct, true),
    maxHpPct: scaleVal(s.maxHpPct, true),
    spdPct: scaleVal(s.spdPct, true),
    maxSpPct: scaleVal(s.maxSpPct, true),
    criFlat: scaleVal(s.criFlat, false),
    fleeFlat: scaleVal(s.fleeFlat, false),
    hitFlat: scaleVal(s.hitFlat, false),
    abFlat: scaleVal(s.abFlat, false),
    blockFlat: scaleVal(s.blockFlat, false),
    healShieldPct: scaleVal(s.healShieldPct, true),
    statusChancePct: scaleVal(s.statusChancePct, true),
  };
}

/** สร้างข้อความสรุปค่าบวก/ลบที่ปรับสเกลตามเลเวลนิสัยแล้ว */
export function formatScaledNatureLines(natureId?: PetNatureId | null, natureLevel = 1): {
  upsideText: string;
  downsideText: string;
} {
  const def = getPetNatureDef(natureId);
  const lv = Math.max(1, Math.min(NATURE_MAX_LEVEL, Math.floor(natureLevel || 1)));
  if (lv <= 1) {
    return { upsideText: def.upsideText, downsideText: def.downsideText };
  }
  const s = getScaledNatureStats(natureId, lv);
  const ups: string[] = [];
  const downs: string[] = [];
  const pushPct = (label: string, val?: number) => {
    if (!val) return;
    const pct = Math.round(Math.abs(val) * 1000) / 10;
    const str = `${label} ${val > 0 ? '+' : '-'}${pct}%`;
    if (val > 0) ups.push(str);
    else downs.push(str);
  };
  const pushFlat = (label: string, val?: number, suffix = '') => {
    if (!val) return;
    const str = `${label} ${val > 0 ? '+' : '-'}${Math.abs(val)}${suffix}`;
    if (val > 0) ups.push(str);
    else downs.push(str);
  };
  pushPct('ATK', s.atkPct);
  pushPct('DEF', s.defPct);
  pushPct('Max HP', s.maxHpPct);
  pushPct('SPD', s.spdPct);
  pushPct('Max SP', s.maxSpPct);
  pushFlat('CRI', s.criFlat, '%');
  pushFlat('FLEE', s.fleeFlat);
  pushFlat('HIT', s.hitFlat);
  pushFlat('เจาะเกราะ', s.abFlat, '%');
  pushFlat('Block', s.blockFlat, '%');
  pushPct('ฮีล/โล่', s.healShieldPct);
  pushPct('ติดสถานะ', s.statusChancePct);
  return {
    upsideText: ups.length > 0 ? ups.join(', ') : def.upsideText,
    downsideText: downs.length > 0 ? downs.join(', ') : 'ไม่มีข้อเสีย',
  };
}

/**
 * นำผลสเตตัสของนิสัยไปปรับค่าพื้นฐานของนักสู้ในสนามรบ (ใช้ร่วมกันทั้ง 1v1 และ 2v2/3v3)
 */
export function applyNatureStatsToFighter<
  T extends {
    hp: number;
    sp: number;
    baseStats: {
      maxHp: number;
      atk: number;
      def: number;
      spd: number;
      maxSp: number;
      cri: number;
      flee: number;
      hit: number;
      ab: number;
      block: number;
    };
    natureId?: PetNatureId;
    natureLevel?: number;
    natureHealShieldMult?: number;
    natureStatusChanceBonus?: number;
  }
>(fighter: T, natureId?: PetNatureId | null, natureLevel = 1): void {
  const def = getPetNatureDef(natureId);
  const lv = Math.max(1, Math.min(NATURE_MAX_LEVEL, Math.floor(natureLevel || 1)));
  const s = getScaledNatureStats(def.id, lv);
  fighter.natureId = def.id;
  fighter.natureLevel = lv;

  if (s.maxHpPct) {
    fighter.baseStats.maxHp = Math.max(1, Math.round(fighter.baseStats.maxHp * (1 + s.maxHpPct)));
    fighter.hp = fighter.baseStats.maxHp;
  }
  if (s.atkPct) {
    fighter.baseStats.atk = Math.max(1, Math.round(fighter.baseStats.atk * (1 + s.atkPct)));
  }
  if (s.defPct) {
    fighter.baseStats.def = Math.max(1, Math.round(fighter.baseStats.def * (1 + s.defPct)));
  }
  if (s.spdPct) {
    fighter.baseStats.spd = Math.max(1, Math.round(fighter.baseStats.spd * (1 + s.spdPct)));
  }
  if (s.maxSpPct) {
    fighter.baseStats.maxSp = Math.max(10, Math.round(fighter.baseStats.maxSp * (1 + s.maxSpPct)));
    fighter.sp = fighter.baseStats.maxSp;
  }
  if (s.criFlat) {
    fighter.baseStats.cri = Math.max(0, fighter.baseStats.cri + s.criFlat);
  }
  if (s.fleeFlat) {
    fighter.baseStats.flee = Math.max(0, fighter.baseStats.flee + s.fleeFlat);
  }
  if (s.hitFlat) {
    fighter.baseStats.hit = Math.max(10, fighter.baseStats.hit + s.hitFlat);
  }
  if (s.abFlat) {
    fighter.baseStats.ab = Math.max(0, fighter.baseStats.ab + s.abFlat);
  }
  if (s.blockFlat) {
    fighter.baseStats.block = Math.max(0, fighter.baseStats.block + s.blockFlat);
  }

  fighter.natureHealShieldMult = 1 + (s.healShieldPct ?? 0);
  fighter.natureStatusChanceBonus = s.statusChancePct ?? 0;
}

/** สรุปข้อความสเตตัสของนิสัยแบบสั้นสำหรับ Tooltip / UI */
export function formatNatureSummary(natureId?: PetNatureId | null, natureLevel = 1): string {
  const def = getPetNatureDef(natureId);
  const { upsideText, downsideText } = formatScaledNatureLines(def.id, natureLevel);
  const lvTag = natureLevel > 1 ? ` Lv.${natureLevel}` : '';
  return `${def.icon} ${def.name}${lvTag}: ${upsideText} | ${downsideText}`;
}

/** สร้าง HTML ป้ายแคปซูลนิสัยแบบกะทัดรัด */
export function renderNatureBadgeHtml(natureId?: PetNatureId | null, compact = false, natureLevel = 1): string {
  const def = getPetNatureDef(natureId);
  const lv = Math.max(1, Math.min(NATURE_MAX_LEVEL, Math.floor(natureLevel || 1)));
  const { upsideText, downsideText } = formatScaledNatureLines(def.id, lv);
  const lvTag = lv > 1 ? ` Lv.${lv}` : '';
  const cls = def.isBossOnly ? 'nature-pill is-apex-boss' : `nature-pill is-cat-${def.category}`;
  const tip = `${def.icon} นิสัย${def.name}${lvTag} (${def.nameEn}) • เพิ่ม: ${upsideText} • ลด: ${downsideText} • พฤติกรรม: ${def.aiHintText}${def.counterTip ? ` • แก้ทาง: ${def.counterTip}` : ''}`;
  if (compact) {
    return `<span class="${cls}" title="${tip}">${def.icon} ${def.name}${lvTag}</span>`;
  }
  return `<span class="${cls}" title="${tip}">${def.icon} <strong>${def.name}${lvTag}</strong> <span class="np-sub">${upsideText} / ${downsideText}</span></span>`;
}

