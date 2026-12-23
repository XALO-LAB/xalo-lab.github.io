
import * as T from './three.js'
import {loadModel,assetURL} from './assets.js'
// ═══════════════ v16 Gönen arazisi ═══════════════
// Yerel koordinatlar: x doğu, z güney, metre. Dünya konumu = yerel + O.
// Yükselti haritası tek kaynaktır: görünen arazi, ayak basma, çim ve fizik aynı ızgarayı okur.
export const O={x:1000,z:1000},SIZE=520,HALF=260,N=209,CELL=SIZE/(N-1)
const {sin,cos,abs,min,max,hypot,floor,sqrt,PI:pi,exp}=Math
export const PLOT={x0:-27,x1:27.5,z0:-20,z1:19.6} // dış duvar
export const LAKE={x:56,z:-118,rx:27,rz:19,level:-1.05},MERA={x:78,z:62,r:31}
let seed=90210
export const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
const lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// değer gürültüsü
const NT=Float32Array.from({length:65536},rnd)
function vn(x,z){const u=floor(x),v=floor(z);let a=x-u,b=z-v;a*=a*(3-2*a);b*=b*(3-2*b);const h=(i,j)=>NT[((j&255)<<8)|(i&255)];return (h(u,v)*(1-a)+h(u+1,v)*a)*(1-b)+(h(u,v+1)*(1-a)+h(u+1,v+1)*a)*b}
export const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1+9,z*2.1+4)*.28+vn(x*4.3+3,z*4.3+8)*.17
// ── yollar: [noktalar, yarı genişlik, tür]
export const PATHS=[
 {w:2.3,k:'road',p:[[50,0],[66,2],[84,-2],[104,-16],[126,-22],[150,-12],[176,-8],[204,8],[232,22],[262,28]]},
 {w:1.15,k:'trail',p:[[-29,-2],[-31,14],[-38,22],[-58,25],[-84,27],[-104,22],[-124,2],[-143,-26],[-148,-56],[-138,-88],[-112,-112],[-76,-128],[-38,-136],[-4,-132],[22,-122],[31,-108]]},
 {w:1.15,k:'trail',p:[[31,-108],[38,-90],[58,-82],[78,-84],[92,-94],[104,-84],[110,-62],[108,-38],[104,-18]]},
 {w:1.15,k:'trail',p:[[-84,27],[-96,48],[-104,76],[-98,108],[-78,134],[-50,152],[-14,162],[24,160],[60,148],[92,134],[118,112],[132,84],[134,52],[128,20],[126,-20]]},
 {w:.9,k:'trail',p:[[-148,-56],[-168,-62],[-184,-74],[-190,-92]]},          // taş çember
 {w:.9,k:'trail',p:[[-78,134],[-88,152],[-104,164],[-122,168]]},             // kamp
 {w:.9,k:'trail',p:[[132,84],[150,92],[166,104],[178,118]]},                 // kule
 {w:.9,k:'trail',p:[[-38,-136],[-44,-158],[-36,-180],[-20,-196]]},           // kurt ini
 {w:.9,k:'trail',p:[[84,-2],[84,14],[80,30]]},                               // mera
 {w:.8,k:'trail',p:[[24,160],[30,180],[20,198],[2,210]]}                     // eski kulübe
]
export const POI={
 ev:{x:0,z:0,n:'Ev',ic:'house'},park:{x:39,z:0,n:'Otopark',ic:'map-pin'},poligon:{x:-54,z:0,n:'Poligon',ic:'crosshair'},gol:{x:LAKE.x,z:LAKE.z,n:'Kayıp göl',ic:'droplets'},mera:{x:MERA.x,z:MERA.z,n:'Mera',ic:'leaf'},
 cember:{x:-192,z:-98,n:'Taş çember',ic:'moon'},kamp:{x:-126,z:168,n:'Kamp yeri',ic:'flame'},kule:{x:184,z:122,n:'Seyir kulesi',ic:'eye'},in:{x:-14,z:-202,n:'Kurt ini',ic:'paw-print'},kulube:{x:-4,z:216,n:'Eski kulübe',ic:'house'}
}
export const PARK={x0:28,x1:52,z0:-13,z1:13},RANGE={x0:-80,x1:-29.5,z0:-15,z1:15}
const rd=(x,z,r)=>hypot(max(r.x0-x,0,x-r.x1),max(r.z0-z,0,z-r.z1))
function pathDist(x,z){let best=1e9,w=1,road=false;for(const q of PATHS){const p=q.p;for(let i=1;i<p.length;i++){const ax=p[i-1][0],az=p[i-1][1],dx=p[i][0]-ax,dz=p[i][1]-az,l=dx*dx+dz*dz;let t=((x-ax)*dx+(z-az)*dz)/l;t=t<0?0:t>1?1:t;const d=hypot(x-ax-dx*t,z-az-dz*t)-q.w;if(d<best){best=d;w=q.w;road=q.k==='road'}}}return {d:best,w,road}}
// ── ham yükselti
function raw(x,z){
 let h=(fbm(x*.0085+3,z*.0085+7)-.5)*17+(fbm(x*.034,z*.034)-.5)*2.6
 const r=hypot(x,z);h+=sst(170,262,r)*20*(.55+.9*vn(x*.012+40,z*.012)) // çevre tepeler: ufku orman kapatır
 // kule tepesi, taş çember düzlüğü
 h+=7*exp(-((x-184)**2+(z-122)**2)/900)
 h=lerp(h,2.2,exp(-((x+192)**2+(z+98)**2)/420));h=lerp(h,1.2,exp(-((x+126)**2+(z-168)**2)/260));h=lerp(h,3,exp(-((x+4)**2+(z-216)**2)/200))
 h=lerp(h,.35+(fbm(x*.05,z*.05)-.5)*.8,1-sst(MERA.r*.8,MERA.r*1.5,hypot(x-MERA.x,z-MERA.z)))
 // düzlükler: ev, otopark, poligon
 const flat=min(rd(x,z,PLOT),rd(x,z,PARK),rd(x,z,RANGE));h=lerp(0,h,sst(2.5,30,flat))
 if(x<RANGE.x0+5&&rd(x,z,RANGE)<4)h+=3.4*sst(RANGE.x0+4,RANGE.x0-1,x)*(1-sst(2,5,rd(x,z,{x0:RANGE.x0-6,x1:RANGE.x0+5,z0:-15,z1:15}))) // kurşun setti
 // göl çanağı
 const l=hypot((x-LAKE.x)/LAKE.rx,(z-LAKE.z)/LAKE.rz),ang=Math.atan2(z-LAKE.z,x-LAKE.x),wob=1+.10*sin(ang*3+1)+.07*sin(ang*5);const q=l/wob
 if(q<1.7){const bed=LAKE.level-2.7*(1-sst(.25,1,q))+.55*sst(.92,1.25,q);h=lerp(bed,h,sst(1.12,1.65,q))}
 return h
}
export const G=new Float32Array(N*N)
// üçgenle aynı bölünmeyi kullanan yükseklik
export function ground(x,z){
 const u=min(N-1.001,max(0,(x+HALF)/CELL)),v=min(N-1.001,max(0,(z+HALF)/CELL)),i=floor(u),j=floor(v),a=u-i,b=v-j,k=j*N+i,h00=G[k],h10=G[k+1],h01=G[k+N],h11=G[k+N+1]
 return a+b<1?h00+(h10-h00)*a+(h01-h00)*b:h11+(h01-h11)*(1-a)+(h10-h11)*(1-b)
}
export const lakeQ=(x,z)=>{const ang=Math.atan2(z-LAKE.z,x-LAKE.x);return hypot((x-LAKE.x)/LAKE.rx,(z-LAKE.z)/LAKE.rz)/(1+.10*sin(ang*3+1)+.07*sin(ang*5))}
// ── ağaç yerleşimi
export const trees=[],props=[] // {x,z,y,s,r,k}
const grid=new Map(),gk=(i,j)=>(i+500)*1000+(j+500),GC=4
export const solids=[] // daire engeller {x,z,r,h,y}
export function addSolid(x,z,r,h=20){const q={x,z,r,h,y:ground(x,z)};solids.push(q);const a=floor((x-r)/GC),b=floor((x+r)/GC),c=floor((z-r)/GC),d=floor((z+r)/GC);for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){const k=gk(i,j);let L=grid.get(k);if(!L)grid.set(k,L=[]);L.push(q)}return q}
export function nearSolid(x,z,pad){const L=grid.get(gk(floor(x/GC),floor(z/GC)));let hit=null,b=0;for(let i=floor((x-pad)/GC);i<=floor((x+pad)/GC);i++)for(let j=floor((z-pad)/GC);j<=floor((z+pad)/GC);j++){const L=grid.get(gk(i,j));if(L)for(const q of L){const d=q.r+pad-hypot(x-q.x,z-q.z);if(d>b){b=d;hit=q}}}return hit}
const clear=[[POI.cember,13],[POI.kamp,10],[POI.kule,9],[POI.in,9],[POI.kulube,9],[{x:-168,z:83},4.2]]
export const clearing=(x,z)=>{for(const [p,r] of clear)if(hypot(x-p.x,z-p.z)<r)return true;return false}
let prepared=false
export function prepare(){if(prepared)return;prepared=true;seed=90210
for(let j=0;j<N;j++)for(let i=0;i<N;i++)G[j*N+i]=raw(-HALF+i*CELL,-HALF+j*CELL)
// patika zemini: iniş çıkışı yumuşat
{const S=Float32Array.from(G);for(let j=1;j<N-1;j++)for(let i=1;i<N-1;i++){const x=-HALF+i*CELL,z=-HALF+j*CELL,{d}=pathDist(x,z);if(d<4){let s=0,c=0;for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const a=i+u,b=j+v;if(a<0||b<0||a>=N||b>=N)continue;s+=S[b*N+a];c++}G[j*N+i]=lerp(s/c,S[j*N+i],sst(.5,4,d))}}}
{const C=3.9,n=floor(SIZE/C)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=-HALF+(i+.5+(rnd()-.5)*.86)*C,z=-HALF+(j+.5+(rnd()-.5)*.86)*C,u=rnd(),v=rnd(),w=rnd(),e=rnd()
  if(rd(x,z,PLOT)<5||rd(x,z,PARK)<3.5||rd(x,z,RANGE)<3||clearing(x,z)||hypot(x-MERA.x,z-MERA.z)<MERA.r+2||lakeQ(x,z)<1.22)continue
  const p=pathDist(x,z);if(p.d<1.5+(p.road?1.2:0))continue
  // açıklık gürültüsü: orman yer yer seyrelir
  const dens=.42+.75*sst(.3,.62,fbm(x*.021+50,z*.021+20));if(u>dens)continue
  const grove=fbm(x*.017+90,z*.017+70),k=grove>.605&&v<.62?'S':v<.6?'P':v<.8?'Q':v<.9?'A':'B'
  const big=.72+.62*w*w+.25*sst(.5,.8,fbm(x*.03,z*.03)),s=k==='P'?21*big:k==='Q'?18.5*big:k==='S'?10.5+5*w:1.45*big
  trees.push({x,z,y:ground(x,z)-.06,s,r:e*6.283,k,lx:(e*7%1-.5)*.05,lz:(e*13%1-.5)*.05})
  addSolid(x,z,k==='S'?.17:k==='P'?.017*s+.06:k==='Q'?.0185*s+.06:.24)
 }}
