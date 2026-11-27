/**
 * Test Left Sidebar & Workshop Scroll Preservation
 */

import assert from 'node:assert/strict';
import {
  bindHeaderEvents,
  captureSidebarScrollTop,
  getSidebarScrollTop,
  renderCoreShellHtml,
  resetSidebarScrollTop,
  restoreSidebarScrollTop,
  type NavTab,
} from '../ui/header';

console.log('======================================================================');
console.log('  ทดสอบการรักษาตำแหน่ง Scrollbar ของเมนูด้านซ้าย (Left Sidebar Scroll)   ');
console.log('======================================================================\n');

type Listener = (ev?: any) => void;

class MockElement {
  scrollTop = 0;
  dataset: Record<string, string> = {};
  textContent = '';
  attributes = new Map<string, string>();
  classListState = new Set<string>();
  private listeners = new Map<string, Listener[]>();

  constructor(private selectors: Map<string, MockElement[]> = new Map()) {}

  addEventListener(type: string, fn: Listener) {
    const arr = this.listeners.get(type) ?? [];
    arr.push(fn);
    this.listeners.set(type, arr);
  }

  dispatch(type: string) {
    for (const fn of this.listeners.get(type) ?? []) {
      fn({ target: this, currentTarget: this });
    }
  }

  setAttribute(k: string, v: string) {
    this.attributes.set(k, v);
  }

  querySelector<T = MockElement>(selector: string): T | null {
    return (this.selectors.get(selector)?.[0] as unknown as T) ?? null;
  }

  querySelectorAll<T = MockElement>(selector: string): T[] {
    return (this.selectors.get(selector) as unknown as T[]) ?? [];
  }

  classList = {
    toggle: (cls: string, force?: boolean) => {
      if (force === undefined) {
        if (this.classListState.has(cls)) this.classListState.delete(cls);
        else this.classListState.add(cls);
      } else if (force) {
        this.classListState.add(cls);
      } else {
        this.classListState.delete(cls);
      }
    },
  };
}

function createMountedShellMock(initialNavScroll: number, tabIds: NavTab[]) {
  const navEl = new MockElement();
  navEl.scrollTop = initialNavScroll;

  const buttons = tabIds.map((tab) => {
    const btn = new MockElement();
    btn.dataset.tab = tab;
    return btn;
  });

  const selectors = new Map<string, MockElement[]>([
    ['.sidebar-nav-container', [navEl]],
    ['.nav-tab-btn', buttons],
  ]);

  const container = new MockElement(selectors);
  return { container: container as unknown as HTMLElement, navEl, buttons };
}

resetSidebarScrollTop();
assert.equal(getSidebarScrollTop(), 0, 'เริ่มต้น savedNavScrollTop ต้องเป็น 0');

// 1. Scroll เมนูซ้ายลง แล้วคลิกปุ่มเมนูสลับหน้า
let currentTab: NavTab = 'campaign';
const mount1 = createMountedShellMock(0, ['campaign', 'codex', 'elements', 'sprites']);
bindHeaderEvents(
  mount1.container,
  (nextTab) => {
    currentTab = nextTab;
  },
  () => {}
);

assert.equal(getSidebarScrollTop(), 0, 'หลัง bind ครั้งแรกยังคงเป็น 0 หากยังไม่ได้ scroll');

// ผู้ใช้เลื่อน scrollbar ของเมนูซ้ายลงมาอยู่ที่ 245 แล้วคลิก 'sprites' (หรือยังไม่มี scroll event ก็ตาม)
mount1.navEl.scrollTop = 245;
mount1.buttons[3].dispatch('click');

assert.equal(currentTab, 'sprites', 'ต้องสลับแท็บไปยัง sprites ได้ถูกต้อง');
assert.equal(getSidebarScrollTop(), 245, 'ต้องบันทึก scrollTop=245 ไว้ทันทีเมื่อคลิกปุ่มเมนูซ้าย');

// จำลอง app.innerHTML = renderCoreShellHtml(...) ซึ่งสร้าง DOM navEl ใหม่ด้วย scrollTop = 0
const html = renderCoreShellHtml(currentTab);
assert.ok(html.includes('sidebar-nav-container'), 'HTML ของ Shell ต้องมี .sidebar-nav-container');

const mount2 = createMountedShellMock(0, ['campaign', 'codex', 'elements', 'sprites']);
bindHeaderEvents(mount2.container, () => {}, () => {});

assert.equal(mount2.navEl.scrollTop, 245, 'หลัง re-render และ bindHeaderEvents ต้องคืนค่า scrollTop=245 เดิม');

// 2. กรณีผู้ใช้อัปเดต scroll event แล้วค่อย re-render ผ่าน action อื่น (ไม่ใช่คลิกเมนู)
mount2.navEl.scrollTop = 180;
mount2.navEl.dispatch('scroll');
assert.equal(getSidebarScrollTop(), 180, 'scroll event ต้องอัปเดต savedNavScrollTop เป็น 180');

mount2.navEl.scrollTop = 120;
assert.equal(captureSidebarScrollTop(mount2.container), 120, 'captureSidebarScrollTop ก่อน re-render ต้องอ่านค่า 120 ล่าสุด');

const mount3 = createMountedShellMock(0, ['campaign', 'codex']);
restoreSidebarScrollTop(mount3.container);
assert.equal(mount3.navEl.scrollTop, 120, 'restoreSidebarScrollTop ต้องคืนตำแหน่ง 120 ให้ DOM ใหม่');

// 3. กรณีผู้ใช้เลื่อนกลับขึ้นด้านบนสุด (scrollTop = 0)
mount3.navEl.scrollTop = 0;
assert.equal(captureSidebarScrollTop(mount3.container), 0, 'เมื่อเลื่อนกลับบนสุดต้องอัปเดตค่ากลับเป็น 0');
const mount4 = createMountedShellMock(0, ['campaign']);
restoreSidebarScrollTop(mount4.container);
assert.equal(mount4.navEl.scrollTop, 0, 'ตำแหน่งเมื่อกลับด้านบนสุดต้องเป็น 0');

console.log('✓ ผ่านการทดสอบการรักษาตำแหน่ง Scrollbar ของเมนูด้านซ้ายครบทุกกรณี!');
