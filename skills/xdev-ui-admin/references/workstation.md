# Dense portal screens

A screen trained staff keep open all day (intake, billing, approvals, service desk): many fields, many rows, several functions open at once. In the library repository, `examples/admin/src/pages/Intake.tsx` is one full screen, and `examples/portal` is a whole portal: worklist, record, payment and approval on one store, with function tabs that keep what was typed.

## Contents
- When to use it
- Setup
- A screen
- Command order
- Field states
- Behaviour to build in
- Screen types
- What not to do

## When to use it
Hours of desktop work by the same people. Users, settings, sign-in and anything opened now and then or on a phone keep the default size, with `PageHeader` and `SaveBar`. Use one density per app area.

## Setup
```html
<html lang="en" data-theme="light" data-ground="portal" data-density="compact">
```
```tsx
<AppShell brand={brand} nav={nav} navCollapsed={collapsed} onNavCollapsedChange={setCollapsed} sideTheme="dark" topTheme="dark" crumbs={workingContext} actions={account}>
  <div className="app-tabs"><TabStrip label="Open functions" tabs={tabs} selected={current} onSelect={show} onClose={close} onAdd={false} /></div>
  {page}
</AppShell>
```
```css
.app-tabs { margin: calc(-1 * var(--x-shell-pad)) calc(-1 * var(--x-shell-pad)) var(--x-shell-pad); border-bottom: 1px solid var(--line); background: var(--bg-1); }
```
- Start with `navCollapsed` on and keep the person's choice. `workingContext` is the control that scopes all data (branch, department, shift).
- A tab keeps its data, filters and scroll; `dirty` shows a dot in place of its close button. The selected tab is the visible title, so the `h1` is visually hidden and says the same. Add no breadcrumb row or title banner.

## A screen
Plain strings for reading; pass yours through `t()`. `Stack gap={2}` spaces the panels.
```tsx
import { useState, type JSX } from "react";
import { ActionBar, Card, ConfirmDialog, DataTable, EmptyState, Field, FormSection, Stack } from "@xdev-asia/ui";

export interface Line { id: string; name: string; amount: string }
export interface Ticket { number: string; customer: string; phone: string; contract: string; lines: Line[] }
export interface TicketViewProps {
  ticket: Ticket; dirty: boolean; saving: boolean; errors: { customer?: string };
  onChange: (patch: Partial<Ticket>) => void; onDelete: () => Promise<void>;
  onAddLine: () => void; onPrintLabel: () => void; onPrintForm: () => void; onSave: () => void; onNew: () => void; onClose: () => void;
}

export function TicketView({ ticket, dirty, saving, errors, onChange, ...on }: TicketViewProps): JSX.Element {
  const [asking, setAsking] = useState(false);
  const isNew = ticket.number === "";
  return (
    <>
      <h1 className="x-sr-only">Repair intake</h1>
      <ActionBar
        flush
        label="Repair intake actions"
        commands={[
          { id: "line", label: "Add service", icon: "list-checks", onSelect: on.onAddLine },
          { id: "print", label: "Print label", icon: "tag", disabled: isNew, disabledReason: "Save the ticket first", onSelect: on.onPrintLabel, items: [{ label: "Print form", onSelect: on.onPrintForm }] },
        ]}
        record={{
          close: { label: "Close", icon: "close", onSelect: on.onClose },
          delete: { label: "Delete", icon: "trash", disabled: isNew, disabledReason: "Nothing saved yet", onSelect: () => setAsking(true) },
          create: { label: "New", icon: "plus", chord: "F8", onSelect: on.onNew },
          primary: { label: "Save", icon: "save", chord: "Ctrl+S", busy: saving, disabled: !dirty, disabledReason: "No changes to save", onSelect: on.onSave },
        }}
      />
      <Stack gap={2}>
        <FormSection title="Ticket" columns={4} labelSide="start">
          <Field label="Number" readOnly value={ticket.number} placeholder="Given on save" />
          <Field label="Customer" required value={ticket.customer} error={errors.customer} onChange={(e) => onChange({ customer: e.target.value })} />
          <Field label="Phone" type="tel" value={ticket.phone} onChange={(e) => onChange({ phone: e.target.value })} />
          <Field label="Contract" disabled hint="Only when a company pays" value={ticket.contract} />
        </FormSection>
        <Card title="Services" headingLevel={2} flush>
          <DataTable caption="Services" rows={ticket.lines} rowKey={(l) => l.id} empty={<EmptyState title="No services yet" hint="Choose Add service to start." />}
            columns={[{ key: "name", header: "Service", cell: (l) => l.name }, { key: "amount", header: "Amount", align: "end", cell: (l) => l.amount }]} />
        </Card>
      </Stack>
      <ConfirmDialog open={asking} title={`Delete ticket ${ticket.number}?`} message="Its services are deleted too." confirmLabel="Delete ticket"
        onCancel={() => setAsking(false)} onConfirm={() => on.onDelete().then(() => setAsking(false))} />
    </>
  );
}
```

