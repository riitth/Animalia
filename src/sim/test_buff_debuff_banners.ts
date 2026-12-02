import {
  BattleSession,
  getAllEnemies,
  getAllHeroes,
  getAllSkills,
  type ActiveEffect,
  type TurnEvent,
} from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';
import {
  formatStatusEffectBadge,
  renderOverheadEffectsHtml,
} from '../ui/battle_view';
import {
  classifyTurnEventBanners,
  RAW_POSITIVE_BUFF_CODES,
} from '../ui/battle_effect_classifier';

if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map<string, string>();
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    get length() {
      return store.size;
    },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
  };
}

let passed = 0;
let failed = 0;
const failureSamples: string[] = [];

function assert(cond: boolean, msg: string) {
  if (cond) {
    passed++;
  } else {
    failed++;
    if (failureSamples.length < 40) failureSamples.push(msg);
  }
}

const origRandom = Math.random;
function withFixedRandom<T>(val: number, fn: () => T): T {
  Math.random = () => val;
  try {
    return fn();
  } finally {
    Math.random = origRandom;
  }
}

const heroes = getAllHeroes();
const enemies = getAllEnemies();
const skills = getAllSkills();
const skillMap = new Map(skills.map(s => [s.id, s]));

const h0 = heroes[0].id;
const h1 = heroes[1].id;
const h2 = heroes[2].id;
const e0 = enemies[0].id;
const e1 = enemies[1].id;
const e2 = enemies[2].id;

const harvested: Array<{ source: string; mode: '1v1' | '3v3'; ev: TurnEvent }> = [];

// ============================================================================
// 1. ALL 90 SKILLS — Side A & Side B, 1v1 & 3v3 (including duplicate enemies)
// ============================================================================
const castSkills1v1A = new Set<string>();
const castSkills1v1B = new Set<string>();
const castSkills3v3A = new Set<string>();
const castSkills3v3B = new Set<string>();

for (const sk of skills) {
  // 1v1 Side A
  withFixedRandom(0.01, () => {
    const s = new BattleSession([h0], [e0], { customSkillsA: [[]], customSkillsB: [[]] });
    const fa = s.teamA.fighters[0];
    const fb = s.teamB.fighters[0];
    fa.skillSlots = [sk.id];
    fa.sp = 999;
    fa.baseStats.maxSp = 999;
    fa.hp = Math.floor(fa.baseStats.maxHp * 0.5);
    fa.baseStats.spd = 9999;
    fa.effects.push({ type: 'burn', duration: 2 }, { type: 'debuff_atk', value: 0.2, duration: 2 });
    fb.hp = fb.baseStats.maxHp * 10;
    fb.baseStats.maxHp *= 10;
    fb.baseStats.spd = 1;
    fb.effects.push({ type: 'buff_atk', value: 0.2, duration: 2 });
    for (const ev of s.stepTurn()) {
      if (ev.skillId === sk.id && ev.actorSide === 'A') castSkills1v1A.add(sk.id);
      harvested.push({ source: `Skill:${sk.id}:SideA`, mode: '1v1', ev });
    }
  });

  // 1v1 Side B
  withFixedRandom(0.01, () => {
    const s = new BattleSession([h0], [e0], { customSkillsA: [[]], customSkillsB: [[]] });
    const fa = s.teamA.fighters[0];
    const fb = s.teamB.fighters[0];
    fb.skillSlots = [sk.id];
    fb.sp = 999;
    fb.baseStats.maxSp = 999;
    fb.hp = Math.floor(fb.baseStats.maxHp * 0.5);
    fb.baseStats.spd = 9999;
    fb.effects.push({ type: 'burn', duration: 2 }, { type: 'debuff_atk', value: 0.2, duration: 2 });
    fa.hp = fa.baseStats.maxHp * 10;
    fa.baseStats.maxHp *= 10;
    fa.baseStats.spd = 1;
    fa.effects.push({ type: 'buff_atk', value: 0.2, duration: 2 });
    for (const ev of s.stepTurn()) {
      if (ev.skillId === sk.id && ev.actorSide === 'B') castSkills1v1B.add(sk.id);
      harvested.push({ source: `Skill:${sk.id}:SideB`, mode: '1v1', ev });
    }
  });

  // 3v3 Side A
  withFixedRandom(0.01, () => {
    const ts = new TeamBattleSession([h0, h1, h2], [e0, e1, e2], {
      customSkillsA: [[], [], []],
      customSkillsB: [[], [], []],
    });
    ts.squadA.fighters[0].skillSlots = [sk.id];
    for (const f of ts.squadA.fighters) {
      f.sp = 999;
      f.baseStats.maxSp = 999;
      f.hp = Math.floor(f.baseStats.maxHp * 0.5);
      f.effects.push({ type: 'burn', duration: 2 });
    }
    ts.squadA.fighters[0].baseStats.spd = 9999;
    for (const f of ts.squadB.fighters) {
      f.hp = f.baseStats.maxHp * 10;
      f.baseStats.maxHp *= 10;
      f.baseStats.spd = 1;
      f.effects.push({ type: 'buff_atk', value: 0.2, duration: 2 });
    }
    ts.stepRound();
    for (const ev of ts.logs) {
      if (ev.skillId === sk.id && ev.actorSide === 'A') castSkills3v3A.add(sk.id);
      harvested.push({ source: `Skill:${sk.id}:SideA`, mode: '3v3', ev });
    }
  });

  // 3v3 Side B (duplicate enemies)
  withFixedRandom(0.01, () => {
    const ts = new TeamBattleSession([h0, h1, h2], [e0, e0, e1], {
      customSkillsA: [[], [], []],
      customSkillsB: [[], [], []],
    });
    ts.squadB.fighters[0].skillSlots = [sk.id];
    for (const f of ts.squadB.fighters) {
      f.sp = 999;
      f.baseStats.maxSp = 999;
      f.hp = Math.floor(f.baseStats.maxHp * 0.5);
      f.effects.push({ type: 'burn', duration: 2 });
    }
    ts.squadB.fighters[0].baseStats.spd = 9999;
    for (const f of ts.squadA.fighters) {
      f.hp = f.baseStats.maxHp * 10;
      f.baseStats.maxHp *= 10;
      f.baseStats.spd = 1;
      f.effects.push({ type: 'buff_atk', value: 0.2, duration: 2 });
    }
    ts.stepRound();
    for (const ev of ts.logs) {
      if (ev.skillId === sk.id && ev.actorSide === 'B') castSkills3v3B.add(sk.id);
      harvested.push({ source: `Skill:${sk.id}:SideB`, mode: '3v3', ev });
    }
  });
}

