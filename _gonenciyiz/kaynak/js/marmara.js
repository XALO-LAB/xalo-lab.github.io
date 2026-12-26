
import {kartal} from './kartal.js'
import {swell} from './swell.js'
import {istMarina} from './towers.js'
import * as T from './three.js'
const {sin,cos,abs,min,max,floor,pow,PI}=Math
export const SEA=-111.15,SUN=.055
export const KUS={kac:0} // 1: martılar kaçmış (dipdede.js)
const palettes=[
  [[255,180,127],[242,134,122],[117,107,151],[42,77,124],[27,57,94],[255,217,160],[68,110,138],[21,60,87]],
  [[244,235,203],[146,214,239],[65,154,213],[29,101,185],[17,85,170],[255,252,238],[44,167,189],[11,84,126]],
  [[206,112,107],[120,82,128],[51,49,97],[18,27,66],[11,17,40],[216,199,205],[42,60,92],[10,23,52]]
]
export function atmosphere(scene,gpu){
 const W=3072,H=600,sky=document.createElement('canvas')
 sky.width=W;sky.height=H
 const g=sky.getContext('2d'),image=g.createImageData(W,H),data=image.data
 let seed=70,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 let noise=Float32Array.from({length:65536},rand)
 function val(x,y){
  let u=floor(x),v=floor(y),a=x-u,b=y-v
  a*=a*(3-2*a);b*=b*(3-2*b);v=(v&255)*256;let m=(v+256)&65535,l=(u&255),r=((u+1)&255)
  return (noise[v+l]*(1-a)+noise[v+r]*a)*(1-b)+(noise[m+l]*(1-a)+noise[m+r]*a)*b
 }
 const vapour=new Uint8Array(W*H)
 for(let j=0;j<H;j++){
  let h=1-j/H,scale=1/(h+.11)
  for(let i=0;i<W;i++){
   let x=cos(i*2*PI/W)*scale*2.2,y=sin(i*2*PI/W)*scale*2.2
   let f=val(x,y)*.55+val(2*x,2*y)*.25+val(5*x,5*y)*.12+val(11*x,11*y)*.055+val(26*x,26*y)*.025
   vapour[j*W+i]=max(0,min(1,(f-.475)*4.8))*min(1,h*17)*min(1,(1-h)*6)*255
  }
 }
 const skyMap=new T.CanvasTexture(sky);skyMap.wrapS=T.RepeatWrapping
 const cloud=new T.DataTexture(gpu?vapour:new Uint8Array(4),gpu?W:1,gpu?H:1,T.RedFormat);cloud.wrapS=T.RepeatWrapping;cloud.magFilter=T.LinearFilter;cloud.minFilter=T.LinearFilter;cloud.unpackAlignment=1;cloud.needsUpdate=true
 const U={env:{value:cloud},pal:{value:Array.from({length:6},()=>new T.Vector3())},sunD:{value:new T.Vector3(0,.1,-1)},moonD:{value:new T.Vector3(0,-1,0)},wx:{value:new T.Vector4()},P1:{value:new T.Vector4()},P2:{value:new T.Vector4()},clock:{value:0},height:{value:0},night:{value:0},nearBlue:{value:new T.Vector3()},deepBlue:{value:new T.Vector3()}}
 // ekran kartında gök, gün döngüsünün ara değerlerinden kare kare hesaplanır
 const SIS=new T.Vector4(.036,.054,.088,.97) // Zemheri gecesi: gök sisin renginde kapanır
 function apply(v){for(let i=0;i<6;i++)U.pal.value[i].copy(v.pal[i]);U.nearBlue.value.copy(v.pal[6]);U.deepBlue.value.copy(v.pal[7]);U.sunD.value.copy(v.sun);U.moonD.value.copy(v.moon);U.wx.value.copy(v.wx);if(v.kor>0)U.wx.value.lerp(SIS,v.kor);U.P1.value.set(v.cl,v.lt,v.ms,v.gaz);U.P2.value.set(v.saz,v.gk,v.ss,0);U.night.value=v.ss>0?0:1}
 function draw(mode,weather=0){
  if(gpu)return
  let p=palettes[mode],ht=[.104,.39,.208][mode],dark=mode===2
  U.height.value=ht;U.night.value=+dark
  U.nearBlue.value.fromArray(p[6]).divideScalar(255);U.deepBlue.value.fromArray(p[7]).divideScalar(255)
  for(let j=0;j<H;j++){
   const h=1-j/H,pos=h<.125?h*8:h<.34?1+(h-.125)/.215:h<.65?2+(h-.34)/.31:3+(h-.65)/.35,ix=floor(min(3.99,pos)),t=pos-ix
   let [R,G,B]=p[ix].map((k,c)=>k+(p[ix+1][c]-k)*t)
   let y=h-ht
   for(let i=0;i<W;i++){
    let u=i/W*2*PI-PI-SUN,n=j*W+i,v=vapour[n]/255,cloud=v*(dark?.22:mode?.83:.67)*(1-h*.78)
    let r=u*u+y*y,f=1/(1+r*11),a=1/(1+r*102),l=dark?.1:mode?.2:1
    let lit=(.68*f+.82*a)*l
    let rr=R+(p[5][0]-R)*cloud+lit*105,gg=G+(p[5][1]-G)*cloud+lit*57,bb=B+(p[5][2]-B)*cloud+lit*15
    if(dark&&noise[(n+floor(j/17)*785)&65535]>.999&&h>.17){rr+=118;gg+=119;bb+=132}
    data[n*4]=rr;data[n*4+1]=gg;data[n*4+2]=bb;data[n*4+3]=255
   }
  }
  g.putImageData(image,0,0)
  let x=(.5+SUN/2/PI)*W,y=(1-ht)*H,r=[.049,.032,.033][mode]*H
  g.fillStyle=dark?'#fffce4':'#fffbd1';g.beginPath();g.ellipse(x,y,r*W/H/(2*PI),r,0,0,PI*2);g.fill()
  if(weather){
   g.fillStyle=weather===3?(dark?'#4b5266':'#dfe5ec'):weather===4?(dark?'#1d2130':'#4d5566'):dark?'#34394c':'#a9b7c5';g.globalAlpha=weather===2?.84:weather===4?.8:weather===3?.7:.64
   g.fillRect(0,0,W,H);g.globalAlpha=1
  }
  skyMap.needsUpdate=true
  scene.userData.sky={data:new Uint32Array(g.getImageData(0,0,W,H).data.buffer),W,H,mode,p}
 }
 if(gpu){
  const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,side:T.BackSide,uniforms:U,
   vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
   fragmentShader:`
   ${swell}
   varying vec3 dir;uniform sampler2D env; uniform float clock,night; uniform vec3 nearBlue,deepBlue,sunD,moonD;uniform vec3 pal[6];uniform vec4 wx,P1,P2;
   float hash(vec2 a){vec3 p=fract(a.xyx*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   float noise(vec2 v){vec2 s=floor(v),q=fract(v);q=q*q*(3.-2.*q);return mix(mix(hash(s),hash(s+vec2(1,0)),q.x),mix(hash(s+vec2(0,1)),hash(s+1.),q.x),q.y);}
   vec3 ramp(float h){float p=h<.125?h*8.:h<.34?1.+(h-.125)/.215:h<.65?2.+(h-.34)/.31:3.+(h-.65)/.35;vec3 c=mix(pal[0],pal[1],clamp(p,0.,1.));c=mix(c,pal[2],clamp(p-1.,0.,1.));c=mix(c,pal[3],clamp(p-2.,0.,1.));return mix(c,pal[4],clamp(p-3.,0.,1.));}
   vec3 skyC(vec3 d,float u,float h,float full){
    vec3 c=ramp(h);float v=texture2D(env,vec2(.5+u/6.2831853+clock*.00022,1.-h)).r,cl=v*P1.x*(1.-h*.78);
    float du=u-P2.x;du-=6.2831853*floor(du/6.2831853+.5);float y=h-sunD.y,r=du*du+y*y,lit=(.68/(1.+r*11.)+.82/(1.+r*102.))*P1.y;
    c+=(pal[5]-c)*cl+lit*vec3(.412,.224,.059);
    if(full>.5){
     // yıldızlar: gece belirir, hafif titrer
     if(P1.z>.01){vec2 sp=vec2(u*96.,asin(clamp(d.y,-1.,1.))*96.),id=floor(sp),f=fract(sp)-.5;float s=hash(id),tw=.75+.25*sin(clock*2.2*(.5+s)+s*60.);vec2 o=(vec2(hash(id+7.1),hash(id+3.7))-.5)*.7;float k=step(.965,s)*smoothstep(.14+.1*hash(id+1.3),0.,length(f-o));c+=k*tw*P1.z*(1.-v*.9)*smoothstep(.05,.3,h)*vec3(.95,.97,1.05)*.85;
      float m=length(d-moonD);vec3 mt=normalize(cross(vec3(0.,1.,0.),moonD));vec3 mb=cross(moonD,mt);vec2 q=vec2(dot(d-moonD,mt),dot(d-moonD,mb))/.034;float cr=noise(q*2.2+4.)*.6+noise(q*5.+9.)*.4;
      c+=P1.z*(vec3(.30,.34,.46)*exp(-m*9.)*.55+vec3(.5,.55,.7)*exp(-m*34.)*.5);c=mix(c,vec3(1.25,1.22,1.08)*(.72+.38*cr),smoothstep(.0352,.0335,m)*P1.z);}
     float s=length(d-sunD),R=mix(.047,.03,smoothstep(.08,.5,sunD.y));c=mix(c,mix(vec3(1.7,1.25,.8),vec3(1.9,1.8,1.5),smoothstep(.1,.4,sunD.y)),smoothstep(R,R*.9,s)*P2.z*(1.-cl*.35));
    }
    return mix(c,wx.rgb,wx.a);}
   void main(){
    vec3 d=normalize(dir);float u=atan(d.x,-d.z),v=d.y;vec3 c;
    if(v>=0.){c=skyC(d,u,v,1.);}
    else{
     vec2 pos=d.xz*(cameraPosition.y+111.15)/(-v+.0001);
     float swellA=snoise(pos*vec2(.025,.069)+vec2(clock*.074,clock*.073));
     float swellB=snoise(pos*vec2(.21,.45)-vec2(0.,clock*.22));
     vec2 w=pos*vec2(.38,3.2)+vec2(swellA*2.5,swellB*.46);w.x+=sin(w.y*.24+clock)*.65;
     float q=noise(w+vec2(clock*.37,clock*.94))*.63+noise(w*2.35-clock*.64)*.26+noise(w*5.+clock*.82)*.11;
     vec3 horizon=skyC(d,u,.018,0.);
     c=mix(mix(deepBlue,nearBlue,exp(v*3.8)),horizon,exp(v*10.))+.18*(q-.5)*(1.-night*.45);
     c+=(.024*swellA+.016*swellB)*(1.-night*.5);
     // ışık yolu güneşin ya da ayın altından gelir
     float gu=u-P1.w;gu-=6.2831853*floor(gu/6.2831853+.5);float l=abs(gu+(q-.5)*.14+swellA*.02);
     c+=mix(vec3(1.,.63,.27),vec3(.5,.61,.85),night)*(.37+smoothstep(.55,.77,q)*2.5)*exp(-l*17.)*(1.-night*.55)*P2.y*(1.-wx.a*.85);
    }
    gl_FragColor=vec4(c,1.);
   }`})
  let o=new T.Mesh(new T.SphereGeometry(300,40,26),material);o.frustumCulled=false;o.renderOrder=-100;scene.add(o)
 }
 draw(0)
 return {draw,...(gpu?{apply}:{}),update:t=>U.clock.value=t}
}

