# 22 แผนการออกแบบและสถาปัตยกรรมระบบเสียง (Sound & Audio Engine Architecture & SFX Design)

เอกสารฉบับนี้จัดทำขึ้นตามข้อเสนอแนะและข้อกำหนดจาก Game Director ในการยกระดับความสมจริงและอรรถรสในการเล่นเกมด้วย **ระบบเสียงประกอบ (Sound Effects & Audio System)** เพื่อผสานการทำงานร่วมกับระบบฉากต่อสู้ **HTML5 Canvas 2D + GPU Composite Particle Engine** และ **5-Phase Combat Choreography** ได้อย่างสมบูรณ์แบบ

---

## 1. บทสรุปสำหรับผู้บริหาร (Executive Summary)

- **ความเป็นไปได้ทางเทคนิค:** สามารถดำเนินการได้ **100%** บนเว็บเบราว์เซอร์สมัยใหม่
- **เทคโนโลยีหลักที่เลือกใช้:** **Web Audio API (W3C Standard)** ด้วยระบบ **Procedural SFX Synthesizer** (การสังเคราะห์คลื่นเสียงผ่านโค้ด TypeScript)
- **จุดเด่นสำคัญ:**
  1. **Zero External Asset Bloat (0 KB File Size):** สังเคราะห์เสียงเอฟเฟกต์ทั้งหมดจากคลื่นเสียงทางคณิตศาสตร์ ไม่ต้องดาวน์โหลดไฟล์ `.mp3` หรือ `.wav` ภายนอก ทำให้เกมโหลดเร็ว ไม่เปลือง Bandwidth ไม่มีปัญหา 404 และไม่มีปัญหาลิขสิทธิ์เสียง
  2. **Ultra-Low Latency (< 5ms):** เสียงดังตรงกับแอนิเมชันปะทะ คลื่นช็อกเวฟ และรอยดาบบน Canvas ในเสี้ยววินาทีเดียวกัน (Frame-Accurate Synchronization)
  3. **Cozy Pixel Art Fantasy Aesthetic:** ควบคุมโทนเสียงให้อบอุ่น ละมุน ชัดเจน มีพลัง ไม่บาดหู เข้ากับธีมเกมสัตว์ป่าแฟนตาซี
  4. **Hybrid Extensibility:** โครงสร้างสถาปัตยกรรมรองรับการโหลดไฟล์เพลงจริง (BGM Asset Loader) เข้ามาเล่นควบคู่กับเสียงสังเคราะห์ได้ในอนาคต

---

## 2. การเปรียบเทียบและการเลือกสถาปัตยกรรมเสียง (Technology Evaluation)

| มิติการเปรียบเทียบ | แนวทาง A: Web Audio API Procedural Synthesizer ⭐ (เลือกใช้เป็นหลัก) | แนวทาง B: HTML5 Audio / ไฟล์สำเร็จรูป (.mp3, .wav) | แนวทาง C: Hybrid Architecture (โครงสร้างที่ออกแบบ) |
| :--- | :--- | :--- | :--- |
| **ขนาดไฟล์และ Bandwidth** | **0 KB** (ไม่ต้องโหลดไฟล์แม้แต่ไบต์เดียว) | ขนาดใหญ่ (5MB - 50MB ขึ้นกับจำนวนเสียง) | **0 KB สำหรับ SFX** + โหลดเฉพาะไฟล์ BGM เมื่อมี |
| **ความหน่วงของเสียง (Latency)** | **ต่ำมาก (< 5ms)** ทันทีที่คำนวณดาเมจเสร็จ | มีความหน่วงจากการอ่าน I/O และ Decode (20-100ms) | **ต่ำมากสำหรับทุกจังหวะต่อสู้** |
| **ความเข้ากันได้กับเบราว์เซอร์** | รองรับ Chrome, Safari, Edge, Firefox, iOS, Android 100% | รองรับมาตรฐานทั่วไป แต่อาจติดปัญหา Codec บนมือถือ | รองรับสูงสุด 100% |
| **การปรับแต่งเสียงตามสถานการณ์** | ปรับ Pitch, Filter, Resonance, Duration ได้แบบไดนามิก | เสียงคงที่ตามไฟล์ต้นฉบับ หากต้องการเปลี่ยนต้องมีหลายไฟล์ | ยืดหยุ่นสูงสุด ปรับแต่งได้ตามระดับคริติคอล |
| **Browser Autoplay Policy** | จัดการผ่าน `AudioContext.resume()` บน Gesture แรกได้ง่าย | มักถูกเบราว์เซอร์บล็อกหากไม่มีการโต้ตอบจากผู้เล่น | ปลดล็อกอัตโนมัติเมื่อผู้เล่นคลิกบนหน้าจอครั้งแรก |

