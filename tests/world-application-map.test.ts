import assert from 'node:assert/strict';
import test from 'node:test';
import { CANONICAL_TABLET_APPS } from '../src/ecosystem/canonicalApps';
import {
  CANONICAL_APP_IDS_IN_STUDIO,
  OBSERVED_WORLD_IDS,
  resolveWorldDestination,
  validateAgainstCanonicalRegistry,
  WORLD_APPLICATION_BINDINGS,
} from '../src/world-studio/engine/worldApplicationMap';

test('Studio extends the canonical registry without replacing it', () => {
  assert.equal(CANONICAL_TABLET_APPS.length, 16);
  const result = validateAgainstCanonicalRegistry(CANONICAL_TABLET_APPS.map((a) => a.appId));
  assert.deepEqual(result, { missing: [], extra: [], duplicateWorldIds: [] });
  assert.equal(WORLD_APPLICATION_BINDINGS.length, 16);
  assert.equal(new Set(CANONICAL_APP_IDS_IN_STUDIO).size, 16);
});

test('every observed world resolves to a canonical app, an owning authority, or UNKNOWN', () => {
  assert.equal(OBSERVED_WORLD_IDS.length, 30);
  for (const worldId of OBSERVED_WORLD_IDS) {
    const resolved = resolveWorldDestination(worldId);
    assert.notEqual(resolved.kind, 'UNKNOWN_WORLD', `unresolved world: ${worldId}`);
  }
});

test('world launch and tablet launch share one canonical application identity', () => {
  const resolved = resolveWorldDestination('watch-win-sale-world');
  assert.equal(resolved.kind, 'CANONICAL_APPLICATION');
  if (resolved.kind === 'CANONICAL_APPLICATION') {
    assert.equal(resolved.binding.canonicalAppId, 'watch-win-sale');
    assert.deepEqual(resolved.binding.serviceBindings, [
      'marketplace.catalog',
      'marketplace.orders',
      'crm.sales',
    ]);
    assert.equal(resolved.binding.launchSurface, 'both');
  }
});

test('hub and infrastructure worlds are immersive, not duplicate applications', () => {
  const hub = resolveWorldDestination('motherboard-district');
  assert.equal(hub.kind, 'UNBOUND_IMMERSIVE_ENVIRONMENT');
  const bridge = resolveWorldDestination('device-bridge-world');
  assert.equal(bridge.kind, 'UNBOUND_IMMERSIVE_ENVIRONMENT');
  if (bridge.kind === 'UNBOUND_IMMERSIVE_ENVIRONMENT') {
    assert.equal(bridge.unbound.owningAuthority, 'Device Bridge');
  }
  assert.equal(resolveWorldDestination('not-a-world').kind, 'UNKNOWN_WORLD');
});
