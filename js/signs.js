/* Every road sign, plate, light, marking and hand signal, drawn as SVG by hand.
   ZHC.pic(id) returns the SVG for an id in content/pictures.txt. */
(function (root) {
  const R = '#d3202a', B = '#1d3f94', G = '#12653a', K = '#17191a', W = '#fff', Y = '#ffd21f', A = '#ffb000', TAR = '#4b5156', GRASS = '#7fae5a';
  const svg = (body, vb = '0 0 120 120') => `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;
  const text = (t, x, y, s, f = K, extra = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="Overpass,Arial,sans-serif" font-weight="800" ${extra}>${t}</text>`;
  const at = (g, x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) scale(${s})${r ? ` rotate(${r})` : ''}">${g}</g>`;

  // ---- Symbols, each drawn around 0,0 and about 60 wide. c is the colour, o the see-through colour.
  const wheel = (x, y, r, c, o) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${o}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="${r * 0.35}" fill="${o}"/>`;
  const S = {
    bus: (c, o) => `<path d="M-32-13h58q6 0 6 8v14h-64z" fill="${c}"/><path d="M-29-9h9v8h-9zM-18-9h9v8h-9zM-7-9h9v8h-9zM4-9h9v8H4zM15-9h9q3 0 4 8H15z" fill="${o}"/>${wheel(-18, 10, 5.5, c, o)}${wheel(18, 10, 5.5, c, o)}`,
    midibus: (c, o) => `<path d="M-28-14h48q7 0 8 10v13h-56z" fill="${c}"/><path d="M-25-10h8V8h-8zM-14-10h9v8h-9zM-3-10h9v8h-9zM8-10h9q5 0 6 8H8z" fill="${o}"/>${wheel(-8, 10, 6, c, o)}${wheel(17, 10, 6, c, o)}`,
    minibus: (c, o) => `<path d="M-28-10q1-4 5-4h28q4 0 7 4l8 9 7 3v8h-55z" fill="${c}"/><path d="M-24-10h10v8h-10zM-11-10H0v8h-11zM3-10h5l7 8H3z" fill="${o}"/>${wheel(-16, 10, 6, c, o)}${wheel(15, 10, 6, c, o)}`,
    car: (c, o) => `<path d="M-30 9v-9q1-4 7-4l9-9q2-2 5-2h16q4 0 7 3l8 8q8 1 8 6v7z" fill="${c}"/><path d="M-15-3l7-7h6v7zM1-3v-7h7q2 0 3 1l6 6z" fill="${o}"/>${wheel(-17, 9, 6, c, o)}${wheel(17, 9, 6, c, o)}`,
    truck: (c, o, box = c) => `<path d="M-30-5h11v-10h1z" fill="none"/><path d="M-31 9v-9l5-9h11v18z" fill="${c}"/><path d="M-27 0l3-6h6v6z" fill="${o}"/><path d="M-13-17h44V9h-44z" fill="${box}"/>${wheel(-21, 10, 6, c, o)}${wheel(18, 10, 6, c, o)}`,
    tipper: (c, o) => `<path d="M-32 6v-12h6v-8h12v14H26l5-13-36-1-6 6H-8V6z" fill="${c}"/><path d="M-24-11h7v6h-7z" fill="${o}"/><path d="M-32 0h58v7h-58z" fill="${c}"/>${wheel(-20, 9, 7, c, o)}${wheel(14, 9, 7, c, o)}`,
    tractor: (c, o) => `<path d="M-6-20h20v3h-3v13H-3v-13h-3zM-24-4H8V8h-32z" fill="${c}"/><path d="M0-17h8V-5H0z" fill="${o}"/><path d="M-20-14h3V-4h-3z" fill="${c}"/>${wheel(-18, 9, 7, c, o)}${wheel(12, 4, 12, c, o)}`,
    trailer: (c, o) => `<path d="M-12-12h38V7h-38zM-32 3h22v3h-22z" fill="${c}"/>${wheel(8, 9, 6.5, c, o)}`,
    tram: (c, o) => `<path d="M-28-11h56q3 0 3 4V9h-62V-7q0-4 3-4z" fill="${c}"/><path d="M-26-7h8v8h-8zM-15-7h8v8h-8zM-4-7h8v8h-8zM7-7h8v8H7zM18-7h8v8h-8z" fill="${o}"/><path d="M-8-22l8-4 8 4-8 5zM0-17v6M-32 14h64" stroke="${c}" stroke-width="2" fill="none"/>${wheel(-16, 9, 3.5, c, o)}${wheel(16, 9, 3.5, c, o)}`,
    train: (c, o) => `<path d="M-6-20h20q6 0 6 6V8H-6zM-12-6h8V8h-8z" fill="${c}"/><circle cx="7" cy="-4" r="7" fill="${o}"/><circle cx="7" cy="-4" r="4" fill="${c}"/><path d="M-22 3h12v7h-12zM-9 11h34l4 6h-40z" fill="${c}"/><path d="M0-27h6v8H0z" fill="${c}"/><path d="M-26 14h56" stroke="${c}" stroke-width="3"/>`,
    bike: (c) => `<g fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="-17" cy="6" r="11"/><circle cx="17" cy="6" r="11"/><path d="M-17 6l8-15h18l8 15M-9-9l8 15H-17M-1 6L9-9l-2-6h7M-13-13h8"/></g>`,
    moto: (c, o) => `${wheel(-18, 9, 8.5, c, o)}${wheel(18, 9, 8.5, c, o)}<path d="M-22-2l12-3 8 4h12l3-6-4-5 7-1 8 14-4 3-6-6-4 9H-8l-6-8z" fill="${c}"/><circle cx="1" cy="-22" r="4.5" fill="${c}"/><path d="M-8-4l4-13h7l9 8-2 3-8-5-1 6 8 5-2 8h-4l1-6-7-4z" fill="${c}"/>`,
    walk: (c) => `<circle cx="1" cy="-22" r="4.6" fill="${c}"/><path d="M-3-16h7l3 8 6 4-2 3-7-4-1-3-1 8 6 8 2 11h-5l-2-9-6-7-3 8-5 9-4-2 5-9 2-16-3 3-1 7h-4l1-9z" fill="${c}"/>`,
    child: (c) => `<circle cx="0" cy="-17" r="5" fill="${c}"/><path d="M-4-11h8l3 6 7 1-1 4-8-1-2-3 1 7 6 4-1 11h-4l0-8-6-4-4 7-9 1v-4l6-1 4-8-1-6-3 6-4-2z" fill="${c}"/>`,
    cart: (c, o) => `<path d="M-31-6l-3-7 4-1 3 5h15l3 4v3l-2-1v11h-2l-1-9h-11l-2 9h-2l1-10z" fill="${c}"/><path d="M2-3h26v6H2zM-10-2h14" fill="${c}" stroke="${c}" stroke-width="2"/><circle cx="4" cy="-13" r="3.4" fill="${c}"/><path d="M1-9h6l2 7H0z" fill="${c}"/>${wheel(16, 7, 8, c, o)}`,
    thumb: (c) => `<path d="M-16-2h9l9-16q3-3 5 0 2 3-3 13h12q5 1 4 4-1 3-3 3 2 3-1 5 1 4-3 5 0 4-5 4H-4l-4-3h-8z" fill="${c}"/>`,
    horn: (c, o) => `<path d="M-30-18v36l9-10h12q10 0 10-9t9-9q7 0 7 6h6q0-13-13-13T-4-7q-1 5-6 5h-11z" fill="${c}"/><circle cx="20" cy="4" r="10" fill="${c}"/><path d="M14-2q3-3 7-3" stroke="${o}" stroke-width="2" fill="none"/>`,
    hawker: (c) => `<path d="M-22-13q18-17 36 0zM-5-13h2V18h-2zM-24-1h22v3h-22zM-23 2h3v16h-3zM-7 2h3v16h-3z" fill="${c}"/><path d="M-20-6h3v5h-3zM-15-8h4v7h-4z" fill="${c}"/><circle cx="17" cy="-10" r="4.5" fill="${c}"/><path d="M12-4h10l3 12h-4v11h-8V6L2 1l1-3 9 2z" fill="${c}"/>`,
    wheelchair: (c) => `<circle cx="-3" cy="-21" r="4.8" fill="${c}"/><path d="M-3-14v15H9l6 14 5-2" stroke="${c}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M-3-7H7" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M-8-3A13 13 0 1 0 9 14" stroke="${c}" stroke-width="4" fill="none"/>`,
    rick: (c, o) => `<circle cx="-22" cy="-14" r="4" fill="${c}"/><path d="M-26-9h7l9 5-1 3-8-2 1 7 3 11h-4l-4-10-5 10-4-1 5-12z" fill="${c}"/><path d="M-12-3L8 0" stroke="${c}" stroke-width="2.5"/><path d="M2-3V-16q14-10 24 2V1z" fill="${c}"/>${wheel(13, 6, 11, c, o)}`,
    taxi: (c, o) => `<path d="M-7-20H7v5H-7z" fill="${c}"/><path d="M-22 14V0l6-13q1-3 4-3h24q3 0 4 3l6 13v14h-7v-4h-30v4z" fill="${c}"/><path d="M-16-1l4-10h24l4 10z" fill="${o}"/><circle cx="-15" cy="5" r="3" fill="${o}"/><circle cx="15" cy="5" r="3" fill="${o}"/>`,
    lamp: (c) => `<path d="M4-18q22 4 22 18T4 18q-6-18 0-36z" fill="${c}"/><path d="M-4-12l-24-6M-6-4h-22M-6 4h-22M-4 12l-24 6" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`,
    fwd2: (c) => `<path d="M-13 28l4-30h8l-1 30zM13 28l-4-30H1l1 30zM-8-14l1-14h5v14zM8-14L7-28H2v14zM-24-10h48v6h-4v6h-4v-6h-32v6h-4v-6h-4z" fill="${c}"/>`,
    fwd1: (c) => `<path d="M-7 28l3-30h8l3 30zM-3-14l1-14h4l1 14zM-24-10h48v6h-4v6h-4v-6h-32v6h-4v-6h-4z" fill="${c}"/>`,
    home: (c, o) => `<path d="M-2-14l17-13 17 13h-4V0H2v-14z" fill="${c}"/><path d="M12-10h7V0h-7z" fill="${o}"/>${at(S.car(c, o), -16, -14, 0.42)}${at(S.walk(c), -16, 16, 0.62)}${at(S.child(c), 9, 19, 0.6)}<circle cx="24" cy="26" r="3" fill="${c}"/><path d="M-2 0l12 30" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 3"/>`,
  };
  S.goods = S.truck;

  // ---- Sign shapes
  const disc = (fill, border, inner) => svg(`<circle cx="60" cy="60" r="56" fill="${W}"/><circle cx="60" cy="60" r="54" fill="${fill}" ${border ? `stroke="${border}" stroke-width="0"` : ''}/>${inner}`);
  const command = (inner) => disc(B, 0, `<circle cx="60" cy="60" r="50" fill="none" stroke="${W}" stroke-width="2.5"/>${inner}`);
  const prohibit = (inner, bar = false) => svg(`<circle cx="60" cy="60" r="56" fill="${R}"/><circle cx="60" cy="60" r="44" fill="${W}"/>${inner}${bar ? `<path d="M29 91L91 29" stroke="${R}" stroke-width="9"/>` : ''}`);
  const blue = (inner, h = 120) => svg(`<rect x="16" y="2" width="88" height="${h - 4}" rx="7" fill="${B}"/><rect x="20" y="6" width="80" height="${h - 12}" rx="5" fill="none" stroke="${W}" stroke-width="2"/>${inner}`);
  const warn = (inner) => svg(`<path d="M60 6L117 107H3z" fill="${R}" stroke="${R}" stroke-width="6" stroke-linejoin="round"/><path d="M60 27L99 96H21z" fill="${W}"/>${inner}`);
  const plate = (inner, bg = W) => svg(`<rect x="3" y="3" width="114" height="74" rx="8" fill="${bg === B ? B : R}"/><rect x="9" y="9" width="102" height="62" rx="4" fill="${bg}" ${bg === B ? `stroke="${W}" stroke-width="2"` : ''}/>${inner}`, '0 0 120 80');
  const plateSym = (k, s = 1.2) => plate(at(S[k](K, W), 60, 42, s));
  const oct = (cx, cy, r) => { const p = []; for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; p.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`); } return p.join(' '); };
  const stopSign = (cx, cy, r) => `<polygon points="${oct(cx, cy, r)}" fill="${R}"/><polygon points="${oct(cx, cy, r * 0.93)}" fill="none" stroke="${W}" stroke-width="${r * 0.05}"/>${text('STOP', cx, cy + r * 0.24, r * 0.66, W, `textLength="${r * 1.45}" lengthAdjust="spacingAndGlyphs"`)}`;
  const yieldSign = (cx, cy, r, inner = '') => `<path d="M${cx - r} ${cy - r * 0.62}h${2 * r}L${cx} ${cy + r * 1.1}z" fill="${R}" stroke="${R}" stroke-width="${r * 0.12}" stroke-linejoin="round"/><path d="M${cx - r * 0.62} ${cy - r * 0.38}h${1.24 * r}L${cx} ${cy + r * 0.68}z" fill="${W}"/>${inner}`;
  const cross = `<path d="M22 22L98 98M98 22L22 98" stroke="${R}" stroke-width="9"/>`;
  const small = (n) => svg(`${stopSign(60, 44, 43)}<rect x="44" y="90" width="32" height="28" fill="${R}"/><rect x="46.500" y="92.500" width="27" height="23" fill="none" stroke="${W}" stroke-width="1.6"/>${text(n, 60, 112, 22, W)}`);

  // ---- Traffic lights
  const arrow = (d, c) => `<g transform="rotate(${{ up: 0, right: 90, left: -90 }[d]})"><path d="M0 9V-6M-7 0L0-8 7 0" stroke="${c}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const robot = (on, opt = {}) => {
    const lens = (y, name, c) => {
      const lit = on.includes(name), ar = opt.arrow && name === 'g';
      if (ar) return `<circle cx="60" cy="${y}" r="15" fill="#0c1a12"/>${at(arrow(opt.arrow, '#2fe07a'), 60, y, 1.15)}`;
      return `<circle cx="60" cy="${y}" r="15" fill="${lit ? c : '#33383a'}" ${opt.flash && lit ? 'class="flash"' : ''}/>${lit ? `<circle cx="60" cy="${y}" r="15" fill="none" stroke="${c}" stroke-opacity=".45" stroke-width="5"/>` : ''}`;
    };
    const rays = opt.flash ? `<path d="M22 50l12 4M18 60h14M22 70l12-4M98 50l-12 4M102 60H88M98 70l-12-4" stroke="${A}" stroke-width="3.500" stroke-linecap="round"/>` : '';
    return svg(`<rect x="37" y="3" width="46" height="114" rx="9" fill="${K}" stroke="#fff" stroke-width="2"/>${lens(23, 'r', '#ff3a34')}${lens(60, 'a', '#ffc21a')}${lens(97, 'g', '#22d06a')}${rays}`);
  };

  // ---- Road pictures
  const carTop = (x, y, c, rot = 0, label = '', s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-9" y="-16" width="18" height="32" rx="6" fill="${c}" stroke="#0003"/><path d="M-6.500-7q6.500-4 13 0l-1.500 6h-10z" fill="#dff1fa"/><path d="M-5 8h10l1.300 4.500q-6.300 2-12.600 0z" fill="#b9d6e4"/><path d="M-7-14.500h3.500M3.500-14.500H7" stroke="#fff6c8" stroke-width="2" stroke-linecap="round"/>${label ? `<g transform="rotate(${-rot})"><circle r="6.500" fill="#fff"/>${text(label, 0, 3.4, 9.500)}</g>` : ''}</g>`;
  const lane = (lines, extra = '') => svg(`<rect width="120" height="120" rx="6" fill="${GRASS}"/><path d="M18 0h84v120H18z" fill="${TAR}"/><path d="M21 0v120M99 0v120" stroke="${W}" stroke-width="1.500" opacity=".7"/>${lines}${extra}`);
  const dash = (x) => `<path d="M${x} 0v120" stroke="${W}" stroke-width="3" stroke-dasharray="14 11"/>`;
  const line = (x) => `<path d="M${x} 0v120" stroke="${W}" stroke-width="3"/>`;
  const me = carTop(40, 88, '#c9571c');
  const roadArrow = (x, y, c, bend = 0) => bend ? `<path d="M${x} ${y + 16}V${y}q0-6 ${bend * 8}-6" stroke="${c}" stroke-width="4" fill="none"/><path d="M${x + bend * 15} ${y - 6}l${-bend * 9}-6v12z" fill="${c}"/>` : `<path d="M${x} ${y + 16}V${y - 4}" stroke="${c}" stroke-width="4"/><path d="M${x} ${y - 13}l6 10h-12z" fill="${c}"/>`;

  // ---- People: driver from behind the car, on the right-hand side, with the right arm out of the window
  const skin = '#7a4a2b', sleeve = '#b5302a';
  const arm = (pts, hand, moves = '') => `<path d="${pts}" stroke="${sleeve}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${hand}${moves}`;
  const palm = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-4.500" y="-12" width="9" height="13" rx="3" fill="${skin}"/><path d="M-2-11v6M1-11v6" stroke="#5b341c" stroke-width=".8"/><path d="M-4.500-3l-4-4" stroke="${skin}" stroke-width="3" stroke-linecap="round"/></g>`;
  const mv = (d) => `<path d="${d}" stroke="${R}" stroke-width="3" fill="none" marker-end="url(#ah)" marker-start="url(#ah)"/>`;
  const defs = `<defs><marker id="ah" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0l8 4-8 4z" fill="${R}"/></marker><marker id="a1" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0l8 4-8 4z" fill="${R}"/></marker></defs>`;
  const driver = (a) => svg(`<rect width="120" height="120" rx="6" fill="#cfe6ef"/><path d="M0 98h120v22H0z" fill="#83898c"/>${defs}
    <path d="M-6 108V48q0-16 14-19l34-6q20 0 25 22l3 22v41z" fill="#2e8b57"/><path d="M2 60V46q0-9 9-10l30-5q14 0 18 15l3 14z" fill="#e8f4f8"/>
    <circle cx="44" cy="44" r="8" fill="#2a1a12"/><path d="M31 62q1-11 13-11t14 11z" fill="${sleeve}"/><path d="M58 78h9v14h-9z" fill="#ff5a4f"/><path d="M0 100h66v8H0z" fill="#1f6b41"/>${a}`);
  const bike = () => svg(`<rect width="120" height="120" rx="6" fill="#cfe6ef"/><path d="M0 98h120v22H0z" fill="#83898c"/>
    <rect x="53" y="82" width="14" height="32" rx="6" fill="${K}"/><path d="M46 62h28l4 26H42z" fill="#2e8b57"/><rect x="54" y="74" width="12" height="7" rx="2" fill="#ff5a4f"/>
    <path d="M44 42q16-8 32 0l3 24H41z" fill="#8c6b4a"/><circle cx="60" cy="27" r="11" fill="${R}"/><path d="M75 45l12 12-8 6" stroke="#8c6b4a" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M45 45L16 45" stroke="#8c6b4a" stroke-width="8" stroke-linecap="round"/>${palm(12, 45, -90)}`);
  const front = (a) => svg(`<rect width="120" height="120" rx="6" fill="#cfe6ef"/><path d="M0 100h120v20H0z" fill="#83898c"/>${defs}
    <path d="M14 104V70l12-34q3-8 11-8h46q8 0 11 8l12 34v34z" fill="#e0a81c"/><path d="M27 66l9-25q2-5 7-5h34q5 0 7 5l9 25z" fill="#e8f4f8"/>
    <circle cx="22" cy="82" r="7" fill="#fff8d6"/><circle cx="98" cy="82" r="7" fill="#fff8d6"/><rect x="42" y="78" width="36" height="9" rx="3" fill="${K}"/><rect x="18" y="104" width="16" height="10" fill="${K}"/><rect x="86" y="104" width="16" height="10" fill="${K}"/>
    <circle cx="44" cy="46" r="7" fill="#2a1a12"/><path d="M32 66q1-12 12-12t12 12z" fill="${sleeve}"/>${a}`);
  const cop = (back, arms) => svg(`<rect width="120" height="120" rx="6" fill="#d9e4d0"/><path d="M0 100h120v20H0z" fill="#83898c"/>${defs}
    ${arms.under || ''}<path d="M44 104l3-60q13-7 26 0l3 60H63l-3-26-3 26z" fill="#23376b"/>${back ? '' : `<path d="M60 44v32" stroke="#16244a" stroke-width="1.5"/><circle cx="60" cy="54" r="1.6" fill="${Y}"/><circle cx="60" cy="63" r="1.6" fill="${Y}"/>`}<path d="M46 74h28" stroke="${Y}" stroke-width="3"/>
    <circle cx="60" cy="28" r="10" fill="${back ? '#22150d' : skin}"/>${back ? '' : '<circle cx="56.500" cy="28" r="1.300" fill="#1a0f08"/><circle cx="63.500" cy="28" r="1.300" fill="#1a0f08"/><path d="M57 33q3 1.500 6 0" stroke="#1a0f08" fill="none"/>'}
    <path d="M47 21q13-14 26 0l1 4q-14-4-28 0z" fill="#16244a"/>${back ? '' : `<circle cx="60" cy="17" r="2.300" fill="${Y}"/>`}${arms.over || ''}`);
  const blueArm = (d) => `<path d="${d}" stroke="#2c4480" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

  const board = (rows) => svg(rows, '0 0 160 110');
  const PICS = {
    stop: () => svg(stopSign(60, 60, 58)),
    stopyield: () => svg(`<path d="M58 60h4v20h-4z" fill="#888"/>${stopSign(60, 33, 32)}${yieldSign(60, 86, 30, `<path d="M66 92V83h-9" stroke="${K}" stroke-width="4" fill="none"/><path d="M50 83l8-5v10z" fill="${K}"/>`)}`),
    stop3: () => small(3), stop4: () => small(4),
    yield: () => svg(yieldSign(60, 50, 50)),
    minspeed: () => command(text(50, 60, 79, 54, W)),
    keepleft: () => command(`<path d="M84 30L46 68M36 78V48l30 30z" stroke="${W}" stroke-width="12" fill="${W}" stroke-linejoin="miter" stroke-width="10"/>`),
    cyclesonly: () => command(at(S.bike(W), 60, 60, 1.25)),
    cyclesfeet: () => command(at(S.bike(W), 42, 62, 0.85) + at(S.walk(W), 82, 60, 1.05)),
    buslane: () => command(at(S.bus(W, B), 60, 60, 1.3)),
    toll: () => command(text('T', 60, 86, 76, W)),
    headlamp: () => command(at(S.lamp(W), 60, 60, 1.25)),
    speed100: () => prohibit(text(100, 60, 74, 40, K, 'textLength="68" lengthAdjust="spacingAndGlyphs"')),
    noovertake: () => prohibit(at(S.taxi(K, W).replace(/<path d="M-7-20[^>]*>/, ''), 40, 62, 0.72) + at(S.taxi(K, W).replace(/<path d="M-7-20[^>]*>/, ''), 80, 62, 0.72), true),
    nogoodsovertake: () => prohibit(`<path d="M24 42h30v28H24zM66 42h30v28H66z" fill="${K}"/><path d="M28 70h4v9h-4zM46 70h4v9h-4zM32 74h14M70 70h4v9h-4zM88 70h4v9h-4zM74 74h14" fill="${K}" stroke="${K}" stroke-width="2"/>`, true),
    nobuses: () => prohibit(at(S.bus(K, W), 60, 60, 1.12), true),
    nohawkers: () => prohibit(at(S.hawker(K), 60, 62, 1.25), true),
    nonoise: () => prohibit(at(S.horn(K, W), 61, 60, 1.05), true),
    nohitch: () => prohibit(at(S.thumb(K), 58, 60, 1.6), true),
    noentry: () => svg(`<circle cx="60" cy="60" r="57" fill="${W}"/><circle cx="60" cy="60" r="55" fill="${R}"/><rect x="20" y="49" width="80" height="22" rx="2" fill="${W}"/>`),
    axle: () => prohibit(`${text('2 t', 60, 52, 26)}<path d="M57 57h6v9h6l-9 11-9-11h6z" fill="${K}"/><path d="M36 84h48M36 76v16M84 76v16M42 79v10M78 79v10" stroke="${K}" stroke-width="4"/>`),
    height: () => prohibit(`<path d="M46 24h28L60 41zM46 96h28L60 79z" fill="${K}"/>${text('4.42', 60, 69, 27)}`),
    length: () => prohibit(`${at(S.truck(K, W), 60, 48, 0.95)}${text('15 m', 60, 86, 21)}<path d="M22 70v16l12-8zM98 70v16l-12-8z" fill="${K}"/>`),
    width: () => prohibit(`<path d="M20 48v24l14-12zM100 48v24L86 60z" fill="${K}"/>${text('2.1', 60, 64, 29)}${text('m', 60, 86, 24)}`),
    busreserve: () => blue(at(S.bus(W, B), 60, 32, 0.95) + text('R', 60, 104, 64, W)),
    dualfreeway: () => blue(at(S.fwd2(W), 60, 60, 1.35)), singlefreeway: () => blue(at(S.fwd1(W), 60, 60, 1.35)),
    residential: () => blue(at(S.home(W, B), 58, 58, 1.2)),
    endtoll: () => command(text('T', 60, 86, 76, W) + cross), endheadlamp: () => command(at(S.lamp(W), 60, 60, 1.25) + cross),
    endfreeway: () => blue(at(S.fwd2(W), 60, 60, 1.35) + `<path d="M22 10L98 110M98 10L22 110" stroke="${R}" stroke-width="8"/>`),
    crossroad: () => warn(`<path d="M55 46h10v16h16v10H65v18H55V72H39V62h16z" fill="${K}"/>`),
    children: () => warn(at(S.child(K), 47, 76, 0.95) + at(S.child(K), 72, 70, 1.15)),
    railway: () => warn(at(S.train(K, W), 60, 74, 0.95)),
    stopahead: () => warn(stopSign(60, 72, 19)), yieldahead: () => warn(yieldSign(60, 69, 18)),
    general: () => warn(`<path d="M54 44h12l-3 30h-6z" fill="${K}"/><circle cx="60" cy="84" r="6" fill="${K}"/>`),
    flashspeed: () => svg(`<circle cx="60" cy="66" r="48" fill="${R}"/><circle cx="60" cy="66" r="37" fill="${Y}"/>${text(60, 60, 81, 40)}<circle class="flash" cx="14" cy="18" r="11" fill="${A}"/><path d="M14 1v-1M1 18H-3M27 6l2-2M28 30l2 2M2 7L0 5" stroke="${A}" stroke-width="3"/><circle cx="106" cy="18" r="11" fill="${K}"/>`),
    townsign: () => svg(`<rect x="3" y="3" width="154" height="54" rx="10" fill="${W}" stroke="${K}" stroke-width="4"/>${text('RUSAPE', 80, 41, 31)}`, '0 0 160 60'),
    bordersign: () => svg(`<rect x="3" y="3" width="154" height="74" rx="10" fill="${W}" stroke="${K}" stroke-width="4"/>${text('BOTSWANA', 80, 36, 23)}${text('BORDER', 80, 63, 23)}`, '0 0 160 80'),
    direction3: () => board([0, 1, 2].map((i) => `<rect x="2" y="${2 + i * 36}" width="156" height="34" rx="4" fill="${G}" stroke="${W}" stroke-width="1.500"/>`).join('') +
      `<g font-size="17"><text x="12" y="25" fill="${Y}" font-family="Overpass,Arial" font-weight="700">R3 <tspan fill="#fff">Chirundu</tspan></text><text x="12" y="61" fill="${Y}" font-family="Overpass,Arial" font-weight="700">R5 <tspan fill="#fff">Mutare</tspan></text><text x="42" y="97" fill="${Y}" font-family="Overpass,Arial" font-weight="700">R5 <tspan fill="#fff">Bulawayo</tspan></text></g>
      <path d="M140 29V12M133 18l7-8 7 8M128 65V52h14M137 45l8 7-8 7M30 101V88H16M21 81l-8 7 8 7" stroke="#fff" stroke-width="4" fill="none"/>`),
    red: () => robot('r'), amber: () => robot('a'), green: () => robot('g'),
    redleft: () => robot('r', { arrow: 'left' }), redahead: () => robot('r', { arrow: 'up' }), flashamber: () => robot('a', { flash: true }),
    broken: () => lane(dash(60), me), solid: () => lane(line(60), me),
    minebroken: () => lane(dash(56) + line(64), me), minesolid: () => lane(line(56) + dash(64), me),
    doublesolid: () => lane(line(56) + line(64), me),
    stopline: () => svg(`<rect width="120" height="120" rx="6" fill="${GRASS}"/><path d="M0 14h120v34H0zM18 48h84v72H18z" fill="${TAR}"/><path d="M60 58v62" stroke="${W}" stroke-width="3"/><path d="M20 54h39" stroke="${W}" stroke-width="6"/>${carTop(40, 80, '#c9571c')}`),
    zebra: () => svg(`<rect width="120" height="120" rx="6" fill="${GRASS}"/><path d="M18 0h84v120H18z" fill="${TAR}"/><path d="M18 32h84v34H18z" fill="${K}"/>${[20, 34, 48, 62, 76, 90].map((x) => `<path d="M${x} 32h8v34h-8z" fill="${W}"/>`).join('')}${dash(60).replace('0v120', '78v42')}${carTop(40, 96, '#c9571c')}`),
    box: () => svg(`<rect width="120" height="120" rx="6" fill="${GRASS}"/><path d="M32 0h56v120H32zM0 32h120v56H0z" fill="${TAR}"/><path d="M32 32h56v56H32zM32 46l42 42M32 60l28 28M32 74l14 14M46 32l42 42M60 32l28 28M74 32l14 14M88 46L46 88M88 60L60 88M88 74L74 88M74 32L32 74M60 32L32 60M46 32L32 46M32 32l56 56M88 32L32 88" stroke="${Y}" stroke-width="1.700" fill="none"/>${carTop(46, 105, '#c9571c')}`),
    yellowarrows: () => lane(`<path d="M46 0v120M74 0v120" stroke="${W}" stroke-width="2.500"/>`, [70, 22].map((y) => roadArrow(36, y, Y, -1) + roadArrow(60, y, Y) + roadArrow(84, y, Y, 1)).join('')),
    whitearrows: () => lane(`<path d="M60 0v120" stroke="${W}" stroke-width="2.500" stroke-dasharray="12 9"/>`, [70, 22].map((y) => roadArrow(40, y, W) + roadArrow(80, y, W)).join('')),
    yellowkerb: () => svg(`<rect width="120" height="120" rx="6" fill="${TAR}"/><path d="M0 0h42v120H0z" fill="#c9c5bb"/><path d="M0 30h42M0 60h42M0 90h42M20 0v120" stroke="#a9a59b"/><path d="M42 0h7v120h-7z" fill="${Y}"/><path d="M96 0v120" stroke="${W}" stroke-width="3" stroke-dasharray="14 11"/>`),
    handslow: () => driver(arm('M58 58L84 66', palm(91, 68, 105), mv('M106 50q7 18 0 36'))),
    handright: () => driver(arm('M58 58H92', palm(96, 58, 90))),
    handleft: () => driver(arm('M58 58L84 48', palm(89, 45, 60)) + `<path d="M108 58A17 17 0 1 0 84 72" transform="translate(4 -14)" stroke="${R}" stroke-width="3" fill="none" marker-end="url(#a1)"/>`),
    handstop: () => driver(arm('M58 60H82V38', palm(82, 32, 0))),
    handpass: () => driver(arm('M58 60L82 82', palm(87, 87, 135), mv('M72 100q18 4 34-8'))),
    bikeleft: () => bike(),
    tellleft: () => front(arm('M50 60L66 56', palm(70, 55, 90)) + `<path d="M62 44h18" stroke="${R}" stroke-width="3" marker-end="url(#a1)"/>`),
    tellahead: () => front(arm('M52 62L62 58V52', palm(62, 50, 0)) + mv('M72 44q8 8 0 18')),
    polfront: () => cop(false, { over: blueArm('M47 48L32 50V28') + palm(32, 22, 0) }),
    polback: () => cop(true, { under: blueArm('M48 48H16') + palm(12, 48, -90) }),
    polboth: () => cop(false, { over: blueArm('M47 48L32 50V28') + palm(32, 22, 0), under: blueArm('M72 48H104') + palm(108, 48, 90) }),
    polgo: () => cop(false, { over: blueArm('M47 48L31 54L42 36') + `<g transform="translate(42 32) rotate(35)"><rect x="-4.500" y="-11" width="9" height="13" rx="3" fill="#4d2d18"/></g>` + `<path d="M18 20q-8 12 0 24" stroke="${G}" stroke-width="3" fill="none"/><path d="M13 40l7 8 2-10z" fill="${G}"/>` }),
    // Not pictured in the Highway Code. These come up in past papers.
    x_lights: () => warn(`<rect x="50" y="42" width="20" height="50" rx="5" fill="${K}"/><circle cx="60" cy="52" r="6" fill="#ff3a34"/><circle cx="60" cy="67" r="6" fill="#ffc21a"/><circle cx="60" cy="82" r="6" fill="#22d06a"/>`),
    x_twoway: () => warn(`<path d="M50 90V56M43 63l7-11 7 11zM70 48v34M63 76l7 11 7-11z" stroke="${K}" stroke-width="5" fill="${K}"/>`),
    x_hump: () => warn(`<path d="M28 88h14q18-26 36 0h14v6H28z" fill="${K}"/>`),
    x_dip: () => warn(`<path d="M30 74h14q16 24 32 0h14v18H30z" fill="${K}"/>`),
    x_cyclist: () => warn(at(S.bike(K), 60, 76, 0.85)),
    x_walk: () => warn(at(S.walk(K), 60, 74, 1.05)),
    x_works: () => warn(at(S.walk(K), 52, 72, 0.95) + `<path d="M56 70l22 18" stroke="${K}" stroke-width="3"/><path d="M68 92q10-14 22 0z" fill="${K}"/>`),
    x_stones: () => warn(at(S.taxi(K, W).replace(/<path d="M-7-20[^>]*>/, ''), 54, 72, 0.6) + `<circle cx="74" cy="76" r="3" fill="${K}"/><circle cx="82" cy="84" r="3" fill="${K}"/><circle cx="76" cy="90" r="2.500" fill="${K}"/><circle cx="70" cy="86" r="2" fill="${K}"/>`),
    x_narrow: () => warn(`<path d="M46 92V74l6-10V48M74 92V74l-6-10V48" stroke="${K}" stroke-width="6" fill="none"/>`),
    x_nouturn: () => prohibit(`<path d="M48 88V54q0-14 13-14t13 14v14" stroke="${K}" stroke-width="8" fill="none"/><path d="M62 64h24L74 80z" fill="${K}"/>`, true),
    x_noleft: () => prohibit(`<path d="M72 88V56H52" stroke="${K}" stroke-width="8" fill="none"/><path d="M54 42v28L36 56z" fill="${K}"/>`, true),
    x_nomoto: () => prohibit(at(S.moto(K, W), 60, 62, 1.1), true),
    s_time: () => plate(text('06:00–09:00', 60, 47, 19, K, 'textLength="92" lengthAdjust="spacingAndGlyphs"')),
    s_day: () => plate(`<circle cx="60" cy="40" r="11" fill="${K}"/>${[...Array(8)].map((_, i) => `<path transform="rotate(${i * 45} 60 40)" d="M56 26l4-10 4 10z" fill="${K}"/>`).join('')}`),
    s_night: () => plate(`<circle cx="76" cy="44" r="15" fill="${W}"/>${text('★', 34, 34, 15, W)}${text('★', 48, 58, 13, W)}${text('★', 26, 60, 10, W)}`, K),
    s_direction: () => plate(`<path d="M22 40l22-18v12h54v12H44v12z" fill="${K}"/>`),
    s_pay: () => plate(`<path d="M74 18h22v46H74z" fill="${W}"/><path d="M78 24h14v9H78z" fill="${B}"/><path d="M18 46q14-18 26-14l8 5-6 5-8-2v20H18z" fill="${W}"/><path d="M52 24l14 5-3 9-14-5z" fill="${W}"/>`, B),
    s_mass: () => plate(text('16t', 60, 54, 40)), s_engine: () => plate(text('up to', 60, 34, 20) + text('125 cc', 60, 60, 24)),
    s_max: () => plate(text('15', 60, 44, 32, W) + text('MAX', 60, 63, 16, W), B), s_distance: () => plate(text('For 5km', 60, 49, 25, K, 'textLength="90" lengthAdjust="spacingAndGlyphs"')),
    s_bus: () => plateSym('bus', 1.3), s_cycle: () => plateSym('bike', 1.15), s_motorcycle: () => plateSym('moto', 1.15), s_car: () => plateSym('car', 1.25), s_taxi: () => plateSym('taxi', 1.25), s_minibus: () => plateSym('minibus', 1.3),
    s_delivery: () => plate(at(S.truck(K, W, 'none') + `<path d="M-13 2h44v7h-44z" fill="${K}"/><path d="M-9-14h17V0H-9zM11-9h13v9H11z" fill="${K}"/>`, 60, 42, 1.2)),
    s_goods: () => plateSym('truck'), s_goods10: () => plate(at(S.truck(K, W), 60, 42, 1.2) + text('10t', 71, 44, 20, W)),
    s_construction: () => plateSym('tipper'), s_danger: () => plate(`<ellipse cx="60" cy="32" rx="26" ry="17" fill="${K}"/><path d="M60 18l14 14-14 14-14-14z" fill="#ff7a1a"/><path d="M38 52h44v6H38zM40 52h9v15h-9zM71 52h9v15h-9z" fill="${K}"/>`),
    s_abnormal: () => plate(text('A', 48, 44, 38) + text('V', 72, 64, 38)), s_rickshaw: () => plateSym('rick', 1.2),
    s_tour: () => plate(text('TOUR', 60, 34, 24) + at(S.bus(K, W), 60, 51, 0.95)), s_hov: () => plate(`<path d="M60 12l22 28-22 28-22-28z" fill="${K}"/>${text(12, 60, 48, 22, W)}`),
    s_emergency: () => plate(at(S.minibus(K, W), 60, 42, 1.3) + `<circle cx="60" cy="40" r="14" fill="${R}"/>${text('A', 60, 48, 22, W)}`),
    s_police: () => plate(`<circle cx="60" cy="40" r="27" fill="${K}"/><circle cx="60" cy="40" r="23" fill="${Y}"/><circle cx="60" cy="40" r="13" fill="${K}"/>${text('POL', 60, 44, 11, Y)}`),
    s_disabled: () => plate(at(S.wheelchair(K), 60, 40, 1)), s_authorised: () => plate(`<ellipse cx="60" cy="40" rx="42" ry="22" fill="${K}"/>${text('CD', 60, 52, 34, W)}`),
    s_agric: () => plateSym('tractor', 1.2), s_animal: () => plateSym('cart', 1.25), s_towed: () => plateSym('trailer', 1.25), s_tram: () => plateSym('tram', 1.1),
  };
  root.ZHC = root.ZHC || {};
  Object.assign(root.ZHC, { PICS, svg, robot, carTop, stopSign, yieldSign, svgText: text, COL: { R, B, G, K, W, Y, A, TAR, GRASS },
    pic: (id) => (PICS[id] ? PICS[id]() : ''), picPair: (a, b) => `<span class="pair">${PICS[a]()}${PICS[b]()}</span>` });
})(typeof window === 'undefined' ? globalThis : window);
