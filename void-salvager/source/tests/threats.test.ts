import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 as V, Mesh, SphereGeometry } from "three";
import { Drone, seek, arrive, avoidance, pulse } from "../src/DroneAI";
import { rules, orbit, pull, Chain } from "../src/Sectors";
import { shadow, sun, cycle } from "../src/SolarFlareSystem";
import { Threats } from "../src/Threats";
import { dt, integrate } from "../src/SpacePhysics";
const zero = new V(),
  prize = () => ({
    kind: 2,
    p: new V(1, 0, 0),
    v: new V(),
    alive: true,
    drifting: false,
  });
test("steering slows on arrival and turns away from rocks ahead", () => {
  const dest = new V(2, 0, 0);
  assert.equal(seek(zero, zero, dest, 10).x, 10);
  assert.equal(arrive(zero, zero, dest, 10).x, 2);
  assert.ok(avoidance(zero, dest, [{ p: new V(6, 2, 0), r: 3 }]).y < 0);
  assert.equal(
    avoidance(zero, dest, [{ p: new V(-6, 2, 0), r: 3 }]).length(),
    0,
  );
});
test("pirate grabs a core and escapes unless interrupted", () => {
  const bot = new Drone(new V(), 0),
    core = prize();
  bot.tick(dt, 8, zero, undefined, [core], [], 1);
  assert.equal(bot.loot, core);
  for (let i = 0; i < 2400 && core.alive; i++)
    bot.tick(dt, 9 + i * dt, zero, undefined, [], [], 1);
  assert.equal(core.alive, false);
});
test("EMP releases a stolen core, interrupts a jam and deflects nearby meteors", () => {
  const a = new Drone(new V(12, 0, 0), 0),
    b = new Drone(new V(39, 0, 0), 1),
    core = prize();
  a.loot = core;
  a.charge = 1;
  const rock = { p: new V(0, 8, 0), v: new V(0, -8, 0) };
  assert.equal(pulse(zero, [a, b], [rock]), 2);
  assert.ok(
    !a.loot &&
      core.drifting &&
      a.charge === 0 &&
      a.stunned === 6 &&
      b.stunned === 0 &&
      rock.v.y > 0,
  );
  for (let i = 0; i < 350; i++)
    assert.equal(a.tick(dt, i * dt, zero, core, [], [], 1), undefined);
});
test("tether jam requires sustained proximity", () => {
  const d = new Drone(new V(10, 0, 0), 0);
  for (let i = 0; i < 70; i++)
    assert.equal(d.tick(dt, i * dt, zero, prize(), [], [], 1), undefined);
  d.tick(dt, 2, new V(90, 0, 0), prize(), [], [], 1);
  assert.equal(d.charge, 0);
  let cut = false;
  for (let i = 0; i < 120; i++)
    if (d.tick(dt, 3 + i * dt, zero, prize(), [], [], 1) === "cut") cut = true;
  assert.ok(cut);
});
test("sector escalation, flare floor and difficulties", () => {
  for (let i = 1; i <= 9; i++) {
    const a = rules(i, 1),
      b = rules(i + 1, 1);
    assert.ok(
      b.quota > a.quota &&
        b.drones > a.drones &&
        b.drift > a.drift &&
        b.interval <= a.interval &&
        b.interval >= 28,
    );
    assert.ok(
      cycle(a.interval - 5, a.interval).warning &&
        cycle(a.interval, a.interval).active,
    );
  }
  assert.equal(rules(7, 2).interval, 28);
  assert.ok(rules(1, 0).drones < rules(1, 2).drones);
});
test("moving shadows and moving surface velocity use the same frame", () => {
  const m = new Mesh(new SphereGeometry(8, 24, 20));
  m.position.copy(orbit(zero, 0, 35, 0.48, 3));
  m.updateMatrixWorld();
  const parked = m.position.clone().addScaledVector(sun, -20);
  assert.ok(Number.isFinite(shadow(parked, [m])));
  m.position.copy(orbit(zero, 0, 38, 0.48, 3));
  m.updateMatrixWorld();
  assert.equal(shadow(parked, [m]), Infinity);
  const body = { mass: 1, p: new V(3, 0, 0), v: new V() };
  assert.equal(
    integrate(body, 1, [{ p: new V(), r: 3, velocity: new V(5, 0, 0) }]),
    5 + 0.85 * dt,
  );
});
test("gravity pull ramps toward center and is escapable with boost", () => {
  const near = pull(new V(2, 0, 0), [zero], 0.5);
  assert.ok(near.x < -13 && near.x > -45);
  assert.ok(near.length() > pull(new V(16, 0, 0), [zero], 0.5).length());
  assert.equal(pull(new V(35, 0, 0), [zero], 0).length(), 0);
});
test("chain rewards consecutive pods, expires and resets", () => {
  const c = new Chain();
  assert.equal(c.bank(4, 250, true).reward, 250);
  assert.deepEqual(c.bank(14, 250, true), {
    bonus: 60,
    multiplier: 1.25,
    reward: 373,
  });
  assert.equal(c.bank(40, 250, true).reward, 250);
  c.reset();
  assert.equal(c.bank(41, 250, false).reward, 375);
});
test("sector resets clear hostile state and rebuild gradient telemetry", () => {
  const t = new Threats();
  for (const sector of [1, 2, 3, 9, 1]) {
    const config = rules(sector, 1);
    t.reset(config);
    t.draw(1, 0.01, true);
    assert.equal(t.bots.length, config.drones);
    assert.equal(t.wells.length, config.wells);
    assert.equal(t.vectors.geometry.drawRange.count, config.wells * 36 * 6);
  }
});
