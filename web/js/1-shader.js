// GLSL manbalari
const G_KADR = `
layout(std140) uniform K{mat4 VP;mat4 L0;mat4 L1;vec4 cam;vec4 sun;vec4 sunC;vec4 amb;vec4 osm;vec4 hor;vec4 hl;vec4 mx;vec4 my;vec4 zam;vec4 org;vec4 yc;vec4 ko;vec4 k1;vec4 k2;};
// cam.w vaqt; sun.w tun; sunC.w ho'l yer; amb.w yomg'ir; osm: quyosh qatori, azimut cos/sin, bulut; hor.w tuman; hl: fara x,z,yo'nalish; mx: fara, svetofor fazasi, ekspozitsiya, osmon kuchi; my: oy, bulut burilishi; zam: yerdan qaytgan nur, w past quyosh; org: suzuvchi koordinata boshi (xy) va chiroqlar xaritasining markazi (zw)
`;
const G_SHOV = `
uniform sampler2D uNo; // r: oq shovqin (512), g: fraktal shovqin (32 birlik)
float h1(vec2 p){p=mod(p,vec2(1024.));vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return texture(uNo,(i+f+.5)/512.).r;}
float fb(vec2 p){return texture(uNo,p/32.).g;}
float ign(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
`;
const G_OSMON = `
uniform highp sampler2D uOs; // atmosfera jadvali: balandlik x azimut x quyosh balandligi
vec3 atm(vec3 d){float e=max(d.y,0.),v=sqrt(asin(min(e,1.))*.63662);vec2 h=d.xz/max(length(d.xz),1e-4);float a=acos(clamp(dot(h,osm.yz),-1.,1.))*.31831;float i=min(floor(osm.x),22.),f=osm.x-i;
 vec2 X=vec2((.5+a*23.)/24.,(.5+v*47.)/48.);vec3 c=mix(texture(uOs,vec2((i+X.x)/24.,X.y)).rgb,texture(uOs,vec2((i+1.+X.x)/24.,X.y)).rgb,f)*mx.w;
 c+=sun.w*(vec3(.0030,.0046,.0112)+vec3(.0135,.0088,.0052)*exp(-e*6.5));float l=dot(c,vec3(.3,.5,.2));return mix(c,vec3(.93,.97,1.03)*(l*.55+.45*dot(amb.rgb,vec3(.4))),osm.w*.85);}
vec3 osmon(vec3 d){vec3 c=atm(vec3(d.x,abs(d.y),d.z));return d.y<0.?mix(c,zam.rgb*.8,clamp(-d.y*6.,0.,1.)):c;}
`;
const G_CHIQ = `
#ifdef KUB
vec3 yoz(vec3 c){return min(c,vec3(40.));}
#else
vec3 yoz(vec3 c){c=max(c,vec3(0.));return sqrt(c/(1.+max(c.r,max(c.g,c.b))));}
#endif
`;
const G_OCHIQ = `
vec3 oq(sampler2D t,vec2 u){vec3 e=texture(t,u).rgb;e*=e;return e/max(1.-max(e.r,max(e.g,e.b)),.012);}
`;
// asosiy geometriya: shahar va mashinalar
const VS_ASOS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in vec2 aU;layout(location=6) in vec4 aJ;layout(location=7) in vec4 aK; // aJ: nusxa joyi x,z va sin,cos; aK: rang ko'paytmasi, urug'
${G_KADR}
uniform mat4 uM;uniform vec4 uW;uniform vec4 uD;uniform vec4 uRu;uniform vec2 uRt;uniform vec4 uZa; // uZa: ezilish (old, orqa, chap, o'ng); uW: g'ildirak zf,zr,r,burchak; uD: rul, bosh engashishi, yon og'ish, 1=mashina
out vec3 vP,vN,vL;out vec4 vC;out vec2 vU;out float vZ;flat out float vM;flat out vec3 vQ;
void main(){vZ=0.;vec3 p=aP,n=normalize(aN.xyz);float m=aN.w;vL=aP;vQ=n;p.xz=vec2(p.x*aJ.w+p.z*aJ.z,-p.x*aJ.z+p.z*aJ.w)+aJ.xy;n.xz=vec2(n.x*aJ.w+n.z*aJ.z,-n.x*aJ.z+n.z*aJ.w);
 bool gO=abs(m-24.)<.5||abs(m-76.)<.5,gA=abs(m-25.)<.5||abs(m-77.)<.5;
 if(gO||gA){float z=gO?uW.x:uW.y;float c=cos(uW.w),k=sin(uW.w);p.y-=uW.z;p.z-=z;
  p.yz=vec2(c*p.y-k*p.z,k*p.y+c*p.z);n.yz=vec2(c*n.y-k*n.z,k*n.y+c*n.z);
  if(gO){float x=sign(p.x)*.8;c=cos(uD.x);k=sin(uD.x);p.x-=x;p.xz=vec2(c*p.x+k*p.z,-k*p.x+c*p.z);n.xz=vec2(c*n.x+k*n.z,-k*n.x+c*n.z);p.x+=x;}
  p.y+=uW.z;p.z+=z;}
 else if(uD.w>.5){float zj=uZa.x+uZa.y+uZa.z+uZa.w;
  if(zj>.001){vec3 q=aP*vec3(4.1,5.3,3.7);float d=.5+.5*sin(q.x+1.9*sin(q.z*1.3+q.y))*sin(q.y*1.7+1.3*sin(q.x*.9+q.z));float a=uZa.x*smoothstep(uW.x-.45,uW.x+.75,aP.z),b=uZa.y*smoothstep(uW.y+.45,uW.y-.75,aP.z),o=smoothstep(uW.x+.6,uW.x-.2,aP.z)*smoothstep(uW.y-.6,uW.y+.2,aP.z),f=uZa.z*smoothstep(.42,.80,aP.x)*o,h=uZa.w*smoothstep(.42,.80,-aP.x)*o;
   p.z+=(b-a)*(.05+.31*d);p.x+=(h-f)*(.02+.15*d);p.y+=(a+b)*(.13*sin(q.x*1.3+q.z*1.1)-.03)*smoothstep(.35,.8,aP.y);vZ=a+b+f+h;n=normalize(n+vec3(cos(q.x*1.7+q.z),.6*sin(q.y*2.+q.x),cos(q.z*1.9+q.y))*vZ*.60*d);}
  if(m>55.5&&m<56.5){vec3 U=vec3(0.,uRt.y,uRt.x),A=vec3(0.,-uRt.x,uRt.y);float c=cos(uRu.w),k=sin(uRu.w);p-=uRu.xyz;float u=dot(p,U);p=vec3(c*p.x-k*u,0.,0.)+U*(k*p.x+c*u)+A*dot(p,A);p+=uRu.xyz;u=dot(n,U);n=vec3(c*n.x-k*u,0.,0.)+U*(k*n.x+c*u)+A*dot(n,A);}
  float c=cos(uD.y),k=sin(uD.y);p.y-=.45;p.yz=vec2(c*p.y-k*p.z,k*p.y+c*p.z);n.yz=vec2(c*n.y-k*n.z,k*n.y+c*n.z);
  c=cos(uD.z);k=sin(uD.z);p.xy=vec2(c*p.x-k*p.y,k*p.x+c*p.y);n.xy=vec2(c*n.x-k*n.y,k*n.x+c*n.y);p.y+=.45;}
 vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*n;vC=aC;if(aK.a>0.){if(m<2.5||m==4.||m==14.||m==43.||m==45.||m==32.)vC.rgb=min(vC.rgb*aK.rgb*2.,1.);vC.a=.5+.5*aK.a;}vU=aU;vM=m;
#ifdef SOYA
 gl_Position=SOYA*w;
#else
 gl_Position=VP*w;
 if(m>63.5&&m<69.5)gl_Position.z-=(m==65.?9e-7:m==67.?6e-7:3e-7)*gl_Position.w;else if(m>7.5&&m<8.5)gl_Position.z+=4e-6*gl_Position.w;
#endif
}`;
const FS_SOYA = `#version 300 es
precision highp float;in vec3 vL;flat in float vM;uniform vec4 uW,uD;out vec4 o;
void main(){o=vec4(1.);}`;
const G_YORIT = `
uniform highp sampler2DShadow uS0,uS1;uniform samplerCube uEnv;uniform mediump sampler2DArray uTA,uTN;
const vec3 OI[14]=vec3[14](vec3(10.8,10.8,10.8),vec3(7.97,7.31,7.94),vec3(1.307,1.326,1.441),vec3(2.05,2.05,2.05),vec3(7.84,5.21,32.2),vec3(1.976,3.381,6.345),vec3(5.316,4.753,5.385),vec3(1.339,1.378,1.459),vec3(4.794,4.684,4.509),vec3(4.198,4.55,13.33),vec3(7.148,27.,188.),vec3(3.879,3.911,4.312),vec3(4.509,4.572,4.95),vec3(1.));
float sq(float x){return x*x;}
#ifdef KUB
float soyaq(vec3 p,vec3 n){vec4 s=L1*vec4(p+n*.3,1.);vec3 q=s.xyz*.5+.5;if(max(abs(s.x),abs(s.y))>.98)return 1.;return texture(uS1,vec3(q.xy,q.z-.0012));}
#else
float pcf(highp sampler2DShadow t,vec3 q){ // 5x5 silliq filtr, 9 namuna
 const float S=2048.;vec2 uv=q.xy*S,b=floor(uv+.5),k=uv+.5-b;b=(b-.5)/S;vec2 w0=4.-3.*k,w1=vec2(7.),w2=1.+3.*k,o0=((3.-2.*k)/w0-2.)/S,o1=((3.+k)/w1)/S,o2=(k/w2+2.)/S;float z=q.z;
 return (w0.x*(w0.y*texture(t,vec3(b+o0,z))+w1.y*texture(t,vec3(b+vec2(o0.x,o1.y),z))+w2.y*texture(t,vec3(b+vec2(o0.x,o2.y),z)))
 +w1.x*(w0.y*texture(t,vec3(b+vec2(o1.x,o0.y),z))+w1.y*texture(t,vec3(b+o1,z))+w2.y*texture(t,vec3(b+vec2(o1.x,o2.y),z)))
 +w2.x*(w0.y*texture(t,vec3(b+vec2(o2.x,o0.y),z))+w1.y*texture(t,vec3(b+vec2(o2.x,o1.y),z))+w2.y*texture(t,vec3(b+o2,z))))/144.;}
float soyaq(vec3 p,vec3 n){float k=1.-clamp(dot(n,sun.xyz),0.,1.);vec3 a=(L0*vec4(p+n*(.015+.05*k),1.)).xyz;float e=max(abs(a.x),abs(a.y));float far=1.;
 if(e>.86){vec3 b=(L1*vec4(p+n*(.10+.25*k),1.)).xyz;float f=max(abs(b.x),abs(b.y));if(f<.99){vec3 q=b*.5+.5;q.z-=.0005;far=mix(pcf(uS1,q),1.,smoothstep(.88,.98,f));}}
 if(e<.98){vec3 q=a*.5+.5;q.z-=.0003;return mix(pcf(uS0,q),far,smoothstep(.86,.97,e));}return far;}
#endif
uniform sampler2D uLm; // ko'cha chiroqlari yoritgan joylar, 512 m
vec3 mahalliy(vec3 p,vec3 n){ // ko'cha chiroqlari va o'yinchi farasi
 vec3 L=vec3(0.);if(sun.w<.02)return L;vec2 lu=(p.xz-org.zw)/512.;if(max(abs(lu.x),abs(lu.y))<.497){float l=texture(uLm,lu+.5).r*2.;L+=vec3(1.,.70,.40)*l*.98*exp(-max(p.y-5.,0.)*.35)*(.35+.65*max(n.y,0.)+.35*(1.-abs(n.y)));}
 vec3 q=p-vec3(hl.x,.7,hl.y);float d=length(q)+.01;q/=d;float c=dot(q,vec3(hl.z,-.035,hl.w));vec2 s=vec2(dot(q.xz,vec2(hl.w,-hl.z)),q.y+.035);
 float bm=smoothstep(.80,.985,c)*smoothstep(.10,-.015,s.y-.012*s.x)+.05*smoothstep(.6,.95,c);
 L+=vec3(1.,.95,.86)*mx.x*bm*300./(30.+d*d*.34)*clamp(dot(n,-q)*1.4+.34,0.,1.)*exp(-d*.012);
 return L*sun.w;}
