
import * as T from './three.js'
import {kinds,itemsReady} from './items.js'
import {makeAvatar} from './avatar2.js'
// ═══════════════ v15 vitrin: eşya ve kıyafetlerin gerçek modellerinden küçük resim üretir ═══════════════
// Tek bir küçük WebGL çizicisi sırayla çalışır; sonuçlar oturum boyunca saklanır.
const V=T.Vector3
let r=null,env=null
export function studioRenderer(){
 if(r)return r
 r=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05
 return r
}
// stüdyo ortamı: yumuşak kutular, metal ve cam için yansıma
export function studioEnv(rd){
 const s=new T.Scene(),box=(c,i,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);s.add(m)}
 const room=new T.Mesh(new T.SphereGeometry(20,24,12),new T.MeshBasicMaterial({color:'#2a2c33',side:T.BackSide}));s.add(room)
 box('#fff6e6',9,-6,8,6,6,.2,6);box('#ffffff',5,8,3,4,.2,8,5);box('#bcd4ff',3,-9,2,-3,.2,6,6);box('#ffffff',2,0,-9,0,14,.2,14)
 const pm=new T.PMREMGenerator(rd),t=pm.fromScene(s,.03).texture;pm.dispose();return t
}
export function lights(s){s.add(new T.HemisphereLight('#ffffff','#5a5560',.9));const k=new T.DirectionalLight('#fff3df',2.6);k.position.set(-2,3,3.2);const m=new T.DirectionalLight('#cfe0ff',1.6);m.position.set(3,1.5,-3);s.add(k,m)}
const POSE={sopa:[0,.3,-.75],tava:[.15,.5,-.7],kilic:[0,.3,-.7],semsiye:[0,.3,-.7],kopuk:[.12,-1.15,.06],beylik:[.12,-1.25,.06],tufek:[.1,-1.2,.32],tabanca:[.12,-1.15,.06],beer:[.12,0,0],can:[.12,0,0],cola:[.12,0,0],wine:[.05,0,0],raki:[.08,0,0],vodka:[.08,0,0],whisky:[.1,.25,0],water:[.08,0,0],ayran:[.25,0,0],yogurt:[.28,0,0],watermelon:[.05,.5,-.12],kaykay:[.55,.95,.25],terlik:[.7,.8,0],pizza:[1.05,.35,0],fisek:[0,.4,-.5],joint:[0,.2,-.8],uskumru:[0,0,-1.0],menemen:[.6,.5,0],baklava:[.6,.5,0],chocolate:[.75,.35,0],cake:[.35,.5,0],sapan:[0,.4,0],muz:[.35,.6,.1],croissant:[.5,.5,0],sandwich:[.5,.7,0],konfeti:[0,.4,-.35]}
export function makeThumbs({itemModel}){
 const cache=new Map(),wait=new Map(),jobs=[];let busy=false
 async function pump(){if(busy)return;busy=true;while(jobs.length){const j=jobs.shift();try{const u=await j.run();cache.set(j.k,u);for(const f of wait.get(j.k)||[])f(u)}catch(e){console.warn('vitrin',j.k,e)}wait.delete(j.k);await new Promise(q=>setTimeout(q,0))}busy=false}
 const ask=(k,run,cb,first)=>{if(cache.has(k))return cb(cache.get(k));if(wait.has(k))return wait.get(k).push(cb);wait.set(k,[cb]);first?jobs.unshift({k,run}):jobs.push({k,run});pump()}
 function shoot(o,W,H,{fit=1.12,center,size,yaw=0}={}){
  const rd=studioRenderer();if(!env)env=studioEnv(rd);const s=new T.Scene();s.environment=env;lights(s);s.add(o);o.updateMatrixWorld(true)
  let b;if(center)b=null;else{b=new T.Box3().setFromObject(o,true);center=b.getCenter(new V());size=b.getSize(new V())}
  const h=Math.max(size.y,size.x*H/W)*fit*.5,cam=new T.OrthographicCamera(-h*W/H,h*W/H,h,-h,.001,60);cam.position.set(center.x+Math.sin(yaw)*10,center.y,center.z+Math.cos(yaw)*10);cam.lookAt(center)
  rd.setPixelRatio(1);rd.setSize(W,H,false);rd.setClearColor(0,0);rd.render(s,cam);s.remove(o);return rd.domElement.toDataURL('image/png')
 }
 function itemObj(kind){const g=new T.Group(),q=new T.Group(),p=POSE[kind]||(/^[gs]_/.test(kind)?/^g_[tr]/.test(kind)?POSE.beylik:POSE.tufek:[.32,.6,0]);q.add(g);itemModel(kind,g);const b=new T.Box3().setFromObject(g),c=b.getCenter(new V());g.position.sub(c);const w=new T.Group();w.rotation.set(p[0],Math.PI+p[1],0);w.add(q);const z=new T.Group();z.rotation.z=p[2];z.add(w);return z}
 const FR={top:[1.22,.92,0],outer:[1.20,.96,0],bottom:[.56,1.14,0],shoes:[.13,.52,.7],hat:[1.70,.36,.45],eyes:[1.665,.25,.4],hair:[1.66,.42,.5],beard:[1.62,.26,.45],extras:[1.36,.9,.4],look:[.92,1.95,.32]}
 return {
  item(kind,cb){if(!kinds[kind]||kind==='fist')return;ask('i:'+kind,async()=>{await itemsReady;return shoot(itemObj(kind),192,192)},cb)},
  itemObj,
  // kıyafet: mankende yalnız o parça; mode 'look' tüm kombin
  wear(slot,id,look,cb){const body=look.body||'Male',keep={body,skin:look.skin,hairColor:look.hairColor,top:'',bottom:'',shoes:'',outer:'',hat:'',eyes:'',hair:''}
   const L=slot==='look'?{top:'',...look}:slot==='hair'||slot==='beard'||slot==='hat'||slot==='eyes'?{...keep,top:'tisort',colors:{top:'#2a2b30'},hair:slot==='hair'?id:slot==='beard'?'fade':slot==='hat'?'dagin':'fade',beard:slot==='beard'?id:'',[slot]:id}:slot==='extras'?{...keep,top:'tisort',colors:{top:'#3a3b41'},hair:'fade',extras:{[id]:1}}:{...keep,[slot]:id,colors:look.colors?.[slot]&&look[slot]===id?{[slot]:look.colors[slot]}:{}}
   const f=FR[slot],k='w:'+slot+id+body+(slot==='look'?JSON.stringify(look):(L.colors?.[slot]||'')+(['hair','beard'].includes(slot)?(look.hairColor||''):''))
   ask(k,async()=>{const g=new T.Group(),av=await makeAvatar(g,L);av.root.rotation.y=0;av.animate(.05,0,0,0,false,0,0,0,{});av.root.rotation.y=0
    if(['top','outer','bottom','shoes'].includes(slot))g.traverse(o=>{if(o.isMesh&&o.userData.kind!=='cloth')o.visible=false})
    await new Promise(q=>setTimeout(q,slot==='hat'?60:0));const e=slot==='extras'&&id==='saat'?[.93,.3,0,.32]:slot==='extras'&&id==='canta'?[1.2,.8,2.6]:slot==='extras'&&['kulaklik','kupe'].includes(id)?[1.66,.38,.7]:f
    const u=shoot(g,slot==='look'?200:176,slot==='look'?320:slot==='bottom'?240:176,{center:new V(e[3]||0,e[0],0),size:new V(e[1]*.5,e[1],1),fit:1,yaw:e[2]});av.dispose();return u},cb)}
 }
}

