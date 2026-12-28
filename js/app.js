/* Screens: Learn, Practise, Labs, Exams and Me. The address after # says which one is open. */
(function () {
  const Z = window.ZHC, S = Z.store, C = Z.course, el = Z.el, esc = Z.esc, app = document.getElementById('app');
  const unit = (t) => C.units.find((u) => u.t === t), done = (t, i) => S.s.lessons[`${t}.${i}`];
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const TABS = [['learn', 'Learn', 'road'], ['practise', 'Practise', 'target'], ['labs', 'Labs', 'flask'], ['exams', 'Exams', 'paper'], ['me', 'Me', 'goat']];
  const BADGE = { system: 'children', position: 'keepleft', junctions: 'crossroad', signs: 'stop', lights: 'green', speed: 'speed100', overtaking: 'noovertake', signals: 'polfront', driver: 'headlamp', night: 's_night', people: 'cyclesfeet', cycles: 'cyclesonly', incidents: 'railway', heavy: 'length', vehicle: 's_car', extra: 'general' };
  // A picture beside a fact, where it helps
  const SHOW = { 'system-02': 'keepleft', 'system-14': 'children', 'system-13': 'general', 'position-05': 'keepleft', 'position-09': 'solid', 'position-10': 'crossroad', 'junctions-03': 'yellowarrows', 'junctions-09': 'box', 'junctions-18': 'stop4', 'junctions-22': 'stop', 'junctions-23': 'yield', 'junctions-21': 'green', 'junctions-24': 'zebra', 'junctions-13': 'crossroad', 'overtaking-01': 'noovertake', 'overtaking-02': 'nogoodsovertake', 'overtaking-15': 'solid', 'overtaking-19': 'railway', 'overtaking-20': 'zebra', 'overtaking-21': 'crossroad', 'speed-02': 'speed100', 'speed-03': 'speed100', 'speed-04': 'endtoll', 'speed-10': 'children', 'signals-03': 'handslow', 'signals-04': 'handright', 'signals-05': 'handleft', 'signals-06': 'bikeleft', 'signals-07': 'handstop', 'signals-08': 'handpass', 'signals-14': 'polfront', 'signals-15': 'polback', 'signals-16': 'polboth', 'signals-13': 'polgo', 'signals-18': 'tellleft', 'signals-19': 'tellahead', 'signals-22': 'nonoise', 'driver-24': 'zebra', 'night-01': 'headlamp', 'cycles-07': 'cyclesonly', 'heavy-07': 's_goods', 'heavy-09': 's_danger', 'heavy-14': 's_abnormal', 'incidents-24': 'railway', 'incidents-21': 'general', 'signs-01': 'speed100', 'signs-02': 'children', 'signs-04': 'buslane', 'signs-05': 'nobuses', 'signs-06': 'busreserve', 'signs-07': 's_time', 'signs-08': 'crossroad', 'signs-09': 'direction3', 'signs-10': 'stop', 'signs-11': 'stop', 'signs-12': 'stop', 'signs-13': 'railway', 'signs-15': 'stopyield', 'signs-16': 'yield', 'signs-17': 'yield', 'signs-18': 's_bus', 'signs-19': 's_car', 'signs-20': 's_minibus', 'signs-22': 's_goods', 'signs-23': 's_abnormal', 'signs-24': 'general', 'lights-01': 'amber', 'lights-02': 'redleft', 'lights-04': 'red', 'lights-05': 'green', 'lights-06': 'flashamber', 'lights-07': 'redleft', 'lights-11': 'flashspeed', 'lights-13': 'broken', 'lights-14': 'solid', 'lights-15': 'minebroken', 'lights-16': 'doublesolid', 'lights-17': 'stopline', 'lights-18': 'zebra', 'lights-19': 'zebra', 'lights-20': 'yellowarrows', 'lights-21': 'yellowarrows', 'lights-22': 'yellowkerb', 'lights-23': 'solid', 'vehicle-16': 's_towed' };

  let view = 'learn';
  function frame(tab, body, cls = '') {
    Z.onkey = null; Z.quiet(); document.body.classList.remove('full');
    app.innerHTML = `<nav class="tabs" aria-label="Main">${TABS.map(([id, l, ic]) => `<a href="#${id}" ${id === tab ? 'aria-current="page"' : ''}>${Z.icon(ic)}<span>${l}</span></a>`).join('')}</nav><main class="page ${cls}" id="main">${body}</main>`;
    window.scrollTo(0, 0); return app.querySelector('main');
  }
  const full = () => { document.body.classList.add('full'); app.innerHTML = ''; return app; };
  const toast = (html) => { const t = el(`<div class="toast" role="status">${html}</div>`); document.body.append(t); setTimeout(() => t.remove(), 5200); };
  const newBadges = () => S.badges().forEach((b, i) => setTimeout(() => toast(`${Z.icon('medal')}<span>New badge: <b>${b[1]}</b></span>`), i * 900));

  // ---- Learn
  // Topics missed in the quick check come first
  const inOrder = () => [...S.s.start.map(unit).filter(Boolean), ...C.units.filter((u) => !S.s.start.includes(u.t))];
  function nextLesson() { for (const u of inOrder()) for (let i = 0; i < u.lessons.length; i++) if (!done(u.t, i)) return { u, i }; return null; }
  const daysLeft = () => { if (!S.s.test) return null; const d = Math.round((new Date(S.s.test + 'T00:00') - new Date(S.day() + 'T00:00')) / 864e5); return d >= 0 ? d : null; };
  function plan() { // what to do today
    const n = nextLesson(), due = S.due().length, d = daysLeft(), weak = C.units.filter((u) => S.seen(u.t) >= 6).sort((a, b) => S.skill(a.t) - S.skill(b.t))[0];
    if (due >= 10) return ['#practice/smart', `Review ${Math.min(due, 15)} questions`, 'You saw these before, and they are ready to come back.'];
    if (d !== null && d <= 7) return ['#exams', 'Take a mock exam', `Your test is ${d === 0 ? 'today' : `in ${plural(d, 'day')}`}. Practise under test conditions.`];
    if (weak && S.skill(weak.t) < 0.7 && S.today() > 0) return [`#practice/${weak.t}`, `Practise: ${weak.title}`, 'This is your weakest topic at the moment.'];
    if (n) return [`#lesson/${n.u.t}/${n.i}`, n.u.lessons[n.i].title, `Next lesson, in “${n.u.title}”. About 4 minutes.`];
    return ['#exams', 'Take a mock exam', 'You have finished every lesson.'];
  }
  function learn() {
    const [href, title, sub] = plan(), d = daysLeft(), goal = Math.min(1, S.today() / S.s.goal), nxt = nextLesson(), isNew = !S.s.xp && !S.s.name && !S.s.test;
    const hello = S.s.name ? `Mhoro, ${esc(S.s.name)}!` : 'Mhoro!';
    const units = C.units.map((u, k) => {
      const n = u.lessons.length + 1, H = 92, X = (i) => 160 + Math.round(Math.sin((i + k * 1.7) * 1.05) * 82), Yy = (i) => 46 + i * H;
      const pts = Array.from({ length: n }, (_, i) => [X(i), Yy(i)]); const path = pts.map(([x, y], i) => (i ? `C${pts[i - 1][0]} ${y - H / 2} ${x} ${y - H / 2} ${x} ${y}` : `M${x} ${y}`)).join('');
      const got = u.lessons.filter((_, i) => done(u.t, i)).length;
      const node = u.lessons.map((l, i) => { const f = done(u.t, i), cur = nxt && nxt.u === u && nxt.i === i, right = X(i) < 160; return `<li style="top:${Yy(i)}px;left:${X(i)}px" class="${right ? 'r' : 'l'}"><a class="node ${f ? 'done' : ''} ${cur ? 'cur' : ''}" href="#lesson/${u.t}/${i}"><i>${f ? Z.icon('tick') : i + 1}</i><span>${l.title}${f ? `<small>${'★'.repeat(f)}${'☆'.repeat(3 - f)}</small>` : ''}</span></a>${cur ? `<div class="here">${Z.gomo('drive')}</div>` : ''}</li>`; }).join('');
      const t = S.s.tests[u.t], last = u.lessons.length;
      return `<section class="unit" id="unit-${u.t}"><header><div class="unitsign">${Z.pic(BADGE[u.t])}</div><div><h2>${u.title}</h2><p>${u.can}.</p><small>${got} of ${plural(u.lessons.length, 'lesson')} done</small></div></header><ol class="path" style="height:${Yy(last) + 58}px"><svg class="roadline" viewBox="0 0 320 ${Yy(last) + 58}" aria-hidden="true"><path d="${path}" class="tar"/><path d="${path}" class="dash"/></svg>${node}<li style="top:${Yy(last)}px;left:${X(last)}px" class="${X(last) < 160 ? 'r' : 'l'}"><a class="node test ${t >= 9 ? 'done' : ''}" href="#test/${u.t}"><i>${t >= 9 ? Z.icon('tick') : Z.icon('flag')}</i><span>Unit test${t !== undefined ? `<small>Best: ${t} of 10</small>` : '<small>10 questions</small>'}</span></a></li></ol></section>`;
    }).join('');
    const m = frame('learn', `<header class="hero">${hills()}<div class="herotext"><h1>${hello}</h1><p>${isNew ? 'I am Gomo. I will take you up the mountain, from your first road sign to 22 out of 25.' : d === 0 ? 'Your test is today. Breathe, read twice, and go.' : d ? `${plural(d, 'day')} to your test.` : 'Ready for the road?'}</p></div><div class="herogoat">${Z.gomo(isNew ? 'cheer' : goal >= 1 ? 'cheer' : 'happy')}</div></header>
      <div class="stats"><div><b>${S.streak()}</b><span>day streak</span></div><div><b>${S.s.xp}</b><span>points</span></div><div class="goal"><b>${S.today()}<small>/${S.s.goal}</small></b><span>today</span><i style="--p:${goal * 100}%"></i></div></div>
      <a class="next" href="${href}"><div><small>${isNew ? 'Start here' : 'Do this next'}</small><b>${title}</b><span>${sub}</span></div>${Z.icon('play')}</a>
      ${isNew ? `<a class="tile quick" href="#practice/check">${Z.icon('target')}<b>Know some of it already?</b><span>Take the quick check: 15 questions, one from each topic. Gomo then plans your lessons around what you missed.</span></a>` : `<section class="missions"><h2>Today’s missions</h2><ul>${S.missions().map((x) => `<li class="${x.done ? 'done' : ''}"><a href="${x.href === '#learn' ? (nxt ? `#lesson/${nxt.u.t}/${nxt.i}` : '#practise') : x.href}"><i>${x.done ? Z.icon('tick') : ''}</i><b>${x.text}</b><small>${x.done ? '+15 points' : `${x.now} of ${x.goal}`}</small></a></li>`).join('')}</ul></section>`}${isNew ? `<form class="setup"><h2>Make it yours</h2><label>Your name<input name="name" maxlength="24" autocomplete="given-name"></label><label>Test date, if you have one<input name="test" type="date" min="${S.day()}"></label><button class="btn">Save</button><p>This stays on your phone. No account needed.</p></form>` : ''}${units}
      <p class="fine">This is a free, independent study tool. It is not made or approved by VID, the Traffic Safety Council of Zimbabwe or the Ministry of Transport. Always study the official Highway Code too.</p>`, 'learn');
    const f = m.querySelector('.setup'); if (f) f.onsubmit = (e) => { e.preventDefault(); S.s.name = f.name.value.trim(); S.s.test = f.test.value; S.save(); learn(); };
  }
  const hills = () => `<svg class="hills" viewBox="0 -90 700 280" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0-90h700v280H0z" fill="#ffd98a"/><circle cx="470" cy="-40" r="26" fill="#fff3cf"/><path d="M0 120l90-52 70 34 110-76 120 84 90-44 110 58 110-40v110H0z" fill="#d8854a"/><path d="M0 150l130-46 120 34 130-52 150 50 170-34v90H0z" fill="#a34a06"/><path d="M430 132q-6-26 22-28 26 0 24 26zM444 106q-2-20 18-21 18 2 16 20zM500 138q-2-18 16-18 16 2 14 20z" fill="#7c3a0a"/><path d="M0 166q180-34 360-12t340-10v46H0z" fill="#6d9a4c"/><path d="M250 190q40-26 130-30t120-14l10 2q-30 14-90 20t-60 22z" fill="#4b5156"/></svg>`;

  // ---- A lesson: short cards, a question after each, then harder ones mixed
  function lesson(t, i) {
    const u = unit(t), l = u && u.lessons[i]; if (!l) return go('learn');
    const steps = [], later = [];
    const intro = i === 0 ? `<div class="principle">${Z.gomo('think')}<div><small>Start from the reason</small><p class="fact">${u.why}</p></div></div>` : '';
    if (intro) steps.push({ card: intro });
    const cap = l.items.length > 7 ? 1 : 2;
    l.items.forEach((id, n) => {
      const f = C.facts[id], p = C.pics[id];
      steps.push({ card: p ? `<div class="art big">${Z.pic(id)}</div><p class="fact"><b>${p.name}</b></p><p class="look">${p.look}.</p><div class="src"><small>Highway Code, page ${p.page}</small><button type="button" class="iconbtn say" aria-label="Read aloud">${Z.icon('sound')}</button></div>`
        : `${SHOW[id] ? `<div class="art">${Z.pic(SHOW[id])}</div>` : ''}<p class="fact">${f.text}</p><div class="src"><small>Highway Code, ${f.page === 'cover' ? 'back cover' : 'page ' + f.page}</small><button type="button" class="iconbtn say" aria-label="Read aloud">${Z.icon('sound')}</button></div><div class="says">${Z.gomo(['happy', 'think'][n % 2])}<div class="bubble"><small>Gomo says why</small><p>${f.why}</p></div></div>` });
      const qs = Z.bank.filter((q) => q.k === id).sort((a, b) => a.d - b.d || Math.random() - 0.5);
      if (qs[0]) steps.push({ q: qs[0] }); if (cap > 1 && qs.length > 1) later.push({ q: Z.pick(qs.slice(1)) });
    });
    const scenes = l.lab === 'junction' ? Z.shuffle(Z.bank.filter((q) => q.sc && { 1: ['scene-open', 'scene-amber'], 2: ['scene-stop', 'scene-yield', 'scene-fourway'], 3: ['scene-circle'] }[i]?.includes(q.k))).slice(0, 4).map((q) => ({ q })) : [];
    steps.push(...Z.shuffle(later).slice(0, 5), ...scenes);
    Z.run(full(), { title: l.title, steps, onQuit: () => go('learn'), onEnd: ({ first, asked }) => {
      const stars = first === asked ? 3 : first / asked >= 0.75 ? 2 : 1, key = `${t}.${i}`, had = S.s.lessons[key] || 0; S.s.lessons[key] = Math.max(had, stars); S.points(20); S.count('lesson');
      const nx = u.lessons[i + 1] ? `#lesson/${t}/${i + 1}` : `#test/${t}`;
      finish({ mood: stars === 3 ? 'cheer' : 'happy', title: stars === 3 ? 'No mistakes!' : 'Lesson finished', big: '★'.repeat(stars) + '☆'.repeat(3 - stars), text: `${first} of ${asked} right the first time.`, links: [[nx, u.lessons[i + 1] ? 'Next lesson' : 'Take the unit test'], ...(l.lab && labOf(l.lab) ? [[`#lab/${l.lab}`, `Try it: ${labOf(l.lab).title}`]] : []), ['#learn', 'Back to the road']] });
    } });
  }
  const labOf = (id) => Z.labs.find((l) => l.id === id);
  function finish({ mood, title, big, text, extra = '', links }) {
    const goal = S.today() >= S.s.goal; full().append(el(`<main class="finish"><div class="goatbig">${Z.gomo(mood)}</div><h1 tabindex="-1">${title}</h1><p class="big">${big}</p><p>${text}</p>${goal ? '<p class="goaldone">Today’s goal is done.</p>' : `<p class="fine">${S.today()} of ${S.s.goal} points today</p>`}${extra}<div class="stack">${links.map(([h, l], i) => `<a class="btn ${i ? '' : 'go'}" href="${h}">${l}</a>`).join('')}</div></main>`));
    app.querySelector('h1').focus({ preventScroll: true }); window.scrollTo(0, 0); newBadges();
  }
  function unitTest(t) {
    const u = unit(t); if (!u) return go('learn');
    const qs = Z.shuffle(Z.bank.filter((q) => q.t === t)).slice(0, 10);
    Z.run(full(), { title: u.title, steps: qs.map((q) => ({ q })), tag: () => 'Unit test', onQuit: () => go('learn'), onEnd: ({ first, asked, missed }) => {
      S.s.tests[t] = Math.max(S.s.tests[t] || 0, first); const pass = first >= 9; if (pass) S.points(30); S.save(); const k = C.units.indexOf(u) + 1;
      finish({ mood: pass ? 'cheer' : 'think', title: pass ? 'Unit passed' : 'Not yet', big: `${first} of ${asked}`, text: pass ? 'The real test asks for 22 of 25. You are at that level here.' : 'You need 9 of 10. Practise the topic, then try again.', extra: review(missed), links: pass && C.units[k] ? [[`#lesson/${C.units[k].t}/0`, 'Next unit'], ['#learn', 'Back to the road']] : [[`#practice/${t}`, 'Practise this topic'], ['#learn', 'Back to the road']] });
    } });
  }
  const review = (qs) => (qs.length ? `<details class="review"><summary>Look at ${plural(qs.length, 'mistake')}</summary>${qs.map((q) => reviewItem(q)).join('')}</details>` : '');
  const reviewItem = (q, chosen) => `<article>${Z.art(q)}<h3>${q.q}</h3>${chosen !== undefined && chosen !== 0 ? `<p class="was">Your answer: ${chosen === null ? 'none' : optText(q.o[chosen])}</p>` : ''}<p class="ans">Correct: ${optText(q.o[0])}</p><p>${q.w}</p><small>${Z.source(q)}</small></article>`;
  const optText = (o) => (o[0] === '@' ? `<span class="mini">${Z.pic(o.slice(1))}</span>` : o);

  // ---- Practise
  function practise() {
    const due = S.due().length, bad = S.mistakes().length;
    frame('practise', `<h1>Practise</h1><p class="lead">Questions you miss come back sooner. Questions you know come back later.</p>
      <div class="cards"><a class="tile main" href="#practice/smart">${Z.icon('target')}<b>Smart practice</b><span>${due ? `${due} ready to review, and your weak topics` : '15 questions chosen for you'}</span></a><a class="tile race" href="#race">${Z.gomo('cheer')}<b>Race Gomo</b><span>One minute, quick questions. First to the top wins.</span></a><a class="tile" href="#practice/mistakes" ${bad ? '' : 'aria-disabled="true"'}>${Z.icon('again')}<b>My mistakes</b><span>${bad ? plural(bad, 'question') : 'None yet'}</span></a><a class="tile" href="#practice/cars">${Z.icon('road')}<b>Which car goes first?</b><span>Junction questions</span></a><a class="tile" href="#practice/extra">${Z.icon('paper')}<b>Past-paper extras</b><span>${Z.extra.length} questions that are not in the Code</span></a><a class="tile" href="#signs">${Z.icon('sign')}<b>Road sign book</b><span>${Object.keys(C.pics).length} signs, signals and markings</span></a><a class="tile" href="notes.html">${Z.icon('book')}<b>The whole Code in notes</b><span>${Object.keys(C.facts).length} rules in simple words</span></a></div>
      <h2>By topic</h2><ul class="topics">${C.units.map((u) => { const n = S.seen(u.t), p = n ? Math.round(S.skill(u.t) * 100) : 0; return `<li><a href="#practice/${u.t}"><span class="ts">${Z.pic(BADGE[u.t])}</span><span class="tt"><b>${u.title}</b><span class="meter"><i style="width:${p}%"></i></span></span><small>${n ? p + '%' : 'New'}</small></a></li>`; }).join('')}</ul>`);
  }
  function practice(kind) {
    let qs, tag;
    if (kind === 'extra') { qs = Z.shuffle(Z.extra).slice(0, 15); tag = () => 'Past papers'; }
    else if (kind === 'check') qs = Z.shuffle(C.units.map((u) => Z.pick(Z.bank.filter((q) => q.t === u.t && !q.sc && q.d < 3))));
    else if (kind === 'cars') qs = Z.shuffle(Z.bank.filter((q) => q.sc)).slice(0, 15);
    else if (kind === 'mistakes') { qs = Z.shuffle(S.mistakes()).slice(0, 15); if (!qs.length) return go('practise'); }
    else if (unit(kind)) qs = [...Z.shuffle(Z.bank.filter((q) => q.t === kind && !(S.s.q[q.id] || [])[0])), ...Z.shuffle(Z.bank.filter((q) => q.t === kind))].filter((q, i, a) => a.indexOf(q) === i).slice(0, 15);
    else {
      qs = Z.shuffle(S.due()).slice(0, 8); const have = new Set(qs), w = C.units.map((u) => ({ t: u.t, x: (1.05 - S.skill(u.t)) ** 2 * (S.seen(u.t) || S.s.xp === 0 ? 1 : 0.5) }));
      while (qs.length < 15) { let r = Math.random() * w.reduce((a, b) => a + b.x, 0); const t = (w.find((x) => (r -= x.x) <= 0) || w[0]).t; const q = Z.pick(Z.bank.filter((x) => x.t === t)); if (!have.has(q)) { have.add(q); qs.push(q); } }
    }
    Z.run(full(), { title: 'Practice', steps: qs.map((q) => ({ q })), tag, onQuit: () => go(kind === 'check' ? 'learn' : 'practise'), onEnd: ({ first, asked, missed }) => {
      if (kind === 'check') {
        S.s.start = C.units.map((u) => u.t).filter((t) => missed.some((q) => q.t === t)); S.save(); const nx = nextLesson();
        return finish({ mood: 'cheer', title: 'Your plan is ready', big: `${first} of ${asked}`, text: missed.length ? 'Your lessons now start with the topics you missed.' : 'You already know a lot. Try a mock exam to be sure.', extra: missed.length ? `<ul class="topics small">${S.s.start.map((t) => `<li><span class="tt"><b>${unit(t).title}</b></span></li>`).join('')}</ul>${review(missed)}` : '', links: missed.length && nx ? [[`#lesson/${nx.u.t}/${nx.i}`, 'Start my first lesson'], ['#learn', 'See the road']] : [['#exams', 'Take a mock exam'], ['#learn', 'See the road']] });
      }
      finish({ mood: first / asked > 0.85 ? 'cheer' : 'happy', title: 'Practice done', big: `${first} of ${asked}`, text: missed.length ? 'The ones you missed will come back soon.' : 'Every one right the first time.', extra: review(missed), links: [[`#practice/${kind}?${Date.now()}`, 'Practise again'], ['#practise', 'Done']] });
    } });
  }
  /* Race: 60 seconds up the mountain. Each right answer is one step. Gomo gets faster every time you beat him. */
  const TOP = 12;
  function race() {
    const root = full(), pace = Math.max(3, 6.5 - S.s.race * 0.35), pool = Z.shuffle(Z.bank.filter((q) => !q.sc && q.d === 1 && q.q.length < 90 && q.o.every((o) => o.length < 48))); let me = 0, n = 0, t0, over = false;
    root.append(el(`<div class="labrun race"><header><a class="iconbtn" href="#practise" aria-label="Stop the race">${Z.icon('x')}</a><h1>Race Gomo</h1><span class="clock" role="timer">60</span></header><div class="hill"><svg viewBox="0 0 360 150" aria-hidden="true"><path d="M0 0h360v150H0z" fill="#ffd98a"/><path d="M0 150L330 22l30 20v108z" fill="#a34a06"/><path d="M0 150L330 40l30 16v94z" fill="#6d9a4c"/><path d="M330 22V2l20 6-20 6" fill="#c21d27" stroke="#231a14" stroke-width="2"/></svg><span class="climb goat" title="Gomo">${Z.gomo('happy')}</span><span class="climb you">You</span></div><main><div class="labintro"><p class="lead">You have 60 seconds. ${TOP} right answers take you to the flag. Gomo takes a step every ${+pace.toFixed(1)} seconds. After a wrong answer you wait a moment, so read before you tap.</p><button type="button" class="btn go">Start</button></div></main></div>`));
    const main = root.querySelector('main'), ck = root.querySelector('.clock'), put = (c, k) => { const p = Math.min(1, k / TOP), e = root.querySelector(c); e.style.left = 4 + p * 80 + '%'; e.style.bottom = 2 + p * 70 + '%'; };
    put('.goat', 0); put('.you', 0);
    const end = (why) => {
      if (over) return; over = true; clearInterval(clock); const won = me >= TOP; if (won) S.s.race++; S.points(me * 3 + (won ? 20 : 0)); S.count('race');
      finish({ mood: won ? 'happy' : 'cheer', title: won ? 'You beat the goat!' : why, big: `${me} right`, text: won ? `You reached the flag in ${Math.round((Date.now() - t0) / 1000)} seconds. Next time Gomo climbs faster.` : 'Goats are good on mountains. Try again.', links: [[`#race?${Date.now()}`, 'Race again'], ['#practise', 'Done']] });
    };
    const ask = () => {
      if (over || !main.isConnected) return; const q = pool[n++ % pool.length]; main.innerHTML = '';
      const box = Z.question(q, { onPick: (k) => { if (k === 0) { me++; put('.you', me); } if (me >= TOP) return setTimeout(end, 350); setTimeout(ask, k === 0 ? 300 : 1800); } });
      main.append(box); Z.onkey = (k) => box.key(k); box.querySelector('h2').focus({ preventScroll: true });
    };
    const b = root.querySelector('.go'); b.focus({ preventScroll: true });
    b.onclick = () => { t0 = Date.now(); clock = setInterval(() => { if (!ck.isConnected) return clearInterval(clock); const t = (Date.now() - t0) / 1000, g = Math.floor(t / pace); ck.textContent = Math.max(0, Math.ceil(60 - t)); ck.classList.toggle('low', t > 50); put('.goat', g); if (me >= TOP) return; if (g >= TOP) end('Gomo got there first'); else if (t >= 60) end('Time is up'); }, 200); ask(); };
  }
  const GROUPS = { control: 'Stop and yield', command: 'Commands: you must', prohibition: 'Prohibitions: you may not', reservation: 'Reservations and areas', derestriction: 'End of a rule', warning: 'Warnings', guidance: 'Guidance', light: 'Traffic lights', marking: 'Road markings', hand: 'Driver and rider hand signals', police: 'Police signals', plate: 'Small plates below a main sign' };
  function signs() {
    const m = frame('practise', `<a class="back" href="#practise">${Z.icon('back')}Practise</a><h1>Road sign book</h1><label class="search">Find a sign<input type="search" placeholder="for example: bus, stop, yellow"></label>${Object.entries(GROUPS).map(([g, t]) => `<section class="book"><h2>${t}</h2><ul>${Object.entries(C.pics).filter(([, p]) => p.group === g).map(([id, p]) => `<li data-t="${esc((p.name + ' ' + p.look).toLowerCase())}"><span class="bs">${Z.pic(id)}</span><b>${p.name}</b><small>Page ${p.page}</small></li>`).join('')}</ul></section>`).join('')}<p class="none" hidden>No sign matches that word.</p>`);
    m.querySelector('input').oninput = (e) => { const w = e.target.value.trim().toLowerCase(); let n = 0; m.querySelectorAll('.book').forEach((s) => { let k = 0; s.querySelectorAll('li').forEach((li) => { li.hidden = !li.dataset.t.includes(w); if (!li.hidden) k++; }); s.hidden = !k; n += k; }); m.querySelector('.none').hidden = !!n; };
  }

  // ---- Labs
  function labs() {
    const ART = { drive: Z.gomo('drive'), junction: `<span class="sc">${Z.junction.scene({ type: 'open', major: 0, cars: [{ n: 'A', arm: 2, go: 'ahead' }, { n: 'B', arm: 1, go: 'ahead' }] })}</span>`, gap: Z.pic('minebroken'), robot: Z.pic('amber'), lines: Z.pic('minesolid'), overtake: Z.pic('noovertake'), signs: Z.pic('yield'), stopping: Z.pic('speed100'), signals: Z.pic('handslow'), night: Z.pic('headlamp'), parking: Z.pic('yellowkerb'), triangle: Z.pic('general') };
    frame('labs', `<h1>Labs</h1><p class="lead">Try the rules out on a pretend road, where a mistake costs nothing.</p><div class="labs">${Z.labs.map((l) => { const b = S.s.labs[l.id]; return `<a class="lab ${l.id === 'drive' ? 'wide' : ''}" href="#lab/${l.id}"><span class="la">${ART[l.id]}</span><span><b>${l.title}</b><span>${l.text}</span>${b ? `<small>Best: ${b[0]} of ${b[1]}</small>` : ''}</span></a>`; }).join('')}</div>`);
  }
  function labScreen(id) {
    const l = labOf(id); if (!l) return go('labs');
    const root = full(); root.append(el(`<div class="labrun"><header><a class="iconbtn" href="#labs" aria-label="Back to labs">${Z.icon('x')}</a><h1>${l.title}</h1></header><main><div class="labintro"><div class="goatbig">${Z.gomo(id === 'drive' ? 'drive' : 'happy')}</div><p class="lead">${l.text}</p><div class="law"><small>The rule, page ${l.page}</small><p>${l.why}</p></div><button type="button" class="btn go">Start</button></div></main></div>`));
    const m = root.querySelector('main'), b = m.querySelector('.go'); b.focus({ preventScroll: true });
    b.onclick = () => { m.innerHTML = '<div class="labbody"></div>'; l.run(m.firstChild, (good, n) => {
      Z.onkey = null; const old = S.s.labs[id]; if (!old || good / n > old[0] / old[1]) S.s.labs[id] = [good, n]; S.points(good * 5); S.count('lab'); const p = good / n;
      finish({ mood: p === 1 ? 'cheer' : p > 0.6 ? 'happy' : 'think', title: p === 1 ? 'Perfect' : 'Lab done', big: `${good} of ${n}`, text: l.why, links: [[`#lab/${id}?${Date.now()}`, 'Do it again'], ['#labs', 'More labs']] });
    }); };
  }

  // ---- Exams
  const PASS = 22, TIMES = [0, 8, 15, 25];
  function exams() {
    const e = S.s.exam, best = {}; S.s.exams.forEach((x) => { if (x.paper) best[x.paper] = Math.max(best[x.paper] || 0, x.right); });
    const last = S.s.exams.slice(-8), r = Math.round(S.ready() * 100), n = C.units.reduce((a, u) => a + S.seen(u.t), 0);
    const m = frame('exams', `<h1>Mock exams</h1><p class="lead">25 questions, and you need ${PASS} to pass. No hints until you hand in. The 80 papers hold 2,000 questions, and no question is used twice.</p>
      ${e ? `<a class="next" href="#exam/go"><div><small>Not finished</small><b>${e.paper ? 'Paper ' + e.paper : 'Mixed paper'}</b><span>${e.a.filter((x) => x !== null).length} of 25 answered</span></div>${Z.icon('play')}</a>` : ''}
      <div class="ready"><div class="dial" style="--p:${n < 60 ? 0 : r}"><b>${n < 60 ? '–' : r + '%'}</b></div><div><b>Are you ready?</b><p>${n < 60 ? `Answer ${60 - n} more questions in lessons, practice or exams to see your chance of passing.` : `Your estimated chance of ${PASS} or more, from your latest answers in each topic. It is a guide, not a promise.`}</p></div></div>
      ${last.length ? `<h2>Your last exams</h2><ul class="hist">${last.map((x) => `<li class="${x.right >= PASS ? 'good' : 'bad'}"><b>${x.right}</b><small>${x.paper ? 'Paper ' + x.paper : 'Mixed'}</small></li>`).join('')}</ul>` : ''}
      <fieldset class="seg"><legend>Time limit</legend>${TIMES.map((t) => `<button type="button" data-m="${t}" aria-pressed="${S.s.minutes === t}">${t ? t + ' min' : 'None'}</button>`).join('')}</fieldset><p class="fine">We could not find an official time limit in print. Ask at your VID depot, then choose the closest one here.</p>
      <h2>Choose a paper</h2><a class="btn go wide" href="#exam/mix">Mixed paper</a><ol class="papers">${Z.papers.map((_, i) => { const b = best[i + 1]; return `<li><a href="#exam/${i + 1}" class="${b === undefined ? '' : b >= PASS ? 'good' : 'bad'}" aria-label="Paper ${i + 1}${b === undefined ? '' : ', best ' + b + ' of 25'}"><b>${i + 1}</b><small>${b === undefined ? '' : b + '/25'}</small></a></li>`; }).join('')}</ol>`);
    m.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => { S.s.minutes = +b.dataset.m; S.save(); m.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
  }
  let clock;
  function startExam(which) {
    if (which !== 'go') {
      const n = +which; if (which !== 'mix' && !Z.papers[n - 1]) return go('exams');
      if (S.s.exam && S.s.exam.a.some((x) => x !== null) && !confirm('You have an unfinished exam. Start a new one instead?')) return go('exams');
      const parts = Z.papers.flat().map((i) => Z.bank[i]), take = (f, k) => Z.shuffle(parts.filter(f)).slice(0, k), isPic = (q) => q.pic || q.pair || q.o[0][0] === '@';
      const list = which === 'mix' ? [...take((q) => !q.sc && !isPic(q), 13), ...take(isPic, 6), ...take((q) => q.sc, 6)] : Z.papers[n - 1].map((i) => Z.bank[i]);
      S.s.exam = { paper: which === 'mix' ? 0 : n, ids: Z.shuffle(list).map((q) => q.id), o: list.map(() => Z.shuffle([0, 1, 2])), a: list.map(() => null), flag: [], left: S.s.minutes * 60, i: 0 }; S.save(); history.replaceState(null, '', '#exam/go');
    }
    const e = S.s.exam; if (!e) return go('exams');
    const by = new Map(Z.bank.map((q) => [q.id, q])), qs = e.ids.map((id) => by.get(id)); if (qs.some((q) => !q)) { S.s.exam = null; S.save(); return go('exams'); }
    const root = full(); root.append(el(`<div class="exam"><header><a class="iconbtn" href="#exams" aria-label="Save and leave">${Z.icon('x')}</a><b>${e.paper ? 'Paper ' + e.paper : 'Mixed paper'}</b><span class="clock" role="timer"></span></header><main></main><footer><nav class="dots" aria-label="Questions"></nav><div class="two"><button type="button" class="btn prev">Back</button><button type="button" class="btn go nextq">Next</button></div></footer></div>`));
    const main = root.querySelector('main'), dots = root.querySelector('.dots'), ck = root.querySelector('.clock'); let cur;
    const hand = (auto) => {
      const open = e.a.filter((x) => x === null).length; if (!auto && open && !confirm(`${plural(open, 'question')} not answered. Hand in anyway?`)) return;
      clearInterval(clock); const right = e.a.filter((x) => x === 0).length, pass = right >= PASS; qs.forEach((q, i) => S.answer(q, e.a[i] === 0));
      S.s.exams.push({ paper: e.paper, right, at: S.day() }); S.s.exam = null; S.points(right * 4 + (pass ? 50 : 0)); S.save(); history.replaceState(null, '', '#exams/result');
      const topics = {}; qs.forEach((q, i) => { const t = (topics[q.t] = topics[q.t] || [0, 0]); t[1]++; if (e.a[i] === 0) t[0]++; }); const wrong = qs.map((q, i) => [q, e.a[i]]).filter((x) => x[1] !== 0);
      finish({ mood: pass ? 'cheer' : 'think', title: `${auto ? 'Time is up. ' : ''}${pass ? 'You passed' : 'Not yet'}`, big: `${right} of 25`, text: pass ? (right === 25 ? 'Every single one.' : `You need ${PASS}. You have ${right - PASS ? `${right - PASS} to spare` : 'just enough, so keep going'}.`) : `You need ${PASS}. ${plural(PASS - right, 'more right answer')} and you are there.`,
        extra: `<ul class="topics small">${Object.entries(topics).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([t, [g, n]]) => `<li><span class="tt"><b>${unit(t).title}</b><span class="meter"><i style="width:${100 * g / n}%"></i></span></span><small>${g} of ${n}</small></li>`).join('')}</ul>${wrong.length ? `<details class="review" open><summary>${plural(wrong.length, 'mistake')} and why</summary>${wrong.map(([q, a]) => reviewItem(q, a)).join('')}</details>` : ''}`, links: [[wrong.length ? '#practice/mistakes' : '#exams', wrong.length ? 'Practise my mistakes' : 'Another paper'], ['#exams', 'All papers']] });
    };
    const show = () => {
      main.innerHTML = ''; cur = Z.question(qs[e.i], { order: e.o[e.i], chosen: e.a[e.i], exam: true, tag: `Question ${e.i + 1} of 25`, onPick: (k) => { e.a[e.i] = k; S.save(); draw(); } }); main.append(cur); draw(); window.scrollTo(0, 0); cur.querySelector('h2').focus({ preventScroll: true });
    };
    const draw = () => {
      dots.innerHTML = e.a.map((x, i) => `<button type="button" class="${x !== null ? 'has' : ''}" ${i === e.i ? 'aria-current="true"' : ''} aria-label="Question ${i + 1}${x !== null ? ', answered' : ''}">${i + 1}</button>`).join(''); dots.querySelectorAll('button').forEach((b, i) => (b.onclick = () => { e.i = i; S.save(); show(); }));
      root.querySelector('.prev').disabled = e.i === 0; const nx = root.querySelector('.nextq'), all = e.a.every((x) => x !== null); nx.textContent = e.i === 24 || all ? 'Hand in' : 'Next'; nx.onclick = () => (e.i === 24 || all ? hand() : ((e.i++), S.save(), show()));
    };
    root.querySelector('.prev').onclick = () => { if (e.i) { e.i--; S.save(); show(); } };
    Z.onkey = (k) => { if (k === 'ArrowRight' && e.i < 24) { e.i++; show(); } else if (k === 'ArrowLeft' && e.i) { e.i--; show(); } else if (k === 'Enter' && document.activeElement.tagName !== 'BUTTON') root.querySelector('.nextq').click(); else cur.key(k); };
    const timed = e.left > 0; const tick = () => { ck.textContent = `${Math.floor(e.left / 60)}:${String(e.left % 60).padStart(2, '0')}`; ck.classList.toggle('low', e.left < 60); };
    if (timed) { tick(); let end = Date.now() + e.left * 1000; clock = setInterval(() => { if (!ck.isConnected) return clearInterval(clock); e.left = Math.max(0, Math.round((end - Date.now()) / 1000)); if (e.left % 5 === 0) S.save(); tick(); if (!e.left) hand(true); }, 1000); }
    show();
  }

  // ---- Me
  let installer = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installer = e; const b = document.querySelector('.install'); if (b) b.hidden = false; });
  function me() {
    const L = S.level(), s = S.s, p = L.to ? 100 * (s.xp - L.from) / (L.to - L.from) : 100;
    const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return ['SMTWTFS'[d.getDay()], s.days[S.day(d)] || 0]; }), top = Math.max(s.goal, ...week.map((w) => w[1]));
    const m = frame('me', `<div class="mehead">${Z.gomo('happy')}<div><h1>${s.name ? esc(s.name) : 'Your progress'}</h1><p>Level ${L.n}: <b>${L.name}</b></p><span class="meter"><i style="width:${p}%"></i></span><small>${L.to ? `${L.to - s.xp} points to ${L.next}` : 'You reached the top'}</small></div></div>
      ${S.ok ? '' : '<p class="warnbox">This browser is not letting the app save. Your progress will be lost when you close the page.</p>'}
      <h2>This week</h2><div class="week" role="img" aria-label="Points this week: ${week.map((w) => w[1]).join(', ')}">${week.map(([d, n]) => `<div><i style="height:${Math.round(100 * n / top)}%" class="${n >= s.goal ? 'full' : ''}"></i><b>${n || ''}</b><span>${d}</span></div>`).join('')}</div>
      <h2>Badges</h2><ul class="badges">${S.BADGES.map((b) => `<li class="${s.badges.includes(b[0]) ? 'got' : ''}">${Z.icon('medal')}<b>${b[1]}</b><small>${b[2]}</small></li>`).join('')}</ul>
      <h2>Settings</h2><form class="settings"><label>Your name<input name="name" maxlength="24" value="${esc(s.name)}" autocomplete="given-name"></label><label>Test date<input name="test" type="date" value="${esc(s.test)}"></label><label>Points a day<select name="goal">${[30, 60, 120, 200].map((g) => `<option value="${g}" ${s.goal === g ? 'selected' : ''}>${g}: ${{ 30: 'easy', 60: 'steady', 120: 'serious', 200: 'test is close' }[g]}</option>`).join('')}</select></label><label class="check"><input type="checkbox" name="sound" ${s.sound ? 'checked' : ''}>Sounds</label></form>
      <button type="button" class="btn install" ${installer ? '' : 'hidden'}>Install the app</button>
      <details><summary>Move to another phone, or start again</summary><p>Copy this code, open the app on the other phone, paste it there and press Load.</p><textarea class="code" rows="3" aria-label="Save code">${S.export()}</textarea><div class="two"><button type="button" class="btn copy">Copy</button><button type="button" class="btn load">Load</button></div><button type="button" class="btn danger">Erase my progress</button></details>
      <p class="fine">Free and open source, made for <a href="https://bit.ac.zw">Bikita Institute of Technology</a>. <a href="https://github.com/gregkawere/zim-highway-code">See the code or report a mistake</a>. Nothing you do here leaves your phone. This is an independent study tool, not an official one.</p>`);
    const f = m.querySelector('.settings'); f.onsubmit = (e) => e.preventDefault(); f.onchange = () => { s.name = f.name.value.trim(); s.test = f.test.value; s.goal = +f.goal.value; s.sound = f.sound.checked; S.save(); toast('Saved'); };
    m.querySelector('.install').onclick = async (e) => { const b = e.currentTarget; if (installer) { installer.prompt(); await installer.userChoice; installer = null; b.hidden = true; } };
    const code = m.querySelector('.code'); m.querySelector('.copy').onclick = async () => { try { await navigator.clipboard.writeText(code.value); } catch (x) { code.select(); document.execCommand('copy'); } toast('Copied'); };
    m.querySelector('.load').onclick = () => { try { S.import(code.value); toast('Progress loaded'); me(); } catch (x) { toast('That is not a save code'); } };
    m.querySelector('.danger').onclick = () => { if (confirm('Erase all your progress on this phone? This cannot be undone.')) { S.reset(); me(); } };
  }

  Z.onMission = (m) => toast(`${Z.icon('medal')}<span>Mission done: <b>${m.text}</b>. +15 points</span>`);

  // ---- Which screen?
  const go = (v) => { location.hash = '#' + v; };
  function route() {
    clearInterval(clock); const [v = 'learn', a, b] = location.hash.slice(1).split('?')[0].split('/'); view = v || 'learn';
    if (view === 'lesson') lesson(a, +b); else if (view === 'test') unitTest(a); else if (view === 'practice') practice(a); else if (view === 'lab') labScreen(a); else if (view === 'exam') startExam(a); else if (view === 'race') race();
    else ({ learn, practise, labs, exams, me, signs }[view] || learn)();
    document.title = ({ practise: 'Practise', labs: 'Labs', exams: 'Mock exams', me: 'My progress', signs: 'Road sign book' }[view] ? { practise: 'Practise', labs: 'Labs', exams: 'Mock exams', me: 'My progress', signs: 'Road sign book' }[view] + ' | ' : '') + 'Zim Highway Code';
  }
  addEventListener('hashchange', route);
  addEventListener('keydown', (e) => { if (Z.onkey && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) Z.onkey(e.key); });
  route();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
