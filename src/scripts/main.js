import { $, all, tr, reduced, setLanguage, initialLanguage } from "./ui.js";
import { scoreSummary } from "./scores.js";

const buttons = all(".pick");
const requested = new URLSearchParams(location.search).get("screen");
const state = {
  screen:
    buttons.find((b) => b.dataset.screen === requested)?.dataset.screen ??
    $(".pick[aria-pressed=true]").dataset.screen,
  night: true,
};
const stage = $(".stage"),
  jump = $("#select");
let updateScene;
function render() {
  const selected = buttons.find((button) => button.dataset.screen === state.screen);
  for (const button of buttons) button.setAttribute("aria-pressed", String(button === selected));
  document.body.classList.toggle("night", state.night);
  document.querySelector('meta[name="theme-color"]').content = state.night ? "#121127" : "#eee9f6";
  $("#theme").setAttribute("aria-pressed", String(state.night));
  const title = selected.dataset.title;
  $("#project-name").textContent = title;
  jump.href = "#" + selected.dataset.target;
  jump.setAttribute("aria-label", tr("Ver detalles de ", "View details for ") + title);
  stage.setAttribute(
    "aria-label",
    tr("Escritorio 3D · En pantalla, ", "3D desk · Now showing ") + title,
  );
  if (state.screen === "depor") stage.setAttribute("aria-description", scoreSummary());
  else stage.removeAttribute("aria-description");
  const light = state.night ? "night" : "day";
  const src = tr(selected.dataset[light], selected.dataset[light + "En"] ?? selected.dataset[light]);
  const still = $(".still-image");
  if (still.getAttribute("src") !== src) still.setAttribute("src", src);
  updateScene?.(state);
}
function change(screen) {
  state.screen = screen;
  render();
}
for (const [index, button] of buttons.entries()) {
  button.onclick = () => change(button.dataset.screen);
  button.onkeydown = (event) => {
    const keys = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: buttons.length - 1 };
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      // On narrow screens the two rows have different button counts and widths.
      const otherRow = buttons.filter((b) => b.offsetTop !== button.offsetTop);
      if (!otherRow.length) return;
      const center = (b) => b.offsetLeft + b.offsetWidth / 2;
      const distance = (b) => Math.abs(center(b) - center(button));
      keys[event.key] = buttons.indexOf(otherRow.sort((a, b) => distance(a) - distance(b))[0]);
    }
    if (!(event.key in keys)) return;
    event.preventDefault();
    const next = (keys[event.key] + buttons.length) % buttons.length;
    buttons[next].focus({ preventScroll: true });
    change(buttons[next].dataset.screen);
  };
}
function language(lang, manual) {
  setLanguage(lang, manual);
  render();
}
for (const b of all("[data-lang]")) b.onclick = () => language(b.dataset.lang, true);
language(initialLanguage(), false);
$("#theme").onclick = () => {
  state.night = !state.night;
  render();
};
function menu(open) {
  $("#navsmall").hidden = !open;
  $("#menu").setAttribute("aria-expanded", String(open));
}
$("#menu").onclick = () => menu($("#navsmall").hidden);
document.addEventListener("click", (e) => {
  if (!e.target.closest("#menu")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("#navsmall").hidden) {
    menu(false);
    $("#menu").focus();
  }
});
const time = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Lima",
  hour: "2-digit",
  minute: "2-digit",
});
function clock() {
  $("time").textContent = time.format(new Date()) + " PET";
}
clock();
setInterval(clock, 15000);
if (!reduced) {
  for (const host of all("[data-tilt]")) {
    const card = host.matches(".media-card") ? host : host.querySelector(".shot");
    if (!card) continue;
    host.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = host.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5;
      card.classList.add("is-tilting");
      card.style.transform =
        "rotateY(" + x * 18 + "deg) rotateX(" + -y * 12 + "deg) scale(1.04)";
    });
    host.addEventListener("pointerleave", () => {
      card.classList.remove("is-tilting");
      card.style.removeProperty("transform");
    });
  }
}
// The content and monitor controls work before the 3D runtime is ready.
if (reduced || !window.WebGL2RenderingContext) {
  stage.classList.add("still");
} else {
  import("./desk.js")
    .then(({ mountDesk }) => {
      updateScene = mountDesk(state, change);
    })
    .catch((error) => {
      stage.classList.remove("live");
      stage.classList.add("still");
      console.warn("WebGL unavailable. Using static desk views.", error);
    });
}
