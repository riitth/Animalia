/**
 * Admin Players, Ban Management, Compensation Gifts & Audit Logs Panel
 * แท็บ "👥 ผู้เล่น & ชดเชย" ในระบบจัดการหลังบ้าน (Admin Console)
 */

import {
  isAdminBackendConfigured,
  adminFetchDashboardStats,
  adminFetchPlayers,
  adminFetchPlayerDetail,
  adminSetPlayerBan,
  adminForceLogoutPlayer,
  adminResetPlayerPassword,
  adminSendGift,
  adminFetchGifts,
  adminRevokeGift,
  adminFetchAuditLogs,
  type AdminDashboardStats,
  type AdminPlayerFilter,
  type AdminPlayerRow,
  type AdminPlayerDetail,
  type AdminGiftRecord,
  type AdminAuditLogRow,
} from '../engine/admin_service';
import {
  formatGiftRewardsSummary,
  type GiftRewardPayload,
} from '../engine/announcement_service';
import { showToast } from './toast';

interface PlayersPanelState {
  loadedOnce: boolean;
  loading: boolean;
  error: string;
  stats: AdminDashboardStats | null;
  search: string;
  filter: AdminPlayerFilter;
  limit: number;
  offset: number;
  total: number;
  players: AdminPlayerRow[];
  selectedAccountId: string | null;
  detailLoading: boolean;
  detail: AdminPlayerDetail | null;
  showSaveJson: boolean;
  gifts: AdminGiftRecord[];
  auditLogs: AdminAuditLogRow[];
  subSection: 'players' | 'gifts' | 'audit';
  busyAction: boolean;
}

const pState: PlayersPanelState = {
  loadedOnce: false,
  loading: false,
  error: '',
  stats: null,
  search: '',
  filter: 'all',
  limit: 20,
  offset: 0,
  total: 0,
  players: [],
  selectedAccountId: null,
  detailLoading: false,
  detail: null,
  showSaveJson: false,
  gifts: [],
  auditLogs: [],
  subSection: 'players',
  busyAction: false,
};

function esc(str: string | null | undefined): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatThaiDateTime(iso: string | null | undefined): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleString('th-TH', {
    year: '2-digit',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatRelativeTime(iso: string | null | undefined): string {
  if (!iso) return '-';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms) || ms <= 0) return '-';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return 'เมื่อสักครู่';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} นาทีที่แล้ว`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} ชม.ที่แล้ว`;
  return `${Math.floor(diffSec / 86400)} วันที่แล้ว`;
}

