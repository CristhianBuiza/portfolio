export const $ = (sel) => document.querySelector(sel);
export const all = (sel) => Array.from(document.querySelectorAll(sel));
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const tr = (es, en) => (document.documentElement.lang === "es" ? es : en);
export function setLanguage(lang, manual = false) {
  document.documentElement.lang = lang;
  for (const b of all("[data-lang]")) b.setAttribute("aria-pressed", String(lang === b.dataset.lang));
  for (const el of all("[data-es][data-en]")) el.textContent = el.dataset[lang];
  for (const el of all("[data-alt]")) {
    el.dataset.original ??= el.getAttribute("aria-label");
    el.setAttribute("aria-label", tr(el.dataset.original, el.dataset.alt));
  }
  const file = "Cristhian_Buiza_Infantes_CV_" + lang.toUpperCase() + ".pdf";
  let url = "/cv/" + file;
  const embedded = $("#pdf-" + lang);
  if (embedded) url = "data:application/pdf;base64," + embedded.textContent.trim();
  for (const link of all("a.cv")) {
    link.download = file;
    link.setAttribute("href", url);
  }
  if (manual) {
    try {
      localStorage.setItem("cb.lang", lang);
    } catch {}
    if (location.protocol !== "file:" && /^\/(?:es|en)\/?$/.test(location.pathname))
      history.replaceState(null, "", "/" + lang + "/" + location.search + location.hash);
  }
}
export function initialLanguage() {
  const route = document.documentElement.dataset.locale;
  if (route === "es" || route === "en") return route;
  try {
    const lang = localStorage.getItem("cb.lang");
    if (lang === "es" || lang === "en") return lang;
  } catch {}
  return navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
}
