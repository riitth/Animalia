/**
 * Incubator & Hatching View (Phase 2 - Task 2.1 & 2.4)
 * หน้าจอตู้ฟักไข่ 2 ช่อง, การนับเวลาถอยหลังแบบเรียลไทม์, เร่งเวลาด้วยพลังอบอุ่น, และการกะเทาะสุ่มฮีโร่
 */

import {
  saveManager,
  EggType,
  EGG_CONFIG,
  getEggHatchRateConfig,
  EGG_RARITY_ORDER,
  getInstantHatchCrystalCost,
} from '../engine/save_manager';
import { renderNatureBadgeHtml } from '../engine/pet_nature';
import { renderResourceIconHtml } from '../engine/storage_manager';
import { getAllHeroes, getAllElements, computeHeroStats } from '../engine/combat';
import { getPetSpriteSet } from './pet_sprites';
import { formatHeroSignatureDescription } from './heroes_view';
import { audioManager } from '../engine/audio_manager';
import { showToast } from './toast';

const HERO_MAP = new Map(getAllHeroes().map(h => [h.id, h]));
const ELEMENT_MAP = new Map(getAllElements().map(e => [e.id, e]));

export function renderIncubatorViewHtml(): string {
  const save = saveManager.getData();
  const inv = save.inventory;
  const slots = save.incubatorSlots;
  const now = Date.now();

  return `
    <div class="incubator-view-container is-compact-incubator">
      <!-- Compact Header & Egg Inventory Summary Bar -->
      <div class="incubator-hero-banner is-compact">
        <div class="incubator-banner-left">
          <div class="banner-title-row">
            <span class="inc-main-title">🥚 ตู้ฟักไข่วิญญาณ (Soul Incubator)</span>
            <span class="inc-sub-hint">ฟักไข่ปลุกสัตว์ฮีโร่หรือรับเศษวิญญาณ • 2 ช่องฟัก</span>
          </div>
          <div class="incubator-quick-stock-row">
            <span class="inc-stock-pill">${renderResourceIconHtml('normal_eggs', '🥚')} ธรรมดา <b>${inv.normalEggs}</b> <small>(10น.)</small></span>
            <span class="inc-stock-pill gold">${renderResourceIconHtml('gold_eggs', '🟡')} ทองคำ <b>${inv.goldEggs}</b> <small>(4ชม.)</small></span>
            <span class="inc-stock-pill mythic">${renderResourceIconHtml('mythic_eggs', '🟣')} มายา <b>${inv.mythicEggs}</b> <small>(12ชม.)</small></span>
            <span class="inc-stock-pill warmth">${renderResourceIconHtml('warmth', '🔥')} อบอุ่น <b>${inv.warmth}</b></span>
          </div>
        </div>
        <div class="pity-counter-box is-compact">
          <span class="pity-icon">👑</span>
          <div class="pity-info">
            <div class="pity-text">การันตี <b>SS</b> (ไข่ทอง): อีก <strong>${30 - save.pityCounterSS}</strong>/30 ฟอง</div>
            <div class="pity-bar-wrap">
              <div class="pity-bar-fill" style="width: ${(save.pityCounterSS / 30) * 100}%;"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2 Incubator Slots Row (Balanced 2-Column Compact Layout) -->
      <div class="incubator-slots-grid is-two-col">
        ${[0, 1].map(slotIdx => {
          const slot = slots[slotIdx];
          if (!slot) {
            return `
              <div class="incubator-chamber empty is-compact" data-slot-idx="${slotIdx}">
                <div class="chamber-header">
                  <span class="chamber-tag">ช่องฟักที่ ${slotIdx + 1}</span>
                  <span class="status-pill empty">⚪ ว่างเปล่า</span>
                </div>
                <div class="chamber-center-graphic is-compact">
                  <div class="empty-egg-nest">🪹</div>
                  <div class="chamber-hint">เลือกวางไข่อัญเชิญเพื่อเริ่มฟัก</div>
                </div>
                <div class="chamber-actions-group is-three-col">
                  <button class="btn btn-sm btn-outline-white btn-place-egg" data-slot-idx="${slotIdx}" data-egg-type="normal" ${inv.normalEggs <= 0 ? 'disabled' : ''}>
                    <span class="place-egg-icon">${renderResourceIconHtml('normal_eggs', '🥚')}</span>
                    <span class="place-egg-label">วางไข่ธรรมดา (${inv.normalEggs})</span>
                  </button>
                  <button class="btn btn-sm btn-gold btn-place-egg" data-slot-idx="${slotIdx}" data-egg-type="gold" ${inv.goldEggs <= 0 ? 'disabled' : ''}>
                    <span class="place-egg-icon">${renderResourceIconHtml('gold_eggs', '🟡')}</span>
                    <span class="place-egg-label">วางไข่ทองคำ (${inv.goldEggs})</span>
                  </button>
                  <button class="btn btn-sm btn-outline btn-place-egg" data-slot-idx="${slotIdx}" data-egg-type="mythic" ${inv.mythicEggs <= 0 ? 'disabled' : ''}>
                    <span class="place-egg-icon">${renderResourceIconHtml('mythic_eggs', '🟣')}</span>
                    <span class="place-egg-label">วางไข่มายา (${inv.mythicEggs})</span>
                  </button>
                </div>
              </div>
            `;
          }

          // Occupied Slot
          const elapsed = now - slot.startTime;
          const remainingMs = Math.max(0, slot.durationMs - elapsed);
          const isReady = remainingMs === 0;
          const progressPct = Math.min(100, (elapsed / slot.durationMs) * 100);

          const eggResId = slot.eggType === 'gold' ? 'gold_eggs' : slot.eggType === 'mythic' ? 'mythic_eggs' : 'normal_eggs';
          const eggEmoji = slot.eggType === 'gold' ? '🟡' : slot.eggType === 'mythic' ? '🟣' : '🥚';
          const eggVisualHtml = renderResourceIconHtml(eggResId, eggEmoji, 'res-item-icon-img inc-egg-hero-img');
          const eggTypeName = slot.eggType === 'gold' ? 'ไข่ทองคำ' : slot.eggType === 'mythic' ? 'ไข่มายา' : 'ไข่ธรรมดา';
          const instantCost = getInstantHatchCrystalCost(remainingMs);
          const canAffordInstant = inv.crystals >= instantCost;

          return `
            <div class="incubator-chamber occupied is-compact ${slot.eggType} ${isReady ? 'ready-to-hatch' : ''}" data-slot-idx="${slotIdx}">
              <div class="chamber-header">
                <span class="chamber-tag">ช่องฟักที่ ${slotIdx + 1} • ${eggTypeName}</span>
                <span class="status-pill ${isReady ? 'ready' : 'incubating'}">
                  ${isReady ? '🐣 พร้อมกะเทาะ!' : '⏳ กำลังอบอุ่น'}
                </span>
              </div>

              <div class="chamber-center-graphic is-compact is-occupied">
                <div class="incubating-egg-visual ${isReady ? 'pulse-ready' : 'float-warm'}">${eggVisualHtml}</div>
                <div class="chamber-timer-col">
                  <div class="egg-timer-display" id="slot-timer-${slotIdx}">
                    ${isReady ? 'พร้อมกะเทาะฟักแล้ว!' : formatRemainingTime(remainingMs)}
                  </div>
                  <div class="chamber-progress-bar-wrap">
                    <div class="chamber-progress-bar-fill" style="width: ${progressPct}%;"></div>
                  </div>
                </div>
              </div>

              <div class="chamber-actions-group">
                ${isReady ? `
                  <button class="btn btn-md btn-success btn-hatch-egg pulse-btn" data-slot-idx="${slotIdx}">
                    🐣 กะเทาะเปลือกไข่! (Hatch Now)
                  </button>
                ` : `
                  <div class="speedup-row">
                    <button class="btn btn-xs btn-outline-warmth btn-warm-slot" data-slot-idx="${slotIdx}" ${inv.warmth <= 0 ? 'disabled' : ''}>
                      🔥 พลังอบอุ่น -10 นาที (มี ${inv.warmth})
                    </button>
                    <button class="btn btn-xs btn-outline-crystals btn-instant-slot" id="slot-instant-btn-${slotIdx}" data-slot-idx="${slotIdx}" ${!canAffordInstant ? 'disabled' : ''} title="คำนวณตามเวลาคงเหลือ (5 💎 / 10 นาที)">
                      💎 ฟักทันที (${instantCost.toLocaleString()} 💎)
                    </button>
                  </div>
                `}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Compact Gacha Rate Strip (Dynamic from Admin Egg Hatch Rate Config) -->
      ${(() => {
        const rateCfg = getEggHatchRateConfig();
        const fmtEggRates = (t: EggType): string => {
          const rMap = rateCfg[t];
          return EGG_RARITY_ORDER
            .filter(r => rMap[r] > 0)
            .map(r => `${r} ${Number.isInteger(rMap[r]) ? rMap[r] : rMap[r].toFixed(1)}%`)
            .join(' • ');
        };
        return `
      <div class="incubator-rates-strip">
        <div class="rates-strip-head">📊 อัตราการฟักฮีโร่:</div>
        <div class="rates-strip-items">
          <span class="rate-chip">🥚 <b>ธรรมดา:</b> ${fmtEggRates('normal')}</span>
          <span class="rate-chip">🟡 <b>ทองคำ:</b> ${fmtEggRates('gold')}</span>
          <span class="rate-chip">🟣 <b>มายา:</b> ${fmtEggRates('mythic')}</span>
        </div>
        <div class="rates-strip-note">* ตัวซ้ำแปลงเป็นเศษวิญญาณอัตโนมัติ (B:10, A:20, S:50, SS:100)</div>
      </div>`;
      })()}

      <!-- Hatch Modal Root -->
      <div id="hatch-result-modal-root"></div>
    </div>
  `;
}

function formatRemainingTime(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')} นาที`;
}

