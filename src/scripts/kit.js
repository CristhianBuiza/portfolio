import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { $, reduced } from "./ui.js";
export { T };
export const pi = Math.PI,
  tau = 2 * pi,
  sin = Math.sin,
  cos = Math.cos,
  v = (...a) => new T.Vector3(...a);
export function rand(seed) {
  return () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function texture(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  paint(ctx, w, h);
  let tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
export function flat(color, props = {}) {
  return new T.MeshBasicMaterial({ color, ...props });
}
export function paint(color, roughness = 0.5, metalness = 0, props = {}) {
  return new T.MeshStandardMaterial({ color, roughness, metalness, ...props });
}
export function put(p, m, x = 0, y = 0, z = 0) {
  p.add(m);
  m.position.set(x, y, z);
  return m;
}
export const group = (p, ...a) => put(p, new T.Group(), ...a);
const mats = new Map(),
  geos = new Map();
const geo = (k, make) => geos.get(k) || (geos.set(k, make()), geos.get(k));
export function mesh(p, g, material, x, y, z) {
  let m = material.isMaterial
    ? material
    : mats.get(material) || (mats.set(material, paint(material)), mats.get(material));
  let a = new T.Mesh(g, m);
  a.castShadow = !m.isMeshBasicMaterial && !m.transparent;
  a.receiveShadow = true;
  return put(p, a, x, y, z);
}
export function box(p, w, h, d, x, y, z, mat, r = 0, s = 2) {
  let g = r
    ? geo([w, h, d, r, s].join(":"), () => new RoundedBoxGeometry(w, h, d, s, r))
    : geo("b", () => new T.BoxGeometry());
  let m = mesh(p, g, mat, x, y, z);
  if (!r) m.scale.set(w, h, d);
  return m;
}
export function plane(p, w, h, x, y, z, m, hor = false) {
  let a = mesh(
    p,
    geo("pl", () => new T.PlaneGeometry()),
    m,
    x,
    y,
    z,
  );
  a.scale.set(w, h, 1);
  if (hor) a.rotation.x = -pi / 2;
  a.castShadow = false;
  return a;
}
export function disc(p, r, h, x, y, z, m, rt = r, n = 40) {
  const ratio = rt / r;
  let a = mesh(
    p,
    geo("c" + ratio + "n" + n, () => new T.CylinderGeometry(ratio, 1, 1, n)),
    m,
    x,
    y,
    z,
  );
  a.scale.set(r, h, r);
  return a;
}
export function ball(p, r, x, y, z, m, n = 24) {
  let a = mesh(
    p,
    geo("s" + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.7))),
    m,
    x,
    y,
    z,
  );
  a.scale.setScalar(r);
  return a;
}
export function ring(p, r, t, x, y, z, m, arc = tau) {
  return mesh(
    p,
    geo("r" + [r, t, arc].join(), () => new T.TorusGeometry(r, t, 10, 60, arc)),
    m,
    x,
    y,
    z,
  );
}
export function rod(p, a, b, r, m, n = 8) {
  let A = v(...a),
    B = v(...b),
    c = A.clone().add(B).multiplyScalar(0.5),
    o = disc(p, r, A.distanceTo(B), ...c.toArray(), m, r, n);
  o.quaternion.setFromUnitVectors(v(0, 1, 0), B.sub(A).normalize());
  return o;
}
export function wire(p, pts, r, mat, n = 40, seg = 7) {
  let cv = new T.CatmullRomCurve3(pts.map((a) => v(...a)));
  return mesh(p, new T.TubeGeometry(cv, n, r, seg, false), mat, 0, 0, 0);
}
export function line(p, pts, color, opacity = 1) {
  let g = new T.BufferGeometry().setFromPoints(pts.map((a) => v(...a)));
  return put(p, new T.Line(g, new T.LineBasicMaterial({ color, transparent: opacity < 1, opacity })));
}
export function blob(p, x, y, z, w, d, opacity = 0.4, color = 0x171026, soft = 0.02) {
  const tx = geo("bl" + soft, () =>
    texture(256, 256, (c) => {
      let g = c.createRadialGradient(128, 128, soft * 128, 128, 128, 128);
      g.addColorStop(0, "#fff");
      g.addColorStop(0.35, "#ffffffac");
      g.addColorStop(0.72, "#ffffff34");
      g.addColorStop(1, "#ffffff00");
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
    }),
  );
  const a = plane(
    p,
    w,
    d,
    x,
    y,
    z,
    flat(color, { map: tx, transparent: true, opacity, depthWrite: false }),
    true,
  );
  a.renderOrder = -1;
  return a;
}
export function glow(p, x, y, z, w, h, color, opacity = 1) {
  const a = blob(p, x, y, z, w, h, opacity, color);
  a.rotation.x = 0;
  a.material.blending = T.AdditiveBlending;
  a.renderOrder = 4;
  return a;
}
export function batch(root) {
  root.updateWorldMatrix(true, true);
  const idx = new Map(),
    inv = root.matrixWorld.clone().invert();
  root.traverse((o) => {
    if (
      o.isMesh &&
      !o.isInstancedMesh &&
      !o.material.transparent &&
      !o.userData.keep &&
      !o.material.isShaderMaterial
    ) {
      let k = o.geometry.id + ":" + o.material.id + ":" + o.castShadow;
      if (!idx.has(k)) idx.set(k, []);
      idx.get(k).push(o);
    }
  });
  for (let a of idx.values())
    if (a.length >= 3) {
      let m = new T.InstancedMesh(a[0].geometry, a[0].material, a.length);
      m.castShadow = a[0].castShadow;
      m.receiveShadow = true;
      a.forEach((o, i) => {
        m.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
        o.removeFromParent();
      });
      root.add(m);
    }
}
export function dir(scene, hex, intensity, x, y, z, shadow = 0) {
  const l = put(scene, new T.DirectionalLight(hex, intensity), x, y, z);
  if (shadow) {
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    let s = shadow;
    Object.assign(l.shadow.camera, { left: -s, right: s, bottom: -s, top: s, near: 0.2, far: 70 });
    l.shadow.camera.updateProjectionMatrix();
    l.shadow.bias = -0.00028;
    l.shadow.normalBias = 0.012;
    l.shadow.radius = 3;
  }
  return l;
}
export function studio(scene, dark = false) {
  let t = texture(1024, 512, (ctx, w, h) => {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, dark ? "#7292bb" : "#f9ecff");
    bg.addColorStop(0.42, dark ? "#182537" : "#c5bbd4");
    bg.addColorStop(0.51, dark ? "#080c20" : "#906f75");
    bg.addColorStop(0.8, dark ? "#172543" : "#fdebd7");
    bg.addColorStop(1, dark ? "#071120" : "#e1c2b6");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    for (let [x, y, b, l, c] of [
      [48, 125, 168, 70, "#ffffff"],
      [260, 65, 12, 220, "#ffffff"],
      [482, 140, 164, 60, "#fbfaff"],
      [759, 100, 62, 160, "#c5e6ff"],
      [936, 100, 6, 240, "#ffffff"],
      [10, 301, 380, 6, "#a4ceff"],
      [510, 278, 420, 4, "#fff"],
    ]) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, b, l);
    }
  });
  t.mapping = T.EquirectangularReflectionMapping;
  scene.environment = t;
  scene.environmentIntensity = dark ? 1.5 : 0.48;
  return t;
}
export function stage(config) {
  const host = $(".stage"),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120),
    root = group(scene);
  const canvas = document.createElement("canvas");
  let renderer;
  try {
    const opts = {
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
      preserveDrawingBuffer: true,
    };
    const context = canvas.getContext("webgl2", opts);
    if (!context) {
      host.classList.add("still");
      return null;
    }
    renderer = new T.WebGLRenderer({ canvas, context, ...opts });
  } catch (e) {
    host.classList.add("still");
    return null;
  }
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = !!config.shadow;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  host.prepend(canvas);
  const target = v(...(config.center || [0, 0, 0]));
  let sx = 0,
    sy = 0,
    mx = 0,
    my = 0,
    visible = true,
    dirty = true,
    time = 0,
    last = 0,
    stopped = false;
  const state = {
    scene,
    root,
    host,
    renderer,
    camera,
    target,
    refresh() {
      dirty = true;
    },
    az: config.az || 0,
    el: config.el || 0,
  };
  function size() {
    const { width: w, height: h } = host.getBoundingClientRect();
    if (!w || !h) return;
    let width = Math.max(config.w, (config.h * w) / h),
      height = (width * h) / w;
    let dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2260000 / (w * h)));
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    Object.assign(camera, { left: -width / 2, right: width / 2, top: height / 2, bottom: -height / 2 });
    camera.updateProjectionMatrix();
    dirty = true;
  }
  if ("IntersectionObserver" in window) {
    const observe = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) dirty = true;
    });
    observe.observe(host);
  }
  const ro = new ResizeObserver(size);
  ro.observe(host);
  size();
  if (!reduced) {
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      mx = (e.clientX / innerWidth - 0.5) * 2;
      my = (e.clientY / innerHeight - 0.5) * 2;
    });
    document.addEventListener("pointerleave", () => {
      mx = my = 0;
    });
  }
  canvas.addEventListener("webglcontextlost", () => {
    host.classList.remove("live");
    canvas.style.display = "none";
    stopped = true;
  });
  state.start = (fn) => {
    function frame(now) {
      if (stopped) return;
      requestAnimationFrame(frame);
      if (!visible || document.hidden || (!dirty && (reduced || now - last < 1000 / 34))) return;
      let dt = Math.min(0.09, Math.max(0, (now - (last || now)) / 1000));
      time += dt;
      last = now;
      let k = 1 - Math.exp(-dt * 3.5);
      sx += (mx - sx) * k;
      sy += (my - sy) * k;
      let a = state.az + sx * (config.orbit ?? 0.083),
        e = state.el + sy * (config.tilt ?? 0.046);
      camera.position.set(32 * sin(a) * cos(e), 32 * sin(e), 32 * cos(a) * cos(e)).add(target);
      camera.lookAt(target);
      camera.updateMatrixWorld();
      dirty = false;
      fn?.(reduced ? 0 : time, sx, sy, dt);
      renderer.render(scene, camera);
      host.classList.add("live");
    }
    requestAnimationFrame(frame);
  };
  return state;
}
