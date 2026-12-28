/* Answers every junction question a second way, without js/junction.js's rule code: it works from
   compass directions and traced paths, tries every possible order, and keeps those that break no rule. */
const fs = require('fs'), path = require('path');
global.window = globalThis;
const load = (f) => require(path.join(__dirname, '..', f));
load('js/data/questions.js');
const heading = [[0, 1], [-1, 0], [0, -1], [1, 0]]; // cars from north, east, south, west (y grows downwards)
const right = ([x, y]) => [-y, x], left = ([x, y]) => [y, -x], neg = ([x, y]) => [-x, -y];
function trace(c) { // points on the car's path; it keeps to the left half of each road
  const h = heading[c.arm], L = left(h), out = { left: left(h), ahead: h, right: right(h) }[c.go], OL = left(out), pts = [];
  const from = [-h[0] * 2 + L[0] * 0.5, -h[1] * 2 + L[1] * 0.5], to = [out[0] * 2 + OL[0] * 0.5, out[1] * 2 + OL[1] * 0.5];
  const corner = c.go === 'ahead' ? null : [h[0] * (h[0] ? 1 : 0) * 0 + (L[0] * 0.5 || OL[0] * 0.5), L[1] * 0.5 || OL[1] * 0.5];
  for (let t = 0; t <= 1.0001; t += 0.01) pts.push(!corner ? [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t] : t < 0.5 ? [from[0] + (corner[0] - from[0]) * t * 2, from[1] + (corner[1] - from[1]) * t * 2] : [corner[0] + (to[0] - corner[0]) * (t - 0.5) * 2, corner[1] + (to[1] - corner[1]) * (t - 0.5) * 2]);
  return pts;
}
const cross = (a, b) => { const A = trace(a), B = trace(b); return A.some((p) => B.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.12)); };
const same = (a, b) => a[0] === b[0] && a[1] === b[1];
function mustWait(s, a, b) { // is it wrong for a to go before b?
  if (a.siren) return false; if (b.siren) return true;
  if (s.type === 'fourway') return a.stop > b.stop;
  if (s.type === 'circle') return !a.circ && !!b.circ && a.arm === b.arm;
  const ns = (c) => heading[c.arm][0] === 0, mainNS = s.major % 2 === 0, main = (c) => ns(c) === mainNS;
  if (s.type === 'robot' && !main(a)) return main(b);
  if (s.type === 'robot' && !main(b)) return false;
  if ((s.type === 'stop' || s.type === 'yield') && main(a) !== main(b)) return !main(a) && cross(a, b);
  if (!cross(a, b)) return false;
  if (same(heading[b.arm], neg(heading[a.arm]))) return a.go === 'right' && b.go !== 'right';
  return same(heading[b.arm], left(heading[a.arm])); // a car from my right drives towards my left
}
const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
let bad = 0, n = 0;
for (const q of window.ZHC.bank.filter((x) => x.sc)) {
  n++;
  const ok = perms(q.sc.cars).filter((p) => p.every((a, i) => p.slice(i + 1).every((b) => !mustWait(q.sc, a, b)))).map((p) => p.map((c) => c.n));
  const text = q.q; let want;
  if (/may enter now/.test(text)) { const w = q.sc.cars.filter((c) => !c.circ && !q.sc.cars.some((b) => b !== c && mustWait(q.sc, c, b))); want = w.length === 1 ? w[0].n : null; }
  else if (/must NOT enter/.test(text)) { const w = q.sc.cars.filter((c) => q.sc.cars.some((b) => b !== c && mustWait(q.sc, c, b))); want = w.length === 1 ? w[0].n : null; }
  else if (ok.length !== 1) want = null;
  else { const o = ok[0]; want = /second/.test(text) ? o[1] : /last|let the others/.test(text) ? o[o.length - 1] : /first\?|precedence over|NOT/.test(text) ? o[0] : o[1]; }
  if (`Car ${want}` !== q.o[0]) { bad++; console.log('DIFFERENT', q.id, q.q, 'bank says', q.o[0], 'check says', want, JSON.stringify(q.sc)); }
}
console.log(`${n} junction questions checked a second way, ${bad} different`);
process.exitCode = bad ? 1 : 0;
