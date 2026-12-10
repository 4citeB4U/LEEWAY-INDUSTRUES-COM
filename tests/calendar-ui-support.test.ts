import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createEvent,
  expandEvents,
  exportCalendar,
  formatEventTime,
  importCalendar,
  InMemoryCalendarStore,
  searchEvents,
} from '../src/world-studio/engine/calendarApp';

const anchor = new Date('2026-12-10T12:00:00.000Z');
const base = {
  title: 'Weekly sync',
  description: 'Governance weekly',
  start: '2026-12-10T10:00:00.000Z',
  end: '2026-12-10T11:00:00.000Z',
};

test('recurring events expand within week view and respect count', () => {
  const store = new InMemoryCalendarStore();
  createEvent(store, { ...base, recurrence: { frequency: 'weekly', interval: 1, count: 3 } });
  const week = expandEvents(store, 'week', anchor);
  assert.equal(week.length, 1);
  const month = expandEvents(store, 'month', anchor);
  // 1 original + 3 configured recurrences (Dec 17, 24, 31) inside the December view.
  assert.equal(month.length, 4);
  assert.equal(month[1].title, 'Weekly sync');
  assert.match(month[1].id, /#1$/);
});

test('search, export and import round-trip calendar data', () => {
  const a = new InMemoryCalendarStore();
  const b = new InMemoryCalendarStore();
  createEvent(a, base);
  assert.equal(searchEvents(a, 'governance').length, 1);
  assert.equal(searchEvents(a, 'nomatch').length, 0);
  const json = exportCalendar(a);
  assert.match(json, /leeway.calendar.v1/);
  assert.equal(importCalendar(json, b), 1);
  assert.equal(b.load()[0].title, 'Weekly sync');
  assert.equal(a.load()[0].title, b.load()[0].title);
});

test('time-zone formatting is explicit and invalid zones fail closed', () => {
  const utc = formatEventTime(base.start, 'UTC');
  const chicago = formatEventTime(base.start, 'America/Chicago');
  assert.notEqual(utc, chicago);
  assert.equal(formatEventTime(base.start, 'Not/AZone'), base.start);
});

test('reminder configuration is data only and not delivery', () => {
  const store = new InMemoryCalendarStore();
  const event = createEvent(store, { ...base, reminderMinutes: 15, reminderConfigured: true });
  assert.equal(event.reminderMinutes, 15);
  assert.equal(event.reminderConfigured, true);
});
