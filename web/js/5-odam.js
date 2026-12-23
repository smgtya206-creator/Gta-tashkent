// Odamlar: Microsoft Rocketbox modellari (MIT), haqiqiy harakat yozuvlari bilan. Bitta skelet: 22 suyak.
const ODAM = [], KLIP = {}; let OTA = null; const NB = 22;
const SY = { chanoq: 0, bel: 1, bosh: 5, bo_y: 4, L: [7, 8, 9], R: [11, 12, 13] };
const odamYukla = async () => {
  const b = await bin('odam/odam'), n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), B = 4 + n; OTA = J.ota;
  for (const k of J.klip) KLIP[k.nom] = { n: k.n, fps: k.fps, yol: k.yol, q: new Int16Array(b, B + k.q, k.n * 88), t: new Int16Array(b, B + k.t, k.n * 3), h: k.nom[0] == 'f' ? .919 : .895, bosh: 0 };
  for (const o of J.odam) {
    const vb = gl.createBuffer(), vao = gl.createVertexArray(), ib = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(b, B + o.v, o.nv * 24), gl.STATIC_DRAW);
    [[0, 3, gl.SHORT, false, 0], [5, 2, gl.UNSIGNED_BYTE, false, 6], [1, 4, gl.BYTE, true, 8], [4, 2, gl.UNSIGNED_SHORT, true, 12], [2, 4, gl.UNSIGNED_BYTE, false, 16], [3, 4, gl.UNSIGNED_BYTE, true, 20]].forEach(([l, c, t, m, f]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, t, m, 24, f) });
    const jami = o.lod.reduce((s, l) => s + l[1], 0), I = new Uint16Array(jami), lod = []; let k = 0; for (const [f, c] of o.lod) { I.set(new Uint16Array(b, B + f, c), k); lod.push([k * 2, c]); k += c } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); gl.bindVertexArray(null);
    ODAM.push({ nom: o.nom, ayol: o.ayol, vao, lod, inv: new Float32Array(b, B + o.inv, NB * 12), T: new Float32Array(o.T.flat()), h: o.h, boy: o.boy });
  }
  // yurish va yugurishni bir xil qadam fazasiga keltirish: chap oyoq eng oldinda bo'lgan kadr
  for (const k in KLIP) { const K = KLIP[k]; if (!K.yol) continue; let m = -9; for (let f = 0; f < K.n; f++) { oqi(K, f, Q0); skelet(ODAM[K.h > .9 ? 9 : 0], Q0); const z = GP[16 * 3 + 2]; if (z > m) { m = z; K.bosh = f / K.n } } }
};
// ish xotirasi: mahalliy kvaternionlar, global aylanish (3x3) va joy
const Q0 = new Float32Array(88), Q1 = new Float32Array(88), Q2 = new Float32Array(88), GR = new Float32Array(NB * 9), GP = new Float32Array(NB * 3), TR = new Float32Array(3), T0 = new Float32Array(3), T1 = new Float32Array(3);
const oqi = (K, f, Q, T = TR) => { // klipdan kasr kadrni o'qish
  const n = K.n, i = floor(f) % n, j = (i + 1) % n, w = f - floor(f), q = K.q, a = i * 88, b = j * 88;
  for (let k = 0; k < 88; k += 4) { const s = q[a + k] * q[b + k] + q[a + k + 1] * q[b + k + 1] + q[a + k + 2] * q[b + k + 2] + q[a + k + 3] * q[b + k + 3] < 0 ? -w : w, u = 1 - w; for (let e = 0; e < 4; e++)Q[k + e] = (q[a + k + e] * u + q[b + k + e] * s) / 32767 }
  for (let e = 0; e < 3; e++)T[e] = (K.t[i * 3 + e] * (1 - w) + K.t[j * 3 + e] * w) / 2000; return Q;
};
const arala = (A, B, w, bosh = 0, oxir = 22) => { for (let k = bosh * 4; k < oxir * 4; k += 4) { const s = A[k] * B[k] + A[k + 1] * B[k + 1] + A[k + 2] * B[k + 2] + A[k + 3] * B[k + 3] < 0 ? -w : w; for (let e = 0; e < 4; e++)A[k + e] = A[k + e] * (1 - w) + B[k + e] * s } };
const burq = (Q, b, x, y, z, a) => { const s = sin(a / 2), w = cos(a / 2), i = b * 4, [p, q, r, t] = [Q[i], Q[i + 1], Q[i + 2], Q[i + 3]]; x *= s; y *= s; z *= s; Q[i] = t * x + p * w + q * z - r * y; Q[i + 1] = t * y - p * z + q * w + r * x; Q[i + 2] = t * z + p * y - q * x + r * w; Q[i + 3] = t * w - p * x - q * y - r * z }; // mahalliy o'q bo'yicha qo'shimcha burilish
const skelet = (O, Q, qul) => {
  const r = O.h / .895, T = O.T;
  for (let b = 0; b < NB; b++) {
    const i = b * 4; let x = Q[i], y = Q[i + 1], z = Q[i + 2], w = Q[i + 3]; const l = 1 / sqrt(x * x + y * y + z * z + w * w); x *= l; y *= l; z *= l; w *= l;
    const a = 1 - 2 * (y * y + z * z), c = 2 * (x * y - z * w), d = 2 * (x * z + y * w), e = 2 * (x * y + z * w), f = 1 - 2 * (x * x + z * z), g = 2 * (y * z - x * w), h = 2 * (x * z - y * w), k = 2 * (y * z + x * w), m = 1 - 2 * (x * x + y * y), o = b * 9, t = b * 3, p = OTA[b];
    if (p < 0) { GR[o] = a; GR[o + 1] = c; GR[o + 2] = d; GR[o + 3] = e; GR[o + 4] = f; GR[o + 5] = g; GR[o + 6] = h; GR[o + 7] = k; GR[o + 8] = m; GP[t] = TR[0] * r; GP[t + 1] = TR[1] * r; GP[t + 2] = TR[2] * r; continue }
    const P = p * 9, u = p * 3; for (let q = 0; q < 3; q++) { const A = GR[P + q * 3], B = GR[P + q * 3 + 1], C = GR[P + q * 3 + 2]; GR[o + q * 3] = A * a + B * e + C * h; GR[o + q * 3 + 1] = A * c + B * f + C * k; GR[o + q * 3 + 2] = A * d + B * g + C * m; GP[t + q] = GP[u + q] + A * T[t] + B * T[t + 1] + C * T[t + 2] }
    if (qul && (b == 9 || b == 13)) yetkaz(O, b == 9 ? SY.L : SY.R, qul[b == 9 ? 0 : 1], b == 9 ? 1 : -1, Q);
  }
};
// ikki bo'g'imli yetkazish: qo'l berilgan nuqtani ushlaydi (bo'g'im o'qi mahalliy z, suyak x bo'ylab)
const yetkaz = (O, [a, b, h], p, yon, Q) => {
  const S = [GP[a * 3], GP[a * 3 + 1], GP[a * 3 + 2]], l1 = O.T[b * 3], l2 = O.T[h * 3]; let d = [p[0] - S[0], p[1] - S[1], p[2] - S[2]], L = hypot(...d); const k = min(1, (l1 + l2) * .995 / L); d = d.map(v => v * k); L *= k; const u = d.map(v => v / L), c = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), s = sqrt(1 - c * c);
  let e = [yon * .55, -1, -.15]; const q = e[0] * u[0] + e[1] * u[1] + e[2] * u[2]; e = e.map((v, i) => v - u[i] * q); const m = hypot(...e); e = e.map(v => v / m); const E = S.map((v, i) => v + (u[i] * c + e[i] * s) * l1), H_ = S.map((v, i) => v + d[i]), x1 = E.map((v, i) => (v - S[i]) / l1), x2 = H_.map((v, i) => (v - E[i]) / l2), cs = x1[0] * x2[0] + x1[1] * x2[1] + x1[2] * x2[2], sn = sqrt(max(1e-4, 1 - cs * cs)), y1 = x2.map((v, i) => -(v - cs * x1[i]) / sn), kes = (A, B) => [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], z = kes(x1, y1), y2 = kes(z, x2);
  const yoz_ = (i, X, Y, Z) => { const o = i * 9; for (let r = 0; r < 3; r++) { GR[o + r * 3] = X[r]; GR[o + r * 3 + 1] = Y[r]; GR[o + r * 3 + 2] = Z[r] } }; yoz_(a, x1, y1, z); yoz_(b, x2, y2, z); for (let r = 0; r < 3; r++) { GP[b * 3 + r] = E[r]; GP[h * 3 + r] = H_[r] }
  const xh = p.x, yh = p.y; yoz_(h, xh, yh, kes(xh, yh));
};
const teri = (O, B) => { const v = O.inv; for (let b = 0; b < NB; b++) { const o = b * 9, t = b * 3, i = b * 12; for (let r = 0; r < 3; r++) { const x = GR[o + r * 3], y = GR[o + r * 3 + 1], z = GR[o + r * 3 + 2]; for (let c = 0; c < 4; c++)B[i + r * 4 + c] = x * v[i + c] + y * v[i + 4 + c] + z * v[i + 8 + c]; B[i + r * 4 + 3] += GP[t + r] } } return B };
// tezlikka qarab yurish bosqichlari
const BOSQ = [[[0, 'turish'], [.69, 'sekin'], [1.4, 'yurish'], [3.07, 'yugur'], [5.84, 'tez']], [[0, 'fturish'], [1.21, 'fyurish'], [3.16, 'fyugur'], [6, 'fyugur']]];
const poza = (a, k, B, o = {}) => { // a: odam holati (faza saqlanadi), o: {v tezlik, hol klip nomi, rul, qul, bosh}
  const O = ODAM[k], F = O.ayol, dt = clamp(time - (a._t ?? time), 0, .1); a._t = time; a._o ??= R() * 60; a._v = (a._v ?? 0) + ((o.v || 0) - (a._v ?? 0)) * min(1, dt * 9); const v = a._v, tk = time + a._o;
  if (o.hol) { const K = KLIP[(F ? 'f' : '') + o.hol] || KLIP[o.hol]; oqi(K, tk * K.fps, Q0, TR); if (o.bosh) burq(Q0, SY.bosh, 1, 0, 0, o.bosh); if (o.yot) { burq(Q0, 4, 0, 0, 1, o.yot * .45); burq(Q0, 5, 0, 0, 1, o.yot * .45); for (const t of [15, 19]) burq(Q0, t, 0, 0, 1, o.tiz) } if (K.h > .9 != !!F) TR[1] *= .974; o.oldin?.(Q0); skelet(O, Q0, o.qul); o.keyin?.(O); if (o.qul) { const U = B.qo ??= new Float32Array(48); for (const [k, b] of [[0, 9], [24, 13]]) { for (let i = 0; i < 12; i++)U[k + i] = O.inv[b * 12 + i]; for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++)U[k + 12 + r * 4 + c] = GR[b * 9 + r * 3 + c]; U[k + 15 + r * 4] = GP[b * 3 + r] } } B.ush = 1 } else B.ush = 0; return teri(O, B) }
  const L = BOSQ[F]; let i = 0; while (i < L.length - 2 && v > L[i + 1][0]) i++; const [v0, n0] = L[i], [v1, n1] = L[i + 1], w = clamp((v - v0) / (v1 - v0), 0, 1), A = KLIP[n0], C = KLIP[n1], y0 = A.yol || C.yol, y1 = C.yol; a._f = ((a._f ?? R()) + dt * v * (o.tes || 1) / mix(y0, y1, w) + 1) % 1;
  if (w < .999) { oqi(A, A.yol ? ((a._f + A.bosh) % 1) * A.n : tk * A.fps, Q0, TR); if (w > .001) { oqi(C, ((a._f + C.bosh) % 1) * C.n, Q1, T1); arala(Q0, Q1, w); for (let e = 0; e < 3; e++)TR[e] = mix(TR[e], T1[e], w) } } else oqi(C, ((a._f + C.bosh) % 1) * C.n, Q0, TR);
  if (o.bosh) burq(Q0, SY.bosh, 1, 0, 0, o.bosh); if (o.egil) { burq(Q0, 1, 0, 0, 1, o.egil * .5); burq(Q0, 2, 0, 0, 1, o.egil * .5) } if (F) TR[1] *= .974; o.oldin?.(Q0); skelet(O, Q0); o.keyin?.(O); B.ush = 0; return teri(O, B);
};
