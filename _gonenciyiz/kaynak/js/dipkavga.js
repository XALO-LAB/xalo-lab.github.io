import {dk} from './dokun.js'
import * as T from './three.js'
import {net} from './net.js'
import {SEA} from './marmara.js'
import {saplak,supur,kap,KOKB} from './dede.js'
// ═══════════════ v55 Dip Dede: kollar ve vapurun zincirleri ═══════════════
// Oyunun hâli odanın kv 'dip' nesnesinde: ev 1 kollar, 2 zincirler; k kolların, z zincirlerin kalan canı (0..1, kişi sayısı değişince oran korunur), te evrenin başı.
// Kartal'ı yürüten tarayıcı saldırı seçer, canı düşer. Saldırı bir kez gider, herkes aynı kolu saatten aynı yerde çizer. Yaralanmaya herkes kendisi karar verir.
// net.yakin('dip',[iş,...])  s kol tür x z t0 pid yük   saldırı      v ne i n       vuruldu (ne: k kol, z zincir)
//                            y kol t0                   yakalandı    b kol          bıraktı      u 0/1  karışmak istemiyor
const {sin,cos,min,max,hypot,PI:pi,exp,abs,floor,random:rnd,sqrt}=Math,sik=(v,a,b)=>v<a?a:v>b?b:v,yum=(a,b,v)=>{const t=sik((v-a)/(b-a),0,1);return t*t*(3-2*t)}
const BOY=1.6,YER1={x:0,y:-25,z:-51},YER2={x:-2,y:-63.5,z:-49},EGIK=.05
const DIP=[2,3,4,5].map(i=>KOKB[i]),YUVA=[[-7.6,5.2,-11.5],[-3.4,7.2,-13.2],[3.4,7.2,-13.2],[7.6,5.2,-11.5]]
const KOLCAN=n=>500+300*n,ZINCAN=n=>520+280*n,SURE=[0,210,170]
const icerde=(x,z)=>z<-.3&&(x/8.4)**2+(z/10.1)**2<1
export function makeKavga({scene,P,bank,chaos,notify,puf,fight,salla,duduk,digerleri,sakin,vur,firlat,egil,engel,rahatsiz,isabet,islat,yay,ortam}){
 const S={ev:0,te:0,can:[1,1,1,1],zin:[1,1,1],uzak:false,tut:null,vurulan:0,aci:-9,son:0},uzaklar=new Set()
 let d=null,v=null,sirada=3,son='',kapT=-99,gonder=0,kirli=false,jet=null
 let uzk=3.5
 const birik=new Map(),K=[0,1,2,3].map(i=>({i,a:null,olu:-1,tepki:-9,f:.5,uc:Array.from({length:30},()=>new T.Vector3()),p0:Array.from({length:5},()=>new T.Vector3())}))
 const saat=()=>net.odada?net.saat():Date.now(),yu=()=>net.yurutur('k'),t_=()=>(saat()-S.te)/1000
 // ── yerdeki uyarılar
 const doku=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const serit=doku(256,512,(g,w,h)=>{g.fillStyle='rgba(255,40,24,.30)';g.fillRect(0,0,w,h);g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.strokeStyle='rgba(255,70,40,.55)';g.lineWidth=26;for(let y=-w;y<h+w;y+=84){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+w*.6);g.stroke()}g.restore();g.strokeStyle='#ff5a3c';g.lineWidth=16;g.strokeRect(8,8,w-16,h-16)})
 const daire=doku(512,512,(g,w)=>{const q=w/2;g.fillStyle='rgba(255,40,24,.28)';g.beginPath();g.arc(q,q,q-8,0,7);g.fill();g.strokeStyle='#ff5a3c';g.lineWidth=18;g.beginPath();g.arc(q,q,q-14,0,7);g.stroke();g.lineWidth=10;g.beginPath();g.arc(q,q,q*.5,0,7);g.stroke()})
 const yazili=(s,renk)=>doku(1024,360,(g,w,h)=>{g.fillStyle=renk+'44';g.fillRect(0,0,w,h);g.strokeStyle=renk;g.lineWidth=14;g.strokeRect(7,7,w-14,h-14);g.fillStyle='#fff';g.font='900 210px Outfit,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,w/2,h/2+12);g.fillStyle=renk;for(const q of [70,150,w-150,w-70]){g.beginPath();const y=s==='ZIPLA'?-1:1;g.moveTo(q-32,h/2-y*22);g.lineTo(q,h/2+y*30);g.lineTo(q+32,h/2-y*22);g.lineTo(q,h/2-y*2);g.fill()}})
 let yz=null;const yazilar=()=>yz??=[yazili('ZIPLA','#ff4a30'),yazili('EĞİL','#ffa51f')]
 const yere=()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-pi/2),new T.MeshBasicMaterial({map:serit,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.visible=false;m.renderOrder=3;scene.add(m);return m}
 for(const k of K){k.u=yere();k.dol=yere();k.dol.material.map=null;k.dol.material.color.set('#ff2a14')}
 // ── su ışını: iki iç içe boru
 const suM=[['#dff4fa',.55],['#ffffff',.8]].map(([c,o])=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false})),suG=new T.CylinderGeometry(1,.55,1,14,1,true).translate(0,.5,0),su=suM.map((m,i)=>{const q=new T.Mesh(suG,m);q.visible=false;q.frustumCulled=false;scene.add(q);return q})
 const jetY=yere();jetY.material.color.set('#7fd6ff')
 // ── zincir işaretleri: uzaktan görülsün
 const isT=doku(256,256,(g,w)=>{const q=w/2;g.strokeStyle='#d4ff1e';g.lineWidth=20;g.beginPath();g.arc(q,q,96,0,7);g.stroke();g.lineWidth=14;for(let i=0;i<4;i++){g.save();g.translate(q,q);g.rotate(i*pi/2);g.beginPath();g.moveTo(0,-124);g.lineTo(0,-72);g.stroke();g.restore()}})
 const isaret=[0,1,2].map(()=>{const s=new T.Sprite(new T.SpriteMaterial({map:isT,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));s.visible=false;s.renderOrder=5;scene.add(s);return s}),zinT=[0,1,2].map(()=>-9)
 // ── can çubuğu
 const ui=document.createElement('div');ui.className='dipBar';ui.innerHTML='<b>DİP DEDE</b><i></i><span></span>';document.body.append(ui);const [cub,alt]=[ui.querySelector('i'),ui.querySelector('span')];let cizili=''
 function hud(goster,ek){const L=ek?ek.L:S.ev===2?S.zin:S.can,yazi=ek?ek.yazi:S.uzak?'İzliyorsun. Kollar sana dokunmaz.':S.tut?.dus==null&&S.tut?dk('Boşluk’a bas, kurtul'):S.ev===2?'Kafasındaki vapurun zincirlerini kır':'Kırmızı yerden çekil, yere inen kola vur',s=!goster?'':S.ev+yazi+L.map(q=>Math.ceil(q*50)).join();if(s===cizili)return;cizili=s;ui.classList.toggle('on',!!s);document.body.classList.toggle('dipli',!!s);if(!s)return;if(cub.children.length!==L.length)cub.innerHTML=L.map(()=>'<u><em></em></u>').join('');L.forEach((q,i)=>{cub.children[i].firstChild.style.transform='scaleX('+max(0,q).toFixed(3)+')';cub.children[i].classList.toggle('bitti',q<=0)});if(alt.textContent!==yazi)alt.textContent=yazi}
 // ── uzay
 const g_=()=>d.g,yerel=(x,y,z)=>({x:(x-d.g.position.x)/BOY,y:(y-d.g.position.y)/BOY,z:(z-d.g.position.z)/BOY})
 const krm=(a,b,c,e,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-e)*t*t+(3*b-a-3*c+e)*t*t*t)
 function ornekle(k,p){const G=d.g.position,L=[p[0],p[1],p[2],p[3],p[4]],bas={x:2*p[0].x-p[1].x,y:2*p[0].y-p[1].y,z:2*p[0].z-p[1].z},so={x:2*p[4].x-p[3].x,y:2*p[4].y-p[3].y,z:2*p[4].z-p[3].z},al=i=>i<0?bas:i>4?so:L[i];for(let i=0;i<30;i++){const s=min(3.9999,i/29*4),j=floor(s),f=s-j,A=al(j-1),B=al(j),C=al(j+1),D=al(j+2);k.uc[i].set(krm(A.x,B.x,C.x,D.x,f)*BOY+G.x,krm(A.y,B.y,C.y,D.y,f)*BOY+G.y,krm(A.z,B.z,C.z,D.z,f)*BOY+G.z)}}
 const kalin=(i,k)=>(.06+.54*(1-i/29))*10*k.f*BOY,INCE={s:.4,p:.23,k:.28}
 // bekleyen kol: korkuluğun üstünde sallanır
 function bekle(p,kok,q,t,i){const e=yerel(q[0]+sin(t*.8+i*2)*1.1,q[1]+sin(t*1.15+i*1.7)*.9,q[2]+cos(t*.7+i)*.7),X=(r,y,s=0)=>[kok.x+(e.x-kok.x)*r+sin(t*.6+i+r*3)*s,y,kok.z+(e.z-kok.z)*r];[[0,-4,0],[.16,e.y*.6+1,.5],[.5,e.y+7.5,1],[.88,e.y+6.2,.8]].forEach((r,j)=>p[j].set(...X(...r)));p[4].set(e.x,e.y+sin(t*1.5+i)*.4,e.z)}
 const G5=Array.from({length:5},()=>new T.Vector3()),gec={p:G5,n:new T.Vector3(),kalin(){},sis(){}},tutY=new T.Vector3(),TOP={s:5.4,p:4,k:0}
 function kolKare(k,M,t,dt){
  const kok=DIP[k.i],yuksel=yum(2+k.i*.45,4.4+k.i*.45,t),p=M.p;M.m.visible=t>1.6;k.f=.5;M.sis(0);bekle(p,kok,YUVA[k.i],t,k.i);M.n.set(0,-.25,1).normalize()
  const a=k.a;let w=0
  if(a){const u=(saat()-a.t0)/1000;gec.n.set(0,-1,0)
   if(a.tur==='s'){const h=yerel(a.x,-1.4,a.z);saplak(gec,kok,h,sik(u,.9,4.2),k.i);w=yum(0,.75,u)*(1-yum(4.2,5.3,u));if(u>5.4)k.a=null}
   else if(a.tur==='p'){const A=yerel(-8.6*a.yon,a.alcak?-.75:1.05,-4.7),B=yerel(8.6*a.yon,0,-4.7);supur(gec,kok,A,B,A.y,sik(u,1.1,2.85));w=yum(0,1.05,u)*(1-yum(2.85,3.9,u));if(u>3.9)k.a=null}
   else{const h=yerel(a.x,0,a.z),b=a.birakti?(saat()-a.birakti)/1000:-1,uu=a.tutuldu?max(.9,1.3+(saat()-a.tutuldu)/1000):sik(u,.9,1.3);kap(gec,kok,h,b>0?max(.9,1.3+(a.birakti-a.tutuldu)/1000):uu,tutY);w=yum(0,.9,u)*(1-(b>=0?yum(0,1,b):a.tutuldu?0:yum(2.2,3.2,u)));a.y=k.uc[27];if(b>1||!a.tutuldu&&u>3.3||u>18)k.a=null}
   for(let j=0;j<5;j++)p[j].lerp(G5[j],w);M.n.lerp(gec.n,w).normalize();k.f=.5+(INCE[a.tur]-.5)*w}
  M.kalin(k.f)
  if(yuksel<1)for(let j=1;j<5;j++)p[j].y=p[j].y*yuksel+(1-yuksel)*(-4-j*3)
  if(k.tepki>-9&&t-k.tepki<.5){const q=exp(-(t-k.tepki)*8)*.9;for(let j=2;j<5;j++){p[j].x+=sin((t-k.tepki)*50+j)*q*.5;p[j].y+=cos((t-k.tepki)*44+j)*q*.4}}
  if(k.olu>=0){const u=t-k.olu;if(u<.02||!k.dondu){k.dondu=1;for(let j=0;j<5;j++)k.p0[j].copy(p[j])}for(let j=0;j<5;j++){const y=max(0,u-.12*(4-j));p[j].copy(k.p0[j]);p[j].y+=u<.35?sin(u/.35*pi)*2.5*(j/4):0;p[j].y-=11*y*y*(j/4+.25);p[j].z-=y*2.4;p[j].x+=sin(u*7+j)*.8*exp(-u)}
   if(u>1.5&&!k.sicradi){k.sicradi=1;sicrat(k)}if(u>4)M.m.visible=false}
  ornekle(k,p);uyari(k)
 }
 function sicrat(k){const x=YUVA[k.i][0]*1.3;bank.play('watersplash',{vol:1,rate:.42});bank.play('sf_explosionCrunch_000',{vol:.3,rate:.4});if(!sakin())salla(.5);islat?.()
  for(let i=0;i<26;i++)puf?.at(x+(rnd()-.5)*6,-9+rnd()*4,-17+(rnd()-.5)*5,(rnd()-.5)*4,16+rnd()*11,3+rnd()*3,{renk:'#eef8fb',s0:1.2,s1:4.4,a:.75,L:1.9+rnd()*.7,s:1.1,up:-9})
  for(let i=0;i<150;i++)setTimeout(()=>chaos.bits.emit(x*.7+(rnd()-.5)*13,8+rnd()*4,-6+(rnd()-.5)*9,(rnd()-.5)*2,-2-rnd()*4,1+rnd()*2,{color:'#d9eef4',s:.045,life:1.5,g:11,d:.2,bounce:.12}),500+i*6)}
 // ── yerdeki kırmızı
 function uyari(k){const a=k.a,u=a?(saat()-a.t0)/1000:0,m=k.u,f=k.dol;m.visible=f.visible=false;if(!a||k.olu>=0)return
  if(a.tur==='s'&&u<1.25&&a.s){const s=a.s,q=min(1,u/1.12);m.visible=f.visible=true;m.material.map=serit;m.material.opacity=.95;m.position.set(s.x,.035,s.z);m.rotation.y=s.r;m.scale.set(3,1,s.l);f.position.set(s.x,.03,s.z);f.rotation.y=s.r;f.scale.set(3*q,1,s.l);f.material.opacity=.16+.4*q*q}
  if(a.tur==='p'&&u<2.7){const y=yazilar()[a.alcak?0:1];m.visible=true;m.material.map=y;m.material.opacity=u<1.2?.62+.33*abs(sin(u*9)):max(0,.95-(u-1.9)*1.2);m.position.set(0,.035,-5);m.rotation.y=0;m.scale.set(12.4,1,4.4)}
  if(a.tur==='k'&&u<1.15){const q=min(1,u/1.05);m.visible=f.visible=true;m.material.map=daire;m.material.opacity=.95;m.position.set(a.x,.035,a.z);m.rotation.y=u*2;m.scale.set(3.4,1,3.4);f.visible=false}}
 function seritHesapla(k,a){const kok=DIP[k.i],G=YER1,kx=kok.x*BOY+G.x,kz=kok.z*BOY+G.z,dx=a.x-kx,dz=a.z-kz,L=hypot(dx,dz),ux=dx/L,uz=dz/L;let b=null,e=null;for(let r=.8*L;r<1.13*L;r+=.15){const x=kx+ux*r,z=kz+uz*r;if(icerde(x,z)){b??=r;e=r}}if(b==null){b=.95*L;e=1.05*L}const o=(b+e)/2;a.s={x:kx+ux*o,z:kz+uz*o,l:max(2,e-b),r:Math.atan2(ux,uz),ux,uz}}
 // ── saldırı
 const katil=()=>fight.hp>0&&!S.uzak&&!rahatsiz()&&!S.tut,terasta=()=>P.y<30&&icerde(P.x,P.z)
 function baslat(i,tur,x,z,t0,pid,ek){const k=K[i];if(!k||k.olu>=0||S.ev!==1)return;const a=k.a={tur,x,z,t0,pid};if(tur==='s')seritHesapla(k,a);if(tur==='p'){a.alcak=!!(ek&1);a.yon=ek&2?1:-1}bank.play('swing',{vol:.55,rate:.4});bank.play('squelch',{vol:.25,rate:.45})}
 function saldir(i,tur,x,z,pid=0,ek=0){const a=[i,tur,+x.toFixed(2),+z.toFixed(2),floor(saat())+120,pid,ek];net.odada&&net.yakin('dip',['s',...a]);baslat(...a)}
 function hedefler(){const L=[];if(terasta()&&katil())L.push({pid:net.pid||'ben',x:P.x,z:P.z});for(const q of digerleri())if(!uzaklar.has(q.pid)&&icerde(q.x,q.z)&&q.y<4)L.push(q);return L}
 function yurut(t,dt){
  if(S.ev===1&&t>5.4){sirada-=dt;const sag=K.filter(k=>k.olu<0),bos=sag.filter(k=>!k.a);if(sirada<=0&&bos.length&&sag.length-bos.length<(sag.length>2?2:1)){
    const L=hedefler(),h=L.length?L[floor(rnd()*L.length)]:null,q=bos.sort((a,b)=>h?abs(YUVA[a.i][0]-h.x)-abs(YUVA[b.i][0]-h.x)+(rnd()-.5)*7:rnd()-.5)[0],s=rnd();sirada=2.1+sag.length*.35+rnd()*.7
    let tur=h?(s<.55?'s':s<.82?'p':'k'):'s';if(tur===son&&tur!=='s')tur='s';if(tur==='k'&&t-kapT<24)tur='p';if(tur==='p'&&K.some(k=>k.a?.tur==='p'))tur='s';son=tur
    if(tur==='k'){kapT=t;saldir(q.i,'k',h.x,h.z,h.pid)}
    else if(tur==='p'){const e=q.i<2;saldir(q.i,'p',0,0,0,(rnd()<.55?1:0)|(e?2:0))}
    else{const x=h?h.x:(rnd()-.5)*10,z=h?h.z:-3-rnd()*4;saldir(q.i,'s',sik(x,-7,7),min(-4.4,z))}}
   if(S.can.every(q=>q<=0)&&K.every(k=>k.olu>=0&&t-k.olu>2.4))evre(2)}
  if(S.ev===2&&S.zin.every(q=>q<=0)&&t-max(...zinT)>3)evre(3)
  if(t>SURE[S.ev])evre(S.vurulan>0?S.ev+1:5)
  gonder-=dt;if(kirli&&gonder<=0){kirli=false;gonder=.35;yaz()}
 }
 const yaz=()=>yay({ev:S.ev,te:S.te,k:S.can.map(q=>+q.toFixed(3)),z:S.zin.map(q=>+q.toFixed(3))})
 function evre(n){if(n===1){S.can.fill(1);S.zin.fill(1)}S.ev=n;S.te=floor(saat());kirli=false;yay({ev:n,te:S.te,k:S.can.slice(),z:S.zin.slice(),i:0,...(n===1?{b:S.te}:{})});gir(n)}
 function gir(n){sirada=3;jet=null;for(const q of su)q.visible=false;jetY.visible=false;if(n===1){S.vurulan=0;S.benim=0;S.uzak=false;for(const k of K){k.a=null;k.olu=-1;k.dondu=k.sicradi=0}}if(n!==1){birak();for(const k of K){k.a=null;k.u.visible=k.dol.visible=false}}if(n===2)zinT.fill(-9)}
 // odadan gelen hâl
 function al(x){if(!x)return;const yeni=(x.ev||0)!==S.ev;if(yeni){S.ev=x.ev||0;S.te=x.te||0;S.can=x.k?.slice()||[1,1,1,1];S.zin=x.z?.slice()||[1,1,1];if(S.ev)gir(S.ev);for(const k of K)if(S.ev===1&&S.can[k.i]<=0){k.olu=0;k.dondu=k.sicradi=1}return}
  if(!S.ev||yu())return;S.te=x.te;(x.k||[]).forEach((q,i)=>{if(q<S.can[i])S.can[i]=q;kolBak(i)});(x.z||[]).forEach((q,i)=>{if(q<S.zin[i])S.zin[i]=q;zinBak(i)})}
 // ── vuruş
 const kisi=()=>1+digerleri().length
 function yarala(ne,i,n,benim){const L=ne==='k'?S.can:S.zin;if(L[i]==null||L[i]<=0||S.ev!==(ne==='k'?1:2)||!(n>0))return;S.vurulan+=n;const o=L[i],a=ne==='k'&&K[i].a,yerde=a&&a.tur==='s'&&(saat()-a.t0)>1250;n=min(n,benim?260:600)*(yerde?1.6:1);if(yu()){L[i]=max(0,o-n/(ne==='k'?KOLCAN:ZINCAN)(kisi()));kirli=true}
  const t=t_();if(ne==='k'){K[i].tepki=t;if(a?.tur==='k'&&a.tutuldu&&!a.birakti){a.hasar=(a.hasar||0)+n;if(a.hasar>90&&(benim||yu()))coz(i,true)}}
  if(floor(o*3)!==floor(L[i]*3)&&t-S.aci>1.2){S.aci=t;duduk(.12,false,.9);bank.play('squelch',{vol:.4,rate:.55})}ne==='k'?kolBak(i):zinBak(i)}
 function kolBak(i){const k=K[i];if(S.can[i]>0||k.olu>=0)return;k.olu=t_();k.dondu=k.sicradi=0;if(k.a?.tutuldu&&!k.a.birakti)coz(i,false);k.a=null;bank.play('roar',{vol:.55,rate:.5});duduk(.16,false,1.4);chaos.event?.('dipkol',40,P)}
 function zinBak(i){if(S.zin[i]>0||zinT[i]>=0)return;zinT[i]=t_();const p=isaret[i].position;bank.play('impact_metal_heavy',{vol:.9,rate:.6});bank.play('parry',{vol:.6,rate:.5});duduk(.18,false,1.6);if(!sakin())salla(.35);for(let j=0;j<60;j++)chaos.sparks.emit(p.x+(rnd()-.5)*3,p.y+(rnd()-.5)*8,p.z,(rnd()-.5)*16,rnd()*13,(rnd()-.5)*16+4,{color:j%3?'#ffcf6a':'#fff',s:.3,life:1.1,g:14,d:.6});for(let j=0;j<40;j++)chaos.bits.emit(p.x+(rnd()-.5)*4,p.y+(rnd()-.5)*10,p.z,(rnd()-.5)*9,rnd()*8,rnd()*8,{color:j%2?'#5c4632':'#3f5a35',s:.45,life:2.6,g:12,d:.2})}
 function vurdum(ne,i,n,p){if(S.uzak)return;S.benim=1;yarala(ne,i,n,true);const q=birik.get(ne+i);birik.set(ne+i,{ne,i,n:(q?.n||0)+n});isabet?.();chaos.floatText('-'+Math.round(n),p.x,p.y+.5,p.z,n>=60)
  for(let j=0;j<8;j++)chaos.bits.emit(p.x,p.y,p.z,(rnd()-.5)*5,rnd()*4,(rnd()-.5)*5,{color:ne==='k'?(j%2?'#7a2f5e':'#33203a'):'#8a7a4a',s:.07,life:.7,g:10,d:.4})}
 let yolT=0
 function yolla(dt){yolT-=dt;if(yolT>0||!birik.size)return;yolT=.15;if(net.odada&&!yu())for(const q of birik.values())net.yakin('dip',['v',q.ne,q.i,Math.round(q.n)]);birik.clear()}
 // ışın: en yakın kol ya da zincir küresi
 const son_=new T.Vector3(),fk=K.map(k=>n=>vurdum('k',k.i,n,son_)),fz=[0,1,2].map(i=>n=>vurdum('z',i,n,son_)),zk=new T.Vector3()
 // zincirler başın önünden geçer: gövdeden tepeye, tepeden alna iki parça
 const ZY=[[[-9,48,-1.4],[-9.6,42.4,6.6],[-10.4,34.6,14.4]],[[2.5,48,-4.6],[2.6,42.6,9.4],[2.8,34.4,17.8]],[[11.5,48,-7.6],[13.2,41.4,3.6],[15,33.6,12.4]]].map(z=>z.map(q=>new T.Vector3(...q)))
 function zincirKur(){if(d.ozincir)return;d.ozincir=d.zincir.slice();ZY.forEach((z,i)=>{const G=new T.Group();for(let j=0;j<2;j++){const o=d.ozincir[i].clone(),y=z[j+1].clone().sub(z[j]),l=y.length();o.position.copy(z[j]);o.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),y.normalize());o.scale.set(17,l*1.04,17);G.add(o)}d.bas.add(G);d.ozincir[i].visible=false;d.zincir[i]=G})}
 const zinYer=(i,u,o=zk)=>{const z=ZY[i],j=u<.42?0:1;o.lerpVectors(z[j],z[j+1],j?(u-.42)/.58:u/.42);return d.bas.localToWorld(o)}
 function kure(b,q,R,o,e,m,hit){const x=q.x-o.x,y=q.y-o.y,z=q.z-o.z,t=x*e.x+y*e.y+z*e.z;if(t<0||t>m+R)return b;const c=x*x+y*y+z*z-t*t;if(c>=R*R)return b;const D=max(0,t-sqrt(R*R-c));return D<=m&&(!b||D<b.D)?{D,hit}:b}
 function cast(o,e,m){if(!d||S.uzak)return null;let b=null;if(S.ev===1)for(const k of K)if(k.olu<0&&t_()>3)for(let i=5;i<30;i++)b=kure(b,k.uc[i],kalin(i,k)+.12,o,e,m,fk[k.i]);if(S.ev===2&&t_()>4)for(let i=0;i<3;i++)if(S.zin[i]>0)for(let u=.1;u<1;u+=.2)b=kure(b,zinYer(i,u),1.7,o,e,m,fz[i]);if(b)son_.copy(o).addScaledVector(e,b.D);return b}
 function alan(p,R,h){if(!d||S.uzak)return;if(S.ev===1&&t_()>3)for(const k of K){if(k.olu>=0)continue;let e=1e9,q=null;for(let i=5;i<30;i++){const l=k.uc[i].distanceTo(p)-kalin(i,k);if(l<e){e=l;q=k.uc[i]}}if(e<R)vurdum('k',k.i,h*sik(1.18-max(0,e)/R,.15,1),q)}
  if(S.ev===2&&t_()>4)for(let i=0;i<3;i++){if(S.zin[i]<=0)continue;let e=1e9;for(let u=.1;u<1;u+=.2)e=min(e,zinYer(i,u).distanceTo(p)-1.2);if(e<R+1.5)vurdum('z',i,h*sik(1.25-max(0,e)/(R+1.5),.2,1)*1.25,zinYer(i,.5).clone())}}
 function yumruk(p,yaw,menzil,n){if(S.ev!==1||!d||S.uzak)return false;const fx=-sin(yaw),fz_=-cos(yaw);for(const k of K){if(k.olu>=0)continue;for(let i=8;i<30;i++){const q=k.uc[i],R=kalin(i,k),x=q.x-p.x,z=q.z-p.z,l=hypot(x,z)||1;if(abs(q.y-(p.y+1))<1.4+R&&l<menzil+R&&(x*fx+z*fz_)>l*.15){son_.set(p.x+x/l*min(l,menzil),p.y+1.2,p.z+z/l*min(l,menzil));vurdum('k',k.i,n,son_);return true}}}
  if(S.tut){vurdum('k',S.tut.i,n,son_.set(p.x,p.y+1,p.z));return true}return false}
 // ── bana olanlar
 function bana(k,t){const a=k.a;if(!a||a.oldu)return;const u=(saat()-a.t0)/1000
  if(a.tur==='s'){if(u>1.24){a.oldu=1;const q=a.s,uz=hypot(P.x-q.x,P.z-q.z);if(!sakin())salla(max(.2,.95-uz*.05));bank.play('sf_explosionCrunch_000',{vol:.8,rate:.62});bank.play('watersplash',{vol:.6,rate:.7});bank.play('squelch',{vol:.7,rate:.35});for(let i=0;i<70;i++){const w=(rnd()-.5)*q.l;chaos.bits.emit(q.x+q.ux*w,.1,q.z+q.uz*w,q.uz*(rnd()-.5)*15,2+rnd()*6,-q.ux*(rnd()-.5)*15,{color:i%3?'#d9eef4':'#8d877c',s:.05+rnd()*.04,life:1.1,g:14,d:.4,bounce:.25})}chaos.push?.(q.x,.3,q.z,3.4,5)
    const x=P.x-q.x,z=P.z-q.z,b=x*q.ux+z*q.uz,e=x*q.uz-z*q.ux;if(katil()&&u<1.9&&abs(b)<q.l/2+.5&&abs(e)<1.75&&P.y<2.2&&terasta()){const s=e<0?-1:1;vur(40,{x:q.uz*s,z:-q.ux*s});firlat(q.uz*s*9,6,-q.ux*s*9)}}}
  else if(a.tur==='p'){if(u>1.25&&!a.ses){a.ses=1;bank.play('swing2',{vol:.9,rate:.45})}if(u>1.2&&u<2.85&&katil()&&terasta())for(let i=20;i<30;i++){const q=k.uc[i];if(hypot(q.x-P.x,q.z-P.z)<.75&&q.y<4.2){const kac=a.alcak?P.y>.5:egil()||P.y>3;a.oldu=1;if(!kac){vur(28,{x:a.yon,z:.3});firlat(a.yon*10,5,2)}else{chaos.floatText('Kaçtın',P.x,P.y+2.2,P.z,false);bank.play('swing',{vol:.4,rate:1.4})}break}}if(u>2.9)a.oldu=1}
  else if(a.tur==='k'&&u>1.12){a.oldu=1;if(a.pid===(net.pid||'ben')&&u<2.4&&katil()&&terasta()&&hypot(P.x-a.x,P.z-a.z)<1.75&&P.y<1.6){S.tut={i:k.i,t:0,bas:0,x:a.x,z:a.z,dus:null};a.tutuldu=saat();if(net.odada)net.yakin('dip',['y',k.i,floor(a.tutuldu)]);bank.play('squelch',{vol:.9,rate:.5});if(!sakin())salla(.4);notify(dk('Yakalandın. Boşluk’a art arda bas.'),2600)}}}
 function coz(i,yay_){const a=K[i].a;if(!a||a.birakti)return;a.birakti=saat();if(yay_&&net.odada)net.yakin('dip',['b',i]);if(S.tut?.i===i)dusur()}
 function dusur(){const s=S.tut;if(!s||s.dus!=null)return;s.dus=0;s.x0=P.x;s.y0=max(P.y,.3);s.z0=P.z;const q=icerde(s.x,s.z)?[s.x,s.z]:[0,-4.5];s.x=q[0];s.z=min(-1.2,q[1])}
 function birak(){if(S.tut)dusur()}
 // tutulan oyuncunun yeri; indi olunca {bitti:1}
 function tasi(dt,bas){const s=S.tut;if(!s)return null;s.t+=dt;if(s.dus==null){const a=K[s.i].a;if(!a||!a.y||a.birakti){dusur();return P}if(bas){s.bas++;salla(.08);bank.play('squelch',{vol:.3,rate:1.1})}const q=min(1,dt*(4+s.t*14));P.x+=(a.y.x-P.x)*q;P.y+=(max(.02,a.y.y-1.05)-P.y)*q;P.z+=(a.y.z+.35-P.z)*q;if(s.bas>=9||s.t>12||fight.hp<=0||S.uzak)coz(s.i,true);return P}
  s.dus+=dt;const D=max(.45,sqrt(2*s.y0/24)),q=min(1,s.dus/D);P.x=s.x0+(s.x-s.x0)*q;P.z=s.z0+(s.z-s.z0)*q;P.y=max(0,s.y0*(1-q*q));if(q>=1){S.tut=null;P.y=0;bank.play('impact_soft_heavy',{vol:.7,rate:.7});if(!sakin())salla(.4);for(let i=0;i<18;i++)chaos.bits.emit(P.x,.05,P.z,(rnd()-.5)*6,rnd()*2,(rnd()-.5)*6,{color:'#cfc8ba',s:.05,life:.7,g:6,d:2});return {bitti:1}}return P}
 // ── evre 2: su ışını. Yönü ve anı evrenin saatinden gelir
 const J0=6,JD=9.5,agiz=new T.Vector3(),yq=new T.Vector3(0,1,0),yo=new T.Vector3()
 function jetKare(t,dt){const n=floor((t-J0)/JD),u=(t-J0)-n*JD,ac=n>=0&&u<5.4&&S.zin.some(q=>q>0);jetY.visible=ac;for(const q of su)q.visible=ac&&u>1.6;if(!ac){if(jet!=null)jet=null;return}
  if(jet!==n){jet=n;duduk(.14,false,1.8);jet=n}
  const yon=n%2?-1:1,q=yum(1.6,5.2,u),x=yon*(-8.4+16.8*q),z=-4.2;d.vapur.localToWorld(agiz.set(.0,.95,.62));yo.set(x,.1,z)
  jetY.material.map=serit;jetY.material.opacity=u<1.6?.35+.6*abs(sin(u*8)):.8;jetY.position.set(x,.036,-4.6);jetY.rotation.y=0;jetY.scale.set(2.2,1,8.2)
  if(u<=1.6){if(rnd()<dt*30)puf?.at(agiz.x,agiz.y,agiz.z,(rnd()-.5)*2,3,3,{renk:'#f4f8fa',s0:.6,s1:3,a:.7,L:1,s:1});return}
  const L=yo.distanceTo(agiz);yo.sub(agiz).divideScalar(L);su.forEach((m,i)=>{m.position.copy(agiz);m.quaternion.setFromUnitVectors(yq,yo);const r=(i?.34:.62)*(1+.08*sin(t*40+i));m.scale.set(r,L,r)})
  if(!jet_ses||t-jet_ses>1.1){jet_ses=t;bank.play('watersplash',{vol:.4,rate:.8})}
  for(let i=0;i<dt*120;i++)chaos.bits.emit(x+(rnd()-.5)*1.4,.15,z+(rnd()-.5)*6,(rnd()-.5)*7,1.5+rnd()*4,2+(rnd()-.5)*5,{color:i%2?'#e7f5f9':'#bfe0ea',s:.05,life:.7,g:12,d:.5})
  if(rnd()<dt*22)puf?.at(x,.5,z+(rnd()-.5)*5,(rnd()-.5)*2,1.5,2,{renk:'#eef8fb',s0:.5,s1:2.2,a:.45,L:.8,s:1.6})
  if(katil()&&terasta()&&abs(P.x-x)<1.15&&P.y<3&&t-jetVur>1.6){let s=false;const ax=agiz.x-P.x,az=agiz.z-P.z,l=hypot(ax,az);for(let r=.35;r<2.1;r+=.15)if(engel(P.x+ax/l*r,P.z+az/l*r)){s=true;break}jetVur=t;if(s)chaos.floatText('Siper',P.x,P.y+2.2,P.z,false);else{vur(26,{x:yon*.4,z:1});firlat(yon*4,3.5,9);islat?.()}}}
 let jet_ses=0,jetVur=-9
 // ── her kare (model hazırken); t evrenin saniyesi
 function kare(dt,model){d=model;zincirKur();const t=t_(),g=d.g;g.visible=true;g.scale.setScalar(BOY);d.boyun.visible=true
  for(let i=0;i<d.kollar.length;i++){const m=d.kollar[i].m;if(S.ev!==1||i>3)m.visible=false;m.castShadow=S.ev===1&&i<4}
  if(S.ev===1){const c=yum(0,3.6,t),b=S.can.every(q=>q<=0)?yum(0,2.4,t-max(...K.map(k=>k.olu))):0;g.rotation.set(0,.03*sin(t*.4),0);g.position.set(YER1.x+sin(t*.33)*1.2,YER1.y-112*(1-c)-30*b+.4*sin(t*.85),YER1.z);g.rotation.y=0;g.updateMatrixWorld();for(const k of K)kolKare(k,d.kollar[k.i],t,dt);for(const k of K)bana(k,t);bir1(t,.2,'su1',()=>{bank.play('watersplash',{vol:.9,rate:.4});if(!sakin())salla(.5)});bir1(t,3.4,'kuk',()=>{bank.play('roar',{vol:.6,rate:.42});duduk(.2,false,1.6)})}
  else if(S.ev===2){for(const k of K)k.u.visible=k.dol.visible=false;const c=yum(0,3.4,t),kop=S.zin.filter(q=>q<=0).length,son=kop===3?yum(1.2,3,t-max(...zinT)):0;g.position.set(YER2.x+sin(t*.4)*1.4,YER2.y-40*(1-c)-60*son+.5*sin(t*.85),YER2.z);g.rotation.set(EGIK*c,.05*sin(t*.31),.02*sin(t*.5));const sars=max(...zinT)>=0?exp(-(t-max(...zinT))*1.6)*sin((t-max(...zinT))*13)*.03:0;d.vapurKay(.03*kop+sars);g.updateMatrixWorld()
   d.zincir.forEach((z,i)=>{z.visible=S.zin[i]>0;const s=isaret[i];s.visible=S.zin[i]>0&&t>3.6;if(s.visible||zinT[i]<0){zinYer(i,.62,s.position);s.scale.setScalar(5.4+.7*sin(t*4+i*2));s.material.opacity=.95}});jetKare(t,dt)}
  // yüz
  const u=t-S.aci;d.kapak(u<1?.45+.4*yum(.3,1,u):1-exp(-((((t*1.0)%4.3-.15)/.07)**2)));d.bebek(u<.6?.3:.8);d.kas(u<1.5?-.8:.7);d.isik(.3);d.deriIsik(.06);d.sicak(0)
  if(yu())yurut(t,dt);yolla(dt)}
 const cal=new Set();function bir1(t,an,ad,f){const k=S.te+ad;if(t<an||cal.has(k))return;cal.add(k);if(t-an<2)f()}
 function kapat(){if(S.tut){dusur()}hud(false);S.ev=0;for(const k of K){k.a=null;k.u.visible=k.dol.visible=false}for(const s of isaret)s.visible=false;for(const q of su)q.visible=false;jetY.visible=false;if(d){d.zincir.forEach(z=>z.visible=true);d.vapurKay(0);d.g.rotation.set(0,0,0);d.kollar.forEach(k=>{k.m.castShadow=false;k.kalin(.55);k.sis(0)})}uzaklar.clear();S.uzak=false}
 function temizle(){for(const s of isaret)s.visible=false;for(const q of su)q.visible=false;jetY.visible=false;for(const k of K)k.u.visible=k.dol.visible=false}
 net.on('dip',(m,from)=>{if(!Array.isArray(m))return;const [is,a,b,c,e,f,h,j]=m,sayi=(...q)=>q.every(Number.isFinite)
  if(is==='s'&&K[a]&&'spk'.includes(b)&&sayi(c,e,f))baslat(a,b,sik(c,-9,9),sik(e,-11,0),f,h,j|0)
  else if(is==='v'&&(a==='k'||a==='z')&&sayi(b,c))yarala(a,b,sik(c,0,600),false)
  else if(is==='y'&&K[a]?.a?.tur==='k'&&sayi(b))K[a].a.tutuldu=b
  else if(is==='b'&&K[a]?.a)coz(a,false)
  else if(is==='u')a?uzaklar.add(from):uzaklar.delete(from)})
 return {S,K,kare,al,evre,cast,alan,yumruk,tasi,kapat,temizle,hud,saldir,vurdum,
  uzaklik(dt){uzk+=((S.tut?.dus==null?7.5:4)-uzk)*min(1,dt*3);return uzk},get suruyor(){return S.ev===1||S.ev===2},get tutuldu(){return !!S.tut},
  uzakDur(){S.uzak=true;if(S.tut)coz(S.tut.i,true);if(net.odada)net.yakin('dip',['u',1]);notify('İzliyorsun. Kollar sana dokunmaz.',2400)}}}
