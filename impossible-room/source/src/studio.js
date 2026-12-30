import * as T from "three";
export const brass = 0xbf8947,
  wood = 0x79442a,
  dark = 0x301e1c,
  ivory = 0xf2d9ae,
  cyan = 0x65fff0;
export function texture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const grain =
  typeof document === "undefined"
    ? null
    : texture(512, 512, (c) => {
        c.fillStyle = "#eee0cc";
        c.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 6000; i++) {
          c.fillStyle = "rgba(45,15,4," + Math.random() * 0.16 + ")";
          c.fillRect(
            Math.random() * 512,
            Math.random() * 512,
            Math.random() * 180,
            Math.random() * 2,
          );
        }
      });
const halo =
  typeof document === "undefined"
    ? null
    : texture(128, 128, (c) => {
        let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
        ["#fff", "#ffffff55", "#ffffff12", "#ffffff00"].forEach((s, i) =>
          g.addColorStop([0, 0.13, 0.48, 1][i], s),
        );
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      });
const cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 24, 16),
  round = new T.CylinderGeometry(1, 1, 1, 40);
export function studio(scene, data, act) {
  const root = new T.Group();
  scene.add(root);
  const solids = [],
    ticks = [],
    cache = new Map();
  function material(color, lit = false) {
    if (color.isMaterial) return color;
    const key = color + "-" + lit;
    if (!cache.has(key))
      cache.set(
        key,
        lit
          ? new T.MeshBasicMaterial({ color })
          : new T.MeshStandardMaterial({
              color,
              map: [wood, dark].includes(color) ? grain : null,
              roughness: color === brass ? 0.32 : 0.76,
              metalness: color === brass ? 0.48 : 0,
            }),
      );
    return cache.get(key);
  }
  function put(p, m, x, y, z) {
    p.add(m);
    m.position.set(x, y, z);
    return m;
  }
  const group = (x = 0, y = 0, z = 0, p = root) =>
    put(p, new T.Group(), x, y, z);
  function box(x, y, z, w, h, d, c, p = root, geo = cube) {
    const m = put(p, new T.Mesh(geo, material(c)), x, y, z);
    m.scale.set(w, h, d);
    m.receiveShadow = true;
    m.castShadow = !m.material.transparent && w < 7;
    return m;
  }
  const orb = (x, y, z, r, c, p) => box(x, y, z, r, r, r, c, p, ball);
  const disk = (x, y, z, r, h, c, p) => box(x, y, z, r, h, r, c, p, round);
  function glow(x, y, z, s, color, p = root) {
    let o = put(
      p,
      new T.Sprite(
        new T.SpriteMaterial({
          map: halo,
          color,
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      ),
      x,
      y,
      z,
    );
    o.scale.set(s, s, 1);
    return o;
  }
  function light(x, y, z, color, power, range = 9, p = root) {
    return put(p, new T.PointLight(color, power, range, 1.65), x, y, z);
  }
  function solid(m) {
    solids.push(m);
    return m;
  }
  function use(m, id, label) {
    m.userData = { id, label, run: () => act(id) };
    return m;
  }
  function art(p, x, y, z, w, h, map) {
    return box(x, y, z, w, h, 0.018, new T.MeshBasicMaterial({ map }), p);
  }
  function frame(p, w, h) {
    for (let i of [-1, 1])
      for (let j of [0, 0.06]) {
        box(i * (w / 2 + j), 0, 0, 0.05, h + 2 * j, 0.1, j ? dark : brass, p);
        box(0, i * (h / 2 + j), 0, w + 2 * j, 0.05, 0.1, j ? dark : brass, p);
      }
  }
  function plaque(p, x, y, z, w, h, lines, bg = "#132026") {
    const g = group(x, y, z, p);
    frame(g, w, h);
    art(
      g,
      0,
      0,
      0,
      w,
      h,
      texture(768, Math.round((768 * h) / w), (c, W, H) => {
        c.fillStyle = bg;
        c.fillRect(0, 0, W, H);
        c.fillStyle = "#ffdfa0";
        c.textAlign = "center";
        c.textBaseline = "middle";
        let l = lines.split("|");
        c.font = "100px Room";
        const size = Math.min(
          (H * 0.74) / l.length,
          ...l.map((line) => (W * 84) / c.measureText(line).width),
        );
        c.font = size + "px Room";
        l.forEach((line, i) => {
          c.fillStyle = i === 0 && l.length > 1 ? "#dfb46b" : "#fff0c6";
          c.fillText(
            line,
            W / 2,
            H * 0.49 + (i - (l.length - 1) / 2) * H * 0.415,
          );
        });
      }),
    );
    return g;
  }
  function crystal(parent, blue) {
    const tint = blue ? 0x42dfff : 0xffb62e;
    const shell = new T.MeshPhysicalMaterial({
      color: tint,
      emissive: blue ? 0x0454be : 0xb94601,
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.18,
      flatShading: true,
      transparent: true,
      opacity: 0.68,
      side: T.DoubleSide,
      depthWrite: false,
    });
    const geo = new T.OctahedronGeometry();
    const stone = box(
      0,
      0,
      0,
      0.34,
      blue ? 0.51 : 0.44,
      0.34,
      shell,
      parent,
      geo,
    );
    stone.castShadow = true;
    const core = box(
      0,
      0,
      0,
      0.58,
      0.74,
      0.58,
      new T.MeshStandardMaterial({
        color: tint,
        emissive: blue ? 0x38cfff : 0xffbb24,
        flatShading: true,
      }),
      stone,
      geo,
    );
    const rim = new T.LineSegments(
      new T.EdgesGeometry(geo),
      new T.LineBasicMaterial({
        color: blue ? 0xc3ffff : 0xfff5ae,
        transparent: true,
        opacity: 0.78,
      }),
    );
    stone.add(rim);
    const bloom = glow(0, 0, 0, 2.35, tint, parent);
    const spill = light(0, 0, 0, tint, 1.5, 2.6, parent);
    ticks.push((t) => {
      const p = 0.86 + 0.14 * Math.sin(t * 2.6);
      core.material.emissiveIntensity = p * 1.7;
      bloom.material.opacity = p;
      spill.intensity = 1.75 * p;
      core.rotation.y = -t * 1.4;
    });
  }
  function chair(x, y, z, p = root) {
    const g = group(x, y, z, p);
    for (let i of [-0.35, 0.35]) {
      for (let k of [-0.34, 0.34])
        box(
          i,
          k < 0 ? 0.56 : 0.23,
          k,
          0.075,
          k < 0 ? 1.12 : 0.46,
          0.075,
          wood,
          g,
        );
      orb(i, 1.16, -0.34, 0.055, brass, g);
    }
    box(0, 0.46, 0, 0.82, 0.1, 0.82, wood, g);
    box(0, 0.54, 0, 0.76, 0.1, 0.76, 0x86372a, g);
    box(0, 1.06, -0.34, 0.76, 0.16, 0.08, wood, g);
    for (let i = -2; i <= 2; i++)
      box(i * 0.12, 0.8, -0.34, 0.035, 0.45, 0.04, brass, g);
    return g;
  }
  function shell(color, H = 4) {
    scene.background = new T.Color(0x09101c);
    scene.fog = new T.FogExp2(0x172238, 0.037);
    scene.add(new T.HemisphereLight(0xffeedc, 0x98b3e8, 1.05));
    for (let i = 0; i < 24; i++) {
      box(
        0,
        -0.065,
        -5 + ((i + 0.5) * 10) / 24,
        8,
        0.13,
        0.413,
        data.n === 1 || data.n === 3 ? wood : color,
      );
    }
    box(0, H + 0.1, 0, 8, 0.2, 10, dark);
    for (let i = 0; i < 4; i++) {
      let side = group();
      side.rotation.y = (Math.PI * i) / 2;
      let z = i % 2 ? -4 : -5,
        w = i % 2 ? 10 : 8;
      box(0, H / 2, z - 0.1, w, H, 0.2, color, side);
      for (let y of [0.1, 1, H - 0.15])
        box(0, y, z + 0.035, w, 0.14, 0.09, dark, side);
      for (let y of [0.2, 1.1, H - 0.28])
        box(0, y, z + 0.065, w, 0.025, 0.04, brass, side);
      for (let x = -w / 2; x < w / 2; x += 0.5) {
        box(x + 0.25, 0.55, z + 0.01, 0.47, 0.72, 0.036, dark, side);
        box(
          x,
          H / 2,
          z + 0.015,
          0.018,
          H,
          0.035,
          i % 4 === 1 ? wood : 0x59463a,
          side,
        );
      }
    }
    let key = light(0, 3, 1, 0xffbc77, 14, 12);
    key.castShadow = true;
    key.shadow.mapSize.set(512, 512);
    key.shadow.camera.near = 0.08;
    key.shadow.camera.far = 14;
    key.shadow.bias = -0.00045;
    key.shadow.normalBias = 0.014;
    let a = Float32Array.from(
        { length: 1050 },
        (_, i) => Math.random() * (i % 3 === 1 ? H : 8) - (i % 3 === 1 ? 0 : 4),
      ),
      geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(a, 3));
    let dust = new T.Points(
      geo,
      new T.PointsMaterial({
        size: 0.018,
        color: 0xffd9af,
        transparent: true,
        opacity: 0.48,
      }),
    );
    root.add(dust);
    ticks.push((t) => {
      dust.rotation.y = 0.025 * t;
      dust.position.y = 0.12 * Math.sin(t);
    });
  }
  function door(x = -2.55) {
    let g = group(x, 0, -4.83);
    for (let i of [-1, 1]) box(i * 0.81, 1.41, 0, 0.17, 2.82, 0.27, dark, g);
    box(0, 2.78, 0, 1.84, 0.17, 0.28, dark, g);
    let hinge = use(group(-0.72, 0, 0, g), "door", "Open door");
    box(0.72, 1.35, 0, 1.44, 2.7, 0.14, wood, hinge);
    for (let y of [0.68, 1.99]) {
      box(0.72, y, 0.085, 1.16, 1.12, 0.05, dark, hinge);
      box(0.72, y, 0.12, 1.07, 1.03, 0.05, wood, hinge);
    }
    box(1.29, 1.23, 0.16, 0.13, 0.36, 0.04, brass, hinge);
    orb(1.29, 1.22, 0.24, 0.087, brass, hinge);
    const lamp = orb(0, 2.79, 0.17, 0.07, material(0xff8844, true), g);
    plaque(
      g,
      0,
      3.16,
      0.01,
      0.72,
      0.34,
      ["", "I", "II", "III", "IV", "V"][data.n],
    );
    ticks.push((t, dt) => {
      lamp.material = material(data.solved ? cyan : 0xff8844, true);
      hinge.rotation.y = T.MathUtils.damp(
        hinge.rotation.y,
        data.open ? -1.48 : 0,
        4,
        dt,
      );
    });
  }
  return {
    root,
    box,
    group,
    orb,
    disk,
    solid,
    light,
    material,
    glow,
    use,
    art,
    frame,
    plaque,
    crystal,
    chair,
    shell,
    door,
    solids,
    ticks,
  };
}
export function dispose(scene) {
  let all = new Set();
  scene.traverse((o) => {
    if (o.isReflector || o.type === "Reflector") o.dispose();
    if (o.geometry && ![cube, ball, round].includes(o.geometry))
      all.add(o.geometry);
    if (o.material) {
      all.add(o.material);
      if (o.material.map && ![halo, grain].includes(o.material.map))
        all.add(o.material.map);
    }
    o.shadow?.dispose();
  });
  all.forEach((x) => x.dispose());
}