assert(castSkills1v1A.size === skills.length, `1v1 Side A must cast all ${skills.length} skills (cast ${castSkills1v1A.size})`);
assert(castSkills1v1B.size === skills.length, `1v1 Side B must cast all ${skills.length} skills (cast ${castSkills1v1B.size})`);
assert(castSkills3v3A.size === skills.length, `3v3 Side A must cast all ${skills.length} skills (cast ${castSkills3v3A.size})`);
assert(castSkills3v3B.size === skills.length, `3v3 Side B must cast all ${skills.length} skills (cast ${castSkills3v3B.size})`);

// ============================================================================
// 2. ALL 241 HEROES — Signatures & Abilities on Side A and Side B, 1v1 & 3v3
// ============================================================================
for (const h of heroes) {
  for (const side of ['A', 'B'] as const) {
    withFixedRandom(0.01, () => {
      const s = new BattleSession(side === 'A' ? [h.id] : [h0], side === 'B' ? [h.id] : [e0]);
      const caster = side === 'A' ? s.teamA.fighters[0] : s.teamB.fighters[0];
      const opp = side === 'A' ? s.teamB.fighters[0] : s.teamA.fighters[0];
      caster.gauge = 100;
      caster.sp = 999;
      caster.hp = Math.floor(caster.baseStats.maxHp * 0.55);
      caster.baseStats.spd = 9999;
      caster.effects.push({ type: 'burn', duration: 2 });
      opp.hp = opp.baseStats.maxHp * 20;
      opp.baseStats.maxHp *= 20;
      opp.baseStats.spd = 1;
      opp.effects.push({ type: 'buff_atk', value: 0.2, duration: 2 });
      s.stepTurn();
      s.stepTurn();
      for (const ev of s.logs) harvested.push({ source: `HeroSig:${h.id}:Side${side}`, mode: '1v1', ev });
    });

    withFixedRandom(0.01, () => {
      const ts = new TeamBattleSession(
        side === 'A' ? [h.id, h1, h2] : [h0, h1, h2],
        side === 'B' ? [h.id, e0, e1] : [e0, e1, e2]
      );
      const casterSquad = side === 'A' ? ts.squadA : ts.squadB;
      const oppSquad = side === 'A' ? ts.squadB : ts.squadA;
      for (const f of casterSquad.fighters) {
        f.hp = Math.floor(f.baseStats.maxHp * 0.55);
        f.sp = 999;
        f.effects.push({ type: 'poison', stacks: 1, duration: 2 });
      }
      casterSquad.fighters[0].gauge = 100;
      casterSquad.fighters[0].baseStats.spd = 9999;
      for (const f of oppSquad.fighters) {
        f.hp = f.baseStats.maxHp * 20;
        f.baseStats.maxHp *= 20;
        f.effects.push({ type: 'buff_atk', value: 0.2, duration: 2 });
      }
      ts.stepRound();
      for (const ev of ts.logs) harvested.push({ source: `HeroSig:${h.id}:Side${side}`, mode: '3v3', ev });
    });
  }
}

