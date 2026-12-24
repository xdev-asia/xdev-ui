# ActionBar

The one bar of commands of a dense portal screen: feature commands at the start, record commands at the end in a fixed order, and a "More" menu for what does not fit.

## Anatomy
`div.x-actionbar[role=toolbar]` > `.x-actionbar-start` (one `.x-actionbar-item[data-command]` per command: a ghost `Button`, a split `Button` + `MenuButton`, or a `MenuButton`; then the "More" `MenuButton`) + `.x-actionbar-end` (Close, Delete, Search, New, decisions, primary).

## Rules
- One ActionBar per screen, at the top. Use it for a workstation screen; a page people visit now and then keeps `PageHeader` `actions` or `SaveBar`, never both.
- `record` takes named slots and the bar draws them as Close, Delete, Search, New, decisions, primary. Leave out what the screen does not support. The order cannot be changed, so Save is in the same place on every screen.
- `primary` is the only solid button: Save, or the verb that completes the screen ("Approve", "Collect payment").
- `commands` are sorted by how often they are used, since the last ones leave first. A command that touches one panel or one row goes in that panel or row.
- Unavailable now: `disabled` with a `disabledReason`; the button keeps its place and stays focusable. Never allowed for this role: leave it out.
- `delete` opens a `ConfirmDialog` that names the record.
- `chord` only shows the shortcut; the app binds the key.
- One Tab stop: Left, Right, Home and End move inside, "More" included.

## Responsive
- Commands move into "More" by the measured width of the bar, last one first. The record commands never do.
- When the record commands and "More" do not fit on one line, the record commands take a second one. Below 768px they also drop their icons.
- Focus is kept: when the focused command moves into "More", focus goes to "More", and back to the last command when there is room again. A busy or disabled button stays focusable.
- `flush` spans `AppShell`'s main and stays in view while the page scrolls. The stylesheet adds `scroll-padding`, so a field reached with Tab is not left behind the bar.
