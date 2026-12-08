/**
 * Tribe Guide & Tutorial Modal (Phase 4: บทสอนและคู่มือระบบเผ่าสัตว์เลี้ยง)
 * แนะนำระบบ 7 เผ่าสัตว์เลี้ยง, พ้องเผ่าพันธุ์ 2v2 (Tribe Resonance), และออปชั่นรองเครื่องประดับเฉพาะเผ่า
 */

import { ALL_ANIMAL_TRIBES, TRIBE_INFO_MAP } from '../engine/pet_tribe';
import { saveManager } from '../engine/save_manager';

const TRIBE_GUIDE_OVERLAY_ID = 'tribe-guide-modal-overlay';

/**
 * เรนเดอร์ HTML ของหน้าต่างบทสอน/คู่มือระบบเผ่าสัตว์เลี้ยง
 */
export function renderTribeGuideModalHtml(): string {
  const tribeCardsHtml = ALL_ANIMAL_TRIBES.map(tribeKey => {
    const info = TRIBE_INFO_MAP[tribeKey];
    return `
      <div class="tg-tribe-card tribe-${tribeKey}" style="--tg-accent:${info.color};">
        <div class="tg-tribe-head">
          <span class="tg-tribe-icon">${info.icon}</span>
          <div>
            <div class="tg-tribe-title">${info.label}</div>
            <div class="tg-tribe-sub">${info.name}</div>
          </div>
        </div>
        <p class="tg-tribe-desc">${info.description}</p>
        <div class="tg-tribe-resonance-box">
          <span class="tg-res-badge">พ้องเผ่า ×2</span>
          <strong>${info.resonanceTitle}:</strong> ${info.resonanceDesc}
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="modal-backdrop tribe-guide-backdrop" id="${TRIBE_GUIDE_OVERLAY_ID}" role="dialog" aria-modal="true" aria-labelledby="tribe-guide-title">
      <div class="tribe-guide-modal">
        <div class="tg-header">
          <div class="tg-header-title-wrap">
            <span class="tg-header-badge">📘 บทนำระบบใหม่</span>
            <h2 id="tribe-guide-title">คู่มือระบบ 7 เผ่าสัตว์เลี้ยง &amp; พ้องเผ่าพันธุ์</h2>
            <p>จัดทีมปลุกพลังพ้องเผ่าพันธุ์ (2v2 / 3v3 / 4v4) และสลักมนตราแก้ทางศัตรูรายเผ่าเพื่อชิงความได้เปรียบในสนามรบ!</p>
          </div>
          <button type="button" class="modal-close-btn tg-close-btn" id="btn-close-tribe-guide" title="ปิดคู่มือ">✕</button>
        </div>

        <div class="tg-body-scroll">
          <!-- Section 1: Quick Overview -->
          <div class="tg-intro-grid">
            <div class="tg-rule-card">
              <div class="tg-rule-icon">🤝</div>
              <div class="tg-rule-title">1. พ้องเผ่าพันธุ์ (Tribe Resonance: 2v2 / 3v3 / 4v4)</div>
              <ul class="tg-rule-list">
                <li><strong>เผ่าเดียวกัน ×2 / ×3 / ×4:</strong> เผ่าเดียวกัน 2 ตัวปลดโบนัสเอกลักษณ์ • 3 ตัวรับพลัง <strong>×1.5</strong> • 4 ตัว (ในโหมด 4v4 ตั้งแต่ด่าน 12-6) รับพลังสูงสุด <strong>×1.85</strong>!</li>
                <li><strong>ผสานคู่เผ่า 2+2 (Dual-Pair ใน 4v4):</strong> จับคู่เผ่าละ 2 ตัว (เช่น 2+2) รับโบนัสเผ่าหลัก ×2 พร้อม <strong>All Core Stats +2%</strong> ทั้งทีม</li>
                <li><strong>ผสานต่างเผ่า (Mixed Synergy):</strong> คละเผ่าไม่เสียเปล่า! รับ <strong>All Core Stats +3%</strong> (2v2), <strong>+4%</strong> (3v3 Tri-Tribe) และ <strong>+5%</strong> (4v4 Quad-Tribe)</li>
                <li><strong>🛡️ กติกาจำกัดสาย (Max 2/สาย):</strong> ในโหมด 3v3 และ 4v4 ลงสัตว์สายการต่อสู้เดียวกันได้สูงสุด <strong>2 ตัว/สาย</strong> (เช่น สูงสุด 2 Tank)</li>
              </ul>
            </div>

            <div class="tg-rule-card">
              <div class="tg-rule-icon">✨</div>
              <div class="tg-rule-title">2. ออปชั่นรองเครื่องประดับสายเผ่า (Enchant)</div>
              <ul class="tg-rule-list">
                <li>ปรากฏเฉพาะใน <strong>ออปชั่นรองจากการสลักมนตรา (Enchant)</strong> ที่เวิร์กช็อป (ปลดช่องทุก +3/+6/+9/+12)</li>
                <li><strong>ตีเผ่าแรงขึ้น</strong> (สูงสุดรวม <strong>+50%</strong> • พบบ่อยในกำไล/แหวน) และ <strong>ลดดาเมจจากเผ่า</strong> (สูงสุดรวม <strong>45%</strong> • พบบ่อยในสร้อย/แหวน)</li>
                <li>💡 <strong>กลยุทธ์แนะนำ:</strong> กดดูป้ายเผ่าของบอสในหน้า <strong>แคมเปญ</strong> ก่อนเข้าสู้ แล้วเลือกสลักมนตราแก้ทางเผ่านั้น!</li>
              </ul>
            </div>
          </div>

          <!-- Section 2: 7 Tribes Reference -->
          <div class="tg-section-heading">
            <span>🐾 ทำความรู้จักทั้ง 7 เผ่าพันธุ์แห่ง Animalia</span>
          </div>
          <div class="tg-tribes-grid">
            ${tribeCardsHtml}
          </div>
        </div>

        <div class="tg-footer">
          <span class="tg-footer-note">💡 สามารถเปิดดูคู่มือนี้ซ้ำได้ทุกเมื่อจากปุ่ม <strong>[📘 คู่มือ 7 เผ่า]</strong> ในคลังสัตว์เลี้ยง, เวิร์กช็อป และหน้าจัดทีม</span>
          <button type="button" class="btn btn-primary tg-confirm-btn" id="btn-confirm-tribe-guide">✅ เข้าใจแล้ว ออกผจญภัยกันเลย!</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * บันทึกสถานะว่าผู้เล่นอ่านบทนำระบบเผ่าแล้ว
 */
export function markTribeGuideSeen(): void {
  const save = saveManager.getData();
  if (!save.tutorialFlags) {
    save.tutorialFlags = {};
  }
  if (!save.tutorialFlags.tribeGuideSeen) {
    save.tutorialFlags.tribeGuideSeen = true;
    saveManager.save();
  }
}

/**
 * เปิดหน้าต่างคู่มือระบบเผ่าสัตว์เลี้ยง
 */
export function openTribeGuideModal(markAsSeen = true): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById(TRIBE_GUIDE_OVERLAY_ID);
  if (existing) existing.remove();

  const wrapper = document.createElement('div');
  wrapper.innerHTML = renderTribeGuideModalHtml().trim();
  const overlay = wrapper.firstElementChild as HTMLElement | null;
  if (!overlay) return;

  document.body.appendChild(overlay);

  const closeModal = () => {
    if (markAsSeen) {
      markTribeGuideSeen();
    }
    overlay.remove();
    document.removeEventListener('keydown', onEsc);
  };

  const onEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  };

  overlay.querySelector('#btn-close-tribe-guide')?.addEventListener('click', closeModal);
  overlay.querySelector('#btn-confirm-tribe-guide')?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener('keydown', onEsc);
}

/**
 * ปิดการแสดงบทแนะนำระบบเผ่าอัตโนมัติ (ผู้เล่นสามารถกดเปิดดูได้เองจากปุ่ม 📘 คู่มือ 7 เผ่า)
 */
export function maybeAutoOpenTribeGuide(): void {
  // Disabled auto-open per user preference
}
