// Mashinalar: beshtasi foydalanuvchi bergan ochiq litsenziyali model (ro'yxati va mualliflari 4c-fizika.js dagi MANBA da),
// qolgani o'zimiz chizgan "Humo" modellari. Hammasi uch xil aniqlikda saqlangan.
// Chaqmoq, o'rindiqlar va rul: CarConcept modeli asosida (CC-BY 4.0, Khronos Group, Eric Chadwick)
const T = {
  lochin: { n: 'Lochin', max: 34, acc: 9, gr: 5.5, l: 2.1, pr: 0, hp: 100 }, bodom: { n: 'Humo Bodom', max: 36, acc: 9, gr: 5.5, l: 2.1, pr: 700000, hp: 105 }, chumchuq: { n: 'Humo Chumchuq', max: 33, acc: 9.5, gr: 6.4, l: 1.8, pr: 500000, hp: 85 }, lola: { n: 'Humo Lola', max: 39, acc: 9.5, gr: 5.8, l: 2.25, pr: 1100000, hp: 110 }, saroy: { n: 'Humo Saroy', max: 45, acc: 11, gr: 6, l: 2.45, pr: 2200000, hp: 130 }, shamol: { n: 'Humo Shamol', max: 47, acc: 12, gr: 6.3, l: 2.35, pr: 2800000, hp: 120 }, qoplon: { n: 'Humo Qoplon S', max: 55, acc: 16, gr: 7.2, l: 2.35, pr: 5500000, hp: 130 }, burgut: { n: 'Humo Burgut GT', max: 60, acc: 18.5, gr: 8, l: 2.3, pr: 9000000, hp: 120 }, chaqmoq: { n: 'Chaqmoq', max: 52, acc: 16, gr: 7.5, l: 2.15, pr: 6000000, hp: 110 }, non: { n: 'Tandir furgoni', max: 29, acc: 8.5, gr: 5.4, l: 1.95, pr: 900000, hp: 95 }, karvon: { n: 'Karvon', max: 26, acc: 6, gr: 5, l: 3, pr: 2500000, hp: 170 }, ypx: { n: 'YPX mashinasi', max: 40, acc: 11, gr: 6.2, l: 2.25, pr: 0, hp: 200 }, avtobus: { n: 'Shahar avtobusi', max: 22, acc: 5, gr: 5, l: 4.35, pr: 3500000, hp: 220 }
};
const HUMO = [['chumchuq', 0xd8d6cf], ['bodom', 0x8f979c], ['lola', 0x5a1f26], ['saroy', 0x15181c], ['shamol', 0x9aa1a6], ['qoplon', 0x1f3a63], ['burgut', 0xc7602a]];
const RANG = [0xe8e7e3, 0xe8e7e3, 0xc3c7ca, 0x8a9094, 0x1b1d20, 0x2a2d31, 0x5b1c20, 0x23395a], BOYOQ = [0xe8e7e3, 0x16181b, 0x9aa1a6, 0x8e1c20, 0x1f3a63, 0x2c4a3c, 0xc7602a, 0xb89a4a];
const MFAYL = ['bodom', 'chumchuq', 'lola', 'saroy', 'shamol', 'qoplon', 'burgut', 'chaqmoq', 'non', 'karvon', 'avtobus', 'ypx'];
const modelOch = b => { // mashina va bino modeli fayli: sarlavha va bo'laklarni videoxotiraga yuklovchi funksiya
  const q = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, q))), B = 4 + q, S = J.s / 32767, K = (J.us || 1) / 4096, rq = RAQ[0], yz = ATL[26];
  return [J, ([vo, nv, ix, t4]) => { // 18 baytli ixcham nuqta -> dvigatel formati
    const I = new Int16Array(b, B + vo, nv * 9), U = new Uint8Array(b, B + vo, nv * 18), o = new ArrayBuffer(nv * 28), f = new Float32Array(o), u = new Uint8Array(o);
    for (let k = 0; k < nv; k++) { const i = k * 9, e = k * 18, r = k * 7, w = k * 28; f[r] = I[i] * S; f[r + 1] = I[i + 1] * S; f[r + 2] = I[i + 2] * S; for (let j = 0; j < 4; j++) { u[w + 12 + j] = U[e + 6 + j]; u[w + 16 + j] = U[e + 10 + j] } let x = I[i + 7] * K, y = I[i + 8] * K; const m = U[e + 9], z = m == 35 ? rq : m == 59 ? yz : 0; if (z) { x = mix(z[0], z[2], x); y = mix(z[1], z[3], y); if (m == 59) u[w + 15] = 27 } f[r + 5] = x; f[r + 6] = y }
    const vb = gl.createBuffer(), ib = gl.createBuffer(), vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, o, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); const jami = ix.reduce((s, t) => s + t[1], 0), A = new Uint32Array(jami), r = []; let k = 0; for (const [q, c] of ix) { A.set(new (t4 ? Uint32Array : Uint16Array)(b, B + q, c), k); r.push({ vao, n: c, o: k * 4, vb, ib }); k += c } gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, A, gl.STATIC_DRAW); asosAttr(); gl.bindVertexArray(null); return r }];
};
const modelRasm = async u => { const q = await rasm(u), t = gl.createTexture(); tb(22, gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q); gl.generateMipmap(gl.TEXTURE_2D); sozla(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); return t };
const mashinaYukla = async n => {
  const [J, och] = modelOch(await bin('mash/' + n)), m = och(J.m), o1 = J.m1 ? och(J.m1)[0] : m[1], uz = och(J.uz), oy = och(J.oy), d = { m: [m[0], o1, uz[0]], oyna: oy, z: J.z, ur: J.ur, W: J.W, top: J.top, rul: J.rul || null, yot: J.eg ?? .36, rt: J.rt || null, rr: J.rr || null, ko: J.ko || 0, ch: J.ch || null, orq: J.orq || null, esh: J.esh || null, _o: null, _e: null };
  if (J.esh) d.l = J.l; // litsenziyali haqiqiy modellar: eshigi alohida qism, uzunligi modeldan olinadi
  if (J.im) { d.im = await modelRasm('mash/' + n + '.jpg'); d.imG = 1 }
  for (const k in T) if (k == n || (k == 'lochin' && n == 'cobalt')) Object.assign(T[k], d);
};
