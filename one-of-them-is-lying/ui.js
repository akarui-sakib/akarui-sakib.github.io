icons.badge =
  'M12 2Q17 5 21 5L20 14Q19 19 12 22Q5 19 4 14L3 5Q8 5 12 2ZM12 6L13.5 10L18 10L14.5 12.5L16 17L12 14L8 17L9.5 12.5L6 10L10.5 10Z';
const main = document.querySelector('main'),
  modal = document.querySelector('dialog');
const icon = (k) =>
  k ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[k] + '"/></svg>' : '';
const esc = (t) => String(t).replace(/[&<>"']/g, (x) => '&#' + x.charCodeAt(0) + ';');
const btn = (a, t, i = '', c = '') =>
  '<button data-do="' + a + '" class="' + c + '">' + icon(i) + t + '</button>';
const primary = (a, t) => btn(a, t + icon('arrow'), '', 'primary');
const label = (t) => '<small>' + t + '</small>';
const home = () =>
  isSeat ? label('Player ' + (Number(location.hash.slice(-1)) + 1)) : btn('home', 'Menu', 'back');
const clock = (s) => [Math.floor(s / 60), s % 60].map((x) => String(x).padStart(2, '0')).join(':');
let notification;
function toast(t) {
  const box = document.querySelector('#toast');
  (modal.open ? modal : document.body).append(box);
  box.textContent = t;
  box.className = 'show';
  clearTimeout(notification);
  notification = setTimeout(() => (box.className = ''), 3000);
}
function show(html, wide = false) {
  document.body.append(document.querySelector('#toast'));
  modal.innerHTML = '<button aria-label="Close" class="close" data-do="close">×</button>' + html;
  modal.className = wide ? 'wide' : '';
  modal.showModal();
  modal.scrollTop = 0;
}
function page(html, theme = 'desk') {
  modal.close();
  document.body.append(document.querySelector('#toast'));
  document.body.className = theme;
  main.innerHTML = html;
  positionScene();
  syncMusic();
  scrollTo(0, 0);
}
function menu() {
  const resume = !!db.run;
  page(
    '<section class="menu"><div class="brand">◆ &nbsp; Blackwood investigations &nbsp; ◆</div><h1>One of them<br><span>is <em>lying</em></span></h1><nav>' +
      (resume ? btn('resume', 'Continue investigation' + icon('arrow'), 'file', 'primary') : '') +
      btn(
        'new',
        'New investigation' + (!resume ? icon('arrow') : ''),
        'search',
        resume ? '' : 'primary',
      ) +
      (!resume ? '<button disabled>' + icon('file') + 'Continue investigation</button>' : '') +
      btn('daily', 'Daily mystery <b class="dot"></b>', 'calendar') +
      btn('cases', 'Case collection', 'books') +
      btn('profile', 'Detective profile', 'user') +
      btn('settings', 'Settings', 'gear') +
      '</nav></section><footer>' +
      btn('sound', db.sound ? 'Sound on' : 'Sound off', db.sound ? 'sound' : 'silent') +
      '<small>Vol. I &nbsp; / &nbsp; The Blackwood files</small></footer>',
    'landing',
  );
}
function intro(c, mode) {
  pending = { c, mode };
  page(
    '<section class="intro">' +
      home() +
      '<div class="sheet">' +
      label(mode + ' &nbsp; / &nbsp; Case ' + esc(c.id) + ' &nbsp; · &nbsp; ' + levels[c.level]) +
      '<h2>' +
      esc(c.title) +
      '</h2><blockquote>' +
      esc(c.lead) +
      '</blockquote><p>' +
      esc(c.story).replaceAll('\n', '<br>') +
      '</p><div class="facts">' +
      [
        ['Location', c.loc],
        ['Incident', c.time],
        ['Suspects', c.people.length],
        ['Deadline', clock(limit(c, mode))],
      ]
        .map(([k, v]) => '<div>' + label(k) + esc(v) + '</div>')
        .join('') +
      '</div><p>One deliberate lie. ' +
      rules[c.level].tries +
      ' attempt(s). ' +
      (rules[c.level].actions
        ? rules[c.level].actions + ' new questions or discoveries. Reviews are free.'
        : 'Compare statements against the records.') +
      '</p>' +
      (db.run ? '<p>Opening this file replaces your current investigation.</p>' : '') +
      primary('begin', 'Open case file') +
      '</div></section>',
    'brief',
  );
}
function portrait(p) {
  return (
    '<div class="portrait" style="background-position:' +
    (p.face % 3) * 50 +
    '% ' +
    Math.floor(p.face / 3) * 50 +
    '%"></div>'
  );
}
function render(keepPosition = false) {
  const c = r.c;
  const oldY = scrollY;
  const tabs = ['Scene', 'Suspects', 'Notebook', 'Board'];
  page(
    '<header>' +
      home() +
      '<strong>' +
      esc(c.title) +
      '</strong><span id="time"></span><small>' +
      score() +
      ' pts</small>' +
      (rules[c.level].actions ? label(left() + ' actions') : '') +
      btn('hint', 'Hint −10') +
      btn('accuse', 'Accuse', '', 'red') +
      '</header>' +
      '<nav class="tabs">' +
      tabs
        .map((t, i) =>
          btn(
            'tab:' + i,
            t + (i === 2 ? ' · ' + r.found.length : ''),
            ['search', 'user', 'file', 'board'][i],
            r.tab === i ? 'active' : '',
          ),
        )
        .join('') +
      '</nav>' +
      '<section class="work">' +
      [scene, suspects, book, board][r.tab]() +
      '</section>',
  );
  tick();
  save();
  if (keepPosition) scrollTo(0, oldY);
  if (r?.tab === 3) drawThreads();
}
const headline = (t) =>
  label(
    'Case ' + esc(r.c.id) + ' &nbsp; / &nbsp; ' + esc(r.c.loc) + ' &nbsp; / &nbsp; ' + esc(r.c.time),
  ) +
  '<h2>' +
  t +
  '</h2>';
function suspects() {
  return (
    headline('Witness statements') +
    '<div class="grid">' +
    r.c.people
      .map((p, i) =>
        btn(
          'talk:' + i,
          portrait(p) +
            '<article>' +
            label(esc(p.job)) +
            '<h3>' +
            esc(p.name) +
            '</h3>“' +
            esc(p.claim) +
            '”<br><br>' +
            label('Question →') +
            '</article>',
          '',
          'card',
        ),
      )
      .join('') +
    '</div>'
  );
}
const has = (i) => r.found.includes(i);
function testSet(i) {
  return r.c.tests?.[i] ?? (r.mode === 'Custom' ? [i] : r.c.proof);
}
const related = (i) => r.found.filter((k) => testSet(i).includes(k));
function interview(i, q = -1) {
  const p = r.c.people[i],
    key = i + '-' + q;
  if (q >= 0 && !r.asked.includes(key)) {
    if (!spend()) return;
    r.asked.push(key);
    save();
    refreshActions();
  }
  let records = related(i);
  const defensive =
    q >= 5 && ['Aggressive', 'Nervous', 'Overconfident', 'Manipulative'].includes(p.temper);
  show(
    '<div class="pair ' +
      (defensive ? 'defensive' : '') +
      '"><div>' +
      portrait(p) +
      '<h3>' +
      esc(p.name) +
      ', ' +
      p.age +
      '</h3>' +
      label(esc(p.temper) + ' · ' + esc(p.job)) +
      '<p>' +
      esc(p.relation) +
      '</p></div><div>' +
      label(q < 0 ? 'Initial statement' : esc(questions[q])) +
      '<blockquote class="reply">“' +
      esc(q < 0 ? p.claim : p.answers[q]) +
      '”</blockquote>' +
      (defensive ? '<i>They stiffen and pull away.</i>' : '') +
      questions
        .map((s, j) =>
          j >= 5 && !records.length
            ? ''
            : btn('ask:' + i + ':' + j, (r.asked.includes(i + '-' + j) ? '✓ ' : '') + s, '', 'row'),
        )
        .join('') +
      (records.length
        ? '<p>On the table · ' + records.map((k) => esc(r.c.clues[k].title)).join(', ') + '</p>'
        : label('Collect related evidence for follow-ups')) +
      btn('accuse:' + i, 'Accuse ' + esc(p.name), '', 'red') +
      '</div></div>',
    true,
  );
  modal.querySelector('.reply').scrollIntoView({ block: 'nearest' });
}
function scene() {
  const pts =
    r.c.id !== '001'
      ? [
          [51, 53],
          [8, 20],
          [22, 30],
          [85, 42],
          [75, 78],
          [9, 79],
          [94, 12],
          [90, 88],
        ]
      : [
          [51, 53],
          [6, 50],
          [19, 73],
          [84, 62],
          [74, 43],
          [8, 82],
          [95, 16],
          [41, 79],
          [66, 35],
          [32, 33],
          [59, 17],
        ];
  return (
    headline(esc(r.c.title)) +
    '<p>' +
    esc(r.c.story).replaceAll('\n', '<br>') +
    '</p>' +
    (r.c.id === '001' ? '' : label('Bureau desk · recovered exhibits')) +
    '<div class="scene ' +
    (r.c.id === '001' ? '' : 'archive') +
    '">' +
    r.c.clues
      .map((e, i) => {
        let [x, y] = pts[i] || [24, 50];
        return (
          '<button class="pin ' +
          (has(i) ? 'found' : '') +
          '" data-do="inspect:' +
          i +
          '" style="left:' +
          x +
          '%;top:' +
          y +
          '%" aria-label="' +
          esc(e.place) +
          '">' +
          (has(i) ? '✓' : i + 1) +
          '</button>'
        );
      })
      .join('') +
    '</div><div class="tray"><p>' +
    label('Inspect numbered points · ' + r.found.length + ' / ' + r.c.clues.length + ' collected') +
    '</p><div class="strip">' +
    r.c.clues
      .map((e, i) =>
        btn(
          'inspect:' + i,
          '<b>' +
            (i + 1) +
            '</b>' +
            icon(
              ['file', 'search', 'board', 'calendar', 'user', 'clock', 'books'][types.indexOf(e.type)],
            ) +
            '<span>' +
            esc(e.place) +
            '<i>' +
            (has(i) ? 'Filed' : 'Evidence') +
            '</i></span>',
          '',
          has(i) ? 'filed' : '',
        ),
      )
      .join('') +
    '</div></div>'
  );
}
function inspect(i) {
  const e = r.c.clues[i];
  if (e.stage && r.found.length < e.stage)
    return toast('Sealed · Collect ' + e.stage + ' records first');
  show(
    label(esc(e.type) + ' / ' + esc(e.time)) +
      '<h2>' +
      esc(e.title) +
      '</h2>' +
      label(esc(e.place)) +
      '<blockquote>' +
      esc(e.body) +
      '</blockquote>' +
      (e.optional ? label('Optional evidence · +10') : '') +
      (has(i)
        ? '<p>Filed at ' +
          clock(r.times[i]) +
          ' elapsed</p>' +
          (e.people.length
            ? '<p>Indexed names · ' + e.people.map((j) => esc(r.c.people[j].name)).join(', ') + '</p>'
            : '') +
          primary('tab:3', 'Open board')
        : primary('take:' + i, 'Add to notebook')),
  );
}
function book() {
  return (
    headline('Field notebook') +
    notes() +
    '<h3>Chronology</h3>' +
    (!r.found.length ? btn('tab:0', 'Find evidence', 'search') : '') +
    [...r.found]
      .sort((a, b) => r.c.clues[a].time.localeCompare(r.c.clues[b].time))
      .map((i) => {
        const e = r.c.clues[i];
        return btn(
          'inspect:' + i,
          label(esc(e.time) + ' · ' + esc(e.title)) + '<p>' + esc(e.body) + '</p>',
          '',
          'record',
        );
      })
      .join('') +
    '<h3>Interview log</h3>' +
    r.asked
      .map((k) => {
        let [i, q] = k.split('-');
        return (
          '<p>' +
          label(esc(r.c.people[i].name) + ' · ' + questions[q]) +
          esc(r.c.people[i].answers[q]) +
          '</p>'
        );
      })
      .join('')
  );
}
function notes() {
  return (
    '<textarea id="notes" placeholder="Write a theory… Saved automatically." maxlength="5000">' +
    esc(r.notes) +
    '</textarea>'
  );
}
function drawThreads() {
  const wall = document.querySelector('.wall');
  if (!wall) return;
  wall.querySelector('svg.strings')?.remove();
  const center = (el) => [el.offsetLeft + el.offsetWidth / 2, el.offsetTop];
  const [x, y] = center(wall.querySelector('.chosen'));
  const start = y + wall.querySelector('.chosen').offsetHeight;
  let paths = '';
  for (const el of wall.querySelectorAll('.linked')) {
    const [end, bottom] = center(el);
    paths +=
      '<path d="M' +
      x +
      ' ' +
      start +
      ' Q' +
      (x + end) / 2 +
      ' ' +
      (bottom - 14) +
      ' ' +
      end +
      ' ' +
      bottom +
      '"/>';
  }
  wall.insertAdjacentHTML('afterbegin', '<svg class="strings" aria-hidden="true">' + paths + '</svg>');
}
window.addEventListener('resize', drawThreads);
function board() {
  let p = r.c.people[r.focus];
  return (
    headline('Investigation board') +
    '<p>Select a portrait, then pin the records that test their statement. Tap again to remove a thread.</p><div class="wall"><div class="faces">' +
    r.c.people
      .map((s, i) =>
        btn(
          'focus:' + i,
          portrait(s) + esc(s.name.split(' ')[0]) + (r.links[i].length ? ' · ' + r.links[i].length : ''),
          '',
          r.focus === i ? 'chosen' : '',
        ),
      )
      .join('') +
    '</div><blockquote>“' +
    esc(p.claim) +
    '”</blockquote><div class="threads">' +
    [...r.found]
      .sort((a, b) => r.c.clues[a].time.localeCompare(r.c.clues[b].time))
      .map((i) => {
        let e = r.c.clues[i],
          on = r.links[r.focus].includes(i);
        return (
          '<div data-evidence="' +
          i +
          '" class="' +
          (on ? 'linked' : '') +
          '">' +
          btn('link:' + i, label(esc(e.time)) + (on ? '● ' : '') + esc(e.title)) +
          btn('inspect:' + i, 'Inspect') +
          '</div>'
        );
      })
      .join('') +
    (!r.found.length ? btn('tab:0', 'Collect evidence', 'search') : '') +
    '</div>' +
    (testSet(r.focus).every((k) => r.links[r.focus].includes(k))
      ? p.lie
        ? '<p class="alert">◆ Statement conflicts with pinned records</p>'
        : '<p>✓ Records support this statement.</p>'
      : '') +
    '</div>' +
    notes()
  );
}
function accuse(i) {
  if (i === undefined)
    return show(
      label(r.tries + ' attempt(s) remaining') +
        '<h2>Who is lying?</h2>' +
        r.c.people.map((p, j) => btn('accuse:' + j, esc(p.name), 'user', 'row')).join(''),
    );
  const p = r.c.people[i];
  show(
    label('Final accusation') +
      '<h2>' +
      esc(p.name) +
      '</h2><blockquote>“' +
      esc(p.claim) +
      '”</blockquote><p>A false accusation costs 30 points. ' +
      r.tries +
      ' attempt(s) left.</p>' +
      btn('charge:' + i, 'File accusation', '', 'red') +
      btn('close', 'Reconsider'),
  );
}
function results(x) {
  const c = x.c;
  page(
    '<section class="intro"><div class="sheet">' +
      label('Case ' + esc(c.id) + ' · ' + clock(x.elapsed) + ' · ' + x.total + ' points') +
      '<h2>' +
      (x.win ? 'Case solved' : x.reason) +
      '</h2><h3>' +
      esc(c.people.find((p) => p.lie).name) +
      ' lied.</h3><p>' +
      esc(c.ending) +
      '</p><blockquote>' +
      esc(c.epilogue || 'File closed.') +
      '</blockquote>' +
      x.log.map(([k, v]) => label(k + ' ' + (v > 0 ? '+' : '') + v)).join('') +
      '<br>' +
      after(x) +
      home() +
      '</div></section>',
    'brief',
  );
}
document.oninput = (e) => {
  if (e.target.id === 'notes') {
    r.notes = e.target.value;
    save();
  }
};
document.onclick = (e) => {
  const b = e.target.closest('[data-do]');
  if (!b || tick()) return;
  const [a, ...args] = b.dataset.do.split(':');
  clickSound();
  core(a, ...args.map(Number));
};
document.documentElement.classList.toggle('still', !db.motion);
menu();
function selectMode() {
  show(
    label('Select a mode') +
      '<h2>New investigation</h2>' +
      btn('story:0', 'Story · The Missing Diamond', 'file', 'row') +
      btn('pick:0', 'Speed detective · 90 seconds', 'clock', 'row') +
      btn('pick:1', 'Endless · fresh case', 'search', 'row') +
      btn('race', 'Two detectives · local race', 'user', 'row') +
      btn('creator', 'Mystery creator', 'start', 'row'),
  );
}
function shelf() {
  function customRows(originals) {
    return db.custom
      .map((data, i) => {
        if (isOriginalCopy(data) !== originals) return '';
        return (
          btn('custom:' + i, esc(data.title), 'file', 'row') +
          btn('export:' + i, 'Export') +
          btn('edit:' + i, 'Edit')
        );
      })
      .join('');
  }
  const copies = customRows(true);
  page(
    '<section class="intro">' +
      home() +
      label('The Blackwood files · 8 built-in cases') +
      '<h2>Case collection</h2>' +
      stories
        .map(
          (c, i) =>
            (i === 4 ? '<h3>Special investigations</h3>' : '') +
            btn(
              'story:' + i,
              c.id +
                ' · ' +
                esc(c.title) +
                ' / ' +
                levels[c.level] +
                (Object.keys(db.records).some(
                  (k) =>
                    k.startsWith('Story / ' + c.id) || (i >= 4 && k === 'Custom / Custom · ' + c.title),
                )
                  ? ' ✓'
                  : ''),
              'file',
              'row',
            ),
        )
        .join('') +
      '<h3>Community files</h3>' +
      customRows(false) +
      (copies
        ? '<details><summary>Previously imported copies of built-in cases</summary>' +
          copies +
          '</details>'
        : '') +
      btn('creator', 'Mystery creator', 'start', 'row') +
      btn('import', 'Import case file', 'file', 'row') +
      '</section>',
  );
}
function after(x) {
  if (x.mode === 'Duel') return '';
  if (!x.win) return primary('retry', 'Retry case');
  const next = stories.indexOf(stories.find((c) => c.id === x.c.id)) + 1;
  if (x.mode === 'Story' && next < stories.length) return primary('story:' + next, 'Next chapter');
  if (['Speed', 'Endless'].includes(x.mode))
    return primary('fresh:' + x.c.level + ':' + Number(x.mode === 'Endless'), 'Next case');
  return btn('cases', 'Case collection', 'books');
}
function profile() {
  if (!db.badge) {
    db.badge = 1000 + Math.floor(Math.random() * 9000);
    save();
  }
  const rank = ['Rookie', 'Investigator', 'Inspector', 'Chief'][Math.min(3, Math.floor(db.wins / 3))];
  const history = Object.entries(db.records)
    .reverse()
    .map(([k, v]) => {
      const [name, ...title] = k.split(' · ');
      return (
        '<article>' +
        label(esc(name)) +
        '<h3>' +
        esc(title.join(' · ') || name) +
        '</h3><div class="figures"><span>★ ' +
        v.best +
        ' points</span><span>' +
        icon('clock') +
        ' ' +
        clock(v.fast) +
        '</span></div></article>'
      );
    })
    .join('');
  show(
    '<div class="idcard"><div class="idtitle">' +
      icon('badge') +
      ' Detective Profile</div><div class="identity"><div class="photo"></div><div><h2>' +
      rank +
      '</h2>' +
      label('Rank · ' + rank + ' &nbsp; / &nbsp; Badge No. ' + db.badge) +
      '</div></div>' +
      '<div class="statbar"><span>' +
      icon('file') +
      db.wins +
      ' solved / ' +
      db.games +
      ' closed</span><span>' +
      icon('badge') +
      db.total +
      ' points</span></div>' +
      '<div class="history">' +
      label('Best score / Fastest solve') +
      (history || '<article>Your first solved case will appear here.</article>') +
      '</div></div>',
    true,
  );
}
function settings() {
  show(
    '<h2>Settings</h2>' +
      btn('audio', 'Sound · ' + (db.sound ? 'On' : 'Off'), 'sound', 'row') +
      btn('motion', 'Animation · ' + (db.motion ? 'On' : 'Off'), 'gear', 'row') +
      '<p>Deadlines keep running while away. Progress saves in this browser. Quick solves take at most a third of the deadline.</p>' +
      label('Scoring') +
      '<p>Solve +100 · No hints +50 · Quick +20 · Verified conflict +20 · Optional file +10 · Hint −10 · False charge −30</p>',
  );
}
function extra(a, i, q) {
  switch (a) {
    case 'new':
      selectMode();
      break;
    case 'cases':
      shelf();
      break;
    case 'story':
      intro(stories[i], 'Story');
      break;
    case 'retry':
      intro(last.c, last.mode);
      break;
    case 'daily': {
      let date = new Date(),
        key = [date.getFullYear(), date.getMonth() + 1, date.getDate()]
          .map((x) => String(x).padStart(2, '0'))
          .join('-');
      intro(generate(Number(key.replaceAll('-', '')), 1, key), 'Daily');
      break;
    }
    case 'profile':
      profile();
      break;
    case 'settings':
      settings();
      break;
    case 'sound':
    case 'audio':
      db.sound = !db.sound;
      save();
      menu();
      if (a === 'audio') settings();
      break;
    case 'motion':
      db.motion = !db.motion;
      positionScene();
      document.documentElement.classList.toggle('still', !db.motion);
      save();
      settings();
      break;
    case 'pick':
      show(
        '<h2>Difficulty</h2>' +
          levels
            .map((l, k) =>
              btn('fresh:' + k + ':' + i, l + ' · ' + [3, 5, 6, 8][k] + ' suspects', 'file', 'row'),
            )
            .join(''),
      );
      break;
    case 'fresh':
      intro(generate(Math.floor(Math.random() * 4294967296), i), q ? 'Endless' : 'Speed');
      break;
    case 'race':
      race();
      break;
    default:
      author(a, i);
  }
}
let draft, editing;
function blank(i) {
  return { name: '', age: cast[i][1], face: i, job: '', room: '', alibi: '', source: '', secret: '' };
}
function editor() {
  const field = (obj, key, title, max = 100, type = 'text') =>
    '<label>' +
    title +
    '<input data-field="' +
    key +
    '" maxlength="' +
    max +
    '" type="' +
    type +
    '" value="' +
    esc(obj[key]) +
    '"></label>';
  page(
    '<section class="intro">' +
      home() +
      label('Community files') +
      '<h2>Mystery creator</h2><p>Write a case about a false alibi. Give each suspect a different actual room and portrait. Enter a false claimed room for exactly one suspect. The game builds time-stamped statements and evidence. Check your narrative for consistency.</p><div id="editor">' +
      field(draft, 'title', 'Title') +
      field(draft, 'loc', 'Location') +
      field(draft, 'time', 'Incident time', 5, 'time') +
      field(draft, 'lead', 'Opening scene', 200) +
      field(draft, 'story', 'Incident description', 800) +
      field(draft, 'ending', 'Solution and motive', 800) +
      draft.rows
        .map(
          (s, j) =>
            '<fieldset data-idx="' +
            j +
            '"><legend>Suspect ' +
            (j + 1) +
            '</legend><div class="mini">' +
            portrait(s) +
            '</div><select aria-label="Portrait" data-field="face">' +
            cast
              .map(
                (_, i) =>
                  '<option value="' +
                  i +
                  '" ' +
                  (s.face == i ? 'selected' : '') +
                  '>Portrait ' +
                  (i + 1) +
                  '</option>',
              )
              .join('') +
            '</select>' +
            field(s, 'name', 'Name') +
            field(s, 'age', 'Age (18–100)', 3, 'number') +
            field(s, 'job', 'Occupation') +
            field(s, 'room', 'Actual room') +
            field(s, 'alibi', 'Statement · “At ' + esc(draft.time) + ' I was in …”') +
            field(s, 'source', 'Evidence name') +
            field(s, 'secret', 'Hidden background · in their words') +
            '</fieldset>',
        )
        .join('') +
      '</div>' +
      (draft.rows.length < 8 ? btn('add', 'Add suspect') : '') +
      (draft.rows.length > 3 ? btn('remove', 'Remove last') : '') +
      primary('store', 'Verify and save') +
      '</section>',
  );
}
document.addEventListener('input', (e) => {
  let t = e.target,
    k = t.dataset.field;
  if (!k) return;
  let f = t.closest('fieldset'),
    o = f ? draft.rows[f.dataset.idx] : draft;
  o[k] = t.value;
  if (k === 'face') f.querySelector('.mini').innerHTML = portrait(o);
});
function persist(data, index) {
  community(data);
  if (index === undefined) db.custom.push(data);
  else db.custom[index] = data;
  save();
  shelf();
  toast('Case verified and added');
}
function author(a, i) {
  try {
    switch (a) {
      case 'creator':
      case 'edit':
        editing = i;
        draft =
          i === undefined
            ? {
                title: '',
                loc: '',
                time: '21:00',
                lead: '',
                story: '',
                ending: '',
                rows: [0, 1, 2].map(blank),
              }
            : structuredClone(db.custom[i]);
        editor();
        break;
      case 'add':
      case 'remove':
        if (a === 'add') draft.rows.push(blank(draft.rows.length));
        else draft.rows.pop();
        editor();
        scrollTo(0, document.body.scrollHeight);
        break;
      case 'store':
        persist(draft, editing);
        break;
      case 'custom':
        intro(community(db.custom[i]), 'Custom');
        break;
      case 'export': {
        const link = document.createElement('a');
        link.download = 'blackwood-case.json';
        link.href = URL.createObjectURL(
          new Blob([JSON.stringify(db.custom[i])], { type: 'application/json' }),
        );
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        break;
      }
      case 'import': {
        const f = document.createElement('input');
        f.type = 'file';
        f.accept = '.json';
        f.onchange = async () => {
          try {
            if (f.files[0].size > 32000) throw Error('File too large');
            persist(JSON.parse(await f.files[0].text()));
          } catch {
            toast('Invalid case. Select a verified creator JSON file.');
          }
        };
        f.click();
        break;
      }
    }
  } catch (e) {
    toast(e.message);
  }
}
// Both seats receive the same immutable case and start time.
// Only the referee records the winner. Seat state never overwrites solo saves.
let seats = [],
  ready = 0,
  losses = 0,
  match;
function race() {
  match = generate(Math.floor(Math.random() * 4294967296), 1);
  ready = losses = 0;
  page(
    '<header>' +
      home() +
      '<strong>Local race · First correct accusation wins</strong>' +
      label('Two players · shared device') +
      '</header><div class="duel"><iframe title="Player 1"></iframe><iframe title="Player 2"></iframe></div>',
  );
  seats = [...document.querySelectorAll('iframe')];
  seats.forEach((frame, i) => (frame.src = location.href.split('#')[0] + '#seat' + i));
}
window.addEventListener('message', (e) => {
  if (isSeat && e.source === parent && e.data?.kind === 'startRace' && !r) {
    pending = { c: e.data.c, mode: 'Duel' };
    begin();
    r.started = e.data.start;
    return;
  }
  const i = seats.findIndex((f) => f.isConnected && f.contentWindow === e.source);
  if (i < 0) return;
  if (e.data === 'ready' && ++ready === 2) {
    const start = Date.now();
    seats.forEach((f) => f.contentWindow.postMessage({ kind: 'startRace', c: match, start }, '*'));
  }
  if (e.data === 'won' || (e.data === 'lost' && ++losses === 2)) {
    seats = [];
    page(
      '<section class="intro">' +
        label('Local race') +
        '<h2>' +
        (e.data === 'won' ? 'Player ' + (i + 1) + ' wins' : 'No winner') +
        '</h2><p>' +
        esc(match.ending) +
        '</p>' +
        primary('race', 'Race again') +
        home() +
        '</section>',
    );
  }
});
if (isSeat) {
  page('<section class="intro">Waiting for both detectives…</section>');
  parent.postMessage('ready', '*');
}
