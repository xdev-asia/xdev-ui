# Studio template

A click-through template of an AI studio: apps and agents, a workflow builder, knowledge, integrations, an MCP builder, operations and review, workspace settings, roles and permissions, system administration, sign-in and a public chat page. Vietnamese, light and dark, desktop and phone.

It is plain HTML, CSS and JavaScript, so it runs without a build: open `index.html`. It does not use the React components of `@xdev-asia/ui`; for an app built from the library, read `examples/admin`.

Every company, person, app and number in it is made up, and nothing is sent anywhere. Changes are lost on reload. The sign-in pages accept any input: they are drawings, not access control.

## Files

| file | change it to |
|---|---|
| `tokens.css` | set the colours, light and dark |
| `portal.css`, `kit.css` | style the frame and the shared parts |
| `kit.js` | shared parts: page head, card, row, table, grid, chart, drawer |
| `core.js` | routing, actions, filters, the save bar, previewing as a role |
| `shell.js` | workspace menu, account menu, assistant, 404, 500 and 503 |
| `data.js` | the menu and the shared sample data |
| `access-data.js` | permissions, roles, people, the access log |
| `p-*.js`, `p-*.css` | one pair per area |

## Add a page

1. Add a row to `MENU` in `data.js`: page id, name, icon, permission.
2. Create `p-report.js` and load it in `index.html` before `shell.js`.
3. Add the page to `layout-routes.json`.

```js
"use strict";
{
  page("report", { wide: "x", perm: "log:read", draw: () =>
    head("activity", "Báo cáo", "Số liệu theo tháng.", can("app:update") && btn("Tạo báo cáo", { c: "p", i: "plus", act: "report-new" })) +
    card(row("Gửi hằng tuần", "Sáng thứ Hai.", sw("report-weekly", 1, "Gửi hằng tuần"))) });
  on("report-new", () => openDrawer({ title: "Tạo báo cáo", icon: "activity", body: field("Tên", inp("report-name", "Tên")) }));
}
```

`wide`: leave it out for a narrow settings column, `"w"` for medium, `"x"` for lists and dashboards. Addresses read `#report--id--tab`.

## Before you connect real data

- The draw functions build HTML strings. Wrap every value a person typed in `esc()`.
- Save, approve, run and send only change memory. Call your API there and show its errors.
- Check permissions on the server for every request. Hiding a button protects nothing.
- Replace the sign-in pages with real authentication.
