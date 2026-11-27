/**
 * Intro, Studio Splash, Title Screen & Story Prologue Data
 * สำหรับเกม Animalia: Wild Heroes (Balance of Beasts)
 */

export interface StudioBrandConfig {
  studioName: string;
  studioNameTh: string;
  tagline: string;
  logoIcon: string;
  durationMs: number;
}

export const STUDIO_BRAND_CONFIG: StudioBrandConfig = {
  studioName: 'LANNA GAMING',
  studioNameTh: 'ล้านนา เกมมิ่ง สตูดิโอ',
  tagline: 'Crafting Worlds of Wonder & Tactical Adventure',
  logoIcon: '🦁',
  durationMs: 2600,
};

export const TITLE_SCREEN_CONFIG = {
  gameTitle: 'ANIMALIA',
  gameSubtitle: 'WILD HEROES • BALANCE OF BEASTS',
  gameTitleTh: 'แอนิมาเลีย: สัตว์โลกฮีโร่ กอบกู้สมดุลโลก',
  keyArtUrl: '/assets/intro/title_key_art.webp',
  versionLabel: 'Ver 1.0 • Lanna Gaming',
};

export interface PrologueDialogueLine {
  speaker: string;
  speakerRole?: string;
  speakerIcon: string;
  speakerTone: 'narrator' | 'hero' | 'guardian' | 'void';
  text: string;
}

export interface PrologueScene {
  id: string;
  sceneNumber: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  ambientTheme: 'warm_dream' | 'portal_magic' | 'void_eclipse' | 'heroic_summon';
  lines: PrologueDialogueLine[];
}

