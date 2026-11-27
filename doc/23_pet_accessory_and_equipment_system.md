# 23 แผนการออกแบบและสถาปัตยกรรมระบบเครื่องประดับสัตว์เลี้ยง (Pet Accessory & Equipment System)

> **สถานะเอกสาร:** พัฒนาเสร็จสมบูรณ์ 100% ครบทุกเฟส (Phase 1, 1.2, 2, 3, 4, 5, 6) ผ่านการตรวจสอบและทดสอบระบบทั้งหมด  
> **วันที่บันทึกและปรับปรุงล่าสุด:** 2026-11-10  
> **จุดประสงค์:** บันทึกสถาปัตยกรรม แผนงาน และบทสรุปการพัฒนาระบบเครื่องประดับสัตว์เลี้ยงแบบครบวงจร (Pet Accessory & Equipment System) ตามกฎ `PolicyGuide.md`

---

## 1. ปรัชญาการออกแบบและภาพรวม (Core Philosophy)

ในเกม **Animalia: Wild Heroes** สัตว์เลี้ยงและสัตว์เทวะทั้ง 200 ชนิดต่อสู้ด้วยสัญชาตญาณ พละกำลังตามธรรมชาติ และพลังธาตุแฟนตาซี การสวมใส่ดาบ เกราะเหล็ก หรือหมวกเกราะอัศวินแบบเกม RPG ทั่วไปจึงดูขัดแย้งกับสรีระและความเป็นสัตว์ป่า

ระบบอุปกรณ์จึงได้รับการปรับโฉมเป็น **"เครื่องประดับและเครื่องรางพงไพรโบราณ" (Ancient Wild Relics & Ornaments)** เพื่อ:
1. **รักษาความสมจริงตามธรรมชาติและแฟนตาซี:** สวมใส่เป็นกำไลข้อเท้า, สร้อยคอห้อยจี้ผลึกธาตุ หรือแหวนมนตราที่นิ้วกรงเล็บ
2. **สร้างความลึกซึ้งในการปรับแต่ง (Build Diversity):** มีทั้งการเสริมพลังหลัก (Enhance) และการสลักมนตราสุ่มออปชั่นรอง (Enchant)
3. **เชื่อมโยงกับระบบอื่นอย่างไร้รอยต่อ:** เชื่อมต่อกับ "ระบบขนาดสัตว์เลี้ยง (Pet Size System: S / M / L)" และ "ระบบธาตุ (Elemental Synergy)"

---

## 2. โครงสร้าง 4 ช่องสวมใส่เครื่องประดับ (4 Accessory Slots)

สัตว์เลี้ยงแต่ละตัวจะมีช่องสวมใส่เครื่องประดับทั้งหมด 4 ช่อง โดยแบ่งจุดเด่นตามสรีรวิทยาและพลังธาตุ:

```mermaid
flowchart TD
    subgraph Pet["🐾 สัตว์เลี้ยง (Pet Hero)"]
        Slot1["🦾 1. กำไลข้อเท้า / ปลอกแขนมนตรา (Bracelet)\nเน้น ATK, Armor Break, Block"]
        Slot2["📿 2. สร้อยคอ / เครื่องรางศิลา (Necklace)\nเน้น HP, Max SP, DEF"]
        Slot3["💍 3. แหวนข้างซ้าย: สัญชาตญาณวายุ (Ring Left)\nเน้น SPD, HIT, CRI Rate"]
        Slot4["💍 4. แหวนข้างขวา: ความต้านทานปฐพี (Ring Right)\nเน้น DEF, FLEE, CRI DMG, ต้านสถานะ"]
    end
```

| ช่องสวมใส่ | รหัสช่อง (Slot ID) | ไอคอน | ประเภทไอเทมที่ใส่ได้ | สเตตัสหลักที่เน้น (Primary Stats) | นิยามทางสรีระและเกมเพลย์ |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **ช่องที่ 1** | `bracelet` | 🦾 | `bracelet` | **ATK, Armor Break, Block** | สวมที่ข้อเท้าหน้าหรือปลอกแขน เพิ่มความหนักหน่วงในการจู่โจม |
| **ช่องที่ 2** | `necklace` | 📿 | `necklace` | **HP, Max SP, DEF** | สวมรอบคอ จี้ศิลาคอยหล่อเลี้ยงพลังชีวิตและฟื้นคืนพลังงาน SP |
| **ช่องที่ 3** | `ring_left` | 💍 | `ring` | **SPD, HIT, CRI Rate** | สวมที่กรงเล็บ/นิ้วข้างซ้าย เสริมความว่องไว ความแม่นยำ และคริติคอล |
| **ช่องที่ 4** | `ring_right` | 💍 | `ring` | **DEF, FLEE, CRI DMG, CC Res** | สวมที่กรงเล็บ/นิ้วข้างขวา เสริมความทนทาน การหลบหลีก และต้านทาน |

> [!TIP]
> **การสลับแหวนอิสระ:** ไอเทมประเภท `ring` สามารถเลือกสวมใส่ได้ทั้งช่อง `ring_left` หรือ `ring_right` หรือใส่แหวนชนิดเดียวกัน 2 วงได้ตามกลยุทธ์ของผู้เล่น

---

## 3. ระบบพัฒนา: การเสริมพลัง (Enhance System)

การเสริมพลังคือการตีบวกระดับไอเทมตั้งแต่ **+1 ถึง +12** เพื่อเพิ่มค่าสเตตัสหลักของเครื่องประดับ

* **ทรัพยากรที่ใช้:** **เหรียญทอง (Gold)** + **หินเสริมพลังเครื่องประดับ (Enhance Stone / Shards)**
* **ระดับความสำเร็จและการันตี (No Item Destruction Policy):**
  * **ไม่มีระบบไอเทมแตกหรือหาย 100%**
  * `+1 ถึง +3`: โอกาสสำเร็จ **100%** (ขั้นการันตีพื้นฐาน)
  * `+4 ถึง +6`: โอกาสสำเร็จ 85% → 70% → 60%
  * `+7 ถึง +9`: โอกาสสำเร็จ 50% → 40% → 30%
  * `+10 ถึง +12`: โอกาสสำเร็จ 25% → 20% → 15%
* **จุดปลอดภัย (Safety Checkpoints):**
  * เมื่อขึ้นถึงระดับ `+3`, `+6`, `+9` ระดับการตีบวกจะไม่ลดต่ำลงกว่าจุดนี้แม้จะตีบวกล้มเหลว
* **ระบบสะสมแต้มความพยายาม (Enhance Pity Stack):**
  * ทุกครั้งที่ตีบวกล้มเหลว จะได้รับแต้มโบนัสสะสม +5% โอกาสสำเร็จในการกดครั้งถัดไป จนกว่าจะตีสำเร็จ

---

## 4. ระบบพัฒนา: การลงอาคมและออปชั่นรอง (Enchant System)

การลงอาคมคือการสลักมนตราวิญญาณเพื่อสุ่มออปชั่นเสริมพิเศษ (Sub-Stats / Affixes) ให้กับเครื่องประดับ

* **ทรัพยากรที่ใช้:** **เหรียญทอง (Gold)** + **ผงมนตราวิญญาณสัตว์ (Arcane Dust)**
* **จำนวนแถวออปชั่นตามระดับความหายาก (Grade):**
  * `Rank B`: สุ่มได้ 1-2 ออปชั่น
  * `Rank A`: สุ่มได้ 2-3 ออปชั่น
  * `Rank S`: สุ่มได้ 3-4 ออปชั่น
  * `Rank SS`: สุ่มได้ 4 ออปชั่นเต็ม พร้อมค่าตัวเลขสูงสุด (Max Roll)
* **การเชื่อมโยงกับระบบขนาดสัตว์เลี้ยง (Pet Size Synergy Affixes):**
  * 🗡️ *พรานล่าสัตว์ใหญ่ (Colossus Hunter):* เพิ่มดาเมจต่อสัตว์ขนาดใหญ่ (L) +5% ถึง +15%
  * 🛡️ *เกราะคุ้มภัยสัตว์เล็ก (Small Bulwark):* ลดดาเมจที่ได้รับจากสัตว์ขนาดเล็ก (S) ลง 6% ถึง +12%
  * ⚡ *สรีระคล่องตัว (Nimble Agility):* หากผู้สวมใส่เป็นสัตว์ขนาดเล็ก (S) เพิ่ม SPD +12 และ FLEE +8
  * 🩸 *พลังทำลายมหึมา (Gigantic Might):* หากผู้สวมใส่เป็นสัตว์ขนาดใหญ่ (L) โจมตีทะลุเกราะ 12%
* **ระบบรีโรลและย่อยสลาย (Reroll & Salvage):**
  * ผู้เล่นสามารถรีโรลสุ่มออปชั่นใหม่ได้ตลอดเวลา
  * เครื่องประดับที่ไม่ใช้งาน สามารถนำไปย่อยสลายเป็นหินเสริมพลังและผงมนตราได้ 100%

---

## 5. ระบบเซ็ตโบนัสเครื่องประดับ (Accessory Set Bonuses)

เมื่อสวมใส่เครื่องประดับจากชุดเซ็ตเดียวกัน จะปลดล็อกพลังพาสซีฟพิเศษ:

