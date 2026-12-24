// The rules of the desk, as pure functions on plain data. The screens call these through the store.

/** Sample text comes in both languages; what people type is a plain string. */
export type Text = string | { en: string; vi: string };

export type Status = "waiting" | "working" | "toPay" | "done";
export const STATUSES: readonly Status[] = ["waiting", "working", "toPay", "done"];
export const DEPARTMENTS = ["phones", "laptops", "printers"] as const;
export type Department = (typeof DEPARTMENTS)[number];
export const OUTCOMES = ["repaired", "replaced", "returned"] as const;
export type Outcome = (typeof OUTCOMES)[number];
export const METHODS = ["cash", "card", "transfer"] as const;
export type Method = (typeof METHODS)[number];

export interface Customer {
  id: string;
  name: string;
  phone: string;
  birthYear: number;
  company?: string;
  /** Old invoices are unpaid: say so on every screen about this person. */
  creditHold?: boolean;
}
export interface Part {
  id: string;
  code: string;
  name: Text;
  unit: "piece" | "hour";
  price: number;
  /** null for labour: there is nothing to run out of. */
  stock: number | null;
}
export interface Line {
  part: string;
  quantity: number;
}
export interface Approval {
  state: "pending" | "approved" | "rejected";
  askedBy: string;
  askedAt: string;
  why: string;
  decidedBy?: string;
  decidedAt?: string;
  /** Why it was rejected. */
  answer?: string;
}
export interface Payment {
  number: string;
  method: Method;
  amount: number;
  at: string;
}
export interface Ticket {
  id: string;
  customer: string;
  device: Text;
  serial: string;
  problem: Text;
  received: string;
  due: string;
  department: Department;
  urgent: boolean;
  status: Status;
  owner: string;
  findings: Text;
  outcome: Outcome | "";
  lines: Line[];
  /** Whole percent off the total. */
  discount: number;
  approval: Approval | null;
  payment: Payment | null;
}
export interface Data {
  customers: Record<string, Customer>;
  parts: Record<string, Part>;
  tickets: Ticket[];
}

/** The counter may give this much by itself; more needs the manager. */
export const FREE_DISCOUNT = 5;
export const MAX_DISCOUNT = 50;
/** Sample data stands still, so every number on the screens can be checked. */
export const NOW = "2026-12-24T10:30:00Z";
export const ME = "Mai Trần";
export const MANAGER = "Hải Đỗ";

export const minutesWaiting = (t: Ticket): number => Math.max(0, Math.round((Date.parse(NOW) - Date.parse(t.received)) / 60000));

export interface Totals {
  subtotal: number;
  discount: number;
  toPay: number;
}
export function totals(t: Pick<Ticket, "lines" | "discount">, parts: Data["parts"]): Totals {
  const subtotal = t.lines.reduce((sum, l) => sum + (parts[l.part]?.price ?? 0) * l.quantity, 0);
  const discount = Math.round((subtotal * t.discount) / 100);
  return { subtotal, discount, toPay: subtotal - discount };
}

/** One more of a part; the same part twice is one line with a higher quantity. */
export function addLine(lines: readonly Line[], part: string): Line[] {
  return lines.some((l) => l.part === part) ? lines.map((l) => (l.part === part ? { ...l, quantity: l.quantity + 1 } : l)) : [...lines, { part, quantity: 1 }];
}

/** Name without case and marks, so "Nguyen Van An" is spotted beside "Nguyễn Văn An". */
const plain = (s: string): string => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

/** Other customers whose name reads the same. */
export function sameName(customers: Data["customers"], id: string): Customer[] {
  const me = customers[id];
  return me ? Object.values(customers).filter((c) => c.id !== id && plain(c.name) === plain(me.name)) : [];
}

