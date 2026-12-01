import { defineConfig, Plugin } from 'vite';
import fs from 'fs';
import path from 'path';
import { ensureBrowserPlayableWavBuffer } from './src/engine/wav_transcoder';

const rootDir = process.cwd();

function spriteStudioPlugin(): Plugin {
  return {
    name: 'sprite-studio-backend',
    handleHotUpdate({ file }) {
      // Prevent Vite full-page HMR reload when sprite upload appends to the manifest on disk;
      // the active client already registers sprites dynamically via registerDynamicPetSprite.
      if (file.replace(/\\/g, '/').endsWith('/src/ui/pet_sprites_manifest.json')) {
        return [];
      }
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || '';

        // API: Get sprite status on disk
        if (url.startsWith('/api/sprite-status') && req.method === 'GET') {
          try {
            const spritesDir = path.resolve(__dirname || process.cwd(), 'public/assets/sprites');
            const manifestPath = path.resolve(__dirname || process.cwd(), 'src/ui/pet_sprites_manifest.json');
            
            let manifest: string[] = [];
            if (fs.existsSync(manifestPath)) {
              try {
                const raw = fs.readFileSync(manifestPath, 'utf-8').replace(/^\uFEFF/, '');
                manifest = JSON.parse(raw);
              } catch (e: any) {
                console.error('Failed to parse manifest:', e);
                manifest = [];
              }
            } else {
              console.warn('Manifest path does not exist:', manifestPath);
            }

            const spritesStatus: Record<string, { idle: boolean; attack: boolean; hit: boolean }> = {};
            if (fs.existsSync(spritesDir)) {
              const entries = fs.readdirSync(spritesDir, { withFileTypes: true });
              for (const entry of entries) {
                if (entry.isDirectory()) {
                  const id = entry.name.toLowerCase();
                  const dir = path.join(spritesDir, entry.name);
                  spritesStatus[id] = {
                    idle: fs.existsSync(path.join(dir, `${id}_idle.png`)),
                    attack: fs.existsSync(path.join(dir, `${id}_attack.png`)),
                    hit: fs.existsSync(path.join(dir, `${id}_hit.png`)),
                  };
                }
              }
            }

            res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
            res.end(JSON.stringify({ success: true, sprites: spritesStatus, manifest }));
            return;
          } catch (err: any) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: err?.message || String(err) }));
            return;
          }
        }

        // API: Upload sprite (single or all poses)
        if (url.startsWith('/api/upload-sprite') && req.method === 'POST') {
          try {
            let body = '';
            req.on('data', chunk => {
              body += chunk;
            });

            req.on('end', () => {
              try {
                const data = JSON.parse(body);
                const { heroId, pose, dataUrl, poses } = data;

                if (!heroId || typeof heroId !== 'string') {
                  res.writeHead(400, { 'Content-Type': 'application/json' });
                  res.end(JSON.stringify({ success: false, error: 'Invalid heroId' }));
                  return;
                }

                const cleanId = heroId.trim().toLowerCase();
                const spritesBaseDir = path.resolve(rootDir, 'public/assets/sprites');
                const targetDir = path.join(spritesBaseDir, cleanId);

                if (!fs.existsSync(targetDir)) {
                  fs.mkdirSync(targetDir, { recursive: true });
                }

                const savedPoses: string[] = [];

                // Helper to save base64 to file
                const saveBase64Image = (targetPose: string, b64: string) => {
                  const match = b64.match(/^data:image\/[a-zA-Z+]+;base64,(.+)$/);
                  const base64Data = match ? match[1] : b64;
                  const buffer = Buffer.from(base64Data, 'base64');
                  const filePath = path.join(targetDir, `${cleanId}_${targetPose}.png`);
                  fs.writeFileSync(filePath, buffer);
                  savedPoses.push(targetPose);

                  // Also sync to dist if dist exists
                  const distDir = path.resolve(rootDir, 'dist/assets/sprites', cleanId);
                  if (fs.existsSync(path.resolve(rootDir, 'dist'))) {
                    if (!fs.existsSync(distDir)) {
                      fs.mkdirSync(distDir, { recursive: true });
                    }
                    fs.writeFileSync(path.join(distDir, `${cleanId}_${targetPose}.png`), buffer);
                  }
                };

                if (poses && typeof poses === 'object') {
                  for (const [p, img] of Object.entries(poses)) {
                    if (img && typeof img === 'string') {
                      saveBase64Image(p, img);
                    }
                  }
                } else if (pose && dataUrl) {
                  saveBase64Image(pose, dataUrl);
                }

                // Update manifest
                const manifestPath = path.resolve(rootDir, 'src/ui/pet_sprites_manifest.json');
                let manifest: string[] = [];
                if (fs.existsSync(manifestPath)) {
                  try {
                    const raw = fs.readFileSync(manifestPath, 'utf-8').replace(/^\uFEFF/, '');
                    manifest = JSON.parse(raw);
                  } catch (e) {
                    manifest = [];
                  }
                }

                if (!manifest.includes(cleanId)) {
                  manifest.push(cleanId);
                  manifest.sort();
                  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');
                }

                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({
                  success: true,
                  heroId: cleanId,
                  savedPoses,
                  manifestCount: manifest.length
                }));
              } catch (innerErr: any) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: innerErr?.message || String(innerErr) }));
              }
            });
            return;
          } catch (err: any) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: err?.message || String(err) }));
            return;
          }
        }

        // API: Upload custom item/accessory icon PNG directly to public/assets/icons/(resources|accessories)/
        if (url.startsWith('/api/upload-item-icon') && req.method === 'POST') {
          try {
            let body = '';
            req.on('data', chunk => {
              body += chunk;
            });
            req.on('end', () => {
              try {
                const parsed = JSON.parse(body || '{}');
                const category = parsed.category === 'accessories' ? 'accessories' : parsed.category === 'resources' ? 'resources' : null;
                const cleanId = typeof parsed.iconId === 'string' ? parsed.iconId.trim().toLowerCase() : '';
                const dataUrl = typeof parsed.dataUrl === 'string' ? parsed.dataUrl.trim() : '';

                if (!category || !/^[a-z0-9_]{2,64}$/.test(cleanId) || !dataUrl) {
                  res.writeHead(400, { 'Content-Type': 'application/json' });
                  res.end(JSON.stringify({ success: false, error: 'Invalid category, iconId, or dataUrl' }));
                  return;
                }

                const match = dataUrl.match(/^data:image\/[a-zA-Z0-9+.-]+;base64,(.+)$/);
                const base64Data = match ? match[1] : dataUrl;
                const buffer = Buffer.from(base64Data, 'base64');

                const targetDir = path.resolve(rootDir, 'public/assets/icons', category);
                if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
                const filePath = path.join(targetDir, `${cleanId}.png`);
                fs.writeFileSync(filePath, buffer);

                const distIconsDir = path.resolve(rootDir, 'dist/assets/icons', category);
                if (fs.existsSync(path.resolve(rootDir, 'dist'))) {
                  if (!fs.existsSync(distIconsDir)) fs.mkdirSync(distIconsDir, { recursive: true });
                  fs.writeFileSync(path.join(distIconsDir, `${cleanId}.png`), buffer);
                }

                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({
                  success: true,
                  url: `/assets/icons/${category}/${cleanId}.png`,
                  sizeBytes: buffer.length,
                }));
              } catch (innerErr: any) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: innerErr?.message || String(innerErr) }));
              }
            });
            return;
          } catch (err: any) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: err?.message || String(err) }));
            return;
          }
        }

        next();
      });
    },
  };
}