| ชุดเซ็ตเครื่องประดับ | โบนัสเมื่อใส่ครบ 2 ชิ้น | โบนัสเมื่อใส่ครบ 4 ชิ้น |
| :--- | :--- | :--- |
| **เซ็ตพยัคฆ์คำราม (Roaring Beast)** | CRI Rate +15% | เมื่อโจมตีติดคริติคอล สร้างความเสียหายทะลุเกราะ (Ignore DEF) 25% |
| **เซ็ตพิทักษ์ไพรสณฑ์ (Forest Guardian)** | Max HP +15% | เมื่อเข้าสู่สนามรบ กางม่านเกราะป้องกัน 25% Max HP นาน 2 เทิร์น |
| **เซ็ตวายุพริบตา (Zephyr Swift)** | SPD +18 | เพิ่มเกจท่าไม้ตาย Signature เริ่มต้นทันที +25% เมื่อเปิดฉากต่อสู้ |
| **เซ็ตปราการศิลา (Titan Granite)** | DEF +20% | ต้านทานการติดสถานะสตัน/อัมพาต (CC Resistance) เพิ่มขึ้น 35% |

---

## 6. นโยบายการสวมใส่แบบไร้แรงเสียดทาน (Zero-Friction Gear Transfer)

* **ไม่ผูกมัดตัวละคร (No Soulbound Cost):** ถอดและโยกย้ายเครื่องประดับให้สัตว์ตัวอื่นได้ทันทีโดยไม่เสียเงินหรือคริสตัล
* **รองรับการจัดทีมแบบยืดหยุ่น:** ผู้เล่นสามารถสลับเครื่องประดับชุดเก่งระหว่างตัวหลักและตัวสำรองในทีม 1v1 หรือเปลี่ยนให้ฮีโร่ตัวใหม่ที่เพิ่งฟักไข่ได้ทันที

---

## 7. แผนการพัฒนา 6 เฟส (6-Phase Implementation Roadmap)

```mermaid
gantt
    title Pet Accessory & Equipment Implementation Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1
    Core Data Models & Save Schema         :done, p1, 2026-11-09, 1d
    section Phase 1.2
    Storage & Inventory System             :done, p1_2, after p1, 1d
    section Phase 2
    Equip/Unequip Engine & Set Bonuses     :done, p2, after p1_2, 1d
    section Phase 3
    Enhance (+1..+12) & Enchant Workshop  :done, p3, after p2, 1d
    section Phase 4
    Workshop Modals & Affix Locking        :done, p4, after p3, 1d
    section Phase 5
    Accessory Set Passives & Verification  :done, p5, after p4, 1d
    section Phase 6
    Zero-Friction Gear Transfer            :done, p6, after p5, 1d
```

