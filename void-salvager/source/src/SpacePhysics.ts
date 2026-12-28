import { Vector3 as V, Quaternion, Euler } from "three";
import { PIDController } from "./PIDController";
import { Body } from "./TetherPhysics";
export const dt = 1 / 60;
export class Clock60 {
  carry = 0;
  advance(seconds: number, step: () => void) {
    this.carry += seconds;
    while (this.carry >= dt - 1e-10) {
      step();
      this.carry -= dt;
    }
  }
}
export type Rock = { p: V; r: number; velocity?: V };
export function gravity(p: V, rocks: Rock[]) {
  const g = new V();
  for (const rock of rocks) {
    const delta = rock.p.clone().sub(p),
      d = delta.length();
    if (d < rock.r * 4)
      g.addScaledVector(
        delta.normalize(),
        0.85 * (rock.r / Math.max(d, rock.r)) ** 2,
      );
  }
  return g;
}
export function integrate(b: Body, radius: number, rocks: Rock[]) {
  b.v.addScaledVector(gravity(b.p, rocks), dt);
  b.p.addScaledVector(b.v, dt);
  let impact = 0;
  for (const rock of rocks) {
    const n = b.p.clone().sub(rock.p);
    if (n.length() < rock.r + radius) {
      b.p.copy(rock.p).addScaledVector(n.normalize(), rock.r + radius);
      const speed = Math.min(0, b.v.dot(n) - (rock.velocity?.dot(n) ?? 0));
      impact = Math.max(impact, -speed);
      b.v.addScaledVector(n, -1.45 * speed);
    }
  }
  return impact;
}
export class Ship implements Body {
  mass = 4;
  p = new V();
  v = new V();
  q = new Quaternion();
  spin = new V();
  fuel = 100;
  assist = true;
  pid = Array.from({ length: 6 }, (_, i) =>
    i < 3 ? new PIDController() : new PIDController(7, 0.1, 0.06, 10),
  );
  correction = new V();
  torque = new V();
  fly(input: V, turn: V) {
    const local = this.v.clone().applyQuaternion(this.q.clone().invert());
    const enabled = this.assist && this.fuel > 0;
    for (let i = 0; i < 3; i++) {
      const linear = this.pid[i],
        angular = this.pid[i + 3];
      if (!enabled || input.getComponent(i)) linear.reset();
      else linear.update(-local.getComponent(i), dt);
      if (!enabled) angular.reset();
      else
        angular.update(
          turn.getComponent(i) * 1.55 - this.spin.getComponent(i),
          dt,
        );
      this.correction.setComponent(i, linear.output);
      this.torque.setComponent(i, angular.output);
    }
    if (this.fuel > 0) {
      this.spin
        .addScaledVector(enabled ? this.torque : turn, dt * (enabled ? 1 : 2.6))
        .clampLength(0, 1.95);
      this.v.addScaledVector(
        input
          .clone()
          .clampLength(0, 1)
          .multiplyScalar(13)
          .add(this.correction)
          .applyQuaternion(this.q),
        dt,
      );
      this.fuel = Math.max(
        0,
        this.fuel -
          dt *
            (input.length() * 0.49 +
              turn.length() * 0.12 +
              this.correction.length() * 0.012 +
              this.torque.length() * 0.009),
      );
    }
    this.q
      .multiply(
        new Quaternion().setFromEuler(
          new Euler(
            this.spin.x * dt,
            this.spin.y * dt,
            this.spin.z * dt,
            "YXZ",
          ),
        ),
      )
      .normalize();
  }
}
