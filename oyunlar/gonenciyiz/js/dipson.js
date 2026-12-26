import * as T from './three.js'
import {net} from './net.js'
import {SEA} from './marmara.js'
import {bombaModel} from './bombamodel.js'
import {dinlen,KOK,KOKB} from './dede.js'
// ═══════════════ v56 Dip Dede: uçuş, bitiş ve sonrası ═══════════════
// ev 3 uçuş: vapura bomba bırakılır, isabet sayısı v.i · ev 4 bitiş: 36 saniyelik sahne, saatten · sonra: kv 'dipdost', Dip Dede denizde kalır
// net.yakin('dip',[iş,...])  d no x y z vx vy vz t0  bomba bırakıldı   i  isabet   e 1|2  el sallandı, korna çalındı
const {sin,cos,min,max,hypot,PI:pi,exp,abs,floor,random:rnd,sqrt}=Math,sik=(v,a,b)=>v<a?a:v>b?b:v,yum=(a,b,v)=>{const t=sik((v-a)/(b-a),0,1);return t*t*(3-2*t)}
const BOY=1.6,UC={x:-13,z:-128},DOST={x:-34,z:-182},YAKIN={x:0,y:-25,z:-51},YER=9.81*1.3,GER=n=>n>5?5:3
const HALKA=[{x:-7,y:-7.5,z:-56,r:7.6,k:2,kok:2},{x:11,y:-13.5,z:-90,r:7.6,k:3,kok:5}],SUTUN=[[-17,-74],[3,-73],[25,-104],[-9,-104]],SURE=200
export const BITIS=36
export function makeSon({scene,P,bank,chaos,puf,notify,salla,duduk,sakin,digerleri,fight,rahatsiz,islat,gorsel,kanat,gece,yay,evre,kav,hal,odul,ortam}){
 const S={dost:false,katki:0,sonBirak:-9,el:-99,korna:-99,cay:0},bom=[];let d=null,vG=null,carp=-9,sutT=-9,on_=null,kan=0,isT=-9,soz='',sarsT=-9
 const saat=()=>net.odada?net.saat():Date.now(),yu=()=>net.yurutur('k'),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const yer=(x,y,z)=>({x:(x-d.g.position.x)/BOY,y:(y-d.g.position.y)/BOY,z:(z-d.g.position.z)/BOY})
 // ── yazı: ortada tek cümle
 const ys=document.createElement('div');ys.className='dipSoz';document.body.append(ys);const soyle=s=>{if(s===soz)return;soz=s;if(s)ys.textContent=s;ys.classList.toggle('on',!!s)}
 // ── vapurdaki hedef ve düşme yeri
 const c=document.createElement('canvas');c.width=c.height=256;{const g=c.getContext('2d'),q=128;g.strokeStyle='#d4ff1e';g.lineWidth=20;g.beginPath();g.arc(q,q,104,0,7);g.stroke();g.lineWidth=14;g.beginPath();g.arc(q,q,56,0,7);g.stroke();g.fillStyle='#d4ff1e';g.beginPath();g.arc(q,q,18,0,7);g.fill()}
 const ht=new T.CanvasTexture(c);ht.colorSpace=T.SRGBColorSpace;const hm=()=>new T.SpriteMaterial({map:ht,transparent:true,depthTest:false,depthWrite:false,toneMapped:false,fog:false}),hedef=new T.Sprite(hm()),dus=new T.Mesh(new T.RingGeometry(.72,1,40).rotateX(-pi/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.95,depthTest:false,fog:false,toneMapped:false}));for(const o of [hedef,dus]){o.visible=false;o.renderOrder=6;scene.add(o)}
 const baca=V(),bacaYer=()=>{d.vapur.updateWorldMatrix(true,false);return d.vapur.localToWorld(baca.set(.72,1.5,0))}
 // ── su sütunları
 const sM=new T.MeshBasicMaterial({color:'#e6f5fa',transparent:true,opacity:.5,depthWrite:false}),sG=new T.CylinderGeometry(1,1.5,1,18,1,true).translate(0,.5,0),sut=SUTUN.map(([x,z])=>{const m=new T.Mesh(sG,sM);m.position.set(x,SEA,z);m.visible=false;scene.add(m);return m}),bas_=[]
 // kolların tuttuğu hız halkaları
 const hlk=HALKA.map(h=>{const m=new T.Mesh(new T.TorusGeometry(h.r-.4,.26,10,56),new T.MeshBasicMaterial({color:'#d4ff1e',fog:false,toneMapped:false}));m.visible=false;scene.add(m);return m}),gizleHlk=()=>{for(const m of hlk)m.visible=false}
 // ── çay tepsisi
 const tepsi=new T.Group(),bard=[];{const e=(g,m,x,y,z,k=tepsi)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;k.add(q);return q},ml=(o)=>new T.MeshStandardMaterial(o)
  e(new T.LatheGeometry([[0,0],[.66,0],[.72,.03],[.76,.07],[.75,.075],[.69,.035],[0,.02]].map(p=>new T.Vector2(...p)),48),ml({color:'#d8dbe0',metalness:.95,roughness:.22}),0,0,0)
  const cam=new T.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.14,roughness:.05,metalness:0,clearcoat:1,depthWrite:false}),cay=ml({color:'#8a1d04',roughness:.15,emissive:'#7a1a00',emissiveIntensity:.6}),tb=ml({color:'#f4efe6',roughness:.3}),kr=ml({color:'#c8232c',roughness:.4})
  const gb=new T.LatheGeometry([[0,0],[.034,0],[.04,.02],[.031,.06],[.034,.085],[.046,.125]].map(p=>new T.Vector2(...p)),22),gc=new T.LatheGeometry([[0,.006],[.032,.006],[.037,.02],[.028,.06],[.031,.085],[.038,.105],[0,.105]].map(p=>new T.Vector2(...p)),22),gt=new T.LatheGeometry([[0,0],[.045,0],[.085,.016],[.084,.02],[.045,.007],[0,.007]].map(p=>new T.Vector2(...p)),28)
  for(let i=0;i<8;i++){const g=new T.Group(),a=i/8*pi*2;e(gt,tb,0,0,0,g);e(gc,cay,0,.007,0,g);e(gb,cam,0,.007,0,g);const s=e(new T.BoxGeometry(.022,.018,.022),ml({color:'#ffffff'}),.055,.022,.02,g);s.rotation.y=.4;const hal_=e(new T.TorusGeometry(.066,.004,6,28).rotateX(pi/2),kr,0,.018,0,g);hal_.castShadow=false;g.position.set(cos(a)*.46,.036,sin(a)*.46);g.scale.setScalar(1.5);tepsi.add(g);bard.push(g)}
  tepsi.visible=false;ortam(tepsi);scene.add(tepsi)}
 const TEP={x:0,z:-6.3}
 // ── başının üstündeki keyif köşesi
 const kose=new T.Group();{const ml=(o)=>new T.MeshStandardMaterial(o),e=(g,m,x,y,z,rx=0,k=kose)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.x=rx;q.castShadow=q.receiveShadow=true;k.add(q);return q},ah=ml({color:'#8a5a34',roughness:.6}),bz=ml({color:'#f2f0e6',roughness:.8}),ye=ml({color:'#d4ff1e',roughness:.7})
  e(new T.BoxGeometry(.72,.07,1.3),ah,0,.34,.25);e(new T.BoxGeometry(.66,.09,1.24),bz,0,.42,.25);e(new T.BoxGeometry(.72,.07,.86),ah,0,.6,-.66,.9);e(new T.BoxGeometry(.66,.09,.8),ye,0,.66,-.62,.9);for(const x of [-.3,.3])for(const z of [-.35,.8])e(new T.BoxGeometry(.07,.34,.07),ah,x,.17,z)
  e(new T.CylinderGeometry(.26,.26,.04,28),ah,.85,.44,.1);e(new T.CylinderGeometry(.03,.05,.44,10),ah,.85,.22,.1);const b=bard[0].clone();b.position.set(.85,.47,.1);kose.add(b)
  e(new T.CylinderGeometry(.025,.025,2.5,8),ah,-.75,1.25,-.5);const s=e(new T.ConeGeometry(1.35,.5,8,1,true),ml({color:'#c8232c',roughness:.8,side:T.DoubleSide}),-.75,2.5,-.5);s.material.flatShading=true;kose.visible=false}
 // ── vapur: başa takılı ya da denizde
 function vapurTak(){if(!d)return;if(d.vapur.parent!==d.bas){d.bas.add(d.vapur);d.vapur.scale.setScalar(10)}d.vapurKay(0);vG=null}
 function vapurDeniz(){if(vG||!d)return;const p=d.g.position.clone(),r=d.g.rotation.clone();vapurTak();d.g.rotation.set(0,0,0);d.g.position.set(UC.x,SEA,UC.z);d.g.scale.setScalar(BOY);d.vapurKay(1);d.g.updateMatrixWorld(true);scene.attach(d.vapur);vG=d.vapur.position.clone();vG.rz=d.vapur.rotation.z;d.g.position.copy(p);d.g.rotation.copy(r);d.g.updateMatrixWorld(true)}
 const vapurYuz=t=>{if(vG){d.vapur.position.y=vG.y+.45*sin(t*.7);d.vapur.rotation.z=vG.rz+.018*sin(t*.55)}}
 // baş yüzeyi: kanatla değilince ya da konunca. Dünya noktası → yükseklik ya da null
 const tepeY=46.9;function yuzey(x,z){if(!d||!d.g.visible||!(on_===3||S.dost))return null;const a=(x-d.g.position.x)/BOY,b=(z-d.g.position.z)/BOY+1.2,r=hypot(a,b)/19;if(r>=1)return null;return d.g.position.y+(26+20.8*sqrt(1-r*r))*BOY}
 // ── kollar
 function zincirYok(){for(const z of d.zincir)z.visible=false;if(d.ozincir)for(const z of d.ozincir)z.visible=false}
 function denizKol(t,atla=[]){d.kollar.forEach((k,i)=>{if(atla.includes(i))return;k.m.visible=true;k.sis(0);dinlen(k,KOK[[0,1,2,5,6,7][i]],t,i,30)})}
 function halkaKol(h,t,w){const K=d.kollar[h.k],k=KOK[h.kok],e=yer(h.x,h.y+.6*sin(t*.6+h.k),h.z),r=(h.r+1.6)/BOY,p=K.p;K.m.visible=true;dinlen(K,k,t,h.k,30);const Q=[[k.x,-4,k.z],[e.x+r*.45,e.y-r*1.15,e.z-3],[e.x+r*1.12,e.y+r*.1,e.z],[e.x-r*.05,e.y+r*1.08,e.z],[e.x-r*1.12,e.y-r*.25,e.z]];if(h.k===3)for(const q of Q.slice(1))q[0]=2*e.x-q[0];Q.forEach((q,j)=>{p[j].x+=(q[0]-p[j].x)*w;p[j].y+=(q[1]-p[j].y)*w;p[j].z+=(q[2]-p[j].z)*w});K.n.set(0,0,1);K.kalin(.55-.28*w)}
 // ── bomba
 const dusSure=(y,vy,yF)=>{const q=vy*vy+2*YER*(y-yF);return q<0?-1:(vy+sqrt(q))/YER}
 const tahmin=()=>{const s=kanat().S,b=bacaYer(),t=dusSure(P.y,s.vy,b.y);if(!(t>0)||P.y<b.y)return null;const v=s.v*cos(s.p);return {x:P.x-sin(s.h)*v*t,z:P.z-cos(s.h)*v*t,t,y:b.y,u:hypot(P.x-sin(s.h)*v*t-b.x,P.z-cos(s.h)*v*t-b.z)}}
 function birak(){const n=performance.now()/1000;if(n-S.sonBirak<1.6||on_!==3||!kanat().on)return;S.sonBirak=n;const s=kanat().S,v=s.v*cos(s.p),a=[floor(n*10)%1e6,P.x,P.y+.2,P.z,-sin(s.h)*v,s.vy,-cos(s.h)*v].map(q=>+q.toFixed(2));a.push(floor(saat()));if(net.odada)net.yakin('dip',['d',...a]);bomEkle(a,true);bank.play('swing2',{vol:.6,rate:.6})}
 function bomEkle([no,x,y,z,vx,vy,vz,t0],benim){if(!d||bom.length>20)return;const b=bacaYer(),t=dusSure(y,vy,b.y),u=t>0&&y>b.y?hypot(x+vx*t-b.x,z+vz*t-b.z):99,g=new T.Group();bombaModel('b_kara',g,3.6);scene.add(g);const is=u<7.5;let son=t;if(!is){son=dusSure(y,vy,SEA);const Y=yuzey(x+vx*max(0,t),z+vz*max(0,t));if(Y!=null&&t>0)son=t+.35}bom.push({g,p:V(x,y,z),v:V(vx,vy,vz),t0,son,is,benim})}
 function bomKare(){for(let i=bom.length-1;i>=0;i--){const b=bom[i],t=(saat()-b.t0)/1000;b.g.position.set(b.p.x+b.v.x*t,b.p.y+b.v.y*t-.5*YER*t*t,b.p.z+b.v.z*t);b.g.rotation.x=t*3;if(t<b.son)continue;const p=b.g.position.clone();b.g.removeFromParent();bom.splice(i,1);if(t-b.son>2)continue
   if(b.is){gorsel(p,11);isabetGoster();if(b.benim){S.katki++;isabet()}}else if(p.y<SEA+6){sicrat(p.x,p.z,9);if(b.benim)chaos.floatText('Kaçtı',P.x,P.y+2,P.z,false)}else{gorsel(p,7);if(b.benim)chaos.floatText('Vapura değil',P.x,P.y+2,P.z,false)}}}
 function isabetGoster(){sarsT=saat();duduk(.2,false,1.7);if(!sakin())salla(.3);bank.play('impact_metal_heavy',{vol:.8,rate:.5})}
 function isabet(){if(yu())say_();else net.yakin('dip',['i']);chaos.floatText('İsabet',P.x,P.y+2.2,P.z,true)}
 function say_(){const v=hal();if(v?.ev!==3)return;const n=(v.i||0)+1;yay({i:n});if(n>=GER(1+digerleri().length))setTimeout(()=>hal()?.ev===3&&evre(4),1500)}
 function sicrat(x,z,k=10){bank.play('watersplash',{vol:.6,rate:.5});for(let i=0;i<k;i++)puf?.at(x+(rnd()-.5)*5,SEA+1,z+(rnd()-.5)*5,(rnd()-.5)*5,12+rnd()*12,(rnd()-.5)*5,{renk:'#eef8fb',s0:2,s1:7,a:.8,L:1.8+rnd(),s:1,up:-8})}
 // roket ve patlama: 45 saniyeden sonra terastan da sayılır
 function alan(p){if(on_!==3||!d||evT()<45)return;const b=bacaYer(),n=saat();if(hypot(p.x-b.x,p.z-b.z)<26&&abs(p.y-b.y)<17&&n-isT>2500){isT=n;S.katki++;isabetGoster();isabet()}}
 const vk=V();function cast(o,e,m){if(!d||on_!==3)return null;let b=null;for(let i=-2;i<=2;i++){d.vapur.localToWorld(vk.set(i*.75,.7,0));const x=vk.x-o.x,y=vk.y-o.y,z=vk.z-o.z,t=x*e.x+y*e.y+z*e.z;if(t<0||t>m+9)continue;const q=x*x+y*y+z*z-t*t;if(q<81){const D=max(0,t-sqrt(81-q));if(D<=m&&(!b||D<b.D))b={D,hit(){}}}}return b}
 const evT=()=>(saat()-(hal()?.te||0))/1000,oynar=()=>fight.hp>0&&!kav.S.uzak
 // ── evre 3
 function ucus(dt,t){const c=yum(0,5,t),n=hal().i||0,ger=GER(1+digerleri().length);d.g.rotation.set(0,.03*sin(t*.3),0);d.g.position.set(UC.x,SEA-96*(1-c)+.5*sin(t*.7),UC.z);d.boyun.visible=false;const q=(saat()-sarsT)/1000,s=q<2?exp(-q*2)*sin(q*15)*.02:0;d.vapurKay(.03+.05*min(n,4)+s);d.g.updateMatrixWorld(true);zincirYok();denizKol(t,[2,3]);const w=yum(5,9,t);HALKA.forEach((h,i)=>{halkaKol(h,t,w);const m=hlk[i];m.visible=t>7.5;m.position.set(h.x,h.y+.6*sin(t*.6+h.k),h.z);m.scale.setScalar(yum(7.5,9,t)*(1+.03*sin(t*5))||.01)})
  bir(t,.3,'dal',()=>{bank.play('watersplash',{vol:.9,rate:.4});bank.play('roar',{vol:.5,rate:.4})});for(let i=0;i<24;i++)bir(t,5+i*8,'dd'+i,()=>{duduk(.12,false,3);const v=bacaYer();for(let k=0;k<12;k++)puf?.at(v.x,v.y+k*.3,v.z,1+rnd()*2,9+rnd()*5,0,{renk:'#f4f6f8',s0:1.5,s1:8,a:.7,L:3.2,s:.6,up:1})})
  hedef.visible=t>5;hedef.position.copy(bacaYer());hedef.scale.setScalar(9+1.4*sin(t*4));hedef.material.opacity=.95
  // kanat herkese bir kez verilir
  if(t>2&&!kan){kan=1;const k=kanat();if(oynar()&&!rahatsiz()&&P.z<-.2&&!k.on&&!k.el)k.al()}
  const k=kanat(),th=k.on&&k.oy.st===''?tahmin():null;dus.visible=!!th&&th.u<70;if(dus.visible){const iyi=th.u<7;dus.position.set(th.x,th.y,th.z);dus.scale.setScalar(iyi?5+sin(t*18)*.8:4);dus.material.color.set(iyi?'#d4ff1e':'#ffffff')}
  S.iyi=!!th&&th.u<7
  // su sütunları
  SUTUN.forEach(([x,z],i)=>{const u=((t-6)+i*1.35)%5.4,ac=t>7&&u<1.9,m=sut[i];m.visible=ac;if(!ac){bas_[i]=0;return}const h=(yum(0,.35,u)-yum(1.3,1.9,u))*(4-SEA);m.scale.set(2.1,max(.1,h),2.1);if(!bas_[i]){bas_[i]=1;sicrat(x,z,10)}if(rnd()<dt*40)puf?.at(x+(rnd()-.5)*4,SEA+h,z+(rnd()-.5)*4,(rnd()-.5)*4,3,(rnd()-.5)*4,{renk:'#f2fafc',s0:1.6,s1:6,a:.75,L:1.2,s:1,up:-6})
   if(k.on&&k.oy.st===''&&hypot(P.x-x,P.z-z)<3.4&&P.y<SEA+h+1&&t-sutT>1.6){sutT=t;k.S.v=max(9.5,k.S.v*.62);P.y+=2.2;if(!sakin())salla(.8);islat?.();bank.play('watersplash1',{vol:.8});chaos.floatText('Islandın',P.x,P.y+2,P.z,false)}})
  // kol halkaları
  if(k.on&&k.oy.st===''){for(const h of HALKA){const a=S.pz-h.z,b=P.z-h.z;if(S.pz!=null&&a>0&&b<=0&&abs(b)<9){const u=hypot(P.x-h.x,P.y+.9-h.y-.6*sin(t*.6+h.k));if(u<h.r-1){k.S.v=min(32,k.S.v+10);bank.play('ping',{vol:.5,rate:1.2});k.oy.parla=1;chaos.floatText('Hızlandın',P.x,P.y+2.2,P.z,false)}else if(u<h.r+3&&t-carp>1){carp=t;k.S.v=max(9.5,k.S.v*.6);if(!sakin())salla(.7);bank.play('squelch',{vol:.8,rate:.5})}}}S.pz=P.z}else S.pz=null
  bomKare();d.kapak(1-exp(-(((t%4.1-.15)/.07)**2)));d.bebek(q<.6?.3:1);d.kas(q<1.5?-1:-.4);d.isik(gece()?.7:.15);d.deriIsik(0);d.sicak(0)
  soyle(t<5.5?'Vapuru çıkarın.':'')
  if(yu()&&t>SURE)evre(4)
  return {L:Array.from({length:ger},(_,i)=>i<n?0:1),yazi:kav.S.uzak?'İzliyorsun.':k.on?S.iyi?'Şimdi bırak':'Yeşil işaretin üstünden geçerken bombayı bırak':t>45?'Korkuluktan dışarı zıpla ya da vapura roket at':'Korkuluktan dışarı zıpla, kanat açılır'}}
 // ── evre 4
 function uzat(K,kok,w,hx,hy,hz,t){const e=yer(hx,hy,hz),p=K.p,X=(r,y)=>[kok.x+(e.x-kok.x)*r,y,kok.z+(e.z-kok.z)*r],Q=[X(0,-4),X(.2,e.y*.6+6),X(.56,e.y+8.5),X(.9,e.y+3.1),X(1,e.y+.45)];K.m.visible=w>.01;K.kalin(.55-.27*w);K.sis(0);for(let j=0;j<5;j++)p[j].set(Q[j][0],Q[j][1]*w+(1-w)*(-4-j*3),Q[j][2]);K.n.set(0,-1,.2).normalize()}
 function bitis(dt,t){hedef.visible=dus.visible=false;gizleHlk();for(const m of sut)m.visible=false;for(const b of bom)b.g.removeFromParent();bom.length=0;zincirYok()
  const yak=yum(14.5,20.5,t),git=yum(30,35.5,t),g=d.g,k0=t<6?0:1;g.rotation.set(0,0,0)
  const dik=46*yum(.2,2.6,t);d.boyun.visible=t<35.6
  if(t<6){g.position.set(UC.x,SEA+dik,UC.z);vapurTak();const n=.03+.05*min(hal().i||3,4),e=yum(2.6,5.8,t);d.vapurKay(n+(1-n)*e);d.vapur.position.y-=dik/BOY*e*e}else{vapurDeniz();vapurYuz(t);const x=UC.x+(YAKIN.x-UC.x)*yak,z=UC.z+(YAKIN.z-UC.z)*yak,y=SEA+dik+(YAKIN.y-SEA-dik)*yak;g.position.set(x+(DOST.x-x)*git,y+(SEA-y)*yum(29.5,34,t)+.4*sin(t*.85)*k0,z+(DOST.z-z)*git);g.rotation.x=.05*yak*(1-git)}
  g.updateMatrixWorld(true)
  denizKol(t,t>14&&t<35?[0,1,2,3,4,5]:t>7&&t<14?[0]:[])
  if(t>14&&t<35)for(const k of d.kollar)k.m.visible=false
  // başına dokunur, orada bir şey yok
  if(t>7&&t<14){const K=d.kollar[0],w=yum(7.4,9.2,t)*(1-yum(12,13.8,t));dinlen(K,KOK[0],t,0,30);const pt=1.4*sin(t*5)*yum(9,9.4,t)*(1-yum(11,11.6,t)),Q=[[-24,-4,-12],[-31,20,-6],[-25,44,-2],[-12,52+pt*.3,2],[1,46.4+pt,5]];Q.forEach((q,j)=>{K.p[j].x+=(q[0]-K.p[j].x)*w;K.p[j].y+=(q[1]-K.p[j].y)*w;K.p[j].z+=(q[2]-K.p[j].z)*w});K.n.set(0,-1,.3).normalize();K.kalin(.55-.2*w)}
  // çay
  const cw=yum(20,22.5,t)*(1-yum(28,30,t)),in_=yum(22.3,24.6,t),ty=5.2*(1-in_)+.03;if(t>19.5&&t<30.2){uzat(d.kollar[3],KOKB[4],cw,TEP.x+.1,(t<25?ty:.03+yum(25.2,26.6,t)*4)+1.2,TEP.z-1,t)}
  tepsi.visible=t>21.2;tepsi.position.set(TEP.x,t<25?ty:.03,TEP.z)
  d.sicak(yum(10,14,t));d.kapak(t<5?1:t<9.5?1.25:t<14?1.1:(1-exp(-(((t%3.6-.15)/.08)**2)))*.86);d.bebek(t<9?.6:1.15);d.kas(t<9?-.6*yum(0,2,t):-.15);d.isik(gece()?.7:.12);d.deriIsik(0)
  bir(t,2,'kay',()=>bank.play('impact_metal_heavy',{vol:.7,rate:.35}));bir(t,5.6,'suya',()=>{bank.play('watersplash',{vol:1,rate:.35});if(!sakin())salla(.4);for(let i=0;i<5;i++)sicrat(UC.x+50+rnd()*22,UC.z+8+rnd()*14,9)});bir(t,14.6,'gel',()=>bank.play('roar',{vol:.35,rate:.35}));bir(t,24.6,'tep',()=>{bank.play('impact_glass_light',{vol:.35,rate:1.3});bank.play('impact_plate_light',{vol:.35,rate:.8})})
  soyle(t>24.8&&t<29?'“Kırk yıldır ötüyordu.”':'')
  for(let i=0;i<9;i++)bir(t,26+i*.8,'fw'+i,()=>fisek(-40+i*10+(rnd()-.5)*8,26+rnd()*16,-62-rnd()*25))
  bir(t,27.5,'odul',()=>{if(S.katki||oynar()&&!rahatsiz())odul(hal())})
  return null}
 function fisek(x,y,z){const r=['#ff5a4a','#ffd23f','#3fd4ff','#ff9f1c','#d4ff1e'],a=r[floor(rnd()*5)],b=r[floor(rnd()*5)];bank.play('fw',{vol:.4});for(let i=0;i<240;i++){const u=rnd()*2-1,w=rnd()*pi*2,q=sqrt(1-u*u),s=12*(.85+rnd()*.3);chaos.sparks.emit(x,y,z,q*cos(w)*s,u*s,q*sin(w)*s,{color:i%2?a:b,s:.32,life:1.7+rnd()*.5,g:1.8,d:1.8,fade:1.2})}}
 // ── sonrası: denizde kalan Dip Dede
 function sonra(dt,t,model){d=model;const g=d.g;g.visible=true;g.scale.setScalar(BOY);g.rotation.set(0,.05*sin(t*.12),0);g.position.set(DOST.x,SEA+.5*sin(t*.7),DOST.z);d.boyun.visible=false;zincirYok();vapurDeniz();vapurYuz(t);g.updateMatrixWorld(true);const n=saat()/1000,e=n-S.el,h=n-S.korna;denizKol(t,e<4.2?[3]:[])
  if(e<4.2){const K=d.kollar[3],w=yum(0,.7,e)*(1-yum(3.4,4.2,e)),s=sin(e*5.2)*7;dinlen(K,KOK[5],t,3,30);[[34,-4],[34,16],[33,32],[33+s*.5,45],[33+s*1.2,56]].forEach((q,j)=>{K.p[j].x+=(q[0]-K.p[j].x)*w;K.p[j].y+=(q[1]-K.p[j].y)*w;K.p[j].z+=(4-K.p[j].z)*w});K.n.set(0,0,1);K.kalin(.5)}
  if(h<2.2&&h>.5){const a=V(DOST.x,SEA+16,DOST.z+30);for(let i=0;i<dt*60;i++){const u=1.9+rnd()*.35;puf?.at(a.x,a.y,a.z,(P.x-a.x)/u+(rnd()-.5)*6,(P.y+5-a.y)/u+9*u*.5+rnd()*4,(P.z-a.z)/u+(rnd()-.5)*6,{renk:'#eef8fb',s0:1.2,s1:4,a:.7,L:u,s:0,up:-9})}}
  if(h>2.4&&h<2.5+dt*2&&!S.islandi){S.islandi=1;if(P.z<0&&P.z>-11&&P.y<4){islat?.();bank.play('watersplash1',{vol:.6});for(let i=0;i<120;i++)chaos.bits.emit((rnd()-.5)*14,6+rnd()*4,-6+(rnd()-.5)*9,0,-3-rnd()*4,2,{color:'#d9eef4',s:.045,life:1.3,g:11,d:.2,bounce:.12})}}
  d.kapak((h<3?.4:1-exp(-(((t%4.7-.15)/.08)**2)))*.95);d.bebek(1.1);d.kas(h<4?1:-.15);d.sicak(1);d.isik(gece()?.95:.1);d.deriIsik(gece()?.05:0)
  tepsi.visible=true;tepsi.position.set(TEP.x,.03,TEP.z);if(kose.parent!==d.bas){d.bas.add(kose);kose.scale.setScalar(1/BOY);kose.position.set(-.3,tepeY,-6.8)}kose.visible=true}
 function dostOl(v){S.dost=v;if(!v){kose.visible=tepsi.visible=false;S.cay=0;for(const b of bard)b.visible=true;if(d)vapurTak()}}
 const cal=new Set();function bir(t,an,ad,f){const k=(hal()?.te||0)+ad;if(t<an||cal.has(k))return;cal.add(k);if(t-an<2)f()}
 // ── her kare. Dönen: can çubuğu bilgisi
 function kare(dt,model,ev){d=model;const t=evT(),yeni=on_!==ev;on_=ev;if(yeni){kan=0;S.pz=null;if(ev===3)vapurTak()}d.g.visible=true;d.g.scale.setScalar(BOY);return ev===3?ucus(dt,t):bitis(dt,t)}
 function dur(){on_=null;soyle('');hedef.visible=dus.visible=false;gizleHlk();for(const m of sut)m.visible=false;for(const b of bom)b.g.removeFromParent();bom.length=0}
 function kapat(){dur();S.katki=0;if(d){if(!S.dost)vapurTak();for(const z of d.zincir)z.visible=!S.dost}}
 function gizle(){hedef.visible=dus.visible=tepsi.visible=false;gizleHlk();for(const m of sut)m.visible=false;soyle('');if(vG&&d)d.vapur.visible=false}
 net.on('dip',(m,from)=>{if(!Array.isArray(m))return;if(m[0]==='d'&&m.length===9&&m.slice(1).every(Number.isFinite)&&on_===3)bomEkle(m.slice(1),false);else if(m[0]==='i'&&yu())say_();else if(m[0]==='e')tepki(m[1],false)})
 function tepki(k,yolla=true){if(!S.dost||!d)return;const n=saat()/1000;if(k===1&&n-S.el>4.5)S.el=n;else if(k===2&&n-S.korna>5){S.korna=n;S.islandi=0}else return;if(yolla&&net.odada)net.yakin('dip',['e',k])}
 return {S,kare,sonra,dur,kapat,gizle,dostOl,yuzey,alan,cast,birak,tepki,
  goster(){if(d)d.vapur.visible=true},
  // baştaki yer: kanatla inen burada durur
  tepe(o){d.bas.updateWorldMatrix(true,false);return d.bas.localToWorld(o.set(.5,tepeY,-5.2))},
  bomba:()=>on_===3&&kanat().on&&kanat().oy.st===''?[{key:'dipbomba',label:'Bombayı bırak',d:-9,act:birak,ic:'bomb'}]:[],
  aday(){if(!tepsi.visible||S.cay||tepsi.position.y>.1)return [];const m=hypot(P.x-TEP.x,P.z-TEP.z);if(m>1.9||P.y>1)return [];return [{key:'dipcay',label:'Çayını iç',d:m-1.2,ic:'coffee',at:[TEP.x,.4,TEP.z],act(){S.cay=1;bard[floor(rnd()*8)].visible=false;bank.play('gulp',{vol:.6});fight.hp=max(fight.hp,100);chaos.floatText('Tavşan kanı',P.x,P.y+2,P.z,false)}}]}}}
