/**
 * Sanctuary Town Hub Map View (🏘️ แผนที่ใจกลางเมืองหน้าแรกสไตล์ Cozy Fantasy)
 *
 * - แสดงภาพแผนที่เมืองเล็กๆ สไตล์ Cozy Fantasy พร้อมจุดคลิก Active 10 จุดสำคัญ
 * - ศูนย์ฟาร์มสัตว์เลี้ยง และ โรงหลอมตีบวก เปิดหน้าต่างรายการเมนูย่อยแบบ List กระชับ อ่านง่าย ไม่รกหน้าจอ
 * - แสดงจุดแจ้งเตือนและสถานะปลดล็อกจริงตามความคืบหน้าของผู้เล่น
 */

import { saveManager } from '../engine/save_manager';
import { dungeonManager } from '../engine/dungeon_manager';
import { towerManager } from '../engine/tower_manager';
import { bossRushManager } from '../engine/boss_rush_manager';
import { pvpManager } from '../engine/pvp_manager';
import { expeditionManager } from '../engine/expedition_manager';
import { researchManager } from '../engine/research_manager';
import { wandManager } from '../engine/wand_manager';
import { idleManager } from '../engine/idle_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { openIdleHarvestModal } from './idle_modal';
import { audioManager } from '../engine/audio_manager';
import { showToast } from './toast';
import {
  renderTownAnnouncementSlideshowHtml,
  bindTownAnnouncementSlideshowEvents,
} from './announcement_board';
import type { NavTab } from './header';

export type TownSubmenuGroup = 'farm' | 'forge';

interface TownPinDef {
  id: string;
  icon: string;
  label: string;
  /** ตำแหน่ง X (%) บนแผนที่ 16:9 */
  xPct: number;
  /** ตำแหน่ง Y (%) บนแผนที่ 16:9 */
  yPct: number;
  targetTab?: NavTab;
  submenu?: TownSubmenuGroup;
  tone: 'adventure' | 'dungeon' | 'tower' | 'boss' | 'pvp' | 'farm' | 'forge' | 'shop' | 'storage' | 'library';
  tooltip: string;
}

export const TOWN_HUB_PINS: readonly TownPinDef[] = [
  {
    id: 'adventure',
    icon: '🗺️',
    label: 'ด่านผจญภัย',
    xPct: 15.5,
    yPct: 21,
    targetTab: 'campaign',
    tone: 'adventure',
    tooltip: 'ทางสู่ด่านผจญภัยเนื้อเรื่อง 10 บท',
  },
  {
    id: 'dungeon',
    icon: '🌀',
    label: 'ดันเจี้ยน',
    xPct: 36,
    yPct: 24,
    targetTab: 'dungeon',
    tone: 'dungeon',
    tooltip: 'ทางเข้าดันเจี้ยนฟาร์มทรัพยากรรายวัน',
  },
  {
    id: 'tower',
    icon: '🗼',
    label: 'หอคอยท้าทาย',
    xPct: 53.5,
    yPct: 18,
    targetTab: 'tower',
    tone: 'tower',
    tooltip: 'หอคอยพันธสัญญา 100 ชั้น & รางวัลรายสัปดาห์',
  },
  {
    id: 'boss_rush',
    icon: '👹',
    label: 'ทางไปล่าบอส',
    xPct: 69,
    yPct: 22,
    targetTab: 'boss_rush',
    tone: 'boss',
    tooltip: 'ศึกท้าทายล่าบอส 3v3 ชิงรางวัลระดับสูง',
  },
  {
    id: 'pvp_arena',
    icon: '⚔️',
    label: 'ลานประลอง PvP',
    xPct: 86,
    yPct: 34,
    targetTab: 'pvp',
    tone: 'pvp',
    tooltip: 'ลานประลองพันธสัญญา 3v3: ลีกแรงก์, ถ้วยสมดุลสัปดาห์, ท้าดวลเพื่อน และร้านเกียรติยศ',
  },
  {
    id: 'pet_farm',
    icon: '🐾',
    label: 'ศูนย์ฟาร์มสัตว์เลี้ยง',
    xPct: 20,
    yPct: 49,
    submenu: 'farm',
    tone: 'farm',
    tooltip: 'คลิกเพื่อเปิดเมนูย่อย: คลังสัตว์, โรงฟักไข่, สำรวจ, วิจัย, สกิล และธาตุ',
  },
  {
    id: 'forge_workshop',
    icon: '⚒️',
    label: 'โรงหลอมตีบวก',
    xPct: 54,
    yPct: 47,
    submenu: 'forge',
    tone: 'forge',
    tooltip: 'คลิกเพื่อเปิดเมนูย่อย: หลอมสร้าง, ตีบวก, สลักมนตรา, ย่อยสลาย และไม้กายสิทธิ์',
  },
  {
    id: 'market_shop',
    icon: '🛒',
    label: 'ร้านค้า',
    xPct: 73.5,
    yPct: 61,
    targetTab: 'shop',
    tone: 'shop',
    tooltip: 'ตลาดเสบียง, ร้านพรีเมียม และตลาดมืด',
  },
  {
    id: 'warehouse',
    icon: '📦',
    label: 'โกดัง',
    xPct: 22.5,
    yPct: 77,
    targetTab: 'inventory',
    tone: 'storage',
    tooltip: 'คลังเก็บเครื่องประดับ วัตถุดิบ และทรัพยากร',
  },
  {
    id: 'library_codex',
    icon: '📖',
    label: 'หอสมุด',
    xPct: 87.5,
    yPct: 77,
    targetTab: 'codex',
    tone: 'library',
    tooltip: 'สมุดสะสมสัตว์โลก (Codex), สายสัมพันธ์นิเวศ & Daily Trivia',
  },
];

