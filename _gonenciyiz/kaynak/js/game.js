
import {dk,dokunmatik} from './dokun.js'
import {beat,length as rollLength} from './rhythm.js'
import {skillGame} from './skill.js'
import {snowField} from './weather.js'
import {makeChaos,BADGES} from './chaos.js'
import {makeArcade} from './arcade.js'
import {makeStreamer,makeLoader} from './stream.js'
import {weatherFx} from './weather.js'
import {soundBank,loadEnv,yaziGelince} from './assets.js'
import {makeLife} from './life.js'
import {Jump} from './jump.js'
import {paint} from './skins.js'
import {seats,gestures,sitOffset} from './social.js'
import {makeDial,clipName} from './dial.js'
import {ADIM,izgara,sahneTris} from './ustu.js'
import {makeScores,makeBoards} from './scores.js'
import {makeLoot,thumb} from './loot.js'
import {makeSkate} from './skate.js'
import {makeBmx} from './bmx.js'
import {makeKanatOyun} from './kanatoyun.js'
import {acilis as makeAcilis} from './acilis.js'
import {pencereler} from './pencere.js'
import {islaklik} from './islak.js'
import {kanatModeli} from './kanat.js'
import {TOPH} from './gspire.js'
import {bisiklet,RENKLER as BMX_RENK} from './bisiklet.js'
import {makeTree} from './tree.js'
import {makeGonen,POOL,SPAWN} from './gworld.js'
import {gonenParts} from './gparts.js'
import {party} from './party.js'
import {atmosphere,coastline} from './marmara.js'
import {starter,gearNames,cooldown,readyModel,swatches} from './people.js'
import {makeRivals} from './rivals.js'
import {evSilah} from './evsilah.js'
import {makeStats} from './stats.js'
import {makeAvatar,loadLibrary,BODIES,modern} from './avatar2.js'
import {LOOKS,CLOTHES} from './wardrobe.js'
import {HAIRS} from './hair.js'
import {makeConsole} from './console.js'
import {makeMini} from './mini.js'
import {model as itemModel} from './items.js'
import {S as GS,loadTheme,makeSettings,applyBody} from './settings.js'
import {studio} from './studio.js'
import {media} from './cast.js'
import {television} from './television.js'
import {makeKonsol} from './konsol.js'
import * as T from './three.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
import {mergeGeometries} from './BufferGeometryUtils.js'
const $=s=>document.getElementById(s),V=T.Vector3,pi=Math.PI,{sin,cos,abs,min,max}=Math,clamp=T.MathUtils.clamp
import {software} from './software.js'
import {fridge as makeFridge} from './fridge.js'
import {net} from './net.js'
import {makePvp} from './pvp.js'
import {makeSakla} from './saklambac.js'
import {makeDolmusOyun} from './dolmusoyun.js'
import {makeBasket} from './gbasket.js'
import {makeMasa} from './masa.js'
import {makeSaka} from './saka.js'
import {marti} from './kmarti.js'
import {makeDipDede} from './dipdede.js'
import {MASA} from './gmasa.js'
import './mpoker.js'
import './mbatak.js'
import './msatranc.js'
import './mamiral.js'
import './mtek.js'
import './madalar.js'
import './monkat.js'
import {makeRaid} from './raid.js'
import {makeDalis} from './dalis.js'
import {makeGun,clockText,offsetFor} from './gun.js'
import {makeSmoke} from './smoke.js'
import {GUNS,CATS,reloadTime} from './guns.js'
import {makeBomba,BOMBALAR,bombaBilgi} from './bomba.js'
import {makeOzel} from './ozelsilah.js'
import {makeBowling,HIZ} from './bowling.js'
import {weaponStock,weaponStats,toyStock,kinds,fridgeStock,itemIDs} from './items.js'
import {makeBag} from './bag.js'
import {makeOsur} from './osur.js'
import {makeIhtiyac,K as IHT} from './ihtiyac.js'
import {sfx} from './sfx.js'
import {mess} from './mess.js'
import {postFX} from './fx.js'
loadTheme();applyBody(GS)
const loader=makeLoader(document.getElementById('load'));loader.set(.3,'Sahne kuruluyor…')
import {sprite,icon} from './icons.js'
sprite()
// desynchronized: kare, sayfanın geri kalanını beklemeden ekrana verilir. Ölçüm (Iris Xe, Chrome): boş bir tuval bile onsuz 30 fps'te kalıyordu.
// Yalnız Windows'ta istenir: başka yerde denenmedi, ekran kartsız Linux'ta sayfayı kilitliyor
// Sönük ya da menzil dışı ışık piksel başına hesaplanmaz. Görüntü aynı kalır, sahnedeki 13 lambanın yükü kalkar
T.ShaderChunk.lights_fragment_begin=T.ShaderChunk.lights_fragment_begin.replace(/RE_Direct\( directLight,/g,'if ( directLight.visible && directLight.color != vec3( 0.0 ) ) RE_Direct( directLight,')
const surface=document.createElement('canvas'),gl=surface.getContext('webgl2',{antialias:false,alpha:true,powerPreference:'high-performance',desynchronized:GS.dogrudan&&/Windows/.test(navigator.userAgent)});const r=gl?new T.WebGLRenderer({canvas:surface,context:gl,alpha:true}):software(surface)
document.body.append(r.domElement)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.055,1700)
function resize(){r.setPixelRatio(min(devicePixelRatio,1.6,2000/innerWidth)*(window.gsettings?.res??1));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
onresize=resize;resize()
scene.fog=new T.FogExp2(0xffad91,.00098)
let seed=376,rand=()=> (seed=seed*16807%2147483647)/2147483647
const time={value:0},vertexShader='varying vec3 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}'
function shader(geo,body){
let m=new T.Mesh(geo,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:time},vertexShader,fragmentShader:`
varying vec3 p; uniform float t;
float hash(vec2 s){return fract(sin(dot(mod(s,512.),vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 s){vec2 a=floor(s),b=fract(s); b=b*b*(3.-2.*b);return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);}
void main(){vec3 d=normalize(p-cameraPosition),sun=normalize(vec3(.32,.106,-1.));float f=distance(d,sun);
`+body+'}'}));scene.add(m);return m}
const sky=atmosphere(scene,!!gl)
const hemi=new T.HemisphereLight(0xffe9cd,0xbaa0b2,1.69);scene.add(hemi)
const sun=new T.DirectionalLight(0xffd29a,2.4);sun.position.set(10,13,-22);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.1,far:65});sun.shadow.normalBias=.018;sun.shadow.bias=-.0002;scene.add(sun,sun.target) // hedef sahnede olmazsa güneşin yönü ve gölge kamerası dünya merkezine bakar
function group(parent=scene,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
const A=group(),B=group(),hero=group(),mats=new Map()
let root=A
// aynı düzlemde üst üste binen yüzeyler titremesin: her çakışan renge sabit derinlik sırası (zf.js taramasıyla bulundu)
const DEPTH={'#76757a':3,'#efebe5':1,'#f7f4ec':2,'#777a7b':6,'#b7b9ba':1,'#b5b6b3':2,'#bcbbb7':3,'#afb2b4':4,'#c1c1bc':5,'#ffe5be':-2}
const layer=(m,n)=>{if(n){m.polygonOffset=true;m.polygonOffsetFactor=n*.12;m.polygonOffsetUnits=n*3}return m}
function material(k){if(typeof k!=='string')return k;if(!mats.has(k))mats.set(k,layer(new T.MeshStandardMaterial({color:k,roughness:.83}),DEPTH[k]));return mats.get(k)}
function mesh(geo,k,x,y,z,parent=root){let o=new T.Mesh(geo,material(k));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
const box=(x,y,z,w,h,d,k,b=0,parent=root)=>mesh(b?new RoundedBoxGeometry(w,h,d,gl?2:1,b):new T.BoxGeometry(w,h,d),k,x,y,z,parent)
function bulb(x,y,z,w,h,d,k,parent=root){let o=mesh(new T.SphereGeometry(1,gl?16:10,gl?12:7),k,x,y,z,parent);o.scale.set(w,h,d);return o}
function tube(a,b,r,k,parent=root,top=r){let v=new V(...a),u=new V(...b),mid=v.clone().lerp(u,.5),o=mesh(new T.CylinderGeometry(top,r,v.distanceTo(u),10),k,...mid.toArray(),parent);o.quaternion.setFromUnitVectors(new V(0,1,0),u.sub(v).normalize());return o}
const dark='#302636',metal='#34404b',wood='#925035',honey='#d88e53',ivory='#ffe5be',leaf=['#255e50','#42815b','#90aa56','#316452'],lit=new T.MeshBasicMaterial({color:0xffe39c})
function light(x,y,z,p){let l=new T.PointLight(0xffac54,p,7);l.position.set(x,y,z);root.add(l)}
function pot(x,z,s=1){
tube([x,0,z],[x,.57*s,z],.24*s,'#b55336',root,.34*s)
for(let i=0;i<15;i++){let a=i*2.4,h=s*(.8+rand()*.65),v=[x+cos(a)*s*.36,h,z+sin(a)*s*.36];let o=bulb(...v,.108*s,.44*s,.08*s,leaf[i%4]);o.rotation.z=-.8*cos(a);o.rotation.x=.8*sin(a)}}
function sign(str,x,y,z,w){
let can=document.createElement('canvas');can.width=768;can.height=160;let c=can.getContext('2d');c.fillStyle='#123836';c.fillRect(0,0,768,160);c.strokeStyle='#ffdb96';c.lineWidth=6;c.strokeRect(8,8,752,144);c.fillStyle='#fff2c5';c.font='bold 87px sans-serif';c.textAlign='center';c.fillText(str,384,112)
let map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;mesh(new T.PlaneGeometry(w,w/4.8),new T.MeshBasicMaterial({map}),x,y,z)}
function gate(x,z,str){
for(let s of [-1,1])box(x+s*1.03,1.45,z,.17,2.9,.22,wood,.03)
box(x,2.89,z,2.25,.2,.26,wood);sign(str,x,2.72,z+.15,2.02)
box(x,1.27,z,1.96,2.54,.1,'#163f3b')
for(let i=0;i<3;i++)for(let j=-1;j<=1;j++)mesh(new T.ConeGeometry(.46-i*.08,1.2,8),leaf[i],x+j*.56,.56+i*.37+.22*cos(j*3),z+.18)
for(let i of [-1,1])box(x+i*.91,1.28,z+.14,.033,2.55,.05,lit)
bulb(x+.35,1.97,z+.09,.26,.26,.032,lit);light(x,2,z+.65,3)}
function sofa(x,z,w,k){box(x,.31,z,w,.54,1.2,k,.13);box(x,.84,z+.46,w,.9,.38,k,.16)
for(let i=-1;i<=1;i++){box(x+i*w*.29,.6,z-.08,w*.283,.22,.87,k,.09);box(x+i*w*.29,.95,z+.25,w*.28,.68,.26,k,.12).rotation.x=.16}
for(let s of [-1,1]){box(x+s*(w/2-.14),.61,z,.32,.79,1.23,k,.11);box(x+s*w*.33,.9,z-.12,.54,.55,.23,s===1?honey:ivory,.1).rotation.z=s*.24}}
// Rooftop and sliding glazing
const glass=new T.MeshBasicMaterial({color:0xaff1ff,transparent:true,opacity:.105,depthWrite:false,side:T.DoubleSide}),edge='#88afba',trim='#373941',oak='#c78c57',linen='#e7d7be'
const pane=(x,y,z,w,h,rot=0,g=A)=>{let o=mesh(new T.PlaneGeometry(w,h),glass,x,y,z,g);o.rotation.y=rot;o.castShadow=false}
const stone=['#b7b9ba','#b5b6b3','#bcbbb7','#afb2b4','#c1c1bc']
function paving(l,r,z,d,j){
 const n=Math.ceil((r-l)/1.07),w=(r-l)/n
 box((l+r)/2,-.169,z,r-l,.295,d+.001,'#777a7b')
 for(let k=0;k<n;k++)box(l+w*(k+.5),-.038,z,w-.018,.076,d-.018,stone[(k*37+j*11+k*j)%5])
}
for(let j=0;j<12;j++){
 let z=-.9*j
 let edgeAt=v=>9*Math.sqrt(max(0,1-(v/10.8)**2))
 let a=edgeAt(z),b=edgeAt(z-.9)
 let n=2*Math.ceil(a/2),w=2*a/n
 for(let k=0;k<n;k++){
 let geo=new T.BoxGeometry(w,.26,.9),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
 let back=p.getZ(i)<0,span=back?b:a
 p.setX(i,span*((k+(p.getX(i)>0?1:0))*2/n-1))
 }
 mesh(geo,'#777a7b',0,-.152,z-.45)
 let slab=geo.clone(),v=slab.attributes.position
 for(let i=0;i<v.count;i++){let f=v.getZ(i)<0?b:a
 v.setX(i,v.getX(i)*.98+.02*f*((k+.5)*2/n-1))
 v.setZ(i,v.getZ(i)*.98)}
 mesh(slab,stone[(j*7+k*3+k*j)%5],0,-.13,z-.45)
 }
}
for(let i=3;i<28;i++){
let a=i*pi/28,b=(i+1)*pi/28,x=8.91*cos(a),z=-10.68*sin(a),u=8.91*cos(b),v=-10.68*sin(b)
pane((x+u)/2,.585,(z+v)/2,Math.hypot(u-x,v-z),1.12,Math.atan2(z-v,u-x))
tube([x,.01,z],[x,1.14,z],.012,edge)
for(let h of [.055,1.14])tube([x,h,z],[u,h,v],h>1?.024:.048,h>1?edge:trim)}
// Continuous glass-railed terrace around the eastern corner
const turnZ=-10.68*sin(3*pi/28),turnX=8.91*cos(3*pi/28),outer=10.96
for(let j=0;j<4;j++)paving(8.23,outer,turnZ*(j+.5)/4,-turnZ/4,j)
for(let j=0;j<25;j++)paving(9,outer,(j+.5)*24/25,24/25,j)
function rail(x,z,u,v,n){
 for(let j=0;j<n;j++){
  let a=x+(u-x)*j/n,b=z+(v-z)*j/n,dx=(u-x)/n,dz=(v-z)/n
  pane(a+dx/2,.585,b+dz/2,Math.hypot(dx,dz),1.12,Math.atan2(-dz,dx))
  tube([a,.02,b],[a,1.14,b],.014,edge)
  for(let y of [.055,1.14])tube([a,y,b],[a+dx,y,b+dz],y>1?.026:.05,y>1?edge:trim)
 }
}
rail(turnX,turnZ,outer,turnZ,3);rail(outer,turnZ,outer,24,26);rail(outer,24,9,24,3)
for(let y of [.04,3.52])box(9,y,16,.12,.08,16,trim)
for(let z of [8,9.88,11.76,13.64,15.96,17,18.67,20.34,22.66,24])box(9,1.78,z,.086,3.56,.068,trim)
for(let z of [8.94,10.82,12.7])pane(9,1.78,z,1.88,3.47,pi/2)
pane(9,1.78,16.48,1.04,3.47,pi/2)
for(const [a,b] of [[17,18.67],[18.67,20.34],[22.66,24]])pane(9,1.78,(a+b)/2,b-a,3.47,pi/2)
function terraceDoor(z){
const sideDoor=group(A,8.907,0,z)
pane(0,1.78,0,2.32,3.47,pi/2,sideDoor)
for(let k of [-1,1]){
 box(0,1.78,k*1.135,.084,3.53,.056,trim,0,sideDoor)
 box(.084*k,1.17,.96,.08,.62,.046,metal,.016,sideDoor)
}
return sideDoor
}
const sideDoor=terraceDoor(14.8),suiteDoor=terraceDoor(21.5)
let sideSlide=0,suiteSlide=0
for(let i=0;i<32;i++){box(0,-.127,i*.25+.125,18,.25,.249,['#ad937d','#b49a83','#b29a87','#b69b82'][i%4])
for(let j=-8;j<9;j+=4)box(j+i%4*.86,-.002,i*.25+.125,.01,.002,.248,'#86725e')}
box(0,3.67,4,18.4,.26,8.12,'#fff5e8')
for(let s of [-1,1]){box(9*s,1.8,4,.22,3.6,8,'#f4f1eb');box(s*8.87,.08,4,.05,.16,8,ivory)}
// Positive Z points away from the terrace. Right when entering is negative X.
const walnut='#603822',brass='#c19855'
const partitions=[],furn=[],hall=group(A),warm='#f3f1eb',sage='#efebe5',tile='#76757a',doorGrey='#69666b',taupe='#aca099'
const lacquer=new T.MeshStandardMaterial({color:'#978e86',roughness:.215,metalness:.09})
const satin=new T.MeshStandardMaterial({color:'#ccc9c4',roughness:.22,metalness:.35})
// Porcelain slabs with hand drawn branching veins and staggered natural variation.
function marble(x,y,z,w,h,rot=-pi/2,side=0){
 const map=document.createElement('canvas'),unit=108
 map.width=Math.round(w*unit);map.height=Math.round(h*unit)
 const c=map.getContext('2d');let a=15431+Math.round(w*97+h*289),jitter=()=> (a=a*16807%2147483647)/2147483647
 c.fillStyle='#e2dfd9';c.fillRect(0,0,map.width,map.height)
 let dx=map.width/Math.round(w/1.05),dy=map.height/Math.round(h/.82)
 for(let j=0;j<map.height-.1;j+=dy)for(let i=0;i<map.width-.1;i+=dx){
  c.save();c.beginPath();c.rect(i,j,dx,dy);c.clip()
  c.fillStyle='rgba(255,255,255,'+(.12+jitter()*.36)+')';c.fillRect(i,j,dx,dy)
  let slope=(jitter()-.47)*1.8
  for(let k=0;k<4;k++){
   let t=i+dx*jitter(),line=new Path2D();line.moveTo(t,j)
   for(let u=0;u<dy+6;u+=4){t+=slope*4+(jitter()-.5)*9;line.lineTo(t,j+u)}
   for(const [size,alpha] of [[14,.025],[6,.048],[2,.085],[.85,.18]]){
    c.strokeStyle='rgba(88,82,82,'+alpha+')';c.lineWidth=size;c.stroke(line)
   }
  }
  c.restore();c.lineWidth=1.15;c.strokeStyle='#a29e9b';c.strokeRect(i,j,dx,dy)
 }
 const t=new T.CanvasTexture(map);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 const m=mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.34}),x,y,z)
 m.rotation.set(rot,side,0);m.castShadow=false
}
root=hall
function wall(x1,z1,x2,z2,color=warm){
 let w=x2-x1+.16,d=z2-z1+.16,x=(x1+x2)/2,z=(z1+z2)/2
 box(x,1.8,z,w,3.6,d,color);box(x,.087,z,w+.036,.174,d+.036,doorGrey)
 partitions.push([x-w/2,x+w/2,z-d/2,z+d/2])
}
function trimDoor(x,z,w,side=false){
 let g=group(hall,x,0,z);g.rotation.y=side?pi/2:0
 for(let k of [-1,1])box(k*w/2,1.36,0,.105,2.72,.245,doorGrey,0,g)
 box(0,2.74,0,w+.15,.13,.26,doorGrey,0,g);box(0,3.2,0,w+.1,.8,.16,warm,0,g)
}
wall(-9,8,1.25,8);wall(4,8,9,8)
wall(1.25,8,1.25,9.13);wall(1.25,12.6,1.25,13.91);wall(1.25,15.69,1.25,17)
wall(4,8,4,13.91);wall(4,15.69,4,17)
wall(-2.5,12.6,1.25,12.6,tile)
wall(-2.5,12.6,-2.5,24)
wall(-2.5,17,1.56,17);wall(3.69,17,9,17)
wall(-2.5,24,1,24,tile);wall(1,24,9,24,sage)
wall(1,17,1,18.3);wall(1,20.1,1,24)
trimDoor(1.25,14.8,1.78,true);trimDoor(4,14.8,1.78,true)
trimDoor(2.625,17,2.13);trimDoor(1,19.2,1.8,true)
box(2.625,3.34,8,2.75,.52,.18,warm)
box(5.125,3.69,10.3,7.8,.22,4.6,ivory);box(3.25,3.69,18.3,11.55,.22,11.4,ivory)
function planks(a,b,start,end){
 let n=Math.round((end-start)*3)
 for(let i=0;i<n;i++)box((a+b)/2,-.089,start+(i+.5)*(end-start)/n,b-a,.178,(end-start)/n,['#877261','#8b7465','#917966'][i%3])
}
marble(2.625,.003,12.5,2.75,9);planks(4,9,8,17);planks(1,9,17,24)
for(let z of [9.4,12.5,15.75,19.5])tube([2.63,3.48,z],[2.63,3.56,z],.23,lit)
light(2.6,2.95,12.4,5);light(1.2,3,21,5)
box(2.68,.012,12.1,1.21,.02,7.3,'#49474a')
for(let s of [-1,1])box(2.68+.52*s,.026,12.1,.031,.006,7.22,'#837e76')
for(let j=0;j<9;j++)box(2.68,.028,8.94+j*.78,.25,.006,.25,'#deb782').rotation.y=pi/4
// Short apartment vestibule and enclosed lift landing
wall(-5.45,9.13,1.25,9.13)
wall(-5.45,12.6,-2.5,12.6)
wall(-5.45,9.13,-5.45,12.6)
wall(-1.59,9.13,-1.59,10.13)
wall(-1.59,11.97,-1.59,12.6)
marble(-.17,.004,10.865,2.84,3.47)
box(-2.1,3.68,10.865,6.76,.22,3.5,ivory)
box(-3.52,-.095,10.865,3.87,.19,3.47,'#aca79f')
for(let i=1;i<5;i++)box(-5.45+i*.77,.002,10.86,.018,.006,3.4,'#787875')
for(let i=1;i<5;i++)box(-3.52,.002,9.13+i*.69,3.82,.006,.018,'#787875')
for(let x of [-.26,-3.51])tube([x,3.49,10.88],[x,3.56,10.88],.232,lit)
light(-.32,2.91,10.7,4)
box(-.04,.013,11.04,1.18,.025,1.62,'#4b7774')
for(let s of [-1,1])box(-.04,.03,11.04+s*.68,1.18,.007,.042,linen)
// Cabinet against the side wall, perpendicular to the steel door
const shoeUnit=group(hall,0,0,21.73);shoeUnit.rotation.y=pi;root=shoeUnit
box(-.09,.597,9.565,2.06,1.16,.68,doorGrey,.025)
box(-.09,1.204,9.565,2.15,.087,.766,satin,.023)
for(let j=-1;j<=1;j++){
 let x=-.09+j*.675
 box(x,.64,9.923,.652,1.026,.065,lacquer,.016)
 for(let k=0;k<4;k++)box(x,.58+k*.066,9.96,.39,.022,.012,walnut)
 box(x,.997,9.986,.241,.032,.056,brass)
}
for(let x of [.49,.72]){box(x,.053,10.19,.181,.066,.39,ivory);box(x,.118,10.15,.166,.121,.299,metal,.047)}
for(let x of [-.77,.61]){
 tube([x,1.245,9.63],[x,1.474,9.63],.109,x<0?'#29675f':'#b55b3d')
 for(let i=-2;i<=2;i++)tube([x,1.31,9.63],[x+i*.053,1.69+.055*cos(i*3),9.63+i*.028],.016,[metal,walnut,brass,'#ba4934',sage][i+2])
}
box(-.14,1.275,9.64,.55,.056,.35,'#2f5265',.015)
box(-.11,1.322,9.64,.45,.033,.31,ivory)
batch(shoeUnit);root=hall;furn.push([-1.17,1.01,11.744,12.56])
const steel=new T.MeshStandardMaterial({color:0x868387,roughness:.34,metalness:.13}),chrome='#69777e'
for(let z of [10.13,11.97])box(-1.59,1.385,z,.242,2.77,.102,steel)
box(-1.59,2.77,11.05,.243,.115,1.96,steel)
box(-1.59,3.21,11.05,.165,.78,1.87,warm)
const front=group(hall,-1.59,0,10.193)
box(0,1.35,.855,.121,2.7,1.71,steel,.018,front)
for(let z of [.145,1.565])box(0,1.36,z,.145,2.46,.024,'#605e61',0,front)
for(let y of [.15,.51,2.16,2.55])box(0,y,.855,.145,.022,1.437,'#605e61',0,front)
for(let k of [-1,1]){
 box(k*.093,1.14,1.416,.074,.42,.101,chrome,.012,front)
 box(k*.154,1.21,1.312,.086,.058,.291,metal,.018,front)
 tube([k*.067,1.75,.855],[k*.108,1.75,.855],.044,metal,front)
}
partitions.push([-1.7,-1.49,10.1,12.02])
function bed(x,z,w){
 box(x,.285,z,w,.43,2.95,walnut,.07);box(x,.602,z,w,.37,2.94,ivory,.12)
 box(x,1,z+1.46,w+.08,1.77,.13,taupe,.05)
 for(let j=0;j<Math.round(w/.42);j++)for(let k=0;k<3;k++){
  const u=x-w/2+(j+.5)*w/Math.round(w/.42)
  box(u,1.01+k*.335,z+1.375,w/Math.round(w/.42)-.01,.328,.101,'#ddd4c3',.038)
  bulb(u,1.01+k*.335,z+1.318,.023,.023,.012,taupe)
 }
 box(x,.802,z-.46,w+.02,.17,2.03,w>2?'#d1c6b9':'#527498',.08)
 box(x,.9,z+.36,w,.05,.25,linen)
 for(let u of w>2?[-.63,.63]:[0])box(x+u,.899,z+.99,1.13,.26,.62,'#fff4dd',.12)
 furn.push([x-w/2,x+w/2,z-1.5,z+1.54])
}
const singleBed=group(hall,6.89,0,9.62);singleBed.rotation.y=pi
root=singleBed;bed(0,0,1.64);furn.pop();furn.push([6.04,7.74,8.085,11.13]);batch(singleBed);root=hall
bed(5,22.32,2.86)
// Computer on the entrance wall, left of the doorway when entering
const desk=group(hall,4.53-13.15,0,12.1+5.75);desk.rotation.y=pi/2;root=desk
box(5.75,.86,13.15,2.22,.09,.86,oak)
for(let x of [4.75,6.75])box(x,.43,13.15,.088,.86,.76,metal)
box(5.55,1.12,12.98,.12,.49,.13,metal);box(5.55,1.53,13,1.32,.83,.12,dark)
box(5.55,1.53,13.068,1.23,.74,.022,new T.MeshBasicMaterial({color:'#5699b7'}))
box(5.55,.934,13.37,.82,.056,.245,dark);box(6.54,1.32,13.12,.36,.87,.66,metal)
for(let y of [1.16,1.49])tube([6.54,y,13.45],[6.54,y,13.47],.126,lit)
batch(desk);root=hall;furn.push([4.09,4.98,10.99,13.21])
function wash(a,b,z,end){
 marble((a+b)/2,.004,(z+end)/2,b-a,end-z)
 marble(a+.086,1.8,(z+end)/2,end-z,3.58,0,pi/2)
 if(z<16)box(-1.943,1.8,15.06,.046,3.59,1.84,'#55545a')
}
wall(-2.04,12.6,-2.04,17,"#f7f4ec");wash(-2.04,1.25,12.6,17);wash(-2.5,1,17,24)
function toilet(x,z,rot){
 let wc=group(hall,x,0,z);wc.rotation.y=rot;root=wc
 box(0,.63,0,.79,1.22,.39,ivory,.06);bulb(0,.38,-.61,.456,.333,.63,ivory)
 bulb(0,.675,-.61,.36,.042,.47,'#6c8691')
 box(0,1.252,0,.19,.024,.1,metal);batch(wc);root=hall
}
toilet(-1.753,15.075,-pi/2);toilet(.17,23.69,0)
furn.push([-2.5,-.45,14.59,15.56],[-.31,.67,22.29,24])
function vanity(x,z,rot){
 let g=group(hall,x,0,z);g.rotation.y=rot;root=g
 box(0,.922,.49,1.44,.23,.83,ivory,.069);box(0,.48,.48,1.34,.84,.76,z>17?walnut:'#faf9f5')
 bulb(0,1.036,.55,.51,.031,.284,'#83979f')
 tube([0,1,.21],[0,1.34,.21],.031,metal);tube([0,1.34,.21],[0,1.34,.5],.031,metal)
 box(0,1.99,.142,1.56,1.22,.26,walnut,.018)
 for(let k of [-1,1]){
 box(k*.38,1.99,.289,.739,1.166,.043,'#b6d6db')
 box(k*.046,1.65,.332,.024,.26,.039,brass)
 box(k*.329,2.06,.314,.037,.82,.007,'#e1f4f5').rotation.z=-.4
 box(k*.334,.476,.875,.636,.74,.032,z>17?'#947256':'#fcfafa')}
 box(0,2.65,.25,1.46,.054,.12,lit);batch(g);root=hall
}
vanity(.255,16.9,pi);vanity(-.73,17.1,0)
furn.push([-.41,1.07,15.98,17],[-1.49,.03,17,18.04])
// Compact shower and inward-swinging WC door
box(-1.31,.067,13.335,1.258,.132,1.265,'#fafafa')
pane(-1.31,1.24,13.962,1.26,2.265,0,hall);pane(-.685,1.24,13.006,.591,2.265,pi/2,hall)
for(let y of [.128,2.37]){
 box(-1.31,y,13.96,1.28,.047,.038,chrome)
 box(-.685,y,13.006,.043,.048,.62,chrome)}
for(let z of [13.96,13.307])box(-.685,1.25,z,.044,2.27,.044,chrome)
box(-1.48,1.27,13.96,.051,1.75,.014,'#cdf1f8').rotation.z=.21
tube([-1.871,.89,13.26],[-1.871,2.24,13.26],.029,metal)
tube([-1.871,2.24,13.26],[-1.34,2.24,13.26],.026,metal)
tube([-1.34,2.185,13.26],[-1.34,2.24,13.26],.164,chrome)
furn.push([-1.99,-.65,12.66,13.994])
const hinge=group(hall,1.25,0,13.965),wcDoor=group(hinge,0,0,.835)
box(0,1.32,0,.102,2.64,1.67,doorGrey,.025,wcDoor)
for(let k of [-1,1]){
 box(k*.06,1.54,0,.026,1.77,1.32,'#747174',.01,wcDoor)
 box(k*.104,1.16,.66,.081,.24,.072,satin,0,wcDoor)
 box(k*.165,1.18,.555,.062,.061,.295,walnut,0,wcDoor)
}
let wcSlide=0
box(-1.66,.075,22.8,1.49,.15,2.21,ivory)
tube([-2.32,.95,22.8],[-2.32,2.6,22.8],.033,metal);tube([-2.32,2.6,22.8],[-1.71,2.6,22.8],.033,metal)
tube([-1.71,2.52,22.8],[-1.71,2.62,22.8],.2,metal)
pane(-.92,1.32,22.79,2.22,2.38,pi/2,hall);pane(-2.09,1.32,21.69,.65,2.38,0,hall)
for(let z of [21.69,23.89])box(-.92,1.32,z,.042,2.38,.042,chrome)
for(let y of [.17,2.5]){box(-.92,y,22.8,.044,.048,2.24,chrome);box(-2.09,y,21.69,.67,.045,.043,chrome)}
box(-1.765,1.32,21.69,.039,2.38,.039,chrome)
box(-.91,1.39,22.2,.018,1.59,.058,'#cce9ec').rotation.x=.23
furn.push([-.96,-.87,21.69,24],[-2.5,-1.78,21.63,21.74])
// The wardrobe ends before the glazed terrace wall.
function wardrobe(x,z,len,n,rot){
 let g=group(hall,x,0,z);g.rotation.y=rot
 box(0,1.743,0,len,3.48,.676,walnut,0,g)
 for(let j=0;j<n;j++){
  let w=len/n,u=(j+.5)*w-len/2
  box(u,1.448,.353,w-.025,2.677,.052,(j===n/2-1||j===n/2)?satin:taupe,.018,g)
  box(u,3.12,.353,w-.025,.614,.052,taupe,.014,g)
  box(u+(j%2?-1:1)*(w/2-.078),1.38,.414,.028,.51,.054,metal,0,g)
 }
 box(0,2.798,.384,len,.022,.043,walnut,0,g)
 batch(g)
}
wardrobe(6.01,17.43,4.39,6,0)
furn.push([3.795,8.22,17.07,17.84])
// Recessed ceiling and the slots of the return-air grille.
for(const [x,z,span] of [[5,18.15,7.8],[6.5,8.52,4.8],[0,.65,17.7]]){
 box(x,3.38,z,span,.34,.58,warm)
 box(x,3.18,z,1.64,.065,.3,'#efefef')
 for(let i=0;i<6;i++)box(x,3.14,z-.115+.046*i,1.5,.012,.024,'#625f60')
}
batch(hall);root=A

for(let y of [.03,3.5])box(0,y,0,18,.07,.12,trim)
let frames=[-9,-6.7,-4.4,-2.1,.2,2.5,4.65,7.05,9]
for(let i=0;i<frames.length;i++){let a=frames[i],b=frames[i+1];box(a,1.77,0,.065,3.54,.085,trim);if(b&&i!==6)pane((a+b)/2,1.77,0,b-a,3.5)}
const slider=group(A,5.85,0,.105)
pane(0,1.77,0,2.4,3.47,0,slider)
for(let s of [-1,1])box(s*1.18,1.77,0,.065,3.52,.07,trim,0,slider)
for(let s of [-1,1])box(.99,1.14,s*.08,.047,.55,.08,trim,.02,slider)
let slide=0
// Dış kapı = Gönen portalı. Kapının iç yüzünün üstünde oyun tarzında tabela.
{const can=document.createElement('canvas');can.width=1024;can.height=240
 const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const draw=()=>{const c=can.getContext('2d');c.clearRect(0,0,1024,240)
  c.fillStyle='#141416';c.beginPath();c.roundRect(10,10,1004,220,36);c.fill()
  c.lineWidth=10;c.strokeStyle='#d4ff1e';c.beginPath();c.roundRect(22,22,980,196,28);c.stroke()
  c.save();c.translate(512,132);c.transform(1,0,-.12,1,0,0);c.fillStyle='#d4ff1e';c.font='112px Marker, Outfit, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('GÖNEN’E GİDER',-30,0)
  c.fillStyle='#f4ead2';c.font='bold 120px Outfit, sans-serif';c.fillText('→',400,-4);c.restore();tex.needsUpdate=true}
 draw();yaziGelince(draw)
 const plate=mesh(new T.PlaneGeometry(1.5,.352),new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false}),-1.455,3.1,11.05,hall);plate.rotation.y=pi/2;plate.castShadow=false
 for(const dz of [-.55,.55])box(-1.5,3.1,11.05+dz,.07,.04,.04,'#2d3138',0,hall)}
// Glazed wall seating and table
let creamSofa=group(A,-5.4,0,.93)
creamSofa.rotation.y=pi;root=creamSofa;sofa(0,0,3.8,linen);batch(creamSofa)
const wicker=group(A,.67,0,3.03)
wicker.rotation.y=0;root=wicker
const cane='#b5773d',straw='#e5b875'
for(let side of [-1,1]){
 for(let j=0;j<13;j++)box(side*1.72,.34+j*.041,0,.085,.031,1.12,j%2?oak:cane)
 for(let j=0;j<9;j++)tube([side*1.72,.15,j*.13-.52],[side*1.72,.91,j*.13-.52],.022,straw)
 for(let z of [-.53,.53])tube([side*1.72,.01,z],[side*1.72,.92,z],.055,wood)
 tube([side*1.72,.92,-.54],[side*1.72,.92,.54],.061,cane)
}
for(let j=0;j<17;j++)box(0,.37+j*.055,.54,3.51,.042,.085,j%2?oak:cane)
for(let j=-16;j<=16;j++)box(j*.104,.81,.54,.023,.96,.103,straw)
box(0,1.3,.54,3.55,.09,.12,cane,.04)
box(0,.37,0,3.48,.18,1.09,cane,.05)
for(let x of [-1.1,0,1.1]){
 box(x,.54,-.06,1.08,.22,.99,linen,.1)
 box(x,.92,.31,1.08,.68,.245,linen,.097).rotation.x=.1
}
batch(wicker);root=A
box(.67,.76,1.16,5.04,.12,2.13,oak,.055)
for(let x of [-1.63,2.97])for(let z of [.28,2.02])box(x,.36,z,.085,.72,.085,wood)
// Desktop details
box(.48,.846,.63,.57,.05,.34,metal,.015)
box(.48,1.066,.54,.089,.44,.089,metal)
box(.48,1.45,.56,1.48,.858,.074,'#17202a',.032)
box(.48,1.45,.601,1.398,.766,.014,'#315372')
for(let j=0;j<7;j++)box(.48,1.116+j*.068,.616,1.37,.069,.007,['#c17570','#eba275','#efb387','#a57482','#746184','#59577b','#454e77'][j])
bulb(.749,1.356,.628,.126,.126,.009,lit)
box(.48,.848,1.218,.86,.052,.282,metal,.018)
for(let j=0;j<3;j++)for(let i=0;i<11;i++)box(.13+i*.069,.88,1.135+j*.074,.055,.011,.055,'#75818b')
bulb(1.14,.87,1.23,.081,.054,.123,metal)
const ash='#687885'
mesh(new T.CylinderGeometry(.19,.147,.068,36),ash,1.984,.86,.84)
mesh(new T.TorusGeometry(.17,.029,8,32),chrome,1.984,.904,.84).rotation.x=pi/2
mesh(new T.CylinderGeometry(.14,.14,.009,32),trim,1.984,.896,.84)
for(let i=0;i<3;i++)box(1.984+cos(i*2*pi/3)*.163,.928,.84+sin(i*2*pi/3)*.163,.085,.022,.048,metal).rotation.y=-i*2*pi/3
for(let j=0;j<3;j++)mesh(new T.CylinderGeometry(.132,.132,.067,36),j===1?'#505c63':'#24373d',2.58,.858+j*.071,1.24)
for(let j=0;j<24;j++)box(2.58+.131*cos(j*pi/12),.998,1.24+.131*sin(j*pi/12),.014,.055,.012,chrome)
mesh(new T.TorusGeometry(.092,.006,6,28),brass,2.58,1.034,1.24).rotation.x=pi/2
const pack=group(A,1.96,.847,1.314);pack.rotation.y=-.136
box(0,0,0,.48,.047,.138,'#244937',.009,pack)
box(-.23,.005,0,.027,.038,.127,ivory,0,pack)
box(.185,.025,0,.039,.005,.134,honey,0,pack)
let font=['111101100101111','110101110101101','111010010010111','101111111111101','111100101101111','111101101101111']
font.forEach((glyph,j)=>[...glyph].forEach((b,i)=>{if(b==='1')box(-.169+(j*4+i%3)*.014,.026,(Math.floor(i/3)-2)*.017,.014,.006,.017,ivory,0,pack)}))
batch(pack)
for(let s of [-1,1]){
 let chair=group(A,.67+s*3.16,0,1.16)
 chair.rotation.y=s*pi/2;root=chair
 for(let k of [-1,1]){
 for(let z of [-.392,.411])tube([k*.449,.012,z],[k*.449,z>0?1.277:.851,z],.043,wood)
 tube([k*.449,.85,-.398],[k*.449,.85,.424],.051,cane)
 for(let j=0;j<5;j++)box(k*.45,.47+j*.065,0,.049,.051,.84,j%2?cane:straw)
 }
 for(let j=0;j<14;j++)box(0,.45+j*.058,.426,.9,.044,.064,j%2?oak:cane)
 for(let j=-4;j<=4;j++)box(j*.091,.86,.423,.02,.816,.074,straw)
 box(0,1.278,.424,.994,.081,.103,cane,.031)
 box(0,.411,0,.94,.158,.9,oak,.02)
 box(0,.545,-.022,.859,.157,.856,linen,.068)
 batch(chair);root=A
}
// Two-seat rolled-arm settee, walnut and brass
const settee=group(A,-5.4,0,7.265),velvet='#34577f',blue='#476b95'
root=settee
for(let side of [-1,1]){
 for(let z of [-.44,.43]){
 let x=1.13*side
 tube([x+.05*side,.04,z],[x,.34,z],.047,walnut,root,.091)
 bulb(x,.21,z,.094,.081,.094,walnut)
 tube([x+.05*side,.028,z],[x+.05*side,.075,z],.055,brass)
 }
 box(side*.519,.566,-.065,1.02,.246,.93,blue,.103)
 box(side*1.18,.623,.01,.332,.657,1.12,velvet,.146)
 tube([side*1.21,.896,-.525],[side*1.21,.946,.465],.177,blue)
 bulb(side*1.21,.896,-.522,.177,.177,.087,blue)
 bulb(side*1.21,.896,-.611,.048,.048,.022,brass)
}
box(0,.298,0,2.618,.138,1.1,walnut,.057)
box(0,.413,0,2.62,.172,1.12,velvet,.06)
box(0,.95,.425,2.52,.905,.29,velvet,.14)
for(let i=-5;i<=5;i++){
 let x=i*.211,h=1.371+.173*Math.cos(x*1.39)
 box(x,(h+.603)/2,.345,.243,h-.603,.308,blue,.115)
 if(i%2===0)for(let y of [.91,1.17])bulb(x,y,.191,.034,.034,.016,velvet)
 if(i<5)tube([x,h,.387],[x+.211,1.371+.173*cos((x+.211)*1.39),.387],.039,walnut)
}
for(let j=-10;j<=10;j++)bulb(.118*j,.393,-.565,.017,.017,.014,brass)
batch(settee);root=A
// Woven border and circular walnut coffee table
const cx=-5.4,cz=4.1
box(cx,.015,cz,5.05,.03,5.95,'#a85442')
for(let [step,k] of [[.08,linen],[.14,'#435b68'],[.27,linen],[.31,'#d69468']]){
 for(let j of [-1,1]){
  box(cx+j*(2.525-step),.034,cz,.032,.006,5.95-2*step,k)
  box(cx,.034,cz+j*(2.975-step),5.05-2*step,.006,.032,k)
 }
}
for(let side of [-1,1])for(let i=-6;i<=6;i++){
 box(cx+i*.305,.034,cz+side*2.42,.106,.006,.106,linen).rotation.y=pi/4
 box(cx+side*2.01,.034,cz+i*.326,.091,.006,.091,'#e8af74').rotation.y=pi/4
}
function roundTop(y,r,h,k){mesh(new T.CylinderGeometry(r*1.26,r*1.26,h,64),k,cx,y,cz)}
roundTop(.075,.49,.076,brass);roundTop(.292,.395,.41,walnut)
for(let j=0;j<28;j++){let a=2*pi*j/28
 tube([cx+.399*cos(a),.11,cz+.399*sin(a)],[cx+.399*cos(a),.49,cz+.399*sin(a)],.023,oak)}
roundTop(.52,.968,.086,walnut);roundTop(.568,.971,.018,brass);roundTop(.602,.95,.055,'#b47b50')
mesh(new T.TorusGeometry(1.104,.009,6,64),brass,cx,.631,cz).rotation.x=pi/2
box(cx-.24,.667,cz+.07,.51,.068,.38,'#233f50',.012).rotation.y=.16
box(cx-.23,.72,cz+.06,.45,.041,.31,linen,.009).rotation.y=.07
television({box,tube,bulb,mesh,group,A,lit,light,oak,walnut,brass,metal,batch})
// Compact counter on the wall opposite the glass
for(let j=0;j<3;j++){
 let x=4.69+j*.94
 box(x,.49,7.42,.935,.98,.92,doorGrey)
 box(x,.51,6.936,.916,.875,.054,lacquer)
 box(x,.923,6.89,.875,.019,.045,metal)
 box(x,2.413,7.588,.93,.972,.58,taupe)
 box(x,2.413,7.277,.91,.947,.05,lacquer)
 box(x,1.946,7.235,.91,.029,.047,chrome)
}
marble(6.50,.004,6.16,4.8,3.52)
box(4.69,2.54,7.235,.69,1.04,.4,satin,.018)
box(4.69,2.025,7.154,1.03,.117,.62,chrome,.012)
box(4.702,.512,6.877,.842,.762,.09,metal,.023)
box(4.702,.457,6.824,.733,.512,.025,'#232329',.012)
box(4.702,.699,6.763,.636,.045,.077,satin,.01)
for(let x of [4.412,4.99])tube([x,.817,6.81],[x,.817,6.778],.052,satin)
box(5.63,1,7.37,2.93,.096,1.02,'#fffdf8',.022)
box(5.63,1.5,7.848,2.86,.886,.045,'#f9f6f3')
box(4.78,1.057,7.353,.847,.021,.617,trim,.01)
for(let x of [4.58,4.98])tube([x,1.07,7.35],[x,1.08,7.35],.146,metal)
box(6.44,1.053,7.33,.89,.02,.56,metal)
box(6.44,1.07,7.33,.793,.018,.469,'#79969e')
tube([6.44,1.05,7.691],[6.44,1.433,7.691],.026,metal)
tube([6.44,1.433,7.691],[6.44,1.433,7.377],.026,metal)
box(5.63,1.921,7.396,2.68,.02,.057,lit);light(5.63,1.8,7.05,2)
// Beyaz, tek kapaklı, açılan buzdolabı (fridge.js)
const icebox=makeFridge({group,box,tube,bulb,mesh},A)
for(let x of [7.39,8.68])box(x,.415,.43,.06,.829,.5,walnut)
for(let j=0;j<3;j++){
 let y=.08+j*.335
 box(8.04,y,.43,1.4,.064,.56,oak)
 for(let i=0;i<4;i++){
 let x=7.607+i*.28
 box(x,y+.076,.465,.224,.072,.425,ivory,.034)
 box(x,y+.141,.381,.226,.103,.221,[sage,metal,'#bd6745'][(j+Math.floor(i/2))%3],.04)
 }}
// The entry picture stays on this browser. Remote images require CORS.
const art=document.createElement('canvas');art.width=900;art.height=600
const ctx=art.getContext('2d'),picture=new T.CanvasTexture(art)
picture.colorSpace=T.SRGBColorSpace
box(3.874,1.85,11.05,.097,1.58,2.31,walnut)
box(3.819,1.85,11.05,.027,1.483,2.219,brass)
box(3.795,1.85,11.05,.026,1.43,2.172,ivory)
const painting=mesh(new T.PlaneGeometry(1.96,1.307),new T.MeshBasicMaterial({map:picture}),3.775,1.85,11.05)
painting.rotation.y=-pi/2;painting.castShadow=false
function refreshArt(){
 picture.needsUpdate=true
 painting.userData.pixels=gl?null:new Uint32Array(ctx.getImageData(0,0,900,600).data.buffer)
 $('sample').src=art.toDataURL('image/jpeg',.9)
}
function defaultArt(){
 let grad=ctx.createLinearGradient(0,0,0,600);grad.addColorStop(0,'#594c79');grad.addColorStop(.53,'#ffb67c');grad.addColorStop(1,'#377882')
 ctx.fillStyle=grad;ctx.fillRect(0,0,900,600)
 ctx.fillStyle='#fff3b5';ctx.beginPath();ctx.arc(612,221,99,0,2*pi);ctx.fill()
 for(let [x,y,w,h,k] of [[196,348,293,118,'#584c68'],[786,348,171,84,'#896178'],[430,443,660,92,'#263e56']]){
 ctx.fillStyle=k;ctx.beginPath();ctx.ellipse(x,y,w,h,0,pi,2*pi);ctx.fill()}
 for(let j=0;j<24;j++){ctx.fillStyle='#ffcf9980';ctx.fillRect(545+sin(j*7)*48,451+6*j,122+cos(j)*39,3)}
 refreshArt()
}
const dialog=$('artDialog'),statusLine=$('artStatus'),storageKey='kartal.entry.picture.v1'
let job=0
function editArt(){tv.page('pause');unlock();clearInput();statusLine.textContent='';dialog.showModal()}
$('artButton').onclick=editArt
$('dismiss').onclick=()=>{dialog.close();lock()}
dialog.onclose=()=>{tv.page(page);if(!document.pointerLockElement&&!coarse)freeLook=true;job++;keys={};$('file').value='';$('url').value=''}
async function displayImage(url,save){
 let id=++job
 try{
  const img=new Image();img.crossOrigin='anonymous';img.referrerPolicy='no-referrer'
  img.src=url;await img.decode();if(id!==job)return
  let scale=min(900/img.naturalWidth,600/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale
  ctx.fillStyle='#f6ecdb';ctx.fillRect(0,0,900,600);ctx.drawImage(img,(900-w)/2,(600-h)/2,w,h);refreshArt()
  if(save){
   statusLine.textContent='Tablo güncellendi.'
   try{localStorage.setItem(storageKey,$('sample').src)}catch{statusLine.textContent='Tablo yalnızca bu oturumda değişti.'}
  }
 }catch{if(id===job)statusLine.textContent='Görsel açılamadı. Doğrudan görsel bağlantısı kullan veya dosya seç.'}
}
$('setURL').onclick=()=>{
 try{let url=new URL($('url').value);if(url.protocol!=='https:')throw Error();statusLine.textContent='Yükleniyor…';displayImage(url.href,true)}
 catch{statusLine.textContent='Geçerli bir HTTPS görsel bağlantısı gir.'}
}
$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;let url=URL.createObjectURL(f);try{await displayImage(url,true)}finally{URL.revokeObjectURL(url)}}
$('restore').onclick=()=>{job++;defaultArt();try{localStorage.removeItem(storageKey)}catch{}statusLine.textContent='İlk resim geri yüklendi.'}
defaultArt()
try{let saved=localStorage.getItem(storageKey);if(saved?.startsWith('data:image/jpeg;base64,'))displayImage(saved,false)}catch{}

const updateCoast=coastline(A,!!gl)
root=B
let ozel=null,swim=0,swimKick=0,wakeT=0,dalU=1,dalD=0,dalV=0,climbT=0,climbFrom=null,climbTo=null,swimW=-.16
function batch(world){
let sets=new Map()
for(let obj of [...world.children]){if(!obj.isMesh||obj.material.isShaderMaterial||obj.material.map)continue
obj.updateMatrix();let geo=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();geo.applyMatrix4(obj.matrix)
if(!sets.has(obj.material))sets.set(obj.material,[]);sets.get(obj.material).push(geo);world.remove(obj);obj.geometry.dispose()}
for(let [mat,geos]of sets){let o=mesh(mergeGeometries(geos),mat,0,0,0,world);if(mat===lit||mat.transparent)o.castShadow=false;geos.forEach(g=>g.dispose())}}
// Wall controls operate the ceiling fixtures independently
const circuits=[]
function fixture(x,z,sx,sz,rotation,count,area){
 const control=group(A,sx,1.36,sz);control.rotation.y=rotation
 box(0,0,0,.235,.276,.032,ivory,.014,control)
 const rocker=box(0,0,.029,.147,.181,.031,'#e6ded0',.012,control)
 const glow=new T.MeshBasicMaterial({color:0xffebbb})
 box(0,.058,.052,.051,.012,.009,glow,0,control)
 const pendant=group(A,x,0,z);pendant.userData.yok=true
 tube([0,3.48,0],[0,3.55,0],.182,walnut,pendant)
 tube([0,2.83,0],[0,3.49,0],.026,brass,pendant)
 for(let i=0;i<count;i++){
 let a=pi*2*i/count,radius=count>3?.596:.396,dx=cos(a)*radius,dz=sin(a)*radius
 tube([0,2.86,0],[dx,2.86,dz],.018,brass,pendant)
 tube([dx,2.85,dz],[dx,2.748,dz],.051,brass,pendant)
 bulb(dx,2.642,dz,.131,.147,.131,glow,pendant)
 }
 const lamp=new T.PointLight(0xffce8a,7,7)
 lamp.position.set(0,2.44,0);pendant.add(lamp)
 circuits.push({sx,sz,rocker,glow,lamp,on:true,area})
}
fixture(-5.4,4.1,-3.4,7.905,pi,6,'Salon')
fixture(.95,1.19,8.875,2.22,-pi/2,3,'Masa')
fixture(6.43,12.3,4.095,13.55,pi/2,3,'Oda')
fixture(5,20.24,1.095,17.765,pi/2,5,'Yatak odası')
function nearestSwitch(){
 return garden?null:circuits.find(q=>Math.hypot(P.x-q.sx,P.z-q.sz)<1.61&&
 (q.area==='Salon'?P.z<8:q.area==='Masa'?P.x<8.9&&P.z>0&&P.z<8:q.area==='Oda'?P.x>4&&P.z>8&&P.z<17:P.z>17&&P.x>1.08))
}
function switchLamp(){
 let q=nearestSwitch();if(!q)return
 setLight(q,!q.on);team.sendLamp(circuits.indexOf(q))
}
function setLight(q,value){
 q.on=value;q.rocker.rotation.x=q.on?-.16:.16
 q.glow.color.set(q.on?0xffebbb:0x939399);q.lamp.intensity=q.on?7:0
}
$('lamp').onclick=switchLamp
batch(A)
const xmas=makeTree(A,8.16,4.07)
const walls=[[-9,4.65,-.11,.11],[7.05,9,-.11,.11],...partitions,[-9.2,-8.86,0,8],[8.86,9.2,0,8]],hut=[]
const objects=[...walls,...furn,[8.92,9.08,8,13.64],[8.92,9.08,15.96,20.34],[8.92,9.08,22.66,24],[-7.38,-3.42,.26,1.61],[-6.79,-4.01,6.62,7.87],[-1.12,2.46,2.44,3.64],[-1.85,3.19,.095,2.225],[-2.99,-1.99,.65,1.67],[3.32,4.34,.65,1.67],[-8.95,-7.99,1.18,6.82],[4.16,7.1,6.86,7.89],icebox.bounds,[7.62,8.84,3.17,4.96],[7.35,8.74,.13,.7],[-2.5,-.1,7.27,8],[-8.5,-7.91,7.11,7.76]]
const furnObj=objects.slice(walls.length)
const camHit=(x,y,z,p)=>garden?G.camHit(x,y,z,p):hit(occluders,x,z,p)
function hit(list,x,z,p){return list.some(([a,b,c,d])=>x>a-p&&x<b+p&&z>c-p&&z<d+p)}
const gndAt=(x,z)=>garden&&G.ready?G.y(x,z):0
// ── eşyaların üstü (v23): dairede yükseklik, sahnenin kendisinden bir kez okunur
let katIz=null
const kat=()=>katIz||=izgara({x0:-9.1,x1:9.1,z0:-.2,z1:24.1,c:.1,tris:cb=>sahneTris(A,o=>o.userData.yok||o===contacts)((ax,ay,az,bx,by,bz,dx,dy,dz)=>{if(min(ay,by,dy)<2.4)cb(ax,ay,az,bx,by,bz,dx,dy,dz)})}).duzle()
function katMax(x,z,p,lim=1e3){const g=kat();let h=0;for(let a=x-p;a<=x+p+.001;a+=p/2)for(let b=z-p;b<=z+p+.001;b+=p/2){const y=g.at(a,b);if(y>h&&y<=lim)h=y}return h}
// oyuncunun bastığı yer: zemin ya da ayağının altındaki eşya
function basilan(x,z,y=P.y){
 if(garden)return G.ready?max(G.y(x,z),G.top(x,z,y),ozel?ozel.buzUst(x,z,y):-1e9):0
 return z<0||y<.12?0:katMax(x,z,.14,y+ADIM)
}
let gndS=0,jumpBase=0
// yürüyüş adımı (v71). Düz duvarda eksen boyunca kayar; yuvarlak ve çapraz kenarda (korkuluk, masa, ağaç) takılmaz, en yakın açık yöne döner
const KAY=[.3,-.3,.6,-.6,.9,-.9,1.15,-1.15,1.32,-1.32]
function ilerle(dt){
 const dx=vx*dt,dz=vz*dt,L=Math.hypot(dx,dz);if(L<1e-6)return
 const bx=!free(P.x+dx,P.z);if(!bx)P.x+=dx
 const bz=!free(P.x,P.z+dz);if(!bz)P.z+=dz
 if(!bx&&!bz)return
 const gitti=Math.hypot(bx?0:dx,bz?0:dz)
 if(gitti<L*.72){if(!bx)P.x-=dx;if(!bz)P.z-=dz
  for(const a of KAY){const c=cos(a),n=sin(a),k=c>.2?c:.2;if(k*L<=gitti)break;const ex=(dx*c-dz*n)*k,ez=(dx*n+dz*c)*k;if(free(P.x+ex,P.z+ez)){P.x+=ex;P.z+=ez;vx=ex/dt;vz=ez/dt;return}}
  // pürüzlü kaya kenarı: her küçük adım kapalı kalabilir. Açık tarafı bulup kenar boyunca kaydır, gerekirse birkaç santim dışarı al
  if(gitti<L*.3){let nx=0,nz=0;for(let i=0;i<12;i++){const X=cos(i*pi/6)*.15,Z=sin(i*pi/6)*.15;if(free(P.x+X,P.z+Z)){nx+=X;nz+=Z}}
   const l=Math.hypot(nx,nz);if(l>.05){nx/=l;nz/=l;const u=dx*nx+dz*nz,tx=dx-nx*u,tz=dz-nz*u;if(Math.hypot(tx,tz)>L*.15)for(const e of [.01,.03,.06,.1])if(free(P.x+tx+nx*e,P.z+tz+nz*e)){P.x+=tx+nx*e;P.z+=tz+nz*e;vx=tx/dt;vz=tz/dt;return}}}
  if(!bx)P.x+=dx;if(!bz)P.z+=dz}
 if(bx)vx=0;if(bz)vz=0
}
let bmxDur=()=>{} // bisiklet kurulunca dolar; ilk reset() ondan önce çalışır
// me: oyuncunun kendisi; yüksekteyken eşyanın üstünden geçer
function ok(x,z,me){
 if(garden)return G.ok(x,z,P.y,me)
 if(!garden&&abs(x-1.25)<.36&&abs(z-14.8)<.9&&wcSlide<.9)return false
 if(me&&P.y>.12){if(hit(walls,x,z,.32)||(hit(objects,x,z,.32)||Math.hypot(x-cx,z-cz)<=1.55)&&katMax(x,z,.26)>P.y+ADIM)return false}
 else if(hit(objects,x,z,.32)||Math.hypot(x-cx,z-cz)<=1.55)return false
 if(wcSlide>.88&&x>-.74&&x<1.41&&abs(z-13.965)<.348)return false
 if(z<0){
  let corner=z>turnZ+.35&&x>7.7&&x<outer-.36
  if(!corner&&(x/8.55)**2+(z/10.29)**2>=1)return false
  if(z>-.36&&x<9.52&&slide<.76)return false
  return true
 }
 if(x>=8.64){
  if(x>outer-.36||z>23.64)return false
  if(x>9.53)return true
  return z>13.96&&z<15.64&&sideSlide>.8||z>20.66&&z<22.34&&suiteSlide>.8
 }
 return abs(x)<8.67&&z<23.55&&(z<8||x>1.25||(z>=12.6&&x> -2.5)||(x> -1.49&&z>9.13))&&(z>.36||slide>.76)
}
// Feathered contact shadows beneath the indoor furniture.
const contacts=group(A)
function contactShadow(x,y,z,w,d){
 for(let j=0;j<4;j++){
  const meshObj=mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x2f1e31,transparent:true,depthWrite:false,opacity:.073}),x,y+.0007*j,z,contacts)
  meshObj.rotation.x=-pi/2;meshObj.scale.set(w*(.83+j*.075),d*(.79+j*.129),1);meshObj.castShadow=false
 }
}
contactShadow(-5.4,.04,4.1,1.39,1.36)
contactShadow(-5.4,.04,7.22,1.72,.77)
contactShadow(-5.4,.04,1.02,2.17,.86)
contactShadow(-8.39,.008,4,.77,3.22)
contactShadow(.66,.005,1.91,2.06,1.78)
contactShadow(6.89,.003,9.62,1.19,1.76)
contactShadow(5.02,.003,22.32,1.85,1.96)
// Tüm insanlar (oyuncu, oda arkadaşları, önizleme) Universal Rig modeli; eski görünüm verisi yeni seçeneklere çevrilir.
function mapLook(a){
 if(!a)return modern({body:'Male'})
 if(a.v2)return modern(a.v2)
 const sk=['light','tan','olive','brown','dark'],n=(a.coat||0)+(a.pants||0)*3+(a.style||0)*5,L=LOOKS[n%(LOOKS.length-1)][2]
 return {body:a.gender?'Female':'Male',...structuredClone(L),hair:a.gender?['dalgali','Long','kut','atkuyrugu'][(a.cut||0)%4]:['dagin','fade','geriye','kivircik','perdeli'][(a.cut||0)%5],beard:!a.gender&&a.beard?'kisa':'',hairColor:swatches.hair[a.hair]||null,skin:sk[Math.min(4,Math.floor((a.skin||0)/3))],build:['','ince','iri','dolgun'][(a.build||0)%4]}
}
function buildActor(look=starter,object=group(),preview=false){
 object.userData.v2=true;let av=null,dead=false
 const ready=makeAvatar(object,mapLook(look),{holdModel:(kind,g)=>heldModel(kind,g,look?.v2?.skins?.[kind]||'')}).then(a=>{if(dead)a.dispose();else av=a;return a}).catch(e=>console.warn('actor',e))
 return {object,animate:(...x)=>av?.animate(...x),muzzle:o=>av?.muzzle(o),av:()=>av,ready,kill(){dead=true;av?.dispose()},shade:object===hero||preview?null:makeShade()}
}
function removeActor(actor){
 if(actor.kill){actor.kill();actor.shade?.removeFromParent();if(actor.object!==hero)actor.object.removeFromParent();return}
 if(actor.object?.userData?.v2){actor.object.clear();if(actor.object!==hero)actor.object.removeFromParent();return}
 for(const g of [actor.object,actor.shade]){
  if(!g)continue
  g.getObjectByName('SplatLayer')?.removeFromParent()
  g.traverse(node=>{if(node.isMesh){
   if(!node.userData.shared)node.geometry.dispose()
   if(node.isSkinnedMesh)node.skeleton.dispose()
   if(!Array.from(mats.values()).includes(node.material)){node.material.map?.dispose();node.material.dispose()}
  }})
  g.clear();if(g!==hero)g.removeFromParent()
 }
}
let playerMotion=()=>{}
function wear(appearance){
 return
 removeActor({object:hero});playerMotion=buildActor(appearance,hero).animate;if(stuckT>0)dressDirt(hero,true)
}
function makeShade(){
 const shade=group()
 shade.visible=false
 for(let i=0;i<5;i++){
 let ring=mesh(new T.CircleGeometry(.235+.062*i,32),new T.MeshBasicMaterial({transparent:true,color:0x321b36,depthWrite:false,opacity:.103}),0,.014+.001*i,.08,shade)
 ring.rotation.x=-pi/2;ring.scale.y=1.24;ring.castShadow=false
 }
 return shade
}
const shade=makeShade(),P=hero.position,canvas=r.domElement
const coarse=matchMedia('(pointer: coarse)').matches
let pvp=null,raid=null,dalis=null,sak=null,dol=null,osur=null,ihtiyac=null,konsol=null
let page='intro',garden=false,yaw=0,pitch=.16,zoom=3.52,keys={},joy=[0,0],drag=null,view=false,first=false,freeLook=false
const jump=new Jump()
let vx=0,vz=0,vy=0,air=false,queued=0,land=0,turn=0,wave=0,smoothedDistance=3.52,pace=0,stepDist=0,zoomLift=0,sprinting=false
let mode=0,force=true,ac=null,loud=true,touched=false,toastTimer,locked=false,previous='intro',lastMove=0
const mainPage=document.body.dataset
let fight={hp:100,gear:0,strike:0,hurt:0},nextPunch=0,respawn=0,flash=0,weather=0
let seat=0,returnPoint=null,gesture=0,task=0,elapsed=0,rolled=false,holster=false,haze=0,roomOutfit=null
// Etkiler birikir: her içki/sarma ekler, zamanla azalır.
let drunk=0,high=0,pendingHigh=0,fallT=0,falls=0,blackout=0,hic=6,stare=0
const footS={t:-1,d:1,v:0,y:0};let useQueued=0,combo=0,comboUntil=0,impactAt=0,shake=0,freeze=0,lunge=0,bagHits=0,hitGlow=0,fovKick=0
let menu=false,fridgeTook=false,emptyOpens=0,doorTimer=0,boltT=0,autoClock=0,konami=[],logoTaps=0,logoTimer=0
let gmIsin=()=>{}
const gmState={sakin:false,auto:false,disco:false,slow:false,god:false,ghost:false,speed:1,jump:1,scale:1,gravity:0}
const fx=postFX(r,!!gl)
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const dial=makeDial({icon,bank:{play:(...a)=>window.__bank?.play(...a)}})
function doGesture(i){
 if(!fight.hp||task||air||page!=='play')return
 customClip=null;gesture=i;wave=[0,2.1,6,3.4,1.7,1.7,5,2.3,3.3][i]
 if(!seat)hero.rotation.y=yaw
 if(!garden)dip.son.tepki(1)
}
const itemImg=k=>thumb('item',k)
// kameriyeye gider ve boş sandalyeye oturur
async function masaGit(){try{await pvpCtx.go('orman')}catch{return}if(seat)stand();pvpCtx.warp(1000+MASA.x-1.9,1000+MASA.z+.9,-pi/2);sit()}
function gamesMenu(){return [
  ...(garden&&G.foot&&!bm.on?[{label:'Takım maçı',icon:'trophy',sub:G.foot.match.on?'Sürüyor':'Takım kur, 6–7 dk',act:()=>G.foot.match.open()}]:[]),
  {label:'Basket maçı',icon:'circle-dot',sub:bm.on?'Sürüyor':'1v1, 2v2, 3v3',act:()=>{if((pvp?.on||sak?.on||dol?.on)||raid?.on||G.foot?.match?.on)return notify('Önce süren maçı bitir.');bm.open()}},
  {label:'Eşya saklambacı',icon:'eye',sub:sak?.on?'Sürüyor':'Eşyaya dön, kıpırdama',act:()=>sak.open()},
  {label:'PvP',icon:'crosshair',sub:pvp?.on?'Maç sürüyor':'Maç kur, botlarla ya da odayla',act:()=>pvp.open()},
  ...(garden&&G.etk?[{label:'Orman ve köy',icon:'leaf',sub:'Sekiz etkinlik, doğa defteri',items:()=>G.etk.liste()}]:[]),
  {label:'Oyun masası',icon:'spade',sub:garden?'Kameriyede, evin doğusunda':'Gönen’de, kameriyede',act:()=>{if((pvp?.on||sak?.on||dol?.on)||raid?.on||bm.on||G.foot?.match?.on)return notify('Önce süren maçı bitir.');masaGit()}},
  ...(garden?[]:[{label:'Yüksek atlama',icon:'waves',sub:'34. kattan havuza',act:()=>{if((pvp?.on||sak?.on||dol?.on)||raid?.on)return;if(task)endTask(true);if(seat)stand();if(skate.on)skate.stop(true);if(bmx.on)bmx.stop(true);kanat.birak(true);pvpCtx.warp(0,-8.4,0);dalis.go()}}]),
  {label:'Mahzen',icon:'skull',sub:raid?.on?'Sefer sürüyor':'Kadro kur: tank, ADC, şifacı',act:()=>raid.open()},
 ]}
// Q menüsü: envanter, animasyonlar, kombinler, eşyalar, skorlar tek çarkta; dallar yeni çark açar
function rootMenu(){
 const clips=()=>{const g={};for(const [n,c] of Object.entries(kitClips))(g[c.userData?.pack||'Diğer']??=[]).push(n);const IC={'Günlük':'person-standing','Hareket':'footprints','Dövüş':'hand-metal','Silah & büyü':'wand-sparkles','İş & eşya':'wrench'};return Object.entries(g).map(([p,l])=>({label:p,icon:IC[p]||'sparkles',sub:l.length+' animasyon',items:l.sort((a,b)=>clipName(a).localeCompare(clipName(b),'tr')).map(n=>({label:clipName(n),icon:IC[p]||'sparkles',act:()=>playClip(n)}))}))}
 const IG=['','hand','music','party-popper','hand-metal','x','angry','hand','sparkles'],bagItems=()=>Array.from({length:20},(_,i)=>i).filter(i=>bag.info(i)).map(i=>{const e=bag.info(i);return {label:e.name,...(e.kind==='fist'||e.kind==='gear'?{icon:e.icon}:{img:itemImg(e.kind)}),sub:i===bag.held?'elinde':e.left!=null&&e.left<1?'%'+Math.round(e.left*100):'',act:()=>bag.select(i,true)}})
 return {title:'Hızlı menü',items:[
  {label:'Envanter',icon:'backpack',sub:'Çantanı aç',act:()=>openLoot('bag')},
  {label:'Hareketler',icon:'hand',sub:'Selam, dans, alkış',items:()=>gestures.map((g,i)=>({label:g,icon:IG[i+1]||'hand',act:()=>doGesture(i+1)}))},
  {label:'Bombalar',icon:'bomb',sub:'12 bomba, roket, kanca',items:()=>bombaMenu()},
  {label:'Şakalar',icon:'party-popper',sub:'Tükür, air horn, pasta · Ş',items:()=>saka.menu()},
  {label:'Animasyonlar',icon:'person-standing',sub:Object.keys(kitClips).length+' klip',items:clips},
  {label:'Eline al',icon:'hand-platter',sub:'Çantadaki eşyalar',items:bagItems},
  {label:'Kombinler',icon:'shirt',sub:'Anında giyin',items:()=>[{label:'Gardırop',icon:'shirt',act:()=>openLoot('wear')},...LOOKS.map(([id,n,l])=>({label:n,img:thumb('look',id),act:()=>wearLook(l)}))]},
  ...(garden&&G.map?[{label:'Harita',icon:'map',sub:'Gezdikçe açılır · M',act:()=>G.map.toggle(true)}]:[]),
  {label:'Araçlar',icon:'gamepad-2',sub:'Bisiklet, kaykay, kanat',items:()=>[...kanat.menu(),{label:bmx.on?'Bisikletten in':'Bisiklet',icon:'gamepad-2',sub:'BMX, yanına gelir',act:()=>bmx.on?bmxIn():bmxBin()},{label:'Kaykay',img:itemImg('kaykay'),act:()=>{if(bmx.on)bmx.stop(true);const i=bag.find('kaykay');if(i>=0)bag.select(i,true);else bag.add('kaykay',true)}},{label:'Bisikletin rengi',icon:'spray-can',items:()=>bmxRenkler()}]},
  {label:'Oyunlar',icon:'trophy',sub:'Maçlar, mahzen, masa',items:()=>gamesMenu()},
  {label:'Skorlar',icon:'trophy',sub:'Tablolar ve istatistik',act:()=>openLoot('score')},
  {label:'Yetenekler',icon:'medal',sub:'Seviyen',act:()=>{stats.toggle(true);unlock()}},
  {label:'Ayarlar',icon:'settings',sub:'Nişangâh, ses, görüntü',act:()=>{settingsUI.toggle(true);unlock()}}
 ]}
}
function playClip(n){if(!fight.hp||task||page!=='play')return;gesture=wave=0;customClip={clip:n,t:0}}
function wearLook(l){const L={...modern(GS.look2||{body:'Male'}),top:'',bottom:'',shoes:'',outer:'',hat:'',eyes:'',...structuredClone(l)};L.colors={...(l.colors||{})};L.extras={...(l.extras||{})};setLook(L);bank.play('rpg_cloth1',{vol:.5})}
const eleAl=k=>{const i=bag.find(k);if(i>=0)bag.select(i,true);else bag.add(k,true)}
function bombaMenu(){const O=k=>{const b=bomba.yazi(k);return {label:b?b.ad:kinds[k].name,img:itemImg(k),sub:b?bombaBilgi(k).s:{s_roket:'Tek roket',s_sekme:'Altı bomba, üç sekme',s_kanca:'Duvara tutun, uç',s_alev:'8 metre, 6 saniye yakıt',s_dondur:'Dondurur, gölü buz tutar',s_doner:'120 mermi, dönünce atar',s_yay:'Ger, bırak',s_simsek:'Yandakine de sıçrar',s_cekim:'Tut, fırlat',s_testere:'Üç çekişte çalışır'}[k],act:()=>eleAl(k)}};return [...BOMBALAR.map(O),{label:'Özel silahlar',img:itemImg('s_alev'),sub:'Alev, buz, şimşek, testere…',items:()=>['s_roket','s_sekme','s_kanca','s_alev','s_dondur','s_doner','s_yay','s_simsek','s_cekim','s_testere'].map(O)},{label:'Duman rengi',icon:'spray-can',items:()=>[['Beyaz','#e8ecf2'],['Kırmızı','#e0353c'],['Mavi','#3f86f0'],['Yeşil','#3fb55a'],['Sarı','#f0c22e'],['Mor','#9a55e8'],['Pembe','#f26bb0'],['Siyah','#2b2d31']].map(([l,c])=>({label:l,icon:'spray-can',act:()=>{bomba.duman.renk=c;eleAl('b_duman')}}))}]}
// ===== Eşyalar, ihtiyaçlar, ev eşyaları =====
const gearName=check=>fight.gear?gearNames[fight.gear]:(check?'':'Ekipman yok')
let deal=null,responding=false,dealDeadline=0,using=null,passYaw=0,passing=false,punchQueue=0,chainGear=-1
const mobileTask=()=>task>=2&&task<=4
const bag=makeBag({locked:()=>!!task||!!deal||passing,notify:(t,ms)=>notify(t,ms),gearName})
const fxs=sfx(()=>loud?ac:null)
// Bedenden ve eldekinden çıkan sesler odaya da gider; alan, sesi çıkaranın uzaklığına göre duyar
const SESLER=['fart','grunt','plop','pee','flush','shower','snore','gulp','crunch','lighter'],uzakSes={k:1},fxsUzak=sfx(()=>loud?ac:null,uzakSes)
for(const n of SESLER){const cal=fxs[n];fxs[n]=(...a)=>{cal(...a);if(net.mode)net.yakin('ses',[n,...a.filter(v=>v===true||Number.isFinite(v)||typeof v==='string').slice(0,2)])}}
net.on('ses',(d,from)=>{
 const q=team.peers.get(from);if(!q||!Array.isArray(d)||!SESLER.includes(d[0])||!!q.pose[8]!==!!garden||page==='intro')return
 const p=q.actor.object.position,m=Math.hypot(p.x-P.x,p.y-P.y,p.z-P.z);if(m>24)return
 uzakSes.k=Math.min(1,1.15/(1+m*.16))*(1-m/24);fxsUzak[d[0]](...d.slice(1,3));if(d[0]==='fart')fartBulut(p.x,p.y,p.z,q.actor.object.rotation.y)
})
const currentGear=()=>bag.heldEntry().kind==='gear'?fight.gear:0
const needs={hunger:22,thirst:25,pee:12,poop:15}
try{Object.assign(needs,JSON.parse(localStorage.getItem('gz-needs'))||{})}catch{}
const smell={wc:0,bath:0,air:0},warned={}
let peeing=0,peeDrip=0,fartCd=0,farts_=[]
let pendingBurst='',contact='',stuckT=0,deathCause='',occupant=[null,null,null,null],menuDef=null,menuTab=0,useDone=false,showerDrops=null,saveClock=0,finished=0
seats.push([-.98,15.075,-pi/2,.77,'Klozet','wc'],[.17,22.91,0,.77,'Klozet','wc'])
const toilets=[{seat:seats.length-2,room:'wc',node:'W',x:-1.15,z:15.075,yaw:pi-.3},{seat:seats.length-1,room:'bath',node:'M3',x:.17,z:23.08,yaw:2.6}]
toilets.forEach((t,i)=>t.free=()=>!occupant[i]&&smell[t.room]<85)
const rooms={wc:[-2.5,1.25,12.6,17],bath:[-2.5,1,17,24]}
const roomAt=(x,z)=>Object.keys(rooms).find(k=>{const r=rooms[k];return x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]})
function nearestSeat(){
 if(air||!fight.hp||view||!garden&&(P.z<0||P.z>=8))return 0
 const others=team.positions()
 let best=0,d=1.88
 for(let i=1;i<seats.length;i++){
  if(seats[i][5]==='wc'||(i>10)!==garden||garden&&seats[i][0]<500||others.some(p=>p[9]===i))continue
  const [x,z]=seats[i],dist=Math.hypot(P.x-x,P.z-z)
  if(dist<d){best=i;d=dist}
 }
 return best
}
function stand(){
 if(!seat)return
 const i=toilets.findIndex(t=>t.seat===seat)
 if(i>=0&&occupant[i]==='sen')occupant[i]=null
 glide.set(P.x-returnPoint.x,0,P.z-returnPoint.z);P.copy(returnPoint);P.y=basilan(P.x,P.z);seat=0;returnPoint=null;wave=gesture=0
 hero.rotation.y=yaw;smoothedDistance=min(smoothedDistance,1.9)
}
function sit(){
 if(task||!fight.hp)return
 if(seat)return stand()
 seat=nearestSeat()
 if(!seat)return notify('Boş bir koltuğa veya sandalyeye yaklaş.')
 const [x,z,a]=seats[seat]
 returnPoint=P.clone();glide.set(P.x-x,0,P.z-z);P.set(x,gndAt(x,z),z);hero.rotation.y=a
 yaw=a+(seat<6?2.68:seat<9?.72:seat<11?-.53:2.77)
 pitch=.19;smoothedDistance=1.9
 first=view=false;turn=pace=vx=vy=vz=queued=wave=gesture=land=0;zoomLift=P.y;account.reward(2)
 clearInput()
}
const atTable=()=>garden?G.ready&&Math.hypot(P.x-995.6,P.z-995.75)<1.75:P.z>.22&&(Math.hypot(P.x-2.58,P.z-1.24)<2.06||Math.hypot(P.x-1.96,P.z-1.31)<1.88)
function cancelFX(){
 drunk=high=pendingHigh=haze=0;fallT=0
 if(task){endTask(true)}
}
const sayings={
 drunk:['Hafif çakırkeyif.','Dünya biraz dönmeye başladı.','Ayaklar kendi kafasına göre.','Yer neden dalgalanıyor?','Her şey iki tane.','Bir tane daha mı? Emin misin?'],
 high:['Hafif bir dalga…','Renkler parladı.','Martılar konuşuyor gibi.','Zaman yavaşladı.','Her şey çok komik.','Uzaydasın.'],
 fall:['Yer çok yakınmış…','Kim koydu bu zemini buraya?','Plan buydu zaten.','Yerçekimi kazandı.','Bir dakika burada yatıyorum.']
}
const pick=(list,v)=>list[Math.min(list.length-1,Math.floor(v*list.length/1.25))]
function startFall(){
 if(fallT||gmState.god||seat||air)return
 fallT=.001;falls++;scores.stat('fall');bank.play('bodyfall',{vol:.85})||bank.play('impact_soft_heavy',{vol:.8,rate:.75});bank.play('hurt',{vol:.35});footfall(true);shake=max(shake,.5)
 notify(pick(sayings.fall,Math.random()),2200)
 if(falls>=3)account.reward(64)
}
function hiccup(){
 notify(['hık!','Hık.','hık… pardon.'][Math.floor(Math.random()*3)],900)
 if(!ac||!loud||ac.state!=='running')return
 const src=ac.createBufferSource(),band=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime
 src.buffer=ac.noise;band.type='bandpass';band.frequency.setValueAtTime(900,t);band.frequency.exponentialRampToValueAtTime(380,t+.12);band.Q.value=3
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.3,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.16)
 src.connect(band).connect(g).connect(ac.destination);src.start(t);src.stop(t+.2)
}
// Görevler: 1 sar, 2 çek, 3 yudum, 4 ısır, 5 işe, 6 sıç, 7 uyu, 8 duş, 9 pişir, 10 lavabodan su
const taskLength={1:rollLength,2:3.3,3:1.9,4:1.6,5:5,6:8.5,8:6,9:4.2,10:2.2}
function startTask(n){
 task=n;elapsed=0;useDone=taskDone=false;if(aiming)setAim(false);wave=gesture=queued=punchQueue=comboUntil=0
 using=mobileTask()?bag.heldEntry():null
 if(!mobileTask()){turn=pace=vx=vz=land=0;clearInput()}
}
function activeItem(){
 if(dalis?.on)return {kind:'fist',type:'tool'}
 const e=bag.heldEntry()
 return mobileTask()&&using&&e.kind!==using.kind?{...using,left:.03}:e
}
function offer(raw,pid,now){
 if(!raw){if(deal&&!responding)notify('Teklif kapandı.',1300);deal=null;$('trade').hidden=true;return}
 const incoming=raw.to===pid
 dealDeadline=performance.now()+Math.max(0,raw.until-now)
 if(deal?.id===raw.id)return
 deal={...raw,incoming}
 const label=e=>kinds[itemIDs[e.kind]].name+' %'+Math.round(e.left*100)
 $('tradeTag').textContent=raw.b?'TAKAS':'HEDİYE'
 $('tradeName').textContent=incoming?raw.sender+' teklif gönderdi':raw.recipient+' yanıtlıyor…'
 $('tradeLine').textContent=(incoming?'Alacağın ':'Verdiğin ')+label(raw.a)+(raw.b?(incoming?'   /   Verdiğin ':'   /   Alacağın ')+label(raw.b):'')
 $('yesTrade').hidden=!incoming
 $('noTrade').textContent=incoming?'N · Reddet':'N · Geri çek'
}
async function respond(accept){
 const item=deal
 if(!item||responding||accept&&!item.incoming)return
 if(accept&&(task||air||fallT||!fight.hp))return notify('Önce hareketini tamamla.')
 responding=true
 try{
  await team.give({action:accept?'accept':'cancel',id:item.id})
  if(!accept)offer(null)
 }catch(e){notify(e.message)}
 finally{responding=false}
}
async function passItem(swap=false){
 if(deal)return respond(true)

 const e=bag.heldEntry(),to=team.nearby()
 if(!fight.hp||!to||bm.on||task||passing||air||fallT||blackout||e.type==='tool'||page!=='play')return
 if(swap&&!to.serial)return notify('Takas için arkadaşının da elinde bir eşya olmalı.')
 if(!swap&&!to.canGift)return notify('Arkadaşının boş bir yuvası olmalı.')
 passing=true;passYaw=to.yaw;if(!seat)hero.rotation.y=to.yaw;startTask(11)
 try{
  await new Promise(resolve=>setTimeout(resolve,420))
  if(task!==11||!fight.hp||page!=='play')return
  await team.give({action:'offer',pid:to.pid,id:crypto.randomUUID(),serial:e.serial,swap,otherSerial:to.serial})
  notify('Teklif gönderildi · '+to.name,1400)
 }catch(err){notify(err.message,2000)}
 finally{passing=false;if(task===11)endTask()}
}
function wirePose(){
 const e=activeItem()
 return [P.x,P.y,P.z,Math.atan2(sin(hero.rotation.y),cos(hero.rotation.y)),page==='play'?pace:0,vy,land,wave>0?1:0,garden?1:0,seat,gesture,task,elapsed,currentGear()?0:1,jump.flip||0,
  itemIDs.indexOf(e.kind),e.left||0,e.lit?1:0,fight.combo||1,fight.dur||0,fallT,
  !passing&&!task&&page==='play'&&fight.hp>0&&bag.space()&&!e.lit&&performance.now()>=nextPunch?1:0,e.serial||0,task===11?Math.atan2(sin(passYaw-hero.rotation.y),cos(passYaw-hero.rotation.y)):0,gmState.scale,menuDef?.at===icebox?1:0
 ].map((v,i)=>i===16?Math.round(v*10000)/10000:i===22?v:Math.round(v*100)/100)
}
function useHeld(){
 const e=bag.heldEntry()
 if(ozel?.donuk||deal||view||air&&e.type!=='bomba'&&!GUNS[e.kind]?.ozel||task||!fight.hp||fallT||blackout||performance.now()<nextPunch)return false
 if(e.type==='bomba')return bomba.bas(e.kind)
 if(e.type==='tool')return false
 if(e.type==='ride'){if(garden&&(G.riding||swim||climbT))return false;if(skate.on)skate.stop();else{guardOff();skate.start();chaos.event('skate',10,P);if(!store_.kay){store_.kay=1;try{localStorage.setItem('gz-kay','1')}catch{}notify(dokunmatik?'Zıpla ollie, Vur kickflip, çubukla başka hareketler. Nişan havada tutma, yerde manual.':'Boşluk ollie, sol tık kickflip, W A S D ile başka hareketler. Sağ tık havada tutma, yerde manual.',5200)}}return true}
 if(e.type==='mop')return true
 if(e.type==='bball'){return chargeStart()}
 if(GUNS[e.kind])return hunt(e);if(e.type==='gun')return fire(e)
 if(e.type==='melee')return swing(e)
 if(e.type==='throw'||e.type==='squirt'){toss(e);return true}
 if(e.type==='smoke'&&bag.light()){fxs.lighter();notify('Ciguranziyi yaktın. Kor yanıyor.',1200)}
 if(!seat&&pace<.1)hero.rotation.y=yaw
 startTask(e.type==='smoke'?2:e.type==='drink'?3:4)
 return true
}
const beatRail=$('rhythm')
let hits=0
let clogRisk=.15
const skill=skillGame({tick:n=>fxs.paper(Math.min(3,n)),miss:()=>fxs.paper(-1)})
window.__mini=null;const mini=window.__mini=makeMini({sfx:{play:(...a)=>window.__bank?.play(...a)},tone:o=>window.__tone?.(o),sakin:()=>GS.reduceMotion})
function miss(reason){
 stats.onEvent('rollTry');endTask(true);fxs.paper(-1);notify(reason+' · Ciguranzi olmadı.',2200)
}
// Sarma: dönen ibre, her aşamada daha hızlı ve daha dar yeşil yay. Tek ıska = bozuldu.
function showBeat(){}
function tapBeat(){skill.press()}
function startRoll(){
 hits=0
 const rs=stats.mult.rollSpeed(),rw=stats.mult.rollWidth()
 mini.start('sarma',{},r=>{
  if(task!==1)return
  if(r.cancel){hits=0;endTask(true);return}
  if(!r.ok){hits=0;miss(r.reason||'Bozuldu');return}
  scores.submit('sarma',Math.round((r.quality||0)*100));hits=3;stats.onEvent('rollTry');endTask()
 })
}
function roll(){
 if(deal)return
 if(view||air||task||!fight.hp)return
 const e=bag.heldEntry()
 if(e.kind==='joint')return useHeld()
 if(atTable()){
  if(!bag.space())return notify('Önce çantada bir yer aç.')
  if(fallT||blackout||performance.now()<nextPunch)return
  if(!seat)hero.rotation.y=garden?Math.atan2(P.x-995.6,P.z-995.75):Math.atan2(P.x-2.26,P.z-1.27)
  document.body.classList.add('rolling')
  startTask(1);fxs.paper(0);startRoll();return
 }
 const j=[0,1,2,3,4,...Array.from({length:15},(_,i)=>i+5)].find(i=>bag.info(i)?.kind==='joint')
 if(j!=null){bag.select(j,true);return useHeld()}
 notify('Sarmak için salonun cam kenarındaki masaya git.')
}
function applyUse(){
 const left0=bag.heldEntry()?.left;const hungry=needs.hunger;const res=bag.consume();if(!res)return
 const fx=res.fx||{};if(res.type==='food'&&hungry<4)stuffed++;else if(res.type==='food')stuffed=max(0,stuffed-1)
 for(const k of ['hunger','thirst','pee','poop'])if(fx[k])needs[k]=clamp(needs[k]+fx[k],0,100)
 if(fx.heal){fight.hp=min(100,fight.hp+fx.heal);bank.play('ui_confirmation_001',{vol:.35});chaos.burst(P.x,P.y+1,P.z,26,{color:'#ff5a6a',s:.045,life:1,g:-1.4,d:1.2},1.2,1.4);chaos.floatText('+'+fx.heal+' can',P.x,P.y+2.1,P.z)}
 const before=drunk
 if(fx.drunk)drunk=clamp(drunk+fx.drunk,0,1.4)
 if(fx.high)pendingHigh=min(1,pendingHigh+fx.high)
 if(fx.drunk>0&&Math.floor(drunk*4)>Math.floor(before*4))notify(pick(sayings.drunk,drunk),2000)
 if(res.done&&fx.drunk>0&&++finished>=10)account.reward(32)
 if(res.type==='drink')fxs.gulp(res.kind,left0);else if(res.type==='food')fxs.crunch(res.kind);nausea(res,before)
 if(res.done)scores.stat(res.type==='drink'?'drink':res.type==='food'?'eat':'smoke')
}
// ── mide: çok içince ya da tıka basa yiyince bulanır, kusar. Kusmak ayıltır; leke vileda ister
var stuffed=0,queasy=0,pukeT=0,pukeDrip=0
function nausea(res,before){
 if(pukeT||queasy)return;const lim=res.fx?.drunk>0&&drunk>.72?(drunk-.72)*1.15:0,full=res.type==='food'&&stuffed>=4?.45:0
 if(Math.random()<max(lim,full)){queasy=2.6;notify(full?'Fazla yedin. Miden kalkıyor…':'Miden bulanıyor…',1900)}
}
function pukeStep(dt){
 if(queasy>0){queasy-=dt;if(queasy<1.5&&queasy+dt>=1.5)bank.play(GS.look2?.body==='Female'?'retchf':'retch',{vol:.55});if(queasy<=0){queasy=0;if(task||seat||swim||garden&&G.riding||!fight.hp||blackout||fallT||air){queasy=.6}else{if(skate.on)skate.stop(true);pukeT=.001;pukeDrip=0;stuffed=0;setAim(false);guardOff();clearInput();bank.play(GS.look2?.body==='Female'?'vomitf':'vomit',{vol:.85,jitter:.04});scores.stat('puke')}}}
 if(!pukeT){fight.puke=0;return}
 pukeT+=dt;fight.puke=pukeT;vx=vz=0;pace=0;const f=hero.rotation.y,fx=-sin(f),fz=-cos(f),t=pukeT
 if(t>.5&&t<1.75){for(let i=0;i<9;i++){const s=.7+Math.random()*.9;chaos.bits.emit(P.x+fx*.44+(Math.random()-.5)*.05,P.y+1.12,P.z+fz*.44+(Math.random()-.5)*.05,fx*s+(Math.random()-.5)*.35,-.4+Math.random()*.4,fz*s+(Math.random()-.5)*.35,{color:['#b7a24a','#8f8a3a','#c9b56a','#7d6a2c'][i%4],s:.028+Math.random()*.024,life:.6,g:9.4,d:.15,bounce:.12})}
  pukeDrip-=dt;if(pukeDrip<0){pukeDrip=.16;const d=.62+Math.random()*.25;currentMud().pool(P.x+fx*d+(Math.random()-.5)*.2,P.z+fz*d+(Math.random()-.5)*.2,'kus',.13)}}
 if(t>1.1&&t-dt<=1.1){drunk=max(0,drunk-.45);needs.hunger=min(100,needs.hunger+22);needs.thirst=min(100,needs.thirst+14);smellAt(9);chaos.event('puke',35,P);haze=0}
 if(t>2.5){pukeT=0;fight.puke=0;notify('Rahatladın. Yerdeki leke vileda ister.',2200)}
}
let uykuO=0 // tek başınayken uyumak zamanı hızla akıtır
function endTask(cancel=false){
 const t=task;task=elapsed=0
 if(t===1){document.body.classList.remove('rolling');if(hits!==3)cancel=true}
 if(skill.active&&t)skill.cancel()
 if(mini.active&&t)mini.cancel()
 if(t===5||t===6)stand()
 if(t===8){if(showerDrops)showerDrops.visible=false;if(returnPoint){P.copy(returnPoint);returnPoint=null}}
 if(t===7&&uykuO){uykuO=0;account.uyku(Math.round(gun.world.o))}
 if(t===7){fight.lie=false;P.y=gndAt(P.x,P.z);if(returnPoint){P.copy(returnPoint);P.y=basilan(P.x,P.z);returnPoint=null}}
 if(cancel)return
 if(t===1){chaos.event('rollPerfect',80,P);if(stats.perk('sarma',20))bag.add('joint',false);if(bag.add('joint',true)>=0)notify('Ciguranzi hazır.',2200)}
}
function updateSocial(dt){
 skill.update(dt)
 if(!fight.hp){stand();if(task)endTask(true);wave=gesture=0;return}

 if(task){
  elapsed+=dt
  const L=taskLength[task]
  if(task===2&&elapsed>=.75&&!useDone){useDone=true;applyUse()}
  if(task===2&&elapsed>=1.45&&elapsed-dt<1.45)breath(true)
  if(task===3&&elapsed>=.7&&!useDone){useDone=true;applyUse()}
  if(task===4&&elapsed>=.5&&!useDone){useDone=true;applyUse()}
  if(task===10&&elapsed>=.7&&!useDone){useDone=true;needs.thirst=0;needs.pee=min(100,needs.pee+4);fxs.gulp()}
  if(task===5){peeing=0;needs.pee=max(0,needs.pee-dt*24);smellAt(dt*2)}
  if(task===6){needs.poop=max(0,needs.poop-dt*13);smellAt(dt*12.5);if(Math.random()<dt*.5)fxs.fart();if(elapsed>=1&&elapsed-dt<1)fxs.grunt()}
  if(task===7){if(!net.mode&&gun.world.auto){gun.world.o-=dt*50e3;uykuO=1}fight.hp=min(100,fight.hp+dt*2.5);drunk=max(0,drunk-dt*.02);if(Math.random()<dt*.35)fxs.snore()}
  if(task===8&&showerDrops){showerDrops.visible=true;showerDrops.children.forEach((d,i)=>{d.position.y=2.2-((time.value*3.2+i*.137)%1)*2.1})}
  if(L&&(elapsed>=L||taskDone)&&!mini.active){const t=task;taskDone=false;endTask();if(t===6)notify('Sifonu çekmeyi unutma. Koku bir süre kalacak.',2200);if(t===8){stuckT=0;if(team.active())contact='clean';cleanBlobs(hero);notify('Tertemiz oldun.',1400)}}
 }
 const ramp=min(pendingHigh,dt*.3),previousHigh=high
 pendingHigh-=ramp
 drunk=max(0,drunk-dt*.013);high=clamp(high+ramp-dt*.0095,0,1.6)
 if(Math.floor(high*5)>Math.floor(previousHigh*5))notify(pick(sayings.high,high),1650)
 haze=min(1,T.MathUtils.smoothstep(high,0,.55)*(.8+.2*min(1,high)))
 if(fallT){fallT+=dt;if(fallT>3.1)fallT=0}
 pukeStep(dt)
 if(drunk>=1.15&&!blackout&&!pukeT){blackout=.001;scores.stat('blackout');notify('Fazla kaçtı…',1600)}
 if(blackout){
  blackout+=dt
  if(blackout>1.7&&blackout-dt<=1.7){reset('living');drunk=.55;high=pendingHigh=0;notify('Sızdın. Salonda uyandın, başın zonkluyor.',3400)}
  if(blackout>3.4)blackout=0
 }
 if(drunk>.35&&!task){hic-=dt;if(hic<0){hic=5+Math.random()*10;hiccup()}}
 if(wave>0)wave=max(0,wave-dt)
 if(!wave)gesture=0
 updateNeeds(dt)
}
const srv=()=>team.active()&&!team.p2p()
function smellAt(n){if(srv())return;const r=roomAt(P.x,P.z);if(r)smell[r]=min(100,smell[r]+n)}
// < tuşu: osuruk. Ortamın kokusu çok az artar; Alice ve pantolon etkilenir
function fartBulut(px,py,pz,f){const x=px+sin(f)*.2,z=pz+cos(f)*.2;for(let i=0;i<16;i++)chaos.bits.emit(x,py+.88,z,sin(f)*(.5+Math.random())+(Math.random()-.5)*.5,.1+Math.random()*.35,cos(f)*(.5+Math.random())+(Math.random()-.5)*.5,{color:Math.random()<.5?'#a9b85a':'#c3cc86',s:.1,life:1.1+Math.random()*.6,g:-.25,d:2.2,fade:1.6})}
function fart(zorla){
 const t=performance.now();if(t<fartCd&&!zorla||!fight.hp||page!=='play'||blackout)return;fartCd=t+420
 fxs.fart();smellAt(1.6);smell.air=min(30,smell.air+1.6);needs.poop=max(0,needs.poop-.4);scores.stat('fart')
 fartBulut(P.x,P.y,P.z,hero.rotation.y)
 const d=garden&&lifeRef?.dog;if(d&&!d.monster&&Math.hypot(d.base.position.x-P.x,d.base.position.z-P.z)<1.9)lifeRef.scare()
}
// çiş tutulamayınca: olduğu yere fışkırır, sarı birikinti büyür, vileda ister
function peeSelf(dt){
 peeing-=dt;needs.pee=max(0,needs.pee-dt*34);const f=hero.rotation.y,fx=-sin(f),fz=-cos(f),k=Math.min(1,peeing*1.4),wob=sin(time.value*7)*.12
 for(let i=0;i<14;i++)chaos.bits.emit(P.x+fx*.16,P.y+.9,P.z+fz*.16,fx*(1.15*k+Math.random()*.25)+cos(f)*wob,.9*k+Math.random()*.2,fz*(1.15*k+Math.random()*.25)-sin(f)*wob,{color:i%3?'#f0d02a':'#fff2a0',s:.034,life:.62,g:9.4,d:.1,bounce:.22})
 peeDrip-=dt;if(peeDrip<0){peeDrip=.24;const d=.34+.3*k;currentMud().pool(P.x+fx*d+(Math.random()-.5)*.12,P.z+fz*d+(Math.random()-.5)*.12,'pee',.13);if(Math.random()<.5)currentMud().pool(P.x+(Math.random()-.5)*.15,P.z+(Math.random()-.5)*.15,'pee',.08)}
 if(peeing<=0){peeing=0;needs.pee=0;notify('Altına kaçırdın. Vileda tuvalette.',2600)}
}
// İhtiyaçlar: zamanla artar; tavana dayanınca can gider.
function overload(){
 needs.poop=needs.pee=0
 try{localStorage.setItem('gz-needs',JSON.stringify(needs))}catch{}
 if(srv())pendingBurst=crypto.randomUUID()
 die('poop')
 if(pendingBurst)team.refresh()
}
function updateNeeds(dt){
 if(!fight.hp||(pvp?.on||sak?.on||dol?.on)||raid?.on||bm.on||masa?.isOpen)return
 const slow=task===7?.4:1
 needs.hunger=min(100,needs.hunger+dt*(.027+.012*min(1,high))*slow)
 needs.thirst=min(100,needs.thirst+dt*(.036+.01*min(1,drunk))*slow)
 needs.pee=min(100,needs.pee+dt*.05*slow)
 needs.poop=min(100,needs.poop+dt*.035*slow)
 if(needs.poop>=100&&task!==6){overload();return}
 const online=srv()||(pvp?.on||sak?.on||dol?.on)||raid?.on
 if(!online&&needs.hunger>=100)damage(dt*.8,'hunger')
 if(!online&&needs.thirst>=100)damage(dt,'thirst')
 if(needs.pee>=100&&!peeing&&task!==5&&!swim){peeing=3.2;peeDrip=0;scores.stat('wet');fxs.pee(3.2,true);smellAt(14)}
 if(peeing>0)peeSelf(dt)
 const r=roomAt(P.x,P.z)
 if(r&&smell[r]>=35){if(!online)damage(dt*(smell[r]>=70?5:2),'smell');if(!warned.smell){warned.smell=1;notify('Koku nefesini kesiyor! Çık oradan.',2000)}}else warned.smell=0
 if(stuckT>0){stuckT-=dt;if(!online)damage(dt*2.5,'stuck');if(stuckT<=0)cleanBlobs(hero)}
 saveClock+=dt;if(saveClock>4){saveClock=0;try{localStorage.setItem('gz-needs',JSON.stringify(needs))}catch{}}
}
function damage(n,cause){
 if(gmState.god||!fight.hp)return
 fight.hp=max(0,fight.hp-n)
 if(fight.hp<=0)die(cause)
}
function die(cause){
 if(cause!=='pvp')queueMicrotask(()=>raid?.on?raid.fell():pvp?.fell())
 scores.stat('death');if(cause==='npc'&&lifeRef?.dog?.monster)scores.stat('alice');if(cause==='poop')scores.stat('burst')
 if(skate.on)skate.stop(true);if(bmx.on)bmx.stop(true);kanat.kes();guardOff();dunk=null;peeing=0
 fight.hp=0;deathCause=cause;respawn=performance.now()+4200;flash=.38
 if(task)endTask(true);stand();closeMenu()
 if(cause==='poop'){
  deathAt.copy(P);currentMud().explode(P);fxs.boom();chaos.blast(P.x,0,P.z,8);rivals.blast(P.x,P.z,6);chaos.event('explode',200,P);shake=1.2;hero.visible=false;cleanBlobs(hero)
  notify('BOOM! Patladın. Her yer bok oldu.',3200)
 }else if(cause!=='pvp'&&!(pvp?.on||sak?.on||dol?.on)&&!raid?.on)notify({dusme:'Betona çakıldın. Havuza atla.',bomba:'Kendi bombanla patladın.',hunger:'Açlıktan bayıldın.',thirst:'Susuzluktan bayıldın.',smell:'Kokudan bayıldın.',stuck:'Bok zehirledi.',pee:'Bayıldın.'}[cause]||'Bayıldın.',2600)
}
function revive(){
 fight.hp=100;hero.visible=true
 if(deathCause==='poop'){needs.poop=0;needs.pee=0}
 if(deathCause==='hunger')needs.hunger=40
 if(deathCause==='thirst')needs.thirst=40
 const neden=deathCause;stuckT=0;deathCause='';cleanBlobs(hero)
 if(raid?.on&&raid.revive()){fight.fall=0;fallT=0;return}
 if(pvp?.revive())return
 // Öldüğün yerde doğarsın. Zindanda bölgenin kendi kuralı sürer; düşen ve boğulan son bastığı sağlam yere döner
 const m=garden?'garden':'terrace'
 if(garden&&G.zone){reset(m);notify('Tekrar oyundasın.',2400);return}
 const burada=neden!=='dusme'&&!swim&&!air&&!G.riding&&ok(P.x,P.z)&&abs(P.y-gndAt(P.x,P.z))<.5,q=burada?[P.x,P.y,P.z]:saglam&&saglam[3]===garden?saglam:null,y0=yaw,r0=hero.rotation.y
 reset(m);korunT=performance.now()+3000
 if(q){P.set(q[0],q[1],q[2]);gndS=jumpBase=zoomLift=P.y;yaw=y0;hero.rotation.y=r0;force=true}
 notify(neden==='poop'?'Tekrar oyundasın. Etraf pislik içinde, basma.':'Tekrar oyundasın.',2400)
}
// son sağlam yer: ayakta, kuru, zeminde durulan nokta
let saglam=null,saglamT=0,korunT=0
function saglamBak(dt){saglamT-=dt;if(saglamT>0)return;saglamT=.3;if(!fight.hp||page!=='play'||air||swim||fallT||climbT>0||seat||gmState.ghost||kanat.on||skate.on||bmx.on||garden&&(G.zone||G.riding)||(pvp?.on||sak?.on||dol?.on)||raid?.on||dalis?.on||!ok(P.x,P.z)||abs(P.y-gndAt(P.x,P.z))>.3)return;saglam=[P.x,P.y,P.z,garden]}
const deathAt=new V()
function cleanBlobs(owner){dressDirt(owner,false)}
// ----- Menü kartı: buzdolabı, klozet, lavabo -----
const card=$('menuCard')
function openMenu(def){if(deal)return notify('Önce teklifi tamamla.');clearInput();menuDef=def;menuTab=0;drawMenu();unlock()}
function leaveCard(){menuDef=null;card.hidden=true;if(page==='play'&&!coarse)lock()}
function stepTab(delta){
 if(!menuDef?.tabs)return
 menuTab=(menuTab+delta+menuDef.tabs.length)%menuDef.tabs.length;drawMenu()
}
card.addEventListener('wheel',e=>{if(menuDef?.tabs&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();stepTab(Math.sign(e.deltaX))}},{passive:false})
function closeMenu(){if(!menuDef)return;const d=menuDef;leaveCard();d.onClose?.()}
function drawMenu(){
 const d=menuDef;if(!d){card.hidden=true;return}
 const tabs=d.tabs||[{items:d.items}],items=tabs[menuTab].items
 card.innerHTML='<div class="dmHead">'+icon(d.icon)+'<b>'+d.title+'</b><small>1–'+Math.min(9,items.length)+' seç'+(d.tabs?' · ← → sekme':'')+' · E kapat</small></div>'+(d.tabs?'<div class="dmTabs">'+tabs.map((t,i)=>'<button type="button" data-tab="'+i+'" aria-pressed="'+(i===menuTab)+'">'+t.name+'</button>').join('')+'</div>':'')+'<div class="dmList">'+items.map((it,i)=>'<button type="button" data-i="'+i+'"'+(it.off?' disabled':'')+'><kbd>'+(i+1)+'</kbd>'+(it.img?'<img src="'+it.img+'" alt="">':icon(it.icon))+'<span>'+it.label+'</span><em>'+(it.sub||'')+'</em></button>').join('')+'</div>'
 card.hidden=false;card.scrollTop=0
 card.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{menuTab=+b.dataset.tab;drawMenu()})
 card.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>choose(+b.dataset.i))
}
function choose(i){bank.play('ui_select_001',{vol:.35});const d=menuDef;if(!d)return;const it=(d.tabs?d.tabs[menuTab].items:d.items)[i];if(it&&!it.off)it.act()}
const fxLabel=k=>{const f=kinds[k].fx||{},p=[];if(f.drunk>0)p.push('●'.repeat(Math.max(1,Math.min(5,Math.ceil(f.drunk*18)))));if(f.hunger<0)p.push('tok');if(f.thirst<0&&!(f.drunk>0))p.push('serin');return p.join(' ')}
function fridgeMenu(){
 const tab=cat=>({name:cat,items:fridgeStock.filter(k=>kinds[k].cat===cat).map(k=>({label:kinds[k].name,icon:kinds[k].icon,img:itemImg(k),sub:fxLabel(k),act:()=>take(k)}))})
 return {title:'Buzdolabı',icon:'refrigerator',tabs:[tab('Alkol'),tab('İçecek'),tab('Yiyecek')],at:icebox,onClose:closeFridge}
}
function take(k){
 if(bag.add(k,true)<0)return
 fridgeTook=true;fxs.open();notify(kinds[k].name+' elinde.',1100)
 doorTimer=.9;leaveCard()
}
function toggleFridge(){
 if(icebox.open){closeMenu();closeFridge();return}
 icebox.set(1);fridgeTook=false;doorTimer=0;fxs.open();openMenu(fridgeMenu())
}
function closeFridge(){
 if(!icebox.open)return
 icebox.set(0);if(menuDef?.at===icebox)leaveCard()
 if(!fridgeTook&&++emptyOpens>=5)account.reward(8)
 if(fridgeTook)emptyOpens=0
}
function toiletMenu(i){
 const t=toilets[i]
 if(occupant[i]&&occupant[i]!=='sen')return notify('Dolu! '+occupant[i]+' içeride.',1600)

 openMenu({title:'Klozet',icon:'toilet',at:{distance:p=>Math.hypot(p.x-t.x,p.z-t.z)},items:[
  {label:'İşe',off:smell[t.room]>=85,icon:'droplet',sub:'çiş %'+Math.round(needs.pee),act:()=>useToilet(i,5)},
  {label:'Sıç',off:smell[t.room]>=85,icon:'poop',sub:'kaka %'+Math.round(needs.poop),act:()=>useToilet(i,6)},
  {label:'Sifonu çek',icon:'wind',sub:'kokuyu azaltır',act:()=>{closeMenu();flushToilet(i)}}
 ]})
}
function flushToilet(i){
 const t=toilets[i];fxs.flush()
 if(srv()||Math.random()>clogRisk||skill.active){if(srv())team.flush(t.seat);else smell[t.room]=max(0,smell[t.room]-25);clogRisk=.15;return}
 notify('Tıkandı! Pompala!',1200)
 const pt=performance.now();mini.start('pompa',{},r=>{
  if(r.cancel){notify('Klozet hâlâ tıkalı.',1200);clogRisk=1;return}
  clogRisk=.15
  if(r.ok){scores.submit('pompa',(performance.now()-pt)/1000);chaos.event('unclog',60,P);smell[t.room]=max(0,smell[t.room]-40);fxs.flush();notify('Gürül gürül gitti. Koku −40',1500)}
  else{smell[t.room]=min(100,smell[t.room]+30);for(let q=0;q<4;q++)mud.pool(t.x+(Math.random()-.5)*.9,t.z+(q%2?.55:-.5)+(Math.random()-.5)*.3,'bok',.4);fxs.splat();fxs.fart();notify('Taştı! Yerleri silmen gerekecek.',2000)}
 })
}
function useToilet(i,mode){
 closeMenu()
 const t=toilets[i]
 returnPoint=P.clone();seat=t.seat;P.set(seats[seat][0],gndAt(seats[seat][0],seats[seat][1]),seats[seat][1]);hero.rotation.y=seats[seat][2]
 yaw=seats[seat][2]+t.yaw;pitch=.25;smoothedDistance=1.6;first=view=false
 occupant[i]='sen';startTask(mode)
 const it=performance.now();if(mode===6)mini.start('ikinma',{onHit:()=>{needs.poop=max(0,needs.poop-22);fxs.grunt();fxs.plop()},onMiss:()=>{fxs.fart();smellAt(9);if(mode===6)for(let q=0;q<3;q++)mud.splat(t.x+(Math.random()-.5)*.9,t.z+(Math.random()<.5?-1:1)*(.4+Math.random()*.3),.03+Math.random()*.03)}},r=>{
  if(task===6)endTask(!!r.cancel)
  if(r.cancel)return
  if(r.hits===3)scores.submit('ikinma',(performance.now()-it)/1000)
  if(r.hits===3)notify('Rekor rahatlama. Kuş gibi hafifledin.',1600)
  else if(!r.hits)notify('Hiç denk getiremedin. Ortalık mahvoldu.',1600)
  clogRisk=.25+.2*r.misses
 })
 if(mode===5)fxs.pee(4.6)
}
const vanities=[{x:.255,z:16.32},{x:-.73,z:17.68}]
function vanityMenu(v){
 openMenu({title:'Lavabo',icon:'mirror-round',at:{distance:p=>Math.hypot(p.x-v.x,p.z-v.z)},items:[
  {label:'Aynaya bak',icon:'scan-face',sub:'saç, sakal, beden',act:()=>{closeMenu();openLoot('wear')}},
  {label:'Musluktan su iç',icon:'glass-water',sub:'susuzluk',act:()=>{closeMenu();startTask(10)}},
  {label:'Elini yüzünü yıka',icon:'droplets',sub:'ferahlar',act:()=>{closeMenu();fxs.tap?.();drunk=max(0,drunk-.05);notify('Yüzüne su çarptın.',1200)}}
 ]})
}
const wardrobes=[{x:6.01,z:18.25}]
const beds=[{x:5,z:21.95,y:.9,rot:0,yan:[-.68,.68],box:[3.55,6.45,20.75,23.9]},{x:6.89,z:9.85,y:.9,rot:pi,box:[6.03,7.75,8.08,11.14]}]
const showers=[{x:-1.31,z:13.33,from:{x:-.35,z:13.4}},{x:-1.66,z:22.8,from:{x:-.6,z:22.4}}]
const stove={x:4.78,z:6.35},kitchenSink={x:6.44,z:6.4},stoves=[stove],sinks=[kitchenSink]
const rectDist=(b,x,z)=>Math.hypot(max(b[0]-x,0,x-b[1]),max(b[2]-z,0,z-b[3]))
function sleep(b){
 // çift yastıklı yatakta yakındaki boş yastık
 const dx=b.yan?[...b.yan].sort((u,v)=>abs(P.x-b.x-u)-abs(P.x-b.x-v)).find(u=>!team.positions().some(v=>Math.hypot(v[0]-b.x-u,v[2]-b.z)<.5))??b.yan[0]:0
 returnPoint=P.clone();P.set(b.x+dx,b.y,b.z);hero.rotation.y=b.rot;yaw=b.rot+pi*.72;pitch=.3;smoothedDistance=2.2;zoomLift=b.y
 fight.lie=true;startTask(7);notify('Uyuyorsun…',2200)
}
function shower(s){
 returnPoint=P.clone();P.set(s.x,gndAt(s.x,s.z),s.z);hero.rotation.y=0;yaw=2.6;pitch=.3
 if(!showerDrops){showerDrops=group(scene);for(let i=0;i<46;i++)bulb(Math.sin(i*2.4)*.25,2,Math.cos(i*3.1)*.25,.008,.03,.008,new T.MeshBasicMaterial({color:0xbfe9ff,transparent:true,opacity:.7}),showerDrops)}
 showerDrops.position.set(s.x,gndAt(s.x,s.z),s.z);startTask(8);fxs.shower(6)
 const lo=.48+Math.random()*.14
 const dt0=performance.now();mini.start('dus',{lo,hi:lo+.18,start:Math.random()<.5?.15:.85},r=>{
  if(r.cancel){if(task===8)endTask(true);return}
  if(task===8)taskDone=true
  showerResult=r.ok
  if(r.ok){scores.submit('dus',(performance.now()-dt0)/1000);fight.hp=min(100,fight.hp+12);notify('Ilık ılık. Can +12',1400);chaos.event('showerOk',40,P)}
  else{damage(7,'shower');fxs.grunt?.();notify(r.reason+'! Can −7',1600)}
 })
}
let showerResult=null,taskDone=false
// Etkileşim çözücü: E her zaman en yakın tek hedefi kullanır.
// Sarma J'de, oturma Z'de, ışık F'de kalır; E yalnızca seçili hedefi çalıştırır.
function candidates(){
 if(bm.on)return []
 if(sak?.on)return sak.adaylar()
 const list=[]
 if(!garden&&kanat.on&&page==='play'&&fight.hp&&!blackout)return dip.son.bomba()
 if(page!=='play'||!fight.hp||air||view||fallT||blackout)return list
 if(task===7)return [{key:'wake',label:'Kalk',d:0,act:()=>endTask(true),ic:'bed'}]
 if(task)return list
 // korkuluk: kaykay eldeyken ya da altındayken
 const railC=()=>!garden&&!seat&&bag.heldEntry().kind==='kaykay'&&skate.reach()?{key:'rail',label:'Demire çık',d:-5,act:()=>{guardOff();skate.mount(yaw)},ic:'gamepad-2'}:null
 if(dol?.on)return dol.adaylar()
 if(garden&&G.riding)return G.candidates(P).filter(c=>c.key==='inis')
 if(skate.on){const c=railC();return c?[c]:list}
 if(kanat.on)return list
 if(bmx.on)return bmx.S.air?list:[{key:'bmxIn',label:bmx.S.zincir?bmx.S.tak>=0?'Zincir takılıyor':'Zinciri tak':'Bisikletten in',d:-5,act:bmxIn,ic:bmx.S.zincir?'wrench':'gamepad-2'}]
 if(bmxP&&Math.hypot(P.x-bmxP.x,P.z-bmxP.z)<1.7&&abs(P.y-bmxP.y)<1.2)list.push({key:'bmxP',label:'Bisiklete bin',d:Math.hypot(P.x-bmxP.x,P.z-bmxP.z)-1,act:()=>bmxBin(),ic:'gamepad-2',at:[bmxP.x,bmxP.y+.35,bmxP.z],ar:.8})
 const dist=(x,z)=>Math.hypot(P.x-x,P.z-z)
 const dev=tv.closest(P)
 if(dev)list.push({key:'tv',label:dev.name,d:dev.audio?-.1:dist(dev.point[0],dev.point[2])-1.2,act:openTV,ic:dev.audio?'music':'monitor'})
 if(!garden&&!seat&&konsol.yakin(P))list.push({key:'konsol',label:'Konsol · Break Point',d:dist(konsol.yer.x,konsol.yer.z)-.9,act:openKonsol,ic:'gamepad-2'})
 if(!garden&&!seat&&icebox.distance(P)<1.45)list.push({key:'fridge',label:icebox.open?'Buzdolabını kapat':'Buzdolabını aç',d:icebox.distance(P)-.6,act:toggleFridge,ic:'refrigerator'})
 // elde yenilir/içilir varken: yakınında daha acil bir şey yoksa E onu kullanır
 {const h=bag.heldEntry();if(/drink|food|smoke/.test(h.type))list.push({key:'use',label:(h.type==='drink'?'Yudumla':h.type==='food'?'Ye':h.lit?'Çek':'Yak ve çek')+' · '+(kinds[h.kind]?.name||''),d:seat?-10:.55,act:useHeld,ic:kinds[h.kind]?.icon||'hand'})}
 if(atTable()&&bag.heldEntry().kind!=='joint'&&bag.space())list.push({key:'roll',label:'Ciguranzi sar',d:seat?-9.5:.3,act:roll,ic:'joint'})
 if(!seat)list.push(...kanat.adaylar())
 if(near())list.push({key:'gate',label:garden?'Kartal’a dön':'Gönen’e git',d:garden?dist(1033,1014.6)-1:dist(-1.25,11.05)-.6,act:travel,ic:'map-pin'})
 const q=nearestSwitch()
 if(q)list.push({key:'lamp',hot:'F',label:q.area+' ışığını '+(q.on?'kapat':'aç'),d:dist(q.sx,q.sz)-.2,act:switchLamp,ic:'lightbulb'})
 const s=seat||nearestSeat()
 if(s)list.push({key:'seat',hot:'Z',label:seat?'Kalk':'Otur · '+seats[s][4],d:seat?-9:dist(seats[s][0],seats[s][1])+.15,act:sit,ic:'person-standing'})
 if(!garden&&dist(3.77,11.05)<2.3)list.push({key:'art',hot:'T',label:'Tabloyu değiştir',d:dist(3.77,11.05)-.3,act:editArt,ic:'sparkles'})
 if(seat&&masa)for(const c of masa.candidates())list.push(c)
 if(!garden&&!seat)for(const c of [...mrt.candidates(),...dip.candidates()])list.push(c)
 if(garden&&!seat&&G.ready){for(const c of G.candidates(P))list.push(c);if(!G.zone&&!G.foot?.match?.icinde)for(const c of bm.candidates(P.x-1000,P.z-1000))list.push(c)}
 if(!seat){
  {const c=railC();if(c)list.push({...c,d:-.2})}
  toilets.forEach((t,i)=>{const d=dist(t.x,t.z);if(d<1.35)list.push({key:'toilet',label:occupant[i]&&occupant[i]!=='sen'?'Klozet · dolu':'Klozet',d:d-.4,act:()=>toiletMenu(i),ic:'toilet'})})
  vanities.forEach(v=>{const d=dist(v.x,v.z);if(d<1.15)list.push({key:'vanity',label:'Lavabo ve ayna',d:d-.35,act:()=>vanityMenu(v),ic:'mirror-round'})})
  wardrobes.forEach(w=>{const d=dist(w.x,w.z);if(d<1.3)list.push({key:'wardrobe',label:'Gardırop',d:d-.3,act:()=>openLoot('wear'),ic:'shirt'})})
  beds.forEach(b=>{const d=rectDist(b.box,P.x,P.z);if(d<.75)list.push({key:'bed',label:'Yatağa yat',d,act:()=>sleep(b),ic:'bed'})})
  showers.forEach(s=>{const d=dist(s.from.x,s.from.z);if(d<1.2)list.push({key:'shower',label:'Duş al',d:d-.2,act:()=>shower(s),ic:'shower-head'})})
  for(const c of arcade.candidates(P))list.push(c)
  for(const c of life.candidates(P))list.push(c.act==='dogMenu'?{...c,act:dogMenu}:c.key==='dogPet'?{...c,act:sevAlice}:c)
  const pk=chaos.nearestPickup(P,-sin(yaw),-cos(yaw));if(pk)list.push({key:'pickup',label:kinds[pk.kind].name+' al',d:pk.d-.9,act:()=>{if(pk.b.alT>performance.now())return;pk.b.alT=performance.now()+400;setTimeout(()=>{if(chaos.bodies.includes(pk.b)&&bag.add(pk.kind,true)>=0){chaos.take(pk.b);bank.play('rpg_cloth1',{vol:.35})}},150)},ic:kinds[pk.kind].icon})
  const ch=arcade.chest;if(ch&&dist(ch.x,ch.z)<1.35)list.push({key:'toys',label:'Oyuncak sandığı',d:dist(ch.x,ch.z)-.35,act:()=>{arcade.openChest();openMenu(toyMenu())},ic:'swords'})
  if(!garden&&mopAt&&!bag.has('vileda')&&dist(mopAt.x,mopAt.z)<1.15)list.push({key:'mop',label:'Viledayı al',d:dist(mopAt.x,mopAt.z)-.3,act:()=>{if(bag.add('vileda',true)>=0){bank.play('bucket',{vol:.5});notify('Vileda elinde. Lekenin üstünde basılı tut.',2200)}},ic:'spray-can'})
  if(!garden&&mopAt&&bag.heldEntry().kind==='vileda'&&dist(mopAt.x,mopAt.z)<1.15)list.push({key:'mopBack',label:'Viledayı kovaya bırak',d:dist(mopAt.x,mopAt.z)-.3,act:()=>{bag.drop(bag.held);bank.play('bucket',{vol:.5})},ic:'spray-can'})
  for(const kitchenSink of sinks)if(dist(kitchenSink.x,kitchenSink.z)<.95)list.push({key:'sink',label:'Musluktan su iç',d:dist(kitchenSink.x,kitchenSink.z)-.2,act:()=>{hero.rotation.y=garden?0:pi;startTask(10)},ic:'glass-water'})
 }
  for(const c of list)if((UZAN.has(c.key)||/^(kapi|mantar)/.test(c.key))&&c.act&&!seat){const a=c.act;c.act=()=>{uzan(c);return a()}}
  return list.sort((a,b)=>a.d-b.d)
}
// kullanılan şeye el uzanır: yerdekine eğilir, duvardakine kol kalkar
const UZAN=new Set('pickup fridge lamp feed radio toys art mop mopBack terlikAl kapi dolap sandik gunluk tel ankesor mantar zates zradyo zanahtar zkal havuzIsik havuzRenk ordek acik masaCig somine kaz kedi asansor tamharita mangal kampAtes dipdudk dipbomba'.split(' '))
function uzan(c){
 if(air||swim||task||fallT||climbT>0||skate.on||bmx.on||G.foot?.match?.on||bm.on||fight.foot?.hold)return
 const q=posOf(c);if(!q)return;const x=q.x-P.x,z=q.z-P.z,kos=pace>.9,p=clamp(q.y-P.y,.08,1.75)
 if(!kos&&Math.hypot(x,z)>.12)hero.rotation.y=Math.atan2(-x,-z)
 fight.foot={k:'al',t0:performance.now(),d:c.key==='pickup'?.55:.5,p:+(kos?max(.8,p):p).toFixed(2),s:c.key!=='pickup'&&bag.heldEntry().kind!=='fist'?'l':'r'}
}
// sevme: yanına sokulur, eğilip sırtını okşar. Yürüyünce biter
let yanas=null
function sevPoz(x,z,y,uz=.72){
 if(air||swim||task||seat||fallT||skate.on||bmx.on)return
 const dx=x-P.x,dz=z-P.z,l=Math.hypot(dx,dz)||1;hero.rotation.y=Math.atan2(-dx,-dz);yanas=l>uz?{x:x-dx/l*uz,z:z-dz/l*uz,t:.5}:null
 fight.foot={k:'sev',t0:performance.now(),d:2.3,p:+clamp(y-P.y,.3,1.6).toFixed(2),s:bag.heldEntry().kind==='fist'?'r':'l',hold:1}
}
function sevAlice(){const q=life.dog?.base.position;if(q&&!life.dog.monster)sevPoz(q.x,q.z,q.y+.43);life.pet()}
function dogMenu(){
 const d=life.dog;if(!d||d.monster)return
 const go=f=>()=>{leaveCard();f()}
 openMenu({title:'Alice',icon:'paw-print',at:{distance:p=>Math.hypot(p.x-d.base.position.x,p.z-d.base.position.z)-1},items:[
  {label:'Sev',icon:'heart',sub:'bağ %'+Math.round(d.bond*100),act:go(sevAlice)},
  {label:'Otur',icon:'paw-print',sub:'komut',act:go(life.sit)},
  {label:'Mama ver',icon:'sandwich',sub:'açlık %'+Math.round(d.hunger*100),off:!life.bowl||life.bowl.food.visible,act:go(life.feed)},
  {label:'Bağla',icon:'link',sub:'mama kabının yanına',off:!life.bowl,act:go(life.tie)}]})
}
let best=null,target=null
// adayların dünyadaki yeri: nişangâh hangisinin üstündeyse o seçilir
const cv1=new V(),cv2=new V(),camDir=new V()
function posOf(c){
 const h=(x,y,z,r=.4)=>({x,y,z,r}),D=life.dog?.base.position,ch=arcade.chest,B=icebox.bounds
 const gy=garden?gndAt(P.x,P.z):0,nr=L=>L.reduce((a,b)=>Math.hypot(P.x-a.x,P.z-a.z)<Math.hypot(P.x-b.x,P.z-b.z)?a:b)
 if(Array.isArray(c.at))return h(c.at[0]+1000,c.at[1],c.at[2]+1000,c.ar||.5)
 switch(c.key){
  case 'konsol':return konsol.yer
  case 'tv':{const d=tv.closest(P);if(d?.audio){const q=d.spots.reduce((a,b)=>Math.hypot(P.x-a[0],P.z-a[2])<Math.hypot(P.x-b[0],P.z-b[2])?a:b);return h(q[0],q[1],q[2],.45)}return d&&h(d.point[0],d.point[1],d.point[2],d.width*.42)}
  case 'fridge':return h((B[0]+B[1])/2,1.1,(B[2]+B[3])/2,.75);case 'roll':return garden?h(995.6,gy+.8,995.75,.6):h(2.4,.85,1.26,.6);case 'gate':return garden?h(1033,1.6,1014.6,1):h(-1.25,1.4,11.05,.9)
  case 'lamp':{const q=nearestSwitch();return q&&h(q.sx,1.2,q.sz,.16)}
  case 'seat':{const q=seats[seat||nearestSeat()];return q&&h(q[0],gndAt(q[0],q[1])+.55,q[1],.4)}
  case 'art':return h(3.77,1.6,11.05,.55);case 'toilet':{const t=toilets.reduce((a,b)=>Math.hypot(P.x-a.x,P.z-a.z)<Math.hypot(P.x-b.x,P.z-b.z)?a:b);return h(t.x,gy+.5,t.z,.4)}
  case 'vanity':{const t=vanities.reduce((a,b)=>Math.hypot(P.x-a.x,P.z-a.z)<Math.hypot(P.x-b.x,P.z-b.z)?a:b);return h(t.x,gy+1.2,t.z+(garden?-.6:0),.55)}
  case 'wardrobe':return garden?h(991.4,gy+1.2,992.4,.9):h(6.01,1.3,17.6,.9);case 'bed':{const b=beds.reduce((a,b)=>rectDist(a.box,P.x,P.z)<rectDist(b.box,P.x,P.z)?a:b);return h(b.x,gy+.55,b.z,.8)}
  case 'shower':{const q=showers.reduce((a,b)=>Math.hypot(P.x-a.x,P.z-a.z)<Math.hypot(P.x-b.x,P.z-b.z)?a:b);return h(q.x,gy+1.2,q.z,.6)}
  case 'stove':return garden?h(stoves[1].x,gy+.95,stoves[1].z-.75,.5):h(4.75,1,7.3,.4);case 'sink':{const q=nr(sinks);return garden?h(q.x,gy+1.05,q.z-.6,.45):h(6.44,1.05,7.35,.4)}case 'dart':return arcade.dart&&h(arcade.dart.center.x,1.73,arcade.dart.center.z,.4)
  case 'toys':return ch&&h(ch.x,.4,ch.z,.5);case 'mop':case 'mopBack':return mopAt&&h(mopAt.x,.6,mopAt.z,.35)
  case 'dog':case 'dogTie':return D&&h(D.x,D.y+.55,D.z,.5);case 'feed':return life.bowl&&h(life.bowl.x,.1,life.bowl.z,.25);case 'radio':return life.radio&&h(life.radio.x,.2,life.radio.z,.3)
  case 'pickup':{const q=chaos.nearestPickup(P,-sin(yaw),-cos(yaw));return q&&h(q.b.pos.x,q.b.pos.y,q.b.pos.z,.24)}
 }
 return null
}
function lookAt(list){
 cam.getWorldDirection(camDir);let b=null,bs=.03
 for(const c of list){const q=posOf(c);if(!q)continue;cv1.set(q.x,q.y,q.z).sub(cam.position);const d=cv1.length();if(d<.05)continue;const a=Math.acos(clamp(cv1.dot(camDir)/d,-1,1)),sc=a-Math.atan(q.r/d)*1.05;if(sc<bs){bs=sc;b=c;b.at=q}}
 return b
}
// tıklanan hedefin seçenekleri; tek seçenek varsa doğrudan çalışır
function optionsFor(c){
 const o=[],take_=k=>({label:kinds[k].name,img:itemImg(k),act:()=>{icebox.set(1);fridgeTook=false;fxs.open();take(k)}}),toy=k=>({label:kinds[k].name,img:itemImg(k),sub:toyHint[k],act:()=>{arcade.openChest();if(bag.add(k,true)>=0)fxs.open?.()}})
 const main=(label=c.label)=>o.push({label,icon:c.ic,act:c.act}),board_=g=>o.push({label:'Skor tablosu',icon:'trophy',act:()=>{openLoot('score');loot.game=g}})
 if(c.key==='fridge'){main('Dolabı aç');for(const [n,cat,ic] of [['Yiyecek','Yiyecek','sandwich'],['İçecek','İçecek','cup-soda'],['Alkol','Alkol','beer']])o.push({label:n,icon:ic,items:()=>fridgeStock.filter(k=>kinds[k].cat===cat).map(take_)})}
 else if(c.key==='toys'){o.push({label:'Oyuncaklar',icon:'rocket',items:()=>toyStock.map(toy)},{label:'Silahlar',icon:'swords',items:()=>weaponStock.map(toy)},...(garden?[]:[{label:'Terası toparla',icon:'sparkles',act:()=>{chaos.reset();notify('Teras toparlandı.',1200)}}]))}
 else if(c.key==='dog'){const d=life.dog;o.push({label:'Sev',icon:'heart',sub:'bağ %'+Math.round(d.bond*100),act:sevAlice},{label:'Otur',icon:'paw-print',act:life.sit},{label:'Mama ver',icon:'sandwich',off:!life.bowl||life.bowl.food.visible,act:life.feed},{label:'Bağla',icon:'link',off:!life.bowl,act:life.tie})}
 else if(c.key==='toilet'){const i=toilets.findIndex(t=>Math.hypot(P.x-t.x,P.z-t.z)<1.4);if(i<0||occupant[i]&&occupant[i]!=='sen')main();else{const off=smell[toilets[i].room]>=85;o.push({label:'İşe',icon:'droplets',sub:'%'+Math.round(needs.pee),off,act:()=>useToilet(i,5)},{label:'Büyük',icon:'poop',sub:'%'+Math.round(needs.poop),off,act:()=>useToilet(i,6)},{label:'Sifon',icon:'wind',act:()=>flushToilet(i)});board_('ikinma')}}
 else if(c.key==='seat'){main(seat?'Kalk':'Otur');if(!seat&&bag.heldEntry().type!=='tool'&&/drink|food|smoke/.test(bag.heldEntry().type))o.push({label:'Otur ve '+(bag.heldEntry().type==='drink'?'iç':bag.heldEntry().type==='food'?'ye':'yak'),icon:'sofa',act:()=>{sit();setTimeout(useHeld,650)}})}
 else if(c.key==='pickup'){main('Al');o.push({label:'Tekmele',icon:'kick',act:()=>{chaos.punch(P,yaw,1.7,1.3);fight.strike=performance.now();fight.combo=3;fight.dur=.6}})}
 else if(c.key==='dart'){main('Dart at');board_('dart')}else if(c.key==='shower'){main();board_('dus')}else if(c.key==='roll'){main();board_('sarma')}
 else if(c.key==='bed'){main('Uyu')}else if(c.key==='vanity'){o.push({label:'Aynaya bak',icon:'eye',act:()=>openLoot('wear')},{label:'Su iç',icon:'glass-water',act:()=>startTask(10)},{label:'Yüzünü yıka',icon:'droplets',act:()=>{fxs.tap?.();drunk=max(0,drunk-.05)}})}
 else main()
 return o
}
// boşa tıklanınca: yakındakiler ve eldeki eşya
function interact(tg=target){
 if(task||view||!fight.hp||fallT||air||blackout||deal||dunk||pukeT||skate.busy||bmx.busy||kanat.on)return
 if(tg){const o=optionsFor(tg);if(o.length===1&&!o[0].items){o[0].act();return}dial.open({title:tg.label.split(' · ')[0],items:o});clearInput();return true}
 const near=candidates().filter(c=>!c.menu&&c.key!=='use').slice(0,6).map(c=>{const o=optionsFor(c);return o.length>1?{label:c.label,icon:c.ic,items:o}:{label:c.label,icon:c.ic,act:c.act}})
 const e=bag.info(bag.held);if(e&&e.type!=='tool'&&/drink|food|smoke/.test(e.type))near.unshift({label:e.type==='drink'?'Yudumla':e.type==='food'?'Isır':e.lit?'Çek':'Yak',img:itemImg(e.kind),act:useHeld})
 near.push({label:'Envanter',icon:'backpack',act:()=>openLoot('bag')},{label:'Hareketler',icon:'person-standing',items:()=>rootMenu().items[1].items()})
 dial.open({title:'Yakındakiler',items:near});clearInput();return true
}
function useBest(){if(menuDef){closeMenu();return}if(target)target.act();else if(best)best.act()}
function prompts(){
 // seçim titremesin: önceki hedef, belirgin biçimde daha yakını çıkana kadar korunur
 const list=candidates().filter(c=>!c.menu),keep=best&&list.find(c=>c.key===best.key);best=keep&&list[0]&&keep.d-list[0].d<.18?keep:list[0]||null
 target=locked||freeLook||drag?lookAt(list):null;if(masa?.seated&&list[0]?.key==='masa')target=best=list[0];crossPaint()
 const main=$('interact')
 main.hidden=!best||!!target||bmx.on&&!bmx.S.zincir||skate.on&&(best.key!=='rail'||skate.busy)||dial.active()
 if(best){const t=icon(best.ic)+'<kbd>E</kbd>'+best.label;if(main.dataset.t!==t){main.innerHTML=t;main.dataset.t=t}}
 const others=new Set(list.slice(1).map(c=>c.key))
 const seatC=list.find(c=>c.key==='seat'),lampC=list.find(c=>c.key==='lamp'),artC=list.find(c=>c.key==='art')
 const chip=(id,show,text)=>{const b=$(id);b.hidden=!show;if(show&&b.textContent!==text)b.textContent=text}
 chip('seatBtn',!!seatC&&others.has('seat'),'Z · '+(seatC?.label||''))
 chip('lamp',!!lampC&&others.has('lamp'),'F · '+(lampC?.label||''))
 chip('artButton',!!artC&&others.has('art'),'T · Tabloyu değiştir')
 $('travel').hidden=true
 const held=bag.heldEntry(),rollB=$('rollBtn')
 const canRoll=atTable()&&!task&&held.kind!=='joint'
 rollB.hidden=!fight.hp||air||view||!!fallT||!(canRoll||task===1)
 if(!rollB.hidden){const t=task===1?'Sarılıyor…':'J · Sar';if(rollB.textContent!==t)rollB.textContent=t}
 const canPass=!menuDef&&!deal&&!bm.on&&!(pvp?.on||sak?.on||dol?.on)&&!raid?.on&&held.type!=='tool'&&!task&&!air&&!fallT&&fight.hp&&team.nearby()
 $('trade').hidden=!deal
 if(deal){
  const seconds=Math.max(0,Math.ceil((dealDeadline-performance.now())/1000))
  if(!seconds)offer(null)
  else if($('tradeClock').textContent!==seconds+' sn')$('tradeClock').textContent=seconds+' sn'
 }
 $('swapBtn').hidden=!canPass?.serial
 if(canPass?.serial){const title='U · Takas · '+kinds[canPass.item.kind].name;if($('swapBtn').textContent!==title)$('swapBtn').textContent=title}
 $('passBtn').hidden=!canPass?.canGift
 if(canPass){const label='Y · Ver · '+canPass.name;if($('passBtn').textContent!==label)$('passBtn').textContent=label}
 $('snuffBtn').hidden=!!deal||!held.lit||!!task
 const use=$('useBtn')
 use.hidden=!!deal||!fight.hp||held.type==='tool'||!!task
 if(!use.hidden){const t='H · '+(held.type==='gun'?'Ateş':held.type==='melee'?'Savur':held.type==='ride'?(skate.on?'İn':'Bin'):held.type==='throw'?'Fırlat':held.type==='squirt'?'Sık':held.type==='smoke'?(held.lit?'Çek':'Yak ve çek'):held.type==='drink'?'Yudumla':'Isır')+' · '+kinds[held.kind].name+' %'+Math.round(held.left*100);if(use.textContent!==t)use.textContent=t}
 const fxOn=drunk+high>.02
 $('clearBtn').hidden=passing||!task&&!fxOn
 {const b=$('clearBtn'),t=task?'X · '+(task===7?'Kalk':'İptal'):'X · Ayıl';if(b.textContent!==t)b.textContent=t}
 $('haze').style.opacity=haze
 if(menuDef?.at&&(menuDef.at.distance(P)>2.1||page!=='play'||task))closeMenu()
 if(icebox.open&&!menuDef&&doorTimer<=0&&icebox.distance(P)>2.1)closeFridge()
}
function gauge(id,level,warning=false,optional=false){
 const el=$(id+'Meter'),v=clamp(Math.round(level),0,100)
 const hidden=optional&&v===0
 if(el.hidden!==hidden)el.hidden=hidden
 if(el.dataset.level!==String(v)){
  el.dataset.level=String(v);el.setAttribute('aria-valuenow',String(v))
  el.title=el.getAttribute('aria-label')+' · %'+v
  el.style.setProperty('--missing',String(100-v))
 }
 if(el.classList.contains('critical')!==warning)el.classList.toggle('critical',warning)
}
function meters(){
 gauge('health',Math.ceil(fight.hp),fight.hp<=25)
 gauge('hunger',100-needs.hunger,needs.hunger>=80)
 gauge('thirst',100-needs.thirst,needs.thirst>=80)
 gauge('pee',Math.floor(needs.pee),needs.pee>=80)
 gauge('toilet',Math.floor(needs.poop),needs.poop>=80)
 gauge('drunk',drunk/1.15*100,false,true)
 gauge('high',high/1.6*100,false,true)
 const r=roomAt(P.x,P.z)
 const pill=$('statusPill')
 const parts=[]
 if(team.active()&&!garden){
  for(const [key,label] of [['wc','WC'],['bath','Banyo']])if(smell[key]>1)parts.push(icon('stink')+label+' · Koku %'+Math.round(smell[key]))
 }else if(r&&smell[r]>1)parts.push(icon('stink')+'Koku %'+Math.round(smell[r]))
 else if(smell.air>1)parts.push(icon('stink')+'Koku %'+Math.round(smell.air))
 if(stuckT>0)parts.push(icon('poop')+'Bok bulaşmış · '+Math.ceil(stuckT)+' sn')
 if(task===7)parts.push(icon('bed')+'Uyuyorsun')
 const html=parts.join('<i></i>')
 pill.hidden=!html;if(pill.dataset.h!==html){pill.innerHTML=html;pill.dataset.h=html}
 pill.classList.toggle('danger',(r&&smell[r]>=35)||stuckT>0)
 $('stinkTint').style.opacity=r?min(.55,smell[r]/100*.55):0
 $('muck').style.opacity=stuckT>0?.55:0
}
function xKey(){if(passing)return;if(task)endTask(true);else if(bag.heldEntry()?.lit)bag.snuff();else cancelFX()}
$('seatBtn').onclick=sit;$('rollBtn').onclick=roll;$('clearBtn').onclick=xKey;$('interact').onclick=useBest;{const b=$('interact');b.addEventListener('pointerdown',()=>keys.KeyE=true);for(const t of ['pointerup','pointercancel','pointerleave'])b.addEventListener(t,()=>keys.KeyE=false)} /* oltayı sarmak basılı tutmak ister */
 $('useBtn').onclick=useHeld
$('swapBtn').onclick=()=>passItem(true);$('yesTrade').onclick=()=>respond(true);$('noTrade').onclick=()=>respond(false)
$('passBtn').onclick=()=>passItem(false);$('snuffBtn').onclick=bag.snuff
const smoke=makeSmoke(A,gl,bulb)
const mud=mess(scene,A,{splat:()=>fxs.splat(),key:'gz-mess'})
const BW=group();const gardenMud=mess(scene,BW,{splat:()=>fxs.splat(),y:(x,z)=>gndAt(x,z)}),currentMud=()=>garden?gardenMud:mud
function dressDirt(actor,on){
 const old=actor.getObjectByName('SplatLayer')
 if(!on){old?.removeFromParent();return}
 if(old)return
 const layer=group(actor);layer.name='SplatLayer'
 for(let i=0;i<12;i++){
  const stain=mud.blob(.056+(i%4)*.012)
  stain.position.set(.165*sin(i*7),.48+(i%6)*.178,(i<6?1:-1)*.137)
  stain.scale.z*=.78;layer.add(stain)
 }
}
const heroActor={immune:()=>bag.heldEntry().kind==='vileda',pos:P,alive:()=>fight.hp>0,stick(){
 if(stuckT>0)return
 if(srv())contact='dirty'
 stuckT=16;dressDirt(hero,true);fxs.yuck();notify('Üstüne bulaştı! Duşa koş.',2200)
}}
$('bagBtn').onclick=()=>openLoot('bag')
$('emoteBtn').onclick=()=>dial.active()?dial.close():dial.open(rootMenu())
function matchState(data,victim){
 if(!data||pendingBurst)return
 if(gmState.god&&data.hp<fight.hp)return
 if(data.hp===0&&fight.hp>0){
  const r=roomAt(P.x,P.z)
  deathCause=needs.thirst>=100?'thirst':needs.hunger>=100?'hunger':r&&smell[r]>=35?'smell':stuckT>0?'stuck':''
  if(deathCause)die(deathCause)
 }
 if(data.hurt!==fight.hurt&&data.hp<fight.hp){flash=.38;{const q=team.positions().filter(v=>!!v[8]===!!garden).sort((a,b)=>Math.hypot(a[0]-P.x,a[2]-P.z)-Math.hypot(b[0]-P.x,b[2]-P.z))[0];fight.hitDir=q?{x:P.x-q[0],z:P.z-q[2]}:null;fight.hitPow=min(1.8,.7+(fight.hp-data.hp)/20);if(q){const l=Math.hypot(P.x-q[0],P.z-q[2])||1;vx+=(P.x-q[0])/l*3.2;vz+=(P.z-q[2])/l*3.2}}bank.play('hurt',{vol:.5});if(data.hp===0)respawn=performance.now()+3600}
 if(!fight.hp&&data.hp)revive()
 if(victim){crossHit();if(victim.hp===0||victim.dead||victim.ko)scores.stat('kill')}
 Object.assign(fight,{hp:data.hp,gear:data.gear,hurt:data.hurt})
 force=true
}
let remoteFridge=false,roomClock=0,events={},effectChain=Promise.resolve()
function sharedEffect(key,value){
 if(!team.active())return false
 const session=team.headers()['x-guest']
 effectChain=effectChain.then(async()=>{
  if(team.headers()['x-guest']!==session)return
  await account.effect(key,value);team.refresh()
 }).catch(e=>notify(e.message))
 return true
}
function applyEffects(effects){
 const next=!!effects.disco
 if(gmState.disco&&!next)circuits.forEach(q=>{q.glow.color.set(q.on?0xffebbb:0x939399);q.lamp.color.set(0xffce8a)})
 gmState.disco=next;gmState.slow=!!effects.slow;if(gmState.sakin!==!!effects.sakin){gmState.sakin=!!effects.sakin;lifeRef?.sakinles(gmState.sakin)}
 gmState.gravity=effects.gravity||0;jump.g=[18.9,3.1,7.2,34][gmState.gravity]
}
// oda olayları: buzdolabı ışığı, dolu klozet, konfeti ve şimşek
function roomEvents(data,pid){
 const {effects,players,now}=data
 for(const ev of data.splashes||[]){
  if(ev.pid===pid||events[ev.pid]===ev.id)continue
  events[ev.pid]=ev.id
  if(!!ev.garden!==garden||now-ev.at>3500)continue
  currentMud().explode(new V(...ev.p));fxs.boom();shake=max(shake,.42)
 }
 remoteFridge=players.some(p=>p.pid!==pid&&p.pose[25]&&!p.pose[8])
 toilets.forEach((t,i)=>{if(seat===t.seat)return;occupant[i]=players.find(q=>q.pid!==pid&&q.pose[9]===t.seat)?.name||null})
 for(const key of ['confetti','bolt','explode','clean']){
  const ev=effects[key];if(!ev||events[key]>=ev.at)continue
  events[key]=ev.at
  if(key==='clean'){mud.clear();gardenMud.clear();stuckT=0;contact='';cleanBlobs(hero);continue}
  if(now-ev.at>3500)continue
  if(key==='bolt'){boltT=.55;thunder();continue}
  if(!!ev.garden!==garden)continue
  const point=new V(...ev.p)
  if(key==='confetti')burst(point)
  if(key==='explode'&&ev.pid!==pid){currentMud().explode(point);fxs.boom()}
 }
}
const zoneKey=()=>!garden||!G.zone?'':G.zone.id+(G.zone===G.dungeon?':'+G.dungeon.key?.():'')
// hızlı duruş paketi: boş alanlar gönderilmez
function fastPose(){
 const k=bag.heldEntry().kind,x={h:Math.ceil(fight.hp),s:Math.round(fight.strike||0)},on=(n,v)=>{if(v)x[n]=v}
 if(GUNS[k]){x.g=Math.round(pitch*100)/100;on('ga',aiming?1:0)}
 {const f=fight.foot,n=performance.now();if(f?.k&&(f.hold||n-f.t0<(f.d||.5)*1000))x.fo=[f.k,Math.round(f.t0),f.d||.5,f.p??.6,f.s||'r',f.hold?1:0];if(dunk)x.dk=[Math.round(dunk.id||(dunk.id=n)),+dunk.t.toFixed(2),dunk.kind,dunk.T0,dunk.hang,dunk.dir,dunk.rim.x,dunk.rim.y,dunk.rim.z,dunk.grip.z];if(charging)x.ss=+clamp(charge,.05,1).toFixed(2);if(shotRel>0)x.sr=+(shotRel/.75).toFixed(2)}
 on('b',guard.on?1:0);on('z',zoneKey());{const o=fight.olta;if(o)x.olt=[o.st,+o.x.toFixed(2),+o.z.toFixed(2),+(o.g||0).toFixed(2),o.k||0,o.kg||0,o.sar?1:0,+(o.cek||0).toFixed(1)]}{const o=fight.el;if(o)x.elt=[o.k,+(o.w||0).toFixed(2),o.n||0,o.h?1:0]}if(G.isaret)x.wp=[G.isaret.x,G.isaret.z];{const k=IHT.findIndex(k=>needs[k]>=95);if(k>=0&&fight.hp&&!sak?.on)x.ih=k}if(dalis?.on){const d=dalis.pose();if(d)x.dv=[d.st,+d.f.toFixed(2),+d.t.toFixed(2),+d.k.toFixed(2),d.p,+d.o.toFixed(2)]}if(fight.reload&&reloadT)x.rl=[fight.reload.k,Math.round(fight.reload.d),Math.round(fight.reload.t0)]
 on('sw',fight.swim);on('cl',fight.climb);on('hz',fight.horse);on('ct',fight.cart);on('zp',fight.zip);on('ro',rollT>0?1:0);on('eg',fight.egil?1:0);on('em',emoteNow?.clip);on('va',fight.variant);on('hu',Math.round(fight.hurt||0));on('ge',currentGear());on('dr',stuckT>0?1:0);on('pu',fight.puke>0?+fight.puke.toFixed(2):0)
 return {t:Math.round(performance.now()),p:wirePose(),x:dol.paket(sak.paket(osur.paket({...x,...GONENCIYIZ_CANLI.paket()})))}
}
const team=party($,{
 offer,
 dirt:dressDirt,
 vitals:()=>({burst:pendingBurst||undefined,contact:contact||undefined,empty:(needs.hunger>=100?1:0)+(needs.thirst>=100?2:0)}),
 roomState(data,pid,sent){
  const {smell:odor,now,effects,players}=data
  roomClock=now-performance.now()
  hours(data.world);applyEffects(effects)
  if(data.p2p){roomEvents(data,pid);return}
  Object.assign(smell,odor)
  if(sent.burst&&sent.burst===pendingBurst)pendingBurst=''
  if(sent.contact===contact)contact=''
  const self=players.find(p=>p.pid===pid)
  if(!contact){
   const duration=self?.hp&&self.dirty?max(0,(self.dirty-now)/1000):0
   if(duration>0&&stuckT<=0){fxs.yuck();notify('Üstüne bulaştı! Duşa koş.',2000)}
   if(duration>0||stuckT>0)dressDirt(hero,duration>0)
   stuckT=duration
  }
  roomEvents(data,pid)
 },
 canYok:()=>!!sak?.on,koltuk:i=>dol?.koltuk(i),outfit:()=>({...account.profile().appearance,v2:{...GS.look2,skins:GS.skins||{}}}),hp:()=>fight.hp,lightBits:()=>circuits.reduce((b,q,i)=>b|(q.on?1<<i:0),0),zone:()=>zoneKey(),fast:()=>fastPose(),perde:q=>q.vis&&bomba?.perde(bv1.copy(cam.position),bv2.set(q.actor.object.position.x,q.actor.object.position.y+1.2,q.actor.object.position.z)),tag:(q,C)=>raid?.on?raid.tag(q):pvp?.tag(q,C)||'',
 denied(id){if(id===seat){if(task)endTask(true);stand();notify('Bu yere başka biri oturdu.')}},combat:matchState,profile:()=>account.profile(),
 freeze(){
  let last=page
  if(page==='play')setPage('pause')
  return last
 },
 restore(last){if(last==='play')start()},
 play(index){
  if(index>=0){
   reset()
   const spots=[[1.17,-8.39],[-.48,-7.96],[2.62,-6.28],[-2.52,-6.54],[4,-5.32],[-4,-5.32],[1.45,-5.13],[-1.53,-5.13]]
   const free=spot=>team.positions().every(a=>a[8]||Math.hypot(a[0]-spot[0],a[2]-spot[1])>.76)
   const point=spots.find(free)||spots[index%spots.length]
   P.set(point[0],0,point[1])
  }
  start()
 },
 change(profile){
  if(task)endTask(true)
  stand();cancelFX();roomOutfit=profile
  offer(null);remoteFridge=false;roomClock=0;events={};occupant.fill(null)
  smell.wc=smell.bath=0;mud.clear();gardenMud.clear();stuckT=0;pendingBurst=contact=deathCause='';applyEffects({})
  if(!profile)account.refreshWorld().catch(()=>{})
  wear(profile||account.profile().appearance)
  for(const k of Object.keys(fight))delete fight[k];Object.assign(fight,{hp:100,gear:profile?0:account.solo(),strike:0,hurt:0})
  if(!profile)team.identity(account.profile())
  tv.resetScope();force=true
 },
 create:buildActor,remove:removeActor,notify,
 lamps(bits){circuits.forEach((l,i)=>{const on=!!(bits&(1<<i));if(on!==l.on){setLight(l,on);force=true}})},
 uku:(n,p)=>ukuCal(n,p),gnd:(x,z)=>gndAt(x,z),pose:wirePose,receive:(parcel,now)=>bag.receive(parcel,now),
 blocked(from,to,g){
  if(g){const d=from.distanceTo(to),n=Math.ceil(d/.4);for(let i=2;i<n;i++){const t=i/n;if(G.solidAt(from.x+(to.x-from.x)*t,from.y+(to.y-from.y)*t,from.z+(to.z-from.z)*t))return true}return false}
  const delta=to.clone().sub(from),n=Math.ceil(delta.length()/.15)
  for(let i=1;i<n;i++)if(hit(g?hut:walls.slice(2),from.x+delta.x*i/n,from.z+delta.z*i/n,.04))return true
  return false
 }
})
konsol=makeKonsol({A,box,group,mesh,batch,cam,notify,sakin:()=>GS.reduceMotion,don:()=>{if(page==='konsol')start()},ses:k=>ac?.master?.gain.setTargetAtTime(GS.master*k,ac.currentTime,.12)})
const tv=media(cam,$,{headers:team.headers,shared:team.active,refresh:()=>{force=true},notify,done:closeTV})
// The browser renders one official iframe behind the scene. Punch out only
// fragments of its actual screen plane that win the scene depth test.
const windowMat=new T.MeshBasicMaterial({color:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,opacity:0,transparent:true,depthWrite:false,blending:T.NoBlending,toneMapped:false,fog:false})
const aperture=new T.Mesh(new T.PlaneGeometry(1,1),windowMat)
aperture.renderOrder=5000;aperture.userData.cutout=true;aperture.visible=false;scene.add(aperture)
function displayMedia(){
 const d=tv.draw({p:garden&&G.ready?{x:P.x,y:P.y,z:P.z,inside:G.indoor(P.x,P.z)?(P.x>1002.4&&P.z>988.9?'salon':P.x>995&&P.x<1002.4?'mutfak':'oda'):''}:P,garden,door:max(slide,sideSlide,suiteSlide),loud,duck:1-haze*.58})
 aperture.visible=!!d
 if(d){
  const fx=d.front[0],fz=d.front[1],fl=Math.hypot(fx,fz)||1;aperture.position.fromArray(d.point);aperture.position.x+=fx/fl*.03;aperture.position.z+=fz/fl*.03 // panel yüzeyiyle çakışmasın
  aperture.rotation.y=Math.atan2(...d.front)
  aperture.scale.set(d.width,d.width*9/16,1)
 }
}

function notify(text,ms=2400){if(/(^|\s)([A-Z]|Shift|Boşluk|Tab|Esc|Enter)\s?[·:]/.test(text))return;const tt=$('toast');tt.style.animation='none';void tt.offsetWidth;tt.style.animation='';tt.textContent=dk(text);toastYer();setTimeout(toastYer,60);setTimeout(toastYer,350);clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',ms)}
// etkinlik sayacı ekrandayken bildirim sayacın altına iner, yoksa anlatım yazısı rakamın altında kalıyor
function toastYer(){const tt=$('toast'),h=['etkHud','rangeHud','funHud'].map(i=>document.getElementById(i)).find(e=>e?.classList.contains('on'));tt.style.top=tt.style.bottom='';if(!h||!tt.textContent)return;const c=getComputedStyle(tt),y=(h.getBoundingClientRect().bottom+10)/(parseFloat(c.zoom)||1);if(y>(parseFloat(c.top)||0)){tt.style.top=Math.round(y)+'px';tt.style.bottom='auto'}}
function itemAction(action,pid){
  if(action==='use'){if(!useHeld())notify('Şu anda kullanamıyorsun.');return}
  if(action==='gift'||action==='trade'){
   if(!pid||team.nearby()?.pid!==pid||deal)return notify('Teklif verilemiyor. Arkadaşına yaklaş.')
   passItem(action==='trade')
  }
 }
const account=studio($,{
 make:buildActor,remove:removeActor,headers:team.headers,roster:team.roster,inRoom:team.active,room:team.open,
 outfit:()=>roomOutfit,bag,
 nearby:team.nearby,
 itemAction:(...a)=>itemAction(...a),
 resume(){if(fromMenu){fromMenu=false;return}if(page==='pause'){setPage('play');lock()}},
 changed(profile){if(team.active()){roomOutfit=profile.appearance;team.dress(roomOutfit)}else team.identity(profile)
  wear(profile.appearance);force=true},
 current:()=>({sky:gun.world.auto?gun.mode:gun.world.sky,weather:gun.weather,auto:gun.world.auto,oh:gun.world.oh,o:gun.world.o,hs:gun.world.hs,hour:gun.h}),clock:h=>({sky:h>=20.4||h<5.2?2:h<7.4||h>=17.6?0:1,hs:h,o:offsetFor(h,gunNow())}),weather:hours,gear(v){if(!team.active())fight.gear=v},
 busy:()=>!['intro','pause'].includes(page)||team.isOpen(),pause(){if(page==='play')setPage('pause')},
 notify,refresh:team.refresh,gm:gmHooks()
})
const base={hemi:1.69},sunDir=new V(5,13,-22)
const gunNow=()=>net.mode&&roomClock?performance.now()+roomClock:Date.now()
const gun=makeGun({scene,sky,hemi,sun,sunDir,base,now:gunNow,onMode(m,w){mode=m;weather=w;scene.userData.weather=w;sky.draw(m,w);force=true}})
function hours(next,snap){
 if(uykuO)return
 if(!next||![0,1,2].includes(next.sky)||![0,1,2,3,4].includes(next.weather))return
 gmState.auto=!!next.auto;const w=gun.world;if(!snap&&!gun.first&&w.sky===next.sky&&w.weather===next.weather&&w.auto===!!next.auto&&w.o===(+next.o||0)&&w.oh===(next.oh!==false&&!!next.auto)&&w.hs===(next.hs??null))return
 gun.set(next,snap);skyApply()
}
let labelT='',shadeA=new V
function skyApply(){
 gun.tick(0,garden);mode=gun.mode;weather=gun.weather;scene.userData.weather=weather;skyLabel();force=true
}
function skyLabel(){const h=gun.h,t=[h<12?'Şafak':'Gün batımı','Gündüz','Gece'][mode]+' '+clockText(h)+['',' · Yağmur',' · Sis',' · Kar',' · Fırtına'][weather];if(t===labelT)return;labelT=t;$('phaseLabel').textContent=t;$('phaseIcon').setAttribute('href','#'+['sunset','sun','moon'][mode])}
// havadaki ışık yalnız ormanda, ağaç örtüsü altında; şafak ve batımda koyulaşır, kapalı havada söner
let volA=0,masa=null
function volume(){const on=garden&&G.ready&&!G.zone&&GS.shadows&&GS.rays>0&&!G.indoor(P.x,P.z)?1:0,t=on*min(.62,max(0,(G.can||0)-.035)*4.4)*gun.v.vr*(gun.v.ss>0?gun.v.ss:gun.v.ms*.5)*(1-min(1,gun.v.wk*1.5))*(weather===2?.4:1);volA+=(t-volA)*.03;return volA>.004?{light:sun,k:volA*sun.intensity*.052*GS.rays,far:30}:null}
function gunTick(dt){gun.korku=garden&&G.korku||0;gun.tick(dt,garden);if(mode!==gun.mode||weather!==gun.weather){mode=gun.mode;weather=gun.weather}skyLabel()}
function sound(){
 if(!loud||ac)return
 try{
  ac=new AudioContext()
  {const m=ac.createGain();m.gain.value=GS.master;m.connect(ac.destination);ac.master=m;try{Object.defineProperty(ac,'destination',{value:m,configurable:true})}catch{}}
  const buffer=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),values=buffer.getChannelData(0)
  for(let i=0;i<values.length;i++)values[i]=Math.random()*2-1
  ac.noise=buffer
  let wind=ac.createBufferSource(),lp=ac.createBiquadFilter(),gain=ac.createGain()
  lp.frequency.value=680;lp.type='lowpass';wind.buffer=buffer;wind.loop=true;gain.gain.value=0
  wind.connect(lp).connect(gain).connect(ac.destination);ac.wind=gain;wind.start()
  // Yağmur: tiz hışırtı + seyrek damla çıtırtısı; Deniz: yavaş nefes alan alçak uğultu
  const rain=ac.createBufferSource(),hp=ac.createBiquadFilter(),pk=ac.createBiquadFilter(),rg=ac.createGain()
  rain.buffer=buffer;rain.loop=true;rain.playbackRate.value=.9;hp.type='highpass';hp.frequency.value=900;pk.type='peaking';pk.frequency.value=4200;pk.gain.value=6;rg.gain.value=0
  rain.connect(hp).connect(pk).connect(rg).connect(ac.destination);rain.start();ac.rain=rg
  const sea=ac.createBufferSource(),sl=ac.createBiquadFilter(),sg=ac.createGain(),lfo=ac.createOscillator(),lg=ac.createGain(),sm=ac.createGain()
  sea.buffer=buffer;sea.loop=true;sea.playbackRate.value=.5;sl.type='lowpass';sl.frequency.value=420;sg.gain.value=.5;lfo.frequency.value=.11;lg.gain.value=.45
  lfo.connect(lg).connect(sg.gain);sm.gain.value=0
  sea.connect(sl).connect(sg).connect(sm).connect(ac.destination);sea.start();lfo.start();ac.sea=sm
 }catch{ac=null}
}
function gull(){
 if(!ac||ac.state!=='running')return
 const t=ac.currentTime,n=2+Math.floor(Math.random()*3),pan=ac.createStereoPanner?ac.createStereoPanner():null
 if(pan)pan.pan.value=Math.random()*1.6-.8
 for(let i=0;i<n;i++){
  const o=ac.createOscillator(),g=ac.createGain(),s=t+i*(.16+Math.random()*.08),f=1300+Math.random()*500
  o.type='triangle';o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(f*1.45,s+.05);o.frequency.exponentialRampToValueAtTime(f*.7,s+.17)
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.022,s+.02);g.gain.exponentialRampToValueAtTime(.0008,s+.19)
  o.connect(g);if(pan)g.connect(pan);else g.connect(ac.destination);o.start(s);o.stop(s+.22)
 }
 if(pan)pan.connect(ac.destination)
}
function footfall(heavy=false){
 if(!loud||!ac||ac.state!=='running')return
 {const out=!garden&&!(P.z>-.45&&P.x<9.32),snowy=(out||garden&&G.ready&&!G.roofed(P.x,P.z))&&weather===3
  const surf=garden&&!snowy?G.ready&&G.surface(P.x,P.z)||'footstep_grass':snowy?'footstep_snow':out?'footstep_concrete':'footstep_wood'
  if(bank.play(surf,{vol:heavy?.6:pace>4?.42:.28,rate:heavy?.85:1}))return}
 let src=ac.createBufferSource(),low=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime
 src.buffer=ac.noise;low.type='lowpass';low.frequency.value=heavy?210:garden?1200:P.z<0?660:370
 g.gain.setValueAtTime(heavy?.61:.22,t);g.gain.exponentialRampToValueAtTime(.001,t+(heavy?.24:.135))
 src.connect(low).connect(g).connect(ac.destination);src.start(t,Math.random()*2);src.stop(t+.25)
}
function breath(out){
 if(!ac||!loud||ac.state!=='running')return
 const src=ac.createBufferSource(),band=ac.createBiquadFilter(),gain=ac.createGain(),t=ac.currentTime
 src.buffer=ac.noise;band.type='bandpass';band.Q.value=.68
 band.frequency.setValueAtTime(out?1140:410,t);band.frequency.exponentialRampToValueAtTime(out?370:1050,t+1.45)
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.083,t+.33);gain.gain.exponentialRampToValueAtTime(.0001,t+1.86)
 src.connect(band).connect(gain).connect(ac.destination);src.start(t);src.stop(t+1.89)
}
function mute(){loud=!loud;$('soundState').textContent=loud?'Açık':'Kapalı';if(loud)sound();$('audioIcon').setAttribute('href',loud?'#soundOn':'#soundOff')}
function clearInput(){punchQueue=0;eT=0;keys={};joy=[0,0];drag=null;queued=0;$('pad').firstElementChild.style.transform=''}
function setPage(next){
 if(next!=='play'){if(charging){charging=false;chargeEl.hidden=true}setAim(false);guardOff();if(skate.on&&next!=='pause')skate.stop(true);if(bmx.on&&next!=='pause')bmx.stop(true);if(mini.active){mini.cancel();if(task)endTask(true)}else if(task===1)endTask(true)}
 dial.close();clearInput();page=next;mainPage.page=page;force=true;tv.page(page);if(page!=='konsol')konsol.birak()
 if(page!=='play'&&page!=='flight')unlock()
 $('introFlight').hidden=garden;{const b=document.getElementById('pauseTour');if(b)b.hidden=garden}
 if(page==='pause'){
  closeMenu();pace=vx=vz=0
  $('pausePlace').textContent=(garden?'GÖNEN':'KARTAL')+'  /  '+(team.active()?'ODA CANLI':'DURAKLATILDI')
  $('pausePanel').classList.toggle('live',team.active())
  $('pauseGM').hidden=$('adminToggle').hidden
  $('soundState').textContent=loud?'Açık':'Kapalı'
  $('playLabel').textContent='Devam et';$('title').textContent=garden?'Gönen':'Kartal'
  $('tag').textContent=team.active()?'ODA CANLI  ·  MENÜ':'DURAKLATILDI'
 }else if(page==='intro'){$('playLabel').textContent=team.active()?'Oyuna dön':'Tek başına';$('title').textContent='Kartal';$('tag').textContent='İSTMARİNA  ·  34. KAT'}
 document.body.classList.toggle('locked',locked&&page==='play')
 if(!gl)r.quality(page==='play'||team.active()?quality:1360)
}
function lock(){
 if(menuDef||coarse||page!=='play'||touched||document.pointerLockElement===canvas)return
 freeLook=true
 try{canvas.requestPointerLock()?.catch(()=>{freeLook=true})}catch{}
}
function unlock(){if(document.pointerLockElement===canvas)document.exitPointerLock?.()}
document.addEventListener('pointerlockchange',()=>{
 let had=locked;locked=document.pointerLockElement===canvas
 document.body.classList.toggle('locked',locked&&page==='play')
 if(locked){
  freeLook=false
  // A delayed lock request may complete after Tab or the pause menu opens.
  if(page!=='play'&&page!=='flight'||dialog.open||team.isOpen()||account.modal()||panelUp()){unlock();return}
 }
 if(had&&!locked&&page==='play'&&mini.active){mini.cancel();return}
 // v35: Esc boş. Tarayıcı fareyi yine de bırakır; oyun sürer, tıklayınca fare geri döner
 if(had&&!locked&&page==='play'&&document.hasFocus()&&!menuDef&&!loot.open&&!dialog.open&&!team.isOpen()&&!cmd.open&&!stats.open&&!chaos.panelOpen&&!settingsUI.open&&!panelUp()&&!G.map?.open&&!masa?.seated)notify('Fare serbest. Dönmek için ekrana tıkla.',1800)
 if(had&&!locked&&page==='flight'&&beforeFlight==='play')endFlight()
})
document.addEventListener('pointerlockerror',()=>{freeLook=true})
let lockedAfter=0
function start(){
 lockedAfter=performance.now()+120
 setPage('play');lock();sound();ac?.resume().catch(()=>{})
}
function reset(zone='terrace'){
 dalis?.off()
 if(task)endTask(true)
 if(seat)stand()
 swim=climbT=0;fight.swim=fight.climb=0
 bmxDur();jump.reset();if(garden){G.wild?.dismount(true);G.zones?.leave()}seat=gesture=0;returnPoint=null;if(zone!=='living'||!blackout)cancelFX();task=elapsed=0;fight.lie=false;P.y=0;fallT=0;closeMenu();icebox?.set(0);const was=garden;garden=zone==='garden';if(was!==garden)worldSwitch()
 P.set(...(garden?[SPAWN[0],0,SPAWN[1]]:zone==='table'?[3.1,0,2.92]:zone==='living'?[-5.60,0,5.96]:zone==='return'?[-.55,0,11.05]:[1.17,0,-8.39]))
 yaw=garden?.72:zone==='return'?-pi/2:zone==='table'?.44:zone==='living'?.99:0;pitch=zone==='living'?.028:.162
 hero.rotation.y=zone==='terrace'?-.32:yaw
 zoom=3.52;smoothedDistance=zoom;first=view=false;vx=vy=vz=pace=queued=wave=land=zoomLift=0;air=false;clearInput()
 A.visible=!garden;B.visible=BW.visible=garden;P.y=gndAt(P.x,P.z);gndS=jumpBase=zoomLift=P.y
}
reset()
// Camera rails keep the near plane clear of parapets, trees and traffic.
const railShot=(path,target,angle)=>({path:new T.CatmullRomCurve3(path.map(p=>new V(...p))),target:new T.CatmullRomCurve3(target.map(p=>new V(...p))),angle})
const tour=[
 railShot([[-128,-2,-209],[-69,-11,-222],[13,-25,-227],[96,-33,-213]],[[0,-44,6],[0,-46,5],[0,-48,2],[0,-47,-2]],57),
 railShot([[44,-1,-53],[29,3,-40],[13,5.5,-35],[-3,6.6,-26]],[[4,-4,1],[0,-1,1],[0,1,0],[0,2,1]],60),
 railShot([[-22,-88,-61],[2,-93,-57],[31,-99,-57],[63,-100,-53]],[[14,-101,-25],[24,-101,-24],[30,-101,-25],[41,-101,-25]],62),
 railShot([[-52,-94,-77],[-44,-96,-71],[-43,-97,-61],[-39,-100,-55]],[[-36,-107,-63],[-33,-107,-65],[-32,-107,-69],[-31,-105,-78]],65),
 railShot([[-48,-98,-47],[-30,-101.5,-45],[-9,-102.7,-43.2],[12,-101.8,-44.8],[32,-99.7,-46]],[[4,-103,-29],[13,-103.2,-32],[31,-104,-31],[53,-103,-29],[71,-101,-31]],67),
 railShot([[-204,-65,60],[-157,-72,62],[-117,-75,61],[-81,-68,60]],[[-148,-107,97],[-117,-104,90],[-86,-101,92],[-44,-105,93]],62),
 railShot([[208,-78,-188],[240,-70,-220],[304,-62,-241],[380,-58,-223]],[[289,-104,-149],[300,-103,-143],[318,-101,-177],[310,-105,-151]],56),
 railShot([[-75,-87,-232],[-40,-86,-243],[2,-82,-262],[49,-77,-278]],[[31,-97,-521],[36,-96,-533],[46,-95,-548],[62,-94,-565]],54)
]
const tourDuration=9*tour.length
let excursion=0,beforeFlight='intro',shotNumber=-1
function fly(){
 if(page==='tv'||garden)return
 if(page==='flight'){endFlight();return}
 beforeFlight=page;excursion=0;shotNumber=-1;setPage('flight')
 if(!gl)r.quality(1050)
}
function endFlight(){
 if(page!=='flight')return
 if(beforeFlight==='play')start();else setPage(beforeFlight)
}
function flyCamera(dt){
 excursion+=dt
 let index=min(tour.length-1,Math.floor(excursion/9)),q=tour[index],progress=min(1,excursion/9-index)
 if(index!==shotNumber){
  shotNumber=index
  let label=['İstMarina','34. kat','İstMarina AVM','Sahil parkı','Sahil yolu','Yunus','Kartal Limanı','Marmara'][index]
  $('shotName').textContent=label
  $('place').textContent='Kartal'
  document.querySelectorAll('#film button[data-index]').forEach((b,i)=>b.classList.toggle('active',i===index))
 }
 q.path.getPointAt(progress,cam.position);cam.lookAt(q.target.getPointAt(progress))
 cam.fov=q.angle;cam.updateProjectionMatrix()
 hero.visible=shade.visible=false
 $('timeline').style.transform='scaleX('+min(1,excursion/tourDuration)+')'
 if(excursion>=tourDuration){
  if(beforeFlight==='play'){setPage('play');freeLook=!locked;if(!coarse&&!locked)0}else setPage(beforeFlight)
 }
}
$('flight').onclick=fly;$('introFlight').onclick=fly;$('endFilm').onclick=endFlight
document.querySelectorAll('#film button[data-index]').forEach((button,i)=>button.onclick=()=>{excursion=i*9})
function openTV(){
 if(page!=='play'||!tv.open(P))return
 previous=page;setPage('tv');$('konsolAc').hidden=garden||!konsol.yakin(P)
 $('videoURL').focus({preventScroll:true})
}
function openKonsol(){
 if(page!=='play'&&page!=='tv'||garden||!konsol.yakin(P)||!fight.hp)return
 if(coarse)return notify('Break Point klavye ya da oyun kolu istiyor.',3200)
 setPage('konsol');konsol.otur()
}
$('konsolAc').onclick=openKonsol
function closeTV(){
 tv.close();$('videoURL').blur()
 if(previous==='play')start();else setPage(previous)
}
function near(){return garden?Math.hypot(P.x-1033,P.z-1014.6)<2.1:P.z>9.7&&P.z<12.4&&P.x<1.1&&Math.hypot(P.x+1.25,P.z-11.05)<2}
async function travel(force){
 if(force!==true&&!near()||G.busy)return
 if(garden){G.wild?.dismount(true);fadeTo('Kartal',()=>reset('return'));return}
 G.busy=true;const f=fadeOpen('Gönen');try{if(!G.ready)await G.load((p,t)=>f.set(p,t));reset('garden');clearInput();account.reward(4);if(gStore&&!gStore.d.seen){gStore.d.seen=1;gStore.save();flyIn()}await f.done()}catch(e){console.error('gönen',e);notify('Gönen açılamadı.');f.done()}finally{G.busy=false}
}
// yolculuk perdesi
const fadeEl=document.createElement('div');fadeEl.id='travelFade';fadeEl.innerHTML='<b></b><i><u></u></i><span></span>';document.body.append(fadeEl)
function fadeOpen(name){fadeEl.children[0].textContent=name;fadeEl.classList.add('on');return {set(p,t){fadeEl.querySelector('u').style.transform='scaleX('+p+')';fadeEl.children[2].textContent=t||''},done:()=>new Promise(q=>{fadeEl.querySelector('u').style.transform='scaleX(1)';force=true;setTimeout(()=>{fadeEl.classList.remove('on');q()},350)})}}
function fadeTo(name,fn){const f=fadeOpen(name);setTimeout(()=>{fn();f.done()},260)}
// ilk varış: ormandan eve kısa uçuş, herhangi bir tuş geçer
let arr=null
const FLY=[[214,46,-70],[160,34,-34],[112,24,2],[80,13,8],[60,7,6],[47,5.6,4],[34,4.9,2.4],[20,4.4,2.6],[6,4.2,5],[-6,4.1,6],[8,4.1,7.5],[24,3.7,11],[33.6,3.2,14.2]],FLOOK=[[120,0,-10],[92,0,0],[62,0,4],[40,1,4],[24,1,2],[8,1,-1],[-2,1.4,-5],[-5,1.5,-7],[-6,1.5,-7],[-4,1.4,-6],[8,1.2,-3],[20,1.2,2],[26,1.3,4.6]]
const flyEl=document.createElement('div');flyEl.id='flyTitle';flyEl.innerHTML='<b>Gönen</b><span>Önü tarla, arkası orman.</span>';document.body.append(flyEl)
function flyIn(){if(GS.reduceMotion)return;const c=L=>new T.CatmullRomCurve3(L.map(([x,y,z])=>new V(x+1000,y+(y>5?max(0,G.y(x+1000,z+1000)):0),z+1000)),false,'centripetal');arr={t:0,T:13,a:c(FLY),b:c(FLOOK),p:new V(),q:new V()};document.body.classList.add('flying')}
function flyEnd(){if(!arr)return;arr=null;document.body.classList.remove('flying');clearInput()}
function flyStep(dt){
 arr.t+=dt;const k=min(1,arr.t/arr.T),e=k*k*(3-2*k)*.35+k*.65,w=T.MathUtils.smoothstep(k,.88,1);if(k>=1||!garden)return flyEnd()
 const cp=arr.p.copy(cam.position),q=cam.quaternion.clone();cam.position.copy(arr.a.getPointAt(e));cam.lookAt(arr.b.getPointAt(e));cam.position.lerp(cp,w);cam.quaternion.slerp(q,w)
 const g=G.y(cam.position.x,cam.position.z)+1.2;if(cam.position.y<g)cam.position.y=g
}
addEventListener('keydown',e=>{if(arr&&arr.t>.6){flyEnd();e.stopImmediatePropagation();e.preventDefault()}},true);addEventListener('pointerdown',()=>{if(arr&&arr.t>.6)flyEnd()},true)
function worldSwitch(){
 chaos.setWorld(garden?G:null);G.hush();if(!garden)G.unlight(sun);skyApply();trimmed=trimmed&&!garden;force=true;for(const p of G.parts)p.world?.(garden)
}
function toggle(){
 if(garden||P.z>-.7)return
 view=!view;first=false;yaw=view?-.48:0;pitch=view?1.025:.16
}
function swapCamera(){view=false;first=!first}
$('back').onclick=closeTV;$('start').onclick=team.launch;$('menu').onclick=()=>setPage('pause')
$('noise').onclick=mute;$('camButton').onclick=swapCamera
$('travel').onclick=travel;$('view').onclick=toggle
$('full').onclick=()=>{let call=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();call?.then(()=>{if(document.fullscreenElement)navigator.keyboard?.lock?.(['ControlLeft','ControlRight','KeyW','KeyN','KeyT','Escape'])?.catch(()=>{})}).catch(()=>{})}
$('continueGame').onclick=team.launch
$('pauseBag').onclick=()=>{fromMenu=true;openLoot('bag')}
$('pauseCrew').onclick=team.open;$('pausePvp').onclick=()=>{start();raid?.on?raid.open():pvp.open()};$('pvpBtn').onclick=()=>pvp.open();$('partyPvp').onclick=()=>{$('playRoom').click();setTimeout(()=>pvp.open(),60)}
$('pauseAudio').onclick=mute
$('pauseHelp').onclick=help
$('pauseGM').onclick=()=>account.manage()
// Esc yalnız en üstteki pencereyi kapatır; duraklatma P’dedir
function closeTop(){
 if(settingsUI.open)settingsUI.toggle(false)
 else if(cmd.open)cmd.toggle(false)
 else if(stats.open)stats.toggle(false)
 else if(chaos.panelOpen)chaos.toggle(false)
 else return false
 if(page==='play'&&!coarse)lock()
 return true
}
// ── her etkinlikten çıkış (v23): B, ekrandaki düğme ya da duraklatma menüsü. Sonuncusu: yanlışlıkla basılmasın diye iki kez sorulur
function etkinlikte(){
 const m=G.foot?.match,z=G.zone,poi=k=>G.zones?.list.find(q=>q.id===k)
 if(raid?.on)return ['Seferden çık',()=>raid.quit(),1]
 if(sak?.on)return ['Saklambaçtan çık',()=>sak.birak(),1]
 if(dol?.on)return [dol.it?'Dolmuşu bırak':'Dolmuştan in',()=>dol.birak()]
 if(pvp?.on)return ['PvP’den çık',()=>pvp.quit(),1]
 if(m?.icinde)return ['Maçtan çık',()=>{m.close();m.abort('Maçtan çıktın.')},1]
 if(bm.on)return ['Maçtan çık',()=>bm.quit(),1]
 if(dalis?.on)return ['Atlayışı bırak',()=>{dalis.off();pvpCtx.warp(0,-7.6,0)}]
 if(mini.active)return ['Vazgeç',()=>mini.cancel()]
 if(arcade.oyunda)return ['Oyunu bırak',()=>arcade.birak()]
 if(masa?.seated)return ['Masadan kalk',()=>{masa.close();if(seat)stand()}]
 if(task)return ['Vazgeç',()=>endTask(true)]
 if(garden&&G.ready){
  if(G.etk?.cur)return [G.etk.cur.n+': bırak',()=>G.etk.bitir(null)]
  if(G.riding)return [G.riding.custom?z?'Vagondan in':'Teli bırak':'Attan in',()=>{yumusak=true;G.wild.dismount()}]
  if(G.fun?.run.on)return ['Koşuyu bırak',()=>G.fun.runStop('Koşu bırakıldı.')]
  if(G.range?.state.run)return ['Poligonu bitir',()=>G.range.stop()]
  if(G.foot?.state.run)return ['Antrenmanı bitir',()=>G.foot.stop()]
  if(z){const k=poi('magara')?.G;if(z.id==='magara'&&k&&k.st!=='bos')return ['Kristalleri bırak',()=>{k.st='bos'}];return [z.name+': çık',()=>G.zones.exit()]}
 }
 if(m&&m.M.mine!=null&&m.M.st==='count')return ['Kadrodan çık',()=>m.joinTeam(m.M.mine)]
 if(bm.M.mine!=null&&!bm.on)return ['Kadrodan çık',()=>bm.join(bm.M.mine)]
 if(skate.on)return ['Kaykaydan in',()=>skate.stop(true)]
 if(bmx.on)return ['Bisikletten in',()=>bmx.stop()]
 if(!garden&&dip.kav.suruyor&&!dip.kav.S.uzak&&P.z<0&&!kanat.on)return ['Dövüşü bırak, izle',()=>dip.kav.uzakDur(),1]
 if(kanat.oy.tur)return ['Kanat turu: bırak',()=>kanat.birak()]
 if(kanat.on||kanat.el)return ['Kanadı bırak',()=>kanat.birak()]
 return null
}
let birakT=0,yumusak=false // telden inen, düşünce canını yitirmez
function birak(kesin){
 const e=etkinlikte();if(!e)return false
 if(e[2]&&!kesin&&performance.now()-birakT>3000){birakT=performance.now();notify('Çıkmak için B’ye bir daha bas.',2800);return true}
 birakT=0;clearInput();e[1]();bank.play('ui_close_001',{vol:.3});birakCiz();return true
}
const birakEl=document.createElement('button');birakEl.id='birak';birakEl.type='button';birakEl.hidden=true;document.body.append(birakEl);birakEl.onclick=()=>birak(true)
$('pauseBirak').onclick=()=>{team.launch();birak(true)}
function birakCiz(){const e=page==='play'||page==='pause'?etkinlikte():null,t=e?e[0]:'';birakEl.hidden=!e||page!=='play'||photo||!!menuDef||panelUp()&&!masa?.isOpen;$('pauseBirak').hidden=!e;if(birakEl.dataset.t!==t){birakEl.dataset.t=t;birakEl.innerHTML='<kbd>B</kbd>';birakEl.append(t);$('pauseBirak').textContent=t}}
setInterval(birakCiz,200)
onkeydown=e=>{
 if(e.code==='KeyB'&&!e.repeat&&!e.metaKey&&!e.altKey&&page==='play'&&!dialog.open&&!team.isOpen()&&!account.modal()&&!settingsUI.open&&!menuDef&&!(panelUp()&&!masa?.isOpen)&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)&&birak()){e.preventDefault();return}
 if(raid?.key(e,true)||pvp?.key(e,true)||sak?.key(e,true)||page==='play'&&dol?.key(e,true))return
 if(dalis?.on&&page==='play'&&dalis.key(e,true))return
 if(ilk.S.on){if(!e.repeat)ilkGec(e);return}
 if(page==='intro'&&introT<introLen-.3)introT=introLen-.3
 if(dialog.open||team.isOpen()||account.modal())return
 if(e.code==='Escape'&&!e.repeat&&closeTop()){e.preventDefault();return}
 if(settingsUI.open)return
 if(!$('helpCard').hidden&&(e.code==='Escape'||e.code==='F1')){e.preventDefault();help();return}
 if(menuDef&&page==='play'){
  const k=e.code
  e.preventDefault()
  if(e.repeat)return
  if(['Escape','KeyE'].includes(k))closeMenu()
  else if(['KeyD','ArrowRight','Tab'].includes(k))stepTab(e.shiftKey?-1:1)
  else if(['KeyA','ArrowLeft'].includes(k))stepTab(-1)
  else if(/^Digit[1-9]$/.test(k))choose(+k.slice(-1)-1)
  return
 }
 if(!$('helpCard').hidden)return
 if(skill.active&&page==='play'&&['Space','Enter'].includes(e.code)){
  e.preventDefault();if(!e.repeat)skill.press();return
 }
 if(page==='pause'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&['KeyP','Tab'].includes(e.code)){
  e.preventDefault();return e.code==='Tab'?(fromMenu=true,openLoot('bag')):team.launch()
 }
 // şakalar masada otururken de çalışır. Türkçe klavyede Ö tükür, İ air horn, Ş şaka çarkı
 if(page==='play'&&['Comma','Quote','Semicolon'].includes(e.code)&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!dial.active()&&!menuDef&&(!panelUp()||masa?.isOpen)&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)){
  e.preventDefault();if(e.repeat)return;if(e.code==='Semicolon'){if(masa?.isOpen)masa.sakaAc();else{clearInput();dial.open({title:'Şakalar',items:saka.menu()})}}else if(masa?.isOpen)masa.sakaYap(e.code==='Comma'?'tukur':'horn');else saka.yap(e.code==='Comma'?'tukur':'horn');return
 }
 if(panelUp()){if(['Escape','KeyE','Tab'].includes(e.code)&&!e.repeat){e.preventDefault();G.foot?.match.close();if(bm.isOpen)bm.close();if(masa?.isOpen)masa.close()}return}
 secret(e.code)
 if(page==='play'&&e.code==='Tab'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();if(!e.repeat){dial.close();openLoot('bag')}return}
 if(dial.active()){
  e.preventDefault();if(e.repeat)return
  if(e.code==='Escape')dial.close();else if(e.code==='KeyQ'||e.code==='Backspace')dial.back();else if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space')dial.choose()
  else if(/^(Digit|Numpad)[1-8]$/.test(e.code))dial.choose(+e.code.slice(-1)-1)
  return
 }
 if(page==='play'&&(e.code==='IntlBackslash'||e.key==='<'||e.key==='>')){e.preventDefault();if(!e.repeat)osur.basla();return}
 if(page==='play'&&kanat.on&&e.code==='Space'){e.preventDefault();keys.Space=true;return}
 if(page==='play'&&bmx.on&&e.code==='Space'){e.preventDefault();if(!e.repeat)bmx.bosluk(true);return}
 if(page==='play'&&skate.on&&(/^Numpad\d$/.test(e.code)||e.code==='Space')){e.preventDefault();if(!e.repeat)skate.key(e.code);return}
 let k=e.code
 if(page==='flight'&&!e.repeat&&['Escape','Space','Enter'].includes(k)){e.preventDefault();endFlight();return}
 if(k==='Escape'&&!e.repeat){if(menuDef){closeMenu();return}if(page==='tv')closeTV();else if(page==='konsol')start();return}
 if(page==='konsol')return
 if(page==='tv'){if(e.repeat&&k==='KeyE'&&!$('videoURL').value)e.preventDefault();return}
 if(/INPUT|TEXTAREA/.test(document.activeElement?.tagName)&&(e.ctrlKey||/^Control/.test(k)))return
 if(/^Control/.test(k)){if(page==='play'&&!e.repeat){e.preventDefault();egilBas(k)}return}
 if(e.metaKey||e.altKey||e.ctrlKey&&page!=='play')return
 if(e.ctrlKey)e.preventDefault() // eğilirken tarayıcı kısayolları çalışmasın
 if(['Space','ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(k))e.preventDefault()
 if(e.repeat)return
 if(k==='F1'||k==='Slash'&&e.shiftKey){e.preventDefault();return help()}
 if(k==='KeyR'&&page!=='flight'){e.preventDefault();if(page==='play'&&GUNS[bag.heldEntry().kind]){reload();return}return team.open()}

 if(k==='KeyG'&&page!=='flight')return account.manage()
 if(k==='KeyP'){if(page==='play')setPage('pause');return}
 if(k==='KeyV')return mute()
 if(k==='F3'){e.preventDefault();streamer.toggleDev();return}
 if(k==='Backquote'&&(page==='play'||cmd.open)){e.preventDefault();cmd.toggle();if(cmd.open){unlock();const i=$('cmdInput');if(i){i.value='/';i.dispatchEvent(new Event('input'))}}else if(!coarse)lock();return}
 if(k==='KeyL'&&(page==='play'||cmd.open)){cmd.toggle();if(cmd.open)unlock();else if(!coarse)lock();return}
 if(k==='KeyI'&&(page==='play'||stats.open)){stats.toggle();if(stats.open)unlock();else if(page==='play'&&!coarse)lock();return}
 if(k==='KeyO'&&(page==='play'||photo)){photo=!photo;document.body.classList.toggle('photo',photo);notify(photo?'Fotoğraf modu':'Fotoğraf modu kapandı',1600);return}
 if(photo&&k==='Enter'){e.preventDefault();shotFlag=true;return}
 if(k==='F2'&&(page==='play'||chaos.panelOpen)){e.preventDefault();chaos.toggle();if(chaos.panelOpen)unlock();else if(page==='play'&&!coarse)lock();return}
 if(k==='Period'&&page==='play'&&!task&&!seat&&!air&&!fallT&&fight.hp&&!menuDef){if(skate.on)skate.stop(true);if(bmx.on)bmx.stop(true);knock(max(2.2,pace*1.3));startFall();chaos.event('flop',15,P);return}
 if(k==='KeyK'&&page==='play')return tv.hide()
 if(page==='flight'){if(['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8'].includes(k))excursion=9*(Number(k.slice(-1))-1);return}
 if(page!=='play'){if((k==='Enter'||k==='Space')&&document.activeElement.tagName!=='BUTTON')team.launch();return}
 if(task===7&&['KeyE','KeyW','KeyA','KeyS','KeyD','KeyZ','Space'].includes(k))return endTask(true)
 if(k==='KeyQ'&&!task){clearInput();return dial.open(rootMenu())}
 if(k==='KeyX')return xKey()
 if(blackout)return
 if(k==='KeyZ'||k==='Space'&&seat)return sit()
 if(k==='KeyJ')return roll()
 if(k==='KeyY')return passItem()
 if(k==='KeyU')return passItem(true)
 if(k==='KeyN'){if(deal)respond(false);return}
 if(/^Digit[1-5]$/.test(k)){if(!task)bag.select(+k.slice(-1)-1);return}
 if(fallT||task&&!(mobileTask()&&/^(Key[WASD]|Arrow.+|Shift.+)$/.test(k)))return
 keys[k]=true
 if(k==='KeyT'&&!garden)editArt()
 if(garden&&G.ready&&page==='play'){if(k==='KeyT'){G.torchOn=!G.torchOn;G.torchUser=true;bank.play('ui_switch_002',{vol:.5})}if(k==='KeyM')G.map?.toggle()}
 if(k==='KeyF')switchLamp()
 if(k==='KeyE'){e.preventDefault();eDown()}
 if(k==='Space')queued=Math.min(3,queued+1)
 if(k==='KeyC')swapCamera()
 if(k==='KeyH'&&!(garden&&G.foot?.press(P,bag.heldEntry().kind)))strike()
}
onkeyup=e=>{if(e.code==='IntlBackslash'||e.key==='<'||e.key==='>')osur?.birak();if(/^Control/.test(e.code))egilBirak(e.code);keys[e.code]=false;if(raid?.key(e,false)||pvp?.key(e,false)||sak?.key(e,false)||dol?.key(e,false))return;if(e.code==='KeyH'&&charging)chargeRelease();if(e.code==='KeyH')G.foot?.release(P);if(['Space','Enter'].includes(e.code))skill.release();skate.keyup(e.code);if(e.code==='Space')bmx.bosluk(false);if(e.code==='KeyQ'&&page==='play'&&dial.active())dial.release();if(e.code==='KeyE')eUp()}
onblur=()=>{osur?.birak();clearInput();if(page==='play'&&!dialog.open&&!panelUp())setPage('pause')}
function look(dx,dy,scale){
 if(!Number.isFinite(dx+dy))return
 if((task||seat)&&Math.hypot(dx,dy)>2)taskOrbit=true
 if(adsK)scale/=1+(adsZ-1)*adsK
 yaw-=clamp(dx,-320,320)*scale;pitch=clamp(pitch+clamp(dy,-260,260)*scale,-1.18,view||first?1.43:1.09);lastMove=performance.now()
}
document.addEventListener('mousemove',e=>{
 if(page!=='play'||menuDef||dialog.open||touched||panelUp())return
 if(dial.active())return dial.move(e.movementX,e.movementY)
 if(mini.active)return
 if(skate.S.grind)return skate.tilt(e.movementX)
 if((locked||freeLook)&&performance.now()>=lockedAfter&&skill.type!=='aim')look(e.movementX,e.movementY,.00245)
})
// Sağ tık: basılı tutunca nişan (yakınlaştırır); sopa, kılıç gibi yakın dövüş eşyasında savunma. Menü açmaz.
let rmbOn=false
const holdKind=()=>{const e=bag.heldEntry();return page!=='play'||task||!fight.hp||fallT||seat||skate.on||bmx.on||kanat.on||view?'':e.type==='melee'?'guard':'aim'}
function rmbDown(){if(sak?.on)return page==='play'&&sak.sag();if(ozel?.sag())return;if(bmx.on&&page==='play')return bmx.tik(1,true);if(skate.on&&page==='play')return skate.tik(1,true,...yonTus());if(bm.on&&page==='play'){rmbOn=true;bm.aux();return}if(garden&&page==='play'&&!seat&&!task&&G.foot?.aux(P,bag.heldEntry().kind))return;if(bag.heldEntry().type==='bomba'&&page==='play'&&bombaCtx.izin(1)&&bomba.sag(bag.heldEntry().kind))return;rmbOn=true;const k=holdKind();if(k==='guard')guardOn();else if(k==='aim')setAim(true)}
function rmbUp(){bmx.tik(1,false);if(skate.on)skate.tik(1,false);rmbOn=false;setAim(false);guardOff()}
// E: dokun → doğrudan yap, basılı tut → seçenekler (yakında bir şey yoksa yakındakiler listesi)
var eT=0,eC=null,eDial=false
function eDown(){
 if(menuDef){closeMenu();return}
 if(garden&&G.foot?.match?.on&&G.foot.match.live&&G.foot.match.call())return
 const c=target||best;if(c&&(c.menu||(()=>{const o=optionsFor(c);return o.length===1&&!o[0].items})())){c.act();return}
 eT=performance.now();eC=c
}
function eTick(){if(eT&&performance.now()-eT>300){const c=eC;eT=0;eC=null;if(page!=='play'||menuDef||dial.active())return;if(interact(c))eDial=true}}
function eUp(){if(eDial){eDial=false;if(dial.active())dial.release();return}if(!eT)return;const c=eC;eT=0;eC=null;if(page==='play'&&!menuDef&&!dial.active()&&c)c.act()}
const uiBusy=()=>page!=='play'||panelUp()||dialog.open||account.modal()||team.isOpen()||!$('helpCard').hidden
document.addEventListener('contextmenu',e=>{if(page==='play'||loot.open)e.preventDefault()},true)
document.addEventListener('mousedown',e=>{
 if(uiBusy()||e.target.closest?.('button, a, input, dialog, #menuCard, #belt, #loot, #settingsPanel, #cmd'))return
 if(dial.active()){if(document.pointerLockElement){e.preventDefault();e.stopPropagation();if(e.button===0){if(!dial.choose())dial.close()}else if(e.button===2)dial.back()}return}
 if(e.button===2&&!menuDef&&!skill.active&&!mini.active){e.preventDefault();rmbDown()}
 // sağ tuş basılıyken sol tuş için tarayıcı pointerdown üretmez; yalnız mousedown gelir
 else if(e.button===0&&e.buttons&2&&page==='play'&&!menuDef&&!mini.active&&(!task||mobileTask())&&(locked||freeLook)){mouseHeld=true;if(skill.active)skill.press();else primary()}
},true)
addEventListener('mouseup',e=>{if(e.button===2)rmbUp()})
card.oncontextmenu=e=>e.preventDefault()
$('belt').oncontextmenu=e=>{
 e.preventDefault()
 const cell=e.target.closest('.cell')
 if(cell&&!task&&!menuDef)openLoot('bag',+cell.dataset.slot)
}
let mouseHeld=false,vurP=null
addEventListener('pointerup',e=>{if(vurP===null&&(e.button===0||!e.buttons)){mouseHeld=false;bmx.tik(0,false)}})
addEventListener('mouseup',e=>{if(e.button===0){mouseHeld=false;bmx.tik(0,false);G.foot?.release(P)}})
canvas.onpointerdown=e=>{if(e.button===0&&e.pointerType==='mouse')mouseHeld=true;
 if(page==='play'&&skill.active){if(e.button===0)skill.press();return}
 if(menuDef){if(e.button!==2)closeMenu();return}
 if(page!=='play')return
 if(masa?.isOpen)return // masada fare serbest kalır: tıklama taşa, sürükleme masaya
 if(dol?.on){if(e.pointerType!=='mouse'){touched=true;canvas.setPointerCapture(e.pointerId);drag=e}else if(e.button!==2){if(e.button===0&&(locked||freeLook))dol.korna();lock()}return}
 if(sak?.on){if(e.pointerType!=='mouse'){touched=true;canvas.setPointerCapture(e.pointerId);drag=e}else if(e.button!==2){if(locked||freeLook)sak.click(e);lock()}return}
 if(pvp?.click())return e.button!==2&&lock()
 if(dial.active()||task&&!mobileTask())return
 if(e.pointerType==='mouse'){if(e.button===0&&(locked||freeLook))primary();if(e.button!==2)lock();return}
 touched=true;canvas.setPointerCapture(e.pointerId);drag=e
}
canvas.onpointermove=e=>{if(drag&&drag.pointerId===e.pointerId){look(e.clientX-drag.clientX,e.clientY-drag.clientY,.005);drag=e}}
canvas.onlostpointercapture=()=>drag=null
canvas.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false}) // Ctrl basılıyken tekerlek sayfayı büyütmesin
canvas.onwheel=e=>{if(dial.active())return dial.turn(e.deltaY);if(ozel?.tekerlek(e.deltaY))return;if(page==='play'&&!e.shiftKey)zoom=clamp(zoom+e.deltaY*.003,1.66,5.8)}
const pad=$('pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);stick(e)}
function stick(e){
 let b=pad.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,y=e.clientY-b.y-b.height/2,d=max(b.width*.33,Math.hypot(x,y))
 joy=[x/d,-y/d];pad.firstElementChild.style.transform='translate('+joy[0]*32+'px,'+(-joy[1]*32)+'px)'
}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))stick(e)}
pad.onlostpointercapture=()=>{joy=[0,0];pad.firstElementChild.style.transform=''}
$('jump').onpointerdown=e=>{e.preventDefault();if(dalis?.on){dalis.tap();return}if(seat)sit();else if(!task)queued=Math.min(3,queued+1)}
$('sprint').onclick=()=>{sprinting=!sprinting;$('sprint').classList.toggle('active',sprinting)}
const follow=(a,b,dt,k)=>a+(b-a)*(1-Math.exp(-dt*k))
// Training station on the garden lawn.
const BAG=[1000+15,1000-5],punchBag=group(B,15,0,-5)
tube([15,0,-5],[15,.17,-5],.51,metal,B)
tube([0,.1,0],[0,.8,0],.085,metal,punchBag)
tube([0,.53,0],[0,1.78,0],.319,'#b54e35',punchBag)
for(const y of [.54,.74,1.57,1.72])tube([0,y,0],[0,y+.048,0],.322,ivory,punchBag)
for(const y of [1.08,1.32])bulb(0,y,.313,.069,.069,.021,ivory,punchBag)
let spring=0,bagHp=100
// kum torbası: atılan her şey ve kurşun sallar
queueMicrotask(()=>chaos.targets.push({env:'g',x:BAG[0],y:1.15,z:BAG[1],r:.36,on(b,v){spring=max(spring,min(.95,.25+v*.018));bank.play('impact_punch_medium',{vol:min(.8,.2+v*.02)});bagHp=max(0,bagHp-Math.round(2+v*.35));if(!bagHp){bagHp=100;notify('Torba devrildi  ·  Yeni tur',900)}}}))
const splash=group()
for(let i=0;i<8;i++)bulb(0,0,0,.038,.038,.084,'#49dcec',splash)
let trail=2
// Kombo: 1 sol, 2 sağ, 3 dönerek tekme. Pencere kaçarsa baştan başlar.
const comboTime=[[.44,.49,.78],[.73,.75,.93],[1.03,1.06,1.2]]
// sol tık: elinde bir şey varsa onu kullanır, boş elle bir hedefin üstündeyse etkileşim menüsü, değilse yumruk
let lastClick=0
const yonTus=()=>[(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy[0],(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+joy[1]]
function primary(){
 if(bmx.on)return bmx.tik(0,true)
 if(skate.on)return skate.tik(0,true,...yonTus())
 const t=performance.now(),dbl=t-lastClick<400;lastClick=t
 const e=bag.heldEntry()
 if(bm.on&&bm.press(air))return
 if(garden&&G.foot?.press(P,e.kind))return
 if(e.type==='bball'&&air&&dunkReady()){if(dbl)startDunk();return}
 if(e.kind==='fist'&&target&&!skate.on&&!seat&&t>comboUntil)return interact()
 strike()
}
function strike(){
 if((pvp?.frozen||sak?.frozen||dol?.on)||raid?.frozen)return
 const t=performance.now()
 if(page!=='play'||!fight.hp||seat||task||fallT||blackout||dial.active()||view||dialog.open||dunk||peeing||pukeT||bmx.on||kanat.on||garden&&G.riding)return
 if(jump.count===2&&bag.heldEntry().type==='tool')return
 if(guard.on)guardOff(.25)
 if(t<nextPunch&&bag.heldEntry().type!=='tool'){if(nextPunch-t<320)useQueued=nextPunch;return}
 if(t<nextPunch){
  if(currentGear()===chainGear&&combo<3&&chainGear!==3)punchQueue=min(3-combo,punchQueue+1)
  else if(nextPunch-t<190)punchQueue=1
  return
 }
 if(bag.heldEntry().type!=='tool'){useHeld();return}
 const k=currentGear()
 combo=k===3?1:k===chainGear&&t<comboUntil?combo%3+1:1;chainGear=k
 const dur=k===3?cooldown[3]:comboTime[k][combo-1]*(1+.25*min(1,drunk))
 wave=gesture=0;hero.rotation.y=yaw;fight.strike=t;fight.combo=combo;fight.dur=dur;fight.variant=!k&&combo===2&&Math.random()<.4?1:0
 nextPunch=t+dur*(!k&&combo!==3?920:1000)
 comboUntil=t+dur*1000+560
 impactAt=t+dur*(combo===3?620:k?420:540)
 lunge=combo===3?3.6:combo===2?2.2:1.4
 if(k===3)trail=0
 swoosh(combo)
 if(combo===3&&k!==3)account.reward(16)
 team.punch()
}
// vuruş donması başladığı anda kontrolcü (bağlıysa) ve telefon titrer
let donuk=0
function titret(v){
 const yeni=v>donuk+.02;donuk=v;if(!yeni||GS.reduceMotion||page!=='play')return
 const g=min(1,v/.06),ms=70+g*70
 for(const p of navigator.getGamepads?.()||[])p?.vibrationActuator?.playEffect?.('dual-rumble',{duration:ms,strongMagnitude:.75*g,weakMagnitude:.45*g})?.catch?.(()=>{})
 if(coarse)navigator.vibrate?.(Math.round(20+g*20))
}
function impact(){
 impactAt=0
 if(!fight.hp||page!=='play'||task||seat)return
 const x=BAG[0]-P.x,z=BAG[1]-P.z,r=Math.hypot(x,z),k=currentGear()
 const reach=[1.75,2.3,2.12,8][k]+(combo===3?.4:0)
 if(life.hitCone(P,yaw,reach,[.6,.8,1.2][combo-1])){freeze=.06;shake=max(shake,.25);crossHit()}
 if(!garden&&rivals.melee(P,yaw,reach,k===1?'bat':k===2?'hammer':combo===3||fight.variant?'kick':'fist',[1,fight.variant?1.3:1.15,1.5][combo-1]*stats.mult.meleeDmg())){shake=max(shake,.3);freeze=.06;hitGlow=.3;crossHit()}
 if(!garden&&dip.kav.yumruk(P,yaw,reach,[18,24,38][combo-1]*[1,1.5,1.5,1][k]*stats.mult.meleeDmg())){shake=max(shake,.3);freeze=.06;hitGlow=.3;bank.play('punchhit',{vol:.8})}
 if(garden&&G.wild?.melee(P,yaw,reach,[18,24,38][combo-1]*[1,1.5,1.5,1][k]*stats.mult.meleeDmg())){shake=max(shake,.3);freeze=.06;hitGlow=.3;crossHit()}
 if(pvp?.melee(P,yaw,reach-.15,[8,10,17][combo-1]*[1,1.5,1.7,.15][k],['fist','sopa','tokmak','tabanca'][k],combo===3)){shake=max(shake,.3);freeze=.05;hitGlow=.3;bank.play('punchhit',{vol:.8});if(combo===3)bank.play('impact_punch_heavy',{vol:.5})}
 if(chaos.punch(P,yaw,reach,[1,1.3,2.2][combo-1])){shake=max(shake,.2);freeze=.05;hitGlow=.3;bank.play('punchhit',{vol:.75,rate:1.08-.06*combo});if(combo===3)bank.play('impact_punch_heavy',{vol:.5})}
 const hitBag=garden&&r<reach&&(combo===3&&k!==3||-x*sin(yaw)-z*cos(yaw)>r*(k===3?.94:.48))
 if(!hitBag){shake=max(shake,combo===3?.12:.04);return}
 const power=[1,1.3,2.2][combo-1];crossHit()
 spring=.5+.25*combo;bagHp=max(0,bagHp-Math.round([16,23,34,12][k]*power))
 shake=max(shake,[.22,.3,.55][combo-1]);freeze=[.045,.05,.06][combo-1];hitGlow=.25+.12*combo;fovKick=2+combo*1.6;flash=max(flash,combo===3?.12:0)
 bank.play('punchhit',{vol:.9,rate:1.06-.07*combo});bank.play(combo===3?'impact_punch_heavy':'impact_punch_medium',{vol:.45})
 if(++bagHits===34)account.reward(512)
 notify(bagHp?'Antrenman  ·  '+bagHp+' / 100':'Hedef devrildi  ·  Yeni tur',900)
 if(!bagHp)bagHp=100
}
function thump(n){
 if(!ac||!loud||ac.state!=='running')return
 const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),src=ac.createBufferSource(),lp=ac.createBiquadFilter(),g2=ac.createGain()
 o.type='sine';o.frequency.setValueAtTime(140+n*10,t);o.frequency.exponentialRampToValueAtTime(48,t+.18)
 g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+.24)
 src.buffer=ac.noise;lp.type='lowpass';lp.frequency.value=900;g2.gain.setValueAtTime(.35,t);g2.gain.exponentialRampToValueAtTime(.001,t+.12)
 o.connect(g).connect(ac.destination);src.connect(lp).connect(g2).connect(ac.destination)
 o.start(t);o.stop(t+.26);src.start(t,Math.random());src.stop(t+.14)
}
function swoosh(n){
 if(bank.play('swing',{vol:.28+.09*n,rate:1.35-.12*n}))return
 if(!ac||!loud||ac.state!=='running')return
 const t=ac.currentTime,src=ac.createBufferSource(),band=ac.createBiquadFilter(),g=ac.createGain(),len=.16+.06*n
 src.buffer=ac.noise;band.type='bandpass';band.Q.value=1.4
 band.frequency.setValueAtTime(500,t);band.frequency.exponentialRampToValueAtTime(2600+n*400,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.12+.04*n,t+len*.6);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 src.connect(band).connect(g).connect(ac.destination);src.start(t,Math.random()*2);src.stop(t+len+.02)
}
// dokunmatikte Vur sol tuşun, Nişan sağ tuşun yerini tutar (v71): basılı tutunca şut, fırlatma ve otomatik ateş çalışır
{const b=$('punch'),a=$('nisanBtn'),birakV=e=>{if(e.pointerId!==vurP)return;vurP=null;b.classList.remove('active');mouseHeld=false;bmx.tik(0,false);G.foot?.release(P)}
 b.onpointerdown=e=>{e.preventDefault();if(vurP!==null||page!=='play'||menuDef)return;b.setPointerCapture?.(e.pointerId);vurP=e.pointerId;b.classList.add('active')
  if(sak?.on)return sak.click(e);if(dol?.on)return dol.korna();if(pvp?.click())return;if(dial.active()||task&&!mobileTask())return;mouseHeld=true;primary()}
 b.onpointerup=b.onpointercancel=birakV
 // kısa dokunuş nişanı açık bırakır, basılı tutunca bırakınca kapanır
 let t0=0;a.onpointerdown=e=>{e.preventDefault();if(page!=='play'||menuDef)return;a.setPointerCapture?.(e.pointerId);if(rmbOn){t0=-1;rmbUp()}else{t0=performance.now();rmbDown()}a.classList.toggle('active',rmbOn)}
 a.onpointerup=a.onpointercancel=()=>{if(t0>=0&&(bmx.on||skate.on||performance.now()-t0>260||!rmbOn))rmbUp();a.classList.toggle('active',rmbOn)}
 for(const q of [a,b])q.oncontextmenu=e=>e.preventDefault()}
{const b=$('osurBtn');b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);osur.basla()};b.onpointerup=b.onpointercancel=()=>osur.birak();b.oncontextmenu=e=>e.preventDefault()}
const free=(x,z)=>gmState.ghost?garden?x>548&&x<1258&&abs(z-1000)<244:abs(x)<70&&abs(z)<70:ok(x,z,true)&&!(lifeRef&&!garden&&lifeRef.blocked(x,z))&&(!sak?.on||sak.yer(x,z))
let lifeRef=null,rivalsRef=null,statsRef=null,sfxWarm=false
const getAC=()=>loud&&ac&&ac.state==='running'?ac:null
const bank=soundBank(getAC);window.__bank=bank
// ── v6 kaos motoru ve atari köşesi
const scores=makeScores({name:()=>account.profile().name,notify:(t,ms)=>notify(t,ms),bank})
const inBuilding=(x,z)=>x>-9.6&&x<9.5&&z>-.45&&z<24.6
// evin içi eşyalar için (v71). dolu: altı y yüksekliğinde duran r yarıçaplı cisim (x,z) noktasına sığmıyor. y: altındaki yüzey
const masaUst=(x,z,p)=>hit(furnObj,x,z,p)||Math.hypot(x-cx,z-cz)<=1.23+p
const evTop={dolu(x,z,r,y){
 const e=.32-min(r,.32);if(hit(walls,x,z,r))return true
 if(x>=8.64)return !ok(x,z)
 if(slide<.76&&z<.36-e&&z>-.36+e)return true
 if(z<0)return false
 if(abs(x)>=8.67+e||z>=23.55+e||!(z<8||x>1.25-e||z>=12.6-e&&x> -2.5-e||x> -1.49-e&&z>9.13-e))return true
 if(abs(x-1.25)<.05+r&&abs(z-14.8)<.9&&wcSlide<.9||wcSlide>.88&&x>-.74&&x<1.41&&abs(z-13.965)<.03+r)return true
 return masaUst(x,z,r)&&katMax(x,z,max(.05,r*.7))>y+.05},
 y:(x,z,ust)=>z>0&&masaUst(x,z,.02)?katMax(x,z,.05,ust):0}
const chaos=makeChaos({scene,cam,ev:evTop,free:(x,z)=>ok(x,z),inBuilding,notify,icon,audio:()=>loud&&ac&&ac.state==='running'?ac:null,reward:n=>{try{account.coins(n)?.catch?.(()=>{})}catch{}},getMode:()=>mode,getWeather:()=>weather,sfx:bank,mods:{chaos:()=>statsRef?statsRef.mult.chaos():1,combo:()=>statsRef?statsRef.mult.combo():1,confetti:()=>statsRef?statsRef.mult.confetti():1,bigFw:()=>statsRef?statsRef.mult.bigFw():1,mvp:()=>statsRef?statsRef.mult.mvp():1},onEvent:(k,pts)=>{statsRef?.onEvent(k,k==='dart'?pts/2:0);if(pts)scores.stat('chaos',Math.round(pts));if(k==='ko')scores.stat('ko');if(k==='monsterBeat')scores.stat('ko');if(k==='firework'||k==='indoorBoom'||k==='explode'){lifeRef?.scare();rivalsRef?.scare()}}})
window.__tone=o=>chaos.tone(o)
const arcade=makeArcade({bank,ballModel:g=>heldModel('basketbol',g),score:(g,v,t)=>scores.submit(g,v,t),who:()=>scores.me(),env:o=>addEnv(o),mods:{wobble:()=>statsRef?statsRef.mult.wobble():1,drunkAim:()=>statsRef?statsRef.mult.drunkAim():1,basketZone:()=>statsRef?statsRef.mult.basketZone():1,basketSide:()=>statsRef?statsRef.mult.basketSide():1,three:()=>statsRef?statsRef.mult.three():false},chaos,skill,notify,icon,reward:n=>{try{account.coins(n)?.catch?.(()=>{})}catch{}},getDrunk:()=>drunk,getHigh:()=>high,getP:()=>P,face:(x,z)=>{yaw=Math.atan2(-(x-P.x),-(z-P.z));hero.rotation.y=yaw}})
// savrulan top: konduğu yerde uzaklık yazar
chaos.hooks.batTick=dt=>{for(const b of chaos.bodies){const q=b.batted;if(!q)continue;q.t+=dt;if(q.t>.25&&(b.airborne===0||q.t>6)){const d=Math.hypot(b.pos.x-q.x,b.pos.z-q.z);b.batted=null;if(d>4){chaos.floatText(d.toFixed(1).replace('.',',')+' m',b.pos.x,b.pos.y+1,b.pos.z,d>22);if(d>22){chaos.event('homerun',80,b.pos);bank.play('crowd',{vol:.4})}if(d>(GS.bat||0)+.5&&d>10){GS.bat=Math.round(d*10)/10;saveGS();notify('En uzun vuruş: '+GS.bat.toString().replace('.',',')+' m',1600)}}}}}
const bowlPuan=(n,strike)=>{if(n)scores.submit('strike',strike?20:n);if(strike)scores.stat('strike')}
const boards=makeBoards({scene,scores})
// skorlar odada anında: her oyuncu kendi satırını yollar, yeni gelenle karşılıklı değişilir (misafirler de görünsün)
{const verildi=new Set(),yolla=to=>{if(net.odada)net.send('skor',scores.satirim(),to)};let t=0
 scores.kendi=()=>{if(net.odada&&!t)t=setTimeout(()=>{t=0;yolla()},250)}
 net.on('_katildi',pid=>{verildi.add(pid);yolla(pid)});net.on('_left',pid=>verildi.delete(pid));net.on('_closed',()=>verildi.clear())
 net.on('skor',(d,from)=>{if(from===net.pid)return;const p=net.room()?.players.get(from);if(!p||p.bot)return;scores.odadan(p.name,d);if(!verildi.has(from)){verildi.add(from);yolla(from)}})}
const wfx=weatherFx({scene,renderer:r,chaos,audio:getAC,sfx:bank,onThunder:()=>lifeRef?.scare()})
const stats=statsRef=makeStats({notify,bank,icon,fx:l=>{for(let i=0;i<60;i++){const a=i/60*6.283;chaos.sparks.emit(P.x+Math.cos(a)*.7,.2+i%3*.4,P.z+Math.sin(a)*.7,0,1.6+Math.random(),0,{color:'#ffd23f',s:.06,life:1.2,g:-.2,d:.8})}}})
function applySettings(S,k){
 applyBody(S)
 if(k==='*'||k==='preset'||k==='res')resize()
 if(k==='*'||k==='preset')fx.ornek(S.preset==='dusuk'?0:S.preset==='orta'?2:4)
 if(k==='preset'&&G)setTimeout(()=>{gQ=gTop();G.setQuality(gQ)})
 if(k==='*'||k==='preset'||k==='shadows'||k==='shadowRes'){r.shadowMap.enabled=S.shadows;sun.castShadow=S.shadows;if(sun.shadow.mapSize.x!==S.shadowRes){sun.shadow.mapSize.set(S.shadowRes,S.shadowRes);sun.shadow.map?.dispose();sun.shadow.map=null}scene.traverse(o=>{if(o.material&&!Array.isArray(o.material))o.material.needsUpdate=true})}
 if(k==='master'&&ac?.master)ac.master.gain.setTargetAtTime(S.master,ac.currentTime,.05)
 if(k==='fps'||k==='*'){const on=streamer.toggleDev();if(on!==S.fps)streamer.toggleDev()}
 if(/^x|shoulder|skateHelp/.test(k)||k==='*'){crossDraw();if(skate.on)$('skateKeys').classList.toggle('on',S.skateHelp!==false&&!dokunmatik)}
 if(k==='ui'||k==='sfx')bank.play('ui_click_002',{vol:.5})
}
const settingsUI=makeSettings({icon,onApply:applySettings})
{// ana menü ve duraklatma menüsü: Ayarlar düğmesi, logo, alt ipuçları
 const mk=(id,label,ic)=>{const b=document.createElement('button');b.id=id;b.innerHTML=icon(ic)+'<span>'+label+'</span>';return b}
 const open=()=>{settingsUI.toggle(true);unlock()}
 const actions=document.querySelector('main .actions'),tour=document.querySelector('main .tourAction')
 const set1=mk('settingsBtn','Ayarlar','settings');set1.onclick=open;(tour||actions)?.append(set1)
 const logo=document.createElement('div');logo.className='logoArt';logo.setAttribute('role','img');logo.setAttribute('aria-label','Gönenciyiz');document.querySelector('main')?.prepend(logo)
 const hints=document.createElement('div');hints.className='menuHints';hints.innerHTML='<span><kbd>↵</kbd> Seç</span><span><kbd>ESC</kbd> Çıkış</span>';document.querySelector('main')?.append(hints)
 const loc=document.createElement('div');loc.className='menuLoc';loc.innerHTML=icon('map-pin')+'<span>Kartal &nbsp;/&nbsp; 34. Kat</span>';document.body.append(loc)
 const pp=document.getElementById('pausePanel'),ph=document.getElementById('pauseHelp');const set2=mk('pauseSettings','Ayarlar','settings');set2.onclick=open;if(ph)ph.before(set2);else pp?.append(set2)
 if(GS.fps)setTimeout(()=>streamer.toggleDev(),1500)
 loc.remove()
 {const v=document.createElement('div');v.id='verTag';v.textContent='v73';document.body.append(v)}
 const IC={continueGame:'gamepad-2',pauseBag:'backpack',pauseCrew:'users',pauseHelp:'keyboard',pauseAudio:'volume-2',pauseGM:'crown'}
 for(const [id,ic] of Object.entries(IC)){const b=document.getElementById(id);if(!b)continue;b.querySelectorAll('kbd').forEach(k=>k.remove());const t=[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();[...b.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());b.insertAdjacentHTML('afterbegin',icon(ic)+'<span>'+t+'</span>')}
 const tourBtn=document.createElement('button');tourBtn.id='pauseTour';tourBtn.innerHTML='<span class="ptIc">'+icon('sunset')+'</span><span><small>KARTAL SAHİLİ</small><b>Sahil turu</b></span>'+icon('arrow-up-from-line');tourBtn.onclick=()=>{if(garden)return;setPage('play');fly()};document.body.append(tourBtn)
 fx.ornek(GS.preset==='dusuk'?0:GS.preset==='orta'?2:4);r.shadowMap.enabled=GS.shadows;sun.castShadow=GS.shadows;if(GS.shadowRes!==4096)sun.shadow.mapSize.set(GS.shadowRes,GS.shadowRes)
}
// ── v11 karakter: KayKit gövdesi + 139 animasyon
let avatarV2=null,kitClips={}
loadLibrary().then(c=>kitClips=c)
let bodyJob=0
const heldModel=(kind,g,skin)=>{const q=itemModel({group,tube,bulb,box,mesh},kind,g);const id=skin??GS.skins?.[kind];if(id&&g)paint(kind,g,id);return q}
const saveGS=()=>{try{localStorage.setItem('gonenciyiz.settings',JSON.stringify(GS))}catch{}}
GS.look2=modern(GS.look2||{body:'Male'})
// maç forması: gardıroptaki görünüme dokunmaz, maç bitince geri döner
var kitLook=null
function kit(c){const a=JSON.stringify(c||null);if(a===JSON.stringify(kitLook||null))return;kitLook=c||null;useBody().catch(e=>console.warn('avatar',e))}
async function useBody(body){
 const my=++bodyJob
 if(body&&GS.look2.body!==body)GS.look2={...GS.look2,body}
 const look=structuredClone(GS.look2);saveGS();if(kitLook){const {forma='futbol',...renk}=kitLook;Object.assign(look,{top:forma,bottom:'basket_sort',outer:'',colors:{...(look.colors||{}),...renk}})}
 const av=await makeAvatar(new T.Group(),look,{holdModel:heldModel})
 if(my!==bodyJob){av.dispose();return}
 const old=avatarV2;if(old)old.dispose();else for(const c of [...hero.children])if(c!==skate.board&&c.name!=='Bmx'&&c.name!=='SplatLayer')c.removeFromParent()
 hero.add(av.root);avatarV2=av;playerMotion=GONENCIYIZ_CANLI.sar(av.animate)
 try{const pr=account.profile();if(pr?.appearance){pr.appearance.v2=look;if(page==='play')team.identity?.(pr);if(team.active())team.dress({...pr.appearance,v2:look})}}catch{} // odadakiler yeni kıyafeti ve maç formasını görür
}
let lookJob=0
function setLook(L){GS.look2=structuredClone(L);saveGS();clearTimeout(lookJob);lookJob=setTimeout(()=>{lookJob=0;useBody().catch(e=>console.warn('avatar',e))},90)}
window.__av=()=>avatarV2;window.__useBody=l=>{GS.look2=modern({...GS.look2,...l});return useBody()}
let customClip=null
// Envanter, gardırop, skorlar, ödüller: tek tam ekran oyuncu ekranı
const loot=makeLoot({skin:k=>GS.skins?.[k]||'',setSkin(k,id){GS.skins={...(GS.skins||{}),[k]:id};saveGS();avatarV2?.rehold?.();if(team.active())team.dress({...account.profile().appearance})},r,bag,kinds,icon,bank,scores,itemModel:heldModel,notify:(t,ms)=>notify(t,ms),speed:k=>chaos.throwSpeed(k),
 snap(){fx.render(scene,cam,{drunk:0,high:0,hit:0,time:time.value,wet:0,frost:0,bars:0,sun:sunWorld,sunPower:0,night:mode===2?1:0,fade:0,exposure:1,bloom:.3,grain:0,vignette:0,ca:0});return r.domElement},
 look:()=>GS.look2,setLook(L){GS.look2=structuredClone(L);lookDirty=true},commitLook(){if(lookDirty){lookDirty=false;setLook(GS.look2)}},
 name:()=>account.profile().name,rename:n=>account.rename(n),coins:()=>account.balance(),nearby:()=>team.nearby(),inRoom:()=>team.active(),
 itemAction:(a,pid)=>itemAction(a,pid),goals:()=>account.goalList(),badges:()=>BADGES.map(b=>({name:b[1],tip:b[2],icon:b[3],on:!!chaos.store.badges[b[0]]})),
 pause(){clearInput();setAim(false);guardOff();unlock();if(charging){charging=false;chargeEl.hidden=true}},resume(){force=true;if(fromMenu){fromMenu=false;return}if(page==='play'&&!coarse)lock()}})
let lookDirty=false
function openLoot(tab,slot){if(loot.open||deal)return;if(task&&!mobileTask())return;if(menuDef)closeMenu();loot.show(tab,slot)}
{const m0=account.modal;account.modal=()=>m0()||loot.open;account.inventory=slot=>openLoot('bag',slot)}
useBody(GS.look2.body).catch(e=>console.warn('avatar',e))
document.getElementById('customize')?.addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault();openLoot('wear')},true)
const cmd=makeConsole({icon,bodies:BODIES,getClips:()=>kitClips,run:(c,arg)=>{
 const a=(arg||'').toLowerCase()
 if(c==='anim'){customClip={clip:arg,t:0};if(page==='play'&&!coarse)setTimeout(lock,0);return ''}
 if(c==='temizle'){mud.clear();return 'Ortalık temiz.'}
 if(c==='karakter'&&!a){cmd.toggle(false);openLoot('wear');return ''}
 if(c==='skor'){cmd.toggle(false);openLoot('score');return ''}
 if(c==='kiyafet'||c==='kıyafet'){const o=LOOKS.find(([id,tr])=>id===a||tr.toLowerCase()===a);if(!o)return 'Kombinler: '+LOOKS.map(x=>x[1]).join(', ');wearLook(o[2]);return o[1]+' giyildi.'}
 if(c==='sac'||c==='saç'){const o=HAIRS.find(([id,tr])=>id.toLowerCase()===a||tr.toLowerCase()===a);if(!o)return 'Saçlar: '+HAIRS.map(x=>x[1]).join(', ');setLook({...GS.look2,hair:o[0]});return 'Saç: '+o[1]}
 if(c==='karakter'){const b=BODIES.find(([id,tr])=>id.toLowerCase()===a||tr.toLowerCase()===a||id===arg);if(!b)return 'Karakterler: '+BODIES.map(x=>x[1]).join(', ');useBody(b[0]);return b[1]+' seçildi.'}
 if(c==='hava'){const w={'açık':0,acik:0,'yağmur':1,yagmur:1,sis:2,kar:3,'fırtına':4,firtina:4}[a];if(w==null)return 'açık · yağmur · sis · kar · fırtına';account.world({weather:w,oh:false});return 'Hava: '+a}
 if(c==='döngü'||c==='dongu'){const on=!/kapa|dur/.test(a);account.world({auto:on,oh:on,hs:gun.h,o:offsetFor(gun.h,gunNow())});return on?'Gün döngüsü açık.':'Saat durdu.'}
 if(c==='saat'){const m={'günbatımı':0,gunbatimi:0,'gün batımı':0,'gündüz':1,gunduz:1,gece:2}[a],q=/^(\d{1,2})(?::(\d\d))?$/.exec(a),h=q?(+q[1]+(+q[2]||0)/60)%24:m!=null?[19,13,0][m]:null;if(h==null)return 'günbatımı · gündüz · gece · 14:30';account.world({sky:h>=20.4||h<5.2?2:h<7.4||h>=17.6?0:1,hs:h,o:offsetFor(h,gunNow())});return 'Saat: '+clockText(h)}
 if(c==='ver'){const k=Object.keys(kinds).find(k=>k===a||kinds[k].name.toLowerCase()===a);if(!k)return 'Eşya bulunamadı';bag.add(k,true);return kinds[k].name+' verildi.'}
 if(c==='teras'){chaos.reset();return 'Teras toparlandı.'}
 if(c==='yardım'||c==='yardim')return 'Animasyon adını yaz (ör. Dance, Sitting, Zombie) · /karakter [erkek|kadın] · /kıyafet <sokak|rahat|kolej|rock|ofis|basket|kış|yaz|ev hali> · /saç <ad> · /hava <tür> · /saat <vakit> · /ver <eşya> · /teras'
 return 'Bilinmeyen komut. /yardım'
}})
const rivals=rivalsRef=makeRivals({scene,buildActor,removeActor,chaos,bank,notify,getP:()=>P,free:(x,z)=>ok(x,z),swatches,hurtPlayer,count:0,mods:{heavyHand:()=>stats.perk('kavga',5),calm:()=>stats.perk('kavga',20)}})
let swingN=0,lastSwing=0,rollT=0 // rollT: yalnız kanattan yuvarlanarak iniş
// ── v35 eğilme: Ctrl basılı tutulunca, kısa basışta kilitlenir. Boşluk ve Shift kilidi açar
let egilKilit=false,egilT=0,egilOnce=false,egK=0
const egilTus=()=>!!(keys.ControlLeft||keys.ControlRight)
function egilBas(k){egilOnce=egilKilit;egilKilit=false;egilT=performance.now();keys[k]=true}
function egilBirak(k){if(keys[k]&&page==='play'&&performance.now()-egilT<250)egilKilit=!egilOnce}
function egilStep(kos){
 if(queued>0||kos||!fight.hp||fallT)egilKilit=false
 const e=(egilTus()||egilKilit)&&!air&&!swim&&!fallT&&!!fight.hp&&!guard.on&&!dunk&&!(climbT>0)&&!(rollT>0)
 if(!!e!==!!fight.egil){fight.egil=e?1:0;bank.play('rpg_cloth1',{vol:.16,rate:1.3})}
}
// araçta, oturunca, suda ve havada eğik durulmaz
function egilSil(){if(!fight.egil&&!egilKilit)return;const b=skate.on||bmx.on||kanat.on||G.riding||seat||task||swim||dalis?.on||masa?.seated;if(b)egilKilit=false;if(b||air||!fight.hp||fallT)fight.egil=0}
// Ctrl+W’yi tarayıcı sekmeyi kapatmak için kullanır ve sayfa bunu engelleyemez: hiç değilse sorsun
addEventListener('beforeunload',e=>{if(page==='play'&&(egilTus()||performance.now()-egilT<1500)){e.preventDefault();e.returnValue=''}})
// basketbol: basılı tut → güç dolar, bırak → at. Hafif nişan yardımı yalnız potaya bakarken.
const chargeEl=document.createElement('div');chargeEl.id='chargeBar';chargeEl.innerHTML='<i></i><span>Güç</span>';chargeEl.hidden=true;document.body.append(chargeEl)
let shotPlan=null
function chargeStart(){if(bag.heldEntry()?.type!=='bball'||charging||dunk)return false;charging=true;charge=chargeT=0;chargeEl.hidden=false;return true}
// Nişangâh pota çevresindeyse atış çembere ya da panyaya göre çözülür. Doğru güç uzaklıkla artar ve gösterilmez; atıştan sonra yalnız kısa/uzun bilgisi verilir.
function planShot(){
 const f=yaw,from=new T.Vector3(P.x-sin(f)*.3+cos(f)*.08,P.y+2.08,P.z-cos(f)*.3-sin(f)*.08),H=arcade.hoop;cam.getWorldDirection(aimDir)
 if(H){const c=H.rimC,v=cv1.set(c.x,c.y+.25,c.z).sub(cam.position),far=v.length(),ang=Math.acos(clamp(v.dot(aimDir)/far,-1,1)),d=Math.hypot(c.x-from.x,c.z-from.z)
  if(far<13&&ang<.24&&d>.5){
   const hx=Math.atan2(c.x-cam.position.x,c.z-cam.position.z)-Math.atan2(aimDir.x,aimDir.z),off_=Math.atan2(sin(hx),cos(hx))
   // nişangâh panyanın karesindeyse panyaya, değilse çemberin ortasına
   let to=new T.Vector3(c.x,c.y,c.z),bank_=false;const t=(H.board.z-cam.position.z)/aimDir.z
   if(t>0){const bx=cam.position.x+aimDir.x*t,by=cam.position.y+aimDir.y*t;if(abs(bx-H.board.x)<H.board.w*.62&&by>c.y+.16&&by<H.board.y+H.board.h){bank_=true;const side=(from.x-c.x)*.12;to.set(c.x+clamp(side,-.22,.22),c.y+.34,H.board.z+H.s*.12)}}
   const D=Math.hypot(to.x-from.x,to.z-from.z),h=to.y-from.y,th=max(bank_?.82:.9,Math.atan2(h,D)+.42),den=2*cos(th)**2*(D*Math.tan(th)-h),sp=Math.sqrt(17.5*D*D/max(.05,den)),vel=new T.Vector3((to.x-from.x)/D*cos(th)*sp,sin(th)*sp+chaos.BIAS,(to.z-from.z)/D*cos(th)*sp)
   return {from,vel,ideal:clamp(.30+.072*d,.36,.93),win:.021*stats.mult.basketZone(),bank:bank_,side:abs(off_)<.035?0:off_-Math.sign(off_)*.035}}}
 return {from,free:true}
}
function chargeRelease(){
 if(!charging)return;charging=false;chargeEl.hidden=true
 const p=clamp(charge,.1,1),S=planShot();hero.rotation.y=yaw;let v
 if(S.free)v=chaos.solve(S.from,aimPoint(S.from),7+p*15)
 else{
  // güç hatası + koşarken savrulma + nişanı potadan kaydırma: üçü de topu çemberden uzaklaştırır
  S.win*=1-.55*(bm.on?bm.cover():0);const e=p-S.ideal,off=abs(e)<S.win?0:e-Math.sign(e)*S.win,run=max(0,pace-.6)*.012,rot=(q,a)=>{const x=q.x;q.x=x*cos(a)+q.z*sin(a);q.z=q.z*cos(a)-x*sin(a)}
  v=S.vel.clone().multiplyScalar(1+off*.85+(Math.random()-.5)*run);rot(v,(Math.random()-.5)*((off?.04+abs(off)*.16:.008)*stats.mult.basketSide()+run*2)-S.side*.8)
  const t=!off&&!S.side?'Temiz bırakış':S.side&&abs(S.side)>.04?(S.side>0?'Sağa kaçtı':'Sola kaçtı'):off<-.02?'Kısa':off>.02?'Uzun':'';if(t)chaos.floatText(t,P.x,P.y+2.3,P.z);if(t==='Temiz bırakış')bank.play('ui_select_003',{vol:.3})}
 v.x+=(Math.random()-.5)*drunk*1.2;v.z+=(Math.random()-.5)*drunk*1.2
 if(!bm.shoot(S.from,v)){arcade.freeShot(S.from,v,P);GONENCIYIZ_ORTAK.sut(S.from,v);bag.consume()}bank.play('swing2',{vol:.35});chaos.event('shot',0);scores.stat('throw')
 shotRel=.75;fight.swing=0;nextPunch=performance.now()+450
}
// ── smaç: potanın önünde çift zıpla, havada çift tıkla
let dunk=null
const dunkReady=()=>{const H=arcade.hoop;if(!H||dunk)return false;const d=Math.hypot(P.x-H.rimC.x,P.z-H.rimC.z-H.s*.5);return d<3.1&&(P.z-H.rimC.z)*H.s>-.35}
// çeşit: ad, yaklaşma süresi, asılı kalma süresi, ek yükseklik. W tomahawk, S ters, A/D tam dönüş, Shift değirmen, Boşluk geri takla; tuş yoksa sırayla karışık
const DUNKS=[['Tek el',.42,.88,0],['Değirmen',.62,.45,.14],['Çift el',.46,1.05,.04],['360',.62,.55,.12],['Tomahawk',.52,.6,.08],['Bacak arası',.66,.5,.16],['Ters smaç',.56,.7,.08],['Taklalı smaç',.68,.6,.22]]
let dunkBag=[]
function dunkKind(){
 if(jump.flip)return 7;if(keys.ShiftLeft||keys.ShiftRight)return 1;if(keys.KeyS)return 6;if(keys.KeyA||keys.KeyD)return 3;if(keys.KeyW&&Math.random()<.34)return 4
 if(!dunkBag.length){dunkBag=DUNKS.map((_,i)=>i).sort(()=>Math.random()-.5)}return dunkBag.pop()
}
function startDunk(kind=dunkKind()){
 const c=arcade.hoop.rimC,D=DUNKS[kind];dunk={t:0,kind,T0:D[1],hang:D[2],up:D[3],dir:keys.KeyD?-1:1,x:P.x,y:P.y,z:P.z,yaw:hero.rotation.y,slam:false,rim:{x:c.x,y:c.y,z:c.z},grip:{x:c.x,y:c.y,z:c.z+arcade.hoop.s*arcade.hoop.R},s:arcade.hoop.s,g0:gndAt(c.x,c.z+arcade.hoop.s*.6)};jump.reset();air=true;charging=false;chargeEl.hidden=true;bank.play('swing2',{vol:.5});fovKick=5
}
function dunkStep(dt){
 const d=dunk,c=d.rim,T0=d.T0,rev=d.kind===6,sx=c.x,S=d.s,sz=c.z+S*(rev?.34:.40),sy=.80+d.g0;d.t+=dt
 const e=x=>x*x*(3-2*x),k=e(clamp(d.t/T0,0,1)),want=(rev?0:pi)+(S>0?pi:0),tw=Math.atan2(sin(want-d.yaw),cos(want-d.yaw))+(d.kind===3?2*pi*d.dir:0)
 hero.rotation.y=d.yaw+tw*(d.kind===3?e(clamp(d.t/(T0*.9),0,1)):k);vx=vz=0;pace=0
 if(d.t<T0){P.x=d.x+(sx-d.x)*k;P.z=d.z+(sz-d.z)*k;P.y=d.y+(sy-d.y)*k+sin(clamp(d.t/T0,0,1)*pi)*(.32+d.up)}
 else if(bm.on&&!d.slam&&/^(blok|don|tur)$/.test(bm.verdict())){ // karşılık yedi ya da turnikeye döndü
  const v=bm.verdict();dunk=null;air=true;jump.reset();jump.count=2;jump.y=P.y-gndAt(P.x,P.z);jump.org=jump.y;jump.speed=-1;arcade.hoop.holding=false;vx=0;vz=v==='blok'?S*2.6:S*1.4;if(v==='blok'){shake=max(shake,.4);fight.hitDir={x:0,z:S};fight.hitPow=1.1;fight.hurt=performance.now()}return}
 else if(d.t<T0+d.hang){if(!d.slam){if(bm.on&&!bm.verdict()&&d.t<T0+.6){d.t=T0;P.x=sx;P.z=sz;P.y=sy;air=true;vy=0;zoomLift=follow(zoomLift,P.y,dt,12);return}
  d.slam=true;if(!bm.on){arcade.slam(DUNKS[d.kind][0]);bag.consume();scores.stat('dunk')}arcade.hoop.holding=true;shake=max(shake,.65);freeze=.07;fovKick=7}
  const h=d.t-T0;P.x=sx;P.y=sy-.10*(1-Math.exp(-h*14))-.03*sin(h*15)*Math.exp(-h*3);P.z=sz+S*.05*sin(h*7.5)*Math.exp(-h)}
 else{arcade.hoop.holding=false;d.v=(d.v||0)+18.9*dt;P.y-=d.v*dt;P.z+=S*dt*.5;if(P.y<=d.g0){P.y=d.g0;dunk=null;air=false;land=1;footfall(true);jump.reset();return}}
 air=true;vy=d.t<T0?3:-1;zoomLift=follow(zoomLift,P.y,dt,12)
}
// ── savunma
const guard=chaos.guard,guardEl=document.createElement('div');guardEl.id='guard';guardEl.innerHTML='<i></i>';document.body.append(guardEl)
let guardE=1,guardT=0,guardLock=0,guardNext=0
const GDEF={sopa:.86,tava:.95,kilic:.88,semsiye:.86,yastik:.8,uskumru:.62,paslikilic:.9,iskbalta:.84,kralkilic:.96}
function guardOn(){const t=performance.now();if(guard.on||t<guardLock||guardE<.12||fallT||seat||task||air)return;guard.on=true;guardT=t;guard.perfect=t>guardNext;guardNext=t+650;bank.play('rpg_cloth1',{vol:.3})}
function guardOff(lockS=0){if(lockS)guardLock=performance.now()+lockS*1000;guard.on=false;guard.perfect=false}
function guardStep(dt){
 const e=bag.heldEntry();if(guard.on&&(e.type!=='melee'||fallT||seat||task||!fight.hp||air||swim))guardOff()
 if(guard.on){guard.yaw=yaw;hero.rotation.y=yaw;guardE=max(0,guardE-dt*.05);if(guard.perfect&&performance.now()-guardT>230)guard.perfect=false}else guardE=min(1,guardE+dt*.24)
 fight.block=guard.on;const show=guard.on||guardE<.98&&e.type==='melee';guardEl.classList.toggle('on',show&&page==='play');guardEl.classList.toggle('low',guardE<.3);guardEl.firstChild.style.transform='scaleX('+guardE.toFixed(3)+')'
}
const blockSnd=k=>k==='tava'?'parry':k==='yastik'?'impact_soft_heavy':'block'
guard.hit=(b,sp)=>{const k=bag.heldEntry().kind;fight.blockHit=performance.now();bank.play(guard.perfect?'parry':blockSnd(k),{vol:.7});guardE=max(0,guardE-(guard.perfect?0:sp*.006));shake=max(shake,.18);const f=yaw;for(let i=0;i<14;i++)chaos.sparks.emit(b.pos.x,b.pos.y,b.pos.z,-sin(f)*2+(Math.random()-.5)*4,Math.random()*3,-cos(f)*2+(Math.random()-.5)*4,{color:'#ffe08a',s:.04,life:.25,g:5,d:3});chaos.event(guard.perfect?'parry':'block',guard.perfect?40:10,P)}
// gelen darbe savunmaya çarptıysa kalan hasarı, karşılandıysa 0 döndürür
function guardHit(n,dir,who){
 const l=Math.hypot(dir.x,dir.z)||1,front=(dir.x*sin(yaw)+dir.z*cos(yaw))/l;if(!guard.on||front<.18)return n
 const k=bag.heldEntry().kind,f=yaw,hx=P.x-sin(f)*.45,hz=P.z-cos(f)*.45;fight.blockHit=performance.now()
 const spark=(c,q)=>{for(let i=0;i<q;i++)chaos.sparks.emit(hx,P.y+1.35,hz,-sin(f)*2+(Math.random()-.5)*6,Math.random()*4-1,-cos(f)*2+(Math.random()-.5)*6,{color:c,s:.05,life:.3,g:5,d:3})}
 if(guard.perfect){bank.play('parry',{vol:.95,rate:1.05});spark('#fff2b0',46);freeze=.1;shake=max(shake,.35);chaos.floatText('Karşıladın',P.x,P.y+2.1,P.z,true);chaos.event('parry',60,P);if(who==='Alice')life.parried({x:-dir.x/l,z:-dir.z/l},1);guardE=min(1,guardE+.25);return 0}
 bank.play(blockSnd(k),{vol:.85});spark('#ffd27a',18);shake=max(shake,.3);guardE-=n/70*(1.6-(GDEF[k]||.7));vx+=dir.x/l*2.6;vz+=dir.z/l*2.6;chaos.event('block',15,P)
 if(guardE<=0){guardE=0;guardOff(1.1);chaos.floatText('Savunma kırıldı',P.x,P.y+2.1,P.z,true);fight.hurt=performance.now();return n*.6}
 return n*(1-(GDEF[k]||.7))
}
// Gönen silahları: isabet anlık, şarjör sınırlı
// birinci şahısta elde silah varken gövde çizilir, baş gizlenir; sağ tıkta gez-arpacık hizalanır
const fpGun=()=>first&&!!GUNS[bag.heldEntry().kind]&&page==='play'&&!seat&&!task&&!fallT&&!swim&&fight.hp>0&&!air
const ammo={};let reloadT=0,shotAt=0
const magOf=k=>ammo[k]??(ammo[k]=GUNS[k].mag)
function reload(){
 const k=bag.heldEntry().kind,g=GUNS[k],t=performance.now();if(!g||reloadT||magOf(k)>=g.mag||garden&&!G.range||page!=='play'||task||seat||!fight.hp||fallT)return false
 const n=g.geo.p?Math.min(6,g.mag-magOf(k)):0,d=reloadTime(k)*1000*(g.geo.p?(.55+.34*n)/(.55+.34*Math.min(6,g.mag)):1);reloadT=t+d;nextPunch=reloadT;useQueued=0;fight.reload={k,t0:t,d};const S=(x,v,at,r)=>bank.play(x,{vol:v,delay:at*d/1000,rate:r||1})
 if(k==='s_kanca')S('slide',.4,.7,1.3);else if(k==='tufek'||k==='g_s5'){S('breakopen',.7,0);S('shell',.3,.12);S('magin',.55,.34,1.2);S('magin',.55,.55,1.28);S('breakclose',.75,.76)}
 else if(g.cat==='r'){S('breakopen',.5,.02,1.3);S('shell',.34,.14);for(let i=0;i<4;i++)S('magin',.3,.28+i*.13,1.5+i*.04);S('breakclose',.6,.84,1.25)}
 else if(g.geo.p){for(let i=0;i<n;i++)S('magin',.5,(.6+i)/n*.86,1.15+i*.02);S('pump',.7,.86)}
 else{const low=g.cat==='t'?1:g.cat==='k'?.82:.92;S('magout',.65,.14,low);S('magin',.7,.60,low);S('slide',.7,.80,low)}
 return true
}
function hunt(e){
 const t=performance.now(),g=GUNS[e.kind];if(garden&&!G.range)return false
 if(reloadT||g.ozel&&!bombaCtx.izin(1))return false
 if(g.sur)return ozel.bas(e.kind)
 if(e.kind==='s_doner'&&magOf(e.kind)>0){if(!bombaCtx.izin(1))return false;if(!ozel.donDone())return true}
 if(magOf(e.kind)<=0){if(t-shotAt>260||!g.auto)bank.play('dryfire',{vol:.5});reload();return true}
 ammo[e.kind]--;hero.rotation.y=yaw;const f=yaw,L=/[tr]/.test(g.cat)?.62:.95,d=new T.Vector3();cam.getWorldDirection(d);const q=cos(Math.asin(clamp(d.y,-1,1))),m=avatarV2?.muzzle?.()||new T.Vector3(P.x-sin(f)*L*q+cos(f)*.16,P.y+1.42+d.y*L,P.z-cos(f)*L*q-sin(f)*.16)
 if(e.kind==='s_simsek')ozel.simsek(m);else if(g.ozel)bomba.sik(e.kind,m);else{const nerede=garden?G.range:evS;nerede.fire(e,m,g)}
 shotAt=fight.strike=t;fight.combo=2;fight.dur=.32;nextPunch=(g.rpm>1000&&t-nextPunch<70?nextPunch:t)+60000/g.rpm/(raid?.haste||1);if(e.kind==='s_doner')ozel.atildi();fovKick=max(fovKick,g.kick*1.3);crossKick()
 if(g.geo.p)bank.play('pump',{vol:.62,delay:.16});else if(g.cat==='k'&&g.rpm<60)bank.play('bolta',{vol:.6,delay:.26})
 return true
}
// Kartal’da mermi: duvar, tavan, zemin ve eşya; terastan dışarısı boşluk
const evIc=(x,z)=>x>-9.1&&x<9.05&&z>0&&z<24.2,evHit=(x,y,z,ic)=>{
 const i=evIc(x,z);if(y<=.01)return i||ok(x,z)?'yer':null
 if(i&&(ic||y<2.9)&&y>2.88)return 'tavan'
 if(i&&y<2.9&&(hit(walls,x,z,0)||y<2.2&&katMax(x,z,.01)>y))return 'duvar'
 return i!==ic&&y<2.9&&!ok(x,z)&&hit(objects,x,z,.02)?'duvar':null
}
evHit.bolge=p=>evIc(p.x,p.z)
const evS=evSilah({root:scene,cam,bank,chaos,shake:v=>shake=max(shake,v),kick:(p,y)=>{pitch=clamp(pitch-p,-1.18,1.09);yaw+=y},slow:v=>freeze=max(freeze,v),aiming:()=>aiming,yaw:()=>yaw,hit:evHit,canli:[(o,d,m)=>life.cast(o,d,m),(o,d,m)=>pvp?.cast(o,d,m),(o,d,m)=>bomba?.cast(o,d,m),(o,d,m)=>garden?null:dip.kav.cast(o,d,m)],onShot:()=>crossHit(),fired:(k,m,e)=>{pvp?.fired(k,m,e);dip.irkil()}})
function gunStep(){
 const t=performance.now(),k=bag.heldEntry().kind,g=GUNS[k];if(reloadT){if(!g||fight.reload?.k!==k||!fight.hp){reloadT=0;fight.reload=null}else if(t>=reloadT){ammo[k]=g.mag;reloadT=0;fight.reload=null}}
 if(g?.ozel&&g.mag===1&&!reloadT&&magOf(k)<=0&&t-shotAt>150)reload()
 fight.gunP=pitch;fight.eye=fpGun()?{x:P.x,y:cam.position.y,z:P.z}:null;if(fight.eye&&!fallT)hero.rotation.y=yaw;fight.gunEmpty=!!g&&magOf(k)<=0
 const on=!!g&&page==='play'&&!uiBusy(),sc=on&&aiming&&g.cat==='k'&&adsK>.55;ammoEl.className=on?(reloadT?'on re':magOf(k)<=(g.mag>1?Math.ceil(g.mag*.25):0)?'on low':'on'):'';if(on){const tx=reloadT?'Dolduruluyor':k==='s_cekim'?(ozel?.tuttugu?'Tuttun':'Hazır'):k==='s_yay'?(ozel?.S.ger?'%'+Math.round(ozel.S.ger*100):'Ok hazır'):g.sur?'%'+Math.ceil(magOf(k)):magOf(k)+' / '+g.mag;if(ammoEl.firstChild.textContent!==tx)ammoEl.firstChild.textContent=tx;const nm=g.name+(g.sur?({s_testere:ozel?.S.calisan?' · çalışıyor':' · basılı tut',s_yay:' · basılı tut',s_cekim:ozel?.tuttugu?' · tıkla: fırlat':''}[k]??' · yakıt'):g.auto?' · otomatik':'');if(ammoEl.lastChild.textContent!==nm)ammoEl.lastChild.textContent=nm}
 const by=!on&&page==='play'&&!uiBusy()&&bomba?.yazi(k);if(by){ammoEl.className=by.n?'on':'on low';const tx=by.n+' / '+by.m,nm=by.ad+(by.n<by.m?' · '+by.sn+' sn':'');if(ammoEl.firstChild.textContent!==tx)ammoEl.firstChild.textContent=tx;if(ammoEl.lastChild.textContent!==nm)ammoEl.lastChild.textContent=nm}
 scopeEl.classList.toggle('on',sc);if(avatarV2)avatarV2.root.visible=!sc
}
const ammoEl=document.createElement('div'),scopeEl=document.createElement('div');ammoEl.id='ammo';ammoEl.innerHTML='<b></b><span></span>';scopeEl.id='scope';scopeEl.innerHTML='<i></i>';document.body.append(scopeEl,ammoEl)
function fire(e){
 const t=performance.now(),dart=e.kind==='kopuk'
 if(!seat&&pace<.1)hero.rotation.y=yaw
 cam.getWorldDirection(aimDir)
 const pitch=clamp(Math.asin(clamp(aimDir.y,-1,1))+.06,-.35,.6),f=yaw+(Math.random()-.5)*(.03+drunk*.12*stats.mult.drunkAim())*stats.mult.spread()
 const dir=new T.Vector3(-sin(f)*cos(pitch),sin(pitch),-cos(f)*cos(pitch)),from=new T.Vector3(P.x-sin(yaw)*.45+cos(yaw)*.12,P.y+1.4,P.z-cos(yaw)*.45-sin(yaw)*.12)
 {const to=aimPoint(from),sp=chaos.throwSpeed(dart?'dart':'tas'),v=chaos.solve(from,to,sp),sc=(.012+drunk*.1*stats.mult.drunkAim())*stats.mult.spread();v.x+=(Math.random()-.5)*sp*sc;v.y+=(Math.random()-.5)*sp*sc;v.z+=(Math.random()-.5)*sp*sc;chaos.throwItem(dart?'dart':'tas',from,dir,v);pvp?.thrown(dart?'dart':'tas',from,v)}bag.consume()
 // namlu ağzı: parlama, kıvılcım, duman, geri tepme
 if(dart){const m=from.clone().addScaledVector(dir,.25)
  for(let i=0;i<18;i++)chaos.sparks.emit(m.x,m.y,m.z,dir.x*4+(Math.random()-.5)*2,dir.y*4+(Math.random()-.5)*2,dir.z*4+(Math.random()-.5)*2,{color:i%3?'#ffd27a':'#ffffff',s:.035,life:.12+Math.random()*.08,g:0,d:6})
  chaos.sparks.emit(m.x,m.y,m.z,0,0,0,{color:'#fff1c0',s:.22,life:.06,g:0,d:0})
  for(let i=0;i<6;i++)chaos.bits.emit(m.x,m.y,m.z,dir.x*.8+(Math.random()-.5)*.4,.3+Math.random()*.3,dir.z*.8+(Math.random()-.5)*.4,{color:'#d8d8d8',s:.07,life:.8,g:-.3,d:2,fade:1.5})
  bank.play('foamgun',{vol:.6});shake=max(shake,.12)}
 else{bank.play('slingshot',{vol:.7});shake=max(shake,.1);crossKick()}
 if(!dart){fight.strike=t;fight.combo=2;fight.dur=.4}
 nextPunch=t+(dart?170*stats.mult.gunRate():520);if(!dart)setTimeout(()=>{if(aiming&&bag.heldEntry().kind==='sapan')bank.play('slingpull',{vol:.4})},300);fovKick=max(fovKick,dart?.6:1.4)
 return true
}
const PVE=.55;let lastHurt=0,regT=0 // oyuncuya gelen hasar çarpanı; üst üste vuruşlar yumuşar
function hurtPlayer(n,dir,who){
 if(!fight.hp||gmState.god||performance.now()<korunT)return
 const l=Math.hypot(dir.x,dir.z)||1
 n=guardHit(n,dir,who);if(!n)return
 if(garden&&G.riding){fight.hp=max(0,fight.hp-n);flash=max(flash,.5);shake=max(shake,.4);if(fight.hp>0)return;G.wild.dismount(true);fight.hp=1}
 if(skate.on)return skate.bail('Çarptı');if(bmx.on)return bmx.bail('Çarptı')
 fight.hitDir={x:dir.x/l,z:dir.z/l};fight.hitPow=clamp(n/12,.4,1.8);if(n>=6){bank.play('hurt',{vol:.6});freeze=max(freeze,.045)}
 {const t=performance.now();n*=PVE*(t-lastHurt<450?.4:1);lastHurt=t}if(raid?.on){n=raid.taken(n);if(n<.5)return}n=Math.max(1,Math.round(n*(raid?.on?1:stats.mult.taken())));stats.onEvent('hurt');damage(n,'npc');fight.hurt=performance.now();fight.react=.55;fight.reactKind=1+Math.floor(Math.random()*4)
 vx+=dir.x/l*5.4;vz+=dir.z/l*5.4;shake=max(shake,.42);hitGlow=.6
 if(n>=12&&!raid?.on&&!fallT&&!seat&&!stats.mult.noKnock()&&Math.random()<.5){knock(2.5);startFall()}
 chaos.floatText('-'+n,P.x,P.y+2.1,P.z,n>=12)
}
function swing(e){
 const W=weaponStats[e.kind];if(!W)return false
 const t=performance.now()
 if(!seat&&pace<.1)hero.rotation.y=yaw
 swingN=t-lastSwing<W.dur*1000+450?swingN%3+1:1;lastSwing=t;const spin=swingN===3,dur=W.dur*(spin?1.35:1)
 fight.strike=t;fight.combo=swingN;fight.dur=dur;nextPunch=t+dur*1000;lunge=spin?4:2
 bank.play('swing',{vol:.6,rate:({tava:.8,sopa:.88,yastik:.7}[e.kind]||1.05)})
 for(let i=0;i<16;i++)setTimeout(()=>{const f=hero.rotation.y+(spin?-i/15*6.28:(swingN===1?1:-1)*(1.1-i/15*2.2)),r=W.reach*.75;chaos.bits.emit(P.x-sin(f)*r,P.y+1.05+(swingN===1?i:15-i)*.025,P.z-cos(f)*r,0,0,0,{color:'#ffffff',s:.05,life:.18,g:0,d:0,fade:1})},dur*1000*(.18+i*.018))
 setTimeout(()=>{if(!fight.hp)return;const n=rivals.melee(P,yaw,(W.reach+(spin?.4:0))*(spin?stats.mult.spinReach():1),W.kind,W.power*(spin?1.45:1)*stats.mult.meleeDmg(),spin),c=chaos.punch(P,yaw,W.reach,W.power*(spin?1.8:1.2),{sopa:23,tava:17,semsiye:15,kilic:14,uskumru:12,yastik:9,paslikilic:16,iskbalta:19,kralkilic:22}[e.kind]||0,pitch)
  if(garden&&G.wild?.melee(P,yaw,W.reach,W.power*30*(spin?1.45:1)*stats.mult.meleeDmg())){shake=max(shake,.3);freeze=.06;crossHit()}
  const dg=life.hitCone(P,yaw,W.reach,W.power),pv=pvp?.melee(P,yaw,W.reach+(spin?.3:0),(W.kind==='pillow'?2:W.power*22)*(spin?1.4:1),e.kind,spin||W.kind==='great')
  if(!garden&&dip.kav.yumruk(P,yaw,W.reach+.3,W.power*30*(spin?1.45:1)*stats.mult.meleeDmg())||n||c||dg||pv){crossHit();bank.play({sopa:'bonk',semsiye:'bonk',tava:'impact_plate_light',yastik:'pillow',uskumru:'squelch',kilic:'parry',paslikilic:'parry',iskbalta:'impact_punch_heavy',kralkilic:'parry'}[e.kind]||'punchhit',{vol:.7,rate:e.kind==='tava'?.75:spin?.88:1});{const f=yaw,q=W.reach*.8;for(let i=0;i<(spin?20:12);i++)chaos.sparks.emit(P.x-sin(f)*q,P.y+1.1,P.z-cos(f)*q,-sin(f)*2+(Math.random()-.5)*5,Math.random()*3,-cos(f)*2+(Math.random()-.5)*5,{color:i%2?'#fff2c0':'#ffffff',s:.04,life:.16,g:4,d:4})}fovKick=max(fovKick,spin?4:2);shake=max(shake,W.kind==='pan'?.6:.35);freeze=.06;hitGlow=.35}},dur*(spin?700:430))
 return true
}
function weaponMenu(){return {title:'Silah dolabı',icon:'swords',items:weaponStock.map(k=>({label:kinds[k].name,icon:kinds[k].icon,img:itemImg(k),sub:{sopa:'Ağır, yere serer',tava:'TANG! En sert',yastik:'Zararsız ama uçurur',uskumru:'Hızlı, kokulu',kilic:'Uzun menzil',semsiye:'En uzun menzil'}[k],act:()=>{if(bag.add(k,true)>=0){bank.play('rpg_beltHandle1',{vol:.5});notify(kinds[k].name+' elinde.',1100);leaveCard()}}}))}}
function navOk(x,z){const a=[slide,sideSlide,suiteSlide,wcSlide,garden];slide=sideSlide=suiteSlide=wcSlide=1;garden=false;const v=ok(x,z);[slide,sideSlide,suiteSlide,wcSlide,garden]=a;return v}
window.__life=null;const life=lifeRef=window.__life=makeLife({busyHands:()=>/drink|food|smoke/.test(bag.heldEntry()?.type||''),scene,chaos,sfx:bank,navOk,free:(x,z)=>ok(x,z),notify:(m,t)=>GONENCIYIZ_ORTAK.sessiz||notify(m,t),getAC,getP:()=>P,getMode:()=>mode,getWeather:()=>weather,mods:{hunger:()=>masa?.isOpen||bm.on?0:stats.mult.hunger(),anger:()=>stats.mult.anger()},getRivals:()=>rivalsRef,isDown:()=>!fight.hp,world:()=>garden&&G.ready?G:null,others:()=>GONENCIYIZ_ORTAK.oyuncular(),onPeerBite:id=>GONENCIYIZ_ORTAK.isir(id),onBite:(n,dir)=>{hurtPlayer(n,dir,'Alice');if(!fight.hp)setTimeout(()=>lifeRef?.sated(),900)},onBossDown:t=>{try{account.coins(300)?.catch?.(()=>{})}catch{}scores.stat('boss');chaos.event('bossKill',500,P);bank.play('jingles_PIZZA00',{vol:.6});notify('Canavar Alice devrildi · '+Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+' · 300 jeton',4200)},onShake:v=>{shake=max(shake,v)}})
const streamer=makeStreamer(r,scene,cam)
let wflash=0,loadDone=false
// HDRI yansımaları: yalnız parlak/metal yüzeylere (cam, krom, lake, kutular), mat yüzeyler etkilenmez
const envs={},envMats=[];let envMode=-1
function setupEnv(){
 Promise.all(['sunset','sky','night'].map(n=>loadEnv(r,n).then(t=>envs[n]=t))).then(()=>{
  scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m?.isMeshStandardMaterial&&!m.envMap&&(m.metalness>.5||m.transparent&&m.roughness<.2)&&!envMats.includes(m)){m.userData.envK=m.metalness>.5?.9:.55;envMats.push(m)}}})
  envMode=-1
 })
}
function addEnv(o){o.traverse(q=>{if(!q.isMesh)return;for(const m of Array.isArray(q.material)?q.material:[q.material])if(m?.isMeshStandardMaterial&&!envMats.includes(m)){m.userData.envK=(m.metalness>.4||m.metalnessMap?1.15:.45)*(m.envMapIntensity>1?1.35:1);envMats.push(m)}});envMode=-1}
let envEk=-1
function updateEnv(){
 if(!envMats.length)return;const ek=gun.v.ek*(garden?1:1-.78*dip.kar);if(envMode===mode){if(Math.abs(ek-envEk)>.012){envEk=ek;for(const m of envMats)m.envMapIntensity=m.userData.envK*ek}return}envMode=mode;envEk=ek
 const t=envs[mode===2?'night':mode===1?'sky':'sunset'];if(!t)return
 for(const m of envMats){if(!m.envMap)m.needsUpdate=true;m.envMap=t;m.envMapIntensity=m.userData.envK*ek}
 wfx.setEnv(t)
}

loader.set(.5,'Teras, oyuncaklar, hava…')
const toyHint={basketbol:'Sektir, at, smaç bas',futboltop:'At, sür, tekmele',plajtop:'Hafif, uzun süzülür',tenis:'Alice getirir',frizbi:'Süzülür, sona doğru kıvrılır',kaykay:'Numpad ile hareket',terlik:'Fırlat, sonra yerden al',balon:'Patlar, ıslatır',domates:'Şlap!',muz:'Yere at, kayan kayar',fisek:'Yere koy, uzaklaş',konfeti:'Parti!',tabanca:'Basılı tut, sık'}
function toyMenu(){return {title:'Oyuncak sandığı',icon:'swords',items:toyStock.map(k=>({label:kinds[k].name,icon:kinds[k].icon,img:itemImg(k),sub:toyHint[k],act:()=>{if(bag.add(k,true)>=0){fxs.open?.();notify(kinds[k].name+' elinde.',1100);leaveCard()}}})).concat([{label:'Silah dolabı ›',icon:'swords',sub:'Sopa, tava, yastık, uskumru…',act:()=>openMenu(weaponMenu())}].concat(garden?[]:[{label:'Terası toparla',icon:'sparkles',sub:'Kutular, kule ve toplar yerine',act:()=>{chaos.reset();leaveCard();notify('Teras toparlandı.',1200)}}]))}}
const aimDir=new T.Vector3()
let gStore=null
let hizK=1
// v69: otoparktaki örtülü dolmuş Salih'in isteğiyle kaldırıldı, yerinde bowling var. Kodu ve modelleri duruyor;
// geri açmak için true yap ve dolmusoyun.js'teki BAS'ı (park yeri) pistin dışına al
const DOLMUS_ACIK=false
const G=makeGonen({B,renderer:r,cam,bank,chaos,notify,time,parts:gonenParts({sevPoz:(...a)=>sevPoz(...a),elTut:(k,ms)=>elTut(k,ms),hiz:v=>{hizK=v},dial:(title,items)=>{clearInput();dial.open({title,items})},busy:()=>!!((pvp?.on||sak?.on||dol?.on)||raid?.on||bm.on||G.foot?.match?.on||masa?.seated||task||dunk),engel:()=>!!((pvp?.on||sak?.on||dol?.on)||raid?.on||bm.on||G.foot?.match?.on||masa?.seated||task&&!mobileTask()||dunk),raid:()=>raid,dolmus:W=>DOLMUS_ACIK?dol?.kur(W):null,bowling:w=>bowling.kur(w),aiming:()=>aiming,buildActor,removeActor,team:()=>team,bmx:()=>({bin:a=>bmxBin(a),renkSec:()=>dial.open({title:'Bisikletin rengi',items:bmxRenkler()})}),lock:()=>lock(),unlock:()=>unlock(),saveGS:()=>saveGS(),kit:c=>kit(c),pace:()=>pace,lunge:v=>lunge=max(lunge,v),slide:(y,d,v)=>{footS.t=footS.d=d;footS.v=v;footS.y=y;hero.rotation.y=y;chargeEl.hidden=true},face0:()=>hero.rotation.y,face:y=>{hero.rotation.y=Math.atan2(sin(y),cos(y));nextPunch=0},warp:(x,z,y)=>{if(seat)stand();P.set(x,gndAt(x,z),z);yaw=y;hero.rotation.y=y;vx=vz=vy=0;pace=0;pitch=.14;air=false;jump.reset();dunk=null},bank,chaos,notify,icon,scores,kinds,bag,P:()=>P,hero,cam,scene,fight,GS,account:()=>account,hurt:(n,d,w)=>hurtPlayer(n,d,w),knock:p=>{knock(p);startFall()},itemModel:heldModel,openMenu:d=>openMenu(d),itemImg:k=>itemImg(k),leaveCard:()=>leaveCard(),openLoot:t=>openLoot(t),fridge:()=>openFridgeMenu(),keys:()=>keys,time,shake:v=>shake=max(shake,v),kick:(p,y)=>{pitch=clamp(pitch-p,-1.18,1.09);yaw+=y},slow:v=>freeze=max(freeze,v),yaw:()=>yaw,setYaw:v=>yaw=v,mode:()=>mode,state:()=>({page,task,seat,air,swim,fallT,pace,garden}),clear:clearInput,lights:()=>[],fade:(n,f)=>fadeTo(n,f),size:v=>{gmState.scale=v;hero.scale.setScalar(v)},relight:()=>skyApply(),getAC,roomSeed:()=>team.p2p()&&!team.solo()?[...net.code].reduce((a,c)=>(a*31+c.charCodeAt(0))%999983,7):null,store:null,onStore:s=>gStore=s,dirty:()=>!!contact,travel:()=>travel(true),gravity:v=>{jump.g=v||[18.9,3.1,7.2,34][gmState.gravity]},photo:()=>photo,ukulele:()=>ukulele()})})
G.aliceCast=(o,d,m)=>life.cast(o,d,m)
G.others=()=>team.positions().filter(v=>v[8])
G.onShot=h=>crossHit(!!h)
// v24 Zemheri: gerçek saat ve bağlanınca hızlanan şafak
G.saat=()=>({h:gun.target(),sabit:!gun.world.auto});G.safak=v=>gun.ek=v
// ── PvP
function pvpHurt(n,dir,o={}){
 if(!fight.hp||gmState.god&&!o.match||performance.now()<korunT&&!o.match)return 0
 const l=Math.hypot(dir.x,dir.z)||1
 if(!o.gun)n=guardHit(n,dir,o.who);else if(guard.on&&(dir.x*sin(yaw)+dir.z*cos(yaw))/l>.4){n*=.55;fight.blockHit=performance.now();guardE-=.08}
 if(!o.match)n*=stats.mult.taken();n=Math.round(n);if(!n)return 0
 if(task)endTask(true);if(seat)stand();if(skate.on)skate.bail('Vuruldun');if(bmx.on)bmx.bail('Vuruldun');kanat.kes();closeMenu()
 fight.hitDir={x:dir.x/l,z:dir.z/l};fight.hitPow=clamp(n/22,.35,1.6);fight.hurt=performance.now();fight.react=.4;fight.reactKind=1+Math.floor(Math.random()*4)
 bank.play('hurt',{vol:n>=20?.6:.35});flash=max(flash,.22+n*.003);shake=max(shake,min(.5,.12+n*.008))
 const kb=o.gun?.9:2.6;vx+=dir.x/l*kb;vz+=dir.z/l*kb;if(garden&&G.riding&&fight.hp<=n)G.wild.dismount(true)
 fight.hp=max(0,fight.hp-n);if(fight.hp<=0){respawn=performance.now()+4200;die('pvp')}else if(o.heavy&&n>=24&&!fallT&&Math.random()<.35){knock(2.5);startFall()}
 return n
}
const pvpCtx={evS:()=>evS,duman:(x,y,z,a,b,c)=>bomba?.perde(new T.Vector3(x,y,z),new T.Vector3(a,b,c)),raidOn:()=>!!raid?.on,get G(){return G},bank,chaos,fight,P,bag,team,scores,notify,scene,account:()=>account,name:()=>team.myName()||account.profile().name||'Sen',garden:()=>garden,yaw:()=>yaw,setYaw:v=>yaw=v,pace:()=>pace,page:()=>page,cross:h=>crossHit(!!h),hurt:(n,d,o)=>pvpHurt(ozel?ozel.carp(n):n,d,o),model:heldModel,zone:()=>zoneKey(),okK:(x,z)=>ok(x,z),lock:()=>{if(page==='play'&&!coarse)lock()},unlock:()=>{clearInput();unlock()},launch:()=>team.launch(),
 ammoReset(k){if(k)delete ammo[k];else for(const q of Object.keys(ammo))delete ammo[q];reloadT=0;fight.reload=null},
 warp(x,z,y){if(seat)stand();if(task)endTask(true);G.wild?.dismount?.(true);P.set(x,0,z);P.y=garden&&G.zone?G.zone.y(x-G.zone.wx,z-G.zone.wz,9):gndAt(x,z);yaw=y;hero.rotation.y=y;pitch=.1;vx=vz=vy=pace=0;air=false;fallT=0;swim=climbT=0;fight.swim=fight.climb=0;jump.reset();dunk=null;gndS=jumpBase=zoomLift=P.y;force=true},
 async go(map){
  closeMenu();if(menuDef)leaveCard();if(loot.open)loot.hide();dial.close();if(skate.on)skate.stop(true);if(bmx.on)bmx.stop(true);kanat.birak(true);if(page!=='play')start()
  if(map==='teras'){if(garden){G.wild?.dismount(true);reset('terrace')}return}
  if(!garden){await travel(true);flyEnd()}if(!garden)throw Error('Gönen açılamadı.')
  G.wild?.dismount(true);const w8=async f=>{for(let i=0;i<120&&!f();i++)await new Promise(q=>setTimeout(q,50));if(!f())throw Error('Bölge açılamadı.')}
  await w8(()=>!G.busyZ);if(map==='arena'){if(G.zone!==G.arena){G.zones.enter(G.arena,3,3,0);await w8(()=>G.zone===G.arena&&!G.busyZ)}}else if(G.zone)G.zones.leave()
 },
 home(){fight.hp=100;fight.fall=0;fallT=0;reset(garden?'garden':'terrace')}}
pvp=makePvp(pvpCtx)
// kapılar açık sayılarak geçilebilen yer (yol bulma ve eşya yerleşimi)
const okAcik=(x,z)=>{if(garden)return G.ok(x,z,G.y(x,z));const q=[slide,sideSlide,suiteSlide,wcSlide];slide=sideSlide=suiteSlide=1;wcSlide=.89;try{return ok(x,z)}finally{[slide,sideSlide,suiteSlide,wcSlide]=q}}
let sakGovde=true
const sakBahce=()=>({x0:986,x1:1019,z0:992,z1:1013.6,kapi:[1018.1,999.7,0,-pi/2],bekle:[1017.6,999.7,pi/2],bas:[1008,1003]})
sak=makeSakla(Object.assign(Object.create(null,Object.getOwnPropertyDescriptors(pvpCtx)),{kam:cam,env:o=>addEnv(o),icon,okA:okAcik,gnd:(x,z)=>gndAt(x,z),kati:(x,y,z)=>garden?G.solidAt(x,y,z):hit(walls,x,z,.03)&&y<2.7||z>.2&&(!ok(x,z)&&hit(objects,x,z,-.05)&&katMax(x,z,.05)>y),govdeA:()=>hero.rotation.y,air:()=>air,salla:v=>shake=max(shake,v),nisan:o=>aimPoint(o),
 govde(v){if(v!==sakGovde||!v){sakGovde=v;hero.visible=v&&fight.hp>0;shade.visible=v}},salVur(){const t=performance.now();fight.strike=t;fight.combo=2;fight.dur=.42;nextPunch=t+380},salAt(){const t=performance.now();fight.foot={k:'firlat',t0:t,d:.52};nextPunch=t+380},para:n=>account.coins(n)?.catch?.(()=>{}),
 mesgul:()=>pvp.on||!!raid?.on||bm.on||!!G.foot?.match?.icinde||!!masa?.seated||!!dalis?.on||!!dunk||!fight.hp||!!blackout,bahce:()=>sakBahce()}))
dol=makeDolmusOyun(Object.assign(Object.create(null,Object.getOwnPropertyDescriptors(pvpCtx)),{cam,env:o=>addEnv(o),yaziGelince,joy:()=>joy,ac:()=>getAC(),bahce:()=>!!garden,gece:()=>mode===2,yon:()=>yaw,egim:()=>pitch,sonBak:()=>lastMove,peers:()=>team.peers,marti:()=>mrt.model.clone(),para:n=>{try{account.coins(n)?.catch?.(()=>{})}catch{}},ver(k){if(bag.space())bag.add(k,false)},yuz:k=>assetURL('dolmus/yolcu'+k+'.webp'),
 mesgul:()=>page!=='play'||!fight.hp||!!fallT||!!blackout||!!task||!!seat||!!swim||climbT>0||!!(pvp?.on||sak?.on)||!!raid?.on||bm.on||!!G.foot?.match?.on||!!masa?.seated||!!(G.zone||G.etk?.cur||G.fun?.run.on||G.riding),
 hazirla(){if(skate.on)skate.stop(true);if(bmx.on)bmx.stop(true);kanat.birak(true);setAim(false);guardOff();closeMenu();jump.reset();view=first=false;customClip=null;wave=gesture=0},
 dur(v){clearInput();vx=vz=vy=pace=0;air=false;hero.rotation.set(0,v?hero.rotation.y:yaw,0)},poz(q,v){hero.rotation.set(q.rx,q.yaw,q.rz,'YXZ');dol.hiz=v},bos:(x,z)=>free(x,z),
 koy(x,z){P.x=x;P.z=z;P.y=basilan(x,z,P.y+.5);yere();zoomLift=gndS=P.y},kay(x,z){vx=x;vz=z;savrul=.5},firlat:(x,y,z)=>firlat(x,y,z),salla:v=>shake=max(shake,v),ton:o=>chaos.tone({f:o.f,to:o.to||0,dur:o.d,vol:o.v,type:o.type,delay:o.delay||0})}))
raid=makeRaid({get G(){return G},bank,chaos,fight,P,bag,team,scores,notify,scene,cam,hero,icon,account:()=>account,name:()=>team.myName()||account.profile().name||'Sen',yaw:()=>yaw,page:()=>page,busy:()=>!!(task||seat||fallT||menuDef||dial.active()||dialog.open),zone:()=>zoneKey(),pvpBusy:()=>!!(pvp?.on||sak?.on||dol?.on)||bm.on||!!G.foot?.match?.live,hurt:(n,d,w)=>hurtPlayer(n,d,w),shake:v=>shake=max(shake,v),
 lock:()=>{if(page==='play'&&!coarse)lock()},unlock:()=>{clearInput();unlock()},ammoReset:()=>{for(const q of Object.keys(ammo))delete ammo[q];reloadT=0;fight.reload=null},go:m=>pvpCtx.go(m),push:(x,z)=>{vx+=x;vz+=z;shake=max(shake,.15)},
 swing(){fight.strike=performance.now();fight.combo=3;fight.dur=.5;hero.rotation.y=yaw;nextPunch=performance.now()+420;lunge=1},shot(){const t=performance.now();shotAt=fight.strike=t;fight.combo=2;fight.dur=.32;hero.rotation.y=yaw;nextPunch=t+260;fovKick=max(fovKick,2);crossKick()},
 muzzle:()=>avatarV2?.muzzle?.()||new T.Vector3(P.x-sin(yaw)*.8,P.y+1.42,P.z-cos(yaw)*.8),stand(){if(!fight.hp)fight.hp=100;fight.hp=100;fight.fall=0;fallT=0;hero.visible=true;deathCause=''}})
const bm=makeBasket({bank,chaos,notify,scores,fight,hero,P,bag,GS,arcade,buildActor,removeActor,scene,team:()=>team,name:()=>team.myName()||account.profile().name||'Sen',saveGS:()=>saveGS(),yaw:()=>yaw,kit:c=>kit(c),
 warp:(x,z,y)=>pvpCtx.warp(x,z,y),go:m=>pvpCtx.go(m),lock:()=>{if(page==='play'&&!coarse)lock()},unlock:()=>{clearInput();unlock()},shake:v=>shake=max(shake,v),freeze:v=>freeze=max(freeze,v),lunge:v=>lunge=max(lunge,v),face:()=>{hero.rotation.y=yaw},
 charging:()=>charging?max(.05,charge):0,dunk:()=>dunk,rmb:()=>rmbOn,free:(x,z)=>free(x,z),dunkReady:()=>dunkReady(),startDunk:()=>{startDunk();return dunk},reward:n=>{try{account.coins(n)?.catch?.(()=>{})}catch{}},knock:(d,v)=>{if(!fallT){fight.hitDir=d;knock(v);startFall()}}})
const mrt=marti({scene,bank,chaos,notify,bag,kinds,P,scores,coins:n=>{try{account.coins(n)?.catch?.(()=>{})}catch{}}})
// şakalar: kurbanın hareketi başka bir işteyken bozulmaz
const bv1=new V(),bv2=new V(),kapali=()=>!!raid?.on||bm.on||!!G.foot?.match?.on||!!dalis?.on||garden&&!!G.zone&&!(pvp?.on||sak?.on||dol?.on)
const bombaCtx={scene,cam,P,bank,chaos,net,notify:(t,ms)=>notify(t,ms),fight,G,hit:evHit,garden:()=>!!garden,
 yerY:(x,z,y)=>!evIc(x,z)&&!ok(x,z)?-120:evIc(x,z)?katMax(x,z,.02,y):0,
 gorunur:()=>page!=='intro'&&page!=='flight',ayakta:()=>fight.hp>0&&page!=='intro'&&page!=='flight'&&!masa?.seated&&!raid?.on&&!gmState.ghost,
 izin(b){if(page!=='play'||!fight.hp||task||seat||fallT||blackout||menuDef||view||climbT>0||masa?.isOpen||masa?.seated||skate.on||bmx.on||kanat.on||garden&&(G.riding||!G.ready)||(pvp?.frozen||sak?.frozen||dol?.on))return false;if(kapali()){if(b)notify('Burada bu silah kullanılmaz.',1200);return false}return true},
 kendine(n,y,k){if(gmState.god||(pvp?.frozen||sak?.frozen||dol?.on)||!fight.hp)return;n=Math.round(n*(pvp?.on?1:stats.mult.taken()));if(n<1)return;bank.play('hurt',{vol:n>=20?.6:.3});flash=max(flash,.2+n*.003);fight.hitDir={x:y.x,z:y.z};fight.hitPow=clamp(n/22,.35,1.6);fight.hurt=performance.now();fight.react=.4;fight.reactKind=1+Math.floor(Math.random()*4);chaos.floatText('-'+n,P.x,P.y+2.1,P.z,n>=30);damage(n,'bomba')},
 vur:(d,from)=>pvp?.vur(d,from),botlar:()=>(pvp?.on||sak?.on||dol?.on)?pvp.bots:[],botVur:(b,f,d)=>pvp.botVur(b,f,d),dusman:pid=>!!pvp?.can(pid),komsular:()=>garden?[]:rivals.list.map(n=>n.pos),
 firlat:(...a)=>firlat(...a),cek(x,z){if(page!=='play'||seat||task||masa?.isOpen)return;vx=clamp(vx+x,-14,14);vz=clamp(vz+z,-14,14);savrul=max(savrul,.12)},
 sarsil:v=>{if(!GS.reduceMotion)shake=max(shake,v)},
 canli(p,R,h){if(!garden){rivals.blast(p.x,p.z,R);dip.kav.alan(p,R,h);dip.son.alan(p)}const d=life.dog;if(d&&(d.monster?garden:true)){const q=d.base.position,l=q.distanceTo(p);if(l<R&&abs(q.y-p.y)<R)life.hit(max(.3,1-l/R),{x:(q.x-p.x)/(l||1),z:(q.z-p.z)/(l||1)},h*max(.2,1.15-l/R))}if(garden&&!G.zone)G.wild?.alan?.(p,R,h)},
 kacis(p,R){if(!garden)rivals.scare();life.scare()},az:()=>GS.flash===false||GS.reduceMotion,salla:(a,b)=>{if(GS.reduceMotion)return;yaw+=a;pitch=clamp(pitch+b,-1.18,1.09)},
 sulu:(x,z)=>garden&&G.ready&&!!G.water(x,z),yagmur:()=>weather===2,peers:()=>team.peers,hiz:()=>({x:vx,z:vz}),comeldi:()=>!!fight.egil,suda:()=>!!swim,
 degdi(a,b){const d=bv1.copy(b).sub(a),l=d.length();if(l<.001)return false;d.divideScalar(l);return !!(life.cast(a,d,l+.1)||!garden&&(dip.kav.cast(a,d,l+.1)||dip.son.cast(a,d,l+.1))||garden&&!G.zone&&G.wild?.cast?.(a,d,l+.1)||!garden&&rivals.list.some(n=>Math.hypot(b.x-n.pos.x,b.z-n.pos.z)<.42&&b.y>n.pos.y&&b.y<n.pos.y+1.85))},
 vektor(k,sp){const from=new T.Vector3(P.x-sin(yaw)*.38+cos(yaw)*.22,P.y+1.55,P.z-cos(yaw)*.38-sin(yaw)*.22),to=aimPoint(from);return {from,to,vel:chaos.solve(from,to,sp||10)}},coz:(a,b,s)=>chaos.solve(a,b,s),
 yaw:()=>yaw,elde:()=>bag.heldEntry().kind,basili:()=>mouseHeld||!!keys.KeyH,don(){if(!seat)hero.rotation.y=yaw},atti(){const t=performance.now();hero.rotation.y=yaw;fight.foot={k:'firlat',t0:t,d:.52};nextPunch=t+430;scores.stat('throw')},
 namlu:()=>avatarV2?.muzzle?.(),kancaBas(){closeMenu();air=true}}
Object.assign(bombaCtx,{ac:getAC,avatar:()=>avatarV2,ilkKisi:()=>first,govde:()=>hero.rotation.y,yakit:k=>magOf(k),harca:(k,n)=>ammo[k]=max(0,magOf(k)-n),doldur:()=>reload(),dolan:()=>!!reloadT,
 hazir(serbest){const t=performance.now();hero.rotation.y=yaw;if(!serbest)nextPunch=max(nextPunch,t+130);if(t-fight.strike>420){fight.strike=t;fight.combo=2;fight.dur=.32}},
 atis(k){const t=performance.now(),g=GUNS[k];hero.rotation.y=yaw;shotAt=fight.strike=t;fight.combo=2;fight.dur=.32;nextPunch=t+60000/g.rpm;fovKick=max(fovKick,1+g.kick);crossKick()},
 isabet:h=>crossHit(!!h),suYuzu:(x,z)=>garden&&G.ready?G.water(x,z)?.w??null:null,islat:p=>chaos.hooks.wet?.(p,1.2),
 atesler:()=>garden&&G.ready?(G.parts.find(p=>p.name==='yerler')?.fires||[]).filter(f=>f.on).map(f=>({x:f.x+1000,y:f.y,z:f.z+1000,s:f.s})):[],
 dondu(){setAim(false);if(skate.on)skate.bail('Dondun');if(bmx.on)bmx.bail('Dondun');shake=max(shake,.2)},it(x,z){vx=x;vz=z}})
Object.assign(pvpCtx,{basili:bombaCtx.basili,vektor:bombaCtx.vektor,ilkKisi:()=>first,sarsil:bombaCtx.sarsil,patla:(x,y,z)=>bomba.gorsel(new T.Vector3(x,y,z),6)})
arcade.dartYay=d=>{if(net.mode)bombaCtx.net.yakin('dt',d)};bombaCtx.net.on('dt',(d,from)=>arcade.dartGelen(d,from,team.peers.get(from)?.actor.object.position))
const bowling=makeBowling({chaos,net:bombaCtx.net,bank,P,yaw:()=>yaw,ad:pid=>pid?team.peers.get(pid)?.name||'Oyuncu':scores.me(),titre:k=>shake=max(shake,k),puan:bowlPuan,basili:()=>!!(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||joy[0]||joy[1]),elde:()=>bag.heldEntry()?.kind,nisan:()=>aiming,notify:(t,ms)=>notify(t,ms)})
const bomba=makeBomba(bombaCtx);ozel=makeOzel(bombaCtx,bomba)
const dip=makeDipDede({scene,cam,P,bank,chaos,notify,r,GS,saveGS,puf:bomba.puf,ortam:addEnv,cam34:glass,salla:v=>shake=max(shake,v),ac:()=>loud&&ac&&ac.state==='running'?ac:null,lambalar:circuits,setLight,digerleri:()=>[...team.peers.entries()].filter(([,q])=>!q.pose[8]).map(([pid,q])=>Object.assign(q.actor.object.position,{pid})),sakin:()=>GS.reduceMotion||calm.matches,
 mesgul:()=>!!(pvp?.on||sak?.on||dol?.on)||!!raid?.on||!!masa?.seated||!!masa?.isOpen||bm.on||!!dalis?.on||kanat.on||!!menuDef||!!task||arcade.oyunda,
 oyuncu:{fight,gorsel:(p,R)=>bomba.gorsel(p,R),kanat:()=>kanat,gece:()=>mode===2,odul:v=>{const n=Math.round((v.te-v.b)/100)/10;account.coins(400)?.catch?.(()=>{});chaos.event('dede',300,P);if(n>0)scores.submit('dede',n,n)},vur:(n,y)=>hurtPlayer(n,y,'dip'),firlat:(x,y,z)=>firlat(x,y,z,true),egil:()=>!!fight.egil,engel:(x,z)=>hit(objects,x,z,.02),rahatsiz:()=>page!=='play'||!!(pvp?.on||sak?.on||dol?.on)||!!raid?.on||!!masa?.seated||!!masa?.isOpen||bm.on||!!dalis?.on||kanat.on||!!task||!!seat||arcade.oyunda||gmState.ghost||gmState.god,isabet:()=>crossHit(),islat:()=>chaos.hooks.wet?.(P,.8)}})
const saka=makeSaka({korna:()=>dip.son.tepki(2,false),scene,cam,P,hero,bank,chaos,notify:(t,ms)=>notify(t,ms),ac:()=>loud?ac:null,ad:()=>team.myName()||account.profile().name||'Sen',peers:()=>team.peers,garden:()=>!!garden,
 gorunur:()=>page!=='intro'&&page!=='flight',hazir:()=>page==='play'&&fight.hp>0&&!blackout&&!fallT&&!task,zemin:p=>gndAt(p.x,p.z),
 mesgul:()=>page!=='play'||!fight.hp||!!fallT||!!blackout||!!task||!!seat||!!dunk||!!swim||air||!!(pvp?.on||sak?.on||dol?.on)||!!raid?.on||bm.on||!!G.foot?.match?.on||!!masa?.seated||!!dalis?.on||skate.on||bmx.on||kanat.on||garden&&!!(G.zone||G.etk?.cur||G.fun?.run.on||G.riding),
 salla:n=>shake=max(shake,n),dondur:a=>{yaw+=a},dusur:()=>{if(!saka.mesgul())startFall()},dans:()=>doGesture(2)})
// ihtiyaç uyarıları (v70): göstergenin üstünde minik etiket, çarenin yönü. 95 üstünü yanındakiler de görür
const ihtKat=document.createElement('div');ihtKat.id='ihtKat';document.body.append(ihtKat)
const ihtResim={hunger:'aclik',thirst:'susuz',pee:'cis',poop:'kaka'},ihtSay={hunger:'hungerMeter',thirst:'thirstMeter',pee:'peeMeter',poop:'toiletMeter'},ihtBas=new Map();let ihtYer={},ihtYerT=0
ihtiyac=makeIhtiyac({kok:ihtKat,resim:(k,iyi)=>assetURL('ihtiyac/'+ihtResim[k]+(iyi?'_iyi':'')+'.webp'),
 kaynak:k=>{if(ihtYerT<performance.now()){ihtYerT=performance.now()+1500;for(const q of IHT){const b=$(ihtSay[q]).getBoundingClientRect();ihtYer[q]=b.width?[b.left+b.width/2,b.top+b.height/2]:null}}return ihtYer[k]},
 hedef:k=>{let q=null,ad='';if(garden&&G.zone)return null
  if(k==='pee'||k==='poop'){ad='Tuvalet';let en=1e9;toilets.forEach((t,i)=>{if(t.x>500!==!!garden||occupant[i]&&occupant[i]!=='sen')return;const d=Math.hypot(t.x-P.x,t.z-P.z);if(d<en){en=d;q=t}})}
  else{const tur=k==='hunger'?'food':'drink';for(let i=0;i<20;i++)if(bag.info(i)?.type===tur)return null;ad='Buzdolabı';q=garden?G.est?.spots?.fridge?{x:G.est.spots.fridge.x+1000,z:G.est.spots.fridge.z+1000}:null:{x:7.45,z:6.4}}
  if(!q)return null;const dx=q.x-P.x,dz=q.z-P.z;return {ad,m:Math.hypot(dx,dz),aci:Math.atan2(dx*cos(yaw)-dz*sin(yaw),-dx*sin(yaw)-dz*cos(yaw))}},
 ses(k,s){if(!loud)return;const q=k==='rahat'?['ui_confirmation_002',.2,1]:['ui_pluck_001',.22,1];bank.play(q[0],{vol:q[1],rate:q[2]})}})
function ihtiyacKare(dt){
 const gizli=page!=='play'||!fight.hp||!!task||!!menuDef||panelUp()||!!mini.active||arcade.oyunda||(pvp?.on||sak?.on||dol?.on)||!!raid?.on||bm.on||!!G.foot?.match?.on||!!masa?.seated||!!dalis?.on||osur.t>10||photo||!!arr||loot.open||!!blackout||!!G.map?.open
 ihtiyac.guncelle(dt,needs,{gizli})
 for(const [k,q] of team.peers){const n=page!=='intro'&&page!=='flight'&&!!q.pose[8]===!!garden&&Number.isInteger(q.x?.ih)?IHT[q.x.ih]:null;let b=ihtBas.get(k);if(!n){if(b)b.visible=false;continue}
  if(!b||b.userData.g!==q.actor.object||b.userData.k!==n){if(b)b.removeFromParent();const t=new T.TextureLoader().load(assetURL('ihtiyac/'+ihtResim[n]+'.webp'));t.colorSpace=T.SRGBColorSpace;b=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false}));b.scale.set(.3,.3,1);b.userData={g:q.actor.object,k:n,t};scene.add(b);ihtBas.set(k,b)}
  const p=q.actor.object.position;b.visible=q.vis&&Math.hypot(p.x-P.x,p.z-P.z)<20;b.position.set(p.x,p.y+2.5,p.z)}
 for(const [k,b] of ihtBas)if(!team.peers.has(k)){b.removeFromParent();b.material.map.dispose();b.material.dispose();ihtBas.delete(k)}
}
// v65 bakkal kalktı: yarım kalan alışverişin parası bir kez geri verilir
try{const n=JSON.parse(localStorage.getItem('gonenciyiz.sepet'))?.borc|0;localStorage.removeItem('gonenciyiz.sepet');if(n>0)setTimeout(()=>account.coins(n)?.catch?.(()=>{}),9000)}catch{}
// v65 basılı tutunca uzayan osuruk
osur=makeOsur({P,bank,scene,ac:()=>loud?ac:null,peers:()=>team.peers,garden:()=>!!garden,yon:()=>hero.rotation.y,kisa:z=>fart(z),bulut:fartBulut,koku:n=>smellAt(n),titret:v=>shake=max(shake,GS.reduceMotion?0:v),
 gorunur:()=>page!=='intro'&&page!=='flight',hazir:()=>page==='play'&&fight.hp>0&&!blackout,duyma:p=>{const m=Math.hypot(p.x-P.x,p.y-P.y,p.z-P.z);return m>24?0:Math.min(1,1.15/(1+m*.16))*(1-m/24)},
 gorsel(p,d){bomba.gorsel(p.clone().setY(p.y+.7),4.5,{renk:'#8a5a24'});for(let i=0;i<90;i++){const a=Math.random()*pi*2,v=2+Math.random()*7;chaos.bits.emit(p.x,p.y+.7,p.z,cos(a)*v,2+Math.random()*6,sin(a)*v,{color:i%3?'#5a3514':'#7c4d1e',s:.07+Math.random()*.1,life:1.6,g:9.8,d:.4,bounce:.2})}if(d!==undefined){currentMud().explode(p);fxs.boom();shake=max(shake,.9*max(.15,1-d/14))}},
 patla(){if((pvp?.on||sak?.on||dol?.on)||raid?.on||bm.on||G.foot?.match?.icinde||masa?.seated||gmState.god){currentMud().explode(P);fxs.boom();shake=1.1;needs.poop=needs.pee=0;stuckT=16;dressDirt(hero,true);notify('Altına sıçtın.',2400);return}overload()},
 vuruldu(p,d){if(!fight.hp||page!=='play'||gmState.god||pvp?.frozen||sak?.on)return;stuckT=16;dressDirt(hero,true);fxs.yuck();if(!saka.mesgul()&&d<3.2){const l=max(.3,d);vx+=(P.x-p.x)/l*5;vz+=(P.z-p.z)/l*5;startFall()}notify('Bok bombası! Üstün battı, duşa koş.',2600)}})
masa=makeMasa({saka,bank,scene,cam,canvas,notify,icon,scores,P,team:()=>team,name:()=>team.myName()||account.profile().name||'Sen',inG:()=>garden,stand:()=>{if(seat)stand()},lock:()=>{if(page==='play'&&!coarse)lock()},unlock:()=>{clearInput();unlock()}})
dalis=makeDalis({P,scene,parent:A,bank,scores,icon,hero,fight,cam,yaw:()=>yaw,busy:o=>garden||page!=='play'||!!(pvp?.on||sak?.on||dol?.on)||!!raid?.on||!fight.hp||!!task||!!seat||!!fallT||!!blackout||!!menuDef||skate.on||bmx.on||kanat.on||!!dunk||!o&&air,
 hold(){guardOff();setAim(false);if(charging){charging=false;chargeEl.hidden=true}clearInput();air=false;jump.reset();view=first=false;pitch=.16;closeMenu()},
 still(a,v=0){vx=vz=pace=0;air=a;vy=v;queued=0;turn=0;land=0;gndS=jumpBase=zoomLift=0;swim=0;fight.swim=0},
 input:()=>({x:clamp(joy[0]+(+!!keys.KeyD)-(+!!keys.KeyA),-1,1),z:clamp(joy[1]+(+!!keys.KeyW)-(+!!keys.KeyS),-1,1),sx:(+!!keys.ArrowRight)-(+!!keys.ArrowLeft),sz:(+!!keys.ArrowDown)-(+!!keys.ArrowUp),tuck:!!keys.Space,open:!!(keys.ShiftLeft||keys.ShiftRight||sprinting),pose:[1,2,3,4,5].find(i=>keys['Digit'+i])||0}),
 press(k){keys[k]=true},warp:(x,z,y)=>pvpCtx.warp(x,z,y),shake:v=>shake=max(shake,v),splash:k=>{fxs.splash(min(1.3,k))},hurt:n=>hurtPlayer(n/PVE,{x:0,z:1},'dusme'),die:()=>damage(999,'dusme'),done:(n,t)=>{if(n>=800)account.reward(2048);if(net.mode)net.send('dalis',{n,t})}})
net.on('dalis',(d,from)=>{const q=team.peers.get(from);if(q&&Number.isFinite(+d?.n))notify(q.name+' '+Math.round(d.n)+' puanlık atladı.',2200)})
G.pvpCast=(o,d,m)=>{const a=pvp.cast(o,d,m),b=bomba?.cast(o,d,m);return a&&(!b||a.D<b.D)?a:b};G.fired=(k,m,e)=>pvp.fired(k,m,e);G.pvpMini=(g,z)=>pvp.mini(g,z);G.pvpOn=()=>pvp.on
// Harita: PvP'de yalnız takım, saklambaçta kimse. no: odadaki sıra, renk herkeste aynı
G.kisiler=()=>{if(!net.mode||sak?.on)return [];const L=[...team.peers.values()],sira=[net.pid,...L.map(q=>q.pid)].sort();return L.filter(q=>q.x?.z!=='esya'&&pvp.mates(q.pid)).map(q=>{const o=q.actor?.object.position,g=!!q.pose[8],z=q.x?.z,p=q.vis&&o?o:{x:q.pose[0],z:q.pose[2]};return {pid:q.pid,ad:q.name,no:sira.indexOf(q.pid),x:p.x-1000,z:p.z-1000,yon:q.actor?.object.rotation.y||0,burada:g&&!z,nerede:!g?'Kartal':z?(G.zones?.list.find(k=>String(z).startsWith(k.id))?.name||'içeride'):'',wp:Array.isArray(q.x?.wp)&&Number.isFinite(q.x.wp[0])&&Number.isFinite(q.x.wp[1])?q.x.wp:null}})}
G.mapOthers=()=>Array.from(team.peers.values()).filter(q=>q.pose[8]&&!(q.x?.z)&&pvp.mates(q.pid)).map(q=>q.pose)
G.onReady=E=>{kanat.hazir();const o=1000,add=(x,z,ry,h,n,t)=>{seats.push([x+o,z+o,ry,h+.0,n,t]);return seats.length-1};for(const q of E.seats)add(q[0],q[1],q[2],q[3]+.21,q[4],q[5]);for(const q of E.screens)tv.addLocal({slot:q.slot,name:q.name,point:[q.point[0]+o,q.point[1],q.point[2]+o],front:q.front,width:q.width,range:q.range,reach:q.slot==='g_mutfak'?2.3:3.6,zone:q.slot==='g_mutfak'?'mutfak':'salon'});tv.addLocal({slot:'g_hoparlor',name:'Balkon hoparlörleri',audio:true,point:[o-.6,1.4,o-5.95],spots:[[o-2.12,1.1,o-5.95],[o+.92,1.1,o-5.95]],front:[0,1],width:.5,range:9});G.speakerLevel=()=>tv.level()
 G.sitTag=()=>seat&&garden?seats[seat][5]||'':''
 {const C=G.F.COURT;arcade.buildGarden(scene,{hoop:{x:o+28,wall:o-14.55},court:[o+C.x0,o+C.x1,o+C.z0,o+C.z1],chest:[o-5.6,o-2.25,0]});G.H.rects.push([-6.1,-5.1,-2.6,-1.95,-1,.62,'sandik'],[27.85,28.15,-14.75,-14.45,-1,3.2,'pota'])}
 for(const [i,t] of E.toilets.entries()){const id=add(t.x,t.z,pi,.69,'Klozet','wc'),room='g'+(i+1);smell[room]=0;rooms[room]=t.x<-5?[o-9.2,o-5,o-13.4,o-10.9]:t.x<0?[o-5,o-3.6,o-11.5,o-9.45]:[o+2.4,o+6.7,o-13.4,o-11.1];const q={seat:id,room,node:'W',x:t.x+o,z:t.z+o,yaw:pi};const k=toilets.length;q.free=()=>!occupant[k]&&smell[room]<85;toilets.push(q)}
 for(const v of E.vanities)vanities.push({x:v.x+o,z:v.z+o});for(const b of E.beds)beds.push({x:b.x+o,z:b.z+o,y:b.y+.05,rot:pi,box:[b.box[0]+o,b.box[1]+o,b.box[2]+o,b.box[3]+o]});for(const q of E.showers)showers.push({x:q.x+o,z:q.z+o,from:{x:q.from.x+o,z:q.from.z+o}})
 stoves.push({x:E.spots.stove.x+o,z:E.spots.stove.z+o});sinks.push({x:E.spots.sink.x+o,z:E.spots.sink.z+o});wardrobes.push({x:E.spots.wardrobe.x+o,z:E.spots.wardrobe.z+o})}
function openFridgeMenu(){dial.open({title:'Buzdolabı',items:optionsFor({key:'fridge',label:'Buzdolabı',ic:'refrigerator',act:()=>{}}).slice(1)});clearInput()}
// Kaykay: elde tutunca binilir; hızlı ve kaygan sürüş, zıplayınca kickflip
let photo=false,shotFlag=false
const slideV={x:0,z:0}
const railPts=[];for(let i=28;i>=3;i--)railPts.push([8.91*cos(i*pi/28),-10.68*sin(i*pi/28)]);railPts.push([outer,turnZ],[outer,24],[9,24])
const skate=makeSkate({P,hero,chaos,bank,scores,settings:GS,model:heldModel,free:(x,z)=>free(x,z),duz:()=>!garden,gnd:(x,z)=>garden?basilan(x,z):0,rail:{pts:railPts,y:1.165},
 mods:{skate:()=>stats.mult.skate(),skateAccel:()=>stats.mult.skateAccel(),skateScore:()=>stats.perk('kaykay',20)?1.5:1,skateBal:()=>1-.02*Math.min(15,stats.lv?.('kaykay')||0)},
 bail(h,sp,why){hero.rotation.y=h;yaw=h;knock(max(2.4,min(7,sp*.9)));yere();startFall();shake=max(shake,.7);chaos.floatText(why,P.x,P.y+2,P.z,true)}})
bmxDur=()=>{if(bmx.on)bmx.stop(true);kanat.kes()}
// tekerlekten inince yaya düzenine geç; havada kalan `air` düşmeyi ve inişi bozar
function yere(){air=false;vy=0;jump.reset();jumpBase=basilan(P.x,P.z);if(fight.hp&&P.y-jumpBase<.6)P.y=jumpBase}
// ── BMX (v26): her haritada. İnince yere yatar, iki dakika sonra ya da yenisi çağrılınca kaybolur
const bmxRenk=()=>Array.isArray(GS.bmx)&&GS.bmx.length===3?GS.bmx:[0,3,4]
let bmxP=null,zincirN=0,bmxKuru=null
const bmx=makeBmx({P,hero,chaos,bank,scores,renk:bmxRenk,free:(x,z)=>free(x,z),gnd:(x,z)=>garden?basilan(x,z):0,
 yer:(x,z)=>garden&&/grass|leaf/.test(G.surface(x,z)||'grass')?.8:1,sinir:(x,z)=>garden?G.indoor(x,z)?4:17:z>0?4:9,
 mods:{hiz:()=>stats.mult.bmx(),zip:()=>stats.perk('bmx',15)?1.15:1,inis:()=>stats.perk('bmx',10)?5:0,usta:()=>stats.perk('bmx',20)},
 // Zemheri: yaratık yaklaşınca zincir atar, gecede en çok iki kez
 zincirAt:()=>{if(!garden||!G.korkuGece){zincirN=0;return false}if(zincirN>1||!G.zem||G.zem.st==='yok'||!(G.zem.uz<12)||!/[12]/.test(G.zDurum()))return false;zincirN++;return true},
 bail(h,sp,why){hero.rotation.y=h;yaw=h;fight.hp=max(1,fight.hp-10);fight.hurt=performance.now();knock(max(2.4,min(7,sp*.7)));yere();startFall();shake=max(shake,.7);chaos.floatText(why,P.x,P.y+2,P.z,true);bmxBirak()}})
const bmxRenkler=()=>['Kadro','Jant','Sele ve tutamak'].map((n,i)=>({label:n,icon:'spray-can',items:()=>['Fosforlu','Kırmızı','Mavi','Beyaz','Siyah','Turuncu','Mor','Yeşil','Pembe','Altın'].map((l,k)=>({label:l,icon:'circle-dot',sub:bmxRenk()[i]===k?'seçili':'',act:()=>{const r=[...bmxRenk()];r[i]=k;GS.bmx=r;saveGS();if(bmx.bis)bmx.bis.renkle(r);bmxP?.m.renkle(r);notify(n+': '+l.toLocaleLowerCase('tr'),1100)}}))}))
function bmxBirak(yer){
 bmxTopla();const q=yer||[P.x,P.y,P.z,hero.rotation.y],m=bisiklet(bmxRenk()),y=garden?basilan(q[0],q[2]):0;m.guncel({pd:bmx.S.pd,gd:.5});m.g.position.set(q[0],y+.06,q[2]);m.g.rotation.set(0,q[3],1.36,'YXZ');scene.add(m.g);bmxP={x:q[0],y,z:q[2],a:q[3],m,t:120,g:garden}
}
const bmxTopla=()=>{bmxP?.m.sil();bmxP=null}
function bmxParkStep(dt){if(bmxP&&((bmxP.t-=dt)<0||bmxP.g!==garden))bmxTopla()}
function bmxBin(aci){
 if(bmx.on){if(typeof aci==='number'){Object.assign(bmx.S,{h:aci,s:0,air:false,egim:0,eg:0});hero.rotation.y=yaw=aci}return}
 if(page!=='play'||!fight.hp||fallT||blackout||air)return
 if((pvp?.on||sak?.on||dol?.on)||raid?.on||bm.on||G.foot?.match?.on||masa?.seated||dalis?.on||garden&&(G.etk?.cur&&!G.etk.cur.bmx||G.fun?.run.on||G.riding))return notify('Önce süren işi bitir.',1400)
 if(kanat.on)return
 if(swim||garden&&G.zone)return notify('Burada bisiklete binilmez.',1400)
 if(task)endTask(true);if(seat)stand();if(skate.on)skate.stop(true);setAim(false);guardOff();closeMenu();if(first)first=false
 if(bmxP){if(Math.hypot(P.x-bmxP.x,P.z-bmxP.z)<2){hero.rotation.y=bmxP.a}bmxTopla()}else hero.rotation.y=yaw
 if(typeof aci==='number')hero.rotation.y=yaw=aci
 bmx.start();chaos.event('bmx',10,P);if(!store_.bmx){store_.bmx=1;try{localStorage.setItem('gz-bmx','1')}catch{}notify(dokunmatik?'Çubuk ileri pedal, geri fren, yana gidon. Zıpla: havada bir daha basınca ikinci zıplama. Havada çubuk, Vur ve Nişan hareket.':'W pedal, S fren, A/D gidon, Shift hızlı. Boşluk basılı tut, bırak: zıpla. Havada bir daha Boşluk: ikinci zıplama. Havada A/D, S/W ve fare tuşları hareket.',5200)}
}
const store_=Object.fromEntries(['bmx','kanat','kay'].map(k=>{try{return [k,+localStorage.getItem('gz-'+k)||0]}catch{return [k,0]}}))
function bmxIn(){
 const S=bmx.S;if(!bmx.on||S.air)return
 if(S.zincir){if(S.tak<0){S.tak=0;S.s=0}return}
 bmx.stop();const a=S.h;bmxBirak();for(const s of [1,-1,.5,2]){const x=P.x-cos(a)*.75*s,z=P.z+sin(a)*.75*s;if(free(x,z)){P.x=x;P.z=z;break}}
}
// ── kanat (v27)
const kanat=makeKanatOyun({P,hero,cam,scene,A,B,G,bank,chaos,scores,notify,fight,garden:()=>garden,basilan:(x,z)=>basilan(x,z),yaw:()=>yaw,setYaw(y,p){yaw=y;pitch=p},mod:()=>mode,gece:()=>mode===2,yagmur:()=>weather===1||weather===4,sakin:()=>calm.matches||GS.reduceMotion,
 disari:()=>P.z<0||P.x>9||kanat.on,gemiler:()=>updateCoast.gemiler,dede:(x,z)=>dip.son.yuzey(x,z),dedeDost:()=>dip.son.S.dost,dedeTepe:o=>dip.son.tepe(o),kuleTop:()=>G.poi.TOP,sutun:()=>{const S=G.F.SPIRE;return {x:S.x,z:S.z,y:G.F.ground(S.x,S.z)+TOPH}},kisi:id=>team.peers.get(id),
 mesgul:()=>page!=='play'||!fight.hp||!!fallT||!!blackout||!!task||!!dunk||!!swim||!!(pvp?.on||sak?.on||dol?.on)||!!raid?.on||bm.on||!!G.foot?.match?.on||!!masa?.seated||!!dalis?.on||skate.on||bmx.on||garden&&!!(G.zone||G.etk?.cur||G.fun?.run.on||G.riding)||G.busy,
 temiz(){if(seat)stand();guardOff();setAim(false);closeMenu();jump.reset();view=first=false;queued=0;swim=climbT=0;fight.swim=fight.climb=0;land=0},
 yon(h,p,dt){if(performance.now()-lastMove>900){const k=1-Math.exp(-dt*3.2);yaw+=Math.atan2(sin(h-yaw),cos(h-yaw))*k;pitch+=(p-pitch)*k}},
 yere(suda){if(suda){air=false;vy=0;jump.reset();jumpBase=basilan(P.x,P.z)}else yere();vx=vz=0;pitch=min(pitch,.3)},kos(v){air=false;vx=-sin(hero.rotation.y)*v;vz=-cos(hero.rotation.y)*v;land=1;footfall(true)},yuvarla(){rollT=.6;fight.roll=.6;air=false},
 birakDus(){const g=basilan(P.x,P.z);vx=vz=0;jump.reset();yumusak=true;air=true;jump.count=1;jump.y=max(.02,P.y-g);jump.org=0;jump.speed=0;jumpBase=g},
 dus(v){knock(v);yere();startFall()},warp:(x,z,y)=>pvpCtx.warp(x,z,y),salla:v=>shake=max(shake,v),sicra:k=>fxs.splash(min(1.3,k)),karart:fn=>fadeTo('Kartal',fn),reset:z=>{const s=kanat.oy.st;reset(z);kanat.oy.st=s;clearInput();force=true},
 gecti(h){if(h!=='G')return;account.reward(4);if(gStore&&!gStore.d.seen){gStore.d.seen=1;gStore.save()}},para:n=>{try{account.coins(n)?.catch?.(()=>{})}catch{}},
 ilk(){if(!store_.kanat){store_.kanat=1;try{localStorage.setItem('gz-kanat','1')}catch{}notify('Kanat sırtında. Yüksek bir kenardan dışarı zıpla, açılır.',4600)}}})
function kanatStep(dt,x,z){
 const fr=!!keys.Space||queued>0;queued=0;if(!kanat.step(dt,clamp(x,-1,1),clamp(z,-1,1),fr))return false
 if(kanat.on){pace=vx=vz=turn=0;vy=0;air=kanat.oy.st!=='vapur'&&kanat.oy.st!=='dede';gndS=jumpBase=garden?basilan(P.x,P.z):0;zoomLift=P.y}return true
}
let bmxZ=0
function bmxStep(dt,x,z){
 const S=bmx.S,su=garden&&G.ready&&G.water(P.x,P.z)
 if(garden&&G.zone||(pvp?.on||sak?.on||dol?.on)||raid?.on){bmx.stop(true);yere();return false}
 if(su&&P.y<su.w+.05&&(su.pool||su.depth>.4)){bmx.suya();yere();bmxBirak(bmxKuru);return false}
 if(!su&&!S.air)bmxKuru=[P.x,P.y,P.z,S.h]
 if(queued>0){queued=0;bmx.bosluk(true);bmxZ=.3}if(bmxZ>0&&(bmxZ-=dt)<=0)bmx.bosluk(false)
 if(view&&(x||z))toggle()
 bmx.step(dt,clamp(x,-1,1),clamp(z,-1,1),!!(keys.ShiftLeft||keys.ShiftRight||sprinting));if(!bmx.on)return true
 pace=abs(S.s);vx=-sin(S.h)*S.s;vz=-cos(S.h)*S.s;vy=S.vy;air=S.air;turn=0;if(!air&&chaos.player(P,pace)==='slip'){bmx.bail('Muz!');return true}
 if(performance.now()-lastMove>650&&pace>1&&!GS.reduceMotion)yaw+=Math.atan2(sin(S.h-yaw),cos(S.h-yaw))*min(1,dt*2.4)
 zoomLift=follow(zoomLift,P.y,dt,S.air?7:10);jumpBase=basilan(P.x,P.z);return true
}
function knock(power){slideV.x=-sin(hero.rotation.y)*power;slideV.z=-cos(hero.rotation.y)*power}
// Tut-fırlat: sağ tık basılı → nişan (yörünge önizlemesi, omuz üstü kamera), sol tık → fırlat
let aiming=false,aimZoom=0,aimLine=null
// kameradan nişangâh boyunca ilk engel: zemin, duvar, korkuluk camı, Alice, oyuncular, pota
const aimHit=new V()
function aimPoint(from){
 cam.getWorldDirection(aimDir);const o=cam.position,skip=Math.max(.2,(from.x-o.x)*aimDir.x+(from.y-o.y)*aimDir.y+(from.z-o.z)*aimDir.z),H=arcade.hoop,live=[],rb=chaos.rayBodies(cv1.copy(o).addScaledVector(aimDir,skip),aimDir,garden?90:34),lim=rb?skip+rb.D+.02:1e9;if(!garden){for(const n of rivals.list)live.push([n.pos.x,n.pos.z,.4,1.85]);for(const v of team.positions())if(!v[8])live.push([v[0],v[2],.42,1.85])}
 const inR=(x,z)=>x>-9.1&&x<9.05&&z>0&&z<24.2,start=inR(from.x,from.z)
 if(garden){for(let q=skip;q<140;q+=q<12?.07:q<40?.16:.4){if(q>=lim)return aimHit.copy(o).addScaledVector(aimDir,lim).clone();aimHit.copy(o).addScaledVector(aimDir,q);const {x,y,z}=aimHit;if(y<=G.y(x,z)+.02||G.solidAt(x,y,z)||GONENCIYIZ_ORTAK.onunde(x,y,z)||life.dog&&Math.hypot(x-life.dog.base.position.x,z-life.dog.base.position.z)<(life.dog.monster?1:.4)&&y<life.dog.base.position.y+(life.dog.monster?2.6:.9)||G.parts.some(p=>p.aim?.(x-1000,y,z-1000)))break}return aimHit.clone()}
 for(let q=skip;q<46;q+=q<12?.09:.22){if(q>=lim)return aimHit.copy(o).addScaledVector(aimDir,lim).clone();aimHit.copy(o).addScaledVector(aimDir,q);const {x,y,z}=aimHit;if(y<=.02){aimHit.y=.02;break}
  if(live.some(b=>Math.hypot(x-b[0],z-b[1])<b[2]&&y<b[3]))break
  if(H&&abs(z-H.board.z)<.1&&abs(x-H.board.x)<H.board.w&&abs(y-H.board.y)<H.board.h)break
  const i=inR(x,z);if(i!==start&&y<3.4&&!ok(x,z))break;if(i&&start&&(y>2.9||hit(walls,x,z,.02)))break
  }
 return aimHit.clone()
}
function throwVector(kind=bag.heldEntry().kind){
 const from=new T.Vector3(P.x-sin(yaw)*.38+cos(yaw)*.22,P.y+1.55,P.z-cos(yaw)*.38-sin(yaw)*.22),to=aimPoint(from),sp=chaos.throwSpeed(kind),vel=chaos.solve(from,to,sp||10);if(kind==='bowling'){const pist=bowling?.alanda();from.y=(pist?.22:.5)+P.y;vel.copy(to).sub(from).setY(0).normalize().multiplyScalar(pist?HIZ:sp)}
 return {from,vel,to,dir:vel.clone().normalize()}
}
// yakınlaştırma gücü: silaha göre
const ZOOM={...Object.fromEntries(Object.entries(GUNS).map(([k,g])=>[k,g.zoom])),sapan:1.6,kopuk:1.45,tabanca:1.4,basketbol:1.18}
const canAim=()=>page==='play'&&!task&&!seat&&!view&&fight.hp&&bag.heldEntry()?.type!=='melee'&&!skate.on&&!bmx.on&&!kanat.on
let adsK=0,adsZ=1.3
const adsStep=dt=>{if(aiming)adsZ=ZOOM[bag.heldEntry().kind]||1.3;adsK=follow(adsK,aiming?1:0,dt,aiming?13:16);if(adsK<.002)adsK=0;document.body.classList.toggle('ads',aiming)}
const adsFov=f=>{const z=1+(adsZ-1)*adsK;return 2*Math.atan(Math.tan(f*pi/360)/z)*180/pi}
const armed=()=>/throw|gun|squirt|bball/.test(bag.heldEntry()?.type)
function setAim(on){
 if(on===aiming)return;aiming=on
 if(on){aimZoom=zoom;zoom=Math.min(zoom,2.1);const k_=bag.heldEntry().kind;bank.play(k_==='sapan'?'slingpull':(GUNS[k_]||k_==='kopuk')?'magin':'rpg_cloth1',{vol:k_==='sapan'?.45:.14,rate:k_==='sapan'?1:1.6})}else{zoom=aimZoom||zoom}
 if(aimLine)aimLine.visible=on&&/throw|gun|squirt/.test(bag.heldEntry()?.type)
}
function aimUpdate(){
 if(aiming&&!canAim())setAim(false)
 else if(!aiming&&rmbOn&&!bm.on&&holdKind()==='aim')setAim(true)
 if(!aiming||G.riding)return
 if(armed())hero.rotation.y=yaw
 if(!aimLine){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(60*3),3));aimLine=new T.Line(g,new T.LineDashedMaterial({color:0xd4ff1e,dashSize:.12,gapSize:.08,transparent:true,opacity:.9,depthTest:false}));aimLine.renderOrder=9;aimLine.frustumCulled=false;scene.add(aimLine)
  const dot=new T.Mesh(new T.RingGeometry(.12,.17,24),new T.MeshBasicMaterial({color:0xd4ff1e,transparent:true,opacity:.85,depthTest:false,side:T.DoubleSide}));dot.rotation.x=-pi/2;dot.renderOrder=9;aimLine.add(dot);aimLine.userData.dot=dot}
 const kind=bag.heldEntry().kind;if(!/throw|gun|squirt/.test(bag.heldEntry().type)||GUNS[kind]){aimLine.visible=false;return}aimLine.visible=true;const {vel:v,from}=throwVector(kind==='kopuk'?'dart':kind==='sapan'?'tas':kind)
 const a=aimLine.geometry.attributes.position,p=from.clone();let n=0
 if(kind==='bowling'&&bowling.alanda()){const [k,x,z]=bowling.yol(from,v,a);for(let i=k;i<60;i++)a.setXYZ(i,x,.03,z);a.needsUpdate=true;aimLine.geometry.setDrawRange(0,k);aimLine.computeLineDistances();aimLine.userData.dot.position.set(x,.034,z);return}
 for(;n<60;n++){a.setXYZ(n,p.x,p.y,p.z);const dt=.035;p.addScaledVector(v,dt);v.y-=chaos.G*dt;if(p.y<0){n++;a.setXYZ(n<60?n:59,p.x,0.02,p.z);break}}
 for(let i=n;i<60;i++)a.setXYZ(i,p.x,Math.max(.02,p.y),p.z)
 a.needsUpdate=true;aimLine.geometry.setDrawRange(0,Math.min(60,n+1));aimLine.computeLineDistances();aimLine.userData.dot.position.set(p.x,Math.max(.03,p.y)+.02,p.z)
}
// bowling: nişan alırken kol geri çekilir, atınca öne savrulur
let bwl=null,bwlT=0,okEl=null,masaEl=null
function bowlKol(dt){
 {const o=arcade.dartEl;if(o)fight.el=okEl=o;else if(okEl){if(fight.el===okEl)fight.el=null;okEl=null}}
 {const m=masa?.seated&&seat&&fight.hp&&!gesture&&!task&&!fight.mop&&!emoteNow;if(m&&(!fight.el||fight.el===masaEl)){masaEl||={k:'masa',w:0,n:0,h:1};masaEl.n=masa.uzan;fight.el=masaEl}else if(masaEl){if(fight.el===masaEl)fight.el=null;masaEl=null}}
 const at=garden&&bwlT<=0&&bowling.nisanda();bwlT-=dt
 if(at&&(!fight.el||fight.el===bwl)){if(!bwl||bwl.n)bwl={k:'bow',w:0,n:0,h:1};bwl.w=min(1,bwl.w+dt*2.4);fight.el=bwl}
 else if(bwl&&bwlT<=0){if(fight.el===bwl)fight.el=null;bwl=null}
}
function toss(e){
 const t=performance.now()
 hero.rotation.y=yaw
 const {dir,from,vel}=throwVector()
 if(e.type==='squirt'){bank.play('squirt',{vol:.55});chaos.squirt(from,dir);GONENCIYIZ_ORTAK.su(from,dir);rivals.spray(from,dir);nextPunch=t+140}
 else{chaos.throwItem(e.kind,from,dir,vel);pvp?.thrown(e.kind,from,vel);scores.stat('throw');bank.play('swing2',{vol:.5});if(e.kind==='bowling'&&bwl){bwl.n++;bwl.h=0;bwlT=.85}else fight.foot={k:'firlat',t0:t,d:.52};nextPunch=t+430}
 bag.consume()
}
// v41: patlama, zıpzıp ve kanca oyuncuyu havaya atar; havada tuşlar savrulmayı az değiştirir
let savrul=0
function firlat(x,y,z,yum){
 if(!fight.hp||gmState.ghost||page!=='play'||seat||task&&!mobileTask()||fallT||menuDef||masa?.isOpen||dalis?.on||raid?.on||climbT>0||garden&&G.riding||(pvp?.frozen||sak?.frozen||dol?.on))return
 if(skate.on)skate.bail('Patladı');if(bmx.on)bmx.bail('Patladı');if(kanat.on)kanat.kes();if(bomba.kancada)bomba.kancaBirak()
 const k=swim?.4:1,g=basilan(P.x,P.z);vx=clamp(vx+x*k,-24,24);vz=clamp(vz+z*k,-24,24);savrul=1.1;const v=max(air?vy:0,0)*.4+y*k;if(swim&&v<6)return
 swim=0;fight.swim=0;jump.reset();jump.count=1;jump.y=max(.02,P.y-g);jump.org=jump.y;jump.speed=min(20,v);jumpBase=g;air=true;egilKilit=false;if(yum)yumusak=true
}
function kancaUc(v,dt){
 const n=Math.ceil(max(1,v.length()*dt/.12)),h=dt/n,dolu=(x,y,z)=>[.35,1,1.7].some(q=>garden?G.solidAt(x,y+q,z,.18):!!evHit(x,y+q,z,evHit.bolge(P))&&y+q>.05)||!garden&&evIc(P.x,P.z)&&y>.98
 let yol=0;for(let i=0;i<n;i++){for(const [e,q] of [['x',v.x*h],['z',v.z*h],['y',v.y*h]]){const o=P[e];P[e]+=q;const alt=basilan(P.x,P.z);if(P.y<alt&&alt-P.y<.5)P.y=alt;if(dolu(P.x,P.y,P.z)||P.y<alt-.01||!garden&&e!=='y'&&!evIc(P.x,P.z)&&!ok(P.x,P.z)){P[e]=o;if(e!=='y'&&!dolu(P.x+(e==='x'?q*4:0),P.y+1.1,P.z+(e==='z'?q*4:0))&&!dolu(P.x,P.y+h*8,P.z)){P.y+=h*8;yol+=h*8}}else yol+=abs(q)}}
 bomba.takildi(yol<v.length()*dt*.18?dt:-1);vx=v.x;vz=v.z;vy=v.y;pace=Math.hypot(vx,vz);air=true;hero.rotation.y=Math.atan2(-vx,-vz);jump.count=1;const g=basilan(P.x,P.z);jump.y=max(.02,P.y-g);jump.org=jump.y;jumpBase=g;zoomLift=follow(zoomLift,P.y,dt,14)
}
let walked=0
function physics(dt){
 if(dalis?.on)return dalis.step(dt)
 if(dol?.kare(dt)){vx=vz=vy=turn=0;pace=dol.hiz;air=false;queued=0;jumpBase=P.y;zoomLift=gndS=P.y;return}
 if(!fight.hp){dunk=null;jump.reset();air=false;clearInput();pace=vx=vz=vy=0;P.y=basilan(P.x,P.z);zoomLift=follow(zoomLift,P.y,dt,14);return}
 let visitors=team.positions().filter(v=>!v[8]);let open=!garden&&(abs(P.x-5.85)<1.76&&abs(P.z)<2.22||visitors.some(v=>abs(v[0]-5.85)<1.76&&abs(v[2])<2.22))
 slide=clamp(slide+(open?1:-1)*dt*3.7,0,1);slider.position.x=5.85-2.43*slide
 let sideNear=!garden&&(abs(P.x-9)<2.18&&abs(P.z-14.8)<1.78||visitors.some(v=>abs(v[0]-9)<2.18&&abs(v[2]-14.8)<1.78))
 sideSlide=clamp(sideSlide+(sideNear?1:-1)*dt*3.9,0,1);sideDoor.position.z=14.8-2.36*sideSlide
 const atSuite=(x,z)=>abs(x-9)<2.18&&abs(z-21.5)<1.78
 const suiteNear=!garden&&(atSuite(P.x,P.z)||visitors.some(v=>atSuite(v[0],v[2])))
 suiteSlide=clamp(suiteSlide+(suiteNear?1:-1)*dt*3.9,0,1)
 suiteDoor.position.z=21.5-2.36*suiteSlide
 let wcNear=!garden&&(visitors.some(v=>v[0]<2.97&&(abs(v[2]-14.8)<1.1||v[0]<1.25&&v[2]>12.6&&v[2]<17))||(abs(P.x-1.25)<1.78&&abs(P.z-14.8)<1.19)||(P.x<1.25&&P.z>12.6&&P.z<17))
 wcSlide=clamp(wcSlide+dt*(wcNear?4:-3),0,1);hinge.rotation.y=-pi*.5*wcSlide
 if(dunk)return dunkStep(dt)
 if(dip.kav.tutuldu){const b=dip.kav.tasi(dt,queued>0);queued=0;vx=vz=vy=pace=0;if(b?.bitti)yere();else{air=true;jump.count=1;jump.y=max(.02,P.y);jump.org=jump.y;jumpBase=0;zoomLift=follow(zoomLift,P.y,dt,9)}return}
 if(bomba?.kancada){const v=bomba.cekim(dt,queued>0);queued=0;if(v){kancaUc(v,dt);return}}
 if(ozel?.S.tut){const v=ozel.cekilme();queued=0;if(v){kancaUc(v,dt);return}}
 if(pukeT){vx=vz=pace=0;queued=0;return}
 if(fallT||blackout){
  // savrulma: düşerken gövde momentumla kayar
  const sp=Math.hypot(slideV.x,slideV.z)
  if(sp>.05){const nx=P.x+slideV.x*dt,nz=P.z+slideV.z*dt;if(free(nx,P.z))P.x=nx;else slideV.x*=-.3;if(free(P.x,nz))P.z=nz;else slideV.z*=-.3;const f=Math.exp(-dt*2.6);slideV.x*=f;slideV.z*=f}
  vx=vz=pace=0;queued=0;return}
 if(arr){keys={};queued=0}
 let x=joy[0]+(+!!keys.KeyD)-(+!!keys.KeyA),z=joy[1]+(+!!(keys.KeyW||keys.ArrowUp))-(+!!(keys.KeyS||keys.ArrowDown))
 if(ozel?.donuk){x=z=0;queued=0}
 if(bowling.nisanda()){bowling.falsoVer(x,dt);x=0}
 // Sarhoş yürüyüş: yalpalama, sendeleme, düşme
 const wob=T.MathUtils.smoothstep(drunk,.18,1)
 if(wob&&(x||z)){x+=sin(time.value*1.25)*.6*wob+sin(time.value*3.1)*.2*wob;z*=1-.15*wob}
 if(drunk>.5&&pace>.6&&Math.random()<dt*(drunk-.45)*.6){const s=Math.random()<.5?-1:1;vx+=cos(yaw)*2.4*s;vz-=sin(yaw)*2.4*s}
 if(drunk>.8&&pace>.4&&Math.random()<dt*(drunk-.72)*.25)startFall()
 yaw+=dt*2.05*((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))
 // kapı kanadı ya da eşya içine sıkışınca en yakın boşluğa kay
 if(!seat&&(!task||mobileTask())&&(!air||vy<0)&&!swim&&!climbT&&!free(P.x,P.z)){for(let k=1;k<1750;k++){const a=k*2.399,d=.06*Math.sqrt(k)*1.6,nx=P.x+cos(a)*d,nz=P.z+sin(a)*d;if(free(nx,nz)){const q=min(1,dt*9);P.x+=(nx-P.x)*q+(nx-P.x)/d*.004;P.z+=(nz-P.z)*q+(nz-P.z)/d*.004;break}}}
 if(menuDef||task&&!mobileTask()||seat||(pvp?.frozen||sak?.frozen||dol?.on)||raid?.frozen||garden&&G.dondur){queued=0;if((pvp?.frozen||sak?.frozen||dol?.on)||raid?.frozen||garden&&G.dondur){pace=vx=vz=0}return}
 if(garden&&G.riding){const q=queued>0;queued=0;if(view&&(x||z))toggle();const s=G.wild.ride(dt,clamp(x,-1,1),clamp(z,-1,1),!!(keys.ShiftLeft||keys.ShiftRight||sprinting),q);pace=s.pace;fight.hoof=walked;vx=-sin(hero.rotation.y)*pace;vz=-cos(hero.rotation.y)*pace;turn=0;air=false;walked+=pace*dt;if(pace>1&&performance.now()-lastMove>700&&!GS.reduceMotion)yaw+=Math.atan2(sin(hero.rotation.y-yaw),cos(hero.rotation.y-yaw))*min(1,dt*1.9);zoomLift=follow(zoomLift,P.y+(fight.zip?.1:.62),dt,10);gndS=zoomLift;jumpBase=P.y;return}
 if(kanat.on&&kanatStep(dt,x,z))return
 if(bmx.on&&bmxStep(dt,x,z))return
 if(skate.on){
  const su=garden&&G.ready&&!skate.S.air&&G.water(P.x,P.z);if(bag.heldEntry().kind!=='kaykay'||su&&(su.pool||su.depth>.5))skate.stop(true)
  else{if(queued>0){queued=0;skate.key('Space')}if(view&&(x||z))toggle();skate.step(dt,clamp(x,-1,1),clamp(z,-1,1),!!(keys.ShiftLeft||keys.ShiftRight||sprinting),yaw);if(!skate.on)return
   pace=skate.S.s;vx=-sin(skate.S.h)*pace;vz=-cos(skate.S.h)*pace;vy=skate.S.vy;air=skate.S.air;turn=0;walked+=pace*dt;if(!air&&chaos.player(P,pace)==='slip')skate.bail('Muz!')
   if(skate.S.grind||skate.S.hop||performance.now()-lastMove>900&&pace>1&&!GS.reduceMotion)yaw+=Math.atan2(sin(skate.S.h-yaw),cos(skate.S.h-yaw))*min(1,dt*(skate.S.grind?3:1.7))
   zoomLift=follow(zoomLift,P.y,dt,9);return}
 }
 if(x||z||queued>0)wave=gesture=0
 if(view&&(x||z||queued>0))toggle()
 let run=(keys.ShiftLeft||keys.ShiftRight||sprinting)&&!bomba?.agir;egilStep(run&&(x||z));let v=(swim?(run?2.6:1.55):sak?.hizi?sak.hizi:fight.egil?1.75*stats.mult.egil():guard.on?1.65:aiming&&armed()&&!air?2:peeing?.9:mopping?1.5:run?5.87:2.87)*gmState.speed*hizK*(ozel?ozel.yavas:1)*(pvp?.hizi||1)*(sak?.on?1:(1-.22*min(1,drunk))*(1-.12*min(1,high)))/max(1,Math.hypot(x,z)),accel=air?savrul>0?.9:5.8:x||z?16:22;if(ozel?.donuk)accel=.7;else if(!air&&ozel?.buzlar.length&&ozel.buzUst(P.x,P.z,P.y)>-1e8)accel*=.16;if(savrul>0)savrul-=dt
 vx=follow(vx,(x*cos(yaw)-z*sin(yaw))*v,dt,accel);vz=follow(vz,(-z*cos(yaw)-x*sin(yaw))*v,dt,accel)
 if(rollT>0){rollT-=dt;const f=hero.rotation.y,k=7.2*Math.min(1,rollT/.25+.35);vx=-sin(f)*k;vz=-cos(f)*k;fight.roll=rollT}else fight.roll=0
 if(footS.t>0){footS.t-=dt;const k=footS.v*Math.max(0,footS.t/footS.d)**.7;vx=-sin(footS.y)*k;vz=-cos(footS.y)*k}
 if(fight.foot?.k==='sev'&&(x||z||performance.now()-fight.foot.t0>2300))fight.foot=yanas=null
 if(yanas){const q=1-Math.exp(-dt*11),nx=P.x+(yanas.x-P.x)*q,nz=P.z+(yanas.z-P.z)*q;if(free(nx,nz)){P.x=nx;P.z=nz}if((yanas.t-=dt)<0)yanas=null}
 if(lunge>0){const f=lunge*dt;if(free(P.x-sin(yaw)*f,P.z))P.x-=sin(yaw)*f;if(free(P.x,P.z-cos(yaw)*f))P.z-=cos(yaw)*f;lunge=max(0,lunge-dt*15)}
 if(air&&kanat.el&&kanat.dene(x*cos(yaw)-z*sin(yaw),-z*cos(yaw)-x*sin(yaw)))return
 // korkuluğa dayanınca hız sıfırlanır; bu yüzden itilen yön esas alınır
 if(air&&!garden&&P.y>.45&&(x||z)){const ix=(x*cos(yaw)-z*sin(yaw))*v,iz=(-z*cos(yaw)-x*sin(yaw))*v,l=Math.hypot(ix,iz)||1,s=max(.34,l*dt);if(dalis?.over(P.x+ix/l*s,P.z+iz/l*s,ix,iz,vy))return}
 ilerle(dt)
 pace=Math.hypot(vx,vz);walked+=pace*dt
 const gnd=basilan(P.x,P.z),base=gndAt(P.x,P.z)
 if(chaos.player(P,pace)==='slip'){knock(max(3,pace*1.5));startFall();shake=max(shake,.7)}
 if(footS.t>-.3){hero.rotation.y=footS.y;turn=0;if(footS.t<=0){footS.t-=dt;vx*=.8;vz*=.8}}else if(ozel?.donuk)turn=0;else if(performance.now()<nextPunch-100||ozel?.tuttugu){hero.rotation.y=yaw;turn=0}else if(pace>.022){
  let diff=Math.atan2(-vx,-vz)-hero.rotation.y,d=Math.atan2(sin(diff),cos(diff))
  turn=clamp(d,-1,1);hero.rotation.y+=d*(1-Math.exp(-dt*17))
 }else turn=0
 land=max(0,land-dt*4.7)
 const inside=garden?G.ready&&G.roofed(P.x,P.z):P.z>-.48&&P.x<9.32,water=garden&&G.ready&&!(ozel?.buzlar.length&&ozel.buzUst(P.x,P.z,P.y)>-1e8)?G.water(P.x,P.z):null,tavan=inside&&max(.05,1.38-gnd+base)
 if(garden&&water&&!water.pool&&water.depth<1.2&&!air){const k=Math.exp(-dt*water.depth*3.2);vx*=k;vz*=k;if(pace>1&&Math.random()<dt*9)chaos.burst(P.x,water.w+.03,P.z,3,{color:'#dff4f2',s:.035,life:.5,g:9},1,1.6)}
 // ── su: yüzme, kenardan tırmanma, sıçrama
 if(climbT>0){
  // önce kenara yanaşır, eller taşta yükselir, sonra öne geçer. Sayılar avatar2.js tirmanPose ile aynı
  climbT-=dt;const u=1-max(0,climbT)/1.3,y0=T.MathUtils.smoothstep,k=y0(u,0,.15)*climbTo.yk+y0(u,.5,.94)*(1-climbTo.yk),h=climbTo.y-.34
  P.x=climbFrom.x+(climbTo.x-climbFrom.x)*k;P.z=climbFrom.z+(climbTo.z-climbFrom.z)*k;P.y=climbFrom.y+(h-climbFrom.y)*y0(u,0,.15)+.34*y0(u,.15,.55)
  if(u>.12&&!climbTo.su){climbTo.su=1;chaos.burst(P.x,swimW+.05,P.z,14,{color:'#e8fbff',s:.045,life:.7,g:9},1.3,2)}
  vx=vz=pace=0;queued=0;fight.climb=max(.01,+u.toFixed(2))
  if(climbT<=0){climbT=0;swim=0;P.y=gndAt(P.x,P.z);fight.climb=0;fight.swim=0}
  zoomLift=follow(zoomLift,P.y,dt,14);return
 }
 if(water&&(!air||vy<0&&P.y<water.w-.25)&&(water.pool||water.depth>(swim?1.12:1.3))){swimW=water.w;if(air){air=false;jump.reset();jumpBase=gnd}
  if(!swim){swim=1;const dv=max(-vy,dalV);dalD=dv>1.5?min(.85,dv*.14,water.pool?9:max(0,water.depth-1.2)):0;dalU=dalD?0:1;const v=dv+pace;chaos.burst(P.x,swimW+.05,P.z,Math.round(18+v*6),{color:'#e8fbff',s:.06,life:.9,g:9},2+v*.4,3+v*.5);chaos.splashFx?.();shake=max(shake,.15);chaos.event?.('splash',10,P)}
  if(queued>0){queued=0
   if(water.pool){const e=[[P.x-POOL.x0,-1,0],[POOL.x1-P.x,1,0],[P.z-POOL.z0,0,-1],[POOL.z1-P.z,0,1]].sort((a,b)=>a[0]-b[0])[0]
   if(e[0]<.75){climbT=1.3;climbFrom={x:P.x,y:P.y,z:P.z};climbTo={x:P.x+e[1]*(e[0]+.55),z:P.z+e[2]*(e[0]+.55),yk:(e[0]-.28)/(e[0]+.55)};climbTo.y=gndAt(climbTo.x,climbTo.z);hero.rotation.y=Math.atan2(-e[1],-e[2]);bank.play('rpg_cloth1',{vol:.4});return}}
   swimKick=.35;chaos.burst(P.x,swimW+.05,P.z,8,{color:'#e8fbff',s:.04,life:.6,g:9},1.2,1.6)
  }
  swimKick=max(0,swimKick-dt);dalV=0
  const target=swimW+(pace>.35?.04:-.2)+Math.sin(time.value*2.2)*.035+swimKick*.35
  // hızla düşen suya gömülür, sonra yüzeye çıkar
  if(dalU<1){const a=dalU;dalU=min(1,dalU+dt/1.05);P.y+=(target-dalD*sin(pi*dalU**.75)-P.y)*(1-Math.exp(-dt*16));if(a<.72&&dalU>=.72)chaos.burst(P.x,swimW+.05,P.z,12,{color:'#e8fbff',s:.045,life:.7,g:9},1.2,1.7)}
  else P.y+=(target-P.y)*(1-Math.exp(-dt*5));vy=0
  fight.swim=pace>.35&&dalU>.5?2:1;zoomLift=follow(zoomLift,P.y,dt,14)
  wakeT-=dt;if(pace>.35&&wakeT<0){wakeT=.07;chaos.bits.emit(P.x+(Math.random()-.5)*.5,swimW+.03,P.z+(Math.random()-.5)*.5,(Math.random()-.5)*.8,.8+Math.random()*.8,(Math.random()-.5)*.8,{color:'#e8fbff',s:.04,life:.5,g:9})}
  return
 }else if(swim){swim=0;P.y=gndAt(P.x,P.z);fight.swim=0}
 while(queued>0){
  queued--;if(bm.on&&jump.count)continue
  const jl=jump.launch(tavan);if(jl){land=0;air=true;bank.play(jl==='flip'?'swing2':'rpg_cloth1',{vol:.32,rate:1.2});if(jl==='flip'){hero.rotation.y=pace>.3?hero.rotation.y:yaw;fovKick=max(fovKick,3);chaos.event('backflip',15,P);scores.stat('flip')}else if(jump.count===2)account.reward(1)}
 }
 if(air){
  jump.rebase(jumpBase-gnd);jumpBase=gnd;const sp0=-jump.speed,landed=jump.advance(dt,tavan)
  P.y=gnd+jump.y;vy=jump.speed
  if(landed){
   const suda=water&&(water.pool||water.depth>1.3);air=false;savrul=0;stepDist=0;if(suda)dalV=sp0;else{land=1;footfall(true)}
   const yum=yumusak;yumusak=false;if(garden&&sp0>21&&!gmState.god&&!yum){const n=Math.round((sp0-19)*4.6);bank.play('impact_soft_heavy',{vol:.9});knock(1.5);startFall();fight.hitDir={x:0,z:0};fight.hitPow=1.6;damage(n,'npc');chaos.floatText('-'+n,P.x,P.y+1.6,P.z,true);shake=max(shake,.8)}
  }
 }else if(P.y-gnd>.32){
  // eşyanın kenarından adım atınca düşer
  jump.reset();jump.count=1;jump.y=jump.org=P.y-gnd;jumpBase=gnd;air=true;vy=0
 }else{
  jumpBase=gnd;P.y=follow(P.y,gnd,dt,P.y>gnd?13:20)
  stepDist+=pace*dt
  if(stepDist>(pace>4?1.12:.8)){stepDist=0;footfall()}
 }
 zoomLift=follow(zoomLift,P.y,dt,14)
}
function panelUp(){return sak?.isOpen||G.foot?.match?.open_||pvp?.isOpen||raid?.isOpen||bm.isOpen||masa?.isOpen}
const crossEl=document.createElement('div');crossEl.id='cross';crossEl.innerHTML='<svg viewBox="-60 -60 120 120" aria-hidden="true"></svg><span></span>';document.body.append(crossEl)
function crossDraw(){
 const k=GS.xStyle||'nokta',z=GS.xSize??1,g=(GS.xGap??1)*4*z,w=GS.xWidth??2,l=7*z,c=GS.xColor||'#ffffff',R=(x,y,a,b)=>`<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${c}"/>`
 const dot=`<circle r="${1.6*z+w*.3}" fill="${c}"/>`,arms=R(-w/2,-g-l,w,l)+R(-w/2,g,w,l)+R(-g-l,-w/2,l,w)+R(g,-w/2,l,w),ring=`<circle r="${g+5*z}" fill="none" stroke="${c}" stroke-width="${w}"/>`
 crossEl.firstChild.innerHTML={nokta:dot,arti:arms,artinokta:arms+dot,halka:ring+dot,tk:R(-w/2,g,w,l)+R(-g-l,-w/2,l,w)+R(g,-w/2,l,w)+dot,yok:''}[k]||dot
 crossEl.style.setProperty('--xo',GS.xOpacity??.9)
}
let crossT='';function crossPaint(){
 const on=!task&&!seat&&!view&&!fallT&&!blackout&&fight.hp&&!dial.active()&&!menuDef&&!photo&&!skate.on&&!bmx.on&&!kanat.on&&!skill.active&&!mini.active&&!dunk
 crossEl.classList.toggle('on',!!on);let t=target?icon(target.ic)+target.label:'';if(!target&&bag.heldEntry().type==='bball'&&dunkReady())t=jump.count===2?dk('Çift tıkla'):'Smaç: çift zıpla'
 if(t!==crossT){crossT=t;crossEl.lastChild.innerHTML=t}
}
// nişangâh açılması (her atış) ve isabet çarpısı (yalnız vurunca) ayrı
function crossKick(){crossEl.classList.remove('hit');void crossEl.offsetWidth;crossEl.classList.add('hit')}
const hitX=document.createElement('div');hitX.id='hitX';hitX.innerHTML='<i></i><i></i><i></i><i></i>';document.body.append(hitX)
function crossHit(head=false){hitX.className=head?'head':'';void hitX.offsetWidth;hitX.classList.add('go');bank.play(head?'headmark':'hitmark',{vol:head?.5:.34,jitter:.03})}
// vileda kovası tuvaletin boş köşesinde
let mopAt=null,mopping=false,mopSnd=0,mopMesh=null
function placeMop(){
 const free_=(x,z)=>!hit(objects,x,z,.24);let b=null,bs=-1;for(let x=-2.3;x<1.0;x+=.1)for(let z=12.85;z<16.8;z+=.1){if(!free_(x,z)||Math.hypot(x+1.15,z-15.075)<.85||Math.hypot(x-.255,z-16.32)<.75||Math.hypot(x+1.31,z-13.33)<1||Math.hypot(x-1.25,z-14.8)<1.15)continue;const wall=[[.34,0],[-.34,0],[0,.34],[0,-.34]].filter(([a,c])=>!free_(x+a,z+c)).length;if(wall>bs){bs=wall;b=[x,z]}}
 if(!b)b=[-2.05,16.5];mopAt={x:b[0],z:b[1]}
 const g=group(A,b[0],0,b[1]),red=new T.MeshStandardMaterial({color:'#b3202a',roughness:.4,side:T.DoubleSide}),st=new T.MeshStandardMaterial({color:'#c9ced4',metalness:.8,roughness:.3})
 const bk=new T.Mesh(new T.CylinderGeometry(.155,.12,.26,32,1,true),red);bk.position.y=.13;const bt=new T.Mesh(new T.CircleGeometry(.12,32),red);bt.rotation.x=-pi/2;bt.position.y=.012;const rm=new T.Mesh(new T.TorusGeometry(.156,.008,8,36),red);rm.rotation.x=pi/2;rm.position.y=.26;const wt=new T.Mesh(new T.CircleGeometry(.143,32),new T.MeshStandardMaterial({color:'#6f8f96',roughness:.05,metalness:.1}));wt.rotation.x=-pi/2;wt.position.y=.17;const wr=new T.Mesh(new T.CylinderGeometry(.09,.06,.09,20,1,true),new T.MeshStandardMaterial({color:'#e9e6dc',roughness:.6,side:T.DoubleSide}));wr.position.set(0,.235,0);const hd=new T.Mesh(new T.TorusGeometry(.158,.0045,6,30,pi),st);hd.position.y=.25;hd.rotation.set(.9,0,0);g.add(bk,bt,rm,wt,wr,hd);g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
 mopMesh=group(g,0,.19,0);heldModel('vileda',mopMesh);mopMesh.scale.set(.62,.95,.62);mopMesh.rotation.set(.1,0,.12);objects.push([b[0]-.13,b[0]+.13,b[1]-.13,b[1]+.13])
}
function mopStep(dt){
 const on=bag.heldEntry().kind==='vileda';if(mopMesh)mopMesh.visible=!bag.has('vileda');mopping=on&&(mouseHeld||!!keys.KeyH)&&!task&&!seat&&!air&&!fallT&&!menuDef&&!dial.active()&&fight.hp>0;fight.mop=mopping;if(!mopping)return
 hero.rotation.y=yaw;const a=time.value*7.5,x=P.x-sin(yaw)*(.72+.2*sin(a))+cos(yaw)*(.1+.16*cos(a*.5)),z=P.z-cos(yaw)*(.72+.2*sin(a))-sin(yaw)*(.1+.16*cos(a*.5)),q=currentMud().mop(x,z,.24,dt)
 mopSnd-=dt;if(mopSnd<0){mopSnd=.42;bank.play('mop',{vol:q.touch?.75:.35})}
 if(q.touch&&Math.random()<dt*20)chaos.bits.emit(x,.04,z,(Math.random()-.5)*1.2,.5+Math.random()*.6,(Math.random()-.5)*1.2,{color:'#dff2f7',s:.02,life:.4,g:9,d:.5})
 if(q.done){for(let i=0;i<q.done;i++)chaos.event('mop',4,{x,y:.3,z});const r=roomAt(P.x,P.z);if(r)smell[r]=max(0,smell[r]-1.2*q.done);if(!currentMud().count()){bank.play('ui_confirmation_001',{vol:.5});notify('Tertemiz oldu.',1600)}}
}
// skor tabloları: her mini oyunun yanında
let boardsUp=false
function placeBoards(){
 if(boardsUp||!arcade.hoop)return;boardsUp=true;scene.updateMatrixWorld(true)
 const n=new V(0,0,-1);boards.add('basket',new V(1.46,1.95,-.075),n,1.7) // potanın yanındaki cam
 boards.mount('dart',6.8,1.78,2.0,1,0,1);boards.mount('sarma',3.72,1.95,1.3,0,-1,1.15)
 const t=toilets[0];boards.mount('ikinma',t.x,1.95,t.z-.34,-1,0,.62,3,false);boards.mount('pompa',t.x,1.95,t.z+.34,-1,0,.62,3,false)
 const s0=showers[0];boards.mount('dus',s0.x+.35,1.85,s0.z,-1,0,.8,3)
}
// ukulele: Karplus–Strong tel, pentatonik cümle
// Ezgi tohumdan kurulur: odadaki herkes aynı cümleyi, uzaklığa göre kısılmış duyar
let ukT=0,ukB=null
function ukulele(){
 if(performance.now()<ukT||air||task||seat)return;ukT=performance.now()+3500;const n=1+Math.floor(Math.random()*9998)
 fight.el=ukB={k:'uku',w:1,n,h:1};vx=vz=0;ukB.sus=ukuCal(n,P)
}
function ukuCal(tohum,yer){
 const uz=Math.hypot(yer.x-P.x,yer.z-P.z);if(uz>28)return null;let s=tohum;const R=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<4;i++)R()
 const p0=yer;for(let i=0;i<6;i++)setTimeout(()=>chaos.floatText('♪',p0.x+(Math.random()-.5),p0.y+1.9,p0.z+(Math.random()-.5)),i*520)
 if(!ac)return null;const ana=ac.createGain();ana.gain.value=1/(1+uz*.28);ana.connect(ac.destination)
 const sr=ac.sampleRate,sc=[392,440,523.25,587.33,659.25,783.99,880],pick=[];let k=2;for(let i=0;i<13;i++){pick.push(k);k=clamp(k+Math.floor(R()*5)-2,0,6)}
 pick.forEach((n,i)=>{const N=Math.round(sr/sc[n]),L=Math.floor(sr*1.5),b=ac.createBuffer(1,L,sr),d=b.getChannelData(0);for(let j=0;j<N;j++)d[j]=Math.random()*2-1;for(let j=N;j<L;j++)d[j]=(d[j-N]+d[j-N+1>=0?j-N+1:0])*.4975;const q=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=3600;q.buffer=b;g.gain.value=.22*(GS.sfx??1);q.connect(f).connect(g).connect(ana);q.start(ac.currentTime+i*.235+(i%2?.03:0))})
 return()=>ana.gain.setTargetAtTime(0,ac.currentTime,.08)
}
// kısa süre elde tutulan şey (ahize). Ukulele ile aynı yerden biter
function elTut(k,ms){if(air||task||seat)return;ukT=performance.now()+ms;fight.foot=null;vx=vz=0;fight.el=ukB={k,w:1,n:0,h:1}}
// yürüyünce, vurulunca ya da cümle bitince elden bırakılır
function ukBak(){if(!ukB)return;const erken=pace>.6||air||swim||task||seat||!fight.hp||fight.el!==ukB;if(erken||performance.now()>ukT-150){if(erken){ukB.sus?.();ukT=0}if(fight.el===ukB)fight.el=null;ukB=null}}
let gBoards=false
function placeG(){gBoards=true;const a=(g,x,y,z,nx,nz,w,l)=>{boards.add(g,new V(x+1000,y,z+1000),new V(nx,0,nz),w,l).garden=true};a('futbol',-.8,2.2,13.0,0,-1,2.1,true);a('poligon',40.6,1.95,16.62,0,1,1.7,true);a('strike',bowling.PANO.x,1.72,bowling.PANO.z-.01,0,1,1.45,false)}
crossDraw();placeMop()
function hud(){
 bag.paint($('belt'));{const j=(jump.flip?'—':['2 sıçrama','1 sıçrama','Takla'][jump.count]);if($('jumpMode').textContent!==j)$('jumpMode').textContent=j;$('jumpMode').hidden=!air}
 // istemler prompts() içinde
 const hp=fight.hp

 {const h=bag.heldEntry();const t=(h.kind==='gear'?gearName():kinds[h.kind].name)+(h.left!=null?' %'+Math.round(h.left*100):'');if($('held').textContent!==t)$('held').textContent=t}
 $('reticle').hidden=currentGear()!==3||!!task||!!seat;$('down').hidden=hp>0
 $('damage').style.opacity=flash>0?1:0
$('down').style.visibility=(pvp?.on||sak?.on||dol?.on)||raid?.on?'hidden':''
 if(hp===0&&!raid?.on)$('down').textContent='Yeniden doğuyorsun · '+max(1,Math.ceil((respawn-performance.now())/1000))
 if(garden&&Math.hypot(P.x-BAG[0],P.z-BAG[1])<2.6)$('held').textContent='Antrenman · '+bagHp+' / 100'

 let place=garden?G.place(P.x,P.z):P.x>9?'Yan teras':P.z<0?'Kartal · 34. Kat':P.z<8?'Salon':P.z>17?(P.x<1?'Ebeveyn banyosu':'Yatak odası'):P.x<1.25?(P.z<12.6?'Antre':'Tuvalet'):P.x>4?'Bilgisayarlı oda':'Koridor'
 if($('place').textContent!==place)$('place').textContent=place
 $('flight').hidden=garden||P.z>-.7||view
 $('view').hidden=garden||P.z>-.7
 const scenic=view?'V · Karaktere dön':'V · Manzara'
 if($('view').textContent!==scenic)$('view').textContent=scenic
 prompts();meters()
 {const active=garden||gl?null:circuits.find(q=>Math.hypot(P.x-q.lamp.parent.position.x,P.z-q.lamp.parent.position.z)<4.75)
 let f=active&&!active.on?'brightness(.77) ':''
 if(!gl&&(haze>0||drunk>.05))f+='saturate('+(1+haze*.5).toFixed(2)+') blur('+(calm.matches?0:haze*1.4+drunk*1.2).toFixed(2)+'px) hue-rotate('+(haze*25*sin(time.value*.5)).toFixed(0)+'deg)'
 canvas.style.filter=f||'none'}
 $('fade').style.opacity=blackout?min(1,blackout<1.7?blackout/1.4:(3.4-blackout)/1.5):0
 // Gizli ödül: gece terasta denize bakmak
 if(!garden&&P.z<-1.5&&mode===2&&pace<.05&&!seat&&!task){stare+=1/60;if(stare>20&&!account.has(1024))account.reward(1024)}else stare=0
}
const glide=new V(),pivot=new V(),back=new V(),probe=new V()
const occluders=[...walls,[8.9,9.1,8,13.64],[8.9,9.1,15.96,20.34],[8.9,9.1,22.66,24],icebox.bounds,[-8.92,-7.98,1.21,6.8]]
let shotRel=0,charge=0,chargeT=0,charging=false,emoteNow=null,taskOrbit=false,introT=0,bars=1,lensWet=0,lensFrost=0
let shoulderK=0
const islak=islaklik();islak.ekle(...stone.map(material))
let islakG=false
const introLen=5.2,sunWorld=new T.Vector3()
const introSon=()=>cam.aspect<.86?[.55,2.37,-4.4,0,-.25,66]:[0,2.23,-4.4,0,-.156,56]
// İlk giriş: 14 saniyelik sahne. Davetle gelen, hareketi azaltan ve daha önce gören kısa açılışı görür.
const ilk=makeAcilis({T,scene,marti:mrt.model,vurus(){bank.play('impact_soft_heavy',{vol:.7,rate:.7});davul()},bitti(){introT=introLen}})
let ilkSor=!!gl
function ilkBak(){
 if(!ilkSor||!document.querySelector('#load.ldOut'))return
 ilkSor=false;let gordu=true;try{gordu=!!localStorage.getItem('gonenciyiz.acilis');localStorage.setItem('gonenciyiz.acilis','1')}catch{}
 if(gordu||page!=='intro'||GS.reduceMotion||dialog.open||/[#&]oda=/.test(location.hash))return
 sound();ac?.resume().catch(()=>{});ilk.basla()
}
function ilkGec(e){if(!ilk.S.on||page!=='intro')return;sound();ac?.resume().catch(()=>{});if(ilk.gec()){e.preventDefault();e.stopPropagation()}}
addEventListener('pointerdown',ilkGec,true)
// logonun oturduğu tek vuruş: alttan inen ton ve kısa hışırtı
function davul(){
 if(!loud||!ac||ac.state!=='running')return
 const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),s=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createGain()
 o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(38,t+.32);g.gain.setValueAtTime(.55,t);g.gain.exponentialRampToValueAtTime(.001,t+1.1);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1.15)
 s.buffer=ac.noise;f.type='bandpass';f.frequency.value=1500;h.gain.setValueAtTime(.16,t);h.gain.exponentialRampToValueAtTime(.001,t+.3);s.connect(f).connect(h).connect(ac.destination);s.start(t);s.stop(t+.32)
}
function camera(dt){
 shade.visible=hero.visible=true

 if(page==='flight'){flyCamera(dt);return}
 if(page==='konsol'&&konsol.kamera(cam,dt)){hero.visible=shade.visible=false;fovBase=cam.fov;return}
 if(page==='intro'){
  // Açılış: siyahtan açılan, denizden içeri süzülen yavaş pan; sonra el kamerası nefesi
  ilkBak()
  if(ilk.S.on){ilk.kare(cam,dt,introSon());return}
  introT=min(introLen,introT+dt)
  const k=introT/introLen,e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2,sway=time.value
  cam.fov=T.MathUtils.lerp(34,cam.aspect<.86?66:56,e);cam.updateProjectionMatrix()
  cam.position.set((cam.aspect<.86?.55:0)+(1-e)*.9,(cam.aspect<.86?2.37:2.23)+(1-e)*.55+Math.sin(sway*.7)*.012,-4.4+(1-e)*1.4)
  cam.rotation.set((cam.aspect<.86?-.25:-.156)*e+(1-e)*.06+Math.sin(sway*.53)*.004,(1-e)*.62+Math.sin(sway*.41)*.006,Math.sin(sway*.37)*.003*e,'YXZ')
  return
 }
 if(dalis?.cam(cam,dt,yaw,pitch)){shade.visible=false;return}
 if(kanat.kamera(cam,dt,yaw,pitch)){shade.visible=false;smoothedDistance=3.5;fovBase=cam.fov;return}
 if(garden&&G.zone?.kamera?.(cam,dt)){hero.visible=shade.visible=false;fovBase=cam.fov;return}
 if(dip.kav.tutuldu&&P.y>2&&!first){const b=dip.kav.uzaklik(dt);hero.visible=true;shade.visible=false;cam.position.set(P.x+sin(yaw)*cos(pitch)*b,max(1.2,P.y+1.5+sin(pitch)*b),P.z+cos(yaw)*cos(pitch)*b);if(cam.position.z>-.6)cam.position.z=-.6;cam.rotation.set(-pitch,yaw,0,'YXZ');cam.fov=70;cam.updateProjectionMatrix();smoothedDistance=3.5;fovBase=cam.fov;return}
 {const k=dol?.kamera(cam,dt);if(k){hero.visible=k===2;shade.visible=false;fovBase=cam.fov;first=false;smoothedDistance=3.5;return}}
 if(sak?.kamera(cam,dt)){hero.visible=shade.visible=Math.hypot(cam.position.x-P.x,cam.position.z-P.z)>1.2;fovBase=cam.fov;return}
 if(arcade.kamera(cam,dt)){shade.visible=hero.visible=false;fovBase=cam.fov;return}
 if(bowling.kamera(cam,dt)){shade.visible=hero.visible=Math.hypot(cam.position.x-P.x,cam.position.z-P.z)>1.1;fovBase=cam.fov;return}
 // Patlama kamerası: yukarıdan dönerek etrafa saçılanı gösterir
 if(!fight.hp&&deathCause==='poop'){hero.visible=shade.visible=false;const a=time.value*.4;cam.position.set(deathAt.x+sin(a)*4.2,gndS+3.1,deathAt.z+cos(a)*4.2);cam.lookAt(deathAt.x,gndS+.4,deathAt.z);cam.fov=62;cam.updateProjectionMatrix();return}
 egK=follow(egK,fight.egil?1:0,dt,11);const drop=(task===7?-1.15:sitOffset(seat))-.62*egK
 if(!task&&!seat)taskOrbit=false
 if((task===1||mobileTask()&&seat)&&!taskOrbit){
  const a=hero.rotation.y,side=sin(a),front=cos(a)
  const close=(x,z)=>cam.position.set(P.x+x*front-z*side,1.61+drop+gndS,P.z-x*side-z*front)
  if(task===1)close(-.48,.99);else close(-.86,1.13)
  if(camHit(cam.position.x,cam.position.y,cam.position.z,.18)||!garden&&cam.position.z<.19)close(.86,.95)
  if(task===1)cam.lookAt(P.x-.355*side,1.233+drop+gndS,P.z-.355*front)
  else cam.lookAt(P.x-.18*side,1.404+drop+gndS,P.z-.18*front)
  cam.fov=task===1?(cam.aspect<.86?48:33):cam.aspect<.86?65:48;cam.updateProjectionMatrix()
  return
 }
 gndS=follow(gndS,basilan(P.x,P.z),dt,13)
 const SV=pvp?.view()||sak?.view();if(SV){pivot.set(SV.x,SV.y+1.45,SV.z);first=false}else pivot.set(P.x,(1.29+drop)*gmState.scale+gndS+(zoomLift-gndS)*.79-.048*land-(fallT?.9*min(1,fallT*1.5)*(fallT<2.4?1:max(0,(3.1-fallT)/.7)):0),P.z)
 if(!first&&!view&&!seat&&!task&&page==='play'){let k=(GS.shoulder??1)*(skate.on||bmx.on?.25:aiming||charging||guard.on?.62:.46);const side=Math.sign(k)||1;while(abs(k)>.05&&camHit(pivot.x+cos(yaw)*(k+.16*side),pivot.y,pivot.z-sin(yaw)*(k+.16*side),.05))k-=.08*side;shoulderK=follow(shoulderK,k,dt,12)}else shoulderK=follow(shoulderK,0,dt,9)
 pivot.x+=cos(yaw)*shoulderK;pivot.z-=sin(yaw)*shoulderK;pivot.y+=abs(shoulderK)*.42
 if(glide.lengthSq()>9)glide.set(0,0,0);pivot.add(glide);glide.multiplyScalar(Math.exp(-dt*9))
 back.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch))
 if(sak?.boy){first=false;pivot.y-=max(0,1.3-max(.95,sak.boy*.8))}
 let dist=(seat?2.31:!garden&&P.z>7.9?min(zoom,2.48):zoom)*(G.riding?1.75:bmx.on?1.2:1)
 if(!first&&!view)for(let k=.12;k<dist;k+=.065){
  const a=probe.copy(pivot).addScaledVector(back,k)
  if(a.y<gndAt(a.x,a.z)+.18||camHit(a.x,a.y,a.z,.145)||(!garden&&(
   a.z>-.12&&a.x<9.03&&a.y>3.28||
   abs(a.z)<.16&&slide<.81||
   abs(a.x-9)<.15&&a.z>8&&(a.z>17?suiteSlide:sideSlide)<.82||
   a.x>4.02&&a.x<7.2&&a.z>7.04&&a.z<8&&a.y>1.77||
   a.z>16.89&&a.z<17.94&&a.x>3.68&&a.x<8.3
  ))){dist=max(.08,k-.13);break}
 }
 smoothedDistance=min(dist,follow(smoothedDistance,dist,dt,8))
 let fov=(view?68:first?72:58+max(0,(bmx.on?min(12,pace):pace)-2.87)*1.84)+GS.fov
 const drift=calm.matches?0:min(1.4,haze+drunk*.9)
 adsStep(dt);fovBase=follow(fovBase,fov+drift*(3.8+2.6*sin(time.value*1.56))+fovKick,dt,7);cam.fov=adsFov(fovBase);cam.near=first||view||smoothedDistance<1.3?.055:.11;cam.updateProjectionMatrix();fovKick=max(0,fovKick-dt*14)
 if(view){hero.visible=shade.visible=false;cam.position.set(0,2.57,-10.97)}
 else if(first||smoothedDistance<.96){hero.visible=shade.visible=fpGun();cam.position.set(P.x,1.68+drop+zoomLift-.061*land,P.z)}
 else cam.position.copy(pivot).addScaledVector(back,smoothedDistance)
 const sway=calm.matches?0:drunk
 cam.rotation.set(-pitch+drift*.009*sin(time.value*1.6)+sway*.035*sin(time.value*.7),yaw+sway*.04*sin(time.value*.43),drift*.018*sin(time.value*1.16)+sway*.09*sin(time.value*.85)+(fallT?.25*min(1,fallT*2):0),'YXZ')
 if(shake>0&&!calm.matches&&!GS.reduceMotion&&GS.shake>0){const a=shake*shake*.09*GS.shake;cam.position.x+=(Math.random()-.5)*a;cam.position.y+=(Math.random()-.5)*a;cam.position.z+=(Math.random()-.5)*a;cam.rotation.z+=(Math.random()-.5)*a*.6}
 shake=max(0,shake-dt*2.6)
}
onresize=()=>{resize();konsol.boyut();force=true}
let fovBase=58
const portalVolume=new T.Frustum(),viewProjection=new T.Matrix4()
const patioWindow=new T.Box3(new V(-9,0,-.15),new V(9,3.6,.15))
const bedroomWindow=new T.Box3(new V(8.85,0,8),new V(9.1,3.6,24))
function outsideVisible(){

 const q=cam.position
 if(q.z<0||q.x>8.89||page==='flight')return true
 cam.updateMatrixWorld();portalVolume.setFromProjectionMatrix(viewProjection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 return (q.z<11&&portalVolume.intersectsBox(patioWindow))||(q.z>7.8&&q.z<24.3&&portalVolume.intersectsBox(bedroomWindow))
}
// Depth-tested rainfall is confined to the outside of the apartment.
const rainMaterial=new T.MeshBasicMaterial({color:0xb5d4e4,transparent:true,opacity:.39,depthWrite:false})
const drops=new T.InstancedMesh(new T.BoxGeometry(.009,.28,.009),rainMaterial,gl?2600:370),drop=new T.Object3D()
const snow=gl?snowField(scene):null
const rainField=Array.from({length:drops.count},()=>[Math.random(),Math.random(),Math.random()])
const tint=new T.Color(0xb9d9e9)
for(let i=0;i<drops.count;i++)drops.setColorAt(i,tint)
drops.frustumCulled=false;scene.add(drops)
function rain(){
 drops.visible=weather===1||weather===4||weather===3&&!gl
 if(!drops.visible)return
 const snow=weather===3,storm=weather===4
 rainMaterial.opacity=snow?.92:.39;rainMaterial.color.set(snow?0xffffff:0xb5d4e4)
 drop.scale.set(snow?3.2:1,snow?.1:storm?1.3:1,snow?3.2:1)
 let n=0;drop.rotation.z=snow?0:storm?.42:.18
 for(const [a,b,c] of rainField){
  const x=cam.position.x+(a*22+time.value*(snow?.4:storm?5.5:1.95)+(snow?.35*sin(time.value*.8+b*30):0))%22-11,z=cam.position.z+c*25-12.5
  if(garden?G.ready&&G.roofed(x,z):z>0&&x<9.1&&x> -9.1&&z<24.1)continue
  const y=(15*b+150000-time.value*(snow?1.3:storm?17:11))%15-7.5+cam.position.y
  if(cam.position.y>-20&&y<gndAt(x,z)+.08)continue
  drop.position.set(x,y,z);drop.updateMatrix();drops.setMatrixAt(n++,drop.matrix)
 }
 drops.count=n;drops.instanceMatrix.needsUpdate=true
}
// envanter duraklatma menüsünden açıldıysa kapanınca menüye dönülür
var fromMenu=false
const gTop=()=>({ultra:1.15,yuksek:1,orta:.8,dusuk:.6})[GS.preset]||1;let gQ=1
let resCeil=9,goodRun=0,shadowLazy=false,shadowTick=0,trimmed=false
// gözle seçilmeyen küçük parçalar gölge geçişinde çizilmez
function trimShadows(){
 trimmed=true;const v=new T.Vector3();scene.updateMatrixWorld()
 scene.traverse(o=>{
  if(!o.isMesh||!o.castShadow||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry)return
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
  if(o.geometry.boundingSphere.radius*o.getWorldScale(v).length()/1.732<.045)o.castShadow=false
 })
}
let prev=performance.now(),acc=0,step=1/120,lastDraw=0,total=0,frameCount=0,quality=860,prDene=null,prKilit=0
if(!gl)r.quality(1360)
function frame(now){
 requestAnimationFrame(frame)
 bag.burn()
 if(document.hidden){prev=now;return}

 const networked=team.active()&&net.mode!=='local' // botlarla tek kişilik maç duraklatılabilir
 if(page==='konsol'){if(!fight.hp||garden)start();else if(konsol.dur()&&!networked){prev=now;return}} // TV'de başka oyun var: ekran kartı onun
 if(networked&&page==='pause'&&!force&&now-lastDraw<40)return
 if(!networked&&!force&&!(account.modal()&&(drunk+high>.02||gmState.disco))&&((account.modal()||page==='pause'||dialog.open)||(!gl&&page==='intro'&&now-lastDraw<96)))return
 const dt=min(.18,max(.0001,(now-prev)*.001));prev=lastDraw=now;force=false
 if(networked||page!=='tv'&&page!=='pause')time.value+=dt
 xmas.update(dt,mode===2);boards.update();if(page==='play'&&!garden)placeBoards();if(garden&&G.ready&&!gBoards)placeG();boards.visible(!garden)
 if(gl&&page==='play'){
  total+=dt;frameCount++
  if(total>2.7){
   // iniş hızlı, çıkış temkinli: çözünürlük eşik etrafında gidip gelmez (her değişim takılma yaratır)
   const fps=frameCount/total,pixels=r.getPixelRatio(),ideal=min(devicePixelRatio,1.6,2000/innerWidth)*GS.res,low=min(.66,ideal)
   let target=min(ideal,max(low,pixels))
   // yük işlemcideyse çözünürlük düşürmek yalnız görüntüyü bozar: işe yaramayan düşüş geri alınır, bir süre denenmez
   if(prDene){if(fps<prDene.fps*1.06){target=min(ideal,prDene.pr);prKilit=60}prDene=null}
   else if(prKilit>0)prKilit--
   if(fps<37){if(!prKilit&&pixels>low+.03){prDene={fps,pr:pixels};target=max(low,pixels-.14);resCeil=pixels}goodRun=0}
   else if(fps>56){if(++goodRun>=4&&pixels+.07<resCeil){target=min(ideal,pixels+.07);goodRun=0}else if(goodRun>40){resCeil=9;goodRun=0}}
   else goodRun=0
   if(abs(target-pixels)>.03)r.setPixelRatio(target)
   shadowLazy=fps<48;streamer.yuk+=fps<44?.34:fps>57?-.1:0
   // orman yoğunluğu: önayar tavanı, kare hızına göre iner çıkar
   if(garden){const top=gTop();if(fps<37)gQ=max(.5,min(gQ,top)-.12);else if(fps>56&&gQ<top)gQ=min(top,gQ+.04);gQ=min(gQ,top);G.setQuality(gQ)}
   total=frameCount=0
  }
 }
 if(page==='play'&&!trimmed)trimShadows()
 r.shadowMap.autoUpdate=!shadowLazy;if(shadowLazy&&(shadowTick^=1))r.shadowMap.needsUpdate=true
 const sim=freeze>0?0:dt*(gmState.slow?.5:1);titret(freeze);freeze=max(0,freeze-dt)
 if(impactAt&&now>=impactAt)impact()
 if(networked&&page!=='play'&&page!=='intro'&&page!=='flight'){
  updateSocial(sim)
  dol?.kare(sim)
  if(!task&&!seat&&air){
   if(jump.advance(sim,!garden&&P.z>-.48&&P.x<9.32&&1.38)){air=false;land=1}
   P.y=basilan(P.x,P.z)+jump.y;vy=jump.speed
  }
  if(!fight.hp&&!srv()&&(raid?.on?raid.mayRevive():pvp?.on?pvp.mayRevive():now>respawn))revive()
 }
 if(page==='play'){
  if(punchQueue&&now>=nextPunch){
   if(now>nextPunch+230||currentGear()!==chainGear||!fight.hp||task||seat||fallT)punchQueue=0
   else{punchQueue--;strike()}
  }
  {const ty=bag.heldEntry().type,k=bag.heldEntry().kind
   if(useQueued&&now>=useQueued){useQueued=0;if(!task&&!seat)strike()}
   else if((mouseHeld||keys.KeyH)&&(ty==='squirt'||k==='kopuk'||GUNS[k]?.auto&&magOf(k)>0)&&now>=nextPunch&&!task&&!menuDef&&!mini.active)strike()}
  if(seat&&(!task||mobileTask())&&(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD)){if(task)endTask(true);stand()}
  updateSocial(sim);acc+=sim
  while(acc>=step){physics(step);acc-=step}
  if(!fight.hp&&!srv()&&(raid?.on?raid.mayRevive():pvp?.on?pvp.mayRevive():now>respawn))revive()
  hud()
  if(!gl){total+=dt;frameCount++;if(total>1.75){quality=clamp(quality+(frameCount/total<16?-105:frameCount/total>28?70:0),560,1050);r.quality(quality);total=frameCount=0}}
 }
 if(ac&&!sfxWarm&&ac.state==='running'){sfxWarm=true;bank.warm()}
 if(ac&&ac.rain&&bank.count()>20){
  const out=!garden&&(P.z<0||P.x>9),on=loud&&(page==='play'||page==='intro'||page==='pause'),k=on?garden?1:dip.sus:0,night=mode===2,wet=weather===1||weather===4
  const il=ilk.S.on&&ilk.ses()
  bank.level('waves',k*(il?il.dalga:out?.42:garden?.0:.06),{lowpass:out?0:700})
  bank.level('gulls',k*(!il&&out&&weather===0&&!night?.22:0))
  bank.level('rain',k*(weather===1?(out?.55:0):0))
  bank.level('heavyrain',k*(weather===4?(out?.75:0):0))
  bank.level('window',k*(wet&&!out&&!garden?.5:0))
  bank.level('wind',k*(il?il.ruzgar:dalis?.air?dalis.wind():kanat.on?kanat.ruzgar():weather===3||weather===4?(out?.4:.08):(out?.05:0)))
  bank.level('city',k*(il?0:out?.1:.025),{lowpass:2200})
  bank.level('night',k*(night&&weather===0&&out?.14:0));if(garden){G.last=P;G.sound(k,{night,weather})}
  ac.rain.gain.setTargetAtTime(0,ac.currentTime,.3);ac.sea.gain.setTargetAtTime(0,ac.currentTime,.3)
 }else if(ac&&ac.rain){
  const out=loud&&(page==='play'||page==='intro')&&(garden||P.z<0||P.x>9),wet=weather===1?.05:weather===4?.085:0
  ac.rain.gain.setTargetAtTime(loud&&page!=='tv'?wet*(out?1:.28):0,ac.currentTime,.4)
  ac.sea.gain.setTargetAtTime(out?.035:loud&&page==='play'?.006:0,ac.currentTime,.6)
  if(out&&!ilk.S.on&&weather===0&&mode!==2&&Math.random()<dt*.06)gull()
 }
 if(ac)ac.wind.gain.setTargetAtTime(loud&&page==='play'?(garden?.029:P.z<0||P.x>9?.046:.008)*(1-haze*.6):0,ac.currentTime,.15)
 flash=max(0,flash-dt);spring=max(0,spring-dt)
 punchBag.rotation.z=sin(spring*16)*spring*.47
 trail+=dt;splash.visible=trail<.39&&page==='play'
 if(splash.visible){
  splash.position.copy(P);splash.rotation.y=yaw
  splash.children.forEach((o,i)=>o.position.set(-.24+sin(i*121)*trail*.32,1.29+cos(i*77)*trail*.3,-.81-trail*19+i*.069))
 }
 bowlKol(sim);ukBak();playerMotion(sim,time.value,pace,vy,air,land,turn,wave,{...fight,gesture,seat,task,elapsed,jump2:jump.count===2,dunk,dive:dalis?.pose(),onBounce:(p,v)=>bank.play('dribble',{vol:(P.z<0||P.x>9?.5:.62)+min(.25,v*.04),rate:.96+v*.012,jitter:.05}),sk:skate.on?skate.pose():null,bmx:bmx.on?{...bmx.poz(),r:bmxRenk()}:null,kn:kanat.poz(),dl:dol?.poz(),holdBall:guard.on,flip:jump.flip,gear:currentGear(),held:activeItem(),ride:skate.on?1:0,emote:emoteNow?.clip||'',shotSet:charging?Math.min(1,charge):0,shotRel:shotRel>0?shotRel/.75:0,dartAim:arcade.mode==='dart'||aiming&&bag.heldEntry().type==='throw',gunAim:aiming&&/gun|squirt/.test(bag.heldEntry().type)?pitch:null,sitH:seat?seats[seat][3]:0,sitZ:seat&&seat<4?-.42:seat?-.2:0,emoteRate:emoteNow?.rate||1,passAngle:passYaw-hero.rotation.y,fall:fallT})
 icebox.update(dt,remoteFridge);if(doorTimer>0){doorTimer-=dt;if(doorTimer<=0)closeFridge()}
 // Kokular azalır; pislik güncellenir
 for(const k in smell)smell[k]=max(0,smell[k]-sim*.45)
 currentMud().update(sim,[heroActor],(x,z)=>ok(x,z))
 if(A.visible){const src=[];for(const k in rooms){const r=rooms[k];if(smell[k]>2)src.push({x:(r[0]+r[1])/2,z:(r[2]+r[3])/2,w:r[1]-r[0],d:r[3]-r[2],level:smell[k]})}if(stuckT>0&&hero.visible)src.push({x:P.x,z:P.z,w:.6,d:.6,level:80,points:1});mud.stink(time.value,src)}
 world(dt,now)
 const altim=basilan(P.x,P.z);shade.position.set(P.x,swim?swimW+.01:garden||altim>.05?altim+.02:(abs(P.x-cx)<2.53&&abs(P.z-cz)<2.98)?.038:0,P.z);shade.scale.setScalar(1+max(0,P.y-altim)*.45)
 // bir süre hasar almayınca can kendiliğinden dolar
 if(fight.hp&&fight.hp<100&&!srv()&&!pvp?.noRegen&&!raid?.on){const t=performance.now()-Math.max(fight.hurt||0,lastHurt);if(t>((pvp?.on||sak?.on||dol?.on)?6000:7000)&&(page==='play'||(pvp?.on||sak?.on||dol?.on)))fight.hp=Math.min(100,fight.hp+dt*(((pvp?.on||sak?.on||dol?.on)?4:2.4)+(stats.perk('dayanik',20)?1:0)))}
 if(garden&&stats.perk('hayvan',20)&&life.dog&&!life.dog.monster&&Math.random()<dt)G.wild?.shoo?.(life.dog.base.position,9)
 shotRel=max(0,shotRel-dt);aimUpdate();gunStep();eTick()
 // güç dolar, sonra geri iner; tutmaya devam edilirse salınır
 if(charging){chargeT+=dt;const u=(chargeT*1.02)%2;charge=u<1?u:2-u;chargeEl.firstChild.style.width=charge*100+'%';if(!keys.KeyH&&!mouseHeld)chargeRelease()}
 if(pace>.4||air||seat||task)customClip=null;emoteNow=sak?.cay||dol?.on&&!dol.duruyor?{clip:'Sitting_Idle_Loop',rate:1}:null
 if(customClip&&page==='play'){const c=kitClips[customClip.clip];customClip.t+=dt;if(c&&!/Idle|ing$|Loop|Pose|Crouching|Sneaking|Crawling|Holding/.test(customClip.clip)&&customClip.t>c.duration+.1)customClip=null;else emoteNow={clip:customClip.clip,rate:1}}
 if(garden&&G.poz&&page==='play')emoteNow={clip:G.poz,rate:1}
 egilSil();camera(dt);sak?.kare(dt);masa.view(cam,dt);G.foot?.match.isaret(cam);bm.isaret(cam);if(arr)flyStep(dt);if(window.__camAt){const c=window.__camAt;cam.fov=c[6]||45;cam.updateProjectionMatrix();cam.position.set(c[0]+1000,c[1],c[2]+1000);cam.lookAt(c[3]+1000,c[4],c[5]+1000)}if(window.__front){const f=hero.rotation.y+(window.__front.a??.6),R=window.__front.r??1.7,y=window.__front.y??1.25;hero.visible=true;cam.fov=45;cam.updateProjectionMatrix();cam.position.set(P.x-sin(f)*R,P.y+y+.15,P.z-cos(f)*R);cam.lookAt(P.x,P.y+y,P.z)}rivals.hud(cam);life.hud(cam,garden&&page==='play');if(fight.react>0)fight.react-=dt;rain();snow?.update(cam,time.value,weather===3&&!(garden&&G.ready&&G.roofed(P.x,P.z)),garden,dt,r.domElement.height)
 skate.frame(dt,page!=='play');bmx.frame(dt);kanat.guncel(dt,time.value);bmxParkStep(dt);GONENCIYIZ_CANLI.park(team.peers);guardStep(dt);mopStep(dt);if(walked>4){scores.stat('walk',Math.round(walked));walked=0}
 gunTick(dt);if(!islakG&&G.ready){islakG=true;streamer.ekle((x,z)=>G.indoor(x,z));const M=G.H.MAT;islak.ekle(M.stone,M.deck,M.roof,M.conc,M.asph)}islak.guncel(dt,weather);if(!garden&&shadeA.angleTo(sunDir)>.004){shadeA.copy(sunDir)}
 if(garden&&G.ready){G.light(sun,sunDir,P);G.sky(scene,hemi,base.hemi,mode,weather,dt,P,gun.v);G.update(dt,{P,page,mode,weather,gun:gun.v,sunDir,sunColor:sun.color,sunI:sun.intensity/2.8,night:mode===2,pace,yaw,scene,gs:GS,vx,vz})}
 bomba.update(page==='pause'&&!net.mode?0:dt);ozel.update(page==='pause'&&!net.mode?0:dt);pvp?.update(dt);raid?.update(dt);if(!garden)evS.step(dt);bowling.kare(dt);dip.kare(dt,{garden,page});mrt.update(dt,{garden,hour:gun.h,pace,page});masa.update(dt,{garden,page,seatTag:seat?seats[seat][5]:''});bm.update(dt,{garden,page,vx,vz,pace,air,zone:garden&&G.zone});dalis?.update(dt,!garden);updateEnv();chaos.update(dt,{P,pv:{x:vx,z:vz},garden,page});arcade.update(dt,scene,garden,page);life.update(dt,{garden,page});rivals.update(dt,{garden,page})
 {const out=!garden&&!(P.z>-.45&&P.x<9.32),f=hero.rotation.y
  wflash=wfx.update(dt,{weather,mode,garden:garden||!GS.weatherFx,cam,P,time:time.value,outside:out,breathFrom:page==='play'?{x:P.x-Math.sin(f)*.2,y:P.y+1.6,z:P.z-Math.cos(f)*.2,dx:-Math.sin(f),dz:-Math.cos(f)}:null}).flash
  streamer.update(dt);streamer.stats(dt)}
 smoke(dt,time.value,[wirePose(),...team.positions()],slide,sideSlide,cam.position,!garden&&(page==='play'||page==='tv'),suiteSlide)
 hall.visible=A.visible&&(!!gl||page==='flight'||cam.position.z>-.5||cam.position.x>6||cam.matrixWorld.elements[10]<.7)
 if(A.visible){updateCoast(time.value,outsideVisible(),cam);ilk.gemiler(updateCoast.gemiler)}
 sky.update(time.value);scene.userData.indoor=garden?G.ready&&G.indoor(P.x,P.z):P.z>0&&P.x<9
 GONENCIYIZ_ORTAK.kare(sim);team.render(sim,cam,time.value,garden,page==='play'||page==='tv'||page==='pause');saka.update(sim);osur.update(sim);ihtiyacKare(dt);saglamBak(sim);displayMedia()
 {
  const inside=garden?G.ready&&G.roofed(cam.position.x,cam.position.z):cam.position.z>0&&cam.position.x<9.1&&cam.position.x> -9.1&&cam.position.z<24.1
  lensWet+=(((weather===1?.75:weather===4?1:0)*(inside?0:1))-lensWet)*min(1,dt*1.5)
  lensFrost+=(((weather===3&&!(garden&&G.zone)?(inside?.22:.6):0))-lensFrost)*min(1,dt*.8)
  bars+=((page==='flight'||ilk.S.on&&!ilk.S.vur||photo||arr?1:0)-bars)*min(1,dt*2.2)
  sunWorld.copy(gun.v.ss>0?gun.v.sun:gun.v.moon).multiplyScalar(900).add(cam.position)
  const sunPower=gun.v.sp*(gun.v.ss>0?gun.v.ss:gun.v.ms)*(weather===0?1:weather===4?0:.15)
  const rm=GS.reduceMotion
  if(!loot.open&&!konsol.dur()){const k=garden?0:dip.kar,h=hemi.intensity,g=sun.intensity;hemi.intensity*=1-.72*k;sun.intensity*=1-.8*k
 fx.render(scene,cam,{drunk:(page==='play'||page==='pause'?drunk:0)*(rm?.3:1),high:(page==='play'||page==='pause'?high:0)*(rm?.4:1),hit:GS.flash&&!rm?hitGlow:0,time:time.value,
   wet:GS.lens?lensWet:0,frost:GS.lens?lensFrost:0,bars:rm?0:bars,sun:sunWorld,sunPower:sunPower*GS.rays,night:mode===2?1:0,fade:page==='intro'&&!rm?Math.max(ilk.sondur(dt),1-(ilk.S.on?ilk.S.t:introT)/1.3):0,delik:aperture.visible?1:0,exposure:gun.v.ex*(garden?1:1-.3*dip.kar)*(1+(GS.flash?wflash:0)*1.6),bloom:(weather===0?gun.v.bl:weather===4?.2:.1)*GS.bloom,grain:GS.grain*(1+.35*(garden&&G.korku||0)),vignette:GS.vignette*(1+.35*(garden&&G.korku||0)),korku:garden&&G.korku||0,ca:rm?0:GS.ca,volume:volume()})
 hemi.intensity=h;sun.intensity=g}
  if(shotFlag){shotFlag=false;try{const a=document.createElement('a');a.download='gonenciyiz-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.png';a.href=r.domElement.toDataURL('image/png');a.click();chaos.tone({f:1800,dur:.05,vol:.08});notify('Fotoğraf kaydedildi.',1200)}catch{}}
 };hitGlow=max(0,hitGlow-dt*2.5);if(!loadDone){loadDone=true;loader.finish(r,scene,cam).then(()=>{streamer.init();setupEnv();try{if(!localStorage.getItem('gonenciyiz.v6seen')){localStorage.setItem('gonenciyiz.v6seen','1');0}}catch{}})}
}
requestAnimationFrame(frame)
// ===== GM kancaları, dünya efektleri, gizli şeyler =====
// v65 GM'den gelen iş: hedefin kendi oyununda yapılır. '_gm' iletisini yalnız sunucu üretir (sunucu/oda.js → gmYap)
async function gmGeldi(is,v){
 if(page==='intro'||page==='flight')return
 if(is==='iyi'){if(!fight.hp){if(raid?.on||pvp?.on)return;revive()}fight.hp=100;Object.assign(needs,{hunger:0,thirst:0,pee:0,poop:0});stuckT=0;cleanBlobs(hero);force=true;notify('Canın doldu.',1500);return}
 if(is==='esya'){const k=v?.k;if(!Object.hasOwn(kinds,k)||k==='fist'||k==='gear')return;if(bag.kept)return notify('GM eşya yolladı ama maçtasın.',2000)
  if(!bag.space())for(let i=19;i>=0;i--)if(i!==bag.held&&bag.drop(i))break
  if(bag.add(k,true)>=0){bank.play('ui_confirmation_002',{vol:.45});notify(kinds[k].name+' geldi.',1600)}return}
 if(is!=='isin'||!v)return
 if(!fight.hp&&!raid?.on&&!pvp?.on)revive()
 for(let i=0,e;i<5&&(e=etkinlikte());i++){if(garden&&G.zone)G.zones.leave();else e[1]();await new Promise(q=>setTimeout(q,60))}
 if(typeof v.yer==='string')gmIsin(v.yer)
 else{const {x,z}=v;if(!Number.isFinite(x)||!Number.isFinite(z))return
  if(v.g){if(abs(x-1000)>420||abs(z-1000)>280)return;if(!garden){await travel(true);flyEnd()}if(!garden)return}else{if(abs(x)>70||abs(z)>70)return;if(garden)reset('terrace')}
  let en=[x,z];for(let r=0;r<4&&!ok(en[0],en[1]);r+=.5)for(let a=0;a<8;a++){const q=[x+cos(a*pi/4)*(r+.5),z+sin(a*pi/4)*(r+.5)];if(ok(...q)){en=q;break}}
  pvpCtx.warp(en[0],en[1],yaw)}
 for(let i=0;i<40;i++)chaos.sparks.emit(P.x+(Math.random()-.5),P.y+Math.random()*2,P.z+(Math.random()-.5),0,1.5+Math.random()*2,0,{color:'#ffd23a',s:.06,life:.8,g:0,d:1});bank.play('ui_maximize_006',{vol:.4});notify('Işınlandın.',1400)
}
net.on('_gm',d=>{if(d&&typeof d==='object')gmGeldi(d.is,d.v)?.catch?.(e=>console.error('gm',e))})

function gmHooks(){
 const spots=[['terrace','Kartal · teras'],['living','Salon'],['table','Cam kenarı masa'],['kitchen','Mutfak · buzdolabı'],['study','Bilgisayarlı oda'],['bedroom','Yatak odası'],['side','Yan teras'],['garden','Gönen · otopark'],['g_ev','Gönen · balkon'],['g_poligon','Gönen · poligon'],['g_basket','Gönen · basket sahası'],['g_koy','Gönen · köy'],['g_gol','Gönen · göl'],['g_mera','Gönen · mera'],['g_kamp','Gönen · kamp'],['g_kule','Gönen · kule'],['g_cember','Gönen · taş çember'],['g_in','Gönen · kurt ini'],['g_kulube','Gönen · kulübe'],['g_asansor','Gönen · asansör'],['g_zindan','Gönen · mahzen'],['g_magara','Gönen · kristal mağara'],['g_maden','Gönen · eski maden'],['roof','Çatı (hayalet modunda gez)']].map(([id,name])=>({id,name}))
 return {
  spots,
  state:()=>({hp:Math.ceil(fight.hp),drunk,high,...gmState,...needs,smell:max(smell.wc,smell.bath)}),
  set(key,v){
   if(key==='drunk'){drunk=v;return}
   if(key==='high'){pendingHigh=0;high=v;return}
   if(key in needs){needs[key]=v;if(key==='poop'&&v>=100&&fight.hp&&task!==6)overload();return}
   if(['slow','gravity','disco','sakin'].includes(key))sharedEffect(key,v)
   if(key==='sakin')lifeRef?.sakinles(v)
   gmState[key]=v
   if(key==='scale')hero.scale.setScalar(v)
   if(key==='gravity')jump.g=[18.9,3.1,7.2,34][v]
   if(key==='jump')jump.boost=v
   if(key==='disco'&&!v)circuits.forEach(q=>{q.glow.color.set(q.on?0xffebbb:0x939399);q.lamp.color.set(0xffce8a)})
   force=true
  },
  teleport:gmIsin=id=>{
   const g={g_ev:[-.6,-.6,0],g_basket:[28,-6.4,0],g_koy:[156,-18,-1.57],g_gol:[-289.6,-38.4,-1.57],g_mera:[-292,58,3.14],g_kamp:[-126,173,0],g_kule:[-399.4,124.9,-1.57],g_cember:[-192,-92,0],g_in:[-14,-190,0],g_kulube:[-4,210,3.14],g_poligon:[44.3,24.6,1.57],g_asansor:[-168,87,0],g_zindan:[-72,-174,0],g_magara:[-336,-108,0],g_maden:[-240,177,0]}[id]
   if(id==='garden'||g){const go=()=>{if(!g||!garden)return;P.set(g[0]+1000,0,g[1]+1000);P.y=zoomLift=jumpBase=gndAt(P.x,P.z);yaw=g[2];hero.rotation.y=yaw;force=true};if(garden){reset('garden');go()}else{travel(true).then(go)}return}
   const at={kitchen:[7.45,0,6.4,-1.57],study:[5.6,0,13.2,3.14],bedroom:[5,0,19.4,3.14],side:[10.2,0,10,0],roof:[0,3.82,4,0]}[id]
   reset(id==='garden'?'garden':at?'terrace':id)
   if(at){P.set(at[0],at[1],at[2]);yaw=at[3];hero.rotation.y=yaw;if(id==='roof'){gmState.ghost=true;notify('Çatıdasın. Hayalet modu açıldı.',2200)}}
   force=true
  },
 // v65 başka oyuncular: iş sunucudan geçer, sunucu GM hesabını denetler
  kisiler:()=>net.mode==='oda'?[...team.peers.values()].filter(q=>!q.bot).map(q=>({pid:q.pid,ad:q.name})):[],
  esyalar:()=>Object.keys(kinds).filter(k=>!['fist','gear','zkilic','zarbalet','zasa'].includes(k)).map(k=>({k,ad:kinds[k].name,img:itemImg(k)})),
  isaretVar:()=>!!G.isaret,
  async yap(kime,is,v){
   if(kime!=='hepsi')return kime==='ben'?gmGeldi(is,v):net.gmYap(kime,is,v)
   const uzak=net.mode==='oda'&&team.peers.size?net.gmYap('hepsi',is,v):null;await uzak;return gmGeldi(is,v)
  },
  yer(id){ // GM ekranındaki hedef → yollanacak yer
   if(id==='yanim'){if(garden&&G.zone)throw Error('Zindanın içine ışınlanamaz.');return {g:garden?1:0,x:+P.x.toFixed(2),z:+P.z.toFixed(2)}}
   if(id==='isaret'){if(!G.isaret)throw Error('Önce haritada (M) bir yere tıkla.');return {g:1,x:G.isaret.x+1000,z:G.isaret.z+1000}}
   if(id.startsWith('p:')){const q=team.peers.get(id.slice(2));if(!q)throw Error('Oyuncu odada değil.');if(q.x?.z&&q.x.z!=='esya')throw Error(q.name+' zindanda, yanına ışınlanamaz.');return {g:q.pose[8]?1:0,x:+q.pose[0].toFixed(2),z:+q.pose[2].toFixed(2)}}
   return {yer:id}
  },
  heal(){sharedEffect('heal');fight.hp=100;force=true},
  kill(){sharedEffect('kill');if(gmState.god)gmState.god=false;fight.hp=0;flash=.38;respawn=performance.now()+3600;force=true},
  lights(on){sharedEffect('lights',on);circuits.forEach(q=>setLight(q,on));force=true},
  bolt(){if(sharedEffect('bolt'))return;boltT=.55;thunder()},
  explode(){if(fight.hp)overload()},
  smellReset(){sharedEffect('smell');smell.wc=smell.bath=0},
  cleanMess(){sharedEffect('clean');mud.clear();gardenMud.clear();stuckT=0;contact='';cleanBlobs(hero)},
  confetti(){if(!sharedEffect('confetti'))burst()},
  clearAll(){
   sharedEffect('reset');if(gmState.auto)account.stopClock()
   lifeRef?.sakinles(false)
   Object.assign(gmState,{sakin:false,auto:false,disco:false,slow:false,god:false,ghost:false,speed:1,jump:1,scale:1,gravity:0})
   hero.scale.setScalar(1);jump.g=18.9;jump.boost=1;drunk=high=pendingHigh=0
   circuits.forEach(q=>{q.glow.color.set(q.on?0xffebbb:0x939399);q.lamp.color.set(0xffce8a)})
   force=true
  }
 }
}
function thunder(){
 if(!ac||!loud||ac.state!=='running')return
 const t=ac.currentTime+.25,src=ac.createBufferSource(),lp=ac.createBiquadFilter(),g=ac.createGain()
 src.buffer=ac.noise;lp.type='lowpass';lp.frequency.setValueAtTime(380,t);lp.frequency.exponentialRampToValueAtTime(90,t+2.4)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+2.6)
 src.connect(lp).connect(g).connect(ac.destination);src.start(t,Math.random());src.stop(t+2.7)
}
// Konfeti: GM ve gizli kod için
const confettiGroup=group(scene),pieces=[]
for(let i=0;i<90;i++){
 const m=new T.Mesh(new T.PlaneGeometry(.05,.03),new T.MeshBasicMaterial({color:new T.Color().setHSL(i/90,.85,.6),side:T.DoubleSide}))
 m.visible=false;confettiGroup.add(m);pieces.push({m,v:new V(),spin:new V(),t:0})
}
function burst(point=P){
 for(const p of pieces){
  p.m.visible=true;p.t=3+Math.random()*1.5
  p.m.position.set(point.x,point.y+1.7,point.z)
  p.v.set((Math.random()-.5)*5,3+Math.random()*4,(Math.random()-.5)*5)
  p.spin.set(Math.random()*9,Math.random()*9,Math.random()*9)
 }
}
function world(dt,now){
 // Konfeti
 for(const p of pieces){if(p.t<=0)continue;p.t-=dt;p.v.y-=6*dt;p.v.multiplyScalar(1-dt*1.2);p.m.position.addScaledVector(p.v,dt);p.m.rotation.x+=p.spin.x*dt;p.m.rotation.y+=p.spin.y*dt;if(p.m.position.y<0){p.m.position.y=0;p.v.set(0,0,0)}if(p.t<=0)p.m.visible=false}
 // Işıklar: kafa yükseldikçe parlar, disko modunda renk değiştirir
 const glowUp=1+.9*min(1,high)
 circuits.forEach((q,i)=>{
  if(gmState.disco&&q.on){const c=new T.Color().setHSL(((team.active()?(now+roomClock)*.001:time.value)*.25+i*.27)%1,1,.55);q.lamp.color.copy(c);q.glow.color.copy(c)}
  q.lamp.intensity=q.on?7*glowUp*(gmState.disco?1.4:1):0
 })
 // Fırtına: rastgele şimşek
 if(weather===4&&page==='play'&&Math.random()<dt*.07){boltT=.55;thunder()}
 if(boltT>0){
  boltT=max(0,boltT-dt)
  const f=boltT>.4?1:boltT>.3?.2:boltT>.22?.8:boltT/.22*.3
  hemi.intensity=base.hemi*(1+f*2.6);$('bolt').style.opacity=f*.55;force=true
 }else if($('bolt').style.opacity!=='0'){hemi.intensity=base.hemi;$('bolt').style.opacity=0}
 if(logoTimer>0){logoTimer-=dt;if(logoTimer<=0)logoTaps=0}
}
// Gizli kod: ↑↑↓↓←→←→BA
const code=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','KeyB','KeyA']
function secret(k){
 konami.push(k);if(konami.length>code.length)konami.shift()
 if(konami.join()===code.join()){
  konami=[];if(team.active())return;gmState.disco=!gmState.disco;burst();account.reward(128)
  notify(gmState.disco?'DİSKO 34 · Işıklar senin için yanıyor':'Disko kapandı.',2600)
 }
}
document.querySelector('.brand').addEventListener('click',()=>{
 logoTaps++;logoTimer=1.4
 if(logoTaps===7){logoTaps=0;account.reward(256);notify('Martılar simit istiyor. Vergi ödendi: 7 jeton.',2800)}
})
function help(){$('helpCard').hidden=!$('helpCard').hidden}
$('helpBtn').onclick=help;$('helpCard').onclick=e=>{if(e.target.closest('[data-close]'))help()}
setTimeout(kat,5000)
pencereler({bank,sakin:()=>GS.reduceMotion})
window.__dbg={konsol,openKonsol,account,dol,sak,dip,bowling,get ozel(){return ozel},bomba,bombaCtx,firlat,saka,osur,get ihtiyac(){return ihtiyac},ilk,islak,vurul:(...a)=>hurtPlayer(...a),evS,kanat,gemiler:()=>updateCoast.gemiler,bmx,bmxBin,bmxIn,get bmxP(){return bmxP},mrt,basilan,free,katMax,kat,akan:(h,x)=>account.world({auto:true,oh:true,hs:h,o:offsetFor(h,gunNow()),...x}),saat:h=>account.world({auto:false,oh:false,weather:0,sky:h>=20.4||h<5.2?2:h<7.4||h>=17.6?0:1,hs:h}),get hizK(){return hizK},get masa(){return masa},masaGit,bm,gun,sun,vol:()=>volume(),dmg:n=>damage(n,"npc"),fallTest(h){jump.reset();air=true;jump.count=1;jump.y=h;jump.org=0;jump.speed=0;P.y=gndAt(P.x,P.z)+h},guns:GUNS,ammo,reload,tv,pvp,raid,dalis,net,circuits,team,queasy(v){queasy=v},gmud:()=>gardenMud,G,travel,gndAt,skate,loot,dial,scores,boards,mud,guard,xmas,get target(){return target},get dunk(){return dunk},get guardE(){return guardE},startDunk,dunkReady,interact,primary,rmbDown,rmbUp,rootMenu,optionsFor,aimPoint,throwVector,planShot,chargeStart,chargeRelease,fart,placeBoards,get mopAt(){return mopAt},get peeing(){return peeing},set charge(v){charge=v},get charge(){return charge},hurtPlayer,physics,jump,get air(){return air},updateNeeds,canvas,r,scene,hero,rivals,swing,life,bank,chaos,arcade,bag,toss,ukulele,candidates,get yaw(){return yaw},set yaw(v){yaw=v;hero.rotation.y=v},hours:n=>hours(n,true),skill,needs,smell,P,shower,roll,
 fight,seats,reset,sit,stand,ok,free,kinds,mini,cam,toilets,beds,showers,GS,startTask,endTask,doGesture,useHeld,gmState,page:()=>page,get pitch(){return pitch},set pitch(v){pitch=v},get swim(){return swim},get riding(){return G.riding},get menu(){return menuDef?.title||''},setPage,get aiming(){return aiming},setNeed(k,v){needs[k]=v},get fightNow(){return fight},
 state:()=>({task,seat,page,hits,weather,mode,garden,drunk,high,fallT,blackout,air,pace,hp:fight.hp,elapsed,sunI:sun.intensity,fog:scene.fog.density,drops:drops.visible,t:time.value})}


G.bis=()=>bmx.on
GONENCIYIZ_CANLI.oyun={skate,heldModel,T,bisiklet,kanatModeli,sahne:scene,park:()=>bmxP&&[bmxP.x,bmxP.y,bmxP.z,bmxP.a,...bmxRenk()],fener:()=>!!garden&&!!G.torchOn&&!(G.fenerYok>performance.now()),zd:()=>garden?G.zDurum?.():0,zs:()=>G.zEk?.()}
GONENCIYIZ_ORTAK.kur({net,T,P,G,team,chaos,bank,arcade,fight,life,scores,smell,pvp,raid,sak,bm,notify,hurtPlayer,garden:()=>!!garden,zone:()=>zoneKey()})
