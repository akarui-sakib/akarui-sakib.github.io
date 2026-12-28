import { Vector3 as V } from "three";
export interface Body {
  p: V;
  v: V;
  mass: number;
}
export function tow(a: Body, b: Body, dt: number, rest = 7) {
  const n = b.p.clone().sub(a.p),
    x = n.length() - rest;
  if (x <= 0) return 0;
  n.normalize();
  const speed = b.v.clone().sub(a.v).dot(n);
  const force = Math.max(0, Math.min(95, 10 * x + 5 * speed));
  a.v.addScaledVector(n, (force * dt) / a.mass);
  b.v.addScaledVector(n, (-force * dt) / b.mass);
  return force;
}
