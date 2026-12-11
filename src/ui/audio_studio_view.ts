/**
 * Audio Studio View (ขั้นที่ 2)
 * ศูนย์จัดการไฟล์เสียง (BGM & SFX) แบบครบวงจร:
 * - ดูภาพรวมสล็อตเสียงทั้งหมด 110 ช่อง (51 BGM: บทที่ 1–20 + ฉากต่อสู้ 1–20 + บอส/PvP/Sandbox + ไม้กายสิทธิ์ และ 59 SFX)
 * - Drag & Drop หรือเลือกหลายไฟล์พร้อมระบบจับคู่ชื่อไฟล์อัตโนมัติ (Batch Auto-Match)
 * - อัปโหลดรายช่อง, ลบไฟล์กลับไปใช้ Synth, ทดสอบฟังเทียบ A/B (Custom vs WebAudio Synth)
 * - ปรับสมดุลระดับความดังรายแทร็ก (0% - 150%) และบันทึกลง audio_manifest.json ผ่าน Vite API
 */

import {
  ALL_AUDIO_SLOTS,
  AUDIO_SLOT_MAP,
  audioManager,
  type AudioManifestEntry,
  type AudioSlotGroup,
  type AudioSlotInfo,
  type BgmTrackId,
  type SfxId,
} from '../engine/audio_manager';
import { openAudioSettingsModal } from './audio_control_modal';
import { showToast } from './toast';

export type AudioStudioFilterCategory = 'all' | 'bgm' | 'sfx';
export type AudioStudioFilterStatus = 'all' | 'custom' | 'synth';
export type AudioMatchConfidence = 'exact' | 'keyword' | 'manual' | 'unmatched';

export interface AudioBatchQueueItem {
  uid: string;
  file: File;
  fileName: string;
  ext: string;
  sizeBytes: number;
  matchedSlotId: (BgmTrackId | SfxId) | '';
  confidence: AudioMatchConfidence;
  status: 'pending' | 'uploading' | 'done' | 'error';
  errorMsg?: string;
}

export interface AudioStudioScrollState {
  pageScrollY: number;
  containerScrollTop: number;
}

const ALLOWED_AUDIO_EXTS = new Set(['mp3', 'ogg', 'wav', 'm4a', 'webm']);
const MAX_AUDIO_FILE_BYTES = 24 * 1024 * 1024;

const audioStudioState = {
  searchQuery: '',
  selectedCategory: 'all' as AudioStudioFilterCategory,
  selectedGroup: 'all' as AudioSlotGroup | 'all',
  selectedStatus: 'all' as AudioStudioFilterStatus,
  batchQueue: [] as AudioBatchQueueItem[],
  isBatchUploading: false,
  isStatusSyncing: false,
  hasSyncedOnce: false,
};

const audioScrollState: AudioStudioScrollState = {
  pageScrollY: 0,
  containerScrollTop: 0,
};

function escapeHtml(raw: string): string {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readPageScrollY(): number {
  if (typeof window === 'undefined') return 0;
  return Math.max(0, window.scrollY || window.pageYOffset || document.documentElement?.scrollTop || 0);
}

function writePageScrollY(top: number): void {
  if (typeof window === 'undefined') return;
  if (typeof window.scrollTo === 'function') {
    window.scrollTo({ top, behavior: 'auto' });
  }
  if (document.documentElement) {
    document.documentElement.scrollTop = top;
  }
}

/** บันทึกตำแหน่ง scroll ของหน้า Audio Studio ก่อน re-render */
export function captureAudioStudioScrollState(contentEl: HTMLElement | null | undefined): AudioStudioScrollState {
  audioScrollState.pageScrollY = readPageScrollY();
  audioScrollState.containerScrollTop = contentEl ? Math.max(0, contentEl.scrollTop || 0) : 0;
  return { ...audioScrollState };
}

/** คืนตำแหน่ง scroll ของหน้า Audio Studio หลัง re-render */
export function restoreAudioStudioScrollState(contentEl: HTMLElement | null | undefined): void {
  const apply = () => {
    if (contentEl && audioScrollState.containerScrollTop > 0) {
      contentEl.scrollTop = audioScrollState.containerScrollTop;
    }
    if (audioScrollState.pageScrollY > 0) {
      writePageScrollY(audioScrollState.pageScrollY);
    }
  };
  apply();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => apply());
  }
}

export function extractAudioExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx === -1) return '';
  return fileName.slice(idx + 1).trim().toLowerCase();
}

export function formatAudioFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * จับคู่ชื่อไฟล์เสียงกับสล็อตเสียงในเกมอัตโนมัติ (ใช้สำหรับ Batch Dropzone)
 */
