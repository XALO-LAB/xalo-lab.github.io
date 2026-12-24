
import * as T from './three.js'
import {loadModel} from './assets.js'
import {clone} from './SkeletonUtils.js'
// ═══════════════ v19 iskeletler ═══════════════
// Er (yavaş), haydut (hızlı), şövalye (önden kalkan), büyücü (ateş topu), kral (patron). Bölge yerel koordinatı kullanır.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,atan2,floor}=Math
export const TYPES={
 er:{m:'Minion',w:'Skeleton_Blade',hp:70,dmg:9,sp:2.5,run:0,cd:1.5,reach:1.75,atk:'1H_Melee_Attack_Slice_Diagonal',hit:.36,dur:1.0,s:.86,n:'İskelet er',xp:8},
 haydut:{m:'Rogue',w:'Skeleton_Axe',hp:85,dmg:12,sp:4.3,run:1,cd:1.15,reach:1.75,atk:'1H_Melee_Attack_Chop',hit:.34,dur:.85,s:.84,n:'İskelet haydut',xp:12},
 sovalye:{m:'Warrior',w:'Skeleton_Blade',sh:'Skeleton_Shield_Large_A',hp:190,dmg:18,sp:2.3,run:0,cd:2,reach:2,atk:'1H_Melee_Attack_Chop',hit:.42,dur:1.15,s:.9,n:'İskelet şövalye',xp:20},
 buyucu:{m:'Mage',w:'Skeleton_Staff',hp:75,dmg:14,sp:2.2,run:0,cd:2.4,reach:13,atk:'Spellcast_Shoot',hit:.5,dur:1.1,s:.86,n:'İskelet büyücü',xp:16,far:1},
 kral:{m:'Warrior',w:'Skeleton_Axe',hp:2600,dmg:26,sp:2.9,run:0,cd:1.5,reach:3.1,atk:'2H_Melee_Attack_Chop',hit:.48,dur:1.25,s:1.62,n:'Kral Kemik',xp:200,boss:1}}
