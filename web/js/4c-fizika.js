// Mashinalar tavsifi va haydash fizikasi: har birining quvvati, tormozi, og'irligi, osmasi, uzatmasi, yoqilg'isi va motor ovozi o'ziniki.
// g: har pog'onaning eng katta tezligi (eng yuqori tezlikka nisbatan), v: almashish vaqti, k: shu paytda qoladigan kuch
const QUTI = {
  M5e: { n: 'mexanika, 5 pog‘ona', g: [.21, .39, .59, .80, 1.06], v: .42, k: 0 }, M5: { n: 'mexanika, 5 pog‘ona', g: [.22, .41, .61, .82, 1.06], v: .28, k: 0 }, A4: { n: 'avtomat, 4 pog‘ona', g: [.30, .56, .83, 1.06], v: .50, k: .55 },
  A6: { n: 'avtomat, 6 pog‘ona', g: [.17, .30, .45, .62, .82, 1.06], v: .24, k: .5 }, CVT: { n: 'variator, pog‘onasiz', g: [1.06], v: 0, k: 1, cvt: 1 }, D7: { n: 'robot, 7 pog‘ona', g: [.14, .25, .37, .51, .67, .85, 1.06], v: .08, k: .35 }
};
// motor ovozi: [salt aylanish Hz, eng yuqori Hz], filtr, beshta tovushning ulushi, shovqin
const OVZ = { uch: [[29, 152], 640, [.30, .30, .30, .10, .10], .5], tort: [[33, 158], 430, [.5, .34, .10, .22, .40], .2], eski: [[25, 128], 380, [.58, .40, .16, .16, .55], .6], turbo: [[30, 150], 340, [.55, .26, .06, .18, .50], .3], sport: [[38, 205], 620, [.52, .46, .20, .30, .42], .25], v8: [[27, 176], 540, [.72, .44, .26, .20, .66], .3], dizel: [[17, 74], 520, [.60, .52, .34, .24, .50], 1.2] };
// kalit: [nomi, toifasi, ot kuchi, kg, m/s, tezlanish, yon tutish, tormoz, rul sezgirligi, osma [bikirlik, so'ndirish, engashish, og'ish], uzatma, ovoz, bak l, sarf l/100km, narx, chidam, izoh]
const SPEK = {
  cobalt: ['Chevrolet Cobalt LTZ', 'Oilaviy sedan', 106, 1146, 47, 7.4, 12.2, 13.8, .99, [76, 8, 1.1, 1.15], 'M5', 'tort', 47, 6.5, 950000, 108, 'Toshkent ko‘chalarining eng ko‘p uchraydigan sedani. Yumshoq va tejamkor.'],
  gentra: ['Chevrolet Gentra', 'Klassik sedan', 107, 1245, 50, 7.6, 12.9, 13.9, 1, [88, 9.2, .95, .95], 'M5', 'tort', 60, 6.9, 1150000, 112, 'Tyuning qilingan Gentra: katta disk, past osma, to‘rtta chiqish quvuri.'],
  malibu: ['Chevrolet Malibu Premier', 'Biznes sedan', 250, 1480, 64, 10.8, 14.4, 16, .96, [94, 10.5, .85, .85], 'A6', 'turbo', 60, 9.2, 2600000, 132, '2.0 turbo motorli keng va jim sedan.'],
  traverse: ['Chevrolet Traverse RS', '7 o‘rinli krossover', 310, 1970, 58, 9.4, 11.8, 14, .84, [74, 8.4, 1.15, 1.3], 'A6', 'sport', 73, 11.5, 4200000, 160, 'V6 motorli katta oilaviy krossover, uch qator o‘rindiq.'],
  camaro: ['Chevrolet Camaro SS 1969', 'Klassik muskulkar', 375, 1550, 58, 14.2, 13.2, 13, .98, [72, 7.6, 1.25, 1.1], 'A4', 'v8', 68, 17, 5800000, 120, '1969-yilgi V8 afsona. Gazni bossangiz orqasi sirg‘aladi.'],
  bodom: ['Humo Bodom', 'Oilaviy sedan', 105, 1150, 47, 7.2, 12, 13.4, .98, [74, 7.8, 1.15, 1.2], 'M5', 'tort', 45, 7, 700000, 105, 'Baland salonli, chidamli sedan. Taksichilar yaxshi ko‘radi.'],
  lola: ['Humo Lola', 'Klassik sedan', 107, 1250, 49, 7.3, 12.4, 13.6, .96, [70, 7.4, 1.15, 1.15], 'M5', 'tort', 60, 7.6, 1100000, 110, 'Silliq chiziqli shahar klassikasi. Yo‘lda yumshoq yuradi.'],
  anor: ['Humo Anor', 'Eski sedan', 80, 1060, 46, 6.2, 10.8, 11.5, .92, [52, 5.6, 1.4, 1.5], 'M5e', 'eski', 50, 8.2, 420000, 95, 'Burchakli eski do‘st. Yumshoq osma, og‘ir uzatma.'],
  zafar: ['Humo Zafar', 'Kichik sedan', 105, 1130, 48, 7.4, 12.6, 13.6, 1.02, [84, 8.8, 1, 1], 'A6', 'tort', 45, 6.6, 950000, 100, 'Ixcham va tejamkor, avtomat uzatma bilan.'],
  qaldirgoch: ['Humo Qaldirg‘och', 'Mikrofurgon', 38, 850, 33, 5, 9.6, 11, 1, [52, 6, 1.45, 1.7], 'M5e', 'uch', 38, 6.8, 520000, 85, 'Hamma joyga sig‘adigan mehnatkash. Burilishda og‘adi.'],
  asalari: ['Humo Asalari', 'Mitti mashina', 52, 800, 39, 5.6, 11.5, 12.5, 1.12, [58, 6.5, 1.35, 1.45], 'M5e', 'uch', 35, 5.4, 380000, 75, 'Eng kichigi. Tor ko‘cha va to‘xtash joyi uchun.'],
  chumchuq: ['Humo Chumchuq', 'Xetchbek', 85, 1000, 44, 6.9, 12.5, 13.5, 1.10, [80, 8.5, 1.05, 1.1], 'M5', 'tort', 35, 6, 500000, 85, 'Yengil va chaqqon shahar xetchbegi.'],
  saroy: ['Humo Saroy', 'Biznes sedan', 250, 1470, 62, 10.6, 14.2, 15.8, .95, [92, 10.5, .9, .85], 'A6', 'turbo', 60, 9.4, 2200000, 130, 'Keng salon, kuchli turbo motor, jim yurish.'],
  nur: ['Humo Nur', 'Zamonaviy sedan', 132, 1200, 52, 8.6, 13.4, 14.6, 1.04, [96, 9.8, .9, .9], 'A6', 'turbo', 44, 6.2, 1500000, 105, 'Past, zamonaviy sedan. Kichik turbo motor.'],
  bars: ['Humo Bars', 'Kichik krossover', 132, 1270, 51, 8, 12.2, 14, .96, [82, 8.4, 1.1, 1.25], 'A6', 'turbo', 44, 7.2, 1700000, 115, 'Baland o‘tirish, shahar uchun ixcham krossover.'],
  chol: ['Humo Cho‘l', '7 o‘rinli krossover', 147, 1650, 51, 7.4, 11.2, 13.2, .84, [70, 8, 1.2, 1.35], 'CVT', 'turbo', 52, 9, 2600000, 140, 'Katta oila uchun yetti o‘rin. Variator uzatma.'],
  arslon: ['Humo Arslon', 'O‘rta krossover', 150, 1500, 53, 8.3, 12, 14, .90, [80, 8.6, 1.1, 1.25], 'A6', 'turbo', 56, 8.6, 2400000, 130, 'Uzoq yo‘l uchun qulay krossover.'],
  chumoli: ['Humo Chumoli', 'Mini yuk mashinasi', 38, 790, 32, 4.9, 9.4, 10.8, .98, [60, 6, 1.3, 1.6], 'M5e', 'uch', 38, 6.6, 480000, 90, 'Ochiq kuzovli kichik yukchi. Bozor sherigi.'],
  kaptar: ['Humo Kaptar', 'Xetchbek', 85, 1010, 43, 6.5, 12.3, 13.5, 1.06, [72, 8, 1.1, 1.2], 'A4', 'tort', 35, 6.3, 540000, 85, 'Chumchuqning avtomat uzatmali ukasi.'],
  behi: ['Humo Behi', 'Tejamkor sedan', 105, 1120, 47, 7.1, 12.3, 13.4, 1, [78, 8.2, 1.05, 1.05], 'M5', 'tort', 45, 6.4, 820000, 98, 'Oddiy, arzon va kam yoqilg‘i ichadigan sedan.'],
  sarv: ['Humo Sarv', 'Keng sedan', 105, 1170, 46, 7, 11.9, 13.2, .97, [72, 7.6, 1.15, 1.2], 'A4', 'tort', 46, 7.2, 880000, 104, 'Baland tom, katta yukxona, avtomat uzatma.'],
  shamol: ['Humo Shamol', 'Premium sedan', 210, 1480, 61, 10.2, 15, 16, 1, [112, 11, .8, .8], 'A6', 'sport', 60, 8.8, 2800000, 120, 'Keskin chiziqlar, qattiqroq osma, tez burilish.'],
  qoplon: ['Humo Qoplon S', 'Sport sedan', 600, 1900, 72, 16.2, 17.5, 18.5, 1.06, [140, 12.5, .65, .6], 'D7', 'v8', 68, 13, 5500000, 130, 'To‘rt eshikli sport mashinasi. Kuchi ko‘p, ehtiyot bo‘ling.'],
  burgut: ['Humo Burgut GT', 'Kupe', 510, 1650, 74, 17.2, 18.6, 19, 1.14, [155, 13, .6, .55], 'D7', 'v8', 66, 12.5, 9000000, 120, 'Eng tez kupe. Yo‘lga yopishib yuradi.'],
  chaqmoq: ['Chaqmoq', 'Sport kupe', 330, 1350, 66, 14.5, 17.8, 18, 1.18, [150, 13, .6, .55], 'D7', 'sport', 55, 10, 6000000, 110, 'Sardorning poyga mashinasi.'],
  non: ['Tandir furgoni', 'Furgon', 95, 1400, 37, 6.8, 10.8, 12.6, .94, [66, 7.5, 1.2, 1.4], 'M5', 'tort', 50, 8, 900000, 95, 'Usta Karimning non tashiydigan furgoni.'],
  karvon: ['Karvon', 'Yuk mashinasi', 130, 4200, 29, 4.8, 8.2, 9.5, .74, [50, 7, 1.2, 1.3], 'M5e', 'dizel', 90, 17, 2500000, 170, 'Yog‘och bortli yuk mashinasi. Og‘ir va sekin.'],
  avtobus: ['Shahar avtobusi', 'Avtobus', 210, 9500, 25, 4, 7.6, 8.5, .62, [40, 6.5, 1.1, 1.2], 'A4', 'dizel', 160, 26, 3500000, 220, 'Yo‘lovchi avtobusi.'],
  ypx: ['Patrul mashinasi', 'Patrul', 180, 1350, 58, 12.5, 15.5, 17, 1.05, [110, 11, .85, .8], 'A6', 'turbo', 60, 9, 0, 200, 'Yo‘l patrul xizmati mashinasi.']
};
for (const k in SPEK) { const [n, sinf, ot, kg, mx, acc, tut, tor, sez, osm, quti, ov, bak, sarf, pr, hp, izoh] = SPEK[k]; T[k] = Object.assign(T[k] || { gr: 6, l: 2.2 }, { k, n, sinf, ot, kg, max: mx, acc, tut, tor, sez, osm, quti, ov, bak, sarf, pr, hp, izoh }) }
Object.assign(T.lochin, { ...T.cobalt, k: 'lochin', n: 'Lochin', pr: 0 });
// foydalanuvchi bergan ochiq litsenziyali modellar: nomi, muallifi, litsenziyasi va manbasi
const MANBA = {
  cobalt: ['chevrolet Cobalt ltz', 'uzb_rx7', 'CC BY 4.0', 'https://sketchfab.com/3d-models/chevrolet-cobalt-ltz-6bbacfcb4c224acda978f5ee74554b58'],
  gentra: ['Gentra', 'uzb_rx7', 'CC BY 4.0', 'https://sketchfab.com/3d-models/gentra-99f158337e2741ac9af2848675f9128a'],
  malibu: ['2019 Chevrolet Malibu Premier', 'Ddiaz Design', 'CC BY-NC-SA 4.0', 'https://sketchfab.com/3d-models/2019-chevrolet-malibu-premier-507a7761496748bb933cf7863f49a991'],
  traverse: ['2023 Chevrolet Traverse RS', 'Ddiaz Design', 'CC BY-NC-SA 4.0', 'https://sketchfab.com/3d-models/2023-chevrolet-traverse-rs-38fcef192b1342449314c5e968542b44'],
  camaro: ['1969 Chevrolet Camaro SS Coupe', 'OUTPISTON', 'CC BY-NC-SA 4.0', 'https://sketchfab.com/3d-models/1969-chevrolet-camaro-ss-coupe-54110818552c43a5b7ce66fe82571226']
};
// garajdagi tartib: birinchi 16 tasi asosiy to'plam
const GARAJ = ['cobalt', 'gentra', 'malibu', 'traverse', 'camaro', 'bodom', 'lola', 'anor', 'zafar', 'qaldirgoch', 'asalari', 'chumchuq', 'saroy', 'nur', 'bars', 'chol', 'arslon', 'chumoli', 'kaptar', 'behi', 'sarv', 'shamol', 'qoplon', 'burgut', 'chaqmoq', 'non', 'karvon', 'avtobus'];

