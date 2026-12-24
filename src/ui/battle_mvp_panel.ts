import { getAllHeroes, type TurnEvent } from '../engine/combat';
import {
  saveManager,
  getHeroExpToNextLevel,
  getHeroMaxLevel,
  type HeroExpGrantResult,
} from '../engine/save_manager';
import { getPetSpriteSet } from './pet_sprites';

export interface BattleMvpHeroStat {
  id: string;
  name: string;
  element: string;
  role: string;
  damage: number;
  healAndShield: number;
  tankCover: number;
  interrupts: number;
  actions: number;
  mvpScore: number;
  isMvp: boolean;
  mvpTitle: string;
}

export interface BattleMvpSummary {
  heroes: BattleMvpHeroStat[];
  mvp: BattleMvpHeroStat | null;
  totalDamage: number;
  totalHealAndShield: number;
  totalTankCover: number;
  totalInterrupts: number;
}

const HERO_LIST = getAllHeroes();
const HERO_BY_NAME = new Map(HERO_LIST.map(h => [h.name, h]));

const INTERRUPT_KEYWORDS = ['ลด ATB', 'สตัน', 'แช่แข็ง', 'หลับ', 'กลายเป็นหิน', 'ใบ้', 'สกัดไม้ตาย', 'ตัดเกจ ATB'];

export function computeBattleMvpSummary(
  logs: ReadonlyArray<TurnEvent>,
  rosterHint?: Array<{ id: string; name: string; element?: string; role?: string }>
): BattleMvpSummary {
  const map = new Map<string, BattleMvpHeroStat>();

  const ensureHero = (name: string): BattleMvpHeroStat | null => {
    const clean = (name || '').trim();
    if (!clean || clean === '-' || clean === 'ลานประลอง PvP' || clean === 'ไม้กายสิทธิ์วาทยากร') {
      return null;
    }
    const existing = map.get(clean);
    if (existing) return existing;
    const hint = rosterHint?.find(r => r.name === clean);
    const meta = HERO_BY_NAME.get(clean);
    const stat: BattleMvpHeroStat = {
      id: hint?.id || meta?.id || '',
      name: clean,
      element: hint?.element || meta?.element || 'neutral',
      role: hint?.role || meta?.role || '',
      damage: 0,
      healAndShield: 0,
      tankCover: 0,
      interrupts: 0,
      actions: 0,
      mvpScore: 0,
      isMvp: false,
      mvpTitle: '',
    };
    map.set(clean, stat);
    return stat;
  };

  if (rosterHint) {
    for (const r of rosterHint) {
      ensureHero(r.name);
    }
  }

  for (const ev of logs) {
    if (ev.actorSide === 'A') {
      const hero = ensureHero(ev.actorName);
      if (hero) {
        if (ev.actionType === 'normal' || ev.actionType === 'skill' || ev.actionType === 'signature' || ev.actionType === 'ability') {
          if (ev.actionType !== 'ability') hero.actions++;
          hero.damage += Math.max(0, Math.round(ev.damage || 0));
          hero.healAndShield += Math.max(0, Math.round((ev.healed || 0) + (ev.shieldGained || 0)));
          const effJoined = `${(ev.appliedEffects || []).join(' ')} ${ev.message || ''}`;
          if (INTERRUPT_KEYWORDS.some(kw => effJoined.includes(kw))) {
            hero.interrupts++;
          }
        }
      }
    } else if (ev.actorSide === 'B' && ev.targetHits && ev.targetHits.length > 0) {
      // นับดาเมจที่ Tank ฝั่ง A กางโล่รับแทนเพื่อน (isTankCover)
      for (const h of ev.targetHits) {
        if (h.isTankCover && h.damage > 0) {
          const tank = ensureHero(h.targetName);
          if (tank) {
            tank.tankCover += Math.round(h.damage);
          }
        }
      }
    }
  }

  const heroes = Array.from(map.values()).filter(
    h => h.damage > 0 || h.healAndShield > 0 || h.tankCover > 0 || h.interrupts > 0 || h.actions > 0
  );

  for (const h of heroes) {
    h.mvpScore = Math.round(h.damage + h.healAndShield * 0.9 + h.tankCover * 1.1 + h.interrupts * 120);
  }

  heroes.sort((a, b) => b.mvpScore - a.mvpScore || b.damage - a.damage);

  const mvp = heroes[0] ?? null;
  if (mvp) {
    mvp.isMvp = true;
    if (mvp.tankCover >= mvp.damage && mvp.tankCover >= mvp.healAndShield && mvp.tankCover > 0) {
      mvp.mvpTitle = '🛡️ โล่พิทักษ์ทีม';
    } else if (mvp.healAndShield > mvp.damage && mvp.healAndShield > 0) {
      mvp.mvpTitle = '💚 จอมฟื้นฟู';
    } else if (mvp.interrupts >= 2 && mvp.interrupts * 180 >= mvp.damage * 0.45) {
      mvp.mvpTitle = '⚡ จอมขัดจังหวะ';
    } else {
      mvp.mvpTitle = '⚔️ ดาเมจสูงสุด';
    }
  }

  return {
    heroes,
    mvp,
    totalDamage: heroes.reduce((s, h) => s + h.damage, 0),
    totalHealAndShield: heroes.reduce((s, h) => s + h.healAndShield, 0),
    totalTankCover: heroes.reduce((s, h) => s + h.tankCover, 0),
    totalInterrupts: heroes.reduce((s, h) => s + h.interrupts, 0),
  };
}