interface SubmenuEntry {
  tab: NavTab;
  icon: string;
  label: string;
  desc: string;
  badge?: string;
  isAlert?: boolean;
  isLocked?: boolean;
}

let activeTownSubmenu: TownSubmenuGroup | null = null;

function getPinBadgeInfo(pinId: string): { badge?: string; isAlert?: boolean; isLocked?: boolean } {
  const save = saveManager.getData();
  const inv = save.inventory;

  if (pinId === 'dungeon') {
    const unlocked = dungeonManager.isDungeonModeUnlocked();
    if (!unlocked) return { badge: '🔒 1-5', isLocked: true };
    const rem = dungeonManager.getTotalRemainingRuns();
    return { badge: rem > 0 ? `${rem} รอบ` : undefined, isAlert: rem > 0 };
  }
  if (pinId === 'tower') {
    const unlocked = towerManager.isUnlocked();
    if (!unlocked) return { badge: '🔒 2-5', isLocked: true };
    const settle = towerManager.canClaimWeeklySettlement();
    if (settle.canClaim) return { badge: '🎁 รางวัล', isAlert: true };
    return { badge: `ชั้น ${Math.min(100, towerManager.getProgress().currentFloor)}` };
  }
  if (pinId === 'boss_rush') {
    const br = bossRushManager.getNotificationSummary();
    if (!bossRushManager.isUnlocked()) return { badge: '🔒 4-10', isLocked: true };
    return { badge: br.hasAlert ? '🔥 พร้อมสู้' : undefined, isAlert: br.hasAlert };
  }
  if (pinId === 'pvp_arena') {
    if (!pvpManager.isUnlocked(save)) return { badge: '🔒 2-3', isLocked: true };
    if (pvpManager.canClaimWeeklyChest()) return { badge: '🎁 หีบแรงก์', isAlert: true };
    const prog = pvpManager.ensureProgress();
    return { badge: `${prog.ticketsLeft} 🎟️`, isAlert: prog.ticketsLeft > 0 };
  }
  if (pinId === 'pet_farm') {
    const now = new Date();
    const expReady = expeditionManager.isUnlocked()
      ? expeditionManager.ensureReset(now).activeSlots.filter((s) => s && expeditionManager.isSlotReady(s, now)).length
      : 0;
    const resReady = researchManager.isUnlocked()
      ? researchManager.ensureReset(now).activeSlots.filter((s) => s && researchManager.isSlotReady(s, now)).length
      : 0;
    const hatchReady = (save.incubatorSlots || []).filter((s) => s && s.startTime + s.durationMs <= Date.now()).length;
    const totalReady = expReady + resReady + hatchReady;
    if (totalReady > 0) return { badge: `✨ ${totalReady}`, isAlert: true };
    return { badge: '6 เมนู' };
  }
  if (pinId === 'forge_workshop') {
    const wandCraft = wandManager.getCraftingStatus(save);
    if (wandCraft?.isReady) return { badge: '🎁 คทาเสร็จ', isAlert: true };
    return { badge: '5 เมนู' };
  }
  if (pinId === 'warehouse') {
    const accCount = Object.keys(inv.accessories || {}).length;
    return { badge: `${accCount}/${inv.maxAccessorySlots || 60}` };
  }
  return {};
}