// ============================================================================
// 3. ALL 74 ENEMIES — Signatures, Skills & Abilities on Side B, 1v1 & 3v3
// ============================================================================
for (const en of enemies) {
  withFixedRandom(0.01, () => {
    const s = new BattleSession([h0, h1], [en.id]);
    const fb = s.teamB.fighters[0];
    const fa = s.teamA.fighters[0];
    fb.gauge = 100;
    fb.sp = 999;
    fb.hp = Math.floor(fb.baseStats.maxHp * 0.55);
    fb.baseStats.spd = 9999;
    fb.effects.push({ type: 'burn', duration: 2 });
    fa.hp = fa.baseStats.maxHp * 20;
    fa.baseStats.maxHp *= 20;
    fa.effects.push({ type: 'buff_atk', value: 0.2, duration: 2 });
    s.stepTurn();
    s.stepTurn();
    s.stepTurn();
    for (const ev of s.logs) harvested.push({ source: `Enemy:${en.id}:SideB`, mode: '1v1', ev });
  });

  withFixedRandom(0.01, () => {
    const ts = new TeamBattleSession([h0, h1, h2], [en.id, en.id, e0]);
    for (const f of ts.squadB.fighters) {
      f.sp = 999;
      f.hp = Math.floor(f.baseStats.maxHp * 0.55);
      f.effects.push({ type: 'burn', duration: 2 });
    }
    ts.squadB.fighters[0].gauge = 100;
    ts.squadB.fighters[0].baseStats.spd = 9999;
    for (const f of ts.squadA.fighters) {
      f.hp = f.baseStats.maxHp * 20;
      f.baseStats.maxHp *= 20;
      f.effects.push({ type: 'buff_atk', value: 0.2, duration: 2 });
    }
    ts.stepRound();
    ts.stepRound();
    for (const ev of ts.logs) harvested.push({ source: `Enemy:${en.id}:SideB`, mode: '3v3', ev });
  });
}

// ============================================================================
// 4. MIRROR MATCH (PvP / Sandbox) — Identical hero names on both sides!
// ============================================================================
const mirrorBuffSkills = ['catalyst_aoe', 'defense_aoe', 'medical_aoe', 'light_aoe', 'plant_aoe', 'earth_aoe', 'water_aoe'];
const mirrorDebuffSkills = ['trick_aoe', 'fire_aoe', 'ice_aoe', 'dark_aoe', 'poison_aoe'];
for (const skId of [...mirrorBuffSkills, ...mirrorDebuffSkills]) {
  for (const casterSide of ['A', 'B'] as const) {
    withFixedRandom(0.01, () => {
      const ts = new TeamBattleSession(['lion', 'turtle', 'phoenix'], ['lion', 'turtle', 'phoenix'], {
        customSkillsA: [[], [], []],
        customSkillsB: [[], [], []],
      });
      const casterSquad = casterSide === 'A' ? ts.squadA : ts.squadB;
      const oppSquad = casterSide === 'A' ? ts.squadB : ts.squadA;
      casterSquad.fighters[0].skillSlots = [skId];
      for (const f of [...casterSquad.fighters, ...oppSquad.fighters]) {
        f.sp = 999;
        f.baseStats.maxSp = 999;
        f.hp = Math.floor(f.baseStats.maxHp * 0.5);
        f.effects.push({ type: 'burn', duration: 2 }, { type: 'buff_atk', value: 0.2, duration: 2 });
      }
      casterSquad.fighters[0].baseStats.spd = 9999;
      for (const f of oppSquad.fighters) f.baseStats.spd = 1;
      ts.stepRound();
      const castEv = ts.logs.find(ev => ev.skillId === skId && ev.actorSide === casterSide);
      assert(Boolean(castEv), `Mirror match [${skId}] Side ${casterSide} should emit TurnEvent`);
      if (castEv) {
        const res = classifyTurnEventBanners(castEv);
        if (mirrorBuffSkills.includes(skId)) {
          assert(res.buffCues.length > 0, `Mirror buff [${skId}] Side ${casterSide} should produce buffCues`);
          assert(
            res.buffCues.every(c => c.side === casterSide && c.cssClass !== 'float-status-debuff'),
            `Mirror buff [${skId}] Side ${casterSide} must only buff Side ${casterSide} without red banners`
          );
          assert(
            res.debuffCues.length === 0,
            `Mirror buff [${skId}] Side ${casterSide} must NOT produce debuffCues (got ${JSON.stringify(res.debuffCues.map(d => d.text))})`
          );
        } else {
          const oppSide = casterSide === 'A' ? 'B' : 'A';
          const negCues = res.debuffCues.filter(c => !c.isPositive);
          const reflectedCues = negCues.filter(c => c.text.includes('สะท้อนผิวกาย'));
          const directDebuffCues = negCues.filter(c => !c.text.includes('สะท้อนผิวกาย'));
          assert(
            directDebuffCues.every(c => c.side === oppSide),
            `Mirror debuff [${skId}] Side ${casterSide} direct debuffs must target Side ${oppSide} (got ${JSON.stringify(directDebuffCues.map(c => `${c.side}:${c.text}`))})`
          );
          assert(
            reflectedCues.every(c => c.side === casterSide),
            `Mirror debuff [${skId}] Side ${casterSide} reflected fire_skin burns must land back on Side ${casterSide}`
          );
        }
      }
    });
  }
}

