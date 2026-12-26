// Generated from the design-system artifact previews. h = React.createElement, X = @xdev-asia/ui.
// @ts-nocheck
import * as React from "react";

export const previews: Record<string, { style: React.CSSProperties; render: (X: any, h: any) => any }> = {
  "ActivityBar": {
    style: {"padding": "16px", "height": "348px", "display": "flex"},
    render: (X, h) => {
    var el;
    el = h(X.ActivityBar, { active: "terminal", changeCount: 7 });
    return el;
    },
  },
  "AgentChip": {
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.AgentChip, { profile: "claude", title: "Claude" }),
      h(X.AgentChip, { profile: "codex", title: "Codex" }),
      h(X.AgentChip, { profile: "custom", letter: "G", title: "Custom profile" }));
    return el;
    },
  },
  "Comment": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "padding": "16px", "maxWidth": "420px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Comment, { author: "Maya Chen", time: "2h ago", location: "src/app.ts:12" }, "Why this change?"),
      h(X.Comment, { author: "review-bot", bot: true, botLabel: "Bot", state: "resolved", stateLabel: "Resolved" }, "Looks fine."));
    return el;
    },
  },
  "ServiceGraph": {
    style: {"display": "flex", "flexDirection": "column", "gap": "16px", "padding": "16px", "maxWidth": "760px"},
    render: (X, h) => {
    function Live() {
      var s = React.useState("sandbox"); var sel = s[0], setSel = s[1];
      return h(X.ServiceGraph, {
        label: "Path of one failed request", selectedId: sel, onSelect: setSel,
        nodes: [
          { id: "api", label: "ai-studio-api", kind: "Service", detail: "1 request · 3.1 s" },
          { id: "worker", label: "ai-studio-worker", kind: "Service", detail: "1 task" },
          { id: "pg", label: "postgresql", kind: "Database", detail: "42 queries" },
          { id: "llm", label: "openai", kind: "LLM", detail: "4 calls" },
          { id: "sandbox", label: "sandbox", kind: "HTTP", detail: "1 call · 1 failed", tone: "danger" },
          { id: "redis", label: "redis", kind: "Cache", detail: "9 calls · slow", tone: "warn" }],
        edges: [
          { source: "api", target: "worker", calls: 1, detail: "1 call" },
          { source: "api", target: "pg", calls: 30, detail: "30 calls" },
          { source: "api", target: "llm", calls: 4, detail: "4 calls" },
          { source: "api", target: "sandbox", calls: 1, detail: "1 call, 1 failed", tone: "danger" },
          { source: "worker", target: "pg", calls: 12, detail: "12 calls" },
          { source: "worker", target: "redis", calls: 9, detail: "9 calls, slow", tone: "warn" }] });
    }
    return h(React.Fragment, null,
      h(Live),
      // Read only (no onSelect), then empty.
      h(X.ServiceGraph, { label: "Read only", nodes: [{ id: "a", label: "web" }, { id: "b", label: "api" }], edges: [{ source: "a", target: "b", calls: 3 }] }),
      h(X.ServiceGraph, { label: "Empty", nodes: [], edges: [] }));
    },
  },
  "TraceWaterfall": {
    style: {"display": "flex", "flexDirection": "column", "gap": "16px", "padding": "16px", "maxWidth": "760px"},
    render: (X, h) => {
    function Live() {
      var s = React.useState(null); var sel = s[0], setSel = s[1];
      return h(X.TraceWaterfall, { selectedId: sel, onSelect: setSel, spans: [
        { id: "1", label: "POST /service/apps/{app_id}/runs", service: "ai-studio-api", status: "unset", startMs: 0, durationMs: 3090, detail: "422" },
        { id: "2", parentId: "1", label: "SELECT", service: "ai-studio-api", status: "unset", startMs: 4, durationMs: 3 },
        { id: "3", parentId: "1", label: "chat", service: "ai-studio-api", status: "ok", startMs: 12, durationMs: 880, detail: "openai · gpt-oss-120b" },
        { id: "4", parentId: "3", label: "POST", service: "ai-studio-api", status: "ok", startMs: 14, durationMs: 860, detail: "token-api.fpt.ai" },
        { id: "5", parentId: "1", label: "POST", service: "ai-studio-api", status: "error", startMs: 900, durationMs: 2005, detail: "sandbox · ConnectTimeout" }] });
    }
    return h(React.Fragment, null,
      h(Live),
      // Read only, then empty.
      h(X.TraceWaterfall, { spans: [{ id: "r", label: "GET /console/api/me", status: "ok", startMs: 0, durationMs: 9 }] }),
      h(X.TraceWaterfall, { spans: [], labels: { list: "Empty trace" } }));
    },
  },
  "RunTimeline": {
    style: {"padding": "16px", "maxWidth": "360px"},
    render: (X, h) => h(X.RunTimeline, { steps: [
      { id: "1", label: "Check out branch", status: "done", at: "14:02", durationMs: 1200 },
      { id: "2", label: "Run tests", status: "failed", at: "14:05", durationMs: 42000 },
      { id: "3", label: "Open pull request", status: "skipped" }] }),
  },
  "ReviewComment": {
    style: {"padding": "16px", "maxWidth": "420px"},
    render: (X, h) => h(X.ReviewComment, { file: "src/session.ts", line: 42, author: "Maya Chen", time: "2h ago", body: "This retry never gives up. Cap it.", suggestion: "for (let i = 0; i < MAX_RETRIES; i++) {", onResolve: function () {} }),
  },
  "SettingsLayout": {
    style: {"padding": "16px", "maxWidth": "720px"},
    render: (X, h) => h(X.SettingsLayout, { previewLabel: "Example: asks before it invites someone", preview: "That changes the workspace, so please confirm." },
      h(X.FormSection, { layout: "plain", title: "Assistant" },
        h(X.SettingRow, { controlId: "sl-on", label: "Turn on the assistant", description: "Shows its button in the top bar.", control: h(X.Switch, { id: "sl-on", "aria-describedby": "sl-on-hint", defaultChecked: true }) }))),
  },
  "SettingsShell": {
    style: {"padding": "16px", "height": "320px", "maxWidth": "720px"},
    render: (X, h) => h(X.SettingsShell, {
      groups: [{ id: "g", label: "General", items: [{ id: "appearance", label: "Appearance", keywords: ["theme"] }, { id: "language", label: "Language" }] }],
      value: "appearance", onChange: function () {}, query: "", onQuery: function () {},
    }, h(X.SettingRow, { id: "appearance", label: "Appearance", description: "Dark or light" })),
  },
  "AgentRow": {
    style: {"display": "flex", "flexDirection": "column", "gap": "8px", "padding": "16px", "maxWidth": "480px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.AgentRow, { name: "Claude", cli: "claude", summary: "Sonnet 5.5 · work account", expanded: true, onToggle: function () {} }, "Profile form goes here."),
      h(X.AgentRow, { name: "Codex", cli: "codex", summary: "Default model", expanded: false, onToggle: function () {} })),
  },
  "ReactionBar": {
    style: {"display": "flex", "gap": "12px", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(X.ReactionBar, { onToggle: function () {}, items: [
      { key: "up", label: "Thumbs up", symbol: h(X.Icon, { name: "check-circle" }), count: 2, mine: true },
      { key: "heart", label: "Heart", symbol: h(X.Icon, { name: "star" }), count: 0, mine: false }] });
    return el;
    },
  },
  "Avatar": {
    style: {"display": "flex", "gap": "12px", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Avatar, { name: "Duy Tran", size: "sm" }),
      h(X.Avatar, { name: "Duy Tran" }),
      h(X.Avatar, { name: "Trần Đức Duy", size: "lg" }));
    return el;
    },
  },
  "PanZoom": {
    style: {"display": "flex", "height": "160px", "width": "320px", "padding": "16px"},
    render: (X, h) => h(X.PanZoom, { zoom: 1, x: 0, y: 0, label: "Preview", onZoom() {}, onPan() {} },
      h("div", { style: { width: 240, height: 120, background: "var(--x-color-surface-2)" } })),
  },
  "FlowMap": {
    style: {"display": "flex", "flexDirection": "column", "height": "240px", "width": "420px", "padding": "16px"},
    render: (X, h) => h(X.FlowMap, { label: "Traffic", hub: { name: "LLM gateway" }, sources: [
      { id: "ci", name: "CI bot", text: "CI", color: "slateblue", detail: "128 requests", active: true, weight: 1 },
    ], nodes: [
      { id: "openai", name: "OpenAI", text: "OA", color: "seagreen", detail: "128 requests", active: true, weight: 1 },
      { id: "groq", name: "Groq", text: "GQ", color: "tomato" },
    ] }),
  },
  "NodeEditor": {
    style: {"display": "flex", "flexDirection": "column", "height": "260px", "width": "560px", "padding": "16px"},
    render: (X, h) => h(X.NodeEditor, { label: "Workflow", selected: "script", onSelect() {}, onMove() {}, onConnect() {}, onDelete() {}, nodes: [
      { id: "topic", x: 0, y: 0, title: "Topic", detail: "Done", icon: "sparkle", state: "done", inputs: [], outputs: [{ id: "out" }] },
      { id: "script", x: 312, y: 0, title: "Script", detail: "Running · gpt-x", icon: "file-text", state: "running", inputs: [{ id: "in" }], outputs: [{ id: "out" }] },
      { id: "voice", x: 624, y: 0, title: "Voice", detail: "Pick a voice", icon: "mic", invalid: true, inputs: [{ id: "in" }], outputs: [{ id: "out" }] },
    ], edges: [
      { id: "e1", from: "topic", fromPort: "out", to: "script", toPort: "in" },
      { id: "e2", from: "script", fromPort: "out", to: "voice", toPort: "in" },
    ] }),
  },
  "RouteDiagram": {
    style: {"display": "flex", "flexDirection": "column", "width": "560px", "padding": "16px"},
    render: (X, h) => h(X.RouteDiagram, { label: "Request route",
      inputs: [{ id: "agents", label: "Coding agents", icon: "terminal" }, { id: "apps", label: "Your apps", icon: "code" }],
      hub: { name: "LLM gateway", mark: h(X.BrandMark, { variant: "tile", size: 40 }) },
      outputs: [{ id: "subs", label: "Subscriptions", icon: "accounts" }, { id: "keys", label: "API keys", icon: "key", detail: "3 providers" }] }),
  },
  "EndpointPanel": {
    style: {"display": "flex", "flexDirection": "column", "width": "640px", "padding": "16px"},
    render: (X, h) => h(X.EndpointPanel, { title: "Endpoint", description: "Set this as the base URL in any OpenAI or Anthropic client.", url: "https://gateway.example.dev/v1", urlLabel: "Base URL", paths: ["/v1/chat/completions", "/v1/messages", "/v1/models"] }),
  },
  "ZoomBar": {
    style: {"display": "flex", "gap": "12px", "alignItems": "center", "padding": "16px"},
    render: (X, h) => h(X.ZoomBar, { zoom: 100, onZoomOut() {}, onFit() {}, onZoomIn() {}, onActual() {} }),
  },
  "Badge": {
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Badge, { status: "new" }, "new"),
      h(X.Badge, { status: "changed" }, "changed"),
      h(X.Badge, { status: "unchanged" }, "unchanged"),
      h(X.Badge, { status: "foreign" }, "foreign"),
      h(X.Badge, { tone: "danger" }, "failed"),
      h(X.Badge, null, "neutral"),
      h(X.Badge, { tone: "neutral", title: "Not published yet" }, "draft"),
      h(X.Badge, { tone: "accent" }, "internal"),
      h(X.Badge, { tone: "ok" }, "active"),
      h(X.Badge, { tone: "warn" }, "pending"));
    return el;
    },
  },
  "Banner": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "alignItems": "flex-start", "padding": "16px", "width": "520px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Banner, { title: "3 files are owned by another kit.", action: h(X.Button, { variant: "secondary" }, "Review") }, "They will be skipped when you sync."),
      h(X.Banner, { title: "Agent CLI not found on PATH." }),
      h(X.Banner, { tone: "info", title: "Exports run overnight." }),
      h(X.Banner, { tone: "ok", title: "All payments are reconciled." }),
      h(X.Banner, { tone: "danger", title: "Payment provider is down." }, "New orders fail until it is back."));
    return el;
    },
  },
  "BrandMark": {
    style: {"display": "flex", "gap": "32px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.BrandMark, { size: 32 }),
      h(X.BrandMark, { variant: "tile", size: 32 }),
      h(X.BrandMark, { variant: "lockup", size: 28 }),
      h(X.BrandMark, { variant: "tile", size: 64 }),
      h(X.BrandMark, { variant: "tile", size: 64, system: "ui" }),
      h(X.BrandMark, { variant: "lockup", size: 28, system: "ui" }),
      h(X.BrandMark, { size: 32, system: "studio" }),
      h(X.BrandMark, { variant: "tile", size: 32, system: "studio" }),
      h(X.BrandMark, { variant: "tile", size: 64, system: "studio" }),
      h(X.BrandMark, { variant: "lockup", size: 28, system: "studio" }));
    return el;
    },
  },
  "Button": {
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Button, { variant: "primary" }, "Create session"),
      h(X.Button, { variant: "secondary", icon: "plus" }, "New tab"),
      h(X.Button, { variant: "secondary" }, "Cancel"),
      h(X.Button, { variant: "danger" }, "Delete"),
      h(X.Button, { variant: "ghost" }, "Show more"),
      h(X.Button, { variant: "link", href: "#" }, "Read the docs"),
      h(X.Button, { size: "sm", variant: "secondary" }, "Small"),
      h(X.Button, { variant: "secondary", disabled: true }, "Disabled"),
      h(X.Button, { variant: "primary", icon: "save", busy: true }, "Save"),
      h(X.Button, { variant: "secondary", iconEnd: "chevron" }, "More filters"),
      h(X.Button, { variant: "link", href: "#", iconEnd: "external" }, "Status page"));
    return el;
    },
  },
  "PaletteTrigger": {
    style: {"display": "flex", "width": "240px", "padding": "16px"},
    render: (X, h) => h(X.PaletteTrigger, { onOpen() {}, hotkey: false }),
  },
  "CommandPalette": {
    style: {"padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(X.CommandPalette, {
      title: "Go to", defaultQuery: "auth",
      filters: ["All", "Sessions", "Files", "Commands"],
      sections: [
        { title: "Sessions", rows: [
          { title: "fix-auth-redirect", detail: "claude · working", state: "working" },
          { title: "auth-e2e", detail: "codex · waiting", state: "waiting" }
        ]},
        { title: "Files", rows: [
          { title: "src/auth/redirect.ts", detail: "apps/web", icon: "docs" },
          { title: "docs/auth.md", detail: "docs", icon: "docs" }
        ]},
        { title: "Commands", rows: [{ title: "Rotate auth token", detail: "Accounts", icon: "accounts" }] }
      ]
    });
    return el;
    },
  },
  "Dialog": {
    style: {"padding": "0", "position": "relative", "height": "244px"},
    render: (X, h) => {
    var el;
    el = h("div", { style: { position: "absolute", inset: 0 } }, h(X.Dialog, {
      title: "Kill session fix-auth-redirect?",
      confirmLabel: "Kill session", alert: true,
      onCancel: function () {}, onConfirm: function () {}
    }, "The agent stops at once. Uncommitted changes stay in the worktree."));
    return el;
    },
  },
  "ConfirmDialog": {
    style: {"display": "grid", "gap": "12px", "padding": "16px", "width": "520px", "maxWidth": "100%"},
    render: (X, h) => h(ConfirmDialogDemo, { X: X }),
  },
  "Drawer": {
    style: {"padding": "0", "position": "relative", "height": "280px"},
    render: (X, h) => h(X.Drawer, { title: "Edit banner", description: "Shown at the top of the home page", modal: false, onClose: function () {},
      footer: h(React.Fragment, null, h(X.Button, { variant: "secondary" }, "Cancel"), h(X.Button, null, "Save")) },
      h(X.Field, { label: "Title", defaultValue: "Autumn sale" })),
  },
  "FileDrop": {
    style: {"padding": "16px", "width": "360px"},
    render: (X, h) => h(X.FileDrop, { label: "Attachments", accept: "image/*,.pdf", maxSize: 5242880, multiple: true, onFiles: function () {}, onRemove: function () {},
      items: [{ id: "1", name: "contract.pdf", size: 820000 }, { id: "2", name: "banner.png", size: 1400000, progress: 45 }] }),
  },
  "FormDialog": {
    style: {"padding": "0", "position": "relative", "height": "300px"},
    render: (X, h) => h("div", { style: { position: "absolute", inset: 0 } }, h(X.FormDialog, { title: "New user", description: "They receive an email to set a password.",
      submitLabel: "Create user", modal: false, onSubmit: function () {}, onCancel: function () {} }, h(X.Field, { label: "Email", type: "email" }))),
  },
  "SaveBar": {
    style: {"padding": "16px", "width": "520px"},
    render: (X, h) => h(X.SaveBar, { dirty: true, onSave: function () {}, onDiscard: function () {} }),
  },
  "SiteShell": {
    style: {"width": "520px", "height": "260px", "overflow": "hidden"},
    render: (X, h) => h(X.SiteShell, { brand: h("a", { href: "#" }, h(X.BrandMark, { variant: "mark", size: 20 }), h("span", null, "xDev account")),
      actions: h(X.Select, { icon: "globe", "aria-label": "Language", options: [{ value: "en", label: "English" }, { value: "vi", label: "Tiếng Việt" }] }),
      links: [{ href: "#privacy", label: "Privacy" }, { href: "#terms", label: "Terms" }], linksLabel: "Legal" }, h(X.PageHeader, { title: "Your account" })),
  },
  "AuthShell": {
    // Default (built-in pattern, follows the page theme), then `backdrop`: a dark picture filling the showcase.
    style: {"display": "grid", "gap": "16px", "width": "720px"},
    render: (X, h) => {
      const backdrop = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">'
        + '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171d33"/><stop offset="1" stop-color="#06080e"/></linearGradient></defs>'
        + '<rect width="400" height="500" fill="url(#g)"/><path d="M0 90C140 120 260 200 400 250M0 250C140 200 260 120 400 90" stroke="#5b8cff" stroke-width="18" fill="none" opacity=".55"/>'
        + '<circle cx="200" cy="170" r="9" fill="#ff7a3d"/></svg>');
      const shell = (extra) => h("div", { style: { height: "420px", overflow: "hidden" } }, h(X.AuthShell, { brand: h(React.Fragment, null, h(X.BrandMark, { variant: "tile", size: 24 }), h("span", null, "xDev account")),
        actions: h(X.Select, { icon: "globe", "aria-label": "Language", options: [{ value: "en", label: "English" }, { value: "vi", label: "Tiếng Việt" }] }),
        headline: "One account for every xDev tool", tagline: "Sign in once; the app, the console and the CLI follow.", footer: "© 2026 xDev", ...extra },
        h(X.Stack, { gap: 3 }, h("h1", null, "Welcome back"), h(X.Field, { label: "Email", type: "email" }), h(X.Button, { variant: "primary" }, "Sign in"))));
      return h(React.Fragment, null, shell({}), shell({ backdrop }));
    },
  },
  "AccountMenu": {
    style: {"display": "flex", "justifyContent": "flex-end", "padding": "16px", "width": "320px"},
    render: (X, h) => h(X.AccountMenu, { label: "Account", name: "Trần Đức Duy", detail: "duy@example.com", portal: false, items: [{ label: "Profile", href: "#profile" }, { type: "separator" }, { label: "Sign out" }] }),
  },
  "Identity": {
    style: {"display": "grid", "gap": "16px", "padding": "16px", "width": "320px"},
    render: (X, h) => h(React.Fragment, null, h(X.Identity, { name: "Trần Đức Duy", detail: "duy@example.com" }), h(X.Identity, { name: "Ada Lovelace", detail: "ada@example.com", size: "md" })),
  },
  "List": {
    style: {"padding": "16px", "width": "380px"},
    render: (X, h) => h(X.List, { "aria-label": "Sessions" }, h(X.ListRow, { as: "li", title: "Chrome on macOS", meta: "Last active today", trailing: h(X.Tag, null, "This device") }),
      h(X.ListRow, { as: "li", title: "xDev desktop · MacBook", meta: "Last active yesterday" })),
  },
  "Prose": {
    style: {"padding": "16px", "width": "420px"},
    render: (X, h) => h(X.Prose, null, h("h1", null, "Privacy"), h("p", null, "xDev operates this sign-in service. This page says what it stores and why."),
      h("h2", null, "What we store"), h("ul", null, h("li", null, "Your name"), h("li", null, "Your email address"))),
  },
  "Container": {
    style: {"padding": "16px 0", "width": "520px", "background": "var(--bg-2)"},
    render: (X, h) => h(X.Container, { size: "sm" }, h("div", { style: { padding: 12, background: "var(--bg-0)", borderRadius: 6 } }, "Container size sm: max 640px, 16px gutter")),
  },
  "Stack": {
    style: {"padding": "16px", "width": "420px"},
    render: (X, h) => h(X.Stack, { gap: 4 }, h(X.Field, { label: "Name" }), h(X.Field, { label: "Email", type: "email" }),
      h(X.Stack, { direction: "row", gap: 2, justify: "end" }, h(X.Button, { variant: "secondary" }, "Cancel"), h(X.Button, { variant: "primary" }, "Save"))),
  },
  "Grid": {
    style: {"padding": "16px", "width": "560px"},
    render: (X, h) => h(X.Grid, { columns: { base: 1, sm: 3 }, gap: 3, responsive: "container" },
      h(X.StatTile, { label: "Users", value: "1,284" }), h(X.StatTile, { label: "Orders", value: "312" }), h(X.StatTile, { label: "Revenue", value: "48.2M" }),
      h(X.GridItem, { span: "full" }, h(X.Banner, { tone: "info" }, "GridItem span=\"full\" takes the whole row."))),
  },
  "Skeleton": {
    style: {"display": "grid", "gap": "16px", "padding": "16px", "width": "320px"},
    render: (X, h) => h(React.Fragment, null, h(X.Skeleton, { shape: "circle", height: "32px" }), h(X.Skeleton, { lines: 3, announce: true }), h(X.Skeleton, { shape: "block" })),
  },
  "DiffStat": {
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.DiffStat, { added: 128, removed: 14 }),
      h(X.DiffStat, { added: 3, removed: 0 }),
      h(X.DiffStat, { added: 0, removed: 42 }));
    return el;
    },
  },
  "Field": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "alignItems": "flex-start", "padding": "16px", "width": "320px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Field, { label: "Session name", placeholder: "fix-auth-redirect", hint: "Becomes the branch name." }),
      h(X.Field, { label: "Port", defaultValue: "80", error: "Pick a port above 1024." }),
      h(X.Field, { label: "Timeout", defaultValue: "500", inputMode: "numeric", end: "ms", hint: "Time limit in milliseconds." }),
      h(X.Field, { label: "Webhook secret", type: "password", defaultValue: "whsec_1234", mono: true, action: h(X.Button, { variant: "link" }, "Generate") }));
    return el;
    },
  },
  "Label": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "alignItems": "flex-start", "padding": "16px", "width": "320px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h("div", { style: { display: "flex", flexDirection: "column", gap: 4 } },
        h(X.Label, { htmlFor: "pv-label-model" }, "Default model"),
        h(X.Select, { id: "pv-label-model", defaultValue: "b" },
          h("optgroup", { label: "Fast" }, h("option", { value: "a" }, "Small")),
          h("optgroup", { label: "Large" }, h("option", { value: "b" }, "Medium"), h("option", { value: "c" }, "Large")))),
      h("div", { style: { display: "flex", flexDirection: "column", gap: 4 } },
        h(X.Label, { htmlFor: "pv-label-owner", required: true }, "Owner"),
        h(X.Button, { id: "pv-label-owner", variant: "secondary" }, "Choose a person")));
    return el;
    },
  },
  "Icon": {
    style: {"display": "grid", "gridTemplateColumns": "repeat(7,72px)", "gap": "12px", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null, X.ICON_NAMES.map(function (n) {
      return h("div", { key: n, style: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6, color: "var(--text-1)" } },
        h(X.Icon, { name: n, size: 22 }),
        h("code", { style: { fontSize: 13, color: "var(--text-2)" } }, n));
    }));
    return el;
    },
  },
  "AudioPreview": {
    style: {"display": "flex", "gap": "12px", "alignItems": "center", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.AudioPreview, { src: "/clip.mp3" }),
      h(X.AudioPreview, { src: "/clip.mp3", size: "md" }),
      h(X.AudioPreview, { src: "/clip.mp3", label: "Listen" })),
  },
  "IconButton": {
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.IconButton, { icon: "plus", label: "New terminal" }),
      h(X.IconButton, { icon: "search", label: "Search" }),
      h(X.IconButton, { icon: "more", label: "More actions" }),
      h(X.IconButton, { icon: "close", label: "Close panel" }),
      h(X.IconButton, { icon: "plus", label: "Add (touch size)", size: "lg" }),
      h(X.IconButton, { icon: "save", label: "Save row", busy: true }),
      h(X.IconButton, { icon: "trash", label: "Delete row", tone: "danger" }));
    return el;
    },
  },
  "Kbd": {
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Kbd, null, "Ctrl"), h(X.Kbd, null, "K"),
      h("span", { style: { color: "var(--text-2)", fontSize: 12 } }, "Open palette"),
      h(X.Kbd, null, "Ctrl+Shift+P"), h(X.Kbd, null, "Esc"));
    return el;
    },
  },
  "Menu": {
    style: {"padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(X.Menu, { label: "Tab actions", items: [
      { label: "Rename", chord: "F2" },
      { label: "Duplicate", chord: "Ctrl+D", active: true },
      { label: "Colour", submenu: true, swatch: 6 },
      { type: "separator" },
      { type: "group", label: "View" },
      { label: "Show timestamps", checked: true },
      { label: "Wrap lines", checked: false },
      { label: "Split right", disabled: true },
      { type: "separator" },
      { label: "Kill session", danger: true, chord: "Ctrl+W" }
    ] });
    return h("div", { style: { display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" } },
      h(X.MenuButton, { label: "Row actions", items: [{ label: "Edit" }, { label: "Open profile", href: "#profile" }, { type: "separator" }, { label: "Delete", danger: true }] }),
      el);
    },
  },
  "Meter": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "alignItems": "flex-start", "padding": "16px", "width": "320px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Meter, { label: "Context", value: 42, warnAt: 80 }),
      h(X.Meter, { label: "Context", value: 91, warnAt: 80 }),
      h(X.Meter, { label: "5h limit", value: 63 }));
    return el;
    },
  },
  "TimeSeriesChart": {
    style: {"padding": "16px", "width": "560px"},
    render: (X, h) => {
    var pts = [3, 5, 4, 8, 6, 9, 12, 10, 7, 11, 14, 13].map(function (v, i) { return { key: "d" + i, value: v * 1000, label: "Day " + (i + 1) + ": " + v + "k tokens" }; });
    return h(X.TimeSeriesChart, { points: pts, label: "Tokens per day", maxLabel: "14k", zeroLabel: "0", ticks: [0, 4, 8, 11].map(function (i) { return { index: i, label: "Day " + (i + 1) }; }) });
    },
  },
  "BarChart": {
    style: {"padding": "16px", "width": "420px"},
    render: (X, h) => {
    return h(X.BarChart, { label: "Tokens by provider", bars: [
      { key: "anthropic", label: "Anthropic", value: 1200, valueLabel: "1.2M" },
      { key: "openai", label: "OpenAI", value: 640, valueLabel: "640k" },
      { key: "groq", label: "Groq", value: 90, valueLabel: "90k" }] });
    },
  },
  "DonutChart": {
    style: {"padding": "16px", "width": "420px"},
    render: (X, h) => {
    return h(X.DonutChart, { label: "Revenue by category", size: 120, center: h("strong", null, "$48k"), slices: [
      { key: "software", label: "Software", value: 42, valueLabel: "42%" },
      { key: "hardware", label: "Hardware", value: 24, valueLabel: "24%" },
      { key: "services", label: "Services", value: 18, valueLabel: "18%" },
      { key: "training", label: "Training", value: 16, valueLabel: "16%" }] });
    },
  },
  "ThemeSwitch": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "alignItems": "flex-start", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.ThemeSwitch, { value: "system", onChange: () => {} }),
      h(X.ThemeSwitch, { variant: "icon", value: "dark", onChange: () => {} })),
  },
  "SwatchGroup": {
    style: {"padding": "16px"},
    render: (X, h) => h(X.SwatchGroup, { "aria-label": "Colour", value: "red", onChange: function () {}, options: [{ value: "red", label: "Red", tone: "danger" }, { value: "amber", label: "Amber", tone: "warning" }, { value: "blue", label: "Blue", tone: "accent" }, { value: "white", label: "White", tone: "neutral" }] }),
  },
  "PairingCode": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "padding": "16px", "maxWidth": "100%"},
    render: (X, h) => h(React.Fragment, null,
      h(X.PairingCode, { value: "7K4QM-2XD9P", label: "Pairing code", copyLabel: "Copy code", onCopy: function () {} }),
      h(X.PairingCode, { value: "482 913", groupSize: 3, size: "md", label: "Check code" })),
  },
  "CodeInput": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "padding": "16px", "width": "360px", "maxWidth": "100%"},
    render: (X, h) => h(React.Fragment, null,
      h(X.CodeInput, { length: 10, value: "7K4QM2", onChange: function () {}, label: "Pairing code" }),
      h(X.CodeInput, { length: 6, groupSize: 3, alphabet: "digits", value: "482913", invalid: true, onChange: function () {}, label: "Check code" })),
  },
  "Segmented": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "alignItems": "flex-start", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Segmented, { label: "View", options: [{ value: "split", label: "Split" }, { value: "unified", label: "Unified" }] }),
      h(X.Segmented, { label: "Theme", defaultValue: "dark", options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "system", label: "System" }] }));
    return el;
    },
  },
  "Select": {
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Select, { "aria-label": "Language", defaultValue: "en", options: [{ value: "en", label: "English" }, { value: "vi", label: "Tiếng Việt" }] }),
      h(X.Select, { "aria-label": "Profile", options: [{ value: "claude", label: "Claude" }, { value: "codex", label: "Codex" }, { value: "custom", label: "Custom" }] }),
      h(X.Select, { "aria-label": "Status filter", size: "sm", defaultValue: "all" },
        h("option", { value: "all" }, "All statuses"),
        h("optgroup", { label: "Open" }, h("option", { value: "running" }, "Running"), h("option", { value: "waiting" }, "Waiting")),
        h("optgroup", { label: "Closed" }, h("option", { value: "done" }, "Done"), h("option", { value: "failed" }, "Failed"))),
      h(X.SearchInput, { size: "sm", placeholder: "Filter", "aria-label": "Filter" }));
    return el;
    },
  },
  "StatusBar": {
    style: {"padding": "16px"},
    render: (X, h) => {
    var el;
    el = h("div", { style: { width: 720 } }, h(X.StatusBar, { items: [
      h(X.StatusDot, { key: 1, state: "working", label: "3 running", pulse: true }),
      h(X.StatusDot, { key: 2, state: "waiting", label: "1 waiting" }),
      "spacer",
      h(X.Meter, { key: 3, label: "Context", value: 42, warnAt: 80 }),
      h("code", { key: 4 }, "main"),
      "UTF-8"
    ] }));
    return el;
    },
  },
  "ServiceStatus": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "width": "240px", "padding": "16px"},
    render: (X, h) => h("div", { style: { display: "flex", flexDirection: "column", gap: 12 } },
      h(X.ServiceStatus, { key: 1, tone: "ok", label: "Gateway online", detail: "v1.4.0" }),
      h(X.ServiceStatus, { key: 2, tone: "danger", label: "Gateway unreachable" })),
  },
  "StatusDot": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "alignItems": "flex-start", "padding": "16px"},
    render: (X, h) => {
    var el;
    var row = function (title, items) {
      return h("div", { style: { display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" } },
        h("span", { style: { width: 56, color: "var(--text-3)", fontSize: 11 } }, title), items);
    };
    el = h(React.Fragment, null,
      row("session", ["working", "waiting", "failed", "done", "idle", "exited"].map(function (s) { return h(X.StatusDot, { key: s, state: s, label: s, pulse: s === "working" }); })),
      row("PR", ["open", "draft", "merged", "closed"].map(function (s) { return h(X.StatusDot, { key: s, pr: s, label: s }); })),
      row("check", ["pass", "pending", "fail", "skipping", "cancel"].map(function (s) { return h(X.StatusDot, { key: s, check: s, label: s }); })),
      row("tone", ["ok", "warn", "danger", "accent", "neutral"].map(function (s) { return h(X.StatusDot, { key: s, tone: s, label: s }); })));
    return el;
    },
  },
  "Switch": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "alignItems": "flex-start", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Switch, { label: "Auto-accept edits", defaultChecked: true }),
      h(X.Switch, { label: "Notify when an agent waits" }),
      h(X.Switch, { label: "Disabled", disabled: true }),
      h(X.Switch, { label: "Weekly digest", hint: "A summary every Monday at 09:00." }),
      h(X.Switch, { label: "Enabled", hideLabel: true, defaultChecked: true }));
    return el;
    },
  },
  "TabStrip": {
    style: {"padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(X.TabStrip, { label: "Terminals", tabs: [
      { id: "a", name: "fix-auth-redirect", state: "working", profile: "claude", color: 6 },
      { id: "b", name: "docs-i18n", state: "waiting", profile: "codex", color: 4, unread: true },
      { id: "c", name: "release.sh", dirty: true, color: 2 },
      { id: "d", name: "flaky-e2e", state: "failed", profile: "claude", color: 1 },
      { id: "e", name: "scratch", state: "idle", skipped: true }
    ] });
    return el;
    },
  },
  "Tag": {
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Tag, null, "worktree"), h(X.Tag, null, "main"), h(X.Tag, null, "detached"),
      h(X.Tag, { tone: "warn" }, "uncommitted"),
      h(X.Tag, { onRemove: function () {}, removeLabel: "Remove flag" }, "--yolo"),
      h(X.Tag, { swatch: "var(--accent)" }, "News"), h(X.Tag, { swatch: "var(--ok)" }, "Music"));
    return el;
    },
  },
  "Toast": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "alignItems": "flex-start", "padding": "16px"},
    render: (X, h) => {
    var el;
    el = h(React.Fragment, null,
      h(X.Toast, { actionLabel: "Undo", onAction: function () {}, onDismiss: function () {} }, "Session archived."),
      h(X.Toast, { onDismiss: function () {} }, "Copied branch name."),
      h(X.Toast, { tone: "danger", description: "The remote rejected the push.", onDismiss: function () {} }, "Push failed."),
      h(X.Button, { variant: "secondary", onClick: function () { X.toast("Settings saved.", { tone: "ok" }); } }, "toast()"),
      h(X.Toaster, null));
    return el;
    },
  },
  "Breadcrumb": {
    style: {"padding": "16px"},
    render: (X, h) => h(X.Breadcrumb, { items: [{ label: "xdev", href: "#" }, { label: "worktrees", href: "#" }, { label: "feat/login-retry", mono: true }] }),
  },
  "GlassMaterial": {
    style: {"padding": "0", "maxWidth": "760px"},
    render: (X, h) => h("div", { "data-material": "glass", style: { display: "flex", flexWrap: "wrap", gap: 16, alignItems: "flex-start", padding: 24, borderRadius: 16 } },
      // Content layer: a card and a stat tile on the backdrop (translucent, specular edge, soft lift).
      h(X.Card, { title: "Record review", subtitle: "workflow · v12", actions: h(X.IconButton, { icon: "more", label: "More actions" }) },
        h(X.DiffStat, { added: 42, removed: 3 })),
      h(X.StatTile, { label: "Runs today", value: "1,284", icon: "activity", delta: "+12%", deltaTrend: "up", deltaTone: "good", hint: "vs yesterday" }),
      // Functional layer: the top-bar group. One glass capsule; the search inside it is a filled capsule, the icon
      // buttons have no borders, the primary action is the one accent capsule.
      h("div", { className: "x-shell-actions", style: { display: "flex", alignItems: "center", gap: 8, flexBasis: "100%" } },
        h(X.Button, { variant: "primary", icon: "plus" }, "New app"),
        h("span", { style: { flex: "0 1 16rem", minWidth: 0 } }, h(X.PaletteTrigger, { onOpen() {}, hotkey: false })),
        h(X.IconButton, { icon: "help", label: "Help" })),
      // Floating layer: a menu blurs what is behind it.
      h(X.Menu, { label: "Run actions", items: [
        { label: "Open trace", chord: "T" },
        { label: "Retry", active: true },
        { type: "separator" },
        { label: "Cancel run", danger: true }] })),
  },
  "Card": {
    style: {"padding": "16px", "width": "360px"},
    render: (X, h) => h(X.Card, { title: "Worktree", subtitle: "feat/login-retry", monoSubtitle: true, actions: h(X.IconButton, { icon: "more", label: "More actions" }) },
      h(X.DiffStat, { added: 128, removed: 14 })),
  },
  "Checkbox": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.Checkbox, { label: "Delete the branch too", defaultChecked: true }),
      h(X.Checkbox, { label: "Select all", indeterminate: true }),
      h(X.Checkbox, { label: "Keep worktree", hint: "Files stay on disk." })),
  },
  "CodeBlock": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "padding": "16px", "width": "420px", "maxWidth": "100%"},
    render: (X, h) => h(React.Fragment, null,
      h(X.CodeBlock, { language: "bash", code: "pnpm add @xdev-asia/ui" }),
      // copyText: the token is masked on screen; Copy writes the real link.
      h(X.CodeBlock, { language: "Set webhook", code: "https://api.telegram.org/bot71••••••/setWebhook?url=https://gw.example.dev/tg", copyText: "https://api.telegram.org/bot7123456:AAE-real-token/setWebhook?url=https://gw.example.dev/tg" }),
      // wrap + scroll: prose that breaks at the block's width, capped at 256px high.
      h(X.CodeBlock, { language: "Prompt sent", wrap: true, scroll: true, code: Array.from({ length: 12 }, function (_, i) { return "Step " + (i + 1) + ": summarise the discharge note for the ward nurse in plain words, keeping every dose, route and time exactly as written."; }).join("\n") })),
  },
  "CopyButton": {
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.CopyButton, { value: "sk-live-8f2c0d1e" }),
      h(X.CopyButton, { value: "https://chat.example.com/s/8f2c", labels: { copy: "Copy link", copied: "Link copied" } }),
      h(X.CopyButton, { value: "RC-1 RC-2 RC-3", size: "sm", variant: "ghost" }),
      h(X.CopyButton, { value: "x", disabled: true })),
  },
  "DownloadButton": {
    // Live: the first saves a small JSON file after a moment; the second fails, then retries on the next click.
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "alignItems": "center", "padding": "16px"},
    render: (X, h) => {
      const later = function (value, fail) { return new Promise(function (resolve, reject) { setTimeout(function () { fail ? reject(new Error("403")) : resolve(value); }, 900); }); };
      return h(React.Fragment, null,
        h(X.DownloadButton, { filename: "triage-bot.postman_collection.json", type: "application/json", build: function () { return later('{"info":{"name":"Triage bot"}}'); } }, "Download Postman collection"),
        h(X.DownloadButton, { filename: "report.html", build: function () { return later("", true); } }, "Download report"),
        h(X.DownloadButton, { filename: "object.bin", size: "sm", variant: "ghost", build: function () { return ""; } }, "Read object"),
        h(X.DownloadButton, { filename: "a.json", disabled: true, build: function () { return ""; } }, "Export"));
    },
  },
  "CommitGraph": {
    style: {"padding": "16px"},
    render: (X, h) => h(X.CommitGraph, { row: X.graphRows([{ id: "a", parents: ["b", "c"] }])[0] }),
  },
  "Disclosure": {
    style: {"padding": "16px", "width": "320px"},
    render: (X, h) => h(X.Disclosure, { title: "Staged", count: 2 },
      h(X.ListRow, { title: "src/auth/retry.ts", meta: "modified" }),
      h(X.ListRow, { title: "src/auth/retry.test.ts", meta: "added" })),
  },
  "EmptyState": {
    style: {"padding": "16px", "width": "360px"},
    render: (X, h) => h(X.EmptyState, { size: "center", icon: "branch", title: "No worktrees yet", hint: "Create one to give an agent its own branch.", actions: h(X.Button, { variant: "primary", icon: "plus" }, "New worktree") }),
  },
  "StatusPage": {
    style: {"padding": "0", "width": "560px"},
    render: (X, h) => h(X.StatusPage, { kind: "500", headingLevel: 2, time: "24 Dec 2026, 17:05", reference: "7f3a-19c2-e804",
      actions: h(React.Fragment, null, h(X.Button, { variant: "primary" }, "Try again"), h(X.Button, null, "Go to the home page")) }),
  },
  "FieldMessage": {
    style: {"display": "flex", "flexDirection": "column", "gap": "10px", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.FieldMessage, { tone: "error" }, "Branch name is taken."),
      h(X.FieldMessage, { tone: "warn" }, "This deletes 3 files."),
      h(X.FieldMessage, { tone: "info" }, "Saved on this device only.")),
  },
  "ActionTile": {
    style: {"display": "grid", "gridTemplateColumns": "repeat(2, 1fr)", "gap": "8px", "padding": "16px", "width": "420px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.ActionTile, { icon: "swap", title: "Hand off a task", description: "Move ownership to another agent.", onClick: () => {} }),
      h(X.ActionTile, { icon: "workflow", title: "Child agents in worktrees", description: "Each child gets its own worktree.", onClick: () => {} })),
  },
  "FilterChip": {
    style: {"display": "flex", "gap": "8px", "flexWrap": "wrap", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.FilterChip, { pressed: true, count: 4 }, "Working"),
      h(X.FilterChip, { pressed: false, count: 2 }, "Waiting"),
      h(X.FilterChip, { pressed: false, count: 9 }, "Done")),
  },
  "ToggleButton": {
    style: {"display": "flex", "gap": "6px", "flexWrap": "wrap", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.ToggleButton, { pressed: true }, "apps:read"),
      h(X.ToggleButton, { pressed: false }, "apps:write"),
      h(X.ToggleButton, { pressed: false, tone: "warning", title: "Only an owner can grant this" }, "workspace:delete"),
      h(X.ToggleButton, { pressed: true, tone: "warning" }, "members:remove"),
      h(X.ToggleButton, { pressed: true, disabled: true }, "apps:share")),
  },
  "ListRow": {
    style: {"padding": "16px", "width": "340px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.ListRow, { title: "login-retry", meta: "feat/login-retry · 2m", leading: h(X.StatusDot, { state: "working", label: "working" }), selected: true, onClick: function () {} }),
      h(X.ListRow, { title: "fix-ci-cache", meta: "fix/ci-cache · 9m", leading: h(X.StatusDot, { state: "waiting", label: "waiting" }), onClick: function () {} })),
  },
  "Emblem": {
    style: {"display": "flex", "gap": "12px", "alignItems": "center", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.Emblem, { name: "Anthropic", text: "AN", color: "coral", size: "sm" }),
      h(X.Emblem, { name: "OpenAI", text: "OA", color: "seagreen" }),
      h(X.Emblem, { name: "Mistral", text: "MI", color: "darkorange", size: "lg" }),
      h(X.Emblem, { name: "Usage", icon: "activity" })),
  },
  "ResourceCard": {
    style: {"display": "grid", "gridTemplateColumns": "repeat(2, 1fr)", "gap": "12px", "padding": "16px", "width": "460px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.ResourceCard, { href: "#", title: "OpenAI", leading: h(X.Avatar, { name: "OpenAI" }), status: h(X.StatusDot, { tone: "ok", label: "2 connected" }), trailing: h(X.Switch, { "aria-label": "Use OpenAI", defaultChecked: true }) }),
      h(X.ResourceCard, { href: "#", title: "Groq", leading: h(X.Avatar, { name: "Groq" }), status: "No connections" })),
  },
  "ModelChip": {
    style: {"display": "flex", "flexWrap": "wrap", "gap": "8px", "padding": "16px", "width": "460px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.ModelChip, { code: "openai/gpt-5.5", name: "GPT-5.5", codeAction: h(X.IconButton, { size: "sm", icon: "copy", label: "Copy" }), actions: h(React.Fragment, null, h(X.IconButton, { size: "sm", icon: "eye", label: "Hide" }), h(X.IconButton, { size: "sm", icon: "play", label: "Test" })) }),
      h(X.ModelChip, { code: "openai/gpt-5-mini", name: "GPT-5 mini", dimmed: true, actions: h(X.IconButton, { size: "sm", icon: "eye-off", label: "Show" }) }),
      h(X.ModelChipAdd, { label: "Add model", onClick: function () {} })),
  },
  "BottomNav": {
    style: {"padding": "16px", "width": "360px"},
    render: (X, h) => h(X.BottomNav, { value: "home", onChange: function () {}, items: [{ id: "home", label: "Home", icon: "home" }, { id: "sessions", label: "Sessions", icon: "terminal", badge: 3 }, { id: "board", label: "Board", icon: "tasks" }, { id: "files", label: "Files", icon: "folder" }], more: { label: "More", icon: "more", items: [{ id: "settings", label: "Settings", icon: "settings" }] } }),
  },
  "NavList": {
    style: {"padding": "16px", "width": "240px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.NavList, { title: "Settings", value: "general", items: [{ id: "general", label: "General" }, { id: "agents", label: "Agents", count: 3 }, { id: "keys", label: "Keyboard", tone: "danger", toneLabel: "1 conflict" }] }),
      h(X.NavList, { title: "Content", collapsible: true, items: [{ id: "posts", label: "Posts", href: "#posts" }, { id: "pages", label: "Pages", href: "#pages" }] })),
  },
  "Popover": {
    style: {"padding": "16px", "height": "200px"},
    render: (X, h) => h(PopoverDemo, { X: X }),
  },
  "RadioGroup": {
    style: {"display": "flex", "flexDirection": "column", "gap": "20px", "padding": "16px", "width": "560px", "maxWidth": "100%"},
    render: (X, h) => h(React.Fragment, null,
      h(X.RadioGroup, { name: "shell", label: "Shell", defaultValue: "pwsh", options: [{ value: "pwsh", label: "PowerShell" }, { value: "bash", label: "Git Bash" }, { value: "cmd", label: "cmd" }] }),
      // variant card: checked, hover, focus (Tab in, then arrows) and a disabled card with a badge.
      h(X.RadioGroup, { name: "app-type", label: "App type", variant: "card", columns: 2, defaultValue: "chat", options: [
        { value: "chat", label: "Chat app", hint: "Answers questions in a conversation.", icon: "chat" },
        { value: "workflow", label: "Workflow", hint: "Runs steps in order from a trigger.", icon: "workflow" },
        { value: "agent", label: "Agent", hint: "Picks tools on its own to reach a goal.", icon: "bot", badge: h(X.Badge, { tone: "accent" }, "Beta") },
        { value: "report", label: "Report", hint: "Builds a report from a query.", icon: "layers", badge: h(X.Badge, { tone: "neutral" }, "Soon"), disabled: true }] })),
  },
  "ColorField": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "padding": "16px", "width": "360px", "maxWidth": "100%"},
    render: (X, h) => h(React.Fragment, null,
      h(X.ColorField, { label: "Accent", value: "#2f62e6", overridden: true, onChange: function () {}, onReset: function () {}, labels: { reset: "Reset Accent", picker: "Pick Accent", invalid: "Use a colour like #2f62e6" } }),
      h(X.ColorField, { label: "Background", value: "#0a0f1e", overridden: false, onChange: function () {}, onReset: function () {}, labels: { reset: "Reset Background", picker: "Pick Background", invalid: "Use a colour like #0a0f1e" } })),
  },
  "ThemePreview": {
    style: {"display": "flex", "gap": "12px", "padding": "16px", "flexWrap": "wrap"},
    render: (X, h) => h(React.Fragment, null,
      h(X.ThemePreview, { mode: "dark", title: "Dark preview", sample: "Sample text", hint: "A hint line", button: "Button" }),
      h(X.ThemePreview, { mode: "light", title: "Light preview", sample: "Sample text", hint: "A hint line", button: "Button" })),
  },
  "ThemeEditor": {
    style: {"padding": "16px", "maxWidth": "720px"},
    render: (X, h) => h(X.ThemeEditor, {
      mode: "dark", onMode: function () {}, name: "Midnight", onName: function () {},
      groups: [
        { id: "surface", title: "Surfaces", keys: [{ key: "bg", label: "Background" }, { key: "panel", label: "Panel" }] },
        { id: "accent", title: "Accent", keys: [{ key: "accent", label: "Accent" }] },
      ],
      colors: { bg: "#0a0f1e", panel: "#0f1629", accent: "#2f62e6" },
      overridden: new Set(["accent"]),
      onColor: function () {}, onReset: function () {},
      issues: [{ key: "accent", message: "Contrast 2.9 against Panel; 4.5 needed" }],
      labels: { name: "Theme name", mode: "Mode", dark: "Dark", light: "Light", reset: "Reset {token}", picker: "Pick {token}", invalid: "Use a colour like #2f62e6",
        preview: { title: "Preview", sample: "Sample text", hint: "A hint line", button: "Button" }, issuesTitle: "Contrast", noIssues: "All pairs pass" },
    }),
  },
  "FontField": {
    style: {"padding": "16px", "width": "320px"},
    render: (X, h) => h(X.FontField, { value: "Inter", onChange: () => {}, "aria-label": "UI font" }),
  },
  "SearchInput": {
    style: {"padding": "16px", "width": "320px"},
    render: (X, h) => h(X.SearchInput, { placeholder: "Search sessions", shortcut: "Ctrl K", "aria-label": "Search sessions" }),
  },
  "SearchPicker": {
    style: {"padding": "16px", "width": "360px"},
    render: (X, h) => h(X.SearchPicker, { label: "Find an issue", placeholder: "Search issues", value: "da", onValueChange: () => {}, onPick: () => {}, items: [{ id: "15", title: "Add a dark theme", meta: "#15 · open" }, { id: "18", title: "Dark mode contrast", meta: "#18 · closed", disabled: true }] }),
  },
  "Combobox": {
    style: {"padding": "16px", "width": "360px", "minHeight": "220px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.Combobox, { label: "Cities", multiple: true, defaultOpen: true, placeholder: "Add cities", value: ["hn"], onChange: () => {}, options: [{ value: "hn", label: "Hà Nội", meta: "Capital" }, { value: "dn", label: "Đà Nẵng" }, { value: "hp", label: "Hải Phòng", disabled: true }, { value: "ct", label: "Cần Thơ" }] }),
      h("div", { style: { display: "grid", gap: "16px", marginTop: "200px" } },
        h(ComboboxMinDemo, { X: X }),
        h(X.Combobox, { label: "Workspaces", multiple: true, value: [], onChange: () => {}, options: [{ value: "w4", label: "Ward 4" }], error: "Pick at least one workspace." }),
        h(X.Combobox, { label: "Departments", multiple: true, readOnly: true, value: ["icu", "er"], onChange: () => {}, options: [{ value: "icu", label: "ICU" }, { value: "er", label: "Emergency" }], hint: "Only an owner can change this." }),
        h(X.Combobox, { label: "Model", loading: true, value: null, onChange: () => {}, options: [], placeholder: "Pick a model" }))),
  },
  "DatePicker": {
    style: {"padding": "16px", "width": "280px", "minHeight": "400px"},
    render: (X, h) => h(X.DatePicker, { label: "Due date", value: "2026-11-12", onChange: () => {}, today: "2026-11-06", min: "2026-11-03", defaultOpen: true, portal: false }),
  },
  "TimeField": {
    style: {"padding": "16px", "width": "360px", "display": "flex", "gap": "12px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.TimeField, { label: "Starts at", value: "09:30", onChange: () => {} }),
      h(X.TimeField, { label: "Length", value: "03:45", mode: "duration", onChange: () => {}, hint: "mm:ss" })),
  },
  "NumberField": {
    style: {"padding": "16px", "width": "360px", "display": "grid", "gridTemplateColumns": "1fr 1fr", "gap": "12px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.NumberField, { label: "Weight", required: true, value: 62.5, decimals: 1, unit: "kg", onChange: () => {} }),
      h(X.NumberField, { label: "Price", value: 1250000, locale: "vi", unit: "₫", onChange: () => {}, hint: "1.250.000 in vi" })),
  },
  "DateRangePicker": {
    style: {"padding": "16px", "width": "420px", "minHeight": "420px", "display": "flex", "justifyContent": "flex-end"},
    render: (X, h) => h(X.DateRangePicker, { label: "Period", value: { start: "2026-11-02", end: "2026-11-12" }, onChange: () => {}, today: "2026-11-06", defaultOpen: true, portal: false, presets: [{ label: "Last 7 days", range: { start: "2026-10-31", end: "2026-11-06" } }, { label: "This month", range: { start: "2026-11-01", end: "2026-11-30" } }] }),
  },
  "SettingRow": {
    style: {"padding": "16px", "width": "420px"},
    render: (X, h) => h(X.SettingRow, { label: "Restore sessions on launch", description: "Reopen the tabs that were open when xDev closed.", control: h(X.Switch, { label: "Restore sessions", defaultChecked: true }) }),
  },
  "Spinner": {
    style: {"display": "flex", "gap": "16px", "alignItems": "center", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null, h(X.Spinner, { size: "sm", label: "Loading usage" }), h(X.Spinner, { size: "md", label: "Loading sessions" })),
  },
  "StepDots": {
    style: {"padding": "16px"},
    render: (X, h) => h(X.StepDots, { total: 3, current: 2 }),
  },
  "SplitHandle": {
    style: {"padding": "16px", "height": "160px"},
    render: (X, h) => h(SplitDemo, { X: X }),
  },
  "Tabs": {
    style: {"display": "flex", "flexDirection": "column", "gap": "16px", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.Tabs, { label: "Panel", items: [{ id: "changes", label: "Changes", badge: 3 }, { id: "files", label: "Files" }, { id: "log", label: "Log" }] }),
      h(X.Tabs, { label: "View", variant: "pill", items: [{ id: "split", label: "Split" }, { id: "unified", label: "Unified" }] })),
  },
  "Textarea": {
    style: {"padding": "16px", "width": "340px"},
    render: (X, h) => h(X.Textarea, { label: "Prompt", mono: true, rows: 3, defaultValue: "Add retry with backoff to the login call." }),
  },
  "Toolbar": {
    style: {"display": "flex", "flexDirection": "column", "gap": "12px", "padding": "16px", "width": "340px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.Toolbar, { title: "Changes", count: 4, actions: h(React.Fragment, null, h(X.IconButton, { icon: "plus", label: "Stage all" }), h(X.IconButton, { icon: "more", label: "More" })) }),
      h(X.Toolbar, { variant: "bulk", title: "3 selected", actions: h(X.Button, { variant: "secondary" }, "Discard") })),
  },
  "ActionBar": {
    style: {"padding": "16px", "width": "640px"},
    render: (X, h) => h(X.ActionBar, {
      label: "Intake actions",
      commands: [
        { id: "order", label: "Order services", icon: "list-checks" },
        { id: "print", label: "Print label", icon: "tag", onSelect() {}, items: [{ label: "Print card" }] },
        { id: "history", label: "History", icon: "history" },
      ],
      record: { close: { label: "Close" }, delete: { label: "Delete" }, create: { label: "New", icon: "plus" }, primary: { label: "Save", icon: "save" } },
    }),
  },
  "Coachmark": {
    style: {"position": "relative", "height": "240px", "transform": "translateZ(0)"},
    render: (X, h) => h(X.Coachmark, { anchor: { top: 16, left: 16, width: 120, height: 28 }, placement: "bottom", title: "Start an agent", step: 2, total: 3, onBack() {}, onNext() {}, onSkip() {} }, "Each agent works in its own worktree, so tasks never collide."),
  },
  "Tooltip": {
    style: {"padding": "48px 16px 16px"},
    render: (X, h) => h(X.Tooltip, { content: "Copy branch name" }, h(X.IconButton, { icon: "copy", label: "Copy" })),
  },
  "TreeView": {
    style: {"padding": "16px", "width": "280px"},
    render: (X, h) => h(X.TreeView, { selected: "r", rows: [
      { id: "s", depth: 0, name: "src", kind: "dir", open: true },
      { id: "a", depth: 1, name: "auth", kind: "dir", open: true, changed: true },
      { id: "r", depth: 2, name: "retry.ts", kind: "file", mark: "modified" },
      { id: "t", depth: 2, name: "retry.test.ts", kind: "file", mark: "added" },
      { id: "p", depth: 0, name: "package.json", kind: "file" },
    ] }),
  },
  "AppShell": {
    style: {"height": "320px", "width": "640px", "maxWidth": "100%", "transform": "translateZ(0)", "overflow": "hidden"},
    render: (X, h) => h(X.AppShell, { brand: h(X.BrandMark, { size: 20 }), nav: h(X.NavList, { items: [{ id: "home", label: "Overview", icon: "home" }, { id: "users", label: "Users", icon: "accounts" }], value: "home" }), crumbs: h(X.Breadcrumb, { items: [{ label: "Overview" }] }) }, h("p", null, "Page content")),
  },
  "ShellTitle": {
    style: {"padding": "16px", "width": "480px", "maxWidth": "100%"},
    render: (X, h) => h("div", { style: { display: "grid", gap: "16px" } },
      h(X.ShellTitle, { icon: "plug", title: "Providers", description: "Manage your AI provider connections" }),
      h(X.ShellTitle, { parent: { label: "Providers", href: "#" }, icon: "server", title: "OpenAI" })),
  },
  "PageHeader": {
    style: {"padding": "16px", "width": "480px", "maxWidth": "100%"},
    render: (X, h) => h(X.PageHeader, { title: "Users", description: "People who can sign in to this workspace.", meta: h(X.StatusDot, { tone: "ok", label: "Active" }), actions: h(X.Button, null, "Create user") }),
  },
  "FormSection": {
    style: {"padding": "16px", "width": "800px", "maxWidth": "100%"},
    render: (X, h) => h(React.Fragment, null,
      h(X.FormSection, { title: "Profile", description: "Shown to teammates.", columns: 2, actions: h(React.Fragment, null, h(X.Button, { variant: "secondary" }, "Cancel"), h(X.Button, null, "Save changes")) },
        h(X.Field, { label: "Full name", defaultValue: "Ada Lovelace" }),
        h(X.Field, { label: "Email", type: "email", defaultValue: "ada@example.com" })),
      h(X.FormSection, { layout: "aside", title: "Workspace name", description: "Shown in the sidebar and the workspace menu.", actions: h(X.Button, null, "Save") },
        h(X.Field, { label: "Display name", defaultValue: "Ward 4" })),
      h(X.FormSection, { layout: "aside", title: "Orphan objects", description: "Files no document points to. Count first, delete after.", headActions: h(X.Button, { variant: "ghost", size: "sm" }, "Read the guide") },
        h(X.Button, { variant: "secondary" }, "Find orphan objects"))),
  },
  "Board": {
    style: {"padding": "16px", "width": "720px", "maxWidth": "100%", "height": "260px"},
    render: (X, h) => h(X.Board, { "aria-label": "Tasks" },
      ["Backlog", "To do", "In progress", "In review", "Done"].map(function (name, i) {
        return h(X.BoardColumn, { key: name, title: name, onAdd: i === 0 ? function () {} : undefined, count: i === 2 ? 2 : 1, dropTarget: i === 3 },
          h(X.BoardCard, { title: "Login retry", meta: "Claude", status: i === 2 ? "running" : undefined, selected: i === 1 }),
          i === 2 ? h(X.BoardCard, { title: "Fix CI cache", meta: "Codex", status: "waiting", tone: "need", dragging: true }) : null);
      })),
  },
  "DescriptionList": {
    style: {"padding": "16px", "width": "420px", "maxWidth": "100%"},
    render: (X, h) => h(X.DescriptionList, { items: [{ term: "Email", value: "ada@example.com", mono: true }, { term: "Role", value: "Owner" }, { term: "Created", value: "4 Nov 2026" }] }),
  },
  "StatTile": {
    style: {"display": "flex", "gap": "12px", "flexWrap": "wrap", "padding": "16px"},
    render: (X, h) => h(React.Fragment, null,
      h(X.StatTile, { label: "Active users", value: "1,284", icon: "accounts", delta: "+12%", deltaTrend: "up", deltaTone: "good", hint: "vs last 7 days" }),
      h(X.StatTile, { label: "Storage", value: "82 GB" }, h(X.Meter, { value: 82, warnAt: 80, label: "Used" })),
      h(X.StatTile, { label: "Sign-ins", value: "0", loading: true })),
  },
  "RecordHeader": {
    style: {"padding": "16px", "width": "640px", "maxWidth": "100%"},
    render: (X, h) => h(X.RecordHeader, { name: "Nguyễn Hữu Phước", code: "C-000412", avatar: true, facts: [{ term: "Phone", value: "0900 000 412" }, { term: "Device", value: "Laptop, 14 inch" }], alerts: h(X.Badge, { tone: "danger" }, "Credit hold") }),
  },
  "ColumnMenu": {
    style: {"padding": "16px", "minHeight": "220px"},
    render: (X, h) => h(X.ColumnMenu, { portal: false, defaultOpen: true, placement: "bottom-start", hidden: new Set(["phone"]), onHiddenChange() {}, onReset() {}, columns: [{ key: "code", label: "Code", required: true }, { key: "phone", label: "Phone" }, { key: "due", label: "Due" }] }),
  },
  "DataTable": {
    style: {"padding": "16px", "width": "520px", "maxWidth": "100%"},
    render: (X, h) => h(X.DataTable, { caption: "Users", rowKey: (r) => r.id, rowLabel: (r) => r.name, sort: { key: "name", dir: "asc" }, selected: new Set(["2"]), onSelectedChange() {},
      rows: [{ id: "1", name: "Ada Lovelace", email: "ada@example.com" }, { id: "2", name: "Grace Hopper", email: "grace@example.com" }],
      columns: [{ key: "name", header: "Name", sortable: true, cell: (r) => r.name }, { key: "email", header: "Email", mono: true, hideNarrow: true, cell: (r) => r.email }] }),
  },
  "Table": {
    style: {"display": "flex", "flexDirection": "column", "gap": "16px", "padding": "16px", "width": "560px", "maxWidth": "100%"},
    render: (X, h) => h(TableDemo, { X: X }),
  },
  "FacetFilter": {
    style: {"padding": "16px", "minHeight": "300px", "width": "420px", "maxWidth": "100%"},
    render: (X, h) => h("div", { style: { display: "flex", gap: "8px" } },
      h(X.FacetFilter, { label: "Status", defaultOpen: true, portal: false, searchable: true, selected: ["invited"], onChange() {},
        options: [{ value: "active", label: "Active", count: 40 }, { value: "invited", label: "Invited", count: 9 }, { value: "suspended", label: "Suspended", count: 8 }] }),
      h(X.FacetFilter, { label: "Role", selected: [], onChange() {}, options: [{ value: "admin", label: "Admin" }, { value: "viewer", label: "Viewer" }] })),
  },
  "BulkBar": {
    style: {"padding": "16px", "width": "520px", "maxWidth": "100%"},
    render: (X, h) => h(X.BulkBar, { count: 3, onClear() {} },
      h(X.Button, { variant: "secondary" }, "Suspend"),
      h(X.Button, { variant: "secondary", icon: "trash" }, "Delete")),
  },
  "ResourceSchedule": {
    style: {"padding": "16px", "width": "980px"},
    render: (X, h) => h(X.ResourceSchedule, { label: "Operating rooms, 24/12/2026", now: "10:12", selected: "c", onSelect: () => {}, onSlot: () => {}, resources: [{ id: "r1", label: "Room 1" }, { id: "r2", label: "Room 2" }, { id: "r3", label: "Room 3" }], items: [{ id: "a", resource: "r1", start: "07:00", end: "08:30", title: "Phạm Quốc Bảo", meta: "Dr Lâm", status: "Done", tone: "ok", icon: "check" }, { id: "b", resource: "r1", start: "09:00", end: "11:30", title: "Lê Thu Hà", meta: "Dr Mai", status: "In progress", tone: "accent", icon: "play" }, { id: "c", resource: "r2", start: "10:30", end: "12:00", title: "Trần Mai Chi", meta: "Dr Hà", status: "Late 10 min", tone: "warn", icon: "alert" }, { id: "d", resource: "r2", start: "13:00", end: "13:30", title: "Bùi Lan", status: "Waiting for approval", icon: "clock", tentative: true }, { id: "e", resource: "r3", start: "11:00", end: "13:00", title: "Nguyễn Văn An", meta: "Dr Sơn", status: "Booked", icon: "calendar" }] }),
  },
  "SortableList": {
    style: {"padding": "16px", "width": "360px", "maxWidth": "100%"},
    render: (X, h) => h(SortableListDemo, { X: X }),
  },
  "Pagination": {
    style: {"padding": "16px", "width": "420px", "maxWidth": "100%"},
    render: (X, h) => h(X.Pagination, { page: 2, pageSize: 20, total: 57, onPageChange() {}, pageSizeOptions: [10, 20, 50], onPageSizeChange() {} }),
  },
};

