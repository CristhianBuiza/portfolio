import { tr } from "./ui.js";

// Archived Liga 1 results from https://depor.com/resultados/2026-04-04/
const fixtures = [
  [
    ["Universitario", "u", 1],
    ["Alianza Lima", "al", 0],
  ],
  [
    ["Melgar", "mel", 1],
    ["Cusco FC", "cus", 3],
  ],
  [
    ["D. Garcilaso", "gar", 3],
    ["Sport Boys", "boys", 2],
  ],
];

export function scoreSummary() {
  return [
    tr("Liga 1, 4 de abril de 2026. Resultados finales", "Liga 1, April 4, 2026. Final scores"),
    ...fixtures.map((teams) => teams.map(([name, , goals]) => name + " " + goals).join(", ")),
  ].join(". ");
}

// Small vector badges stay sharp on the curved CRT and need no external images.
function badge(c, key, x, y) {
  c.save();
  c.translate(x, y);
  const shield = key === "al" || key === "mel";
  const base = {
    u: "#fff6da",
    al: "#fff",
    mel: "#202027",
    cus: "#b28a49",
    gar: "#c8f1ff",
    boys: "#ef95b3",
  }[key];
  c.beginPath();
  if (shield) {
    c.moveTo(-24, -23);
    c.lineTo(24, -23);
    c.bezierCurveTo(24, 9, 18, 19, 0, 26);
    c.bezierCurveTo(-18, 19, -24, 9, -24, -23);
  } else c.arc(0, 0, 23, 0, Math.PI * 2);
  c.closePath();
  c.fillStyle = base;
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = {
    u: "#92152a",
    al: "#143470",
    mel: "#2c2830",
    cus: "#745222",
    gar: "#d8281a",
    boys: "#78324c",
  }[key];
  c.stroke();
  c.clip();
  if (key === "al") {
    c.fillStyle = "#143470";
    for (const left of [-21, -5, 11]) c.fillRect(left, -9, 10, 35);
    c.fillRect(-25, -14, 50, 4);
  } else if (key === "mel") {
    c.beginPath();
    c.moveTo(-25, -24);
    c.lineTo(25, -24);
    c.lineTo(-25, 26);
    c.fillStyle = "#ed393c";
    c.fill();
    c.fillStyle = "#fbd86a";
    c.fillRect(-25, -22, 50, 5);
  } else {
    c.fillStyle = key === "cus" ? "#261d1f" : c.strokeStyle;
    c.font = "900 36px Arial, sans-serif";
    c.fillText({ u: "U", cus: "C", gar: "G", boys: "SB" }[key], 0, 13, 36);
  }
  c.restore();
}

export function paintResults(c, w, h) {
  const ink = "#1d2023";
  const box = (x, y, width, height, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, width, height);
  };
  function text(value, x, y, size, color, maxWidth, align = "left") {
    c.font = "bold " + size + "px Arial, sans-serif";
    c.fillStyle = color;
    c.textAlign = align;
    c.fillText(value, x, y, maxWidth);
  }
  box(0, 0, w, h, "#eeeff0");
  box(0, 0, w, 103, "#007d34");
  c.save();
  c.transform(1, 0, -0.23, 1, 84, 0);
  box(0, 0, 262, 103, "#d6db46");
  text("depor", 18, 79, 93, "#202124", 223);
  c.restore();
  text(tr("RESULTADOS", "RESULTS"), 378, 77, 58, "#ffffff", 454);
  text(tr("Liga 1 · Perú", "Liga 1 · Peru"), 58, 160, 51, ink, 398);
  text(tr("04 ABR 2026", "04 APR 2026"), 840, 159, 43, "#464d52", 374, "right");
  fixtures.forEach((teams, index) => {
    const top = 180 + index * 148;
    c.beginPath();
    c.roundRect(33, top, 834, 137, 14);
    c.fillStyle = "#fff";
    c.fill();
    c.textAlign = "center";
    text("Final", 119, top + 85, 48, "#555c61", 124, "center");
    box(198, top + 18, 3, 100, "#dbe1df");
    teams.forEach(([name, key, score], row) => {
      const y = top + 37 + row * 63;
      c.textAlign = "center";
      badge(c, key, 253, y);
      text(name, 306, y + 20, 57, ink, 414);
      text(score, 794, y + 22, 64, ink, 61, "center");
    });
  });
  for (let y = 0; y < h; y += 5) box(0, y, w, 1, "#181d320f");
}