vec3 yorit(vec3 al,float ro,float me,vec3 n,vec3 V,float ao,vec3 p,float ext,float cl){ // al: chiziqli albedo; ext: bargdan o'tgan nur; cl: lak qatlami
 float bg=step(me,-.5);me=max(me,0.);vec3 S=sun.xyz;float nl=max(dot(n,S),0.),nv=max(dot(n,V),mix(.02,.35,bg));float sh=nl>0.||ext>0.?soyaq(p,n):0.;
 vec3 F0=mix(vec3(.04),al,me),dc=al*(1.-me);vec3 E=mix(zam.rgb,amb.rgb,.5+.5*n.y)*ao;
 vec3 lk=mahalliy(p,n);vec3 c=dc*(E+sunC.rgb*(nl*sh+ext*sh)+lk*ao);
 vec3 h=normalize(S+V);float nh=max(dot(n,h),0.),a=max(sq(ro),.0025),D=sq(a/(sq(nh)*(a*a-1.)+1.)),G=.25/mix(nl*nv,1.,a*.5+.02);vec3 F=F0+(1.-F0)*pow(1.-max(dot(h,V),0.),5.);
 c+=sunC.rgb*sh*nl*min(D*G,30.)*F*(1.-.65*bg);
#ifndef KUB
 vec3 Rr=reflect(-V,n);vec3 ev=textureLod(uEnv,Rr,ro*6.5).rgb;vec4 r=ro*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(r.x*r.x,exp2(-9.28*nv))*r.x+r.y;vec2 AB=vec2(-1.04,1.04)*a4+r.zw;
 float so=clamp(sq(nv+ao)-1.+ao,0.,1.);c+=ev*(F0*AB.x+AB.y)*so*(1.-.45*bg);
 if(cl>0.){float f=(.04+.96*pow(1.-nv,5.))*cl;c=c*(1.-min(f,1.))+textureLod(uEnv,Rr,.3).rgb*f*mix(so,1.,.4)+sunC.rgb*sh*min(pow(nh,1200.)*40.,40.)*f*2.;}
#endif
 return c;}
vec3 tuman(vec3 c,vec3 p){vec3 d=p-cam.xyz;float l=length(d);d/=l;float f=1.-exp(-pow(l*hor.w,1.2));return mix(c,atm(vec3(d.x,abs(d.y)*.5+.012,d.z))*vec3(.98,.99,1.)*.92,f);}
`;
// ochiladigan eshik sohasi va uchish texnikasi oynalari
const G_ESH = `
uniform vec4 uEs,uEq;uniform float uEr; // uEs: z0,z1,y0,y1; uEq: 1 eshiksiz kuzov / 2 faqat eshik, oyna osti balandligi, ichki chegara x, qiyalik; uEr: old ustun qiyaligi
bool esh(vec3 p){float u=max(p.y-uEq.y,0.);return p.x>uEq.z-u*uEq.w&&p.z>uEs.x&&p.z<uEs.y-u*uEr&&p.y>uEs.z&&p.y<uEs.w;}
float rq(vec2 p,vec4 r,float k){vec2 d=abs(p-(r.xy+r.zw)*.5)-(r.zw-r.xy)*.5+k;return length(max(d,0.))+min(max(d.x,d.y),0.)-k;}
float oynaU(vec3 p,float t){float x=abs(p.x),a,b,c; // musbat: oyna ichida
 if(t<2.5){float s=(p.y-1.5)*.35;a=max(max(1.18-s-p.z,max(1.00-p.y,p.y-2.12)),.028-x);b=max(rq(vec2(p.z+s*clamp(p.z,0.,1.),p.y),vec4(-.18,1.42,1.00,2.06),.11),.45-x);c=max(rq(p.zy,vec4(-1.02,1.46,-.40,2.02),.11),.35-x);}
 else{a=max(max(max(.23-p.z,p.z-1.03),1.86-p.y),.016-x);b=max(rq(p.zy,vec4(-.50,1.62,.11,2.15),.08),.30-x);c=max(rq(p.zy,vec4(-1.34,1.64,-.66,2.09),.10),.25-x);}
 return -min(a,min(b,c));}
`;
const FS_ASOS = `#version 300 es
precision highp float;precision highp int;
in vec3 vP,vN,vL;in vec4 vC;in vec2 vU;in float vZ;flat in float vM;flat in vec3 vQ;out vec4 o;
${G_KADR}${G_SHOV}${G_OSMON}${G_CHIQ}${G_YORIT}${G_ESH}
uniform sampler2D uXa,uYa,uYu; // shahar surati; yer turi: yaqin va o'rta (maysa, asfalt, tuproq)
vec3 yerW(vec2 q){vec2 a=(q-yc.xy)/614.4,b=(q-yc.zw)/3072.;vec3 u=texture(uYu,b+.5).rgb,v=texture(uYa,a+.5).rgb;return mix(u,v,smoothstep(.495,.46,max(abs(a.x),abs(a.y))));}
uniform vec3 uTint,uYor; // uYor: mashhur binolarning tungi yoritilishi
uniform vec4 uLi;uniform float uIG,uRq;uniform vec4 uW,uD,uZa;uniform sampler2D uAt,uYz;
#ifndef KUB
uniform sampler2D uIm;
#endif
// uLi: tormoz, orqa yurish, burilish (1 chap, 2 o'ng, 3 ikkalasi), fara kuchi; uIm: yuklangan model rasmlari
float mig(float x,float t){return step(.5,fract(t*1.35))*(x>0.?step(.5,mod(uLi.z,2.)):step(1.5,uLi.z));}
 // uYz: haqiqiy bino nomlari
mat3 tbn(vec3 N,vec3 p,vec2 u){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(u),d=dFdy(u);vec3 x=cross(b,N),y=cross(N,a);vec3 T=x*c.x+y*d.x,B=x*c.y+y*d.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));return mat3(T*m,B*m,N);}
vec3 al,n;float ro,me,ao;
void qop(int L,vec2 u,float k,mat3 T,float ti){vec3 a=texture(uTA,vec3(u,float(L))).rgb;al=mix(a,al*min(a*OI[L],vec3(2.4)),ti);vec3 b=texture(uTN,vec3(u,float(L))).rgb;ro=clamp(b.b,.05,1.);
#ifndef KUB
 vec2 t=b.rg*2.-1.;n=normalize(T*vec3(t.x*k,-t.y*k,1.));
#endif
}
float ic(vec2 f,vec4 r,vec2 w){vec2 a=smoothstep(r.xy-w,r.xy+w,f)-smoothstep(r.zw-w,r.zw+w,f);return clamp(a.x*a.y,0.,1.);} // yumshoq to'rtburchak
vec3 xona(vec2 f,vec2 k,vec3 d,float dep,float on,vec3 lam){ // xona ichi: nurni quti devorlari bilan kesish
 vec3 p=vec3(f,0.);vec3 q=vec3((d.x>0.?1.-p.x:-p.x)/(abs(d.x)<1e-3?1e-3*sign(d.x+1e-6):d.x),(d.y>0.?1.-p.y:-p.y)/(abs(d.y)<1e-3?1e-3*sign(d.y+1e-6):d.y),dep/max(d.z,1e-3));
 float t=min(min(q.x,q.y),q.z);vec3 h=p+d*t;float s=h1(k+3.);vec3 w=mix(vec3(.62,.56,.47),mix(vec3(.5,.56,.55),vec3(.66,.6,.55),h1(k+9.)),s);vec3 c;
 if(t==q.y){c=d.y>0.?vec3(.75):vec3(.3,.2,.13);if(d.y>0.)c+=on*lam*4.*smoothstep(.16,.1,length(vec2(h.x-.5,h.z/dep-.5)));}
 else if(t==q.z){c=w;float r=h1(k+17.);if(r>.35&&h.y<.42&&abs(h.x-.5)<.36)c=mix(vec3(.2,.15,.11),vec3(.36,.3,.26),h1(k+5.));if(r>.6&&abs(h.y-.62)<.1&&abs(h.x-.4)<.13)c=vec3(.12,.2,.24)*(.5+h1(floor(h.xy*24.)));}
 else c=w*.8;
 float dn=exp(-h.z*1.6);return c*(on*lam*(.9-.35*h.z/dep)*.5+(amb.rgb*.35+zam.rgb*.35)*dn*.55);}
