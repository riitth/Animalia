/**
 * Test Stage Result Idle Countdown (5s Auto-Retry)
 * ทดสอบระบบนับถอยหลัง 5 วินาทีบนหน้าต่างสรุปผลการต่อสู้ (โหมด Idle สู้ใหม่อัตโนมัติ)
 */

import assert from 'node:assert/strict';
import { campaignManager, type CampaignBattleResult } from '../engine/campaign_manager';
import { saveManager } from '../engine/save_manager';
import {
  STAGE_RESULT_AUTO_RETRY_SECONDS,
  closeStageResultModal,
  showStageResultModal,
} from '../ui/campaign_view';

console.log('======================================================================');
console.log('  ทดสอบระบบ Idle Countdown 5 วินาที บนหน้าต่างสรุปผลด่าน              ');
console.log('======================================================================\n');

type Listener = (ev?: any) => void;

class MockClassList {
  private set = new Set<string>();
  toggle(cls: string, force?: boolean) {
    if (force === undefined) {
      if (this.set.has(cls)) this.set.delete(cls);
      else this.set.add(cls);
    } else if (force) {
      this.set.add(cls);
    } else {
      this.set.delete(cls);
    }
  }
  contains(cls: string) {
    return this.set.has(cls);
  }
}

class MockNode {
  className = '';
  textContent = '';
  classList = new MockClassList();
  removed = false;
  children: MockNode[] = [];
  private _innerHTML = '';
  private listeners = new Map<string, Listener[]>();
  private selectors = new Map<string, MockNode>();

  constructor(tagName = 'div') {
    void tagName;
  }

  get innerHTML() {
    return this._innerHTML;
  }

  set innerHTML(val: string) {
    this._innerHTML = val;
    const ids = [
      '#btn-res-return',
      '#btn-res-retry',
      '#btn-res-next',
      '#btn-res-cutscene',
      '#res-retry-countdown',
      '#res-idle-seconds',
      '#res-idle-status-text',
      '#btn-res-idle-toggle',
    ];
    for (const sel of ids) {
      const id = sel.slice(1);
      if (val.includes(`id="${id}"`)) {
        const node = new MockNode();
        const match = new RegExp(`id="${id}"[^>]*>([^<]*)<`).exec(val);
        if (match) node.textContent = match[1];
        this.selectors.set(sel, node);
      }
    }
  }

  appendChild(child: MockNode) {
    child.removed = false;
    this.children.push(child);
    return child;
  }

  remove() {
    this.removed = true;
  }

  querySelector(sel: string): MockNode | null {
    return this.selectors.get(sel) || null;
  }

  addEventListener(type: string, fn: Listener) {
    const arr = this.listeners.get(type) || [];
    arr.push(fn);
    this.listeners.set(type, arr);
  }

  click() {
    for (const fn of this.listeners.get('click') || []) {
      fn({ currentTarget: this });
    }
  }
}

interface FakeIntervalEntry {
  id: number;
  cb: () => void;
  cleared: boolean;
}

let nextIntervalId = 1;
const activeIntervals = new Map<number, FakeIntervalEntry>();

const fakeSetInterval = (cb: () => void) => {
  const id = nextIntervalId++;
  activeIntervals.set(id, { id, cb, cleared: false });
  return id;
};

const fakeClearInterval = (id: number) => {
  const entry = activeIntervals.get(id);
  if (entry) entry.cleared = true;
  activeIntervals.delete(id);
};

const tickAllIntervals = () => {
  for (const entry of Array.from(activeIntervals.values())) {
    if (!entry.cleared) entry.cb();
  }
};

const bodyNode = new MockNode('body');
const containerNode = new MockNode('div');

(globalThis as any).document = {
  body: bodyNode,
  createElement: (tag: string) => new MockNode(tag),
};

(globalThis as any).window = {
  setInterval: fakeSetInterval,
  clearInterval: fakeClearInterval,
};

const stage1 = campaignManager.getStage('stage_1_1')!;
assert(Boolean(stage1), 'โหลดข้อมูลด่าน stage_1_1 สำเร็จ');

const makeResult = (isVictory: boolean): CampaignBattleResult => ({
  stageId: 'stage_1_1',
  isVictory,
  stars: isVictory ? 2 : 0,
  starConditions: {
    win: isVictory,
    underTurns: isVictory,
    noKnockout: false,
  },
  rounds: 7,
  rewardsGained: {
    gold: isVictory ? 75 : 0,
    food: isVictory ? 50 : 0,
    crystals: 0,
    warmth: 0,
    enhanceStones: 0,
    arcaneDust: 0,
  },
  isFirstClear: false,
  stage: stage1,
});

