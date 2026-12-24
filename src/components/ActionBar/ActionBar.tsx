import { useLayoutEffect, useMemo, useRef, useState, type JSX } from "react";
import type { IconName } from "../../icons";
import { cx } from "../../internal/cx";
import { rovingFocus, rovingKeyDown, rovingRef } from "../../internal/roving";
import { Button, type ButtonVariant } from "../Button/Button";
import type { MenuEntry } from "../Menu/Menu";
import { MenuButton } from "../Menu/MenuButton";
import { Tooltip } from "../Tooltip/Tooltip";
import { fitCount, overflowEntries } from "./fit";

export interface ActionBarAction {
  /** Verb in sentence case: "Print label". */
  label: string;
  icon?: IconName;
  onSelect?: () => void;
  /** Unavailable now. The button stays in place and focusable, and does nothing. */
  disabled?: boolean;
  /** Why it is unavailable ("Select an order"), shown on hover and focus. */
  disabledReason?: string;
  /** Shortcut to show in the tooltip ("Ctrl+S"). The app binds the key. */
  chord?: string;
  /** Work in flight: a spinner, and presses do nothing. */
  busy?: boolean;
}

export interface ActionBarCommand extends ActionBarAction {
  id: string;
  /** Related commands. With `onSelect` this is a split button: the main part runs it, the arrow opens these. */
  items?: MenuEntry[];
  /** An on/off command (`aria-pressed`). */
  pressed?: boolean;
}

export interface ActionBarRecord {
  close?: ActionBarAction;
  /** Quiet red text; ask before deleting. */
  delete?: ActionBarAction;
  /** Opens the record finder, or reloads. */
  search?: ActionBarAction;
  create?: ActionBarAction;
  /** Other decisions on a review screen, before the primary one: Reject, Undo approval. */
  decisions?: (ActionBarAction & { id: string })[];
  /** Save, or the verb that completes the screen (Approve, Collect payment). The bar's one solid button. */
  primary?: ActionBarAction;
}

export interface ActionBarLabels {
  /** Name of the button that lists the commands with no room. */
  more: string;
  /** Name of the arrow of a split button. */
  options: (label: string) => string;
}

const DEFAULT_LABELS: ActionBarLabels = { more: "More actions", options: (label) => `${label}: more options` };

export interface ActionBarProps {
  /** Names the toolbar: the screen it belongs to ("Intake actions"). */
  label: string;
  /** Feature commands at the start, most used first. Those without room move into a "More" menu, last one first. */
  commands?: ActionBarCommand[];
  /** Record commands at the end, always drawn as Close, Delete, Search, New, decisions, primary. */
  record?: ActionBarRecord;
  /** First thing in AppShell's main: spans it edge to edge and stays in view while the page scrolls. */
  flush?: boolean;
  /** Override the English defaults (e.g. for vi). */
  labels?: Partial<ActionBarLabels>;
  className?: string;
}

const GAP = 4; // --x-space-1

/** Every action sits in a Tooltip, with or without a tip, so the button is never remounted and keeps focus. */
function Action({ action, variant, pressed }: { action: ActionBarAction; variant: ButtonVariant; pressed?: boolean }): JSX.Element {
  const { label, icon, onSelect, disabled, disabledReason, chord, busy } = action;
  return (
    <Tooltip content={(disabled ? disabledReason : chord) ?? null} placement="bottom">
      <Button
        variant={variant}
        icon={icon}
        busy={busy}
        // Not `disabled`: the button stays reachable, so the keyboard finds the reason and focus is not lost when the state changes.
        aria-disabled={disabled || busy ? true : undefined}
        aria-pressed={pressed}
        onClick={disabled || busy ? undefined : onSelect}
      >
        {label}
      </Button>
    </Tooltip>
  );
}

function Command({ command, options }: { command: ActionBarCommand; options: string }): JSX.Element {
  const { items, onSelect, label, icon, disabled, disabledReason, busy } = command;
  const off = disabled || busy;
  if (!items) return <Action action={command} variant="ghost" pressed={command.pressed} />;
  if (!onSelect)
    return (
      <Tooltip content={(disabled ? disabledReason : undefined) ?? null} placement="bottom">
        <MenuButton variant="ghost" label={label} icon={icon} items={items} unavailable={off} />
      </Tooltip>
    );
  return (
    <>
      <Action action={command} variant="ghost" pressed={command.pressed} />
      <MenuButton variant="icon" icon="chevron" label={options} items={items} unavailable={off} align="end" />
    </>
  );
}

