/**
 * LEEWAY CALENDAR — isolated compatible application component.
 *
 * Status: ISOLATED_IMPLEMENTATION_NOT_PRODUCTION_INSTALLED.
 * This module is prepared for the canonical application registry and Tablet
 * registration. It does NOT claim installation, Continuum custody, independent
 * Veritas verification, or cross-device operation.
 */

export type CalendarView = 'day' | 'week' | 'month' | 'year';

export interface CalendarRecurrence {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  until?: string;
  count?: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  description?: string;
  reminderMinutes?: number;
  /** Configuration only — delivery requires an authorized reminder service. */
  reminderConfigured?: boolean;
  timeZone?: string;
  recurrence?: CalendarRecurrence;
}

export interface CalendarStore {
  load(): CalendarEvent[];
  save(events: readonly CalendarEvent[]): void;
}

export const CALENDAR_APP_ID = 'lee-way-calendar';
export const PROPOSED_ENTRY_WORLD_ID = 'office-suites-world';
export const CALENDAR_STATUS = 'ISOLATED_IMPLEMENTATION_NOT_PRODUCTION_INSTALLED' as const;

function validEvent(input: Partial<CalendarEvent>): input is CalendarEvent {
  return (
    typeof input.id === 'string' &&
    input.id.length > 0 &&
    typeof input.title === 'string' &&
    input.title.trim().length > 0 &&
    typeof input.start === 'string' &&
    !Number.isNaN(Date.parse(input.start)) &&
    typeof input.end === 'string' &&
    !Number.isNaN(Date.parse(input.end)) &&
    Date.parse(input.end) >= Date.parse(input.start)
  );
}

export class InMemoryCalendarStore implements CalendarStore {
  private records: CalendarEvent[] = [];
  load(): CalendarEvent[] {
    return this.records.map((e) => ({ ...e }));
  }
  save(events: readonly CalendarEvent[]): void {
    this.records = events.filter(validEvent).map((e) => ({ ...e }));
  }
}

export class LocalStorageCalendarStore implements CalendarStore {
  constructor(private readonly key: string = 'leeway_calendar_events_v1') {}
  load(): CalendarEvent[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(this.key) || '[]');
      return Array.isArray(parsed) ? parsed.filter(validEvent).map((e) => ({ ...e })) : [];
    } catch {
      return [];
    }
  }
  save(events: readonly CalendarEvent[]): void {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(this.key, JSON.stringify(events.filter(validEvent)));
  }
}

export function createEvent(
  store: CalendarStore,
  input: Omit<CalendarEvent, 'id'>
): CalendarEvent {
  if (!validEvent({ ...input, id: 'candidate' })) throw new Error('INVALID_CALENDAR_EVENT');
  const event: CalendarEvent = {
    ...input,
    id: `cal-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e6).toString(36)}`,
  };
  store.save([...store.load(), event]);
  return event;
}

export function updateEvent(
  store: CalendarStore,
  id: string,
  patch: Partial<Omit<CalendarEvent, 'id'>>
): CalendarEvent {
  const events = store.load();
  const index = events.findIndex((e) => e.id === id);
  if (index < 0) throw new Error('EVENT_NOT_FOUND');
  const merged = { ...events[index], ...patch, id };
  if (!validEvent(merged)) throw new Error('INVALID_CALENDAR_EVENT');
  events[index] = merged;
  store.save(events);
  return merged;
}

export function deleteEvent(store: CalendarStore, id: string): boolean {
  const events = store.load();
  const next = events.filter((e) => e.id !== id);
  if (next.length === events.length) return false;
  store.save(next);
  return true;
}

