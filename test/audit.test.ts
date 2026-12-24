import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain ESM script without types
import { audit, contrastRatio, contrastReport, parseColour } from "../skills/xdev-ui-review/scripts/audit.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const fx = (p: string) => resolve(here, "fixtures/audit", p);
const manifest = resolve(here, "../generated/ai-manifest.json");

type Finding = { file: string; line: number; rule: string; level: "error" | "warn"; message: string };
const run = (p: string, opts: Record<string, string> = {}): Finding[] => audit(fx(p), { manifest, ...opts }).findings;

describe("audit: good fixtures", () => {
  it("reports nothing", () => {
    expect(run("good", { i18n: fx("good/i18n") })).toEqual([]);
  });
});

describe("audit: one bad fixture per rule", () => {
  const errors = ["raw-colour", "raw-px", "raw-font", "left-stripe", "unknown-token", "focus-outline"];
  for (const rule of errors) {
    it(`${rule} is an error`, () => {
      const f = run(`bad/${rule}`);
      expect(f.some((x) => x.rule === rule && x.level === "error")).toBe(true);
      expect(f.every((x) => x.rule === rule), JSON.stringify(f)).toBe(true);
    });
  }
  it("raw-colour finds hex and rgba on the same line", () => {
    expect(run("bad/raw-colour").map((x) => x.line)).toEqual([1]);
  });
  it("raw-px ignores 1px hairlines", () => {
    expect(run("bad/raw-px")).toHaveLength(1);
  });
  it("raw-font flags font-size and a font shorthand without a type token", () => {
    expect(run("bad/raw-font").map((x) => x.line)).toEqual([1, 2]);
  });
  it("left-stripe flags border-left, inset shadow and logical width", () => {
    expect(run("bad/left-stripe").map((x) => x.line)).toEqual([1, 2, 3]);
  });
  it("left-stripe flags a thick Tailwind start border on a rounded box, not hairlines or blockquotes", () => {
    const f = run("bad/left-stripe-tailwind");
    expect(f.every((x) => x.rule === "left-stripe" && x.level === "error"), JSON.stringify(f)).toBe(true);
    expect(f.map((x) => x.line)).toEqual([1, 2]);
  });
  it("i18n-parity compares en and vi", () => {
    const f = run("bad/i18n-parity", { i18n: fx("bad/i18n-parity") });
    const msgs = f.filter((x) => x.rule === "i18n-parity").map((x) => x.message);
    expect(f.every((x) => x.level === "error")).toBe(true);
    expect(msgs.some((m) => m.includes("cancel") && m.includes("not in vi"))).toBe(true);
    expect(msgs.some((m) => m.includes("extra") && m.includes("not in en"))).toBe(true);
    expect(msgs.some((m) => m.includes("save") && m.includes("empty"))).toBe(true);
  });
  it("primary-count is a warning", () => {
    const f = run("bad/primary-count");
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ rule: "primary-count", level: "warn", line: 5 });
  });
  it("sign-in-shell warns on a bare AuthShell, actions with no ThemeSwitch and a second h1", () => {
    const f = run("bad/sign-in-shell");
    expect(f.every((x) => x.rule === "sign-in-shell" && x.level === "warn"), JSON.stringify(f)).toBe(true);
    expect(f.map((x) => [x.line, x.message.slice(0, 30)])).toEqual([
      [3, "AuthShell has no headline, foo"],
      [3, "AuthShell actions have no Them"],
      [5, "2 h1 in a sign-in page; the fo"],
    ]);
  });
  it("sign-in-shell accepts a full AuthShell and a spread", () => {
    const dir = mkdtempSync(join(tmpdir(), "audit-signin-"));
    try {
      writeFileSync(
        join(dir, "SignIn.tsx"),
        `export const A = () => (\n  <AuthShell brand="b" actions={<><Select options={[]} /><ThemeSwitch value="system" /></>} headline="One account" footer="2026">\n    <h1>Welcome back</h1>\n  </AuthShell>\n);\nexport const B = (p: object) => <AuthShell brand="b" {...p} />;\n`,
      );
      expect(audit(dir, {}).findings.filter((x: Finding) => x.rule === "sign-in-shell")).toEqual([]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it("label-voice is a warning", () => {
    const f = run("bad/label-voice");
    expect(f).toHaveLength(1);
    expect(f[0]).toMatchObject({ rule: "label-voice", level: "warn" });
  });
  it("label-voice does not count the copyright sign as an emoji", () => {
    const dir = mkdtempSync(join(tmpdir(), "audit-voice-"));
    try {
      writeFileSync(join(dir, "Foot.tsx"), `export const F = () => <footer>© 2026 xDev</footer>;\nexport const G = () => <p>Done 🎉</p>;\n`);
      expect(audit(dir, {}).findings.filter((x: Finding) => x.rule === "label-voice").map((x: Finding) => x.line)).toEqual([2]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it("skips unknown-token with a note when no manifest exists", () => {
    const r = audit(fx("bad/unknown-token"), { manifest: fx("missing.json") });
    expect(r.findings).toEqual([]);
    expect(r.notes[0]).toContain("unknown-token skipped");
  });
});

describe("audit: focus-outline exemption", () => {
  it("allows outline: none only under :not(:focus-visible)", () => {
    const dir = mkdtempSync(join(tmpdir(), "xdev-audit-"));
    try {
      writeFileSync(join(dir, "a.css"), ".a:focus:not(:focus-visible) { outline: none; }\n.b:focus { outline: none; }\n");
      const f = audit(dir, { manifest }).findings.filter((x: Finding) => x.rule === "focus-outline");
      expect(f.map((x: Finding) => x.line)).toEqual([2]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("audit: default manifest", () => {
  it("finds a manifest without --manifest, so unknown-token runs", () => {
    const r = audit(fx("bad/unknown-token"));
    expect(r.notes.filter((n: string) => n.includes("skipped"))).toEqual([]);
    expect(r.findings.some((f: Finding) => f.rule === "unknown-token")).toBe(true);
  });
  it("prefers the manifest installed in the scanned project", () => {
    const dir = mkdtempSync(join(tmpdir(), "xdev-audit-"));
    try {
      mkdirSync(join(dir, "node_modules/@xdev-asia/ui/dist"), { recursive: true });
      writeFileSync(join(dir, "node_modules/@xdev-asia/ui/dist/ai-manifest.json"), JSON.stringify({ tokens: [{ name: "only-here" }] }));
      mkdirSync(join(dir, "src"));
      writeFileSync(join(dir, "src/a.css"), ".a { color: var(--only-here); background: var(--bg-0); }\n");
      const r = audit(join(dir, "src"));
      expect(r.findings.map((f: Finding) => f.message).join("\n")).toContain("bg-0");
      expect(r.findings.every((f: Finding) => !f.message.includes("only-here"))).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

const inDir = (files: Record<string, string>, opts: Record<string, unknown> = {}): Finding[] => {
  const dir = mkdtempSync(join(tmpdir(), "xdev-audit-"));
  try {
    for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body);
    return audit(dir, { manifest, ...opts }).findings;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};

describe("audit: accessibility rules", () => {
  it("positive-tabindex flags tabIndex above 0 only", () => {
    const f = run("bad/positive-tabindex");
    expect(f.map((x) => [x.rule, x.level, x.line])).toEqual([
      ["positive-tabindex", "error", 4],
      ["positive-tabindex", "error", 7],
    ]);
  });
  it("icon-button-name flags unnamed icon-only buttons, not named ones or ones with text", () => {
    const f = run("bad/icon-button-name");
    expect(f.map((x) => [x.rule, x.level, x.line])).toEqual([
      ["icon-button-name", "error", 6],
      ["icon-button-name", "error", 12],
    ]);
  });
  it("icon-button-name skips buttons with a spread or an expression child", () => {
    const f = inDir({
      "a.tsx": 'export const A = (p: object) => (<div><button {...p}><Icon name="close" /></button><button>{p.toString()}</button></div>);\n',
    });
    expect(f.filter((x) => x.rule === "icon-button-name")).toEqual([]);
  });
  it("target-size warns on fixed sizes under 24px on interactive subjects only", () => {
    const f = run("bad/target-size");
    expect(f.every((x) => x.rule === "target-size" && x.level === "warn")).toBe(true);
    expect(f.map((x) => x.line)).toEqual([1, 1]);
  });
  it("target-size resolves size tokens and ignores visually hidden inputs", () => {
    const f = inDir({
      "a.css": '.x-btn { height: var(--x-space-4); }\n.sw input[type="checkbox"] { width: 1rem; height: 1rem; opacity: 0; }\n.x-btn-group { height: 1rem; }\n',
    });
    expect(f.filter((x) => x.rule === "target-size").map((x) => x.line)).toEqual([1]);
  });
  it("target-size treats classes put on a button in TSX as controls", () => {
    const f = inDir({
      "a.tsx": 'export const A = () => <div><button type="button" className="tab-close">Close tab</button><span className="tag">Tag</span></div>;\n',
      "a.css": ".tab-close { width: 1.25rem; }\n.tag { width: 1rem; }\n",
    });
    expect(f.map((x) => [x.rule, x.file, x.line])).toEqual([["target-size", "a.css", 1]]);
  });
  it("reduced-motion warns only for keyframes that move, in a file with no guard", () => {
    const f = run("bad/reduced-motion");
    expect(f.map((x) => [x.rule, x.level, x.line])).toEqual([["reduced-motion", "warn", 3]]);
  });
  it("reduced-motion accepts a guard in the file or a universal guard anywhere", () => {
    const anim = "@keyframes x-slide { from { transform: translateY(0.5rem); } }\n.t { animation: x-slide 1s; }\n";
    expect(inDir({ "a.css": `${anim}@media (prefers-reduced-motion: reduce) { .t { animation: none; } }\n` })).toEqual([]);
    expect(inDir({ "a.css": anim, "b.css": "@media (prefers-reduced-motion: reduce) { *, *::before { animation-duration: 0.01ms !important; } }\n" })).toEqual([]);
  });
  it("focus-outline accepts a :focus-visible rule that restores a ring for the same selector", () => {
    const f = inDir({ "a.css": ".c { outline: none; }\n.c:focus-visible { outline: 2px solid var(--x-color-signal); }\n.d { outline: 0; }\n" });
    expect(f.map((x) => [x.rule, x.line])).toEqual([["focus-outline", 3]]);
  });
  it("forced-colors warns when box-shadow is the only focus ring", () => {
    const f = run("bad/forced-colors");
    expect(f.map((x) => [x.rule, x.level, x.line])).toEqual([["forced-colors", "warn", 1]]);
    const guarded = inDir({ "a.css": ".f:focus-visible { outline: none; box-shadow: 0 0 0 0.125rem var(--x-color-signal); }\n@media (forced-colors: active) { .f:focus-visible { outline: 0.125rem solid; } }\n" });
    expect(guarded).toEqual([]);
  });
});

describe("audit: responsive rules", () => {
  it("fixed-width warns on uncapped widths over 320px outside a min-width query", () => {
    const f = inDir({
      "a.css": [
        ".a { width: 30rem; }",
        ".b { min-width: 400px; }",
        ".c { width: 30rem; max-width: 100%; }",
        "@media (min-width: 64rem) { .d { width: 30rem; } }",
        ".e { width: 20rem; }",
        ".f { width: min(30rem, 100%); }",
      ].join("\n") + "\n",
    }).filter((x) => x.rule === "fixed-width");
    expect(f.map((x) => [x.level, x.line])).toEqual([
      ["warn", 1],
      ["warn", 2],
    ]);
  });
  it("nowrap warns on containers that neither scroll nor clip, not on controls", () => {
    const f = inDir({
      "a.css": [
        ".row { display: flex; white-space: nowrap; }",
        ".cell { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }",
        ".tabs { white-space: nowrap; overflow-x: auto; }",
        ".app-btn { white-space: nowrap; }",
      ].join("\n") + "\n",
    }).filter((x) => x.rule === "nowrap");
    expect(f.map((x) => [x.level, x.line])).toEqual([["warn", 1]]);
  });
});

describe("audit: token contrast", () => {
  it("uses the WCAG 2.2 formula", () => {
    expect(contrastRatio([255, 255, 255, 1], [0, 0, 0, 1])).toBeCloseTo(21, 5);
    expect(contrastRatio(parseColour("#777777"), parseColour("#ffffff"))).toBeLessThan(4.5);
    expect(contrastRatio(parseColour("#767676"), parseColour("#ffffff"))).toBeGreaterThanOrEqual(4.5);
  });
  it("composites a translucent ground over its base before measuring", () => {
    const tint = parseColour("rgba(0, 0, 0, 0.5)");
    expect(tint).toEqual([0, 0, 0, 0.5]);
    expect(parseColour("#00000080")?.[3]).toBeCloseTo(0.5, 2);
    expect(contrastRatio([255, 255, 255, 1], tint, [255, 255, 255, 1])).toBeCloseTo(contrastRatio([255, 255, 255, 1], [127.5, 127.5, 127.5, 1]), 5);
  });
  it("every error-level token pair passes in dark and light", () => {
    const tokens = JSON.parse(readFileSync(manifest, "utf8")).tokens;
    const report = contrastReport(tokens) as { fg: string; bg: string; theme: string; ratio: number; pass: boolean; level: string }[];
    expect(report.length).toBeGreaterThan(100);
    expect(report.filter((p) => p.level === "error" && !p.pass).map((p) => `${p.fg}/${p.bg}/${p.theme} ${p.ratio.toFixed(2)}`)).toEqual([]);
  });
  it("text-3 reaches 4.5:1 and line-strong 3:1 on every ground in both themes", () => {
    const tokens = JSON.parse(readFileSync(manifest, "utf8")).tokens;
    const report = contrastReport(tokens) as { fg: string; bg: string; theme: string; ratio: number }[];
    const of = (fg: string) => report.filter((p) => p.fg === fg);
    for (const fg of ["text-3"]) {
      expect(of(fg).map((p) => p.bg).sort()).toEqual(["bg-0", "bg-1", "bg-2", "bg-3", "side-tint", "term"].flatMap((b) => [b, b]).sort());
      expect(of(fg).filter((p) => p.ratio < 4.5).map((p) => `${p.bg}/${p.theme} ${p.ratio.toFixed(2)}`)).toEqual([]);
    }
    for (const fg of ["line-strong", "x-color-line-strong"]) {
      expect(of(fg).length).toBeGreaterThanOrEqual(8);
      expect(of(fg).filter((p) => p.ratio < 3).map((p) => `${fg}/${p.bg}/${p.theme} ${p.ratio.toFixed(2)}`)).toEqual([]);
    }
  });
  it("every ground (default and each opt-in one) passes the text, edge, accent, focus and link pairs in both themes", () => {
    const json = JSON.parse(readFileSync(resolve(here, "../tokens/tokens.json"), "utf8"));
    const base = Object.fromEntries(json.color.tokens.map((t: { name: string; value: unknown }) => [t.name, t.value]));
    const failures: string[] = [];
    type Ground = { id: string; tokens: { name: string; value: string | Record<string, string> }[] };
    const all: Ground[] = [{ id: "default", tokens: [] }, ...(json.color.grounds as Ground[])];
    expect(all.map((g) => g.id)).toEqual(expect.arrayContaining(["default", "navy", "fold", "ocean"]));
    for (const g of all) {
      for (const theme of ["dark", "light"]) {
        const set = Object.fromEntries(g.tokens.map((t) => [t.name, typeof t.value === "string" ? t.value : t.value[theme]]));
        const val = (n: string): string => {
          const v = set[n] ?? (base[n] as Record<string, string>)?.[theme] ?? base[n];
          const m = /^\{([a-z0-9-]+)\}$/.exec(String(v));
          return m?.[1] ? val(m[1]) : String(v);
        };
        const rgb = (n: string) => parseColour(val(n)) as [number, number, number, number];
        const over = rgb("bg-2");
        // The link colour the components use: color-mix(in srgb, var(--x-color-accent) 70%, var(--text-1)).
        const [a, t] = [rgb("x-color-accent"), rgb("text-1")];
        const link = [0, 1, 2].map((i) => (a[i] ?? 0) * 0.7 + (t[i] ?? 0) * 0.3).concat(1);
        const check = (fg: string, fgc: number[], bg: string, need: number) => {
          const r = contrastRatio(fgc, rgb(bg), over);
          if (r < need) failures.push(`${g.id}/${theme} ${fg} on ${bg} ${r.toFixed(2)} < ${need}`);
        };
        const grounds = ["bg-0", "bg-1", "bg-2", "bg-3"];
        const surfaces = ["x-color-bg", "x-color-panel", "x-color-surface", "x-color-surface-2"];
        for (const bg of [...grounds, "side-tint", "term"]) for (const fg of ["text-1", "text-2", "text-3"]) check(fg, rgb(fg), bg, 4.5);
        for (const bg of surfaces) for (const fg of ["x-color-ink", "x-color-muted"]) check(fg, rgb(fg), bg, 4.5);
        for (const bg of grounds) check("line-strong", rgb("line-strong"), bg, 3);
        for (const bg of surfaces) check("x-color-line-strong", rgb("x-color-line-strong"), bg, 3);
        check("x-color-on-accent", rgb("x-color-on-accent"), "x-color-accent", 4.5);
        for (const bg of grounds) check("accent", rgb("accent"), bg, 3);
        for (const bg of [...grounds, ...surfaces]) check("x-color-focus", rgb("x-color-focus"), bg, 3);
        for (const bg of [...grounds, ...surfaces, "x-color-accent-soft"]) check("link", link, bg, 4.5);
      }
    }
    expect(failures).toEqual([]);
  });
  it("keeps the hairline tokens and strengthens them under prefers-contrast: more", () => {
    const css = readFileSync(resolve(here, "../src/styles/tokens.css"), "utf8");
    const tokens = JSON.parse(readFileSync(resolve(here, "../tokens/tokens.json"), "utf8"));
    const line = tokens.color.tokens.find((t: { name: string }) => t.name === "line");
    expect(line.value).toEqual({ dark: "#2a2b31", light: "#dcdfe5" });
    const more = css.slice(css.indexOf("@media (prefers-contrast: more)"));
    expect(more).toContain("--line: var(--line-strong)");
    expect(more).toContain("--x-color-line: var(--x-color-line-strong)");
    expect(more).toMatch(/--text-2: color-mix/);
    expect(more).toMatch(/--text-3: color-mix/);
  });
  it("is opt-in and reports known exceptions as warnings", () => {
    expect(run("good", { i18n: fx("good/i18n") }).some((x) => x.rule === "contrast")).toBe(false);
    const f = audit(fx("good"), { manifest, contrast: true }).findings as Finding[];
    const c = f.filter((x) => x.rule === "contrast");
    expect(c.length).toBeGreaterThan(0);
    expect(c.every((x) => x.level === "warn" && /^(line|x-color-line) /.test(x.message))).toBe(true);
  });
});

describe("audit: page rules", () => {
  const only = (f: Finding[], rule: string) => f.filter((x) => x.rule === rule);
  const at = (f: Finding[], rule: string) => only(f, rule).map((x) => [x.line, x.level]);
  it("list-empty warns on a DataTable with no empty state", () => {
    const f = inDir({
      "List.tsx": [
        `export const A = () => <DataTable caption="Users" rows={[]} rowKey={(r) => r.id} columns={[]} />;`,
        `export const B = () => <DataTable caption="Users" rows={[]} rowKey={(r) => r.id} columns={[]} empty={<EmptyState title="No users" />} />;`,
        `export const C = (p: object) => <DataTable {...p} />;`,
        `export const D = () => <DataTable caption="Matrix" rows={RESOURCES} rowKey={(r) => r} columns={[]} />;`,
        "",
      ].join("\n"),
    });
    expect(at(f, "list-empty")).toEqual([[1, "warn"]]);
  });
  it("confirm-dialog warns on a destructive Dialog that is not modal, not alert or not locked", () => {
    const f = inDir({
      "Del.tsx": [
        `export const A = () => <Dialog alert tone="danger" title="Delete?" onConfirm={go} />;`,
        `export const B = () => <Dialog modal tone="danger" title="Delete?" busy={busy} onConfirm={go} />;`,
        `export const C = () => <Dialog modal alert tone="danger" title="Delete?" confirmDisabled={busy} onConfirm={go} />;`,
        `export const D = () => <Dialog modal title="Rename" onConfirm={go} />;`,
        `export const E = () => <Dialog modal={false} alert busy={b} title="Delete?" onConfirm={go} />;`,
        "",
      ].join("\n"),
    });
    const c = only(f, "confirm-dialog");
    expect(c.every((x) => x.level === "warn")).toBe(true);
    expect(c.map((x) => [x.line, x.message.split(";")[0]])).toEqual([
      [1, "Destructive Dialog is not modal"],
      [1, "Destructive Dialog does not lock while the request runs"],
      [2, "Destructive Dialog has no alert"],
      [5, "Destructive Dialog is not modal"],
    ]);
  });
  it("form-busy warns on a FormDialog with no busy", () => {
    const f = inDir({
      "New.tsx": `export const A = () => <FormDialog title="New" onSubmit={s} onCancel={c}><Field label="Name" /></FormDialog>;\nexport const B = () => <FormDialog title="New" busy={b} onSubmit={s} onCancel={c} />;\n`,
    });
    expect(at(f, "form-busy")).toEqual([[1, "warn"]]);
  });
  it("autocomplete warns on password, email and tel fields with no autoComplete", () => {
    const f = inDir({
      "Form.tsx": [
        `export const A = () => <Field label="Password" type="password" />;`,
        `export const B = () => <input type="email" name="email" />;`,
        `export const C = () => <Field label="Password" type="password" autoComplete="current-password" />;`,
        `export const D = () => <Field label="Name" />;`,
        `export const E = () => <input type="tel" autocomplete="tel" />;`,
        "",
      ].join("\n"),
    });
    expect(at(f, "autocomplete")).toEqual([[1, "warn"], [2, "warn"]]);
  });
  it("img-alt is an error on an img with no alt", () => {
    const f = inDir({ "Logo.tsx": `export const A = () => <img src="/a.svg" />;\nexport const B = () => <img src="/a.svg" alt="" />;\nexport const C = (p: object) => <img {...p} />;\n` });
    expect(at(f, "img-alt")).toEqual([[1, "error"]]);
  });
  it("stat-delta warns on a StatTile delta with no basis", () => {
    const f = inDir({
      "Dash.tsx": `export const A = () => <StatTile label="Requests" value="12" delta="+4%" />;\nexport const B = () => <StatTile label="Requests" value="12" delta="+4%" hint="vs last week" />;\nexport const C = () => <StatTile label="Requests" value="12" />;\n`,
    });
    expect(at(f, "stat-delta")).toEqual([[1, "warn"]]);
  });
  it("resource-face warns on a ResourceCard with no face, or an Avatar or img as its face", () => {
    const f = inDir({
      "Grid.tsx": [
        `export const A = () => <ResourceCard title="OpenAI" />;`,
        `export const B = () => <ResourceCard title="OpenAI" leading={<Avatar name="OpenAI" />} />;`,
        `export const C = () => <ResourceCard title="OpenAI" leading={p.logo ? <img src={p.logo} alt="" /> : null} status="on" />;`,
        `export const D = () => <ResourceCard title="OpenAI" leading={<Emblem name="OpenAI" src={logo} />} trailing={<Avatar name="x" />} />;`,
        "",
      ].join("\n"),
    });
    expect(at(f, "resource-face")).toEqual([[1, "warn"], [2, "warn"], [3, "warn"]]);
  });
  it("i18n-labels warns on library parts with English defaults and no labels, only with --i18n", () => {
    const files = {
      "Page.tsx": [
        `export const A = () => <DataTable caption="x" rows={[]} rowKey={k} columns={[]} empty={e} />;`,
        `export const B = () => <Pagination page={1} pages={3} onChange={go} labels={ui.pagination} />;`,
        `export const C = () => <Dialog modal title="Rename" confirmLabel={t("ok")} cancelLabel={t("cancel")} />;`,
        `export const D = () => <Dialog modal title="Rename" confirmLabel={t("ok")} />;`,
        `export const E = () => <Button variant="primary">Go</Button>;`,
        `export const F = () => <EmptyState title="None yet" />;`,
        `export const G = () => <EmptyState title="Set up" steps={steps} />;`,
        `export const H = () => <ShellTitle title="Usage" />;`,
        `export const I = () => <Spinner size="md" label={t("loading")} />;`,
        `export function J() { const [d, setD] = useState<Dialog | null>(null); return d; }`,
        `export const K = () => <Spinner />;`,
        `export const L = () => <Field label={t("name")} type="email" autoComplete="email" />;`,
        `export const M = () => <Field label={t("pw")} type="password" autoComplete="current-password" />;`,
        `export const N = () => <Field label={t("pin")} type="password" reveal={false} autoComplete="off" />;`,
        `export const O = () => <Label htmlFor="x">{t("owner")}</Label>;`,
        `export const P = () => <Label htmlFor="x" required>{t("owner")}</Label>;`,
        `export const Q = () => <StatusPage kind="404" locale={locale} />;`,
        `export const R = () => <StatusPage kind="404" />;`,
        "",
      ].join("\n"),
      "en.ts": `export const en = { ok: "OK" };\n`,
      "vi.ts": `export const vi = { ok: "OK" };\n`,
    };
    expect(only(inDir(files), "i18n-labels")).toEqual([]);
    const dir = mkdtempSync(join(tmpdir(), "audit-labels-"));
    try {
      for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body);
      const f = only(audit(dir, { manifest, i18n: dir }).findings, "i18n-labels");
      expect(f.map((x: Finding) => [x.line, x.level, x.message.slice(0, 20)])).toEqual([
        [1, "warn", "DataTable has no lab"],
        [4, "warn", "Dialog has no labels"],
        [7, "warn", "EmptyState has no la"],
        [11, "warn", "Spinner has no label"],
        [13, "warn", "Field has no labels;"],
        [16, "warn", "Label has no labels;"],
        [18, "warn", "StatusPage has no la"],
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("audit: command line", () => {
  // pnpm installs packages behind a symlink; the script must still run from there, not exit 0 silently.
  it("runs when started through a symlinked folder", () => {
    const tmp = mkdtempSync(join(tmpdir(), "audit-link-"));
    try {
      const link = join(tmp, "scripts");
      symlinkSync(resolve(here, "../skills/xdev-ui-review/scripts"), link, "junction");
      const out = execFileSync(process.execPath, [join(link, "audit.mjs"), fx("good")], { encoding: "utf8" });
      expect(out).toMatch(/^audit: \d+ files, 0 errors/m);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe("audit: motion, viewport and paste rules", () => {
  const rules = new Set(["layout-motion", "will-change", "viewport-height", "raw-z-index", "paste-block"]);
  const only = (f: Finding[]) => f.filter((x) => rules.has(x.rule)).map((x) => [x.rule, x.level, x.line]);
  it("layout-motion flags transitions and keyframes of layout properties or all", () => {
    const css = [
      ".a { transition: width 0.2s; }",
      ".b { transition: 0.2s; }",
      ".c { transition: none; }",
      ".d { transition: opacity 0.2s ease, transform 0.2s cubic-bezier(0.2, 0, 0, 1); }",
      ".e { transition-property: margin-left, opacity; }",
      "@keyframes grow { from { height: 0; } }",
      ".g { animation: grow 0.2s; }",
      "@keyframes fade { from { opacity: 0; } }",
      ".h { animation: fade 0.2s; }",
    ].join("\n");
    expect(only(inDir({ "a.css": css }))).toEqual([
      ["layout-motion", "warn", 1],
      ["layout-motion", "warn", 2],
      ["layout-motion", "warn", 5],
      ["layout-motion", "warn", 7],
    ]);
  });
  it("will-change is allowed only under a state", () => {
    const css = ".a { will-change: transform; }\n.b[data-panning] .c { will-change: transform; }\n.d:hover { will-change: opacity; }\n.e { will-change: auto; }\n";
    expect(only(inDir({ "a.css": css }))).toEqual([["will-change", "warn", 1]]);
  });
  it("viewport-height wants dvh after vh, in CSS, style props and Tailwind classes", () => {
    const css = ".a { min-height: 100vh; }\n.b { height: 100vh; height: 100dvh; }\n.c { height: 100dvh; height: 100vh; }\n";
    const tsx = 'export const A = () => <div className="min-h-screen" />;\nexport const B = () => <div style={{ height: "100vh" }} />;\nexport const C = () => <div className="h-dvh" />;\n';
    const f = inDir({ "a.css": css, "A.tsx": tsx }).filter((x) => x.rule === "viewport-height");
    expect(f.map((x) => `${x.file}:${x.line}`).sort()).toEqual(["A.tsx:1", "A.tsx:2", "a.css:1", "a.css:3"]);
  });
  it("raw-z-index allows 0, 1, -1 and tokens", () => {
    const css = ".a { z-index: 9999; }\n.b { z-index: 1; }\n.c { z-index: var(--x-z-modal); }\n.d { z-index: -1; }\n";
    const tsx = "export const A = () => <div style={{ zIndex: 50 }} />;\nexport const B = () => <div style={{ zIndex: 1 }} />;\n";
    expect(only(inDir({ "a.css": css, "A.tsx": tsx }))).toEqual([
      ["raw-z-index", "warn", 1],
      ["raw-z-index", "warn", 1],
    ]);
  });
  it("paste-block is an error", () => {
    const tsx = 'export const A = () => <input onPaste={(e) => e.preventDefault()} />;\nexport const B = () => <input onPaste={(e) => log(e)} />;\n';
    expect(only(inDir({ "A.tsx": tsx }))).toEqual([["paste-block", "error", 1]]);
  });
});

describe("audit: label-voice and arrow functions", () => {
  it("does not read code after an arrow as UI text", () => {
    const tsx = "export const A = (xs: X[]) => xs.filter((e) => !e.off).map<Row>((e) => e);\nexport const B = () => <p>Saved!</p>;\n";
    expect(inDir({ "A.tsx": tsx }).filter((x) => x.rule === "label-voice").map((x) => x.line)).toEqual([2]);
  });
});

describe("audit: web interface rules", () => {
  const only = (f: Finding[], rule: string) => f.filter((x) => x.rule === rule).map((x) => [x.file, x.line, x.level]);
  it("ellipsis flags three dots in UI text, placeholders and strings files", () => {
    const tsx = 'export const A = () => <p>Loading...</p>;\nexport const B = () => <input placeholder="Search..." />;\nexport const C = () => <p>Loading…</p>;\n';
    expect(only(inDir({ "A.tsx": tsx }), "ellipsis")).toEqual([["A.tsx", 1, "warn"], ["A.tsx", 2, "warn"]]);
  });
  it("click-div flags clickable divs and spans without a role", () => {
    const tsx = 'export const A = () => <div onClick={go}>Open</div>;\nexport const B = () => <div role="button" tabIndex={0} onClick={go} onKeyDown={k}>Open</div>;\nexport const C = () => <span onClick={go} />;\n';
    expect(only(inDir({ "A.tsx": tsx }), "click-div")).toEqual([["A.tsx", 1, "error"], ["A.tsx", 3, "error"]]);
  });
  it("nav-onclick flags buttons that only navigate", () => {
    const tsx = 'export const A = () => <Button onClick={() => navigate("#/")}>Home</Button>;\nexport const B = () => <Button href="#/">Home</Button>;\nexport const C = () => <button onClick={() => { window.location.href = "/x"; }}>Go</button>;\n';
    expect(only(inDir({ "A.tsx": tsx }), "nav-onclick").map((x) => x[1])).toEqual([1, 3]);
  });
  it("zoom-block reads the index.html above the source folder", () => {
    const dir = mkdtempSync(join(tmpdir(), "xdev-audit-"));
    try {
      mkdirSync(join(dir, "src"));
      writeFileSync(join(dir, "src/a.css"), ".a { color: var(--text-1); }\n");
      writeFileSync(join(dir, "index.html"), '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />\n');
      const f = audit(join(dir, "src"), { manifest }).findings.filter((x: Finding) => x.rule === "zoom-block");
      expect(f).toHaveLength(1);
      expect(f[0].level).toBe("error");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
