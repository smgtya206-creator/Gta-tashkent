/* ---------- Sikl ---------- */
// Sifat: telefon kuchi o'lchanadi va aniqlik shunga qarab tanlanadi. Batareya tejash rejimida iPhone kadrni 30 tagacha
// cheklaydi: bu sekinlik belgisi emas, shuning uchun bunday paytda aniqlik pasaytirilmaydi.
const SIFN = ['avto', 'silliq 60', 'aniq 30'], KOARSE = matchMedia('(pointer:coarse)').matches;
let sifD = 0, davr = 16.7, nishon = 16.7, yukM = { a: 5, b: 1.9 };
const TZ_OST = 1.35, TZ_KEY = 'toshkent_tz'; // eng past aniqlik: bundan pastda rasm pikselga bo'linib ko'rinadi
const sifDar = () => Object.assign(sif, { ms: YENGIL && tz < 1.45 ? 0 : 4, ao: tz < 1.55 ? 0 : 1, blum: 1, kub: tz < 1.45 ? 0 : 1 });
const sifQoy = (k, q) => {
  sifD = k; const top = ms => clamp(sqrt(max(0, (ms / 1.3 - yukM.a) / yukM.b)), 1.5, 3), z60 = top(13.5), z30 = top(26);
  nishon = davr > 25 || k == 2 || (k == 0 && z60 < 1.6) ? 33.3 : 16.7; tz = nishon > 25 ? min(z30, k == 2 ? 3 : 2.6) : min(z60, 2.5); sifDar(); kuzN(); if (q) try { localStorage.setItem('toshkent_grafika', k); localStorage.removeItem(TZ_KEY) } catch { }
};
// kuzatuv holati: sust/tez - ketma-ket oynalar, oldM/oldTz - oxirgi pasaytirishdan oldingi vaqt va aniqlik, tepa - ko'tarish chegarasi
let oraliq = [], sust = 0, tezK = 0, oldM = 0, oldTz = 0, boshTz = 0, tepa = 3, kutK = 5, sinK = 0; const kuzN = () => { oraliq = []; sust = tezK = oldM = oldTz = sinK = 0; tepa = nishon > 25 ? 2.6 : 3; kutK = 5 };
{ let k = 0; try { k = clamp(+(localStorage.getItem('toshkent_grafika') ?? 0) || 0, 0, 2) } catch { } sifQoy(k) }
const kadrK = () => new Promise(q => requestAnimationFrame(q)), nuqta = new Uint8Array(4), tugat_ = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, nuqta);
const sinash = async z => { tz = z; render(); tugat_(); await kadrK(); const t = performance.now(); let n = 0; do { render(); tugat_(); n++ } while (n < 3 && performance.now() - t < 150); return (performance.now() - t) / n };
const olchov = async () => { // bo'sh kadrlar oralig'i, keyin ikki xil aniqlikdagi haqiqiy chizish vaqti
  const d = []; let t = await kadrK(); for (let k = 0; k < 10; k++) { const u = await kadrK(); d.push(u - t); t = u } d.sort((x, y) => x - y); davr = d[5] > 25 ? 33.3 : 16.7;
  Object.assign(sif, { ms: 4, ao: 1, blum: 1, kub: 1 }); tz = 1.3; for (let k = 0; k < 3; k++) { render(); tugat_(); await kadrK() } const t1 = await sinash(1.3); if (t1 > 90) yukM = { a: 0, b: t1 / 1.69 }; else { const t2 = await sinash(2.3), b = max(.15, (t2 - t1) / (2.3 ** 2 - 1.3 ** 2)); yukM = { a: max(0, t1 - b * 1.69), b } } sifQoy(sifD);
  if (sifD == 0) try { const q = JSON.parse(localStorage.getItem(TZ_KEY) || 'null'); if (q && q[3] < 4 && q[0] >= TZ_OST && q[0] <= 3) { q[3]++; localStorage.setItem(TZ_KEY, JSON.stringify(q)); /* 4 marta ochilgach qaytadan o'lchanadi */ nishon = max(davr > 25 ? 33.3 : 16.7, q[1]); tz = q[0]; sif.g = q[2]; sifDar() } } catch { }
};
// O'yin davomida: sekinlashsa aniqlik bir pog'ona tushadi, barqaror ishlasa ehtiyotkorlik bilan qaytib ko'tariladi.
// Aniqlik tushgani foyda bermasa (tiqilish nuqtada emas), aniqlik qaytariladi: avval uzoq tafsilotlar kamayadi, keyin 30 kadrga o'tiladi.
const kuzat = o => {
  if (YUKN > 0 || soat - (kuzat.y || 0) < 1) { if (YUKN > 0) kuzat.y = soat; oraliq = []; return } oraliq.push(o); if (oraliq.length < (nishon > 25 ? 50 : 100)) return; oraliq.sort((x, y) => x - y); const N = oraliq.length, m = oraliq[N >> 1], q = oraliq.filter(v => v > nishon * 1.45).length / N, og = q > .34 || m > nishon * 1.25; oraliq = [];
  const qoy = z => { tz = clamp(z, TZ_OST, 3); sifDar() };
  if (og) { tezK = 0; if (sinK) { sinK = 0; tepa = oldTz; qoy(oldTz); kutK = min(40, kutK * 2.2); oldM = 0; return } if (++sust < 2) return; sust = 0;
    if (oldM && m > oldM * .93 && !(nishon < 25 && m < 37 && tz > 1.62)) { qoy(boshTz); oldM = 0; if (!sif.g) sif.g = 1; else if (nishon < 25) { nishon = 33.3; tepa = 2.6 } else qoy(tz * .9); return }
    if (tz > TZ_OST + .01) { if (!oldM) boshTz = tz; oldM = m; oldTz = tz; qoy(tz * .87) } else if (!sif.g) sif.g = 1; else if (nishon < 25) { nishon = 33.3; oldM = 0; tepa = 2.6 } }
  else if (q < .10) { sust = 0; oldM = 0; if (sinK) sinK = 0; if (++tezK % 4 == 0) try { localStorage.setItem(TZ_KEY, JSON.stringify([tz, nishon, sif.g || 0, 0])) } catch { } if (tezK >= kutK && tz < tepa - .04) { tezK = 0; oldTz = tz; sinK = 1; qoy(min(tepa, tz * 1.10)) } } else sust = 0
};
let t0 = 0, fps = 60, oynadi = 0; const frame = t => {
  requestAnimationFrame(frame); if (window.__stop || t - t0 < nishon * .7) return; const o = t - t0, r = min(o / 1000, .1); t0 = t; if (r <= 0) return; fps = mix(fps, 1 / r, .04);
  if (play && !pause) { if (oynadi < 8 && (oynadi += min(o, 1000) / 1000) >= 8) yukTamom(); const n = r > .022 ? 2 : 1; for (let k = 0; k < n && !pause; k++)step(r / n); kuzat(o) } else if (!play) { time += r; jonli(cam.x, cam.z) } kamera(r); oqim(o > 40 ? 2.5 : 4); render(); if (play) hud(r); dvigatel(r)
};
const boshlash=u=>{if(u&&matchMedia('(pointer:coarse)').matches)try{document.documentElement.requestFullscreen?.().then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch{}audio();spawn();oqim(1e9,1);for(const p of peds)pedSet(p);play=true;pause=false;ish=null;diqqat=0;$('bosh').hidden=true;$('hud').hidden=false;cam.y=pl.h;cam.p=.12;cam.tur=0;ko='';ht=0;xabar('Toshkentga xush kelibsiz',3)};
if(sv.bosq||sv.kosh.length||sv.taksi){$('start').textContent='Davom etish';$('yangi').hidden=false}
$('start').onclick=()=>boshlash(1);$('yangi').onclick=()=>{sv=def();save();boshlash(1)};document.addEventListener('visibilitychange',()=>{oraliq=[];if(document.hidden){save();ac?.suspend()}else ac?.resume()});setInterval(()=>play&&save(),15000);
// Telefon grafika xotirasini tortib olsa: yuklash paytida bir marta o'zi qayta ochiladi, keyin tugma chiqadi
const qaytaOch=()=>{try{save()}catch{}location.reload()};let grYoq=0;
const grUzildi=()=>{if(grYoq)return;grYoq=1;if(window.__tayyor){oyna('Grafika to‘xtab qoldi','Telefon grafika xotirasini bo‘shatdi. Yutuqlaringiz saqlangan.',[['Qayta ochish',qaytaOch,'anor']]);return}let n=0;try{n=+sessionStorage.getItem('toshkent_gr')||0;sessionStorage.setItem('toshkent_gr',n+1)}catch{n=1}if(!n){$('yukt').textContent='Grafika to‘xtab qoldi, qayta ochilmoqda';setTimeout(qaytaOch,300);return}grXato()};cv.addEventListener('webglcontextlost',e=>{e.preventDefault();grUzildi()});
const grXato=()=>{$('yukt').textContent='Telefon grafikasi to‘xtab qoldi. Boshqa ilovalarni yopib, qayta urinib ko‘ring.';if($('grq'))return;const b=document.createElement('button');b.id='grq';b.className='anor';b.textContent='Qayta urinish';b.style.marginTop='16px';b.onclick=qaytaOch;$('yuk').append(b)};
window.claude?.hot?.snapshot?.(()=>({sv,play}));
const ochil=async d=>{ // yuklash: fayllar parallel keladi, foiz haqiqiy
 if(d?.sv)sv={...def(),...d.sv};const nafas=()=>new Promise(q=>setTimeout(q,0));let f1=0,f2=0;const chiz=s=>{$('yukf').style.width=round((f1*.55+f2*.45)*100)+'%';if(s&&!grYoq)$('yukt').textContent=s},jami=36+BIRINCHI.length;let n=0;const qadam=async s=>{n++;f2=min(1,n/jami);chiz(s);await nafas()};
 try{chiz('Foto-teksturalar yuklanmoqda');atlas();const tx=teksturalar(16,v=>{f1=v;chiz()}),od=odamYukla(),dx=daraxtYukla(),xr=xarYukla(),mx=Promise.all(BIRINCHI.map(n=>yukla(n).then(()=>qadam())));await Promise.all([dx,xr,haykalYukla(),nuqtaYukla()]);OT=otlar();BUTA=butalar();GUL=gullar();
 M.nur=(()=>{const g=new Geo();g.lathe(0,0,0,[[1,0],[1,1]],32,0xffffff,0);return g.done()})();M.qovun=(()=>{const g=new Geo();g.lathe(0,0,0,[[0,0],[.13,.03],[.2,.14],[.205,.24],[.15,.37],[.03,.44]],16,0xb8963a,0,.05);return g.done()})();M.koshin=(()=>{const g=new Geo();for(const s of[-1,1])g.poly([...Array(16)].map((_,k)=>{const a=k/16*2*PI,r=k%2?.52:.75;return[sin(a)*r,1+cos(a)*r,s*.07]}),0x2f8f9c,44,[0,0,s]);g.box(0,.72,0,.55,.55,.18,0xc9a24a,33);return g.done()})();M.charx=(()=>{const g=new Geo();charx(g);return g.done()})();
 M.yer=(()=>{const g=new Geo(),K=9500;g.poly([[-K,-.06,K],[K,-.06,K],[K,-.06,-K],[-K,-.06,-K]],0xffffff,8,[0,1,0]);return g.done()})();xarTeks();await qadam('Toshkent ko‘chalari chizilmoqda');binoTayyor();await qadam();poiTayyor();nuqtaTay();uchTayyor();tashqari();koshinlar();await qadam('Binolar qurilmoqda');spawn();cam.x=JOY[0].x-30;cam.z=JOY[0].z;for(let k=0;k<30;k++){oqim(60);await qadam()}
 const LN=gl.getExtension('KHR_parallel_shader_compile');if(LN)for(let k=0;k<200&&!Object.values(D_).every(D=>gl.getProgramParameter(D.p,LN.COMPLETION_STATUS_KHR));k++)await new Promise(q=>setTimeout(q,40));await Promise.all([tx,od,mx]);for(const k in D_)tayyor(D_[k]);cur=null;modBosh=1}
 catch(x){if(grYoq||gl.isContextLost())grUzildi();/* tinglovchi ulanishidan oldin uzilgan bo'lishi ham mumkin */else $('yukt').textContent='Yuklashda xato: '+String(x.message||x).slice(0,160);throw x}
 oqim(1e9,1);spawn();cam.x=JOY[0].x-30;cam.z=JOY[0].z;kamera(.016);jonli(cam.x,cam.z);if(!window.__stop)await olchov();gl.getError();$('yuk').hidden=true;$('bosh').hidden=false;requestAnimationFrame(frame);window.__tayyor=1;try{sessionStorage.removeItem('toshkent_gr')}catch{}musOch();imTikla().then(fonYukla);if(d?.play)boshlash()};
window.claude?.hot?.ready?window.claude.hot.ready(ochil):ochil(window.claude?.hot?.data);
