import elementsData from '../data/elements.json';

interface GuideChapter {
  chapter: number;
  nameTh: string;
  nameEn: string;
  modeBadge: string;
  bossName: string;
  unlockHighlight: string;
  description: string;
  mapImg: string;
  bgImg: string;
  endingImg: string;
}

interface GuideHeroSpotlight {
  id: string;
  name: string;
  elementTh: string;
  role: string;
}

interface GuideDungeon {
  name: string;
  img: string;
  desc: string;
  reward: string;
}

const GUIDE_CHAPTERS: GuideChapter[] = [
  {
    chapter: 1,
    nameTh: 'ป่าฝนต้นกำเนิดวิญญาณ',
    nameEn: 'The Primordial Rainforest',
    modeBadge: '1v1 พื้นฐาน',
    bossName: 'พญาลิงอุรังอุตังผู้พิทักษ์ต้นไม้โลก',
    unlockHighlight: 'เรียนรู้ระบบ SP, สกิล 4 ช่อง และธาตุแพ้ทาง',
    description:
      'ดินแดนแห่งความอุดมสมบูรณ์ที่เคยสงบสุข บัดนี้ถูกไอหมอกแห่ง Void กัดเซาะจนพืชพันธุ์และสัตว์ป่าคลุ้มคลั่ง จงนำคู่หูสัตว์เลี้ยงเข้าชำระล้างความมืดและปลดปล่อยผู้พิทักษ์ต้นไม้โลก',
    mapImg: '/assets/maps/chapter1_rainforest_map.jpg',
    bgImg: '/assets/backgrounds/chapter1_primordial_rainforest.webp',
    endingImg: '/assets/cutscenes/chapter1_ending.webp',
  },
  {
    chapter: 2,
    nameTh: 'ห้วงสมุทรครามไร้ก้นบึ้ง',
    nameEn: 'The Abyssal Ocean',
    modeBadge: '1v1 Tag Relay',
    bossName: 'เลเวียธาน จ้าวสมุทรบรรพกาล',
    unlockHighlight: 'ระบบสลับตัวสู้ Tag Relay & ดันเจี้ยน Tier III',
    description:
      'ดำดิ่งสู่ใต้สมุทรลึกอันมืดมิดที่เงาแห่ง Void แผ่ซ่าน อสูรทะเลลึกและจ้าวสมุทรโบราณกำลังคลุ้มคลั่ง ใช้จังหวะสลับตัวแก้ทางธาตุเพื่อปลดปล่อยเลเวียธาน',
    mapImg: '/assets/maps/chapter2_abyssal_ocean_map.jpg',
    bgImg: '/assets/backgrounds/chapter2_abyssal_ocean.webp',
    endingImg: '/assets/cutscenes/chapter2_ending.webp',
  },
  {
    chapter: 3,
    nameTh: 'หุบเขาภูเขาไฟอัคนีพิโรธ',
    nameEn: 'The Emberforge Caldera',
    modeBadge: 'ปลดล็อก 2v2 (ด่าน 3-6)',
    bossName: 'เสวียนอู่ เทพผู้พิทักษ์ปฐพี',
    unlockHighlight: 'ศึกกระดาน 2v2 3×3 & ปลดล็อกใบคราฟต์ระดับ SS',
    description:
      'ปล่องภูเขาไฟแห่งเปลวเพลิงและแร่ปฐพีที่ถูกความมืดครอบงำ ฝ่าด่าน 1v1 ช่วงต้น และก้าวสู่ยุทธวิธีกระดาน 2v2 ตั้งแต่ด่าน 3-6 เพื่อทลายปราการเสวียนอู่',
    mapImg: '/assets/maps/chapter3_emberforge_caldera_map.jpg',
    bgImg: '/assets/backgrounds/chapter3_volcanic_caldera.webp',
    endingImg: '/assets/cutscenes/chapter3_ending.webp',
  },
  {
    chapter: 4,
    nameTh: 'ขุมนรกใต้พิภพทาร์ทารัส',
    nameEn: 'Subterranean Abyss of Tartarus',
    modeBadge: '2v2 เต็มรูปแบบ',
    bossName: 'เซอร์เบอรัส ผู้เฝ้าประตูนรก',
    unlockHighlight: 'ฝึกคอมโบคู่หู 2v2 ครบทั้ง 10 ด่าน',
    description:
      'รอยแยกใต้ปล่องภูเขาไฟเปิดเส้นทางสู่โลกใต้ดินทาร์ทารัส แดนวิญญาณและผลึกมืดที่คลื่นคำสาป Void ไหลบ่า ท้าทายศึกยุทธวิธี 2v2 เพื่อปลดปล่อยพญาสุนัขสามเศียร',
    mapImg: '/assets/maps/chapter4_tartarus_map.jpg',
    bgImg: '/assets/backgrounds/chapter4_subterranean_tartarus.webp',
    endingImg: '/assets/cutscenes/chapter4_ending.webp',
  },
  {
    chapter: 5,
    nameTh: 'เหมืองคริสตัลแดงบรรพกาล',
    nameEn: 'The Crimson Crystal Mines',
    modeBadge: 'ปลดล็อก 3v3 SQUAD (ด่าน 5-6)',
    bossName: 'ราชันย์อสรพิษ บาซิลิสก์',
    unlockHighlight: 'ปลดล็อกสมรภูมิ 3v3 Squad เต็มรูปแบบ!',
    description:
      'หุบผาดินแดงที่กองกำลัง Void ลักลอบขุดคริสตัลโลหิตโบราณเพื่อสร้างอาวุธต้องห้าม ปลดล็อกการจัดทัพ 3v3 Squad ตั้งแต่ด่าน 5-6 เพื่อโค่นกองทัพเหมืองและช่วยบาซิลิสก์',
    mapImg: '/assets/maps/chapter5_crimson_mines_map.jpg',
    bgImg: '/assets/backgrounds/chapter5_crimson_crystal_mines.webp',
    endingImg: '/assets/cutscenes/chapter5_ending.webp',
  },
  {
    chapter: 6,
    nameTh: 'ทะเลทรายสุริยคราสทมิฬ',
    nameEn: 'The Sunscorched Void Dunes',
    modeBadge: '3v3 SQUAD เต็มรูปแบบ',
    bossName: 'พญากริฟฟอนสุริยัน',
    unlockHighlight: 'สมรภูมิ 3v3 ครบ 10 ด่าน & เนื้อเรื่องไล่ล่าบนพื้นโลก',
    description:
      'หลังรอดพ้นจากการถล่มเหมืองของราชา Void คุณโผล่ขึ้นกลางทะเลทรายใต้เงาสุริยคราสสีม่วง นำทัพ 3v3 ฝ่ามหาวิหารสุริยันเพื่อปลดปล่อยพญากริฟฟอนสุริยัน',
    mapImg: '/assets/maps/chapter6_sunscorched_dunes_map.jpg',
    bgImg: '/assets/backgrounds/chapter6_sunscorched_dunes.webp',
    endingImg: '/assets/cutscenes/chapter6_ending.webp',
  },
  {
    chapter: 7,
    nameTh: 'ดินแดนลอยฟ้าพายุอัสนี Void',
    nameEn: 'The Floating Storm Citadel',
    modeBadge: '3v3 SQUAD',
    bossName: 'ธันเดอร์เบิร์ด จ้าวพายุอัสนี',
    unlockHighlight: 'ทำลายแกนพลังงานลม & สายฟ้ากลางเวหา',
    description:
      'พญากริฟฟอนสุริยันพาคุณทะยานขึ้นสู่เกาะศิลาลอยฟ้าของพวก Void ที่ดูดกลืนพลังลมและสายฟ้า นำทัพ 3v3 ทลายแกนพายุและปลดปล่อยธันเดอร์เบิร์ด',
    mapImg: '/assets/maps/chapter7_floating_citadel_map.jpg',
    bgImg: '/assets/backgrounds/chapter7_floating_void_citadel.webp',
    endingImg: '/assets/cutscenes/chapter7_ending.webp',
  },
  {
    chapter: 8,
    nameTh: 'นครเยือกแข็งแห่งความว่างเปล่า',
    nameEn: 'The Frostbound Void City',
    modeBadge: '3v3 SQUAD',
    bossName: 'เวนดิโก & เยติผู้พิทักษ์หุบเขาหิมะ',
    unlockHighlight: 'ศึกฝ่าพายุเหมันต์และเปิดประตูมิติสู่อาณาจักร Void',
    description:
      'หลังเกาะลอยฟ้าพังถล่ม ธันเดอร์เบิร์ดโฉบช่วยคุณลงสู่นครโบราณที่ถูกหิมะแช่แข็งทั้งเมือง นำทัพ 3v3 โค่นเวนดิโกและปลดปล่อยเยติผู้พิทักษ์',
    mapImg: '/assets/maps/chapter8_frostbound_city_map.jpg',
    bgImg: '/assets/backgrounds/chapter8_frostbound_void_city.webp',
    endingImg: '/assets/cutscenes/chapter8_ending.webp',
  },
  {
    chapter: 9,
    nameTh: 'ระเบียงกระจกเงาแห่งสุญญากาศ',
    nameEn: 'The Shattered Void Corridor',
    modeBadge: '3v3 SQUAD (บอสมิติ)',
    bossName: 'พญาจิ้งจอกเก้าหาง & ร่างแยกแห่งราชา Void',
    unlockHighlight: 'เผชิญหน้าร่างแยกแห่งราชา Void เป็นครั้งแรก',
    description:
      'ผนึกน้ำแข็งคลายออกเผยประตูมิติสู่ระเบียงกระจกเงาแห่งสุญญากาศ ฝ่ากองทัพองครักษ์มิติ ปลดปล่อยจิ้งจอกเก้าหาง และปะทะ “ร่างแยกแห่งราชา Void”',
    mapImg: '/assets/maps/chapter9_void_corridor_map.jpg',
    bgImg: '/assets/backgrounds/chapter9_shattered_void_corridor.webp',
    endingImg: '/assets/cutscenes/chapter9_ending.webp',
  },
  {
    chapter: 10,
    nameTh: 'บัลลังก์ใจกลางสุญญากาศ',
    nameEn: 'The Hollow Nexus',
    modeBadge: '3v3 FINAL BOSS',
    bossName: 'ราชา Void ร่างจริง (ไร้จุดอ่อนธาตุ)',
    unlockHighlight: 'บทสรุปภาคแรก & เปิดประตูสู่ความท้าทายระดับเอนด์เกม',
    description:
      'ก้าวข้ามรอยแยกสุดท้ายเข้าสู่ใจกลางอาณาจักร Void ปลดปล่อยสฟิงซ์เหล็กกล้าและพญาฟีนิกซ์ เพื่อเผชิญหน้ากับ “ราชา Void ร่างจริง” ที่ไร้จุดอ่อนธาตุ!',
    mapImg: '/assets/maps/chapter10_hollow_nexus_map.jpg',
    bgImg: '/assets/backgrounds/chapter10_hollow_nexus.webp',
    endingImg: '/assets/cutscenes/chapter10_ending.webp',
  },
  {
    chapter: 11,
    nameTh: 'ป่าฝนหมอกสุญญากาศ',
    nameEn: 'The Void-Misted Rainforest',
    modeBadge: '3v3 NIGHTMARE ARC',
    bossName: 'ไฮดราพฤกษา (พญาทานูกิ & พญาเสือสมิง)',
    unlockHighlight: 'บทเริ่มต้นดินแดนฝันร้าย — หมอกม่วงและกองทัพ Void รุ่นอัปเกรด',
    description:
      'หลังถูกราชา Void ซัดกลับมายังป่าฝนที่คุ้นเคยซึ่งถูกหมอกสีม่วงกลืนกิน ฝ่ากองทัพ Void สุดแกร่ง ปลดปล่อยพญาทานูกิและพญาเสือสมิง ก่อนชำระล้าง “ไฮดราพฤกษา” ณ ต้นไม้โลก!',
    mapImg: '/assets/maps/chapter11_void_rainforest_map.webp',
    bgImg: '/assets/backgrounds/chapter11_void_rainforest.webp',
    endingImg: '/assets/cutscenes/chapter11_ending.webp',
  },
  {
    chapter: 12,
    nameTh: 'นครต้องสาปใต้ห้วงสมุทร',
    nameEn: 'The Sunken Cursed Abyssal City',
    modeBadge: '3v3 → ปลดล็อก 4v4 GRAND (ด่าน 12-6)',
    bossName: 'คราเคน (วาฬสเปิร์ม & ไซเรน)',
    unlockHighlight: 'ปลดล็อกศึก 4v4 Grand Squad ที่ด่าน 12-6! เมืองโบราณก้นมหาสมุทรใต้ไอหมอกสีม่วง',
    description:
      'ดำดิ่งสู่เมืองโบราณใต้มหาสมุทรลึกสุดขีดที่มืดหม่นและถูกหมอกสีม่วงปกคลุม ปลดล็อกระบบจัดทีม 4v4 Grand Squad (จำกัดสูงสุด 2 ตัว/สาย) ที่ด่าน 12-6 สยบวาฬสเปิร์มและไซเรน ก่อนเผชิญหน้ากับ “คราเคน”!',
    mapImg: '/assets/maps/chapter12_sunken_city_map.webp',
    bgImg: '/assets/backgrounds/chapter12_sunken_abyssal_city.webp',
    endingImg: '/assets/cutscenes/chapter12_ending.webp',
  },
  {
    chapter: 13,
    nameTh: 'ดินแดนแม็กม่าปะทุนิรันดร์',
    nameEn: 'The Eternal Erupting Magma Caldera',
    modeBadge: '4v4 GRAND • NIGHTMARE ARC III',
    bossName: 'เบฮีมอธ (แรด & คาโตเบลปัส)',
    unlockHighlight: 'สมรภูมิ 4v4 เต็มรูปแบบ 10 ด่าน! ใจกลางปล่องภูเขาไฟยักษ์ใต้ไอหมอกสีม่วง',
    description:
      'ก้าวลงสู่ปล่องภูเขาไฟขนาดมหึมาที่ธารแม็กม่าและลาวาปะทุตลอดกาลท่ามกลางหมอกสีม่วง สยบแรดคลั่งและคาโตเบลปัส ก่อนเผชิญหน้ากับ “เบฮีมอธ” จ้าวแผ่นดินไหว!',
    mapImg: '/assets/maps/chapter13_magma_caldera_map.webp',
    bgImg: '/assets/backgrounds/chapter13_eternal_magma_caldera.webp',
    endingImg: '/assets/cutscenes/chapter13_ending.webp',
  },
  {
    chapter: 14,
    nameTh: 'โรงงานอุตสาหกรรมประหลาดใต้พิภพ',
    nameEn: 'The Subterranean Arcane Foundry',
    modeBadge: '4v4 GRAND • NIGHTMARE ARC IV',
    bossName: 'พญาไอบิส ธอธ (เต่าสแนปปิ้งเกราะหนาม & ไคเมรา)',
    unlockHighlight: 'สมรภูมิ 4v4 ในโรงงานจักรกลขนาดมหึมาใต้ดินที่ยังคงเดินเครื่องทำงานเต็มกำลัง',
    description:
      'บุกเข้าสู่โรงงานอุตสาหกรรมลึกลับใต้พิภพที่ยังเดินเครื่องผลิตกองทัพจักรกล Void สยบเต่าสแนปปิ้งเกราะหนามและไคเมรา ก่อนปลดปล่อย “พญาไอบิส ธอธ” ณ หอควบคุมตราชั่ง!',
    mapImg: '/assets/maps/chapter14_arcane_foundry_map.webp',
    bgImg: '/assets/backgrounds/chapter14_subterranean_foundry.webp',
    endingImg: '/assets/cutscenes/chapter14_ending.webp',
  },
  {
    chapter: 15,
    nameTh: 'โรงไฟฟ้าพายุอัสนีสุญญากาศ',
    nameEn: 'The Void-Storm Power Plant',
    modeBadge: '4v4 GRAND • NIGHTMARE ARC V',
    bossName: 'พญาขุย (อินทรี & ไรจู)',
    unlockHighlight: 'สมรภูมิ 4v4 ในโรงไฟฟ้าขนาดมหึมาที่สูบพลังจากสัตว์ธาตุสายฟ้าและกังหันลมยักษ์',
    description:
      'บุกสถานีผลิตไฟฟ้าขนาดใหญ่ที่เต็มไปด้วยกระแสไฟฟ้าแรงสูงและกังหันลมยักษ์ ปลดปล่อยอินทรีและไรจู ก่อนสยบ “พญาขุย” เจ้าแห่งกลองอัสนีบาต!',
    mapImg: '/assets/maps/chapter15_storm_powerplant_map.webp',
    bgImg: '/assets/backgrounds/chapter15_void_storm_powerplant.webp',
    endingImg: '/assets/cutscenes/chapter15_ending.webp',
  },
  {
    chapter: 16,
    nameTh: 'โรงงานทดลองเพาะเชื้อดัดแปลงพันธุกรรมเถื่อนแห่งความมืดมิด',
    nameEn: 'The Abyssal Bio-Genetics Laboratory',
    modeBadge: '4v4 GRAND • NIGHTMARE ARC VI',
    bossName: 'เบลเซบับ (อัมมิต & พญาราชินีผึ้ง)',
    unlockHighlight: 'สมรภูมิ 4v4 ศูนย์ทดลองชีวภาพและเครื่องมือแพทย์ทันสมัยใจกลางหุบเขามืดมิด',
    description:
      'บุกเข้าสู่โรงงานทดลองเพาะเชื้อดัดแปลงพันธุกรรมเถื่อนใจกลางหุบเขา สยบอัมมิตและพญาราชินีผึ้ง ก่อนปิดตายห้องปฏิบัติการอเวจีของ “เบลเซบับ”!',
    mapImg: '/assets/maps/chapter16_biolab_valley_map.webp',
    bgImg: '/assets/backgrounds/chapter16_abyssal_biolab.webp',
    endingImg: '/assets/cutscenes/chapter16_ending.webp',
  },
  {
    chapter: 17,
    nameTh: 'สุสานแช่แข็งแห่งอาร์กเตติกส์',
    nameEn: 'The Cryogenic Arctic Necropolis',
    modeBadge: '4v4 GRAND • NIGHTMARE ARC VII',
    bossName: 'เฟนริร์ (เสือดาวหิมะ & ฮราเอสเวลก์)',
    unlockHighlight: 'สมรภูมิ 4v4 คลังแช่แข็งเชื้อไวรัสโบราณและสุสานซากสัตว์ทดลองใต้ธารน้ำแข็ง',
    description:
      'บุกสุสานแช่แข็งแห่งอาร์กเตติกส์ที่ปกคลุมด้วยไอหมอกสุญญากาศ ปลดปล่อยเสือดาวหิมะและฮราเอสเวลก์ ก่อนสยบหมาป่าเหมันต์ “เฟนริร์” และปิดผนึกคลังไวรัสโบราณ!',
    mapImg: '/assets/maps/chapter17_arctic_necropolis_map.webp',
    bgImg: '/assets/backgrounds/chapter17_arctic_cryo_necropolis.webp',
    endingImg: '/assets/cutscenes/chapter17_ending.webp',
  },
  {
    chapter: 18,
    nameTh: 'ดินแดนผลึก 12 ธาตุอโคจร',
    nameEn: 'The 12-Elemental Cursed Crystal Convergence',
    modeBadge: '4v4 GRAND • 12-ELEMENT GAUNTLET',
    bossName: '12 ฝูงมินิวอยด์ (12 ด่านย่อย ไม่มีบอส)',
    unlockHighlight: 'บททดสอบ 12 ด่านย่อยธาตุล้วน รวมผลึกทั้ง 12 ธาตุไว้ในแผนที่เดียว!',
    description:
      'ธารน้ำแข็งที่ละลายปลุกฝูง Mini-Void ครบทั้ง 12 ธาตุให้ออกอาละวาด! พิชิต 12 ด่านย่อยธาตุล้วน (18-1 ถึง 18-12) ด้วยการจัดทีม 4v4 แก้ทางธาตุเพื่อคืนสมดุลให้ดินแดนผลึก!',
    mapImg: '/assets/maps/chapter18_12elements_crystal_map.webp',
    bgImg: '/assets/backgrounds/chapter18_cursed_crystal_realm.webp',
    endingImg: '/assets/cutscenes/chapter18_ending.webp',
  },
  {
    chapter: 19,
    nameTh: 'ห้วงมิติแห่งความทรงจำ',
    nameEn: 'The Ethereal Rift of Memories',
    modeBadge: '4v4 GRAND • MEMORY BOSS DUOS',
    bossName: '20 บอสความทรงจำในอดีต (ด่านละ 2 ตัว)',
    unlockHighlight: '10 ด่านคู่บอสความทรงจำจากบทที่ 1–17 (ยกเว้นบอส Void) ระดับความยากเท่ากันทุกด่าน!',
    description:
      'ก้าวเข้าสู่ห้วงมิติอันว่างเปล่าที่ปกคลุมด้วยกลุ่มควันสีเทาแห่งความทรงจำ! พิชิตภาพจำลองบอสเก่าคู่ละ 2 ตัวครบ 10 ด่านด้วยทีม 4v4 เพื่อพิสูจน์การเติบโตของคุณ!',
    mapImg: '/assets/maps/chapter19_memory_rift_map.webp',
    bgImg: '/assets/backgrounds/chapter19_ethereal_memory_rift.webp',
    endingImg: '/assets/cutscenes/chapter19_ending.webp',
  },
  {
    chapter: 20,
    nameTh: 'บัลลังก์ความว่างเปล่า — ศึกตัดสินสุดท้าย',
    nameEn: 'The Throne of Emptiness: Final Reckoning',
    modeBadge: '4v4 GRAND • GRAND FINALE (4v1 BOSS)',
    bossName: 'จักรพรรดิราชา Void เต็มพลัง (4 รุม 1)',
    unlockHighlight: 'บทสรุปสุดท้าย! ฝ่ากองทัพ Void ทุกบทสู่ศึก 4v1 ปะทะราชา Void โจมตีหมู่ทุกสกิล!',
    description:
      'บุกขึ้นสู่บัลลังก์ต้องสาปแห่งกิเลสและความรุนแรง ฝ่ากองกำลัง Void และ Mini-Void จากทุกบทที่ผ่านมา ก่อนเข้าสู่ศึกตัดสิน 4 รุม 1 กับจักรพรรดิราชา Void เต็มพลังเพื่อทวงคืนโลก Animalia!',
    mapImg: '/assets/maps/chapter20_throne_of_emptiness_map.webp',
    bgImg: '/assets/backgrounds/chapter20_throne_of_emptiness.webp',
    endingImg: '/assets/cutscenes/chapter20_ending.webp',
  },
];