function rangeForView(view: CalendarView, anchor: Date): { from: Date; to: Date } {
  const from = new Date(anchor);
  const to = new Date(anchor);
  from.setHours(0, 0, 0, 0);
  if (view === 'day') {
    to.setHours(23, 59, 59, 999);
  } else if (view === 'week') {
    const day = (from.getDay() + 6) % 7;
    from.setDate(from.getDate() - day);
    to.setTime(from.getTime());
    to.setDate(to.getDate() + 6);
    to.setHours(23, 59, 59, 999);
  } else if (view === 'month') {
    from.setDate(1);
    to.setTime(from.getTime());
    to.setMonth(to.getMonth() + 1);
    to.setMilliseconds(-1);
  } else {
    from.setMonth(0, 1);
    to.setTime(from.getTime());
    to.setFullYear(to.getFullYear() + 1);
    to.setMilliseconds(-1);
  }
  return { from, to };
}

export function listEvents(store: CalendarStore, view: CalendarView, anchor: Date): CalendarEvent[] {
  const { from, to } = rangeForView(view, anchor);
  return store
    .load()
    .filter((e) => {
      const t = Date.parse(e.start);
      return t >= from.getTime() && t <= to.getTime();
    })
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}

/** Deterministic manifest for integrity checks by an authorized storage authority. */
export function calendarManifest(events: readonly CalendarEvent[]): string {
  return JSON.stringify(events.map((e) => ({ ...e })).sort((a, b) => a.id.localeCompare(b.id)));
}

export function searchEvents(store: CalendarStore, query: string): CalendarEvent[] {
  const q = query.trim().toLowerCase();
  if (!q) return store.load();
  return store
    .load()
    .filter((e) =>
      `${e.title} ${e.description ?? ''} ${e.start}`.toLowerCase().includes(q)
    );
}

/** Expand recurring events into concrete occurrences for the requested view. */
export function expandEvents(
  store: CalendarStore,
  view: CalendarView,
  anchor: Date,
  timeZone?: string
): CalendarEvent[] {
  const { from, to } = rangeForView(view, anchor);
  const occurrences: CalendarEvent[] = [];
  for (const event of listEvents(store, view, anchor)) {
    occurrences.push(event);
    const rec = event.recurrence;
    if (!rec || rec.interval < 1) continue;
    const duration = Date.parse(event.end) - Date.parse(event.start);
    const limit = Math.min(rec.count ?? 500, 500);
    let cursor = new Date(event.start);
    for (let i = 1; i <= limit; i++) {
      if (rec.frequency === 'daily') cursor.setDate(cursor.getDate() + rec.interval);
      else if (rec.frequency === 'weekly') cursor.setDate(cursor.getDate() + 7 * rec.interval);
      else if (rec.frequency === 'monthly') cursor.setMonth(cursor.getMonth() + rec.interval);
      else cursor.setFullYear(cursor.getFullYear() + rec.interval);
      const start = cursor.getTime();
      if (rec.until && start > Date.parse(rec.until)) break;
      if (start > to.getTime()) break;
      if (start >= from.getTime()) {
        occurrences.push({
          ...event,
          id: `${event.id}#${i}`,
          start: cursor.toISOString(),
          end: new Date(start + duration).toISOString(),
        });
      }
    }
  }
  return timeZone ? occurrences.map((e) => ({ ...e, timeZone })) : occurrences;
}

export function formatEventTime(iso: string, timeZone = 'UTC'): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function exportCalendar(store: CalendarStore): string {
  return JSON.stringify({ schema: 'leeway.calendar.v1', events: store.load() }, null, 2);
}

export function importCalendar(json: string, store: CalendarStore): number {
  const parsed: unknown = JSON.parse(json);
  const events = parsed && typeof parsed === 'object' && 'events' in parsed
    ? (parsed as { events: unknown }).events
    : parsed;
  if (!Array.isArray(events)) throw new Error('INVALID_CALENDAR_IMPORT');
  const valid = events.filter((e): e is CalendarEvent => Boolean(e) && validEvent(e as CalendarEvent));
  store.save(valid);
  return valid.length;
}

export const REMINDER_DELIVERY_STATUS = 'NOT_OPERATIONAL_NO_AUTHORIZED_DELIVERY_SERVICE' as const;
