# 26. คู่มือและชุดคำสั่งสร้างภาพ AI Pixel Art สัตว์เลี้ยง (External AI Prompt Guide)

คู่มือนี้จัดทำขึ้นเพื่อให้ผู้พัฒนาสามารถนำ Prompt Template ไปใช้งานกับ AI สร้างภาพภายนอก (เช่น Midjourney, DALL-E 3, Stable Diffusion, Leonardo AI, หรือ Bing Image Creator) เพื่อให้ได้ภาพที่มีสไตล์, มุมมอง, ฐานสีธาตุ และสัดส่วนที่ตรงตามมาตรฐานของเกม **Animalia** 100%

---

## 🛠️ โครงสร้าง Prompt Template มาตรฐาน (ใส่ค่าตัวแปรได้ทันที)

ในการสร้างภาพสัตว์เลี้ยง 1 ตัว จะต้องสร้างครบ **3 ท่าทางหลัก** (ตั้งขนาดภาพแบบสี่เหลี่ยมจัตุรัส `1:1` เช่น `1024x1024` หรือ `512x512` พิกเซล):

### 1️⃣ ท่ายืนเตรียมพร้อม (Idle Stance)
```text
2D pixel art game sprite of a [ANIMAL_NAME] ([ELEMENT_NAME]-element battle pet), IDLE BATTLE STANCE, facing RIGHT. 16-bit / 32-bit retro JRPG monster tamer pixel art style, crisp dark pixel outlines, clean vibrant pixel shading, no 3D render, no blur. ELEMENT-THEMED BASE COLOR PALETTE: [ELEMENT_COLORS]. CREATURE SIZE & SCALE: [SIZE_TIER] ([SIZE_OCCUPANCY_DESC], relative proportion: balanced RPG creature scale). Full body visible, standing alert and proud in a combat-ready posture with subtle elemental aura particles around it. Isolated on a pure solid white background (#FFFFFF), no ground shadow, no floor, no text, no watermark, centered full body. --ar 1:1
```

### 2️⃣ ท่าพุ่งกระโจนโจมตี (Attack Pose)
```text
2D pixel art game sprite of the SAME [ANIMAL_NAME] ([ELEMENT_NAME]-element battle pet), DYNAMIC ATTACK POSE, lunging forward facing RIGHT. 16-bit / 32-bit retro JRPG monster tamer pixel art style, crisp dark pixel outlines, clean vibrant pixel shading. ELEMENT-THEMED BASE COLOR PALETTE: [ELEMENT_COLORS]. CREATURE SIZE & SCALE: [SIZE_TIER] ([SIZE_OCCUPANCY_DESC], preserving natural body scale). Lunging forward aggressively, [ATTACK_ACTION_DESC], surrounded by bursting [ELEMENT_NAME] energy effects and action motion slashes. Isolated on a pure solid white background (#FFFFFF), no ground shadow, no floor, no text, no watermark, centered full body. --ar 1:1
```

### 3️⃣ ท่าชะงักเมื่อถูกโจมตี (Hit / Hurt Pose)
```text
2D pixel art game sprite of the SAME [ANIMAL_NAME] ([ELEMENT_NAME]-element battle pet), TAKING DAMAGE / HIT RECOIL POSE, facing RIGHT but recoiling backward from an impact. 16-bit / 32-bit retro JRPG monster tamer pixel art style, crisp dark pixel outlines, clean vibrant pixel shading. ELEMENT-THEMED BASE COLOR PALETTE: [ELEMENT_COLORS]. CREATURE SIZE & SCALE: [SIZE_TIER] ([SIZE_OCCUPANCY_DESC], preserving natural body scale). Flinching expression with wincing eyes, braced posture knocked slightly back, small elemental sparks/scales/wisps scattering from impact. Isolated on a pure solid white background (#FFFFFF), no ground shadow, no floor, no text, no watermark, centered full body. --ar 1:1
```

---

## 🎨 ตารางค่าตัวแปร `[ELEMENT_NAME]` และ `[ELEMENT_COLORS]` (11 ธาตุ)

คัดลอกข้อความในช่องไปแทนที่ `[ELEMENT_NAME]` และ `[ELEMENT_COLORS]` ได้ทันที:

