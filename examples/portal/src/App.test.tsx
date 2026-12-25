import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { seed } from "./data/seed";
import { I18nProvider, dictionaries, type Locale } from "./i18n";
import { Approvals } from "./pages/Approvals";
import { BillingScreen } from "./pages/Billing";
import { missing, RecordScreen } from "./pages/Record";
import { inScope } from "./pages/Worklist";

const none = (): void => {};
const show = (locale: Locale, el: React.ReactNode): string => renderToStaticMarkup(<I18nProvider locale={locale}>{el}</I18nProvider>);
const screen = (ticket: string) => ({ active: true, ticket, onClose: none, onDirty: none });

describe("the desk", () => {
  it("renders on the server with the worklist open", () => {
    const html = renderToStaticMarkup(<App />);
    expect(html).toContain("Collect payment");
    expect(html).toContain('aria-label="Filter Customer"');
  });
  it.each(["en", "vi"] as const)("draws every screen in %s, with the customer first and no raw key", (locale) => {
    for (const html of [show(locale, <RecordScreen {...screen("T-1002")} />), show(locale, <BillingScreen {...screen("T-1005")} />), show(locale, <Approvals onClose={none} />), show(locale, <RecordScreen {...screen("")} />), show(locale, <BillingScreen {...screen("T-9")} />)]) {
      expect(html).toContain('<h1 class="x-sr-only">');
      expect(html).not.toMatch(/>(app|ticket|worklist|record|billing|approvals)\.[a-zA-Z]+</);
    }
    expect(show(locale, <RecordScreen {...screen("T-1002")} />)).toContain("C-0977");
    expect(show(locale, <RecordScreen {...screen("")} />)).toContain(dictionaries[locale].ticket.empty);
  });
  it("says why the money cannot be collected", () => {
    expect(show("en", <BillingScreen {...screen("T-1006")} />)).toContain("Waiting for the manager");
    expect(show("en", <BillingScreen {...screen("T-1001")} />)).toContain("The repair is not complete");
  });
  it("shows a finished record as text, with no control left to change", () => {
    const html = show("en", <RecordScreen {...screen("T-1005")} />);
    expect(html).not.toContain('type="radio"');
    expect(html).toContain("This repair is complete");
  });
  it("finds a ticket by number, name without marks, or phone without spaces", () => {
    const d = seed();
    const ids = (q: string): string[] => inScope(d, { q, department: "" }).map((x) => x.id);
    expect(ids("t-1003")).toEqual(["T-1003"]);
    expect(ids("cong tang")).toContain("T-1007");
    expect(ids("0900000433")).toContain("T-1005");
    expect(ids("nobody")).toEqual([]);
  });
  it("lists what is missing before a repair can be completed", () => {
    const x = seed().tickets.find((y) => y.id === "T-1001")!;
    expect(Object.keys(missing(x, (v) => (typeof v === "string" ? v : v.en)))).toEqual(["findings", "outcome", "lines"]);
  });
});