export function matchAudioFilenameToSlot(fileName: string): {
  slot: AudioSlotInfo | null;
  confidence: AudioMatchConfidence;
} {
  const baseRaw = fileName.replace(/\.[^.]+$/, '').toLowerCase();
  const normalized = baseRaw
    .replace(/[\s.\-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '');

  if (!normalized) {
    return { slot: null, confidence: 'unmatched' };
  }

  // 1. Exact ID match or full ID contained in filename (prefer longest ID)
  const exactSorted = [...ALL_AUDIO_SLOTS].sort((a, b) => b.id.length - a.id.length);
  for (const slot of exactSorted) {
    if (normalized === slot.id || normalized.includes(slot.id)) {
      return { slot, confidence: 'exact' };
    }
  }

  // 2. Keyword & token match scoring
  const tokens = new Set(normalized.split('_').filter(Boolean));
  const hintsBgm = tokens.has('bgm') || normalized.startsWith('bgm_');
  const hintsSfx = tokens.has('sfx') || normalized.startsWith('sfx_');

  let bestSlot: AudioSlotInfo | null = null;
  let bestScore = 0;

  for (const slot of ALL_AUDIO_SLOTS) {
    let score = 0;

    // Prefix stripped ID match (e.g. "skill_fire" or "battle_ch1_forest")
    const shortId = slot.id.replace(/^(bgm_|sfx_)/, '');
    if (normalized === shortId) {
      score += 120;
    } else if (normalized.includes(shortId)) {
      score += 80 + shortId.length;
    }

    for (const kw of slot.keywords) {
      const kwNorm = kw.toLowerCase().replace(/[\s.\-]+/g, '_');
      if (normalized === kwNorm) {
        score = Math.max(score, 100 + kwNorm.length);
      } else if (tokens.has(kwNorm)) {
        score = Math.max(score, 65 + kwNorm.length);
      } else if (kwNorm.includes('_') && normalized.includes(kwNorm)) {
        score = Math.max(score, 70 + kwNorm.length);
      } else if (kwNorm.length >= 4 && normalized.includes(kwNorm)) {
        score = Math.max(score, 40 + kwNorm.length);
      }
    }

    if (score > 0) {
      if (hintsBgm && slot.kind === 'bgm') score += 15;
      if (hintsSfx && slot.kind === 'sfx') score += 15;
      if (hintsBgm && slot.kind === 'sfx') score -= 25;
      if (hintsSfx && slot.kind === 'bgm') score -= 25;
    }

    if (score > bestScore) {
      bestScore = score;
      bestSlot = slot;
    }
  }

  if (bestSlot && bestScore >= 40) {
    return { slot: bestSlot, confidence: 'keyword' };
  }
  return { slot: null, confidence: 'unmatched' };
}

function fileToBase64Payload(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์เสียงได้'));
    reader.readAsDataURL(file);
  });
}

/** ซิงก์สถานะไฟล์เสียงและ manifest จาก Vite dev server */
export async function syncAudioStatusFromServer(silent = true): Promise<boolean> {
  if (audioStudioState.isStatusSyncing) return false;
  audioStudioState.isStatusSyncing = true;
  try {
    const res = await fetch('/api/audio-status');
    if (!res.ok) {
      if (!silent) showToast('ไม่สามารถดึงสถานะไฟล์เสียงจากเซิร์ฟเวอร์ได้', 'error');
      return false;
    }
    const data = await res.json();
    if (data?.ok && data.manifestTracks && typeof data.manifestTracks === 'object') {
      audioManager.reloadManifestEntries(data.manifestTracks as Record<string, AudioManifestEntry>);
      audioStudioState.hasSyncedOnce = true;
      if (!silent) showToast('ซิงก์สถานะไฟล์เสียงจากเซิร์ฟเวอร์สำเร็จ', 'success');
      return true;
    }
    return false;
  } catch {
    if (!silent) showToast('เชื่อมต่อ API /api/audio-status ไม่สำเร็จ (ต้องรันผ่าน Vite dev)', 'error');
    return false;
  } finally {
    audioStudioState.isStatusSyncing = false;
  }
}

async function uploadSingleAudioToServer(trackId: BgmTrackId | SfxId, file: File): Promise<AudioManifestEntry> {
  const ext = extractAudioExtension(file.name);
  if (!ALLOWED_AUDIO_EXTS.has(ext)) {
    throw new Error(`นามสกุลไฟล์ .${ext || '?'} ไม่รองรับ (รองรับ mp3, ogg, wav, m4a, webm)`);
  }
  if (file.size > MAX_AUDIO_FILE_BYTES) {
    throw new Error(`ไฟล์ขนาด ${formatAudioFileSize(file.size)} ใหญ่เกิน 24 MB`);
  }

  const slotInfo = AUDIO_SLOT_MAP[trackId];
  const category = slotInfo?.kind || (trackId.startsWith('bgm_') ? 'bgm' : 'sfx');
  const dataBase64 = await fileToBase64Payload(file);
  const currentScale = audioManager.getTrackVolumeScale(trackId);

  const res = await fetch('/api/upload-audio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      trackId,
      category,
      ext,
      fileName: file.name,
      volumeScale: currentScale,
      dataBase64,
    }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.ok || !payload?.entry) {
    throw new Error(payload?.error || `HTTP ${res.status}`);
  }

  const entry = payload.entry as AudioManifestEntry;
  const cacheBustUrl = `${entry.url}?t=${Date.now()}`;
  audioManager.registerCustomTrack(trackId, cacheBustUrl, entry.volumeScale, {
    ...entry,
    url: cacheBustUrl,
  });

  // หากกำลังเล่น BGM สล็อตนี้อยู่ ให้รีสตาร์ทเป็นไฟล์ใหม่ทันที
  if (category === 'bgm' && audioManager.getCurrentBgmTrack() === trackId) {
    audioManager.playBgm(trackId, { forceRestart: true });
  }

  return entry;
}

async function updateTrackVolumeScaleOnServer(trackId: BgmTrackId | SfxId, volumeScale: number): Promise<void> {
  const res = await fetch('/api/update-audio-meta', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trackId, volumeScale }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.ok) {
    throw new Error(payload?.error || `HTTP ${res.status}`);
  }
}

async function deleteCustomAudioFromServer(trackId: BgmTrackId | SfxId): Promise<void> {
  const slotInfo = AUDIO_SLOT_MAP[trackId];
  const category = slotInfo?.kind || (trackId.startsWith('bgm_') ? 'bgm' : 'sfx');
  const res = await fetch('/api/delete-audio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trackId, category }),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok || !payload?.ok) {
    throw new Error(payload?.error || `HTTP ${res.status}`);
  }

  audioManager.unregisterCustomTrack(trackId);
  if (category === 'bgm' && audioManager.getCurrentBgmTrack() === trackId) {
    audioManager.playBgm(trackId, { forceRestart: true });
  }
}

