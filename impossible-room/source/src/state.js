export const names = [
  "",
  "The Room That Lies",
  "The Reflection",
  "Gravity Has No Rules",
  "The Forgotten Room",
  "The Final Lie",
];
export const items = {
  "Winding key": "A small brass key engraved with the word WAKE.",
};
export const fresh = (n) => ({
  n,
  x: 0,
  z: 2.9,
  yaw: 0,
  pitch: 0,
  turn: 2,
  hour: 12,
  solved: false,
  hint: 0,
  journal: [names[n]],
  bag: [],
  mirror: false,
  wall: false,
  stage: 0,
  track: [],
  done: false,
});
export const defaults = {
  Master: 65,
  Music: 35,
  Effects: 75,
  Sensitivity: 50,
  Quality: 1,
};
export function store(key, v) {
  try {
    localStorage.setItem("eti-" + key, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}
export function load(key) {
  try {
    let a = JSON.parse(localStorage.getItem("eti-" + key));
    if (key === "settings")
      return Object.keys(defaults).every(
        (k) =>
          Number.isFinite(a[k]) &&
          a[k] >= 0 &&
          a[k] <= (k === "Quality" ? 2 : 100),
      )
        ? a
        : null;
    if (
      !Number.isInteger(a.n) ||
      !names[a.n] ||
      Object.entries(fresh(a.n)).some(
        ([k, v]) =>
          typeof a[k] !== typeof v ||
          (typeof v === "number" && !Number.isFinite(a[k])),
      )
    )
      return null;
    if (
      !Array.isArray(a.track) ||
      !Array.isArray(a.bag) ||
      !Array.isArray(a.journal) ||
      !Number.isInteger(a.hint) ||
      a.hint < 0 ||
      Math.abs(a.pitch) > 1.5 ||
      !Number.isInteger(a.turn) ||
      !Number.isInteger(a.hour) ||
      a.hour % 3 !== 0 ||
      a.stage > 3
    )
      return null;
    if (
      (a.wall && ![3, 5].includes(a.n)) ||
      (a.mirror && ![2, 5].includes(a.n)) ||
      (a.wall && a.mirror) ||
      (a.n === 5 && a.wall && a.stage !== 3)
    )
      return null;
    if (
      (a.recording &&
        (!Number.isFinite(a.elapsed) || a.elapsed > 30 || a.elapsed < 0)) ||
      (a.playhead != null && !Number.isFinite(a.playhead))
    )
      return null;
    if (a.slot != null && ![0, 1, 2].includes(a.slot)) return null;
    a.open = false;
    if (
      Math.abs(a.x) > 3.8 ||
      Math.abs(a.z) > 4.8 ||
      !a.bag.every((i) => Object.hasOwn(items, i)) ||
      !a.journal.every((i) => typeof i === "string") ||
      !a.track.every(
        (v) => Array.isArray(v) && v.length === 4 && v.every(Number.isFinite),
      ) ||
      a.track.length > 400 ||
      ![0, 1, 2, 3, 4].includes(a.stage)
    )
      return null;
    return a;
  } catch {
    return null;
  }
}
export function guide(d) {
  if (d.solved && d.wall)
    return [
      "Turn the wheel to return",
      "Find the wheel.",
      "Follow the gold light.",
      "Use the floor wheel, then the exit.",
    ];
  if (d.solved)
    return [
      "Leave through the lit door",
      "Look for a turquoise light.",
      "Return to the numbered door.",
      "Face the door and press E.",
    ];
  if (d.n > 1) return next(d);
  if (d.turn % 4 === 1 && d.hour % 12 === 3)
    return [
      "Take the key from the clock",
      "The pendulum shines.",
      "Look below the clock face.",
      "Aim at the gold key and press E.",
    ];
  return [
    "Find the truth in the bedroom",
    "Check the walls beside the exit.",
    "Compare the painted chair and clock.",
    "Turn the chair toward the right wall, then set three on the clock. Take the key.",
  ];
}
items["Sky prism"] =
  "A slice of morning light. Fits the diamond beside the third door.";
function next(d) {
  if (d.n === 2 || (d.n === 5 && (d.stage < 3 || d.mirror)))
    return [
      d.stage === 3
        ? "Return through the glass"
        : d.mirror
          ? "Move the light in sequence"
          : "Find a path through the glass",
      "The central inscription changes across the glass.",
      "Press E at a mirror, then examine the three names on the columns.",
      d.n === 5
        ? "In the glass, press Moon, Star, Moon. Then cross back."
        : "In the glass, press Star, Moon, Sun. Then cross back.",
    ];
  if (d.n === 3)
    return [
      d.wall
        ? "Recover the prism and return"
        : d.bag.includes("Sky prism")
          ? "Fill the diamond socket"
          : "Discover a sideways path",
      "Look for a brass wheel.",
      "The right wall has its own floor and gate.",
      "Turn the wheel, collect the glowing prism behind the bars, turn back and use the diamond by the door.",
    ];
  return [
    d.n === 5 && !d.wall
      ? "Find a sideways path"
      : d.recording
        ? "Recording · Activate PAST"
        : d.track.length
          ? "Read the memory and operate PRESENT"
          : "Record a second pair of hands",
    "Two moments must overlap.",
    "Use RECORD, then touch PAST. Watch the wall behind the switches.",
    d.n === 5
      ? "Use the wheel. Record a walk to PAST. While the echo holds it, reverse the glowing numerals at PRESENT."
      : "Record a walk to PAST. Enter the glowing numerals at PRESENT while your echo holds PAST.",
  ];
}
