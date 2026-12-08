# รายงานความคืบหน้าการพัฒนาโปรเจกต์ Animalia (Wild Heroes: Balance of Beasts)

- **วันที่ตรวจสอบและบันทึก:** 2026-12-08
- **เวอร์ชันแพ็กเกจ:** `animalia-wild-heroes@0.1.0`
- **Commit ล่าสุด (`main`):** `2622a80` — `update pic pet` *(ต่อจาก `98ad1ce`: บท 14–16 & 4v4 Grand Squad)*
- **สถานะ Git Working Tree:** Clean (ไม่มีไฟล์แก้ไขค้าง)
- **สถานะคุณภาพโค้ด:** `npm run typecheck` (`tsc --noEmit`) **ผ่าน 0 Errors** · `test_4v4_phase1.ts` **ผ่าน 17/17**

---

## 1. ภาพรวมขนาดและองค์ประกอบของโปรเจกต์ปัจจุบัน

| หมวดหมู่ | จำนวนปัจจุบัน | รายละเอียดเพิ่มเติม |
| :--- | :---: | :--- |
| **ฮีโร่สัตว์เลี้ยง (`heroes.json`)** | **241 ตัว** | แบ่งระดับ `B: 61`, `A: 60`, `S: 60`, `SS: 60` (มีสไปรต์ครบ **241/241 ตัว — 100%**) |
| **ศัตรู & บอส (`enemies.json`)** | **97 ตัว** | มีสไปรต์แล้ว **94/97 ตัว** (ขาดศัตรูบทที่ 15 เพียง 3 ตัว) |
| **สกิลต่อสู้ (`skills.json`)** | **108 สกิล** | ครอบคลุมทุกธาตุและสายอาชีพ พร้อมระบบ Skill Board 4 ช่อง |
| **โหมดเนื้อเรื่อง (`stages.json`)** | **16 บท / 160 ด่าน** | เลเวลแนะนำ `Lv.1 – Lv.130` (ไล่ระดับ `1v1 → 2v2 → 3v3 → 4v4 Grand Squad`) |
| **โครงสร้างโค้ดหลัก (`src/`)** | **91 โมดูล** | `src/engine/` 36 ไฟล์ · `src/ui/` 55 ไฟล์ · `src/data/` 7 ไฟล์ · `src/styles/` 7 ไฟล์ |
| **ชุดทดสอบและจำลอง (`src/sim/`)** | **85 ไฟล์** | ครอบคลุม Combat, ATB, 3v3/4v4, Boss Rush, Tower, Equipment, Cloud Save, VFX, Mobile |
| **แอสเซตสไปรต์ (`pet_sprites_manifest.json`)** | **335 ชุด** | ครอบคลุมฮีโร่ทุกตัว + ศัตรูบท 1–14, บท 16 ครบแล้ว และบท 15 อีก 1/4 |
| **เอกสารออกแบบและประวัติ (`doc/`)** | **32 ไฟล์** | รวมรายงานฉบับนี้ (`doc/28_project_progress_report.md`) และ Backup Log ถึง `#181+` |

---

## 2. สรุปความคืบหน้าการอัปเดตสำคัญล่าสุด (2026-12-03 – 2026-12-08)

### 2.1 โหมดเนื้อเรื่องบทที่ 11–16 & ระบบทีม 4v4 Grand Squad (`d4c560d`, `98ad1ce`)
- เพิ่มด่านเนื้อเรื่องใหม่ครบ **6 บท (60 ด่าน)** ได้แก่ **บทที่ 11–13** (`Lv.71–100`) และ **บทที่ 14–16** (`Lv.101–130`) รวมทั้งหมด **16 บท 160 ด่าน**
- อัปเกรดระบบจัดทัพตั้งแต่ด่าน **12-6 เป็นต้นไป** เป็น **4v4 Grand Squad** พร้อมกฎสมดุล **จำกัดไม่เกิน 2 ตัวต่อสายอาชีพ (`MAX_SAME_ROLE_PER_TEAM = 2`)** ทั้งในทีม 3v3 และ 4v4
- ขยายระบบ **Tribe Resonance** รองรับทีม 4 ตัวเต็มรูปแบบ (Same-Tribe ×4, Dual-Pair 2+2, และ Quad-Tribe 4 เผ่าพันธุ์)
- เพิ่มศัตรูใหม่ประจำบท 11–16, Side Quests ประจำบท, Cutscene เนื้อเรื่อง, ข้อมูล Guide (`guide.html` / `src/guide/guide.ts`) และชุดทดสอบ `src/sim/test_4v4_phase1.ts` (ผ่าน 17/17)
- เพิ่มภาพฉากหลัง (Background), คัตซีน (Intro/Ending) และแผนที่ (Map) สำหรับ **บทที่ 11–15** ครบแล้ว (คงเหลือภาพของ **บทที่ 16**)

