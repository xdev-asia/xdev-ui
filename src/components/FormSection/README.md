# FormSection

Titled group of fields on a page, with an optional description and end-aligned Save and Cancel actions. Stacked in one box by default; `layout="aside"` puts the heading in a left column beside the fields.

## Anatomy
`section.x-form-section` > optional `.x-form-section-head` (`h2.x-form-section-title`, `p.x-form-section-desc`) (+ optional `.x-form-section-head-actions`) + `.x-form-section-fields[data-columns][data-label-side]` (a `fieldset[disabled]` when `disabled`; `data-label-side="start"` only with `labelSide="start"`) + optional `.x-form-section-actions`. With `layout="aside"` (`data-layout="aside"`) the head and a framed `.x-form-section-body` (fields + actions) sit in `.x-form-section-grid`.

## Rules
- `disabled` is the read-only view for a role that may see but not change the form: the fields render in a native `<fieldset disabled>` (every control in it is disabled and leaves the tab order), and `actions` are dropped. Put a `Banner` above that says why. Hide the section instead when the role may not see it at all.
- The title has the size of a `Card` title (14px), so the two line up on one page and the title stands above the 12px labels of its fields.
- One topic per section ("Profile", "Access"); a page may hold several sections, each with its own actions.
- Fields are `Field`, `Select`, `Textarea`, `RadioGroup`, `Switch`. A field that needs the full width (a `Textarea`) goes in a section with `columns={1}`.
- `columns` (1 to 4, default 1) is the most columns the fields may take, in source order; the width of the fields decides how many show (see Responsive). Use 2 for short pairs; 3 and 4 are for dense portal screens.
- `labelSide="start"` puts each label in a column before its control, for dense forms people fill all day; the default `"top"` stays right for everything else. The column is `--x-label-w` wide (112px with `data-density="compact"`, 8rem without a density); set the token on the section to change it. Labels wrap, they are not cut. The hint or error stays under the control, and a `Checkbox` lines up with the controls.
- `labelSide="start"` reaches direct children only: a field inside another element keeps its label on top.
- Put the primary `Button` last in `actions`, after the secondary Cancel. Disable Save until the form has changes; do not hide it.
- Validate on submit, then on change for fields already marked invalid. Per-field errors go in the field's `error` prop; a failure of the whole save goes in a `Banner` above the section.
- Success is a `Toast` in past tense ("Profile saved.").
- `layout="plain"` has no box: the heading and the rows sit on the page and hairlines divide the rows. Use it for `SettingRow`s in a `SettingsLayout`.
- `layout="aside"` is at most 1024px wide (`--x-container-lg`), so on a wide window a control stays near its label.
- Settings pages and other long pages of short sections use `layout="aside"`: the heading and description take a narrow left column, so fields are not stretched across the whole row and a one-button section does not take a full-width box. Keep one layout per page. A wide table or list stays in a full-width `Card`, not in an aside section.
- `headActions` is for buttons that act on the whole section ("Add IdP", "Open allow list"); Save and Cancel stay in `actions`.

## Responsive
- Columns follow the width of the fields box by container query, not of the page:

| `columns` | up to 480px | 481 to 720px | 721 to 960px | from 961px |
|---|---|---|---|---|
| 2 | 1 | 2 | 2 | 2 |
| 3 | 1 | 2 | 3 | 3 |
| 4 | 1 | 2 | 3 | 4 |

- `labelSide="start"` applies from 361px of the same box; at 360px and below labels go back on top. Its columns need more room: 2 from 561px, 3 from 841px, 4 from 1121px. `SearchPicker` with `showLabel` keeps its label on top.
- `layout="aside"` turns into two columns (a 12–18rem heading column beside the fields, 24px apart) when the section is at least 720px wide, by container query, so it also stacks inside a narrow drawer or split pane. In two columns the heading is sticky, so it stays in view beside a tall fields box.
