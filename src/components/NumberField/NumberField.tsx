import { useId, useRef, useState, type JSX, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../../internal/cx";
import { isComposingKey } from "../../internal/keys";
import { Button } from "../Button/Button";
import { formatNumber, plainNumber, readNumber, type NumberProblem, type NumberTextOptions } from "./number-text";

export interface NumberFieldLabels {
  /** The text is not a number. */
  invalid: string;
  /** Decimals in a whole-number field. */
  whole: string;
  /** More digits after the decimal sign than `decimals`. */
  decimals: (most: number) => string;
  /** More digits than can be stored exactly. */
  digits: string;
  /** Outside `min` and `max`; either is null when it is not set. */
  range: (min: string | null, max: string | null) => string;
  /** The text has two readings, offered as two buttons under the box. */
  choose: string;
}

export const NUMBER_FIELD_LABELS: NumberFieldLabels = {
  invalid: "Enter a number",
  whole: "Enter a whole number",
  decimals: (most) => (most === 1 ? "At most 1 decimal" : `At most ${most} decimals`),
  digits: "Too many digits",
  range: (min, max) => (min !== null && max !== null ? `Enter ${min} to ${max}` : min !== null ? `Enter ${min} or more` : `Enter ${max} or less`),
  choose: "Which number do you mean?",
};

export interface NumberFieldProps extends NumberTextOptions {
  label: ReactNode;
  /** null is an empty box. */
  value: number | null;
  /**
   * Called on every change of the text, so a shortcut that saves never sees an old number. Text that is not a usable number
   * gives `(null, problem)`, an emptied box `(null, null)`. Do not save while `problem` is set.
   */
  onChange: (value: number | null, problem: NumberProblem | null) => void;
  /** Unit inside the end of the box ("kg"), read out with the field. */
  unit?: ReactNode;
  hint?: ReactNode;
  /** Replaces the hint and the field's own message, and marks the field invalid. */
  error?: ReactNode;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  /** Asterisk after the label; a native form does not submit while the box is empty. */
  required?: boolean;
  /** The value can be read, focused and copied, not changed. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Name of a hidden input that carries the number ("1250.5", whatever the locale) in a form; empty while there is a problem. */
  name?: string;
  id?: string;
  className?: string;
  /** Override the English defaults (e.g. for vi). */
  labels?: Partial<NumberFieldLabels>;
}

export function NumberField({
  label,
  value: rawValue,
  onChange,
  decimals = 0,
  min,
  max,
  locale = "en",
  unit,
  hint,
  error,
  hideLabel,
  required,
  readOnly,
  disabled,
  name,
  id,
  className,
  labels,
}: NumberFieldProps): JSX.Element {
  const l = { ...NUMBER_FIELD_LABELS, ...labels };
  const options: NumberTextOptions = { decimals, min, max, locale };
  const value = rawValue !== null && Number.isFinite(rawValue) ? rawValue : null;
  const auto = useId();
  const inputId = id ?? `x-number-${auto}`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [focused, setFocused] = useState(false);
  // The text as typed; null shows the value.
  const [draft, setDraft] = useState<string | null>(null);
  // The message waits until the person leaves the box or presses Enter.
  const [told, setTold] = useState(false);
  // The value last sent or received. Another one comes from outside and replaces the text (state adjusted during render).
  const [known, setKnown] = useState<number | null>(value);
  const fresh = known === value;
  if (!fresh) {
    setKnown(value);
    setDraft(null);
    setTold(false);
  }
  const text = fresh ? draft : null;
  const reading = text === null ? null : readNumber(text, options);
  const problem = fresh && told ? (reading?.problem ?? null) : null;

  const type = (next: string): void => {
    const r = readNumber(next, options);
    setDraft(next);
    setKnown(r.value);
    onChange(r.value, r.problem);
  };
  const settle = (): void => {
    setTold(true);
    if (reading && reading.problem === null) setDraft(null);
  };
  const choose = (n: number): void => {
    type(plainNumber(n, locale));
    inputRef.current?.focus();
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>): void => {
    // Tab settles here and not only on blur: the two choices must be on the page before the browser looks for the next control.
    if ((e.key === "Enter" || e.key === "Tab") && !isComposingKey(e)) settle();
  };

  const show = (n: number | undefined): string | null => (n == null ? null : formatNumber(n, locale));
  const own: Record<NumberProblem, () => string> = {
    invalid: () => l.invalid,
    whole: () => l.whole,
    decimals: () => l.decimals(decimals),
    digits: () => l.digits,
    range: () => l.range(show(min), show(max)),
    choose: () => l.choose,
  };
  const wrong = error ?? (problem ? own[problem]() : null);
  const note = wrong ?? hint;
  const noteId = note ? `${inputId}-note` : undefined;
  const unitId = unit != null ? `${inputId}-unit` : undefined;
  const input = (
    <input
      ref={inputRef}
      id={inputId}
      type="text"
      inputMode={min != null && min < 0 ? "text" : decimals > 0 ? "decimal" : "numeric"}
      autoComplete="off"
      spellCheck={false}
      value={text ?? (value === null ? "" : focused && !readOnly ? plainNumber(value, locale) : formatNumber(value, locale))}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      aria-invalid={wrong ? true : undefined}
      aria-describedby={[unitId, noteId].filter(Boolean).join(" ") || undefined}
      onChange={(e) => {
        setTold(false);
        type(e.target.value);
      }}
      onFocus={(e) => {
        const el = e.currentTarget;
        setFocused(true);
        // After React has written the ungrouped text, which would drop the selection.
        queueMicrotask(() => el.select());
      }}
      onBlur={() => {
        setFocused(false);
        settle();
      }}
      onKeyDown={onKeyDown}
    />
  );

  return (
    <div className={cx("ws-field x-number-field", className)} data-invalid={wrong ? "" : undefined} data-disabled={disabled ? "" : undefined}>
      <label htmlFor={inputId} className={cx("x-label", hideLabel && "x-sr-only")}>
        {label}
        {required ? <span className="x-label-required" aria-hidden="true">*</span> : null}
      </label>
      {unit != null ? (
        <div className="x-field-control">
          {input}
          <span className="x-field-end" id={unitId}>{unit}</span>
        </div>
      ) : (
        input
      )}
      {name ? <input type="hidden" name={name} value={value === null || (reading && reading.problem) ? "" : plainNumber(value)} disabled={disabled} /> : null}
      {note ? <small id={noteId} role={wrong ? "alert" : undefined}>{note}</small> : null}
      {problem === "choose" && !readOnly && !disabled ? (
        <div className="x-number-choices" role="group" aria-label={l.choose}>
          {reading?.choices?.map((n) => (
            <Button key={n} size="sm" onClick={() => choose(n)}>
              {formatNumber(n, locale)}
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
