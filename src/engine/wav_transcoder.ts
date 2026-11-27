/**
 * WAV Codec Inspector & Pure-TS Transcoder
 * แปลงไฟล์ WAV แบบบีบอัดยุคเก่าที่เบราว์เซอร์ยุคใหม่ไม่รองรับ
 * (Microsoft ADPCM fmt=2, IMA ADPCM fmt=17, mu-Law fmt=6, A-Law fmt=7, WAVE_FORMAT_EXTENSIBLE fmt=65534)
 * ให้เป็นมาตรฐาน Linear 16-bit PCM WAV (fmt=1) เพื่อให้เล่นได้ 100% บน Chrome / Safari / Firefox / Edge
 */

export interface WavTranscodeResult {
  buffer: Uint8Array;
  converted: boolean;
  originalFormat: number;
  formatLabel: string;
  sampleRate: number;
  channels: number;
}

const MS_ADPCM_ADAPTATION_TABLE = [
  230, 230, 230, 230, 307, 409, 512, 614,
  768, 614, 512, 409, 307, 230, 230, 230,
];

const MS_ADPCM_DEFAULT_COEFS: Array<[number, number]> = [
  [256, 0],
  [512, -256],
  [0, 0],
  [192, 64],
  [240, 0],
  [460, -208],
  [392, -232],
];

const IMA_INDEX_TABLE = [-1, -1, -1, -1, 2, 4, 6, 8, -1, -1, -1, -1, 2, 4, 6, 8];

const IMA_STEP_TABLE = [
  7, 8, 9, 10, 11, 12, 13, 14, 16, 17,
  19, 21, 23, 25, 28, 31, 34, 37, 41, 45,
  50, 55, 60, 66, 73, 80, 88, 97, 107, 118,
  130, 143, 157, 173, 190, 209, 230, 253, 279, 307,
  337, 371, 408, 449, 494, 544, 598, 658, 724, 796,
  876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066,
  2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358,
  5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899,
  15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767,
];

function clampInt16(v: number): number {
  if (v > 32767) return 32767;
  if (v < -32768) return -32768;
  return v | 0;
}

function readAscii(bytes: Uint8Array, offset: number, len: number): string {
  let out = '';
  for (let i = 0; i < len && offset + i < bytes.length; i++) {
    out += String.fromCharCode(bytes[offset + i]);
  }
  return out;
}

function encodePcm16Wav(samples: Int16Array, sampleRate: number, channels: number): Uint8Array {
  const dataBytes = samples.length * 2;
  const out = new Uint8Array(44 + dataBytes);
  const view = new DataView(out.buffer);

  // RIFF header
  out[0] = 0x52; out[1] = 0x49; out[2] = 0x46; out[3] = 0x46; // RIFF
  view.setUint32(4, 36 + dataBytes, true);
  out[8] = 0x57; out[9] = 0x41; out[10] = 0x56; out[11] = 0x45; // WAVE

  // fmt  chunk
  out[12] = 0x66; out[13] = 0x6d; out[14] = 0x74; out[15] = 0x20; // fmt 
  view.setUint32(16, 16, true); // PCM fmt chunk size
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, channels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true);

  // data chunk
  out[36] = 0x64; out[37] = 0x61; out[38] = 0x74; out[39] = 0x61; // data
  view.setUint32(40, dataBytes, true);

  for (let i = 0; i < samples.length; i++) {
    view.setInt16(44 + i * 2, samples[i], true);
  }
  return out;
}

function decodeMuLawSample(uVal: number): number {
  const inv = (~uVal) & 0xff;
  const sign = inv & 0x80;
  const exponent = (inv >> 4) & 0x07;
  const mantissa = inv & 0x0f;
  let sample = ((mantissa << 3) + 0x84) << exponent;
  sample -= 0x84;
  return clampInt16(sign ? -sample : sample);
}

function decodeALawSample(aVal: number): number {
  const toggled = aVal ^ 0x55;
  const sign = toggled & 0x80;
  const exponent = (toggled >> 4) & 0x07;
  let sample = toggled & 0x0f;
  if (exponent > 0) {
    sample = ((sample << 4) + 0x108) << (exponent - 1);
  } else {
    sample = (sample << 4) + 8;
  }
  return clampInt16(sign ? -sample : sample);
}