export const INTRO_PROLOGUE_SCENES: PrologueScene[] = [
  {
    id: 'scene_1_childhood_dream',
    sceneNumber: 1,
    title: 'บทที่ 1: ความฝันในวัยเด็ก',
    subtitle: 'เมื่อจินตนาการในหน้าหนังสือเริ่มมีชีวิต',
    imageUrl: '/assets/intro/prologue_01_dream.webp',
    ambientTheme: 'warm_dream',
    lines: [
      {
        speaker: '{playerName}',
        speakerRole: 'ความทรงจำในวัยเด็ก',
        speakerIcon: '🌟',
        speakerTone: 'hero',
        text: '“ความฝันในวัยเด็ก... ถ้าสัตว์ทุกตัวบนโลกนี้กลายเป็น ‘สัตว์ฮีโร่’ ที่มีพลังวิเศษขึ้นมาจริงๆ จะเป็นยังไงกันนะ?”',
      },
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'ค่ำคืนแห่งโชคชะตา',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'ทันใดนั้นเอง... “หนังสือสัตว์โลก” เล่มเก่าบนโต๊ะไม้ก็สั่นสะเทือน อักขระสีทองลอยขึ้นจากหน้ากระดาษพร้อมเปล่งแสงสว่างเจิดจ้าไปทั่วทั้งห้อง!',
      },
    ],
  },
  {
    id: 'scene_2_dimensional_portal',
    sceneNumber: 2,
    title: 'บทที่ 2: ประตูมิติแห่งหนังสือสัตว์โลก',
    subtitle: 'การเดินทางข้ามมิติสู่อาณาจักร Animalia',
    imageUrl: '/assets/intro/prologue_02_portal.webp',
    ambientTheme: 'portal_magic',
    lines: [
      {
        speaker: '{playerName}',
        speakerRole: 'ผู้ถูกเลือก',
        speakerIcon: '✨',
        speakerTone: 'hero',
        text: '“เหวอ—! แสงนี่มันอะไรกัน?! หนังสือสัตว์โลกกำลังเปิดประตูมิติออกมาแล้ว!”',
      },
      {
        speaker: 'จิตวิญญาณแห่งหนังสือสัตว์โลก',
        speakerRole: 'ผู้พิทักษ์สมดุล',
        speakerIcon: '🦉',
        speakerTone: 'guardian',
        text: '“จงอย่าหวาดกลัวเลย {playerName}... ประตูมิติแห่งพันธสัญญาได้เปิดออกแล้ว เพื่อนำพาเจ้าลงไปสู่โลกของ ‘สัตว์โลกฮีโร่’ ที่กำลังรอคอยความช่วยเหลือ!”',
      },
    ],
  },
  {
    id: 'scene_3_void_invasion',
    sceneNumber: 3,
    title: 'บทที่ 3: รุกรานแห่งราชา Void',
    subtitle: 'ภัยคุกคามที่จะกลืนกินทุกชีวิตสู่ความว่างเปล่า',
    imageUrl: '/assets/intro/prologue_03_void_king.webp',
    ambientTheme: 'void_eclipse',
    lines: [
      {
        speaker: 'จิตวิญญาณแห่งหนังสือสัตว์โลก',
        speakerRole: 'ผู้พิทักษ์สมดุล',
        speakerIcon: '🦉',
        speakerTone: 'guardian',
        text: '“บัดนี้โลกของเหล่าสัตว์ฮีโร่กำลังถูก ‘ราชา Void’ และกองทัพแห่งความว่างเปล่ากลืนกิน พวกมันต้องการลบทุกสีสันและเปลี่ยนโลกของสัตว์โลกให้กลายเป็นดินแดนแห่งความว่างเปล่า!”',
      },
      {
        speaker: 'ราชา Void',
        speakerRole: 'จ้าวแห่งความว่างเปล่า',
        speakerIcon: '🌑',
        speakerTone: 'void',
        text: '“ทุกสรรพชีวิตล้วนนำมาซึ่งความวุ่นวาย... จงดับสูญไปเสีย! ข้าจะกลืนกินดินแดนแห่งสัตว์นี้ให้เหลือเพียงความว่างเปล่าอันเงียบงันชั่วนิรันดร์!”',
      },
    ],
  },
  {
    id: 'scene_4_summoner_duty',
    sceneNumber: 4,
    title: 'บทที่ 4: พันธสัญญาผู้อัญเชิญ',
    subtitle: 'ทวงคืนโลกแห่งสัตว์กลับคืนมาอย่างที่ควรจะเป็น',
    imageUrl: '/assets/intro/prologue_04_summon_heroes.webp',
    ambientTheme: 'heroic_summon',
    lines: [
      {
        speaker: 'จิตวิญญาณแห่งหนังสือสัตว์โลก',
        speakerRole: 'ผู้พิทักษ์สมดุล',
        speakerIcon: '🦉',
        speakerTone: 'guardian',
        text: '“มีเพียงเจ้าเท่านั้น {playerName} ที่เป็น ‘ผู้อัญเชิญ’ สัตว์ฮีโร่เหล่านี้! จงรับ ‘ไข่อัญเชิญ 2 ฟอง’ และ ‘พลังอบอุ่น’ นี้ไปปลุกชีวิตคู่หูของเจ้า เพื่อต่อกรกับกองทัพ Void!”',
      },
      {
        speaker: '{playerName}',
        speakerRole: 'ผู้อัญเชิญสัตว์ฮีโร่',
        speakerIcon: '🔥',
        speakerTone: 'hero',
        text: '“เข้าใจแล้ว! หน้าที่ของฉันคือปลุกพลังเหล่าสัตว์ฮีโร่ และทวงคืนโลกแห่งสัตว์กลับคืนมาอย่างที่ควรจะเป็นให้ได้!”',
      },
    ],
  },
];

/** แทนที่ {playerName} ในข้อความบทสนทนาด้วยชื่อผู้เล่นจริง */
export function formatPrologueText(template: string, playerName?: string): string {
  const cleanName = (playerName || 'ผู้อัญเชิญ').trim() || 'ผู้อัญเชิญ';
  return template.replace(/\{playerName\}/g, cleanName);
}

export interface ChapterCutsceneData {
  chapter: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  ambientTheme: 'warm_dream' | 'portal_magic' | 'void_eclipse' | 'heroic_summon';
  ctaLabel: string;
  footerHint: string;
  lines: PrologueDialogueLine[];
}