| ธาตุ | `[ELEMENT_NAME]` | `[ELEMENT_COLORS]` (ฐานสีธาตุประจำตัว) |
| :--- | :--- | :--- |
| 🔥 **ไฟ** | `fire` | `crimson red (#D32F2F), blazing orange (#FF5722), golden amber highlights (#FFD54F) with fiery embers` |
| 💧 **น้ำ** | `water` | `ocean cobalt blue (#1976D2), vivid aqua cyan (#29B6F6), seafoam white highlights (#E1F5FE) with water droplet splash` |
| 🌪️ **ลม** | `wind` | `emerald breeze green (#00897B), luminous mint teal (#4DB6AC), feather-white belly/paws (#E0F2F1) with swirling breeze wisps` |
| ⚡ **สายฟ้า** | `electric` | `thunder golden yellow (#FBC02D), deep amber orange (#F57F17), electric volt white-cyan spark highlights (#FFF9C4)` |
| ❄️ **น้ำแข็ง** | `ice` | `frost crystal cyan (#00ACC1), glacier blue (#4FC3F7), diamond white frost highlights (#E0F7FA) with ice shards` |
| 🪨 **ดิน** | `earth` | `deep stone umber (#6D4C41), ochre bronze (#A1887F), glowing mineral amber runes (#FFD54F) with granite-gray accents` |
| 🌿 **พืช** | `plant` | `rich forest green (#388E3C), vivid jade leaf green (#66BB6A), sunburst pollen lime-gold highlights (#DCE775) with botanical vines` |
| ☠️ **พิษ** | `poison` | `venomous amethyst purple (#8E24AA), dark indigo (#4A148C), radioactive acid neon-green highlights (#76FF03)` |
| ✨ **แสง** | `light` | `celestial pearl white (#FFFDE7), radiant solar gold (#FBC02D), halo azure blue accents (#81D4FA) with holy starlight` |
| 🌑 **ความมืด** | `dark` | `obsidian void black (#212121), abyssal dark violet (#512DA8), crimson eclipse red highlights (#FF1744) with dark shadow wisps` |
| 🔮 **พลังจิต** | `psychic` | `mystic magenta pink (#D81B60), cosmic violet (#8E24AA), glowing psionic cyan/magenta highlights (#18FFFF)` |

---

## 📏 ตารางค่าตัวแปรสัดส่วนและขนาด `[SIZE_TIER]` & `[SIZE_OCCUPANCY_DESC]`

| ขนาดสัตว์ | `[SIZE_TIER]` | `[SIZE_OCCUPANCY_DESC]` (คำอธิบายสเกล) | ตัวอย่างสัตว์ |
| :--- | :--- | :--- | :--- |
| **สัตว์เล็ก (Small)** | `Small Beast Tier` | `occupies roughly 55-65% of canvas height/width, leaving ample negative space, noticeably compact, nimble and agile compared to larger beasts` | ไก่, หนู, กบ, นกเล็ก, กระรอก |
| **สัตว์ขนาดกลาง (Medium)** | `Medium Beast Tier` | `occupies roughly 68-75% of canvas, sleek, agile, well-proportioned body frame` | แมว, เสือดาวโอซีล็อต, สุนัข, จิ้งจอก, ลิง |
| **สัตว์ขนาดใหญ่ (Large)** | `Large Sturdy Beast Tier` | `occupies roughly 80-86% of canvas, heavy, muscular, bulky build, significantly larger and heavier than cats/birds` | สมเสร็จ, ควาย, เสือโคร่ง, กวาง, หมี, อุรังอุตัง |
| **สัตว์ยักษ์ (Giant/Titan)** | `Giant Titan Beast Tier` | `occupies roughly 90-95% of canvas, massive, imposing frame dwarfing regular creatures` | ช้าง, แมมมอธ, ไฮดรา, เบฮีมอธ, วาฬ |

---

## 🌟 ตัวอย่างตัวจริงที่ใช้ได้ทันที (Ready-to-use Example: สมเสร็จ Malayan Tapir ธาตุพืช)

### 🧍 ท่าที่ 1 (Idle):
```text
2D pixel art game sprite of a Malayan Tapir (plant-element battle pet), IDLE BATTLE STANCE, facing RIGHT. 16-bit / 32-bit retro JRPG monster tamer pixel art style, crisp dark pixel outlines, clean vibrant pixel shading, no 3D render, no blur. ELEMENT-THEMED BASE COLOR PALETTE: deep mossy forest green front and hind legs (#1B3B22), pale mint-ivory blanket saddle across mid-torso (#E8F5E9), with glowing leaf vine markings and golden pollen dust. CREATURE SIZE & SCALE: Large Sturdy Beast Tier (occupies roughly 80-85% of canvas, heavy barrel-chested herbivore tank build, short sturdy legs, rounded white-tipped ears and flexible proboscis snout, relative proportion: balanced RPG creature scale). Full body visible, standing alert and proud in a combat-ready posture with subtle elemental aura particles around it. Isolated on a pure solid white background (#FFFFFF), no ground shadow, no floor, no text, no watermark, centered full body. --ar 1:1
```

