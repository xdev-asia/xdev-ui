import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ResourceSchedule, type ScheduleItem, type ScheduleLabels } from "./ResourceSchedule";

const ROOMS = [1, 2, 3, 4].map((n) => ({ id: `r${n}`, label: `Room ${n}`, meta: n === 4 ? "Closes at 15:00" : undefined }));
const ITEMS: ScheduleItem[] = [
  { id: "a", resource: "r1", start: "07:00", end: "08:30", title: "Phạm Quốc Bảo", detail: "NB-000431", meta: "Dr Lâm", status: "Done", tone: "ok", icon: "check" },
  { id: "b", resource: "r1", start: "09:00", end: "11:30", title: "Lê Thu Hà", detail: "NB-000412", meta: "Dr Mai", status: "In progress", tone: "accent", icon: "play" },
  { id: "c", resource: "r2", start: "10:30", end: "12:00", title: "Trần Mai Chi", detail: "NB-000423", meta: "Dr Hà", status: "Late 10 min", tone: "warn", icon: "alert" },
  { id: "d", resource: "r2", start: "13:00", end: "13:45", title: "Bùi Lan", detail: "NB-000452", meta: "Dr Vy", status: "Waiting for approval", icon: "clock", tentative: true },
  { id: "e", resource: "r3", start: "11:00", end: "13:30", title: "Nguyễn Văn An", detail: "NB-000420", meta: "Dr Mai", status: "Booked", icon: "calendar" },
  { id: "f", resource: "r4", start: "08:15", end: "10:00", title: "Đỗ Minh Khôi", detail: "NB-000436", meta: "Dr Lâm", status: "Done", tone: "ok", icon: "check" },
];
const VI: ScheduleLabels = {
  resource: "Phòng",
  now: (time) => `Bây giờ ${time}`,
  item: (i, room) => [i.status, i.title, i.detail, i.meta, room, `${i.start} đến ${i.end}`].filter(Boolean).join(", "),
  slot: (room, start, end) => `Trống, ${room}, ${start} đến ${end}`,
  unplaced: (count) => `${count} lịch không có chỗ hợp lệ trên bảng này.`,
};

const meta = {
  title: "Data/ResourceSchedule",
  component: ResourceSchedule,
  args: { label: "Operating rooms, 24/12/2026", resources: ROOMS, items: ITEMS, now: "10:12" },
  render: (args) => {
    const [selected, setSelected] = useState<string | null>("c");
    const [added, setAdded] = useState<ScheduleItem[]>([]);
    const [said, setSaid] = useState("Choose a booking or a free slot.");
    return (
      <>
        <ResourceSchedule
          {...args}
          items={[...args.items, ...added]}
          selected={selected}
          onSelect={(i) => {
            setSelected(i.id);
            setSaid(i.title);
          }}
          // A real screen opens a form here; the story books half an hour at once.
          onSlot={(r, start) => {
            const end = start.endsWith("30") ? `${String(Number(start.slice(0, 2)) + 1).padStart(2, "0")}:00` : `${start.slice(0, 2)}:30`;
            setAdded((a) => [...a, { id: `new-${a.length}`, resource: r.id, start, end, title: "New booking", status: "Booked", icon: "calendar" }]);
            setSaid(`New booking: ${r.label}, ${start}`);
          }}
        />
        <p role="status" style={{ fontSize: 12 }}>{said}</p>
      </>
    );
  },
} satisfies Meta<typeof ResourceSchedule>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
/** One surgeon followed: their bookings have a strong outline, the others are quiet but still hold their time. */
export const FollowOnePerson: Story = { args: { items: ITEMS.map((i) => ({ ...i, marked: i.meta === "Dr Mai", dimmed: i.meta !== "Dr Mai" })) } };
/** Two bookings in one room at one time get a line each; a booking at 05:30 makes the axis longer. */
export const Overlaps: Story = {
  args: {
    items: [
      ...ITEMS,
      { id: "g", resource: "r3", start: "12:00", end: "14:00", title: "Hoàng Gia Huy", meta: "Dr Sơn", status: "Booked", icon: "calendar" },
      { id: "h", resource: "r2", start: "05:30", end: "06:30", title: "Lý Hải", meta: "Dr Tú", status: "Done", tone: "ok", icon: "check" },
      { id: "x", resource: "r9", start: "08:00", end: "09:00", title: "Võ An", status: "Booked" },
    ],
  },
};
export const ReadOnly: Story = { render: (args) => <ResourceSchedule {...args} /> };
export const Vietnamese: Story = {
  args: { label: "Phòng mổ, 24/12/2026", labels: VI, resources: ROOMS.slice(0, 3).map((r, i) => ({ id: r.id, label: `Phòng ${i + 1}` })), items: ITEMS.slice(0, 2).map((i) => ({ ...i, status: i.id === "a" ? "Xong" : "Đang mổ" })) },
};
