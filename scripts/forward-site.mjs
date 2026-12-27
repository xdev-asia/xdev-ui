// ui.xdev.asia was the site's first address; the site is now xdev.asia/ui/. This writes dist-forward/, all that
// ui.xdev.asia still serves: pages that lead to the same path there, and the text files agents fetch by address
// (published versions of the package name them). GitHub Pages has no server redirects.
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = "https://xdev.asia/ui";
/** Pages with a file of their own, so they answer 200 and work without script; 404.html takes every other path. */
export const PATHS = ["", "storybook/", "showcase/admin/", "showcase/portal/", "showcase/studio/"];

/** Pure: the page that forwards. Its script keeps the path, the query and the fragment; without script it leads to `path`. */
export const forwardPage = (path = "") => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>xDev UI is at xdev.asia/ui</title>
    <meta name="robots" content="noindex" />
    <link rel="canonical" href="${SITE}/${path}" />
    <script>location.replace("${SITE}" + location.pathname + location.search + location.hash)</script>
    <noscript><meta http-equiv="refresh" content="0; url=${SITE}/${path}" /></noscript>
  </head>
  <body>
    <p>xDev UI has moved to <a href="${SITE}/${path}">xdev.asia/ui</a></p>
  </body>
</html>
`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const out = join(root, "dist-forward");
  rmSync(out, { recursive: true, force: true });
  for (const path of PATHS) {
    mkdirSync(join(out, path), { recursive: true });
    writeFileSync(join(out, path, "index.html"), forwardPage(path));
  }
  writeFileSync(join(out, "404.html"), forwardPage());
  for (const file of ["llms.txt", "llms-full.txt", "ai-manifest.json"]) copyFileSync(join(root, "generated", file), join(out, file));
  console.log(`dist-forward ok: ${PATHS.length} pages + 404.html`);
}
