import { describe, expect, it } from "vitest";
import { RuleError, addLine, approve, askApproval, collect, complete, nextPending, payBlock, reject, sameName, setDiscount, start, totals, transfer, undoApproval, type Data } from "./model";
import { seed } from "./seed";

const get = (d: Data, id: string) => d.tickets.find((x) => x.id === id)!;

describe("the way of a ticket", () => {
  it("goes from the queue to a receipt, and each step opens only the next", () => {
    let d = seed();
    expect(() => complete(d, "T-1001", { ...get(d, "T-1001"), outcome: "repaired", lines: [{ part: "check", quantity: 1 }] })).toThrow(RuleError);
    d = start(d, "T-1001");
    expect(() => start(d, "T-1001")).toThrow(RuleError);
    expect(() => complete(d, "T-1001", get(d, "T-1001"))).toThrow(RuleError);
    d = complete(d, "T-1001", { ...get(d, "T-1001"), findings: "ok", outcome: "repaired", lines: [{ part: "check", quantity: 2 }] });
    expect(payBlock(get(d, "T-1001"))).toBeNull();
    d = collect(d, "T-1001", "cash");
    expect(get(d, "T-1001")).toMatchObject({ status: "done", payment: { method: "cash", amount: 300_000 } });
    expect(() => collect(d, "T-1001", "cash")).toThrow(RuleError);
  });
  it("transfer puts a ticket back in the queue of the other department", () => {
    expect(get(transfer(seed(), "T-1002", "phones"), "T-1002")).toMatchObject({ status: "waiting", owner: "", department: "phones" });
  });
  it("gives every receipt its own number", () => {
    const d = collect(collect(seed(), "T-1005", "card"), "T-1008", "card");
    const all = d.tickets.flatMap((x) => (x.payment ? [x.payment.number] : []));
    expect(new Set(all).size).toBe(all.length);
  });
});

describe("discounts", () => {
  it("up to 5% is free, more waits for the manager", () => {
    const five = setDiscount(seed(), "T-1005", 5);
    expect(payBlock(get(five, "T-1005"))).toBeNull();
    let d = setDiscount(seed(), "T-1005", 6);
    expect(payBlock(get(d, "T-1005"))).toBe("askApproval");
    expect(() => askApproval(d, "T-1005", "  ")).toThrow(RuleError);
    d = askApproval(d, "T-1005", "regular");
    expect(payBlock(get(d, "T-1005"))).toBe("pending");
    expect(() => setDiscount(d, "T-1005", 40)).toThrow(RuleError);
    d = approve(d, "T-1005");
    expect(payBlock(get(d, "T-1005"))).toBeNull();
    // An approval covers the percentage it was given for, and nothing else.
    expect(payBlock(get(setDiscount(d, "T-1005", 40), "T-1005"))).toBe("askApproval");
  });
  it("a rejection takes the discount off and keeps the reason", () => {
    const d = reject(seed(), "T-1006", " too much ");
    expect(get(d, "T-1006")).toMatchObject({ discount: 0, approval: { state: "rejected", answer: "too much" } });
    expect(payBlock(get(d, "T-1006"))).toBeNull();
  });
  it("an approval can be undone until the money is taken", () => {
    expect(payBlock(get(undoApproval(seed(), "T-1008"), "T-1008"))).toBe("pending");
    expect(() => undoApproval(collect(seed(), "T-1008", "card"), "T-1008")).toThrow(RuleError);
  });
  it("moves on to the next request, wraps round, and ends with none", () => {
    const d = seed();
    expect(nextPending(d.tickets, "T-1006")).toBe("T-1007");
    expect(nextPending(d.tickets, "T-1007")).toBe("T-1006");
    expect(nextPending(approve(d, "T-1006").tickets, "T-1007")).toBe("");
  });
});

describe("small rules", () => {
  it("adds up lines and rounds the discount once", () => {
    const { parts } = seed();
    expect(totals({ lines: [{ part: "check", quantity: 1 }, { part: "labour", quantity: 2 }], discount: 7 }, parts)).toEqual({ subtotal: 510_000, discount: 35_700, toPay: 474_300 });
  });
  it("counts the same part twice on one line", () => {
    expect(addLine(addLine([], "port"), "port")).toEqual([{ part: "port", quantity: 2 }]);
  });
  it("spots names that differ only in their marks", () => {
    expect(sameName(seed().customers, "C-0412").map((c) => c.id)).toEqual(["C-0977"]);
    expect(sameName(seed().customers, "C-0420")).toEqual([]);
  });
});