// 1. ทดสอบค่าคงที่เริ่มต้น 5 วินาที และแสดงเลข countdown บนปุ่มสู้ใหม่อีกครั้ง -> ครบ 5 วิสู้ใหม่อัตโนมัติ
assert.equal(STAGE_RESULT_AUTO_RETRY_SECONDS, 5, 'เวลา Idle เริ่มต้นต้องเท่ากับ 5 วินาที');

let retryCalls: string[] = [];
let nextCalls: string[] = [];
let returnCalls = 0;

showStageResultModal(
  containerNode as any,
  'stage_1_1',
  makeResult(true),
  (nextId) => nextCalls.push(nextId),
  () => { returnCalls += 1; },
  (retryId) => retryCalls.push(retryId)
);

const modal1 = bodyNode.children[bodyNode.children.length - 1];
assert(modal1.innerHTML.includes('id="btn-res-retry"'), 'มีปุ่มสู้ใหม่อีกครั้ง (#btn-res-retry)');
assert(modal1.innerHTML.includes('สู้ใหม่อีกครั้ง'), 'ปุ่มมีข้อความ สู้ใหม่อีกครั้ง');
const countdownPill1 = modal1.querySelector('#res-retry-countdown')!;
assert.equal(countdownPill1.textContent, '5', 'เลข Countdown เริ่มต้นบนปุ่มต้องเป็น 5');

tickAllIntervals();
assert.equal(countdownPill1.textContent, '4', 'หลังผ่าน 1 วินาที เลข Countdown บนปุ่มเป็น 4');
tickAllIntervals();
assert.equal(countdownPill1.textContent, '3', 'หลังผ่าน 2 วินาที เลข Countdown บนปุ่มเป็น 3');
tickAllIntervals();
assert.equal(countdownPill1.textContent, '2', 'หลังผ่าน 3 วินาที เลข Countdown บนปุ่มเป็น 2');
assert(countdownPill1.classList.contains('is-urgent'), 'เหลือ 2 วินาทีติดสถานะ is-urgent');
tickAllIntervals();
assert.equal(countdownPill1.textContent, '1', 'หลังผ่าน 4 วินาที เลข Countdown บนปุ่มเป็น 1');
assert.equal(retryCalls.length, 0, 'ยังไม่เรียกสู้ใหม่ก่อนครบ 5 วินาที');

tickAllIntervals();
assert.deepEqual(retryCalls, ['stage_1_1'], 'เมื่อครบ 5 วินาที ระบบสั่งสู้ใหม่ (onRetryStage) อัตโนมัติทันที');
assert.equal(modal1.removed, true, 'Modal สรุปผลถูกปิดลงเมื่อเข้าสู่การต่อสู้รอบใหม่');
assert.equal(activeIntervals.size, 0, 'Timer ถูกล้างสะอาดหลัง Auto-Retry');
console.log('✓ ทดสอบกรณีที่ 1: นับถอยหลัง 5 -> 4 -> 3 -> 2 -> 1 และ Auto-Retry เมื่อครบ 5 วินาทีสำเร็จ');

// 2. ทดสอบกด "กลับหน้าด่าน" ระหว่างนับถอยหลัง -> ยกเลิก Timer ทันที
retryCalls = [];
returnCalls = 0;
showStageResultModal(
  containerNode as any,
  'stage_1_1',
  makeResult(true),
  (nextId) => nextCalls.push(nextId),
  () => { returnCalls += 1; },
  (retryId) => retryCalls.push(retryId)
);
const modal2 = bodyNode.children[bodyNode.children.length - 1];
tickAllIntervals(); // 4
modal2.querySelector('#btn-res-return')!.click();
assert.equal(returnCalls, 1, 'กดปุ่มกลับหน้าด่านทำงานทันที');
assert.equal(modal2.removed, true, 'Modal ปิดเมื่อกดกลับหน้าด่าน');
assert.equal(activeIntervals.size, 0, 'Timer ถูกยกเลิกเมื่อกดกลับหน้าด่าน');
for (let i = 0; i < 6; i++) tickAllIntervals();
assert.equal(retryCalls.length, 0, 'ต้องไม่เกิด Auto-Retry ย้อนหลังเมื่อผู้เล่นกดกลับหน้าด่านแล้ว');
console.log('✓ ทดสอบกรณีที่ 2: กดกลับหน้าด่านยกเลิก Auto-Retry ทันที');

