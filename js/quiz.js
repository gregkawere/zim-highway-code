/* Shows a question, marks it and explains it. Used by lessons, practice, unit tests and mock exams. */
(function () {
  const Z = window.ZHC, S = Z.store;
  const el = (Z.el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; });
  const shuffle = (Z.shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; });
  Z.pick = (a) => a[Math.floor(Math.random() * a.length)];
  Z.esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let ac; Z.beep = (good) => {
    if (!S.s.sound) return;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); (good ? [523, 784] : [220, 175]).forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.11; o.type = good ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.13, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.2); }); } catch (e) { /* no sound on this device */ }
  };
  Z.speak = (text) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-ZA'; u.rate = 0.92; speechSynthesis.speak(u); } catch (e) { /* not available */ } };
  Z.quiet = () => { try { speechSynthesis.cancel(); } catch (e) { /* not available */ } };

  Z.art = (q) => (q.sc ? `<div class="art scene">${Z.junction.scene(q.sc)}</div>` : q.pair ? `<div class="art">${Z.picPair(...q.pair)}</div>` : q.pic ? `<div class="art">${Z.pic(q.pic)}</div>` : '');
  Z.describe = (q) => {
    if (q.sc) return 'Junction seen from above. ' + q.sc.cars.map((c) => `Car ${c.n} comes from the ${['north', 'east', 'south', 'west'][c.arm]}${c.circ ? ', already in the circle' : c.go === 'ahead' ? ', going straight on' : ', turning ' + c.go}`).join('. ') + '.';
    return [q.pic, ...(q.pair || [])].filter(Boolean).map((p) => (Z.course.pics[p] || { look: 'A road sign from past papers' }).look).join('; ');
  };
  const option = (o) => (o[0] === '@' ? `<span class="optpic" role="img" aria-label="${Z.esc(Z.course.pics[o.slice(1)].look)}">${Z.pic(o.slice(1))}</span>` : `<span>${o}</span>`);
  Z.source = (q) => (q.p === 0 ? 'From past papers, not in the Highway Code' : q.p === 'cover' ? 'Highway Code, back cover' : `Highway Code, page ${q.p}`);

  /* order: a fixed option order, so an exam looks the same after a reload */
  Z.question = function (q, { order, chosen, exam, onPick, tag = '' } = {}) {
    order = order || shuffle([0, 1, 2]);
    const pics = q.o[0][0] === '@';
    const box = el(`<section class="question"><div class="qhead">${tag ? `<span class="tag">${tag}</span>` : ''}<button class="iconbtn say" type="button" aria-label="Read aloud">${Z.icon('sound')}</button></div>${Z.art(q)}${q.sc || q.pic || q.pair ? `<p class="vh">${Z.esc(Z.describe(q))}</p>` : ''}<h2 tabindex="-1">${q.q}</h2><div class="options ${pics ? 'pics' : ''}">${order.map((i, n) => `<button type="button" class="option" data-i="${i}"><b>${n + 1}</b>${option(q.o[i])}</button>`).join('')}</div></section>`);
    const buttons = [...box.querySelectorAll('.option')];
    const mark = (i) => buttons.forEach((b) => { b.setAttribute('aria-pressed', +b.dataset.i === i); b.classList.toggle('chosen', +b.dataset.i === i); });
    if (chosen !== undefined && chosen !== null) mark(chosen);
    let done = false;
    const choose = (i) => {
      if (done) return;
      if (exam) { mark(i); onPick(i); return; }
      done = true; buttons.forEach((b) => { const k = +b.dataset.i; b.disabled = true; if (k === 0) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); });
      Z.beep(i === 0); onPick(i);
    };
    buttons.forEach((b) => (b.onclick = () => choose(+b.dataset.i)));
    box.querySelector('.say').onclick = () => Z.speak(`${q.sc ? Z.describe(q) : ''} ${q.q} ${pics ? '' : order.map((i, n) => `${n + 1}: ${q.o[i]}.`).join(' ')}`);
    box.key = (k) => { const n = '123'.indexOf(k) >= 0 ? '123'.indexOf(k) : 'abc'.indexOf(k.toLowerCase()); if (k && n >= 0 && buttons[n]) choose(+buttons[n].dataset.i); };
    return box;
  };

  const GOOD = ['Yes!', 'Correct.', 'Sharp!', 'Well read.', 'Safe driving.'], BAD = ['Not quite.', 'Careful.', 'Look again.'];
  /* A run of cards and questions. steps: { card: html } or { q }. Missed questions come back at the end. */
  Z.run = function (root, { title, steps, onEnd, onQuit, tag }) {
    let i = 0, first = 0, asked = 0, combo = 0; const queue = steps.slice(), total = () => queue.length, missed = [], tries = new Map();
    root.innerHTML = '';
    const shell = el(`<div class="run"><header><button class="iconbtn quit" type="button" aria-label="Stop and go back">${Z.icon('x')}</button><div class="track" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100"><i></i></div><span class="combo" aria-live="polite"></span></header><main></main><footer></footer></div>`);
    root.append(shell); const main = shell.querySelector('main'), foot = shell.querySelector('footer'), bar = shell.querySelector('.track i');
    shell.querySelector('.quit').onclick = onQuit;
    let current = null, next = null;
    const button = (label, cls = '') => { foot.innerHTML = `<button type="button" class="btn go ${cls}">${label}</button>`; next = step; foot.querySelector('button').onclick = () => next(); };
    const progress = () => { const p = Math.round(100 * i / total()); bar.style.width = p + '%'; bar.parentNode.setAttribute('aria-valuenow', p); };
    function step() { i++; show(); }
    function show() {
      Z.quiet(); progress(); foot.className = ''; foot.innerHTML = ''; next = null; current = null;
      if (i >= total()) return onEnd({ first, asked, missed });
      const s = queue[i]; main.innerHTML = '';
      if (s.card) { const c = el(`<section class="card">${s.card}</section>`); main.append(c); const say = c.querySelector('.say'); if (say) say.onclick = () => Z.speak([...c.querySelectorAll('.fact, .bubble p')].map((x) => x.textContent).join(' ')); button('Continue'); foot.querySelector('button').focus({ preventScroll: true }); }
      else {
        const again = tries.has(s.q.id);
        current = Z.question(s.q, { tag: again ? 'Try again' : tag ? tag(s.q) : '', onPick: (k) => {
          const right = k === 0; if (!again) S.answer(s.q, right); // only the first try counts for what you know
          if (!again) { asked++; if (right) { first++; combo++; } else { combo = 0; missed.push(s.q); } } else if (!right) combo = 0;
          if (right) { S.points(again ? 5 : 10); S.count('row', combo, true); } else if ((tries.get(s.q.id) || 0) < 2) queue.push(s);
          tries.set(s.q.id, (tries.get(s.q.id) || 0) + 1); S.save();
          shell.querySelector('.combo').textContent = combo >= 3 ? `${combo} in a row` : '';
          foot.className = right ? 'good' : 'bad';
          foot.innerHTML = `<div class="feedback" role="status">${Z.gomo(right ? (combo >= 3 ? 'cheer' : 'happy') : 'think', 'small')}<div><strong>${Z.pick(right ? GOOD : BAD)}</strong><p>${s.q.w}</p><small>${Z.source(s.q)}</small>${!right && Z.course.facts[s.q.k] ? `<p class="because"><b>Why?</b> ${Z.course.facts[s.q.k].why}</p>` : ''}</div></div><button type="button" class="btn go">Continue</button>`;
          next = step; foot.querySelector('button').onclick = () => step(); foot.querySelector('button').focus({ preventScroll: true });
        } });
        main.append(current); current.querySelector('h2').focus({ preventScroll: true });
      }
      window.scrollTo(0, 0);
    }
    Z.onkey = (k) => { if (k === 'Enter') { if (next && document.activeElement.tagName !== 'BUTTON') next(); } else if (current && !next) current.key(k); };
    show();
  };
})();
