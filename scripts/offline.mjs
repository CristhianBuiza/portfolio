// Export the production page as a self-contained file for local review.
import { readFileSync as read, writeFileSync as write, mkdirSync, readdirSync } from "node:fs";
import { build } from "esbuild";
import assert from "node:assert/strict";

const data = (file, mime) => "data:" + mime + ";base64," + read("dist" + file).toString("base64");
let page = read("dist/index.html", "utf8");
const entry = page.match(/<script type="module" src="(\/_astro\/[^"]+\.js)"><\/script>/);
assert.ok(entry, "Astro script not found");
const { outputFiles } = await build({
  // Bundle at source so file:// never requests a separate Vite chunk.
  entryPoints: ["src/scripts/main.js"],
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  minify: true,
  target: "es2020",
  legalComments: "none",
});
const js = outputFiles[0].text
  .replace(/\/shots\/[\w-]+\.webp/g, (file) => data(file, "image/webp"))
  .replace(/<\/script/gi, "<\\/script");
const pdf = ["es", "en"]
  .map(
    (lang) =>
      '<script type="application/octet-stream" id="pdf-' +
      lang +
      '">' +
      read("dist/cv/Cristhian_Buiza_Infantes_CV_" + lang.toUpperCase() + ".pdf").toString("base64") +
      "</script>",
  )
  .join("");
page = page
  .replace(entry[0], "")
  .replace(/<link rel="(?:alternate|modulepreload)"[^>]+>/g, "")
  .replace(/href="\/cv\/[^"]+\.pdf"/g, 'href="#cv"')
  .replace(/\/fonts\/[\w-]+\.woff2/g, (file) => data(file, "font/woff2"))
  .replace(/\/stills\/[\w-]+\.webp/g, (file) => data(file, "image/webp"))
  .replace(/\/shots\/[\w-]+\.webp/g, (file) => data(file, "image/webp"));
const licenses = [
  "three-LICENSE.txt",
  ...readdirSync("dist/fonts")
    .filter((n) => n.endsWith(".txt"))
    .map((n) => "fonts/" + n),
]
  .map((p) => read("dist/" + p, "utf8"))
  .join("\n")
  .replaceAll("--", "–");
page = page.replace(
  "</body>",
  () => pdf + "<script>" + js + "</script><!--\n" + licenses + "\n--></body>",
);
mkdirSync("single", { recursive: true });
write("single/03B-nocturno.html", page);
console.log("single/03B-nocturno.html · " + (Buffer.byteLength(page) / 1024 / 1024).toFixed(2) + " MiB");
