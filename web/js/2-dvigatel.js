// WebGL2 dvigateli: dasturlar, teksturalar, nishonlar va geometriya quruvchi
const cv = $('gl');
const gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
if (!gl) { $('yuk').textContent = 'Bu brauzer 3D grafikani (WebGL2) ochmadi. Brauzerni yangilang yoki boshqasida ochib ko‘ring.'; throw Error('webgl2') }
const HDR = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
gl.getExtension('OES_texture_float_linear');
const ANI = gl.getExtension('EXT_texture_filter_anisotropic');
const RANGF = HDR ? gl.RGBA16F : gl.RGBA8, RANGT = HDR ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;

// --- dasturlar
const KADR = new Float32Array(48 + 15 * 4), kub_ = gl.createBuffer();
gl.bindBuffer(gl.UNIFORM_BUFFER, kub_); gl.bufferData(gl.UNIFORM_BUFFER, KADR.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, kub_);
const TEX = { uS0: 0, uS1: 1, uEnv: 2, uTA: 3, uTN: 4, uAt: 5, uBg: 6, uT: 7, uB: 8, uA: 9, uZ: 10, uNo: 11, uOs: 12, uBu: 13, uBn: 14, uOd: 15, uOn: 16, uLm: 17, uXa: 18, uYa: 19, uYu: 20, uYz: 21, uIm: 22 };
const NAMUNA = new Set([gl.SAMPLER_2D, gl.SAMPLER_CUBE, gl.SAMPLER_2D_ARRAY, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_3D]);
const dastur = (v, f, defs = []) => {
  const p = gl.createProgram(), d = defs.map(x => '#define ' + x + '\n').join('');
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
    const o = gl.createShader(t), i = s.indexOf('\n') + 1; gl.shaderSource(o, s.slice(0, i) + d + s.slice(i)); gl.compileShader(o); gl.attachShader(p, o); p['s' + t] = o;
  }
  gl.linkProgram(p); return { p };
};
const tayyor = D => { // havolalarni tekshirish va uniformalarni yig'ish
  const { p } = D; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) + '\n' + gl.getShaderInfoLog(p['s' + gl.VERTEX_SHADER]) + '\n' + gl.getShaderInfoLog(p['s' + gl.FRAGMENT_SHADER]));
  D.u = {}; gl.useProgram(p);
  for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const w = gl.getActiveUniform(p, i), a = w.name.replace('[0]', ''), l = gl.getUniformLocation(p, a); if (!l) continue; D.u[a] = l; if (a in TEX && NAMUNA.has(w.type)) gl.uniform1i(l, TEX[a]) }
  const b = gl.getUniformBlockIndex(p, 'K'); if (b != gl.INVALID_INDEX) gl.uniformBlockBinding(p, b, 0); return D;
};
const D_ = {
  asos: dastur(VS_ASOS, FS_ASOS), kub: dastur(VS_ASOS, FS_ASOS, ['KUB 1']), s0: dastur(VS_ASOS, FS_SOYA, ['SOYA L0']), s1: dastur(VS_ASOS, FS_SOYA, ['SOYA L1']),
  oyna: dastur(VS_ASOS, FS_OYNA), nur: dastur(VS_ASOS, FS_NUR), barg: dastur(VS_BARG, FS_BARG), bargA: dastur(VS_BARG, FS_BARG, ['A2C 1']), bargK: dastur(VS_BARG, FS_BARG, ['KUB 1']),
  b0: dastur(VS_BARG, FS_BARG_SOYA, ['SOYA L0']), b1: dastur(VS_BARG, FS_BARG_SOYA, ['SOYA L1']), odam: dastur(VS_ODAM, FS_ODAM), o0: dastur(VS_ODAM, FS_ODAM_SOYA, ['SOYA L0']), odamK: dastur(VS_ODAM, FS_ODAM, ['KUB 1']),
  osmon: dastur(VS_TO, FS_OSMON), osmonK: dastur(VS_TO, FS_OSMON, ['KUB 1']), zar: dastur(VS_ZAR, FS_ZAR), past: dastur(VS_TO, FS_PAST), katta: dastur(VS_TO, FS_KATTA), ao: dastur(VS_TO, FS_AO), aob: dastur(VS_TO, FS_AOB), yakun: dastur(VS_TO, FS_YAKUN), tex: dastur(VS_TO, FS_TEX)
};
let cur = null; const ishlat = D => { if (cur != D) { cur = D; gl.useProgram(D.p) } return D.u };