// ============================================================================
// 5. HARD INVARIANT AUDIT OVER ALL HARVESTED TURN EVENTS
// ============================================================================
const unknownBadgeTypes = new Set<string>();
let rawWarningCount = 0;
let rawBracketCount = 0;
let malformedPlusMinusCount = 0;
let buffPhaseRedCount = 0;
let pureSupportRedCount = 0;
let pureSupportWrongSideCount = 0;

for (const { source, mode, ev } of harvested) {
  // 5A. Verify every ActiveEffect in snapshot has a real badge & correct buff/debuff overhead pill
  if (ev.snapshot) {
    for (const f of [...ev.snapshot.teamA.fighters, ...ev.snapshot.teamB.fighters]) {
      for (const ef of f.effects || []) {
        const b = formatStatusEffectBadge(ef);
        if (b.description.startsWith('สถานะพิเศษ ')) {
          unknownBadgeTypes.add(`${ef.type} (from ${source})`);
        }
        if (RAW_POSITIVE_BUFF_CODES.has(ef.type) && !b.isBuff) {
          assert(false, `Positive ActiveEffect [${ef.type}] must have isBuff=true in formatStatusEffectBadge`);
        }
      }
      // Check overhead HTML for positive effects
      const posOnlyEffects = (f.effects || []).filter(e => RAW_POSITIVE_BUFF_CODES.has(e.type));
      if (posOnlyEffects.length > 0) {
        const ovHtml = renderOverheadEffectsHtml(posOnlyEffects);
        if (ovHtml.includes('overhead-effect-pill debuff')) {
          assert(false, `Positive overhead effects rendered red .debuff pill for ${f.name} (${source}): ${ovHtml}`);
        }
      }
    }
  }

  // 5B. Run EXACT production banner classifier
  const { buffCues, debuffCues } = classifyTurnEventBanners(ev);

  for (const cue of buffCues) {
    if (cue.cssClass === 'float-status-debuff') {
      buffPhaseRedCount++;
      assert(false, `[${mode}] Phase 3 buffCue rendered RED float-status-debuff: "${cue.text}" (${source} | ${ev.actionName})`);
    }
    if (cue.text.includes('⚠️')) {
      rawWarningCount++;
      assert(false, `[${mode}] Phase 3 raw ⚠️ fallback: "${cue.text}" (${source} | ${ev.actionName})`);
    }
    if (cue.text.includes('ติดสถานะ [')) {
      rawBracketCount++;
      assert(false, `[${mode}] Phase 3 raw bracket status code: "${cue.text}" (${source} | ${ev.actionName})`);
    }
    if (cue.text.includes('+-')) {
      malformedPlusMinusCount++;
      assert(false, `[${mode}] Phase 3 malformed +- text: "${cue.text}" (${source} | ${ev.actionName})`);
    }
  }

  for (const cue of debuffCues) {
    if (cue.text.includes('⚠️')) {
      rawWarningCount++;
      assert(false, `[${mode}] Phase 4 raw ⚠️ fallback: "${cue.text}" (${source} | ${ev.actionName})`);
    }
    if (cue.text.includes('ติดสถานะ [')) {
      rawBracketCount++;
      assert(false, `[${mode}] Phase 4 raw bracket status code: "${cue.text}" (${source} | ${ev.actionName})`);
    }
    if (cue.text.includes('+-')) {
      malformedPlusMinusCount++;
      assert(false, `[${mode}] Phase 4 malformed +- text: "${cue.text}" (${source} | ${ev.actionName})`);
    }
  }

  // 5C. Pure Ally Support / Buff Skills MUST NEVER emit a red debuff or land on enemy side!
  if (ev.skillId && skillMap.has(ev.skillId)) {
    const sk = skillMap.get(ev.skillId)!;
    const isPureSupportSkill =
      (sk.damageMult ?? 0) === 0 &&
      (sk.targetScope === 'self' || sk.targetScope === 'all_allies') &&
      (sk.effects || []).every((ef: any) => ef.target !== 'enemy');
    if (isPureSupportSkill) {
      const allCues = [
        ...buffCues.map(c => ({ side: c.side, text: c.text, cssClass: c.cssClass, phase: 3 })),
        ...debuffCues.map(c => ({ side: c.side, text: c.text, cssClass: c.cssClass, phase: 4 })),
      ];
      for (const c of allCues) {
        if (c.cssClass === 'float-status-debuff') {
          pureSupportRedCount++;
          assert(
            false,
            `[${mode}] PURE BUFF SKILL (${sk.id} - ${sk.name}, Side ${ev.actorSide}) emitted RED banner: "${c.text}"`
          );
        }
        if (c.side !== ev.actorSide) {
          pureSupportWrongSideCount++;
          assert(
            false,
            `[${mode}] PURE BUFF SKILL (${sk.id} - ${sk.name}, Side ${ev.actorSide}) landed on WRONG side ${c.side}: "${c.text}"`
          );
        }
      }
    }
  }
}

