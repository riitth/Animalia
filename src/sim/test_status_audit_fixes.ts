import assert from 'node:assert/strict';
import heroesData from '../data/heroes.json' with { type: 'json' };
import { applyEffectToTarget, createFighter, hasCleanseableDebuff } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';
import { formatStatusEffectBadge } from '../ui/battle_view';
import { RAW_POSITIVE_BUFF_CODES } from '../ui/battle_effect_classifier';

const HERO_IDS = heroesData.heroes.slice(0, 3).map(h => h.id);

// 1. 3v3 ccResistTurns decrements and resets ccResistStacks to 0
{
  const session = new TeamBattleSession(HERO_IDS, HERO_IDS, {
    enableSkillEffects: false,
    enableAbilities: false,
    enableTribeResonance: false,
    enableSameElementBonus: false,
  });
  for (const f of [...session.squadA.fighters, ...session.squadB.fighters]) {
    f.baseStats.maxHp = 50_000;
    f.hp = 50_000;
  }
  const f = session.squadA.fighters[0];
  f.ccResistStacks = 2;
  f.ccResistTurns = 2;
  session.stepRound();
  assert.equal(f.ccResistTurns, 1, 'ccResistTurns should decrement from 2 to 1 after Round 1');
  assert.equal(f.ccResistStacks, 2, 'ccResistStacks should remain 2 while ccResistTurns > 0');
  session.stepRound();
  assert.equal(f.ccResistTurns, 0, 'ccResistTurns should reach 0 after Round 2');
  assert.equal(f.ccResistStacks, 0, 'ccResistStacks should reset to 0 when ccResistTurns reaches 0');
}

// 2. 3v3 DoT (curse) ticks even while stone_curse is active, and logs accurate Thai names
{
  const session = new TeamBattleSession(HERO_IDS, HERO_IDS, {
    enableSkillEffects: true,
    enableAbilities: false,
    enableTribeResonance: false,
    enableSameElementBonus: false,
  });
  for (const f of [...session.squadA.fighters, ...session.squadB.fighters]) {
    f.baseStats.maxHp = 50_000;
    f.hp = 50_000;
    f.sp = 0;
    f.gauge = 0;
  }
  const target = session.squadB.fighters[0];
  target.baseStats.spd = 999; // act first so no attack damages target before start-of-turn
  target.effects.push({ type: 'stone_curse', duration: 1 });
  target.effects.push({ type: 'curse', duration: 999 });

  session.stepRound();

  const dotLog = session.logs.find(
    l => l.turn === 1 && l.actorSide === 'B' && l.actorName === target.name && l.actionType === 'status' && l.damage > 0
  );
  assert.ok(dotLog, 'Expected curse DoT to tick even while target has stone_curse');
  assert.ok(dotLog.message.includes('คำสาปมรณะ'), `Expected DoT log to say คำสาปมรณะ, got: ${dotLog.message}`);
  assert.ok(!dotLog.message.includes('เผาไหม้/พิษ'), `Expected DoT log NOT to hardcode เผาไหม้/พิษ, got: ${dotLog.message}`);

  const skipLog = session.logs.find(
    l => l.turn === 1 && l.actorSide === 'B' && l.actorName === target.name && l.actionType === 'skip'
  );
  assert.ok(skipLog, 'Expected stone_curse skip log');
  assert.ok(skipLog.message.includes('กลายเป็นหิน'), `Expected skip log to say กลายเป็นหิน, got: ${skipLog.message}`);
  assert.ok(!skipLog.message.includes('สตัน/แช่แข็ง'), `Expected skip log NOT to say สตัน/แช่แข็ง, got: ${skipLog.message}`);
}

// 3. cleanse wine_mist, dispel raging_thunder & regen_pct, curse_and_silence strips all buffs
{
  const f = createFighter(HERO_IDS[0]);
  f.effects.push({ type: 'wine_mist', duration: 3 });
  assert.equal(hasCleanseableDebuff(f), true, 'wine_mist should be recognized as cleanseable');
  applyEffectToTarget(f, { type: 'cleanse', count: 1 }, false);
  assert.equal(f.effects.some(e => e.type === 'wine_mist'), false, 'cleanse should remove wine_mist');

  f.effects.push({ type: 'raging_thunder', duration: 2 });
  const dispelThunder = applyEffectToTarget(f, { type: 'dispel', count: 1 }, false);
  assert.equal(f.effects.some(e => e.type === 'raging_thunder'), false, 'dispel should remove raging_thunder');
  assert.ok(dispelThunder?.includes('อัสนีคลั่ง'), `Expected Thai name อัสนีคลั่ง, got: ${dispelThunder}`);

  f.effects.push({ type: 'regen_pct', duration: 2, value: 0.08 });
  const dispelRegen = applyEffectToTarget(f, { type: 'dispel', count: 1 }, false);
  assert.ok(dispelRegen?.includes('ฟื้นฟูต่อเนื่อง'), `Expected Thai name ฟื้นฟูต่อเนื่อง, got: ${dispelRegen}`);

  f.shield = 500;
  f.effects.push({ type: 'fire_skin', duration: 2 }, { type: 'raging_thunder', duration: 2 }, { type: 'iron_body', duration: 5 });
  applyEffectToTarget(f, { type: 'curse_and_silence', duration: 2 }, false);
  assert.equal(f.effects.some(e => e.type === 'fire_skin' || e.type === 'raging_thunder' || e.type === 'iron_body'), false, 'curse_and_silence should strip special buffs');
  assert.equal(f.shield, 0, 'curse_and_silence should clear shield');
}

// 4. UI tooltips & classifier
{
  assert.ok(formatStatusEffectBadge({ type: 'shadow_clone', duration: 2 }).description.includes('50% ATK'));
  assert.ok(formatStatusEffectBadge({ type: 'yata_mirror', duration: 2 }).description.includes('ตาบอด'));
  assert.ok(formatStatusEffectBadge({ type: 'wine_mist', duration: 2 }).description.includes('30%'));
  assert.ok(formatStatusEffectBadge({ type: 'vulnerable', duration: 2 }).description.includes('25%'));
  assert.ok(formatStatusEffectBadge({ type: 'taunt', duration: 2 }).description.includes('10%'));
  assert.equal(RAW_POSITIVE_BUFF_CODES.has('campaign_enrage'), true);
}

console.log('ALL STATUS AUDIT FIX TESTS PASSED');
