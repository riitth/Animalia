# บันทึกการอัปเดตระบบเกม: สกิลระดับ S2, VFX, หน้าเลือกคัมภีร์, กราฟิก/เฟรมเรท และกฎตำแหน่งบทบาท (2026-12-02 – 2026-12-03)

เอกสารนี้สรุปการปรับปรุงระบบทั้งหมดที่ดำเนินการ ตรวจสอบ และทดสอบผ่านแล้วในช่วงวันที่ 2–3 ธันวาคม 2026 พร้อมไฟล์ที่เกี่ยวข้องและอ้างอิง Commit

---

## 1. ระบบเสียงตีบวกและการจัดทัพด่วน 3v3
**Commits:** `b1e9861`, `84402c5`

### 1.1 ตัดเสียงตีทั่งเหล็กเมื่อแสดงหน้าสรุปผลตีบวก
- **`src/engine/audio_manager.ts` (`playSfxInternal`)**:
  - เรียก `this.stopSfx({ onlyIds: ['sfx_enhance_hammer'] })` อัตโนมัติก่อนเล่น `sfx_enhance_success` หรือ `sfx_enhance_fail`
  - ป้องกันการเล่นซ้อนของไฟล์ `sfx_enhance_hammer` แบบ Custom URL ด้วย `this.stopSfx({ onlyIds: [sfxId] })`
- **`src/ui/workshop_modal.ts`**:
  - หาก `sfx_enhance_hammer` เป็นไฟล์ขนาดใหญ่ (`sizeBytes > 45_000` เช่น `194,304` bytes) จะเล่นต่อเนื่อง 1 ครั้งแทนการเคาะซ้อน 3 รอบ (โหมด Synth ยังคงจังหวะ 3 ครั้งตามเดิม)
  - เมื่อครบ 2.2 วินาทีและแสดงผลลัพธ์ตีบวก (`lastEnhanceResult`) จะเรียก `audioManager.stopSfx({ onlyIds: ['sfx_enhance_hammer'] })` ก่อนเล่น `sfx_enhance_success` / `sfx_enhance_fail` รวมถึงตัดเสียงค้างเมื่อปิด Modal ใน `closeEnhanceFxModal` และ `closeWsActionModal`

### 1.2 รองรับการตรวจสอบแพ้ชนะธาตุ 3v3 ในหน้าจัดทัพด่วน (`จัดทัพด่วน`)
- **`src/ui/campaign_view.ts` (`buildQuickHeroSelectorData`, `openQuickHeroSelectorModal`)**:
  - รองรับศัตรูครบทุกตัวในด่าน (`1v1`, `2v2`, `3v3`) ทั้งบนแถบหัวข้อ `เผชิญหน้า:` และป้ายเปรียบเทียบธาตุใต้การ์ดสัตว์เลี้ยง
  - รองรับการโฟกัสสล็อต `slot0` / `main` (ศัตรู 1), `slot1` / `backup` (ศัตรู 2), `slot2` (ศัตรู 3) และ `any` (ประเมินภาพรวมทั้งทีมศัตรู)
- **`src/styles/cozy-phase3.css` & `src/style.css`**:
  - เพิ่มสไตล์ `.quick-enemy-tag.third` สำหรับแท็กศัตรูตัวที่ 3 ในโหมด 3v3
- **ชุดทดสอบ:** `src/sim/test_enhance_sfx_and_quick_selector_3v3.ts` + `src/sim/test_audio_system.ts` + `npm run build` (ผ่านทั้งหมด)

---

## 2. สกิลระดับ S ตัวที่ 2 (`_s2`) ครบทั้ง 18 สาย (12 ธาตุ + 6 ไร้ธาตุ)
**Commits:** `6ec90fa`, `5b52aaa`

### 2.1 แนวคิดและการคุมสมดุล (`S1 สายบุกหลัก` vs `S2 สายแทคติก`)
- `S1` ยังคงบทบาทท่าโจมตีเดี่ยวคุ้มค่าในกลุ่ม 20 SP (`×1.50–1.60`)
- `S2` ลดตัวคูณดาเมจลง (`×0.70–1.25`) เพื่อแลกกับคอมโบ/บัฟ/ดีบัฟ/คุม SP/เจาะเกราะ โดย **ไม่มี Hard CC** และไม่ทับ `exclusiveShield`