const HERO_SPOTLIGHTS: GuideHeroSpotlight[] = [
  { id: 'azure_dragon', name: 'มังกรฟ้า', elementTh: '✨ แสง', role: 'Assassin' },
  { id: 'naga', name: 'พญานาค', elementTh: '💧 น้ำ', role: 'Tank' },
  { id: 'behemoth', name: 'เบฮีมอธ', elementTh: '🪨 ดิน', role: 'Striker' },
  { id: 'leviathan', name: 'เลเวียธาน', elementTh: '💧 น้ำ', role: 'Striker' },
  { id: 'garuda', name: 'พญาครุฑ', elementTh: '🌪️ ลม', role: 'Striker' },
  { id: 'thunderbird', name: 'ธันเดอร์เบิร์ด', elementTh: '⚡ สายฟ้า', role: 'Striker' },
  { id: 'fenrir', name: 'เฟนริร์', elementTh: '❄️ น้ำแข็ง', role: 'Striker' },
  { id: 'verdant_hydra', name: 'ไฮดราพฤกษา', elementTh: '🌿 พืช', role: 'Striker' },
  { id: 'king_basilisk', name: 'บาซิลิสก์', elementTh: '☠️ พิษ', role: 'Striker' },
  { id: 'cerberus', name: 'เซอร์เบอรัส', elementTh: '🌑 มืด', role: 'Striker' },
  { id: 'solar_griffin', name: 'กริฟฟอนสุริยัน', elementTh: '✨ แสง', role: 'Striker' },
  { id: 'nine_tailed_fox', name: 'จิ้งจอกเก้าหาง', elementTh: '🔮 พลังจิต', role: 'Striker' },
];

