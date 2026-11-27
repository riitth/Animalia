/**
 * Test Suite: Smartphone Detection & Landscape-Only Portrait Guard (Phase 1)
 */

import {
  detectDeviceOrientationState,
  renderPortraitGuardOverlayHtml,
  syncMobileOrientationUi,
} from '../ui/mobile_orientation';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`  ❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบสมาร์ทโฟนแนวนอน Phase 1: Smartphone Detector & Portrait Guard ');
console.log('======================================================================\n');

// 1. ทดสอบสมาร์ทโฟนแนวตั้ง (ควรถูกตรวจพบและเปิด Portrait Guard)
console.log('【 1. ตรวจสอบการตรวจจับสมาร์ทโฟนแนวตั้ง (Portrait -> Lock) 】');
const iphonePortrait = detectDeviceOrientationState({
  width: 390,
  height: 844,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)',
});
assert(iphonePortrait.isSmartphone === true, 'iPhone 390x844 ถูกระบุเป็นสมาร์ทโฟน');
assert(iphonePortrait.isPortrait === true && iphonePortrait.isLandscape === false, 'ระบุทิศทางเป็นแนวตั้ง (Portrait)');
assert(iphonePortrait.shouldShowPortraitGuard === true, 'เปิดหน้าต่างแจ้งหมุนจอ (shouldShowPortraitGuard = true)');

const androidPortrait = detectDeviceOrientationState({
  width: 412,
  height: 915,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
  userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile',
});
assert(androidPortrait.isSmartphone === true && androidPortrait.shouldShowPortraitGuard === true, 'Android 412x915 แนวตั้ง ถูกแจ้งให้หมุนเป็นแนวนอน');

// 2. ทดสอบสมาร์ทโฟนแนวนอน (ต้องเล่นได้ปกติ ไม่ขึ้น Portrait Guard)
console.log('\n【 2. ตรวจสอบสมาร์ทโฟนแนวนอน (Landscape -> Playable) 】');
const androidLandscape = detectDeviceOrientationState({
  width: 915,
  height: 412,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
  userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile',
});
assert(androidLandscape.isSmartphone === true, 'Android 915x412 (กว้าง > 767px) ยังคงถูกระบุว่าเป็นสมาร์ทโฟน');
assert(androidLandscape.isLandscape === true && androidLandscape.isPortrait === false, 'ระบุทิศทางเป็นแนวนอน (Landscape)');
assert(androidLandscape.shouldShowPortraitGuard === false, 'ไม่แสดงหน้าต่างบล็อกเมื่อหมุนเป็นแนวนอนแล้ว');

const iphoneLandscape = detectDeviceOrientationState({
  width: 667,
  height: 375,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
});
assert(iphoneLandscape.isSmartphone === true && iphoneLandscape.shouldShowPortraitGuard === false, 'สมาร์ทโฟน 667x375 แนวนอน เข้าเล่นเกมได้ตามปกติ');

// 3. ทดสอบ Tablet และ Desktop (ต้องไม่ถูกบังคับหมุนจอเหมือนสมาร์ทโฟน)
console.log('\n【 3. ตรวจสอบการแยก Tablet & Desktop ออกจาก Smartphone 】');
const ipadPortrait = detectDeviceOrientationState({
  width: 768,
  height: 1024,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
  userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)',
});
assert(ipadPortrait.isSmartphone === false && ipadPortrait.shouldShowPortraitGuard === false, 'iPad 768x1024 ไม่ถูกบังคับบล็อกเหมือนสมาร์ทโฟน');

const narrowPcWindow = detectDeviceOrientationState({
  width: 400,
  height: 700,
  hasCoarsePointer: false,
  hasAnyCoarsePointer: false,
  maxTouchPoints: 0,
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
});
assert(narrowPcWindow.isSmartphone === false && narrowPcWindow.shouldShowPortraitGuard === false, 'หน้าต่าง PC ที่ย่อแคบ (non-coarse pointer) ไม่ถูกบล็อก');

const desktopWide = detectDeviceOrientationState({
  width: 1280,
  height: 720,
  hasCoarsePointer: false,
  hasAnyCoarsePointer: false,
  maxTouchPoints: 0,
});
assert(desktopWide.isSmartphone === false && desktopWide.shouldShowPortraitGuard === false, 'Desktop 1280x720 ไม่ถูกบล็อก');

// 4. ทดสอบ HTML ของ Overlay & ปุ่ม Fullscreen Landscape
console.log('\n【 4. ตรวจสอบโครงสร้าง Portrait Guard Overlay & DOM Class Toggle 】');
const guardHtml = renderPortraitGuardOverlayHtml(true);
assert(guardHtml.includes('id="portrait-orientation-guard"'), 'มี id portrait-orientation-guard');
assert(guardHtml.includes('is-visible'), 'แสดงคลาส is-visible เมื่ออยู่ในแนวตั้ง');
assert(guardHtml.includes('guard-phone-rotate-icon'), 'มีไอคอนแอนิเมชันหมุนมือถือ 90 องศา');
assert(guardHtml.includes('id="btn-lock-landscape-fullscreen"'), 'มีปุ่มเปิดโหมดเต็มจอแนวนอน');

// Mock minimal document.body classList + guard node
const classSet = new Set<string>();
let createdGuard: any = null;
const mockClassList = {
  toggle(cls: string, force?: boolean) {
    if (force === undefined) {
      if (classSet.has(cls)) classSet.delete(cls);
      else classSet.add(cls);
    } else if (force) {
      classSet.add(cls);
    } else {
      classSet.delete(cls);
    }
  },
  has: (cls: string) => classSet.has(cls),
};
const guardClassSet = new Set<string>();
const prevDoc = (globalThis as any).document;
(globalThis as any).document = {
  body: {
    classList: mockClassList,
    appendChild(el: any) {
      createdGuard = el;
    },
  },
  getElementById: (id: string) => (id === 'portrait-orientation-guard' ? createdGuard : null),
  createElement: () => ({
    _html: '',
    set innerHTML(v: string) {
      this._html = v;
      guardClassSet.add('portrait-orientation-guard');
    },
    get firstElementChild() {
      return {
        classList: {
          toggle(c: string, force: boolean) {
            if (force) guardClassSet.add(c);
            else guardClassSet.delete(c);
          },
        },
        setAttribute() {},
        querySelector: () => null,
      };
    },
  }),
};

syncMobileOrientationUi({
  width: 390,
  height: 844,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
});
assert(classSet.has('is-smartphone') && classSet.has('is-mobile-portrait-locked') && !classSet.has('is-mobile-landscape'), 'ติดคลาส is-smartphone และ is-mobile-portrait-locked ในแนวตั้งถูกต้อง');
assert(guardClassSet.has('is-visible'), 'Overlay แสดงคลาส is-visible ในแนวตั้ง');

syncMobileOrientationUi({
  width: 844,
  height: 390,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
});
assert(classSet.has('is-smartphone') && classSet.has('is-mobile-landscape') && !classSet.has('is-mobile-portrait-locked'), 'สลับเป็น is-mobile-landscape และปลดล็อกเมื่อหมุนเป็นแนวนอน');
assert(!guardClassSet.has('is-visible'), 'ซ่อน Overlay ทันทีเมื่อหมุนเป็นแนวนอน');

if (prevDoc === undefined) {
  delete (globalThis as any).document;
} else {
  (globalThis as any).document = prevDoc;
}

console.log('\n======================================================================');
console.log('  🎉 ผ่านการทดสอบระบบสมาร์ทโฟนแนวนอน Phase 1 ครบ 100%!  ');
console.log('======================================================================');