### 2.2 รายชื่อสกิล S2 ที่เพิ่มลง `src/data/skills.json` (รวมเป็น 108 สกิล)
#### สายธาตุทั้ง 12 ธาตุ:
1. `fire_s2` — **ประกายโหมเพลิง** (`×1.15`, เผาไหม้ 55%, ถ้าศัตรูติดเผาไหม้อยู่แล้วบัฟ ATK +12% ผ่าน `ifTargetHasStatus: 'burn'`)
2. `water_s2` — **หยาดวารีรินไหล** (`×0.95`, ฟื้น HP 8% + ฟื้น SP +10)
3. `wind_s2` — **พริ้วไหวสายลม** (`×1.15`, บัฟ SPD +12% & FLEE +10)
4. `earth_s2` — **เกราะศิลาแกร่ง** (`×1.00`, โล่ 10% Max HP + DEF +15%)
5. `lightning_s2` — **ประจุเร่งกระแส** (`×1.15`, บัฟ SPD +10% & Armor Break +12%)
6. `ice_s2` — **หมอกเยือกแข็ง** (`×1.15`, โอกาส 65% ติดสโลว์ 2 เทิร์น)
7. `plant_s2` — **หน่อพฤกษาฟื้นใจ** (`×0.95`, Regen 4%/เทิร์น + DEF +10%)
8. `poison_s2` — **ละอองพิษกัดเกราะ** (`×1.10`, โอกาส 55% ลด DEF 15% + โอกาส 40% ติดพิษ)
9. `dark_s2` — **เงาดูดกลืนพลัง** (`×1.20`, ตัด SP −8 + โอกาส 25% ลด ATK 12%)
10. `light_s2` — **พรแสงบริสุทธิ์** (`×0.90`, โอกาส 60% ล้างดีบัฟ 1 อย่าง + บัฟ CRI +10%)
11. `psychic_s2` — **ม่านจิตต้านทาน** (`×1.05`, 22 SP, ลด HIT 12 + ฟื้น SP +8)
12. `metal_s2` — **ตอกหมุดทลายโล่** (`×1.20`, เจาะเกราะ AB +20% + โอกาส 55% ลด DEF 15%)

#### สายไร้ธาตุทั้ง 6 สาย:
13. `martial_s2` — **ก้าวย่างทลายการ์ด** (`×1.25`, ไม่คิด FLEE 50% + เจาะเกราะ AB +15%)
14. `medical_s2` — **ยาหอมปลุกพลัง** (`×0.70`, ฟื้น HP 6% + SP +12 + ล้างดีบัฟ 55%)
15. `trick_s2` — **บ่วงลวงสกัดจังหวะ** (`×1.10`, ลด SPD 15% + ลดเกจไม้ตาย −10)
16. `catalyst_s2` — **สมาธิรวมจิต** (`×0.85`, บัฟ CRI +12% & HIT +15 + ฟื้น SP +8)
17. `secret_s2` — **ก้าวลวงเงาพราย** (`×1.15`, บัฟ FLEE +15 + โอกาส 35% ล้างบัฟศัตรู 1 อย่าง)
18. `defense_s2` — **โล่กระแทกตั้งรับ** (`×1.15` ใช้ค่า DEF แทน ATK, บัฟ DEF +15% & Block +12%, ยั่วยุ 55%, ไม่ทับ `exclusiveShield`)

### 2.3 การรองรับระบบที่เกี่ยวข้อง
- **Combat Engine (`src/engine/combat.ts`, `src/engine/team_combat.ts`)**: เพิ่มการตรวจ `ifTargetHasStatus` ในลูปแปะเอฟเฟกต์สกิลทั้ง 1v1 และ 2v2/3v3
- **Skill Board UI (`src/ui/skill_board_view.ts`, `src/styles/cozy-phase3.css`, `src/styles/mobile-responsive.css`)**: ขยายกริดจาก 5 ช่องเป็น **6 ช่อง (`.has-six-skills`)** พร้อม `organizeBranchSkills()` แสดง `S1 / S2` คู่กันใน Tier 1 และนำเข้าไฟล์ไอคอน PNG ครบทั้ง 18 ไฟล์ใน `public/assets/icons/skills/*_s2.png`
- **เงื่อนไขปลดล็อก S2 (`src/engine/skill_board_manager.ts`, `src/engine/save_manager.ts`, `src/engine/campaign_manager.ts`, `src/engine/quest_manager.ts`)**:
  - `S2` ต้องใช้ **250 Gold + คัมภีร์สกิล 1 เล่ม + หินธาตุ/หินไร้ธาตุ 2 ก้อน** (`S2_SKILL_UNLOCK_COST`) และหักทรัพยากรแบบ Atomic
  - ปลดล็อก `S1` หรือ `S2` ตัวใดตัวหนึ่งสามารถปลดล็อกระดับ `M` ในสายเดียวกันต่อได้
  - เพิ่ม `_s2` เข้า `STAR_CHEST_BOOK_POOL` และ `BOOK_SKILL_ID_POOL`
