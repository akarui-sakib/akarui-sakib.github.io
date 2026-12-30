let ctx, master, music, fx;
export function audio(s) {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    music = ctx.createGain();
    music.connect(master);
    fx = ctx.createGain();
    fx.connect(master);
    for (let hz of [55, 82.4, 110.2, 164.9]) {
      let o = ctx.createOscillator(),
        gain = ctx.createGain();
      gain.gain.value = 0.058;
      o.frequency.value = hz;
      o.connect(gain);
      gain.connect(music);
      o.start();
    }
  }
  ctx.resume();
  master.gain.value = s.Master / 100;
  music.gain.value = s.Music / 100;
  fx.gain.value = s.Effects / 100;
}
export function sound(type) {
  if (!ctx) return;
  if (clips[type]) return sample(type);
  const [f, to, len, vol] = {
    tick: [920, 260, 0.045, 0.07],
    step: [105, 32, 0.16, 0.13],
    door: [96, 230, 0.74, 0.055],
    solve: [330, 990, 1.3, 0.14],
    flip: [260, 42, 1, 0.15],
    read: [660, 880, 0.31, 0.08],
  }[type] || [320, 180, 0.1, 0.09];
  let o = ctx.createOscillator(),
    a = ctx.createGain(),
    t = ctx.currentTime;
  o.type = type === "door" ? "sawtooth" : "triangle";
  o.frequency.value = f;
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  a.gain.value = vol;
  a.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(a);
  a.connect(fx);
  o.start();
  o.stop(t + len);
}

import click from "../assets/mouse-click-meme-sound-effect.mp3";
import open from "../assets/minecraft-door-open.mp3";
import wheel from "../assets/prison-cell-door-lock.mp3";
import solve from "../assets/freesound_community-key-twist-in-lock-47832.mp3";
import film from "../assets/freesound_community-35mm-film-projector-start-99740.mp3";
const clips = { click, open, wheel, solve, film };
const buffers = new Map();
let running = false,
  reel;
async function sample(name) {
  if (!buffers.has(name))
    buffers.set(
      name,
      fetch(clips[name])
        .then((r) => r.arrayBuffer())
        .then((bytes) => ctx.decodeAudioData(bytes)),
    );
  const buffer = await buffers.get(name);
  if (name === "film" && (!running || reel)) return;
  const source = ctx.createBufferSource(),
    gain = ctx.createGain();
  source.buffer = buffer;
  gain.gain.value = {
    click: 0.47,
    open: 0.85,
    film: 0.38,
    wheel: 0.55,
    solve: 4.6,
  }[name];
  source.connect(gain).connect(fx);
  if (name === "film") {
    reel = source;
    source.loop = true;
    source.loopStart = 3;
    source.loopEnd = 9;
  }
  source.start();
}
export function recorder(on) {
  if (!ctx || running === on) return;
  running = on;
  if (on) sample("film");
  else {
    reel?.stop();
    reel = null;
  }
}