const GUIDE_DUNGEONS: GuideDungeon[] = [
  {
    name: '🔮 วิหารศิลาธาตุบรรพกาล',
    img: '/assets/backgrounds/dungeon_elemental_sanctum.webp',
    desc: 'หมุนเวียนธาตุรายวัน จันทร์–อาทิตย์ สำหรับฟาร์มหินธาตุอัปเกรดสัตว์',
    reward: 'หินธาตุ 12 ธาตุ',
  },
  {
    name: '⚒️ เหมืองศิลาตีบวก & มนตรา',
    img: '/assets/backgrounds/dungeon_enhance_forge.webp',
    desc: 'แหล่งหลักของหินตีบวกและผงมนตราสำหรับอัปเกรดอุปกรณ์',
    reward: 'หินตีบวก + ผงมนตรา',
  },
  {
    name: '📜 หอแบบร่างโบราณ',
    img: '/assets/backgrounds/dungeon_blueprint_vault.jpg',
    desc: 'ล่าใบคราฟต์อาวุธ/เกราะระดับ B–SS และเศษศิลาเครื่องประดับ',
    reward: 'ใบคราฟต์ + เศษเครื่องประดับ',
  },
  {
    name: '📖 หอคัมภีร์วิชายุทธ์',
    img: '/assets/backgrounds/dungeon_scroll_hall.jpg',
    desc: 'ฟาร์มคัมภีร์สกิลระดับ M / L เลือกสายธาตุหรือสายไร้ธาตุได้',
    reward: 'คัมภีร์สกิล M / L',
  },
  {
    name: '👻 แท่นศิลาบอสวิญญาณ',
    img: '/assets/backgrounds/dungeon_spirit_shrine.webp',
    desc: 'ปราบบอสประจำวันรับเศษสัตว์สุ่มและเศษวิญญาณบริสุทธิ์แบบเลือกตัว',
    reward: 'เศษสัตว์ + Omni Shards',
  },
  {
    name: '🥚 ดันเจี้ยนล่าไข่ (อ./พฤ./อา.)',
    img: '/assets/backgrounds/dungeon_egg_nest.webp',
    desc: '3 โหมดพิเศษไม่ซ้ำกัน: ไล่ล่าจอมโจร / พิทักษ์รังไข่ / บุกรังลับ 3 ห้อง',
    reward: 'ไข่ธรรมดา / ทอง / ตำนาน',
  },
  {
    name: '✨ ลานฝึกสัตว์ป่า (Pet EXP)',
    img: '/assets/backgrounds/dungeon_food_hunting.webp',
    desc: 'ฟาร์ม Pet EXP ปริมาณมากเพื่อเร่งเลเวลให้ทีมหลักและสัตว์เลี้ยงตัวใหม่',
    reward: 'Pet EXP จำนวนมาก',
  },
  {
    name: '🪙 คลังทองคำโบราณ',
    img: '/assets/backgrounds/dungeon_gold_treasury.webp',
    desc: 'แหล่งฟาร์มเหรียญทองสำหรับตีบวก คราฟต์ และอัปเกรดทุกอย่าง',
    reward: 'เหรียญทองจำนวนมาก',
  },
];