// Repeated static objects share geometry and shader state. CPU uses the same matrices.
export function coastline(A,gpu){
 let seed=5779,random=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[floor(random()*a.length)]
 const town=new T.Group(),world=new T.Group();A.add(world);world.add(town);world.userData.coast=true
 let cubes=new T.BoxGeometry(),cones=new T.ConeGeometry(.5,1,6),round=new T.IcosahedronGeometry(.55,0),cyl=new T.CylinderGeometry(.5,.5,1,9)
 const opaque=new T.MeshLambertMaterial(),illuminated=new T.MeshBasicMaterial(),unit=new T.Object3D()
 let group=world,sets=new Map()
 function add(geo,x,y,z,w,h,d,c,ang=0,light=false){
  unit.position.set(x,y,z);unit.scale.set(w,h,d);unit.rotation.set(0,ang,0);unit.updateMatrix()
  let key=light?'light':geo
  if(!sets.has(key))sets.set(key,[])
  sets.get(key).push([unit.matrix.clone(),c])
 }
 function flush(){
  for(let [k,list] of sets){
   const inst=new T.InstancedMesh(k==='light'?cubes:k,k==='light'?illuminated:opaque,list.length)
   let col=new T.Color()
   for(let i=0;i<list.length;i++){inst.setMatrixAt(i,list[i][0]);inst.setColorAt(i,col.set(list[i][1]))}
   inst.computeBoundingSphere();group.add(inst)
  }
  sets.clear()
 }
 const box=(...a)=>add(cubes,...a),glow=(x,y,z,w,h,d,c)=>add(cubes,x,y,z,w,h,d,c,0,true)
 const forest=[0x1c5250,0x255b50,0x326753,0x498253,0x819360,0x27604e],plaster=[0xffecce,0xfffaf3,0xfdb376,0xf7d7ad,0xf0d7bb,0xeff4e2],roof=[0xce6548,0xcb5035,0x924831,0xe0904e],light=0xffdc90
 function island(X,Z,W,D,H,offset){
  const islandGroup=new T.Group();world.add(islandGroup);group=islandGroup
  let vertices=[],colors=[],n=gpu?110:75,rings=gpu?42:27
  function point(a,r){
   let b=r*(1+.056*sin(5*a+offset)+.035*cos(8*a)+.02*cos(13*a)+.012*sin(21*a)),s=cos(a)*b,t=sin(a)*b
   let h=max(0,1-r*r)**1.6*(.78+.184*sin(s*6+offset)+.076*cos(t*7+s*9)+.029*sin(s*19+t*7)+.019*sin(s*51+t*37))
   return [X+s*W,SEA-.27+h*H+min(1,(1-r)*20)*.68,Z+t*D]
  }
  function triangle(a,b,c){
   vertices.push(...a,...b,...c)
   let u=a[1]-SEA,col=new T.Color(u<.98?0xe4c597:u<2.1?0xacaa74:pick(forest.slice(0,4)))
   col.multiplyScalar(.78+random()*.36)
   for(let k=0;k<3;k++)colors.push(col.r,col.g,col.b)
  }
  for(let i=0;i<n;i++)for(let j=0;j<rings;j++){
   let a=i*PI*2/n,b=(i+1)*PI*2/n,r=j/rings,t=(j+1)/rings
   let p=point(a,r),q=point(b,r),u=point(a,t),v=point(b,t)
   triangle(p,q,u);triangle(u,q,v)
  }
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
  let hill=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));islandGroup.add(hill)
  for(let j=0;j<(gpu?1500:470);j++){
   let a=random()*2*PI,[x,y,z]=point(a,Math.sqrt(random())*.94),s=1+random()*3
   if(y<SEA+2||z>Z&&y<SEA+9&&random()>.22)continue
   add(j%3?cones:round,x,y+.28*s,z,s*.74,s*1.15,s*.81,pick(forest))
  }
  for(let j=0;j<(gpu?260:155);j++){
   let a=.12+random()*2.96,r=.59+random()*.366
   if(sin(7*a+offset)<-.16&&r<.86)continue
   let [x,y,z]=point(a,r),w=1.05+random()*1.45,h=1+random()*1.35
   box(x,y+h*.23,z,w,h*1.45,w*.8,pick(plaster));box(x,y+h*.95,z,w*1.17,.35,w,pick(roof))
   if(j%3===1)glow(x,y+h*.57,z+w*.408,w*.48,.27,.064,light)
  }
  for(let i=0;i<8;i++){
   let a=.68+.18*i,[x,y,z]=point(a,.971)
   box(x,y+.53,z,3.34,1.42,2.04,0xf5d5ad);box(x,y+1.36,z,3.6,.31,2.24,0xb65742)
   for(let j of [-1,0,1])glow(x+.85*j,y+.77,z+1.023,.46,.64,.074,0xffcb6a)
  }
  let [x,y,z]=point(1.83,.23)
  box(x,y+.5,z,3,3,2,0xffecd0);box(x,y+2.08,z,3.3,.42,2.4,0x914235)
  add(cyl,x+1.3,y+3,z,.83,5,.83,0xffefcc);add(cones,x+1.3,y+6,z,1,1.5,1,0x493946)
  for(let i=0;i<3;i++){
   let [x,y,z]=point(1.25+.22*i,.97)
   box(x,SEA+.12,z+3,1.36,.4,10,0x875f4b);box(x,SEA+.22,z+8,5,.36,1.4,0xb69979)
  }
  flush();islandGroup.scale.set(3.1,2.65,3.1);islandGroup.position.y=SEA*(1-2.65);group=world
 }
 island(-95,-218,91,65,39,1.3);island(126,-222,94,58,45,-1.6)
 group=town
 const ground=SEA+1.15
 box(0,ground-1,20,1610,2,144,0xbcb09d);box(0,ground-1,-88,1610,2.28,.86,0xe5d9bc)
 box(0,ground+.07,-84,1610,.14,3.35,0xd8b797)
 box(0,ground+.1,-46.22,1610,.2,2.2,0x6d934f)
 box(0,ground+.04,-39,1610,.12,11.6,0x454956)
 box(0,ground+.18,-39,1610,.31,1.1,0xafb49a)
 for(let z of [-44.47,-39.66,-38.34,-33.52])box(0,ground+.114,z,1610,.036,.13,0xeee2cb)
 for(let x=-600;x<600;x+=5)for(let z of [-42,-36])box(x,ground+.11,z,2.9,.036,.115,0xf8f3df)
 for(let x of [-316,-129,132,214]){
  box(x,ground+.026,24,7,.095,115,0x484954)
  for(let z=-30;z<80;z+=5)box(x,ground+.081,z,.13,.04,2.73,0xf7e3b7)
  for(let k=-5;k<=5;k++){box(x+k*.62,ground+.126,-41.95,.33,.039,4.27,0xfff8df);box(x+k*.62,ground+.126,-36.06,.33,.039,4.27,0xfff8df)}
 }
 for(let i=-68;i<=68;i++){
  let x=i*6.55,h=2.9+random()*1.8,z=-46.5
  add(cyl,x,ground+h*.32,z,.24,h*.65,.24,0x694838)
  add(round,x,ground+h*.67,z,2.9,h*.72,2.8,pick(forest))
  add(round,x-.64,ground+h*.91,z+.34,1.96,h*.51,1.9,pick(forest))
  box(x+2.8,ground+2,-39,.1,4,.1,0x353c44)
  for(let s of [-1,1]){box(x+2.8,ground+4,-39+s*.48,.103,.1,1.05,0x303948);glow(x+2.8,ground+3.9,-39+s,.29,.18,.6,light)}
  if(i%2===0){box(x,ground+.35,-48.7,2,.2,.58,0x894032);box(x,ground+.63,-48.44,2,.51,.1,0x814130)}
 }
 // Waterfront revetment, railings and a lit cycle lane
 box(0,ground+.026,-77.21,406,.038,1.21,0x427c85)
 for(let s of [-1,1])box(0,ground+.073,-77.21+s*.563,406,.02,.059,0xffebd5)
 for(let h of [.48,.93])box(0,ground+h,-88.14,402,.067,.073,0x385064)
 for(let i=-62;i<=62;i++){
  let x=i*3.15
  box(x,ground+.53,-88.14,.083,1.02,.083,0x365063)
  if(i%2===0)box(x,ground+.079,-77.21,2.7,.047,.06,0xfff4ca)
  for(let k=0;k<3;k++)add(round,x+k,SEA+.405,-88.81-.55*cos(i+3*k),2.57,1.46,2.93,[0x857b75,0xb39582,0x6d6e71][k])
 }
 flush()
 istMarina({parent:town,box,add,cyl,cones,round,glow,flush,ground,gpu})
 function stationName(x,y,z,w,h,angle,title,label){
  let can=document.createElement('canvas');can.width=800;can.height=160
  let c=can.getContext('2d');c.fillStyle='#143566';c.fillRect(0,0,800,160);c.fillStyle='#fff';c.textAlign='center'
  c.font='bold 84px Arial';c.fillText(title,400,94);c.font='34px Arial';c.fillText(label,400,142)
  let map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace
  let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  o.position.set(x,y,z);o.rotation.y=angle;town.add(o)
 }
 const updateDistrict=kartal({parent:town,box,add,cyl,cones,round,glow,flush,ground,gpu,sign:stationName})
 const park=new T.Group();park.position.set(-35,.16,-45.27);town.add(park);group=park
 // Park connecting the building forecourt to the promenade
 box(0,ground+.054,-20.35,19,.144,23.65,0x83a166)
 for(let s of [-1,1]){
  box(9.44*s,ground+.14,-20.35,.16,.31,23.9,0xe9dab9)
  box(0,ground+.14,-20.35+s*11.85,19,.29,.18,0xfbe7bf)
  box(s*9.81,ground+.02,-18,.26,.16,29,0xffedd8)
  box(s*5.7,ground+.142,-19.95,1.54,.073,22.8,0xd69e70)
  for(let j=-1;j<=1;j++){
   let z=-19.95+j*9.5
   box(s*7.93,ground+.208,z,1.65,.13,3.3,0x53703e)
   for(let k=0;k<7;k++)add(round,s*7.94+random()-.5,ground+.51,z+random()*2.98-1.4,1,.75,1,k%3===0?0xce6570:k%3===1?0xffde82:0x52804d)
   for(let h of [-1,1]){
    box(s*4.3,ground+.39,z+h*1.8,.58,.19,1.97,0x9a452d)
    box(s*4.05,ground+.68,z+h*1.8,.14,.58,1.98,0xaf5430)
    for(let a of [-1,1])box(s*4.23,ground+.29,z+h*1.8+a*.73,.54,.38,.11,0x42374b)
   }
  }
  for(let j=0;j<5;j++){
   let z=-28.34+j*4.36,x=s*(7.72+.34*sin(5*j)),height=3.24+random()*2.2
   add(cyl,x,ground+1.28,z,.34,2.41,.34,0x643e30)
   add(cyl,x-.62,ground+.14,z+1.38,2.7,.029,4.8,0x607942,.15*s)
   for(let i=0;i<4;i++)add(round,x+cos(i*1.57)*.82,ground+.72*height+i*.26,z+.82*sin(i*1.57),2.47,2.75,2.45,pick(forest))
   let d=s*4.77
   box(d,ground+1.41,z,.079,2.76,.079,0x35484d)
   add(cyl,d,ground+2.9,z,.46,.33,.46,0xffe8af)
   add(cones,d,ground+3.17,z,.63,.28,.63,0x233843)
  }
 }
 for(let z of [-29.58,-20.3,-10.48])box(0,ground+.145,z,11.37,.064,1.45,0xd69e70)
 box(0,ground+.161,-20.24,2.12,.074,23.65,0xf4d9ae)
 for(let j of [-1,1])for(let k=0;k<2;k++){
  let x=j*2.91,z=-26.21+k*12.3
  add(cyl,x,ground+.218,z,2.75,.233,3.52,0x4d7c48)
  for(let i=0;i<9;i++)add(round,x+.88*cos(.7*i),ground+.48,z+1.18*sin(.7*i),.65,.49,.61,i%3===1?0xef935f:0xf2d566)
  add(cones,x,ground+1.79,z,1.65,3.99,1.62,0x1e5643)
 }
 // Circular fountain with tiered stone lip and jets
 for(let [y,w,h,k] of [[.21,7.3,.12,0xe9ca9c],[.36,5.95,.33,0xf4e4cb],[.57,5.43,.21,0x829ca5],[.69,5.17,.04,0x359ea7],[.99,.92,.81,0xe2c7aa],[1.46,2.1,.19,0xfaf3dc],[1.58,1.94,.06,0x54aab0],[1.94,.24,.8,0xfffee7]]){
  add(cyl,0,ground+y,-20.35,w,h,w,k)
 }
 for(let j=0;j<12;j++)for(let i=0;i<7;i++){
  let a=j*PI/6,r=.78+i*.211
  add(round,r*cos(a),ground+1.67+.27*sin(i*.63)-.017*i*i,-20.35+r*sin(a),.182,.17+i*.029,.18,0x9cecf1)
 }
 flush();group=town
 const vehicles=[]
 for(let i=0;i<74;i++){
  let car=new T.Group(),s=i%2?-1:1,van=i%9===0
  town.add(car);group=car
  let c=van?0xeae6dc:pick([0xffac0b,0xc63b30,0x346c91,0xffdf72,0xf0eee3,0xdce2db,0x263b4e]),w=van?5.6:3.65
  box(-.21,.059,.073,w+.31,.023,1.94,0x222432)
  for(let side of [-1,1]){
   box(-.14,1.071,.773*side,.104,.618,.06,c)
   box(-.08,.904,.846*side,w-.09,.064,.037,0x2a3443)
   box(0,.294,.864*side,w-.18,.08,.055,0x29303b)
   box((w*.5-.36)*side,.81,0,.43,.055,1.48,c)
  }
  box(0,.57,0,w,.73,1.67,c);box(van?-.15:-.1,1.09,0,van?4.93:2.19,van?1.05:.55,1.54,0x2a4052);box(-.13,van?1.65:1.404,0,van?5.01:1.99,.15,1.55,c)
  for(let j of [-1,1]){glow(w/2,.61,j*.57,.095,.23,.39,0xfff6bb);glow(-w/2,.6,j*.57,.106,.27,.36,0xff4327)
   for(let k of [-1,1])box(k*w*.32,.31,j*.82,.61,.52,.24,0x212635)}
  box(w*.5+.02,.494,0,.08,.277,.671,0x232834)
  box(w*.5+.04,.53,0,.11,.113,.441,0xf8e9d2)
  if(c===0xffac0b)box(0,1.55,0,.38,.18,.5,c)
  flush();car.rotation.y=s<0?PI:0
  vehicles.push({car,s,v:i%4<2?8:5.7,offset:floor(i/4)*30+random()*11,z:-39+s*(i%4<2?1.78:4.23)})
 }
 const boats=[]
 for(let j=0;j<8;j++){
  let boat=new T.Group();world.add(boat);group=boat
  let ferry=j===0||j===5,L=ferry?23:5.3
  box(0,.57,0,L,1.1,3.9,0x294558);box(0,1.27,0,L*.99,.48,3.82,0xffefd3)
  if(ferry){
   for(let a=0;a<2;a++){
    box(0,2.2+a*1.5,0,17-a*1.5,1.45,3.66,0xfffbdf)
    for(let k=-6;k<7;k++)box(k*1.11,2.36+a*1.5,0,.83,.64,3.72,0x3a5360)
    box(0,2.98+a*1.5,0,18-a*1.5,.18,4.07,0xb9512b)
   }
   add(cyl,-3,5,0,1.29,2.4,1.34,0xffac33);add(cyl,-3,6.12,0,1.35,.7,1.36,0x293340)
   box(5,5.5,0,.11,4,.12,0x463f43);box(5.72,7.1,0,1.41,.84,.1,0xcf322e)
   // Deck rails, wheelhouse, wheel fenders and lifebuoys
   for(let side of [-1,1]){
    box(0,1.98,1.93*side,21.81,.09,.09,0xf4e8da)
    box(0,1.29,1.963*side,22.54,.16,.08,0x262d3e)
    for(let i=-10;i<=10;i+=2)box(i,1.68,1.93*side,.074,.66,.098,0xf3f1d9)
    for(let i of [-8,-4,0,4,8]){
     add(round,i,1.19,side*1.97,.64,.68,.29,0x1e2734)
     add(round,i,2.99,side*2.07,.64,.67,.129,0xf65b29)
     add(round,i,2.99,side*2.15,.33,.35,.08,0xffeec1)
    }
    box(5,5.05,side*1.847,3.03,.35,.068,0x23465e)
    box(5,5.31,0,3.88,.14,3.98,0xf8ebd6)
    box(side*9.07,1.76,0,.27,1.26,.29,0x333345)
   }
   for(let i=0;i<3;i++)box(-4.84+i*1.86,4.8,.78,1.58,.49,.69,0xfff4c8)
   box(5,4.84,0,3.4,.8,3.62,0xfffae5)
  }else{
   box(0,4.8,0,.1,7.3,.13,0x70524b)
   let sail=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-.22,8.4,0,-2.8,2,0,-.22,2,0,.18,7.79,0,.18,2,0,2.48,2,0],3));sail.computeVertexNormals()
   boat.add(new T.Mesh(sail,new T.MeshBasicMaterial({color:0xfff4dc,side:T.DoubleSide})))
  }
  for(let a of [-1,1])for(let k=0;k<13;k++)box(-L*.45-1.55*k,.083,2*a+k*a*.49,2.45,.067,random()*.8+.16,0xffecdc,a*.26)
  flush();boat.scale.setScalar(2.15);boat.userData.kanat=1;boats.push({boat,x:[-23,9,-117,83,-61,80,-21,54][j],z:[-108,-146,-110,-102,-134,-148,-119,-138][j],s:j%2===0?1:-1,v:ferry?.88:.29})
 }
 const birds=[],birdMats=[0xffedd3,0x41374b].map(color=>new T.MeshBasicMaterial({color,side:T.DoubleSide,fog:false,toneMapped:false}))
 for(let j=0;j<13;j++){
  let bird=new T.Group();world.add(bird);bird.userData.kanat=1
  let wings=[]
  for(let s of [-1,1]){
   let g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,.18,0,0,-.14,s*.64,.26,-.02,0,0,.18,s*.64,.26,-.02,s*.67,.26,.17,s*.64,.26,-.02,s*1.16,.14,.31,s*.67,.26,.17],3))
   g.computeVertexNormals();let wing=new T.Mesh(g,j%4===1?birdMats[0]:birdMats[1]);wing.frustumCulled=true;bird.add(wing);wings.push(wing)
  }
  birds.push({bird,wings,x:random()*73-41,y:random()*10+4,z:-20-random()*31})
 }
 const guncelle=function(t,far=true,cam){
  world.visible=far;if(!far)return
  updateDistrict(t,cam)
  for(let {car,s,v,offset,z} of vehicles)car.position.set(s*((offset+t*v)%570-285),ground+.09,z)
  for(let {boat,x,z,s,v}of boats){boat.position.set((((x+s*t*v+150)%300+300)%300-150)*2.88,SEA+.08+.136*sin(x+t),z*3.06);boat.rotation.set(.035*sin(t+x),s>0?.08:PI-.1,.014*sin(2*t+x))}
  birds.forEach(({bird,wings,x,y,z},i)=>{
   let a=.092*t+i*1.41;bird.position.set(x+15*sin(a)*(1+KUS.kac),y+sin(a*2.4)+KUS.kac*26,z+8*cos(a)+KUS.kac*150);bird.rotation.y=a-PI/2
   bird.rotation.z=.24*sin(a);wings.forEach((w,k)=>w.rotation.z=(k?1:-1)*(.18+.42*sin(5.62*t+i))*max(.04,sin(a*3)))
  })
 }
 guncelle.gemiler=boats;return guncelle
}

