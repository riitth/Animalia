import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';

/** Minimal valid 44-byte silent mono 8kHz 8-bit WAV PCM buffer */
function buildSilentWavBuffer(): Buffer {
  const buf = Buffer.alloc(45);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(37, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16); // PCM header size
  buf.writeUInt16LE(1, 20); // PCM format
  buf.writeUInt16LE(1, 22); // Mono
  buf.writeUInt32LE(8000, 24); // Sample rate
  buf.writeUInt32LE(8000, 28); // Byte rate
  buf.writeUInt16LE(1, 32); // Block align
  buf.writeUInt16LE(8, 34); // Bits per sample
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(1, 40);
  buf.writeUInt8(128, 44);
  return buf;
}

/** Minimal valid MS-ADPCM (format 2) mono 22050Hz WAV buffer */
function buildMsAdpcmWavBuffer(): Buffer {
  const blockAlign = 64;
  const fmtSize = 50;
  const buf = Buffer.alloc(12 + 8 + fmtSize + 8 + blockAlign);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(buf.length - 8, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(fmtSize, 16);
  buf.writeUInt16LE(2, 20); // MS-ADPCM
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(22050, 24);
  buf.writeUInt32LE(11100, 28);
  buf.writeUInt16LE(blockAlign, 32);
  buf.writeUInt16LE(4, 34);
  buf.writeUInt16LE(32, 36);
  buf.writeUInt16LE(116, 38);
  buf.writeUInt16LE(7, 40);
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
    buf.writeInt16LE(coeffs[i][0], 42 + i * 4);
    buf.writeInt16LE(coeffs[i][1], 44 + i * 4);
  }
  const dataOff = 12 + 8 + fmtSize;
  buf.write('data', dataOff, 'ascii');
  buf.writeUInt32LE(blockAlign, dataOff + 4);
  buf[dataOff + 8] = 0;
  buf.writeInt16LE(32, dataOff + 9);
  buf.writeInt16LE(200, dataOff + 11);
  buf.writeInt16LE(100, dataOff + 13);
  buf[dataOff + 15] = 0x31;
  return buf;
}

