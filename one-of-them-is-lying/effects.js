// Local audio. Autoplay retries on the first interaction in restrictive browsers.
const atmosphere = document.querySelector('#atmosphere');
const clickSample = document.querySelector('#clickSample');
let fadeTimer;
function syncMusic() {
  const play = db.sound && !isSeat && !r && !document.hidden && !document.querySelector('.duel');
  clearInterval(fadeTimer);
  if (!play) {
    if (!db.sound || document.hidden) {
      atmosphere.pause();
      return;
    }
    if (!atmosphere.paused)
      fadeTimer = setInterval(() => {
        atmosphere.volume = Math.max(0, atmosphere.volume - 0.035);
        if (!atmosphere.volume) {
          atmosphere.pause();
          clearInterval(fadeTimer);
        }
      }, 55);
    return;
  }
  atmosphere.volume = 0.48;
  if (atmosphere.paused) atmosphere.play().catch(() => {});
}
function clickSound() {
  if (!db.sound) return;
  clickSample.currentTime = 0;
  clickSample.volume = 0.8;
  clickSample.play().catch(() => {});
}
for (const kind of ['pointerdown', 'keydown'])
  document.addEventListener(
    kind,
    () => {
      if (atmosphere.paused && !r) syncMusic();
    },
    { capture: true },
  );
document.addEventListener('visibilitychange', syncMusic);

// Background and effects share the same image-space coordinates.
const weather = document.querySelector('#weather'),
  ctx = weather.getContext('2d');
let W,
  H,
  bw,
  bh,
  bx,
  by,
  brief,
  desk,
  particles = [],
  lastFrame = 0,
  nextFlash = 4,
  flash = -10,
  bolt = [];
