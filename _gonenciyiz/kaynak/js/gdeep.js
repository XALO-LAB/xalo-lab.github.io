
import * as T from './three.js'
import {loadModel} from './assets.js'
import {zones,flames} from './gzone.js'
import {mobs} from './gmob.js'
import {dungeon,stoneMat} from './gdun.js'
import {arena} from './garena.js'
import {cave,mine,crystalGeo,crystalMat,instanced} from './gcave.js'
// ═══════════════ v19 orman altı: girişler ve bölgelerin kurulumu ═══════════════
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,floor:floor_}=Math
export async function deep(ctx,w){
 const {W,F,H,B,O}=w,{bank}=ctx,time=F.uniforms.time,zs=W.zones=zones(ctx,w),M=W.mobs=await mobs(ctx,w),z1=W.dungeon=dungeon(ctx,w,zs,M),g0=F.ground,b=H.builder(B),X=H.MAT,spots=[],lights=[]
 const dark=new T.MeshBasicMaterial({color:'#040405'}),stone=stoneMat(M.dun.scene.getObjectByName('wall__govde').material,1);dark.userData.nocast=true
 const piece=(n,x,y,z,ry=0,s=1,sy=s)=>{const q=M.dun.scene.getObjectByName(n+'__govde');if(!q)return;const o=new T.Mesh(q.geometry,stone);o.position.set(x,y,z);o.rotation.y=ry;o.scale.set(s,sy,s);o.castShadow=o.receiveShadow=true;B.add(o);return o}
 const RK=[];for(const n of ['Rocks1','Rocks2']){const m=await loadModel(n);m?.scene.updateMatrixWorld(true);m?.scene.traverse(q=>{if(q.isMesh){const g=q.geometry.clone().applyMatrix4(q.matrixWorld);g.computeBoundingBox();const c=g.boundingBox.getCenter(new T.Vector3());g.translate(-c.x,-c.y,-c.z);RK.push({g,m:q.material,s:g.boundingBox.getSize(new T.Vector3())})}})}
 const rockAt=(x,y,z,a,h,d,i,ry=0,rx=0,rz=0,root=B)=>{const q=RK[Math.abs(i)%RK.length],o=new T.Mesh(q.g,q.m);o.scale.set(a/q.s.x,h/q.s.y,d/q.s.z);o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.castShadow=o.receiveShadow=true;root.add(o);return o}
 const rect=(a,c,d,e,y0,y1,t='duvar')=>H.rects.push([a,c,d,e,y0,y1,t]),torch=[]
 // ── mahzen: yıkık taş yapı, önü güneye bakar
 {const p=F.POI.zindan,y=g0(p.x,p.z)-.02,s=.9,x=p.x,z=p.z,h=y
  for(let i=-1;i<=1;i++)for(let j=-1;j<=2;j++)if(!(abs(i)===1&&j===2&&i>0))piece((i*7+j*3)%4===1?'floor_tile_large_rocks':'floor_tile_large',x+i*3.6,h+.02,z+j*3.6,((i+j)&3)*pi/2,s)
  H.platforms.push({x0:x-5.4,x1:x+5.4,z0:z-5.4,z1:z+9,y:()=>h+.065})
  piece('wall_doorway',x,h,z,0,s);piece('wall',x-1.8,h,z-1.8,pi/2,s);piece('wall',x+1.8,h,z-1.8,-pi/2,s);piece('wall',x,h,z-3.6,pi,s);piece('floor_tile_large',x,h+3.65,z-1.8,0,1.12,3);piece('floor_tile_large',x,h+3.9,z-1.8,pi/2,.8,3)
  const bp=new T.PlaneGeometry(2.4,2.9);b.geo(bp,dark,x,h+1.3,z-.55);rect(x-2.3,x+2.3,z-4.1,z-.5,h-2,h+4);rect(x-2.3,x-.9,z-.5,z+.45,h-2,h+4);rect(x+.9,x+2.3,z-.5,z+.45,h-2,h+4);rect(x-.9,x+.9,z-.5,z+.45,h+2.5,h+4)
  for(const [a,c,k] of [[-4.6,1.2,1],[4.6,1.2,.62],[-4.6,6.4,.45],[4.4,5.6,1]]){piece('pillar',x+a,h-.1,z+c,0,.72,k);F.addSolid(x+a,z+c,.62,4*k)}
  piece('wall_pillar',x-4.7,h-.05,z-2.2,pi/2,s,.55);rect(x-5.3,x-4.1,z-4,z-.4,h-1,h+1.9);piece('wall_open_scaffold',x+4.7,h-.05,z-2.2,-pi/2,s,.8);rect(x+4.1,x+5.3,z-4,z-.4,h-1,h+2.8);piece('rubble_half',x+2.6,h-.1,z-3.6,.3,.55);F.addSolid(x+3.6,z-3.5,1.1,1);piece('sword_shield',x,h+3.45,z+.5,0,.8)
  for(const q of [-1,1]){piece('torch_lit',x+q*1.25,h+1.75,z+.72,0,.9);torch.push([x+q*1.25,h+2.32,z+.72,.6]);lights.push([x+q*1.25,z+.72])}
  spots.push({key:'mahzen',label:()=>'Mahzen kadrosu',x,z:z+.9,r:2.1,ic:'arrow-down',at:[x,h+1.4,z+.3],act:()=>z1.start()})}
 // ── bölgedeki binek: vagon, tel
 {const wd=W.wild,r0=wd.ride,d0=wd.dismount;wd.ride=(...a)=>W.riding?.custom?W.riding.ride(...a):r0(...a);wd.dismount=q=>W.riding?.custom?W.riding.dismount(q):d0(q)}
 ctx.pvpOn=()=>!!W.pvpOn?.();ctx.pvpMini=(g,z)=>W.pvpMini?.(g,z);W.arena=await arena(ctx,w,zs)
 const z2=W.cave=cave(ctx,w,zs),z3=W.mine=mine(ctx,w,zs)
 // ── kristal mağaranın ağzı
 {const p=F.POI.magara,y=g0(p.x,p.z),x=p.x,z=p.z;for(let i=0;i<9;i++){const a=i/8*pi,r=3.2+(i%3)*.25,X_=x+cos(a)*r,Y=y-.3+sin(a)*3.5;rockAt(X_,Y+.35,z-2.2-(i%2)*.5,2.4+(i%3)*.3,2.2,2.6,i*3,i*1.3,0,a-pi/2)}for(let i=0;i<7;i++){const a=i/6*pi;rockAt(x+cos(a)*4.6,y+sin(a)*4.6-.4,z-4.6,3.6,3.2,3.4,i*5+2,i)}for(const [q,r,s] of [[-4.6,1.6,1.4],[4.7,1.2,1.7],[5.6,3.4,.9]]){rockAt(x+q,g0(x+q,z+r)+s*.3,z+r,s*1.8,s*1.5,s*1.6,floor_(q*7),q);F.addSolid(x+q,z+r,s*.8,s)}
  b.geo(new T.CircleGeometry(3,24),dark,x,y+1.1,z-2.9);rect(x-6,x-2.2,z-6,z-1.4,y-3,y+5);rect(x+2.2,x+6,z-6,z-1.4,y-3,y+5);rect(x-2.4,x+2.4,z-6,z-2.7,y-3,y+5)
  const list=[],CG=crystalGeo();for(const [q,r,n,h] of [[-2.3,-.6,6,0],[2.5,-.8,5,1],[-5.2,3.4,5,0],[4.6,4,4,4]])for(let i=0;i<n;i++){const a=i*2.4,t=i?.35+.4*((i*37%10)/10):0;list.push({x:x+q+cos(a)*.16,y:g0(x+q,z+r)-.08,z:z+r+sin(a)*.16,sx:.55+.3*((i*7)%3)/3,sy:.7+.6*((i*5)%4)/4,rx:t*cos(a),rz:-t*sin(a),ry:i,c:['#3fe0ff','#b06bff','#ff5fb0','#5fffa0','#ffd24a'][h]})}instanced(B,CG,crystalMat(),list)
  spots.push({key:'magara',label:()=>'Mağaraya gir',x,z:z-.9,r:2.3,ic:'arrow-down',at:[x,y+1.4,z-1.9],act:()=>z2.start()})}
 // ── maden ağzı: ahşap çatkı, dışarı çıkan ray, devrik vagon
 {const p=F.POI.maden,y=g0(p.x,p.z),x=p.x,z=p.z,W_=X.beam;for(const s of [-1,1]){b.box(x+s*1.45,y+1.35,z-1.6,.3,2.9,.34,W_);b.box(x+s*1.45,y+1.35,z-3,.3,2.9,.34,W_);b.box(x+s*1.0,y+2.3,z-1.45,.18,1.1,.18,W_,{rz:s*.75})}b.box(x,y+2.92,z-1.6,3.7,.34,.4,W_);b.box(x,y+2.92,z-3,3.7,.34,.4,W_);for(let i=0;i<5;i++)b.box(x,y+3.16,z-1.3-i*.42,3.5,.09,.36,X.woodL);b.box(x,y+3.55,z-1.42,2.3,.5,.08,X.woodL)
  for(const s of [-1,1])for(let i=0;i<3;i++)rockAt(x+s*(2.7+i*1.2),y+.9-.2*i,z-2.6-(i%2),2.5,2.9-.4*i,2.6,i*4+(s>0?9:2),i+s);for(let i=0;i<5;i++)rockAt(x-3+i*1.5,y+4.0+.4*sin(i*1.6),z-4.1,2.6,2.2,2.6,i*6+1,i*2);b.geo(new T.PlaneGeometry(3,3.2),dark,x,y+1.4,z-3.05);rect(x-6,x-1.3,z-5,z-1.4,y-3,y+5);rect(x+1.3,x+6,z-5,z-1.4,y-3,y+5);rect(x-1.4,x+1.4,z-5,z-2.7,y-3,y+5)
  for(let i=0;i<9;i++){const v=z-2.8+i*.75;b.box(x,g0(x,v)+.03,v,1.4,.08,.18,W_)}for(const s of [-.48,.48])for(let i=0;i<8;i++){const v=z-2.8+i*.75;b.tube([x+s,g0(x,v)+.13,v],[x+s,g0(x,v+.75)+.13,v+.75],.035,X.steel,5)}
  {const c=document.createElement('canvas');c.width=512;c.height=110;const k=c.getContext('2d');k.fillStyle='#4a3420';k.fillRect(0,0,512,110);k.fillStyle='#f3e6c8';k.font='900 70px Outfit,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText('ESKİ MADEN',256,60);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(2.2,.47),new T.MeshStandardMaterial({map:t,roughness:.9}));m.position.set(x,y+3.55,z-1.37);B.add(m)}
  const lm=[x+1.45,y+2.3,z-1.3];b.cyl(...lm,.08,.1,.22,X.lamp,{n:8});lights.push([lm[0],lm[2]]);rockAt(x-4.4,g0(x-4.4,z+2.4)+.3,z+2.4,1.8,1.3,1.6,8,1);F.addSolid(x-4.4,z+2.4,.9,1)
  spots.push({key:'maden',label:()=>'Madene gir',x,z:z-.7,r:2.3,ic:'arrow-down',at:[x,y+1.4,z-1.7],act:()=>z3.start()})}
 b.flush();flames(B,torch,time)
 W.relightIn=()=>{}
 return {name:'derin',spots,
  candidates(x,z,P){const o=[];for(const s of spots){const d=hypot(s.x-x,s.z-z);if(d<s.r&&(!s.when||s.when()))o.push({key:s.key,label:s.label(),d:d-(s.bias??.6),act:s.act,ic:s.ic,at:s.at,ar:s.ar||.8})}return o},
  world(on){if(!on&&W.zone)zs.leave()},
  update(dt,c){let k=0;for(const t of lights)k=max(k,1-hypot(t[0]-c.x,t[1]-c.z)/9);if(k>0&&k>(W.fireNear||0))W.fireNear=k}}
}