function getFilteredSlots(): AudioSlotInfo[] {
  const q = audioStudioState.searchQuery.trim().toLowerCase();
  return ALL_AUDIO_SLOTS.filter(slot => {
    if (audioStudioState.selectedCategory !== 'all' && slot.kind !== audioStudioState.selectedCategory) {
      return false;
    }
    if (audioStudioState.selectedGroup !== 'all' && slot.group !== audioStudioState.selectedGroup) {
      return false;
    }
    const hasCustom = audioManager.hasCustomTrack(slot.id);
    if (audioStudioState.selectedStatus === 'custom' && !hasCustom) return false;
    if (audioStudioState.selectedStatus === 'synth' && hasCustom) return false;

    if (q) {
      const hitId = slot.id.toLowerCase().includes(q);
      const hitTitle = slot.title.toLowerCase().includes(q);
      const hitDesc = slot.description.toLowerCase().includes(q);
      const hitKw = slot.keywords.some(kw => kw.toLowerCase().includes(q));
      const metaFile = audioManager.getCustomTrackMeta(slot.id)?.fileName?.toLowerCase() || '';
      const hitFile = metaFile.includes(q);
      if (!hitId && !hitTitle && !hitDesc && !hitKw && !hitFile) return false;
    }
    return true;
  });
}

function buildSlotSelectOptionsHtml(selectedId: string): string {
  const groups = new Map<string, { label: string; slots: AudioSlotInfo[] }>();
  for (const slot of ALL_AUDIO_SLOTS) {
    if (!groups.has(slot.group)) {
      groups.set(slot.group, { label: slot.groupLabel, slots: [] });
    }
    groups.get(slot.group)!.slots.push(slot);
  }

  let html = `<option value="" ${!selectedId ? 'selected' : ''}>-- เลือกสล็อตเสียงเป้าหมาย --</option>`;
  for (const grp of groups.values()) {
    html += `<optgroup label="${escapeHtml(grp.label)}">`;
    for (const slot of grp.slots) {
      const sel = slot.id === selectedId ? 'selected' : '';
      const badge = audioManager.hasCustomTrack(slot.id) ? ' [มีไฟล์แล้ว]' : '';
      html += `<option value="${slot.id}" ${sel}>${escapeHtml(slot.title)} (${slot.id})${badge}</option>`;
    }
    html += `</optgroup>`;
  }
  return html;
}

export function renderAudioBatchQueueHtml(): string {
  if (audioStudioState.batchQueue.length === 0) return '';

  const readyCount = audioStudioState.batchQueue.filter(
    item => item.matchedSlotId && item.status !== 'done'
  ).length;
  const unmatchedCount = audioStudioState.batchQueue.filter(item => !item.matchedSlotId).length;

  const rowsHtml = audioStudioState.batchQueue
    .map(item => {
      let badgeHtml = '';
      if (item.status === 'done') {
        badgeHtml = '<span class="audio-match-badge is-done">✓ อัปโหลดแล้ว</span>';
      } else if (item.status === 'uploading') {
        badgeHtml = '<span class="audio-match-badge is-keyword">⏳ กำลังอัปโหลด</span>';
      } else if (item.status === 'error') {
        badgeHtml = `<span class="audio-match-badge is-error" title="${escapeHtml(item.errorMsg || '')}">⚠ ผิดพลาด</span>`;
      } else if (item.confidence === 'exact') {
        badgeHtml = '<span class="audio-match-badge is-exact">🎯 ตรงรหัส</span>';
      } else if (item.confidence === 'keyword') {
        badgeHtml = '<span class="audio-match-badge is-keyword">✨ จับคู่อัตโนมัติ</span>';
      } else if (item.confidence === 'manual' && item.matchedSlotId) {
        badgeHtml = '<span class="audio-match-badge is-manual">📌 เลือกเอง</span>';
      } else {
        badgeHtml = '<span class="audio-match-badge is-unmatched">❓ ยังไม่จับคู่</span>';
      }

      return `
        <div class="audio-batch-row status-${item.status}" data-batch-uid="${item.uid}">
          <div class="batch-file-info">
            <div class="batch-file-name" title="${escapeHtml(item.fileName)}">
              🎵 ${escapeHtml(item.fileName)}
            </div>
            <div class="batch-file-meta">
              <span>.${escapeHtml(item.ext)}</span>
              <span>•</span>
              <span>${formatAudioFileSize(item.sizeBytes)}</span>
              ${item.errorMsg ? `<span class="batch-err-inline">• ${escapeHtml(item.errorMsg)}</span>` : ''}
            </div>
          </div>
          <div class="batch-arrow" aria-hidden="true">➔</div>
          <div class="batch-target-wrap">
            ${badgeHtml}
            <select
              class="studio-select batch-slot-select"
              data-batch-uid="${item.uid}"
              ${audioStudioState.isBatchUploading ? 'disabled' : ''}
            >
              ${buildSlotSelectOptionsHtml(item.matchedSlotId)}
            </select>
          </div>
          <button
            type="button"
            class="btn-batch-remove"
            data-remove-batch-uid="${item.uid}"
            title="นำออกจากคิว"
            ${audioStudioState.isBatchUploading ? 'disabled' : ''}
          >✕</button>
        </div>
      `;
    })
    .join('');

  return `
    <div class="audio-batch-queue-box">
      <div class="audio-batch-queue-header">
        <div>
          <strong>📦 คิวเตรียมอัปโหลด (${audioStudioState.batchQueue.length} ไฟล์)</strong>
          <span class="batch-summary-sub">
            จับคู่สำเร็จ ${readyCount} ไฟล์${unmatchedCount > 0 ? ` • รอเลือกสล็อต ${unmatchedCount} ไฟล์` : ''}
          </span>
        </div>
        <div class="batch-queue-actions">
          <button
            type="button"
            class="btn btn-sm btn-outline"
            id="btn-clear-audio-batch"
            ${audioStudioState.isBatchUploading ? 'disabled' : ''}
          >
            🧹 ล้างคิว
          </button>
          <button
            type="button"
            class="btn btn-sm btn-primary"
            id="btn-commit-audio-batch"
            ${readyCount === 0 || audioStudioState.isBatchUploading ? 'disabled' : ''}
          >
            ${audioStudioState.isBatchUploading ? '⏳ กำลังอัปโหลด...' : `🚀 อัปโหลดที่จับคู่แล้ว (${readyCount} ไฟล์)`}
          </button>
        </div>
      </div>
      <div class="audio-batch-list">
        ${rowsHtml}
      </div>
    </div>
  `;
}

