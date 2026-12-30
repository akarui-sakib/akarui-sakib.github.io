import { mirrors, mirrorAction } from "./mirror.js";
import { gravity, gravityAction } from "./gravity.js";
import { memory, memoryAction } from "./memory.js";
import { finale, finaleAction } from "./finale.js";
const rooms = [null, bedroom, mirrors, gravity, memory, finale];
const actions = [
  null,
  bedroomAction,
  mirrorAction,
  gravityAction,
  memoryAction,
  finaleAction,
];
import * as T from "three";
import { studio, dispose } from "./studio.js";
import { bedroom, bedroomAction } from "./bedroom.js";
import { names, items, fresh, load, store, guide, defaults } from "./state.js";
import { sound, audio, recorder } from "./sound.js";
const $ = (id) => document.getElementById(id),
  ui = $("ui"),
  hud = $("hud");
const renderer = new T.WebGLRenderer({ antialias: true }),
  canvas = renderer.domElement,
  camera = new T.PerspectiveCamera(65, 1, 0.04, 65),
  ray = new T.Raycaster();
document.body.prepend(canvas);
camera.rotation.order = "YXZ";
ray.far = 3.15;
let settings = load("settings") || defaults,
  d,
  scene,
  s,
  mode = "home",
  focus,
  keys = {},
  time = 0,
  last = 0,
  step = 0,
  jump = 0,
  vy = 0,
  saveAt = 0,
  notice,
  back,
  menu = true;
