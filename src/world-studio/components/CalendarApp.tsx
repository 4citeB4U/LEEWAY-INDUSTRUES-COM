import React, { useMemo, useState } from 'react';
import {
  CALENDAR_APP_ID,
  CALENDAR_STATUS,
  CalendarEvent,
  CalendarRecurrence,
  CalendarView,
  LocalStorageCalendarStore,
  REMINDER_DELIVERY_STATUS,
  createEvent,
  deleteEvent,
  expandEvents,
  exportCalendar,
  formatEventTime,
  importCalendar,
  searchEvents,
  updateEvent,
} from '../engine/calendarApp';

type Draft = {
  id?: string;
  title: string;
  start: string;
  end: string;
  description: string;
  timeZone: string;
  reminderMinutes: string;
  recurrence: CalendarRecurrence['frequency'] | 'none';
};

const EMPTY: Draft = {
  title: '',
  start: '',
  end: '',
  description: '',
  timeZone: 'UTC',
  reminderMinutes: '0',
  recurrence: 'none',
};

const VIEWS: CalendarView[] = ['day', 'week', 'month', 'year'];

function toLocalInput(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}

function fromLocalInput(value: string): string {
  return value ? new Date(value).toISOString() : '';
}

function shift(anchor: Date, view: CalendarView, dir: number): Date {
  const next = new Date(anchor);
  if (view === 'day') next.setDate(next.getDate() + dir);
  else if (view === 'week') next.setDate(next.getDate() + 7 * dir);
  else if (view === 'month') next.setMonth(next.getMonth() + dir);
  else next.setFullYear(next.getFullYear() + dir);
  return next;
}

