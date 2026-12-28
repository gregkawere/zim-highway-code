#!/usr/bin/env node
/* Turns the text files in content/ into js/data/*.js and checks them.   node tools/build.js */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, 'content', f), 'utf8');
require('../js/signs.js'); require('../js/junction.js');
const Z = globalThis.ZHC, J = Z.junction;
const lines = (t) => t.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
const fail = (m) => { console.error('ERROR: ' + m); process.exitCode = 1; };
let seed = 20240; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---- Facts and pictures
const facts = {}, pics = {};
for (const l of lines(read('facts.txt'))) { const [id, page, text] = l.split('|'); facts[id] = { page: page.split(',')[0], text }; }
for (const l of lines(read('why.txt'))) { const [id, why] = l.split('|'); if (!facts[id]) fail('reason for unknown fact ' + id); else facts[id].why = why; }
for (const id of Object.keys(facts)) if (!facts[id].why) fail('no reason for ' + id);
for (const l of lines(read('pictures.txt'))) { const [id, page, group, name, look] = l.split('|'); if (!Z.PICS[id]) fail('no drawing for ' + id); pics[id] = { page: page.split(',')[0], group, name, look }; }
const topicOfPic = (id) => ({ light: 'lights', marking: 'lights', hand: 'signals', police: 'signals' }[pics[id].group] || 'signs');

// ---- 1. Rules questions, written by hand.   { id, t: topic, q, o: [right, wrong, wrong], w: why, p: page, k: source, d }
const DROP = new Set(lines(read('dropped.txt')));
const parse = (l, where) => { const f = l.split('|').map((x) => x.trim()); if (f.length !== 8) fail(`${where}: ${f.length} fields: ${l}`); return f; };
const rules = [];
for (const file of fs.readdirSync(path.join(ROOT, 'content/questions')).sort()) {
  if (file === 'pictures.txt' || file === 'extra.txt') continue;
  lines(read('questions/' + file)).forEach((l, i) => {
    const [k, kind, q, a, b, c, w, d] = parse(l, file), id = `${file.replace('.txt', '')}#${i + 1}`;
    if (!facts[k]) fail('unknown fact ' + k);
    if (!DROP.has(id)) rules.push({ id, t: k.split('-')[0], q, o: [a, b, c], w, p: facts[k].page, k, d: +d });
  });
}

