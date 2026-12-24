/**
 * TowerView: หน้าจอหอคอยท้าทาย (เฟส 4.2) — "หอคอยพันธสัญญาแห่งสมดุล" (The Spire of Eclipsed Echoes)
 *
 * รองรับ:
 * 1. แถบเลือกเขตหอคอย 9 เขต (ชั้น 1–100) เชื่อมโยงเนื้อเรื่องหลักทั้ง 8 บท + ยอดหอคอยสุริยคราส
 * 2. เลย์เอาต์ 2 คอลัมน์กระชับ: ซ้าย = บันไดชั้นในเขตที่เลือก, ขวา = รายละเอียดชั้น + เสียงสะท้อนเนื้อเรื่อง + กฎสนามพลัง + ศัตรู + รางวัล
 * 3. แผงสรุปผลประจำสัปดาห์ (Weekly Settlement Report) + หน้าต่างตารางรางวัล 8 ระดับชั้น + ปุ่มกดรับรางวัลตามระดับชั้นที่ทำได้
 * 4. เชื่อมหน้าเตรียมรบก่อนเข้าชั้น (openCustomStageBriefingModal) รองรับทั้ง 1v1, 2v2, และ 3v3
 */

import heroesData from '../data/heroes.json';
import elementsData from '../data/elements.json';
import {
  towerManager,
  TOWER_ZONES,
  TOWER_WEEKLY_TIERS,
  TOWER_MAX_FLOOR,
  type TowerFloorDefinition,
  type TowerRewardBundle,
  type TowerBattleResult,
} from '../engine/tower_manager';
import { getFighterAvatarEmoji } from './battle_view';
import { openCustomStageBriefingModal } from './campaign_view';
import { audioManager } from '../engine/audio_manager';
import { renderResourceIconHtml } from '../engine/storage_manager';

export interface TowerStartPayload {
  floor: number;
}

const HERO_MAP = new Map(
  ((heroesData as { heroes: Array<{ id: string; name: string; element: string; rarity: string; role: string }> }).heroes || []).map(
    h => [h.id, h]
  )
);

const ELEMENT_MAP = new Map(
  ((elementsData as { elements: Array<{ id: string; name: string; icon: string; color: string }> }).elements || []).map(
    e => [e.id, e]
  )
);

const towerViewState: {
  selectedZone: number | null;
  selectedFloor: number | null;
  isWeeklyTierModalOpen: boolean;
  lastBannerMessage: string | null;
} = {
  selectedZone: null,
  selectedFloor: null,
  isWeeklyTierModalOpen: false,
  lastBannerMessage: null,
};

let towerCountdownTimer: number | null = null;
let pendingAutoBriefingFloor: number | null = null;

/** กำหนดให้เปิดหน้าต่างจัดทัพและข้อมูลชั้นหอคอยอัตโนมัติทันทีหลังสลับกลับหน้าหอคอย (เช่น จากปุ่ม ลุยต่อชั้นต่อไป) */
export function setPendingTowerAutoBriefingFloor(floor: number | null): void {
  pendingAutoBriefingFloor = floor;
  if (floor !== null) {
    const fDef = towerManager.getFloor(floor);
    towerViewState.selectedFloor = fDef.floor;
    towerViewState.selectedZone = fDef.zone.zone;
  }
}

export function clearTowerCountdownTimer(): void {
  if (towerCountdownTimer !== null && typeof window !== 'undefined') {
    window.clearInterval(towerCountdownTimer);
    towerCountdownTimer = null;
  }
}