void main(){int m=int(vM+.5);if(uEq.x>.5){bool q=uEq.x>2.5?abs(fract(vC.a*2.)-.5)<.2:m!=24&&m!=25&&m!=76&&m!=77&&esh(vL)&&(uD.w>.5||m==29&&vU.x>1.5);if(mod(uEq.x,2.)>.5?q:!q)discard;}n=normalize(vN);vec3 N=n;vec3 V=cam.xyz-vP;float dist=length(V);V/=dist;
 if(vM>7.5&&vM<8.5){ivec2 c=ivec2(floor((vP.xz-ko.xy)/128.));if(c.x>=0&&c.y>=0&&c.x<7&&c.y<7){float r=c.y<4?k1[c.y]:k2[c.y-4];if((int(r+.5)>>c.x&1)==1)discard;}} // yaqin bo'lak ostida uzoq yer chizilmaydi (suv o'zani ko'rinsin)
 bool car=uD.w>.5;float urug=floor((vC.a-.5)*126.+.5);bool uzq=dist>210.;
 al=mix(uTint,vC.rgb,step(.45,vC.a));al*=al*(al*.305+.682)+.0125;ro=.75;float mk=fb(vP.xz*0.048);me=0.;ao=1.;float ext=0.,cl=0.;vec3 e=vec3(0.);float tun=sun.w,vaqt=cam.w;bool dev=abs(N.y)<.5;
 vec2 pu=abs(N.y)>.7?vP.xz:vec2(dot(vL.xz,vec2(-vQ.z,vQ.x))/max(length(vQ.xz),.01),vL.y);
 // haqiqiy shahar yeri: yo'l, bordyur, yo'lka, maysa va hovli bitta to'rda
 bool yol=m==64,yer=m==66||m==67,tup=false;float yd=vU.x,bor=0.,arq=0.;
 if(yer){vec2 q=vP.xz;float nz=(fb(q*0.304)-.5)*.5;if(m==67){m=vC.r>.5?7:22;}else{float sw=vU.y;bor=(1.-smoothstep(.15,.15+fwidth(yd),yd))*step(1.4,sw);
   float se=sw>7.1?4.4:sw>6.2?3.8:sw>4.?2.8:0.;arq=se>0.?(1.-smoothstep(.20,.26,abs(yd-1.47)))*step(vP.y,.9):0.;
   if(bor>.5)m=14;else if(yd<se+.18)m=yd>se||yd<.30||abs(yd-1.47)<.40?14:7;else if(yd<sw)m=18;else{vec3 yw=yerW(q);float a=yw.r+nz*.7*smoothstep(1.02,.8,yw.r),b=yw.b+(fb(q*0.176+7.)-.5)*.4*step(.04,yw.b)*step(yw.b,.96),c=yw.g,d=1.-yw.r-yw.g-yw.b;m=a>max(b,max(c,d))?7:b>max(c,d)?21:c>d?22:18;tup=m==21;}if(vP.y<-.05&&yd>.02){m=14;arq=0.;}if(m==14)al=vec3(.36,.35,.33);}}
 mat3 T=mat3(1.);bool st=m<9||yol||m==14||(m>15&&m<23)||m==26||(m>=30&&m<=33)||m==43||m==44||m==45;
#ifndef KUB
 if(st||m==1||m==2)T=tbn(N,vP,pu);
#endif
 float hol=sunC.w*smoothstep(.5,.95,N.y);
 if(m==0){if(car){ro=.5;}else{qop(3,pu*.42,1.,T,1.);al*=.80+.40*fb(pu*.35);if(dev)al*=mix(vec3(.62,.58,.52),vec3(1.),smoothstep(0.,1.3,vP.y+.5*fb(vec2(pu.x*3.,1.))));}}
 else if(m==1||m==26){ // turar-joy va mehmonxona fasadi
  vec2 cs=m==1?vec2(3.2,3.1):vec2(1.75,3.1);vec2 g=vU,f=fract(g),k=floor(g),w=max(fwidth(g),vec2(.001));float bino=floor(dot(vC.rgb,vec3(91.,57.,33.)))+urug*17.;vec2 k0=k;k+=bino;
  qop(2,pu*.62,1.2,T,1.);vec3 wl=al;float sz=fb(vec2(pu.x*1.9,pu.y*.10+k.x)),qk=smoothstep(.30,.0,f.y)*.0;al*=.72+.50*fb(pu*.16+3.);al=mix(al,al*vec3(.60,.55,.48),smoothstep(.50,.78,sz)*.75);al*=mix(vec3(.62,.58,.53),vec3(1.),smoothstep(0.,2.6,vP.y+fb(pu*.8)));{vec2 pn=vec2(m==1?abs(fract(g.x/3.)-.5)*3.:9.,min(f.y,1.-f.y));vec2 je=1.-smoothstep(vec2(.004),vec2(.010)+w,pn*vec2(1.,1.));je.x=1.-smoothstep(.004,.010+w.x,1.5-pn.x);float j_=max(m==1?je.x:0.,je.y);al*=1.-.55*j_;ao*=1.-.3*j_;}
  if(dev){vec4 r=m==1?(mod(k0.x,3.)==1.?vec4(.12,.05,.88,.84):vec4(.2,.27,.8,.82)):vec4(.13,.1,.87,.9);float de=m==1?.16:.42;
#ifdef KUB
   float i=ic(f,r,w);float on=step(.6,h1(k+2.))*tun;al=mix(al,vec3(.04),i);ro=mix(ro,.2,i);e+=i*on*vec3(1.,.66,.34)*.5;
#else
   if(uzq){float i=ic(f,r,w);float on=step(.58,h1(k+2.))*tun,pr=step(.62,h1(k+12.));vec3 lam=mix(vec3(1.,.62,.3),vec3(.9,.92,1.),step(.78,h1(k+4.)))*(.35+.5*h1(k+8.));al=mix(al,mix(vec3(.02,.024,.028),vec3(.30,.27,.22),pr*.55),i);ro=mix(ro,.12,i);cl=i*.9*(1.-pr*.6);e+=i*on*lam*.42;}else{
   vec3 d=vec3(dot(-V,T[0]),-V.y,dot(-V,-N));d.z=max(d.z,.03);vec2 f2=f+d.xy/cs/d.z*de;float i=ic(f,r,w),j=ic(f2,r,w);
   if(m==26){vec2 q=abs(f-.5)*vec2(1.,1.15);float s=max(max(q.x,q.y),(q.x+q.y)*.72);i*=1.-smoothstep(.40-w.x,.40+w.x,s);vec2 q2=abs(f2-.5)*vec2(1.,1.15);j*=1.-smoothstep(.40-w.x,.40+w.x,max(max(q2.x,q2.y),(q2.x+q2.y)*.72));}
   vec3 sT=vec3(dot(sun.xyz,T[0]),sun.y,dot(sun.xyz,N));vec2 f3=f2+sT.xy/cs/max(sT.z,.05)*de;float sg=sT.z>.02?ic(f3,r,vec2(.01)+w*.5):0.;
   float shs=i*j;float fr=shs*(1.-ic(f2,r+vec4(.028,.028,-.028,-.028),w))+shs*(1.-smoothstep(.008,.014+w.x,abs(f2.x-mix(r.x,r.z,h1(k+31.)>.5?.36:.62))));fr=clamp(fr,0.,1.);
   vec3 rv=wl*.62;al=mix(al,rv,i*(1.-j));ao*=mix(1.,.55,i*(1.-j));
   float on=step(.58,h1(k+2.))*step(.02,tun);vec3 lam=mix(vec3(1.,.62,.3),vec3(.9,.92,1.),step(.78,h1(k+4.)))*(.35+.5*h1(k+8.));
   vec2 rf=(f2-r.xy)/(r.zw-r.xy);vec3 in_=xona(clamp(rf,0.,1.),k,normalize(vec3(d.xy/cs/(r.zw-r.xy),d.z/3.)),1.4,on*tun,lam);
   float pd=h1(k+12.),pw=.12+.38*h1(k+6.);float pr=step(.3,pd)*(step(rf.x,pw)+step(1.-pw,rf.x)*step(.5,pd));vec3 pc=mix(vec3(.62,.56,.46),vec3(.5,.36,.28),h1(k+14.))*(.7+.3*sin(rf.x*70.));
   in_=mix(in_,pc*((amb.rgb+zam.rgb)*.35+sunC.rgb*sg*max(sT.z,0.)*.55+on*tun*lam*.32),clamp(pr,0.,1.));
   float g_=shs*(1.-fr);al=mix(al,vec3(.72),fr);al=mix(al,vec3(0.),g_);ro=mix(ro,.05,g_);ro=mix(ro,.35,fr);n=normalize(mix(n,N+(vec3(h1(k+21.),h1(k+22.),h1(k+23.))-.5)*.014,shs));
   e+=in_*g_*.8;al*=mix(1.,mix(.55,1.,sg),fr);}
#endif
  }}
 else if(m==2){ // shisha fasad
  vec2 g=vU,f=fract(g),k=floor(g),w=max(fwidth(g),vec2(.001));vec3 tn=al;ro=.35;
  if(dev){float bl=ic(f,vec4(.028,.24,.972,.985),w),pn=ic(f,vec4(.028,.0,.972,.225),w);
#ifdef KUB
   al=vec3(.05);ro=.2;e+=bl*step(.6,h1(k))*tun*vec3(1.,.8,.55)*.4;e+=atm(vec3(reflect(-V,n).x,abs(reflect(-V,n).y),reflect(-V,n).z))*.22*bl;
#else
   vec3 d=vec3(dot(-V,T[0]),-V.y,dot(-V,-N));d.z=max(d.z,.03);float on=step(.55,h1(floor(k/vec2(4.,1.))+2.))*step(.02,tun);vec3 lam=mix(vec3(1.,.8,.55),vec3(.85,.93,1.),h1(k+4.))*.7;
   vec3 in_=xona(vec2(fract(g.x/3.),clamp((f.y-.24)/.745,0.,1.)),floor(k/vec2(3.,1.)),normalize(vec3(d.x/4.8,d.y/2.6,d.z/4.)),1.5,on*tun,lam);
   al=mix(vec3(.30,.31,.32),tn*.10,pn);al=mix(al,vec3(0.),bl);me=mix(.8,0.,max(bl,pn));ro=mix(.38,.05,max(bl,pn));e+=in_*bl*.55*mix(vec3(1.),tn*2.2,.6);
   vec3 wb=(vec3(h1(k+21.),h1(k+22.),h1(k+23.))-.5)*.022;n=normalize(N+wb*max(bl,pn));cl=max(bl,pn)*2.6;
#endif
  }}
 else if(m==30){ // do'kon vitrinasi: ichida tokchalar, orolcha, pol va shift chiroqlari (xona nur bilan kesiladi)
  vec2 g=vU,f=fract(g),kk=floor(g)+urug*3.,w=max(fwidth(g),vec2(.001));float tp=floor(vC.r*255./40.);
  float es=step(.5,h1(kk+1.)),fr_=max(max(1.-smoothstep(.007,.007+w.x,abs(f.x-.62)),1.-smoothstep(.007,.007+w.x,abs(f.x-.90)))*step(f.y,.79),(1.-smoothstep(.006,.006+w.y,abs(f.y-.79)))*step(abs(f.x-.76),.147)),ex=1.-es*fr_;
  float shs=ic(f,vec4(.012,.05,.988,.975),w)*smoothstep(.005,.007+w.x,abs(f.x-.5))*ex;
#ifndef KUB
  T=tbn(N,vP,pu);vec3 d=normalize(vec3(dot(-V,T[0]),-V.y,max(dot(-V,-N),.04)));const vec3 X=vec3(4.4,3.05,4.6);vec3 p0=vec3(f.x*X.x,f.y*X.y,0.),iv=1./mix(d,vec3(1e-3),lessThan(abs(d),vec3(1e-3)));
  vec3 t1=(step(0.,d)*X-p0)*iv;float t=min(t1.x,min(t1.y,t1.z));vec3 a0=(vec3(1.15,0.,1.55)-p0)*iv,a1=(vec3(3.25,1.30,2.2)-p0)*iv,mn=min(a0,a1),mx_=max(a0,a1);float tn=max(mn.x,max(mn.y,mn.z)),tf=min(mx_.x,min(mx_.y,mx_.z));bool go=tn<tf&&tn>0.&&tn<t;if(go)t=tn;vec3 h=p0+d*t;
  float yl=mod(tp,2.)*.5,La=18.+floor(tp*.5),lo=log2(max(1.,length(fwidth(vP))*(dist+t)/dist*190.));vec2 q;bool tx=true;vec3 c=vec3(0.);
  if(go){if(tn==mn.y){tx=false;c=vec3(.42,.40,.37);}q=vec2(tn==mn.z?h.x/4.4:h.z/4.4+.2,h.y/3.05*.92+.02);}
  else if(t==t1.y){tx=false;if(d.y>0.){vec2 cq=abs(fract(h.xz/vec2(1.2,1.15))-.5);float lp=step(cq.x,.30)*step(cq.y,.12);c=vec3(.52)+lp*2.6;}else{vec2 cq=abs(fract(h.xz/.6)-.5);c=vec3(.36,.34,.31)*(1.-.35*smoothstep(.485,.495,max(cq.x,cq.y)));vec3 r_=textureLod(uTA,vec3(h.x/4.4,(1.-.12)*.5*.98+yl,La),4.).rgb;c+=r_*.16*(h.z/4.6);}}
  else q=t==t1.z?vec2(h.x/4.4,h.y/3.05):vec2(h.z/4.6*1.045+h1(kk+5.)*.5,h.y/3.05);
  if(tx)c=textureLod(uTA,vec3(q.x,clamp((1.-q.y)*.5,.004,.496)+yl,La),lo).rgb*(go?.82:t==t1.z?1.:.85);
  vec3 lam=tp==2.?vec3(1.,.82,.60):tp==1.?vec3(1.,.92,.80):vec3(.94,.98,1.);float ich=mix(.62,.46,tun);
  e+=c*(lam*ich*(1.-.30*h.z/4.6)+(amb.rgb+zam.rgb)*exp(-h.z*1.1)*.55)*shs;
#endif
  float ts=es*step(abs(f.x-.655),.006)*step(abs(f.y-.36),.10);al=mix(vec3(.12,.125,.13),vec3(0.),shs);me=mix(.6,0.,shs);ro=mix(.36,.04,shs);if(ts>.5){al=vec3(.6);me=1.;ro=.2;e=vec3(0.);}}
 else if(m==3){ // koshin
  vec2 g=(abs(N.y)>.7?vP.xz:vU)/1.1;vec2 w=max(fwidth(g),vec2(.002));vec2 a=abs(fract(g)-.5),b=abs(fract(g+.5)-.5);float s=min(max(a.x,a.y),(a.x+a.y)*.7071),s2=min(max(b.x,b.y),(b.x+b.y)*.7071),x=w.x*.8;
  vec3 q=al*.75;vec3 zar=vec3(.55,.36,.1),kok=vec3(.008,.03,.17),oq=vec3(.66,.63,.55);
  q=mix(q,oq,1.-smoothstep(.17-x,.17+x,s2));q=mix(q,al*.4,1.-smoothstep(.12-x,.12+x,s2));q=mix(q,oq,1.-smoothstep(.315-x,.315+x,s));q=mix(q,kok,1.-smoothstep(.295-x,.295+x,s));q=mix(q,zar,1.-smoothstep(.16-x,.16+x,s));q=mix(q,kok*1.4,1.-smoothstep(.09-x,.09+x,s));
  vec2 tl=fract(g*6.);float zz=ic(tl,vec4(.04,.04,.96,.96),w*6.);al=q*mix(.55,1.,zz)*(.82+.3*h1(floor(g*6.)));ro=.16;ao*=mix(.6,1.,smoothstep(0.,1.6,vP.y));n=normalize(n+(vec3(h1(floor(g*6.)),h1(floor(g*6.)+3.),h1(floor(g*6.)+5.))-.5)*.05);}
 else if(m==4){vec3 tn=al;qop(5,pu*.95,1.1,T,0.);float l=dot(al,vec3(.33));al=mix(al,tn*l*3.1,.62)*(.75+.5*fb(pu*.33));al*=mix(vec3(.62,.58,.52),vec3(1.),smoothstep(0.,1.5,vP.y+.5*fb(pu)));}
 else if(m==5){e=al*mix(1.2,1.9,tun);ro=.4;}
 else if(m==6){vec2 q=vP.xz;float wk=1./(1.+dist*dist*.0022);float a=ns(q*1.3+vaqt*.9),b=ns(q*1.3+vec2(.12,0.)+vaqt*.9),c=ns(q*1.3+vec2(0.,.12)+vaqt*.9),a2=ns(q*4.1-vaqt*1.4),b2=ns(q*4.1-vaqt*1.4+vec2(.2,0.)),c2=ns(q*4.1-vaqt*1.4+vec2(0.,.2));
  n=normalize(vec3(((a-b)*.35+(a2-b2)*.14)*wk,1.,((a-c)*.35+(a2-c2)*.14)*wk));al=vec3(.018,.060,.058);ro=mix(.04,.16,1.-wk);hol=0.;cl=.6;}
 else if(m==7){vec2 q=dev?pu*1.7:vP.xz;vec3 g1=texture(uTA,vec3(q*.46,4.)).rgb,g2=texture(uTA,vec3(mat2(.8,.6,-.6,.8)*q*.21+.3,4.)).rgb;float qr=smoothstep(.46,.70,fb(q*0.208+9.)+.25*(fb(q*1.696)-.5));al=mix(g1,g2,.45)*(.80+.55*mk);al=mix(vec3(dot(al,vec3(.35,.5,.15))),al,.80)*vec3(.84,.83,.80);vec3 d1=texture(uTA,vec3(q*.33,9.)).rgb;al=mix(al,d1*.85,dev?0.:qr*.85);ro=.95;ext=.10;if(dev){al*=vec3(.55,.62,.45)*(.5+.9*fb(pu*3.));ao*=mix(.45,1.,smoothstep(0.,.7,fract(vP.y)));}
#ifndef KUB
  vec2 t=mix(texture(uTN,vec3(q*.46,4.)).rg,texture(uTN,vec3(q*.33,9.)).rg,qr)*2.-1.;n=normalize(T*vec3(t.x*1.3,-t.y*1.3,1.));
#endif
 }
 else if(yol){vec2 q=vP.xz;float a=-yd,hw=vU.y; // asfalt: g'ildirak izlari, yamoq, yoriq, chetdagi chang
   vec2 q2=mat2(.8,.6,-.6,.8)*q*.63+.37;float ar=smoothstep(.38,.62,fb(q*0.304+5.));vec3 a1=texture(uTA,vec3(q*.83,0.)).rgb,a2=texture(uTA,vec3(q2,0.)).rgb;vec3 y=sqrt(texture(uTA,vec3(q/20.,13.)).rgb);
   al=mix(a1,a2,ar)*(.80+.55*mk)*vec3(1.10,1.07,1.02);ro=.86;
#ifndef KUB
   vec3 t1=texture(uTN,vec3(q*.83,0.)).rgb,t2=texture(uTN,vec3(q2,0.)).rgb;t1=mix(t1,t2,ar);ro=t1.b;vec2 t=t1.rg*2.-1.;n=normalize(T*vec3(t.x*.55,-t.y*.55,1.));
#endif
   float kat=smoothstep(2.6,3.6,hw),es=1.-kat;al=mix(al,al*.62,y.g*mix(.95,.6,kat));al*=1.-.35*y.b;
   float lp=abs(fract((a-.35)/3.4)-.5)*3.4;al*=1.+kat*(.05-.13*smoothstep(.55,.0,abs(lp-.85))-.22*smoothstep(.35,.0,lp)*ns(vec2(q.x*.3,q.y*.3))*.6);
   al*=1.-mix(.85,.62,kat)*y.r;ro=mix(ro,.95,y.r);
   float cg=smoothstep(mix(1.0,1.5,kat),.05,a+.9*(fb(q*0.896)-.5));al=mix(al,vec3(.20,.165,.125)*(.7+.6*fb(q*2.304)),cg*mix(.75,.50,kat));ro=mix(ro,.92,cg);if(a<.28&&kat>.5)ao*=.74;
   vec2 kq=mod(q,vec2(23.,31.))-11.;float lk=length(kq);if(kat>.5&&lk<.6&&a>.8&&dist<60.){float lw=fwidth(lk);float ic_=1.-smoothstep(.34,.34+lw,lk);vec2 gr=abs(fract(kq*11.)-.5);al=mix(al,vec3(.07,.062,.055)*(.6+.8*smoothstep(.2,.3,max(gr.x,gr.y))),ic_);ro=mix(ro,.5,ic_);}
 }
 else if(m==65){vec2 q=vP.xz;al=mix(vC.rgb,vec3(.10,.10,.095),smoothstep(.40,.62,fb(q*1.904)+.10*fb(q*0.304)-.02)*.72)*(.72+.5*fb(q*0.704));ro=.6;}
 else if(m==8){vec2 q=vP.xz,wa=q+org.xy;vec4 x=texture(uXa,wa/40960.+.5);float ek=smoothstep(.42,.58,fb(q*0.016+4.));vec3 g1=texture(uTA,vec3(q*.23,9.)).rgb,g2=texture(uTA,vec3(q*.31,4.)).rgb;al=mix(g1,g2,ek*.55+x.b*.45)*(.65+.8*fb(q*0.032));ro=.95;
   float tm=fb(q*0.128+3.);vec3 tom=mix(mix(vec3(.17,.11,.085),vec3(.24,.23,.215),smoothstep(.40,.52,tm)),vec3(.055,.085,.03),smoothstep(.50,.60,fb(q*0.08+9.)));{vec2 ob=abs(q-yc.zw)/3072.;float f3=smoothstep(.49,.40,max(ob.x,ob.y));vec3 yw=yerW(q);float pl=clamp(1.-yw.r-yw.g-yw.b,0.,1.);vec3 qo=yw.r*mix(g2*.9,g1,ek*.4)*vec3(.95,1.,.9)+yw.b*g1*vec3(1.05,.95,.85)+yw.g*vec3(.085,.083,.08)+pl*vec3(.27,.26,.24);al=mix(al,qo*(.70+.6*fb(q*0.128)),f3);}al=mix(al,tom*(.6+.8*fb(q*0.304)),x.g*smoothstep(1000.,1700.,dist));al=mix(al,vec3(.075,.074,.072),x.r*.75*smoothstep(150.,500.,dist));
   e+=vec3(1.,.60,.24)*tun*(x.r*x.r*.62+x.g*.014*step(.55,h1(floor(wa/9.)))*4.)*smoothstep(200.,700.,dist);}
 else if(m==9){al=vec3(.01);ro=.05;cl=1.5;if(vU.x>2.){float q=vU.x-2.;e=step(.52,q)*tun*mix(vec3(1.,.64,.32),vec3(.85,.92,1.),step(.93,q))*(.16+.5*fract(q*37.));}}
 else if(m==13){vec2 g=vU*1.6;float k=abs(fract(g.y*.8+g.x*.25)-.5)+abs(fract(g.x*.6)-.5);float q=fract(k*2.5+.06*ns(g*vec2(40.,3.)));al=q<.3?vec3(.34,.012,.05):q<.52?vec3(.52,.27,.035):q<.75?vec3(.012,.09,.16):vec3(.58,.52,.42);al=mix(al,vec3(.34,.2,.17),smoothstep(.12,.4,fwidth(g.x)+fwidth(g.y)));ro=.7;ext=.15;}
 else if(m==15){float h=vL.y+34.*fb(vL.xz*.03);vec3 q=normalize(N+(vec3(ns(vL.xz*.05),.5,ns(vL.zx*.05+9.))-.5)*.7);al=mix(vec3(.10,.09,.075),vec3(.7,.74,.8),smoothstep(90.,165.,h+q.y*40.))*(.7+.5*fb(vL.xz*.07));vec3 c=al*(amb.rgb*.6+zam.rgb*.4+sunC.rgb*max(dot(q,sun.xyz),0.));vec3 d=normalize(vP-cam.xyz);o=vec4(yoz(mix(c,atm(vec3(d.x,.03,d.z)),.80)),1.);return;}
 else if(m==16){float s=fract((vL.x+vL.z)*3.);al=s<.35?vec3(.012,.03,.16):s<.5?vec3(.4,.03,.04):vec3(.012,.12,.1);}
 else if(m==18){vec2 q=vP.xz;qop(1,q*.88,1.1,T,0.);float zn=smoothstep(.52,.56,fb(q*0.048+2.));al*=mix(vec3(1.75,1.68,1.55),vec3(1.95,1.50,1.22),zn*.55)*(.72+.6*fb(q*0.24));al=mix(al,vec3(.24,.205,.16),smoothstep(.58,.80,fb(q*0.512+7.))*.5);ro=mix(ro,.85,.4);}
 else if(m==12){vec2 q=pu*vec2(260.,260.);float d2=smoothstep(.6,.0,fwidth(q.x)*.5);al*=(.86+.28*fb(pu*1.3+vP.y))*(1.-.22*d2*(.5+.5*sin(q.x)*sin(q.y)));ro=.88;ext=.10;} // mato
 else if(m==17){ro=.34;cl=.35;al*=.78+.44*fb(vP.xz*4.992+vP.y*7.);ao*=.72+.28*smoothstep(-.3,.7,n.y);} // meva, silliq plastik
 else if(m==19){vec3 q=vP*vec3(2.3,.9,2.3);float pt=fb(q.xz*1.1+q.y*.8),ch=fb(vec2(vP.x*3.+vP.z*2.,vP.y*.35)),mz=ns(vP.xz*70.+vP.y*55.);al=vec3(.215,.135,.062)*(.62+.6*pt);float pa=clamp(smoothstep(.50,.78,ch)*.55+smoothstep(.1,-.6,N.y)*.35,0.,.75);al=mix(al,vec3(.085,.150,.115),pa);me=.85-.55*pa;ro=mix(.34,.70,pa)+.10*mz;n=normalize(n+(vec3(mz,ns(vP.zy*60.),ns(vP.xy*64.))-.5)*.10);}
 else if(m==14||m==43){qop(2,pu*.70,1.2,T,1.);float oqm=fb(vec2(pu.x*1.7,pu.y*.10));al*=.76+.46*fb(pu*.21+1.);al=mix(al,al*vec3(.66,.60,.52),smoothstep(.52,.80,oqm)*.7);if(dev){float ng=smoothstep(1.0,0.,vP.y+.9*(fb(vec2(pu.x*1.1,3.))-.35));al=mix(al,al*vec3(.52,.46,.40),ng*.85);}}
 else if(m==31){qop(10,pu.yx*.75,.8,T,.55);al*=1.25;ro=max(ro,.5);}
 else if(m==32){qop(8,vec2(pu.x,pu.y)*.62,1.6,T,1.);me=.15;ro=.42;float zg=smoothstep(.56,.74,fb(vP.xz*0.544+vP.y));al*=.62+.50*fb(vP.xz*.176);if(uzq){me=0.;ro=.72;al*=.82;}al=mix(al,vec3(.16,.075,.035),zg*.55);ro=mix(ro,.85,zg);}
 else if(m==20){vec2 q=vP.xz;qop(11,q*.36,1.,T,0.);al*=vec3(1.35,1.3,1.24)*(.8+.42*fb(q*0.192));} // tosh plita
 else if(m==21){vec2 q=vP.xz;vec3 tn=al;qop(12,q*.8,1.2,T,0.);if(!yer)al*=min(tn/.24,vec3(2.3));al*=.9+.3*fb(q*.4);ro=.95;if(tup){float iz=smoothstep(.42,.62,fb(q*.208+2.));al=mix(vec3(dot(al,vec3(.33))),vec3(.20,.155,.11),.62)*mix(vec3(.50,.43,.35),vec3(.80,.70,.58),iz)*1.25;al=mix(al,texture(uTA,vec3(q*.31,4.)).rgb*.8,smoothstep(.60,.72,fb(q*.352+5.))*.6);}} // shag'al, tom usti; tuproq
 else if(m==22){vec2 q=vP.xz;vec3 y=sqrt(texture(uTA,vec3(q/20.+.4,13.)).rgb);qop(0,q*.71,.55,T,0.);al*=vec3(1.30,1.26,1.18)*(.75+.7*mk);al=mix(al,al*.66,y.g*.6);al*=(1.-.7*y.r)*(1.-.35*y.b);} // hovli asfalti
 else if(m==45){ // uzoq bino: fasad fotosurati
  float L=floor(vU.x/100.);vec2 g=vec2(mod(vU.x,100.),1.-vU.y);vec3 t=texture(uTA,vec3(g,14.+L)).rgb;al=t*mix(vec3(1.),al*1.6,.5);vec3 b=texture(uTN,vec3(g,14.+L)).rgb;float oy=smoothstep(.62,.35,b.b);ro=mix(.85,.12,oy);cl=oy*1.4;vec2 kk=floor(g*vec2(12.,14.));e=step(.70,h1(kk+L*7.))*tun*oy*vec3(1.,.70,.38)*.20*step(.3,oy);if(!dev){al=vec3(.2);cl=0.;e=vec3(0.);}}
 else if(m==23){ // oynalangan balkon: oq rom, ichida parda
  vec2 u=vec2(vU.x,mod(vP.y-.2,3.1));float wx=fwidth(u.x)+.001,wy=fwidth(vP.y)+.001,fx=abs(fract(u.x/.66+.5)-.5)*.66;float fr=max(1.-smoothstep(.026,.026+wx,fx),1.-smoothstep(.028,.028+wy,min(abs(u.y-1.04),min(abs(u.y-1.50),abs(u.y-2.66)))));if(!dev)fr=1.;
  vec2 kk=vec2(floor(u.x/.66),floor((vP.y-.2)/3.1))+floor(vL.xz/7.)*13.+urug*5.;float pr=step(.42,h1(kk+3.)),on=step(.62,h1(vec2(kk.y,floor(vL.x/7.)*3.+floor(vL.z/7.)+urug)))*tun;vec3 pc=mix(vec3(.62,.58,.50),vec3(.46,.38,.33),h1(kk+7.))*(.78+.22*sin(u.x*62.));vec3 in_=mix(vec3(.10,.095,.09)*(.6+.6*u.y/3.),pc,pr);
  al=mix(vec3(0.),vec3(.66,.66,.64),fr);ro=mix(.05,.45,fr);cl=(1.-fr)*.8;e+=in_*((amb.rgb+zam.rgb)*.50+on*vec3(1.,.70,.40)*.38)*(1.-fr);}
 else if(m==33){me=.75;ro=.36;al*=.85+.2*fb(pu*3.);}
 else if(m==44){qop(7,pu*.45,.4,T,1.);ro=.16;cl=.55;}
 else if(m==34){al*=.4;ro=.82;}
 else if(m==41){ro=.80;float d2=1./(1.+dist*.6);al*=1.+(ns(vL.zy*310.+vL.x*190.)-.5)*.34*d2+(fb(vL.zy*2.+vL.x*3.)-.5)*.12;ao*=.80+.20*smoothstep(-.2,.5,n.y);}
 else if(m==27||m==35||m==42){vec2 g=vec2(vU.x,1.-vU.y);if(m==35)g+=vec2(mod(uRq,6.)*340.,floor(uRq/6.)*74.)/2048.;vec4 t=texture(uAt,g);if(m==27){if(t.a<.45)discard;e=pow(t.rgb,vec3(2.2))*mix(.35,.85,tun);al=pow(t.rgb,vec3(2.2));}else{al=pow(t.rgb,vec3(2.2));ro=.35;if(m==42)e=al*tun*.32;}}
 else if(m==28){vec2 g=vU*.1;vec2 px=floor(g*vec2(64.,56.));float q=ns(px*.05+vec2(vaqt*.4,vaqt*.13)),r=ns(px*.09-vaqt*.31);vec3 c=mix(vec3(.02,.12,.5),vec3(.9,.12,.18),smoothstep(.3,.7,q));c=mix(c,vec3(1.,.55,.08),smoothstep(.55,.8,r));vec2 d=fract(g*vec2(64.,56.))-.5;float dd=mix(1.,smoothstep(.5,.2,length(d)),clamp(1.-dist/40.,0.,1.));e=c*dd*mix(1.5,.75,tun);al=vec3(.02);ro=.3;}
 else if(m==39){float fz=mod(mx.y+(vU.x>.5?12.:0.),24.);float yo=fz<10.?2.:fz<12.?1.:0.;float on=step(abs(vU.y-yo),.4);vec3 c=vU.y<.5?vec3(1.,.04,.02):vU.y<1.5?vec3(1.,.45,.02):vec3(.03,1.,.35);al=c*.08;e=c*on*mix(5.,2.4,tun);ro=.25;}
 else if(m==40||m==75){
#ifndef KUB
  if(m==75){vec3 t=texture(uIm,vU).rgb;al=mix(t*t*(t*.305+.682)+.004,al,smoothstep(.70,.92,min(t.r,min(t.g,t.b))));} // rasmli kuzov: oq joyi bo'yaladi, qolgani rasmdagidek
#endif
  float fl=ns(vL.xz*420.+vL.y*300.);float d2=1./(1.+dist*.25);ro=.36;me=.38;al*=.90+.20*fl*d2+.05;float dirt=smoothstep(.62,.20,vL.y+.25*(fb(vL.zy*2.5)-.5))*(.5+.5*fb(vL.zy*1.1+3.));al=mix(al,vec3(.115,.095,.072),dirt*.42);ro=mix(ro,.8,dirt*.6);me*=1.-dirt*.6;cl=1.-dirt*.75;hol=0.;
   if(vZ>.02){float s=smoothstep(.70,.80,fb(vL.zy*vec2(5.,41.)+vL.x*9.)*.72+fb(vL.zy*4.3+7.)*.28+min(vZ,.9)*.17)*smoothstep(.02,.25,vZ);al=mix(al*(1.-.25*min(vZ,1.)),mix(vec3(.17,.17,.175),vec3(.05,.045,.04),fb(vL.zy*21.)),s*.7);ro=mix(ro,.78,s);cl*=1.-s;me*=1.-s*.7;}}
 else if(m==29){ // uchish texnikasi bo'yog'i: chok, deraza va chiziqlar shu yerda chiziladi
  float tp=vU.x,x=abs(vL.x),y=vL.y,z=vL.z,fw=max((fwidth(z)+fwidth(y)+fwidth(vL.x))*.6,.0012);ro=.30;cl=.85;float gw=0.,ch=0.;
#define CHZ(d,q) (1.-smoothstep(0.,fw*1.5,abs(d)-q))
  if(tp>.5&&tp<1.5){float yr=y-3.05-max(-5.5-z,0.)*.098,k=z+7.4-yr*1.6;al=mix(vec3(.76,.77,.78),vec3(.36,.38,.40),1.-smoothstep(-fw,fw,yr+.62));al=mix(al,vec3(.50,.27,.035),CHZ(k-.52,.05));al=mix(al,vec3(.012,.24,.27),CHZ(k-.24,.17));al=mix(al,vec3(.006,.030,.105),1.-smoothstep(-fw,fw,k));al=mix(al,vec3(.012,.24,.27),CHZ(yr+.30,.05)*step(.5,k));
   float ok=step(abs(z+.55),10.1)*step(.3,x),u=z/.53,d=rq(vec2((fract(u)-.5)*.53,yr-.40),vec4(-.105,-.16,.105,.16),.085);gw=(1.-smoothstep(-fw,fw,d))*ok;ch=CHZ(d-.028,.006)*ok*.5;
   float ds=min(min(abs(rq(vec2(z,yr),vec4(10.16,-.98,11.02,.88),.12)),abs(rq(vec2(z,yr),vec4(-11.25,-.85,-10.45,.85),.12))),abs(rq(vec2(z,yr),vec4(1.10,-.10,1.75,.95),.10)));ch=max(ch,CHZ(ds,.007)*.7*step(.3,x));
   float a=abs(atan(vL.x,z-12.1)),b=max(max(3.26-y,y-(3.92-.15*a)),max(a-1.28,12.45-z));b=max(b,max(.020-abs(a),max(.020-abs(a-.44),.020-abs(a-.86))));gw=max(gw,1.-smoothstep(-fw,fw,b));al=mix(al,vec3(.03),(1.-smoothstep(0.,fw*2.,b-.04))*.9);ch=max(ch,CHZ(abs(fract(z/2.3)-.5)*2.3,.003)*.28);
   e+=gw*tun*step(12.,-z+24.)*step(.35,h1(vec2(floor(u),2.)))*vec3(1.,.80,.52)*.55*step(z,10.);}
  else if(tp>1.5&&tp<3.5){float g=-oynaU(vL,tp);if(g<0.)discard;
   if(tp<2.5){float s=y-1.27-.050*z-.09*sin(z*.7+.4);al=vec3(.76,.77,.76);al=mix(al,vec3(.008,.040,.135),1.-smoothstep(-fw,fw,min(s,z+4.4+.5*(y-2.))));al=mix(al,vec3(.72,.20,.012),CHZ(s-.075,.045)*step(-4.4,z));ch=max(CHZ(rq(vec2(z,y),vec4(-.28,.76,1.05,2.14),.15),.006)*step(.45,x)*.75,CHZ(z+1.35,.004)*.4);}
   else{float s=y-1.44-.035*z;al=vec3(.78,.78,.75);al=mix(al,vec3(.46,.010,.014),CHZ(s,.075));al=mix(al,vec3(.010,.035,.13),CHZ(s+.135,.026));ch=max(CHZ(rq(vec2(z,y),vec4(-.58,.98,.60,2.22),.10),.005)*step(.3,x)*.75,max(CHZ(z-1.02,.004),CHZ(z-1.92,.004))*.6);}
   al=mix(al,vec3(.012),1.-smoothstep(.028,.034,g));cl*=smoothstep(.02,.04,g);}
  else if(tp>3.5&&tp<4.5){al=vec3(.76,.77,.76);float l=step(.32,x)*step(abs(z+.55),.36)*step(abs(y-2.52),.16);al*=1.-.75*l*step(.5,fract(z*22.));ch=CHZ(z-.05,.004)*.5;}
  else if(tp>4.5){al=mix(vec3(.76,.77,.78),vec3(.006,.030,.105),1.-smoothstep(-fw,fw,z-2.55));al=mix(al,vec3(.012,.24,.27),CHZ(z-2.72,.10));ch=max(CHZ(z-4.35,.005),CHZ(z-3.35,.005))*.6;}
  al*=1.-.75*ch;al=mix(al,vec3(.010),gw);ro=mix(ro+.10*fb(vL.zy*1.7),.05,gw);cl=mix(cl,1.3,gw);al*=.92+.14*fb(vL.zy*1.1+vL.x);hol=0.;
  if(dot(n,V)<0.){n=-n;al=vec3(.060,.062,.066);cl=0.;ro=.9;e=vec3(0.);}}
 else if(m==10){float h=texture(uYz,vU).r;vec3 hr=vC.a>.9?vec3(.92,.90,.84):vec3(.95,.72,.28);al=mix(al*(.9+.2*fb(pu*2.)),hr,h);ro=mix(.42,.30,h);cl=.35*(1.-h);e=hr*h*tun*.85;}
 else if(m==80){ // tayyor bino modelining rasmi
#ifndef KUB
  vec3 t=texture(uIm,vU).rgb;al=t*t*(t*.305+.682)+.006;
#endif
  ro=.72;}
 else if(m==81||m==82){ // uchish texnikasi modelining rasmi (82: kabina ichi)
#ifndef KUB
  vec3 t=texture(uIm,vU).rgb;al=t*t*(t*.305+.682)+.004;
#endif
  if(dot(n,V)<0.)n=-n;if(m==81){ro=.40+.14*fb(vL.zy*1.3+vL.x);cl=.30;me=.12;al*=.94+.12*fb(vL.zy*.9+vL.x*.7);}else{ro=.74;e=al*tun*.30;}}
 else if(m==46){me=1.;ro=.13;}
 else if(m==47){ro=.16;cl=.55;}
 else if(m==48){al=vec3(.75);ro=.3;e=vec3(1.,.985,.95)*1.5*step(-.5,uLi.w)*step(uZa.x*step(0.,vL.x),.55);}
 else if(m==49){al=vec3(.03);ro=.06;cl=1.;e=vec3(1.,.96,.88)*(max(uLi.w,0.)*mix(5.2,3.6,tun)+.10)*step(uZa.x*step(0.,vL.x),.55);}
 else if(m==50){ro=.28;cl=.6;}
 else if(m==51){al=vec3(.55,.20,.015);ro=.3;cl=.5;e=al*.12+vec3(1.,.40,.02)*mig(vL.x,vaqt)*mix(4.5,2.6,tun);}
 else if(m==52){al=vec3(.55);ro=.25;cl=.6;e=vec3(1.,.985,.93)*uLi.y*mix(4.2,2.4,tun);}
 else if(m==53){al=vec3(.38,.008,.008);ro=.3;cl=.4;e=vec3(1.,.022,.014)*(.10+max(uLi.w,0.)*.54+uLi.x*mix(2.6,1.7,tun));}
 else if(m==54){vec2 g=vU;ro=.12;cl=.5;al=vec3(.008);vec3 ek;if(g.x<1.5){vec2 q=g*vec2(12.,7.);float yo=smoothstep(.10,.04,min(abs(fract(q.x*.5+.13*sin(q.y))-.5),abs(fract(q.y*.6)-.5)));ek=mix(vec3(.02,.045,.06),vec3(.20,.25,.28),yo);ek=mix(ek,vec3(.05,.5,1.),smoothstep(.09,.03,abs(g.x-.52-.10*sin(g.y*5.))));ek=mix(ek,vec3(.012),step(.90,g.y)+step(g.x,.10));ek+=vec3(1.)*smoothstep(.05,.02,length((g-vec2(.55,.42))*vec2(1.6,1.)));}
  else{vec2 q=vec2(fract(g.x)*2.,g.y);float k=floor(q.x);q.x=fract(q.x);vec2 c_=(q-vec2(.5,.45))*vec2(1.5,.95);float r=length(c_),a=atan(c_.x,-c_.y);float hs=k<.5?.55:.35;ek=vec3(.012,.014,.018);ek+=vec3(.55,.6,.65)*smoothstep(.02,.0,abs(r-.40))*step(abs(a),2.5);ek+=vec3(.8)*step(.34,r)*step(r,.39)*smoothstep(.35,.25,abs(fract(a*4.4)-.5))*step(abs(a),2.5);float na=-2.4+hs*4.8;vec2 nd=vec2(sin(na),-cos(na));ek+=vec3(1.,.12,.05)*smoothstep(.018,.006,abs(dot(c_,vec2(nd.y,-nd.x))))*step(0.,dot(c_,nd))*step(r,.36);}
  e=ek*mix(.9,.30,tun);}
 else if(m==55){me=.75;ro=.28;}
 else if(m==56){ro=.55;al*=.9+.25*ns(vL.xy*300.);}
 else if(m==57||m==58){float t=step(.5,fract(vaqt*2.2+(m==57?0.:.5)));al*=.5;ro=.25;cl=.6;e=(m==57?vec3(1.,.03,.02):vec3(.04,.12,1.))*t*mix(2.2,1.6,tun);}
 else if(m==24||m==25){float q=vU.x;if(q<.5){float d_=fb(vL.zy*4.);al=mix(vec3(.020),vec3(.075,.064,.05),d_*.45);ro=.88;}else if(q<1.5){me=.85;ro=.26;cl=.3;}else if(q<2.5){al=vec3(.010);ro=.7;}else{al=vec3(.33);me=.9;ro=.30;}}
 else if(m==36){vec2 u=vU;al=vec3(.015);ro=.12;cl=1.4;float a=max(tun,.12);vec2 q=vec2(fract(u.x*2.)-.5,u.y-.42);q.x*=1.1;float r=length(q);float lz=smoothstep(.3,.26,r);al=mix(al,vec3(.3),smoothstep(.36,.32,r)*.6);me=.6;float yy=smoothstep(.06,.03,abs(u.y-.86))*step(.04,u.x)*step(u.x,.96);e=vec3(1.,.96,.88)*(lz*mix(.35,5.,tun)*(.35+.65*smoothstep(.28,.02,r))+yy*mix(3.,2.6,tun));}
 else if(m==37){vec2 u=vU;float b=smoothstep(.1,.05,abs(u.y-.72))+smoothstep(.07,.03,abs(u.y-.3))*.7;al=vec3(.12,.004,.004);ro=.14;cl=1.2;float s=.75+.25*step(.12,fract(u.x*14.));e=vec3(1.,.02,.012)*(b*s*(tun*.7+.12)+uLi.x*mix(1.,.45,tun)*(5.*b+1.3));}
 else if(m==38){vec2 g=vU*vec2(26.,9.);g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);float w=fwidth(g.x);float h=smoothstep(.36+w,.36-w,max(f.x,f.y*1.1));al=mix(vec3(.05),vec3(.002),h);ro=mix(.3,.9,h);}
 else if(m==74){ro=.42;cl=.25; // rasmli asboblar paneli va ekranlar
#ifndef KUB
  vec3 t=texture(uIm,vU).rgb;al=t*t*(t*.305+.682)+.006;e=al*mix(.34,.42,tun);
#endif
 }
 else if(m>=70){ // foydalanuvchi yuklagan model: 70 oddiy, 71 bo'yoq, 72 metall, 73 rezina, 76/77 g'ildirak, 78 old va 79 orqa chiroq
  vec3 c=vC.rgb;float k=floor(vC.a*255.+.5);
#ifndef KUB
  if(k>.5&&uIG>.5){vec2 g=vec2(mod(k-1.,uIG),floor((k-1.)/uIG)),f=fract(vU);vec4 t=textureGrad(uIm,(g+clamp(f,.004,.996))/uIG,dFdx(vU)/uIG,dFdy(vU)/uIG);if(t.a<.35)discard;c*=t.rgb;}
#endif
  if(m==71&&uTint.r>=0.)c=uTint*mix(1.,max(c.r,max(c.g,c.b)),.35);al=c*c*(c*.305+.682)+.004;ro=.5;
  if(m==71){ro=.34;me=.35;cl=1.;hol=0.;}else if(m==72){me=1.;ro=.20;}else if(m==73){ro=.86;}else if(m==76||m==77){float l=max(al.r,max(al.g,al.b));me=step(.09,l)*.75;ro=mix(.85,.32,step(.09,l));}
  else if(m==78){ro=.15;cl=.7;e=vec3(1.,.96,.88)*max(uLi.w,0.)*2.4*al;}else if(m==79){ro=.2;cl=.6;e=al*(uLi.x*5.+max(uLi.w,0.)*1.1)+vec3(1.,.98,.92)*uLi.y*.5*al.g;}
  if(vZ>.02&&m==71){float s=smoothstep(.50,.74,fb(vL.zy*vec2(3.,11.)+vL.x*5.)+vZ*.30);al=mix(al,vec3(.08),s*.8);ro=mix(ro,.78,s);cl*=1.-s;}}
 if(arq>.0){float sv=1.-smoothstep(.10,.16,abs(yd-1.47)),ch=.5+.5*fb(vP.xz*.9);al=mix(al,mix(al*.34,vec3(.030,.036,.026)*(.6+.8*ch),sv),arq);ro=mix(ro,mix(.9,.10,sv),arq);ao*=mix(1.,.55,arq);}
 if(car){hol=0.;if(uD.w>1.5&&(m==40||m==75)&&dist<1.15&&abs(vL.x)<.80){al=vec3(.016);cl=0.;me=0.;ro=.9;}if(dot(n,V)<0.){n=-n;if(m==40||m==75||m==47||m==9||m==46){al=vec3(.016);cl=0.;me=0.;ro=.9;}}}
