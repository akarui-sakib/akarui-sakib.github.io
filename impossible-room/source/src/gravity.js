import * as T from "three";
import { wood, brass, cyan, dark } from "./studio.js";
export function gravity(s, d) {
  const {
    group,
    box,
    orb,
    solid,
    light,
    disk,
    chair,
    material,
    glow,
    plaque,
    use,
    ticks,
    root,
  } = s;
  if (d.n === 3) {
    s.shell(0x445050, 8);
    s.door();
  }
  const wall = group(4, 4, 0);
  wall.rotation.z = Math.PI / 2;
  s.wall = wall;
  if (d.wall) {
    root.rotation.z = -Math.PI / 2;
    root.position.set(-4, 4, 0);
  }
  for (let p of [root, wall]) {
    let wheel = use(group(-2, 1.33, 1, p), "wheel", "Turn gravity wheel");
    ticks.push((t, dt) => {
      if (s.turning) wheel.rotation.z -= dt * 5.8;
    });
    solid(disk(-2, 0.59, 1, 0.32, 1.18, dark, p));
    box(
      0,
      0,
      0,
      1,
      1,
      1,
      brass,
      wheel,
      new T.TorusGeometry(0.45, 0.052, 10, 40),
    );
    for (let i = 0; i < 4; i++)
      box(0, 0, 0, 0.84, 0.042, 0.054, brass, wheel).rotation.z =
        (i * Math.PI) / 4;
    orb(0, 0, 0, 0.135, material(0xffbb54, true), wheel);
    glow(0, 0, 0.11, 0.91, 0xffa22c, wheel);
    use(
      plaque(p, -2, 0.7, 1.36, 1.08, 0.34, p === wall ? "FLOOR" : "WALL"),
      "wheel",
      "Turn gravity wheel",
    );
    for (let i = 0; i < 8; i++)
      box(2.8, 0.02, 3.45 - i, 0.09, 0.03, 0.62, material(0x72b4ad, true), p);
  }
  light(1, 6, -2, 0x36edff, 24);
  for (let i = 0; i < 8; i++) {
    let c = chair(-3.34 + i * 0.86, 5.9 + Math.cos(i) * 0.65, -3.65 + i * 0.95);
    if (d.n === 5 && i >= 2 && i <= 5)
      c.position.x = (i < 4 ? -1 : 1) * (2.15 + 0.35 * (i % 2));
    c.rotation.z = i * 0.65;
    c.rotation.x = 0.38 * i;
    ticks.push((t) => {
      c.position.y = 5.9 + Math.cos(i) * 0.65 + 0.16 * Math.sin(t + i);
    });
  }
  for (let i = 0; i < 10; i++)
    box(-3.52, 2 + i * 0.53, -4 + i * 0.8, 0.89, 0.16, 0.79, wood);
  for (let i = 0; i < 5; i++) box(-3 + i * 1.48, 7.9, 0, 0.22, 0.25, 10, brass);
  if (d.n === 5) return;
  use(
    plaque(
      root,
      0.55,
      1.63,
      -4.8,
      2.76,
      0.91,
      "LET THE WEIGHT FALL|THE WALL BECOMES A ROAD",
    ),
    "gravityNote",
    "Read the diagram",
  );
  const weight = orb(-1, 0.45, -2, 0.435, brass);
  box(3.94, 0.47, -2, 0.09, 0.93, 0.96, 0x186f68);
  const gate = solid(group(0, 0, -2.6, wall));
  for (let i = -7; i <= 7; i++)
    box(i * 0.5, 1.63, 0, 0.09, 3.26, 0.14, brass, gate);
  box(0, 2.9, 0, 7.78, 0.25, 0.22, dark, gate);
  let falling = d.wall ? 1 : 0;
  s.drop = () => {
    falling = 0;
  };
  ticks.push((t, dt) => {
    if (d.wall) {
      falling = Math.min(1, falling + dt * 0.68);
      weight.position.x = -1 + 4.5 * falling ** 2;
      gate.position.y = T.MathUtils.damp(
        gate.position.y,
        falling === 1 ? 4 : 0,
        5,
        dt,
      );
    } else gate.position.y = 0;
  });
  let relic = use(group(0.18, 1.46, -4.32, wall), "prism", "Take sky prism");
  s.crystal(relic, true);
  solid(disk(0.18, 0.45, -4.32, 0.48, 0.9, dark, wall));
  ticks.push((t) => {
    relic.rotation.y = t;
    relic.visible = !d.bag.includes("Sky prism");
  });
  const socket = use(group(-1.34, 1.42, -4.71), "socket", "Insert sky prism");
  box(
    0,
    0,
    0,
    0.27,
    0.31,
    0.13,
    d.solved ? cyan : dark,
    socket,
    new T.OctahedronGeometry(),
  );
  s.frame(socket, 0.58, 0.76);
}
export function gravityAction(g, id) {
  const { d, tell, read, take, solve, shift, sound } = g;
  if (id === "wheel") {
    if (d.mirror || (d.n === 5 && d.stage < 3))
      return tell("The mirror holds the wheel still.");
    sound("wheel");
    shift(
      { wall: !d.wall },
      d.wall ? "Gravity restored" : "You are standing on the wall.",
    );
    return;
  }
  if (id === "gravityNote")
    read(
      "A sideways road",
      "Turn the wheel. A falling weight lifts the gate on the right wall. Bring the prism to the diamond by the door.",
    );
  if (id === "prism") {
    take("Sky prism");
    sound("read");
    tell("Sky prism taken. Return to the floor.");
  }
  if (id === "socket" || id === "door") {
    if (d.bag.includes("Sky prism") && id === "socket") solve();
    else tell("A diamond socket beside the door needs a prism.");
  }
}