export async function mobs(ctx,{W,O}){
 const {bank,chaos,hurt,shake,scores,fight}=ctx,src={},[dun,...sk]=await Promise.all([loadModel('Dungeon'),...['Minion','Rogue','Warrior','Mage'].map(k=>loadModel('Skel'+k))]);['Minion','Rogue','Warrior','Mage'].forEach((k,i)=>src[k]=sk[i]);const clips=src.Minion?.animations||[],pool={},CN=clips.map(c=>c.name),r2=v=>Math.round(v*100)/100
 const eyeM=new T.MeshBasicMaterial({color:new T.Color(3.2,1.9,.2),toneMapped:false})
 let Z=null,all=[],balls=[]
 function actor(type){const S=TYPES[type],L=pool[type]||(pool[type]=[]),f=L.find(a=>!a.used);if(f){f.used=true;return f}
  const g=clone(src[S.m].scene),mats=[];g.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=false;o.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2);if(/goz/.test(o.name))o.material=eyeM;else{o.material=o.material.clone();o.material.emissive=new T.Color('#ff2a10');o.material.emissiveIntensity=0;if(S.boss){o.material.color.set('#e8c46a');o.material.metalness=.35;o.material.roughness=.5}mats.push(o.material)}}})
  const put=(n,h)=>{const w=dun.scene.getObjectByName(n);const b=g.getObjectByName(h);if(w&&b){const q=w.clone(true);q.position.set(0,0,0);if(S.boss)q.scale.setScalar(1.25);b.add(q)}};put(S.w,'handslotr');if(S.sh)put(S.sh,'handslotl')
  const root=new T.Group();root.add(g);root.scale.setScalar(S.s);const mix=new T.AnimationMixer(g),A={};for(const c of clips)A[c.name]=mix.clipAction(c)
  const a={type,S,root,mix,A,mats,used:true,cur:null};L.push(a);return a}
 function play(a,n,{fade=.16,once=false,rate=1}={}){const q=a.A[n];if(!q)return;if(a.cur===q&&!once){q.timeScale=rate;return}a.ser=(a.ser||0)+1;a.anN=n;a.anO=once?1:0;a.anR=rate;q.reset();q.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);q.clampWhenFinished=once;q.timeScale=rate;q.setEffectiveWeight(1).play();if(a.cur&&a.cur!==q)q.crossFadeFrom(a.cur,fade,false);a.cur=q}
 function spawn(type,x,z,{lv=1,asleep=false,yaw=rnd()*6.28,rise=false}={}){const a=actor(type),S=a.S,k=(1+.22*(lv-1))*(S.boss?(api.hk-1)*1.25+1:api.hk);a.mix.stopAllAction();a.cur=null;a.ser=0;a.ls='';a.sd=a.gone=0;a.tn=null;a.tnT=0;a.tid=null;Object.assign(a,{x,z,y:Z.y(x,z,0),yaw,hp:S.hp*k,max:S.hp*k,dmg:S.dmg*(1+.10*(lv-1)),lv,st:asleep?'uyku':rise?'dogus':'idle',t:0,cd:.6+rnd(),kx:0,kz:0,flash:0,dead:0,v:0,side:rnd()<.5?1:-1,ph:rnd()*9,seen:!asleep&&!!rise,sum:0,acc:0});Z.root.add(a.root);a.root.visible=true;a.root.position.set(x,a.y,z);play(a,asleep?'Skeletons_Inactive_Floor_Pose':rise?'Spawn_Ground_Skeletons':'Idle_Combat',{once:asleep||rise,fade:0});all.push(a);return a}
 const clear=()=>{for(const a of all){a.used=false;a.root.removeFromParent()}all=[];for(const b of balls){b.o.visible=false;b.on=false}}
 function wake(a){if(a.st!=='uyku')return;a.st='kalk';a.t=0;a.seen=true;play(a,'Skeletons_Awaken_Floor',{once:true,rate:1.15});bank.play('c_dice-shake-1',{vol:.5,rate:.7})}
 const near=(a,b,r)=>hypot(a.x-b.x,a.z-b.z)<r
 const puppet=()=>api.raid&&!api.raid.host
 function kill(a,dir){a.hp=0;a.dead=.001;a.st='olu';play(a,rnd()<.5?'Death_A':'Death_B',{once:true,fade:.08});bank.play('c_dice-throw-1',{vol:.6,rate:a.S.boss?.5:.8});for(let i=0;i<14;i++)chaos.bits.emit(a.x+Z.wx,a.y+1,a.z+Z.wz,(rnd()-.5)*4+dir.x*2,1+rnd()*3,(rnd()-.5)*4+dir.z*2,{color:i%3?'#e6dfca':'#b9ae92',s:.05,life:1.1,g:11,bounce:.4});scores.stat('kemik');chaos.event('kemik',a.S.xp*2,{x:a.x+Z.wx,y:a.y+1.4,z:a.z+Z.wz});Z.killed?.(a)}
 function damage(a,n,dir,head,by){if(a.dead)return
  if(puppet()){n*=head?1.6:1;a.flash=1;a.acc+=n;bank.play('c_dice-shake-1',{vol:.3,rate:1.2+rnd()*.3});api.raid.hit(all.indexOf(a),n,dir);return}
  api.raid?.dealt?.(by,Math.min(n*(head?1.6:1),a.hp));if(by&&!a.tnT)a.tid=by
  if(a.st==='uyku')wake(a);a.seen=true;for(const o of all)if(o!==a&&near(o,a,7)){o.seen=true;if(o.st==='uyku')wake(o)}
  const l=hypot(dir.x,dir.z)||1,front=(-dir.x*sin(a.yaw)-dir.z*cos(a.yaw))/l;if(a.type==='sovalye'&&front>.35&&a.st!=='vur'&&n<90&&!head){n*=.25;play(a,'Block_Hit',{once:true,fade:.05});a.st='sersem';a.t=.35;bank.play('parry',{vol:.45,rate:.8});chaos.floatText('Kalkan',a.x+Z.wx,a.y+2.2,a.z+Z.wz)}
  n*=head?1.6:1;a.hp-=n;a.flash=1;a.acc+=n;const kb=min(5,n/14)/(a.S.boss?7:1);a.kx+=dir.x/l*kb;a.kz+=dir.z/l*kb
  if(a.hp<=0)return kill(a,dir)
  if(!a.S.boss&&a.st!=='vur'&&a.st!=='sersem'&&n>10){a.st='sersem';a.t=.3;play(a,rnd()<.5?'Hit_A':'Hit_B',{once:true,fade:.05,rate:1.3})}bank.play('c_dice-shake-1',{vol:.3,rate:1.2+rnd()*.3})}
 // ateş topu
 const bg=new T.IcosahedronGeometry(.16,2),bm=new T.MeshBasicMaterial({color:new T.Color(3.4,1.1,.2),toneMapped:false});for(let i=0;i<12;i++){const o=new T.Mesh(bg,bm);o.visible=false;o.frustumCulled=false;balls.push({o,on:false,v:new T.Vector3(),t:0,d:0})}
 function shoot(x,y,z,tx,ty,tz,dmg,sp=9.5,net){if(!net)api.raid?.ball?.([x,y,z,tx,ty,tz,dmg,sp].map(r2));const b=balls.find(b=>!b.on);if(!b)return;b.on=true;b.t=0;b.d=dmg;Z.root.add(b.o);b.o.visible=true;b.o.position.set(x,y,z);b.v.set(tx-x,ty-y,tz-z).normalize().multiplyScalar(sp);bank.play('sf_forceField_001',{vol:.35,rate:1.5})}
 // hedefler: tek başına yalnız oyuncu; seferde ekip arkadaşları ve botlar da
 let TL=[];const D2=1.9
 const pickT=a=>{if(a.tnT>0){const t=TL.find(t=>t.id===a.tn&&t.alive);if(t)return t}let b=null,bd=1e9;for(const t of TL){if(!t.alive)continue;const d=hypot(t.x-a.x,t.z-a.z)+(t.id===a.tid?-2:0)+(t.role==='tank'?-2:0)+abs(t.y-a.y)*3;if(d<bd){bd=d;b=t}}a.tid=b?.id??a.tid;return b||TL[0]}
 const strike=(a,R,n,arc)=>{for(const t of TL){if(!t.alive||abs(t.y-a.y)>=2.2)continue;const x=t.x-a.x,z=t.z-a.z,w=atan2(x,z);if(hypot(x,z)<R&&(!arc||abs(atan2(sin(w-a.yaw),cos(w-a.yaw)))<arc))t.hurt(n,{x,z},a.S.n)}}
 function ballStep(dt){for(const b of balls){if(!b.on)continue;b.t+=dt;const p=b.o.position;p.addScaledVector(b.v,dt);if(rnd()<dt*50)chaos.sparks.emit(p.x+Z.wx,p.y,p.z+Z.wz,(rnd()-.5)*.8,(rnd()-.5)*.8,(rnd()-.5)*.8,{color:'#ff9a3a',s:.05,life:.4,g:-1,d:1});const T_=TL.find(t=>t.alive&&hypot(p.x-t.x,p.z-t.z)<.5&&p.y>t.y&&p.y<t.y+D2);if(T_||b.t>4||Z.solid(p.x,p.y,p.z,.05)||p.y<Z.y(p.x,p.z,p.y)+.05){b.on=false;b.o.visible=false;for(let i=0;i<16;i++)chaos.sparks.emit(p.x+Z.wx,p.y,p.z+Z.wz,(rnd()-.5)*5,rnd()*4,(rnd()-.5)*5,{color:i%2?'#ff9a3a':'#ffe08a',s:.05,life:.4,g:6,d:2});if(T_&&T_.local!==false){T_.hurt(b.d,{x:b.v.x,z:b.v.z},'Büyücü');bank.play('impact_soft_heavy',{vol:.6})}}}}
 const fx=(a,dt)=>{if(a.flash>0){a.flash=max(0,a.flash-dt*5);for(const m of a.mats)m.emissiveIntensity=a.flash*1.1}
   a.at=(a.at||0)+dt;if(a.acc>0&&a.at>.18){chaos.floatText('-'+Math.round(a.acc),a.x+Z.wx,a.y+2.3*a.S.s,a.z+Z.wz);a.acc=0;a.at=0}}
 const deadStep=(a,dt)=>{a.dead+=dt;a.mix.update(dt);if(a.dead>5)a.root.position.y=a.y-(a.dead-5)*.5;if(a.dead>7&&!a.gone){a.gone=true;a.root.visible=false}}
 // konuk tarafı: kuranın gönderdiği durumu izler
 function follow(dt,c){let n=0;for(const a of all){const d=a.d=hypot(c.x-a.x,c.z-a.z),vis=d<34;a.root.visible=(vis||a.S.boss)&&!a.gone;fx(a,dt);if(a.dead){deadStep(a,dt);continue}n++;if(a.sx!==undefined){const k=1-Math.exp(-dt*11);a.x+=(a.sx-a.x)*k;a.z+=(a.sz-a.z)*k;a.yaw+=atan2(sin(a.sw-a.yaw),cos(a.sw-a.yaw))*k}a.y+=(Z.y(a.x,a.z,a.y)-a.y)*min(1,dt*12);a.root.position.set(a.x,a.y,a.z);a.root.rotation.y=a.yaw;if(vis)a.mix.update(a.anN==='Skeletons_Inactive_Floor_Pose'?0:dt)}api.alive=n}
 function snap(full){const L=[];all.forEach((a,i)=>{if(a.sd&&!full)return;const k=[i,r2(a.x),r2(a.z),r2(a.yaw),max(0,Math.ceil(a.hp)),a.ser,CN.indexOf(a.anN),a.anO,r2(a.anR||1),a.seen?1:0],s=k.join();if(s===a.ls&&!full)return;a.ls=s;L.push(k);if(a.dead)a.sd=1});return L}
 function apply(L){for(const k of L){const a=all[k[0]];if(!a||a.dead)continue;if(a.sx===undefined&&hypot(k[1]-a.x,k[2]-a.z)>3){a.x=k[1];a.z=k[2]}a.sx=k[1];a.sz=k[2];a.sw=k[3];a.hp=k[4];a.seen=!!k[9];if(a.hp<=0){kill(a,{x:a.x-(a.lx||a.x-1),z:.5});continue}if(k[5]!==a.ser){const s=k[5];if(CN[k[6]])play(a,CN[k[6]],{once:!!k[7],rate:k[8],fade:.1});a.ser=s}}}
 function taunt(id,x,z,R,t){for(const a of all)if(!a.dead&&hypot(a.x-x,a.z-z)<R){a.tn=id;a.tnT=t;a.seen=true;if(a.st==='uyku')wake(a)}}
 function stun(a,t){if(a.dead||a.st==='uyku'||a.st==='dogus'||a.st==='kalk')return;if(a.S.boss){t*=.3;if(a.st==='vur'&&a.mode!=='vur')return}a.st='sersem';a.t=t;a.hitAt=0;play(a,rnd()<.5?'Hit_A':'Hit_B',{once:true,fade:.05,rate:.8})}
 function update(dt,c){const P=c.P;let n=0;{const me={id:'ben',x:c.x,y:P.y,z:c.z,alive:fight.hp>0&&(c.page==='play'||!!api.raid),pace:c.pace,hurt};TL=api.raid?api.raid.targets(me):[me]}
  ballStep(dt);if(puppet())return follow(dt,c)
  for(const b of chaos.bodies)if(b.thrown&&!b.sleep&&b.age>.05&&b.vel.length()>6&&!b.kemik)for(const a of all)if(!a.dead&&hypot(b.pos.x-Z.wx-a.x,b.pos.z-Z.wz-a.z)<.55*a.S.s+b.r&&b.pos.y>a.y&&b.pos.y<a.y+2.2*a.S.s){b.kemik=1;damage(a,min(60,8+b.mass*18+b.vel.length()*1.2),{x:b.vel.x,z:b.vel.z});b.vel.multiplyScalar(-.25);break}
  for(const a of all){const S=a.S;a.d=hypot(c.x-a.x,c.z-a.z);const vis=a.d<34;a.root.visible=(vis||S.boss)&&!a.gone;fx(a,dt)
   if(a.dead){deadStep(a,dt);continue}if(api.hold){if(vis)a.mix.update(a.st==='uyku'?0:dt);a.root.position.set(a.x,a.y,a.z);a.root.rotation.y=a.yaw;n++;continue}
   if(a.tnT>0)a.tnT-=dt;const t_=pickT(a),px=t_.x,pz=t_.z,alive=t_.alive,d=hypot(px-a.x,pz-a.z)
   n++;a.t-=dt;a.cd-=dt;const dy=abs(t_.y-a.y)<2.2
   if(a.st==='uyku'){if(alive&&d<5.2&&dy&&(t_.pace>1.2||d<2.6))wake(a);if(vis)a.mix.update(0);continue}
   if(a.st==='kalk'||a.st==='dogus'){a.mix.update(dt);if(a.cur&&a.cur.time>=a.cur.getClip().duration*.93)a.st='idle';continue}
   if(!a.seen&&alive&&dy&&d<(t_.pace>4?13:9)&&Z.sight(a.x,a.z,px,pz)){a.seen=true;bank.play('c_dice-shake-1',{vol:.4,rate:.9})}
   let vx=0,vz=0;const face=()=>{const w=atan2(px-a.x,pz-a.z);a.yaw+=atan2(sin(w-a.yaw),cos(w-a.yaw))*min(1,dt*8)}
   if(a.st==='sersem'){if(a.t<0)a.st='idle'}
   else if(a.st==='vur'){if(a.hitAt>0){face();a.hitAt-=dt;if(a.hitAt<=0){const m=a.mode;if(m==='top'){const y=a.y+1.5*S.s;for(const o of S.boss?[-.3,0,.3]:[0]){const w=atan2(px-a.x,pz-a.z)+o;shoot(a.x+sin(a.yaw)*.6,y,a.z+cos(a.yaw)*.6,a.x+sin(w)*10,t_.y+1.1+(t_.y+1.1-y)*(10/max(2,d)-1),a.z+cos(w)*10,a.dmg)}}
       else if(m==='cagir'){Z.summon?.(a)}
       else if(m==='donus'){shake(.35);strike(a,S.reach+.5,a.dmg*.8)}
       else{if(S.boss){shake(.4);bank.play('impact_soft_heavy',{vol:.8,rate:.7})}else bank.play('swing2',{vol:.4});strike(a,S.reach+.25,a.dmg,1)}}}
    if(a.mode==='donus'&&a.t>0&&a.spin>0){a.spin-=dt;if(a.spin<=0&&a.t>.4){a.spin=.45;strike(a,S.reach+.4,a.dmg*.55)}const w=atan2(px-a.x,pz-a.z);vx=sin(w)*2.4;vz=cos(w)*2.4}
    if(a.t<0)a.st='idle'}
   else if(a.seen&&alive&&(d<40)){const see=d<S.reach+4&&Z.sight(a.x,a.z,px,pz)
    if(a.cd<=0&&dy&&(S.far?d<S.reach&&Z.sight(a.x,a.z,px,pz):d<S.reach)&&d>.1){a.st='vur';a.mode=S.far?'top':'vur';let an=S.atk,du=S.dur,h=S.hit;if(S.boss){const r=rnd(),f=a.hp/a.max;if(f<.62&&!a.sum||f<.28&&a.sum===1){a.sum++;a.mode='cagir';an='Taunt_Longer';du=2.4;h=.6}else if(r<.36){a.mode='donus';an='2H_Melee_Attack_Spin';du=1.7;h=.35;a.spin=.45}}a.t=du;a.hitAt=du*h;a.cd=S.cd*(.8+rnd()*.5);const q=a.A[an];play(a,an,{once:true,fade:.08,rate:(q?.getClip().duration||1)/du})}
    else if(S.boss&&a.cd<=0&&d>5&&d<16&&see!==undefined&&Z.sight(a.x,a.z,px,pz)){a.st='vur';a.mode='top';a.t=1.2;a.hitAt=.55;a.cd=2.2;play(a,'Spellcast_Raise',{once:true,rate:1.4})}
    else{const stop=S.far?8:S.reach*.82;if(S.far&&d<5&&see){const w=atan2(a.x-px,a.z-pz);vx=sin(w)*S.sp;vz=cos(w)*S.sp;face()}else if(d>stop||!Z.sight(a.x,a.z,px,pz)){const w=Z.path(a.x,a.z,px,pz);if(w){vx=w[0]*S.sp;vz=w[1]*S.sp}}else{face();if(!S.far&&a.cd>.3){const w=atan2(px-a.x,pz-a.z)+pi/2*a.side;vx=sin(w)*.8;vz=cos(w)*.8}}}}
   // ayrışma ve hareket
   for(const o of all)if(o!==a&&!o.dead){const ex=a.x-o.x,ez=a.z-o.z,e=hypot(ex,ez),R=.75*(a.S.s+o.S.s)*.62;if(e<R&&e>.01){vx+=ex/e*(R-e)*5;vz+=ez/e*(R-e)*5}}
   if(d<.62*S.s+.3&&d>.01){vx-=(px-a.x)/d*2;vz-=(pz-a.z)/d*2}
   vx+=a.kx;vz+=a.kz;const kf=Math.exp(-dt*7);a.kx*=kf;a.kz*=kf
   const nx=a.x+vx*dt,nz=a.z+vz*dt,pad=.34*S.s,x0=a.x,z0=a.z;if(Z.free(nx,a.z,pad,a.y))a.x=nx;if(Z.free(a.x,nz,pad,a.y))a.z=nz;a.y+=(Z.y(a.x,a.z,a.y)-a.y)*min(1,dt*12);const mv=hypot(a.x-x0,a.z-z0)/max(dt,1e-4);a.v+=(mv-a.v)*min(1,dt*9)
   if(a.st==='idle'){if(a.v>.35){if(a.v>.8&&a.seen&&d>S.reach*.9){const w=atan2(vx,vz);a.yaw+=atan2(sin(w-a.yaw),cos(w-a.yaw))*min(1,dt*9)}play(a,S.run?'Running_A':'Walking_D_Skeletons',{rate:S.run?a.v/3.6/S.s:max(.6,a.v/1.55/S.s)})}else play(a,a.seen?'Idle_Combat':'Idle_B')}
   a.root.position.set(a.x,a.y,a.z);a.root.rotation.y=a.yaw;if(vis)a.mix.update(dt)}
  api.alive=n}
 // kurşun ve yumruk
 function cast(o,d,m){let b=null;for(const a of all){if(a.dead)continue;const s=a.S.s;for(const [y,r,h] of [[1.72,.36,1],[1.05,.34,0],[.5,.26,0]]){const x=a.x+Z.wx-o.x,yy=a.y+y*s-o.y,z=a.z+Z.wz-o.z,t=x*d.x+yy*d.y+z*d.z;if(t<0||t>m)continue;const e=x*x+yy*yy+z*z-t*t,R=r*s;if(e<R*R){const D=t-Math.sqrt(R*R-e);if(!b||D<b.D)b={D,a,h}}}}if(!b)return null;const q=b.a;q.fh||(q.fh=(n,dir)=>damage(q,n,dir,true,api.raid?.me),q.fb=(n,dir)=>damage(q,n,dir,false,api.raid?.me));return {D:b.D,hit:b.h?q.fh:q.fb}}
 function melee(P,yaw,reach,n){let any=false;for(const a of all){if(a.dead)continue;const dx=a.x+Z.wx-P.x,dz=a.z+Z.wz-P.z,l=hypot(dx,dz)||1;if(l-.45*a.S.s>reach||abs(P.y-a.y)>2||-dx*sin(yaw)-dz*cos(yaw)<l*.35)continue;damage(a,n*1.25,{x:dx/l,z:dz/l},false,api.raid?.me);any=true}if(any)bank.play('impact_punch_heavy',{vol:.5});return any}
 const api={raid:null,hk:1,hold:false,snap,apply,taunt,stun,use(z){clear();Z=z},bind(z){Z=z},spawn,clear,update,cast,melee,shoot,damage,get all(){return all},alive:0,dun,blocks:(x,z,y)=>{for(const a of all)if(!a.dead&&a.S.boss&&hypot(a.x-x,a.z-z)<.7)return true;return false}}
 return api
}
// 1 m’lik ızgarada oyuncudan yayılan mesafe alanı: düşman en kısa yolu izler
export function navGrid(z,x0,z0,nx,nz){
 const G=1,N=nx*nz,pass=new Uint8Array(N),q=new Int32Array(N),F=[]
 const id=(x,v)=>{const i=floor((x-x0)/G),j=floor((v-z0)/G);return i<0||j<0||i>=nx||j>=nz?-1:j*nx+i}
 z.bake=()=>{for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)pass[j*nx+i]=z.free(x0+i+.5,z0+j+.5,.36,0)?1:0;for(const f of F)f.goal=-1}
 const snap=(x,v)=>{const c=id(x,v);if(c>=0&&pass[c])return c;let b=-1,bd=9;for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){const k=id(x+a,v+e);if(k>=0&&pass[k]){const d=hypot(a,e);if(d<bd){bd=d;b=k}}}return b}
 function flood(f,g){const dist=f.dist;f.goal=g;dist.fill(65535);let h=0,t=0;q[t++]=g;dist[g]=0;while(h<t){const c=q[h++],i=c%nx,d=dist[c]+1;for(const k of [i>0?c-1:-1,i<nx-1?c+1:-1,c-nx,c+nx])if(k>=0&&k<N&&pass[k]&&dist[k]>d){dist[k]=d;q[t++]=k}}}
 // aynı anda birkaç hedefe yol: son kullanılan sekiz hedefin alanı saklanır
 const field=g=>{const n=performance.now();let f=F.find(f=>f.goal===g);if(!f){if(F.length<8)F.push(f={dist:new Uint16Array(N),goal:-1,at:0});else f=F.reduce((a,b)=>a.at<b.at?a:b);flood(f,g)}f.at=n;return f.dist}
 z.far=(x,v,tx,tz)=>{const g=snap(tx,tz),c=snap(x,v);if(g<0||c<0)return 65535;return field(g)[c]}
 z.path=(x,v,tx,tz)=>{const g=snap(tx,tz);if(g<0)return null;if(z.sight(x,v,tx,tz,.34)){const l=hypot(tx-x,tz-v)||1;return [(tx-x)/l,(tz-v)/l]}const c=snap(x,v);if(c<0)return null;const dist=field(g);let b=c;const i=c%nx,j=floor(c/nx);for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){const I=i+a,J=j+e;if(I<0||J<0||I>=nx||J>=nz)continue;const k=J*nx+I;if(a&&e&&(!pass[j*nx+I]||!pass[J*nx+i]))continue;if(pass[k]&&dist[k]<dist[b])b=k}if(b===c)return null;const X=x0+(b%nx)+.5-x,V=z0+floor(b/nx)+.5-v,l=hypot(X,V)||1;return [X/l,V/l]}
 z.sight=(x,v,tx,tz,pad=.05)=>{const d=hypot(tx-x,tz-v),n=Math.ceil(d/.4);for(let i=1;i<n;i++)if(!z.free(x+(tx-x)*i/n,v+(tz-v)*i/n,pad,.2))return false;return true}
 return z}

