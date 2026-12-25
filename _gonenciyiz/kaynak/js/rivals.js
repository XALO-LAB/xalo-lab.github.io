
import * as T from './three.js'
// ═══════════════ v8 terastaki komşular ═══════════════
// Vurulunca gerçek tepki: HitRecieve animasyonu, savrulma, hasar sayısı, yıldızlar, konuşma balonu, can çubuğu.
// Ağır darbe (tekme, tava, sopa, patlama) yere serer; kalkar. Sinirlenen saldırır, korkan kaçar, bayılan uyanır.
// Fırlatılan eşyalar, su, domates, muz kabuğu, havai fişek ve köpek hepsine ayrı tepki.
const {sin,cos,atan2,hypot,PI:pi,random:rnd,min,max,abs,floor}=Math
const pick=a=>a[floor(rnd()*a.length)]
const L={
 hit:['Ay!','Abi n’apıyorsun!','Ayıp ama!','Bu ne ya?!','Kafam!','Annene söylerim!','Dur bi dur!','Of!','Yapma!'],
 heavy:['Uçtum!','Yıldızları gördüm!','Bu neydi?!','Belim!'],
 angry:['Gel buraya!','Görürsün sen!','Şimdi yandın!','Hadi bakalım!','Sıra bende!'],
 flee:['İmdaaat!','Kaçııın!','Deli bu!','Polis yok mu?!'],
 down:['…','Yıldızlar…','Anne…'],
 up:['Neyse… geçti.','Bir dahakine bakarız.','Ben bir şey demiyorum.'],
 wet:['Sırılsıklam oldum!','Su mu bu?!','Brrr!'],tomato:['Gömleğim!','Domates mi bu?!'],slipper:['Terlik mi o?!','Annem gibi…','Terliğe ne gerek var?'],
 slip:['Muuuz!','Kim attı bunu?!'],boom:['Kulağım!','Bayram mı var?!'],greet:['Selam komşu!','Hava güzel bugün.','Alice nerede?','Akşama mangal var mı?'],
 pan:['TANG!','Tava ha?!'],pillow:['Yastık savaşı!','Hehe, yumuşak!'],fish:['Balık mı bu?!','Kokuyorsun!']
}
const NAMES=['Cemil Abi','Kapıcı Rıza','Selin','Hayri Dayı','Nermin Teyze']
export function makeRivals({scene,buildActor,removeActor,chaos,bank,notify,getP,hurtPlayer,free,swatches,count=3,mods={}}){
 const list=[],walk=(x,z)=>{try{return !!free(x,z)}catch{return false}}
 let built=false,time=0
 const layer=document.createElement('div');layer.id='rivalLayer';document.body.append(layer)
 const mark=document.createElement('div');mark.id='hitMark';document.body.append(mark)
 const flashMark=big=>{mark.className='';void mark.offsetWidth;mark.className=big?'big':'on'}
 function randomLook(){return {style:floor(rnd()*2),gender:floor(rnd()*2),cut:floor(rnd()*4),beard:floor(rnd()*3),coat:floor(rnd()*6),pants:floor(rnd()*swatches.pants.length),skin:floor(rnd()*swatches.skin.length),hair:floor(rnd()*swatches.hair.length),hat:floor(rnd()*3),glasses:floor(rnd()*2),detail:0,build:floor(rnd()*5),height:floor(rnd()*4)}}
 function spawn(i){
  const look=randomLook(),a=buildActor(look)
  const c=chaos.terrace[floor(rnd()*chaos.terrace.length)]||[0,-4]
  const [x,z]=chaos.spot(c[0],c[1],.4)
  a.object.position.set(x,0,z)
  const tag=document.createElement('div');tag.className='rvTag';tag.innerHTML=`<b>${NAMES[i%NAMES.length]}</b><i><u></u></i>`;layer.append(tag)
  const bub=document.createElement('div');bub.className='rvBub';bub.hidden=true;layer.append(bub)
  const n={i,name:NAMES[i%NAMES.length],a,pos:a.object.position,yaw:rnd()*6,vel:new T.Vector3(),speed:0,hp:100,mood:'calm',moodT:0,
   fight:{hp:100,gear:0,strike:0,hurt:0,combo:1,dur:.55,fall:0,react:0,reactKind:1},tx:x,tz:z,t:rnd()*3,atkT:0,downT:0,talkT:0,
   tag,bar:tag.querySelector('u'),bub,bubT:0,wet:0,dirty:0,showT:0,lastHit:0,hits:0,knocks:0}
  list.push(n);return n
 }
 function build(){if(built||!chaos.terrace.length)return;built=true;for(let i=0;i<count;i++)spawn(i)}
 function say(n,line,s=2.2){n.bub.textContent=line;n.bub.hidden=false;n.bubT=s;n.bub.classList.remove('pop');void n.bub.offsetWidth;n.bub.classList.add('pop')}
 function stars(n,k=8){const p=n.pos;for(let i=0;i<k;i++){const a=i/k*pi*2;chaos.sparks.emit(p.x+cos(a)*.25,1.95,p.z+sin(a)*.25,-sin(a)*1.2,.4,cos(a)*1.2,{color:i%2?'#ffe66b':'#ffffff',s:.06,life:.9,g:0,d:1.5})}}
 function impactFx(x,y,z,col='#ffffff',n=26,s=3){for(let i=0;i<n;i++){const a=rnd()*pi*2,e=(rnd()-.3)*1.4;chaos.sparks.emit(x,y,z,cos(a)*cos(e)*s,sin(e)*s,sin(a)*cos(e)*s,{color:col,s:.05,life:.25+rnd()*.2,g:2,d:4})}}
 // ── vuruş: kaynak noktası, yön, güç, tür
 const KIND={fist:{dmg:9,kb:2.2,s:'impact_punch_medium'},kick:{dmg:16,kb:5.5,s:'impact_punch_heavy',down:true},bat:{dmg:20,kb:6,s:'impact_wood_heavy',down:true},hammer:{dmg:26,kb:4.5,s:'impact_plank_medium',down:true},
  pan:{dmg:18,kb:5,s:'impact_metal_light',down:true,line:'pan',col:'#fff2b0'},pillow:{dmg:3,kb:7,s:'impact_soft_heavy',line:'pillow',feathers:true},fish:{dmg:7,kb:3,s:'impact_soft_medium',line:'fish',col:'#9fe0ff'},
  sword:{dmg:12,kb:3.5,s:'impact_wood_medium'},umbrella:{dmg:8,kb:4,s:'impact_generic_light'},slipper:{dmg:8,kb:2.5,s:'impact_plate_light',line:'slipper'},
  ball:{dmg:7,kb:3.5,s:'impact_soft_heavy'},dart:{dmg:4,kb:1.4,s:'impact_soft_medium'},pebble:{dmg:10,kb:2.2,s:'impact_generic_light'},object:{dmg:6,kb:2.5,s:'impact_wood_medium'},mermi:{dmg:1,kb:3,s:'impact_punch_medium',line:'boom'},blast:{dmg:30,kb:9,s:'impact_punch_heavy',down:true,line:'boom'}}
 function damage(n,kind,dir,power=1,at=null){
  if(!n||n.mood==='down'&&kind!=='blast')return false
  const K=KIND[kind]||KIND.fist,now=time
  if(now-n.lastHit<.12)return false
  n.lastHit=now;n.hits++
  const dmg=Math.round(K.dmg*power*(.85+rnd()*.3))
  n.hp=max(0,n.hp-dmg);n.showT=4
  const kb=K.kb*power
  n.vel.x+=dir.x*kb;n.vel.z+=dir.z*kb;n.vel.y=K.down||power>1.4?2.4:0
  n.fight.hurt=now;n.fight.react=.6;n.fight.reactKind=1+floor(rnd()*4)
  const p=n.pos,hy=1.35
  bank.play(K.s,{vol:.75});if(kind==='pan')bank.play('impact_metal_light',{vol:.9,rate:.7})
  impactFx(at?.x??p.x,at?.y??hy,at?.z??p.z,K.col||'#ffffff',K.down?40:22,K.down?4.5:3)
  if(K.feathers)for(let i=0;i<60;i++)chaos.bits.emit(p.x,1.3,p.z,(rnd()-.5)*3,rnd()*2,(rnd()-.5)*3,{color:'#fbfbf6',s:.03,life:3,g:1.2,d:2.5,flutter:5})
  chaos.floatText('-'+dmg,p.x,2.1,p.z,dmg>=18);flashMark(dmg>=18||n.hp<=0)
  chaos.event(K.down?'heavyHit':'hitNpc',K.down?30:12,{x:p.x,y:1.6,z:p.z})
  if(n.hp<=0){knockDown(n,true);return true}
  if(K.down&&(power>=1||rnd()<(mods.heavyHand?.()?.95:.6))){knockDown(n,false)}
  say(n,pick(L[K.line]||(K.down?L.heavy:L.hit)),1.6)
  if(n.mood!=='down'){if(n.hp<30){n.mood='flee';n.moodT=6;setTimeout(()=>n.mood==='flee'&&say(n,pick(L.flee)),700)}else if(rnd()<(mods.calm?.()?.25:.65)||n.hits>(mods.calm?.()?4:2)){n.mood='angry';n.moodT=12}else{n.mood='flee';n.moodT=4}}
  return true
 }
 function knockDown(n,ko){
  n.mood='down';n.downT=ko?6.5:2.4;n.fight.fall=.001;n.knocks++;stars(n,ko?12:7)
  bank.play('impact_soft_heavy',{vol:.8,rate:.8,delay:.35})
  if(ko){say(n,pick(L.down),3);chaos.event('ko',120,{x:n.pos.x,y:1.4,z:n.pos.z});notify(n.name+' bayıldı.',1400)}else say(n,pick(L.heavy),1.6)
 }
 // ── oyuncu yakın dövüş: koni içindekileri vur
 function melee(P,yaw,reach,kind,power=1,full=false){
  const fx=-sin(yaw),fz=-cos(yaw);let hit=false
  for(const n of list){const dx=n.pos.x-P.x,dz=n.pos.z-P.z,d=hypot(dx,dz);if(d<reach+.35&&(full||(dx*fx+dz*fz)>d*.3)){hit=damage(n,kind,{x:dx/(d||1),z:dz/(d||1)},power,{x:n.pos.x-fx*.25,y:1.3,z:n.pos.z-fz*.25})||hit}}
  return hit
 }
 function spray(from,dir){for(const n of list){const v=new T.Vector3(n.pos.x-from.x,0,n.pos.z-from.z),d=v.length();if(d<6&&v.normalize().dot(new T.Vector3(dir.x,0,dir.z).normalize())>.9){n.wet=min(1,n.wet+.25);n.vel.x+=dir.x*.8;n.vel.z+=dir.z*.8;if(n.talkT<=0){say(n,pick(L.wet),1.4);n.talkT=2}if(n.mood==='calm'&&rnd()<.3){n.mood='angry';n.moodT=8}}}}
 function blast(x,z,R=5){for(const n of list){const dx=n.pos.x-x,dz=n.pos.z-z,d=hypot(dx,dz);if(d<R)damage(n,'blast',{x:dx/(d||1),z:dz/(d||1)},max(.3,1-d/R))}}
 function scare(){for(const n of list)if(n.mood==='calm'||n.mood==='angry'){n.mood='flee';n.moodT=3;if(rnd()<.6)say(n,pick(L.boom),1.4)}}
 // ── fırlatılan eşyalar ve tuzaklar
 function checkBodies(n){
  for(const b of chaos.bodies){
   if(b.sleep||b.dead||b.pos.y>2||b.pos.y<-.2)continue
   const dx=b.pos.x-n.pos.x,dz=b.pos.z-n.pos.z,d=hypot(dx,dz)
   if(b.trap&&d<.45&&n.speed>1){b.trap=false;chaos.wake(b);b.vel.set((rnd()-.5)*4,2,(rnd()-.5)*4);n.mood='down';n.downT=2.6;n.fight.fall=.001;say(n,pick(L.slip));chaos.event('npcSlip',90,{x:n.pos.x,y:1.4,z:n.pos.z});bank.play('impact_soft_heavy',{vol:.8});continue}
   const sp=b.vel.length()
   if(d<b.r+.32&&sp>3.5&&b.hitNpc!==n){
    b.hitNpc=n
    const dir={x:b.vel.x/sp,z:b.vel.z/sp}
    if(b.kind==='balon'){n.wet=1;say(n,pick(L.wet));damage(n,'object',dir,.2);b.onHit?.(b,'body',sp,null);continue}
    if(b.kind==='domates'){n.dirty=1;say(n,pick(L.tomato));damage(n,'object',dir,.3);b.onHit?.(b,'body',sp,null);continue}
    if(b.kind==='dart'||b.kind==='tas')chaos.event('gunHit',4,b.pos)
    damage(n,b.kind==='dart'?'dart':b.kind==='tas'?'pebble':b.kind==='terlik'?'slipper':b.kind==='ball'||b.kind==='beach'||b.kind==='basket'?'ball':'object',dir,b.kind==='dart'||b.kind==='tas'?1:min(1.6,sp/9))
    b.vel.x*=-.35;b.vel.z*=-.35;b.vel.y=abs(b.vel.y)*.4+1
    if(b.kind==='terlik'&&b.airborne>.05)chaos.event('slipperAir',60,b.pos)
   }
  }
 }
 // ── yapay zekâ
 function think(n,dt,P){
  n.moodT-=dt;n.t-=dt;n.talkT-=dt
  const dx=P.x-n.pos.x,dz=P.z-n.pos.z,dP=hypot(dx,dz)
  if(n.mood==='down'){n.downT-=dt;n.speed=0;if(n.downT<=0){n.fight.fall=0;n.mood='calm';n.hp=max(n.hp,55);n.hits=0;say(n,pick(L.up),2)}else n.fight.fall=min(2.3,(n.fight.fall||0)+dt);return}
  if(n.moodT<=0&&n.mood!=='calm'){n.mood='calm';n.hits=0}
  let tx=n.tx,tz=n.tz,want=0
  if(n.mood==='angry'){
   tx=P.x;tz=P.z;want=dP>1.15?3.6:0
   n.atkT-=dt
   if(dP<1.35&&n.atkT<=0){n.atkT=1.1+rnd()*.5;n.fight.strike=time;n.fight.combo=rnd()<.3?3:rnd()<.5?2:1;n.fight.dur=.55
    setTimeout(()=>{const ddx=P.x-n.pos.x,ddz=P.z-n.pos.z;if(n.mood==='angry'&&hypot(ddx,ddz)<1.6){hurtPlayer(n.fight.combo===3?12:7,{x:ddx,z:ddz},n.name);bank.play('impact_punch_medium',{vol:.6})}},300)}
   if(rnd()<dt*.25)say(n,pick(L.angry),1.4)
  }else if(n.mood==='flee'){const a=atan2(-dx,-dz);tx=n.pos.x+sin(a)*3;tz=n.pos.z+cos(a)*3;want=4.2}
  else{
   if(n.t<=0){n.t=3+rnd()*5;const c=chaos.terrace[floor(rnd()*chaos.terrace.length)];if(c&&rnd()<.7){n.tx=c[0];n.tz=c[1]}}
   const d=hypot(n.tx-n.pos.x,n.tz-n.pos.z);want=d>.4?1.25:0
   if(dP<2.4&&n.talkT<=0&&rnd()<dt*.4){say(n,pick(L.greet),2);n.talkT=12;n.fight.emote='U_Idle_Talking';setTimeout(()=>n.fight.emote='',2600)}
  }
  const ddx=tx-n.pos.x,ddz=tz-n.pos.z,dd=hypot(ddx,ddz)
  if(want>0&&dd>.2){const a=atan2(ddx,ddz);let da=a-n.yaw;da=atan2(sin(da),cos(da));n.yaw+=da*min(1,dt*7)}
  else if(n.mood==='angry'){const a=atan2(dx,dz);let da=a-n.yaw;da=atan2(sin(da),cos(da));n.yaw+=da*min(1,dt*8)}
  n.speed+=(want-n.speed)*min(1,dt*5)
 }
 function update(dt,{garden,page}){
  time+=dt
  if(page==='play'&&!garden)build()
  layer.hidden=garden||page!=='play'
  if(garden)return
  const P=getP()
  for(const n of list){
   if(n.fight.react>0)n.fight.react-=dt
   if(page==='play')think(n,dt,P)
   // hareket + savrulma
   const vx=sin(n.yaw)*n.speed+n.vel.x,vz=cos(n.yaw)*n.speed+n.vel.z
   const nx=n.pos.x+vx*dt,nz=n.pos.z+vz*dt
   if(walk(nx,n.pos.z))n.pos.x=nx;else{n.vel.x*=-.4;if(abs(n.vel.x)>2.5)bank.play('impact_soft_medium',{vol:.5})}
   if(walk(n.pos.x,nz))n.pos.z=nz;else{n.vel.z*=-.4;if(abs(n.vel.z)>2.5)bank.play('impact_soft_medium',{vol:.5})}
   n.vel.y-=17*dt;n.pos.y=max(0,n.pos.y+n.vel.y*dt);if(n.pos.y===0)n.vel.y=0
   const f=Math.exp(-dt*(n.pos.y>0?1:5.5));n.vel.x*=f;n.vel.z*=f
   // oyuncuyla itişme
   const px=n.pos.x-P.x,pz=n.pos.z-P.z,pd=hypot(px,pz);if(pd<.6&&pd>.01){n.pos.x+=px/pd*(.6-pd)*.5;n.pos.z+=pz/pd*(.6-pd)*.5}
   for(const m of list)if(m!==n){const qx=n.pos.x-m.pos.x,qz=n.pos.z-m.pos.z,qd=hypot(qx,qz);if(qd<.55&&qd>.01){n.pos.x+=qx/qd*(.55-qd)*.5;n.pos.z+=qz/qd*(.55-qd)*.5}}
   checkBodies(n)
   n.a.object.rotation.y=n.yaw
   const moving=n.speed+hypot(n.vel.x,n.vel.z)
   n.a.animate(dt,time,n.mood==='down'?0:moving,n.vel.y,n.pos.y>.05,0,0,0,{...n.fight,hp:1})
   // ıslaklık / kir rengi
   if(n.wet>0)n.wet=max(0,n.wet-dt*.05);if(n.dirty>0)n.dirty=max(0,n.dirty-dt*.03)
   if(n.wet>.3&&rnd()<dt*8)chaos.bits.emit(n.pos.x+(rnd()-.5)*.4,1+rnd()*.6,n.pos.z+(rnd()-.5)*.4,0,-.5,0,{color:'#cfefff',s:.02,life:.5,g:8,d:0})
   if(n.dirty>.3&&rnd()<dt*4)chaos.bits.emit(n.pos.x+(rnd()-.5)*.3,1.2+rnd()*.3,n.pos.z+(rnd()-.5)*.3,0,-.3,0,{color:'#c4161c',s:.025,life:.6,g:8,d:0})
   if(n.mood==='down'&&rnd()<dt*3)stars(n,3)
   if(n.bubT>0){n.bubT-=dt;if(n.bubT<=0)n.bub.hidden=true}
   n.showT-=dt
  }
 }
 // ── isim, can çubuğu, balon: ekrana yansıt
 const v=new T.Vector3()
 function hud(cam){
  for(const n of list){
   v.set(n.pos.x,n.pos.y+2.05,n.pos.z).project(cam)
   const vis=v.z<1&&abs(v.x)<1.1&&abs(v.y)<1.1,x=(v.x*.5+.5)*innerWidth,y=(-v.y*.5+.5)*innerHeight
   const d=cam.position.distanceTo(n.pos),showTag=vis&&d<16&&(n.showT>0||n.mood!=='calm'||d<5)
   n.tag.style.display=showTag?'':'none';n.tag.className='rvTag '+n.mood
   if(showTag){n.tag.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`;n.bar.style.width=n.hp+'%'}
   if(!n.bub.hidden){n.bub.style.display=vis?'':'none';n.bub.style.transform=`translate(${x}px,${y-26}px) translate(-50%,-100%)`}
  }
 }
 // kurşun: baş ve gövde küreleri
 function cast(o,d,m){let r=null;for(const n of list){if(n.mood==='down')continue;for(const [y,R,h] of [[1.63,.17,1],[1.3,.25,0],[.95,.24,0],[.5,.2,0]]){const x=n.pos.x-o.x,v=y-o.y,z=n.pos.z-o.z,t=x*d.x+v*d.y+z*d.z,e=x*x+v*v+z*z-t*t;if(t<0||e>R*R)continue;const D=t-Math.sqrt(R*R-e);if(D<m&&(!r||D<r.D))r={D,hit:h?n.kb1||=(q,v)=>damage(n,'mermi',v,q*1.6,n.pos.clone().setY(1.6)):n.kb0||=(q,v)=>damage(n,'mermi',v,q*.7,n.pos.clone().setY(1.2))}}}return r}
 return {cast,update,hud,melee,damage,spray,blast,scare,get list(){return list}}
}

