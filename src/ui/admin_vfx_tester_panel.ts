/**
 * Admin Signature VFX Tester Panel (หน้าทดสอบแอนิเมชันท่าไม้ตายตัวละครทุกตัว)
 *
 * ใช้เอนจินภาพจริงเดียวกับในสนามรบ (arenaCanvas + playHeroSignatureVfx + classifyActionVfxProfile + spawnFloatingCombatNumber)
 * รองรับการกรองตาม Rarity / Role / Element / ค้นหาชื่อ และสลับโหมด 1 เป้าหมาย / 3 เป้าหมาย + ความเร็ว 1x/2x/3x
 */

import heroesData from '../data/heroes.json';
import skillsData from '../data/skills.json';
import signatureDescriptions from '../data/signature_descriptions.json';
import { audioManager, resolveElementSkillSfx } from '../engine/audio_manager';
import { arenaCanvas, ELEMENT_CANVAS_COLORS } from './arena_canvas';
import {
  classifyActionVfxProfile,
  getFighterAvatarEmoji,
  spawnFloatingCombatNumber,
  triggerHeavyCritShake,
  triggerHitImpactSpark,
  triggerUltimateStageFocus,
} from './battle_view';
import { getPetSpriteSet } from './pet_sprites';
import {
  RARITY_VFX_TIERS,
  playHeroSignatureVfx,
  resolveHeroSignatureVfxProfile,
  type SignatureRarity,
} from './signature_vfx_registry';

interface RawHeroRow {
  id: string;
  name: string;
  rarity: 'B' | 'A' | 'S' | 'SS';
  element: string;
  role: string;
  signatureName?: string;
  signatureEffect?: {
    type?: string;
    target?: string;
    count?: number;
    duration?: number;
    chance?: number;
  };
  customSigMult?: number;
}

interface RawSkillRow {
  id: string;
  name: string;
  element: string;
  branch?: string;
  tier?: string;
  baseChance?: number;
  damageMult?: number;
  targetScope?: 'all_allies' | 'all_enemies' | 'front_enemies' | 'front_mid_enemies' | 'self' | 'single_enemy';
  effects?: Array<{ type?: string; target?: string }>;
  description?: string;
}

const ALL_HEROES: RawHeroRow[] = (heroesData.heroes as RawHeroRow[]).slice();
const ALL_SKILLS: RawSkillRow[] = ((skillsData as { skills: RawSkillRow[] }).skills || []).slice();
const SIG_DESCS: Record<string, string> = signatureDescriptions as Record<string, string>;

const SKILL_GROUP_LABELS: Record<string, string> = {
  'fire:': '🔥 ธาตุไฟ',
  'water:': '💧 ธาตุน้ำ',
  'wind:': '🌪️ ธาตุลม',
  'earth:': '🪨 ธาตุดิน',
  'lightning:': '⚡ ธาตุสายฟ้า',
  'ice:': '❄️ ธาตุน้ำแข็ง',
  'plant:': '🌿 ธาตุพืช',
  'poison:': '☠️ ธาตุพิษ',
  'dark:': '🌑 ธาตุมืด',
  'light:': '✨ ธาตุแสง',
  'psychic:': '🔮 ธาตุพลังจิต',
  'metal:': '⚙️ ธาตุโลหะ',
  'neutral:martial': '🥋 วิทยายุทธ์ (ไร้ธาตุ)',
  'neutral:medical': '💚 การแพทย์ (ไร้ธาตุ)',
  'neutral:trick': '🎭 กลอุบาย (ไร้ธาตุ)',
  'neutral:catalyst': '⚡ เร่งพลัง (ไร้ธาตุ)',
  'neutral:secret': '📜 วิชาลับ (ไร้ธาตุ)',
  'neutral:defense': '🛡️ ป้องกัน (ไร้ธาตุ)',
};

const SKILL_TIER_ORDER = ['_s', '_s2', '_m1', '_m2', '_m3', '_l', '_aoe'];
function getSkillTierSort(id: string): number {
  for (let i = 0; i < SKILL_TIER_ORDER.length; i++) {
    if (id.endsWith(SKILL_TIER_ORDER[i])) return i;
  }
  return 99;
}

function getSkillGroupKey(sk: RawSkillRow): string {
  return `${sk.element}:${sk.branch || ''}`;
}

function getNormalizedSkillTier(sk: RawSkillRow): 'S' | 'M' | 'L' | 'AOE' {
  if (sk.id.endsWith('_aoe') || sk.tier === 'AOE') return 'AOE';
  if (sk.tier === 'L') return 'L';
  if (sk.tier === 'M') return 'M';
  return 'S';
}

const ELEM_LABEL: Record<string, string> = {
  fire: '🔥 ไฟ',
  water: '💧 น้ำ',
  wind: '🌪️ ลม',
  earth: '🪨 ดิน',
  lightning: '⚡ สายฟ้า',
  ice: '❄️ น้ำแข็ง',
  plant: '🌿 พืช',
  poison: '☠️ พิษ',
  dark: '🌑 มืด',
  light: '✨ แสง',
  psychic: '🔮 พลังจิต',
  metal: '⚙️ โลหะ',
  neutral: '⚪ ไร้ธาตุ',
};

const RARITY_ORDER: Record<string, number> = { SS: 0, S: 1, A: 2, B: 3 };

interface VfxTesterState {
  testerMode: 'signature' | 'skill';
  rarityFilter: 'ALL' | 'SS' | 'S' | 'A' | 'B';
  roleFilter: string;
  elementFilter: string;
  searchQuery: string;
  selectedHeroId: string;
  skillGroupFilter: string;
  skillTierFilter: 'ALL' | 'S' | 'M' | 'L' | 'AOE';
  skillSearchQuery: string;
  selectedSkillId: string;
  targetCount: 1 | 3;
  speedDiv: 1 | 2 | 3;
  enableSfx: boolean;
  isPlaying: boolean;
}

const testerState: VfxTesterState = {
  testerMode: 'signature',
  rarityFilter: 'SS',
  roleFilter: 'ALL',
  elementFilter: 'ALL',
  searchQuery: '',
  selectedHeroId: ALL_HEROES.find((h) => h.id === 'behemoth')?.id || ALL_HEROES[0]?.id || 'cat',
  skillGroupFilter: 'ALL',
  skillTierFilter: 'ALL',
  skillSearchQuery: '',
  selectedSkillId: ALL_SKILLS.find((s) => s.id === 'fire_s')?.id || ALL_SKILLS[0]?.id || 'fire_s',
  targetCount: 3,
  speedDiv: 1,
  enableSfx: true,
  isPlaying: false,
};

let activePlayEpoch = 0;

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, Math.max(0, ms)));
}

