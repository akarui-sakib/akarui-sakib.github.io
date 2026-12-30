import * as T from "three";
import { wood, dark, brass, cyan } from "./studio.js";
export function memory(s, d) {
  const {
    group,
    box,
    orb,
    disk,
    light,
    solid,
    glow,
    use,
    plaque,
    material,
    ticks,
  } = s;
  const final = d.n === 5,
    p = final ? s.wall : s.root;
  if (!final) {
    s.shell(0x49342c, 5);
    s.door();
    for (let x of [-3.6, 3.6])
      for (let z of [-2, 2]) {
        let shelf = solid(group(x, 0, z));
        shelf.rotation.y = (-Math.sign(x) * Math.PI) / 2;
        for (let i = 0; i < 6; i++) {
          box(0, 0.38 + i * 0.61, 0, 3.8, 0.58, 0.64, wood, shelf);
          for (let j = -2; j <= 2; j++) {
            box(j * 0.75, 0.38 + i * 0.61, 0.34, 0.71, 0.54, 0.08, dark, shelf);
            box(
              j * 0.75,
              0.38 + i * 0.61,
              0.4,
              0.24,
              0.086,
              0.048,
              brass,
              shelf,
            );
          }
        }
      }
    for (let i = 0; i < 35; i++)
      box(
        2.5 * Math.sin(i * 4),
        0.015 + 0.0004 * i,
        4 * Math.cos(i * 7),
        0.28,
        0.01,
        0.4,
        0xd6b78c,
      ).rotation.y = i;
    for (let z of [-2, 2]) {
      disk(0, 4.28, z, 0.025, 1.44, brass);
      disk(0, 3.58, z, 0.54, 0.12, dark);
      disk(0, 3.5, z, 0.47, 0.04, material(0xffda83, true));
      light(0, 3.3, z, 0xffab58, 5);
    }
  }
  const archive = use(group(0.05, 0, 1.63, p), "record", "Use memory recorder");
  solid(box(0, 0.58, 0, 1.19, 1.16, 0.61, dark, archive));
  plaque(archive, 0, 0.87, 0.33, 1.16, 0.41, "RECORD");
  for (let x of [-0.31, 0.31]) {
    let reel = disk(x, 1.18, 0, 0.249, 0.07, brass, archive);
    disk(0, 0.65, 0, 0.29, 0.3, dark, reel);
    ticks.push((t) => (reel.rotation.y = d.recording ? t * 4 : 0));
    for (let i = 0; i < 3; i++)
      box(0, 0.61, 0, 1.6, 0.33, 0.17, dark, reel).rotation.y =
        (i * Math.PI) / 3;
  }
  const beacon = orb(0, 1.23, 0.26, 0.062, brass, archive);
  const ghost = group(0, 0, 0, p);
  const blue = new T.MeshBasicMaterial({
    color: cyan,
    transparent: true,
    opacity: 0.41,
    depthWrite: false,
  });
  orb(0, 1.64, 0, 0.17, blue, ghost);
  box(0, 1.11, 0, 0.43, 0.68, 0.26, blue, ghost);
  for (let i of [-1, 1]) {
    box(0.12 * i, 0.42, 0, 0.15, 0.8, 0.18, blue, ghost);
    box(0.29 * i, 1.1, -0.14, 0.117, 0.58, 0.14, blue, ghost).rotation.x = 0.5;
  }
  glow(0, 1, 0, 2, 0x139eb0, ghost);
  ghost.traverse((o) => (o.userData.passThrough = true));
  const left = use(group(-2, 1.24, -2, p), "hold", "Hold the past");
  solid(disk(-2, 0.57, -2, 0.44, 1.14, dark, p));
  orb(0, 0, 0, 0.24, material(cyan, true), left);
  plaque(left, 0, 0.51, 0, 1.16, 0.37, "PAST");
  const panel = group(1.76, 1.28, -2, p);
  solid(box(0, -0.31, -0.13, 2, 1.93, 0.22, dark, panel));
  plaque(panel, 0, 0.38, 0, 1.75, 0.38, "PRESENT");
  for (let i = 0; i < 3; i++)
    use(
      plaque(panel, (i - 1) * 0.61, -0.15, 0, 0.48, 0.5, ["I", "II", "III"][i]),
      "pin" + i,
      "Press " + ["I", "II", "III"][i],
    );
  const message = use(
    plaque(
      p,
      0,
      2.07,
      -4.74,
      2.46,
      0.81,
      final
        ? "II   ·   III   ·   I|READ IN REVERSE"
        : "III   ·   I   ·   II|OUR LAST DAY",
      "#14474a",
    ),
    "past",
    "Read the memory",
  );
  const lamp = light(-2, 2.3, -2, cyan, 1, 5, p);
  ticks.push((t, dt) => {
    let active = !final || d.wall;
    beacon.material = material(d.recording ? 0xff5544 : cyan, true);
    if (!active) {
      ghost.visible = message.visible = false;
      return;
    }
    if (d.recording) {
      d.elapsed += dt;
      if (!d.track.length || d.elapsed - d.track.at(-1)[0] >= 0.09)
        d.track.push([d.elapsed, d.x, d.z, d.yaw]);
      if (d.elapsed > 30) {
        d.track = [];
        d.recording = false;
        d.feedback = "Recording expired. Start again.";
      }
    }
    ghost.visible = !!d.track.length && !d.recording;
    if (ghost.visible) {
      let end = d.track.at(-1)[0];
      d.playhead = ((d.playhead || 0) + dt) % (end + 15);
      let i = d.track.findIndex((v) => v[0] >= d.playhead);
      if (i < 0) i = d.track.length - 1;
      let a = d.track[Math.max(0, i - 1)],
        b = d.track[i],
        u = T.MathUtils.clamp((d.playhead - a[0]) / (b[0] - a[0] || 1), 0, 1);
      ghost.position.set(
        T.MathUtils.lerp(a[1], b[1], u),
        0,
        T.MathUtils.lerp(a[2], b[2], u),
      );
      ghost.rotation.y = b[3];
    }
    d.held = ghost.visible && d.playhead >= d.track.at(-1)[0];
    message.visible = d.held;
    lamp.intensity = d.held ? 6 : 1;
    if (!d.held) d.pin = 0;
  });
}
export function memoryAction(g, id) {
  const { d, tell, read, log, sound, solve } = g;
  const final = d.n === 5;
  if (id === "record") {
    Object.assign(d, {
      elapsed: 0,
      recording: true,
      track: [],
      playhead: 0,
      held: false,
      pin: 0,
    });
    read(
      "Recording armed",
      "Walk to PAST and press E within 30 seconds. Your echo will repeat the route and hold PAST for 15 seconds each loop. Read the far wall while it glows, then enter the sequence at PRESENT. Use RECORD again to replace a take.",
    );
  }
  if (id === "hold") {
    if (!d.recording)
      return tell("Arm RECORD first. One person cannot hold both times.");
    d.track.push([d.elapsed, d.x, d.z, d.yaw]);
    d.recording = false;
    d.playhead = 0;
    sound("flip");
    tell("Replaying your last walk. Watch the far wall.");
  }
  if (id === "past")
    read(
      "A memory in light",
      final
        ? "II · III · I — Read in reverse."
        : "III · I · II — Our last day.",
    );
  if (id.startsWith("pin")) {
    if (!d.held) return tell("An echo must hold PAST.");
    let code = final ? [0, 2, 1] : [2, 0, 1];
    d.pin = code[d.pin || 0] === +id.at(-1) ? (d.pin || 0) + 1 : 0;
    if (d.pin === 3) {
      log("Two versions of me turned the same lock.");
      solve();
    } else
      tell(
        d.pin
          ? d.pin + " of 3 contacts closed"
          : "Sequence reset. Read the glowing memory.",
      );
  }
  if (id === "door") tell("A single set of hands cannot open this door.");
}
