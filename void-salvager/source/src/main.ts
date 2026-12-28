import { rules, orbit, pull, Chain } from "./Sectors";
import { Threats } from "./Threats";
import { pulse } from "./DroneAI";
import * as T from "three";
import { Ship, Clock60, dt, integrate, gravity } from "./SpacePhysics";
import { tow } from "./TetherPhysics";
import { cycle, shadow, sun } from "./SolarFlareSystem";
import { AudioFX } from "./ProceduralAudio";
import { post, sky } from "./ShaderVFX";
import { tug, asteroid, station, salvage } from "./Models";
const V = T.Vector3,
  $ = (id: string) => document.getElementById(id)!;
const renderer = new T.WebGLRenderer({
  canvas: $("space"),
  powerPreference: "high-performance",
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const gl = renderer.getContext(),
  info = gl.getExtension("WEBGL_debug_renderer_info");
const software =
  !!info &&
  /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
if (software) renderer.shadowMap.type = T.BasicShadowMap;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(55, 1, 0.15, 1600),
  draw = post(renderer);
const dome = sky(renderer, scene, software),
  craft = tug(),
  bay = station(),
  wreck = station(true);
scene.add(
  craft.root,
  bay,
  wreck,
  new T.HemisphereLight(0xc3ddff, 0x6666b5, 1.55),
);
bay.position.set(0, 0, -74);
wreck.position.set(-67, 22, -125);
wreck.scale.setScalar(2.3);
wreck.rotation.set(0.3, -0.65, 0.8);
const key = new T.DirectionalLight(0xffe5c7, 3.3);
key.castShadow = true;
Object.assign(key.shadow.camera, {
  left: -90,
  right: 90,
  top: 90,
  bottom: -90,
  far: 420,
});
key.shadow.camera.updateProjectionMatrix();
key.shadow.mapSize.set(software ? 512 : 1024, software ? 512 : 1024);
key.shadow.normalBias = 0.08;
const rim = new T.DirectionalLight(0x82beff, 2.15);
rim.position.set(-2, 1, 2);
scene.add(key, key.target, rim);
const rocks = [
  [-24, 11, -32, 9],
  [30, -6, -48, 13],
  [-40, -17, -83, 15],
  [36, 19, -111, 16],
  [-14, 26, -139, 11],
  [59, 4, 4, 17],
  [-31, -4, 34, 14],
  [8, -32, 8, 12],
  [4, 9, 68, 21],
  [-86, 14, -9, 25],
  [81, -21, -75, 17],
  [-10, -48, -122, 20],
].map(([x, y, z, r]) => {
  const mesh = asteroid(r, software ? 8 : 14);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  mesh.updateMatrixWorld();
  return {
    p: mesh.position,
    r,
    mesh,
    origin: mesh.position.clone(),
    velocity: new V(),
  };
});
const debris: T.Mesh[] = [];
const blockers = rocks.map((a) => a.mesh);
for (let i = 0; i < (software ? 65 : 155); i++) {
  const mesh = asteroid(0.5 + Math.random() ** 3 * 9, 2);
  mesh.position.randomDirection().multiplyScalar(170 + Math.random() * 140);
  mesh.castShadow = false;
  debris.push(mesh);
  scene.add(mesh);
}
const types = ["CRATE", "ESCAPE POD", "FUSION CORE"],
  values = [100, 250, 500];
const loads = [
  [0, 0, 0, -26],
  [1, -18, -5, -57],
  [2, 20, 10, -68],
  [0, 9, 5, -101],
  [1, -12, 14, -93],
  [2, -8, -12, -41],
  [0, 30, -8, -78],
  [1, 12, -9, -15],
  [2, -28, 5, -109],
].map(([kind, x, y, z]) => {
  const mesh = salvage(kind);
  scene.add(mesh);
  return {
    kind,
    mesh,
    p: mesh.position,
    v: new V(),
    origin: new V(x, y, z),
    mass: [1, 1.5, 2.5][kind],
    heat: 0,
    alive: true,
    drifting: false,
  };
});
const threats = new Threats(),
  chain = new Chain();
scene.add(threats.root);
let config = rules(1, 1),
  sectorTime = 0,
  banked = 0,
  boosting = false;
function moveCover() {
  rocks.forEach((rock, i) => {
    const next = orbit(
      rock.origin,
      i,
      sectorTime,
      config.drift,
      config.sector,
      1.55 * rock.r,
    );
    rock.velocity.copy(next).sub(rock.p).multiplyScalar(60);
    rock.p.copy(next);
    rock.mesh.rotation.set(i + sectorTime * 0.15, sectorTime * 0.23, i * 0.77);
    rock.mesh.updateMatrixWorld(true);
  });
}
function stolen(l: Load) {
  return threats.bots.some((d) => d.loot === l);
}
function replenish(l: Load, i: number) {
  l.p.copy(l.origin);
  if (config.sector > 1) {
    l.p
      .sub(bay.position)
      .applyAxisAngle(up, config.sector * 1.37)
      .add(bay.position);
    l.p.y += Math.cos(config.sector + i) * 8;
  }
  if (
    rocks.some((r) => r.p.distanceTo(l.p) < r.r + 4) ||
    l.p.distanceTo(bay.position) < 14
  ) {
    l.p
      .copy(bay.position)
      .add(new V(Math.sin(i * 2) * 19, 20 + i, Math.cos(i * 2) * 17));
  }
  l.v.setScalar(0);
  l.heat = 0;
  l.alive = true;
  l.drifting = false;
}
function startSector(n: number) {
  config = rules(n, Number(($("difficulty") as HTMLSelectElement).value));
  banked = sectorTime = alarm = 0;
  chain.reset();
  cargo = undefined;
  threats.reset(config);
  moveCover();
  loads.forEach(replenish);
  ship.p.setScalar(0);
  ship.v.setScalar(0);
  ship.spin.setScalar(0);
  ship.q.identity();
  ship.pid.forEach((p) => p.reset());
  covered = Number.isFinite(shadow(ship.p, blockers));
  if (n === 1) ship.assist = config.level !== 2;
  cam.position.set(0, 5, 14);
  cam.quaternion.identity();
  keys.clear();
  mouse.setScalar(0);
  notify(
    "SECTOR " +
      n +
      "  /  RECOVER " +
      config.quota +
      " LOADS  /  " +
      config.drones +
      " PIRATES",
  );
}
function emp() {
  if (ship.fuel < 10) {
    notify("EMP NEEDS 10% FUEL");
    return;
  }
  ship.fuel -= 10;
  used += 10;
  const count = pulse(
    ship.p,
    threats.bots,
    threats.incoming ? [{ p: threats.meteor.position, v: threats.v }] : [],
  );
  threats.wave(ship.p, 0);
  audio.tone(1400, 42, 0.64);
  notify("EMP  /  " + count + " CONTACTS  /  −10 FUEL");
}
function hazards() {
  moveCover();
  ship.v.addScaledVector(pull(ship.p, threats.wells, time), dt);
  if (threats.moveMeteor(sectorTime, dt, ship.p, ship.v, config.meteorPeriod)) {
    damage(15 * config.risk);
    notify("MICRO-METEOR IMPACT");
  }
  for (const d of threats.bots) {
    const event = d.tick(
      dt,
      sectorTime,
      ship.p,
      cargo,
      loads.filter((l) => l.kind === 2 && !stolen(l)),
      rocks,
      config.risk,
    );
    if (event === "cut") {
      threats.wave(d.p, 1);
      audio.tone(910, 54, 0.35);
      cargo = undefined;
      chain.reset();
      notify("PIRATE EMP  /  TETHER SEVERED");
    } else if (event === "stolen") notify("PIRATE ESCAPED WITH CORE");
  }
}
type Load = (typeof loads)[number];
const audio = new AudioFX(),
  clock = new Clock60(),
  keys = new Set<string>(),
  mouse = new V();
const ctx = ($("markers") as HTMLCanvasElement).getContext("2d")!;
let w = 0,
  h = 0,
  scale = software ? 0.8 : 1;
function resize() {
  w = innerWidth;
  h = innerHeight;
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  renderer.setSize(Math.round(w * scale), Math.round(h * scale), false);
  ctx.canvas.width = w;
  ctx.canvas.height = h;
}
resize();
window.onresize = resize;
let ship = new Ship(),
  mode = "menu",
  time = 0,
  hull = 100,
  points = 0,
  delivered = 0,
  mass = 0,
  used = 0,
  attempts = 0,
  shake = 0,
  alarm = 0,
  flash = 0,
  fps = 60,
  thrust = 0;
let rest = 7;
let cargo: Load | undefined,
  dev = false,
  overview = false,
  covered = false;
let history: number[][] = [];
const lines = Array.from({ length: 4 }, (_, i) => {
  const line = new T.Line(
    new T.BufferGeometry(),
    new T.LineBasicMaterial({
      color: [0x3affef, 0xffac50, 0x8d7aff, 0x68ffff][i],
      depthTest: false,
      transparent: true,
    }),
  );
  line.frustumCulled = false;
  line.renderOrder = 10;
  scene.add(line);
  return line;
});
const beam = new T.Mesh(
  new T.CylinderGeometry(1, 1, 1, 10),
  new T.MeshBasicMaterial({ color: new T.Color(0.3, 3, 5) }),
);
scene.add(beam);
const up = new V(0, 1, 0);
function hardpoint() {
  return new V(0, -2.3, 1.5).applyQuaternion(ship.q).add(ship.p);
}
function forward() {
  return new V(0, 0, -1).applyQuaternion(ship.q);
}
function target() {
  let best = 0.83,
    choice: Load | undefined;
  for (const l of loads) {
    if (!l.alive || stolen(l)) continue;
    const delta = l.p.clone().sub(ship.p),
      d = delta.length(),
      aim = delta.normalize().dot(forward());
    if (d <= 40 && (aim > best || d < 5)) {
      const ray = new T.Raycaster(ship.p, delta, 0, d);
      if (!ray.intersectObjects(blockers, false).length) {
        choice = l;
        best = aim;
      }
    }
  }
  return choice;
}
function notify(msg: string) {
  $("notice").textContent = msg;
  flash = time + 2;
}
function grapple() {
  if (cargo) {
    chain.reset();
    cargo = undefined;
    audio.tone(550, 130);
    notify("TETHER RELEASED");
    return;
  }
  cargo = target();
  if (!cargo) {
    notify("AIM AT SALVAGE WITHIN 40 M");
    audio.tone(130, 80);
    return;
  }
  rest = Math.max(7, cargo.p.distanceTo(ship.p));
  attempts++;
  cargo.drifting = true;
  audio.tone(200, 980);
  notify("MAGNETIC LOCK  /  " + types[cargo.kind]);
}
function display(next: string) {
  mode = next;
  keys.clear();
  mouse.setScalar(0);
  audio.thrust(0);
  $("menu").hidden = mode !== "menu";
  $("hud").hidden = mode !== "play";
  $("modal").hidden = ["menu", "play"].includes(mode);
  $("manual").hidden = mode === "end";
  $("result").hidden = mode !== "end";
  $("title").textContent = mode === "pause" ? "Flight paused" : "Flight manual";
  $("back").textContent =
    mode === "pause"
      ? "Resume flight"
      : mode === "end"
        ? "Fly again"
        : "Launch mission";
  $("home").hidden = false;
  $("retire").hidden = mode !== "pause";
}
function launch() {
  ship = new Ship();
  shipHeat = 0;
  hull = 100;
  time =
    points =
    delivered =
    mass =
    used =
    attempts =
    shake =
    alarm =
    flash =
    thrust =
      0;
  history = [];
  cargo = undefined;
  overview = dev = false;
  audio.start();
  audio.tone(160, 480, 0.45);
  display("play");
  cam.position.set(0, 5, 14);
  cam.quaternion.identity();
  startSector(1);
}
$("retire").onclick = () => finish("Run complete");
$("launch").onclick = launch;
$("guide").onclick = () => display("guide");
$("back").onclick = () => (mode === "pause" ? display("play") : launch());
$("home").onclick = () => display("menu");
$("computer").onclick = () => {
  dev = !dev;
  $("computer").blur();
};
window.onkeydown = (e) => {
  const k = e.code;
  if (
    ["Tab", "F1", "Space", "ArrowUp", "ArrowDown"].includes(k) &&
    mode === "play"
  )
    e.preventDefault();
  if (e.repeat) return;
  if (k === "Escape") {
    display(mode === "pause" ? "play" : mode === "play" ? "pause" : "menu");
    return;
  }
  if (mode !== "play") return;
  keys.add(k);
  if (k === "KeyE") emp();
  if (k === "KeyF") {
    ship.assist = !ship.assist;
    audio.tone(320, ship.assist ? 640 : 160);
  }
  if (k === "KeyC") overview = !overview;
  if (k === "KeyH" || k === "F1" || k === "Tab") dev = !dev;
  if (k === "Space") grapple();
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  if (mode === "play") display("pause");
};
renderer.domElement.onmousedown = (e) => {
  if (mode === "play" && e.button === 0) grapple();
};
window.oncontextmenu = (e) => e.preventDefault();
window.onmousemove = (e) => {
  if (mode === "play" && e.buttons === 2)
    mouse
      .add(new V(-e.movementY, -e.movementX, 0).multiplyScalar(0.16))
      .clampLength(0, 4);
};
function finish(title: string) {
  display("end");
  $("title").textContent = title;
  $("stats").innerHTML =
    `<h3>${points} PTS &nbsp; / &nbsp; ${delivered} DELIVERED</h3>Sector ${config.sector} · ${$("difficulty").querySelector("option:checked")?.textContent}<br>Salvage efficiency &nbsp; ${Math.round((delivered / Math.max(1, attempts)) * 100)}% &nbsp; (${attempts} locks)<br>Fuel per tonne &nbsp; ${mass ? (used / mass).toFixed(2) + " units" : "—"}<br>Flight time &nbsp; ${time.toFixed(1)} s`;
  const g = ($("graph") as HTMLCanvasElement).getContext("2d")!;
  g.fillStyle = "#040916";
  g.fillRect(0, 0, 920, 260);
  const max = history.reduce((m, a) => Math.max(m, ...a), 10);
  g.font = "20px monospace";
  g.fillStyle = "#87a1bc";
  for (let i = 0; i <= 4; i++) {
    g.fillText(((max * (4 - i)) / 4).toFixed(1), 8, 28 + i * 49);
    g.fillRect(76, 20 + i * 49, 830, 1);
  }
  g.fillText("0 s", 76, 248);
  g.fillText(time.toFixed(1) + " s", 780, 248);
  ["#70eaff", "#ff8647"].forEach((color, i) => {
    g.strokeStyle = color;
    g.lineWidth = 4;
    g.beginPath();
    history.forEach((p, j) =>
      g.lineTo(
        76 + (830 * j) / Math.max(1, history.length - 1),
        216 - (196 * p[i]) / max,
      ),
    );
    g.stroke();
  });
}
function damage(amount: number) {
  hull -= amount;
  shake = Math.max(shake, 0.55);
  audio.tone(112, 27, 0.32);
}
function step() {
  if (mode !== "play") return;
  const axis = (a: string, b: string) =>
    Number(keys.has(a)) - Number(keys.has(b));
  const input = new V(
    axis("KeyD", "KeyA"),
    axis("KeyR", "KeyV"),
    axis("KeyS", "KeyW"),
  );
  const turn = new V(
    axis("ArrowUp", "ArrowDown"),
    axis("ArrowLeft", "ArrowRight"),
    0,
  )
    .add(mouse)
    .clampLength(0, 1);
  mouse.multiplyScalar(0.84);
  const before = ship.fuel;
  ship.fly(input, turn);
  boosting =
    (keys.has("ShiftLeft") || keys.has("ShiftRight")) &&
    ship.fuel > 0 &&
    input.lengthSq() > 0;
  if (boosting) {
    ship.v.addScaledVector(
      input.clone().normalize().applyQuaternion(ship.q),
      32 * dt,
    );
    ship.fuel = Math.max(0, ship.fuel - 3 * dt);
  }
  sectorTime += dt;
  hazards();
  used += before - ship.fuel;
  thrust = Math.min(
    1,
    input.length() +
      ship.correction.length() * 0.05 +
      ship.torque.length() * 0.04,
  );
  time += dt;
  shake = Math.max(0, shake - dt * 1.4);
  if (cargo) {
    // Reel in from the lock distance and pull from the ventral hardpoint.
    rest = Math.max(7, rest - 10 * dt);
    tow({ p: hardpoint(), v: ship.v, mass: ship.mass }, cargo, dt, rest);
  }
  const impact = integrate(ship, 2.4, rocks);
  if (impact > 2) damage(impact * 1.65);
  const flare = cycle(sectorTime, config.interval);
  covered = Number.isFinite(shadow(ship.p, blockers));
  if (flare.warning && time >= alarm) {
    alarm = time + 0.99;
    audio.tone(880, 630, 0.39);
  }
  if (flare.active && !covered) {
    hull -= 36 * dt;
    shipHeat += 36 * dt;
    shake = Math.max(0.18, shake);
  } else shipHeat = Math.max(0, shipHeat - 12 * dt);
  for (const l of loads) {
    if (!l.alive || stolen(l)) continue;
    if (l.drifting) l.v.addScaledVector(pull(l.p, threats.wells, time), dt);
    const hit = l.drifting ? integrate(l, 1.45, rocks) : 0;
    const exposed = flare.active && !Number.isFinite(shadow(l.p, blockers));
    if (l.kind === 2)
      l.heat = Math.max(
        0,
        l.heat +
          dt *
            ((cargo === l && l.v.length() > 14 ? 23 : -13) +
              (exposed ? 19 : 0)),
      );
    if ((l.kind === 1 && (hit > 6 || exposed)) || l.heat >= 100) {
      l.alive = false;
      if (cargo === l) {
        cargo = undefined;
        chain.reset();
        notify("SALVAGE LOST");
        damage(l.kind === 2 ? 42 : 8);
      }
      continue;
    }
    if (l === cargo) {
      const normal = l.p.clone().sub(ship.p);
      if (normal.length() < 4.25) {
        normal.normalize();
        l.p.copy(ship.p).addScaledVector(normal, 4.25);
        const closing = Math.min(0, l.v.clone().sub(ship.v).dot(normal));
        const impulse = (-closing * 1.1) / (1 / l.mass + 1 / ship.mass);
        l.v.addScaledVector(normal, impulse / l.mass);
        ship.v.addScaledVector(normal, -impulse / ship.mass);
      }
    }
    if (l === cargo && l.p.distanceTo(bay.position) < 11.5) {
      delivered++;
      mass += l.mass;
      banked++;
      const { reward, bonus, multiplier } = chain.bank(
        time,
        values[l.kind],
        ship.assist,
      );
      points += reward;
      hull = Math.min(100, hull + 15);
      ship.fuel = Math.min(100, ship.fuel + 25);
      l.alive = false;
      cargo = undefined;
      audio.tone(440, 660);
      audio.tone(660, 990, 0.3, 0.16);
      notify(
        "DOCKED  +" +
          reward +
          " PTS  /  " +
          multiplier +
          "×  /  TIME +" +
          bonus,
      );
    }
  }
  if (Math.round(time * 60) % 10 === 0)
    history.push([ship.v.length(), ship.correction.length()]);
  if (time > flash) $("notice").textContent = "";
  if (hull <= 0 || shipHeat >= 100) finish("Hull lost");
  else if (banked >= config.quota) {
    audio.tone(350, 1250, 0.8);
    startSector(config.sector + 1);
  } else if (ship.fuel <= 0) finish("Fuel depleted");
  else if (ship.p.distanceTo(bay.position) > 380) finish("Signal lost");
  else if (
    loads.filter(
      (l) => l.alive && !stolen(l) && l.p.distanceTo(bay.position) < 320,
    ).length < Math.min(3, config.quota - banked)
  ) {
    // Keep late sectors playable after pirates escape or a flare destroys pods.
    const spare = loads.find(
      (l) =>
        l.kind === 0 &&
        l !== cargo &&
        (!l.alive || l.p.distanceTo(bay.position) > 320),
    );
    if (spare) replenish(spare, loads.indexOf(spare));
  }
}
let shipHeat = 0;
function hud() {
  ctx.clearRect(0, 0, w, h);
  const flare = cycle(sectorTime, config.interval),
    lock = target();
  const meter = (name: string, value: number) => {
    $(name + "p").textContent = Math.ceil(Math.max(0, value)) + "%";
    ($(name + "bar") as HTMLMeterElement).value = value;
  };
  meter("h", hull);
  meter("f", ship.fuel);
  $("speed").textContent = ship.v.length().toFixed(1) + " M/S";
  $("assist").textContent =
    "ASSIST " + (ship.assist ? "ON · 1×" : "OFF · 1.5×");
  $("score").textContent = String(points).padStart(6, "0") + " PTS";
  $("count").textContent =
    banked + " / " + config.quota + "  ·  SECTOR " + config.sector;
  $("combo").textContent = chain.active(time)
    ? "CHAIN " +
      chain.streak +
      "  ·  " +
      Math.ceil(25 - time + chain.last) +
      "s"
    : "";
  $("tools").textContent =
    (ship.fuel >= 10 ? "E  EMP −10" : "EMP EMPTY") +
    "  /  " +
    (boosting ? "BOOSTING" : "SHIFT BOOST");
  const jam = threats.bots.some((d) => d.charge > 0);
  const meteor =
    threats.incoming &&
    threats.meteor.position.distanceTo(ship.p) < 38 &&
    ship.p
      .clone()
      .sub(threats.meteor.position)
      .dot(threats.v.clone().sub(ship.v)) > 0;
  $("danger").textContent = jam
    ? "TETHER JAM  ·  E PULSE"
    : meteor
      ? "METEOR  ·  E PULSE"
      : pull(ship.p, threats.wells, time).length() > 4
        ? "GRAVITY WELL  ·  SHIFT + THRUST"
        : "";
  $("flare").textContent =
    (flare.active
      ? "FLARE  /  HEAT " + Math.floor(shipHeat) + "%"
      : "SOLAR FLARE  " + Math.ceil(flare.remaining) + " S") +
    (covered
      ? "  ·  IN SHADOW"
      : flare.warning || flare.active
        ? "  ·  TAKE COVER"
        : "");
  $("flare").style.color = covered
    ? "#75ffc5"
    : flare.active || flare.warning
      ? "#ff834b"
      : "#ffcb94";
  $("hint").textContent = cargo
    ? types[cargo.kind] +
      (cargo.kind === 2 ? " · HEAT " + Math.floor(cargo.heat) + "%" : "") +
      "  [SPACE] RELEASE"
    : lock
      ? "[SPACE] GRAPPLE " + types[lock.kind]
      : "AIM WITH ARROWS  /  ESC CONTROLS";
  if (ship.p.distanceTo(bay.position) > 300)
    $("hint").textContent = "RETURN TO BAY  /  SIGNAL LIMIT 380 M";
  const project = (p: T.Vector3) => p.clone().project(cam);
  const ret = project(ship.p.clone().addScaledVector(forward(), 34));
  ctx.strokeStyle = "#cffaff";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(
      ((ret.x + 1) * w) / 2,
      ((1 - ret.y) * h) / 2,
      17,
      i * 1.57 + 0.38,
      i * 1.57 + 1.19,
    );
    ctx.stroke();
  }
  function marker(
    p: T.Vector3,
    color: string,
    label: string,
    priority = false,
  ) {
    const v = project(p),
      behind = v.z > 1;
    let x = (v.x * w) / 2,
      y = (-v.y * h) / 2;
    if (behind) {
      x = -x;
      y = -y;
      if (Math.abs(x) + Math.abs(y) < 4) x = w;
    }
    const factor = Math.max(Math.abs(x) / (w * 0.46), Math.abs(y) / (h * 0.37));
    if (behind || factor > 1) {
      if (!priority) return;
      x /= factor || 1;
      y /= factor || 1;
    }
    x += w / 2;
    y += h / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.shadowColor = "black";
    ctx.shadowBlur = 4;
    ctx.beginPath();
    if (behind || factor > 1) {
      ctx.rotate(Math.atan2(y - h / 2, x - w / 2));
      ctx.moveTo(-7, -7);
      ctx.lineTo(4, 0);
      ctx.lineTo(-7, 7);
      ctx.stroke();
      ctx.rotate(-Math.atan2(y - h / 2, x - w / 2));
    } else {
      ctx.moveTo(-7, 0);
      ctx.lineTo(0, -7);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 7);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.font = "bold 12px monospace";
    ctx.textAlign = x < w * 0.13 ? "left" : x > w * 0.87 ? "right" : "center";
    ctx.fillText(
      label + " " + Math.round(ship.p.distanceTo(p)) + "m",
      0,
      priority ? -26 : 21,
    );
    ctx.restore();
  }
  const live = loads
    .filter((l) => l.alive && l !== cargo && !stolen(l))
    .sort((a, b) => a.p.distanceTo(ship.p) - b.p.distanceTo(ship.p));
  if (!cargo)
    live.forEach((l, i) =>
      marker(
        l.p,
        l === lock ? "#fff" : ["#ffbe69", "#71edff", "#ff7953"][l.kind],
        l === lock || i === 0 ? types[l.kind] : "",
        i === 0 || l === lock,
      ),
    );
  for (const d of threats.bots)
    marker(
      d.p,
      d.stunned > 0 ? "#55ffff" : "#ff5978",
      d.stunned > 0 ? "STUN" : d.loot ? "CORE THEFT" : d.state,
      d.charge > 0,
    );
  for (const well of threats.wells)
    marker(well, "#dc8aff", "WELL", well.distanceTo(ship.p) < 30);
  if (threats.incoming)
    marker(threats.meteor.position, "#ff954a", "METEOR", meteor);
  marker(bay.position, "#65ffac", "BAY", true);
  if (flare.remaining < 13 || flare.active) {
    const shelters = rocks
      .map((r) => r.p.clone().addScaledVector(sun, -r.r - 6))
      .sort((a, b) => a.distanceTo(ship.p) - b.distanceTo(ship.p));
    marker(shelters[0], "#64cfff", "COVER", true);
  }
  // Local horizontal radar with altitude ticks
  const radius = 48;
  ctx.save();
  ctx.translate(w - 105, h - 134);
  ctx.fillStyle = "#041126aa";
  ctx.strokeStyle = "#659ebc";
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "white";
  ctx.fillText("▲", -5, 4);
  for (const p of [...live.map((l) => l.p), bay.position]) {
    const d = p
      .clone()
      .sub(ship.p)
      .applyQuaternion(ship.q.clone().invert())
      .multiplyScalar(0.43)
      .clampLength(0, 46);
    ctx.fillStyle = p === bay.position ? "#43ff91" : "#ffbc70";
    ctx.fillRect(d.x - 2, d.z - 2, 4, 4);
    ctx.fillRect(d.x, d.z, 1, -d.y * 0.32);
  }
  ctx.restore();
  $("debug").hidden = !dev;
  if (dev) {
    const fmt = (n: number) => n.toFixed(2).padStart(6);
    $("debug").textContent = `FLIGHT COMPUTER  /  ${fps} FPS
SIM   60 Hz   |   ${overview ? "ORBITAL" : "CHASE"}
           X      Y      Z
ERR  ${ship.pid
      .slice(0, 3)
      .map((p) => fmt(p.last ?? 0))
      .join(" ")}
PID  ${ship.correction.toArray().map(fmt).join(" ")}
ROT  ${ship.torque.toArray().map(fmt).join(" ")}
SUN  ${covered ? "BLOCKED" : "CLEAR"}
CYAN velocity · PURPLE drift
RED seek · YELLOW avoidance
PINK gravity gradient
PULL ${pull(ship.p, threats.wells, time).length().toFixed(2)} m/s² · ${config.wells} wells
PIRATES ${config.drones} · ${threats.bots.filter((d) => d.stunned > 0).length} stunned`;
    const p = ship.p.clone(),
      v = ship.v.clone(),
      arc = [p.clone()];
    for (let i = 0; i < 50; i++) {
      v.addScaledVector(
        gravity(p, rocks).add(pull(p, threats.wells, time + i * 0.1)),
        0.1,
      );
      arc.push(p.addScaledVector(v, 0.1).clone());
    }
    const dist = shadow(ship.p, blockers);
    const paths = [
      [ship.p, ship.p.clone().addScaledVector(ship.v, 2)],
      [ship.p, ship.p.clone().addScaledVector(sun, Math.min(110, dist))],
      arc,
      [
        ship.p,
        ship.p
          .clone()
          .addScaledVector(
            ship.correction.clone().applyQuaternion(ship.q),
            1.6,
          ),
      ],
    ];
    paths.forEach((path, i) => {
      lines[i].visible = true;
      lines[i].geometry.setFromPoints(path);
    });
  }
}
let last = performance.now(),
  elapsed = 0,
  frames = 0,
  stamp = last;
function frame(now: number) {
  requestAnimationFrame(frame);
  const delta = Math.min(0.25, (now - last) / 1000);
  last = now;
  elapsed += delta;
  frames++;
  if (now - stamp >= 1000) {
    fps = Math.round((1000 * frames) / (now - stamp));
    frames = 0;
    stamp = now;
    if (fps < 46 && scale > 0.56 && mode === "play") {
      scale = Math.max(0.55, scale - 0.15);
      resize();
    }
  }
  if (mode === "pause" || mode === "end") return;
  const menu = mode !== "play";
  if (!menu) clock.advance(delta, step);
  const t = menu ? elapsed : time;
  lines.forEach((l) => (l.visible = false));
  craft.root.position.copy(ship.p);
  craft.root.quaternion.copy(ship.q);
  threats.root.visible = !menu;
  if (!menu) threats.draw(t, delta, dev);
  debris.forEach((m, i) => {
    m.rotation.x = t * 0.13 + i;
    m.rotation.z = t * 0.07 + i * 0.7;
  });
  wreck.rotation.x = 0.3 + Math.sin(t * 0.13) * 0.4;
  craft.animate(t, menu ? 0.5 : boosting ? 1.8 : thrust, !!cargo);
  bay.rotation.z = t * 0.08;
  wreck.rotation.z = 0.8 + t * 0.013;
  bay.visible = wreck.visible = !menu;
  loads.forEach((l) => {
    l.mesh.visible = !menu && l.alive;
    l.mesh.rotation.set(t * 0.17, t * 0.32, l.kind * 0.46);
    if (l.kind === 2)
      (
        l.mesh.children[2] as T.Mesh<T.BufferGeometry, T.ShaderMaterial>
      ).material.uniforms.t.value = t;
  });
  beam.visible = !!cargo && !menu;
  if (cargo && !menu) {
    const anchor = hardpoint(),
      d = cargo.p.clone().sub(anchor);
    beam.position.lerpVectors(anchor, cargo.p, 0.5);
    beam.scale.set(0.075, d.length(), 0.075);
    beam.quaternion.setFromUnitVectors(up, d.normalize());
  }
  if (menu) {
    craft.root.position.set(0, 0, 0);
    craft.root.rotation.set(0.08, 0.08 * Math.sin(t * 0.22), -0.16);
    cam.position.set(8, 5.6, 10);
    cam.lookAt(0, 0, 0);
    cam.fov = 49;
    cam.setViewOffset(w, h, -w * 0.232, 0, w, h);
  } else {
    cam.clearViewOffset();
    const lag = 1 - Math.exp(-delta * 9);
    const offset = overview ? new V(15, 26, 27) : new V(0, 5.2, 14);
    const dest = offset.applyQuaternion(ship.q).add(ship.p);
    cam.position.lerp(dest, lag);
    if (shake) cam.position.addScaledVector(new V().randomDirection(), shake);
    const tilt = new T.Quaternion().setFromAxisAngle(
      new V(1, 0, 0),
      overview ? -0.66 : -0.18,
    );
    const q = ship.q.clone();
    if (overview) q.multiply(new T.Quaternion().setFromAxisAngle(up, 0.48));
    cam.quaternion.slerp(q.multiply(tilt), lag);
    cam.fov = T.MathUtils.lerp(
      cam.fov,
      57 + Math.min(19, ship.v.length() * 0.59),
      lag,
    );
    audio.thrust(thrust);
  }
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  dome.position.copy(cam.position);
  key.target.position.copy(craft.root.position);
  key.position.copy(key.target.position).addScaledVector(sun, 200);
  const flare = cycle(sectorTime, config.interval);
  key.intensity = !menu && flare.active ? 7 : 3.3;
  if (!menu) hud();
  // Project core positions into the lens pass for localized heat shimmer.
  const cores = loads.filter((l) => l.kind === 2);
  cores.forEach((l, i) => {
    const p = l.p.clone().project(cam);
    const radius =
      !menu && l.alive && p.z < 1
        ? (2.3 * cam.projectionMatrix.elements[5]) /
          cam.position.distanceTo(l.p)
        : 0;
    draw.cores[i].set((p.x + 1) * 0.5, (p.y + 1) * 0.5, radius);
  });
  draw.clock.value = t;
  draw(scene, cam, !menu && flare.active ? flare.phase : -1, menu ? 0 : shake);
}
requestAnimationFrame(frame);
