/* Gomo, the BIT goat. "Gomo" is a mountain in Shona. Moods: happy, think, sad, cheer, drive. */
(function () {
  const Z = window.ZHC, FUR = '#fbf6ec', SH = '#e3d8c4', DARK = '#5a3a24', HORN = '#8b7a66', COP = '#a34a06', K = '#231a14';
  const eyes = {
    happy: `<circle cx="47" cy="50" r="4.300" fill="${K}"/><circle cx="73" cy="50" r="4.300" fill="${K}"/><circle cx="48.500" cy="48.500" r="1.300" fill="#fff"/><circle cx="74.500" cy="48.500" r="1.300" fill="#fff"/>`,
    cheer: `<path d="M42 51q5-7 10 0M68 51q5-7 10 0" stroke="${K}" stroke-width="3.400" fill="none" stroke-linecap="round"/>`,
    sad: `<circle cx="47" cy="52" r="4" fill="${K}"/><circle cx="73" cy="52" r="4" fill="${K}"/><path d="M40 45l9-4M80 45l-9-4" stroke="${DARK}" stroke-width="2.600" stroke-linecap="round"/>`,
    think: `<circle cx="50" cy="47" r="4.300" fill="${K}"/><circle cx="76" cy="47" r="4.300" fill="${K}"/><path d="M41 39q5-4 10-1M69 37q6-2 10 2" stroke="${DARK}" stroke-width="2.600" fill="none" stroke-linecap="round"/>`,
  };
  const mouth = { happy: 'M54 74q6 5 12 0', cheer: 'M52 72q8 12 16 0z', sad: 'M54 77q6-5 12 0', think: 'M56 75h9' };
  const head = (m) => `<path d="M42 28Q36 6 20 4q12 10 11 30zM78 28Q84 6 100 4 88 14 89 34z" fill="${HORN}"/><path d="M33 13l7-4M35 21l7-3M87 13l-7-4M85 21l-7-3" stroke="#6d5e4c" stroke-width="2"/>
    <path d="M34 40Q14 32 8 44q10 12 27 9zM86 40q20-8 26 4-10 12-27 9z" fill="${DARK}"/><path d="M31 43q-10-4-16 1 7 5 16 4zM89 43q10-4 16 1-7 5-16 4z" fill="#e7a58c"/>
    <path d="M34 36q4-16 26-16t26 16q3 18-6 32-6 15-20 15T40 68q-9-14-6-32z" fill="${FUR}"/><path d="M34 36q4-16 20-16-3 22-8 30-8 3-13-2-1-6 1-12z" fill="${DARK}"/><path d="M52 21q8 8 16 0-4 14-8 14t-8-14z" fill="${SH}"/>
    ${eyes[m]}<ellipse cx="60" cy="70" rx="14" ry="11.500" fill="${SH}"/><path d="M54 64q6-3 12 0-1 5-6 6-5-1-6-6z" fill="${DARK}"/><path d="${mouth[m]}" stroke="${K}" stroke-width="2.400" fill="${m === 'cheer' ? '#b5423a' : 'none'}" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 81q6 5 12 0-1 14-6 18-5-4-6-18z" fill="${DARK}"/>`;
  Z.gomo = (mood = 'happy', size = '') => {
    const h = head(mood === 'drive' ? 'happy' : mood);
    if (mood === 'drive') return `<svg class="gomo ${size}" viewBox="0 0 160 150" role="img" aria-label="Gomo the goat driving"><g transform="translate(24 0) scale(.86)">${h}</g><path d="M20 128V96q4-6 14-6h92q10 0 14 6v32z" fill="${COP}"/><path d="M12 104q0-10 12-10h112q12 0 12 10v24q0 6-6 6H18q-6 0-6-6z" fill="${COP}"/><circle cx="32" cy="112" r="8" fill="#fff4c2"/><circle cx="128" cy="112" r="8" fill="#fff4c2"/><rect x="54" y="106" width="52" height="16" rx="3" fill="#ffd21f"/><text x="80" y="118.500" text-anchor="middle" font-family="Overpass,Arial" font-weight="900" font-size="13" fill="${K}">GOMO</text><rect x="20" y="132" width="22" height="14" rx="4" fill="${K}"/><rect x="118" y="132" width="22" height="14" rx="4" fill="${K}"/><rect x="118" y="70" width="20" height="20" rx="2" fill="#fff"/><text x="128" y="86.500" text-anchor="middle" font-family="Overpass,Arial" font-weight="900" font-size="17" fill="#d3202a">L</text></svg>`;
    return `<svg class="gomo ${size}" viewBox="0 0 120 150" role="img" aria-label="Gomo the goat"><path d="M28 150q-2-44 18-52h28q20 8 18 52z" fill="${FUR}"/><path d="M28 150q-2-44 18-52l4 0q-10 18-8 52z" fill="${SH}"/>${mood === 'cheer' ? `<path d="M34 112Q14 104 12 84M86 112q20-8 22-28" stroke="${FUR}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M12 86v-5M108 86v-5" stroke="${DARK}" stroke-width="13" stroke-linecap="round"/>` : mood === 'think' ? `<path d="M88 118q14-8 2-28" stroke="${FUR}" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M89 90l-5-5" stroke="${DARK}" stroke-width="13" stroke-linecap="round"/>` : ''}
      <path d="M36 97q24 14 48 0l4 11q-28 16-56 0z" fill="${COP}"/><path d="M70 108l16 4-3 24-14-3z" fill="${COP}"/><text x="76.500" y="126" text-anchor="middle" font-family="Overpass,Arial" font-weight="900" font-size="9" fill="#fff" transform="rotate(8 76 126)">BIT</text>${h}</svg>`;
  };
})();
