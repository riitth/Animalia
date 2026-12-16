# Checklist งานปรับปรุง ขัดเกลา และเตรียมความพร้อมก่อนเปิดใช้งานจริง (Polish & Launch Checklist)

> อัปเดตล่าสุด: 2026-12-16 · อ้างอิงสถานะโค้ดปัจจุบันหลัง Commit `26ac7c8`
>
> ระบบหลักของเกม (1v1/2v2/3v3/4v4 ATB, ATB Pushback, DoT Cap 12%, ต้านทานสถานะธาตุ +50%, Smart AI 3 เฟส, โหมดเลือกเป้าเอง 15 วิ, Rebirth, Workshop, Town Hub, Endgame Modes, Cloud Save) **พร้อมใช้งานแล้ว** — รายการด้านล่างคืองานเก็บรายละเอียดเพื่อความสมบูรณ์สูงสุดครับ

---

## 🔥 Priority 1: งานสำคัญที่ควรทำก่อน (High Priority)

### 1.1 เก็บงาน Skill Board VFX ให้ครบ 108 / 108 สกิล
- [x] Tier S1 ทั้ง 12 ธาตุ (`12 / 12`) — อ้างอิง [skill_board_vfx_checklist.md](file:///d:/xampp/htdocs/lannaGamming/Animalia/doc/skill_board_vfx_checklist.md)
- [x] Tier M1 ทั้ง 12 ธาตุ (`12 / 12`)
- [x] Tier L ทั้ง 12 ธาตุ (`12 / 12`)
- [ ] Tier S2 ทั้ง 12 ธาตุ (`0 / 12`)
- [ ] Tier M2 ทั้ง 12 ธาตุ (`0 / 12`)
- [ ] Tier AOE ทั้ง 12 ธาตุ (`0 / 12`)
- [ ] สายไร้ธาตุ 6 สาย (Martial, Medical, Trick, Catalyst, Secret, Defense) (`0 / 36`)

### 1.2 ลดขนาด Bundle & เพิ่มความเร็วโหลดบนมือถือ (Code Splitting)
- [ ] แยก Admin Backoffice (8 พาเนล + VFX Tester + Audio Studio + Sprite Studio) ด้วย Dynamic `import(...)`
- [ ] แยกหน้าเสริมที่ไม่ใช้ทันทีตอนเข้าเกม (เช่น `codex_view`, `research_view`, `tower_view`, `boss_rush_view`) เป็น Lazy Chunks
- [ ] ตรวจสอบขนาด `dist/assets/main-*.js` หลังทำ Code Splitting (เป้าหมายลดจาก ~5.07 MB ลงอย่างมีนัยสำคัญ)

---

## ⚖️ Priority 2: จูนสมดุล ตรวจสอบ Asset และ Onboarding UX (Medium Priority)

### 2.1 Simulation ตรวจสอบสมดุลหลังอัปเดตใหญ่
- [ ] รัน Simulation 1,000+ แมตช์เทียบ Win-rate ของ 5 สายอาชีพ (`Tank / Striker / Assassin / Controller / Supporter`) หลังเพิ่ม ATB Pushback + DoT Cap 12% + ต้านทานธาตุ +50%
- [ ] ทดสอบสมดุลด่านเนื้อเรื่องช่วงท้าย (บทที่ 17–20) และโหมด PvP 3v3
- [ ] อัปเดตชุดทดสอบที่ยังอ้างอิงจำนวนเก่า (เช่น `src/sim/test_skill_vfx_phase2.ts` จาก 90 สกิล → 108 สกิล)

### 2.2 ตรวจสอบ Asset ภาพและเสียงครบทุกบท (บท 1–20)
- [ ] ตรวจสอบไฟล์ Background / Cutscene / Map ของบท 16–20 ให้ครบถ้วนไม่มีลิงก์ขาด
- [ ] ตรวจสอบสไปรต์ศัตรูใหม่และบอสทุกตัวในบท 15–20
- [ ] ตรวจสอบ BGM / SFX slots ใน Audio Studio ว่ามีไฟล์เสียงครบทุกบท

### 2.3 Onboarding & Tooltip ช่วยผู้เล่นใหม่เข้าใจระบบลึก
- [x] แสดง Tooltip / ป้ายสั้นๆ ในหน้าจัดทีมและหน้ารายละเอียดสัตว์เลี้ยงว่า **แต่ละธาตุต้านทานสถานะอะไร +50%** (`heroes_view.ts` + `campaign_view.ts`)
- [x] แสดงคำใบ้กฎระยะโจมตี 3×3 (เช่น `Tank ตีแถวหน้า`, `แถวหน้าห้ามล้วง`) แบบกระชับในหน้าจัดทีม (`campaign_view.ts`)
- [x] ตรวจสอบ Feature Guide & Tutorial Overlay ให้สอดคล้องกับโหมดเลือกเป้าเอง 15 วิ และแผนการรบ 4 โหมด (`feature_guide_modal.ts`)

---

## ✨ Priority 3: ฟีเจอร์เสริมความสนุกและความสะดวก (Nice-to-Have)

### 3.1 สรุปสถิติหลังจบการต่อสู้ (Battle MVP / Damage & Heal Meter)
- [x] เก็บสถิติรายตัวระหว่างไฟต์ (ดาเมจรวม, ฮีล/เกราะรวม, ดาเมจที่รับแทน, จำนวนครั้งที่ขัดจังหวะ ATB/CC) (`src/ui/battle_mvp_panel.ts`)
- [x] แสดงแถบสรุป MVP และกราฟแท่งแบบย่อในหน้าจอผลลัพธ์ทุกโหมด (Campaign, Tower, Dungeon, Boss Rush, PvP)

### 3.2 ระบบบันทึกทีมโปรด (Team Presets 3–5 ช่อง)
- [x] เพิ่มปุ่มบันทึก/โหลดชุดจัดทัพ (ฮีโร่ + ตำแหน่ง 3×3 + แผนการรบ) 5 ช่องต่อโหมด (`2v2` / `3v3` / `4v4`) สำหรับสลับใช้ระหว่าง Campaign 4v4, Tower 3v3, Dungeon, Boss Rush และ PvP (`save_manager.ts` + `campaign_view.ts`)

---

## ✅ Checklist ตรวจรับก่อน Deploy จริง (Pre-Release Verification)
- [ ] `npm run typecheck` (`tsc --noEmit`) ผ่าน 0 Errors
- [ ] `npm run build` (`tsc && vite build`) ผ่าน 0 Errors
- [ ] ชุดทดสอบหลัก (`test_battle_ui_state`, `test_4v4_phase1`, `test_atb_*`, `test_boss_rush`, `test_audio_system`) ผ่านครบ 100%
- [ ] ทดสอบหน้าจอ Desktop และ Mobile (แนวตั้ง/แนวนอน) รวมทั้งปุ่มโหมดเลือกเป้าเอง 15 วิ
