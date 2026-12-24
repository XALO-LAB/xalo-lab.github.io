
import * as T from './three.js'
// ═══════════════ v19 boss: canavar Alice ═══════════════
// Üç evre. Isırık, hücum (duvara toslarsa sersemler), sıçrayıp yere çakılma (halkayı zıplayarak geç), kaya fırlatma (uzakta ya da çatıdaysan).
// Can, bahçedeki oyuncu sayısıyla artar. Baş zayıf nokta. On saniye vurulmazsa toparlanır.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,atan2}=Math
export const HP0=9000,HPP=6000
export function makeBoss({scene,chaos,sfx,notify,getAC,getP,gy,walkY,hurt,peerHurt,shake,players,onDown}){
 const ui=document.createElement('div');ui.id='bossBar';ui.innerHTML='<b>CANAVAR ALICE</b><i><u></u><s></s><em style="left:33.33%"></em><em style="left:66.66%"></em></i><span></span>';document.body.append(ui);const [fill,lag]=[ui.querySelector('u'),ui.querySelector('s')],sub=ui.lastChild
 const warnM=c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4})
 // yerde uyarı işaretleri ve şok halkası
 const G=new T.Group();scene.add(G);const flat=g=>{g.rotateX(-pi/2);return g},ring=new T.Mesh(flat(new T.RingGeometry(.86,1,72)),warnM('#ff7a2a')),lane=new T.Mesh(flat(new T.PlaneGeometry(2.6,1)).translate(0,0,.5),warnM('#ff2a1a')),marks=[0,1,2].map(()=>{const m=new T.Mesh(flat(new T.RingGeometry(.2,1,40)),warnM('#ff2a1a'));G.add(m);return m});ring.visible=lane.visible=false;marks.forEach(m=>m.visible=false);G.add(ring,lane)
 const rockG=(()=>{const g=new T.IcosahedronGeometry(.62,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.82+.3*abs(sin(p.getX(i)*5.1+p.getY(i)*3.7+p.getZ(i)*4.3));p.setXYZ(i,p.getX(i)*k,p.getY(i)*k,p.getZ(i)*k)}g.computeVertexNormals();return g})(),rockM=new T.MeshStandardMaterial({color:'#6d675e',roughness:.95,flatShading:true}),rocks=marks.map(m=>{const o=new T.Mesh(rockG,rockM);o.castShadow=true;o.visible=false;G.add(o);return {o,m,t:-1}})
 let b=null;const kukla=()=>GONENCIYIZ_ORTAK.kukla(),hedef=()=>GONENCIYIZ_ORTAK.hedef(getP()),uc=v=>[v.x,v.y,v.z].map(q=>Math.round(q*100)/100)
 const reset=()=>{b=null;ui.className='';document.body.classList.remove('boss');ring.visible=lane.visible=false;for(const r of rocks){r.t=-1;r.o.visible=r.m.visible=false}}
 function start(){const n=1+players();reset();b={max:HP0+HPP*(n-1),n,hp:0,ph:1,act:'roar',t:0,d:2.2,cd:1.5,lag:1,quiet:0,acc:0,accT:0,crit:false,beat:0,dead:0,inv:true,born:performance.now()};b.hp=b.max;return b}
 // ham hasar; head: baş isabeti
 function damage(n,dir,dog,head=false){
  if(!b||b.dead)return;b.quiet=0;if(b.inv){if(b.acc>=0&&performance.now()-(b.inT||0)>700){b.inT=performance.now();const p=dog.base.position;chaos.floatText('İşlemiyor',p.x,p.y+3.9,p.z)}return}
  const k=(head?1.7:.7)*(dog.stun>0?1.5:1)*(b.ph===3?.8:1);const ham=n;n*=k;if(kukla()){b.acc+=n;b.crit=b.crit||head;dog.hurtT=.12;GONENCIYIZ_ORTAK.bossVur(ham,dir,head);return}b.hp-=n;b.acc+=n;b.crit=b.crit||head;dog.hurtT=.12;if(dir){const q=min(1,n/120);dog.kx=(dog.kx||0)+dir.x*q*1.4;dog.kz=(dog.kz||0)+dir.z*q*1.4}
  const f=b.hp/b.max,ph=f<.3333?3:f<.6666?2:1;if(b.hp<=0){b.hp=0;b.dead=.001;b.act='dead';GONENCIYIZ_ORTAK.bossYap({a:'dead'});dog.play('Death',.12,true);sfx.play('roar',{vol:1,rate:.62});sfx.play('growl',{vol:.9,rate:.45,delay:.5});shake(.9);return}
  if(ph>b.ph){b.ph=ph;begin(dog,'roar');notify(ph===2?'Alice hızlandı.':'Alice gözünü kararttı.',1800)}
 }
 function begin(dog,a,g){if(!g&&kukla())return;const p=dog.base.position,P=hedef();b.act=a;b.t=0;b.inv=false;lane.visible=false
  if(a==='roar'){dog.stun=0;b.d=2.3;b.inv=true;dog.play('Attack',.12,true);sfx.play('roar',{vol:1,rate:.72+b.ph*.05});sfx.play('growl',{vol:1,rate:.5,delay:.25});shake(1.1);const Y=getP(),dx=Y.x-p.x,dz=Y.z-p.z,l=hypot(dx,dz)||1;if(l<9)hurt(6,{x:dx/l,z:dz/l},true);for(let i=0;i<160;i++){const q=rnd()*6.28;chaos.bits.emit(p.x,p.y+.3,p.z,cos(q)*(6+rnd()*5),1+rnd()*2,sin(q)*(6+rnd()*5),{color:i%2?'#3a1010':'#5a4a3a',s:.22,life:1.6,g:1,d:1.8})}}
  if(a==='charge'){b.d=.85+1.05;b.tele=.85-.12*b.ph;b.hitP=false;b.yaw=dog.yaw=g?g.w:atan2(P.x-p.x,P.z-p.z);b.len=13;dog.play('Idle_2_HeadLow',.12);sfx.play('growl',{vol:1,rate:.6})}
  if(a==='leap'){b.tele=.5;b.d=.5+.8;b.from=g?new T.Vector3(...g.f):p.clone();const v=min(1,hypot(P.x-p.x,P.z-p.z)/15);b.to=g?new T.Vector3(...g.t):spot(P.x,P.z,p);b.hitP=false;dog.play('Gallop_Jump',.12,true);sfx.play('growl',{vol:.9,rate:.8});mark(0,b.to.x,b.to.z,2.4)}
  if(a==='rock'){const n=b.ph===3?3:b.ph===2?2:1;b.d=.8+n*.38;b.n_=n;b.i=0;dog.play('Attack',.12,true)}
  if(!g)GONENCIYIZ_ORTAK.bossYap({a,ph:b.ph,w:Math.round((b.yaw||0)*100)/100,...(a==='leap'?{f:uc(b.from),t:uc(b.to)}:{})})
 }
 const spot=(x,z,p)=>{for(let k=0;k<8;k++){const u=k*.12,X=x+(p.x-x)*u,Z=z+(p.z-z)*u;if(walkY(X,Z))return new T.Vector3(X,gy(X,Z),Z)}return p.clone()}
 const mark=(i,x,z,r)=>{const m=marks[i];m.position.set(x,gy(x,z)+.05,z);m.scale.setScalar(r);m.visible=true;m.material.opacity=.7}
 function slam(x,z,y){ring.visible=true;ring.position.set(x,y+.07,z);b.rg={r:1,hit:false,x,z,R:b.ph===3?10.5:8.5};shake(.85);sfx.play('sf_explosionCrunch_002',{vol:.8,rate:.6});sfx.play('impact_soft_heavy',{vol:1,rate:.6});for(let i=0;i<70;i++){const q=rnd()*6.28;chaos.bits.emit(x+cos(q),y+.1,z+sin(q),cos(q)*(3+rnd()*5),2+rnd()*4,sin(q)*(3+rnd()*5),{color:i%2?'#5a4630':'#7b6a4a',s:.09,life:1,g:12,d:.6})}}
 const away=(x,z,P)=>{const dx=P.x-x,dz=P.z-z,l=hypot(dx,dz)||1;return {x:dx/l,z:dz/l}}
 function throwRock(i,dog,g){const P=hedef(),p=dog.base.position,r=rocks[i],lead=b.ph*.22,vx=(P.x-(b.px??P.x))/max(.016,b.dt_||.016),vz=(P.z-(b.pz??P.z))/max(.016,b.dt_||.016),x=P.x+max(-6,min(6,vx))*lead+(i?(rnd()-.5)*4:0),z=P.z+max(-6,min(6,vz))*lead+(i?(rnd()-.5)*4:0),d=hypot(x-p.x,z-p.z);r.a=new T.Vector3(p.x,p.y+3.2,p.z);r.b=new T.Vector3(x,gy(x,z),z);r.t=0;r.d=min(1.7,.75+d*.028);r.h=2.2+d*.16;if(g){r.a.set(...g.f);r.b.set(...g.t);r.d=g.d;r.h=g.h}else GONENCIYIZ_ORTAK.bossYap({kaya:i,f:uc(r.a),t:uc(r.b),d:r.d,h:r.h});r.o.visible=true;mark(i,r.b.x,r.b.z,2.5);sfx.play('swing',{vol:.9,rate:.5})}
 // her kare: true dönerse life.js olağan kovalamayı atlar
 function step(dt,dog){
  const p=dog.base.position,P=getP(),Q=hedef(),ku=kukla(),dT=hypot(Q.x-p.x,Q.z-p.z);b.dt_=dt;b.quiet+=dt;b.cd-=dt;b.accT+=dt
  if(b.acc>0&&b.accT>.16){chaos.floatText((b.crit?'BAŞ ':'')+'-'+Math.round(b.acc),p.x+(rnd()-.5)*.8,p.y+3.7,p.z+(rnd()-.5)*.8,b.crit);sfx.play('impact_punch_heavy',{vol:.35,rate:b.crit?1.2:.8});b.acc=0;b.accT=0;b.crit=false}
  if(b.quiet>10&&!b.dead&&!ku)b.hp=min(b.max*(4-b.ph)/3,b.hp+b.max*.012*dt)
  music(dt);let busy=false
  // kayalar
  for(const [i,r] of rocks.entries()){if(r.t<0)continue;r.t+=dt;const k=min(1,r.t/r.d);r.o.position.lerpVectors(r.a,r.b,k);r.o.position.y+=sin(k*pi)*r.h;r.o.rotation.set(r.t*5,r.t*3,0);r.m.material.opacity=.35+.35*sin(r.t*22);if(k>=1){r.t=-1;r.o.visible=r.m.visible=false;const q=r.b;shake(max(0,.6-hypot(P.x-q.x,P.z-q.z)*.03));sfx.play('sf_explosionCrunch_002',{vol:.5,rate:1.1});for(let j=0;j<40;j++)chaos.bits.emit(q.x,q.y+.2,q.z,(rnd()-.5)*8,rnd()*6,(rnd()-.5)*8,{color:j%2?'#6d675e':'#4d483f',s:.1+rnd()*.1,life:1.1,g:14,d:.4,bounce:.3});if(hypot(P.x-q.x,P.z-q.z)<2.5&&abs(P.y-q.y)<2.4)hurt(24,away(q.x,q.z,P))}}
  // şok halkası: yerdeysen çarpar, zıplarsan altından geçer
  if(b.rg){const g=b.rg;g.r+=dt*9.5;ring.scale.setScalar(g.r);ring.material.opacity=.85*(1-g.r/g.R);const d=hypot(P.x-g.x,P.z-g.z);if(!g.hit&&abs(d-g.r)<.55&&d>1.2){g.hit=true;if(P.y-gy(P.x,P.z)<.32&&abs(P.y-p.y)<1.6)hurt(20,away(g.x,g.z,P));else chaos.event('dodge',25,P)}if(g.r>g.R){b.rg=null;ring.visible=false}}
  if(b.dead){b.dead+=dt;b.px=P.x;b.pz=P.z;if(b.dead>3){const t=(performance.now()-b.born)/1000;reset();onDown(t)}return {busy:true,want:0}}
  if(dog.stun>0){if(b.act!=='idle'){b.act='idle';lane.visible=false;marks[0].visible=false;b.cd=max(b.cd,.4)}b.px=P.x;b.pz=P.z;return {busy:true,want:0}}
  b.t+=dt
  if(b.act==='roar'){busy=true;if(rnd()<dt*40)chaos.sparks.emit(p.x+(rnd()-.5)*2,p.y+rnd()*3,p.z+(rnd()-.5)*2,(rnd()-.5)*2,2+rnd()*2,(rnd()-.5)*2,{color:'#ff3a1a',s:.07,life:.8,g:-1,d:1});if(b.t>b.d){b.act='idle';b.inv=false;b.cd=.5}}
  else if(b.act==='charge'){busy=true;const s=sin(b.yaw),c=cos(b.yaw);if(b.t<b.tele){if(ku)b.yaw=dog.yaw;else{const w=atan2(Q.x-p.x,Q.z-p.z);b.yaw+=atan2(sin(w-b.yaw),cos(w-b.yaw))*min(1,dt*4);dog.yaw=b.yaw}lane.visible=true;lane.position.set(p.x,gy(p.x,p.z)+.06,p.z);lane.rotation.y=b.yaw;lane.scale.z=b.len;lane.material.opacity=.18+.3*b.t/b.tele}
   else{if(lane.visible){lane.visible=false;dog.play('Gallop',.08);sfx.play('bark',{vol:1,rate:.42})}const v=(14+b.ph)*dt,x=p.x+s*v,z=p.z+c*v;if(ku);else if(walkY(x,z,p.y)&&walkY(p.x+s*(v+.9),p.z+c*(v+.9),p.y)){p.x=x;p.z=z;if(rnd()<dt*60)chaos.bits.emit(p.x,p.y+.1,p.z,(rnd()-.5)*2,1+rnd()*2,(rnd()-.5)*2,{color:'#7b6a4a',s:.12,life:.8,g:4,d:1})}else if(b.t-b.tele>.12){dog.stun=2.6;shake(.8);sfx.play('impact_wood_heavy',{vol:1,rate:.6});dog.play('Idle_HitReact_Left',.08,true);chaos.floatText('Tosladı!',p.x,p.y+3.8,p.z,true);b.act='idle';b.cd=1}
    if(!b.hitP&&hypot(P.x-p.x,P.z-p.z)<1.9&&abs(P.y-p.y)<1.8){b.hitP=true;hurt(30,{x:s,z:c})}if(b.t>b.d+.05*b.ph){b.act='idle';b.cd=1.9-.35*b.ph}}}
  else if(b.act==='leap'){busy=true;if(b.t<b.tele){const w=atan2(b.to.x-p.x,b.to.z-p.z);dog.yaw+=atan2(sin(w-dog.yaw),cos(w-dog.yaw))*min(1,dt*10)}else{const k=min(1,(b.t-b.tele)/.8);p.lerpVectors(b.from,b.to,k);p.y+=sin(k*pi)*4.2;if(k>=1){p.y=gy(p.x,p.z);marks[0].visible=false;if(hypot(P.x-p.x,P.z-p.z)<2.3&&abs(P.y-p.y)<2)hurt(34,away(p.x,p.z,P));slam(p.x,p.z,p.y);if(b.ph===3&&!b.twice&&!ku){b.twice=true;begin(dog,'leap')}else{b.twice=false;b.act='idle';b.cd=2.3-.4*b.ph}}}}
  else if(b.act==='rock'){busy=true;const w=atan2(Q.x-p.x,Q.z-p.z);dog.yaw+=atan2(sin(w-dog.yaw),cos(w-dog.yaw))*min(1,dt*7);while(!ku&&b.i<b.n_&&b.t>.45+b.i*.38){throwRock(b.i,dog);b.i++}if(b.t>b.d){b.act='idle';b.cd=2.4-.4*b.ph}}
  else if(b.cd<=0&&!ku){const high=Q.y-p.y>1.7,far=dT>13||high||b.lost>1.5,r=rnd();if(far&&dT<70)begin(dog,'rock');else if(dT>4.2&&dT<15)begin(dog,r<.42?'charge':r<.8?'leap':'rock');else if(dT<4.2&&b.ph>1&&r<.3)begin(dog,'leap');else b.cd=.6}
  b.px=Q.x;b.pz=Q.z;return {busy,want:busy?0:[0,5.2,6.1,6.9][b.ph],dT}
 }
 // davul: evre ilerledikçe hızlanır
 function music(dt){b.beat-=dt;if(b.beat>0)return;b.n4=((b.n4||0)+1)%8;b.beat=[0,.42,.36,.3][b.ph];const ac=getAC();if(!ac||ac.state!=='running')return;const v=.16*((window.gsettings||{}).music??1);if(!v)return;const hit=(f,g,d)=>{const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.35,t+d);q.gain.setValueAtTime(g,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+d+.02)};if([0,3,4,6].includes(b.n4))hit(118,v,.3);if(b.n4%4===2)hit(210,v*.45,.12);if(b.n4===0){const o=ac.createOscillator(),q=ac.createGain(),l=ac.createBiquadFilter(),t=ac.currentTime;o.type='sawtooth';o.frequency.value=[55,55,58.3,51.9][b.ph];l.type='lowpass';l.frequency.value=260;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(v*.8,t+.2);q.gain.linearRampToValueAtTime(0,t+b.beat*8);o.connect(l).connect(q).connect(ac.destination);o.start(t);o.stop(t+b.beat*8)}}
 function hud(show){if(!b){return}document.body.classList.toggle('boss',show);const f=b.hp/b.max;b.lag+=(f-b.lag)*(f<b.lag?.03:.3);ui.className=show?'on p'+b.ph+(b.inv?' inv':''):'';fill.style.transform='scaleX('+f.toFixed(4)+')';lag.style.transform='scaleX('+b.lag.toFixed(4)+')';const t=Math.ceil(b.hp).toLocaleString('tr-TR')+(b.n>1?' · '+b.n+' oyuncu':'');if(sub.textContent!==t)sub.textContent=t}
 return {throwRock,start,step,damage,hud,reset,get on(){return !!b},get b(){return b},begin}
}

