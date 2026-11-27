/**
 * Test Suite: Pet Accessory & Equipment System (Phase 1)
 * ทดสอบโครงสร้างข้อมูลพื้นฐาน คลังไอเทม และการคำนวณสเตตัสอุปกรณ์
 */

import {
  equipmentManager,
  ACCESSORY_TEMPLATES,
  ACCESSORY_SETS,
  getAccessoryTotalStats,
  combineAccessoryStats,
  computeActiveSetBonuses,
  computeHeroEquippedAccessoryStats,
  computeHeroSizeEnchantModifiers,
  createAccessoryInstance,
  type AccessorySlot,
  type AccessoryItem,
  type AccessoryStats,
  type EnchantAffix,
} from '../engine/equipment_manager';
import { saveManager, type PlayerSaveData } from '../engine/save_manager';
import { BattleSession, computeHeroStats, createFighter, getEffectiveStats } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`  ❌ FAILED ASSERT: ${msg}`);
    throw new Error(`Assert failed: ${msg}`);
  }
  console.log(`  ✓ ${msg}`);
}

async function runEquipmentPhase1Tests() {
  console.log('======================================================================');
  console.log('  ทดสอบระบบเครื่องประดับสัตว์เลี้ยง Phase 1: Core Data & Stat Integration ');
  console.log('======================================================================\n');

  // 【 1. ตรวจสอบแม่แบบเครื่องประดับและแคตตาล็อกชุดเซ็ต 】
  console.log('【 1. ตรวจสอบแม่แบบเครื่องประดับและแคตตาล็อกชุดเซ็ต 】');
  const allTemplates = equipmentManager.getAllTemplates();
  assert(allTemplates.length >= 16, `พบแม่แบบเครื่องประดับอย่างน้อย 16 ชิ้น (พบ ${allTemplates.length} ชิ้น)`);

  const sets = equipmentManager.getAllSetBonuses();
  assert(sets.length >= 4, `พบชุดเซ็ตเครื่องประดับครบ 4 เซ็ต (พบ ${sets.length} เซ็ต)`);

  const roaringBeast = equipmentManager.getSetBonus('roaring_beast');
  assert(Boolean(roaringBeast), 'พบเซ็ต roaring_beast (พยัคฆ์คำราม)');
  assert(roaringBeast?.stats2pc.cri === 15, 'เซ็ตพยัคฆ์คำราม 2 ชิ้น มอบ CRI +15%');
  assert(roaringBeast?.stats4pc.armorBreak === 25, 'เซ็ตพยัคฆ์คำราม 4 ชิ้น มอบ Armor Break +25%');

  const forestGuardian = equipmentManager.getSetBonus('forest_guardian');
  assert(Boolean(forestGuardian), 'พบเซ็ต forest_guardian (ผู้พิทักษ์ป่าลึก)');
  assert(forestGuardian?.stats2pc.maxHp === 200, 'เซ็ตผู้พิทักษ์ป่าลึก 2 ชิ้น มอบ Max HP +200');
  assert(forestGuardian?.stats4pc.def === 40, 'เซ็ตผู้พิทักษ์ป่าลึก 4 ชิ้น มอบ DEF +40');

  const zephyrSwift = equipmentManager.getSetBonus('zephyr_swift');
  assert(Boolean(zephyrSwift), 'พบเซ็ต zephyr_swift (วายุพริบตา)');
  assert(zephyrSwift?.stats2pc.spd === 18, 'เซ็ตวายุพริบตา 2 ชิ้น มอบ SPD +18');

  const titanGranite = equipmentManager.getSetBonus('titan_granite');
  assert(Boolean(titanGranite), 'พบเซ็ต titan_granite (ปราการศิลาไททัน)');
  assert(titanGranite?.stats2pc.def === 25, 'เซ็ตปราการศิลา 2 ชิ้น มอบ DEF +25');
  console.log('  -> ผ่านการตรวจสอบแม่แบบเครื่องประดับและชุดเซ็ต\n');

  // 【 2. ตรวจสอบการสร้างไอเทมและการคำนวณ Enhance & Enchant 】
  console.log('【 2. ตรวจสอบการสร้างไอเทมและการคำนวณ Enhance & Enchant 】');
  const baseBracelet = createAccessoryInstance('acc_bracelet_beast', 0);
  assert(baseBracelet.defId === 'acc_bracelet_beast', 'สร้างไอเทมตรงตามแม่แบบ');
  assert(baseBracelet.slotType === 'bracelet', 'ประเภทสล็อตถูกต้องเป็น bracelet');
  assert(baseBracelet.rarity === 'S', 'ระดับความหายากถูกต้องเป็น S');
  assert(baseBracelet.enhanceLevel === 0, 'ระดับบวกเริ่มต้นคือ 0');

  // สเตตัสที่ +0 ต้องเท่ากับ Base Stat
  const stats0 = getAccessoryTotalStats(baseBracelet);
  assert(stats0.atk === 35, 'พลังโจมตีที่ +0 เท่ากับสเตตัสฐาน (35)');
  assert(stats0.armorBreak === 10, 'เจาะเกราะที่ +0 เท่ากับสเตตัสฐาน (10)');

  // สเตตัสที่ +10 ต้องเพิ่มขึ้น 1 + (10 * 0.08) = 1.8 เท่า
  const enhancedBracelet = createAccessoryInstance('acc_bracelet_beast', 10);
  const stats10 = getAccessoryTotalStats(enhancedBracelet);
  const expectedAtk10 = Math.round(35 * 1.8); // 63
  assert(stats10.atk === expectedAtk10, `พลังโจมตีที่ +10 เพิ่มขึ้นตามสูตร 1.8x (${stats10.atk} === ${expectedAtk10})`);

  // สเตตัสเมื่อมี Enchant ออปชั่นเสริม
  const enchants: EnchantAffix[] = [
    {
      id: 'affix_atk_1',
      name: 'กรงเล็บคมกริบ',
      statKey: 'atk',
      value: 15,
      description: 'เพิ่มพลังโจมตี +15',
    },
    {
      id: 'affix_cri_1',
      name: 'เล็งจุดตาย',
      statKey: 'cri',
      value: 5,
      description: 'เพิ่มอัตราคริติคอล +5%',
    },
  ];

  const enchantedBracelet = createAccessoryInstance('acc_bracelet_beast', 5, enchants);
  const statsEnchanted = getAccessoryTotalStats(enchantedBracelet);
  const baseAtk5 = Math.round(35 * (1 + 5 * 0.08)); // 35 * 1.4 = 49
  const expectedTotalAtk = baseAtk5 + 15; // 49 + 15 = 64
  assert(statsEnchanted.atk === expectedTotalAtk, `สเตตัสรวม Enhance + Enchant ถูกต้อง (${statsEnchanted.atk} === ${expectedTotalAtk})`);
  assert(statsEnchanted.cri === 5, 'ได้รับค่าคริติคอล +5% จาก Enchant');
  console.log('  -> ผ่านการตรวจสอบการคำนวณ Enhance & Enchant\n');

  // 【 3. ตรวจสอบการรวมสเตตัสและเซ็ตโบนัส (Set Bonus Logic) 】
  console.log('【 3. ตรวจสอบการรวมสเตตัสและเซ็ตโบนัส (Set Bonus Logic) 】');
  const b1 = createAccessoryInstance('acc_bracelet_beast', 0);
  const n1 = createAccessoryInstance('acc_necklace_beast', 0);
  const r1 = createAccessoryInstance('acc_ring_beast_1', 0);
  const r2 = createAccessoryInstance('acc_ring_beast_2', 0);

  // สวม 1 ชิ้น: ยังไม่มีเซ็ตโบนัส
  const eq1 = { bracelet: b1, necklace: null, ring_left: null, ring_right: null };
  const sets1 = computeActiveSetBonuses(eq1);
  assert(sets1.length === 0, 'สวมใส่ 1 ชิ้น ยังไม่เปิดใช้งานเซ็ตโบนัส');

  // สวม 2 ชิ้น: เปิดใช้งาน 2pc
  const eq2 = { bracelet: b1, necklace: n1, ring_left: null, ring_right: null };
  const sets2 = computeActiveSetBonuses(eq2);
  assert(sets2.length === 1, 'สวมใส่ 2 ชิ้น เปิดใช้งานเซ็ตโบนัส 1 ชุด');
  assert(sets2[0].active2pc === true, 'เปิดใช้งานโบนัส 2 ชิ้นสำเร็จ');
  assert(sets2[0].active4pc === false, 'โบนัส 4 ชิ้นยังไม่เปิดใช้งาน');

  // สวมครบ 4 ชิ้น: เปิดใช้งานทั้ง 2pc และ 4pc
  const eq4 = { bracelet: b1, necklace: n1, ring_left: r1, ring_right: r2 };
  const sets4 = computeActiveSetBonuses(eq4);
  assert(sets4.length === 1, 'สวมใส่ 4 ชิ้น ตรวจพบชุดเซ็ต');
  assert(sets4[0].active2pc === true, 'โบนัส 2 ชิ้นเปิดใช้งาน');
  assert(sets4[0].active4pc === true, 'โบนัส 4 ชิ้นเปิดใช้งาน');
  console.log('  -> ผ่านการตรวจสอบตรรกะเซ็ตโบนัส\n');

  // 【 4. ตรวจสอบการเชื่อมโยงกับ PlayerSaveData (Save Manager Integration) 】
  console.log('【 4. ตรวจสอบการเชื่อมโยงกับ PlayerSaveData (Save Manager Integration) 】');
  const starterSave = saveManager.getStarterData();
  assert(Boolean(starterSave.inventory.accessories), 'inventory.accessories ถูกสร้างขึ้นใน starter data');
  assert(typeof starterSave.inventory.enhanceStones === 'number', 'inventory.enhanceStones เป็นตัวเลข');
  assert(typeof starterSave.inventory.arcaneDust === 'number', 'inventory.arcaneDust เป็นตัวเลข');
  assert(starterSave.inventory.enhanceStones >= 25, 'แจกหินเสริมพลังเริ่มต้น >= 25 ก้อน');
  assert(starterSave.inventory.arcaneDust >= 50, 'แจกผงมนตราเริ่มต้น >= 50 หน่วย');

  // Rooster มีอุปกรณ์เริ่มต้นสวมใส่
  const roosterData = starterSave.ownedHeroes['rooster'];
  assert(Boolean(roosterData.equippedAccessories), 'rooster มีโครงสร้าง equippedAccessories');
  assert(Boolean(roosterData.equippedAccessories?.bracelet), 'rooster มีกำไลเริ่มต้นติดตั้ง');
  assert(Boolean(roosterData.equippedAccessories?.necklace), 'rooster มีสร้อยเริ่มต้นติดตั้ง');

  // ทดสอบฟังก์ชันของ SaveManager
  const testAcc = createAccessoryInstance('acc_ring_zephyr_1', 0);
  saveManager.addAccessory(testAcc);
  const currentSave = saveManager.getData();
  assert(Boolean(currentSave.inventory.accessories[testAcc.instanceId]), 'addAccessory บันทึกไอเทมลงคลังสำเร็จ');

  saveManager.setHeroEquippedAccessory('cat', 'ring_left', testAcc.instanceId);
  const catEq = saveManager.getData().ownedHeroes['cat']?.equippedAccessories;
  assert(catEq?.ring_left === testAcc.instanceId, 'setHeroEquippedAccessory ติดตั้งแหวนให้ cat สำเร็จ');

  saveManager.removeAccessory(testAcc.instanceId);
  const saveAfterRemove = saveManager.getData();
  assert(!saveAfterRemove.inventory.accessories[testAcc.instanceId], 'removeAccessory ลบไอเทมออกจากคลังสำเร็จ');
  assert(!saveAfterRemove.ownedHeroes['cat']?.equippedAccessories?.ring_left, 'removeAccessory ปลดไอเทมออกจากตัวละครอัตโนมัติ');
  console.log('  -> ผ่านการตรวจสอบ Save Manager Integration\n');

  // 【 5. ตรวจสอบการเชื่อมโยงกับสูตรคำนวณสเตตัสใน Combat Engine 】
  console.log('【 5. ตรวจสอบการเชื่อมโยงกับสูตรคำนวณสเตตัสใน Combat Engine 】');
  const rawStats = computeHeroStats('rooster', 1, 1, false);
  const bonusStats: AccessoryStats = {
    maxHp: 250,
    atk: 40,
    def: 30,
    spd: 15,
    cri: 10,
  };

  const equippedStats = computeHeroStats('rooster', 1, 1, false, bonusStats);
  assert(equippedStats.maxHp === rawStats.maxHp + 250, `Max HP เพิ่มขึ้นตามเครื่องประดับ (${equippedStats.maxHp} === ${rawStats.maxHp + 250})`);
  assert(equippedStats.atk === rawStats.atk + 40, `ATK เพิ่มขึ้นตามเครื่องประดับ (${equippedStats.atk} === ${rawStats.atk + 40})`);
  assert(equippedStats.def === rawStats.def + 30, `DEF เพิ่มขึ้นตามเครื่องประดับ (${equippedStats.def} === ${rawStats.def + 30})`);
  assert(equippedStats.spd === rawStats.spd + 15, `SPD เพิ่มขึ้นตามเครื่องประดับ (${equippedStats.spd} === ${rawStats.spd + 15})`);

  // ตรวจสอบ createFighter ได้รับสเตตัสจาก Accessory
  const fighterWithGear = createFighter('rooster', undefined, 1, 1, bonusStats);
  assert(fighterWithGear.baseStats.maxHp === rawStats.maxHp + 250, 'FighterState ได้รับ Max HP ที่รวมเครื่องประดับ');
  assert(fighterWithGear.hp === rawStats.maxHp + 250, 'HP ปัจจุบันเริ่มต้นเต็มตาม Max HP ใหม่');
  console.log('  -> ผ่านการตรวจสอบการคำนวณสเตตัสใน Combat Engine\n');

  // 【 6. ตรวจสอบโบนัสออปชั่นเชื่อมโยงขนาดสัตว์เลี้ยง (Size-specific Enchant Modifiers) 】
  console.log('【 6. ตรวจสอบโบนัสออปชั่นเชื่อมโยงขนาดสัตว์เลี้ยง (Size-specific Enchant Modifiers) 】');
  const sizeAffixLarge: EnchantAffix = {
    id: 'affix_size_colossus',
    name: 'พรานล่าสัตว์ใหญ่',
    statKey: 'bonusDmgAgainstSize',
    sizeTarget: 'L',
    value: 15, // +15% ดาเมจต่อสัตว์ใหญ่
    description: 'เพิ่มดาเมจต่อสัตว์ขนาดใหญ่ (L) +15%',
  };

  const sizeAffixSmall: EnchantAffix = {
    id: 'affix_size_small_guard',
    name: 'เกราะคุ้มภัยสัตว์เล็ก',
    statKey: 'dmgRedFromSize',
    sizeTarget: 'S',
    value: 12, // ลดดาเมจจากสัตว์เล็ก 12%
    description: 'ลดดาเมจที่ได้รับจากสัตว์ขนาดเล็ก (S) ลง 12%',
  };

  const hunterRing = createAccessoryInstance('acc_ring_beast_1', 0, [sizeAffixLarge, sizeAffixSmall]);
  const mockSave: PlayerSaveData = {
    ...starterSave,
    inventory: {
      ...starterSave.inventory,
      accessories: {
        [hunterRing.instanceId]: hunterRing,
      },
    },
    ownedHeroes: {
      ...starterSave.ownedHeroes,
      rooster: {
        ...starterSave.ownedHeroes.rooster,
        equippedAccessories: {
          ring_left: hunterRing.instanceId,
        },
      },
    },
  };

  const modAgainstLarge = computeHeroSizeEnchantModifiers('rooster', 'L', mockSave);
  assert(modAgainstLarge.bonusDmgMultiplier === 1.15, `โจมตีสัตว์ขนาดใหญ่ได้ตัวคูณ +15% (${modAgainstLarge.bonusDmgMultiplier} === 1.15)`);

  const modAgainstSmall = computeHeroSizeEnchantModifiers('rooster', 'S', mockSave);
  assert(Math.abs(modAgainstSmall.damageReductionMultiplier - 0.88) < 0.001, `รับดาเมจจากสัตว์ขนาดเล็กลดลง 12% (${modAgainstSmall.damageReductionMultiplier.toFixed(2)} === 0.88)`);

  const modAgainstMedium = computeHeroSizeEnchantModifiers('rooster', 'M', mockSave);
  assert(modAgainstMedium.bonusDmgMultiplier === 1.0, 'ไม่มีโบนัสกับสัตว์ขนาดกลาง (1.0x)');
  assert(modAgainstMedium.damageReductionMultiplier === 1.0, 'ไม่มีการลดดาเมจจากสัตว์ขนาดกลาง (1.0x)');
  console.log('  -> ผ่านการตรวจสอบ Size-specific Enchant Modifiers\n');

  // 【 7. ทดสอบการแก้บั๊ก CRI DMG เครื่องประดับ (หน่วย %) และเสถียรภาพการคำนวณดาเมจตัวสำรอง 】
  console.log('【 7. ทดสอบการแก้บั๊ก CRI DMG เครื่องประดับและความเสถียรดาเมจตัวสำรอง 】');
  const rawCatStats = computeHeroStats('cat', 1, 1, false);
  const catWithCritRingStats = computeHeroStats('cat', 1, 1, false, { criDmg: 20, hit: 10 });
  assert(
    Math.abs(catWithCritRingStats.criDmg - (rawCatStats.criDmg + 0.20)) < 0.001,
    `CRI DMG +20% จากเครื่องประดับถูกหาร 100 เป็นตัวคูณถูกต้อง (${rawCatStats.criDmg.toFixed(3)} -> ${catWithCritRingStats.criDmg.toFixed(3)})`
  );
  assert(
    catWithCritRingStats.criDmg < 2.0,
    `แมวที่ใส่แหวน CRI DMG +20% ต้องไม่มีตัวคูณทะลุ 2000% (ได้ ${Math.round(catWithCritRingStats.criDmg * 100)}%)`
  );

  // ทดสอบสภาวะผิดปกติ NaN / Infinity / ค่าติดลบใน accessoryStats
  const corruptedStats = computeHeroStats('cat', 1, 1, false, {
    maxHp: Number.NaN,
    atk: Number.POSITIVE_INFINITY,
    def: -500,
    criDmg: Number.NaN,
    cri: Number.NEGATIVE_INFINITY,
  });
  assert(
    Number.isFinite(corruptedStats.maxHp) && corruptedStats.maxHp >= 1 &&
    Number.isFinite(corruptedStats.atk) && corruptedStats.atk >= 1 &&
    Number.isFinite(corruptedStats.def) && corruptedStats.def >= 0 &&
    Number.isFinite(corruptedStats.criDmg) && corruptedStats.criDmg >= 1.0 &&
    Number.isFinite(corruptedStats.cri) && corruptedStats.cri >= 0,
    'computeHeroStats ป้องกันค่า NaN / Infinity / ค่าติดลบจาก accessoryStats ได้เสถียร'
  );

  const corruptedFighter = createFighter('cat', undefined, 1, 1, { criDmg: Number.NaN });
  const corruptedEff = getEffectiveStats(corruptedFighter, true);
  assert(
    Number.isFinite(corruptedEff.criDmg) && corruptedEff.criDmg >= 1.0 && corruptedEff.criDmg <= 8.0,
    `getEffectiveStats คุมขอบเขต criDmg อย่างปลอดภัย (${corruptedEff.criDmg.toFixed(3)})`
  );

  // จำลองสถานการณ์จริง: เสือดาวโอซีล็อต (หลัก) แพ้ -> ส่งแมว (สำรองที่ใส่เครื่องประดับ +20% CRI DMG) ลงมาตีติดคริติคอล
  let sawBackupSwap = false;
  let sawCatCrit = false;
  let maxCatCritDmg = 0;
  for (let trial = 0; trial < 40 && !sawCatCrit; trial++) {
    const backupSession = new BattleSession(['ocelot', 'cat'], ['behemoth'], {
      teamALevels: [1, 1],
      teamBLevels: [12],
      accessoryStatsA: [{}, { criDmg: 20, cri: 35, spd: 80 }],
      enableSkillEffects: true,
      enableAbilities: true,
      maxTurns: 30,
    });
    backupSession.runToEnd();
    if (trial === 0) {
      assert(
        Math.abs(backupSession.teamA.fighters[1].baseStats.criDmg - (computeHeroStats('cat', 1, 1, true).criDmg + 0.20)) < 0.001,
        'สเตตัสตัวสำรองแมวใน BattleSession มี criDmg ปกติ'
      );
    }
    for (const ev of backupSession.logs) {
      if (!Number.isFinite(ev.damage) || ev.damage < 0) {
        assert(false, `Event ${ev.actionType} ต้องไม่มี damage เป็น NaN/ติดลบ`);
      }
      if (ev.actionType === 'ko_swap' && ev.targetName === 'แมว') {
        sawBackupSwap = true;
      }
      if (ev.actorName === 'แมว' && (ev.actionType === 'normal' || ev.actionType === 'skill' || ev.actionType === 'signature')) {
        if (ev.isCrit && ev.damage > 0) {
          sawCatCrit = true;
          maxCatCritDmg = Math.max(maxCatCritDmg, ev.damage);
        }
        if (ev.damage >= 800) {
          assert(false, `ดาเมจของแมวตัวสำรองต้องสมเหตุสมผล ไม่พุ่งผิดปกติระดับ 2,000+ (ได้ ${ev.damage}, crit=${ev.isCrit})`);
        }
      }
    }
  }
  assert(sawBackupSwap, 'จำลองสถานการณ์เสือดาวโอซีล็อตแพ้และส่งแมว (ตัวสำรอง) ลงสนามสำเร็จ');
  assert(sawCatCrit && maxCatCritDmg > 0 && maxCatCritDmg < 800, `แมวตัวสำรองตีติดคริติคอลด้วยดาเมจปกติ (สูงสุด ${maxCatCritDmg}, ไม่เกิน 800)`);

  // ทดสอบ 2v2 TeamBattleSession ว่าค่า criDmg และ Wake-up Strike จากสถานะ sleep เสถียรและไม่ NaN
  const teamCritSession = new TeamBattleSession(['ocelot', 'cat'], ['wolf', 'boar'], {
    accessoryStatsA: [{}, { criDmg: 40, cri: 20 }],
    enableSkillEffects: true,
    enableAbilities: true,
    maxTurns: 20,
  });
  assert(
    Math.abs(teamCritSession.squadA.fighters[1].baseStats.criDmg - (computeHeroStats('cat', 1, 1, true).criDmg + 0.40)) < 0.001,
    'TeamBattleSession ได้รับ criDmg เครื่องประดับในหน่วยตัวคูณอย่างถูกต้อง'
  );
  teamCritSession.runToEnd();
  for (const ev of teamCritSession.logs) {
    assert(Number.isFinite(ev.damage) && ev.damage >= 0, 'TeamBattleSession Event ต้องมี damage เป็นจำนวนจริงไม่ติดลบ');
  }
  console.log('  -> ผ่านการตรวจสอบ CRI DMG และเสถียรภาพดาเมจตัวสำรองครบถ้วน\n');

  console.log('======================================================================');
  console.log('  🎉 การทดสอบ Pet Accessory System (Phase 1) ผ่านฉลุย 100%!           ');
  console.log('======================================================================');
}

runEquipmentPhase1Tests().catch(err => {
  console.error('Fatal error during Equipment Phase 1 test:', err);
  process.exit(1);
});

