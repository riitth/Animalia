/**
 * Test Suite: Smartphone Landscape Battle Screen & Canvas Scaling (Phase 3)
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BattleSession } from '../engine/combat';
import { TeamBattleSession } from '../engine/team_combat';
import {
  renderBattleViewHtml,
  battleViewState,
  adapt1v1BattleData,
  adapt2v2BattleData,
} from '../ui/battle_view';
import { ArenaCanvasController } from '../ui/arena_canvas';

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error(`  ❌ FAILED: ${msg}`);
    process.exit(1);
  }
  console.log(`  ✓ ${msg}`);
}

console.log('======================================================================');
console.log('  ทดสอบระบบสมาร์ทโฟนแนวนอน Phase 3: Battle Screen & Canvas Scaling   ');
console.log('======================================================================\n');

// 1. ตรวจสอบกฎ CSS เฉพาะหน้าต่อสู้บนสมาร์ทโฟนแนวนอน
console.log('【 1. ตรวจสอบกฎ CSS Battle Screen บน Mobile Landscape 】');
const cssText = readFileSync(resolve(process.cwd(), 'src/styles/mobile-responsive.css'), 'utf-8');

assert(cssText.includes('body.is-mobile-landscape .mmorpg-battle-container') && cssText.includes('height: 100dvh;') && cssText.includes('overflow: hidden;'), 'หน้าต่อสู้สมาร์ทโฟนแนวนอนล็อกเต็มจอ 100dvh ไม่ต้องเลื่อนหน้าจอ');
assert(cssText.includes('body.is-mobile-landscape .turn-order-timeline-bar') && cssText.includes('display: none !important;'), 'ซ่อนแถบคิวเทิร์น (Turn Order Timeline) และแถบเสริมเพื่อขยายสนามรบเต็มจอ');
assert(cssText.includes('body.is-mobile-landscape .battle-top-hud') && cssText.includes('flex-wrap: nowrap') && cssText.includes('body.is-mobile-landscape .battle-top-hud .btn-settings'), 'Top Battle HUD เรียง 1 แถวบางและแสดงเฉพาะปุ่มเมนูที่สำคัญ (ซ่อนปุ่มรองบนมือถือ)');
assert(cssText.includes('body.is-mobile-landscape .hud-center-counters') && cssText.includes('width: auto !important;'), 'ป้องกันชื่อด่านและตัวนับบน Top HUD เบียดตกบรรทัดบนหน้าจอแคบ');
assert(cssText.includes('body.is-mobile-landscape .battle-main-stage-layout') && cssText.includes('display: contents'), 'ปลด Wrapper เพื่อวาง Arena เต็มพื้นที่ + Bottom HUD ติดขอบล่างใน 1 หน้าจอ');
assert(cssText.includes('body.is-mobile-landscape .battle-arena-stage') && cssText.includes('flex: 1 1 auto !important;'), 'สนามต่อสู้ขยายเต็มพื้นที่ที่เหลือด้วย flex: 1 1 auto');
assert(cssText.includes('body.is-mobile-landscape .arena-1v1-stage-layout') && cssText.includes('gap: clamp(44px, 10vw, 105px) !important;') && cssText.includes('justify-content: center !important;'), 'โหมด 1v1 ดึงตัวละครเข้าใกล้กันกลางสนามและชิดพื้นดินอย่างสมดุล');
assert(cssText.includes('body.is-mobile-landscape .arena-2v2-grid-layout') && cssText.includes('gap: clamp(28px, 6.5vw, 68px) !important;'), 'โหมด 2v2 ยืนซ้าย-ขวาใกล้กลางลานต่อสู้ในแนวนอน');
assert(cssText.includes('body.is-mobile-landscape .arena-unit-box.unit-size-s') && cssText.includes('body.is-mobile-landscape .arena-unit-box.unit-size-l'), 'ปรับสเกลตัวละคร S / M / L ให้สมส่วนในสนามรบเต็มจอ');
assert(cssText.includes('body.is-mobile-landscape .bottom-hud-main-bar.is-compact-row') && cssText.includes('grid-template-columns: minmax(0, 1fr) minmax(140px, 185px) minmax(0, 1fr) !important'), 'Bottom HUD จัดเรียงซ้าย (Player) - กลาง (Signature) - ขวา (Enemy) ในแถวเดียวทั้ง 1v1 และ 2v2');
assert(cssText.includes('body.is-mobile-landscape .btn-signature-cast-box .sig-prompt-line') && cssText.includes('display: none !important;'), 'ซ่อนคำอธิบายย่อยในปุ่มท่าไม้ตายบนมือถือแนวนอนเพื่อไม่ให้ข้อความซ้อนทับกัน');
assert(cssText.includes('body.is-mobile-landscape .battle-loading-container') && cssText.includes('max-height: calc(100dvh - 12px)'), 'ปรับสเกลหน้า Loading ให้พอดีกลางจอแนวนอนไม่ล้นขอบล่าง');
assert(cssText.includes('body.is-mobile-landscape .stage-result-modal') && cssText.includes('grid-template-columns: repeat(3, minmax(0, 1fr))'), 'ปรับหน้าต่างสรุปผลชัยชนะ/พ่ายแพ้ให้พอดีจอและเห็นปุ่มแอคชั่นครบ');

// 2. ตรวจสอบการเรนเดอร์ HTML โหมด 1v1 และ 2v2
console.log('\n【 2. ตรวจสอบการเรนเดอร์ HTML ฉากต่อสู้ 1v1 และ 2v2 】');
const s1v1 = new BattleSession(['rooster', 'buffalo'], ['trench_angler', 'leviathan'], {
  teamALevels: [12, 12],
  teamBLevels: [6, 9],
});
const data1v1 = adapt1v1BattleData(s1v1);
const html1v1 = renderBattleViewHtml({
  stageTitle: 'ด่าน 2-10 ทดสอบ',
  stageTypeBadge: '1v1',
  roundOrTurn: 1,
  maxRoundsOrTurns: 50,
  party: data1v1.party,
  enemies: data1v1.enemies,
  winner: null,
  activeFighterId: data1v1.party[0]?.id || 'rooster',
  mode: '1v1_tag',
  swapCooldown: 0,
  logs: [],
}, battleViewState);
assert(html1v1.includes('id="arena-stage"') && html1v1.includes('arena-1v1-stage-layout') && html1v1.includes('bottom-hud-main-bar'), 'ฉาก 1v1 เรนเดอร์ Arena Stage + 1v1 Layout + Bottom HUD ครบ');

const s2v2 = new TeamBattleSession(['rooster', 'buffalo'], ['xuanwu', 'obsidian_warden'], {
  teamALevels: [12, 12],
  teamBLevels: [10, 9],
});
const data2v2 = adapt2v2BattleData(s2v2);
const html2v2 = renderBattleViewHtml({
  stageTitle: 'ด่าน 3-10 ทดสอบ',
  stageTypeBadge: '2v2',
  roundOrTurn: 1,
  maxRoundsOrTurns: 50,
  party: data2v2.party,
  enemies: data2v2.enemies,
  winner: null,
  activeFighterId: data2v2.party[0]?.id || 'rooster',
  mode: '2v2_grid',
  swapCooldown: 0,
  logs: [],
}, battleViewState);
assert(html2v2.includes('arena-2v2-grid-layout') && html2v2.includes('bottom-hud-main-bar'), 'ฉาก 2v2 เรนเดอร์ 2v2 Grid Layout + Bottom HUD ครบ');

// 3. ตรวจสอบ ArenaCanvasController รองรับความสูง compact (~215px) และ orientationchange
console.log('\n【 3. ตรวจสอบ ArenaCanvasController Resize & orientationchange 】');
const canvasSrc = readFileSync(resolve(process.cwd(), 'src/ui/arena_canvas.ts'), 'utf-8');
assert(canvasSrc.includes("addEventListener('orientationchange'"), 'ArenaCanvasController ผูก listener orientationchange');
assert(canvasSrc.includes("removeEventListener('orientationchange'"), 'ArenaCanvasController ล้าง listener orientationchange ตอน destroy');

const mockCanvasEl: any = {
  width: 0,
  height: 0,
  style: { width: '', height: '' },
  getContext: () => ({ setTransform() {}, scale() {}, clearRect() {} }),
};
const mockStageEl: any = {
  getBoundingClientRect: () => ({ width: 820, height: 215, left: 0, top: 0, right: 820, bottom: 215 }),
  querySelector: () => mockCanvasEl,
};

const prevWin = (globalThis as any).window;
const prevDoc = (globalThis as any).document;
const prevHtmlCanvas = (globalThis as any).HTMLCanvasElement;
(globalThis as any).HTMLCanvasElement = function MockHTMLCanvas() {};
(globalThis as any).document = {};
(globalThis as any).window = {
  devicePixelRatio: 2,
  addEventListener() {},
  removeEventListener() {},
  requestAnimationFrame: () => 1,
  cancelAnimationFrame() {},
};

const ctrl = new ArenaCanvasController();
const ok = ctrl.init(mockStageEl);
assert(ok && mockCanvasEl.style.height === '215px' && mockCanvasEl.height === 430, `Canvas ปรับความสูงตรงตามสเตจมือถือแนวนอน 215px (dpr=2 -> ${mockCanvasEl.height}px)`);
ctrl.destroy();

if (prevWin === undefined) delete (globalThis as any).window;
else (globalThis as any).window = prevWin;
if (prevDoc === undefined) delete (globalThis as any).document;
else (globalThis as any).document = prevDoc;
if (prevHtmlCanvas === undefined) delete (globalThis as any).HTMLCanvasElement;
else (globalThis as any).HTMLCanvasElement = prevHtmlCanvas;

console.log('\n======================================================================');
console.log('  🎉 ผ่านการทดสอบระบบสมาร์ทโฟนแนวนอน Phase 3 ครบ 100%!  ');
console.log('======================================================================');