function initMobileMenu(): void {
  const toggleBtn = document.getElementById('nav-mobile-toggle');
  const navLinks = document.getElementById('nav-links');
  if (!toggleBtn || !navLinks) return;

  toggleBtn.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggleBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

function initLightbox(): void {
  const modal = document.getElementById('guide-lightbox');
  const imgEl = document.getElementById('lightbox-img') as HTMLImageElement | null;
  const captionEl = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  if (!modal || !imgEl || !captionEl || !closeBtn) return;

  const openLightbox = (src: string, caption: string) => {
    imgEl.src = src;
    imgEl.alt = caption;
    captionEl.textContent = caption;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  };

  const closeLightbox = () => {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  };

  document.addEventListener('click', e => {
    const trigger = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-lightbox]');
    if (!trigger) return;
    const src = trigger.dataset.lightbox;
    const caption = trigger.dataset.caption || '';
    if (src) openLightbox(src, caption);
  });

  closeBtn.addEventListener('click', closeLightbox);
  modal.addEventListener('click', e => {
    if (e.target === modal) closeLightbox();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeLightbox();
  });
}

function initChapterExplorer(): void {
  const pillsBar = document.getElementById('chapter-pills-bar');
  const spotlight = document.getElementById('chapter-spotlight');
  if (!pillsBar || !spotlight) return;

  let activeChapter = 1;

  const renderChapter = (chNum: number) => {
    activeChapter = chNum;
    const ch = GUIDE_CHAPTERS.find(c => c.chapter === chNum) || GUIDE_CHAPTERS[0];

    pillsBar.querySelectorAll<HTMLButtonElement>('.chapter-pill').forEach(btn => {
      const isSelected = Number(btn.dataset.ch) === activeChapter;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-selected', String(isSelected));
    });

    spotlight.innerHTML = `
      <div class="ch-visuals">
        <div class="ch-map-frame" data-lightbox="${ch.mapImg}" data-caption="แผนที่บทที่ ${ch.chapter}: ${ch.nameTh} (${ch.nameEn})">
          <img src="${ch.mapImg}" alt="แผนที่บทที่ ${ch.chapter}" />
          <span class="zoom-badge">🗺️ แผนที่บทที่ ${ch.chapter} (คลิกขยาย)</span>
        </div>
        <div class="ch-sub-thumbs">
          <div class="ch-thumb-box" data-lightbox="${ch.bgImg}" data-caption="สมรภูมิบทที่ ${ch.chapter}: ${ch.nameTh}">
            <img src="${ch.bgImg}" alt="สมรภูมิบทที่ ${ch.chapter}" loading="lazy" />
            <span class="ch-thumb-label">⚔️ ฉากต่อสู้</span>
          </div>
          <div class="ch-thumb-box" data-lightbox="${ch.endingImg}" data-caption="คัตซีนจบบทที่ ${ch.chapter}: ${ch.nameTh}">
            <img src="${ch.endingImg}" alt="คัตซีนจบบทที่ ${ch.chapter}" loading="lazy" />
            <span class="ch-thumb-label">🎬 คัตซีนท้ายบท</span>
          </div>
        </div>
      </div>

      <div class="ch-info">
        <div class="ch-info-kicker">
          <span class="ch-badge-num">บทที่ ${ch.chapter} / 10</span>
          <span class="ch-badge-mode">${ch.modeBadge}</span>
        </div>
        <h3>${ch.nameTh}</h3>
        <div class="ch-info-en">${ch.nameEn}</div>
        <p class="ch-desc">${ch.description}</p>

        <div class="ch-meta-grid">
          <div class="ch-meta-item">
            <small>👑 บอสประจำบท (ด่าน ${ch.chapter}-10)</small>
            <strong>${ch.bossName}</strong>
          </div>
          <div class="ch-meta-item">
            <small>🔓 จุดเด่น &amp; สิ่งที่ปลดล็อก</small>
            <strong>${ch.unlockHighlight}</strong>
          </div>
        </div>
      </div>
    `;
  };

  pillsBar.innerHTML = GUIDE_CHAPTERS.map(
    ch => `
      <button type="button" class="chapter-pill ${ch.chapter === 1 ? 'active' : ''}" data-ch="${ch.chapter}" role="tab">
        บทที่ ${ch.chapter}
      </button>
    `
  ).join('');

  pillsBar.addEventListener('click', e => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.chapter-pill');
    if (!btn) return;
    renderChapter(Number(btn.dataset.ch));
  });

  renderChapter(1);
}

