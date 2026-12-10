import assert from 'node:assert/strict';
import test from 'node:test';
import { createSyntheticLightformGroup } from '../src/world/entityBuilder';
import { INITIAL_LIGHTFORMS } from '../src/ecosystem/lightformEngine';
import { disposeGroupResources } from '../src/world/entityBuilder';

test('Agent Lee renders as a transparent synthetic lightform without solid human anatomy', () => {
  const agentLee = INITIAL_LIGHTFORMS.find((lightform) => lightform.lightformId === 'LW-LF-0001-APEX');
  assert.ok(agentLee);

  const model = createSyntheticLightformGroup(agentLee, 1);
  assert.equal(model.isAgentLee, true);
  assert.equal(model.dynamicMaterials.coreMat.transparent, true);
  assert.equal(model.dynamicMaterials.coreMat.depthWrite, false);
  assert.ok(model.dynamicMaterials.coreMat.opacity < 0.5);
  assert.ok(model.rings.length > 0);
  assert.equal(model.core.children.length, 0);

  disposeGroupResources(model.group);
});