function formatTowerRewardPillsHtml(bundle: TowerRewardBundle): string {
  const pills: string[] = [];
  if (bundle.gold > 0) pills.push(`<span class="tower-rew-pill">🪙 ${bundle.gold.toLocaleString()}</span>`);
  if (bundle.food > 0) pills.push(`<span class="tower-rew-pill">✨ ${bundle.food.toLocaleString()} Pet EXP</span>`);
  if (bundle.crystals && bundle.crystals > 0) {
    pills.push(`<span class="tower-rew-pill is-highlight">💎 ${bundle.crystals}</span>`);
  }
  if (bundle.goldEggs && bundle.goldEggs > 0) {
    pills.push(`<span class="tower-rew-pill is-highlight">🟡 ไข่ทอง ×${bundle.goldEggs}</span>`);
  }
  if (bundle.normalEggs && bundle.normalEggs > 0) {
    pills.push(`<span class="tower-rew-pill">🥚 ไข่ธรรมดา ×${bundle.normalEggs}</span>`);
  }
  if (bundle.omniShards) {
    for (const [rarity, cnt] of Object.entries(bundle.omniShards)) {
      if (cnt && cnt > 0) {
        pills.push(`<span class="tower-rew-pill is-highlight">✨ เศษบริสุทธิ์ ${rarity} ×${cnt}</span>`);
      }
    }
  }
  if (bundle.enhanceStones && bundle.enhanceStones > 0) {
    pills.push(`<span class="tower-rew-pill">💎 หินตีบวก ×${bundle.enhanceStones}</span>`);
  }
  if (bundle.arcaneDust && bundle.arcaneDust > 0) {
    pills.push(`<span class="tower-rew-pill">✨ ผงมนตรา ×${bundle.arcaneDust}</span>`);
  }
  if (bundle.blueprints) {
    for (const [, cnt] of Object.entries(bundle.blueprints)) {
      if (cnt > 0) pills.push(`<span class="tower-rew-pill is-highlight">📜 ใบคราฟท์ A ×${cnt}</span>`);
    }
  }
  return pills.join('');
}

