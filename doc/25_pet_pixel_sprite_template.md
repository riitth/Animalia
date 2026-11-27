# 25. มาตรฐานและเทมเพลตการสร้างภาพสไปรต์สัตว์เลี้ยง 2D Pixel Art (Pet Pixel Art Sprite Master Template)

> **สถานะเอกสาร:** ล็อกสเปกเป็นเทมเพลตมาตรฐานหลัก (อ้างอิงจากต้นแบบตัวแรก: **ไก่ `rooster` — ธาตุไฟ 🔥**)
> **วัตถุประสงค์:** ใช้เป็นแม่แบบเดียวกันสำหรับการสร้างภาพสไปรต์สัตว์เลี้ยงทุกตัวในเกม Animalia ทั้งในฉากต่อสู้ (Battle Arena), แถบคิวความเร็ว (Timeline), การ์ดปาร์ตี้, และหน้าเมนูคลังสัตว์เลี้ยง (Pet Collection & Detail View)

---

## 1. กฎเหล็กด้านศิลปะและโครงสร้างภาพ (Core Art Direction Rules)

1. **สไตล์ภาพ (Art Style):**
   - **2D Pixel Art ระดับ 16-bit / 32-bit Classic JRPG / Monster Tamer** (ไม่ใช่ภาพเขียนโค้ด SVG และไม่ใช่ภาพ 3D เรนเดอร์เบลอ)
   - มีเส้นตัดขอบพิกเซลสีเข้มคมชัด (**Crisp Dark Pixel Outlines**), แรเงาเป็นชั้นพิกเซลชัดเจน (**Clean Pixel Shading & Highlights**)
2. **การใช้สีประจำธาตุเป็นสีฐานของตัวละคร (Element-Driven Base Color Palette):**
   - ตัวละครทุกตัว **ต้องใช้สีของธาตุประจำตัวเป็นฐานสีหลักของร่างกาย/ขน/เกล็ด/เกราะ** เพื่อให้ผู้เล่นมองปราดเดียวรู้ทันทีว่าสัตว์ตัวนี้สังกัดธาตุใด
3. **มุมมองและทิศทาง (Perspective & Facing Direction):**
   - มุมมองด้านข้างกึ่งเฉียง 3/4 (**3/4 Side-View Battle Stance**)
   - **หันหน้าไปทางขวา (Facing Right)** เสมอ (สำหรับฝั่งผู้เล่น Side A และเมื่ออยู่ฝั่งศัตรู Side B ระบบ CSS จะพลิกด้านด้วย `scaleX(-1)` ให้หันซ้ายเข้าหากันโดยอัตโนมัติ)
   - เห็นเต็มตัวตั้งแต่หัวจรดเท้า (**Full Body Centered, Uncropped**)
4. **สัดส่วนและขนาดสัมพัทธ์ของสัตว์ (Game-Feel Relative Creature Scaling):**
   - **ต้องคำนึงถึงขนาดของสัตว์แต่ละชนิดให้เหมาะสมและมีมิติตามธรรมชาติ (Relative Proportions)** เช่น ไก่ หนู นก หรือกบ ต้องมีขนาดตัวกะทัดรัด/เล็กกว่าสัตว์ขนาดกลางอย่าง หมา แมว ลิง จิ้งจอก และต้องเล็กกว่าสัตว์ใหญ่/สัตว์ยักษ์อย่าง ช้าง กระทิง เสือ จระเข้ มังกร อย่างชัดเจน
   - **ไม่ต้องอิงสเกล 1:1 ตามความเป็นจริง (Stylized RPG Scale)** แต่ให้จัดสเกลแบบ JRPG ให้ดูสมเหตุสมผล พอดิบพอดี ไม่ให้สัตว์ตัวเล็กขยายจนคับกรอบเท่าช้าง และไม่ให้สัตว์ใหญ่หดเล็กจนสูญเสียความน่าเกรงขาม
   - กำหนดระดับสเกลเป็น 4 ระดับความจุในกรอบแคนวาส 512×512 (Visual Canvas Occupancy):
     - **Small (สัตว์เล็ก: ไก่, หนู, กบ, นกเล็ก):** ใช้พื้นที่ประมาณ **55% - 65%** ของกรอบภาพ มีพื้นที่ว่างรอบตัวชัดเจน ดูปราดเปรียว ว่องไว
     - **Medium (สัตว์ขนาดกลาง: แมว, สุนัข, หมาป่า, จิ้งจอก, ลิง):** ใช้พื้นที่ประมาณ **70% - 78%** ของกรอบภาพ สมดุลมาตรฐาน
     - **Large (สัตว์ขนาดใหญ่: เสือ, กวาง, ม้า, หมี, จระเข้):** ใช้พื้นที่ประมาณ **80% - 88%** ของกรอบภาพ ตัวใหญ่บึกบึน
     - **Giant / Titan (สัตว์ยักษ์/สัตว์มายา: ช้าง, แมมมอธ, วาฬ, ไฮดรา, เบฮีมอธ):** ใช้พื้นที่ประมาณ **90% - 95%** ของกรอบภาพ แน่นทรงพลัง ดูอลังการและน่าเกรงขาม
