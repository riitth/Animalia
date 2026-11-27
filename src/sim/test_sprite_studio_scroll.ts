/**
 * Test Sprite Studio Scroll Preservation
 * ทดสอบการรักษาตำแหน่ง Scrollbar ในหน้าจัดการสไปรต์เมื่อคลิกปุ่มอัปโหลดภาพ อัปโหลด หรือบันทึก
 */

import assert from 'node:assert/strict';
import {
  bindSpriteStudioEvents,
  captureStudioScrollState,
  getStudioScrollState,
  renderSpriteStudioViewHtml,
  resetStudioScrollState,
  restoreStudioScrollState,
} from '../ui/sprite_studio_view';

console.log('======================================================================');
console.log('  ทดสอบการรักษาตำแหน่ง Scrollbar หน้าจัดการสไปรต์ (Sprite Studio)   ');
console.log('======================================================================\n');

type Listener = (ev?: any) => void;

class MockEl {
  scrollTop = 0;
  value = '';
  checked = false;
  isConnected = true;
  dataset: Record<string, string> = {};
  files: File[] | null = null;
  private _innerHTML = '';
  private listeners = new Map<string, Listener[]>();
  private selectors = new Map<string, MockEl[]>();

  constructor(selectors?: Map<string, MockEl[]>) {
    if (selectors) this.selectors = selectors;
  }

  get innerHTML() {
    return this._innerHTML;
  }

  set innerHTML(val: string) {
    this._innerHTML = val;
    if (val.includes('id="studio-modal-backdrop"')) {
      const modalBody = new MockEl();
      const backdrop = new MockEl();
      const closeBtn = new MockEl();
      const singleAllTab = new MockEl();
      singleAllTab.dataset.uploadMode = 'single_all';
      const multiTab = new MockEl();
      multiTab.dataset.uploadMode = 'multi';
      const poseBtn = new MockEl();
      poseBtn.dataset.previewPose = 'attack';
      const saveBtn = new MockEl();
      const cancelBtn = new MockEl();
      const singleAllInput = new MockEl();
      const batchInput = new MockEl();

      this.selectors.set('.studio-modal-body', [modalBody]);
      this.selectors.set('#studio-modal-backdrop', [backdrop]);
      this.selectors.set('.studio-modal-backdrop', [backdrop]);
      this.selectors.set('#btn-close-studio-modal', [closeBtn]);
      this.selectors.set('#btn-cancel-modal', [cancelBtn]);
      this.selectors.set('#btn-save-sprites', [saveBtn]);
      this.selectors.set('#single-all-file-input', [singleAllInput]);
      this.selectors.set('#batch-file-input', [batchInput]);
      this.selectors.set('[data-upload-mode]', [multiTab, singleAllTab]);
      this.selectors.set('.btn-preview-pose', [poseBtn]);
    } else if (val === '') {
      this.selectors.delete('.studio-modal-body');
      this.selectors.delete('#studio-modal-backdrop');
      this.selectors.delete('.studio-modal-backdrop');
      this.selectors.delete('#btn-close-studio-modal');
      this.selectors.delete('#btn-cancel-modal');
      this.selectors.delete('#btn-save-sprites');
      this.selectors.delete('#single-all-file-input');
      this.selectors.delete('#batch-file-input');
      this.selectors.set('[data-upload-mode]', []);
      this.selectors.set('.btn-preview-pose', []);
    }
  }

  setSelectorMap(map: Map<string, MockEl[]>) {
    this.selectors = map;
  }

  addEventListener(type: string, fn: Listener) {
    const arr = this.listeners.get(type) ?? [];
    arr.push(fn);
    this.listeners.set(type, arr);
  }

  async dispatch(type: string, extra: Record<string, any> = {}) {
    for (const fn of this.listeners.get(type) ?? []) {
      await fn({ target: this, currentTarget: this, ...extra });
    }
  }

