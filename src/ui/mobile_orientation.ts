/**
 * Mobile Smartphone Detection & Landscape-Only Portrait Guard (Phase 1)
 *
 * รับผิดชอบ:
 * 1. ตรวจจับว่าเป็นสมาร์ทโฟนจริง (Pointer coarse / Touch + ขนาดหน้าจอ) โดยไม่กระทบหน้าจอ Desktop/Tablet
 * 2. บังคับใช้งานแนวนอนบนสมาร์ทโฟนด้วย Portrait Guard Overlay เมื่อถือเครื่องในแนวตั้ง
 * 3. ปุ่มเสริมเข้าโหมดเต็มจอ + ล็อกแนวนอน (Fullscreen + screen.orientation.lock) สำหรับเบราว์เซอร์ที่รองรับ
 * 4. ติดคลาสสถานะบน document.body (`is-smartphone`, `is-mobile-landscape`, `is-mobile-portrait-locked`)
 */

import { showToast } from './toast';

export interface ViewportProbe {
  width: number;
  height: number;
  hasCoarsePointer: boolean;
  hasAnyCoarsePointer: boolean;
  maxTouchPoints: number;
  userAgent?: string;
}

export interface DeviceOrientationState {
  isSmartphone: boolean;
  isPortrait: boolean;
  isLandscape: boolean;
  shouldShowPortraitGuard: boolean;
  viewportWidth: number;
  viewportHeight: number;
  shortSide: number;
  longSide: number;
}

const GUARD_ELEMENT_ID = 'portrait-orientation-guard';

/**
 * คำนวณสถานะอุปกรณ์สมาร์ทโฟนและทิศทางหน้าจอจากค่า Viewport & Pointer
 */
export function detectDeviceOrientationState(probe: ViewportProbe): DeviceOrientationState {
  const width = Math.max(0, Math.round(probe.width || 0));
  const height = Math.max(0, Math.round(probe.height || 0));
  const shortSide = Math.min(width, height);
  const longSide = Math.max(width, height);

  const isTouchInput = probe.hasCoarsePointer || probe.hasAnyCoarsePointer || (probe.maxTouchPoints || 0) > 0;
  const ua = probe.userAgent || '';
  const isPhoneUserAgent = /iPhone|iPod|Windows Phone|Android.*Mobile|Mobile Safari/i.test(ua);

  // แยกสมาร์ทโฟนจริงออกจาก Tablet (shortSide >= 768) และหน้าต่าง Desktop ที่ถูกย่อ (ไม่ใช้ coarse pointer)
  const isSmartphoneSize = shortSide > 0 && shortSide <= 540 && longSide <= 1024;
  const isSmartphone = (isTouchInput && isSmartphoneSize) || (isPhoneUserAgent && shortSide > 0 && shortSide <= 600);

  const isPortrait = height > width;
  const isLandscape = width >= height;

  return {
    isSmartphone,
    isPortrait,
    isLandscape,
    shouldShowPortraitGuard: isSmartphone && isPortrait,
    viewportWidth: width,
    viewportHeight: height,
    shortSide,
    longSide,
  };
}

/**
 * อ่านค่า Viewport และความสามารถในการสัมผัสจาก Browser ปัจจุบัน
 */
export function readCurrentViewportProbe(): ViewportProbe {
  if (typeof window === 'undefined') {
    return {
      width: 1280,
      height: 720,
      hasCoarsePointer: false,
      hasAnyCoarsePointer: false,
      maxTouchPoints: 0,
      userAgent: '',
    };
  }

  const mm = typeof window.matchMedia === 'function' ? window.matchMedia.bind(window) : null;
  return {
    width: window.innerWidth || document.documentElement?.clientWidth || 0,
    height: window.innerHeight || document.documentElement?.clientHeight || 0,
    hasCoarsePointer: mm ? mm('(pointer: coarse)').matches : false,
    hasAnyCoarsePointer: mm ? mm('(any-pointer: coarse)').matches : false,
    maxTouchPoints: typeof navigator !== 'undefined' ? (navigator.maxTouchPoints || 0) : 0,
    userAgent: typeof navigator !== 'undefined' ? (navigator.userAgent || '') : '',
  };
}

/**
 * เรนเดอร์ HTML ของหน้าต่างแจ้งเตือนให้หมุนสมาร์ทโฟนเป็นแนวนอน
 */
export function renderPortraitGuardOverlayHtml(isVisible: boolean = true): string {
  return `
    <div
      id="${GUARD_ELEMENT_ID}"
      class="portrait-orientation-guard ${isVisible ? 'is-visible' : ''}"
      role="dialog"
      aria-modal="true"
      aria-label="กรุณาหมุนสมาร์ทโฟนเป็นแนวนอน"
      aria-hidden="${isVisible ? 'false' : 'true'}"
    >
      <div class="portrait-guard-card">
        <div class="guard-phone-stage" aria-hidden="true">
          <div class="guard-phone-rotate-icon">
            <span class="guard-phone-screen">🐾</span>
          </div>
          <span class="guard-rotate-arrow">↻</span>
        </div>

        <h2 class="guard-title">กรุณาหมุนหน้าจอเป็นแนวนอน</h2>
        <p class="guard-desc">
          เกม <strong>Wild Heroes: Balance of Beasts</strong> สำหรับสมาร์ทโฟน
          รองรับการเล่นใน <strong>แนวนอน (Landscape)</strong> เท่านั้น
          เพื่อให้เห็นสนามรบ การ์ดสกิล และไอเทมได้อย่างครบถ้วน
        </p>

        <button type="button" class="btn btn-primary guard-landscape-btn" id="btn-lock-landscape-fullscreen">
          📱 เปิดโหมดเต็มจอแนวนอน
        </button>
        <p class="guard-tip">
          💡 หากหน้าจอไม่หมุนอัตโนมัติ กรุณาปิด "ล็อกแนวตั้ง" บนมือถือแล้วเอียงเครื่อง 90°
        </p>
      </div>
    </div>
  `;
}

