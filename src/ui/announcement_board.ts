/**
 * In-Game Announcement Slideshow, Notice Board & Compensation Gift Inbox UI
 *
 * 1) Mini Banner Slideshow บนหน้าเมืองหลัก (Town Hub):
 *    - เลื่อนอัตโนมัติทุก 5 วินาที พร้อมแถบ Progress, ปุ่ม < >, จุดบอกหน้า, ปัดซ้าย-ขวาบนมือถือ และปุ่มย่อ/ขยาย
 *    - รองรับลิงก์บนภาพ (image_link_url): คลิกที่ภาพเปิดลิงก์ได้ทันที พร้อมปุ่มเปิดอ่านรายละเอียดและปุ่มลัดในเกม
 * 2) Notice Board & Gift Inbox Modal (กดจากปุ่ม 📢 บน Header หรือจากสไลด์):
 *    - แท็บ 📢 ประกาศ & กิจกรรม (แบ่งหมวดสี, บอกสถานะยังไม่อ่าน, ปุ่มลัดในเกม, ลิงก์ภายนอก)
 *    - แท็บ 🎁 กล่องของขวัญ & ชดเชย (ดึงรายการจาก Supabase และกดรับเข้าเซฟได้ทันที)
 * 3) Auto-Popup ตอนเข้าเกมสำหรับประกาศสำคัญ พร้อมตัวเลือก "ไม่ต้องแสดงอีกในวันนี้"
 */

import {
  getCachedAnnouncements,
  getSlideshowAnnouncements,
  getUnreadAnnouncementCount,
  isAnnouncementRead,
  markAnnouncementRead,
  markAllAnnouncementsRead,
  getLoginPopupAnnouncements,
  dismissLoginPopupForToday,
  fetchActiveAnnouncements,
  fetchPendingPlayerGifts,
  getCachedPendingGifts,
  getUnclaimedGiftsCount,
  claimPlayerGiftById,
  formatGiftRewardsSummary,
  type AnnouncementCategory,
  type GameAnnouncement,
  type PendingPlayerGift,
} from '../engine/announcement_service';
import { syncCurrentAccountToCloudNow } from '../engine/cloud_save_service';
import { audioManager } from '../engine/audio_manager';
import { showToast } from './toast';
import type { NavTab } from './header';

const CATEGORY_INFO: Record<AnnouncementCategory, { icon: string; label: string }> = {
  event: { icon: '🔥', label: 'กิจกรรม' },
  update: { icon: '🛠️', label: 'อัปเดตแพตช์' },
  maintenance: { icon: '⚠️', label: 'แจ้งเตือน / ปิดปรับปรุง' },
  news: { icon: '📢', label: 'ข่าวสาร' },
};

const VALID_ACTION_TABS: ReadonlySet<string> = new Set([
  'town',
  'campaign',
  'dungeon',
  'tower',
  'boss_rush',
  'pvp',
  'quests',
  'shop',
  'heroes',
  'inventory',
  'codex',
  'skill_board',
  'elements',
  'incubator',
  'expedition',
  'research',
  'workshop_craft',
  'workshop_enhance',
  'workshop_enchant',
  'workshop_salvage',
  'workshop_wand',
]);

let slideshowIndex = 0;
let slideshowCollapsed = false;
let slideshowTimer: number | null = null;
let loginPopupShownInSession = false;

function esc(str: string | null | undefined): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatThaiDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function isSafeExternalUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed);
}

function formatBodyParagraphs(body: string): string {
  const safe = esc(body || '').trim();
  if (!safe) return '<p class="nb-empty-body">ไม่มีรายละเอียดเพิ่มเติม</p>';
  return safe
    .split(/\n{2,}/)
    .map((p) => `<p>${p.replace(/\n/g, '<br />')}</p>`)
    .join('');
}

export function stopTownSlideshowTimer(): void {
  if (slideshowTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(slideshowTimer);
    slideshowTimer = null;
  }
}

/* =========================================================================
   1) Town Hub Mini Banner Slideshow Widget
   ========================================================================= */

