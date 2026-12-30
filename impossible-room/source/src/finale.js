import { mirrors, mirrorAction } from "./mirror.js";
import { gravity, gravityAction } from "./gravity.js";
import { memory, memoryAction } from "./memory.js";
import { solar } from "./sun.js";
export function finale(s, d) {
  s.shell(0x331c35, 8);
  s.door();
  solar(s);
  mirrors(s, d);
  gravity(s, d);
  memory(s, d);
}
export function finaleAction(g, id) {
  if (id === "wheel") gravityAction(g, id);
  else if (g.d.wall) memoryAction(g, id);
  else if (id === "door")
    g.tell("A mark in the glass. A sideways path. Two hands.");
  else mirrorAction(g, id);
}
