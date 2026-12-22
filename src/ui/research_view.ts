/**
 * Monster Research Lab View UI Component (🔬 ห้องวิจัยมอนสเตอร์)
 *
 * UX/UI Redesign:
 * - เมนูหลัก 4 หมวดวิจัยอยู่ด้านซ้ายมือของจออย่างเป็นระเบียบ (วิจัยสายพันธุ์ / วิจัยนิสัย / วิจัยเชิงสำรวจ / วิจัยศักยภาพ)
 * - พื้นที่ด้านขวาแสดงรายละเอียดแบบโปร่ง สบายตา: แถบห้องวิจัย 3 ช่อง + การ์ดเป้าหมาย + แผงโอกาสสำเร็จ + ช่องใส่ไอเท็มขอบเส้นประพร้อมไอคอน +
 * - หน้าต่างเลือกไอเท็มวิจัยแสดงเฉพาะไอเท็มที่มีอยู่ในคลังจริงเท่านั้น (ไม่มีไม่ต้องแสดงขึ้นมา)
 */

import heroesData from '../data/heroes.json';
import elementsData from '../data/elements.json';
import { saveManager, MAX_HERO_LEVEL, MAX_HERO_REBIRTH, getHeroMaxLevel, getHeroRebirthRequiredLevel, type ResearchProjectId } from '../engine/save_manager';
import { codexManager } from '../engine/codex_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';
import {
  researchManager,
  RESEARCH_PROJECTS,
  RESEARCH_LEVEL_CONFIG,
  RESEARCH_MAX_SLOTS,
  PET_RESEARCH_TRACK_CONFIG,
  REBIRTH_TIER_CONFIG,
  type PetResearchTrackMode,
  type ResearchClaimRewards,
} from '../engine/research_manager';
import {
  getResearchItemDef,
  type ResearchItemId,
} from '../engine/research_items';
import {
  getPetNatureDef,
  formatScaledNatureLines,
  renderNatureBadgeHtml,
} from '../engine/pet_nature';
import { getPetSpriteSet } from './pet_sprites';
import { showToast } from './toast';
import { captureCoreTabScrollSnapshot, restoreCoreTabScrollSnapshot } from './scroll_lock';
import { openFeatureGuideModal } from './feature_guide_modal';

const ALL_HEROES: any[] = (heroesData as any).heroes;
const HERO_MAP = new Map<string, any>(ALL_HEROES.map((h) => [h.id, h]));
const ELEMENT_MAP = new Map<string, { id: string; name: string; icon: string }>(
  (elementsData as any).elements.map((e: any) => [e.id, e])
);

type ResearchMenuTab = 'species' | 'nature' | 'expedition' | 'potential' | 'rebirth';
type NatureSubMode = 'nature_deep' | 'nature_reroll';
type ItemPickerSlotKind = 'cert' | 'shield' | 'boost' | null;

let activeMenuTab: ResearchMenuTab = 'nature';
let activeNatureSubMode: NatureSubMode = 'nature_deep';
let selectedTargetHeroId: string | null = null;
let selectedLabSlotIndex: number = 0;
let selectedProjectId: ResearchProjectId = 'standard';
let selectedResearcherId: string | null = null;

// ช่องใส่ไอเท็มขอบเส้นประ (ใส่เมื่อผู้เล่นคลิกเลือกจากคลังที่มีจริง)
let slottedCertId: ResearchItemId | null = null;
let slottedShield: boolean = false;
let slottedBoost: boolean = false;

// Modals
let isTargetPickerOpen: boolean = false;
let isResearcherModalOpen: boolean = false;
let activeItemPickerSlot: ItemPickerSlotKind = null;
let targetSearchText: string = '';

type ResearchSummaryTone = 'success' | 'info' | 'warn' | 'danger';
interface ResearchSummaryEntry {
  heroId?: string;
  heroName: string;
  badgeText: string;
  tone: ResearchSummaryTone;
  headline: string;
  detailRows: Array<{ label: string; value: string; accent?: ResearchSummaryTone }>;
  bonusChips?: string[];
}
interface ResearchSummaryModalData {
  title: string;
  subtitle?: string;
  tone: ResearchSummaryTone;
  entries: ResearchSummaryEntry[];
}
let activeSummaryModal: ResearchSummaryModalData | null = null;

function buildSummaryEntryFromRewards(rewards: ResearchClaimRewards): ResearchSummaryEntry {
  const up = rewards.upgradeOutcome;
  if (up) {
    const cfg = PET_RESEARCH_TRACK_CONFIG[up.mode];
    const badgeText = cfg?.shortLabel || cfg?.label || up.mode;
    const rows: Array<{ label: string; value: string; accent?: ResearchSummaryTone }> = [];
    const bonusChips: string[] = [];

    if (up.outcome === 'success') {
      if (up.mode === 'rebirth') {
        const ownedHero = saveManager.getData().ownedHeroes[rewards.targetHeroId];
        const nextMaxLv = getHeroMaxLevel(up.newLevel ?? 1, ownedHero?.stars || 1);
        rows.push({ label: 'ขั้นจุติ', value: `✦${up.oldLevel ?? 0} → ✦${up.newLevel ?? 1}`, accent: 'success' });
        rows.push({ label: 'เพดานเลเวล', value: `Lv.${nextMaxLv}` });
        rows.push({ label: 'เลเวลปัจจุบัน', value: 'เริ่มต้นที่ Lv.1' });
        return {
          heroId: rewards.targetHeroId,
          heroName: rewards.targetHeroName,
          badgeText,
          tone: 'success',
          headline: `จุติกำเนิดใหม่สำเร็จ (✦${up.newLevel ?? 1})`,
          detailRows: rows,
          bonusChips: ['+45 EXP นักวิจัย'],
        };
      }
      if (up.mode === 'nature_reroll' && up.newNatureId) {
        const oldDef = up.oldNatureId ? getPetNatureDef(up.oldNatureId) : null;
        const newDef = getPetNatureDef(up.newNatureId);
        if (oldDef) rows.push({ label: 'นิสัยเดิม', value: `${oldDef.icon} ${oldDef.name}` });
        rows.push({ label: 'นิสัยใหม่', value: `${newDef.icon} ${newDef.name}`, accent: 'success' });
        rows.push({ label: 'จุดเด่น', value: `+ ${newDef.upsideText}`, accent: 'success' });
        rows.push({ label: 'จุดด้อย', value: `- ${newDef.downsideText}`, accent: 'warn' });
        return {
          heroId: rewards.targetHeroId,
          heroName: rewards.targetHeroName,
          badgeText,
          tone: 'success',
          headline: `เปลี่ยนนิสัยเป็น ${newDef.icon} ${newDef.name}`,
          detailRows: rows,
          bonusChips: ['+45 EXP นักวิจัย'],
        };
      }
      rows.push({ label: 'ระดับ', value: `Lv.${up.oldLevel ?? 1} → Lv.${up.newLevel ?? 2}`, accent: 'success' });
      if (up.mode === 'ability_potential') {
        rows.push({ label: 'ศักยภาพ Ability', value: `+${(up.newLevel ?? 1) * 6}%`, accent: 'success' });
      }
      return {
        heroId: rewards.targetHeroId,
        heroName: rewards.targetHeroName,
        badgeText,
        tone: 'success',
        headline: `${cfg.label}สำเร็จ`,
        detailRows: rows,
        bonusChips: ['+45 EXP นักวิจัย'],
      };
    }

    if (up.outcome === 'fail_protected') {
      rows.push({ label: 'ระดับปัจจุบัน', value: `คงเดิมที่ Lv.${up.newLevel ?? up.oldLevel ?? 1}`, accent: 'info' });
      bonusChips.push('🛡️ บัตรประกันทำงาน (80%)');
      return {
        heroId: rewards.targetHeroId,
        heroName: rewards.targetHeroName,
        badgeText,
        tone: 'info',
        headline: 'ล้มเหลว แต่ป้องกันการลดระดับได้',
        detailRows: rows,
        bonusChips,
      };
    }

    if (up.outcome === 'fail_downgrade') {
      rows.push({ label: 'ระดับ', value: `Lv.${up.oldLevel ?? 2} → Lv.${up.newLevel ?? 1}`, accent: 'danger' });
      return {
        heroId: rewards.targetHeroId,
        heroName: rewards.targetHeroName,
        badgeText,
        tone: 'danger',
        headline: 'วิจัยล้มเหลว (ลดระดับลง)',
        detailRows: rows,
      };
    }

    // fail_stay
    rows.push({
      label: 'ผลลัพธ์',
      value: up.mode === 'nature_reroll' ? 'นิสัยยังคงเดิม' : `ระดับคงเดิม (Lv.${up.newLevel ?? up.oldLevel ?? 1})`,
      accent: 'warn',
    });
    return {
      heroId: rewards.targetHeroId,
      heroName: rewards.targetHeroName,
      badgeText,
      tone: 'warn',
      headline: 'วิจัยไม่สำเร็จในรอบนี้',
      detailRows: rows,
    };
  }

  // Species Research (RP)
  const rows: Array<{ label: string; value: string; accent?: ResearchSummaryTone }> = [
    { label: 'แต้มวิจัยที่ได้', value: `+${rewards.rpGained.toLocaleString()} RP`, accent: 'success' },
    { label: 'ความคืบหน้าสะสม', value: `${rewards.newRp.toLocaleString()} RP • Lv.${rewards.newLevel}${rewards.leveledUp ? ' (เลื่อนระดับ!)' : ''}`, accent: rewards.leveledUp ? 'success' : undefined },
  ];
  const bonusChips: string[] = [];
  if (rewards.eurekaTriggered && rewards.eurekaText) {
    bonusChips.push(`🌟 ค้นพบพิเศษ: ${rewards.eurekaText}`);
  }
  return {
    heroId: rewards.targetHeroId,
    heroName: rewards.targetHeroName,
    badgeText: 'วิจัยสายพันธุ์',
    tone: 'success',
    headline: rewards.leveledUp ? `เลื่อนเป็นระดับวิจัย Lv.${rewards.newLevel}!` : `ได้รับ +${rewards.rpGained.toLocaleString()} RP`,
    detailRows: rows,
    bonusChips: bonusChips.length > 0 ? bonusChips : undefined,
  };
}

function renderResearchSummaryModalHtml(): string {
  if (!activeSummaryModal) return '';
  const data = activeSummaryModal;
  const toneIcon =
    data.tone === 'success' ? '✨'
      : data.tone === 'danger' ? '📉'
        : data.tone === 'warn' ? '⚠️'
          : '🛡️';

  const entriesHtml = data.entries.map((entry) => {
    const avatarHtml = entry.heroId
      ? `<span class="res-sum-avatar">${renderPetAvatar(entry.heroId, 'res-sum-avatar-img')}</span>`
      : '';
    const rowsHtml = entry.detailRows.map((row) => `
      <div class="res-sum-row">
        <span class="res-sum-row-label">${escapeHtml(row.label)}</span>
        <span class="res-sum-row-val${row.accent ? ` is-${row.accent}` : ''}">${escapeHtml(row.value)}</span>
      </div>
    `).join('');
    const chipsHtml = entry.bonusChips && entry.bonusChips.length > 0
      ? `<div class="res-sum-chips">${entry.bonusChips.map((c) => `<span class="res-sum-chip">${escapeHtml(c)}</span>`).join('')}</div>`
      : '';
    return `
      <article class="res-sum-entry is-${entry.tone}">
        <div class="res-sum-entry-head">
          ${avatarHtml}
          <div class="res-sum-entry-title">
            <div class="res-sum-entry-meta">
              <span class="res-sum-hero">${escapeHtml(entry.heroName)}</span>
              <span class="res-sum-badge is-${entry.tone}">${escapeHtml(entry.badgeText)}</span>
            </div>
            <div class="res-sum-headline">${escapeHtml(entry.headline)}</div>
          </div>
        </div>
        ${rowsHtml ? `<div class="res-sum-rows">${rowsHtml}</div>` : ''}
        ${chipsHtml}
      </article>
    `;
  }).join('');

  return `
    <div class="res-modal-backdrop res-summary-backdrop" id="res-summary-modal-backdrop" role="dialog" aria-modal="true" aria-label="${escapeHtml(data.title)}">
      <div class="res-summary-card is-${data.tone}">
        <div class="res-summary-head">
          <div class="res-summary-title-group">
            <span class="res-summary-icon" aria-hidden="true">${toneIcon}</span>
            <div>
              <h3>${escapeHtml(data.title)}</h3>
              ${data.subtitle ? `<p>${escapeHtml(data.subtitle)}</p>` : ''}
            </div>
          </div>
          <button type="button" class="res-modal-close" id="btn-res-summary-close" aria-label="ปิดหน้าต่าง">✕</button>
        </div>
        <div class="res-summary-body">
          ${entriesHtml}
        </div>
        <div class="res-summary-foot">
          <button type="button" class="btn btn-gold res-summary-ok-btn" id="btn-res-summary-ok">ตกลง</button>
        </div>
      </div>
    </div>
  `;
}

