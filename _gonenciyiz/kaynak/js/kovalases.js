import {loadPlayer} from './cast.js'
// ═══════════════ v73 kovalamaca sesleri: kendi ezgilerimiz, bağırışlar ve köşedeki televizyon ═══════════════
// Ezgiler burada yazıldı, hiçbir kayıttan alınmadı. Gerçek müzik ve konuşma yalnız YouTube'un kendi oynatıcısından gelir (tuplu televizyon).
const {min,max,round,pow}=Math,hz=n=>440*pow(2,(n-69)/12)
// d: davul (k kalın, t tef, a alkış, z zil) · b: bas · m: ezgi. Sayılar MIDI notası, boşluk sus. Her karakter/öğe bir onaltılık.
const EZGI={
 jenerik:{bpm:116,tur:'square',d:'k..zt..zk.kzt..z',b:[40,0,0,40,0,0,43,0,45,0,0,45,0,43,0,0],m:[64,0,67,0,71,0,0,69,0,67,0,64,62,0,64,0,64,0,67,0,71,0,0,74,0,71,0,69,67,0,0,0]},
 miting:{bpm:104,tur:'sawtooth',d:'k...t...k.k.t.t.',b:[38,0,0,0,45,0,0,0,38,0,0,0,45,0,43,0],m:[62,0,0,62,65,0,69,0,68,0,65,0,62,0,0,0,62,0,0,62,65,0,70,0,69,0,65,0,62,0,61,0]},
 kartal:{bpm:138,tur:'square',d:'k..k..k.a.a.a...',b:[33,0,33,0,33,0,36,0,33,0,33,0,31,0,32,0],m:[57,0,0,60,0,0,57,0,64,0,63,0,57,0,0,0]},
 kanarya:{bpm:150,tur:'square',d:'k.t.k.t.k.tta.a.',b:[43,0,50,0,43,0,50,0,48,0,55,0,50,0,54,0],m:[79,0,78,0,79,0,74,0,76,0,79,0,81,0,0,0,79,0,78,0,79,0,74,0,72,0,71,0,67,0,0,0]},
 aslan:{bpm:128,tur:'sawtooth',d:'k.k.a.k.k.k.a.a.',b:[36,0,36,0,0,0,39,0,36,0,36,0,0,0,34,0],m:[60,0,60,0,63,0,60,0,66,0,65,0,63,0,0,0,60,0,60,0,63,0,60,0,58,0,59,0,60,0,0,0]},
 anne:{bpm:132,tur:'triangle',d:'k.ttk.t.k.ttk.t.',b:[45,0,52,0,45,0,52,0,44,0,52,0,45,0,52,0],m:[69,0,70,69,68,0,69,0,72,0,70,0,69,0,68,0,69,0,70,69,68,0,65,0,64,0,65,0,64,0,0,0]},
 davul:{bpm:96,tur:'triangle',d:'K..tt.K.tt..K.tt',b:[0],m:[0]},
 boga:{bpm:160,tur:'square',d:'k.z.t.z.k.z.t.zz',b:[40,0,40,40,41,0,40,0,40,0,40,40,38,0,39,0],m:[64,0,65,0,68,0,65,0,64,0,0,0,0,0,0,0,64,0,65,0,68,0,71,0,69,68,65,0,64,0,0,0]}
}
export const vurusSuresi=k=>{const e=EZGI[k];return 60/e.bpm/4}
// Davulcunun güm vuruşları: t saniyesinde son "K"dan bu yana geçen süre
export function sonVurus(k,t){const e=EZGI[k],s=60/e.bpm/4,n=e.d.length,i=Math.floor(t/s);for(let j=0;j<n;j++)if(/k/i.test(e.d[((i-j)%n+n)%n]))return t-(i-j)*s;return 9}
export function kovalaSes(ctx){
 const AC=()=>{const a=ctx.getAC?.();return a&&a.state==='running'?a:null}
 let ac0=null,cik=null,suz=null,pan=null,ez=null,sonraki=0,adim=0
 function hat(ac){if(ac0===ac)return;ac0=ac;cik=ac.createGain();cik.gain.value=0;suz=ac.createBiquadFilter();suz.type='lowpass';suz.frequency.value=1200;pan=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();cik.connect(suz).connect(pan).connect(ac.destination)}
 const ton=(ac,o,{tur='sine',f=200,f2=0,g=.2,d=.2,t=ac.currentTime,a=.005})=>{const q=ac.createOscillator(),k=ac.createGain();q.type=tur;q.frequency.setValueAtTime(f,t);if(f2)q.frequency.exponentialRampToValueAtTime(f2,t+d);k.gain.setValueAtTime(.0001,t);k.gain.exponentialRampToValueAtTime(g,t+a);k.gain.exponentialRampToValueAtTime(.0001,t+d);q.connect(k).connect(o);q.start(t);q.stop(t+d+.03)}
 const hisir=(ac,o,{tur='highpass',f=3000,f2=0,q=1,g=.1,d=.06,t=ac.currentTime,a=.003})=>{if(!ac.noise)return;const s=ac.createBufferSource(),z=ac.createBiquadFilter(),k=ac.createGain();s.buffer=ac.noise;s.loop=true;z.type=tur;z.Q.value=q;z.frequency.setValueAtTime(f,t);if(f2)z.frequency.exponentialRampToValueAtTime(f2,t+d);k.gain.setValueAtTime(.0001,t);k.gain.exponentialRampToValueAtTime(g,t+a);k.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(z).connect(k).connect(o);s.start(t,Math.random()*1.5);s.stop(t+d+.03)}
 function vur(ac,c,t){
  if(c==='k'||c==='K'){ton(ac,cik,{f:c==='K'?105:130,f2:42,g:c==='K'?.95:.6,d:c==='K'?.42:.2,t});if(c==='K')hisir(ac,cik,{tur:'lowpass',f:900,g:.35,d:.07,t})}
  else if(c==='t')hisir(ac,cik,{tur:'bandpass',f:1900,q:1.2,g:.34,d:.09,t})
  else if(c==='z')hisir(ac,cik,{f:7000,g:.12,d:.04,t})
  else if(c==='a')for(const x of [0,.012,.026])hisir(ac,cik,{tur:'bandpass',f:1300,q:.9,g:.4,d:.1,t:t+x})}
 // sesli harf: testere dişi iki rezonanstan geçer. Kimsenin sesi değil, karikatür bir "eyyy"
 function hece(ac,{f=150,f2=190,f3=120,d=1,g=.5,A=[[520,400],[1750,2150]]}){const t=ac.currentTime,o=ac.createOscillator(),k=ac.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f2,t+d*.35);o.frequency.linearRampToValueAtTime(f3,t+d);k.gain.setValueAtTime(.0001,t);k.gain.exponentialRampToValueAtTime(g,t+.05);k.gain.setValueAtTime(g,t+d*.7);k.gain.exponentialRampToValueAtTime(.0001,t+d);for(const [a,b] of A){const z=ac.createBiquadFilter();z.type='bandpass';z.Q.value=7;z.frequency.setValueAtTime(a,t);z.frequency.linearRampToValueAtTime(b,t+d);o.connect(z).connect(k)}k.connect(pan);o.start(t);o.stop(t+d+.05)}
 const B=(n,v,o={})=>ctx.bank.play(n,{vol:v,pan:pan?.pan?.value||0,...o})
 const SES={
  ey(ac,g){hece(ac,{g:1.1*g,d:1.15});hece(ac,{f:152,f2:193,f3:122,g:.5*g,d:1.2})},
  pike(ac,g){ton(ac,pan,{tur:'sawtooth',f:1900,f2:900,g:.16*g,d:.8,a:.05});hisir(ac,pan,{tur:'bandpass',f:3200,f2:1500,q:5,g:.5*g,d:.8,a:.04})},
  tempo(ac,g){for(let i=0;i<3;i++)ton(ac,pan,{f:2300+i*260,f2:3300,g:.16*g,d:.09,t:ac.currentTime+i*.12})},
  kukre(ac,g){B('roar',1*g,{rate:.8,jitter:.02});B('growl',.9*g,{rate:.6,delay:.1})},
  terlik(ac,g){B('swing',.7*g,{rate:.9})},
  boga(ac,g){B('moo',1*g,{rate:.72});B('snort',.9*g,{rate:.8,delay:.25})},
  vurus(ac,g){B('impact_wood_heavy',.6*g,{rate:.6})},
  yayin(ac,g){for(const [i,f] of [660,880,1320].entries())ton(ac,pan,{tur:'square',f,g:.07*g,d:.14,t:ac.currentTime+i*.1})}
 }
 return {
  basla(k){ez=EZGI[k]||null;sonraki=0;adim=0},
  dur(){ez=null;if(cik&&ac0)cik.gain.setTargetAtTime(0,ac0.currentTime,.15)},
  // g: yakınlık 0..1, acik: arada duvar yoksa 1, p: sağ-sol, hizli: kovalarken 1, kis: televizyon çalarken ezgi susar
  kare({g=0,acik=1,p=0,hizli=0,kis=0,t0=null}){
   const ac=AC();if(!ac)return;hat(ac);const mz=(window.gsettings||{}).music??1
   cik.gain.setTargetAtTime(.34*g*mz*(1-kis),ac.currentTime,.12);suz.frequency.setTargetAtTime(acik?9000:700+1500*g,ac.currentTime,.15);if(pan.pan)pan.pan.setTargetAtTime(max(-.9,min(.9,p)),ac.currentTime,.06)
   if(!ez||g<=0)return void(sonraki=0);const s=60/(ez.bpm*(1+.10*hizli*(ez===EZGI.davul?0:1)))/4
   if(sonraki<ac.currentTime-.3){sonraki=ac.currentTime+.05;if(t0!==null){adim=Math.ceil(t0/s);sonraki+=adim*s-t0-.05;if(sonraki<ac.currentTime)sonraki=ac.currentTime}}
   while(sonraki<ac.currentTime+.18){const i=adim++,c=ez.d[i%ez.d.length],b=ez.b[i%ez.b.length],m=ez.m[i%ez.m.length];vur(ac,c,sonraki);if(b)ton(ac,cik,{tur:'triangle',f:hz(b),g:.5,d:s*1.7,t:sonraki});if(m){ton(ac,cik,{tur:ez.tur,f:hz(m),g:.13,d:s*1.9,t:sonraki});ton(ac,cik,{tur:ez.tur,f:hz(m)*1.006,g:.08,d:s*1.7,t:sonraki})}sonraki+=s}},
  bagir(k,g=1){const ac=AC();if(!ac)return;hat(ac);SES[k]?.(ac,g*((window.gsettings||{}).sfx??1))},
  cizirti(d=.5,g=.3){const ac=AC();if(!ac)return;hisir(ac,ac.destination,{tur:'bandpass',f:2600,q:.5,g,d,a:.01})}
 }
}
// ── köşedeki televizyon: YouTube'un kendi oynatıcısı, üstü örtülmez, küçültülmez (en az 200 piksel). Açılmayan video atlanır.
export function televizyon(kutu){
 let no=0,oyn=null,hazir=false,durum='yok',ses=0,sonSes=-1,bekci=0,susuk=false
 const ac=(liste,i=0)=>{kapat();if(!liste?.length||i>=liste.length)return;const [id,bas]=[liste[i]].flat(),n=++no,sonra=()=>{if(n===no)ac(liste,i+1)}
  durum='bekle';kutu.classList.add('on');const f=document.createElement('iframe');f.title='Kovalayanın yayını · YouTube';f.allow='autoplay; encrypted-media';f.referrerPolicy='strict-origin-when-cross-origin'
  f.src='https://www.youtube.com/embed/'+id+'?'+new URLSearchParams({enablejsapi:'1',autoplay:'1',controls:'1',playsinline:'1',rel:'0',origin:location.origin,start:String(bas||0)})
  kutu.querySelector('.ek').replaceChildren(f);bekci=setTimeout(sonra,11000)
  loadPlayer().then(YT=>{if(n!==no)return;oyn=new YT.Player(f,{events:{
   onReady:e=>{if(n!==no)return;hazir=true;oyn=e.target;oyn.setVolume(0);sonSes=-1;if(!susuk)oyn.playVideo()},
   onStateChange:e=>{if(n!==no)return;if(e.data===1){clearTimeout(bekci);durum='caliyor';if(susuk)oyn.pauseVideo()}if(e.data===0)oyn.seekTo(bas||0,true),oyn.playVideo()},
   onError:sonra,onAutoplayBlocked:()=>{if(n===no)kapat()}}})}).catch(()=>{if(n===no)kapat()})}
 function kapat(){no++;clearTimeout(bekci);hazir=false;durum='yok';try{oyn?.destroy()}catch{}oyn=null;kutu.classList.remove('on');kutu.querySelector('.ek').replaceChildren()}
 return {ac,kapat,get caliyor(){return durum==='caliyor'&&!susuk},get durum(){return durum},
  kare(dt,hedef){ses+=(hedef-ses)*min(1,dt*5);const v=round(max(0,min(100,ses*100)));if(hazir&&v!==sonSes){sonSes=v;try{oyn.setVolume(v)}catch{}}},
  sus(v){if(v===susuk)return;susuk=v;if(hazir)try{v?oyn.pauseVideo():oyn.playVideo()}catch{}}}
}