async function runAudioStudioE2E(): Promise<void> {
  const root = process.cwd();
  const manifestPath = path.resolve(root, 'src/engine/audio_manifest.json');
  const originalManifestRaw = fs.existsSync(manifestPath)
    ? fs.readFileSync(manifestPath, 'utf-8')
    : '{\n  "version": 1,\n  "tracks": {}\n}\n';

  const hadDistDir = fs.existsSync(path.resolve(root, 'dist'));
  const server = await createServer({
    root,
    server: {
      port: 0,
      host: '127.0.0.1',
      strictPort: false,
      hmr: false,
    },
    logLevel: 'silent',
  });

  await server.listen();
  const address = server.httpServer?.address();
  assert.ok(address && typeof address === 'object', 'Expected listening Vite HTTP server address');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const testSfxId = 'sfx_e2e_upload_tmp';
  const testBgmId = 'bgm_e2e_synth_tmp';

  try {
    // 1. Initial GET /api/audio-status
    const statusRes1 = await fetch(`${baseUrl}/api/audio-status`);
    assert.equal(statusRes1.status, 200);
    const statusJson1 = await statusRes1.json();
    assert.equal(statusJson1.ok, true);
    assert.equal(typeof statusJson1.manifestTracks, 'object');
    assert.ok(Array.isArray(statusJson1.diskFiles?.bgm));
    assert.ok(Array.isArray(statusJson1.diskFiles?.sfx));

    // 2. Upload WAV to sfx_ui_click
    const wavBuf = buildSilentWavBuffer();
    const uploadRes1 = await fetch(`${baseUrl}/api/upload-audio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trackId: testSfxId,
        category: 'sfx',
        ext: 'wav',
        fileName: 'test_click_fx.wav',
        volumeScale: 0.9,
        dataBase64: wavBuf.toString('base64'),
      }),
    });
    assert.equal(uploadRes1.status, 200);
    const uploadJson1 = await uploadRes1.json();
    assert.equal(uploadJson1.ok, true);
    assert.equal(uploadJson1.entry.id, testSfxId);
    assert.equal(uploadJson1.entry.url, `/assets/audio/sfx/${testSfxId}.wav`);
    assert.equal(uploadJson1.entry.volumeScale, 0.9);
    assert.equal(uploadJson1.entry.sizeBytes, wavBuf.length);

    const publicWavPath = path.resolve(root, `public/assets/audio/sfx/${testSfxId}.wav`);
    assert.equal(fs.existsSync(publicWavPath), true, 'Uploaded WAV should exist in public/assets/audio/sfx');
    if (hadDistDir) {
      const distWavPath = path.resolve(root, `dist/assets/audio/sfx/${testSfxId}.wav`);
      assert.equal(fs.existsSync(distWavPath), true, 'Uploaded WAV should also sync to dist/assets/audio/sfx');
    }

    // 3. Static serve check via Vite HTTP server
    const servedRes = await fetch(`${baseUrl}/assets/audio/sfx/${testSfxId}.wav`);
    assert.equal(servedRes.status, 200);
    const servedBuf = Buffer.from(await servedRes.arrayBuffer());
    assert.equal(Buffer.compare(servedBuf, wavBuf), 0, 'Served static WAV bytes must match uploaded buffer');

    // 3b. Upload compressed MS-ADPCM WAV -> server must auto-transcode to browser-playable 16-bit PCM WAV
    const adpcmWavBuf = buildMsAdpcmWavBuffer();
    const uploadAdpcmRes = await fetch(`${baseUrl}/api/upload-audio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trackId: testSfxId,
        category: 'sfx',
        ext: 'wav',
        fileName: 'legacy_msadpcm.wav',
        volumeScale: 0.9,
        dataBase64: adpcmWavBuf.toString('base64'),
      }),
    });
    assert.equal(uploadAdpcmRes.status, 200);
    const uploadAdpcmJson = await uploadAdpcmRes.json();
    assert.equal(uploadAdpcmJson.ok, true);
    assert.equal(uploadAdpcmJson.transcodedFrom, 'MS-ADPCM -> PCM-16bit');

    const servedAdpcmRes = await fetch(`${baseUrl}/assets/audio/sfx/${testSfxId}.wav`);
    assert.equal(servedAdpcmRes.status, 200);
    const servedAdpcmBytes = Buffer.from(await servedAdpcmRes.arrayBuffer());
    assert.equal(servedAdpcmBytes.readUInt16LE(20), 1, 'Served transcoded WAV must be Linear PCM (1)');
    assert.equal(servedAdpcmBytes.readUInt16LE(34), 16, 'Served transcoded WAV must be 16-bit PCM');

    // 4. Re-upload MP3 to same slot -> should clean up stale .wav
    const dummyMp3 = Buffer.from('ID3DUMMYMP3DATA', 'utf-8');
    const uploadRes2 = await fetch(`${baseUrl}/api/upload-audio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trackId: testSfxId,
        category: 'sfx',
        ext: 'mp3',
        fileName: 'replaced_click.mp3',
        dataBase64: `data:audio/mpeg;base64,${dummyMp3.toString('base64')}`,
      }),
    });
    assert.equal(uploadRes2.status, 200);
    const uploadJson2 = await uploadRes2.json();
    assert.equal(uploadJson2.entry.ext, 'mp3');
    assert.equal(uploadJson2.entry.volumeScale, 0.9, 'Existing volumeScale should be preserved when omitted');
    assert.equal(fs.existsSync(publicWavPath), false, 'Old .wav file must be deleted when replaced with .mp3');
    const publicMp3Path = path.resolve(root, `public/assets/audio/sfx/${testSfxId}.mp3`);
    assert.equal(fs.existsSync(publicMp3Path), true);

    // 5. Update volumeScale via /api/update-audio-meta (clamped to max 1.5)
    const metaRes1 = await fetch(`${baseUrl}/api/update-audio-meta`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trackId: testSfxId, volumeScale: 1.35 }),
    });
    assert.equal(metaRes1.status, 200);
    const metaJson1 = await metaRes1.json();
    assert.equal(metaJson1.entry.volumeScale, 1.35);

    // 6. Synth-only volumeScale update on non-uploaded BGM slot
    const metaRes2 = await fetch(`${baseUrl}/api/update-audio-meta`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trackId: testBgmId, volumeScale: 2.5 }),
    });
    assert.equal(metaRes2.status, 200);
    const metaJson2 = await metaRes2.json();
    assert.equal(metaJson2.entry.volumeScale, 1.5, 'volumeScale above 1.5 must clamp to 1.5');
    assert.equal(metaJson2.entry.url, '', 'Synth-only meta override must keep empty url');

    // 7. Validation failure checks
    const badTrackRes = await fetch(`${baseUrl}/api/upload-audio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trackId: '../bad-path',
        category: 'sfx',
        ext: 'mp3',
        dataBase64: dummyMp3.toString('base64'),
      }),
    });
    assert.equal(badTrackRes.status, 400);

    const badExtRes = await fetch(`${baseUrl}/api/upload-audio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trackId: testSfxId,
        category: 'sfx',
        ext: 'exe',
        dataBase64: dummyMp3.toString('base64'),
      }),
    });
    assert.equal(badExtRes.status, 400);

    // 8. Delete uploaded audio & synth override cleanly
    const delRes1 = await fetch(`${baseUrl}/api/delete-audio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trackId: testSfxId, category: 'sfx' }),
    });
    assert.equal(delRes1.status, 200);
    const delJson1 = await delRes1.json();
    assert.equal(delJson1.ok, true);
    assert.equal(delJson1.deletedId, testSfxId);
    assert.equal(fs.existsSync(publicMp3Path), false, 'Deleted MP3 must be removed from disk');
    if (hadDistDir) {
      const distMp3Path = path.resolve(root, `dist/assets/audio/sfx/${testSfxId}.mp3`);
      assert.equal(fs.existsSync(distMp3Path), false, 'Deleted MP3 must also be removed from dist');
    }

    const delRes2 = await fetch(`${baseUrl}/api/delete-audio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trackId: testBgmId, category: 'bgm' }),
    });
    assert.equal(delRes2.status, 200);

    // Confirm final audio status has no leftover test entries
    const finalStatusRes = await fetch(`${baseUrl}/api/audio-status`);
    const finalStatusJson = await finalStatusRes.json();
    assert.equal(finalStatusJson.manifestTracks[testSfxId], undefined);
    assert.equal(finalStatusJson.manifestTracks[testBgmId], undefined);

    console.log(
      'AUDIO STUDIO E2E API TESTS PASSED: upload, static serve, ext replacement, volumeScale clamp, validation, and delete verified!'
    );
  } finally {
    await server.close();
    // Clean up any leftover test files and restore original manifest verbatim
    for (const ext of ['wav', 'mp3', 'ogg', 'm4a', 'webm']) {
      for (const dir of [
        path.resolve(root, 'public/assets/audio/sfx'),
        path.resolve(root, 'dist/assets/audio/sfx'),
      ]) {
        const candidate = path.join(dir, `${testSfxId}.${ext}`);
        if (fs.existsSync(candidate)) {
          fs.unlinkSync(candidate);
        }
      }
    }
    fs.writeFileSync(manifestPath, originalManifestRaw, 'utf-8');
  }
}

runAudioStudioE2E().catch(err => {
  console.error(err);
  process.exit(1);
});

