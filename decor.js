// Décor : un paysage simple et une scène par objectif, dans les couleurs choisies. Tout est dessiné en SVG.
const paysage = () =>
  `<svg class="paysage" viewBox="0 0 170 210" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="118" cy="62" r="34" class="astre"/><path d="M-200 150 50 92l34 40 32-34 254 58v54H-200z" class="mont"/><path d="M-200 178q260-34 570-8v40H-200z" class="sol"/></svg>`;
const R = (x, y, l, h, c = 's', r = 0) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="${r}" class="${c}"/>`;
const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// s : sombre, l : clair, b : blanc. Trois tons pour rester lisible sur chaque couleur.
const SCENES = {
  biz: () =>
    serie(5, i => {
      const x = i * 80 - 12,
        h = 58 + (i % 3) * 10,
        y = 100 - h;
      return (
        R(x, y, 72, h) +
        R(x + 9, y + 32, 24, h - 32, 'l', 2) +
        R(x + 40, y + 32, 23, 17, 'l', 2) +
        serie(6, j => `<path d="M${x + j * 12} ${y + 12}h12v9a6 6 0 0 1-12 0z" class="${j % 2 ? 'b' : 'l'}"/>`)
      );
    }),
  soin: () =>
    R(118, 22, 130, 78) +
    R(164, 8, 38, 30, 's', 4) +
    R(179, 13, 8, 20, 'b') +
    R(173, 19, 20, 8, 'b') +
    serie(8, i => R(130 + (i % 4) * 28, 46 + (i > 3) * 24, 16, 14, 'l', 2)) +
    '<path class="trait" d="M0 72h52l9-24 13 42 10-26 6 8h28M248 72h36l9-26 13 44 10-26 6 8h70"/>',
  mem: () =>
    R(88, 90, 214, 10) +
    R(98, 82, 194, 8, 'l') +
    serie(6, i => R(108 + i * 32, 42, 13, 40, 'l', 2)) +
    `<path class="s" d="M92 40L195 6l103 34z"/><circle cx="195" cy="28" r="6" class="b"/>` +
    [
      [24, 'M42 60l8 11-8 11-8-11z', -9],
      [326, 'M344 78c-14-10-9-20 0-13 9-7 14 3 0 13z', 9],
    ]
      .map(([x, d, a]) => `<g transform="rotate(${a} ${x + 18} 70)">${R(x, 44, 38, 54, 'b', 5)}<path d="${d}" class="s"/></g>`)
      .join(''),
  app: () =>
    serie(4, i => {
      const x = 34 + i * 86,
        y = 14 + (i % 2) * 14;
      return (
        R(x, y, 52, 100, 's', 9) +
        R(x + 5, y + 8, 42, 84, 'l', 4) +
        R(x + 10, y + 14, 32, 14, 'b', 3) +
        serie(3, j => R(x + 10, y + 34 + j * 12, 32 - j * 7, 6, 's', 3))
      );
    }),
  pia: () =>
    serie(14, i => R(i * 28 + 0.5, 34, 27, 70, 'b', 3)) +
    serie(14, i => ([2, 6, 9, 13].includes(i) ? '' : `<rect x="${i * 28 + 19}" y="34" width="17" height="40" rx="2" class="s"/>`)) +
    '<path class="note" d="M70 22V4l22-4v18M250 26V10M320 20V2l20-3v17"/><circle cx="65" cy="22" r="5" class="b"/><circle cx="87" cy="18" r="5" class="b"/><circle cx="245" cy="26" r="5" class="b"/><circle cx="315" cy="20" r="5" class="b"/><circle cx="335" cy="16" r="5" class="b"/>',
  mus: () =>
    serie(
      9,
      i =>
        R(i * 46 - 8, 100 - (34 + ((i * 37) % 48)), 40, 90) +
        (i > 1 && i < 7
          ? ''
          : serie(4, j => R(i * 46 + (j % 2) * 14, 108 - (34 + ((i * 37) % 48)) + (j > 1) * 14, 6, 7, (i + j) % 3 ? 'l' : 'b'))),
    ) +
    serie(17, i => {
      const q = 10 + Math.abs(Math.sin(i * 1.3)) * 44;
      return R(96 + i * 12, 92 - q, 6, q, 'b', 3);
    }),
  lec: () => {
    let x = 6;
    return (
      serie(17, i => {
        const l = 13 + ((i * 7) % 12),
          q = 48 + ((i * 23) % 34),
          r = R(x, 96 - q, l, q, ['s', 'l', 'b'][i % 3], 2) + R(x + 3, 104 - q, l - 6, 4, i % 3 === 2 ? 's' : 'l');
        x += l + 4;
        return r;
      }) + R(0, 96, 390, 6)
    );
  },
  msg: () =>
    [
      [14, 26, 108, 34, 's', 0],
      [92, 60, 126, 34, 'b', 1],
      [206, 16, 92, 34, 'l', 0],
      [262, 54, 112, 38, 's', 1],
    ]
      .map(
        ([x, y, l, q, c, d]) =>
          R(x, y, l, q, c, 15) +
          `<path class="${c}" d="${d ? `M${x + l - 22} ${y + q - 6}l18 14-4-22z` : `M${x + 22} ${y + q - 6}l-18 14 4-22z`}"/>` +
          R(x + 16, y + 11, l - 44, 5, c === 'b' ? 's' : 'l', 2) +
          R(x + 16, y + 20, l - 62, 5, c === 'b' ? 's' : 'l', 2),
      )
      .join(''),
  vid: () =>
    R(0, 14, 390, 78) +
    serie(17, i => R(i * 24 + 4, 19, 13, 8, 'l', 2) + R(i * 24 + 4, 79, 13, 8, 'l', 2)) +
    serie(4, i => R(8 + i * 96, 33, 86, 40, 'l', 4) + `<path d="M${44 + i * 96} 42l17 11-17 11z" class="b"/>`),
};
const scene = k =>
  SCENES[k] ? `<svg class="scene" viewBox="0 0 390 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENES[k]()}</svg>` : '';