export const CHAPTER_ENDING_CUTSCENES: Record<number, ChapterCutsceneData> = {
  1: {
    chapter: 1,
    title: 'จบบทที่ 1: รุ่งอรุณแห่งต้นไม้โลก',
    subtitle: 'ป่าฝนต้นกำเนิดวิญญาณกลับคืนสู่แสงสว่าง... แต่พายุแห่ง Void กำลังก่อตัวเหนือมหาสมุทร',
    imageUrl: '/assets/cutscenes/chapter1_ending.webp',
    ambientTheme: 'warm_dream',
    ctaLabel: '🌊 สู่บทที่ 2: ห้วงสมุทรครามไร้ก้นบึ้ง →',
    footerHint: '🗺️ ปลดล็อกเส้นทางใหม่: บทที่ 2 — ห้วงสมุทรครามไร้ก้นบึ้ง (The Abyssal Ocean)',
    lines: [
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'ต้นไม้โลกใจกลางป่าฝน',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'เถาวัลย์ทมิฬสลายกลายเป็นละอองแสงสีทอง แสงตะวันยามเช้าสาดส่องลงมายังป่าฝนต้นกำเนิดวิญญาณให้กลับคืนสู่ความอุดมสมบูรณ์อีกครั้ง',
      },
      {
        speaker: 'พญาลิงอุรังอุตัง',
        speakerRole: 'ผู้พิทักษ์ต้นไม้โลก',
        speakerIcon: '🦧',
        speakerTone: 'guardian',
        text: '“ขอบใจเจ้ามาก {playerName}... ข้าหลุดพ้นจากฝันร้ายของราชา Void แล้ว แต่ระวังให้ดี... ไอหมอกแห่งความว่างเปล่ากำลังไหลลงสู่ ‘ห้วงสมุทรครามไร้ก้นบึ้ง’ และปลุกจ้าวสมุทรโบราณให้คลุ้มคลั่ง!”',
      },
      {
        speaker: '{playerName}',
        speakerRole: 'ผู้อัญเชิญสัตว์ฮีโร่',
        speakerIcon: '🔥',
        speakerTone: 'hero',
        text: '“เราจะไม่ปล่อยให้ทะเลถูกกลืนกินเด็ดขาด! เตรียมพร้อมคู่หูทุกคน ออกเดินทางสู่ห้วงสมุทรครามกันเลย!”',
      },
    ],
  },
  2: {
    chapter: 2,
    title: 'จบบทที่ 2: แสงอรุณใต้ห้วงสมุทร',
    subtitle: 'ห้วงสมุทรครามกลับคืนสู่ความสงบ... แต่เปลวเพลิงแห่งความว่างเปล่ากำลังปะทุขึ้นที่ปล่องภูเขาไฟ',
    imageUrl: '/assets/cutscenes/chapter2_ending.webp',
    ambientTheme: 'portal_magic',
    ctaLabel: '🌋 สู่บทที่ 3: หุบเขาภูเขาไฟอัคนีพิโรธ →',
    footerHint: '🗺️ ปลดล็อกเส้นทางใหม่: บทที่ 3 — หุบเขาภูเขาไฟอัคนีพิโรธ (The Emberforge Caldera)',
    lines: [
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'มหาวิหารจ้าวสมุทร',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'คลื่นพายุคลั่งใต้ก้นบึ้งสงบลง แสงแห่งความหวังสาดส่องทะลุผืนน้ำสีครามลงมาจนถึงมหาวิหารโบราณอีกครั้ง',
      },
      {
        speaker: 'เลเวียธาน',
        speakerRole: 'จ้าวสมุทรบรรพกาล',
        speakerIcon: '🐉',
        speakerTone: 'guardian',
        text: '“พลังแห่งสายสัมพันธ์ของเจ้าช่างแข็งแกร่งนัก {playerName}... จงมองไปยังทิศตะวันออก เปลวไฟแห่ง Void กำลังแผดเผา ‘หุบเขาภูเขาไฟอัคนีพิโรธ’ จนเทพผู้พิทักษ์ปฐพีกำลังจะผนึกทั้งผืนดินให้หยุดนิ่ง!”',
      },
      {
        speaker: 'จิตวิญญาณแห่งหนังสือสัตว์โลก',
        speakerRole: 'ผู้พิทักษ์สมดุล',
        speakerIcon: '🦉',
        speakerTone: 'guardian',
        text: '“ศึกข้างหน้าจะดุเดือดกว่าที่ผ่านมา {playerName} เจ้าต้องผสานพลังคู่หูแบบ 2v2 เพื่อทลายปราการแห่งภูเขาไฟและปลดปล่อยเสวียนอู่ให้ได้!”',
      },
    ],
  },
  3: {
    chapter: 3,
    title: 'จบบทที่ 3: รอยแยกสู่ขุมนรกใต้พิภพ',
    subtitle: 'ปราการศิลาแห่งภูเขาไฟคลายผนึก... แต่แผ่นดินเบื้องล่างกลับแยกออกสู่แดนทาร์ทารัส',
    imageUrl: '/assets/cutscenes/chapter3_ending.webp',
    ambientTheme: 'void_eclipse',
    ctaLabel: '🔥 สู่บทที่ 4: ขุมนรกใต้พิภพทาร์ทารัส →',
    footerHint: '🗺️ ปลดล็อกเส้นทางใหม่: บทที่ 4 — ขุมนรกใต้พิภพทาร์ทารัส (โหมด 2v2 เต็มรูปแบบ)',
    lines: [
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'แกนกลางภูเขาไฟอัคนีพิโรธ',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'ปราการศิลาสีดำแตกสลายเป็นละอองทองคำ ธารลาวาใต้พิภพกลับมาไหลเวียนอย่างสมดุล... แต่ทันใดนั้น พื้นปฐพีเบื้องล่างกลับแยกออกเผยให้เห็นบันไดหินโบราณทอดดิ่งสู่ความมืด!',
      },
      {
        speaker: 'เสวียนอู่',
        speakerRole: 'เทพผู้พิทักษ์ปฐพี',
        speakerIcon: '🐢',
        speakerTone: 'guardian',
        text: '“ขออภัยที่ข้าหลงผิดไปชั่วครู่ {playerName}... รอยแยกเบื้องล่างนี้คือเส้นทางสู่ ‘ขุมนรกใต้พิภพทาร์ทารัส’ ที่ซึ่งคลื่นคำสาป Void กำลังครอบงำพญาสุนัขสามเศียรผู้เฝ้าประตูนรก!”',
      },
      {
        speaker: '{playerName}',
        speakerRole: 'ผู้อัญเชิญสัตว์ฮีโร่',
        speakerIcon: '🔥',
        speakerTone: 'hero',
        text: '“ถ้าปล่อยไว้ ประตูยมโลกต้องแตกสลายแน่... จัดทัพ 2v2 ให้พร้อม แล้วลงไปปลดปล่อยเซอร์เบอรัสกันเถอะ!”',
      },
    ],
  },
  4: {
    chapter: 4,
    title: 'จบบทที่ 4: รอยแยกสู่เหมืองคริสตัลแดง',
    subtitle: 'เซอร์เบอรัสหลุดพ้นจากคำสาปทาร์ทารัส... แต่ขบวนแร่ลับของพวก Void กำลังมุ่งหน้าสู่หุบผาดินแดง',
    imageUrl: '/assets/cutscenes/chapter4_ending.webp',
    ambientTheme: 'void_eclipse',
    ctaLabel: '⛏️ สู่บทที่ 5: เหมืองคริสตัลแดงบรรพกาล →',
    footerHint: '🗺️ ปลดล็อกเส้นทางใหม่: บทที่ 5 — เหมืองคริสตัลแดงบรรพกาล (ปลดล็อกศึก 3v3 SQUAD ตั้งแต่ด่าน 5-6!)',
    lines: [
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'ประตูขุมนรกทาร์ทารัส',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'โซ่ตรวนสีทมิฬที่พันธนาการสามเศียรแตกสลายกลายเป็นละอองแสงสีทอง พญาสุนัขแห่งทาร์ทารัสก้มศีรษะลงอย่างสงบ ขณะรอยแยกหลังประตูเผยให้เห็นหุบผาดินแดงเรืองแสงคริสตัลไกลออกไป',
      },
      {
        speaker: 'เซอร์เบอรัส',
        speakerRole: 'ผู้เฝ้าประตูขุมนรกทาร์ทารัส',
        speakerIcon: '🐺',
        speakerTone: 'guardian',
        text: '“ขอบใจเจ้ามาก {playerName}... ข้าเห็นพวก Void ลักลอบเปิด ‘เหมืองคริสตัลแดงบรรพกาล’ ใต้หุบผาดินแดงเบื้องหน้า พวกมันขุดเอาคริสตัลโลหิตโบราณไปสร้างบางอย่างที่น่าสะพรึงกลัว และราชันย์อสรพิษบาซิลิสก์ก็ถูกพวกมันจับไปเฝ้าเหมือง!”',
      },
      {
        speaker: '{playerName}',
        speakerRole: 'ผู้อัญเชิญสัตว์ฮีโร่',
        speakerIcon: '🔥',
        speakerTone: 'hero',
        text: '“ถ้าพวก Void ได้แร่คริสตัลโบราณไปครบต้องเกิดหายนะแน่! เตรียมทัพให้พร้อม เราจะบุกเหมืองคริสตัลแดงและปลดปล่อยบาซิลิสก์ให้ได้!”',
      },
    ],
  },
  5: {
    chapter: 5,
    title: 'จบบทที่ 5: เหมืองถล่ม & สู่ทะเลทรายสุริยคราส',
    subtitle: 'ราชา Void ปรากฏตัวถล่มเหมืองคริสตัลแดง! บาซิลิสก์ช่วยคุณพุ่งทะยานขึ้นสู่พื้นโลก... กลางทะเลทรายที่กองทัพ Void ยึดครอง!',
    imageUrl: '/assets/cutscenes/chapter5_ending.webp',
    ambientTheme: 'void_eclipse',
    ctaLabel: '🏜️ สู่บทที่ 6: ทะเลทรายสุริยคราสทมิฬ →',
    footerHint: '🗺️ ปลดล็อกเส้นทางใหม่: บทที่ 6 — ทะเลทรายสุริยคราสทมิฬ (ศึก 3v3 SQUAD เต็มรูปแบบ 10 ด่าน!)',
    lines: [
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'ใจกลางเหมืองคริสตัลแดงที่กำลังพังทลาย',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'ทันใดที่พันธนาการของบาซิลิสก์แตกสลาย แผ่นดินก็สั่นสะเทือนอย่างรุนแรง! เงาร่างอันน่าสะพรึงกลัวของ ‘ราชา Void’ ปรากฏขึ้นเหนือปล่องเหมืองและปลดปล่อยคลื่นทำลายล้างถล่มเหมืองคริสตัลแดงทั้งแห่งลงมา!',
      },
      {
        speaker: 'ราชันย์บาซิลิสก์',
        speakerRole: 'ผู้พิทักษ์เหมืองคริสตัลบรรพกาล',
        speakerIcon: '🐍',
        speakerTone: 'guardian',
        text: '“เกาะข้าไว้ให้แน่น {playerName}! ข้าจะไม่ยอมให้ราชา Void ฝังพวกเจ้าไว้ใต้ผืนดินนี้เด็ดขาด — ข้าจะทะลวงชั้นหินพาพวกเจ้าขึ้นสู่พื้นโลกเอง!”',
      },
      {
        speaker: '{playerName}',
        speakerRole: 'ผู้อัญเชิญสัตว์ฮีโร่',
        speakerIcon: '🔥',
        speakerTone: 'hero',
        text: '“รอดมาได้แล้ว... แต่ที่นี่มัน ‘ทะเลทรายแห้งแล้ง’ ที่ไหนกัน?! ดวงอาทิตย์ถูกสุริยคราสสีม่วงบดบัง แถมรอบตัวมีกองทัพ Void เต็มไปหมดเลย! เตรียมทัพ 3v3 ให้พร้อม เราต้องฝ่าออกไปให้ได้!”',
      },
    ],
  },
  6: {
    chapter: 6,
    title: 'จบบทที่ 6: อัสนีผ่าวิหาร & สู่ดินแดนลอยฟ้า',
    subtitle: 'สายฟ้า Void ขนาดมหึมาผ่าลงกลางวิหารสุริยัน! พญากริฟฟอนสุริยันพุ่งโฉบช่วยและพาคุณทะยานขึ้นสู่ดินแดน Void ลอยฟ้า!',
    imageUrl: '/assets/cutscenes/chapter6_ending.webp',
    ambientTheme: 'portal_magic',
    ctaLabel: '⚡ สู่บทที่ 7: ดินแดนลอยฟ้าพายุอัสนี Void →',
    footerHint: '🗺️ ปลดล็อกเส้นทางใหม่: บทที่ 7 — ดินแดนลอยฟ้าพายุอัสนี Void (ทำลายแกนพลังงานลม & สายฟ้า!)',
    lines: [
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'ยอดมหาวิหารสุริยันท่ามกลางพายุ',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'ทันใดที่พญากริฟฟอนสุริยันหลุดพ้นจากพันธนาการ สายฟ้าสีม่วงขนาดมหึมาก็ฟาดผ่าลงมากลางวิหาร! กระแสลมกรรโชกอย่างรุนแรงจนพื้นหินสั่นคลอนและตัวเอกกำลังจะถูกพายุพัดปลิวตกจากยอดพีระมิด!',
      },
      {
        speaker: 'พญากริฟฟอนสุริยัน',
        speakerRole: 'ผู้พิทักษ์มหาวิหารสุริยัน',
        speakerIcon: '🦅',
        speakerTone: 'guardian',
        text: '“จับปีกข้าไว้ให้แน่น {playerName}! ข้าจะพาเจ้าบินฝ่าพายุขึ้นไปให้ถึง ‘ดินแดน Void ลอยฟ้า’ เบื้องบน — พวกมันดูดกลืนพลังธาตุลมและสายฟ้าเพื่อยกเกาะนั้นไว้กลางเวหา และใช้มันเป็นแหล่งพลังงานทำลายโลกนี้!”',
      },
      {
        speaker: '{playerName}',
        speakerRole: 'ผู้อัญเชิญสัตว์ฮีโร่',
        speakerIcon: '🔥',
        speakerTone: 'hero',
        text: '“เกาะศิลาลอยฟ้าทั้งเกาะกำลังเรืองแสงสายฟ้าสีม่วงน่ากลัวมาก! เราต้องทำลายแกนดูดพลังงานวายุและอัสนีบนนั้น แล้วปลดปล่อยธันเดอร์เบิร์ดให้ได้!”',
      },
    ],
  },
  7: {
    chapter: 7,
    title: 'จบบทที่ 7: เกาะลอยฟ้าถล่ม & สู่นครเยือกแข็ง',
    subtitle: 'ดินแดนลอยฟ้าพังถล่มลงสู่พื้น! ธันเดอร์เบิร์ดโฉบช่วยคุณลงสู่เมืองโบราณที่ถูกแช่แข็งทั้งเมืองด้วยพายุหิมะ Void!',
    imageUrl: '/assets/cutscenes/chapter7_ending.webp',
    ambientTheme: 'portal_magic',
    ctaLabel: '❄️ สู่บทที่ 8: นครเยือกแข็งแห่งความว่างเปล่า →',
    footerHint: '🗺️ ปลดล็อกเส้นทางใหม่: บทที่ 8 — นครเยือกแข็งแห่งความว่างเปล่า (ปลดปล่อยเยติผู้พิทักษ์เหมันต์!)',
    lines: [
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'น่านฟ้าเหนือดินแดนลอยฟ้าที่กำลังพังทลาย',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'เมื่อแกนพลังงานลมและสายฟ้าถูกทำลาย ดินแดน Void ลอยฟ้าก็สูญเสียแรงยกตัวและเริ่มพังถล่มแตกเป็นเสี่ยงๆ! ตัวเอกเสียหลักร่วงหล่นลงมาจากฟากฟ้าท่ามกลางเศษหินและสายฟ้าที่ดับมอด!',
      },
      {
        speaker: 'ธันเดอร์เบิร์ด',
        speakerRole: 'ราชันย์อัสนีแห่งน่านฟ้า',
        speakerIcon: '⚡',
        speakerTone: 'guardian',
        text: '“อย่าปล่อยมือนะ {playerName}! ข้ารับเจ้าไว้ได้แล้ว! แต่ดูเบื้องล่างนั่นสิ... พลังงานโลกที่แปรปรวนจากการพังทลาย และพวก Void ที่ควบคุมสัตว์ธาตุน้ำแข็ง ได้เปลี่ยนเมืองเบื้องล่างให้กลายเป็นนรกหิมะอันหนาวเหน็บ!”',
      },
      {
        speaker: '{playerName}',
        speakerRole: 'ผู้อัญเชิญสัตว์ฮีโร่',
        speakerIcon: '🔥',
        speakerTone: 'hero',
        text: '“หนาวจับใจเลย... ทั้งเมืองถูกแช่แข็งไปหมดแล้ว! พวก Void คงควบคุมสัตว์เทพธาตุน้ำแข็งไว้ข้างในแน่ เราต้องบุกฝ่าพายุหิมะเข้าไปปลดปล่อยเยติและคืนความอบอุ่นให้เมืองนี้!”',
      },
    ],
  },
  8: {
    chapter: 8,
    title: 'จบบทที่ 8: ละลายคำสาปนครเหมันต์',
    subtitle: 'เยติได้รับอิสรภาพและแสงอรุณเริ่มละลายพายุหิมะ... ความลับขั้นสุดท้ายของราชา Void กำลังรออยู่ในบทถัดไป!',
    imageUrl: '/assets/cutscenes/chapter8_ending.webp',
    ambientTheme: 'heroic_summon',
    ctaLabel: '🗺️ กลับสู่แผนที่ผจญภัย (เตรียมรับมือบทที่ 9) →',
    footerHint: '🏆 พิชิตบทที่ 8 นครเยือกแข็งแห่งความว่างเปล่าสมบูรณ์! เตรียมทีม 3v3 ของคุณให้พร้อมสำหรับบทต่อไป!',
    lines: [
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'ลานปราสาทเหมันต์กลางนครน้ำแข็ง',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'โซ่น้ำแข็งสีม่วงแห่ง Void แตกสลายกลายเป็นเกล็ดหิมะเรืองแสง พายุหิมะที่โหมกระหน่ำค่อยๆ สงบลง เผยให้เห็นแสงตะวันยามเช้าและแสงออโรร่าสาดส่องลงสู่ยอดปราสาทอันเงียบสงบ',
      },
      {
        speaker: 'เยติ',
        speakerRole: 'ยักษ์ผู้พิทักษ์ภูเขาหิมะ',
        speakerIcon: '❄️',
        speakerTone: 'guardian',
        text: '“ขอบใจในความอบอุ่นและพลังแห่งมิตรภาพของเจ้า {playerName}... ข้าถูกพวก Void บังคับให้แผ่ความหนาวเย็นแช่แข็งเมืองนี้เพื่อปิดซ่อนประตูสู่มิติสุดท้ายของพวกมัน บัดนี้ผนึกน้ำแข็งคลายลงแล้ว!”',
      },
      {
        speaker: 'จิตวิญญาณแห่งหนังสือสัตว์โลก',
        speakerRole: 'ผู้พิทักษ์สมดุล',
        speakerIcon: '🦉',
        speakerTone: 'guardian',
        text: '“การเดินทางของเราก้าวเข้าใกล้ใจกลางความมืดของราชา Void ทุกขณะแล้ว {playerName}! จงเตรียมทีม 3v3 ให้แข็งแกร่งที่สุดเพื่อรับมือบทถัดไป!”',
      },
    ],
  },
  9: {
    chapter: 9,
    title: 'จบบทที่ 9: กระจกเงาแตกสลาย & สู่บัลลังก์ใจกลางสุญญากาศ',
    subtitle: 'ร่างแยกแห่งราชา Void แตกสลายกลายเป็นละอองดาว... ประตูสู่บัลลังก์ร่างจริงเปิดอ้าอยู่เบื้องหน้า!',
    imageUrl: '/assets/backgrounds/chapter9_shattered_void_corridor.webp',
    ambientTheme: 'portal_magic',
    ctaLabel: '🌑 สู่บทที่ 10: บัลลังก์ใจกลางสุญญากาศ →',
    footerHint: '🗺️ ปลดล็อกเส้นทางใหม่: บทที่ 10 — บัลลังก์ใจกลางสุญญากาศ (ศึกตัดสินร่างจริงยังไม่สมบูรณ์ของราชา Void!)',
    lines: [
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'ปลายระเบียงกระจกเงาแห่งสุญญากาศ',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'ร่างแยกของราชา Void แตกสลายกลายเป็นเศษกระจกเรืองแสงนับพันชิ้น เสียงอันสงบเย็นชายังคงก้องกังวานจากฟากฟ้าเหนือรอยแยกมิติสุดท้าย',
      },
      {
        speaker: 'ราชา Void',
        speakerRole: 'จักรพรรดิแห่งความว่างเปล่า',
        speakerIcon: '👑',
        speakerTone: 'guardian',
        text: '“น่าประทับใจ... สายสัมพันธ์จากความแตกต่างที่พวกเจ้าภูมิใจ แข็งแกร่งกว่าที่ข้าคำนวณไว้ หากเจ้ายังเชื่อมั่นว่าโลกที่เต็มไปด้วยความขัดแย้งนั้นควรค่าแก่การปกป้อง จงตามมายัง ‘บัลลังก์ใจกลางสุญญากาศ’ เถิด”',
      },
      {
        speaker: '{playerName}',
        speakerRole: 'ผู้อัญเชิญสัตว์ฮีโร่',
        speakerIcon: '🔥',
        speakerTone: 'hero',
        text: '“นี่คือโอกาสสุดท้ายก่อนที่พิธีหลอมรวมของราชา Void จะเสร็จสมบูรณ์! เตรียมทีม 3v3 ให้พร้อม เราจะบุกเข้าสู่บัลลังก์ใจกลางสุญญากาศเดี๋ยวนี้!”',
      },
    ],
  },
  10: {
    chapter: 10,
    title: 'จบบทที่ 10: สุริยคราสย้อนกลับ & ตกลงสู่ดินแดนฝันร้าย',
    subtitle: 'แม้โค่นร่างจริงที่ยังไม่สมบูรณ์ได้ แต่พลังแกนสมดุลที่แตกระเบิดกลับถูกราชา Void ดูดกลืน! คุณถูกซัดย้อนกลับสู่บทที่ 1 ในรูปแบบ "ดินแดนฝันร้าย (Nightmare)"!',
    imageUrl: '/assets/cutscenes/chapter10_ending.webp',
    ambientTheme: 'void_eclipse',
    ctaLabel: '🩸 สู่บทที่ 11: ป่าฝนฝันร้าย (Nightmare Realm — เร็วๆ นี้) →',
    footerHint: '⚠️ ปิดม่านบทที่ 10: ราชา Void ส่งคุณกลับสู่จุดเริ่มต้นในโลกฝันร้าย (Nightmare) ที่ศัตรูแข็งแกร่งกว่าเดิมหลายเท่า!',
    lines: [
      {
        speaker: 'ผู้บรรยาย',
        speakerRole: 'บัลลังก์ใจกลางสุญญากาศที่กำลังสั่นสะเทือน',
        speakerIcon: '📖',
        speakerTone: 'narrator',
        text: 'ร่างจริงที่ยังไม่สมบูรณ์ของราชา Void คุกเข่าลงกลางลานออบซิเดียน... แต่ในเสี้ยววินาทีที่ทุกคนคิดว่าชัยชนะเป็นของเรา รอยร้าวบนเกราะของเขากลับดูดกลืนพลังแกนสมดุลรอบบัลลังก์เข้ามาอย่างบ้าคลั่ง! คลื่น ‘สุริยคราสย้อนกลับ’ ระเบิดออกจนแนวป้องกันของทีมพังทลายลงในพริบตา!',
      },
      {
        speaker: 'ราชา Void',
        speakerRole: 'จักรพรรดิแห่งความว่างเปล่า',
        speakerIcon: '👑',
        speakerTone: 'guardian',
        text: '“เจ้าเกือบหยุดข้าได้แล้ว {playerName}... แต่ตราบใดที่ข้ายังไม่สมบูรณ์ ข้าจะส่งพวกเจ้ากลับไปเริ่มต้นใหม่ใน ‘โลกที่ข้าเขียนทับด้วยฝันร้าย’ — จงดิ้นรนเอาชีวิตรอดจากดินแดนฝันร้ายให้ได้ ก่อนที่ข้าจะตื่นขึ้นอย่างสมบูรณ์แบบ!”',
      },
      {
        speaker: 'พญาฟีนิกซ์',
        speakerRole: 'ผู้พิทักษ์เปลวเพลิงอมตะ',
        speakerIcon: '🔥',
        speakerTone: 'guardian',
        text: '“แรงบิดเบือนมิตินี้รุนแรงเกินไป! {playerName} จับขนนกเพลิงของข้าไว้ให้แน่น ข้าจะกางปีกปกป้องเจ้ากับเหล่าสัตว์เลี้ยงไม่ให้ถูกความว่างเปล่ากลืนกิน!”',
      },
      {
        speaker: '{playerName}',
        speakerRole: 'ผู้อัญเชิญสัตว์ฮีโร่ (ณ ป่าฝนที่ถูกย้อมเป็นสีเลือด)',
        speakerIcon: '⚡',
        speakerTone: 'hero',
        text: '“อึก... ที่นี่มัน ‘ป่าฝนต้นกำเนิดวิญญาณ’ ตอนเริ่มต้นนี่นา?! แต่ทำไมท้องฟ้าถึงกลายเป็นสีม่วงแดงแบบนี้... และศัตรูตรงหน้ากลับแผ่ไอพลังน่าสะพรึงกลัวกว่าเดิมหลายเท่า! นี่คือ ‘ดินแดนฝันร้าย (Nightmare)’ สินะ... เราจะไม่ยอมแพ้เด็ดขาด!”',
      },
    ],
  },
};