### 2.2 ระบบต่อสู้ ATB เกจแบบเรียลไทม์ (`9cf8f1b`, `5bacf1c`, `cb41f49`, `5eb9305`, `cee1c37`)
- เปลี่ยนระบบเทิร์นหลักสู่ **Discrete Turn-Based ATB (0–1000)** พร้อม **Virtual Round Clock คงที่ (`2.60 วินาที/รอบ`)** เพื่อไม่ให้กระทบจังหวะ Boss Rush 10 รอบ, Campaign Enrage และ PvP Fever
- ปรับสูตรอัตราเร็วแบบ **Diminishing Returns**: `ATB_MAX × SPD / (SPD + SPD_CAP)`
  - เพดานฐาน **`SPD_CAP = 300`** → เติมเกจ `0% → 100%` ใน **2.00 วินาทีเป๊ะ** ที่ความเร็ว 1x
  - เพดานรวมบัพความเร็วชั่วคราว **`SPD_BUFFED_CAP = 390`** → เร่งได้ถึง **~1.77 วินาที** เพื่อให้ตัวที่แตะฐาน 300 ยังได้ประโยชน์จากบัพ SPD+
  - อัตราเร็วของแต่ละตัวเป็นอิสระจากตัวละครอื่นในสนาม
- ขับเคลื่อนหลอดเกจ ATB ด้วย **`requestAnimationFrame` 60fps** แบบเรียลไทม์, หยุดเกจค้างตลอดจังหวะออกท่าโจมตี/ท่าไม้ตาย, แก้ปัญหาเกจศัตรูกระโดดหลังปล่อยท่าไม้ตาย และแก้การไหลย้อนกลับของหลอดเกจเมื่อรีเซ็ต
- แยก DOM และหลอดเกจด้วย **`data-slot` / `actorSlot`** รองรับโหมด 2v2 / 3v3 / 4v4 แม้มีมอนสเตอร์ซ้ำชนิดกัน และปรับสถานะ CC (`stun`, `freeze`, `sleep`, `stone_curse`, `confusion`, `paralysis`) ให้นับลดตามรอบตัวละครนั้นๆ
- เพิ่มชุดทดสอบเฉพาะทาง: `test_atb_no_enemy_jump.ts` และ `test_atb_spd_buff_debuff.ts`

### 2.3 ยกระดับแอนิเมชันท่าไม้ตายสัตว์เลี้ยงระดับ SS & Admin VFX Tester (`951edd4`, `aa70026`, `0956e58`, `45ebd68`, `578fbf7`)
- อัปเกรดเอฟเฟกต์ท่าไม้ตาย SS (`signature_vfx_ss.ts` + `arena_canvas.ts`) พร้อมปรับสมดุลสกิล/ดาเมจแล้ว **15 / 60 ตัว (25%)**:
  - **Striker (10/12):** เบฮีมอธ, เลเวียธาน, พญาครุฑ, ธันเดอร์เบิร์ด, เฟนริร์, ไฮดราพฤกษา, บาซิลิสก์, เซอร์เบอรัส, พญากริฟฟอนสุริยัน, ฟีนิกซ์
  - **Tank (3/12):** เสวียนอู่, คัลโคเทารอย, เยติ
  - **Assassin (2/12):** คามาอิตาจิ, แมนติคอร์
  - **Controller (0/12)** และ **Supporter (0/12)**: รอดำเนินการตาม Checklist ใน `doc/ss_signature_vfx_checklist.md`
- ขยายระยะเวลาแสดงผลแอนิเมชันท่าไม้ตาย SS ให้ยิ่งใหญ่สมระดับ (~3 วินาทีที่ความเร็ว 1x)
- เพิ่มหน้า **Admin VFX Tester Panel** (`src/ui/admin_vfx_tester_panel.ts`) ใน Backoffice เพื่อทดลองดูและตรวจสอบเอฟเฟกต์สกิล/ไม้ตายได้ทันที