export function bindIncubatorEvents(container: HTMLElement, onIncubatorChanged: () => void) {
  // Place Egg
  container.querySelectorAll('.btn-place-egg').forEach(btn => {
    btn.addEventListener('click', () => {
      const slotIdx = Number((btn as HTMLElement).dataset.slotIdx);
      const eggType = (btn as HTMLElement).dataset.eggType as EggType;
      if (isNaN(slotIdx) || !eggType) return;

      const res = saveManager.placeEgg(slotIdx, eggType);
      if (res.success) {
        const eggLabel = eggType === 'gold' ? 'ทองคำ' : eggType === 'mythic' ? 'มายา' : 'ธรรมดา';
        showToast(`🥚 วางไข่${eggLabel} ในช่องที่ ${slotIdx + 1} สำเร็จ! กำลังเริ่มฟัก...`, 'info');
        onIncubatorChanged();
      } else {
        showToast(`❌ วางไข่ไม่สำเร็จ: ${res.error}`, 'error');
      }
    });
  });

  // Warm up slot (-10 mins)
  container.querySelectorAll('.btn-warm-slot').forEach(btn => {
    btn.addEventListener('click', () => {
      const slotIdx = Number((btn as HTMLElement).dataset.slotIdx);
      const res = saveManager.applyWarmth(slotIdx, 1);
      if (res.success) {
        showToast(`🔥 ใช้พลังอบอุ่น 1 แต้ม! ลดเวลาฟักลง ${res.minutesReduced || 10} นาที`, 'gold');
        onIncubatorChanged();
      } else {
        showToast(`❌ ${res.error}`, 'error');
      }
    });
  });

  // Instant hatch with Crystals (scaled by remaining time: 5 crystals per 10 mins)
  container.querySelectorAll('.btn-instant-slot').forEach(btn => {
    btn.addEventListener('click', () => {
      const slotIdx = Number((btn as HTMLElement).dataset.slotIdx);
      const res = saveManager.instantHatchSlotWithCrystals(slotIdx);
      if (res.success) {
        audioManager.playSfx('sfx_upgrade_success');
        showToast(`💎 ใช้ ${(res.crystalsSpent ?? 0).toLocaleString()} เพชร เร่งฟักทันทีสำเร็จ! ไข่พร้อมกะเทาะแล้ว`, 'success');
        onIncubatorChanged();
      } else {
        showToast(`❌ ${res.error || 'ไม่สามารถเร่งฟักได้'}`, 'error');
      }
    });
  });

  // Hatch Egg Now
  container.querySelectorAll('.btn-hatch-egg').forEach(btn => {
    btn.addEventListener('click', () => {
      const slotIdx = Number((btn as HTMLElement).dataset.slotIdx);
      const eggTypeBeforeHatch: EggType = saveManager.getData().incubatorSlots[slotIdx]?.eggType || 'normal';
      const res = saveManager.hatchEgg(slotIdx);
      if (res.success && res.hero) {
        showHatchResultModal(container, res, onIncubatorChanged, eggTypeBeforeHatch);
      } else {
        showToast(`❌ ไม่สามารถกะเทาะไข่ได้: ${res.error}`, 'error');
      }
    });
  });
}