// 3. ทดสอบกด "ด่านถัดไป" ระหว่างนับถอยหลัง -> ไปด่านถัดไปทันทีและไม่เกิด Auto-Retry
retryCalls = [];
nextCalls = [];
showStageResultModal(
  containerNode as any,
  'stage_1_1',
  makeResult(true),
  (nextId) => nextCalls.push(nextId),
  () => { returnCalls += 1; },
  (retryId) => retryCalls.push(retryId)
);
const modal3 = bodyNode.children[bodyNode.children.length - 1];
tickAllIntervals(); // 4
tickAllIntervals(); // 3
modal3.querySelector('#btn-res-next')!.click();
assert.deepEqual(nextCalls, ['stage_1_2'], 'กดปุ่มด่านถัดไปเข้าสู่ stage_1_2 ทันที');
assert.equal(activeIntervals.size, 0, 'Timer ถูกยกเลิกเมื่อกดด่านถัดไป');
for (let i = 0; i < 6; i++) tickAllIntervals();
assert.equal(retryCalls.length, 0, 'ต้องไม่เกิด Auto-Retry หลังผู้เล่นกดด่านถัดไปแล้ว');
console.log('✓ ทดสอบกรณีที่ 3: กดด่านถัดไปยกเลิก Auto-Retry ทันที');

// 4. ทดสอบกด "สู้ใหม่อีกครั้ง" ทันทีระหว่างนับถอยหลัง -> สู้ใหม่ 1 ครั้งถ้วน ไม่เบิ้ล
retryCalls = [];
showStageResultModal(
  containerNode as any,
  'stage_1_1',
  makeResult(true),
  (nextId) => nextCalls.push(nextId),
  () => { returnCalls += 1; },
  (retryId) => retryCalls.push(retryId)
);
const modal4 = bodyNode.children[bodyNode.children.length - 1];
modal4.querySelector('#btn-res-retry')!.click();
for (let i = 0; i < 6; i++) tickAllIntervals();
assert.deepEqual(retryCalls, ['stage_1_1'], 'กดสู้ใหม่ด้วยตนเองต้องทำงานทันทีและไม่ยิงซ้ำเมื่อครบ 5 วินาที');
console.log('✓ ทดสอบกรณีที่ 4: กดสู้ใหม่ด้วยตนเองไม่ยิงซ้ำซ้อน');

// 5. ทดสอบปุ่มหยุดนับ / นับต่อ (Pause / Resume Idle Countdown) และกรณียกเลิกด้วย closeStageResultModal
retryCalls = [];
showStageResultModal(
  containerNode as any,
  'stage_1_1',
  makeResult(false),
  null,
  () => { returnCalls += 1; },
  (retryId) => retryCalls.push(retryId)
);
const modal5 = bodyNode.children[bodyNode.children.length - 1];
const pill5 = modal5.querySelector('#res-retry-countdown')!;
tickAllIntervals(); // 4
modal5.querySelector('#btn-res-idle-toggle')!.click();
assert.equal(pill5.textContent, '⏸', 'เมื่อกดหยุดชั่วคราวแสดงสัญลักษณ์ ⏸ บนปุ่ม');
for (let i = 0; i < 6; i++) tickAllIntervals();
assert.equal(retryCalls.length, 0, 'ระหว่างหยุดนับถอยหลังต้องไม่สั่งสู้ใหม่อัตโนมัติ');

modal5.querySelector('#btn-res-idle-toggle')!.click(); // Resume from 4
assert.equal(pill5.textContent, '4', 'เมื่อกดนับต่อยังคงเหลือ 4 วินาทีต่อเนื่องจากเดิม');
tickAllIntervals(); // 3
tickAllIntervals(); // 2
tickAllIntervals(); // 1
assert.equal(retryCalls.length, 0, 'ยังไม่ครบเวลาจนกว่าจะนับถึง 0');
tickAllIntervals(); // 0 -> auto retry
assert.deepEqual(retryCalls, ['stage_1_1'], 'หลังกดนับต่อจนครบเวลาระบบสู้ใหม่อัตโนมัติได้ปกติ');

// ทดสอบ closeStageResultModal() ปิดกลางคัน
retryCalls = [];
showStageResultModal(
  containerNode as any,
  'stage_1_1',
  makeResult(true),
  null,
  () => { returnCalls += 1; },
  (retryId) => retryCalls.push(retryId)
);
assert.equal(activeIntervals.size, 1, 'เปิด Modal แล้วมี Timer ทำงาน 1 ตัว');
closeStageResultModal();
assert.equal(activeIntervals.size, 0, 'closeStageResultModal() ล้าง Timer ทิ้งอย่างสมบูรณ์');
console.log('✓ ทดสอบกรณีที่ 5: หยุดชั่วคราว / นับต่อ / และ closeStageResultModal() ทำงานถูกต้อง');