assert(unknownBadgeTypes.size === 0, `Unknown ActiveEffect badge types must be 0 (found ${unknownBadgeTypes.size}: ${Array.from(unknownBadgeTypes).slice(0, 10).join(', ')})`);
assert(rawWarningCount === 0, `Raw ⚠️ fallback banners must be 0 (found ${rawWarningCount})`);
assert(rawBracketCount === 0, `Raw "ติดสถานะ [...]" banners must be 0 (found ${rawBracketCount})`);
assert(malformedPlusMinusCount === 0, `Malformed "+-" banners must be 0 (found ${malformedPlusMinusCount})`);
assert(buffPhaseRedCount === 0, `Phase 3 red banners must be 0 (found ${buffPhaseRedCount})`);
assert(pureSupportRedCount === 0, `Pure buff skill red banners must be 0 (found ${pureSupportRedCount})`);
assert(pureSupportWrongSideCount === 0, `Pure buff skill wrong-side banners must be 0 (found ${pureSupportWrongSideCount})`);

// ============================================================================
// 6. TARGETED UNIT TESTS: Tarasque Sig, Defender Passives, 4pc Sets, All Positive Codes
// ============================================================================
const dummySnap: NonNullable<TurnEvent['snapshot']> = {
  winner: null,
  teamA: {
    side: 'A',
    activeIndex: 0,
    swapCooldown: 0,
    fighters: [
      { id: 'tarasque', name: 'ทาราสก์', rarity: 'SS', element: 'plant', role: 'Tank', hp: 1000, maxHp: 1500, sp: 80, maxSp: 100, shield: 0, gauge: 0, effects: [], reviveUsed: false },
    ],
  },
  teamB: {
    side: 'B',
    activeIndex: 0,
    swapCooldown: 0,
    fighters: [
      { id: 'alpaca', name: 'อัลปาก้า', rarity: 'A', element: 'light', role: 'Supporter', hp: 900, maxHp: 1200, sp: 60, maxSp: 100, shield: 120, gauge: 0, effects: [], reviveUsed: false },
    ],
  },
};

