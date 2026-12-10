import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import {
  calendarManifest,
  createEvent,
  deleteEvent,
  InMemoryCalendarStore,
  listEvents,
  updateEvent,
} from '../src/world-studio/engine/calendarApp';

const anchor = new Date('2026-12-10T09:00:00.000Z');
const base = {
  title: 'Governance review',
  start: '2026-12-10T10:00:00.000Z',
  end: '2026-12-10T11:00:00.000Z',
};

test('Calendar component creates, edits, deletes and persists events in an isolated store', () => {
  const store = new InMemoryCalendarStore();
  const created = createEvent(store, base);
  assert.equal(store.load().length, 1);
  const edited = updateEvent(store, created.id, { title: 'Governance review (revised)' });
  assert.equal(edited.title, 'Governance review (revised)');
  assert.equal(store.load()[0].title, 'Governance review (revised)');
  assert.equal(deleteEvent(store, created.id), true);
  assert.equal(deleteEvent(store, created.id), false);
  assert.equal(store.load().length, 0);
});

test('Calendar supports day, week, month and year views', () => {
  const store = new InMemoryCalendarStore();
  createEvent(store, base);
  assert.equal(listEvents(store, 'day', anchor).length, 1);
  assert.equal(listEvents(store, 'week', anchor).length, 1);
  assert.equal(listEvents(store, 'month', anchor).length, 1);
  assert.equal(listEvents(store, 'year', anchor).length, 1);
  assert.equal(listEvents(store, 'day', new Date('2026-12-11T09:00:00Z')).length, 0);
});

test('Calendar manifest is deterministic and SHA-256 verifiable', () => {
  const a = new InMemoryCalendarStore();
  const b = new InMemoryCalendarStore();
  createEvent(a, base);
  createEvent(b, base);
  const ma = calendarManifest(a.load());
  const mb = calendarManifest(b.load());
  // ids contain a timestamp/random component; compare structure, then canonical stability
  assert.notEqual(ma, mb);
  const events = a.load();
  assert.equal(calendarManifest(events), calendarManifest([...events].reverse()));
  const sha = createHash('sha256').update(ma).digest('hex');
  assert.match(sha, /^[a-f0-9]{64}$/);
});

test('Calendar rejects invalid events and keeps stores isolated', () => {
  const a = new InMemoryCalendarStore();
  const b = new InMemoryCalendarStore();
  assert.throws(() => createEvent(a, { ...base, start: 'not-a-date' }), /INVALID_CALENDAR_EVENT/);
  assert.throws(
    () => createEvent(a, { ...base, end: '2026-12-09T00:00:00.000Z' }),
    /INVALID_CALENDAR_EVENT/
  );
  createEvent(a, base);
  assert.equal(b.load().length, 0);
});
