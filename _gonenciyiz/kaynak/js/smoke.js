
import * as T from './three.js'
// Bounded air volumes. Door opening changes the exchange rate with outdoor air.
const rooms=[[-9,9,0,8],[4,9,8,17],[-2.5,1.25,12.6,17],[-2.5,1,17,24],[1,9,17,24],[1.25,4,8,17],[-1.5,1.25,9.13,12.6]]
export const inside=(x,z)=>rooms.findIndex(([l,r,a,b])=>x>=l&&x<r&&z>=a&&z<b)
export function airModel(){
 const levels=rooms.map(()=>0)
 function step(dt,people,door,side,suite=0){
  const source=levels.map(()=>0)
  for(const p of people){
   if(p[8]||p[15]!==23||!p[17]||p[16]<=0)continue
   const i=inside(p[0],p[2])
   if(i<0)continue
   source[i]+=.025+(p[11]===2&&p[12]>=1.45&&p[12]<2.65?.105:0)
  }
  rooms.forEach(([l,r,a,b],i)=>{
   const vent=i===0?door:i===1?side:i===4?suite:0
   const q=source[i]*Math.min(2.5,Math.sqrt(144/((r-l)*(b-a))))
   const decay=.017+.24*vent
   levels[i]=T.MathUtils.clamp(levels[i]*Math.exp(-dt*decay)+q*(1-levels[i]*.55)*dt,0,1)
  })
 }
 return {levels,step}
}
export function makeSmoke(parent,gpu,bulb){
 const {levels,step}=airModel()
 let map
 if(gpu){
  const c=document.createElement('canvas');c.width=c.height=96
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'#f0f5ff');g.addColorStop(.48,'#e5ebf87a');g.addColorStop(1,'#d9e5fa00')
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);map=new T.CanvasTexture(c)
 }
 const layers=rooms.map(([x,r,z,b])=>{
  const group=new T.Group();parent.add(group)
  const w=r-x,d=b-z,size=Math.min(w,d)*.65
  const count=Math.ceil(Math.max(w,d)/size)*(gpu?9:4)
  for(let j=0;j<count;j++){
   const mat=gpu?new T.SpriteMaterial({map,transparent:true,depthWrite:false}):new T.MeshBasicMaterial({color:0xe4eaf2,transparent:true,depthWrite:false})
   const puff=gpu?new T.Sprite(mat):bulb(0,0,0,1,1,1,mat,group)
   if(gpu)group.add(puff)
   puff.castShadow=false
   puff.scale.setScalar(size*(gpu?1:.39));puff.scale.y*=.35
   puff.position.set(x+size*.5+(w-size)*((j*.618)%1),1.6,z+size*.5+(d-size)*((j*.381+j*.15)%1))
  }
  return group
 })
 const veil=document.createElement('div')
 veil.style.cssText='position:fixed;inset:0;background:linear-gradient(#d5deed,#dfe6f044);pointer-events:none;opacity:0;z-index:2'
 document.body.append(veil)
 return (dt,time,people,door,side,cam,active,suite=0)=>{
  step(dt,people,door,side,suite)
  layers.forEach((g,i)=>{
   g.visible=active&&levels[i]>.035
   if(g.visible)g.children.forEach((p,j)=>{
    p.position.y=1.93+.39*Math.sin(time*.28+2.3*j)
    p.material.opacity=levels[i]*(gpu?.21:.068)*(.8+.2*Math.sin(time*.35+j))
    p.visible=p.material.opacity>.006
    if(gpu)p.material.rotation=.11*Math.sin(time*.23+j)
   })
  })
  veil.style.opacity=active?String((levels[inside(cam.x,cam.z)]||0)*.37):'0'
 }
}