const AUDIO_ALLOWED_EXTS = new Set(['mp3', 'ogg', 'wav', 'm4a', 'webm']);
const AUDIO_TRACK_ID_RE = /^[a-z0-9_]{3,64}$/;

interface AudioManifestRecord {
  id: string;
  category: 'bgm' | 'sfx';
  url: string;
  fileName: string;
  ext: string;
  volumeScale: number;
  sizeBytes?: number;
  updatedAt?: string;
}

interface AudioManifestDisk {
  version: number;
  tracks: Record<string, AudioManifestRecord>;
}

function getAudioStudioPaths() {
  const root = process.cwd();
  return {
    root,
    publicBgmDir: path.resolve(root, 'public/assets/audio/bgm'),
    publicSfxDir: path.resolve(root, 'public/assets/audio/sfx'),
    distDir: path.resolve(root, 'dist'),
    distBgmDir: path.resolve(root, 'dist/assets/audio/bgm'),
    distSfxDir: path.resolve(root, 'dist/assets/audio/sfx'),
    manifestPath: path.resolve(root, 'src/engine/audio_manifest.json'),
  };
}

function readAudioManifestDisk(manifestPath: string): AudioManifestDisk {
  try {
    if (fs.existsSync(manifestPath)) {
      const raw = fs.readFileSync(manifestPath, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.tracks && typeof parsed.tracks === 'object') {
        return {
          version: typeof parsed.version === 'number' ? parsed.version : 1,
          tracks: parsed.tracks,
        };
      }
    }
  } catch {
    // Fallback to empty manifest if corrupted
  }
  return { version: 1, tracks: {} };
}

