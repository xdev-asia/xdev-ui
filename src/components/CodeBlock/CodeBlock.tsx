import type { JSX } from "react";
import { useCopy } from "../../internal/clipboard";
import { cx } from "../../internal/cx";
import { Icon } from "../Icon/Icon";

export interface CodeBlockLabels {
  /** Copy button text. */
  copy: string;
  /** Button text for a short while after a copy. */
  copied: string;
}

const DEFAULT_LABELS: CodeBlockLabels = { copy: "Copy", copied: "Copied" };

export interface CodeBlockProps {
  /** Exact text to show and copy. Not highlighted. */
  code: string;
  /** Small label in the head ("bash", "json", "MCP config"). */
  language?: string;
  /** Called after a successful copy. */
  onCopy?: (code: string) => void;
  /** Override the English defaults (e.g. for vi). */
  labels?: Partial<CodeBlockLabels>;
  className?: string;
}

export function CodeBlock({ code, language, onCopy, labels, className }: CodeBlockProps): JSX.Element {
  const l = { ...DEFAULT_LABELS, ...labels };
  const { canCopy, copied, copy } = useCopy();

  return (
    <div className={cx("connect-snippet", className)}>
      <div className="connect-head">
        {language ? <span className="connect-lang">{language}</span> : <span />}
        <button
          type="button"
          className="connect-copy"
          data-copy={copied ? "copied" : "idle"}
          hidden={!canCopy}
          onClick={() => void copy(code).then((ok) => ok && onCopy?.(code))}
        >
          <Icon name={copied ? "check" : "copy"} size={14} />
          <span aria-live="polite">{copied ? l.copied : l.copy}</span>
        </button>
      </div>
      <div className="connect-code">
        {/* Focusable so a keyboard user can scroll a long line sideways (WCAG 2.1.1, axe scrollable-region-focusable). */}
        <pre tabIndex={0}>
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
