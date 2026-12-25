
import * as T from './three.js'

// Split the author's joined Hair material at disconnected strand boundaries.
// Evaluate in head space once so the choices follow the original skin weights.
const parts=new WeakMap()
let jaw=[]
function beardSurface(face,head){
 // Clip the actual cheek triangles to the stubble line, offset along the face
 // normal. This stays flush through nodding, leaning and the second jump.
 const g=face.geometry,ix=g.index.array,out=[]
 const verts=Array.from({length:g.attributes.position.count},(_,i)=>
  head.worldToLocal(face.localToWorld(face.getVertexPosition(i,new T.Vector3()))).multiplyScalar(100))
 function clip(poly,dist){
  const result=[]
  poly.forEach((a,i)=>{
   const b=poly[(i+1)%poly.length],da=dist(a),db=dist(b)
   if(da>=0)result.push(a)
   if((da>=0)!==(db>=0))result.push(a.clone().lerp(b,da/(da-db)))
  })
  return result
 }
 for(let i=0;i<ix.length;i+=3){
  let tri=[verts[ix[i]],verts[ix[i+1]],verts[ix[i+2]]]
  tri=clip(tri,v=>v.z-.031)
  tri=clip(tri,v=>v.y+.021)
  tri=clip(tri,v=>.007+.77*Math.abs(v.x)-v.y)
  for(let j=2;j<tri.length;j++)for(const v of [tri[0],tri[j-1],tri[j]]){
   out.push(-v.x*1.019,v.y*1.016-.116,-v.z*1.018)
  }
 }
 return out
}
export function segmentHair(scene){
 scene.updateMatrixWorld(true)
 const hair=scene.getObjectByName('Adventurer_Head_4'),head=scene.getObjectByName('Head')
 jaw=beardSurface(scene.getObjectByName('Adventurer_Head_1'),head)
 const g=hair.geometry,ix=g.index.array,v=new T.Vector3(),map=new Map(),points=[]
 for(let i=0;i<g.attributes.position.count;i++){
  head.worldToLocal(hair.localToWorld(hair.getVertexPosition(i,v))).multiplyScalar(100)
  const key=v.toArray().map(a=>Math.round(a*1e6)).join()
  if(!map.has(key))map.set(key,{p:v.clone(),neighbours:new Set()})
  points.push(map.get(key))
 }
 for(let i=0;i<ix.length;i+=3){
  const tri=[points[ix[i]],points[ix[i+1]],points[ix[i+2]]]
  for(const a of tri)for(const b of tri)a.neighbours.add(b)
 }
 for(const p of map.values()){
  if(p.kind)continue
  const group=new Set([p]),box=new T.Box3()
  for(const q of group){box.expandByPoint(q.p);for(const w of q.neighbours)group.add(w)}
  const kind=box.max.y>.13?'hair':box.min.y>.025&&box.min.z>.09?'moustache':box.max.y<.025?'chin':'side'
  for(const q of group)q.kind=kind
 }
 parts.set(g,Array.from(ix,i=>points[i].kind))
}
// Sakal parçaları: hangi sakal tipinde hangi bölge görünür.
const BEARD={moustache:[1,2,3,5,8,9,10,11,13,15,16,17],chin:[1,3,5,7,9,10,11,15,17],side:[1,5,6,7,9,11,16,17]}
// Beden: [gövde en, gövde derinlik, göğüs, göbek, kol, bacak, kalça]
const BUILD=[[1,1,0,0,1,1,0],[.8,.8,0,0,.74,.8,0],[1,1,.26,0,1.25,1.12,0],[1,1,0,.17,1.1,1.1,.08],[1.3,1.26,0,.07,1.36,1.24,.08],[.68,.7,0,0,.62,.7,0],[1.12,1.1,.4,0,1.55,1.2,0],[.92,1,0,.1,.95,1.3,.18],[1,1,.45,0,1.2,1,0],[1.35,1.3,.2,.12,1.5,1.3,.1]]
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
export function fitModel(o,style){
 const g=o.geometry
 if(parts.has(g)){
  const kinds=parts.get(g),show=new Set()
  if(!style.cut&&![1,2,5,6].includes(style.hat))show.add('hair')
  for(const k in BEARD)if(BEARD[k].includes(style.beard))show.add(k)
  const indexes=Array.from(g.index.array).filter((_,i)=>show.has(kinds[i]))
  if(!indexes.length){o.visible=false;return}
  o.geometry=g.clone().setIndex(indexes);o.userData.shared=false
 }
 const body=o.name.startsWith('Adventurer_Body_'),legs=o.name.startsWith('Adventurer_Legs')
 const build=style.build||0
 if(!(body&&(style.gender||build))&&!(legs&&build))return
 // Bu dosya normalize edilmiş Z-yukarı bağlama koordinatları kullanır: x yan, -y ön, z dikey.
 const geom=o.geometry=o.geometry.clone(),p=geom.attributes.position
 o.userData.shared=false
 const skin=o.material.name==='Skin'
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const [tw,td,ch,be,ar,lg,hip]=BUILD[build]||BUILD[0]
  if(legs){
   x*=lg;y*=lg
   const top=smooth(z,.55,1);x*=1+hip*top;y*=1+hip*1.2*top
   p.setXYZ(i,Math.max(-1,Math.min(1,x)),Math.max(-1,Math.min(1,y)),z);continue
  }
  const ax=Math.abs(x),trunk=1-smooth(ax,.3,.42)
  if(style.gender){
   const falloff=1-smooth(ax,.18,.32),waist=Math.exp(-(((z+.12)/.128)**2))
   x*=1-.18*waist*falloff;y*=1-.12*waist*falloff
  }
  if(skin&&ax>.3){
   // Kol kesiti: kolun ekseni etrafında ölçekle
   const upper=1-smooth(ax,.55,.8),k=ar*(1+(ch>0?.3*upper:0)),yc=-.015,zc=.22
   y=yc+(y-yc)*k;z=zc+(z-zc)*k
  }else if(build){
   const chest=smooth(z,-.15,.2),belly=Math.exp(-(((z+.13)/.13)**2))*(1-smooth(ax,.05,.32))
   x*=1+(tw-1)*trunk;y*=1+(td-1)*trunk
   x*=1+ch*chest*trunk;y*=1+.6*ch*chest*trunk
   if(be){if(y<.02)y-=be*belly;else y+=.2*be*belly;x*=1+1.3*be*belly*trunk}
  }
  p.setXYZ(i,Math.max(-1,Math.min(1,x)),Math.max(-1,Math.min(1,y)),Math.max(-1,Math.min(1,z)))
 }
 p.needsUpdate=true;geom.computeVertexNormals()
}