// --- modellar kerak bo'lganda yuklanadi: boshida asosiylari, qolgani o'yin davomida fonda
const BIRINCHI = ['cobalt', 'gentra', 'bodom', 'non', 'karvon', 'ypx', 'qaldirgoch', 'avtobus', 'chaqmoq'], YUKL = {};
const yukla = n => YUKL[n] ??= mashinaYukla(n).then(() => { for (const c of cars) if (c.t == n) c.T = T[n]; kubN = 0 }).catch(x => { delete YUKL[n]; throw x });
const turT_ = t => T[t].m ? T[t] : (yukla(t == 'lochin' ? 'cobalt' : t).catch(() => { }), T.bodom);
const fonYukla = async () => { for (const n of ['malibu', 'zafar', 'chumchuq', 'traverse', 'lola', 'camaro', 'saroy', 'shamol', 'qoplon', 'burgut', 'anor', 'nur', 'bars', 'asalari', 'behi', 'chumoli', 'kaptar', 'sarv', 'arslon', 'chol']) { if (!GARAJ.includes(n)) continue; try { await yukla(n) } catch { } await new Promise(q => setTimeout(q, 250)) } };

// --- ko'cha harakati: qaysi mashina qancha uchraydi va qanaqa rangda
const OQ_R = 0xe8e7e3, TRAF = { cobalt: 17, gentra: 17, malibu: 5, traverse: 2, camaro: .4, lola: 5, bodom: 4, anor: 9, zafar: 10, behi: 6, sarv: 6, qaldirgoch: 10, chumchuq: 9, kaptar: 5, asalari: 6, saroy: 1.5, nur: 7, bars: 5, arslon: 3, chol: 2.5, chumoli: 4, shamol: 2, qoplon: .7, burgut: .3, non: .8, karvon: 1.6 };
if (SOZ.tijorat) for (const n of Object.keys(MANBA)) if (MANBA[n][2].includes('NC')) { GARAJ.splice(GARAJ.indexOf(n), 1); delete TRAF[n]; delete MANBA[n] }
const tanlaTur = () => { let j = 0; const L = []; for (const k in TRAF) if (T[k].m) { j += TRAF[k]; L.push([k, j]) } const r = R() * j; return (L.find(q => q[1] >= r) || ['bodom'])[0] };
const kiyintir = c => { // rang va vazifa: taksi, yetkazib berish yoki shaxsiy mashina
  const t = c.t, r = R(); c.belg = 0; let k = pick(RANG); if (t == 'lola' || t == 'gentra') k = r < .62 ? OQ_R : k; else if (t == 'bodom' || t == 'sarv' || t == 'cobalt') { if (r < .42) { c.belg = 'taksi'; k = R() < .55 ? OQ_R : 0xf0b91c } else if (r < .7) k = OQ_R } else if (t == 'zafar' && r < .2) { c.belg = 'taksi'; k = OQ_R } else if (t == 'qaldirgoch') { k = r < .75 ? OQ_R : pick([0xc3c7ca, 0x9ab4c4, 0x8a9094]); if (R() < .5) c.belg = 'yetk' } else if (t == 'chumoli') k = r < .7 ? OQ_R : 0x9ab4c4; else if (t == 'asalari') k = pick([0xe8e7e3, 0xd8b64a, 0xb23a30, 0x4f8fb0, 0x8a9094, 0xe8e7e3, 0x2f6b4a]); else if (t == 'anor') k = pick([0xe8e7e3, 0xe8e7e3, 0x3a4a5a, 0x5b1c20, 0x8a9094, 0x2f4a3c]);
  c.c = hex(k).map(v => v / 255) };