- **ชุดทดสอบ:** `src/sim/test_elemental_s2_skills.ts` (ผ่านทั้ง 18 สาย, กฎปลดล็อก, และสมดุล Mirror 100 รอบ)

---

## 3. Animation Effect (Canvas VFX) เฉพาะตัวครบ 108/108 สกิล
**Commit:** `6ec90fa`

- **`src/ui/arena_canvas.ts` & `src/ui/battle_view.ts`**:
  - เพิ่ม 18 `SpecialImpactStyle` ใหม่ไม่ซ้ำกับของเดิมใน `arena_canvas.ts` และลงทะเบียนครบใน `SKILL_VFX_PROFILES` (`battle_view.ts`):
    - **12 ธาตุ:** `ember_spiral_ignite`, `aqua_ripple_siphon`, `gale_feather_dash`, `runic_stone_guard`, `volt_overdrive_ring`, `frost_mist_vortex`, `sprout_dew_bloom`, `acid_corrode_splash`, `shadow_mana_vortex`, `sacred_star_purify`, `mind_eye_ward`, `rivet_pierce_bolt`
    - **6 ไร้ธาตุ:** `guard_break_thrust`, `herbal_aroma_mist`, `snare_hourglass_bind`, `focus_reticle_pulse`, `phantom_step_dispel`, `kite_shield_taunt_slam`
- **ชุดทดสอบ:** `src/sim/test_s2_vfx_coverage.ts` (ยืนยัน 108/108 สกิลมีโปรไฟล์ VFX ครบ และ 18/18 สกิล S2 ไม่ซ้ำกัน)

---

## 4. ปรับปรุงหน้าต่างเลือกคัมภีร์สกิล, โหมดดันเจี้ยน และระบบตั้งค่ากราฟิก/เฟรมเรท
**Commit:** `e0ceaa5`

### 4.1 หน้าเลือกคัมภีร์สกิลแบ่งกลุ่มตามธาตุ + แสดงไอคอนจริง
- **`src/engine/shop_manager.ts` & `src/ui/shop_view.ts` & `src/styles/cozy-phase4.css`**:
  - `getSelectableOptions('skill_book')` รวมสกิลครบ 108 ท่า (รวม `S` และ `S2`) พร้อม metadata ธาตุ/สาย/ระดับ
  - แสดงแถบปุ่มกรองตามธาตุ (`ทั้งหมด`, 12 ธาตุ, `ไร้ธาตุ`), แบ่งกลุ่มชัดเจน 18 กลุ่ม, แสดงไอคอน PNG จริง (`getSkillIconUrl`), ป้ายระดับ และจำนวนคัมภีร์ที่มีในคลัง

### 4.2 ระบบตั้งค่าความคมชัด & เฟรมเรท (Graphics & Performance Settings)
- **`src/engine/graphics_manager.ts`**, **`src/ui/graphics_control_modal.ts`**, **`src/ui/arena_canvas.ts`**, **`src/ui/header.ts`**, **`src/main.ts`**, **`src/styles/cozy-phase4.css`**:
  - โหมดสำเร็จรูป (`ประหยัดพลังงาน` 0.75×/30 FPS, `สมดุล` 1.0×/45 FPS, `คมชัดสูง` 2.0×/60 FPS) และปรับแต่งเอง
  - คุมความคมชัด `ArenaCanvas` (`getEffectiveCanvasDpr`), จำกัด Target FPS (`30/45/60` โดยชดเชย `dt * 60` ไม่ให้เกมช้าลง), ปรับความหนาแน่นอนุภาค (`35% / 65% / 100%`), โหมด **Lite UI** (`html[data-gfx-lite-ui="true"]` ปิด `backdrop-filter: blur`), และตัววัด FPS มุมจอ
