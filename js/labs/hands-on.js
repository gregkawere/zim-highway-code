/* Labs where you do something: stopping, signals, night, parking, triangle. */
(function () {
  const Z = window.ZHC, { TAR, GRASS, W, K, Y, R } = Z.COL, lab = Z.addLab;

  // ---- Stopping distance. Reaction 0.5 s and braking at 5 m/s2 give the Code's own table.
  const CODE = { 40: [5.6, 12.4], 60: [8.3, 27.7], 120: [16.7, 113.3] };
  const dist = (v) => CODE[v] || [v / 7.2, v * v / 129.6];
  lab('stopping', 'Stopping lab', 'Choose a speed, then brake. See how far the car goes.', 'Stopping distance is reaction distance plus braking distance. Double the speed: four times the braking.', 19, (root, done) => {
    const tasks = [
      { ask: 'Drive at <b>40 km/h</b> and brake.', set: (v) => v === 40, say: 'The Code gives 18 m in all: 5.6 m to react and 12.4 m to brake.' },
      { ask: 'Now double it. Drive at <b>80 km/h</b> and brake.', set: (v) => v === 80, say: 'Reaction distance doubled. Braking distance is about four times as long. That is what speed does.' },
      { ask: 'A cow stands on the road. Choose the <b>fastest</b> speed that still stops before it.', cow: 40, set: (v) => v === 60, say: 'At 60 km/h you stop in 36 m, just before the cow at 40 m. At 70 km/h you would hit it.' },
      { ask: 'Drive at <b>120 km/h</b> and brake.', set: (v) => v === 120, say: '130 m. That is longer than a football field.' },
      { ask: 'A child runs out <b>25 m</b> ahead. Choose the fastest speed that still stops in time.', cow: 25, child: true, set: (v) => v === 40, say: 'At 40 km/h you stop in 18 m. At 50 km/h you need about 26 m. Near schools, ten km/h can decide it.' },
    ];
    let i = 0, good = 0;
    const next = () => {
      if (i >= tasks.length) return done(good, tasks.length);
      const t = tasks[i]; i++; let v = 50, tries = 0;
      root.innerHTML = `<div class="labart"></div><p class="ask" tabindex="-1">${t.ask}</p><label class="slide"><span class="vh">Speed</span><input type="range" min="20" max="140" step="10" value="50"><output>50 km/h</output></label><div class="labfoot" role="status"><button type="button" class="btn go">Brake!</button><span class="count">${i} of ${tasks.length}</span></div>`;
      const art = root.querySelector('.labart'), inp = root.querySelector('input'), X = (m) => 34 + m * 1.72;
      const draw = (d = 0, r = 0, b = 0, note = '') => {
        art.innerHTML = Z.svg(`<rect width="380" height="130" fill="#cfe6ef"/><path d="M0 74l40-26 30 14 50-34 46 30 40-18 60 24 50-16 64 26z" fill="#a9bf9b"/><rect y="74" width="380" height="56" fill="${TAR}"/>${[0, 20, 40, 60, 80, 100, 120, 140, 160, 180].map((m) => `<path d="M${X(m)} 96v6" stroke="${W}"/><text x="${X(m)}" y="113" font-size="9" fill="${W}" text-anchor="middle">${m}</text>`).join('')}<text x="374" y="126" font-size="9" fill="${W}" text-anchor="end">metres</text>
          <rect x="${X(0)}" y="88" width="${r * 1.72}" height="7" fill="${Y}"/><rect x="${X(r)}" y="88" width="${b * 1.72}" height="7" fill="#ff6a5f"/>
          ${t.cow ? `<g transform="translate(${X(t.cow) + 9} 68)">${t.child ? `<circle cy="-17" r="5" fill="#6b3f22"/><path d="M-5-11H5L7 4H3v9h-6V4h-4z" fill="${R}"/>` : '<path d="M-14-10h20l5-5 6 2-2 6-5 1v8H7v10H4V3H-9v9h-3V2z" fill="#5b3a22"/><path d="M-6-10h7v7h-7z" fill="#fff"/>'}</g>` : ''}
          ${Z.sideCar(X(d) - 14, 78, '#c9571c').replace('scale(1 1)', 'scale(.7 .8)')}${note}`, '0 0 380 130');
      };
      draw(); inp.oninput = () => { v = +inp.value; root.querySelector('output').textContent = v + ' km/h'; draw(); };
      const brake = (e) => {
        const btn = e.currentTarget; btn.disabled = inp.disabled = true; const [r, b] = dist(v), all = r + b, hit = t.cow && all > t.cow, T = 700 + all * 14, t0 = performance.now();
        const frame = (now) => {
          if (!art.isConnected) return; const p = Math.min(1, (now - t0) / T), q = 1 - (1 - p) * (1 - p), d = Math.min(all * q, hit ? t.cow : 1e9);
          draw(d, Math.min(d, r), Math.max(0, d - r)); if (p < 1 && !(hit && d >= t.cow)) return requestAnimationFrame(frame);
          const ok = t.set(v); tries++; if (ok && tries === 1) good++; Z.beep(ok);
          const sum = hit ? `You needed ${all.toFixed(0)} m but had ${t.cow} m.` : `Reaction ${r.toFixed(1)} m + braking ${b.toFixed(1)} m = <strong>${all.toFixed(0)} m</strong>${CODE[v] ? ' (Highway Code table)' : ' (worked out from the Code’s table)'}.`;
          const foot = root.querySelector('.labfoot');
          foot.innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}">${Z.gomo(hit ? 'sad' : ok ? 'happy' : 'think', 'small')}<p>${sum} ${ok ? t.say : hit ? 'Try slower.' : t.cow ? 'You stopped in time, but you could go a little faster.' : 'Set the speed asked for and try again.'}</p></div><button type="button" class="btn go">${ok ? (i >= tasks.length ? 'Finish' : 'Next') : 'Try again'}</button>`;
          const g = foot.querySelector('button'); g.focus({ preventScroll: true });
          g.onclick = ok ? next : () => { inp.disabled = false; draw(); foot.innerHTML = '<button type="button" class="btn go">Brake!</button>'; foot.querySelector('button').onclick = brake; };
        };
        requestAnimationFrame(frame);
      };
      root.querySelector('.go').onclick = brake;
    };
    next();
  });

  // ---- Signals: move the arm yourself
  const POSE = { out: 'Straight out', up: 'Forearm up', low: 'Below the shoulder' }, MOVE = { still: 'Hold still', updown: 'Slowly up and down', anti: 'Circle, anti-clockwise', clock: 'Circle, clockwise', fro: 'Backwards and forwards' };
  const ACTS = [
    ['Tell the drivers behind: “I am going to turn right.”', 'out', 'still', 'Arm straight out, held rigid, palm to the front.'],
    ['Tell the drivers behind: “I am going to turn left.”', 'out', 'anti', 'Arm out, turned from the shoulder in an anti-clockwise direction.'],
    ['Tell the drivers behind: “I am going to slow down.”', 'out', 'updown', 'Arm out, palm down, moved slowly up and down with a loose wrist.'],
    ['Tell the drivers behind: “I am going to stop.”', 'up', 'still', 'Forearm and hand straight up, palm to the front.'],
    ['Tell the driver behind: “You may overtake me on the right.”', 'low', 'fro', 'Arm below shoulder level, moved backwards and forwards.'],
  ];
  lab('signals', 'Arm signal lab', 'Your indicators have failed. Put your arm out and make the signal yourself.', 'A clear signal, given early, tells others what you are going to do.', 20, (root, done) => {
    const acts = Z.shuffle(ACTS); let i = 0, good = 0;
    const next = () => {
      if (i >= acts.length) return done(good, acts.length);
      const [ask, pose, move, why] = acts[i]; i++; let p = 'out', m = 'still';
      root.innerHTML = `<div class="labart"></div><p class="ask" tabindex="-1">${ask}</p><fieldset class="seg"><legend>Arm</legend>${Object.entries(POSE).map(([k, l]) => `<button type="button" data-p="${k}">${l}</button>`).join('')}</fieldset><fieldset class="seg"><legend>Movement</legend>${Object.entries(MOVE).map(([k, l]) => `<button type="button" data-m="${k}">${l}</button>`).join('')}</fieldset><div class="labfoot" role="status"><button type="button" class="btn go">Give the signal</button><span class="count">${i} of ${acts.length}</span></div>`;
      const art = root.querySelector('.labart');
      const draw = () => {
        const arm = { out: `<path d="M0 0H42" /><g transform="translate(46 0) rotate(90)"><rect x="-4.500" y="-9" width="9" height="13" rx="3" class="hand"/></g>`, up: `<path d="M0 0H26V-22"/><g transform="translate(26 -26)"><rect x="-4.500" y="-10" width="9" height="13" rx="3" class="hand"/></g>`, low: `<path d="M0 0L30 26"/><g transform="translate(33 29) rotate(130)"><rect x="-4.500" y="-9" width="9" height="13" rx="3" class="hand"/></g>` }[p];
        art.innerHTML = Z.svg(`<rect width="160" height="120" fill="#cfe6ef"/><path d="M0 100h160v20H0z" fill="#83898c"/><path d="M-6 108V48q0-16 14-19l34-6q20 0 25 22l3 22v41z" fill="#2e8b57"/><path d="M2 60V46q0-9 9-10l30-5q14 0 18 15l3 14z" fill="#e8f4f8"/><circle cx="44" cy="44" r="8" fill="#2a1a12"/><path d="M31 62q1-11 13-11t14 11z" fill="#b5302a"/><path d="M58 78h9v14h-9z" fill="#ff5a4f"/><path d="M0 100h66v8H0z" fill="#1f6b41"/><g transform="translate(60 59)"><g class="arm mv-${m}">${arm}</g></g>`, '0 0 160 120');
        root.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === p)); root.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === m));
      };
      root.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => { if (b.dataset.p) p = b.dataset.p; else m = b.dataset.m; draw(); })); draw();
      root.querySelector('.go').onclick = () => {
        const ok = p === pose && m === move; if (ok) good++; Z.beep(ok); p = pose; m = move; draw(); root.querySelectorAll('.seg button').forEach((b) => (b.disabled = true));
        root.querySelector('.labfoot').innerHTML = `<div class="feedback ${ok ? 'good' : 'bad'}">${Z.gomo(ok ? 'cheer' : 'think', 'small')}<p><strong>${ok ? 'They understood you.' : 'Watch the correct signal.'}</strong> ${why}</p></div><button type="button" class="btn go">${i >= acts.length ? 'Finish' : 'Next'}</button>`;
        root.querySelector('.go').onclick = next; root.querySelector('.go').focus({ preventScroll: true });
      };
    };
    next();
  });

  // ---- Night: dip and full beam
  lab('night', 'Night lab', 'Use full beam on the dark road, and dip your lights before you dazzle anyone.', 'Dip for oncoming traffic, for the vehicle in front, for a traffic officer, and under good street lights.', 32, (root, done) => {
    const kinds = Z.shuffle(['car', 'car', 'front', 'officer', 'street', 'car']); const LONG = 6500, GAP = 2300;
    root.innerHTML = `<div class="labart night"></div><p class="ask" tabindex="-1">Tap the switch when you need to dip, and again when the road is dark and empty.</p><div class="labfoot"><button type="button" class="btn go beam">Dip lights</button><span class="count" role="status">Get ready</span></div>`;
    const art = root.querySelector('.labart'), btn = root.querySelector('.beam'), msg = root.querySelector('.count'); let full = true, t0 = performance.now(), last = t0; const score = kinds.map(() => ({ bad: 0, dark: 0 }));
    btn.onclick = () => { full = !full; btn.textContent = full ? 'Dip lights' : 'Full beam'; }; Z.onkey = (k) => { if (k === ' ' || k === 'Enter') { if (document.activeElement !== btn) btn.click(); } };
    const NAME = { car: 'A car is coming', front: 'You are catching up with a car', officer: 'A traffic officer is directing traffic', street: 'You enter a street with good lights' };
    const frame = (now) => {
      if (!art.isConnected) return; const dt = Math.min(100, now - last); last = now; const t = now - t0 - 1500, k = Math.floor(t / (LONG + GAP)), u = t - k * (LONG + GAP);
      if (k >= kinds.length) { const good = score.filter((s) => s.bad < 700 && s.dark < 3200).length; return done(good, kinds.length); }
      const on = k >= 0 && t >= 0 && u < LONG, p = on ? u / LONG : 0, kind = kinds[k];
      const must = on && p > 0.22 && p < 0.93; if (must && full) score[k].bad += dt; if (k >= 0 && t >= 0 && !on && !full && u > LONG + 500) score[k].dark += dt;
      let thing = '', sky = '#0b1020', glow = '';
      if (on) {
        const z = kind === 'front' ? 0.15 + 0.5 * Math.sin(Math.PI * Math.min(1, p * 1.05)) : p * p * 1.1 + 0.04, y = 62 + z * 78, s = 0.15 + z * 1.5;
        if (kind === 'car') { const x = 154 + z * 92; thing = `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-11" r="${full && must ? 13 : 8}" fill="#fff6c8" opacity=".35"/><circle cx="11" r="${full && must ? 13 : 8}" fill="#fff6c8" opacity=".35"/><circle cx="-11" r="4" fill="#fffbe6"/><circle cx="11" r="4" fill="#fffbe6"/></g>`; }
        if (kind === 'front') thing = `<g transform="translate(${146 - z * 34} ${y}) scale(${s})"><path d="M-17 8V-6l5-10h24l5 10V8z" fill="#2c5f8a"/><path d="M-10-5l3-8H7l3 8z" fill="${full && must ? '#fff' : '#8fb3c9'}"/><path d="M-16-3h6v4h-6zM10-3h6v4h-6z" fill="#ff4034"/></g>`;
        if (kind === 'officer') thing = `<g transform="translate(${150 + z * 6} ${y - 4}) scale(${s * 0.9})"><circle cy="-22" r="5" fill="#7a4a2b"/><path d="M-6-28H6v3H-6z" fill="#16244a"/><path d="M-7-16H7V6H4v14H1V6h-2v14h-3V6h-3z" fill="#2c4480"/><path d="M-7-11H7" stroke="#d6ff3a" stroke-width="5"/><path d="M-6-14l-9-8V-34" stroke="#2c4480" stroke-width="4.500" fill="none"/></g>`;
        if (kind === 'street') { sky = '#2a2f3d'; thing = [0, 0.25, 0.5, 0.75].map((o) => { const q = ((p * 2.2 + o) % 1), a = 0.1 + q * q * 1.4; return `<g transform="translate(${140 - a * 130} ${64 + a * 60}) scale(${a})"><path d="M0 0V-90h26" stroke="#8c94a3" stroke-width="5" fill="none"/><circle cx="28" cy="-86" r="9" fill="#ffd88a"/><path d="M28-86L-14 0H70z" fill="#ffd88a" opacity=".2"/></g>`; }).join(''); }
      }
      if (must && full) glow = kind === 'street' ? '' : `<rect width="300" height="170" fill="#fff" opacity=".18"/>`;
      const beam = full ? `<path d="M60 170L128 56h44l68 114z" fill="#fff6c8" opacity=".32"/>` : `<path d="M50 170L108 112h70l62 58z" fill="#fff6c8" opacity=".36"/>`;
      art.innerHTML = Z.svg(`<rect width="300" height="170" fill="${sky}"/><circle cx="52" cy="24" r="9" fill="#e8e6d6"/><path d="M0 62l50-14 40 10 70-18 60 16 80-10v20H0z" fill="#131a2b"/><rect y="62" width="300" height="108" fill="#16201a"/><path d="M146 62h8L290 170H10z" fill="#2b3034"/><path d="M150 66v8M150 82v12M150 106v18M150 138v26" stroke="#cfd3d5" stroke-width="2.500"/>${beam}${thing}${glow}<path d="M0 170v-14q150-14 300 0v14z" fill="#0a0c0d"/>`, '0 0 300 170');
      msg.textContent = t < 0 ? 'Get ready' : on ? NAME[kind] + (must && full ? ': dip now!' : '') : full ? 'Dark, empty road' : 'Dark, empty road: use full beam'; msg.classList.toggle('alert', !!(must && full));
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });

  // ---- Parking: tap every place where you may stop
  const SPOTS = [
    [56, 52, 0, 'At the corner', 'Not on or near an intersection or corner.'], [130, 52, 1, 'Marked bay', 'White bays are made for parking.'], [176, 52, 1, 'Marked bay', 'White bays are made for parking.'],
    [246, 52, 0, 'Beside road works', 'Not opposite or alongside road works. You would close the road.'], [318, 52, 0, 'On the zebra crossing', 'Not at or near a pedestrian crossing. You would hide people who are crossing.'],
    [100, 118, 0, 'Bus stop', 'Not at or near a bus stop.'], [190, 118, 0, 'Yellow kerb', 'Yellow markings mean parking or stopping is prohibited or restricted.'], [252, 118, 1, 'Marked bay', 'White bays are made for parking.'], [380, 118, 0, 'On the bridge', 'Not on or near a bridge.'],
  ];
  lab('parking', 'Parking lab', 'Tap every place where you may park. Leave the others.', 'Never park where you block others, or where you hide people and signs.', 36, (root, done) => {
    const on = new Set();
    const bay = (x, y) => `<path d="M${x - 21} ${y - 13}v26M${x + 21} ${y - 13}v26" stroke="${W}" stroke-width="2.500"/>`;
    root.innerHTML = `<div class="labart parking"></div><p class="ask" tabindex="-1">Tap the letters where you may park. There may be more than one.</p><div class="choices row letters">${SPOTS.map((s, i) => `<button type="button" class="btn" aria-pressed="false" data-i="${i}" aria-label="${'ABCDEFGHI'[i]}: ${s[3]}">${'ABCDEFGHI'[i]}</button>`).join('')}</div><div class="labfoot" role="status"><button type="button" class="btn go">Check my parking</button></div>`;
    const art = root.querySelector('.labart');
    const draw = (shown) => {
      art.innerHTML = Z.svg(`<rect width="420" height="170" fill="${GRASS}"/><path d="M350 0h70v170h-70z" fill="#5fa3c7"/><path d="M0 40h420v90H0z" fill="${TAR}"/><path d="M4 0h34v170H4z" fill="${TAR}"/><path d="M42 85h378" stroke="${W}" stroke-width="2.500" stroke-dasharray="12 9"/><path d="M350 34h70v6h-70zM350 130h70v6h-70z" fill="#8c8f90"/>
        <path d="M305 40h26v90h-26z" fill="${K}"/>${[44, 58, 72, 86, 100, 114].map((y) => `<path d="M305 ${y}h26v7h-26z" fill="${W}"/>`).join('')}
        ${bay(130, 53)}${bay(176, 53)}${bay(252, 117)}<path d="M165 130h50" stroke="${Y}" stroke-width="6"/><path d="M78 134h44v4H78z" fill="${W}"/><rect x="88" y="140" width="24" height="16" rx="3" fill="${Z.COL.B}"/>${Z.svgText('BUS', 100, 152, 10, W)}
        <path d="M226 22h40l-5 14h-30z" fill="#e8892b"/><path d="M230 36l5-18 5 18zM252 36l5-18 5 18z" fill="${R}"/>
        ${SPOTS.map((s, i) => `<g transform="translate(${s[0]} ${s[1]})" data-i="${i}" class="spot">${on.has(i) ? Z.carTop(0, 0, '#c9571c', s[1] < 85 ? 90 : 270, '', 0.95) : ''}<circle r="10" fill="${shown ? (s[2] ? '#1f8a4c' : R) : on.has(i) ? Y : '#ffffffd9'}"/>${Z.svgText('ABCDEFGHI'[i], 0, 4.500, 13, shown ? W : K)}</g>`).join('')}`, '0 0 420 170');
      if (!shown) art.querySelectorAll('.spot').forEach((g) => (g.onclick = () => flip(+g.dataset.i)));
    };
    const flip = (i) => { on.has(i) ? on.delete(i) : on.add(i); root.querySelector(`.letters [data-i="${i}"]`).setAttribute('aria-pressed', on.has(i)); draw(); };
    root.querySelectorAll('.letters button').forEach((b) => (b.onclick = () => flip(+b.dataset.i))); draw();
    root.querySelector('.go').onclick = () => {
      draw(true); const wrong = SPOTS.filter((s, i) => !!s[2] !== on.has(i)); Z.beep(!wrong.length); root.querySelectorAll('.letters button').forEach((b) => (b.disabled = true));
      root.querySelector('.labfoot').innerHTML = `<div class="feedback ${wrong.length ? 'bad' : 'good'}">${Z.gomo(wrong.length ? 'think' : 'cheer', 'small')}<div><strong>${wrong.length ? 'Green places are allowed, red are not.' : 'Perfect parking.'}</strong><ul>${SPOTS.map((s, i) => (s[2] ? '' : `<li><b>${'ABCDEFGHI'[i]}</b> ${s[3]}. ${s[4]}</li>`)).join('')}</ul></div></div><button type="button" class="btn go">Finish</button>`;
      root.querySelector('.go').onclick = () => done(SPOTS.length - wrong.length, SPOTS.length);
    };
  });

  // ---- Breakdown triangles
  lab('triangle', 'Breakdown lab', 'Your lorry has broken down. Place the two red triangles.', 'Not less than 30 m and not more than 50 m, behind AND in front, on the same side of the road as the vehicle.', 34, (root, done) => {
    let back = 5, front = 5, sameSide = false, tries = 0;
    root.innerHTML = `<div class="labart"></div><p class="ask" tabindex="-1">Move both triangles to the right place.</p><label class="slide"><span>Behind the lorry</span><input type="range" min="0" max="80" value="5" data-k="b"><output>5 m</output></label><label class="slide"><span>In front of the lorry</span><input type="range" min="0" max="80" value="5" data-k="f"><output>5 m</output></label><fieldset class="seg"><legend>Side of the road</legend><button type="button" data-s="1">The lorry’s side</button><button type="button" data-s="0">The other side</button></fieldset><div class="labfoot" role="status"><button type="button" class="btn go">Check</button></div>`;
    const art = root.querySelector('.labart'), X = (m) => 206 + m * 2.05;
    const tri = (x) => `<path transform="translate(${x} ${sameSide ? 62 : 104})" d="M0-10L10 8H-10z" fill="none" stroke="${R}" stroke-width="5" stroke-linejoin="round"/>`;
    const draw = () => {
      art.innerHTML = Z.svg(`<rect width="420" height="150" fill="${GRASS}"/><path d="M0 40h420v88H0z" fill="${TAR}"/><path d="M0 84h420" stroke="${W}" stroke-width="2.500" stroke-dasharray="14 10"/><rect x="186" y="48" width="50" height="26" rx="2" fill="#e9e4d6"/><rect x="238" y="49" width="16" height="24" rx="4" fill="#c9571c"/><circle class="flash" cx="188" cy="51" r="3.500" fill="${Y}"/><circle class="flash" cx="252" cy="51" r="3.500" fill="${Y}"/>
        ${[-80, -60, -40, -20, 20, 40, 60, 80].map((m) => `<text x="${X(m) + (m > 0 ? 28 : -12)}" y="145" font-size="10" text-anchor="middle" fill="${K}">${Math.abs(m)} m</text>`).join('')}${tri(X(-back) - 12)}${tri(X(front) + 28)}<path d="M20 24h40l-8-6M60 24l-8 6" stroke="${K}" stroke-width="2.500" fill="none"/><text x="68" y="28" font-size="11" fill="${K}">traffic on this side</text>`, '0 0 420 150');
      root.querySelectorAll('[data-s]').forEach((b) => b.setAttribute('aria-pressed', !!+b.dataset.s === sameSide));
    };
    root.querySelectorAll('input').forEach((r) => (r.oninput = () => { if (r.dataset.k === 'b') back = +r.value; else front = +r.value; r.nextElementSibling.textContent = r.value + ' m'; draw(); }));
    root.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => { sameSide = !!+b.dataset.s; draw(); })); draw();
    const foot = root.querySelector('.labfoot'), check = () => {
      tries++; const inside = (d) => d >= 30 && d <= 50, bad = [];
      if (!inside(back)) bad.push(back < 30 ? 'The back triangle is too close. Drivers get no time to react.' : 'The back triangle is too far. Drivers may not connect it with your lorry.');
      if (!inside(front)) bad.push(front < 30 ? 'The front triangle is too close.' : 'The front triangle is too far.');
      if (!sameSide) bad.push('Put them on the same side of the road as the lorry.');
      Z.beep(!bad.length);
      foot.innerHTML = `<div class="feedback ${bad.length ? 'bad' : 'good'}">${Z.gomo(bad.length ? 'think' : 'cheer', 'small')}<p>${bad.length ? bad.join(' ') : `<strong>Well placed.</strong> At 60 km/h a car needs 36 m to stop, so 30 to 50 m gives a warning in time.`}</p></div><button type="button" class="btn go">${bad.length ? 'Check again' : 'Finish'}</button>`;
      foot.querySelector('.go').onclick = bad.length ? check : () => done(tries === 1 ? 3 : tries === 2 ? 2 : 1, 3);
    };
    foot.querySelector('.go').onclick = check;
  });
})();
