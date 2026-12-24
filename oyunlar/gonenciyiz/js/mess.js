
import * as T from './three.js'
// Patlama, uçan ve yere yapışan pislik, çiş birikintileri, koku bulutları, sinekler.
// v15: lekeler kendiliğinden kaybolmaz; vileda ile silinir ve tarayıcıda saklanır.
export function mess(scene,parent,hooks){
 const geo=new T.SphereGeometry(1,10,8),KEY=hooks.key
 const tones=['#5a3618','#6b4220','#4a2c12','#7a4c22'].map(c=>new T.MeshStandardMaterial({color:c,roughness:.55,metalness:.05}))
 const flying=[],splats=[],pools=[],MAX=240
 const group=new T.Group();parent.add(group)
 // yerdeki lekeler tek çizimde
 const inst=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.38,metalness:.05}),MAX),D=new T.Object3D(),C=new T.Color();inst.frustumCulled=false;inst.count=0;inst.receiveShadow=true;group.add(inst);let dirty=true
 const put=()=>{splats.forEach((q,i)=>{D.position.set(q.x,.012+(hooks.y?.(q.x,q.z)||0),q.z);D.rotation.set(0,q.a,0);D.scale.set(q.r*1.8*q.k,q.r*.24*q.k,q.r*1.8*q.w*q.k);D.updateMatrix();inst.setMatrixAt(i,D.matrix);inst.setColorAt(i,C.set(tones[q.c].color))});inst.count=splats.length;inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true;dirty=false}
 const addSplat=(x,z,r)=>{splats.push({x,z,r,a:Math.random()*6,w:.7+Math.random()*.6,c:Math.floor(Math.random()*4),k:1});if(splats.length>MAX)splats.shift();dirty=true;save()}
 // birikinti: düzensiz kenarlı, parlak
 let tex=null
 const poolTex=()=>tex||(tex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#fff';g.filter='blur(3px)';for(let i=0;i<34;i++){const a=i*2.4,d=8+(i*37%74),q=20+(i*53%30);g.beginPath();g.arc(128+Math.cos(a)*d,128+Math.sin(a)*d,q,0,7);g.fill()}for(let i=0;i<9;i++){const a=i*.71+.3,d=96+(i*29%20);g.beginPath();g.arc(128+Math.cos(a)*d,128+Math.sin(a)*d,5+i%4*2,0,7);g.fill()}return new T.CanvasTexture(c)})())
 function pool(x,z,kind='pee',size=.2){let q=pools.find(p=>p.kind===kind&&Math.hypot(p.x-x,p.z-z)<.4*Math.max(.5,p.s));if(q){q.s=Math.min(1.9,q.s+size);save(1);return q}
  const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshPhysicalMaterial({color:kind==='pee'?'#d9b81c':kind==='kus'?'#a3954a':'#5f4a22',alphaMap:poolTex(),transparent:true,opacity:kind==='pee'?.74:.9,roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:.03,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.rotation.set(-Math.PI/2,0,Math.random()*6);m.position.set(x,.007+pools.length%9*.0006+(hooks.y?.(x,z)||0),z);m.scale.setScalar(.01);m.receiveShadow=true;group.add(m)
  q={m,x,z,kind,s:size,v:.01};pools.push(q);if(pools.length>24){const o=pools.shift();o.m.removeFromParent()}save(1);return q}
 let saveT=0;const AD=KEY||'gz-gonen';GONENCIYIZ_ORTAK.leke(AD,0,{al:()=>({s:splats.slice(-130).map(q=>[+q.x.toFixed(2),+q.z.toFixed(2),+q.r.toFixed(2)]),p:pools.map(q=>[+q.x.toFixed(2),+q.z.toFixed(2),q.kind,+q.s.toFixed(2)])}),ver(d){if(!d&&KEY)try{d=JSON.parse(localStorage.getItem(KEY))}catch{}
  for(const q of pools)q.m.removeFromParent();splats.length=pools.length=0;for(const q of d?.s||[])addSplat(...q);for(const q of d?.p||[])pool(...q);dirty=true}})
 const save=benden=>{if(GONENCIYIZ_ORTAK.leke(AD,benden)||!KEY)return;clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify({s:splats.map(q=>[+q.x.toFixed(2),+q.z.toFixed(2),+q.r.toFixed(3)]),p:pools.map(q=>[+q.x.toFixed(2),+q.z.toFixed(2),q.kind,+q.s.toFixed(2)])}))}catch{}},400)}
 if(KEY)try{const d=JSON.parse(localStorage.getItem(KEY));for(const q of d?.s||[])addSplat(...q);for(const q of d?.p||[])pool(...q)}catch{}
 // vileda: (x,z) çevresini siler; silinen miktar (0-1 leke) döner
 function mop(x,z,r,dt){let done=0,touch=false
  for(let i=splats.length-1;i>=0;i--){const q=splats[i];if(Math.hypot(q.x-x,q.z-z)<r+q.r){touch=true;q.k-=dt*2.6;dirty=true;if(q.k<=.12){splats.splice(i,1);done++;save(1)}}}
  for(let i=pools.length-1;i>=0;i--){const q=pools[i];if(Math.hypot(q.x-x,q.z-z)<r+q.v*.42){touch=true;q.s-=dt*.5;if(q.s<=.12){q.m.removeFromParent();pools.splice(i,1);done+=3;save(1)}}}
  return {done,touch}}
 function blob(r){const m=new T.Mesh(geo,tones[Math.floor(Math.random()*tones.length)]);m.scale.setScalar(r);m.castShadow=true;return m}
 function explode(pos,count=90){
  for(let i=0;i<count;i++){
   const r=.04+Math.random()*.1,m=blob(r)
   m.position.set(pos.x+(Math.random()-.5)*.4,pos.y+.6+Math.random()*.9,pos.z+(Math.random()-.5)*.4)
   const a=Math.random()*Math.PI*2,sp=2+Math.random()*7
   group.add(m);flying.push({m,r,v:new T.Vector3(Math.cos(a)*sp,2+Math.random()*7,Math.sin(a)*sp),spin:Math.random()*8})
  }
 }
 // aktörler: {pos, alive(), group, radius, stick(blobMesh)}
 function update(dt,actors,solid){
  for(let i=flying.length-1;i>=0;i--){
   const b=flying[i]
   b.v.y-=9.8*dt;b.m.position.addScaledVector(b.v,dt);b.m.rotation.x+=b.spin*dt
   // Duvara çarpınca orada yere düşer
   if(solid&&!solid(b.m.position.x,b.m.position.z)){b.v.x*=-.15;b.v.z*=-.15}
   let hit=null
   for(const a of actors){
    if(!a.alive())continue
    const dx=b.m.position.x-a.pos.x,dz=b.m.position.z-a.pos.z,y=b.m.position.y-a.pos.y
    if(dx*dx+dz*dz<.16&&y>.1&&y<1.85){hit=a;break}
   }
   if(hit){
    flying.splice(i,1);group.remove(b.m)
    hit.stick(b.m,b.m.position.clone());hooks.splat();continue
   }
   if(b.m.position.y<=b.r*.3+(hooks.y?.(b.m.position.x,b.m.position.z)||0)){
    flying.splice(i,1)
    b.m.position.y=.012;b.m.rotation.set(0,Math.random()*6,0);b.m.scale.set(b.r*1.8,b.r*.22,b.r*1.8*(.7+Math.random()*.6))
    group.remove(b.m);addSplat(b.m.position.x,b.m.position.z,b.r);if(Math.random()<.25)hooks.splat()
   }
  }
  for(let i=splats.length-1;i>=0;i--){const q=splats[i];for(const a of actors){if(!a.alive()||a.pos.y-(hooks.y?.(a.pos.x,a.pos.z)||0)>.3||a.immune?.())continue;const dx=q.x-a.pos.x,dz=q.z-a.pos.z;if(dx*dx+dz*dz<.07){splats.splice(i,1);dirty=true;save();a.stick(blob(.05),null);hooks.splat();break}}}
  for(const q of pools){q.v+=(q.s-q.v)*Math.min(1,dt*2.2);q.m.scale.setScalar(Math.max(.01,q.v))}
  if(dirty)put()
 }
 // Koku bulutları: alan başına yeşilimsi bulut ve sinekler
 const cloudMat=new T.MeshBasicMaterial({color:0x9fbf5a,transparent:true,opacity:.18,depthWrite:false})
 const flyMat=new T.MeshBasicMaterial({color:0x1b1b1b})
 const puffs=Array.from({length:40},()=>{const m=new T.Mesh(geo,cloudMat.clone());m.visible=false;group.add(m);return {m,u:Math.random(),seed:Math.random()*100}})
 const flies=Array.from({length:14},()=>{const m=new T.Mesh(geo,flyMat);m.scale.setScalar(.012);m.visible=false;group.add(m);return {m,seed:Math.random()*100}})
 // kaynaklar: [{x,z,w,d,level}] level 0-100
 function stink(t,sources){
  let pi=0,fi=0
  for(const s of sources){
   const n=Math.round(s.level/100*(s.points?6:16))
   for(let k=0;k<n&&pi<puffs.length;k++){
    const p=puffs[pi++],u=(t*.12+p.u+k*.13)%1
    p.m.visible=true
    p.m.position.set(s.x+Math.sin(p.seed+k)*s.w*.4,.2+u*1.8,s.z+Math.cos(p.seed*1.3+k)*s.d*.4)
    p.m.scale.setScalar(.12+u*.35);p.m.material.opacity=.22*Math.sin(Math.PI*u)*(.4+.6*s.level/100)
   }
   const nf=s.level>55?Math.round((s.level-55)/45*(s.points?4:8)):0
   for(let k=0;k<nf&&fi<flies.length;k++){
    const f=flies[fi++],a=t*(3+k*.4)+f.seed
    f.m.visible=true;f.m.position.set(s.x+Math.cos(a)*.35+Math.sin(a*2.3)*.1,(s.points?1.2:.9)+Math.sin(a*1.7)*.25,s.z+Math.sin(a)*.35)
   }
  }
  for(;pi<puffs.length;pi++)puffs[pi].m.visible=false
  for(;fi<flies.length;fi++)flies[fi].m.visible=false
 }
 return {explode,update,stink,blob,pool,mop,splat:addSplat,filth:(x0,x1,z0,z1)=>splats.filter(q=>q.x>x0&&q.x<x1&&q.z>z0&&q.z<z1).length+pools.filter(q=>q.x>x0&&q.x<x1&&q.z>z0&&q.z<z1).reduce((a,q)=>a+q.s*6,0),nearest(x,z,r){let b=null,bd=r;for(const q of [...splats,...pools]){const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;b=q}}return b},count:()=>splats.length+flying.length+pools.length,clear(){for(const q of [...pools,...flying])q.m.removeFromParent();splats.length=flying.length=pools.length=0;dirty=true;save()}}
}