// ---- 2. Picture questions: hand-written ones, and "what does it mean" / "which picture" made from content/pictures.txt
const picQ = [];
const alike = [['s_bus', 's_minibus', 's_tour', 's_tram'], ['s_goods', 's_goods10', 's_delivery', 's_construction', 's_danger'], ['broken', 'minebroken'], ['solid', 'minesolid', 'doublesolid'], ['stop', 'stop3', 'stop4', 'stopyield'], ['dualfreeway', 'singlefreeway'], ['buslane', 'busreserve'], ['handleft', 'bikeleft', 'tellleft'], ['polfront', 'polboth'], ['polback', 'polboth'], ['cyclesonly', 'cyclesfeet'], ['noovertake', 'nogoodsovertake'], ['s_car', 's_taxi'], ['s_abnormal', 's_mass', 's_goods10'], ['s_day', 's_time', 's_night'], ['yellowkerb', 'stopline'], ['red', 'amber'], ['speed100', 'flashspeed'], ['stopline', 'box'], ['green', 'flashamber', 'redahead', 'redleft'], ['yield', 'stopyield'], ['s_emergency', 's_police', 's_authorised'], ['s_animal', 's_towed'], ['minspeed', 'speed100']];
const clash = (a, b) => alike.some((g) => g.includes(a) && g.includes(b));
const partners = (id, n) => {
  const g = pics[id].group, all = Object.keys(pics).filter((x) => x !== id && !clash(x, id) && pics[x].name !== pics[id].name);
  const same = shuffle(all.filter((x) => pics[x].group === g)), near = shuffle(all.filter((x) => pics[x].group !== g && topicOfPic(x) === topicOfPic(id) && (g === 'plate') === (pics[x].group === 'plate')));
  const out = []; for (const x of [...same, ...near]) if (out.length < n && !out.some((y) => clash(x, y) || pics[y].name === pics[x].name)) out.push(x);
  return out;
};
const noun = { light: 'light', marking: 'road marking', hand: 'signal', police: "officer's signal", plate: 'small plate' };
for (const id of Object.keys(pics)) {
  const p = pics[id], n = noun[p.group] || 'sign', base = { t: topicOfPic(id), p: p.page, k: id };
  const why = `${p.look}. ${/[."]$/.test(p.name) ? p.name : p.name + '.'}`;
  let [a, b] = partners(id, 2);
  picQ.push({ id: `${id}#m`, ...base, q: p.group === 'plate' ? 'This small plate is fixed below a main sign. What does it tell you?' : `What does this ${n} mean?`, o: [p.name, pics[a].name, pics[b].name], w: why, pic: id, d: 1 });
  [a, b] = partners(id, 2);
  picQ.push({ id: `${id}#p`, ...base, q: p.group === 'plate' ? `Which small plate means: ${p.name}?` : `Which ${n} means: ${p.name}?`, o: ['@' + id, '@' + a, '@' + b], w: why, d: 1 });
  if (p.group === 'plate') {
    const s = ['s_pay', 's_max'].includes(id) ? 'busreserve' : 'speed100', nm = p.name.charAt(0).toLowerCase() + p.name.slice(1);
    [a, b] = partners(id, 2);
    picQ.push({ id: `${id}#c`, ...base, q: 'What does the small plate do here?', o: [`Limits the main sign: ${nm}`, 'Cancels the main sign', 'Nothing; it is only decoration'], w: `A secondary plate is used only with a main sign, and it qualifies that sign's meaning.`, pair: [s, id], d: 2 });
  }
}
lines(read('questions/pictures.txt')).forEach((l, i) => {
  const [k, , q, a, b, c, w, d] = parse(l, 'pictures'); if (!pics[k]) return fail('unknown picture ' + k);
  picQ.push({ id: `pictures#${i + 1}`, t: topicOfPic(k), q, o: [a, b, c], w, p: pics[k].page, k, pic: k, d: +d });
});
// Main sign and plate together: whom or when does it bind?
const COMBO = [
  ['speed100', 's_time', 'It is 11:00 in the morning. Does this 100 km/h limit apply now?', 'No, only between 06:00 and 09:00', 'Yes, at all times', 'Yes, but only for buses'],
  ['speed100', 's_time', 'It is 07:30 in the morning. Does this 100 km/h limit apply now?', 'Yes, it is between 06:00 and 09:00', 'No, it starts at 09:00', 'No, plates are only for information'],
  ['noovertake', 's_time', 'When does this overtaking ban apply?', 'Between 06:00 and 09:00', 'At all times except 06:00 to 09:00', 'For six to nine kilometres'],
  ['noovertake', 's_time', 'It is 08:15 and a slow lorry is ahead of you. May you overtake it here?', 'No, the ban applies at this time', 'Yes, the ban starts at 09:00', 'Yes, because lorries are slow'],
  ['speed100', 's_day', 'When does this speed limit apply?', 'In the daytime', 'At night', 'Only when the sun is shining brightly'],
  ['speed100', 's_night', 'When does this speed limit apply?', 'At night', 'In the daytime', 'Only when there is a full moon'],
  ['noovertake', 's_night', 'When does this overtaking ban apply?', 'At night', 'In the daytime', 'Only in bad weather'],
  ['noovertake', 's_day', 'When does this overtaking ban apply?', 'In the daytime', 'At night', 'Only in summer'],
  ['speed100', 's_distance', 'For how far does this speed limit apply?', 'For 5 kilometres', 'For 500 metres', 'From 5 kilometres ahead'],
  ['headlamp', 's_distance', 'For how far must you keep your headlamps on because of these signs?', 'For 5 kilometres', 'For 500 metres', 'For 50 kilometres'],
  ['headlamp', 's_day', 'What do these signs tell you together?', 'Headlamps on in the daytime', 'Headlamps off in the daytime', 'Headlamps on only at night'],
  ['speed100', 's_bus', 'Who must obey this 100 km/h limit?', 'Bus drivers', 'All drivers except bus drivers', 'Only drivers behind a bus'],
  ['speed100', 's_goods', 'You are driving a goods vehicle. What do these signs mean for you?', 'My limit is 100 km/h', 'My limit does not change', 'I may not go past the sign'],
  ['speed100', 's_motorcycle', 'Who must obey this 100 km/h limit?', 'Motor cyclists', 'Pedal cyclists', 'Drivers of every vehicle except motor cycles'],
  ['speed100', 's_minibus', 'You drive a kombi with 14 passengers. What do these signs mean for you?', 'My limit is 100 km/h', 'I may drive faster than 100 km/h', 'I may not go past the sign'],
  ['speed100', 's_danger', 'Who must obey this 100 km/h limit?', 'Drivers carrying dangerous goods', 'Drivers of all cars', 'Drivers following a tanker'],
  ['speed100', 's_abnormal', 'Whom does this limit apply to?', 'Vehicles that operate under a permit', 'All vehicles with trailers', 'Audio-visual vans'],
  ['speed100', 's_towed', 'Whom does this limit apply to?', 'Drivers towing a vehicle or trailer', 'Drivers of all light vehicles', 'Tow-truck drivers with nothing in tow'],
  ['speed100', 's_mass', 'Whom does this limit apply to?', 'Vehicles of the 16 tonne gross mass shown', 'Vehicles with 16 passengers', 'Vehicles longer than 16 metres'],
  ['noovertake', 's_goods', 'Which drivers may not overtake here?', 'Drivers of goods vehicles', 'Drivers of cars only', 'Nobody is forbidden'],
  ['noovertake', 's_bus', 'Which drivers may not overtake here?', 'Bus drivers', 'Taxi drivers', 'Drivers behind a bus'],
  ['noovertake', 's_towed', 'Which drivers may not overtake here?', 'Drivers towing a trailer', 'Drivers of motor cycles', 'Drivers who have passed a trailer'],
  ['noovertake', 's_motorcycle', 'Which riders or drivers may not overtake here?', 'Motor cyclists', 'Pedal cyclists', 'Bus drivers'],
  ['noentry', 's_goods', 'Who may not drive in here?', 'Drivers of goods vehicles', 'Drivers of motor cars', 'Pedestrians'],
  ['noentry', 's_time', 'It is 07:00. May you drive in here?', 'No, entry is banned between 06:00 and 09:00', 'Yes, entry is allowed between 06:00 and 09:00', 'Yes, if the street is empty'],
  ['noentry', 's_construction', 'Who may not drive in here?', 'Drivers of construction vehicles', 'Drivers of delivery vehicles', 'Drivers of taxis'],
  ['noentry', 's_animal', 'Who may not go in here?', 'Drivers of animal-drawn vehicles', 'People walking dogs', 'Farmers in motor cars'],
  ['busreserve', 's_time', 'When is this lane kept for buses?', 'Between 06:00 and 09:00', 'All day', 'From 09:00 to 06:00'],
  ['busreserve', 's_day', 'When is this lane kept for buses?', 'In the daytime', 'At night', 'On sunny days only'],
  ['buslane', 's_time', 'It is 08:00 and you are driving a car. May you use this lane?', 'No, only buses may use it now', 'Yes, buses use it after 09:00', 'Yes, if no bus is coming'],
  ['toll', 's_distance', 'What do these signs tell you together?', 'Toll road for 5 kilometres', 'Toll road starts in 500 metres', 'The toll costs 5 dollars'],
  ['general', 's_distance', 'What do these signs tell you together?', 'A general hazard for the next 5 kilometres', 'The hazard ended 5 kilometres ago', 'The road is closed for 5 kilometres'],
  ['children', 's_time', 'When should you most expect children here?', 'Between 06:00 and 09:00', 'Between 09:00 and 18:00', 'Only at night'],
  ['minspeed', 's_night', 'When does this minimum speed apply?', 'At night', 'In the daytime', 'Only in towns'],
];
COMBO.forEach(([a, b, q, ...o], i) => picQ.push({ id: `combo#${i + 1}`, t: 'signs', q, o, w: `The main sign: ${pics[a].name.toLowerCase()}. The plate limits it: ${pics[b].name.toLowerCase()}.`, p: 41, k: b, pair: [a, b], d: 2 }));