// taş, kütük, eğrelti, çalı
function scatter(k,n,opt={}){let c=0;for(let t=0;t<n*6&&c<n;t++){const x=(rnd()-.5)*496,z=(rnd()-.5)*496;if(rd(x,z,PLOT)<3||rd(x,z,PARK)<2||rd(x,z,RANGE)<1.5||lakeQ(x,z)<(opt.lake??1.1)||hypot(x-MERA.x,z-MERA.z)<MERA.r)continue;const p=pathDist(x,z);if(p.d<(opt.path??.5))continue;if(opt.mask&&!opt.mask(x,z))continue;const s=(opt.s0??.8)+rnd()*(opt.s1??.5);props.push({x,z,y:ground(x,z)-(opt.sink??0)*s,s,r:rnd()*6.283,k:typeof k==='function'?k():k,lx:0,lz:0,slope:true});if(opt.r)addSolid(x,z,opt.r*s,opt.h??.6);c++}}
scatter(()=>'F'+floor(rnd()*4),5200,{mask:(x,z)=>fbm(x*.04+7,z*.04+3)>.47,s0:.8,s1:.9,path:.1})
scatter(()=>'U'+floor(rnd()*4),900,{s0:.7,s1:.7,path:.4})
scatter(()=>'R'+floor(rnd()*12),620,{s0:.5,s1:1.1,r:.55,h:.7,sink:.12,path:.9})
scatter('K1',95,{s0:.8,s1:.5,r:.42,h:.5,path:.8,sink:.05});scatter('K2',95,{s0:.8,s1:.5,r:.42,h:.5,path:.8,sink:.05})
scatter('L1',90,{s0:.9,s1:.7,path:1.6});scatter('L2',90,{s0:.8,s1:.6,path:1.6});scatter(()=>'D'+floor(rnd()*3),500,{s0:.8,s1:.8,path:.2})
for(const p of props)if(p.k==='L1'||p.k==='L2'){const L=(p.k==='L1'?1.4:1.8)*p.s;for(const t of [-.8,-.4,0,.4,.8])addSolid(p.x+cos(p.r)*L*t,p.z-sin(p.r)*L*t,.2*p.s,.45)}
// göl kıyısı taşları
for(let i=0;i<46;i++){const a=i/46*6.283+rnd()*.1,q=1.06+rnd()*.1,w=1+.10*sin(a*3+1)+.07*sin(a*5),x=LAKE.x+cos(a)*LAKE.rx*q*w,z=LAKE.z+sin(a)*LAKE.rz*q*w;if(pathDist(x,z).d<1)continue;const s=.35+rnd()*.7;props.push({x,z,y:ground(x,z)-.12*s,s,r:rnd()*6.28,k:'R'+floor(rnd()*12),lx:0,lz:0});if(s>.6)addSolid(x,z,.5*s,.6)}

}
// ═══════════════ çizim ═══════════════
const time={value:0},windU={value:1},camU={value:new T.Vector3()},sunU={value:new T.Vector3(0,1,0)},sunC={value:new T.Color(1,1,1)},eyeU={value:new T.Vector3(0,-99,0)},snowU={value:0}
const noiseGL='float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float vnz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}'
// yaprak/kabuk: rüzgâr, renk çeşitliliği, arkadan ışık, kameraya giren yaprağı eritme
export function leafy(m,{tint='#ffffff',sway=1,leaf=true,flutter=1,var_=.35,moss=false}={}){
 m=m.clone();m.color=new T.Color(tint);m.envMapIntensity=.35
 m.onBeforeCompile=s=>{s.uniforms.uT=time;s.uniforms.uW=windU;s.uniforms.uSun=sunU;s.uniforms.uSunC=sunC;s.uniforms.uEye=eyeU;s.uniforms.uSnow=snowU
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uW;varying float vTone;varying float vH;varying vec3 vWp;'+noiseGL)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
   vec3 ip=instanceMatrix[3].xyz;float isc=length(instanceMatrix[1].xyz);
   #else
   vec3 ip=vec3(0.);float isc=1.;
   #endif
   float ph=dot(ip.xz,vec2(.31,.17)),hh=position.y*isc;vTone=h21(ip.xz*.37);vH=hh;
   float g=uW*(.6+.4*sin(uT*.31+ip.x*.02));float bend=(sin(uT*.9+ph)*.6+sin(uT*1.7+ph*1.7)*.25)*g*${sway.toFixed(2)}*pow(max(hh,0.)*.045,2.);
   transformed.x+=bend/isc;transformed.z+=bend*.6/isc;
   ${leaf?`transformed+=normal*sin(uT*(2.2+vTone)+position.x*9.+position.z*7.+ph)*.035*g*${flutter.toFixed(2)}/isc;`:''}`)
   .replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*'+(`\n#ifdef USE_INSTANCING\ninstanceMatrix*\n#endif\n`)+'vec4(transformed,1.)).xyz;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vTone;varying float vH;varying vec3 vWp;uniform vec3 uSun,uSunC,uEye;uniform float uSnow;'+noiseGL)
   .replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.rgb*=1.+(vTone-.5)*${var_.toFixed(2)};${leaf?'diffuseColor.rgb*=mix(vec3(1.),vec3(1.12,1.04,.78),vTone*vTone*.6);diffuseColor.rgb*=.72+.36*vnz(vWp.xz*.7+vWp.y*.5);':''}
   ${moss?'{float mn=vnz(vWp.xz*3.+vWp.y*2.)*.6+vnz(vWp.xz*11.+vWp.y*7.)*.4;diffuseColor.rgb*=mix(.34,1.,smoothstep(-.05,.75,vH));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.040,.062,.016)*(.5+mn),smoothstep(.55,.85,mn+.42-vH*.5)*.72);}':''}float cd=distance(vWp,cameraPosition);if(cd<${leaf?'2.7':'.8'}&&h21(gl_FragCoord.xy)>${leaf?'cd/2.2-.25':'(cd-.55)*4.'})discard;${leaf?'{vec3 ea=uEye-cameraPosition,eb=vWp-cameraPosition;float et=dot(eb,ea)/dot(ea,ea);if(et>0.&&et<.98){float ep=length(eb-ea*et);if(ep<.95&&h21(gl_FragCoord.xy+3.)>smoothstep(.35,.95,ep))discard;}}':''}`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   if(uSnow>.01){float up=${leaf?'.35+.65*abs(':'('}inverseTransformDirection(vNormal,viewMatrix).y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.96),uSnow*smoothstep(.45,.85,up+(vnz(vWp.xz*3.)-.5)*.5)*${leaf?'.72':'.95'});}`)
   .replace('#include <lights_fragment_end>',leaf?'#include <lights_fragment_end>\nreflectedLight.directSpecular*=.12;reflectedLight.indirectSpecular*=.3;reflectedLight.indirectDiffuse*=1.25;':'#include <lights_fragment_end>')
   .replace('#include <normal_fragment_begin>',leaf?'#include <normal_fragment_begin>\nnormal=normalize(vNormal);':'#include <normal_fragment_begin>')
   .replace('#include <opaque_fragment>',leaf?`{vec3 V=normalize(cameraPosition-vWp);float tr=pow(max(dot(-V,uSun),0.),3.);outgoingLight+=diffuseColor.rgb*vec3(1.05,1.1,.5)*uSunC*tr*.2*(.4+.6*vTone);}\n#include <opaque_fragment>`:'#include <opaque_fragment>')}
 m.customProgramCacheKey=()=>'leafy'+leaf+sway+flutter+var_+moss
 if(leaf){m.side=T.DoubleSide;m.alphaTest=.38;m.transparent=false}
 return m
}
export const uniforms={time,windU,camU,sunU,sunC,eyeU,snowU}
// ── arazi malzemesi: orman tabanı, toprak, çakıl, çayır; ağaç gölgesi haritası
function maskTexture(){
 const S=1040,k=S/SIZE,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d',{willReadFrequently:true}),X=v=>(v+HALF)*k
 const chan=draw=>{g.globalCompositeOperation='source-over';g.filter='none';g.fillStyle='#000';g.fillRect(0,0,S,S);draw(g);const d=g.getImageData(0,0,S,S).data,o=new Uint8Array(S*S);for(let i=0;i<o.length;i++)o[i]=d[i*4];return o}
 const line=(q,extra,col)=>{g.strokeStyle=col;g.lineWidth=(q.w*2+extra)*k;g.lineCap=g.lineJoin='round';g.beginPath();q.p.forEach(([x,z],i)=>{if(!i)return g.moveTo(X(x),X(z));const a=q.p[i-1];g.quadraticCurveTo(X(a[0]),X(a[1]),X((a[0]+x)/2),X((a[1]+z)/2));if(i===q.p.length-1)g.lineTo(X(x),X(z))});g.stroke()}
 const R=chan(()=>{g.filter='blur(1.6px)';for(const q of PATHS){line(q,1.4,'#555');line(q,.1,'#fff')}g.filter='blur(3px)';g.fillStyle='#fff';for(const [p,r] of clear){g.globalAlpha=.55;g.beginPath();g.arc(X(p.x),X(p.z),r*.62*k,0,7);g.fill()}g.globalAlpha=.8;g.fillRect(X(-79),X(-13),46*k,26*k);g.globalAlpha=1})
 const Gm=chan(()=>{g.filter='blur(6px)';g.fillStyle='#8a8a8a';g.beginPath();g.arc(X(MERA.x),X(MERA.z),MERA.r*k*1.06,0,7);g.fill();g.fillRect(X(PLOT.x0-6),X(PLOT.z0-6),66*k,52*k);g.filter='blur(4px)';g.fillStyle='#707070';g.fillRect(X(-78),X(-14),46*k,28*k)
  g.filter='none';g.fillStyle='#fff';g.fillRect(X(PLOT.x0+.4),X(-3.9),54*k,23.2*k);g.fillRect(X(-26.6),X(-7.9),11.6*k,4*k);g.fillRect(X(21.9),X(-19.6),5.2*k,16*k)})
 const Bm=chan(()=>{g.filter='blur(1px)';g.fillStyle='#fff';g.fillRect(X(PARK.x0-.6),X(PARK.z0),(PARK.x1-PARK.x0+.6)*k,(PARK.z1-PARK.z0)*k);g.beginPath();g.moveTo(X(50),X(-5));g.lineTo(X(60),X(-1.5));g.lineTo(X(60),X(4));g.lineTo(X(50),X(5));g.fill()})
 const Am=chan(()=>{g.globalCompositeOperation='lighter';const sp=document.createElement('canvas');sp.width=sp.height=32;const q=sp.getContext('2d'),gr=q.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(120,120,120,1)');gr.addColorStop(.6,'rgba(70,70,70,1)');gr.addColorStop(1,'rgba(0,0,0,1)');q.fillStyle=gr;q.fillRect(0,0,32,32);for(const t of trees){const r=(t.k==='S'?2.6:4.3)*k;g.drawImage(sp,X(t.x)-r,X(t.z)-r,r*2,r*2)}})
 const o=new Uint8Array(S*S*4);for(let i=0;i<S*S;i++){o[i*4]=R[i];o[i*4+1]=Gm[i];o[i*4+2]=Bm[i];o[i*4+3]=Am[i]}
 const t=new T.DataTexture(o,S,S,T.RGBAFormat);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;t.anisotropy=4;t.userData={o,S,k}
 return t
}
const texLoader=new T.TextureLoader()
export const tex=(n,{srgb=true,rep=true,an=8}={})=>{const t=texLoader.load(assetURL('gonen/'+n+'.webp'));if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=an;return t}
export let mask=null
export const canopy=(x,z)=>{if(!mask)return 0;const {o,S,k}=mask.userData,i=min(S-1,max(0,floor((x+HALF)*k))),j=min(S-1,max(0,floor((z+HALF)*k)));return o[(j*S+i)*4+3]/255}
export const surface=(x,z)=>{if(!mask)return 'forest';const {o,S,k}=mask.userData,i=min(S-1,max(0,floor((x+HALF)*k))),j=min(S-1,max(0,floor((z+HALF)*k))),q=(j*S+i)*4;return o[q+2]>120?'gravel':o[q]>140?'dirt':o[q+1]>90?'grass':'forest'}
let heightTex=null
export function terrain(root){
 mask=maskTexture()
 const g=new T.PlaneGeometry(SIZE,SIZE,N-1,N-1);g.rotateX(-pi/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,G[i]);g.computeVertexNormals()
 heightTex=new T.DataTexture(Uint16Array.from(G,v=>T.DataUtils.toHalfFloat(v)),N,N,T.RedFormat,T.HalfFloatType);heightTex.magFilter=heightTex.minFilter=T.LinearFilter;heightTex.needsUpdate=true
 const m=new T.MeshStandardMaterial({map:tex('forest_d'),normalMap:tex('forest_n',{srgb:false}),roughness:.96,normalScale:new T.Vector2(.9,.9)}),D={value:tex('path_d')},Gr={value:tex('gravel_d')},L={value:tex('grass_d')},M={value:mask}
 m.envMapIntensity=.25
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uD:D,uG:Gr,uL:L,uM:M,uSnow:snowU})
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position.xz;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vL;uniform float uSnow;uniform sampler2D uD,uG,uL,uM;'+noiseGL)
   .replace('#include <map_fragment>',`
   if(vL.x>${(PLOT.x0+.02).toFixed(2)}&&vL.x<${(PLOT.x1-.02).toFixed(2)}&&vL.y>${(PLOT.z0+.02).toFixed(2)}&&vL.y<${(PLOT.z1-.02).toFixed(2)})discard; // arsa zemini ayrı çizilir
   vec4 mk=texture2D(uM,vL/${SIZE}.+.5);float n1=vnz(vL*.21),n2=vnz(vL*.9+31.);
   vec2 u=vL*.29;vec3 f1=texture2D(map,u).rgb,f2=texture2D(map,mat2(.8,-.6,.6,.8)*vL*.083).rgb;vec3 fo=mix(f1,f1*f2*2.3,.55);
   float sh=mk.a;fo=mix(fo*vec3(1.02,1.05,.86),fo*vec3(.74,.60,.44),smoothstep(.12,.75,sh+(n1-.5)*.4)); // sık ağaç altı: iğne yaprak kahverengisi
   vec3 di=texture2D(uD,vL*.24).rgb;di=mix(di,vec3(dot(di,vec3(.33))),.45)*vec3(1.02,.94,.82);
   vec3 gr=texture2D(uG,vL*.42).rgb*vec3(.93,.90,.85)*(.82+.3*n1);
   vec3 la=texture2D(uL,vL*.35).rgb*vec3(1.55,1.45,1.1)*(.75+.5*n1);
   float e=(n2-.5)*.55;vec3 c=mix(fo,la,smoothstep(.2,.62,mk.g+e*.6));c=mix(c,di,smoothstep(.34,.66,mk.r+e*.8));c=mix(c,gr,smoothstep(.4,.6,mk.b+e*.4));
   c*=1.-.42*smoothstep(.15,.95,sh)*(1.-mk.b);
   c=mix(c,vec3(.84,.88,.94)*(.9+.12*n2),uSnow*smoothstep(.0,.5,uSnow*1.3-sh*.55-mk.r*.25+(n2-.5)*.6));diffuseColor.rgb*=c;`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,vNormal,.25));')
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>')}
 const t=new T.Mesh(g,m);t.receiveShadow=true;t.castShadow=false;m.normalMap.repeat.set(SIZE*.29,SIZE*.29);t.frustumCulled=false;t.userData.shed=true;root.add(t);return t
}
// ── çim: kamerayla birlikte sonsuz döşenen tek çizim; yükseklik ve tür dokudan okunur
export function grass(root,count=26000){
 const B=7,vs=[],uv=[],ix=[];let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647
 for(let b=0;b<B;b++){const a=r()*6.283,x=(r()-.5)*.30,z=(r()-.5)*.30,w=.0075+r()*.006,h=.65+r()*.55,l=.12+r()*.34,cx=cos(a),sx=sin(a),k=vs.length/3
  for(const [t,ww] of [[0,1],[.55,.72],[1,0]])for(const s of ww?[-1,1]:[0]){const o=l*t*t;vs.push(x+cx*w*ww*s-sx*o,t*h,z+sx*w*ww*s+cx*o);uv.push(s*.5+.5,t)}
  ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(vs.map((_,i)=>i%3===1?1:0),3));g.setIndex(ix)
 const off=new Float32Array(count*4);for(let i=0;i<count;i++){off[i*4]=r();off[i*4+1]=r();off[i*4+2]=r();off[i*4+3]=r()}
 g.setAttribute('aO',new T.InstancedBufferAttribute(off,4));g.instanceCount=count
 const m=new T.MeshLambertMaterial({color:'#ffffff',side:T.DoubleSide}),U={uSnow:snowU,uC:camU,uT:time,uW:windU,uM:{value:mask},uH:{value:heightTex},uSun:sunU,uSunC:sunC,uTile:{value:30},uP:{value:new T.Vector4(0,0,0,0)},uB:{value:new T.Vector4(999,999,0,0)}}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U)
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
  attribute vec4 aO;uniform vec3 uC;uniform float uT,uW,uTile,uSnow;uniform sampler2D uM,uH;uniform vec4 uP,uB;varying vec3 vCol;varying float vTip;varying vec3 vWg;${noiseGL}`)
  .replace('#include <begin_vertex>',`
  vec2 L=(aO.xy+floor(uC.xz/uTile-aO.xy+.5))*uTile; // yerel konum, kameraya en yakın kopya
  float dc=distance(L,uC.xz)/(uTile*.5);vec4 mk=texture2D(uM,L/${SIZE}.+.5);
  bool plot=L.x>${PLOT.x0}.&&L.x<${PLOT.x1}&&L.y>${PLOT.z0}.&&L.y<${PLOT.z1};
  float lawn=plot?step(.92,mk.g):0.,mead=plot?0.:smoothstep(.22,.5,mk.g),wood=(plot?0.:1.)*(1.-mead);
  float keep=(1.-smoothstep(.12,.4,mk.r))*(1.-step(.2,mk.b));
  float hgt=lawn*(.062+.026*aO.z)+mead*(.16+.34*aO.z*vnz(L*.35))+wood*step(.70+.2*mk.a,vnz(L*.45+7.)*.7+aO.w*.42)*(.14+.22*aO.z);
  hgt*=keep*(1.-smoothstep(.72,1.,dc));
  float lakeq=length((L-vec2(${LAKE.x}.,${LAKE.z}.))/vec2(${LAKE.rx+3}.,${LAKE.rz+3}.));hgt*=step(1.,lakeq);
  float a=aO.w*6.283,ca=cos(a),sa=sin(a);vec3 q=vec3(position.x*ca-position.z*sa,position.y,position.x*sa+position.z*ca);
  float spread=mix(1.15,1.7,mead+wood);float t=uv.y,wv=sin(uT*1.6+L.x*.5+L.y*.35)*.5+sin(uT*2.9+L.x*1.3)*.25;
  float gy=plot?0.:texture2D(uH,(L/${SIZE.toFixed(1)}+.5)*${((N-1)/N).toFixed(6)}+${(.5/N).toFixed(6)}).r;
  vec3 transformed=vec3(L.x+q.x*spread*(.35+hgt*2.),gy+q.y*hgt,L.y+q.z*spread*(.35+hgt*2.));
  transformed.xz+=wv*uW*t*t*hgt*.42;
  // ayak ve top çimi yatırır
  vec2 dp=transformed.xz-uP.xy;float pd=length(dp),pr=(1.-smoothstep(.12,.42,pd))*uP.z;transformed.xz+=normalize(dp+1e-4)*pr*t*hgt*.9;transformed.y-=pr*t*hgt*.72;
  vec2 db=transformed.xz-uB.xy;float bd=length(db),br=(1.-smoothstep(.05,.24,bd))*uB.z;transformed.y-=br*t*hgt*.8;
  hgt*=1.;if(hgt<.012||!plot&&distance(vec3(L.x,gy+hgt,L.y),uC)<1.5)transformed=vec3(0.,-999.,0.);
  float str=step(.5,fract(L.x/4.4));vTip=t;
  vec3 lc=mix(vec3(.075,.20,.035),vec3(.19,.42,.075),t)*mix(.84,1.1,str);vec3 mc=mix(vec3(.09,.17,.035),vec3(.46,.55,.17),t*t)*(.7+.5*aO.z);vec3 wc=mix(vec3(.055,.10,.025),vec3(.24,.36,.10),t);
  vCol=(lawn*lc+mead*mc+wood*wc)*(.82+.36*aO.w)*(1.-.45*smoothstep(.2,.95,mk.a)*(1.-lawn));vCol=mix(vCol,vec3(.80,.85,.92),uSnow*mix(.35,.95,t));transformed.y-=uSnow*t*hgt*.35;vWg=(modelMatrix*vec4(transformed,1.)).xyz;`)
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCol;varying float vTip;varying vec3 vWg;uniform vec3 uSun,uSunC;')
   .replace('#include <map_fragment>','diffuseColor.rgb=vCol;')
   .replace('#include <opaque_fragment>',`{vec3 V=normalize(cameraPosition-vWg);float tr=pow(max(dot(-V,uSun),0.),2.5);
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS>0
   float shd=reflectedLight.directDiffuse.g/max(.02,diffuseColor.g);shd=clamp(shd*1.2,0.,1.);
   #else
   float shd=1.;
   #endif
   outgoingLight+=diffuseColor.rgb*vec3(1.2,1.15,.45)*uSunC*tr*vTip*.75*shd;outgoingLight+=uSunC*pow(max(dot(reflect(-uSun,vec3(0.,1.,0.)),V),0.),22.)*.10*vTip*shd;}
   #include <opaque_fragment>`).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.receiveShadow=true;o.castShadow=false;root.add(o);o.userData={U,count,shed:true};return o
}
// ── örnekleme: hücreli LOD
export async function planting(root,renderer){
 const [fir,tr,fern,shrub,r1,r2,k1,k2,l1,l2,dr]=await Promise.all(['Fir','Trees','Fern','Shrub','Rocks1','Rocks2','Stump1','Stump2','Trunk1','Trunk2','Branches'].map(loadModel))
 if(!fir||!tr)return null
 const parts=o=>{const L=[];o.updateMatrixWorld(true);const inv=new T.Matrix4().copy(o.matrixWorld).invert();o.traverse(m=>{if(m.isMesh){const g=m.geometry.clone().applyMatrix4(new T.Matrix4().multiplyMatrices(inv,m.matrixWorld));L.push({g,m:m.material})}});return L}
 const mats=new Map(),mat=(m,o)=>{const k=m.uuid+JSON.stringify(o);if(!mats.has(k))mats.set(k,leafy(m,o));return mats.get(k)}
 const isLeaf=m=>/leaf|twig/i.test(m.name),green={P:'#9fb79a',Q:'#8ea991',A:'#7f9a78',B:'#7f9a78',S:'#f2d79c',O:'#c9d9b4'}
 const dress=(o,k)=>parts(o).map(({g,m})=>({g,m:mat(m,isLeaf(m)?{tint:green[k]||'#ffffff',flutter:k==='S'?1.8:1}:{leaf:false,moss:true,tint:k==='S'?'#ffffff':'#c2b3a6'})}))
 const kinds={}
 const add=(k,lods,opt={})=>kinds[k]={lods,...opt}
 for(const k of ['A','B'])add(k,[0,1].map(i=>dress(fir.scene.getObjectByName(k+i),k)),{d:[15,58],h:15,tree:true})
 add('P',[0,1,2].map(i=>dress(tr.scene.getObjectByName('P'+i),'P')),{d:[15,42,95],h:1,tree:true})
 add('Q',[dress(tr.scene.getObjectByName('Q0'),'Q'),null,null],{d:[17,42,95],h:1,tree:true});kinds.Q.lods[1]=kinds.P.lods[1];kinds.Q.lods[2]=kinds.P.lods[2]
 add('S',[dress(tr.scene.getObjectByName('S0'),'S'),dress(tr.scene.getObjectByName('S1'),'S')],{d:[20,95],h:1,tree:true})
 // tekil parçaları merkeze taşı
 const single=(m,i,o)=>{const L=[];m.scene.updateMatrixWorld(true);m.scene.traverse(q=>{if(q.isMesh)L.push(q)});const q=L[i%L.length],g=q.geometry.clone().applyMatrix4(q.matrixWorld);g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);return [{g,m:mat(q.material,o)}]}
 for(let i=0;i<4;i++){add('F'+i,[single(fern,i,{tint:'#b9c9a0',sway:0,flutter:.5})],{d:[34],small:true});add('U'+i,[single(shrub,i,{tint:'#c4cfae',sway:0,flutter:.6})],{d:[34],small:true})}
 for(let i=0;i<12;i++)add('R'+i,[single(i<6?r1:r2,i%6,{leaf:false,tint:'#b9b5ac',var_:.25})],{d:[70],cast:true})
 add('K1',[single(k1,0,{leaf:false,tint:'#c8bba8'})],{d:[60],cast:true});add('K2',[single(k2,0,{leaf:false,tint:'#c8bba8'})],{d:[60],cast:true})
 add('L1',[single(l1,0,{leaf:false,tint:'#bdb2a4'})],{d:[60],cast:true});add('L2',[single(l2,0,{leaf:false,tint:'#bdb2a4'})],{d:[60],cast:true})
 for(let i=0;i<3;i++)add('D'+i,[single(dr,i,{leaf:false,tint:'#c0b5a6'})],{d:[24]})
 // uzak görünüş: her türün resmi bir kez çizilir
 const bill=billboards(renderer,{P:kinds.P.lods[0],Q:kinds.Q.lods[0],A:kinds.A.lods[0],B:kinds.B.lods[0],S:kinds.S.lods[0]})
 // hücreler
 const CS=26,CN=Math.ceil(SIZE/CS),cells=Array.from({length:CN*CN},(_,i)=>({x:-HALF+(i%CN+.5)*CS,z:-HALF+(floor(i/CN)+.5)*CS,y:0,T:[],P:[]}))
 const ci=(x,z)=>cells[min(CN-1,max(0,floor((z+HALF)/CS)))*CN+min(CN-1,max(0,floor((x+HALF)/CS)))]
 const M4=t=>{const m=new Float32Array(16),c=cos(t.r)*t.s,s=sin(t.r)*t.s;let ux=t.lx||0,uz=t.lz||0;if(t.slope){ux=-(ground(t.x+.5,t.z)-ground(t.x-.5,t.z));uz=-(ground(t.x,t.z+.5)-ground(t.x,t.z-.5))}
  m[0]=c;m[1]=-(c*ux-s*uz);m[2]=-s;m[4]=ux*t.s;m[5]=t.s;m[6]=uz*t.s;m[8]=s;m[9]=-(s*ux+c*uz);m[10]=c;m[12]=t.x;m[13]=t.y;m[14]=t.z;m[15]=1;return m}
 for(const t of trees){t.m=M4(t);const c=ci(t.x,t.z);c.T.push(t);c.y+=t.y}for(const t of props){t.m=M4(t);ci(t.x,t.z).P.push(t)}for(const c of cells)c.y=c.T.length?c.y/c.T.length:ground(c.x,c.z)
 const pool=(lod,cap,cast)=>{const a=new T.InstancedBufferAttribute(new Float32Array(cap*16),16);a.setUsage(T.DynamicDrawUsage);const ms=lod.map(({g,m})=>{const o=new T.InstancedMesh(g,m,1);o.instanceMatrix=a;o.count=0;o.frustumCulled=false;o.castShadow=cast;o.receiveShadow=true;root.add(o);return o});return {a,ms,cap,n:0}}
 for(const [k,q] of Object.entries(kinds)){if(q.tree)q.pools=q.lods.map((l,i)=>pool(l,[260,700,1500][i],i===0));else q.pools=[pool(q.lods[0],q.small?900:320,!!q.cast)]}
 kinds.Q.pools[1]=kinds.P.pools[1];kinds.Q.pools[2]=kinds.P.pools[2]
 // uzaktaki ağaçların gölgesi için en hafif biçim (yalnız gölge geçişinde görünür)
 const shadowMat=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),sh={P:shadowPool(kinds.P.lods[2]),A:shadowPool(kinds.A.lods[1]),S:shadowPool(kinds.S.lods[1])}
 function shadowPool(l){const q=pool(l,500,true);for(const o of q.ms){const m=o.material;o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.map,alphaTest:m.alphaTest,side:T.DoubleSide});o.material=shadowMat;o.renderOrder=-50}return q}
 const pushM=(p,m)=>{if(p.n<p.cap){p.a.array.set(m,p.n*16);p.n++}}
 const last={x:1e9,z:1e9,yaw:9,q:0},fr=new T.Frustum(),pm=new T.Matrix4(),sph=new T.Sphere()
 let quality=1,stats={}
 function update(cam,force){
  cam.updateMatrixWorld();const cx=cam.position.x-O.x,cz=cam.position.z-O.z,e=cam.matrixWorld.elements,yaw=Math.atan2(e[8],e[10]),py=e[9]
  if(!force&&hypot(cx-last.x,cz-last.z)<1.4&&abs(Math.atan2(sin(yaw-last.yaw),cos(yaw-last.yaw)))<.07&&abs(py-last.py)<.07&&last.q===quality)return false
  last.x=cx;last.z=cz;last.yaw=yaw;last.py=py;last.q=quality
  const all=new Set();for(const q of Object.values(kinds))for(const p of q.pools)all.add(p);for(const p of all)p.n=0;for(const p of Object.values(sh))p.n=0;bill.reset()
  fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const far=310*Math.min(1,.7+.3*quality)
  for(const c of cells){
   const dx=c.x-cx,dz=c.z-cz,d=hypot(dx,dz);if(d>far+20)continue
   sph.center.set(c.x+O.x,c.y+9,c.z+O.z);sph.radius=26;const seen=fr.intersectsSphere(sph),near_=d<64
   if(!seen&&!near_)continue
   for(const t of c.T){const q=kinds[t.k],a=t.x-cx,b=t.z-cz,dd=hypot(a,b)/quality;
    if(dd<36&&dd>=q.d[0])pushM(sh[t.k==='S'?'S':t.k==='A'||t.k==='B'?'A':'P'],t.m)
    if(!seen&&dd>q.d[0])continue
    let i=0;while(i<q.d.length&&dd>q.d[i])i++;if(i<q.d.length)pushM(q.pools[i],t.m);else bill.push(t)}
   if(d<90)for(const t of c.P){const q=kinds[t.k],dd=hypot(t.x-cx,t.z-cz)/quality;if(dd<q.d[0]&&(seen||dd<12))pushM(q.pools[0],t.m)}
  }
  let tri=0;for(const p of [...all,...Object.values(sh)]){p.a.needsUpdate=true;p.a.clearUpdateRanges?.();for(const o of p.ms){o.count=p.n;o.visible=p.n>0;tri+=p.n*(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3}}
  bill.commit();stats={tri,bill:bill.count};return true
 }
 function billboards(r,L){
  const W=256,H=512,K=Object.keys(L),rt=new T.WebGLRenderTarget(W*K.length,H,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,colorSpace:T.NoColorSpace}),s=new T.Scene(),cm=new T.OrthographicCamera(-1,1,1,0,.1,200),dim={}
  const old=r.getRenderTarget(),oc=new T.Color(),oa=r.getClearAlpha(),sh_=r.shadowMap.enabled,ac=r.autoClear;r.getClearColor(oc);r.shadowMap.enabled=false;r.setRenderTarget(rt);r.setClearColor(0x1c2a16,0);r.autoClear=false;rt.scissorTest=true
  K.forEach((k,i)=>{s.clear();let w=0,h=0;const ms=L[k].map(({g,m})=>{g.computeBoundingBox();w=max(w,-g.boundingBox.min.x,g.boundingBox.max.x);h=max(h,g.boundingBox.max.y);const o=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{m:{value:m.map},c:{value:m.color},H:{value:1}},vertexShader:'varying vec2 u;varying vec3 n;varying float y;void main(){u=uv;n=normal;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;uniform vec3 c;varying vec2 u;varying vec3 n;varying float y;void main(){vec4 q=texture2D(m,u);if('+(m.alphaTest?'q.a<.35':'false')+')discard;gl_FragColor=vec4(q.rgb*c*(.62+.38*n.y+.18*n.z),1.);}'}));if(m.map)o.material.uniforms.m.value.needsUpdate=!!m.map.image;s.add(o);return o})
   cm.left=-w;cm.right=w;cm.top=h;cm.bottom=0;cm.position.set(0,0,60);cm.updateProjectionMatrix();rt.viewport.set(i*W,0,W,H);rt.scissor.set(i*W,0,W,H);r.setRenderTarget(rt);r.clear();r.render(s,cm);dim[k]={i,w,h};ms.forEach(o=>o.material.dispose())})
  rt.scissorTest=false;rt.viewport.set(0,0,W*K.length,H);r.setRenderTarget(old);r.setClearColor(oc,oa);r.shadowMap.enabled=sh_;r.autoClear=ac
  const cap=9000,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3]);const A=new T.InstancedBufferAttribute(new Float32Array(cap*4),4),B=new T.InstancedBufferAttribute(new Float32Array(cap*3),3);A.setUsage(T.DynamicDrawUsage);B.setUsage(T.DynamicDrawUsage);g.setAttribute('aP',A);g.setAttribute('aS',B)
  const m=new T.MeshLambertMaterial({alphaTest:.4,side:T.DoubleSide,color:'#ffffff'});m.onBeforeCompile=q=>{q.uniforms.uA={value:rt.texture};q.uniforms.uT=time;q.uniforms.uSnow=snowU
   q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aP;attribute vec3 aS;varying vec2 vU;varying float vTone;').replace('#include <beginnormal_vertex>',`vec3 toC=vec3(cameraPosition.x-${O.x}.-aP.x,0.,cameraPosition.z-${O.z}.-aP.z);toC=normalize(toC);vec3 rt_=vec3(toC.z,0.,-toC.x);vec3 objectNormal=normalize(rt_*position.x*.75+toC*.55+vec3(0.,.35+.5*position.y,0.));`)
    .replace('#include <begin_vertex>',`vec3 transformed=aP.xyz+rt_*position.x*aS.x+vec3(0.,position.y*aS.y,0.);vU=vec2((abs(aS.z)-1.+(position.x*sign(aS.z)*.5+.5))/${K.length}.,position.y);vTone=aP.w;`)
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uA;uniform float uSnow;varying vec2 vU;varying float vTone;').replace('#include <map_fragment>','vec4 bt=texture2D(uA,vU);diffuseColor=vec4(bt.rgb/max(bt.a,.25)*(.82+.36*vTone),bt.a);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.9),uSnow*.5);').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')}
  const o=new T.Mesh(g,m);o.frustumCulled=false;o.userData.shed=true;root.add(o);let n=0
  return {mesh:o,rt,reset(){n=0},push(t){if(n>=cap)return;const q=dim[t.k],k=t.s;A.array.set([t.x,t.y,t.z,t.r/6.283],n*4);B.array.set([q.w*k,q.h*k,(q.i+1)*(t.r>3.14?1:-1)],n*3);n++},commit(){g.instanceCount=n;A.needsUpdate=B.needsUpdate=true;o.visible=n>0},get count(){return n}}
 }
 return {update,kinds,set quality(v){quality=v},get quality(){return quality},get stats(){return stats},bill}
}
// ── havuz suyu: kırılma parıltısı, dipte ışık ağları
export function poolMesh(root,r,y){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:time,sun:sunU,sc:sunC,sky:{value:new T.Color('#a9cfe2')},fogC:{value:new T.Color()},fogD:{value:.005},dk:{value:1}},vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:`varying vec3 w;uniform float t,fogD,dk;uniform vec3 sun,sc,sky,fogC;${noiseGL}
  float ca(vec2 p){float a=vnz(p*2.3+t*.35),b=vnz(p*2.3-vec2(t*.3,t*.22)+7.);return pow(1.-abs(a-b),14.);}
  void main(){vec2 p=w.xz;float h=vnz(p*2.+t*.6),hx=vnz(p*2.+vec2(.2,0.)+t*.6),hz=vnz(p*2.+vec2(0.,.2)+t*.6);vec3 n=normalize(vec3((h-hx)*.5,1.,(h-hz)*.5)),V=normalize(cameraPosition-w);
  float fr=.03+.97*pow(1.-max(dot(n,V),0.),4.5);vec3 R=reflect(-V,n);vec3 c=mix(vec3(.015,.27,.36)*dk,sky*dk*.8,fr);c+=vec3(.35,.75,.8)*ca(p*1.25+n.xz*.3)*.17*(dk*.8+.1);c+=sc*pow(max(dot(R,sun),0.),300.)*2.;
  float d=distance(cameraPosition,w),f=1.-exp(-fogD*fogD*d*d);gl_FragColor=vec4(mix(c,fogC,f),mix(.46,.95,fr));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`})
 const g=new T.PlaneGeometry(r.x1-r.x0,r.z1-r.z0);g.rotateX(-pi/2);const o=new T.Mesh(g,m);o.position.set((r.x0+r.x1)/2,y,(r.z0+r.z1)/2);o.renderOrder=2;root.add(o);return o
}
// ── göl yüzeyi
export function lakeMesh(root){
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:time,sun:sunU,sc:sunC,sky:{value:new T.Color('#9fc4d8')},deep:{value:new T.Color('#0c2a26')},fogC:{value:new T.Color()},fogD:{value:.005},dk:{value:1}},vertexShader:'varying vec3 w;varying vec2 l;void main(){l=position.xz;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:`varying vec3 w;varying vec2 l;uniform float t,fogD,dk;uniform vec3 sun,sc,sky,deep,fogC;${noiseGL}
  void main(){vec2 p=w.xz;vec2 e=vec2(.12,0.);
  #define F(q) (.55*vnz(q*1.7+vec2(t*.45,t*.25))+.4*vnz(q*vec2(4.1,3.2)-vec2(t*.6,t*.2))+.22*vnz(q*9.+vec2(-t*.8,t*1.1)))
  float d=distance(cameraPosition,w),am=.15/(1.+d*.055);float h=F(p),hx=F(p+e.xy),hz=F(p+e.yx);vec3 n=normalize(vec3((h-hx)*am/.12,1.,(h-hz)*am/.12)),V=normalize(cameraPosition-w);
  float fr=.025+.975*pow(1.-max(dot(n,V),0.),5.);vec3 R=reflect(-V,n);R.y=abs(R.y);float az=atan(R.x,R.z),sk=.30+.16*vnz(vec2(az*7.+40.,3.))+.10*vnz(vec2(az*26.+90.,5.));float tree=smoothstep(sk-.10,sk+.22,R.y+(h-.86)*.05);
  vec3 rf=mix(vec3(.045,.085,.045)*(.7+.6*vnz(vec2(az*22.+90.,R.y*14.))),sky,tree)*dk;float sh=smoothstep(.72,1.02,length(l/vec2(${LAKE.rx}.,${LAKE.rz}.)));vec3 c=mix(mix(deep,vec3(.09,.13,.07),sh)*dk,rf,min(1.,fr*1.15));c+=sc*pow(max(dot(R,sun),0.),320.)*1.5;
  float a=mix(mix(.93,.55,sh),.98,fr);float f=1.-exp(-fogD*fogD*d*d);gl_FragColor=vec4(mix(c,fogC,f),a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`})
 const g=new T.CircleGeometry(1,56);g.rotateX(-pi/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),w=hypot(p.getX(i),p.getZ(i))*(1.12)*(1+.10*sin(a*3+1)+.07*sin(a*5));p.setXYZ(i,cos(a)*LAKE.rx*w,0,sin(a)*LAKE.rz*w)}
 const o=new T.Mesh(g,m);o.position.set(LAKE.x,LAKE.level,LAKE.z);o.renderOrder=2;root.add(o);return o
}
export function tickUniforms(dt,sunDir,sunColor,sunI,wind){time.value+=dt;windU.value=wind;sunU.value.copy(sunDir);sunC.value.copy(sunColor).multiplyScalar(sunI)}
export {pathDist,rd,sst,lerp}

