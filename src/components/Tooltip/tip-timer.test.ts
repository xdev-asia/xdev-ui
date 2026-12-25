import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TIP_DELAY, TIP_WARM, tipTimer } from "./tip-timer";

const tip = () => {
  const t = { open: false, timer: undefined as unknown as ReturnType<typeof tipTimer> };
  t.timer = tipTimer((open) => (t.open = open));
  return t;
};

let clock = Date.now();

describe("tipTimer", () => {
  beforeEach(() => {
    // The last close is shared by all tips, so each test starts a minute after the one before.
    vi.useFakeTimers({ now: (clock += 60_000) });
  });
  afterEach(() => vi.useRealTimers());

  it("waits before the first tip, so a pointer passing over shows nothing", () => {
    const a = tip();
    a.timer.enter();
    vi.advanceTimersByTime(TIP_DELAY - 1);
    expect(a.open).toBe(false);
    a.timer.close();
    vi.advanceTimersByTime(TIP_DELAY);
    expect(a.open).toBe(false);
    a.timer.enter();
    vi.advanceTimersByTime(TIP_DELAY);
    expect(a.open).toBe(true);
  });
  it("shows the next control's tip at once after one was open", () => {
    const [a, b] = [tip(), tip()];
    a.timer.enter();
    vi.advanceTimersByTime(TIP_DELAY);
    a.timer.close();
    vi.advanceTimersByTime(TIP_WARM - 1);
    b.timer.enter();
    expect(b.open).toBe(true);
    b.timer.close();
    vi.advanceTimersByTime(TIP_WARM);
    a.timer.enter();
    expect(a.open).toBe(false);
  });
  it("a hover that showed nothing does not make the next one quick", () => {
    const [a, b] = [tip(), tip()];
    a.timer.enter();
    vi.advanceTimersByTime(50);
    a.timer.close();
    b.timer.enter();
    expect(b.open).toBe(false);
  });
  it("keyboard focus shows it at once; focus from a mouse click does not", () => {
    const a = tip();
    a.timer.focus(false);
    vi.advanceTimersByTime(TIP_DELAY);
    expect(a.open).toBe(false);
    a.timer.focus(true);
    expect(a.open).toBe(true);
  });
  it("a click before the tip shows cancels it", () => {
    const a = tip();
    a.timer.enter();
    a.timer.press(false, false);
    vi.advanceTimersByTime(TIP_DELAY);
    expect(a.open).toBe(false);
  });
  it("a click on an unavailable control shows its reason at once", () => {
    const a = tip();
    a.timer.enter();
    a.timer.press(false, true);
    expect(a.open).toBe(true);
  });
  it("a tap shows it at once: touch has no hover to wait for", () => {
    const a = tip();
    a.timer.press(true, false);
    a.timer.enter();
    expect(a.open).toBe(true);
  });
  it("dispose drops a waiting tip", () => {
    const a = tip();
    a.timer.enter();
    a.timer.dispose();
    vi.advanceTimersByTime(TIP_DELAY);
    expect(a.open).toBe(false);
  });
});