// ---- 3. Junction questions, worked out by js/junction.js
const junQ = [], seen = new Set();
const NAMES = ['ABC', 'BCA', 'CAB', 'ACB', 'BAC', 'CBA'];
const INTRO = { open: 'This intersection has no signs or lights.', amber: 'The amber light is flashing.', stop: '', yield: '', fourway: 'This is a 4-way stop. The numbers show who stopped first.', robot: '', circle: 'This is a traffic circle.' };
const KIND = {
  first: [['Which car goes first?', 'Which car should move first?', 'Which car has precedence over the others?'], (o) => o[0]],
  last: [['Which car goes last?', 'Which car moves last at this intersection?', 'Which car must let the others go first?'], (o) => o[o.length - 1]],
  second: [['Which car goes second?', 'Which car moves second at this intersection?'], (o) => o[1]],
  give: [['Which car must give way?', 'Which car should wait?', 'Which car gives precedence to the other?'], (o) => o[1]],
  law: [['Both cars drive into the junction at the same time. Which car breaks the rule?', 'Assume both cars are moving. Which driver is in the wrong?'], (o) => o[1]],
  ok: [['All three cars drive in together. Which car is NOT breaking the rule?', 'Assume all the cars are moving. Which one is NOT in the wrong?'], (o) => o[0]],
};
const PAGE = { open: 14, amber: 55, stop: 48, yield: 50, fourway: 51, robot: 53, circle: 14 };
let turn = 0;
function ask(base, kinds) {
  for (const kind of kinds) {
    const names = NAMES[turn % 6].split('').filter((n) => 'ABC'.indexOf(n) < base.cars.length), s = J.turned(base, turn * 3 + (turn >> 2)); turn++;
    s.cars = s.cars.map((c, i) => ({ ...c, n: names[i] }));
    const key = JSON.stringify([base.type, base.closed, base.cars.map((c) => [c.arm, c.go, c.stop, c.circ, c.siren]), kind]); if (seen.has(key)) continue; seen.add(key);
    const ord = J.order(s); if (!ord) continue;
    const [texts, pick] = KIND[kind], right = pick(ord), rest = ord.filter((n) => n !== right);
    let q = texts[junQ.length % texts.length]; const siren = s.cars.find((c) => c.siren);
    const intro = siren ? `Car ${siren.n} is an ambulance with its siren on.` : INTRO[s.type];
    const o = [`Car ${right}`, ...rest.map((n) => `Car ${n}`)]; if (o.length < 3) o.push(kind === 'law' ? 'Neither car' : kind === 'first' ? 'Both together' : 'Neither car needs to');
    junQ.push({ id: `junction#${junQ.length + 1}`, t: 'junctions', q: (intro ? intro + ' ' : '') + q, o, w: J.explain(s, ord), p: siren ? 15 : PAGE[s.type], k: 'scene-' + s.type, sc: s, d: s.cars.length === 3 ? 3 : 2 });
  }
}
const two = ['first', 'give', 'law'], three = ['first', 'second', 'last', 'ok'];
const label = (s) => { s.cars.forEach((c, i) => (c.n = 'ABC'[i])); return s; };
for (const t of ['open', 'amber']) for (const arms of [[2, 1], [2, 0], [2, 1, 0]]) for (const s of J.all(t, arms)) if (J.order(label(s))) ask(s, arms.length === 2 ? two : three);
for (const t of ['stop', 'yield']) {
  const kinds = t === 'stop' ? ['first', 'give'] : ['give', 'law'];
  for (const arms of [[1, 0], [1, 2], [1, 3], [1, 0, 2], [1, 3, 0], [1, 3, 2]]) for (const s of J.all(t, arms)) if (J.order(label(s))) ask(s, arms.length === 2 ? kinds : three);
  for (const arms of [[1, 0], [1, 2], [0, 2], [1, 0, 2]]) for (const s of J.all(t, arms, { closed: 3 })) if (J.order(label(s))) ask(s, arms.length === 2 ? kinds : three);
}
for (const arms of [[0, 1], [0, 2], [0, 2, 1]]) for (const s of J.all('robot', arms)) if (J.order(label(s))) ask(s, arms.length === 2 ? two : three);
for (let r = 0; r < 4; r++) ask({ type: 'circle', major: 0, cars: [{ arm: 2, circ: true, go: 'ahead' }, { arm: 2, go: 'ahead' }].map((c) => ({ ...c, arm: (c.arm + r) % 4 })) }, two);
// A circulating car near one entry leaves the far entry free (Highway Code page 14, picture)
for (let r = 0; r < 4; r++) for (const [q, i] of [['Two cars wait at the edge of this traffic circle. Which car may enter now without getting in anyone\u2019s way?', 2], ['Which car must NOT enter this traffic circle yet?', 1]]) {
  const names = NAMES[turn++ % 6].split(''), cars = [{ arm: 2, circ: true }, { arm: 2 }, { arm: 0 }].map((c, j) => ({ go: 'ahead', ...c, arm: (c.arm + r) % 4, n: names[j] })), [c, w, f] = names;
  junQ.push({ id: `junction#${junQ.length + 1}`, t: 'junctions', q, o: i === 2 ? [`Car ${f}`, `Car ${w}`, 'Neither car'] : [`Car ${w}`, `Car ${f}`, 'Both waiting cars'], w: `Car ${c} is about to pass in front of Car ${w}, so Car ${w} waits. Car ${f} has room to enter without making Car ${c} brake.`, p: 14, k: 'scene-circle', sc: { type: 'circle', major: 0, cars }, d: 3 });
}
for (const arms of [[2, 1], [2, 0], [2, 3]]) for (const s of J.all('open', arms)) { s.cars[0].siren = true; if (J.order(label(s)) && J.conflict(s.cars[0], s.cars[1])) ask(s, ['first', 'give']); }
const need = 480 - junQ.length; let made = 0;
for (const arms of [[2, 1, 0], [2, 3, 1], [2, 1], [0, 3, 2], [1, 0, 3]]) for (const s of J.all('fourway', arms)) {
  if (made >= need) break; const st = shuffle([1, 2, 3].slice(0, arms.length)); s.cars.forEach((c, i) => (c.stop = st[i])); label(s);
  if (rnd() < 0.5) continue; const n0 = junQ.length; ask(s, [arms.length === 2 ? two[made % 2] : three[made % 3]]); made += junQ.length - n0;
}