export const CalendarApp: React.FC<{ onClose?: () => void }> = ({ onClose }) => {
  const store = useMemo(() => new LocalStorageCalendarStore(), []);
  const [version, setVersion] = useState(0);
  const [view, setView] = useState<CalendarView>('month');
  const [anchor, setAnchor] = useState(new Date());
  const [query, setQuery] = useState('');
  const [timeZone, setTimeZone] = useState('UTC');
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [message, setMessage] = useState('');
  const refresh = () => setVersion((v) => v + 1);

  void version;
  const displayed = useMemo(() => {
    const searched = query ? searchEvents(store, query) : store.load();
    if (!query) return expandEvents(store, view, anchor, timeZone);
    const anchorStart = new Date(anchor);
    anchorStart.setHours(0, 0, 0, 0);
    return searched
      .map((e) => ({ ...e, timeZone }))
      .filter((e) => Math.abs(Date.parse(e.start) - anchorStart.getTime()) < 1000 * 60 * 60 * 24 * 366);
  }, [store, view, anchor, timeZone, query, version]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const start = fromLocalInput(draft.start);
      const end = fromLocalInput(draft.end);
      if (!start || !end) throw new Error('Start and end are required.');
      const payload = {
        title: draft.title,
        start,
        end,
        description: draft.description || undefined,
        timeZone: draft.timeZone,
        reminderMinutes: Number(draft.reminderMinutes) || undefined,
        reminderConfigured: Number(draft.reminderMinutes) > 0,
        recurrence:
          draft.recurrence === 'none'
            ? undefined
            : { frequency: draft.recurrence, interval: 1 },
      } as Omit<CalendarEvent, 'id'>;
      if (draft.id) updateEvent(store, draft.id, payload);
      else createEvent(store, payload);
      setDraft(EMPTY);
      setMessage(draft.id ? 'Event updated.' : 'Event created.');
      refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save event.');
    }
  };

  const edit = (e: CalendarEvent) => {
    setDraft({
      id: e.id.includes('#') ? e.id.split('#')[0] : e.id,
      title: e.title,
      start: toLocalInput(e.start),
      end: toLocalInput(e.end),
      description: e.description ?? '',
      timeZone: e.timeZone ?? timeZone,
      reminderMinutes: String(e.reminderMinutes ?? 0),
      recurrence: e.recurrence?.frequency ?? 'none',
    });
  };

  const remove = (id: string) => {
    deleteEvent(store, id.includes('#') ? id.split('#')[0] : id);
    setMessage('Event deleted.');
    refresh();
  };

  const doExport = () => {
    const blob = new Blob([exportCalendar(store)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'leeway-calendar.json';
    a.click();
    URL.revokeObjectURL(url);
    setMessage('Calendar exported.');
  };

  const doImport = async (file: File) => {
    try {
      const count = importCalendar(await file.text(), store);
      setMessage(`Imported ${count} events.`);
      refresh();
    } catch {
      setMessage('Invalid calendar import.');
    }
  };

  return (
    <section
      aria-label="LeeWay Calendar"
      className="w-full h-full overflow-y-auto studio-scroll rounded-2xl leeway-glass-card border border-emerald-400/30 p-4 space-y-4 text-emerald-50"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-white">LeeWay Calendar</h2>
          <p className="text-[11px] text-emerald-200/75">
            {CALENDAR_APP_ID} · {CALENDAR_STATUS} · reminder delivery: {REMINDER_DELIVERY_STATUS}
          </p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close Calendar" className="px-3 py-1.5 rounded-full border border-emerald-400/30 text-xs">
            Close
          </button>
        )}
      </header>

      <nav aria-label="Calendar navigation" className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setAnchor(new Date())} className="px-3 py-1.5 rounded-full border border-amber-300/50 text-xs text-amber-200">
          Today
        </button>
        <button type="button" aria-label="Previous period" onClick={() => setAnchor(shift(anchor, view, -1))} className="px-3 py-1.5 rounded-full border border-emerald-400/30 text-xs">‹</button>
        <button type="button" aria-label="Next period" onClick={() => setAnchor(shift(anchor, view, 1))} className="px-3 py-1.5 rounded-full border border-emerald-400/30 text-xs">›</button>
        <div className="flex gap-1" role="group" aria-label="Calendar view">
          {VIEWS.map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-full text-xs capitalize ${view === v ? 'bg-amber-400 text-[#07120e]' : 'border border-emerald-400/30'}`}>
              {v}
            </button>
          ))}
        </div>
        <select aria-label="Time zone" value={timeZone} onChange={(e) => setTimeZone(e.target.value)}
          className="rounded-lg bg-[#041410] border border-emerald-400/30 px-2 py-1.5 text-xs">
          {['UTC', 'America/Chicago', 'America/New_York', 'Europe/London', 'Asia/Tokyo'].map((tz) => <option key={tz}>{tz}</option>)}
        </select>
        <input type="search" aria-label="Search events" placeholder="Search events" value={query}
          onChange={(e) => setQuery(e.target.value)} className="rounded-lg bg-[#041410] border border-emerald-400/30 px-3 py-1.5 text-xs min-w-[160px]" />
      </nav>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div aria-live="polite" className="space-y-2">
          <p className="text-[11px] text-emerald-200/70">
            {view} of {formatEventTime(anchor.toISOString(), timeZone)} · {displayed.length} occurrence(s)
          </p>
          {displayed.length === 0 && <p className="text-xs text-emerald-200/70">No events in this period.</p>}
          {displayed.map((e) => (
            <article key={e.id} className="rounded-xl bg-[#041410]/90 border border-emerald-400/20 p-3 flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-white truncate">{e.title}</h3>
                <p className="text-[11px] text-emerald-200/80">{formatEventTime(e.start, e.timeZone ?? timeZone)} — {formatEventTime(e.end, e.timeZone ?? timeZone)}</p>
                {e.description && <p className="text-[11px] text-emerald-100/70 mt-1">{e.description}</p>}
                {e.recurrence && <p className="text-[10px] text-amber-200/80">Repeats {e.recurrence.frequency}</p>}
                {e.reminderMinutes ? <p className="text-[10px] text-amber-200/70">Reminder {e.reminderMinutes}m configured (delivery not operational)</p> : null}
              </div>
              <div className="flex gap-1.5 shrink-0">
                <button type="button" aria-label={`Edit ${e.title}`} onClick={() => edit(e)} className="px-2.5 py-1 rounded-full border border-emerald-400/30 text-[11px]">Edit</button>
                <button type="button" aria-label={`Delete ${e.title}`} onClick={() => remove(e.id)} className="px-2.5 py-1 rounded-full border border-rose-400/30 text-[11px] text-rose-200">Delete</button>
              </div>
            </article>
          ))}
        </div>

        <form onSubmit={submit} className="rounded-xl bg-[#041410]/90 border border-emerald-400/20 p-3 space-y-2.5 text-xs">
          <h3 className="font-display text-sm font-bold text-amber-200">{draft.id ? 'Edit event' : 'New event'}</h3>
          <label className="block">Title<input required value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="mt-1 w-full rounded bg-[#020907] border border-emerald-400/25 px-2 py-1.5" /></label>
          <label className="block">Start<input type="datetime-local" required value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} className="mt-1 w-full rounded bg-[#020907] border border-emerald-400/25 px-2 py-1.5" /></label>
          <label className="block">End<input type="datetime-local" required value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} className="mt-1 w-full rounded bg-[#020907] border border-emerald-400/25 px-2 py-1.5" /></label>
          <label className="block">Description<textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className="mt-1 w-full rounded bg-[#020907] border border-emerald-400/25 px-2 py-1.5" /></label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">Time zone<select value={draft.timeZone} onChange={(e) => setDraft({ ...draft, timeZone: e.target.value })} className="mt-1 w-full rounded bg-[#020907] border border-emerald-400/25 px-2 py-1.5">{['UTC', 'America/Chicago', 'America/New_York', 'Europe/London', 'Asia/Tokyo'].map((tz) => <option key={tz}>{tz}</option>)}</select></label>
            <label className="block">Reminder (min)<input type="number" min="0" value={draft.reminderMinutes} onChange={(e) => setDraft({ ...draft, reminderMinutes: e.target.value })} className="mt-1 w-full rounded bg-[#020907] border border-emerald-400/25 px-2 py-1.5" /></label>
          </div>
          <label className="block">Repeat<select value={draft.recurrence} onChange={(e) => setDraft({ ...draft, recurrence: e.target.value as Draft['recurrence'] })} className="mt-1 w-full rounded bg-[#020907] border border-emerald-400/25 px-2 py-1.5"><option value="none">Does not repeat</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></label>
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="submit" className="px-3 py-1.5 rounded-full leeway-gold-btn text-[11px] font-bold">{draft.id ? 'Update' : 'Create'}</button>
            <button type="button" onClick={() => setDraft(EMPTY)} className="px-3 py-1.5 rounded-full border border-emerald-400/30 text-[11px]">Clear</button>
            <button type="button" onClick={doExport} className="px-3 py-1.5 rounded-full border border-emerald-400/30 text-[11px]">Export</button>
            <label className="px-3 py-1.5 rounded-full border border-emerald-400/30 text-[11px] cursor-pointer">Import<input type="file" accept="application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) void doImport(f); }} /></label>
          </div>
          {message && <p role="status" className="text-[11px] text-amber-200">{message}</p>}
        </form>
      </div>
    </section>
  );
};
