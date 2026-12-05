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
  /** Exact text to show (and copy, unless `copyText` is set). Not highlighted. */
  code: string;
  /** What the copy button writes when it differs from what is shown: the real token behind a masked one. Default `code`. */
  copyText?: string;
  /** Small label in the head ("bash", "json", "MCP config"). */
  language?: string;
  /** Soft-wrap long lines, for prose such as a sent prompt. Default false: a command stays on one line and scrolls sideways. */
  wrap?: boolean;
  /** Caps the block at 256px high; the rest scrolls inside it. For long values among other content. */
  scroll?: boolean;
  /** Called with the copied text after a successful copy. */
  onCopy?: (text: string) => void;
  /** Override the English defaults (e.g. for vi). */
  labels?: Partial<CodeBlockLabels>;
  className?: string;
}

export function CodeBlock({ code, copyText, language, wrap, scroll, onCopy, labels, className }: CodeBlockProps): JSX.Element {
  const l = { ...DEFAULT_LABELS, ...labels };
  const { canCopy, copied, copy } = useCopy();
  const text = copyText ?? code;

  return (
    <div className={cx("connect-snippet", className)}>
      <div className="connect-head">
        {language ? <span className="connect-lang">{language}</span> : <span />}
        <button
          type="button"
          className="connect-copy"
          data-copy={copied ? "copied" : "idle"}
          hidden={!canCopy}
          onClick={() => void copy(text).then((ok) => ok && onCopy?.(text))}
        >
          <Icon name={copied ? "check" : "copy"} size={14} />
          <span aria-live="polite">{copied ? l.copied : l.copy}</span>
        </button>
      </div>
      <div className="connect-code">
        {/* Focusable so a keyboard user can scroll a long line sideways (WCAG 2.1.1, axe scrollable-region-focusable). */}
        <pre tabIndex={0} data-wrap={wrap ? "" : undefined} data-scroll={scroll ? "" : undefined}>
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
}
