/* Junction scenes: who goes first, and how to draw it.
   A scene: { type, major, cars: [{ n: 'A', arm: 0..3, go: 'left'|'ahead'|'right', stop, circ, siren }] }
   Arms are 0 north, 1 east, 2 south, 3 west. Zimbabwe drives on the LEFT.
   Rules used, with Highway Code pages: right-hand rule (14, 29), never turn right in front of oncoming
   traffic (13, 29), stop and yield signs (48 to 51), 4-way stop (28, 51), traffic lights (53 to 55),
   traffic circles (14, 29), emergency vehicles (15, 36). */
(function (root) {
  const Z = (root.ZHC = root.ZHC || {});
  const rightOf = (a) => (a + 3) % 4, opposite = (a) => (a + 2) % 4;
  const exitArm = (c) => (c.arm + { left: 1, ahead: 2, right: 3 }[c.go]) % 4;
  // The quarters of the junction a path uses. Quarter q lies to the left of a car entering from arm q.
  const zones = (c) => ({ left: [c.arm], ahead: [c.arm, (c.arm + 1) % 4], right: [c.arm, opposite(c.arm), 'mid'] }[c.go]);
  const conflict = (a, b) => zones(a).some((z) => zones(b).includes(z));
  const lit = (s, c) => (c.arm % 2 === s.major % 2 ? 'g' : 'r');

  /* Why must a wait for b? Returns a reason code or null. */
  function yields(s, a, b) {
    if (b.siren && !a.siren) return 'siren';
    if (a.siren) return null;
    if (s.type === 'fourway') return a.stop > b.stop ? 'order' : null;
    if (s.type === 'circle') return !a.circ && b.circ && b.arm === a.arm ? 'circle' : null;
    if (s.type === 'robot') {
      if (lit(s, a) === 'r') return lit(s, b) === 'g' ? 'red' : null;
      return lit(s, b) === 'g' && b.arm === opposite(a.arm) && a.go === 'right' && b.go !== 'right' ? 'oncoming' : null;
    }
    const aMinor = (s.type === 'stop' || s.type === 'yield') && a.arm % 2 !== s.major % 2;
    const bMinor = (s.type === 'stop' || s.type === 'yield') && b.arm % 2 !== s.major % 2;
    if (aMinor && !bMinor) return s.type;
    if (!aMinor && bMinor) return null;
    if (b.arm === rightOf(a.arm)) return 'right';
    if (b.arm === opposite(a.arm) && a.go === 'right' && b.go !== 'right') return 'oncoming';
    return null;
  }

  /* The only possible order, or null when the scene is not clear enough to ask about. */
  function order(s) {
    if (s.type !== 'circle') for (const a of s.cars) for (const b of s.cars) {
      if (a === b) continue;
      const y = yields(s, a, b);
      if (y && !['order', 'siren', 'red'].includes(y) && !conflict(a, b)) return null;
      if (!y && !yields(s, b, a) && conflict(a, b)) return null;
    }
    let left = s.cars.slice(); const out = [];
    while (left.length) {
      const free = left.filter((a) => !left.some((b) => b !== a && yields(s, a, b)));
      if (free.length !== 1) return null;
      out.push(free[0].n); left = left.filter((c) => c !== free[0]);
    }
    return out;
  }

  const WHY = {
    right: (a, b) => `Car ${b} comes from the road on Car ${a}'s right, so Car ${a} gives way to it.`,
    oncoming: (a, b) => `Car ${a} is turning right across the path of oncoming Car ${b}, so Car ${a} waits.`,
    stop: (a, b) => `Car ${a} has a stop sign, so it gives way to Car ${b}.`,
    yield: (a, b) => `Car ${a} has a yield sign, so it gives way to Car ${b}.`,
    red: (a) => `Car ${a} faces a red light and must stay behind the stop line.`,
    circle: (a, b) => `Car ${b} is already in the circle, so Car ${a} must let it pass.`,
    siren: (a, b) => `Car ${b} is an ambulance with its siren on. It goes before all other traffic.`,
    order: (a, b) => `Car ${b} stopped before Car ${a}, so it goes before Car ${a}.`,
  };
  /* Explain each step of the order. */
  function explain(s, ord) {
    const by = Object.fromEntries(s.cars.map((c) => [c.n, c])), out = [];
    for (let i = 1; i < ord.length; i++) {
      const a = by[ord[i]];
      const b = by[ord[i - 1]], y = yields(s, a, b);
      if (y) out.push(WHY[y](a.n, b.n));
    }
    return [...new Set(out)].join(' ') + (ord.length > 2 ? ` Order: ${ord.join(', ')}.` : '');
  }

  // ---- Drawing, on a 200 x 200 board. Paths are written for a car from the south, then turned.
  const TURN = [180, 270, 0, 90];
  const PATHS = { left: 'M86 158V136Q86 114 64 114H6', ahead: 'M86 158V6', right: 'M86 158V112Q88 86 114 86H194' };
  const COLOURS = { A: '#e0592a', B: '#2b7fc4', C: '#f2c230', D: '#57a05c' };
  function board(s) {
    const { TAR, GRASS, W, Y } = Z.COL, tee = s.closed;
    const armRoad = (a) => (tee === a ? '' : `<g transform="rotate(${TURN[a]} 100 100)"><path d="M72 100h56v100H72z" fill="${TAR}"/><path d="M100 ${s.type === 'circle' ? 158 : 132}V200" stroke="${W}" stroke-width="2" stroke-dasharray="9 7"/></g>`);
    let g = `<rect width="200" height="200" rx="10" fill="${GRASS}"/>${[0, 1, 2, 3].map(armRoad).join('')}`;
    if (s.type === 'circle') g += `<circle cx="100" cy="100" r="54" fill="${TAR}"/><circle cx="100" cy="100" r="22" fill="${GRASS}" stroke="${W}" stroke-width="2.500"/>` + [0, 1, 2, 3].map((a) => `<path transform="rotate(${TURN[a]} 100 100)" d="M73 153h26" stroke="${W}" stroke-width="2.500" stroke-dasharray="5 3"/>`).join('');
    else if (tee === undefined) g += `<path d="M72 72h56v56H72z" fill="${TAR}"/>`;
    else g += `<g transform="rotate(${TURN[tee]} 100 100)"><path d="M72 72h56v56H72z" fill="${TAR}"/></g>`;
    const sign = (a, x) => `<g transform="rotate(${TURN[a]} 100 100)"><g transform="translate(60 141) rotate(${-TURN[a]})">${x}</g></g>`;
    const bar = (a, dashed) => `<path transform="rotate(${TURN[a]} 100 100)" d="M73 131h26" stroke="${W}" stroke-width="4" ${dashed ? 'stroke-dasharray="5 3"' : ''}/>`;
    [0, 1, 2, 3].forEach((a) => {
      if (tee === a) return;
      const minor = a % 2 !== s.major % 2;
      if (s.type === 'stop' && minor) g += bar(a) + sign(a, Z.stopSign(0, 0, 11));
      if (s.type === 'yield' && minor) g += bar(a, true) + sign(a, Z.yieldSign(0, 0, 11));
      if (s.type === 'fourway') g += bar(a) + sign(a, `${Z.stopSign(0, -3, 10)}<rect x="-4" y="7" width="8" height="8" fill="${Z.COL.R}"/>${Z.svgText('4', 0, 14, 8, W)}`);
      if (s.type === 'robot' || s.type === 'amber') {
        const c = s.type === 'amber' ? 'a' : a % 2 === s.major % 2 ? 'g' : 'r';
        const l = (y, k, col) => `<circle cy="${y}" r="3.700" fill="${c === k ? col : '#3a4042'}" ${s.type === 'amber' && k === 'a' ? 'class="flash"' : ''}/>`;
        g += bar(a) + sign(a, `<rect x="-6" y="-14" width="12" height="28" rx="3" fill="#17191a" stroke="#fff"/>${l(-9, 'r', '#ff3a34')}${l(0, 'a', '#ffc21a')}${l(9, 'g', '#22e070')}`);
      }
    });
    return g;
  }
  const body = (c, x = 0, y = 0, rot = 0, up = 0) => {
    if (!c.siren) return Z.carTop(x, y, COLOURS[c.n], rot, c.n, 1.15);
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-11" y="-20" width="22" height="40" rx="4" fill="#fff" stroke="#0004"/><path d="M-8-13q8-4 16 0l-1.500 6h-13z" fill="#bfe0ee"/><rect class="flash" x="-8" y="-4" width="16" height="4" fill="#2456e0"/><g transform="translate(0 9) rotate(${-rot})"><circle r="7" fill="#d3202a"/>${Z.svgText(c.n, 0, 3.600, 10, '#fff')}</g></g>`;
  };
  function scene(s) {
    const cars = s.cars.map((c) => {
      const t = TURN[c.arm], col = '#fff';
      if (s.type === 'circle') {
        if (c.circ) { // half-way between the arm on the right and the arm it will pass
          const ang = [-45, 45, 135, 225][rightOf(c.arm)], r = Math.PI / 180 * ang, x = 100 + 38 * Math.cos(r), y = 100 + 38 * Math.sin(r);
          const e = Math.PI / 180 * (ang + 58), ex = 100 + 38 * Math.cos(e), ey = 100 + 38 * Math.sin(e);
          return `<path d="M${x} ${y}A38 38 0 0 1 ${ex} ${ey}" stroke="${col}" stroke-width="3" fill="none" marker-end="url(#ja)"/>${body(c, x, y, ang + 180)}`;
        }
        return `<g transform="rotate(${t} 100 100)"><path d="M86 172Q86 142 66 126" stroke="${col}" stroke-width="3" fill="none" marker-end="url(#ja)"/></g>${at(c, t, 176)}`;
      }
      const stub = { left: 'M86 158V132Q86 114 70 114H52', ahead: 'M86 158V62', right: 'M86 158V112Q88 86 114 86H148' }[c.go];
      return `<g transform="rotate(${t} 100 100)"><path d="${stub}" stroke="${col}" stroke-width="3" fill="none" stroke-dasharray="6 3.500" marker-end="url(#ja)"/></g>${at(c, t, 160)}` + (c.stop ? badge(c, t) : '');
    }).join('');
    return Z.svg(`<defs><marker id="ja" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0l8 4-8 4z" fill="#fff"/></marker></defs>${board(s)}${cars}`, '0 0 200 200');
  }
  const spin = (x, y, t) => { const r = t * Math.PI / 180, dx = x - 100, dy = y - 100; return [100 + dx * Math.cos(r) - dy * Math.sin(r), 100 + dx * Math.sin(r) + dy * Math.cos(r)]; };
  function at(c, t, y) { const [px, py] = spin(86, y, t); return body(c, +px.toFixed(1), +py.toFixed(1), t); }
  function badge(c, t) { const [x, y] = spin(114, 168, t); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-13" y="-8" width="26" height="16" rx="8" fill="#17191a"/>${Z.svgText(['', '1st', '2nd', '3rd'][c.stop], 0, 4, 11, '#fff')}</g>`; }

  // ---- Making scenes
  const GO = ['left', 'ahead', 'right'];
  function* all(type, arms, extra = {}) {
    const n = arms.length;
    for (let m = 0; m < 3 ** n; m++) {
      const cars = arms.map((arm, i) => ({ arm, go: GO[Math.floor(m / 3 ** i) % 3] }));
      if (extra.closed !== undefined && cars.some((c) => exitArm(c) === extra.closed || c.arm === extra.closed)) continue;
      yield { type, major: 0, ...extra, cars };
    }
  }
  const turned = (s, k) => ({ ...s, major: (s.major + k) % 4, ...(s.closed !== undefined ? { closed: (s.closed + k) % 4 } : {}), cars: s.cars.map((c) => ({ ...c, arm: (c.arm + k) % 4 })) });

  Z.junction = { yields, order, explain, scene, board, body, conflict, exitArm, rightOf, opposite, all, turned, lit, spin, TURN, PATHS, COLOURS };
})(typeof window === 'undefined' ? globalThis : window);
