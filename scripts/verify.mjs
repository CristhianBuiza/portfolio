import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
for (const lang of ["es", "en"]) {
  const pdf = "cv/Cristhian_Buiza_Infantes_CV_" + lang.toUpperCase() + ".pdf";
  assert.deepEqual(read("public/" + pdf), read("dist/" + pdf));
  const html = read("dist/" + lang + "/index.html", "utf8");
  assert.ok(html.includes('lang="' + lang + '"'));
  assert.ok(html.includes('href="/' + pdf + '"'));
}
for (const file of [
  "dist/index.html",
  "dist/es/index.html",
  "dist/en/index.html",
  "single/03B-nocturno.html",
]) {
  const html = read(file, "utf8");
  assert.match(html, /<body class="night"/);
  const depor = html.match(/<article [^>]*id="job-2"[^>]*>([\s\S]*?)<\/article>/)?.[1];
  assert.ok(depor?.includes('href="https://depor.com/resultados/"'));
  assert.match(depor, /frontend[^<]+backend[^<]+Django[^<]+Opta/i);
  const choices = [...html.matchAll(/data-target="([^"]+)"/g)].map((x) => x[1]);
  assert.equal(choices.length, 7);
  assert.equal(new Set(choices).size, choices.length);
  assert.match(html, /<button [^>]*data-screen="depor"[^>]*data-target="job-2"/);
  for (const light of ["day", "night"]) {
    for (const locale of ["", "-en"]) {
      const path = "/stills/" + light + "-depor" + locale + ".webp";
      const image = read("dist" + path);
      assert.equal(image.toString("ascii", 8, 12), "WEBP");
      const src = file.startsWith("single/")
        ? "data:image/webp;base64," + image.toString("base64")
        : path;
      assert.ok(html.includes("data-" + light + locale + '="' + src + '"'));
    }
  }
  for (const id of choices) assert.ok(html.includes('id="' + id + '"'));
  for (const id of ["experience", "projects", "skills", "contact", "monitor"])
    assert.ok(html.includes('id="' + id + '"'));
  if (file.startsWith("single/")) {
    assert.doesNotMatch(html, /(?:src|data-day|data-night)="\/(?:_astro|stills)\//);
    for (const lang of ["ES", "EN"])
      assert.ok(
        html.includes(read("public/cv/Cristhian_Buiza_Infantes_CV_" + lang + ".pdf").toString("base64")),
      );
  }
}
console.log(
  "Checked seven selectable screens, localized Depor results, three Astro routes, offline assets, night mode and both PDFs.",
);
