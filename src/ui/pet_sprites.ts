/**
 * Pet Pixel Art Sprite Registry & Animation Pose Controller
 * จัดการภาพสไปรต์ 2D Pixel Art พื้นหลังโปร่งใส (Idle / Attack / Hit)
 * สำหรับแสดงผลในฉากต่อสู้ (Battle Arena), หน้าเมนูคลังสัตว์เลี้ยง (Pet Collection & Detail),
 * และการสลับท่าทางตามจังหวะการโจมตี/รับดาเมจ
 */

import heroesData from '../data/heroes.json';
import enemiesData from '../data/enemies.json';
import spriteManifest from './pet_sprites_manifest.json';

export type PetSpritePose = 'idle' | 'attack' | 'hit';

export interface PetSpriteSet {
  heroId: string;
  idle: string;
  attack: string;
  hit: string;
  elementBaseColor?: string;
}

/**
 * แมปดึงธาตุของยูนิตอัตโนมัติจากฐานข้อมูล heroes.json และ enemies.json
 */
const UNIT_ELEMENT_MAP: Record<string, string> = {};
for (const h of (heroesData as any).heroes || []) {
  if (h && h.id && h.element) {
    UNIT_ELEMENT_MAP[h.id.toLowerCase()] = h.element;
  }
}
for (const e of (enemiesData as any).enemies || []) {
  if (e && e.id && e.element) {
    UNIT_ELEMENT_MAP[e.id.toLowerCase()] = e.element;
  }
}

/**
 * โทนสีพื้นฐานประจำธาตุทั้ง 12 ธาตุ สำหรับใช้เป็นสีฐานของตัวละคร 2D Pixel Art Sprite
 */
export const ELEMENT_SPRITE_BASE_COLORS: Record<string, string> = {
  fire: '#ff5722',     // แดงเพลิง - ส้มโชติช่วง - ทองอำพัน
  water: '#29b6f6',    // น้ำเงินมหาสมุทร - ฟ้าอควา - ขาวฟองคลื่น
  wind: '#26a69a',     // เขียวมรกตสายลม - มิ้นต์สว่าง - ขาวขนนก
  lightning: '#ffca28', // เหลืองอัสนี - ทองคำสว่าง - ฟ้าสปาร์ค
  electric: '#ffca28',  // Alias เข้ากันได้กับข้อมูลเดิม
  ice: '#80deea',      // ฟ้าคริสตัลเหมันต์ - น้ำเงินเกล็ดหิมะ - ขาวเพชร
  earth: '#8d6e63',    // น้ำตาลศิลา - ทองแดงอำพัน - เทาแกรนิต
  plant: '#66bb6a',    // เขียวใบไม้สด - เขียวหยก - ทองละอองเกสร
  poison: '#ab47bc',   // ม่วงพิษนีออน - เขียวกรดกัมมันตรังสี - ดำทมิฬ
  light: '#ffee58',    // ขาวมุกศักดิ์สิทธิ์ - ทองสุริยะ - ฟ้าสวรรค์
  dark: '#7e57c2',     // ดำอเวจี - ม่วงมิติมืด - แดงโลหิตจันทรา
  psychic: '#ec407a',  // ชมพูมาเจนต้าพลังจิต - ม่วงคอสมิก - ฟ้าเรืองแสง
  metal: '#90a4ae',    // เงินเมทัลลิก - เทาเหล็กกล้า - ทองแดงขัดเงา
  neutral: '#94a3b8',  // เงินเทาไร้ธาตุ - แสงสุญญากาศ
};

/**
 * สร้างชุดข้อมูลพาธสไปรต์มาตรฐานจาก heroId และธาตุประจำตัว
 */
export function createStandardPetSpriteSet(heroId: string, element?: string): PetSpriteSet {
  const id = heroId.toLowerCase();
  const elem = element || UNIT_ELEMENT_MAP[id] || 'fire';
  return {
    heroId: id,
    idle: `/assets/sprites/${id}/${id}_idle.png`,
    attack: `/assets/sprites/${id}/${id}_attack.png`,
    hit: `/assets/sprites/${id}/${id}_hit.png`,
    elementBaseColor: ELEMENT_SPRITE_BASE_COLORS[elem] || '#ffd54f',
  };
}

