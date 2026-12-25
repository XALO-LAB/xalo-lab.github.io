
import * as T from './three.js'
import {model,fridgeStock,itemsReady} from './items.js'
// Büyük, beyaz, tek kapaklı buzdolabı. Arka yüz duvara (+x), ön yüz salona (-x) bakar.
// Menteşe salon tarafındaki (-z) köşede; kapak tezgâha çarpmadan açılır.
export function fridge(ctx,parent){
 const {group,box,tube}=ctx
 const W=1.5,H=2.25,D=.82,x0=8.44,z0=6.75
 const root=group(parent,x0,0,z0)
 const enamel=new T.MeshStandardMaterial({color:'#f6f5f1',roughness:.22,metalness:.08})
 const liner=new T.MeshStandardMaterial({color:'#eef2f3',roughness:.4})
 const lamp=new T.MeshBasicMaterial({color:0xf4fbff})
 const shelfMat=new T.MeshStandardMaterial({color:'#dff3f8',roughness:.05,transparent:true,opacity:.35,depthWrite:false})
 box(.02,H/2,-W/2+.025,D-.04,H,.05,enamel,.012,root)
 box(.02,H/2,W/2-.025,D-.04,H,.05,enamel,.012,root)
 box(.02,H-.025,0,D-.04,.05,W,enamel,.012,root)
 box(.02,.07,0,D-.04,.14,W,enamel,.012,root)
 box(D/2-.025,H/2,0,.05,H,W,enamel,.012,root)
 box(D/2-.06,H/2,0,.01,H-.2,W-.1,liner,0,root)
 box(-D/2+.02,.06,0,.03,.11,W-.06,'#b9bdc0',0,root)
 const levels=[.5,.9,1.3,1.7]
 for(const y of levels){const sh=box(.02,y,0,D-.14,.014,W-.1,shelfMat,0,root);sh.castShadow=false}
 for(const s of [-1,1])box(-.04,.31,s*(W/4-.02),D-.2,.3,W/2-.1,new T.MeshStandardMaterial({color:'#e9f6f8',roughness:.1,transparent:true,opacity:.45,depthWrite:false}),.02,root)
 const strip=box(D/2-.08,H-.1,0,.03,.015,W*.7,lamp,0,root);strip.castShadow=false
 const light=new T.PointLight(0xe6f6ff,0,3,1.6);light.position.set(-.1,H-.35,0);root.add(light)
 // Raflar: stok listesi sırasıyla dizilir
 const rows=[fridgeStock.slice(0,6),fridgeStock.slice(6,11),fridgeStock.slice(11,16),fridgeStock.slice(16)]
 // indirilen modeller gelince raflar dolar
 itemsReady.then(()=>{
 rows.forEach((list,r)=>list.forEach((k,i)=>{
  const m=model(ctx,k,root,1.1);m.position.set(.1-(i%2)*.14,levels[r]+.009,-W/2+.16+i*(W-.32)/Math.max(1,list.length-1))
 }))
 for(const [x,z,k] of [[.05,-.38,'apple'],[-.05,-.3,'apple'],[.06,.3,'watermelon'],[-.06,.42,'apple']]){const m=model(ctx,k,root,1.1);m.position.set(x,.24,z)}})
 // Kapak
 const hinge=group(root,-D/2,0,-W/2),door=group(hinge,0,0,0)
 box(-.04,H/2,W/2,.08,H-.02,W,enamel,.035,door)
 box(-.002,H/2,W/2,.012,H-.16,W-.14,liner,0,door)
 const steel=new T.MeshStandardMaterial({color:'#d8dadc',metalness:.75,roughness:.25})
 box(-.1,1.15,W-.08,.04,.8,.036,steel,.014,door)
 for(const y of [1.5,.8])tube([-.075,y,W-.08],[-.1,y,W-.08],.013,'#c7cacc',door)
 box(-.082,2.02,W/2,.002,.06,.3,'#c9c4b8',0,door)
 for(const [y,list] of [[.55,['water','ayran','juice','milk']],[1.05,['cola','can','beer','cola']],[1.55,['beer','can','water','beer']]]){
  box(.06,y,W/2,.12,.014,W-.2,'#e6eef0',0,door);box(.115,y+.06,W/2,.012,.11,W-.2,shelfMat,0,door)
  itemsReady.then(()=>list.forEach((k,i)=>{const m=model(ctx,k,door,.95);m.position.set(.06,y+.008,.25+i*(W-.5)/3)}))
 }
 let open=0,target=0
 return {
  root,
  bounds:[x0-D/2-.03,x0+D/2+.04,z0-W/2-.03,z0+W/2+.03],
  get open(){return target>0},
  set(v){target=v?1:0},
  update(dt,remote=false){
   open+=((remote?1:target)-open)*(1-Math.exp(-dt*(target?6:8)))
   hinge.rotation.y=-open*1.75
   light.intensity=open*7
   lamp.color.setScalar(.35+.65*open)
   return open
  },
  distance(p){return Math.hypot(p.x-(x0-D/2-.45),p.z-z0)}
 }
}