// --- teksturalar
const tb = (unit, tur, t) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(tur, t) };
const sozla = (tur, mn, mg, w = gl.CLAMP_TO_EDGE) => { gl.texParameteri(tur, gl.TEXTURE_MIN_FILTER, mn); gl.texParameteri(tur, gl.TEXTURE_MAG_FILTER, mg); gl.texParameteri(tur, gl.TEXTURE_WRAP_S, w); gl.texParameteri(tur, gl.TEXTURE_WRAP_T, w) };
const toliq = gl.createVertexArray(); { gl.bindVertexArray(toliq); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0) }
const TT = {};
// ochiq litsenziyali foto-teksturalar fayldan yuklanadi, videokartada massivga yig'iladi
const qayta = (f, n = 4) => f().catch(e => { if (n < 2) throw e; return new Promise(q => setTimeout(q, 700)).then(() => qayta(f, n - 1)) }); // aloqa uzilsa yana urinib ko'radi
let YUKN = 0; const yukHis = p => { YUKN++; const t = () => { setTimeout(() => YUKN--, 120) }; p.then(t, t); return p }; // hozir yuklanayotgan fayllar soni: bu paytda tezlik o'lchanmaydi
const rasm = u => yukHis(qayta(() => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error('rasm ochilmadi: ' + u)); i.src = u })));
const oltmish = (q, u, o) => { if (Uint8Array.fromBase64) { u.set(Uint8Array.fromBase64(q), o); return o + q.length * 3 / 4 } const s = atob(q), n = s.length; for (let i = 0; i < n; i++)u[o + i] = s.charCodeAt(i); return o + n };
const bin = u => yukHis(qayta(() => fetch(u + '.json').then(r => { if (!r.ok) throw Error(u + ' ' + r.status); return r.json() })).then(J => { const b = new Uint8Array(J.hajm); let o = 0; for (const q of J.malumot) o = oltmish(q, b, o); return b.buffer })); // model ma'lumotlari: JSON ichida base64
// ketma-ket ikki marta oxirigacha yuklanmagan bo'lsa (xotira yetmagan telefon), teksturalar yarim o'lchamda olinadi
let YENGIL = false; { let q = 0; try { q = +localStorage.getItem('toshkent_yuk') || 0; localStorage.setItem('toshkent_yuk', q + 1) } catch { } YENGIL = q >= 2 }
const yukTamom = () => { try { localStorage.setItem('toshkent_yuk', YENGIL ? 2 : 0) } catch { } }, yengilBekor = () => { YENGIL = false; yukTamom() };
const massiv = (S, n, srgb, wr = gl.REPEAT, h = S) => { const t = gl.createTexture(); tb(7, gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, floor(Math.log2(max(S, h))) + 1, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, S, h, n); sozla(gl.TEXTURE_2D_ARRAY, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, wr); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, h == S ? wr : gl.CLAMP_TO_EDGE); if (ANI) gl.texParameteri(gl.TEXTURE_2D_ARRAY, ANI.TEXTURE_MAX_ANISOTROPY_EXT, min(8, gl.getParameter(ANI.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); tb(7, gl.TEXTURE_2D_ARRAY, null); return { t, S, h, n, srgb } };
const vaqtincha = (unit, i, srgb) => { const t = gl.createTexture(); tb(unit, gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, srgb ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i); const k = i.width > 1024; if (k || i.width == 1024) gl.generateMipmap(gl.TEXTURE_2D); sozla(gl.TEXTURE_2D, k || i.width == 1024 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR, gl.LINEAR); return t };
let yigF = null;
const qatlam = (m, L, i, alfa) => { // rasm (va alfa kanali) -> massivning bitta qatlami
  const a = vaqtincha(7, i, m.srgb), b = alfa ? vaqtincha(8, alfa, false) : null; yigF ??= gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, yigF); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, m.t, 0, L); gl.viewport(0, 0, m.S, m.h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(toliq); const u = ishlat(D_.tex); gl.uniform1f(u.uA0, b ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteTexture(a); if (b) gl.deleteTexture(b);
};
const mipla = m => { tb(7, gl.TEXTURE_2D_ARRAY, m.t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); tb(7, gl.TEXTURE_2D_ARRAY, null) };
const shovqin = () => { // r: oq shovqin, g: fraktal (32 birlikda takrorlanadi)
  const S = 512, d = new Uint8Array(S * S * 4), w = new Float32Array(S * S), g = new Float32Array(S * S); let q = 9187; const r = () => (q = (q * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  for (const [f, a] of [[32, .5], [64, .27], [128, .15], [256, .08]]) { const L = new Float32Array(f * f).map(r), k = f / S; for (let y = 0; y < S; y++) { const v = y * k, j = v | 0, e = v - j, fy = e * e * (3 - 2 * e), A = j * f, B = ((j + 1) % f) * f; for (let x = 0; x < S; x++) { const u = x * k, i = u | 0, c = u - i, fx = c * c * (3 - 2 * c), i1 = (i + 1) % f; g[y * S + x] += a * ((L[A + i] * (1 - fx) + L[A + i1] * fx) * (1 - fy) + (L[B + i] * (1 - fx) + L[B + i1] * fx) * fy) } } }
  for (let i = 0; i < S * S; i++) { d[i * 4] = r() * 255; d[i * 4 + 1] = clamp(g[i], 0, 1) * 255; d[i * 4 + 2] = r() * 255; d[i * 4 + 3] = 255 }
  const t = gl.createTexture(); tb(11, gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 10, gl.RGBA8, S, S); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); sozla(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.REPEAT); TT.no = t;
};
const MAT_N = 20, BARG_N = ['chinor', 'qayragoch', 'terak', 'archa', 'ot', 'uzoq'];
const teksturalar = async (odamSoni, xabar_) => { // hamma suratni parallel yuklab, kelganini darrov joylaydi
  shovqin(); tayyor(D_.tex); cur = null; const K = YENGIL ? 2 : 1; TT.a = massiv(1024 / K, MAT_N, true); TT.n = massiv(512 / K, MAT_N, false); TT.bg = massiv(1024, 6, true, gl.CLAMP_TO_EDGE); TT.bn = massiv(512, 6, false, gl.CLAMP_TO_EDGE); TT.bu = massiv(2048, 2, false, gl.REPEAT, 640); TT.od = massiv(1024 / K, odamSoni, true, gl.CLAMP_TO_EDGE); TT.on = massiv(512 / K, odamSoni, false, gl.CLAMP_TO_EDGE);
  const ish = []; for (let i = 0; i < MAT_N; i++) { ish.push([`tex/c${i}.jpg`, null, (a) => qatlam(TT.a, i, a)]); ish.push([`tex/d${i}.jpg`, null, a => qatlam(TT.n, i, a)]) }
  BARG_N.forEach((n, i) => ish.push([`barg/${n}.jpg`, `barg/${n}_d.jpg`, (a, b) => { qatlam(TT.bg, i, a, b); qatlam(TT.bn, i, b) }])); for (let i = 0; i < 2; i++)ish.push([`osmon/b${i}.jpg`, `osmon/a${i}.jpg`, (a, b) => qatlam(TT.bu, i, a, b)]); for (let i = 0; i < odamSoni; i++)ish.push([`odam/r${i}.jpg`, `odam/n${i}.jpg`, (a, b) => { qatlam(TT.od, i, a, b); qatlam(TT.on, i, b) }]);
  let k = 0, bor = 0; const ishchi = async () => { while (k < ish.length) { const [a, b, f] = ish[k++], r = await Promise.all([rasm(a), b && rasm(b)]); f(...r); xabar_(++bor / ish.length) } }; await Promise.all([...Array(8)].map(ishchi)); for (const k of ['a', 'n', 'bg', 'bn', 'bu', 'od', 'on']) { mipla(TT[k]); TT[k] = TT[k].t }
  const o = await bin('osmon/osmon'), t = gl.createTexture(); tb(12, gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB16F, 576, 48, 0, gl.RGB, gl.HALF_FLOAT, new Uint16Array(o)); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); sozla(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); TT.os = t; cur = null;
};
// yozuvlar, davlat raqamlari va reklama atlasi
const ATL = [], RAQ = [], REK = [];
const atlas = () => {
  const W = 2048, c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  const L = [['O‘ZBEKISTON', '#fff'], ['NEST ONE', '#fff'], ['TASHKENT CITY PARK', '#fff'], ['TASHKENT CITY MALL', '#fff'], ['YOSHLAR BOG‘I', '#fff'], ['ISSIQ NON', '#ffd27a'], ['DORIXONA', '#8dffb0'], ['OSH MARKAZI', '#ffb35c'], ['SARTAROSHXONA', '#ff9a9a'], ['GO‘SHT', '#ff7a6b'], ['KIYIM-KECHAK', '#fff'], ['TELEFONLAR', '#8fd0ff'], ['NOTARIUS', '#ffe9b0'], ['KAFE BAHOR', '#ffc0d8'], ['MEVALAR', '#c8ff8a'], ['KITOBLAR', '#fff'], ['OPTIKA', '#a8f0ff'], ['QURILISH MOLLARI', '#ffd400'], ['SOMSA', '#ffbf60'], ['GULLAR', '#ffb0e0'], ['BANK', '#9fe0c0'], ['AVTOSERVIS', '#fff'], ['BOZOR', '#ffe0a0'], ['TO‘YXONA', '#ffe9b8'], ['TEMURIYLAR MUZEYI', '#ffe7b0'], ['METRO', '#ff5a50'], ['67  CHILONZOR', '#ffb52e'], ['AMIR TEMUR', '#e2bd72'], ['LOLA AVIA', '#0e3260'], ['TAKSI', '#101010']];
  L.forEach(([t, k], i) => { const X = (i % 2) * 1024, Y = (i >> 1) * 57; x.font = '800 48px "Arial Black",Arial,sans-serif'; const w = x.measureText(t).width; x.save(); x.translate(X + 512, Y + 32); x.scale(min(1.5, 1000 / w), 1); x.fillStyle = k; x.fillText(t, 0, 0); x.restore(); const s = min(1.5, 1000 / w) * w / 2 + 6; ATL.push([(X + 512 - s) / W, 1 - (Y + 56) / W, (X + 512 + s) / W, 1 - (Y + 2) / W, s * 2 / 54]) });
  for (let i = 0; i < 12; i++) { const X = (i % 6) * 340, Y = 860 + (i / 6 | 0) * 74, a = 'ABCDEFGHJKLMNOPQRSTUVXYZ', q = () => a[rnd() * a.length | 0]; x.fillStyle = '#f2f2ee'; x.fillRect(X, Y, 330, 70); x.strokeStyle = '#222'; x.lineWidth = 3; x.strokeRect(X + 3, Y + 3, 324, 64); x.fillStyle = '#15161a'; x.font = '700 42px Arial,sans-serif'; x.fillText('01', X + 36, Y + 38); x.fillRect(X + 64, Y + 4, 3, 62); x.fillText(q() + ' ' + (100 + rnd() * 899 | 0) + ' ' + q() + q(), X + 180, Y + 38); x.fillStyle = '#1899c9'; x.fillRect(X + 296, Y + 14, 24, 8); x.fillStyle = '#2a9a46'; x.fillRect(X + 296, Y + 32, 24, 8); x.fillStyle = '#15161a'; x.font = '700 14px Arial'; x.fillText('UZ', X + 308, Y + 54); RAQ.push([X / W, 1 - (Y + 70) / W, (X + 330) / W, 1 - Y / W]) }
  const rek = [['HUMO', 'Burgut GT', 'Yo‘l sizniki', '#0d1b26', '#e8b24a'], ['Bahor', 'choyxonasi', 'Osh har kuni soat 12 da', '#5a1a16', '#ffd9a0'], ['Doira FM', '101.5', 'Shahar ohangi', '#0b3a44', '#8fe8e0'], ['Tandir', 'issiq non', 'Ertalab soat 5 dan', '#c98a3a', '#2a1608']];
  rek.forEach(([a, b, d, f, k], i) => {
    const X = (i % 2) * 1024, Y = 1024 + (i >> 1) * 512; const g = x.createLinearGradient(X, Y, X + 1024, Y + 512); g.addColorStop(0, f); g.addColorStop(1, '#0a0c10'); x.fillStyle = i == 3 ? f : g; x.fillRect(X, Y, 1024, 512); x.save(); x.beginPath(); x.rect(X, Y, 1024, 512); x.clip(); x.globalAlpha = .16; x.strokeStyle = k; x.lineWidth = 7;
    for (let q = 0; q < 7; q++) { x.save(); x.translate(X + 800, Y + 256); x.rotate(PI / 4 * (q % 2)); const s = 60 + q * 38; x.strokeRect(-s, -s, 2 * s, 2 * s); x.restore() } x.globalAlpha = 1; x.textAlign = 'left'; x.fillStyle = k; x.font = '800 118px "Arial Black",Arial'; x.fillText(a, X + 60, Y + 150); x.fillStyle = i == 3 ? '#2a1608' : '#fff'; x.font = '700 92px Arial'; x.fillText(b, X + 60, Y + 280); x.font = '400 52px Arial'; x.fillText(d, X + 60, Y + 400); x.textAlign = 'center'; x.restore(); REK.push([X / W, 1 - (Y + 512) / W, (X + 1024) / W, 1 - Y / W])
  });
  const t = gl.createTexture(); tb(5, gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); sozla(gl.TEXTURE_2D, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); TT.at = t;
};
// --- soya xaritalari va aks kubi
const soyaT = [2048, 2048].map((s, i) => { const t = gl.createTexture(); tb(i, gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, s, s); sozla(gl.TEXTURE_2D, gl.LINEAR, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); return { t, f, s } });
const KS = 256, kubT = gl.createTexture(); tb(2, gl.TEXTURE_CUBE_MAP, kubT); gl.texStorage2D(gl.TEXTURE_CUBE_MAP, 9, RANGF, KS, KS); sozla(gl.TEXTURE_CUBE_MAP, gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR);
const kubZ = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, kubZ); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, KS, KS);
const kubF = [0, 1, 2, 3, 4, 5].map(i => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, kubT, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, kubZ); return f });