function configureShadows() {
  const size = [256, 512, 1024][settings.Quality];
  scene?.traverse((o) => {
    if (!o.shadow || !o.castShadow || o.shadow.mapSize.x === size) return;
    o.shadow.map?.dispose();
    o.shadow.map = null;
    o.shadow.mapSize.set(size, size);
  });
}
function resize() {
  configureShadows();
  renderer.setPixelRatio(
    [0.65, 1, Math.min(1.6, devicePixelRatio)][settings.Quality],
  );
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
resize();
onresize = resize;
function build(state) {
  if (scene) {
    scene.userData.target?.dispose();
    dispose(scene);
  }
  d = state;
  scene = new T.Scene();
  renderer.shadowMap.needsUpdate = true;
  s = studio(scene, d, act);
  s.menu = menu;
  rooms[d.n](s, d, renderer, scene);
  configureShadows();
  renderer.shadowMap.needsUpdate = true;
  jump = vy = 0;
  focus = null;
  time = 0;
  update();
}
function save() {
  if (!menu && !store("save", d))
    tell("Storage unavailable. Keep this tab open.");
}
function update() {
  $("mission").innerHTML =
    "<small>0" + d.n + "　 /　 " + names[d.n] + "</small><br>" + guide(d)[0];
}
function log(line) {
  if (!d.journal.includes(line)) d.journal.push(line);
}
function tell(line) {
  $("notice").textContent = line;
  clearTimeout(notice);
  notice = setTimeout(() => ($("notice").textContent = ""), 3700);
}
function read(title, line) {
  log(title + " — " + line);
  sound("read");
  panel(title, line);
}
function solve() {
  d.solved = true;
  sound("solve");
  log("The door unlocked.");
  tell("◆　Puzzle solved　·　Door unlocked");
  update();
}
function take(item) {
  if (!d.bag.includes(item)) d.bag.push(item);
  log("Collected " + item);
}
function transition(fn) {
  mode = "transition";
  keys = {};
  $("fade").style.opacity = 1;
  setTimeout(() => {
    sound("flip");
    fn();
    $("fade").style.opacity = 0;
    if (mode === "transition") mode = "play";
    save();
  }, 580);
}
function sunrise() {
  const c = document.createElement("canvas");
  c.width = 1400;
  c.height = 850;
  const brush = c.getContext("2d"),
    sky = brush.createLinearGradient(0, 0, 0, 850);
  ["#314366", "#db8874", "#ffda91", "#321e31"].forEach((color, i) =>
    sky.addColorStop([0, 0.38, 0.55, 1][i], color),
  );
  brush.fillStyle = sky;
  brush.fillRect(0, 0, 1400, 850);
  brush.fillStyle = "#fff7c4";
  brush.shadowColor = "#ffecb1";
  brush.shadowBlur = 85;
  brush.beginPath();
  brush.arc(1030, 390, 85, 0, 7);
  brush.fill();
  brush.shadowBlur = 0;
  ["#c3775c", "#804956", "#513048", "#231c2a", "#111423"].forEach(
    (color, i) => {
      brush.fillStyle = color;
      for (let x = 0; x < 1400; x++) {
        const y =
          450 +
          i * 65 +
          Math.sin(x * 0.009 + 2 * i) * 56 +
          Math.sin(x * 0.018 + i) * 13 +
          Math.random() * 4;
        brush.fillRect(x, y, 1, 900);
        if (i > 1 && Math.random() < 0.04) {
          let h = 18 + Math.random() * i * 22;
          for (let j = 0; j < h; j++)
            brush.fillRect(x - 0.18 * j, y - h + j, j * 0.36, 2);
        }
      }
    },
  );
  ui.style.background = "center / cover url(" + c.toDataURL() + ")";
  ui.className = "ending";
}

function ending() {
  d.done = true;
  save();
  panel(
    "03:00   /   Awake",
    "Morning light slips under the bedroom door. On the desk lies the notebook, open to a page in your handwriting.\n\n“I built these rooms to keep the last night we spent together. Every night I wound the clock back. Every morning I forgot why.”\n\nThis time, you let the minute hand move. The chair beside you is empty. Outside, the first train of the morning rattles past. You close the book and step into the light.",
    [
      ["Play again", restart],
      ["Main menu", home],
    ],
  );
  sunrise();
}
function restart() {
  menu = false;
  build(fresh(1));
  resume();
  save();
}
function shift(change, line) {
  transition(() => {
    const a = { ...d, ...change, x: 0, z: 3.78, yaw: 0, pitch: 0, open: false };
    build(a);
    if (a.n === 3 && a.wall) s.drop();
    if (a.n === 2 && !a.mirror && a.stage === 3) solve();
    else {
      log(line);
      tell(line);
    }
  });
}
function act(id) {
  if (mode !== "play") return;
  if ((id === "prism" && !d.wall) || (id === "socket" && d.wall)) {
    tell("Approach from the other floor.");
    return;
  }
  if (d.n === 5 && !d.wall && ["past", "record", "hold"].includes(id)) {
    tell("Stand on that wall to use its mechanisms.");
    return;
  }
  if (d.n === 5 && d.wall && id === "wheel" && d.recording) {
    tell("Finish your recording at PAST first.");
    return;
  }
  if (d.solved && id !== "door" && id !== "wheel") {
    tell("The exit is open.");
    return;
  }
  renderer.shadowMap.needsUpdate = true;
  s.motionUntil = time + 1.2;
  sound("click");
  if (id === "door" && d.solved && !d.wall && !d.mirror) {
    sound("open");
    d.open = true;
    mode = "opening";
    setTimeout(
      () =>
        transition(() => {
          if (d.n === 5) {
            ending();
            return;
          }
          let next = fresh(d.n + 1);
          next.bag = d.bag;
          next.journal = [...d.journal, ...next.journal];
          build(next);
          tell(names[d.n]);
        }),
      850,
    );
    return;
  }
  const g = {
    d,
    shift: (change, line) => {
      if (id !== "wheel") return shift(change, line);
      mode = "opening";
      keys = {};
      s.turning = true;
      setTimeout(() => shift(change, line), 550);
    },
    read,
    tell,
    take,
    solve,
    log,
    sound,
    loop: () => {
      sound("open");
      mode = "opening";
      setTimeout(
        () =>
          transition(() => {
            Object.assign(d, { x: 0, z: 2.9, pitch: 0, yaw: 0, open: false });
          }),
        550,
      );
    },
  };
  if (id === "door" && (d.wall || d.mirror)) {
    tell("Return to the waking floor.");
    return;
  }
  actions[d.n](g, id);
  update();
  save();
}
function screen(name, home = false) {
  ui.removeAttribute("style");
  recorder(false);
  mode = name;
  keys = {};
  hud.hidden = true;
  ui.replaceChildren();
  ui.className = home ? "home" : "";
  if (document.pointerLockElement) document.exitPointerLock();
  const el = document.createElement(home ? "article" : "section");
  ui.append(el);
  return el;
}
function button(el, text, fn, hot = false) {
  let b = document.createElement("button");
  b.textContent = text;
  b.setAttribute("aria-label", text);
  b.onclick = () => {
    audio(settings);
    sound("click");
    fn();
  };
  if (hot) b.className = "primary";
  el.append(b);
}
function panel(title, line, buttons = [["Return", resume]], name = "panel") {
  let el = screen(name);
  el.innerHTML =
    "<small>◇　 Escape the impossible room</small><h2></h2><p></p>";
  el.querySelector("h2").textContent = title;
  el.querySelector("p").textContent = line;
  buttons.forEach(([txt, fn], i) => button(el, txt, fn, !i));
  back = buttons.at(-1)[1];
  return el;
}
function resume() {
  ui.removeAttribute("style");
  ui.replaceChildren();
  mode = "play";
  recorder(!!d.recording);
  hud.hidden = false;
  canvas.requestPointerLock?.()?.catch(() => tell("Drag to look around."));
}
function pause() {
  save();
  panel(
    "Paused",
    "Progress saves automatically.",
    [
      ["Resume", resume],
      ["Settings", options],
      [
        "Restart room",
        () => {
          let a = fresh(d.n);
          a.bag = d.bag.filter(
            (i) => d.n > 1 && (i !== "Sky prism" || d.n > 3),
          );
          a.journal = d.journal;
          build(a);
          save();
          resume();
        },
      ],
      ["Main menu", home],
    ],
    "pause",
  );
  back = resume;
}
function options() {
  const exit = menu ? home : pause;
  let el = panel("Settings", "", [
    [
      "Toggle fullscreen",
      () =>
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement
              .requestFullscreen()
              .catch(
                () =>
                  (el.querySelector("p").textContent =
                    "Fullscreen blocked by browser."),
              ),
    ],
    ["Back", exit],
  ]);
  for (let k of Object.keys(defaults)) {
    let label = document.createElement("label"),
      input = document.createElement("input");
    input.type = "range";
    input.max = k === "Quality" ? 2 : 100;
    input.value = settings[k];
    const show = () =>
      (label.firstChild.textContent =
        k +
        " · " +
        (k === "Quality"
          ? ["Low", "Medium", "High"][settings[k]]
          : settings[k]));
    label.append("", input);
    show();
    input.onclick = () => sound("click");
    input.oninput = () => {
      settings[k] = +input.value;
      show();
      store("settings", settings);
      audio(settings);
      if (k === "Quality") resize();
    };
    el.insertBefore(label, el.querySelector("button"));
  }
}
function home() {
  menu = true;
  build(fresh(1));
  let el = screen("home", true);
  el.innerHTML =
    "<h1><span>ESCAPE THE</span>IMPOSSIBLE<br>ROOM</h1>";
  let saved = load("save");
  const start = (a) => {
    menu = false;
    build(a);
    resume();
    tell(names[d.n]);
    save();
  };
  if (saved && !saved.done) button(el, "Continue", () => start(saved), true);
  button(
    el,
    "Play",
    () =>
      saved && !saved.done
        ? panel("Start over?", "This replaces your saved game.", [
            ["New game", () => start(fresh(1))],
            ["Back", home],
          ])
        : start(fresh(1)),
    !saved || saved.done,
  );
  button(el, "Settings", options);
  button(el, "How to play", () => {
    const card = panel(
      "How to play",
      "Progress saves automatically in this browser.",
      [["Back", home]],
    );
    card.className = "help";
    const grid = document.createElement("div");
    for (const [key, label] of [
      ["W A S D", "Move"],
      ["Shift", "Sprint"],
      ["Mouse", "Click to look freely or drag to look"],
      ["Space", "Jump in Room III"],
      ["E", "Use the object in your sights"],
      ["Tab", "Inspect items"],
      ["J", "Read journal"],
      ["H", "Get a hint"],
      ["Esc", "Pause"],
    ]) {
      const row = document.createElement("div");
      row.innerHTML = "<kbd>" + key + "</kbd><span>" + label + "</span>";
      grid.append(row);
    }
    card.querySelector("p").before(grid);
  });
}
function inventory() {
  panel(
    "Inventory",
    d.bag.length
      ? "Select an item to inspect it. Items are used at their matching mechanisms."
      : "Your pockets are empty.",
    [
      ...d.bag.map((i) => [
        "⚿　" + i,
        () =>
          panel(i, items[i], [
            ["Inventory", inventory],
            ["Close", resume],
          ]),
      ]),
      ["Close", resume],
    ],
    "Tab",
  );
}
function hint() {
  let line = guide(d)[1 + (d.hint % 3)];
  log("Hint · " + line);
  panel(
    ["Observation", "Direction", "Strong hint"][d.hint % 3],
    line,
    [
      ["Next hint", hint],
      ["Close", resume],
    ],
    "KeyH",
  );
  d.hint++;
  save();
}
onkeydown = (e) => {
  let k = e.code;
  if (k === "Tab") e.preventDefault();
  if (e.repeat) return;
  if (mode === "play") {
    keys[k] = true;
    if (k === "KeyE") focus?.run();
    if (k === "Space" && d.n === 3 && jump === 0) vy = 3.4;
    if (k === "Escape") pause();
    if (k === "Tab") inventory();
    if (k === "KeyJ")
      panel(
        "Journal",
        [...d.journal].reverse().join("\n\n"),
        [["Close", resume]],
        k,
      );
    if (k === "KeyH") hint();
  } else if (mode === "KeyH" && k === "KeyH") hint();
  else if (
    !["home", "opening", "transition"].includes(mode) &&
    (k === "Escape" || k === mode)
  )
    back();
};
onkeyup = (e) => (keys[e.code] = false);
canvas.onclick = () => {
  sound("click");
  if (mode === "play" && !document.pointerLockElement) resume();
};
onmousemove = (e) => {
  if (mode === "play" && (document.pointerLockElement || e.buttons === 1)) {
    let scale = 0.00045 + settings.Sensitivity * 0.000033;
    d.yaw -= e.movementX * scale;
    d.pitch = T.MathUtils.clamp(d.pitch - e.movementY * scale, -1.48, 1.48);
  }
};
document.onpointerlockchange = () => {
  if (!document.pointerLockElement && mode === "play") pause();
};
onblur = () => {
  if (mode === "play") pause();
};
onpagehide = save;
function blocked(x, z) {
  if (Math.abs(x) > 3.73 || Math.abs(z) > 4.73) return true;
  return s.solids.some((m) => {
    if (!m.visible) return false;
    const b = new T.Box3().setFromObject(m);
    return (
      b.min.y < 1.76 &&
      b.max.y > 0.08 &&
      x > b.min.x - 0.23 &&
      x < b.max.x + 0.23 &&
      z > b.min.z - 0.23 &&
      z < b.max.z + 0.23
    );
  });
}
function move(dt) {
  let dx = +!!keys.KeyD - +!!keys.KeyA,
    dz = +!!keys.KeyS - +!!keys.KeyW;
  let v = new T.Vector3(dx, 0, dz)
    .normalize()
    .applyAxisAngle(new T.Vector3(0, 1, 0), d.yaw)
    .multiplyScalar(dt * (keys.ShiftLeft ? 4.5 : 2.55));
  if (v.lengthSq()) {
    if (!blocked(d.x + v.x, d.z)) d.x += v.x;
    if (!blocked(d.x, d.z + v.z)) d.z += v.z;
    step += v.length();
    if (step > 0.94) {
      step = 0;
      sound("step");
    }
  }
  vy -= 10 * dt;
  jump = Math.max(0, jump + dt * vy);
  if (!jump) vy = 0;
  camera.position.set(d.x, 1.61 + jump, d.z);
  camera.rotation.set(d.pitch, d.yaw, 0);
}
function aim() {
  camera.updateMatrixWorld();
  ray.setFromCamera({ x: 0, y: 0 }, camera);
  focus = null;
  for (let { object: m } of ray.intersectObject(s.root)) {
    if (!m.isMesh || m.userData.passThrough) continue;
    let target,
      visible = true;
    while (m) {
      if (!m.visible) visible = false;
      if (!target && m.userData.id) target = m.userData;
      m = m.parent;
    }
    if (visible) {
      focus = target;
      break;
    }
  }
  $("prompt").textContent = focus ? "E　·　" + focus.label : "";
  $("aim").className = focus ? "active" : "";
}
function frame(ms) {
  let dt = Math.min(0.08, (ms - last) / 1000);
  last = ms;
  if (menu) {
    time += dt;
    camera.position.set(-0.65 + 0.16 * Math.sin(time * 0.21), 1.53, 1.95);
    camera.lookAt(0.02, 1.49, -4);
  } else if (["play", "opening"].includes(mode)) {
    let prev = time;
    time += dt;
    if (d.n === 1 && Math.floor(time) !== Math.floor(prev)) sound("tick");
    move(dt);
    if (ms > saveAt && mode === "play") {
      saveAt = ms + 1800;
      save();
    }
  } else {
    requestAnimationFrame(frame);
    return;
  }
  if (
    mode === "opening" ||
    (time < 3 && d.wall) ||
    time < s.motionUntil ||
    ms - (s.shadowTime || 0) > [1000, 350, 100][settings.Quality]
  ) {
    renderer.shadowMap.needsUpdate = true;
    s.shadowTime = ms;
  }
  s.ticks.forEach((f) => f(time, dt));
  recorder(mode === "play" && !!d.recording);
  if (d.feedback) {
    tell(d.feedback);
    delete d.feedback;
    update();
  }
  const keysLine = d.recording
    ? "● Recording　" + Math.ceil(30 - d.elapsed) + " s"
    : d.held
      ? "◆ PAST held　" + Math.ceil(d.track.at(-1)[0] + 15 - d.playhead) + " s"
      : "Tab · Items　 J · Journal　 H · Hint　 Esc · Pause";
  if ($("keys").textContent !== keysLine) $("keys").textContent = keysLine;
  renderer.render(scene, camera);
  if (mode === "play") aim();
  requestAnimationFrame(frame);
}
import { fonts } from "./fonts.js";
fonts.finally(() => {
  home();
  requestAnimationFrame(frame);
});
