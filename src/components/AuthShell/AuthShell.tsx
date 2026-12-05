import type { JSX, ReactNode } from "react";
import { cx } from "../../internal/cx";

export interface AuthShellProps {
  /** Top of the form pane: `BrandMark` and the product name, often a link home. Shown once, on every width. */
  brand: ReactNode;
  /** End of the form pane's bar: a language `Select`, a `ThemeSwitch`. No buttons. */
  actions?: ReactNode;
  /** Large line on the showcase side ("One gateway for every model"). Translated. */
  headline?: ReactNode;
  /** Short line under the headline. Translated. */
  tagline?: ReactNode;
  /** Picture for the showcase side. Leave it out for the built-in pattern (orbit rings over a dot grid). */
  art?: ReactNode;
  /**
   * URL of a DARK picture that fills the whole showcase. The showcase then takes the dark theme, the headline and
   * tagline move to its foot over a scrim, and the built-in pattern is left out (`art`, if given, still shows).
   */
  backdrop?: string;
  /** Copyright and links to terms: at the foot of the showcase from 1024px wide, under the form below that. */
  footer?: ReactNode;
  /** The sign-in form, with the page's `h1`. */
  children?: ReactNode;
  className?: string;
}

/**
 * Frame for a sign-in, sign-up or reset page: a showcase side (art, then headline and tagline, centred) next to a
 * form pane (brand, actions, form). From 1024px wide they split the width 5 to 3 and the footer sits at the foot of
 * the showcase; below that only the form pane shows, with the footer under it. With `backdrop` a dark picture fills
 * the showcase, the pitch sits at its foot and the footer stays under the form.
 */
export function AuthShell({ brand, actions, headline, tagline, art, backdrop, footer, children, className }: AuthShellProps): JSX.Element {
  const pitch = headline || tagline;
  return (
    <div className={cx("x-auth", backdrop && "x-auth-backdrop", className)}>
      <aside
        className="x-auth-showcase"
        // The picture is dark whatever the page theme, so the text over it reads the dark theme's tokens.
        data-theme={backdrop ? "dark" : undefined}
        style={backdrop ? { backgroundImage: `url(${JSON.stringify(backdrop)})` } : undefined}
      >
        {art || !backdrop ? (
          <div className="x-auth-art">
            {art ?? (
              <div className="x-auth-orbit" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            )}
          </div>
        ) : null}
        {pitch ? (
          <div className="x-auth-pitch">
            {headline ? <p className="x-auth-headline">{headline}</p> : null}
            {tagline ? <p className="x-auth-tagline">{tagline}</p> : null}
          </div>
        ) : null}
      </aside>
      <div className="x-auth-pane">
        <header className="x-auth-bar">
          <div className="x-auth-brand">{brand}</div>
          {actions ? <div className="x-auth-actions">{actions}</div> : null}
        </header>
        <main className="x-auth-main">
          <div className="x-auth-form">{children}</div>
        </main>
      </div>
      {footer ? <footer className="x-auth-footer">{footer}</footer> : null}
    </div>
  );
}