// ---- Eighty papers of 25: 13 rules, 6 signs and signals, 6 junctions. Every question is in exactly one paper.
const N = { rules: 1040, pics: 480, junctions: 480 };
if (rules.length !== N.rules) fail(`rules ${rules.length}, want ${N.rules}`);
if (picQ.length !== N.pics) fail(`pictures ${picQ.length}, want ${N.pics}`);
if (junQ.length !== N.junctions) fail(`junctions ${junQ.length}, want ${N.junctions}`);
const PAPERS = 80, papers = Array.from({ length: PAPERS }, () => []);
const deal = (list) => { // spread topics and sources evenly over the papers
  const by = {}; shuffle(list).forEach((q) => (by[q.k + '|' + q.t] = by[q.k + '|' + q.t] || []).push(q));
  let i = 0; shuffle(Object.keys(by)).sort((a, b) => a.split('|')[1].localeCompare(b.split('|')[1])).forEach((k) => by[k].forEach((q) => papers[(i++) % PAPERS].push(q)));
};
deal(rules); deal(picQ); deal(junQ);
const bank = [...rules, ...picQ, ...junQ], index = new Map(bank.map((q, i) => [q.id, i]));
const extra = lines(read('questions/extra.txt')).map((l, i) => { const [k, , q, a, b, c, w, d] = parse(l, 'extra'); return { id: `extra#${i + 1}`, t: 'extra', q, o: [a, b, c], w, p: 0, k, d: +d, ...(k.startsWith('x_') ? { pic: k } : {}) }; });

