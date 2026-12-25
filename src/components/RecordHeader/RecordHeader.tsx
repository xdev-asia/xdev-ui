import { useId, type JSX, type ReactNode } from "react";
import { cx } from "../../internal/cx";
import { Avatar } from "../Avatar/Avatar";

export interface RecordHeaderFact {
  term: ReactNode;
  value: ReactNode;
}

export interface RecordHeaderProps {
  /** Whose or what record this is, in full. It wraps and is never cut. */
  name: string;
  /** The second identifier next to the name: a code or a date of birth. Two records can share a name. */
  code: ReactNode;
  /** Short facts that tell this record from a similar one, or that every screen about it needs. Up to six. */
  facts?: RecordHeaderFact[];
  /** What people must not miss (an allergy, a credit hold) as `Badge` or `StatusDot` with words. Always in view. */
  alerts?: ReactNode;
  /** Start of the panel, before the name: a scan or search field that opens another record. */
  finder?: ReactNode;
  /** End of the panel: a link or a small button about the record itself. Commands belong in the `ActionBar`. */
  end?: ReactNode;
  /** Shows an avatar with initials, or the picture. For people. */
  avatar?: boolean | { src?: string | null };
  /** Heading element of the name. Default 2. */
  headingLevel?: 1 | 2 | 3;
  className?: string;
}

/** Whose record is open: name, second identifier, facts and alerts, in one panel at the top of every screen about it. */
export function RecordHeader({ name, code, facts = [], alerts, finder, end, avatar, headingLevel = 2, className }: RecordHeaderProps): JSX.Element {
  const id = `x-record-${useId()}`;
  const Heading = `h${headingLevel}` as "h1" | "h2" | "h3";
  return (
    <section className={cx("x-record", className)} aria-labelledby={id}>
      {finder ? <div className="x-record-finder">{finder}</div> : null}
      <div className="x-record-who">
        {avatar ? (
          <span className="x-record-avatar" aria-hidden="true">
            <Avatar name={name} src={typeof avatar === "object" ? avatar.src : undefined} size="md" />
          </span>
        ) : null}
        <div className="x-record-id">
          <Heading className="x-record-name" id={id}>
            {name}
          </Heading>
          <span className="x-record-code" translate="no">
            {code}
          </span>
        </div>
      </div>
      {facts.length ? (
        <dl className="x-record-facts">
          {facts.map((f, i) => (
            <div key={i}>
              <dt>{f.term}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {alerts ? <div className="x-record-alerts">{alerts}</div> : null}
      {end ? <div className="x-record-end">{end}</div> : null}
    </section>
  );
}
