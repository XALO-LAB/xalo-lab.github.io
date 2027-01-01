
import {makeBasketYer} from './basketyer.js'
import * as T from './three.js'
import {loadModel} from './assets.js'
import {mergeGeometries} from './BufferGeometryUtils.js'
// Teras atari köşesi: Dart (sarhoşken nişangâh titrer) ve Basket (güç ölçer + gerçek top fiziği, çember/pano sekmesi)
const {sin,cos,atan2,hypot,PI:pi,random:rnd,min,max,sqrt,abs}=Math
const G=17.5
export function makeArcade({chaos,skill,notify,reward,getDrunk,getHigh,getP,face,icon,mods={},bank,ballModel,score=()=>{},who=()=>'Misafir',env=()=>{}}){
 const MOD=k=>mods[k]?mods[k]():1
 const root=new T.Group();root.name='arcade';const rootG=new T.Group();rootG.name='arcade-gonen';rootG.visible=false;const hoops={},chests={};let gBuilt=false,inG=false
 const {spot,tb,M}=chaos
 let built=false,dart=null,hoop=null,session=null,chest=null
 const cx=(tb[0]+tb[1])/2,cz=(tb[2]+tb[3])/2
 function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const OKLAR=['kirmizi','mavi','sari','yesil'],okM={}
 const ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
 const std=o=>new T.MeshStandardMaterial({roughness:.6,...o})
 const basketTex=canvasTex(256,128,(g,w,h)=>{g.fillStyle='#e0661f';g.fillRect(0,0,w,h);g.strokeStyle='#2a140a';g.lineWidth=3;g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.moveTo(w/4,0);g.lineTo(w/4,h);g.moveTo(w*3/4,0);g.lineTo(w*3/4,h);g.stroke();for(let i=0;i<1500;i++){g.fillStyle='rgba(0,0,0,'+rnd()*.15+')';g.fillRect(rnd()*w,rnd()*h,1,1)}})
 const ballMat=std({map:basketTex,roughness:.7})
 function build(scene){
  if(built||!chaos.terrace.length)return;built=true;scene.add(root)
  // ── Dart: sehpalı tahta
  {const x=8.86,z=2.86,g=new T.Group();g.position.set(x,0,z)
   const ang=-pi/2;g.rotation.y=ang
   const raf=[],yuz=new T.Mesh(new T.CircleGeometry(.2301,72),std({roughness:.8}));yuz.position.set(0,1.73,.012);yuz.visible=false;yuz.receiveShadow=true
   new T.TextureLoader().load('assets/saha/dart-yuz.webp',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;yuz.material.map=t;yuz.material.needsUpdate=true;yuz.visible=true})
   Promise.all([loadModel('saha/dart_kose'),loadModel('saha/dartlar')]).then(([k,o])=>{const parlat=q=>q.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;Object.assign(m.material,{roughness:.55,metalness:0,envMapIntensity:.8});if(m.material.map)m.material.map.anisotropy=8}})
    if(k){parlat(k.scene);k.scene.position.set(0,1.73,0);g.add(k.scene)}
    if(o){parlat(o.scene);for(const n of OKLAR){const m=o.scene.getObjectByName('dart_'+n);if(m){m.position.set(0,0,0);okM[n]=m}}[-.16,-.11,-.06].forEach(x=>{const m=okM.kirmizi.clone();m.position.set(x,1.73-.374,.05);m.rotation.y=1.2;g.add(m);raf.push(m)})}})
   const mat=new T.Mesh(new T.BoxGeometry(.5,.01,.05),std({color:'#f0c84a'}));
   g.add(yuz);{const tup=new T.Mesh(new T.CylinderGeometry(.013,.013,.54,14).rotateZ(pi/2),new T.MeshBasicMaterial({color:'#fff1d0',toneMapped:false}));tup.position.set(0,1.73+.394,.135)
    const c=document.createElement('canvas');c.width=128;c.height=128;const q=c.getContext('2d'),k=q.createRadialGradient(64,20,4,64,20,104);k.addColorStop(0,'rgba(255,226,170,.75)');k.addColorStop(.45,'rgba(255,214,150,.26)');k.addColorStop(1,'rgba(255,210,140,0)');q.fillStyle=k;q.fillRect(0,0,128,128)
    const pr=new T.Mesh(new T.PlaneGeometry(.74,.84),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false}));pr.position.set(0,1.73,.0135);pr.renderOrder=1;g.add(tup,pr)}
   const isik=new T.PointLight('#ffe2b0',0,2.2,2);isik.position.set(0,2.2,.28);g.add(isik);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
   root.add(g)
   const fwd=new T.Vector3(sin(ang),0,cos(ang))
   chaos.targets.push({env:'k',x:x+fwd.x*.03,y:1.73,z:z+fwd.z*.03,r:.23,on(b,v,p){const d=hypot(p.y-1.73,(p.x-x)*fwd.z-(p.z-z)*fwd.x),s=d<.045?50:d<.09?25:d<.17?10:5;chaos.floatText('+'+s,x,2.15,z,s>=25);bank?.play('impact_wood_medium',{vol:.5,rate:1.3});chaos.event(s===50?'bull':'propShot',s,p)}})
   const line=new T.Vector3(x,0,z).addScaledVector(fwd,2.37);mat.position.copy(line);mat.position.y=.006;mat.rotation.y=ang;root.add(mat)
   dart={g,center:new T.Vector3(x,1.73,z).addScaledVector(fwd,.03),fwd,right:new T.Vector3(cos(ang),0,-sin(ang)),line,stuck:[],raf,isik,yer:g,kam:0}
  }
  {const [x,z]=spot(tb[0]+1.15,tb[3]-.75,.55);chests.k=makeChest(root,x,z,atan2(cx-x,cz-z))}
  hoops.k=makeHoop(root,{x:-.95,wall:-.06,s:-1,L3:5.2,arc:(u,v)=>{try{return u<3.3&&chaos.terrace.some(([a,b])=>hypot(a-u,b-v)<.42)}catch{return false}}});select()
  spawnBalls();chaos.onReset=spawnBalls
 }
 // Gönen: park yerindeki direkli pota ve bahçedeki sandık. Dünya konumu
 function buildGarden(scene,o){if(gBuilt)return;gBuilt=true;scene.add(rootG);hoops.g=makeHoop(rootG,{...o.hoop,s:1,L3:5.8,pole:true,arc:(u,v)=>u>o.court[0]+.1&&u<o.court[1]-.1&&v<o.court[3]-.1});chests.g=makeChest(rootG,o.chest[0],o.chest[1],o.chest[2]||0);select()}
 const select=()=>{hoop=hoops[inG?'g':'k']||null;chest=chests[inG?'g':'k']||null}
  // ── Oyuncak sandığı: altın işlemeli sandık (Poly Haven), içinden ışık ve parıltı taşar
 function makeChest(root,x,z,ry){let chest;const g=new T.Group();g.position.set(x,0,z);g.rotation.y=ry;root.add(g)
   const glowT=canvasTex(128,128,(c)=>{const q=c.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(255,236,170,1)');q.addColorStop(.35,'rgba(255,196,80,.5)');q.addColorStop(1,'rgba(255,160,40,0)');c.fillStyle=q;c.fillRect(0,0,128,128)})
   const add=o=>({map:glowT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,...o}),inside=new T.Mesh(new T.PlaneGeometry(.86,.44),new T.MeshBasicMaterial(add({color:'#ffd36a'})));inside.rotation.x=-pi/2;inside.position.y=.36
   const halo=new T.Sprite(new T.SpriteMaterial(add({color:'#ffc24a',opacity:.0})));halo.scale.set(1.9,1.3,1);halo.position.y=.62;const floor=new T.Mesh(new T.PlaneGeometry(2.1,1.7),new T.MeshBasicMaterial(add({color:'#ffb84a',opacity:.22})));floor.rotation.x=-pi/2;floor.position.y=.012
   const toys=new T.Group();toys.position.y=.33;['#ff3d5a','#3fd4ff','#d4ff1e','#b06bff','#ff9f1c','#ffffff'].forEach((c,i)=>{const m=new T.Mesh(i%2?new T.SphereGeometry(.07,24,16):new T.IcosahedronGeometry(.075,0),new T.MeshPhysicalMaterial({color:c,roughness:.08,metalness:.2,clearcoat:1,emissive:c,emissiveIntensity:.25}));m.position.set((i-2.5)*.135,(i%3)*.02,(i%2-.5)*.17);m.rotation.set(i,i*2,0);toys.add(m)})
   g.add(inside,halo,floor,toys);chest={x,z,g,lid:null,toys:toys.children,inside,halo,floor,open:0,target:0,t:0}
   loadModel('Chest').then(m=>{if(!m)return;m.scene.scale.setScalar(.98);m.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.envMapIntensity=1.5}if(/lid/.test(o.name)&&!chest.lid)chest.lid=o});const lock=m.scene.getObjectByName('treasure_chest_lock');if(lock&&chest.lid)chest.lid.attach(lock);g.add(m.scene);env(m.scene)})
  return chest}
  // ── Basket potası: duvar konsolu, panya, yaylı çember, örgü file
 function makeHoop(root,{x,wall,s:D,L3,pole=false,arc}){let hoop;const H=2.72,RR=.225,F=.66,g=new T.Group();g.position.set(x,0,wall);g.rotation.y=D<0?pi:0;root.add(g)
   const steel=std({color:'#2b2e34',metalness:.75,roughness:.38}),orange=std({color:'#f04e12',metalness:.35,roughness:.36}),bar=(a,b,r,m=steel)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),o=new T.Mesh(new T.CylinderGeometry(r,r,p.distanceTo(q),12),m);o.position.copy(p).lerp(q,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize());g.add(o);return o}
   const BW=1.5,BH=.95,cy=H+.345
   const tex=canvasTex(1200,760,(c,w,h)=>{c.fillStyle='#f3f5f6';c.fillRect(0,0,w,h);const q=c.createLinearGradient(0,0,w,h);q.addColorStop(0,'rgba(190,205,216,.5)');q.addColorStop(.5,'rgba(255,255,255,0)');q.addColorStop(1,'rgba(170,186,198,.5)');c.fillStyle=q;c.fillRect(0,0,w,h);c.strokeStyle='#14161a';c.lineWidth=22;c.strokeRect(22,22,w-44,h-44)
    const px=w/BW,sw=.59*px,shh=.45*px,by=h-(H-(cy-BH/2))*px;c.strokeStyle='#e8431a';c.lineWidth=20;c.strokeRect(w/2-sw/2,by-shh,sw,shh);c.fillStyle='#14161a';c.textAlign='center';c.font='900 74px Outfit, Arial Black';c.fillText(pole?'GÖNEN':'KARTAL',w*.17,h*.24);c.font='900 118px Outfit, Arial Black';c.fillStyle='#e8431a';c.fillText(pole?'10':'34',w*.85,h*.27)})
   const side=std({color:'#e4e7e9',roughness:.5}),front=new T.MeshPhysicalMaterial({map:tex,roughness:.18,clearcoat:.8,clearcoatRoughness:.1}),board=new T.Mesh(new T.BoxGeometry(BW,BH,.035),[side,side,side,side,front,side]);board.position.set(0,cy,F);const pad=new T.Mesh(new T.BoxGeometry(BW+.03,.055,.06),std({color:'#e8431a',roughness:.7}));pad.position.set(0,cy-BH/2,F);g.add(board,pad)
   for(const s of [-1,1]){const pl=new T.Mesh(new T.BoxGeometry(pole?.46:.12,.34,.02),steel);pl.position.set(s*.42,cy,.01);g.add(pl);bar([s*.42,cy+.13,0],[s*.42,cy+.13,F-.02],.021);bar([s*.42,cy-.13,0],[s*.42,cy-.13,F-.02],.021);bar([s*.42,cy+.13,.02],[s*.42,cy-.13,F-.03],.014)}bar([-.42,cy+.13,F-.03],[.42,cy+.13,F-.03],.018);bar([-.42,cy-.13,F-.03],[.42,cy-.13,F-.03],.018)
   if(pole){bar([0,0,-.06],[0,cy+.3,-.06],.075);const ft=new T.Mesh(new T.CylinderGeometry(.2,.2,.03,20),steel);ft.position.set(0,.055,-.06);const wrap=new T.Mesh(new T.CylinderGeometry(.13,.13,1.5,20),std({color:'#1f4fa8',roughness:.8}));wrap.position.set(0,.85,-.06);g.add(ft,wrap)}
   const zR=F+.0175+.15+RR,rimG=new T.Group();rimG.position.set(0,H,F+.02);g.add(rimG);const rim=new T.Mesh(new T.TorusGeometry(RR,.0105,14,64),orange);rim.rotation.x=pi/2;rim.position.z=zR-F-.02;const br=new T.Mesh(new T.BoxGeometry(.18,.014,.16),orange);br.position.set(0,0,.075);const plate=new T.Mesh(new T.BoxGeometry(.2,.17,.018),orange);plate.position.set(0,-.045,.006);const sp=new T.Mesh(new T.CylinderGeometry(.018,.018,.13,10),steel);sp.rotation.x=pi/2.6;sp.position.set(0,-.05,.07);rimG.add(rim,br,plate,sp)
   const N=12,M=6,NH=.42,node=(i,j)=>{const k=j/M,a=(i+(j%2)*.5)/N*pi*2,r=RR-.004-(RR-.115)*Math.pow(k,.62);return new T.Vector3(cos(a)*r,-NH*k,sin(a)*r)},L=[],seg=(p,q)=>{const c=new T.CylinderGeometry(.0034,.0034,p.distanceTo(q),5,1,true),m4=new T.Matrix4().compose(p.clone().lerp(q,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),q.clone().sub(p).normalize()),new T.Vector3(1,1,1));c.applyMatrix4(m4);L.push(c)}
   for(let j=0;j<M;j++)for(let i=0;i<N;i++){seg(node(i,j),node(i,j+1));seg(node(i,j),node(j%2?i+1:i-1,j+1))}
   const fU={top:{value:new T.Vector4(0,9,0,0)},sal:{value:new T.Vector3()}},fM=std({color:'#f7f5ee',roughness:.9})
   // file topun çevresinde açılır, top çıkınca uçları yukarı savrulur, yandan değince sallanır
   fM.onBeforeCompile=e=>{Object.assign(e.uniforms,fU);e.vertexShader=e.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 top;uniform vec3 sal;').replace('#include <begin_vertex>',`vec3 transformed=position;float fk=clamp(-position.y/${NH.toFixed(2)},0.,1.);float fy=position.y-top.y;float fr=sqrt(max(0.,top.w*top.w-fy*fy));vec2 fd=transformed.xz-top.xz;float fl=max(length(fd),.0001);if(fr>fl)transformed.xz=mix(transformed.xz,top.xz+fd/fl*fr,smoothstep(0.,.1,fk));transformed.y+=(max(sal.z,0.)*.22+min(sal.z,0.)*.07)*fk*fk;transformed.xz*=1.-abs(sal.z)*fk*.25;transformed.xz+=sal.xy*fk*fk*.2;`)}
   const net=new T.Mesh(mergeGeometries(L),fM);net.frustumCulled=false;net.position.set(0,-.012,zR-F-.02);rimG.add(net);for(let i=0;i<N;i++){const p=node(i,0),h=new T.Mesh(new T.TorusGeometry(.012,.003,6,12),orange);h.position.set(p.x,-.012,p.z+zR-F-.02);rimG.add(h)}
   g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});env(g)
   const fwd=new T.Vector3(0,0,D),right=new T.Vector3(D,0,0),rimC=new T.Vector3(x,H,wall+D*zR),fy=pole?.05:.009
   const halka={c:rimC,R:RR,r:.0105,ag:NH,kol:[-D*(RR+.15),-D*RR],onHit:(b,v)=>{hoop.vib=min(1,hoop.vib+v*.12)}};chaos.rings.push(halka);chaos.planes.push({p:new T.Vector3(x,cy,wall+D*(F+.0175)),n:fwd.clone(),u:right.clone(),w:BW/2,h:BH/2,e:.62})
   // saha çizgileri: üç sayı yayı ve atış çizgisi
   const paint=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),arcs=[];for(let i=0;i<72;i++){const a0=i/72*pi,a1=(i+1)/72*pi,am=(a0+a1)/2,px=rimC.x+cos(am)*L3,pz=rimC.z+D*sin(am)*L3;if(!arc(px,pz))continue;const q=new T.RingGeometry(L3-.028,L3+.028,1,1,a0,a1-a0);arcs.push(q)}
   if(arcs.length&&!pole){const A=new T.Mesh(mergeGeometries(arcs),paint);A.rotation.x=-pi/2;if(D>0)A.rotation.z=pi;A.position.set(rimC.x,fy,rimC.z);root.add(A)}
   let shot=new T.Vector3(rimC.x,0,rimC.z+D*3.6);if(!pole){const [sx,sz]=spot(shot.x,shot.z,.4);shot.set(sx,0,sz)}if(!pole)for(const [w,d,px,pz] of [[1.8,.055,0,-3.6],[.055,2.9,-.9,-2.15],[.055,2.9,.9,-2.15]]){const q=new T.Mesh(new T.PlaneGeometry(w,d),paint);q.rotation.x=-pi/2;q.position.set(rimC.x+px,fy,rimC.z-D*pz);root.add(q)}
   // süre bitiyor: panyanın kırmızı kenarı
   const kenar=new T.Group(),kM=new T.MeshBasicMaterial({color:'#ff2030',toneMapped:false});for(const [w,h,px,py] of [[BW+.06,.035,0,BH/2],[BW+.06,.035,0,-BH/2],[.035,BH,BW/2+.012,0],[.035,BH,-BW/2-.012,0]]){const q=new T.Mesh(new T.BoxGeometry(w,h,.05),kM);q.position.set(px,cy+py,F);kenar.add(q)}kenar.visible=false;g.add(kenar)
   hoop={g,kenar,yer:pole?makeBasketYer(root,rimC,L3,fy):null,rimC,fwd,right,shot,net,halka,fU,cik:0,swx:0,swz:0,svx:0,svz:0,rimG,netY:0,vib:0,vt:0,board:{x,y:cy,z:wall+D*(F+.0175),w:BW/2,h:BH/2},three:L3,R:RR,s:D}
   return hoop
  }
 const ballMesh=()=>{const g=new T.Group(),q=new T.Group();q.position.y=-.12;g.add(q);if(ballModel)ballModel(q);else q.add(new T.Mesh(new T.SphereGeometry(.12,28,18),ballMat));g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
 const ballBody=(m,o={})=>{const b=chaos.body(m,{r:.12,mass:.6,bounce:.74,friction:.55,kind:'bball',...o});b.pickup='basketbol';b.onHit=(b,w,v)=>{if(v>.7)chaos.clack(v,'basket')};b.onRim=(b,v)=>bank?.play('rim',{vol:min(.9,.15+v*.09)});b.onBoard=(b,v)=>bank?.play('board',{vol:min(.9,.12+v*.08)});b.onLost=()=>setTimeout(replaceBall,1500);return b}
 function spawnBalls(){for(let i=0;i<3;i++){const [bx,bz]=spot(hoop.rimC.x+(i-1)*.55,hoop.rimC.z-1.5,.2),m=ballMesh();m.position.set(bx,.12,bz);ballBody(m)}}
 function spawnG(){const h=hoops.g;if(!h||!inG||chaos.bodies.some(b=>b.kind==='bball'))return;for(let i=0;i<3;i++){const m=ballMesh();m.position.set(h.rimC.x+(i-1)*.6,.17,h.rimC.z+1.7);ballBody(m)}}
 // aşağı düşen topun yerine yenisi gelir
 function replaceBall(){if(!hoop||chaos.bodies.filter(b=>b.kind==='bball').length>2)return;const [x,z]=inG?[hoop.rimC.x,hoop.rimC.z+1.6]:spot(hoop.rimC.x,hoop.rimC.z-1.6,.2),m=ballMesh();m.position.set(x,2.2,z);ballBody(m,{sleep:false})}
 // ── Dart oturumu
 function dartSession(){
  const P=getP(),round={type:'dart',n:0,total:0,list:[]};session=round
  P.x=dart.line.x;P.z=dart.line.z;face(dart.center.x,dart.center.z)
  temizle(null);for(const m of dart.raf)m.visible=true;notify('Dart · 3 atış',1600)
  next()
  function next(){
   if(session!==round)return
   if(round.n>=3)return done()
   const wob=(.82+(min(1.2,getDrunk())*.8+min(1.4,getHigh())*.4)*MOD('drunkAim'))*MOD('wobble')
   skill.start({type:'aim',title:'Dart '+(round.n+1)+'/3',wobble:wob,dur:13,hint:'Fareyle nişan al · Shift: nefesini tut · basılı tut, güç yeşildeyken bırak',dots:[0,1,2].map(i=>'<i class="'+(i<round.n?'on':i===round.n?'now':'')+'"></i>').join('')},r=>{
    if(session!==round)return
    round.n++
    if(r.ok){round.total+=r.score;round.list.push(r.score);if(round.el)round.el.n++;fly(r.x,r.y,r.score);dartYay?.([r.x,r.y,r.score,round.n])
     if(r.score===50){chaos.event('bull',120);if(getDrunk()>.5)chaos.event('drunkBull',200)}
     else chaos.event('dart',r.score)}
    if(!r.ok)dart.kam=0;setTimeout(next,r.ok?1500:750)
   })
  }
  function done(){
   session=null
   const t=round.total;score('dart',t,t)
   notify('Dart bitti · '+t+' puan'+(t>=80?' · Usta!':t>=45?' · Fena değil':' · Kolları sallarken atma'),2200)
   reward?.(Math.round(t/6));if(t>=100)chaos.event('dartPro',150)
   setTimeout(()=>{if(!session){temizle(null);for(const m of dart.raf)m.visible=true}},7000)
  }
 }
 // herkesin oku kendi renginde: ben kırmızı, öbürleri geliş sırasına göre
 const renkler=new Map(),okRenk=kim=>{if(!kim)return 'kirmizi';if(!renkler.has(kim))renkler.set(kim,OKLAR[1+renkler.size%3]);return renkler.get(kim)}
 function temizle(kim){for(const d of dart.stuck.filter(d=>d.userData.kim===kim))root.remove(d);dart.stuck=dart.stuck.filter(d=>d.userData.kim!==kim)}
 // vurulan bölme yarım saniye parlar
 function parla(x,y,score){if(!score)return;const r=hypot(x,y)*98,H=.1735/98;let g;if(r<=9.4)g=new T.RingGeometry(r<=3.9?0:3.9*H,(r<=3.9?3.9:9.4)*H,40);else{const w=pi/10,i=Math.round(Math.atan2(x,-y)/w),[a,b]=r>=93.6?[93.6,98]:r>=61.7?[61.7,93.6]:r>=56.9?[56.9,61.7]:[9.4,56.9];g=new T.RingGeometry(a*H,b*H,14,1,pi/2-i*w-w/2,w)}
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color:score>=50?'#fff3b0':'#d4ff1e',transparent:true,opacity:.95,depthWrite:false,toneMapped:false}));m.position.set(0,1.73,.0155);dart.yer.add(m);const t0=performance.now(),f=()=>{const k=(performance.now()-t0)/650;if(k>=1){dart.yer.remove(m);g.dispose();m.material.dispose();return}m.material.opacity=.95*(1-k)*(.65+.35*cos(k*pi*6));requestAnimationFrame(f)};f()}
 function puan(x,y,score,to,ben){const r=hypot(x,y)*98,n=r>=93.6&&r<=98?2:r>=56.9&&r<=61.7?3:1;if(!score)return chaos.floatText('Iska',to.x,to.y+.2,to.z);if(n===1)return chaos.floatText('+'+score,to.x,to.y+.16,to.z,score>=25);chaos.floatText(score/n+' × '+n,to.x,to.y+.16,to.z);setTimeout(()=>chaos.floatText('+'+score,to.x,to.y+.2,to.z,true),420)}
 // saplanan ok ucundan titrer, sonra hafifçe sarkmış durur
 function titre(d){const q=d.quaternion.clone(),uc=new T.Vector3(0,0,-.085),yer=d.localToWorld(uc.clone()),y=new T.Quaternion(),X=new T.Vector3(1,0,0),t0=performance.now(),sark=.05+rnd()*.12;const f=()=>{const t=(performance.now()-t0)/1000;d.quaternion.copy(q).multiply(y.setFromAxisAngle(X,-sark*min(1,t*6)+sin(t*95)*.13*Math.exp(-t*9)));d.position.copy(yer).sub(uc.set(0,0,-.085).applyQuaternion(d.quaternion));if(t<.7&&d.parent)requestAnimationFrame(f)};f()}
 function fly(x,y,score,kim=null,bas){
  const P=bas||getP(),from=new T.Vector3(P.x,1.55,P.z),to=dart.center.clone().addScaledVector(dart.right,x*.1735).add(new T.Vector3(0,-y*.1735,0)).addScaledVector(dart.fwd,.075)
  const m=okM[okRenk(kim)];if(!m)return;const d=m.clone();d.userData.kim=kim;d.position.copy(from);root.add(d);d.lookAt(to);d.rotateY(pi)
  if(!kim){const q=dart.raf.find(m=>m.visible);if(q)q.visible=false;dart.kam=1;dart.kamT=0}
  const t0=performance.now(),dur=260
  const tick=()=>{const k=min(1,(performance.now()-t0)/dur);d.position.lerpVectors(from,to,k);d.position.y+=sin(k*pi)*.12;if(k<1)requestAnimationFrame(tick);else{d.lookAt(to.clone().addScaledVector(dart.fwd,-1));d.rotateY(pi);dart.stuck.push(d);titre(d);bank?.play('ollie1',{vol:.5,rate:1.5});parla(x,y,score);puan(x,y,score,to)
   if(score===50){const t1=performance.now(),f=()=>{const u=(performance.now()-t1)/700;dart.isik.intensity=u<1?(sin(u*pi*4)>0?4:0):0;if(u<1)requestAnimationFrame(f)};f();for(let i=0;i<24;i++){const a=i/24*pi*2;chaos.sparks.emit(dart.center.x+dart.fwd.x*.05+dart.right.x*cos(a)*.26,1.73+sin(a)*.26,dart.center.z+dart.fwd.z*.05+dart.right.z*cos(a)*.26,dart.fwd.x*.6+dart.right.x*cos(a),sin(a),dart.fwd.z*.6+dart.right.z*cos(a),{color:'#ffd86a',s:.02,life:.5,g:1,d:2})}}}}
  chaos.swish();tick()
 }
 // odadakilerin okları: [x,y,puan,kaçıncı]
 let dartYay=null
 function dartGelen(d,from,p){if(!dart||!Array.isArray(d)||d.length!==4||!d.every(Number.isFinite)||abs(d[0])>3||abs(d[1])>3)return;if(d[3]===1)temizle(from);if(dart.stuck.filter(q=>q.userData.kim===from).length>2)return;fly(d[0],d[1],d[2],from,p||dart.line);clearTimeout(renkler.sil?.[from]);(renkler.sil||={})[from]=setTimeout(()=>temizle(from),12000)}
 // ok çıkınca kamera tahtaya yaklaşır, nereye saplandığını gösterir
 const kB=new T.Vector3(),kH=new T.Vector3()
 function kamera(cam,dt){if(!dart?.kam||inG)return false;dart.kamT+=dt;if(dart.kamT>1.25||dart.kamT>.4&&!session&&dart.kamT>1.1){dart.kam=0;return false}
  const k=min(1,dart.kamT/.26),e=k*k*(3-2*k);kH.copy(dart.center).addScaledVector(dart.fwd,1.75-.45*e);kH.y=1.72;cam.position.copy(kH);cam.lookAt(kB.copy(dart.center));cam.fov=50-24*e;cam.updateProjectionMatrix();return true}
 // ── atış: elden çıkan top gerçek fizikle uçar; çemberin içinden aşağı geçerse sayı
 let streak=0
 const falso=v=>{const h=hypot(v.x,v.z)||1;return new T.Vector3(-v.z/h*15,0,v.x/h*15)} // atışın geri dönüşü: panyadan aşağı, çemberden yumuşak seker
 function goal(pts,label){
  streak++;const total=score('basket',streak,pts);hoop.netY=1;bank?.play('net',{vol:.8});scorePop(who(),'+'+pts+(streak>1?'  ·  '+streak+' seri':''),label);chaos.event('swish',pts===3?160:90,hoop.rimC);if(pts===3)hoop.onThree?.();if(pts===3)chaos.event('three',mods.three?.()?100:0);if(streak>=5&&streak%5===0){bank?.play('crowd',{vol:.6});chaos.event('fivefive',300)}
 }
 const pop=document.createElement('div');pop.id='scorePop';pop.hidden=true;document.body.append(pop);let popT=0
 function scorePop(name,line,label=''){pop.innerHTML='<b></b><span></span>';pop.firstChild.textContent=name;pop.lastChild.textContent=(label?label+'  ':'')+line;pop.hidden=false;pop.classList.remove('go');void pop.offsetWidth;pop.classList.add('go');clearTimeout(popT);popT=setTimeout(()=>pop.hidden=true,2300)}
 // topun potadan geçişi. who: atanın ayak konumu (2 mi 3 mü buna göre)
 function track(b,from,who,how=''){
  if(!hoop)return;const o=who||from,k=b.trk||{};Object.assign(k,{y:b.pos.y,done:false,touched:false,bank:false,t:0,how,dist:hypot(o.x-hoop.rimC.x,o.z-hoop.rimC.z)});if(b.trk)return;b.trk=k
  const rim0=b.onRim,brd0=b.onBoard;b.onRim=(q,v)=>{k.touched=true;rim0?.(q,v)};b.onBoard=(q,v)=>{k.touched=k.bank=true;brd0?.(q,v)}
  b.onStep=(q,dt)=>{if(k.done)return;k.t+=dt;const c=hoop.rimC;if(k.y>c.y&&q.pos.y<=c.y&&q.vel.y<0&&hypot(q.pos.x-c.x,q.pos.z-c.z)<hoop.R-.01){k.done=true;const p3=k.dist>hoop.three;goal(p3?3:2,k.how||(p3?'Üçlük':k.bank?'Panyadan':k.touched?'':'Swish'))}
   k.y=q.pos.y;if(!k.done&&(k.t>5||q.pos.y<.2&&q.vel.y<1&&k.t>.4)){k.done=true;if(!k.how)streak=0}}
 }
 // sapan, sopa ya da başka bir cisimle potaya giden top da sayılır
 chaos.hooks.shotBody=(o,b)=>{if(o.kind==='bball'&&hoop)track(o,o.pos,getP(),b?'Sapanla':'Kurşunla')}
 chaos.hooks.batBall=o=>{if(o.kind==='bball'&&hoop)track(o,o.pos,getP(),'Vuruşla')}
 function freeShot(from,vel,who){const m=ballMesh();m.position.copy(from);const b=ballBody(m,{sleep:false});b.vel.copy(vel);b.ang.copy(falso(vel));b.thrown=true;b.fetch=10;track(b,from,who);return b}
 // smaç: top çemberin içinden aşağı vurulur
 function slam(name='Smaç'){const m=ballMesh(),c=hoop.rimC;m.position.set(c.x,c.y-.16,c.z);const b=ballBody(m,{sleep:false});b.vel.set(0,-7.5,hoop.s*.6);b.thrown=true;hoop.vib=1;hoop.hang=1;bank?.play('dunk',{vol:1});goal(2,name);chaos.event('dunk',220,c);for(let i=0;i<50;i++)chaos.sparks.emit(c.x+(rnd()-.5)*.5,c.y,c.z+(rnd()-.5)*.5,(rnd()-.5)*5,rnd()*3,(rnd()-.5)*5,{color:rnd()<.5?'#ff8a3a':'#fff',s:.05,life:.5,g:6,d:2});return b}
 // v22 maç: tek top, elle alınmaz; kararları gbasket.js verir
 function matchBall(){const m=ballMesh();m.position.set(hoop.rimC.x,3,hoop.rimC.z+2);const b=ballBody(m,{sleep:false});b.pickup=null;b.match=true;b.onLost=()=>{};return b}
 const netFx=()=>{if(hoop){hoop.netY=1;bank?.play('net',{vol:.8})}}
 function slamFx(){const c=hoop.rimC;hoop.vib=1;hoop.hang=1;hoop.holding=false;bank?.play('dunk',{vol:1});for(let i=0;i<50;i++)chaos.sparks.emit(c.x+(rnd()-.5)*.5,c.y,c.z+(rnd()-.5)*.5,(rnd()-.5)*5,rnd()*3,(rnd()-.5)*5,{color:rnd()<.5?'#ff8a3a':'#fff',s:.05,life:.5,g:6,d:2})}
 // ── Etkileşimler
 function candidates(P){
  const out=[]
  if(!built||session||inG)return out
  if(dart){const d=hypot(P.x-dart.line.x,P.z-dart.line.z);if(d<1.4)out.push({key:'dart',label:'Dart at',d:d-.3,act:dartSession,ic:'target'})}
  return out
 }
 let spT=.6
 function update(dt,scene,garden,page){
  if(page==='play'&&!garden)build(scene)
  root.visible=!garden;rootG.visible=!!garden;if(inG!==!!garden){inG=!!garden;session=null;select()}if(inG){spT-=dt;if(spT<0){spT=2;spawnG()}}
  if(chest){chest.t+=dt;const P=getP(),near=hypot(P.x-chest.x,P.z-chest.z)<1.6;if(!near)chest.target=0;chest.open+=(chest.target-chest.open)*min(1,dt*6);if(chest.lid)chest.lid.rotation.x=-.05-chest.open*1.75;const o=chest.open,tw=.5+.5*sin(chest.t*2.3);chest.toys.forEach((m,i)=>{m.material.emissiveIntensity=.25+o*.9;m.rotation.y+=dt*(.5+i*.1);m.position.y=(i%3)*.02+o*(.12+.03*sin(chest.t*2+i))});chest.inside.material.opacity=.35+o*.65;chest.halo.material.opacity=.13+.07*tw+o*.45;chest.floor.material.opacity=.16+.08*tw+o*.3
   if(hypot(P.x-chest.x,P.z-chest.z)<16){chest.sp=(chest.sp||0)-dt;if(chest.sp<0){chest.sp=o>.3?.018:.085;const a=rnd()*pi*2,c=chest.g.rotation.y,lx=(rnd()-.5)*1.05,lz=(rnd()-.5)*.62;chaos.sparks.emit(chest.x+lx*cos(c)+lz*sin(c),.12+rnd()*.6,chest.z-lx*sin(c)+lz*cos(c),0,.18+rnd()*(o>.3?1.3:.22),0,{color:rnd()<.7?'#ffe08a':'#ffffff',s:.022+rnd()*.03,life:.5+rnd()*.8,g:-.15,d:.6,fade:1})}}}
  if(hoop){hoop.vt+=dt;const q=hoop.halka,U=hoop.fU,D=hoop.s;if(q.top&&(q.topT+=dt)<.05){if(!hoop.icte)hoop.icte=1;U.top.value.set((q.top[0]-q.c.x)*D,q.top[1]-q.c.y+.012,(q.top[2]-q.c.z)*D,q.top[3]+.006)}else if(hoop.icte){hoop.icte=0;U.top.value.w=0;hoop.cik=1;hoop.ct=0}
   if(hoop.netY===1&&!hoop.icte&&!q.top)hoop.cik=1,hoop.ct=0;hoop.netY=0;if(hoop.cik>.01){hoop.ct+=dt;hoop.cik*=Math.exp(-dt*3.4);U.sal.value.z=hoop.cik*sin(hoop.ct*15)}else U.sal.value.z=0
   if(q.sal){hoop.svx+=q.sal[0]*D*q.sal[2]*dt*60;hoop.svz+=q.sal[1]*D*q.sal[2]*dt*60;q.sal=null}hoop.svx+=(-hoop.swx*90-hoop.svx*3)*dt;hoop.svz+=(-hoop.swz*90-hoop.svz*3)*dt;hoop.swx=max(-1,min(1,hoop.swx+hoop.svx*dt));hoop.swz=max(-1,min(1,hoop.swz+hoop.svz*dt));U.sal.value.x=hoop.swx;U.sal.value.y=hoop.swz
   hoop.vib*=Math.exp(-dt*4.5);hoop.hang=(hoop.hang||0)*Math.exp(-dt*(hoop.holding?0:6));hoop.rimG.rotation.x=(hoop.holding?.16:0)+sin(hoop.vt*46)*hoop.vib*.07;hoop.net.rotation.x=sin(hoop.vt*9)*hoop.vib*.22}
  if(session){const P=getP(),ref=session.type==='dart'?dart.line:hoop.shot;if(hypot(P.x-ref.x,P.z-ref.z)>1.6){session=null;skill.cancel();notify('Oyundan çıktın.',1000)}}
 }
 return {kamera,dartGelen,set dartYay(f){dartYay=f},get oyunda(){return !!session},birak(){session=null;skill.cancel()},uzakTop(from,vel){const m=ballMesh();m.position.copy(from);const b=ballBody(m,{sleep:false});b.vel.copy(vel);b.ang.copy(falso(vel));b.fetch=10;return b},buildGarden,get mode(){return session?.type||''},get dartEl(){if(session?.type!=='dart')return null;const o=session.el||={k:'ok',w:0,n:0,h:1},v=skill.guc;o.w=max(0,v);o.h=v>=0?1:0;return o},freeShot,get rim(){return hoop?.rimC},get hoop(){return hoop},slam,matchBall,netFx,slamFx,scorePop,missed(){streak=0},get dart(){return dart},get dartLine(){return dart?.line},get shotSpot(){return hoop?.shot},candidates,update,get active(){return !!session},get chest(){return chest},openChest(){if(chest){chest.target=1;bank?.play('chest',{vol:.8})}}}
}