### 🔹 เฟส 1: โครงสร้างข้อมูลพื้นฐานและระบบคำนวณสเตตัส (Core Data & Save Integration) — [เสร็จสมบูรณ์]
* **เป้าหมาย:** สร้าง Data Model และขยาย Player Save Data ให้รองรับระบบอุปกรณ์
* **งานที่ทำแล้ว:**
  1. สร้าง `src/engine/equipment_manager.ts` นิยาม `AccessorySlot`, `AccessoryType`, `AccessoryItem`, `SetBonus`
  2. อัปเดต `src/engine/save_manager.ts`:
     * เพิ่ม `inventory.accessories: Record<string, AccessoryItem>`
     * เพิ่ม `inventory.enhanceStones: number` และ `inventory.arcaneDust: number`
     * เพิ่ม `equippedAccessories` ใน `OwnedHeroData` (รองรับ 4 ช่อง)
  3. เชื่อมโยงสเตตัสเครื่องประดับเข้าสู่ `computeHeroStats` ใน `src/engine/combat.ts`
  4. สร้างชุดทดสอบ `src/sim/test_equipment.ts` ผ่าน 100% (Backup #119)

### 🔹 เฟส 1.2: ระบบคลังเก็บของ (Storage & Inventory Management System) — [เสร็จสมบูรณ์]
* **เป้าหมาย:** สร้างระบบคลังเก็บของแบบรวมศูนย์ รองรับการจัดระเบียบเครื่องประดับ วัตถุดิบตีบวก หินธาตุ เศษวิญญาณ และไอเทมพัฒนาทั้งหมด
* **งานที่ทำแล้ว:**
  1. **สถาปัตยกรรมคลังเก็บของ (`src/engine/storage_manager.ts`):**
     * ระบบความจุคลังเครื่องประดับ (Default 60 ช่อง, ขยายได้ครั้งละ +10 ช่อง สูงสุด 200 ช่อง)
     * ระบบล็อกไอเทม (Item Lock 🔒) ป้องกันการย่อยสลายหรือทิ้งโดยไม่ได้ตั้งใจ
     * ระบบระบุตัวละครที่สวมใส่ไอเทมชิ้นนั้นอยู่ (`Equipped by Hero`)
     * เครื่องมือกรอง (Filter by Slot, Rarity, Set) และจัดเรียง (Sort by Rarity, Enhance, Date, Name)
  2. **เชื่อมโยงข้อมูลในระบบเซฟ (`src/engine/save_manager.ts`):**
     * เพิ่ม `maxAccessorySlots` ใน `PlayerInventory` พร้อมการขยายช่องเก็บ
     * เพิ่ม `isLocked` ใน `AccessoryItem`
  3. **หน้าจอคลังเก็บของ MMORPG (`src/ui/inventory_view.ts`):**
     * เพิ่มเมนูหลัก Header แท็บ `🎒 คลังเก็บของ` (`inventory`)
     * แถบแสดงความจุคลังและปุ่มขยายช่องเก็บ
     * การแบ่งหมวดหมู่: 💍 เครื่องประดับ, 💎 วัสดุอัปเกรด, 🔮 หินธาตุ & วิญญาณ, 🍖 เสบียง & ไข่
     * Modal ตรวจสอบรายละเอียดเครื่องประดับ (Accessory Inspection Modal)
  4. **ชุดทดสอบจำลอง (`src/sim/test_storage.ts`):** ตรวจสอบความถูกต้องของการขยายคลัง, ล็อกไอเทม, กรอง และเรียงลำดับ ผ่าน 100%

### 🔹 เฟส 2: ระบบจัดการสวมใส่-ถอด และฐานข้อมูลเครื่องประดับพร้อมเซ็ตโบนัส (Equip/Unequip & Set Synergy) — [เสร็จสมบูรณ์]
* **เป้าหมาย:** ระบบสวมใส่ ถอด ย้ายไอเทม และคำนวณ Set Bonus ครบ 4 ช่อง
* **งานที่ทำแล้ว:**
  1. **ขยายแคตตาล็อกเครื่องประดับครบ 4 เกรด (B, A, S, SS):**
     * เกรด B (Starter Standalone): ปลอกแขนหนัง, สร้อยคอไม้โบราณ, แหวนทองแดงคู่
     * เกรด A: เซ็ตพยัคฆ์คำราม (Roaring Beast), ผู้พิทักษ์ป่าลึก (Forest Guardian), วายุพริบตา (Zephyr Swift), ปราการศิลา (Titan Granite)
     * เกรด S: เซ็ตเลเวียธานสมุทรลึก (Abyssal Leviathan)
     * เกรด SS (Mythical Sets): เซ็ตมังกรสวรรค์บรรพกาล (Celestial Dragon) และ เซ็ตเบฮีมอธพสุธาบรรพกาล (Primordial Behemoth)
  2. **บริการจัดการอุปกรณ์ (`src/engine/equipment_manager.ts`):**
     * `equip(heroId, slot, instanceId, save)` พร้อมการปลดออกจากตัวเดิมอัตโนมัติ (Zero-Friction Transfer)
     * `unequip(heroId, slot, save)`
     * `unequipAll(heroId, save)` ถอดออกทั้งหมด 4 ช่องในคลิกเดียว
     * `swapRings(heroId, save)` สลับแหวนซ้ายและขวา
     * `autoEquip(heroId, save)` ค้นหาและสวมใส่เครื่องประดับที่ดีที่สุดในคลังเข้าช่องว่างอัตโนมัติ
     * `getEquippableItemsForSlot(slot, heroId, save)` กรองและจัดลำดับไอเทมที่เหมาะสมสำหรับช่องที่เลือก
     * `getHeroActiveSetBonuses(heroId, save)` คำนวณชุดเซ็ตโบนัส 2 ชิ้น และ 4 ชิ้น
  3. **เชื่อมโยงข้อมูลในระบบเซฟ (`src/engine/save_manager.ts`):**
     * เพิ่ม `unequipAccessory(heroId, slot)`
     * เพิ่ม `unequipAllAccessories(heroId)`
     * เพิ่ม `swapHeroRings(heroId)`
  4. **ส่วนติดต่อผู้ใช้ Tab 6 MMORPG (`src/ui/heroes_view.ts` & `src/style.css`):**
     * แท่นสวมใส่ 4 ช่อง (`bracelet`, `necklace`, `ring_left`, `ring_right`) ดีไซน์แฟนตาซี MMORPG
     * แถบเครื่องมือด่วน: ⚡ สวมใส่อัตโนมัติ, 🔄 สลับแหวนซ้าย-ขวา, 🗑️ ถอดทั้งหมด, 🎒 ไปที่คลังเก็บของ
     * แผงสเตตัสรวมจากเครื่องประดับและเซ็ตโบนัส (Total Accessory Stats Summary Card)
     * แผงแสดงชุดเซ็ตโบนัสและพลังแฝงที่เปิดใช้งาน (Active Set Bonuses Card)
     * หน้าต่างเลือกสวมใส่และโยกย้ายเครื่องประดับ (Accessory Picker Modal) รองรับการโยกย้ายข้ามสัตว์เลี้ยงใน 1 คลิก
  5. **เชื่อมโยงเข้าสู่ระบบการต่อสู้ (`combat.ts`, `team_combat.ts`, `campaign_manager.ts`, `main.ts`):**
     * เพิ่ม `accessoryStatsA` และ `accessoryStatsB` ใน `CombatOptions` และ `TeamCombatOptions`
     * `campaignManager.createCampaignBattle` ส่งสเตตัสเครื่องประดับของทีมผู้เล่นเข้าสู่การต่อสู้แบบอัตโนมัติ
  6. **ชุดทดสอบครอบคลุม (`src/sim/test_equipment_phase2.ts`):**
     * ผ่านครบถ้วน 100% ทุกกรณีทดสอบ (4-tier catalog, equip/unequip, swap rings, zero-friction transfer, auto-equip, 2pc/4pc synergy, combat integration)

### 🔹 เฟส 3: กลไกเวิร์กช็อปตีบวก เสริมพลัง สลักมนตรา และย่อยสลาย (Enhance, Enchant & Salvage Workshop Engine) — [เสร็จสมบูรณ์]
* **เป้าหมาย:** สร้างระบบเวิร์กช็อปตีบวก เสริมพลัง (+1 ถึง +12), สลักมนตราพร้อมกฎขนาดสัตว์ป่า (Pet Size Synergy) และย่อยสลายคืนวัตถุดิบ 100% พร้อมส่วนติดต่อผู้ใช้ครบวงจร
* **งานที่ทำเสร็จแล้ว:**
  1. **ระบบเสริมพลัง (Enhance System +1 ถึง +12):**
     * อัตราสำเร็จพื้นฐานตามระดับ (`ENHANCE_BASE_RATES`): +1..+3 (100%), +4 (85%), +5 (70%), +6 (60%), +7 (50%), +8 (40%), +9 (30%), +10 (25%), +11 (20%), +12 (15%)
     * วัตถุดิบและค่าใช้จ่าย: ใช้ Gold และหินเสริมพลัง (`inventory.enhanceStones`) แบบสเกลตามระดับและความหายาก
     * จุดปลอดภัย (Safety Checkpoints): อยู่ที่ระดับ +3, +6, +9 เมื่อล้มเหลวเลเวลจะไม่ลดต่ำกว่าจุดเซฟล่าสุด
     * นโยบายไม่ทำลายไอเทม (No Item Destruction): ไอเทมไม่มีวันแตกสลายหรือสูญหายเมื่อล้มเหลว
     * ระบบแต้มความพยายาม (Pity Stack): ได้รับโบนัสอัตราสำเร็จสะสม +5% (0.05) ต่อนัดที่ล้มเหลว (เพดาน 100%) และรีเซ็ตเป็น 0 เมื่อสำเร็จ
  2. **ระบบสลักมนตรา (Enchant Sub-stats & Pet Size Synergy):**
     * จำนวนแถวออปชั่นตามเกรด: Rank B (1-2 แถว), Rank A (2-3 แถว), Rank S (3-4 แถว), Rank SS (4 แถวเต็มการันตี)
     * กฎ Rank SS Max Roll: ไอเทมระดับ SS การันตีการสุ่มได้ค่าสเตตัสสูงสุดของทุกแถวเสมอ
     * ออปชั่นเชื่อมโยงขนาดสัตว์ป่า (Pet Size Synergy Affixes):
       - 🗡️ *พรานล่าสัตว์ใหญ่ (Colossus Hunter):* เพิ่มความเสียหายต่อสัตว์ขนาดใหญ่ (L) +5% ถึง +15%
       - 🛡️ *เกราะคุ้มภัยสัตว์เล็ก (Small Bulwark):* ลดดาเมจที่ได้รับจากสัตว์ขนาดเล็ก (S) ลง 6% ถึง 12%
       - ⚡ *สรีระคล่องตัว (Nimble Agility):* หากผู้สวมใส่เป็นสัตว์ขนาดเล็ก (S) เพิ่ม SPD (+12)
       - 🩸 *พลังทำลายมหึมา (Gigantic Might):* หากผู้สวมใส่เป็นสัตว์ขนาดใหญ่ (L) เพิ่ม Armor Break (+12%)
  3. **ระบบย่อยสลายคืนวัตถุดิบ (Salvage System):**
     * คำนวณผลผลิตตามเกรดไอเทม (Gold, หินเสริมพลัง, ผงมนตรา) พร้อมโบนัสคืนทองและหินตีบวกพิเศษตามระดับบวก
     * ระบบป้องกันไอเทมล็อก (Item Lock Protection): ไอเทมที่ติดสถานะล็อก 🔒 จะไม่สามารถย่อยสลายได้
     * ปลดออกจากตัวละครอัตโนมัติ (Auto-unbind from Wearer): เมื่อย่อยสลายไอเทมที่สวมใส่อยู่จะถูกถอดออกทันที
     * ระบบย่อยสลายแบบกลุ่ม (`batchSalvageAccessories`): รองรับการย่อยไอเทมหลายชิ้นพร้อมกันโดยข้ามไอเทมล็อกอัตโนมัติ
  4. **หน้าต่างเวิร์กช็อปมัลติแท็บ (`src/ui/workshop_modal.ts` & `src/style.css`):**
     * โมดอล 3 แท็บ (ตีบวก, ลงอาคม, ย่อยสลาย) พร้อมสไตล์ธีมสีตามความหายาก (Rank B/A/S/SS)
     * เปิดใช้งานได้จากทั้งปุ่ม `🔨 ตีบวก/มนตรา` บนการ์ดสล็อตในหน้าต่างฮีโร่ (Tab 6: Equipment) และปุ่ม `🔨 เวิร์กช็อปตีบวก/ลงอาคม` ในหน้าคลังไอเทม (Inventory Inspect & Quick Button)
     * รองรับปุ่มปิด ✕, คลิกนอกพื้นที่เพื่อปิด, และปุ่ม `Escape` บนคีย์บอร์ด
  5. **ชุดทดสอบครอบคลุม (`src/sim/test_equipment_phase3.ts`):**
     * ครอบคลุม 8 หัวข้อหลัก ผ่านครบถ้วน 100% ทุกเงื่อนไข (คำสั่ง `npm run test:equipment-phase3`)

### 🔹 เฟส 4: ระบบพัฒนา: การลงอาคมและออปชั่นรอง (Enchant System & Affix Locking) — [เสร็จสมบูรณ์]
* **เป้าหมาย:** พัฒนาระบบสลักมนตราวิญญาณ (Enchant System) สุ่มออปชั่นเสริมพิเศษ (Sub-stats / Affixes) ระบบล็อกออปชั่นรองที่ต้องการ (Affix Locking) และการเชื่อมต่อสเตตัสแบบ Dual-Stat
* **งานที่ทำเสร็จแล้ว:**
  1. **สถาปัตยกรรมออปชั่นรองและสเตตัสคู่ (Dual Stats & Synergy):**
     * นิยาม `secondaryStatKey` และ `secondaryValue` ใน `EnchantAffix` และ `AffixDefinition`
     * อัปเกรด `affix_nimble_agility` สรีระคล่องตัว มอบโบนัสคู่: `SPD +12` และ `FLEE +8` หากสวมใส่ให้สัตว์ขนาดเล็ก (S)
     * อัปเดต `computeHeroEquippedAccessoryStats` คำนวณสเตตัสหลักและสเตตัสรองเฉพาะขนาดสัตว์ป่าได้อย่างถูกต้องแม่นยำ
  2. **ระบบล็อกออปชั่นรอง (Affix Locking):**
     * รองรับตัวเลือก `lockedAffixIds` ใน `enchantAccessory` และ `saveManager.enchantAccessory`
     * ออปชั่นที่ถูกเลือกจะคงค่าเดิมทั้ง ID, Name, StatKey และ Value ไม่เปลี่ยนแปลง
     * แถวที่เหลือจะถูกสุ่มใหม่โดยไม่มีทางได้ออปชั่นซ้ำประเภทกับแถวที่ล็อกไว้
     * ระบบป้องกันการล็อกทุกแถว (Full Lock Protection): ผู้เล่นต้องเหลืออย่างน้อย 1 แถวเพื่อสุ่มใหม่
     * กฎการันตี Rank SS Max Roll: แถวที่สุ่มใหม่ของไอเทมระดับ SS ยังคงได้รับการันตีค่าสุ่มสูงสุดเสมอ
  3. **สูตรสเกลค่าใช้จ่ายตามจำนวนแถวที่ล็อก:**
     * ฟังก์ชัน `getEnchantCost(rarity, lockedCount)` เพิ่มทองและผงมนตราตามจำนวนแถวที่ล็อกอย่างสมดุล
  4. **ส่วนติดต่อผู้ใช้เวิร์กช็อปลงอาคม (`src/ui/workshop_modal.ts` & `src/style.css`):**
     * เพิ่มปุ่มเปิด-ปิดการล็อกออปชั่น `[🔓 ล็อก / 🔒 ล็อกอยู่]` บนการ์ดออปชั่นแต่ละแถว
     * แสดงแท็ก `🔒 ล็อกไว้` และกรอบเรืองแสงสีทองบนแถวที่ล็อก
     * แสดงแบดจ์สรุปจำนวนแถวที่ล็อก และแจกแจงค่าใช้จ่าย Gold / Dust แบบ Real-time
  5. **ชุดทดสอบครอบคลุม (`src/sim/test_equipment_phase4.ts`):**
     * ครอบคลุม 6 หัวข้อหลัก ผ่าน 100% (คำสั่ง `npm run test:equipment-phase4`)

### 🔹 เฟส 5: ระบบเซ็ตโบนัสเครื่องประดับ และการทดสอบครอบคลุม (Accessory Set Bonuses & Build Verification) — [เสร็จสมบูรณ์]
* **เป้าหมาย:** พัฒนากลไกพาสซีฟพิเศษของเซ็ตโบนัสเครื่องประดับครบ 4 ชิ้น (In-Combat Set Passives) ทั้ง 1v1 และ Team Combat 2v2 พร้อมชุดทดสอบครอบคลุมและ Build Verification 100%
* **งานที่ทำเสร็จแล้ว:**
  1. **สถาปัตยกรรมการส่งต่อข้อมูลเซ็ตโบนัส (`src/engine/equipment_manager.ts`):**
     * เพิ่ม `activeSet2pc?: string[]` และ `activeSet4pc?: string[]` ใน `AccessoryStats`
     * แยกประเภทคีย์สเตตัสตัวเลขด้วย `AccessoryNumericStatKey` เพื่อความปลอดภัยด้าน Type Safety
     * อัปเดต `combineAccessoryStats` ให้ผสานและรวบรวม `activeSet2pc` และ `activeSet4pc` อัตโนมัติ
     * อัปเดต `computeHeroEquippedAccessoryStats` ให้ระบุชุดเซ็ตที่เปิดใช้งานครบ 2 ชิ้น และ 4 ชิ้น เข้าสู่อ็อบเจกต์สเตตัส
  2. **กลไกพาสซีฟเซ็ตโบนัส 4 ชิ้น ในระบบต่อสู้ (`src/engine/combat.ts` & `src/engine/team_combat.ts`):**
     * 🐅 **เซ็ตพยัคฆ์คำราม (Roaring Beast 4pc):** เมื่อโจมตีติดคริติคอล เจาะเกราะป้องกันศัตรูเพิ่มอีก 25% (`effDef *= 0.75`) พร้อมบันทึกเหตุการณ์ลง `TurnEvent`
     * 🌲 **เซ็ตผู้พิทักษ์ป่าลึก (Forest Guardian 4pc):** เมื่อเปิดฉากต่อสู้ กางม่านเกราะป้องกัน 25% Max HP ทันที นาน 2 เทิร์น (`shield = Math.round(maxHp * 0.25)`)
     * ⚡ **เซ็ตวายุพริบตา (Zephyr Swift 4pc):** เมื่อเปิดฉากต่อสู้ ได้รับเกจท่าไม้ตาย Signature ทันที +25% (`gauge = min(100, startGauge + 25)`)
     * 🗿 **เซ็ตปราการศิลาไททัน (Titan Granite 4pc):** เพิ่มความต้านทานสถานะควบคุมผิดปกติ (CC Resistance) ได้แก่ สตัน (Stun), อัมพาต (Paralysis), แช่แข็ง (Freeze) และตรึงร่าง (Root) 35%
  3. **การผสานระบบต่อสู้แบบทีม 2v2 (Team Combat Integration):**
     * `createTeamFighter` สืบทอดสถานะเกราะ, เกจ และ `accessoryStats` จาก `createFighter` ครบถ้วน
     * ระบบต่อสู้แบบทีม 2v2 บนกระดาน 3x3 รองรับการทำงานของพาสซีฟทั้ง 4 เซ็ตแบบสมบูรณ์
  4. **ชุดทดสอบครอบคลุม (`src/sim/test_equipment_phase5.ts`):**
     * ครอบคลุม 7 หัวข้อหลัก: ชุดเซ็ตแคตตาล็อก, การส่งต่อข้อมูล, กลไกพาสซีฟทั้ง 4 เซ็ต, สถิติการต้านทาน CC 1,000 ครั้ง (~34.6%), และการทำงานใน Team Combat ผ่าน 100% (คำสั่ง `npm run test:equipment-phase5`)
  5. **การตรวจสอบคุณภาพ (Quality Assurance & Verification):**
     * `npm run typecheck` ผ่าน 0 errors
     * ชุดทดสอบทั้งหมด 15+ ชุดทดสอบ (`test:equipment`, `test:storage`, `test:equipment-phase2..5`, `test:save`, `test:campaign`, `test:skills`, `test:battle-ui`, `test:pet-state`, `test:codex`, ฯลฯ) ผ่านฉลุย 100%
     * `npm run build` ผ่านการคอมไพล์ Vite Production Build สำเร็จสมบูรณ์

---

### 🔹 เฟส 6: นโยบายการสวมใส่แบบไร้แรงเสียดทาน (Zero-Friction Gear Transfer) — [เสร็จสมบูรณ์]
* **เป้าหมาย:** พัฒนากลไกการโยกย้ายและสลับเซ็ตเครื่องประดับระหว่างสัตว์เลี้ยงแบบ 0 Cost ไร้แรงเสียดทาน (Zero-Friction Gear Transfer & Loadout Swap) พร้อมหน้าต่าง UI สลับเซ็ต และการันตีความปลอดภัยของไอเทม 100%
* **งานที่ทำแล้ว:**
  1. **กลไกการโอนย้ายและสลับเซ็ตอุปกรณ์ (`src/engine/equipment_manager.ts`):**
     * `transferAllAccessories(fromHeroId, toHeroId, save)`: โอนย้ายเครื่องประดับทั้ง 4 ช่องไปยังสัตว์เลี้ยงตัวเปล่า หรือหากสัตว์เลี้ยงปลายทางมีไอเทมอยู่แล้วจะทำการสลับชุดอุปกรณ์ให้โดยอัตโนมัติ
     * `swapHeroLoadouts(heroAId, heroBId, save)`: สลับชุดเครื่องประดับทั้ง 4 ช่องระหว่างสัตว์เลี้ยง 2 ตัวในคลิกเดียว (Bidirectional Loadout Swap)
     * ไม่เสียค่าธรรมเนียมใดๆ ทั้งสิ้น (0 Gold, 0 Crystal, 0 Materials) ตามนโยบาย Zero-Friction
     * คงสภาพระดับการตีบวก (+1..+12) และออปชั่นมนตราทั้งหมดไว้ 100% ไม่มีการเสื่อมสภาพ
     * รองรับไอเทมที่ติดสถานะล็อก 🔒 (`isLocked: true`) ให้สามารถสวมใส่ โยกย้าย และสลับได้อย่างอิสระ โดยสถานะล็อกจะยังคงอยู่ครบเพื่อป้องกันการย่อยสลาย
  2. **การเชื่อมโยงระบบเซฟอัตโนมัติ (`src/engine/save_manager.ts`):**
     * เพิ่ม `transferAllAccessories(fromHeroId, toHeroId)` และ `swapHeroLoadouts(heroAId, heroBId)` ลงใน `SaveManager` พร้อมบันทึกเซฟอัตโนมัติ
  3. **ส่วนติดต่อผู้ใช้ Modal สลับและโอนย้ายเซ็ต (`src/ui/heroes_view.ts` & `src/style.css`):**
     * เพิ่มปุ่ม `🔀 สลับ/ย้ายเซ็ต` (`open-transfer-modal`) ใน `.equipment-quick-toolbar` ของ Tab 6 (Equipment)
     * หน้าต่างโมดอล `openGearTransferModal`:
       - ฝั่งซ้าย: สัตว์เลี้ยงต้นทาง (Current Pet) พร้อมการ์ดไอเทมที่สวมใส่อยู่และแบดจ์เซ็ตโบนัส
       - ตรงกลาง: ป้ายระบุโหมด (`🔁 สลับเซ็ตอุปกรณ์` หรือ `➡️ โอนย้ายอุปกรณ์`) พร้อมแบดจ์ `🪙 ฟรี 0 Gold • 💎 0 Crystals`
       - ฝั่งขวา: เมนู Dropdown เลือกสัตว์เลี้ยงเป้าหมาย พร้อมแสดงพรีวิวอุปกรณ์และเซ็ตโบนัสของตัวเป้าหมายแบบเรียลไทม์
       - แถบการันตีนโยบายไร้แรงเสียดทาน (Zero-Friction Guarantee Banner)
       - ปุ่มยืนยันการทำงานแบบเรียลไทม์ และปุ่มยกเลิก/ปิด ✕/Escape key
  4. **ชุดทดสอบครอบคลุม (`src/sim/test_equipment_phase6.ts`):**
     * ตรวจสอบ 7 หัวข้อหลัก: Zero Cost Policy (0 Gold, 0 Crystal, 0 Materials), Full Set Transfer, Loadout Swapping ระหว่างสัตว์เลี้ยง 2 ตัว, การคงสภาพ Enhance/Enchant/Lock, การอัปเดตสเตตัสสดในการต่อสู้, SaveManager Integration, และความพร้อมใช้งานใน BattleSession 1v1 / TeamBattleSession 2v2 ผ่านครบ 100%
  5. **การตรวจสอบคุณภาพ (Quality Assurance & Verification):**
     * `npm run typecheck` ผ่าน 0 errors
     * ชุดทดสอบทั้งหมด 16+ ชุดทดสอบ ผ่านฉลุย 100%
     * `npm run build` ผ่านการคอมไพล์ Vite Production Build สำเร็จสมบูรณ์ (1.73s)

---

## 8. สรุปไฟล์ที่เกี่ยวข้องในโปรเจกต์

* `doc/23_pet_accessory_and_equipment_system.md` *(เอกสารฉบับนี้)*
* `src/engine/equipment_manager.ts` *(โมดูลหลักระบบเครื่องประดับและคำนวณเซ็ตโบนัส)*
* `src/engine/storage_manager.ts` *(โมดูลบริหารจัดการคลังเก็บของ)*
* `src/engine/save_manager.ts` *(บันทึกสถานะอุปกรณ์และคลังไอเทม)*
* `src/engine/combat.ts` *(สูตรคำนวณสเตตัสและพาสซีฟเซ็ตโบนัส 1v1)*
* `src/engine/team_combat.ts` *(สูตรคำนวณสเตตัสและพาสซีฟเซ็ตโบนัส 2v2)*
* `src/engine/pet_size.ts` *(เชื่อมต่อโบนัสขนาดสัตว์เลี้ยง)*
* `src/ui/inventory_view.ts` *(หน้าจอคลังเก็บของแบบรวมศูนย์)*
* `src/ui/header.ts` *(เมนูนำทางหลักแท็บคลังเก็บของ)*
* `src/ui/heroes_view.ts` *(หน้าจอคลังและแท็บสวมใส่อุปกรณ์ Tab 6)*
* `src/ui/workshop_modal.ts` *(โมดูลเวิร์กช็อปตีบวก เสริมพลัง ลงอาคม และย่อยสลาย)*
* `src/style.css` *(สไตล์ UI คลังเก็บของ แท่นสวมใส่ และเวิร์กช็อป)*
* `src/sim/test_equipment.ts` *(ชุดทดสอบจำลอง Phase 1)*
* `src/sim/test_storage.ts` *(ชุดทดสอบจำลอง Phase 1.2)*
* `src/sim/test_equipment_phase2.ts` *(ชุดทดสอบจำลอง Phase 2)*
* `src/sim/test_equipment_phase3.ts` *(ชุดทดสอบจำลอง Phase 3)*
* `src/sim/test_equipment_phase4.ts` *(ชุดทดสอบจำลอง Phase 4)*
* `src/sim/test_equipment_phase5.ts` *(ชุดทดสอบจำลอง Phase 5)*
* `src/sim/test_equipment_phase6.ts` *(ชุดทดสอบจำลอง Phase 6)*

---

## 9. สรุปผลสัมฤทธิ์และการอัปเดตระบบแบบองค์รวม (System Implementation & Update Summary)

### 9.1 ตารางสรุปความคืบหน้ารายเฟส (Phase Implementation Matrix)

| เฟสการพัฒนา | ชื่อระบบและฟังก์ชันหลัก | สถานะ | ไฟล์หลักที่เกี่ยวข้อง | ชุดทดสอบจำลอง |
| :--- | :--- | :---: | :--- | :--- |
| **Phase 1** | โครงสร้างข้อมูลพื้นฐาน, แคตตาล็อกแม่แบบ 20 ชิ้น, ระบบ Save และคำนวณสเตตัสการต่อสู้ | **เสร็จสมบูรณ์ 100%** | `equipment_manager.ts`, `save_manager.ts`, `combat.ts` | `test_equipment.ts` |
| **Phase 1.2** | ระบบคลังเก็บของ (Storage & Inventory), ขยายความจุ 60-200 ช่อง, ล็อกไอเทม 🔒, กรอง/เรียง, แสดง 4 หมวด | **เสร็จสมบูรณ์ 100%** | `storage_manager.ts`, `inventory_view.ts`, `header.ts`, `main.ts` | `test_storage.ts` |
| **Phase 2** | ระบบสวมใส่-ถอด-สลับแหวน-Auto-Equip, แท่นสวมใส่ Tab 6, Accessory Picker Modal, แคตตาล็อก 4 เกรด (B/A/S/SS) | **เสร็จสมบูรณ์ 100%** | `equipment_manager.ts`, `heroes_view.ts`, `style.css` | `test_equipment_phase2.ts` |
| **Phase 3** | กลไกเวิร์กช็อปตีบวก (+1..+12), Pity Stack +5%, จุดเซฟ +3/+6/+9, ย่อยสลายคืนวัตถุดิบ 100%, ป้องกันไอเทมล็อก | **เสร็จสมบูรณ์ 100%** | `equipment_manager.ts`, `workshop_modal.ts`, `style.css` | `test_equipment_phase3.ts` |
| **Phase 4** | ระบบสลักมนตราวิญญาณ (Enchant), ล็อกออปชั่นรอง (Affix Locking), สเตตัสคู่ Dual-Stats, การันตี SS Max Roll | **เสร็จสมบูรณ์ 100%** | `equipment_manager.ts`, `workshop_modal.ts`, `style.css` | `test_equipment_phase4.ts` |
| **Phase 5** | กลไกพาสซีฟเซ็ตโบนัสในการรบจริง (In-Combat Passives 4 เซ็ต: Roaring Beast, Forest Guardian, Zephyr, Titan Granite) 1v1 & 2v2 | **เสร็จสมบูรณ์ 100%** | `combat.ts`, `team_combat.ts`, `equipment_manager.ts` | `test_equipment_phase5.ts` |
| **Phase 6** | นโยบายไร้แรงเสียดทาน (Zero-Friction Transfer & Loadout Swap), สลับชุดอุปกรณ์ระหว่างสัตว์เลี้ยง 0 Gold 0 Crystals 100% ปลอดภัย | **เสร็จสมบูรณ์ 100%** | `equipment_manager.ts`, `heroes_view.ts`, `style.css` | `test_equipment_phase6.ts` |

---

### 9.2 สรุปการเชื่อมโยงระบบ (Cross-System Synergy Architecture)

```mermaid
flowchart TD
    subgraph UI["🖥️ ส่วนติดต่อผู้ใช้ (MMORPG UI Layer)"]
        Tab6["🐾 Heroes Tab 6 (Equipment View)\n- แท่นสวมใส่ 4 ช่อง\n- แผงสเตตัสรวม & เซ็ตโบนัส\n- แถบเครื่องมือด่วน"]
        Vault["🎒 Storage Vault (Inventory View)\n- เครื่องประดับ / วัสดุ / วิญญาณ / เสบียง\n- ตัวกรอง & จัดเรียง\n- แถบขยายความจุ 60-200 ช่อง"]
        WSModal["🔨 Workshop Modal (3 แท็บ)\n- ตีบวก (+1..+12, Pity Stack)\n- ลงอาคม (Affix Locking)\n- ย่อยสลายคืนวัตถุดิบ 100%"]
        TransferModal["🔀 Gear Transfer Modal\n- สลับชุดอุปกรณ์สองทิศทาง\n- โอนย้ายเซ็ต 0 Cost ฟรี 100%"]
    end

    subgraph Engine["⚙️ กลไกหลัก (Core Engine & Logic)"]
        EqMgr["equipment_manager.ts\n- Equip / Unequip / Swap / Auto-Equip\n- Enhance & Enchant Engine\n- Set Synergy 2pc & 4pc"]
        StorageMgr["storage_manager.ts\n- Capacity & Expansion Logic\n- Item Lock Toggle\n- Inventory Queries & Filters"]
        SaveMgr["save_manager.ts\n- Persistence & Save Migrations\n- Resource Consumption / Rewards"]
    end

    subgraph Combat["⚔️ เอนจินการต่อสู้ (Combat Layer)"]
        Combat1v1["combat.ts (1v1 Tag Relay)\n- รวมสเตตัสเครื่องประดับ\n- คำนวณ In-Combat Set Passives\n- ตัวคูณแก้ทางขนาดสัตว์ (S/M/L)"]
        Combat2v2["team_combat.ts (2v2 Grid)\n- ถ่ายทอดเกราะ & เกจเริ่มต้น\n- คริติคอลเจาะเกราะ 25%\n- ต้านทานสถานะควบคุม CC 35%"]
        SizeSystem["pet_size.ts (Pet Size System)\n- Affixes โบนัสดาเมจต่อขนาด L\n- ลดทอนดาเมจจากขนาด S\n- บัฟสรีระคล่องตัว (S) / มหึมา (L)"]
    end

    Tab6 --> EqMgr
    Vault --> StorageMgr
    WSModal --> EqMgr
    TransferModal --> EqMgr
    StorageMgr --> SaveMgr
    EqMgr --> SaveMgr
    EqMgr --> Combat1v1
    EqMgr --> Combat2v2
    EqMgr --> SizeSystem
    Combat1v1 --> Combat2v2
```

---

### 9.3 ตารางสรุปการทดสอบและผลการตรวจสอบ (Test Suite Verification Matrix)

ระบบได้รับการทดสอบความถูกต้องอย่างเคร่งครัดตามกฎ `PolicyGuide.md` โดยทุกชุดทดสอบผ่าน 100% ปราศจากบั๊กและ Error:

| คำสั่งทดสอบ | ขอบเขตการทดสอบ | ผลการทดสอบ | หมายเหตุ |
| :--- | :--- | :---: | :--- |
| `npm run test:equipment` | Phase 1: แคตตาล็อก, สเตตัสฐาน, Enhance & Enchant, SaveManager | **100% PASS** | 6/6 หมวด |
| `npm run test:storage` | Phase 1.2: ความจุคลัง, การขยายช่องเก็บ, ล็อกไอเทม, กรอง/เรียง | **100% PASS** | 6/6 หมวด |
| `npm run test:equipment-phase2` | Phase 2: สวมใส่-ถอด, สลับแหวน, Auto-Equip, ปลดอัตโนมัติ, เซ็ตโบนัส | **100% PASS** | 7/7 หมวด |
| `npm run test:equipment-phase3` | Phase 3: กลไกตีบวก +1..+12, Pity Stack, จุดเซฟ, ย่อยสลายคืนวัตถุดิบ | **100% PASS** | 8/8 หมวด |
| `npm run test:equipment-phase4` | Phase 4: สลักมนตรา, Affix Locking, Dual-Stats, กฎ SS Max Roll | **100% PASS** | 6/6 หมวด |
| `npm run test:equipment-phase5` | Phase 5: พาสซีฟ 4 เซ็ตในการรบจริง, สถิติต้าน CC 1,000 ครั้ง, รบ 2v2 | **100% PASS** | 7/7 หมวด |
| `npm run test:equipment-phase6` | Phase 6: โอนย้ายเซ็ต 0 Cost, สลับชุดอุปกรณ์สองทิศทาง, คงสภาพบวก/มนตรา | **100% PASS** | 7/7 หมวด |
| `npm run test:battle-ui` | ทดสอบความเข้ากันได้ของระบบการต่อสู้และ UI ทั้งระบบ | **100% PASS** | 34/34 หมวด |
| `npm run test:milestone-enchant` | Crafting Phase 1: โควตาช่อง +0..+12, Min-Max ทุกเกรด, Slot Affinity, Gated Enchant | **100% PASS** | 6/6 หมวด |
| `npm run test:crafting-phase2` | Crafting Phase 2: ใบคราฟท์, เศษวัตถุดิบ, สูตรคราฟท์, เสริมโชคเพชร, กู้คืนใบคราฟท์ | **100% PASS** | 9/9 หมวด |
| `npm run test:crafting-phase3` | Crafting Phase 3: Workshop Modal 4 แท็บ, คราฟท์ UI, ตัวกรองสูตร, ทางลัดตีบวก Zero-Friction | **100% PASS** | 9/9 หมวด |
| `npm run test:crafting-phase4` | Crafting Phase 4: E2E วงจรชีวิตไอเทมเต็มรูปแบบ, Monte Carlo สถิติ 1,000 รอบ, ความปลอดภัย | **100% PASS** | 4/4 หมวดหลัก (15 ข้อย่อย) |
| `npm run test:crafting` | รวมชุดทดสอบการคราฟท์ทุกเฟส (Phase 1 + 2 + 3 + 4 Sequential Suite) | **100% PASS** | ครบทุกชุด 100% |
| `npm run typecheck` | ตรวจสอบประเภทข้อมูล TypeScript ทั้งโปรเจกต์ (`tsc --noEmit`) | **0 ERRORS** | ผ่านฉลุย |
| `npm run build` | คอมไพล์โปรดักชันบิลด์ (`tsc && vite build`) | **100% PASS** | สร้าง bundle สำเร็จสมบูรณ์ |

---

### 9.4 ดัชนีประวัติการสำรองข้อมูล (Backup History Log References)

* **[Backup #118]:** พัฒนาระบบอุปกรณ์ เฟส 2 (Equip/Unequip Engine, 4-Tier Sets, MMORPG Tab 6 UI & Zero-Friction Transfer)
* **[Backup #119]:** พัฒนาระบบเครื่องประดับสัตว์เลี้ยง เฟส 1 (Core Data Models, Save Data & Combat Integration)
* **[Backup #120]:** พัฒนาระบบคลังเก็บของสัตว์เลี้ยง เฟส 1.2 (Storage & Inventory Management System)
* **[Backup #121]:** พัฒนาระบบเวิร์กช็อปเครื่องประดับ เฟส 3 (Enhance, Enchant & Salvage Workshop Engine)
* **[Backup #122]:** พัฒนาระบบมนตราอาคม เฟส 4 (Enchant System & Affix Locking)
* **[Backup #123]:** พัฒนาระบบเซ็ตโบนัสเครื่องประดับในการต่อสู้จริง เฟส 5 (In-Combat Set Passives & Build Verification)
* **[Backup #124]:** พัฒนานโยบายการสวมใส่แบบไร้แรงเสียดทาน เฟส 6 (Zero-Friction Gear Transfer & Loadout Swap)
* **[Backup #125]:** ระบบคราฟท์ & อัปเกรดมนตรา เฟส 1 (Milestone +3 Enchant Quota, 4-Slots All Tiers, Min-Max Fair Play Engine)
* **[Backup #126]:** ระบบคราฟท์เครื่องประดับ เฟส 2 (Crafting Blueprints, Shards, Recipe Engine & Salvage Recovery)
* **[Backup #127]:** ระบบคราฟท์เครื่องประดับ เฟส 3 (Crafting Workshop UI, Recipe Filters, Gem Luck Upgrade & Forge Navigation)
* **[Backup #128]:** ระบบคราฟท์เครื่องประดับ เฟส 4 (Comprehensive Simulation, Monte Carlo & Full Documentation)

---

## 10. ระบบคราฟท์เครื่องประดับและยกเครื่องมนตรา (Accessory Crafting & Milestone Enchant Overhaul)

### 10.1 สรุปการดำเนินงานเฟส 1: Milestone +3 Enchant & Min-Max Engine (เสร็จสมบูรณ์ 100%)

ตามข้อกำหนดของ Game Director ในการพัฒนา Phase 1:
1. **ปลดล็อกช่องมนตราสูงสุด 4 ช่องสำหรับทุกระดับความหายาก (B, A, S, SS):**
   * ไอเทมทุกระดับสามารถมีออปชั่นรองได้สูงสุด 4 ช่อง เมื่อได้รับการเสริมพลังถึงระดับ +12
2. **กฎปลดล็อกขั้นบันได Milestone +3 (Milestone Gating):**
   * `+0 ถึง +2`: 0 ช่อง (ยังไม่สามารถสลักมนตราได้ และระบบแจ้งเตือนชัดเจนให้เสริมพลังถึง +3 ก่อน)
   * `+3 ถึง +5`: ปลดล็อกช่องที่ 1
   * `+6 ถึง +8`: ปลดล็อกช่องที่ 2
   * `+9 ถึง +11`: ปลดล็อกช่องที่ 3
   * `+12`: ปลดล็อกช่องที่ 4 เต็มโควตาสูงสุด
   * ออปชั่นรองจะได้รับผ่านการ **Enchant (สลักมนตรา)** เท่านั้น (ไม่สุ่มให้ฟรีเมื่อตีบวก)
3. **ระบบช่วงสุ่ม Min - Max และการแสดงผลเพื่อความโปร่งใส (Fair Play Display):**
   * กำหนดช่วงสุ่ม `[Min, Max]` ให้กับทั้ง 15 ออปชั่น ในทุกระดับความหายาก (`B`, `A`, `S`, `SS`)
   * บันทึก `minValue` และ `maxValue` ลงใน `EnchantAffix`
   * แสดงป้าย `[ช่วงค่า: Min - Max]` ใน Workshop Modal และ Inspect Modal ในคลังเก็บของ
4. **ความสอดคล้องตามตำแหน่งเครื่องประดับ (Slot Affinity Weighting):**
   * กำไล/ปลอกแขน (`bracelet`): โน้มเอียงไปทาง ATK, Armor Break, Block, Gigantic Might (น้ำหนัก x3)
   * สร้อยคอ (`necklace`): โน้มเอียงไปทาง HP, Max SP, DEF, Small Bulwark (น้ำหนัก x3)
   * แหวน (`ring`): โน้มเอียงไปทาง SPD, CRI Rate, CRI DMG, HIT, FLEE, Colossus Hunter, Nimble Agility (น้ำหนัก x3)
5. **การปรับปรุงหน้าต่างเวิร์กช็อป (Workshop Modal UI):**
   * แสดงแท่น 4 ช่องมนตราอย่างมีโครงสร้าง พร้อมสถานะ (ปลดล็อกแล้ว / ว่าง / ล็อกด้วยเลเวลเสริมพลัง)
   * สลับล็อกออปชั่นที่ต้องการคงไว้ได้อย่างยืดหยุ่น และป้องกันการล็อกครบทุกช่องเมื่อช่องเต็ม

---

### 10.2 สรุปการดำเนินงานเฟส 2: ระบบไอเทมใบคราฟท์ เศษวัตถุดิบ และสูตรการคราฟท์ (เสร็จสมบูรณ์ 100%)

ตามข้อกำหนดของ Game Director ในการพัฒนา Phase 2 (Crafting Blueprints, Shards & Recipe Engine):

1. **สารบบใบคราฟท์เครื่องประดับ (Crafting Blueprints Catalog - 9 รายการ):**
   * ครอบคลุม 3 ช่องสวมใส่ (`bracelet`, `necklace`, `ring`) x 3 ระดับความหายาก (`B`, `A`, `S`):
     * **Rank B:** `bp_bracelet_b` (ใบแปลนกำไลพงไพรโบราณ), `bp_necklace_b` (ใบแปลนสร้อยพงไพรโบราณ), `bp_ring_b` (ใบแปลนแหวนพงไพรโบราณ)
     * **Rank A:** `bp_bracelet_a` (ใบแปลนปลอกแขนอารักษ์), `bp_necklace_a` (ใบแปลนสร้อยคออารักษ์), `bp_ring_a` (ใบแปลนแหวนมนตราอารักษ์)
     * **Rank S:** `bp_bracelet_s` (ใบแปลนกำไลเกียรติยศเทวะ), `bp_necklace_s` (ใบแปลนสร้อยจี้เกียรติยศเทวะ), `bp_ring_s` (ใบแปลนแหวนเกียรติยศเทวะ)
   * แสดงไอคอนกำกับ `📜` ชัดเจน และจัดหมวดหมู่ใน Storage Vault เป็น `'ใบคราฟท์'`

2. **สารบบเศษวัตถุดิบเครื่องประดับ (Accessory Shards - 3 รายการ):**
   * `shard_accessory_b`: **เศษศิลาเครื่องประดับ** (Common Relic Shard) - ไอคอน `💎`
   * `shard_accessory_a`: **เศษผลึกเครื่องประดับวิเศษ** (Magic Relic Shard) - ไอคอน `🔷`
   * `shard_accessory_s`: **เศษแกนพลังงานเทวะ** (Divine Relic Shard) - ไอคอน `🔶`
   * จัดหมวดหมู่ใน Storage Vault เป็น `'เศษวัตถุดิบ'` สะสมในคลังโดยไม่มีการทับซ้อน

3. **สารบบสูตรการคราฟท์มาตรฐาน (9 Crafting Recipes):**
   * **Rank B Recipes:** ใช้ 500 Gold + 10x `shard_accessory_b` + 1x Blueprint B
     * ตัวเลือกเสริมโชค: ใช้ 30 Crystals มีโอกาส 35% เลื่อนขั้นเป็นไอเทม Rank A ทันที
   * **Rank A Recipes:** ใช้ 2,000 Gold + 20x `shard_accessory_a` + 1x Blueprint A
     * ตัวเลือกเสริมโชค: ใช้ 60 Crystals มีโอกาส 25% เลื่อนขั้นเป็นไอเทม Rank S ทันที
   * **Rank S Recipes:** ใช้ 10,000 Gold + 40x `shard_accessory_s` + 1x Blueprint S
     * ระดับ SS มีแผนใช้วัสดุและแกนพลังงานเฉพาะที่จะเพิ่มเติมในอนาคต

4. **นโยบายการคืนและกู้คืนใบคราฟท์ (Blueprint Refund & Salvage Recovery):**
   * **Crafting Blueprint Refund:** ทุกการคราฟท์มีโอกาส 20% ที่จะไม่สูญเสียใบคราฟท์ (คืนใบกลับเข้ากระเป๋าอัตโนมัติ) เพื่อลดความตึงตัวของทรัพยากร
   * **Salvage Blueprint Recovery:** เมื่อย่อยสลายเครื่องประดับที่ไม่ใช้งาน จะได้รับเศษวัตถุดิบตามระดับของไอเทมเสมอ และมีโอกาสกู้คืนใบคราฟท์ของชิ้นส่วนนั้นๆ (25% สำหรับ B, 30% สำหรับ A, 40% สำหรับ S)

5. **การสร้างไอเทมเริ่มต้นตามกฎ Milestone Enchant:**
   * เครื่องประดับที่สร้างใหม่จะเริ่มต้นที่ `enhanceLevel: 0` เสมอ
   * เริ่มต้นด้วยช่องออปชั่นรองว่างเปล่า (`enchants: []`) ตามกฎ Fair Play ของ Phase 1 (ต้องนำไปเสริมพลังที่เวิร์กช็อปถึงระดับ +3 ก่อนจึงจะปลดล็อกช่องสลักมนตราแรก)

6. **การเชื่อมโยงระบบบันทึกและคลังเก็บของ (SaveManager & StorageManager):**
   * เพิ่มฟิลด์ `blueprints: Record<string, number>` และ `accessoryShards: Record<string, number>` ใน `PlayerInventory`
   * เพิ่มเมธอด `craftAccessory()`, `addBlueprint()`, `addAccessoryShard()` ใน `SaveManager`
   * เพิ่มการดึงรายการใบคราฟท์และเศษวัตถุดิบเข้าสู่ `StorageManager.getMaterialsList()` ทำให้ผู้เล่นสามารถดูยอดสะสมและคำอธิบายใน Storage Vault ได้ทันที

7. **ผลการทดสอบการจำลอง (Test Verification):**
   * ชุดทดสอบ `src/sim/test_equipment_crafting_phase2.ts` ผ่านการตรวจสอบครบทั้ง 9 หัวข้อสำคัญ 100% ปราศจากข้อผิดพลาด

---

### 10.3 สรุปการดำเนินงานเฟส 3: ส่วนต่อประสานผู้ใช้หน้าต่างการคราฟท์ (Crafting Workshop UI / แท็บคราฟท์ใน Workshop Modal) (เสร็จสมบูรณ์ 100%)

ตามข้อกำหนดของ Game Director ในการพัฒนา Phase 3:

1. **การรวมแท็บหลอมสร้างเข้าสู่ Workshop Modal (MMORPG 4-Tab Navigation):**
   * ขยายแท็บเวิร์กช็อปจากเดิม 3 แท็บ เป็น 4 แท็บครบวงจร:
     * `📜 หลอมสร้าง (Craft)` — แท็บเริ่มต้นเมื่อเปิดเวิร์กช็อปในโหมดโต๊ะหลอมสร้าง
     * `🔨 เสริมพลัง (Enhance)` — เสริมพลัง +1 ถึง +12 พร้อมระบบ Pity Stack และ Safety Checkpoints
     * `✨ สลักมนตรา (Enchant)` — สุ่มออปชั่นรองตามโควตา Milestone +3 และระบบล็อกแถว
     * `♻️ ย่อยสลาย (Salvage)` — ย่อยสลายคืนเหรียญทอง หินอัปเกรด เศษวัตถุดิบ และโอกาสกู้คืนใบคราฟท์
   * รองรับการเปิดใช้งานทั้งแบบเจาะจงไอเทม (`currentInstanceId`) และโหมดโต๊ะหลอมสร้างโดยตรง (`currentInstanceId: null`) พร้อมแถบ **Forge Mode Bar (Ancient Relic Forge)**

2. **ระบบกรองสูตรการคราฟท์สองมิติ (Slot & Rarity Dual-Filtering):**
   * **กรองตามช่องสวมใส่:** ทั้งหมด, กำไล (`bracelet`), สร้อยคอ (`necklace`), แหวน (`ring`)
   * **กรองตามระดับความหายาก:** ทั้งหมด, `Rank B`, `Rank A`, `Rank S`
   * การ์ดสูตรแสดงไอคอนช่องสวมใส่, ชื่อสูตร, แร็งค์แบดจ์ และสถานะความพร้อมทรัพยากร (`✨ พร้อมหลอม` หรือ `⚠️ ขาดวัตถุดิบ`)

3. **โต๊ะปฏิบัติการคราฟท์ (Craft Workbench Detail & Fair Play Display):**
   * **Fair Play Guarantee Badge:** แจ้งเตือนชัดเจนว่าไอเทมคราฟท์ทุกชิ้นเริ่มต้นที่ `+0` ออฟว่างเปล่า (`0/4`) โดยผู้เล่นจะปลดล็อกออปชั่นรองผ่านการสลักมนตรา (Enchant) ทุกๆ การตีบวก +3 เท่านั้น
   * **Blueprint Refund Badge:** แสดงสิทธิประโยชน์ "🍀 โอกาสคืนใบคราฟท์ 20%" อย่างโปร่งใส
   * **Possible Outcomes Grid:** แสดงพรีวิวไอเทมที่เป็นไปได้พร้อมไอคอน ชื่อชุดเซ็ต และค่าสเตตัสฐาน
   * **Material Checklist Chips:** แสดงชิปตรวจเช็กวัตถุดิบ 5 ประเภท (ใบคราฟท์, เศษวัตถุดิบ, เหรียญทอง, คริสตัลเสริมโชค, พื้นที่คลัง) พร้อมสถานะสีเขียว (`afford`) หรือสีแดง (`lacking`)
   * **ปุ่มยืนยันการคราฟท์:** ล็อกปุ่มอัตโนมัติพร้อมแสดงเหตุผลที่ชัดเจนเมื่อทรัพยากรไม่เพียงพอหรือคลังเต็ม

4. **ระบบใช้เพชรเสริมโชค (Gem Luck Upgrade System):**
   * สวิตช์ Checkbox สำหรับเปิด/ปิดการใช้คริสตัลเสริมโชค:
     * สูตร B (ใช้ 30 Crystals) -> โอกาสเลื่อนขั้นเป็น Rank A ทันที
     * สูตร A (ใช้ 60 Crystals) -> โอกาสเลื่อนขั้นเป็น Rank S ทันที
     * สูตร S (ใช้ 120 Crystals) -> โอกาสเลื่อนขั้นเป็น Rank SS
   * เมื่อติ๊กเลือก จะแสดงกล่องพรีวิวผลลัพธ์ที่ได้รับการเลื่อนขั้น (Upgraded Outcomes Preview) ให้เห็นล่วงหน้าทันที

5. **กล่องเฉลิมฉลองผลลัพธ์การคราฟท์ (Celebration Result Card):**
   * หลังกดคราฟท์สำเร็จ จะแสดงกล่องเฉลิมฉลอง:
     * แบนเนอร์ทอง/สีตามระดับ `🎉 ปาฏิหาริย์แห่งการหลอมสร้าง!` เมื่อติดเลื่อนขั้น
     * การ์ดแจ้งเตือน `📜 สุดยอดโชคดี! ใบคราฟท์ไม่สูญสลาย` เมื่อดรอปคืนใบคราฟท์ 20%
     * การ์ดไอเทมที่ได้รับ ระดับ สเตตัส และคำแนะนำ Milestone Enchant
     * ปุ่มทางลัดด่วน **"🔨 ไปตีบวกชิ้นนี้ทันที"** ซึ่งจะสลับเข้าสู่แท็บ `enhance` พร้อมโหลดไอเทมชิ้นใหม่ขึ้นแท่นตีบวกทันทีแบบ Zero-Friction

6. **ระบบเลือกเครื่องประดับฉุกเฉิน (Accessory Selector Panel):**
   * กรณีผู้เล่นเปิดเวิร์กช็อปจากโหมดโต๊ะคราฟท์แล้วคลิกสลับไปยังแท็บ `enhance`, `enchant` หรือ `salvage` โดยยังไม่ได้เลือกไอเทม ระบบจะแสดง Grid เครื่องประดับทั้งหมดในคลังให้ผู้เล่นกดเลือกได้ทันที หรือหากคลังว่างเปล่าจะมีปุ่มพาผู้เล่นกลับมายังแท็บหลอมสร้าง

7. **จุดเชื่อมต่อการใช้งาน (User Entrypoints):**
   * **Storage Vault (`inventory_view.ts`):** เพิ่มปุ่ม `⚒️ โต๊ะคราฟท์` ในแผงควบคุมด้านบน และปุ่ม `⚒️ ไปหลอมสร้าง` บนการ์ดใบคราฟท์และเศษวัตถุดิบ
   * **Pet Detail Tab 6 (`heroes_view.ts`):** เพิ่มปุ่ม `⚒️ โต๊ะคราฟท์` บน Quick Toolbar ถัดจากปุ่มเปิดคลัง

8. **ผลการทดสอบการจำลอง (Test Verification):**
   * สร้างชุดทดสอบอัตโนมัติ `src/sim/test_equipment_crafting_phase3.ts` ครอบคลุมทั้ง 9 มิติ ทดสอบผ่าน 100%
   * ตรวจสอบความเข้ากันได้ Typecheck (`tsc --noEmit`) และ Production Bundle Build (`tsc && vite build`) ปราศจากข้อผิดพลาด 0 Error

---

### 10.4 สรุปการดำเนินงานเฟส 4: ชุดทดสอบจำลองครอบคลุม, ตรวจสอบ Typecheck/Build และบันทึกเอกสาร (Verification & Documentation) (เสร็จสมบูรณ์ 100%)

ตามข้อกำหนดของ Game Director ในการพัฒนา Phase 4 เพื่อปิดระบบการคราฟท์เครื่องประดับและระบบมนตรา Milestone อย่างสมบูรณ์แบบ:

1. **การสร้างชุดทดสอบจำลองครอบคลุม E2E (`src/sim/test_equipment_crafting_phase4.ts`):**
   * **Section 1: วงจรชีวิตไอเทมแบบ End-to-End ครบวงจร (Full Item Lifecycle):**
     * คราฟท์ไอเทมเริ่มต้นที่ `+0` ตรวจสอบสถานะออปชั่นรองเริ่มต้นเป็น 0 แถว (`0/4`) ตามเกณฑ์ Fair Play
     * ทดสอบการป้องกันการสลักมนตราก่อนถึงระดับที่กำหนด (Gated Enchant Prevention) ที่ระดับ `+0`, `+1`, `+2`
     * เสริมพลังไต่ระดับและปลดล็อกออปชั่นรองทีละขั้น:
       * เสริมพลังถึง `+3` -> ปลดล็อกออปชั่นรองแถวที่ 1 (`1/4`)
       * เสริมพลังถึง `+6` -> ล็อกออปชั่นแถวที่ 1 และสลักมนตราแถวที่ 2 (`2/4`) โดยแถวที่ 1 คงค่าเดิม 100%
       * เสริมพลังถึง `+9` -> ล็อกแถวที่ 1-2 และสลักมนตราแถวที่ 3 (`3/4`)
       * เสริมพลังถึง `+12` -> ล็อกแถวที่ 1-3 และสลักมนตราแถวที่ 4 (`4/4`) ครบโควตาสูงสุด
     * สวมใส่ไอเทมให้สัตว์เลี้ยงและคำนวณสเตตัสแบบเรียลไทม์ (Real-time Combat Stats Integration)
     * ย่อยสลาย (Salvage) พร้อมระบบปลดสวมใส่อัตโนมัติ (Auto-Unbind) คืนเศษวัตถุดิบและโอกาสได้รับใบคราฟท์คืน
   * **Section 2: การจำลองทางสถิติขนาดใหญ่แบบ Monte Carlo Simulation (1,000 รอบต่อการทดสอบ):**
     * **สถิติการกู้คืนใบคราฟท์จากการคราฟท์ (Blueprint Refund Rate):**
       * ทดสอบคราฟท์ 1,000 ครั้ง ได้รับใบคราฟท์คืน 192–200 ครั้ง คิดเป็น **19.20% - 20.00%** (ตรงกับอัตราเป้าหมาย 20.0%)
     * **สถิติการเลื่อนขั้นด้วยเพชรโชคดี (Gem Luck Upgrade Rates):**
       * เกรด B -> A: ทดสอบ 1,000 ครั้ง สำเร็จ 361 ครั้ง คิดเป็น **36.10%** (เป้าหมาย 35.0%)
       * เกรด A -> S: ทดสอบ 1,000 ครั้ง สำเร็จ 304 ครั้ง คิดเป็น **30.40%** (เป้าหมาย 30.0%)
     * **สถิติการกู้คืนใบคราฟท์จากการย่อยสลาย (Salvage Blueprint Recovery Rates):**
       * Rank B: 275/1,000 (27.50% เทียบกับเป้าหมาย 25.0%)
       * Rank A: 296/1,000 (29.60% เทียบกับเป้าหมาย 30.0%)
       * Rank S: 371/1,000 (37.10% เทียบกับเป้าหมาย 35.0%)
       * Rank SS: 405/1,000 (40.50% เทียบกับเป้าหมาย 40.0%)
     * **การตรวจสอบขอบเขตค่าสเตตัส Min-Max (Min-Max Strict Boundary Check):**
       * สุ่มออปชั่น 1,000 ครั้ง ครอบคลุมทุกเกรด B, A, S, SS
       * ทุกค่าที่สุ่มได้อยู่ในช่วง `[minValue, maxValue]` อย่างเคร่งครัด 100% ปราศจากค่าหลุดขอบ
   * **Section 3: การผสานรวม UI และการนำทางแบบไร้แรงเสียดทาน (Zero-Friction UI Integration):**
     * ตรวจสอบการเรนเดอร์ Workshop Modal ในสถานะเฉลิมฉลอง (Celebration Result State)
     * ตรวจสอบปุ่มทางลัดด่วน "🔨 ไปตีบวกชิ้นนี้ทันที" สลับไปแท็บตีบวกและโหลดไอเทมขึ้นแท่นทันที
     * ตรวจสอบการแสดงผล Storage Vault ปุ่มโต๊ะคราฟท์ และการ์ดวัตถุดิบ
     * ตรวจสอบ Quick Toolbar ใน Pet Detail Tab 6
   * **Section 4: ขอบเขตความปลอดภัยและกรณีพิเศษ (Edge Cases & Safety Guards):**
     * บล็อกการคราฟท์เมื่อคลังเต็ม (Full Storage Capacity Guard)
     * บล็อกการคราฟท์เมื่อทรัพยากรไม่เพียงพอ (เหรียญทอง, ใบคราฟท์, เศษวัตถุดิบ)
     * ป้องกันการล็อกออปชั่นทั้งหมด (อย่างน้อย 1 แถวต้องเปิดให้สุ่ม)
     * ป้องกันการย่อยสลายไอเทมที่ติดสถานะล็อกความปลอดภัย
     * ตรวจสอบความถูกต้องของการแปลงข้อมูลเซฟ (JSON Serialization & Deserialization)

2. **การปรับปรุงและแก้ไขจุดบกพร่องของระบบ (Refinements & Bug Fixes):**
   * แก้ไข `src/engine/crafting_manager.ts`: ปรับปรุงเงื่อนไข `shouldRefund` ให้เคารพ `options.forceBlueprintRefund` อย่างถูกต้องทั้งกรณี `true` และ `false` เพื่อความแม่นยำของระบบทดสอบ
   * เพิ่มคำสั่งการรันชุดทดสอบใน `package.json`:
     * `"test:crafting-phase4": "tsx src/sim/test_equipment_crafting_phase4.ts"`
     * `"test:crafting": "npm run test:milestone-enchant && npm run test:crafting-phase2 && npm run test:crafting-phase3 && npm run test:crafting-phase4"`

3. **ผลการตรวจสอบคุณภาพ 100% (Verification):**
   * `npm run test:crafting-phase4`: ผ่านครบทุกมิติการทดสอบ 100%
   * `npm run test:crafting`: ผ่านครบทั้ง 4 เฟสต่อเนื่อง 100%
   * `npm run typecheck`: ผ่าน 0 Error (`tsc --noEmit`)
   * `npm run build`: Production Build สำเร็จ 100% (`tsc && vite build`)