#ifndef KUB
 if(hol>0.&&m!=6){float pd=smoothstep(.45,.62,fb(vP.xz*0.176)+(yol?.04:-.08));float g_=hol*mix(.55,1.,pd);al*=mix(1.,.5,g_);ro=mix(ro,yol?.22:.34,g_);
  if(pd>0.&&m!=7){vec2 r=vP.xz*2.6,ri=floor(r),rf=fract(r)-.5;float t=fract(vaqt*1.3+h1(ri)),q=length(rf-(vec2(h1(ri+4.),h1(ri+8.))-.5)*.5)*2.2;float wv=sin((q-t)*28.)*smoothstep(.12,0.,abs(q-t))*(1.-t)*amb.w;n=normalize(mix(n,N+vec3(rf.x,0.,rf.y)*wv*.6,g_*pd));ro=mix(ro,.045,pd*g_);}}
#endif
 if(yol&&tun>.02){vec2 qk=floor((vP.xz+org.xy)/7.);e+=vec3(1.,.60,.25)*tun*smoothstep(150.,380.,dist)*smoothstep(2.6,9.,vU.y)*(.24+.30*h1(qk));}
 if(tun>.02&&uYor.r+uYor.b>.01&&m!=5&&m!=6&&m!=7&&m!=18)e+=max(al,vec3(.02))*uYor*tun*(dev?.55:.30)*(.55+.45*fb(vec2(vL.x+vL.z,vL.y)*.08));
 vec3 c=yorit(al,ro,me,n,V,ao,vP,ext,cl)+e;o=vec4(yoz(tuman(c,vP)),1.);
}`;
// shaffof oyna (mashina)
const FS_OYNA = `#version 300 es
precision highp float;in vec3 vP,vN,vL;in vec4 vC;in vec2 vU;in float vZ;flat in float vM;out vec4 o;
${G_KADR}${G_SHOV}${G_CHIQ}${G_ESH}uniform samplerCube uEnv;uniform vec4 uZa;
void main(){int m=int(vM+.5);if(uEq.x>.5){bool q=uEq.x>2.5?abs(fract(vC.a*2.)-.5)<.2:esh(vL);if(mod(uEq.x,2.)>.5?q:!q)discard;}if(m==59&&oynaU(vL,vU.x)<0.)discard;vec3 n=normalize(vN),V=normalize(cam.xyz-vP);if(dot(n,V)<0.)n=-n;float nv=max(dot(n,V),0.),f=.04+.96*pow(1.-nv,5.);vec3 r=reflect(-V,n);vec3 c=textureLod(uEnv,r,.25).rgb*f*1.25;c+=sunC.rgb*min(pow(max(dot(r,sun.xyz),0.),1400.)*30.,30.)*(1.-sun.w)*f*4.;
 float a=m==59?.20:m==60?.06:m==61?.60:m==62?.13:m==63?.40:vC.a;vec3 t=vC.rgb*vC.rgb;float w=0.;if(amb.w>.05&&m>61){vec2 g=vL.zy*26.;vec2 k=floor(g);float d=length(fract(g)-.5-(vec2(h1(k),h1(k+3.))-.5)*.5);w=smoothstep(.16*h1(k+7.)+.02,.0,d)*amb.w;}
 if(m==0){c=vec3(0.);f=0.;}vec3 E=mix(zam.rgb,amb.rgb,.5+.5*n.y)+sunC.rgb*max(dot(n,sun.xyz),0.)*.8;c+=t*E*a*(m==61?.55:.25)+w*(amb.rgb*.4);float da=mix(a,1.,f);float zq=m==62?uZa.x:m==63?max(uZa.y,max(uZa.z,uZa.w)):0.;if(zq>.30){vec2 g=(m==62?vec2(vL.x*1.1,vL.y*1.7):vec2(vL.z*1.1,vL.y*1.7))-vec2(.22,2.05);float an=atan(g.y,g.x),r=length(g);float cr=smoothstep(.035,.0,abs(fract(an*2.9+.35*ns(g*9.))-.5)*r*1.4)+smoothstep(.018,.0,abs(fract(r*3.4+.25*ns(vec2(an*3.,1.)))-.5)*.6)*step(.45,h1(floor(vec2(an*2.9+.5,r*3.4))));cr*=smoothstep(.30,.75,zq)*smoothstep(1.6,.2,r);c+=vec3(.55)*cr*(amb.rgb+sunC.rgb*.15);da=max(da,cr*.85);}o=vec4(yoz(c),da);}`;
// daraxtlar, buta va o't (nusxalangan); 9+ material: uzoqdagi daraxt surati
const VS_BARG = `#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aC;layout(location=3) in vec2 aU;layout(location=4) in vec4 aI_;layout(location=5) in float aF;
${G_KADR}out vec3 vP,vN;out vec4 vC;out vec2 vU;flat out float vM,vH,vF;uniform float uOt;uniform vec2 uO;
void main(){vec4 aI=vec4(aI_.xy+uO,aI_.zw);float a=aI.w*6.2831,c=cos(a),s=sin(a);float k=aI.z;vec3 p=aP*k,n=aN.xyz;vec3 b=vec3(aI.x,uOt>.5?.17:.12,aI.y);
 if(aN.w>8.5){
#ifdef SOYA
  vec2 d=normalize(sun.xz+1e-4);
#else
  vec2 d=normalize(cam.xz-aI.xy);
#endif
  p=vec3(d.y*aP.x*k,aP.y*k,-d.x*aP.x*k);n=vec3(d.x,0.,d.y);}
 else{p.xz=vec2(c*p.x+s*p.z,-s*p.x+c*p.z);n.xz=vec2(c*n.x+s*n.z,-s*n.x+c*n.z);
 float t=cam.w,w=aC.z*(1.+amb.w*1.5);vec2 q=vec2(sin(t*1.1+aI.x*.7+p.y*.4),cos(t*.9+aI.y*.6+p.y*.3));p.xz+=q*w*.09*k;p+=n*.0007*sin(t*5.+aP.x*9.+aP.y*7.)*w*.6;}
 if(uOt>.5){float d=length(b.xz-cam.xz);p*=smoothstep(uOt,uOt*.6,d);}vP=p+b;vN=n;vC=aC;vU=aU;vM=aN.w;vH=fract(aI.x*3.17+aI.y*1.93);vF=aF;
#ifdef SOYA
 gl_Position=SOYA*vec4(vP,1.);
#else
 gl_Position=VP*vec4(vP,1.);
#endif
}`;
const FS_BARG_SOYA = `#version 300 es
precision highp float;precision mediump sampler2DArray;in vec2 vU;flat in float vM;uniform sampler2DArray uBg;out vec4 o;void main(){if(vM>.5&&texture(uBg,vec3(vU,vM>8.5?5.:vM-1.)).a<.45)discard;o=vec4(1.);}`;
const FS_BARG = `#version 300 es
precision highp float;in vec3 vP,vN;in vec4 vC;in vec2 vU;flat in float vM,vH,vF;out vec4 o;uniform mediump sampler2DArray uBg,uBn;
${G_KADR}${G_SHOV}${G_OSMON}${G_CHIQ}${G_YORIT}
mat3 tbn(vec3 N,vec3 p,vec2 u){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(u),d=dFdy(u);vec3 x=cross(b,N),y=cross(N,a);vec3 T=x*c.x+y*d.x,B=x*c.y+y*d.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));return mat3(T*m,B*m,N);}
void main(){vec3 n=normalize(vN),V=normalize(cam.xyz-vP);float A=1.;vec3 c;float ao=vC.x;
#ifndef KUB
 if(vF!=0.){float g=ign();if(vF>0.?g>vF:g<1.+vF)discard;} // darajalar orasida silliq almashish
#endif
 if(vM<.5){vec3 t=texture(uTA,vec3(vU,6.)).rgb;vec3 al=t*vec3(.92,.80,.66);float ro=.9;
#ifndef KUB
  vec2 q=texture(uTN,vec3(vU,6.)).rg*2.-1.;n=normalize(tbn(n,vP,vU)*vec3(q.x*1.6,-q.y*1.6,1.));
#endif
  if(vC.y>.5){float oh=smoothstep(1.32,1.22,vP.y-.16+.35*(fb(vP.xz*3.+vP.y)-.5));al=mix(al,vec3(.62,.61,.57)*(.55+1.1*dot(t,vec3(.9))),oh*(.72+.28*step(.35,fb(vU*5.))));}
  c=yorit(al,ro,0.,n,V,ao,vP,0.,0.);}
 else{bool uz=vM>8.5;float L=uz?5.:vM-1.;vec4 t=texture(uBg,vec3(vU,L));vec2 du=dFdx(vU),dv=dFdy(vU);float lod=max(0.,.5*log2(max(max(dot(du,du),dot(dv,dv))*1048576.,1.)));float a=t.a*(1.+lod*(uz?.10:.20));
#ifdef A2C
  A=clamp((a-.45)/max(fwidth(a),.001)+.5,0.,1.);if(A<.02)discard;
#else
  if(a<.45)discard;
#endif
  vec3 al=t.rgb*mix(vec3(.74,.80,.78),vec3(1.04,.93,.74),fract(vH*3.3)*.55+vC.y*.35);if(L==3.)al=t.rgb*1.15;if(L==4.)al=t.rgb*(vU.x<.5&&vU.y<.5?vec3(.86,.90,.86)*(.8+.4*vH):vec3(vU.y<.5?vec3(2.35,2.15,1.75):vec3(1.3)));if(L==4.&&!uz)ao=mix(.80,1.,ao);
#ifndef KUB
  vec3 q=texture(uBn,vec3(vU,L)).rgb;vec2 m=q.rg*2.-1.;if(uz){vec3 r=vec3(n.z,0.,-n.x);n=normalize(r*m.x+vec3(0.,1.,0.)*m.y+n*sqrt(max(1.-dot(m,m),.05)));ao=1.;}
  else{mat3 T=tbn(n,vP,vU);n=normalize(n*1.05+(T[0]*m.x+T[1]*-m.y)*.95);}
#endif
  if(dot(n,V)<-.25)n=normalize(n+V*.5);
  float bk=max(dot(-n,sun.xyz),0.),tr=bk*.34+.04+.50*pow(max(dot(-V,sun.xyz),0.),6.)*(.3+bk);
  c=yorit(al*mix(.62,1.05,ao),.62,-1.,n,V,ao,vP+n*.12,tr*mix(.5,1.,ao),0.);}
 o=vec4(yoz(tuman(c,vP)),A);}`;
// skeletli odam: 22 suyak, har biri 3 qator
const VS_ODAM = `#version 300 es
precision highp float;layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec4 aB;layout(location=3) in vec4 aW;layout(location=4) in vec2 aU;layout(location=5) in vec2 aL;uniform vec4 uB[66];uniform mat4 uM;uniform vec4 uH[12];uniform float uGr;
${G_KADR}out vec3 vP,vN;out vec3 vU;flat out float vM;out float vY;
void main(){ivec4 b=ivec4(aB+.5)*3;vec4 A=uB[b.x]*aW.x+uB[b.y]*aW.y+uB[b.z]*aW.z+uB[b.w]*aW.w,B=uB[b.x+1]*aW.x+uB[b.y+1]*aW.y+uB[b.z+1]*aW.z+uB[b.w+1]*aW.w,C=uB[b.x+2]*aW.x+uB[b.y+2]*aW.y+uB[b.z+2]*aW.z+uB[b.w+2]*aW.w;vec4 p=vec4(aP/15000.,1.);
 vec3 q=vec3(dot(A,p),dot(B,p),dot(C,p)),n=vec3(dot(A.xyz,aN.xyz),dot(B.xyz,aN.xyz),dot(C.xyz,aN.xyz));
 // rulni ushlagan qo'l: barmoqlar chambarak atrofida bukiladi
 if(uGr>.5&&(aB.x==9.||aB.x==13.)&&aW.x>.4){int o=aB.x==9.?0:6;vec3 l=vec3(dot(uH[o],p),dot(uH[o+1],p),dot(uH[o+2],p)),m=vec3(dot(uH[o].xyz,aN.xyz),dot(uH[o+1].xyz,aN.xyz),dot(uH[o+2].xyz,aN.xyz));float bz=o==0?-l.z:l.z,barm=1.-smoothstep(.026,.036,bz-max(0.,l.x-.075)*.6),s=(l.x-.072)*barm;if(s>0.){const float R=.031;float y=l.y-.013-max(0.,l.x-.088)*.42,t=s/R,c=cos(t),k=sin(t);l.xy=vec2(.072+(R-y)*k,.013+R-(R-y)*c);m.xy=vec2(m.x*c-m.y*k,m.x*k+m.y*c);}
  vec4 h=vec4(l,1.);q=vec3(dot(uH[o+3],h),dot(uH[o+4],h),dot(uH[o+5],h));n=vec3(dot(uH[o+3].xyz,m),dot(uH[o+4].xyz,m),dot(uH[o+5].xyz,m));}
 vec4 w=uM*vec4(q,1.);vP=w.xyz;vN=mat3(uM)*n;vU=vec3(aU,aL.x);vM=aL.y;vY=p.y;
#ifdef SOYA
 gl_Position=SOYA*w;
#else
 gl_Position=VP*w;
#endif
}`;
const FS_ODAM_SOYA = `#version 300 es
precision highp float;out vec4 o;void main(){o=vec4(1.);}`;
const FS_ODAM = `#version 300 es
precision highp float;in vec3 vP,vN;in vec3 vU;flat in float vM;in float vY;out vec4 o;uniform mediump sampler2DArray uOd,uOn;uniform float uKes;
${G_KADR}${G_SHOV}${G_OSMON}${G_CHIQ}${G_YORIT}
mat3 tbn(vec3 N,vec3 p,vec2 u){vec3 a=dFdx(p),b=dFdy(p);vec2 c=dFdx(u),d=dFdy(u);vec3 x=cross(b,N),y=cross(N,a);vec3 T=x*c.x+y*d.x,B=x*c.y+y*d.y;float m=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));return mat3(T*m,B*m,N);}
void main(){if(uKes>.5&&(vY>1.50||length(vP-cam.xyz)<.24))discard;vec4 t=texture(uOd,vU);float A=1.;if(vM>1.5){A=clamp((t.a-.38)/max(fwidth(t.a),.001)+.5,0.,1.);if(A<.04)discard;}
 vec3 al=t.rgb,n=normalize(vN),V=normalize(cam.xyz-vP);if(dot(n,V)<0.&&vM>1.5)n=-n;vec2 q=texture(uOn,vU).rg*2.-1.;n=normalize(tbn(n,vP,vU.xy)*vec3(q.x*1.1,q.y*-1.1,1.));
 float teri=clamp((al.r-al.b)*3.2-.12,0.,1.)*step(al.g,al.r)*smoothstep(.10,.20,al.r)*(vM>.5&&vM<1.5?1.:step(.25,al.r-al.b*1.3));float ro=mix(vM>1.5?.55:.86,.46,teri),ao=mix(.62,1.,smoothstep(-.1,.75,vY))*(.75+.25*clamp(n.y+1.,0.,1.));
 vec3 c=yorit(al*mix(1.18,1.05,teri),ro,0.,n,V,ao,vP,teri*.05,0.);float nl=dot(n,sun.xyz);c+=al*vec3(1.,.28,.14)*sunC.rgb*teri*.09*smoothstep(-.35,.1,nl)*smoothstep(.45,.1,nl);
 float f=pow(1.-max(dot(n,V),0.),3.);c+=al*(1.-teri)*f*amb.rgb*.5;o=vec4(yoz(tuman(c,vP)),A);}`;
// osmon
const VS_TO = `#version 300 es
layout(location=0) in vec2 aP;out vec2 q;void main(){q=aP;gl_Position=vec4(aP,.99999,1.);}`;
const FS_OSMON = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform vec3 uR,uU,uF;uniform mediump sampler2DArray uBu;
${G_KADR}${G_SHOV}${G_OSMON}${G_CHIQ}
void main(){vec3 d=normalize(uF+uR*q.x+uU*q.y);vec3 c=osmon(d);float y=max(d.y,0.),oc=1.-osm.w;
 float s=max(dot(d,sun.xyz),0.);if(sun.w<.98){float m=1.-sun.w;c+=sunC.rgb*(smoothstep(.99985,.99993,s)*50.+pow(s,1800.)*2.2+pow(s,220.)*.30+pow(s,28.)*.045)*m*oc*oc;}
 if(sun.w>.01){float mo=max(dot(d,my.xyz),0.);vec2 z=d.xz/(1.+d.y)*170.,k=floor(z),f_=z-k-.5;float r=h1(k);vec2 jy=(vec2(h1(k+5.),h1(k+11.))-.5)*.7;if(d.y>.02)c+=step(.955,r)*sun.w*pow(h1(k+3.),5.)*oc*mix(vec3(1.,.86,.72),vec3(.78,.88,1.),h1(k+17.))*.55*smoothstep(.16,.03,length(f_-jy))*smoothstep(.02,.35,d.y);c+=vec3(.95,.93,.85)*smoothstep(.99985,.99990,mo)*sun.w*.8*(.7+.3*ns(d.xy*220.))*oc;c+=vec3(.4,.45,.6)*pow(mo,220.)*.02*sun.w;}
 if(d.y>.002){float v=1.-sqrt(asin(d.y)*.63662),az=atan(d.z,d.x)*.159155-my.w;vec2 u=vec2(az,v);
#ifdef KUB
  float nz=0.;
#else
  float nz=(fb(vec2(az*190.,v*70.))-.5)+.6*(fb(vec2(az*520.,v*180.))-.5);u+=vec2(fb(vec2(az*160.,v*60.+9.))-.5,fb(vec2(az*160.+7.,v*60.))-.5)*vec2(.0016,.004);
#endif
  vec4 A=textureLod(uBu,vec3(u,0.),0.),B=textureLod(uBu,vec3(u,1.),0.);float w=smoothstep(.15,.75,osm.w);A.a=clamp(A.a+nz*2.4*A.a*(1.-A.a),0.,1.);vec4 t=mix(A,B,w);t.rgb*=t.rgb*1.6;
  float fz=smoothstep(.0,.05,d.y);vec3 cc=sunC.rgb*mix(t.r,t.g,zam.w)*mix(1.35,.75,osm.w)*(1.-sun.w*.6)+(amb.rgb*.56+zam.rgb*.22)*t.b*mix(1.,.8,osm.w)+sun.w*vec3(.012,.009,.007)*t.b;c=mix(c,mix(c,cc,.35+.65*smoothstep(.0,.16,d.y)),t.a*fz);}
 o=vec4(yoz(c),1.);}`;