// ---- Units and lessons
const units = []; const taught = new Set();
for (const l of lines(read('lessons.txt'))) {
  if (l.startsWith('>')) { const [t, title, can, why] = l.slice(1).split('|').map((x) => x.trim()); units.push({ t, title, can, why, lessons: [] }); continue; }
  const [title, ids, lab] = l.split('|').map((x) => x.trim()), items = ids.split(' ');
  items.forEach((x) => { if (!facts[x] && !pics[x]) fail(`lesson "${title}": unknown ${x}`); taught.add(x); });
  units[units.length - 1].lessons.push({ title, items, ...(lab ? { lab } : {}) });
}
for (const x of [...Object.keys(facts), ...Object.keys(pics)]) if (!taught.has(x)) fail('never taught: ' + x);

// ---- Checks on every question
const texts = new Set();
for (const q of [...bank, ...extra]) {
  if (new Set(q.o).size !== 3) fail('repeated option in ' + q.id);
  if (!q.w) fail('no explanation in ' + q.id);
  const key = [q.q, q.o.slice().sort().join('/'), q.pic, q.pair, JSON.stringify(q.sc)].join('|'); if (texts.has(key)) fail('repeated question ' + q.id); texts.add(key);
}
papers.forEach((p, i) => { if (p.length !== 25) fail(`paper ${i + 1} has ${p.length}`); });