export function renderBattleMvpPanelHtml(summary: BattleMvpSummary): string {
  if (!summary.heroes.length || !summary.mvp) return '';

  const maxBarVal = Math.max(
    1,
    ...summary.heroes.map(h => Math.max(h.damage, h.healAndShield + h.tankCover))
  );

  const mvpSprite = summary.mvp.id ? getPetSpriteSet(summary.mvp.id) : null;
  const mvpAvatarHtml = mvpSprite?.idle
    ? `<img src="${mvpSprite.idle}" alt="${summary.mvp.name}" class="bmvp-avatar-img" />`
    : `<span class="bmvp-avatar-fallback">🏆</span>`;

  const rowsHtml = summary.heroes
    .map(h => {
      const dmgPct = Math.min(100, Math.round((h.damage / maxBarVal) * 100));
      const supVal = h.healAndShield + h.tankCover;
      const supPct = Math.min(100, Math.round((supVal / maxBarVal) * 100));
      const sprite = h.id ? getPetSpriteSet(h.id) : null;
      const miniIcon = sprite?.idle
        ? `<img src="${sprite.idle}" alt="${h.name}" class="bmvp-row-img" />`
        : '';

      return `
        <div class="bmvp-row ${h.isMvp ? 'is-mvp' : ''}">
          <div class="bmvp-row-head">
            <div class="bmvp-row-name">
              ${miniIcon}
              <strong>${h.name}</strong>
              ${h.isMvp ? `<span class="bmvp-crown-tag">👑 MVP</span>` : ''}
            </div>
            <div class="bmvp-row-nums">
              <span class="bmvp-num-dmg" title="ดาเมจรวมที่ทำได้">⚔️ ${h.damage.toLocaleString()}</span>
              ${h.healAndShield > 0 ? `<span class="bmvp-num-heal" title="ฮีล + เกราะ">💚 ${h.healAndShield.toLocaleString()}</span>` : ''}
              ${h.tankCover > 0 ? `<span class="bmvp-num-cover" title="รับดาเมจแทนเพื่อน">🛡️ ${h.tankCover.toLocaleString()}</span>` : ''}
              ${h.interrupts > 0 ? `<span class="bmvp-num-cc" title="จำนวนครั้งที่ขัดจังหวะ ATB/CC">⏱️ ×${h.interrupts}</span>` : ''}
            </div>
          </div>
          <div class="bmvp-bars">
            <div class="bmvp-bar-track" title="ดาเมจ: ${h.damage.toLocaleString()}">
              <div class="bmvp-bar-fill is-dmg" style="width:${dmgPct}%"></div>
            </div>
            ${supVal > 0 ? `
              <div class="bmvp-bar-track is-sup-track" title="ฮีล/เกราะ/รับแทน: ${supVal.toLocaleString()}">
                <div class="bmvp-bar-fill is-sup" style="width:${supPct}%"></div>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="battle-mvp-panel" aria-label="สรุปสถิติการต่อสู้และ MVP">
      <div class="bmvp-spotlight">
        <div class="bmvp-spotlight-left">
          <div class="bmvp-avatar-wrap">${mvpAvatarHtml}</div>
          <div class="bmvp-spotlight-info">
            <div class="bmvp-badge-line">
              <span class="bmvp-mvp-pill">🏆 MVP ประจำศึก</span>
              <span class="bmvp-title-pill">${summary.mvp.mvpTitle}</span>
            </div>
            <div class="bmvp-mvp-name">${summary.mvp.name}</div>
          </div>
        </div>
        <div class="bmvp-spotlight-totals">
          <div><span>⚔️ ดาเมจทีม</span><strong>${summary.totalDamage.toLocaleString()}</strong></div>
          ${summary.totalHealAndShield > 0 ? `<div><span>💚 ฮีล/เกราะ</span><strong>${summary.totalHealAndShield.toLocaleString()}</strong></div>` : ''}
          ${summary.totalInterrupts > 0 ? `<div><span>⏱️ ขัดจังหวะ</span><strong>${summary.totalInterrupts} ครั้ง</strong></div>` : ''}
        </div>
      </div>
      <div class="bmvp-rows">
        ${rowsHtml}
      </div>
    </div>
  `;
}

export function renderBattleExpSummaryHtml(expResults?: HeroExpGrantResult[]): string {
  if (!expResults || expResults.length === 0) return '';
  const save = saveManager.getData();
  const rowsHtml = expResults
    .map(res => {
      const meta = HERO_LIST.find(h => h.id === res.heroId);
      const owned = save.ownedHeroes[res.heroId];
      const sprite = getPetSpriteSet(res.heroId);
      const name = meta?.name || res.heroId;
      const curLv = owned?.level ?? res.levelAfter;
      const maxLv = owned
        ? getHeroMaxLevel(saveManager.getHeroRebirthCount(res.heroId), owned.stars || 1)
        : curLv;
      const isMax = curLv >= maxLv;
      const needExp = getHeroExpToNextLevel(curLv);
      const curExp = isMax ? needExp : Math.max(0, Math.floor(owned?.exp || 0));
      const pct = isMax ? 100 : Math.min(100, Math.round((curExp / Math.max(1, needExp)) * 100));
      const lvGain = Math.max(0, res.levelAfter - res.levelBefore);
      const avatarHtml = sprite?.idle
        ? `<img src="${sprite.idle}" alt="${name}" class="bexp-avatar-img" />`
        : `<span class="bexp-avatar-fallback">🐾</span>`;

      return `
        <div class="bexp-row${res.leveledUp ? ' is-leveled-up' : ''}">
          <div class="bexp-avatar">${avatarHtml}</div>
          <div class="bexp-info">
            <div class="bexp-head">
              <strong class="bexp-name">${name}</strong>
              <div class="bexp-badges">
                ${
                  res.leveledUp
                    ? `<span class="bexp-lvup-pill">🎉 LV UP! Lv.${res.levelBefore} ➜ Lv.${res.levelAfter} (+${lvGain})</span>`
                    : `<span class="bexp-lv-pill">Lv.${curLv}${isMax ? ' MAX' : ''}</span>`
                }
                <span class="bexp-gain-pill">${res.expGained > 0 ? `+${res.expGained.toLocaleString()} EXP` : isMax ? 'MAX' : '+0 EXP'}</span>
              </div>
            </div>
            <div class="bexp-bar-row">
              <div class="bexp-track">
                <div class="bexp-fill${isMax ? ' is-max' : ''}" style="width:${pct}%;"></div>
              </div>
              <span class="bexp-pct">${isMax ? 'MAX' : `${curExp.toLocaleString()}/${needExp.toLocaleString()}`}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div class="battle-exp-summary-panel">
      <div class="bexp-panel-title">✨ ค่าประสบการณ์ที่ได้รับ (Pet EXP & Level Up)</div>
      <div class="bexp-rows-list">
        ${rowsHtml}
      </div>
    </div>
  `;
}

export function injectBattleMvpPanelIntoModal(
  modalEl: HTMLElement | null,
  logs: ReadonlyArray<TurnEvent>,
  rosterHint?: Array<{ id: string; name: string; element?: string; role?: string }>,
  expResults?: HeroExpGrantResult[]
): void {
  if (!modalEl) return;
  modalEl.classList.add('is-right-docked-result');

  const insertPanel = (el: HTMLElement) => {
    const scrollableBody = modalEl.querySelector('.tower-result-body') as HTMLElement | null;
    if (scrollableBody) {
      scrollableBody.appendChild(el);
      return;
    }

    const footerTarget =
      modalEl.querySelector('.modal-footer-actions') ||
      modalEl.querySelector('.result-actions') ||
      modalEl.querySelector('.tower-result-actions') ||
      modalEl.querySelector('.dungeon-result-actions') ||
      modalEl.querySelector('.pvp-result-actions') ||
      modalEl.querySelector('#btn-dungeon-result-retry')?.parentElement ||
      modalEl.querySelector('#btn-tower-result-next')?.parentElement ||
      modalEl.querySelector('#btn-tower-result-back')?.parentElement ||
      modalEl.querySelector('#btn-pvp-result-back')?.parentElement ||
      modalEl.querySelector('#btn-boss-rush-back')?.parentElement;

    if (footerTarget && footerTarget.parentElement) {
      footerTarget.parentElement.insertBefore(el, footerTarget);
    } else {
      const body = modalEl.querySelector('.modal-body-scrollable') || modalEl.querySelector('.modal-card') || modalEl;
      body.appendChild(el);
    }
  };

  // 1. แทรกสรุป Pet EXP & Level Up (ถ้ามี)
  if (expResults && expResults.length > 0 && !modalEl.querySelector('.battle-exp-summary-panel')) {
    const expHtml = renderBattleExpSummaryHtml(expResults);
    if (expHtml) {
      const expWrap = document.createElement('div');
      expWrap.innerHTML = expHtml;
      const expEl = expWrap.firstElementChild as HTMLElement | null;
      if (expEl) insertPanel(expEl);
    }
  }

  // 2. แทรกสรุปผลการต่อสู้ MVP ของสัตว์เลี้ยง
  if (!logs.length || modalEl.querySelector('.battle-mvp-panel')) return;
  const summary = computeBattleMvpSummary(logs, rosterHint);
  const html = renderBattleMvpPanelHtml(summary);
  if (!html) return;

  const wrap = document.createElement('div');
  wrap.innerHTML = html;
  const panelEl = wrap.firstElementChild as HTMLElement | null;
  if (!panelEl) return;
  insertPanel(panelEl);
}