function showHatchResultModal(
  container: HTMLElement,
  hatchResult: ReturnType<typeof saveManager.hatchEgg>,
  onClose: () => void,
  eggType: EggType = 'normal'
) {
  const heroId = hatchResult.hero!.heroId;
  const heroMeta = HERO_MAP.get(heroId);
  const rarity = ((heroMeta?.rarity || 'B') as 'B' | 'A' | 'S' | 'SS');
  const rarityLower = rarity.toLowerCase();
  const el = heroMeta ? ELEMENT_MAP.get(heroMeta.element) : null;
  const stats = computeHeroStats(heroId, 1, 1);
  const spriteSet = getPetSpriteSet(heroId);
  const eggEmoji = eggType === 'gold' ? '🟡' : eggType === 'mythic' ? '🟣' : '🥚';

  // กำหนดระยะเวลาและข้อความแอนิเมชันตามระดับความหายาก B / A / S / SS
  const tierConfig: Record<'B' | 'A' | 'S' | 'SS', {
    durationMs: number;
    openingTitle: string;
    openingSub: string;
    particleCount: number;
  }> = {
    B: {
      durationMs: 650,
      openingTitle: 'กำลังกะเทาะเปลือกไข่...',
      openingSub: 'แสงวิญญาณพื้นฐานส่องสว่าง',
      particleCount: 0,
    },
    A: {
      durationMs: 1250,
      openingTitle: '✨ พลังวิญญาณระดับ A กำลังตื่นขึ้น...',
      openingSub: 'วงแหวนแสงพิสุทธิ์โอบล้อมเปลือกไข่',
      particleCount: 6,
    },
    S: {
      durationMs: 1850,
      openingTitle: '🌈 แสงนัวหลากสีระดับ S พวยพุ่ง!',
      openingSub: 'ลำแสงปริซึมเจ็ดสีหมุนวนรอบไข่อัญเชิญ',
      particleCount: 12,
    },
    SS: {
      durationMs: 2500,
      openingTitle: '⚡ จุติสัตว์เทพบรรพกาลระดับ SS!! ⚡',
      openingSub: 'คลื่นมหาพลังระเบิดมิติสั่นสะเทือนทั้งพงไพร!',
      particleCount: 20,
    },
  };

  const cfg = tierConfig[rarity] || tierConfig.B;
  const particlesHtml = Array.from({ length: cfg.particleCount }, (_, idx) => {
    const angle = Math.round((360 / Math.max(1, cfg.particleCount)) * idx);
    const delay = ((idx % 6) * 0.12).toFixed(2);
    return `<span class="hatch-fx-particle p-${idx}" style="--p-angle:${angle}deg; --p-delay:${delay}s;"></span>`;
  }).join('');

  const animalPortraitHtml = spriteSet
    ? `
      <img
        src="${spriteSet.idle}"
        class="hatched-pet-sprite-img"
        alt="${heroMeta?.name || heroId}"
      />
    `
    : `<span class="hatched-fallback-icon">${el?.icon || '🐾'}</span>`;

  const modalEl = document.createElement('div');
  modalEl.className = `modal-backdrop hatch-modal-backdrop tier-${rarityLower}`;
  modalEl.innerHTML = `
    <div class="hatch-stage-wrapper tier-${rarityLower} is-opening" id="hatch-stage-wrapper">
      <!-- PHASE 1: TIERED EGG OPENING ANIMATION (B / A / S / SS) -->
      <div class="hatch-opening-cinematic tier-${rarityLower}" id="hatch-opening-cinematic" role="button" tabindex="0" title="แตะเพื่อเปิดทันที">
        <div class="hatch-aura-bg tier-${rarityLower}"></div>
        ${rarity === 'A' || rarity === 'S' || rarity === 'SS' ? `<div class="hatch-halo-ring ring-1 tier-${rarityLower}"></div>` : ''}
        ${rarity === 'S' || rarity === 'SS' ? `<div class="hatch-rotating-rays rays-primary tier-${rarityLower}"></div>` : ''}
        ${rarity === 'SS' ? `
          <div class="hatch-rotating-rays rays-secondary tier-ss"></div>
          <div class="hatch-halo-ring ring-2 tier-ss"></div>
          <div class="hatch-supernova-shockwave"></div>
        ` : ''}
        <div class="hatch-particles-layer">${particlesHtml}</div>

        <div class="hatch-egg-actor tier-${rarityLower}">
          <span class="egg-shell-emoji">${eggEmoji}</span>
        </div>

        <div class="hatch-opening-caption">
          <div class="opening-title">${cfg.openingTitle}</div>
          <div class="opening-sub">${cfg.openingSub}</div>
          <div class="opening-skip-hint">แตะหน้าจอเพื่อข้ามแอนิเมชัน ⏭</div>
        </div>
      </div>

      <!-- PHASE 2: HATCHED ANIMAL REVEAL CARD (WITH REAL ANIMAL ARTWORK) -->
      <div class="hatch-result-modal tier-${rarityLower}" id="hatch-result-card">
        <div class="hatch-reveal-burst tier-${rarityLower}"></div>
        <div class="hatch-card-top-bar">
          <span class="hatch-header-tag">
            ${hatchResult.isNew ? '🎉 ยินดีด้วย! ได้รับสัตว์ฮีโร่ตัวใหม่!' : '✨ ได้รับสัตว์ซ้ำ แปลงเป็นเศษวิญญาณ'}
          </span>
          <span class="roster-rarity-pill rarity-${rarity}">RANK ${rarity}</span>
        </div>

        <div class="hatch-main-showcase">
          <div class="hatched-pet-portrait-box tier-${rarityLower}" style="--elem-color:${el?.color || '#ffd54f'};">
            <div class="portrait-inner-aura tier-${rarityLower}"></div>
            ${animalPortraitHtml}
            <span class="hatched-elem-corner-badge" style="background:${el?.color || '#5c4033'};">
              ${el?.icon || '🐾'} ${el?.name || ''}
            </span>
          </div>

          <div class="hatched-info-col">
            <h2 class="hatched-name">${heroMeta?.name || heroId}</h2>
            <div class="hatched-meta">
              <span class="hatched-role-chip">สาย ${heroMeta?.role || 'Fighter'} • ${heroMeta?.archetype || ''}</span>
              ${hatchResult.isNew ? renderNatureBadgeHtml(hatchResult.hero?.natureId, false) : ''}
            </div>

            ${!hatchResult.isNew ? `
              <div class="hatched-shards-box">
                🧩 ได้รับเศษวิญญาณ <strong>+${hatchResult.shardsGained} ชิ้น</strong> เข้าคลัง (ใช้ปลุกพลังอัปดาว!)
              </div>
            ` : `
              <div class="hatched-stats-panel">
                <div class="hatched-primary-stats-row" title="ค่าพื้นฐานหลัก (STR / AGI / STA)">
                  <div class="hatch-stat-chip is-str">
                    <span class="hsc-lbl">💪 STR</span>
                    <strong class="hsc-val">${Math.round(stats.str)}</strong>
                  </div>
                  <div class="hatch-stat-chip is-agi">
                    <span class="hsc-lbl">⚡ AGI</span>
                    <strong class="hsc-val">${Math.round(stats.agi)}</strong>
                  </div>
                  <div class="hatch-stat-chip is-sta">
                    <span class="hsc-lbl">🛡️ STA</span>
                    <strong class="hsc-val">${Math.round(stats.sta)}</strong>
                  </div>
                </div>
                <div class="hatched-combat-stats-row" title="ค่าพลังต่อสู้เริ่มต้น (Lv.1 ★1)">
                  <div class="hatch-stat-chip is-combat">
                    <span class="hsc-lbl">HP</span>
                    <strong class="hsc-val">${Math.round(stats.maxHp)}</strong>
                  </div>
                  <div class="hatch-stat-chip is-combat">
                    <span class="hsc-lbl">ATK</span>
                    <strong class="hsc-val">${Math.round(stats.atk)}</strong>
                  </div>
                  <div class="hatch-stat-chip is-combat">
                    <span class="hsc-lbl">DEF</span>
                    <strong class="hsc-val">${Math.round(stats.def)}</strong>
                  </div>
                  <div class="hatch-stat-chip is-combat">
                    <span class="hsc-lbl">SPD</span>
                    <strong class="hsc-val">${Math.round(stats.spd)}</strong>
                  </div>
                </div>
              </div>
              <div class="hatched-ability-note">
                <strong>🌟 ${heroMeta?.ability.name || 'ความสามารถเฉพาะตัว'}:</strong> ${heroMeta?.ability.description || ''}
              </div>
              <div class="hatched-signature-note">
                <strong>🔥 ท่าไม้ตาย • ${heroMeta?.signatureName || 'ท่าไม้ตายประจำตัว'}:</strong> ${formatHeroSignatureDescription(heroMeta)}
              </div>
            `}
          </div>
        </div>

        <div class="hatch-actions">
          <button class="btn btn-primary btn-md" id="btn-close-hatch-modal">
            ✓ ตกลง (รับเข้าคลัง)
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modalEl);

  // เล่นเสียงประกอบตามระดับความหายาก
  if (rarity === 'SS') {
    audioManager.playSfx('sfx_sig_cutin');
  } else if (rarity === 'S') {
    audioManager.playSfx('sfx_cast_windup');
  } else {
    audioManager.playSfx('sfx_ui_modal');
  }

  const stageWrapper = modalEl.querySelector<HTMLElement>('#hatch-stage-wrapper');
  let revealed = false;
  const revealNow = () => {
    if (revealed) return;
    revealed = true;
    window.clearTimeout(revealTimer);
    stageWrapper?.classList.remove('is-opening');
    stageWrapper?.classList.add('is-revealed');
    if (rarity === 'SS') {
      audioManager.playSfx('sfx_sig_impact');
    } else if (rarity === 'S' || rarity === 'A') {
      audioManager.playSfx('sfx_victory_fanfare');
    }
  };

  const revealTimer = window.setTimeout(revealNow, cfg.durationMs);

  modalEl.querySelector('#hatch-opening-cinematic')?.addEventListener('click', () => {
    revealNow();
  });

  modalEl.querySelector('#btn-close-hatch-modal')?.addEventListener('click', () => {
    window.clearTimeout(revealTimer);
    modalEl.remove();
    onClose();
  });
}
