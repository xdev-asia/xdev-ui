import type { JSX, ReactNode } from "react";
import { cx } from "../../internal/cx";
import { Identity } from "../Identity/Identity";
import type { MenuEntry, MenuProps } from "../Menu/Menu";
import { MenuButton } from "../Menu/MenuButton";

export interface AccountMenuProps {
  /** Accessible name and tooltip of the avatar button, e.g. "Account". */
  label: string;
  /** Signed-in person's display name: the avatar initials and the first line of the menu header. */
  name: string;
  /** One muted line under the name in the menu: email, role or organisation. */
  detail?: ReactNode;
  /** Avatar picture; initials show when it is missing or fails. */
  src?: string | null;
  /** Account actions: profile, settings, then sign out last. */
  items: MenuEntry[];
  /** aria-label of the menu. Default: `label`. */
  menuLabel?: string;
  /** Which trigger edge the menu lines up with. Default "end" (the menu sits at the top-right of the app). */
  align?: "start" | "end";
  /** Renders `href` items through the app's link component (a Next.js `Link`). */
  renderLink?: MenuProps["renderLink"];
  /** Render the menu into `document.body`. Default true. */
  portal?: boolean;
  className?: string;
}

/** The signed-in person in the app's top bar: an avatar button that opens their name and the account actions. */
export function AccountMenu({ label, name, detail, src, items, menuLabel, align = "end", renderLink, portal, className }: AccountMenuProps): JSX.Element {
  return (
    <MenuButton
      className={cx("x-account-menu", className)}
      label={label}
      menuLabel={menuLabel}
      items={items}
      align={align}
      renderLink={renderLink}
      portal={portal}
      avatar={{ name, src }}
      header={<Identity name={name} detail={detail} src={src} size="md" />}
    />
  );
}
