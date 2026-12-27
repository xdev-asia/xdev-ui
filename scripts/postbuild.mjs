// Copies standalone CSS, tokens and the AI files next to the bundle; checks the outputs exist.
// `--demo`: copies llms.txt, llms-full.txt, ai-manifest.json and the static studio template into dist-demo, and gives it its own fonts.
import { chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { wrapInLayer } from "./css-layer.mjs";
import { demoFonts } from "./demo-fonts.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ai = ["ai-manifest.json", "llms.txt", "llms-full.txt"];
const copy = (from, dir) => copyFileSync(resolve(root, from), resolve(root, dir, from.split("/").pop()));

if (process.argv.includes("--demo")) {
  for (const f of ai) copy(`generated/${f}`, "dist-demo");
  // examples/studio is plain HTML: nothing to build, its page files are served as they are.
  mkdirSync(resolve(root, "dist-demo/showcase/studio"), { recursive: true });
  for (const f of readdirSync(resolve(root, "examples/studio")).filter((n) => /\.(html|css|js)$/.test(n))) copy(`examples/studio/${f}`, "dist-demo/showcase/studio");
  demoFonts(resolve(root, "dist-demo"));
  console.log("dist-demo ai ok");
  process.exit(0);
}

copy("src/styles/tokens.css", "dist");
copy("src/styles/tailwind.css", "dist");
copy("src/styles/fonts.css", "dist");
copy("src/styles/languages.css", "dist");
copy("tokens/tokens.json", "dist");
writeFileSync(resolve(root, "dist/styles.layered.css"), wrapInLayer(readFileSync(resolve(root, "dist/styles.css"), "utf8")));
for (const f of ai) copy(`generated/${f}`, "dist");
try {
  chmodSync(resolve(root, "dist/mcp.js"), 0o755);
} catch {
  // Windows: npm sets the bin mode on install.
}
for (const f of ["index.js", "index.d.ts", "editor.js", "editor/index.d.ts", "image.js", "image/index.d.ts", "styles.css", "styles.layered.css", "tokens.css", "tailwind.css", "fonts.css", "languages.css", "tokens.json", "mcp.js", ...ai]) {
  if (!existsSync(resolve(root, "dist", f))) {
    console.error(`missing dist/${f}`);
    process.exit(1);
  }
}
console.log("dist ok");
