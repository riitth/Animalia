/**
 * Dungeon View Component — หอจดหมายเหตุแห่งรอยแยก (Rifts of the Lost Pages)
 *
 * เฟส 3 (เปิดใช้งานครบทั้ง 5 ดันเจี้ยน + ระบบแปลงเศษวิญญาณบริสุทธิ์เลือกตัวได้):
 * 1. วิหารศิลาธาตุบรรพกาล (หินธาตุ 11 ธาตุ + ไร้ธาตุ, หมุนเวียน จ.–อา.)
 * 2. เหมืองศิลาตีบวก & มนตรา (หินตีบวก + ผงมนตรา)
 * 3. หอแบบร่างโบราณ (ใบคราฟ B/A/S/SS + เศษศิลาเครื่องประดับ)
 * 4. หอคัมภีร์วิชายุทธ์ (เลือกสายธาตุ/สายไร้ธาตุเพื่อฟาร์มคัมภีร์ตรงสาย)
 * 5. แท่นศิลาบอสวิญญาณ (บอสประจำวัน จ.–อา. ดรอปเศษสัตว์สุ่ม + เศษวิญญาณบริสุทธิ์แบบเลือกตัวได้)
 */

import heroesData from '../data/heroes.json';
import enemiesData from '../data/enemies.json';
import skillsData from '../data/skills.json';
import {
  DUNGEON_LIST,
  DUNGEON_STORY_INTRO,
  ELEMENTAL_DAILY_SCHEDULE,
  SPIRIT_BOSS_DAILY_SCHEDULE,
  SCROLL_HALL_BRANCHES,
  DUNGEON_CHALLENGE_MODIFIERS,
  EGG_THIEF_MAX_TURNS,
  type DungeonId,
  type DungeonDefinition,
  type DungeonFloorDefinition,
  type DungeonChallengeModifierId,
  type EggHuntMode,
} from '../data/dungeons';
import {
  dungeonManager,
  type DungeonBattleResult,
  type ExpeditionCarryOverVitals,
} from '../engine/dungeon_manager';
import { saveManager, STAR_UPGRADE_COSTS, MAX_HERO_STARS, type Rarity } from '../engine/save_manager';
import { getElementStoneMeta } from '../engine/skill_board_manager';
import { ACCESSORY_BLUEPRINTS, ACCESSORY_SHARDS } from '../engine/crafting_manager';
import { getFighterAvatarEmoji } from './battle_view';
import { openCustomStageBriefingModal } from './campaign_view';
import type { StageDefinition } from '../engine/campaign_manager';
import { showToast } from './toast';

export interface DungeonStartPayload {
  dungeonId: DungeonId;
  floorId: string;
  selectedElement?: string;
  selectedScrollBranch?: string;
  challengeModifiers?: DungeonChallengeModifierId[];
  isBonusRift?: boolean;
  eggHuntMode?: EggHuntMode;
  expeditionWave?: 1 | 2 | 3;
  carryOverVitals?: ExpeditionCarryOverVitals;
}

interface EntityLite {
  id: string;
  name: string;
  element: string;
  rarity?: Rarity;
}

const ALL_HEROES: EntityLite[] = (heroesData as { heroes: EntityLite[] }).heroes || [];
const ENTITY_MAP = new Map<string, EntityLite>();
for (const h of ALL_HEROES) {
  ENTITY_MAP.set(h.id, h);
}
for (const e of ((enemiesData as { enemies?: EntityLite[] }).enemies || [])) {
  ENTITY_MAP.set(e.id, e);
}

const SKILL_NAME_MAP = new Map<string, string>(
  ((skillsData as { skills?: Array<{ id: string; name: string }> }).skills || []).map(s => [s.id, s.name])
);

interface DungeonTutorialStep {
  step: number;
  title: string;
  body: string;
  targetSelector: string;
  ensureDungeonId?: DungeonId;
}

const DUNGEON_TUTORIAL_STEPS: readonly DungeonTutorialStep[] = [
  {
    step: 1,
    title: 'เลือกมิติรอยแยกทั้ง 8 แห่ง',
    body: 'แยกของฟาร์มชัดเจน (หินธาตุ / ตีบวก / ใบคราฟ / คัมภีร์ / เศษสัตว์ / ล่าไข่ / เนื้ออัปเลเวล / เหรียญทอง) จำกัดรอบรายวัน รีเซ็ต 00:00 น. — แพ้ไม่หักรอบ!',
    targetSelector: '.dungeon-sidebar-list',
  },
  {
    step: 2,
    title: 'เลือกธาตุ / สายวิชา / บอสประจำวัน',
    body: 'วิหารธาตุหมุนเวียนทุกวัน (อาทิตย์เปิดครบ!) หอคัมภีร์เลือกสายวิชาได้ และแท่นบอสวิญญาณดรอปทั้งเศษสุ่ม + เศษเลือกตัวได้!',
    targetSelector: '.dungeon-selector-box',
    ensureDungeonId: 'elemental_sanctum',
  },
  {
    step: 3,
    title: 'ศิลาคำสาปเพิ่มเดิมพัน (Risk & Reward)',
    body: 'ติ๊กเพิ่มความยากก่อนลงสู้ 0–3 ข้อ เพื่อรับโบนัสดรอปสูงสุด +55% และเพิ่มโอกาสเปิด “รอยแยกทองคำ” ชิงสมบัติฟรี!',
    targetSelector: '.dungeon-challenge-bar',
  },
  {
    step: 4,
    title: 'ชั้นความยาก Tier I–V & กวาดล้าง 3★',
    body: 'ปลดล็อกตามบทหลัก (ด่าน 1-5 ถึง 4-10) เมื่อพิชิตชั้นใดครบ 3 ดาว จะปลดปุ่ม ⚡ กวาดล้าง รับของทันทีในวันถัดไป!',
    targetSelector: '.dungeon-floor-row.is-unlocked',
  },
  {
    step: 5,
    title: 'พร้อมลุย! กดปุ่ม “⚔️ ลุย” เพื่อเริ่มศึกแรก',
    body: 'กดปุ่ม “เข้าใจแล้ว” เพื่อรับของขวัญต้อนรับ (🪙 200 Gold + 🔮 เศษเลือกตัวได้ Rank B ×5) แล้วเริ่มท้าทายได้เลย!',
    targetSelector: '.btn-enter-dungeon-floor',
  },
];

interface DungeonViewState {
  selectedDungeonId: DungeonId;
  selectedElement: string | null;
  selectedScrollBranch: string;
  selectedModifiers: DungeonChallengeModifierId[];
  activeScheduleModal: null | 'elemental' | 'spirit_boss';
  tutorialStepIndex: number | null; // null = ปิดอยู่, 0..4 = กำลังแสดงขั้นตอนนำทาง
  sidebarScrollTop: number;
  sidebarScrollLeft: number;
  detailScrollTop: number;
  pageScrollTop: number;
  forceResetDetailScroll: boolean;
}

const dungeonViewState: DungeonViewState = {
  selectedDungeonId: 'elemental_sanctum',
  selectedElement: null,
  selectedScrollBranch: 'fire',
  selectedModifiers: [],
  activeScheduleModal: null,
  tutorialStepIndex: null,
  sidebarScrollTop: 0,
  sidebarScrollLeft: 0,
  detailScrollTop: 0,
  pageScrollTop: 0,
  forceResetDetailScroll: false,
};

function captureDungeonScrollState(container: HTMLElement): void {
  const sidebar = container.querySelector('.dungeon-sidebar-list') as HTMLElement | null;
  const detail = container.querySelector('.dungeon-main-detail') as HTMLElement | null;
  if (sidebar) {
    dungeonViewState.sidebarScrollTop = sidebar.scrollTop;
    dungeonViewState.sidebarScrollLeft = sidebar.scrollLeft;
  }
  if (detail) {
    dungeonViewState.detailScrollTop = detail.scrollTop;
  }
  const mainScroll = document.querySelector('.core-main-content') as HTMLElement | null;
  dungeonViewState.pageScrollTop = mainScroll ? mainScroll.scrollTop : window.scrollY;
}

function restoreDungeonScrollState(container: HTMLElement): void {
  const shouldResetDetail = dungeonViewState.forceResetDetailScroll;
  dungeonViewState.forceResetDetailScroll = false;

  const apply = () => {
    const sidebar = container.querySelector('.dungeon-sidebar-list') as HTMLElement | null;
    const detail = container.querySelector('.dungeon-main-detail') as HTMLElement | null;
    if (sidebar) {
      sidebar.scrollTop = dungeonViewState.sidebarScrollTop;
      sidebar.scrollLeft = dungeonViewState.sidebarScrollLeft;
    }
    if (detail) {
      detail.scrollTop = shouldResetDetail ? 0 : dungeonViewState.detailScrollTop;
      if (shouldResetDetail) {
        detail.querySelectorAll<HTMLElement>('*').forEach((child) => {
          if (child.scrollTop > 0) child.scrollTop = 0;
        });
      }
    }
    const mainScroll = document.querySelector('.core-main-content') as HTMLElement | null;
    if (shouldResetDetail) {
      // กรณีจอมือถือ/หน้าจอที่พื้นที่รายละเอียดเลื่อนบน mainScroll แทนกล่อง detail ให้เลื่อนรายละเอียดขึ้นบนด้วย
      const detailHasOwnScroll = Boolean(detail && detail.scrollHeight > detail.clientHeight + 4);
      if (!detailHasOwnScroll) {
        if (mainScroll) {
          mainScroll.scrollTop = 0;
        } else if (typeof window !== 'undefined' && window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
      }
    } else if (mainScroll) {
      mainScroll.scrollTop = dungeonViewState.pageScrollTop;
    } else if (dungeonViewState.pageScrollTop > 0) {
      window.scrollTo({ top: dungeonViewState.pageScrollTop, behavior: 'instant' as ScrollBehavior });
    }
  };
  apply();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(() => {
      apply();
      if (shouldResetDetail) {
        requestAnimationFrame(apply);
      }
    });
  }
}

export function setSelectedDungeon(dungeonId: DungeonId): void {
  dungeonViewState.selectedDungeonId = dungeonId;
  dungeonViewState.detailScrollTop = 0;
  dungeonViewState.forceResetDetailScroll = true;
}