function buildSubmenuItems(group: TownSubmenuGroup): { title: string; subtitle: string; icon: string; items: SubmenuEntry[] } {
  const save = saveManager.getData();
  const inv = save.inventory;
  const now = new Date();

  if (group === 'farm') {
    const hatchReady = (save.incubatorSlots || []).filter((s) => s && s.startTime + s.durationMs <= Date.now()).length;
    const totalEggs = (inv.normalEggs || 0) + (inv.goldEggs || 0) + (inv.mythicEggs || 0);
    const expUnlocked = expeditionManager.isUnlocked();
    const expReady = expUnlocked
      ? expeditionManager.ensureReset(now).activeSlots.filter((s) => s && expeditionManager.isSlotReady(s, now)).length
      : 0;
    const resUnlocked = researchManager.isUnlocked();
    const resReady = resUnlocked
      ? researchManager.ensureReset(now).activeSlots.filter((s) => s && researchManager.isSlotReady(s, now)).length
      : 0;

    return {
      title: 'ศูนย์ฟาร์มสัตว์เลี้ยง',
      subtitle: 'เลือกสถานที่เพื่อดูแล ฟักไข่ ส่งสำรวจ และวิจัยสัตว์เลี้ยง',
      icon: '🐾',
      items: [
        {
          tab: 'heroes',
          icon: '🐾',
          label: 'คลังสัตว์เลี้ยง',
          desc: 'อัปเลเวล ปลุกพลังดาว จัดทีม และสวมใส่อุปกรณ์',
          badge: `${Object.keys(save.ownedHeroes || {}).length} ตัว`,
        },
        {
          tab: 'incubator',
          icon: '🥚',
          label: 'โรงฟักไข่',
          desc: 'ฟักไข่ธรรมดา ไข่ทอง และไข่มายาหาสัตว์ใหม่',
          badge: hatchReady > 0 ? `✨ ฟักได้ ${hatchReady}` : totalEggs > 0 ? `🥚 ${totalEggs} ฟอง` : 'พร้อม',
          isAlert: hatchReady > 0,
        },
        {
          tab: 'expedition',
          icon: '🧭',
          label: 'ศูนย์สำรวจสัตว์ป่า',
          desc: 'ส่งทีมออกสำรวจหาเสบียง ทอง หินธาตุ และแก่นไม้โบราณ',
          badge: !expUnlocked ? '🔒 1-6' : expReady > 0 ? `🎁 รับได้ ${expReady}` : 'เปิดแล้ว',
          isAlert: expReady > 0,
          isLocked: !expUnlocked,
        },
        {
          tab: 'research',
          icon: '🔬',
          label: 'ศูนย์วิจัยสัตว์เลี้ยง',
          desc: 'วิจัยสายพันธุ์, เปลี่ยน/อัป Lv นิสัย, สำรวจ และ Ability',
          badge: !resUnlocked ? '🔒 3-5' : resReady > 0 ? `🎁 รับได้ ${resReady}` : 'เปิดแล้ว',
          isAlert: resReady > 0,
          isLocked: !resUnlocked,
        },
        {
          tab: 'skill_board',
          icon: '📜',
          label: 'กระดานสกิล',
          desc: 'ปลดล็อกและอัปเลเวลสกิลประจำธาตุทั้ง 12 ธาตุ',
        },
        {
          tab: 'elements',
          icon: '☯️',
          label: 'ตารางธาตุ',
          desc: 'ตรวจสอบความได้เปรียบเสียเปรียบและสายวิชาไร้ธาตุ',
        },
      ],
    };
  }

  const wandUnlocked = wandManager.isUnlocked();
  const eqWand = wandManager.getEquippedWand(save);
  const wandCraft = wandManager.getCraftingStatus(save);
  const accCount = Object.keys(inv.accessories || {}).length;

  return {
    title: 'โรงหลอมตีบวก & คทาวาทยากร',
    subtitle: 'เลือกโต๊ะทำงานเพื่อสร้าง อัปเกรด หรือย่อยสลายอุปกรณ์',
    icon: '⚒️',
    items: [
      {
        tab: 'workshop_craft',
        icon: '📜',
        label: 'หลอมสร้างอุปกรณ์',
        desc: 'สร้างเครื่องประดับประจำเซ็ตจากใบคราฟท์และวัตถุดิบ',
      },
      {
        tab: 'workshop_enhance',
        icon: '🔨',
        label: 'ตีบวกเสริมพลัง (+1..+12)',
        desc: 'อัปเกรดค่าพลังหลักพร้อมใช้แร่เสริมโชคและแร่กันลด',
        badge: `💎 ${inv.enhanceStones || 0}`,
      },
      {
        tab: 'workshop_transfer',
        icon: '🔄',
        label: 'โอนย้ายตีบวก & มนตรา (100%)',
        desc: 'ถ่ายโอนระดับตีบวกและมนตราทั้งหมดระหว่างอุปกรณ์ชนิดเดียวกันด้วยหินสกัดพลังถ่ายโอน',
        badge: `🔮 ${inv.enhanceTransferStones || 0}`,
      },
      {
        tab: 'workshop_enchant',
        icon: '✨',
        label: 'สลักมนตรา (Enchant)',
        desc: 'สุ่มออปชั่นรองและโบนัสแก้ทาง 7 เผ่า / ขนาด S-M-L',
        badge: `🔮 ${inv.arcaneDust || 0}`,
      },
      {
        tab: 'workshop_salvage',
        icon: '♻️',
        label: 'ย่อยสลายไอเทม',
        desc: 'ย่อยอุปกรณ์ที่ไม่ใช้คืนทอง หินตีบวก ผงมนตรา และใบคราฟท์',
        badge: `${accCount} ชิ้น`,
      },
      {
        tab: 'workshop_wand',
        icon: '🪄',
        label: 'ไม้กายสิทธิ์วาทยากร',
        desc: 'หลอมและอัปเกรดคทา 6 สายควบคุม Smart Combat AI',
        badge: !wandUnlocked
          ? '🔒 2-3'
          : wandCraft?.isReady
            ? '🎁 พร้อมรับ!'
            : eqWand
              ? `Lv.${eqWand.level}`
              : 'พร้อม',
        isAlert: Boolean(wandCraft?.isReady),
        isLocked: !wandUnlocked,
      },
    ],
  };
}

