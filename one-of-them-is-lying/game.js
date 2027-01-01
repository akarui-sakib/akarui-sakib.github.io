const isSeat = parent !== window && /^#seat[01]$/.test(location.hash);
const storageKey = 'blackwood.1';
let db = { sound: true, motion: true, records: {}, wins: 0, games: 0, total: 0, custom: [] };
try {
  Object.assign(db, JSON.parse(localStorage.getItem(storageKey)));
} catch {}
let r, pending, audio, last;
function save() {
  if (isSeat) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(db));
  } catch {
    toast('Local storage unavailable. Progress lasts this session.');
  }
}
function sound(freq = 200, duration = 0.16) {
  if (!db.sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  const o = audio.createOscillator(),
    g = audio.createGain(),
    now = audio.currentTime;
  o.frequency.value = freq;
  o.frequency.exponentialRampToValueAtTime(freq * 0.35, now + duration);
  g.gain.value = 0.12;
  g.gain.exponentialRampToValueAtTime(0.001, now + duration);
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(now + duration);
}
const limit = (c, m) => (m === 'Speed' ? 90 : rules[c.level].limit);
const elapsed = () => Math.max(0, Math.floor((Date.now() - r.started) / 1000));
const score = () => r.log.reduce((a, b) => a + b[1], 0);
const left = () => rules[r.c.level].actions - r.asked.length - r.found.length;
function spend() {
  if (rules[r.c.level].actions && left() <= 0) {
    toast('No actions left. Review your notes and accuse.');
    return false;
  }
  return true;
}
function refreshActions() {
  const el = document.querySelector('header small:nth-of-type(2)');
  if (el) el.textContent = left() + ' actions';
}
function begin() {
  const { c, mode } = pending;
  db.run = r = {
    c,
    mode,
    started: Date.now(),
    tab: 0,
    focus: 0,
    asked: [],
    found: [],
    times: {},
    notes: '',
    links: c.people.map(() => []),
    tries: rules[c.level].tries,
    hints: 0,
    log: [],
  };
  sound(100, 1.6);
  render();
}
function tick() {
  if (!r) return;
  const remaining = limit(r.c, r.mode) - elapsed();
  if (remaining <= 0) {
    finish(false, 'Time expired');
    return true;
  }
  const el = document.querySelector('#time');
  if (el) {
    const stamp = clock(remaining);
    if (el.dataset.stamp !== stamp) {
      el.dataset.stamp = stamp;
      el.setAttribute('aria-label', stamp);
      el.innerHTML = Array.from(stamp, (d) => (d === ':' ? ':' : '<b>' + d + '</b>')).join('');
    }
    el.className = remaining <= 30 ? 'alert' : '';
  }
}
setInterval(tick, 300);
function link(i) {
  const list = r.links[r.focus],
    p = r.c.people[r.focus];
  if (list.includes(i)) list.splice(list.indexOf(i), 1);
  else list.push(i);
  if (!r.proved && p.lie && testSet(r.focus).every((k) => list.includes(k))) {
    r.proved = true;
    r.log.push(['Contradiction', 20]);
    toast('Statement conflict verified · +20');
    sound(130, 1);
  }
  render(true);
}
function finish(win, reason) {
  if (isSeat) {
    r = null;
    page('<section class=intro>Investigation closed. Waiting for the other detective.</section>');
    parent.postMessage(win ? 'won' : 'lost', '*');
    return;
  }
  if (win) {
    r.log.push(['Solved', 100]);
    if (!r.hints) r.log.push(['Unaided', 50]);
    if (elapsed() <= limit(r.c, r.mode) / 3) r.log.push(['Quick solve', 20]);
  }
  const x = (last = { ...r, win, reason, elapsed: elapsed(), total: score() });
  db.games++;
  db.total += x.total;
  if (win) {
    db.wins++;
    const key = r.mode + ' / ' + r.c.id + ' · ' + r.c.title;
    let b = db.records[key] || { best: -Infinity, fast: Infinity };
    db.records[key] = { best: Math.max(x.total, b.best), fast: Math.min(x.elapsed, b.fast) };
  }
  r = db.run = null;
  save();
  sound(win ? 460 : 90, 1.3);
  results(x);
}
function core(a, i, q) {
  switch (a) {
    case 'home':
      r = null;
      menu();
      break;
    case 'resume':
      r = db.run;
      render();
      break;
    case 'begin':
      begin();
      break;
    case 'close':
      modal.close();
      break;
    case 'tab':
      r.tab = i;
      render();
      break;
    case 'talk':
      interview(i);
      break;
    case 'ask':
      interview(i, q);
      break;
    case 'inspect':
      inspect(i);
      break;
    case 'take':
      if (!has(i) && spend()) {
        r.found.push(i);
        r.times[i] = elapsed();
        if (r.c.clues[i].optional) r.log.push(['Optional evidence', 10]);
        sound(330, 0.35);
        render(true);
        toast('Evidence filed' + (r.c.clues[i].optional ? ' · +10' : ''));
      }
      break;
    case 'focus':
      r.focus = i;
      render(true);
      break;
    case 'link':
      link(i);
      break;
    case 'hint':
      if (r.hints >= Math.min(rules[r.c.level].hints, r.c.hints.length))
        return toast('No hints remaining');
      r.log.push(['Hint', -10]);
      r.hints++;
      render();
      show(
        label('Bureau advice · −10') + '<blockquote>' + esc(r.c.hints[r.hints - 1]) + '</blockquote>',
      );
      break;
    case 'accuse':
      accuse(i);
      break;
    case 'charge':
      if (r.c.people[i].lie) return finish(true);
      r.log.push(['False accusation', -30]);
      r.tries--;
      if (!r.tries) return finish(false, 'Case dismissed');
      render();
      toast('Incorrect · −30 points. ' + r.tries + ' attempt left.');
      break;
    default:
      extra(a, i, q);
  }
}
