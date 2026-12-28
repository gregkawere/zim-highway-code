/* Small line icons used by the screens. */
(function () {
  const P = {
    road: 'M8 3L4 21M16 3l4 18M12 4v3M12 11v3M12 18v3', target: 'M12 3a9 9 0 1 0 .01 0M12 8a4 4 0 1 0 .01 0', flask: 'M9 3h6M10 3v6L4.500 19q-.8 2 1.500 2h12q2.300 0 1.500-2L14 9V3M7.500 15h9', paper: 'M6 3h9l4 4v14H6zM9 12l2 2 4-4M9 18h7',
    goat: 'M7 8Q6 4 3 3M17 8q1-4 4-5M7 8q5-3 10 0l-1 8-4 5-4-5zM10 12v.01M14 12v.01', tick: 'M5 13l5 5L20 7', x: 'M6 6l12 12M18 6L6 18', sound: 'M4 9v6h4l5 4V5L8 9zM16 9q3 3 0 6M19 6q5 6 0 12', play: 'M8 5l11 7-11 7z', flag: 'M6 21V4h12l-3 4 3 4H6',
    medal: 'M8 3l4 6 4-6M12 9a6 6 0 1 0 .01 0M12 13v4', again: 'M5 12a7 7 0 1 1 2 5M5 20v-5h5', sign: 'M12 21v-7M6 4h12l3 5-3 5H6z', book: 'M4 5q4-2 8 1 4-3 8-1v14q-4-2-8 1-4-3-8-1zM12 6v14', back: 'M14 6l-6 6 6 6',
  };
  window.ZHC.icon = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}" fill="${n === 'play' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
})();