5. **พื้นหลังและการตัดโปร่งใส (Background & Transparency Pipeline):**
   - ตอนสั่งเจนภาพต้นฉบับ (`raw`) ให้กำหนดพื้นหลังเป็น **สีขาวล้วนบริสุทธิ์ (`Pure Solid White #FFFFFF Background`)** ไม่มีเงาพื้น ไม่มีฉากหลัง ไม่มีกรอบ และไม่มีตัวอักษร
   - นำภาพผ่านสคริปต์ประมวลผล `scripts/process_pet_sprites.ps1` เพื่อลบพื้นหลังสีขาวออกเป็น **Transparent PNG ขนาด `512×512 px`** จัดกึ่งกลางและวางระดับเท้าให้เสมอกันด้วย `NearestNeighbor` (พิกเซลคมกริบ ไม่เบลอ)

---

## 2. ตารางฐานสีประจำธาตุทั้ง 11 ธาตุ (11-Element Base Color Palette Specification)

| ธาตุ (Element) | สีฐานหลักของลำตัว (Primary Body Base) | สีรองและเฉดไล่ระดับ (Secondary / Shading) | สีไฮไลต์และพลังงานธาตุ (Highlight & Elemental FX) |
| :--- | :--- | :--- | :--- |
| 🔥 **ไฟ (`fire`)** | แดงเพลิงเข้ม (`Crimson Red #D32F2F`) | ส้มโชติช่วง (`Blazing Orange #FF5722`) | ทองอำพันสว่าง (`Golden Amber #FFD54F`) + ประกายเปลวไฟ |
| 💧 **น้ำ (`water`)** | น้ำเงินคราม (`Ocean Cobalt #1976D2`) | ฟ้าอควาสดใส (`Aqua Cyan #29B6F6`) | ขาวฟองคลื่น (`Seafoam White #E1F5FE`) + หยดน้ำ/เกลียวคลื่น |
| 🌪️ **ลม (`wind`)** | เขียวมรกตสายลม (`Emerald Breeze #00897B`) | เขียวมิ้นต์สว่าง (`Mint Teal #4DB6AC`) | ขาวขนนก/ทองอ่อน (`Feather White #E0F2F1`) + กระแสลมหมุน |
| ⚡ **สายฟ้า (`electric`)** | เหลืองทองอัสนี (`Thunder Gold #FBC02D`) | ส้มอำพันเข้ม (` Deep Amber #F57F17`) + กรอบน้ำเงินเข้ม | ขาวเหลืองสว่างจ้า (`Volt White-Yellow #FFF9C4`) + สายฟ้าสีฟ้า |
| ❄️ **น้ำแข็ง (`ice`)** | ฟ้าคริสตัลเหมันต์ (`Frost Cyan #00ACC1`) | น้ำเงินเกล็ดหิมะ (`Glacier Blue #4FC3F7`) | ขาวเพชรน้ำแข็ง (`Diamond White #E0F7FA`) + เกล็ดผลึกน้ำแข็ง |
| 🪨 **ดิน (`earth`)** | น้ำตาลศิลาแกร่ง (`Stone Umber #6D4C41`) | น้ำตาลทองแดง/โอเคอร์ (`Ochre Bronze #A1887F`) | ทองแร่ธาตุ/เทาแกรนิต (`Mineral Gold #FFD54F`) + เศษหินผา |
| 🌿 **พืช (`plant`)** | เขียวพงไพรสด (`Forest Green #388E3C`) | เขียวหยกใบไม้ (`Jade Leaf #66BB6A`) | เหลืองทองละอองเกสร (`Sunburst Pollen #DCE775`) + เถาวัลย์/ใบไม้ |
| ☠️ **พิษ (`poison`)** | ม่วงพิษอเมทิสต์ (`Venom Purple #8E24AA`) | ม่วงคล้ำทมิฬ (`Dark Indigo #4A148C`) | เขียวกรดนีออน (`Acid Neon Green #76FF03`) + ฟองพิษเรืองแสง |
| ✨ **แสง (`light`)** | ขาวมุกสวรรค์ (`Celestial Pearl #FFFDE7`) | ทองคำสุริยะ (`Radiant Gold #FBC02D`) | ฟ้าศักดิ์สิทธิ์ (`Halo Azure #81D4FA`) + รัศมีแสงดาว |
| 🌑 **ความมืด (`dark`)** | ดำทมิฬอเวจี (`Obsidian Black #212121`) | ม่วงเงามืด (`Abyssal Violet #512DA8`) | แดงโลหิต/ม่วงนีออน (`Crimson Eclipse #FF1744`) + ไอเงามืด |
| 🔮 **พลังจิต (`psychic`)** | ชมพูมาเจนต้าลี้ลับ (`Mystic Magenta #D81B60`) | ม่วงคอสมิก (`Cosmic Violet #8E24AA`) | ฟ้าไซเบอร์/ชมพูเรืองแสง (`Psionic Cyan #18FFFF`) + วงแหวนพลังจิต |

---

## 3. แม่แบบคำสั่งสร้างภาพทั้ง 3 ท่าทาง (3-Pose Prompt Templates)

