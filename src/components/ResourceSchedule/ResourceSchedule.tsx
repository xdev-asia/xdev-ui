import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type JSX, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../../internal/cx";
import type { IconName } from "../../icons";
import { Icon } from "../Icon/Icon";
import { StatusDot, type StatusTone } from "../StatusDot/StatusDot";
import { clockMinutes, clockText, moveStop, planSchedule, stopAt, type ScheduleStop } from "./schedule";

export interface ScheduleResource {
  id: string;
  /** Room, chair, machine or person: the row header, and part of the name of everything in the row. */
  label: string;
  /** Small second line, such as "Closed after 15:00". */
  meta?: ReactNode;
}

export interface ScheduleItem {
  id: string;
  /** Id of the resource. */
  resource: string;
  /** "HH:mm". */
  start: string;
  /** "HH:mm", later than `start`; "24:00" is midnight. */
  end: string;
  /** Whose it is. */
  title: string;
  /** Short text after the title. */
  meta?: string;
  /** What the block has no room for, such as a second identifier: in the accessible name and the tooltip. */
  detail?: string;
  /** The status in words ("In progress"). Colour only repeats it. */
  status: string;
  /** Default "neutral". */
  tone?: StatusTone;
  /** Drawn in place of the dot. Give one per status when blocks can be narrow: the word is hidden there. */
  icon?: IconName;
  /** Holds the time but is not agreed yet ("Waiting for approval"): dashed. */
  tentative?: boolean;
  /** Outside the current filter: still there, but quiet. */
  dimmed?: boolean;
  /** Belongs to the person or thing being followed: a strong outline. */
  marked?: boolean;
}

export interface ScheduleLabels {
  /** Head of the resource column. */
  resource: string;
  /** Read out for the line at the current time. */
  now: (time: string) => string;
  /** Accessible name and tooltip of a booking. */
  item: (item: ScheduleItem, resource: string) => string;
  /** Accessible name and tooltip of a free slot. */
  slot: (resource: string, start: string, end: string) => string;
  /** Line under the board when some bookings cannot be drawn. */
  unplaced: (count: number) => string;
}

export const RESOURCE_SCHEDULE_LABELS: ScheduleLabels = {
  resource: "Resource",
  now: (time) => `Now ${time}`,
  item: (i, resource) => [i.status, i.title, i.detail, i.meta, resource, `${i.start} to ${i.end}`].filter(Boolean).join(", "),
  slot: (resource, start, end) => `Free, ${resource}, ${start} to ${end}`,
  unplaced: (count) => (count === 1 ? "1 booking has no valid place on this board." : `${count} bookings have no valid place on this board.`),
};

export interface ResourceScheduleProps {
  /** Names the board, with the day ("Operating rooms, 24/12/2026"). */
  label: string;
  resources: ScheduleResource[];
  /** The bookings of one day. */
  items: ScheduleItem[];
  /** Opening hours, "HH:mm"; the axis grows when a booking lies outside them. Default "07:00". */
  start?: string;
  /** Default "19:00". */
  end?: string;
  /** Minutes in one free slot. Default 30. */
  step?: number;
  /** "HH:mm" of the line at the current time; leave it out on other days. The app keeps it up to date. */
  now?: string;
  /** Id of the selected booking. */
  selected?: string | null;
  /** Click, Enter or Space on a booking. */
  onSelect?: (item: ScheduleItem) => void;
  /** Click, Enter or Space on a free slot: open the form for a new booking with these filled in. Without it, free time is not a control. */
  onSlot?: (resource: ScheduleResource, start: string) => void;
  /** Override the English defaults (e.g. for vi). */
  labels?: Partial<ScheduleLabels>;
  className?: string;
}