function parsePositiveInt(val: string | undefined): number {
  const n = Math.floor(Number(val || 0));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function collectRewardsFromForm(form: HTMLFormElement): GiftRewardPayload {
  const get = (name: string) =>
    parsePositiveInt(form.querySelector<HTMLInputElement>(`[name="${name}"]`)?.value);
  const rewards: GiftRewardPayload = {};
  const gold = get('gold');
  const crystals = get('crystals');
  const food = get('food');
  const goldEggs = get('goldEggs');
  const towerKeys = get('towerKeys');
  const dungeonTickets = get('dungeonTickets');
  const enhanceStones = get('enhanceStones');
  const arcaneDust = get('arcaneDust');
  const arenaMedals = get('arenaMedals');
  if (gold > 0) rewards.gold = gold;
  if (crystals > 0) rewards.crystals = crystals;
  if (food > 0) rewards.food = food;
  if (goldEggs > 0) rewards.goldEggs = goldEggs;
  if (towerKeys > 0) rewards.towerKeys = towerKeys;
  if (dungeonTickets > 0) rewards.dungeonTickets = dungeonTickets;
  if (enhanceStones > 0) rewards.enhanceStones = enhanceStones;
  if (arcaneDust > 0) rewards.arcaneDust = arcaneDust;
  if (arenaMedals > 0) rewards.arenaMedals = arenaMedals;
  return rewards;
}

export function resetAdminPlayersPanelCache(): void {
  pState.loadedOnce = false;
  pState.selectedAccountId = null;
  pState.detail = null;
  pState.error = '';
}

async function refreshAllPlayersData(onStateChange: () => void, onUnauthorized: () => void): Promise<void> {
  if (!isAdminBackendConfigured()) return;
  pState.loading = true;
  pState.error = '';
  onStateChange();

  try {
    const [statsRes, listRes, giftsRes, logsRes] = await Promise.all([
      adminFetchDashboardStats(),
      adminFetchPlayers({
        search: pState.search,
        filter: pState.filter,
        limit: pState.limit,
        offset: pState.offset,
      }),
      adminFetchGifts(40),
      adminFetchAuditLogs(40),
    ]);

    if (statsRes.unauthorized || listRes.unauthorized || giftsRes.unauthorized || logsRes.unauthorized) {
      onUnauthorized();
      return;
    }

    if (statsRes.ok && statsRes.data) pState.stats = statsRes.data;
    if (listRes.ok && listRes.data) {
      pState.total = listRes.data.total;
      pState.players = listRes.data.items;
    } else if (!listRes.ok) {
      pState.error = listRes.error || 'ไม่สามารถโหลดรายชื่อผู้เล่นได้';
    }
    if (giftsRes.ok && giftsRes.data) pState.gifts = giftsRes.data;
    if (logsRes.ok && logsRes.data) pState.auditLogs = logsRes.data;
    pState.loadedOnce = true;
  } finally {
    pState.loading = false;
    onStateChange();
  }
}

async function loadSelectedPlayerDetail(
  accountId: string,
  onStateChange: () => void,
  onUnauthorized: () => void
): Promise<void> {
  pState.selectedAccountId = accountId;
  pState.detailLoading = true;
  pState.showSaveJson = false;
  onStateChange();

  try {
    const res = await adminFetchPlayerDetail(accountId);
    if (res.unauthorized) {
      onUnauthorized();
      return;
    }
    if (res.ok && res.data) {
      pState.detail = res.data;
    } else {
      showToast(`❌ ${res.error || 'โหลดข้อมูลผู้เล่นไม่สำเร็จ'}`, 'error');
      pState.detail = null;
    }
  } finally {
    pState.detailLoading = false;
    onStateChange();
  }
}

function renderRewardInputsGridHtml(prefix: string): string {
  return `
    <div class="admin-reward-inputs-grid">
      <label class="admin-mini-field"><span>🪙 ทอง</span><input type="number" min="0" step="100" name="gold" id="${prefix}-gold" placeholder="0" /></label>
      <label class="admin-mini-field"><span>💎 เพชร</span><input type="number" min="0" step="10" name="crystals" id="${prefix}-crystals" placeholder="0" /></label>
      <label class="admin-mini-field"><span>🍖 เสบียง</span><input type="number" min="0" step="50" name="food" id="${prefix}-food" placeholder="0" /></label>
      <label class="admin-mini-field"><span>🟡 ไข่ทองคำ</span><input type="number" min="0" step="1" name="goldEggs" id="${prefix}-eggs" placeholder="0" /></label>
      <label class="admin-mini-field"><span>🔑 กุญแจหอคอย</span><input type="number" min="0" step="1" name="towerKeys" id="${prefix}-tkeys" placeholder="0" /></label>
      <label class="admin-mini-field"><span>🎟️ ตั๋วดันเจี้ยน</span><input type="number" min="0" step="1" name="dungeonTickets" id="${prefix}-dtick" placeholder="0" /></label>
      <label class="admin-mini-field"><span>🔨 หินเสริมพลัง</span><input type="number" min="0" step="5" name="enhanceStones" id="${prefix}-stones" placeholder="0" /></label>
      <label class="admin-mini-field"><span>🔮 ผงมนตรา</span><input type="number" min="0" step="10" name="arcaneDust" id="${prefix}-dust" placeholder="0" /></label>
      <label class="admin-mini-field"><span>🏅 เหรียญ PvP</span><input type="number" min="0" step="10" name="arenaMedals" id="${prefix}-arena" placeholder="0" /></label>
    </div>
  `;
}

function renderPlayerDetailModalHtml(): string {
  if (!pState.selectedAccountId) return '';
  if (pState.detailLoading) {
    return `
      <div class="admin-modal-backdrop" id="admin-player-modal-backdrop">
        <div class="admin-modal-card">
          <div class="admin-loading-box">⏳ กำลังโหลดข้อมูลผู้เล่น <code>${esc(pState.selectedAccountId)}</code> ...</div>
        </div>
      </div>
    `;
  }
  const d = pState.detail;
  if (!d) return '';

  const saveJsonStr = d.save_json ? JSON.stringify(d.save_json, null, 2) : '';
  const saveSizeKb = saveJsonStr ? (new Blob([saveJsonStr]).size / 1024).toFixed(1) : '0';

  return `
    <div class="admin-modal-backdrop" id="admin-player-modal-backdrop">
      <div class="admin-modal-card admin-modal-xl">
        <div class="admin-modal-header">
          <div>
            <h3>👤 จัดการผู้เล่น: ${esc(d.display_name)}</h3>
            <div class="admin-modal-sub">
              ID: <code>${esc(d.account_id)}</code>
              <button type="button" class="btn btn-xs btn-outline-secondary" data-copy-id="${esc(d.account_id)}">📋 คัดลอก ID</button>
              <span class="admin-pill ${d.account_type === 'email' ? 'is-blue' : 'is-gray'}">${d.account_type === 'email' ? '📧 บัญชีอีเมล' : '👤 Guest ทดลองเล่น'}</span>
              ${d.is_banned ? '<span class="admin-pill is-red">🚫 ถูกแบนอยู่</span>' : '<span class="admin-pill is-green">✅ ปกติ</span>'}
            </div>
          </div>
          <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-close-player-modal">✕ ปิด</button>
        </div>

        <div class="admin-detail-grid">
          <!-- ซ้าย: ข้อมูลบัญชี & เซฟ + จัดการแบน -->
          <div class="admin-detail-col">
            <div class="admin-subcard">
              <h4>📊 ข้อมูลบัญชีและเซฟล่าสุด</h4>
              <div class="admin-kv-list">
                <div class="admin-kv-row"><span>อีเมล</span><strong>${esc(d.email || 'ยังไม่ผูกอีเมล (Guest)')}</strong></div>
                <div class="admin-kv-row"><span>เลเวล / ด่านที่ผ่าน / สัตว์เลี้ยง</span><strong>Lv.${d.player_level} • 🗺️ ${d.cleared_stages_count} ด่าน • 🐾 ${d.owned_heroes_count} ตัว</strong></div>
                <div class="admin-kv-row"><span>ทรัพยากรหลัก</span><strong>🪙 ${d.gold.toLocaleString()} • 💎 ${d.crystals.toLocaleString()}</strong></div>
                <div class="admin-kv-row"><span>ออนไลน์ล่าสุด</span><strong>${formatRelativeTime(d.last_seen_at)} (${formatThaiDateTime(d.last_seen_at)})</strong></div>
                <div class="admin-kv-row"><span>เซฟคลาวด์ล่าสุด</span><strong>${d.has_cloud_save ? `v${d.save_version} • ${formatThaiDateTime(d.cloud_updated_at)} (${saveSizeKb} KB)` : 'ไม่มีเซฟคลาวด์ (Guest ในเครื่อง)'}</strong></div>
                <div class="admin-kv-row"><span>เริ่มเล่นครั้งแรก</span><strong>${formatThaiDateTime(d.created_at)}</strong></div>
              </div>

              <div class="admin-btn-group" style="margin-top:10px;">
                ${
                  d.has_cloud_save
                    ? `
                      <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-toggle-save-json">
                        ${pState.showSaveJson ? '🙈 ซ่อน Save JSON' : '📄 ดู Save JSON ล่าสุด'}
                      </button>
                      <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-download-player-save">
                        ⬇️ ดาวน์โหลด Save .json
                      </button>
                      <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-force-logout-player" ${pState.busyAction ? 'disabled' : ''}>
                        🚪 เตะออกจากระบบ (Force Logout)
                      </button>
                    `
                    : `<span class="admin-muted-note">💡 บัญชี Guest ยังไม่ผูกอีเมล จึงมีเฉพาะข้อมูลสถานะภาพรวม (แต่สามารถแบนและส่งของชดเชยได้ทันที)</span>`
                }
              </div>

              ${
                pState.showSaveJson && saveJsonStr
                  ? `<pre class="admin-json-preview">${esc(saveJsonStr.slice(0, 12000))}${saveJsonStr.length > 12000 ? '\n... (ตัดแสดงบางส่วน กดปุ่มดาวน์โหลดเพื่อดูทั้งหมด)' : ''}</pre>`
                  : ''
              }
            </div>

            <div class="admin-subcard ${d.is_banned ? 'is-danger-card' : ''}">
              <h4>🛡️ จัดการสถานะการแบน (Ban / Unban)</h4>
              ${
                d.is_banned
                  ? `
                    <div class="admin-ban-status-box">
                      <div><strong>สถานะ:</strong> 🚫 บัญชีนี้ถูกระงับการใช้งานอยู่</div>
                      <div><strong>เหตุผล:</strong> ${esc(d.ban_reason || '-')}</div>
                      <div><strong>ระยะเวลา:</strong> ${d.banned_until ? `ปลดอัตโนมัติ ${formatThaiDateTime(d.banned_until)}` : 'แบนถาวร'}</div>
                    </div>
                    <button type="button" class="btn btn-sm btn-primary" id="btn-unban-player" ${pState.busyAction ? 'disabled' : ''}>
                      ✅ ปลดแบนบัญชีนี้ทันที
                    </button>
                  `
                  : `
                    <form id="form-ban-player" class="admin-inline-form">
                      <div class="admin-form-row">
                        <label>ระยะเวลาแบน</label>
                        <select name="durationHours" class="admin-input">
                          <option value="24">24 ชั่วโมง (1 วัน)</option>
                          <option value="72">3 วัน</option>
                          <option value="168">7 วัน</option>
                          <option value="720">30 วัน</option>
                          <option value="0">แบนถาวร (Permanent)</option>
                        </select>
                      </div>
                      <div class="admin-form-row">
                        <label>เหตุผลการแบน (ผู้เล่นจะเห็นข้อความนี้)</label>
                        <input type="text" name="reason" class="admin-input" placeholder="เช่น ตรวจพบการดัดแปลงข้อมูลเกม / ละเมิดกฎ..." required />
                      </div>
                      <button type="submit" class="btn btn-sm btn-outline-danger" ${pState.busyAction ? 'disabled' : ''}>
                        🚫 ยืนยันแบนบัญชีนี้
                      </button>
                    </form>
                  `
              }
            </div>

            ${
              d.account_type === 'email' || d.has_cloud_save
                ? `
                  <div class="admin-subcard">
                    <h4>🔑 รีเซ็ตรหัสผ่านผู้เล่น (กรณีผู้เล่นลืมรหัส)</h4>
                    <form id="form-reset-player-password" class="admin-inline-form">
                      <div class="admin-form-row">
                        <label>รหัสผ่านใหม่ (อย่างน้อย 4 ตัวอักษร)</label>
                        <div class="admin-form-row-inline">
                          <input type="text" name="newPassword" id="input-admin-reset-pw" class="admin-input" placeholder="กรอกรหัสผ่านชั่วคราว หรือกดสุ่ม" minlength="4" required />
                          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-gen-temp-player-pw">🎲 สุ่มรหัส</button>
                        </div>
                      </div>
                      <div class="admin-form-row">
                        <label>หมายเหตุ (บันทึกใน Audit Log)</label>
                        <input type="text" name="reason" class="admin-input" placeholder="เช่น ผู้เล่นแจ้งลืมรหัสผ่านทางแชท" />
                      </div>
                      <button type="submit" class="btn btn-sm btn-primary" ${pState.busyAction ? 'disabled' : ''}>
                        🔑 ยืนยันรีเซ็ตรหัสผ่าน & ล้างเซสชันเก่า
                      </button>
                    </form>
                  </div>
                `
                : ''
            }
          </div>

          <!-- ขวา: ส่งของชดเชยรายบุคคล + ประวัติของขวัญ & Audit -->
          <div class="admin-detail-col">
            <div class="admin-subcard">
              <h4>🎁 ส่งของขวัญ / ชดเชยให้ผู้เล่นคนนี้</h4>
              <form id="form-send-personal-gift" class="admin-inline-form">
                <div class="admin-form-row">
                  <label>หัวข้อจดหมายชดเชย</label>
                  <input type="text" name="title" class="admin-input" value="ของขวัญชดเชยจากทีมงาน Animalia" required />
                </div>
                <div class="admin-form-row">
                  <label>ข้อความถึงผู้เล่น</label>
                  <textarea name="message" class="admin-input" rows="2" placeholder="ขออภัยในความไม่สะดวก ทีมงานขอมอบทรัพยากรชดเชยให้ครับ"></textarea>
                </div>
                ${renderRewardInputsGridHtml('pgift')}
                <div class="admin-form-row-inline">
                  <label class="admin-mini-field">
                    <span>อายุของขวัญ (วัน)</span>
                    <input type="number" min="1" max="365" name="expiresDays" value="30" />
                  </label>
                  <button type="submit" class="btn btn-sm btn-gold" ${pState.busyAction ? 'disabled' : ''}>
                    📨 ส่งของชดเชยให้ผู้เล่นนี้
                  </button>
                </div>
              </form>
            </div>

            <div class="admin-subcard">
              <h4>📜 ประวัติของขวัญ & Audit ล่าสุดของบัญชีนี้</h4>
              ${
                d.recent_gifts.length > 0
                  ? `<div class="admin-mini-list">
                      ${d.recent_gifts
                        .slice(0, 6)
                        .map(
                          (g) => `
                            <div class="admin-mini-list-row">
                              <div>
                                <strong>${esc(g.title)}</strong> ${g.is_global ? '<span class="admin-pill is-blue">ทั้งเซิร์ฟ</span>' : '<span class="admin-pill is-amber">รายบุคคล</span>'}
                                <div class="admin-muted-note">${esc(formatGiftRewardsSummary(g.rewards_json).join(' • ') || '-')}</div>
                              </div>
                              <span class="admin-pill ${g.claimed ? 'is-green' : 'is-gray'}">${g.claimed ? 'รับแล้ว' : 'รอรับ'}</span>
                            </div>
                          `
                        )
                        .join('')}
                    </div>`
                  : '<div class="admin-muted-note">ยังไม่มีรายการของขวัญสำหรับผู้เล่นนี้</div>'
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderAdminPlayersPanelHtml(): string {
  if (!isAdminBackendConfigured()) {
    return `
      <div class="admin-panel-card">
        <h3>⚠️ ยังไม่ได้เชื่อมต่อ Supabase</h3>
        <p class="admin-muted-note">
          ฟีเจอร์ติดตามผู้เล่น จัดการแบน และส่งของชดเชย ต้องตั้งค่า <code>VITE_SUPABASE_URL</code> และ <code>VITE_SUPABASE_ANON_KEY</code> พร้อมรันสคริปต์ <code>supabase/admin_backoffice.sql</code> ก่อนใช้งานครับ
        </p>
      </div>
    `;
  }

  const st = pState.stats;
  const pageNum = Math.floor(pState.offset / pState.limit) + 1;
  const totalPages = Math.max(1, Math.ceil(pState.total / pState.limit));

  return `
    <div class="admin-players-wrap">
      <!-- KPI Summary -->
      <div class="admin-kpi-grid">
        <div class="admin-kpi-card">
          <div class="admin-kpi-label">👥 ผู้เล่นทั้งหมด</div>
          <div class="admin-kpi-num">${st ? st.totalPlayers.toLocaleString() : '—'}</div>
          <div class="admin-kpi-sub">📧 อีเมล ${st ? st.emailPlayers : '—'} • 👤 Guest ${st ? st.guestPlayers : '—'}</div>
        </div>
        <div class="admin-kpi-card is-green">
          <div class="admin-kpi-label">🟢 เคลื่อนไหวใน 24 ชม.</div>
          <div class="admin-kpi-num">${st ? st.active24h.toLocaleString() : '—'}</div>
          <div class="admin-kpi-sub">✨ ผู้เล่นใหม่ 7 วัน: +${st ? st.new7d : '—'}</div>
        </div>
        <div class="admin-kpi-card is-red">
          <div class="admin-kpi-label">🚫 บัญชีที่ถูกแบน</div>
          <div class="admin-kpi-num">${st ? st.bannedCount.toLocaleString() : '—'}</div>
          <div class="admin-kpi-sub">บล็อกล็อกอิน &amp; ซ่อนจาก PvP</div>
        </div>
        <div class="admin-kpi-card is-amber">
          <div class="admin-kpi-label">🎁 ชดเชย &amp; ประกาศออนไลน์</div>
          <div class="admin-kpi-num">${st ? st.activeGifts : '—'} / ${st ? st.activeAnnouncements : '—'}</div>
          <div class="admin-kpi-sub">ของขวัญเปิดรับ / ประกาศเปิดอยู่</div>
        </div>
      </div>

      <!-- Sub-section Switcher -->
      <div class="admin-section-tabs">
        <button type="button" class="btn btn-sm ${pState.subSection === 'players' ? 'btn-primary' : 'btn-outline-secondary'}" data-players-sub="players">
          📋 รายชื่อผู้เล่นทั้งหมด (${pState.total})
        </button>
        <button type="button" class="btn btn-sm ${pState.subSection === 'gifts' ? 'btn-primary' : 'btn-outline-secondary'}" data-players-sub="gifts">
          🎁 ส่งชดเชยทั้งเซิร์ฟเวอร์ &amp; ประวัติของขวัญ (${pState.gifts.length})
        </button>
        <button type="button" class="btn btn-sm ${pState.subSection === 'audit' ? 'btn-primary' : 'btn-outline-secondary'}" data-players-sub="audit">
          📜 ประวัติการทำงานแอดมิน (${pState.auditLogs.length})
        </button>
        <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-players-refresh" ${pState.loading ? 'disabled' : ''}>
          ${pState.loading ? '⏳ กำลังโหลด...' : '🔄 รีเฟรชข้อมูล'}
        </button>
      </div>

      ${pState.error ? `<div class="admin-gate-error">⚠️ ${esc(pState.error)}</div>` : ''}

      ${
        pState.subSection === 'players'
          ? `
            <div class="admin-panel-card">
              <div class="admin-toolbar">
                <form id="form-player-search" class="admin-search-form">
                  <input
                    type="text"
                    id="input-player-search"
                    class="admin-input"
                    value="${esc(pState.search)}"
                    placeholder="ค้นหาด้วย ID ผู้เล่น, ชื่อผู้อัญเชิญ, หรืออีเมล..."
                  />
                  <button type="submit" class="btn btn-sm btn-primary">🔍 ค้นหา</button>
                </form>
                <div class="admin-filter-pills">
                  ${(
                    [
                      ['all', 'ทั้งหมด'],
                      ['email', '📧 อีเมล'],
                      ['guest', '👤 Guest'],
                      ['active24h', '🟢 24 ชม.'],
                      ['banned', '🚫 ถูกแบน'],
                    ] as Array<[AdminPlayerFilter, string]>
                  )
                    .map(
                      ([key, label]) => `
                        <button type="button" class="btn btn-xs ${pState.filter === key ? 'btn-primary' : 'btn-outline-secondary'}" data-player-filter="${key}">
                          ${label}
                        </button>
                      `
                    )
                    .join('')}
                </div>
              </div>

              <div class="admin-table-scroll">
                <table class="admin-table">
                  <thead>
                    <tr>
                      <th>ID / ชื่อผู้อัญเชิญ</th>
                      <th>ประเภท</th>
                      <th>ความคืบหน้า</th>
                      <th>ทรัพยากร</th>
                      <th>ออนไลน์ / เซฟล่าสุด</th>
                      <th>สถานะ</th>
                      <th>จัดการ</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${
                      pState.players.length === 0
                        ? `<tr><td colspan="7" class="admin-table-empty">${pState.loading ? '⏳ กำลังโหลดรายชื่อผู้เล่น...' : 'ยังไม่พบข้อมูลผู้เล่นตามเงื่อนไขที่เลือก'}</td></tr>`
                        : pState.players
                            .map(
                              (pl) => `
                                <tr class="${pl.is_banned ? 'is-banned-row' : ''}">
                                  <td>
                                    <div class="admin-player-name">${esc(pl.display_name)}</div>
                                    <div class="admin-player-id-line">
                                      <code>${esc(pl.account_id)}</code>
                                      ${pl.email ? `<span class="admin-muted-note">• ${esc(pl.email)}</span>` : ''}
                                    </div>
                                  </td>
                                  <td>
                                    <span class="admin-pill ${pl.account_type === 'email' ? 'is-blue' : 'is-gray'}">
                                      ${pl.account_type === 'email' ? '📧 Email' : '👤 Guest'}
                                    </span>
                                    ${pl.has_cloud_save ? `<div class="admin-muted-note">v${pl.save_version}</div>` : ''}
                                  </td>
                                  <td>
                                    <strong>Lv.${pl.player_level}</strong>
                                    <div class="admin-muted-note">🗺️ ${pl.cleared_stages_count} ด่าน • 🐾 ${pl.owned_heroes_count} ตัว</div>
                                  </td>
                                  <td>
                                    <div>🪙 ${pl.gold.toLocaleString()}</div>
                                    <div class="admin-muted-note">💎 ${pl.crystals.toLocaleString()}</div>
                                  </td>
                                  <td>
                                    <strong>${formatRelativeTime(pl.last_seen_at)}</strong>
                                    <div class="admin-muted-note">${formatThaiDateTime(pl.last_seen_at)}</div>
                                  </td>
                                  <td>
                                    ${
                                      pl.is_banned
                                        ? `<span class="admin-pill is-red" title="${esc(pl.ban_reason || '')}">🚫 แบน</span>`
                                        : '<span class="admin-pill is-green">✅ ปกติ</span>'
                                    }
                                  </td>
                                  <td>
                                    <button type="button" class="btn btn-xs btn-primary" data-inspect-player="${esc(pl.account_id)}">
                                      🔍 จัดการ
                                    </button>
                                  </td>
                                </tr>
                              `
                            )
                            .join('')
                    }
                  </tbody>
                </table>
              </div>

              <div class="admin-pagination">
                <span class="admin-muted-note">แสดงหน้า ${pageNum} / ${totalPages} (ทั้งหมด ${pState.total.toLocaleString()} บัญชี)</span>
                <div class="admin-btn-group">
                  <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-players-prev" ${pState.offset <= 0 ? 'disabled' : ''}>← ก่อนหน้า</button>
                  <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-players-next" ${pState.offset + pState.limit >= pState.total ? 'disabled' : ''}>ถัดไป →</button>
                </div>
              </div>
            </div>
          `
          : pState.subSection === 'gifts'
          ? `
            <div class="admin-overview-grid">
              <div class="admin-panel-card">
                <div class="admin-panel-header">
                  <h3>🎁 ส่งของขวัญ / ชดเชย (ทั้งเซิร์ฟเวอร์ หรือ ระบุ ID)</h3>
                  <span class="admin-panel-sub">ผู้เล่นจะเห็นแจ้งเตือนและกดรับเข้าเซฟได้เอง ป้องกันรับซ้ำ</span>
                </div>
                <form id="form-send-global-gift" class="admin-inline-form">
                  <div class="admin-form-row">
                    <label>รหัสผู้เล่นเป้าหมาย (เว้นว่าง = แจกผู้เล่นทุกคนทั้งเซิร์ฟเวอร์)</label>
                    <input type="text" name="targetAccountId" class="admin-input" placeholder="เว้นว่างเพื่อแจกทุกคน หรือใส่ acc_..." />
                  </div>
                  <div class="admin-form-row">
                    <label>หัวข้อของขวัญ / ชดเชย</label>
                    <input type="text" name="title" class="admin-input" placeholder="เช่น ของขวัญชดเชยปิดปรับปรุงเซิร์ฟเวอร์" required />
                  </div>
                  <div class="admin-form-row">
                    <label>ข้อความรายละเอียด</label>
                    <textarea name="message" class="admin-input" rows="2" placeholder="ขอบคุณที่ร่วมผจญภัยใน Animalia: Wild Heroes ครับ!"></textarea>
                  </div>
                  ${renderRewardInputsGridHtml('ggift')}
                  <div class="admin-form-row-inline">
                    <label class="admin-mini-field">
                      <span>หมดอายุใน (วัน)</span>
                      <input type="number" min="1" max="365" name="expiresDays" value="14" />
                    </label>
                    <button type="submit" class="btn btn-sm btn-gold" ${pState.busyAction ? 'disabled' : ''}>
                      🎁 ส่งของขวัญชดเชยเดี๋ยวนี้
                    </button>
                  </div>
                </form>
              </div>

              <div class="admin-panel-card">
                <div class="admin-panel-header">
                  <h3>📦 ประวัติของขวัญที่ส่งออกไปแล้ว</h3>
                  <span class="admin-panel-sub">ดูยอดคนกดรับและปิดรับได้ทันที</span>
                </div>
                <div class="admin-mini-list">
                  ${
                    pState.gifts.length === 0
                      ? '<div class="admin-muted-note">ยังไม่มีประวัติการส่งของขวัญชดเชย</div>'
                      : pState.gifts
                          .map(
                            (g) => `
                              <div class="admin-mini-list-row">
                                <div>
                                  <strong>${esc(g.title)}</strong>
                                  ${g.target_account_id ? `<span class="admin-pill is-amber">🎯 ${esc(g.target_account_id)}</span>` : '<span class="admin-pill is-blue">🌍 ทุกคน</span>'}
                                  ${g.is_active ? '<span class="admin-pill is-green">เปิดรับอยู่</span>' : '<span class="admin-pill is-gray">ปิดรับแล้ว</span>'}
                                  <div class="admin-muted-note">${esc(formatGiftRewardsSummary(g.rewards_json).join(' • ') || '-')}</div>
                                  <div class="admin-muted-note">กดรับแล้ว ${g.claim_count} คน • ส่งเมื่อ ${formatThaiDateTime(g.created_at)}</div>
                                </div>
                                ${
                                  g.is_active
                                    ? `<button type="button" class="btn btn-xs btn-outline-danger" data-revoke-gift="${esc(g.id)}">ปิดรับ</button>`
                                    : ''
                                }
                              </div>
                            `
                          )
                          .join('')
                  }
                </div>
              </div>
            </div>
          `
          : `
            <div class="admin-panel-card">
              <div class="admin-panel-header">
                <h3>📜 ประวัติการทำงานของแอดมิน (Admin Audit Logs)</h3>
                <span class="admin-panel-sub">บันทึกรายการสำคัญย้อนหลัง 40 รายการล่าสุด</span>
              </div>
              <div class="admin-table-scroll">
                <table class="admin-table">
                  <thead>
                    <tr>
                      <th>เวลา</th>
                      <th>คำสั่ง</th>
                      <th>เป้าหมาย</th>
                      <th>รายละเอียด</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${
                      pState.auditLogs.length === 0
                        ? '<tr><td colspan="4" class="admin-table-empty">ยังไม่มีประวัติ Audit Log</td></tr>'
                        : pState.auditLogs
                            .map(
                              (log) => `
                                <tr>
                                  <td>${formatThaiDateTime(log.created_at)}</td>
                                  <td><code>${esc(log.action)}</code></td>
                                  <td><code>${esc(log.target_id || '-')}</code></td>
                                  <td><span class="admin-muted-note">${esc(JSON.stringify(log.detail_json || {}))}</span></td>
                                </tr>
                              `
                            )
                            .join('')
                    }
                  </tbody>
                </table>
              </div>
            </div>
          `
      }

      ${renderPlayerDetailModalHtml()}
    </div>
  `;
}

export function bindAdminPlayersPanelEvents(
  container: HTMLElement,
  opts: { onStateChange: () => void; onUnauthorized: () => void }
): void {
  if (!isAdminBackendConfigured()) return;

  if (!pState.loadedOnce && !pState.loading) {
    void refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized);
  }

  container.querySelector('#btn-players-refresh')?.addEventListener('click', () => {
    void refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-players-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.playersSub as 'players' | 'gifts' | 'audit' | undefined;
      if (!target || target === pState.subSection) return;
      pState.subSection = target;
      opts.onStateChange();
    });
  });

  // Search & Filter
  const searchForm = container.querySelector<HTMLFormElement>('#form-player-search');
  searchForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    pState.search = container.querySelector<HTMLInputElement>('#input-player-search')?.value.trim() || '';
    pState.offset = 0;
    void refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized);
  });

  container.querySelectorAll<HTMLButtonElement>('[data-player-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.playerFilter as AdminPlayerFilter | undefined;
      if (!f) return;
      pState.filter = f;
      pState.offset = 0;
      void refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized);
    });
  });

  container.querySelector('#btn-players-prev')?.addEventListener('click', () => {
    pState.offset = Math.max(0, pState.offset - pState.limit);
    void refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized);
  });

  container.querySelector('#btn-players-next')?.addEventListener('click', () => {
    if (pState.offset + pState.limit < pState.total) {
      pState.offset += pState.limit;
      void refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized);
    }
  });

  // Open Player Detail Modal
  container.querySelectorAll<HTMLButtonElement>('[data-inspect-player]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const accId = btn.dataset.inspectPlayer;
      if (!accId) return;
      void loadSelectedPlayerDetail(accId, opts.onStateChange, opts.onUnauthorized);
    });
  });

  // Global Gift Form
  const globalGiftForm = container.querySelector<HTMLFormElement>('#form-send-global-gift');
  globalGiftForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const targetAccountId = globalGiftForm.querySelector<HTMLInputElement>('[name="targetAccountId"]')?.value.trim() || '';
    const title = globalGiftForm.querySelector<HTMLInputElement>('[name="title"]')?.value.trim() || '';
    const message = globalGiftForm.querySelector<HTMLTextAreaElement>('[name="message"]')?.value.trim() || '';
    const expiresDays = parsePositiveInt(globalGiftForm.querySelector<HTMLInputElement>('[name="expiresDays"]')?.value) || 14;
    const rewards = collectRewardsFromForm(globalGiftForm);

    if (Object.keys(rewards).length === 0) {
      showToast('⚠️ กรุณาระบุทรัพยากรอย่างน้อย 1 รายการก่อนส่งของขวัญ', 'error');
      return;
    }
    const targetDesc = targetAccountId ? `ผู้เล่น ID: ${targetAccountId}` : 'ผู้เล่นทุกคนทั้งเซิร์ฟเวอร์';
    if (!window.confirm(`ยืนยันส่งของขวัญ "${title}" ให้กับ ${targetDesc}?\nของรางวัล: ${formatGiftRewardsSummary(rewards).join(', ')}`)) {
      return;
    }

    pState.busyAction = true;
    opts.onStateChange();
    try {
      const res = await adminSendGift({
        targetAccountId: targetAccountId || null,
        title,
        message,
        rewards,
        expiresDays,
      });
      if (res.unauthorized) {
        opts.onUnauthorized();
        return;
      }
      if (res.ok) {
        showToast('🎁 ส่งของขวัญชดเชยเรียบร้อยแล้ว!', 'success');
        await refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized);
      } else {
        showToast(`❌ ${res.error || 'ส่งของขวัญไม่สำเร็จ'}`, 'error');
      }
    } finally {
      pState.busyAction = false;
      opts.onStateChange();
    }
  });

  // Revoke Gift
  container.querySelectorAll<HTMLButtonElement>('[data-revoke-gift]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const giftId = btn.dataset.revokeGift;
      if (!giftId) return;
      if (!window.confirm('ยืนยันปิดรับของขวัญรายการนี้? (ผู้ที่ยังไม่ได้รับจะไม่สามารถกดรับได้อีก)')) return;
      const res = await adminRevokeGift(giftId);
      if (res.unauthorized) {
        opts.onUnauthorized();
        return;
      }
      if (res.ok) {
        showToast('✅ ปิดรับของขวัญเรียบร้อยแล้ว', 'info');
        await refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized);
      } else {
        showToast(`❌ ${res.error || 'ปิดรับไม่สำเร็จ'}`, 'error');
      }
    });
  });

  // Player Detail Modal Events
  const backdrop = container.querySelector<HTMLElement>('#admin-player-modal-backdrop');
  if (!backdrop) return;

  const closeModal = () => {
    pState.selectedAccountId = null;
    pState.detail = null;
    pState.showSaveJson = false;
    opts.onStateChange();
  };

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  backdrop.querySelector('#btn-close-player-modal')?.addEventListener('click', closeModal);

  backdrop.querySelectorAll<HTMLButtonElement>('[data-copy-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.dataset.copyId || '';
      try {
        await navigator.clipboard.writeText(id);
        showToast('📋 คัดลอกรหัสผู้เล่นแล้ว', 'success');
      } catch {
        showToast('⚠️ คัดลอกไม่สำเร็จ', 'error');
      }
    });
  });

  backdrop.querySelector('#btn-toggle-save-json')?.addEventListener('click', () => {
    pState.showSaveJson = !pState.showSaveJson;
    opts.onStateChange();
  });

  backdrop.querySelector('#btn-download-player-save')?.addEventListener('click', () => {
    if (!pState.detail?.save_json) return;
    const json = JSON.stringify(pState.detail.save_json, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `animalia-player-${pState.detail.account_id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('⬇️ ดาวน์โหลด Save JSON ของผู้เล่นแล้ว', 'success');
  });

  backdrop.querySelector('#btn-force-logout-player')?.addEventListener('click', async () => {
    if (!pState.detail) return;
    if (!window.confirm(`ยืนยันเตะบัญชี "${pState.detail.display_name}" ออกจากเซสชันคลาวด์ทันที?`)) return;
    pState.busyAction = true;
    opts.onStateChange();
    try {
      const res = await adminForceLogoutPlayer(pState.detail.account_id);
      if (res.unauthorized) {
        opts.onUnauthorized();
        return;
      }
      if (res.ok) {
        showToast('🚪 รีเซ็ตเซสชันผู้เล่นเรียบร้อยแล้ว', 'success');
      } else {
        showToast(`❌ ${res.error || 'ทำรายการไม่สำเร็จ'}`, 'error');
      }
    } finally {
      pState.busyAction = false;
      opts.onStateChange();
    }
  });

  // Reset Player Password Form
  backdrop.querySelector('#btn-gen-temp-player-pw')?.addEventListener('click', () => {
    const pwInput = backdrop.querySelector<HTMLInputElement>('#input-admin-reset-pw');
    if (!pwInput) return;
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let tempPw = '';
    for (let i = 0; i < 8; i++) tempPw += chars[Math.floor(Math.random() * chars.length)];
    pwInput.value = tempPw;
    pwInput.focus();
  });

  const resetPwForm = backdrop.querySelector<HTMLFormElement>('#form-reset-player-password');
  resetPwForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!pState.detail) return;
    const newPassword = (resetPwForm.querySelector<HTMLInputElement>('[name="newPassword"]')?.value || '').trim();
    const reason = (resetPwForm.querySelector<HTMLInputElement>('[name="reason"]')?.value || '').trim();
    if (newPassword.length < 4) {
      showToast('⚠️ รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร', 'error');
      return;
    }
    if (!window.confirm(`ยืนยันรีเซ็ตรหัสผ่านของ "${pState.detail.display_name}" (${pState.detail.email || pState.detail.account_id}) เป็น "${newPassword}"?\nเซสชันเก่าจะถูกเตะออกทันที`)) {
      return;
    }
    pState.busyAction = true;
    opts.onStateChange();
    try {
      const res = await adminResetPlayerPassword({
        accountId: pState.detail.account_id,
        newPassword,
        reason,
      });
      if (res.unauthorized) {
        opts.onUnauthorized();
        return;
      }
      if (res.ok) {
        try {
          await navigator.clipboard?.writeText(newPassword);
        } catch {
          // ignore clipboard error
        }
        showToast(`🔑 รีเซ็ตรหัสผ่านเป็น "${newPassword}" สำเร็จแล้ว (คัดลอกลงคลิปบอร์ดแล้ว)`, 'success');
        const pwInput = resetPwForm.querySelector<HTMLInputElement>('[name="newPassword"]');
        if (pwInput) pwInput.value = '';
      } else {
        showToast(`❌ ${res.error || 'รีเซ็ตรหัสผ่านไม่สำเร็จ'}`, 'error');
      }
    } finally {
      pState.busyAction = false;
      opts.onStateChange();
    }
  });

  // Ban Form
  const banForm = backdrop.querySelector<HTMLFormElement>('#form-ban-player');
  banForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!pState.detail) return;
    const durationHours = Number(banForm.querySelector<HTMLSelectElement>('[name="durationHours"]')?.value || 0);
    const reason = banForm.querySelector<HTMLInputElement>('[name="reason"]')?.value.trim() || '';
    if (!window.confirm(`ยืนยันแบนผู้เล่น "${pState.detail.display_name}" (${pState.detail.account_id})?\nเหตุผล: ${reason}`)) {
      return;
    }

    pState.busyAction = true;
    opts.onStateChange();
    try {
      const res = await adminSetPlayerBan({
        accountId: pState.detail.account_id,
        isBanned: true,
        reason,
        durationHours: durationHours > 0 ? durationHours : null,
      });
      if (res.unauthorized) {
        opts.onUnauthorized();
        return;
      }
      if (res.ok) {
        showToast('🚫 แบนบัญชีผู้เล่นเรียบร้อยแล้ว', 'info');
        await Promise.all([
          loadSelectedPlayerDetail(pState.detail.account_id, opts.onStateChange, opts.onUnauthorized),
          refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized),
        ]);
      } else {
        showToast(`❌ ${res.error || 'แบนไม่สำเร็จ'}`, 'error');
      }
    } finally {
      pState.busyAction = false;
      opts.onStateChange();
    }
  });

  // Unban Button
  backdrop.querySelector('#btn-unban-player')?.addEventListener('click', async () => {
    if (!pState.detail) return;
    if (!window.confirm(`ยืนยันปลดแบนบัญชี "${pState.detail.display_name}"?`)) return;
    pState.busyAction = true;
    opts.onStateChange();
    try {
      const res = await adminSetPlayerBan({
        accountId: pState.detail.account_id,
        isBanned: false,
      });
      if (res.unauthorized) {
        opts.onUnauthorized();
        return;
      }
      if (res.ok) {
        showToast('✅ ปลดแบนผู้เล่นเรียบร้อยแล้ว', 'success');
        await Promise.all([
          loadSelectedPlayerDetail(pState.detail.account_id, opts.onStateChange, opts.onUnauthorized),
          refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized),
        ]);
      } else {
        showToast(`❌ ${res.error || 'ปลดแบนไม่สำเร็จ'}`, 'error');
      }
    } finally {
      pState.busyAction = false;
      opts.onStateChange();
    }
  });

  // Personal Gift Form
  const personalGiftForm = backdrop.querySelector<HTMLFormElement>('#form-send-personal-gift');
  personalGiftForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!pState.detail) return;
    const title = personalGiftForm.querySelector<HTMLInputElement>('[name="title"]')?.value.trim() || '';
    const message = personalGiftForm.querySelector<HTMLTextAreaElement>('[name="message"]')?.value.trim() || '';
    const expiresDays = parsePositiveInt(personalGiftForm.querySelector<HTMLInputElement>('[name="expiresDays"]')?.value) || 30;
    const rewards = collectRewardsFromForm(personalGiftForm);
    if (Object.keys(rewards).length === 0) {
      showToast('⚠️ กรุณาระบุทรัพยากรอย่างน้อย 1 รายการ', 'error');
      return;
    }

    pState.busyAction = true;
    opts.onStateChange();
    try {
      const res = await adminSendGift({
        targetAccountId: pState.detail.account_id,
        title,
        message,
        rewards,
        expiresDays,
      });
      if (res.unauthorized) {
        opts.onUnauthorized();
        return;
      }
      if (res.ok) {
        showToast(`🎁 ส่งของชดเชยให้ ${pState.detail.display_name} แล้ว!`, 'success');
        await Promise.all([
          loadSelectedPlayerDetail(pState.detail.account_id, opts.onStateChange, opts.onUnauthorized),
          refreshAllPlayersData(opts.onStateChange, opts.onUnauthorized),
        ]);
      } else {
        showToast(`❌ ${res.error || 'ส่งของชดเชยไม่สำเร็จ'}`, 'error');
      }
    } finally {
      pState.busyAction = false;
      opts.onStateChange();
    }
  });
}

