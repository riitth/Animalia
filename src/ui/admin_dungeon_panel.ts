/**
 * Admin Dungeon Management Panel (🏰 จัดการดันเจี้ยน)
 * - ปรับความยากภาพรวม (HP/ATK/DEF/±Lv), ตัวคูณรางวัลอีเวนต์, สวิตช์อีเวนต์เปิดทุกวัน
 * - เปิด/ปิดดันเจี้ยนชั่วคราว และปรับโควต้ารอบรายวันของทั้ง 8 ดันเจี้ยน
 * - แก้ไขด่านเดิมและเพิ่มด่านใหม่ (รองรับโหมด 1v1 / 2v2 / 3v3) พร้อมปรับศัตรูและของรางวัลรายชั้น
 * - ซิงก์ขึ้น Supabase Cloud (`game_live_config` -> `dungeon_config`) มีผลทุกเบราว์เซอร์
 */

import heroesData from '../data/heroes.json';
import enemiesData from '../data/enemies.json';
import stagesData from '../data/stages.json';
import {
  DUNGEON_LIST,
  type DungeonId,
  type DungeonFloorDefinition,
  type DungeonFloorRewards,
} from '../data/dungeons';
import type { StageEnemyConfig } from '../engine/campaign_manager';
import {
  dungeonManager,
  getDungeonAdminConfig,
  saveDungeonAdminConfig,
  resetDungeonAdminConfig,
  getBaseDungeonDefinition,
  type DungeonAdminConfig,
} from '../engine/dungeon_manager';
import {
  pushAdminLiveConfig,
  renderLiveConfigCloudBannerHtml,
} from '../engine/live_config_service';
import { audioManager } from '../engine/audio_manager';
import { showToast } from './toast';

type AdminDungeonSubTab = 'global' | 'floors';

interface CombatantUnitLite {
  id: string;
  name: string;
  rarity: string;
  element: string;
  role?: string;
  defaultSkills?: string[];
  source: 'hero' | 'enemy';
}

interface StageLite {
  id: string;
  chapter: number;
  stageNumber: number;
  name: string;
}

const ALL_HEROES: CombatantUnitLite[] = ((heroesData.heroes as Array<Omit<CombatantUnitLite, 'source'>>) || []).map(h => ({
  ...h,
  source: 'hero' as const,
}));
const ALL_ENEMIES: CombatantUnitLite[] = ((enemiesData.enemies as Array<Omit<CombatantUnitLite, 'source'>>) || []).map(e => ({
  ...e,
  source: 'enemy' as const,
}));
const ALL_COMBATANT_UNITS: CombatantUnitLite[] = [...ALL_ENEMIES, ...ALL_HEROES];
const COMBATANT_UNIT_MAP = new Map<string, CombatantUnitLite>(ALL_COMBATANT_UNITS.map(u => [u.id, u]));
const ALL_STAGES: StageLite[] = (stagesData.stages as StageLite[]) || [];

function getDefaultSkillsForHero(heroId: string): string[] {
  const u = COMBATANT_UNIT_MAP.get(heroId);
  return u?.defaultSkills?.length ? [...u.defaultSkills] : ['martial_s', 'martial_m1'];
}

function formatUnitDisplayLabel(unitId: string): string {
  const u = COMBATANT_UNIT_MAP.get(unitId);
  if (!u) return `❓ ${unitId}`;
  const kindIco = u.source === 'enemy' ? '👾' : '🐾';
  return `${kindIco} [${u.rarity}] ${u.name} (${u.element}) • ${u.id}`;
}

let activeSubTab: AdminDungeonSubTab = 'global';
let selectedDungeonId: DungeonId = 'elemental_sanctum';
let selectedFloorId: string | null = null;

const ROMAN_TIERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function toRomanTier(tier: number): string {
  return ROMAN_TIERS[tier - 1] || String(tier);
}