function getEffectiveSelectedElement(): string {
  const rot = dungeonManager.getActiveElementalRotation();
  if (dungeonViewState.selectedElement && rot.elements.includes(dungeonViewState.selectedElement)) {
    return dungeonViewState.selectedElement;
  }
  dungeonViewState.selectedElement = rot.elements[0] || 'fire';
  return dungeonViewState.selectedElement;
}

function renderStarsHtml(stars: number): string {
  let out = '';
  for (let i = 1; i <= 3; i++) {
    out += `<span class="dungeon-star ${i <= stars ? 'filled' : 'empty'}">${i <= stars ? '★' : '☆'}</span>`;
  }
  return out;
}

function renderFloorRewardsTagsHtml(floor: DungeonFloorDefinition, selectedElement: string): string {
  const r = floor.rewards;
  const tags: string[] = [];
  if (r.food) {
    tags.push(`<span class="dungeon-reward-chip is-highlight">✨ Pet EXP ${r.food.min.toLocaleString()}–${r.food.max.toLocaleString()}</span>`);
  }
  if (r.elementStonesCount) {
    const meta = getElementStoneMeta(selectedElement);
    tags.push(`<span class="dungeon-reward-chip is-highlight">${meta.icon} ${meta.label} ${r.elementStonesCount.min}–${r.elementStonesCount.max}</span>`);
  }
  if (r.enhanceStones) {
    tags.push(`<span class="dungeon-reward-chip is-highlight">🔨 หินตีบวก ${r.enhanceStones.min}–${r.enhanceStones.max}</span>`);
  }
  if (r.arcaneDust) {
    tags.push(`<span class="dungeon-reward-chip is-accent">✨ ผงมนตรา ${r.arcaneDust.min}–${r.arcaneDust.max}</span>`);
  }
  if (r.blueprintPool) {
    const tiers = Array.from(
      new Set(r.blueprintPool.ids.map(id => ACCESSORY_BLUEPRINTS[id]?.tier || 'B'))
    ).join('/');
    const pct = Math.round(r.blueprintPool.chance * 100);
    tags.push(`<span class="dungeon-reward-chip is-highlight">📜 ใบคราฟ ${tiers} (${pct}%)</span>`);
  }
  if (r.accessoryShardPool?.length) {
    for (const entry of r.accessoryShardPool) {
      const def = ACCESSORY_SHARDS[entry.shardId];
      tags.push(`<span class="dungeon-reward-chip is-accent">${def?.icon || '🪨'} เศษศิลา ${def?.tier || ''} ${entry.range.min}–${entry.range.max}</span>`);
    }
  }
  if (r.skillBookTierPool) {
    const branchMeta = SCROLL_HALL_BRANCHES.find(b => b.id === dungeonViewState.selectedScrollBranch);
    const tierStr = r.skillBookTierPool.tiers.join('/');
    const c = r.skillBookTierPool.count;
    const qtyStr = c.min === c.max ? `${c.min}` : `${c.min}–${c.max}`;
    tags.push(`<span class="dungeon-reward-chip is-highlight">📘 คัมภีร์${branchMeta?.label || ''} (${tierStr}) ×${qtyStr}</span>`);
  }
  if (r.randomHeroShards) {
    const c = r.randomHeroShards.count;
    tags.push(`<span class="dungeon-reward-chip is-highlight">🐾 เศษสัตว์สุ่ม ${c.min}–${c.max}</span>`);
  }
  if (r.omniShards?.length) {
    for (const om of r.omniShards) {
      const pctStr = om.chance && om.chance < 1 ? ` (${Math.round(om.chance * 100)}%)` : '';
      tags.push(`<span class="dungeon-reward-chip is-accent">🔮 เศษเลือกได้ [${om.rarity}] ${om.range.min}–${om.range.max}${pctStr}</span>`);
    }
  }
  if (r.eggNestTiers) {
    const t3 = r.eggNestTiers.tier3;
    const parts: string[] = [];
    if (t3.normalEggs) parts.push(`🥚×${t3.normalEggs}`);
    if (t3.goldEggs) parts.push(`🟡×${t3.goldEggs}`);
    if (t3.mythicEggChance) parts.push(`🟣 ${Math.round(t3.mythicEggChance * 100)}%`);
    tags.push(`<span class="dungeon-reward-chip is-highlight">สูงสุด: ${parts.join(' ')}</span>`);
    tags.push(`<span class="dungeon-reward-chip is-accent">🔥 อบอุ่น ${r.eggNestTiers.tier1.warmth}–${t3.warmth}</span>`);
  }
  const goldChipCls = floor.dungeonId === 'gold_treasury' ? 'dungeon-reward-chip is-highlight' : 'dungeon-reward-chip';
  tags.push(`<span class="${goldChipCls}">🪙 ${r.gold.min.toLocaleString()}–${r.gold.max.toLocaleString()}</span>`);
  return tags.join('');
}

function renderDungeonCardHtml(d: DungeonDefinition, isSelected: boolean): string {
  const remaining = dungeonManager.getDungeonRemainingRuns(d.id);
  const disabledInfo = dungeonManager.isDungeonDisabled(d.id);
  const rot = d.id === 'elemental_sanctum' ? dungeonManager.getActiveElementalRotation() : null;
  const boss = d.id === 'spirit_shrine' ? dungeonManager.getActiveSpiritBoss() : null;
  const eggSched = d.id === 'egg_nest' ? dungeonManager.getEggNestSchedule() : null;

  let subMetaHtml = '';
  let quotaBadgeHtml = disabledInfo.disabled
    ? `<span class="dungeon-quota-badge is-soon">⛔ ปิดปรับปรุง</span>`
    : `<span class="dungeon-quota-badge ${remaining > 0 ? 'has-runs' : 'is-empty'}">${remaining}/${d.dailyLimit} รอบ</span>`;

  if (disabledInfo.disabled) {
    subMetaHtml = `<div class="dungeon-card-today"><span class="dungeon-today-pill">🔧 ${disabledInfo.reason || 'ปิดปรับปรุงชั่วคราว'}</span></div>`;
  } else if (rot) {
    const pills = rot.isAllOpen
      ? `<span class="dungeon-today-pill is-special">🌈 อาทิตย์: เปิดครบทุกธาตุ!</span>`
      : rot.elements
          .map(el => {
            const m = getElementStoneMeta(el);
            return `<span class="dungeon-today-pill">${m.icon} ${m.name}</span>`;
          })
          .join('');
    subMetaHtml = `<div class="dungeon-card-today">${pills}</div>`;
  } else if (boss) {
    subMetaHtml = `<div class="dungeon-card-today"><span class="dungeon-today-pill ${boss.bonusDropMult ? 'is-special' : ''}">👑 วัน${boss.dayNameTh}: ${boss.bossName}</span></div>`;
  } else if (eggSched) {
    if (eggSched.isOpenToday && eggSched.todaySchedule) {
      quotaBadgeHtml = eggSched.todaySchedule.implemented
        ? `<span class="dungeon-quota-badge ${remaining > 0 ? 'has-runs' : 'is-empty'}">เปิด! ${remaining}/${d.dailyLimit}</span>`
        : `<span class="dungeon-quota-badge is-soon">เฟส B/C</span>`;
      subMetaHtml = `<div class="dungeon-card-today"><span class="dungeon-today-pill is-special">${eggSched.todaySchedule.modeIcon} วัน${eggSched.todaySchedule.dayNameTh}: ${eggSched.todaySchedule.modeName}</span></div>`;
    } else {
      quotaBadgeHtml = `<span class="dungeon-quota-badge is-soon">เปิด อ./พฤ./อา.</span>`;
      subMetaHtml = `<div class="dungeon-card-today"><span class="dungeon-today-pill">⏳ เปิดอีกครั้ง: วัน${eggSched.nextOpenSchedule.dayNameTh} (${eggSched.nextOpenSchedule.modeIcon})</span></div>`;
    }
  }

  return `
    <button
      type="button"
      class="dungeon-card ${isSelected ? 'is-selected' : ''} ${eggSched && !eggSched.isOpenToday ? 'is-coming-soon' : ''}"
      data-dungeon-id="${d.id}"
      style="--dungeon-accent: ${d.accentColor};"
    >
      <div class="dungeon-card-top">
        <span class="dungeon-card-icon">${d.icon}</span>
        <div class="dungeon-card-titles">
          <div class="dungeon-card-name">${d.name}</div>
          <div class="dungeon-card-en">${d.nameEn}</div>
        </div>
        ${quotaBadgeHtml}
      </div>
      <div class="dungeon-card-drop">${d.dropSummary}</div>
      ${subMetaHtml}
    </button>
  `;
}

