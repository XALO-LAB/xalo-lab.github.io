
import * as T from './three.js'
import {createNoise2D} from './simplex.js'

// Local metres. The water is to the south (−Z), Pendik is east (−X).
const {abs,cos,sin,PI,floor,max,min}=Math
export function seedStream(s){
 let m=(s>>>0)||113
 return ()=>{m=(Math.imul(m,1664525)+1013904223)>>>0;return m/4294967296}
}
const noise=createNoise2D(seedStream(34))
export function neighborhood(ix,iz){
 // Streamable lots. Positions do not depend on generation order, renderer or camera.
 const rand=seedStream(Math.imul(ix+401,2654435761)^Math.imul(iz+327,1597334677)),lots=[]
 for(let j=0;j<4;j++)for(let k=0;k<4;k++){
  let x=ix*88+j*20+13+rand()*3,z=iz*88+k*20+14+rand()*3
  const coastal=z<118
  if(z<0||abs(z-94)<27||coastal&&x>-311&&x<156||coastal&&x>227&&x<365)continue
  if(x>-237&&x<-95&&z<199||abs(x)<69&&z<170||x>87&&x<155&&z<163||abs(x-214)<13&&z<90)continue
  const influence=noise(x/180,z/211)
  if(rand()<.1||influence<-.61)continue
  let floors=3+floor(rand()*5+max(0,influence*6))
  if(j===0&&k===0&&rand()>.6)floors+=10+floor(rand()*8)
  const kind=floor(rand()*6),w=11+4*rand(),d=11+4*rand()
  lots.push({x,z,w,d,floors,kind,roof:floors<10&&rand()<.8,h:floors*3.04,style:floor(rand()*9)})
 }
 return lots
}
const wallPalette=[0xdcc4b6,0xe6d7c8,0xbac8ce,0xd7ac94,0xb4785f,0xe9d8b8,0xbab2aa,0xd5dada,0xc8b8ad]
const terracotta=[0x984830,0xb86246,0x9e4932,0xba6446,0x863c31,0xca724a]
const glass=[0x405771,0x49627b,0x596477,0x27475e,0x396778,0x4d5669]
export function kartal({parent,gpu,ground:G,box,glow,round,cones,cyl,add,flush,sign}){
 const rand=seedStream(4122),park=[0x2e5c49,0x4c8256,0x517444,0x28533c],concrete=0xcab8a5,rail=0x4b5260,bright=0xffda87
 function tree(x,z,size=1){
  let h=(2.88+rand()*2.56)*size
  box(x,G+h*.298,z,.27,h*.55,.23,0x694432)
  add(rand()>.56?cones:round,x,G+h*.71,z,h*.66,h*.87,h*.69,park[floor(rand()*4)])
 }
 // A single mipmapped atlas preserves window rhythm at skyline distances.
 // Columns represent local facade types. Reserve column 6 for untextured faces.
 const atlas=document.createElement('canvas')
 atlas.width=1024;atlas.height=1024
 const pen=atlas.getContext('2d')
 function rect(x,y,w,h,color){pen.fillStyle=color;pen.fillRect(x,y,w,h)}
 rect(0,0,1024,1024,'#fff')
 const tilesRand=seedStream(517)
 for(let i=0;i<6;i++)for(let floor=0;floor<32;floor++){
  let x=i*128,y=floor*32,n=[4,3,4,3,5,4][i],bay=114/n
  rect(x+3,y,122,2,'#d9d4ce')
  rect(x+5,y+2,118,2,'#f4f0e9')
  for(let j=0;j<n;j++){
   let a=x+7+bay*j,b=bay*(i===4?.94:.78)
   let lit=tilesRand()<.125
   rect(a,y+6,b,20,'#aca7a4')
   rect(a+1,y+7,b-2,17,lit?'#ffd89f':tilesRand()<.3?'#6e8798':'#4e667c')
   if(!lit)rect(a+2,y+8,b-4,3,'#8599a7')
   rect(a+b*.52,y+7,1.5,18,'#d6d1c9')
   if(j===i%n||i===3&&j===2){
    rect(a-1,y+18,b+2,10,'#8095a5');rect(a-1,y+18,b+2,1,'#384b5b')
    rect(a-2,y+27,b+4,3,'#ece8dc')
   }
  }
  if(i%2===1)rect(x+4,y,4,32,'#9e978f')
 }
 const facade=new T.CanvasTexture(atlas);facade.colorSpace=T.SRGBColorSpace
 const nearMat=new T.MeshLambertMaterial({vertexColors:true})
 const skylineMat=new T.MeshLambertMaterial({vertexColors:true,map:facade})
 const facadePixels=gpu?null:new Uint32Array(pen.getImageData(0,0,1024,1024).data.buffer)
 const colour=new Map()
 function tone(c,v){
  if(!colour.has(c))colour.set(c,new T.Color(c).toArray())
  let k=colour.get(c);return [k[0]*v,k[1]*v,k[2]*v]
 }
 const tiles=new Map()
 function buildTile(lots,quality){
  let vs=[],cs=[],uv=[]
  function quad(a,b,c,d,color,ambient=1,facadeIndex=-1,levels=1){
   let k=tone(color,ambient)
   vs.push(...a,...b,...c,...c,...d,...a)
   for(let i=0;i<6;i++)cs.push(...k)
   if(quality<2){
    if(facadeIndex<0)for(let i=0;i<6;i++)uv.push(.91,.5)
    else {
     let left=(facadeIndex+.033)/8,right=(facadeIndex+.967)/8,top=1,bottom=1-levels/32
     uv.push(left,bottom,right,bottom,right,top,right,top,left,top,left,bottom)
    }
   }
  }
  for(let {x,z,w,d,h,floors,kind,style,roof}of lots){
   let a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2
   let wall=wallPalette[style],pane=glass[kind],trim=kind%2?0xf1dfc2:0x665d59
   const dirs=[[[a,l],[a,r]],[[a,r],[b,r]],[[b,r],[b,l]],[[b,l],[a,l]]]
   for(let f=0;f<4;f++){
    const [[x0,z0],[x1,z1]]=dirs[f]
    let X=x1-x0,Z=z1-z0,length=Math.hypot(X,Z)
    function panel(start,finish,low,high,c,t=0,atlasIndex=-1){
     const p=(s,y)=>[x0+X*s-Z*t/length,y,z0+Z*s+X*t/length]
     quad(p(start,low),p(finish,low),p(finish,high),p(start,high),c,f%2?1:.82,atlasIndex,floors)
    }
    panel(0,1,0,h,wall,0,kind)
    const street=f===3||f===0
    if(quality<2){
     if(quality===1&&street)panel(.012,.05,0,h,trim,.13)
     continue
    }
    for(let y=0;y<floors;y++){
     let top=y*3.04
     {
      const bay=kind%2?3:4
      for(let q=0;q<bay;q++){
       const e=.033+q*.94/bay,finish=e+(kind===4?.92:.69)/bay
       let light=sin(x*1.26+z*q+7.13*y)> .875
       panel(e,finish,top+.79,top+2.59,light?0xffd394:pane,.081)
       if(quality===3)panel((e+finish)/2-.007,(e+finish)/2+.007,top+.79,top+2.59,trim,.105)
      }
      if(street){
       let margin=kind===3||kind===5?.05:kind===2?.59:.28
       panel(margin,min(.95,margin+.35),top+.15,top+1.01,trim,.93)
       panel(margin-.01,min(.97,margin+.36),top+.06,top+.26,0xe7d8cf,1.01)
       if(quality===3){
        let l=margin-.01,r=min(.97,margin+.36)
        const vert=(s,y,depth)=>[x0+X*s-Z*depth/length,top+y,z0+Z*s+X*depth/length]
        quad(vert(l,.27,1),vert(r,.27,1),vert(r,.27,0),vert(l,.27,0),0x918475)
        quad(vert(l,.06,0),vert(r,.06,0),vert(r,.06,1),vert(l,.06,1),0x8e867e)
        for(let e of [l,r])quad(vert(e,.1,0),vert(e,.1,1),vert(e,1,1),vert(e,1,0),0xb4ac9a)
       }
      }
     }
    }
    panel(0,.043,0,h,trim,.128);panel(.957,1,0,h,trim,.128)
    if(street&&quality===3){
     panel(.13,.84,2.74,3.04,terracotta[kind],.55)
     panel(.41,.59,.01,2.46,0x2f4756,.187)
     panel(.497,.507,.01,2.46,0xe3d0ac,.204)
    }
   }
   if(roof){
    let h1=h+2.4,u=[x-w*.16,h1,z],v=[x+w*.16,h1,z]
    quad([a,h,l],[a,h,r],u,u,terracotta[kind])
    quad([a,h,r],[b,h,r],v,u,terracotta[kind],1.26)
    quad([b,h,r],[b,h,l],v,v,terracotta[kind])
    quad([b,h,l],[a,h,l],u,v,terracotta[kind],1.19)
   }else{
    quad([a,h,l],[a,h,r],[b,h,r],[b,h,l],0xadaca7)
    if(quality>0){
     const corners=[[x-3,z-3],[x-3,z+3],[x+3,z+3],[x+3,z-3]]
     for(let t=0;t<4;t++){
      let [s,u]=corners[t],[l,k]=corners[(t+1)%4]
      quad([s,h,u],[l,h,k],[l,h+1.6,k],[s,h+1.6,u],0x968e83)
     }
     quad([x-3,h+1.6,z-3],[x-3,h+1.6,z+3],[x+3,h+1.6,z+3],[x+3,h+1.6,z-3],0xd7cabe)
    }
   }
  }
  if(!vs.length)return null
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vs,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));geo.computeVertexNormals()
  if(uv.length)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  let m=new T.Mesh(geo,quality<2?skylineMat:nearMat)
  if(uv.length&&!gpu){m.userData.atlas=true;m.userData.pixels=facadePixels}
  m.position.y=G;geo.computeBoundingSphere();parent.add(m)
  return m
 }
 // District streaming. Keep the cheap silhouette mesh around, allocate window and
 // balcony meshes for near tiles, and release those that leave the active radius.
 for(let i=-9;i<9;i++)for(let j=0;j<9;j++){
  let lots=neighborhood(i,j)
  if(!lots.length)continue
  let x=i*88+44,z=j*88+44
  tiles.set(i+':'+j,{x,z,lots,mesh:buildTile(lots,0),quality:0})
 }
 const grass=0x768554
 box(0,G-1.66,373,1740,3.31,806,0xb5ac9a)
 for(let k=-9;k<=9;k++){
  if(k<=-4||k>=2)box(k*88,G+.018,26,8,.075,114,rail)
  box(k*88,G+.015,k===-2?509:470,7.6,.067,k===-2?624:704,rail)
  if(k>1)box(0,G+.125,k*88,1650,.067,7.26,rail)
 }
 // Distant wooded slopes. A continuous rolling ridgeline avoids angular caps.
 const ridge=[],ridgeColors=[]
 for(let i=0;i<=104;i++)for(let j=0;j<19;j++){
  let x=(i-52)*24,z=758+j*21
  let h=max(0,1-abs(j-11)/10)*(110+54*sin(.006*x)+32*noise(x*.004,z*.003)+13*noise(x*.016,z*.012))
  ridge.push(x,G-5+h,z)
  ridgeColors.push(...tone(j<8?0x4b695e:0x456570,.88+.16*noise(.018*x,.014*z)))
 }
 let ix=[]
 for(let i=0;i<104;i++)for(let j=0;j<18;j++){
  const a=i*19+j;ix.push(a,a+1,a+20,a+20,a+19,a)
 }
 let hills=new T.BufferGeometry()
 hills.setAttribute('position',new T.Float32BufferAttribute(ridge,3))
 hills.setAttribute('color',new T.Float32BufferAttribute(ridgeColors,3))
 hills.setIndex(ix);hills.computeVertexNormals()
 parent.add(new T.Mesh(hills,nearMat))
 flush()
 // Rows of medians, pavement, lamp standards and roadside plane trees.
 for(let z of [176,264,352,440,528,616,704]){
  for(let s of [-1,1])box(0,G+.096,z+4.61*s,1584,.146,1.84,0xd2c1a6)
  for(let x=-787;x<=787;x+=11){
   box(x,G+.183,z,4.54,.045,.183,0xe4d6b0)
   if(abs(x%88)<8)continue
   if(z<=352||gpu)tree(x,z+6.09,1.25+rand()*.62)
  }
  flush()
 }
 for(let x=-340;x<345;x+=9){
  box(x,G+.46,74,4.3,.14,.17,0xf9ebcc)
  if(abs(x+129)<5||abs(x-132)<6)continue
  if(abs(x)<200){
   box(x,G+2.71,68,.17,5.29,.17,rail)
   glow(x,G+5.55,68,.42,.61,.47,bright)
  }
 }
 for(let x=-306;x<426;x+=14.6){
  if(abs(x+129)<5||abs(x-132)<6)continue
  tree(x,65.9,.88)
 }
 for(let x of [-132,-85,100,139]){
  for(let k=0;k<4;k++){
   const z=118+k*13
   box(x,G+.09,z,17,.19,10,0x829561)
   for(let j=-1;j<=1;j++)tree(x+j*5,z+rand()*3,1.22)
  }
 }
 flush()
 // Coastal park, pedestrian and cycle paths on the sea side of the boulevard.
 box(0,G-.48,-68,1600,1.02,42,grass)
 for(let z of [-54,-77.2,-85.2])box(0,G+.064,z,1590,.092,z===-77.2?3.6:4.54,z===-77.2?0x537f80:0xd7b797)
 for(let i=-48;i<=48;i++){
  let x=i*9.34
  box(x,G+.092,-77.2,3.35,.046,.124,0xffe6bc)
  if(i%4===0&&abs(x+35)>11)box(x,G+.077,-65,2.15,.11,27.43,concrete)
  else if(i%4!==0)for(let j=0;j<(gpu?4:2);j++){
   let px=x+rand()*7-3,pz=-57-rand()*16,size=.7+rand()*.6
   if(abs(px+35)<11||[-132,0,115].some(center=>abs(px-center)<13&&abs(pz+65)<8.7))continue
   tree(px,pz,size)
  }
  if(i%2===0){
   box(x,G+1.65,-82,.13,3.31,.13,0x364856);glow(x,G+3.36,-82,.45,.48,.45,bright)
   box(x,G+.57,-80,2.05,.33,.65,0x925737)
  }
 }
 for(let x of [-132,0,115]){
  box(x,G+.16,-65,21,.11,11.5,0x477771)
  box(x,G+.228,-65,.109,.028,10.55,0xfff6dd)
  for(let k=0;k<18;k++){
   let angle=k*PI/9
   box(x+1.59*sin(angle),G+.229,-65+1.59*cos(angle),.61,.028,.106,0xfff6dd,angle)
  }
  for(let s of [-1,1]){
   box(x,G+.23,-65+s*5.23,20,.041,.091,0xfff6dd)
   box(x+9.39*s,G+1.77,-65,.135,3.28,.135,0x35646e)
   box(x+9.1*s,G+3.45,-65,.21,1.19,1.93,0xf5ebdd)
   box(x+8.02*s,G+.225,-65,3.84,.018,3.28,0xbb7757)
   for(let z of [-1.7,1.7])box(x+8*s,G+.243,-65+z,3.96,.023,.098,0xfff6dd)
   box(x+9.93*s,G+.235,-65,.112,.027,10.53,0xfff6dd)
   box(x+6.1*s,G+.235,-65,.112,.027,3.42,0xfff6dd)
   for(let k=0;k<12;k++)box(x+8.68*s+.31*cos(k*PI/6),G+3.12,-65+.31*sin(k*PI/6),.07,.081,.183,0xd6502f,k*PI/6)
  }
 }
 flush()
 // The old industrial plot east of the complex stays open, with grass, trees and dirt tracks.
 box(-215,G+.062,16,161,.141,97,0xa3a069)
 for(let i=0;i<7;i++){
  box(-213+i*1.34,G+.153,9+i*6.54,124-i*5,.065,3.85,0xbdb087,.046*i)
 }
 for(let i=0;i<88;i++){
  tree(-137-rand()*155,i%2===0?51+rand()*9:-29+rand()*8,1.39)
  if(i%3===0)tree(-271+rand()*16,-12+rand()*57,1.1)
 }
 for(let j=0;j<14;j++){
  let x=-163-6*j
  box(x,G+.37,-5,4,.69,1.96,0x948b7b)
 }
 // Civic and hospital buildings on the north side
 for(let [x,z,w,h,d] of [[-170,154,56,28,34],[-206,149,21,17,27],[27,133,45,16,26],[-35,139,38,22,24]]){
  box(x,G+h*.5,z,w,h,d,0xe2ded3)
  for(let j=2;j<h;j+=3.8)box(x,G+j,z,w+.19,1.9,d+.16,0x3c6273)
  box(x,G+h+.4,z,w+.91,.8,d+1,0xd2cdbf)
  box(x,G+h*.45,z-d/2,7,h*.9,2,0x93b9bf)
 }
 box(-170,G+24,135.91,5,1.34,.32,0xbc3829);box(-170,G+24,135.91,1.34,5,.33,0xbc3829)
 flush()
 // Yunus railway corridor, platforms and catenary.
 box(0,G+.12,94,1630,.38,25,0x827f77)
 box(0,G+.18,74,1630,.48,9.8,0x495262)
 for(let z of [89,96,102]){
  for(let s of [-1,1])box(0,G+.539,z+s*.87,1610,.16,.13,0xc7c8c7)
 }
 for(let i=-18;i<=17;i++){
  let x=i*26
  box(x,G+4.26,83,.23,8.53,.23,rail)
  box(x,G+4.26,105,.23,8.53,.23,rail)
  box(x,G+8.31,94,.24,.17,22.34,rail)
  for(let j=0;j<6;j++)tree(x+j*4+rand(),110+rand()*4,.9)
  for(let at of [89,96,102])box(x,G+7.61,at,26.03,.064,.064,0x3a464e)
  if(abs(x+137)<128)for(let j=0;j<26;j++)box(x+j,G+.38,95.5,.23,.132,16.3,0x61584d)
 }
 for(let z of [85,99]){
  box(-139,G+.92,z,107,1.57,3.71,concrete)
  box(-139,G+5.16,z,91,.47,4.47,0xd4d9db)
  box(-139,G+5.17,z-2.27,91,.26,.11,0x256180)
  box(-139,G+1.73,z+1.54,106,.06,.25,0xffc652)
  for(let x=-179;x<-98;x+=9){
   box(x+2.2,G+2.1,z,2.91,.21,.65,0x40687c)
   box(x+2.2,G+2.49,z-.31,2.91,.71,.104,0x36637d)
   glow(x,G+4.82,z,4.8,.15,.22,0xfff2c2)
   box(x+2.2,G+5.48,z,.12,.2,4.22,rail)
  }
  for(let x=-180;x<-96;x+=9)box(x,G+3.38,z,.36,3.51,.36,rail)
 }
 sign(-139,G+3.89,82.86,7.5,1.5,PI,'Y U N U S','M A R M A R A Y')
 flush()
 // Working port toward Kartal: quay, container stacks and gantries
 box(299,G-.45,-125,127,1.35,97,0x9b9083)
 for(let i=0;i<47;i++){
  let x=254+floor(i/5)*9.66,z=-112-i%5*5.92
  for(let k=0;k<(i%7===1?3:i%4===2?2:1);k++){
   let y=G+1.53+2.63*k
   box(x,y,z,8.3,2.56,4.25,[0x994538,0x346579,0x5c8368,0xb98b51][(i+k)%4])
   box(x,y+1.3,z,8.33,.097,4.26,0x627383)
   box(x,y+1.35,z,7.5,.032,3.7,[0xb96b52,0x4d7887,0x719676,0xd49a5b][(i+k)%4])
   for(let side of [-1,1]){
    box(x+side*4.17,y,z,.09,2.56,.106,0x9eaca6)
    if(i%5===4||gpu)for(let f=-5;f<=5;f++)box(x+f*.76,y,z+side*2.14,.084,2.35,.092,0x434752)
   }
  }
 }
 for(let z of [-144,-150,-169])box(299,G+.262,z,124,.06,.19,0xf5d598)
 for(let i=0;i<23;i++){
  box(239+i*5.51,G+.28,-147,3.12,.12,.17,0xfcf5d7)
  box(239+i*5.51,G+.18,-173.6,1.85,2.27,.61,0x2a353d)
 }
 for(let x of [261,305,324]){
  box(x,G+.78,-148,10,.71,2.42,rail)
  box(x-4,G+1.81,-148,2.41,2.7,2.45,0xf6e9d8)
  box(x-4.17,G+2.38,-148,2.22,.83,2.53,0x253849)
  for(let k of [-4,1.71,3.65])box(x+k,G+.66,-148,.81,.85,2.53,0x27313a)
 }
 const bars=[]
 function beam(start,end,radius,color){
  let d=new T.Vector3(...end).sub(new T.Vector3(...start))
  const o=new T.Object3D()
  o.position.set(...start).addScaledVector(d,.5);o.scale.set(radius,d.length(),radius)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.updateMatrix()
  bars.push([o.matrix,color])
 }
 for(let x of [249,297,343]){
  for(let s of [-1,1])box(x+5*s,G+11,-159,.64,21,1.5,0xce6330)
  box(x,G+22,-161,13.52,1.23,4.55,0xcc6432)
  box(x,G+23,-170,2.06,1.39,36.1,0xe48c3d)
  box(x,G+25,-156,3.4,3.03,4.12,0xfad8a9)
  box(x,G+28,-163,.8,10,.78,0xdf762c)
  box(x,G+25.5,-156,3.49,1.27,4.2,0x304a5c)
  for(let s of [-1,1]){
   beam([x+s*5,G+4,-159],[x-s*5,G+16,-159],.42,0xbb552e)
   beam([x,G+33,-163],[x,G+23,s===1?-187:-153],.15,0x283a43)
   box(x+s*.66,G+16.71,-184,.094,11.61,.11,inkColor())
   box(x+s*5,G+1.03,-159,1.42,1.69,4,inkColor())
   for(let k=1;k<13;k++)box(x+s*1.11,G+24,-153-k*2.62,.16,1.55,.17,0xf1a04b)
   box(x+s*1.11,G+24.84,-170,.14,.18,36,0xffaa46)
  }
  box(x,G+10.95,-184,6,.66,1.19,0xfbaa42)
  glow(x,G+33.19,-163,.46,.48,.47,0xfd5538)
 }
 const rig=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),bars.length)
 bars.forEach(([m,c],i)=>{rig.setMatrixAt(i,m);rig.setColorAt(i,new T.Color(c))});parent.add(rig)
 function inkColor(){return 0x293345}
 box(298,G+2.2,-187,102,5.83,18.74,0x77362f);box(298,G+5.16,-187,101,.64,18.52,0x273845)
 box(337,G+10.77,-187,16,10.75,14,0xe7e6dc)
 box(337,G+14.51,-187,16.2,1.83,14.21,0x2c4055)
 for(let j=-3;j<=3;j++)box(337+j*2.3,G+14.51,-187,.26,1.93,14.25,0xf2ebda)
 box(337,G+16.36,-187,17,.53,14.74,0xf4eee2)
 box(336,G+20.8,-187,.33,8.91,.35,rail)
 box(336,G+22.83,-187,4.61,.29,.34,0xeeeeed)
 for(let j=0;j<25;j++)box(249+j*4,G+6.09,-196,.1,1.42,.11,0xfef5d8)
 box(298,G+6.82,-196,100,.09,.12,0xe6d8c7)
 for(let j=-4;j<=3;j++)box(291+j*9,G+7.56,-187,8.2,4.59,15,terracotta[abs(j)])
 flush()
 const train=new T.Group();parent.add(train)
 const coachMat=new T.MeshLambertMaterial()
 function convoy(parts){
  let m=new T.InstancedMesh(new T.BoxGeometry(),coachMat,parts.length)
  let o=new T.Object3D()
  parts.forEach(([x,y,z,w,h,d,k],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(k))})
  train.add(m)
 }
 let cars=[]
 for(let i=0;i<5;i++){
  let x=i*17.9
  cars.push([x,2.68,0,17.26,3.41,3.22,0xeae8df],[x,1.31,0,17.34,.46,3.27,0x478b87],[x,2.06,0,17.27,.21,3.28,0x26416a],[x,4.42,0,16.89,.28,2.87,rail])
  for(let k=-4;k<=4;k++)cars.push([x+k*1.83,3.15,0,1.51,1.19,3.29,0x1c354a])
 }
 convoy(cars)
 // Traffic follows road centre lines, independent of the frame rate.
 // Separate lane ranges keep cars on pavement and out of station platforms.
 const routes=[
  [0,74,-770,770,56],[0,176,-772,772,45],
  [1,-129,-30,71,7],[1,132,-30,71,7],
  ...[264,352,440,528,616].map(z=>[0,z,-775,775,32]),
  ...[-440,-264,-88,88,176,352].map(x=>[1,x,185,766,15])
 ]
 const specs=[],o=new T.Object3D()
 for(let [axis,road,start,end,n]of routes)for(let j=0;j<n;j++){
  let s=j%2===0?1:-1,len=end-start
  specs.push([axis,road,start,end,s,len*(j+.5+rand()*.37)/n,5.42+(abs(road)%7)*.61+s*.41])
 }
 const traffic=new T.InstancedMesh(new T.BoxGeometry(),coachMat,specs.length*4)
 specs.forEach((_,i)=>{
  ;[wallPalette[i%9],0x2b465b,i%3?0xfde2ae:0xfcb439,0x343544].forEach((c,k)=>traffic.setColorAt(i*4+k,new T.Color(c)))
 })
 traffic.frustumCulled=false;parent.add(traffic)
 let lastX=-999,lastZ=-999
 return (time,camera)=>{
  let t=time%84,dist=t<37?-572+t*10.76:t<45?-173:-173+(t-45)*17
  train.position.set(dist,G,89)
  for(let i=0;i<specs.length;i++){
   let [a,r,start,end,s,offset,v]=specs[i],k=end-start,u=(offset+time*v)%k
   let along=s===1?start+u:end-u
   let X=a? r+s*1.63:along,Z=a?along:r+s*1.63
   for(let j=0;j<4;j++){
    o.position.set(X+(!a&&j===2?1.97*s:0),G+(r===74?.31:0)+(j===0?.76:j===1?1.41:j===2?.81:.29),Z+(a&&j===2?1.97*s:0))
    o.rotation.y=a?PI/2:0;o.scale.set(j===0?4:j===1?2.51:j===2?.16:3.68,j===0?.92:j===1?.62:j===2?.25:.41,1.8-j*.08)
    o.updateMatrix();traffic.setMatrixAt(i*4+j,o.matrix)
   }
  }
  traffic.instanceMatrix.needsUpdate=true
  if(!camera)return
  let p=camera.position
  if(Math.hypot(lastX-p.x,lastZ-p.z)<13)return
  lastX=p.x;lastZ=p.z
  for(let tile of tiles.values()){
   let d=Math.hypot(tile.x-p.x,tile.z-p.z)
   let q=d<(gpu?207:108)?3:d<(gpu?345:186)?2:d<(gpu?620:362)?1:0
   if(q===tile.quality)continue
   if(tile.mesh){tile.mesh.geometry.dispose();parent.remove(tile.mesh)}
   tile.quality=q;tile.mesh=buildTile(tile.lots,q)
  }
 }
}