// zarralar, yorug'lik dog'lari, izlar
const VS_ZAR = `#version 300 es
precision highp float;layout(location=0) in vec2 aQ;layout(location=1) in vec4 aA;layout(location=2) in vec4 aB;layout(location=3) in vec4 aD;
${G_KADR}uniform vec3 uR,uU;out vec2 q;out vec4 c;flat out float t;out vec3 w; // aA: x,y,z,o'lcham; aB: rang,alfa; aD: tur, burilish, cho'zilish
void main(){q=aQ;c=aB;t=aD.x;float a=aD.y;vec2 e=aQ;vec3 p=aA.xyz;if(t<1.5){e=vec2(cos(a)*aQ.x-sin(a)*aQ.y,sin(a)*aQ.x+cos(a)*aQ.y)*aA.w;p+=uR*e.x+uU*e.y;}
 else if(t<2.5){vec3 v=normalize(cam.xyz-p);vec3 s=normalize(cross(vec3(aD.z,1.,aD.w),v));p+=s*aQ.x*.006+vec3(aD.z,1.,aD.w)*aQ.y*aA.w;}
 else{vec2 f=vec2(sin(a),cos(a));p.xz+=vec2(f.y,-f.x)*aQ.x*aA.w+f*aQ.y*aD.z;}
 w=p;gl_Position=VP*vec4(p,1.);if(t>2.5)gl_Position.z-=.0006*gl_Position.w;}`;
