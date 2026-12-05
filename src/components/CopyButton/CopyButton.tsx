import type { JSX } from "react";
import { useCopy } from "../../internal/clipboard";
import { cx } from "../../internal/cx";
import { Button, type ButtonVariant } from "../Button/Button";

export interface CopyButtonLabels {
  /** Button text. */
  copy: string;
  /** Button text for 2s after a copy. */
  copied: string;
}

const DEFAULT_LABELS: CopyButtonLabels = { copy: "Copy", copied: "Copied" };

export interface CopyButtonProps {
  /** The exact text written to the clipboard. It may differ from what the page shows (a masked token). */
  value: string;
  /** Default "secondary". */
  variant?: Exclude<ButtonVariant, "link">;
  /** Default "md"; "sm" for tables, card heads and code heads. */
  size?: "sm" | "md";
  disabled?: boolean;
  /** Called after a successful copy. */
  onCopy?: (value: string) => void;
  /** Override the English defaults (e.g. for vi), or name what is copied ("Copy link"). */
  labels?: Partial<CopyButtonLabels>;
  className?: string;
}

/** Button that copies a value and reads "Copied" for 2s, without a toast. */
export function CopyButton({ value, variant = "secondary", size = "md", disabled, onCopy, labels, className }: CopyButtonProps): JSX.Element {
  const l = { ...DEFAULT_LABELS, ...labels };
  const { canCopy, copied, copy } = useCopy();
  return (
    <Button
      variant={variant}
      size={size}
      icon={copied ? "check" : "copy"}
      className={cx("x-copy-button", className)}
      data-copy={copied ? "copied" : "idle"}
      hidden={!canCopy}
      disabled={disabled}
      onClick={() => void copy(value).then((ok) => ok && onCopy?.(value))}
    >
      <span aria-live="polite">{copied ? l.copied : l.copy}</span>
    </Button>
  );
}