// Each dialog is live: confirm on the first fails after a moment (busy, then the error); the second unlocks once "ward-4" is typed.
function ConfirmDialogDemo({ X }) {
  const h = React.createElement;
  const fail = function () { return new Promise(function (_, reject) { setTimeout(function () { reject(new Error("You no longer manage this workspace.")); }, 900); }); };
  return h(React.Fragment, null,
    h(X.ConfirmDialog, { modal: false, title: "Delete knowledge base Ward 4?", message: "Its 12 documents and their embeddings are removed. This cannot be undone.", confirmLabel: "Delete knowledge base", onCancel: function () {}, onConfirm: fail }),
    h(X.ConfirmDialog, { modal: false, title: "Delete workspace Ward 4?", message: "Every app, knowledge base and member goes with it.", requireText: "ward-4", confirmLabel: "Delete workspace", onCancel: function () {}, onConfirm: function () {} }),
    h(X.ConfirmDialog, { modal: false, title: "Sign out of every other device?", message: "They need your password again.", confirmIcon: "sign-out", confirmLabel: "Sign out other devices", onCancel: function () {}, onConfirm: function () { return new Promise(function () {}); } }),
    h(X.ConfirmDialog, { modal: false, tone: "default", title: "Duplicate app Triage bot?", message: "The copy starts as a draft with the same prompt and tools.", confirmLabel: "Duplicate", onCancel: function () {}, onConfirm: function () {} }));
}

