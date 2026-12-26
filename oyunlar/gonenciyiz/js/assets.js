
import * as T from './three.js'
import {GLTFLoader} from './GLTFLoader.js'
import {EXRLoader} from './EXRLoader.js'
import {clone as skClone} from './SkeletonUtils.js'
// ═══════════════ v7 varlık katmanı ═══════════════
// Gerçek kayıtlar (Kenney CC0, Moodist/Pixabay), Quaternius CC0 modelleri, Poly Haven CC0 HDRI'ları.
// Çevrimdışı dosyada her şey gömülü (window.assetURL), sunucuda ./assets/ altından okunur.
export const assetURL=p=>(typeof window!=='undefined'&&window.assetURL?.(p))||('./assets/'+p)
const has=p=>!window.assetList||window.assetList().includes(p)
export function soundBank(getAC){
 const buffers=new Map(),loading=new Map()
 const names=window.assetList?window.assetList().filter(p=>p.startsWith('sfx/')||p.startsWith('amb/')):[]
 const variants=n=>names.filter(p=>p==='sfx/'+n+'.ogg'||p.startsWith('sfx/'+n+'_0')||new RegExp('^sfx/'+n+'\\d\\.ogg$').test(p))
 async function load(p){
  if(buffers.has(p))return buffers.get(p)
  if(loading.has(p))return loading.get(p)
  const ac=getAC();if(!ac)return null
  const pr=fetch(assetURL(p)).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(buf=>{buffers.set(p,buf);return buf}).catch(()=>null)
  loading.set(p,pr);return pr
 }
 let master=null
 function out(ac){if(!master||master.context!==ac){master=ac.createDynamicsCompressor();master.threshold.value=-10;master.ratio.value=4;master.connect(ac.destination)}return master}
 function warm(){for(const p of names)load(p)}
 // tek atımlık ses: ad → rastgele varyant; vol, rate, pan, delay, filtre
 function play(n,{vol=.5,rate=1,jitter=.06,pan=0,delay=0,lowpass=0}={}){
  const ac=getAC();if(!ac)return false
  const list=variants(n);if(!list.length)return false
  const p=list[Math.floor(Math.random()*list.length)],buf=buffers.get(p)
  if(!buf){load(p);return false}
  const G=window.gsettings||{},cat=/^(ui_|jingles)/.test(n)?(G.ui??1):(G.sfx??1)
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.playbackRate.value=rate*(1+(Math.random()*2-1)*jitter);g.gain.value=vol*cat
  let node=s.connect(g)
  if(lowpass){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lowpass;node=node.connect(f)}
  if(pan&&ac.createStereoPanner){const pn=ac.createStereoPanner();pn.pan.value=Math.max(-1,Math.min(1,pan));node=node.connect(pn)}
  node.connect(out(ac));s.start(ac.currentTime+delay);return true
 }
 // döngüler: hedef seviyeye yumuşak geçiş
 const loops=new Map()
 function level(name,v,{rate=1,lowpass=0,tc=.8}={}){
  const ac=getAC();if(!ac)return
  let L=loops.get(name)
  if(!L){
   const buf=buffers.get('amb/'+name+'.ogg');if(!buf){load('amb/'+name+'.ogg');return}
   const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;g.gain.value=0;f.type='lowpass';f.frequency.value=lowpass||20000
   s.connect(f).connect(g).connect(out(ac));s.start(ac.currentTime,Math.random()*buf.duration);L={s,g,f};loops.set(name,L)
  }
  L.g.gain.setTargetAtTime(v*((window.gsettings||{}).amb??1),ac.currentTime,tc);L.f.frequency.setTargetAtTime(lowpass||20000,ac.currentTime,.3)
 }
 return {play,level,warm,load,get ready(){return buffers.size>0},count:()=>buffers.size}
}
// ── Modeller
const gltf=new GLTFLoader(),cache=new Map()
export function loadModel(name){
 const p='models/'+name+'.glb'
 if(!cache.has(p))cache.set(p,gltf.loadAsync(assetURL(p)).catch(e=>{console.warn('model',name,e);return null}))
 return cache.get(p).then(g=>g&&{scene:g.animations?.length||(g.skinned??=(()=>{let s=false;g.scene.traverse(o=>{if(o.isSkinnedMesh)s=true});return s})())?skClone(g.scene):g.scene.clone(true),animations:g.animations})
}
// Modeli verilen yüksekliğe ölçekle, tabanı y=0'a ve merkezi orijine oturt
export function fit(obj,height,{shadow=true}={}){
 const bounds=()=>{obj.updateMatrixWorld(true);const b=new T.Box3();let skinned=false
  obj.traverse(o=>{if(o.isSkinnedMesh){skinned=true;o.skeleton?.update?.();o.computeBoundingBox();b.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld))}})
  return skinned?b:new T.Box3().setFromObject(obj)}
 const box=bounds(),size=box.getSize(new T.Vector3()),s=height/Math.max(1e-6,size.y)
 obj.scale.multiplyScalar(s)
 const b2=bounds(),c=b2.getCenter(new T.Vector3())
 obj.position.x-=c.x;obj.position.z-=c.z;obj.position.y-=b2.min.y
 const g=new T.Group();g.add(obj)
 obj.traverse(o=>{if(o.isMesh){o.frustumCulled=!o.isSkinnedMesh;o.castShadow=shadow;o.receiveShadow=true;if(o.material){o.material=o.material.clone();o.material.roughness=Math.max(.35,o.material.roughness??.8)}}})
 return g
}
// ── HDRI ortam ışığı (PMREM)
export function loadEnv(renderer,name){
 return new EXRLoader().loadAsync(assetURL('hdri/'+name+'.exr')).then(tex=>{
  tex.mapping=T.EquirectangularReflectionMapping
  const pm=new T.PMREMGenerator(renderer),rt=pm.fromEquirectangular(tex);tex.dispose();pm.dispose();return rt.texture
 }).catch(e=>{console.warn('hdri',name,e);return null})
}


// Tuvale yazan tabelalar için: yazı tipleri yüklenince f çağrılır. document.fonts.load burada yetmez: yüzler yüklendikten sonra
// eklendiği için (settings.js) beklemeden döner ve tabela tırnaklı yazıyla kalır.
let yaziVar;const yaziSoz=new Promise(r=>yaziVar=r)
export const yaziGelince=f=>{yaziSoz.then(f)},yazilarGeldi=()=>yaziVar()