function escapeAttr(val: string): string {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getStageOptionsHtml(selectedStageId: string): string {
  const opts = ALL_STAGES.map(
    s =>
      `<option value="${s.id}" ${s.id === selectedStageId ? 'selected' : ''}>ด่าน ${s.chapter}-${s.stageNumber}: ${s.name}</option>`
  ).join('');
  return `<option value="" ${!selectedStageId ? 'selected' : ''}>🔓 ปลดล็อกทันที (ไม่ต้องผ่านด่านเนื้อเรื่อง)</option>${opts}`;
}

async function saveAndSyncDungeonConfig(
  nextCfg: DungeonAdminConfig,
  successLocalMsg: string,
  successCloudMsg: string
): Promise<void> {
  const saved = saveDungeonAdminConfig(nextCfg);
  const sync = await pushAdminLiveConfig('dungeon_config', saved);
  if (sync.synced) {
    showToast(successCloudMsg, 'success');
  } else if (!sync.ok) {
    showToast(`⚠️ บันทึกในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
  } else {
    showToast(successLocalMsg, 'success');
  }
}

function renderGlobalSubTabHtml(cfg: DungeonAdminConfig): string {
  const g = cfg.global;

  const dungeonRowsHtml = DUNGEON_LIST.map(base => {
    const ov = cfg.dungeonOverrides[base.id] || {};
    const eff = dungeonManager.getDungeon(base.id);
    const customCount = cfg.customFloors.filter(f => f.dungeonId === base.id).length;
    const isDisabled = Boolean(ov.disabled);

    return `
      <tr class="${isDisabled ? 'is-row-disabled' : ''}" data-dng-row="${base.id}">
        <td>
          <div class="adm-dng-name-cell">
            <span class="adm-dng-ico">${base.icon}</span>
            <div>
              <strong>${base.name}</strong>
              <small>${eff.floors.length} ชั้น${customCount > 0 ? ` (+${customCount} ใหม่)` : ''}</small>
            </div>
          </div>
        </td>
        <td>
          <label class="adm-dng-switch">
            <input type="checkbox" data-dng-field="disabled" data-dng-id="${base.id}" ${isDisabled ? 'checked' : ''} />
            <span>${isDisabled ? '⛔ ปิดปรับปรุง' : '✅ เปิดปกติ'}</span>
          </label>
          <input
            type="text"
            class="adm-dng-reason-inp"
            data-dng-field="disabledReason"
            data-dng-id="${base.id}"
            placeholder="ข้อความเมื่อปิด (ไม่บังคับ)"
            value="${escapeAttr(ov.disabledReason || '')}"
            ${isDisabled ? '' : 'style="opacity:0.55;"'}
          />
        </td>
        <td>
          <input
            type="number"
            class="adm-diff-num"
            min="1"
            max="20"
            data-dng-field="dailyLimit"
            data-dng-id="${base.id}"
            value="${ov.dailyLimit ?? base.dailyLimit}"
          /> รอบ
        </td>
        <td>
          <input
            type="number"
            class="adm-diff-num"
            min="40"
            max="350"
            step="5"
            data-dng-field="enemyStatPct"
            data-dng-id="${base.id}"
            value="${ov.enemyStatPct ?? 100}"
          /> %
        </td>
        <td>
          <input
            type="number"
            class="adm-diff-num"
            min="50"
            max="500"
            step="10"
            data-dng-field="rewardMultPct"
            data-dng-id="${base.id}"
            value="${ov.rewardMultPct ?? 100}"
          /> %
        </td>
        <td>
          <button type="button" class="btn btn-xs btn-outline-secondary btn-dng-jump-floors" data-dng-id="${base.id}">
            🗺️ ด่าน &amp; รางวัล
          </button>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <div class="adm-diff-card">
      <div class="adm-diff-card-title">🎚️ ความยาก &amp; อีเวนต์ภาพรวมทุกดันเจี้ยน (Global Modifiers)</div>
      <div class="adm-diff-presets-row">
        <button type="button" class="btn btn-xs btn-outline-secondary btn-dng-preset" data-preset="easy">🌱 สบายๆ (85%)</button>
        <button type="button" class="btn btn-xs btn-outline-secondary btn-dng-preset" data-preset="standard">⚖️ มาตรฐาน (100%)</button>
        <button type="button" class="btn btn-xs btn-outline-secondary btn-dng-preset" data-preset="hard">🔥 ตึงมือ (120%)</button>
        <button type="button" class="btn btn-xs btn-outline-secondary btn-dng-preset" data-preset="hell">💀 โหดสุดขีด (145%)</button>
        <button type="button" class="btn btn-xs btn-outline-secondary btn-dng-preset" data-preset="event2x">🎉 อีเวนต์คูณดรอป ×2 + เปิดทุกวัน</button>
      </div>

      <div class="adm-dng-global-grid">
        <label class="adm-diff-field">
          <span>❤️ พลังชีวิตศัตรู (HP%)</span>
          <input type="number" id="inp-dng-g-hp" class="adm-diff-num" min="40" max="350" step="5" value="${g.enemyHpPct}" />
        </label>
        <label class="adm-diff-field">
          <span>⚔️ พลังโจมตีศัตรู (ATK%)</span>
          <input type="number" id="inp-dng-g-atk" class="adm-diff-num" min="40" max="350" step="5" value="${g.enemyAtkPct}" />
        </label>
        <label class="adm-diff-field">
          <span>🛡️ พลังป้องกันศัตรู (DEF%)</span>
          <input type="number" id="inp-dng-g-def" class="adm-diff-num" min="40" max="350" step="5" value="${g.enemyDefPct}" />
        </label>
        <label class="adm-diff-field">
          <span>📈 ปรับเลเวลศัตรู (±Lv)</span>
          <input type="number" id="inp-dng-g-lv" class="adm-diff-num" min="-20" max="40" step="1" value="${g.enemyLevelOffset}" />
        </label>
        <label class="adm-diff-field">
          <span>🎁 ตัวคูณรางวัลรวม (%)</span>
          <input type="number" id="inp-dng-g-drop" class="adm-diff-num" min="50" max="500" step="10" value="${g.rewardDropMultPct}" />
        </label>
        <label class="adm-dng-event-check">
          <input type="checkbox" id="chk-dng-g-open-all" ${g.openAllDaysEvent ? 'checked' : ''} />
          <span>🎉 <strong>เปิดทุกวันไม่ติดตาราง จ.–อา.</strong> (เปิดครบทุกธาตุ &amp; รังไข่ลับทุกวัน)</span>
        </label>
      </div>
    </div>

    <div class="adm-diff-card">
      <div class="adm-diff-card-title">🏰 จัดการโควต้า / เปิด-ปิดชั่วคราว / ความยากรายดันเจี้ยน (ทั้ง 8 แห่ง)</div>
      <div class="adm-shop-table-wrap">
        <table class="adm-shop-table adm-dng-table">
          <thead>
            <tr>
              <th>ดันเจี้ยน</th>
              <th>สถานะเปิด/ปิดปรับปรุง</th>
              <th>รอบ/วัน</th>
              <th>ความยาก %</th>
              <th>รางวัล %</th>
              <th>จัดการชั้น</th>
            </tr>
          </thead>
          <tbody>
            ${dungeonRowsHtml}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderFloorRewardFieldsHtml(dungeonId: DungeonId, rewards: DungeonFloorRewards): string {
  const blocks: string[] = [];

  // Gold (always present)
  blocks.push(`
    <div class="adm-dng-rw-row">
      <span class="adm-dng-rw-lbl">🪙 ทอง (Gold)</span>
      <input type="number" class="adm-diff-num" id="rw-gold-min" min="0" value="${rewards.gold?.min ?? 0}" />
      <span>–</span>
      <input type="number" class="adm-diff-num" id="rw-gold-max" min="0" value="${rewards.gold?.max ?? 0}" />
    </div>
  `);

  if (dungeonId === 'food_hunting_ground' || rewards.food) {
    blocks.push(`
      <div class="adm-dng-rw-row">
        <span class="adm-dng-rw-lbl">🍖 เสบียง (Food)</span>
        <input type="number" class="adm-diff-num" id="rw-food-min" min="0" value="${rewards.food?.min ?? 0}" />
        <span>–</span>
        <input type="number" class="adm-diff-num" id="rw-food-max" min="0" value="${rewards.food?.max ?? 0}" />
      </div>
    `);
  }

  if (dungeonId === 'elemental_sanctum' || rewards.elementStonesCount) {
    blocks.push(`
      <div class="adm-dng-rw-row">
        <span class="adm-dng-rw-lbl">💎 หินธาตุ</span>
        <input type="number" class="adm-diff-num" id="rw-elstone-min" min="0" value="${rewards.elementStonesCount?.min ?? 0}" />
        <span>–</span>
        <input type="number" class="adm-diff-num" id="rw-elstone-max" min="0" value="${rewards.elementStonesCount?.max ?? 0}" />
      </div>
    `);
  }

  if (dungeonId === 'enhance_forge' || rewards.enhanceStones || rewards.arcaneDust) {
    blocks.push(`
      <div class="adm-dng-rw-row">
        <span class="adm-dng-rw-lbl">🔨 หินตีบวก</span>
        <input type="number" class="adm-diff-num" id="rw-enh-min" min="0" value="${rewards.enhanceStones?.min ?? 0}" />
        <span>–</span>
        <input type="number" class="adm-diff-num" id="rw-enh-max" min="0" value="${rewards.enhanceStones?.max ?? 0}" />
      </div>
      <div class="adm-dng-rw-row">
        <span class="adm-dng-rw-lbl">✨ ผงมนตรา</span>
        <input type="number" class="adm-diff-num" id="rw-dust-min" min="0" value="${rewards.arcaneDust?.min ?? 0}" />
        <span>–</span>
        <input type="number" class="adm-diff-num" id="rw-dust-max" min="0" value="${rewards.arcaneDust?.max ?? 0}" />
      </div>
    `);
  }

  if (dungeonId === 'blueprint_vault' || rewards.blueprintPool) {
    const bp = rewards.blueprintPool;
    blocks.push(`
      <div class="adm-dng-rw-row">
        <span class="adm-dng-rw-lbl">📜 ใบคราฟ (โอกาส % / จำนวน)</span>
        <input type="number" class="adm-diff-num" id="rw-bp-chance" min="0" max="100" step="5" value="${Math.round((bp?.chance ?? 0) * 100)}" />%
        <input type="number" class="adm-diff-num" id="rw-bp-count" min="1" max="10" value="${bp?.count ?? 1}" /> ใบ
      </div>
    `);
    const shardList = rewards.accessoryShardPool || [];
    shardList.forEach((sh, idx) => {
      blocks.push(`
        <div class="adm-dng-rw-row">
          <span class="adm-dng-rw-lbl">🧩 ${sh.shardId}</span>
          <input type="number" class="adm-diff-num" data-acc-shard-min="${idx}" min="0" value="${sh.range.min}" />
          <span>–</span>
          <input type="number" class="adm-diff-num" data-acc-shard-max="${idx}" min="0" value="${sh.range.max}" />
        </div>
      `);
    });
  }

  if (dungeonId === 'scroll_hall' || rewards.skillBookTierPool) {
    const sb = rewards.skillBookTierPool;
    const hasM = sb?.tiers.includes('M') ?? true;
    const hasL = sb?.tiers.includes('L') ?? false;
    blocks.push(`
      <div class="adm-dng-rw-row">
        <span class="adm-dng-rw-lbl">📖 คัมภีร์สกิล (จำนวน)</span>
        <input type="number" class="adm-diff-num" id="rw-book-min" min="0" value="${sb?.count.min ?? 1}" />
        <span>–</span>
        <input type="number" class="adm-diff-num" id="rw-book-max" min="0" value="${sb?.count.max ?? 1}" />
        <label style="font-size:0.74rem; margin-left:6px;"><input type="checkbox" id="rw-book-m" ${hasM ? 'checked' : ''} /> ระดับ M</label>
        <label style="font-size:0.74rem;"><input type="checkbox" id="rw-book-l" ${hasL ? 'checked' : ''} /> ระดับ L</label>
      </div>
    `);
  }

  if (dungeonId === 'spirit_shrine' || rewards.randomHeroShards) {
    const rs = rewards.randomHeroShards;
    blocks.push(`
      <div class="adm-dng-rw-row">
        <span class="adm-dng-rw-lbl">🐾 เศษสัตว์สุ่ม</span>
        <input type="number" class="adm-diff-num" id="rw-hshard-min" min="0" value="${rs?.count.min ?? 0}" />
        <span>–</span>
        <input type="number" class="adm-diff-num" id="rw-hshard-max" min="0" value="${rs?.count.max ?? 0}" />
      </div>
    `);
    (rewards.omniShards || []).forEach((om, idx) => {
      blocks.push(`
        <div class="adm-dng-rw-row">
          <span class="adm-dng-rw-lbl">🔮 เศษเลือกได้ (${om.rarity})</span>
          <input type="number" class="adm-diff-num" data-omni-min="${idx}" min="0" value="${om.range.min}" />
          <span>–</span>
          <input type="number" class="adm-diff-num" data-omni-max="${idx}" min="0" value="${om.range.max}" />
          <input type="number" class="adm-diff-num" data-omni-chance="${idx}" min="0" max="100" step="5" value="${Math.round((om.chance ?? 1) * 100)}" />%
        </div>
      `);
    });
  }

  if (dungeonId === 'egg_nest' && rewards.eggNestTiers) {
    const tiers = [
      { key: 'tier1' as const, label: '🥚 ขั้น 1 (35%–69%)' },
      { key: 'tier2' as const, label: '🟡 ขั้น 2 (70%–99%)' },
      { key: 'tier3' as const, label: '👑 ขั้น 3 (100% แจ็คพอต)' },
    ];
    for (const t of tiers) {
      const b = rewards.eggNestTiers[t.key];
      blocks.push(`
        <div class="adm-dng-egg-tier-box">
          <div class="adm-dng-egg-tier-title">${t.label}</div>
          <div class="adm-dng-egg-tier-inputs">
            <label>ธรรมดา <input type="number" class="adm-diff-num" data-eggt="${t.key}" data-eggf="normalEggs" min="0" max="20" value="${b.normalEggs ?? 0}" /></label>
            <label>ทองคำ <input type="number" class="adm-diff-num" data-eggt="${t.key}" data-eggf="goldEggs" min="0" max="10" value="${b.goldEggs ?? 0}" /></label>
            <label>มายา% <input type="number" class="adm-diff-num" data-eggt="${t.key}" data-eggf="mythicEggChance" min="0" max="100" step="1" value="${Math.round((b.mythicEggChance ?? 0) * 100)}" /></label>
            <label>อบอุ่น <input type="number" class="adm-diff-num" data-eggt="${t.key}" data-eggf="warmth" min="0" max="999" value="${b.warmth ?? 0}" /></label>
          </div>
        </div>
      `);
    }
  }

  return blocks.join('');
}

function renderFloorsSubTabHtml(cfg: DungeonAdminConfig): string {
  const effDungeon = dungeonManager.getDungeon(selectedDungeonId);
  const baseDungeon = getBaseDungeonDefinition(selectedDungeonId);
  const baseFloorIds = new Set(baseDungeon.floors.map(f => f.id));

  if (!selectedFloorId || !effDungeon.floors.some(f => f.id === selectedFloorId)) {
    selectedFloorId = effDungeon.floors[0]?.id || null;
  }
  const activeFloor = effDungeon.floors.find(f => f.id === selectedFloorId) || effDungeon.floors[0];
  const isCustomFloor = activeFloor ? !baseFloorIds.has(activeFloor.id) : false;
  const hasOverride = activeFloor ? Boolean(cfg.floorOverrides[activeFloor.id]) : false;

  const dungeonPillsHtml = DUNGEON_LIST.map(d => {
    const fCount = dungeonManager.getDungeon(d.id).floors.length;
    return `
      <button
        type="button"
        class="btn btn-xs ${d.id === selectedDungeonId ? 'btn-primary' : 'btn-outline-secondary'} btn-dng-select-dungeon"
        data-dng-id="${d.id}"
      >
        ${d.icon} ${d.name} (${fCount})
      </button>
    `;
  }).join('');

  const floorListHtml = effDungeon.floors
    .map(fl => {
      const isCustom = !baseFloorIds.has(fl.id);
      const isMod = Boolean(cfg.floorOverrides[fl.id]);
      const isSel = activeFloor?.id === fl.id;
      const modeBadgeClass = fl.battleMode === '3v3' ? 'is-3v3' : fl.battleMode === '2v2' ? 'is-2v2' : 'is-1v1';
      return `
        <div class="adm-dng-floor-item${isSel ? ' is-selected' : ''}" data-select-floor="${fl.id}">
          <div class="adm-dng-floor-item-head">
            <span class="tier-badge">${fl.tierLabel}</span>
            <span class="mode-badge ${modeBadgeClass}">${fl.battleMode.toUpperCase()}</span>
            ${isCustom ? '<span class="adm-dng-custom-tag">ใหม่</span>' : isMod ? '<span class="adm-dng-mod-tag">แก้ไข</span>' : ''}
          </div>
          <div class="adm-dng-floor-item-name">${fl.name}</div>
          <div class="adm-dng-floor-item-meta">แนะนำ Lv.${fl.recommendedLevel} • ศัตรู ${fl.enemies.length} ตัว • ทอง ${fl.rewards.gold.min}–${fl.rewards.gold.max}</div>
        </div>
      `;
    })
    .join('');

  const enemyRowsHtml = (activeFloor?.enemies || [])
    .map(
      (en, idx) => `
      <div class="adm-dng-enemy-row" data-en-idx="${idx}">
        <div class="adm-dng-enemy-top">
          <span class="adm-dng-en-num">#${idx + 1}</span>
          <div class="adm-ac-wrap" data-ac-idx="${idx}">
            <input type="hidden" data-en-field="heroId" value="${escapeAttr(en.heroId)}" />
            <input
              type="text"
              class="adm-ac-input"
              value="${escapeAttr(formatUnitDisplayLabel(en.heroId))}"
              placeholder="พิมพ์ชื่อศัตรู / ID / ธาตุ เพื่อค้นหา..."
              autocomplete="off"
              spellcheck="false"
            />
            <span class="adm-ac-caret" aria-hidden="true">▾</span>
            <div class="adm-ac-dropdown" hidden></div>
          </div>
          ${(activeFloor?.enemies.length || 0) > 1 ? `<button type="button" class="btn btn-xs btn-outline-danger btn-dng-remove-enemy" data-en-idx="${idx}" title="ลบศัตรูตัวนี้">✕</button>` : ''}
        </div>
        <div class="adm-dng-enemy-nums">
          <label>Lv <input type="number" class="adm-diff-num" data-en-field="level" min="1" max="99" value="${en.level}" /></label>
          <label>★ <input type="number" class="adm-diff-num" data-en-field="stars" min="1" max="5" value="${en.stars}" /></label>
          <label>แถว
            <select data-en-field="row">
              <option value="front" ${en.row === 'front' ? 'selected' : ''}>หน้า</option>
              <option value="mid" ${en.row === 'mid' ? 'selected' : ''}>กลาง</option>
              <option value="back" ${en.row === 'back' ? 'selected' : ''}>หลัง</option>
            </select>
          </label>
          <label>เลน
            <select data-en-field="col">
              <option value="0" ${en.col === 0 ? 'selected' : ''}>บน</option>
              <option value="1" ${en.col === 1 ? 'selected' : ''}>กลาง</option>
              <option value="2" ${en.col === 2 ? 'selected' : ''}>ล่าง</option>
            </select>
          </label>
          <label>HP× <input type="number" class="adm-diff-num" data-en-field="hpMult" min="0.2" max="10" step="0.05" value="${en.statModifiers?.hpMult ?? 1}" /></label>
          <label>ATK× <input type="number" class="adm-diff-num" data-en-field="atkMult" min="0.2" max="10" step="0.05" value="${en.statModifiers?.atkMult ?? 1}" /></label>
          <label>DEF× <input type="number" class="adm-diff-num" data-en-field="defMult" min="0.2" max="10" step="0.05" value="${en.statModifiers?.defMult ?? 1}" /></label>
        </div>
      </div>
    `
    )
    .join('');

  return `
    <div class="adm-dng-selector-strip">
      ${dungeonPillsHtml}
    </div>

    <div class="adm-dng-floors-workspace">
      <aside class="adm-dng-floor-list-col">
        <div class="adm-dng-list-actions">
          <button type="button" class="btn btn-xs btn-primary" id="btn-dng-add-floor-3v3">
            ➕ เพิ่มด่านใหม่ (โหมด 3v3)
          </button>
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-dng-add-floor-2v2">
            ➕ เพิ่มด่าน 2v2
          </button>
        </div>
        <div class="adm-dng-floor-list">
          ${floorListHtml}
        </div>
      </aside>

      ${activeFloor ? `
      <section class="adm-dng-floor-editor" data-editing-floor-id="${activeFloor.id}">
        <div class="adm-dng-editor-head">
          <div>
            <h4>${effDungeon.icon} ${activeFloor.tierLabel}: ${activeFloor.name}</h4>
            <small>ID: <code>${activeFloor.id}</code> • ${isCustomFloor ? 'ด่านสร้างเพิ่มโดยแอดมิน' : hasOverride ? 'ด่านมาตรฐาน (มีการปรับแต่ง)' : 'ด่านมาตรฐาน'}</small>
          </div>
          <div class="adm-dng-editor-actions">
            ${isCustomFloor
              ? `<button type="button" class="btn btn-xs btn-outline-danger" id="btn-dng-delete-floor">🗑️ ลบด่านนี้</button>`
              : hasOverride
              ? `<button type="button" class="btn btn-xs btn-outline-danger" id="btn-dng-reset-floor">↩️ คืนค่าเดิมชั้นนี้</button>`
              : ''}
            <button type="button" class="btn btn-sm btn-primary" id="btn-dng-save-floor">💾 บันทึกด่านนี้ &amp; ซิงก์คลาวด์</button>
          </div>
        </div>

        <div class="adm-dng-editor-grid">
          <div class="adm-dng-editor-col">
            <h5>📋 ข้อมูลพื้นฐาน &amp; ทีมศัตรู</h5>
            <div class="adm-dng-meta-form">
              <label>ชื่อด่าน <input type="text" id="fl-inp-name" value="${escapeAttr(activeFloor.name)}" /></label>
              <label>ป้ายชั้น <input type="text" id="fl-inp-tierlabel" value="${escapeAttr(activeFloor.tierLabel)}" /></label>
              <label>โหมดต่อสู้
                <select id="fl-inp-mode">
                  <option value="1v1" ${activeFloor.battleMode === '1v1' ? 'selected' : ''}>🥊 1v1 แท็กทีม</option>
                  <option value="2v2" ${activeFloor.battleMode === '2v2' ? 'selected' : ''}>⚔️ 2v2 กระดาน 3×3</option>
                  <option value="3v3" ${activeFloor.battleMode === '3v3' ? 'selected' : ''}>🛡️ 3v3 ทีม 3 ตัว</option>
                </select>
              </label>
              <label>เลเวลแนะนำ <input type="number" class="adm-diff-num" id="fl-inp-reclv" min="1" max="99" value="${activeFloor.recommendedLevel}" /></label>
              <label class="is-full">เงื่อนไขด่านปลดล็อก
                <select id="fl-inp-reqstage">${getStageOptionsHtml(activeFloor.requiredStageId)}</select>
              </label>
              <label class="is-full">ป้ายกติกา / คำแนะนำ (ruleTag)
                <input type="text" id="fl-inp-ruletag" value="${escapeAttr(activeFloor.ruleTag || '')}" placeholder="เช่น โหมด 3v3 • บอสเกราะหนา" />
              </label>
            </div>

            <div class="adm-dng-enemies-head">
              <strong>👾 ศัตรูประจำชั้น (${activeFloor.enemies.length}/3 ตัว)</strong>
              ${activeFloor.enemies.length < 3 ? `<button type="button" class="btn btn-xs btn-outline-secondary" id="btn-dng-add-enemy">+ เพิ่มศัตรู</button>` : ''}
            </div>
            <div class="adm-dng-enemies-list" id="adm-dng-enemies-list">
              ${enemyRowsHtml}
            </div>
          </div>

          <div class="adm-dng-editor-col">
            <h5>🎁 ของรางวัลประจำชั้น (ก่อนคูณอีเวนต์)</h5>
            <div class="adm-dng-rewards-form">
              ${renderFloorRewardFieldsHtml(selectedDungeonId, activeFloor.rewards)}
            </div>
          </div>
        </div>
      </section>
      ` : ''}
    </div>
  `;
}

export function renderAdminDungeonPanelHtml(): string {
  const cfg = getDungeonAdminConfig();

  return `
    <div class="admin-diff-panel adm-dng-panel" id="admin-dungeon-panel">
      ${renderLiveConfigCloudBannerHtml('dungeon_config')}

      <div class="adm-diff-header">
        <div>
          <h3>🏰 จัดการโหมดดันเจี้ยน (Dungeon Manager &amp; 3v3 Floor Builder)</h3>
          <p>ปรับความยาก, โควต้ารายวัน, เปิด/ปิดดันเจี้ยน, เพิ่มด่านใหม่โหมด <strong>3v3</strong> และปรับของรางวัลรายชั้นแบบซิงก์คลาวด์ทันที</p>
        </div>
        <div class="adm-diff-header-actions">
          <button type="button" class="btn btn-sm ${activeSubTab === 'global' ? 'btn-primary' : 'btn-outline-secondary'}" data-dng-subtab="global">
            ⚖️ ความยาก &amp; โควต้า
          </button>
          <button type="button" class="btn btn-sm ${activeSubTab === 'floors' ? 'btn-primary' : 'btn-outline-secondary'}" data-dng-subtab="floors">
            🗺️ ด่าน 3v3 &amp; รางวัล
          </button>
        </div>
      </div>

      ${activeSubTab === 'global' ? renderGlobalSubTabHtml(cfg) : renderFloorsSubTabHtml(cfg)}

      <div class="adm-diff-footer-bar">
        <div class="adm-diff-footer-left">
          ${activeSubTab === 'global' ? `<button type="button" class="btn btn-sm btn-primary" id="btn-adm-dng-save-global">💾 บันทึกความยาก &amp; โควต้าขึ้นคลาวด์</button>` : ''}
          <button type="button" class="btn btn-sm btn-outline-danger" id="btn-adm-dng-reset-all">↺ คืนค่าเริ่มต้นดันเจี้ยนทั้งหมด</button>
          <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-adm-dng-copy-json">📋 คัดลอก JSON</button>
        </div>
        <div class="adm-diff-footer-hint">
          * ค่าที่บันทึกจะซิงก์ไปที่ตาราง <code>game_live_config</code> (คีย์ <code>dungeon_config</code>) บน Supabase
        </div>
      </div>
    </div>
  `;
}

function collectGlobalAndPerDungeonFromDom(root: HTMLElement, curCfg: DungeonAdminConfig): DungeonAdminConfig {
  const next: DungeonAdminConfig = JSON.parse(JSON.stringify(curCfg));
  next.global = {
    enemyHpPct: Number(root.querySelector<HTMLInputElement>('#inp-dng-g-hp')?.value || 100),
    enemyAtkPct: Number(root.querySelector<HTMLInputElement>('#inp-dng-g-atk')?.value || 100),
    enemyDefPct: Number(root.querySelector<HTMLInputElement>('#inp-dng-g-def')?.value || 100),
    enemyLevelOffset: Number(root.querySelector<HTMLInputElement>('#inp-dng-g-lv')?.value || 0),
    rewardDropMultPct: Number(root.querySelector<HTMLInputElement>('#inp-dng-g-drop')?.value || 100),
    openAllDaysEvent: Boolean(root.querySelector<HTMLInputElement>('#chk-dng-g-open-all')?.checked),
  };

  for (const base of DUNGEON_LIST) {
    const disabled = Boolean(
      root.querySelector<HTMLInputElement>(`input[data-dng-field="disabled"][data-dng-id="${base.id}"]`)?.checked
    );
    const disabledReason = (
      root.querySelector<HTMLInputElement>(`input[data-dng-field="disabledReason"][data-dng-id="${base.id}"]`)?.value || ''
    ).trim();
    const dailyLimit = Number(
      root.querySelector<HTMLInputElement>(`input[data-dng-field="dailyLimit"][data-dng-id="${base.id}"]`)?.value || base.dailyLimit
    );
    const enemyStatPct = Number(
      root.querySelector<HTMLInputElement>(`input[data-dng-field="enemyStatPct"][data-dng-id="${base.id}"]`)?.value || 100
    );
    const rewardMultPct = Number(
      root.querySelector<HTMLInputElement>(`input[data-dng-field="rewardMultPct"][data-dng-id="${base.id}"]`)?.value || 100
    );

    const hasChange =
      disabled ||
      Boolean(disabledReason) ||
      dailyLimit !== base.dailyLimit ||
      enemyStatPct !== 100 ||
      rewardMultPct !== 100;

    if (hasChange) {
      next.dungeonOverrides[base.id] = {
        dailyLimit,
        disabled,
        ...(disabledReason ? { disabledReason } : {}),
        enemyStatPct,
        rewardMultPct,
      };
    } else {
      delete next.dungeonOverrides[base.id];
    }
  }
  return next;
}

function collectActiveFloorFromDom(root: HTMLElement, curFloor: DungeonFloorDefinition): DungeonFloorDefinition {
  const modeVal = root.querySelector<HTMLSelectElement>('#fl-inp-mode')?.value;
  const battleMode: '1v1' | '2v2' | '3v3' =
    modeVal === '3v3' ? '3v3' : modeVal === '2v2' ? '2v2' : '1v1';
  const reqStageId = root.querySelector<HTMLSelectElement>('#fl-inp-reqstage')?.value || '';
  const reqStageObj = ALL_STAGES.find(s => s.id === reqStageId);
  const reqStageLabel = reqStageObj ? `${reqStageObj.chapter}-${reqStageObj.stageNumber}` : 'ปลดล็อกทันที';

  const enemies: StageEnemyConfig[] = [];
  root.querySelectorAll<HTMLElement>('.adm-dng-enemy-row').forEach((rowEl, idx) => {
    const heroId = rowEl.querySelector<HTMLInputElement | HTMLSelectElement>('[data-en-field="heroId"]')?.value || 'wolf';
    const level = Math.max(1, Math.min(99, Number(rowEl.querySelector<HTMLInputElement>('[data-en-field="level"]')?.value || 20)));
    const stars = Math.max(1, Math.min(5, Number(rowEl.querySelector<HTMLInputElement>('[data-en-field="stars"]')?.value || 3)));
    const row = (rowEl.querySelector<HTMLSelectElement>('[data-en-field="row"]')?.value || 'front') as 'front' | 'mid' | 'back';
    const col = Number(rowEl.querySelector<HTMLSelectElement>('[data-en-field="col"]')?.value || 1);
    const hpMult = Number(rowEl.querySelector<HTMLInputElement>('[data-en-field="hpMult"]')?.value || 1);
    const atkMult = Number(rowEl.querySelector<HTMLInputElement>('[data-en-field="atkMult"]')?.value || 1);
    const defMult = Number(rowEl.querySelector<HTMLInputElement>('[data-en-field="defMult"]')?.value || 1);
    const prev = curFloor.enemies[idx];
    const customSkills =
      prev && prev.heroId === heroId && prev.customSkills?.length
        ? [...prev.customSkills]
        : getDefaultSkillsForHero(heroId);
    enemies.push({
      heroId,
      level,
      stars,
      row,
      col,
      customSkills,
      statModifiers: { hpMult, atkMult, defMult },
    });
  });

  const rewards: DungeonFloorRewards = JSON.parse(JSON.stringify(curFloor.rewards));
  const numVal = (sel: string, fb: number) => {
    const el = root.querySelector<HTMLInputElement>(sel);
    if (!el) return fb;
    const n = Number(el.value);
    return Number.isFinite(n) && n >= 0 ? n : fb;
  };

  rewards.gold = {
    min: Math.round(numVal('#rw-gold-min', rewards.gold.min)),
    max: Math.round(numVal('#rw-gold-max', rewards.gold.max)),
  };

  if (root.querySelector('#rw-food-min')) {
    rewards.food = {
      min: Math.round(numVal('#rw-food-min', rewards.food?.min ?? 0)),
      max: Math.round(numVal('#rw-food-max', rewards.food?.max ?? 0)),
    };
  }
  if (root.querySelector('#rw-elstone-min')) {
    rewards.elementStonesCount = {
      min: Math.round(numVal('#rw-elstone-min', rewards.elementStonesCount?.min ?? 0)),
      max: Math.round(numVal('#rw-elstone-max', rewards.elementStonesCount?.max ?? 0)),
    };
  }
  if (root.querySelector('#rw-enh-min')) {
    rewards.enhanceStones = {
      min: Math.round(numVal('#rw-enh-min', rewards.enhanceStones?.min ?? 0)),
      max: Math.round(numVal('#rw-enh-max', rewards.enhanceStones?.max ?? 0)),
    };
  }
  if (root.querySelector('#rw-dust-min')) {
    rewards.arcaneDust = {
      min: Math.round(numVal('#rw-dust-min', rewards.arcaneDust?.min ?? 0)),
      max: Math.round(numVal('#rw-dust-max', rewards.arcaneDust?.max ?? 0)),
    };
  }
  if (rewards.blueprintPool && root.querySelector('#rw-bp-chance')) {
    rewards.blueprintPool = {
      ...rewards.blueprintPool,
      chance: Math.min(1, Math.max(0, numVal('#rw-bp-chance', rewards.blueprintPool.chance * 100) / 100)),
      count: Math.max(1, Math.round(numVal('#rw-bp-count', rewards.blueprintPool.count))),
    };
  }
  if (rewards.accessoryShardPool?.length) {
    rewards.accessoryShardPool = rewards.accessoryShardPool.map((sh, idx) => ({
      ...sh,
      range: {
        min: Math.round(numVal(`[data-acc-shard-min="${idx}"]`, sh.range.min)),
        max: Math.round(numVal(`[data-acc-shard-max="${idx}"]`, sh.range.max)),
      },
    }));
  }
  if (rewards.skillBookTierPool && root.querySelector('#rw-book-min')) {
    const tiers: Array<'M' | 'L'> = [];
    if (root.querySelector<HTMLInputElement>('#rw-book-m')?.checked) tiers.push('M');
    if (root.querySelector<HTMLInputElement>('#rw-book-l')?.checked) tiers.push('L');
    if (tiers.length === 0) tiers.push('M');
    rewards.skillBookTierPool = {
      tiers,
      count: {
        min: Math.round(numVal('#rw-book-min', rewards.skillBookTierPool.count.min)),
        max: Math.round(numVal('#rw-book-max', rewards.skillBookTierPool.count.max)),
      },
    };
  }
  if (rewards.randomHeroShards && root.querySelector('#rw-hshard-min')) {
    rewards.randomHeroShards = {
      ...rewards.randomHeroShards,
      count: {
        min: Math.round(numVal('#rw-hshard-min', rewards.randomHeroShards.count.min)),
        max: Math.round(numVal('#rw-hshard-max', rewards.randomHeroShards.count.max)),
      },
    };
  }
  if (rewards.omniShards?.length) {
    rewards.omniShards = rewards.omniShards.map((om, idx) => ({
      ...om,
      range: {
        min: Math.round(numVal(`[data-omni-min="${idx}"]`, om.range.min)),
        max: Math.round(numVal(`[data-omni-max="${idx}"]`, om.range.max)),
      },
      chance: Math.min(1, Math.max(0, numVal(`[data-omni-chance="${idx}"]`, (om.chance ?? 1) * 100) / 100)),
    }));
  }
  if (rewards.eggNestTiers) {
    (['tier1', 'tier2', 'tier3'] as const).forEach(tk => {
      const b = rewards.eggNestTiers![tk];
      b.normalEggs = Math.round(numVal(`[data-eggt="${tk}"][data-eggf="normalEggs"]`, b.normalEggs ?? 0));
      b.goldEggs = Math.round(numVal(`[data-eggt="${tk}"][data-eggf="goldEggs"]`, b.goldEggs ?? 0));
      b.mythicEggChance = Math.min(
        1,
        Math.max(0, numVal(`[data-eggt="${tk}"][data-eggf="mythicEggChance"]`, (b.mythicEggChance ?? 0) * 100) / 100)
      );
      b.warmth = Math.round(numVal(`[data-eggt="${tk}"][data-eggf="warmth"]`, b.warmth ?? 0));
    });
  }

  return {
    ...curFloor,
    name: (root.querySelector<HTMLInputElement>('#fl-inp-name')?.value || curFloor.name).trim(),
    tierLabel: (root.querySelector<HTMLInputElement>('#fl-inp-tierlabel')?.value || curFloor.tierLabel).trim(),
    battleMode,
    recommendedLevel: Math.max(1, Math.min(99, Math.round(numVal('#fl-inp-reclv', curFloor.recommendedLevel)))),
    requiredStageId: reqStageId,
    requiredStageLabel: reqStageLabel,
    ruleTag: (root.querySelector<HTMLInputElement>('#fl-inp-ruletag')?.value || '').trim() || undefined,
    enemies: enemies.length > 0 ? enemies : curFloor.enemies,
    rewards,
  };
}

function createClonedNewFloor(dungeonId: DungeonId, mode: '2v2' | '3v3'): DungeonFloorDefinition {
  const effDungeon = dungeonManager.getDungeon(dungeonId);
  const highest = effDungeon.floors[effDungeon.floors.length - 1];
  const nextTier = (highest?.tier || 5) + 1;
  const roman = toRomanTier(nextTier);
  const clonedRewards: DungeonFloorRewards = JSON.parse(JSON.stringify(highest.rewards));

  // Auto-scale rewards +35%
  const scaleRange = (r?: { min: number; max: number }) => {
    if (!r) return undefined;
    return {
      min: Math.max(1, Math.round(r.min * 1.35)),
      max: Math.max(1, Math.round(r.max * 1.35)),
    };
  };
  clonedRewards.gold = scaleRange(clonedRewards.gold) || { min: 2000, max: 3000 };
  if (clonedRewards.food) clonedRewards.food = scaleRange(clonedRewards.food);
  if (clonedRewards.elementStonesCount) clonedRewards.elementStonesCount = scaleRange(clonedRewards.elementStonesCount);
  if (clonedRewards.enhanceStones) clonedRewards.enhanceStones = scaleRange(clonedRewards.enhanceStones);
  if (clonedRewards.arcaneDust) clonedRewards.arcaneDust = scaleRange(clonedRewards.arcaneDust);
  if (clonedRewards.accessoryShardPool) {
    clonedRewards.accessoryShardPool = clonedRewards.accessoryShardPool.map(s => ({
      ...s,
      range: scaleRange(s.range) || s.range,
    }));
  }
  if (clonedRewards.randomHeroShards) {
    clonedRewards.randomHeroShards = {
      ...clonedRewards.randomHeroShards,
      count: scaleRange(clonedRewards.randomHeroShards.count) || clonedRewards.randomHeroShards.count,
    };
  }
  if (clonedRewards.omniShards) {
    clonedRewards.omniShards = clonedRewards.omniShards.map(o => ({
      ...o,
      range: scaleRange(o.range) || o.range,
    }));
  }

  const baseEnemies: StageEnemyConfig[] = JSON.parse(JSON.stringify(highest.enemies)).map((en: StageEnemyConfig) => ({
    ...en,
    level: Math.min(99, (en.level || 30) + 6),
    stars: Math.min(5, Math.max(en.stars || 3, 4)),
    statModifiers: {
      hpMult: Number((((en.statModifiers?.hpMult ?? 1) * 1.25)).toFixed(2)),
      atkMult: Number((((en.statModifiers?.atkMult ?? 1) * 1.18)).toFixed(2)),
      defMult: Number((((en.statModifiers?.defMult ?? 1) * 1.15)).toFixed(2)),
    },
  }));

  if (mode === '3v3') {
    while (baseEnemies.length < 3) {
      const sample = baseEnemies[baseEnemies.length - 1] || baseEnemies[0];
      const fallbackHero = ALL_HEROES[(nextTier * 3 + baseEnemies.length * 7) % ALL_HEROES.length]?.id || 'tiger';
      baseEnemies.push({
        heroId: fallbackHero,
        level: sample?.level || 40,
        stars: sample?.stars || 4,
        row: baseEnemies.length === 1 ? 'mid' : 'back',
        col: baseEnemies.length,
        customSkills: getDefaultSkillsForHero(fallbackHero),
        statModifiers: { ...(sample?.statModifiers || { hpMult: 1.3, atkMult: 1.2, defMult: 1.15 }) },
      });
    }
  }

  return {
    id: `${dungeonId}_custom_t${nextTier}_${Date.now().toString(36).slice(-4)}`,
    dungeonId,
    tier: nextTier,
    tierLabel: `Tier ${roman}`,
    name: `${effDungeon.name} — บททดสอบ ${roman} (${mode.toUpperCase()})`,
    battleMode: mode,
    recommendedLevel: Math.min(99, (highest?.recommendedLevel || 35) + 6),
    requiredStageId: highest?.requiredStageId || 'stage_4_10',
    requiredStageLabel: highest?.requiredStageLabel || '4-10',
    ruleTag: mode === '3v3' ? '🛡️ ศึก 3v3 ระดับสูง • รางวัลพิเศษ' : '⚔️ ด่านพิเศษที่เพิ่มโดยแอดมิน',
    enemies: baseEnemies,
    rewards: clonedRewards,
  };
}

export function bindAdminDungeonPanelEvents(root: HTMLElement, onStateChange: () => void): void {
  // Bind Autocomplete Enemy Pickers (ดึงตัวละครที่ใช้งานอยู่ในด่านปัจจุบันขึ้นมาก่อน + พิมพ์ค้นหาได้ทันที)
  const currentFloorEnemyIds = new Set<string>(
    (selectedFloorId ? dungeonManager.getFloor(selectedDungeonId, selectedFloorId)?.enemies || [] : []).map(
      e => e.heroId
    )
  );
  // รวมตัวที่เลือกอยู่ปัจจุบันใน DOM ด้วย
  root.querySelectorAll<HTMLInputElement>('[data-en-field="heroId"]').forEach(hid => {
    if (hid.value) currentFloorEnemyIds.add(hid.value);
  });

  root.querySelectorAll<HTMLElement>('.adm-ac-wrap').forEach(wrap => {
    const hiddenEl = wrap.querySelector<HTMLInputElement>('[data-en-field="heroId"]');
    const inputEl = wrap.querySelector<HTMLInputElement>('.adm-ac-input');
    const dropdownEl = wrap.querySelector<HTMLElement>('.adm-ac-dropdown');
    if (!hiddenEl || !inputEl || !dropdownEl) return;

    const renderOptions = (queryRaw: string) => {
      const q = queryRaw.trim().toLowerCase();
      const activeId = hiddenEl.value;

      const matches = ALL_COMBATANT_UNITS.filter(u => {
        if (!q) return true;
        const kindTxt = u.source === 'enemy' ? 'มอนสเตอร์ enemy boss' : 'ฮีโร่ hero สัตว์เลี้ยง';
        return (
          u.name.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q) ||
          u.element.toLowerCase().includes(q) ||
          u.rarity.toLowerCase() === q ||
          kindTxt.includes(q)
        );
      });

      // เรียงลำดับ: ตัวที่เลือกอยู่ในช่องนี้ก่อน -> ตัวอื่นที่ใช้อยู่ในด่านนี้ -> มอนสเตอร์ -> ฮีโร่
      matches.sort((a, b) => {
        const aExact = a.id === activeId ? 0 : currentFloorEnemyIds.has(a.id) ? 1 : a.source === 'enemy' ? 2 : 3;
        const bExact = b.id === activeId ? 0 : currentFloorEnemyIds.has(b.id) ? 1 : b.source === 'enemy' ? 2 : 3;
        if (aExact !== bExact) return aExact - bExact;
        return a.name.localeCompare(b.name, 'th');
      });

      const shown = matches.slice(0, 60);
      if (shown.length === 0) {
        dropdownEl.innerHTML = `<div class="adm-ac-empty">ไม่พบตัวละครที่ตรงกับ "${escapeAttr(queryRaw)}"</div>`;
        return;
      }

      dropdownEl.innerHTML = shown
        .map(u => {
          const isCurrentInSlot = u.id === activeId;
          const isInFloor = currentFloorEnemyIds.has(u.id);
          const kindIco = u.source === 'enemy' ? '👾' : '🐾';
          const badge = isCurrentInSlot
            ? '<span class="adm-ac-tag is-cur">✓ ตัวปัจจุบัน</span>'
            : isInFloor
            ? '<span class="adm-ac-tag is-floor">⭐ ใช้อยู่ในด่านนี้</span>'
            : `<span class="adm-ac-tag is-kind">${u.source === 'enemy' ? 'มอนสเตอร์' : 'ฮีโร่'}</span>`;
          return `
            <button type="button" class="adm-ac-opt${isCurrentInSlot ? ' is-selected' : ''}" data-unit-id="${escapeAttr(u.id)}">
              <span class="adm-ac-opt-main">${kindIco} <strong>[${u.rarity}] ${u.name}</strong> <small>(${u.element} • ${u.id})</small></span>
              ${badge}
            </button>
          `;
        })
        .join('');

      dropdownEl.querySelectorAll<HTMLButtonElement>('.adm-ac-opt').forEach(optBtn => {
        optBtn.addEventListener('mousedown', e => {
          e.preventDefault(); // กัน blur ก่อนเลือก
          const chosenId = optBtn.dataset.unitId || '';
          if (!chosenId) return;
          hiddenEl.value = chosenId;
          currentFloorEnemyIds.add(chosenId);
          inputEl.value = formatUnitDisplayLabel(chosenId);
          dropdownEl.hidden = true;
          audioManager.playSfx('sfx_ui_click');
        });
      });
    };

    inputEl.addEventListener('focus', () => {
      // เปิดรายการโดยแสดงตัวที่ใช้อยู่ในด่านขึ้นมาก่อนทันที และไฮไลต์ข้อความเดิมให้พิมพ์ทับได้เลย
      renderOptions('');
      dropdownEl.hidden = false;
      inputEl.select();
    });

    inputEl.addEventListener('input', () => {
      renderOptions(inputEl.value);
      dropdownEl.hidden = false;
    });

    inputEl.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        inputEl.value = formatUnitDisplayLabel(hiddenEl.value);
        dropdownEl.hidden = true;
        inputEl.blur();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const firstOpt = dropdownEl.querySelector<HTMLButtonElement>('.adm-ac-opt');
        if (firstOpt) {
          const chosenId = firstOpt.dataset.unitId || '';
          if (chosenId) {
            hiddenEl.value = chosenId;
            currentFloorEnemyIds.add(chosenId);
            inputEl.value = formatUnitDisplayLabel(chosenId);
          }
        } else {
          inputEl.value = formatUnitDisplayLabel(hiddenEl.value);
        }
        dropdownEl.hidden = true;
      }
    });

    inputEl.addEventListener('blur', () => {
      setTimeout(() => {
        inputEl.value = formatUnitDisplayLabel(hiddenEl.value);
        dropdownEl.hidden = true;
      }, 120);
    });
  });

  // Switch sub-tabs
  root.querySelectorAll<HTMLButtonElement>('[data-dng-subtab]').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      activeSubTab = (btn.dataset.dngSubtab as AdminDungeonSubTab) || 'global';
      onStateChange();
    });
  });

  // Jump from table to specific dungeon floors
  root.querySelectorAll<HTMLButtonElement>('.btn-dng-jump-floors').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      selectedDungeonId = (btn.dataset.dngId as DungeonId) || 'elemental_sanctum';
      selectedFloorId = null;
      activeSubTab = 'floors';
      onStateChange();
    });
  });

  // Global quick presets
  root.querySelectorAll<HTMLButtonElement>('.btn-dng-preset').forEach(btn => {
    btn.addEventListener('click', async () => {
      audioManager.playSfx('sfx_ui_click');
      const preset = btn.dataset.preset;
      const cfg = collectGlobalAndPerDungeonFromDom(root, getDungeonAdminConfig());
      if (preset === 'easy') {
        cfg.global.enemyHpPct = 85;
        cfg.global.enemyAtkPct = 85;
        cfg.global.enemyDefPct = 90;
        cfg.global.enemyLevelOffset = -2;
      } else if (preset === 'standard') {
        cfg.global.enemyHpPct = 100;
        cfg.global.enemyAtkPct = 100;
        cfg.global.enemyDefPct = 100;
        cfg.global.enemyLevelOffset = 0;
        cfg.global.rewardDropMultPct = 100;
        cfg.global.openAllDaysEvent = false;
      } else if (preset === 'hard') {
        cfg.global.enemyHpPct = 120;
        cfg.global.enemyAtkPct = 115;
        cfg.global.enemyDefPct = 115;
        cfg.global.enemyLevelOffset = 3;
      } else if (preset === 'hell') {
        cfg.global.enemyHpPct = 145;
        cfg.global.enemyAtkPct = 135;
        cfg.global.enemyDefPct = 125;
        cfg.global.enemyLevelOffset = 6;
      } else if (preset === 'event2x') {
        cfg.global.rewardDropMultPct = 200;
        cfg.global.openAllDaysEvent = true;
      }
      await saveAndSyncDungeonConfig(
        cfg,
        '💾 ใช้พรีเซ็ตดันเจี้ยนและบันทึกแล้ว',
        '☁️ บันทึกพรีเซ็ตดันเจี้ยนขึ้นคลาวด์แล้ว! มีผลทุกเบราว์เซอร์'
      );
      onStateChange();
    });
  });

  // Save global & per-dungeon table
  root.querySelector('#btn-adm-dng-save-global')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    const next = collectGlobalAndPerDungeonFromDom(root, getDungeonAdminConfig());
    await saveAndSyncDungeonConfig(
      next,
      '💾 บันทึกการตั้งค่าดันเจี้ยนเรียบร้อยแล้ว!',
      '☁️ บันทึกความยาก & โควต้าดันเจี้ยนขึ้นคลาวด์แล้ว! มีผลทุกเบราว์เซอร์'
    );
    onStateChange();
  });

  // Select dungeon in Floors subtab
  root.querySelectorAll<HTMLButtonElement>('.btn-dng-select-dungeon').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      selectedDungeonId = (btn.dataset.dngId as DungeonId) || 'elemental_sanctum';
      selectedFloorId = null;
      onStateChange();
    });
  });

  // Select floor item
  root.querySelectorAll<HTMLElement>('[data-select-floor]').forEach(el => {
    el.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      selectedFloorId = el.dataset.selectFloor || null;
      onStateChange();
    });
  });

  // Add new floor (3v3 or 2v2)
  const addNewFloor = async (mode: '2v2' | '3v3') => {
    audioManager.playSfx('sfx_ui_click');
    const cfg = getDungeonAdminConfig();
    const newFloor = createClonedNewFloor(selectedDungeonId, mode);
    cfg.customFloors.push(newFloor);
    selectedFloorId = newFloor.id;
    await saveAndSyncDungeonConfig(
      cfg,
      `➕ เพิ่มด่านใหม่ ${newFloor.tierLabel} (${mode.toUpperCase()}) เรียบร้อย!`,
      `☁️ เพิ่มด่านใหม่ ${newFloor.tierLabel} (${mode.toUpperCase()}) ขึ้นคลาวด์แล้ว!`
    );
    onStateChange();
  };
  root.querySelector('#btn-dng-add-floor-3v3')?.addEventListener('click', () => void addNewFloor('3v3'));
  root.querySelector('#btn-dng-add-floor-2v2')?.addEventListener('click', () => void addNewFloor('2v2'));

  // Add enemy to currently edited floor
  root.querySelector('#btn-dng-add-enemy')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    if (!selectedFloorId) return;
    const effFloor = dungeonManager.getFloor(selectedDungeonId, selectedFloorId);
    if (!effFloor) return;
    const updated = collectActiveFloorFromDom(root, effFloor);
    if (updated.enemies.length >= 3) return;
    const sample = updated.enemies[updated.enemies.length - 1] || updated.enemies[0];
    const newHeroId = ALL_HEROES[(updated.enemies.length * 11) % ALL_HEROES.length]?.id || 'tiger';
    updated.enemies.push({
      heroId: newHeroId,
      level: sample?.level || updated.recommendedLevel,
      stars: sample?.stars || 3,
      row: updated.enemies.length === 1 ? 'mid' : 'back',
      col: updated.enemies.length,
      customSkills: getDefaultSkillsForHero(newHeroId),
      statModifiers: { ...(sample?.statModifiers || { hpMult: 1, atkMult: 1, defMult: 1 }) },
    });
    const cfg = getDungeonAdminConfig();
    const cIdx = cfg.customFloors.findIndex(f => f.id === updated.id);
    if (cIdx >= 0) cfg.customFloors[cIdx] = updated;
    else cfg.floorOverrides[updated.id] = updated;
    saveDungeonAdminConfig(cfg);
    onStateChange();
  });

  // Remove enemy from currently edited floor
  root.querySelectorAll<HTMLButtonElement>('.btn-dng-remove-enemy').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      if (!selectedFloorId) return;
      const effFloor = dungeonManager.getFloor(selectedDungeonId, selectedFloorId);
      if (!effFloor) return;
      const updated = collectActiveFloorFromDom(root, effFloor);
      const rmIdx = Number(btn.dataset.enIdx);
      if (updated.enemies.length <= 1 || isNaN(rmIdx)) return;
      updated.enemies.splice(rmIdx, 1);
      const cfg = getDungeonAdminConfig();
      const cIdx = cfg.customFloors.findIndex(f => f.id === updated.id);
      if (cIdx >= 0) cfg.customFloors[cIdx] = updated;
      else cfg.floorOverrides[updated.id] = updated;
      saveDungeonAdminConfig(cfg);
      onStateChange();
    });
  });

  // Save edited floor & push to cloud
  root.querySelector('#btn-dng-save-floor')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    if (!selectedFloorId) return;
    const effFloor = dungeonManager.getFloor(selectedDungeonId, selectedFloorId);
    if (!effFloor) return;
    const updated = collectActiveFloorFromDom(root, effFloor);
    const cfg = getDungeonAdminConfig();
    const cIdx = cfg.customFloors.findIndex(f => f.id === updated.id);
    if (cIdx >= 0) {
      cfg.customFloors[cIdx] = updated;
    } else {
      cfg.floorOverrides[updated.id] = {
        name: updated.name,
        tierLabel: updated.tierLabel,
        battleMode: updated.battleMode,
        recommendedLevel: updated.recommendedLevel,
        requiredStageId: updated.requiredStageId,
        requiredStageLabel: updated.requiredStageLabel,
        ruleTag: updated.ruleTag,
        enemies: updated.enemies,
        rewards: updated.rewards,
      };
    }
    await saveAndSyncDungeonConfig(
      cfg,
      `💾 บันทึกด่าน ${updated.tierLabel} เรียบร้อยแล้ว!`,
      `☁️ บันทึกด่าน ${updated.tierLabel} (${updated.battleMode.toUpperCase()}) ขึ้นคลาวด์แล้ว!`
    );
    onStateChange();
  });

  // Reset single base floor override
  root.querySelector('#btn-dng-reset-floor')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    if (!selectedFloorId) return;
    const cfg = getDungeonAdminConfig();
    delete cfg.floorOverrides[selectedFloorId];
    await saveAndSyncDungeonConfig(
      cfg,
      '↩️ คืนค่าเริ่มต้นของชั้นนี้แล้ว',
      '☁️ คืนค่าเริ่มต้นของชั้นนี้บนคลาวด์แล้ว'
    );
    onStateChange();
  });

  // Delete custom floor
  root.querySelector('#btn-dng-delete-floor')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    if (!selectedFloorId) return;
    const cfg = getDungeonAdminConfig();
    cfg.customFloors = cfg.customFloors.filter(f => f.id !== selectedFloorId);
    selectedFloorId = null;
    await saveAndSyncDungeonConfig(
      cfg,
      '🗑️ ลบด่านที่สร้างเพิ่มเรียบร้อยแล้ว',
      '☁️ ลบด่านที่สร้างเพิ่มบนคลาวด์เรียบร้อยแล้ว'
    );
    onStateChange();
  });

  // Reset all dungeon configs
  root.querySelector('#btn-adm-dng-reset-all')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    resetDungeonAdminConfig();
    selectedFloorId = null;
    const sync = await pushAdminLiveConfig('dungeon_config', null);
    if (sync.synced) {
      showToast('☁️ คืนค่าดันเจี้ยนทั้งหมดกลับเป็นค่าเริ่มต้นบนคลาวด์แล้ว', 'info');
    } else if (!sync.ok) {
      showToast(`⚠️ คืนค่าในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
    } else {
      showToast('↺ คืนค่าดันเจี้ยนทั้งหมดกลับเป็นค่าเริ่มต้นแล้ว', 'info');
    }
    onStateChange();
  });

  // Copy JSON
  root.querySelector('#btn-adm-dng-copy-json')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    try {
      await navigator.clipboard.writeText(JSON.stringify(getDungeonAdminConfig(), null, 2));
      showToast('📋 คัดลอก JSON การตั้งค่าดันเจี้ยนแล้ว!', 'success');
    } catch {
      showToast('❌ ไม่สามารถคัดลอกลงคลิปบอร์ดได้', 'error');
    }
  });
}