function renderSelectedDungeonDetailHtml(d: DungeonDefinition): string {
  const remaining = dungeonManager.getDungeonRemainingRuns(d.id);
  const save = saveManager.getData();
  const clearedFloors = save.dungeonProgress?.clearedFloors || {};
  const selectedElement = getEffectiveSelectedElement();

  let selectorHtml = '';
  if (d.id === 'elemental_sanctum') {
    const rot = dungeonManager.getActiveElementalRotation();
    const elemButtons = rot.elements
      .map(el => {
        const meta = getElementStoneMeta(el);
        const activeCls = el === selectedElement ? 'active' : '';
        return `
          <button type="button" class="dungeon-elem-btn ${activeCls}" data-select-element="${el}">
            <span>${meta.icon}</span>
            <span>${meta.name}</span>
          </button>
        `;
      })
      .join('');

    selectorHtml = `
      <div class="dungeon-selector-box">
        <div class="dungeon-selector-head">
          <span>🗓️ วัน${rot.dayNameTh}: <strong>${rot.label}</strong> — เลือกหินธาตุที่ต้องการฟาร์ม</span>
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-open-elem-schedule">
            📅 ดูตาราง จ.–อา.
          </button>
        </div>
        <div class="dungeon-elem-pills">${elemButtons}</div>
      </div>
    `;
  } else if (d.id === 'scroll_hall') {
    const branchButtons = SCROLL_HALL_BRANCHES.map(b => {
      const activeCls = b.id === dungeonViewState.selectedScrollBranch ? 'active' : '';
      return `
        <button type="button" class="dungeon-elem-btn ${activeCls}" data-select-scroll-branch="${b.id}">
          <span>${b.icon}</span>
          <span>${b.label}</span>
        </button>
      `;
    }).join('');
    selectorHtml = `
      <div class="dungeon-selector-box">
        <div class="dungeon-selector-head">
          <span>📘 เลือกสายวิชาที่ต้องการฟาร์มคัมภีร์สกิล (การันตีตรงสายที่เลือก)</span>
        </div>
        <div class="dungeon-elem-pills">${branchButtons}</div>
      </div>
    `;
  } else if (d.id === 'spirit_shrine') {
    const boss = dungeonManager.getActiveSpiritBoss();
    const omni = save.inventory.omniShards || { B: 0, A: 0, S: 0, SS: 0 };
    const totalOmni = (omni.B || 0) + (omni.A || 0) + (omni.S || 0) + (omni.SS || 0);
    const themePills = boss.themeElements
      .slice(0, 4)
      .map(el => {
        const m = getElementStoneMeta(el);
        return `<span class="dungeon-today-pill">${m.icon} ${m.name}</span>`;
      })
      .join('');
    selectorHtml = `
      <div class="dungeon-selector-box">
        <div class="dungeon-selector-head">
          <span>👑 บอสวัน${boss.dayNameTh}: <strong>${boss.bossName}</strong> ${boss.bonusDropMult ? '<span class="today-tag">โบนัส ×1.25</span>' : ''}</span>
          <div class="dungeon-selector-actions">
            <button type="button" class="btn btn-xs btn-gold" id="btn-open-omni-converter">
              🔮 แปลงเศษเลือกตัวได้ (${totalOmni})
            </button>
            <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-open-boss-schedule">
              📅 ตารางบอส จ.–อา.
            </button>
          </div>
        </div>
        <div class="dungeon-boss-meta">
          <span>${boss.flavorText}</span>
          <div class="dungeon-card-today">${boss.themeElements.length > 4 ? '<span class="dungeon-today-pill is-special">🌈 เศษสัตว์สุ่มครบทุกธาตุ!</span>' : themePills}</div>
        </div>
      </div>
    `;
  } else if (d.id === 'egg_nest') {
    const sched = dungeonManager.getEggNestSchedule();
    const cardsHtml = sched.allSchedules
      .map(s => {
        const isToday = sched.todaySchedule?.dayOfWeek === s.dayOfWeek;
        const statusTag = isToday
          ? s.implemented
            ? '<span class="today-tag">เปิดวันนี้!</span>'
            : '<span class="egg-soon-tag">เฟส B/C</span>'
          : s.implemented
          ? '<span class="egg-ready-tag">พร้อมเล่น</span>'
          : '<span class="egg-soon-tag">เฟส B/C</span>';
        return `
          <div class="egg-mode-mini-card ${isToday ? 'is-today' : ''}">
            <div class="egg-mode-mini-head">
              <span>${s.modeIcon} <strong>วัน${s.dayNameTh}</strong></span>
              ${statusTag}
            </div>
            <div class="egg-mode-mini-name">${s.modeName}</div>
            <div class="egg-mode-mini-role">ทีมแนะนำ: ${s.recommendedRoles}</div>
          </div>
        `;
      })
      .join('');
    selectorHtml = `
      <div class="dungeon-selector-box">
        <div class="dungeon-selector-head">
          <span>🪺 ตารางเปิดรังลับ 3 วัน/สัปดาห์ (3 โหมดไม่ซ้ำกัน) — ${
            sched.isOpenToday && sched.todaySchedule
              ? `<strong>วันนี้: ${sched.todaySchedule.modeIcon} ${sched.todaySchedule.modeName}</strong>`
              : `<span>ปิดประตูมิติ • เปิดอีกครั้งวัน${sched.nextOpenSchedule.dayNameTh}</span>`
          }</span>
        </div>
        <div class="egg-weekly-grid">${cardsHtml}</div>
      </div>
    `;
  }

  const eggNestSched = d.id === 'egg_nest' ? dungeonManager.getEggNestSchedule() : null;
  const eggNestPlayableToday =
    !eggNestSched || (eggNestSched.isOpenToday && Boolean(eggNestSched.todaySchedule?.implemented));

  const floorsHtml = d.floors
    .map(floor => {
      const unlocked = dungeonManager.isFloorUnlocked(floor);
      const record = clearedFloors[floor.id];
      const stars = record?.stars || 0;
      const enemies = dungeonManager.resolveFloorEnemies(d.id, floor);
      const enemyChips = enemies
        .map(en => {
          const meta = ENTITY_MAP.get(en.heroId);
          const emoji = getFighterAvatarEmoji(en.heroId, meta?.element);
          return `<span class="dungeon-enemy-chip" title="${meta?.name || en.heroId} Lv.${en.level}">${emoji} ${meta?.name || en.heroId} <small>Lv.${en.level}</small></span>`;
        })
        .join('');

      let actionHtml = '';
      if (!unlocked) {
        actionHtml = `<span class="dungeon-lock-pill">🔒 ${floor.requiredStageLabel}</span>`;
      } else if (!eggNestPlayableToday) {
        actionHtml = `<button type="button" class="btn btn-xs btn-outline-secondary dungeon-btn-compact" disabled>${
          eggNestSched?.isOpenToday ? '⏳ เฟส B/C' : `⏳ เปิดวัน${eggNestSched?.nextOpenSchedule.dayNameTh || ''}`
        }</button>`;
      } else if (remaining <= 0) {
        actionHtml = `<button type="button" class="btn btn-xs btn-outline-secondary dungeon-btn-compact" disabled>หมดรอบ</button>`;
      } else {
        const canSweep = stars >= 3 && d.id !== 'egg_nest';
        actionHtml = `
          <div class="dungeon-floor-btn-group">
            ${
              canSweep
                ? `<button type="button" class="btn btn-xs btn-outline-secondary dungeon-btn-compact btn-sweep-dungeon-floor" data-dungeon-id="${d.id}" data-floor-id="${floor.id}" title="กวาดล้างด่วนรับรางวัลทันที (ปลดล็อกเมื่อผ่าน 3 ดาว)">⚡ กวาดล้าง</button>`
                : ''
            }
            <button type="button" class="btn btn-xs btn-gold dungeon-btn-compact btn-enter-dungeon-floor" data-dungeon-id="${d.id}" data-floor-id="${floor.id}">${
              d.id === 'egg_nest'
                ? eggNestSched?.todaySchedule?.mode === 'protect_egg'
                  ? '🛡️ พิทักษ์ไข่!'
                  : eggNestSched?.todaySchedule?.mode === 'nest_expedition'
                  ? '🎲 บุกรังลับ!'
                  : '🏃 ล่าไข่!'
                : '⚔️ ลุย'
            }</button>
          </div>
        `;
      }

      return `
        <div class="dungeon-floor-row ${unlocked ? 'is-unlocked' : 'is-locked'}">
          <div class="dungeon-floor-tier">
            <span class="tier-badge">${floor.tierLabel}</span>
            <span class="mode-badge ${floor.battleMode === '3v3' ? 'is-3v3' : floor.battleMode === '2v2' ? 'is-2v2' : 'is-1v1'}">${floor.battleMode === '3v3' ? '3v3' : floor.battleMode === '2v2' ? '2v2 3×3' : '1v1'}</span>
          </div>
          <div class="dungeon-floor-info">
            <div class="dungeon-floor-title-row">
              <strong>${floor.name}</strong>
              <span class="dungeon-floor-lv">แนะนำ Lv.${floor.recommendedLevel}</span>
              <span class="dungeon-floor-stars">${renderStarsHtml(stars)}</span>
            </div>
            <div class="dungeon-floor-enemies">${enemyChips}</div>
            <div class="dungeon-floor-rewards">${renderFloorRewardsTagsHtml(floor, selectedElement)}</div>
          </div>
          <div class="dungeon-floor-action">
            ${actionHtml}
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="dungeon-detail-panel" style="--dungeon-accent: ${d.accentColor};">
      <div class="dungeon-detail-header">
        <div class="dungeon-detail-title-group">
          <span class="dungeon-detail-icon">${d.icon}</span>
          <div>
            <h3>${d.name} <small>(${d.nameEn})</small></h3>
            <p class="dungeon-detail-desc">${d.shortDesc}</p>
          </div>
        </div>
        <div class="dungeon-detail-quota-box">
          <div class="quota-num">${remaining} / ${d.dailyLimit}</div>
          <div class="quota-lbl">รอบคงเหลือวันนี้ • แพ้ไม่หักรอบ</div>
        </div>
      </div>

      <div class="dungeon-guardian-quote">
        <span class="guardian-avatar">${d.guardianIcon}</span>
        <div>
          <strong>${d.guardianName}:</strong>
          <span>${d.guardianQuote}</span>
        </div>
      </div>

      ${selectorHtml}

      <div class="dungeon-challenge-bar">
        <div class="dungeon-challenge-head">
          <span>🔥 ศิลาคำสาปเพิ่มเดิมพัน (Risk & Reward — สู้เองเพื่อรับโบนัสดรอปเพิ่ม!)</span>
          <strong class="challenge-bonus-pill ${dungeonViewState.selectedModifiers.length > 0 ? 'is-active' : ''}">
            โบนัสดรอป +${dungeonManager.computeChallengeBonusPct(dungeonViewState.selectedModifiers)}%
          </strong>
        </div>
        <div class="dungeon-challenge-pills">
          ${DUNGEON_CHALLENGE_MODIFIERS.map(mod => {
            const active = dungeonViewState.selectedModifiers.includes(mod.id);
            return `
              <button type="button" class="dungeon-challenge-btn ${active ? 'active' : ''}" data-toggle-modifier="${mod.id}" title="${mod.description}">
                <span>${mod.icon} ${mod.name}</span>
                <small>+${mod.dropBonusPct}%</small>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="dungeon-floor-list">
        ${floorsHtml}
      </div>
    </div>
  `;
}

function renderScheduleModalHtml(kind: 'elemental' | 'spirit_boss'): string {
  const todayDow = new Date().getDay();
  const order = [1, 2, 3, 4, 5, 6, 0];

  if (kind === 'elemental') {
    const rows = order
      .map(dow => {
        const s = ELEMENTAL_DAILY_SCHEDULE[dow];
        const isToday = dow === todayDow;
        const pills = s.isAllOpen
          ? `<span class="dungeon-today-pill is-special">🌈 เปิดครบทุกธาตุ (12 ธาตุ + ไร้ธาตุ)</span>`
          : s.elements
              .map(el => {
                const m = getElementStoneMeta(el);
                return `<span class="dungeon-today-pill">${m.icon} ${m.name}</span>`;
              })
              .join('');
        return `
          <div class="dungeon-schedule-row ${isToday ? 'is-today' : ''}">
            <div class="sched-day">วัน${s.dayNameTh} ${isToday ? '<span class="today-tag">วันนี้</span>' : ''}</div>
            <div class="sched-elems">${pills}</div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="dungeon-modal-backdrop" id="dungeon-schedule-backdrop">
        <div class="dungeon-modal-card">
          <div class="dungeon-modal-header">
            <h4>📅 ตารางธาตุหมุนเวียนประจำสัปดาห์ (วิหารศิลาธาตุ)</h4>
            <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-close-schedule-modal">✕</button>
          </div>
          <div class="dungeon-schedule-list">${rows}</div>
        </div>
      </div>
    `;
  }

  const rows = order
    .map(dow => {
      const b = SPIRIT_BOSS_DAILY_SCHEDULE[dow];
      const isToday = dow === todayDow;
      return `
        <div class="dungeon-schedule-row ${isToday ? 'is-today' : ''}">
          <div class="sched-day">วัน${b.dayNameTh} ${isToday ? '<span class="today-tag">วันนี้</span>' : ''}</div>
          <div class="sched-elems"><span class="dungeon-today-pill ${b.bonusDropMult ? 'is-special' : ''}">👑 ${b.bossName}</span></div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="dungeon-modal-backdrop" id="dungeon-schedule-backdrop">
      <div class="dungeon-modal-card">
        <div class="dungeon-modal-header">
          <h4>👑 ตารางบอสประจำสัปดาห์ (แท่นศิลาบอสวิญญาณ)</h4>
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-close-schedule-modal">✕</button>
        </div>
        <div class="dungeon-schedule-list">${rows}</div>
      </div>
    </div>
  `;
}

export function renderDungeonViewHtml(): string {
  dungeonManager.ensureDailyReset();
  const isUnlocked = dungeonManager.isDungeonModeUnlocked();
  const totalRunsLeft = dungeonManager.getTotalRemainingRuns();
  const allDungeons = dungeonManager.getAllDungeons();
  const totalRunsMax = allDungeons.reduce((sum, d) => sum + (dungeonManager.isDungeonDisabled(d.id).disabled ? 0 : d.dailyLimit), 0);

  if (!isUnlocked) {
    return `
      <div class="dungeon-view-container">
        <div class="dungeon-locked-card">
          <div class="dungeon-locked-icon">🌀</div>
          <h2>${DUNGEON_STORY_INTRO.title}</h2>
          <p class="dungeon-locked-sub">${DUNGEON_STORY_INTRO.subtitle}</p>
          <p class="dungeon-locked-desc">${DUNGEON_STORY_INTRO.description}</p>
          <div class="dungeon-locked-req">🔒 พิชิต <strong>บทที่ 1 ด่าน 1-5</strong> ในโหมดด่านผจญภัย เพื่อเปิดประตูสู่มิติรอยแยก</div>
          <button type="button" class="btn btn-gold" id="btn-dungeon-go-campaign">🗺️ ไปโหมดด่านผจญภัย</button>
        </div>
      </div>
    `;
  }

  // เปิดคู่มือนำทางอัตโนมัติครั้งแรกเมื่อปลดล็อกโหมดดันเจี้ยน
  const save = saveManager.getData();
  if (!save.tutorialFlags?.dungeonGuideSeen && dungeonViewState.tutorialStepIndex === null) {
    dungeonViewState.tutorialStepIndex = 0;
  }

  const activeTutorialStep =
    dungeonViewState.tutorialStepIndex !== null
      ? DUNGEON_TUTORIAL_STEPS[dungeonViewState.tutorialStepIndex] || null
      : null;

  if (activeTutorialStep?.ensureDungeonId) {
    dungeonViewState.selectedDungeonId = activeTutorialStep.ensureDungeonId;
  }

  const selectedDungeon = dungeonManager.getDungeon(dungeonViewState.selectedDungeonId);
  const bonusRift = dungeonManager.getBonusRiftState();
  const coachBarHtml = activeTutorialStep
    ? `
      <div class="dungeon-coach-bar" id="dungeon-coach-bar">
        <div class="coach-left">
          <span class="coach-avatar">🦉</span>
          <div class="coach-text">
            <div class="coach-step-title">
              <span class="coach-step-pill">แนะนำ ${activeTutorialStep.step}/${DUNGEON_TUTORIAL_STEPS.length}</span>
              <strong>${activeTutorialStep.title}</strong>
            </div>
            <div class="coach-step-body">${activeTutorialStep.body}</div>
          </div>
        </div>
        <div class="coach-actions">
          ${
            dungeonViewState.tutorialStepIndex! > 0
              ? `<button type="button" class="btn btn-xs btn-outline-secondary dungeon-btn-compact" id="btn-dungeon-guide-prev">← ย้อน</button>`
              : ''
          }
          <button type="button" class="btn btn-xs btn-gold dungeon-btn-compact" id="btn-dungeon-guide-next">
            ${
              dungeonViewState.tutorialStepIndex! < DUNGEON_TUTORIAL_STEPS.length - 1
                ? 'ถัดไป →'
                : '🎉 เข้าใจแล้ว'
            }
          </button>
          <button type="button" class="btn btn-xs btn-outline-secondary dungeon-btn-compact" id="btn-dungeon-guide-skip">ข้าม</button>
        </div>
      </div>
    `
    : '';

  const bonusRiftBannerHtml = bonusRift
    ? `
      <div class="dungeon-bonus-rift-banner">
        <div class="bonus-rift-left">
          <span class="bonus-rift-icon">✨</span>
          <div>
            <div class="bonus-rift-title">🌟 รอยแยกทองคำปรากฏขึ้นแล้ว! (Secret Bonus Rift)</div>
            <div class="bonus-rift-desc">เข้าชิงหีบสมบัติพิเศษ 1 รอบ <strong>ฟรีไม่หักโควต้าประจำวัน!</strong> (ลุ้นทอง + หินตีบวก + ผงมนตรา + หินธาตุ + เศษวิญญาณเลือกได้ A/S)</div>
          </div>
        </div>
        <button type="button" class="btn btn-xs btn-gold dungeon-btn-compact" id="btn-enter-bonus-rift" data-bonus-dungeon="${bonusRift.dungeonId}">
          🌟 ชิงสมบัติฟรี!
        </button>
      </div>
    `
    : '';

  return `
    <div class="dungeon-view-container">
      <div class="dungeon-hero-banner">
        <div class="dungeon-banner-left">
          <div class="dungeon-banner-emblem">${DUNGEON_STORY_INTRO.guideIcon}</div>
          <div>
            <div class="dungeon-banner-eyebrow">RIFTS OF THE LOST PAGES • รีเซ็ต 00:00 น. ทุกวัน</div>
            <h2>${DUNGEON_STORY_INTRO.title}</h2>
            <p>${DUNGEON_STORY_INTRO.description}</p>
          </div>
        </div>
        <div class="dungeon-banner-stats">
          <div class="dungeon-stat-row">
            <div class="dungeon-stat-pill">
              <span class="stat-lbl">โควต้ารวมวันนี้</span>
              <strong class="stat-val">🌀 ${totalRunsLeft}/${totalRunsMax}</strong>
            </div>
            <button type="button" class="btn btn-xs btn-outline-secondary dungeon-btn-compact" id="btn-dungeon-open-guide" title="เปิดระบบนำทางช่วยสอนลงดันเจี้ยน">
              🦉 สอนเล่น
            </button>
          </div>
          <div class="dungeon-stat-hint">🛡️ แพ้ไม่หักรอบ • 3★ กวาดล้างได้ • สู้เองลุ้นรอยแยกทองคำ</div>
        </div>
      </div>

      ${coachBarHtml}
      ${bonusRiftBannerHtml}

      <div class="dungeon-layout-grid">
        <aside class="dungeon-sidebar-list">
          ${allDungeons.map(d => renderDungeonCardHtml(d, d.id === selectedDungeon.id)).join('')}
        </aside>
        <section class="dungeon-main-detail">
          ${renderSelectedDungeonDetailHtml(selectedDungeon)}
        </section>
      </div>

      ${dungeonViewState.activeScheduleModal ? renderScheduleModalHtml(dungeonViewState.activeScheduleModal) : ''}
      <div id="stage-detail-modal-root"></div>
    </div>
  `;
}

function openDungeonPrepBriefingModal(
  container: HTMLElement,
  payload: DungeonStartPayload,
  onStartDungeonBattle: (payload: DungeonStartPayload) => void,
  onNavigateToHeroes: () => void,
  onNavigateToElements?: () => void
): void {
  const dungeon = dungeonManager.getDungeon(payload.dungeonId);
  const floor = dungeon.floors.find(f => f.id === payload.floorId);
  if (!floor) return;

  const enemies = dungeonManager.resolveFloorEnemies(payload.dungeonId, floor);
  const selectedElement = payload.selectedElement || getEffectiveSelectedElement();
  const activeMods = (payload.challengeModifiers || [])
    .map(id => DUNGEON_CHALLENGE_MODIFIERS.find(m => m.id === id))
    .filter((m): m is NonNullable<typeof m> => Boolean(m));
  const totalBonusPct = activeMods.reduce((sum, m) => sum + m.dropBonusPct, 0);

  const guidePoints: string[] = [];
  if (payload.isBonusRift) {
    guidePoints.push('🌟 รอบโบนัสรอยแยกทองคำ — ฟรีไม่หักโควต้าประจำวัน ลุ้นรับสมบัติพิเศษมากมาย!');
  } else {
    guidePoints.push(`🛡️ แพ้ไม่หักโควต้าประจำวัน! ปรับเปลี่ยนสัตว์เลี้ยงหรือตำแหน่งแถวยืนได้อิสระก่อนเริ่มสู้`);
  }
  if (floor.ruleTag) {
    guidePoints.push(`📌 เงื่อนไขประจำชั้น: ${floor.ruleTag}`);
  }
  if (payload.dungeonId === 'elemental_sanctum') {
    const meta = getElementStoneMeta(selectedElement);
    guidePoints.push(`💎 เป้าหมายฟาร์มที่เลือก: ${meta.icon} ${meta.label} (แนะนำจัดสัตว์ที่ชนะธาตุศัตรู)`);
  } else if (payload.dungeonId === 'scroll_hall') {
    const br = SCROLL_HALL_BRANCHES.find(b => b.id === (payload.selectedScrollBranch || dungeonViewState.selectedScrollBranch));
    if (br) guidePoints.push(`📘 สายวิชาที่เลือกฟาร์ม: ${br.icon} ${br.label} (การันตีคัมภีร์ตรงสาย)`);
  } else if (payload.dungeonId === 'spirit_shrine') {
    const boss = dungeonManager.getActiveSpiritBoss();
    guidePoints.push(`👑 บอสประจำวัน${boss.dayNameTh}: ${boss.bossName} — ${boss.flavorText}`);
  } else if (payload.dungeonId === 'egg_nest') {
    const sched = dungeonManager.getEggNestSchedule().todaySchedule;
    if (sched) {
      guidePoints.push(`${sched.modeIcon} โหมดวันนี้: ${sched.modeName} • ทีมแนะนำ: ${sched.recommendedRoles}`);
    }
  }
  if (activeMods.length > 0) {
    guidePoints.push(
      `🔥 ศิลาคำสาปที่เปิดใช้ (+${totalBonusPct}% ดรอป): ${activeMods.map(m => `${m.icon} ${m.name}`).join(', ')}`
    );
  }

  const syntheticStage: StageDefinition = {
    id: `dungeon_${payload.dungeonId}_${floor.id}${payload.isBonusRift ? '_bonus' : ''}`,
    chapter: 1,
    stageNumber: floor.tier,
    name: payload.isBonusRift ? `🌟 รอยแยกทองคำ — ${dungeon.name}` : `${dungeon.icon} ${dungeon.name} (${floor.tierLabel})`,
    nameEn: `${dungeon.nameEn} • ${floor.name}`,
    description: dungeon.dropSummary,
    battleMode: floor.battleMode === '3v3' ? '3v3' : floor.battleMode === '2v2' ? '2v2' : '1v1',
    recommendedLevel: floor.recommendedLevel,
    tutorialTopic: `${floor.name} (แนะนำ Lv.${floor.recommendedLevel}+)`,
    tutorialGuide: guidePoints,
    storyDialogue: {
      intro: payload.isBonusRift
        ? 'ประตูมิติทองคำเปิดออกชั่วคราว! จัดทัพคู่หูที่แกร่งที่สุดเพื่อชิงหีบสมบัติล้ำค่า!'
        : `${dungeon.guardianName}เฝ้ารักษา${dungeon.name} (${floor.tierLabel}) — ตรวจสอบธาตุศัตรูและจัดทีมให้พร้อมก่อนลุย!`,
      victory: '',
    },
    enemies,
    rewards: {
      firstClear: {},
      repeatClear: {},
    },
    nextStageId: null,
  };

  const rewardsHtml = `
    <div class="reward-col first-clear">
      <div class="rw-title">${
        payload.isBonusRift
          ? '🌟 รางวัลหีบสมบัติรอยแยกทองคำ (ฟรีไม่หักรอบ):'
          : `🎁 ของรางวัลประจำชั้น ${floor.tierLabel}${totalBonusPct > 0 ? ` (+${totalBonusPct}% โบนัสศิลาคำสาป)` : ''}:`
      }</div>
      <div class="rw-items">
        ${
          payload.isBonusRift
            ? '<span class="dungeon-reward-chip is-highlight">🪙 ทองโบนัส</span><span class="dungeon-reward-chip is-highlight">🔨 หินตีบวก</span><span class="dungeon-reward-chip is-accent">✨ ผงมนตรา</span><span class="dungeon-reward-chip is-accent">🔮 เศษเลือกได้ A/S</span>'
            : renderFloorRewardsTagsHtml(floor, selectedElement)
        }
      </div>
    </div>
  `;

  const modeTag = floor.battleMode === '3v3' ? 'โหมด 3v3 ทีม 3 ตัว' : floor.battleMode === '2v2' ? 'โหมด 2v2 กระดาน 3×3' : 'โหมด 1v1 แท็กทีม';
  openCustomStageBriefingModal(
    container,
    syntheticStage,
    () => onStartDungeonBattle(payload),
    onNavigateToHeroes,
    onNavigateToElements,
    {
      headerTag: `${dungeon.icon} ดันเจี้ยน ${floor.tierLabel} • ${modeTag} • แนะนำ Lv.${floor.recommendedLevel}+`,
      guideIcon: dungeon.icon,
      guideHeading: 'ข้อมูลดันเจี้ยน:',
      customRewardsHtml: rewardsHtml,
      launchButtonLabel: payload.isBonusRift
        ? '🌟 เริ่มชิงสมบัติรอยแยกทองคำ!'
        : '⚔️ เริ่มท้าทายดันเจี้ยน! (Start Battle)',
    }
  );
}

export function bindDungeonEvents(
  container: HTMLElement,
  onStartDungeonBattle: (payload: DungeonStartPayload) => void,
  onGoCampaign: () => void,
  onRerender: () => void,
  onSweepDungeonFloor?: (payload: DungeonStartPayload) => void,
  onNavigateToHeroes?: () => void,
  onNavigateToElements?: () => void
): void {
  // คืนตำแหน่ง scrollbar ทันทีหลัง render เพื่อให้หน้าจอนิ่งสนิทไม่เด้งขึ้นด้านบน
  restoreDungeonScrollState(container);

  const sidebarEl = container.querySelector('.dungeon-sidebar-list') as HTMLElement | null;
  const detailEl = container.querySelector('.dungeon-main-detail') as HTMLElement | null;
  sidebarEl?.addEventListener(
    'scroll',
    () => {
      dungeonViewState.sidebarScrollTop = sidebarEl.scrollTop;
      dungeonViewState.sidebarScrollLeft = sidebarEl.scrollLeft;
    },
    { passive: true }
  );
  detailEl?.addEventListener(
    'scroll',
    () => {
      dungeonViewState.detailScrollTop = detailEl.scrollTop;
    },
    { passive: true }
  );

  const rerenderLocked = (opts?: { resetDetailScroll?: boolean }) => {
    captureDungeonScrollState(container);
    if (opts?.resetDetailScroll) {
      dungeonViewState.detailScrollTop = 0;
      dungeonViewState.forceResetDetailScroll = true;
      // รีเซ็ต scrollTop ของกล่องรายละเอียดก่อนเรียก onRerender เพื่อให้ scroll_lock ใน main.ts จับค่า 0 ด้วย
      if (detailEl) {
        detailEl.scrollTop = 0;
        detailEl.querySelectorAll<HTMLElement>('*').forEach((child) => {
          if (child.scrollTop > 0) child.scrollTop = 0;
        });
      }
    }
    onRerender();
  };

  // ไฮไลต์เป้าหมายของขั้นตอนนำทางปัจจุบัน (Spotlight)
  if (dungeonViewState.tutorialStepIndex !== null) {
    const stepDef = DUNGEON_TUTORIAL_STEPS[dungeonViewState.tutorialStepIndex];
    if (stepDef) {
      const target = container.querySelector(stepDef.targetSelector) as HTMLElement | null;
      if (target) {
        target.classList.add('dungeon-spotlight-target');
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
    }
  }

  // ปุ่มควบคุมระบบนำทางช่วยสอนลงดันเจี้ยน
  container.querySelector('#btn-dungeon-open-guide')?.addEventListener('click', () => {
    dungeonViewState.tutorialStepIndex = 0;
    rerenderLocked();
  });

  container.querySelector('#btn-dungeon-guide-prev')?.addEventListener('click', () => {
    if (dungeonViewState.tutorialStepIndex !== null && dungeonViewState.tutorialStepIndex > 0) {
      dungeonViewState.tutorialStepIndex -= 1;
      rerenderLocked();
    }
  });

  const finishGuide = () => {
    dungeonViewState.tutorialStepIndex = null;
    const res = saveManager.completeDungeonGuide();
    if (res.grantedWelcomeReward) {
      showToast('🎁 ผ่านคู่มือนำทางดันเจี้ยน! รับ +200 Gold และ 🔮 เศษเลือกตัวได้ Rank B ×5', 'gold');
    }
    rerenderLocked();
  };

  container.querySelector('#btn-dungeon-guide-next')?.addEventListener('click', () => {
    if (dungeonViewState.tutorialStepIndex === null) return;
    if (dungeonViewState.tutorialStepIndex < DUNGEON_TUTORIAL_STEPS.length - 1) {
      dungeonViewState.tutorialStepIndex += 1;
      rerenderLocked();
    } else {
      finishGuide();
    }
  });

  container.querySelector('#btn-dungeon-guide-skip')?.addEventListener('click', () => {
    finishGuide();
  });

  const goCampaignBtn = container.querySelector('#btn-dungeon-go-campaign');
  if (goCampaignBtn) {
    goCampaignBtn.addEventListener('click', () => onGoCampaign());
  }

  container.querySelectorAll<HTMLButtonElement>('.dungeon-card[data-dungeon-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.dungeonId as DungeonId;
      if (id) {
        dungeonViewState.selectedDungeonId = id;
        rerenderLocked({ resetDetailScroll: true });
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-element]').forEach(btn => {
    btn.addEventListener('click', () => {
      const el = btn.dataset.selectElement;
      if (el) {
        dungeonViewState.selectedElement = el;
        rerenderLocked();
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-select-scroll-branch]').forEach(btn => {
    btn.addEventListener('click', () => {
      const branch = btn.dataset.selectScrollBranch;
      if (branch) {
        dungeonViewState.selectedScrollBranch = branch;
        rerenderLocked();
      }
    });
  });

  container.querySelector('#btn-open-elem-schedule')?.addEventListener('click', () => {
    dungeonViewState.activeScheduleModal = 'elemental';
    rerenderLocked();
  });

  container.querySelector('#btn-open-boss-schedule')?.addEventListener('click', () => {
    dungeonViewState.activeScheduleModal = 'spirit_boss';
    rerenderLocked();
  });

  container.querySelector('#btn-open-omni-converter')?.addEventListener('click', () => {
    openOmniShardConverterModal(() => rerenderLocked());
  });

  const closeSchedBtn = container.querySelector('#btn-close-schedule-modal');
  const schedBackdrop = container.querySelector('#dungeon-schedule-backdrop');
  if (closeSchedBtn) {
    closeSchedBtn.addEventListener('click', () => {
      dungeonViewState.activeScheduleModal = null;
      rerenderLocked();
    });
  }
  if (schedBackdrop) {
    schedBackdrop.addEventListener('click', e => {
      if (e.target === schedBackdrop) {
        dungeonViewState.activeScheduleModal = null;
        rerenderLocked();
      }
    });
  }

  container.querySelectorAll<HTMLButtonElement>('[data-toggle-modifier]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modId = btn.dataset.toggleModifier as DungeonChallengeModifierId;
      if (!modId) return;
      const idx = dungeonViewState.selectedModifiers.indexOf(modId);
      if (idx >= 0) {
        dungeonViewState.selectedModifiers.splice(idx, 1);
      } else {
        dungeonViewState.selectedModifiers.push(modId);
      }
      rerenderLocked();
    });
  });

  container.querySelector('#btn-enter-bonus-rift')?.addEventListener('click', () => {
    const rift = dungeonManager.getBonusRiftState();
    if (!rift) {
      showToast('⚠️ รอยแยกทองคำปิดตัวลงแล้ว', 'info');
      onRerender();
      return;
    }
    const d = dungeonManager.getDungeon(rift.dungeonId);
    const highestUnlocked =
      [...d.floors].reverse().find(f => dungeonManager.isFloorUnlocked(f)) || d.floors[0];
    openDungeonPrepBriefingModal(
      container,
      {
        dungeonId: rift.dungeonId,
        floorId: highestUnlocked.id,
        isBonusRift: true,
      },
      onStartDungeonBattle,
      onNavigateToHeroes || onGoCampaign,
      onNavigateToElements
    );
  });

  container.querySelectorAll<HTMLButtonElement>('.btn-sweep-dungeon-floor').forEach(btn => {
    btn.addEventListener('click', () => {
      const dungeonId = btn.dataset.dungeonId as DungeonId;
      const floorId = btn.dataset.floorId || '';
      if (!dungeonId || !floorId) return;
      const check = dungeonManager.canSweepFloor(dungeonId, floorId);
      if (!check.canSweep) {
        showToast(`⚠️ ${check.reason || 'ไม่สามารถกวาดล้างได้'}`, 'error');
        return;
      }
      const payload: DungeonStartPayload = {
        dungeonId,
        floorId,
        selectedElement: dungeonId === 'elemental_sanctum' ? getEffectiveSelectedElement() : undefined,
        selectedScrollBranch: dungeonId === 'scroll_hall' ? dungeonViewState.selectedScrollBranch : undefined,
      };
      if (onSweepDungeonFloor) {
        onSweepDungeonFloor(payload);
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('.btn-enter-dungeon-floor').forEach(btn => {
    btn.addEventListener('click', () => {
      const dungeonId = btn.dataset.dungeonId as DungeonId;
      const floorId = btn.dataset.floorId || '';
      if (!dungeonId || !floorId) return;
      const check = dungeonManager.canEnterDungeon(dungeonId, floorId);
      if (!check.canEnter) {
        showToast(`⚠️ ${check.reason || 'ไม่สามารถเข้าดันเจี้ยนได้'}`, 'error');
        return;
      }
      openDungeonPrepBriefingModal(
        container,
        {
          dungeonId,
          floorId,
          selectedElement: dungeonId === 'elemental_sanctum' ? getEffectiveSelectedElement() : undefined,
          selectedScrollBranch: dungeonId === 'scroll_hall' ? dungeonViewState.selectedScrollBranch : undefined,
          challengeModifiers: [...dungeonViewState.selectedModifiers],
          eggHuntMode:
            dungeonId === 'egg_nest'
              ? dungeonManager.getEggNestSchedule().todaySchedule?.mode || 'thief_heist'
              : undefined,
        },
        onStartDungeonBattle,
        onNavigateToHeroes || onGoCampaign,
        onNavigateToElements
      );
    });
  });
}

/**
 * หน้าต่างแปลงเศษวิญญาณบริสุทธิ์ (Omni-Shards B/A/S/SS) เป็นเศษของสัตว์เลี้ยงที่เจาะจง
 * เรียกใช้ได้จากทั้งหน้าดันเจี้ยน และหน้าคลังเก็บของ (Inventory -> Shards)
 */
export function openOmniShardConverterModal(onConverted: () => void, initialRarity?: Rarity): void {
  const existing = document.getElementById('omni-converter-backdrop');
  if (existing) existing.remove();

  const allRarities: Rarity[] = ['SS', 'S', 'A', 'B'];
  const firstWithStock = allRarities.find(r => saveManager.getOmniShards(r) > 0) || 'A';
  let activeRarity: Rarity = initialRarity || firstWithStock;
  const isLockedToInitialRarity = Boolean(initialRarity);
  let searchQuery = '';
  let onlyOwned = true;
  let selectedHeroId: string | null = null;

  const backdrop = document.createElement('div');
  backdrop.className = 'dungeon-modal-backdrop';
  backdrop.id = 'omni-converter-backdrop';
  document.body.appendChild(backdrop);

  const renderModal = (preserveScroll = false) => {
    const prevGridScrollTop = preserveScroll
      ? backdrop.querySelector<HTMLElement>('.omni-hero-grid')?.scrollTop ?? 0
      : 0;
    const save = saveManager.getData();
    const visibleRarities: Rarity[] = isLockedToInitialRarity
      ? [activeRarity]
      : (() => {
          const ownedRarities = allRarities.filter(r => saveManager.getOmniShards(r) > 0);
          return ownedRarities.length > 0 ? ownedRarities : [activeRarity];
        })();
    if (!visibleRarities.includes(activeRarity)) {
      activeRarity = visibleRarities[0];
    }
    const available = saveManager.getOmniShards(activeRarity);

    const allInRank = ALL_HEROES.filter(h => h.rarity === activeRarity);
    const ownedInRankCount = allInRank.filter(h => Boolean(save.ownedHeroes[h.id])).length;
    let heroList = onlyOwned
      ? allInRank.filter(h => Boolean(save.ownedHeroes[h.id]))
      : allInRank;
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      heroList = heroList.filter(
        h => h.name.toLowerCase().includes(q) || h.id.toLowerCase().includes(q)
      );
    }

    if (!selectedHeroId || !heroList.some(h => h.id === selectedHeroId)) {
      selectedHeroId = heroList[0]?.id || null;
    }

    const tabsHtml = visibleRarities
      .map(r => {
        const cnt = saveManager.getOmniShards(r);
        return `
          <button type="button" class="omni-rarity-tab rarity-${r.toLowerCase()} ${r === activeRarity ? 'active' : ''}" data-omni-rarity="${r}">
            <span>Rank ${r}</span>
            <strong>${cnt}</strong>
          </button>
        `;
      })
      .join('');

    const gridHtml = heroList
      .slice(0, 60)
      .map(h => {
        const ownedData = save.ownedHeroes[h.id];
        const curShards = save.inventory.shards[h.id] || 0;
        const avatar = getFighterAvatarEmoji(h.id, h.element);
        return `
          <button type="button" class="omni-hero-item ${h.id === selectedHeroId ? 'is-selected' : ''} ${ownedData ? 'is-owned' : ''}" data-omni-hero="${h.id}" title="${h.name} (เศษ ${curShards} ชิ้น)">
            ${ownedData ? `<span class="omni-owned-star">★${ownedData.stars}</span>` : ''}
            <span class="omni-hero-av">${avatar}</span>
            <span class="omni-hero-name">${h.name}</span>
            <span class="omni-hero-shards">🔮 ${curShards}</span>
          </button>
        `;
      })
      .join('');

    const emptyHtml =
      onlyOwned && ownedInRankCount === 0 && !searchQuery.trim()
        ? `
          <div class="omni-empty">
            <div>ยังไม่มีสัตว์เลี้ยง <strong>Rank ${activeRarity}</strong> ในคลัง</div>
            <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-omni-show-all">แสดงทั้งหมด (${allInRank.length} ตัว)</button>
          </div>
        `
        : '<div class="omni-empty">ไม่พบสัตว์เลี้ยงที่ตรงกับเงื่อนไข</div>';

    const buildDetailPaneHtml = () => {
      const selectedHero = selectedHeroId ? ENTITY_MAP.get(selectedHeroId) : null;
      const selectedOwned = selectedHeroId ? save.ownedHeroes[selectedHeroId] : null;
      const selectedHeroShards = selectedHeroId ? save.inventory.shards[selectedHeroId] || 0 : 0;
      const elemMeta = selectedHero ? getElementStoneMeta(selectedHero.element) : null;
      const nextStar = selectedOwned && selectedOwned.stars < MAX_HERO_STARS ? selectedOwned.stars + 1 : null;
      const nextStarCost = nextStar ? STAR_UPGRADE_COSTS[nextStar] || 0 : 0;
      const needMore = nextStar ? Math.max(0, nextStarCost - selectedHeroShards) : 0;

      return selectedHero
        ? `
          <div class="omni-detail-head">
            <span class="omni-detail-av">${getFighterAvatarEmoji(selectedHero.id, selectedHero.element)}</span>
            <div class="omni-detail-titles">
              <div class="omni-detail-name">${selectedHero.name}</div>
              <div class="omni-detail-badges">
                <span class="omni-mini-pill rarity-${activeRarity.toLowerCase()}">Rank ${activeRarity}</span>
                ${elemMeta ? `<span class="omni-mini-pill">${elemMeta.icon} ${elemMeta.name}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="omni-detail-stats">
            <div class="omni-stat-line">
              <span>สถานะ</span>
              <strong>${selectedOwned ? `✅ มีแล้ว (Lv.${selectedOwned.level} ★${selectedOwned.stars})` : '🔒 ยังไม่มีในคลัง'}</strong>
            </div>
            <div class="omni-stat-line">
              <span>เศษที่มีอยู่</span>
              <strong>🔮 ${selectedHeroShards.toLocaleString()} ชิ้น</strong>
            </div>
            ${
              nextStar
                ? `<div class="omni-stat-line"><span>อัป ★${nextStar}</span><strong>${needMore === 0 ? '✨ พร้อมอัปดาว!' : `ขาดอีก ${needMore} ชิ้น`}</strong></div>`
                : selectedOwned
                ? `<div class="omni-stat-line"><span>ระดับดาว</span><strong>⭐ สูงสุด (★${MAX_HERO_STARS})</strong></div>`
                : ''
            }
            <div class="omni-stat-line is-highlight">
              <span>เศษบริสุทธิ์ ${activeRarity}</span>
              <strong>✨ ${available.toLocaleString()} ชิ้น</strong>
            </div>
          </div>
          <div class="omni-convert-btns">
            <button type="button" class="btn btn-xs btn-gold" data-convert-amt="1" ${available < 1 ? 'disabled' : ''}>+1</button>
            <button type="button" class="btn btn-xs btn-gold" data-convert-amt="5" ${available < 5 ? 'disabled' : ''}>+5</button>
            <button type="button" class="btn btn-xs btn-gold" data-convert-amt="all" ${available < 1 ? 'disabled' : ''}>ทั้งหมด (${available})</button>
          </div>
        `
        : `
          <div class="omni-detail-empty">
            <span>🔮</span>
            <p>เลือกสัตว์เลี้ยงทางด้านซ้ายเพื่อแปลงเศษวิญญาณ</p>
            <div class="omni-detail-stock">เศษบริสุทธิ์ Rank ${activeRarity}: <strong>${available.toLocaleString()}</strong></div>
          </div>
        `;
    };

    backdrop.innerHTML = `
      <div class="dungeon-modal-card omni-converter-card is-compact-omni">
        <div class="dungeon-modal-header omni-compact-header">
          <div class="omni-header-left">
            <h4>🔮 แปลงเศษวิญญาณบริสุทธิ์ (1:1)</h4>
            <div class="omni-rarity-tabs">${tabsHtml}</div>
          </div>
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-close-omni-modal" title="ปิดหน้าต่าง">✕</button>
        </div>

        <div class="omni-filter-bar">
          <input type="text" id="omni-hero-search" class="omni-search-input" placeholder="🔍 ค้นหาชื่อสัตว์เลี้ยง Rank ${activeRarity}..." value="${searchQuery.replace(/"/g, '&quot;')}" />
          <label class="omni-owned-toggle">
            <input type="checkbox" id="omni-only-owned" ${onlyOwned ? 'checked' : ''} />
            <span>เฉพาะที่มีแล้ว (${ownedInRankCount}/${allInRank.length})</span>
          </label>
        </div>

        <div class="omni-split-body">
          <div class="omni-hero-grid">
            ${gridHtml || emptyHtml}
          </div>
          <div class="omni-detail-pane">
            ${buildDetailPaneHtml()}
          </div>
        </div>
      </div>
    `;

    if (preserveScroll && prevGridScrollTop > 0) {
      const restoredGrid = backdrop.querySelector<HTMLElement>('.omni-hero-grid');
      if (restoredGrid) restoredGrid.scrollTop = prevGridScrollTop;
    }

    const bindConvertButtons = () => {
      backdrop.querySelectorAll<HTMLButtonElement>('[data-convert-amt]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (!selectedHeroId) return;
          const raw = btn.dataset.convertAmt;
          const amt = raw === 'all' ? saveManager.getOmniShards(activeRarity) : Number(raw || 0);
          const res = saveManager.convertOmniShardsToHero(selectedHeroId, amt);
          if (res.success) {
            showToast(`✨ ${res.message}`, 'gold');
            onConverted();
            renderModal(true);
          } else {
            showToast(`⚠️ ${res.message}`, 'error');
          }
        });
      });
    };

    backdrop.querySelector('#btn-close-omni-modal')?.addEventListener('click', () => backdrop.remove());
    backdrop.querySelector('#btn-omni-show-all')?.addEventListener('click', () => {
      onlyOwned = false;
      renderModal();
    });
    backdrop.querySelectorAll<HTMLButtonElement>('[data-omni-rarity]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeRarity = btn.dataset.omniRarity as Rarity;
        selectedHeroId = null;
        renderModal();
      });
    });

    const searchInput = backdrop.querySelector<HTMLInputElement>('#omni-hero-search');
    searchInput?.addEventListener('input', () => {
      searchQuery = searchInput.value;
      renderModal();
      const refreshed = backdrop.querySelector<HTMLInputElement>('#omni-hero-search');
      if (refreshed) {
        refreshed.focus();
        refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length);
      }
    });

    const ownedCheck = backdrop.querySelector<HTMLInputElement>('#omni-only-owned');
    ownedCheck?.addEventListener('change', () => {
      onlyOwned = ownedCheck.checked;
      renderModal();
    });

    backdrop.querySelectorAll<HTMLButtonElement>('[data-omni-hero]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextId = btn.dataset.omniHero || null;
        if (!nextId || nextId === selectedHeroId) return;
        selectedHeroId = nextId;
        backdrop.querySelectorAll<HTMLButtonElement>('[data-omni-hero]').forEach(item => {
          item.classList.toggle('is-selected', item.dataset.omniHero === selectedHeroId);
        });
        const detailPane = backdrop.querySelector<HTMLElement>('.omni-detail-pane');
        if (detailPane) {
          detailPane.innerHTML = buildDetailPaneHtml();
          bindConvertButtons();
        }
      });
    });

    bindConvertButtons();
  };

  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) backdrop.remove();
  });

  renderModal();
}

