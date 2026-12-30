import * as T from "three";
import { texture, brass, wood, dark, ivory } from "./studio.js";
export function bedroom(s, d, renderer, scene) {
  const {
    box,
    group,
    orb,
    disk,
    solid,
    light,
    material,
    glow,
    use,
    art,
    frame,
    chair,
    shell,
    door,
    ticks,
  } = s;
  shell(0x28404a);
  door();
  // Moonlit valley
  const win = use(group(2.52, 2.23, -4.86), "window", "Look outside");
  frame(win, 2.18, 2.87);
  art(
    win,
    0,
    0,
    0,
    2.18,
    2.87,
    texture(600, 800, (c, w, h) => {
      let g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#152346");
      g.addColorStop(0.65, "#86c7ec");
      g.addColorStop(1, "#ffe8aa");
      c.fillStyle = g;
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#fff";
      for (let i = 0; i < 240; i++)
        c.fillRect(Math.random() * w, Math.random() * 420, 2, 2);
      c.shadowColor = "#d0efff";
      c.shadowBlur = 60;
      c.beginPath();
      c.arc(390, 172, 70, 0, 7);
      c.fill();
      c.shadowBlur = 0;
      for (let i = 0; i < 5; i++) {
        c.fillStyle = ["#6986ac", "#45618b", "#31476b", "#1c3052", "#0b1c33"][
          i
        ];
        for (let x = 0; x < w; x++) {
          let y =
            410 +
            i * 66 +
            Math.sin(x * 0.013 + i * 3) * 66 +
            Math.sin(x * 0.05) * 9 +
            Math.random() * 7;
          c.fillRect(x, y, 1, h);
          if (i > 2 && Math.random() < 0.065) {
            let a = Math.random() * 160;
            for (let k = 0; k < a; k++)
              c.fillRect(x - k * 0.14, y - a + k, k * 0.28, 2);
          }
        }
      }
    }),
  );
  for (let i of [-1, 0, 1]) box(0, i * 0.76, 0.045, 2.2, 0.04, 0.07, dark, win);
  box(0, 0, 0.05, 0.055, 2.9, 0.08, dark, win);
  for (let i of [-1, 1])
    for (let j = 0; j < 6; j++)
      disk(
        i * (1.01 + 0.08 * j),
        -0.18,
        0.12 + 0.08 * (j % 2),
        0.085,
        3.48,
        0x612a29,
        win,
      );
  glow(0.35, 0.61, 0.1, 2, 0x6dbaff, win);
  light(2.45, 2.55, -4.35, 0x73c8ff, 14);
  const desk = solid(group(1.94, 0, -3.93));
  box(0, 0.89, 0, 2.76, 0.13, 1.12, wood, desk);
  for (let i of [-1, 1]) {
    for (let j of [-1, 1])
      box(1.22 * i, 0.43, 0.43 * j, 0.105, 0.86, 0.105, dark, desk);
    box(0.65 * i, 0.72, 0, 1.26, 0.21, 1, wood, desk);
    orb(0.65 * i, 0.73, 0.54, 0.044, brass, desk);
  }
  const lamp = group(0.69, 0.96, 0, desk);
  const shade = new T.MeshBasicMaterial({ color: 0xffd078 });
  disk(0, 0.04, 0, 0.21, 0.07, brass, lamp);
  disk(0, 0.34, 0, 0.036, 0.6, brass, lamp);
  box(
    0,
    0.71,
    0,
    0.25,
    0.4,
    0.25,
    shade,
    lamp,
    new T.CylinderGeometry(0.74, 1.35, 1, 32),
  );
  disk(0, 0.51, 0, 0.34, 0.026, brass, lamp);
  orb(0, 0.96, 0, 0.05, brass, lamp);
  const aura = glow(0, 0.65, 0.31, 2.4, 0xff8b34, lamp);
  const bulb = light(0, 0.53, 0.1, 0xff9837, 5, 4, lamp);
  const warm = new T.Color(0xffdb86),
    cold = new T.Color(0x534036);
  let power = 1;
  ticks.push((t, dt) => {
    const phase = t % 13.7;
    const off =
      s.menu &&
      ((phase > 3.7 && phase < 3.94) ||
        (phase > 4.15 && phase < 5.26) ||
        (phase > 10.6 && phase < 11));
    power = T.MathUtils.damp(
      power,
      off ? 0 : 0.97 + 0.03 * Math.sin(t * 3),
      16,
      dt,
    );
    shade.color.lerpColors(cold, warm, power);
    aura.material.opacity = power;
    bulb.intensity = 6 * power;
  });
  const note = use(group(-0.35, 0.982, 0.22, desk), "note", "Read notebook");
  note.rotation.y = -0.24;
  box(0, 0, 0, 0.72, 0.05, 0.48, dark, note);
  for (let i of [-1, 1]) {
    box(i * 0.17, 0.03, 0, 0.33, 0.03, 0.43, ivory, note);
    for (let j = 0; j < 8; j++)
      box(i * 0.17, 0.048, j * 0.04 - 0.15, 0.24, 0.002, 0.009, wood, note);
  }
  for (let i = 0; i < 4; i++)
    box(
      -1,
      0.99 + 0.083 * i,
      -0.1,
      0.42,
      0.079,
      0.49,
      [dark, 0x284a42, wood, 0x67261e][i],
      desk,
    ).rotation.y = i * 0.2;
  const seat = solid(use(chair(1.57, 0, -2.42), "chair", "Turn chair"));
  const clock = solid(use(group(-0.54, 0, -4.51), "clock", "Set clock"));
  box(0, 1.24, 0, 0.86, 2.48, 0.54, wood, clock);
  for (let y of [0.12, 1.52, 2.58]) box(0, y, 0, 1.02, 0.2, 0.7, dark, clock);
  box(0, 0.86, 0.28, 0.55, 1.1, 0.03, 0x170f0b, clock);
  const pend = group(0, 1.4, 0.33, clock);
  box(0, -0.42, 0, 0.028, 0.83, 0.03, brass, pend);
  orb(0, -0.85, 0, 0.136, brass, pend);
  disk(0, 2.08, 0.29, 0.423, 0.12, brass, clock).rotation.x = Math.PI / 2;
  const face = art(
    clock,
    0,
    2.08,
    0.361,
    0.78,
    0.78,
    texture(512, 512, (c) => {
      c.fillStyle = "#ffe3a8";
      c.beginPath();
      c.arc(256, 256, 253, 0, 7);
      c.fill();
      c.fillStyle = "#231715";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "56px Room";
      for (let i = 1; i <= 12; i++)
        c.fillText(
          i,
          256 + Math.sin((i * Math.PI) / 6) * 202,
          256 - Math.cos((i * Math.PI) / 6) * 202,
        );
    }),
  );
  face.material.transparent = true;
  const hand = group(0, 2.08, 0.39, clock);
  box(0, 0.11, 0, 0.034, 0.26, 0.03, dark, hand);
  orb(0, 2.08, 0.41, 0.04, brass, clock);
  const key = use(group(0, 1, 0.46, clock), "key", "Take winding key");
  disk(0, 0, 0, 0.09, 0.035, material(0xffdb6a, true), key).rotation.x =
    Math.PI / 2;
  box(0, -0.14, 0, 0.04, 0.25, 0.04, brass, key);
  box(0.044, -0.23, 0, 0.09, 0.05, 0.04, brass, key);
  glow(0, 0, 0.04, 0.8, 0xffad33, key);
  key.visible = false;
  const bed = solid(group(-2.74, 0, 1.3));
  box(0, 0.26, 0, 2.22, 0.48, 3.56, wood, bed);
  box(0, 0.58, 0, 2.15, 0.26, 3.5, ivory, bed);
  box(0, 0.78, 1.78, 2.23, 1.54, 0.15, dark, bed);
  for (let i of [-1, 1]) {
    box(0.5 * i, 0.79, 1.19, 0.9, 0.21, 0.63, ivory, bed).rotation.x = -0.13;
    orb(i, 1.59, 1.78, 0.09, brass, bed);
  }
  box(0, 0.69, -0.54, 2.24, 0.22, 2.47, 0x6e2424, bed);
  for (let i = 0; i < 5; i++)
    box(0, 0.806, -1.62 + i * 0.07, 2.22, 0.015, 0.025, brass, bed);
  let rug = box(0.7, 0.013, 0.04, 3.95, 0.02, 4.98, 0x772e24);
  for (let i = 0; i < 4; i++) {
    let w = 1.89 - i * 0.073,
      h = 2.4 - i * 0.073;
    for (let k of [-1, 1]) {
      box(0.7 + k * w, 0.026, 0.04, 0.025, 0.004, h * 2, brass);
      box(0.7, 0.026, 0.04 + k * h, 2 * w, 0.004, 0.025, brass);
    }
  }
  for (let i = 0; i < 5; i++)
    box(
      0.7,
      0.03 + i * 0.001,
      0.04,
      1.9 - i * 0.3,
      0.003,
      1.9 - i * 0.3,
      i % 2 ? 0x752c20 : dark,
    ).rotation.y = Math.PI / 4;
  const shelf = solid(group(3.64, 0, 2.29));
  for (let j = 0; j < 6; j++) {
    box(0, 0.13 + j * 0.51, 0, 0.65, 0.08, 2.54, wood, shelf);
    for (let i = 0; i < 15; i++) {
      let h = 0.25 + Math.random() * 0.18;
      box(
        0,
        0.17 + j * 0.51 + h / 2,
        -1.1 + i * 0.155,
        0.44,
        h,
        0.14,
        [dark, 0x334e42, wood, 0x772f20][(i * j + i) % 4],
        shelf,
      );
    }
  }
  // Photograph the solution before hanging the painting.
  seat.rotation.y = Math.PI / 2;
  hand.rotation.z = -Math.PI / 2;
  const cam = new T.PerspectiveCamera(49, 1.5, 0.05, 40);
  cam.position.set(0.72, 1.84, 1.55);
  cam.lookAt(0.62, 1.44, -4);
  const target = new T.WebGLRenderTarget(900, 600);
  target.texture.colorSpace = T.SRGBColorSpace;
  renderer.setRenderTarget(target);
  renderer.render(scene, cam);
  renderer.setRenderTarget(null);
  const painting = use(
    group(-3.86, 1.97, -2.41),
    "painting",
    "Examine painting",
  );
  painting.rotation.y = Math.PI / 2;
  frame(painting, 2.52, 1.68);
  art(painting, 0, 0, 0, 2.52, 1.68, target.texture);
  scene.userData.target = target;
  seat.rotation.y = (d.turn * Math.PI) / 2;
  hand.rotation.z = (-d.hour * Math.PI) / 6;
  ticks.push((t, dt) => {
    pend.rotation.z = Math.sin(t * Math.PI) * 0.16;
    seat.rotation.y = T.MathUtils.damp(
      seat.rotation.y,
      (d.turn * Math.PI) / 2,
      7,
      dt,
    );
    hand.rotation.z = T.MathUtils.damp(
      hand.rotation.z,
      (-d.hour * Math.PI) / 6,
      9,
      dt,
    );
    key.visible = d.turn % 4 === 1 && d.hour % 12 === 3 && !d.solved;
    key.position.y = 0.97 + 0.045 * Math.sin(t * 3);
  });
}
export function bedroomAction(g, id) {
  let d = g.d;
  if (id === "painting")
    g.read(
      "The painted hour",
      "In the painting the chair faces the right wall as I look toward the window. The clock points to three.",
    );
  if (id === "note")
    g.read(
      "Notebook",
      "Everything is where it should be. Except the things that aren't.\n\nThe portrait on the left wall remembers the true hour. Turning the chair winds the clock by three hours. Set the hand last.",
    );
  if (id === "window")
    g.read(
      "The valley",
      "There is a light in every house. They all go dark when I blink.",
    );
  if (id === "chair" || id === "clock") {
    d.hour += 3;
    if (id === "chair") d.turn++;
    g.tell(
      d.turn % 4 === 1 && d.hour % 12 === 3
        ? "A key slips out above the pendulum."
        : "The clock strikes " + (d.hour % 12 || 12) + ".",
    );
    g.sound("tick");
  }
  if (id === "key") {
    g.take("Winding key");
    g.solve();
  }
  if (id === "door") {
    d.open = true;
    g.tell("The doorway puts you back at the foot of the bed.");
    g.loop();
  }
}