function decodeMsAdpcm(
  data: Uint8Array,
  dataView: DataView,
  fmtView: DataView,
  fmtOffset: number,
  fmtSize: number,
  channels: number,
  blockAlign: number,
  factSamples?: number
): Int16Array {
  const coefs: Array<[number, number]> = [];
  const numCoef = fmtSize >= 22 ? fmtView.getUint16(fmtOffset + 20, true) : 0;
  for (let i = 0; i < numCoef && 22 + i * 4 + 4 <= fmtSize; i++) {
    const coefPos = fmtOffset + 22 + i * 4;
    coefs.push([fmtView.getInt16(coefPos, true), fmtView.getInt16(coefPos + 2, true)]);
  }
  if (coefs.length === 0) {
    coefs.push(...MS_ADPCM_DEFAULT_COEFS);
  }

  const out: number[] = [];
  const safeBlockAlign = Math.max(7 * channels, blockAlign || 256);

  for (let blockStart = 0; blockStart + 7 * channels <= data.length; blockStart += safeBlockAlign) {
    const blockEnd = Math.min(data.length, blockStart + safeBlockAlign);
    let pos = blockStart;

    const predictor: number[] = new Array(channels);
    const delta: number[] = new Array(channels);
    const samp1: number[] = new Array(channels);
    const samp2: number[] = new Array(channels);

    for (let c = 0; c < channels; c++) {
      predictor[c] = data[pos++] % coefs.length;
    }
    for (let c = 0; c < channels; c++) {
      delta[c] = dataView.getInt16(pos, true);
      pos += 2;
    }
    for (let c = 0; c < channels; c++) {
      samp1[c] = dataView.getInt16(pos, true);
      pos += 2;
    }
    for (let c = 0; c < channels; c++) {
      samp2[c] = dataView.getInt16(pos, true);
      pos += 2;
    }

    // Initial two samples per channel in chronological order (samp2 then samp1)
    for (let c = 0; c < channels; c++) out.push(clampInt16(samp2[c]));
    for (let c = 0; c < channels; c++) out.push(clampInt16(samp1[c]));

    let ch = 0;
    while (pos < blockEnd) {
      const byte = data[pos++];
      const nibbles = [(byte >> 4) & 0x0f, byte & 0x0f];
      for (const n of nibbles) {
        const signedErr = n >= 8 ? n - 16 : n;
        const [coef1, coef2] = coefs[predictor[ch]];
        const pred = clampInt16(((samp1[ch] * coef1 + samp2[ch] * coef2) >> 8) + signedErr * delta[ch]);
        samp2[ch] = samp1[ch];
        samp1[ch] = pred;
        delta[ch] = Math.max(16, (MS_ADPCM_ADAPTATION_TABLE[n] * delta[ch]) >> 8);
        out.push(pred);
        ch = (ch + 1) % channels;
      }
    }
  }

  const maxLen = factSamples && factSamples > 0 ? Math.min(out.length, factSamples * channels) : out.length;
  return Int16Array.from(out.slice(0, maxLen));
}

function decodeImaNibble(nibble: number, state: { predictor: number; index: number }): number {
  const step = IMA_STEP_TABLE[state.index];
  let diff = step >> 3;
  if (nibble & 1) diff += step >> 2;
  if (nibble & 2) diff += step >> 1;
  if (nibble & 4) diff += step;
  if (nibble & 8) diff = -diff;

  state.predictor = clampInt16(state.predictor + diff);
  state.index = Math.max(0, Math.min(88, state.index + IMA_INDEX_TABLE[nibble]));
  return state.predictor;
}

function decodeImaAdpcm(
  data: Uint8Array,
  view: DataView,
  channels: number,
  blockAlign: number,
  factSamples?: number
): Int16Array {
  const out: number[] = [];
  const safeBlockAlign = Math.max(4 * channels, blockAlign || 256);

  for (let blockStart = 0; blockStart + 4 * channels <= data.length; blockStart += safeBlockAlign) {
    const blockEnd = Math.min(data.length, blockStart + safeBlockAlign);
    let pos = blockStart;

    const states = Array.from({ length: channels }, () => {
      const predictor = view.getInt16(pos, true);
      const index = Math.max(0, Math.min(88, data[pos + 2]));
      pos += 4;
      return { predictor, index };
    });

    for (let c = 0; c < channels; c++) {
      out.push(clampInt16(states[c].predictor));
    }

    if (channels === 1) {
      while (pos < blockEnd) {
        const b = data[pos++];
        out.push(decodeImaNibble(b & 0x0f, states[0]));
        out.push(decodeImaNibble((b >> 4) & 0x0f, states[0]));
      }
    } else {
      // WAV IMA stereo uses 4-byte (8 nibbles) interleaved chunks per channel
      while (pos + 4 * channels <= blockEnd) {
        const chSamples: number[][] = Array.from({ length: channels }, () => []);
        for (let c = 0; c < channels; c++) {
          for (let k = 0; k < 4; k++) {
            const b = data[pos++];
            chSamples[c].push(decodeImaNibble(b & 0x0f, states[c]));
            chSamples[c].push(decodeImaNibble((b >> 4) & 0x0f, states[c]));
          }
        }
        for (let s = 0; s < 8; s++) {
          for (let c = 0; c < channels; c++) {
            out.push(chSamples[c][s]);
          }
        }
      }
    }
  }

  const maxLen = factSamples && factSamples > 0 ? Math.min(out.length, factSamples * channels) : out.length;
  return Int16Array.from(out.slice(0, maxLen));
}

/**
 * ตรวจสอบไฟล์ WAV และแปลงรูปแบบที่ไม่รองรับบนเบราว์เซอร์ (เช่น MS-ADPCM, IMA-ADPCM, mu-Law, A-Law)
 * ให้เป็น Linear 16-bit PCM WAV มาตรฐานโดยอัตโนมัติ
 */
