// Các mảnh giao diện dùng chung. Trang chỉ ghép các hàm này. Hàm trả về chuỗi HTML.
"use strict";
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const ic = (n, s = 16) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] ?? console.error("Không có icon " + n) ?? ""}</svg>`;
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = (n, d = 0) => n.toLocaleString("vi-VN", { minimumFractionDigits: d, maximumFractionDigits: d });
const usd = n => num(n, 2) + " US$", pct = (n, d = 0) => num(n, d) + "%", sum = a => a.reduce((x, y) => x + y, 0);
const plain = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const at = o => Object.entries(o || {}).map(([k, v]) => v === false || v == null ? "" : ` ${k}="${v === true ? "" : esc(v)}"`).join("");
// ---- Nhận dạng
const tile = (n, s = 20) => `<span class="tile">${ic(n, s)}</span>`;
const appIcon = (a, big) => `<span class="app-i ${big ? "l" : ""}" style="--h:${a.hue}" aria-hidden="true">${ic(APP_TYPES[a.type][1], big ? 22 : 18)}</span>`;
const avatar = (n, big) => `<span class="av ${big ? "xl" : ""}" aria-hidden="true">${esc(n.split(" ").map(x => x[0]).slice(-2).join(""))}</span>`;
// Ô chính của một hàng: hình, tên (bấm được nếu có href hoặc act), dòng phụ
const cell = (pic, name, sub = "", o = {}) => `<div class="who">${pic}<div>${o.href ? `<a class="go" href="#${o.href}">${name}</a>` : o.act ? `<button type="button" class="go" data-act="${o.act}"${at(o.data)}>${name}</button>` : `<b>${name}</b>`}${sub ? `<small>${sub}</small>` : ""}</div></div>`;
// ---- Nút và ô nhập.  o: {c:"p" chính | "d" nguy hiểm | "g" nền trong, i: icon, act, data:{...}, say, href, off}
const btn = (t, o = {}) => o.href ? `<a class="btn ${o.c || ""}" href="#${o.href}">${o.i ? ic(o.i) : ""}${t}</a>` : `<button type="button" class="btn ${o.c || ""}"${o.act ? ` data-act="${o.act}"` : ""}${o.say ? ` data-say="${esc(o.say)}"` : ""}${at(o.data)}${o.off ? " disabled" : ""}>${o.i ? ic(o.i) : ""}${t}</button>`;
const lk = (t, o = {}) => o.href ? `<a class="lk" href="#${o.href}">${t}${ic("arrow-right", 14)}</a>` : `<button type="button" class="lk"${o.act ? ` data-act="${o.act}"` : ""}${o.say ? ` data-say="${esc(o.say)}"` : ""}${at(o.data)}>${t}</button>`;
const iconBtn = (n, l, o = {}) => `<button type="button" class="ib" aria-label="${esc(l)}" title="${esc(l)}"${o.act ? ` data-act="${o.act}"` : ""}${o.say ? ` data-say="${esc(o.say)}"` : ""}${at(o.data)}${o.off ? " disabled" : ""}>${ic(n, 18)}</button>`;
// Menu "…": items = [icon, chữ, act, data, "d" nếu nguy hiểm]. Thay act bằng "say:câu" để chỉ hiện thông báo
const more = (l, items) => `<span class="mn"><button type="button" class="ib" aria-label="Thao tác với ${esc(l)}" aria-haspopup="menu" aria-expanded="false" data-act="menu">${ic("more", 18)}</button><span class="mn-l" role="menu" hidden>${items.filter(Boolean).map(([i, t, a, d, k]) => `<button type="button" role="menuitem" class="${k || ""}"${a.startsWith("say:") ? ` data-say="${esc(a.slice(4))}"` : ` data-act="${a}"`}${at(d)}>${ic(i)}${t}</button>`).join("")}</span></span>`;
const sw = (id, on, l, o = {}) => `<input class="sw" type="checkbox" role="switch" id="${id}" aria-label="${esc(l)}"${on ? " checked" : ""}${at(o)}>`;
const check = (id, on, l, o = {}) => `<label class="ck"><input class="cb" type="checkbox" id="${id}"${on ? " checked" : ""}${at(o)}><span>${l}</span></label>`;
// opts: "chữ" hoặc [giá trị, chữ]
const sel = (id, l, opts, cur, o = {}) => `<span class="sel"><select id="${id}" aria-label="${esc(l)}"${at(o)}>${opts.map(x => Array.isArray(x) ? x : [x, x]).map(([v, t]) => `<option value="${esc(v)}"${v === cur ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>${ic("chevron")}</span>`;
const inp = (id, l, v = "", { class: c = "", ...o } = {}) => `<input class="inp ${c.replace(/\binp\b/, "").trim()}" id="${id}" aria-label="${esc(l)}" value="${esc(v)}"${at({ autocomplete: "off", ...o })}>`;
const area = (id, l, v = "", { class: c = "", ...o } = {}) => `<textarea class="inp ta ${c.replace(/\b(inp|ta)\b/g, "").trim()}" id="${id}" aria-label="${esc(l)}"${at({ rows: 5, ...o })}>${esc(v)}</textarea>`;
// Nút chọn một trong vài lựa chọn. o.act: gọi act(nút, {v}) khi đổi; không có act thì tự đổi trạng thái
const seg = (id, l, opts, cur, o = {}) => `<div class="seg" id="${id}" role="group" aria-label="${esc(l)}">${opts.map(([v, t]) => `<button type="button" data-act="${o.act || "seg"}" data-v="${esc(v)}" aria-pressed="${v === cur}">${t}</button>`).join("")}</div>`;
// Thẻ chọn lớn, chọn một: opts = [giá trị, icon, tên, mô tả]
const pick = (id, l, opts, cur, o = {}) => `<div class="pick" id="${id}" role="radiogroup" aria-label="${esc(l)}">${opts.map(([v, i, t, d]) => `<label><input type="radio" name="${id}" value="${v}"${v === cur ? " checked" : ""}${at(o)}>${ic(i, 18)}<span><b>${t}</b><small>${d}</small></span></label>`).join("")}</div>`;
const field = (l, ctl, hint = "") => { const id = /id="([^"]+)"/.exec(ctl)?.[1]; return `<div class="fld"><label${id ? ` for="${id}"` : ""}>${l}</label>${ctl}${hint ? `<small>${hint}</small>` : ""}</div>`; };
const upload = (t, d, say = "Bản mẫu chưa nhận tệp") => `<button type="button" class="up" data-say="${esc(say)}">${ic("upload", 22)}<b>${t}</b><small>${d}</small></button>`;
// ---- Khung trang
const head = (i, t, d = "", a = "") => `<div class="hd">${i.startsWith("<") ? i : tile(i, 22)}<div><h1>${t}</h1>${d ? `<p>${d}</p>` : ""}</div>${a ? `<div class="hd-a">${a}</div>` : ""}</div>`;
const sec = (t, d = "", a = "") => `<div class="sec"><div><h2>${t}</h2>${d ? `<p>${d}</p>` : ""}</div>${a}</div>`;
// Tab theo địa chỉ. base = "app--hop-dong"; tab đầu có mã "" ; list = [mã, tên, số nếu có]
const tabs = (base, list, cur = "") => `<nav class="tabs" aria-label="Mục trong trang">${list.filter(Boolean).map(([k, t, n]) => `<a href="#${base}${k ? "--" + k : ""}"${k === (cur || "") ? ' aria-current="page"' : ""}>${t}${n != null ? `<i>${n}</i>` : ""}</a>`).join("")}</nav>`;
const subtabs = (base, list, cur = "") => tabs(base, list, cur).replace('class="tabs"', 'class="seg nav"');
const card = (...r) => `<div class="card">${r.join("")}</div>`;
const pad = (...r) => `<div class="card pad">${r.join("")}</div>`;
const cardHead = (t, d = "", a = "") => `<div class="ch"><div><h2>${t}</h2>${d ? `<p>${d}</p>` : ""}</div>${a}</div>`;
// Một hàng: tên, giải thích, điều khiển. o.k: trên điện thoại điều khiển xuống dòng; o.pre: hình ở đầu
const row = (t, d, c = "", o = {}) => `<div class="row ${o.k ? "k" : ""} ${o.pre ? "a" : ""}">${o.pre || ""}<div class="t"><b>${t}</b>${d ? `<small>${d}</small>` : ""}</div>${c}</div>`;
const foot = (t, a = "") => `<div class="foot"><span>${t}</span>${a}</div>`;
const facts = l => `<dl class="dl">${l.filter(Boolean).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
const none = (i, t, d = "", a = "") => `<div class="none">${tile(i)}<b>${t}</b>${d ? `<span>${d}</span>` : ""}${a}</div>`;
const two = (l, r) => `<div class="two"><div class="stack">${l}</div><div class="stack">${r}</div></div>`;
const half = (...c) => `<div class="half">${c.join("")}</div>`;
const nums = l => `<div class="card nums" style="--n:${l.length}">${l.map(([a, b, c]) => `<div><span>${a}</span><b>${b}</b>${c ? `<small>${c}</small>` : ""}</div>`).join("")}</div>`;
// Lưới thẻ. gcard: {pic, name, meta, desc, foot, href | act+data, menu, attrs}
const grid = (list, items) => `<div class="grid"${list ? ` data-list="${list}"` : ""}>${items.join("")}</div>`;
const gcard = o => `<article class="card gc"${at(o.attrs)}${o.attrs ? " data-item" : ""}><div class="gc-h">${o.pic}<div>${o.href ? `<a class="go" href="#${o.href}">${o.name}</a>` : o.act ? `<button type="button" class="go" data-act="${o.act}"${at(o.data)}>${o.name}</button>` : `<b>${o.name}</b>`}${o.meta ? `<small>${o.meta}</small>` : ""}</div>${o.menu || ""}</div>${o.desc ? `<p>${o.desc}</p>` : ""}${o.foot ? `<div class="gc-f">${o.foot}</div>` : ""}</article>`;
// ---- Trạng thái và nhãn. kind: ok | bad | wait | run | ""
const st = (kind, icon, t) => `<span class="pill ${kind}">${ic(icon)}${t}</span>`;
const STATE = { done: ["ok","check-circle","Xong"], run: ["run","refresh","Đang chạy"], err: ["bad","alert","Lỗi"], on: ["ok","check-circle","Đã xuất bản"], draft: ["","edit","Bản nháp"], off: ["","pause","Đang tắt"], wait: ["wait","clock","Đang chờ"] };
const pill = s => st(...STATE[s]);
const tag = (t, kind = "") => `<span class="tag ${kind}">${t}</span>`;
const level = n => `<span class="tag ${n > 1 ? "wait" : ""}" title="Mức nhạy cảm">${ic(n > 1 ? "lock" : "shield", 12)}${LEVELS[n][0]}</span>`;
const notice = (kind, t, d = "", a = "") => `<div class="nt ${kind}" ${kind === "bad" ? 'role="alert"' : ""}>${ic({ bad: "alert", wait: "warn", ok: "check-circle" }[kind] || "info", 18)}<div><b>${t}</b>${d ? `<span>${d}</span>` : ""}</div>${a}</div>`;
// ---- Bảng. cols {h, w, c}: c "n" số, "hide" ẩn trên điện thoại, "sub" xuống dòng hai, "c" giữa, "wrap" cả dòng trên điện thoại
// o: {list: mã danh sách để ô tìm lọc, attrs: i => ({loai:"x"}), cls}
const table = (l, cols, rows, o = {}) => `<div class="card ${o.cls || ""}" role="table" aria-label="${esc(l)}" style="--cols:${cols.map(c => c.w).join(" ")}"${o.list ? ` data-list="${o.list}"` : ""}><div class="tr h" role="row">${cols.map(c => `<span role="columnheader" class="${c.c || ""}">${c.h}</span>`).join("")}</div>${rows.map((r, i) => `<div class="tr" role="row"${o.list ? " data-item" : ""}${Object.entries(o.attrs?.(i) || {}).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("")}>${r.map((x, j) => `<div role="cell" class="${cols[j].c || ""}" data-h="${esc(cols[j].h)}"${x === "–" ? " data-none" : ""}>${x}</div>`).join("")}</div>`).join("")}</div>`;
const val = t => `<span class="val">${t}</span>`, mono = t => `<span class="mono val">${esc(t)}</span>`;
// Thanh tìm và lọc cho danh sách có data-list="id". sels: [khoá, nhãn, ["Tất cả…", ...]]; segs: [khoá, nhãn, [[giá trị, chữ]]]
const tools = (id, o = {}) => `<div class="tools" data-tools="${id}">${o.find ? `<label class="fi">${ic("search")}<input class="inp" data-find="${id}" placeholder="${esc(o.find)}" aria-label="${esc(o.find)}" autocomplete="off"></label>` : ""}${o.seg ? seg(id + "-seg", o.seg[1], o.seg[2], "", { act: "filter" }).replace('class="seg"', `class="seg" data-key="${o.seg[0]}"`) : ""}${(o.sels || []).map(([k, l, opts]) => sel(`${id}-${k}`, l, opts, null, { "data-pick": id, "data-key": k })).join("")}<span class="val" data-count="${id}"></span>${o.end || ""}</div>`;
// ---- Số liệu
const meter = (p, kind = "") => `<div class="mt ${kind}" role="img" aria-label="${Math.round(p)}%"><i style="width:${Math.min(p, 100)}%"></i></div>`;
const bars = (l, max) => { const m = max || Math.max(...l.map(x => x[2])) || 1; return `<ul class="bars">${l.map(([a, b, v]) => `<li><b>${a}</b><span>${b}</span><i style="--w:${v / m * 100}%"></i></li>`).join("")}</ul>`; };
const spark = a => { const m = Math.max(...a, .1), p = a.map((v, i) => `${(2 + i * 92 / (a.length - 1)).toFixed(1)},${(21 - v / m * 18).toFixed(1)}`); return `<svg class="spark" viewBox="0 0 96 24" aria-hidden="true"><polyline points="${p.join(" ")}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"/></svg>`; };
// Cột theo ngày, ngày cuối là hôm nay (chưa hết ngày). f: cách viết số
function dayChart(v, unit, f = num) {
  const full = v.slice(0, -1), hi = Math.max(...v, 1e-9), best = full.indexOf(Math.max(...full)), pow = 10 ** Math.floor(Math.log10(hi / 2)), step = [1, 2, 5, 10].map(k => k * pow).find(s => hi / s <= 4) || pow * 10, top = Math.ceil(hi * 1.08 / step) * step;
  const day = i => { const d = new Date(NOW.year, NOW.month - 1, NOW.day - (v.length - 1 - i)); return `${d.getDate()}/${d.getMonth() + 1}`; }, tick = t => t >= 1e3 ? num(t / 1e3, t % 1e3 ? 1 : 0) + " nghìn" : num(t, t % 1 ? 1 : 0), n = v.length, each = Math.ceil(n / 14);
  return `${n > 10 ? `<div class="wide-plot" style="--n:${n}"><div>` : ""}<div class="plot ${n > 20 ? "thin" : ""}" role="group" aria-label="${unit} mỗi ngày">${Array.from({ length: Math.round(top / step) }, (_, k) => (k + 1) * step).filter(t => t < top).map(t => `<div class="g" style="bottom:${t / top * 100}%"><span>${tick(t)}</span></div>`).join("")}${v.map((x, i) => `<button type="button" class="${i === n - 1 ? "now" : i === best ? "top" : ""}" style="--v:${(x / top * 100).toFixed(1)}%" aria-label="${day(i)}: ${f(x)} ${unit}${i === n - 1 ? ", tới " + NOW.time : ""}"><i style="height:var(--v)"></i><em>${f(x)}</em></button>`).join("")}</div><div class="ticks ${n > 20 ? "thin" : ""}" aria-hidden="true">${v.map((_, i) => `<span>${i === n - 1 ? "Nay" : (n - 1 - i) % each ? "" : day(i).split("/")[0]}</span>`).join("")}</div>${n > 10 ? "</div></div>" : ""}<details class="nb"><summary>Xem số từng ngày</summary><ul>${v.map((x, i) => `<li>${day(i)}<b>${f(x)}</b></li>`).join("")}</ul></details>`;
}
// ---- Khác
const code = (t, l = "Mã") => `<div class="code"><pre tabindex="0" aria-label="${esc(l)}">${esc(t)}</pre>${iconBtn("copy", "Sao chép " + l.toLowerCase(), { act: "copy" })}</div>`;
// Các bước của trình tạo: list = ["Nguồn", ...], cur = chỉ số đang đứng
const steps = (list, cur) => `<ol class="stp" aria-label="Các bước">${list.map((t, i) => `<li${i === cur ? ' aria-current="step"' : ""} class="${i < cur ? "ok" : ""}"><i>${i < cur ? ic("check", 14) : i + 1}</i>${t}</li>`).join("")}</ol>`;
// Dòng thời gian / các bước đã chạy: [kind, icon, tên, mô tả, bên phải]
const trail = l => `<ol class="steps">${l.map(([k, i, t, d, r]) => `<li><span class="${k}">${ic(i, 20)}</span><span>${t}${d ? `<small>${d}</small>` : ""}</span><time>${r || ""}</time></li>`).join("")}</ol>`;
// Hội thoại: {me, text, more}. more: HTML đặt dưới câu trả lời
const chat = l => `<div class="chat">${l.map(m => m.me ? `<div class="me">${m.text}</div>` : `<div class="ai">${m.text}${m.more || ""}</div>`).join("")}</div>`;
const composer = (ph, act = "") => `<div class="cps"><input class="inp" aria-label="${esc(ph)}" placeholder="${esc(ph)}" autocomplete="off">${iconBtn("send", "Gửi", act ? { act } : { say: "Bản mẫu chưa nối model" })}</div>`;