const turAlmash = c => { const t = tanlaTur(); if (!T[t].m) return; c.t = t; c.T = T[t]; c.hp = c.T.hp; c.za = null; c.yq = undefined; c.uz = 1; kiyintir(c) };

// --- uzatma: tezlik va pedalga qarab pog'ona tanlaydi, dvigatel aylanishi (c.ay 0..1) va tortish kuchini qaytaradi
const uzatma = (c, v, th, dt) => {
  const Q = QUTI[c.T.quti] || QUTI.M5, a = abs(v) / c.T.max; c.ay ??= .16;
  if (Q.cvt) { c.uz = 1; const n = th > 0 ? .40 + .52 * th * min(1, .5 + a) : .16 + .45 * a; c.ay += (n - c.ay) * min(1, 3 * dt); return .82 + .34 * min(1, a * 2.4) }
  let g = min(c.uz || 1, Q.g.length); c.sh = max(0, (c.sh || 0) - dt); if (v < -.2) g = 1; else if (c.sh <= 0) { const r = a / Q.g[g - 1]; if (g < Q.g.length && r > (th > .6 ? .96 : .78)) { g++; c.sh = Q.v } else if (g > 1 && a < Q.g[g - 2] * (th > .6 ? .82 : .55)) { g--; c.sh = Q.v * .5 } } c.uz = g;
  const r = clamp(a / Q.g[g - 1], 0, 1.05), n = max(.16, .14 + .84 * r) + (a < .05 && th > 0 ? .24 * th : 0); c.ay += (n - c.ay) * min(1, (c.sh > 0 ? 14 : 9) * dt); const k = (.80 + .55 * sin(PI * min(1, r) * .80 + .15)) / 1.15 * (g == 1 ? 1.12 : 1); return c.sh > 0 && g > 1 ? k * Q.k : k };