## Command order
`commands` run from most to least used; the last ones move into "More" first. `record` always draws Close, Delete, Search, New, `decisions`, `primary`: leave out what the screen lacks. Unavailable now: `disabled` with `disabledReason`. Never allowed for the role: leave it out. A command for one panel or row goes in that panel or row. `chord` only shows the key; bind it in the app.

## Field states
| state | code | look |
|---|---|---|
| required | `required` (also on `Combobox`, `DatePicker`, `RadioGroup`, `NumberField`) | asterisk; the portal ground also tints it while empty |
| read-only | `Field readOnly`; many facts: `DescriptionList` | plain text, no box, can be focused and copied |
| disabled | `disabled` and a `hint` that says why | grey; never for a value people must read |

## Behaviour to build in
- **Address:** each function and record has its own URL, so reload, Back and a shared link work. No personal data in it.
- **Failed save:** `Banner tone="danger"` with a retry button above the first panel, until the next save; the values stay. A toast leaves by itself, so it is only for good news.
- **Validation:** Save focuses the first wrong field and says how many there are; each error goes away once its value is right.
- **Whose record:** `RecordHeader` first on every screen about one record: full name plus a second identifier, the same facts in the same order, alerts in words; a `Drawer` or dialog that writes to the record names it in its title. Rows about people carry two identifiers, and rows that share a name say so.
- **Picking a part or service:** `Combobox` with `columns` (code, name, unit, price, stock) and `value={null}`; `onChange` adds the line and the box stays ready for the next one.
- **Numbers:** `NumberField` with `decimals`, `min`, `max` and `unit`; do not save while its `problem` is set.
- **Values:** store what was typed: the same length and decimals in the box and the store. Unusual but possible: say the usual range by the field and let people keep it. Unknown is a word, not 0 or 01/01/1900.
- **Undo before confirm:** adding, moving or removing a line runs at once and can be undone; `ConfirmDialog` is for what cannot.
- **Input methods** (Vietnamese Telex, Chinese, Japanese, Korean): the library's text boxes leave keys alone while a word is being composed. In your own `onKeyDown`, return early when `e.nativeEvent.isComposing || e.keyCode === 229`.
- **Height:** at 1366 by 650 show at least three rows of the lines. Put the total in the card header, leave out the footer, and let the table scroll inside its card (`.app-desk-fill` in the example's `app.css`).

## Screen types
| screen | parts under the bar |
|---|---|
| Find a record, work a queue | filter fields with their own solid Search `Button` and no `primary` in the bar; `FilterChip` with `count` per status; `DataTable` with `maxHeight="fill"`, `current` for the row the commands act on, column `filter`s and `resizable` widths; `ColumnMenu`; `Pagination` |
| Register, or a document with lines | `FormSection` panels, then a `Card flush` with a `DataTable` and the total |
| One record, many aspects | `RecordHeader`, one row of `Tabs`, panels split by `SplitHandle` |
| Review and approve | list of `ListRow`, `DescriptionList` detail; `decisions` for Reject, `primary` for Approve |
| One day, many rooms or people | `Card flush` with a `ResourceSchedule` (`onSlot` opens New filled in), a list view in `DataTable`, one `Drawer` to add, move or extend |
| Run a report | `NavList` of reports, parameters in a `FormSection`; `primary` is Run report |

## What not to do
- No `PageHeader`, `SaveBar`, second toolbar or second solid button beside the bar; a drawer, dialog or filter panel has its own.
- No `Container` around a `flush` bar: it must span `main`. No compact size on a phone-first page.
- Do not shrink further: text stays 12px or more, and a touch pointer keeps 44px targets.
