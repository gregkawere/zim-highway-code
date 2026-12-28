/* Labs where you look at a scene and decide: gap, robot, lines, overtake, signs, junction. */
(function () {
  const Z = window.ZHC, S = Z.store, J = Z.junction, { TAR, GRASS, W, K, Y } = Z.COL;
  Z.labs = [];
  const lab = (id, title, text, why, page, run) => Z.labs.push({ id, title, text, why, page, run });
  Z.addLab = lab;

  /* Rounds of a decision. make(i) gives { art, ask, options: [[label, right]], why }. */
  Z.rounds = (root, n, make, done) => {
    let i = 0, good = 0;
    const next = () => {
      if (i >= n) return done(good, n);
      const r = make(i); i++;
      root.innerHTML = `<div class="labart">${r.art}</div><p class="ask" tabindex="-1">${r.ask}</p><div class="choices">${r.options.map((o, k) => `<button type="button" class="btn" data-k="${k}">${o[0]}</button>`).join('')}</div><div class="labfoot" role="status"><span class="count">${i} of ${n}</span></div>`;
      root.querySelector('.ask').focus({ preventScroll: true });
      const bs = [...root.querySelectorAll('.choices button')];
      const choose = (k) => {
        const ok = r.options[k][1]; if (ok) good++; Z.beep(ok);
        bs.forEach((b, j) => { b.disabled = true; if (r.options[j][1]) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
        if (r.after) r.after(root.querySelector('.labart'), ok);
        root.querySelector('.labfoot').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}">${Z.gomo(ok ? 'happy' : 'think', 'small')}<p><strong>${ok ? 'Right.' : 'Not this time.'}</strong> ${r.why}</p></div><button type="button" class="btn go">${i >= n ? 'Finish' : 'Next'}</button>`;
        const g = root.querySelector('.labfoot button'); g.onclick = next; g.focus({ preventScroll: true });
      };
      bs.forEach((b, k) => (b.onclick = () => choose(k)));
      Z.onkey = (k) => { const b = bs[+k - 1]; if (b && !b.disabled) choose(+k - 1); };
    };
    next();
  };
  const between = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const side = (x, y, c, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><path d="M-24 6v-8q1-3 6-4l8-8q2-2 5-2h12q4 0 6 3l7 7q7 1 7 5v7z" fill="${c}"/><path d="M-11-6l6-6h5v6zM3-6v-6h5l6 6z" fill="#dff1fa"/><circle cx="-13" cy="7" r="5.500" fill="${K}"/><circle cx="14" cy="7" r="5.500" fill="${K}"/><circle cx="-13" cy="7" r="2" fill="#bbb"/><circle cx="14" cy="7" r="2" fill="#bbb"/></g>`;
  Z.sideCar = side;

  // ---- Junction: tap the cars in order, then watch them go
  const fits = [];
  for (const t of ['open', 'open', 'amber', 'stop', 'yield']) for (const arms of t === 'stop' || t === 'yield' ? [[1, 0, 2], [1, 3, 0], [1, 0], [1, 3, 2]] : [[2, 1, 0], [2, 1], [2, 0]]) for (const s of J.all(t, arms)) fits.push(s);
  for (const s of J.all('fourway', [2, 1, 0])) fits.push(s);
  for (const s of J.all('robot', [0, 2, 1])) fits.push(s);
  const junctionScene = () => {
    for (;;) {
      const names = Z.shuffle(['A', 'B', 'C']), s = J.turned(Z.pick(fits), between(0, 3)), st = Z.shuffle([1, 2, 3]);
      s.cars = s.cars.map((c, i) => ({ ...c, n: names[i], ...(s.type === 'fourway' ? { stop: st[i] } : {}) }));
      const ns = s.cars.map((c) => c.n).sort(); s.cars.forEach((c) => (c.n = 'ABC'[ns.indexOf(c.n)]));
      const o = J.order(s); if (o) return [s, o];
    }
  };
  const TITLES = { open: 'No signs, no lights', amber: 'Flashing amber', stop: 'Stop signs on one road', yield: 'Yield signs on one road', fourway: '4-way stop', robot: 'Robot' };
  lab('junction', 'Junction lab', 'Tap the cars in the order they should go. Then watch them drive.', 'Uncontrolled: give way to the road on your right, and never turn right in front of oncoming traffic.', 14, (root, done) => {
    let i = 0, good = 0; const n = 8;
    const next = () => {
      if (i >= n) return done(good, n); i++;
      const [s, order] = junctionScene(), tapped = [];
      root.innerHTML = `<div class="labart scene">${J.scene(s)}</div><p class="ask" tabindex="-1"><b>${TITLES[s.type]}.</b> Who goes first? Tap the cars in order.</p><div class="choices row">${s.cars.map((c) => c.n).sort().map((c) => `<button type="button" class="btn carbtn" data-c="${c}"><i style="background:${J.COLOURS[c]}"></i>Car ${c}<em></em></button>`).join('')}</div><div class="labfoot" role="status"><span class="count">${i} of ${n}</span></div>`;
      const bs = [...root.querySelectorAll('.choices button')];
      const tap = (b) => {
        if (b.disabled) return; tapped.push(b.dataset.c); b.disabled = true; b.querySelector('em').textContent = ['1st', '2nd', '3rd'][tapped.length - 1];
        if (tapped.length < s.cars.length) return;
        const ok = tapped.join() === order.join(); if (ok) good++; Z.beep(ok); play(s, order);
        root.querySelector('.labfoot').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}">${Z.gomo(ok ? 'cheer' : 'think', 'small')}<p><strong>${ok ? 'Right order.' : `The order is ${order.join(', ')}.`}</strong> ${J.explain(s, order)}</p></div><div class="two"><button type="button" class="btn replay">Watch again</button><button type="button" class="btn go">${i >= n ? 'Finish' : 'Next'}</button></div>`;
        root.querySelector('.replay').onclick = () => play(s, order); root.querySelector('.go').onclick = next; root.querySelector('.go').focus({ preventScroll: true });
      };
      bs.forEach((b) => (b.onclick = () => tap(b)));
      Z.onkey = (k) => { const b = bs[+k - 1] || bs.find((x) => x.dataset.c === k.toUpperCase()); if (b) tap(b); };
    };
    let token = 0;
    function play(s, order) { // move the cars along their paths, one after another
      const me = ++token, art = root.querySelector('.labart'), T = 1500;
      const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const len = {}; const at = (c, t) => { probe.setAttribute('d', J.PATHS[c.go]); len[c.go] = len[c.go] || probe.getTotalLength(); const L = len[c.go], e = t * L, p = probe.getPointAtLength(e), q = probe.getPointAtLength(Math.min(L, e + 1)), r = probe.getPointAtLength(Math.max(0, e - 1)); const [x, y] = J.spin(p.x, p.y, J.TURN[c.arm]); return [x, y, Math.atan2(q.y - r.y, q.x - r.x) * 180 / Math.PI + 90 + J.TURN[c.arm]]; };
      const t0 = performance.now(), base = J.board(s);
      const frame = (now) => {
        if (me !== token || !art.isConnected) return;
        const cars = order.map((n, k) => { const c = s.cars.find((x) => x.n === n), t = Math.max(0, Math.min(1, (now - t0 - 300 - k * T) / T)); return t >= 1 ? '' : J.body(c, ...at(c, t)); }).join('');
        art.innerHTML = Z.svg(base + cars, '0 0 200 200');
        if (now - t0 < 400 + order.length * T) requestAnimationFrame(frame); else art.innerHTML = J.scene(s);
      };
      requestAnimationFrame(frame);
    }
    next();
  });

  // ---- Following gap
  lab('gap', 'Gap lab', 'Set a safe gap behind the car in front.', 'Leave at least one vehicle length for every 15 km/h. Leave more on wet or dirt roads and in bad light.', 11, (root, done) => {
    const speeds = Z.shuffle([30, 45, 60, 75, 90, 105]), n = 6; let i = 0, good = 0;
    const next = () => {
      if (i >= n) return done(good, n);
      const v = speeds[i], bad = i >= 3 ? Z.pick(['The road is wet.', 'You are on a dirt road.', 'It is getting dark.']) : ''; i++;
      const need = v / 15; let g = 1;
      root.innerHTML = `<div class="labart"></div><p class="ask" tabindex="-1">You drive at <b>${v} km/h</b>. ${bad} How many vehicle lengths do you leave?</p><label class="slide"><span class="vh">Vehicle lengths</span><input type="range" min="0" max="10" value="1"><output>1</output></label><div class="labfoot" role="status"><button type="button" class="btn go">Check my gap</button><span class="count">${i} of ${n}</span></div>`;
      const art = root.querySelector('.labart'), r = root.querySelector('input');
      const draw = () => { const w = 26, x = 40 + (g + 1) * w; art.innerHTML = Z.svg(`<rect width="360" height="110" fill="${bad.includes('dark') ? '#33405a' : bad.includes('wet') ? '#b9c7cf' : '#cfe6ef'}"/><rect y="70" width="360" height="40" fill="${bad.includes('dirt') ? '#b07a4a' : TAR}"/>${bad.includes('wet') ? '<path d="M30 20l-6 16M90 12l-6 16M150 24l-6 16M220 10l-6 16M280 26l-6 16M330 14l-6 16" stroke="#6b8794" stroke-width="2"/>' : ''}${Array.from({ length: g }, (_, k) => `<rect x="${54 + k * w}" y="88" width="${w - 3}" height="6" rx="2" fill="${Y}"/>`).join('')}${side(38, 72, '#c9571c').replace('scale(1 1)', 'scale(.56 .8)')}${side(x + 14, 72, '#2b7fc4').replace('scale(1 1)', 'scale(.56 .8)')}`, '0 14 330 96'); root.querySelector('output').textContent = g; };
      r.oninput = () => { g = +r.value; draw(); }; draw();
      root.querySelector('.go').onclick = () => {
        const ok = bad ? g > need : g >= need; if (ok) good++; Z.beep(ok); r.disabled = true;
        root.querySelector('.labfoot').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}">${Z.gomo(ok ? 'happy' : 'sad', 'small')}<p><strong>${ok ? 'Safe gap.' : 'Too close.'}</strong> ${v} ÷ 15 = ${need} vehicle lengths at least${bad ? ', and more than that in these conditions' : ''}.</p></div><button type="button" class="btn go">${i >= n ? 'Finish' : 'Next'}</button>`;
        root.querySelector('.go').onclick = next; root.querySelector('.go').focus({ preventScroll: true });
      };
    };
    next();
  });

  // ---- Robot: stop or go?
  const robotRounds = () => {
    const stop = (v) => v * v / 129.6 + v / 7.2; // half a second of reaction, then braking at 5 metres a second, each second
    const out = [];
    const amber = (v, d) => { const need = Math.round(stop(v)), go = d < need; return { light: 'amber', txt: `The light has just turned amber. You drive at ${v} km/h and the stop line is ${d} m away.`, go, why: `At ${v} km/h you need about ${need} m to stop. ${go ? `The line is only ${d} m away, so you cannot stop safely behind it. Clear the intersection with care.` : `You have ${d} m, so you can stop behind the line. Amber means stop.`}` }; };
    out.push(amber(60, 12), amber(60, 60), amber(40, 30), amber(40, 6));
    out.push({ light: 'red', txt: 'You arrive on red. No other cars are near.', go: false, why: 'On red no vehicle may cross the stop line, even when the road looks empty.' });
    out.push({ light: 'green', txt: 'The light is green, but traffic beyond the junction is not moving. You want to go straight.', go: false, why: 'It is an offence to enter if you are unlikely to get through without having to stop.' });
    out.push({ light: 'green', txt: 'The light has turned green. A woman is still crossing in front of you.', go: false, why: 'Give consideration to pedestrians crossing with the lights, and stop if necessary.' });
    out.push({ light: 'green', txt: 'The light is green and your way is clear.', go: true, why: 'On green you may go, with due care.' });
    out.push({ light: 'redleft', txt: 'Red is lit with a green arrow to the left. You want to turn LEFT, and the junction is clear.', go: true, why: 'You may follow the green arrow. Give precedence to traffic already in the junction.' });
    out.push({ light: 'redleft', txt: 'Red is lit with a green arrow to the left. You want to go STRAIGHT on.', go: false, why: 'The arrow helps only traffic turning left. For you the light is red.' });
    out.push({ light: 'flashamber', txt: 'Amber is flashing. A car is coming from the road on your right.', go: false, why: 'On flashing amber, give precedence to traffic from the road on your right.' });
    out.push({ light: 'flashamber', txt: 'Amber is flashing. No traffic or people are near.', go: true, why: 'You may cross the stop line with caution when no traffic is coming from your right.' });
    out.push({ light: 'red', txt: 'The robot is red, but a police officer waves you on.', go: true, why: 'A police officer controlling traffic overrides the lights.' });
    out.push({ light: 'green', txt: 'The robot is green, but a police officer holds up a hand to stop you.', go: false, why: 'A police officer controlling traffic overrides the lights.' });
    return Z.shuffle(out);
  };
  lab('robot', 'Robot lab', 'Stop or go? Read the light, your speed and the distance.', 'Stop on red and amber. Go on amber only when you are too close to stop safely.', 53, (root, done) => {
    const rs = robotRounds(); Z.rounds(root, 10, (i) => ({ art: `<div class="robotart">${Z.pic(rs[i].light)}</div>`, ask: rs[i].txt, options: [['Stop', !rs[i].go], ['Go', rs[i].go]], why: rs[i].why }), done);
  });

  // ---- Lines: who may cross?
  const road = (lines, extra = '') => Z.svg(`<rect width="300" height="170" fill="${GRASS}"/><path d="M0 35h300v100H0z" fill="${TAR}"/><path d="M0 39h300M0 131h300" stroke="${W}" stroke-width="2"/>${lines}${extra}`, '0 0 300 170');
  const dashH = (y) => `<path d="M0 ${y}h300" stroke="${W}" stroke-width="3.500" stroke-dasharray="18 14"/>`, solidH = (y) => `<path d="M0 ${y}h300" stroke="${W}" stroke-width="3.500"/>`;
  // Car A drives to the right on the near (bottom) side? In Zimbabwe traffic keeps left: going right means the TOP half.
  const LINES = [
    [dashH(85), 'both', 'A broken line guides you. Either driver may cross it when it is safe.'],
    [solidH(85), 'none', 'Nobody may cross a continuous line.'],
    [dashH(81) + solidH(89), 'A', 'The line on your own side is the one you obey. Car A has the broken line.'],
    [solidH(81) + dashH(89), 'B', 'The line on your own side is the one you obey. Car B has the broken line.'],
    [solidH(80) + solidH(90), 'none', 'Two continuous lines: no vehicle may cross them.'],
    [solidH(76) + dashH(85) + solidH(94), 'none', 'Two continuous lines with a broken line between them: no vehicle may cross.'],
  ];
  lab('lines', 'Line lab', 'Look at the lines in the middle. Which car may cross them when the way is clear?', 'Obey the line on YOUR side of the road.', 56, (root, done) => {
    const order = Z.shuffle([0, 1, 2, 3, 4, 5, 2, 3]);
    Z.rounds(root, 8, (i) => { const [l, who, why] = LINES[order[i]]; return { art: road(l, Z.carTop(between(60, 130), 60, '#e0592a', 90, 'A', 1.3) + Z.carTop(between(170, 240), 111, '#2b7fc4', 270, 'B', 1.3)), ask: 'The road ahead is clear and it is safe. Which car may cross the centre line to overtake?', options: [['Car A only', who === 'A'], ['Car B only', who === 'B'], ['Both cars', who === 'both'], ['Neither car', who === 'none']], why }; }, done);
  });

  // ---- Overtake or wait?
  const slow = Z.carTop(150, 60, '#6b7378', 90, '', 1.4), meA = Z.carTop(80, 60, '#e0592a', 90, 'A', 1.3), far = (x) => Z.carTop(x, 111, '#2b7fc4', 270, 'B', 1.3);
  const zebraV = `<path d="M232 39h26v92h-26z" fill="${K}"/>${[43, 57, 71, 85, 99, 113].map((y) => `<path d="M232 ${y}h26v7h-26z" fill="${W}"/>`).join('')}`;
  const OVER = [
    [dashH(85), '', 'The road ahead is straight, empty and in clear view. The car in front is very slow.', true, 'Broken line, clear view, nobody coming and a good reason. Check mirror and blind spot, signal, and pass on the right.'],
    [dashH(85), far(262), 'Car B is coming towards you.', false, 'Never overtake in the face of oncoming traffic.'],
    [solidH(85), '', 'The road looks empty.', false, 'The continuous line forbids you to cross, even when the road looks empty.'],
    [solidH(81) + dashH(89), '', 'The road looks empty. Look at the lines.', false, 'The continuous line is on your side, so you may not cross.'],
    [dashH(81) + solidH(89), '', 'The road ahead is empty and in clear view. Look at the lines.', true, 'The broken line is on your side, so you may cross if it is safe.'],
    [dashH(85), zebraV, 'The car in front has slowed down at a zebra crossing.', false, 'Never overtake at a pedestrian crossing, or a vehicle that has slowed to let people pass.'],
    [dashH(85), `<path d="M215 35h85v-14h-85zM215 135h85v14h-85z" fill="#8c8f90"/><path d="M215 35v-18M300 35v-18" stroke="#666" stroke-width="4"/>`, 'You are coming to a bridge.', false, 'Never overtake on or approaching a bridge. The road is narrow and there is no way out.'],
    [dashH(85), `<path d="M245 0v170M262 0v170" stroke="#9aa0a3" stroke-width="4"/><path d="M240 10h28M240 30h28M240 50h28M240 70h28M240 90h28M240 110h28M240 130h28M240 150h28" stroke="#6d4a2c" stroke-width="5"/>`, 'You are coming to a railway level crossing.', false, 'Never overtake on or approaching a level crossing.'],
    [dashH(85), `<path d="M225 0h50v170h-50z" fill="${TAR}"/>`, 'You are coming to a junction without robots.', false, 'Overtaking when approaching a junction is not allowed. Someone may come out or turn.'],
    [dashH(85), `<rect width="300" height="170" fill="#e9eef0" opacity=".72"/>`, 'Mist covers the road ahead.', false, 'If you cannot see, do not attempt to overtake.'],
    [dashH(85), '', 'You are close to the top of a hill and cannot see over it.', false, 'A blind rise can hide a car. Never overtake there.'],
  ];
  lab('overtake', 'Overtaking lab', 'You are Car A behind a slow car. Pass, or wait?', 'Overtake only with a good reason, on the right, with a clear view all the way.', 17, (root, done) => {
    const o = Z.shuffle(OVER.slice(1)).slice(0, 7); o.splice(between(0, 6), 0, OVER[0]);
    Z.rounds(root, 8, (i) => ({ art: road(o[i][0], o[i][1].includes('opacity') ? slow + meA + o[i][1] : o[i][1] + slow + meA), ask: o[i][2], options: [['Overtake', o[i][3]], ['Wait', !o[i][3]]], why: o[i][4] }), done);
  });

  // ---- Signs by shape and colour, with the picture taken away
  const SHAPE = [
    ['command', () => `<circle cx="60" cy="60" r="55" fill="${W}"/><circle cx="60" cy="60" r="53" fill="${Z.COL.B}"/><circle cx="60" cy="60" r="48" fill="none" stroke="${W}" stroke-width="2.500"/>`, 'Round and blue is a command: you must.'],
    ['ban', () => `<circle cx="60" cy="60" r="55" fill="${Z.COL.R}"/><circle cx="60" cy="60" r="43" fill="${W}"/>`, 'Round with a red ring is a prohibition: you may not.'],
    ['warn', () => `<path d="M60 8L115 106H5z" fill="${Z.COL.R}" stroke="${Z.COL.R}" stroke-width="6" stroke-linejoin="round"/><path d="M60 29L98 95H22z" fill="${W}"/>`, 'A red triangle, point up, warns of something ahead.'],
    ['reserve', () => `<rect x="18" y="4" width="84" height="112" rx="7" fill="${Z.COL.B}"/><rect x="23" y="9" width="74" height="102" rx="5" fill="none" stroke="${W}" stroke-width="2"/>`, 'A blue rectangle reserves a lane or parking area for someone.'],
    ['guide', () => `<rect x="2" y="30" width="116" height="60" rx="6" fill="${Z.COL.G}"/><rect x="5" y="33" width="110" height="54" rx="4" fill="none" stroke="${W}" stroke-width="2"/>`, 'A green board guides you to a place.'],
    ['give', () => Z.yieldSign(60, 50, 50), 'A triangle with its point DOWN is the yield sign: give way.'],
    ['stop', () => Z.stopSign(60, 60, 56).replace(/<text.*<\/text>/, ''), 'Only the stop sign has eight sides, so you know it even when it is dirty.'],
  ];
  const SAY = { command: 'You must', ban: 'You may not', warn: 'Take care ahead', reserve: 'Reserved', guide: 'Directions', give: 'Give way', stop: 'Stop' };
  lab('signs', 'Shape lab', 'The picture has worn off the sign. What is it telling you?', 'Shape and colour give you the message before you can see the symbol.', 40, (root, done) => {
    const o = Z.shuffle([...SHAPE, ...Z.shuffle(SHAPE).slice(0, 3)]);
    Z.rounds(root, 10, (i) => { const s = o[i], w = Z.shuffle(SHAPE.filter((x) => x[0] !== s[0])).slice(0, 2); return { art: `<div class="signart">${Z.svg(s[1]())}</div>`, ask: 'What does a sign with this shape and colour say?', options: Z.shuffle([[SAY[s[0]], true], ...w.map((x) => [SAY[x[0]], false])]), why: s[2] }; }, done);
  });
})();
