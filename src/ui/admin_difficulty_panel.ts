/**
 * Admin Campaign Difficulty Settings Panel (⚖️ ตั้งค่าความยากด่านเนื้อเรื่อง)
 *
 * ช่วยให้แอดมินปรับตัวคูณความยากโหมดปกติ (แยกตามช่วงบท + ตัวคูณรวม),
 * โหมดยาก (Hard Mode), โซนปลอดภัยช่วงสอนเล่น, Skill Level ศัตรู และระดับ AI IQ ได้สดๆ โดยไม่ต้องแก้โค้ด
 */

import {
  getCampaignDifficultyConfig,
  saveCampaignDifficultyConfig,
  resetCampaignDifficultyConfig,
  type CampaignDifficultyBand,
  type CampaignDifficultyConfig,
} from '../engine/campaign_manager';
import { audioManager } from '../engine/audio_manager';
import { pushAdminLiveConfig, renderLiveConfigCloudBannerHtml } from '../engine/live_config_service';
import { showToast } from './toast';

const BAND_ORDER: Array<CampaignDifficultyBand['id']> = ['ch1', 'ch2_3', 'ch4_5', 'ch6_7', 'ch8_9', 'ch10', 'ch11', 'ch12', 'ch13', 'ch14', 'ch15', 'ch16', 'ch17', 'ch18', 'ch19', 'ch20'];

