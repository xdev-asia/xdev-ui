import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { I18nProvider, type Locale } from "../i18n";
import { addLine, EMPTY_VISIT, IntakeView, roomLoad, ROOMS, totalOf, validateVisit, type Visit } from "./Intake";

const render = (node: ReactNode, locale: Locale = "en") => renderToStaticMarkup(<I18nProvider locale={locale}>{node}</I18nProvider>);
const noop = (): void => undefined;
const view = (draft: Partial<Visit> = {}, tried = false) => (
  <IntakeView saved={EMPTY_VISIT} rooms={ROOMS} onSave={async (v) => v} onNew={noop} onDelete={noop} onClose={noop} onNotice={noop} initialDraft={{ ...EMPTY_VISIT, ...draft }} initialTried={tried} />
);

describe("Intake", () => {
  it("asks for a name, a reason and a department", () => {
    expect(Object.keys(validateVisit(EMPTY_VISIT))).toEqual(["name", "reason", "department"]);
    expect(validateVisit({ ...EMPTY_VISIT, name: "Ada", reason: "Check", department: "general" })).toEqual({});
  });
  it("adds up services and counts the same one twice as one line", () => {
    const lines = addLine(addLine(addLine([], "check"), "clean"), "check");
    expect(lines).toEqual([{ id: "check", quantity: 2 }, { id: "clean", quantity: 1 }]);
    expect(totalOf(lines)).toBe(500000);
  });
  it("says how full a room is", () => expect(ROOMS.map(roomLoad)).toEqual(["free", "busy", "full", "free"]));
  it("ends the bar with Save and has one h1", () => {
    const html = render(view());
    const words = [...html.slice(html.indexOf("x-actionbar-end")).matchAll(/<button[^>]*class="btn[^>]*>(.*?)<\/button>/g)].slice(0, 5).map((m) => m[1]!.replace(/<[^>]+>/g, ""));
    expect(words).toEqual(["Close", "Delete", "Search", "New", "Save"]);
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("Save the visit first");
  });
  it("shows the errors after a failed save and the reason a field is off", () => {
    const html = render(view({}, true));
    expect(html.match(/aria-invalid="true"/g)).toHaveLength(3);
    expect(html).toContain("Only when a company pays");
    expect(render(view({ payer: "company" }))).not.toContain("Only when a company pays");
  });
  it("names an urgent visit in words", () => {
    expect(render(view({ urgent: true }))).toContain("Customer · Urgent");
    expect(render(view({ urgent: true }), "vi")).toContain("Khách hàng · Khẩn cấp");
  });
});