function escapeHtml(text: string): string {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatResearchDurationMs(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderPetAvatar(heroId: string, cls = 'res-pet-img'): string {
  const meta = HERO_MAP.get(heroId);
  const sp = getPetSpriteSet(heroId);
  if (sp?.idle) {
    return `<img src="${sp.idle}" class="${cls}" alt="${escapeHtml(meta?.name || heroId)}" />`;
  }
  const el = ELEMENT_MAP.get(meta?.element || 'fire');
  return `<span class="res-pet-emoji">${el?.icon || '🐾'}</span>`;
}

function getCurrentTrackMode(): PetResearchTrackMode {
  if (activeMenuTab === 'nature') return activeNatureSubMode;
  if (activeMenuTab === 'expedition') return 'expedition_mastery';
  if (activeMenuTab === 'rebirth') return 'rebirth';
  return 'ability_potential';
}

function getSlotModeLabel(mode?: string): string {
  if (mode === 'nature_reroll') return '🔄 ปรับพฤติกรรม';
  if (mode === 'nature_deep') return '🧬 นิสัยเชิงลึก';
  if (mode === 'expedition_mastery') return '🧭 วิจัยสำรวจ';
  if (mode === 'ability_potential') return '⚡ วิจัยศักยภาพ';
  if (mode === 'rebirth') return '🔥 กำเนิดใหม่';
  if (mode === 'nature') return '🧬 ปรับนิสัย';
  return '📖 วิจัยสายพันธุ์';
}

function getSelectableTargets(now: Date): Array<{
  hero: any;
  owned: boolean;
  level: number;
  speciesLv: number;
  speciesMaxLv: 2 | 5;
  rp: number;
  hasClaimable: boolean;
}> {
  const save = saveManager.getData();
  const prog = researchManager.ensureReset(now);
  const out: Array<{
    hero: any;
    owned: boolean;
    level: number;
    speciesLv: number;
    speciesMaxLv: 2 | 5;
    rp: number;
    hasClaimable: boolean;
  }> = [];

  for (const hero of ALL_HEROES) {
    const ownedData = save.ownedHeroes[hero.id];
    const disc = codexManager.getHeroDiscoveryState(hero.id, save);
    if (activeMenuTab === 'species') {
      if (disc === 'unknown') continue;
    } else {
      if (!ownedData) continue;
    }
    const rec = prog.species[hero.id] || { rp: 0, level: 0, claimedLevels: [] };
    const speciesLv = researchManager.computeSpeciesLevel(hero.id, rec.rp);
    const speciesMaxLv: 2 | 5 = disc === 'captured' ? 5 : 2;
    const hasClaimable = RESEARCH_LEVEL_CONFIG.some(
      (c) => c.level <= speciesLv && !rec.claimedLevels.includes(c.level)
    );
    out.push({
      hero,
      owned: Boolean(ownedData),
      level: ownedData?.level || 1,
      speciesLv,
      speciesMaxLv,
      rp: rec.rp,
      hasClaimable,
    });
  }

  out.sort((a, b) => {
    if (activeMenuTab === 'species') {
      if (a.hasClaimable !== b.hasClaimable) return a.hasClaimable ? -1 : 1;
      if (b.rp !== a.rp) return b.rp - a.rp;
    }
    if (a.owned !== b.owned) return a.owned ? -1 : 1;
    if (b.level !== a.level) return b.level - a.level;
    return a.hero.name.localeCompare(b.hero.name, 'th');
  });
  return out;
}

function sanitizeSlottedItems(mode: PetResearchTrackMode, canDowngrade: boolean): void {
  const reqCert = PET_RESEARCH_TRACK_CONFIG[mode].requiredItemId;
  if (slottedCertId && (slottedCertId !== reqCert || saveManager.getResearchItemCount(slottedCertId) <= 0)) {
    slottedCertId = null;
  }
  if (slottedShield && (!canDowngrade || saveManager.getResearchItemCount('ins_failure_shield') <= 0)) {
    slottedShield = false;
  }
  if (slottedBoost && saveManager.getResearchItemCount('ins_curriculum_boost') <= 0) {
    slottedBoost = false;
  }
}

function renderTargetPickerModalHtml(now: Date): string {
  if (!isTargetPickerOpen) return '';
  const targets = getSelectableTargets(now);
  const q = targetSearchText.trim().toLowerCase();
  const filtered = targets.filter((t) => {
    if (!q) return true;
    const elName = ELEMENT_MAP.get(t.hero.element)?.name || '';
    return (
      String(t.hero.name || '').toLowerCase().includes(q) ||
      String(t.hero.id || '').toLowerCase().includes(q) ||
      elName.toLowerCase().includes(q)
    );
  });

  const cardsHtml =
    filtered.length === 0
      ? '<div class="res-empty-note">ไม่พบสัตว์เลี้ยงที่ตรงคำค้นหา</div>'
      : filtered
          .map((t) => {
            const el = ELEMENT_MAP.get(t.hero.element);
            const isSel = selectedTargetHeroId === t.hero.id;
            const inActiveRebirth =
              activeMenuTab === 'rebirth' &&
              researchManager.isHeroInActiveRebirthResearch(t.hero.id, now);
            let subInfo = '';
            if (activeMenuTab === 'species') {
              subInfo = `📖 วิจัย Lv.${t.speciesLv}/${t.speciesMaxLv} • ${t.owned ? 'ครอบครอง' : 'เคยพบ'}${t.hasClaimable ? ' • 🎁 รอรับ' : ''}`;
            } else if (activeMenuTab === 'nature') {
              const natDef = getPetNatureDef(saveManager.getHeroNature(t.hero.id));
              const natLv = saveManager.getHeroNatureLevel(t.hero.id);
              subInfo = `${natDef.icon} ${natDef.name} Lv.${natLv}/5`;
            } else if (activeMenuTab === 'expedition') {
              const expLv = saveManager.getHeroExpeditionLevel(t.hero.id);
              subInfo = `🧭 สำรวจ Lv.${expLv}/5 • โบนัส +${expLv * 5}%`;
            } else if (activeMenuTab === 'rebirth') {
              const rbCount = saveManager.getHeroRebirthCount(t.hero.id);
              const heroStars = saveManager.getData().ownedHeroes[t.hero.id]?.stars || 1;
              subInfo = inActiveRebirth
                ? '🔒 กำลังวิจัยกำเนิดใหม่อยู่แล้ว'
                : `🔥 จุติ ✦${rbCount}/${MAX_HERO_REBIRTH} • ★${heroStars}`;
            } else {
              const abLv = saveManager.getHeroAbilityLevel(t.hero.id);
              subInfo = `⚡ ศักยภาพ Lv.${abLv}/5 (+${abLv * 6}%)`;
            }
            return `
              <button
                type="button"
                class="res-modal-pet-card${isSel ? ' is-picked' : ''}${inActiveRebirth ? ' is-busy' : ''}"
                data-res-pick-target="${t.hero.id}"
                ${inActiveRebirth ? 'disabled title="สัตว์เลี้ยงตัวนี้กำลังวิจัยการกำเนิดใหม่อยู่แล้ว"' : ''}
              >
                <span class="res-modal-pet-av">${renderPetAvatar(t.hero.id, 'res-modal-pet-img')}</span>
                <span class="res-modal-pet-info">
                  <strong>${escapeHtml(t.hero.name)}</strong>
                  <span class="res-modal-pet-meta">${el?.icon || ''} ${t.hero.rarity} • Lv.${t.level}</span>
                  <span class="res-modal-pet-state ${inActiveRebirth ? 'is-busy' : 'is-match'}">${subInfo}</span>
                </span>
                <span class="res-modal-pet-mark">${inActiveRebirth ? '🔒' : isSel ? '✓' : '+'}</span>
              </button>
            `;
          })
          .join('');

  return `
    <div class="res-modal-backdrop" id="res-target-modal-backdrop" role="dialog" aria-modal="true" aria-label="เลือกสัตว์เลี้ยงเป้าหมาย">
      <div class="res-modal-card">
        <div class="res-modal-head">
          <div>
            <h3>🐾 เลือกสัตว์เลี้ยงเป้าหมาย</h3>
            <p class="res-modal-sub">เลือกสัตว์เลี้ยงที่ต้องการนำเข้าโครงการวิจัย</p>
          </div>
          <button type="button" class="res-modal-close" id="btn-res-target-close" aria-label="ปิดหน้าต่าง">✕</button>
        </div>
        <div class="res-modal-search-bar">
          <input
            type="text"
            class="res-search-input"
            id="input-res-target-search"
            placeholder="🔍 ค้นหาชื่อสัตว์เลี้ยง หรือธาตุ..."
            value="${escapeHtml(targetSearchText)}"
          />
        </div>
        <div class="res-modal-grid">${cardsHtml}</div>
      </div>
    </div>
  `;
}

function renderResearcherModalHtml(targetHeroId: string, busyIds: Set<string>): string {
  if (!isResearcherModalOpen) return '';
  const save = saveManager.getData();
  const targetMeta = HERO_MAP.get(targetHeroId);

  const ownedIds = Object.keys(save.ownedHeroes)
    .filter((id) => HERO_MAP.has(id))
    .sort((a, b) => {
      const aDisabled = busyIds.has(a) || a === targetHeroId ? 1 : 0;
      const bDisabled = busyIds.has(b) || b === targetHeroId ? 1 : 0;
      if (aDisabled !== bDisabled) return aDisabled - bDisabled;
      if (activeMenuTab === 'species') {
        const evA = researchManager.evaluateResearcher(targetHeroId, a, selectedProjectId);
        const evB = researchManager.evaluateResearcher(targetHeroId, b, selectedProjectId);
        if (evB.bonusRpPct !== evA.bonusRpPct) return evB.bonusRpPct - evA.bonusRpPct;
      } else {
        const bA = researchManager.evaluateMentorSuccessBonus(targetHeroId, a);
        const bB = researchManager.evaluateMentorSuccessBonus(targetHeroId, b);
        if (bB !== bA) return bB - bA;
      }
      return (save.ownedHeroes[b]?.level || 1) - (save.ownedHeroes[a]?.level || 1);
    });

  const cardsHtml =
    ownedIds.length === 0
      ? '<div class="res-empty-note">ยังไม่มีสัตว์เลี้ยงในคลัง</div>'
      : ownedIds
          .map((hid) => {
            const meta = HERO_MAP.get(hid);
            const owned = save.ownedHeroes[hid];
            const el = ELEMENT_MAP.get(meta?.element || 'fire');
            const isSelf = hid === targetHeroId;
            const isBusy = busyIds.has(hid);
            const isLocked = isSelf || isBusy;
            const isPicked = selectedResearcherId === hid && !isLocked;
            const bonusText =
              activeMenuTab === 'species'
                ? (() => {
                    const ev = researchManager.evaluateResearcher(targetHeroId, hid, selectedProjectId);
                    return ev.bonusRpPct > 0 ? `✨ +${ev.bonusRpPct}% RP (${ev.matchReasons.join(', ')})` : 'พร้อมวิจัย';
                  })()
                : (() => {
                    const b = researchManager.evaluateMentorSuccessBonus(targetHeroId, hid);
                    return b > 0 ? `✨ เพิ่มโอกาสสำเร็จ +${b}%` : 'พร้อมช่วยวิจัย';
                  })();

            return `
              <button
                type="button"
                class="res-modal-pet-card${isPicked ? ' is-picked' : ''}${isLocked ? ' is-busy' : ''}"
                data-res-pick-researcher="${hid}"
                ${isLocked ? 'disabled' : ''}
              >
                <span class="res-modal-pet-av">${renderPetAvatar(hid, 'res-modal-pet-img')}</span>
                <span class="res-modal-pet-info">
                  <strong>${escapeHtml(meta?.name || hid)}</strong>
                  <span class="res-modal-pet-meta">${el?.icon || ''} Lv.${owned?.level || 1} • ${meta?.role || ''}</span>
                  ${
                    isSelf
                      ? '<span class="res-modal-pet-state is-busy">🚫 ไม่สามารถวิจัยตัวเองได้</span>'
                      : isBusy
                        ? '<span class="res-modal-pet-state is-busy">⏳ ติดภารกิจวิจัย/สำรวจ</span>'
                        : `<span class="res-modal-pet-state is-match">${bonusText}</span>`
                  }
                </span>
                <span class="res-modal-pet-mark">${isPicked ? '✓' : isSelf ? '🚫' : isBusy ? '🔒' : '+'}</span>
              </button>
            `;
          })
          .join('');

  return `
    <div class="res-modal-backdrop" id="res-researcher-modal-backdrop" role="dialog" aria-modal="true" aria-label="เลือกสัตว์เลี้ยงนักวิจัยพี่เลี้ยง">
      <div class="res-modal-card">
        <div class="res-modal-head">
          <div>
            <h3>🔬 เลือกนักวิจัยพี่เลี้ยง (เป้าหมาย: ${escapeHtml(targetMeta?.name || targetHeroId)})</h3>
            <p class="res-modal-sub">นักวิจัยยังลงสู้ในสนามได้ปกติ • สัตว์ที่ตรงธาตุ/เผ่าช่วยเพิ่มโบนัสวิจัย</p>
          </div>
          <div class="res-modal-head-actions">
            <button type="button" class="res-btn-auto" id="btn-res-modal-auto">✨ เลือกอัตโนมัติ</button>
            <button type="button" class="res-modal-close" id="btn-res-modal-close" aria-label="ปิดหน้าต่าง">✕</button>
          </div>
        </div>
        <div class="res-modal-grid">${cardsHtml}</div>
      </div>
    </div>
  `;
}

/** หน้าต่างเลือกไอเท็มวิจัย — แสดงเฉพาะไอเท็มที่มีอยู่ในคลัง (qty > 0) เท่านั้น! */
function renderItemPickerModalHtml(mode: PetResearchTrackMode): string {
  if (!activeItemPickerSlot) return '';
  const reqCertId = PET_RESEARCH_TRACK_CONFIG[mode].requiredItemId;
  const candidateIds: ResearchItemId[] =
    activeItemPickerSlot === 'cert'
      ? [reqCertId]
      : activeItemPickerSlot === 'shield'
        ? ['ins_failure_shield']
        : ['ins_curriculum_boost'];

  // กรองแสดงเฉพาะไอเท็มที่มีอยู่ในคลังจริงเท่านั้น (ไม่มี ไม่ต้องแสดงขึ้นมา)
  const ownedItems = candidateIds
    .map((id) => ({ def: getResearchItemDef(id), count: saveManager.getResearchItemCount(id) }))
    .filter((x) => x.count > 0);

  const title =
    activeItemPickerSlot === 'cert'
      ? '📜 เลือกใบรับรองวิจัยจากคลัง'
      : activeItemPickerSlot === 'shield'
        ? '🛡️ เลือกบัตรประกันกันลดระดับ'
        : '✨ เลือกบัตรประกันหลักสูตรวิจัย';

  const primaryDef = getResearchItemDef(candidateIds[0]);
  const shopTabLabel = primaryDef.shopTab === 'premium' ? 'ร้านพรีเมียม' : 'ร้านเสบียง';
  const priceIcon = primaryDef.currency === 'crystals' ? '💎' : '🪙';

  const bodyHtml =
    ownedItems.length === 0
      ? `
        <div class="res-item-empty-state">
          <div class="ries-icon">${renderResourceIconHtml(primaryDef.id, primaryDef.icon, 'res-item-icon-img')}</div>
          <div class="ries-title">ยังไม่มี "${escapeHtml(primaryDef.name)}" ในคลัง</div>
          <div class="ries-sub">${escapeHtml(primaryDef.effectText)}</div>
          <div class="res-item-shop-cta-box">
            <span class="ries-price-pill">ราคา ${priceIcon} ${primaryDef.price.toLocaleString()} • ${shopTabLabel}</span>
            <button
              type="button"
              class="btn btn-gold res-item-go-shop-btn"
              id="btn-res-item-go-shop"
              data-shop-tab="${primaryDef.shopTab}"
              data-research-item-id="${primaryDef.id}"
            >
              🛒 ไปซื้อที่${shopTabLabel} →
            </button>
          </div>
        </div>
      `
      : `
        <div class="res-item-picker-grid">
          ${ownedItems
            .map(({ def, count }) => {
              const isEquipped =
                (activeItemPickerSlot === 'cert' && slottedCertId === def.id) ||
                (activeItemPickerSlot === 'shield' && slottedShield) ||
                (activeItemPickerSlot === 'boost' && slottedBoost);
              return `
                <button
                  type="button"
                  class="res-item-pick-card${isEquipped ? ' is-equipped' : ''}"
                  data-res-pick-item="${def.id}"
                  style="--ri-accent:${def.accentColor};"
                >
                  <span class="ripc-icon">${renderResourceIconHtml(def.id, def.icon, 'res-item-icon-img')}</span>
                  <span class="ripc-info">
                    <strong>${escapeHtml(def.name)}</strong>
                    <span class="ripc-effect">${escapeHtml(def.effectText)}</span>
                  </span>
                  <span class="ripc-qty">มี ${count} ชิ้น</span>
                </button>
              `;
            })
            .join('')}
        </div>
        <div class="res-item-picker-footer">
          <span class="ripf-hint">ต้องการตุนเพิ่ม? (${priceIcon} ${primaryDef.price.toLocaleString()} / ชิ้น)</span>
          <button
            type="button"
            class="btn btn-xs btn-outline res-item-go-shop-btn"
            id="btn-res-item-go-shop"
            data-shop-tab="${primaryDef.shopTab}"
            data-research-item-id="${primaryDef.id}"
          >
            🛒 ไปซื้อเพิ่มที่${shopTabLabel} →
          </button>
        </div>
      `;

  return `
    <div class="res-modal-backdrop" id="res-item-modal-backdrop" role="dialog" aria-modal="true" aria-label="${title}">
      <div class="res-modal-card res-modal-card--compact">
        <div class="res-modal-head">
          <div>
            <h3>${title}</h3>
            <p class="res-modal-sub">แสดงเฉพาะไอเท็มที่คุณมีอยู่ในคลังขณะนี้</p>
          </div>
          <button type="button" class="res-modal-close" id="btn-res-item-close" aria-label="ปิดหน้าต่าง">✕</button>
        </div>
        ${bodyHtml}
      </div>
    </div>
  `;
}

function renderUpgradeTrackDetailHtml(
  mode: PetResearchTrackMode,
  targetHeroId: string,
  hasFreeSlot: boolean
): string {
  const save = saveManager.getData();
  const targetMeta = HERO_MAP.get(targetHeroId);
  const cfg = PET_RESEARCH_TRACK_CONFIG[mode];
  const odds = researchManager.getPetResearchOddsPreview(mode, targetHeroId, selectedResearcherId, {
    useFailureShield: slottedShield,
    useCurriculumBoost: slottedBoost,
  });

  sanitizeSlottedItems(mode, odds.canDowngrade);

  // คำนวณสรุปผลลัพธ์ ปัจจุบัน -> ถัดไป
  let statusCompareHtml = '';
  if (mode === 'nature_reroll') {
    const curNatId = saveManager.getHeroNature(targetHeroId);
    const curNatLv = saveManager.getHeroNatureLevel(targetHeroId);
    const curDef = getPetNatureDef(curNatId);
    const scaled = formatScaledNatureLines(curNatId, curNatLv);
    statusCompareHtml = `
      <div class="res-compare-box">
        <div class="rcb-side">
          <span class="rcb-tag">นิสัยปัจจุบัน</span>
          <div class="rcb-main">${curDef.icon} ${curDef.name} <span class="rcb-lv">Lv.${curNatLv}</span></div>
          <div class="rcb-sub is-up">+ ${scaled.upsideText}</div>
          <div class="rcb-sub is-down">- ${scaled.downsideText}</div>
        </div>
        <div class="rcb-arrow">➜</div>
        <div class="rcb-side is-next">
          <span class="rcb-tag">เมื่อวิจัยสำเร็จ</span>
          <div class="rcb-main">🎲 สุ่มเปลี่ยนนิสัยใหม่ทันที</div>
          <div class="rcb-sub">ไม่ซ้ำนิสัยเดิม • ไม่มีหน้าต่างยืนยัน</div>
          ${curNatLv > 1 ? '<div class="rcb-warn">⚠️ LV นิสัยจะรีเซ็ตกลับเป็น Lv.1 เมื่อเปลี่ยนสำเร็จ</div>' : ''}
        </div>
      </div>
    `;
  } else if (mode === 'nature_deep') {
    const curNatId = saveManager.getHeroNature(targetHeroId);
    const curLv = odds.currentLevel;
    const nextLv = Math.min(5, curLv + 1);
    const curDef = getPetNatureDef(curNatId);
    const curLines = formatScaledNatureLines(curNatId, curLv);
    const nextLines = formatScaledNatureLines(curNatId, nextLv);
    statusCompareHtml = `
      <div class="res-compare-box">
        <div class="rcb-side">
          <span class="rcb-tag">ปัจจุบัน • Lv.${curLv}/5</span>
          <div class="rcb-main">${curDef.icon} ${curDef.name}</div>
          <div class="rcb-sub is-up">+ ${curLines.upsideText}</div>
          <div class="rcb-sub is-down">- ${curLines.downsideText}</div>
        </div>
        <div class="rcb-arrow">➜</div>
        <div class="rcb-side is-next">
          <span class="rcb-tag">${curLv >= 5 ? '🏅 ระดับสูงสุดแล้ว' : `ระดับถัดไป • Lv.${nextLv}/5`}</span>
          <div class="rcb-main">${curDef.icon} ${curDef.name} Lv.${nextLv}</div>
          <div class="rcb-sub is-up">+ ${nextLines.upsideText}</div>
          <div class="rcb-sub is-down">- ${nextLines.downsideText}</div>
        </div>
      </div>
    `;
  } else if (mode === 'expedition_mastery') {
    const curLv = odds.currentLevel;
    const nextLv = Math.min(5, curLv + 1);
    const cachePct = (lv: number) => (lv >= 5 ? 10 : lv === 4 ? 7 : lv === 3 ? 4 : 0);
    statusCompareHtml = `
      <div class="res-compare-box">
        <div class="rcb-side">
          <span class="rcb-tag">LV สำรวจปัจจุบัน</span>
          <div class="rcb-main">🧭 Lv.${curLv} / 5</div>
          <div class="rcb-sub is-up">• ปริมาณของสำรวจ +${curLv * 5}%</div>
          <div class="rcb-sub is-up">• โอกาสสำเร็จยอดเยี่ยม +${curLv * 2}%</div>
          ${cachePct(curLv) > 0 ? `<div class="rcb-sub">• พัสดุลับนักสำรวจ ${cachePct(curLv)}%</div>` : '<div class="rcb-sub">• พัสดุลับปลดที่ Lv.3</div>'}
        </div>
        <div class="rcb-arrow">➜</div>
        <div class="rcb-side is-next">
          <span class="rcb-tag">${curLv >= 5 ? '🏅 ระดับสูงสุดแล้ว' : `ระดับถัดไป • Lv.${nextLv}/5`}</span>
          <div class="rcb-main">🧭 Lv.${nextLv} / 5</div>
          <div class="rcb-sub is-up">• ปริมาณของสำรวจ +${nextLv * 5}%</div>
          <div class="rcb-sub is-up">• โอกาสสำเร็จยอดเยี่ยม +${nextLv * 2}%</div>
          ${cachePct(nextLv) > 0 ? `<div class="rcb-sub is-up">• โอกาสพบพัสดุลับ ${cachePct(nextLv)}%</div>` : '<div class="rcb-sub">• พัสดุลับปลดที่ Lv.3</div>'}
        </div>
      </div>
    `;
  } else if (mode === 'rebirth') {
    const curRebirth = odds.currentLevel;
    const nextTier = REBIRTH_TIER_CONFIG[curRebirth];
    const heroLv = save.ownedHeroes[targetHeroId]?.level || 1;
    const heroStars = save.ownedHeroes[targetHeroId]?.stars || 1;
    const curMaxLv = getHeroMaxLevel(curRebirth, heroStars);
    const reqLevel = getHeroRebirthRequiredLevel(curRebirth);
    const nextMaxLv = nextTier
      ? getHeroMaxLevel(nextTier.targetRebirth, Math.max(heroStars, nextTier.requiredStars))
      : getHeroMaxLevel(MAX_HERO_REBIRTH, heroStars);
    const rebirthCapGain = nextTier ? (nextTier.targetRebirth >= MAX_HERO_REBIRTH ? 20 : 10) : 0;
    const curBadge = curRebirth > 0 ? `✦${curRebirth}` : 'ยังไม่จุติ';
    const reqStars = nextTier?.requiredStars ?? 5;
    statusCompareHtml = `
      <div class="res-compare-box">
        <div class="rcb-side">
          <span class="rcb-tag">ปัจจุบัน • Lv.${heroLv}/${curMaxLv} • ★${heroStars}</span>
          <div class="rcb-main">🔥 ขั้นจุติ ${curBadge} / ✦${MAX_HERO_REBIRTH}</div>
          ${nextTier ? `<div class="rcb-sub">เงื่อนไขขั้น ✦${nextTier.targetRebirth}: <strong>Lv.${reqLevel} + ★${reqStars}</strong></div>` : `<div class="rcb-sub is-up">🌟 ปลดเพดานเลเวลสูงสุด Lv.${curMaxLv} แล้ว!</div>`}
          ${nextTier && !odds.canStart && odds.blockedReason ? `<div class="rcb-warn">🔒 ${odds.blockedReason}</div>` : nextTier ? '<div class="rcb-sub is-up">✓ ผ่านเงื่อนไขเลเวลและดาวแล้ว</div>' : ''}
        </div>
        <div class="rcb-arrow">➜</div>
        <div class="rcb-side is-next">
          <span class="rcb-tag">${!nextTier ? `🏅 จุติครบสูงสุด ✦${MAX_HERO_REBIRTH}` : `หลังจุติ • ขั้น ✦${nextTier.targetRebirth} (Lv.1/${nextMaxLv})`}</span>
          <div class="rcb-main">${!nextTier ? `🔥 ปลดเพดานถึง Lv.${nextMaxLv}` : `✨ เริ่มต้น Lv.1 (×${nextTier.lv1Mult.toFixed(2)} สเตตัสฐาน)`}</div>
          <div class="rcb-sub is-up">${!nextTier ? `สามารถอัปเลเวลต่อได้ถึง Lv.${nextMaxLv} (สูงสุด Lv.200 เมื่อครบ ★5)` : `🌟 ขยายเพดานเลเวลเป็น Lv.${nextMaxLv} (+${rebirthCapGain} เลเวล • Lv.50 +${nextTier.lv50BonusPct}%)`}</div>
          <div class="rcb-sub">คงดาว ★ สกิล อุปกรณ์ นิสัย ไว้ครบ 100%</div>
        </div>
      </div>
    `;
  } else {
    const curLv = odds.currentLevel;
    const nextLv = Math.min(5, curLv + 1);
    const abName = targetMeta?.ability?.name || 'Ability ประจำตัว';
    const abDesc = targetMeta?.ability?.description || 'ความสามารถพิเศษประจำสายพันธุ์';
    statusCompareHtml = `
      <div class="res-compare-box">
        <div class="rcb-side">
          <span class="rcb-tag">ศักยภาพปัจจุบัน • Lv.${curLv}/5</span>
          <div class="rcb-main">⚡ ${escapeHtml(abName)}</div>
          <div class="rcb-sub is-up">ตัวคูณความแรง: ×${(1 + curLv * 0.06).toFixed(2)} (+${curLv * 6}%)</div>
          <div class="rcb-desc">${escapeHtml(abDesc)}</div>
        </div>
        <div class="rcb-arrow">➜</div>
        <div class="rcb-side is-next">
          <span class="rcb-tag">${curLv >= 5 ? '🏅 ระดับสูงสุดแล้ว' : `ระดับถัดไป • Lv.${nextLv}/5`}</span>
          <div class="rcb-main">⚡ Lv.${nextLv} (+${nextLv * 6}%)</div>
          <div class="rcb-sub is-up">ตัวคูณความแรง: ×${(1 + nextLv * 0.06).toFixed(2)}</div>
          <div class="rcb-sub">พื้นปลอดภัย Lv.0 (ไม่ต่ำกว่าค่าแต่กำเนิด)</div>
        </div>
      </div>
    `;
  }

  // ช่องใส่ไอเท็มสี่เหลี่ยมขอบเส้นประ + ไอคอนบวกตรงกลาง
  const reqCertDef = getResearchItemDef(cfg.requiredItemId);
  const certCount = saveManager.getResearchItemCount(cfg.requiredItemId);
  const shieldDef = getResearchItemDef('ins_failure_shield');
  const shieldCount = saveManager.getResearchItemCount('ins_failure_shield');
  const boostDef = getResearchItemDef('ins_curriculum_boost');
  const boostCount = saveManager.getResearchItemCount('ins_curriculum_boost');
  const researcherMeta = selectedResearcherId ? HERO_MAP.get(selectedResearcherId) : null;

  const dustOwned = save.inventory.arcaneDust || 0;
  const enoughDust = dustOwned >= cfg.dustCost;
  const certCost = odds.certCost || 1;
  const goldCost = odds.goldCost || 0;
  const goldOwned = save.inventory.gold || 0;
  const enoughCert = certCount >= certCost;
  const enoughGold = goldOwned >= goldCost;
  const canLaunch =
    odds.canStart &&
    hasFreeSlot &&
    Boolean(slottedCertId) &&
    enoughCert &&
    enoughGold &&
    Boolean(selectedResearcherId) &&
    enoughDust;

  return `
    ${
      activeMenuTab === 'nature'
        ? `
          <div class="res-submode-bar">
            <button type="button" class="res-submode-btn${activeNatureSubMode === 'nature_deep' ? ' active' : ''}" data-res-nature-sub="nature_deep">
              🧬 พฤติกรรมเชิงลึก <span>(Lv.1→5)</span>
            </button>
            <button type="button" class="res-submode-btn${activeNatureSubMode === 'nature_reroll' ? ' active' : ''}" data-res-nature-sub="nature_reroll">
              🔄 ปรับเปลี่ยนพฤติกรรม <span>(สุ่มใหม่)</span>
            </button>
          </div>
        `
        : ''
    }

    <!-- แบ่ง 2 คอลัมน์กะทัดรัด: ซ้าย = ผลลัพธ์ก่อน→หลัง | ขวา = โอกาสสำเร็จ -->
    <div class="res-split-2col">
      <div class="res-section-box">
        <div class="res-sec-label">📋 ผลการยกระดับ</div>
        ${statusCompareHtml}
      </div>

      <div class="res-section-box">
        <div class="res-sec-label">
          <span>📊 อัตราความสำเร็จ</span>
          <span class="res-odds-time">⏱️ ${odds.durationHours} ชม.</span>
        </div>
        <div class="res-odds-bar">
          <div class="rob-seg is-ok" style="width:${odds.finalSuccessPct}%;"></div>
          <div class="rob-seg is-stay" style="width:${odds.stayPct}%;"></div>
          <div class="rob-seg is-down" style="width:${odds.downgradePct}%;"></div>
        </div>
        <div class="res-odds-legend">
          <span class="rol-pill is-ok">
            ✅ สำเร็จ <strong>${odds.finalSuccessPct}%</strong>
            ${odds.boostPct > 0 ? `<small>(+${odds.boostPct}%)</small>` : ''}
            ${odds.mentorBonusPct > 0 ? `<small>(+${odds.mentorBonusPct}% พี่เลี้ยง)</small>` : ''}
          </span>
          <span class="rol-pill is-stay">➖ คงเดิม <strong>${odds.stayPct}%</strong></span>
          ${
            odds.downgradePct > 0
              ? `<span class="rol-pill is-down">📉 ลดระดับ <strong>${odds.downgradePct}%</strong>${slottedShield ? ' <small>(🛡️ 80%)</small>' : ''}</span>`
              : `<span class="rol-pill is-safe">🛡️ ไม่ลดระดับ</span>`
          }
        </div>
      </div>
    </div>

    <!-- ส่วนที่ 3: ช่องบล็อคสี่เหลี่ยมขอบเส้นประ มีไอคอนบวกตรงกลาง -->
    <div class="res-section-box">
      <div class="res-sec-label">
        <span>🧪 อุปกรณ์วิจัย & นักวิจัยพี่เลี้ยง</span>
        <button type="button" class="rds-auto-link" id="btn-res-autofill">✨ จัดพี่เลี้ยงอัตโนมัติ</button>
      </div>
      <div class="res-dashed-slots-grid">
        <!-- Slot 1: ใบรับรองวิจัย (จำเป็น) -->
        <div class="res-dashed-slot-wrap">
          <button
            type="button"
            class="res-dashed-slot${slottedCertId ? ' is-filled' : ''}"
            data-res-open-item="cert"
            style="${slottedCertId ? `--slot-accent:${reqCertDef.accentColor};` : ''}"
            title="${escapeHtml(reqCertDef.name)}"
          >
            ${
              slottedCertId
                ? `
                  <span class="rds-badge-qty">×${certCount}</span>
                  <span class="rds-item-icon">${renderResourceIconHtml(reqCertDef.id, reqCertDef.icon, 'res-item-icon-img')}</span>
                  <span class="rds-item-name">${escapeHtml(reqCertDef.shortName)}</span>
                  <span class="rds-remove-x" data-res-clear-slot="cert" title="นำออก">✕</span>
                `
                : `
                  <span class="rds-plus">+</span>
                  <span class="rds-placeholder">ใบรับรอง</span>
                `
            }
          </button>
          <div class="rds-caption">จำเป็น</div>
        </div>

        <!-- Slot 2: บัตรประกันกันลดระดับ 80% (แสดงเฉพาะเมื่อมีโอกาสลดระดับ) -->
        ${
          odds.canDowngrade
            ? `
              <div class="res-dashed-slot-wrap">
                <button
                  type="button"
                  class="res-dashed-slot is-optional${slottedShield ? ' is-filled' : ''}"
                  data-res-open-item="shield"
                  style="${slottedShield ? `--slot-accent:${shieldDef.accentColor};` : ''}"
                  title="${escapeHtml(shieldDef.name)}"
                >
                  ${
                    slottedShield
                      ? `
                        <span class="rds-badge-qty">×${shieldCount}</span>
                        <span class="rds-item-icon">${renderResourceIconHtml(shieldDef.id, shieldDef.icon, 'res-item-icon-img')}</span>
                        <span class="rds-item-name">กันลด 80%</span>
                        <span class="rds-remove-x" data-res-clear-slot="shield" title="นำออก">✕</span>
                      `
                      : `
                        <span class="rds-plus">+</span>
                        <span class="rds-placeholder">กันลด LV</span>
                      `
                  }
                </button>
                <div class="rds-caption">เสริม 80%</div>
              </div>
            `
            : ''
        }

        <!-- Slot 3: บัตรประกันหลักสูตรวิจัย (+โอกาสสำเร็จ) — ซ่อนในโหมดกำเนิดใหม่เพราะสำเร็จ 100% อยู่แล้ว -->
        ${
          mode !== 'rebirth'
            ? `
        <div class="res-dashed-slot-wrap">
          <button
            type="button"
            class="res-dashed-slot is-optional${slottedBoost ? ' is-filled' : ''}"
            data-res-open-item="boost"
            style="${slottedBoost ? `--slot-accent:${boostDef.accentColor};` : ''}"
            title="${escapeHtml(boostDef.name)}"
          >
            ${
              slottedBoost
                ? `
                  <span class="rds-badge-qty">×${boostCount}</span>
                  <span class="rds-item-icon">${renderResourceIconHtml(boostDef.id, boostDef.icon, 'res-item-icon-img')}</span>
                  <span class="rds-item-name">+${mode === 'ability_potential' ? 8 : 12}% สำเร็จ</span>
                  <span class="rds-remove-x" data-res-clear-slot="boost" title="นำออก">✕</span>
                `
                : `
                  <span class="rds-plus">+</span>
                  <span class="rds-placeholder">เร่งสำเร็จ</span>
                `
            }
          </button>
          <div class="rds-caption">เสริม +%</div>
        </div>
            `
            : ''
        }

        <!-- Slot 4: นักวิจัยพี่เลี้ยง -->
        <div class="res-dashed-slot-wrap">
          <button
            type="button"
            class="res-dashed-slot${selectedResearcherId ? ' is-filled is-mentor' : ''}"
            id="btn-res-open-picker"
            title="เลือกสัตว์เลี้ยงนักวิจัยพี่เลี้ยง"
          >
            ${
              selectedResearcherId
                ? `
                  ${odds.mentorBonusPct > 0 ? `<span class="rds-badge-qty is-ok">+${odds.mentorBonusPct}%</span>` : ''}
                  <span class="rds-pet-av">${renderPetAvatar(selectedResearcherId, 'rds-pet-img')}</span>
                  <span class="rds-item-name">${escapeHtml(researcherMeta?.name || selectedResearcherId)}</span>
                  <span class="rds-remove-x" id="btn-res-clear-researcher" title="ถอดออก">✕</span>
                `
                : `
                  <span class="rds-plus">+</span>
                  <span class="rds-placeholder">พี่เลี้ยง</span>
                `
            }
          </button>
          <div class="rds-caption">นักวิจัย</div>
        </div>
      </div>
    </div>

    <div class="res-launch-bar">
      <div class="res-launch-cost">
        ${
          certCost > 1
            ? `<span class="rlc-chip${enoughCert ? '' : ' is-lack'}">${renderResourceIconHtml(reqCertDef.id, reqCertDef.icon, 'res-inline-png')} ใช้ ${certCost} ใบ (มี ${certCount})</span>`
            : ''
        }
        ${
          goldCost > 0
            ? `<span class="rlc-chip${enoughGold ? '' : ' is-lack'}">${renderResourceIconHtml('gold', '🪙', 'res-inline-png')} ทอง ${goldCost.toLocaleString()} (มี ${goldOwned.toLocaleString()})</span>`
            : ''
        }
        ${
          cfg.dustCost > 0
            ? `<span class="rlc-chip${enoughDust ? '' : ' is-lack'}">${renderResourceIconHtml('arcane_dust', '✨', 'res-inline-png')} ผงมนตรา ${cfg.dustCost} (มี ${dustOwned})</span>`
            : ''
        }
        <span class="rlc-chip">🧪 ห้อง #${selectedLabSlotIndex + 1}</span>
      </div>
      <button
        type="button"
        class="res-btn-primary res-btn-launch"
        id="btn-res-start-upgrade"
        ${!canLaunch ? 'disabled' : ''}
      >
        ${
          !odds.canStart
            ? (odds.blockedReason ? `🔒 ${odds.blockedReason}` : '🏅 ครบระดับสูงสุดแล้ว')
            : !hasFreeSlot
              ? '⏳ ห้องวิจัยเต็ม'
              : !slottedCertId
                ? `ใส่ ${reqCertDef.shortName} ก่อนเริ่ม`
                : !enoughCert
                  ? `${reqCertDef.shortName}ไม่พอ (${certCount}/${certCost})`
                  : !enoughGold
                    ? `ทองไม่พอ (${goldCost.toLocaleString()})`
                    : !selectedResearcherId
                      ? 'เลือกนักวิจัยพี่เลี้ยงก่อน'
                      : !enoughDust
                        ? `ผงมนตราไม่พอ (${cfg.dustCost})`
                        : `${cfg.icon} เริ่ม${cfg.shortLabel} (${odds.durationHours} ชม.)`
        }
      </button>
    </div>
  `;
}

const SPECIES_PROJECT_ICON_ID: Record<ResearchProjectId, string> = {
  quick: 'research_magnifier',
  standard: 'research_cert_expedition',
  deep: 'research_cert_nature_deep',
};

function renderSpeciesMilestoneRewardsHtml(
  cfg: (typeof RESEARCH_LEVEL_CONFIG)[number],
  targetMeta: any
): string {
  const rows: string[] = [];
  const heroElem = String(targetMeta?.element || 'fire');
  const elName = ELEMENT_MAP.get(heroElem)?.name || '';
  const rarity = String(targetMeta?.rarity || 'B').toUpperCase();

  const pushItemRow = (iconHtml: string, label: string, qty: string, titleText?: string) => {
    rows.push(`
      <div class="res-ms-rew-row"${titleText ? ` title="${escapeHtml(titleText)}"` : ''}>
        <span class="res-ms-icon-wrap">${iconHtml}</span>
        <span class="res-ms-rew-name">${escapeHtml(label)}</span>
        <strong class="res-ms-rew-qty">${escapeHtml(qty)}</strong>
      </div>
    `);
  };

  if (cfg.arcaneDust) {
    pushItemRow(
      renderResourceIconHtml('arcane_dust', '✨', 'res-ms-png'),
      'ผงมนตรา',
      `×${cfg.arcaneDust}`,
      `ผงมนตรา ×${cfg.arcaneDust}`
    );
  }
  if (cfg.elementStones) {
    const stoneId = `el_stone_${heroElem}`;
    pushItemRow(
      renderResourceIconHtml(stoneId, '🔮', 'res-ms-png'),
      elName ? `หินธาตุ${elName}` : 'หินธาตุ',
      `×${cfg.elementStones}`,
      `หินธาตุ${elName || 'สายพันธุ์นี้'} ×${cfg.elementStones}`
    );
  }
  if (cfg.randomLowSkillBook) {
    pushItemRow(
      renderResourceIconHtml('skill_book', '📘', 'res-ms-png'),
      'คัมภีร์สกิลสุ่ม',
      '×1',
      'คัมภีร์สกิลสุ่ม ×1'
    );
  }
  if (cfg.enhanceStones) {
    pushItemRow(
      renderResourceIconHtml('enhance_stones', '🔨', 'res-ms-png'),
      'หินเสริมพลัง',
      `×${cfg.enhanceStones}`,
      `หินเสริมพลัง ×${cfg.enhanceStones}`
    );
  }
  if (cfg.grantsOmniShardByRarity) {
    if (rarity === 'B') {
      pushItemRow(
        renderResourceIconHtml('omni_shard_b', '💎', 'res-ms-png'),
        'เศษบริสุทธิ์ B',
        '×3',
        'เศษบริสุทธิ์ระดับ B ×3'
      );
    } else if (rarity === 'A') {
      pushItemRow(
        renderResourceIconHtml('omni_shard_a', '💎', 'res-ms-png'),
        'เศษบริสุทธิ์ A',
        '×2',
        'เศษบริสุทธิ์ระดับ A ×2'
      );
    } else if (rarity === 'S') {
      pushItemRow(
        renderResourceIconHtml('omni_shard_s', '💎', 'res-ms-png'),
        'เศษบริสุทธิ์ S',
        '×1',
        'เศษบริสุทธิ์ระดับ S ×1'
      );
    } else {
      pushItemRow('<span class="res-ms-emoji">🏅</span>', 'ปราชญ์สายพันธุ์', 'ตรา', 'ตราปราชญ์สายพันธุ์');
    }
  }
  if (cfg.codexExp > 0) {
    const label = cfg.grantsOmniShardByRarity && rarity !== 'SS' ? 'ปราชญ์ • EXP' : 'EXP สมุด';
    const badge = cfg.grantsOmniShardByRarity && rarity !== 'SS' ? '🏅' : '📖';
    pushItemRow(
      `<span class="res-ms-emoji">${badge}</span>`,
      label,
      `+${cfg.codexExp}`,
      cfg.grantsOmniShardByRarity
        ? `ตราปราชญ์สายพันธุ์ + EXP สมุดสะสม +${cfg.codexExp}`
        : `EXP สมุดสะสม +${cfg.codexExp}`
    );
  }

  return `<div class="res-ms-rewards">${rows.join('')}</div>`;
}

function renderSpeciesTrackDetailHtml(targetHeroId: string, now: Date, hasFreeSlot: boolean): string {
  const save = saveManager.getData();
  const targetMeta = HERO_MAP.get(targetHeroId);
  const rec = researchManager.getSpeciesRecord(targetHeroId, now);
  const currentLv = researchManager.computeSpeciesLevel(targetHeroId, rec.rp);
  const maxAllowed = researchManager.getMaxAllowedLevelForSpecies(targetHeroId);
  const nextMilestone = RESEARCH_LEVEL_CONFIG.find((c) => c.level === currentLv + 1);
  const rpTarget = nextMilestone ? nextMilestone.rpRequired : RESEARCH_LEVEL_CONFIG[4].rpRequired;
  const rpPct = Math.min(100, Math.round((rec.rp / Math.max(1, rpTarget)) * 100));

  const proj = RESEARCH_PROJECTS[selectedProjectId];
  const ev = researchManager.evaluateResearcher(targetHeroId, selectedResearcherId, selectedProjectId);
  const researcherMeta = selectedResearcherId ? HERO_MAP.get(selectedResearcherId) : null;
  const goldOwned = save.inventory.gold || 0;
  const enoughGold = goldOwned >= proj.goldCost;
  const canStart = hasFreeSlot && currentLv < maxAllowed && Boolean(selectedResearcherId) && enoughGold;

  const milestonesHtml = RESEARCH_LEVEL_CONFIG.map((cfg) => {
    const reached = currentLv >= cfg.level;
    const claimed = rec.claimedLevels.includes(cfg.level);
    const lockedByOwned = cfg.requiresOwned && maxAllowed < 5;
    const canClaim = reached && !claimed && !lockedByOwned;
    return `
      <div class="res-ms-card${claimed ? ' is-claimed' : canClaim ? ' is-ready' : lockedByOwned ? ' is-locked' : ''}">
        <div class="res-ms-top">
          <span class="res-ms-lv">Lv.${cfg.level}</span>
          <span class="res-ms-rp">${cfg.rpRequired.toLocaleString()} RP</span>
        </div>
        ${renderSpeciesMilestoneRewardsHtml(cfg, targetMeta)}
        <div class="res-ms-foot">
          ${
            claimed
              ? '<span class="res-ms-state done">✓ รับแล้ว</span>'
              : canClaim
                ? `<button type="button" class="res-btn-ms-claim" data-res-claim-ms="${targetHeroId}:${cfg.level}">🎁 รับรางวัล</button>`
                : lockedByOwned
                  ? '<span class="res-ms-state lock">🔒 ครอบครองก่อน</span>'
                  : '<span class="res-ms-state">ยังไม่ถึงขั้น</span>'
          }
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="res-species-progress">
      <div class="rsp-head">
        <div class="rsp-title-group">
          <strong>📖 ระดับการศึกษาสายพันธุ์</strong>
          <span class="rsp-lv-pill">Lv.${currentLv} / ${maxAllowed}</span>
        </div>
        <span class="rsp-rp-num">${rec.rp.toLocaleString()} / ${rpTarget.toLocaleString()} RP</span>
      </div>
      <div class="rsp-bar"><div class="rsp-bar-fill" style="width:${rpPct}%"></div></div>
    </div>

    <div class="res-ms-grid">${milestonesHtml}</div>

    <div class="res-species-start-box res-section-box">
      <div class="res-sec-label">
        <span>🔬 เลือกรูปแบบการวิจัยสายพันธุ์</span>
        <span class="res-sec-hint">ห้อง #${selectedLabSlotIndex + 1}</span>
      </div>
      <div class="res-proj-row">
        ${(['quick', 'standard', 'deep'] as ResearchProjectId[])
          .map((pid) => {
            const p = RESEARCH_PROJECTS[pid];
            const isActive = selectedProjectId === pid;
            return `
              <button type="button" class="res-proj-btn${isActive ? ' active' : ''}" data-res-project="${pid}">
                <div class="rpb-top">
                  <span class="rpb-icon">${renderResourceIconHtml(SPECIES_PROJECT_ICON_ID[pid], p.icon, 'res-proj-png')}</span>
                  <strong class="rpb-title">${p.name}</strong>
                  <span class="rpb-dur">${p.durationHours} ชม.</span>
                </div>
                <div class="rpb-meta">
                  <span class="rpb-rp">+${p.baseRp} RP</span>
                  <span class="rpb-cost">${renderResourceIconHtml('gold', '🪙', 'res-inline-png')} ${p.goldCost.toLocaleString()}</span>
                </div>
              </button>
            `;
          })
          .join('')}
      </div>
      <div class="res-species-bottom">
        <div class="res-dashed-slot-wrap">
          <button
            type="button"
            class="res-dashed-slot res-dashed-slot--sm${selectedResearcherId ? ' is-filled is-mentor' : ''}"
            id="btn-res-open-picker"
          >
            ${
              selectedResearcherId
                ? `
                  ${ev.bonusRpPct > 0 ? `<span class="rds-badge-qty is-ok">+${ev.bonusRpPct}%</span>` : ''}
                  <span class="rds-pet-av">${renderPetAvatar(selectedResearcherId, 'rds-pet-img')}</span>
                  <span class="rds-item-name">${escapeHtml(researcherMeta?.name || selectedResearcherId)}</span>
                  <span class="rds-remove-x" id="btn-res-clear-researcher" title="ถอดออก">✕</span>
                `
                : `
                  <span class="rds-plus">+</span>
                  <span class="rds-placeholder">นักวิจัย</span>
                `
            }
          </button>
          <div class="rds-caption">
            <button type="button" class="rds-auto-link" id="btn-res-autofill">✨ อัตโนมัติ</button>
          </div>
        </div>

        <div class="res-species-cta">
          <div class="rsc-preview-chips">
            <span class="rsc-chip is-rp">คาดว่าจะได้ <strong>+${ev.estimatedRp} RP</strong></span>
            <span class="rsc-chip is-eureka">ดรอปเสริม <strong>${ev.eurekaChancePct}%</strong></span>
            ${
              !enoughGold
                ? `<span class="rsc-chip is-lack">${renderResourceIconHtml('gold', '🪙', 'res-inline-png')} ทองไม่พอ (${goldOwned.toLocaleString()}/${proj.goldCost.toLocaleString()})</span>`
                : ''
            }
          </div>
          <button type="button" class="res-btn-primary res-btn-launch" id="btn-res-start" ${!canStart ? 'disabled' : ''}>
            ${
              currentLv >= maxAllowed
                ? maxAllowed === 2
                  ? '🔒 ครอบครองสายพันธุ์นี้เพื่อปลดต่อถึง Lv.5'
                  : '🏅 วิจัยสายพันธุ์นี้ครบ Lv.5 แล้ว'
                : !hasFreeSlot
                  ? '⏳ ห้องวิจัยเต็มทั้งหมด'
                  : !selectedResearcherId
                    ? 'กรุณาเลือกนักวิจัยก่อน'
                    : !enoughGold
                      ? `ทองไม่พอ (${proj.goldCost.toLocaleString()})`
                      : `เริ่ม${proj.name} (${renderResourceIconHtml('gold', '🪙', 'res-btn-icon')} ${proj.goldCost.toLocaleString()})`
            }
          </button>
        </div>
      </div>
    </div>
  `;
}

export function renderResearchViewHtml(now: Date = new Date()): string {
  if (!researchManager.isUnlocked()) {
    return `
      <section class="res-page">
        <div class="res-locked-panel">
          <div class="res-locked-icon">🔬🔒</div>
          <h2>ห้องวิจัยมอนสเตอร์ยังไม่ปลดล็อก</h2>
          <p>ผ่านด่านเนื้อเรื่อง <strong>3-5</strong> เพื่อเปิดห้องวิจัยมอนสเตอร์ วิจัยสายพันธุ์ นิสัย ความสามารถสำรวจ และศักยภาพพันธุกรรม!</p>
          <button type="button" class="res-btn-primary" id="btn-res-go-campaign">🗺️ ไปลุยด่านเนื้อเรื่อง</button>
        </div>
      </section>
    `;
  }

  const save = saveManager.getData();
  const prog = researchManager.ensureReset(now);
  const unlockedSlots = researchManager.getUnlockedSlotCount();
  const busyIds = researchManager.getBusyHeroIds(now);
  const magnifiers = save.inventory.researchMagnifiers || 0;
  const codexLv = codexManager.getCodexLevelInfo(save).currentLevel;

  const targets = getSelectableTargets(now);
  if (!selectedTargetHeroId || !targets.some((t) => t.hero.id === selectedTargetHeroId)) {
    selectedTargetHeroId = targets[0]?.hero.id || null;
  }
  if (
    selectedResearcherId &&
    (busyIds.has(selectedResearcherId) ||
      !save.ownedHeroes[selectedResearcherId] ||
      selectedResearcherId === selectedTargetHeroId)
  ) {
    selectedResearcherId = null;
  }

  // เลือกห้องวิจัยที่ว่างอัตโนมัติ
  if (selectedLabSlotIndex >= unlockedSlots || prog.activeSlots[selectedLabSlotIndex]) {
    const firstIdle = prog.activeSlots.findIndex((s, i) => i < unlockedSlots && !s);
    if (firstIdle >= 0) selectedLabSlotIndex = firstIdle;
  }
  const hasFreeSlot = prog.activeSlots.some((s, i) => i < unlockedSlots && !s);
  const readySlotCount = prog.activeSlots.filter(
    (s, i) => i < unlockedSlots && researchManager.isSlotReady(s, now)
  ).length;
  const activeSlotCount = prog.activeSlots.filter((s, i) => i < unlockedSlots && Boolean(s)).length;
  const claimableSpeciesCount = researchManager.countClaimableMilestones(now);

  // เมนูหลัก 4 หมวดด้านซ้ายมือ
  const leftNavItems: Array<{ id: ResearchMenuTab; icon: string; title: string; sub: string; badge?: string }> = [
    {
      id: 'nature',
      icon: '🧬',
      title: 'วิจัยพฤติกรรมสัตว์เลี้ยง',
      sub: 'อัป LV นิสัย & ปรับเปลี่ยนพฤติกรรม',
    },
    {
      id: 'expedition',
      icon: '🧭',
      title: 'วิจัยเชิงสำรวจ',
      sub: 'เพิ่ม LV สำรวจ (Lv.0→5)',
    },
    {
      id: 'potential',
      icon: '⚡',
      title: 'วิจัยศักยภาพ',
      sub: 'ขยายพลัง Ability พิเศษ (Lv.0→5)',
    },
    {
      id: 'rebirth',
      icon: '🔥',
      title: 'วิจัยการกำเนิดใหม่',
      sub: 'จุติ ✦1–✦5 • ปลดเพดานสูงสุด Lv.200',
    },
    {
      id: 'species',
      icon: '📖',
      title: 'วิจัยสายพันธุ์',
      sub: 'สะสมแต้มสมุด RP & รางวัลถาวร',
      badge: claimableSpeciesCount > 0 ? `🎁 ${claimableSpeciesCount}` : undefined,
    },
  ];

  // แถบห้องวิจัย 3 ช่องด้านบนของพื้นที่ขวา
  const labSlotsHtml = Array.from({ length: RESEARCH_MAX_SLOTS }, (_, idx) => {
    if (idx >= unlockedSlots) {
      const req = idx === 1 ? 'สมุดสะสม Lv.5' : 'สมุดสะสม Lv.10';
      return `
        <div class="res-lab-card is-locked">
          <div class="res-lab-top"><strong>ห้อง #${idx + 1}</strong><span class="res-pill lock">🔒 ล็อก</span></div>
          <div class="res-lab-empty">ปลดเมื่อ ${req} (ตอนนี้ Lv.${codexLv})</div>
        </div>
      `;
    }

    const slot = prog.activeSlots[idx];
    if (!slot) {
      const isSelected = selectedLabSlotIndex === idx;
      return `
        <button
          type="button"
          class="res-lab-card is-idle${isSelected ? ' is-selected' : ''}"
          data-res-select-slot="${idx}"
        >
          <div class="res-lab-top"><strong>ห้อง #${idx + 1}</strong><span class="res-pill idle">ว่างพร้อมวิจัย</span></div>
          <div class="res-lab-empty">${isSelected ? '✓ เลือกใช้ห้องนี้' : 'คลิกเพื่อเลือกห้องนี้'}</div>
        </button>
      `;
    }

    const targetMeta = HERO_MAP.get(slot.targetHeroId);
    const remMs = researchManager.getRemainingMs(slot, now);
    const isReady = remMs <= 0;
    const pct = Math.min(100, Math.round(((slot.durationMs - remMs) / Math.max(1, slot.durationMs)) * 100));

    return `
      <div class="res-lab-card${isReady ? ' is-ready' : ' is-running'}" data-res-lab-idx="${idx}">
        <div class="res-lab-top">
          <span class="res-lab-target-link">
            ${renderPetAvatar(slot.targetHeroId, 'res-lab-mini-img')}
            <span>${escapeHtml(targetMeta?.name || slot.targetHeroId)}</span>
          </span>
          <span class="res-pill ${isReady ? 'ready' : 'running'}" id="res-slot-status-${idx}">
            ${isReady ? '🎁 เสร็จ!' : formatResearchDurationMs(remMs)}
          </span>
        </div>
        <div class="res-lab-mode-tag">${getSlotModeLabel(slot.mode)}${slot.usedFailureShield ? ' • 🛡️' : ''}${slot.usedCurriculumBoost ? ' • 📜' : ''}</div>
        <div class="res-lab-bar"><div class="res-lab-bar-fill" id="res-slot-bar-${idx}" style="width:${pct}%"></div></div>
        <div class="res-lab-actions">
          ${
            isReady
              ? `<button type="button" class="res-btn-claim" data-res-claim-slot="${idx}">🎁 เปิดผลวิจัย</button>`
              : `
                <button
                  type="button"
                  class="res-btn-mag"
                  data-res-speedup="${idx}"
                  ${magnifiers <= 0 ? 'disabled' : ''}
                  title="ใช้แว่นขยายนักวิจัย 1 ชิ้น ลดเวลา -2 ชม."
                >
                  ${renderResourceIconHtml('research_magnifier', '🔍', 'res-btn-icon')} -2 ชม.
                </button>
                <button type="button" class="res-btn-cancel" data-res-cancel="${idx}" title="ยกเลิกโครงการ">✕</button>
              `
          }
        </div>
      </div>
    `;
  }).join('');

  // การ์ดแสดงสัตว์เป้าหมายด้านบนของรายละเอียด
  const targetMeta = selectedTargetHeroId ? HERO_MAP.get(selectedTargetHeroId) : null;
  const targetEl = ELEMENT_MAP.get(targetMeta?.element || 'fire');
  const targetOwned = selectedTargetHeroId ? save.ownedHeroes[selectedTargetHeroId] : null;
  const targetHeaderHtml = selectedTargetHeroId && targetMeta
    ? `
      <div class="res-target-banner">
        <div class="rtb-left">
          <div class="rtb-avatar">${renderPetAvatar(selectedTargetHeroId, 'rtb-avatar-img')}</div>
          <div class="rtb-meta">
            <div class="rtb-name-row">
              <h3>${escapeHtml(targetMeta.name)}</h3>
              <span class="rtb-rarity is-${String(targetMeta.rarity || 'B').toLowerCase()}">${targetMeta.rarity}</span>
              ${targetOwned ? `<span class="rtb-lv">Lv.${targetOwned.level}</span>` : '<span class="rtb-lv">เคยพบ</span>'}
              <span>${targetEl?.icon || ''} ${targetEl?.name || ''}</span>
            </div>
            ${
              targetOwned
                ? `
                  <div class="rtb-badges">
                    ${renderNatureBadgeHtml(saveManager.getHeroNature(selectedTargetHeroId), true, saveManager.getHeroNatureLevel(selectedTargetHeroId))}
                    <span class="rtb-mini-pill is-exp">🧭 สำรวจ Lv.${saveManager.getHeroExpeditionLevel(selectedTargetHeroId)}</span>
                    <span class="rtb-mini-pill is-pot">⚡ ศักยภาพ Lv.${saveManager.getHeroAbilityLevel(selectedTargetHeroId)}</span>
                  </div>
                `
                : '<div class="rtb-badges"><span class="rtb-mini-pill">📖 ครอบครองสายพันธุ์นี้เพื่อปลดวิจัยรายตัว</span></div>'
            }
          </div>
        </div>
        <button type="button" class="res-btn-change-pet" id="btn-res-open-target-picker">
          🐾 เปลี่ยนสัตว์เลี้ยง
        </button>
      </div>
    `
    : `
      <div class="res-empty-note">ยังไม่มีสัตว์เลี้ยงที่พร้อมสำหรับหมวดวิจัยนี้</div>
    `;

  const mainDetailHtml =
    !selectedTargetHeroId
      ? ''
      : activeMenuTab === 'species'
        ? renderSpeciesTrackDetailHtml(selectedTargetHeroId, now, hasFreeSlot)
        : renderUpgradeTrackDetailHtml(getCurrentTrackMode(), selectedTargetHeroId, hasFreeSlot);

  return `
    <section class="res-page res-page--v2">
      <div class="res-top-bar res-top-bar--compact">
        <div class="res-top-title">
          <h2>🔬 ศูนย์วิจัยสัตว์เลี้ยง</h2>
        </div>
        <div class="res-top-right">
          <button type="button" class="fg-inline-guide-btn" id="btn-res-guide" title="เปิดคู่มือห้องวิจัย">❓ คู่มือ</button>
          <div class="res-stat-pill" title="แว่นขยายนักวิจัย: ลดเวลาวิจัย -2 ชม./ชิ้น">
            ${renderResourceIconHtml('research_magnifier', '🔍', 'res-cur-icon')}
            <span><strong>${magnifiers}</strong></span>
          </div>
          <div class="res-stat-pill">ห้อง <strong>${activeSlotCount}/${unlockedSlots}</strong></div>
          ${
            readySlotCount > 0
              ? `<button type="button" class="res-btn-claim-all" id="btn-res-claim-all">🎁 รับทั้งหมด (${readySlotCount})</button>`
              : ''
          }
        </div>
      </div>

      <div class="res-layout-v2">
        <!-- เมนูหลักแบบ List กะทัดรัดด้านซ้ายมือ -->
        <aside class="res-left-menu" aria-label="เมนูหลักห้องวิจัย">
          <div class="res-left-menu-head">เมนูการวิจัย</div>
          <nav class="res-left-nav">
            ${leftNavItems
              .map(
                (item) => `
                  <button
                    type="button"
                    class="res-left-nav-btn${activeMenuTab === item.id ? ' active' : ''}"
                    data-res-nav-tab="${item.id}"
                    title="${item.sub}"
                  >
                    <span class="rln-icon">${item.icon}</span>
                    <span class="rln-label">${item.title}</span>
                    ${item.badge ? `<span class="rln-badge">${item.badge}</span>` : ''}
                  </button>
                `
              )
              .join('')}
          </nav>
        </aside>

        <!-- พื้นที่รายละเอียดด้านขวามือ -->
        <div class="res-right-detail">
          <div class="res-lab-strip">${labSlotsHtml}</div>
          <div class="res-detail-card">
            ${targetHeaderHtml}
            ${mainDetailHtml}
          </div>
        </div>
      </div>

      ${renderTargetPickerModalHtml(now)}
      ${selectedTargetHeroId ? renderResearcherModalHtml(selectedTargetHeroId, busyIds) : ''}
      ${activeMenuTab !== 'species' ? renderItemPickerModalHtml(getCurrentTrackMode()) : ''}
      ${renderResearchSummaryModalHtml()}

      ${
        prog.pendingNatureResult
          ? (() => {
              const pn = prog.pendingNatureResult!;
              const pMeta = HERO_MAP.get(pn.heroId);
              const oldDef = getPetNatureDef(pn.oldNatureId);
              const newDef = getPetNatureDef(pn.newNatureId);
              return `
                <div class="modal-backdrop res-nature-result-backdrop">
                  <div class="res-nature-result-modal">
                    <div class="rnrm-head"><h3>🧬 ผลการวิจัยปรับนิสัย — ${escapeHtml(pMeta?.name || pn.heroId)}</h3></div>
                    <div class="rnrm-body">
                      <div class="rnrm-compare-grid">
                        <div class="rnrm-card is-old">
                          <div class="rnrm-card-tag">นิสัยเดิม</div>
                          <div class="rnrm-name">${oldDef.icon} ${oldDef.name}</div>
                          <div class="rnrm-up">+ ${oldDef.upsideText}</div>
                          <div class="rnrm-down">- ${oldDef.downsideText}</div>
                        </div>
                        <div class="rnrm-arrow">➜</div>
                        <div class="rnrm-card is-new">
                          <div class="rnrm-card-tag is-new">✨ ค้นพบนิสัยใหม่!</div>
                          <div class="rnrm-name">${newDef.icon} ${newDef.name}</div>
                          <div class="rnrm-up">+ ${newDef.upsideText}</div>
                          <div class="rnrm-down">- ${newDef.downsideText}</div>
                        </div>
                      </div>
                    </div>
                    <div class="rnrm-actions">
                      <button type="button" class="btn btn-outline" id="btn-nature-keep-old">🌿 เก็บนิสัยเดิม</button>
                      <button type="button" class="btn btn-gold" id="btn-nature-accept-new">✨ เปลี่ยนเป็น ${newDef.icon} ${newDef.name}</button>
                    </div>
                  </div>
                </div>
              `;
            })()
          : ''
      }
    </section>
  `;
}

let activeGoToShopHandler:
  | ((shopTab: 'supply' | 'premium', itemId: ResearchItemId) => void)
  | undefined;

function rerenderResearchInPlace(
  container: HTMLElement,
  onUpdate: () => void,
  onGoCampaign: () => void,
  onGoToShop?: (shopTab: 'supply' | 'premium', itemId: ResearchItemId) => void
): void {
  const nextShopHandler = onGoToShop ?? activeGoToShopHandler;
  const snap = captureCoreTabScrollSnapshot(container);
  container.innerHTML = renderResearchViewHtml();
  bindResearchViewEvents(container, onUpdate, onGoCampaign, nextShopHandler);
  restoreCoreTabScrollSnapshot(snap, container);
}

export function bindResearchViewEvents(
  container: HTMLElement,
  onUpdate: () => void,
  onGoCampaign: () => void,
  onGoToShop?: (shopTab: 'supply' | 'premium', itemId: ResearchItemId) => void
): void {
  if (onGoToShop !== undefined) {
    activeGoToShopHandler = onGoToShop;
  }
  container.querySelector('#btn-res-go-campaign')?.addEventListener('click', onGoCampaign);
  container.querySelector('#btn-res-guide')?.addEventListener('click', () => openFeatureGuideModal('research'));

  // ปิดหน้าต่างสรุปผลการวิจัย
  const closeSummaryModal = () => {
    activeSummaryModal = null;
    rerenderResearchInPlace(container, onUpdate, onGoCampaign, onGoToShop);
  };
  container.querySelector('#btn-res-summary-close')?.addEventListener('click', closeSummaryModal);
  container.querySelector('#btn-res-summary-ok')?.addEventListener('click', closeSummaryModal);
  const summaryBackdrop = container.querySelector('#res-summary-modal-backdrop');
  summaryBackdrop?.addEventListener('click', (e) => {
    if (e.target === summaryBackdrop) closeSummaryModal();
  });

  container.querySelector('#btn-res-claim-all')?.addEventListener('click', () => {
    const res = researchManager.claimAllReady();
    if (res.claimedCount > 0) {
      const entries = res.results.map(buildSummaryEntryFromRewards);
      const hasSuccess = entries.some((en) => en.tone === 'success');
      const hasDanger = entries.some((en) => en.tone === 'danger');
      activeSummaryModal = {
        title: `สรุปผลการวิจัยทั้งหมด (${res.claimedCount} ห้อง)`,
        subtitle: 'ตรวจสอบผลลัพธ์ของทุกโครงการที่เสร็จสิ้นในรอบนี้',
        tone: hasSuccess ? 'success' : hasDanger ? 'danger' : 'info',
        entries,
      };
    } else {
      showToast('ยังไม่มีห้องวิจัยที่เสร็จสิ้นพร้อมรับผล', 'info');
    }
    onUpdate();
  });

  // เมนูหลักด้านซ้าย 4 หมวด
  container.querySelectorAll<HTMLButtonElement>('[data-res-nav-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.resNavTab as ResearchMenuTab;
      if (!tab || tab === activeMenuTab) return;
      activeMenuTab = tab;
      slottedCertId = null;
      slottedShield = false;
      slottedBoost = false;
      activeItemPickerSlot = null;
      rerenderResearchInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // แท็บย่อยของวิจัยนิสัย (เชิงลึก vs ปรับเปลี่ยนพฤติกรรม)
  container.querySelectorAll<HTMLButtonElement>('[data-res-nature-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sub = btn.dataset.resNatureSub as NatureSubMode;
      if (!sub || sub === activeNatureSubMode) return;
      activeNatureSubMode = sub;
      slottedCertId = null;
      slottedShield = false;
      rerenderResearchInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // เลือกห้องวิจัยที่ว่าง
  container.querySelectorAll<HTMLButtonElement>('[data-res-select-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedLabSlotIndex = Number(btn.dataset.resSelectSlot || 0);
      rerenderResearchInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // เปิดหน้าต่างเลือกสัตว์เลี้ยงเป้าหมาย
  container.querySelector('#btn-res-open-target-picker')?.addEventListener('click', () => {
    isTargetPickerOpen = true;
    targetSearchText = '';
    rerenderResearchInPlace(container, onUpdate, onGoCampaign);
  });

  const closeTargetModal = () => {
    isTargetPickerOpen = false;
    rerenderResearchInPlace(container, onUpdate, onGoCampaign);
  };
  container.querySelector('#btn-res-target-close')?.addEventListener('click', closeTargetModal);
  const targetBackdrop = container.querySelector('#res-target-modal-backdrop');
  targetBackdrop?.addEventListener('click', (e) => {
    if (e.target === targetBackdrop) closeTargetModal();
  });

  const targetSearchEl = container.querySelector<HTMLInputElement>('#input-res-target-search');
  targetSearchEl?.addEventListener('input', () => {
    targetSearchText = targetSearchEl.value;
    const pos = targetSearchEl.selectionStart || targetSearchText.length;
    rerenderResearchInPlace(container, onUpdate, onGoCampaign);
    const nextInput = container.querySelector<HTMLInputElement>('#input-res-target-search');
    if (nextInput) {
      nextInput.focus({ preventScroll: true });
      try {
        nextInput.setSelectionRange(pos, pos);
      } catch {
        // ignore
      }
    }
  });

  container.querySelectorAll<HTMLButtonElement>('[data-res-pick-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hid = btn.dataset.resPickTarget;
      if (!hid) return;
      selectedTargetHeroId = hid;
      if (selectedResearcherId === hid) selectedResearcherId = null;
      isTargetPickerOpen = false;
      rerenderResearchInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // ช่องใส่ไอเท็มขอบเส้นประ: ถอดไอเท็มออก (ปุ่ม X)
  container.querySelectorAll<HTMLElement>('[data-res-clear-slot]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const slotKind = el.dataset.resClearSlot;
      if (slotKind === 'cert') slottedCertId = null;
      else if (slotKind === 'shield') slottedShield = false;
      else if (slotKind === 'boost') slottedBoost = false;
      rerenderResearchInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // ช่องใส่ไอเท็มขอบเส้นประ: เปิดหน้าต่างเลือกไอเท็มที่มีในคลัง
  container.querySelectorAll<HTMLButtonElement>('[data-res-open-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.resOpenItem as ItemPickerSlotKind;
      if (!kind) return;
      activeItemPickerSlot = kind;
      rerenderResearchInPlace(container, onUpdate, onGoCampaign);
    });
  });

  const closeItemModal = () => {
    activeItemPickerSlot = null;
    rerenderResearchInPlace(container, onUpdate, onGoCampaign);
  };
  container.querySelector('#btn-res-item-close')?.addEventListener('click', closeItemModal);
  const itemBackdrop = container.querySelector('#res-item-modal-backdrop');
  itemBackdrop?.addEventListener('click', (e) => {
    if (e.target === itemBackdrop) closeItemModal();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-res-pick-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.resPickItem as ResearchItemId;
      if (!itemId) return;
      if (activeItemPickerSlot === 'cert') slottedCertId = itemId;
      else if (activeItemPickerSlot === 'shield') slottedShield = true;
      else if (activeItemPickerSlot === 'boost') slottedBoost = true;
      activeItemPickerSlot = null;
      rerenderResearchInPlace(container, onUpdate, onGoCampaign, onGoToShop);
    });
  });

  // ปุ่มนำทางจากหน้าต่างเลือกไอเท็มวิจัยไปยังร้านค้าที่ขายไอเท็มนั้นโดยตรง
  container.querySelector<HTMLButtonElement>('#btn-res-item-go-shop')?.addEventListener('click', (e) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const shopTab = (btn.dataset.shopTab === 'premium' ? 'premium' : 'supply') as 'supply' | 'premium';
    const itemId = (btn.dataset.researchItemId || 'cert_nature_reroll') as ResearchItemId;
    activeItemPickerSlot = null;
    if (onGoToShop) {
      onGoToShop(shopTab, itemId);
    } else {
      rerenderResearchInPlace(container, onUpdate, onGoCampaign, onGoToShop);
    }
  });

  // เลือกนักวิจัยพี่เลี้ยง
  container.querySelector('#btn-res-open-picker')?.addEventListener('click', () => {
    isResearcherModalOpen = true;
    rerenderResearchInPlace(container, onUpdate, onGoCampaign);
  });

  container.querySelector('#btn-res-clear-researcher')?.addEventListener('click', (e) => {
    e.stopPropagation();
    selectedResearcherId = null;
    rerenderResearchInPlace(container, onUpdate, onGoCampaign);
  });

  const handleAutoPick = () => {
    if (!selectedTargetHeroId) return;
    const best = researchManager.autoPickBestResearcher(selectedTargetHeroId, selectedProjectId);
    if (!best) {
      showToast('ไม่มีสัตว์เลี้ยงที่ว่างสำหรับเป็นนักวิจัยในขณะนี้', 'info');
      return;
    }
    selectedResearcherId = best;
    isResearcherModalOpen = false;
    rerenderResearchInPlace(container, onUpdate, onGoCampaign);
  };
  container.querySelector('#btn-res-autofill')?.addEventListener('click', handleAutoPick);
  container.querySelector('#btn-res-modal-auto')?.addEventListener('click', handleAutoPick);

  const closeResModal = () => {
    isResearcherModalOpen = false;
    rerenderResearchInPlace(container, onUpdate, onGoCampaign);
  };
  container.querySelector('#btn-res-modal-close')?.addEventListener('click', closeResModal);
  const resBackdrop = container.querySelector('#res-researcher-modal-backdrop');
  resBackdrop?.addEventListener('click', (e) => {
    if (e.target === resBackdrop) closeResModal();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-res-pick-researcher]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hid = btn.dataset.resPickResearcher;
      if (!hid) return;
      selectedResearcherId = hid;
      isResearcherModalOpen = false;
      rerenderResearchInPlace(container, onUpdate, onGoCampaign);
    });
  });

  // เริ่มโครงการวิจัยยกระดับรายตัว (3 สายใหม่)
  container.querySelector('#btn-res-start-upgrade')?.addEventListener('click', () => {
    if (!selectedTargetHeroId || !selectedResearcherId) return;
    const mode = getCurrentTrackMode();
    const res = researchManager.startPetUpgradeResearch(
      selectedLabSlotIndex,
      mode,
      selectedTargetHeroId,
      selectedResearcherId,
      { useFailureShield: slottedShield, useCurriculumBoost: slottedBoost }
    );
    showToast(res.message, res.success ? 'success' : 'error');
    if (res.success) {
      selectedResearcherId = null;
      slottedCertId = null;
      slottedShield = false;
      slottedBoost = false;
      onUpdate();
    }
  });

  // โหมดวิจัยสายพันธุ์เดิม
  container.querySelectorAll<HTMLButtonElement>('[data-res-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.resProject as ResearchProjectId;
      if (pid === 'quick' || pid === 'standard' || pid === 'deep') {
        selectedProjectId = pid;
        rerenderResearchInPlace(container, onUpdate, onGoCampaign);
      }
    });
  });

  container.querySelector('#btn-res-start')?.addEventListener('click', () => {
    if (!selectedTargetHeroId || !selectedResearcherId) return;
    const res = researchManager.startResearch(
      selectedLabSlotIndex,
      selectedTargetHeroId,
      selectedResearcherId,
      selectedProjectId
    );
    showToast(res.message, res.success ? 'success' : 'error');
    if (res.success) {
      selectedResearcherId = null;
    }
    onUpdate();
  });

  // เร่งเวลา / ยกเลิก / รับผลห้องวิจัย / รางวัลสายพันธุ์
  container.querySelectorAll<HTMLButtonElement>('[data-res-speedup]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.resSpeedup);
      const res = researchManager.speedUpResearch(idx, 1);
      showToast(res.message, res.success ? 'success' : 'error');
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-res-cancel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.resCancel);
      const res = researchManager.cancelResearch(idx);
      showToast(res.message, res.success ? 'info' : 'error');
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-res-claim-slot]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.resClaimSlot);
      const res = researchManager.claimResearchSlot(idx);
      if (res.success && res.rewards) {
        const entry = buildSummaryEntryFromRewards(res.rewards);
        activeSummaryModal = {
          title: entry.tone === 'success' ? 'สรุปผลการวิจัยสำเร็จ' : 'สรุปผลการวิจัย',
          subtitle: entry.badgeText,
          tone: entry.tone,
          entries: [entry],
        };
      } else {
        showToast(res.message, 'error');
      }
      onUpdate();
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-res-claim-ms]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [hid, lvStr] = (btn.dataset.resClaimMs || '').split(':');
      const lv = Number(lvStr) as 1 | 2 | 3 | 4 | 5;
      if (!hid || !lv) return;
      const res = researchManager.claimSpeciesMilestone(hid, lv);
      if (res.success) {
        const heroMeta = HERO_MAP.get(hid);
        const parts = (res.rewardsSummary || '').split(' • ').filter(Boolean);
        activeSummaryModal = {
          title: `รางวัลระดับวิจัย Lv.${lv}`,
          subtitle: heroMeta?.name || hid,
          tone: 'success',
          entries: [
            {
              heroId: hid,
              heroName: heroMeta?.name || hid,
              badgeText: `สายพันธุ์ Lv.${lv}`,
              tone: 'success',
              headline: 'รับรางวัลความก้าวหน้าสายพันธุ์สำเร็จ',
              detailRows: [],
              bonusChips: parts,
            },
          ],
        };
      } else {
        showToast(res.message, 'error');
      }
      onUpdate();
    });
  });

  container.querySelector('#btn-nature-keep-old')?.addEventListener('click', () => {
    const prog = researchManager.ensureReset();
    const pn = prog.pendingNatureResult;
    const res = researchManager.resolvePendingNatureChoice(false);
    if (res.success && pn) {
      const heroMeta = HERO_MAP.get(pn.heroId);
      const oldDef = getPetNatureDef(pn.oldNatureId);
      activeSummaryModal = {
        title: 'สรุปผลการปรับนิสัย',
        subtitle: heroMeta?.name || pn.heroId,
        tone: 'info',
        entries: [
          {
            heroId: pn.heroId,
            heroName: heroMeta?.name || pn.heroId,
            badgeText: 'คงนิสัยเดิม',
            tone: 'info',
            headline: `เลือกเก็บนิสัย ${oldDef.icon} ${oldDef.name}`,
            detailRows: [
              { label: 'จุดเด่น', value: `+ ${oldDef.upsideText}`, accent: 'success' },
              { label: 'จุดด้อย', value: `- ${oldDef.downsideText}`, accent: 'warn' },
            ],
          },
        ],
      };
    } else {
      showToast(res.message, res.success ? 'info' : 'error');
    }
    onUpdate();
  });

  container.querySelector('#btn-nature-accept-new')?.addEventListener('click', () => {
    const prog = researchManager.ensureReset();
    const pn = prog.pendingNatureResult;
    const res = researchManager.resolvePendingNatureChoice(true);
    if (res.success && pn) {
      const heroMeta = HERO_MAP.get(pn.heroId);
      const oldDef = getPetNatureDef(pn.oldNatureId);
      const newDef = getPetNatureDef(pn.newNatureId);
      activeSummaryModal = {
        title: 'สรุปผลการปรับนิสัย',
        subtitle: heroMeta?.name || pn.heroId,
        tone: 'success',
        entries: [
          {
            heroId: pn.heroId,
            heroName: heroMeta?.name || pn.heroId,
            badgeText: 'เปลี่ยนนิสัยแล้ว',
            tone: 'success',
            headline: `เปลี่ยนเป็น ${newDef.icon} ${newDef.name}`,
            detailRows: [
              { label: 'นิสัยเดิม', value: `${oldDef.icon} ${oldDef.name}` },
              { label: 'จุดเด่นใหม่', value: `+ ${newDef.upsideText}`, accent: 'success' },
              { label: 'จุดด้อยใหม่', value: `- ${newDef.downsideText}`, accent: 'warn' },
            ],
          },
        ],
      };
    } else {
      showToast(res.message, res.success ? 'success' : 'error');
    }
    onUpdate();
  });
}
