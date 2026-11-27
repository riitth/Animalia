/**
 * Test Suite for Storage & Inventory System (Phase 1.2)
 * ทดสอบการทำงานของระบบคลังเก็บของ การขยายความจุ การล็อกไอเทม ตัวกรอง และการจัดเรียง
 */

import { saveManager } from '../engine/save_manager';
import {
  storageManager,
  DEFAULT_STORAGE_CAPACITY,
  MAX_STORAGE_CAPACITY,
  EXPANSION_COST_GOLD,
  EXPANSION_COST_CRYSTALS,
} from '../engine/storage_manager';
import { createAccessoryInstance } from '../engine/equipment_manager';
import {
  renderInventoryViewHtml,
  setInventoryCategory,
  setSelectedInventoryAccessory,
  setSelectedInventoryMaterial,
  setSelectedInventoryShard,
  setSelectedInventoryConsumable,
  closeInventoryDetailModal,
} from '../ui/inventory_view';

function assert(condition: boolean, msg: string) {
  if (!condition) {
    console.error(`  ❌ [FAILED]: ${msg}`);
    throw new Error(`Assertion failed: ${msg}`);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบคลังเก็บของสัตว์เลี้ยง Phase 1.2: Storage & Inventory System ');
console.log('======================================================================\n');

// ----------------------------------------------------------------------------
// 1. ตรวจสอบความจุเริ่มต้นและการคำนวณจำนวนไอเทม
// ----------------------------------------------------------------------------
console.log('【 1. ตรวจสอบความจุคลังเริ่มต้นและการคำนวณจำนวนไอเทม 】');
const starterSave = saveManager.getStarterData();

const cap = storageManager.getCapacity(starterSave);
assert(cap === DEFAULT_STORAGE_CAPACITY, `ความจุเริ่มต้นเท่ากับ ${DEFAULT_STORAGE_CAPACITY} ช่อง (${cap} === ${DEFAULT_STORAGE_CAPACITY})`);

const accCount = storageManager.getAccessoryCount(starterSave);
assert(accCount === 2, `จำนวนเครื่องประดับเริ่มต้นในคลังคือ 2 ชิ้น (พบ ${accCount} ชิ้น)`);

const isFull = storageManager.isFull(starterSave);
assert(isFull === false, 'คลังเริ่มต้นยังไม่เต็ม');

const canExpand = storageManager.canExpand(starterSave);
assert(canExpand === true, 'คลังเริ่มต้นสามารถขยายช่องเก็บเพิ่มได้');
console.log('  -> ผ่านการตรวจสอบความจุเริ่มต้น\n');

// ----------------------------------------------------------------------------
// 2. ตรวจสอบการขยายความจุคลัง (Storage Expansion: Gold & Crystals)
// ----------------------------------------------------------------------------
console.log('【 2. ตรวจสอบการขยายความจุคลังด้วยเหรียญทองและคริสตัล 】');
const expansionSave = saveManager.getStarterData();
const initialGold = expansionSave.inventory.gold;
const initialCrystals = expansionSave.inventory.crystals;

// ขยายด้วยเหรียญทอง
const expandGoldRes = storageManager.expandStorage('gold', expansionSave);
assert(expandGoldRes.success === true, 'ขยายช่องเก็บด้วยเหรียญทองสำเร็จ');
assert(expandGoldRes.newCapacity === 70, `ความจุใหม่เพิ่มเป็น 70 ช่อง (${expandGoldRes.newCapacity} === 70)`);
assert(expansionSave.inventory.gold === initialGold - EXPANSION_COST_GOLD, `หักเหรียญทองถูกต้อง (${expansionSave.inventory.gold} === ${initialGold - EXPANSION_COST_GOLD})`);

// ขยายด้วยคริสตัล
const expandCrysRes = storageManager.expandStorage('crystals', expansionSave);
assert(expandCrysRes.success === true, 'ขยายช่องเก็บด้วยคริสตัลสำเร็จ');
assert(expandCrysRes.newCapacity === 80, `ความจุใหม่เพิ่มเป็น 80 ช่อง (${expandCrysRes.newCapacity} === 80)`);
assert(expansionSave.inventory.crystals === initialCrystals - EXPANSION_COST_CRYSTALS, `หักคริสตัลถูกต้อง (${expansionSave.inventory.crystals} === ${initialCrystals - EXPANSION_COST_CRYSTALS})`);

// ทดสอบกรณีเงินไม่พอ
expansionSave.inventory.gold = 100;
const failGoldRes = storageManager.expandStorage('gold', expansionSave);
assert(failGoldRes.success === false, 'ขยายด้วยทองล้มเหลวเมื่อทองไม่พอ');

// ทดสอบเพดานสูงสุด MAX_STORAGE_CAPACITY
expansionSave.inventory.maxAccessorySlots = MAX_STORAGE_CAPACITY;
expansionSave.inventory.gold = 50000;
const capLimitRes = storageManager.expandStorage('gold', expansionSave);
assert(capLimitRes.success === false, `ไม่สามารถขยายเกินเพดานสูงสุด ${MAX_STORAGE_CAPACITY} ช่องได้`);
console.log('  -> ผ่านการตรวจสอบการขยายความจุคลัง\n');

// ----------------------------------------------------------------------------
// 3. ตรวจสอบระบบล็อกไอเทม (Item Lock 🔒)
// ----------------------------------------------------------------------------
console.log('【 3. ตรวจสอบระบบล็อกและปลดล็อกเครื่องประดับ (Item Lock) 】');
const lockSave = saveManager.getStarterData();
const firstItemKey = Object.keys(lockSave.inventory.accessories)[0];
const targetItem = lockSave.inventory.accessories[firstItemKey];

assert(!targetItem.isLocked, 'ไอเทมเริ่มต้นไม่ได้ล็อก');

// กดล็อก
const lockRes1 = storageManager.toggleLock(firstItemKey, lockSave);
assert(lockRes1.success === true, 'คำสั่งล็อกสำเร็จ');
assert(lockRes1.isLocked === true, 'สถานะเป็น locked');
assert(targetItem.isLocked === true, 'ไอเทมในคลังมี isLocked = true');

// กดปลดล็อก
const lockRes2 = storageManager.toggleLock(firstItemKey, lockSave);
assert(lockRes2.success === true, 'คำสั่งปลดล็อกสำเร็จ');
assert(lockRes2.isLocked === false, 'สถานะเป็น unlocked');
assert(targetItem.isLocked === false, 'ไอเทมในคลังมี isLocked = false');
console.log('  -> ผ่านการตรวจสอบระบบล็อกไอเทม\n');

// ----------------------------------------------------------------------------
// 4. ตรวจสอบการระบุสัตว์เลี้ยงที่สวมใส่ (Equipped Hero Detection)
// ----------------------------------------------------------------------------
console.log('【 4. ตรวจสอบการระบุสัตว์เลี้ยงที่สวมใส่เครื่องประดับ 】');
const heroEqSave = saveManager.getStarterData();
const roosterEq = heroEqSave.ownedHeroes['rooster'].equippedAccessories!;

const braceletId = roosterEq.bracelet!;
const necklaceId = roosterEq.necklace!;

const heroBraceletInfo = storageManager.getEquippedHero(braceletId, heroEqSave);
assert(heroBraceletInfo !== null, 'ตรวจพบสัตว์เลี้ยงที่สวมใส่กำไล');
assert(heroBraceletInfo?.heroId === 'rooster', `ฮีโร่ที่สวมใส่คือ rooster (${heroBraceletInfo?.heroId})`);
assert(heroBraceletInfo?.slot === 'bracelet', `ช่องสวมใส่คือ bracelet (${heroBraceletInfo?.slot})`);

const heroNecklaceInfo = storageManager.getEquippedHero(necklaceId, heroEqSave);
assert(heroNecklaceInfo !== null, 'ตรวจพบสัตว์เลี้ยงที่สวมใส่สร้อยคอ');
assert(heroNecklaceInfo?.heroId === 'rooster', `ฮีโร่ที่สวมใส่คือ rooster (${heroNecklaceInfo?.heroId})`);

// สร้างไอเทมใหม่ที่ยังไม่มีใครใส่
const freeItem = createAccessoryInstance('acc_ring_copper_left', 0);
heroEqSave.inventory.accessories[freeItem.instanceId] = freeItem;
const freeItemInfo = storageManager.getEquippedHero(freeItem.instanceId, heroEqSave);
assert(freeItemInfo === null, 'ไอเทมใหม่ในคลังไม่มีสัตว์เลี้ยงสวมใส่ (ส่งกลับ null)');
console.log('  -> ผ่านการตรวจสอบการระบุสัตว์เลี้ยงที่สวมใส่\n');

// ----------------------------------------------------------------------------
// 5. ตรวจสอบตัวกรองและการจัดเรียง (Filter & Sort Functions)
// ----------------------------------------------------------------------------
console.log('【 5. ตรวจสอบการกรองและจัดเรียงเครื่องประดับในคลัง 】');
const filterSave = saveManager.getStarterData();

// เพิ่มไอเทมหลากหลายเกรดและสล็อต
const itemBeast1 = createAccessoryInstance('acc_bracelet_beast', 5); // Rank S, bracelet, Lv.5
const itemGuardian1 = createAccessoryInstance('acc_necklace_guardian', 2); // Rank A, necklace, Lv.2
const itemZephyrRing = createAccessoryInstance('acc_ring_zephyr_1', 10); // Rank A, ring, Lv.10

filterSave.inventory.accessories[itemBeast1.instanceId] = itemBeast1;
filterSave.inventory.accessories[itemGuardian1.instanceId] = itemGuardian1;
filterSave.inventory.accessories[itemZephyrRing.instanceId] = itemZephyrRing;

// 5.1 กรองตามประเภทสล็อต
const ringOnly = storageManager.getFilteredAccessories({ slot: 'ring' }, filterSave);
assert(ringOnly.length === 1, `กรองเฉพาะแหวนพบ 1 ชิ้น (พบ ${ringOnly.length})`);
assert(ringOnly[0].slotType === 'ring', 'ไอเทมที่ได้เป็นประเภท ring');

// 5.2 กรองตามระดับความหายาก
const rankSOnly = storageManager.getFilteredAccessories({ rarity: 'S' }, filterSave);
assert(rankSOnly.length === 1, `กรองเฉพาะเกรด S พบ 1 ชิ้น (พบ ${rankSOnly.length})`);
assert(rankSOnly[0].rarity === 'S', 'ไอเทมที่ได้มี rarity S');

// 5.3 กรองเฉพาะที่ล็อก
storageManager.toggleLock(itemZephyrRing.instanceId, filterSave);
const lockedOnly = storageManager.getFilteredAccessories({ onlyLocked: true }, filterSave);
assert(lockedOnly.length === 1, `กรองเฉพาะที่ล็อกพบ 1 ชิ้น (พบ ${lockedOnly.length})`);
assert(lockedOnly[0].instanceId === itemZephyrRing.instanceId, 'ไอเทมที่ล็อกคือ itemZephyrRing');

// 5.4 ค้นหาด้วยชื่อ
const searchRes = storageManager.getFilteredAccessories({ searchQuery: 'กรงเล็บ' }, filterSave);
assert(searchRes.length === 1, 'ค้นหาคำว่า "กรงเล็บ" พบ 1 ชิ้น');
assert(searchRes[0].name.includes('กรงเล็บ'), 'ชื่อไอเทมมีคำว่า กรงเล็บ');

// 5.5 จัดเรียงตาม Enhance Level
const sortedByEnhance = storageManager.getFilteredAccessories({ sortBy: 'enhance' }, filterSave);
assert(sortedByEnhance[0].enhanceLevel === 10, `ไอเทมแรกสุดหลังเรียงตามเลเวลบวกคือ +10 (+${sortedByEnhance[0].enhanceLevel})`);
assert(sortedByEnhance[sortedByEnhance.length - 1].enhanceLevel === 0, `ไอเทมสุดท้ายคือ +0 (+${sortedByEnhance[sortedByEnhance.length - 1].enhanceLevel})`);

// 5.6 จัดเรียงตามระดับความหายาก (SS > S > A > B)
const sortedByRarity = storageManager.getFilteredAccessories({ sortBy: 'rarity' }, filterSave);
assert(sortedByRarity[0].rarity === 'S', `ไอเทมแรกสุดหลังเรียงตามความหายากคือ S (${sortedByRarity[0].rarity})`);
console.log('  -> ผ่านการตรวจสอบตัวกรองและการจัดเรียง\n');

// ----------------------------------------------------------------------------
// 6. ตรวจสอบสรุปรายการวัสดุและทรัพยากร
// ----------------------------------------------------------------------------
console.log('【 6. ตรวจสอบสรุปรายการวัสดุ หินธาตุ และทรัพยากรในคลัง 】');
const mats = storageManager.getMaterialsList(starterSave);
assert(mats.length >= 14, `พบรายการวัสดุอย่างน้อย 14 ชิ้น (หินบวก + ผงมนตรา + หิน 11 ธาตุ + หินไร้ธาตุ, พบ ${mats.length})`);
const neutralStoneMat = mats.find(m => m.id === 'el_stone_neutral');
assert(Boolean(neutralStoneMat && neutralStoneMat.count === 3 && neutralStoneMat.category === 'หินธาตุ'), 'พบรายการศิลาไร้ธาตุ (el_stone_neutral) เริ่มต้น 3 ก้อนในหมวดหินธาตุ');
assert(mats[0].id === 'enhance_stones', 'รายการแรกคือหินเสริมพลัง');
assert(mats[0].count === 25, 'หินเสริมพลังเริ่มต้นมี 25 ก้อน');

const consumables = storageManager.getConsumablesList(starterSave);
assert(consumables.length >= 7, `พบรายการเสบียงอย่างน้อย 7 ชิ้น (พบ ${consumables.length})`);
const goldCon = consumables.find(c => c.id === 'gold');
assert(goldCon?.count === 1500, 'พบเหรียญทอง 1,500');

console.log('  -> ผ่านการตรวจสอบสรุปรายการวัสดุและทรัพยากร\n');

// ----------------------------------------------------------------------------
// 7. ตรวจสอบแหล่งที่หาได้ (Obtain Sources) สำหรับไอเท็มทุกชนิด
// ----------------------------------------------------------------------------
console.log('【 7. ตรวจสอบแหล่งที่หาได้ของไอเท็มทุกหมวดหมู่ 】');
for (const mat of mats) {
  assert(Boolean(mat.obtainSources && mat.obtainSources.length > 0), `วัสดุ [${mat.id}] มีข้อมูลแหล่งที่หาได้ (${mat.obtainSources?.length} แหล่ง)`);
}
const bpRingBSources = storageManager.getMaterialSources('bp_ring_b');
assert(bpRingBSources.some(s => s.detail.includes('2-2')), `ใบคราฟท์ bp_ring_b ระบุแหล่งดรอปจากด่าน 2-2 (${bpRingBSources[0]?.detail})`);

for (const con of consumables) {
  assert(Boolean(con.obtainSources && con.obtainSources.length > 0), `เสบียง/ไข่ [${con.id}] มีข้อมูลแหล่งที่หาได้`);
}

const levShardSources = storageManager.getShardSources('leviathan');
assert(levShardSources.some(s => s.detail.includes('2-10')), 'เศษวิญญาณ leviathan ระบุด่านบอส 2-10 และไข่ทอง/ไข่มายา');

const craftableAcc = createAccessoryInstance('acc_ring_titan_1', 0);
const craftableAccSources = storageManager.getAccessorySources(craftableAcc);
assert(craftableAccSources.some(s => s.label.includes('หลอมสร้างที่เวิร์กช็อป')), 'เครื่องประดับทั่วไปแสดงสูตรหลอมและด่านดรอปใบแปลน');

const starterAcc = starterSave.inventory.accessories[Object.keys(starterSave.inventory.accessories)[0]];
const starterAccSources = storageManager.getAccessorySources(starterAcc);
assert(starterAccSources.length > 0, 'เครื่องประดับเริ่มต้นในคลังแสดงข้อมูลแหล่งที่หาได้');
console.log('  -> ผ่านการตรวจสอบแหล่งที่หาได้ครบทุกประเภท\n');

// ----------------------------------------------------------------------------
// 8. ตรวจสอบ UI คลังเก็บของ: เปลี่ยนจากแผงด้านขวาถาวรเป็นหน้าต่าง Modal แสดงรายละเอียดเมื่อคลิก
// ----------------------------------------------------------------------------
console.log('【 8. ตรวจสอบ UI คลังเก็บของ: เปิดหน้าต่าง Modal รายละเอียดเมื่อคลิก & แสดงแหล่งที่หาได้ทุกหมวด 】');
const uiSave = saveManager.reset();
uiSave.inventory.shards['leviathan'] = 15;
saveManager.save(uiSave);

// 8.1 ก่อนคลิกไอเทม: ไม่มีแผงด้านขวาถาวร (inventory-right-pane) และยังไม่เปิด Modal
setInventoryCategory('materials');
closeInventoryDetailModal();
const gridOnlyHtml = renderInventoryViewHtml();
assert(!gridOnlyHtml.includes('inventory-right-pane'), 'หน้าคลังเก็บของนำแผงด้านขวาถาวรออกแล้ว แสดงตารางไอเทมเต็มความกว้าง');
assert(!gridOnlyHtml.includes('item-detail-modal-backdrop'), 'ยังไม่เปิดหน้าต่างรายละเอียดจนกว่าจะคลิกไอเทม');
assert(!gridOnlyHtml.includes('btn-craft-from-material'), 'ปุ่มช่องใบคราฟท์ในตารางไม่มีคลาส btn-craft-from-material เพื่อให้คลิกแล้วเปิดรายละเอียดก่อน');

// 8.2 เมื่อคลิกใบคราฟท์ bp_ring_b: เปิด Modal แสดงสูตรและแหล่งที่หาได้ พร้อมปุ่ม ⚒️ ไปหลอมสร้าง
setSelectedInventoryMaterial('bp_ring_b');
const matModalHtml = renderInventoryViewHtml();
assert(matModalHtml.includes('id="item-detail-modal-backdrop"'), 'คลิกใบคราฟท์แล้วเปิดหน้าต่างแสดงรายละเอียด (Modal)');
assert(matModalHtml.includes('compact-modal-card'), 'หน้าต่างรายละเอียดใช้เลย์เอาต์กระชับ (compact-modal-card)');
assert(matModalHtml.includes('blueprint-recipe-preview'), 'หน้าต่างรายละเอียดแสดงข้อมูลสูตรหลอมสร้างของใบคราฟท์');
assert(matModalHtml.includes('obtain-sources-section'), 'หน้าต่างรายละเอียดแสดงแหล่งที่หาได้ของใบคราฟท์');
assert(matModalHtml.includes('btn-craft-from-material'), 'หน้าต่างรายละเอียดมีปุ่ม ⚒️ ไปหลอมสร้าง ให้กดเมื่อผู้เล่นต้องการคราฟท์');
assert(matModalHtml.includes('id="btn-close-item-detail"'), 'หน้าต่างรายละเอียดมีปุ่มปิด');

// 8.3 หมวดเครื่องประดับ, เศษวิญญาณ, เสบียง & ไข่ เปิด Modal แสดงแหล่งที่หาได้ครบทุกหมวด
setInventoryCategory('accessories');
const firstAccId = Object.keys(uiSave.inventory.accessories)[0];
setSelectedInventoryAccessory(firstAccId);
const accModalHtml = renderInventoryViewHtml();
assert(accModalHtml.includes('id="item-detail-modal-backdrop"') && accModalHtml.includes('obtain-sources-section') && accModalHtml.includes('detail-compact-2col'), 'หมวดเครื่องประดับเปิดหน้าต่างรายละเอียดแบบ 2 คอลัมน์กระชับพร้อมแหล่งที่หาได้');

setInventoryCategory('shards');
setSelectedInventoryShard('leviathan');
const shardModalHtml = renderInventoryViewHtml();
assert(shardModalHtml.includes('id="item-detail-modal-backdrop"') && shardModalHtml.includes('obtain-sources-section'), 'หมวดเศษวิญญาณเปิดหน้าต่างรายละเอียดพร้อมแหล่งที่หาได้');

setInventoryCategory('consumables');
setSelectedInventoryConsumable('gold');
const conModalHtml = renderInventoryViewHtml();
assert(conModalHtml.includes('id="item-detail-modal-backdrop"') && conModalHtml.includes('obtain-sources-section'), 'หมวดเสบียงและไข่เปิดหน้าต่างรายละเอียดพร้อมแหล่งที่หาได้');

console.log('======================================================================');
console.log('  🎉 การทดสอบ Storage & Inventory System (Phase 1.2) ผ่านฉลุย 100%!  ');
console.log('======================================================================');