function getFilteredHeroes(): RawHeroRow[] {
  const q = testerState.searchQuery.trim().toLowerCase();
  return ALL_HEROES.filter((h) => {
    if (testerState.rarityFilter !== 'ALL' && h.rarity !== testerState.rarityFilter) return false;
    if (testerState.roleFilter !== 'ALL' && h.role !== testerState.roleFilter) return false;
    if (testerState.elementFilter !== 'ALL' && h.element !== testerState.elementFilter) return false;
    if (q) {
      const hay = `${h.name} ${h.id} ${h.signatureName || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    const rDiff = (RARITY_ORDER[a.rarity] ?? 9) - (RARITY_ORDER[b.rarity] ?? 9);
    if (rDiff !== 0) return rDiff;
    return a.name.localeCompare(b.name, 'th');
  });
}

function getSelectedHero(): RawHeroRow {
  return ALL_HEROES.find((h) => h.id === testerState.selectedHeroId) || ALL_HEROES[0];
}

function getFilteredSkills(): RawSkillRow[] {
  const q = testerState.skillSearchQuery.trim().toLowerCase();
  const groupKeys = Object.keys(SKILL_GROUP_LABELS);
  return ALL_SKILLS.filter((sk) => {
    if (testerState.skillGroupFilter !== 'ALL' && getSkillGroupKey(sk) !== testerState.skillGroupFilter) return false;
    if (testerState.skillTierFilter !== 'ALL' && getNormalizedSkillTier(sk) !== testerState.skillTierFilter) return false;
    if (q) {
      const hay = `${sk.name} ${sk.id} ${sk.description || ''} ${SKILL_GROUP_LABELS[getSkillGroupKey(sk)] || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    const ga = groupKeys.indexOf(getSkillGroupKey(a));
    const gb = groupKeys.indexOf(getSkillGroupKey(b));
    if (ga !== gb) return (ga < 0 ? 99 : ga) - (gb < 0 ? 99 : gb);
    return getSkillTierSort(a.id) - getSkillTierSort(b.id);
  });
}

function getSelectedSkill(): RawSkillRow {
  return ALL_SKILLS.find((s) => s.id === testerState.selectedSkillId) || ALL_SKILLS[0];
}

function renderModeSwitcherHtml(): string {
  const isSig = testerState.testerMode === 'signature';
  return `
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px;padding:10px 12px;border-radius:12px;background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.22);">
      <span style="font-size:0.8rem;font-weight:700;color:#cbd5e1;margin-right:4px;">โหมดทดสอบ VFX:</span>
      <button type="button" class="btn btn-sm ${isSig ? 'btn-gold' : 'btn-outline-secondary'}" data-vfx-mode="signature" style="font-weight:700;">
        ✨ ท่าไม้ตายตัวละคร (${ALL_HEROES.length})
      </button>
      <button type="button" class="btn btn-sm ${!isSig ? 'btn-gold' : 'btn-outline-secondary'}" data-vfx-mode="skill" style="font-weight:700;">
        📖 สกิลกระดานสกิล (${ALL_SKILLS.length})
      </button>
    </div>
  `;
}

function renderAdminSkillVfxTesterHtml(): string {
  const filtered = getFilteredSkills();
  const selected = getSelectedSkill();
  const groupKey = getSkillGroupKey(selected);
  const groupLabel = SKILL_GROUP_LABELS[groupKey] || ELEM_LABEL[selected.element] || selected.element;
  const tier = getNormalizedSkillTier(selected);
  const dmgMult = typeof selected.damageMult === 'number' ? selected.damageMult : 0;
  const isAttackAction = dmgMult > 0;
  const vfxProfile = classifyActionVfxProfile(
    {
      actionType: 'skill',
      skillId: selected.id,
      actionName: selected.name,
      skillElement: selected.element,
      damage: isAttackAction ? Math.round(650 * dmgMult) : 0,
      targetScope: selected.targetScope,
    },
    selected.element
  );

  // Pick a fitting demo caster hero matching the skill's element
  const demoCaster =
    ALL_HEROES.find((h) => h.element === selected.element && h.rarity === 'S') ||
    ALL_HEROES.find((h) => h.element === selected.element) ||
    ALL_HEROES[0];

  const dummyIds = testerState.targetCount === 3 ? ['buffalo', 'rhino', 'polar_bear'] : ['buffalo'];
  const dummyNames = ['หุ่นทดสอบ #1 (หน้า)', 'หุ่นทดสอบ #2 (กลาง)', 'หุ่นทดสอบ #3 (หลัง)'];
  const dummyElems = ['earth', 'metal', 'ice'];

  const tierColors: Record<string, string> = {
    S: '#38bdf8',
    M: '#a855f7',
    L: '#f59e0b',
    AOE: '#ef4444',
  };

  const skillListHtml =
    filtered.length === 0
      ? `<div style="padding:20px;text-align:center;color:#94a3b8;font-size:0.86rem;">ไม่พบสกิลตามเงื่อนไขที่กรอง</div>`
      : filtered
          .map((sk) => {
            const isSel = sk.id === selected.id;
            const t = getNormalizedSkillTier(sk);
            const tCol = tierColors[t] || '#94a3b8';
            const gLbl = SKILL_GROUP_LABELS[getSkillGroupKey(sk)] || sk.element;
            const multLabel = (sk.damageMult ?? 0) > 0 ? `×${sk.damageMult}` : 'สนับสนุน';
            return `
              <button
                type="button"
                class="vfx-hero-pick-btn${isSel ? ' is-selected' : ''}"
                data-vfx-skill-id="${sk.id}"
                style="display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 9px;border-radius:10px;border:1px solid ${isSel ? '#f59e0b' : 'rgba(148,163,184,0.2)'};background:${isSel ? 'rgba(245,158,11,0.16)' : 'rgba(15,23,42,0.55)'};color:#f8fafc;cursor:pointer;"
              >
                <span style="font-size:0.68rem;font-weight:800;padding:2px 6px;border-radius:6px;background:${tCol};color:#0f172a;min-width:30px;text-align:center;flex-shrink:0;">${t}</span>
                <div style="min-width:0;flex:1;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                    <strong style="font-size:0.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(sk.name)}</strong>
                    <span style="font-size:0.7rem;color:#fde68a;font-weight:700;flex-shrink:0;">${multLabel}</span>
                  </div>
                  <div style="font-size:0.7rem;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    ${gLbl} • <code>${sk.id}</code>
                  </div>
                </div>
              </button>
            `;
          })
          .join('');

  const hitWeightsText =
    vfxProfile.hitWeights && vfxProfile.hitWeights.length > 0
      ? vfxProfile.hitWeights.map((w) => `${Math.round(w * 100)}%`).join(' / ')
      : '-';

  return `
    ${renderModeSwitcherHtml()}
    <div class="admin-vfx-tester-wrap" style="display:grid;grid-template-columns:minmax(260px,320px) 1fr;gap:16px;align-items:start;">
      <!-- ซ้าย: ตัวกรองและรายชื่อสกิลกระดานสกิลทั้งหมด -->
      <section class="admin-panel-card" style="display:flex;flex-direction:column;gap:10px;">
        <div class="admin-panel-header" style="margin-bottom:0;">
          <h3>📖 รายชื่อสกิล (${filtered.length}/${ALL_SKILLS.length})</h3>
        </div>
        <input
          type="search"
          id="vfx-skill-search"
          placeholder="🔍 ค้นหาชื่อสกิล / id / ธาตุ..."
          value="${escapeHtml(testerState.skillSearchQuery)}"
          style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:#0f172a;color:#f8fafc;font-size:0.82rem;"
        />
        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          ${(['ALL', 'S', 'M', 'L', 'AOE'] as const)
            .map(
              (t) => `
            <button type="button" class="btn btn-xs ${testerState.skillTierFilter === t ? 'btn-gold' : 'btn-outline-secondary'}" data-vfx-skill-tier="${t}">
              ${t === 'ALL' ? 'ทุก Tier' : t}
            </button>
          `
            )
            .join('')}
        </div>
        <select id="vfx-skill-group-filter" style="padding:7px 9px;border-radius:8px;background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);font-size:0.8rem;">
          <option value="ALL"${testerState.skillGroupFilter === 'ALL' ? ' selected' : ''}>ทุกธาตุและสายวิชา (18 กลุ่ม)</option>
          ${Object.entries(SKILL_GROUP_LABELS)
            .map(([k, lbl]) => `<option value="${k}"${testerState.skillGroupFilter === k ? ' selected' : ''}>${lbl}</option>`)
            .join('')}
        </select>
        <div id="vfx-skill-list" style="display:flex;flex-direction:column;gap:6px;max-height:520px;overflow-y:auto;padding-right:4px;">
          ${skillListHtml}
        </div>
      </section>

      <!-- ขวา: สนามทดสอบ VFX สกิลแบบเรียลไทม์ -->
      <section class="admin-panel-card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="admin-panel-header" style="margin-bottom:0;flex-wrap:wrap;gap:8px;">
          <div>
            <h3 style="margin:0;">🎬 ห้องทดสอบเอฟเฟกต์สกิล — ${escapeHtml(selected.name)} (${tier})</h3>
            <span class="admin-panel-sub">รหัส: <code>${selected.id}</code> • ${groupLabel} • โอกาสออก: <strong>${Math.round((selected.baseChance ?? 0) * 100)}%</strong></span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-vfx-prev-skill">◀ ก่อนหน้า</button>
            <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-vfx-next-skill">ถัดไป ▶</button>
          </div>
        </div>

        <!-- แถบควบคุมการเล่น -->
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;border-radius:12px;background:rgba(15,23,42,0.7);border:1px solid rgba(148,163,184,0.2);">
          <button type="button" class="btn btn-sm btn-gold" id="btn-vfx-play-skill" style="font-weight:800;min-width:195px;">
            ▶️ เล่นแอนิเมชันสกิล
          </button>
          <div style="display:flex;gap:4px;align-items:center;">
            <span style="font-size:0.75rem;color:#94a3b8;">ความเร็ว:</span>
            ${([1, 2, 3] as const)
              .map(
                (sp) => `
              <button type="button" class="btn btn-xs ${testerState.speedDiv === sp ? 'btn-primary' : 'btn-outline-secondary'}" data-vfx-speed="${sp}">${sp}x</button>
            `
              )
              .join('')}
          </div>
          <div style="display:flex;gap:4px;align-items:center;">
            <span style="font-size:0.75rem;color:#94a3b8;">ศัตรู:</span>
            <button type="button" class="btn btn-xs ${testerState.targetCount === 3 ? 'btn-primary' : 'btn-outline-secondary'}" data-vfx-targets="3">3 ตัว (3v3)</button>
            <button type="button" class="btn btn-xs ${testerState.targetCount === 1 ? 'btn-primary' : 'btn-outline-secondary'}" data-vfx-targets="1">1 ตัว (1v1)</button>
          </div>
          <button type="button" class="btn btn-xs ${testerState.enableSfx ? 'btn-primary' : 'btn-outline-secondary'}" id="btn-vfx-toggle-sfx">
            ${testerState.enableSfx ? '🔊 เสียงเปิด' : '🔇 ปิดเสียง'}
          </button>
        </div>

        <!-- เวทีจำลองสนามรบ -->
        <div
          id="admin-vfx-preview-stage"
          class="arena-stage"
          style="position:relative;width:100%;height:370px;border-radius:16px;overflow:hidden;background:radial-gradient(ellipse at 50% 35%, #1e293b 0%, #0f172a 68%, #020617 100%);border:2px solid rgba(56,189,248,0.38);display:flex;align-items:center;justify-content:space-between;padding:24px 36px;box-sizing:border-box;"
        >
          <div style="position:absolute;left:0;right:0;bottom:0;height:42%;background:linear-gradient(180deg, rgba(30,41,59,0.18) 0%, rgba(15,23,42,0.85) 100%);border-top:1px solid rgba(148,163,184,0.16);pointer-events:none;"></div>

          <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:center;width:34%;">
            <div
              id="vfx-caster-box"
              class="arena-unit-box side-player"
              style="position:relative;width:136px;height:146px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:14px;background:rgba(15,23,42,0.45);border:1px solid rgba(56,189,248,0.35);"
            >
              <div class="damage-pop-layer" style="position:absolute;inset:0;pointer-events:none;z-index:30;"></div>
              <div class="floating-layer" style="position:absolute;inset:0;pointer-events:none;z-index:31;"></div>
              ${renderUnitVisualHtml(demoCaster.id, demoCaster.element, demoCaster.name, false)}
              <div style="margin-top:4px;font-size:0.74rem;font-weight:700;color:#e0f2fe;text-shadow:0 1px 3px #000;">${escapeHtml(demoCaster.name)}</div>
            </div>
          </div>

          <div style="position:relative;z-index:2;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;width:44%;">
            <div style="display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap;">
              ${dummyIds
                .map(
                  (dId, idx) => `
                <div
                  class="arena-unit-box side-enemy vfx-dummy-target"
                  data-dummy-idx="${idx}"
                  style="position:relative;width:${testerState.targetCount === 3 ? '106px' : '136px'};height:${testerState.targetCount === 3 ? '114px' : '146px'};display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:14px;background:rgba(15,23,42,0.45);border:1px solid rgba(248,113,113,0.35);transform:translateY(${testerState.targetCount === 3 ? (idx === 1 ? '-22px' : idx === 2 ? '16px' : '4px') : '0px'});"
                >
                  <div class="damage-pop-layer" style="position:absolute;inset:0;pointer-events:none;z-index:30;"></div>
                  <div class="floating-layer" style="position:absolute;inset:0;pointer-events:none;z-index:31;"></div>
                  ${renderUnitVisualHtml(dId, dummyElems[idx], dummyNames[idx], true)}
                  <div style="margin-top:2px;font-size:0.68rem;color:#fecaca;text-shadow:0 1px 3px #000;">${dummyNames[idx]}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- กล่องข้อมูลเทคนิค VFX ของสกิลที่เลือก -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;padding:12px 14px;border-radius:12px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.2);font-size:0.8rem;">
          <div>
            <div style="color:#94a3b8;font-size:0.72rem;">คุณสมบัติการโจมตี &amp; สถานะ</div>
            <div style="color:#f8fafc;margin-top:2px;line-height:1.45;">${escapeHtml(selected.description || '-')}</div>
          </div>
          <div>
            <div style="color:#94a3b8;font-size:0.72rem;">ค่ากลไก &amp; VFX Profile</div>
            <div style="color:#fde68a;margin-top:2px;line-height:1.45;">
              ตัวคูณ: <strong>${dmgMult > 0 ? `×${dmgMult}` : '×0 (สนับสนุน)'}</strong> • เป้าหมาย: <code>${selected.targetScope || (tier === 'AOE' ? 'all_enemies' : 'single')}</code><br/>
              Archetype: <code>${vfxProfile.archetype}</code> • Hits: <strong>${vfxProfile.hitCount}</strong> (สัดส่วน: ${hitWeightsText})
            </div>
          </div>
          <div>
            <div style="color:#94a3b8;font-size:0.72rem;">องค์ประกอบ VFX (battle_view.ts)</div>
            <div style="color:#93c5fd;margin-top:2px;word-break:break-word;line-height:1.45;">
              Projectile: <code>${vfxProfile.renderProjectileStyle || vfxProfile.projectileStyle || '-'}</code>${vfxProfile.projectileCount ? ` ×${vfxProfile.projectileCount}` : ''}<br/>
              Beam: <code>${vfxProfile.renderBeamKind || vfxProfile.beamKind || '-'}</code> • Impact: <code>${vfxProfile.specialImpact || '-'}</code>
            </div>
          </div>
        </div>
      </section>
    </div>
    <style>
      .vfx-test-sprite { width: 88px; height: 88px; object-fit: contain; image-rendering: pixelated; }
      .vfx-dummy-target .vfx-test-sprite { width: 74px; height: 74px; transform: scaleX(-1); }
      .vfx-test-emoji { font-size: 2.8rem; line-height: 1; }
    </style>
  `;
}

function renderUnitVisualHtml(heroId: string, element: string, name: string, isEnemy = false): string {
  const sprite = getPetSpriteSet(heroId);
  const emoji = getFighterAvatarEmoji(heroId, element);
  if (sprite?.idle) {
    return `<img src="${sprite.idle}" alt="${escapeHtml(name)}" class="vfx-test-sprite${isEnemy ? ' is-enemy' : ''}" data-idle-src="${sprite.idle}" data-attack-src="${sprite.attack || sprite.idle}" data-hit-src="${sprite.hit || sprite.idle}" />`;
  }
  return `<span class="vfx-test-emoji">${emoji}</span>`;
}

export function cleanupAdminVfxTester(): void {
  activePlayEpoch++;
  testerState.isPlaying = false;
  arenaCanvas.stop();
}

export function renderAdminVfxTesterPanelHtml(): string {
  if (testerState.testerMode === 'skill') {
    return renderAdminSkillVfxTesterHtml();
  }
  const filtered = getFilteredHeroes();
  const selected = getSelectedHero();
  const sigName = selected.signatureName || 'ท่าไม้ตายประจำตัว';
  const sigDesc = SIG_DESCS[selected.id] || 'ไม่มีคำอธิบายใน signature_descriptions.json';
  const sigTarget = selected.signatureEffect?.target || 'enemy';
  const sigMult = selected.customSigMult ?? (selected.rarity === 'SS' ? 3.5 : selected.rarity === 'S' ? 3.0 : 2.5);

  const isAttackAction = sigMult > 0;
  const vfxProfile = classifyActionVfxProfile(
    {
      actionType: 'signature',
      actionName: sigName,
      skillElement: selected.element,
      damage: isAttackAction ? 3200 : 0,
      targetScope: sigTarget === 'all_enemies' ? 'all_enemies' : undefined,
    },
    selected.element
  );
  const sigProfile = resolveHeroSignatureVfxProfile({
    heroId: selected.id,
    rarity: selected.rarity as SignatureRarity,
    element: selected.element,
    role: selected.role,
    isAttackAction,
  });

  const phaseText = sigProfile.phases
    .map((p) => {
      if (p.kind === 'special_impact') return `impact:${p.style}(${p.on})`;
      if (p.kind === 'beam_wave') return `beam:${p.waveKind}`;
      if (p.kind === 'projectile_volley') return `proj:${p.style}×${p.count ?? 3}`;
      if (p.kind === 'slash_flurry') return `slash×${p.hits}`;
      if (p.kind === 'domain_burst') return `domain:${p.domainStyle}`;
      return p.kind;
    })
    .join(' → ');

  const dummyIds = testerState.targetCount === 3 ? ['buffalo', 'rhino', 'polar_bear'] : ['buffalo'];
  const dummyNames = ['หุ่นทดสอบ #1 (หน้า)', 'หุ่นทดสอบ #2 (กลาง)', 'หุ่นทดสอบ #3 (หลัง)'];
  const dummyElems = ['earth', 'metal', 'ice'];

  const heroListHtml =
    filtered.length === 0
      ? `<div style="padding:20px;text-align:center;color:#94a3b8;font-size:0.86rem;">ไม่พบตัวละครตามเงื่อนไขที่กรอง</div>`
      : filtered
          .map((h) => {
            const isSel = h.id === selected.id;
            const sprite = getPetSpriteSet(h.id);
            const thumb = sprite?.idle
              ? `<img src="${sprite.idle}" alt="" style="width:34px;height:34px;object-fit:contain;image-rendering:pixelated;flex-shrink:0;" />`
              : `<span style="font-size:1.35rem;width:34px;text-align:center;flex-shrink:0;">${getFighterAvatarEmoji(h.id, h.element)}</span>`;
            const rarityColor =
              h.rarity === 'SS'
                ? '#f59e0b'
                : h.rarity === 'S'
                ? '#a855f7'
                : h.rarity === 'A'
                ? '#38bdf8'
                : '#94a3b8';
            return `
              <button
                type="button"
                class="vfx-hero-pick-btn${isSel ? ' is-selected' : ''}"
                data-vfx-hero-id="${h.id}"
                style="display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:7px 9px;border-radius:10px;border:1px solid ${isSel ? '#f59e0b' : 'rgba(148,163,184,0.2)'};background:${isSel ? 'rgba(245,158,11,0.16)' : 'rgba(15,23,42,0.55)'};color:#f8fafc;cursor:pointer;"
              >
                ${thumb}
                <div style="min-width:0;flex:1;">
                  <div style="display:flex;align-items:center;gap:5px;">
                    <span style="font-size:0.68rem;font-weight:800;padding:1px 5px;border-radius:5px;background:${rarityColor};color:#0f172a;">${h.rarity}</span>
                    <strong style="font-size:0.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(h.name)}</strong>
                  </div>
                  <div style="font-size:0.7rem;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                    ${ELEM_LABEL[h.element] || h.element} • ${h.role} • ${escapeHtml(h.signatureName || h.id)}
                  </div>
                </div>
              </button>
            `;
          })
          .join('');

  return `
    ${renderModeSwitcherHtml()}
    <div class="admin-vfx-tester-wrap" style="display:grid;grid-template-columns:minmax(260px,310px) 1fr;gap:16px;align-items:start;">
      <!-- ซ้าย: ตัวกรองและรายชื่อตัวละครทั้งหมด -->
      <section class="admin-panel-card" style="display:flex;flex-direction:column;gap:10px;">
        <div class="admin-panel-header" style="margin-bottom:0;">
          <h3>🐾 รายชื่อตัวละคร (${filtered.length}/${ALL_HEROES.length})</h3>
        </div>
        <input
          type="search"
          id="vfx-hero-search"
          placeholder="🔍 ค้นหาชื่อ / id / ท่าไม้ตาย..."
          value="${escapeHtml(testerState.searchQuery)}"
          style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid rgba(148,163,184,0.3);background:#0f172a;color:#f8fafc;font-size:0.82rem;"
        />
        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          ${(['ALL', 'SS', 'S', 'A', 'B'] as const)
            .map(
              (r) => `
            <button type="button" class="btn btn-xs ${testerState.rarityFilter === r ? 'btn-gold' : 'btn-outline-secondary'}" data-vfx-rarity="${r}">
              ${r === 'ALL' ? 'ทุกระดับ' : r}
            </button>
          `
            )
            .join('')}
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          <select id="vfx-role-filter" style="padding:6px 8px;border-radius:8px;background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);font-size:0.78rem;">
            <option value="ALL"${testerState.roleFilter === 'ALL' ? ' selected' : ''}>ทุกสายบทบาท</option>
            ${['Striker', 'Tank', 'Assassin', 'Controller', 'Supporter']
              .map((r) => `<option value="${r}"${testerState.roleFilter === r ? ' selected' : ''}>${r}</option>`)
              .join('')}
          </select>
          <select id="vfx-elem-filter" style="padding:6px 8px;border-radius:8px;background:#0f172a;color:#f8fafc;border:1px solid rgba(148,163,184,0.3);font-size:0.78rem;">
            <option value="ALL"${testerState.elementFilter === 'ALL' ? ' selected' : ''}>ทุกธาตุ</option>
            ${Object.entries(ELEM_LABEL)
              .map(([k, lbl]) => `<option value="${k}"${testerState.elementFilter === k ? ' selected' : ''}>${lbl}</option>`)
              .join('')}
          </select>
        </div>
        <div id="vfx-hero-list" style="display:flex;flex-direction:column;gap:6px;max-height:540px;overflow-y:auto;padding-right:4px;">
          ${heroListHtml}
        </div>
      </section>

      <!-- ขวา: สนามทดสอบ VFX แบบเรียลไทม์ + แผงควบคุม -->
      <section class="admin-panel-card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="admin-panel-header" style="margin-bottom:0;flex-wrap:wrap;gap:8px;">
          <div>
            <h3 style="margin:0;">🎬 ห้องทดสอบเอฟเฟกต์ท่าไม้ตาย — ${escapeHtml(selected.name)} (${selected.rarity})</h3>
            <span class="admin-panel-sub">ท่าไม้ตาย: <strong>${escapeHtml(sigName)}</strong> • ${ELEM_LABEL[selected.element] || selected.element} • ${selected.role}</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-vfx-prev-hero">◀ ก่อนหน้า</button>
            <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-vfx-next-hero">ถัดไป ▶</button>
          </div>
        </div>

        <!-- แถบควบคุมการเล่น -->
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;border-radius:12px;background:rgba(15,23,42,0.7);border:1px solid rgba(148,163,184,0.2);">
          <button type="button" class="btn btn-sm btn-gold" id="btn-vfx-play-signature" style="font-weight:800;min-width:205px;">
            ▶️ เล่นแอนิเมชันท่าไม้ตาย
          </button>
          <div style="display:flex;gap:4px;align-items:center;">
            <span style="font-size:0.75rem;color:#94a3b8;">ความเร็ว:</span>
            ${([1, 2, 3] as const)
              .map(
                (sp) => `
              <button type="button" class="btn btn-xs ${testerState.speedDiv === sp ? 'btn-primary' : 'btn-outline-secondary'}" data-vfx-speed="${sp}">${sp}x</button>
            `
              )
              .join('')}
          </div>
          <div style="display:flex;gap:4px;align-items:center;">
            <span style="font-size:0.75rem;color:#94a3b8;">ศัตรู:</span>
            <button type="button" class="btn btn-xs ${testerState.targetCount === 3 ? 'btn-primary' : 'btn-outline-secondary'}" data-vfx-targets="3">3 ตัว (3v3)</button>
            <button type="button" class="btn btn-xs ${testerState.targetCount === 1 ? 'btn-primary' : 'btn-outline-secondary'}" data-vfx-targets="1">1 ตัว (1v1)</button>
          </div>
          <button type="button" class="btn btn-xs ${testerState.enableSfx ? 'btn-primary' : 'btn-outline-secondary'}" id="btn-vfx-toggle-sfx">
            ${testerState.enableSfx ? '🔊 เสียงเปิด' : '🔇 ปิดเสียง'}
          </button>
        </div>

        <!-- เวทีจำลองสนามรบ (ใช้ arenaCanvas ตัวจริง 100%) -->
        <div
          id="admin-vfx-preview-stage"
          class="arena-stage"
          style="position:relative;width:100%;height:370px;border-radius:16px;overflow:hidden;background:radial-gradient(ellipse at 50% 35%, #1e293b 0%, #0f172a 68%, #020617 100%);border:2px solid rgba(245,158,11,0.35);display:flex;align-items:center;justify-content:space-between;padding:24px 36px;box-sizing:border-box;"
        >
          <!-- เส้นพื้นสนาม -->
          <div style="position:absolute;left:0;right:0;bottom:0;height:42%;background:linear-gradient(180deg, rgba(30,41,59,0.18) 0%, rgba(15,23,42,0.85) 100%);border-top:1px solid rgba(148,163,184,0.16);pointer-events:none;"></div>

          <!-- ฝั่งซ้าย: ตัวละครที่กำลังทดสอบ -->
          <div style="position:relative;z-index:2;display:flex;align-items:center;justify-content:center;width:34%;">
            <div
              id="vfx-caster-box"
              class="arena-unit-box side-player"
              style="position:relative;width:136px;height:146px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:14px;background:rgba(15,23,42,0.45);border:1px solid rgba(56,189,248,0.35);"
            >
              <div class="damage-pop-layer" style="position:absolute;inset:0;pointer-events:none;z-index:30;"></div>
              <div class="floating-layer" style="position:absolute;inset:0;pointer-events:none;z-index:31;"></div>
              ${renderUnitVisualHtml(selected.id, selected.element, selected.name, false)}
              <div style="margin-top:4px;font-size:0.74rem;font-weight:700;color:#e0f2fe;text-shadow:0 1px 3px #000;">${escapeHtml(selected.name)}</div>
            </div>
          </div>

          <!-- ฝั่งขวา: เป้าหมายจำลอง 1 หรือ 3 ตัว -->
          <div style="position:relative;z-index:2;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;width:44%;">
            <div style="display:flex;gap:14px;align-items:center;justify-content:center;flex-wrap:wrap;">
              ${dummyIds
                .map(
                  (dId, idx) => `
                <div
                  class="arena-unit-box side-enemy vfx-dummy-target"
                  data-dummy-idx="${idx}"
                  style="position:relative;width:${testerState.targetCount === 3 ? '106px' : '136px'};height:${testerState.targetCount === 3 ? '114px' : '146px'};display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:14px;background:rgba(15,23,42,0.45);border:1px solid rgba(248,113,113,0.35);transform:translateY(${testerState.targetCount === 3 ? (idx === 1 ? '-22px' : idx === 2 ? '16px' : '4px') : '0px'});"
                >
                  <div class="damage-pop-layer" style="position:absolute;inset:0;pointer-events:none;z-index:30;"></div>
                  <div class="floating-layer" style="position:absolute;inset:0;pointer-events:none;z-index:31;"></div>
                  ${renderUnitVisualHtml(dId, dummyElems[idx], dummyNames[idx], true)}
                  <div style="margin-top:2px;font-size:0.68rem;color:#fecaca;text-shadow:0 1px 3px #000;">${dummyNames[idx]}</div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>

        <!-- กล่องข้อมูลเทคนิค VFX ของตัวที่เลือก -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;padding:12px 14px;border-radius:12px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.2);font-size:0.8rem;">
          <div>
            <div style="color:#94a3b8;font-size:0.72rem;">คำอธิบายท่าไม้ตาย</div>
            <div style="color:#f8fafc;margin-top:2px;line-height:1.45;">${escapeHtml(sigDesc)}</div>
          </div>
          <div>
            <div style="color:#94a3b8;font-size:0.72rem;">ค่ากลไก &amp; VFX Profile</div>
            <div style="color:#fde68a;margin-top:2px;line-height:1.45;">
              ตัวคูณ: <strong>×${sigMult}</strong> • เป้าหมาย: <code>${sigTarget}</code><br/>
              Archetype: <code>${vfxProfile.archetype}</code> • Hits: <strong>${vfxProfile.hitCount}</strong> • Impact: <code>${vfxProfile.specialImpact || '-'}</code>
            </div>
          </div>
          <div>
            <div style="color:#94a3b8;font-size:0.72rem;">ลำดับเฟส (signature_vfx_ss / registry)</div>
            <div style="color:#93c5fd;margin-top:2px;word-break:break-word;line-height:1.45;"><code>${escapeHtml(phaseText || '-')}</code></div>
          </div>
        </div>
      </section>
    </div>
    <style>
      .vfx-test-sprite { width: 88px; height: 88px; object-fit: contain; image-rendering: pixelated; }
      .vfx-dummy-target .vfx-test-sprite { width: 74px; height: 74px; transform: scaleX(-1); }
      .vfx-test-emoji { font-size: 2.8rem; line-height: 1; }
    </style>
  `;
}

function setPreviewSpritePose(box: HTMLElement | null, pose: 'idle' | 'attack' | 'hit'): void {
  if (!box) return;
  const img = box.querySelector<HTMLImageElement>('img.vfx-test-sprite');
  if (!img) return;
  const nextSrc =
    pose === 'attack'
      ? img.dataset.attackSrc || img.dataset.idleSrc
      : pose === 'hit'
      ? img.dataset.hitSrc || img.dataset.idleSrc
      : img.dataset.idleSrc;
  if (nextSrc && img.getAttribute('src') !== nextSrc) {
    img.setAttribute('src', nextSrc);
  }
}

async function runSignaturePreviewSequence(stage: HTMLElement, playBtn: HTMLButtonElement | null): Promise<void> {
  const hero = getSelectedHero();
  const epoch = ++activePlayEpoch;
  testerState.isPlaying = true;
  if (playBtn) {
    playBtn.disabled = true;
    playBtn.textContent = '⏳ กำลังเล่นแอนิเมชัน...';
  }

  const speedDiv = testerState.speedDiv;
  const attBox = stage.querySelector<HTMLElement>('#vfx-caster-box');
  const allTargets = Array.from(stage.querySelectorAll<HTMLElement>('.vfx-dummy-target'));
  const sigName = hero.signatureName || 'ท่าไม้ตายประจำตัว';
  const sigTarget = hero.signatureEffect?.target || 'enemy';
  const sigMult = hero.customSigMult ?? (hero.rarity === 'SS' ? 3.5 : hero.rarity === 'S' ? 3.0 : 2.5);
  const isAttackAction = sigMult > 0;
  const elem = hero.element || 'neutral';
  const elemPalette = ELEMENT_CANVAS_COLORS[elem] || ELEMENT_CANVAS_COLORS.neutral;

  const isAoE = sigTarget === 'all_enemies' || sigTarget === 'front_enemies';
  const isRandomMulti = sigTarget === 'random_enemies';
  const defBoxes = isAoE || isRandomMulti ? allTargets : allTargets.slice(0, 1);
  const primaryDefBox = defBoxes[0] || null;

  const vfxProfile = classifyActionVfxProfile(
    {
      actionType: 'signature',
      actionName: sigName,
      skillElement: elem,
      damage: isAttackAction ? Math.round(900 * sigMult) : 0,
      targetScope: isAoE ? 'all_enemies' : undefined,
    },
    elem
  );
  const sigProfile = resolveHeroSignatureVfxProfile({
    heroId: hero.id,
    rarity: hero.rarity as SignatureRarity,
    element: elem,
    role: hero.role,
    isAttackAction,
  });
  const tierCfg = RARITY_VFX_TIERS[sigProfile.rarity];
  const isSsSig = sigProfile.rarity === 'SS';
  const ssVfxScale = isSsSig ? 1.85 : 1.0;
  const startMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const sampleBaseDmg = Math.max(450, Math.round(950 * sigMult));

  const playSfx = (id: Parameters<typeof audioManager.playSfx>[0], volumeScale = 0.85) => {
    if (!testerState.enableSfx) return;
    audioManager.unlockAudioContext();
    audioManager.playSfx(id, { speedRate: speedDiv, volumeScale });
  };

  const prevFilter = stage.style.filter;
  const prevTrans = stage.style.transition;

  try {
    arenaCanvas.clearAllParticles();
    arenaCanvas.resize();

    playSfx('sfx_sig_cutin', 0.9);
    triggerUltimateStageFocus(stage, {
      side: 'A',
      element: elem,
      actionName: sigName,
      durationMs: tierCfg.focusDurationMs / speedDiv,
      casterTarget: attBox,
      rarity: sigProfile.rarity,
      heroId: hero.id,
      heroName: hero.name,
      tagline: sigProfile.cutInTagline,
      accentColor: sigProfile.accentColor,
      glowColor: sigProfile.glowColor,
    });

    playHeroSignatureVfx({
      profile: sigProfile,
      element: elem,
      attBox,
      defBoxes,
      allyBoxes: attBox ? [attBox] : [],
      speedDiv,
    });

    await delay(tierCfg.windupMs / speedDiv);
    if (epoch !== activePlayEpoch) return;

    setPreviewSpritePose(attBox, 'attack');

    const popDamage = (
      box: HTMLElement | null,
      val: number,
      hitIndex?: number,
      totalHits?: number,
      isCrit = false
    ) => {
      if (!box) return;
      setPreviewSpritePose(box, 'hit');
      triggerHitImpactSpark(box, isCrit ? 'crit' : 'normal', 220 / speedDiv, elem);
      spawnFloatingCombatNumber(box, {
        side: 'B',
        value: val,
        kind: isCrit ? 'crit' : 'damage',
        element: elem,
        hitIndex,
        totalHits,
      });
    };

    if (!isAttackAction) {
      if (attBox) arenaCanvas.spawnBuffParticles(attBox, 'heal');
    } else if (vfxProfile.specialImpact === 'behemoth_rockslide') {
      triggerHeavyCritShake(stage, 520 / speedDiv, 1, '#d97706');
      playSfx('sfx_hit_crit', 0.72);
      if (attBox && defBoxes.length > 0) {
        arenaCanvas.spawnBeamWave(attBox, defBoxes, {
          element: 'earth',
          kind: 'quake_fissure',
          durationMs: 560 / speedDiv,
          width: 38,
          colorOverride: vfxProfile.colorOverride,
        });
      }
      await delay(500 / speedDiv);
      if (epoch !== activePlayEpoch) return;
      for (const box of defBoxes) {
        if (attBox) {
          arenaCanvas.spawnSpecialImpact(attBox, box, {
            style: 'behemoth_rockslide',
            element: 'earth',
            durationMs: (1050 * ssVfxScale) / speedDiv,
            colorOverride: vfxProfile.colorOverride,
          });
        }
      }
      await delay(210 / speedDiv);
      const gap = Math.round(255 * (isSsSig ? 1.35 : 1));
      for (let i = 0; i < 3; i++) {
        if (epoch !== activePlayEpoch) return;
        triggerHeavyCritShake(stage, 360 / speedDiv, 1, elemPalette.glow);
        playSfx('sfx_hit_crit', 0.78);
        for (const box of defBoxes) {
          popDamage(box, Math.round(sampleBaseDmg / 3), i, 3, i === 2);
        }
        if (i < 2) await delay(gap / speedDiv);
      }
    } else if (vfxProfile.specialImpact === 'fenrir_glacial_jaws') {
      if (attBox && primaryDefBox) {
        arenaCanvas.spawnSpecialImpact(attBox, primaryDefBox, {
          style: 'fenrir_glacial_jaws',
          element: 'ice',
          durationMs: (1060 * ssVfxScale) / speedDiv,
          colorOverride: vfxProfile.colorOverride,
        });
      }
      stage.style.transition = 'filter 0.25s ease';
      stage.style.filter = 'blur(3.2px) brightness(0.92) saturate(1.15)';
      await delay(Math.round(620 * (isSsSig ? 1.35 : 1)) / speedDiv);
      stage.style.filter = prevFilter;
      if (epoch !== activePlayEpoch) return;
      triggerHeavyCritShake(stage, 480 / speedDiv, 1, elemPalette.glow);
      playSfx('sfx_hit_crit', 0.9);
      if (attBox && primaryDefBox) {
        arenaCanvas.spawnHeavyCrush(primaryDefBox, 'ice', vfxProfile.colorOverride);
      }
      popDamage(primaryDefBox, sampleBaseDmg, undefined, undefined, true);
    } else if (vfxProfile.specialImpact === 'garuda_wind_blades') {
      for (const box of defBoxes) {
        if (attBox) {
          arenaCanvas.spawnSpecialImpact(attBox, box, {
            style: 'garuda_wind_blades',
            element: 'wind',
            durationMs: (840 * ssVfxScale) / speedDiv,
            colorOverride: vfxProfile.colorOverride,
          });
        }
      }
      const gap = Math.round(215 * (isSsSig ? 1.45 : 1));
      for (let i = 0; i < 3; i++) {
        if (epoch !== activePlayEpoch) return;
        if (attBox && defBoxes.length > 0) {
          arenaCanvas.spawnProjectile(attBox, defBoxes, {
            element: 'wind',
            style: 'crescent_blade',
            durationMs: 120 / speedDiv,
            count: 1,
            isCrit: true,
            colorOverride: vfxProfile.colorOverride,
          });
        }
        playSfx(i === 2 ? 'sfx_hit_crit' : 'sfx_hit_normal', 0.8);
        if (i === 2) triggerHeavyCritShake(stage, 440 / speedDiv, 1, elemPalette.glow);
        for (const box of defBoxes) {
          popDamage(box, Math.round(sampleBaseDmg / 3), i, 3, true);
        }
        if (i < 2) await delay(gap / speedDiv);
      }
    } else if (
      vfxProfile.specialImpact === 'cerberus_black_hellfire' ||
      vfxProfile.specialImpact === 'manticore_venom_whip'
    ) {
      const isWhip = vfxProfile.specialImpact === 'manticore_venom_whip';
      const count = hero.signatureEffect?.count || 3;
      const projFlyMs = Math.round((isWhip ? 105 : 155) * (isSsSig ? 1.45 : 1));
      const projWaitMs = Math.round((isWhip ? 95 : 145) * (isSsSig ? 1.45 : 1));
      const impactDurMs = Math.round((isWhip ? 380 : 440) * ssVfxScale);
      const betweenMs = Math.round((isWhip ? 70 : 90) * (isSsSig ? 1.65 : 1));
      for (let i = 0; i < count; i++) {
        if (epoch !== activePlayEpoch) return;
        const tBox = defBoxes[Math.floor(Math.random() * defBoxes.length)] || primaryDefBox;
        if (attBox && tBox) {
          arenaCanvas.spawnProjectile(attBox, [tBox], {
            element: isWhip ? 'poison' : 'dark',
            style: isWhip ? 'poison_needle' : 'fireball',
            durationMs: projFlyMs / speedDiv,
            count: 1,
            isCrit: i === count - 1,
            colorOverride: vfxProfile.colorOverride,
          });
        }
        await delay(projWaitMs / speedDiv);
        if (epoch !== activePlayEpoch) return;
        if (attBox && tBox) {
          arenaCanvas.spawnSpecialImpact(attBox, tBox, {
            style: isWhip ? 'manticore_venom_whip' : 'cerberus_black_hellfire',
            element: isWhip ? 'poison' : 'dark',
            durationMs: impactDurMs / speedDiv,
            colorOverride: vfxProfile.colorOverride,
          });
        }
        playSfx(i === count - 1 ? 'sfx_hit_crit' : 'sfx_hit_normal', 0.85);
        if (i === count - 1) triggerHeavyCritShake(stage, 440 / speedDiv, 1, elemPalette.glow);
        popDamage(tBox, sampleBaseDmg, i, count, i === count - 1);
        if (i < count - 1) await delay(betweenMs / speedDiv);
      }
    } else if (vfxProfile.archetype === 'multi_strike') {
      const totalHits = Math.max(2, vfxProfile.hitCount || 3);
      const isNineBite = vfxProfile.specialImpact === 'hydra_nine_bite';
      const isShadowTrinity = vfxProfile.specialImpact === 'kamaitachi_shadow_trinity';
      const hitGapMs = Math.round((isShadowTrinity ? 225 : isNineBite ? 68 : 95) * (isSsSig ? 1.55 : 1));
      if (attBox && primaryDefBox && vfxProfile.specialImpact) {
        arenaCanvas.spawnSpecialImpact(attBox, primaryDefBox, {
          style: vfxProfile.specialImpact,
          element: elem,
          durationMs: ((isShadowTrinity ? 840 : isNineBite ? 860 : 420) * ssVfxScale) / speedDiv,
          colorOverride: vfxProfile.colorOverride,
        });
      }
      let rem = sampleBaseDmg;
      for (let i = 0; i < totalHits; i++) {
        if (epoch !== activePlayEpoch) return;
        const isFinal = i === totalHits - 1;
        const chunk = isFinal
          ? rem
          : isShadowTrinity
          ? Math.round(sampleBaseDmg * (1.0 / 4.3))
          : Math.max(1, Math.floor(sampleBaseDmg / totalHits));
        rem = Math.max(0, rem - chunk);
        playSfx(isFinal ? 'sfx_hit_crit' : 'sfx_hit_normal', isNineBite ? 0.62 : 0.78);
        if (isFinal) triggerHeavyCritShake(stage, 440 / speedDiv, 1, elemPalette.glow);
        popDamage(primaryDefBox, chunk, i, totalHits, isFinal);
        if (!isFinal) await delay(hitGapMs / speedDiv);
      }
    } else if (vfxProfile.archetype === 'beam_wave') {
      const beamKind = vfxProfile.renderBeamKind ?? vfxProfile.beamKind ?? 'beam';
      if (attBox && defBoxes.length > 0) {
        arenaCanvas.spawnBeamWave(attBox, defBoxes, {
          element: elem,
          kind: beamKind,
          durationMs: (420 * ssVfxScale) / speedDiv,
          width: 30,
          colorOverride: vfxProfile.colorOverride,
        });
        if (vfxProfile.specialImpact) {
          const baseDur =
            vfxProfile.specialImpact === 'basilisk_poison_swamp'
              ? 920
              : vfxProfile.specialImpact === 'thunderbird_sky_bolt'
              ? 860
              : vfxProfile.specialImpact === 'solar_diagonal_judgement'
              ? 840
              : vfxProfile.specialImpact === 'phoenix_heatwave'
              ? 820
              : vfxProfile.specialImpact === 'leviathan_mega_tsunami'
              ? 780
              : 450;
          for (const box of defBoxes) {
            arenaCanvas.spawnSpecialImpact(attBox, box, {
              style: vfxProfile.specialImpact,
              element: elem,
              durationMs: (baseDur * ssVfxScale) / speedDiv,
              colorOverride: vfxProfile.colorOverride,
            });
          }
        }
      }
      await delay(150 / speedDiv);
      if (epoch !== activePlayEpoch) return;
      triggerHeavyCritShake(stage, 460 / speedDiv, 1, elemPalette.glow);
      playSfx('sfx_hit_crit', 0.88);
      for (const box of defBoxes) popDamage(box, sampleBaseDmg, undefined, undefined, true);
    } else {
      if (attBox && defBoxes.length > 0) {
        for (const box of defBoxes) {
          if (vfxProfile.specialImpact) {
            const baseDur =
              vfxProfile.specialImpact === 'khalkotauroi_flame_fist' ||
              vfxProfile.specialImpact === 'yeti_ice_wall'
                ? 760
                : vfxProfile.specialImpact === 'xuanwu_earth_wall'
                ? 640
                : 420;
            arenaCanvas.spawnSpecialImpact(attBox, box, {
              style: vfxProfile.specialImpact,
              element: elem,
              durationMs: (baseDur * ssVfxScale) / speedDiv,
              colorOverride: vfxProfile.colorOverride,
            });
          } else {
            arenaCanvas.spawnHeavyCrush(box, elem, vfxProfile.colorOverride);
          }
        }
      }
      await delay(140 / speedDiv);
      if (epoch !== activePlayEpoch) return;
      triggerHeavyCritShake(stage, 460 / speedDiv, 1, elemPalette.glow);
      playSfx('sfx_hit_crit', 0.88);
      for (const box of defBoxes) popDamage(box, sampleBaseDmg, undefined, undefined, true);
    }

    // คงระยะเวลาเล่นรวมให้ครบ ~3 วินาทีสำหรับระดับ SS (หรือ ~1.2 วิ สำหรับระดับอื่น)
    const minTotalMs = (isSsSig ? 3000 : 1200) / speedDiv;
    const elapsed = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startMs;
    const remain = Math.round(minTotalMs - elapsed);
    if (remain > 40) {
      await delay(remain);
    }
  } finally {
    stage.style.filter = prevFilter;
    stage.style.transition = prevTrans;
    setPreviewSpritePose(attBox, 'idle');
    for (const box of allTargets) setPreviewSpritePose(box, 'idle');
    if (epoch === activePlayEpoch) {
      testerState.isPlaying = false;
      if (playBtn) {
        playBtn.disabled = false;
        playBtn.textContent = '▶️ เล่นแอนิเมชันท่าไม้ตาย';
      }
    }
  }
}

async function runSkillPreviewSequence(stage: HTMLElement, playBtn: HTMLButtonElement | null): Promise<void> {
  const sk = getSelectedSkill();
  const epoch = ++activePlayEpoch;
  testerState.isPlaying = true;
  if (playBtn) {
    playBtn.disabled = true;
    playBtn.textContent = '⏳ กำลังเล่นแอนิเมชันสกิล...';
  }

  const speedDiv = testerState.speedDiv;
  const attBox = stage.querySelector<HTMLElement>('#vfx-caster-box');
  const allTargets = Array.from(stage.querySelectorAll<HTMLElement>('.vfx-dummy-target'));
  const tier = getNormalizedSkillTier(sk);
  const dmgMult = typeof sk.damageMult === 'number' ? sk.damageMult : 0;
  const isAttackAction = dmgMult > 0;
  const elem = sk.element === 'neutral' ? (sk.branch || 'neutral') : sk.element;
  const canvasElem = sk.element || 'neutral';
  const elemPalette = ELEMENT_CANVAS_COLORS[canvasElem] || ELEMENT_CANVAS_COLORS.neutral;

  const isEnemyAoE =
    sk.targetScope === 'all_enemies' ||
    sk.targetScope === 'front_enemies' ||
    (isAttackAction && tier === 'AOE');
  const defBoxes = isEnemyAoE ? allTargets : allTargets.slice(0, 1);
  const primaryDefBox = defBoxes[0] || null;
  const sampleBaseDmg = Math.max(240, Math.round(620 * Math.max(0.8, dmgMult)));

  const vfxProfile = classifyActionVfxProfile(
    {
      actionType: 'skill',
      skillId: sk.id,
      actionName: sk.name,
      skillElement: canvasElem,
      damage: isAttackAction ? sampleBaseDmg : 0,
      targetScope: sk.targetScope,
    },
    canvasElem
  );

  const playSfx = (id: Parameters<typeof audioManager.playSfx>[0], volumeScale = 0.85) => {
    if (!testerState.enableSfx) return;
    audioManager.unlockAudioContext();
    audioManager.playSfx(id, { speedRate: speedDiv, volumeScale });
  };

  const popDamage = (
    box: HTMLElement | null,
    val: number,
    hitIndex?: number,
    totalHits?: number,
    isCrit = false
  ) => {
    if (!box) return;
    setPreviewSpritePose(box, 'hit');
    triggerHitImpactSpark(box, isCrit ? 'crit' : 'normal', 220 / speedDiv, canvasElem);
    spawnFloatingCombatNumber(box, {
      side: 'B',
      value: val,
      kind: isCrit ? 'crit' : 'damage',
      element: canvasElem,
      elemMult: 1,
      hitIndex,
      totalHits,
    });
  };

  try {
    arenaCanvas.clearAllParticles();
    arenaCanvas.resize();

    // 1. Windup cast aura + elemental skill SFX
    if (attBox) {
      arenaCanvas.spawnElementalAura(attBox, canvasElem, 420 / speedDiv);
    }
    playSfx(resolveElementSkillSfx(elem), 0.85);
    await delay(260 / speedDiv);
    if (epoch !== activePlayEpoch) return;

    setPreviewSpritePose(attBox, 'attack');

    const projStyle = vfxProfile.renderProjectileStyle ?? vfxProfile.projectileStyle;
    const beamKind = vfxProfile.renderBeamKind ?? vfxProfile.beamKind;

    if (!isAttackAction || vfxProfile.archetype === 'support_aura') {
      const isEnemyDebuffSupport =
        vfxProfile.specialImpact === 'smoke_bomb' ||
        vfxProfile.specialImpact === 'confusion_smoke_bomb_triple_debuff' ||
        vfxProfile.specialImpact === 'corrosive_miasma_triple_debuff' ||
        sk.id === 'trick_aoe' ||
        sk.id === 'poison_aoe';
      if (attBox && vfxProfile.specialImpact) {
        const impactTargets = isEnemyDebuffSupport && defBoxes.length > 0 ? defBoxes : [attBox];
        for (const tBox of impactTargets) {
          arenaCanvas.spawnSpecialImpact(attBox, tBox, {
            style: vfxProfile.specialImpact,
            element: canvasElem,
            durationMs: 620 / speedDiv,
            colorOverride: vfxProfile.colorOverride,
          });
        }
      }
      if (attBox && beamKind && defBoxes.length > 0) {
        arenaCanvas.spawnBeamWave(attBox, defBoxes, {
          element: canvasElem,
          kind: beamKind,
          durationMs: 520 / speedDiv,
          width: 24,
          colorOverride: vfxProfile.colorOverride,
        });
      }
      playSfx(isEnemyDebuffSupport ? 'sfx_debuff' : 'sfx_buff', 0.8);
      if (!isEnemyDebuffSupport && attBox) {
        spawnFloatingCombatNumber(attBox, {
          side: 'A',
          value: 480,
          kind: 'heal',
          element: canvasElem,
          elemMult: 1,
        });
      }
      await delay(640 / speedDiv);
    } else if (vfxProfile.archetype === 'projectile') {
      const flyMs = 190 / speedDiv;
      const projMultiHits = vfxProfile.hitCount > 1 ? vfxProfile.hitCount : 1;
      if (attBox && defBoxes.length > 0) {
        arenaCanvas.spawnProjectile(attBox, defBoxes, {
          element: canvasElem,
          style: projStyle,
          durationMs: flyMs,
          count: vfxProfile.projectileCount ?? 1,
          isCrit: tier === 'L',
          colorOverride: vfxProfile.colorOverride,
        });
      }
      await delay(flyMs);
      if (epoch !== activePlayEpoch) return;

      if (attBox && defBoxes.length > 0 && beamKind) {
        arenaCanvas.spawnBeamWave(attBox, defBoxes, {
          element: canvasElem,
          kind: beamKind,
          durationMs: 380 / speedDiv,
          width: tier === 'L' ? 28 : 22,
          colorOverride: vfxProfile.colorOverride,
        });
      }
      if (attBox && primaryDefBox && vfxProfile.specialImpact) {
        const impactDurMs = projMultiHits > 1 ? 560 : 400;
        arenaCanvas.spawnSpecialImpact(attBox, primaryDefBox, {
          style: vfxProfile.specialImpact,
          element: canvasElem,
          durationMs: impactDurMs / speedDiv,
          colorOverride: vfxProfile.colorOverride,
        });
      }
      if (projMultiHits > 1) {
        const hitWeights = vfxProfile.hitWeights;
        let rem = sampleBaseDmg;
        const gapMs = 145 / speedDiv;
        for (let hi = 0; hi < projMultiHits; hi++) {
          if (epoch !== activePlayEpoch) return;
          const isFinal = hi === projMultiHits - 1;
          const chunk = isFinal
            ? rem
            : hitWeights && hitWeights[hi] !== undefined
            ? Math.max(1, Math.round(sampleBaseDmg * hitWeights[hi]))
            : Math.max(1, Math.floor(sampleBaseDmg / projMultiHits));
          rem = Math.max(0, rem - chunk);
          playSfx(isFinal ? 'sfx_hit_crit' : 'sfx_hit_normal', isFinal ? 0.9 : 0.72);
          if (isFinal) triggerHeavyCritShake(stage, 360 / speedDiv, 1, elemPalette.glow);
          for (const b of defBoxes) {
            popDamage(b, chunk, hi, projMultiHits, isFinal);
          }
          if (!isFinal) await delay(gapMs);
        }
      } else {
        playSfx('sfx_hit_normal', 0.85);
        for (const b of defBoxes) popDamage(b, sampleBaseDmg, 0, 1, false);
      }
      await delay(460 / speedDiv);
    } else if (vfxProfile.archetype === 'beam_wave') {
      const beamMultiHits = vfxProfile.hitCount > 1 ? vfxProfile.hitCount : 1;
      const beamMs = (tier === 'L' || tier === 'AOE' || beamMultiHits > 1 ? 440 : 340) / speedDiv;
      if (attBox && defBoxes.length > 0) {
        arenaCanvas.spawnBeamWave(attBox, defBoxes, {
          element: canvasElem,
          kind: beamKind,
          durationMs: beamMs,
          width: tier === 'L' || tier === 'AOE' ? 28 : 20,
          colorOverride: vfxProfile.colorOverride,
        });
        if (vfxProfile.specialImpact) {
          const impactDurMs = beamMultiHits > 1 ? 560 : 460;
          for (const b of defBoxes) {
            arenaCanvas.spawnSpecialImpact(attBox, b, {
              style: vfxProfile.specialImpact,
              element: canvasElem,
              durationMs: impactDurMs / speedDiv,
              colorOverride: vfxProfile.colorOverride,
            });
          }
        }
      }
      await delay(140 / speedDiv);
      if (epoch !== activePlayEpoch) return;
      if (beamMultiHits > 1) {
        const hitWeights = vfxProfile.hitWeights;
        let rem = sampleBaseDmg;
        const gapMs = 145 / speedDiv;
        for (let hi = 0; hi < beamMultiHits; hi++) {
          if (epoch !== activePlayEpoch) return;
          const isFinal = hi === beamMultiHits - 1;
          const chunk = isFinal
            ? rem
            : hitWeights && hitWeights[hi] !== undefined
            ? Math.max(1, Math.round(sampleBaseDmg * hitWeights[hi]))
            : Math.max(1, Math.floor(sampleBaseDmg / beamMultiHits));
          rem = Math.max(0, rem - chunk);
          playSfx(isFinal ? 'sfx_hit_crit' : 'sfx_hit_normal', isFinal ? 0.9 : 0.72);
          if (isFinal) triggerHeavyCritShake(stage, 360 / speedDiv, 1, elemPalette.glow);
          for (const b of defBoxes) popDamage(b, chunk, hi, beamMultiHits, isFinal);
          if (!isFinal) await delay(gapMs);
        }
      } else {
        playSfx(tier === 'L' || tier === 'AOE' ? 'sfx_hit_crit' : 'sfx_hit_normal', 0.88);
        if (tier === 'L' || tier === 'AOE') triggerHeavyCritShake(stage, 380 / speedDiv, 1, elemPalette.glow);
        for (const b of defBoxes) popDamage(b, sampleBaseDmg, 0, 1, tier === 'L');
      }
      await delay(460 / speedDiv);
    } else if (vfxProfile.archetype === 'multi_strike') {
      const totalHits = Math.max(2, vfxProfile.hitCount || 2);
      const hitWeights = vfxProfile.hitWeights;
      let rem = sampleBaseDmg;
      const angles = [-35, 35, -15, 25, 0];
      if (attBox && primaryDefBox && vfxProfile.specialImpact) {
        arenaCanvas.spawnSpecialImpact(attBox, primaryDefBox, {
          style: vfxProfile.specialImpact,
          element: canvasElem,
          durationMs: (320 + totalHits * 115) / speedDiv,
          colorOverride: vfxProfile.colorOverride,
        });
      }
      if (attBox && defBoxes.length > 0 && beamKind) {
        arenaCanvas.spawnBeamWave(attBox, defBoxes, {
          element: canvasElem,
          kind: beamKind,
          durationMs: 360 / speedDiv,
          colorOverride: vfxProfile.colorOverride,
        });
      }
      for (let hi = 0; hi < totalHits; hi++) {
        if (epoch !== activePlayEpoch) return;
        const isFinal = hi === totalHits - 1;
        const chunk = isFinal
          ? rem
          : hitWeights && hitWeights[hi] !== undefined
          ? Math.max(1, Math.round(sampleBaseDmg * hitWeights[hi]))
          : Math.max(1, Math.floor(sampleBaseDmg / totalHits));
        rem = Math.max(0, rem - chunk);
        if (attBox && primaryDefBox) {
          if (projStyle) {
            arenaCanvas.spawnProjectile(attBox, defBoxes, {
              element: canvasElem,
              style: projStyle,
              durationMs: 110 / speedDiv,
              count: 1,
              isCrit: isFinal,
              colorOverride: vfxProfile.colorOverride,
            });
          }
          arenaCanvas.spawnSlashBurst(attBox, primaryDefBox, {
            isCrit: isFinal,
            isSpecial: true,
            element: canvasElem,
            angleDeg: angles[hi % angles.length],
            scale: isFinal ? 1.15 : 0.85,
            colorOverride: vfxProfile.colorOverride,
          });
        }
        playSfx(isFinal ? 'sfx_hit_crit' : 'sfx_hit_normal', isFinal ? 0.9 : 0.72);
        if (isFinal) triggerHeavyCritShake(stage, 360 / speedDiv, 1, elemPalette.glow);
        for (const b of defBoxes) popDamage(b, chunk, hi, totalHits, isFinal);
        if (!isFinal) await delay(145 / speedDiv);
      }
      await delay(420 / speedDiv);
    } else {
      // heavy_impact or melee_rush
      const meleeMultiHits = vfxProfile.hitCount > 1 ? vfxProfile.hitCount : 1;
      if (attBox && defBoxes.length > 0 && beamKind) {
        arenaCanvas.spawnBeamWave(attBox, defBoxes, {
          element: canvasElem,
          kind: beamKind,
          durationMs: (meleeMultiHits > 1 ? 460 : 420) / speedDiv,
          width: 26,
          colorOverride: vfxProfile.colorOverride,
        });
      }
      if (attBox && primaryDefBox) {
        if (vfxProfile.specialImpact) {
          arenaCanvas.spawnSpecialImpact(attBox, primaryDefBox, {
            style: vfxProfile.specialImpact,
            element: canvasElem,
            durationMs: (meleeMultiHits > 1 ? 560 : 440) / speedDiv,
            colorOverride: vfxProfile.colorOverride,
          });
        } else {
          arenaCanvas.spawnSlashBurst(attBox, primaryDefBox, {
            isCrit: vfxProfile.archetype === 'heavy_impact',
            isSpecial: true,
            element: canvasElem,
            colorOverride: vfxProfile.colorOverride,
          });
        }
      }
      if (meleeMultiHits > 1) {
        const hitWeights = vfxProfile.hitWeights;
        let rem = sampleBaseDmg;
        const gapMs = 145 / speedDiv;
        for (let hi = 0; hi < meleeMultiHits; hi++) {
          if (epoch !== activePlayEpoch) return;
          const isFinal = hi === meleeMultiHits - 1;
          const chunk = isFinal
            ? rem
            : hitWeights && hitWeights[hi] !== undefined
            ? Math.max(1, Math.round(sampleBaseDmg * hitWeights[hi]))
            : Math.max(1, Math.floor(sampleBaseDmg / meleeMultiHits));
          rem = Math.max(0, rem - chunk);
          playSfx(isFinal ? 'sfx_hit_crit' : 'sfx_hit_normal', isFinal ? 0.9 : 0.72);
          if (isFinal) triggerHeavyCritShake(stage, 400 / speedDiv, 1, elemPalette.glow);
          for (const b of defBoxes) popDamage(b, chunk, hi, meleeMultiHits, isFinal);
          if (!isFinal) await delay(gapMs);
        }
      } else {
        playSfx(vfxProfile.archetype === 'heavy_impact' ? 'sfx_hit_crit' : 'sfx_hit_normal', 0.88);
        if (vfxProfile.archetype === 'heavy_impact') {
          triggerHeavyCritShake(stage, 400 / speedDiv, 1, elemPalette.glow);
        }
        for (const b of defBoxes) popDamage(b, sampleBaseDmg, 0, 1, vfxProfile.archetype === 'heavy_impact');
      }
      await delay(460 / speedDiv);
    }
  } finally {
    if (epoch === activePlayEpoch) {
      setPreviewSpritePose(attBox, 'idle');
      for (const t of allTargets) setPreviewSpritePose(t, 'idle');
      testerState.isPlaying = false;
      if (playBtn) {
        playBtn.disabled = false;
        playBtn.textContent = '▶️ เล่นแอนิเมชันสกิล';
      }
    }
  }
}

export function bindAdminVfxTesterEvents(container: HTMLElement, onRerender: () => void): void {
  const stage = container.querySelector<HTMLElement>('#admin-vfx-preview-stage');
  if (stage) {
    arenaCanvas.init(stage);
    arenaCanvas.start();
    window.setTimeout(() => arenaCanvas.resize(), 30);
  }

  container.querySelectorAll<HTMLButtonElement>('[data-vfx-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.vfxMode as VfxTesterState['testerMode'];
      if (m === 'signature' || m === 'skill') {
        activePlayEpoch++;
        testerState.isPlaying = false;
        testerState.testerMode = m;
        onRerender();
      }
    });
  });

  const playBtn = container.querySelector<HTMLButtonElement>('#btn-vfx-play-signature');
  playBtn?.addEventListener('click', () => {
    if (!stage || testerState.isPlaying) return;
    void runSignaturePreviewSequence(stage, playBtn);
  });

  const playSkillBtn = container.querySelector<HTMLButtonElement>('#btn-vfx-play-skill');
  playSkillBtn?.addEventListener('click', () => {
    if (!stage || testerState.isPlaying) return;
    void runSkillPreviewSequence(stage, playSkillBtn);
  });

  const skillSearchInput = container.querySelector<HTMLInputElement>('#vfx-skill-search');
  skillSearchInput?.addEventListener('input', () => {
    testerState.skillSearchQuery = skillSearchInput.value;
    const prevSelStart = skillSearchInput.selectionStart;
    onRerender();
    const nextInput = document.getElementById('vfx-skill-search') as HTMLInputElement | null;
    if (nextInput) {
      nextInput.focus();
      if (prevSelStart !== null) nextInput.setSelectionRange(prevSelStart, prevSelStart);
    }
  });

  container.querySelectorAll<HTMLButtonElement>('[data-vfx-skill-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = btn.dataset.vfxSkillTier as VfxTesterState['skillTierFilter'];
      testerState.skillTierFilter = t;
      const list = getFilteredSkills();
      if (list.length > 0 && !list.some((s) => s.id === testerState.selectedSkillId)) {
        testerState.selectedSkillId = list[0].id;
      }
      onRerender();
    });
  });

  container.querySelector<HTMLSelectElement>('#vfx-skill-group-filter')?.addEventListener('change', (e) => {
    testerState.skillGroupFilter = (e.target as HTMLSelectElement).value;
    const list = getFilteredSkills();
    if (list.length > 0 && !list.some((s) => s.id === testerState.selectedSkillId)) {
      testerState.selectedSkillId = list[0].id;
    }
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-vfx-skill-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.vfxSkillId;
      if (!id) return;
      activePlayEpoch++;
      testerState.isPlaying = false;
      testerState.selectedSkillId = id;
      onRerender();
    });
  });

  const stepSkill = (delta: number) => {
    const list = getFilteredSkills();
    if (list.length === 0) return;
    const curIdx = list.findIndex((s) => s.id === testerState.selectedSkillId);
    const nextIdx = (curIdx < 0 ? 0 : curIdx + delta + list.length) % list.length;
    activePlayEpoch++;
    testerState.isPlaying = false;
    testerState.selectedSkillId = list[nextIdx].id;
    onRerender();
  };

  container.querySelector('#btn-vfx-prev-skill')?.addEventListener('click', () => stepSkill(-1));
  container.querySelector('#btn-vfx-next-skill')?.addEventListener('click', () => stepSkill(1));

  const searchInput = container.querySelector<HTMLInputElement>('#vfx-hero-search');
  searchInput?.addEventListener('input', () => {
    testerState.searchQuery = searchInput.value;
    const prevSelStart = searchInput.selectionStart;
    onRerender();
    const nextInput = document.getElementById('vfx-hero-search') as HTMLInputElement | null;
    if (nextInput) {
      nextInput.focus();
      if (prevSelStart !== null) nextInput.setSelectionRange(prevSelStart, prevSelStart);
    }
  });

  container.querySelectorAll<HTMLButtonElement>('[data-vfx-rarity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = btn.dataset.vfxRarity as VfxTesterState['rarityFilter'];
      testerState.rarityFilter = r;
      const list = getFilteredHeroes();
      if (list.length > 0 && !list.some((h) => h.id === testerState.selectedHeroId)) {
        testerState.selectedHeroId = list[0].id;
      }
      onRerender();
    });
  });

  container.querySelector<HTMLSelectElement>('#vfx-role-filter')?.addEventListener('change', (e) => {
    testerState.roleFilter = (e.target as HTMLSelectElement).value;
    const list = getFilteredHeroes();
    if (list.length > 0 && !list.some((h) => h.id === testerState.selectedHeroId)) {
      testerState.selectedHeroId = list[0].id;
    }
    onRerender();
  });

  container.querySelector<HTMLSelectElement>('#vfx-elem-filter')?.addEventListener('change', (e) => {
    testerState.elementFilter = (e.target as HTMLSelectElement).value;
    const list = getFilteredHeroes();
    if (list.length > 0 && !list.some((h) => h.id === testerState.selectedHeroId)) {
      testerState.selectedHeroId = list[0].id;
    }
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-vfx-hero-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.vfxHeroId;
      if (!id) return;
      activePlayEpoch++;
      testerState.isPlaying = false;
      testerState.selectedHeroId = id;
      onRerender();
    });
  });

  const stepHero = (delta: number) => {
    const list = getFilteredHeroes();
    if (list.length === 0) return;
    const curIdx = list.findIndex((h) => h.id === testerState.selectedHeroId);
    const nextIdx = (curIdx < 0 ? 0 : curIdx + delta + list.length) % list.length;
    activePlayEpoch++;
    testerState.isPlaying = false;
    testerState.selectedHeroId = list[nextIdx].id;
    onRerender();
  };

  container.querySelector('#btn-vfx-prev-hero')?.addEventListener('click', () => stepHero(-1));
  container.querySelector('#btn-vfx-next-hero')?.addEventListener('click', () => stepHero(1));

  container.querySelectorAll<HTMLButtonElement>('[data-vfx-speed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sp = Number(btn.dataset.vfxSpeed);
      if (sp === 1 || sp === 2 || sp === 3) {
        testerState.speedDiv = sp;
        onRerender();
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-vfx-targets]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tc = Number(btn.dataset.vfxTargets);
      if (tc === 1 || tc === 3) {
        testerState.targetCount = tc;
        onRerender();
      }
    });
  });

  container.querySelector('#btn-vfx-toggle-sfx')?.addEventListener('click', () => {
    testerState.enableSfx = !testerState.enableSfx;
    onRerender();
  });
}
