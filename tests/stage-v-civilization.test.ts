import assert from 'node:assert/strict';
import test from 'node:test';
import { getWorldCivilizationProfile } from '../src/world-studio/engine/autonomousEcosystem';
import { CINEMA_PROJECT_IDS, LW01_YOUR_WORLD_SEQUENCE } from '../src/world-studio/engine/cinematicStudio';

test('world occupations remain purpose-specific', () => {
  const farm = getWorldCivilizationProfile('farm-world', 2);
  assert.equal(farm.department, 'Agricultural Systems');
  assert.match(farm.authorizedSkills.join(' '), /Harvest|Environmental|Farm/);

  const watch = getWorldCivilizationProfile('watch-win-sale-world', 4);
  assert.equal(watch.department, 'Commerce & Promotions');
  assert.match(watch.authorizedSkills.join(' '), /Campaign|Advertising|Reward/);

  const hosting = getWorldCivilizationProfile('hosting-cloud-world', 1);
  assert.equal(hosting.department, 'Hosting & Deployment');
  assert.match(hosting.authorizedSkills.join(' '), /Deployment|Domain|Customer/);
});

test('unmapped worlds receive a fail-closed fallback profile', () => {
  const fallback = getWorldCivilizationProfile('unknown-world', 0);
  assert.equal(fallback.department, 'Interconnected World Services');
  assert.deepEqual(fallback.authorizedSkills, [
    'World navigation',
    'Visitor orientation',
    'World-specific discovery',
  ]);
});

test('LW01 cinematic sequence remains timed, truthful and actor-linked', () => {
  assert.equal(LW01_YOUR_WORLD_SEQUENCE.durationSeconds, 10);
  assert.equal(LW01_YOUR_WORLD_SEQUENCE.keyframes.length, 3);
  assert.equal(LW01_YOUR_WORLD_SEQUENCE.keyframes[2].actorId, 'auto-agent-lee-motherboard-district');
  assert.equal(LW01_YOUR_WORLD_SEQUENCE.voiceStatus, 'UNAVAILABLE');
  assert.equal(LW01_YOUR_WORLD_SEQUENCE.exportStatus, 'NOT_EXECUTED');
  assert.equal(CINEMA_PROJECT_IDS.length, 8);
});
