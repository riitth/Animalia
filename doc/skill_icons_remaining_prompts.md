# แผนและ Prompt สำหรับสร้างไอคอนสกิลที่เหลือ (ชุดสุดท้าย: S16–S23)

> **สถานะล่าสุด (ณ วันที่ 23 พ.ย. 2026):**
> - สร้างและติดตั้งแล้ว: **60 / 90 สกิล** (ครบทั้ง 12 ธาตุ: `fire`, `water`, `wind`, `earth`, `lightning`, `ice`, `plant`, `poison`, `dark`, `light`, `psychic`, `metal`) เก็บไว้ที่ `public/assets/icons/skills/<skillId>.png`
> - คงเหลือที่ต้องสร้าง: **30 สกิล (สายวิชาไร้ธาตุ 6 สาย)** — แบ่งเป็น **8 แผ่น (`S16` ถึง `S23`)**
> - เมื่อสร้างภาพครบแล้ว ให้นำภาพทั้งหมดส่งให้ AI ตัดแบ่งพื้นหลังโปร่งใส (`256×256 PNG`) ลงใน `public/assets/icons/skills/` และเพิ่ม `skillId` ทั้ง 30 ตัวเข้าใน `CUSTOM_SKILL_ICON_IDS` ที่ไฟล์ `src/ui/skill_board_view.ts`

---

## แผ่น S16: ยุทธศาสตร์ (`martial_s`, `martial_m1`, `martial_m2`, `martial_l`)
- **ตั้งสัดส่วน:** `1:1`
- **บนซ้าย (Top-Left):** `martial_s` — หมัดกระแทกจุดตาย
- **บนขวา (Top-Right):** `martial_m1` — เตะตัดขาพสุธา
- **ล่างซ้าย (Bottom-Left):** `martial_m2` — ฝ่ามือสะท้านทรวง
- **ล่างขวา (Bottom-Right):** `martial_l` — เพลงยุทธ์สยบมาร

```text
A square 1:1 game asset icon sheet arranged in a clean 2x2 grid on a pure solid flat white #FFFFFF background, featuring 4 distinct 2D cozy hand-painted fantasy RPG skill icons with crisp dark outlines, vibrant glowing magic effects, and generous white margin around each icon. Strictly NO grid lines, NO borders, NO frames, NO text, NO labels, NO ground shadows.

Top-Left: Pressure-Point Punch skill—a dynamic golden-crimson martial arts fist punching forward with a bright shockwave burst.
Top-Right: Earth-Sweeping Kick skill—a sweeping fiery-amber martial arts kick trail kicking up golden dust and shockwaves.
Bottom-Left: Heart-Shaking Palm skill—a glowing golden palm strike releasing concentric qi energy shockwave rings.
Bottom-Right: Demon-Subduing Fist Art skill—a blazing golden-tiger spirit aura fist unleashing dramatic crimson-gold martial shockwaves.
```

---

## แผ่น S17: ยุทธศาสตร์ AOE + การแพทย์ (`martial_aoe`, `medical_s`, `medical_m1`, `medical_m2`)
- **ตั้งสัดส่วน:** `1:1`
- **บนซ้าย (Top-Left):** `martial_aoe` — หมัดกระแทกผ่าแนวรบ
- **บนขวา (Top-Right):** `medical_s` — สมุนไพรพันแผล
- **ล่างซ้าย (Bottom-Left):** `medical_m1` — เข็มทิพย์ถอนพิษ
- **ล่างขวา (Bottom-Right):** `medical_m2` — หัตถ์เทวะฟื้นชีพ

```text
A square 1:1 game asset icon sheet arranged in a clean 2x2 grid on a pure solid flat white #FFFFFF background, featuring 4 distinct 2D cozy hand-painted fantasy RPG skill icons with crisp dark outlines, vibrant glowing magic effects, and generous white margin around each icon. Strictly NO grid lines, NO borders, NO frames, NO text, NO labels, NO ground shadows.

Top-Left: Line-Breaker Fist Wave AOE skill—multiple golden-orange martial shockwave fists bursting outward across a wide arc.
Top-Right: Healing Herb Poultice skill—fresh glowing emerald healing leaves wrapped cleanly with a warm golden-white soothing glow.
Bottom-Left: Antidote Silver Needle skill—three gleaming golden-silver acupuncture needles radiating purifying mint-green light sparkles.
Bottom-Right: Divine Healing Hand skill—a gentle radiant golden-white angelic healing aura swirling with warm emerald-gold life sparks.
```