// Hand-written rows: Details opens a colSpan detail row under its run (selected tint); the second table is bare in a Card with an empty row.
function TableDemo({ X }) {
  const h = React.createElement;
  const [open, setOpen] = React.useState("run_8f2c");
  const runs = [
    { id: "run_8f2c", app: "Triage bot", status: "failed", tokens: "1,284", detail: "Tool search_records timed out after 30 s." },
    { id: "run_77ab", app: "Discharge notes", status: "ok", tokens: "932", detail: "4 steps, 2 tool calls." },
  ];
  return h(React.Fragment, null,
    h(X.Table, { caption: "Recent runs" },
      h(X.Thead, null, h(X.Tr, null, h(X.Th, null, "Run"), h(X.Th, null, "App"), h(X.Th, null, "Status"), h(X.Th, { align: "end" }, "Tokens"), h(X.Th, { width: "min" }, h("span", { className: "x-sr-only" }, "Actions")))),
      h(X.Tbody, null, runs.flatMap(function (r) {
        const isOpen = open === r.id;
        return [
          h(X.Tr, { key: r.id, selected: isOpen },
            h(X.Td, { mono: true }, r.id), h(X.Td, null, r.app),
            h(X.Td, null, h(X.Badge, { tone: r.status === "ok" ? "ok" : "danger" }, r.status)),
            h(X.Td, { align: "end" }, r.tokens),
            h(X.Td, { width: "min" }, h(X.Button, { size: "sm", variant: "ghost", "aria-expanded": isOpen, onClick: function () { setOpen(isOpen ? null : r.id); } }, isOpen ? "Hide" : "Details"))),
          isOpen ? h(X.Tr, { key: r.id + "-detail" }, h(X.Td, { colSpan: 5 }, r.detail)) : null,
        ];
      }))),
    h(X.Card, { title: "API keys" },
      h(X.Table, { caption: "API keys", bare: true },
        h(X.Thead, null, h(X.Tr, null, h(X.Th, null, "Name"), h(X.Th, null, "Created"))),
        h(X.Tbody, null, h(X.Tr, null, h(X.Td, { colSpan: 2 }, h(X.EmptyState, { title: "No API keys yet", hint: "Create one to call this app from your code." })))))));
}

