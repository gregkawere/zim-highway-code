/* Progress. Everything stays in this browser (localStorage); nothing is sent anywhere. */
(function () {
  const Z = window.ZHC, KEY = 'zim-highway-code', DAY = 864e5;
  const fresh = () => ({ v: 1, name: '', test: '', goal: 60, sound: true, minutes: 15, xp: 0, days: {}, lessons: {}, tests: {}, q: {}, log: {}, exams: [], labs: {}, badges: [], exam: null, start: [], race: 0, did: {} });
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
    if (right) { count('right'); if (q.sc) count('cars'); }
    save();
  }
  /* Three missions a day, the same all day. did: today's counts. */
  const MISSIONS = { lesson: [1, 'Finish a lesson', '#learn'], right: [20, 'Get 20 answers right', '#practice/smart'], row: [6, 'Get 6 right in a row', '#practice/smart'], lab: [1, 'Finish a lab', '#labs'], race: [1, 'Race Gomo', '#race'], cars: [5, 'Solve 5 junctions', '#practice/cars'] };
  const did = () => { if (s.did.day !== day()) s.did = { day: day(), n: {}, paid: [] }; return s.did; };
  function missions() {
    const n = Math.floor(new Date(day() + 'T12:00').getTime() / DAY), d = did();
    return [['lesson', 'lab'][n % 2], ['right', 'row', 'cars'][n % 3], ['race', 'lab', 'race', 'lesson'][n % 4]].reduce((a, k) => (a.push(a.includes(k) ? 'race' : k), a), []).map((k) => ({ k, goal: MISSIONS[k][0], text: MISSIONS[k][1], href: MISSIONS[k][2], now: Math.min(d.n[k] || 0, MISSIONS[k][0]), done: d.paid.includes(k) }));
  }
  function count(k, n = 1, best) { // best: keep the highest instead of adding up
    const d = did(); d.n[k] = best ? Math.max(d.n[k] || 0, n) : (d.n[k] || 0) + n;
    for (const m of missions()) if (!m.done && m.now >= m.goal) { d.paid.push(m.k); points(15); if (Z.onMission) Z.onMission(m); }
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
    ['race', 'Faster than a goat', 'Beat Gomo in a race', () => s.race >= 1],
    ['labs', 'Lab goat', 'Finish every lab', () => Z.labs.every((l) => s.labs[l.id])],
    ['units', 'All units tested', 'Pass every unit test', () => Z.course.units.every((u) => s.tests[u.t] >= 9)],
  ];
  function badges() { const now = BADGES.filter((b) => !s.badges.includes(b[0]) && b[3]()); now.forEach((b) => s.badges.push(b[0])); save(); return now; }
  Z.store = { get s() { return s; }, get ok() { return ok; }, save, day, today, points, answer, missions, count, streak, skill, seen, ready, due, mistakes, level, badges, BADGES,
    export: () => btoa(unescape(encodeURIComponent(JSON.stringify(s)))),
    import: (t) => { const n = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (!n || n.v !== 1 || typeof n.xp !== 'number' || typeof n.q !== 'object' || !Array.isArray(n.exams)) throw new Error('not a save code'); s = { ...fresh(), ...n }; save(); },
    reset: () => { s = fresh(); save(); } };
})();
