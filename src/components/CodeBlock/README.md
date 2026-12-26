# CodeBlock

Read-only snippet of a command or config with a language label and a copy button.

## Anatomy
`div.connect-snippet` > `.connect-head` (`.connect-lang`, `button.connect-copy[data-copy]`) + `div.connect-code` > `pre[data-wrap][data-scroll]` > `code`.

## Rules
- For text the user copies and runs (an install command, an MCP config). Not a code viewer: no highlighting, no line numbers.
- The code is shown verbatim in `--font-mono` on `--x-color-bg`; long lines scroll inside the block, and the block takes keyboard focus so they can be scrolled without a mouse.
- The copy button appears only when `navigator.clipboard` exists, so it stays hidden in the server markup.
- After a copy the button reads `labels.copied` in `--ok` for 2s; the text change is announced politely. `CopyButton` shares this copy behaviour; use it for a value that is not shown as a block.
- `copyText` is what the button copies when it differs from what is shown: a link with the token masked on screen and the real token in the clipboard. `onCopy` receives the copied text.
- `wrap` soft-wraps long lines (`white-space: pre-wrap`, breaking anywhere). Use it for prose, such as a prompt that was sent, never for a command: a wrapped command looks like two, and readers paste the line breaks.
- `scroll` caps the block at 256px high and scrolls the rest inside it, so one long value does not push the rest of a panel off the screen.
- `CodeBlockLabels`: `copy`, `copied`.
- The copy button (`.connect-copy`) has a hit area of at least 24 x 24 px, 44 x 44 px on a touch screen (an invisible `::before`; WCAG 2.5.8), without growing.
