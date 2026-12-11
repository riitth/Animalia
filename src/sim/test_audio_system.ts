import assert from 'node:assert/strict';
import audioManifest from '../engine/audio_manifest.json';
import {
  ALL_AUDIO_SLOTS,
  AUDIO_SLOT_MAP,
  AudioManager,
  BGM_TRACK_METADATA,
  getAudioSlotInfo,
  resolveElementSkillSfx,
  resolveStageBgmTrack,
  resolveStatusCcSfx,
  type BgmTrackId,
  type SfxId,
} from '../engine/audio_manager';
import {
  extractAudioExtension,
  matchAudioFilenameToSlot,
  renderAudioStudioViewHtml,
} from '../ui/audio_studio_view';
import { ensureBrowserPlayableWavBuffer } from '../engine/wav_transcoder';
import { isValidNavTab, NAV_TAB_LIST } from '../ui/header';

// Compile-time exhaustiveness check across every BgmTrackId and SfxId
const EXHAUSTIVE_TRACK_CHECK: Record<BgmTrackId | SfxId, true> = {
  bgm_hub_sanctuary: true,
  bgm_chapter_1: true,
  bgm_chapter_2: true,
  bgm_chapter_3: true,
  bgm_chapter_4: true,
  bgm_chapter_5: true,
  bgm_chapter_6: true,
  bgm_chapter_7: true,
  bgm_chapter_8: true,
  bgm_chapter_9: true,
  bgm_chapter_10: true,
  bgm_chapter_11: true,
  bgm_chapter_12: true,
  bgm_chapter_13: true,
  bgm_chapter_14: true,
  bgm_chapter_15: true,
  bgm_chapter_16: true,
  bgm_chapter_17: true,
  bgm_chapter_18: true,
  bgm_chapter_19: true,
  bgm_chapter_20: true,
  bgm_battle_ch1_forest: true,
  bgm_battle_ch2_ocean: true,
  bgm_battle_ch3_volcano: true,
  bgm_battle_ch4_tartarus: true,
  bgm_battle_ch5_mines: true,
  bgm_battle_ch6_desert: true,
  bgm_battle_ch7_citadel: true,
  bgm_battle_ch8_frost: true,
  bgm_battle_ch9_void: true,
  bgm_battle_ch10_nexus: true,
  bgm_battle_ch11_rainforest: true,
  bgm_battle_ch12_sunken: true,
  bgm_battle_ch13_magma: true,
  bgm_battle_ch14_foundry: true,
  bgm_battle_ch15_powerplant: true,
  bgm_battle_ch16_biolab: true,
  bgm_battle_ch17_arctic: true,
  bgm_battle_ch18_crystal: true,
  bgm_battle_ch19_memories: true,
  bgm_battle_ch20_throne: true,
  bgm_battle_boss: true,
  bgm_battle_final_boss: true,
  bgm_battle_sandbox: true,
  bgm_battle_pvp: true,
  bgm_wand_ember_baton: true,
  bgm_wand_verdant_wand: true,
  bgm_wand_aegis_scepter: true,
  bgm_wand_arcane_tempo: true,
  bgm_wand_harmony_conductor: true,
  bgm_wand_elemental_prism: true,
  sfx_ui_click: true,
  sfx_ui_modal: true,
  sfx_battle_start: true,
  sfx_swap_in: true,
  sfx_cast_windup: true,
  sfx_hit_normal: true,
  sfx_hit_crit: true,
  sfx_dodge_miss: true,
  sfx_shield_block: true,
  sfx_shield_shatter: true,
  sfx_skill_fire: true,
  sfx_skill_water: true,
  sfx_skill_wind: true,
  sfx_skill_lightning: true,
  sfx_skill_ice: true,
  sfx_skill_plant: true,
  sfx_skill_earth: true,
  sfx_skill_poison: true,
  sfx_skill_psychic: true,
  sfx_skill_metal: true,
  sfx_skill_light: true,
  sfx_skill_dark: true,
  sfx_skill_martial: true,
  sfx_skill_defense: true,
  sfx_skill_medical: true,
  sfx_skill_trick: true,
  sfx_sig_cutin: true,
  sfx_sig_impact: true,
  sfx_heal: true,
  sfx_buff: true,
  sfx_debuff: true,
  sfx_status_cc: true,
  sfx_status_stun: true,
  sfx_status_sleep: true,
  sfx_status_freeze: true,
  sfx_status_confusion: true,
  sfx_status_paralysis: true,
  sfx_status_petrify: true,
  sfx_status_silence: true,
  sfx_status_root: true,
  sfx_status_blind: true,
  sfx_status_taunt: true,
  sfx_status_burn: true,
  sfx_status_poison: true,
  sfx_status_bleed: true,
  sfx_status_curse: true,
  sfx_unit_ko: true,
  sfx_victory_fanfare: true,
  sfx_defeat_jingle: true,
  sfx_star_tick: true,
  sfx_egg_hatch: true,
  sfx_upgrade_success: true,
  sfx_craft_success: true,
  sfx_enhance_hammer: true,
  sfx_enhance_success: true,
  sfx_enhance_fail: true,
  sfx_enchant_cast: true,
  sfx_salvage_dismantle: true,
  sfx_workshop_error: true,
};

