/**
 * Global Scroll Position Lock Helper
 * ป้องกัน Scrollbar เลื่อนกลับขึ้นด้านบนอัตโนมัติเมื่อมีการ Re-render ภายในหน้าเดิม
 * รองรับทั้ง window/document, .core-main-column, #core-tab-content และทุกคอนเทนเนอร์ที่มี scroll ภายใน
 */

export interface ScrolledDescendantEntry {
  selector: string;
  index: number;
  scrollTop: number;
  scrollLeft: number;
}

export interface CoreScrollSnapshot {
  pageScrollY: number;
  pageScrollX: number;
  mainColumnScrollTop: number;
  tabContentScrollTop: number;
  descendants: ScrolledDescendantEntry[];
}

function readWindowScroll(): { x: number; y: number } {
  const winY = typeof window !== 'undefined' && typeof window.scrollY === 'number' ? window.scrollY : 0;
  const winX = typeof window !== 'undefined' && typeof window.scrollX === 'number' ? window.scrollX : 0;
  if (typeof document === 'undefined') return { x: winX, y: winY };
  const docScrollY = document.scrollingElement?.scrollTop || 0;
  const docElScrollY = document.documentElement?.scrollTop || 0;
  const bodyScrollY = document.body?.scrollTop || 0;
  const docScrollX = document.scrollingElement?.scrollLeft || 0;
  const docElScrollX = document.documentElement?.scrollLeft || 0;
  const bodyScrollX = document.body?.scrollLeft || 0;
  return {
    x: Math.max(0, winX, docScrollX, docElScrollX, bodyScrollX),
    y: Math.max(0, winY, docScrollY, docElScrollY, bodyScrollY),
  };
}

function writeWindowScroll(x: number, y: number): void {
  const safeX = Math.max(0, x || 0);
  const safeY = Math.max(0, y || 0);
  if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    try {
      window.scrollTo({ top: safeY, left: safeX, behavior: 'instant' as ScrollBehavior });
    } catch {
      window.scrollTo(safeX, safeY);
    }
  }
  if (typeof document !== 'undefined') {
    if (document.scrollingElement) {
      document.scrollingElement.scrollTop = safeY;
      document.scrollingElement.scrollLeft = safeX;
    }
    if (document.documentElement) {
      document.documentElement.scrollTop = safeY;
      document.documentElement.scrollLeft = safeX;
    }
    if (document.body) {
      document.body.scrollTop = safeY;
      document.body.scrollLeft = safeX;
    }
  }
}

function escapeCssIdent(value: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(value);
  }
  return value.replace(/[^a-zA-Z0-9_-]/g, '\\$&');
}

function buildStableSelector(el: HTMLElement): string | null {
  if (el.id) {
    return `#${escapeCssIdent(el.id)}`;
  }
  const classes = Array.from(el.classList || [])
    .filter((c) => c && !c.startsWith('is-') && c !== 'active' && c !== 'open')
    .slice(0, 3);
  if (classes.length === 0) return null;
  return `${el.tagName.toLowerCase()}.${classes.map(escapeCssIdent).join('.')}`;
}

/** จับภาพตำแหน่ง Scroll ทั้งหมดภายในหน้าปัจจุบันก่อน re-render */
export function captureCoreTabScrollSnapshot(root?: HTMLElement | null): CoreScrollSnapshot {
  const { x: pageScrollX, y: pageScrollY } = readWindowScroll();
  const snapshot: CoreScrollSnapshot = {
    pageScrollY,
    pageScrollX,
    mainColumnScrollTop: 0,
    tabContentScrollTop: 0,
    descendants: [],
  };

  if (typeof document === 'undefined') return snapshot;

  const mainCol = document.querySelector<HTMLElement>('.core-main-column');
  const tabContent = root ?? document.querySelector<HTMLElement>('#core-tab-content');
  snapshot.mainColumnScrollTop = Math.max(0, mainCol?.scrollTop || 0);
  snapshot.tabContentScrollTop = Math.max(0, tabContent?.scrollTop || 0);

  if (tabContent) {
    const seen = new Set<string>();
    const allEls = tabContent.querySelectorAll<HTMLElement>('*');
    allEls.forEach((el) => {
      const top = Math.max(0, el.scrollTop || 0);
      const left = Math.max(0, el.scrollLeft || 0);
      if (top === 0 && left === 0) return;

      const selector = buildStableSelector(el);
      if (!selector) return;

      const matches = Array.from(tabContent.querySelectorAll<HTMLElement>(selector));
      const idx = matches.indexOf(el);
      if (idx < 0) return;

      const key = `${selector}@@${idx}`;
      if (seen.has(key)) return;
      seen.add(key);

      snapshot.descendants.push({
        selector,
        index: idx,
        scrollTop: top,
        scrollLeft: left,
      });
    });
  }

  return snapshot;
}

/** คืนตำแหน่ง Scroll ทั้งหมดหลัง re-render (รันทันที + รอบ animation frame) */
export function restoreCoreTabScrollSnapshot(
  snapshot: CoreScrollSnapshot | null | undefined,
  root?: HTMLElement | null
): void {
  if (!snapshot || typeof document === 'undefined') return;

  const apply = () => {
    const liveRoot =
      root && (!('isConnected' in root) || root.isConnected !== false)
        ? root
        : document.querySelector<HTMLElement>('#core-tab-content');
    const mainCol = document.querySelector<HTMLElement>('.core-main-column');

    if (mainCol && snapshot.mainColumnScrollTop > 0) {
      mainCol.scrollTop = snapshot.mainColumnScrollTop;
    }
    if (liveRoot && snapshot.tabContentScrollTop > 0) {
      liveRoot.scrollTop = snapshot.tabContentScrollTop;
    }
    if (liveRoot && snapshot.descendants.length > 0) {
      for (const entry of snapshot.descendants) {
        try {
          const matches = liveRoot.querySelectorAll<HTMLElement>(entry.selector);
          const target = matches[entry.index];
          if (!target) continue;
          if (entry.scrollTop > 0) target.scrollTop = entry.scrollTop;
          if (entry.scrollLeft > 0) target.scrollLeft = entry.scrollLeft;
        } catch {
          // ignore malformed selector
        }
      }
    }
    if (snapshot.pageScrollY > 0 || snapshot.pageScrollX > 0) {
      writeWindowScroll(snapshot.pageScrollX, snapshot.pageScrollY);
    }
  };

  apply();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => apply());
  }
}

