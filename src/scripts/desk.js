import { $, tr, reduced } from "./ui.js";
import { paintResults } from "./scores.js";
import {
  T,
  pi,
  tau,
  cos,
  sin,
  texture,
  flat,
  paint,
  stage,
  studio,
  dir,
  group,
  box,
  ball,
  disc,
  put,
  mesh,
  rod,
  ring,
  glow,
  blob,
  batch,
  plane,
  rand,
  wire,
  v,
} from "./kit.js";
export function mountDesk(state, change) {
  let current = state.screen,
    night = state.night,
    changes = () => {},
    drag = 0;
  const s = stage({
    w: 12.6,
    h: 7.04,
    az: -0.36,
    el: 0.32,
    center: [0, 1.29, 0],
    shadow: true,
    orbit: 0.13,
    tilt: 0.09,
  });
  if (s) create(s);
  return (next) => {
    current = next.screen;
    night = next.night;
    changes();
  };
  function chrome(c, w, title, hint) {
    c.fillStyle = "#27273e";
    c.fillRect(0, 0, w, 58);
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.arc(36 + 28 * j, 29, 8, 0, tau);
      c.fillStyle = ["#ff8854", "#ffcc74", "#a4e89b"][j];
      c.fill();
    }
    c.fillStyle = "#3a3a55";
    c.beginPath();
    c.roundRect(128, 14, w - 250, 30, 10);
    c.fill();
    c.fillStyle = "#ffe8da";
    c.font = "600 18px monospace";
    c.fillText(title, 144, 35);
    if (hint) {
      c.fillStyle = "#9d9bb8";
      c.font = "600 15px monospace";
      c.fillText(hint, w - 108, 35);
    }
  }
  function cover(c, img, x, y, a, b) {
    const s = Math.max(a / img.width, b / img.height),
      sw = a / s,
      sh = b / s;
    c.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, a, b);
  }
  function paintFallback(c, w, h, k) {
    const rect = (x, y, a, b, r, t) => {
      c.fillStyle = t;
      c.beginPath();
      c.roundRect(x, y, a, b, r);
      c.fill();
    };
    const txt = (str, x, y, size, clr, font = "Arial") => {
      c.fillStyle = clr;
      c.font = "bold " + size + "px " + font;
      c.fillText(str, x, y);
    };
    const t = ["#e6e5fc", "#e6f5ee", "#191e33"][k],
      ink = k === 2 ? "#fff4db" : "#242239";
    rect(0, 0, w, h, 0, t);
    chrome(c, w, ["01 / MEDIA", "02 / WEB", "03 / BETA"][k]);
    if (k === 0) {
      txt("ITTI Digital", 57, 240, 140, ink);
      rect(53, 278, 794, 7, 3, ink);
      ["La Tribuna", "Crónica", "Trece"].forEach((title, i) => {
        let x = 55 + 270 * i;
        rect(x, 324, 246, 146, 16, ["#8458e8", "#fb744b", "#327a65"][i]);
        txt(title, x + 17, 414, 36, "#fff9ed");
        for (let j = 0; j < 3; j++)
          rect(x, 505 + 27 * j, 239 - 38 * j, 10, 4, j === 0 ? ink : "#777798");
      });
    } else if (k === 1) {
      txt("Compartimelo", 43, 231, 117, "#095c47");
      const sym = ["▶", "♫", "✦"];
      for (let j = 0; j < 3; j++) {
        let x = 46 + 272 * j;
        rect(x, 287, 251, 235, 32, ["#775bae", "#fa6d49", "#fbb947"][j]);
        txt(sym[j], x + 71, 454, 135, "#ffffff");
      }
      for (let j = 0; j < 3; j++) rect(45 + 273 * j, 554, 183, 18, 7, "#569382");
    } else {
      txt("Binance Pay", 58, 228, 118, ink);
      txt("Verifier", 58, 360, 121, "#ffce64");
      rect(55, 411, 790, 153, 23, "#27364a");
      rect(91, 437, 96, 96, 53, "#6de6b2");
      txt("✓", 104, 512, 83, "#182733");
      txt("USDT", 216, 518, 91, ink);
      txt("DEMO", 628, 502, 49, "#8cf1bd", "monospace");
    }
    for (let y = 0; y < h; y += 5) rect(0, y, w, 1, 0, "#0f113524");
  }
  function project(k) {
    return texture(900, 636, (c, w, h) => paintFallback(c, w, h, k));
  }
  function liveScreen(slides, fallback, onUpdate) {
    const w = 900,
      h = 636,
      canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext("2d");
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    paintFallback(c, w, h, fallback);
    let index = 0,
      images = slides.map(() => null),
      ready = 0,
      lastSwitch = 0;
    function draw(i = index) {
      const slide = slides[i],
        img = images[i];
      if (!img) return;
      c.fillStyle = "#12121f";
      c.fillRect(0, 0, w, h);
      chrome(c, w, slide.host, slides.length > 1 ? i + 1 + " / " + slides.length : "");
      cover(c, img, 0, 58, w, h - 58);
      c.fillStyle = "#0f11352a";
      for (let y = 58; y < h; y += 4) c.fillRect(0, y, w, 1);
      if (slides.length > 1) {
        const tabW = 168;
        slides.forEach((s, j) => {
          const x = 24 + j * (tabW + 10),
            on = j === i;
          c.fillStyle = on ? "#fff8e8" : "#2c2c44";
          c.beginPath();
          c.roundRect(x, h - 46, tabW, 28, 9);
          c.fill();
          c.fillStyle = on ? "#241f38" : "#d9d6ef";
          c.font = "700 15px Arial";
          c.fillText(s.label, x + 14, h - 27);
        });
      }
      tex.needsUpdate = true;
      onUpdate?.();
    }
    slides.forEach((slide, i) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        images[i] = img;
        ready++;
        if (i === index) draw(i);
      };
      img.src = slide.src;
    });
    return {
      map: tex,
      next() {
        if (ready < 1) return;
        index = (index + 1) % slides.length;
        draw(index);
        lastSwitch = 0;
      },
      tick(dt) {
        if (slides.length < 2 || ready < slides.length) return;
        lastSwitch += dt;
        if (lastSwitch > 4.2) {
          index = (index + 1) % slides.length;
          draw(index);
          lastSwitch = 0;
        }
      },
    };
  }
  function terminal(type) {
    return texture(900, 636, (c, w, h) => {
      const grad = c.createLinearGradient(120, 0, 780, 630);
      grad.addColorStop(0, "#323246");
      grad.addColorStop(0.6, "#15172c");
      grad.addColorStop(1, "#242043");
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      const fg = ["#ffb66c", "#c1e2ff", "#bfff9d"][type];
      const f = (x, y, a, b, t) => {
        c.fillStyle = t;
        c.fillRect(x, y, a, b);
      };
      const text = (v, x, y, size, color = "#fff9dd", font = "monospace") => {
        c.font = "bold " + size + "px " + font;
        c.fillStyle = color;
        c.fillText(v, x, y);
      };
      text("CB / " + ["ANALYTICS", "AGENTS", "SYSTEM"][type], 55, 75, 27, fg);
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(756 + i * 34, 62, 9, 0, tau);
        c.fillStyle = ["#fa765e", "#ffe3a5", "#b4eb91"][i];
        c.fill();
      }
      f(52, 105, 790, 2, "#625d75");
      text(["Calor", "MCP", "srvmon"][type], 46, 279, type === 2 ? 128 : 156, "#fff8e9", "Arial");
      if (type === 0) {
        const dots = [
          [0.23, 0.51, 147],
          [0.38, 0.65, 78],
          [0.69, 0.26, 110],
          [0.77, 0.6, 83],
          [0.89, 0.48, 49],
        ];
        c.save();
        c.beginPath();
        c.roundRect(51, 322, 790, 251, 27);
        c.clip();
        f(50, 322, 794, 252, "#303259");
        for (let j = 0; j < 18; j++) f(53 + j * 48, 322, 2, 252, "#575676");
        for (let j = 0; j < 6; j++) f(53, 326 + j * 48, 790, 2, "#575676");
        for (let [x, y, r] of dots) {
          let a = x * 790 + 51,
            b = y * 251 + 322,
            g = c.createRadialGradient(a, b, 3, a, b, r);
          for (let [offset, color] of [
            [0, "#fffee3"],
            [0.12, "#ffe992"],
            [0.29, "#ff9433"],
            [0.48, "#ff5747"],
            [0.68, "#db326e"],
            [0.86, "#9552bd9d"],
            [1, "#6743c200"],
          ])
            g.addColorStop(offset, color);
          c.fillStyle = g;
          c.fillRect(a - r, b - r, r * 2, r * 2);
        }
        c.restore();
      } else if (type === 1) {
        for (let i = 0; i < 3; i++) {
          c.strokeStyle = "#a794ff";
          c.lineWidth = 9;
          c.beginPath();
          c.moveTo(170, 456);
          c.bezierCurveTo(400, 456, 400, i * 100 + 353, 649, i * 100 + 353);
          c.stroke();
          c.fillStyle = ["#f5b386", "#bee6f4", "#c3ea87"][i];
          c.beginPath();
          c.roundRect(616, 312 + i * 100, 209, 78, 16);
          c.fill();
          text(["GA4", "GSC", "VPS"][i], 665, 371 + i * 100, 47, "#2a2848");
        }
        c.fillStyle = "#ff7f5b";
        c.beginPath();
        c.roundRect(66, 372, 178, 160, 28);
        c.fill();
        text("AI", 103, 482, 87, "#27213d");
      } else {
        for (let j = 0; j < 27; j++) f(62 + j * 29, 337, 2, 230, "#436158");
        for (let i = 0; i < 6; i++) f(62, 337 + 46 * i, 759, 2, "#436158");
        for (let i = 0; i < 2; i++) {
          c.strokeStyle = ["#9dff9a", "#8dbbfc"][i];
          c.lineWidth = 8;
          c.beginPath();
          for (let j = 0; j < 69; j++) {
            let a = 65 + 11 * j,
              b = 477 + i * 42 - 59 * sin(j * 0.18 + i) - 14 * sin(j * 4 + i) - (j % 11 === 4 ? 77 : 0);
            c.lineTo(a, b);
          }
          c.stroke();
        }
      }
      let sh = c.createLinearGradient(0, 0, 144, h);
      sh.addColorStop(0, "#ffffff30");
      sh.addColorStop(0.43, "#ffffff00");
      sh.addColorStop(1, "#ffffff0a");
      c.fillStyle = sh;
      c.fillRect(0, 0, w, h);
      for (let i = 0; i < 636; i += 5) f(0, i, w, 1, "#0003");
    });
  }
  function create({ scene, root, host, start, refresh, renderer, camera, target }) {
    const random = rand(2099);
    studio(scene);
    scene.environmentIntensity = 0.42;
    const hemi = put(scene, new T.HemisphereLight(0xfff4ed, 0x9685c8, 1.21));
    const key = dir(scene, 0xffe1c0, 1.79, -4, 11, 6, 6.49),
      rim = dir(scene, 0xfff2ff, 1.18, 4, 5, -6);
    const stove = put(scene, new T.PointLight(0xffac50, 6.5, 5.7, 1.65), -2.67, 2.84, 0.61);
    const cold = put(scene, new T.PointLight(0x8f85ff, 0.55, 3.9, 1.6), 0, 1.69, 1.31);
    const ivory = paint(0xffedcd, 0.39),
      sand = paint(0xe9cbab, 0.49),
      latte = paint(0xc6a284, 0.47),
      purple = paint(0x8572c5, 0.43),
      rose = paint(0xf74e23, 0.28),
      peach = paint(0xff8056, 0.34),
      navy = paint(0x302843, 0.48),
      rubber = paint(0x312d47, 0.74),
      grey = paint(0x594f62),
      steel = paint(0xb6a7a0, 0.23, 0.64),
      black = paint(0x1c1425, 0.47),
      lemon = paint(0xffba49, 0.4),
      led = flat(0xdaff95);
    {
      purple.color.set(0xa497f8);
      rose.color.set(0x80ecba);
      peach.color.set(0xf9865b);
      lemon.color.set(0xffb55c);
      ivory.color.set(0xf4e4fd);
    }
    const set = group(root);
    const ao = (p, x, y, z, w, d, a = 0.55) => blob(p, x, y, z, w, d, a, 0x3c1741, 0.19);
    // Rounded desktop with inset trim.
    function slab(w, d, h, r, y, material) {
      const shape = new T.Shape(),
        a = w / 2 - r,
        b = d / 2 - r;
      shape.moveTo(-a, -b - r);
      shape.lineTo(a, -b - r);
      shape.absarc(a, -b, r, -pi / 2, 0);
      shape.lineTo(a + r, b);
      shape.absarc(a, b, r, 0, pi / 2);
      shape.lineTo(-a, b + r);
      shape.absarc(-a, b, r, pi / 2, pi);
      shape.lineTo(-a - r, -b);
      shape.absarc(-a, -b, r, pi, pi * 1.5);
      mesh(
        set,
        new T.ExtrudeGeometry(shape, {
          depth: h,
          bevelEnabled: true,
          bevelSegments: 5,
          bevelSize: 0.066,
          bevelThickness: 0.062,
          curveSegments: 14,
        }),
        material,
        0,
        y,
        0,
      ).rotation.x = -pi / 2;
    }
    slab(10.2, 4.81, 0.235, 0.64, -0.3, ivory);
    slab(10.02, 4.63, 0.057, 0.56, -0.428, latte);
    slab(9.76, 4.4, 0.075, 0.49, -0.56, purple);
    blob(set, 0.03, -0.925, -0.31, 13, 7.5, 0.31, 0x4f3382, 0.32);
    blob(set, 0.13, -0.84, 0, 11.9, 6.1, 0.39, 0x533b76, 0.52);
    for (let i = 0; i < 3; i++)
      box(set, 0.185, 0.066, 0.02, 3.65 + i * 0.25, -0.184, 2.477, [purple, rose, lemon][i], 0.008);
    // Monitor plinth and 1990s case.
    const crt = group(set, -0.08, 0, -0.54);
    crt.rotation.y = -0.075;
    ao(crt, 0, 0.013, 0.1, 6.24, 3.64, 0.54);
    ao(crt, 0, 0.015, 0.6, 4.57, 2.07, 0.53);
    box(crt, 3.54, 0.155, 1.9, 0, 0.085, 0.05, grey, 0.07);
    box(crt, 3.89, 0.505, 2.03, 0, 0.35, 0.08, sand, 0.105, 5);
    box(crt, 3.92, 0.13, 2.045, 0, 0.552, 0.091, ivory, 0.064, 3);
    for (let j = 0; j < 13; j++)
      box(crt, 0.036, 0.188, 0.03, -1.61 + 0.078 * j, 0.338, 1.105, grey, 0.01, 1);
    box(crt, 1.59, 0.157, 0.025, 0.752, 0.348, 1.1, latte, 0.012);
    box(crt, 1.39, 0.067, 0.04, 0.75, 0.347, 1.11, black, 0.019);
    box(crt, 0.238, 0.072, 0.064, 1.391, 0.204, 1.122, rose, 0.022);
    box(crt, 2.88, 0.253, 1.51, 0, 0.648, 0, latte, 0.11);
    const head = group(crt, 0, 2.116, 0.014);
    head.rotation.x = -0.074;
    box(head, 3.1, 2.41, 1.62, 0, 0.064, -0.41, sand, 0.306, 7);
    box(head, 3.83, 2.86, 1.41, 0, 0, 0.275, ivory, 0.247, 8);
    box(head, 3.89, 2.89, 0.84, 0, 0.004, 0.635, sand, 0.22, 6);
    box(head, 3.84, 2.87, 0.78, 0, 0, 0.707, ivory, 0.235, 8);
    box(head, 3.39, 2.32, 0.37, 0, 0.101, 0.965, latte, 0.18, 8);
    box(head, 3.257, 2.202, 0.36, 0, 0.118, 1.001, grey, 0.175, 9);
    box(head, 3.15, 2.17, 0.342, 0, 0.133, 1.04, black, 0.166, 9);
    for (let j = 0; j < 9; j++)
      box(head, 0.047, 0.69, 0.083, -1.526 + j * 0.084, 1.415, 0.412, latte, 0.011, 1).rotation.x =
        pi / 2;
    for (let j = 0; j < 8; j++)
      box(head, 0.035, 0.69, 0.052, -1.908, 0.51, 0.34 + j * 0.08, latte, 0.014);
    const live = {
      itti: liveScreen(
        [
          {
            src: "/shots/latribuna.webp",
            label: "La Tribuna",
            host: "latribuna.com.py",
          },
          {
            src: "/shots/cronica.webp",
            label: "Crónica",
            host: "cronica.com.py",
          },
        ],
        0,
        refresh,
      ),
      compartimelo: liveScreen(
        [
          {
            src: "/shots/compartimelo.webp",
            label: "Compartimelo",
            host: "compartimelo.com",
          },
        ],
        1,
        refresh,
      ),
    };
    const screens = {
      itti: live.itti.map,
      compartimelo: live.compartimelo.map,
      pay: project(2),
      calor: terminal(0),
      mcp: terminal(1),
      srvmon: terminal(2),
    };
    function activeTexture() {
      if (current !== "depor") return screens[current];
      const key = tr("deporEs", "deporEn");
      return (screens[key] ??= texture(900, 636, paintResults));
    }
    const displayG = new T.PlaneGeometry(2.97, 2.015, 50, 40),
      vert = displayG.attributes.position;
    for (let j = 0; j < vert.count; j++) {
      let x = vert.getX(j),
        y = vert.getY(j),
        fx = x / 1.485,
        fy = y / 1.0075;
      vert.setXYZ(
        j,
        x * (1 - 0.027 * fy * fy - 0.042 * Math.pow(fy, 18) * Math.pow(fx, 18)),
        y * (1 - 0.033 * fx * fx - 0.055 * Math.pow(fy, 18) * Math.pow(fx, 18)),
        0.09 * (1 - fx * fx) * (1 - fy * fy),
      );
    }
    const screen = mesh(head, displayG, flat(0xffffff, { map: activeTexture() }), 0, 0.136, 1.22);
    for (let j = 0; j < 11; j++)
      box(head, 0.042, 0.168, 0.021, -0.59 + j * 0.09, -1.14, 1.095, latte, 0.01);
    box(head, 0.33, 0.157, 0.057, 1.441, -1.131, 1.097, rose, 0.026, 4);
    box(head, 0.116, 0.068, 0.048, 1.091, -1.13, 1.095, led, 0.021);
    for (let i = 0; i < 3; i++)
      box(head, 0.079, 0.105, 0.017, -1.56 + 0.09 * i, -1.13, 1.1, [rose, lemon, purple][i], 0.008);
    // Keyboard and mouse.
    const kb = group(set, -0.175, 0.111, 1.51);
    kb.rotation.x = 0.095;
    ao(set, -0.17, 0.014, 1.6, 5.75, 1.96, 0.57);
    box(kb, 4.07, 0.176, 1.29, 0, 0, 0, latte, 0.082, 4);
    box(kb, 4.08, 0.131, 1.31, 0, 0.061, 0, ivory, 0.065, 4);
    box(kb, 3.92, 0.031, 1.154, 0, 0.125, 0, grey, 0.014);
    for (let row = 0; row < 5; row++) {
      const keys = [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
        [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
        [1.8, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.2],
        [2.3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.7],
        [1.3, 1.3, 1.3, 5.9, 1.4, 1.4, 1.4, 1, 1],
      ][row];
      let x = -1.91;
      keys.forEach((u, k) => {
        const mat =
          (k === 0 && row === 0) || (row === 2 && k === keys.length - 1) || u > 4
            ? rose
            : u !== 1 || row === 0
              ? purple
              : ivory;
        box(
          kb,
          0.238 * u - 0.022,
          0.133,
          0.198,
          x + 0.119 * u,
          0.189,
          -0.431 + row * 0.217,
          mat,
          0.033,
          2,
        );
        x += u * 0.238;
      });
    }
    const mouse = group(set, 2.42, 0, 1.49);
    mouse.rotation.y = 0.18;
    ao(mouse, 0, 0.016, 0, 1.23, 1.67, 0.57);
    box(mouse, 0.574, 0.277, 0.935, 0, 0.168, 0, sand, 0.135, 6);
    box(mouse, 0.565, 0.276, 0.868, 0, 0.196, 0, ivory, 0.134, 5);
    box(mouse, 0.015, 0.019, 0.31, 0, 0.326, -0.22, grey, 0.006);
    box(mouse, 0.094, 0.07, 0.148, 0, 0.34, -0.123, rose, 0.031);
    wire(
      set,
      [
        [2.327, 0.13, 1.04],
        [2.13, 0.092, 0.74],
        [1.94, 0.066, 0.951],
        [1.715, 0.041, 0.77],
        [1.97, 0.043, -0.4],
      ],
      0.026,
      rubber,
    );
    wire(
      set,
      [
        [-1, 0.102, 1],
        [-1.8, 0.05, 0.828],
        [-2.2, 0.061, 0.68],
        [-2.03, 0.035, -0.42],
      ],
      0.035,
      grey,
    );

    // The server is the second light source, with a status screen and sliding drive bays.
    const pc = group(set, 3.08, 0, -0.752);
    pc.rotation.y = -0.33;
    ao(pc, 0, 0.015, 0, 3.43, 3.47, 0.54);
    box(pc, 1.46, 0.25, 1.6, 0, 0.124, 0, grey, 0.081);
    box(pc, 1.73, 2.19, 1.74, 0, 1.23, 0, sand, 0.184, 6);
    box(pc, 1.77, 2.207, 0.41, 0, 1.24, 0.73, ivory, 0.16, 6);
    box(pc, 1.466, 0.714, 0.139, 0, 1.734, 0.894, grey, 0.064, 5);
    const sys = texture(520, 210, (c, w, h) => {
      c.fillStyle = "#172139";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#384258";
      c.lineWidth = 3;
      c.beginPath();
      for (let i = 0; i < 15; i++) {
        c.moveTo(36 * i, 0);
        c.lineTo(36 * i, h);
      }
      for (let i = 0; i < 7; i++) {
        c.moveTo(0, 36 * i);
        c.lineTo(w, 36 * i);
      }
      c.stroke();
      c.fillStyle = "#b1fd91";
      c.font = "bold 42px monospace";
      c.fillText("srvmon", 21, 52);
      c.strokeStyle = "#b1fd91";
      c.lineWidth = 7;
      c.beginPath();
      for (let x = 17; x < 500; x += 13) {
        let y = 131 + 22 * sin(x * 0.05) + 11 * sin(x * 0.11) - ((x + 10) % 106 < 16 ? 54 : 0);
        c.lineTo(x, y);
      }
      c.stroke();
    });
    plane(pc, 1.33, 0.537, 0, 1.74, 0.968, flat(0xffffff, { map: sys }));
    const bulbs = [];
    for (let j = 0; j < 3; j++) {
      box(pc, 1.416, 0.212, 0.056, 0, 1.204 - j * 0.266, 0.944, navy, 0.024);
      for (let k = 0; k < 6; k++)
        box(pc, 0.046, 0.114, 0.022, -0.549 + k * 0.084, 1.207 - 0.266 * j, 0.975, grey, 0.009);
      for (let k = 0; k < 2; k++) {
        let ll = disc(
          pc,
          0.043,
          0.018,
          0.374 + k * 0.158,
          1.21 - j * 0.266,
          0.979,
          flat(k === 1 ? 0xff7839 : 0xadf789),
        );
        ll.rotation.x = pi / 2;
        bulbs.push(ll);
      }
    }
    for (let j = 0; j < 15; j++)
      box(pc, 0.035, 0.18, 0.029, -0.644 + 0.064 * j, 0.38, 0.931, latte, 0.012);
    disc(pc, 0.115, 0.068, 0.537, 0.388, 0.945, rose).rotation.x = pi / 2;
    for (let j = 0; j < 8; j++) box(pc, 0.022, 1.16, 0.039, 0.866, 1.4, 0.21 - j * 0.112, latte, 0.01);
    wire(
      set,
      [
        [3.7, 0.55, -0.72],
        [4.64, 0.064, -1.49],
        [4.67, 0.061, -0.414],
        [4.13, 0.061, 0.378],
        [3.613, 0.053, -0.203],
      ],
      0.048,
      rubber,
    );
    // Small plant with individually angled leaves.
    function plant(p, x, y, z) {
      let pot = group(p, x, y, z);
      ao(pot, 0, 0.012, 0, 1.33, 1.23, 0.46);
      disc(pot, 0.34, 0.56, 0, 0.281, 0, purple, 0.432, 48);
      disc(pot, 0.468, 0.141, 0, 0.549, 0, purple, 0.468, 48);
      disc(pot, 0.407, 0.04, 0, 0.615, 0, navy);
      for (let k = 0; k < 13; k++) {
        let a = k * 2.4,
          r = (0.24 * ((k % 3) + 1)) / 3,
          height = k < 5 ? 0.74 + random() * 0.23 : 0.3 + 0.18 * random(),
          end = [cos(a) * r * 2.18, 0.628 + height, sin(a) * r * 2.18];
        let t = group(pot, cos(a) * r, 0.625, sin(a) * r);
        t.quaternion.setFromUnitVectors(v(0, 1, 0), v(end[0], height, end[2]).normalize());
        let l = ball(t, 0.22, 0, height * 0.49, 0, [0x387356, 0x638e45, 0x79ab51, 0x4c9356][k % 4]);
        l.scale.set(0.141 + random() * 0.077, height * 0.596, 0.117);
      }
    }
    plant(set, -3.955, 0, 0.367);
    // Anglepoise lamp.
    const lamp = group(set, -3.63, 0, -0.95);
    ao(lamp, 0, 0.013, 0, 2.47, 1.7, 0.45);
    disc(lamp, 0.7, 0.139, 0, 0.097, 0, navy);
    disc(lamp, 0.777, 0.157, 0, 0.184, 0, rose, 0.558, 64);
    disc(lamp, 0.169, 0.244, 0, 0.355, 0, rose);
    disc(lamp, 0.117, 0.117, -0.416, 0.264, 0.25, ivory);
    const joints = [
      [0, 0.477, 0],
      [-0.713, 2.28, 0.027],
      [0.805, 3.776, 0.098],
    ];
    for (let j = 0; j < 2; j++) {
      const a = joints[j],
        b = joints[j + 1];
      for (let d of [-1, 1]) {
        rod(lamp, [a[0] + 0.076 * d, a[1], a[2]], [b[0] + 0.076 * d, b[1], b[2]], 0.06, rose, 18);
      }
    }
    for (let a of joints) {
      disc(lamp, 0.205, 0.223, ...a, rose).rotation.x = pi / 2;
      disc(lamp, 0.105, 0.244, ...a, navy).rotation.x = pi / 2;
      disc(lamp, 0.048, 0.269, ...a, steel).rotation.x = pi / 2;
    }
    wire(
      lamp,
      [
        [0.2, 0.234, -0.51],
        [-0.238, 1, -0.156],
        [-0.8, 2.36, -0.167],
        [-0.03, 3.18, -0.143],
        [0.762, 3.755, -0.13],
      ],
      0.034,
      rubber,
    );
    const cap = group(lamp, 1.044, 3.57, 0.38);
    cap.rotation.order = "YXZ";
    cap.rotation.y = 0.77;
    cap.rotation.x = -0.856;
    disc(cap, 0.306, 0.332, 0, 0.388, 0, rose, 0.254);
    disc(cap, 0.142, 0.142, 0, 0.588, 0, navy);
    const shade = mesh(
      cap,
      new T.LatheGeometry(
        [
          [0.74, -0.45],
          [0.762, -0.38],
          [0.625, 0.039],
          [0.53, 0.179],
          [0.39, 0.297],
          [0.237, 0.318],
          [0.183, 0.282],
        ].map(([a, b]) => new T.Vector2(a, b)),
        64,
      ),
      rose,
      0,
      0,
      0,
    );
    shade.material.side = T.DoubleSide;
    ring(cap, 0.748, 0.033, 0, -0.422, 0, peach).rotation.x = pi / 2;
    disc(cap, 0.711, 0.016, 0, -0.431, 0, flat(0xffd88e));
    ball(cap, 0.257, 0, -0.387, 0, flat(0xfff7ca));
    const halo = glow(lamp, 1.404, 3.174, 0.764, 2.06, 1.803, 0xff9c42, 0.25);
    // Books and elastic binding.
    const books = group(set, -3.213, 0.045, 1.404);
    books.rotation.y = 0.17;
    ao(books, 0, -0.031, 0, 2.97, 1.77, 0.51);
    for (let j = 0; j < 3; j++) {
      let vol = group(books, 0, 0.103 + j * 0.236, 0);
      vol.rotation.y = [-0.24, 0.058, -0.113][j];
      const c = [navy, peach, lemon][j],
        w = [1.68, 1.54, 1.43][j];
      box(vol, w, 0.19, 1.137, 0, 0, 0, c, 0.048);
      box(vol, w - 0.071, 0.142, 1.104, 0.015, 0, 0.035, ivory, 0.028);
      for (let k = 0; k < 2; k++)
        box(vol, w + 0.02, 0.041, 1.17, 0, k === 0 ? -0.097 : 0.097, 0, c, 0.019);
      box(vol, 0.104, 0.244, 1.181, 0.359, 0.003, 0.01, j === 2 ? navy : c, 0.02);
    }
    const pencil = group(books, -0.106, 0.769, -0.32);
    pencil.rotation.y = 0.17;
    disc(pencil, 0.051, 1.112, 0, 0, 0, rose, 0.05, 8).rotation.z = pi / 2;
    disc(pencil, 0.055, 0.15, 0.623, 0, 0, ivory, 0.013, 8).rotation.z = -pi / 2;
    // Coffee cup with a pixel heart.
    const mug = group(set, 3.815, 0.023, 0.934);
    mug.rotation.y = -0.32;
    ao(mug, -0.016, 0, 0, 1.86, 1.72, 0.57);
    disc(mug, 0.442, 0.816, 0, 0.43, 0, peach, 0.496, 60);
    disc(mug, 0.457, 0.116, 0, 0.079, 0, rose, 0.457, 60);
    ring(mug, 0.477, 0.032, 0, 0.831, 0, ivory).rotation.x = pi * 0.5;
    disc(mug, 0.445, 0.03, 0, 0.824, 0, paint(0x471f16, 0.14), 0.445, 64);
    ring(mug, 0.406, 0.018, 0, 0.84, 0, 0xb36a34).rotation.x = pi * 0.5;
    ring(mug, 0.272, 0.075, 0.543, 0.473, 0, peach);
    const heart = ["0110110", "1111111", "1111111", "0111110", "0011100", "0001000"];
    heart.forEach((row, j) =>
      [...row].forEach((b, i) => {
        if (+b)
          box(
            mug,
            0.047,
            0.047,
            0.012,
            0.048 * (i - 3),
            0.557 - 0.048 * j,
            0.484 - 0.0024 * (i - 3) ** 2,
            ivory,
          );
      }),
    );
    const steam = [];
    for (let j = 0; j < 2; j++) {
      let a = wire(
        mug,
        [
          [0, 0.844, 0],
          [0.078, 1.042, 0.013],
          [-0.019, 1.193, 0.003],
          [0.105, 1.41, 0],
        ],
        0.016,
        flat(0xfff7ec, { transparent: true, opacity: 0.48, depthWrite: false }),
      );
      steam.push(a);
    }
    const floppy = group(set, -2.64, 0.808, 1.623);
    floppy.rotation.y = -0.154;
    box(floppy, 0.69, 0.075, 0.668, 0, 0, 0, navy, 0.038);
    box(floppy, 0.351, 0.012, 0.216, 0, 0.043, -0.177, steel, 0.003);
    box(floppy, 0.062, 0.013, 0.142, 0.085, 0.049, -0.181, navy);
    box(floppy, 0.506, 0.01, 0.265, 0, 0.044, 0.134, ivory);
    const label = texture(260, 130, (c) => {
      c.font = "bold 106px monospace";
      c.fillStyle = "#443259";
      c.fillText("CV", 64, 102);
    });
    plane(
      floppy,
      0.479,
      0.245,
      0,
      0.054,
      0.132,
      flat(0xffffff, { map: label, transparent: true }),
      true,
    );
    const hit = (parent, w, h, d, x, y, z) =>
      box(
        parent,
        w,
        h,
        d,
        x,
        y,
        z,
        flat(0xffffff, { transparent: true, opacity: 0, depthWrite: false }),
      );
    const hits = [
      hit(kb, 4.07, 0.19, 1.3, 0, 0.192, 0),
      hit(pc, 1.73, 2.27, 1.85, 0, 1.16, 0),
      hit(books, 1.7, 0.72, 1.18, 0, 0.334, 0),
      hit(mug, 1.13, 0.89, 1, 0, 0.44, 0),
      hit(floppy, 0.75, 0.1, 0.69, 0, 0, 0),
    ];
    // Keep the monitor independent so the desk can slide away in the close-up.
    root.attach(head);
    batch(head);
    batch(set);
    // Glossy floating sparks.
    const stars = [];
    function spark(x, y, z, scale, col) {
      const sh = new T.Shape();
      sh.moveTo(0, 1);
      for (let i = 0; i < 4; i++) {
        const a = pi / 2 - (i * pi) / 2;
        sh.quadraticCurveTo(0, 0, cos(a - pi / 2), sin(a - pi / 2));
      }
      const star = mesh(
        root,
        new T.ExtrudeGeometry(sh, {
          bevelEnabled: true,
          bevelThickness: 0.12,
          bevelSize: 0.069,
          bevelSegments: 4,
          depth: 0.11,
        }),
        col,
        x,
        y,
        z,
      );
      star.scale.set(scale, 1.1 * scale, scale);
      star.castShadow = false;
      stars.push([star, y, x, scale]);
    }
    spark(-5.33, 3.06, 0.02, 0.266, lemon);
    spark(-5.68, 2.51, 0.13, 0.115, rose);
    spark(4.61, 2.925, -0.315, 0.276, peach);
    spark(5.037, 3.389, -0.214, 0.128, lemon);
    let fromX = 0,
      fromDrag = 0,
      grabbing = false,
      isPressed = false,
      move = 0;
    const tip = document.createElement("span");
    tip.className = "hoverlabel";
    tip.hidden = true;
    tip.setAttribute("aria-hidden", "true");
    document.body.append(tip);
    function hideTip() {
      tip.hidden = true;
      host.style.removeProperty("cursor");
    }
    const labels = [
      ["Habilidades", "Skills"],
      ["srvmon", "srvmon"],
      ["Experiencia", "Experience"],
      ["Contacto", "Contact"],
      ["Descargar CV", "Download CV"],
    ];
    host.addEventListener("pointerleave", hideTip);
    window.addEventListener("scroll", hideTip, { passive: true });
    host.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || grabbing) return;
      const r = host.getBoundingClientRect(),
        q = new T.Raycaster();
      q.setFromCamera(
        { x: (2 * (e.clientX - r.left)) / r.width - 1, y: 1 - (2 * (e.clientY - r.top)) / r.height },
        camera,
      );
      const a = hits.indexOf(q.intersectObjects(hits)[0]?.object);
      const label =
        a >= 0
          ? tr(...labels[a])
          : q.intersectObject(screen).length
            ? current === "itti"
              ? tr("Cambiar captura · ITTI", "Switch screenshot · ITTI")
              : $("#project-name").textContent
            : q.intersectObject(lamp, true).length
              ? tr("Cambiar luz", "Toggle light")
              : "";
      if (!label) {
        hideTip();
        return;
      }
      tip.textContent = label;
      tip.hidden = false;
      host.style.cursor = "pointer";
      tip.style.transform =
        "translate(" +
        Math.min(e.clientX + 16, innerWidth - tip.offsetWidth - 10) +
        "px," +
        Math.min(e.clientY + 13, innerHeight - 48) +
        "px)";
    });
    host.addEventListener("pointerdown", (e) => {
      hideTip();
      grabbing = true;
      isPressed = false;
      fromX = e.clientX;
      fromDrag = drag;
      host.setPointerCapture(e.pointerId);
    });
    host.onpointermove = (e) => {
      if (!grabbing) return;
      const d = (e.clientX - fromX) / host.clientWidth;
      if (Math.abs(d) > 0.005) isPressed = true;
      drag = Math.max(-0.51, Math.min(0.55, fromDrag + d * 1.8));
      refresh();
    };
    host.onpointercancel = () => (grabbing = false);
    host.onpointerup = (e) => {
      grabbing = false;
      if (isPressed) return;
      const b = host.getBoundingClientRect(),
        x = (e.clientX - b.left) / b.width,
        y = (e.clientY - b.top) / b.height;
      const ray = new T.Raycaster();
      ray.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, camera);
      const pick = ray.intersectObjects(hits)[0]?.object;
      if (pick === hits[0]) location.hash = "skills";
      else if (pick === hits[1]) {
        change("srvmon");
        location.hash = "repo-4";
      } else if (pick === hits[2]) location.hash = "experience";
      else if (pick === hits[3]) location.hash = "contact";
      else if (pick === hits[4]) $(".cv").click();
      else if (ray.intersectObject(screen).length) {
        if (current === "itti") live.itti.next();
        else $("#select").click();
      } else if (ray.intersectObject(lamp, true).length) $("#theme").click();
    };
    let since = 0;
    changes = () => {
      screen.material.map = activeTexture();
      since = 0;
      hemi.intensity = night ? 0.64 : 1.21;
      key.intensity = night ? 0.62 : 1.79;
      rim.intensity = night ? 1.1 : 1.18;
      rim.color.set(night ? 0xa49aff : 0xfff2ff);
      scene.environmentIntensity = night ? 0.125 : 0.42;
      stove.intensity = night ? 11.86 : 6.5;
      cold.intensity = night ? 3.16 : 0.55;
      halo.material.opacity = night ? 0.65 : 0.25;
      refresh();
    };
    changes();
    const offset = v(0, 0, 0);
    let focus = current === "depor" ? 1 : 0;
    start((t, _sx, _sy, dt) => {
      since += dt;
      live.itti.tick(current === "itti" ? dt : 0);
      root.rotation.y +=
        (drag + 0.026 * sin(t * 0.46) - root.rotation.y) * (reduced ? 1 : 1 - Math.exp(-dt * 7.6));
      // Track the curved display in world space as the desk rotates.
      const goal = current === "depor" ? 1 : 0;
      focus += (goal - focus) * (1 - Math.exp(-dt * 7.5));
      if (Math.abs(focus - goal) < 0.001) focus = goal;
      if (focus || camera.zoom !== 1) {
        const zoom = Math.min((camera.top - camera.bottom) / 3.6, (camera.right - camera.left) / 6.2);
        camera.zoom = 1 + focus * (zoom - 1);
        camera.updateProjectionMatrix();
        camera.position.addScaledVector(head.getWorldPosition(offset).sub(target), focus);
        set.position.y = -5 * focus;
        set.visible = focus < 1;
        s.az = -0.36 + 0.14 * focus;
        s.el = 0.32 - 0.16 * focus;
      }
      if (grabbing || Math.abs(move - drag) > 0.01 || focus !== goal) {
        renderer.shadowMap.needsUpdate = true;
        move = root.rotation.y;
      }
      screen.material.color.setScalar(
        reduced ? 1 : 0.87 + Math.min(1, since * 5) * 0.13 + 0.012 * cos(16 * t),
      );
      steam.forEach((m, i) => {
        let k = (t * 0.565 + i * 0.48) % 1;
        m.position.set(-0.21 + 0.19 * i + 0.07 * sin(t * 3 + i), k * 0.37, 0.22);
        m.material.opacity = 0.67 * sin(k * pi);
      });
      stars.forEach(([m, y, x, size], i) => {
        m.position.x = x * (1 - 0.48 * focus);
        m.scale.setScalar(size * (1 - 0.38 * focus));
        m.scale.y *= 1.1;
        m.position.y = y + 0.057 * cos(t * 1.6 + i * 2.6);
        m.rotation.y = -0.25 + 0.39 * sin(t * 0.88 + i * 1.76);
        m.rotation.z = 0.18 * sin(i * 3 + t);
      });
      bulbs.forEach((b, i) =>
        b.material.color
          .setScalar(0.53 + 0.44 * cos(t * 3.2 + i * 2.1))
          .multiply(new T.Color(i % 2 ? 0xff8943 : 0xcfff8d)),
      );
    });
  }
}
