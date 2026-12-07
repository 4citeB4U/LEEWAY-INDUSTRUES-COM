import assert from 'node:assert/strict';
import test from 'node:test';
import { createApplicationLandmark } from '../src/world/applicationLandmarks';
import { disposeGroupResources } from '../src/world/entityBuilder';
import { SovereignEcosystemStore } from '../src/ecosystem/sovereignStore';
import { CANONICAL_TABLET_APPS } from '../src/ecosystem/canonicalApps';

test('each registered app world receives a themed 3D landmark', () => {
  const worlds = new SovereignEcosystemStore(false).getWorlds(false);
  const expectedModels: Record<string, string> = {
    'leeway-voice-fabric': 'voice-acoustic-sphere',
    'leeway-vision': 'vision-lens-glass',
    'model-hub': 'modelhub-tensor-core',
    continuum: 'continuum-context-sphere',
    'device-diagnostics': 'leeway-gpu-card',
  };

  assert.equal(worlds.length, CANONICAL_TABLET_APPS.length);
  for (const world of worlds) {
    const landmark = createApplicationLandmark(
      world.visualIdentity.theme,
      world.visualIdentity.buildingRoof,
      world.visualIdentity.accentColor,
    );
    assert.equal(landmark.userData.applicationTheme, world.visualIdentity.theme);
    assert.ok(landmark.children.length > 0, `${world.appId} needs a visible application landmark`);

    const expectedModel = expectedModels[world.appId];
    if (expectedModel) {
      assert.ok(landmark.getObjectByName(expectedModel), `${world.appId} needs its ${expectedModel} model`);
    }

    disposeGroupResources(landmark);
  }
});
