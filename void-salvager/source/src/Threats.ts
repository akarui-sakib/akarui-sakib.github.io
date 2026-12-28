import * as T from "three";
import { halo } from "./ShaderVFX";
import { Drone } from "./DroneAI";
import { pull, rules } from "./Sectors";
const V = T.Vector3;
function droneMesh() {
  const root = new T.Group();
  const armor = new T.MeshStandardMaterial({
    color: 0x455067,
    metalness: 0.65,
    roughness: 0.4,
  });
  const red = new T.MeshBasicMaterial({ color: new T.Color(4, 0.065, 0.15) });
  const hull = new T.Mesh(new T.OctahedronGeometry(1.8), armor);
  hull.scale.y = 0.54;
  root.add(hull);
  for (const side of [-1, 1]) {
    const blade = new T.Mesh(new T.BoxGeometry(0.58, 0.52, 3.1), armor);
    blade.position.x = side * 1.56;
    blade.rotation.y = side * 0.31;
    root.add(blade);
    const band = new T.Mesh(new T.BoxGeometry(0.63, 0.57, 0.55), red);
    band.position.set(side * 1.86, 0, 1);
    root.add(band);
  }
  const eye = new T.Mesh(new T.SphereGeometry(0.48, 10, 8), red);
  eye.position.z = 1.48;
  eye.add(halo(0xff1846, 6));
  root.add(eye);
  return root;
}
function anomaly() {
  const g = new T.Group();
  g.add(
    new T.Mesh(
      new T.SphereGeometry(2.45, 24, 18),
      new T.MeshBasicMaterial({ color: 0x020008 }),
    ),
    halo(0xa321ff, 24),
  );
  for (let i = 0; i < 6; i++) {
    const arc = new T.Mesh(
      new T.TorusGeometry(2.6 + i * 0.68, 0.13 - i * 0.014, 7, 54, 5.15),
      new T.MeshBasicMaterial({ color: new T.Color(1.65, 0.17, 4) }),
    );
    arc.rotation.set(0.66, 0.22 * Math.sin(i), i * 2);
    g.add(arc);
  }
  return g;
}
function ripple() {
  const g = new T.Mesh(
    new T.SphereGeometry(1, 22, 14),
    new T.MeshBasicMaterial({
      wireframe: true,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  g.visible = false;
  return g;
}
export class Threats {
  root = new T.Group();
  bots: Drone[] = [];
  models: T.Group[] = [];
  holes = [anomaly(), anomaly()];
  wells: T.Vector3[] = [];
  meteor = new T.Mesh(
    new T.DodecahedronGeometry(0.94),
    new T.MeshBasicMaterial({ color: new T.Color(4, 0.52, 0.05) }),
  );
  incoming = false;
  v = new V();
  next = 0;
  waves = [ripple(), ripple()];
  age = [1, 1];
  vectors = new T.LineSegments(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({
      vertexColors: true,
      depthTest: false,
      transparent: true,
    }),
  );
  constructor() {
    this.meteor.add(halo(0xff5400, 8));
    const tail = new T.Mesh(
      new T.ConeGeometry(0.84, 9, 8),
      new T.MeshBasicMaterial({
        color: 0xff7634,
        transparent: true,
        opacity: 0.55,
      }),
    );
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -4.5;
    this.meteor.add(tail);
    this.vectors.frustumCulled = false;
    this.vectors.renderOrder = 14;
    this.root.add(...this.holes, this.meteor, ...this.waves, this.vectors);
  }
  reset(config: ReturnType<typeof rules>) {
    const { drones, sector, wells } = config;
    this.bots = Array.from(
      { length: drones },
      (_, i) =>
        new Drone(
          new V(
            (i % 2 ? -1 : 1) * (29 + (i % 4) * 6),
            Math.sin(i * 3.7) * 18,
            -93 - (i % 5) * 7,
          ),
          i,
        ),
    );
    while (this.models.length < drones) {
      const m = droneMesh();
      this.models.push(m);
      this.root.add(m);
    }
    this.models.forEach((m, i) => (m.visible = i < drones));
    this.wells = [];
    this.holes.forEach((g, i) => {
      g.visible = i < wells;
      if (g.visible) {
        g.position.set(
          (i ? 1 : -1) * 26,
          8 * Math.sin(sector + i),
          i ? -39 : -88,
        );
        this.wells.push(g.position);
      }
    });
    this.incoming = false;
    this.next = config.meteorPeriod;
    this.age = [1, 1];
  }
  wave(p: T.Vector3, index: number) {
    this.age[index] = 0;
    const w = this.waves[index];
    w.position.copy(p);
    w.material.color.set(index ? 0xff2648 : 0x46ffff);
  }
  moveMeteor(
    t: number,
    dt: number,
    p: T.Vector3,
    speed: T.Vector3,
    period: number,
  ) {
    if (t >= this.next) {
      this.next = t + period;
      this.incoming = true;
      this.meteor.position
        .copy(p)
        .add(new V(Math.sin(t) * 52, 14, Math.cos(t) * 52));
      this.v
        .copy(p)
        .addScaledVector(speed, 2.5)
        .sub(this.meteor.position)
        .multiplyScalar(0.4);
    }
    if (!this.incoming) return false;
    this.meteor.position.addScaledVector(this.v, dt);
    this.meteor.lookAt(this.meteor.position.clone().add(this.v));
    if (this.meteor.position.distanceTo(p) < 3.4) {
      this.incoming = false;
      return true;
    }
    if (t > this.next - period + 4) this.incoming = false;
    return false;
  }
  draw(t: number, dt: number, dev: boolean) {
    this.meteor.visible = this.incoming;
    this.holes.forEach((g) => {
      g.rotation.y = t * 0.57;
      g.scale.setScalar(1 + 0.11 * Math.sin(3 * t));
    });
    this.bots.forEach((d, i) => {
      const m = this.models[i];
      m.position.copy(d.p);
      if (d.stunned > 0) m.rotation.z = t * 4;
      else m.lookAt(d.p.clone().add(d.v));
      m.scale.setScalar(d.charge > 0 ? 1.25 + 0.25 * Math.sin(t * 24) : 1);
    });
    this.waves.forEach((w, i) => {
      this.age[i] += dt;
      const k = this.age[i] / 0.68;
      w.visible = k < 1;
      if (w.visible) {
        w.scale.setScalar((i ? 18 : 38) * k);
        w.material.opacity = 0.58 * (1 - k);
      }
    });
    this.vectors.visible = dev;
    if (!dev) return;
    const points: number[] = [],
      colors: number[] = [];
    function arrow(origin: T.Vector3, dir: T.Vector3, c: number) {
      if (dir.length() < 0.03) return;
      const end = origin.clone().add(dir),
        color = new T.Color(c);
      const head = dir
        .clone()
        .normalize()
        .multiplyScalar(Math.min(dir.length() * 0.32, 1.2));
      const side = head
        .clone()
        .cross(new V(0, 1, 0))
        .multiplyScalar(0.48);
      const base = end.clone().sub(head);
      for (const p of [
        origin,
        end,
        end,
        base.clone().add(side),
        end,
        base.sub(side),
      ]) {
        points.push(...p.toArray());
        colors.push(...color.toArray());
      }
    }
    for (const d of this.bots) {
      if (d.stunned <= 0)
        arrow(d.p, d.steer.clone().add(d.v).multiplyScalar(1.3), 0xff455e);
      arrow(d.p, d.avoid, 0xffda42);
    }
    for (const center of this.wells)
      for (let ring = 1; ring <= 3; ring++)
        for (let j = 0; j < 12; j++) {
          const p = center
            .clone()
            .add(
              new V(
                Math.sin((j * Math.PI) / 6),
                0,
                Math.cos((j * Math.PI) / 6),
              ).multiplyScalar(ring * 8),
            );
          arrow(p, pull(p, [center], t).multiplyScalar(0.4), 0xde62ff);
        }
    const geo = this.vectors.geometry;
    const capacity = 6 * (2 * this.bots.length + 36 * this.wells.length);
    if (!geo.attributes.position || geo.attributes.position.count < capacity) {
      geo.dispose();
      for (const key of ["position", "color"])
        geo.setAttribute(
          key,
          new T.BufferAttribute(new Float32Array(capacity * 3), 3),
        );
    }
    geo.attributes.position.array.set(points);
    geo.attributes.color.array.set(colors);
    geo.attributes.position.needsUpdate =
      geo.attributes.color.needsUpdate = true;
    geo.setDrawRange(0, points.length / 3);
  }
}
