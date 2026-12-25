
import * as T from './three.js'
// ═══════════════ v22 gün döngüsü: 24 saat 24 dakikada; gündüz 15,5 dk, gece 8,5 dk. Oda içinde herkes aynı saati yaşar ═══════════════
// Renkler, ışık, sis ve güneş yolu ana kareler arasında sürekli akar; oyun mantığı üç kipi (0 batım/şafak, 1 gündüz, 2 gece) buradan okur.
const {sin,cos,min,max,abs,PI,exp,floor}=Math
export const DAY=24*60e3
const DK=15.5/24
export const FIX=[19,13,0]
const mod=(a,b)=>((a%b)+b)%b,wrap12=a=>mod(a+12,24)-12
// evre (0–1) ↔ saat: 06–20 arası gündüz diliminde, kalanı gecede akar
const toHour=t=>t<DK?6+14*t/DK:mod(20+10*(t-DK)/(1-DK),24),toPhase=h=>{h=mod(h-6,24);return h<14?h/14*DK:DK+(h-14)/10*(1-DK)}
export const hourAt=(now,o=0)=>toHour(mod((now-o)/DAY,1))
export const offsetFor=(h,now)=>Math.round(mod(now-toPhase(h)*DAY,DAY))
// otomatik hava: günün üçte biri kadar süren bloklar, çoğu açık
const HV=[0,0,1,0,0,2,0,3,0,0,4,0,1,0,0]
export const weatherAt=(now,o=0)=>{const b=floor((now-o)/(DAY/3)),x=Math.sin(b*127.1+11.7)*43758.5453;return HV[floor((x-floor(x))*HV.length)]}
export const modeOf=h=>h>=20.4||h<5.2?2:h<7.4||h>=17.6?0:1
export const clockText=h=>{const m=floor(h*6)*10;return String(floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
const sm=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
const PAL={
 batim:[[255,180,127],[242,134,122],[117,107,151],[42,77,124],[27,57,94],[255,217,160],[68,110,138],[21,60,87]],
 gun:[[244,235,203],[146,214,239],[65,154,213],[29,101,185],[17,85,170],[255,252,238],[44,167,189],[11,84,126]],
 gece:[[92,84,122],[58,58,104],[30,36,78],[14,21,54],[9,14,36],[150,150,190],[34,50,84],[9,20,46]],
 alaca:[[232,138,112],[160,98,126],[74,68,124],[29,40,90],[16,24,58],[214,164,180],[52,74,112],[14,34,62]],
 safak:[[255,200,166],[240,168,160],[154,146,184],[74,110,158],[44,80,126],[255,226,204],[94,136,162],[30,74,104]],
 altin:[[255,224,172],[212,202,198],[110,162,206],[46,106,172],[26,78,144],[255,240,212],[60,142,170],[15,80,120]]
}
// Gönen değerleri: gf sis yoğunluğu, gc sis rengi, gk gök ışığı çarpanı, gg yerden yansıma, dk su koyuluğu, ls suyun gördüğü gök, lamba
const K=[
 {h:0,p:'gece',hc:'#8a9df5',hi:.72,sc:'#b3cdff',si:.57,fog:'#3c375b',gf:.0062,gc:'#222b47',gk:3.3,gg:'#8f93a2',dk:.16,ls:'#1c2747',la:1,cl:.22,lt:.1,ex:1.12,bl:.34,ek:.35,sp:.1,vr:.35},
 {h:4.4,p:'gece',like:0},
 {h:5.3,p:'alaca',hc:'#b4a4d8',hi:1.0,sc:'#ff9a78',si:.7,fog:'#8a6c8c',gf:.0074,gc:'#5b5a7c',gk:1.9,gg:'#9a96a4',dk:.4,ls:'#6d6a92',la:.85,cl:.5,lt:.6,ex:1.07,bl:.31,ek:.45,sp:.4,vr:.7},
 {h:6.4,p:'safak',hc:'#ffe2da',hi:1.5,sc:'#ffc3a0',si:1.9,fog:'#f0bcb0',gf:.0078,gc:'#cfa9a2',gk:1.15,gg:'#b4aeaa',dk:.72,ls:'#eab5a8',la:.6,cl:.7,lt:.95,ex:1.02,bl:.28,ek:.85,sp:.85,vr:1.25},
 {h:8,p:'altin',hc:'#fff2df',hi:1.92,sc:'#ffe2b0',si:2.6,fog:'#e3d4c6',gf:.0054,gc:'#bcbcb6',gk:1.12,gg:'#b4b3a4',dk:.9,ls:'#c9c9c4',la:.38,cl:.78,lt:.5,ex:1,bl:.26,ek:1,sp:.6,vr:1.05},
 {h:10.5,p:'gun',hc:'#e6f5ff',hi:2.1,sc:'#fff3d0',si:2.82,fog:'#bcdeec',gf:.0046,gc:'#a9c4cf',gk:1.12,gg:'#b4b3a4',dk:1,ls:'#a9cfe2',la:.28,cl:.83,lt:.2,ex:1,bl:.26,ek:1,sp:.42,vr:.75},
 {h:15.6,p:'gun',like:5},
 {h:17.4,p:'altin',hc:'#fff0da',hi:1.9,sc:'#ffdca4',si:2.65,fog:'#e8cfb8',gf:.005,gc:'#bfb2a4',gk:1.12,gg:'#b4b3a4',dk:.9,ls:'#d6c3ae',la:.42,cl:.76,lt:.6,ex:1,bl:.26,ek:1,sp:.7,vr:1.15},
 {h:19,p:'batim',hc:'#ffe9cd',hi:1.69,sc:'#ffd29a',si:2.4,fog:'#ffac90',gf:.0056,gc:'#c99a86',gk:1.12,gg:'#b4b3a4',dk:.75,ls:'#e8a98c',la:.62,cl:.67,lt:1,ex:1,bl:.26,ek:1,sp:.85,vr:1.3},
 {h:20.1,p:'alaca',hc:'#c0a6d8',hi:1.12,sc:'#ff9468',si:.8,fog:'#8f6c86',gf:.006,gc:'#6a5a78',gk:1.75,gg:'#9b96a4',dk:.42,ls:'#7d6888',la:.88,cl:.5,lt:.55,ex:1.06,bl:.31,ek:.5,sp:.4,vr:.6},
 {h:21.3,p:'gece',like:0},{h:24,p:'gece',like:0}
].map((k,i,a)=>k.like!=null?{...a[k.like],h:k.h}:k)
const COL=['hc','sc','fog','gc','gg','ls'],NUM=['hi','si','gf','gk','dk','la','cl','lt','ex','bl','ek','sp','vr']
for(const k of K){k.pal=PAL[k.p].map(c=>new T.Vector3(...c).divideScalar(255));for(const c of COL)k[c]=new T.Color(k[c])}
const WX=[[0,0,0,0],[.663,.718,.773,.64],[.663,.718,.773,.84],[.875,.898,.925,.7],[.302,.333,.4,.8]],WN=[[0,0,0,0],[.204,.224,.298,.64],[.204,.224,.298,.84],[.294,.322,.4,.7],[.114,.129,.188,.8]]
export function makeGun({scene,sky,hemi,sun,sunDir,base,now,onMode}){
 const v={h:19,sun:new T.Vector3(),moon:new T.Vector3(),pal:Array.from({length:8},()=>new T.Vector3()),wx:new T.Vector4(),day:1,ms:0,ss:1,saz:0,sel:.1,wk:0};for(const c of COL)v[c]=new T.Color();for(const n of NUM)v[n]=0
 const S={ek:0,v,world:{sky:1,weather:0,auto:true,oh:true,o:0},mode:1,weather:0,h:13,night:false,first:true},c0=new T.Color(),wt=new T.Vector4(),wm=[1,1]
 const dirOf=(o,az,el)=>o.set(sin(az)*cos(el),sin(el),-cos(az)*cos(el))
 function target(){const w=S.world;return w.auto?hourAt(now(),w.o||0):w.hs??FIX[w.sky]??13}
 function set(w,snap){if(!w)return;S.world={sky:w.sky|0,weather:w.weather|0,auto:!!w.auto,oh:w.oh!==false&&!!w.auto,o:+w.o||0,hs:Number.isFinite(w.hs)?mod(w.hs,24):null};if(snap||S.first){S.first=false;S.h=target();S.snap=true}if(!S.world.auto){S.sm=modeOf(target())}else S.sm=null;tick(0,false)}
 function tick(dt,garden){
  const th=mod(target()+S.ek,24),df=wrap12(th-S.h);S.h=abs(df)<.04||dt===0&&S.snap?th:mod(S.h+df*(1-exp(-dt*1.5))+Math.sign(df)*min(abs(df),dt*.5),24)
  const h=S.h,w=S.world,wx=w.oh?weatherAt(now(),w.o||0):w.weather;S.auto=w.auto
  const m=S.ek>.01?modeOf(h):S.sm??modeOf(h),ch=m!==S.mode||wx!==S.weather;S.mode=m;S.weather=wx;S.night=m===2
  let i=0;while(i<K.length-2&&K[i+1].h<=h)i++;const a=K[i],b=K[i+1],k=sm(a.h,b.h,h);v.h=h
  for(let j=0;j<8;j++)v.pal[j].lerpVectors(a.pal[j],b.pal[j],k);for(const c of COL)v[c].lerpColors(a[c],b[c],k);for(const n of NUM)v[n]=a[n]+(b[n]-a[n])*k
  // güneş soldan (doğu) doğar, önden geçer, denizin üstünde batar; ay gece aynı yolu izler
  const s=(h-5.6)/14.1,up=s>-.06&&s<1.06,az=-1.25+1.45*s,arc=sin(PI*max(0,min(1,s)));v.saz=az;dirOf(v.sun,az,up?s<0?s*3:s>1?(1-s)*3:arc*.95:-.6)
  const q=mod(h-20.2,24)/9,mu=q<1,maz=-.8+1.6*q,mel=.22+.5*sin(PI*min(1,q));dirOf(v.moon,maz,mu?mel:-.6);v.ms=mu?sm(20.4,21.2,h<12?h+24:h)*(1-sm(28.3,29,h<12?h+24:h)):0
  v.ss=sm(5.4,6.2,h)*(1-sm(19.35,20.15,h));const isSun=v.ss>0;if(isSun)dirOf(sunDir,az,.38+.55*arc).multiplyScalar(26);else if(mu)dirOf(sunDir,maz,.5+.32*sin(PI*q)).multiplyScalar(26)
  v.gaz=isSun?az:maz;v.gk=isSun?v.ss:v.ms
  const kk=dt===0?1:1-exp(-dt*.5),W_=(m===2?WN:WX)[wx];wt.set(...W_);if(!W_[3]&&v.wx.w>.01)wt.set(v.wx.x,v.wx.y,v.wx.z,0);v.wx.lerp(wt,kk);v.wk=v.wx.w
  const s1=wx?wx===4?.2:.35:1,h1=wx?wx===4?.7:.85:1;wm[0]+=(s1-wm[0])*kk;wm[1]+=(h1-wm[1])*kk
  hemi.color.copy(v.hc);hemi.intensity=base.hemi=v.hi*wm[1];sun.color.copy(isSun?v.sc:c0.set('#b3cdff'));sun.intensity=(isSun?v.si*v.ss:.57*v.ms*(garden?1.9:1))*wm[0]
  if(!garden){sun.position.copy(sunDir);scene.fog.color.copy(v.fog);if(v.wk>.01){const n=m===2;c0.set(n?0x474c65:wx===3?0xdfe5ec:wx===4?0x5a6070:0xb9c1c9);scene.fog.color.lerp(c0,min(1,v.wk*1.4))}scene.fog.density=[.00062,.0013,.0042,.0015,.0019][wx]}
  v.kor=garden?S.korku||0:0;sky.apply?.(v,m,wx);S.snap=false;if(ch)onMode?.(m,wx)
 }
 S.set=set;S.tick=tick;S.target=target;return S
}