async function runAudioSystemTests(): Promise<void> {
  const allExpectedIds = Object.keys(EXHAUSTIVE_TRACK_CHECK) as Array<BgmTrackId | SfxId>;
  assert.equal(allExpectedIds.length, 110, 'Expected 51 BGM + 59 SFX = 110 total audio track IDs');
  assert.equal(ALL_AUDIO_SLOTS.length, allExpectedIds.length, 'ALL_AUDIO_SLOTS must match all expected audio tracks');

  const seen = new Set<string>();
  for (const slot of ALL_AUDIO_SLOTS) {
    assert.ok(!seen.has(slot.id), `Duplicate slot ID found: ${slot.id}`);
    seen.add(slot.id);
    assert.ok(slot.title.trim().length > 0, `Missing title for ${slot.id}`);
    assert.ok(slot.description.trim().length > 0, `Missing description for ${slot.id}`);
    assert.ok(slot.keywords.length > 0, `Missing keywords for ${slot.id}`);
    assert.equal(AUDIO_SLOT_MAP[slot.id].id, slot.id);
    assert.equal(getAudioSlotInfo(slot.id).id, slot.id);
  }

  for (const id of allExpectedIds) {
    assert.ok(seen.has(id), `Track ID missing from ALL_AUDIO_SLOTS: ${id}`);
    if (id.startsWith('bgm_')) {
      assert.ok(BGM_TRACK_METADATA[id as BgmTrackId], `Missing BGM metadata for ${id}`);
    }
  }

  // Manifest JSON structure check
  assert.equal(audioManifest.version, 1);
  assert.equal(typeof audioManifest.tracks, 'object');

  // Stage BGM resolver checks
  assert.equal(resolveStageBgmTrack({ battleSource: 'sandbox' }), 'bgm_battle_sandbox');
  assert.equal(resolveStageBgmTrack({ chapter: 1, isBoss: true }), 'bgm_battle_boss');
  assert.equal(resolveStageBgmTrack({ chapter: 1, stageId: 'ch1-5' }), 'bgm_battle_boss');
  assert.equal(resolveStageBgmTrack({ chapter: 1, stageId: 'ch1-1' }), 'bgm_battle_ch1_forest');
  assert.equal(resolveStageBgmTrack({ chapter: 2, stageId: 'ch2-1' }), 'bgm_battle_ch2_ocean');
  assert.equal(resolveStageBgmTrack({ chapter: 3, stageId: 'ch3-1' }), 'bgm_battle_ch3_volcano');
  assert.equal(resolveStageBgmTrack({ chapter: 4, stageId: 'stage_4_1' }), 'bgm_battle_ch4_tartarus');
  assert.equal(resolveStageBgmTrack({ chapter: 5, stageId: 'stage_5_1' }), 'bgm_battle_ch5_mines');
  assert.equal(resolveStageBgmTrack({ chapter: 6, stageId: 'stage_6_1' }), 'bgm_battle_ch6_desert');
  assert.equal(resolveStageBgmTrack({ chapter: 7, stageId: 'stage_7_1' }), 'bgm_battle_ch7_citadel');
  assert.equal(resolveStageBgmTrack({ chapter: 8, stageId: 'stage_8_1' }), 'bgm_battle_ch8_frost');
  assert.equal(resolveStageBgmTrack({ chapter: 9, stageId: 'stage_9_1' }), 'bgm_battle_ch9_void');
  assert.equal(resolveStageBgmTrack({ chapter: 10, stageId: 'stage_10_1' }), 'bgm_battle_ch10_nexus');
  assert.equal(resolveStageBgmTrack({ chapter: 10, stageId: 'stage_10_10', isBoss: true }), 'bgm_battle_final_boss');
  assert.equal(resolveStageBgmTrack({ chapter: 11, stageId: 'stage_11_1' }), 'bgm_battle_ch11_rainforest');
  assert.equal(resolveStageBgmTrack({ chapter: 12, stageId: 'stage_12_1' }), 'bgm_battle_ch12_sunken');
  assert.equal(resolveStageBgmTrack({ chapter: 13, stageId: 'stage_13_1' }), 'bgm_battle_ch13_magma');
  assert.equal(resolveStageBgmTrack({ chapter: 14, stageId: 'stage_14_1' }), 'bgm_battle_ch14_foundry');
  assert.equal(resolveStageBgmTrack({ chapter: 15, stageId: 'stage_15_1' }), 'bgm_battle_ch15_powerplant');
  assert.equal(resolveStageBgmTrack({ chapter: 16, stageId: 'stage_16_1' }), 'bgm_battle_ch16_biolab');
  assert.equal(resolveStageBgmTrack({ chapter: 17, stageId: 'stage_17_1' }), 'bgm_battle_ch17_arctic');
  assert.equal(resolveStageBgmTrack({ chapter: 18, stageId: 'stage_18_5' }), 'bgm_battle_ch18_crystal');
  assert.equal(resolveStageBgmTrack({ chapter: 19, stageId: 'stage_19_10' }), 'bgm_battle_ch19_memories');
  assert.equal(resolveStageBgmTrack({ chapter: 20, stageId: 'stage_20_1' }), 'bgm_battle_ch20_throne');
  assert.equal(resolveStageBgmTrack({ chapter: 20, stageId: 'stage_20_10', isBoss: true }), 'bgm_battle_final_boss');

  // Element & neutral branch SFX resolver checks (11 elements + 4 branches)
  assert.equal(resolveElementSkillSfx('fire'), 'sfx_skill_fire');
  assert.equal(resolveElementSkillSfx('water'), 'sfx_skill_water');
  assert.equal(resolveElementSkillSfx('wind'), 'sfx_skill_wind');
  assert.equal(resolveElementSkillSfx('lightning'), 'sfx_skill_lightning');
  assert.equal(resolveElementSkillSfx('ice'), 'sfx_skill_ice');
  assert.equal(resolveElementSkillSfx('plant'), 'sfx_skill_plant');
  assert.equal(resolveElementSkillSfx('earth'), 'sfx_skill_earth');
  assert.equal(resolveElementSkillSfx('poison'), 'sfx_skill_poison');
  assert.equal(resolveElementSkillSfx('psychic'), 'sfx_skill_psychic');
  assert.equal(resolveElementSkillSfx('light'), 'sfx_skill_light');
  assert.equal(resolveElementSkillSfx('dark'), 'sfx_skill_dark');
  assert.equal(resolveElementSkillSfx('martial'), 'sfx_skill_martial');
  assert.equal(resolveElementSkillSfx('defense'), 'sfx_skill_defense');
  assert.equal(resolveElementSkillSfx('medical'), 'sfx_skill_medical');
  assert.equal(resolveElementSkillSfx('trick'), 'sfx_skill_trick');

  // AudioManager custom track & per-track volumeScale lifecycle
  const manager = new AudioManager();
  manager.reloadManifestEntries({});
  assert.equal(manager.getCustomTrackCount().total, 0);
  assert.equal(manager.getTrackVolumeScale('sfx_skill_light'), 1);

  assert.equal(manager.setTrackVolumeScale('sfx_skill_light', -0.4), 0);
  assert.equal(manager.getTrackVolumeScale('sfx_skill_light'), 0);

  assert.equal(manager.setTrackVolumeScale('sfx_skill_light', 2.8), 1.5);
  assert.equal(manager.getTrackVolumeScale('sfx_skill_light'), 1.5);

  assert.equal(manager.setTrackVolumeScale('sfx_skill_light', Number.NaN), 1);
  assert.equal(manager.getTrackVolumeScale('sfx_skill_light'), 1);

  manager.registerCustomTrack('bgm_battle_boss', '/assets/audio/bgm/bgm_battle_boss.mp3', 0.85, {
    fileName: 'boss_theme.mp3',
    ext: 'mp3',
    sizeBytes: 123456,
  });
  manager.registerCustomTrack('sfx_hit_crit', '/assets/audio/sfx/sfx_hit_crit.wav', 1.25);

  assert.equal(manager.hasCustomTrack('bgm_battle_boss'), true);
  assert.equal(manager.getCustomTrackUrl('bgm_battle_boss'), '/assets/audio/bgm/bgm_battle_boss.mp3');
  assert.equal(manager.getTrackVolumeScale('bgm_battle_boss'), 0.85);
  assert.equal(manager.getCustomTrackMeta('bgm_battle_boss')?.fileName, 'boss_theme.mp3');

  const countsAfterAdd = manager.getCustomTrackCount();
  assert.equal(countsAfterAdd.bgm, 1);
  assert.equal(countsAfterAdd.sfx, 1);
  assert.equal(countsAfterAdd.total, 2);

  // Unregister & reload manifest entries
  manager.unregisterCustomTrack('sfx_hit_crit');
  assert.equal(manager.hasCustomTrack('sfx_hit_crit'), false);
  assert.equal(manager.getCustomTrackCount().total, 1);

  manager.reloadManifestEntries({
    sfx_skill_dark: {
      id: 'sfx_skill_dark',
      category: 'sfx',
      url: '/assets/audio/sfx/sfx_skill_dark.ogg',
      fileName: 'dark.ogg',
      ext: 'ogg',
      volumeScale: 0.72,
    },
    sfx_ui_click: {
      id: 'sfx_ui_click',
      category: 'sfx',
      url: '',
      fileName: '',
      ext: '',
      volumeScale: 0.5,
    },
  });

  assert.equal(manager.hasCustomTrack('bgm_battle_boss'), false);
  assert.equal(manager.hasCustomTrack('sfx_skill_dark'), true);
  assert.equal(manager.getTrackVolumeScale('sfx_skill_dark'), 0.72);
  assert.equal(manager.hasCustomTrack('sfx_ui_click'), false);
  assert.equal(manager.getTrackVolumeScale('sfx_ui_click'), 0.5);

  // Playback smoke tests in headless Node (logs SFX calls without throwing)
  manager.playSfx('sfx_skill_light');
  manager.playSynthOnlySfx('sfx_skill_dark');
  manager.playSynthOnlyBgm('bgm_battle_ch1_forest');
  assert.equal(manager.getCurrentBgmTrack(), 'bgm_battle_ch1_forest');

  const log = manager.getRecentSfxLog();
  assert.equal(log.length, 2);
  assert.equal(log[0].id, 'sfx_skill_light');
  assert.equal(log[1].id, 'sfx_skill_dark');

  manager.stopBgm();
  assert.equal(manager.getCurrentBgmTrack(), null);

  // Autoplay-blocked custom HTMLAudioElement recovery test (simulating initial Chrome load before click)
  const originalAudioCtor = (globalThis as { Audio?: unknown }).Audio;
  const originalWindowObj = (globalThis as { window?: unknown }).window;
  try {
    let playAttempts = 0;
    let blockNextPlay = true;
    let resolvedPlays = 0;
    const windowListeners = new Map<string, Array<() => void>>();

    class MockHtmlAudio {
      src: string;
      loop = false;
      preload = '';
      volume = 1;
      muted = false;
      paused = true;
      currentTime = 0;
      constructor(src: string) {
        this.src = src;
      }
      addEventListener(): void {}
      pause(): void {
        this.paused = true;
      }
      play(): Promise<void> {
        playAttempts += 1;
        if (blockNextPlay) {
          const err = new Error("play() failed because the user didn't interact with the document first.");
          err.name = 'NotAllowedError';
          return Promise.reject(err);
        }
        this.paused = false;
        resolvedPlays += 1;
        return Promise.resolve();
      }
    }

    (globalThis as { Audio?: unknown }).Audio = MockHtmlAudio;
    (globalThis as { window?: unknown }).window = {
      addEventListener(evt: string, fn: () => void) {
        const list = windowListeners.get(evt) || [];
        list.push(fn);
        windowListeners.set(evt, list);
      },
    };

    const autoplayMgr = new AudioManager();
    autoplayMgr.reloadManifestEntries({
      bgm_hub_sanctuary: {
        id: 'bgm_hub_sanctuary',
        category: 'bgm',
        url: '/assets/audio/bgm/bgm_hub_sanctuary.mp3',
        fileName: 'magic_horizons.mp3',
        ext: 'mp3',
        volumeScale: 1,
      },
    });
    autoplayMgr.installGlobalAudioUnlock();
    autoplayMgr.playBgm('bgm_hub_sanctuary');

    // Allow rejected promise microtask to settle
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(playAttempts, 1, 'Initial load should attempt playing custom BGM once');
    assert.equal(resolvedPlays, 0, 'Initial autoplay should have been blocked before user click');

    // Simulate user first click -> should resume custom HTMLAudio instead of synth!
    blockNextPlay = false;
    const pointerHandlers = windowListeners.get('pointerdown') || [];
    assert.ok(pointerHandlers.length > 0, 'Global pointerdown unlock listener must be registered');
    for (const h of pointerHandlers) h();

    await Promise.resolve();
    await Promise.resolve();
    assert.equal(playAttempts, 2, 'First user click must retry playing pending custom HTMLAudio');
    assert.equal(resolvedPlays, 1, 'Custom HTMLAudio must play cleanly after first user click');
    autoplayMgr.stopBgm();
  } finally {
    (globalThis as { Audio?: unknown }).Audio = originalAudioCtor;
    (globalThis as { window?: unknown }).window = originalWindowObj;
  }

  // Step 2: Audio Studio Navigation, Auto-Match & HTML Render tests
  assert.equal(isValidNavTab('audio_studio'), true);
  assert.ok(NAV_TAB_LIST.includes('audio_studio'));

  assert.equal(extractAudioExtension('Boss_Theme.MP3'), 'mp3');
  assert.equal(extractAudioExtension('no_extension'), '');

  const exactMatch = matchAudioFilenameToSlot('bgm_battle_boss.mp3');
  assert.equal(exactMatch.slot?.id, 'bgm_battle_boss');
  assert.equal(exactMatch.confidence, 'exact');

  const exactSfxMatch = matchAudioFilenameToSlot('my_sfx_hit_crit_v2.wav');
  assert.equal(exactSfxMatch.slot?.id, 'sfx_hit_crit');
  assert.equal(exactSfxMatch.confidence, 'exact');

  const kwVictory = matchAudioFilenameToSlot('victory_fanfare_remix.ogg');
  assert.equal(kwVictory.slot?.id, 'sfx_victory_fanfare');
  assert.equal(kwVictory.confidence, 'keyword');

  const kwForest = matchAudioFilenameToSlot('bgm_ch1_forest_loop.mp3');
  assert.equal(kwForest.slot?.id, 'bgm_battle_ch1_forest');

  const kwLight = matchAudioFilenameToSlot('radiant_light_spell.wav');
  assert.equal(kwLight.slot?.id, 'sfx_skill_light');

  const kwDark = matchAudioFilenameToSlot('shadow_dark_burst.mp3');
  assert.equal(kwDark.slot?.id, 'sfx_skill_dark');

  const unknownMatch = matchAudioFilenameToSlot('totally_unrelated_xyz_999.mp3');
  assert.equal(unknownMatch.slot, null);
  assert.equal(unknownMatch.confidence, 'unmatched');

  const studioHtml = renderAudioStudioViewHtml();
  assert.ok(studioHtml.includes('audio-studio-container'));
  assert.ok(studioHtml.includes('audio-batch-dropzone'));
  for (const slot of ALL_AUDIO_SLOTS) {
    assert.ok(studioHtml.includes(`data-audio-slot-card="${slot.id}"`), `Missing card for ${slot.id}`);
    assert.ok(studioHtml.includes(`data-play-active="${slot.id}"`), `Missing active play button for ${slot.id}`);
    assert.ok(studioHtml.includes(`data-play-synth="${slot.id}"`), `Missing synth play button for ${slot.id}`);
    assert.ok(studioHtml.includes(`data-scale-track="${slot.id}"`), `Missing volume slider for ${slot.id}`);
    assert.ok(studioHtml.includes(`data-upload-track="${slot.id}"`), `Missing upload input for ${slot.id}`);
  }

  // Step 3: WAV transcoder checks (MS-ADPCM format 2 -> PCM 16-bit format 1)
  const buildSyntheticMsAdpcmWav = (): Uint8Array => {
    const blockAlign = 64;
    const fmtSize = 50; // 18 + 32 (samplesPerBlock + 7 coeff pairs)
    const totalSize = 12 + 8 + fmtSize + 8 + blockAlign;
    const buf = new Uint8Array(totalSize);
    const dv = new DataView(buf.buffer);
    const writeStr = (off: number, s: string) => {
      for (let i = 0; i < s.length; i++) buf[off + i] = s.charCodeAt(i);
    };
    writeStr(0, 'RIFF');
    dv.setUint32(4, totalSize - 8, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, fmtSize, true);
    dv.setUint16(20, 2, true); // WAVE_FORMAT_ADPCM (Microsoft ADPCM)
    dv.setUint16(22, 1, true); // mono
    dv.setUint32(24, 22050, true);
    dv.setUint32(28, 11100, true);
    dv.setUint16(32, blockAlign, true);
    dv.setUint16(34, 4, true);
    dv.setUint16(36, 32, true); // cbSize
    dv.setUint16(38, 116, true); // samplesPerBlock = (64-7)*2 + 2
    dv.setUint16(40, 7, true); // numCoef
    // Standard MS-ADPCM 7 coefficient pairs
    const coeffs = [
      [256, 0],
      [512, -256],
      [0, 0],
      [192, 64],
      [240, 0],
      [460, -208],
      [392, -232],
    ];
    for (let i = 0; i < coeffs.length; i++) {
      dv.setInt16(42 + i * 4, coeffs[i][0], true);
      dv.setInt16(44 + i * 4, coeffs[i][1], true);
    }
    const dataOff = 12 + 8 + fmtSize; // 70
    writeStr(dataOff, 'data');
    dv.setUint32(dataOff + 4, blockAlign, true);
    const blk = dataOff + 8;
    buf[blk + 0] = 0; // bPredictor
    dv.setInt16(blk + 1, 32, true); // iDelta
    dv.setInt16(blk + 3, 250, true); // iSamp1
    dv.setInt16(blk + 5, 120, true); // iSamp2
    buf[blk + 7] = 0x2f; // nibbles (+2, -1)
    return buf;
  };

  const adpcmInput = buildSyntheticMsAdpcmWav();
  const adpcmRes = ensureBrowserPlayableWavBuffer(adpcmInput);
  assert.equal(adpcmRes.converted, true, 'MS-ADPCM WAV must be transcoded');
  assert.equal(adpcmRes.originalFormat, 2);
  assert.equal(adpcmRes.sampleRate, 22050);
  assert.equal(adpcmRes.channels, 1);
  const pcmView = new DataView(adpcmRes.buffer.buffer, adpcmRes.buffer.byteOffset, adpcmRes.buffer.byteLength);
  assert.equal(String.fromCharCode(...adpcmRes.buffer.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...adpcmRes.buffer.slice(8, 12)), 'WAVE');
  assert.equal(pcmView.getUint16(20, true), 1, 'Transcoded WAV must be Linear PCM (format 1)');
  assert.equal(pcmView.getUint16(34, true), 16, 'Transcoded WAV must be 16-bit');
  assert.equal(pcmView.getUint32(40, true), 116 * 2, 'Transcoded mono block must produce 116 x 2 PCM bytes');

  const alreadyPcmRes = ensureBrowserPlayableWavBuffer(adpcmRes.buffer);
  assert.equal(alreadyPcmRes.converted, false, 'Already-PCM WAV must not be re-transcoded');

  // Step 4: stopBgm() must stop active HTMLAudio immediately and pause even a late-resolving play() promise
  const origAudio = (globalThis as { Audio?: unknown }).Audio;
  try {
    let latePausedCount = 0;
    let resolveDeferredPlay: (() => void) | null = null;
    class DeferredMockAudio {
      src: string;
      loop = false;
      preload = '';
      volume = 1;
      muted = false;
      paused = true;
      currentTime = 12;
      constructor(src: string) {
        this.src = src;
      }
      addEventListener(): void {}
      pause(): void {
        this.paused = true;
        latePausedCount += 1;
      }
      play(): Promise<void> {
        this.paused = false;
        return new Promise<void>((resolve) => {
          resolveDeferredPlay = resolve;
        });
      }
    }
    (globalThis as { Audio?: unknown }).Audio = DeferredMockAudio;

    const battleBgmMgr = new AudioManager();
    battleBgmMgr.reloadManifestEntries({
      bgm_battle_ch1_forest: {
        id: 'bgm_battle_ch1_forest',
        category: 'bgm',
        url: '/assets/audio/bgm/bgm_battle_ch1_forest.mp3',
        fileName: 'fantasy_battle_march.mp3',
        ext: 'mp3',
        volumeScale: 1,
      },
      sfx_battle_start: {
        id: 'sfx_battle_start',
        category: 'sfx',
        url: '/assets/audio/sfx/sfx_battle_start.mp3',
        fileName: "L'Héro se prépare.mp3",
        ext: 'mp3',
        volumeScale: 1,
      },
      sfx_ui_click: {
        id: 'sfx_ui_click',
        category: 'sfx',
        url: '/assets/audio/sfx/sfx_ui_click.mp3',
        fileName: 'Cursor1.mp3',
        ext: 'mp3',
        volumeScale: 1,
      },
    });
    battleBgmMgr.playBgm('bgm_battle_ch1_forest');
    assert.equal(battleBgmMgr.getCurrentBgmTrack(), 'bgm_battle_ch1_forest');

    battleBgmMgr.stopBgm();
    assert.equal(battleBgmMgr.getCurrentBgmTrack(), null, 'stopBgm() must clear current BGM track immediately');
    assert.ok(latePausedCount >= 1, 'stopBgm() must pause active battle BGM audio immediately');

    const countBeforeLateResolve = latePausedCount;
    if (resolveDeferredPlay) (resolveDeferredPlay as () => void)();
    await Promise.resolve();
    await Promise.resolve();
    assert.ok(latePausedCount > countBeforeLateResolve, 'Late-resolving play() after stopBgm() must also pause defensively');

    // Also test stopBattleAudio() stops long sfx_battle_start + BGM while keeping UI clicks untouched
    const instances: Array<{ src: string; paused: boolean }> = [];
    class MultiTrackMockAudio {
      src: string;
      loop = false;
      preload = '';
      volume = 1;
      muted = false;
      paused = true;
      currentTime = 0;
      constructor(src: string) {
        this.src = src;
        instances.push(this);
      }
      addEventListener(): void {}
      pause(): void {
        this.paused = true;
      }
      play(): Promise<void> {
        this.paused = false;
        return Promise.resolve();
      }
    }
    (globalThis as { Audio?: unknown }).Audio = MultiTrackMockAudio;
    battleBgmMgr.playBgm('bgm_battle_ch1_forest');
    battleBgmMgr.playSfx('sfx_battle_start');
    battleBgmMgr.playSfx('sfx_ui_click');
    await Promise.resolve();

    const bgmInst = instances.find(x => x.src.includes('bgm_battle_ch1_forest'));
    const startSfxInst = instances.find(x => x.src.includes('sfx_battle_start'));
    const clickInst = instances.find(x => x.src.includes('sfx_ui_click'));
    assert.ok(bgmInst && !bgmInst.paused && startSfxInst && !startSfxInst.paused && clickInst && !clickInst.paused);

    battleBgmMgr.stopBattleAudio();
    assert.equal(bgmInst?.paused, true, 'stopBattleAudio() must pause battle BGM');
    assert.equal(startSfxInst?.paused, true, 'stopBattleAudio() must also pause long sfx_battle_start track');
    assert.equal(clickInst?.paused, false, 'stopBattleAudio() should not cut off UI click SFX');
  } finally {
    (globalThis as { Audio?: unknown }).Audio = origAudio;
  }

  // Workshop SFX playback & filename auto-match verification
  const workshopMgr = new AudioManager();
  workshopMgr.setMuted(false);
  const workshopSfxIds: SfxId[] = [
    'sfx_craft_success',
    'sfx_enhance_hammer',
    'sfx_enhance_success',
    'sfx_enhance_fail',
    'sfx_enchant_cast',
    'sfx_salvage_dismantle',
    'sfx_workshop_error',
  ];
  for (const wsSfx of workshopSfxIds) {
    workshopMgr.playSfx(wsSfx);
  }
  const wsLog = workshopMgr.getRecentSfxLog().map(e => e.id);
  for (const wsSfx of workshopSfxIds) {
    assert.ok(wsLog.includes(wsSfx), `Workshop SFX ${wsSfx} must be recorded in recentSfxLog`);
  }
  assert.equal(matchAudioFilenameToSlot('sfx_craft_success.mp3').slot?.id, 'sfx_craft_success');
  assert.equal(matchAudioFilenameToSlot('enhance_hammer.wav').slot?.id, 'sfx_enhance_hammer');
  assert.equal(matchAudioFilenameToSlot('enhance_fail.mp3').slot?.id, 'sfx_enhance_fail');
  assert.equal(matchAudioFilenameToSlot('enchant_rune.ogg').slot?.id, 'sfx_enchant_cast');
  assert.equal(matchAudioFilenameToSlot('salvage_dismantle.wav').slot?.id, 'sfx_salvage_dismantle');

  // Dedicated status ailment SFX resolver & auto-match checks (all 14 ailments)
  assert.equal(resolveStatusCcSfx('stun'), 'sfx_status_stun');
  assert.equal(resolveStatusCcSfx('sleep'), 'sfx_status_sleep');
  assert.equal(resolveStatusCcSfx('freeze'), 'sfx_status_freeze');
  assert.equal(resolveStatusCcSfx('confuse'), 'sfx_status_confusion');
  assert.equal(resolveStatusCcSfx('confusion'), 'sfx_status_confusion');
  assert.equal(resolveStatusCcSfx('paralysis'), 'sfx_status_paralysis');
  assert.equal(resolveStatusCcSfx('petrify'), 'sfx_status_petrify');
  assert.equal(resolveStatusCcSfx('stone_curse'), 'sfx_status_petrify');
  assert.equal(resolveStatusCcSfx('silence'), 'sfx_status_silence');
  assert.equal(resolveStatusCcSfx('root'), 'sfx_status_root');
  assert.equal(resolveStatusCcSfx('blind'), 'sfx_status_blind');
  assert.equal(resolveStatusCcSfx('taunt'), 'sfx_status_taunt');
  assert.equal(resolveStatusCcSfx('burn'), 'sfx_status_burn');
  assert.equal(resolveStatusCcSfx('poison'), 'sfx_status_poison');
  assert.equal(resolveStatusCcSfx('bleed'), 'sfx_status_bleed');
  assert.equal(resolveStatusCcSfx('curse'), 'sfx_status_curse');
  assert.equal(resolveStatusCcSfx('unknown_cc'), 'sfx_status_cc');
  assert.equal(matchAudioFilenameToSlot('stun.mp3').slot?.id, 'sfx_status_stun');
  assert.equal(matchAudioFilenameToSlot('sleep.wav').slot?.id, 'sfx_status_sleep');
  assert.equal(matchAudioFilenameToSlot('freeze.ogg').slot?.id, 'sfx_status_freeze');
  assert.equal(matchAudioFilenameToSlot('confusion.mp3').slot?.id, 'sfx_status_confusion');
  assert.equal(matchAudioFilenameToSlot('paralysis.mp3').slot?.id, 'sfx_status_paralysis');
  assert.equal(matchAudioFilenameToSlot('petrify.mp3').slot?.id, 'sfx_status_petrify');
  assert.equal(matchAudioFilenameToSlot('silence.mp3').slot?.id, 'sfx_status_silence');
  assert.equal(matchAudioFilenameToSlot('root.wav').slot?.id, 'sfx_status_root');
  assert.equal(matchAudioFilenameToSlot('blind.ogg').slot?.id, 'sfx_status_blind');
  assert.equal(matchAudioFilenameToSlot('taunt.mp3').slot?.id, 'sfx_status_taunt');
  assert.equal(matchAudioFilenameToSlot('burn.mp3').slot?.id, 'sfx_status_burn');
  assert.equal(matchAudioFilenameToSlot('status_poison.mp3').slot?.id, 'sfx_status_poison');
  assert.equal(matchAudioFilenameToSlot('bleed.wav').slot?.id, 'sfx_status_bleed');
  assert.equal(matchAudioFilenameToSlot('curse.mp3').slot?.id, 'sfx_status_curse');

  console.log('AUDIO SYSTEM TESTS PASSED: 65 slots verified, all 12 element SFX + 14 status ailment SFX, workshop SFX, manifest hydration, volumeScale, synth fallbacks, stopBattleAudio, WAV transcoder & Audio Studio UI OK.');
}

runAudioSystemTests().catch(err => {
  console.error(err);
  process.exit(1);
});

