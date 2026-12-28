import { Vector3 as V } from "three";
import type { Rock } from "./SpacePhysics";
export interface Prize {
  kind: number;
  p: V;
  v: V;
  alive: boolean;
  drifting: boolean;
}
export function seek(p: V, v: V, target: V, speed: number) {
  return target.clone().sub(p).normalize().multiplyScalar(speed).sub(v);
}
export function arrive(p: V, v: V, target: V, speed: number) {
  return seek(p, v, target, speed * Math.min(1, p.distanceTo(target) / 10));
}
export function avoidance(p: V, heading: V, rocks: Rock[]) {
  const result = new V(),
    dir = heading.clone().normalize();
  for (const rock of rocks) {
    const to = rock.p.clone().sub(p),
      ahead = to.dot(dir);
    if (ahead < 0 || ahead > rock.r + 16) continue;
    const away = dir.clone().multiplyScalar(ahead).sub(to);
    const clearance = rock.r + 4 - away.length();
    if (clearance <= 0) continue;
    if (away.length() < 0.01)
      away
        .set(0, 1, 0)
        .applyAxisAngle(new V(0, 0, 1), Math.abs(dir.y) > 0.9 ? 1.57 : 0);
    result.addScaledVector(away.normalize(), Math.min(26, clearance * 4));
  }
  return result;
}
export class Drone {
  v = new V();
  steer = new V();
  avoid = new V();
  stunned = 0;
  cool = 0;
  charge = 0;
  loot?: Prize;
  state = "PATROL";
  constructor(
    public p: V,
    public id: number,
  ) {}
  drop() {
    if (this.loot) {
      this.loot.v.copy(this.v).multiplyScalar(0.18);
      this.loot.drifting = true;
      this.loot = undefined;
    }
  }
  stun() {
    this.drop();
    this.stunned = 6;
    this.charge = 0;
    this.cool = 4;
    this.v.multiplyScalar(0.15);
    this.steer.setScalar(0);
    this.avoid.setScalar(0);
    this.state = "STUN";
  }
  tick(
    dt: number,
    t: number,
    ship: V,
    cargo: Prize | undefined,
    cores: Prize[],
    rocks: Rock[],
    risk: number,
  ) {
    if (this.stunned > 0) {
      this.stunned -= dt;
      return;
    }
    this.cool -= dt;
    const range = this.p.distanceTo(ship);
    const raid = !!cargo && this.cool <= 0 && range < 63 && !this.loot;
    const prize = cores
      .filter((c) => c.alive && c !== cargo)
      .sort((a, b) => this.p.distanceTo(a.p) - this.p.distanceTo(b.p))[0];
    const angle = this.id * 2.4 + t * 0.18;
    let goal = new V(
      Math.cos(angle) * 46,
      Math.sin(angle * 2) * 15,
      -66 + Math.sin(angle) * 38,
    );
    this.state = "PATROL";
    if (this.loot) {
      goal.set(this.id % 2 ? 120 : -120, 55, -156);
      this.state = "ESCAPE";
      if (this.p.distanceTo(goal) < 6) {
        this.loot.alive = false;
        this.loot = undefined;
        return "stolen";
      }
    } else if (raid) {
      goal = ship;
      this.state = "JAM";
    } else if (prize && t > 6 + this.id * 2 && this.cool <= 0) {
      goal = prize.p;
      this.state = "STEAL";
      if (this.p.distanceTo(goal) < 3.2) {
        this.loot = prize;
        prize.drifting = false;
      }
    }
    this.charge = raid && range < 18 ? this.charge + dt : 0;
    if (this.charge > 1.55 / risk) {
      this.charge = 0;
      this.cool = 11;
      return "cut";
    }
    const speed = (this.loot ? 7 : raid ? 12 : 8) * risk;
    this.steer.copy(
      (this.state === "PATROL" ? seek : arrive)(this.p, this.v, goal, speed),
    );
    this.avoid.copy(avoidance(this.p, this.v.clone().add(this.steer), rocks));
    this.v
      .addScaledVector(
        this.steer.clone().add(this.avoid).clampLength(0, 18),
        dt * 2,
      )
      .clampLength(0, speed);
    this.p.addScaledVector(this.v, dt);
    for (const rock of rocks) {
      const d = this.p.clone().sub(rock.p);
      if (d.length() < rock.r + 2)
        this.p.copy(rock.p).addScaledVector(d.normalize(), rock.r + 2);
    }
    if (this.loot) this.loot.p.copy(this.p).add(new V(0, -3, 0));
  }
}
export function pulse(origin: V, drones: Drone[], meteors: { p: V; v: V }[]) {
  let hits = 0;
  for (const d of drones)
    if (d.p.distanceTo(origin) <= 38) {
      d.stun();
      hits++;
    }
  for (const m of meteors)
    if (m.p.distanceTo(origin) <= 38) {
      m.v.copy(m.p).sub(origin).normalize().multiplyScalar(48);
      hits++;
    }
  return hits;
}