export function renderTownAnnouncementSlideshowHtml(): string {
  const slides = getSlideshowAnnouncements();
  if (slides.length === 0) return '';

  if (slideshowIndex >= slides.length) slideshowIndex = 0;
  const current = slides[slideshowIndex];
  const cat = CATEGORY_INFO[current.category] || CATEGORY_INFO.news;
  const unreadCount = getUnreadAnnouncementCount();

  if (slideshowCollapsed) {
    return `
      <div class="town-slideshow-collapsed" id="town-announcement-slideshow">
        <button type="button" class="town-slideshow-expand-pill" id="btn-slideshow-expand" title="เปิดแบนเนอร์ประกาศข่าวสาร">
          <span>📢 ประกาศ (${slides.length})</span>
          ${unreadCount > 0 ? `<span class="town-ss-dot">${unreadCount}</span>` : ''}
          <span>▴</span>
        </button>
      </div>
    `;
  }

  const hasImg = Boolean(current.image_url?.trim());
  const hasImgLink = isSafeExternalUrl(current.image_link_url);
  const bgStyle = hasImg
    ? `background-image: linear-gradient(95deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.52) 56%, rgba(15,23,42,0.2) 100%), url('${esc(current.image_url!.trim())}');`
    : '';

  const dotsHtml = slides
    .map(
      (s, idx) => `
        <button
          type="button"
          class="town-ss-dot-btn${idx === slideshowIndex ? ' active' : ''}"
          data-ss-idx="${idx}"
          aria-label="สไลด์ที่ ${idx + 1}: ${esc(s.title)}"
        ></button>
      `
    )
    .join('');

  return `
    <aside class="town-slideshow-widget" id="town-announcement-slideshow" aria-label="บอร์ดประกาศและกิจกรรมล่าสุด">
      <div
        class="town-ss-card theme-${current.banner_theme}${hasImg ? ' has-bg-image' : ''}"
        id="town-ss-slide-card"
        style="${bgStyle}"
        data-ann-id="${esc(current.id)}"
        data-img-link="${hasImgLink ? esc(current.image_link_url!.trim()) : ''}"
      >
        <div class="town-ss-top">
          <span class="ann-cat-badge cat-${current.category}">${cat.icon} ${cat.label}</span>
          <div class="town-ss-top-right">
            ${hasImgLink ? '<span class="ann-link-chip" title="คลิกที่ภาพเพื่อเปิดลิงก์">🔗 ลิงก์ ↗</span>' : ''}
            <button type="button" class="town-ss-icon-btn" id="btn-slideshow-collapse" title="ย่อแถบประกาศ">▾</button>
          </div>
        </div>

        <div class="town-ss-body">
          <div class="town-ss-title">${esc(current.title)}</div>
          ${current.subtitle ? `<div class="town-ss-sub">${esc(current.subtitle)}</div>` : ''}
        </div>

        <div class="town-ss-footer">
          <div class="town-ss-actions">
            ${
              current.action_tab && VALID_ACTION_TABS.has(current.action_tab)
                ? `<button type="button" class="town-ss-cta-btn" data-ss-go-tab="${esc(current.action_tab)}" data-ss-ann-id="${esc(current.id)}">
                    ${esc(current.action_label || 'ไปที่โหมดนี้')} ›
                  </button>`
                : ''
            }
            <button type="button" class="town-ss-detail-btn" id="btn-slideshow-detail" data-ss-ann-id="${esc(current.id)}">
              📋 รายละเอียด
            </button>
          </div>

          ${
            slides.length > 1
              ? `
                <div class="town-ss-controls">
                  <button type="button" class="town-ss-nav-btn" id="btn-slideshow-prev" aria-label="สไลด์ก่อนหน้า">‹</button>
                  <div class="town-ss-dots">${dotsHtml}</div>
                  <button type="button" class="town-ss-nav-btn" id="btn-slideshow-next" aria-label="สไลด์ถัดไป">›</button>
                </div>
              `
              : ''
          }
        </div>
        ${slides.length > 1 ? '<div class="town-ss-progress-track"><div class="town-ss-progress-fill"></div></div>' : ''}
      </div>
    </aside>
  `;
}