export function ensureBrowserPlayableWavBuffer(input: Uint8Array): WavTranscodeResult {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (
    bytes.length < 44 ||
    readAscii(bytes, 0, 4) !== 'RIFF' ||
    readAscii(bytes, 8, 4) !== 'WAVE'
  ) {
    return {
      buffer: bytes,
      converted: false,
      originalFormat: 0,
      formatLabel: 'non-riff',
      sampleRate: 0,
      channels: 0,
    };
  }

  const rootView = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let fmtOffset = -1;
  let fmtSize = 0;
  let dataOffset = -1;
  let dataSize = 0;
  let factSamples: number | undefined;

  let cursor = 12;
  while (cursor + 8 <= bytes.length) {
    const chunkId = readAscii(bytes, cursor, 4);
    const chunkSize = rootView.getUint32(cursor + 4, true);
    const payloadOffset = cursor + 8;
    const boundedSize = Math.min(chunkSize, Math.max(0, bytes.length - payloadOffset));

    if (chunkId === 'fmt ' && fmtOffset === -1) {
      fmtOffset = payloadOffset;
      fmtSize = boundedSize;
    } else if (chunkId === 'fact' && boundedSize >= 4) {
      factSamples = rootView.getUint32(payloadOffset, true);
    } else if (chunkId === 'data' && dataOffset === -1) {
      dataOffset = payloadOffset;
      dataSize = boundedSize;
    }

    cursor = payloadOffset + chunkSize + (chunkSize % 2);
  }

  if (fmtOffset < 0 || fmtSize < 16 || dataOffset < 0 || dataSize <= 0) {
    return {
      buffer: bytes,
      converted: false,
      originalFormat: 0,
      formatLabel: 'incomplete-wav',
      sampleRate: 0,
      channels: 0,
    };
  }

  let audioFormat = rootView.getUint16(fmtOffset, true);
  const channels = Math.max(1, rootView.getUint16(fmtOffset + 2, true));
  const sampleRate = Math.max(8000, rootView.getUint32(fmtOffset + 4, true));
  const blockAlign = rootView.getUint16(fmtOffset + 12, true);
  const bitsPerSample = rootView.getUint16(fmtOffset + 14, true);

  // Handle WAVE_FORMAT_EXTENSIBLE (0xFFFE)
  if (audioFormat === 0xfffe && fmtSize >= 26) {
    const subFormatTag = rootView.getUint16(fmtOffset + 24, true);
    if (subFormatTag === 1 || subFormatTag === 3) {
      audioFormat = subFormatTag;
    }
  }

  // Standard Linear PCM (1) or IEEE Float (3) are already natively supported by browsers
  if (audioFormat === 1 || audioFormat === 3) {
    return {
      buffer: bytes,
      converted: false,
      originalFormat: audioFormat,
      formatLabel: audioFormat === 1 ? `PCM-${bitsPerSample}bit` : `Float-${bitsPerSample}bit`,
      sampleRate,
      channels,
    };
  }

  const dataSlice = bytes.subarray(dataOffset, dataOffset + dataSize);
  const dataView = new DataView(dataSlice.buffer, dataSlice.byteOffset, dataSlice.byteLength);

  if (audioFormat === 2) {
    const pcm = decodeMsAdpcm(dataSlice, dataView, rootView, fmtOffset, fmtSize, channels, blockAlign, factSamples);
    return {
      buffer: encodePcm16Wav(pcm, sampleRate, channels),
      converted: true,
      originalFormat: 2,
      formatLabel: 'MS-ADPCM -> PCM-16bit',
      sampleRate,
      channels,
    };
  }

  if (audioFormat === 17) {
    const pcm = decodeImaAdpcm(dataSlice, dataView, channels, blockAlign, factSamples);
    return {
      buffer: encodePcm16Wav(pcm, sampleRate, channels),
      converted: true,
      originalFormat: 17,
      formatLabel: 'IMA-ADPCM -> PCM-16bit',
      sampleRate,
      channels,
    };
  }

  if (audioFormat === 6) {
    const pcm = new Int16Array(dataSlice.length);
    for (let i = 0; i < dataSlice.length; i++) {
      pcm[i] = decodeMuLawSample(dataSlice[i]);
    }
    return {
      buffer: encodePcm16Wav(pcm, sampleRate, channels),
      converted: true,
      originalFormat: 6,
      formatLabel: 'mu-Law -> PCM-16bit',
      sampleRate,
      channels,
    };
  }

  if (audioFormat === 7) {
    const pcm = new Int16Array(dataSlice.length);
    for (let i = 0; i < dataSlice.length; i++) {
      pcm[i] = decodeALawSample(dataSlice[i]);
    }
    return {
      buffer: encodePcm16Wav(pcm, sampleRate, channels),
      converted: true,
      originalFormat: 7,
      formatLabel: 'A-Law -> PCM-16bit',
      sampleRate,
      channels,
    };
  }

  return {
    buffer: bytes,
    converted: false,
    originalFormat: audioFormat,
    formatLabel: `unsupported-wav-fmt-${audioFormat}`,
    sampleRate,
    channels,
  };
}