// minSelected 1: the last operation keeps no remove button; add one and both can go again.
function ComboboxMinDemo({ X }) {
  const [value, setValue] = React.useState(["search"]);
  return React.createElement(X.Combobox, { label: "Operations", multiple: true, minSelected: 1, value: value, onChange: setValue, hint: "Keep at least one operation.",
    options: [{ value: "search", label: "search_records" }, { value: "read", label: "read_record" }, { value: "write", label: "write_note" }] });
}

function SortableListDemo({ X }) {
  const [items, setItems] = React.useState(["Install the app", "Create an account", "Pick a plan", "Invite the team"]);
  return React.createElement(X.SortableList, {
    items: items, label: "Onboarding steps", getKey: function (s) { return s; },
    onReorder: function (from, to) { setItems(X.moveItem(items, from, to)); },
    renderItem: function (s, i, handle) { return React.createElement(React.Fragment, null, handle, React.createElement("span", null, (i + 1) + ". " + s)); },
  });
}

function PopoverDemo({ X }) {
  const [open, setOpen] = React.useState(true);
  return React.createElement(X.Popover, {
    open: open, onClose: function () { setOpen(false); }, label: "Notifications",
    trigger: function (p) { return React.createElement(X.Button, Object.assign({ variant: "secondary", onClick: function () { setOpen(!open); } }, p), "Notifications"); },
  }, React.createElement("p", { style: { margin: 0, padding: 12 } }, "fix-ci-cache is waiting for review."));
}

function SplitDemo({ X }) {
  const [w, setW] = React.useState(140);
  const pane = { background: "var(--bg-2)", borderRadius: 6 };
  return React.createElement("div", { style: { display: "flex", height: "100%", width: 360 } },
    React.createElement("div", { style: Object.assign({ width: w }, pane) }),
    React.createElement(X.SplitHandle, { direction: "horizontal", value: w, min: 80, max: 260, onResize: setW, label: "Resize file tree" }),
    React.createElement("div", { style: Object.assign({ flex: 1 }, pane) }));
}
