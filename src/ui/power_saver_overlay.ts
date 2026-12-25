import { saveManager } from '../engine/save_manager';
import { idleManager, formatIdleDurationMs } from '../engine/idle_manager';
import { audioManager } from '../engine/audio_manager';

const POWER_SAVER_HOST_ID = 'animalia-power-saver-overlay';
const AUTO_SLEEP_STORAGE_KEY = 'animalia_auto_power_saver_min';

export type AutoSleepMinutes = 0 | 1 | 3 | 5;

let powerSaverActive = false;
let startedAtMs = 0;
let statusTickTimer: number | null = null;
let driftTickCount = 0;
let autoWatcherInited = false;
let lastActivityAtMs = Date.now();
let autoWatcherTimer: number | null = null;
let wakeLockSentinel: { release?: () => Promise<void> } | null = null;

export function isPowerSaverActive(): boolean {
  return powerSaverActive;
}

export function getAutoPowerSaverMinutes(): AutoSleepMinutes {
  try {
    const raw = Number(window.localStorage.getItem(AUTO_SLEEP_STORAGE_KEY) || '0');
    if (raw === 1 || raw === 3 || raw === 5) return raw;
  } catch {
    // Ignore storage errors
  }
  return 0;
}

export function setAutoPowerSaverMinutes(mins: AutoSleepMinutes): void {
  try {
    window.localStorage.setItem(AUTO_SLEEP_STORAGE_KEY, String(mins));
  } catch {
    // Ignore storage errors
  }
  lastActivityAtMs = Date.now();
}

function requestWakeLockIfAvailable(): void {
  try {
    const nav = navigator as Navigator & {
      wakeLock?: { request?: (type: 'screen') => Promise<{ release?: () => Promise<void> }> };
    };
    if (nav.wakeLock?.request) {
      nav.wakeLock
        .request('screen')
        .then(sentinel => {
          wakeLockSentinel = sentinel;
        })
        .catch(() => {});
    }
  } catch {
    // Ignore unsupported browsers
  }
}

function releaseWakeLock(): void {
  try {
    if (wakeLockSentinel?.release) {
      wakeLockSentinel.release().catch(() => {});
    }
  } catch {
    // Ignore
  }
  wakeLockSentinel = null;
}

function readLiveStatusSnapshot(): {
  clockText: string;
  elapsedText: string;
  modeLine: string;
  detailLine: string;
  resourceLine: string;
} {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const clockText = `${hh}:${mm}`;
  const elapsedText = formatIdleDurationMs(Math.max(0, Date.now() - startedAtMs));

  const save = saveManager.getData();
  const idleSnap = idleManager.getSnapshot();
  const stageTitleEl = document.querySelector<HTMLElement>('.battle-top-hud .hud-stage-title');
  const roundValEl = document.getElementById('hud-round-val');
  const enemyValEl = document.getElementById('hud-enemy-val');
  const partyValEl = document.getElementById('hud-party-val');

  let modeLine = '🏕️ กำลังพักหน้าจอในเมือง (Idle Farming)';
  let detailLine = idleSnap.isUnlocked
    ? `แคมป์ Idle: 🪙 +${idleSnap.pendingGold.toLocaleString()} • ✨ +${idleSnap.pendingExp.toLocaleString()} EXP`
    : 'ระบบเกมยังทำงานปกติในพื้นหลังเพื่อประหยัดแบตเตอรี่';

  if (stageTitleEl && document.querySelector('.mmorpg-battle-container')) {
    const stageName = (stageTitleEl.textContent || 'กำลังต่อสู้').trim();
    const roundTxt = roundValEl?.textContent?.trim() || '-';
    const enemyTxt = enemyValEl?.textContent?.trim() || '-';
    const partyTxt = partyValEl?.textContent?.trim() || '-';
    modeLine = `⚔️ กำลังต่อสู้อัตโนมัติ: ${stageName}`;
    detailLine = `รอบ/เทิร์น: ${roundTxt}  •  ทีมเรา: ${partyTxt}  •  ศัตรูเหลือ: ${enemyTxt}`;
  }

  const resourceLine = `🪙 ทองในคลัง: ${(save.inventory.gold || 0).toLocaleString()}  •  💎 คริสตัล: ${(save.inventory.crystals || 0).toLocaleString()}`;

  return { clockText, elapsedText, modeLine, detailLine, resourceLine };
}

function updateOverlayDom(host: HTMLElement): void {
  const snap = readLiveStatusSnapshot();
  const clockEl = host.querySelector('#ps-clock-val');
  const elapsedEl = host.querySelector('#ps-elapsed-val');
  const modeEl = host.querySelector('#ps-mode-line');
  const detailEl = host.querySelector('#ps-detail-line');
  const resEl = host.querySelector('#ps-resource-line');

  if (clockEl) clockEl.textContent = snap.clockText;
  if (elapsedEl) elapsedEl.textContent = `พักหน้าจอแล้ว ${snap.elapsedText}`;
  if (modeEl) modeEl.textContent = snap.modeLine;
  if (detailEl) detailEl.textContent = snap.detailLine;
  if (resEl) resEl.textContent = snap.resourceLine;

  // Anti-burn-in subtle drift every ~30s (15 ticks × 2s)
  driftTickCount += 1;
  if (driftTickCount % 15 === 0) {
    const contentEl = host.querySelector<HTMLElement>('.ps-center-card');
    if (contentEl) {
      const dx = ((driftTickCount / 15) % 3 - 1) * 10;
      const dy = (((driftTickCount / 15) * 2) % 3 - 1) * 8;
      contentEl.style.transform = `translate(${dx}px, ${dy}px)`;
    }
  }
}

