# ResourceSchedule

One day of bookings on a board: a row per room, chair, machine or person, time running across, with free slots that open a new booking.

## Anatomy
`div.x-schedule` > `div.x-schedule-scroll` > `div.x-schedule-board[role=grid]` > `div.x-schedule-row[role=row]`: `div.x-schedule-resource[role=rowheader]` and `div.x-schedule-track` with `button.x-schedule-item[role=gridcell][data-tone][data-tentative][data-dimmed][data-marked]`, `button.x-schedule-slot[role=gridcell]` and the `.x-schedule-now` line. `p.x-schedule-unplaced` follows when a booking cannot be drawn.

```tsx
<ResourceSchedule
  label="Operating rooms, 24/12/2026"
  resources={rooms}                      // { id, label, meta? }
  items={bookings.map((b) => ({
    id: b.id, resource: b.roomId, start: b.start, end: b.end, title: b.patient, detail: b.code, meta: b.surgeon,
    status: STATUS[b.state].word, tone: STATUS[b.state].tone, icon: STATUS[b.state].icon,
    tentative: b.state === "waiting", dimmed: surgeon !== "" && b.surgeon !== surgeon, marked: b.surgeon === surgeon,
  }))}
  now={isToday ? clock : undefined}
  selected={openId}
  onSelect={(item) => setOpenId(item.id)}
  onSlot={(room, start) => openNewBooking({ roomId: room.id, start })}
/>
```

## Rules
- For one day across many resources with bookings of about an hour or longer. Short slots (a clinic with ten-minute visits), a week or a month need another view; pair the board with a `DataTable` of the same data as its list view.
- An hour is at least 64px wide. On a narrower screen the board scrolls sideways inside itself and the resource column stays.
- Colour means status and only repeats the `status` word. Blocks stay neutral; do not give a person or a type of work a colour. To follow one person set `marked` on their bookings and `dimmed` on the others, never remove them: the time is still taken.
- Below 72px a block shows its icon and start time, so give each status its own `icon`. The accessible name and the tooltip always hold the status, `title`, `detail`, `meta`, resource and time; put the second identifier of a person in `detail`.
- `tentative` draws a dashed block for a request that holds its time but is not agreed yet. It is not a free slot.
- Bookings that overlap on one resource get a line each, so a double booking is seen. The board does not judge it: which clashes block is a rule of the app.
- The axis covers `start` to `end` and grows when a booking lies outside. A booking for an unknown resource, or whose `end` is not later than its `start`, is counted in a line under the board. Split a booking that runs past midnight into one part per day.
- Free slots are `step` minutes long and start at `start`; a slot that a booking touches is not offered. Without `onSlot` free time is not a control.
- Keyboard: the board is one Tab stop. Left and Right move through bookings and free slots of the row, Up and Down keep the time and change the resource, Home and End go to the ends of the row (with Ctrl, of the board), Enter or Space selects a booking or opens a free slot. When an update takes the focused place away, focus stays at that time on that row.
- There is no dragging. Move and extend a booking in a form that names the clash; that way works for everyone.
- `now` is a string from the app, so the server and the browser draw the same line; update it each minute and leave it out on other days.
- `labels` (`ScheduleLabels`: `resource`, `now(time)`, `item(item, resource)`, `slot(resource, start, end)`, `unplaced(count)`) overrides the English defaults; ship `vi` strings.