---

## แผ่น S18: การแพทย์ + กลอุบาย (`medical_l`, `medical_aoe`, `trick_s`, `trick_m1`)
- **ตั้งสัดส่วน:** `1:1`
- **บนซ้าย (Top-Left):** `medical_l` — ปาฏิหาริย์แห่งชีวิต
- **บนขวา (Top-Right):** `medical_aoe` — โอสถประสานชีวิต
- **ล่างซ้าย (Bottom-Left):** `trick_s` — ทรายพรางตา
- **ล่างขวา (Bottom-Right):** `trick_m1` — กับดักทลายเกราะ

```text
A square 1:1 game asset icon sheet arranged in a clean 2x2 grid on a pure solid flat white #FFFFFF background, featuring 4 distinct 2D cozy hand-painted fantasy RPG skill icons with crisp dark outlines, vibrant glowing magic effects, and generous white margin around each icon. Strictly NO grid lines, NO borders, NO frames, NO text, NO labels, NO ground shadows.

Top-Left: Miracle of Life skill—a luminous golden-emerald phoenix-feather life blossom radiating intense resurrection light rays.
Top-Right: Panacea Elixir AOE skill—a swirling golden-mint healing elixir mist overflowing with glowing green plus-sparkles and petals.
Bottom-Left: Blinding Sand skill—a swirling fan-blast of golden-tan desert sand dust and sparkling grit motes.
Bottom-Right: Armor-Break Bear Trap skill—a mechanical bronze-and-iron snapping jaw trap cracking apart with amber warning sparks.
```

---

## แผ่น S19: กลอุบาย + เร่งปฏิกิริยา (`trick_m2`, `trick_l`, `trick_aoe`, `catalyst_s`)
- **ตั้งสัดส่วน:** `1:1`
- **บนซ้าย (Top-Left):** `trick_m2` — กลลวงตัดกำลัง
- **บนขวา (Top-Right):** `trick_l` — ค่ายกลลวงสังหาร
- **ล่างซ้าย (Bottom-Left):** `trick_aoe` — ระเบิดควันสับสน
- **ล่างขวา (Bottom-Right):** `catalyst_s` — กระตุ้นชีพจร

```text
A square 1:1 game asset icon sheet arranged in a clean 2x2 grid on a pure solid flat white #FFFFFF background, featuring 4 distinct 2D cozy hand-painted fantasy RPG skill icons with crisp dark outlines, vibrant glowing magic effects, and generous white margin around each icon. Strictly NO grid lines, NO borders, NO frames, NO text, NO labels, NO ground shadows.

Top-Left: Enfeebling Snare Trick skill—phantom purple-crimson illusion ribbons and a glowing debuff chain snapping downward.
Top-Right: Deadly Illusion Array skill—an intricate crimson-and-violet shadow magic trap circle bursting with hidden kunai blades.
Bottom-Left: Confusion Smoke Bomb AOE skill—a round mischievous ninja smoke bomb exploding into swirling purple-gray dizzying smoke clouds.
Bottom-Right: Pulse Stimulation skill—a glowing ruby-amber heartbeat energy orb pulsing with vibrant upward vitality sparks.
```

---

## แผ่น S20: เร่งปฏิกิริยา (`catalyst_m1`, `catalyst_m2`, `catalyst_l`, `catalyst_aoe`)
- **ตั้งสัดส่วน:** `1:1`
- **บนซ้าย (Top-Left):** `catalyst_m1` — เร่งประจุวิญญาณ
- **บนขวา (Top-Right):** `catalyst_m2` — ระเบิดปฏิกิริยาธาตุ
- **ล่างซ้าย (Bottom-Left):** `catalyst_l` — ขีดจำกัดสายเลือด
- **ล่างขวา (Bottom-Right):** `catalyst_aoe` — คลื่นปลุกเร้าจิตวิญญาณ

```text
A square 1:1 game asset icon sheet arranged in a clean 2x2 grid on a pure solid flat white #FFFFFF background, featuring 4 distinct 2D cozy hand-painted fantasy RPG skill icons with crisp dark outlines, vibrant glowing magic effects, and generous white margin around each icon. Strictly NO grid lines, NO borders, NO frames, NO text, NO labels, NO ground shadows.

Top-Left: Spirit Overcharge skill—a swirling cyan-and-gold spirit energy vortex accelerating upward with bright arcane rings.
Top-Right: Elemental Reaction Burst skill—a volatile prismatic explosion of colliding fire, water, and lightning crystal sparks.
Bottom-Left: Bloodline Limit Break skill—a blazing crimson-gold beast-aura awakening burst with shattering golden chains.
Bottom-Right: Soul Awakening Wave AOE skill—expanding iridescent golden-cyan resonance waves uplifting glowing spirit wisps.
```

