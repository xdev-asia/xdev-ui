import type { JSX, ReactNode } from "react";
import { cx } from "../../internal/cx";
import { CopyButton } from "../CopyButton/CopyButton";
import { statusPageCopy, type StatusKind, type StatusPageLabels } from "./copy";
import { StatusArt } from "./StatusArt";

export { STATUS_KINDS, statusPageCopy, type StatusKind, type StatusPageCopy, type StatusPageLabels } from "./copy";

export interface StatusPageProps {
  /** What went wrong. It picks the picture and the ready text. Use "500" with `code` for other server errors. */
  kind: StatusKind;
  /** Language of the ready texts. Default "en". */
  locale?: "en" | "vi";
  /** Replaces the ready title. Say what happened, without the number. */
  title?: ReactNode;
  /** Replaces the ready hint. Say what to do now; give the end time of maintenance here. */
  hint?: ReactNode;
  /** One primary action that gets the person on, and at most one secondary. */
  actions?: ReactNode;
  /** Code shown in the details, when it differs from `kind` ("502"). `null` hides it; "offline" shows none. */
  code?: string | null;
  /** The request number support can look up. Shown with a copy button. */
  reference?: string;
  /** When it happened, already formatted for the reader. */
  time?: ReactNode;
  /** Extra content under the actions: a search field, links to near pages. */
  children?: ReactNode;
  /** Heading level of the title. Default 1; 2 when the page around it has its own `h1`. */
  headingLevel?: 1 | 2;
  /** Hide the picture, for a small panel. */
  art?: boolean;
  /** Override single words, or give another language. */
  labels?: Partial<StatusPageLabels>;
  className?: string;
}

/** Whole page for an error or an interruption: where the way to the page broke, what happened, what to do, and what to tell support. */
export function StatusPage({ kind, locale = "en", title, hint, actions, code, reference, time, children, headingLevel = 1, art = true, labels, className }: StatusPageProps): JSX.Element {
  const copy = statusPageCopy[locale];
  const l = { ...copy.labels, ...labels };
  const text = copy.text[kind];
  const shownCode = code === undefined ? (kind === "offline" ? null : kind) : code;
  const H = `h${headingLevel}` as "h1" | "h2";
  return (
    <div className={cx("x-status-page", className)} data-kind={kind}>
      {art ? (
        <div className="x-status-way" aria-hidden="true">
          <StatusArt kind={kind} />
          <div className="x-status-places">
            <span>{l.you}</span>
            <span>{l.system}</span>
            <span>{l.page}</span>
          </div>
        </div>
      ) : null}
      <H className="x-status-title">{title ?? text.title}</H>
      <p className="x-status-hint">{hint ?? text.hint}</p>
      {actions ? <div className="x-status-actions">{actions}</div> : null}
      {children ? <div className="x-status-more">{children}</div> : null}
      {shownCode || reference || time ? (
        <dl className="x-status-details">
          {shownCode ? (
            <div>
              <dt>{l.code}</dt>
              <dd>{shownCode}</dd>
            </div>
          ) : null}
          {time ? (
            <div>
              <dt>{l.time}</dt>
              <dd>{time}</dd>
            </div>
          ) : null}
          {reference ? (
            <div>
              <dt>{l.reference}</dt>
              <dd>
                <span className="x-status-ref">{reference}</span>
                <CopyButton value={reference} size="sm" variant="ghost" labels={{ copy: l.copy, copied: l.copied }} />
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}
    </div>
  );
}
