import * as T from './three.js'
import {dokunmatik} from './dokun.js'
import {net} from './net.js'
import {makeKanat,kanatModeli,rulo,HIZ} from './kanat.js'
import {DENIZ,TAVAN,BULUT,ISI,isi,HALKA,ITIS,TUR} from './kanatyol.js'
import {izgara,geoTris} from './ustu.js'
// ═══════════════ v27 kanat: oyuna bağlayan bölüm ═══════════════
// Al, taşı, kenardan atla, uç, in. Bulutlar iki haritayı bağlar; halkalar tek başına ya da odayla yarışılır.
const {sin,cos,atan2,hypot,abs,min,max,PI:pi,exp,round,sign,random:rnd}=Math,V=T.Vector3,wrap=a=>atan2(sin(a),cos(a)),yak=(a,b,k)=>a+(b-a)*k,fmt=v=>(round(v*10)/10).toFixed(1).replace('.',',')
export function makeKanatOyun(c){
 const {P,hero,A,B,G,bank,chaos,scores,notify,fight}=c,O=G.O,yan=()=>c.garden()?'G':'K'
 const oy={st:'',t:0,g:null,tur:null,son:0,fr:0,yaw:0,vapur:false}
 const div=(id,h='')=>{const e=document.createElement('div');e.id=id;e.innerHTML=h;document.body.append(e);return e}
 const beyaz=div('knBeyaz','<span>Gönen</span><u><i></i></u>'),hud=div('knHud','<b></b><span></span>'),gost=div('knGost','<b></b><i>km/sa</i><b></b><i>m</i>'),[hb,hs]=hud.children,gb=gost.querySelectorAll('b')
 // ── Kartal'ın yükseklik ızgarası: kanat alınınca parça parça kurulur, kare hızı düşmez
 let iz=null,izT=null
 function izKur(){
  if(izT)return izT;let koy;const g=izgara({x0:-620,x1:620,z0:-520,z1:620,c:4,tris:cb=>{koy=cb}}),atla=new Set(c.gemiler().map(b=>b.boat)),L=[]
  A.updateMatrixWorld(true);const gez=o=>{if(atla.has(o)||o.userData.kanat)return;if(o.isMesh&&!o.isSkinnedMesh&&o.geometry.attributes.position&&o.material?.side!==T.BackSide&&!o.material?.transparent)L.push(o);o.children.forEach(gez)};gez(A)
  return izT=(async()=>{const M=new T.Matrix4();let t0=performance.now()
   for(const o of L){o.geometry.boundingSphere||o.geometry.computeBoundingSphere();const tek=!o.isInstancedMesh;if(tek&&o.geometry.boundingSphere.radius>3000)continue;const tri=geoTris(o.geometry)
    for(let i=0,n=tek?1:o.count;i<n;i++){M.copy(o.matrixWorld);if(!tek){const m=new T.Matrix4();o.getMatrixAt(i,m);M.multiply(m)}const e=M.elements,X=(x,y,z)=>e[0]*x+e[4]*y+e[8]*z+e[12],Y=(x,y,z)=>e[1]*x+e[5]*y+e[9]*z+e[13],Z=(x,y,z)=>e[2]*x+e[6]*y+e[10]*z+e[14]
     tri((a,b,d,f,g_,h,j,k,l)=>koy(X(a,b,d),Y(a,b,d),Z(a,b,d),X(f,g_,h),Y(f,g_,h),Z(f,g_,h),X(j,k,l),Y(j,k,l),Z(j,k,l)))
     if(performance.now()-t0>5){await new Promise(q=>setTimeout(q,12));t0=performance.now()}}}
   iz=g})()
 }
 // teras boşluğu: buraya giren terasa inmiş sayılır
 const teras=(x,y,z)=>abs(x)<9.6&&z>-16.2&&z<.6&&y>-.7&&y<9.4,TERASTA=(x,z)=>(x/8.1)**2+(z/9.8)**2<1&&z<-.5
 const vapurda=(x,z)=>{for(const b of c.gemiler())if(b.v>.5){const p=b.boat.position;if(abs(x-p.x)<23&&abs(z-p.z)<4.8)return b}return null},GUV=9.7
 // kıyının önünde yüksek yapı yok; ızgaraya düşen martı sayılmaz
 const yuk=(x,z)=>{const h=iz.at(x,z);return z<-20&&h>-60?-1e3:h}
 const zemin=(x,z)=>{if(c.garden())return c.basilan(x,z);if(teras(x,P.y,z)&&TERASTA(x,z))return 0;if(vapurda(x,z))return DENIZ+GUV;const dy=c.dede?.(x,z);if(dy!=null&&dy>DENIZ+2)return dy;const h=iz?yuk(x,z):z>-95?-110:-1e3;return h<-500||h>P.y+3&&kn.S.t<1.4?DENIZ-1:h}
 const engel=(x,y,z)=>{
  if(kn.S.t<1)return 0
  if(c.garden()){const s=G.F.nearSolid(x-O.x,z-O.z,.5);if(s&&s.h>8)return y<s.y+13?'agac':0;return G.solidAt(x,y+.5,z,.35)?'bina':0}
  if(teras(x,y,z))return y<1.2&&(x/9.2)**2+(z/11)**2<1||TERASTA(x,z)&&y<2.4?'teras':0
  const v=vapurda(x,z);if(v)return y<DENIZ+GUV-1.6?'su':0
  return iz&&yuk(x,z)>y+2.2?'bina':0}
 const su=(x,z)=>{if(c.garden())return G.water(x,z)?.w??null;if(vapurda(x,z))return null;const h=iz?yuk(x,z):z>-95?0:-1e3;return h<-500?DENIZ:null}
 const guc=()=>c.garden()?c.gece()?0:c.yagmur()?.4:1:c.gece()?.75:1
 const sicak=(x,y,z)=>{if(!c.garden())return y>58?0:isi(ISI.K,x,z,guc());const a=x-O.x,b=z-O.z;let v=isi(ISI.G,a,b,guc());
  // yanan ateş her saatte ısıtır; kule yamacı gece de kaldırır
  for(const f of G.fires||[])if(f.on&&!G.indoor(f.x+O.x,f.z+O.z)){const d=hypot(f.x-a,f.z-b);if(d<24)v=max(v,3.4*min(1,1.6*(1-(d/24)**2)))}
  if(c.gece())v=max(v,isi(ISI.G.slice(0,2),a,b,.8));return v}
 const kn=makeKanat({P,zemin,engel,su,isi:sicak,tavan:()=>c.garden()?TAVAN:1e9,olay})
 // ── al / bırak
 function al(){if(kn.on||kn.el)return;kn.al();bank.play('rpg_cloth1',{vol:.5,rate:.8});model();c.ilk();izKur();yukle().catch(()=>{})}
 // Gönen kanat alınınca yüklenmeye başlar, uçarken bekler, bitmediyse bulutta sürer
 const yuz=beyaz.querySelector('i');const yukle=()=>G.ready?Promise.resolve():G.load(p=>{yuz.style.transform='scaleX('+p+')'});G.bekle=()=>kn.on&&oy.st!=='bulut'
 function model(){oy.g||=kanatModeli();if(oy.g.g.parent!==hero)hero.add(oy.g.g);oy.g.g.visible=true}
 function birak(sessiz){if(oy.st==='dede'){if(!oy.fade)eve();return}if(!kn.on&&!kn.el)return;turBit(null);const u=kn.on;kn.dur();oy.st='';if(oy.g)oy.g.g.visible=false;if(!sessiz)bank.play('rpg_cloth1',{vol:.4,rate:.7});if(u){if(c.garden()){P.y=c.basilan(P.x,P.z);c.yere()}else c.warp(0,-7.6,pi)}}
 // ── kalkış: kanat sırttayken kenardan atla. ix,iz itilen yön
 function dene(ix,iz){
  if(!kn.el||c.mesgul())return false;const l=hypot(ix,iz),h=l>.05?atan2(-ix,-iz):c.yaw(),dx=-sin(h),dz=-cos(h)
  if(!c.garden()){if(l<.05)return false;for(const s of [.35,.9])if(P.z<-.5){const x=P.x+dx*s,z=P.z+dz*s;if((x/8.55)**2+(z/10.29)**2>=1&&!(z>-3.2&&x>7.7)&&P.y>.3){P.x=P.x+dx*1.8;P.z=P.z+dz*1.8;return ucur(h,max(10,l*1.6),max(P.y,1.5)+.3)}}return false}
  for(const s of l<.05?[0]:[0,.7,1.5]){const x=P.x+dx*s,z=P.z+dz*s;if(P.y-max(G.y(x,z),G.top(x,z,P.y-.6))>3&&!G.solidAt(x,P.y+.9,z,.1)){P.x=x;P.z=z;return ucur(h,max(10,l*1.6),P.y+.5)}}
  return false}
 function ucur(h,v,y){c.temiz();model();kn.kalk(h,v,y);oy.yaw=c.yaw();c.setYaw(h,.2);chaos.event('kanat',20,P);bank.play('slingshot',{vol:.5,rate:.6});bank.play('rpg_cloth1',{vol:.7,rate:.6});oy.son=0;if(!oy.ipucu){oy.ipucu=1;notify(dokunmatik?'Çubuk yana yatar, ileri dalar, geri yükselir. Zıpla fren. Beyaz bulut öbür haritaya götürür.':'A/D yat, W dal, S yüksel, Boşluk fren. Beyaz bulut öbür haritaya götürür.',5200)}return true}
 // ── iniş
 const canK=n=>{fight.hp=max(1,fight.hp-n);fight.hurt=performance.now();chaos.floatText('-'+n,P.x,P.y+1.7,P.z,true)}
 function olay(n){
  if(n==='kalk')return
  const S=kn.S,v=S.v,h=S.h,K=!c.garden();hero.rotation.y=h
  if(oy.st==='bulut')return
  if(K&&teras(P.x,P.y,P.z)){const l=hypot(P.x/8,P.z/9.6);if(l>.94){P.x*=.94/l;P.z*=.94/l}P.z=min(P.z,-1);P.y=0;kn.al();c.yere();turBit(null);bank.play('footstep_concrete',{vol:.6});if(v>15){canK(15);c.dus(4)}else c.kos(min(5,v*.4));chaos.event('kanatEv',60,P);return}
  if(K&&c.dedeDost?.()&&c.dede(P.x,P.z)!=null){turBit(null);oy.st='dede';oy.t=0;bank.play('squelch',{vol:.6,rate:.6});notify('Dip Dede’nin başındasın. B ile dön.',3600);chaos.event('dedeBas',150,P);return}
  if(K){const g=vapurda(P.x,P.z);if(g&&n!=='su'&&n!=='bina'){turBit(null);oy.gemi=g;oy.gp=[P.x-g.boat.position.x,P.z-g.boat.position.z];oy.gx=[-17.6,1.7,17.8].map(x=>x*sign(cos(g.boat.rotation.y))).sort((a,b)=>abs(a-oy.gp[0])-abs(b-oy.gp[0]))[0];oy.st='vapur';oy.t=0;bank.play('impact_wood_heavy',{vol:.6});chaos.event('akbilsiz',150,P);notify('Akbilsiz bindin.',2600);return}
   oy.st='uyan';oy.t=0;turBit(null);if(n==='su'){c.sicra(min(1.2,v/14));bank.play('watersplash1',{vol:.7})}else{bank.play('impact_soft_heavy',{vol:.8});c.salla(.6)}return}
  turBit(null);kn.al()
  if(n==='agac'){const m=oy.takili=kanatModeli();m.guncel({p:-.5,r:.6,v:4},1);m.guncel({p:-.5,r:.6,v:4},1);m.g.position.copy(P);m.g.rotation.y=h;c.scene.add(m.g);oy.takT=25;kn.dur();oy.g.g.visible=false;canK(30);c.salla(.8);bank.play('impact_wood_heavy',{vol:.9});bank.play('leafstep',{vol:.7});for(let i=0;i<26;i++)chaos.bits.emit(P.x,P.y+1,P.z,(rnd()-.5)*5,rnd()*3,(rnd()-.5)*5,{color:rnd()<.5?'#5d7a35':'#7b8f43',s:.05,life:1.8,g:3});c.birakDus();return}
  if(n==='su'){c.sicra(min(1.2,v/14));c.yere(true);return}
  if(n==='bina'){canK(15);c.salla(.6);bank.play('impact_soft_heavy',{vol:.8});c.birakDus();return}
  c.yere();for(let i=0;i<14;i++)chaos.bits.emit(P.x,P.y+.1,P.z,(rnd()-.5)*2-sin(h)*2,.6+rnd(),(rnd()-.5)*2-cos(h)*2,{color:'#b7a888',s:.12,life:.9,g:1,d:1.5,fade:1.3})
  if(n==='kos'){c.kos(min(5.6,v*.45));bank.play('footstep_grass',{vol:.6});chaos.event('kanatIn',30,P)}else{c.yuvarla();canK(15);bank.play('impact_soft_heavy',{vol:.6})}
 }
 // ── bulut: beyazlıkta harita değişir, hız ve yön korunur
 async function bulut(hedef){
  const q=BULUT[hedef==='G'?'K':'G'].cik,S=kn.S,v=max(12,min(20,S.v)),t0=performance.now(),bek=n=>new Promise(f=>setTimeout(f,n)),tur=oy.tur;oy.st='bulut';if(tur)turBit(null);G.busy=true
  beyaz.className='on'+(c.gece()?' gece':'');bank.level('wind',.5);await bek(450)
  try{if(hedef==='G'&&!G.ready){beyaz.classList.add('yuk');await yukle();beyaz.classList.remove('yuk')}}catch(e){console.error('gönen',e);notify('Gönen açılamadı.');G.busy=false;oy.st='';beyaz.className='';S.h+=pi;return}
  if(!kn.on){G.busy=false;oy.st='';beyaz.className='';return}
  oy.gec=true;c.reset(hedef==='G'?'garden':'terrace');oy.gec=false
  const x=hedef==='G'?q.x+O.x:q.x,z=hedef==='G'?q.z+O.z:q.z;P.set(x,hedef==='G'?G.y(x,z)+q.yk:q.y,z);Object.assign(S,{h:q.h,v,p:-.11,r:0,t:2,kald:0});hero.rotation.y=q.h;c.setYaw(q.h,.16);c.gecti(hedef)
  model();await bek(max(700,2500-(performance.now()-t0)));oy.st='';G.busy=false;beyaz.className='';bank.play('swing2',{vol:.4,rate:.5});if(hedef==='G')chaos.event('bulut',80,P)
 }
 // ── kanat turu
 const halkalar=k=>{const t=TUR[k];return t.H||=t.h.map(([x,y,z])=>k==='G'?new V(x+O.x,G.F.ground(x,z)+y,z+O.z):new V(x,y,z))}
 const hm=new T.MeshBasicMaterial({color:'#d4ff1e',fog:false}),hs2=new T.MeshBasicMaterial({color:'#f3f1e6',transparent:true,opacity:.6,fog:false}),hg=new T.TorusGeometry(HALKA,.22,8,40),rg=[0,1,2].map(i=>{const m=new T.Mesh(hg,i?hs2:hm);m.visible=false;m.userData.kanat=1;c.scene.add(m);return m})
 function turBas(k,sn=3.2,sira=0){
  if(yan()!==k)return notify(k==='K'?'Bu tur Kartal’dan başlar.':'Bu tur Gönen’den başlar.',1800);if(c.mesgul())return notify('Önce süren işi bitir.',1400)
  const [x,y,z,h]=TUR[k].bas,s=(sira%2?1:-1)*Math.ceil(sira/2)*2.6;if(!kn.el&&!kn.on)al();c.temiz();model();kn.dur();kn.S.h=h;kn.S.el=false
  P.set(x+cos(h)*s+(k==='G'?O.x:0),k==='G'?c.kuleTop()+2.2:y,z-sin(h)*s+(k==='G'?O.z:0));hero.rotation.y=h;c.setYaw(h,.2);oy.st='say';oy.t=sn;oy.tur={k,i:0,t:0,ceza:0,H:halkalar(k),on:P.clone()};oy.yer=P.clone();oy.sn=9}
 function turBit(v){const t=oy.tur;oy.tur=null;hud.className='';for(const m of rg)m.visible=false;if(!t)return
  if(v==null){if(t.i||t.t>0)notify('Tur bitmedi.',1400);return}
  const q=TUR[t.k],m=q.esik.findIndex(e=>v<=e),ad=['Altın','Gümüş','Bronz'][m];scores.submit(q.id,v,v);c.para([60,35,18][m]||6);bank.play(m===0?'jingles_PIZZA03':'jingles_NES11',{vol:.45,jitter:0});notify(fmt(v)+' sn'+(t.ceza?' · '+t.ceza+' halka kaçtı':'')+(ad?' · '+ad:''),3600);if(net.mode)net.send('kanat',{t:'bitti',k:t.k,v})}
 function turStep(dt){const t=oy.tur;t.t+=dt;const q=t.H[t.i],o=t.i?t.H[t.i-1]:oy.yer,n=t.H[t.i+1]||new V().copy(q).multiplyScalar(2).sub(o),d=new V().subVectors(n,o).setY(0).normalize(),a=new V().subVectors(t.on,q).dot(d),b=new V().subVectors(P,q).setY(P.y+.9-q.y).dot(d)
  let gec=0;if(a<0&&b>=0){const u=a/(a-b),e=new V().lerpVectors(t.on,P,u);e.y+=.9;const m=e.distanceTo(q);gec=m<HALKA+.4?1:m<80?2:0}else if(t.H[t.i+1]&&P.distanceTo(t.H[t.i+1])<P.distanceTo(q)&&b>0)gec=2
  t.on.copy(P);if(gec===1){kn.S.v=min(HIZ.ust,kn.S.v+ITIS);bank.play('ping',{vol:.45,rate:1+t.i*.05});oy.parla=1}else if(gec){t.ceza++;bank.play('ui_error_004',{vol:.4})}
  if(gec){t.i++;if(t.i>=t.H.length)return turBit(round((t.t+t.ceza*2)*10)/10)}
  hud.className='on';hb.textContent=fmt(t.t+t.ceza*2);hs.textContent=(t.i+1)+' / '+t.H.length+' · '+round(P.distanceTo(t.H[t.i]))+' m'}
 function halkaCiz(){const t=oy.tur;rg.forEach((m,j)=>{const q=t?.H[t.i+j];m.visible=!!q&&(j<2||t.i+j<t.H.length);if(!m.visible)return;m.position.copy(q);const n=t.H[t.i+j+1],o=t.i+j?t.H[t.i+j-1]:oy.yer,a=n||q,b=o;m.rotation.y=atan2(a.x-b.x,a.z-b.z);m.scale.setScalar(j?1:1+.05*sin(performance.now()/160))})}
 // yarış: başlatan çağırır, aynı haritadaki isteyen beş saniyede katılır
 let cagri=null
 const yaris=k=>{if(net.mode){net.send('kanat',{t:'cagir',k});turBas(k,6,0)}else turBas(k)}
 net.on('kanat',(d,from)=>{const q=c.kisi(from);if(!q||!d||!TUR[d.k])return
  if(d.t==='cagir'&&d.k===yan()){cagri={k:d.k,son:performance.now()+6000,ad:q.name,n:1};notify(q.name+' kanat turu başlatıyor. Katılmak için E.',4500);bank.play('whistle1',{vol:.3,jitter:0})}
  else if(d.t==='katil'&&cagri)cagri.n++
  else if(d.t==='bitti'&&Number.isFinite(+d.v))notify(q.name+' kanat turunu '+fmt(+d.v)+' saniyede bitirdi.',2600)})
 const katil=()=>{const q=cagri;cagri=null;if(!q)return;const kal=(q.son-performance.now())/1000;if(kal<.6)return notify('Tur başladı.',1200);net.send('kanat',{t:'katil',k:q.k});turBas(q.k,kal,q.n)}
 // ── her karenin sürüşü. true: yürüme çalışmaz
 const eve=()=>{oy.fade=true;c.karart(()=>{oy.fade=false;oy.st='';c.reset('terrace');kn.al();model()})}
 function step(dt,x,z,fr){
  if(oy.st==='bulut')return true
  if(oy.st==='uyan'){oy.t+=dt;if(oy.t<.25)return true;if(!oy.fade){oy.fade=true;c.karart(()=>{oy.fade=false;oy.st='';kn.al();c.reset('terrace');kn.al();model()})}return true}
  if(oy.st==='dede'){oy.t+=dt;c.dedeTepe(P);if((oy.t>45||!c.dedeDost())&&!oy.fade)eve();return true}
  if(oy.st==='vapur'){const g=oy.gemi.boat,k=1-exp(-dt*4);oy.t+=dt;oy.gp[0]=yak(oy.gp[0],oy.gx,k);oy.gp[1]=yak(oy.gp[1],0,k);P.set(g.position.x+oy.gp[0],g.position.y+GUV+.02,g.position.z+oy.gp[1]);if(oy.t>4.2&&!oy.fade){oy.fade=true;c.karart(()=>{oy.fade=false;oy.st='';c.reset('terrace');kn.al();model()})}return true}
  if(oy.st==='say'){P.copy(oy.yer);P.y+=.06*sin(performance.now()/300);oy.t-=dt;const n=Math.ceil(oy.t);if(n!==oy.sn){oy.sn=n;if(n>0)bank.play('ui_click_002',{vol:.5,rate:1})}hud.className='on';hb.textContent=n>0?n:'';hs.textContent=TUR[oy.tur.k].ad;if(oy.t<=0){oy.st='';ucur(kn.S.h,15,P.y);oy.tur.on.copy(P);bank.play('whistle1',{vol:.4,jitter:0})}return true}
  if(!kn.on)return false
  // harita kenarı geri döndürür
  const S=kn.S,g=c.garden(),mx=g?P.x-O.x:P.x,mz=g?P.z-O.z:P.z,dis=g?mx<-446||mx>240||abs(mz)>232:abs(mx)>560||mz<-500||mz>430
  if(dis){const f=wrap(atan2(mx-(g?-100:0),mz)-S.h);x=abs(f)<.15?0:f>0?-1:1}
  kn.step(dt,x,z,fr);if(!kn.on)return oy.st==='uyan'||oy.st==='vapur'||oy.st==='dede'
  hero.rotation.y=S.h
  const k=g?'G':'K',q=BULUT[k],qy=g?G.F.ground(q.x,q.z)+q.yk:q.y;if(S.t>1.5&&hypot(mx-q.x,mz-q.z)<q.r*.8&&abs(P.y-qy)<q.h){bulut(g?'K':'G');return true}
  if(oy.tur)turStep(dt)
  scoresYol+=S.v*dt;if(scoresYol>50){scores.stat('kanat',round(scoresYol));scoresYol=0}
  c.yon(S.h,.17-S.p*.55,dt);return true}
 let scoresYol=0
 // ── kamera: arkadan, hızla açılır, yatışın üçte biri kadar eğilir
 const ck=new V(),bk=new V();let cr=0,cf=60,cd=7,cy=0
 const ucusta=()=>kn.on||oy.st==='say'||oy.st==='uyan'||oy.st==='vapur'||oy.st==='dede'||oy.st==='bulut'
 function kamera(cam,dt,yaw,pitch){
  if(!ucusta()){oy.kam=false;return false}const S=kn.S,ilk=!oy.kam;oy.kam=true;const e=ilk?1:1-exp(-dt*7),hz=min(1,max(0,(S.v-9)/20))
  cr=yak(cr,S.r*.33,e);cf=yak(cf,60+22*hz,ilk?1:1-exp(-dt*3));cd=yak(cd,oy.st==='vapur'?16:oy.st==='dede'?8:6.6+hz*1.4,ilk?1:1-exp(-dt*3))
  ck.set(P.x,P.y+1.5,P.z);bk.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));cam.position.copy(ck).addScaledVector(bk,cd)
  const y=c.garden()?G.y(cam.position.x,cam.position.z)+.5:teras(cam.position.x,cam.position.y,cam.position.z)?.4:DENIZ+1;if(cam.position.y<y)cam.position.y=y
  cam.rotation.set(-pitch,yaw,cr,'YXZ');if(c.sakin())cam.rotation.z=0;const f=cf+(oy.parla||0)*5;if(abs(cam.fov-f)>.02||cam.near!==.11){cam.fov=f;cam.near=.11;cam.updateProjectionMatrix()}hero.visible=true;return true}
 // ── bulut görünüşü: yumuşak kümeler
 const pc=document.createElement('canvas');pc.width=pc.height=128;{const x=pc.getContext('2d');for(let i=0;i<26;i++){const a=rnd()*6.28,r=rnd()*34,X=64+cos(a)*r,Y=64+sin(a)*r*.8,R=16+rnd()*18,g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}}
 const pt=new T.CanvasTexture(pc),ust=new T.SpriteMaterial({map:pt,depthWrite:false,fog:false,transparent:true}),alt=ust.clone(),ren=[['#ffd9c2','#a9788c'],['#ffffff','#b9cbd9'],['#5a6690','#2a3050']],bl={}
 for(const k of ['K','G']){const g=new T.Group(),q=BULUT[k];g.userData.kanat=1;for(let i=0;i<34;i++){const a=i*2.4,r=Math.sqrt(i/34),s=new T.Sprite(i%3?ust:alt),yy=(rnd()-.35)*(1-r*.75);s.position.set(cos(a)*r*q.r,yy*q.h*1.5-(i%3?0:q.h*.35),sin(a)*r*q.r*.8);s.scale.setScalar(q.r*(.86-.3*r+rnd()*.25));s.material=i%3?ust:alt;g.add(s)}g.visible=false;(k==='K'?A:B).add(g);bl[k]=g}
 // yükselen havada dönen kuşlar
 const kg=new T.BufferGeometry();kg.setAttribute('position',new T.Float32BufferAttribute([0,0,.22,0,0,-.2,.85,.16,.06, 0,0,.22,0,0,-.2,-.85,.16,.06],3));kg.computeVertexNormals();const KN=5,km=new T.InstancedMesh(kg,new T.MeshBasicMaterial({color:'#2b2c33',side:T.DoubleSide}),30);km.frustumCulled=false;km.userData.kanat=1;c.scene.add(km);const ob=new T.Object3D()
 function kuslar(t){const g=c.garden(),L=ISI[g?'G':'K'];let n=0;if(!(g&&(c.gece()||!G.ready||G.zone)))for(const [x,z,r] of L){const X=g?x+O.x:x,Z=g?z+O.z:z;for(let i=0;i<KN;i++){const a=t*(.32+.03*i)+i*1.3+x,R=r*(.35+.09*i),y=(g?G.F.ground(x,z)+30:(-60))+i*4+3*sin(t*.2+i);ob.position.set(X+cos(a)*R,y,Z+sin(a)*R);ob.rotation.set(0,-a,-.35);const f=sin(t*7+i*2)*max(0,sin(t*.5+i));ob.scale.set(1.3,1+f*3.4,1.3);ob.updateMatrix();km.setMatrixAt(n++,ob.matrix)}}km.count=n;km.instanceMatrix.needsUpdate=true}
 // hızla kenarlarda ince hava çizgileri
 const CN=36,lm=new T.InstancedMesh(new T.BoxGeometry(.014,.014,2.4),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,depthWrite:false,fog:false}),CN),LN=Array.from({length:CN},()=>[rnd()*6.28,2.6+rnd()*5,rnd()*26]);lm.frustumCulled=false;lm.visible=false;lm.userData.kanat=1;c.scene.add(lm)
 function cizgi(dt){const S=kn.S,k=kn.on&&oy.st===''?min(1,max(0,(S.v-20)/9)):0;lm.visible=k>.02;if(!k)return;lm.material.opacity=.32*k;const p=S.vy/max(8,S.v);LN.forEach((l,i)=>{l[2]=(l[2]+S.v*dt)%26;const u=cos(l[0])*l[1],w=sin(l[0])*l[1],d=l[2]-15;ob.position.set(P.x+cos(S.h)*u+sin(S.h)*d,P.y+1.4+w-p*d,P.z-sin(S.h)*u+cos(S.h)*d);ob.rotation.set(p,S.h,0,'YXZ');ob.scale.setScalar(1);ob.updateMatrix();lm.setMatrixAt(i,ob.matrix)});lm.instanceMatrix.needsUpdate=true}
 // ── askılar: terasta, seyir kulesinin tepesinde, taş sütunların tepesinde
 const ASKI=[{k:'K',x:-7.15,y:0,z:-1.05,a:.35}];function aski(q,kok){const g=new T.Group(),m=new T.MeshStandardMaterial({color:'#3a3d42',metalness:.6,roughness:.45});const cub=(w,h,d,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;g.add(o)};for(const s of [-.42,.42]){cub(.05,1.35,.05,s,.68,0);cub(.05,.05,.5,s,.03,0)}cub(.9,.05,.05,0,1.3,0);cub(.9,.05,.05,0,.35,0)
  for(const s of [-.24,.02,.28]){const r=rulo();r.position.set(s,.98,.13);r.rotation.set(-.1,0,.05);g.add(r)}g.position.set(q.x,q.y,q.z);g.rotation.y=q.a;g.userData.kanat=1;kok.add(g)}
 aski(ASKI[0],A)
 function hazir(){const u=c.kuleTop(),s=c.sutun();ASKI.push({k:'G',x:-396.4,y:u,z:121.4,a:.8},{k:'G',x:s.x+1.1,y:s.y,z:s.z+.6,a:.4});for(const q of ASKI.slice(1))aski(q,B)}
 const yakin=()=>{const g=c.garden(),k=yan();return ASKI.find(q=>q.k===k&&hypot(P.x-q.x-(g?O.x:0),P.z-q.z-(g?O.z:0))<1.5&&abs(P.y-q.y)<1.6)}
 function adaylar(){const o=[];if(cagri&&performance.now()<cagri.son&&cagri.k===yan())o.push({key:'kanatKatil',label:'Kanat turuna katıl',d:-6,act:katil,ic:'wind'});const q=yakin();if(!q)return o;const at=[q.x+(q.k==='G'?O.x:0),q.y+1,q.z+(q.k==='G'?O.z:0)]
  if(!kn.el)o.push({key:'kanatAl',label:'Kanadı al',d:-.4,act:al,ic:'wind',at,ar:.8});else o.push({key:'kanatTur',label:net.mode?'Kanat turu: yarış başlat':'Kanat turu',d:-.4,act:()=>yaris(q.k),ic:'gauge',at,ar:.8},{key:'kanatKoy',label:'Kanadı yerine as',d:.9,act:()=>birak(),ic:'wind',at,ar:.8});return o}
 const menu=()=>[{label:kn.el||kn.on?'Kanadı bırak':'Kanadı al',icon:'wind',sub:kn.el?'Sırtında':'Yüksekten atla, açılır',act:()=>kn.el||kn.on?birak():c.mesgul()?notify('Önce süren işi bitir.',1400):al()},{label:'Kanat turu',icon:'gauge',sub:c.garden()?'Gönen, 16 halka':'Kartal, 12 halka',act:()=>yaris(yan())}]
 let ds=0
 function guncel(dt,t){
  if((kn.el||kn.on)&&fight.hp<=0)birak(true)
  if(oy.g?.g.visible)oy.g.guncel(poz()||{el:1},dt);if(oy.takili&&(oy.takT-=dt)<0){oy.takili.sil();oy.takili=null}
  const g=c.garden(),m=c.mod(),r=ren[m]||ren[1];ust.color.set(r[0]);alt.color.set(r[1]);ust.opacity=alt.opacity=.92
  for(const k of ['K','G']){const q=BULUT[k],b=bl[k];b.visible=k==='G'?g&&G.ready&&!G.zone:!g&&c.disari();if(b.visible)b.position.set(q.x+3*sin(t*.05),(k==='G'?G.F.ground(q.x,q.z)+q.yk:q.y)+sin(t*.21),q.z)}
  km.visible=ucusta()||!g||P.y-G.y(P.x,P.z)>6;if(km.visible)kuslar(t);halkaCiz();cizgi(dt);oy.parla=max(0,(oy.parla||0)-dt*3)
  const u=kn.on&&oy.st!=='bulut';gost.className=u?'on':'';if(u&&(ds-=dt)<0){ds=.12;gb[0].textContent=round(kn.S.v*3.6);gb[1].textContent=round(max(0,c.garden()?kn.S.yk:P.y-DENIZ));gost.classList.toggle('kalk',kn.S.kald>1)}
  if(kn.on&&kn.S.kald>1&&rnd()<dt*14)chaos.bits.emit(P.x+(rnd()-.5)*12,P.y-3+rnd()*5,P.z+(rnd()-.5)*12,0,3+rnd()*2,0,{color:'#fff3c9',s:.05,life:1.4,g:0,fade:1})
  // yüksekten bakınca pus açılır
  G.pus=yak(G.pus??1,g&&ucusta()?1-.5*min(1,max(0,(P.y-G.y(P.x,P.z)-8)/24)):1,1-exp(-dt*2))}
 const poz=()=>ucusta()?{p:kn.S.p,r:kn.S.r,v:kn.S.v,f:oy.st==='uyan'?1:kn.S.fren,el:oy.st==='vapur'||oy.st==='dede'?1:0}:kn.el?{el:1}:null
 // reset() ve savaş: bulut geçişi dışında uçuş biter
 function kes(){if(oy.gec)return;turBit(null);if(kn.on||oy.st&&oy.st!=='uyan'&&oy.st!=='vapur'&&oy.st!=='dede'){kn.dur();oy.st='';beyaz.className='';if(oy.g)oy.g.g.visible=false}}
 return {S:kn.S,oy,al,birak,dene,step,kamera,guncel,poz,kes,hazir,adaylar,menu,turBas,yaris,izKur,ucur,get iz(){return iz},get on(){return ucusta()},get el(){return kn.el},ruzgar:()=>ucusta()?min(.75,.1+(kn.S.v-8)*.028):0,get tur(){return oy.tur}}
}