/**
 * สร้าง HTML ของ Modal สรุปผลหลังจบศึกดันเจี้ยน (รองรับครบทั้ง 5 ดันเจี้ยน)
 */
export function renderDungeonResultModalHtml(result: DungeonBattleResult): string {
  const dungeon = dungeonManager.getDungeon(result.dungeonId);
  const r = result.rewardsGained;
  const rewardItems: string[] = [];

  const exp = result.expeditionSummary;

  if (result.isVictory || exp?.busted) {
    if (r.gold > 0) {
      rewardItems.push(`<div class="dres-reward-pill${result.dungeonId === 'gold_treasury' ? ' is-highlight' : ''}">🪙 เหรียญทอง <strong>+${r.gold.toLocaleString()}</strong></div>`);
    }
    const petExpVal = r.petExp || r.food || 0;
    if (petExpVal > 0) {
      rewardItems.push(`<div class="dres-reward-pill is-highlight">✨ Pet EXP <strong>+${petExpVal.toLocaleString()}</strong></div>`);
    }
    if (r.elementStones) {
      for (const [el, qty] of Object.entries(r.elementStones)) {
        const meta = getElementStoneMeta(el);
        rewardItems.push(`<div class="dres-reward-pill is-highlight">${meta.icon} ${meta.label} <strong>+${qty}</strong></div>`);
      }
    }
    if (r.enhanceStones > 0) {
      rewardItems.push(`<div class="dres-reward-pill is-highlight">🔨 หินตีบวก <strong>+${r.enhanceStones}</strong></div>`);
    }
    if (r.arcaneDust > 0) {
      rewardItems.push(`<div class="dres-reward-pill is-accent">✨ ผงมนตรา <strong>+${r.arcaneDust}</strong></div>`);
    }
    if (r.blueprints) {
      for (const [bpId, qty] of Object.entries(r.blueprints)) {
        const def = ACCESSORY_BLUEPRINTS[bpId];
        rewardItems.push(`<div class="dres-reward-pill is-highlight">📜 ${def?.name || bpId} <strong>+${qty}</strong></div>`);
      }
    }
    if (r.accessoryShards) {
      for (const [shId, qty] of Object.entries(r.accessoryShards)) {
        const def = ACCESSORY_SHARDS[shId];
        rewardItems.push(`<div class="dres-reward-pill is-accent">${def?.icon || '🪨'} ${def?.name || shId} <strong>+${qty}</strong></div>`);
      }
    }
    if (r.skillBooks) {
      for (const [skId, qty] of Object.entries(r.skillBooks)) {
        const skName = SKILL_NAME_MAP.get(skId) || skId;
        rewardItems.push(`<div class="dres-reward-pill is-highlight">📘 คัมภีร์: ${skName} <strong>+${qty}</strong></div>`);
      }
    }
    if (r.shards) {
      for (const [heroId, qty] of Object.entries(r.shards)) {
        const meta = ENTITY_MAP.get(heroId);
        rewardItems.push(`<div class="dres-reward-pill is-highlight">🐾 เศษ ${meta?.name || heroId} <strong>+${qty}</strong></div>`);
      }
    }
    if (r.omniShards) {
      for (const [rar, qty] of Object.entries(r.omniShards)) {
        if (qty && qty > 0) {
          rewardItems.push(`<div class="dres-reward-pill is-accent">🔮 เศษวิญญาณเลือกได้ [${rar}] <strong>+${qty}</strong></div>`);
        }
      }
    }
    if (r.eggs?.normal) {
      rewardItems.push(`<div class="dres-reward-pill is-highlight">🥚 ไข่ธรรมดา <strong>+${r.eggs.normal}</strong></div>`);
    }
    if (r.eggs?.gold) {
      rewardItems.push(`<div class="dres-reward-pill is-highlight">🟡 ไข่ทองคำ <strong>+${r.eggs.gold}</strong></div>`);
    }
    if (r.eggs?.mythic) {
      rewardItems.push(`<div class="dres-reward-pill is-accent">🟣 ไข่มายาในตำนาน! <strong>+${r.eggs.mythic}</strong></div>`);
    }
    if (r.warmth && r.warmth > 0) {
      rewardItems.push(`<div class="dres-reward-pill is-accent">🔥 พลังอบอุ่น <strong>+${r.warmth}</strong></div>`);
    }
  }

  const canRetry = !result.isBonusRift && !result.isSweep && result.remainingRunsAfter > 0;
  const heist = result.eggHeistSummary;
  const protect = result.protectEggSummary;
  const titleText = result.isBonusRift
    ? '🌟 พิชิตหีบสมบัติรอยแยกทองคำ!'
    : heist
    ? heist.lootTier === 3
      ? '🏆 โค่นจอมโจรขโมยไข่สำเร็จ! (แจ็คพอตขั้น 3)'
      : heist.lootTier >= 1
      ? `🪺 ชิงไข่สำเร็จ! (ขั้นที่ ${heist.lootTier} • ดาเมจ ${heist.damagePct}%)`
      : `💨 จอมโจรหนีไปพร้อมไข่! (ดาเมจ ${heist.damagePct}% < 35%)`
    : protect
    ? protect.lootTier === 3
      ? '🛡️ ปกป้องรังไข่สมบูรณ์ไร้รอยร้าว! (ขั้น 3)'
      : protect.lootTier >= 1
      ? `🪺 พิทักษ์รังไข่สำเร็จ! (ขั้นที่ ${protect.lootTier} • สมบูรณ์ ${protect.integrityPct}%)`
      : '💔 รังไข่ศักดิ์สิทธิ์แตกสลาย! (0%)'
    : exp
    ? exp.busted
      ? '💥 พ่ายแพ้ระหว่างเสี่ยงลุย! (รับไข่ปลอบใจ 1 ฟอง)'
      : exp.extracted
      ? `🏠 เก็บไข่กลับบ้านปลอดภัย! (ผ่าน ${exp.waveCleared}/${exp.maxWaves} ห้อง)`
      : exp.waveCleared >= exp.maxWaves
      ? '🏆 พิชิตบอสแม่รังครบ 3 ห้อง! (แจ็คพอตขั้น 3)'
      : '💀 พ่ายแพ้ในห้องที่ 1 (ไม่หักโควต้า!)'
    : result.isSweep
    ? '⚡ กวาดล้างด่วนสำเร็จ!'
    : result.isVictory
    ? '🏆 พิชิตมิติรอยแยกสำเร็จ!'
    : '💀 พ่ายแพ้ในมิติรอยแยก';

  const bonusTagsHtml = [
    heist
      ? `<div class="dres-bonus-tag is-golden">🏃 ไล่ล่าจอมโจร (${EGG_THIEF_MAX_TURNS} เทิร์น): ทำดาเมจรวม <strong>${heist.damagePct}%</strong> ${heist.escaped ? '• โจรเปิดประตูมิติหนีแล้ว!' : '• สกัดโจรได้สำเร็จ!'}</div>`
      : '',
    protect
      ? `<div class="dres-bonus-tag is-golden">🛡️ พิทักษ์รังไข่ (${protect.survivedTurns}/${protect.maxTurns} เทิร์น): ความสมบูรณ์คงเหลือ <strong>${protect.integrityPct}%</strong></div>`
      : '',
    exp
      ? `<div class="dres-bonus-tag is-golden">🎲 บุกรังลับ 3 ห้อง: ผ่าน <strong>${exp.waveCleared}/${exp.maxWaves} ห้อง</strong> ${exp.busted ? '• ไข่ร้าวระหว่างเสี่ยงลุย (ได้รางวัลปลอบใจ)' : exp.extracted ? '• ถอนตัวพร้อมไข่ปลอดภัย!' : '• พิชิตบอสแม่รังสำเร็จ!'}</div>`
      : '',
    result.challengeBonusPct && result.challengeBonusPct > 0
      ? `<div class="dres-bonus-tag">🔥 โบนัสศิลาคำสาป +${result.challengeBonusPct}% ของดรอป!</div>`
      : '',
    result.bonusRiftTriggered
      ? `<div class="dres-bonus-tag is-golden">✨ โชคดีสุดๆ! รอยแยกทองคำเปิดออกแล้วที่หน้าหอจดหมายเหตุ (ชิงสมบัติฟรี 1 รอบ!)</div>`
      : '',
  ]
    .filter(Boolean)
    .join('');

  return `
    <div class="dungeon-modal-backdrop" id="dungeon-result-backdrop">
      <div class="dungeon-result-card ${result.isVictory ? 'is-victory' : 'is-defeat'}">
        <div class="dres-badge">${dungeon.icon} ${dungeon.name} • ${result.isBonusRift ? 'รอยแยกทองคำ' : result.floor.tierLabel}</div>
        <h2>${titleText}</h2>
        <div class="dres-stars">${renderStarsHtml(result.stars)}</div>
        <div class="dres-sub">
          ${
            result.isBonusRift
              ? `🌟 รอบโบนัสพิเศษ ไม่หักโควต้าประจำวัน! (คงเหลือ ${result.remainingRunsAfter}/${dungeon.dailyLimit} รอบ)`
              : exp?.busted
              ? `💥 ใช้โควต้า 1 รอบ (คงเหลือ ${result.remainingRunsAfter}/${dungeon.dailyLimit} รอบ) • กอบกู้ไข่ปลอบใจกลับมาได้!`
              : result.isVictory
              ? `จบศึกใน ${result.rounds} เทิร์น • โควต้าคงเหลือวันนี้: <strong>${result.remainingRunsAfter}/${dungeon.dailyLimit} รอบ</strong>`
              : `🛡️ <strong>ไม่หักโควต้าประจำวัน!</strong> (คงเหลือ ${result.remainingRunsAfter}/${dungeon.dailyLimit} รอบ) ปรับทีมแล้วลองใหม่ได้เลย`
          }
        </div>
        ${bonusTagsHtml}

        ${
          result.isVictory || exp?.busted
            ? `<div class="dres-rewards-box">
                 <div class="dres-rewards-title">${exp?.busted ? '🎁 รางวัลปลอบใจที่กอบกู้ได้' : '🎁 รางวัลที่ได้รับเข้าคลัง'}</div>
                 <div class="dres-rewards-grid">${rewardItems.join('')}</div>
               </div>`
            : ''
        }

        <div class="dres-actions">
          ${
            canRetry
              ? `<button type="button" class="btn btn-gold" id="btn-dungeon-result-retry">⚔️ ${result.isVictory ? 'ลงชั้นนี้อีกครั้ง' : 'ท้าทายใหม่ (ฟรี)'}</button>`
              : ''
          }
          <button type="button" class="btn btn-outline-secondary" id="btn-dungeon-result-back">🌀 กลับหอจดหมายเหตุ</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * หน้าต่างตัดสินใจ Push-Your-Luck หลังชนะห้องที่ 1 หรือ 2 ในโหมดบุกรังลับ 3 ห้อง (วันอาทิตย์)
 */
export function renderExpeditionChoiceModalHtml(params: {
  floor: DungeonFloorDefinition;
  waveCleared: 1 | 2;
  vitals: ExpeditionCarryOverVitals;
}): string {
  const { floor, waveCleared, vitals } = params;
  const nextWave = (waveCleared + 1) as 2 | 3;
  const tiers = floor.rewards.eggNestTiers;
  const curReward = waveCleared === 1 ? tiers?.tier1 : tiers?.tier2;
  const nextReward = nextWave === 2 ? tiers?.tier2 : tiers?.tier3;

  const fmtBracket = (b?: { normalEggs?: number; goldEggs?: number; mythicEggChance?: number; warmth: number }) => {
    if (!b) return '-';
    const p: string[] = [];
    if (b.normalEggs) p.push(`🥚 ไข่ธรรมดา ×${b.normalEggs}`);
    if (b.goldEggs) p.push(`🟡 ไข่ทองคำ ×${b.goldEggs}`);
    if (b.mythicEggChance) p.push(`🟣 ลุ้นไข่มายา ${Math.round(b.mythicEggChance * 100)}%`);
    p.push(`🔥 อบอุ่น +${b.warmth}`);
    return p.join(' • ');
  };

  const vitalsHtml = Object.entries(vitals)
    .map(([heroId, v]) => {
      const meta = ENTITY_MAP.get(heroId);
      const hpPct = Math.round((v.hp / Math.max(1, v.maxHp)) * 100);
      return `<div class="exp-vital-pill">${getFighterAvatarEmoji(heroId, meta?.element)} <strong>${meta?.name || heroId}</strong>: ❤️ ${hpPct}% • ⚡ SP ${v.sp}</div>`;
    })
    .join('');

  return `
    <div class="dungeon-modal-backdrop" id="expedition-choice-backdrop">
      <div class="dungeon-result-card is-victory expedition-choice-card">
        <div class="dres-badge">🎲 บุกรังลับ 3 ห้อง • ผ่านห้องที่ ${waveCleared}/3 แล้ว!</div>
        <h2>จะเก็บไข่กลับบ้าน หรือ เสี่ยงลุยห้องที่ ${nextWave}?</h2>
        <div class="dres-sub">HP และ SP คงเหลือด้านล่างจะถูกส่งต่อเข้าห้องที่ ${nextWave} (หากแพ้กลางทาง ไข่จะร้าวเหลือรางวัลปลอบใจ 🥚×1)</div>

        <div class="exp-vitals-row">${vitalsHtml}</div>

        <div class="exp-compare-box">
          <div class="exp-compare-row">
            <span class="exp-lbl">🏠 เก็บกลับตอนนี้ (ปลอดภัย 100%):</span>
            <strong>${fmtBracket(curReward)}</strong>
          </div>
          <div class="exp-compare-row is-next">
            <span class="exp-lbl">🔥 หากชนะห้องที่ ${nextWave} ${nextWave === 3 ? '(บอสแม่รัง!)' : ''}:</span>
            <strong>${fmtBracket(nextReward)}</strong>
          </div>
        </div>

        <div class="dres-actions">
          <button type="button" class="btn btn-outline-secondary" id="btn-expedition-extract">🏠 เก็บไข่กลับบ้านปลอดภัย</button>
          <button type="button" class="btn btn-gold" id="btn-expedition-push">🔥 เสี่ยงลุยห้องที่ ${nextWave}!</button>
        </div>
      </div>
    </div>
  `;
}
