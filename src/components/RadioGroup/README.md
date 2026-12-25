# RadioGroup

Set of native radios for picking exactly one of a few options, such as the default shell or a run mode; `variant="card"` draws each option as a selectable card with an icon, a title, a badge and a description.

## Anatomy
`div.term-radios[role=radiogroup]` > optional `.term-radios-label` + `label.term-radio` (`input[type=radio]`, `.term-radio-text`, optional `small.term-radio-hint`). With an `icon` or a `badge`, or in a card, the label sits in `.term-radio-head` (`.term-radio-icon`, `.term-radio-title`, `.term-radio-badge`). `variant="card"` sets `data-variant="card"` (and `data-columns`) on the group.

## Rules
- Two to five options. More than five, or options that need a search, is a `Select`.
- Native radios tinted with `accent-color: var(--accent)`; arrow keys move between them through the browser, and the group is one Tab stop.
- One option is always picked: set `value` or `defaultValue`, never leave the group empty.
- `orientation="horizontal"` for short labels on one line; `"vertical"` when options carry a `hint`.
- The group needs a name: a visible `label`, or `aria-label`.
- `variant="card"` is for choosing a type or a mode where each option needs a sentence (the kind of app to create, how a policy reacts to errors). `label` is the card's title, `hint` its description, `icon` an `IconName` or your own element, `badge` a small `Badge` after the title ("Beta"). The native radio stays visible in the card, so the choice is not shown by colour alone.
- Cards sit in a grid of 220px-minimum columns; `columns` (1 to 4) fixes the count from 640px up, and below that there is one column. `orientation="vertical"` is one column too.
- A checked card has a 1px accent border and the accent tint, never a coloured stripe; hover strengthens the border; the focus ring is drawn around the whole card. A disabled card is dimmed and does not react to hover.
- A disabled option dims, its `hint` does not: use it to say why the option is off.
- To find an option in a test, select its input by value: `input[name="type"][value="workflow"]`.
- `required` draws the asterisk after `label` and sets `aria-required`; a native form does not submit until one option is chosen. Leave the value empty at the start, and show a suggestion beside the group: a preselected option answers for the person.