> **ข้อสรุปสถาปัตยกรรม:** เลือกใช้ **แนวทาง C (Hybrid Architecture)** โดยมีแกนหลักเป็น **Procedural Synthesizer** สำหรับ SFX ทั้งหมด เพื่อให้ระบบทำงานได้ทันทีโดยไม่ต้องพึ่งพาไฟล์ภายนอก และเตรียม Audio Asset Loader สำรองไว้สำหรับเพลงประกอบ (BGM) ในอนาคต

---

## 3. สารบบการออกแบบเสียงประกอบ (Procedural Sound Design Catalog)

### 3.1 หมวดการต่อสู้และการปะทะทางกายภาพ (Combat & Impact SFX)
1. **`playSlash(isCrit?: boolean, speed?: number)` — เสียงคมดาบ/กรงเล็บแหวกอากาศ:**
   - **เทคนิคการสังเคราะห์:** White Noise Buffer ผ่าน `BiquadFilterNode` (Bandpass) ที่กวาดความถี่ลงจาก 3,200 Hz สู่ 400 Hz ภายในเวลา 90ms
   - **ความรู้สึก:** เสียงเฉือนแหวกอากาศที่คมกริบแต่โปร่ง สบายหู
2. **`playHit(mode?: 'normal' | 'crit' | 'guard')` — เสียงหมัด/การปะทะทึบหนักแน่น:**
   - **เทคนิคการสังเคราะห์:** Sine Wave Pitch Drop (จาก 180 Hz รูดลงสู่ 35 Hz) ผสม Exponential Gain Decay 120ms
   - **ความรู้สึก:** เสียงการชนปะทะหนักแน่น มีน้ำหนักของมวลกล้ามเนื้อ ไม่เป็นเสียงแบนๆ
3. **`playCritHit()` — เสียงคริติคอลระเบิดทรงพลัง:**
   - **เทคนิคการสังเคราะห์:** Dual Oscillators (Sub-bass Sine 65 Hz + Triangle Overdrive) ผสม Sparkle Noise Burst ความถี่ 4,500 Hz
   - **ความรู้สึก:** เสียงสะเทือนสะใจ สอดรับกับการสั่นไหวของเวทีและรอยฟันกากบาทสีทอง-แดง ❌
4. **`playShieldBlock()` — เสียงบล็อก/เกราะสะท้อนดังกังวาน:**
   - **เทคนิคการสังเคราะห์:** Triangle Wave ความถี่ 880 Hz ผสม High Q Bandpass Resonance (Metallic Clang) และ Gain Decay สั้น 80ms
   - **ความรู้สึก:** เสียงโลหะหรือหินกระทบกันดังกังวานใส สื่อถึงการสะท้อนดาเมจสำเร็จ
5. **`playMiss()` — เสียงหลบหลีกพริ้วไหว:**
   - **เทคนิคการสังเคราะห์:** Soft Filtered Pink Noise Sweep ขึ้น-ลงอย่างรวดเร็ว (Woosh ลมอ่อนๆ) 110ms

---