export function renderAdminDifficultyPanelHtml(): string {
  const cfg = getCampaignDifficultyConfig();

  const bandRowsHtml = BAND_ORDER.map((bid) => {
    const b = cfg.bands[bid];
    return `
      <tr>
        <td class="adm-diff-band-lbl"><strong>${b.label}</strong></td>
        <td><input type="number" step="0.05" min="0.4" max="5" class="adm-diff-num" data-band="${bid}" data-scope="normal" data-stat="hpMult" value="${b.normal.hpMult}" /></td>
        <td><input type="number" step="0.05" min="0.4" max="5" class="adm-diff-num" data-band="${bid}" data-scope="normal" data-stat="atkMult" value="${b.normal.atkMult}" /></td>
        <td><input type="number" step="0.05" min="0.4" max="5" class="adm-diff-num" data-band="${bid}" data-scope="normal" data-stat="defMult" value="${b.normal.defMult}" /></td>
        <td><input type="number" step="0.05" min="0.4" max="5" class="adm-diff-num is-boss" data-band="${bid}" data-scope="boss" data-stat="hpMult" value="${b.boss.hpMult}" /></td>
        <td><input type="number" step="0.05" min="0.4" max="5" class="adm-diff-num is-boss" data-band="${bid}" data-scope="boss" data-stat="atkMult" value="${b.boss.atkMult}" /></td>
        <td><input type="number" step="0.05" min="0.4" max="5" class="adm-diff-num is-boss" data-band="${bid}" data-scope="boss" data-stat="defMult" value="${b.boss.defMult}" /></td>
      </tr>
    `;
  }).join('');

  return `
    <div class="admin-diff-panel" id="admin-diff-panel">
      ${renderLiveConfigCloudBannerHtml('campaign_difficulty')}
      <div class="adm-diff-header">
        <div>
          <h3>⚖️ ตั้งค่าความยากโหมดเนื้อเรื่อง (Campaign Difficulty Tuner)</h3>
          <p>ปรับสมดุลความยากของศัตรูทั้งโหมดปกติและโหมดยากได้ทันที มีผลกับการเข้าด่านรอบถัดไปโดยไม่ต้องรีสตาร์ทเซิร์ฟเวอร์</p>
        </div>
        <div class="adm-diff-header-actions">
          <button type="button" class="btn btn-sm btn-outline-secondary" id="btn-adm-diff-copy">📋 คัดลอก JSON</button>
          <button type="button" class="btn btn-sm btn-outline-danger" id="btn-adm-diff-reset">🔄 คืนค่าเริ่มต้น</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-adm-diff-save">💾 บันทึกการตั้งค่า</button>
        </div>
      </div>

      <!-- Quick Presets & Global Multiplier -->
      <div class="adm-diff-card">
        <div class="adm-diff-card-title">🎚️ ตัวคูณรวมโหมดปกติ &amp; พรีเซ็ตด่วน (Quick Presets)</div>
        <div class="adm-diff-presets-row">
          <button type="button" class="btn btn-xs btn-outline-secondary" data-diff-preset="80">🌱 สบายๆ (80%)</button>
          <button type="button" class="btn btn-xs btn-outline-secondary" data-diff-preset="100">⚖️ มาตรฐาน (100%)</button>
          <button type="button" class="btn btn-xs btn-outline-secondary" data-diff-preset="115">🔥 ตึงมือ (+15%)</button>
          <button type="button" class="btn btn-xs btn-outline-secondary" data-diff-preset="135">💀 โหดสุดขีด (+35%)</button>
        </div>

        <div class="adm-diff-global-grid">
          <label class="adm-diff-field is-wide">
            <span>ตัวคูณรวมทั้งโหมดปกติ (Global Scale): <strong id="adm-diff-global-val">${cfg.normalGlobalScalePct}%</strong></span>
            <input type="range" id="adm-diff-global-range" min="50" max="200" step="5" value="${cfg.normalGlobalScalePct}" />
            <small>100% = ใช้ค่าตามตารางด้านล่างตรงๆ • 125% = เพิ่มความยากทุกด่านโหมดปกติขึ้นอีก 25%</small>
          </label>

          <label class="adm-diff-field">
            <span>🛡️ โซนปลอดภัยบทที่ 1 (1-1 ถึง 1-N)</span>
            <input type="number" id="adm-diff-safe-zone" min="0" max="10" step="1" value="${cfg.safeZoneMaxStageCh1}" />
            <small>ใส่ 3 = ด่าน 1-1..1-3 คงที่ ×1.00 (0 = ปิด)</small>
          </label>

          <label class="adm-diff-field">
            <span>🧠 บทเริ่ม AI IQ 2 (โหมดปกติ)</span>
            <input type="number" id="adm-diff-iq2-ch" min="1" max="11" step="1" value="${cfg.normalAiIq2StartChapter}" />
            <small>ค่าเริ่มต้น: บทที่ 3 (11 = ปิด)</small>
          </label>

          <label class="adm-diff-field">
            <span>👑 บทเริ่มบอส AI IQ 3 (โหมดปกติ)</span>
            <input type="number" id="adm-diff-iq3-ch" min="1" max="11" step="1" value="${cfg.normalBossAiIq3StartChapter}" />
            <small>ค่าเริ่มต้น: บทที่ 6 (11 = ปิด)</small>
          </label>

          <label class="adm-diff-check-field">
            <input type="checkbox" id="adm-diff-skill-scale" ${cfg.enableNormalEnemySkillScaling ? 'checked' : ''} />
            <span>
              <strong>📈 เปิดสเกล Skill Level ศัตรูโหมดปกติ</strong>
              <small>บท 3–5 (Lv.2/3) • บท 6–8 (Lv.3/4) • บท 9–10 (Lv.4/5)</small>
            </span>
          </label>
        </div>
      </div>

      <!-- Per-Chapter Normal Mode Band Table -->
      <div class="adm-diff-card">
        <div class="adm-diff-card-title">🗺️ ตารางตัวคูณโหมดปกติแยกตามช่วงบท (Normal Mode Bands)</div>
        <div class="adm-diff-table-wrap">
          <table class="adm-diff-table">
            <thead>
              <tr>
                <th rowspan="2">ช่วงบท</th>
                <th colspan="3">ด่านทั่วไป (Normal Stage)</th>
                <th colspan="3" class="is-boss-th">มินิบอส / บอส (ด่าน 5 &amp; 10)</th>
              </tr>
              <tr>
                <th>HP ×</th>
                <th>ATK ×</th>
                <th>DEF ×</th>
                <th class="is-boss-th">HP ×</th>
                <th class="is-boss-th">ATK ×</th>
                <th class="is-boss-th">DEF ×</th>
              </tr>
            </thead>
            <tbody>
              ${bandRowsHtml}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Hard Mode Multipliers -->
      <div class="adm-diff-card">
        <div class="adm-diff-card-title">🔥 ตัวคูณโหมดยาก (Hard Mode Multipliers)</div>
        <div class="adm-diff-hard-grid">
          <div class="adm-diff-hard-box">
            <strong>ด่านทั่วไป (Hard Normal)</strong>
            <div class="adm-diff-hard-inputs">
              <label><span>HP ×</span><input type="number" step="0.05" min="0.5" max="5" id="adm-hard-n-hp" value="${cfg.hardNormal.hpMult}" /></label>
              <label><span>ATK ×</span><input type="number" step="0.05" min="0.5" max="5" id="adm-hard-n-atk" value="${cfg.hardNormal.atkMult}" /></label>
              <label><span>DEF ×</span><input type="number" step="0.05" min="0.5" max="5" id="adm-hard-n-def" value="${cfg.hardNormal.defMult}" /></label>
            </div>
          </div>

          <div class="adm-diff-hard-box is-boss">
            <strong>มินิบอส / บอส (Hard Boss)</strong>
            <div class="adm-diff-hard-inputs">
              <label><span>HP ×</span><input type="number" step="0.05" min="0.5" max="5" id="adm-hard-b-hp" value="${cfg.hardBoss.hpMult}" /></label>
              <label><span>ATK ×</span><input type="number" step="0.05" min="0.5" max="5" id="adm-hard-b-atk" value="${cfg.hardBoss.atkMult}" /></label>
              <label><span>DEF ×</span><input type="number" step="0.05" min="0.5" max="5" id="adm-hard-b-def" value="${cfg.hardBoss.defMult}" /></label>
              <label><span>Block +%</span><input type="number" step="1" min="0" max="40" id="adm-hard-b-block" value="${cfg.hardBoss.blockBonus}" /></label>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function collectDifficultyConfigFromDom(root: HTMLElement): CampaignDifficultyConfig {
  const cur = getCampaignDifficultyConfig();
  const next: CampaignDifficultyConfig = JSON.parse(JSON.stringify(cur));

  const readNum = (selector: string, fallback: number): number => {
    const el = root.querySelector<HTMLInputElement>(selector);
    if (!el) return fallback;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : fallback;
  };

  next.normalGlobalScalePct = readNum('#adm-diff-global-range', cur.normalGlobalScalePct);
  next.safeZoneMaxStageCh1 = readNum('#adm-diff-safe-zone', cur.safeZoneMaxStageCh1);
  next.normalAiIq2StartChapter = readNum('#adm-diff-iq2-ch', cur.normalAiIq2StartChapter);
  next.normalBossAiIq3StartChapter = readNum('#adm-diff-iq3-ch', cur.normalBossAiIq3StartChapter);
  const chkSkill = root.querySelector<HTMLInputElement>('#adm-diff-skill-scale');
  if (chkSkill) next.enableNormalEnemySkillScaling = chkSkill.checked;

  root.querySelectorAll<HTMLInputElement>('.adm-diff-num[data-band]').forEach((inp) => {
    const bid = inp.dataset.band as CampaignDifficultyBand['id'];
    const scope = inp.dataset.scope as 'normal' | 'boss';
    const stat = inp.dataset.stat as 'hpMult' | 'atkMult' | 'defMult';
    const val = Number(inp.value);
    if (bid && next.bands[bid] && Number.isFinite(val)) {
      next.bands[bid][scope][stat] = val;
    }
  });

  next.hardNormal = {
    hpMult: readNum('#adm-hard-n-hp', cur.hardNormal.hpMult),
    atkMult: readNum('#adm-hard-n-atk', cur.hardNormal.atkMult),
    defMult: readNum('#adm-hard-n-def', cur.hardNormal.defMult),
  };
  next.hardBoss = {
    hpMult: readNum('#adm-hard-b-hp', cur.hardBoss.hpMult),
    atkMult: readNum('#adm-hard-b-atk', cur.hardBoss.atkMult),
    defMult: readNum('#adm-hard-b-def', cur.hardBoss.defMult),
    blockBonus: readNum('#adm-hard-b-block', cur.hardBoss.blockBonus),
  };

  return next;
}

export function bindAdminDifficultyPanelEvents(root: HTMLElement, onStateChange: () => void): void {
  const rangeEl = root.querySelector<HTMLInputElement>('#adm-diff-global-range');
  const rangeValEl = root.querySelector<HTMLElement>('#adm-diff-global-val');

  rangeEl?.addEventListener('input', () => {
    if (rangeValEl) rangeValEl.textContent = `${rangeEl.value}%`;
  });

  root.querySelectorAll<HTMLButtonElement>('[data-diff-preset]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      audioManager.playSfx('sfx_ui_click');
      const pct = Number(btn.dataset.diffPreset || 100);
      if (rangeEl) rangeEl.value = String(pct);
      if (rangeValEl) rangeValEl.textContent = `${pct}%`;
      const collected = collectDifficultyConfigFromDom(root);
      collected.normalGlobalScalePct = pct;
      const saved = saveCampaignDifficultyConfig(collected);
      const sync = await pushAdminLiveConfig('campaign_difficulty', saved);
      if (sync.synced) {
        showToast(`☁️ ตั้งค่าตัวคูณโหมดปกติ ${pct}% และซิงก์ขึ้นคลาวด์แล้ว (มีผลทุกเบราว์เซอร์)`, 'success');
      } else if (!sync.ok) {
        showToast(`⚠️ บันทึกในเครื่องแล้ว (${pct}%) แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
      } else {
        showToast(`⚖️ ตั้งค่าตัวคูณรวมโหมดปกติเป็น ${pct}% และบันทึกแล้ว`, 'success');
      }
    });
  });

  root.querySelector('#btn-adm-diff-save')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    const collected = collectDifficultyConfigFromDom(root);
    const saved = saveCampaignDifficultyConfig(collected);
    const sync = await pushAdminLiveConfig('campaign_difficulty', saved);
    if (sync.synced) {
      showToast('☁️ บันทึกความยากโหมดเนื้อเรื่องขึ้นคลาวด์แล้ว! มีผลทุกเบราว์เซอร์', 'success');
    } else if (!sync.ok) {
      showToast(`⚠️ บันทึกในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
    } else {
      showToast('💾 บันทึกการตั้งค่าความยากโหมดเนื้อเรื่องเรียบร้อยแล้ว!', 'success');
    }
    onStateChange();
  });

  root.querySelector('#btn-adm-diff-reset')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    resetCampaignDifficultyConfig();
    const sync = await pushAdminLiveConfig('campaign_difficulty', null);
    if (sync.synced) {
      showToast('☁️ คืนค่าความยากโหมดเนื้อเรื่องเป็นค่าเริ่มต้นบนคลาวด์แล้ว', 'info');
    } else if (!sync.ok) {
      showToast(`⚠️ คืนค่าในเครื่องแล้ว แต่ซิงก์คลาวด์ไม่สำเร็จ: ${sync.error}`, 'error');
    } else {
      showToast('🔄 คืนค่าความยากโหมดเนื้อเรื่องกลับเป็นค่าเริ่มต้นแล้ว', 'info');
    }
    onStateChange();
  });

  root.querySelector('#btn-adm-diff-copy')?.addEventListener('click', async () => {
    audioManager.playSfx('sfx_ui_click');
    const collected = collectDifficultyConfigFromDom(root);
    try {
      await navigator.clipboard.writeText(JSON.stringify(collected, null, 2));
      showToast('📋 คัดลอกค่า JSON ความยากลงคลิปบอร์ดแล้ว!', 'success');
    } catch {
      showToast('❌ ไม่สามารถคัดลอกลงคลิปบอร์ดได้', 'error');
    }
  });
}