// --- yoqilg'i: o'yinda bir bak taxminan 60 km ga yetadi, tugasa zaxirada sekin yuradi
const yoqilgi = (c, th, v, dt) => { c.yq ??= c.T.bak * (.4 + R() * .55); const o = c.yq; c.yq = max(0, c.yq - (c.T.sarf / 1e5 * abs(v) * 10 * (.55 + .9 * max(0, th)) + .0008) * dt); const k = c.T.bak * .15; if (o > k && c.yq <= k) { xabar('Yoqilg‘i kam qoldi. Xaritada «Yoqilg‘i» belgisini toping', 3); son('no') } if (o > 0 && c.yq == 0) xabar('Yoqilg‘i tugadi: zaxirada sekin yurasiz', 3) };

const TEZK = .78; // tezlanishning umumiy ko'paytmasi
const drive = (c, th, st, hb, dt) => {
  const K = c.T, men = c == pl.car; let f0 = sin(c.h), f1 = cos(c.h), v = c.vx * f0 + c.vz * f1, s = c.vx * f1 - c.vz * f0; if (c.hp <= 0) th = 0; if (men) yoqilgi(c, th, v, dt);
  const yd = yoD(c.x, c.z, 8), off = yd > 2.2, mu = (off ? .76 : 1) * (1 - .28 * obh.hol), mx = K.max * (c.hp < 30 ? .62 : 1) * (men && c.yq <= 0 ? .2 : 1), q = uzatma(c, v, th, dt); c.y = (c.y || 0) + ((yd > 0 ? YSQ.h : 0) - (c.y || 0)) * min(1, 14 * dt); c.br = c.ort = 0;
  // gaz, tormoz, orqaga yurish
  if (th > 0) { if (v < -.3) { v += K.tor * mu * dt; c.br = 1 } else { const w = K.acc * TEZK * q * (.22 + .78 * th) * max(0, 1 - v / mx); v += min(w, 15.5 * mu) * dt } }
  else if (th < 0) { if (v > .5) { v = max(0, v - K.tor * min(1, -th * 1.15) * mu * dt); c.br = 1; c.ork = .35 } else if ((c.ork = (c.ork ?? 0) - dt) > 0) { v = 0; c.br = 1 } else { v = max(v - 4.6 * dt, -8); c.ort = 1 } }
  else v -= v * .17 * dt + sign(v) * min(abs(v), .7 * dt); if (hb) { v -= sign(v) * min(abs(v), 7.5 * mu * dt); c.br = 1 } if (off) v -= v * .30 * dt;
  // rul: katta tezlikda burchak kichrayadi, yon kuch shinaning tutishidan oshmaydi
  const a = abs(v), wb = (K.z?.[0] ?? 1.3) - (K.z?.[1] ?? -1.3), r5 = 4.8 * K.sez; c.st += clamp(st - c.st, -r5 * dt, r5 * dt); const rm = K.tut * mu / max(a, 2.6); let rt = clamp(v * Math.tan(c.st * .64 / (1 + a * .042)) / wb, -rm, rm); if (hb && a > 4) rt *= 1.45; const gaz = th > 0 && a < 24 ? th * clamp((K.acc - 11) / 8, 0, 1) : 0; rt *= 1 + gaz * .16;
  c.r = (c.r || 0) + (rt - (c.r || 0)) * min(1, 7.5 * K.sez * (1100 / K.kg) ** .28 * dt); c.h += c.r * dt; const g0 = sin(c.h), g1 = cos(c.h), X = f0 * v + f1 * s, Z = f1 * v - f0 * s; v = X * g0 + Z * g1; s = X * g1 - Z * g0;
  const yk = K.tut * 1.45 * mu * (hb ? .36 : 1 - gaz * .38), ds = clamp(-s * min(1, 10 * dt), -yk * dt, yk * dt); s += ds; v -= sign(v) * min(abs(v), abs(s) * .20 * dt); c.vx = g0 * v + g1 * s; c.vz = g1 * v - g0 * s;
  c.wa += v / (K.z?.[2] ?? .3) * dt; c.x += c.vx * dt; c.z += c.vz * dt; const sl = abs(s);
  if ((sl > 2.6 || hb && a > 6 || c.br && a > 12 && th < -.9 && !men) && a > 2) { const zr = K.z?.[1] ?? -1.3, w = (K.W || .85) - .1; for (const e of [-1, 1]) { const x = c.x + g0 * zr + g1 * e * w, z = c.z + g1 * zr - g0 * e * w; iz(x, z, atan2(c.vx, c.vz), max(.16, hypot(c.vx, c.vz) * dt * .62), .42 * (1 - obh.hol * .7)); if (R() < .35) smoke(x, .2, z, [.75, .75, .76], 1, { s: .3, k: 1.8, a: .26 * (1 - obh.hol * .6) }) } }
  c.sir = sl > 2.2 || hb && a > 4 ? min(1, sl / 7 + .2) : 0; if (obh.hol > .4 && a > 9 && R() < .5) smoke(c.x - g0 * K.l, .3, c.z - g1 * K.l, [.8, .83, .86], 1, { s: .3, k: 1.4, a: .16 }); if (off && a > 5 && R() < .4) smoke(c.x - g0 * K.l, .25, c.z - g1 * K.l, [.5, .42, .3], 1, { s: .4, k: 2, a: .3 });
  c.mig = c.hp <= 0 ? 3 : men ? (c.avar ? 3 : a < 13 && abs(c.st) > .55 ? (c.st > 0 ? 1 : 2) : 0) : 0; return v };
