// examples/studio is static: no compiler reads it, so this checks that it loads and that it holds sample data only.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { Script } from "node:vm";
import { describe, expect, it } from "vitest";

const dir = resolve(__dirname, "../examples/studio");
const files = readdirSync(dir).filter((f) => /\.(html|css|js)$/.test(f));
const text = (f: string): string => readFileSync(join(dir, f), "utf8");
const html = text("index.html");

describe("examples/studio", () => {
  it("loads every script and stylesheet it has, and nothing that is missing", () => {
    const linked = [...html.matchAll(/(?:src|href)="([\w.-]+\.(?:js|css))"/g)].map((m) => m[1]!);
    expect(linked.filter((f) => !existsSync(join(dir, f)))).toEqual([]);
    expect(files.filter((f) => f !== "index.html" && !linked.includes(f))).toEqual([]);
  });
  it("has scripts that parse", () => {
    for (const f of files.filter((n) => n.endsWith(".js"))) expect(() => new Script(text(f), { filename: f })).not.toThrow();
  });
  it("lists only pages the template names in the layout check", () => {
    const js = files.filter((n) => n.endsWith(".js")).map(text).join("\n");
    const { routes } = JSON.parse(text("layout-routes.json")) as { routes: { name: string; hash: string }[] };
    expect(routes.map((r) => r.hash.slice(1).split("--")[0]).filter((p) => !js.includes(`"${p}"`))).toEqual([]);
  });
  it("uses reserved addresses for people", () => {
    const mails = files.flatMap((f) => [...text(f).matchAll(/[\w.-]+@[\w-]+(?:\.[\w-]+)+/g)].map((m) => m[0]));
    expect(mails.length).toBeGreaterThan(0);
    expect(mails.filter((m) => !/(^|[@.])example\.(com|org|net)\.?$/.test(m))).toEqual([]);
  });
  it("sends nothing", () => {
    // The API page shows a code sample with fetch(); it is a string, not a call.
    const sample = 'const res = await fetch("${u}"';
    for (const f of files) expect(text(f).replace(sample, ""), f).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|new WebSocket|new EventSource/);
  });
});