### 3.2 หมวดเวทมนตร์และสกิล 12 ธาตุ (Elemental Magic SFX)
การสังเคราะห์เสียงสกิลประจำธาตุโดยใช้คลื่นเสียงเฉพาะตัว:
- 🔥 **ไฟ (Fire):** เสียงระเบิดไฟปะทุ (Low frequency noise + woosh) และเสียงแกร๊กๆ ของเถ้าถ่าน
- 💧 **น้ำ (Water):** เสียงหยดน้ำและคลื่นน้ำวน (Sine Sweep จาก 400 Hz ขึ้นสู่ 900 Hz นุ่มนวล)
- 🍃 **ลม (Wind):** เสียงสายลมหมุนหวีดหวิว (Bandpass filtered air stream)
- ⚡ **สายฟ้า (Electric):** เสียงประจุไฟฟ้าสถิตแปร๊บๆ (Frequency Modulation สุ่ม 1,500 Hz - 3,500 Hz)
- 🧊 **น้ำแข็ง (Ice):** เสียงผลึกน้ำแข็งแตกและแช่แข็ง (High Chime Harmonic 1,800 Hz - 3,200 Hz)
- ⛰️ **ดิน (Earth):** เสียงศิลาถล่มและก้อนหินกระทบพื้น (Low Pitch Thump 90 Hz - 40 Hz)
- 🌿 **พืช (Plant):** เสียงแส้เถาวัลย์และสปอร์แตกตัว (Short whip + leaf rustle)
- ☠️ **พิษ (Poison):** เสียงฟองอากาศพิษผุดปุดๆ (Modulated Sine Droplets)
- 🔮 **ความมืด (Dark):** เสียงมวลพลังงานความถี่ต่ำลึกลับ (Deep Sub-bass Drone 55 Hz)
- ☀️ **แสง (Light):** เสียงระฆังศักดิ์สิทธิ์ดังก้อง (Harmonic Chimes ในบันไดเสียงเพนทาโทนิก)
- 🌀 **พลังจิต (Psychic):** เสียงคลื่นสมองมิติพิศวง (Sine Wave with Tremolo / Vibrato LFO 8 Hz)
- ⚪ **ไร้ธาตุ (Neutral):** เสียงกระแทกพลังงานบริสุทธิ์สมดุล

---

### 3.3 หมวดการฟื้นฟู เกราะ และบัฟ (Buff, Recovery & Shield SFX)
1. **`playHeal()` — เสียงฟื้นฟู HP:**
   - **เทคนิคการสังเคราะห์:** Arpeggio Chime ไล่บันไดเสียงขึ้นแบบนุ่มนวล (C5: 523Hz → E5: 659Hz → G5: 783Hz → C6: 1046Hz) ด้วย Sine Wave และ Gain Envelope นุ่มนวล 450ms
   - **ความรู้สึก:** อบอุ่น ผ่อนคลาย สดชื่น สอดรับกับละอองมรกตและกากบาท ✚
2. **`playShieldUp()` — เสียงกางม่านพลังงานเกราะ:**
   - **เทคนิคการสังเคราะห์:** Resonant Sine Sweep จาก 200 Hz ขึ้นสู่ 600 Hz พร้อม Harmonic Shimmer
   - **ความรู้สึก:** มั่นคง ปลอดภัย ดุจการกางม่านพลังป้องกัน
3. **`playBuff()` — เสียงได้รับบัฟเสริมพลัง:**
   - **เทคนิคการสังเคราะห์:** Major Chord Fanfare สั้นๆ สว่างสดใส (บันไดเสียงคู่ 3 และคู่ 5)
4. **`playCleanse()` — เสียงชำระล้างดีบัฟ:**
   - **เทคนิคการสังเคราะห์:** Celestial Chime ระยิบระยับปัดเป่าพลังงานชั่วร้าย

---

### 3.4 หมวดดีบัฟและสถานะผิดปกติ (Debuff & CC SFX)
1. **`playDebuff()` — เสียงได้รับดีบัฟหรือถูกตัดสเตตัส:**
   - **เทคนิคการสังเคราะห์:** Minor / Tritone Descending Sweep (จาก 480 Hz รูดลงสู่ 220 Hz)
   - **ความรู้สึก:** กดดัน หม่นหมอง สอดรับกับหมอกสีแดง-ดำที่ทิ้งตัวกดทับลงมา