export function groom(ctx,head,style,color,big){
 const {bulb,tube,mesh}=ctx, hair=color.hair, cut=style.cut
 const cap=[1,2,5,6].includes(style.hat)
 const add=(x,y,z,w,h,d,c=hair)=>bulb(x,y,z,w,h,d,c,head)
 const sweep=(x,y,z,w,h,d,r)=>{const o=add(x,y,z,w,h,d);o.rotation.z=r;return o}
 if((cut>0&&cut<6||big&&!cut)&&!cap){
  add(0,.052,.003,big?.127:.109,big?.116:.111,big?.134:.128)
  if(cut===4||cut===5){
   sweep(-.041,.065,-.058,.063,.034,.062,.56)
   sweep(.041,.065,-.058,.063,.034,.062,-.56)
  }
  add(0,.007,.078,big?.113:.097,.117,.067)
  for(const s of [-1,1])add(s*(big?.108:.089),.016,.007,.019,.06,.077)
  if(!cut||cut===3){
   sweep(-.034,.069,-.069,.074,.047,.048,.57)
   sweep(.06,.059,-.071,.05,.033,.049,-.74)
  }
  if(cut===2){
   for(let i=0;i<19;i++){
    const a=i*2.4,r=Math.sqrt((i+.2)/19)
    add(.093*r*Math.cos(a),.144-.065*r*r,.107*r*Math.sin(a),.043,.043,.042)
   }
  }
  if(cut===1)sweep(-.012,.09,-.061,.092,.035,.06,.16)
 }
 if(cut===3){
  add(0,-.04,.095,.116,.134,.061)
  for(const s of [-1,1])for(let j=0;j<3;j++)
   sweep(s*(.098+j*.003),-.055+j*.016,.061-j*.051,.025,.133,.052,s*.06)
 }
 if(cut===4||cut===5){
  add(0,.022,.099,.093,.09,.063)
  if(cut===5)add(0,cap?.067:.143,cap?.135:.086,.069,.064,.07)
  else{
   add(0,.051,.148,.047,.036,.043,'#c79456')
   for(let j=0;j<4;j++)sweep(.009*j,.026-.054*j,.174+.013*j,.046-j*.005,.067,.047,.13)
  }
 }
 if(!big){
  const lip=style.gender?'#a0524c':'#7a433a'
  for(const s of [-1,1]){
   tube([0,-.092,-.115],[s*.018,-.091,-.111],.0037,lip,head,.0034)
   tube([s*.018,-.091,-.111],[s*.028,-.088,-.107],.0035,lip,head,.0016)
   add(s*.044,.0003,-.114,.0026,.0026,.0024,'#ffefdc')
   if(style.gender)tube([s*.033,.004,-.118],[s*.063,.008,-.108],.0026,'#39252b',head,.001)
  }
  if(style.gender)add(0,-.096,-.113,.015,.0034,.0031,lip)
 }
 // Yeni saç stilleri (7: İbik, 8: Afro, 9: Uzun düz, 10: Rasta, 11: Yandan tıraş, 12: Kâkül)
 const k=big?1.15:1
 const stubble=()=>{const m=new T.MeshStandardMaterial({color:new T.Color(hair).lerp(new T.Color(color.skin),.5),roughness:.95});add(0,.048*k,.004,.113*k,.114*k,.131*k,m)}
 const base=()=>{add(0,.052*k,.003,.112*k,.113*k,.131*k);add(0,.007,.078*k,.099*k,.117*k,.068*k);for(const s of [-1,1])add(s*.091*k,.016,.007,.02*k,.06*k,.078*k)}
 if(cut>=7&&!cap){
  if(cut===7){
   stubble()
   for(let i=0;i<8;i++){const t=i/7;sweep(0,(.178+.026*Math.sin(t*3.1))*k,(-.08+.21*t)*k,.022*k,(.085-.025*t)*k,.038*k,0).rotation.x=-.5+t*1.1}
  }else if(cut===8){
   add(0,.075*k,.02*k,.168*k,.158*k,.168*k)
   for(let i=0;i<26;i++){const a=i*2.4,y=1-(i+.5)/26*1.25,r=Math.sqrt(Math.max(0,1-y*y));if(y<-.35&&Math.cos(a)<-.2)continue;add(.16*k*r*Math.sin(a),(.075+.15*y)*k,(.02+.16*r*Math.cos(a))*k,.05*k,.05*k,.05*k)}
  }else if(cut===9){
   base()
   add(0,-.04*k,.098*k,.112*k,.17*k,.06*k);add(0,-.17*k,.1*k,.1*k,.09*k,.045*k)
   for(const s of [-1,1]){sweep(s*.104*k,-.05*k,.02*k,.028*k,.15*k,.07*k,s*.05);add(s*.092*k,-.18*k,.035*k,.026*k,.06*k,.05*k)}
   sweep(-.03*k,.085*k,-.085*k,.085*k,.04*k,.05*k,.35)
  }else if(cut===10){
   base()
   for(let i=0;i<18;i++){
    const a=-1.9+i*(3.8/17),sx=Math.sin(a)*.11*k,sz=Math.cos(a)*.1*k+.01,len=(.25+.06*Math.cos(i*1.7))*k
    tube([sx,.03*k,sz],[sx*1.3,.03*k-len,sz*1.2+.02],.016*k,hair,head,.014*k)
    add(sx*1.3,.03*k-len,sz*1.2+.02,.016*k,.02*k,.016*k,'#b9934c')
   }
  }else if(cut===11){
   stubble()
   add(0,.112*k,-.005,.094*k,.06*k,.118*k)
   sweep(0,.128*k,-.07*k,.075*k,.05*k,.06*k,0).rotation.x=-.5
  }else if(cut===12){
   base()
   for(let i=-3;i<=3;i++)add(i*.024*k,.062*k,-.103*k,.016*k,.04*k,.016*k)
   for(const s of [-1,1])for(let j=0;j<3;j++)sweep(s*(.1+j*.003)*k,(-.045+j*.016)*k,(.055-j*.05)*k,.025*k,.13*k,.05*k,s*.06)
   add(0,-.035*k,.095*k,.114*k,.128*k,.06*k)
  }
 }
 // Saç 13-25
 if(cut>=13&&!cap){
  const H=(x,y,z,w,h,d,c)=>add(x*k,y*k,z*k,w*k,h*k,d*k,c)
  if(cut===13){base();for(let i=0;i<16;i++){const a=i*2.4,r=Math.sqrt((i+.5)/16),x=.085*r*Math.cos(a),z=.1*r*Math.sin(a)-.01,y=.13-.05*r*r;const c=mesh(new T.ConeGeometry(.022*k,.075*k,6),hair,x*k,(y+.03)*k,z*k,head);c.rotation.set(z*4,0,-x*4)}}
  if(cut===14){base();H(0,.02,.105,.11,.11,.06);H(0,-.11,.11,.095,.09,.05);for(const s of [-1,1])H(s*.06,-.14,.1,.04,.08,.04)}
  if(cut===15){base();for(const s of [-1,1]){H(s*.1,-.03,.0,.035,.12,.1);H(s*.085,-.1,-.02,.03,.04,.07)}H(0,-.04,.095,.115,.13,.065);H(0,.07,-.09,.1,.04,.05)}
  if(cut===16){base();for(const s of [-1,1]){H(s*.075,.15,.03,.045,.045,.045);tube([s*.075*k,.12*k,.03*k],[s*.075*k,.15*k,.03*k],.012*k,'#e2b85c',head)}}
  if(cut===17){base();for(const s of [-1,1])for(let j=0;j<7;j++)H(s*(.095-.003*j),-.02-.035*j,-.035-.006*j,.024-.0012*j,.026,.024-.0012*j)}
  if(cut===18){base();sweep(-.04*k,.1*k,-.07*k,.1*k,.045*k,.07*k,.45);H(.07,.08,-.06,.05,.04,.06)}
  if(cut===19){stubble()}
  if(cut===20){base();for(let j=0;j<6;j++){const w=.012*Math.sin(j*1.7);H(w,-.02-.045*j,.105+.008*j,.11-.006*j,.04,.05);for(const s of [-1,1])H(s*(.1+w),-.02-.04*j,.03+.01*j,.026,.04,.06)}}
  if(cut===21){base();H(0,.15,.06,.05,.045,.05);for(let j=0;j<6;j++)H(.004*Math.sin(j),.13-.05*j,.12+.025*j,.034-.002*j,.04,.032-.002*j)}
  if(cut===22){base();H(0,.12,.13,.095,.09,.085);for(let i=0;i<10;i++){const a=i*2.4;H(.06*Math.cos(a),.12+.05*Math.sin(a*1.3),.14+.04*Math.sin(a),.035,.035,.035)}}
  if(cut===23){base();for(let i=0;i<24;i++){const a=i*2.4,r=Math.sqrt((i+.2)/24);H(.09*r*Math.cos(a),.15-.05*r*r,.105*r*Math.sin(a),.03,.026,.03)}}
  if(cut===24){base();H(0,-.04,.1,.11,.15,.06);H(0,.15,.07,.045,.04,.045)}
  if(cut===25){base();sweep(.02*k,.03*k,-.1*k,.1*k,.075*k,.04*k,-.35);H(-.06,-.01,-.095,.03,.06,.02)}
 }
 // Sakal 10-17 ek parçaları
 const bz=big?-.1:-.088,by=big?-.04:-.071
 if(style.beard===10){const c=mesh(new T.ConeGeometry(.03,.09,8),hair,0,big?-.16:-.15,bz,head);c.rotation.x=Math.PI}
 if(style.beard===11){add(0,big?-.16:-.14,bz,.06,.075,.05);for(const s of [-1,1])for(let j=0;j<5;j++)add(s*.025,(big?-.19:-.17)-.03*j,bz-.005,.012,.018,.012)}
 if(style.beard===12)for(const s of [-1,1]){sweep(s*.02,by,big?-.122:-.118,.022,.007,.009,-.2*s);tube([s*.03,by,big?-.118:-.114],[s*.035,by-.12,big?-.11:-.106],.0045,hair,head,.002)}
 if(style.beard===13){add(0,by+.005,big?-.123:-.119,.05,.016,.016)}
 if(style.beard===14){add(0,big?-.07:-.104,big?-.12:-.112,.01,.012,.006)}
 if(style.beard===15)for(const s of [-1,1])add(s*.032,by-.025,big?-.116:-.11,.008,.028,.009)
 if(style.beard===17){add(0,big?-.17:-.15,bz+.005,.085,.1,.07);add(0,big?-.24:-.22,bz+.01,.06,.06,.05)}

 // Uzun sakal ve pala bıyık ek parçaları
 if(style.beard===5)for(const [y,w] of big?[[-.15,.062],[-.2,.048]]:[[-.135,.05],[-.185,.04]])add(0,y,big?-.1:-.088,w,w*1.25,w*.9)
 if(style.beard===8)for(const s of [-1,1]){sweep(s*.034,big?-.04:-.071,big?-.122:-.118,.03,.01,.012,-.25*s);sweep(s*.062,big?-.03:-.062,big?-.118:-.112,.012,.022,.01,.5*s)}

 if(big&&style.beard&&style.beard!==4&&style.beard!==14&&style.beard!==12){
  if(BEARD.moustache.includes(style.beard))for(let s of [-1,1])sweep(.021*s,-.038,-.114,.028,.012,.012,-.18*s)
  if(BEARD.chin.includes(style.beard))add(0,-.094,-.092,.054,.031,.035)
  if(BEARD.side.includes(style.beard))for(let s of [-1,1])sweep(.064*s,-.067,-.076,.024,.062,.035,-.48*s)
 }
 if(style.beard===4||style.beard===9){
  const tint=new T.Color(hair).lerp(new T.Color(color.skin),.46)
  const mat=new T.MeshStandardMaterial({color:tint,roughness:.92,side:T.DoubleSide})
  if(big){
   for(const s of [-1,1])sweep(.063*s,-.078,-.086,.022,.046,.037,-.61*s).material=mat
   add(0,-.101,-.09,.061,.021,.032,mat)
  }else{
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(jaw,3));geo.computeVertexNormals()
   mesh(geo,mat,0,0,0,head)
  }
 }
}