function renderAudioSlotCardHtml(slot: AudioSlotInfo): string {
  const hasCustom = audioManager.hasCustomTrack(slot.id);
  const meta = audioManager.getCustomTrackMeta(slot.id);
  const scale = audioManager.getTrackVolumeScale(slot.id);
  const scalePct = Math.round(scale * 100);
  const isBgm = slot.kind === 'bgm';
  const isPlayingThisBgm = isBgm && audioManager.getCurrentBgmTrack() === slot.id;

  const statusDot = hasCustom
    ? `<span class="audio-row-status is-custom" title="Custom: ${escapeHtml(meta?.fileName || slot.id)}${meta?.sizeBytes ? ` (${formatAudioFileSize(meta.sizeBytes)})` : ''}">🟢 ${escapeHtml((meta?.ext || 'AUD').toUpperCase())}</span>`
    : `<span class="audio-row-status is-synth" title="ใช้เสียงสังเคราะห์ Web Audio เดิม">⚙️ Synth</span>`;

  return `
    <div
      class="audio-slot-row ${hasCustom ? 'has-custom' : 'is-synth'} ${isPlayingThisBgm ? 'is-playing-bgm' : ''}"
      data-audio-slot-card="${slot.id}"
      title="${escapeHtml(slot.description)} (ลากไฟล์มาวางเพื่ออัปโหลดได้)"
    >
      <div class="audio-row-info">
        <span class="audio-kind-chip kind-${slot.kind}">${isBgm ? 'BGM' : 'SFX'}</span>
        <span class="audio-row-title">${escapeHtml(slot.title)}</span>
        <code class="audio-slot-code">${slot.id}</code>
        ${statusDot}
      </div>

      <div class="audio-row-controls">
        <div class="audio-row-play-group">
          <button
            type="button"
            class="btn-audio-mini ${isPlayingThisBgm ? 'is-playing' : ''}"
            data-play-active="${slot.id}"
            title="${isPlayingThisBgm ? 'หยุดเล่น' : hasCustom ? 'ฟังไฟล์ Custom' : 'ทดสอบฟังเสียง'}"
          >${isPlayingThisBgm ? '⏹️' : '▶️'}</button>
          <button
            type="button"
            class="btn-audio-mini is-synth-btn"
            data-play-synth="${slot.id}"
            title="ฟังเทียบเสียง Synth เดิม (A/B)"
          >🎹</button>
        </div>

        <div class="audio-row-vol-group">
          <input
            type="range"
            id="rng-scale-${slot.id}"
            class="audio-range-input audio-slot-scale-range audio-row-range"
            data-scale-track="${slot.id}"
            min="0"
            max="150"
            step="5"
            value="${scalePct}"
            title="ความดังแทร็ก (0%–150%)"
          />
          <button
            type="button"
            class="btn-scale-reset audio-row-vol-pct"
            id="lbl-scale-${slot.id}"
            data-reset-scale="${slot.id}"
            title="คลิกเพื่อรีเซ็ตความดังเป็น 100%"
          >${scalePct}%</button>
        </div>

        <div class="audio-row-file-group">
          <label class="btn-audio-mini is-upload" title="${hasCustom ? 'เปลี่ยนไฟล์เสียง' : 'อัปโหลดไฟล์เสียง'} (mp3/ogg/wav/m4a/webm)">
            📁
            <input
              type="file"
              class="audio-slot-file-input"
              data-upload-track="${slot.id}"
              accept=".mp3,.ogg,.wav,.m4a,.webm,audio/*"
              style="display:none;"
            />
          </label>
          ${
            hasCustom
              ? `<button type="button" class="btn-audio-mini is-delete" data-delete-track="${slot.id}" title="ลบไฟล์ Custom กลับไปใช้ Synth">🗑️</button>`
              : `<span class="audio-row-del-spacer" aria-hidden="true"></span>`
          }
        </div>
      </div>
    </div>
  `;
}

export function renderAudioSlotsGridHtml(): string {
  const filtered = getFilteredSlots();
  if (filtered.length === 0) {
    return `
      <div class="studio-empty-state audio-empty-state compact-empty">
        <span>🔍 ไม่พบรายการเสียงที่ตรงกับเงื่อนไข</span>
        <button type="button" class="btn btn-xs btn-outline" id="btn-reset-audio-filters">🔄 รีเซ็ตตัวกรอง</button>
      </div>
    `;
  }

  const groups: Array<{ id: AudioSlotGroup; label: string; slots: AudioSlotInfo[] }> = [];
  const groupIndexMap = new Map<AudioSlotGroup, number>();

  for (const slot of filtered) {
    let idx = groupIndexMap.get(slot.group);
    if (idx === undefined) {
      idx = groups.length;
      groupIndexMap.set(slot.group, idx);
      groups.push({ id: slot.group, label: slot.groupLabel, slots: [] });
    }
    groups[idx].slots.push(slot);
  }

  return groups
    .map(grp => {
      const customInGrp = grp.slots.filter(s => audioManager.hasCustomTrack(s.id)).length;
      return `
        <section class="audio-slot-group-section is-compact-list" data-audio-group="${grp.id}">
          <div class="audio-group-header is-compact">
            <h3 class="audio-group-title">${escapeHtml(grp.label)}</h3>
            <span class="audio-group-counter">${customInGrp}/${grp.slots.length}</span>
          </div>
          <div class="audio-slots-list">
            ${grp.slots.map(renderAudioSlotCardHtml).join('')}
          </div>
        </section>
      `;
    })
    .join('');
}

