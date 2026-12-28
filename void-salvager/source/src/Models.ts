import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { halo } from "./ShaderVFX";
const white = 0xc9d4dc,
  iron = 0x39475a,
  dark = 0x101925,
  orange = 0xff6714,
  cyan = 0x54deff,
  green = 0x45ffa2;
function parts(parent: T.Group) {
  const bins = new Map<string, T.BufferGeometry[]>();
  function add(
    geo: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
    lit = false,
  ) {
    geo.rotateX(rx);
    geo.rotateY(ry);
    geo.rotateZ(rz);
    geo.translate(x, y, z);
    const key = c + ":" + Number(lit);
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key)!.push(geo.index ? geo.toNonIndexed() : geo);
  }
  return {
    box: (
      c: number,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      angle = 0,
      lit = false,
    ) => add(new T.BoxGeometry(w, h, d), c, x, y, z, 0, 0, angle, lit),
    tube: (
      c: number,
      x: number,
      y: number,
      z: number,
      r: number,
      d: number,
      lit = false,
      sides = 12,
    ) =>
      add(
        new T.CylinderGeometry(r, r, d, sides),
        c,
        x,
        y,
        z,
        Math.PI / 2,
        0,
        0,
        lit,
      ),
    ring: (
      c: number,
      x: number,
      y: number,
      z: number,
      r: number,
      t: number,
      lit = false,
      arc = 2 * Math.PI,
    ) => add(new T.TorusGeometry(r, t, 8, 64, arc), c, x, y, z, 0, 0, 0, lit),
    end: () => {
      for (const [key, geos] of bins) {
        const [color, lit] = key.split(":").map(Number);
        const mesh = new T.Mesh(
          mergeGeometries(geos),
          lit
            ? new T.MeshBasicMaterial({
                color: new T.Color(color).multiplyScalar(3),
              })
            : new T.MeshStandardMaterial({
                color,
                roughness: 0.56,
                metalness: 0.34,
                flatShading: true,
              }),
        );
        mesh.castShadow = !lit;
        mesh.receiveShadow = true;
        parent.add(mesh);
      }
    },
  };
}
export function tug() {
  const root = new T.Group(),
    { box, tube, end } = parts(root),
    arms: T.Group[] = [],
    jets: T.Sprite[] = [];
  tube(iron, 0, 0, 0, 1, 5, false, 8);
  for (let i = -2; i <= 2; i++)
    tube(i === 1 ? orange : white, 0, 0, i, 1.06, 0.92, false, 8);
  box(iron, 0, 0.96, -0.7, 1.36, 0.76, 2.5);
  box(0x153451, 0, 1.33, -1.05, 1.32, 0.47, 1.63);
  box(white, 0, 1.6, -1, 1.42, 0.12, 1.79);
  box(orange, 0, 1.68, -1, 0.4, 0.05, 1.75);
  box(dark, 0, 1.06, 1.35, 1.14, 0.19, 1.65);
  for (let i = 0; i < 9; i++)
    box(iron, 0, 1.18, 0.65 + i * 0.17, 1, 0.07, 0.065);
  tube(dark, 0, 0, 2.53, 0.85, 0.2);
  tube(iron, 0, 0, 2.68, 0.57, 0.24);
  tube(dark, 0, 0, 2.82, 0.42, 0.09);
  for (let i = -1; i <= 1; i++)
    box(orange, i * 0.19, 0, 2.88, 0.09, 0.5, 0.06, -0.3, true);
  for (const s of [-1, 1]) {
    const x = 2.04 * s;
    box(dark, x * 0.65, 0, 0, 1.92, 0.65, 3.32);
    box(orange, x * 0.66, 0.36, -0.12, 1.31, 0.22, 2.57);
    for (const z of [-1.2, 1.2]) box(white, x * 0.7, 0.5, z, 1.56, 0.26, 0.27);
    tube(dark, x, 0, 0.42, 0.76, 5.24);
    for (let i = 0; i < 5; i++)
      tube(
        [iron, orange, white, white, orange][i],
        x,
        0,
        -1.58 + i * 0.86,
        0.88,
        0.78,
        false,
        8,
      );
    for (let i = 0; i < 6; i++)
      tube(
        i === 4 ? cyan : iron,
        x,
        0,
        2.17 + i * 0.15,
        0.8 - i * 0.017,
        0.092,
        i === 4,
      );
    tube(iron, x, 0, 3, 0.81, 0.25);
    tube(dark, x, 0, 3.15, 0.68, 0.1);
    tube(cyan, x, 0, 3.22, 0.53, 0.06, true);
    for (const side of [-1, 1]) {
      box(iron, x + side * 0.53, 0.68, 0.32, 0.12, 0.14, 3.22);
      box(cyan, x + side * 0.53, 0.77, 1.3, 0.064, 0.04, 0.67, 0, true);
    }
    box(iron, x, 0.84, 0.4, 0.6, 0.13, 1.42);
    for (let i = 0; i < 5; i++) box(dark, x, 0.93, i * 0.19, 0.44, 0.06, 0.09);
    box(white, x + s * 0.88, 0, 1.42, 0.32, 1.73, 1.42, -s * 0.25);
    box(orange, x + s * 1.04, 0.79, 1.42, 0.35, 0.23, 1.42, -s * 0.25);
    box(cyan, x + s * 0.94, 0.16, 2.15, 0.13, 0.69, 0.06, -s * 0.25, true);
    box(iron, s * 0.57, 1.81, 0.29, 0.063, 1.32, 0.07);
    box(orange, s * 0.57, 2.5, 0.29, 0.08, 0.13, 0.09, 0, true);
    const arm = new T.Group();
    arm.position.set(x, 0, -2.1);
    root.add(arm);
    arms.push(arm);
    const a = parts(arm);
    a.box(iron, 0, 0, -0.83, 0.54, 0.47, 1.84);
    a.box(orange, 0, 0, -1.64, 0.72, 0.71, 0.74);
    a.box(white, -s * 0.21, 0, -2.18, 0.35, 0.63, 0.65);
    a.tube(cyan, 0, 0.4, -1.85, 0.15, 0.31, true);
    a.end();
    const light = new T.SpotLight(0xc1eeff, 320, 50, 0.24, 0.65);
    arm.add(light, light.target);
    light.position.set(0, 0.45, -2);
    light.target.position.z = -18;
    const cone = new T.Mesh(
      new T.ConeGeometry(3, 14, 24, 1, true),
      new T.MeshBasicMaterial({
        color: cyan,
        transparent: true,
        opacity: 0.032,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    cone.rotation.x = Math.PI / 2;
    cone.position.set(0, 0.4, -9);
    arm.add(cone);
    const jet = halo(0x0dbaff, 5);
    jet.position.set(x, 0, 3.42);
    jets.push(jet);
    root.add(jet);
  }
  end();
  const pos = new Float32Array(360 * 3),
    geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  const plume = new T.Points(
    geo,
    new T.PointsMaterial({
      size: 0.095,
      transparent: true,
      opacity: 0.64,
      color: cyan,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  plume.frustumCulled = false;
  root.add(plume);
  return {
    root,
    animate(t: number, power: number, towing: boolean) {
      arms.forEach(
        (arm, i) =>
          (arm.rotation.y = T.MathUtils.lerp(
            arm.rotation.y,
            (i ? 1 : -1) * (towing ? 0.23 : -0.14),
            0.09,
          )),
      );
      jets.forEach((j) =>
        j.scale.setScalar(4 + power * 2 + 0.14 * Math.sin(33 * t)),
      );
      for (let i = 0; i < 360; i++) {
        const f = (i * 0.618 + t * 2) % 1,
          r = 0.44 * (1 - f) * Math.sin(i * 57);
        pos[i * 3] = (i % 2 ? 2.04 : -2.04) + Math.cos(i) * r;
        pos[i * 3 + 1] = Math.sin(i) * r;
        pos[i * 3 + 2] = 3.24 + f * f * (0.85 + power * 4);
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
export function station(broken = false) {
  const group = new T.Group(),
    { box, ring, end } = parts(group),
    arc = broken ? 4.2 : Math.PI * 2;
  for (const r of [12, 15, 18]) ring(iron, 0, 0, 0, r, 0.73, false, arc);
  ring(broken ? orange : green, 0, 0, 1.28, 11.6, 0.21, true, arc);
  for (let i = 0; i < (broken ? 21 : 32); i++) {
    const a = (i * Math.PI) / 16,
      x = Math.cos(a),
      y = Math.sin(a);
    box(i % 4 === 0 ? orange : white, 15 * x, 15 * y, 0, 5, 2.52, 2.46, a);
    box(iron, 16 * x, 16 * y, 1.42, 3, 2, 0.57, a);
    box(
      broken ? orange : green,
      13 * x,
      13 * y,
      1.58,
      1.32,
      0.36,
      0.17,
      a,
      true,
    );
    if (i % 4 === 0) box(iron, 20 * x, 20 * y, 0, 7, 3, 5, a);
  }
  end();
  if (!broken) {
    const field = new T.Mesh(
      new T.CircleGeometry(11.5, 64),
      new T.MeshBasicMaterial({
        color: green,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.19,
        depthWrite: false,
      }),
    );
    group.add(field, halo(green, 37));
  }
  return group;
}
export function salvage(kind: number) {
  const g = new T.Group(),
    { box, tube, ring, end } = parts(g);
  if (kind === 0) {
    box(orange, 0, 0, 0, 3, 2.7, 2.7);
    for (const s of [-1, 1]) {
      box(iron, s * 1.1, 0, 0, 0.34, 2.89, 2.87);
      box(iron, 0, s * 1.19, 0, 3.13, 0.31, 2.85);
      box(white, 0, 0, s * 1.39, 1.16, 0.28, 0.05, 0, true);
    }
  } else if (kind === 1) {
    tube(white, 0, 0, 0, 1.22, 4);
    tube(0x124565, 0, 0, 1, 1.24, 1);
    for (const s of [-1, 1]) tube(orange, 0, 0, s * 1.83, 1.31, 0.37, true);
    box(cyan, 0, 0, 2.05, 1, 0.3, 0.1, 0, true);
    box(cyan, 0, 0, 2.05, 0.3, 1, 0.1, 0, true);
  } else {
    ring(iron, 0, 0, 0, 1.6, 0.19);
    ring(orange, 0, 0, 0, 1.35, 0.09, true);
    g.add(
      new T.Mesh(
        new T.IcosahedronGeometry(1, 3),
        new T.MeshBasicMaterial({ color: new T.Color(5, 1.2, 0.15) }),
      ),
      halo(orange, 9),
    );
    g.add(
      new T.Mesh(
        new T.SphereGeometry(1.26, 32, 24),
        new T.ShaderMaterial({
          uniforms: { t: { value: 0 } },
          transparent: true,
          blending: T.AdditiveBlending,
          vertexShader:
            "uniform float t;varying float f;void main(){f=sin(position.y*17.+t*7.+position.x*5.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position*(1.+.072*f),1.);}",
          fragmentShader:
            "varying float f;void main(){gl_FragColor=vec4(1.,.18,.02,.42+.31*f);}",
        }),
      ),
    );
  }
  end();
  return g;
}
export function asteroid(r: number, detail = 9) {
  const geo = new T.IcosahedronGeometry(1, detail),
    pos = geo.attributes.position;
  const pits = Array.from({ length: 9 }, () =>
      new T.Vector3().randomDirection(),
    ),
    seed = Math.random() * 8;
  for (let i = 0; i < pos.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(pos, i),
      { x, y, z } = v;
    let k =
      1 +
      0.125 * Math.sin(x * 5 + seed) * Math.cos(6 * y + z * 4) +
      0.07 * Math.cos(y * 11 + z * 8) * Math.sin(x * 9) +
      0.038 * Math.sin(44 * x + 28 * y + seed) * Math.cos(z * 37);
    for (const p of pits) {
      const d = v.distanceTo(p);
      k +=
        0.056 * Math.exp(-((d - 0.24) ** 2) * 600) -
        0.14 * Math.exp(-d * d * 36);
    }
    v.multiplyScalar(k * r);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const mesh = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color: 0x777482, flatShading: true }),
  );
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
