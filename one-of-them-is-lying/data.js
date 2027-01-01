const icons = {
  file: 'M2 6h8l2 2h10v12H2z M2 11h20',
  start: 'M12 4v16M4 12h16',
  calendar: 'M3 5h18v16H3zM7 3v5m10-5v5M3 11h18M8 16h2m4 0h2',
  books: 'M3 4h4v16H3zM10 4v16m3-15 4-1 5 15-4 1z',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  gear: 'M9 4l1-2h4l1 2 3 1 2 0 2 4-2 2v2l2 2-2 4-3-1-2 2-1 2h-4l-1-2-2-2-3 1-2-4 2-2v-2L2 9l2-4 3 0z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  back: 'M20 12H4m6-6-6 6 6 6',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  silent: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l7 7',
  board: 'M3 4h18v14H3zM7 8h3v4H7zM16 10v4m-6-3 6 2M12 18v4',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 3',
};
const questions = [
  'Where were you?',
  'What did you see?',
  'Who did you meet?',
  'Why were you there?',
  'Are you hiding something?',
  'Explain the record.',
  'What can I check?',
];
const levels = ['Easy', 'Medium', 'Hard', 'Expert'];
const rules = [
  { tries: 3, hints: 3, actions: 0, limit: 900 },
  { tries: 2, hints: 2, actions: 0, limit: 720 },
  { tries: 1, hints: 2, actions: 21, limit: 600 },
  { tries: 1, hints: 1, actions: 16, limit: 480 },
];
const types = [
  'Physical evidence',
  'Photograph',
  'Security footage',
  'Document',
  'Witness account',
  'Timeline',
  'Digital record',
];
function person(face, name, age, job, temper, relation, claim, answers, lie = false) {
  return { face, name, age, job, temper, relation, claim, answers, lie };
}
function clue(title, place, time, type, body, people = [], optional = false) {
  return { title, place, time, type: types[type], body, people, optional };
}