2. **`playStun()` — เสียงติดสถานะมึนงง / สับสน:**
   - **เทคนิคการสังเคราะห์:** Dual Sine Tone (440 Hz + 446 Hz) เกิดคลื่นบีตวิ้งๆ (Beating Oscillation / Wobbly Vibrato) นาน 600ms
   - **ความรู้สึก:** เสียงวิ้งในหูเหมือนกำลังมึนงง สอดคล้องกับดาวทองที่หมุนวนเหนือหัว
3. **`playFreeze()` — เสียงถูกแช่แข็ง:**
   - **เทคนิคการสังเคราะห์:** Crystalline Snap + Frost Shimmer

---

### 3.5 หมวดอินเทอร์เฟซและการควบคุม (Interface & Battle Flow SFX)
1. **`playButtonClick()`:** เสียงเคาะไม้เบาๆ สไตล์ Cozy Fantasy (Woodblock Tap 320 Hz, 35ms)
2. **`playTurnBeacon()`:** เสียงระฆังเตือนเมื่อเริ่มเทิร์นของตัวละคร (Gentle Windchime Bell)
3. **`playVictory()`:** เมโลดี้ฉลองชัยชนะบันไดเสียงเมเจอร์สั้นๆ 1.2 วินาที
4. **`playDefeat()`:** คอร์ดเปียโนหม่นเบาๆ เมื่อพ่ายแพ้

---

## 4. ตารางความสอดคล้องระหว่าง ภาพ เสียง และแอนิเมชัน (Choreography Matrix)

| ลำดับจังหวะต่อสู้ | การเคลื่อนไหว DOM Box | เอฟเฟกต์ Canvas 2D | เอฟเฟกต์เสียง (Sound Engine) |
| :--- | :--- | :--- | :--- |
| **Phase 0: ต้นเทิร์น** | Golden Beacon คิวเทิร์น | วงแหวน Rune Ring ใต้เท้า | `playTurnBeacon()` |
| **Phase 1: ตั้งท่าชาร์จพลัง** | `lunge-right` หรือ `cast-stance-lift` | พายุละอองธาตุหมุนวน 12 ธาตุ | `playCharge(element)` / `playWhoosh()` |
| **Phase 2: จังหวะปะทะ** | `hit-flash` กระตุกถอยหลัง | รอยดาบผ่าฟัน + ประกายไฟระเบิด | `playSlash()` + `playHit()` / `playCritHit()` |
| **Phase 2B: กรณีบล็อก/เกราะ** | เกราะแตก / นิ่งสนิท | ช็อกเวฟสีฟ้าคราม | `playShieldBlock()` |
| **Phase 3: บัฟ & ฮีล** | `pulse-buff` เด้งขยาย | เสาแสงทอง / กากบาทมรกต ✚ | `playHeal()` / `playShieldUp()` / `playBuff()` |
| **Phase 4: ดีบัฟ & CC** | `pulse-debuff` สั่นไหว | ดาวมึนงง / หมอกมืดกดทับ | `playDebuff()` / `playStun()` / `playFreeze()` |
| **Phase 5: ผลัดเทิร์น / KO** | ตัวละครค่อยๆ ดิมแสง (`is-ko`) | ละอองสลายตัว | `playKo()` / ลูปบรรยากาศ Ambient |

---

## 5. การจัดการข้อจำกัดทางเทคนิคของเบราว์เซอร์ (Technical Safeguards)

1. **Browser Autoplay Policy Resolution:**
   - เบราว์เซอร์ยุคใหม่ (Chrome, Safari, Edge) จะระงับเสียงอัตโนมัติหากผู้ใช้ยังไม่ได้คลิกบนหน้าจอ (`AudioContext.state === 'suspended'`)
   - **แนวทางแก้ไข:** ผูก Event Listener บน `pointerdown` / `click` ครั้งแรกของหน้าจอเพื่อสั่ง `audioContext.resume()` อัตโนมัติอย่างไร้รอยต่อ โดยผู้เล่นไม่ต้องกดปุ่มยินยอมแยกต่างหาก