/**
 * สร้าง HTML หลักของหน้าศูนย์จัดการเสียง (Audio Studio — Compact Sidebar + Dense List)
 */
export function renderAudioStudioViewHtml(): string {
  const totalSlots = ALL_AUDIO_SLOTS.length;
  const counts = audioManager.getCustomTrackCount();
  const pct = totalSlots > 0 ? Math.round((counts.total / totalSlots) * 100) : 0;
  const bgmTotal = ALL_AUDIO_SLOTS.filter(s => s.kind === 'bgm').length;
  const sfxTotal = totalSlots - bgmTotal;

  const uniqueGroups: Array<{ id: AudioSlotGroup; label: string; count: number; custom: number }> = [];
  const grpMap = new Map<AudioSlotGroup, { id: AudioSlotGroup; label: string; count: number; custom: number }>();
  for (const s of ALL_AUDIO_SLOTS) {
    let g = grpMap.get(s.group);
    if (!g) {
      g = { id: s.group, label: s.groupLabel, count: 0, custom: 0 };
      grpMap.set(s.group, g);
      uniqueGroups.push(g);
    }
    g.count++;
    if (audioManager.hasCustomTrack(s.id)) g.custom++;
  }

  const isAllActive = audioStudioState.selectedCategory === 'all' && audioStudioState.selectedGroup === 'all';
  const isBgmActive = audioStudioState.selectedCategory === 'bgm' && audioStudioState.selectedGroup === 'all';
  const isSfxActive = audioStudioState.selectedCategory === 'sfx' && audioStudioState.selectedGroup === 'all';

  return `
    <div class="audio-studio-container is-compact-studio">
      <!-- SLIM TOP BAR + DRAG-DROP IMPORT -->
      <div class="audio-compact-topbar" id="audio-batch-dropzone">
        <div class="audio-topbar-left">
          <span class="audio-topbar-title">🎧 ศูนย์จัดการเสียง</span>
          <span class="audio-topbar-stat" title="Custom ${counts.total}/${totalSlots} (${pct}%)">
            🎵 ${counts.total}/${totalSlots} <strong>(${pct}%)</strong>
          </span>
          <div class="audio-topbar-progress">
            <div class="studio-progress-fill" style="width:${pct}%;"></div>
          </div>
        </div>

        <div class="audio-topbar-actions">
          <label class="btn btn-xs btn-primary audio-topbar-import" title="ลากไฟล์เสียงหลายไฟล์มาวางบนแถบนี้หรือกดเลือกเพื่อจับคู่อัตโนมัติ">
            📥 นำเข้าหลายไฟล์
            <input
              type="file"
              id="audio-batch-file-input"
              multiple
              accept=".mp3,.ogg,.wav,.m4a,.webm,audio/*"
              style="display:none;"
            />
          </label>
          <button type="button" class="btn btn-xs btn-outline" id="btn-audio-stop-bgm" title="หยุดเพลง BGM">⏹️ หยุด BGM</button>
          <button type="button" class="btn btn-xs btn-outline" id="btn-audio-sync-status" title="ซิงก์ไฟล์เสียงจากดิสก์">🔄 ซิงก์</button>
          <button type="button" class="btn btn-xs btn-outline" id="btn-audio-open-mixer" title="ตั้งค่าเสียงหลัก (Master/BGM/SFX)">🔊 Mixer</button>
        </div>
      </div>

      <!-- BATCH QUEUE (แสดงเฉพาะเมื่อมีไฟล์ในคิว) -->
      <div id="audio-batch-queue-container">
        ${renderAudioBatchQueueHtml()}
      </div>

      <!-- 2-COLUMN COMPACT WORKSPACE: LEFT SIDEBAR MENU + RIGHT COMPACT LIST -->
      <div class="audio-studio-workspace">
        <!-- LEFT SIDEBAR: CATEGORY & GROUP MENU -->
        <aside class="audio-studio-sidebar" role="tablist" aria-label="หมวดหมู่เสียง">
          <button type="button" class="audio-side-btn ${isAllActive ? 'active' : ''}" data-audio-nav="cat:all">
            <span class="asb-label">📋 ทั้งหมด</span>
            <span class="asb-badge">${counts.total}/${totalSlots}</span>
          </button>
          <div class="audio-side-split">
            <button type="button" class="audio-side-btn is-half ${isBgmActive ? 'active' : ''}" data-audio-nav="cat:bgm">
              <span class="asb-label">🎼 BGM</span>
              <span class="asb-badge">${counts.bgm}/${bgmTotal}</span>
            </button>
            <button type="button" class="audio-side-btn is-half ${isSfxActive ? 'active' : ''}" data-audio-nav="cat:sfx">
              <span class="asb-label">🔊 SFX</span>
              <span class="asb-badge">${counts.sfx}/${sfxTotal}</span>
            </button>
          </div>

          <div class="audio-side-divider">หมวดย่อย</div>

          <div class="audio-side-groups">
            ${uniqueGroups
              .map(g => {
                const isActive = audioStudioState.selectedGroup === g.id;
                return `
                  <button
                    type="button"
                    class="audio-side-btn is-group ${isActive ? 'active' : ''}"
                    data-audio-nav="grp:${g.id}"
                    title="${escapeHtml(g.label)}"
                  >
                    <span class="asb-label">${escapeHtml(g.label)}</span>
                    <span class="asb-badge">${g.custom}/${g.count}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </aside>

        <!-- RIGHT PANEL: SLIM FILTER + COMPACT AUDIO LIST -->
        <div class="audio-studio-main">
          <div class="audio-main-filterbar">
            <div class="audio-compact-search">
              <span class="search-icon">🔍</span>
              <input
                type="text"
                id="audio-studio-search"
                class="studio-input"
                placeholder="ค้นหาชื่อเสียง / รหัส (เช่น bgm_, sfx_hit)..."
                value="${escapeHtml(audioStudioState.searchQuery)}"
              />
              ${
                audioStudioState.searchQuery
                  ? `<button type="button" class="btn-clear-search" id="btn-clear-audio-search" title="ล้างคำค้นหา">✕</button>`
                  : ''
              }
            </div>

            <select id="audio-status-select" class="studio-select audio-compact-select" aria-label="กรองสถานะไฟล์">
              <option value="all" ${audioStudioState.selectedStatus === 'all' ? 'selected' : ''}>ทุกสถานะ</option>
              <option value="custom" ${audioStudioState.selectedStatus === 'custom' ? 'selected' : ''}>🟢 Custom</option>
              <option value="synth" ${audioStudioState.selectedStatus === 'synth' ? 'selected' : ''}>⚙️ Synth</option>
            </select>
          </div>

          <div id="audio-studio-slots-container" class="audio-studio-list-scroll">
            ${renderAudioSlotsGridHtml()}
          </div>
        </div>
      </div>
    </div>
  `;
}

function enqueueBatchAudioFiles(files: FileList | File[]): { added: number; matched: number; skipped: number } {
  let added = 0;
  let matched = 0;
  let skipped = 0;
  const usedSlots = new Set<string>(
    audioStudioState.batchQueue.map(q => q.matchedSlotId).filter(Boolean)
  );

  for (const file of Array.from(files)) {
    const ext = extractAudioExtension(file.name);
    if (!ALLOWED_AUDIO_EXTS.has(ext) || file.size > MAX_AUDIO_FILE_BYTES) {
      skipped++;
      continue;
    }
    const { slot, confidence } = matchAudioFilenameToSlot(file.name);
    let assignedId: (BgmTrackId | SfxId) | '' = '';
    let assignedConf: AudioMatchConfidence = 'unmatched';
    if (slot && !usedSlots.has(slot.id)) {
      assignedId = slot.id;
      assignedConf = confidence;
      usedSlots.add(slot.id);
      matched++;
    }

    audioStudioState.batchQueue.push({
      uid: `aq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      file,
      fileName: file.name,
      ext,
      sizeBytes: file.size,
      matchedSlotId: assignedId,
      confidence: assignedConf,
      status: 'pending',
    });
    added++;
  }

  return { added, matched, skipped };
}