- **ชุดทดสอบ:** `src/sim/test_graphics_settings.ts` (ผ่านครบทุกข้อ)

### 4.3 รีเซ็ต Scrollbar หน้าดันเจี้ยน
- **`src/ui/dungeon_view.ts`**:
  - เมื่อกดเลือกดันเจี้ยนใน `.dungeon-card[data-dungeon-id]` หรือเรียก `setSelectedDungeon()` จะรีเซ็ต `detailScrollTop = 0` และเลื่อนส่วนรายละเอียดกลับขึ้นด้านบนสุดเสมอ โดยคงตำแหน่งเลื่อนของแถบเมนูด้านซ้ายไว้ตามเดิม

---

## 5. ปรับสมดุลกฎระยะโจมตีตามแถว (`front / mid / back`) ของทุกบทบาท
**Commits:** `f6dddc6`, `cec9369`

- **`src/data/heroes.json`**:
  - เติม `backlineChance` ให้ Assassin สายเหล็ก 4 ตัวที่ยังไม่มีค่า (`shrike: 0.55`, `barracuda: 0.60`, `secretary_bird: 0.65`, `stymphalian_bird: 0.70`) — รวมเป็น Assassin ครบ **49/49 ตัว**
- **`src/engine/team_combat.ts` (`selectTargets`)**:
  - **`Tank` (ทุกแถว):** โจมตีเฉพาะแถวหน้าสุดที่มีชีวิต (`front → mid → back`) และเปิดใช้ `Tank Cover` เฉพาะเมื่อยืน `front` (`HP > 50%`, โอกาส `60%` รับดาเมจเดี่ยวแทนเพื่อน `40%`)
  - **`Striker` (ทุกแถว):** จำกัดระยะเฉพาะ **`front / mid`** (ทั้งล่าเป้าฝนสุราและล่าเป้าแพ้ธาตุ `35%`, ปิด `backlineChance = 0` เพื่อไม่ให้ล้วง `back`); หากยืน `front` ได้ Role Affinity (`ATK +4%, AB +4%`) และจับสัญญาณชีพปิดฉากแนวกลาง (`40%–70%`) + สุ่มตีกลาง `20%`
  - **`Assassin`:**
    - ยืน `front`: ปิดการล้วงกลาง/หลัง (`backlineChance = 0`, ฝนสุรา/ล่าธาตุจำกัดเฉพาะแถวหน้าสุดที่มีชีวิต)
    - ยืน `mid`: ตำแหน่งหลักเต็มรูปแบบ (`CRI +4%, SPD +3`, จับสัญญาณชีพ `70%/45%`, ล่า Supporter `25%`, ล่าธาตุทุกแถว `35%`, `backlineChance`)
    - ยืน `back`: ปลอดภัยสูงสุด + ล่าธาตุทุกแถว & `backlineChance` (แต่ไม่ได้โบนัส Affinity และไม่มี AI ปิดฉาก/ล่า Supporter)
  - **`Controller`:**
    - ยืน `front`: ปิดการล้วงกลาง/หลัง (`Disruptor AI`, ฝนสุรา, ล่าธาตุ, `backlineChance` จำกัดเฉพาะแถวหน้าสุดที่มีชีวิต)
    - ยืน `mid / back`: ทำงานเต็มรูปแบบ (`HIT +6, สถานะ +5%`, `Disruptor AI 100%`, ล่าธาตุ & `backlineChance`)
  - **`Supporter`:**
    - ยืน `front`: ปิดการล้วงกลาง/หลัง (ฝนสุราและ `backlineChance` จำกัดเฉพาะแถวหน้าสุดที่มีชีวิต)
    - ยืน `back`: ได้โบนัสเต็ม (`ฮีล/เกราะ +8%, Max SP +5`) และยิงไกลตาม `backlineChance` ได้ปกติ
- **ชุดทดสอบ:** `src/sim/test_role_positioning_targeting.ts` + `npx tsc --noEmit` (ผ่านครบทุกข้อ, 0 errors)