const rnd = Math.random;
function positionScene() {
  brief = document.body.classList.contains('brief');
  desk = document.body.classList.contains('desk');
  W = innerWidth;
  H = innerHeight;
  const scale = Math.min(devicePixelRatio, 1.4, Math.sqrt(1800000 / (W * H)));
  weather.width = W * scale;
  weather.height = H * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const aspect = brief ? 1839 / 855 : 1672 / 941;
  bh = Math.max(W / aspect, Math.min(H, W * (brief ? 0.84 : 1.06)));
  bw = bh * aspect;
  bx = W - bw;
  by = 0;
  const wall = document.querySelector('#street');
  wall.style.backgroundSize = bw + 'px ' + bh + 'px';
  wall.style.backgroundPosition = bx + 'px 0px';
  particles = Array.from({ length: Math.min(1100, Math.max(250, (W * H) / 1150)) }, () => ({
    x: rnd() * W,
    y: rnd() * H,
    d: 0.15 + rnd() ** 2,
  }));
  lastFrame = 0;
  if (!db.motion || isSeat) paint(performance.now(), true);
}
function halo(x, y, size, colour, brightness) {
  let gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
  for (const [p, a] of [
    [0, 1],
    [0.23, 0.52],
    [0.6, 0.14],
    [1, 0],
  ])
    gradient.addColorStop(p, 'rgba(' + colour + ',' + brightness * a + ')');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - size, y - size, 2 * size, 2 * size);
}
function smoke(t) {
  const x = bx + (bw * 1478) / 1839,
    y = (bh * 347) / 855;
  halo(x, y, 9, '255,94,17', 0.68 + 0.23 * Math.sin(t * 3));
  for (let i = 0; i < 42; i++) {
    const a = (i / 42 + t * 0.245) % 1;
    const drift = (Math.sin(a * 10 - t * 2) + 0.4 * Math.sin(a * 21 - t * 3)) * a;
    halo(
      x + bh * (drift * 0.028 - 0.09 * a * a),
      y - bh * 0.255 * a,
      2 + bh * (0.005 + a * 0.032),
      '205,224,228',
      0.17 * (1 - a) ** 1.6,
    );
  }
}
function storm(t) {
  if (t > nextFlash) {
    nextFlash = t + 8 + rnd() * 12;
    flash = t;
    let x = bx + bw * (brief ? 0.59 : 0.54),
      y = -5;
    bolt = [[x, y]];
    for (let i = 0; i < 16; i++) {
      x += (rnd() - 0.62) * bw * 0.017;
      y += bh * 0.013;
      bolt.push([x, y]);
    }
  }
  const age = t - flash;
  if (age > 0.93) return;
  const strength = 0.65 * Math.exp(-age * 10) + 0.85 * Math.exp(-Math.abs(age - 0.24) * 14);
  halo(bolt[0][0], 0, W * 0.75, '184,220,255', strength * 0.52);
  ctx.fillStyle = 'rgba(178,213,237,' + strength * 0.13 + ')';
  ctx.fillRect(0, 0, W, H);
  ctx.beginPath();
  for (const [x, y] of bolt) ctx.lineTo(x, y);
  ctx.strokeStyle = 'rgba(218,246,255,' + strength * 0.83 + ')';
  ctx.shadowBlur = 10;
  ctx.shadowColor = '#a8dfff';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.shadowBlur = 0;
}
function paint(ms, still = false) {
  const dt = Math.min(0.052, (ms - lastFrame) / 1000),
    t = ms / 1000;
  lastFrame = ms;
  ctx.clearRect(0, 0, W, H);
  ctx.globalAlpha = desk ? 0.52 : 1;
  const lx = bx + bw * (brief ? 1655 / 1839 : 1570 / 1672),
    ly = bh * (brief ? 70 / 855 : 110 / 941);
  const flicker = 0.88 + 0.05 * Math.sin(t * 5) + 0.04 * Math.sin(t * 13) + 0.03 * Math.sin(t * 28);
  halo(lx, ly, bh * 0.236, '255,134,31', 0.39 * flicker);
  halo(lx, ly, bh * 0.092, '255,194,68', 0.58 * flicker);
  halo(lx, ly, bh * 0.042, '255,249,204', 0.68 * flicker);
  if (still) return;
  if (brief) smoke(t);
  storm(t);
  const wind = 0.125 + Math.sin(t * 0.56) * 0.048;
  for (const p of particles) {
    const speed = (0.38 + p.d * 1.12) * Math.max(530, H),
      len = speed * 0.023 * p.d + 4;
    p.y += speed * dt;
    p.x -= speed * dt * wind;
    if (p.y > H + len || p.x < -len) {
      p.x = rnd() * (W + wind * H);
      p.y = -rnd() * 50;
    }
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + len * wind, p.y - len);
    const warm = Math.hypot(p.x - lx, p.y - ly) < bh * 0.175;
    ctx.lineWidth = 0.35 + p.d * 0.62;
    ctx.strokeStyle = warm
      ? 'rgba(255,215,142,' + (0.11 + p.d * 0.23) + ')'
      : 'rgba(193,222,236,' + (0.046 + p.d * 0.132) + ')';
    ctx.stroke();
  }
  for (let j = 1; j < 46; j++) {
    const f = (t * (1 + (j % 3) * 0.35) + j * 0.37) % 1;
    const x = bx + bw * ((brief ? 0.42 : 0.7) + 0.31 * ((j * 0.618) % 1)),
      y = bh * (0.76 + 0.24 * ((j * 0.733) % 1));
    ctx.beginPath();
    ctx.ellipse(x, y, 1 + f * 10, 0.45 + f * 1.4, 0, 0, Math.PI * 2);
    ctx.lineWidth = 0.75;
    ctx.strokeStyle = 'rgba(220,232,236,' + 0.27 * (1 - f) + ')';
    ctx.stroke();
  }
}
function frame(t) {
  if (W && H && db.motion && !document.hidden && !isSeat && t - lastFrame > 30) paint(t);
  requestAnimationFrame(frame);
}
addEventListener('resize', positionScene);
requestAnimationFrame(frame);