### 2.4 ระบบ Workshop เครื่องประดับ: ตีบวก, โอนถ่าย และย่อยสลาย (`ae4b9fd`, `951edd4`, `578fbf7`)
- เพิ่มระบบ **โอนถ่ายระดับการตีบวก (Enhance Transfer)** พร้อมชุดทดสอบ `test_enhance_transfer_all.ts`
- เพิ่ม **หน้าต่างแจ้งเตือนยืนยันการย่อยสลาย (Salvage Confirmation)** ใน `workshop_modal.ts` เพื่อป้องกันผู้เล่นย่อยไอเท็มสำคัญผิดพลาด
- ปรับ UI ระบบตีบวกอัตโนมัติ (Auto-Enhance) ให้ใช้งานสะดวกขึ้น

### 2.5 ระบบความก้าวหน้าระยะยาว: จุติ (Rebirth), Idle และเมืองหลัก (`9d7f316`, `7569b18`, `c7c1e6b`, `5eb9305`)
- เพิ่ม **ระบบจุติ (Rebirth) 5 ขั้น** ในห้องวิจัย ปรับเพดานจุติ `+10 เลเวล/รอบ` พร้อมชุดทดสอบ `test_rebirth_level_caps.ts`
- เพิ่ม **ระบบฟาร์ม Idle** ในเมืองหลัก พร้อมแปลงไอคอนทรัพยากร Idle ทั้งหมดเป็น PNG โปร่งใส 256×256 และเชื่อมแสดงผลครบทุกหน้า (Town Hub, Shop, Storage, Idle Modal)
- อัปเดตคู่มือผู้เล่น (`guide.html` และ `feature_guide_modal.ts`) ให้ตรงกับระบบ ATB, Rebirth และ 4v4 ล่าสุด

### 2.6 ระบบบัญชีผู้ใช้, Cloud Save และความปลอดภัย (`f07b057`, `c1d0b2b`, `cee1c37`, `5e9bab0`)
- เพิ่มระบบ **ลืมรหัสผ่านด้วยรหัสกู้คืน (Recovery Code)**, เปลี่ยนรหัสผ่านในโปรไฟล์, และรีเซ็ตรหัสผ่านผู้เล่นจาก Admin Backoffice (`supabase/password_recovery_and_admin_reset.sql`)
- ปรับปรุง **Cloud Save ข้ามอุปกรณ์** (`test_cloud_save_cross_device.ts`)
- เพิ่ม **Duplicate Login Guard** ป้องกันการล็อกอินซ้อนพร้อมกันหลายอุปกรณ์ (`test_duplicate_login_guard.ts`) และแก้บั๊ก production `/api/sprite-status` 404

---

## 3. ตารางสถานะความสมบูรณ์รายระบบ (System Readiness Matrix)

| ระบบหลัก | สถานะ | ความคืบหน้า | หมายเหตุ |
| :--- | :---: | :---: | :--- |
| Core Combat Engine (1v1 / 2v2 / 3v3 / 4v4) | ✅ พร้อมใช้งาน | **100%** | รองรับ ATB 60fps, SPD Cap 300/390, Role Limit ≤2, Tribe 4 ตัว |
| Story Campaign (บท 1–16 / 160 ด่าน) | 🟡 เกือบสมบูรณ์ | **92%** | ระบบด่าน/เนื้อเรื่อง/เควสครบ 16 บท, ขาดภาพประกอบบท 16 และสไปรต์ศัตรู 12 ตัว |
| Hero Roster & Sprites (241 ตัว) | ✅ พร้อมใช้งาน | **100%** | สัตว์เลี้ยงครบ 4 ระดับ (B/A/S/SS) และมีสไปรต์ครบทุกตัว |
| SS Signature VFX Upgrade (60 ตัว) | 🔵 กำลังดำเนินการ | **25%** | ปรับปรุงแล้ว 15/60 ตัว (เหลือ 45 ตัว ตาม `doc/ss_signature_vfx_checklist.md`) |
| Equipment, Crafting, Transfer & Salvage | ✅ พร้อมใช้งาน | **100%** | ครบทั้งตีบวกออโต้, สลักมนตรา, โอนถ่ายระดับ และเตือนก่อนย่อย |
| Progression (Rebirth 5 ขั้น, Research, Idle) | ✅ พร้อมใช้งาน | **100%** | เพดานเลเวลจุติ +10/รอบ, Idle ฟาร์มทรัพยากร และ Town Hub ครบ |
| Endgame Modes (Tower, Boss Rush, Dungeon, PvP) | ✅ พร้อมใช้งาน | **100%** | เชื่อมต่อระบบ ATB และ Virtual Round Clock เรียบร้อย |
| Auth, Cloud Save, Security & Admin Backoffice | ✅ พร้อมใช้งาน | **100%** | รองรับ Recovery Code, Cross-Device Cloud Save, Duplicate Login Guard, VFX Tester |

