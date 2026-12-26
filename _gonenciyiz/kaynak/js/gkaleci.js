import * as T from './three.js'
import {loadModel,yaziGelince} from './assets.js'
// ═══════════════ v52 saha: robot kaleci, köşe bayrakları, skor tabelası ═══════════════
// Görünüş ve hareket. Kalecinin yeri (k.z, k.v) ve çarpışması gfoot.js'te, burada değişmez.
// Kaleci ne yapacağını önceden belli eder: rakip güç doldururken eldivenini çırpar, şutun gideceği yana yatar.
const {sin,cos,abs,min,max,hypot,PI:pi,atan2}=Math,kis=(v,a,b)=>max(a,min(b,v))
const malz=o=>o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;Object.assign(m.material,{roughness:.55,metalness:0,envMapIntensity:.8});if(m.material.map)m.material.map.anisotropy=8}})
export function kaleciModel(k){
 k.sy=1;k.svy=0;k.nabiz=0;k.uzgun=k.sevinc=k.cirp=k.sal=0
 loadModel('saha/kaleci_'+(k.n.s>0?'yesil':'turuncu')).then(m=>{if(!m)return;malz(m.scene);const al=n=>m.scene.getObjectByName(n),g=al('govde'),h=al('kafa'),a=al('kollar');if(!g||!h||!a)return
  for(const o of [...k.g.children])if(o!==k.arms)k.g.remove(o);k.arms.clear();const y=-k.n.s*pi/2,ic=new T.Group(),kol=new T.Group();ic.rotation.y=kol.rotation.y=y;ic.add(g,h);h.position.set(0,1.42,0);a.position.set(0,0,0);kol.add(a);k.g.add(ic);k.arms.add(kol);k.p={g,h,a,ic}})}
// d: {bx,bz: topun kaleye göre yeri, gelen: şut hızı, guc: rakip güç dolduruyor}
export function kaleciKare(k,dt,d){
 k.svy+=(-(k.sy-1)*210-k.svy*11)*dt;k.sy=kis(k.sy+k.svy*dt,.7,1.25);for(const n of ['uzgun','sevinc','cirp','sal'])k[n]=max(0,k[n]-dt)
 const p=k.p;if(!p)return;k.nabiz+=dt
 if(d.guc&&!k.gucte)k.cirp=.32;k.gucte=d.guc
 const yakin=d.uz<8,s=k.sy*(1-.0075*(1+sin(k.nabiz*pi*2/.9))),zip=k.sevinc>0?abs(sin((1.5-k.sevinc)*pi*2)):0
 p.g.scale.set(1+(1-s)*.35,s,1+(1-s)*.35);k.g.position.y=zip*.32
 // kafa topa döner; gol yiyince öne düşer, kurtarınca iki kez sallanır
 const yon=kis(atan2(d.bz*k.n.s,max(.2,-d.bx)),-1.05,1.05),e=min(1,dt*9);k.ky=(k.ky||0)+((k.uzgun>0?0:yon)-(k.ky||0))*e;k.kx=(k.kx||0)+((k.uzgun>0?.62:yakin?.1:0)-(k.kx||0))*min(1,dt*6)
 p.h.position.y=1.42*s;p.h.rotation.set(k.kx,k.ky,k.sal>0?sin(k.sal*24)*.16*k.sal/.5:0)
 k.oneg=(k.oneg||0)+((yakin&&!(k.uzgun>0)?.1:0)-(k.oneg||0))*min(1,dt*5);p.ic.rotation.x=0;p.g.rotation.x=k.oneg
 // şut geldiğinde gideceği yandaki kol kalkar
 const yan=d.gelen>8?Math.sign(d.fark)*k.n.s*.44:0;k.kr=(k.kr||0)+(yan-(k.kr||0))*min(1,dt*14)
 const c=k.cirp>0?.8+.2*abs(cos(k.cirp*pi/.16)):1,ac=yakin?1.12:1;p.a.scale.set((k.uzgun>0?.8:c)*(ac),1,1);p.a.rotation.z=k.kr
 k.ay=(k.ay??1.28)+((k.uzgun>0?1.05:k.sevinc>0?1.5:1.28*s)-(k.ay??1.28))*min(1,dt*10);k.arms.position.y=k.ay}