export function bindTownAnnouncementSlideshowEvents(
  container: HTMLElement,
  opts: {
    onNavigate: (tab: NavTab) => void;
    onRerender: () => void;
  }
): void {
  stopTownSlideshowTimer();
  const root = container.querySelector<HTMLElement>('#town-announcement-slideshow');
  if (!root) return;

  const slides = getSlideshowAnnouncements();
  if (slides.length === 0) return;

  const rerenderWidgetOnly = () => {
    const parent = root.parentElement;
    if (!parent) {
      opts.onRerender();
      return;
    }
    const wrapper = document.createElement('div');
    wrapper.innerHTML = renderTownAnnouncementSlideshowHtml();
    const nextEl = wrapper.firstElementChild;
    if (nextEl) {
      root.replaceWith(nextEl);
      bindTownAnnouncementSlideshowEvents(container, opts);
    } else {
      opts.onRerender();
    }
  };

  if (slideshowCollapsed) {
    root.querySelector('#btn-slideshow-expand')?.addEventListener('click', (e) => {
      e.stopPropagation();
      audioManager.playSfx('sfx_ui_click');
      slideshowCollapsed = false;
      rerenderWidgetOnly();
    });
    return;
  }

  let isPaused = false;
  root.addEventListener('mouseenter', () => {
    isPaused = true;
  });
  root.addEventListener('mouseleave', () => {
    isPaused = false;
  });

  if (slides.length > 1 && typeof window !== 'undefined') {
    slideshowTimer = window.setInterval(() => {
      if (isPaused || document.visibilityState === 'hidden') return;
      if (!document.body.contains(root)) {
        stopTownSlideshowTimer();
        return;
      }
      slideshowIndex = (slideshowIndex + 1) % slides.length;
      rerenderWidgetOnly();
    }, 5200);
  }

  root.querySelector('#btn-slideshow-collapse')?.addEventListener('click', (e) => {
    e.stopPropagation();
    audioManager.playSfx('sfx_ui_click');
    slideshowCollapsed = true;
    rerenderWidgetOnly();
  });

  root.querySelector('#btn-slideshow-prev')?.addEventListener('click', (e) => {
    e.stopPropagation();
    audioManager.playSfx('sfx_ui_click');
    slideshowIndex = (slideshowIndex - 1 + slides.length) % slides.length;
    rerenderWidgetOnly();
  });

  root.querySelector('#btn-slideshow-next')?.addEventListener('click', (e) => {
    e.stopPropagation();
    audioManager.playSfx('sfx_ui_click');
    slideshowIndex = (slideshowIndex + 1) % slides.length;
    rerenderWidgetOnly();
  });

  root.querySelectorAll<HTMLButtonElement>('[data-ss-idx]').forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(dot.dataset.ssIdx);
      if (Number.isFinite(idx)) {
        audioManager.playSfx('sfx_ui_click');
        slideshowIndex = Math.max(0, Math.min(slides.length - 1, idx));
        rerenderWidgetOnly();
      }
    });
  });

  // ปุ่มลัดพาไปโหมดในเกม
  root.querySelectorAll<HTMLButtonElement>('[data-ss-go-tab]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      audioManager.playSfx('sfx_ui_click');
      const annId = btn.dataset.ssAnnId;
      if (annId) markAnnouncementRead(annId);
      const tab = btn.dataset.ssGoTab as NavTab | undefined;
      if (tab && VALID_ACTION_TABS.has(tab)) {
        opts.onNavigate(tab);
      }
    });
  });

  // ปุ่มเปิดอ่านรายละเอียดประกาศ
  root.querySelector<HTMLButtonElement>('#btn-slideshow-detail')?.addEventListener('click', (e) => {
    e.stopPropagation();
    audioManager.playSfx('sfx_ui_click');
    const annId = (e.currentTarget as HTMLButtonElement).dataset.ssAnnId;
    openNoticeBoardModal({
      initialTab: 'announcements',
      selectedAnnouncementId: annId || undefined,
      onNavigate: opts.onNavigate,
      onDataChanged: opts.onRerender,
    });
  });

  // คลิกที่การ์ด/ภาพแบนเนอร์: ถ้ามีลิงก์บนภาพให้เปิดลิงก์ทันที ไม่งั้นเปิดรายละเอียดประกาศ
  const slideCard = root.querySelector<HTMLElement>('#town-ss-slide-card');
  let touchStartX = 0;
  slideCard?.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.touches[0]?.clientX || 0;
      isPaused = true;
    },
    { passive: true }
  );
  slideCard?.addEventListener(
    'touchend',
    (e) => {
      isPaused = false;
      const endX = e.changedTouches[0]?.clientX || 0;
      const dx = endX - touchStartX;
      if (slides.length > 1 && Math.abs(dx) > 40) {
        slideshowIndex = dx < 0 ? (slideshowIndex + 1) % slides.length : (slideshowIndex - 1 + slides.length) % slides.length;
        rerenderWidgetOnly();
      }
    },
    { passive: true }
  );

  slideCard?.addEventListener('click', () => {
    const annId = slideCard.dataset.annId || '';
    const imgLink = slideCard.dataset.imgLink || '';
    audioManager.playSfx('sfx_ui_click');
    if (annId) markAnnouncementRead(annId);
    if (isSafeExternalUrl(imgLink)) {
      window.open(imgLink, '_blank', 'noopener,noreferrer');
      return;
    }
    openNoticeBoardModal({
      initialTab: 'announcements',
      selectedAnnouncementId: annId || undefined,
      onNavigate: opts.onNavigate,
      onDataChanged: opts.onRerender,
    });
  });
}