  querySelector<T = MockEl>(selector: string): T | null {
    const direct = this.selectors.get(selector)?.[0];
    if (direct) return direct as unknown as T;
    const modalRoot = this.selectors.get('#studio-modal-root')?.[0];
    if (modalRoot && modalRoot !== this) {
      return modalRoot.querySelector<T>(selector);
    }
    return null;
  }

  querySelectorAll<T = MockEl>(selector: string): T[] {
    const direct = this.selectors.get(selector);
    if (direct && direct.length > 0) return direct as unknown as T[];
    const modalRoot = this.selectors.get('#studio-modal-root')?.[0];
    if (modalRoot && modalRoot !== this) {
      return modalRoot.querySelectorAll<T>(selector);
    }
    return [];
  }

  classList = {
    add: () => {},
    remove: () => {},
    toggle: () => {},
  };
}

// Setup clean mock DOM/window globals
const prevWindow = (globalThis as any).window;
const prevDocument = (globalThis as any).document;
const prevFetch = (globalThis as any).fetch;
const prevRaf = (globalThis as any).requestAnimationFrame;
const prevFileReader = (globalThis as any).FileReader;
const prevImage = (globalThis as any).Image;

let mockScrollY = 0;
const mockScrollingElement = { scrollTop: 0 };

(globalThis as any).window = {
  get scrollY() {
    return mockScrollY;
  },
  scrollTo: (_x: number, y: number) => {
    mockScrollY = y;
    mockScrollingElement.scrollTop = y;
  },
  setTimeout: () => 0,
};

(globalThis as any).requestAnimationFrame = (cb: () => void) => {
  cb();
  return 1;
};

