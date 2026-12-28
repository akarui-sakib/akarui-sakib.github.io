import { Vector3, Raycaster, Object3D } from "three";
export const sun = new Vector3(0.82, 0.36, -0.55).normalize();
const ray = new Raycaster();
export function shadow(p: Vector3, rocks: Object3D[]) {
  ray.set(p, sun);
  return ray.intersectObjects(rocks, false)[0]?.distance ?? Infinity;
}
export function cycle(t: number, interval = 45) {
  const remaining = interval - (t % interval);
  return {
    remaining,
    warning: remaining <= 5,
    active: t >= interval && remaining > interval - 3,
    phase: (t % interval) / 3,
  };
}