const FS_ZAR = `#version 300 es
precision highp float;in vec2 q;in vec4 c;flat in float t;in vec3 w;out vec4 o;
${G_KADR}${G_SHOV}${G_CHIQ}
void main(){vec3 L=amb.rgb*.6+zam.rgb*.5+sunC.rgb*.35;if(t<.5){float r=length(q);float a=smoothstep(1.,.15,r+.55*(fb(q*1.7+c.rg*9.)-.5))*c.a;o=vec4(yoz(c.rgb*L)*a,a);} // tutun
 else if(t<1.5){float r=length(q);float g=exp(-r*r*5.)*c.a+exp(-r*r*70.)*c.a*2.;o=vec4(sqrt(c.rgb*g*smoothstep(1.,.7,r)*.16),0.);} // porlash
 else if(t<2.5){float a=(1.-abs(q.x))*(1.-q.y*q.y)*c.a;o=vec4(yoz(hor.rgb*.8+vec3(.5,.42,.3)*sun.w*.06)*a*.6,a*.35);} // yomg'ir
 else if(t<3.5){float r=length(q*vec2(1.,.92)+vec2(0.,.12));float a=smoothstep(1.,.0,r)*c.a;o=vec4(c.rgb*a*.35,0.);} // yerdagi yorug'lik
 else if(t<4.5){float a=c.a*(1.-smoothstep(.6,1.,abs(q.x)))*(.75+.25*ns(w.xz*30.));o=vec4(vec3(0.),a);} // shina izi
 else if(t<5.5){float r=length(q);float a=smoothstep(1.,.35,r)*c.a;o=vec4(vec3(0.),a);} // tagidagi soya
 else{vec2 p=q*1.15;float an=atan(p.x,p.y)+c.a*.0,r=length(p);vec2 a=abs(p),b=abs(vec2(p.x+p.y,p.x-p.y))*.7071;float s=min(max(a.x,a.y),max(b.x,b.y)),k=smoothstep(.03,.0,abs(s-.62))+smoothstep(.05,.0,abs(r-.93))*.7+smoothstep(.02,.0,abs(s-.5))*.4+.10*smoothstep(1.,.2,r);o=vec4(c.rgb*k*c.a*.45,0.);}}`;