function initSystemTabs(): void {
  const tabsBar = document.getElementById('sys-tabs-bar');
  if (!tabsBar) return;

  tabsBar.addEventListener('click', e => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[data-sys-tab]');
    if (!btn) return;
    const target = btn.dataset.sysTab;
    if (!target) return;

    tabsBar.querySelectorAll<HTMLButtonElement>('[data-sys-tab]').forEach(t => {
      t.classList.toggle('active', t.dataset.sysTab === target);
    });

    document.querySelectorAll<HTMLElement>('[data-sys-panel]').forEach(panel => {
      panel.classList.toggle('active', panel.dataset.sysPanel === target);
    });
  });
}

function initElementExplorer(): void {
  const picker = document.getElementById('elem-picker-grid');
  const detail = document.getElementById('elem-detail-card');
  if (!picker || !detail) return;

  const elements = elementsData.elements;
  const byId = new Map(elements.map(el => [el.id, el]));

  const renderElementDetail = (elemId: string) => {
    const el = byId.get(elemId) || elements[0];
    picker.querySelectorAll<HTMLButtonElement>('.elem-btn').forEach(btn => {
      const isActive = btn.dataset.elemId === el.id;
      btn.classList.toggle('active', isActive);
      btn.style.borderColor = isActive ? el.color : 'transparent';
      btn.style.background = isActive ? `${el.color}22` : '';
    });

    const renderMiniPill = (id: string) => {
      const target = byId.get(id);
      if (!target) return '';
      return `<span class="elem-mini-pill" style="background:${target.color}; color:${target.textColor};">${target.icon} ${target.name}</span>`;
    };

    detail.innerHTML = `
      <div class="elem-selected-hero">
        <div class="elem-selected-orb" style="background:${el.color}; color:${el.textColor};">${el.icon}</div>
        <div>
          <h4>ธาตุ${el.name}</h4>
          <small>โบนัสสกิลตรงธาตุ: +20% ดาเมจ</small>
        </div>
      </div>

      <div class="elem-match-box is-strong">
        <h5>✅ โจมตีชนะทาง (+30% ดาเมจ / ×1.30)</h5>
        <div class="elem-match-pills">
          ${el.strongAgainst.map(renderMiniPill).join('')}
        </div>
      </div>

      <div class="elem-match-box is-weak">
        <h5>⚠️ แพ้ทาง / โดนตีแรงขึ้น (-15% เมื่อตีสวน / ×0.85)</h5>
        <div class="elem-match-pills">
          ${el.weakAgainst.map(renderMiniPill).join('')}
        </div>
      </div>
    `;
  };

  picker.innerHTML = elements
    .map(
      el => `
        <button type="button" class="elem-btn" data-elem-id="${el.id}">
          <span>${el.icon}</span>
          <span>${el.name}</span>
        </button>
      `
    )
    .join('');

  picker.addEventListener('click', e => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('.elem-btn');
    if (!btn || !btn.dataset.elemId) return;
    renderElementDetail(btn.dataset.elemId);
  });

  renderElementDetail('fire');
}

