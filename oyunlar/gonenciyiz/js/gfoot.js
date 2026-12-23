
import * as T from './three.js'
// ═══════════════ v16 futbol: çift mini kale ═══════════════
// Topa yakınken koş: top ayakta kalır. Sol tık (ya da H) basılı tut, bırak: nişangâha şut. A/D ile bırakırsan falso.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,atan2}=Math
const CX=0,CZ=7.4,HL=17,HW=8.2,GW=1.6,GH=2.0,GD=1.15,PR=.055,BR=.11
function ballMesh(){
 // kesik ikosahedron: 12 beşgen siyah, dikişler Voronoi sınırından
 const f=(1+Math.sqrt(5))/2,V=[];for(const a of [-1,1])for(const b of [-f,f])V.push([0,a,b],[a,b,0],[b,0,a]);const N=V.map(v=>{const l=hypot(...v);return v.map(q=>q/l)})
 const H=[];for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)for(let k=j+1;k<12;k++){const d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];if(d(N[i],N[j])>.4&&d(N[j],N[k])>.4&&d(N[i],N[k])>.4){const s=[0,1,2].map(q=>N[i][q]+N[j][q]+N[k][q]),l=hypot(...s);H.push(s.map(q=>q/l))}}
 const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d'),im=g.createImageData(1024,512);
 for(let y=0;y<512;y++)for(let x=0;x<1024;x++){const p=y/512*pi,t=x/1024*2*pi,d=[-cos(t)*sin(p),cos(p),sin(t)*sin(p)];let b=-1,b2=-1,pen=false;for(const n of N){const q=(d[0]*n[0]+d[1]*n[1]+d[2]*n[2])*1.0135;if(q>b){b2=b;b=q;pen=true}else if(q>b2)b2=q}for(const n of H){const q=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];if(q>b){b2=b;b=q;pen=false}else if(q>b2)b2=q}const e=b-b2,k=(y*1024+x)*4,s=e<.0065?.35+.65*e/.0065:1,v=(pen?26:244)*s;im.data[k]=v;im.data[k+1]=v;im.data[k+2]=v*(pen?1.05:.985);im.data[k+3]=255}
 g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return new T.Mesh(new T.SphereGeometry(BR,40,28),new T.MeshPhysicalMaterial({map:t,roughness:.38,clearcoat:.5,clearcoatRoughness:.3}))
}
export function football({bag,bank,chaos,notify,scores,fight,cam,hero,yaw,keys,mode,shake,slow,icon},{W,H,B,O}){
 const M=H.MAT,b=H.builder(B),state={ball:null,charge:0,charging:false,ctrl:false,touch:0,score:0,run:null,reset:0,streak:0,last:0}
 // çizgiler
 const line=(x,z,w,d)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-pi/2);b.geo(g,M.paint,x,.012,z)};for(const s of [-1,1]){line(CX,CZ+s*HW,HL*2+.1,.1);line(CX+s*HL,CZ,.1,HW*2);line(CX+s*(HL-3.2),CZ,.1,7.2);for(const k of [-1,1])line(CX+s*(HL-1.6),CZ+k*3.6,3.2,.1)}line(CX,CZ,.1,HW*2)
 {const g=new T.RingGeometry(1.95,2.05,56);g.rotateX(-pi/2);b.geo(g,M.paint,CX,.012,CZ);const d=new T.CircleGeometry(.11,20);d.rotateX(-pi/2);b.geo(d,M.paint,CX,.013,CZ)}
 // kaleler
 const nets=[];for(const s of [-1,1]){const x=CX+s*HL,bx=x+s*GD;for(const k of [-1,1]){b.tube([x,0,CZ+k*GW],[x,GH,CZ+k*GW],PR,M.white,12);b.tube([bx,0,CZ+k*GW],[bx,.9,CZ+k*GW],.03,M.white);b.tube([x,GH,CZ+k*GW],[bx,.9,CZ+k*GW],.03,M.white);b.tube([x,.04,CZ+k*GW],[bx,.04,CZ+k*GW],.03,M.white);b.sph(x,GH,CZ+k*GW,PR,M.white);H.rects.push([x-PR,x+PR,CZ+k*GW-PR,CZ+k*GW+PR,-1,GH,'direk'])}b.tube([x,GH,CZ-GW],[x,GH,CZ+GW],PR,M.white,12);b.tube([bx,.9,CZ-GW],[bx,.9,CZ+GW],.03,M.white);b.tube([bx,.04,CZ-GW],[bx,.04,CZ+GW],.03,M.white)
  // ağ: arka+üst tek yüzey, yan üçgenler; titreşim köşe ötelemesi
  const nx=22,ny=14,P=[],U=[],I=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,z=CZ-GW+u*GW*2;let xx,y;if(v<.45){xx=bx;y=.9*v/.45}else{const t=(v-.45)/.55;xx=bx+(x-bx)*t;y=.9+(GH-.9)*t}P.push(xx,y,z);U.push(u*24,v*17)}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;I.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1)}
  for(const k of [-1,1]){const o=P.length/3,z=CZ+k*GW,n=8;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=i/n,h=GH+(.9-GH)*u;P.push(x+(bx-x)*u,h*j/n,z);U.push(u*8,h*j/n*7)}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=o+j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals()
  const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.strokeStyle='#fff';q.lineWidth=5;q.strokeRect(0,0,64,64);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;const m=new T.MeshStandardMaterial({alphaMap:t,transparent:true,side:T.DoubleSide,color:'#ffffff',depthWrite:false,roughness:.8}),U2={hit:{value:new T.Vector4(0,0,0,0)},tt:{value:0}}
  m.alphaMap=null;m.map=t;m.onBeforeCompile=e=>{Object.assign(e.uniforms,U2);e.vertexShader=e.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 hit;uniform float tt;').replace('#include <begin_vertex>',`vec3 transformed=position;float dd=distance(position,hit.xyz);transformed.x+=${s.toFixed(1)}*hit.w*exp(-dd*2.2)*(.34+.22*sin(tt*26.-dd*7.))*exp(-tt*1.9);transformed.y+=hit.w*.06*sin(tt*21.-dd*6.)*exp(-tt*2.2)*exp(-dd*1.4);`)}
  const o=new T.Mesh(g,m);o.renderOrder=4;o.frustumCulled=false;B.add(o);nets.push({s,x,bx,U:U2,t:9})
  // file arkasından geçiş yok
  H.rects.push([min(x+s*.12,bx),max(x+s*.12,bx),CZ-GW-.03,CZ-GW+.03,-1,1.2,'ag'],[min(x+s*.12,bx),max(x+s*.12,bx),CZ+GW-.03,CZ+GW+.03,-1,1.2,'ag'],[bx-.03,bx+.03,CZ-GW,CZ+GW,-1,.95,'ag'])}
 b.flush()
 // robot kaleciler (ray üstünde kayan manken)
 const keepers=nets.map(n=>{const g=new T.Group(),k=H.builder(g);k.box(0,.07,0,.34,.14,.5,M.black,{b:.03});k.cyl(0,.55,0,.05,.05,.9,M.steel);k.box(0,1.12,0,.24,.62,.62,new T.MeshStandardMaterial({color:n.s>0?'#d4ff1e':'#ff7a1a',roughness:.6}),{b:.06});k.sph(0,1.62,0,.15,M.white);k.box(-n.s*.12,1.64,0,.06,.06,.2,M.black,{b:.01});const arms=new T.Group();arms.position.y=1.28;const a=H.builder(arms);for(const q of [-1,1]){a.box(0,0,q*.5,.1,.1,.46,M.white,{b:.03});a.box(-n.s*.02,.02,q*.8,.12,.26,.24,M.black,{b:.04})}a.flush();g.add(arms);k.flush();g.position.set(n.x-n.s*.35,0,CZ);B.add(g);const rail=new T.Mesh(new T.BoxGeometry(.06,.03,GW*2),M.steel);rail.position.set(n.x-n.s*.35,.015,CZ);B.add(rail);return {n,g,arms,z:0,v:0,lean:0,hit:0}})
 const spawnBall=()=>{const m=ballMesh();m.position.set(O.x+CX,BR,O.z+CZ);const q=chaos.body(m,{r:BR,mass:.43,bounce:.62,friction:.62,kind:'ball'});q.soccer=true;q.onHit=(b2,w,v)=>chaos.clack(v,'ball');q.home.set(O.x+CX,BR,O.z+CZ);return q}
 // gösterge
 const hud=document.createElement('div');hud.id='footHud';hud.innerHTML='<div class="fs"></div><div class="ft"></div><i><u></u></i>';document.body.append(hud);const [hs,ht,hb]=hud.children
 const place=(q,x,z)=>{q.pos.set(O.x+x,BR,O.z+z);q.vel.set(0,0,0);q.ang.set(0,0,0);q.sleep=true;q.curl=0;q.age=1;q.scored=false}
 const inPitch=(x,z)=>abs(x-CX)<HL+2.5&&abs(z-CZ)<HW+2.5
 function goal(n,q){
  q.scored=true;n.U.hit.value.set(q.pos.x-O.x,q.pos.y,q.pos.z-O.z,min(1.6,hypot(q.vel.x,q.vel.z)*.09));n.t=0;bank.play('net',{vol:.9});bank.play('crowd',{vol:.55});setTimeout(()=>bank.play('whistle1',{vol:.35,jitter:0}),260)
  state.score++;state.reset=1.9;const p=q.pos;for(let i=0;i<70;i++)chaos.bits.emit(p.x,1.2,p.z,(rnd()-.5)*7,3+rnd()*5,(rnd()-.5)*7,{color:['#d4ff1e','#ff7a1a','#fff','#19c8ff'][i%4],s:.06,life:1.6,g:5,d:1,flutter:3})
  chaos.floatText(state.byMe?'GOL! '+scores.me():'GOL!',p.x,2.6,p.z,true);chaos.event('goal',120,p);shake(.35);slow(.09);if(state.run)state.run.goals++;else if(state.byMe)scores.stat('goal')
 }
 function extra(q,dt){ // çağıran: chaos.stepG
  if(!q.soccer&&q.kind!=='ball'&&q.kind!=='beach')return;const x=q.pos.x-O.x,z=q.pos.z-O.z,y=q.pos.y;if(!inPitch(x,z))return
  for(const n of nets){
   // üst direk
   const dx=x-n.x,dy=y-GH,l=hypot(dx,dy);if(l<q.r+PR&&abs(z-CZ)<GW+PR&&l>1e-4){const a=dx/l,c=dy/l,vn=q.vel.x*a+q.vel.y*c;q.pos.x+=a*(q.r+PR-l);q.pos.y+=c*(q.r+PR-l);if(vn<0){q.vel.x-=1.7*vn*a;q.vel.y-=1.7*vn*c;if(-vn>2)bank.play('rim',{vol:min(.9,-vn*.07)})}}
   const u=(x-n.x)*n.s;if(u>0&&u<GD+.2&&abs(z-CZ)<GW+.1){const top=GH+(.9-GH)*u/GD
    if(!q.scored&&u>q.r&&u<GD&&y<top+.05&&abs(z-CZ)<GW){if(q.soccer)goal(n,q);q.vel.multiplyScalar(.5)}
    if(u>GD-.12-q.r){q.pos.x=n.x+O.x+n.s*(GD-.12-q.r);if(q.vel.x*n.s>0){if(hypot(q.vel.x,q.vel.z)>2){n.U.hit.value.set(x,y,z,min(1.3,abs(q.vel.x)*.08));n.t=0;bank.play('net',{vol:.4})}q.vel.x*=-.08;q.vel.z*=.4;q.vel.y*=.5}}
    if(y>top-q.r&&u>.1){q.pos.y=min(q.pos.y,top-q.r);if(q.vel.y>0)q.vel.y*=-.1;q.vel.x*=.96}
   }}
  for(const k of keepers){const kx=k.g.position.x,kz=k.g.position.z,dx=x-kx,dz=z-kz;if(abs(dx)<.16+q.r&&y<1.85){const arm=y>1&&y<1.7?.92:.33;if(abs(dz)<arm+q.r&&q.vel.x*k.n.s>-.5){q.pos.x=O.x+kx-k.n.s*(.17+q.r);const v=abs(q.vel.x);q.vel.x=-k.n.s*v*.45;q.vel.z=q.vel.z*.5+(dz/(arm+.1))*v*.35+k.v*.3;q.vel.y=max(q.vel.y*.5,1.2);if(v>3){k.hit=1;bank.play('impact_soft_heavy',{vol:min(.9,v*.06)});if(state.run)state.run.saves++;chaos.floatText('Kurtardı!',O.x+kx,2.3,O.z+kz)}}}}
 }
 W.extras=W.extras||[];W.extras.push(extra)
 function start(){state.run={t:60,goals:0,saves:0};state.score=0;place(state.ball,CX,CZ);bank.play('whistle2',{vol:.5,jitter:0});notify('60 saniye. İki kale de senin.',1600);if(state.ball)state.byMe=true}
 function stop(){const r=state.run;state.run=null;bank.play('whistle2',{vol:.5,jitter:0});scores.submit('futbol',r.goals);notify('Maç bitti · '+r.goals+' gol',2600)}
 const near=P=>{const q=state.ball;return q&&!q.dead&&hypot(q.pos.x-P.x,q.pos.z-P.z)<1.35&&q.pos.y-P.y<1.1&&!state.reset}
 return {name:'futbol',state,extra,place:()=>place(state.ball,CX,CZ),
  world(on){hud.className='';state.charging=false},
  noKick:q=>q===state.ball&&(state.ctrl||state.charging),
  // sol tık: true dönerse yumruk yerine şut
  press(P,held){if(!near(P)||!/^(fist|gear)$/.test(held))return false;state.charging=true;state.charge=0;return true},
  release(P){if(!state.charging)return false;state.charging=false;const q=state.ball;if(!near(P))return true
   const p=min(1,state.charge),sp=9+p*17,d=new T.Vector3();cam.getWorldDirection(d);const a=atan2(d.x,d.z),up=max(.04,min(.62,d.y*1.1+.14+p*.10));q.sleep=false;q.age=.12;q.scored=false;q.vel.set(sin(a)*sp*cos(up),sp*sin(up),cos(a)*sp*cos(up));q.ang.set((rnd()-.5)*4,(rnd()-.5)*4,(rnd()-.5)*4).addScaledVector(new T.Vector3(cos(a),0,-sin(a)),-p*14);const k=keys();q.curl=((k.KeyA?1:0)-(k.KeyD?1:0))*(.35+p*.55);state.byMe=true;state.ctrl=false;state.lock=.45
   bank.play('kick',{vol:.55+p*.45,rate:1.05-p*.15});fight.strike=performance.now();fight.combo=3;fight.dur=.6;shake(.08+p*.16);const w=q.pos;for(let i=0;i<10;i++)chaos.bits.emit(w.x,.05,w.z,-sin(a)*rnd()*2+(rnd()-.5),1+rnd()*2,-cos(a)*rnd()*2+(rnd()-.5),{color:i%2?'#3f7a24':'#5a3d22',s:.03,life:.6,g:9,bounce:.1});scores.stat('kick');return true},
  candidates(x,z,P){const out=[];if(!state.run&&hypot(x-CX,z-CZ)<2.2)out.push({key:'foot',label:'Maç başlat · 60 sn',d:hypot(x-CX,z-CZ)-1.1,act:start,ic:'trophy',at:[CX,.2,CZ]});return out},
  update(dt,c){const q=state.ball&&!state.ball.dead?state.ball:(state.ball=spawnBall(),state.ball),P=c.P,on=inPitch(c.x,c.z)||state.run
   if(state.reset>0){state.reset-=dt;if(state.reset<=0){state.reset=0;place(q,CX,CZ)}}
   if(q.pos.y<-2||hypot(q.pos.x-O.x-CX,q.pos.z-O.z-CZ)>70)place(q,CX,CZ)
   state.lock=max(0,(state.lock||0)-dt)
   // ayakta tutma: hareket yönünde kısa dokunuşlar
   const dx=q.pos.x-P.x,dz=q.pos.z-P.z,d=hypot(dx,dz),low=q.pos.y-BR<.35&&hypot(q.vel.x,q.vel.z)<14
   state.ctrl=!state.lock&&!state.reset&&low&&d<1.25&&c.pace>.5&&c.page==='play'&&!q.scored
   if(state.ctrl||state.charging&&d<1.5){const f=hero.rotation.y,ahead=.62+min(.55,c.pace*.085)+.16*sin(performance.now()*.009),tx=P.x-sin(f)*ahead-cos(f)*.1,tz=P.z-cos(f)*ahead+sin(f)*.1,k=min(1,dt*11);q.sleep=false;q.vel.x+=((tx-q.pos.x)*7.5-q.vel.x)*k;q.vel.z+=((tz-q.pos.z)*7.5-q.vel.z)*k;q.ang.set(q.vel.z/BR,0,-q.vel.x/BR);state.touch+=dt*c.pace;state.byMe=true;if(state.touch>2.1){state.touch=0;bank.play('kick',{vol:.16,rate:1.5})}}
   if(state.charging){state.charge=min(1.15,state.charge+dt*1.05)}
   // kaleciler
   const run=state.run,lv=run?min(1,run.goals/9):.12;for(const k of keepers){const bx=(q.pos.x-O.x-k.n.x)*k.n.s,coming=q.vel.x*k.n.s>1.5;let t=max(-GW+.25,min(GW-.25,(q.pos.z-O.z-CZ)*(coming?1:.55)));if(coming&&bx<-.4){const tt=min(1.1,-bx/max(1,q.vel.x*k.n.s));t=max(-GW+.2,min(GW-.2,q.pos.z-O.z-CZ+q.vel.z*tt*(.45+.4*lv)))}if(bx<-14)t=sin(performance.now()*.0011)*.5;const vm=1.7+lv*2.3,dv=max(-vm,min(vm,(t-k.z)*5.5));k.v+=(dv-k.v)*min(1,dt*(5+lv*5));k.z+=k.v*dt;k.g.position.z=CZ+k.z;k.lean+=((-k.v*.1)-k.lean)*min(1,dt*8);k.hit=max(0,k.hit-dt*2);k.g.rotation.x=k.lean;k.arms.rotation.x=k.v*.12+sin(performance.now()*.004)*.05;k.arms.scale.z=1+k.hit*.12}
   for(const n of nets){n.t+=dt;n.U.tt.value=n.t}
   const g=W.grass.userData.U.uB.value;g.set(q.pos.x-O.x,q.pos.z-O.z,q.pos.y<.3?1:0,0)
   if(run){run.t-=dt;if(run.t<=0)stop()}
   const show=c.page==='play'&&on&&(run||d<3||state.reset);hud.className=(show?'on':'')+(state.charging?' ch':'')+(state.charge>.98?' max':'')
   if(show){const s=run?String(run.goals):'';if(hs.textContent!==s)hs.textContent=s;const t=run?Math.ceil(run.t)+' sn':state.reset?'':near(P)&&/^(fist|gear)$/.test(bag.heldEntry().kind)?'Sol tık basılı tut: şut':'';if(ht.textContent!==t)ht.textContent=t;hb.firstChild.style.width=min(100,state.charge*100)+'%'}
  }}
}

