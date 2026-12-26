import * as T from './three.js'
import {zincir,yayGer,okYap} from './bombamodel.js'
// ═══════════════ v47 alev, buz, döner namlu, yay, şimşek, çekim, testere ═══════════════
// Kurallar bomba.js ile aynı: silahı tutan yalnız olayı söyler, akışı herkes tutanın duruşundan kendisi çizer.
// Hasarı, yanmayı, donmayı ve çekilmeyi her oyuncu kendine uygular; botlara odayı kuran, hayvana ve Alice'e tutan.
// Ağ: net.yakin('sl',[iş, ...])
//   b tür hal            akış (hal 0 dur, 1 aç, 2 testere kesiyor). Saniyede bir yinelenir; susan 1,8 sn'de söner
//   d pid yanma buz      kişinin hali: kalan yanma ve buz kalıbı saniyesi          k pid        kalıp kırıldı
//   o no px py pz vx vy vz yanan        ok atıldı
//   w no x y z pid can yanan yön        ok saplandı (pid 0: yer; değilse x y z kişiye göre uzaklık)
//   s uç[3] su [x y z ...] [pid can ...] şimşek            y x z        su üstünde buz
//   u sahip no           buz ateşi söndürdü                g pid x y z  kişiyi çek     f pid vx vy vz  fırlat
const {sin,cos,abs,min,max,hypot,exp,sqrt,floor,ceil,PI:pi,random:rnd}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const AKIS={s_alev:{R:8,a:.17,can:45,yak:100/6},s_dondur:{R:7.5,a:.16,can:12,yak:100/6},s_testere:{R:1.75,a:.42,can:90,yak:4}},TIK=.25
const YUK=V(0,1,0),yer3=(a,i)=>[a[i],a[i+1],a[i+2]].every(Number.isFinite)
export function makeOzel(ctx,bomba){
 const {scene,cam,P,bank,chaos,net,notify,fight}=ctx,{kat,gorus,taban,puf,kisiler,ses,ton}=bomba,y2=v=>Math.round(v*100)/100,u3=v=>[y2(v.x),y2(v.y),y2(v.z)]
 const ben=()=>net.mode?net.pid:'ben',kim=p=>p===ben(),yolla=(...a)=>{if(net.mode)net.yakin('sl',a)},kuran=()=>net.host||!net.mode,bahce=()=>ctx.garden(),icM=p=>!bahce()&&ctx.hit.bolge(p)
 const akan=new Map(),haller=new Map(),oklar=[],saplanan=[],simsekler=[],buzlar=[],donme=new Map()
 const S={ger:0,gerT:0,cekis:0,calisan:false,don:0,isi:0,gonder:0,buz:0,donuk:0,yan:0,yakan:null,tut:null,tik:0,kez:new Map(),icten:0,adim:0,uyari:0}
 let no=1,simdi=0
 // ── kişinin yeri, namlusu, yönü
 const yerOf=pid=>kim(pid)?P:ctx.peers().get(pid)?.actor.object.position
 const n1=V(),n2=V(),n3=V(),n4=V()
 function namlu(pid,o){if(kim(pid)){const m=ctx.namlu();if(m)return o.copy(m);return o.set(P.x-sin(ctx.yaw())*.7+cos(ctx.yaw())*.15,P.y+1.4,P.z-cos(ctx.yaw())*.7-sin(ctx.yaw())*.15)}
  const q=ctx.peers().get(pid);if(!q)return null;const m=q.actor.muzzle?.(o);if(m)return m;const p=q.actor.object.position,y=q.actor.object.rotation.y;return o.set(p.x-sin(y)*.7+cos(y)*.15,p.y+1.35,p.z-cos(y)*.7-sin(y)*.15)}
 function yon(pid,o,m){if(kim(pid)){o.copy(ctx.vektor('',1).to).sub(m);if(o.lengthSq()<1.2)cam.getWorldDirection(o);return o.normalize()}const q=ctx.peers().get(pid);if(!q)return null;const y=q.actor.object.rotation.y,g=-(q.x?.g||0);return o.set(-sin(y)*cos(g),sin(g),-cos(y)*cos(g))}
 // bir akışın içinde mi: gövde ekseni boyunca en yakın nokta, arada duvar yok
 function icinde(p,o,d,A,b=1){n3.set(p.x,p.y+1*b,p.z).sub(o);const t=clamp(n3.dot(d),0,A.R);if(t>=A.R)return false;n4.copy(o).addScaledVector(d,t);const dy=clamp(n4.y-p.y,.15,1.7*b);const r=.32+t*A.a;if(hypot(n4.x-p.x,n4.y-p.y-dy,n4.z-p.z)>r)return false;return gorus(o,n3.set(p.x,p.y+dy,p.z))}
 const uzunluk=(o,d,R)=>{const ic=icM(o);for(let t=.3;t<R;t+=.25)if(kat(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t,ic))return max(.3,t-.2);return R}
 // ── sürekli sesler: her kişiye bir gürültü ve bir motor
 const sesler=new Map()
 function dongu(k,p,o){const ac=ctx.ac();if(!ac||ac.state!=='running'||!ac.noise)return;const d=p?hypot(p.x-P.x,p.y-P.y-1,p.z-P.z):0,v=(o.vol||.1)/(1+d*(o.az||.16));let s=sesler.get(k);if(v<.002&&!s)return
  if(!s){const g=ac.createGain(),f=ac.createBiquadFilter();g.gain.value=0;f.type=o.sz||'bandpass';f.Q.value=o.q||.7;f.connect(g).connect(ac.destination);const n=[];if(o.gur!==0){const b=ac.createBufferSource(),bg=ac.createGain();b.buffer=ac.noise;b.loop=true;bg.gain.value=o.gur||1;b.connect(bg).connect(f);b.start(0,rnd());n.push(b)}const os=[];for(const [t,c,w] of o.osc||[]){const q=ac.createOscillator(),qg=ac.createGain();q.type=t;q.frequency.value=o.f;qg.gain.value=w;q.connect(qg).connect(f);q.start();n.push(q);os.push([q,c])}s={g,f,n,os};sesler.set(k,s)}
  const t=ac.currentTime;s.son=simdi;s.g.gain.setTargetAtTime(v,t,.05);s.f.frequency.setTargetAtTime(o.fl||900,t,.05);for(const [q,c] of s.os)q.frequency.setTargetAtTime(o.f*c,t,.04)}
 function sesTemiz(hep){for(const [k,s] of sesler)if(hep||simdi-s.son>.12){const ac=ctx.ac();s.g.gain.setTargetAtTime(0,ac.currentTime,.05);setTimeout(()=>{for(const n of s.n)try{n.stop()}catch{}s.g.disconnect()},300);sesler.delete(k)}}
 // ═════ tutan: tuşlar
 const izin=()=>ctx.izin()&&!S.donuk&&!S.tut
 let basildi=false,elSon=''
 // tek tık (hunt): basılı tutulan silahlarda yalnız kenarı bildirir
 function bas(k){if(!ctx.izin(1)||S.donuk||ctx.dolan())return true;if(k==='s_cekim'){cekTik();return true}if(ctx.yakit(k)<=0){if(simdi-S.uyari>.35){S.uyari=simdi;bank.play('dryfire',{vol:.45})}ctx.doldur();return true}basildi=true;return true}
 function akisim(k,hal){const a=akan.get(ben());if(hal){if(!a||a.k!==k||a.hal!==hal||simdi-S.gonder>1){S.gonder=simdi;yolla('b',k,hal)}if(!a||a.k!==k)akan.set(ben(),{k,hal,t:0,tik:0,son:simdi});else{a.hal=hal;a.son=simdi}}else if(a){akan.delete(ben());yolla('b',a.k,0)}}
 function benimAdim(dt){const k=ctx.elde(),tus=ctx.basili()&&izin()&&!ctx.dolan();if(k!==elSon){if(S.calisan)motorKapat();S.ger=0;S.cekis=0;elSon=k;if(tut)birak(0)}
  if(!tus)basildi=false
  // döner namlu
  S.don=clamp(S.don+(k==='s_doner'&&tus&&ctx.yakit(k)>0?dt/.8:-dt/1.4),0,1);S.isi=max(0,S.isi-dt*.22)
  if(k==='s_alev'||k==='s_dondur'){if(tus&&ctx.yakit(k)>0){akisim(k,1);ctx.harca(k,AKIS[k].yak*dt);ctx.hazir();if(ctx.yakit(k)<=0){akisim(k,0);ctx.doldur()}}else akisim(k,0)}
  else if(k==='s_testere')testere(dt,tus)
  else if(k==='s_yay'){if(tus&&ctx.yakit(k)>0){if(!S.ger)bank.play('slingpull',{vol:.4,rate:.8});S.ger=min(1,S.ger+dt/.95);akisim(k,1);ctx.hazir()}else if(S.ger>0){const g=S.ger;S.ger=0;akisim(k,0);if(izin()&&g>.12)okAt(g)}else akisim(k,0)}
  else if(akan.has(ben()))akisim(k,0)
  if(k==='s_cekim')cekAdim(dt)}
 // ── testere: üç çekişte çalışır
 function motorKapat(){if(S.calisan)ses('exhale',P,{vol:.3,rate:.6});S.calisan=false;S.cekis=0;akisim('s_testere',0)}
 function testere(dt,tus){S.cT=(S.cT||0)-dt;if(!S.calisan){if(tus&&ctx.yakit('s_testere')>0&&S.cT<=0){S.cT=.42;S.cekis++;ses('slide',P,{vol:.5,rate:.7});chaos.tone({f:60,to:44+S.cekis*22,dur:.34,vol:.2+S.cekis*.06,type:'sawtooth'});ctx.hazir();ctx.sarsil(.06);if(S.cekis>=3){S.calisan=true;S.cT=.3;for(let i=0;i<9;i++)puf.at(P.x+(rnd()-.5)*.3,P.y+1.15,P.z+(rnd()-.5)*.3,(rnd()-.5),.8+rnd(),(rnd()-.5),{renk:'#8f97a3',s0:.12,s1:.7,a:.45,L:1.1})}else yolla('b','s_testere',3)}return}
  if(!ctx.izin()||ctx.yakit('s_testere')<=0){motorKapat();if(ctx.yakit('s_testere')<=0)ctx.doldur();return}
  const kes=tus&&S.cT<=0;akisim('s_testere',kes?2:1);ctx.harca('s_testere',kes?4*dt:.5*dt);if(kes){ctx.hazir();ctx.sarsil(.05)}}
 // ── yay
 const atesVar=p=>bomba.alan.some(a=>a.tip==='ates'&&a.p.distanceTo(p)<a.R+.8)||S.yan>0||ctx.atesler().some(f=>hypot(f.x-p.x,f.z-p.z)<1.4+f.s*.6&&abs(f.y-p.y)<2.6)
 const yay_=(a,b,sp)=>{const dx=b.x-a.x,dz=b.z-a.z,d=max(.05,hypot(dx,dz)),h=b.y-a.y,g=chaos.G*.45,s2=sp*sp,q=s2*s2-g*(g*d*d+2*h*s2),t=q>=0?Math.atan((s2-sqrt(q))/(g*d)):pi/4+.5*Math.atan2(h,d);return V(dx/d*cos(t)*sp,sin(t)*sp,dz/d*cos(t)*sp)}
 function okAt(g){const m=namlu(ben(),V()),{to}=ctx.vektor('',1),v=yay_(m,to,26+36*g),yan=atesVar(P)?1:0;if(!gorus(V(P.x,P.y+1.4,P.z),m))m.set(P.x,P.y+1.4,P.z);const n=no++;ctx.harca('s_yay',1);ctx.atis('s_yay');ses('slingshot',P,{vol:.5,rate:1.25-g*.3});ses('swing',P,{vol:.35,rate:2});okKur(ben(),n,m,v,yan,g);yolla('o',n,...u3(m),...u3(v),yan);ctx.doldur()}
 function okKur(sahip,n,p,v,yan,g=0){const m=okYap();m.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(m);const o={sahip,n,p:p.clone(),v:v.clone(),yan,g,t:0,m};oklar.push(o);if(oklar.length>40)okSil(oklar.shift());okCiz(o);return o}
 const okSil=o=>scene.remove(o.m),okCiz=o=>{o.m.position.copy(o.p).addScaledVector(n1.copy(o.v).normalize(),.55);o.m.quaternion.setFromUnitVectors(ILERI,n1.copy(o.v).normalize())},ILERI=V(0,0,-1)
 function sapla(o,p,pid,can,bas_){const d=o.v.clone().normalize(),q=yerOf(pid);const e=pid&&q?p.clone().sub(q):p;if(!pid){ses('impact_plank_medium',p,{vol:.6,rate:1.5});ses('impact_wood_medium',p,{vol:.5,rate:1.3})}else ses('impact_punch_medium',p,{vol:.6,rate:1.3});yolla('w',o.n,...u3(e),pid||0,can,o.yan,...u3(d),bas_?1:0);okSaplan(ben(),o.n,e,pid,can,o.yan,d,bas_)}
 function okSaplan(sahip,n,e,pid,can,yan,d,bas_){const i=oklar.findIndex(o=>o.sahip===sahip&&o.n===n),m=i>=0?oklar.splice(i,1)[0].m:okYap();if(i<0)scene.add(m);const s={m,e:V(...(e.isVector3?[e.x,e.y,e.z]:e)),pid:pid||0,d:d.clone(),t:0,yan,y:0,son:pid?9:25,sahip,sal:1};if(pid){const q=ctx.peers().get(pid),y=kim(pid)?0:q?.actor.object.rotation.y||0;s.y=y;if(kim(pid)&&ctx.ilkKisi())m.visible=false}saplanan.push(s);while(saplanan.length>26)scene.remove(saplanan.shift().m)
  if(!pid){m.position.copy(s.e).addScaledVector(d,.12-.55+.55);m.quaternion.setFromUnitVectors(ILERI,d);for(let j=0;j<7;j++)chaos.bits.emit(s.e.x,s.e.y,s.e.z,(rnd()-.5)*2-d.x*2,rnd()*2,(rnd()-.5)*2-d.z*2,{color:'#8d877c',s:.03,life:.6,g:10})}
  if(yan)bomba.tutustur(s.pid?yerOf(pid)?.clone()||s.e:s.e,1.5)
  if(pid){if(kim(pid)&&!kim(sahip)){ctx.vur({n:can,x:d.x,z:d.z,k:'s_yay',h:bas_?1:0,g:1,w:can>70?1:0},sahip);if(yan)yak(sahip,3)}botaVur(pid,sahip,{n:can,x:d.x,z:d.z,k:'s_yay',h:bas_?1:0});if(yan)botHal(pid,sahip,3,0)}}
 const botBul=pid=>kuran()&&typeof pid==='string'&&pid.startsWith('bot')?ctx.botlar().find(b=>b.pid===pid):null
 function botaVur(pid,sahip,d){const b=botBul(pid);if(!b)return;const h=haller.get(pid);if(h?.donuk>0&&d.k!=='s_dondur'){d.n*=1.5;kirildi(pid);yolla('k',pid)}ctx.botVur(b,sahip,d)}
 function okAdim(dt){for(let i=oklar.length-1;i>=0;i--){const o=oklar[i];o.t+=dt;const mi=kim(o.sahip);let h=min(dt,.1),bitti=false;while(h>0&&!bitti){const s=min(h,1/120);h-=s;n2.copy(o.p);o.v.y-=chaos.G*.45*s;o.p.addScaledVector(o.v,s);const ic=icM(n2);if(kat(o.p.x,o.p.y,o.p.z,ic)){if(mi)sapla(o,n2.clone(),0,0);else if(o.t>4)okSil(o);bitti=true;if(!mi){o.v.set(0,0,0).add(n1.copy(o.p).sub(n2).normalize().multiplyScalar(.01));o.dur=1}break}
    if(mi){let v=null;for(const q of kisiler()){const y=o.p.y-q.p.y;if(y<0||y>1.85)continue;if(hypot(o.p.x-q.p.x,o.p.z-q.p.z)<(y>1.45?.2:.3)){v=q;break}}
     if(v){const b=o.p.y-v.p.y>1.47,can=round(clamp((30+80*o.g)*(b?1.4:1),0,120));sapla(o,o.p.clone(),v.pid,can,b);ctx.isabet(b);bitti=true;break}
     const L=n1.copy(o.p).sub(n2).length(),d=n1.clone().normalize(),c=chaos.rayBodies(n2,d,L+.02);if(c){chaos.shoot(c,d,1.2+o.g*2,o.p.clone());if(c.b?.sleep===false||c.t){sapla(o,o.p.clone(),0,0);const e=saplanan.at(-1);e.son=.05}bitti=true;break}
     if(ctx.degdi(n2,o.p)){ctx.canli(o.p.clone(),.7,30+80*o.g);ctx.isabet(0);sapla(o,o.p.clone(),0,0);saplanan.at(-1).son=.05;bitti=true;break}}
    if(o.p.y<-70||o.t>7){okSil(o);if(oklar[i]===o)oklar.splice(i,1);bitti=true;break}}
   if(oklar[i]!==o)continue
   if(o.dur){oklar.splice(i,1);okSil(o);continue}
   okCiz(o);if(o.yan)alevcik(o.p,.16,2);else if(rnd()<.6)puf.at(o.p.x,o.p.y,o.p.z,0,0,0,{renk:'#ffffff',s0:.02,s1:.05,a:.25,L:.25})}
  for(let i=saplanan.length-1;i>=0;i--){const s=saplanan[i];s.t+=dt;if(s.sal>0){s.sal-=dt*2.2;s.m.rotateZ(sin(s.t*70)*.05*max(0,s.sal))}if(s.pid){const q=yerOf(s.pid),y=kim(s.pid)?ctx.govde():ctx.peers().get(s.pid)?.actor.object.rotation.y;if(!q){s.t=99}else{if(s.y0===undefined)s.y0=y;const a=y-s.y0,c=cos(a),n=sin(a);s.m.position.set(q.x+s.e.x*c+s.e.z*n,q.y+s.e.y,q.z-s.e.x*n+s.e.z*c);n1.set(s.d.x*c+s.d.z*n,s.d.y,-s.d.x*n+s.d.z*c);s.m.quaternion.setFromUnitVectors(ILERI,n1);s.m.position.addScaledVector(n1,.1)}}
   if(s.yan&&s.t<6&&!s.pid&&rnd()<.7)alevcik(s.e,.2,1);if(s.t>s.son){scene.remove(s.m);saplanan.splice(i,1)}}}
 const round=Math.round
 // ── şimşek
 function simsek(m){const o=cam.position,f=cam.getWorldDirection(V()),{to}=ctx.vektor('',1),yag=ctx.yagmur()&&!icM(P),L=kisiler(),atla=max(.1,m.clone().sub(o).dot(f)),dm=m.distanceTo(to);let ilk=null,D=min(26,dm+.7)
  for(const q of L)for(const y of [.4,1,1.55]){n1.set(q.p.x,q.p.y+y,q.p.z).sub(o);const t=n1.dot(f);if(t<atla||t-atla>D)continue;if(sqrt(max(0,n1.lengthSq()-t*t))<.55&&gorus(m,n2.set(q.p.x,q.p.y+1,q.p.z))){D=t-atla;ilk=q}}
  const yol=[...u3(m)],kisi=[],vurulan=new Set,uc=ilk?V(ilk.p.x,ilk.p.y+1.1,ilk.p.z):dm>26?m.clone().add(f.clone().multiplyScalar(26)):to.clone();yol.push(...u3(uc));let su=0
  if(ilk){let q=ilk,can=35;const say=yag?5:3;for(let i=0;i<say&&q;i++){vurulan.add(q.pid);kisi.push(q.pid,can);can=i?15:25;const e=q;q=null;let d=6;for(const r of L){if(vurulan.has(r.pid)||!ctx.dusman(r.pid))continue;const x=r.p.distanceTo(e.p);if(x<d&&gorus(n1.set(e.p.x,e.p.y+1.2,e.p.z),n2.set(r.p.x,r.p.y+1.2,r.p.z))){d=x;q=r}}if(q)yol.push(...u3(V(q.p.x,q.p.y+1.1,q.p.z)))}ctx.isabet(0)}
  else{const w=ctx.suYuzu(uc.x,uc.z);if(w!=null&&uc.y<w+.35)su=1;const c=chaos.rayBodies(o.clone().addScaledVector(f,atla),f,D);if(c){chaos.shoot(c,f,2.2,uc.clone())}else ctx.canli(uc,1.1,35)}
  yolla('s',su,yol,kisi);simsekCiz(yol,su);simsekVur(ben(),su,yol,kisi)}
 function simsekVur(sahip,su,yol,kisi){for(let i=0;i<kisi.length;i+=2){const pid=kisi[i],n=clamp(+kisi[i+1]||0,0,35),q=yerOf(pid);if(!q)continue;const j=min(yol.length-3,i/2*3),x=q.x-yol[j],z=q.z-yol[j+2],l=hypot(x,z)||1;if(kim(pid)&&!kim(sahip))ctx.vur({n,x:x/l,z:z/l,k:'s_simsek',g:1,w:0},sahip);botaVur(pid,sahip,{n,x:x/l,z:z/l,k:'s_simsek'});kivil(q)}
  if(su){const x=yol[3],z=yol[5];if(ctx.suda()&&ctx.ayakta()&&hypot(P.x-x,P.z-z)<45){if(kim(sahip))ctx.kendine(18,{x:0,z:0},'s_simsek');else ctx.vur({n:25,x:0,z:0,k:'s_simsek',g:1,w:0},sahip)}for(const q of kisiler())if(ctx.peers().get(q.pid)?.x?.sw)kivil(q.p)}}
 const kivil=p=>{for(let i=0;i<22;i++)chaos.sparks.emit(p.x+(rnd()-.5)*.5,p.y+.2+rnd()*1.5,p.z+(rnd()-.5)*.5,(rnd()-.5)*4,rnd()*4,(rnd()-.5)*4,{color:i%3?'#8fd0ff':'#ffffff',s:.035,life:.35,g:6,d:2})}
 const segG=new T.CylinderGeometry(1,1,1,5,1,true).translate(0,.5,0),segN=170,seg=new T.InstancedMesh(segG,new T.MeshBasicMaterial({color:new T.Color(1.3,2.2,4),transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),segN);seg.frustumCulled=false;seg.renderOrder=8;seg.visible=false;scene.add(seg)
 function simsekCiz(yol,su){const N=[];for(let i=0;i+5<yol.length;i+=3)N.push([V(yol[i],yol[i+1],yol[i+2]),V(yol[i+3],yol[i+4],yol[i+5])]);simsekler.push({N,t:0,y:0,p:[]});const a=N[0][0],b=N[0][1];ses('sf_forceField',a,{vol:.7,rate:1.9});ses('thunder',a,{vol:.45,rate:1.9});ses('sizzle',b,{vol:.5,rate:1.7,delay:.04});chaos.flas(b,'#8fc8ff',130,16);chaos.flas(a,'#8fc8ff',60,9);kivil(n1.copy(b).setY(b.y-.6));if(!su)chaos.decal?.(b.x,b.z,'soot',.5);else{for(let i=0;i<40;i++){const w=rnd()*pi*2,r=rnd()*9;chaos.sparks.emit(b.x+cos(w)*r,b.y+.05,b.z+sin(w)*r,(rnd()-.5)*2,rnd()*1.6,(rnd()-.5)*2,{color:'#9fd8ff',s:.05,life:.4+rnd()*.4,g:4,d:1})}}}
 function simsekAdim(dt){let n=0;for(let i=simsekler.length-1;i>=0;i--){const s=simsekler[i];s.t+=dt;if(s.t>.3){simsekler.splice(i,1);continue}s.y-=dt;if(s.y<=0){s.y=.045;s.p=[];for(const [a,b] of s.N)kirik(s.p,a,b,1)}const k=(1-s.t/.3);for(const [a,b,w] of s.p){if(n>=segN)break;n1.copy(b).sub(a);const l=n1.length();if(l<.001)continue;M4.compose(a,Q.setFromUnitVectors(YUK,n1.divideScalar(l)),n2.set(.022*w*k,l,.022*w*k));seg.setMatrixAt(n++,M4)}}seg.visible=n>0;if(n){seg.count=n;seg.instanceMatrix.needsUpdate=true}}
 const M4=new T.Matrix4(),Q=new T.Quaternion()
 function kirik(L,a,b,w){const d=b.clone().sub(a),l=d.length(),n=clamp(ceil(l/.55),2,18);let o=a.clone();for(let i=1;i<=n;i++){const t=i/n,j=i<n?min(.38,l*.09)*sin(t*pi)**.4:0,q=a.clone().addScaledVector(d,t).add(n1.set((rnd()-.5)*2*j,(rnd()-.5)*2*j,(rnd()-.5)*2*j));L.push([o,q,w]);if(w===1&&i<n&&rnd()<.28){const e=q.clone().add(n1.set((rnd()-.5)*1.6,(rnd()-.5)*1.6,(rnd()-.5)*1.6));kirik(L,q,e,.45)}o=q}}
 // ═════ çekim eldiveni
 let tut=null
 function cekTik(){if(tut)return birak(1);ctx.hazir();const o=cam.position,f=cam.getWorldDirection(V()),e=V(P.x,P.y+1.4,P.z),atla=max(.1,e.clone().sub(o).dot(f))
  // gelen bomba ya da roket: olduğu gibi geri
  let en=null,D=9;for(const b of bomba.liste.values()){if(b.yok)continue;n1.copy(b.p).sub(e);const d=n1.length();if(d<D&&(d<1.2||n1.dot(f)/d>.86)&&gorus(e,b.p)){D=d;en=b}}
  if(en){const {to}=ctx.vektor('',1),v=en.k==='s_roket'?to.clone().sub(en.p).normalize().multiplyScalar(28):ctx.coz(en.p,to,19);bomba.yonelt(en,v);dalga(e,en.p);ses('sf_forceField',P,{vol:.7,rate:1.5});ctx.atis('s_cekim');return}
  const c=chaos.rayBodies(o.clone().addScaledVector(f,atla),f,14);let kisi=null;D=c?.b?c.D:10;for(const q of kisiler()){n1.set(q.p.x,q.p.y+1,q.p.z).sub(o);const t=n1.dot(f);if(t<atla||t-atla>D)continue;if(sqrt(max(0,n1.lengthSq()-t*t))<.6&&ctx.dusman(q.pid)&&gorus(e,n2.set(q.p.x,q.p.y+1,q.p.z))){D=t-atla;kisi=q}}
  if(kisi){if((S.kez.get(kisi.pid)||-99)>simdi-6){notify('Aynı kişiyi 6 saniyede bir tutabilirsin.',1300);return}S.kez.set(kisi.pid,simdi);tut={pid:kisi.pid,t:0,u:clamp(D,2.2,5),g:0}}
  else if(c?.b&&!c.b.match&&!c.b.dead){tut={b:c.b,t:0,u:clamp(c.D,1.7,4.5)};chaos.wake(c.b)}else{chaos.tone({f:240,to:170,dur:.12,vol:.07,type:'square'});return}
  ses('sf_forceField',P,{vol:.5,rate:1.25});ton(P,{f:220,to:520,dur:.25,vol:.16,type:'triangle'})}
 const dalga=(a,b)=>{for(let i=0;i<12;i++){const t=i/12;puf.at(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t,0,0,0,{renk:'#5effc4',s0:.05,s1:.26,a:.7,L:.3+t*.1,d:.9})}}
 function birak(at){const q=tut;tut=null;if(!q)return;if(q.pid){const f=cam.getWorldDirection(V());yolla('f',q.pid,...(at?u3(V(f.x*13,max(4.5,f.y*12+5),f.z*13)):[0,0,0]));const b=botBul(q.pid);if(b){b.kx=at?f.x*12:0;b.kz=at?f.z*12:0;b.vy=at?6:0;if(at)ctx.botVur(b,ben(),{n:20,x:f.x,z:f.z,k:'s_cekim'})}}
  else if(q.b&&!q.b.dead){chaos.wake(q.b);if(at){const {to}=ctx.vektor('',1),v=ctx.coz(q.b.pos,to,clamp(24-q.b.mass*1.2,11,24));q.b.vel.copy(v);q.b.thrown=true;q.b.lastBody=null;firlayan.push({b:q.b,t:0,v:v.length()});dalga(V(P.x,P.y+1.3,P.z),q.b.pos)}}
  if(at){ctx.atis('s_cekim');ses('sf_forceField',P,{vol:.7,rate:.8});ses('swing2',P,{vol:.5})}}
 const firlayan=[]
 function cekAdim(dt){for(let i=firlayan.length-1;i>=0;i--){const q=firlayan[i];q.t+=dt;const h=q.b.vel.length();if(q.b.dead||q.t>2.2||h<4){firlayan.splice(i,1);continue}for(const k of kisiler()){const dy=clamp(q.b.pos.y-k.p.y,.2,1.7);if(hypot(q.b.pos.x-k.p.x,q.b.pos.y-k.p.y-dy,q.b.pos.z-k.p.z)<q.b.r+.36){const n=round(clamp(20+h*sqrt(max(.1,q.b.mass))*1.15,20,80)),l=hypot(q.b.vel.x,q.b.vel.z)||1;yolla('x',k.pid,n,y2(q.b.vel.x/l),y2(q.b.vel.z/l));botaVur(k.pid,ben(),{n,x:q.b.vel.x/l,z:q.b.vel.z/l,k:'s_cekim',w:1});ctx.isabet(0);ses('impact_punch_heavy',q.b.pos,{vol:.7});q.b.vel.multiplyScalar(-.25);q.b.vel.y+=2;firlayan.splice(i,1);break}}}
  if(!tut)return;tut.t+=dt;if(!izin()||tut.b?.dead||tut.pid&&tut.t>1.6)return birak(0);ctx.hazir(1)
  const f=cam.getWorldDirection(n1).clone(),e=V(P.x+cos(ctx.yaw())*.2,P.y+1.35,P.z-sin(ctx.yaw())*.2);const u=min(tut.u,uzunluk(e,f,tut.u+.4));const h=e.clone().addScaledVector(f,u);let p
  if(tut.pid){const q=yerOf(tut.pid);if(!q)return birak(0);p=V(q.x,q.y+1,q.z);if((tut.g-=dt)<0){tut.g=.1;yolla('g',tut.pid,...u3(h))}const b=botBul(tut.pid);if(b){b.kx=clamp((h.x-b.x)*7,-11,11);b.kz=clamp((h.z-b.z)*7,-11,11);b.vy=clamp((max(h.y-1,b.y>0?0:-9)-b.y)*7,-6,9)}}
  else{const b=tut.b;chaos.wake(b);b.age=max(b.age,.3);b.vel.copy(h).sub(b.pos).multiplyScalar(11).clampLength(0,17);b.vel.y+=chaos.G*dt;b.ang.multiplyScalar(.9);p=b.pos;if(p.distanceTo(e)>9)return birak(0)}
  isin(e,p);dongu('cek',null,{vol:.05,f:150+30*sin(simdi*9),fl:900,gur:.12,osc:[['triangle',1,.8],['sine',2.02,.3]]})}
 const isin=(a,b)=>{const m=namlu(ben(),V())||a;for(let i=0;i<5;i++){const t=rnd(),w=simdi*9+t*9;puf.at(m.x+(b.x-m.x)*t+cos(w)*.07,m.y+(b.y-m.y)*t+sin(w)*.07,m.z+(b.z-m.z)*t+sin(w)*.07,0,0,0,{renk:rnd()<.5?'#5effc4':'#d9fff0',s0:.05,s1:.12,a:.8,L:.14,d:.95,gir:.01})}const w=simdi*7;for(let i=0;i<3;i++){const q=w+i*2.1;puf.at(b.x+cos(q)*.32,b.y+sin(q*1.3)*.25,b.z+sin(q)*.32,0,0,0,{renk:'#5effc4',s0:.06,s1:.02,a:.9,L:.22,d:.9,gir:.01})}}
 // ═════ akışlar: herkesinki
 function alevcik(p,s=.3,n=1){for(let i=0;i<n;i++)puf.at(p.x+(rnd()-.5)*s,p.y+(rnd()-.4)*s,p.z+(rnd()-.5)*s,0,1+rnd(),0,{renk:rnd()<.4?'#ffb040':'#ff6a12',c2:'#a81a02',s0:s*.9,s1:s*.25,a:.9,L:.28+rnd()*.25,d:.8,s:.6,gir:.05,w:3,al:1,er:1.1})}
 function akisAdim(pid,a,dt){a.t+=dt;const mi=kim(pid),p0=yerOf(pid);if(!p0||!mi&&simdi-a.son>1.8){akan.delete(pid);return}if(a.k==='s_yay')return
  const m=namlu(pid,V());if(!m)return;const d=yon(pid,V(),m),A=AKIS[a.k];if(!d)return;const uz=hypot(m.x-P.x,m.y-P.y,m.z-P.z)
  if(a.k==='s_testere'){dongu('m'+pid,mi?null:m,{vol:a.hal===2?.2:.11,f:a.hal===2?96+sin(simdi*31)*9:42+sin(simdi*13)*3,fl:a.hal===2?1500:620,sz:'lowpass',q:1.2,gur:.35,osc:[['sawtooth',1,.6],['square',.5,.35],['sawtooth',2.01,.2]],az:.11});if(rnd()<dt*9)puf.at(m.x-d.x*.6,m.y-.02,m.z-d.z*.6,(rnd()-.5)*.6,.7,(rnd()-.5)*.6,{renk:'#9aa0a8',s0:.06,s1:.4,a:.25,L:.9});if(a.hal!==2)return
   n1.copy(m).addScaledVector(d,-.05);if(uz<40){const o=V(p0.x,p0.y+1.25,p0.z),du=uzunluk(o,d,1.45);if(du<1.35)for(let i=0;i<4;i++)chaos.sparks.emit(o.x+d.x*du,o.y+d.y*du,o.z+d.z*du,-d.x*4+(rnd()-.5)*5,rnd()*4,-d.z*4+(rnd()-.5)*5,{color:i%2?'#ffd27a':'#fff2c0',s:.03,life:.3,g:9,d:1})}}
  else{const L=uzunluk(m,d,A.R),buz=a.k==='s_dondur',v=buz?15:14,q=uz>55?.25:uz>25?.5:1;a.p=(a.p||0)-dt;const om=L/v*(buz?1.5:1.7)
   while(a.p<0){a.p+=.011/q;const g=max(0,-a.p)*v*.8,s=buz?.07:.13;const w=()=>(rnd()-.5)*(buz?1.5:1.9);if(buz)puf.at(m.x+d.x*g,m.y+d.y*g,m.z+d.z*g,d.x*v+w(),d.y*v+w(),d.z*v+w(),{renk:rnd()<.5?'#e8f8ff':'#9fdcff',c2:'#ffffff',s0:.05,s1:.55+rnd()*.45,a:.5,L:om*(.7+rnd()*.4),d:.35,s:1.5,gir:.03,w:2,er:.6}),puf.p.at(-1).t=.03;else{puf.at(m.x+d.x*g,m.y+d.y*g,m.z+d.z*g,d.x*v+w(),d.y*v+w()+.5,d.z*v+w(),{renk:rnd()<.3?'#ffd060':'#ff7a18',c2:'#8e1602',s0:s,s1:.75+rnd()*.5,a:.95,L:om*(.7+rnd()*.45),d:.82,s:1.5,up:2.5,gir:.02,w:4,er:.95});puf.p.at(-1).t=.02;if(rnd()<.1)puf.at(m.x+d.x*L*.8,m.y+d.y*L*.8+.4,m.z+d.z*L*.8,d.x*2,1.6,d.z*2,{renk:'#2c2926',c2:'#6d6862',s0:.4,s1:1.5,a:.3,L:1.4,s:.8,gir:.3})}}
   for(let i=0;i<2;i++){const w=()=>(rnd()-.5)*3;if(buz)chaos.bits.emit(m.x,m.y,m.z,d.x*11+w(),d.y*11+w(),d.z*11+w(),{color:'#f2fbff',s:.022,life:.6,g:3,d:1.4});else if(rnd()<.5)chaos.sparks.emit(m.x,m.y,m.z,d.x*12+w(),d.y*12+w()+1,d.z*12+w(),{color:'#ffb347',s:.03,life:.55,g:1,d:1.2})}
   n1.copy(m).addScaledVector(d,L*.45);chaos.flas(n1,buz?'#9fdcff':'#ff8a35',(buz?7:24)*(.85+rnd()*.3),10,1);dongu('p'+pid,mi?null:m,{vol:buz?.16:.24,f:70,fl:buz?3600:620+sin(simdi*23)*120,q:buz?.6:.5,osc:buz?[]:[['sine',1,.3]]})}
  // vuruş
  a.tik-=dt;if(a.tik>0)return;a.tik+=TIK;if(a.tik<0)a.tik=TIK;const o=a.k==='s_testere'?n2.set(p0.x,p0.y+1.15,p0.z).clone():m.clone().addScaledVector(d,-.5),n=round(A.can*TIK)
  if(!mi&&ctx.ayakta()&&icinde(P,o,d,A,ctx.comeldi()?.65:1))bana(pid,a.k,n,d)
  if(kuran())for(const b of ctx.botlar())if(b.hp>0&&b.pid!==pid&&icinde(b,o,d,A)){botaVur(b.pid,pid,{n,x:d.x,z:d.z,k:a.k});if(a.k==='s_alev')botHal(b.pid,pid,3,-9);if(a.k==='s_dondur')botHal(b.pid,pid,-9,TIK/2.5)}
  const u=V().copy(m).addScaledVector(d,a.k==='s_testere'?0:uzunluk(m,d,A.R))
  if(mi){if(kisiler().some(q=>ctx.dusman(q.pid)&&icinde(q.p,o,d,A)))ctx.isabet(0);S.adim++;if(S.adim%2===0||a.k==='s_testere'){const r=a.k==='s_testere'?1:1.6,uL=u.distanceTo(m);for(let t=a.k==='s_testere'?uL:1.5;t<=uL+.01;t+=2.2)ctx.canli(n1.copy(m).addScaledVector(d,t).clone(),r,n*1.6)}
   if(a.k==='s_testere'){const c=chaos.rayBodies(o,d,1.6);if(c)chaos.shoot(c,d,1.6,u)}
   if(a.k==='s_dondur'){for(const f of bomba.alan)if(f.tip==='ates'&&hat(f.p,m,d,uzunluk(m,d,A.R))<f.R*.75+.4){yolla('u',f.sahip,f.no);bomba.sondur(f.sahip,f.no)}ctx.islat(u);if(d.y<.12){const l=hypot(d.x,d.z)||1;let c=3;for(let t=.7;t<7.6&&c;t+=.85){const x=P.x+d.x/l*t,z=P.z+d.z/l*t,w=ctx.suYuzu(x,z);if(w==null||P.y<w-.9||P.y>w+2.5||buzlar.some(b=>b.t>6&&hypot(b.x-x,b.z-z)<.6))continue;c--;yolla('y',y2(x),y2(z));buzEk(x,z)}}}}
  if(a.k==='s_alev'){for(let t=1;t<=u.distanceTo(m);t+=2)bomba.tutustur(n1.copy(m).addScaledVector(d,t),1);for(const b of buzlar)if(hypot(b.x-u.x,b.z-u.z)<1.6)b.t=min(b.t,.8)}}
 const hat=(p,o,d,L)=>{n3.copy(p).sub(o);const t=clamp(n3.dot(d),0,L);return n4.copy(o).addScaledVector(d,t).distanceTo(p)}
 // ═════ bana olanlar
 function bana(pid,k,n,d){S.icten=k==='s_dondur'?1:0;if(k==='s_alev'){if(S.donuk>0){kir();return}S.buz=max(0,S.buz-.3)}const say=ctx.vur({n,x:d.x,z:d.z,k,g:1,w:0},pid);S.icten=0;if(!ctx.dusman(pid)||fight.hp<=0)return
  if(k==='s_alev')yak(pid,3);if(k==='s_dondur'){if(S.yan>0){S.yan=0;duyur()}else if(!S.donuk){S.buzT=simdi;S.buz=min(1.02,S.buz+TIK/2.5+dtTelafi);if(S.buz>=1)don()}}}
 const dtTelafi=.004
 function yak(pid,sn){if(ctx.suda()||!ctx.ayakta())return;const yeni=S.yan<=0;S.yan=sn;S.yakan=pid;if(yeni){duyur();if(simdi-(S.not||-99)>15){S.not=simdi;notify('Yanıyorsun. Suya gir.',1500)}}}
 const duyur=()=>yolla('d',ben(),y2(S.yan),y2(S.donuk))
 function don(){S.donuk=2;S.buz=0;S.yan=0;S.ger=0;if(tut)birak(0);ses('impact_glass_light',P,{vol:.7,rate:.6});duyur();ctx.dondu()}
 function kir(){if(!S.donuk)return;S.donuk=0;S.buz=.15;yolla('k',ben());kirildi(ben())}
 // hasar buradan geçer: kalıba vuran kırar, yarım kat fazla verir
 function carp(n){if(S.donuk>0&&!S.icten){kir();return n*1.5}return n}
 function kirildi(pid){const h=haller.get(pid);if(h)h.donuk=0;const p=yerOf(pid);if(!p)return;ses('impact_glass_light',p,{vol:.95,rate:.55});ses('impact_glass_light',p,{vol:.6,rate:1.4,delay:.05});for(let i=0;i<46;i++)chaos.bits.emit(p.x+(rnd()-.5)*.7,p.y+rnd()*1.8,p.z+(rnd()-.5)*.7,(rnd()-.5)*6,1+rnd()*4,(rnd()-.5)*6,{color:i%3?'#cfeeff':'#ffffff',s:.03+rnd()*.06,life:1.2,g:13,d:.4,bounce:.35})}
 function botHal(pid,sahip,yan,buz){const b=botBul(pid);if(!b||b.hp<=0)return;let h=haller.get(pid);if(!h)haller.set(pid,h={yan:0,donuk:0,buz:0});if(yan>0&&buz<=-9&&h.donuk>0){kirildi(pid);yolla('k',pid);return}if(yan>0){if(h.yan<.8)yolla('d',pid,yan,0);h.yan=yan;h.yakan=sahip}if(buz>0&&!h.donuk){h.yan=0;h.buz=(h.buz||0)+buz;h.bT=simdi;if(h.buz>=1){h.buz=0;h.donuk=2;yolla('d',pid,0,2)}}}
 // ═════ su üstünde buz
 const buzM=new T.InstancedMesh(new T.CylinderGeometry(.86,.8,.09,11),new T.MeshStandardMaterial({color:'#a9d4ec',roughness:.12,metalness:.05,transparent:true,opacity:.78,envMapIntensity:1.3}),70);buzM.frustumCulled=false;buzM.visible=false;buzM.receiveShadow=true;scene.add(buzM)
 function buzEk(x,z){const w=ctx.suYuzu(x,z);if(w==null)return;for(const b of buzlar)if(hypot(b.x-x,b.z-z)<.55){b.t=max(b.t,14);return}if(buzlar.length>=70)buzlar.shift();buzlar.push({x,z,y:w,t:14,b:0,a:rnd()*6});ses('impact_glass_light',V(x,w,z),{vol:.25,rate:.8+rnd()*.4,m:25})}
 const buzUst=(x,z,y)=>{let r=-1e9;for(const b of buzlar)if(b.t>.35&&y>b.y-1.35&&hypot(b.x-x,b.z-z)<.92)r=max(r,b.y+.05);return r}
 function buzAdim(dt){for(let i=buzlar.length-1;i>=0;i--){const b=buzlar[i];b.t-=dt;b.b=min(1,b.b+dt*4);if(b.t<=0)buzlar.splice(i,1)}buzM.visible=bahce()&&buzlar.length>0;if(!buzM.visible)return;buzlar.forEach((b,i)=>{const s=b.b*min(1,b.t/.9);M4.compose(n1.set(b.x,b.y+.01,b.z),Q.setFromAxisAngle(YUK,b.a),n2.set(s,1,s));buzM.setMatrixAt(i,M4)});buzM.count=buzlar.length;buzM.instanceMatrix.needsUpdate=true}
 // ═════ buz kalıbı ve yanan gövde
 const kalipM=new T.MeshStandardMaterial({color:'#c4e9ff',emissive:'#1d4d6b',roughness:.05,metalness:.1,transparent:true,opacity:.56,envMapIntensity:1.8,depthWrite:false}),kalipG=(()=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.1*sin(x*7+y*5)*cos(z*6-y*3),q=.72;p.setXYZ(i,Math.sign(x)*abs(x)**q*.52*k,Math.sign(y)*abs(y)**.6*1.04,Math.sign(z)*abs(z)**q*.46*k)}const f=g.toNonIndexed();f.computeVertexNormals();return f})(),sarG=new T.ConeGeometry(.07,.34,5),kaliplar=new Map()
 function kalip(pid,p,var_){let k=kaliplar.get(pid);if(var_&&!k){k=new T.Group();const m=new T.Mesh(kalipG,kalipM);m.position.y=1;m.renderOrder=5;k.add(m);for(let i=0;i<7;i++){const a=i/7*pi*2,s=new T.Mesh(sarG,kalipM);s.position.set(cos(a)*.5,.12,sin(a)*.44);s.rotation.set(sin(a)*.6,0,-cos(a)*.6);s.renderOrder=5;k.add(s)}scene.add(k);kaliplar.set(pid,k);k.t=0;ses('impact_glass_light',p,{vol:.8,rate:.55})}if(k){if(!var_){scene.remove(k);kaliplar.delete(pid);return}k.t+=1/60;k.position.set(p.x,p.y,p.z);const s=min(1,k.t*7);k.scale.set(1,s,1);k.visible=!(kim(pid)&&ctx.ilkKisi())}}
 function yanik(p){for(let i=0;i<2;i++){const h=rnd()*1.55,w=rnd()*pi*2;n1.set(p.x+cos(w)*.2,p.y+.15+h,p.z+sin(w)*.2);puf.at(n1.x,n1.y,n1.z,0,1.4+rnd()*.8,0,{renk:rnd()<.35?'#ffb040':'#ff6410',c2:'#a01802',s0:.26,s1:.08,a:.85,L:.3+rnd()*.25,d:.8,s:.5,gir:.06,w:3,al:1,er:1.1})}if(rnd()<.12)puf.at(p.x,p.y+1.8,p.z,(rnd()-.5)*.3,1.2,(rnd()-.5)*.3,{renk:'#2c2926',c2:'#6d6862',s0:.2,s1:.9,a:.3,L:1.3})}
 const cer=document.createElement('div');cer.id='buzCer';cer.style.cssText='position:fixed;inset:0;z-index:5;pointer-events:none;display:none;box-shadow:inset 0 0 9vmin 2vmin #d9f2ffcc,inset 0 0 24vmin 2vmin #8fd0ff44';document.body.append(cer);let cerS=-1
 function haliAdim(dt){
  if(S.yan>0){S.yan=max(0,S.yan-dt);const once=S.yanT||0;S.yanT=once+dt;if(ctx.suda()||fight.hp<=0||!ctx.ayakta()){S.yan=0;duyur();ses('sizzle',P,{vol:.5,rate:1.4})}else{if(S.yanT>.5){S.yanT=0;if(S.yakan&&!kim(S.yakan))ctx.vur({n:5,x:0,z:0,k:'s_alev',g:1,w:0},S.yakan);else ctx.kendine(3,{x:0,z:0},'s_alev')}if(!ctx.ilkKisi())yanik(P);chaos.flas(n1.set(P.x,P.y+1,P.z),'#ff8a35',8,7,1);if(!S.yan)duyur()}}
  if(S.donuk>0){S.donuk=max(0,S.donuk-dt);if(fight.hp<=0)S.donuk=0;else for(const q of kisiler()){const o=ctx.peers().get(q.pid);if((o?.pose[4]||0)>1.6&&hypot(q.p.x-P.x,q.p.z-P.z)<.85&&abs(q.p.y-P.y)<.8&&simdi-(S.itT||-9)>.5){S.itT=simdi;const l=hypot(P.x-q.p.x,P.z-q.p.z)||1;ctx.it((P.x-q.p.x)/l*9,(P.z-q.p.z)/l*9);ses('impact_glass_light',P,{vol:.5,rate:.7})}}if(!S.donuk){S.buz=0;kirildi(ben());duyur()}}
  else if(simdi-(S.buzT??-9)>.6)S.buz=max(0,S.buz-dt*.2)
  kalip(ben(),P,S.donuk>0);const c=ceil((S.donuk>0?1:S.buz)*8)/8;if(c!==cerS){cerS=c;cer.style.display=c?'block':'none';cer.style.opacity=c}
  if(S.tut){S.tut.t+=dt;S.tut.s+=dt;if(S.tut.t>1.7||S.tut.s>.45||!ctx.ayakta()||!ctx.izin()){S.tut=null;ctx.firlat(0,.5,0)}}
  for(const [pid,h] of haller){const p=yerOf(pid),o=ctx.peers().get(pid);if(!p||(o?.x?.h??100)<=0){haller.delete(pid);kalip(pid,V(),false);continue}h.yan=max(0,h.yan-dt);if(h.donuk>0){h.donuk-=dt;if(h.donuk<=0){h.donuk=0;kirildi(pid)}}kalip(pid,p,h.donuk>0);if(h.yan>0&&o.actor.object.visible)yanik(p)
   const b=botBul(pid);if(b){if(h.bT&&simdi-h.bT>.6)h.buz=max(0,h.buz-dt*.16);b.buz=h.donuk>0?1:0;if(h.yan>0&&(h.yT=(h.yT||0)-dt)<0){h.yT=.5;ctx.botVur(b,h.yakan,{n:5,x:0,z:0,k:'s_alev'})}}
   if(!h.yan&&!h.donuk&&!h.buz){kalip(pid,p,false);haller.delete(pid)}}
  for(const pid of [...kaliplar.keys()])if(!kim(pid)&&!haller.get(pid))kalip(pid,V(),false)}
 // ═════ elde tutulan modeller: namlu döner, kiriş gerilir, zincir yürür
 function canlandir(pid,av,dt){const o=av?.tutulan,k=o&&av.tutulanTur;if(!k||!/^s_(doner|yay|testere|cekim|simsek)$/.test(k))return;const mi=kim(pid),a=akan.get(pid);let d=donme.get(pid);if(!d||d.o!==o)donme.set(pid,d={o,a:0,v:0,isi:0,g:0,q:{}});const bul=n=>d.q[n]===undefined?(d.q[n]=o.getObjectByName(n)||null):d.q[n]
  if(k==='s_doner'){const ates=mi?0:simdi-(d.at||-9)<.25;if(mi){d.v=S.don;d.isi=S.isi}else{d.v=clamp(d.v+(ates?dt/.4:-dt/1.4),0,1);d.isi=clamp(d.isi+(ates?dt*.34:-dt*.22),0,1)}d.a+=dt*d.v*46;const g=bul('namlular'),kor=bul('kor');if(g)g.rotation.z=d.a;if(kor)kor.material.opacity=max(0,d.isi-.25)*1.1;const p=yerOf(pid);if(d.v>.03&&p)dongu('d'+pid,mi?null:p,{vol:.055*d.v,f:60+230*d.v,fl:600+1500*d.v,gur:.25,osc:[['sawtooth',1,.35],['triangle',3,.5]]})}
  else if(k==='s_yay'){const y=bul('yay');if(!y)return;const g=mi?S.ger:a?.k==='s_yay'?min(1,a.t/.95):0;d.g+=(g-d.g)*(1-exp(-dt*(g<d.g?60:20)));const bos=mi?ctx.yakit('s_yay')<=0:simdi-(d.at||-9)<.5;if(abs(d.g-(d.gs??-1))>.002||d.bs!==bos){d.gs=d.g;d.bs=bos;yayGer(y,d.g,!bos)}if(g>0&&mi&&atesVar(P)){const m=namlu(pid,V());m&&alevcik(m.lerp(n1.set(P.x,P.y+1.4,P.z),.18),.13,1)}}
  else if(k==='s_testere'){const z=bul('zincir');if(z&&a){d.a+=dt*(a.hal===2?2.6:.25);zincir(z,d.a%1)}}
  else{const h=bul('uc');if(h)h.scale.setScalar(k==='s_cekim'&&mi&&tut?1.7+.3*sin(simdi*20):1+.18*sin(simdi*5))}}
 // ═════ ağ
 net.on('sl',(a,from)=>{if(!Array.isArray(a)||from===net.pid||!ctx.gorunur())return;const pe=ctx.peers().get(from);if(!pe||!!pe.pose[8]!==bahce())return;const s=a[0]
  if(s==='b'){if(!a[2]){const q=akan.get(from);akan.delete(from);if(q?.k==='s_yay'){const d=donme.get(from);if(d)d.at=simdi}return}if(a[2]===3){const p=yerOf(from);ses('slide',p,{vol:.5,rate:.7});ton(p,{f:60,to:70,dur:.34,vol:.5,type:'sawtooth'});return}if(!AKIS[a[1]]&&a[1]!=='s_yay')return;const q=akan.get(from);if(q&&q.k===a[1]){q.hal=a[2];q.son=simdi}else akan.set(from,{k:a[1],hal:a[2],t:0,tik:.1,son:simdi})}
  else if(s==='d'){const pid=a[1];if(pid!==from&&!String(pid).startsWith('bot')||kim(pid))return;const h=haller.get(pid)||{yan:0,donuk:0,buz:0};h.yan=clamp(+a[2]||0,0,4);h.donuk=clamp(+a[3]||0,0,2.2);haller.set(pid,h)}
  else if(s==='k'){if(!kim(a[1]))kirildi(a[1])}
  else if(s==='o'){if(yer3(a,2)&&yer3(a,5)&&oklar.filter(o=>o.sahip===from).length<9){okKur(from,a[1],V(a[2],a[3],a[4]),V(a[5],a[6],a[7]).clampLength(0,70),a[8]);ses('slingshot',V(a[2],a[3],a[4]),{vol:.3,m:18});const d=donme.get(from);if(d)d.at=simdi}}
  else if(s==='w'){if(yer3(a,2)&&yer3(a,8))okSaplan(from,a[1],V(a[2],a[3],a[4]),a[5],clamp(+a[6]||0,0,120),a[7],V(a[8],a[9],a[10]).normalize(),a[11]);const p=a[5]?yerOf(a[5]):V(a[2],a[3],a[4]);if(p)ses(a[5]?'impact_punch_medium':'impact_plank_medium',p,{vol:.6})}
  else if(s==='s'){const [,su,yol,kisi]=a;if(!Array.isArray(yol)||!Array.isArray(kisi)||yol.length<6||yol.length>24||!yol.every(Number.isFinite)||kisi.length>10)return;simsekCiz(yol,su);simsekVur(from,su,yol,kisi)}
  else if(s==='y'){if(Number.isFinite(a[1])&&Number.isFinite(a[2]))buzEk(a[1],a[2])}
  else if(s==='u')bomba.sondur(a[1],a[2])
  else if(s==='x'){const n=clamp(+a[2]||0,0,80),d={n,x:+a[3]||0,z:+a[4]||0,k:'s_cekim',w:1};if(kim(a[1]))ctx.vur(d,from);else botaVur(a[1],from,d)}
  else if(s==='g'){if(!yer3(a,2))return;const b=botBul(a[1]);if(b){b.kx=clamp((a[2]-b.x)*7,-11,11);b.kz=clamp((a[4]-b.z)*7,-11,11);b.vy=clamp((a[3]-1-b.y)*7,-6,9);return}if(!kim(a[1]))return;if(!S.tut){if((S.tutSon||-99)>simdi-6||!ctx.ayakta()||!ctx.izin()||!ctx.dusman(from))return;S.tutSon=simdi;S.tut={from,t:0,s:0,h:V()};bank.play('sf_forceField',{vol:.5});notify((pe.name||'Biri')+' seni havada tutuyor.',1200)}if(S.tut.from===from){S.tut.h.set(a[2],a[3],a[4]);S.tut.s=0}}
  else if(s==='f'){const b=botBul(a[1]);if(b&&yer3(a,2)&&a[3]){b.kx=clamp(a[2],-14,14);b.kz=clamp(a[4],-14,14);b.vy=6;ctx.botVur(b,from,{n:20,x:a[2]/14,z:a[4]/14,k:'s_cekim'});return}if(kim(a[1])&&S.tut?.from===from&&yer3(a,2)){S.tut=null;const v=V(a[2],a[3],a[4]).clampLength(0,18);if(v.lengthSq()>1){ctx.vur({n:20,x:v.x/13,z:v.z/13,k:'s_cekim',g:1,w:0},from);ctx.firlat(v.x,v.y,v.z)}else ctx.firlat(0,.5,0)}}
 })
 net.on('shot',(m,from)=>{if(m.k==='s_doner'){const p=m.p||from;let d=donme.get(p);if(d)d.at=simdi}})
 net.on('_left',pid=>{akan.delete(pid);haller.delete(pid);donme.delete(pid);kalip(pid,V(),false);if(S.tut?.from===pid)S.tut=null;if(tut?.pid===pid)tut=null})
 function update(dt){simdi+=dt;benimAdim(dt);for(const [pid,a] of [...akan])akisAdim(pid,a,dt);okAdim(dt);simsekAdim(dt);buzAdim(dt);haliAdim(dt);canlandir(ben(),ctx.avatar(),dt);for(const [pid,q] of ctx.peers())if(q.vis)canlandir(pid,q.actor.av?.(),dt);sesTemiz()}
 return {bas,update,carp,simsek,buzUst,S,akan,haller,oklar,saplanan,buzlar,get tuttugu(){return tut},
  tekerlek(dy){if(!tut)return false;tut.u=clamp(tut.u-dy*.004,1.6,tut.pid?6:8);return true},sag(){if(!tut)return false;birak(0);return true},
  donDone(){return S.don>=1},atildi(){S.isi=min(1,S.isi+.017)},
  // çekilirken hız; değilse null
  cekilme(){if(!S.tut)return null;n1.set(S.tut.h.x-P.x,S.tut.h.y-1-P.y,S.tut.h.z-P.z).multiplyScalar(7).clampLength(0,12);return n1.clone()},
  get donuk(){return S.donuk>0},get yavas(){return (1-.62*S.buz)*(S.don>.3&&ctx.elde()==='s_doner'?.5:1)*(S.ger>0?.6:1)},
  temizle(){for(const o of oklar)okSil(o);oklar.length=0;for(const s of saplanan)scene.remove(s.m);saplanan.length=0;simsekler.length=0;buzlar.length=0;akan.clear();haller.clear();for(const k of [...kaliplar.keys()])kalip(k,V(),false);S.yan=S.buz=S.donuk=S.ger=S.don=0;S.tut=tut=null;S.calisan=false;firlayan.length=0;sesTemiz(1)}}
}