function initHeroShowcase(): void {
  const grid = document.getElementById('hero-sprites-grid');
  if (!grid) return;

  grid.innerHTML = HERO_SPOTLIGHTS.map(
    h => `
      <article class="hero-sprite-card">
        <div class="hero-sprite-stage">
          <img src="/assets/sprites/${h.id}/${h.id}_idle.png" alt="${h.name}" loading="lazy" />
        </div>
        <strong>${h.name}</strong>
        <div class="hero-sprite-meta">${h.elementTh} • ${h.role}</div>
      </article>
    `
  ).join('');
}

function initDungeonsGrid(): void {
  const grid = document.getElementById('dungeons-grid');
  if (!grid) return;

  grid.innerHTML = GUIDE_DUNGEONS.map(
    d => `
      <article class="dungeon-card">
        <div class="dungeon-img-wrap" data-lightbox="${d.img}" data-caption="${d.name} — ${d.desc}">
          <img src="${d.img}" alt="${d.name}" loading="lazy" />
        </div>
        <div class="dungeon-body">
          <h4>${d.name}</h4>
          <p>${d.desc}</p>
          <span class="dungeon-reward-tag">🎁 ${d.reward}</span>
        </div>
      </article>
    `
  ).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initLightbox();
  initChapterExplorer();
  initSystemTabs();
  initElementExplorer();
  initHeroShowcase();
  initDungeonsGrid();
});