### ⚔️ ท่าที่ 2 (Attack):
```text
2D pixel art game sprite of the SAME Malayan Tapir (plant-element battle pet), DYNAMIC ATTACK POSE, lunging forward facing RIGHT. 16-bit / 32-bit retro JRPG monster tamer pixel art style, crisp dark pixel outlines, clean vibrant pixel shading. ELEMENT-THEMED BASE COLOR PALETTE: deep mossy forest green front and hind legs (#1B3B22), pale mint-ivory blanket saddle across mid-torso (#E8F5E9), with glowing leaf vine markings and golden pollen dust. CREATURE SIZE & SCALE: Large Sturdy Beast Tier (occupies roughly 80-85% of canvas, preserving natural body scale). Lunging forward aggressively, flexible snout raised spraying a burst of glowing emerald dream-spore leaves and golden sleep powder, surrounded by bursting plant energy effects and action motion slashes. Isolated on a pure solid white background (#FFFFFF), no ground shadow, no floor, no text, no watermark, centered full body. --ar 1:1
```

### 💥 ท่าที่ 3 (Hit):
```text
2D pixel art game sprite of the SAME Malayan Tapir (plant-element battle pet), TAKING DAMAGE / HIT RECOIL POSE, facing RIGHT but recoiling backward from an impact. 16-bit / 32-bit retro JRPG monster tamer pixel art style, crisp dark pixel outlines, clean vibrant pixel shading. ELEMENT-THEMED BASE COLOR PALETTE: deep mossy forest green front and hind legs (#1B3B22), pale mint-ivory blanket saddle across mid-torso (#E8F5E9), with glowing leaf vine markings and golden pollen dust. CREATURE SIZE & SCALE: Large Sturdy Beast Tier (occupies roughly 80-85% of canvas, preserving natural body scale). Flinching expression with wincing eyes, heavy sturdy legs bracing against the shock, small glowing leaf sparks and golden pollen scattering from impact. Isolated on a pure solid white background (#FFFFFF), no ground shadow, no floor, no text, no watermark, centered full body. --ar 1:1
```

---

## 📥 ขั้นตอนนำภาพจาก AI ข้างนอกเข้ามาใส่ในเกม (ง่ายๆ 1 คำสั่ง)

เมื่อได้ภาพทั้ง 3 ท่าทาง (`.png` หรือ `.jpg` ที่มีพื้นหลังสีขาวล้วน) มาแล้ว:

1. บันทึกไฟล์ไว้ที่โฟลเดอร์ใดก็ได้ เช่น:
   * `C:\temp\tapir_idle.jpg`
   * `C:\temp\tapir_attack.jpg`
   * `C:\temp\tapir_hit.jpg`
2. เปิด PowerShell ในโฟลเดอร์โปรเจกต์ แล้วรันคำสั่ง:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\Animalia\scripts\process_pet_sprites.ps1 `
     -HeroId "tapir" `
     -IdleRawPath "C:\temp\tapir_idle.jpg" `
     -AttackRawPath "C:\temp\tapir_attack.jpg" `
     -HitRawPath "C:\temp\tapir_hit.jpg"
   ```
   *สคริปต์จะทำการตัดพื้นหลังสีขาวออกให้เป็นภาพโปร่งใส (`Transparent PNG 512x512`) ด้วยวิธี `NearestNeighbor` คมชัดระดับพิกเซล และนำไปบันทึกที่ `Animalia/public/assets/sprites/tapir/` ให้ทันทีโดยไม่ต้องใช้โปรแกรมแต่งรูปเลยครับ!*

   A 2D pixel art game sprite of a German Shepherd (a grass-element battle pet) in an idle battle stance, facing to the right. Designed in the style of classic JRPGs (16-bit/32-bit era), it features sharp, dark pixel outlines and clean, vibrant colors. There is no 3D rendering or blur effects. The color palette is inspired by the grass element. The proportions are balanced, typical of creatures found in RPGs, showing the full body in an alert and elegant pose, with a faint elemental aura surrounding it. Set against a plain white background with no drop shadows, text, or watermarks; centered in the frame. --ar 1:1