// --- ekran nishonlari
let W = 0, Hh = 0, NI = null; const SAM = (gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGB10_A2, gl.SAMPLES) || [0])[0];
const nish = (w, h, f = RANGF, t = RANGT, flt = gl.LINEAR) => { const x = gl.createTexture(); tb(7, gl.TEXTURE_2D, x); gl.texStorage2D(gl.TEXTURE_2D, 1, f, w, h); sozla(gl.TEXTURE_2D, flt, flt); return x };
const fbo = (c, z) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (c) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0); if (z) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, z, 0); return f };
const nishonlar = (w, h, ms) => {
  if (NI) { for (const t of NI.tx) gl.deleteTexture(t); for (const f of NI.fb) gl.deleteFramebuffer(f); for (const r of NI.rb) gl.deleteRenderbuffer(r) }
  const o = { tx: [], fb: [], rb: [], w, h, ms: min(ms, SAM) }; o.c = nish(w, h, gl.RGB10_A2); o.z = nish(w, h, gl.DEPTH_COMPONENT24, 0, gl.NEAREST); o.f = fbo(o.c, o.z); o.tx.push(o.c, o.z); o.fb.push(o.f);
  if (o.ms > 1) { o.m = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, o.m); for (const [k, a] of [[gl.RGB10_A2, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, o.ms, k, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r); o.rb.push(r) } o.fb.push(o.m); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) != gl.FRAMEBUFFER_COMPLETE) { NI = o; return nishonlar(w, h, 0) } } else o.m = o.f;
  o.b = []; let a = w, b = h; for (let i = 0; i < 6; i++) { a = max(2, a >> 1); b = max(2, b >> 1); const t = nish(a, b), f = fbo(t); o.b.push({ t, f, w: a, h: b }); o.tx.push(t); o.fb.push(f) }
  o.ao = [0, 1].map(() => { const t = nish(w >> 1, h >> 1, gl.R8), f = fbo(t); o.tx.push(t); o.fb.push(f); return { t, f } }); NI = o; return o;
};