/**
 * ผูก Event Handlers ทั้งหมดของ Audio Studio View
 */
export function bindAudioStudioEvents(container: HTMLElement, onStateChanged: () => void): void {
  const reRenderSlotsOnly = () => {
    const slotsEl = container.querySelector<HTMLElement>('#audio-studio-slots-container');
    if (slotsEl) {
      slotsEl.innerHTML = renderAudioSlotsGridHtml();
      bindDynamicSlotEvents();
    }
  };

  const reRenderBatchQueueOnly = () => {
    const queueEl = container.querySelector<HTMLElement>('#audio-batch-queue-container');
    if (queueEl) {
      queueEl.innerHTML = renderAudioBatchQueueHtml();
      bindBatchQueueEvents();
    }
  };

  // Sync status once on first mount
  if (!audioStudioState.hasSyncedOnce) {
    void syncAudioStatusFromServer(true).then(updated => {
      if (updated && container.isConnected) {
        reRenderSlotsOnly();
      }
    });
  }

  // Header quickbar actions
  container.querySelector('#btn-audio-stop-bgm')?.addEventListener('click', () => {
    audioManager.stopBgm();
    reRenderSlotsOnly();
    showToast('หยุดเล่นเพลง BGM แล้ว', 'info');
  });

  container.querySelector('#btn-audio-sync-status')?.addEventListener('click', async () => {
    const ok = await syncAudioStatusFromServer(false);
    if (ok) {
      onStateChanged();
    }
  });

  container.querySelector('#btn-audio-open-mixer')?.addEventListener('click', () => {
    openAudioSettingsModal();
  });

  // Search & filter controls
  const searchInput = container.querySelector<HTMLInputElement>('#audio-studio-search');
  searchInput?.addEventListener('input', () => {
    audioStudioState.searchQuery = searchInput.value;
    const clearBtn = container.querySelector<HTMLElement>('#btn-clear-audio-search');
    if (audioStudioState.searchQuery && !clearBtn) {
      onStateChanged();
      const restored = container.querySelector<HTMLInputElement>('#audio-studio-search');
      if (restored) {
        restored.focus();
        const len = restored.value.length;
        restored.setSelectionRange(len, len);
      }
      return;
    }
    if (!audioStudioState.searchQuery && clearBtn) {
      clearBtn.remove();
    }
    reRenderSlotsOnly();
  });

  container.querySelector('#btn-clear-audio-search')?.addEventListener('click', () => {
    audioStudioState.searchQuery = '';
    onStateChanged();
  });

  // Left sidebar category/group navigation
  container.querySelectorAll<HTMLButtonElement>('[data-audio-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      const nav = btn.dataset.audioNav || '';
      if (nav.startsWith('cat:')) {
        const cat = nav.slice(4) as AudioStudioFilterCategory;
        audioStudioState.selectedCategory = cat;
        audioStudioState.selectedGroup = 'all';
      } else if (nav.startsWith('grp:')) {
        const grp = nav.slice(4) as AudioSlotGroup;
        audioStudioState.selectedCategory = 'all';
        audioStudioState.selectedGroup = grp;
      }
      container.querySelectorAll<HTMLButtonElement>('[data-audio-nav]').forEach(b => {
        b.classList.toggle('active', b === btn);
      });
      reRenderSlotsOnly();
    });
  });

  container.querySelector<HTMLSelectElement>('#audio-status-select')?.addEventListener('change', e => {
    const val = (e.currentTarget as HTMLSelectElement).value as AudioStudioFilterStatus;
    audioStudioState.selectedStatus = val || 'all';
    reRenderSlotsOnly();
  });

  // Batch Dropzone
  const batchDropzone = container.querySelector<HTMLElement>('#audio-batch-dropzone');
  const batchInput = container.querySelector<HTMLInputElement>('#audio-batch-file-input');

  const handleBatchIncoming = (files: FileList | null | undefined) => {
    if (!files || files.length === 0) return;
    const summary = enqueueBatchAudioFiles(files);
    if (summary.added === 0 && summary.skipped > 0) {
      showToast('ไม่พบไฟล์เสียงที่รองรับ (.mp3, .ogg, .wav, .m4a, .webm และไม่เกิน 24MB)', 'error');
      return;
    }
    if (summary.added > 0) {
      const skipNote = summary.skipped > 0 ? ` (ข้าม ${summary.skipped} ไฟล์ที่ไม่รองรับ)` : '';
      showToast(`เพิ่ม ${summary.added} ไฟล์ • จับคู่อัตโนมัติได้ ${summary.matched} สล็อต${skipNote}`, 'info');
      reRenderBatchQueueOnly();
    }
  };

  batchInput?.addEventListener('change', () => {
    handleBatchIncoming(batchInput.files);
    batchInput.value = '';
  });

  if (batchDropzone) {
    batchDropzone.addEventListener('dragover', e => {
      e.preventDefault();
      batchDropzone.classList.add('is-drag-over');
    });
    batchDropzone.addEventListener('dragleave', () => {
      batchDropzone.classList.remove('is-drag-over');
    });
    batchDropzone.addEventListener('drop', e => {
      e.preventDefault();
      batchDropzone.classList.remove('is-drag-over');
      handleBatchIncoming(e.dataTransfer?.files);
    });
  }

  function bindBatchQueueEvents(): void {
    container.querySelector('#btn-clear-audio-batch')?.addEventListener('click', () => {
      audioStudioState.batchQueue = [];
      reRenderBatchQueueOnly();
    });

    container.querySelectorAll<HTMLSelectElement>('.batch-slot-select').forEach(sel => {
      sel.addEventListener('change', () => {
        const uid = sel.dataset.batchUid;
        const item = audioStudioState.batchQueue.find(q => q.uid === uid);
        if (!item) return;
        item.matchedSlotId = (sel.value || '') as (BgmTrackId | SfxId) | '';
        item.confidence = item.matchedSlotId ? 'manual' : 'unmatched';
        if (item.status === 'error') {
          item.status = 'pending';
          item.errorMsg = undefined;
        }
        reRenderBatchQueueOnly();
      });
    });

    container.querySelectorAll<HTMLButtonElement>('[data-remove-batch-uid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const uid = btn.dataset.removeBatchUid;
        audioStudioState.batchQueue = audioStudioState.batchQueue.filter(q => q.uid !== uid);
        reRenderBatchQueueOnly();
      });
    });

    container.querySelector('#btn-commit-audio-batch')?.addEventListener('click', async () => {
      if (audioStudioState.isBatchUploading) return;
      const targets = audioStudioState.batchQueue.filter(q => q.matchedSlotId && q.status !== 'done');
      if (targets.length === 0) return;

      audioStudioState.isBatchUploading = true;
      reRenderBatchQueueOnly();

      let okCount = 0;
      let errCount = 0;

      for (const item of targets) {
        const slotId = item.matchedSlotId as BgmTrackId | SfxId;
        item.status = 'uploading';
        item.errorMsg = undefined;
        reRenderBatchQueueOnly();
        try {
          await uploadSingleAudioToServer(slotId, item.file);
          item.status = 'done';
          okCount++;
        } catch (err) {
          item.status = 'error';
          item.errorMsg = err instanceof Error ? err.message : String(err);
          errCount++;
        }
        reRenderBatchQueueOnly();
      }

      audioStudioState.isBatchUploading = false;
      // ลบเฉพาะรายการที่เสร็จแล้วเมื่อไม่มี error หรือคงรายการ error ไว้ให้แก้
      if (errCount === 0) {
        audioStudioState.batchQueue = audioStudioState.batchQueue.filter(q => q.status !== 'done');
        showToast(`อัปโหลดไฟล์เสียงสำเร็จทั้งหมด ${okCount} สล็อต!`, 'success');
      } else {
        showToast(`อัปโหลดสำเร็จ ${okCount} ไฟล์ • ผิดพลาด ${errCount} ไฟล์`, 'error');
      }

      onStateChanged();
    });
  }

  function bindDynamicSlotEvents(): void {
    container.querySelector('#btn-reset-audio-filters')?.addEventListener('click', () => {
      audioStudioState.searchQuery = '';
      audioStudioState.selectedCategory = 'all';
      audioStudioState.selectedGroup = 'all';
      audioStudioState.selectedStatus = 'all';
      onStateChanged();
    });

    // Play Active (Custom or Synth)
    container.querySelectorAll<HTMLButtonElement>('[data-play-active]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.playActive as BgmTrackId | SfxId;
        if (!id) return;
        audioManager.unlockAudioContext();
        const slot = AUDIO_SLOT_MAP[id];
        if (!slot) return;

        if (slot.kind === 'bgm') {
          const bgmId = id as BgmTrackId;
          if (audioManager.getCurrentBgmTrack() === bgmId) {
            audioManager.stopBgm();
          } else {
            audioManager.playBgm(bgmId, { forceRestart: true });
          }
          reRenderSlotsOnly();
        } else {
          audioManager.playSfx(id as SfxId);
        }
      });
    });

    // Play Synth-only Comparison (A/B test)
    container.querySelectorAll<HTMLButtonElement>('[data-play-synth]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.playSynth as BgmTrackId | SfxId;
        if (!id) return;
        audioManager.unlockAudioContext();
        const slot = AUDIO_SLOT_MAP[id];
        if (!slot) return;

        if (slot.kind === 'bgm') {
          audioManager.playSynthOnlyBgm(id as BgmTrackId);
          reRenderSlotsOnly();
        } else {
          audioManager.playSynthOnlySfx(id as SfxId);
        }
      });
    });

    // Per-track volume scale range sliders
    container.querySelectorAll<HTMLInputElement>('[data-scale-track]').forEach(rangeEl => {
      const trackId = rangeEl.dataset.scaleTrack as BgmTrackId | SfxId;
      if (!trackId) return;

      rangeEl.addEventListener('input', () => {
        const pct = Number(rangeEl.value);
        const clamped = audioManager.setTrackVolumeScale(trackId, pct / 100);
        const lbl = container.querySelector<HTMLElement>(`#lbl-scale-${trackId}`);
        if (lbl) lbl.textContent = `${Math.round(clamped * 100)}%`;
      });

      rangeEl.addEventListener('change', async () => {
        const pct = Number(rangeEl.value);
        const clamped = audioManager.setTrackVolumeScale(trackId, pct / 100);
        try {
          await updateTrackVolumeScaleOnServer(trackId, clamped);
        } catch (err) {
          showToast(
            `บันทึกความดังไม่สำเร็จ: ${err instanceof Error ? err.message : String(err)}`,
            'error'
          );
        }
      });
    });

    // Reset volume scale to 100%
    container.querySelectorAll<HTMLButtonElement>('[data-reset-scale]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const trackId = btn.dataset.resetScale as BgmTrackId | SfxId;
        if (!trackId) return;
        audioManager.setTrackVolumeScale(trackId, 1.0);
        const rangeEl = container.querySelector<HTMLInputElement>(`#rng-scale-${trackId}`);
        if (rangeEl) rangeEl.value = '100';
        const lbl = container.querySelector<HTMLElement>(`#lbl-scale-${trackId}`);
        if (lbl) lbl.textContent = '100%';
        try {
          await updateTrackVolumeScaleOnServer(trackId, 1.0);
          showToast(`รีเซ็ตความดัง ${trackId} เป็น 100% แล้ว`, 'info');
        } catch (err) {
          showToast(
            `บันทึกความดังไม่สำเร็จ: ${err instanceof Error ? err.message : String(err)}`,
            'error'
          );
        }
      });
    });

    // Single-slot file input upload
    container.querySelectorAll<HTMLInputElement>('[data-upload-track]').forEach(inputEl => {
      const trackId = inputEl.dataset.uploadTrack as BgmTrackId | SfxId;
      if (!trackId) return;

      inputEl.addEventListener('change', async () => {
        const file = inputEl.files?.[0];
        inputEl.value = '';
        if (!file) return;
        try {
          await uploadSingleAudioToServer(trackId, file);
          showToast(`อัปโหลดเสียงเข้าสู่ ${trackId} สำเร็จ!`, 'success');
          onStateChanged();
        } catch (err) {
          showToast(
            `อัปโหลดไม่สำเร็จ: ${err instanceof Error ? err.message : String(err)}`,
            'error'
          );
        }
      });
    });

    // Drag & drop directly onto an individual slot card
    container.querySelectorAll<HTMLElement>('[data-audio-slot-card]').forEach(cardEl => {
      const trackId = cardEl.dataset.audioSlotCard as BgmTrackId | SfxId;
      if (!trackId) return;

      cardEl.addEventListener('dragover', e => {
        e.preventDefault();
        cardEl.classList.add('is-card-drag-over');
      });
      cardEl.addEventListener('dragleave', () => {
        cardEl.classList.remove('is-card-drag-over');
      });
      cardEl.addEventListener('drop', async e => {
        e.preventDefault();
        cardEl.classList.remove('is-card-drag-over');
        const file = e.dataTransfer?.files?.[0];
        if (!file) return;
        try {
          await uploadSingleAudioToServer(trackId, file);
          showToast(`อัปโหลดเสียงเข้าสู่ ${trackId} สำเร็จ!`, 'success');
          onStateChanged();
        } catch (err) {
          showToast(
            `อัปโหลดไม่สำเร็จ: ${err instanceof Error ? err.message : String(err)}`,
            'error'
          );
        }
      });
    });

    // Delete custom file button
    container.querySelectorAll<HTMLButtonElement>('[data-delete-track]').forEach(btn => {
      const trackId = btn.dataset.deleteTrack as BgmTrackId | SfxId;
      if (!trackId) return;

      btn.addEventListener('click', async () => {
        try {
          await deleteCustomAudioFromServer(trackId);
          showToast(`ลบไฟล์ Custom ของ ${trackId} แล้ว (กลับไปใช้เสียง Synth)`, 'info');
          onStateChanged();
        } catch (err) {
          showToast(
            `ลบไฟล์ไม่สำเร็จ: ${err instanceof Error ? err.message : String(err)}`,
            'error'
          );
        }
      });
    });
  }

  bindBatchQueueEvents();
  bindDynamicSlotEvents();
}