const devor = c => { let hit = 0; for (const k of c.T.l > 4 ? [-1, 0, 1] : [-1, 1]) { const o = k * (c.T.l - .95), x = c.x + sin(c.h) * o, z = c.z + cos(c.h) * o, q = push(x, z, c.T.l > 2.5 ? 1.1 : .95); if (q) { c.x += q[0] - x; c.z += q[1] - z; const vn = c.vx * q[2] + c.vz * q[3]; if (vn < 0) { c.vx -= q[2] * vn * 1.22; c.vz -= q[3] * vn * 1.22; if (-vn > hit) { hit = -vn; c.dnx = q[2]; c.dnz = q[3] } const w = sin(c.h) * q[3] - cos(c.h) * q[2]; c.h -= clamp(w * k * -vn * .012, -.05, .05); c.r = (c.r || 0) * .6 } } } return hit };
// --- zarba: jon kamayadi, kuzovning urilgan tomoni eziladi
const zarar = (c, v, nx = c.dnx || 0, nz = c.dnz || 0) => {
  if (v < 3.2) return; c.hp = max(0, c.hp - (v - 3) * 1.3 * (1150 / max(700, c.T.kg)) ** .35); const men = c == pl.car;
  { const f = nx * sin(c.h) + nz * cos(c.h), l = nx * cos(c.h) - nz * sin(c.h), k = min(.55, (v - 2.6) * .048), z = c.za ??= new Float32Array(4); if (abs(f) > .5) { const i = f < 0 ? 0 : 1; z[i] = min(1, z[i] + k * abs(f)) } if (abs(l) > .45) { const i = l < 0 ? 2 : 3; z[i] = min(1, z[i] + k * abs(l)) } }
  const px = c.x - nx * c.T.l * .8, pz = c.z - nz * c.T.l * .8; if (men || hypot(c.x - pl.x, c.z - pl.z) < 60) { smoke(px, .8, pz, [.6, .58, .55], 4, { s: .25, k: 1.2, a: .35 }); if (v > 6) uchqun(px, .7, pz, min(14, v)) }
  if (men) { son('urr'); if (v > 9) son('shisha'); cam.tit = min(1.4, (cam.tit || 0) + v * .07); if (v > 13) jonOl((v - 12) * 2.2); if (ish && ish.m.ehti) ish.sabr -= (v - 3) * 1.5; if (c.hp <= 0) xabar('Dvigatel o‘chdi. Boshqa mashina toping') } };