ทุกตัวละครต้องสร้างครบ **3 ท่าทาง (`idle`, `attack`, `hit`)** โดยใช้โครงสร้าง Prompt มาตรฐานดังนี้:

### 🧍 ท่าที่ 1: ท่ายืนเตรียมพร้อม (`{heroId}_idle.png`)
```text
2D pixel art game sprite of a {ANIMAL_DESCRIPTION} ({ELEMENT_NAME}-element battle pet), IDLE BATTLE STANCE, facing RIGHT.
16-bit / 32-bit retro JRPG pixel art style, crisp pixel outlines, clean pixel shading, vibrant colors.
ELEMENT-THEMED BASE COLOR PALETTE: {ELEMENT_PALETTE_DESCRIPTION}.
CREATURE SIZE & SCALE: {SIZE_TIER} ({SIZE_OCCUPANCY_INSTRUCTION}, relative proportion: notably smaller than giant beasts like elephants/bears, perfectly balanced RPG creature scale).
Full body visible, standing alert and proud in a combat-ready posture with subtle elemental aura particles around it.
Isolated on a pure solid white background (#FFFFFF), no ground shadow, no text, no watermark, centered full body.
```

### ⚔️ ท่าที่ 2: ท่ากระโจนพุ่งโจมตี (`{heroId}_attack.png`)
```text
2D pixel art game sprite of the SAME {ANIMAL_DESCRIPTION} ({ELEMENT_NAME}-element battle pet), DYNAMIC ATTACK POSE, lunging forward facing RIGHT.
16-bit / 32-bit retro JRPG pixel art style, crisp pixel outlines, clean pixel shading.
ELEMENT-THEMED BASE COLOR PALETTE: {ELEMENT_PALETTE_DESCRIPTION}.
CREATURE SIZE & SCALE: {SIZE_TIER} ({SIZE_OCCUPANCY_INSTRUCTION}, preserving its relative natural body scale).
{ATTACK_ACTION_DESCRIPTION}, surrounded by bursting {ELEMENT_NAME} energy effects and action motion.
Isolated on a pure solid white background (#FFFFFF), no text, no watermark, centered full body.
```

### 💥 ท่าที่ 3: ท่าชะงักเมื่อถูกโจมตี (`{heroId}_hit.png`)
```text
2D pixel art game sprite of the SAME {ANIMAL_DESCRIPTION} ({ELEMENT_NAME}-element battle pet), TAKING DAMAGE / HIT RECOIL POSE, facing RIGHT but recoiling backward from an impact.
16-bit / 32-bit retro JRPG pixel art style, crisp pixel outlines, clean pixel shading.
ELEMENT-THEMED BASE COLOR PALETTE: {ELEMENT_PALETTE_DESCRIPTION}.
CREATURE SIZE & SCALE: {SIZE_TIER} ({SIZE_OCCUPANCY_INSTRUCTION}, preserving its relative natural body scale).
Flinching expression with wincing eyes, braced posture knocked slightly back, small elemental sparks/feathers/scales scattering from impact.
Isolated on a pure solid white background (#FFFFFF), no text, no watermark, centered full body.
```

---

## 4. ขั้นตอนการประมวลผลและนำเข้าระบบ (Standard Integration Workflow)

1. **สร้างภาพต้นฉบับ 3 ท่า** ด้วย `image-generator` subagent ตาม Prompt Template ข้างต้น
2. **รันสคริปต์ตัดพื้นหลังขาวและปรับขนาด `512×512` Nearest-Neighbor:**
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\scripts\process_pet_sprites.ps1 `
     -HeroId "<heroId>" `
     -IdleRawPath "<path_to_idle_raw.jpg>" `
     -AttackRawPath "<path_to_attack_raw.jpg>" `
     -HitRawPath "<path_to_hit_raw.jpg>" `
     -ArtifactDir "<artifact_dir>"
   ```
   สคริปต์จะสร้างไฟล์ `.png` พื้นหลังโปร่งใสลงใน `public/assets/sprites/<heroId>/` ทั้ง 3 ไฟล์ (`<heroId>_idle.png`, `<heroId>_attack.png`, `<heroId>_hit.png`) โดยอัตโนมัติ
3. **ลงทะเบียนใน `src/ui/pet_sprites.ts` เพียง 1 บรรทัด:**
   ```ts
   export const PET_SPRITE_REGISTRY: Record<string, PetSpriteSet> = {
     rooster: createStandardPetSpriteSet('rooster', 'fire'),
     // เพิ่มสัตว์ตัวถัดไปที่นี่:
     // cat: createStandardPetSpriteSet('cat', 'wind'),
   };
   ```
   เมื่อลงทะเบียนใน `PET_SPRITE_REGISTRY` แล้ว ทั้ง **ฉากต่อสู้ (Area 1, 2, 3, 4)**, **แอนิเมชันสลับท่าทางโจมตี/ถูกโจมตี**, และ **หน้าเมนูคลังสัตว์เลี้ยงพร้อมปุ่มพรีวิว 3 ท่า** จะทำงานให้กับสัตว์ตัวนั้นทันทีโดยอัตโนมัติ!

