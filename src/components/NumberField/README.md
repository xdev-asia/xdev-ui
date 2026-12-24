# NumberField

Text box for a number with a unit, limits and the grouping of the locale: typed plainly, shown grouped, never rounded or guessed.

## Anatomy
`div.ws-field.x-number-field` > `label.x-label[for]` (asterisk with `required`), text `input` (with `unit`: inside `.x-field-control`, followed by `.x-field-end`), optional hidden `input[name]` with the plain number, `small` hint or message linked by `aria-describedby`, and `.x-number-choices` with two buttons when the text has two readings.

```tsx
const [weight, setWeight] = useState<number | null>(null);
const [problem, setProblem] = useState<NumberProblem | null>(null);

<NumberField label="Weight" unit="kg" decimals={1} min={0.3} max={300} locale="vi" required value={weight}
  onChange={(value, why) => { setWeight(value); setProblem(why); }} />
```

## Rules
- `onChange(value, problem)` runs on every change, so a shortcut that saves never sends an old number. Text that is not a usable number gives `(null, problem)`; an emptied box gives `(null, null)`. Do not save while a `problem` is set: the box is not empty, it holds text a person must correct.
- While the box has focus the text has no grouping; on leaving, the value shows as the locale writes it (`1.250.000` in `vi`, `1,250,000` in `en`). `locale` is the app's language, not the browser's.
- Signs and spaces that split the digits into threes are grouping. A single `.` or `,` otherwise is the decimal sign, whichever it is: `37,5` and `37.5` are the same.
- `decimals` (default 0) is the most digits after the decimal sign. More digits, or a decimal in a whole-number field, is a message and stays in the box: `37,5` never becomes 375, 37 or 38.
- One text has two readings: the locale's grouping sign once with three digits after it, in a field with decimals (`1.250` in `vi`). The field asks and offers both numbers as buttons; Tab from the box goes to them.
- `min` and `max` are for the impossible, and give a message. For the unusual but possible, state the usual range in `hint` and let people keep the value.
- The message shows when the box is left or on Enter, not while typing. `error` from the app wins over it.
- The input is `type="text"`, so the mouse wheel and the arrow keys never change the value, and there are no step buttons. Phones get a number pad; with `min` below 0 they get the full keyboard, because the iOS number pads have no minus.
- `unit` is text inside the end of the box and is part of the field's description. The value never includes it.
- A new `value` from outside replaces the text. `null` after `null` is no change: to clear wrong text on "New", give the field another `key`.
- `labels` (`NumberFieldLabels`: `invalid`, `whole`, `decimals(most)`, `digits`, `range(min, max)`, `choose`) overrides the English defaults; ship `vi` strings.
- `readNumber`, `checkNumber`, `formatNumber` and `plainNumber` are the same rules without the field, for imports and checks on the server.
- Use `Field` for codes, phone numbers and other digits nobody calculates with, `TimeField` for a time.
