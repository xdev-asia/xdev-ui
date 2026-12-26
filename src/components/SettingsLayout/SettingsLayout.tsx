import type { HTMLAttributes, JSX, ReactNode } from "react";
import { cx } from "../../internal/cx";

interface SettingsLayoutBase extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** The settings: `FormSection layout="plain"` with a `SettingRow` per setting. */
  children: ReactNode;
  className?: string;
}

export type SettingsLayoutProps = SettingsLayoutBase &
  (
    | {
        /** What the settings change, drawn with sample data: a message, a list, a header. Its controls do nothing. */
        preview: ReactNode;
        /** Visible caption that says it is an example and what it shows ("Example: asks before it invites someone"). */
        previewLabel: string;
      }
    | { preview?: undefined; previewLabel?: undefined }
  );

export function SettingsLayout({ children, preview, previewLabel, className, ...rest }: SettingsLayoutProps): JSX.Element {
  return (
    <div {...rest} className={cx("x-settings-layout", className)} data-preview={preview ? "" : undefined}>
      <div className="x-settings-layout-grid">
        <div className="x-settings-layout-main">{children}</div>
        {preview ? (
          <figure className="x-settings-layout-preview">
            <figcaption className="x-settings-layout-caption">{previewLabel}</figcaption>
            {/* A picture of the product, not the product: its buttons must not take focus or clicks. */}
            <div className="x-settings-layout-sample" inert>
              {preview}
            </div>
          </figure>
        ) : null}
      </div>
    </div>
  );
}