export function makeSaha(B,{CX,CZ,HL,HW,TEAMS}){
 // köşe bayrakları: değince yatar, yay gibi doğrulur
 const F=[];loadModel('saha/bayrak').then(m=>{if(!m)return;malz(m.scene);for(const s of [-1,1])for(const z of [-1,1]){const o=m.scene.getObjectByName(s<0?'bayrak_turuncu':'bayrak_yesil');if(!o)continue;const g=new T.Group(),q=o.clone();q.position.set(0,0,0);q.rotation.y=s>0?pi:0;g.add(q);g.position.set(CX+s*HL,0,CZ+z*HW);B.add(g);F.push({g,x:0,z:0,vx:0,vz:0})}})
 // tabela
 const c=document.createElement('canvas');c.width=1024;c.height=768;const q=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 const m=new T.Mesh(new T.PlaneGeometry(1.92,1.42),new T.MeshBasicMaterial({map:t,toneMapped:false}));m.position.set(CX+2.02,2.2,13.05);m.rotation.y=pi;B.add(m)
 let D={s:[0,0],o:[0,0],k:1,yan:-1,ad:'',adT:0,on:null,son:null},yazili='',hazir=false
 const yaz=(s,x,y,b,r,en=960)=>{q.font='900 '+b+'px Outfit, Arial Black';while(b>30&&q.measureText(s).width>en)q.font='900 '+(b-=6)+'px Outfit, Arial Black';q.fillStyle=r;q.fillText(s,x,y)}
 function ciz(sure){q.fillStyle='#0a0b0d';q.fillRect(0,0,1024,768);q.textAlign='center';q.textBaseline='middle'
  if(!D.on&&!D.son){yaz('Maç yok',512,300,170,'#ffd23f');yaz('Orta noktadan kur',512,470,76,'#d9dde2')}
  else{const S=D.on?D.s:D.son;[0,1].forEach(i=>{const x=i?760:264;yaz(TEAMS[i].n,x,96,84,TEAMS[i].c,440);q.save();q.beginPath();q.rect(x-210,170,420,330);q.clip();const k=D.yan===i?1-(1-D.k)**3:1;if(k<1)yaz(String(D.o[i]),x,340+k*340,300,'#fff');yaz(String(S[i]),x,340-(1-k)*340,300,'#fff');q.restore()});yaz('–',512,330,180,'#8d9099')
   yaz(D.adT>0?D.ad:D.on?sure:'Son maç',512,620,D.adT>0?120:104,D.adT>0?'#d4ff1e':'#ffd23f')}t.needsUpdate=true}
 hazir=true;yaziGelince(()=>yazili='')
 return {bayraklar:F,
  // M: maç durumu; top ve oyuncular B içi konum
  kare(dt,M,on,noktalar){
   for(const f of F){for(const n of noktalar){const dx=f.g.position.x-n[0],dz=f.g.position.z-n[1],l=hypot(dx,dz);if(l<n[2]){const v=(n[3]||3)*(1-l/n[2]);f.vx+=dx/(l||1)*v;f.vz+=dz/(l||1)*v}}
    if(f.x||f.z||f.vx||f.vz){f.vx+=(-f.x*95-f.vx*5)*dt;f.vz+=(-f.z*95-f.vz*5)*dt;f.x=kis(f.x+f.vx*dt,-.44,.44);f.z=kis(f.z+f.vz*dt,-.44,.44);if(abs(f.x)+abs(f.z)+abs(f.vx)+abs(f.vz)<.004)f.x=f.z=f.vx=f.vz=0;f.g.rotation.set(f.z,0,-f.x)}}
   if(!hazir)return
   if(on){for(const i of [0,1])if(D.on&&M.score[i]!==D.s[i]){D.o=[...D.s];D.yan=i;D.k=0;const L=M.pl.filter(p=>p.team===i&&(p.g||0)>(p.g0||0))[0];D.ad=L?L.name:TEAMS[i].n;D.adT=3}for(const p of M.pl)p.g0=p.g||0;D.s=[...M.score]}
   else if(D.on)D.son=[...D.s];D.on=!!on
   const s=on?floorS(M.clock):'';if(D.k<1){D.k=min(1,D.k+dt/.35);yazili=''}if(D.adT>0){D.adT-=dt;if(D.adT<=0)yazili=''}
   const k=[D.on,D.s,D.son,s,D.adT>0].join();if(k!==yazili){yazili=k;ciz(s)}}}}
const floorS=s=>Math.floor(max(0,s)/60)+':'+String(Math.floor(max(0,s)%60)).padStart(2,'0')