export function ResourceSchedule({
  label,
  resources,
  items,
  start = "07:00",
  end = "19:00",
  step = 30,
  now,
  selected,
  onSelect,
  onSlot,
  labels,
  className,
}: ResourceScheduleProps): JSX.Element {
  const l = { ...RESOURCE_SCHEDULE_LABELS, ...labels };
  const plan = planSchedule(resources.map((r) => r.id), items, { start, end, step, slots: Boolean(onSlot) });
  const stops = plan.rows.flatMap((r) => r.stops);
  const has = (key: string | null): key is string => stops.some((s) => s.key === key);
  const [current, setCurrent] = useState<string | null>(null);
  const chosen = selected == null ? null : `item:${selected}`;
  // One Tab stop: where the person was last, else the selected booking, else the first place.
  const tabStop = has(current) ? current : has(chosen) ? chosen : (stops[0]?.key ?? null);

  const boardRef = useRef<HTMLDivElement | null>(null);
  /** The focused place, kept to find the way back when an update removes it. */
  const focus = useRef<{ key: string; resource: string } | null>(null);
  /** The time Up and Down aim at; a long booking on the way does not change it. */
  const aim = useRef(0);
  const focusStop = (stop: ScheduleStop<ScheduleItem>): void =>
    Array.from(boardRef.current?.querySelectorAll<HTMLElement>("[data-stop]") ?? []).find((el) => el.dataset.stop === stop.key)?.focus();

  useEffect(() => {
    const was = focus.current;
    if (!was || has(was.key)) return;
    // The focused slot was booked, or the booking moved away: stay at that place on the board.
    const next = stopAt(plan.rows.find((r) => r.resource === was.resource), aim.current) ?? stops[0];
    focus.current = null;
    if (next) focusStop(next);
  });

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    if (e.altKey || e.metaKey || !focus.current) return;
    const next = moveStop(plan.rows, focus.current.key, aim.current, { key: e.key, ctrl: e.ctrlKey });
    if (!next) return;
    e.preventDefault();
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") aim.current = next.start;
    focusStop(next);
  };

  const span = plan.to - plan.from;
  const share = (minutes: number): string => `${(minutes / span) * 100}%`;
  const place = (s: { start: number; end: number; lane?: number }): CSSProperties => ({ insetInlineStart: share(s.start - plan.from), width: share(s.end - s.start), ...(s.lane ? { "--x-schedule-lane": s.lane } : null) }) as CSSProperties;
  const nowAt = now == null ? null : clockMinutes(now);
  const nowShown = nowAt !== null && nowAt >= plan.from && nowAt <= plan.to;
  const nowLine = nowShown ? <span className="x-schedule-now" style={{ insetInlineStart: share(nowAt - plan.from) }} aria-hidden="true" /> : null;
  const hours = Array.from({ length: span / 60 }, (_, i) => plan.from + i * 60);

  const stopProps = (s: ScheduleStop<ScheduleItem>) => ({
    type: "button" as const,
    role: "gridcell",
    "data-stop": s.key,
    tabIndex: s.key === tabStop ? 0 : -1,
    style: place(s),
    onFocus: (e: FocusEvent<HTMLButtonElement>) => {
      // Coming from outside the board, the place itself sets the time; the arrow keys keep their own.
      if (!boardRef.current?.contains(e.relatedTarget)) aim.current = s.start;
      setCurrent(s.key);
      focus.current = { key: s.key, resource: s.resource };
    },
    onBlur: () => {
      focus.current = null;
    },
  });

  return (
    <div className={cx("x-schedule", className)} style={{ "--x-schedule-hours": hours.length } as CSSProperties}>
      <div className="x-schedule-scroll">
        <div className="x-schedule-board" role="grid" aria-label={label} ref={boardRef} onKeyDown={onKeyDown}>
          <div className="x-schedule-row" role="row" data-head="">
            <div className="x-schedule-resource" role="columnheader">{l.resource}</div>
            <div className="x-schedule-track" role="presentation">
              {hours.map((h) => (
                <span key={h} className="x-schedule-hour" role="columnheader" style={place({ start: h, end: h + 60 })}>
                  {/* The current time takes the place of the hour it would cover. */}
                  <span className={nowShown && nowAt > h - 20 && nowAt < h + 55 ? "x-sr-only" : undefined}>{clockText(h)}</span>
                  {nowShown && nowAt >= h && nowAt < h + 60 ? <span className="x-sr-only"> {l.now(clockText(nowAt))}</span> : null}
                </span>
              ))}
              {nowShown ? (
                <span className="x-schedule-now-time" aria-hidden="true" style={{ insetInlineStart: share(nowAt - plan.from) }}>
                  {clockText(nowAt)}
                </span>
              ) : null}
            </div>
          </div>
          {resources.map((resource, i) => (
            <div key={resource.id} className="x-schedule-row" role="row" style={{ "--x-schedule-lanes": plan.rows[i]!.lanes } as CSSProperties}>
              <div className="x-schedule-resource" role="rowheader">
                <span>{resource.label}</span>
                {resource.meta != null ? <span className="x-schedule-resource-meta">{resource.meta}</span> : null}
              </div>
              <div className="x-schedule-track" role="presentation">
                {nowLine}
                {plan.rows[i]!.stops.map((s) => {
                  const { item } = s;
                  if (!item) {
                    const name = l.slot(resource.label, clockText(s.start), clockText(s.end));
                    return (
                      <button
                        key={s.key}
                        {...stopProps(s)}
                        className="x-schedule-slot"
                        aria-label={name}
                        title={name}
                        onClick={() => {
                          aim.current = s.start;
                          onSlot?.(resource, clockText(s.start));
                        }}
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    );
                  }
                  const name = l.item(item, resource.label);
                  return (
                    <button
                      key={s.key}
                      {...stopProps(s)}
                      className="x-schedule-item"
                      data-tone={item.tone ?? "neutral"}
                      data-tentative={item.tentative ? "" : undefined}
                      data-dimmed={item.dimmed ? "" : undefined}
                      data-marked={item.marked ? "" : undefined}
                      aria-selected={onSelect ? item.id === selected : undefined}
                      aria-label={name}
                      title={name}
                      onClick={() => {
                        aim.current = s.start;
                        onSelect?.(item);
                      }}
                    >
                      <span className="x-schedule-status">
                        {item.icon ? <Icon name={item.icon} size={14} /> : <StatusDot tone={item.tone ?? "neutral"} />}
                        <span className="x-schedule-word">{item.status}</span>
                        <span className="x-schedule-start">{item.start}</span>
                      </span>
                      <span className="x-schedule-text">
                        <strong>{item.title}</strong>
                        {item.meta ? ` · ${item.meta}` : null}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      {plan.unplaced.length > 0 ? (
        <p className="x-schedule-unplaced" role="status">
          <Icon name="alert" size={14} /> {l.unplaced(plan.unplaced.length)}
        </p>
      ) : null}
    </div>
  );
}