function writeAudioManifestDisk(manifestPath: string, manifest: AudioManifestDisk): void {
  const dir = path.dirname(manifestPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
}

function removeExistingAudioFiles(dir: string, trackId: string): void {
  if (!fs.existsSync(dir)) return;
  for (const ext of AUDIO_ALLOWED_EXTS) {
    const candidate = path.join(dir, `${trackId}.${ext}`);
    if (fs.existsSync(candidate)) {
      try {
        fs.unlinkSync(candidate);
      } catch {
        // Ignore individual unlink failures
      }
    }
  }
}

function scanAudioFilesInDir(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  try {
    return fs.readdirSync(dir).filter((file) => {
      const ext = path.extname(file).replace('.', '').toLowerCase();
      return AUDIO_ALLOWED_EXTS.has(ext);
    });
  } catch {
    return [];
  }
}

function sendAudioJson(res: { statusCode: number; setHeader: (k: string, v: string) => void; end: (s: string) => void }, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function readAudioRequestBody(req: NodeJS.ReadableStream, maxBytes = 25 * 1024 * 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > maxBytes) {
        reject(new Error('Audio payload exceeds maximum allowed size (25MB)'));
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', (err) => reject(err));
  });
}

function getAudioMimeType(ext: string): string {
  switch (ext) {
    case 'mp3':
      return 'audio/mpeg';
    case 'ogg':
      return 'audio/ogg';
    case 'wav':
      return 'audio/wav';
    case 'm4a':
      return 'audio/mp4';
    case 'webm':
      return 'audio/webm';
    default:
      return 'application/octet-stream';
  }
}

function clampAudioScale(val: unknown): number {
  const num = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(num)) return 1.0;
  return Math.round(Math.max(0, Math.min(1.5, num)) * 100) / 100;
}

function healLegacyWavOnDiskIfNeeded(
  filePath: string,
  distFilePath?: string,
  manifestPath?: string,
  trackId?: string
): boolean {
  if (!filePath.toLowerCase().endsWith('.wav') || !fs.existsSync(filePath)) {
    return false;
  }
  try {
    const raw = fs.readFileSync(filePath);
    const result = ensureBrowserPlayableWavBuffer(raw);
    if (!result.converted) {
      return false;
    }
    const nextBuf = Buffer.from(result.buffer);
    fs.writeFileSync(filePath, nextBuf);
    if (distFilePath && fs.existsSync(path.dirname(distFilePath))) {
      fs.writeFileSync(distFilePath, nextBuf);
    }
    if (manifestPath && trackId) {
      const manifest = readAudioManifestDisk(manifestPath);
      const existing = manifest.tracks[trackId];
      if (existing) {
        manifest.tracks[trackId] = {
          ...existing,
          sizeBytes: nextBuf.length,
          updatedAt: new Date().toISOString(),
        };
        writeAudioManifestDisk(manifestPath, manifest);
      }
    }
    return true;
  } catch {
    return false;
  }
}

