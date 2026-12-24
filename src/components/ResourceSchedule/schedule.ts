/** Layout and keyboard movement of `ResourceSchedule`. Pure, so tests need no DOM. */

const DAY = 24 * 60;

/** Minutes after midnight of "HH:mm" (00:00 to 24:00), or null. */
export function clockMinutes(text: string): number | null {
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(text);
  const n = m ? Number(m[1]) * 60 + Number(m[2]) : Infinity;
  return n <= DAY ? n : null;
}

/** "HH:mm" of minutes after midnight. */
export function clockText(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

interface Bookable {
  id: string;
  resource: string;
  start: string;
  end: string;
}

/** A place the arrow keys can reach: a booking or a free slot. */
export interface ScheduleStop<T> {
  key: string;
  resource: string;
  /** Minutes after midnight. */
  start: number;
  end: number;
  /** 0 for the first line of the row; bookings that overlap get a line each. */
  lane: number;
  /** null for a free slot. */
  item: T | null;
}

export interface ScheduleRow<T> {
  resource: string;
  lanes: number;
  /** By start time, then line. */
  stops: ScheduleStop<T>[];
}

export interface SchedulePlan<T> {
  /** The time axis: whole hours around the opening hours and every booking. */
  from: number;
  to: number;
  rows: ScheduleRow<T>[];
  /** Bookings that cannot be drawn: an unknown resource, or times that do not run forward within one day. */
  unplaced: T[];
}

export interface ScheduleHours {
  start: string;
  end: string;
  /** Minutes in a free slot. */
  step: number;
  /** Add the free slots between `start` and `end`. */
  slots: boolean;
}

/** Places every booking on a row and a line, and finds the free slots. */
export function planSchedule<T extends Bookable>(resources: string[], items: T[], hours: ScheduleHours): SchedulePlan<T> {
  const open = clockMinutes(hours.start) ?? 0;
  const close = Math.max(open, clockMinutes(hours.end) ?? DAY);
  const step = Math.max(5, hours.step);
  const unplaced: T[] = [];
  const byResource = new Map<string, ScheduleStop<T>[]>(resources.map((r) => [r, []]));
  for (const item of items) {
    const start = clockMinutes(item.start);
    const end = clockMinutes(item.end);
    const row = byResource.get(item.resource);
    if (!row || start === null || end === null || end <= start) unplaced.push(item);
    else row.push({ key: `item:${item.id}`, resource: item.resource, start, end, lane: 0, item });
  }
  const placed = [...byResource.values()].flat();
  const from = Math.floor(Math.min(open, ...placed.map((s) => s.start)) / 60) * 60;
  const to = Math.max(from + 60, Math.ceil(Math.max(close, ...placed.map((s) => s.end)) / 60) * 60);

  const rows = resources.map((resource): ScheduleRow<T> => {
    const booked = byResource.get(resource)!.sort((a, b) => a.start - b.start || b.end - a.end);
    const laneEnds: number[] = [];
    for (const s of booked) {
      const free = laneEnds.findIndex((end) => end <= s.start);
      s.lane = free < 0 ? laneEnds.length : free;
      laneEnds[s.lane] = s.end;
    }
    const slots: ScheduleStop<T>[] = [];
    if (hours.slots) {
      for (let t = open; t + step <= close; t += step) {
        if (!booked.some((s) => s.start < t + step && t < s.end)) slots.push({ key: `slot:${resource}:${t}`, resource, start: t, end: t + step, lane: 0, item: null });
      }
    }
    return { resource, lanes: Math.max(1, laneEnds.length), stops: [...booked, ...slots].sort((a, b) => a.start - b.start || a.lane - b.lane) };
  });
  return { from, to, rows, unplaced };
}

/** The stop of a row that covers `time`, else the nearest one. */
export function stopAt<T>(row: ScheduleRow<T> | undefined, time: number): ScheduleStop<T> | null {
  const off = (s: ScheduleStop<T>): number => (time < s.start ? s.start - time : time >= s.end ? time - s.end + 1 : 0);
  return row?.stops.reduce<ScheduleStop<T> | null>((best, s) => (best === null || off(s) < off(best) ? s : best), null) ?? null;
}

/**
 * Where a key goes from the stop `key`, or null when it is not a movement key or there is nothing that way. Left and Right
 * move in time, Up and Down to the resource above or below at `time`, Home and End to the ends of the row (with Ctrl, of
 * the board).
 */
export function moveStop<T>(rows: ScheduleRow<T>[], key: string, time: number, press: { key: string; ctrl?: boolean }): ScheduleStop<T> | null {
  const filled = rows.filter((r) => r.stops.length > 0);
  const at = filled.findIndex((r) => r.stops.some((s) => s.key === key));
  const row = filled[at];
  if (!row) return null;
  const i = row.stops.findIndex((s) => s.key === key);
  switch (press.key) {
    case "ArrowRight":
      return row.stops[i + 1] ?? null;
    case "ArrowLeft":
      return row.stops[i - 1] ?? null;
    case "ArrowDown":
      return stopAt(filled[at + 1], time);
    case "ArrowUp":
      return stopAt(filled[at - 1], time);
    case "Home":
      return (press.ctrl ? filled[0] : row)?.stops[0] ?? null;
    case "End":
      return (press.ctrl ? filled.at(-1) : row)?.stops.at(-1) ?? null;
    default:
      return null;
  }
}