---

## 4. รายการงานคงค้างและแผนลำดับถัดไป (Remaining Work & Next Steps)

1. **เพิ่มแอสเซตภาพของบทที่ 16 (Priority: สูง)**
   - ปัจจุบัน `public/assets/backgrounds/`, `cutscenes/`, และ `maps/` มีไฟล์ครบถึงบทที่ 15 แล้ว แต่ยังไม่มีไฟล์สำหรับ **บทที่ 16** (`chapter16` background, intro/ending cutscene, และ map)
2. **สร้างและลงทะเบียนสไปรต์ศัตรูใหม่บทที่ 15 ที่เหลืออีก 3 ตัว (Priority: สูง)**
   - บท 14 (✅ ครบ 4/4 ใน `2622a80`): `void_foundry_automaton`, `void_arc_welder_drone`, `void_gear_ripper`, `void_alchem_chemist`
   - บท 15 (เหลือ 3/4): ขาด `void_turbine_wyvern`, `void_volt_hound`, `void_dynamo_conduit` *(เพิ่ม `void_tesla_golem` แล้ว)*
   - บท 16 (✅ ครบ 4/4 ใน `2622a80`): `void_bio_chimera_tank`, `void_plague_surgeon`, `void_gene_splicer`, `void_mutant_swarm`
3. **ดำเนินการอัปเกรด SS Signature VFX ที่เหลือ 45 ตัว (Priority: กลาง)**
   - เก็บงาน Striker ที่เหลือ 2 ตัว (`nine_tailed_fox`, `fafnir`) → Tank 9 ตัว → Assassin 10 ตัว → Controller 12 ตัว → Supporter 12 ตัว โดยใช้ `Admin VFX Tester Panel` ตรวจสอบและอัปเดต `doc/ss_signature_vfx_checklist.md`
4. **บำรุงรักษาชุดทดสอบและเอกสารดัชนี (✅ ดำเนินการแล้ว — 2026-12-08)**
   - ปรับปรุง `src/sim/test_battle_ui_state.ts` ครบทุกหมวด (หมวด 9 ATB lapping, หมวด 20 `is-perspective-stage` + `depth-upper/middle/lower`, หมวด 32 mock DOM `setAttribute`, หมวด 34 ฮีโร่ 241 ตัว, หมวด 35 `aria-label` บน `.ko-skull-stamp`, หมวด 38 `lightning_storm_strikes`, หมวด 39 `rarity: 'S'`) — รัน `npm run test:battle-ui` **ผ่านครบ 44/44 หมวด (100%)**
   - แก้ไขบั๊กข้อมูลขนาดสัตว์เลี้ยง `"size": "XL"` → `"L"` บนสัตว์มายาธาตุโลหะระดับ SS 3 ตัว (`fafnir`, `gullinbursti`, `iron_sphinx`) ใน `src/data/heroes.json` พร้อมเพิ่ม fallback รองรับ `XL` → `L` ใน `src/engine/pet_size.ts`
   - อัปเดตสารบัญ `doc/00_README_INDEX.md` ให้ครอบคลุมเอกสารครบทุกไฟล์ (`25–28`, `ss_signature_vfx_checklist.md`, `skill_icons_remaining_prompts.md`, `Design premium monster character cards.md`, `PolicyGuide.md`)

---

## 5. บันทึกผลการตรวจสอบทางเทคนิค ณ วันที่ 2026-12-08

- `npm run test:battle-ui`: **ผ่านครบ 44 / 44 หมวด (100%)**
- `npm run typecheck` (`tsc --noEmit`): **ผ่าน (Exit Code 0, 0 Errors)**
- `src/sim/test_4v4_phase1.ts`: **ผ่าน 17 / 17** (ยืนยัน Role Limit ≤2, `setActiveTeam4v4`, Tribe Resonance 4 ตัว, และการจำลองรบ 4v4 ครบ 8 นักสู้)