export function renderTownHubViewHtml(): string {
  const pinsHtml = TOWN_HUB_PINS.map((pin) => {
    const st = getPinBadgeInfo(pin.id);
    return `
      <button
        type="button"
        class="town-pin tone-${pin.tone}${st.isAlert ? ' has-alert' : ''}${st.isLocked ? ' is-locked' : ''}"
        style="left:${pin.xPct}%; top:${pin.yPct}%;"
        data-town-pin="${pin.id}"
        ${pin.targetTab ? `data-town-tab="${pin.targetTab}"` : ''}
        ${pin.submenu ? `data-town-submenu="${pin.submenu}"` : ''}
        title="${pin.tooltip}"
      >
        <span class="town-pin-dot" aria-hidden="true"></span>
        <span class="town-pin-pill">
          <span class="town-pin-icon">${pin.icon}</span>
          <span class="town-pin-label">${pin.label}</span>
          ${st.badge ? `<span class="town-pin-badge${st.isAlert ? ' is-alert' : ''}">${st.badge}</span>` : ''}
        </span>
      </button>
    `;
  }).join('');

  const submenuHtml = activeTownSubmenu
    ? (() => {
        const grp = buildSubmenuItems(activeTownSubmenu);
        return `
          <div class="town-submenu-backdrop" id="town-submenu-backdrop" role="dialog" aria-modal="true" aria-label="${grp.title}">
            <div class="town-submenu-card">
              <div class="tsm-head">
                <div class="tsm-title-wrap">
                  <span class="tsm-head-icon">${grp.icon}</span>
                  <div>
                    <h3 class="tsm-title">${grp.title}</h3>
                    <p class="tsm-sub">${grp.subtitle}</p>
                  </div>
                </div>
                <button type="button" class="tsm-close-btn" id="btn-town-submenu-close" aria-label="ปิด">✕</button>
              </div>
              <div class="tsm-list">
                ${grp.items
                  .map(
                    (it) => `
                      <button
                        type="button"
                        class="tsm-row${it.isAlert ? ' is-alert' : ''}${it.isLocked ? ' is-locked' : ''}"
                        data-town-go="${it.tab}"
                      >
                        <span class="tsm-row-icon">${it.icon}</span>
                        <span class="tsm-row-body">
                          <strong class="tsm-row-label">${it.label}</strong>
                          <span class="tsm-row-desc">${it.desc}</span>
                        </span>
                        <span class="tsm-row-right">
                          ${it.badge ? `<span class="tsm-row-badge${it.isAlert ? ' is-alert' : ''}">${it.badge}</span>` : ''}
                          <span class="tsm-row-arrow">›</span>
                        </span>
                      </button>
                    `
                  )
                  .join('')}
              </div>
            </div>
          </div>
        `;
      })()
    : '';

  const idleSnap = idleManager.getSnapshot();
  const idleHoursLabel = `${(idleSnap.elapsedMs / 3_600_000).toFixed(1)}/${idleSnap.effectiveCapHours} ชม.`;
  const idleBtnHtml = `
    <button
      type="button"
      class="town-idle-chest-btn ${idleSnap.isUnlocked ? '' : 'is-locked'} ${idleSnap.isFull ? 'is-full' : ''} ${idleSnap.shouldShowBadge ? 'has-ready' : ''}"
      id="btn-town-idle-chest"
      title="${idleSnap.isUnlocked ? `แคมป์เก็บเกี่ยวอัตโนมัติ (${idleHoursLabel}) • คลิกเพื่อรับทองและฝึก EXP สัตว์เลี้ยง` : `🔒 ${idleSnap.unlockRequirementText}`}"
    >
      <span class="tic-icon">${idleSnap.isUnlocked ? renderResourceIconHtml('idle_camp_chest', '🏕️', 'tic-icon-img') : '🔒'}</span>
      <span class="tic-body">
        <span class="tic-title">แคมป์ Idle ${idleSnap.activeBoost ? '🏮' : ''}</span>
        <span class="tic-sub">${
          !idleSnap.isUnlocked
            ? 'ปลดล็อกด่าน 1-3'
            : idleSnap.canClaim
              ? `🪙 ${idleSnap.pendingGold.toLocaleString()} · ✨ ${idleSnap.pendingExp.toLocaleString()} EXP`
              : idleHoursLabel
        }</span>
      </span>
      ${idleSnap.shouldShowBadge ? `<span class="tic-dot">${idleSnap.isFull ? 'MAX' : 'รับ'}</span>` : ''}
    </button>
  `;

  return `
    <section class="town-hub-wrap" aria-label="แผนที่ใจกลางเมือง Animalia">
      <div class="town-hub-topbar">
        <div class="thb-left">
          <span class="thb-badge">🏘️ เมืองหลัก</span>
          <h2 class="thb-title">วิหารพนาลัยแห่งพันธสัญญา (Sanctuary Town)</h2>
        </div>
        <div class="thb-right">
          ${idleBtnHtml}
          <span class="thb-hint">คลิกที่อาคารหรือประตูเมืองเพื่อเข้าสู่เมนูต่างๆ</span>
        </div>
      </div>

      <div class="town-hub-viewport">
        <div class="town-hub-stage">
          <img
            src="/assets/maps/town_sanctuary_hub.webp"
            alt="แผนที่เมืองหลัก Animalia"
            class="town-hub-map-img"
            decoding="async"
          />
          <div class="town-pins-layer">
            ${pinsHtml}
          </div>
          ${renderTownAnnouncementSlideshowHtml()}
        </div>
      </div>

      ${submenuHtml}
    </section>
  `;
}

