# RecordHeader

Whose record is open: the full name, a second identifier, short facts and alerts in one panel, the same at the top of every screen about that record.

## Anatomy
`section.x-record[aria-labelledby]` > optional `div.x-record-finder`, `div.x-record-who` (`span.x-record-avatar` + `div.x-record-id` with the heading `.x-record-name` and `span.x-record-code`), `dl.x-record-facts` (`div` > `dt` + `dd`), `div.x-record-alerts` and `div.x-record-end`.

## Rules
- Put it first under the `ActionBar` on every screen that shows or changes one record (record, payment, approval detail), with the same facts in the same order. It answers "whose is this?" before anyone types.
- `name` and `code` are both required: two records can share a name. The name wraps on a narrow screen and is never cut.
- `facts` are for telling records apart and for what every screen needs (phone, contract, received on). At most six; the rest goes in the page.
- `alerts` hold what people must not miss, in words: `Badge tone="danger"` "Credit hold", or a `StatusDot` with a label. Nothing shown by colour alone.
- `finder` is one field that opens another record (scan or search). `end` is one small thing about the record; commands stay in the `ActionBar`.
- Do not use it as a page title: a console page people visit now and then keeps `PageHeader`.
- `avatar` is for people. The picture is decorative, since the name is beside it.

## Responsive
- The parts wrap in the order they are read: finder, name, facts, alerts. Under 480px each takes its own line and the facts stay as "term value" pairs.