// osma: tezlanish va burilishga qarab kuzov engashadi (prujina va so'ndirgich), yumshoq mashina ko'proq chayqaladi
const osma = dt => { for (const c of cars) { const f = [sin(c.h), cos(c.h)], v = c.vx * f[0] + c.vz * f[1], a = clamp((v - c.ov) / max(dt, .001), -22, 16), w = wrap(c.h - c.oy) / max(dt, .001) * v, [k, d, pe, pr] = c.T.osm; c.ov = v; c.oy = c.h; const nr = v > 3 && (c.y || 0) == 0 ? sin(time * 17 + c.x * .7) * .06 / k * min(v, 14) : 0, te = clamp(-a * .0028 * pe, -.040, .065) + nr * .12, ty = clamp(w * .0046 * pr, -.085, .085) + nr * .08; c.ve += ((te - c.eg) * k - c.ve * d) * dt; c.eg = clamp(c.eg + c.ve * dt, -.08, .09); c.vy += ((ty - c.yo) * k * .9 - c.vy * d * .95) * dt; c.yo = clamp(c.yo + c.vy * dt, -.12, .12) } };
// --- mashinalar to'qnashuvi: og'iri yengilini suradi, qiyshiq zarba aylantiradi
const toqnash = () => {
  for (let a = 0; a < cars.length; a++)for (let b = a + 1; b < cars.length; b++) {
    const A = cars[a], B = cars[b]; if (A.ai && B.ai && !(A.cd > 0 || B.cd > 0)) continue; const R0 = A.T.l + B.T.l; if (abs(A.x - B.x) > R0 || abs(A.z - B.z) > R0) continue; const kA = B.T.kg / (A.T.kg + B.T.kg), kB = 1 - kA;
    for (const s of [-1, 0, 1]) for (const t of [-1, 0, 1]) {
      const e = s * (A.T.l - .9), f = t * (B.T.l - .9), ax = sin(A.h) * e, az = cos(A.h) * e, bx = sin(B.h) * f, bz = cos(B.h) * f, dx = A.x + ax - B.x - bx, dz = A.z + az - B.z - bz, d = hypot(dx, dz) || .01; if (d >= 1.9) continue;
      const nx = dx / d, nz = dz / d, o = 1.9 - d; A.x += nx * o * kA; A.z += nz * o * kA; B.x -= nx * o * kB; B.z -= nz * o * kB; const vn = (A.vx - B.vx) * nx + (A.vz - B.vz) * nz, ovx = pl.car?.vx || 0, ovz = pl.car?.vz || 0; if (vn >= 0) continue;
      const k = -vn * 1.26; A.vx += nx * k * kA; A.vz += nz * k * kA; B.vx -= nx * k * kB; B.vz -= nz * k * kB; A.r = clamp((A.r || 0) + (az * nx - ax * nz) * k * kA * .22 / A.T.l, -4, 4); B.r = clamp((B.r || 0) - (bz * nx - bx * nz) * k * kB * .22 / B.T.l, -4, 4);
      if (-vn > 3) { if (A.ai) A.cd = .9 + min(1.6, -vn * .06); if (B.ai) B.cd = .9 + min(1.6, -vn * .06); zarar(A, -vn * 1.2 * kA, nx, nz); zarar(B, -vn * 1.2 * kB, -nx, -nz); const me = A == pl.car || B == pl.car, ot = A == pl.car ? B : A, oz = me ? (A == pl.car ? -(ovx * nx + ovz * nz) : ovx * nx + ovz * nz) : 0; if (me && -vn > 7 && oz > 5 && !ot.riv) { if (ot.pol) jinoyat('patrul'); else { if (time - (pl.ut || 0) > 50) pl.ur = 0; pl.ut = time; pl.ur = (pl.ur || 0) + 1; if (pl.ur % 4 == 0) jinoyat('avariya'); else if (guvoh(ot.x, ot.z)) buzildi('turtish') } } }
    } } };