export function renderTowerViewHtml(now: Date = new Date()): string {
  if (!towerManager.isUnlocked()) {
    return `
      <div class="tower-view-container">
        <div class="quest-locked-card">
          <div class="quest-locked-icon">🗼</div>
          <h3>หอคอยพันธสัญญาแห่งสมดุล (The Spire of Eclipsed Echoes)</h3>
          <p>พิชิต <strong>ด่านผจญภัย 2-5</strong> เพื่อเปิดประตูสู่หอคอยท้าทาย 100 ชั้น ปลดปล่อยเงาสะท้อนผู้พิทักษ์ทั้ง 8 บท และรับหีบสรุปผลรางวัลประจำสัปดาห์!</p>
          <button type="button" class="btn btn-gold" id="btn-tower-go-campaign">🗺️ ไปลุยด่านผจญภัย</button>
        </div>
      </div>
    `;
  }

  const prog = towerManager.getProgress(now);
  const activeClimbFloor = Math.min(TOWER_MAX_FLOOR, Math.max(1, prog.currentFloor));
  if (
    towerViewState.selectedFloor === null ||
    towerViewState.selectedFloor < 1 ||
    towerViewState.selectedFloor > TOWER_MAX_FLOOR
  ) {
    towerViewState.selectedFloor = activeClimbFloor;
  }
  const activeZoneObj = towerManager.getZoneForFloor(towerViewState.selectedFloor);
  if (towerViewState.selectedZone === null) {
    towerViewState.selectedZone = activeZoneObj.zone;
  }

  const currentZone =
    TOWER_ZONES.find(z => z.zone === towerViewState.selectedZone) || activeZoneObj;
  if (
    towerViewState.selectedFloor < currentZone.startFloor ||
    towerViewState.selectedFloor > currentZone.endFloor
  ) {
    towerViewState.selectedFloor = Math.min(
      currentZone.endFloor,
      Math.max(currentZone.startFloor, activeClimbFloor)
    );
  }

  const selectedFloorDef = towerManager.getFloor(towerViewState.selectedFloor);
  const blessing = towerManager.getWeeklyBlessing(now);
  const settlement = towerManager.canClaimWeeklySettlement(now);
  const currentTier = towerManager.getWeeklyTierForFloor(
    settlement.settledFloor || prog.highestFloorThisWeek
  );
  const countdownText = towerManager.getCountdownText(now);

  const zonesRibbonHtml = TOWER_ZONES.map(z => {
    const isSelected = z.zone === currentZone.zone;
    const isZoneReached = prog.currentFloor >= z.startFloor;
    const isZoneCleared = prog.highestFloorThisWeek >= z.endFloor;
    return `
      <button
        type="button"
        class="tower-zone-tab ${isSelected ? 'active' : ''} ${!isZoneReached ? 'is-locked' : ''} ${isZoneCleared ? 'is-cleared' : ''}"
        data-tower-zone="${z.zone}"
        title="${z.name} (ชั้น ${z.startFloor}–${z.endFloor} • ${z.battleMode.toUpperCase()})"
      >
        <span class="tz-icon">${z.icon}</span>
        <span class="tz-label">เขต ${z.zone}</span>
        <span class="tz-mode">${z.battleMode.toUpperCase()}</span>
      </button>
    `;
  }).join('');

  const floorItems: string[] = [];
  // แสดงจากชั้นบนลงล่าง (มากไปน้อย) ให้ความรู้สึกเหมือนกำลังไต่หอคอยขึ้นสู่ยอด
  for (let fNum = currentZone.endFloor; fNum >= currentZone.startFloor; fNum--) {
    const fDef = towerManager.getFloor(fNum);
    const isCurrentClimb = fNum === prog.currentFloor;
    const isClearedThisWeek = prog.weeklyClearedFloors.includes(fNum);
    const isUnlockedFloor = fNum <= prog.currentFloor;
    const isSelected = fNum === selectedFloorDef.floor;

    const statusBadge = isCurrentClimb
      ? '<span class="tf-status is-current">⚔️ ลุย</span>'
      : isClearedThisWeek
      ? '<span class="tf-status is-cleared">✔ ผ่าน</span>'
      : '<span class="tf-status is-locked">🔒</span>';

    const bossTag = fDef.isZoneBoss
      ? `<span class="tf-boss-tag is-boss">${fDef.zone.bossIcon} บอส</span>`
      : fDef.isMiniBoss
      ? `<span class="tf-boss-tag is-mini">⚔️ มินิบอส</span>`
      : '';

    floorItems.push(`
      <button
        type="button"
        class="tower-floor-item ${isSelected ? 'active' : ''} ${isCurrentClimb ? 'is-climb-target' : ''} ${isClearedThisWeek ? 'is-cleared' : ''} ${!isUnlockedFloor ? 'is-locked' : ''}"
        data-tower-floor="${fNum}"
      >
        <div class="tf-left">
          <span class="tf-num">ชั้น ${fNum}</span>
          ${bossTag}
        </div>
        <div class="tf-right">
          <span class="tf-rule-icon" title="${fDef.leylineRule.title}">${fDef.leylineRule.icon}</span>
          ${statusBadge}
        </div>
      </button>
    `);
  }

  const enemiesHtml = selectedFloorDef.enemies
    .map(en => {
      const meta = HERO_MAP.get(en.heroId);
      const el = meta ? ELEMENT_MAP.get(meta.element) : null;
      const av = getFighterAvatarEmoji(en.heroId, meta?.element);
      return `
        <div class="tower-enemy-chip">
          <span class="te-av">${av}</span>
          <div class="te-info">
            <span class="te-name">${meta?.name || en.heroId}</span>
            <span class="te-meta">${el ? `${el.icon} ${el.name}` : ''} • Lv.${en.level} ★${en.stars}</span>
          </div>
        </div>
      `;
    })
    .join('');

  const isSelectedFloorUnlocked = selectedFloorDef.floor <= prog.currentFloor;
  const isFirstClearAvailable = !prog.firstClearedFloors.includes(selectedFloorDef.floor);
  const isWeeklyClearAvailable = !prog.weeklyClearedFloors.includes(selectedFloorDef.floor);
  const activeRewardBundle = isFirstClearAvailable
    ? selectedFloorDef.firstClearRewards
    : selectedFloorDef.weeklyClearRewards;
  const quota = towerManager.getDailyQuotaStatus(now);
  const rewardHeaderLabel = isFirstClearAvailable
    ? '🎁 รางวัลพิชิตชั้นครั้งแรก (First Clear Bonus)'
    : isWeeklyClearAvailable
    ? '🔄 รางวัลพิชิตชั้นประจำสัปดาห์ (Weekly Climb)'
    : '✔ รับรางวัลชั้นนี้ในสัปดาห์นี้แล้ว (ตีซ้ำได้ทอง/เสบียง 25%)';

  return `
    <div class="tower-view-container">
      <!-- 1. Top Header Bar -->
      <div class="tower-header-bar">
        <div class="tower-header-left">
          <span class="tower-title">🗼 หอคอยพันธสัญญาแห่งสมดุล</span>
          <span class="tower-floor-pill">ชั้นปัจจุบัน: <strong>${Math.min(TOWER_MAX_FLOOR, prog.currentFloor)}</strong>/${TOWER_MAX_FLOOR}</span>
          <span class="tower-best-pill" title="สถิติชั้นสูงสุดตลอดกาล">🏆 สูงสุด: ชั้น ${prog.highestFloorEver}</span>
          <span class="tower-quota-pill${quota.freeRemaining <= 0 ? ' is-empty' : ''}" title="โควต้าพิชิตหอคอยฟรีประจำวัน (รีเซ็ต 04:00 น. • หักเฉพาะตอนชนะ แพ้ไม่เสียรอบ)">
            ⚔️ โควต้าวันนี้: <strong>${quota.freeRemaining}/${quota.freeLimit}</strong>
          </span>
          <span class="tower-key-pill" title="กุญแจหอคอย: ใช้ลงเพิ่มเมื่อโควต้าฟรีหมด (ซื้อได้ในร้านพรีเมียมวันละ 2 ดอก หรือแลกในร้าน PvP)">
            ${renderResourceIconHtml('tower_key', '🔑', 'tower-key-inline-img')} กุญแจ: <strong>${quota.towerKeys}</strong>
          </span>
        </div>
        <div class="tower-header-right">
          <span class="tower-reset-pill" title="รีเซ็ตทุกวันจันทร์ 04:00 น. (ถอยลง 5 ชั้น)">⏳ สรุปผลใน <strong id="tower-countdown-val">${countdownText}</strong></span>
          <button
            type="button"
            class="btn btn-xs ${settlement.canClaim ? 'btn-gold' : 'btn-outline-secondary'} tower-settlement-open-btn"
            id="btn-open-tower-settlement"
          >
            ${settlement.canClaim ? '<span class="quest-red-dot" aria-hidden="true"></span>🎁 รับรางวัลสรุปผลสัปดาห์!' : '🏆 รางวัลสรุปผลสัปดาห์'}
          </button>
        </div>
      </div>

      ${towerViewState.lastBannerMessage ? `
        <div class="quest-claim-feedback" role="status">
          <span>${towerViewState.lastBannerMessage}</span>
          <button type="button" class="quest-feedback-close" id="btn-close-tower-feedback">✕</button>
        </div>
      ` : ''}

      <!-- 2. Weekly Blessing & Zone Selector Ribbon -->
      <div class="tower-subbar">
        <div class="tower-blessing-strip" title="${blessing.description}">
          <span class="tb-tag">${blessing.icon} พรสัปดาห์นี้: <strong>${blessing.title}</strong></span>
          <span class="tb-desc">${blessing.description}</span>
        </div>
        <div class="tower-zones-ribbon" role="tablist">
          ${zonesRibbonHtml}
        </div>
      </div>

      <!-- 3. Main 2-Column Split: Left Floor Ladder | Right Floor Detail & Settlement -->
      <div class="tower-main-split">
        <aside class="tower-ladder-panel" aria-label="รายการชั้นในเขต">
          <div class="tower-zone-head">
            <span>${currentZone.icon} ${currentZone.name}</span>
            <span class="tz-range">ชั้น ${currentZone.startFloor}–${currentZone.endFloor}</span>
          </div>
          <div class="tower-floor-list">
            ${floorItems.join('')}
          </div>
        </aside>

        <section class="tower-detail-panel" aria-label="รายละเอียดชั้นหอคอย">
          <!-- Weekly Rank & Settlement Summary Strip -->
          <div class="tower-weekly-summary-box ${settlement.canClaim ? 'is-claimable' : ''}">
            <div class="tws-left">
              <span class="tws-icon">${currentTier?.icon || '🥉'}</span>
              <div class="tws-text">
                <div class="tws-title">
                  ยศสัปดาห์นี้: <strong>${currentTier ? currentTier.title : 'ยังไม่ได้พิชิตชั้นในสัปดาห์นี้'}</strong>
                </div>
                <div class="tws-sub">
                  ${
                    settlement.isPendingFromLastWeek
                      ? `✨ สรุปผลสัปดาห์ก่อน (ชั้น ${settlement.settledFloor}) พร้อมกดรับรางวัลแล้ว!`
                      : prog.weeklySettlementClaimed
                      ? `✔ รับหีบสรุปผลสัปดาห์นี้แล้ว • ไต่ชั้นสูงขึ้นเพื่อเตรียมยศสัปดาห์หน้า (ถอยเพียง 5 ชั้นทุกวันจันทร์ 04:00 น.)`
                      : currentTier
                      ? `รางวัลตามระดับชั้นปัจจุบัน: ${formatTowerRewardPillsHtml(currentTier.rewards)}`
                      : 'พิชิตชั้นที่ 1 ขึ้นไปเพื่อปลดล็อกหีบสรุปผลประจำสัปดาห์'
                  }
                </div>
              </div>
            </div>
            <div class="tws-actions">
              ${
                settlement.canClaim
                  ? `<button type="button" class="btn btn-xs btn-gold" id="btn-claim-tower-settlement-inline">🎁 รับรางวัลสรุปผล</button>`
                  : `<button type="button" class="btn btn-xs btn-outline-secondary" id="btn-view-tower-tiers">📊 ดูตารางรางวัล</button>`
              }
            </div>
          </div>

          <!-- Selected Floor Inspector Card -->
          <div class="tower-floor-card ${selectedFloorDef.isZoneBoss ? 'is-boss-floor' : ''}">
            <div class="tfc-header">
              <div>
                <h3 class="tfc-title">${selectedFloorDef.name}</h3>
                <div class="tfc-sub">${selectedFloorDef.subtitle} • แนะนำ Lv.${selectedFloorDef.recommendedLevel}</div>
              </div>
              <span class="tfc-mode-badge mode-${selectedFloorDef.battleMode}">
                ⚔️ ${selectedFloorDef.battleMode.toUpperCase()}
              </span>
            </div>

            ${
              selectedFloorDef.echoDialogue
                ? `
              <div class="tower-echo-box">
                <span class="techo-icon">${selectedFloorDef.echoDialogue.speakerIcon}</span>
                <div class="techo-body">
                  <strong>${selectedFloorDef.echoDialogue.speaker}:</strong>
                  <span>${selectedFloorDef.echoDialogue.intro}</span>
                </div>
              </div>
            `
                : ''
            }

            <div class="tower-leyline-box">
              <span class="tl-icon">${selectedFloorDef.leylineRule.icon}</span>
              <div class="tl-text">
                <strong>${selectedFloorDef.leylineRule.title}:</strong>
                <span>${selectedFloorDef.leylineRule.description}</span>
              </div>
            </div>

            <div class="tower-enemies-section">
              <div class="tes-label">👾 เงาสะท้อนผู้เฝ้าชั้น (${selectedFloorDef.enemies.length} ตัว):</div>
              <div class="tower-enemies-grid">
                ${enemiesHtml}
              </div>
            </div>

            <div class="tower-rewards-section">
              <div class="trs-label">${rewardHeaderLabel}:</div>
              <div class="tower-rewards-pills">
                ${formatTowerRewardPillsHtml(activeRewardBundle)}
              </div>
            </div>

            <div class="tower-action-bar">
              ${
                !isSelectedFloorUnlocked
                  ? `
                    <button type="button" class="btn btn-outline-disabled tower-start-btn" disabled>
                      🔒 ต้องผ่านชั้นที่ ${selectedFloorDef.floor - 1} ก่อน
                    </button>
                  `
                  : quota.canChallenge
                    ? `
                      <button
                        type="button"
                        class="btn ${quota.willUseKey ? 'btn-primary' : 'btn-gold'} tower-start-btn"
                        id="btn-tower-prep-battle"
                        data-floor="${selectedFloorDef.floor}"
                      >
                        ${
                          quota.willUseKey
                            ? `🔑 เตรียมรบชั้นที่ ${selectedFloorDef.floor} (ใช้กุญแจ 1 ดอกเมื่อชนะ • มี ${quota.towerKeys})`
                            : `⚔️ เตรียมรบชั้นที่ ${selectedFloorDef.floor} (${selectedFloorDef.battleMode.toUpperCase()} • เหลือ ${quota.freeRemaining}/${quota.freeLimit} รอบ)`
                        }
                      </button>
                      <span class="tower-lose-safe-note">💡 หักรอบเฉพาะตอนชนะเท่านั้น (แพ้ลองจัดทีมใหม่ได้ฟรี!)</span>
                    `
                    : `
                      <div class="tower-quota-exhausted-box">
                        <span class="tqe-text">⏳ โควต้าพิชิตหอคอยฟรีวันนี้ครบ <strong>${quota.freeLimit}/${quota.freeLimit}</strong> แล้ว (รีเซ็ต 04:00 น.)</span>
                        <button type="button" class="btn btn-xs btn-gold" id="btn-tower-go-buy-key">
                          🔑 ซื้อกุญแจหอคอยที่ร้านค้า (15 💎 • วันละ 2 ดอก)
                        </button>
                      </div>
                    `
              }
            </div>
          </div>
        </section>
      </div>

      ${towerViewState.isWeeklyTierModalOpen ? renderWeeklySettlementModalHtml(now) : ''}
      <div id="stage-detail-modal-root"></div>
    </div>
  `;
}