2. **Audio Bus Architecture (ควบคุมระดับเสียงอิสระ):**
   ```
   [Oscillators / Noise Nodes]
                │
         [SFX Gain Bus] ────────┐
                                │
         [BGM Gain Bus] ────────┼───> [Master Gain Bus] ───> [audioContext.destination]
                                │        (เปิด/ปิด Mute & Master Vol)
         [UI Gain Bus]  ────────┘
   ```
3. **Mute & Volume Persistence:**
   - จัดเก็บสถานะการเปิด/ปิดเสียง และระดับความดัง (Master Volume, SFX Volume) ลงใน `localStorage` เพื่อให้จดจำการตั้งค่าของผู้เล่นแม้จะรีเฟรชหน้าจอ
4. **Node.js Simulation Safety Guard:**
   - มีการตรวจสอบ `typeof window === 'undefined' || typeof AudioContext === 'undefined'` หากรันใน Node.js CLI (เช่น `test_battle_ui_state.ts`) ตัว Sound Engine จะทำงานในโหมด Mock / Silent อัตโนมัติ โดยไม่โยนข้อผิดพลาด `ReferenceError`

---

## 6. แผนการพัฒนา 3 ขั้นตอน (Implementation Roadmap)

### ขั้นตอนที่ 1: สร้างโมดูล Sound Engine (`src/audio/sound_engine.ts`)
- สร้างคลาส `SoundEngine` พร้อมฟังก์ชันสังเคราะห์เสียงครบทุกประเภท
- สร้าง Audio Bus (Master, SFX, BGM) และระบบจำลองคลื่นเสียง Procedural
- สร้างฟังก์ชัน `initAudio()`, `resumeAudio()`, `toggleMute()`, `setVolume()`

### ขั้นตอนที่ 2: ผูกเสียงเข้ากับลูปการต่อสู้ 5 ลำดับ (`src/main.ts`)
- เชื่อมต่อเสียงใน `animateTurnEvent`:
  - Phase 1: เรียก `soundEngine.playCast(element)`
  - Phase 2: เรียก `soundEngine.playSlash()`, `soundEngine.playHit()`, `soundEngine.playCritHit()`
  - Phase 3: เรียก `soundEngine.playHeal()`, `soundEngine.playShield()`, `soundEngine.playBuff()`
  - Phase 4: เรียก `soundEngine.playDebuff()`, `soundEngine.playStun()`
  - จัดการเสียง DoT และเสียงปุ่มควบคุม

### ขั้นตอนที่ 3: เพิ่มปุ่มควบคุมเสียงบน Top HUD (`src/ui/battle_view.ts`) & เขียนชุดทดสอบ
- เพิ่มปุ่มไอคอนลำโพง 🔊 / 🔇 บน Top HUD ของสนามรบ (เคียงข้างปุ่มสปีด 1x/2x/3x และปุ่ม Pause)
- เขียนชุดทดสอบ Section 34 ใน `test_battle_ui_state.ts` เพื่อรับรองความถูกต้องและความปลอดภัยบน Node.js CLI 100%

---

## 7. ประโยชน์ที่ได้รับ
1. **ความสมจริงและอรรถรสสูงสุด:** เมื่อภาพ รอยดาบ Canvas และเสียงกระทบเกิดขึ้นพร้อมกันในระดับเสี้ยววินาที จะสร้างความรู้สึกสนุกและทรงพลังเทียบเท่าเกม RPG คอนโซล
2. **ประหยัดทรัพยากร 100%:** ขนาดโปรเจกต์ไม่บวม (0 KB assets) โหลดเร็ว ไหลลื่นบนมือถือทุกรุ่น
3. **ปรับแต่งได้อย่างอิสระ:** สามารถปรับความสูงต่ำของเสียง (Pitch/Tempo) ตามระดับสปีดเกม 1x / 2x / 3x ได้อย่างนุ่มนวล