// --- mashina ustidagi belgilar: taksi lampasi va yetkazib berish yozuvi
const belgiM = () => {
  if (M.taksi) return; { const g = new Geo(); g.yum(0, .075, 0, .46, .13, .17, .03, 0xf2c21a, 33); for (const s of [1, -1]) g.at(0, 0, 0, s > 0 ? 0 : PI).yoz(0, .102, .0865, .40, .078, 29); g.at(); g.box(0, 0, 0, .36, .02, .12, 0x141516, 34); M.taksi = g.done() }
  { const g = new Geo(), q = nomJoy(-1, 'YETKAZIB BERISH'); if (q) for (const s of [1, -1]) { const x = s * .752, w = .86, h = w / q.r, z = -.58, P = s > 0 ? [[x, .60, z + w / 2], [x, .60, z - w / 2], [x, .60 + h, z - w / 2], [x, .60 + h, z + w / 2]] : [[x, .60, z - w / 2], [x, .60, z + w / 2], [x, .60 + h, z + w / 2], [x, .60 + h, z - w / 2]]; g.poly(P, 0xb0202a, 10, [s, 0, 0], [[q.a[0], q.a[1]], [q.a[2], q.a[1]], [q.a[2], q.a[3]], [q.a[0], q.a[3]]]) } M.yetk = q ? g.done() : null } };
const belgiChiz = (u, c, d) => { if (!c.belg || d > 140) return; belgiM(); const m = c.belg == 'taksi' ? M.taksi : M.yetk; if (!m) return; const t = c.belg == 'taksi', e = c.eg || 0, r = c.yo || 0; gl.uniform4f(u.uD, 0, e, r, 1); if (t) gl.uniformMatrix4fv(u.uM, false, mul(c.M, mSur(0, c.T.top - .012, -.12))); bir(m) };
