// Tayyor 3D modellar asosidagi mashhur binolar: teleminora, Nest One va Oliy Majlis.
// Modellar ochiq litsenziyali, o'yin uchun yengillashtirildi; o'rni, burchagi va o'lchami OpenStreetMap konturlari va
// sun'iy yo'ldosh rasmiga moslandi. Atrofidagi maydon, yo'lak va daraxtlar shu yerda quriladi.
const MANBAB = {
  V: ['Tashkent TV Tower', 'Q.SARDOR', 'CC BY 4.0', 'https://sketchfab.com/3d-models/tashkent-tv-tower-9cd52aa5c2914733ac748a80873e037f'],
  N: ['3D model uzbekistan tashkent sity Nest One', 'qudratovalisher83', 'CC BY 4.0', 'https://sketchfab.com/3d-models/3d-model-uzbekistan-tashkent-sity-nest-one-7692a34317c74efdb1c28f921db12f54'],
  OM: ['Oliy Majlis Binosi.', 'nuraliblender', 'CC BY 4.0', 'https://sketchfab.com/3d-models/oliy-majlis-binosi-8b363859698c4ff99629506d3cff7289']
};
// litsenziya talabi: asar nomi, muallifi, litsenziyasi, manbasi va o'zgartirilgani ko'rsatiladi
const LITS = { 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'CC BY-NC-SA 4.0': 'https://creativecommons.org/licenses/by-nc-sa/4.0/' };
const manbaEl = (q, [nom, kim, l, url], sinf = 'giz') => { const p = el('p', sinf, q), h = (t, u) => { const a = el('a', '', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; return a }; p.append('«', h(nom, url), '», ', kim + ', ', h(l, LITS[l]), l.includes('SA') ? '. O‘yin uchun moslangan, moslangani ham shu litsenziyada (notijorat).' : '. O‘yin uchun moslangan.'); return p };
const BMOD = { V: 'v', N: 'n', OM: 'om' }, MODB = {}, MODY = {}; let modBosh = 0; // modBosh: asosiy fayllar kelgach 1 bo'ladi
const binoModel = async t => { // MODB[t]: {m, uz, im, H, R}; ochilmasa 0 qoladi va eski sodda ko'rinish chiziladi
  try { const n = 'mash/uy_' + BMOD[t], [J, och] = modelOch(await bin(n)), im = J.im ? await modelRasm(n + '.jpg') : null; MODB[t] = { m: och(J.m)[0], uz: och(J.m1)[0], im, H: J.H, R: J.R } } catch (x) { console.warn('bino modeli', t, x); MODB[t] = 0; for (const J of JOY) if (J.t == t && OLK[t]) J.s = null }
};
const modTay = J => { const n = BMOD[J.t]; if (!n || J.t in MODB) return true; if (modBosh) MODY[J.t] ??= binoModel(J.t); return false };
const modChiz = (J, d) => { const D = J.mod; if (D.im) tb(22, gl.TEXTURE_2D, D.im); bir(d - D.R < 420 ? D.m : D.uz) };
// daraxt va o'tdan holi hudud, binoning o'z o'qlarida: x0,x1,z0,z1
const JHUDUD = { FP: [-49, 49, -62, 62], N: [-37, 40, -97, 97], OM: [-70, 107, -59, 66], V: [-35, 55, -55, 50] };
const joyIch = (j, x, z) => { const T = JHUDUD[j.t], X = x - j.x, Z = z - j.z; if (!T) return hypot(X, Z) < min(j.r, 40) + 4; const c = cos(j.a), s = sin(j.a), a = X * c - Z * s, b = X * s + Z * c; return a > T[0] && a < T[1] && b > T[2] && b < T[3] || j.t == 'FP' && hypot(X, Z) < min(j.r, 40) + 4 };

const ESKIJ = { V: make.V, N: make.N };
Object.assign(make, {
  V(g, B) { // teleminora: uchburchak maydoncha va yopiq yo'lak konturi OpenStreetMap'dan
    if (!MODB.V) return ESKIJ.V(g, B);
    const P = [[-32.6, -48.9], [-31.3, 41.4], [-20.8, 47.7], [52.4, 5.9], [52.8, -6.3], [-28, -52.3]], y = .30; g.poly(P.map(([x, z]) => [x, y, z]), 0xb9b2a4, 20, [0, 1, 0]);
    for (let k = 0; k < 6; k++) { const a = P[k], b = P[(k + 1) % 6], n = [a[1] - b[1], 0, b[0] - a[0]], l = hypot(n[0], n[2]) || 1; g.poly([[a[0], .02, a[1]], [b[0], .02, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], 0x9c968a, 14, [n[0] / l, 0, n[2] / l]) }
    g.lathe(0, y, 0, [[23.8, 0], [23.8, .10], [23.3, .10], [23.3, .04], [0, .05]], 64, 0xa79a84, 18); g.lathe(0, y, 0, [[7.6, 0], [7.6, .34], [0, .35]], 40, 0xd8d2c6, 44); O(B, 0, 0, 6.6);
    for (let k = 0; k < 3; k++) { const a = k * 2 * PI / 3, x = cos(a) * 43.1, z = sin(a) * 43.1; g.at(B.x + x, 0, B.z + z, -a); g.box(0, y, 0, 4.2, .5, 4.2, 0xcfc8ba, 44); g.box(0, y + .5, 0, 3.1, 1.7, 3.1, 0xdcd6ca, 44); g.at(B.x, 0, B.z); O(B, x, z, 2.5, 10) }
    // kirish binosidan minoraga yopiq oq yo'lak
    const Y = [[-23.4, -44.2], [-30.3, -50.6], [-43.1, -67.2], [-45.8, -69.6], [-48.5, -71.7], [-51.6, -73.7], [-54.7, -75.2], [-58.4, -76.5], [-62.2, -77.2], [-66, -77.4], [-73.5, -78.6]], K = [[-2.05, .2], [-2.05, 1.05], [-2.05, 2.55], [-2.05, 2.95], [-1.45, 3.55], [0, 3.85], [1.45, 3.55], [2.05, 2.95], [2.05, 2.55], [2.05, 1.05], [2.05, .2]];
    const yo = Y.map((p, i) => { const a = Y[max(0, i - 1)], b = Y[min(Y.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz); return [-dz / l, dx / l] });
    for (let i = 0; i + 1 < Y.length; i++) { const q = (j, k) => [Y[j][0] + yo[j][0] * K[k][0], K[k][1], Y[j][1] + yo[j][1] * K[k][0]]; for (let k = 0; k < 10; k++) { const a = K[k], b = K[k + 1], nx = -(b[1] - a[1]), ny = b[0] - a[0], l = hypot(nx, ny), n = j => [yo[j][0] * nx / l, ny / l, yo[j][1] * nx / l], oy = k == 1 || k == 8; g.poly([q(i, k), q(i + 1, k), q(i + 1, k + 1), q(i, k + 1)], oy ? 0x54707c : 0xf1f0ec, oy ? 2 : 50, [n(i), n(i + 1), n(i + 1), n(i)]) } }
    { const [a, b] = Y, h = atan2(b[0] - a[0], b[1] - a[1]) + PI; g.at(B.x + a[0], 0, B.z + a[1], h); g.poly(K.map(([x, v]) => [x, v, 0]).reverse(), 0xf1f0ec, 50, [0, 0, 1]); g.box(0, .3, .03, 2.7, 2.5, .08, 0x22333c, 9); g.at(B.x, 0, B.z) }
    for (let i = 0; i + 1 < Y.length; i++) { const [a, b] = [Y[i], Y[i + 1]], n = ceil(hypot(b[0] - a[0], b[1] - a[1]) / 2.4); for (let k = 0; k < n; k++)O(B, mix(a[0], b[0], k / n), mix(a[1], b[1], k / n), 2.2, 3.9) }
    for (const [x, z] of [[-37, 20], [-36, 0], [-37.5, -22], [-27, 52], [-10, 47], [8, 37], [24, 28], [41, 17], [57, 4], [44, -20], [27, -30], [8, -42], [-8, -50]]) tree(g, B, x, z, 1.15, rnd() < .25);
  },
  N(g, B) { // Nest One: +x janubga (Islom Karimov ko'chasi), +z g'arbga qaraydi
    if (!MODB.N) return ESKIJ.N(g, B);
    g.box(-.5, .18, 0, 76, .06, 196, 0xb4ada2, 18);
    // janubiy kirish: soyabon, oynali eshiklar va yozuv
    g.at(B.x, 0, B.z, PI / 2); g.box(3, .24, 30.75, 13, 4.3, .5, 0x1e2c33, 9); for (let k = 0; k < 7; k++)g.box(-3.4 + k * 2.133, .24, 31.05, .14, 4.3, .12, 0xb9b2a6, 33); g.box(3, 4.55, 32.4, 15, .35, 4.2, 0xefece6, 50); g.box(3, 4.5, 32.4, 14.6, .06, 3.8, 0xffe2b0, 5); for (const x of [-4, 10]) g.cyl(x, .24, 34.1, .16, .16, 4.4, 12, 0xb9b2a6, 33); g.yoz(3, 5.05, 34.55, 12, 1.5, 1); g.at(B.x, 0, B.z);
    for (const z of [-88, -76, -64, -52, -34, -22, 18, 30, 44, 58, 72, 86]) { g.box(35.2, .2, z, 1.7, .26, 5.4, 0xd8d2c6, 44); g.box(35.2, .3, z, 1.4, .2, 5.1, 0x4a3a2a, 21); for (const d of [-2, -1, 0, 1, 2]) B.but.push(B.x + 35.2, B.z + z + d, .95 + rnd() * .2, rnd()); Q(B, 35.2, z, 1.7, 5.4, 1) }
    // to'siqlar: ikki podium, minora tagi va uch bino (balandligi bilan)
    Q(B, 3.5, -3.7, 53.8, 77, 13.4); Q(B, -1.3, 1.3, 47.4, 47, 236); Q(B, 3.2, 61.5, 54.4, 60, 26); Q(B, -13, 81, 41, 22, 80); Q(B, -1.5, -67, 64, 50, 26); Q(B, 4, -79.2, 53, 26, 90); for (const x of [-4, 10]) O(B, 34.1, -x, .3);
  },
  OM(g, B) { // Oliy Majlis: old tomoni (+x) sharqqa qaraydi
    if (!MODB.OM) { g.box(18.5, .18, 3.5, 175, .06, 123, 0xb8b1a4, 18); g.box(0, .2, 0, 86, 4.2, 86, 0xe6e0d4, 44); g.box(0, 4.4, 0, 74, 13.8, 74, 0x4a4030, 2); g.box(0, 18.2, 0, 86, 6.2, 86, 0xf1eee6, 0); g.dome(0, 20, 0, 15, 0x2f9fd0); Q(B, 0, 0, 86, 86, 24.5); return }
    // maydon rejasi sun'iy yo'ldosh rasmiga qarab: sharqda uch maysa va ikki bayroq ustuni, ikki yonda hovuzlar, g'arbda bog' yo'lagi
    g.box(18.5, .18, 3.5, 175, .06, 123, 0xb8b1a4, 18); Q(B, 0, 0, 86, 86, 24.5); Q(B, 46.8, 0, 8.4, 22, 4);
    for (const [x, z, w, d] of [[85, -31.6, 27.5, 46], [85, 3.4, 27.5, 12.6], [85, 39, 27.5, 46.6], [-3, 56, 118, 10], [-3, -52.5, 96, 8]]) { g.box(x, .2, z, w + .5, .14, d + .5, 0xd6d0c4, 14); g.box(x, .3, z, w, .08, d, 0x5e7a36, 7) }
    for (const [x, z, w, d] of [[58.8, -24.2, 9, 30.4], [58.8, 29.7, 9, 30.4], [-52.4, -24.2, 8, 30.4], [-52.4, 29.7, 8, 30.4]]) { g.box(x, .2, z, w + .9, .5, d + .9, 0xe2ded4, 44); g.poly([[x - w / 2, .72, z + d / 2], [x + w / 2, .72, z + d / 2], [x + w / 2, .72, z - d / 2], [x - w / 2, .72, z - d / 2]], 0x2aa5b8, 6, [0, 1, 0]); Q(B, x, z, w + 1, d + 1, 1) }
    for (const z of [-32.6, 41]) { g.lathe(85, .34, z, [[1.5, 0], [1.5, .35], [1.1, .4], [0, .41]], 24, 0xe2ded4, 44); g.cyl(85, .7, z, .13, .06, 17, 12, 0xdfe3e5, 33); g.lathe(85, 17.7, z, [[0, 0], [.16, .12], [0, .3]], 10, 0xe0b040, 33); O(B, 85, z, 1.4); // bayroq: moviy, oq, yashil va qizil hoshiyalar
      for (const [y0, y1, c] of [[1.55, 2.4, 0x0f8fc4], [1.45, 1.55, 0xc8202f], [.95, 1.45, 0xf4f4f0], [.85, .95, 0xc8202f], [0, .85, 0x2a9a48]]) for (let k = 0; k < 10; k++) { const p = t => [85.1 + t * 4.4, sin(t * 7) * .22 * t], a = p(k / 10), b = p((k + 1) / 10); for (const s of [1, -1]) { const q = [[a[0], 15 + y0, z + a[1]], [b[0], 15 + y0, z + b[1]], [b[0], 15 + y1, z + b[1]], [a[0], 15 + y1, z + a[1]]]; g.poly(s > 0 ? q : q.reverse(), c, 12, [0, 0, s]) } } }
    for (const s of [-1, 1]) { for (let k = 0; k < 6; k++) { chiroqB(g, 68.6, 3.5 + s * (5 + k * 10.2), 4.6); chiroqB(g, -63, 3.5 + s * (5 + k * 10.2), 4.6) } for (let k = 0; k < 3; k++)bench(g, 101.8, 3.4 + s * (9 + k * 14), -PI / 2) }
    for (let k = 0; k < 12; k++) tree(g, B, -57 + k * 9.8, 56, 1, k % 3 == 1); for (let k = 0; k < 10; k++) tree(g, B, -47 + k * 9.8, -52.5, 1, k % 2);
    for (const z of [-5.6, 12.4]) butaQator(g, B, 72, z - 2, 98, z - 2, .8);
  }
});
