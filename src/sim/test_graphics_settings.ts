/**
 * Verification Suite: Graphics & Performance Settings (Resolution DPR, Target FPS, VFX Density, Lite UI)
 */

import { GraphicsManager } from '../engine/graphics_manager';
import {
  renderGraphicsSettingsModalHtml,
  renderHeaderGraphicsControlHtml,
} from '../ui/graphics_control_modal';

function assert(cond: boolean, msg: string): void {
  if (!cond) {
    console.error(`  ❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

const gm = new GraphicsManager();
let notifyCount = 0;
const unsub = gm.subscribe(() => {
  notifyCount++;
});

// 1. Low preset (Smartphone power saver)
gm.applyPreset('low');
assert(gm.getSettings().preset === 'low', 'Preset low ถูกตั้งค่าถูกต้อง');
assert(gm.getEffectiveCanvasDpr(3.0) === 0.75, 'โหมดต่ำบนจอมือถือ 3x ลด DPR เหลือ 0.75x');
assert(gm.getMinFrameIntervalMs() > 30 && gm.getMinFrameIntervalMs() < 34, 'โหมดต่ำล็อก 30 FPS (~31.8ms/frame)');
assert(gm.getParticleScale() === 0.35, 'โหมดต่ำลดอนุภาคเหลือ 35%');
assert(gm.getAmbientMoteIntervalSec() === Number.POSITIVE_INFINITY, 'โหมดต่ำปิดละอองแสงพื้นหลัง');
assert(gm.getSettings().reduceUiBlur === true, 'โหมดต่ำเปิด Lite UI (ปิด backdrop-filter)');

// 2. Medium preset (Balanced mobile)
gm.applyPreset('medium');
assert(gm.getSettings().preset === 'medium', 'Preset medium ถูกตั้งค่าถูกต้อง');
assert(gm.getEffectiveCanvasDpr(3.0) === 1.0, 'โหมดสมดุลบนจอมือถือ 3x จำกัด DPR ที่ 1.0x');
assert(gm.getMinFrameIntervalMs() > 19 && gm.getMinFrameIntervalMs() < 23, 'โหมดสมดุลล็อก 45 FPS (~20.7ms/frame)');
assert(gm.getParticleScale() === 0.65, 'โหมดสมดุลใช้อนุภาค 65%');

// 3. High preset
gm.applyPreset('high');
assert(gm.getEffectiveCanvasDpr(3.0) === 2.0, 'โหมดสูงบนจอ 3x จำกัดเพดาน DPR ที่ 2.0x ไม่ให้เกินจำเป็น');
assert(gm.getEffectiveCanvasDpr(1.0) === 1.0, 'โหมดสูงบนจอ 1x ไม่ขยายเกินความละเอียดจริงของจอ');
assert(gm.getMinFrameIntervalMs() === 0, 'โหมด 60 FPS ใช้ VSync ปกติ');
assert(gm.getParticleScale() === 1.0, 'โหมดสูงใช้อนุภาค 100%');
assert(gm.getSettings().reduceUiBlur === false, 'โหมดสูงเปิด Blur ปกติ');

// 4. Custom override
gm.updateSettings({ targetFps: 30, resolutionScale: 1.5, showFpsCounter: true });
assert(gm.getSettings().preset === 'custom', 'ปรับเองเปลี่ยน preset เป็น custom อัตโนมัติ');
assert(gm.getSettings().targetFps === 30 && gm.getSettings().resolutionScale === 1.5, 'ค่า Custom บันทึกถูกต้อง');
assert(gm.getSettings().showFpsCounter === true, 'เปิดสวิตช์ FPS Counter สำเร็จ');
assert(notifyCount === 4, `แจ้งเตือน subscriber ครบทุกครั้ง (${notifyCount} ครั้ง)`);
unsub();

// 5. UI HTML rendering check
const headerHtml = renderHeaderGraphicsControlHtml();
assert(headerHtml.includes('btn-header-graphics-settings') && headerHtml.includes('กราฟิก'), 'ปุ่มตั้งค่ากราฟิกบน Header เรนเดอร์ถูกต้อง');
const modalHtml = renderGraphicsSettingsModalHtml();
assert(
  modalHtml.includes('ตั้งค่ากราฟิก & เฟรมเรท') &&
    modalHtml.includes('30 FPS') &&
    modalHtml.includes('45 FPS') &&
    modalHtml.includes('60 FPS') &&
    modalHtml.includes('0.75×') &&
    modalHtml.includes('Lite UI'),
  'หน้าต่างตั้งค่ากราฟิกมีตัวเลือกครบทุกหัวข้อ'
);

console.log('\n✅ ผ่านการทดสอบระบบตั้งค่ากราฟิกและเฟรมเรทครบทุกข้อ!\n');
process.exit(0);
