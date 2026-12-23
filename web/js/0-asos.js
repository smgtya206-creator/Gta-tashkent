'use strict';
// Umumiy yordamchilar: matematika, DOM, gorizontal ekran
const $ = i => document.getElementById(i);
const { sin, cos, abs, min, max, PI, floor, ceil, hypot, sign, sqrt, atan2, round, exp } = Math;
const app = $('app');
const SOZ = window.SOZLAMA || {}; // yig'ish sozlamasi: tijorat=1 bo'lsa notijorat litsenziyali modellar o'yinga kirmaydi
let aylan = false, aw = 1, ah = 1;
const joyla = () => {
  const w = innerWidth, h = innerHeight;
  aylan = h > w && matchMedia('(pointer:coarse)').matches;
  aw = aylan ? h : w; ah = aylan ? w : h;
  app.style.width = aw + 'px'; app.style.height = ah + 'px';
  app.style.transform = aylan ? `translateX(${w}px) rotate(90deg)` : '';
  app.classList.toggle('low', ah < 480);
};
joyla(); addEventListener('resize', joyla);
const loc = (x, y) => aylan ? [y, innerWidth - x] : [x, y]; // barmoq nuqtasini burilgan ekranga o'tkazish
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t;
const sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };
const wrap = a => { a %= 2 * PI; return a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a };
let seed = 77;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 };
const R = Math.random, pick = a => a[floor(R() * a.length)];
const hex = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
const fmt = n => round(n).toString().replace(/\B(?=(\d{3})+$)/g, ' ') + ' so‘m';
const m3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
// 4x4 matritsalar (ustun tartibida)
const mul = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[i * 4 + j] = a[j] * b[i * 4] + a[4 + j] * b[i * 4 + 1] + a[8 + j] * b[i * 4 + 2] + a[12 + j] * b[i * 4 + 3]; return o };
const mm = (x, y, z, h, s = 1, sy = s) => { const c = cos(h), k = sin(h); return new Float32Array([c * s, 0, -k * s, 0, 0, sy, 0, 0, k * s, 0, c * s, 0, x, y, z, 1]) };
const I = mm(0, 0, 0, 0);
// qaragan tomoni f (birlik), tepasi u bo'lgan ko'rish matritsasi
const qara = (e, f, u) => {
  let r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]]; const l = hypot(...r); r = r.map(v => v / l);
  const w = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], d = v => v[0] * e[0] + v[1] * e[1] + v[2] * e[2];
  return { m: new Float32Array([r[0], w[0], -f[0], 0, r[1], w[1], -f[1], 0, r[2], w[2], -f[2], 0, -d(r), -d(w), d(f), 1]), r, u: w };
};
const persp = (tx, ty, n, f) => new Float32Array([1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
const orto = (d, z) => new Float32Array([1 / d, 0, 0, 0, 0, 1 / d, 0, 0, 0, 0, -1 / z, 0, 0, 0, 0, 1]);
const kesim = V => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => { const p = [0, 1, 2, 3].map(i => V[i * 4 + 3] + a * V[i * 4] + b * V[i * 4 + 1]), l = hypot(p[0], p[1], p[2]); return p.map(v => v / l) });
