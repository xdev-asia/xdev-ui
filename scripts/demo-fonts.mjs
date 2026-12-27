// The demo site asks no other host for anything: `localFonts` points every Google Fonts stylesheet of the build at
// fonts/fonts.css, which `demoFonts` makes from the @fontsource packages. The package's own fonts.css is not changed.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, relative } from "node:path";

const SHEETS = ["@fontsource-variable/roboto/index.css", "@fontsource-variable/jetbrains-mono/index.css", "@fontsource/be-vietnam-pro/700.css", "@fontsource/be-vietnam-pro/800.css"];

/** Pure: the text of a page or a stylesheet with its Google Fonts address replaced by `href`. */
export const localFonts = (text, href) =>
  text.replace(/[ \t]*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com"[^>]*>\n?/g, "").replace(/https:\/\/fonts\.googleapis\.com\/css2\?[^"')\s]+/g, href);

/** Pure: @fontsource names a variable font "Roboto Variable"; the tokens ask for "Roboto". */
export const fontCss = (css) => css.replace(/(font-family:\s*'[^']+?) Variable'/g, "$1'");

/** Writes fonts/ into a built site and points its pages and stylesheets at it. */
export function demoFonts(dir) {
  const require = createRequire(import.meta.url);
  const out = join(dir, "fonts");
  mkdirSync(join(out, "files"), { recursive: true });
  let css = "";
  for (const sheet of SHEETS) {
    const from = require.resolve(sheet);
    const text = readFileSync(from, "utf8");
    for (const [, file] of text.matchAll(/url\(\.\/files\/([^)]+)\)/g)) copyFileSync(join(dirname(from), "files", file), join(out, "files", basename(file)));
    css += fontCss(text);
  }
  writeFileSync(join(out, "fonts.css"), css);
  for (const name of readdirSync(dir, { recursive: true })) {
    if (!/\.(html|css)$/.test(name)) continue;
    const file = join(dir, name);
    const text = readFileSync(file, "utf8");
    const local = localFonts(text, relative(dirname(file), join(out, "fonts.css")).replaceAll("\\", "/"));
    if (local !== text) writeFileSync(file, local);
  }
}
