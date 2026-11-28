/**
 * Admin Announcements & Slideshow Manager Panel
 * แท็บ "📢 ประกาศ & Slideshow" ในระบบจัดการหลังบ้าน (Admin Console)
 *
 * - สร้าง/แก้ไข/เปิด-ปิด/ลบประกาศและแบนเนอร์ Slideshow บนหน้าเกมเพลย์
 * - รองรับภาพแบนเนอร์, ลิงก์เมื่อคลิกที่ภาพ (image_link_url), ปุ่มลัดในเกม (action_tab),
 *   ธีมสี 6 แบบ, ตั้งเวลาเริ่ม-หมดอายุ, และ Live Preview แบนเนอร์ Slideshow ทันที
 */

import {
  isAdminBackendConfigured,
  adminFetchAnnouncements,
  adminUpsertAnnouncement,
  adminDeleteAnnouncement,
  type AdminAnnouncementRecord,
} from '../engine/admin_service';
import {
  fetchActiveAnnouncements,
  type AnnouncementBannerTheme,
  type AnnouncementCategory,
} from '../engine/announcement_service';
import { showToast } from './toast';

interface AnnouncementFormDraft {
  id: string | null;
  title: string;
  subtitle: string;
  body: string;
  category: AnnouncementCategory;
  imageUrl: string;
  imageLinkUrl: string;
  bannerTheme: AnnouncementBannerTheme;
  actionLabel: string;
  actionTab: string;
  priority: number;
  isActive: boolean;
  showInSlideshow: boolean;
  showPopupOnLogin: boolean;
  startsAt: string; // datetime-local string
  endsAt: string;
}

interface AnnouncementsPanelState {
  loadedOnce: boolean;
  loading: boolean;
  saving: boolean;
  error: string;
  items: AdminAnnouncementRecord[];
  draft: AnnouncementFormDraft;
}

function createEmptyDraft(): AnnouncementFormDraft {
  return {
    id: null,
    title: '',
    subtitle: '',
    body: '',
    category: 'event',
    imageUrl: '',
    imageLinkUrl: '',
    bannerTheme: 'emerald',
    actionLabel: '',
    actionTab: '',
    priority: 100,
    isActive: true,
    showInSlideshow: true,
    showPopupOnLogin: false,
    startsAt: '',
    endsAt: '',
  };
}

const aState: AnnouncementsPanelState = {
  loadedOnce: false,
  loading: false,
  saving: false,
  error: '',
  items: [],
  draft: createEmptyDraft(),
};

const CATEGORY_META: Record<AnnouncementCategory, { label: string; icon: string; badgeClass: string }> = {
  event: { label: 'กิจกรรม', icon: '🔥', badgeClass: 'is-amber' },
  update: { label: 'อัปเดตแพตช์', icon: '🛠️', badgeClass: 'is-blue' },
  maintenance: { label: 'ปิดปรับปรุง / แจ้งเตือน', icon: '⚠️', badgeClass: 'is-red' },
  news: { label: 'ข่าวสาร', icon: '📢', badgeClass: 'is-green' },
};

const IMAGE_PRESETS: Array<{ label: string; url: string }> = [
  { label: '🎉 เชิญทดสอบเกม (Playtest)', url: '/assets/announcements/playtest_welcome_banner.jpg' },
  { label: '🏘️ เมืองหลัก Sanctuary', url: '/assets/maps/town_sanctuary_hub.webp' },
  { label: '⚔️ สังเวียน PvP', url: '/assets/backgrounds/pvp_sanctuary_arena.jpg' },
  { label: '🗼 หอคอยท้าทาย', url: '/assets/backgrounds/tower_eclipsed_spire.webp' },
  { label: '🥚 ดันเจี้ยนรังไข่', url: '/assets/backgrounds/dungeon_egg_nest.webp' },
  { label: '🔥 โรงหลอมตีบวก', url: '/assets/backgrounds/dungeon_enhance_forge.webp' },
];

