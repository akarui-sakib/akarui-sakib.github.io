export class AudioFX {
  ctx?: AudioContext;
  gain?: GainNode;
  start() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext()),
        osc = c.createOscillator(),
        g = (this.gain = c.createGain());
      osc.type = "triangle";
      osc.frequency.value = 59;
      g.gain.value = 0;
      osc.connect(g).connect(c.destination);
      osc.start();
    }
    this.ctx.resume();
  }
  thrust(power: number) {
    if (this.ctx)
      this.gain!.gain.setTargetAtTime(
        0.09 * power,
        this.ctx.currentTime,
        0.055,
      );
  }
  tone(hz: number, end: number, duration = 0.23, delay = 0) {
    const c = this.ctx;
    if (!c) return;
    const osc = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + delay;
    osc.type = "triangle";
    osc.frequency.setValueAtTime(hz, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + duration);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.21, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(g).connect(c.destination);
    osc.start(t);
    osc.stop(t + duration);
  }
}
