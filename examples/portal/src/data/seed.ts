import { ME, type Customer, type Data, type Department, type Part, type Text, type Ticket } from "./model";

const parts: Part[] = [
  { id: "check", code: "LB-001", name: { en: "Check and diagnosis", vi: "Kiểm tra, chẩn đoán" }, unit: "piece", price: 150_000, stock: null },
  { id: "labour", code: "LB-002", name: { en: "Repair labour", vi: "Công sửa chữa" }, unit: "hour", price: 180_000, stock: null },
  { id: "clean", code: "LB-003", name: { en: "Cleaning and new thermal paste", vi: "Vệ sinh, tra keo tản nhiệt" }, unit: "piece", price: 200_000, stock: null },
  { id: "port", code: "SP-014", name: { en: "Charging port, USB-C", vi: "Cổng sạc USB-C" }, unit: "piece", price: 120_000, stock: 14 },
  { id: "battery-l", code: "SP-020", name: { en: "Laptop battery, 58 Wh", vi: "Pin laptop 58 Wh" }, unit: "piece", price: 890_000, stock: 3 },
  { id: "battery-p", code: "SP-021", name: { en: "Phone battery, 4,500 mAh", vi: "Pin điện thoại 4.500 mAh" }, unit: "piece", price: 420_000, stock: 9 },
  { id: "screen-p", code: "SP-032", name: { en: "Phone screen, 6.1 inch", vi: "Màn hình điện thoại 6,1 inch" }, unit: "piece", price: 1_650_000, stock: 4 },
  { id: "screen-l", code: "SP-033", name: { en: "Laptop screen, 14 inch", vi: "Màn hình laptop 14 inch" }, unit: "piece", price: 2_300_000, stock: 0 },
  { id: "keyboard", code: "SP-041", name: { en: "Laptop keyboard", vi: "Bàn phím laptop" }, unit: "piece", price: 560_000, stock: 6 },
  { id: "roller", code: "SP-055", name: { en: "Paper feed roller", vi: "Trục cuốn giấy" }, unit: "piece", price: 240_000, stock: 11 },
];

const customers: Customer[] = [
  { id: "C-0412", name: "Nguyễn Văn An", phone: "0900 000 412", birthYear: 1988 },
  { id: "C-0977", name: "Nguyễn Văn Ân", phone: "0900 000 977", birthYear: 1961 },
  { id: "C-0420", name: "Lê Thu Hà", phone: "0900 000 420", birthYear: 1994 },
  { id: "C-0433", name: "Trần Quốc Bảo", phone: "0900 000 433", birthYear: 1979, company: "Bình Minh Trading" },
  { id: "C-0451", name: "Công Tằng Tôn Nữ Phương Khánh", phone: "0900 000 451", birthYear: 1972 },
  { id: "C-0468", name: "Phạm Gia Huy", phone: "0900 000 468", birthYear: 2001, creditHold: true },
  { id: "C-0480", name: "Grace Miller", phone: "0900 000 480", birthYear: 1985, company: "Northwind School" },
  { id: "C-0495", name: "Đỗ Minh Khôi", phone: "0900 000 495", birthYear: 1990 },
  { id: "C-0503", name: "Vũ Hồng Nhung", phone: "0900 000 503", birthYear: 1983 },
  { id: "C-0519", name: "Hoàng Lan Anh", phone: "0900 000 519", birthYear: 1997 },
];

const DEVICES: Record<Department, { device: Text; problem: Text }[]> = {
  phones: [
    { device: { en: "Phone, 6.1 inch", vi: "Điện thoại 6,1 inch" }, problem: { en: "Screen is cracked, touch still works", vi: "Vỡ màn hình, cảm ứng vẫn dùng được" } },
    { device: { en: "Phone, 6.7 inch", vi: "Điện thoại 6,7 inch" }, problem: { en: "Battery empties within three hours", vi: "Hết pin sau ba tiếng" } },
  ],
  laptops: [
    { device: { en: "Laptop, 14 inch", vi: "Laptop 14 inch" }, problem: { en: "Does not charge", vi: "Không sạc được" } },
    { device: { en: "Laptop, 15 inch", vi: "Laptop 15 inch" }, problem: { en: "Gets hot and switches off", vi: "Nóng máy rồi tự tắt" } },
  ],
  printers: [
    { device: { en: "Receipt printer", vi: "Máy in hóa đơn" }, problem: { en: "Paper jams on every second receipt", vi: "Cứ hai hóa đơn lại kẹt giấy" } },
    { device: { en: "Label printer", vi: "Máy in nhãn" }, problem: { en: "Prints pale on the left side", vi: "In mờ bên trái" } },
  ],
};

