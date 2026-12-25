
import * as T from './three.js'

// Grade −110 m. Four retail floors at 4.30 m, then 29 floors at 3.20 m
// put the open deck of floor 34 at the game's datum (y=0).
// atlama havuzu: 34. katın tam altında, AVM çatısında
export const POOL={x:0,z:-18,w:24,d:12.4,y:-90.4,r:-92.8,g:-110}
// sağdaki ve soldaki çatı havuzları: aşağıdaki avlularla aynı ölçü
export const POOLS=[POOL,...[-27,26].map(x=>({x,z:-7+4*Math.cos(.083*x),w:11.4,d:26.4,y:-92.8+.333,r:-92.8,g:-110}))]
export function istMarina({parent,box,add,cyl,cones,round,glow,flush,ground,gpu}){
 const {sin,cos,PI}=Math
 const pearl=0xe7dece,stone=0xbab7b2,ink=0x253449,blue=0x2c5064,bronze=0xb98050,strip=0xffce79
 const base=ground+17.2
 const panes=[0x34566c,0x49687a,0x57758a,0x25455c,0x284c64]
 let seed=79
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 function sign(x,y,z,w,h,rot,title,line){
  const can=document.createElement('canvas');can.width=1280;can.height=256
  const ctx=can.getContext('2d')
  let grad=ctx.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#253748');grad.addColorStop(1,'#142437')
  ctx.fillStyle=grad;ctx.fillRect(0,0,1280,256)
  ctx.textAlign='center';ctx.fillStyle='#ffe7ab'
  ctx.font='500 115px Georgia, serif';ctx.fillText(title,640,135,1195)
  ctx.fillStyle='#fffbef';ctx.font='bold 46px Arial';ctx.fillText(line,640,217,1100)
  const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
  panel.position.set(x,y,z);panel.rotation.y=rot;parent.add(panel)
 }
 // The mall's front traces the coastal road, the residential decks step back.
 box(0,ground+8.31,19,242,16.6,90,ink)
 box(0,base-.22,19,242,.51,90.3,stone)
 for(let i=0;i<4;i++){
  let y=ground+i*4.3
  box(0,y+4.03,19,243.1,.46,91.45,pearl)
  for(let j=-40;j<=40;j++){
   let x=j*2.97
   for(let side of [-1,1]){
    const z=19+45.22*side
    let col=rand()<.3?0xe3b88e:panes[(j+i+82)%5]
    box(x,y+1.95,z,2.82,3.71,.4,col)
    if(j%4===0)box(x,y+2.12,z+side*.5,.48,4.22,.76,bronze)
    if(i<2&&side===-1&&j%3===2)glow(x,y+1.71,z-.26,2.65,2.62,.18,0xffda99)
   }
  }
  for(let s of [-1,1]){
   box(s*121.11,y+2,19,.39,3.69,90,blue)
   for(let j=0;j<=20;j++)box(s*121.5,y+1.96,-25+4.45*j,.71,3.91,.27,stone)
  }
  glow(0,y+3.71,-26.92,242,.074,.1,strip)
 }
 // Curved drop-off canopy, glazed entrances, bronze screen and shop signs
 const entry=25
 for(let i=-24;i<=24;i++){
  const a=i*.05
  let x=entry+16*sin(a),z=-24-5.2*cos(a)
  box(x,ground+6.04,z,.85,11.8,.48,panes[(i+25)%5])
  box(x,ground+6.26,z-1.42,.97,1.1,3.4,pearl)
  glow(x,ground+5.74,z-3.095,.97,.108,.18,0xffdd88)
  if(i%4===0)add(cyl,x,ground+2.87,z-2.82,.29,5.74,.29,bronze)
  if(i%2===0)box(x,ground+2.83,z-.37,.11,5.6,.18,bronze)
 }
 box(entry,ground+12.18,-28.68,34,5.92,2.13,ink)
 sign(entry,ground+12.3,-29.78,27.5,5.5,PI,'İ S T M A R İ N A','A L I Ş V E R İ Ş   M E R K E Z İ')
 for(let block of [-103,-62,-22,71,105]){
  for(let j=0;j<27;j++)box(block-8+j*.64,ground+10.88,-27.4,.342,10.7+.9*cos(j*.22),1.53,bronze)
  box(block,ground+5.13,-27.56,22,.36,2.64,pearl)
 }
 for(let [x,title]of [[-83,'S A H İ L'],[-42,'A T Ö L Y E'],[0,'K A R T A L'],[55,'T E R A S'],[89,'M A V İ']])
  sign(x,ground+6.8,-27.18,12,2.4,PI,title,'İ S T M A R İ N A')
 // Pool courtyards, skylights and landscaped roof
 for(let x of [-78,-27,26,78]){
  let z=-7+4*cos(.083*x)
  box(x,base+.15,z,13,.28,28,pearl)
  box(x,base+.307,z,11.4,.052,26.4,0x29abc0)
  for(let j=-3;j<=3;j++)for(let s of [-1,1]){
   box(x+8.37*s,base+.31,z+j*3.51,2.27,.34,1.14,0xf6f0dd)
   if(j%2===0){
    add(cyl,x+9.63*s,base+1.38,z+j*3.51,.082,2.69,.082,bronze)
    add(cones,x+9.63*s,base+2.95,z+j*3.51,3.3,.81,3.3,0xffe8b3)
   }
  }
  box(x,base+.36,43,13,.72,21,blue)
  for(let j=-4;j<=4;j++)box(x+1.35*j,base+.97-.076*abs(j),43,1.25,.64,20.51,0x789fa8)
 }
 {const p=POOL,h=2.75,y=base+h/2
  for(const s of [-1,1]){box(p.x+s*(p.w/2+.45),y,p.z,.9,h,p.d+1.8,pearl);box(p.x,y,p.z+s*(p.d/2+.45),p.w,h,.9,pearl);box(p.x+s*(p.w/2+.02),base+h-.16,p.z,.05,.3,p.d,0x1d7fa6);box(p.x,base+h-.16,p.z+s*(p.d/2+.02),p.w,.3,.05,0x1d7fa6)}
  for(const s of [-1,1]){box(p.x+s*(p.w/2+2.6),base+.6,p.z,3.4,1.2,p.d+1.8,0xb98a5a);box(p.x+s*(p.w/2+2.6),base+1.55,p.z-3,.95,.3,2.1,0xf6f0dd);box(p.x+s*(p.w/2+2.6),base+1.55,p.z+3,.95,.3,2.1,0xf6f0dd)}}
 for(let j=0;j<56;j++){
  let x=-118+j*4.27,z=-22.89+sin(.29*j);if(abs(x-POOL.x)<18.5)continue
  box(x,base+.16,z,4.4,.45,3.95,0x588060)
  add(cyl,x,base+1.24,z,.24,2.21,.24,bronze)
  add(round,x,base+2.89,z,2.71,3.31,2.91,rand()>.6?0x528249:0x276854)
 }
 flush()
 // Looking out over the sea, increasing X points west. The middle deck is playable.
 const designs=[
  [103,-1,31,'A',0],[51,4,33,'B',0],[0,6,37,'C',1],[-52,17,39,'D',1],[-104,24,36,'E',1]
 ]
 const shared=new T.MeshLambertMaterial({vertexColors:true})
 const colors=new Map()
 function col(hex){if(!colors.has(hex))colors.set(hex,new T.Color(hex).toArray());return colors.get(hex)}
 for(let [X,Z,count,name,wave]of designs){
  const own=X===0,N=gpu?52:28
  // Ribbons are split vertically to cull the lower floors from the rooftop.
  let verts=[],rgb=[]
  const finish=()=>{
   if(!verts.length)return
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
   let m=new T.Mesh(g,shared);parent.add(m);verts=[];rgb=[]
  }
  function quad(a,b,c,d,tint){
   const l=col(tint)
   verts.push(...a,...b,...c,...c,...d,...a)
   for(let k=0;k<6;k++)rgb.push(...l)
  }
  const pow=v=>Math.sign(v)*abs(v)**.78
  for(let i=0;i<count-4;i++){
   const y=own&&i>=30?3.78+(i-30)*3.2:base+i*3.2
   if(i===29&&own){
    // Reserve the lift landing and entrance on the playable storey.
    box(-7.26,1.85,16.1,3.44,3.71,15.91,ink)
    box(-4.05,1.85,18.36,2.96,3.71,11.29,ink)
    box(-3.91,1.88,8.57,10.14,3.63,.94,blue)
    for(let j=0;j<7;j++)box(-9,1.75,9.18+2.25*j,.115,3.26,2.14,panes[j%5])
    continue
   }
   const upper=i>=30,rx=own?(upper?8.4:9.82):wave?12.2:13.35,rz=own?(upper?11.28:15.71):15.3
   const mid=own?(upper?12.28:8.05):Z
   function point(j,h,d=0){
    let a=2*PI*j/N
    return [X+pow(sin(a))*(rx+d),y+h,mid-pow(cos(a))*(rz+d)]
   }
   function width(j){
    let a=j*2*PI/N
    return upper&&own?.72:wave?1.81+1.14*sin(2*a+i*.36)+.29*sin(3*a-i*.21):.65+.18*sin(2*a+i*.14)
   }
   for(let j=0;j<N;j++){
    const k=j+1,a=width(j),b=width(k)
    let isGold=i<7&&!wave||i<5&&wave
    let tint=isGold?[0xa67444,0xcc9a56,0xf3bd72,0xa56839][(j+i)%4]:[0x19455a,0x28647b,0x3e788c,0x568b9c,0x28576d][Math.floor((1+cos(4*PI*j/N+.16*i))*2)]
    if(rand()<.105)tint=rand()<.5?0xffdf9c:0xd49155
    quad(point(j,0),point(j,3.22),point(k,3.22),point(k,0),tint)
    quad(point(j,0,a),point(j,.33,a),point(k,.33,b),point(k,0,b),0xf1efe6)
    quad(point(j,.33),point(k,.33),point(k,.33,b),point(j,.33,a),stone)
    quad(point(j,.33,a),point(j,1.12,a),point(k,1.12,b),point(k,.33,b),isGold?0xaf784a:wave?0x27536b:0x265b73)
    if(wave||gpu)quad(point(j,1.12,a),point(j,1.24,a),point(k,1.24,b),point(k,1.12,b),0xd3e2e4)
    if(gpu||own||i>20)quad(point(j,0),point(j,0,a),point(k,0,b),point(k,0),0x7792a2)
    quad(point(j,1,.04),point(j,3.19,.04),point(j+.055,3.19,.04),point(j+.055,1,.04),0x1a364a)
   }
   if(i%5===4||i===28)finish()
  }
  finish()
  const top=base+(count-4)*3.2+(own?.58:0),z=own?12.28:Z
  if(!own)for(let s of [-1,1]){
   const x=X+s*(wave?12.7:14)
   box(x,(base+top)*.5,z+3,1.8,top-base,6,pearl)
   box(x+s*1.01,(base+top)*.5,z+3,.31,top-base,3.15,ink)
   glow(x+s*1.06,(base+top)*.5,z+.97,.23,top-base,.113,strip)
  }
  // Fill the top floor along the exact perimeter, including the projecting slab.
  const radiusX=own?9.22:wave?13.32:14.26,radiusZ=own?12.15:16.35
  for(let j=0;j<N;j++){
   const pt=(k,h)=>[X+pow(sin(2*PI*k/N))*radiusX,top+h,z-pow(cos(2*PI*k/N))*radiusZ]
   quad(pt(j,-.39),pt(j,.14),pt(j+1,.14),pt(j+1,-.39),pearl)
   quad([X,top+.14,z],pt(j+1,.14),pt(j,.14),[X,top+.14,z],stone)
   quad([X,top-.39,z],pt(j,-.39),pt(j+1,-.39),[X,top-.39,z],0x8898a2)
  }
  finish()
  const crown=new T.Mesh(new T.CylinderGeometry(1,1,1,44),new T.MeshLambertMaterial({color:pearl}))
  crown.scale.set(own?9.3:14.51,.48,own?11.94:16.34);crown.position.set(X,top,z);parent.add(crown)
  box(X,top+.49,z,own?13.2:18,.8,16,ink)
  box(X,top+1.63,z+2,8.9,2.1,9.25,stone)
  for(let s of [-1,1]){
   box(X+6*s,top+2.54,z+3,.153,4.28,.153,pearl)
   glow(X+6*s,top+4.83,z+3,.29,.28,.29,0xff493a)
  }
  if(name==='D'||name==='A')sign(X,top+1.73,z-8.03,9,1.8,PI,'D A P','İ S T M A R İ N A')
  flush()
 }
}
const abs=Math.abs

