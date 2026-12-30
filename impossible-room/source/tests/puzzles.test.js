import test from "node:test";
import assert from "node:assert/strict";
import { fresh, load, store, guide } from "../src/state.js";
import { mirrorAction } from "../src/mirror.js";
import { memoryAction } from "../src/memory.js";
import { gravityAction } from "../src/gravity.js";
function game(n) {
  const d = fresh(n);
  return {
    d,
    tell() {},
    sound() {},
    log() {},
    read() {},
    take(i) {
      d.bag.push(i);
    },
    shift(obj) {
      Object.assign(d, obj);
    },
    solve() {
      d.solved = true;
    },
  };
}
test("Wrong mirror order is recoverable", () => {
  let g = game(2);
  for (let i of [1, 0, 0, 1, 2, 0]) mirrorAction(g, "gem" + i);
  assert.equal(g.d.stage, 3);
});
test("Gravity and socket require a prism", () => {
  let g = game(3);
  gravityAction(g, "socket");
  assert.equal(g.d.solved, false);
  for (let id of ["wheel", "prism", "wheel", "socket"]) gravityAction(g, id);
  assert.equal(g.d.wall, false);
  assert.equal(g.d.solved, true);
});
test("The echo is required even when the player knows the answer", () => {
  for (let [n, sequence] of [
    [4, [2, 0, 1]],
    [5, [0, 2, 1]],
  ]) {
    let g = game(n);
    const enter = () => sequence.forEach((i) => memoryAction(g, "pin" + i));
    enter();
    assert.equal(g.d.solved, false);
    memoryAction(g, "record");
    g.d.elapsed = 2;
    memoryAction(g, "hold");
    assert.equal(g.d.track.at(-1)[0], 2);
    g.d.held = true;
    enter();
    assert.equal(g.d.solved, true);
  }
});
test("Final wheel stays locked until the correct reflected sequence", () => {
  let g = game(5);
  gravityAction(g, "wheel");
  assert.equal(g.d.wall, false);
  mirrorAction(g, "mirror");
  for (let i of [2, 1, 2]) mirrorAction(g, "gem" + i);
  gravityAction(g, "wheel");
  assert.equal(g.d.wall, false);
  mirrorAction(g, "mirror");
  gravityAction(g, "wheel");
  assert.equal(g.d.wall, true);
});
test("Save round trip, invalid JSON and impossible states", () => {
  let raw;
  global.localStorage = { getItem: () => raw, setItem: (_, v) => (raw = v) };
  for (let n = 1; n <= 5; n++) {
    let d = fresh(n);
    store("save", d);
    assert.equal(load("save").n, n);
    assert.equal(guide(d).length, 4);
  }
  raw = "{broken";
  assert.equal(load("save"), null);
  store("save", { ...fresh(5), wall: true });
  assert.equal(load("save"), null);
  store("save", { ...fresh(4), track: [[1]] });
  assert.equal(load("save"), null);
});

test("Wheel sound only plays for a successful turn", () => {
  const g = game(5),
    events = [];
  g.sound = (type) => events.push(type);
  gravityAction(g, "wheel");
  assert.deepEqual(events, []);
  g.d.stage = 3;
  gravityAction(g, "wheel");
  assert.deepEqual(events, ["wheel"]);
  assert.equal(g.d.wall, true);
});
test("The correct reflected path releases the lock once", () => {
  const g = game(2),
    events = [];
  g.d.mirror = true;
  g.sound = (type) => events.push(type);
  for (const id of ["gem1", "gem2", "gem0", "gem0"]) mirrorAction(g, id);
  assert.deepEqual(events, ["solve"]);
});
