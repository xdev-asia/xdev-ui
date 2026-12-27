// Khung: đăng ký trang, chuyển trang theo địa chỉ (#trang--mã--tab), thao tác, ngăn kéo, hộp hỏi lại, lọc, lưu.
"use strict";
const PAGES = {}, ACTS = {}, INS = {};
// page("apps", {icon, name, perm, area, menu, wide:"w"|"x", full, title(arg), draw(arg, tab, more), after(arg, tab)})
//   area: "main" | "settings" | "admin" | "bare" (không có menu). menu: mã mục menu cần tô sáng nếu khác mã trang.
const page = (id, o) => { PAGES[id] = o; };
// on("ten", (nut, data, su_kien) => {})  cho phần tử có data-act="ten"
const on = (n, f) => { if (ACTS[n]) console.error("Trùng act " + n); ACTS[n] = f; };
// onInput("ten", (o_nhap, gia_tri) => {})  cho ô có data-in="ten" (gõ hoặc đổi)
const onInput = (n, f) => { if (INS[n]) console.error("Trùng in " + n); INS[n] = f; };
const main = $("#main"), save = $("#save"), toast = $("#toast"), drawer = $("#drawer"), pal = $("#pal"), dlg = $("#ask");
let perms = new Set(), viewAs = null, HOOK = null, tid, undo, asked;
const can = p => !p || (p === "super" ? !viewAs : perms.has(p));
const lacks = p => `Cần quyền ${PERM[p] || p}. Nhờ Chủ sở hữu hoặc Quản trị cấp.`;
const ITEMS = Object.entries(MENU).flatMap(([area, g]) => g.flatMap(([group, l]) => l.map(([id, name, icon, perm]) => ({ area, group, id, name, icon, perm: perm || (area === "admin" ? "super" : "") }))));
const item = id => ITEMS.find(x => x.id === id);
function say(t, back) { undo = back; $("#t-text").textContent = t; $("#t-undo").hidden = !back; toast.hidden = false; clearTimeout(tid); tid = setTimeout(() => toast.hidden = true, back ? 6000 : 2400); }
const go = h => location.hash === "#" + h ? show() : location.hash = h;
const route = () => location.hash.slice(1).split("--");
// Vẽ lại trang đang mở, giữ chỗ cuộn và ô đang đứng
function redraw() { const a = document.activeElement, k = a?.id ? "#" + CSS.escape(a.id) : a?.dataset?.act ? `[data-act="${a.dataset.act}"]` + ["id", "v", "k"].filter(x => a.dataset[x] != null).map(x => `[data-${x}="${CSS.escape(a.dataset[x])}"]`).join("") : "", y = main.scrollTop, s = a?.selectionStart, kept = keepTools(); show(1); backTools(kept); main.scrollTop = y; if (k) { const n = $(k, main); n?.focus({ preventScroll: true }); try { if (s != null) n.setSelectionRange(s, s); } catch {} } }
// Nhớ chữ đang tìm và bộ lọc qua lần vẽ lại
const keepTools = () => $$("[data-tools]", main).map(t => ({ id: t.dataset.tools, find: $("[data-find]", t)?.value, picks: $$("[data-pick]", t).map(e => [e.id, e.value]), segs: $$(".seg[data-key]", t).map(g => [g.dataset.key, $("[aria-pressed=true]", g)?.dataset.v]) }));
function backTools(list) {
  for (const o of list) {
    const t = $(`[data-tools="${o.id}"]`, main); if (!t) continue;
    if (o.find && $("[data-find]", t)) $("[data-find]", t).value = o.find;
    for (const [id, v] of o.picks) { const e = document.getElementById(id); if (e && [...e.options].some(x => x.value === v)) e.value = v; }
    for (const [key, v] of o.segs) { const l = $$(`.seg[data-key="${key}"] button`, t); if (l.some(x => x.dataset.v === v)) l.forEach(x => x.setAttribute("aria-pressed", x.dataset.v === v)); }
    filter(o.id);
  }
}
// Báo có thay đổi chưa lưu. yes/no chạy khi bấm Lưu / Bỏ thay đổi
function dirty(o = {}) { HOOK = o; $("#s-t").textContent = o.text || "Chưa lưu thay đổi"; $("#yes").textContent = o.ok || "Lưu"; save.hidden = false; }
const clean = () => { HOOK = null; save.hidden = true; };
function openDrawer(o) { drawer.classList.toggle("wide", !!o.wide); drawer.setAttribute("aria-label", o.title.replace(/<[^>]+>/g, "")); drawer.innerHTML = `<div class="dr-b"><header>${o.pic || tile(o.icon || "info")}<div><h2>${o.title}</h2>${o.desc ? `<span class="val">${o.desc}</span>` : ""}</div>${iconBtn("close", "Đóng", { act: "close" })}</header><section>${o.body}</section>${o.foot ? `<footer>${o.foot}</footer>` : ""}</div>`; if (!drawer.open) drawer.showModal(); lists(drawer); }
const closeDrawer = () => drawer.open && drawer.close();
// Hỏi lại trước khi làm. {title, text, ok, danger, type: "chữ phải gõ đúng", body: HTML thêm, done(form)}
function ask(o) { asked = o; dlg.innerHTML = `<h2>${o.title}</h2>${o.text ? `<p>${o.text}</p>` : ""}${o.body || ""}${o.type ? field(`Gõ “${esc(o.type)}” để xác nhận`, inp("ask-t", "Gõ để xác nhận")) : ""}<div class="ak">${btn(o.no || "Huỷ", { act: "ask-no" })}${btn(o.ok || "Đồng ý", { c: o.danger ? "p bad" : "p", act: "ask-yes", off: !!o.type })}</div>`; dlg.showModal(); }
// Kiểm ô bắt buộc trong ngăn kéo hoặc trang; trả về giá trị, hoặc "" và hiện lỗi dưới ô
function need(id, msg, ok = v => v) { const e = $("#" + id), v = e.value.trim(); e.parentNode.querySelector(".fe")?.remove(); const bad = !ok(v); e.setAttribute("aria-invalid", bad); if (bad) { e.insertAdjacentHTML("afterend", `<p class="fe" role="alert">${msg}</p>`); e.focus(); return ""; } return v; }
// ---- Lọc danh sách
const FL = {};
function lists(root = main) { $$("[data-tools]", root).forEach(t => filter(t.dataset.tools)); }
function filter(id) {
  const t = $(`[data-tools="${id}"]`), ls = $$(`[data-list="${id}"]`); if (!t || !ls.length) return;
  const q = plain($("[data-find]", t)?.value || "").trim(), keys = [...$$("[data-pick]", t).map(s => [s.dataset.key, s.selectedIndex ? s.value : ""]), ...$$(".seg[data-key]", t).map(s => [s.dataset.key, $("[aria-pressed=true]", s)?.dataset.v || ""])];
  let n = 0, all = 0;
  for (const l of ls) { let k = 0; $$("[data-item]", l).forEach(r => { all++; const ok = plain(r.textContent).includes(q) && keys.every(([a, v]) => !v || (r.dataset[a] || "").split("|").includes(v)); r.hidden = !ok; k += ok; }); n += k; }
  $(`[data-count="${id}"]`).textContent = n === all ? `${n} mục` : `${n} trên ${all} mục`;
  $(`[data-nomatch="${id}"]`)?.remove(); if (all && !n) ls.at(-1).insertAdjacentHTML("afterend", `<div class="card" data-nomatch="${id}">${none("search", "Không có mục nào khớp", "", btn("Bỏ lọc", { act: "unfilter", data: { "data-id": id } }))}</div>`);
  ls.forEach(l => l.hidden = !!all && !n);
}
// ---- Vẽ
function menu(area, id) {
  const groups = MENU[area].map(([g, l]) => [g, l.filter(([k, , , p]) => can(p || (area === "admin" ? "super" : "")))]).filter(([, l]) => l.length);
  $("#nav").innerHTML = groups.map(([g, l]) => (g ? `<h2>${g}</h2>` : `<h2 class="sr">Chính</h2>`) + l.map(([k, n, i]) => `<a class="it" href="#${k}" title="${n}"${k === id ? ' aria-current="page"' : ""}>${ic(i)}<span>${n}</span>${k === "training" ? '<span class="soon">Sắp có</span>' : ""}</a>`).join("")).join("");
  $("#back").hidden = area === "main"; $("#ws").hidden = area !== "main"; $("#to-set").hidden = area !== "main";
}
const denied = p => `<div class="col">${none("lock", "Bạn chưa có quyền vào trang này", p === "super" ? "Khu này chỉ dành cho người quản trị hệ thống." : lacks(p), btn("Về trang chủ", { href: "home" }))}</div>`;
function show(keep) {
  let [h, arg, tab, ext] = route(); if (!PAGES[h]) { ext = h; h = h && !item(h) ? "404" : item(h) ? h : "home"; }
  const p = PAGES[h] || { draw: () => head(item(h).icon, item(h).name) + card(none(item(h).icon, "Chưa vẽ")) }, id = p.menu || h, me = item(id), area = p.area || me?.area || "main", perm = p.perm ?? me?.perm, no = !can(perm);
  document.body.classList.toggle("bare", area === "bare"); if (area !== "bare") menu(area, id);
  const zone = { settings: "Cài đặt", admin: "Quản trị hệ thống" }[area], name = p.name || me?.name || "", sub = !no && p.title?.(arg, tab), sep = ic("chevron-right", 14), bits = [zone && `<span>${zone}</span>`, area !== "main" && me?.group && !sub && `<span>${me.group}</span>`, sub && !p.tabbed && `<a href="#${id}">${me.name}</a>`].filter(Boolean);
  $("#crumb").innerHTML = bits.join(sep) + `<b class="ti">${bits.length ? sep : ""}${esc(sub || name)}</b>`;
  if (!keep) clean(); closeMenus();
  const body = no ? denied(perm) : p.draw(arg, tab, ext);
  main.innerHTML = p.full || no ? body : `<div class="col ${p.wide || ""}">${body}</div>`;
  if (!keep) { main.scrollTop = 0; $(".bar").classList.remove("st"); }
  document.body.classList.remove("nav"); document.title = (sub || name || "Trang") + " · Acme Studio"; lists(); $$(".tabs,.seg.nav", main).forEach(n => { const c = $("[aria-current]", n); if (c && n.scrollWidth > n.clientWidth) n.scrollLeft = c.offsetLeft - n.offsetLeft - 48; }); if (!no) p.after?.(arg, tab);
}
let applyRole = () => { const r = viewAs ? ROLES.find(x => x.id === viewAs) : null, me = person(ME); perms = new Set(r ? r.perms : [...roleOf(me.role).perms, ...(CUSTOM.find(c => c.id === me.extra)?.perms || [])]); $("#as").hidden = !r; $("#as-t").innerHTML = r ? `${ic("eye")}<span>Đang xem như <b>${esc(r.name)}</b></span>` : ""; };
// Bảng chật thì bỏ dần cột phụ ("hide" trước, "sub" sau, từ phải qua) tới khi cột chính đủ chỗ. Điện thoại tự xếp hàng bằng CSS.
function fitTables(root) {
  for (const t of $$('[role="table"][style*="--cols"]', root)) {
    const h = $(".tr.h", t); if (!h) continue;
    const all = (t.dataset.cols ??= t.style.getPropertyValue("--cols")).match(/[^\s(]+(\([^)]*\))?/g), heads = [...h.children], off = new Set();
    const put = () => { t.style.setProperty("--cols", all.filter((_, i) => !off.has(i)).join(" ")); $$(".tr", t).forEach(r => [...r.children].forEach((c, i) => c.classList.toggle("off", off.has(i)))); };
    if (all.length !== heads.length) continue; put(); if (innerWidth <= 640) continue;
    const main = all.findIndex(c => c.includes("fr")), order = ["hide", "sub"].flatMap(k => heads.map((c, i) => i).filter(i => i !== main && heads[i].textContent.trim() && heads[i].classList.contains(k)).reverse());
    const tight = () => t.offsetWidth && heads[main] && (heads[main].offsetWidth < 170 || t.scrollWidth > t.clientWidth + 1);
    while (tight() && order.length) { off.add(order.shift()); put(); }
  }
}
for (const box of [main, drawer]) new MutationObserver(() => fitTables(box)).observe(box, { childList: true, subtree: true });
addEventListener("resize", () => { fitTables(main); fitTables(drawer); });
// ---- Thao tác có sẵn
const closeMenus = x => $$(".mn-l:not([hidden])").forEach(m => { if (m !== x) { m.hidden = true; m.previousElementSibling?.setAttribute("aria-expanded", "false"); } });
on("menu", b => { const m = b.nextElementSibling, open = m.hidden; closeMenus(); m.hidden = !open; b.setAttribute("aria-expanded", open); if (!open) return; const r = b.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight; m.style.left = Math.max(8, Math.min(m.dataset.side === "left" ? r.left : r.right - w, innerWidth - w - 8)) + "px"; m.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4) + "px"; const o = m.closest("dialog"); if (o) { const q = o.getBoundingClientRect(); m.style.left = parseFloat(m.style.left) + "px"; m.style.top = parseFloat(m.style.top) + "px"; void q; } $("button,a", m)?.focus(); });
on("close", closeDrawer); on("ask-no", () => dlg.close()); on("ask-yes", () => { const o = asked; if (o.check && !o.check()) return; const v = Object.fromEntries($$("input,select,textarea", dlg).map(e => [e.id, e.value])); dlg.close(); o.done?.(v); });
on("seg", b => $$("button", b.parentNode).forEach(x => x.setAttribute("aria-pressed", x === b)));
on("filter", b => { ACTS.seg(b); filter(b.closest("[data-tools]").dataset.tools); });
on("unfilter", (b, d) => { const t = $(`[data-tools="${d.id}"]`); $$("[data-find]", t).forEach(i => i.value = ""); $$("select", t).forEach(s => s.selectedIndex = 0); $$(".seg[data-key]", t).forEach(s => ACTS.seg($("button", s))); filter(d.id); ($("input,select,button", t))?.focus(); });
on("copy", async b => { const t = $("pre", b.parentNode).textContent; try { await navigator.clipboard.writeText(t); say("Đã sao chép"); } catch { say("Trình duyệt chặn sao chép. Hãy bôi đen rồi chép."); } });
on("as-exit", () => { viewAs = null; applyRole(); show(); say("Đã thoát xem thử"); });
document.addEventListener("click", e => {
  const b = e.target.closest("button,a"); if (!b?.matches('[data-act="menu"]')) closeMenus();
  if (!b || b.disabled) return; const d = { ...b.dataset };
  if (viewAs && d.act && VIEW_BLOCK.test(d.act)) return say("Đang xem thử, không lưu gì.");
  if (d.act) { const f = ACTS[d.act]; f ? f(b, d, e) : console.error("Chưa có act " + d.act); }
  if (d.say) say(d.say);
});
// Khi xem thử một vai trò, các thao tác ghi bị bỏ qua
const VIEW_BLOCK = /(^|-)(save|add|del|create|remove|publish|invite|set|run|send|approve|reject)(-|$)/;
document.addEventListener("input", e => { const t = e.target, d = t.dataset; if (d.find) filter(d.find); else if (t.id === "p-in") find(t.value); else if (t.id === "ask-t") $('[data-act="ask-yes"]', dlg).disabled = t.value.trim() !== asked.type; if (d.in && t.type !== "checkbox" && t.type !== "radio" && t.tagName !== "SELECT") INS[d.in]?.(t, t.value); if (d.dirty != null && t.type !== "checkbox") dirty({ yes: () => say("Đã lưu thay đổi"), no: () => show(1) }); });
document.addEventListener("change", e => { const t = e.target, d = t.dataset; if (d.pick) filter(d.pick); if (d.in && (t.type === "checkbox" || t.type === "radio" || t.tagName === "SELECT")) { if (!INS[d.in]) console.error("Chưa có in " + d.in); INS[d.in]?.(t, t.type === "checkbox" ? t.checked : t.value); } else if (d.now != null || (t.matches(".sw") && d.in == null && d.dirty == null)) say(viewAs ? "Đang xem thử, không lưu gì." : "Đã lưu"); if (d.dirty != null) dirty({ yes: () => say("Đã lưu thay đổi"), no: () => show(1) }); });
addEventListener("hashchange", () => { for (const d of [drawer, pal, dlg]) if (d.open) d.close(); show(); });
main.addEventListener("scroll", () => { $(".bar").classList.toggle("st", main.scrollTop > 60); closeMenus(); });
for (const d of [drawer, pal]) d.addEventListener("click", e => { if (e.target === d) d.close(); });
// ---- Tìm nhanh
let cur = 0;
// Trang con không có trong menu nhưng tìm được: [địa chỉ, icon, tên, thuộc trang, quyền]
const SUBPAGES = [["events", "zap", "Sự kiện kích hoạt", "Vận hành", "app:read"], ["monitoring--spend", "activity", "Chi phí", "Vận hành", "log:read"], ["monitoring--traces", "activity", "Truy vết", "Vận hành", "log:read"], ["monitoring--security--log", "shield", "Nhật ký thao tác", "Vận hành", "audit:read"], ["marketplace", "box", "Danh mục kết nối", "Tích hợp", "provider:read"], ["account", "user", "Tài khoản của tôi", "Trang", ""]];
function find(q = "") { q = plain(q).trim(); const l = [...ITEMS.filter(x => can(x.perm)).map(x => [x.id, x.icon, x.name, { settings: "Cài đặt", admin: "Hệ thống" }[x.area] || "Trang"]), ...INTEGRATIONS.slice(1).filter(([id]) => can(PAGES[id]?.perm)).map(([id, n]) => [id, "plug", n, "Tích hợp"]), ...SUBPAGES.filter(x => can(x[4])).map(x => x.slice(0, 4)), ...(can("app:read") ? APPS.map(a => ["app--" + a.id, APP_TYPES[a.type][1], a.name, "Ứng dụng"]) : []), ...(can("dataset:read") ? DATASETS.map(d => ["dataset--" + d.id, "book", d.name, "Kho tri thức"]) : [])].filter(x => plain(x[2] + " " + x[3]).includes(q)).slice(0, q ? 12 : 10); cur = 0; $("#p-ls").innerHTML = l.map(([h, i, n, k], j) => `<li><a href="#${h}" class="${j ? "" : "cur"}">${ic(i)}${esc(n)}<small>${k}</small></a></li>`).join("") || `<li class="empty sm">Không thấy gì tên như vậy.</li>`; }
const openPal = () => { $("#p-in").value = ""; find(); pal.showModal(); };
$("#find").onclick = openPal;
addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.open ? pal.close() : openPal(); } if (e.key === "Escape") { const m = $(".mn-l:not([hidden])"); if (m) { e.preventDefault(); m.previousElementSibling.focus(); closeMenus(); } document.body.classList.remove("nav"); } if ((e.key === "ArrowDown" || e.key === "ArrowUp") && document.activeElement?.closest(".mn-l")) { e.preventDefault(); const l = $$("button,a", document.activeElement.closest(".mn-l")), i = l.indexOf(document.activeElement); l[(i + (e.key === "ArrowDown" ? 1 : l.length - 1)) % l.length].focus(); } });
$("#p-in").addEventListener("keydown", e => { if (e.isComposing) return; const l = $$("#p-ls a"); if (!l.length) return; if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); l[cur].classList.remove("cur"); cur = (cur + (e.key === "ArrowDown" ? 1 : l.length - 1)) % l.length; l[cur].classList.add("cur"); l[cur].scrollIntoView({ block: "nearest" }); } if (e.key === "Enter") { const h = l[cur].getAttribute("href").slice(1); pal.close(); go(h); } });
$("#no").onclick = () => { const h = HOOK; clean(); h?.no?.(); }; $("#yes").onclick = () => { if (viewAs) return say("Đang xem thử, không lưu gì."); const h = HOOK; if (h?.keep) return h.yes(); clean(); h?.yes?.(); };
$("#t-undo").onclick = () => { toast.hidden = true; undo?.(); };
$("#burger").onclick = () => { document.body.classList.add("nav"); $("#nav a").focus(); }; $("#scrim").onclick = () => document.body.classList.remove("nav");
$("#fold").onclick = () => { const f = document.body.classList.toggle("fold-nav"); $("#fold").setAttribute("aria-label", f ? "Mở rộng menu" : "Thu gọn menu"); };
on("theme", () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme !== "dark" ? "dark" : "light"; });
if (!document.documentElement.dataset.theme) document.documentElement.dataset.theme = matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light";
