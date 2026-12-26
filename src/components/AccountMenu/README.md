# AccountMenu

The signed-in person in the app's top bar: an avatar button that opens a menu headed by their name and one muted line, with the account actions under it.

## Anatomy

`span.x-menubutton.x-account-menu` > `button.ws-icon-btn.x-menubutton-avatar[aria-haspopup="menu"]` > `Avatar` (size `md`, 28px with `data-density="compact"`, hidden from screen readers), then, when open, `.x-menubutton-pop` > `.x-menu` > `div.x-menu-head[role="presentation"]` > `Identity` (size `md`), then the items.

## Rules

- One per app, last in the `AppShell` `actions`, after the language and theme controls.
- `label` names the button ("Account", "Tài khoản"); the avatar alone has no text.
- `name` is the display name; `detail` is one line (email, role or organisation), never a sentence.
- Items: profile and settings first, then a separator, then sign out last. Sign out is not `danger`: it loses nothing.
- The header is not an item: arrow keys, typeahead and Tab skip it.
- Sign out that must POST (a form, CSRF checks) runs from `onSelect`, for example by submitting a hidden `<form>`; never a GET link.
- Everything else follows `MenuButton`: keyboard, focus return, portal, `renderLink`.