const IN_GAME_TABS: Array<{ value: string; label: string }> = [
  { value: '', label: '— ไม่ระบุปุ่มลัดในเกม —' },
  { value: 'pvp', label: '⚔️ สังเวียน PvP' },
  { value: 'shop', label: '🏪 ร้านค้า' },
  { value: 'campaign', label: '🗺️ ผจญภัยเนื้อเรื่อง' },
  { value: 'dungeon', label: '🌀 ดันเจี้ยน' },
  { value: 'tower', label: '🗼 หอคอยท้าทาย' },
  { value: 'boss_rush', label: '🔥 ล่าบอส (Boss Rush)' },
  { value: 'quests', label: '📋 ภารกิจ' },
  { value: 'incubator', label: '🥚 ตู้ฟักไข่' },
  { value: 'heroes', label: '🐾 สัตว์เลี้ยง' },
  { value: 'workshop_craft', label: '⚒️ เวิร์กช็อปหลอมสร้าง' },
];

function esc(str: string | null | undefined): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isoToDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function datetimeLocalToIso(localVal: string): string | null {
  const trimmed = localVal.trim();
  if (!trimmed) return null;
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function isUploadedDataImage(url: string | null | undefined): boolean {
  return Boolean(url && url.startsWith('data:image/'));
}

function estimateDataUriKb(dataUri: string): string {
  const approxBytes = Math.max(0, Math.floor((dataUri.length * 3) / 4));
  return (approxBytes / 1024).toFixed(0);
}

/** ย่อและบีบอัดไฟล์รูปภาพที่แอดมินอัปโหลดให้เป็นแบนเนอร์ขนาดเบา (~40-100 KB) พร้อมบันทึกลง Supabase ทันที */
async function compressBannerImageFileToDataUri(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพนี้ได้'));
      el.src = objectUrl;
    });

    const maxW = 960;
    const maxH = 540;
    let targetW = img.naturalWidth || img.width;
    let targetH = img.naturalHeight || img.height;
    const ratio = Math.min(1, maxW / Math.max(1, targetW), maxH / Math.max(1, targetH));
    targetW = Math.max(1, Math.round(targetW * ratio));
    targetH = Math.max(1, Math.round(targetH * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับการประมวลผลรูปภาพ');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    // ลองบีบอัดเป็น WebP ก่อน (ไฟล์เล็กและคมชัดกว่า) ถ้าไม่รองรับสลับเป็น JPEG
    let dataUri = canvas.toDataURL('image/webp', 0.82);
    if (!dataUri.startsWith('data:image/webp')) {
      dataUri = canvas.toDataURL('image/jpeg', 0.82);
    }
    // ถ้าไฟล์ยังเกิน 280 KB ลดคุณภาพลงอีกเล็กน้อย
    if (dataUri.length > 380000) {
      dataUri = canvas.toDataURL('image/jpeg', 0.7);
    }
    return dataUri;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function getAnnouncementRuntimeStatus(item: AdminAnnouncementRecord): { label: string; cls: string } {
  if (!item.is_active) return { label: '⚪ ปิดอยู่', cls: 'is-gray' };
  const now = Date.now();
  if (item.starts_at && Date.parse(item.starts_at) > now) {
    return { label: '⏳ รอเวลาแสดง', cls: 'is-blue' };
  }
  if (item.ends_at && Date.parse(item.ends_at) <= now) {
    return { label: '⌛ หมดอายุแล้ว', cls: 'is-gray' };
  }
  return { label: '🟢 กำลังแสดง', cls: 'is-green' };
}

export function resetAdminAnnouncementsPanelCache(): void {
  aState.loadedOnce = false;
  aState.error = '';
}

async function refreshAnnouncementsList(
  onStateChange: () => void,
  onUnauthorized: () => void
): Promise<void> {
  if (!isAdminBackendConfigured()) return;
  aState.loading = true;
  aState.error = '';
  onStateChange();

  try {
    const res = await adminFetchAnnouncements();
    if (res.unauthorized) {
      onUnauthorized();
      return;
    }
    if (res.ok && res.data) {
      aState.items = res.data;
      aState.loadedOnce = true;
    } else {
      aState.error = res.error || 'โหลดรายการประกาศไม่สำเร็จ';
    }
  } finally {
    aState.loading = false;
    onStateChange();
  }
}

function renderSlideshowPreviewCardHtml(d: AnnouncementFormDraft): string {
  const meta = CATEGORY_META[d.category] || CATEGORY_META.news;
  const hasImage = Boolean(d.imageUrl.trim());
  const bgStyle = hasImage
    ? `background-image: linear-gradient(95deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.52) 55%, rgba(15,23,42,0.22) 100%), url('${esc(d.imageUrl.trim())}');`
    : '';
  const hasLink = Boolean(d.imageLinkUrl.trim());

  return `
    <div class="ann-slide-preview-card theme-${d.bannerTheme}${hasImage ? ' has-bg-image' : ''}" id="admin-ann-live-preview" style="${bgStyle}">
      <div class="ann-slide-preview-top">
        <span class="ann-cat-badge cat-${d.category}">${meta.icon} ${meta.label}</span>
        ${hasLink ? '<span class="ann-link-chip">🔗 คลิกภาพเปิดลิงก์ได้</span>' : ''}
      </div>
      <div class="ann-slide-preview-title">${esc(d.title.trim() || 'ตัวอย่างหัวข้อประกาศ Slideshow')}</div>
      <div class="ann-slide-preview-sub">${esc(d.subtitle.trim() || 'คำโปรยสั้นๆ บนการ์ดแบนเนอร์ที่จะแสดงบนหน้าเมืองหลัก')}</div>
      <div class="ann-slide-preview-foot">
        <span class="ann-slide-cta">${esc(d.actionLabel.trim() || (hasLink ? 'เปิดลิงก์ ↗' : 'อ่านรายละเอียด ›'))}</span>
        <span class="ann-slide-dots">● ○ ○</span>
      </div>
    </div>
  `;
}

export function renderAdminAnnouncementsPanelHtml(): string {
  if (!isAdminBackendConfigured()) {
    return `
      <div class="admin-panel-card">
        <h3>⚠️ ยังไม่ได้เชื่อมต่อ Supabase</h3>
        <p class="admin-muted-note">
          ฟีเจอร์จัดการประกาศ &amp; Slideshow ต้องตั้งค่า <code>VITE_SUPABASE_URL</code> และ <code>VITE_SUPABASE_ANON_KEY</code> พร้อมรันสคริปต์ <code>supabase/admin_backoffice.sql</code> ก่อนใช้งานครับ
        </p>
      </div>
    `;
  }

  const d = aState.draft;

  return `
    <div class="admin-ann-grid">
      <!-- ซ้าย: ฟอร์มสร้าง/แก้ไข + Live Preview -->
      <section class="admin-panel-card">
        <div class="admin-panel-header">
          <h3>${d.id ? '✏️ แก้ไขประกาศ' : '➕ สร้างประกาศ / แบนเนอร์ Slideshow ใหม่'}</h3>
          ${d.id ? '<button type="button" class="btn btn-xs btn-outline-secondary" id="btn-ann-new-draft">+ สร้างใหม่แทน</button>' : '<span class="admin-panel-sub">แสดงผลทันทีในเกมเพลย์เมื่อกดบันทึก</span>'}
        </div>

        <div class="admin-preview-section">
          <div class="admin-qa-subtitle">👁️ ตัวอย่างแบนเนอร์ Slideshow (Live Preview)</div>
          ${renderSlideshowPreviewCardHtml(d)}
        </div>

        <form id="form-admin-announcement" class="admin-inline-form">
          <div class="admin-form-row">
            <label>หัวข้อประกาศ *</label>
            <input type="text" name="title" class="admin-input" value="${esc(d.title)}" placeholder="เช่น เปิดศึกสังเวียน PvP ซีซัน 1 พร้อมรางวัลใหญ่!" maxlength="120" required />
          </div>

          <div class="admin-form-row">
            <label>คำโปรยสั้นบนสไลด์ (Subtitle)</label>
            <input type="text" name="subtitle" class="admin-input" value="${esc(d.subtitle)}" placeholder="ข้อความสั้นๆ 1 บรรทัดสำหรับโชว์บนแบนเนอร์ Slideshow" maxlength="240" />
          </div>

          <div class="admin-form-row">
            <label>เนื้อหารายละเอียดประกาศ (แสดงในบอร์ดข่าวสาร)</label>
            <textarea name="body" class="admin-input" rows="4" placeholder="พิมพ์รายละเอียดกิจกรรม อัปเดตแพตช์ หรือกำหนดการปิดปรับปรุง...">${esc(d.body)}</textarea>
          </div>

          <div class="admin-form-2col">
            <div class="admin-form-row">
              <label>หมวดหมู่ประกาศ</label>
              <select name="category" class="admin-input">
                <option value="event"${d.category === 'event' ? ' selected' : ''}>🔥 กิจกรรม (Event)</option>
                <option value="update"${d.category === 'update' ? ' selected' : ''}>🛠️ อัปเดตแพตช์ (Update)</option>
                <option value="maintenance"${d.category === 'maintenance' ? ' selected' : ''}>⚠️ แจ้งเตือน/ปิดปรับปรุง</option>
                <option value="news"${d.category === 'news' ? ' selected' : ''}>📢 ข่าวสารทั่วไป (News)</option>
              </select>
            </div>
            <div class="admin-form-row">
              <label>ธีมสีการ์ด (กรณีไม่ใส่รูปหรือใช้ตกแต่ง)</label>
              <select name="bannerTheme" class="admin-input">
                <option value="emerald"${d.bannerTheme === 'emerald' ? ' selected' : ''}>🌿 Emerald (พนาลัย)</option>
                <option value="amber"${d.bannerTheme === 'amber' ? ' selected' : ''}>✨ Amber Gold (ทองกิจกรรม)</option>
                <option value="crimson"${d.bannerTheme === 'crimson' ? ' selected' : ''}>🔥 Crimson (ด่วน/บอส)</option>
                <option value="royal"${d.bannerTheme === 'royal' ? ' selected' : ''}>👑 Royal Purple (อัปเดตใหญ่)</option>
                <option value="ocean"${d.bannerTheme === 'ocean' ? ' selected' : ''}>🌊 Ocean Blue (ข่าวสาร)</option>
                <option value="obsidian"${d.bannerTheme === 'obsidian' ? ' selected' : ''}>🌑 Obsidian (เข้มหรู)</option>
              </select>
            </div>
          </div>

          <div class="admin-form-row">
            <label>🖼️ รูปภาพแบนเนอร์ (อัปโหลดจากเครื่อง, ใส่ URL, หรือเลือกจากภาพในเกมด้านล่าง)</label>
            <div class="admin-pin-input-row">
              <input
                type="text"
                name="imageUrl"
                class="admin-input"
                value="${isUploadedDataImage(d.imageUrl) ? '' : esc(d.imageUrl)}"
                placeholder="${isUploadedDataImage(d.imageUrl) ? `✅ ใช้รูปที่อัปโหลดแล้ว (~${estimateDataUriKb(d.imageUrl)} KB) — วาง URL ใหม่เพื่อแทนที่` : '/assets/announcements/playtest_welcome_banner.jpg หรือ https://...'}"
              />
              <label class="btn btn-sm btn-gold admin-file-btn" title="อัปโหลดรูปภาพจากเครื่อง (ย่อและบีบอัดขนาดอัตโนมัติ)">
                📤 อัปโหลดรูป
                <input type="file" id="input-ann-upload-image" accept="image/png,image/jpeg,image/webp" hidden />
              </label>
            </div>
            ${
              isUploadedDataImage(d.imageUrl)
                ? `<div class="admin-muted-note">✅ <strong>แนบรูปภาพอัปโหลดแล้ว</strong> (~${estimateDataUriKb(d.imageUrl)} KB • ย่อขนาด 16:9 อัตโนมัติพร้อมบันทึกขึ้นเซิร์ฟเวอร์ทันที)</div>`
                : ''
            }
            <div class="admin-preset-chips">
              ${IMAGE_PRESETS.map(
                (p) => `<button type="button" class="btn btn-xs btn-outline-secondary" data-ann-img-preset="${esc(p.url)}">${p.label}</button>`
              ).join('')}
              <button type="button" class="btn btn-xs btn-outline-secondary" data-ann-img-preset="">✕ ล้างรูป</button>
            </div>
          </div>

          <div class="admin-form-row">
            <label>🔗 ลิงก์บนภาพเมื่อผู้เล่นคลิกแบนเนอร์ (Image Link URL — เว้นว่างได้)</label>
            <input type="url" name="imageLinkUrl" class="admin-input" value="${esc(d.imageLinkUrl)}" placeholder="https://facebook.com/... หรือลิงก์หน้ากิจกรรมภายนอก" />
          </div>

          <div class="admin-form-2col">
            <div class="admin-form-row">
              <label>ปุ่มลัดพาไปโหมดในเกม (Action Tab)</label>
              <select name="actionTab" class="admin-input">
                ${IN_GAME_TABS.map(
                  (t) => `<option value="${t.value}"${d.actionTab === t.value ? ' selected' : ''}>${t.label}</option>`
                ).join('')}
              </select>
            </div>
            <div class="admin-form-row">
              <label>ข้อความบนปุ่มลัด (Action Label)</label>
              <input type="text" name="actionLabel" class="admin-input" value="${esc(d.actionLabel)}" placeholder="เช่น ไปยังสังเวียน PvP" maxlength="60" />
            </div>
          </div>

          <div class="admin-form-3col">
            <div class="admin-form-row">
              <label>ลำดับความสำคัญ (มาก=ขึ้นก่อน)</label>
              <input type="number" name="priority" class="admin-input" value="${d.priority}" />
            </div>
            <div class="admin-form-row">
              <label>เวลาเริ่มแสดง (เว้นว่าง=ทันที)</label>
              <input type="datetime-local" name="startsAt" class="admin-input" value="${esc(d.startsAt)}" />
            </div>
            <div class="admin-form-row">
              <label>เวลาหมดอายุ (เว้นว่าง=ไม่จำกัด)</label>
              <input type="datetime-local" name="endsAt" class="admin-input" value="${esc(d.endsAt)}" />
            </div>
          </div>

          <div class="admin-checkbox-row">
            <label class="admin-check-label">
              <input type="checkbox" name="isActive"${d.isActive ? ' checked' : ''} />
              <span>🟢 เปิดใช้งานประกาศนี้</span>
            </label>
            <label class="admin-check-label">
              <input type="checkbox" name="showInSlideshow"${d.showInSlideshow ? ' checked' : ''} />
              <span>🎞️ แสดงใน Slideshow หน้าเมืองหลัก</span>
            </label>
            <label class="admin-check-label">
              <input type="checkbox" name="showPopupOnLogin"${d.showPopupOnLogin ? ' checked' : ''} />
              <span>🔔 เด้ง Popup แจ้งเตือนเมื่อเข้าเกม</span>
            </label>
          </div>

          <div class="admin-btn-group">
            <button type="submit" class="btn btn-sm btn-primary" ${aState.saving ? 'disabled' : ''}>
              ${aState.saving ? '⏳ กำลังบันทึก...' : d.id ? '💾 บันทึกการแก้ไขประกาศ' : '🚀 เผยแพร่ประกาศทันที'}
            </button>
            <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-ann-reset-form">
              ↺ ล้างฟอร์ม
            </button>
          </div>
        </form>
      </section>

      <!-- ขวา: รายการประกาศทั้งหมด -->
      <section class="admin-panel-card">
        <div class="admin-panel-header">
          <h3>📋 รายการประกาศทั้งหมด (${aState.items.length})</h3>
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-ann-refresh" ${aState.loading ? 'disabled' : ''}>
            ${aState.loading ? '⏳ กำลังโหลด...' : '🔄 รีเฟรช'}
          </button>
        </div>

        ${aState.error ? `<div class="admin-gate-error">⚠️ ${esc(aState.error)}</div>` : ''}

        <div class="admin-ann-list">
          ${
            aState.items.length === 0
              ? `<div class="admin-table-empty">${aState.loading ? '⏳ กำลังโหลดรายการประกาศ...' : 'ยังไม่มีประกาศในระบบ — สร้างประกาศแรกจากฟอร์มด้านซ้ายได้เลยครับ'}</div>`
              : aState.items
                  .map((item) => {
                    const st = getAnnouncementRuntimeStatus(item);
                    const cat = CATEGORY_META[item.category] || CATEGORY_META.news;
                    const isEditing = aState.draft.id === item.id;
                    return `
                      <article class="admin-ann-item${isEditing ? ' is-editing' : ''}">
                        <div class="admin-ann-item-top">
                          <div class="admin-ann-badges">
                            <span class="admin-pill ${st.cls}">${st.label}</span>
                            <span class="admin-pill ${cat.badgeClass}">${cat.icon} ${cat.label}</span>
                            <span class="admin-pill is-gray">ลำดับ ${item.priority}</span>
                            ${item.show_in_slideshow ? '<span class="admin-pill is-blue">🎞️ Slideshow</span>' : ''}
                            ${item.show_popup_on_login ? '<span class="admin-pill is-amber">🔔 Popup</span>' : ''}
                            ${item.image_link_url ? '<span class="admin-pill is-green">🔗 ลิงก์บนภาพ</span>' : ''}
                          </div>
                        </div>
                        <div class="admin-ann-item-title">${esc(item.title)}</div>
                        ${item.subtitle ? `<div class="admin-ann-item-sub">${esc(item.subtitle)}</div>` : ''}
                        ${
                          item.image_url
                            ? `<div class="admin-ann-thumb" style="background-image:url('${esc(item.image_url)}')"></div>`
                            : ''
                        }
                        <div class="admin-ann-item-actions">
                          <button type="button" class="btn btn-xs btn-outline-secondary" data-ann-toggle="${esc(item.id)}">
                            ${item.is_active ? '⏸️ ปิดชั่วคราว' : '▶️ เปิดใช้งาน'}
                          </button>
                          <button type="button" class="btn btn-xs btn-primary" data-ann-edit="${esc(item.id)}">
                            ✏️ แก้ไข
                          </button>
                          <button type="button" class="btn btn-xs btn-outline-danger" data-ann-delete="${esc(item.id)}">
                            🗑️ ลบ
                          </button>
                        </div>
                      </article>
                    `;
                  })
                  .join('')
          }
        </div>
      </section>
    </div>
  `;
}

function syncDraftFromForm(form: HTMLFormElement): void {
  aState.draft.title = form.querySelector<HTMLInputElement>('[name="title"]')?.value || '';
  aState.draft.subtitle = form.querySelector<HTMLInputElement>('[name="subtitle"]')?.value || '';
  aState.draft.body = form.querySelector<HTMLTextAreaElement>('[name="body"]')?.value || '';
  aState.draft.category = (form.querySelector<HTMLSelectElement>('[name="category"]')?.value as AnnouncementCategory) || 'news';
  aState.draft.bannerTheme = (form.querySelector<HTMLSelectElement>('[name="bannerTheme"]')?.value as AnnouncementBannerTheme) || 'emerald';
  const rawUrlInput = form.querySelector<HTMLInputElement>('[name="imageUrl"]')?.value || '';
  if (rawUrlInput.trim().length > 0) {
    aState.draft.imageUrl = rawUrlInput.trim();
  } else if (!isUploadedDataImage(aState.draft.imageUrl)) {
    aState.draft.imageUrl = '';
  }
  aState.draft.imageLinkUrl = form.querySelector<HTMLInputElement>('[name="imageLinkUrl"]')?.value || '';
  aState.draft.actionTab = form.querySelector<HTMLSelectElement>('[name="actionTab"]')?.value || '';
  aState.draft.actionLabel = form.querySelector<HTMLInputElement>('[name="actionLabel"]')?.value || '';
  aState.draft.priority = Number(form.querySelector<HTMLInputElement>('[name="priority"]')?.value || 100);
  aState.draft.startsAt = form.querySelector<HTMLInputElement>('[name="startsAt"]')?.value || '';
  aState.draft.endsAt = form.querySelector<HTMLInputElement>('[name="endsAt"]')?.value || '';
  aState.draft.isActive = Boolean(form.querySelector<HTMLInputElement>('[name="isActive"]')?.checked);
  aState.draft.showInSlideshow = Boolean(form.querySelector<HTMLInputElement>('[name="showInSlideshow"]')?.checked);
  aState.draft.showPopupOnLogin = Boolean(form.querySelector<HTMLInputElement>('[name="showPopupOnLogin"]')?.checked);
}

export function bindAdminAnnouncementsPanelEvents(
  container: HTMLElement,
  opts: { onStateChange: () => void; onUnauthorized: () => void }
): void {
  if (!isAdminBackendConfigured()) return;

  if (!aState.loadedOnce && !aState.loading) {
    void refreshAnnouncementsList(opts.onStateChange, opts.onUnauthorized);
  }

  container.querySelector('#btn-ann-refresh')?.addEventListener('click', () => {
    void refreshAnnouncementsList(opts.onStateChange, opts.onUnauthorized);
  });

  const resetDraft = () => {
    aState.draft = createEmptyDraft();
    opts.onStateChange();
  };
  container.querySelector('#btn-ann-new-draft')?.addEventListener('click', resetDraft);
  container.querySelector('#btn-ann-reset-form')?.addEventListener('click', resetDraft);

  const form = container.querySelector<HTMLFormElement>('#form-admin-announcement');
  if (form) {
    const updateLivePreviewOnly = () => {
      syncDraftFromForm(form);
      const previewEl = container.querySelector('#admin-ann-live-preview');
      if (previewEl && previewEl.parentElement) {
        const temp = document.createElement('div');
        temp.innerHTML = renderSlideshowPreviewCardHtml(aState.draft);
        const nextCard = temp.firstElementChild;
        if (nextCard) previewEl.replaceWith(nextCard);
      }
    };

    form.addEventListener('input', updateLivePreviewOnly);
    form.addEventListener('change', updateLivePreviewOnly);

    form.querySelectorAll<HTMLButtonElement>('[data-ann-img-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const url = btn.dataset.annImgPreset ?? '';
        aState.draft.imageUrl = url;
        const input = form.querySelector<HTMLInputElement>('[name="imageUrl"]');
        if (input) {
          input.value = url;
        }
        opts.onStateChange();
      });
    });

    const uploadInput = form.querySelector<HTMLInputElement>('#input-ann-upload-image');
    uploadInput?.addEventListener('change', async () => {
      const file = uploadInput.files?.[0];
      if (!file) return;
      try {
        if (!file.type.startsWith('image/')) {
          showToast('⚠️ กรุณาเลือกไฟล์รูปภาพ (.png, .jpg, .webp)', 'error');
          return;
        }
        const dataUri = await compressBannerImageFileToDataUri(file);
        aState.draft.imageUrl = dataUri;
        const urlInput = form.querySelector<HTMLInputElement>('[name="imageUrl"]');
        if (urlInput) urlInput.value = '';
        showToast(`📤 อัปโหลดและบีบอัดรูปแบนเนอร์แล้ว (~${estimateDataUriKb(dataUri)} KB)`, 'success');
        opts.onStateChange();
      } catch (err) {
        showToast(`❌ ${err instanceof Error ? err.message : 'อัปโหลดรูปไม่สำเร็จ'}`, 'error');
      } finally {
        uploadInput.value = '';
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      syncDraftFromForm(form);
      const d = aState.draft;
      if (!d.title.trim()) {
        showToast('⚠️ กรุณากรอกหัวข้อประกาศ', 'error');
        return;
      }

      aState.saving = true;
      opts.onStateChange();
      try {
        const res = await adminUpsertAnnouncement({
          id: d.id,
          title: d.title.trim(),
          subtitle: d.subtitle.trim(),
          body: d.body,
          category: d.category,
          imageUrl: d.imageUrl.trim() || null,
          imageLinkUrl: d.imageLinkUrl.trim() || null,
          bannerTheme: d.bannerTheme,
          actionLabel: d.actionLabel.trim() || null,
          actionTab: d.actionTab.trim() || null,
          priority: Number.isFinite(d.priority) ? Math.floor(d.priority) : 100,
          isActive: d.isActive,
          showInSlideshow: d.showInSlideshow,
          showPopupOnLogin: d.showPopupOnLogin,
          startsAt: datetimeLocalToIso(d.startsAt),
          endsAt: datetimeLocalToIso(d.endsAt),
        });
        if (res.unauthorized) {
          opts.onUnauthorized();
          return;
        }
        if (res.ok) {
          showToast(d.id ? '✅ บันทึกการแก้ไขประกาศแล้ว' : '🚀 เผยแพร่ประกาศใหม่สำเร็จ!', 'success');
          aState.draft = createEmptyDraft();
          await Promise.all([
            refreshAnnouncementsList(opts.onStateChange, opts.onUnauthorized),
            fetchActiveAnnouncements(true),
          ]);
        } else {
          showToast(`❌ ${res.error || 'บันทึกประกาศไม่สำเร็จ'}`, 'error');
        }
      } finally {
        aState.saving = false;
        opts.onStateChange();
      }
    });
  }

  // Edit button
  container.querySelectorAll<HTMLButtonElement>('[data-ann-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.annEdit;
      const item = aState.items.find((x) => x.id === id);
      if (!item) return;
      aState.draft = {
        id: item.id,
        title: item.title,
        subtitle: item.subtitle || '',
        body: item.body || '',
        category: item.category,
        imageUrl: item.image_url || '',
        imageLinkUrl: item.image_link_url || '',
        bannerTheme: item.banner_theme || 'emerald',
        actionLabel: item.action_label || '',
        actionTab: item.action_tab || '',
        priority: item.priority ?? 100,
        isActive: item.is_active,
        showInSlideshow: item.show_in_slideshow,
        showPopupOnLogin: item.show_popup_on_login,
        startsAt: isoToDatetimeLocal(item.starts_at),
        endsAt: isoToDatetimeLocal(item.ends_at),
      };
      opts.onStateChange();
    });
  });

  // Quick toggle active
  container.querySelectorAll<HTMLButtonElement>('[data-ann-toggle]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.annToggle;
      const item = aState.items.find((x) => x.id === id);
      if (!item) return;
      const res = await adminUpsertAnnouncement({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle,
        body: item.body,
        category: item.category,
        imageUrl: item.image_url,
        imageLinkUrl: item.image_link_url,
        bannerTheme: item.banner_theme,
        actionLabel: item.action_label,
        actionTab: item.action_tab,
        priority: item.priority,
        isActive: !item.is_active,
        showInSlideshow: item.show_in_slideshow,
        showPopupOnLogin: item.show_popup_on_login,
        startsAt: item.starts_at,
        endsAt: item.ends_at,
      });
      if (res.unauthorized) {
        opts.onUnauthorized();
        return;
      }
      if (res.ok) {
        showToast(!item.is_active ? '▶️ เปิดแสดงประกาศแล้ว' : '⏸️ ปิดประกาศชั่วคราวแล้ว', 'info');
        await Promise.all([
          refreshAnnouncementsList(opts.onStateChange, opts.onUnauthorized),
          fetchActiveAnnouncements(true),
        ]);
      } else {
        showToast(`❌ ${res.error || 'อัปเดตสถานะไม่สำเร็จ'}`, 'error');
      }
    });
  });

  // Delete button
  container.querySelectorAll<HTMLButtonElement>('[data-ann-delete]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.annDelete;
      const item = aState.items.find((x) => x.id === id);
      if (!item) return;
      if (!window.confirm(`ยืนยันลบประกาศ "${item.title}" ถาวร?`)) return;
      const res = await adminDeleteAnnouncement(item.id);
      if (res.unauthorized) {
        opts.onUnauthorized();
        return;
      }
      if (res.ok) {
        if (aState.draft.id === item.id) aState.draft = createEmptyDraft();
        showToast('🗑️ ลบประกาศเรียบร้อยแล้ว', 'info');
        await Promise.all([
          refreshAnnouncementsList(opts.onStateChange, opts.onUnauthorized),
          fetchActiveAnnouncements(true),
        ]);
      } else {
        showToast(`❌ ${res.error || 'ลบประกาศไม่สำเร็จ'}`, 'error');
      }
    });
  });
}