const out = (file, name, data) => fs.writeFileSync(path.join(ROOT, 'js/data', file), `/* Made by tools/build.js from content/. Do not edit by hand. */\n(window.ZHC = window.ZHC || {}).${name} = ${JSON.stringify(data)};\n`);
fs.mkdirSync(path.join(ROOT, 'js/data'), { recursive: true });
out('course.js', 'course', { units, facts, pics });
out('questions.js', 'bank', bank); out('papers.js', 'papers', papers.map((p) => p.map((q) => index.get(q.id)))); out('extra.js', 'extra', extra);

// ---- notes.html: the whole Code in simple words, readable without JavaScript and by search engines
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const URL0 = 'https://gregkawere.github.io/zim-highway-code/';
const pageOf = (p) => (p === 'cover' ? 'back cover' : 'page ' + p);
const notes = `<!DOCTYPE html>
<!-- Made by tools/build.js from content/. Do not edit by hand. -->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Zimbabwe Highway Code in simple notes: rules and road signs</title>
<meta name="description" content="The rules of the Zimbabwe Highway Code in simple words, with ${Object.keys(pics).length} road signs, signals and markings and their meanings. Free revision notes for the provisional licence test.">
<link rel="canonical" href="${URL0}notes.html"><link rel="icon" href="icons/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="css/app.css"><link rel="stylesheet" href="css/notes.css"></head>
<body><main class="page notes"><a class="back" href="./">Open the app</a><h1>The Zimbabwe Highway Code in simple notes</h1><p class="lead">${Object.keys(facts).length} rules in our own words, each with its page in the Highway Code and our own explanation of the reason, and ${Object.keys(pics).length} signs, signals and markings. Use it to revise, and keep the official Highway Code as your authority.</p>
<nav aria-label="Topics"><ul>${units.map((u) => `<li><a href="#${u.t}">${u.title}</a></li>`).join('')}<li><a href="#sign-list">Road signs and meanings</a></li></ul></nav>
${units.map((u) => `<section id="${u.t}"><h2>${u.title}</h2><p class="why">${u.why}</p><ul>${Object.entries(facts).filter(([k]) => k.startsWith(u.t + '-')).map(([, f]) => `<li>${esc(f.text)} <small>(${pageOf(f.page)})</small><span class="because">Why? ${esc(f.why)}</span></li>`).join('')}</ul></section>`).join('\n')}
<section id="sign-list" class="book"><h2>Road signs and meanings</h2><ul>${Object.entries(pics).map(([id, p]) => `<li><span class="bs">${Z.pic(id)}</span><b>${esc(p.name)}</b><small>${esc(p.look)}. Page ${p.page}</small></li>`).join('')}</ul></section>
<p class="fine">Independent study notes. Not made or approved by VID, the Traffic Safety Council of Zimbabwe or the Ministry of Transport.</p></main></body></html>
`;
fs.writeFileSync(path.join(ROOT, 'notes.html'), notes);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${URL0}</loc></url><url><loc>${URL0}notes.html</loc></url></urlset>\n`);

// ---- docs/CURRICULUM.md
fs.writeFileSync(path.join(ROOT, 'docs/CURRICULUM.md'), `# Curriculum\n\nMade by \`node tools/build.js\` from \`content/lessons.txt\`. ${units.length} units and ${units.reduce((n, u) => n + u.lessons.length, 0)} lessons cover all ${Object.keys(facts).length} facts and ${Object.keys(pics).length} pictures. The build stops if one is never taught.\n\n` + units.map((u, i) => `## ${i + 1}. ${u.title}\n\n**You will be able to:** ${u.can}.\n\n**First principle:** ${u.why}\n\n| Lesson | Teaches | Highway Code pages | Lab |\n| --- | --- | --- | --- |\n${u.lessons.map((l) => `| ${l.title} | ${l.items.length} ${facts[l.items[0]] ? 'rules' : 'pictures and rules'} | ${[...new Set(l.items.map((x) => (facts[x] || pics[x]).page))].join(', ')} | ${l.lab || ''} |`).join('\n')}\n`).join('\n'));

// ---- sw.js: list every file, and name the cache after their contents so that a change reaches people
const files = []; const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).forEach((f) => (f.isDirectory() ? walk(d + '/' + f.name) : files.push((d + '/' + f.name).replace(/^\.\//, ''))));
['css', 'fonts', 'icons', 'js'].forEach(walk); files.push('index.html', 'notes.html', 'manifest.webmanifest');
const keep = files.filter((f) => !/LICENSE/.test(f)), hash = require('crypto').createHash('sha256'); keep.forEach((f) => hash.update(f).update(fs.readFileSync(path.join(ROOT, f))));
fs.writeFileSync(path.join(ROOT, 'sw.js'), fs.readFileSync(path.join(__dirname, 'sw-template.js'), 'utf8').replace('__VERSION__', hash.digest('hex').slice(0, 10)).replace('__FILES__', JSON.stringify(['./', ...keep])));

console.log(`${bank.length} questions (${rules.length} rules, ${picQ.length} signs and signals, ${junQ.length} junctions) in ${papers.length} papers; ${extra.length} extras; ${units.length} units, ${units.reduce((n, u) => n + u.lessons.length, 0)} lessons`);
