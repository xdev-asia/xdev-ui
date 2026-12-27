// Trang chủ: AI đang được dùng ra sao, và việc gì đang chờ bạn quyết.
"use strict";
{
  const S = { days: 7, all: 0 };
  const spent = () => sum(APPS.map(a => a.cost)), month = () => spent() / NOW.day * NOW.days;
  // Việc chờ quyết: [mức, icon, tên, vì sao, chữ nút, trang, quyền]
  const todo = () => { const e = app("email"), r = Math.round(e.fail / sum(e.runs) * 100), k = spent() / BUDGET * 100; return [
    ["bad", "alert", `Lỗi ${r}% số lượt ở ${e.name}`, `${num(e.fail)} trên ${num(sum(e.runs))} lượt lỗi, chủ yếu do chạy quá lâu.`, "Xem lượt lỗi", "app--email--logs", "log:read"],
    ["bad", "list-checks", "2 kết quả AI bị chấm lỗi nghiêm trọng", "Ứng dụng: Tra cứu hợp đồng.", "Xem kết quả", "reviews", "review:label"],
    ["wait", "hand", "3 lượt đang chờ người duyệt", "Lượt chờ lâu nhất đã 5 giờ.", "Mở lượt chờ", "app--dieu-phoi--logs", "log:read"],
    ["wait", "activity", "Sắp hết hạn mức của workspace", `Đã dùng ${usd(spent())} trên ${usd(BUDGET)}, tức ${pct(k)}.`, "Sửa hạn mức", "workspace", "quota:manage"],
    ["wait", "shield", `${PEOPLE.filter(p => !p.mfa).length} thành viên chưa bật xác thực hai bước`, PEOPLE.filter(p => !p.mfa).map(p => p.name).join(", "), "Xem thành viên", "members", "member:change_role"],
    ["info", "key", "2 khoá API không có hạn dùng", "Khoá bị lộ thì vẫn dùng được cho tới khi có người thu hồi.", "Xem khoá API", "api-keys", "apikey:create"],
    ["info", "package", "1 ứng dụng không ai dùng 90 ngày qua", "Lọc hồ sơ tuyển dụng.", "Xem ứng dụng", "app--tuyen-dung", "app:delete"]].filter(t => can(t[6])); };
  // Kết luận cho từng ứng dụng
  const verdict = a => { const n = sum(a.runs), f = n ? a.fail / n : 0; return a.st === "draft" ? null : !n ? ["", "pause", "Cân nhắc dừng", "90 ngày không ai dùng"] : f > .1 ? ["bad", "alert", "Cần sửa", `${num(a.fail)} lượt lỗi, do chạy quá lâu`] : !a.like ? ["wait", "help", "Chưa rõ chất lượng", "Chạy nhiều mà chưa ai đánh giá"] : a.like >= 90 && n > 1e4 ? ["ok", "arrow-up", "Có thể mở rộng", "Ít lỗi, được chấp nhận"] : ["", "check", "Ổn định", ""]; };
  page("home", { wide: "x", draw() {
    if (!can("log:read")) return head("home", "Trang chủ", `Xin chào, ${person(ME).name}.`) + sec("Bắt đầu từ đâu?") + grid("", [["layers", "Ứng dụng", "Mở và dùng ứng dụng đã xuất bản.", "apps"], ["bot", "Agent", "Xem các agent của workspace.", "agents"], ["book", "Tri thức", "Tìm trong các kho tài liệu bạn được xem.", "datasets"]].map(([i, n, d, h]) => gcard({ pic: tile(i), name: n, desc: d, href: h })));
    const days = S.days === 7 ? RUNS_BY_DAY.slice(-7) : RUNS_BY_DAY, runs = sum(days), prev = sum(RUNS_BY_DAY.slice(0, 7)), fail = sum(APPS.map(a => a.fail)), t = todo(), show = S.all ? t : t.slice(0, 4), up = Math.round((runs / prev - 1) * 100);
    const vs = APPS.map(a => [a, verdict(a)]).filter(x => x[1]).sort((a, b) => ["Cần sửa", "Cân nhắc dừng", "Chưa rõ chất lượng", "Có thể mở rộng", "Ổn định"].indexOf(a[1][2]) - ["Cần sửa", "Cân nhắc dừng", "Chưa rõ chất lượng", "Có thể mở rộng", "Ổn định"].indexOf(b[1][2]));
    const VW = [{ h: "Ứng dụng", w: "minmax(0,1.3fr)" }, { h: "Kết luận", w: "minmax(0,1.4fr)", c: "sub" }, { h: "Lượt", w: "80px", c: "n" }, { h: "Lỗi", w: "70px", c: "n hide" }, { h: "Được chấp nhận", w: "110px", c: "n hide" }, { h: "Chi phí", w: "110px", c: "n hide" }];
    return head("home", "Trang chủ", `${NOW.week}, ${NOW.day}/${NOW.month}. ${t.length ? `Có ${t.length} việc đang chờ bạn quyết.` : "Không có việc nào chờ bạn."}`, seg("home-d", "Khoảng thời gian", [[7, "7 ngày"], [14, "14 ngày"]], S.days, { act: "home-days" }) + btn("Báo cáo chi tiết", { href: "monitoring" })) +
      nums([["Lượt phục vụ", num(runs), S.days === 7 ? `${up >= 0 ? "Tăng" : "Giảm"} ${Math.abs(up)}% so với kỳ trước` : "Không tính lượt chạy thử"], ["Chạy thành công", pct(100 - fail / sum(RUNS_BY_DAY.slice(-7)) * 100, 1), `${num(fail)} lượt lỗi trong 7 ngày`], ["Kết quả được chấp nhận", "92%", "1.284 lần người dùng đánh giá"], ["Chi phí model", usd(spent()), `Từ đầu tháng ${NOW.month}`]]) +
      two((t.length ? card(cardHead("Cần quyết định", "Việc gấp đứng trước. Chỉ hiện việc bạn có quyền làm."), `<div class="gap"></div>`, ...show.map(([k, i, n, d, b, h]) => row(n, d, btn(b, { href: h }), { pre: `<span class="dot ${k}">${ic(i, 18)}</span>` })), t.length > 4 ? foot(lk(S.all ? "Thu gọn" : `Xem thêm ${t.length - 4} việc`, { act: "home-more" })) : "") : card(none("check", "Không có việc nào đang chờ bạn quyết", "Đã kiểm lỗi, hạn mức, đánh giá và quyền truy cập."))) +
        card(cardHead("Nhịp sử dụng", `Cao nhất ${num(Math.max(...days))} lượt một ngày.`), dayChart(days, "lượt")),
        `<div class="card budget"><p>Chi phí tháng này</p><strong>${usd(spent())}</strong><div class="meter" style="--p:${NOW.day / NOW.days * 100}%"><i style="width:${spent() / BUDGET * 100}%"></i><u title="Hôm nay"></u></div><p>${pct(spent() / BUDGET * 100)} hạn mức ${usd(BUDGET)}, đã qua ngày ${NOW.day} trên ${NOW.days}. Nếu giữ nhịp này, cả tháng khoảng ${usd(month())}${month() > BUDGET ? ", vượt hạn mức" : ""}.</p></div>` +
        card(cardHead("Vì sao lỗi", "Lượt lỗi trong 7 ngày, gộp theo nguyên nhân"), bars([["Chạy quá lâu", 1921], ["Gọi model không được", 61], ["Dữ liệu gửi vào sai", 27], ["Bị chính sách chặn", 11]].map(([a, b]) => [a, num(b), b])))) +
      sec("Ứng dụng nào nên mở rộng, sửa hay dừng", "Theo số lượt, tỷ lệ lỗi và đánh giá trong 7 ngày.", lk("Cách xếp kết luận", { act: "home-rules" })) +
      table("Kết luận theo ứng dụng", VW, vs.map(([a, v]) => [cell(appIcon(a), a.name, APP_TYPES[a.type][0], { href: "app--" + a.id }), st(v[0], v[1], v[2]) + (v[3] ? `<small>${v[3]}</small>` : ""), num(sum(a.runs)), num(a.fail), a.like ? pct(a.like) : "–", a.cost ? usd(a.cost) : "–"])); } });
  on("home-days", (b, d) => { S.days = +d.v; redraw(); });
  on("home-more", () => { S.all = !S.all; redraw(); });
  on("home-rules", () => openDrawer({ icon: "info", title: "Cách xếp kết luận", body: facts([["Cần sửa", "Có kết quả bị chấm lỗi nghiêm trọng, hoặc lỗi từ 10% số lượt."], ["Cân nhắc dừng", "Đã xuất bản, 90 ngày không ai dùng và không quy trình nào gọi tới."], ["Chưa rõ chất lượng", "Chạy từ 100 lượt mà không có đánh giá nào."], ["Có thể mở rộng", "Ít lỗi, từ 90% được chấp nhận và lượt không giảm."], ["Ổn định", "Có lượt chạy và không rơi vào các trường hợp trên."]]) }));
}