/**
 * ชุด ID สไปรต์ที่ระบบค้นพบและเปิดใช้งาน
 */
export const ACTIVE_SPRITE_IDS = new Set<string>(
  ((spriteManifest as string[]) || []).map(id => id.toLowerCase())
);

/**
 * ทะเบียนสไปรต์ 2D Pixel Art ของสัตว์เลี้ยง (เน้นสีประจำธาตุเป็นฐานสีหลักของตัวละคร)
 * รองรับการสร้างแบบ Dynamic โดยอัตโนมัติตาม pet_sprites_manifest.json
 */
export const PET_SPRITE_REGISTRY: Record<string, PetSpriteSet> = {};
for (const id of ACTIVE_SPRITE_IDS) {
  PET_SPRITE_REGISTRY[id] = createStandardPetSpriteSet(id);
}

/**
 * ลงทะเบียนหรืออัปเดตสไปรต์ตัวละครในรันไทม์ทันที (หลังจากอัปโหลดจาก Sprite Studio)
 */
export function registerDynamicPetSprite(
  heroId: string,
  customUrls?: { idle?: string; attack?: string; hit?: string }
): PetSpriteSet {
  const key = heroId.toLowerCase();
  ACTIVE_SPRITE_IDS.add(key);
  const standard = createStandardPetSpriteSet(key);
  PET_SPRITE_REGISTRY[key] = {
    heroId: key,
    idle: customUrls?.idle || standard.idle,
    attack: customUrls?.attack || standard.attack,
    hit: customUrls?.hit || standard.hit,
    elementBaseColor: standard.elementBaseColor,
  };
  return PET_SPRITE_REGISTRY[key];
}

/**
 * ตรวจสอบและดึงข้อมูลชุดภาพสไปรต์ของสัตว์เลี้ยงตามรหัส heroId
 * รองรับทั้งที่ลงทะเบียนไว้ใน registry หรือดึงอัตโนมัติถ้ามีอยู่ใน ACTIVE_SPRITE_IDS
 */
export function getPetSpriteSet(heroId?: string | null): PetSpriteSet | null {
  if (!heroId) return null;
  const key = heroId.toLowerCase();
  if (PET_SPRITE_REGISTRY[key]) {
    return PET_SPRITE_REGISTRY[key];
  }
  if (ACTIVE_SPRITE_IDS.has(key)) {
    PET_SPRITE_REGISTRY[key] = createStandardPetSpriteSet(key);
    return PET_SPRITE_REGISTRY[key];
  }
  return null;
}

/**
 * ตรวจสอบว่าสัตว์เลี้ยงตัวนี้มีภาพ 2D Pixel Art Sprite หรือไม่
 */
export function hasPetPixelSprite(heroId?: string | null): boolean {
  return Boolean(getPetSpriteSet(heroId));
}

/**
 * สลับท่าทางของภาพสไปรต์ตัวละครในฉากต่อสู้ (idle / attack / hit)
 */
export function setUnitSpritePose(
  unitBox: HTMLElement | null | undefined,
  pose: PetSpritePose
): void {
  if (!unitBox) return;
  const img = unitBox.querySelector<HTMLImageElement>('.unit-sprite-img');
  if (!img) return;

  const targetSrc =
    pose === 'attack'
      ? img.dataset.attackSrc || img.dataset.idleSrc
      : pose === 'hit'
      ? img.dataset.hitSrc || img.dataset.idleSrc
      : img.dataset.idleSrc;

  if (targetSrc && img.getAttribute('src') !== targetSrc) {
    img.setAttribute('src', targetSrc);
  }

  img.classList.remove('pose-idle', 'pose-attack', 'pose-hit');
  img.classList.add(`pose-${pose}`);
}

