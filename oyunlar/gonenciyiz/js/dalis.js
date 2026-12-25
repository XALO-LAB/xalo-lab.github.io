
// Kartal: 34. kat korkuluğundan İstMarina çatısındaki havuza atlama.
// Fizik gerçek zamanlı: açısal momentum korunur; toparlanınca hızlanır, açılınca yavaşlar.
import * as T from './three.js'
import {POOLS} from './towers.js'
let H=POOLS[0]
const M=POOLS[0]
const PI=Math.PI,{abs,sin,cos,min,max,hypot,round,exp,atan2}=Math,G=8,TW=2*PI
const wrap=a=>Math.atan2(sin(a),cos(a))
export const POSES=[['yildiz','Yıldız'],['kugu','Kuğu'],['kapan','Kapanma'],['ucus','Uçan yumruk'],['bagdas','Bağdaş']]
export function makeDalis(c){
 const {P,scene,parent,bank,scores,icon,hero}=c
 const S={on:false,st:'',f:0,L:0,t:0,wt:0,tuck:0,pose:0,open:0,h:0,pts:0,time:0,list:[],n:{},held:{},dir:0,x0:0,z0:0,vx:0,vz:0,vy:0,ts:1,yaw0:0,cool:0}
 const mk=(id,html='')=>{const e=document.createElement('div');e.id=id;e.innerHTML=html;document.body.append(e);return e}
 const hud=mk('dvHud',`<div class="alt"><i></i><b>0 m</b></div><div class="pts"><b>0</b><small></small></div><svg class="ax" viewBox="-50 -50 100 100"><circle r="42"/><path d="M-14.4 -39.5A42 42 0 0 1 14.4 -39.5M-14.4 39.5A42 42 0 0 0 14.4 39.5"/><g><line y1="30" y2="-20"/><circle class="h" cy="-27" r="7"/></g></svg><div class="tr"></div><div class="tch"><button data-a="tuck">Toparlan</button><button data-a="open">Düzleş</button><button data-a="pose">Poz</button></div>`),keysEl=mk('dvKeys'),card=mk('dvCard'),fade=mk('dvFade')
 const q=s=>hud.querySelector(s),alt=q('.alt i'),altB=q('.alt b'),ptsB=q('.pts b'),ptsS=q('.pts small'),needle=q('.ax g'),ax=q('.ax'),tr=q('.tr'),touch={tuck:0,open:0,pose:0}
 hud.querySelectorAll('.tch button').forEach(b=>{const a=b.dataset.a;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);touch[a]=1;if(a==='pose')touch.pi=((touch.pi||0)%POSES.length)+1};b.onpointerup=b.onpointercancel=()=>touch[a]=0})
 // ── su yüzeyi, hedef halkası ve sıçrama parçacıkları
 const root=new T.Group();parent.add(root)
 const cv=document.createElement('canvas');cv.width=1024;cv.height=512
 {const x=cv.getContext('2d'),g=x.createRadialGradient(512,256,20,512,256,560);g.addColorStop(0,'#0f86b4');g.addColorStop(.5,'#22a9cf');g.addColorStop(1,'#5fd6e6');x.fillStyle=g;x.fillRect(0,0,1024,512)
  x.lineWidth=2;x.strokeStyle='#ffffff30';for(let i=0;i<=1024;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.stroke()}for(let i=0;i<=512;i+=32){x.beginPath();x.moveTo(0,i);x.lineTo(1024,i);x.stroke()}
  for(const [r,k,w] of [[214,'#fff',12],[142,'#ffd23f',14],[70,'#ff4b3e',18]]){x.strokeStyle=k;x.lineWidth=w;x.beginPath();x.ellipse(512,256,r,r,0,0,TW);x.stroke()}x.fillStyle='#ff4b3e';x.beginPath();x.arc(512,256,22,0,TW);x.fill()}
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const bed=new T.Mesh(new T.PlaneGeometry(M.w,M.d),new T.MeshBasicMaterial({map:tex}));bed.rotation.x=-PI/2;bed.position.set(M.x,M.y-.28,M.z);root.add(bed)
 const rip=document.createElement('canvas');rip.width=rip.height=256;{const x=rip.getContext('2d'),d=x.createImageData(256,256);for(let i=0;i<65536;i++){const u=(i%256)/256*TW,v=(i>>8)/256*TW,a=sin(u*3+2*sin(v*2))+sin(v*4+1.6*sin(u*3))+sin(u*5-v*3),k=max(0,1-abs(a)*1.15)**3;d.data[4*i]=d.data[4*i+1]=d.data[4*i+2]=255;d.data[4*i+3]=26+k*150}x.putImageData(d,0,0)}
 const rt=new T.CanvasTexture(rip);rt.wrapS=rt.wrapT=T.RepeatWrapping;rt.repeat.set(5,2.5)
 const water=new T.Mesh(new T.PlaneGeometry(M.w,M.d),new T.MeshBasicMaterial({map:rt,color:0xd8fbff,transparent:true,opacity:.62,depthWrite:false}));water.rotation.x=-PI/2;water.position.set(M.x,M.y,M.z);water.renderOrder=2;root.add(water)
 for(const p of POOLS.slice(1)){const w=new T.Mesh(new T.PlaneGeometry(p.w,p.d),water.material.clone());w.material.map=rt;w.material.opacity=.5;w.rotation.x=-PI/2;w.position.set(p.x,p.y+.012,p.z);w.renderOrder=2;root.add(w);for(const [rr,c,o] of [[3.6,0xffffff,.55],[2.3,0xffd23f,.7],[1.05,0xff4b3e,.8]]){const m=new T.Mesh(new T.RingGeometry(rr-.16,rr+.16,48),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));m.rotation.x=-PI/2;m.position.set(p.x,p.y+.02,p.z);m.renderOrder=3;root.add(m)}}
 const N=460,drops=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({color:0xeefcff,emissive:0x6fb6c8,emissiveIntensity:.35}),N),D=[],o=new T.Object3D();drops.frustumCulled=false;drops.visible=false;drops.count=N;root.add(drops)
 for(let i=0;i<N;i++)D.push({p:new T.Vector3(),v:new T.Vector3(),s:0,l:0})
 const ringM=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}),rings=[0,1,2].map(i=>{const m=new T.Mesh(new T.RingGeometry(.86,1,48),ringM.clone());m.rotation.x=-PI/2;m.visible=false;m.renderOrder=3;root.add(m);return {m,t:9,d:i*.16}})
 const lines=new T.InstancedMesh(new T.BoxGeometry(.012,1.5,.012),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.26,depthWrite:false}),46),LN=Array.from({length:46},()=>[Math.random()*TW,2.4+Math.random()*6,Math.random()*18]);lines.frustumCulled=false;lines.visible=false;root.add(lines)
 let spl=0;const UP=new T.Vector3(0,1,0),vv=new T.Vector3()
 function splash(k){spl=2.6;drops.visible=true;for(const d of D){const a=Math.random()*TW,r=Math.random(),up=(3+Math.random()*9)*k*(1-r*.55);d.p.set(P.x+cos(a)*r*.5,H.y+.05,P.z+sin(a)*r*.5);d.v.set(cos(a)*(.5+r*4.2)*k,up,sin(a)*(.5+r*4.2)*k);d.s=(.014+Math.random()**2*.05)*(.7+k*.4);d.l=1}
  for(const r of rings){r.t=-r.d;r.k=k;r.m.position.set(P.x,H.y+.03,P.z)}c.splash(k)}
 function fx(dt){
  rt.offset.x+=dt*.013;rt.offset.y+=dt*.021
  if(spl>0){spl-=dt;D.forEach((d,i)=>{d.v.y-=11*dt;d.p.addScaledVector(d.v,dt);if(d.p.y<H.y-.1)d.l=0;o.position.copy(d.p);if(d.l){const v=d.v.length();o.quaternion.setFromUnitVectors(UP,vv.copy(d.v).divideScalar(v||1));o.scale.set(d.s,d.s*(1+v*.28),d.s)}else o.scale.setScalar(0);o.updateMatrix();drops.setMatrixAt(i,o.matrix)});drops.instanceMatrix.needsUpdate=true;if(spl<=0)drops.visible=false}
  for(const r of rings)if(r.t<2.2){r.t+=dt;const u=max(0,r.t);r.m.visible=u>0&&u<2.2;r.m.scale.setScalar(.4+u*3.4*(r.k||1));r.m.material.opacity=max(0,.7*(1-u/2.2))}
  const fast=S.st==='hava'?min(1,max(0,-S.vy-9)/22):0;lines.visible=fast>.02;if(lines.visible){lines.material.opacity=.3*fast;LN.forEach((l,i)=>{const y=((l[2]-S.fall*.9)%18+18)%18-9;o.quaternion.identity();o.position.set(P.x+cos(l[0])*l[1],P.y-y,P.z+sin(l[0])*l[1]);o.scale.set(1,.5+fast*1.6,1);o.updateMatrix();lines.setMatrixAt(i,o.matrix)});lines.instanceMatrix.needsUpdate=true;o.scale.setScalar(1)}
 }
 // ── akış
 const kb=(k,t)=>'<span><kbd>'+k+'</kbd>'+t+'</span>'
 function show(st){S.st=st;S.time=0;S.on=!!st;document.body.classList.toggle('dalis',S.on);hud.className=st==='hava'?'on':'';keysEl.innerHTML=st==='hava'?kb('W S','Takla')+kb('A D','Burgu')+kb('Boşluk','Toparlan')+kb('Shift','Düzleş')+kb('1–5','Poz')+kb('← →','Süzül'):'';keysEl.className=keysEl.innerHTML?'on':'';if(st!=='sonuc')card.className=''}
 function fly(vx,vy,vz){
  S.fall=0;S.f=S.L=S.t=S.wt=S.tuck=S.pose=S.open=0;S.fc=S.tc=0;S.pts=0;S.list=[];S.n={};S.held={};S.ph=0;S.pHold=0;S.vx=vx;S.vy=vy;S.vz=vz;S.ts=1;S.near=false;S.yaw0=c.yaw();tr.innerHTML='';touch.pi=0;show('hava');bank.play('swing2',{vol:.4,rate:.9});scores.stat('atlayis')
  S.top=P.y-H.y
 }
 // havuza varış süresi: hedefe yönelen yatay hız buradan çıkar
 function flight(vy,h){let y=0,v=vy,t=0;while(y>-h&&t<20){v-=(G+v*abs(v)*G/2116)*.01;y+=v*.01;t+=.01}return t}
 // atlayış yönüne en yakın havuz hedef olur; hiçbirine bakmıyorsa serbest düşüş
 function aim(dx,dz,lim=.95){let b=null,bd=lim;for(const p of POOLS){const a=abs(wrap(atan2(p.x-P.x,p.z-P.z)-atan2(dx,dz)));if(a<bd&&hypot(p.x-P.x,p.z-P.z)<44){bd=a;b=p}}return b}
 function launch(vx,vz,vy){const p=aim(vx,vz);S.tgt=p;if(p){H=p;const T0=flight(vy,P.y-H.y);vx=(H.x-P.x)/T0*.98;vz=(H.z-P.z)/T0*.98}fly(vx,vy,vz)}
 function leap(){c.hold();P.set(0,1.17,-10.68);S.dir=0;launch(0,-1,4.2)}
 // terastan koşup korkuluğun üstünden atlayınca başlar
 function over(nx,nz,vx,vz,vy){
  if(S.on||c.busy(true)||P.y<.45)return false
  const out=nz<0&&(nx/8.55)**2+(nz/10.29)**2>=1&&!(nz>-3.2&&nx>7.7&&nx<10.6)||nx>=10.6||nz>23.6&&nx>9.4
  if(!out)return false
  const l=hypot(vx,vz)||1,k=max(2.4,min(l,5.4))/l;if(l<.6)return false
  P.x=nx+vx/l*.62;P.z=nz+vz/l*.62;P.y=max(P.y,1.05);S.dir=atan2(-vx,-vz);launch(vx*k,vz*k,max(vy,3.4));return true
 }
 function pop(t,n){S.pts+=n;const i=S.list.find(q=>q.t===t);if(i){i.n++;i.p+=n}else S.list.push({t,n:1,p:n});const e=document.createElement('div');e.innerHTML='<b>'+t+(i?' ×'+i.n:'')+'</b><span>+'+n+'</span>';tr.prepend(e);while(tr.children.length>4)tr.lastChild.remove();setTimeout(()=>e.remove(),1500);bank.play('ui_select_001',{vol:.3,rate:min(1.8,1+.07*S.list.reduce((a,q)=>a+q.n,0))})}
 const gain=(k,n)=>{const i=S.n[k]=(S.n[k]||0)+1;return round(n*max(.4,.9**(i-1))/5)*5}
 function air(dt0){
  const dt=dt0*S.ts,I=c.input();if(P.y-M.y>16){let b=H,bd=1e9;for(const p of POOLS){const d=hypot(max(0,abs(P.x+S.vx*2-p.x)-p.w/2),max(0,abs(P.z+S.vz*2-p.z)-p.d/2));if(d<bd){bd=d;b=p}}if(!S.tgt||bd<1)H=b}const left=P.y-H.y,inX=I.x,inZ=I.z,poolish=abs(P.x-H.x)<H.w/2+4&&abs(P.z-H.z)<H.d/2+4
  S.ts+=((poolish&&left<15&&S.vy<0?.4:1)-S.ts)*(1-exp(-dt0*14))
  const wantT=(I.tuck||touch.tuck)&&!(I.open||touch.open)?1:0,wantO=I.open||touch.open?1:0,pose=wantT||wantO?0:I.pose||(touch.pose?touch.pi:0)
  S.tuck+=(wantT-S.tuck)*(1-exp(-dt*11));S.open+=(wantO-S.open)*(1-exp(-dt*12))
  // takla: momentum birikir, kütle toplanınca açısal hız artar
  const Iz=1-.58*S.tuck
  if(wantO){const tg=round(S.f/PI)*PI,w=S.L/Iz,acc=max(-30,min(30,(tg-S.f)*70-w*15));S.L=(w+acc*dt)*Iz;const w2=S.wt,t2=round(S.t/PI)*PI;S.wt+=max(-40,min(40,(t2-S.t)*60-w2*14))*dt}
  else{S.L+=inZ*5.4*dt;S.L=max(-4.4,min(4.4,S.L));if(!inZ)S.L*=exp(-dt*(wantT?.12:.9));S.wt+=inX*26*dt;S.wt=max(-9.5,min(9.5,S.wt));if(!inX)S.wt*=exp(-dt*2.6)}
  const df=S.L/Iz*dt;S.f+=df;S.t+=S.wt*dt;S.fc+=df;S.tc+=S.wt*dt;S.tf=(S.tf||0)+abs(df)*(S.tuck>.5?1:0)
  if(abs(S.fc)>=TW){const fw=S.fc>0,tk=S.tf>TW*.5,k=(fw?'Öne ':'Geriye ')+(tk?'takla':'düz takla');S.fc-=TW*Math.sign(S.fc);S.tf=0;pop(k,gain(k,tk?100:170));scores.stat('flip')}
  if(abs(S.tc)>=TW){S.tc-=TW*Math.sign(S.tc);pop('Burgu',gain('burgu',90))}
  if(pose!==S.pose){S.pose=pose;S.pHold=0}
  if(pose){S.pHold+=dt;const k=POSES[pose-1];if(S.pHold>.45&&!S.held[k[0]]){S.held[k[0]]=1;pop(k[1],abs(S.L/Iz)>1.6?130:80)}}
  // öteleme
  S.vy-=(G+S.vy*abs(S.vy)*G/2116)*dt;if(!S.tgt){const k=exp(-dt*.3);S.vx*=k;S.vz*=k}S.vx+=I.sx*5*dt;S.vz+=I.sz*5*dt
  const nx=P.x+S.vx*dt,nz=P.z+S.vz*dt;if(P.y<-1&&nz>-9.6&&abs(nx)<10.8){S.vz=min(0,S.vz)}else{P.x=nx;P.z=nz}
  P.y+=S.vy*dt;S.fall+=-S.vy*dt
  hero.rotation.y=S.dir
  if(P.y<H.y){const inP=abs(P.x-H.x)<H.w/2-.25&&abs(P.z-H.z)<H.d/2-.25;if(inP)return enter()}
  if(P.y<=(P.z<-26||P.x>121?M.g:M.r)+.05){P.y=P.z<-26?M.g:M.r;return crash()}
 }
 function crash(){S.ts=1;S.f=S.t=0;S.tuck=0;S.pose=0;show('yer');bank.play('impact_soft_heavy',{vol:1});c.shake(1.4);c.die();S.time=0}
 function enter(){
  const e=min(abs(wrap(S.f)),abs(wrap(S.f-PI))),head=abs(wrap(S.f-PI))<abs(wrap(S.f)),ball=S.tuck>.6,d=hypot(P.x-H.x,P.z-H.z),kinds=S.list.length
  const E=ball?['Gülle',1,.9]:e<.2?['Kusursuz giriş',1.6,.55]:e<.42?['Temiz giriş',1.25,.75]:e<.85?['Dağınık giriş',.8,1.05]:['Karın üstü',.4,1.35]
  const base=S.pts,items=S.list.map(q=>[q.t+(q.n>1?' ×'+q.n:''),q.p]);let pts=base
  if(kinds>1){const v=round(base*.12*(kinds-1)/5)*5;pts+=v;items.push(['Çeşitlilik · '+kinds+' hareket',v])}
  if(ball){pts+=60;items.push(['Gülle',60])}else if(head&&e<.42){pts+=90;items.push(['Balıklama',90])}else if(e<.42){pts+=30;items.push(['Ayaküstü',30])}
  const hit=d<5.35?round(120*(1-d/5.6)/5)*5:0;if(hit){pts+=hit;items.push(['Hedef · '+d.toFixed(1).replace('.',',')+' m',hit])}
  const total=round(pts*E[1]/5)*5,j=min(10,1.2+total/170+(e<.2&&!ball?.8:0)),J=[0,1,2,3,4].map(()=>max(0,min(10,round((j+(Math.random()-.5)*1.1)*2)/2)))
  splash(E[2]+(ball?.45:0));c.shake(ball||e>.85?.9:.5);if(e>.85&&!ball)c.hurt(28)
  const res=scores.submit('atlayis',total)
  S.res={total,items,E,J,res};S.enterV=S.vy;S.ts=1;S.f0=wrap(S.f);show('su')
  bank.play(e<.42||ball?'jingles_NES04':'swing2',{vol:.3,jitter:0});c.done(total,E[0])
 }
 const num=v=>String(v).replace('.',',')
 function result(){
  const r=S.res;show('sonuc')
  card.innerHTML='<small>Yüksek atlama · '+round(S.top)+' m</small><h3>'+r.E[0]+'</h3><div class="tot"><b>'+r.total+'</b><span>puan'+(r.res?.rec?' · <em>rekor</em>':'')+'</span></div><div class="jr">'+r.J.map(v=>'<i>'+num(v)+'</i>').join('')+'</div><ul>'+(r.items.length?r.items.map(([a,b])=>'<li><span>'+a+'</span><b>+'+b+'</b></li>').join(''):'<li><span>Havada hareket yok</span><b>0</b></li>')+'<li class="k"><span>'+r.E[0]+'</span><b>×'+num(r.E[1])+'</b></li></ul><div class="bt"><button data-a="t"><kbd>Boşluk</kbd>Bir daha</button><button data-a="e"><kbd>E</kbd>Terasa dön</button></div>'
  card.className='on';card.querySelector('[data-a=t]').onclick=()=>back(true);card.querySelector('[data-a=e]').onclick=()=>back(false)
 }
 let busy=0
 function back(again){if(busy)return;busy=1;fade.className='on';setTimeout(()=>{fade.className='';busy=0;if(!S.on)return;show('');c.warp(0,-7.6,0);if(again)leap()},380)}
 function step(dt){
  S.time+=dt;const t=S.time
  if(S.st==='hava'){air(dt);c.still(true,S.vy)}
  else if(S.st==='su'){S.vy+=(-S.vy*7+3)*dt;P.y=max(H.y-1.45,P.y+S.vy*dt*.35);P.x+=S.vx*dt*.4;P.z+=S.vz*dt*.4;S.f=S.f*exp(-dt*3);S.tuck*=exp(-dt*4);c.still(false);if(t>1){S.f=S.t=0;result()}}
  else if(S.st==='sonuc'){P.y+=(H.y-.18+sin(t*2.2)*.04-P.y)*(1-exp(-dt*2.2));c.still(false);c.fight.swim=1;if(t>25)back(false)}
  else if(S.st==='yer')c.still(false)
 }
 function key(e,dn){
  if(!S.on)return false
  const k=e.code;if(k==='Escape'||k==='F1')return false
  if(!dn)return false
  if(e.repeat)return true
  e.preventDefault()
  if(S.st==='sonuc'){if(k==='Space'||k==='Enter')back(true);else if(k==='KeyE')back(false)}
  c.press(k);return true
 }
 const at=new T.Vector3(),cp=new T.Vector3();let csm=0
 function cam(C,dt,yaw,pitch){
  if(!S.on)return false
  hero.visible=true;const a=yaw-S.yaw0
  if(S.st==='hava'){const left=P.y-H.y,b=S.dir-1.15+a,k=min(1,max(-S.vy,0)/34);if(left<11&&abs(P.x-H.x)<H.w/2+1&&abs(P.z-H.z)<H.d/2+1){if(!S.near){S.near=true;csm=1}cp.set(P.x+6.2,H.y+2.1,min(P.z+2.6,H.z+H.d/2-.4));at.set(P.x,P.y+.9-min(1.6,left*.25),P.z);C.fov=min(74,2*Math.atan(3.1/cp.distanceTo(at))*180/PI)}
   else{const R=3.5+k*.4,u=min(1,S.time/.7);cp.set(P.x+sin(b)*R,P.y+2.6+u*1.5+k*.5+max(-1.6,min(1.4,(pitch-.16)*2.4)),P.z+cos(b)*R);if(P.y<0&&abs(cp.x)<12&&cp.z>-9.9)cp.z=-9.9;at.set(P.x,P.y+.4-u*2.5,P.z);C.fov=68+k*10}}
  else if(S.st==='yer'){const r=S.time*.25;cp.set(P.x+sin(r)*3.6-0,P.y+4.6,P.z-3.4);at.set(P.x,P.y+.3,P.z);C.fov=58}
  else{const r=-.75+a+(S.st==='sonuc'?sin(S.time*.2)*.1:0);cp.set(P.x+cos(r)*5.2,H.y+1.55,P.z-sin(r)*-4.2-1.2);cp.z=min(H.z+H.d/2-.3,cp.z);at.set(P.x,H.y+.35,P.z);C.fov=56}
  if(csm){C.position.copy(cp);csm=0}else C.position.lerp(cp,1-exp(-dt*(S.st==='hava'?26:9)))
  if(S.st==='hava')C.position.y=S.near?cp.y:C.position.y+(cp.y-C.position.y)*.85
  C.lookAt(at);C.updateProjectionMatrix();return true
 }
 function paint(){
  if(S.st!=='hava')return
  const left=max(0,P.y-H.y);alt.style.transform='scaleY('+min(1,left/max(1,S.top))+')';altB.textContent=round(left)+' m';ptsB.textContent=S.pts;ptsS.textContent=S.list.length>1?S.list.length+' farklı hareket':''
  needle.setAttribute('transform','rotate('+(S.f*180/PI).toFixed(1)+')');const e=min(abs(wrap(S.f)),abs(wrap(S.f-PI)));ax.classList.toggle('ok',e<.2);ax.classList.toggle('no',e>.85)
 }
 function update(dt,vis){root.visible=vis;if(vis)fx(dt);paint()}
 function off(){if(S.on){show('');fade.className='';busy=0}S.f=S.t=0;S.tuck=S.pose=0}
 const pose=()=>!S.on||S.st==='yer'?null:{f:S.st==='hava'||S.st==='su'?S.f:0,t:S.st==='hava'?S.t:0,k:S.tuck,p:S.pose,o:S.open,st:S.st==='hava'?2:3}
 const go=()=>{if(S.on||c.busy())return;fade.className='on';setTimeout(()=>{fade.className='';if(!S.on&&!c.busy(true))leap()},300)}
 const tap=()=>{if(S.st==='sonuc')back(true)}
 return {S,tap,go,over,step,key,cam,update,off,pose,leap,get on(){return S.on},get air(){return S.st==='hava'},wind:()=>S.st==='hava'?min(.9,max(0,-S.vy)/40):0,pools:POOLS}
}

