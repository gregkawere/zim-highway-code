/* Progress. Everything stays in this browser (localStorage); nothing is sent anywhere. */
(function () {
  const Z = window.ZHC, KEY = 'zim-highway-code', DAY = 864e5;
  const fresh = () => ({ v: 1, name: '', test: '', goal: 60, sound: true, minutes: 15, xp: 0, days: {}, lessons: {}, tests: {}, q: {}, log: {}, exams: [], labs: {}, badges: [], exam: null });
  let s = fresh();
  try { const t = JSON.parse(localStorage.getItem(KEY)); if (t && t.v === 1) s = { ...fresh(), ...t }; } catch (e) { /* first visit, or storage is off */ }
  let ok = true;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { ok = false; } };
  const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => s.days[day()] || 0;
  const GAPS = [0, 1, 3, 7, 16, 35]; // days until a question comes back, by box

  function points(n) { s.xp += n; s.days[day()] = today() + n; }
  function answer(q, right) {
    const [box = 0] = s.q[q.id] || [], b = right ? Math.min(box + 1, 5) : 0;
    s.q[q.id] = [b, Math.floor(Date.now() / DAY) + GAPS[b], right ? 1 : 0];
    s.log[q.t] = ((s.log[q.t] || '') + (right ? 1 : 0)).slice(-30);
    save();
  }
  function streak() {
    let n = 0; const d = new Date(); if (!s.days[day(d)]) d.setDate(d.getDate() - 1);
    while (s.days[day(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  /* Share right in a topic from the last 30 answers, pulled towards guessing (1 in 3) while answers are few. */
  const skill = (t) => { const l = s.log[t] || ''; return ([...l].filter((c) => c === '1').length + 2) / (l.length + 6); };
  const seen = (t) => (s.log[t] || '').length;
  /* Chance of 22 or more out of 25, if the test is made like our papers. An estimate, not a promise. */
  function ready() {
    const share = {}; Z.bank.forEach((q) => (share[q.t] = (share[q.t] || 0) + 1));
    let dist = [1]; const p = Object.keys(share).reduce((n, t) => n + skill(t) * share[t] / Z.bank.length, 0);
    for (let i = 0; i < 25; i++) { const d = Array(dist.length + 1).fill(0); dist.forEach((x, k) => { d[k] += x * (1 - p); d[k + 1] += x * p; }); dist = d; }
    return dist.slice(22).reduce((a, b) => a + b, 0);
  }
  const due = () => { const t = Math.floor(Date.now() / DAY); return Z.bank.filter((q) => s.q[q.id] && s.q[q.id][1] <= t && s.q[q.id][0] < 5); };
  const mistakes = () => Z.bank.filter((q) => s.q[q.id] && s.q[q.id][0] === 0);

  const LEVELS = [[0, 'Walker'], [200, 'Cyclist'], [600, 'Learner'], [1500, 'Driver'], [3000, 'Kombi driver'], [6000, 'Truck driver'], [10000, 'Instructor'], [16000, 'Top of the mountain']];
  const level = () => { let i = 0; while (LEVELS[i + 1] && s.xp >= LEVELS[i + 1][0]) i++; return { n: i + 1, name: LEVELS[i][1], from: LEVELS[i][0], to: LEVELS[i + 1] ? LEVELS[i + 1][0] : null, next: LEVELS[i + 1] ? LEVELS[i + 1][1] : '' }; };
  const BADGES = [
    ['first', 'First step', 'Finish a lesson', () => Object.keys(s.lessons).length >= 1],
    ['ten', 'Rolling', 'Finish 10 lessons', () => Object.keys(s.lessons).length >= 10],
    ['all', 'Whole Code', 'Finish every lesson', () => Object.keys(s.lessons).length >= Z.course.units.reduce((n, u) => n + u.lessons.length, 0)],
    ['streak3', 'Three in a row', 'Learn 3 days in a row', () => streak() >= 3],
    ['streak7', 'Full week', 'Learn 7 days in a row', () => streak() >= 7],
    ['pass', '22 or more', 'Pass a mock exam', () => s.exams.some((e) => e.right >= 22)],
    ['perfect', '25 out of 25', 'Get every answer right in a mock exam', () => s.exams.some((e) => e.right === 25)],
    ['five', 'Ready to book', 'Pass 5 mock exams', () => s.exams.filter((e) => e.right >= 22).length >= 5],
    ['labs', 'Lab goat', 'Finish every lab', () => Z.labs.every((l) => s.labs[l.id])],
    ['units', 'All units tested', 'Pass every unit test', () => Z.course.units.every((u) => s.tests[u.t] >= 9)],
  ];
  function badges() { const now = BADGES.filter((b) => !s.badges.includes(b[0]) && b[3]()); now.forEach((b) => s.badges.push(b[0])); save(); return now; }
  Z.store = { get s() { return s; }, get ok() { return ok; }, save, day, today, points, answer, streak, skill, seen, ready, due, mistakes, level, badges, BADGES,
    export: () => btoa(unescape(encodeURIComponent(JSON.stringify(s)))),
    import: (t) => { const n = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (!n || n.v !== 1 || typeof n.xp !== 'number' || typeof n.q !== 'object' || !Array.isArray(n.exams)) throw new Error('not a save code'); s = { ...fresh(), ...n }; save(); },
    reset: () => { s = fresh(); save(); } };
})();