const FS_NUR = `#version 300 es
precision highp float;in vec3 vP,vN,vL;in vec4 vC;in vec2 vU;flat in float vM;out vec4 o;uniform vec3 uTint;
${G_KADR}${G_CHIQ}void main(){float y=clamp(vL.y,0.,1.),a=(1.-y)*(1.-y);vec3 V=normalize(cam.xyz-vP);float f=1.-abs(dot(normalize(vN),V));o=vec4(uTint*a*(.03+.10*f)*smoothstep(1.,.75,f),0.);}`;
// tayyorlash va yakuniy ishlov
const FS_TEX = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D uT,uB;uniform float uA0;
void main(){vec2 u=vec2(q.x,q.y)*.5+.5;o=vec4(texture(uT,u).rgb,mix(1.,texture(uB,u).b,uA0));}`; // rang va alfani bitta qatlamga yig'adi
const FS_PAST = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform float uB,uEx;
${G_OCHIQ}void main(){vec2 u=q*.5+.5;vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 w=u+uPx*(vec2(i&1,i>>1)*2.-1.);vec3 c;if(uB>0.){c=oq(uT,w)*uEx;float l=max(max(c.r,c.g),c.b);c*=smoothstep(uB,uB*3.,l);c/=1.+l*.10;}else c=texture(uT,w).rgb;s+=c;}o=vec4(s*.25,1.);}`;
const FS_KATTA = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;
void main(){vec2 u=q*.5+.5;vec3 s=texture(uT,u).rgb*4.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){if(x==0&&y==0)continue;s+=texture(uT,u+uPx*vec2(x,y)).rgb*(x*y==0?2.:1.);}o=vec4(s/16.,1.);}`;
const FS_AO = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform highp sampler2D uZ;uniform vec4 uP;uniform vec2 uPx; // uP: tx,ty,yaqin,uzoq
float ln(float z){return 2.*uP.z*uP.w/(uP.w+uP.z-(z*2.-1.)*(uP.w-uP.z));}
vec3 ps(vec2 u){float z=ln(textureLod(uZ,u,0.).r);return vec3((u*2.-1.)*uP.xy*z,z);}
void main(){vec2 u=q*.5+.5;vec3 p=ps(u);if(p.z>140.){o=vec4(1.);return;}vec3 a=ps(u+vec2(uPx.x,0.))-p,b=p-ps(u-vec2(uPx.x,0.)),c=ps(u+vec2(0.,uPx.y))-p,d=p-ps(u-vec2(0.,uPx.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 n=normalize(cross(dy,dx));if(n.z>0.)n=-n;
 float r=.42,s=0.,t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283;float R=min(r/p.z/uP.y*.5,.075);
 for(int i=0;i<9;i++){float f=(float(i)+.5)/9.,e=t+float(i)*2.4;vec2 w=vec2(cos(e)*uP.y/uP.x,sin(e))*R*sqrt(f);vec3 v=ps(u+w)-p;float l=dot(v,v);s+=max(dot(v,n)-.012*p.z*.12-.012,0.)/(l+.09)*smoothstep(r*r*2.,r*r*.7,l);}
 float k=clamp(1.-s*.17,0.,1.);o=vec4(mix(k,1.,max(smoothstep(60.,140.,p.z),smoothstep(1.9,.7,p.z))));}`;
