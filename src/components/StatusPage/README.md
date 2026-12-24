# StatusPage

Whole page for an error or an interruption: 401, 403, 404, 429, 500, 503, 504 and offline, each with its own picture, a plain title, what to do now and the details support needs.

## Anatomy
`div.x-status-page[data-kind]` > `.x-status-way` (hidden from assistive tech: `svg.x-status-art` + `.x-status-places`) + `h1.x-status-title` + `p.x-status-hint` + optional `.x-status-actions` + optional `.x-status-more` (children) + `dl.x-status-details` (code, time, request ID with `CopyButton`).

The picture is one drawing with eight endings. A folded ribbon runs from the person's device to the system and on to the page, and stops where the trouble is; what was not reached is dashed.

| `kind` | where the way breaks | primary action |
|---|---|---|
| `offline` | the cable at the device is unplugged | Try again |
| `401` | the system asks who you are; also for an ended session | Sign in |
| `403` | the page is there, locked | Go to the home page |
| `404` | the ribbon falls through a page that is not there | Go to the home page |
| `429` | too many ribbons arrive, the system holds them | Try again |
| `500` | a part of the system slipped out; also for 502 with `code="502"` | Try again |
| `503` | a barrier stands before the system | Try again |
| `504` | the answer is still on its way | Try again |

## Rules
- Use it when the whole page cannot be shown. A part that failed is a `Banner` with "Try again"; a list with nothing in it is an `EmptyState`.
- Inside the app keep the shell around it, so the menu still works. Use it alone when the shell cannot load, or before sign-in.
- One primary action that gets the person on, at most one secondary. Never two ways to the same place.
- `locale` picks the ready `en` or `vi` text. When you write your own `title` and `hint`, say what happened and what to do, without the number: the code is in the details.
- Claim only what the app knows. The ready texts do not say that data was saved or when the system is back. If you know the end of the maintenance, give it in `hint` ("Back at 22:30.").
- `504` and a lost connection leave the last action open: it may have gone through. Do not repeat a payment or a signature from "Try again"; reload the page and let the person look.
- After `401`, bring the person back to the page they asked for once they sign in.
- When the existence of a page is itself a secret, answer 404, not 403.
- Pass `reference` whenever the server gives a request ID, and `time` already formatted for the reader. Never show a stack trace, a host name or a query.
- Set `document.title` to the same text as the title. After a client-side navigation, move focus to the main region as for any other page.
- `headingLevel={2}` when the page around it keeps its own `h1`; `art={false}` in a small panel.
- `labels` translates the single words for another language; pass `title` and `hint` with it.
- The colours are tokens: the ribbon is `--accent`, the trouble is `--warn`, or `--danger` for `500` and `offline`. In forced colours the picture uses the system colours.

## Responsive
- The page is at most 608px wide and centred. In a container of 400px or less the title is smaller and the buttons fill the width.