try {
  // 1. ตรวจสอบโครงสร้าง HTML มี #studio-modal-root
  resetStudioScrollState();
  const initialHtml = renderSpriteStudioViewHtml();
  assert(
    initialHtml.includes('id="studio-modal-root"'),
    'renderSpriteStudioViewHtml ต้องมี #studio-modal-root สำหรับเปิด/อัปเดต Modal โดยไม่รีเรนเดอร์ทั้งหน้า'
  );

  // เตรียม Mock container ขณะผู้ใช้เลื่อนหน้าลงมาที่ scrollY = 1450, container.scrollTop = 320
  mockScrollY = 1450;
  mockScrollingElement.scrollTop = 1450;

  const openRoosterBtn = new MockEl();
  openRoosterBtn.dataset.unitId = 'rooster';
  const modalRootEl = new MockEl(new Map());
  const containerSelectors = new Map<string, MockEl[]>([
    ['#studio-modal-root', [modalRootEl]],
    ['[data-action="open-modal"]', [openRoosterBtn]],
  ]);
  const containerEl = new MockEl(containerSelectors);
  containerEl.scrollTop = 320;

  const mockToastContainer = {
    id: 'toast-container',
    className: '',
    appendChild: () => {},
  };

  (globalThis as any).document = {
    scrollingElement: mockScrollingElement,
    documentElement: { scrollTop: 0 },
    body: { scrollTop: 0, appendChild: () => {} },
    getElementById: (id: string) => (id === 'toast-container' ? mockToastContainer : null),
    querySelector: (sel: string) => (sel === '#core-tab-content' ? containerEl : null),
    createElement: (tag: string) =>
      tag === 'canvas'
        ? { width: 0, height: 0, getContext: () => null }
        : {
            id: '',
            className: '',
            innerHTML: '',
            appendChild: () => {},
            remove: () => {},
            classList: { add: () => {}, remove: () => {}, toggle: () => {} },
          },
  };

  (globalThis as any).FileReader = class {
    result: string | null = null;
    onload: (() => void) | null = null;
    readAsDataURL() {
      this.result = 'data:image/png;base64,MOCKSPRITE';
      setTimeout(() => this.onload?.(), 0);
    }
  };

  (globalThis as any).Image = class {
    naturalWidth = 64;
    naturalHeight = 64;
    onload: (() => void) | null = null;
    set src(_v: string) {
      setTimeout(() => this.onload?.(), 0);
    }
  };

  let fullAppRerenderCount = 0;
  bindSpriteStudioEvents(containerEl as unknown as HTMLElement, () => {
    fullAppRerenderCount++;
    // จำลองกรณี renderApp() ที่ทำให้ browser scroll เด้งกลับไป 0
    mockScrollY = 0;
    mockScrollingElement.scrollTop = 0;
    containerEl.scrollTop = 0;
  });

  // 2. คลิกปุ่ม "🎨 อัปโหลดภาพ" -> ต้องเปิด modal โดยไม่ทำให้ page scroll เด้ง
  await openRoosterBtn.dispatch('click');
  assert.equal(fullAppRerenderCount, 0, 'คลิกปุ่ม อัปโหลดภาพ ต้องอัปเดต #studio-modal-root โดยตรง ไม่รีเฟรชทั้งหน้า');
  assert(modalRootEl.innerHTML.includes('id="studio-modal-backdrop"'), 'Modal อัปโหลดภาพเปิดแสดงผลสำเร็จ');
  assert.equal(mockScrollY, 1450, 'ตำแหน่ง window.scrollY ต้องคงอยู่ที่ 1450 หลังคลิกปุ่มอัปโหลดภาพ');
  assert.equal(containerEl.scrollTop, 320, 'ตำแหน่ง container.scrollTop ต้องคงอยู่ที่ 320 หลังคลิกปุ่มอัปโหลดภาพ');

  // 3. ผู้ใช้เลื่อนภายใน Modal (.studio-modal-body.scrollTop = 260) แล้วสลับโหมด/ท่า
  const modalBodyBefore = modalRootEl.querySelector<MockEl>('.studio-modal-body')!;
  assert(Boolean(modalBodyBefore), 'ต้องพบ .studio-modal-body ภายใน Modal');
  modalBodyBefore.scrollTop = 260;

  const modeTabs = modalRootEl.querySelectorAll<MockEl>('[data-upload-mode]');
  const singleAllBtn = modeTabs.find(b => b.dataset.uploadMode === 'single_all')!;
  await singleAllBtn.dispatch('click');

  assert.equal(fullAppRerenderCount, 0, 'สลับโหมดภายใน Modal ต้องไม่อัปเดตทั้งหน้า');
  assert.equal(mockScrollY, 1450, 'ตำแหน่ง window.scrollY ต้องยังคงอยู่ที่ 1450');
  const modalBodyAfterMode = modalRootEl.querySelector<MockEl>('.studio-modal-body')!;
  assert.equal(
    modalBodyAfterMode.scrollTop,
    260,
    'ตำแหน่ง .studio-modal-body.scrollTop ต้องคงอยู่ที่ 260 หลังอัปเดต UI ภายใน Modal'
  );

  // 3.1 อัปโหลดไฟล์ภาพจริงผ่าน #single-all-file-input -> ต้องประมวลผลและรักษาทั้ง page scroll + modal scroll
  const singleAllInput = modalRootEl.querySelector<MockEl>('#single-all-file-input')!;
  singleAllInput.files = [{ name: 'rooster_idle.png' } as unknown as File];
  await singleAllInput.dispatch('change');
  await new Promise(resolve => setTimeout(resolve, 25));

  assert.equal(fullAppRerenderCount, 0, 'อัปโหลดรูปภาพใน Modal ต้องไม่รีเฟรชหน้าหลักทั้งหน้า');
  assert.equal(mockScrollY, 1450, 'หลังอัปโหลดรูปภาพ window.scrollY ต้องคงอยู่ที่ 1450');
  const modalBodyAfterUpload = modalRootEl.querySelector<MockEl>('.studio-modal-body')!;
  assert.equal(
    modalBodyAfterUpload.scrollTop,
    260,
    'หลังอัปโหลดรูปภาพ .studio-modal-body.scrollTop ต้องคงอยู่ที่ 260'
  );

  // 4. ทดสอบ captureStudioScrollState + restoreStudioScrollState สำหรับกรณี full re-render (Save/Filter/Refresh)
  (globalThis as any).fetch = async () => ({
    ok: true,
    json: async () => ({ success: false }),
  });

  mockScrollY = 1600;
  mockScrollingElement.scrollTop = 1600;
  containerEl.scrollTop = 410;

  const saveBtn = modalRootEl.querySelector<MockEl>('#btn-save-sprites')!;
  await saveBtn.dispatch('click');

  assert.equal(fullAppRerenderCount, 1, 'เมื่อกดบันทึกสไปรต์สำเร็จ ต้องเรียก onStateChange 1 ครั้งเพื่ออัปเดตการ์ดและ Sidebar');
  assert.equal(mockScrollY, 1600, 'หลังบันทึกสไปรต์และ re-render แล้ว window.scrollY ต้องถูกคืนกลับเป็น 1600');
  assert.equal(containerEl.scrollTop, 410, 'หลังบันทึกสไปรต์และ re-render แล้ว container.scrollTop ต้องถูกคืนกลับเป็น 410');
  assert.equal(
    getStudioScrollState().pageScrollY,
    1600,
    'getStudioScrollState เก็บค่า pageScrollY = 1600 ถูกต้อง'
  );

  // 5. ทดสอบเปิดแล้วปิด Modal โดยตรง
  mockScrollY = 980;
  mockScrollingElement.scrollTop = 980;
  containerEl.scrollTop = 150;
  await openRoosterBtn.dispatch('click');
  const closeBtn = modalRootEl.querySelector<MockEl>('#btn-close-studio-modal')!;
  await closeBtn.dispatch('click');
  assert.equal(modalRootEl.innerHTML, '', 'ปิด Modal แล้วต้องล้าง #studio-modal-root');
  assert.equal(mockScrollY, 980, 'ปิด Modal แล้ว window.scrollY ต้องคงอยู่ที่ 980');
  assert.equal(containerEl.scrollTop, 150, 'ปิด Modal แล้ว container.scrollTop ต้องคงอยู่ที่ 150');

  // 6. ทดสอบ captureStudioScrollState / restoreStudioScrollState แบบตรงเมื่อ DOM ถูกสร้างใหม่
  const freshContainer = new MockEl(new Map());
  (globalThis as any).document.querySelector = (sel: string) => (sel === '#core-tab-content' ? freshContainer : null);
  captureStudioScrollState(containerEl as unknown as HTMLElement);
  mockScrollY = 0;
  freshContainer.scrollTop = 0;
  restoreStudioScrollState(freshContainer as unknown as HTMLElement);
  assert.equal(mockScrollY, 980, 'restoreStudioScrollState คืนค่า pageScrollY ให้ window.scrollY สำเร็จ');
  assert.equal(freshContainer.scrollTop, 150, 'restoreStudioScrollState คืนค่า scrollTop ให้ container ใหม่สำเร็จ');

  console.log('\n======================================================================');
  console.log('  🎉 ผ่านการทดสอบรักษาตำแหน่ง Scrollbar หน้าจัดการสไปรต์ 100%!       ');
  console.log('======================================================================\n');
} finally {
  if (prevWindow === undefined) delete (globalThis as any).window;
  else (globalThis as any).window = prevWindow;
  if (prevDocument === undefined) delete (globalThis as any).document;
  else (globalThis as any).document = prevDocument;
  if (prevFetch === undefined) delete (globalThis as any).fetch;
  else (globalThis as any).fetch = prevFetch;
  if (prevRaf === undefined) delete (globalThis as any).requestAnimationFrame;
  else (globalThis as any).requestAnimationFrame = prevRaf;
  if (prevFileReader === undefined) delete (globalThis as any).FileReader;
  else (globalThis as any).FileReader = prevFileReader;
  if (prevImage === undefined) delete (globalThis as any).Image;
  else (globalThis as any).Image = prevImage;
}