/* =========================================================================
   2) Notice Board & Compensation Gift Inbox Modal
   ========================================================================= */

export interface OpenNoticeBoardOptions {
  initialTab?: 'announcements' | 'gifts';
  selectedAnnouncementId?: string;
  isLoginPopup?: boolean;
  onNavigate?: (tab: NavTab) => void;
  onDataChanged?: () => void;
}

const MODAL_ROOT_ID = 'animalia-notice-board-modal';

export function closeNoticeBoardModal(): void {
  if (typeof document === 'undefined') return;
  document.getElementById(MODAL_ROOT_ID)?.remove();
}

export function openNoticeBoardModal(opts: OpenNoticeBoardOptions = {}): void {
  if (typeof document === 'undefined') return;
  closeNoticeBoardModal();

  let activeModalTab: 'announcements' | 'gifts' = opts.initialTab || 'announcements';
  let selectedAnnId: string | null = opts.selectedAnnouncementId || null;
  let giftsLoading = false;
  let claimingGiftId: string | null = null;
  let dontShowTodayChecked = false;

  const backdrop = document.createElement('div');
  backdrop.id = MODAL_ROOT_ID;
  backdrop.className = 'nb-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'บอร์ดประกาศและกล่องของขวัญชดเชย');
  document.body.appendChild(backdrop);

  const renderModal = () => {
    const announcements = getCachedAnnouncements();
    const gifts: PendingPlayerGift[] = getCachedPendingGifts();
    const unreadAnn = getUnreadAnnouncementCount();
    const giftCount = Math.max(gifts.length, getUnclaimedGiftsCount());

    if (!selectedAnnId && announcements.length > 0) {
      selectedAnnId = announcements[0].id;
    }
    const selectedAnn: GameAnnouncement | null =
      announcements.find((a) => a.id === selectedAnnId) || announcements[0] || null;
    if (selectedAnn && activeModalTab === 'announcements') {
      markAnnouncementRead(selectedAnn.id);
    }

    const annBodyHtml =
      announcements.length === 0
        ? `
          <div class="nb-empty-state">
            <div class="nb-empty-icon">📭</div>
            <h4>ยังไม่มีประกาศใหม่ในขณะนี้</h4>
            <p>ข่าวสาร กิจกรรม และอัปเดตแพตช์จากทีมงานจะแสดงที่นี่ทันทีเมื่อมีการเผยแพร่ครับ</p>
          </div>
        `
        : `
          <div class="nb-split-layout">
            <div class="nb-list-col">
              ${announcements
                .map((a) => {
                  const cat = CATEGORY_INFO[a.category] || CATEGORY_INFO.news;
                  const isSelected = selectedAnn?.id === a.id;
                  const unread = !isAnnouncementRead(a.id);
                  return `
                    <button
                      type="button"
                      class="nb-list-item${isSelected ? ' active' : ''}${unread ? ' is-unread' : ''}"
                      data-nb-select="${esc(a.id)}"
                    >
                      <div class="nb-list-item-top">
                        <span class="nb-cat-pill cat-${a.category}">${cat.icon} ${cat.label}</span>
                        ${unread ? '<span class="nb-unread-dot" aria-label="ยังไม่อ่าน"></span>' : ''}
                      </div>
                      <div class="nb-list-item-title">${esc(a.title)}</div>
                      <div class="nb-list-item-date">${formatThaiDate(a.created_at)}</div>
                    </button>
                  `;
                })
                .join('')}
            </div>

            <div class="nb-detail-col">
              ${
                selectedAnn
                  ? (() => {
                      const cat = CATEGORY_INFO[selectedAnn.category] || CATEGORY_INFO.news;
                      const hasImg = Boolean(selectedAnn.image_url?.trim());
                      const hasLink = isSafeExternalUrl(selectedAnn.image_link_url);
                      const hasActionTab = Boolean(selectedAnn.action_tab && VALID_ACTION_TABS.has(selectedAnn.action_tab));
                      const bannerStyle = hasImg
                        ? `background-image: linear-gradient(180deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.78) 100%), url('${esc(selectedAnn.image_url!.trim())}');`
                        : '';
                      return `
                        <div class="nb-detail-banner theme-${selectedAnn.banner_theme}${hasImg ? ' has-bg-image' : ''}${hasLink ? ' is-clickable' : ''}" id="nb-detail-banner" style="${bannerStyle}" data-banner-link="${hasLink ? esc(selectedAnn.image_link_url!.trim()) : ''}">
                          <div class="nb-detail-banner-top">
                            <span class="ann-cat-badge cat-${selectedAnn.category}">${cat.icon} ${cat.label}</span>
                            ${hasLink ? '<span class="ann-link-chip">🔗 คลิกที่ภาพเพื่อเปิดลิงก์ ↗</span>' : ''}
                          </div>
                          <div class="nb-detail-banner-bottom">
                            <h3>${esc(selectedAnn.title)}</h3>
                            ${selectedAnn.subtitle ? `<p>${esc(selectedAnn.subtitle)}</p>` : ''}
                          </div>
                        </div>

                        <div class="nb-detail-meta">
                          <span>📅 เผยแพร่เมื่อ ${formatThaiDate(selectedAnn.created_at)}</span>
                          ${selectedAnn.ends_at ? `<span>⏳ สิ้นสุด ${formatThaiDate(selectedAnn.ends_at)}</span>` : ''}
                        </div>

                        <div class="nb-detail-body">
                          ${formatBodyParagraphs(selectedAnn.body)}
                        </div>

                        <div class="nb-detail-actions">
                          ${
                            hasActionTab
                              ? `<button type="button" class="btn btn-sm btn-primary" id="btn-nb-go-tab" data-tab="${esc(selectedAnn.action_tab!)}">
                                  🚀 ${esc(selectedAnn.action_label || 'ไปยังหน้านี้ในเกม')}
                                </button>`
                              : ''
                          }
                          ${
                            hasLink
                              ? `<a class="btn btn-sm btn-gold" href="${esc(selectedAnn.image_link_url!.trim())}" target="_blank" rel="noopener noreferrer">
                                  🔗 ${esc(selectedAnn.action_label && !hasActionTab ? selectedAnn.action_label : 'เปิดลิงก์เพิ่มเติม ↗')}
                                </a>`
                              : ''
                          }
                        </div>
                      `;
                    })()
                  : ''
              }
            </div>
          </div>
        `;

    const giftsBodyHtml = giftsLoading
      ? '<div class="nb-empty-state"><div class="nb-empty-icon">⏳</div><p>กำลังตรวจสอบกล่องของขวัญจากเซิร์ฟเวอร์...</p></div>'
      : gifts.length === 0
      ? `
        <div class="nb-empty-state">
          <div class="nb-empty-icon">🎁</div>
          <h4>ไม่มีของขวัญชดเชยที่รอรับในขณะนี้</h4>
          <p>หากทีมงานส่งของขวัญกิจกรรมหรือทรัพยากรชดเชยให้คุณ รายการจะปรากฏที่นี่และกดรับเข้าคลังได้ทันทีครับ</p>
        </div>
      `
      : `
        <div class="nb-gift-list">
          ${gifts
            .map((g) => {
              const rewards = formatGiftRewardsSummary(g.rewards_json);
              const isClaiming = claimingGiftId === g.id;
              return `
                <article class="nb-gift-card">
                  <div class="nb-gift-info">
                    <div class="nb-gift-top">
                      <strong>${esc(g.title)}</strong>
                      <span class="nb-gift-scope ${g.is_global ? 'is-global' : 'is-personal'}">
                        ${g.is_global ? '🌍 ของขวัญทั้งเซิร์ฟเวอร์' : '🎯 ส่งถึงคุณโดยตรง'}
                      </span>
                    </div>
                    ${g.message ? `<p class="nb-gift-msg">${esc(g.message)}</p>` : ''}
                    <div class="nb-gift-rewards">
                      ${rewards.map((r) => `<span class="nb-reward-chip">${esc(r)}</span>`).join('')}
                    </div>
                    <div class="nb-gift-meta">
                      <span>ส่งเมื่อ ${formatThaiDate(g.created_at)}</span>
                      ${g.expires_at ? `<span>• หมดเขต ${formatThaiDate(g.expires_at)}</span>` : ''}
                    </div>
                  </div>
                  <div class="nb-gift-cta">
                    <button type="button" class="btn btn-sm btn-gold" data-claim-gift="${esc(g.id)}" ${isClaiming ? 'disabled' : ''}>
                      ${isClaiming ? '⏳ กำลังรับ...' : '✨ กดรับของขวัญ'}
                    </button>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;

    backdrop.innerHTML = `
      <div class="nb-modal-card">
        <header class="nb-modal-header">
          <div class="nb-modal-title-wrap">
            <span class="nb-modal-icon" aria-hidden="true">📢</span>
            <div>
              <h2>บอร์ดประกาศ &amp; กล่องของขวัญชดเชย</h2>
              <p>ติดตามข่าวสาร กิจกรรม อัปเดตแพตช์ และรับของขวัญจากทีมงาน Animalia</p>
            </div>
          </div>
          <button type="button" class="nb-close-btn" id="btn-nb-close" aria-label="ปิด">✕</button>
        </header>

        <div class="nb-modal-tabs">
          <button type="button" class="nb-tab-btn${activeModalTab === 'announcements' ? ' active' : ''}" data-nb-tab="announcements">
            <span>📢 ประกาศ &amp; กิจกรรม</span>
            ${unreadAnn > 0 ? `<span class="nb-tab-badge">${unreadAnn}</span>` : ''}
          </button>
          <button type="button" class="nb-tab-btn${activeModalTab === 'gifts' ? ' active' : ''}" data-nb-tab="gifts">
            <span>🎁 กล่องของขวัญชดเชย</span>
            ${giftCount > 0 ? `<span class="nb-tab-badge is-gold">${giftCount}</span>` : ''}
          </button>
          <button type="button" class="btn btn-xs btn-outline-secondary nb-refresh-btn" id="btn-nb-refresh">
            🔄 รีเฟรช
          </button>
        </div>

        <div class="nb-modal-body">
          ${activeModalTab === 'announcements' ? annBodyHtml : giftsBodyHtml}
        </div>

        <footer class="nb-modal-footer">
          ${
            opts.isLoginPopup
              ? `<label class="nb-dismiss-today-label">
                  <input type="checkbox" id="chk-nb-dismiss-today"${dontShowTodayChecked ? ' checked' : ''} />
                  <span>ไม่ต้องแสดงประกาศอัตโนมัติอีกในวันนี้</span>
                </label>`
              : `<button type="button" class="btn btn-xs btn-outline-secondary" id="btn-nb-mark-all-read">✓ ทำเครื่องหมายว่าอ่านครบทั้งหมด</button>`
          }
          <button type="button" class="btn btn-sm btn-primary" id="btn-nb-done">ปิดหน้าต่าง</button>
        </footer>
      </div>
    `;

    // Bind Modal Events
    const closeAndFinish = () => {
      if (opts.isLoginPopup && dontShowTodayChecked) {
        dismissLoginPopupForToday();
      }
      closeNoticeBoardModal();
      opts.onDataChanged?.();
    };

    backdrop.querySelector('#btn-nb-close')?.addEventListener('click', closeAndFinish);
    backdrop.querySelector('#btn-nb-done')?.addEventListener('click', closeAndFinish);

    backdrop.querySelector<HTMLInputElement>('#chk-nb-dismiss-today')?.addEventListener('change', (e) => {
      dontShowTodayChecked = (e.target as HTMLInputElement).checked;
    });

    backdrop.querySelector('#btn-nb-mark-all-read')?.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      markAllAnnouncementsRead();
      showToast('✓ ทำเครื่องหมายอ่านประกาศทั้งหมดแล้ว', 'info');
      renderModal();
    });

    backdrop.querySelectorAll<HTMLButtonElement>('[data-nb-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.nbTab as 'announcements' | 'gifts' | undefined;
        if (!t || t === activeModalTab) return;
        audioManager.playSfx('sfx_ui_click');
        activeModalTab = t;
        if (t === 'gifts') {
          void loadGiftsAndRender();
        } else {
          renderModal();
        }
      });
    });

    backdrop.querySelector('#btn-nb-refresh')?.addEventListener('click', async () => {
      audioManager.playSfx('sfx_ui_click');
      await fetchActiveAnnouncements(true);
      await loadGiftsAndRender();
    });

    backdrop.querySelectorAll<HTMLButtonElement>('[data-nb-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        audioManager.playSfx('sfx_ui_click');
        selectedAnnId = btn.dataset.nbSelect || null;
        renderModal();
      });
    });

    backdrop.querySelector<HTMLElement>('#nb-detail-banner')?.addEventListener('click', (e) => {
      const link = (e.currentTarget as HTMLElement).dataset.bannerLink || '';
      if (isSafeExternalUrl(link)) {
        audioManager.playSfx('sfx_ui_click');
        window.open(link, '_blank', 'noopener,noreferrer');
      }
    });

    backdrop.querySelector<HTMLButtonElement>('#btn-nb-go-tab')?.addEventListener('click', (e) => {
      const tab = (e.currentTarget as HTMLButtonElement).dataset.tab as NavTab | undefined;
      audioManager.playSfx('sfx_ui_click');
      closeAndFinish();
      if (tab && VALID_ACTION_TABS.has(tab)) {
        opts.onNavigate?.(tab);
      }
    });

    backdrop.querySelectorAll<HTMLButtonElement>('[data-claim-gift]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const giftId = btn.dataset.claimGift;
        if (!giftId || claimingGiftId) return;
        claimingGiftId = giftId;
        renderModal();
        try {
          const res = await claimPlayerGiftById(giftId);
          if (res.ok) {
            audioManager.playSfx('sfx_victory_fanfare');
            const summary = res.rewardLabels?.join(', ') || 'รับรางวัลเรียบร้อย';
            showToast(`🎁 รับของขวัญ "${res.title}" สำเร็จ! (${summary})`, 'success');
            void syncCurrentAccountToCloudNow();
            opts.onDataChanged?.();
          } else {
            audioManager.playSfx('sfx_ui_modal');
            showToast(`⚠️ ${res.error || 'รับของขวัญไม่สำเร็จ'}`, 'error');
          }
        } finally {
          claimingGiftId = null;
          renderModal();
        }
      });
    });
  };

  const loadGiftsAndRender = async () => {
    giftsLoading = true;
    renderModal();
    try {
      await fetchPendingPlayerGifts();
    } finally {
      giftsLoading = false;
      renderModal();
    }
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      if (opts.isLoginPopup && dontShowTodayChecked) {
        dismissLoginPopupForToday();
      }
      closeNoticeBoardModal();
      opts.onDataChanged?.();
    }
  });

  if (activeModalTab === 'gifts') {
    void loadGiftsAndRender();
  } else {
    renderModal();
    void fetchPendingPlayerGifts().then(() => {
      if (document.getElementById(MODAL_ROOT_ID)) {
        renderModal();
      }
    });
  }
}