// 6A. Tarasque signature ("ฟื้น +... HP & สะท้อนหนามพฤกษา 2 เทิร์น") MUST go to attSide (Side A) in Phase 3, NOT defSide!
{
  const res = classifyTurnEventBanners({
    turn: 1,
    actorSide: 'A',
    actorName: 'ทาราสก์',
    targetName: 'อัลปาก้า',
    actionType: 'signature',
    actionName: 'พฤกษากระดองหนามสยบปฐพี',
    damage: 320,
    healed: 0,
    shieldGained: 0,
    isCrit: false,
    isMiss: false,
    elementMult: 1,
    appliedEffects: ['พฤกษากระดองหนามสยบปฐพี: ฟื้น +225 HP & สะท้อนหนามพฤกษา 2 เทิร์น'],
    message: '',
    snapshot: dummySnap,
  });
  assert(res.buffCues.length === 2, `Tarasque sig should produce 2 buffCues (got ${res.buffCues.length})`);
  assert(res.buffCues.every(c => c.side === 'A' && c.cssClass !== 'float-status-debuff'), 'Tarasque sig cues must be on Side A and non-red');
  assert(res.debuffCues.length === 0, 'Tarasque sig must produce 0 debuffCues');
}

// 6B. Defender passive buff ("อัลปาก้า [ปุยขนสุริยะ] (45%) ปุยขนสุริยะ เกราะ +10%") MUST go to defSide (Side B), positive shield!
{
  const res = classifyTurnEventBanners({
    turn: 1,
    actorSide: 'A',
    actorName: 'ทาราสก์',
    targetName: 'อัลปาก้า',
    actionType: 'normal',
    actionName: 'โจมตีธรรมดา',
    damage: 150,
    healed: 0,
    shieldGained: 0,
    isCrit: false,
    isMiss: false,
    elementMult: 1,
    appliedEffects: [
      'อัลปาก้า [ปุยขนสุริยะ] (45%) ปุยขนสุริยะ เกราะ +10%',
      '🏰 ค่ายกลปราการเหล็ก: ลดดาเมจที่ได้รับลง 15%',
      '🪨 เบฮีมอธ 4 ชิ้น: HP < 50% ลดดาเมจที่ได้รับ -20%',
    ],
    message: '',
    snapshot: dummySnap,
  });
  assert(res.debuffCues.length === 3, `Defender passives should emit 3 positive cues (got ${res.debuffCues.length})`);
  assert(
    res.debuffCues.every(c => c.side === 'B' && c.isPositive === true && c.cssClass === 'float-shield'),
    'Defender passives must appear on defSide (Side B) as positive float-shield'
  );
}

// 6C. Every single RAW_POSITIVE_BUFF_CODES works in BOTH bare (1v1) AND `ติดสถานะ [code]` (3v3) on BOTH Side A & Side B!
for (const code of RAW_POSITIVE_BUFF_CODES) {
  for (const actorSide of ['A', 'B'] as const) {
    const res = classifyTurnEventBanners({
      turn: 1,
      actorSide,
      actorName: actorSide === 'A' ? 'ทาราสก์' : 'อัลปาก้า',
      targetName: actorSide === 'A' ? 'อัลปาก้า' : 'ทาราสก์',
      actionType: 'skill',
      actionName: 'สกิลบัพทดสอบ',
      damage: 0,
      healed: 0,
      shieldGained: 0,
      isCrit: false,
      isMiss: false,
      elementMult: 1,
      appliedEffects: [code, `ติดสถานะ [${code}] (2 เทิร์น)`],
      message: '',
      snapshot: dummySnap,
    });
    assert(
      res.buffCues.length === 2 &&
        res.buffCues.every(c => c.side === actorSide && c.cssClass !== 'float-status-debuff') &&
        res.debuffCues.length === 0,
      `Positive code [${code}] on Side ${actorSide} must classify to 2 non-red buffCues on Side ${actorSide}`
    );
  }
}

console.log(`\n=== BUFF/DEBUFF BANNER EXHAUSTIVE TEST SUMMARY ===`);
console.log(`Total TurnEvents audited: ${harvested.length}`);
console.log(`Assertions passed: ${passed} | Failed: ${failed}`);
console.log(`Unknown badges: ${unknownBadgeTypes.size} | Raw ⚠️: ${rawWarningCount} | Raw [code]: ${rawBracketCount} | Pure-buff red: ${pureSupportRedCount} | Pure-buff wrong-side: ${pureSupportWrongSideCount}`);

if (failed > 0) {
  console.error('\nFailure samples:');
  for (const s of failureSamples) console.error('  ✗', s);
  process.exit(1);
}
console.log('✅ ALL BUFF/DEBUFF BANNER INVARIANTS PASSED 100%!');
