// Đầu trang và tab dùng chung cho mọi trang của một ứng dụng
"use strict";
const isFlow = a => a.type === "workflow" || a.type === "chatflow";
// cur: "" dàn dựng | "assistant" dựng bằng AI | "deploy" | "api" | "logs" | "monitoring"
const appHead = (a, cur = "", actions = "") => head(appIcon(a, 1), esc(a.name), `<span class="tags">${APP_TYPES[a.type][0]}${a.st === "on" ? st("ok", "check-circle", "Bản " + a.ver + " đang dùng") : pill("draft")}${level(a.level)}</span>`, actions) +
  `<nav class="tabs" aria-label="Mục trong ứng dụng">${[["", "Dàn dựng"], isFlow(a) && ["assistant", "Dựng bằng AI"], ["deploy", "Triển khai"], ["api", "Truy cập API"], can("log:read") && ["logs", "Nhật ký"], can("log:read") && ["monitoring", "Quan trắc"]].filter(Boolean).map(([k, t]) => `<a href="#${isFlow(a) && (!k || k === "assistant") ? "workflow" : "app"}--${a.id}${k ? "--" + k : ""}"${k === cur ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav>`;
