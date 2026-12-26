# SettingsLayout

One page of settings: a column no wider than 820px, with an optional example of what the settings change beside it.

## Anatomy
`div.x-settings-layout[data-preview]` > `.x-settings-layout-grid` > `.x-settings-layout-main` (your sections) + optional `figure.x-settings-layout-preview` (`figcaption.x-settings-layout-caption` + `.x-settings-layout-sample[inert]`).

## Rules
- Put it straight inside `AppShell`, under a `ShellTitle`; there the example runs to the end and the bottom of the page. Inside another box it is a rounded panel. It looks best with `frame="sheet"` on the shell.
- Give each group a `FormSection layout="plain"` and each setting a `SettingRow` with one control. Do not wrap the groups in cards.
- Pass `preview` only when the settings change something people can see: what an assistant asks first, how an email reads, how a list is grouped. A page without that leaves `preview` out and keeps its column at the start. Do not fill the space with a drawing or a second copy of the text.
- `previewLabel` is always visible. Start it with "Example" ("Ví dụ") and say what it shows, because the data is made up. The example is `inert`: it takes no focus, no clicks, and screen readers skip it, so the settings must make sense without it.
- For a settings page with its own search and more than about eight rows, use `SettingsShell`.

## Responsive
- The example stands beside the settings when the layout itself is at least 960px wide (container query), and goes under them below that.
