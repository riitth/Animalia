import assert from 'node:assert/strict';

if (typeof (globalThis as Record<string, unknown>).localStorage === 'undefined') {
  const store = new Map<string, string>();
  (globalThis as Record<string, unknown>).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
  };
}
if (typeof (globalThis as Record<string, unknown>).window === 'undefined') {
  (globalThis as Record<string, unknown>).window = globalThis;
}

import { saveManager } from '../engine/save_manager';
import { authManager } from '../engine/auth_manager';
import { runWithSuppressedCloudAutoSync } from '../engine/cloud_save_service';

// 1. Simulate account logged in on Device B with stale local save (Lv.2, 500 Gold)
const acc = authManager.upsertCloudSessionAccount({
  accountId: 'acc_cross_device_test',
  email: 'riitth.t@gmail.com',
  displayName: 'Riitth',
  cloudSessionToken: 'tok_v1',
  cloudSaveVersion: 3,
});
const stale = saveManager.switchAccountSave(acc.accountId, { isNewAccount: true, playerName: 'Riitth' });
stale.playerLevel = 2;
stale.inventory.gold = 500;
stale.lastSavedAt = 1000;
saveManager.save();

// 2. Simulate importing newer Cloud Save (v8, Lv.35, 125000 Gold, lastSavedAt=999999)
const cloudSave = structuredClone(saveManager.getStarterData());
cloudSave.playerName = 'Riitth';
cloudSave.playerLevel = 35;
cloudSave.inventory.gold = 125_000;
cloudSave.lastSavedAt = 999_999;

let saveEventsCount = 0;
const unsub = saveManager.onSave(() => {
  saveEventsCount++;
});

runWithSuppressedCloudAutoSync(() => {
  saveManager.importAccountSaveData(acc.accountId, cloudSave, acc.displayName);
  authManager.updateCloudSyncMeta(acc.accountId, {
    cloudSaveVersion: 8,
    cloudSynced: true,
    lastCloudSyncAt: Date.now(),
  });
});
unsub();

assert.equal(saveEventsCount, 1, 'importAccountSaveData emits once for UI listeners');
const loaded = saveManager.getData();
assert.equal(loaded.playerLevel, 35, 'Imported cloud playerLevel must apply');
assert.equal(loaded.inventory.gold, 125_000, 'Imported cloud gold must apply');
assert.equal(authManager.getCurrentAccount()?.cloudSaveVersion, 8, 'cloudSaveVersion must update to 8');

// 3. Re-opening on same device via switchAccountSave must keep the imported cloud save
//    AND must NOT bump lastSavedAt or emit a spurious save event when playerName is unchanged!
let bootSaveEvents = 0;
const unsubBoot = saveManager.onSave(() => {
  bootSaveEvents++;
});
const reopened = saveManager.switchAccountSave(acc.accountId, { isNewAccount: false, playerName: acc.displayName });
unsubBoot();

assert.equal(reopened.playerLevel, 35);
assert.equal(reopened.inventory.gold, 125_000);
assert.equal(
  reopened.lastSavedAt,
  999_999,
  'switchAccountSave on boot with unchanged playerName must NOT bump lastSavedAt'
);
assert.equal(
  bootSaveEvents,
  0,
  'switchAccountSave on boot with unchanged playerName must NOT trigger onSave / cloud auto-push'
);

console.log('ALL CROSS-DEVICE CLOUD SAVE TESTS PASSED');