function renderWeeklySettlementModalHtml(now: Date = new Date()): string {
  const prog = towerManager.getProgress(now);
  const settlement = towerManager.canClaimWeeklySettlement(now);
  const activeFloor = settlement.settledFloor || prog.highestFloorThisWeek || 0;
  const activeTier = towerManager.getWeeklyTierForFloor(activeFloor);

  const tiersRowsHtml = TOWER_WEEKLY_TIERS.map(t => {
    const isCurrent = activeTier?.id === t.id;
    return `
      <div class="tower-tier-row ${isCurrent ? 'is-current-tier' : ''}">
        <div class="ttr-head">
          <span class="ttr-title">${t.icon} ${t.title}</span>
          ${isCurrent ? '<span class="ttr-badge">⭐ ระดับของคุณ</span>' : ''}
        </div>
        <div class="ttr-rewards">
          ${formatTowerRewardPillsHtml(t.rewards)}
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="dungeon-modal-backdrop" id="tower-settlement-modal-backdrop">
      <div class="dungeon-modal-card tower-settlement-modal-card">
        <div class="dungeon-modal-header">
          <h4>🏆 สรุปผลรางวัลหอคอยประจำสัปดาห์</h4>
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-close-tower-settlement">✕</button>
        </div>
        <div class="tower-settlement-modal-body">
          <div class="tsm-note">
            ทุกวันจันทร์ เวลา <strong>04:00 น.</strong> หอคอยจะสรุปผลชั้นสูงสุดที่ทำได้และถอยลงมาเพียง <strong>5 ชั้น</strong> เพื่อให้รับรางวัลประจำสัปดาห์และท้าทายต่อเนื่องโดยไม่ต้องเริ่มไต่ใหม่ตั้งแต่ชั้น 1
          </div>
          <div class="tower-tiers-list">
            ${tiersRowsHtml}
          </div>
        </div>
        <div class="tower-settlement-modal-footer">
          <button type="button" class="btn btn-xs btn-outline-secondary" id="btn-close-tower-settlement-footer">ปิด</button>
          ${
            settlement.canClaim
              ? `<button type="button" class="btn btn-xs btn-gold" id="btn-claim-tower-settlement-modal">🎁 รับรางวัลสรุปผล (${activeTier?.title || ''})</button>`
              : `<span class="tsm-status-hint">${settlement.reason || ''}</span>`
          }
        </div>
      </div>
    </div>
  `;
}

export function renderTowerResultModalHtml(result: TowerBattleResult): string {
  const f = result.floorDef;
  const quotaAfter = towerManager.getDailyQuotaStatus();
  const starIcons = result.isVictory
    ? '⭐'.repeat(result.stars) + '☆'.repeat(Math.max(0, 3 - result.stars))
    : '💔 พ่ายแพ้';

  return `
    <div class="dungeon-modal-backdrop" id="tower-result-modal-backdrop">
      <div class="dungeon-modal-card tower-result-modal-card">
        <div class="dungeon-modal-header">
          <h4>${result.isVictory ? `🏆 พิชิตหอคอยชั้นที่ ${result.floor} สำเร็จ!` : `💔 พ่ายแพ้ในหอคอยชั้นที่ ${result.floor}`}</h4>
        </div>
        <div class="tower-result-body">
          <div class="tr-stars">${starIcons} <span class="tr-rounds">(${result.rounds} เทิร์น)</span></div>
          <div class="tr-floor-name">${f.name} (${f.battleMode.toUpperCase()})</div>
          ${
            result.isVictory
              ? `<div class="tr-quota-tag">${result.usedTowerKey ? '🔑 ใช้กุญแจหอคอย 1 ดอก' : `⚔️ โควต้าฟรีวันนี้เหลือ ${quotaAfter.freeRemaining}/${quotaAfter.freeLimit}`} • 🔑 กุญแจคงเหลือ ${quotaAfter.towerKeys} ดอก</div>`
              : ''
          }
          ${
            result.isVictory && f.echoDialogue
              ? `<div class="tower-echo-box is-victory-echo"><span>${f.echoDialogue.speakerIcon}</span><div><strong>${f.echoDialogue.speaker}:</strong> ${f.echoDialogue.victory}</div></div>`
              : ''
          }
          ${
            result.isVictory
              ? `
            <div class="tr-rewards-box">
              <div class="tr-rew-title">${result.isFirstClearEver ? '🎁 รางวัลพิชิตชั้นครั้งแรก:' : '🔄 รางวัลพิชิตชั้น:'}</div>
              <div class="tower-rewards-pills">${formatTowerRewardPillsHtml(result.rewardsGranted)}</div>
            </div>
          `
              : `<div class="tr-defeat-hint">💡 แพ้ในหอคอยไม่เสียโควต้าและไม่เสียกุญแจ ลองปรับธาตุหรือสกิลตามกฎสนามพลังแล้วท้าทายใหม่ได้ทันที!</div>`
          }
        </div>
        <div class="tower-result-actions">
          <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-tower-result-back">🗼 กลับหอคอย</button>
          ${
            result.isVictory && result.unlockedNextFloor
              ? quotaAfter.canChallenge
                ? `<button type="button" class="btn btn-sm btn-gold" id="btn-tower-result-next" data-next-floor="${result.unlockedNextFloor}">${quotaAfter.willUseKey ? '🔑 ' : '⚔️ '}ลุยต่อชั้นที่ ${result.unlockedNextFloor} ➜</button>`
                : `<button type="button" class="btn btn-sm btn-outline-secondary" disabled>⏳ ครบโควต้าวันนี้แล้ว</button>`
              : `<button type="button" class="btn btn-sm btn-gold" id="btn-tower-result-retry" data-retry-floor="${result.floor}">🔄 ลองอีกครั้ง (ไม่เสียรอบ)</button>`
          }
        </div>
      </div>
    </div>
  `;
}

export function bindTowerViewEvents(
  container: HTMLElement,
  onStartTowerBattle: (payload: TowerStartPayload) => void,
  onRerender: () => void,
  onGoCampaign: () => void,
  onNavigateToHeroes?: () => void,
  onNavigateToElements?: (elementId?: string) => void,
  onGoShop?: () => void
): void {
  clearTowerCountdownTimer();

  if (typeof window !== 'undefined') {
    const initialWeekKey = towerManager.getProgress().weeklyKey;
    towerCountdownTimer = window.setInterval(() => {
      const el = container.querySelector<HTMLElement>('#tower-countdown-val');
      if (!el || !document.body.contains(el)) {
        clearTowerCountdownTimer();
        return;
      }
      const now = new Date();
      el.textContent = towerManager.getCountdownText(now);
      const curProg = towerManager.getProgress(now);
      if (curProg.weeklyKey !== initialWeekKey) {
        clearTowerCountdownTimer();
        onRerender();
      }
    }, 1000);
  }

  container.querySelector('#btn-tower-go-campaign')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    onGoCampaign();
  });

  container.querySelector('#btn-close-tower-feedback')?.addEventListener('click', () => {
    towerViewState.lastBannerMessage = null;
    onRerender();
  });

  container.querySelectorAll<HTMLButtonElement>('[data-tower-zone]').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const z = Number(btn.dataset.towerZone || 1);
      const zoneDef = TOWER_ZONES.find(x => x.zone === z);
      if (zoneDef) {
        towerViewState.selectedZone = zoneDef.zone;
        const cur = towerManager.getProgress().currentFloor;
        towerViewState.selectedFloor =
          cur >= zoneDef.startFloor && cur <= zoneDef.endFloor ? cur : zoneDef.startFloor;
        onRerender();
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-tower-floor]').forEach(btn => {
    btn.addEventListener('click', () => {
      audioManager.playSfx('sfx_ui_click');
      const f = Number(btn.dataset.towerFloor || 1);
      if (f >= 1 && f <= TOWER_MAX_FLOOR) {
        towerViewState.selectedFloor = f;
        towerViewState.selectedZone = towerManager.getZoneForFloor(f).zone;
        onRerender();
      }
    });
  });

  const openTierModal = () => {
    audioManager.playSfx('sfx_ui_modal');
    towerViewState.isWeeklyTierModalOpen = true;
    onRerender();
  };
  container.querySelector('#btn-open-tower-settlement')?.addEventListener('click', openTierModal);
  container.querySelector('#btn-view-tower-tiers')?.addEventListener('click', openTierModal);

  const closeTierModal = () => {
    towerViewState.isWeeklyTierModalOpen = false;
    onRerender();
  };
  container.querySelector('#btn-close-tower-settlement')?.addEventListener('click', closeTierModal);
  container.querySelector('#btn-close-tower-settlement-footer')?.addEventListener('click', closeTierModal);
  container.querySelector('#tower-settlement-modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeTierModal();
  });

  const handleClaimSettlement = () => {
    const res = towerManager.claimWeeklySettlement();
    if (res.success) {
      audioManager.playSfx('sfx_victory_fanfare');
      towerViewState.isWeeklyTierModalOpen = false;
      towerViewState.lastBannerMessage = `🎉 ${res.message}`;
      onRerender();
    }
  };
  container.querySelector('#btn-claim-tower-settlement-inline')?.addEventListener('click', handleClaimSettlement);
  container.querySelector('#btn-claim-tower-settlement-modal')?.addEventListener('click', handleClaimSettlement);

  const openFloorBriefing = (f: number) => {
    const prog = towerManager.getProgress();
    if (f > prog.currentFloor) return;
    const quota = towerManager.getDailyQuotaStatus();
    if (!quota.canChallenge) {
      towerViewState.lastBannerMessage = '⏳ โควต้าพิชิตหอคอยวันนี้ครบ 5/5 แล้ว — ซื้อกุญแจหอคอยเพิ่มได้วันละ 2 ดอกที่ร้านค้าพรีเมียม หรือรอรีเซ็ต 04:00 น.';
      onRerender();
      return;
    }
    audioManager.playSfx('sfx_ui_modal');
    const stageDef = towerManager.toStageBriefingDefinition(f);
    const fDef = towerManager.getFloor(f);

    openCustomStageBriefingModal(
      container,
      stageDef,
      () => {
        towerViewState.selectedFloor = f;
        onStartTowerBattle({ floor: f });
      },
      onNavigateToHeroes || onGoCampaign,
      onNavigateToElements,
      {
        headerTag: `🗼 หอคอยชั้นที่ ${f} • เขตที่ ${fDef.zone.zone} • โหมด ${fDef.battleMode.toUpperCase()} • แนะนำ Lv.${fDef.recommendedLevel}`,
        guideIcon: fDef.leylineRule.icon,
        guideHeading: 'ข้อมูลชั้น ศัตรู และทริกเอาชนะ:',
        launchButtonLabel: quota.willUseKey
          ? `🔑 เริ่มศึกหอคอยชั้นที่ ${f} (ใช้กุญแจ 1 ดอกเมื่อชนะ)`
          : `⚔️ เริ่มศึกหอคอยชั้นที่ ${f} (ฟรีเหลือ ${quota.freeRemaining}/${quota.freeLimit})`,
      }
    );
  };

  container.querySelector('#btn-tower-go-buy-key')?.addEventListener('click', () => {
    audioManager.playSfx('sfx_ui_click');
    if (onGoShop) onGoShop();
  });

  container.querySelector<HTMLButtonElement>('#btn-tower-prep-battle')?.addEventListener('click', (e) => {
    const f = Number((e.currentTarget as HTMLButtonElement).dataset.floor || 1);
    openFloorBriefing(f);
  });

  if (pendingAutoBriefingFloor !== null) {
    const targetFloor = pendingAutoBriefingFloor;
    pendingAutoBriefingFloor = null;
    openFloorBriefing(targetFloor);
  }
}

