/* Plays the whole app in Chrome: every lesson, unit test, lab, practice set and an exam, on a phone size and a desktop size.
   Needs Playwright: npm install --no-save playwright, then node tests/play-all.js */
const path = require('path'), http = require('http'), fs = require('fs');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json' };
const server = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html'; fs.readFile(path.join(ROOT, path.normalize(f)), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[f.split('.').pop()] || 'text/plain' }); r.end(e ? '' : d); }); });
let failed = 0; const check = (ok, msg) => { if (!ok) { failed++; console.log('FAIL', msg); } };

/* Runs inside the page: answers whatever is on the screen until the finish screen shows. */
async function finishRun(wrongEvery) {
  const nap = (t) => new Promise((r) => setTimeout(r, t)); let n = 0, questions = 0;
  while (!document.querySelector('.finish')) {
    if (n++ > 400) return { stuck: document.querySelector('#app').innerText.slice(0, 200) };
    if (document.documentElement.scrollWidth > innerWidth) return { stuck: 'sideways scroll' };
    const next = document.querySelector('.run footer .btn');
    if (next) next.click();
    else { const o = [...document.querySelectorAll('.option:not(:disabled)')]; if (!o.length) { await nap(5); continue; } questions++; const want = wrongEvery && questions % wrongEvery === 0 ? 1 : 0; o.find((b) => +b.dataset.i === want).click(); }
    if (n % 20 === 0) await nap(0);
  }
  return { questions, text: document.querySelector('.finish').innerText.slice(0, 80) };
}