export function ActionBar({ label, commands = [], record = {}, flush, labels, className }: ActionBarProps): JSX.Element {
  const l = { ...DEFAULT_LABELS, ...labels };
  const bar = useRef<HTMLDivElement | null>(null);
  const start = useRef<HTMLDivElement | null>(null);
  const more = useRef<HTMLSpanElement | null>(null);
  const [shown, setShown] = useState(commands.length);
  const leftMore = useRef(false);
  // The commands without room are still in the row (hidden), so the arrow-key ring skips them here.
  const ring = useMemo(
    () => ({
      querySelectorAll: (selector: string) => Array.from(bar.current?.querySelectorAll<HTMLElement>(selector) ?? []).filter((el) => !el.closest("[data-overflow]")),
    }),
    [],
  );

  // Every render may bring other labels or commands, so measure each time; setting the same number again is a no-op.
  useLayoutEffect(() => {
    const row = start.current;
    if (!row) return undefined;
    const fit = (): void => {
      const widths = Array.from(row.querySelectorAll<HTMLElement>("[data-command]"), (el) => el.offsetWidth);
      const n = fitCount(widths, row.clientWidth, more.current?.offsetWidth ?? 0, GAP);
      // Every command fits again: "More" goes away with its menu, so note here whether focus was in either.
      const inMore = more.current?.contains(document.activeElement) || more.current?.querySelector('[aria-expanded="true"]') != null;
      if (n === widths.length && inMore) leftMore.current = true;
      setShown(n);
    };
    fit();
    if (typeof ResizeObserver !== "function") return undefined;
    const ro = new ResizeObserver(fit);
    ro.observe(row);
    for (const el of Array.from(row.children)) ro.observe(el); // a web font that loads late widens the labels
    return () => ro.disconnect();
  });
  useLayoutEffect(() => {
    const moreButton = more.current?.querySelector("button");
    if (more.current?.hasAttribute("data-overflow")) {
      // From "More" to the last command, which is back in the row.
      if (leftMore.current) start.current?.querySelector<HTMLElement>(".x-actionbar-item:nth-last-child(2) button")?.focus();
      leftMore.current = false;
    } else if (bar.current?.contains(document.activeElement) && document.activeElement?.closest("[data-overflow]")) {
      moreButton?.focus(); // the focused command has just moved into "More"
    }
    rovingRef(ring);
  });

  const { close, delete: remove, search, create, decisions = [], primary } = record;
  const end: { key: string; action: ActionBarAction; variant: ButtonVariant; danger?: boolean }[] = [
    ...(close ? [{ key: "close", action: close, variant: "ghost" as const }] : []),
    ...(remove ? [{ key: "delete", action: remove, variant: "ghost" as const, danger: true }] : []),
    ...(search ? [{ key: "search", action: search, variant: "ghost" as const }] : []),
    ...(create ? [{ key: "create", action: create, variant: "secondary" as const }] : []),
    ...decisions.map((d) => ({ key: `decision-${d.id}`, action: d, variant: "secondary" as const })),
    ...(primary ? [{ key: "primary", action: primary, variant: "primary" as const }] : []),
  ];
  const hidden = commands.slice(shown);
  return (
    <div
      className={cx("x-actionbar", className)}
      role="toolbar"
      aria-label={label}
      data-flush={flush ? "" : undefined}
      ref={bar}
      onFocus={(e) => rovingFocus({ target: e.target, currentTarget: ring })}
      onKeyDown={(e) => rovingKeyDown({ key: e.key, preventDefault: () => e.preventDefault(), currentTarget: ring })}
    >
      {commands.length ? (
        <div className="x-actionbar-start" ref={start}>
          {commands.map((c, i) => (
            <span key={c.id} className="x-actionbar-item" data-command={c.id} data-overflow={i >= shown ? "" : undefined}>
              <Command command={c} options={l.options(c.label)} />
            </span>
          ))}
          <span className="x-actionbar-item" ref={more} data-overflow={hidden.length ? undefined : ""}>
            <MenuButton key={hidden.length ? "on" : "off"} variant="icon" icon="more" label={l.more} items={overflowEntries(hidden)} />
          </span>
        </div>
      ) : null}
      {end.length ? (
        <div className="x-actionbar-end">
          {end.map((e) => (
            <span key={e.key} className="x-actionbar-item" data-danger={e.danger ? "" : undefined}>
              <Action action={e.action} variant={e.variant} />
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
