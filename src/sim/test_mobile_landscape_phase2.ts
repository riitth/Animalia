/**
 * Test Suite: Smartphone Landscape Compact Scaling & Slim Shell (Phase 2)
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { syncMobileOrientationUi } from '../ui/mobile_orientation';
import { renderHeaderHtml, renderMobileBottomNavHtml } from '../ui/header';
import { renderWorkshopPageHtml } from '../ui/workshop_modal';
import { renderInventoryViewHtml } from '../ui/inventory_view';
import { saveManager } from '../engine/save_manager';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`  ❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบสมาร์ทโฟนแนวนอน Phase 2: Global Compact Scale & Slim Shell ');
console.log('======================================================================\n');

// 1. ตรวจสอบการติดคลาส is-mobile-landscape-root บน html (documentElement) และ is-mobile-landscape บน body
console.log('【 1. ตรวจสอบการสลับคลาส Root Font Scale (is-mobile-landscape-root) 】');
const rootClassSet = new Set<string>();
const bodyClassSet = new Set<string>();
const makeClassList = (set: Set<string>) => ({
  toggle(cls: string, force?: boolean) {
    if (force === undefined) {
      if (set.has(cls)) set.delete(cls);
      else set.add(cls);
    } else if (force) set.add(cls);
    else set.delete(cls);
  },
  has: (cls: string) => set.has(cls),
});

let guardNode: any = null;
const prevDoc = (globalThis as any).document;
(globalThis as any).document = {
  documentElement: { classList: makeClassList(rootClassSet) },
  body: {
    classList: makeClassList(bodyClassSet),
    appendChild(el: any) {
      guardNode = el;
    },
  },
  getElementById: (id: string) => (id === 'portrait-orientation-guard' ? guardNode : null),
  createElement: () => ({
    set innerHTML(_v: string) {},
    get firstElementChild() {
      return { classList: { toggle() {} }, setAttribute() {}, querySelector: () => null };
    },
  }),
};

syncMobileOrientationUi({
  width: 844,
  height: 390,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
});
assert(rootClassSet.has('is-mobile-landscape-root') && bodyClassSet.has('is-mobile-landscape'), 'สมาร์ทโฟนแนวนอน 844x390 ติดทั้ง is-mobile-landscape-root (html) และ is-mobile-landscape (body)');

syncMobileOrientationUi({
  width: 390,
  height: 844,
  hasCoarsePointer: true,
  hasAnyCoarsePointer: true,
  maxTouchPoints: 5,
});
assert(!rootClassSet.has('is-mobile-landscape-root') && !bodyClassSet.has('is-mobile-landscape'), 'เมื่อหมุนกลับเป็นแนวตั้ง ต้องเอาคลาส compact landscape ออกทันที');

syncMobileOrientationUi({
  width: 1280,
  height: 720,
  hasCoarsePointer: false,
  hasAnyCoarsePointer: false,
  maxTouchPoints: 0,
});
assert(!rootClassSet.has('is-mobile-landscape-root') && !bodyClassSet.has('is-smartphone'), 'Desktop 1280x720 ไม่ถูกย่อสเกลแบบสมาร์ทโฟน');

if (prevDoc === undefined) {
  delete (globalThis as any).document;
} else {
  (globalThis as any).document = prevDoc;
}

// 2. ตรวจสอบกฎ CSS Compact Scaling ใน src/styles/mobile-responsive.css
console.log('\n【 2. ตรวจสอบกฎ CSS สำหรับ Compact Mobile Landscape 】');
const cssPath = resolve(process.cwd(), 'src/styles/mobile-responsive.css');
const cssText = readFileSync(cssPath, 'utf-8');

assert(cssText.includes('html.is-mobile-landscape-root') && cssText.includes('clamp(10.5px, 2.85dvh, 12px)'), 'มีกฎลดฐาน font-size บน html.is-mobile-landscape-root (~70–75%)');
assert(cssText.includes('body.is-mobile-landscape .core-app-shell .header-main-row'), 'บีบ Header ด้านบนให้อยู่ในแถวเดียว (single slim row)');
assert(cssText.includes('body.is-mobile-landscape .mobile-bottom-nav') && cssText.includes('flex-direction: row'), 'ยังคง Bottom Nav Dock และปรับปุ่มเป็นแนวนอนกะทัดรัด (flex-direction: row)');
assert(cssText.includes('body.is-mobile-landscape .workshop-page-header') && cssText.includes('body.is-mobile-landscape .inventory-header-panel'), 'บีบส่วนหัวหน้า Workshop และ Storage ให้บางลง');
assert(cssText.includes('body.is-mobile-landscape .inv-detail-modal-dialog') && cssText.includes('body.is-mobile-landscape .ws-action-modal-dialog'), 'รองรับหน้าต่าง Modal แบบกระชับพอดีความสูง 92dvh');
assert(cssText.includes('body.is-mobile-landscape .pet-detail-dual-panel') && cssText.includes('body.is-mobile-landscape .stages-grid'), 'จัด Layout 2 คอลัมน์สัตว์เลี้ยงและกริดด่านหลายคอลัมน์ในแนวนอน');

// 3. ตรวจสอบการเรนเดอร์ Component หลักว่ายังคงมี Selector เป้าหมายครบถ้วน
console.log('\n【 3. ตรวจสอบการเรนเดอร์ Header, Bottom Nav Dock, Workshop & Inventory 】');
saveManager.reset();
const headerHtml = renderHeaderHtml('workshop_enchant');
const bottomNavHtml = renderMobileBottomNavHtml('workshop_enchant');
const wsHtml = renderWorkshopPageHtml('enchant');
const invHtml = renderInventoryViewHtml();

assert(headerHtml.includes('header-main-row') && headerHtml.includes('currencies-cluster'), 'Header มีโครงสร้าง .header-main-row และ .currencies-cluster');
assert(bottomNavHtml.includes('id="mobile-bottom-nav"') && bottomNavHtml.includes('mobile-bottom-nav-btn'), 'Bottom Nav Dock เรนเดอร์ครบถ้วนพร้อมใช้งาน');
assert(wsHtml.includes('workshop-page-header') && wsHtml.includes('ws-items-grid-fullwidth'), 'หน้า Workshop มี .workshop-page-header และกริดเต็มความกว้าง');
assert(invHtml.includes('inventory-header-panel') && invHtml.includes('inventory-slots-grid'), 'หน้าคลังเก็บของมี .inventory-header-panel และ .inventory-slots-grid');

console.log('\n======================================================================');
console.log('  🎉 ผ่านการทดสอบระบบสมาร์ทโฟนแนวนอน Phase 2 ครบ 100%!  ');
console.log('======================================================================');