/**
 * พยายามขอโหมด Fullscreen และล็อกหน้าจอเป็นแนวนอน (สำหรับเบราว์เซอร์ที่รองรับ)
 */
export async function requestLandscapeFullscreen(): Promise<boolean> {
  if (typeof document === 'undefined' || typeof window === 'undefined') return false;

  let locked = false;
  try {
    const docEl = document.documentElement as any;
    if (!document.fullscreenElement && typeof docEl?.requestFullscreen === 'function') {
      await docEl.requestFullscreen({ navigationUI: 'hide' }).catch(() => docEl.requestFullscreen());
    }
  } catch {
    // เบราว์เซอร์บางตัว (เช่น iOS Safari) ไม่รองรับ requestFullscreen บน documentElement
  }

  try {
    const orientation = (window.screen as any)?.orientation;
    if (typeof orientation?.lock === 'function') {
      await orientation.lock('landscape');
      locked = true;
    }
  } catch {
    locked = false;
  }

  return locked;
}

/**
 * อัปเดตคลาสบน body และสถานะ Overlay ให้สอดคล้องกับขนาดและทิศทางจอปัจจุบัน
 */
export function syncMobileOrientationUi(probe?: ViewportProbe): DeviceOrientationState {
  const state = detectDeviceOrientationState(probe || readCurrentViewportProbe());

  if (typeof document !== 'undefined' && document.body) {
    document.documentElement?.classList?.toggle('is-mobile-landscape-root', state.isSmartphone && state.isLandscape);
    document.body.classList.toggle('is-smartphone', state.isSmartphone);
    document.body.classList.toggle('is-mobile-landscape', state.isSmartphone && state.isLandscape);
    document.body.classList.toggle('is-mobile-portrait-locked', state.shouldShowPortraitGuard);

    let guardEl = document.getElementById(GUARD_ELEMENT_ID);
    if (!guardEl) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = renderPortraitGuardOverlayHtml(state.shouldShowPortraitGuard).trim();
      guardEl = wrapper.firstElementChild as HTMLElement | null;
      if (guardEl) {
        document.body.appendChild(guardEl);
        bindPortraitGuardEvents(guardEl);
      }
    }

    if (guardEl) {
      guardEl.classList.toggle('is-visible', state.shouldShowPortraitGuard);
      guardEl.setAttribute('aria-hidden', state.shouldShowPortraitGuard ? 'false' : 'true');
    }
  }

  return state;
}

function bindPortraitGuardEvents(guardEl: HTMLElement): void {
  const btn = guardEl.querySelector<HTMLButtonElement>('#btn-lock-landscape-fullscreen');
  btn?.addEventListener('click', async () => {
    const locked = await requestLandscapeFullscreen();
    const updated = syncMobileOrientationUi();
    if (!locked && updated.shouldShowPortraitGuard) {
      showToast('📱 กรุณาปลดล็อกการหมุนจอบนมือถือ แล้วตะแคงเครื่องเป็นแนวนอน', 'info');
    }
  });
}

/**
 * ติดตั้งตัวตรวจจับการหมุนหน้าจอแบบอัตโนมัติ (เรียกครั้งเดียวตอนเปิดแอป)
 */
export function installMobileOrientationGuard(): () => void {
  syncMobileOrientationUi();

  if (typeof window === 'undefined') {
    return () => {};
  }

  let rafId = 0;
  const handleResizeOrRotate = () => {
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
    }
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        syncMobileOrientationUi();
      });
    } else {
      syncMobileOrientationUi();
    }
  };

  window.addEventListener('resize', handleResizeOrRotate, { passive: true });
  window.addEventListener('orientationchange', handleResizeOrRotate, { passive: true });
  if (typeof document !== 'undefined') {
    document.addEventListener('fullscreenchange', handleResizeOrRotate, { passive: true });
  }
  const screenOri = (window.screen as any)?.orientation;
  if (typeof screenOri?.addEventListener === 'function') {
    screenOri.addEventListener('change', handleResizeOrRotate);
  }

  return () => {
    if (rafId && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
    }
    window.removeEventListener('resize', handleResizeOrRotate);
    window.removeEventListener('orientationchange', handleResizeOrRotate);
    if (typeof document !== 'undefined') {
      document.removeEventListener('fullscreenchange', handleResizeOrRotate);
    }
    if (typeof screenOri?.removeEventListener === 'function') {
      screenOri.removeEventListener('change', handleResizeOrRotate);
    }
  };
}
