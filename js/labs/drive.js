/* Drive lab: a road seen from above. Hold Go, hold Brake, and do what the Code says at each event. */
(function () {
  const Z = window.ZHC, { TAR, GRASS, W, K, Y, R } = Z.COL, SCALE = 5.4, VW = 320, VH = 460, ME = 350, MYX = 137, OTHER = 183;
  const images = {}; const image = (id, svg) => { if (!images[id]) { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" ')); images[id] = im; } return images[id]; };
  const speedSign = (v) => Z.PICS.speed100().replace('>100<', `>${v}<`).replace(/textLength="68" lengthAdjust="spacingAndGlyphs"/, '').replace('font-size="40"', 'font-size="48"').replace('y="74"', 'y="77"');
  const cars = (c, siren) => image('car' + c + siren, `<svg viewBox="-14 -24 28 48">${siren ? Z.junction.body({ n: 'A', siren: true }) : Z.carTop(0, 0, c, 0, '', 1.2)}</svg>`);

  const KINDS = {
    stop: { say: 'Stop sign ahead', rule: 'Stop behind the line, then go when the road is clear.', page: 48 },
    robot: { say: 'Robot ahead', rule: 'Stop on red and on amber when you can stop safely.', page: 53 },
    zebra: { say: 'Zebra crossing ahead', rule: 'Stop for anyone on the crossing or about to cross.', page: 31 },
    rail: { say: 'Railway crossing ahead', rule: 'Stop at least 3 m from the track when a train is coming.', page: 39 },
    broken: { say: 'Broken-down car in your lane', rule: 'The obstacle is on your side, so wait for oncoming traffic.', page: 8 },
    siren: { say: 'Siren behind you!', rule: 'Move out of its course, stop, and wait until it has passed.', page: 15 },
    school: { say: 'School ahead: 40 km/h', rule: 'Slow down for children and keep to the limit on the sign.', page: 19 },
  };
  Z.addLab('drive', 'Drive lab', 'Drive through town. Hold Go and Brake, and obey everything you meet.', 'Look far ahead. At 60 km/h you need 36 m to stop.', 27, (root, done) => {
    const order = Z.shuffle(['stop', 'robot', 'zebra', 'rail', 'broken', 'siren', 'school']);
    const ev = order.map((k, i) => ({ k, at: 170 + i * 190, st: 0, t: 0, ok: null })), END = 170 + order.length * 190 - 40;
    root.innerHTML = `<div class="drive"><canvas width="${VW * 2}" height="${VH * 2}" role="img" aria-label="Road seen from above"></canvas><div class="dash"><div><b class="spd">0</b><small>km/h</small></div><div class="lim">60</div></div><p class="call" role="status">Hold Go to start.</p></div><div class="pedals"><button type="button" class="btn brake">Brake</button><button type="button" class="btn go">Go</button></div><p class="hint">On a keyboard: ↑ go, ↓ or Space brake.</p>`;
    const cv = root.querySelector('canvas'), g = cv.getContext('2d'), spd = root.querySelector('.spd'), call = root.querySelector('.call'), lim = root.querySelector('.lim');
    let go = false, br = false, v = 0, y = 0, x = MYX, limit = 60, over = 0, speeding = 0, last = performance.now(), ended = false, flash = 0;
    const hold = (b, f) => { b.onpointerdown = (e) => { e.preventDefault(); f(true); b.setPointerCapture(e.pointerId); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => f(false); b.oncontextmenu = (e) => e.preventDefault(); };
    hold(root.querySelector('.go'), (d) => (go = d)); hold(root.querySelector('.brake'), (d) => (br = d));
    const key = (d) => (e) => { if (!cv.isConnected) { removeEventListener('keydown', kd); removeEventListener('keyup', ku); return; } if (e.key === 'ArrowUp') { go = d; e.preventDefault(); } if (e.key === 'ArrowDown' || e.key === ' ') { br = d; e.preventDefault(); } };
    const kd = key(true), ku = key(false); addEventListener('keydown', kd); addEventListener('keyup', ku); Z.onkey = null;
    const settle = (e, ok, msg) => { if (e.ok !== null) return; e.ok = ok; e.msg = msg; Z.beep(ok); call.textContent = msg; call.className = 'call ' + (ok ? 'good' : 'bad'); flash = ok ? 0 : 1; };
    const say = (t) => { call.textContent = t; call.className = 'call'; };
    const sy = (m) => ME - (m - y) * SCALE;
    const pic = (im, cx, cy, w, h = w) => { if (im.complete && im.naturalWidth) g.drawImage(im, cx - w / 2, cy - h / 2, w, h); };

    function rules(e, dt) {
      const d = e.at - y - 2.4, near = d < 95 && d > -30; // metres from the front of my car to the line
      if (near && !e.told && d < 90) { e.told = true; if (e.k !== 'siren') say(KINDS[e.k].say); }
      if (e.k === 'stop') {
        if (v < 0.3 && d > -0.5 && d < 7) { if (!e.st) { e.st = 1; e.t = 0; say('Good stop. Now look both ways.'); } } if (e.st === 1) e.t += dt;
        if (d < -1.5) settle(e, e.st === 1 && e.t > 2.6, !e.st ? 'You did not stop at the stop sign.' : e.t > 2.6 ? 'You stopped, looked and gave way.' : 'You went before the other car had passed.');
      }
      if (e.k === 'robot') {
        if (!e.st && d < v * v / 10 + v / 2 + 16 && d < 75) { e.st = 1; e.t = 0; } if (e.st) e.t += dt;
        e.light = !e.st ? 'g' : e.t < 2.5 ? 'a' : e.t < 7.5 ? 'r' : 'g';
        if (d < -1) settle(e, e.st && e.light === 'g', e.light === 'g' ? 'You waited for green.' : e.light === 'a' ? 'You could have stopped. Amber means stop.' : 'You drove through a red light.');
      }
      if (e.k === 'zebra') { if (!e.st && d < 62) { e.st = 1; e.t = 0; } if (e.st) e.t += dt; if (d < -1) settle(e, e.t > 7.4, e.t > 7.4 ? 'You let her cross safely.' : 'You drove on while someone was crossing.'); }
      if (e.k === 'rail') {
        if (!e.st && d < 70) { e.st = 1; e.t = 0; say('A train is coming!'); } if (e.st) e.t += dt;
        if (v < 0.3 && e.t < 8 && d < 3 && d > -2) e.close = true;
        if (d < -2) settle(e, e.t > 8 && !e.close, e.t <= 8 ? 'You crossed in front of the train.' : e.close ? 'You stopped less than 3 m from the track.' : 'You waited until the track was clear.');
      }
      if (e.k === 'broken') {
        if (!e.st && d < 75) { e.st = 1; e.t = 0; } if (e.st) e.t += dt; e.on = e.at + 75 - e.t * 13;
        if (d < 6 && e.ok === null && e.on > y - 6) settle(e, false, 'You pulled out in front of oncoming traffic.'); if (d < -8 && e.ok === null) settle(e, true, 'You waited, then passed the broken-down car.');
      }
      if (e.k === 'siren') {
        if (!e.st && d < 60) { e.st = 1; e.t = 0; e.y = y - 70; say('Siren behind you! Pull over and stop.'); }
        if (e.st === 1) { e.t += dt; const block = v > 1 && e.y > y - 14; e.y += (block ? Math.min(v, 22) : 22) * dt; if (block) e.wait = (e.wait || 0) + dt; if (e.y > y + 8) { e.st = 2; settle(e, !e.wait && v < 1, e.wait || v >= 1 ? 'You did not stop for the ambulance.' : 'You stopped and let the ambulance pass.'); } else if (e.wait > 3) { e.st = 2; e.y += 30; settle(e, false, 'You held up the ambulance.'); } }
        if (e.st === 2) e.y += 22 * dt;
      }
      if (e.k === 'school') {
        if (d < 0 && !e.st) { e.st = 1; limit = 40; e.t = 0; } if (e.st === 1) { if (v * 3.6 > 43) e.t += dt; if (d < -80) { e.st = 2; limit = 60; settle(e, e.t < 1.2, e.t < 1.2 ? 'You kept to 40 near the school.' : 'You drove faster than 40 past the school.'); } }
      }
    }
    function sign(m, svgId, svg, w = 42) { const yy = sy(m); if (yy < -40 || yy > VH + 40) return; g.fillStyle = '#666c6f'; g.fillRect(84, yy, 3, 22); pic(image(svgId, svg), 85.5, yy - 8, w); }
    function draw(now) {
      g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = GRASS; g.fillRect(0, 0, VW, VH);
      for (let i = Math.floor((y - 30) / 14); i < (y + 80) / 14; i++) { const r = Math.abs(Math.sin(i * 91.7)) , s = i % 2 ? 1 : 0; g.fillStyle = i % 5 === 0 ? '#a08c74' : '#5f9147'; g.beginPath(); g.ellipse(s ? 24 + r * 34 : 250 + r * 50, sy(i * 14), 9 + r * 8, 7 + r * 7, r, 0, 7); g.fill(); }
      g.fillStyle = TAR; g.fillRect(112, 0, 96, VH); g.fillStyle = '#d9dcdd'; g.fillRect(114, 0, 2, VH); g.fillRect(204, 0, 2, VH);
      g.fillStyle = W; for (let m = Math.floor((y - 25) / 8) * 8; m < y + 75; m += 8) g.fillRect(158.500, sy(m), 3, 20);
      for (const e of ev) {
        const Y0 = sy(e.at); if (Y0 < -520 || Y0 > VH + 460) continue;
        if (e.k === 'stop' || e.k === 'robot') {
          g.fillStyle = TAR; g.fillRect(0, Y0 - 84, VW, 74); g.fillStyle = W; g.fillRect(116, Y0 - 4, 42, 5);
          if (e.k === 'stop') { sign(e.at + 2, 'stop', Z.PICS.stop()); const t = e.st ? e.t : 0; pic(cars('#2b7fc4', false), 0, 0, 0); g.save(); g.translate(e.st ? 300 - t * 135 : 300, Y0 - 28); g.rotate(-Math.PI / 2); pic(cars('#2b7fc4', false), 0, 0, 28, 48); g.restore(); }
          else { const L = e.light || 'g'; g.fillStyle = K; g.beginPath(); g.roundRect(76, Y0 - 34, 20, 48, 5); g.fill(); [['r', '#ff3a34'], ['a', '#ffc21a'], ['g', '#22e070']].forEach(([c, col], i) => { g.fillStyle = L === c ? col : '#3a4042'; g.beginPath(); g.arc(86, Y0 - 24 + i * 14, 5.500, 0, 7); g.fill(); }); if (L === 'r') { g.save(); g.translate((e.t - 2.5) * 90 - 20, Y0 - 66); g.rotate(Math.PI / 2); pic(cars('#f2c230', false), 0, 0, 28, 48); g.restore(); } }
        }
        if (e.k === 'zebra') { g.fillStyle = K; g.fillRect(114, Y0 - 34, 92, 30); g.fillStyle = W; for (let i = 0; i < 6; i++) g.fillRect(118 + i * 15, Y0 - 34, 8, 30); const px = 100 + Math.max(0, Math.min(1, ((e.st ? e.t : 0) - 0.8) / 6.4)) * 122, bob = Math.sin(now / 110) * 2; g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(px, Y0 - 20, 6, 0, 7); g.fill(); g.fillStyle = '#c13b7a'; g.beginPath(); g.ellipse(px, Y0 - 19 + bob * 0.3, 5, 10, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a12'; g.beginPath(); g.arc(px, Y0 - 19, 4.5, 0, 7); g.fill(); }
        if (e.k === 'rail') { sign(e.at + 1 - 45, 'rail', Z.PICS.railway(), 46); g.fillStyle = '#6d4a2c'; for (let i = 0; i < VW; i += 13) g.fillRect(i, Y0 - 40, 6, 28); g.fillStyle = '#c3c8ca'; g.fillRect(0, Y0 - 36, VW, 3); g.fillRect(0, Y0 - 20, VW, 3); if (e.st && e.t < 8.2) { const tx = -300 + e.t * 115; for (let i = 0; i < 5; i++) { g.fillStyle = i === 4 ? '#c9571c' : '#3c6e8f'; g.beginPath(); g.roundRect(tx - 330 + i * 82, Y0 - 45, 78, 36, 5); g.fill(); } } }
        if (e.k === 'broken') { pic(cars('#8a4fa0', false), MYX, Y0 - 34, 28, 48); const ty = Y0 + 35 * SCALE * 0.9; g.strokeStyle = R; g.lineWidth = 4; g.beginPath(); g.moveTo(125, ty - 9); g.lineTo(134, ty + 6); g.lineTo(116, ty + 6); g.closePath(); g.stroke(); if (e.st && e.on > y - 60) { g.save(); g.translate(OTHER, sy(e.on)); g.rotate(Math.PI); pic(cars('#2b7fc4', false), 0, 0, 28, 48); g.restore(); } }
        if (e.k === 'school') { sign(e.at - 12, 'kids', Z.PICS.children(), 46); sign(e.at, 's40', speedSign(40)); sign(e.at + 82, 's60', speedSign(60)); }
        if (e.k === 'siren' && e.st) pic(cars('', true), 178, sy(e.y), 30, 52);
      }
      sign(18, 's60', speedSign(60));
      if (END - y < 90) { const f = sy(END); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? K : W; g.fillRect(112 + i * 8, f + j * 8, 8, 8); } }
      pic(cars('#e0592a', false), x, ME, 30, 52); if (br && v > 0) { g.fillStyle = '#ff4034'; g.fillRect(x - 10, ME + 20, 6, 4); g.fillRect(x + 4, ME + 20, 6, 4); }
      if (flash > 0) { g.fillStyle = `rgba(211,32,42,${flash * 0.4})`; g.fillRect(0, 0, VW, VH); }
    }
    function frame(now) {
      if (!cv.isConnected || ended) return; const dt = Math.min(0.05, (now - last) / 1000); last = now; flash = Math.max(0, flash - dt * 1.5);
      v = Math.max(0, Math.min(28, v + (br ? -5 : go ? 3 : -0.5) * dt)); y += v * dt;
      const b = ev.find((e) => e.k === 'broken'), s = ev.find((e) => e.k === 'siren'); let want = MYX;
      if (b && y > b.at - 14 && y < b.at + 16) want = OTHER; if (s && s.st === 1) want = 126; x += Math.max(-60 * dt, Math.min(60 * dt, want - x)) * (v > 0.5 ? 1 : 0);
      if (v * 3.6 > limit + 3) { over += dt; if (over > 1.5) { over = -6; speeding++; say(`Too fast. The limit is ${limit} km/h.`); call.className = 'call bad'; } } else if (over > 0) over = 0;
      ev.forEach((e) => rules(e, dt)); draw(now); spd.textContent = Math.round(v * 3.6); spd.classList.toggle('hot', v * 3.6 > limit + 3); lim.textContent = limit;
      if (y > END) { ended = true; return finish(); } requestAnimationFrame(frame);
    }
    function finish() {
      const good = ev.filter((e) => e.ok).length + (speeding ? 0 : 1);
      root.innerHTML = `<div class="report"><h2>Your drive</h2><ul class="list">${ev.map((e) => `<li class="${e.ok ? 'good' : 'bad'}">${Z.icon(e.ok ? 'tick' : 'x')}<div><b>${e.msg || 'Not reached'}</b><p>${KINDS[e.k].rule} <small>Page ${KINDS[e.k].page}</small></p></div></li>`).join('')}<li class="${speeding ? 'bad' : 'good'}">${Z.icon(speeding ? 'x' : 'tick')}<div><b>${speeding ? 'You went over the speed limit.' : 'You kept to every speed limit.'}</b><p>A limit is the most the law allows, not a target. <small>Page 18</small></p></div></li></ul><button type="button" class="btn go">Finish</button></div>`;
      window.scrollTo(0, 0); const f = root.querySelector('.go'); f.onclick = () => done(good, ev.length + 1); f.focus({ preventScroll: true });
    }
    Z.driveTest = { get state() { return { y, v, ev, limit }; }, pedal: (a, b) => { go = a; br = b; } };
    requestAnimationFrame(frame);
  });
  Z.labs.unshift(Z.labs.pop()); // the drive comes first in the list
})();
