/**
 * Feature Unlock Celebration Modal (🎉 หน้าต่างแจ้งเตือนปลดล็อกโหมดใหม่หลังผ่านด่านเนื้อเรื่อง)
 *
 * แสดงอัตโนมัติเมื่อผู้เล่นผ่านด่านเนื้อเรื่องที่เป็นเงื่อนไขปลดล็อกครั้งแรกแล้วกลับเข้าสู่หน้าจอหลัก
 * พร้อมปุ่มทางลัดไปยังหน้าโหมดนั้นทันทีและปุ่มปิด
 */

import { saveManager } from '../engine/save_manager';
import type { NavTab } from './header';

export interface FeatureUnlockAnnouncement {
  stageId: string;
  stageLabel: string;
  icon: string;
  title: string;
  subtitle: string;
  highlights: string[];
  targetTab: NavTab;
  ctaLabel: string;
  accentColor: string;
}

export const STAGE_FEATURE_UNLOCKS: Record<string, FeatureUnlockAnnouncement> = {
  stage_1_3: {
    stageId: 'stage_1_3',
    stageLabel: 'ด่าน 1-3',
    icon: '📋',
    title: 'ปลดล็อกระบบภารกิจรายวัน & รายสัปดาห์!',
    subtitle: 'สะสมแต้มภารกิจเปิดหีบสมบัติรับคริสตัล เหรียญทอง และไข่ทองฟรีทุกสัปดาห์',
    highlights: [
      'รับภารกิจรายวันรีเซ็ตทุก 04:00 น. พร้อมหีบแต้มสูงสุด 100 แต้ม',
      'สะสมแต้มภารกิจรายสัปดาห์ครบ 200 แต้ม รับ 💎 120 คริสตัล + 🟡 ไข่ทอง ×1',
      'แจกวัตถุดิบเสริมพลัง เข็มทิศสำรวจ และแว่นขยายวิจัยต่อเนื่อง',
    ],
    targetTab: 'quests',
    ctaLabel: '📋 ไปยังหน้าภารกิจ',
    accentColor: '#f59e0b',
  },
  stage_1_5: {
    stageId: 'stage_1_5',
    stageLabel: 'ด่าน 1-5',
    icon: '🌀',
    title: 'ปลดล็อกโหมดดันเจี้ยนท้าทาย!',
    subtitle: 'ลงดันเจี้ยนเฉพาะทางเพื่อฟาร์มเหรียญทอง หินธาตุ หินตีบวก และใบคราฟต์เครื่องประดับ',
    highlights: [
      'เปิด 5 ดันเจี้ยนหลักแยกตามทรัพยากรที่ต้องการ พร้อมโควต้าฟรีทุกวัน',
      'ผ่านระดับ 3 ดาวเพื่อปลดล็อกการกวาดล้างด่วน (Sweep) ประหยัดเวลา',
      'เปิดใช้งานระบบศิลาคำสาปเพิ่มโบนัสรางวัลและปลดล็อกรอยแยกโบนัสพิเศษ',
    ],
    targetTab: 'dungeon',
    ctaLabel: '🌀 ไปยังหน้าดันเจี้ยน',
    accentColor: '#6366f1',
  },
  stage_1_6: {
    stageId: 'stage_1_6',
    stageLabel: 'ด่าน 1-6',
    icon: '🧭',
    title: 'ปลดล็อกศูนย์สำรวจสัตว์ป่า!',
    subtitle: 'ส่งทีมสัตว์เลี้ยงออกสำรวจพื้นที่ต่างๆ เพื่อรับทรัพยากรอัตโนมัติแม้อยู่นอกสนามรบ',
    highlights: [
      'เริ่มต้นส่งออกสำรวจได้พร้อมกัน 2 ทีม (สัตว์ที่ออกสำรวจยังลงสู้ได้ปกติ)',
      'จัดทีมตรงธาตุ/เผ่า/ขนาด เพื่อรับโบนัสปริมาณและโอกาสสำเร็จยอดเยี่ยม (×1.5)',
      'ใช้ 🧭 เข็มทิศเร่งเดินทาง ลดเวลาสำรวจได้ทันที -2 ชม./ชิ้น',
    ],
    targetTab: 'expedition',
    ctaLabel: '🧭 ไปยังศูนย์สำรวจ',
    accentColor: '#10b981',
  },
  stage_2_3: {
    stageId: 'stage_2_3',
    stageLabel: 'ด่าน 2-3',
    icon: '🪄',
    title: 'ปลดล็อกระบบไม้กายสิทธิ์วาทยากร!',
    subtitle: 'สร้างคทาควบคุมจังหวะ Smart Combat AI กดโบกสั่งการกลางสนามรบได้แบบเรียลไทม์',
    highlights: [
      'สร้างและอัปเกรดไม้กายสิทธิ์ได้ 5 สาย (โหมบุก / เยียวยา / ปราการ / คุมเกม / ประสานจตุรธาตุ)',
      'กดใช้กลางไฟต์ไม่เสียเทิร์น เพื่อเร่งโอกาสออกสกิลสายที่ต้องการนาน 2–4 เทิร์น',
      'รองรับโหมด Auto-Wand โบกอัตโนมัติเมื่อถึงจังหวะวิกฤต',
    ],
    targetTab: 'workshop_wand',
    ctaLabel: '🪄 ไปยังโรงหลอมไม้กายสิทธิ์',
    accentColor: '#a855f7',
  },
  stage_2_5: {
    stageId: 'stage_2_5',
    stageLabel: 'ด่าน 2-5',
    icon: '🗼',
    title: 'ปลดล็อกหอคอยไร้ที่สิ้นสุด!',
    subtitle: 'ไต่หอคอยท้าทาย 100 ชั้น พิสูจน์ความแข็งแกร่งของทีมและรับรางวัลประจำสัปดาห์',
    highlights: [
      'รับรางวัลผ่านครั้งแรกทุกชั้น ทั้งคริสตัล เศษบริสุทธิ์ และคัมภีร์สกิล',
      'ทุกชั้นที่ลงท้ายด้วย 5 และ 0 พบศัตรูระดับมินิบอสและบอสสุดแกร่ง',
      'สรุปอันดับประจำสัปดาห์ทุกวันจันทร์รับรางวัลก้อนใหญ่ตามชั้นสูงสุด',
    ],
    targetTab: 'tower',
    ctaLabel: '🗼 ไปยังหอคอยไร้ที่สิ้นสุด',
    accentColor: '#0ea5e9',
  },
  stage_2_10: {
    stageId: 'stage_2_10',
    stageLabel: 'ด่าน 2-10',
    icon: '🐉',
    title: 'ปลดล็อกโหมดล่าบอสประจำสัปดาห์ (Boss Rush)!',
    subtitle: 'ผนึกกำลังจัดทัพ 3v3 ซัดดาเมจใส่จ้าวอสูรยักษ์ ล่าหีบสะสมและแรงก์ประจำสัปดาห์',
    highlights: [
      'โควต้าท้าทายฟรีวันละ 3 รอบ พร้อมโหมดฝึกซ้อมจัดทีมไม่จำกัด',
      'สะสมดาเมจรวมตลอดสัปดาห์เพื่อเปิดหีบของรางวัลระดับสูง',
      'บอสหมุนเวียนทุกสัปดาห์พร้อมนิสัย Apex Boss ให้วางแผนแก้ทาง',
    ],
    targetTab: 'boss_rush',
    ctaLabel: '🐉 ไปยังโหมดล่าบอส',
    accentColor: '#ef4444',
  },
  stage_3_5: {
    stageId: 'stage_3_5',
    stageLabel: 'ด่าน 3-5',
    icon: '🔬',
    title: 'ปลดล็อกศูนย์วิจัยมอนสเตอร์!',
    subtitle: 'ศึกษาสายพันธุ์ ยกระดับนิสัย เพิ่ม LV สำรวจ และปลุกศักยภาพ Ability พิเศษ',
    highlights: [
      'วิจัยสายพันธุ์สะสมแต้มสมุด (RP) รับรางวัลถาวรและ EXP สมุดสะสม',
      'วิจัยนิสัย (ปรับพฤติกรรม & พฤติกรรมเชิงลึก Lv.1–5), วิจัยสำรวจ และวิจัยศักยภาพ',
      'ใช้ 🔍 แว่นขยายนักวิจัย เร่งเวลาวิจัยได้ -2 ชม./ชิ้น',
    ],
    targetTab: 'research',
    ctaLabel: '🔬 ไปยังศูนย์วิจัย',
    accentColor: '#8b5cf6',
  },
  stage_3_10: {
    stageId: 'stage_3_10',
    stageLabel: 'ด่าน 3-10',
    icon: '🧭',
    title: 'ปลดล็อกช่องทีมสำรวจที่ 3!',
    subtitle: 'ขยายศักยภาพศูนย์สำรวจ ส่งสัตว์เลี้ยงออกหาทรัพยากรพร้อมกันได้ 3 ทีม',
    highlights: [
      'ส่งทีมสำรวจได้พร้อมกันสูงสุด 3 ทีมพร้อมกัน เพิ่มรายได้ทองและวัตถุดิบต่อเนื่อง',
      'สลับส่งสัตว์เลี้ยงที่ไม่ได้ใช้งานออกสำรวจได้อย่างคุ้มค่า',
    ],
    targetTab: 'expedition',
    ctaLabel: '🧭 ไปยังศูนย์สำรวจ',
    accentColor: '#10b981',
  },
  stage_4_10: {
    stageId: 'stage_4_10',
    stageLabel: 'ด่าน 4-10',
    icon: '🌌',
    title: 'ปลดล็อกโซนสำรวจลับ: ซากโบราณสถานลึกลับ!',
    subtitle: 'พื้นที่สำรวจระดับสูงสำหรับปลุกเศษวิญญาณสัตว์เลี้ยงและลุ้นรับคริสตัล',
    highlights: [
      'รับเศษวิญญาณของสัตว์ที่ส่งออกสำรวจ (ระดับ B / A / S)',
      'หากสำเร็จยอดเยี่ยม (Great Success) รับเศษสัตว์ ×2 พร้อมลุ้น 💎 คริสตัล 10–20 ชิ้น',
    ],
    targetTab: 'expedition',
    ctaLabel: '🌌 ไปยังศูนย์สำรวจ',
    accentColor: '#a855f7',
  },
  stage_6_10: {
    stageId: 'stage_6_10',
    stageLabel: 'ด่าน 6-10',
    icon: '🧭',
    title: 'ปลดล็อกช่องทีมสำรวจที่ 4 (สูงสุด)!',
    subtitle: 'ศูนย์สำรวจทำงานเต็มพิกัด ส่งสัตว์เลี้ยงออกสำรวจพร้อมกันได้ครบ 4 ทีม',
    highlights: [
      'ส่งทีมสำรวจได้พร้อมกันสูงสุด 4 ทีมเต็มกำลัง',
      'ฟาร์มทอง วัตถุดิบ หินธาตุ และซากโบราณสถานควบคู่กันได้พร้อมกันทุกวัน',
    ],
    targetTab: 'expedition',
    ctaLabel: '🧭 ไปยังศูนย์สำรวจ',
    accentColor: '#10b981',
  },
};