---

## แผ่น S21: วิชาลับ (`secret_s`, `secret_m1`, `secret_m2`, `secret_m3`)
- **ตั้งสัดส่วน:** `1:1`
- **บนซ้าย (Top-Left):** `secret_s` — ฝนสุรา
- **บนขวา (Top-Right):** `secret_m1` — กระจกยาตะ
- **ล่างซ้าย (Bottom-Left):** `secret_m2` — กระบวนท่าสวนกลับ
- **ล่างขวา (Bottom-Right):** `secret_m3` — อัสนีคลั่ง

```text
A square 1:1 game asset icon sheet arranged in a clean 2x2 grid on a pure solid flat white #FFFFFF background, featuring 4 distinct 2D cozy hand-painted fantasy RPG skill icons with crisp dark outlines, vibrant glowing magic effects, and generous white margin around each icon. Strictly NO grid lines, NO borders, NO frames, NO text, NO labels, NO ground shadows.

Top-Left: Sake Rain skill—an ornate traditional lacquered gourd splashing a shower of glowing amber spirit-wine droplets.
Top-Right: Yata Mirror skill—an ancient sacred octagonal bronze-gold mystic mirror reflecting a radiant cyan-gold light beam.
Bottom-Left: Counter Stance skill—crossed glowing steel-and-gold deflection arcs parrying an incoming strike with crisp sparks.
Bottom-Right: Berserk Thunder Secret skill—wild crimson-and-gold demonic lightning bolts erupting chaotically with intense fury.
```

---

## แผ่น S22: วิชาลับ L + ป้องกัน (`secret_l`, `defense_s`, `defense_m1`, `defense_m2`)
- **ตั้งสัดส่วน:** `1:1`
- **บนซ้าย (Top-Left):** `secret_l` — วิชาลับเงามายา
- **บนขวา (Top-Right):** `defense_s` — เกราะระฆังทอง
- **ล่างซ้าย (Bottom-Left):** `defense_m1` — เกราะสลายธาตุ
- **ล่างขวา (Bottom-Right):** `defense_m2` — เกราะกระแทก

```text
A square 1:1 game asset icon sheet arranged in a clean 2x2 grid on a pure solid flat white #FFFFFF background, featuring 4 distinct 2D cozy hand-painted fantasy RPG skill icons with crisp dark outlines, vibrant glowing magic effects, and generous white margin around each icon. Strictly NO grid lines, NO borders, NO frames, NO text, NO labels, NO ground shadows.

Top-Left: Phantom Shadow Secret Art skill—twin ethereal indigo-crimson phantom blades slicing through swirling illusion mist.
Top-Right: Golden Bell Barrier skill—a translucent glowing golden temple bell aura shielding cleanly with warm sacred chimes.
Bottom-Left: Element-Null Shield skill—a faceted prismatic silver-cyan rune shield absorbing and dispersing elemental sparks.
Bottom-Right: Thorn Impact Shield skill—a spiked heavy iron-and-gold buckler shield emitting an outward golden-orange shockwave.
```

---

## แผ่น S23 (คู่สุดท้าย 2 ชิ้น): ป้องกัน (`defense_l`, `defense_aoe`)
- **ตั้งสัดส่วน:** `1:1`
- **ซ้าย (Left):** `defense_l` — กายาเหล็ก
- **ขวา (Right):** `defense_aoe` — ค่ายกลปราการเหล็ก

```text
A square 1:1 game asset icon sheet featuring 2 distinct 2D cozy hand-painted fantasy RPG skill icons placed side-by-side (Left and Right) on a pure solid flat white #FFFFFF background, with crisp dark outlines, vibrant glowing magic effects, and generous white margin around each icon. Strictly NO grid lines, NO borders, NO frames, NO text, NO labels, NO ground shadows.

Left: Iron Body skill—a gleaming forged steel-and-gold armored chestplate aura radiating unbreakable golden metallic resilience.
Right: Iron Fortress Formation AOE skill—a circular formation of interlocking glowing steel-and-gold tower shields forming a team bastion.
```