// --- geometriya quruvchi: joy 3f, normal+material 4b, rang 4b, uv 2f
const CS = { 1: [3.2, 3.1], 2: [1.6, 3.4], 26: [1.75, 3.1], 30: [4, 3.6] };
class Geo {
  constructor() { this.v = []; this.n = []; this.c = []; this.u = []; this.i = []; this.o = [0, 0, 0, 1, 0]; this.sh = null }
  at(x = 0, y = 0, z = 0, r = 0) { this.o = [x, y, z, cos(r), sin(r)]; return this }
  shade() { }
  T(p) { const [x, y, z, c, s] = this.o; return [x + p[0] * c + p[2] * s, y + p[1], z - p[0] * s + p[2] * c] }
  rot(n) { const [, , , c, s] = this.o; return [n[0] * c + n[2] * s, n[1], -n[0] * s + n[2] * c] }
  // nuqta qo'shish (tayyor indekslar bilan ishlaydiganlar uchun)
  nq(p, n, col, m, u, v, A) { const k = this.v.length / 3, q = this.T(p), w = this.rot(n), l = 127 / (hypot(w[0], w[1], w[2]) || 1); this.v.push(q[0], q[1], q[2]); this.n.push(w[0] * l, w[1] * l, w[2] * l, m); if (col && col.length) this.c.push(col[0], col[1], col[2], A ?? 255); else { const h = col || 0; this.c.push(h >> 16 & 255, h >> 8 & 255, h & 255, A ?? (col ? 255 : 0)) } this.u.push(u, v); return k }
  poly(pts, col, m = 0, nr, uv) {
    const vn = nr && nr[0].length ? nr : 0; let n = vn ? vn[0] : nr;
    if (!n) { const a = pts[0], d = pts[1], e = pts[pts.length - 1]; let u = d.map((x, i) => x - a[i]), w = e.map((x, i) => x - a[i]); if (hypot(...u) < 1e-5) u = pts[2].map((x, i) => x - a[i]); n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = hypot(...n) || 1; n = n.map(x => x / l) }
    const b = this.v.length / 3, cs = CS[m] || [1, 1], L = hypot(n[0], n[2]) || 1;
    pts.forEach((p, t) => { const q = uv ? uv[t] : abs(n[1]) > .7 ? [p[0], p[2]] : [(p[0] * n[2] - p[2] * n[0]) / L / cs[0], p[1] / cs[1]]; this.nq(p, vn ? vn[t] : n, col, m, q[0], q[1]) });
    for (let i = 2; i < pts.length; i++)this.i.push(b, b + i - 1, b + i);
  }
  box(x, y, z, w, h, d, col, m = 0, top = null, tm = 0) {
    const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, t = y + h, cs = CS[m], q = l => cs ? max(1, round(l / cs[0])) : l, V = cs ? max(1, round(h / cs[1])) : y + h, v = cs ? 0 : y, U = q(w), D = q(d), S = (p, n, u) => this.poly(p, col, m, n, [[0, v], [u, v], [u, V], [0, V]]);
    S([[a, y, f], [b, y, f], [b, t, f], [a, t, f]], [0, 0, 1], U); S([[b, y, e], [a, y, e], [a, t, e], [b, t, e]], [0, 0, -1], U); S([[b, y, f], [b, y, e], [b, t, e], [b, t, f]], [1, 0, 0], D); S([[a, y, e], [a, y, f], [a, t, f], [a, t, e]], [-1, 0, 0], D);
    this.poly([[a, t, f], [b, t, f], [b, t, e], [a, t, e]], top ?? col, top != null ? tm : cs ? 14 : m, [0, 1, 0]); if (y > 1.5 && h < 3) this.poly([[a, y, e], [b, y, e], [b, y, f], [a, y, f]], col, cs ? 14 : m, [0, -1, 0]);
  }
  // yumaloq qirrali quti (o'rindiq, bamper va hokazo)
  yum(x, y, z, w, h, d, r, col, m = 0) { const g = this, K = 3, a = [w / 2 - r, h / 2 - r, d / 2 - r]; for (const [ax, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, id = [], N = 2 * K + 1; for (let i = 0; i <= N; i++)for (let j = 0; j <= N; j++) { const f = k => k <= K ? [-1, -(1 - k / K)] : [1, (k - K - 1) / K], [su, tu] = f(i), [sv, tv] = f(j); const n = [0, 0, 0]; n[ax] = s; n[u] = tu; n[v] = tv; const l = hypot(...n), e = n.map(q => q / l), p = [0, 0, 0]; p[ax] = s * a[ax] + e[ax] * r; p[u] = su * a[u] + e[u] * r; p[v] = sv * a[v] + e[v] * r; id.push(g.nq([x + p[0], y + h / 2 + p[1], z + p[2]], e, col, m, p[u], p[v])) } for (let i = 0; i < N; i++)for (let j = 0; j < N; j++) { const q = i * (N + 1) + j; g.i.push(id[q], id[q + 1], id[q + N + 2], id[q], id[q + N + 2], id[q + N + 1]) } } }
  lathe(x, y, z, pr, sg, col, m = 0, rib = 0, cf) {
    const K = this.kz || 1, cs = CS[m] || [1, 1], rm = max(...pr.map(q => q[0])), uu = CS[m] ? round(2 * PI * rm / cs[0]) : 2 * PI * rm, p = (r, h, k) => { const a = k / sg * 2 * PI, q = r * (1 + (rib && k % 2 ? -rib : 0)); return [x + sin(a) * q, y + h, z + cos(a) * q * K] }, sl = [];
    for (let j = 0; j + 1 < pr.length; j++) { const a = pr[j + 1][1] - pr[j][1], b = pr[j][0] - pr[j + 1][0], l = hypot(a, b) || 1; sl.push([a / l, b / l]) }
    const vn = (j, i) => { const s = sl[j], t = sl[j + (i ? 1 : -1)]; if (!t || s[0] * t[0] + s[1] * t[1] < .45) return s; const a = s[0] + t[0], b = s[1] + t[1], l = hypot(a, b) || 1; return [a / l, b / l] };
    for (let j = 0; j + 1 < pr.length; j++) { const [r0, h0] = pr[j], [r1, h1] = pr[j + 1], A = vn(j, 0), C = vn(j, 1), fl = abs(sl[j][1]) > .9; for (let k = 0; k < sg; k++) { const q = [p(r0, h0, k), p(r0, h0, k + 1), p(r1, h1, k + 1), p(r1, h1, k)]; let nn; if (sg < 5) { const a = (k + .5) / sg * 2 * PI, o = [sin(a) * sl[j][0], sl[j][1], cos(a) * sl[j][0]]; nn = [o, o, o, o] } else nn = [[A, k], [A, k + 1], [C, k + 1], [C, k]].map(([s, i]) => { const a = i / sg * 2 * PI, w = rib ? (i % 2 ? -.0 : .0) : 0, v = [sin(a + w) * s[0], s[1], cos(a + w) * s[0] / K]; if (rib) { const e = (k % 2 ? .5 : -.5); v[0] += cos(a) * e; v[2] -= sin(a) * e } return v }); const u0 = k / sg * uu, u1 = (k + 1) / sg * uu, V = h => (h + (CS[m] ? 0 : y)) / cs[1], uv = fl ? q.map(o => [o[0], o[2]]) : [[u0, V(h0)], [u1, V(h0)], [u1, V(h1)], [u0, V(h1)]]; if (r1 < .01) { q.pop(); nn.pop(); uv.pop() } else if (r0 < .01) { q.shift(); nn.shift(); uv.shift() } this.poly(q, cf ? cf(j, k) : col, m, nn, uv) } }
  }
  cyl(x, y, z, r0, r1, h, sg, col, m = 0) { this.lathe(x, y, z, [[r0, 0], [r1, h], [0, h + .001]], sg, col, m) }
  // ikki nuqta orasidagi quvur
  quvur(a, b, r0, r1, sg, col, m = 0, A) { const d = b.map((v, i) => v - a[i]), l = hypot(...d) || 1, w = d.map(v => v / l), t = abs(w[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [w[1] * t[2] - w[2] * t[1], w[2] * t[0] - w[0] * t[2], w[0] * t[1] - w[1] * t[0]]; const q = hypot(...u); u = u.map(v => v / q); const e = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], B = this.v.length / 3; for (let k = 0; k <= sg; k++) { const f = k / sg * 2 * PI, n = u.map((v, i) => v * cos(f) + e[i] * sin(f)); this.nq(a.map((v, i) => v + n[i] * r0), n, col, m, k / sg, 0, A); this.nq(b.map((v, i) => v + n[i] * r1), n, col, m, k / sg, l, A) } for (let k = 0; k < sg; k++) { const i = B + k * 2; this.i.push(i, i + 1, i + 3, i, i + 3, i + 2) } }
  shell(st, box, f, sub = 4, ox = 0) {
    const n = st.length, D = [0, 1, 2, 3].map(c => { const m = []; for (let i = 0; i < n; i++) { const a = i ? (st[i][c + 1] - st[i - 1][c + 1]) / (st[i][0] - st[i - 1][0]) : 0, b = i < n - 1 ? (st[i + 1][c + 1] - st[i][c + 1]) / (st[i + 1][0] - st[i][0]) : 0; m.push(a * b > 0 ? 2 * a * b / (a + b) : 0) } return m }), Rr = [];
    for (let i = 0; i < n - 1; i++)for (let t = 0; t < sub + (i == n - 2); t++) { const u = t / sub, h = st[i + 1][0] - st[i][0], v = [0, 1, 2, 3].map(c => { const a = st[i][c + 1], b = st[i + 1][c + 1]; return a * (2 * u ** 3 - 3 * u * u + 1) + b * (3 * u * u - 2 * u ** 3) + h * (D[c][i] * (u ** 3 - 2 * u * u + u) + D[c][i + 1] * (u ** 3 - u * u)) }); Rr.push([st[i][0] + h * u, ...v]) }
    const S = [[0, .9, 0], [0, 1, .24], [.1, 1, .52], [.62, 1, .82], [1, .93, .97], [1, .6, 1.015], [1, 0, 1.03]], G = Rr.map(([z, yb, yt, wb, wt]) => { const h = S.map(([a, w, y]) => [mix(wb, wt, a) * w, yb + (yt - yb) * y, z]); return [...h, ...h.slice(0, -1).reverse().map(p => [-p[0], p[1], p[2]])] });
    const Nn = G.map((g, i) => g.map((_, k) => { const a = G[max(i - 1, 0)][k], b = G[min(i + 1, G.length - 1)][k], c = g[max(k - 1, 0)], d = g[min(k + 1, g.length - 1)], u = b.map((v, o) => v - a[o]), v = d.map((q, o) => q - c[o]); return [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]] })), X = p => [p[0] + ox, p[1], p[2]];
    for (let i = 0; i + 1 < G.length; i++)for (let k = 0; k < 12; k++) { const [c, m] = f((Rr[i][0] + Rr[i + 1][0]) / 2, k < 6 ? k : 11 - k); this.poly([G[i][k], G[i][k + 1], G[i + 1][k + 1], G[i + 1][k]].map(X), c, m, [Nn[i][k], Nn[i][k + 1], Nn[i + 1][k + 1], Nn[i + 1][k]]) }
    for (const [i, d] of [[0, -1], [G.length - 1, 1]]) { const [c, m] = f(Rr[i][0], 3); this.poly(G[i].map(X), c, m, [0, 0, d]) }
  }
  tow(x, y, z, rg, col, m, p = 4, sg = 40) {
    const Pp = (w, h, k) => { const a = k / sg * 2 * PI, s = sin(a), c = cos(a), r = w / (abs(s) ** p + abs(c) ** p) ** (1 / p); return [x + s * r, y + h, z + c * r] }, Nn = k => { const a = k / sg * 2 * PI, s = sin(a), c = cos(a); return [sign(s) * abs(s) ** (p - 1), 0, sign(c) * abs(c) ** (p - 1)] }, cs = CS[m] || [1, 1], us = [0]; for (let k = 0; k < sg; k++) { const a = Pp(rg[0][0], 0, k), b = Pp(rg[0][0], 0, k + 1); us.push(us[k] + hypot(a[0] - b[0], a[2] - b[2])) } const q = round(us[sg] / cs[0]) / us[sg];
    for (let j = 0; j + 1 < rg.length; j++)for (let k = 0; k < sg; k++)this.poly([Pp(rg[j][0], rg[j][1], k), Pp(rg[j][0], rg[j][1], k + 1), Pp(rg[j + 1][0], rg[j + 1][1], k + 1), Pp(rg[j + 1][0], rg[j + 1][1], k)], col, m, [Nn(k), Nn(k + 1), Nn(k + 1), Nn(k)], [[us[k] * q, rg[j][1] / cs[1]], [us[k + 1] * q, rg[j][1] / cs[1]], [us[k + 1] * q, rg[j + 1][1] / cs[1]], [us[k] * q, rg[j + 1][1] / cs[1]]]);
    const t = rg[rg.length - 1]; this.poly([...Array(sg)].map((_, k) => Pp(t[0], t[1], k)), 0x6d6f70, 14, [0, 1, 0]);
  }
  rasm(x, y, z, w, h, q, m) { this.poly([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], 0xffffff, m, [0, 0, 1], [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]) }
  yoz(x, y, z, w, h, i) { const q = ATL[i]; w = min(w, h * q[4]); this.rasm(x, y, z, w, h, q, 27) }
  gable(x, y, z, w, h, d, col, m = 32) { const a = x - w / 2, b = x + w / 2, e = z - d / 2, f = z + d / 2, L = hypot(h, d / 2); this.poly([[a, y, f], [b, y, f], [b, y + h, z], [a, y + h, z]], col, m, 0, [[0, 0], [w, 0], [w, L], [0, L]]); this.poly([[b, y, e], [a, y, e], [a, y + h, z], [b, y + h, z]], col, m, 0, [[0, 0], [w, 0], [w, L], [0, L]]); this.poly([[b, y, f], [b, y, e], [b, y + h, z]], 0xd8cdb8, 43, [1, 0, 0]); this.poly([[a, y, e], [a, y, f], [a, y + h, z]], 0xd8cdb8, 43, [-1, 0, 0]); this.poly([[a, y, e], [b, y, e], [b, y, f], [a, y, f]], 0x6b5a48, 31, [0, -1, 0]) }
  iwan(x, y, z, w, h, d, aw, ah, c1, m1, c2, m2) {
    const f = z + d / 2, s = [], K = 10, sp = ah * .55; for (let k = 0; k <= K; k++) { const t = k / K; s.push([aw / 2 * (1 - t), sp + (ah - sp) * sqrt(1 - (1 - t) ** 2) * (.86 + .14 * t)]) } s[0][1] = sp; const pts = [[aw / 2, 0], ...s, ...s.slice(0, -1).reverse().map(q => [-q[0], q[1]]), [-aw / 2, 0]];
    this.box(x - (w + aw) / 4, y, z, (w - aw) / 2, h, d, c1, m1); this.box(x + (w + aw) / 4, y, z, (w - aw) / 2, h, d, c1, m1);
    for (let k = 0; k + 1 < pts.length; k++) { const a = pts[k], b = pts[k + 1]; if (abs(a[0] - b[0]) > .001) this.poly([[x + b[0], y + b[1], f], [x + a[0], y + a[1], f], [x + a[0], y + h, f], [x + b[0], y + h, f]], c1, m1, [0, 0, 1]); this.poly([[x + a[0], y + a[1], f], [x + b[0], y + b[1], f], [x + b[0] * .8, y + b[1] * .9, f - d * .7], [x + a[0] * .8, y + a[1] * .9, f - d * .7]], c2, m2) }
    this.poly(pts.map(q => [x + q[0] * .8, y + q[1] * .9, f - d * .7]), c2, m2, [0, 0, 1]); const fr = w * .035; this.box(x, y + h - fr, f + .08, w, fr, .2, 0xe9dcbc, 44); this.box(x - w / 2 + fr / 2, y, f + .08, fr, h, .2, 0x15396b, 44); this.box(x + w / 2 - fr / 2, y, f + .08, fr, h, .2, 0x15396b, 44); this.poly([[x - w / 2, y + h, f], [x + w / 2, y + h, f], [x + w / 2, y + h, z - d / 2], [x - w / 2, y + h, z - d / 2]], c1, 14, [0, 1, 0]); this.poly([[x + aw / 2, y, z - d / 2], [x - aw / 2, y, z - d / 2], [x - aw / 2, y + h, z - d / 2], [x + aw / 2, y + h, z - d / 2]], c1, m1, [0, 0, -1]);
  }
  dome(x, y, z, r, col = 0x2f8f9c) { const b = r * .9; this.cyl(x, y, z, b, b, r * .75, 28, 0x1f5a92, 3); const pr = [[r * .92, 0], [r * 1.06, r * .28], [r * 1.04, r * .6], [r * .86, r * 1], [r * .55, r * 1.32], [r * .22, r * 1.56], [0, r * 1.72]]; this.lathe(x, y + r * .75, z, pr, 48, col, 44, .05); this.cyl(x, y + r * 2.44, z, .12, .02, r * .4, 6, 0xc9a24a, 33) }
  done() { return mesh(this) }
}
const mesh = g => {
  const n = g.v.length / 3, b = new ArrayBuffer(n * 28), f = new Float32Array(b), s = new Int8Array(b), u = new Uint8Array(b);
  for (let k = 0; k < n; k++) { const o = k * 28, q = k * 7; f[q] = g.v[k * 3]; f[q + 1] = g.v[k * 3 + 1]; f[q + 2] = g.v[k * 3 + 2]; for (let j = 0; j < 4; j++) { s[o + 12 + j] = g.n[k * 4 + j]; u[o + 16 + j] = g.c[k * 4 + j] } f[q + 5] = g.u[k * 2]; f[q + 6] = g.u[k * 2 + 1] }
  const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, b, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.i), gl.STATIC_DRAW); asosAttr(); gl.bindVertexArray(null);
  return { vao, vb, ib, n: g.i.length, nv: n };
};
for (const [i, v] of [[6, [0, 0, 0, 1]], [7, [1, 1, 1, 0]]]) gl.vertexAttrib4f(i, ...v); // nusxasiz chizishda: siljish va burilish yo'q
const asosAttr = () => { for (let i = 0; i < 4; i++)gl.enableVertexAttribArray(i); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 4, gl.BYTE, false, 28, 12); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 28, 16); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 28, 20) };
// nusxalash uchun: geometriya + nusxalar buferi (x,z,o'lcham,burilish)
const nusxaJ = m => { const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); asosAttr(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribDivisor(4, 1); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 1, gl.FLOAT, false, 20, 16); gl.vertexAttribDivisor(5, 1); gl.bindVertexArray(null); return { vao, b, n: m.n, t: m.t || gl.UNSIGNED_INT, k: 0, d: new Float32Array(5 * 256) } }; // har kadrda yangilanadigan nusxalar
const nusxa = (m, A) => { const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); asosAttr(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(A), gl.STATIC_DRAW); gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(4, 1); gl.bindVertexArray(null); return { vao, b, n: m.n, t: m.t || gl.UNSIGNED_INT, k: A.length / 4 } };