function audioStudioPlugin(): Plugin {
  const invalidateAudioManifestModule = (server: { moduleGraph: { getModulesByFile: (f: string) => Set<any> | undefined; invalidateModule: (m: any) => void } }) => {
    const manifestPath = getAudioStudioPaths().manifestPath.replace(/\\/g, '/');
    const mods = server.moduleGraph.getModulesByFile(manifestPath);
    if (mods) {
      for (const mod of mods) {
        server.moduleGraph.invalidateModule(mod);
      }
    }
  };

  return {
    name: 'animalia-audio-studio-plugin',
    handleHotUpdate({ file, server }) {
      if (file.replace(/\\/g, '/').endsWith('/src/engine/audio_manifest.json')) {
        // Invalidate Vite's cached module so F5/new tabs always load fresh audio_manifest.json,
        // while returning [] so Audio Studio does not full-reload mid-upload.
        invalidateAudioManifestModule(server);
        return [];
      }
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0];

        // Serve /assets/audio/(bgm|sfx)/<track>.<ext> directly so newly uploaded files
        // work immediately in Vite 6 without waiting for publicDir cache or falling back to index.html
        const assetMatch = pathname.match(/^\/assets\/audio\/(bgm|sfx)\/([a-z0-9_]+)\.(mp3|ogg|wav|m4a|webm)$/i);
        if (assetMatch && (req.method === 'GET' || req.method === 'HEAD')) {
          const category = assetMatch[1].toLowerCase() as 'bgm' | 'sfx';
          const trackId = assetMatch[2];
          const ext = assetMatch[3].toLowerCase();
          const paths = getAudioStudioPaths();
          const targetDir = category === 'bgm' ? paths.publicBgmDir : paths.publicSfxDir;
          const filePath = path.join(targetDir, `${trackId}.${ext}`);
          if (!fs.existsSync(filePath)) {
            res.statusCode = 404;
            res.end('Audio file not found');
            return;
          }
          try {
            if (ext === 'wav') {
              const distDir = category === 'bgm' ? paths.distBgmDir : paths.distSfxDir;
              healLegacyWavOnDiskIfNeeded(
                filePath,
                fs.existsSync(paths.distDir) ? path.join(distDir, `${trackId}.wav`) : undefined,
                paths.manifestPath,
                trackId
              );
            }
            const stat = fs.statSync(filePath);
            const total = stat.size;
            const mime = getAudioMimeType(ext);
            res.setHeader('Content-Type', mime);
            res.setHeader('Accept-Ranges', 'bytes');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Last-Modified', stat.mtime.toUTCString());

            const rangeHeader = typeof req.headers?.range === 'string' ? req.headers.range : '';
            const rangeMatch = rangeHeader.match(/^bytes=(\d*)-(\d*)$/);
            if (rangeMatch) {
              const start = rangeMatch[1] ? Math.min(total - 1, Number(rangeMatch[1])) : 0;
              const end = rangeMatch[2] ? Math.min(total - 1, Number(rangeMatch[2])) : total - 1;
              if (start <= end && total > 0) {
                res.statusCode = 206;
                res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
                res.setHeader('Content-Length', String(end - start + 1));
                if (req.method === 'HEAD') {
                  res.end();
                  return;
                }
                fs.createReadStream(filePath, { start, end }).pipe(res);
                return;
              }
            }

            res.statusCode = 200;
            res.setHeader('Content-Length', String(total));
            if (req.method === 'HEAD') {
              res.end();
              return;
            }
            fs.createReadStream(filePath).pipe(res);
          } catch (err) {
            res.statusCode = 500;
            res.end(String(err));
          }
          return;
        }

        if (pathname === '/api/audio-status' && req.method === 'GET') {
          try {
            const paths = getAudioStudioPaths();
            for (const { dir, distDir } of [
              { dir: paths.publicBgmDir, distDir: paths.distBgmDir },
              { dir: paths.publicSfxDir, distDir: paths.distSfxDir },
            ]) {
              for (const file of scanAudioFilesInDir(dir)) {
                if (file.toLowerCase().endsWith('.wav')) {
                  const id = path.basename(file, path.extname(file));
                  healLegacyWavOnDiskIfNeeded(
                    path.join(dir, file),
                    fs.existsSync(paths.distDir) ? path.join(distDir, file) : undefined,
                    paths.manifestPath,
                    id
                  );
                }
              }
            }
            const manifest = readAudioManifestDisk(paths.manifestPath);
            sendAudioJson(res, 200, {
              ok: true,
              manifestTracks: manifest.tracks,
              diskFiles: {
                bgm: scanAudioFilesInDir(paths.publicBgmDir),
                sfx: scanAudioFilesInDir(paths.publicSfxDir),
              },
            });
          } catch (err) {
            sendAudioJson(res, 500, { ok: false, error: String(err) });
          }
          return;
        }

        if (pathname === '/api/upload-audio' && req.method === 'POST') {
          try {
            const rawBody = await readAudioRequestBody(req);
            const body = JSON.parse(rawBody || '{}');
            const trackId = typeof body.trackId === 'string' ? body.trackId.trim() : '';
            const category = body.category === 'bgm' || body.category === 'sfx' ? body.category : null;
            const cleanExt = typeof body.ext === 'string' ? body.ext.replace(/^\./, '').trim().toLowerCase() : '';
            const rawBase64 = typeof body.dataBase64 === 'string' ? body.dataBase64.trim() : '';

            if (!AUDIO_TRACK_ID_RE.test(trackId)) {
              sendAudioJson(res, 400, { ok: false, error: 'Invalid trackId format' });
              return;
            }
            if (!category) {
              sendAudioJson(res, 400, { ok: false, error: 'category must be bgm or sfx' });
              return;
            }
            if (!AUDIO_ALLOWED_EXTS.has(cleanExt)) {
              sendAudioJson(res, 400, { ok: false, error: `Unsupported audio extension: ${cleanExt}` });
              return;
            }

            const base64Payload = rawBase64.includes(',') ? rawBase64.split(',').pop() || '' : rawBase64;
            if (!base64Payload) {
              sendAudioJson(res, 400, { ok: false, error: 'Empty audio data' });
              return;
            }
            const decodedBuffer = Buffer.from(base64Payload, 'base64');
            if (decodedBuffer.length === 0) {
              sendAudioJson(res, 400, { ok: false, error: 'Decoded audio buffer is empty' });
              return;
            }

            let buffer: Buffer = decodedBuffer;
            let transcodedFrom: string | undefined;
            if (cleanExt === 'wav') {
              const wavResult = ensureBrowserPlayableWavBuffer(decodedBuffer);
              if (wavResult.converted) {
                buffer = Buffer.from(wavResult.buffer);
                transcodedFrom = wavResult.formatLabel;
              }
            }

            const paths = getAudioStudioPaths();
            const targetPublicDir = category === 'bgm' ? paths.publicBgmDir : paths.publicSfxDir;
            if (!fs.existsSync(targetPublicDir)) {
              fs.mkdirSync(targetPublicDir, { recursive: true });
            }
            removeExistingAudioFiles(targetPublicDir, trackId);

            const targetFileName = `${trackId}.${cleanExt}`;
            fs.writeFileSync(path.join(targetPublicDir, targetFileName), buffer);

            if (fs.existsSync(paths.distDir)) {
              const targetDistDir = category === 'bgm' ? paths.distBgmDir : paths.distSfxDir;
              if (!fs.existsSync(targetDistDir)) {
                fs.mkdirSync(targetDistDir, { recursive: true });
              }
              removeExistingAudioFiles(targetDistDir, trackId);
              fs.writeFileSync(path.join(targetDistDir, targetFileName), buffer);
            }

            const manifest = readAudioManifestDisk(paths.manifestPath);
            const existingScale = manifest.tracks[trackId]?.volumeScale;
            const resolvedScale =
              typeof body.volumeScale === 'number'
                ? clampAudioScale(body.volumeScale)
                : typeof existingScale === 'number'
                  ? clampAudioScale(existingScale)
                  : 1.0;

            const entry: AudioManifestRecord = {
              id: trackId,
              category,
              url: `/assets/audio/${category}/${targetFileName}`,
              fileName: typeof body.fileName === 'string' && body.fileName.trim() ? body.fileName.trim() : targetFileName,
              ext: cleanExt,
              volumeScale: resolvedScale,
              sizeBytes: buffer.length,
              updatedAt: new Date().toISOString(),
            };

            manifest.tracks[trackId] = entry;
            writeAudioManifestDisk(paths.manifestPath, manifest);
            invalidateAudioManifestModule(server);

            sendAudioJson(res, 200, {
              ok: true,
              entry,
              transcodedFrom,
              manifestTracks: manifest.tracks,
            });
          } catch (err) {
            sendAudioJson(res, 500, { ok: false, error: String(err) });
          }
          return;
        }

        if (pathname === '/api/update-audio-meta' && req.method === 'POST') {
          try {
            const rawBody = await readAudioRequestBody(req, 1024 * 1024);
            const body = JSON.parse(rawBody || '{}');
            const trackId = typeof body.trackId === 'string' ? body.trackId.trim() : '';
            if (!AUDIO_TRACK_ID_RE.test(trackId)) {
              sendAudioJson(res, 400, { ok: false, error: 'Invalid trackId format' });
              return;
            }
            const volumeScale = clampAudioScale(body.volumeScale);
            const paths = getAudioStudioPaths();
            const manifest = readAudioManifestDisk(paths.manifestPath);
            const existing = manifest.tracks[trackId];
            const category = existing?.category || (trackId.startsWith('bgm_') ? 'bgm' : 'sfx');

            const entry: AudioManifestRecord = existing
              ? {
                  ...existing,
                  volumeScale,
                  updatedAt: new Date().toISOString(),
                }
              : {
                  id: trackId,
                  category,
                  url: '',
                  fileName: '',
                  ext: '',
                  volumeScale,
                  updatedAt: new Date().toISOString(),
                };

            manifest.tracks[trackId] = entry;
            writeAudioManifestDisk(paths.manifestPath, manifest);
            invalidateAudioManifestModule(server);

            sendAudioJson(res, 200, {
              ok: true,
              entry,
              manifestTracks: manifest.tracks,
            });
          } catch (err) {
            sendAudioJson(res, 500, { ok: false, error: String(err) });
          }
          return;
        }

        if (pathname === '/api/delete-audio' && req.method === 'POST') {
          try {
            const rawBody = await readAudioRequestBody(req, 1024 * 1024);
            const body = JSON.parse(rawBody || '{}');
            const trackId = typeof body.trackId === 'string' ? body.trackId.trim() : '';
            if (!AUDIO_TRACK_ID_RE.test(trackId)) {
              sendAudioJson(res, 400, { ok: false, error: 'Invalid trackId format' });
              return;
            }

            const paths = getAudioStudioPaths();
            const manifest = readAudioManifestDisk(paths.manifestPath);
            const existingCategory =
              manifest.tracks[trackId]?.category ||
              (body.category === 'bgm' || body.category === 'sfx' ? body.category : null);

            if (!existingCategory || existingCategory === 'bgm') {
              removeExistingAudioFiles(paths.publicBgmDir, trackId);
              if (fs.existsSync(paths.distDir)) {
                removeExistingAudioFiles(paths.distBgmDir, trackId);
              }
            }
            if (!existingCategory || existingCategory === 'sfx') {
              removeExistingAudioFiles(paths.publicSfxDir, trackId);
              if (fs.existsSync(paths.distDir)) {
                removeExistingAudioFiles(paths.distSfxDir, trackId);
              }
            }

            delete manifest.tracks[trackId];
            writeAudioManifestDisk(paths.manifestPath, manifest);
            invalidateAudioManifestModule(server);

            sendAudioJson(res, 200, {
              ok: true,
              deletedId: trackId,
              manifestTracks: manifest.tracks,
            });
          } catch (err) {
            sendAudioJson(res, 500, { ok: false, error: String(err) });
          }
          return;
        }

        // API: Upload custom item/accessory icon PNG directly to public/assets/icons/(resources|accessories)/
        if (url.startsWith('/api/upload-item-icon') && req.method === 'POST') {
          try {
            let body = '';
            req.on('data', chunk => {
              body += chunk;
            });
            req.on('end', () => {
              try {
                const parsed = JSON.parse(body || '{}');
                const category = parsed.category === 'accessories' ? 'accessories' : parsed.category === 'resources' ? 'resources' : null;
                const cleanId = typeof parsed.iconId === 'string' ? parsed.iconId.trim().toLowerCase() : '';
                const dataUrl = typeof parsed.dataUrl === 'string' ? parsed.dataUrl.trim() : '';

                if (!category || !/^[a-z0-9_]{2,64}$/.test(cleanId) || !dataUrl) {
                  res.writeHead(400, { 'Content-Type': 'application/json' });
                  res.end(JSON.stringify({ success: false, error: 'Invalid category, iconId, or dataUrl' }));
                  return;
                }

                const match = dataUrl.match(/^data:image\/[a-zA-Z0-9+.-]+;base64,(.+)$/);
                const base64Data = match ? match[1] : dataUrl;
                const buffer = Buffer.from(base64Data, 'base64');

                const targetDir = path.resolve(rootDir, 'public/assets/icons', category);
                if (!fs.existsSync(targetDir)) fs.mkdirSync(targetDir, { recursive: true });
                const filePath = path.join(targetDir, `${cleanId}.png`);
                fs.writeFileSync(filePath, buffer);

                const distIconsDir = path.resolve(rootDir, 'dist/assets/icons', category);
                if (fs.existsSync(path.resolve(rootDir, 'dist'))) {
                  if (!fs.existsSync(distIconsDir)) fs.mkdirSync(distIconsDir, { recursive: true });
                  fs.writeFileSync(path.join(distIconsDir, `${cleanId}.png`), buffer);
                }

                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({
                  success: true,
                  url: `/assets/icons/${category}/${cleanId}.png`,
                  sizeBytes: buffer.length,
                }));
              } catch (innerErr: any) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: innerErr?.message || String(innerErr) }));
              }
            });
            return;
          } catch (err: any) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, error: err?.message || String(err) }));
            return;
          }
        }

        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [spriteStudioPlugin(), audioStudioPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(rootDir, 'index.html'),
        guide: path.resolve(rootDir, 'guide.html'),
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  }
});