export const FEATURE_UNLOCK_STAGE_IDS: readonly string[] = Object.keys(STAGE_FEATURE_UNLOCKS);

/**
 * ตรวจสอบว่ามีโหมดใหม่ที่เพิ่งปลดล็อกรอแจ้งเตือนหรือไม่
 * หากมี จะเปิด Modal ฉลองการปลดล็อกพร้อมปุ่มทางลัดไปยังหน้าโหมดนั้นทันที
 */
export function openFeatureUnlockModalIfPending(onNavigateTab: (tab: NavTab) => void): boolean {
  if (typeof document === 'undefined') return false;
  if (document.getElementById('feature-unlock-modal-backdrop')) return false;

  const pendingStageId = saveManager.getPendingFeatureUnlockStage();
  if (!pendingStageId) return false;

  const info = STAGE_FEATURE_UNLOCKS[pendingStageId];
  if (!info) {
    saveManager.markFeatureUnlockAnnounced(pendingStageId);
    return false;
  }

  const backdrop = document.createElement('div');
  backdrop.id = 'feature-unlock-modal-backdrop';
  backdrop.className = 'modal-backdrop fum-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', info.title);

  backdrop.innerHTML = `
    <div class="fum-card" style="--fum-accent:${info.accentColor};">
      <div class="fum-ribbon">
        <span>🎉 ปลดล็อกระบบใหม่แล้ว!</span>
        <span class="fum-stage-pill">ผ่าน${info.stageLabel}สำเร็จ</span>
      </div>

      <div class="fum-hero">
        <div class="fum-icon-halo">
          <span class="fum-icon">${info.icon}</span>
        </div>
        <h3 class="fum-title">${info.title}</h3>
        <p class="fum-subtitle">${info.subtitle}</p>
      </div>

      <div class="fum-highlights">
        <div class="fum-hl-head">✨ สิ่งที่คุณทำได้ในโหมดนี้</div>
        <ul class="fum-hl-list">
          ${info.highlights.map((line) => `<li>${line}</li>`).join('')}
        </ul>
      </div>

      <div class="fum-actions">
        <button type="button" class="fum-btn-close" id="btn-fum-close">ปิด</button>
        <button type="button" class="fum-btn-go" id="btn-fum-goto">${info.ctaLabel} ➜</button>
      </div>
    </div>
  `;

  const dismiss = () => {
    saveManager.markFeatureUnlockAnnounced(pendingStageId);
    backdrop.remove();
  };

  backdrop.querySelector('#btn-fum-close')?.addEventListener('click', () => {
    dismiss();
    // หากมีโหมดอื่นปลดล็อกค้างต่อคิวอยู่ ให้แสดงถัดไปทันที
    openFeatureUnlockModalIfPending(onNavigateTab);
  });

  backdrop.querySelector('#btn-fum-goto')?.addEventListener('click', () => {
    dismiss();
    onNavigateTab(info.targetTab);
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      dismiss();
      openFeatureUnlockModalIfPending(onNavigateTab);
    }
  });

  document.body.appendChild(backdrop);
  return true;
}

