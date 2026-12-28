import { Vector3 as V } from "three";
export function rules(sector: number, level: number) {
  const risk = [0.78, 1, 1.26][level];
  return {
    sector,
    level,
    risk,
    quota: sector + 4,
    interval: Math.max(28, 45 - 5 * (sector - 1)),
    drones: sector + level,
    drift: risk * (0.32 + 0.055 * (sector - 1)),
    wells: Math.min(2, sector - 1),
    meteorPeriod: Math.max(4, 13 - sector) / risk,
  };
}
export function orbit(
  origin: V,
  i: number,
  t: number,
  rate: number,
  sector: number,
  amplitude = 11,
) {
  const a = t * rate * (i % 2 ? 1 : -1) + i * 2.4 + sector * 1.8;
  return origin
    .clone()
    .add(
      new V(2 * Math.cos(a), amplitude * Math.sin(a), amplitude * Math.cos(a)),
    );
}
export function pull(p: V, wells: V[], time: number) {
  const a = new V();
  for (const w of wells) {
    const n = w.clone().sub(p),
      d = n.length();
    if (d < 34)
      a.addScaledVector(
        n.normalize(),
        (26 + 4 * Math.sin(time * 3)) * (1 - d / 34) ** 1.55,
      );
  }
  return a;
}
export class Chain {
  streak = 0;
  last = 0;
  reset() {
    this.streak = 0;
  }
  active(t: number) {
    return this.streak > 0 && t - this.last <= 25;
  }
  bank(t: number, base: number, assist: boolean) {
    const linked = this.active(t);
    const bonus = linked ? Math.ceil(Math.max(0, 25 - (t - this.last)) * 4) : 0;
    this.streak = linked ? this.streak + 1 : 1;
    this.last = t;
    const multiplier = Math.min(3, 1 + 0.25 * (this.streak - 1));
    return {
      bonus,
      multiplier,
      reward: Math.round(base * multiplier * (assist ? 1 : 1.5)) + bonus,
    };
  }
}