async function play(browser, name, options, base) {
  const ctx = await browser.newContext(options), page = await ctx.newPage(); page.on('pageerror', (e) => check(false, `${name}: ${e.message}`)); page.on('dialog', (d) => d.accept());
  await page.goto(base); await page.waitForSelector('.unit');
  const units = await page.evaluate(() => ZHC.course.units.map((u) => [u.t, u.lessons.length]));
  const open = async (h) => { await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(25); };
  let lessons = 0, asked = 0;
  for (const [t, n] of units) {
    for (let i = 0; i < n; i++) { await open(`#lesson/${t}/${i}`); const r = await page.evaluate(finishRun, i % 3 ? 0 : 4); check(!r.stuck && r.questions >= 3, `${name}: lesson ${t} ${i}: ${JSON.stringify(r)}`); lessons++; asked += r.questions || 0; }
    await open(`#test/${t}`); const r = await page.evaluate(finishRun, 0); check(/passed/.test(r.text || ''), `${name}: unit test ${t}: ${JSON.stringify(r)}`);
  }
  for (const k of ['smart', 'mistakes', 'cars', 'extra', 'signs']) { await open('#practice/' + k); const r = await page.evaluate(finishRun, 5); check(!r.stuck, `${name}: practice ${k}: ${r.stuck}`); }

  await open('#practice/check'); const plan = await page.evaluate(finishRun, 4); check(/plan is ready/.test(plan.text || '') && await page.evaluate(() => ZHC.store.s.start.length === 3), `${name}: quick check: ${JSON.stringify(plan)}`);
  // Race: 12 right wins; doing nothing loses. Missions pay once.
  await open('#race'); await page.click('.go'); for (let i = 0; i < 12; i++) await page.click('.option[data-i="0"]:not(:disabled)'); await page.waitForSelector('.finish'); check(/beat the goat/.test(await page.innerText('.finish')), `${name}: race not won`);
  await open('#race?2'); await page.click('.go'); await page.waitForSelector('.finish', { timeout: 90000 }); check(/got there first|Time is up/.test(await page.innerText('.finish')), `${name}: race not lost`);
  check(await page.evaluate(() => { const S = ZHC.store, x = S.s.xp; S.count('race'); S.count('lesson'); return S.missions().length === 3 && new Set(S.missions().map((m) => m.k)).size === 3 && S.s.xp === x; }), `${name}: missions`);
  // Exam: 22 right passes, 21 does not; it survives a reload
  for (const [paper, wrong, pass] of [[7, 3, true], [8, 4, false], ['mix', 0, true]]) {
    await open('#exam/' + paper);
    for (let i = 0; i < 25; i++) { await page.click(`.option[data-i="${i < wrong ? 1 : 0}"]`); if (i === 10) { await page.reload(); await page.waitForSelector('.exam .chosen'); } if (i < 24) await page.click('.nextq'); }
    check(!(await page.$('.option.right')), `${name}: exam shows answers too early`); await page.click('.nextq'); await page.waitForSelector('.finish');
    const t = await page.innerText('.finish'); check(/You passed/.test(t) === pass && t.includes(`${25 - wrong} of 25`), `${name}: exam ${paper} result: ${t.slice(0, 60)}`);
  }
  // Labs
  for (const id of await page.evaluate(() => ZHC.labs.map((l) => l.id))) {
    await open('#lab/' + id); await page.click('.labintro .go');
    if (id === 'drive') await page.evaluate(() => { const t = setInterval(() => { if (!document.querySelector('.drive')) return clearInterval(t); const { y, v, ev, limit } = ZHC.driveTest.state; let stopAt = Infinity; for (const e of ev) { const d = e.at - y - 2.4; if (d < -1) continue; if (e.k === 'stop' && !(e.st === 1 && e.t > 2.8)) stopAt = Math.min(stopAt, d - 2); if (e.k === 'robot' && (e.light === 'a' || e.light === 'r')) stopAt = Math.min(stopAt, d - 2); if (e.k === 'zebra' && e.st && e.t < 7.6) stopAt = Math.min(stopAt, d - 2); if (e.k === 'rail' && e.st && e.t < 8.2) stopAt = Math.min(stopAt, d - 5); if (e.k === 'broken' && e.st && e.on > y - 8) stopAt = Math.min(stopAt, d - 12); if (e.k === 'siren' && e.st === 1) stopAt = 0; if (e.k === 'school' && !e.st && d < 60) stopAt = Math.min(stopAt, 1e3); } const school = ev.find((e) => e.k === 'school'), sd = school.at - y - 2.4; const top = (sd < 45 && sd > -82 ? 36 : 52) / 3.6, need = v * v / 9 + 1; ZHC.driveTest.pedal(stopAt > need + 2 && v < top, stopAt <= need || v > top + 0.6); }, 30); });
    const end = Date.now() + 260000;
    while (!(await page.$('.finish')) && Date.now() < end) {
      await page.evaluate((id) => { // answer as a careful learner would
        const q = (s) => document.querySelector(s); if (document.documentElement.scrollWidth > innerWidth) throw new Error('sideways scroll in lab ' + id); const go = q('.labfoot .btn.go') || q('.report .go'), set = (i, v) => { i.value = v; i.dispatchEvent(new Event('input')); };
        if (id === 'night') { const alert = q('.count').classList.contains('alert'), full = q('.beam').textContent === 'Dip lights'; if (alert || (!full && /use full/.test(q('.count').textContent))) q('.beam').click(); return; }
        if (id === 'drive' && !q('.report')) return;
        if (id === 'gap' && go && /Check/.test(go.textContent)) set(q('input'), Math.min(10, +q('.ask b').textContent.split(' ')[0] / 15 + 1));
        if (id === 'stopping' && go && /Brake/.test(go.textContent) && !go.disabled) { const a = q('.ask').textContent, m = a.match(/(\d+) km\/h/); set(q('input'), m ? m[1] : /child/.test(a) ? 40 : 60); }
        if (id === 'signals' && go && /Give/.test(go.textContent)) { const a = q('.ask').textContent, [p, m] = /right\.”$/.test(a) && /turn/.test(a) ? ['out', 'still'] : /left/.test(a) ? ['out', 'anti'] : /slow/.test(a) ? ['out', 'updown'] : /stop/.test(a) ? ['up', 'still'] : ['low', 'fro']; q(`[data-p=${p}]`).click(); q(`[data-m=${m}]`).click(); }
        if (id === 'parking' && /Check/.test(go.textContent)) [1, 2, 7].forEach((i) => q(`.letters [data-i="${i}"]`).click());
        if (id === 'triangle' && /Check/.test(go.textContent)) { document.querySelectorAll('input').forEach((i) => set(i, 40)); q('[data-s="1"]').click(); }
        if (go && !go.disabled) go.click(); else { const c = q('.choices .btn:not(:disabled)'); if (c) c.click(); }
      }, id); await page.waitForTimeout(id === 'night' || id === 'drive' ? 80 : 30);
    }
    const t = (await page.$('.finish')) ? (await page.innerText('.finish .big')) : 'never finished'; console.log(`  ${name} lab ${id}: ${t}`); check(/of/.test(t), `${name}: lab ${id} ${t}`);
    if (['night', 'stopping', 'gap', 'signals', 'parking', 'triangle', 'drive'].includes(id)) { const [a, b] = t.split(' of '); check(a === b, `${name}: careful play of ${id} should be perfect, got ${t}`); }
  }
  for (const h of ['learn', 'practise', 'labs', 'exams', 'me', 'signs']) { await open('#' + h); check(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${name}: sideways scroll on ${h}`); }
  const save = await page.inputValue('.code').catch(() => null) || (await open('#me'), await page.inputValue('.code'));
  await page.evaluate(() => ZHC.store.reset()); await page.evaluate((c) => ZHC.store.import(c), save); check((await page.evaluate(() => ZHC.store.s.xp)) > 1000, `${name}: save code did not bring progress back`);
  if (name === 'phone') { await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(1500); await ctx.setOffline(true); await page.reload(); check(await page.waitForSelector('.tabs', { timeout: 5000 }).then(() => true, () => false), 'does not open offline'); await page.goto(base + 'notes.html'); check((await page.innerText('h1')).includes('Highway Code'), 'notes do not open offline'); }
  console.log(`${name}: ${lessons} lessons, ${asked} questions answered`); await ctx.close();
}
(async () => {
  await new Promise((r) => server.listen(0, r)); const base = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  await Promise.all([play(browser, 'phone', { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }, base), play(browser, 'desktop', { viewport: { width: 1280, height: 800 } }, base)]);
  await browser.close(); server.close(); console.log(failed ? `${failed} problems` : 'All good'); process.exitCode = failed ? 1 : 0;
})();