/** Why the money cannot be collected now, or null. The screen turns the word into a sentence. */
export type PayBlock = "status" | "paid" | "askApproval" | "pending";
export function payBlock(t: Ticket): PayBlock | null {
  if (t.payment) return "paid";
  if (t.status !== "toPay") return "status";
  if (t.approval?.state === "pending") return "pending";
  if (t.discount > FREE_DISCOUNT && t.approval?.state !== "approved") return "askApproval";
  return null;
}

/** Something changed under the user's hands: another tab or person got there first. */
export class RuleError extends Error {}

const change = (data: Data, id: string, allowed: (t: Ticket) => boolean, patch: (t: Ticket) => Partial<Ticket>): Data => {
  const t = data.tickets.find((x) => x.id === id);
  if (!t || !allowed(t)) throw new RuleError(id);
  return { ...data, tickets: data.tickets.map((x) => (x.id === id ? { ...x, ...patch(x) } : x)) };
};

export const start = (data: Data, id: string): Data => change(data, id, (t) => t.status === "waiting", () => ({ status: "working", owner: ME }));
export const transfer = (data: Data, id: string, department: Department): Data =>
  change(data, id, (t) => t.status === "waiting" || t.status === "working", () => ({ department, status: "waiting", owner: "" }));

export type RecordPatch = Pick<Ticket, "problem" | "findings" | "outcome" | "due" | "urgent" | "lines">;
export const saveRecord = (data: Data, id: string, patch: RecordPatch): Data => change(data, id, (t) => t.status === "waiting" || t.status === "working", () => patch);
/** Saves and passes the ticket on to the counter. */
export const complete = (data: Data, id: string, patch: RecordPatch): Data =>
  change(data, id, (t) => t.status === "working" && patch.outcome !== "" && patch.lines.length > 0, () => ({ ...patch, status: "toPay" }));

/** A new percentage makes an earlier decision void. */
export const setDiscount = (data: Data, id: string, discount: number): Data =>
  change(data, id, (t) => t.status === "toPay" && t.approval?.state !== "pending", (t) => (t.discount === discount ? {} : { discount, approval: null }));
export const askApproval = (data: Data, id: string, why: string): Data =>
  change(data, id, (t) => payBlock(t) === "askApproval" && why.trim() !== "", () => ({ approval: { state: "pending", askedBy: ME, askedAt: NOW, why: why.trim() } }));
export const approve = (data: Data, id: string): Data =>
  change(data, id, (t) => t.approval?.state === "pending", (t) => ({ approval: { ...t.approval!, state: "approved", decidedBy: MANAGER, decidedAt: NOW } }));
/** The discount goes back to none, and the reason goes back to the counter. */
export const reject = (data: Data, id: string, answer: string): Data =>
  change(data, id, (t) => t.approval?.state === "pending" && answer.trim() !== "", (t) => ({ discount: 0, approval: { ...t.approval!, state: "rejected", decidedBy: MANAGER, decidedAt: NOW, answer: answer.trim() } }));
/** Only while the money has not been taken. */
export const undoApproval = (data: Data, id: string): Data =>
  change(data, id, (t) => t.approval?.state === "approved" && !t.payment, (t) => ({ approval: { state: "pending", askedBy: t.approval!.askedBy, askedAt: t.approval!.askedAt, why: t.approval!.why } }));

export function collect(data: Data, id: string, method: Method): Data {
  const paid = data.tickets.filter((t) => t.payment).length;
  return change(data, id, (t) => payBlock(t) === null, (t) => ({
    status: "done",
    payment: { number: `R-${String(2001 + paid)}`, method, amount: totals(t, data.parts).toPay, at: NOW },
  }));
}

/** The next request waiting for a decision after `id`, else the first one left. */
export function nextPending(before: readonly Ticket[], id: string): string {
  const waiting = before.filter((t) => t.approval?.state === "pending");
  const at = waiting.findIndex((t) => t.id === id);
  return (waiting[at + 1] ?? waiting.find((t) => t.id !== id))?.id ?? "";
}
