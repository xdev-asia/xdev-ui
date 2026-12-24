import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ResourceSchedule, type ScheduleItem } from "./ResourceSchedule";
import { clockMinutes, clockText, moveStop, planSchedule, stopAt } from "./schedule";

const item = (id: string, resource: string, start: string, end: string): ScheduleItem => ({ id, resource, start, end, title: `T${id}`, status: "Booked" });
const HOURS = { start: "08:00", end: "12:00", step: 60, slots: true };
const items = [item("a", "r1", "08:00", "10:00"), item("b", "r2", "09:00", "10:30"), item("c", "r3", "11:00", "12:00")];
const plan = planSchedule(["r1", "r2", "r3"], items, HOURS);
const keys = (row: number): string[] => plan.rows[row]!.stops.map((s) => s.key);

describe("clock", () => {
  it("reads and writes HH:mm up to 24:00", () => {
    expect(["00:00", "7:05", "24:00"].map(clockMinutes)).toEqual([0, 425, 1440]);
    expect(["24:01", "12:60", "", "noon"].map(clockMinutes)).toEqual([null, null, null, null]);
    expect(clockText(425)).toBe("07:05");
  });
});

describe("planSchedule", () => {
  it("offers a slot only where the whole slot is free", () => {
    expect(keys(0)).toEqual(["item:a", "slot:r1:600", "slot:r1:660"]);
    expect(keys(1)).toEqual(["slot:r2:480", "item:b", "slot:r2:660"]); // 10:00 is taken until 10:30
    expect(planSchedule(["r1"], items, { ...HOURS, slots: false }).rows[0]!.stops).toHaveLength(1);
  });
  it("gives overlapping bookings a line each and reuses a line that is free again", () => {
    const row = planSchedule(["r"], [item("1", "r", "08:00", "10:00"), item("2", "r", "09:00", "11:00"), item("3", "r", "10:00", "11:00")], HOURS).rows[0]!;
    expect(row.lanes).toBe(2);
    expect(row.stops.filter((s) => s.item).map((s) => [s.item!.id, s.lane])).toEqual([["1", 0], ["2", 1], ["3", 0]]);
  });
  it("grows the axis to whole hours around every booking, without slots outside the opening hours", () => {
    const p = planSchedule(["r"], [item("1", "r", "05:40", "06:30"), item("2", "r", "23:00", "24:00")], HOURS);
    expect([p.from, p.to]).toEqual([300, 1440]);
    expect(p.rows[0]!.stops.filter((s) => !s.item).map((s) => s.start)).toEqual([480, 540, 600, 660]);
  });
  it("reports what it cannot place", () => {
    const wrong = [item("1", "nowhere", "08:00", "09:00"), item("2", "r1", "22:00", "02:00"), item("3", "r1", "09:00", "09:00"), item("4", "r1", "soon", "09:00")];
    expect(planSchedule(["r1"], wrong, HOURS).unplaced.map((i) => i.id)).toEqual(["1", "2", "3", "4"]);
  });
  it("draws an axis for wrong opening hours", () => {
    const p = planSchedule(["r"], [], { ...HOURS, start: "18:00", end: "08:00" });
    expect(p.to).toBeGreaterThan(p.from);
  });
});

