import { useId, useState, type JSX, type ReactElement, type ReactNode } from "react";
import { cx } from "../../internal/cx";
import type { IconName } from "../../icons";
import { Icon } from "../Icon/Icon";

export interface RadioOption {
  value: string;
  /** The option's name; the title of a card. */
  label: ReactNode;
  /** One short line under the label; the description of a card. */
  hint?: ReactNode;
  disabled?: boolean;
  /** Leading icon before the label (cards): an icon name or your own element. */
  icon?: IconName | ReactElement;
  /** Small status after the label, such as a `Badge` ("Beta", "P2"). */
  badge?: ReactNode;
}

export interface RadioGroupProps {
  /** Shared `name` of the native radios. */
  name: string;
  options: RadioOption[];
  /** Controlled value. */
  value?: string;
  /** Uncontrolled starting value. */
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Default "horizontal" (one line, like the terminal picker); "vertical" stacks options with hints. With `variant="card"`, "vertical" is one column of cards. */
  orientation?: "horizontal" | "vertical";
  /** "card" draws each option as a selectable card (icon, title, badge, description) in a grid: for choosing a type or a mode where each option needs a sentence. Default "default". */
  variant?: "default" | "card";
  /** Cards per row from 640px up (one column below). Default: as many 220px cards as fit. */
  columns?: 1 | 2 | 3 | 4;
  /** Visible group label; also names the radiogroup. Omit only with aria-label. */
  label?: ReactNode;
  "aria-label"?: string;
  /** Disables every option. */
  disabled?: boolean;
  /** Asterisk after the group label and `aria-required`; a native form does not submit until one option is chosen. Leave `value` empty at the start: a preselected option answers for the person. */
  required?: boolean;
  className?: string;
}

export function RadioGroup({
  name,
  options,
  value,
  defaultValue,
  onChange,
  orientation = "horizontal",
  variant = "default",
  columns,
  label,
  "aria-label": ariaLabel,
  disabled,
  required,
  className,
}: RadioGroupProps): JSX.Element {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const base = `x-radio-${useId()}`;
  const labelId = label ? `${base}-label` : undefined;
  const card = variant === "card";
  return (
    <div
      className={cx("term-radios", className)}
      role="radiogroup"
      aria-labelledby={labelId}
      aria-label={labelId ? undefined : ariaLabel}
      aria-disabled={disabled ? true : undefined}
      aria-required={required ? true : undefined}
      data-orientation={orientation}
      data-variant={card ? "card" : undefined}
      data-columns={card && columns ? columns : undefined}
    >
      {label ? (
        <span className="term-radios-label" id={labelId}>
          {label}
          {required ? <span className="x-label-required" aria-hidden="true">*</span> : null}
        </span>
      ) : null}
      {options.map((o) => {
        const id = `${base}-${o.value}`;
        const hintId = o.hint ? `${id}-hint` : undefined;
        const off = disabled || o.disabled;
        const icon = o.icon ? <span className="term-radio-icon">{typeof o.icon === "string" ? <Icon name={o.icon} size={18} /> : o.icon}</span> : null;
        return (
          <label key={o.value} className="term-radio" htmlFor={id} data-disabled={off ? "" : undefined}>
            <input
              type="radio"
              id={id}
              name={name}
              value={o.value}
              checked={current === o.value}
              disabled={off}
              required={required}
              aria-describedby={hintId}
              onChange={() => {
                setInner(o.value);
                onChange?.(o.value);
              }}
            />
            <span className="term-radio-text">
              {card || icon || o.badge ? (
                <span className="term-radio-head">
                  {icon}
                  <span className="term-radio-title">{o.label}</span>
                  {o.badge ? <span className="term-radio-badge">{o.badge}</span> : null}
                </span>
              ) : (
                o.label
              )}
              {o.hint ? (
                <small className="term-radio-hint" id={hintId}>
                  {o.hint}
                </small>
              ) : null}
            </span>
          </label>
        );
      })}
    </div>
  );
}
