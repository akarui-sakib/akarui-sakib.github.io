import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 as V, Mesh, SphereGeometry } from "three";
import { Ship, Clock60, dt } from "../src/SpacePhysics";
import { PIDController } from "../src/PIDController";
import { tow } from "../src/TetherPhysics";
import { sun, cycle, shadow } from "../src/SolarFlareSystem";
test("PID saturates, clears history, and damps translation and rotation", () => {
  const pid = new PIDController();
  assert.equal(pid.update(200, dt), 18);
  pid.reset();
  assert.equal(pid.update(0, dt), 0);
  const s = new Ship();
  s.v.set(12, -6, 5);
  s.spin.set(0.4, -0.2, 0.5);
  for (let i = 0; i < 240; i++) s.fly(new V(), new V());
  assert.ok(s.v.length() < 0.08 && s.spin.length() < 0.01);
});
test("uncorrected drift conserves momentum", () => {
  const s = new Ship();
  s.assist = false;
  s.v.x = 12;
  for (let i = 0; i < 100; i++) s.fly(new V(), new V());
  assert.equal(s.v.x, 12);
});
test("spring stays bounded under load and conserves combined momentum", () => {
  for (const mass of [1, 1.5, 2.5]) {
    const a = { v: new V(), p: new V(), mass: 4 },
      b = { v: new V(0, 3, 0), p: new V(40, 0, 0), mass };
    for (let i = 0; i < 1800; i++) {
      tow(a, b, dt);
      for (const body of [a, b]) body.p.addScaledVector(body.v, dt);
      assert.ok(b.p.distanceTo(a.p) < 40.01);
    }
    assert.ok(
      a.v
        .clone()
        .multiplyScalar(4)
        .addScaledVector(b.v, mass)
        .distanceTo(new V(0, 3 * mass, 0)) < 1e-8,
    );
    const radius = b.p.distanceTo(a.p),
      reduced = (4 * mass) / (4 + mass);
    // Include the half-step radial damping term from semi-implicit Euler.
    assert.ok(
      Math.abs(
        10 * (radius - 7) - ((reduced - (5 * dt) / 2) * 120 ** 2) / radius ** 3,
      ) < 0.05,
    );
  }
});
test("actual mesh occludes only on night side", () => {
  const rock = new Mesh(new SphereGeometry(6, 32, 32));
  assert.ok(shadow(sun.clone().multiplyScalar(-20), [rock]) < 15);
  assert.equal(shadow(sun.clone().multiplyScalar(20), [rock]), Infinity);
  assert.equal(shadow(new V(0, 20, 0), [rock]), Infinity);
});
test("alarm leads every three-second exposure by five seconds", () => {
  for (const t of [45, 90, 135]) {
    assert.ok(cycle(t - 5).warning && !cycle(t - 5.01).warning);
    assert.ok(cycle(t).active && !cycle(t + 3).active);
  }
});
test("60 physics ticks per second across different frame cadences", () => {
  for (const hz of [12, 30, 60, 144]) {
    const clock = new Clock60();
    let n = 0;
    for (let i = 0; i < hz * 60; i++) clock.advance(1 / hz, () => n++);
    assert.equal(n, 3600);
  }
});
test("first crate reaches bay with sustained forward thrust", () => {
  const s = new Ship(),
    b = { mass: 1, p: new V(0, 0, -26), v: new V() };
  const bay = new V(0, 0, -74);
  let closest = Infinity;
  for (let i = 0; i < 300; i++) {
    s.fly(new V(0, 0, -1), new V());
    tow(s, b, dt);
    for (const body of [s, b]) body.p.addScaledVector(body.v, dt);
    closest = Math.min(closest, b.p.distanceTo(bay));
  }
  assert.ok(closest < 1);
});