/**
 * แสดง Popup ประกาศสำคัญอัตโนมัติ 1 ครั้งต่อเซสชันเมื่อผู้เล่นเข้าหน้าเกมเพลย์หลัก
 * (ยกเว้นกรณีผู้เล่นติ๊ก "ไม่ต้องแสดงอีกในวันนี้")
 */
export function maybeOpenLoginAnnouncementPopup(opts: {
  onNavigate: (tab: NavTab) => void;
  onDataChanged: () => void;
}): void {
  if (loginPopupShownInSession) return;
  if (typeof document !== 'undefined') {
    if (document.getElementById(MODAL_ROOT_ID)) return;
    // ไม่เปิดทับซ้อนหากมีตัวช่วยสอนเล่น (Spotlight Tour) หรือ Modal อื่นเปิดอยู่ (รอให้ปิดก่อนแล้วค่อยแสดง)
    const hasBlockingOverlay = Boolean(
      document.querySelector(
        '#animalia-spotlight-tour-root, .modal-backdrop, .res-modal-backdrop, #feature-unlock-modal-overlay, #feature-guide-modal-overlay'
      )
    );
    if (hasBlockingOverlay) return;
  }
  const popups = getLoginPopupAnnouncements();
  if (popups.length === 0) return;

  loginPopupShownInSession = true;
  openNoticeBoardModal({
    initialTab: 'announcements',
    selectedAnnouncementId: popups[0].id,
    isLoginPopup: true,
    onNavigate: opts.onNavigate,
    onDataChanged: opts.onDataChanged,
  });
}