// 6. ทดสอบด่าน 10 (บอสใหญ่ประจำบท) เคลียร์ครั้งแรก -> มีเฉพาะปุ่มดูคัทซีนเท่านั้น ห้ามมีปุ่มยกเลิก/กลับ/สู้ใหม่/ด่านถัดไป
const stage10 = campaignManager.getStage('stage_1_10')!;
assert(Boolean(stage10), 'โหลดข้อมูลด่าน stage_1_10 สำเร็จ');
const cutsceneCalls: Array<{ chapter: number; stageId: string; nextStageId: string | null }> = [];
showStageResultModal(
  containerNode as any,
  'stage_1_10',
  {
    ...makeResult(true),
    stageId: 'stage_1_10',
    isFirstClear: true,
    stage: stage10,
  },
  (nextId) => nextCalls.push(nextId),
  () => { returnCalls += 1; },
  (retryId) => retryCalls.push(retryId),
  {
    onWatchChapterCutscene: (chapter, stageId, nextStageId) => {
      cutsceneCalls.push({ chapter, stageId, nextStageId });
    },
  }
);
const modal6 = bodyNode.children[bodyNode.children.length - 1];
assert(modal6.innerHTML.includes('id="btn-res-cutscene"'), 'เคลียร์ด่าน 10 ครั้งแรกต้องมีปุ่มดูคัทซีน (#btn-res-cutscene)');
assert(!modal6.innerHTML.includes('id="btn-res-return"'), 'เคลียร์ด่าน 10 ครั้งแรกต้องไม่มีปุ่มกลับหน้าด่าน');
assert(!modal6.innerHTML.includes('id="btn-res-retry"'), 'เคลียร์ด่าน 10 ครั้งแรกต้องไม่มีปุ่มสู้ใหม่');
assert(!modal6.innerHTML.includes('id="btn-res-next"'), 'เคลียร์ด่าน 10 ครั้งแรกต้องไม่มีปุ่มด่านถัดไป');
assert.equal(activeIntervals.size, 0, 'เคลียร์ด่าน 10 ครั้งแรกต้องไม่เริ่ม Auto-Retry Countdown');
modal6.querySelector('#btn-res-cutscene')!.click();
assert.deepEqual(cutsceneCalls, [{ chapter: 1, stageId: 'stage_1_10', nextStageId: 'stage_2_1' }], 'กดปุ่มดูคัทซีนต้องส่งข้อมูลบทที่ 1 และด่านถัดไป 2-1');

// ทดสอบด่าน 10 เคลียร์ซ้ำ (isFirstClear = false) -> กลับมาแสดงปุ่มปกติ
showStageResultModal(
  containerNode as any,
  'stage_1_10',
  {
    ...makeResult(true),
    stageId: 'stage_1_10',
    isFirstClear: false,
    stage: stage10,
  },
  (nextId) => nextCalls.push(nextId),
  () => { returnCalls += 1; },
  (retryId) => retryCalls.push(retryId)
);
const modal7 = bodyNode.children[bodyNode.children.length - 1];
assert(!modal7.innerHTML.includes('id="btn-res-cutscene"'), 'เคลียร์ด่าน 10 รอบซ้ำต้องไม่บังคับปุ่มดูคัทซีน');
assert(modal7.innerHTML.includes('id="btn-res-return"'), 'เคลียร์ด่าน 10 รอบซ้ำต้องแสดงปุ่มกลับหน้าด่านปกติ');
assert(modal7.innerHTML.includes('id="btn-res-retry"'), 'เคลียร์ด่าน 10 รอบซ้ำต้องแสดงปุ่มสู้ใหม่ปกติ');
closeStageResultModal();

// ทดสอบ SaveManager บันทึกและล้างสถานะคัทซีนค้างดู
saveManager.setPendingChapterEndingCutscene(3, 'stage_3_10', 'stage_4_1');
assert.deepEqual(
  saveManager.getPendingChapterEndingCutscene(),
  { chapter: 3, stageId: 'stage_3_10', nextStageId: 'stage_4_1' },
  'SaveManager ต้องจำสถานะคัทซีนจบบทที่รอเปิดชมไว้ได้'
);
saveManager.markChapterEndingCutsceneSeen(3);
assert.equal(saveManager.getPendingChapterEndingCutscene(), null, 'หลังดูคัทซีนจบต้องล้างสถานะรอเปิดชม');
assert.equal(saveManager.hasSeenChapterEndingCutscene(3), true, 'บันทึกว่าดูคัทซีนบทที่ 3 แล้ว');
console.log('✓ ทดสอบกรณีที่ 6: ด่าน 10 เคลียร์ครั้งแรกบังคับปุ่มดูคัทซีนเท่านั้น และจำสถานะคัทซีนค้างดูใน SaveManager ถูกต้อง');

console.log('\n======================================================================');
console.log('  🎉 ผ่านการทดสอบ Idle Countdown 5 วินาที หน้าสรุปผลด่านครบ 100%!     ');
console.log('======================================================================\n');

