import * as T from './three.js'
import {net} from './net.js'
// ═══════════════ v39 şakalar ═══════════════
// Bakılan oyuncuya yapılan şakalar ve komik sesler. Hedefi şakayı yapan seçer, aynı haritadaki herkes aynı olayı oynatır:
//   net.yakin('saka',[şaka, hedef pid ya da 0, yön x, y, z])
// Kurbanın ekranı ve hareketi yalnız kurbanın tarayıcısında etkilenir; maçta, masada, araçta düşürmez ve döndürmez (ctx.mesgul).
const {sin,cos,min,max,hypot,random:rnd,PI:pi}=Math
// [kimlik, ad, simge, açıklama, menzil (0: hedefsiz), bekleme sn]
export const SAKALAR=[
 ['tukur','Tükür','droplets','Baktığın kişinin suratına',8,.7],
 ['horn','Air horn','volume-2','Yakındakiler yerinden sıçrar',0,1.6],
 ['pasta','Yüze pasta','cake-slice','Ekranı kremayla kaplanır',10,1.2],
 ['tokat','Tokat','hand','Yanındakini kendi etrafında döndürür',2.6,.9],
 ['kafa','Koca kafa','person-standing','20 saniye balon kafa. Boşa bakarsan sana olur',12,1],
 ['kagit','Beni tekmele','kick','Sırtına kâğıt yapışır, kendisi görmez',3.2,1],
 ['dans','Zorla dans','music','Baktığın kişi dans eder',10,2],
 ['gegir','Geğir','wind','Yakındakiler duyar',0,.8],
 ['trombon','Hüzünlü trombon','music','Vah vah vah vaaah',0,2.5],
 ['gulme','Gülme efekti','users','Dizilerdeki kalabalık',0,2],
 ['badum','Ba dum tss','circle-dot','Kötü espriden sonra',0,1.2],
 ['alkis','Alkış','party-popper','Kalabalık alkışlar',0,2]
]
const TANIM=new Map(SAKALAR.map(s=>[s[0],s]))
export function makeSaka(ctx){
 const {scene,cam,P,hero,bank,chaos,notify}=ctx,v=new T.Vector3(),d=new T.Vector3(),son={},V3=(x,y,z)=>new T.Vector3(x,y,z)
 // ── ses
 const ses=(k,f)=>{const ac=ctx.ac();if(!ac||ac.state!=='running'||k<.02)return;const g=ac.createGain();g.gain.value=k;g.connect(ac.destination);f(ac,g,ac.currentTime+.01);setTimeout(()=>g.disconnect(),6000)}
 const ton=(ac,o,{t=0,tip='sine',f=440,f2=0,g=.2,s=.2,at=.008,vib=0,al=0,q=1})=>{const os=ac.createOscillator(),gn=ac.createGain();os.type=tip;os.frequency.setValueAtTime(f,t);if(f2)os.frequency.exponentialRampToValueAtTime(f2,t+s);if(vib){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.5;lg.gain.value=vib;l.connect(lg).connect(os.frequency);l.start(t);l.stop(t+s)}gn.gain.setValueAtTime(.0001,t);gn.gain.linearRampToValueAtTime(g,t+at);gn.gain.setValueAtTime(g,t+max(at,s*.75));gn.gain.linearRampToValueAtTime(.0001,t+s);let son=os;if(al){const b=ac.createBiquadFilter();b.type='bandpass';b.frequency.value=al;b.Q.value=q;os.connect(b);son=b}son.connect(gn).connect(o);os.start(t);os.stop(t+s+.02)}
 const hisir=(ac,o,{t=0,tip='bandpass',f=1000,f2=0,q=1,g=.2,s=.2,at=.004})=>{if(!ac.noise)return;const b=ac.createBufferSource(),fl=ac.createBiquadFilter(),gn=ac.createGain();b.buffer=ac.noise;b.loop=true;fl.type=tip;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+s);fl.Q.value=q;gn.gain.setValueAtTime(.0001,t);gn.gain.linearRampToValueAtTime(g,t+at);gn.gain.exponentialRampToValueAtTime(.0001,t+s);b.connect(fl).connect(gn).connect(o);b.start(t,rnd());b.stop(t+s+.02)}
 const SES={
  tukur:k=>ses(k,(ac,o,t)=>{for(let i=0;i<5;i++)hisir(ac,o,{t:t+i*.045,f:520+i*60,q:3,g:.3,s:.05});hisir(ac,o,{t:t+.27,tip:'highpass',f:1500,g:.5,s:.09});ton(ac,o,{t:t+.27,f:240,f2:90,g:.25,s:.07})}),
  horn:k=>ses(k,(ac,o,t)=>{for(const [b,s] of [[0,.13],[.18,.13],[.36,.13],[.54,1]])for(const [f,g] of [[466,.13],[587,.12],[698,.11],[471,.09],[1174,.04]])ton(ac,o,{t:t+b,tip:'sawtooth',f:f*.94,f2:f,g,s,at:.012})}),
  trombon:k=>ses(k,(ac,o,t)=>{[[311,0,.36],[293,.42,.36],[277,.84,.36],[261,1.26,1.3]].forEach(([f,b,s],i)=>{ton(ac,o,{t:t+b,tip:'sawtooth',f:f/2,f2:i===3?f/2*.93:f/2,g:.3,s,at:.05,vib:i===3?5:0});ton(ac,o,{t:t+b,tip:'square',f:f/2,g:.22,s,at:.05,al:900,q:2,vib:i===3?5:0})})}),
  gulme:k=>ses(k,(ac,o,t)=>{for(let i=0;i<13;i++){const f0=i%2?115+rnd()*50:210+rnd()*110,b=rnd()*.25,h=.17+rnd()*.05,n=6+(rnd()*5|0);for(let j=0;j<n;j++)for(const [al,g] of [[760,.10],[1250,.06]])ton(ac,o,{t:t+b+j*h,tip:'sawtooth',f:f0*(1.12-j*.03),f2:f0*(.92-j*.03),g:g*(1-j/n*.6),s:h*.62,at:.02,al,q:4})}}),
  badum:k=>ses(k,(ac,o,t)=>{for(const [b,f] of [[0,210],[.16,210],[.36,120]]){ton(ac,o,{t:t+b,f,f2:f*.5,g:.5,s:.16});hisir(ac,o,{t:t+b,f:1800,g:.22,s:.07})}hisir(ac,o,{t:t+.56,tip:'highpass',f:6000,g:.4,s:1.1})}),
  tokat:k=>ses(k,(ac,o,t)=>{hisir(ac,o,{t,tip:'highpass',f:1100,g:.9,s:.07,at:.001});hisir(ac,o,{t,f:900,q:.8,g:.6,s:.11,at:.001});ton(ac,o,{t,f:190,f2:80,g:.35,s:.08})}),
  vik:k=>ses(k,(ac,o,t)=>{ton(ac,o,{t,tip:'triangle',f:300,f2:1100,g:.22,s:.28})}),
  sonuk:k=>ses(k,(ac,o,t)=>{ton(ac,o,{t,tip:'sawtooth',f:900,f2:120,g:.1,s:.8,vib:40,al:900})})
 }
 const kis=p=>{const m=hypot(p.x-P.x,p.y-P.y,p.z-P.z);return m>26?0:min(1,1.15/(1+m*.14))*(1-m/26)}
 // ── kişiler
 const kemik=new WeakMap(),kafaKemik=o=>{let b=kemik.get(o);if(b){for(let q=b;q;q=q.parent)if(q===o)return b}b=null;o.traverse(q=>{if(!b&&q.isBone&&/^(mixamorig)?_?head$/i.test(q.name.replace(/[.:]/g,'')))b=q});if(b)kemik.set(o,b);return b}
 const kisi=pid=>{if(pid===net.pid||pid==='ben')return {pid,ben:1,ad:ctx.ad(),o:hero,p:P};const q=ctx.peers().get(pid);return q&&{pid,ad:q.name,o:q.actor.object,p:q.actor.object.position}}
 const kafa=(k,out)=>{const b=kafaKemik(k.o);if(b){b.updateWorldMatrix(true,false);out.setFromMatrixPosition(b.matrixWorld);if(hypot(out.x-k.p.x,out.z-k.p.z)<1.6)return out.y+=.09,out}return out.set(k.p.x,k.p.y+1.62,k.p.z)}
 const ileri=(k,out)=>{const f=k.o.rotation.y;return out.set(-sin(f),0,-cos(f))}
 // Kâğıdın yeri gövdeden alınır: duruş animasyonu sırtı karakterin yönüne göre çevirir. d'ye sırtın dışarı bakan yönünü yazar.
 const omuzlar=new WeakMap(),sl=V3(),sr=V3(),sirt=(k,out,d)=>{let c=omuzlar.get(k.o);if(c)for(let q=c[0];q!==k.o;q=q.parent)if(!q){c=null;break}
  if(!c){c=[null,null];k.o.traverse(q=>{const m=q.isBone&&/^upperarm_([lr])$/i.exec(q.name);if(m)c[m[1].toLowerCase()==='l'?0:1]||=q});if(!c[0]||!c[1])return false;omuzlar.set(k.o,c)}
  for(const b of c)b.updateWorldMatrix(true,false);sl.setFromMatrixPosition(c[0].matrixWorld);sr.setFromMatrixPosition(c[1].matrixWorld);out.addVectors(sl,sr).multiplyScalar(.5);sr.sub(sl);const f=ileri(k,d),x=sr.z,z=-sr.x,n=hypot(x,z)||1,y=x*f.x+z*f.z>0?-1:1;d.set(x/n*y,0,z/n*y);return hypot(out.x-k.p.x,out.z-k.p.z)<1.6}
 // bakışa en yakın oyuncu: uzaklaştıkça açı daralır, yakında geniş
 function hedef(menzil){let b=null,bd=9;cam.getWorldDirection(d);for(const [pid,q] of ctx.peers()){if(!q.actor.object.visible||!!q.pose[8]!==ctx.garden())continue;const k=kisi(pid);kafa(k,v);const m=hypot(k.p.x-P.x,k.p.y-P.y,k.p.z-P.z);if(m>menzil)continue;v.y-=.35;v.sub(cam.position);const l=v.length(),u=v.dot(d);if(u<=0)continue;const yan=Math.sqrt(max(0,l*l-u*u));if(yan>.75+l*.05)continue;const s=yan+m*.12;if(s<bd){bd=s;b=pid}}return b}
 function yap(k,pid){const s=TANIM.get(k);if(!s||!ctx.hazir())return false;const t=performance.now();if(t<(son[k]||0))return false
  let h=s[4]?pid||hedef(s[4]):0;if(k==='kafa'&&!h)h=net.mode?net.pid:'ben'
  if(!h&&['tokat','kagit','dans'].includes(k)){notify(k==='dans'?'Birine bakman gerek.':'Birinin yanına git ve ona bak.',1400);return false}
  son[k]=t+s[5]*1000;cam.getWorldDirection(d);const y=[d.x,d.y,d.z].map(q=>Math.round(q*100)/100);if(net.mode)net.yakin('saka',[k,h||0,...y]);oyna(net.mode?net.pid:'ben',k,h||0,y);return true}
 net.on('saka',(q,from)=>{if(!Array.isArray(q)||!TANIM.has(q[0])||from===net.pid||!ctx.gorunur())return;const p=ctx.peers().get(from);if(!p||!!p.pose[8]!==ctx.garden())return;const y=[2,3,4].map(i=>Number.isFinite(q[i])?max(-1,min(1,q[i])):0);if(!y.some(Boolean))y[2]=1;oyna(from,q[0],typeof q[1]==='string'?q[1]:0,y)})
 // ── olaylar
 const ucan=[],yapisik=[],kafalar=new Map()
 const M={tukuruk:new T.MeshStandardMaterial({color:'#d8efb4',roughness:.12,transparent:true,opacity:.86}),krema:new T.MeshStandardMaterial({color:'#fff6e2',roughness:.65}),hamur:new T.MeshStandardMaterial({color:'#c98b46',roughness:.8}),visne:new T.MeshStandardMaterial({color:'#c4142c',roughness:.25})}
 const K1=new T.SphereGeometry(1,12,8),pastaG=new T.CylinderGeometry(.15,.12,.045,24),kremaG=new T.SphereGeometry(.14,20,10,0,pi*2,0,pi/2)
 const parca=(g,m,x,y,z,sx,sy=sx,sz=sx)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o}
 const damla=()=>{const g=new T.Group();g.add(parca(K1,M.tukuruk,0,0,0,.032,.026,.045),parca(K1,M.tukuruk,.03,.02,.05,.014),parca(K1,M.tukuruk,-.02,-.015,.08,.01));return g}
 const pasta=()=>{const g=new T.Group();g.add(new T.Mesh(pastaG,M.hamur),parca(kremaG,M.krema,0,.018,0,1,.55,1),parca(K1,M.visne,0,.1,0,.024));return g}
 // yüzdeki kalıntı: +z yüzden dışarı bakar
 const yuzTukuruk=()=>{const g=new T.Group();g.add(parca(K1,M.tukuruk,.02,.03,0,.034,.03,.014),parca(K1,M.tukuruk,.015,-.02,0,.014,.05,.01),parca(K1,M.tukuruk,-.04,.05,0,.014,.014,.01),parca(K1,M.tukuruk,.055,-.01,0,.011,.025,.008));return g}
 const yuzKrema=()=>{const g=new T.Group();for(let i=0;i<13;i++){const a=i*2.4,r=.017*Math.sqrt(i)*1.9;g.add(parca(K1,M.krema,cos(a)*r,sin(a)*r,-r*.35,.046+rnd()*.014,.05,.026))}g.add(parca(K1,M.visne,.01,-.02,.04,.02));return g}
 let kagitM=null;const kagit=()=>{if(!kagitM){const c=document.createElement('canvas');c.width=256;c.height=192;const g=c.getContext('2d');g.fillStyle='#fff7c9';g.fillRect(0,0,256,192);g.fillStyle='#d8d2a0';g.fillRect(104,0,48,20);g.fillStyle='#c0182a';g.textAlign='center';g.font='900 58px Outfit, Arial';g.fillText('BENİ',128,88);g.fillText('TEKMELE',128,150,236);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;kagitM=new T.MeshStandardMaterial({map:t,roughness:.9,side:T.DoubleSide})}return new T.Mesh(kagitG,kagitM)},kagitG=new T.PlaneGeometry(.3,.225)
 const sil=o=>o.removeFromParent()
 function yapis(k,tur,o,omur){for(let i=yapisik.length-1;i>=0;i--)if(yapisik[i].pid===k.pid&&yapisik[i].tur===tur){sil(yapisik[i].o);yapisik.splice(i,1)}if(yapisik.length>30)sil(yapisik.shift().o);scene.add(o);yapisik.push({pid:k.pid,tur,o,t:omur})}
 const serp=(p,c,n,h,s=.03)=>{for(let i=0;i<n;i++)chaos.bits.emit(p.x,p.y,p.z,(rnd()-.5)*h,rnd()*h*.6,(rnd()-.5)*h,{color:c,s,life:.6+rnd()*.5,g:7,d:1})}
 const yildiz=p=>{for(let i=0;i<14;i++){const a=i/14*pi*2;chaos.sparks.emit(p.x,p.y+.15,p.z,cos(a)*1.6,.6+rnd(),sin(a)*1.6,{color:'#ffd23f',s:.05,life:.6,g:2,d:1.5})}}
 function vur(m){const h=m.h&&kisi(m.h),y=m.o.position;if(m.k==='tukur'){bank.play('squelch',{vol:.7*kis(y)});serp(y,'#d8efb4',9,1.6,.018);if(h){yapis(h,'tukuruk',yuzTukuruk(),25);if(h.ben){ekran('tukur');notify(m.ad+' suratına tükürdü.',2200)}}}
  else{bank.play('squelch',{vol:.9*kis(y),rate:.7});serp(y,'#fff6e2',26,3,.035);serp(y,'#c98b46',8,2.4,.03);if(h){yapis(h,'krema',yuzKrema(),30);if(h.ben){ekran('pasta');ctx.salla(.5);notify(m.ad+' yüzüne pasta yapıştırdı.',2200)}else chaos.floatText('ŞLAP!',y.x,y.y+.3,y.z,true)}}}
 function oyna(kim,k,hp,y){const a=kisi(kim);if(!a)return;const h=hp?kisi(hp):null,g=kis(a.p);if(hp&&!h)return
  if(k==='tukur'||k==='pasta'){const p=kafa(a,V3()),f=V3(...y).normalize();p.addScaledVector(f,.22);p.y-=k==='tukur'?.03:.18;const o=k==='tukur'?damla():pasta();o.position.copy(p);if(k==='pasta')o.rotation.set(pi/2,0,0);scene.add(o);const bek=k==='tukur'?.27:.05;o.visible=false;ucan.push({k,o,h:hp,ad:a.ad,bas:p.clone(),hiz:f.multiplyScalar(k==='tukur'?8:9),t:-bek,s:0});if(k==='tukur')SES.tukur(g*.9);else bank.play('slingshot',{vol:.4*g,rate:.7});return}
  if(k==='tokat'){SES.tokat(g);const p=kafa(h,V3());yildiz(p);chaos.floatText('ŞAK!',p.x,p.y+.3,p.z,true);if(h.ben){ctx.salla(.8);notify(a.ad+' sana tokat attı.',2000);if(!ctx.mesgul()){donus=.65;if(rnd()<.35)setTimeout(()=>ctx.dusur(),620)}}if(a.ben)ctx.elSalla?.();return}
  if(k==='kafa'){const p=kafa(h,V3());SES.vik(kis(h.p));kafalar.set(h.pid,{t:20});if(h.ben&&!a.ben)notify(a.ad+' kafanı şişirdi.',2200);chaos.floatText('Koca kafa',p.x,p.y+.7,p.z);return}
  if(k==='kagit'){bank.play('paper',{vol:.5*g});if(!h.ben)yapis(h,'kagit',kagit(),90);if(a.ben)notify('Kâğıt yapıştı. '+h.ad+' göremiyor.',2000);return}
  if(k==='dans'){SES.badum(g*.5);if(h.ben){if(!ctx.mesgul())ctx.dans();notify(a.ad+' seni dansa kaldırdı.',2000)}return}
  const p=kafa(a,V3())
  if(k==='horn'){SES.horn(g);if(!ctx.garden())ctx.korna?.();for(let i=0;i<22;i++){const q=(rnd()-.5)*.9,f=V3(...y);chaos.bits.emit(p.x+f.x*.3,p.y-.1,p.z+f.z*.3,f.x*5+q*2,rnd()*1.2,f.z*5+q*2,{color:i%2?'#ffffff':'#ffd23f',s:.03,life:.4,g:0,d:3})}chaos.floatText('BWAAAAP!',p.x,p.y+.35,p.z,true);if(!a.ben&&hypot(a.p.x-P.x,a.p.y-P.y,a.p.z-P.z)<6)ctx.salla(.55);return}
  if(k==='gegir'){bank.play('burp',{vol:.95*g,rate:.85+rnd()*.2})||SES.sonuk(g);serp(p,'#b9c96a',6,.8,.03);return}
  if(k==='alkis'){bank.play('crowd',{vol:.7*g});return}
  SES[k]?.(g)}
 // ── kurbanın ekranı: tükürük ve pasta lekeleri
 const el=document.createElement('div');el.id='sakaEkran';el.style.cssText='position:fixed;inset:0;z-index:38;pointer-events:none;overflow:hidden';document.body.append(el)
 // Oyunun ortası açık kalır: lekeler kenarlara düşer, küçüktür, kendi ağırlığıyla süzülüp gider.
 // Her leke ayrı bir resimdir ve bir kez çizilir; yalnız yeri, boyu ve saydamlığı değişir (bunu ekran kartı yapar).
 const lekeC=(R,renk,akma)=>{const S=2,w=Math.ceil(R*2.6),h=Math.ceil(R*2.6+akma),c=document.createElement('canvas');c.width=w*S;c.height=h*S;c.style.cssText='position:absolute;left:0;top:0;width:'+w+'px;height:'+h+'px;margin:'+(-R*1.3)+'px 0 0 '+(-R*1.3)+'px;transform-origin:50% '+R*1.3+'px;will-change:transform,opacity';const g=c.getContext('2d');g.scale(S,S);g.translate(R*1.3,R*1.3)
  const f=rnd()*7,yol=k=>{const p=new Path2D();for(let i=0;i<=80;i++){const a=i/80*pi*2,q=R*k*(.9+.07*sin(a*3+f)+.05*cos(a*5+f*2)+.03*sin(a*9+f));p[i?'lineTo':'moveTo'](cos(a)*q,sin(a)*q)}return p},[ic,orta,dis,golge]=renk
  if(akma)for(const [x,l,k] of [[-.42,.45,.15],[.05,1,.2],[.46,.62,.13]]){const W=R*k,L=R*.7+akma*l*.8,q=g.createLinearGradient(x*R-W,0,x*R+W,0);q.addColorStop(0,dis);q.addColorStop(.4,ic);q.addColorStop(1,dis);g.fillStyle=q;g.beginPath();g.moveTo(x*R-W*1.7,R*.4);g.quadraticCurveTo(x*R-W*.8,R*.8,x*R-W*.8,L);g.arc(x*R,L,W*.95,pi,0,true);g.quadraticCurveTo(x*R+W*.8,R*.8,x*R+W*1.7,R*.4);g.fill()}
  g.shadowColor=golge;g.shadowBlur=R*.14*S;g.shadowOffsetY=R*.05*S;const q=g.createRadialGradient(-R*.25,-R*.3,R*.05,0,0,R);q.addColorStop(0,ic);q.addColorStop(.6,orta);q.addColorStop(1,dis);g.fillStyle=q;g.fill(yol(1));g.shadowColor='transparent'
  g.fillStyle='#ffffffc8';g.beginPath();g.ellipse(-R*.36,-R*.42,R*.2,R*.09,-.6,0,7);g.fill();g.beginPath();g.arc(-R*.08,-R*.58,R*.05,0,7);g.fill();return c}
 // x,y ekran yüzdesi; bx,by çıkış noktası; g gecikme, s süre (ms), d ne kadar süzülür (px)
 function leke(c,{x,y,bx=x,by=y,g=0,s=2400,d=120,don=0}){const W=innerWidth,H=innerHeight,a=(X,Y,k,ky=k)=>'translate('+(X*W).toFixed(1)+'px,'+(Y*H).toFixed(1)+'px) rotate('+don+'deg) scale('+k+','+ky+')';el.append(c);c.style.opacity=0
  c.animate([{transform:a(bx,by,.25),opacity:0,offset:0,easing:'cubic-bezier(.15,.8,.3,1)'},{transform:a(x,y,1.16,.94),opacity:1,offset:.07,easing:'ease-in-out'},{transform:a(x,y,1),opacity:1,offset:.16,easing:'cubic-bezier(.5,0,.75,.5)'},{transform:a(x,y+d*.45/H,.97,1.1),opacity:.95,offset:.62,easing:'linear'},{transform:a(x,y+d/H,.88,1.22),opacity:0,offset:1}],{duration:s,delay:g,fill:'backwards'}).onfinish=()=>c.remove();setTimeout(()=>c.remove(),g+s+400)}
 function ekran(tur){while(el.childElementCount>26)el.firstChild.remove();const B=min(innerWidth,innerHeight),yan=rnd()<.5?0:1
  if(tur==='tukur'){const R=['#f6ffe4e8','#d9ecb4d0','#b3cf86c4','#3a4a1c55'],x=yan?.76+rnd()*.08:.16+rnd()*.08,y=.24+rnd()*.12;leke(lekeC(B*.085,R,B*.12),{x,y,bx:.5,by:.42,s:2600,d:B*.34})
   for(let i=0;i<5;i++){const a=i*1.26+rnd(),u=.1+rnd()*.07;leke(lekeC(B*(.012+rnd()*.018),R,0),{x:x+cos(a)*u*.6,y:y+sin(a)*u,bx:x,by:y,g:40+i*18,s:1500+rnd()*700,d:B*.1})}}
  else{const R=['#fffef8','#fdf3d8','#ecd9b0','#5a3c1455'],H_=['#e9b06a','#c98b46','#99652a','#3a220a55']
   // ortadan kenarlara saçılan krema; ortası çeyrek saniyede açılır
   for(let i=0;i<11;i++){const a=i/11*pi*2+rnd()*.3;leke(lekeC(B*(.07+rnd()*.06),R,i%2?B*.07:0),{x:.5+cos(a)*(.43+rnd()*.05),y:.47+sin(a)*(.4+rnd()*.05),bx:.5,by:.47,g:i*9,s:2100+rnd()*900,d:B*(.2+rnd()*.25),don:0})}
   for(let i=0;i<7;i++){const a=rnd()*7;leke(lekeC(B*(.01+rnd()*.014),H_,0),{x:.5+cos(a)*.38,y:.47+sin(a)*.34,bx:.5,by:.47,g:20+i*12,s:1400+rnd()*600,d:B*.4})}}}
 // ── kare
 let donus=0;const q0=V3()
 function update(dt){
  if(donus>0){const f=t=>{t=1-max(0,t)/.65;return t*t*(3-2*t)},o=f(donus);donus-=dt;ctx.dondur((f(donus)-o)*pi*2)}
  for(let i=ucan.length-1;i>=0;i--){const m=ucan[i];m.t+=dt;if(m.t<0)continue;m.o.visible=true;const h=m.h&&kisi(m.h);if(m.h&&!h){sil(m.o);ucan.splice(i,1);continue}
   if(h){kafa(h,q0);const L=max(.12,m.bas.distanceTo(q0)/(m.k==='tukur'?11:10)),u=min(1,m.t/L);m.o.position.lerpVectors(m.bas,q0,u);m.o.position.y+=sin(u*pi)*.12*L*4;if(u>=1){vur(m);sil(m.o);ucan.splice(i,1);continue}}
   else{m.hiz.y-=9*dt;m.o.position.addScaledVector(m.hiz,dt);if(m.o.position.y<=ctx.zemin(m.o.position)+.03||m.t>2.2){m.o.position.y=max(m.o.position.y,ctx.zemin(m.o.position)+.03);vur(m);sil(m.o);ucan.splice(i,1);continue}}
   if(m.k==='pasta')m.o.rotation.z+=dt*7;else m.o.lookAt(q0.copy(m.o.position).add(m.hiz))}
  for(let i=yapisik.length-1;i>=0;i--){const y=yapisik[i],k=kisi(y.pid);y.t-=dt;if(y.t<=0||!k){sil(y.o);yapisik.splice(i,1);continue}y.o.visible=k.o.visible;if(!k.o.visible)continue;ileri(k,d);const s=y.t<1?y.t:1,b=kafalar.get(y.pid)?.s||1
   if(y.tur==='kagit'){if(!sirt(k,v,d)){ileri(k,d).negate();kafa(k,v);v.y-=.2}y.o.position.set(v.x+d.x*.24,v.y-.2,v.z+d.z*.24);y.o.rotation.set(0,Math.atan2(d.x,d.z),.07)}
   else{kafa(k,v);y.o.position.set(v.x+d.x*.135*b,v.y+(.02+(b-1)*.11),v.z+d.z*.135*b);y.o.rotation.set(0,k.o.rotation.y+pi,0);y.o.scale.setScalar(s*b)}}
  for(const [pid,q] of kafalar){q.t-=dt;const k=kisi(pid),b=k&&kafaKemik(k.o);if(!k){kafalar.delete(pid);continue}const hd=q.t>0?2.5:1;q.s=(q.s||1)+(hd-(q.s||1))*(1-Math.exp(-dt*7));if(q.t<=0&&q.s<1.02){b?.scale.setScalar(1);kafalar.delete(pid);continue}if(q.t<=0&&!q.b){q.b=1;SES.sonuk(kis(k.p))}b?.scale.setScalar(q.s*(1+.03*sin(q.t*9)))}
 }
 const menu=()=>SAKALAR.map(([k,ad,ic,sub])=>({label:ad,icon:ic,sub,act:()=>yap(k)}))
 return {mesgul:ctx.mesgul,yap,menu,update,hedef,liste:SAKALAR,ekran,durum:()=>({ucan:ucan.length,yapisik:yapisik.map(y=>y.pid+':'+y.tur),kafa:[...kafalar.keys()],ekran:el.childElementCount,donus}),SES}
}
