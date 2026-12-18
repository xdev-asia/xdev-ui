# ServiceGraph

A topology of services and the things they call, laid out in columns from the caller on the left to the last callee on the right, with one curve per pair. For the path of one request through a system (a trace), or the calls between services over a time window; use `FlowMap` when everything goes through one hub, and `RouteDiagram` for a still picture of two to four nodes a side.

## Anatomy
`figure.x-service-graph` > `div.x-service-graph-scroll` > `div.x-service-graph-canvas` (`svg.x-service-graph-edges` with `path.x-service-graph-edge`, then `button.x-service-graph-node` or `div.x-service-graph-node` with `.x-service-graph-name` and `.x-service-graph-detail`), then `ul.x-service-graph-list` with one `li` per call (`.x-service-graph-list-pair`, `.x-service-graph-list-detail`).

## Rules
- Columns come from the calls (`serviceGraphLayout`): a node nobody calls starts at the left. A call back to an earlier column loops under the boxes.
- Failures are `tone` on the node and on the edge (`danger` red and dashed, `warn` amber) AND words: say the count in `detail` ("3 calls · 1 failed"); `labels.tone` is read after the node's name and shown in the list of calls. Never colour alone.
- The list of calls under the picture is part of the component, not optional: it is what a screen reader and a narrow screen read. The picture scrolls sideways inside its frame; the page does not.
- With `onSelect`, nodes are buttons with `aria-pressed`; selecting one fades the calls that do not touch it, in the picture and in the list. Pressing the selected node again clears it.
- `label` names the figure. Node names and kinds come from your data; `labels` translates the only fixed strings (`edges`, `tone`, `calls`).
- Line width grows with `calls`, on a log scale, from 1.5px to 4px.