describe("moveStop", () => {
  const go = (key: string, press: string, time: number, ctrl = false): string | undefined => moveStop(plan.rows, key, time, { key: press, ctrl })?.key;
  it("moves along the row and stops at its ends", () => {
    expect(go("item:a", "ArrowRight", 480)).toBe("slot:r1:600");
    expect(go("item:a", "ArrowLeft", 480)).toBeUndefined();
    expect(go("item:a", "End", 480)).toBe("slot:r1:660");
    expect(go("slot:r1:660", "Home", 660)).toBe("item:a");
    expect(go("item:a", "End", 480, true)).toBe("item:c");
  });
  it("changes the resource at the same time, also past a long booking", () => {
    expect(go("slot:r1:600", "ArrowDown", 600)).toBe("item:b"); // b covers 10:00
    expect(go("item:b", "ArrowDown", 600)).toBe("slot:r3:600"); // 10:00 again, not 09:00
    expect(go("slot:r3:600", "ArrowUp", 600)).toBe("item:b");
    expect(go("item:c", "ArrowDown", 660)).toBeUndefined();
  });
  it("skips a resource with nothing on it", () => {
    const rows = planSchedule(["r1", "empty", "r3"], items, { ...HOURS, slots: false }).rows;
    expect(moveStop(rows, "item:a", 480, { key: "ArrowDown" })?.key).toBe("item:c");
  });
  it("leaves other keys alone", () => expect(go("item:a", "Enter", 480)).toBeUndefined());
  it("finds the nearest place when none covers the time", () => {
    expect(stopAt(plan.rows[2], 60)?.key).toBe("slot:r3:480");
    expect(stopAt(undefined, 60)).toBeNull();
  });
});

describe("ResourceSchedule markup", () => {
  const resources = [{ id: "r1", label: "Room 1" }, { id: "r2", label: "Room 2" }];
  const base = { label: "Rooms", resources, start: "08:00", end: "12:00", step: 60 };
  const one: ScheduleItem = { id: "a", resource: "r1", start: "09:00", end: "10:00", title: "Lê Thu Hà", detail: "NB-1", meta: "Dr Mai", status: "In progress", tone: "accent" };

  it("names a booking with everything the block may hide", () => {
    const html = renderToStaticMarkup(<ResourceSchedule {...base} items={[one]} />);
    expect(html).toContain('aria-label="In progress, Lê Thu Hà, NB-1, Dr Mai, Room 1, 09:00 to 10:00"');
    expect(html).toContain('style="inset-inline-start:25%;width:25%"');
  });
  it("is one Tab stop, on the selected booking", () => {
    const html = renderToStaticMarkup(<ResourceSchedule {...base} items={[one]} selected="a" onSelect={vi.fn()} onSlot={vi.fn()} />);
    expect(html.match(/tabindex="0"/gi)).toHaveLength(1);
    expect(html).toMatch(/data-stop="item:a" tabindex="0"/i);
    expect(html).toContain('aria-selected="true"');
  });
  it("has free slots only with onSlot", () => {
    expect(renderToStaticMarkup(<ResourceSchedule {...base} items={[one]} />)).not.toContain("x-schedule-slot");
    expect(renderToStaticMarkup(<ResourceSchedule {...base} items={[one]} onSlot={vi.fn()} />)).toContain('aria-label="Free, Room 1, 08:00 to 09:00"');
  });
  it("draws the current time only when it is on the axis", () => {
    expect(renderToStaticMarkup(<ResourceSchedule {...base} items={[]} now="10:12" />)).toContain("Now 10:12");
    expect(renderToStaticMarkup(<ResourceSchedule {...base} items={[]} now="20:00" />)).not.toContain("x-schedule-now");
  });
  it("says when a booking is not on the board", () => {
    const html = renderToStaticMarkup(<ResourceSchedule {...base} items={[one, { ...one, id: "z", resource: "gone" }]} />);
    expect(html).toContain("1 booking has no valid place on this board.");
  });
  it("has no English of its own once every label is set", () => {
    const labels = { resource: "Phòng", now: (t: string) => `Bây giờ ${t}`, item: () => "ca", slot: () => "trống", unplaced: () => "sai" };
    const html = renderToStaticMarkup(<ResourceSchedule {...base} label="L" resources={[{ id: "r1", label: "P1" }]} items={[{ ...one, status: "Đang mổ", meta: "Bs" }, { ...one, id: "z", resource: "gone" }]} now="10:12" labels={labels} onSlot={vi.fn()} />);
    expect(html).not.toMatch(/Resource|Now|Free|booking| to /);
  });
});