const base = { urgent: false, owner: "", findings: "", outcome: "", lines: [], discount: 0, approval: null, payment: null } as const;
const ticket = (n: number, customer: string, department: Department, kind: 0 | 1, minutesAgo: number, more: Partial<Ticket>): Ticket => ({
  ...base,
  lines: [],
  id: `T-${String(n)}`,
  customer,
  department,
  ...DEVICES[department][kind]!,
  serial: `SN-${String(48_213 + n * 37)}`,
  received: new Date(Date.parse("2026-12-24T10:30:00Z") - minutesAgo * 60_000).toISOString(),
  due: n % 3 ? "2026-12-26" : "2026-12-24",
  status: "waiting",
  ...more,
});

const fed: Text = { en: "Charging port is loose. Port replaced, charges at full speed.", vi: "Cổng sạc bị lỏng. Đã thay cổng, sạc đủ công suất." };
/** The first ones tell the story of the four screens; the rest make the list as long as a real day. */
const told: Ticket[] = [
  ticket(1001, "C-0412", "laptops", 0, 95, {}),
  ticket(1002, "C-0977", "laptops", 1, 140, { status: "working", owner: ME, urgent: true, findings: { en: "Fan runs, vents are full of dust.", vi: "Quạt chạy, khe gió đầy bụi." }, lines: [{ part: "check", quantity: 1 }, { part: "clean", quantity: 1 }] }),
  ticket(1003, "C-0468", "phones", 0, 62, {}),
  ticket(1004, "C-0420", "phones", 1, 34, { urgent: true }),
  ticket(1005, "C-0433", "laptops", 0, 180, { status: "toPay", owner: ME, findings: fed, outcome: "repaired", lines: [{ part: "check", quantity: 1 }, { part: "port", quantity: 1 }, { part: "labour", quantity: 2 }] }),
  ticket(1006, "C-0480", "printers", 0, 205, { status: "toPay", owner: "Hồng Lê", findings: { en: "Feed roller worn out on four printers. All replaced.", vi: "Trục cuốn giấy của bốn máy đã mòn. Đã thay hết." }, outcome: "repaired", lines: [{ part: "roller", quantity: 4 }, { part: "labour", quantity: 3 }], discount: 15, approval: { state: "pending", askedBy: "Hồng Lê", askedAt: "2026-12-24T09:50:00Z", why: "Four printers in one order, school contract" } }),
  ticket(1007, "C-0451", "phones", 0, 230, { status: "toPay", owner: "Hồng Lê", findings: { en: "Screen replaced. Second visit for the same fault.", vi: "Đã thay màn hình. Lần thứ hai vì cùng một lỗi." }, outcome: "replaced", lines: [{ part: "screen-p", quantity: 1 }, { part: "labour", quantity: 1 }], discount: 30, approval: { state: "pending", askedBy: "Hồng Lê", askedAt: "2026-12-24T10:05:00Z", why: "The first screen failed after two weeks" } }),
  ticket(1008, "C-0495", "laptops", 1, 260, { status: "toPay", owner: ME, findings: { en: "Cleaned, new paste, 20 °C cooler under load.", vi: "Đã vệ sinh, tra keo mới, mát hơn 20 °C khi chạy nặng." }, outcome: "repaired", lines: [{ part: "clean", quantity: 1 }], discount: 10, approval: { state: "approved", askedBy: ME, askedAt: "2026-12-24T09:10:00Z", why: "Waited two days longer than promised", decidedBy: "Hải Đỗ", decidedAt: "2026-12-24T09:20:00Z" } }),
];
const DEPTS: Department[] = ["phones", "laptops", "printers"];
const rest: Ticket[] = Array.from({ length: 112 }, (_, i) => {
  const n = 1009 + i;
  const department = DEPTS[i % 3]!;
  const status = i % 5 === 0 ? "working" : i % 5 === 1 || i % 5 === 3 ? "waiting" : "done";
  const lines = status === "waiting" ? [] : [{ part: department === "printers" ? "roller" : department === "phones" ? "battery-p" : "keyboard", quantity: 1 }, { part: "labour", quantity: 1 + (i % 2) }];
  return ticket(n, customers[(i * 7) % customers.length]!.id, department, (i % 2) as 0 | 1, 8 + ((i * 37) % 420), {
    status,
    lines,
    urgent: i % 17 === 0,
    owner: status === "waiting" ? "" : i % 2 ? ME : "Hồng Lê",
    ...(status === "done" ? { findings: { en: "Part replaced and tested.", vi: "Đã thay linh kiện và chạy thử." }, outcome: "repaired" as const, payment: { number: `R-${String(1900 + i)}`, method: "card" as const, amount: lines.reduce((s, l) => s + parts.find((p) => p.id === l.part)!.price * l.quantity, 0), at: "2026-12-24T09:00:00Z" } } : {}),
  });
});

export const seed = (): Data => ({
  customers: Object.fromEntries(customers.map((c) => [c.id, c])),
  parts: Object.fromEntries(parts.map((p) => [p.id, p])),
  tickets: [...told, ...rest],
});
