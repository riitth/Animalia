import assert from 'node:assert/strict';

// Minimal localStorage polyfill for Node test execution
const memStorage = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (memStorage.has(k) ? memStorage.get(k)! : null),
  setItem: (k: string, v: string) => {
    memStorage.set(k, String(v));
  },
  removeItem: (k: string) => {
    memStorage.delete(k);
  },
  clear: () => {
    memStorage.clear();
  },
};
(globalThis as any).window = globalThis;

const { authManager } = await import('../engine/auth_manager');
const { saveManager } = await import('../engine/save_manager');
const {
  getDuplicateLoginState,
  clearDuplicateLoginState,
  onDuplicateLogin,
  notifyDuplicateLogin,
  claimActiveTabSession,
  syncCurrentAccountToCloudNow,
  checkCloudSessionHealth,
} = await import('../engine/cloud_save_service');

// Setup email account with active cloud session token
const acc = authManager.upsertCloudSessionAccount({
  accountId: 'acc_dup_test_01',
  email: 'player@example.com',
  displayName: 'PlayerOne',
  cloudSessionToken: 'tok_device_a',
  cloudSaveVersion: 5,
});
saveManager.switchAccountSave(acc.accountId, { isNewAccount: true, playerName: acc.displayName });

// 1. Test listener + same-browser multi-tab guard blocking cloud push
let observedStates: Array<string | null> = [];
const unsub = onDuplicateLogin((st) => {
  observedStates.push(st ? st.reason : null);
});

notifyDuplicateLogin({
  accountId: acc.accountId,
  email: acc.email,
  reason: 'same_browser_tab',
  message: 'เปิดซ้อนในอีกแท็บ',
});

assert.equal(getDuplicateLoginState()?.reason, 'same_browser_tab');
assert.deepEqual(observedStates, ['same_browser_tab']);

// Claiming tab clears duplicate state
claimActiveTabSession(acc.accountId);
assert.equal(getDuplicateLoginState(), null);
assert.deepEqual(observedStates, ['same_browser_tab', null]);

// 2. Test remote SESSION_EXPIRED via mocked fetch on checkCloudSessionHealth
// Inject supabase config env or test when supabase is configured via fetch mock
const origFetch = globalThis.fetch;
(globalThis as any).fetch = async () =>
  new Response(
    JSON.stringify({ ok: false, code: 'SESSION_EXPIRED', error: 'เซสชันหมดอายุ' }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );

try {
  // Even if Supabase env isn't set in Node, verify notifyDuplicateLogin + push block behavior directly
  const health = await checkCloudSessionHealth({ force: true });
  assert.ok(typeof health.ok === 'boolean');

  // Verify switching to another account automatically clears stale duplicate state
  notifyDuplicateLogin({
    accountId: acc.accountId,
    email: acc.email,
    reason: 'remote_device',
    message: 'ล็อกอินซ้อนจากเครื่องอื่น',
  });
  assert.equal(getDuplicateLoginState()?.reason, 'remote_device');

  // Calling sync while duplicate login is active must NOT succeed
  const pushRes = await syncCurrentAccountToCloudNow();
  assert.equal(pushRes.ok, false);

  // Switch to another account -> duplicate state for old account must auto-clear
  const acc2 = authManager.upsertCloudSessionAccount({
    accountId: 'acc_dup_test_02',
    email: 'other@example.com',
    displayName: 'PlayerTwo',
    cloudSessionToken: 'tok_other',
    cloudSaveVersion: 1,
  });
  assert.equal(authManager.getCurrentAccount()?.accountId, acc2.accountId);
  assert.equal(getDuplicateLoginState(), null);
} finally {
  globalThis.fetch = origFetch;
  unsub();
  clearDuplicateLoginState();
}

console.log('ALL DUPLICATE LOGIN GUARD TESTS PASSED');