const FS_AOB = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D uT;uniform highp sampler2D uZ;uniform vec2 uPx;uniform vec4 uP;
float ln(float z){return 2.*uP.z*uP.w/(uP.w+uP.z-(z*2.-1.)*(uP.w-uP.z));}
void main(){vec2 u=q*.5+.5;float z=ln(textureLod(uZ,u,0.).r),s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 v=u+(vec2(x,y)+.5)*uPx;float k=max(0.,1.-abs(ln(textureLod(uZ,v,0.).r)-z)/(.05*z+.05))+.001;s+=texture(uT,v).r*k;w+=k;}o=vec4(s/w);}`;
const FS_YAKUN = `#version 300 es
precision highp float;in vec2 q;out vec4 o;uniform sampler2D uT,uB,uA;uniform vec4 uE;uniform vec4 uPx; // uE: ekspozitsiya, tezlik xiralashuvi, vaqt, AO; uPx: 1/w,1/h,w,h
${G_OCHIQ}
vec3 agx(vec3 v){v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.);
 vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.20));l=pow(max(l,0.),1.20);v=l+(v-l)*1.31;
 return mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;}
vec3 e(vec2 u){return texture(uT,u).rgb;}
void main(){vec2 u=q*.5+.5,px=uPx.xy;
 // Catmull-Rom kattalashtirish (5 namuna) va moslashuvchan keskinlash
 vec2 p=u*uPx.zw,c0=floor(p-.5)+.5,f=p-c0,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,t0=(c0-1.)*px,t3=(c0+2.)*px,t12=(c0+w2/w12)*px;
 vec3 c=e(vec2(t12.x,t0.y))*(w12.x*w0.y)+e(vec2(t0.x,t12.y))*(w0.x*w12.y)+e(t12)*(w12.x*w12.y)+e(vec2(t3.x,t12.y))*(w3.x*w12.y)+e(vec2(t12.x,t3.y))*(w12.x*w3.y);c/=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;
 vec3 A=e(u+vec2(px.x,0.)),B=e(u-vec2(px.x,0.)),D=e(u+vec2(0.,px.y)),E=e(u-vec2(0.,px.y));vec3 mn=min(min(A,B),min(D,E)),mx=max(max(A,B),max(D,E));vec3 am=clamp(min(mn,1.-mx)/max(mx,vec3(.001)),0.,1.);float k=-sqrt(min(am.r,min(am.g,am.b)))*.155;c=(c+(A+B+D+E)*k)/(1.+4.*k);c=clamp(c,min(mn,e(u)),max(mx,e(u)));
 c*=c;c/=max(1.-max(c.r,max(c.g,c.b)),.012);
 float r=dot(q,q);if(uE.y>.001){vec2 g=(u-vec2(.5,.52))*uE.y*smoothstep(.1,1.1,r);for(int i=1;i<6;i++)c+=oq(uT,u-g*float(i)*.2);c/=6.;}
 if(uE.w>.5)c*=mix(1.,texture(uA,u).r,.9);
 c*=uE.x;c+=texture(uB,u).rgb*.045;c*=1.-.16*smoothstep(.6,2.1,r);
 c=clamp(agx(c),0.,1.);c+=(fract(sin(dot(gl_FragCoord.xy+uE.z,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;o=vec4(c,1.);}`;
