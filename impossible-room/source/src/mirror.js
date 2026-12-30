import * as T from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { brass, cyan, dark } from "./studio.js";
export function mirrors(s, d) {
  const {
    group,
    frame,
    use,
    light,
    plaque,
    box,
    material,
    orb,
    solid,
    disk,
    ticks,
    glow,
  } = s;
  const final = d.n === 5;
  if (!final) {
    s.shell(0x22445c, 5);
    s.door();
    for (let x of [-3.37, 3.37])
      for (let z of [-3.9, 0, 3.9]) {
        solid(disk(x, 2.5, z, 0.29, 5, 0x182939));
        for (let y of [0.21, 4.78]) disk(x, y, z, 0.43, 0.31, brass);
      }
    for (let i = 0; i < 7; i++)
      box(0, 0.017, i * 1.3 - 4, 6.1, 0.02, 0.024, brass);
  }
  const list = [];
  for (let i of final ? [0] : [0, -1, 1]) {
    const g = group(i * 3.83 + (i ? 0 : 1.5), 1.84, i ? 1.94 : -4.82);
    g.rotation.y = (-i * Math.PI) / 2;
    const w = i ? 1.65 : 2.42;
    frame(g, w, 3);
    let mirror = new Reflector(new T.PlaneGeometry(w, 3), {
      textureWidth: i ? 180 : 384,
      textureHeight: i ? 256 : 448,
      color: 0x9ccbe7,
      multisample: 0,
      clipBias: 0.003,
    });
    list.push(mirror);
    g.add(mirror);
    use(mirror, "mirror", "Cross the glass");
    let render = mirror.onBeforeRender;
    mirror.onBeforeRender = function (...args) {
      for (let other of list) other.visible = other === this;
      real.visible = d.mirror;
      inside.visible = !d.mirror;
      render.apply(this, args);
      real.visible = !d.mirror;
      inside.visible = d.mirror;
      for (let other of list) other.visible = true;
    };
    for (let k of [-1, 1])
      box((k * w) / 2, 0, 0.057, 0.025, 2.95, 0.02, material(cyan, true), g);
  }
  let rim = light(1.5, 2, -3.7, 0x49ceff, 9);
  ticks.push(() => rim.color.setHex(d.mirror ? 0xff358c : 0x49ceff));
  const real = group(),
    inside = group();
  real.visible = !d.mirror;
  inside.visible = d.mirror;
  light(-2, 3, 1, d.mirror ? 0xee4499 : 0x228aff, 18);
  use(
    plaque(
      real,
      0,
      1.93,
      -1.88,
      2.36,
      0.83,
      final
        ? "KEEP BOTH FEET HERE|TRUST THE SUN"
        : "THE PATH OF LIGHT|STAR   ·   MOON   ·   SUN",
    ),
    "path",
    "Read inscription",
  );
  use(
    plaque(
      inside,
      0,
      1.93,
      -1.88,
      2.36,
      0.83,
      final
        ? "THE SUN LIES|MOON   ·   STAR   ·   MOON"
        : "CARRY THE LIGHT|FOLLOW THE WAKING PATH",
      "#412039",
    ),
    "path",
    "Read reflected inscription",
  );
  solid(box(0, 0.72, -2.04, 0.85, 1.44, 0.28, dark));
  solid(box(0, 1.93, -2.01, 2.45, 1, 0.13, brass));
  const sockets = [];
  ["SUN", "STAR", "MOON"].forEach((name, i) => {
    let x = (i - 1) * 2;
    solid(disk(x, 0.47, 0, 0.48, 0.94, 0x112638));
    disk(x, 0.94, 0, 0.51, 0.08, brass);
    const stone = use(
      group(x, 1.32, 0, inside),
      "gem" + i,
      "Move light to " + name,
    );
    plaque(stone, 0, 0, 0, 0.96, 0.51, name, "#3b1c33");
    sockets.push(orb(x, 1.13, 0, 0.137, material(0xa2cde6, true), real));
  });
  const gem = group(0, 1.9, 0, inside);
  s.crystal(gem, false);
  ticks.push((t, dt) => {
    gem.position.x = T.MathUtils.damp(
      gem.position.x,
      ((d.slot ?? 1) - 1) * 2,
      9,
      dt,
    );
    gem.rotation.y = t;
    gem.position.y = 2.14 + 0.06 * Math.sin(t * 2);
    sockets.forEach(
      (m, i) =>
        (m.material = material(d.slot === i ? 0xffca62 : 0x71ccdf, true)),
    );
  });
  for (let i = 0; i < 3; i++) {
    let bead = orb(i * 0.25 - 0.25, 2.6, -1.88, 0.067, brass);
    ticks.push(
      () => (bead.material = material(i < d.stage ? cyan : brass, i < d.stage)),
    );
  }
}
export function mirrorAction(g, id) {
  const { d, read, tell, sound, shift, log } = g;
  const final = d.n === 5;
  if (id === "mirror") {
    if (d.wall) return tell("Return to the floor first.");
    sound("flip");
    shift(
      { mirror: !d.mirror },
      d.mirror ? "Back in the waking room" : "Beyond the glass",
    );
    return;
  }
  if (id === "path")
    return read(
      "The path",
      d.mirror
        ? final
          ? "The sun lies. Moon, star, moon. Light the three marks, return and seek the brass wheel."
          : "Move the light among the three names. Their order is written on the waking side."
        : final
          ? "Keep both feet here. Trust the sun. Someone scratched a warning underneath — “This side always lies.”"
          : "Star, moon, sun. Only my reflection can carry the light.",
    );
  if (id.startsWith("gem")) {
    if (d.stage === 3) return tell("All three lights are steady. Cross back.");
    let i = +id.at(-1),
      code = final ? [2, 1, 2] : [1, 2, 0];
    d.slot = i;
    d.stage = code[d.stage] === i ? d.stage + 1 : i === code[0] ? 1 : 0;
    if (d.stage === 3) {
      sound("solve");
      log("The glass released its lock.");
      tell("The waking room has changed. Cross back.");
    } else
      tell(
        d.stage
          ? d.stage + " of 3 lights aligned"
          : "The lights reset. Check the order.",
      );
  } else if (id === "door") tell("The lock bears three empty circles.");
}