export function closePowerSaverMode(): void {
  if (!powerSaverActive) return;
  powerSaverActive = false;
  lastActivityAtMs = Date.now();
  if (statusTickTimer !== null) {
    window.clearInterval(statusTickTimer);
    statusTickTimer = null;
  }
  releaseWakeLock();
  document.body.classList.remove('is-power-saver-active');
  document.getElementById(POWER_SAVER_HOST_ID)?.remove();
}

export function openPowerSaverMode(): void {
  if (powerSaverActive) return;
  powerSaverActive = true;
  startedAtMs = Date.now();
  driftTickCount = 0;

  document.body.classList.add('is-power-saver-active');
  requestWakeLockIfAvailable();

  const existing = document.getElementById(POWER_SAVER_HOST_ID);
  if (existing) existing.remove();

  const host = document.createElement('div');
  host.id = POWER_SAVER_HOST_ID;
  host.className = 'power-saver-overlay';
  host.setAttribute('role', 'dialog');
  host.setAttribute('aria-modal', 'true');
  host.setAttribute('aria-label', 'โหมดพักหน้าจอประหยัดพลังงาน');

  const snap = readLiveStatusSnapshot();
  const autoMin = getAutoPowerSaverMinutes();

  host.innerHTML = `
    <div class="ps-center-card">
      <div class="ps-moon-badge">🌙 โหมดพักหน้าจอประหยัดพลังงาน (Power Saver)</div>
      <div class="ps-clock" id="ps-clock-val">${snap.clockText}</div>
      <div class="ps-elapsed" id="ps-elapsed-val">พักหน้าจอแล้ว ${snap.elapsedText}</div>

      <div class="ps-status-box">
        <div class="ps-mode-line" id="ps-mode-line">${snap.modeLine}</div>
        <div class="ps-detail-line" id="ps-detail-line">${snap.detailLine}</div>
        <div class="ps-resource-line" id="ps-resource-line">${snap.resourceLine}</div>
      </div>

      <div class="ps-unlock-wrap">
        <div class="ps-slide-track" id="ps-slide-track">
          <span class="ps-slide-label">🔓 เลื่อนขวา หรือ ดับเบิลคลิก เพื่อปลุกหน้าจอ</span>
          <input
            type="range"
            min="0"
            max="100"
            value="0"
            class="ps-slide-input"
            id="ps-slide-unlock"
            aria-label="เลื่อนเพื่อปลุกหน้าจอ"
          />
        </div>
        <button type="button" class="ps-quick-wake-btn" id="btn-ps-quick-wake">
          ☀️ แตะปลุกหน้าจอทันที (ESC)
        </button>
      </div>

      <div class="ps-auto-row">
        <span class="ps-auto-lbl">⏱️ พักหน้าจออัตโนมัติเมื่อไม่แตะจอ:</span>
        <div class="ps-auto-pills">
          ${([0, 1, 3, 5] as AutoSleepMinutes[])
            .map(
              m => `
            <button
              type="button"
              class="ps-auto-pill${autoMin === m ? ' is-active' : ''}"
              data-auto-min="${m}"
            >${m === 0 ? 'ปิด' : `${m} นาที`}</button>
          `
            )
            .join('')}
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(host);

  const slider = host.querySelector<HTMLInputElement>('#ps-slide-unlock');
  slider?.addEventListener('input', () => {
    const val = Number(slider.value || '0');
    if (val >= 88) {
      audioManager.playSfx('sfx_ui_click');
      closePowerSaverMode();
    }
  });
  slider?.addEventListener('change', () => {
    const val = Number(slider.value || '0');
    if (val < 88) {
      slider.value = '0';
    }
  });

  host.querySelector('#btn-ps-quick-wake')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    closePowerSaverMode();
  });

  host.addEventListener('dblclick', e => {
    const t = e.target as HTMLElement | null;
    if (t?.closest('.ps-auto-row')) return;
    audioManager.playSfx('sfx_ui_click');
    closePowerSaverMode();
  });

  host.querySelectorAll<HTMLButtonElement>('.ps-auto-pill').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const m = Number(btn.dataset.autoMin || '0') as AutoSleepMinutes;
      setAutoPowerSaverMinutes(m);
      host.querySelectorAll('.ps-auto-pill').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
    });
  });

  // อัปเดตข้อมูลแบบเบาบางทุก 2 วินาที (ประหยัด CPU/GPU สูงสุด)
  statusTickTimer = window.setInterval(() => {
    if (!powerSaverActive || !document.getElementById(POWER_SAVER_HOST_ID)) {
      closePowerSaverMode();
      return;
    }
    updateOverlayDom(host);
  }, 2000);
}

export function initAutoPowerSaverWatcher(): void {
  if (autoWatcherInited || typeof window === 'undefined') return;
  autoWatcherInited = true;
  lastActivityAtMs = Date.now();

  const markActivity = () => {
    if (!powerSaverActive) {
      lastActivityAtMs = Date.now();
    }
  };

  window.addEventListener('pointerdown', markActivity, { passive: true });
  window.addEventListener('keydown', e => {
    if (powerSaverActive && e.key === 'Escape') {
      closePowerSaverMode();
      return;
    }
    markActivity();
  });
  window.addEventListener('touchstart', markActivity, { passive: true });

  autoWatcherTimer = window.setInterval(() => {
    if (powerSaverActive) return;
    const autoMins = getAutoPowerSaverMinutes();
    if (autoMins <= 0) return;
    const idleMs = Date.now() - lastActivityAtMs;
    if (idleMs >= autoMins * 60_000) {
      openPowerSaverMode();
    }
  }, 5000);

  void autoWatcherTimer;
}
