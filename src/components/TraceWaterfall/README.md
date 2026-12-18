# TraceWaterfall

The spans of one trace as a waterfall: each row indented under the span that started it, with a bar on a shared time axis and how long it took. For the detail of one request in a tracing or monitoring screen; the steps of an automation run are a `RunTimeline`, and many traces are a `DataTable`.

## Anatomy
`ol.x-trace-waterfall` > `li.x-trace-row[data-status]` (with `aria-level`) > `button.x-trace-row-inner` or `div.x-trace-row-inner` > `.x-trace-label` (`.x-trace-service`, `.x-trace-name`, `.x-trace-status` or a screen-reader-only status word, `.x-trace-detail`), `.x-trace-track` > `.x-trace-bar`, `.x-trace-dur`.

## Rules
- Rows run depth first: children follow their parent, each group by start time (`traceWaterfallOrder`). A span whose parent is not in `spans` starts a top-level group; none is dropped.
- `startMs` is from the start of the trace. The axis ends at `totalMs`, or at the end of the last span.
- A failed span shows `labels.status.error` in words next to its name and a red bar. Other states are read only. Never colour alone.
- Indent stops after eight levels. Below 480px the bar moves under the label.
- With `onSelect`, rows are buttons with `aria-pressed`; pressing the selected one again clears it.
- `labels` translates `list`, `status` and `duration`; the component has no other strings. Keep span names to what the system already shows people: route templates, service names, error types — not request bodies or query strings.