export function bindTownHubEvents(
  container: HTMLElement,
  onNavigate: (tab: NavTab) => void,
  onRerender: () => void
): void {
  container.querySelectorAll<HTMLButtonElement>('[data-town-pin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const sub = btn.dataset.townSubmenu as TownSubmenuGroup | undefined;
      if (sub) {
        activeTownSubmenu = sub;
        onRerender();
        return;
      }
      const tab = btn.dataset.townTab as NavTab | undefined;
      if (!tab) return;
      if (btn.classList.contains('is-locked')) {
        showToast(`🔒 ${btn.title || 'ยังไม่ปลดล็อกสถานที่นี้'}`, 'info');
      }
      activeTownSubmenu = null;
      onNavigate(tab);
    });
  });

  const closeSubmenu = () => {
    if (!activeTownSubmenu) return;
    activeTownSubmenu = null;
    onRerender();
  };

  container.querySelector('#btn-town-idle-chest')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    openIdleHarvestModal({
      onStateChanged: () => onRerender(),
      onGoShop: () => onNavigate('shop'),
    });
  });

  container.querySelector('#btn-town-submenu-close')?.addEventListener('click', closeSubmenu);
  container.querySelector('#town-submenu-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeSubmenu();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-town-go]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const tab = btn.dataset.townGo as NavTab | undefined;
      if (!tab) return;
      activeTownSubmenu = null;
      onNavigate(tab);
    });
  });

  bindTownAnnouncementSlideshowEvents(container, {
    onNavigate,
    onRerender,
  });
}
