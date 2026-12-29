
import {toyBall,BALLR} from './items.js'
import * as T from './three.js'
import {PIST,pistte} from './bowling.js'
// ═══════════════════════════════════════════════════════════════════════════════
//  KAOS MOTORU · v6
//  - Hafif rijit cisim fiziği (küre/kutu, uyku, alt adımlar, yığın, yuvarlanma)
//  - Bina geometrisini 2B yürünebilirlik haritasından okur: iç duvarlar çarpar,
//    teras korkuluğu 1.12 m'ye kadar çarpar, üstünden geçen 34 kat aşağı düşer.
//  - GPU parçacık havuzu (toplamsal + normal), zemin lekeleri (decal)
//  - Fırlatılabilirler: terlik, su balonu, domates, muz kabuğu, havai fişek, konfeti, su tabancası
//  - Kaos puanı + kombo çarpanı + uçan yazılar + rozet sistemi (kalıcı)
// ═══════════════════════════════════════════════════════════════════════════════
const {abs,min,max,sin,cos,PI:pi,hypot,random:rnd,floor:fl,sqrt}=Math
const TAU=pi*2,G=17.5,BIAS=G/240,RAIL=1.12,ROOF=3.35
const v3=()=>new T.Vector3()
const lerp=(a,b,t)=>a+(b-a)*t
const pick=a=>a[fl(rnd()*a.length)]

export const BADGES=[
 ['first','İlk Hasar','Bir eşyaya çarp ya da tekmele.','footprints',20],
 ['slipper','Anne Terliği','10 terlik fırlat.','zap',40],
 ['slipperHit','Nokta Atışı','Terlikle bir şeyi havada vur.','crosshair',60],
 ['banana','Klasik','Muz kabuğuna bas.','banana',50],
 ['firework','Şenlik','Bir havai fişek patlat.','sparkles',40],
 ['indoor','Komşular Şikayetçi','Havai fişeği evin içinde patlat.','siren',120],
 ['night','Boğaz Gecesi','Açık bir gecede havai fişek patlat.','moon-star',80],
 ['fall34','Yerçekimi Deneyi','Bir eşyayı 34. kattan aşağı düşür.','arrow-down-to-line',60],
 ['pyramid','Strike!','Bütün lobutları devir.','boxes',80],
 ['k1','Kaos Çırağı','Bir oturumda 1.000 kaos puanı.','flame',50],
 ['k10','Keçi Ruhu','Bir oturumda 10.000 kaos puanı.','skull',300],
 ['combo8','Zincirleme','×8 kombo yap.','link',100],
 ['swish','Swish','Basket at.','circle-dot',40],
 ['fivefive','Ev Sahibi','Basket mini oyununda 5/5.','trophy',250],
 ['bull','Tam Ortası','Dartta 50 puanlık merkeze vur.','target',80],
 ['drunkBull','Sarhoş Dartçı','Sarhoşken merkeze vur.','wine',200],
 ['flop','Kendini Bırak','10 kez kendini yere at.','person-standing',40],
 ['wet','Su Savaşı','15 su balonu patlat.','droplets',60],
 ['rollPro','Usta Sarıcı','Ciguranziyi tek ıska olmadan sar.','leaf',40],
 ['plumber','Tesisatçı','Tıkanan klozeti pompala.','wrench',50],
 ['boom','Bomba Gibi','Tuvalet yüzünden patla.','bomb',90],
 ['shower','Ilık Ilık','Duş suyunu tam ayarla.','shower-head',30],
 ['confetti','Parti Başlasın','Konfeti patlat.','party-popper',30],
 ['goal','Gol!','Topu terasta 12 m/s üstünde tekmele.','goal',50],
 ['dog','Can Dostu','Alice’i sev.','heart',30],
 ['fetch','Getir!','Alice topu sana getirsin.','paw-print',50],
 ['radio','Kartal FM','Terasta radyoyu aç.','music',20],
 ['kickflip','Kickflip','Kaykayla kickflip yap.','gamepad-2',40],
 ['dunk','Çembere Asılan','Smaç bas.','trophy',120],
 ['grind','Korkuluk Kuşu','Korkulukta kaykayla kay.','gamepad-2',80],
 ['parry','Karşılık','Bir darbeyi son anda karşıla.','shield',60],
 ['mop','Temizlik Kadrosu','30 leke sil.','spray-can',60],
 ['takla','Baş Aşağı','Bisikletle geri takla at.','gamepad-2',80],
 ['bmx5','Beş Bin','Bisikletle tek komboda 5.000 puan.','trophy',200],
 ['golsuper','Göl Uçuşu','Gölün üstünde superman yap.','droplets',150],
 ['kanat','Kanatlandın','Yelken kanatla havalan.','wind',60],
 ['bulut','Bulutun İçinden','Kanatla buluttan geçip Gönen’e çık.','wind',150],
 ['kanatEv','Eve Dönüş','Kanatla terasa in.','house',120],
 ['dede','Kırk Yıl Sonra','Denizdeki sesi sustur.','trophy',300],
 ['saksi','Saksı Sanatçısı','Saklambaçta turu eşya olarak bitir.','eye',150],
 ['akbilsiz','Akbilsiz','Vapurun güvertesine in.','trophy',150],
 ['dodge','Matrix','Canavar Alice’in halkasının üstünden atla.','person-standing',60]
]
const SAY={
 kick:['Tekme!','Pof!','Gitti!','Uçtu!'],slip:['Muz!','Pataaak!','Ayağın kaydı!'],
 splash:['Şlap!','Islandı!','Su savaşı!'],slipper:['Terlik!','Anne usulü!','Şlak!'],fall:['Aşağı gitti…','34 kat!','Yolculuk!']
}

export function makeChaos({scene,cam,free,ev,inBuilding,notify,audio,reward,icon,getDrunk,getMode,getWeather,sfx,onEvent,mods={}}){
 const MOD=(k,d=1)=>mods[k]?mods[k]():d
 const S=(n,o)=>sfx?.play(n,o),api={bowlingModel:null}
 const rootK=new T.Group(),rootG=new T.Group(),fxRoot=new T.Group();rootK.name='chaos';let root=rootK,env=null;const stash={k:[],g:[]};scene.add(rootK,rootG,fxRoot)
 // ─────────────────────── Zemin haritası: terası ve iç mekanı tara
 const terrace=[],MX=[-22,22],MZ=[-22,-.4]
 const outside=(x,z)=>z<-.45
 const walk=(x,z)=>{try{return !!free(x,z)}catch{return false}}
 for(let x=MX[0];x<=MX[1];x+=.5)for(let z=MZ[0];z<=MZ[1];z+=.5)if(walk(x,z))terrace.push([x,z])
 const tb=terrace.reduce((b,[x,z])=>[min(b[0],x),max(b[1],x),min(b[2],z),max(b[3],z)],[99,-99,99,-99])
 const spot=(x,z,r=0)=>{ // yakındaki boş zemin
  for(let k=0;k<200;k++){const a=k*2.399,d=sqrt(k)*.25,px=x+cos(a)*d,pz=z+sin(a)*d;if(walk(px,pz)&&walk(px+r,pz)&&walk(px-r,pz)&&walk(px,pz+r)&&walk(px,pz-r))return [px,pz]}
  return [x,z]
 }
 // Bir noktadaki zemin yüksekliği: yürünebilir → 0; bina içi duvar → engel; korkuluk dışı → boşluk
 // Gönen'de bowling pisti (v69) düz ve kaygan: zemin yüksekliği, sekme ve sürtünme araziden değil pistten gelir
 const pist=(x,z)=>pistte(x,z)&&!env.zone
 const zem=(x,z)=>pist(x,z)?env.y(x,z)+(abs(z-PIST.z)<PIST.yari?PIST.ust:0):env.y(x,z)
 const soft=(x,z)=>pist(x,z)?1:env.soft?.(x,z)??1
 const floorAt=(x,z)=>env?zem(x,z):walk(x,z)||inBuilding(x,z)?0:-120
 // ─────────────────────── Malzemeler ve kanvas dokular
 const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
 const cardboard=canvasTex(256,256,(g,w,h)=>{
  g.fillStyle='#b88a55';g.fillRect(0,0,w,h)
  for(let i=0;i<1400;i++){g.fillStyle=`rgba(${rnd()<.5?90:230},${rnd()<.5?60:190},40,${rnd()*.08})`;g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1)}
  g.fillStyle='#d9b67a';g.fillRect(0,h*.46,w,h*.08);g.strokeStyle='#7a5530';g.lineWidth=3;g.strokeRect(4,4,w-8,h-8)
  g.fillStyle='#5b3b1d';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText('KIRILIR',w/2,h*.32);g.font='22px sans-serif';g.fillText('⇧ BU TARAF ⇧',w/2,h*.78)
 })
 const ballTex=canvasTex(512,256,(g,w,h)=>{
  g.fillStyle='#f6f6f2';g.fillRect(0,0,w,h);g.fillStyle='#1b1b1e'
  for(let i=0;i<12;i++){const x=(i%6)*w/6+(i>5?w/12:0),y=i>5?h*.7:h*.3;g.beginPath();for(let k=0;k<5;k++){const a=k*TAU/5-pi/2;g.lineTo(x+cos(a)*26,y+sin(a)*26*.9)}g.fill()}
 })
 const beachTex=canvasTex(512,256,(g,w,h)=>{const cs=['#ff4d4d','#ffffff','#ffd23f','#ffffff','#3fa7ff','#ffffff'];cs.forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*w/6,0,w/6+1,h)});g.fillStyle='#fff';g.beginPath();g.arc(w/2,0,30,0,TAU);g.arc(w/2,h,30,0,TAU);g.fill()})
 const cone=canvasTex(64,128,(g,w,h)=>{g.fillStyle='#ff6a1a';g.fillRect(0,0,w,h);g.fillStyle='#f4f4f4';g.fillRect(0,h*.28,w,h*.14);g.fillRect(0,h*.58,w,h*.12)})
 const splatTex=(col)=>canvasTex(256,256,(g,w,h)=>{
  g.translate(w/2,h/2);g.fillStyle=col
  for(let i=0;i<26;i++){const a=rnd()*TAU,d=rnd()*80,r=8+rnd()*34;g.globalAlpha=.55+rnd()*.45;g.beginPath();g.arc(cos(a)*d,sin(a)*d,r,0,TAU);g.fill()}
  for(let i=0;i<40;i++){const a=rnd()*TAU,d=70+rnd()*50;g.beginPath();g.arc(cos(a)*d,sin(a)*d,2+rnd()*6,0,TAU);g.fill()}
 })
 const splats={red:splatTex('#b3121a'),water:splatTex('#0a1a26'),yellow:splatTex('#f2d64a'),soot:splatTex('#141110')}
 const std=(o)=>new T.MeshStandardMaterial({roughness:.6,...o})
 const M={
  box:std({map:cardboard,roughness:.9}),ball:std({map:ballTex,roughness:.45}),beach:std({map:beachTex,roughness:.35}),
  can:std({color:'#c9cfd6',metalness:.9,roughness:.25}),canRed:std({color:'#c8102e',metalness:.6,roughness:.3}),canBlue:std({color:'#1f6f8b',metalness:.6,roughness:.3}),
  cone:std({map:cone,roughness:.7}),rubber:std({color:'#262629',roughness:.95}),
  slipper:std({color:'#2b6fd6',roughness:.8}),strap:std({color:'#f2f2f2',roughness:.7}),
  balloon:new T.MeshPhysicalMaterial({color:'#4fb6ff',roughness:.12,transparent:true,opacity:.85,clearcoat:1}),
  tomato:std({color:'#d1261c',roughness:.25}),leaf:std({color:'#3f8f2f'}),
  banana:std({color:'#f5d23a',roughness:.55}),bananaIn:std({color:'#fff4c8',roughness:.8}),
  rocket:std({color:'#c41d3a',roughness:.4}),rocketTip:std({color:'#f2c14e',metalness:.6,roughness:.3}),stick:std({color:'#8a6a3e'}),
  confetti:std({color:'#9b5cff',roughness:.4}),
  orange:std({color:'#ee6a1f',roughness:.85}),rim:std({color:'#e0461d',metalness:.6,roughness:.35}),board:new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.05,transparent:true,opacity:.6}),
  pole:std({color:'#2d3138',metalness:.8,roughness:.35}),pin:std({color:'#f7f4ee',roughness:.25}),pinStripe:std({color:'#d1261c',roughness:.3,side:T.DoubleSide}),bowl:std({color:'#1b2a6b',roughness:.12,metalness:.2}),net:new T.MeshBasicMaterial({color:'#fafafa',wireframe:true,transparent:true,opacity:.75})
 }
 // ─────────────────────── Parçacık havuzları (tek draw call, GPU boyut/renk/alfa)
 function pool(N,blending){
  const pos=new Float32Array(N*3),col=new Float32Array(N*4),size=new Float32Array(N)
  const vel=new Float32Array(N*3),life=new Float32Array(N),max_=new Float32Array(N),grav=new Float32Array(N),drag=new Float32Array(N),fade=new Float32Array(N),s0=new Float32Array(N),flutter=new Float32Array(N),bounce=new Float32Array(N)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('color',new T.BufferAttribute(col,4).setUsage(T.DynamicDrawUsage))
  g.setAttribute('size',new T.BufferAttribute(size,1).setUsage(T.DynamicDrawUsage))
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending,uniforms:{scale:{value:600}},
   vertexShader:'uniform float scale;attribute float size;attribute vec4 color;varying vec4 vC;void main(){vC=color;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*scale/max(-mv.z,.2);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'varying vec4 vC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=1.-smoothstep(.35,1.,r);if(a<.01)discard;gl_FragColor=vec4(vC.rgb*'+(blending===T.AdditiveBlending?'2.2':'1.')+',vC.a*a);\n#include <colorspace_fragment>\n}'})
  const pts=new T.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=6;fxRoot.add(pts)
  let head=0,alive=0
  const c=new T.Color()
  return {
   mat,
   emit(x,y,z,vx,vy,vz,{color='#fff',s=.05,life:L=1,g:gr=G*.4,d:dr=1,fade:f=1,flutter:fl_=0,bounce:b=0}={}){
    const i=head;head=(head+1)%N;alive=Math.max(alive,L+.1);pts.visible=true
    pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;vel[i*3]=vx;vel[i*3+1]=vy;vel[i*3+2]=vz
    c.set(color);col[i*4]=c.r;col[i*4+1]=c.g;col[i*4+2]=c.b;col[i*4+3]=1
    life[i]=max_[i]=L;grav[i]=gr;drag[i]=dr;fade[i]=f;s0[i]=s;size[i]=s;flutter[i]=fl_;bounce[i]=b
   },
   update(dt,t){
    if(alive<=0){pts.visible=false;return} // yaşayan parçacık yoksa işlem ve GPU aktarımı yok
    alive-=dt
    for(let i=0;i<N;i++){
     if(life[i]<=0){if(size[i]){size[i]=0;col[i*4+3]=0}continue}
     life[i]-=dt
     const k=i*3,dd=Math.exp(-drag[i]*dt)
     vel[k]*=dd;vel[k+2]*=dd;vel[k+1]=vel[k+1]*dd-grav[i]*dt
     if(flutter[i]){vel[k]+=sin(t*7+i)*flutter[i]*dt;vel[k+2]+=cos(t*6.3+i*1.7)*flutter[i]*dt}
     pos[k]+=vel[k]*dt;pos[k+1]+=vel[k+1]*dt;pos[k+2]+=vel[k+2]*dt
     if(bounce[i]&&(env||pos[k+1]<.01)&&pos[k+1]<floorAt(pos[k],pos[k+2])+.01&&(env||floorAt(pos[k],pos[k+2])===0)){pos[k+1]=floorAt(pos[k],pos[k+2])+.01;vel[k+1]*=-bounce[i];vel[k]*=.6;vel[k+2]*=.6}
     const u=life[i]/max_[i]
     col[i*4+3]=fade[i]?Math.pow(u,fade[i]):1
     size[i]=life[i]>0?s0[i]*(.35+.65*u):0
    }
    g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=g.attributes.size.needsUpdate=true
   }
  }
 }
 const sparks=pool(9000,T.AdditiveBlending),bits=pool(5000,T.NormalBlending)
 // ─────────────────────── Zemin lekeleri
 const decals=[]
 function decal(x,z,kind,s=1){
  const fy=floorAt(x,z);if(!env&&fy!==0)return
  const m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshStandardMaterial({map:splats[kind],transparent:true,depthWrite:false,roughness:kind==='water'?.08:.5,metalness:kind==='water'?.2:0,opacity:kind==='water'?.55:.92,polygonOffset:true,polygonOffsetFactor:-4}))
  m.rotation.set(-pi/2,0,rnd()*TAU);m.position.set(x,fy+.004+(env?.012:0)+decals.length*.0002%.004,z);m.receiveShadow=true;root.add(m)
  decals.push({m,t:kind==='water'?14:60});if(decals.length>60){const o=decals.shift();root.remove(o.m);o.m.material.dispose();o.m.geometry.dispose()}
 }
 // ─────────────────────── Fizik cisimleri
 const bodies=[]
 const tmpQ=new T.Quaternion(),ax=v3()
 function body(mesh,{r=.2,mass=1,bounce=.35,friction=2.2,shape='sphere',kind='prop',sleep=true,roll=true,spin=null,h=null}={}){
  const b={mesh,r,mass,bounce,friction,shape,kind,sleep,roll,h:h??r,pos:mesh.position,vel:v3(),ang:spin||v3(),home:mesh.position.clone(),homeQ:mesh.quaternion.clone(),age:0,moved:0,lastY:mesh.position.y,dead:false,onHit:null,onRest:null,onStep:null,airborne:0,falling:false}
  mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);bodies.push(b);if(shape!=='sphere'&&kind!=='dart'&&kind!=='tas'&&kind!=='frizbi')katiKur(b);return b
 }
 // ── katı cisim (v42): küre olmayan her şey köşe ve halka noktalarıyla yere basar; devrilir, yuvarlanır, sallanıp durur
 // noktalar cismin kendi ekseninde; eylemsizlik kutudan. Lobut ayrıca eksen boyunca kürelerle çarpışır
 const LOBUT=[[-.152,.034],[-.105,.047],[-.05,.0525],[.012,.045],[.072,.024],[.147,.032]]
 const kq=new T.Quaternion(),ka=v3(),kb=v3(),kc=v3(),kd=v3(),ke=v3(),kn=v3(),YUKARI=new T.Vector3(0,1,0)
 function katiKur(b){
  const m=b.mesh,N=[],nk=(x,y,z)=>N.push(new T.Vector3(x,y,z)),hal=(y,r,n)=>{for(let i=0;i<n;i++)nk(cos(i/n*TAU)*r,y,sin(i/n*TAU)*r)};let hx,hy,hz
  if(b.kind==='pin'){hal(-.19,.028,10);hal(-.05,.0525,10);hal(.147,.032,8);hx=hz=.045;hy=.19;b.kure=LOBUT}
  else{const pr=m.parent,q=m.quaternion.clone();pr?.remove(m);m.quaternion.identity();m.updateMatrixWorld(true);const k=new T.Box3().setFromObject(m),a=k.min.sub(m.position),c=k.max.sub(m.position);m.quaternion.copy(q);pr?.add(m)
   if(b.shape==='can'){const r=(c.x-a.x)/2;hal(a.y,r,10);hal(c.y,r,10)}
   else if(b.kind==='cone'){for(const x of [a.x,c.x])for(const z of [a.z,c.z])nk(x,a.y,z);hal(c.y,.02,5)}
   else for(const x of [a.x,c.x])for(const y of [a.y,c.y])for(const z of [a.z,c.z])nk(x,y,z)
   hx=(c.x-a.x)/2;hy=(c.y-a.y)/2;hz=(c.z-a.z)/2;b.yar={x:hx,y:hy,z:hz,o:a.clone().add(c).multiplyScalar(.5),t:b.shape==='can'||b.kind==='trash'}}
  const w=b.mass/3,e=1e-5;b.kati=N;b.iI=new T.Vector3(1/(w*(hy*hy+hz*hz)+e),1/(w*(hx*hx+hz*hz)+e),1/(w*(hx*hx+hy*hy)+e));b.mu=b.kind==='pin'?.22:b.kind==='cone'?.7:.45
 }
 // dünya ekseninde açısal itme → açısal hız değişimi
 const donme=(b,v)=>v.applyQuaternion(kq.copy(b.mesh.quaternion).conjugate()).multiply(b.iI).applyQuaternion(b.mesh.quaternion)
 const katiAlt=b=>{let m=0;for(const n of b.kati){const y=ka.copy(n).applyQuaternion(b.mesh.quaternion).y;if(y<m)m=y}return -m}
 // cismin r noktasına n yönünde j itmesi
 const itme=(b,r,n,j)=>{b.vel.addScaledVector(n,j/b.mass);b.ang.add(donme(b,ke.crossVectors(r,n).multiplyScalar(j)))}
 const etkin=(b,r,n)=>1/b.mass+donme(b,ke.crossVectors(r,n)).cross(r).dot(n)
 // zemin düzlemi zy yüksekliğinde, normali n. Döner: en sert değme hızı
 const kR=Array.from({length:32},()=>v3()),kD=[]
 function katiZemin(b,zy,n,dt){
  const p=b.pos,v=b.vel,h=(p.y-zy)*n.y;kD.length=0;let pen=0,sert=0
  for(let i=0;i<b.kati.length;i++){const r=kR[i].copy(b.kati[i]).applyQuaternion(b.mesh.quaternion),d=h+r.dot(n);if(d<.002){kD.push(r);pen=max(pen,-d)}}
  if(!kD.length)return 0
  for(let t=0;t<5;t++)for(const r of kD){const vn=kb.crossVectors(b.ang,r).add(v).dot(n);if(!t)sert=max(sert,-vn);if(vn>=0)continue
   const e=!t&&-vn>.9?b.bounce*(env?soft(p.x,p.z):1):0,j=-(1+e)*vn/etkin(b,r,n);itme(b,r,n,j)
   kb.crossVectors(b.ang,r).add(v);kc.copy(kb).addScaledVector(n,-kb.dot(n));const s=kc.length();if(s>1e-4){kc.divideScalar(s);itme(b,r,kc,-min(s/etkin(b,r,kc),b.mu*j))}}
  p.y+=max(0,pen-.0004)*.7/max(.5,n.y);const f=Math.exp(-dt*(kD.length>2?1.5:b.ang.lengthSq()<9?2.6:.5));b.ang.multiplyScalar(f);v.x*=Math.exp(-dt*.5);v.z*=Math.exp(-dt*.5)
  // yatan cisim yavaşlayınca sürünmeden durur (v71); ayakta sallanana dokunulmaz
  if(v.lengthSq()<.06&&b.ang.lengthSq()<.9&&abs(kb.set(0,1,0).applyQuaternion(b.mesh.quaternion).y)<.5){const q=Math.exp(-dt*5);b.ang.multiplyScalar(q);v.x*=q;v.z*=q}return sert}
 // yatan lobut iki noktası üstünde titreyip hiç uyumuyordu (v69): bir saniye yerinde sayan lobut durmuş sayılır
 const lobY=v3(),yatti=(b,dt)=>{if(b.kind!=='pin')return false;b.cap||=v3();if(b.cap.distanceToSquared(b.pos)>.006){b.cap.copy(b.pos);b.capT=0;return false}b.capT=(b.capT||0)+dt;return b.capT>1&&b.airborne<.05&&abs(lobY.set(0,1,0).applyQuaternion(b.mesh.quaternion).y)<.97}
 const katiDurdu=(b,dt)=>b.vel.lengthSq()<.012&&b.ang.lengthSq()<.16||yatti(b,dt)
 // iki cisim, en az biri katı: en derin küre çiftinden itme, dönmeyle birlikte
 function katiCarp(a,c){
  const cap=b=>b.kure?.2:b.yar?max(b.r,hypot(b.yar.x,b.yar.y,b.yar.z)):b.r;if(a.pos.distanceToSquared(c.pos)>(cap(a)+cap(c)+.02)**2)return
  const A_=a.kure||[[0,a.r]],C_=c.kure||[[0,c.r]];let bp=0
  for(const [y,r] of A_){ka.set(0,y,0).applyQuaternion(a.mesh.quaternion);for(const [Y,R] of C_){kb.set(0,Y,0).applyQuaternion(c.mesh.quaternion);kc.copy(c.pos).add(kb).sub(a.pos).sub(ka);const d=kc.length(),q=r+R-d;if(q>bp&&d>1e-5){bp=q;kn.copy(kc).divideScalar(d);kd.copy(ka).addScaledVector(kn,r)}}}
  // tek küre ile kutu, koni, teneke: cismin yüzeyindeki en yakın nokta. Top artık köşeden içeri girmez, kutunun üstünde durur
  const Y_=a.yar?a:c,K_=Y_===a?c:a
  if(Y_.yar&&!K_.kati){bp=0;const y=Y_.yar;ka.copy(K_.pos).sub(Y_.pos).applyQuaternion(kq.copy(Y_.mesh.quaternion).conjugate()).sub(y.o);kb.copy(ka)
   if(y.t){const l=hypot(kb.x,kb.z);if(l>y.x){kb.x*=y.x/l;kb.z*=y.x/l}}else{kb.x=max(-y.x,min(y.x,kb.x));kb.z=max(-y.z,min(y.z,kb.z))}kb.y=max(-y.y,min(y.y,kb.y))
   kc.copy(ka).sub(kb);let d=kc.length();if(d>=K_.r)return
   if(d>1e-5)kc.divideScalar(d);else{const ux=y.x-abs(ka.x),uy=y.y-abs(ka.y),uz=y.z-abs(ka.z);d=-min(ux,uy,uz);if(-d===uy)kc.set(0,Math.sign(ka.y)||1,0);else if(-d===ux)kc.set(Math.sign(ka.x)||1,0,0);else kc.set(0,0,Math.sign(ka.z)||1);kb.addScaledVector(kc,-d)}
   bp=K_.r-d;kn.copy(kc).applyQuaternion(Y_.mesh.quaternion);kb.add(y.o).applyQuaternion(Y_.mesh.quaternion).add(Y_.pos);if(Y_===c)kn.negate();kd.copy(kb).sub(a.pos)}
  if(!bp)return
  const rA=kR[30].copy(kd),rC=kR[31].copy(a.pos).add(rA).sub(c.pos),hiz=()=>kb.crossVectors(c.ang,rC).add(c.vel).sub(ka.crossVectors(a.ang,rA)).sub(a.vel),rv=hiz().dot(kn)
  if(a.sleep&&rv<-.12){wake(a);GONENCIYIZ_ORTAK.bulas(c,a);a.lastHitBy=c.kind}if(c.sleep&&rv<-.12){wake(c);GONENCIYIZ_ORTAK.bulas(a,c);c.lastHitBy=a.kind}
  const ia=a.sleep?0:1/a.mass,ic=c.sleep?0:1/c.mass,top=ia+ic;if(!top)return
  a.pos.addScaledVector(kn,-bp*.8*ia/top);c.pos.addScaledVector(kn,bp*.8*ic/top);if(rv>=0)return
  const E=(b,r,n)=>b.sleep?0:b.kati?etkin(b,r,n):1/b.mass,it=(b,r,n,j)=>{if(b.sleep)return;if(b.kati)itme(b,r,n,j);else b.vel.addScaledVector(n,j/b.mass)}
  const j=-(1+(a.kind==='pin'&&c.kind==='pin'?.55:min(.5,(a.bounce+c.bounce)*.75)))*rv/(E(a,rA,kn)+E(c,rC,kn));it(a,rA,kn,-j);it(c,rC,kn,j)
  hiz();kc.copy(kb).addScaledVector(kn,-kb.dot(kn));const s=kc.length();if(s>1e-3){kc.divideScalar(s);const q=min(s/(E(a,rA,kc)+E(c,rC,kc)),.14*j);it(a,rA,kc,q);it(c,rC,kc,-q)}
  if(-rv>.7){a.onHit?.(a,'body',-rv,c);c.onHit?.(c,'body',-rv,a);if(a.kind==='pin'||c.kind==='pin')tik(-rv,a.kind===c.kind);else if(-rv>2)clack(-rv,a.kati?a.kind:c.kind)}
 }
 // lobut sesi: çarpışma başına bir tık, en çok dördü üst üste
 let tikN=0,tikT=0
 function tik(v,ikisi){const t=performance.now();if(t-tikT>70){tikT=t;tikN=0}if(tikN++<4)S('impact_wood_medium',{vol:min(.75,.08+v*.075),rate:(ikisi?1.55:1.15)+rnd()*.3})}
 function wake(b){GONENCIYIZ_ORTAK.dokundu(b);if(b.sleep){b.sleep=false;b.restT=0}}
 function kill(b){b.dead=true;root.remove(b.mesh);const i=bodies.indexOf(b);if(i>=0)bodies.splice(i,1)}
 const statics=[] // {x,y,z,r} sabit küreler (pota çemberi)
 const rings=[]   // {c:Vector3,R,r} yatay halka: pota çemberi, tam torus çarpışması
 const planes=[]  // {p:Vector3,n:Vector3,w,h,u:Vector3} sabit dikdörtgen (pano)
 const seg={ax:0,az:0,bx:0,bz:0},cp={x:0,z:0}
 function closest(x,z){const dx=seg.bx-seg.ax,dz=seg.bz-seg.az,l=dx*dx+dz*dz;let t=l>1e-6?((x-seg.ax)*dx+(z-seg.az)*dz)/l:1;t=Math.max(0,Math.min(1,t));cp.x=seg.ax+dx*t;cp.z=seg.az+dz*t;return cp}
 // ── küre sürtünmesi: değdiği yüzeyde dönüş hıza, hız dönüşe çevrilir. dv: normaldeki hız değişimi
 const sr=v3(),su=v3(),sw=v3(),pn=v3()
 function surt(b,n,dv,mu){const k=b.kind==='bowling'?.4:.62;sr.copy(n).multiplyScalar(-b.r);su.crossVectors(b.ang,sr).add(b.vel);su.addScaledVector(n,-su.dot(n));const s=su.length();if(s<1e-3)return;su.divideScalar(s);const d=min(mu*dv,s/(1+1/k));b.vel.addScaledVector(su,-d);b.ang.addScaledVector(sw.crossVectors(sr,su),-d/(k*b.r*b.r))}
 // ── pota: pano (kenarları dahil), çember, çemberi panoya bağlayan demir ve file. İki haritada da aynı
 function pota(b,dt){const p=b.pos,v=b.vel
  const vur=(e,mu)=>{const vn=v.dot(pn);if(vn>=0)return 0;v.addScaledVector(pn,-(1+e)*vn);if(!b.kati)surt(b,pn,-(1+e)*vn,mu);return -vn}
  for(const s of statics){pn.set(p.x-s.x,p.y-s.y,p.z-s.z);const d=pn.length(),R=b.r+s.r;if(d<R&&d>1e-4){pn.divideScalar(d);p.addScaledVector(pn,R-d);const h=vur(.55,.4);if(h)b.onRim?.(b,h)}}
  for(const q of planes){if(abs(p.x-q.p.x)>2||abs(p.z-q.p.z)>1)continue;pn.copy(p).sub(q.p);let dn=pn.dot(q.n);const du=pn.dot(q.u),dv=pn.y,cu=max(-q.w,min(q.w,du)),cv=max(-q.h,min(q.h,dv)),on=(b.x0-q.p.x)*q.n.x+(b.z0-q.p.z)*q.n.z
   if(cu===du&&cv===dv){const y=on>=0?1:-1;if(dn*y>=b.r)continue;pn.copy(q.n).multiplyScalar(y);p.addScaledVector(pn,b.r-dn*y)}
   else{pn.copy(q.n).multiplyScalar(dn).addScaledVector(q.u,du-cu);pn.y+=dv-cv;const d=pn.length();if(d>=b.r||d<1e-4)continue;pn.divideScalar(d);p.addScaledVector(pn,b.r-d)}
   const h=vur(q.e??.5,.35);if(h)b.onBoard?.(b,h)}
  for(const q of rings){const c=q.c,dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z;if(abs(dx)>1||abs(dz)>1||dy>.3||dy<-.8)continue;const l=hypot(dx,dz)
   if(l>1e-4&&abs(dy)<=b.r+q.r&&abs(l-q.R)<=b.r+q.r){pn.set(dx-dx/l*q.R,dy,dz-dz/l*q.R);const d=pn.length(),R=b.r+q.r;if(d<R&&d>1e-5){pn.divideScalar(d);p.addScaledVector(pn,R-d);const h=vur(.52,.4);if(h){q.onHit?.(b,h);b.onRim?.(b,h)}}}
   if(q.kol&&abs(dy)<b.r){const k=q.kol,cx=max(-.09,min(.09,dx)),cz=max(min(k[0],k[1]),min(max(k[0],k[1]),dz));pn.set(dx-cx,dy,dz-cz);const d=pn.length();if(d<b.r&&d>1e-5){pn.divideScalar(d);p.addScaledVector(pn,b.r-d);const h=vur(.45,.4);if(h){q.onHit?.(b,h);b.onRim?.(b,h)}}}
   // file: içinden geçen topu ortalar ve yavaşlatır, dışından değeni yumuşak karşılar
   if(q.ag&&!b.kati){const t=-dy/q.ag;if(t>0&&t<1.25){const w=q.R-(q.R-.115)*Math.pow(min(1,t),.62),ic=b.agda;if(ic){const f=1-Math.exp(-dt*11);v.x-=v.x*f;v.z-=v.z*f;const g=max(0,l+b.r-w-.03);if(l>1e-4&&g>0){const k=g*150*dt;v.x-=dx/l*k;v.z-=dz/l*k}if(v.y<-2.2)v.y+=(-2.2-v.y)*(1-Math.exp(-dt*13));q.top=[p.x,p.y,p.z,b.r];q.topT=0}
     else if(t<1&&l<w+b.r&&l>1e-4){const vn=(v.x*dx+v.z*dz)/l;if(vn<0){v.x-=dx/l*vn*min(1,dt*20);v.z-=dz/l*vn*min(1,dt*20)}q.sal=[-dx/l,-dz/l,min(1,abs(vn)*.12)]}}}
   if(dy<.02&&b.y0>c.y&&p.y<=c.y&&l<q.R)b.agda=1;else if(b.agda&&(dy>.03||dy<-q.ag*1.25-.05)){b.agda=0;q.sal=null}
  }}
 // Gönen: yükseltili zemin, normalden sekme, kale direği ve ağ gibi ek engeller env.extra'da
 const nG=v3(),sg=v3()
 // hafif toplar bir yere değdikten sonra havada yavaşlar (ilk uçuş nişangâhın gösterdiği yere gider). Yavaş top sürünmeden durur
 const HAVA={plajtop:.2,tenis:.02,futboltop:.012}
 const hava=(b,dt)=>{const k=HAVA[b.toy];if(k&&(b.degdi||!b.thrown))b.vel.multiplyScalar(Math.exp(-k*b.vel.length()*dt))}
 const dur=(b,dt,a=.14)=>{if(b.match||b.soccer||b.kind==='bowling')return;const v=b.vel,s=hypot(v.x,v.z);if(s>1e-4){const k=max(0,1-a*dt/s);v.x*=k;v.z*=k}}
 function stepG(dt,P,pv){
  for(const b of bodies){if(b.dead)continue
   if(b.sleep){if(!P||abs(b.pos.y-P.y)>2)continue;const c=closest(b.pos.x,b.pos.z),dx=b.pos.x-c.x,dz=b.pos.z-c.z;if(dx*dx+dz*dz<(b.r+.4)**2&&hypot(pv.x,pv.z)>.3){wake(b);b.age=max(b.age,.3)}else continue}
   b.x0=b.pos.x;b.y0=b.pos.y;b.z0=b.pos.z;b.age+=dt;const p=b.pos,v=b.vel;v.y-=G*dt;hava(b,dt);if(!b.thrown||b.age>4){const f=Math.exp(-.08*dt);v.x*=f;v.z*=f}if(b.curl){const k=b.curl*dt;const x=v.x;v.x+=v.z*k;v.z-=x*k;b.curl*=Math.exp(-dt*1.2)}
   const px=p.x,pz=p.z;p.x+=v.x*dt;p.z+=v.z*dt;p.y+=v.y*dt
   for(let k=0;k<2;k++){const n=env.collide(p.x,p.y,p.z,b.r);if(!n)break;p.x+=n.x*n.d;p.z+=n.z*n.d;const vn=v.x*n.x+v.z*n.z;if(vn<0){if(-vn>2.5)b.onHit?.(b,'wall',-vn);v.x-=(1+b.bounce)*vn*n.x;v.z-=(1+b.bounce)*vn*n.z;b.ang.multiplyScalar(.7);env.onHit?.(b,n,-vn)}}
   env.extra?.(b,dt);pota(b,dt);hooks.pist?.(b,dt)
   const ce=env.ceil(p.x,p.z);if(p.y+b.h>ce&&p.y<ce){p.y=ce-b.h;if(v.y>0){b.onHit?.(b,'ceiling',v.y);v.y*=-b.bounce}}
   if(b.kati)b.h=katiAlt(b);const f=zem(p.x,p.z),pi_=pist(p.x,p.z),w=env.water(p.x,p.z);b.airborne=p.y-b.h>f+.06?b.airborne+dt:0
   if(w&&p.y<w.w+b.r*.4){if(!b.wet){b.wet=true;burst(p.x,w.w+.03,p.z,10,{color:'#e8fbff',s:.04,life:.6,g:9},1.4,2);splash();b.onHit?.(b,'floor',Math.min(4,-v.y))}const fl=b.mass<.6?1:.2;v.y+=(G*1.25*fl*min(1,(w.w-p.y+b.r)/b.r*.6))*dt;v.multiplyScalar(Math.exp(-dt*2.4))}else b.wet=false
   if(p.y-b.h<f+(b.kati?.002:0)){b.degdi=1;const e=.25;if(pi_)nG.set(0,1,0);else nG.set(env.y(p.x-e,p.z)-env.y(p.x+e,p.z),2*e,env.y(p.x,p.z-e)-env.y(p.x,p.z+e)).normalize();if(nG.y<.6)nG.set(0,1,0);if(b.kati){const q=katiZemin(b,f,nG,dt);if(q>1.4)b.onHit?.(b,'floor',q)}else{const vn=v.dot(nG);p.y=f+b.h;if(vn<0){if(-vn>3.2)b.onHit?.(b,'floor',-vn);v.addScaledVector(nG,-(1+(-vn>1.1?b.bounce*soft(p.x,p.z):0))*vn)}
    const fr=Math.exp(-b.friction*(pi_?1:env.drag?.(p.x,p.z,b)??1)*dt*(b.shape==='box'?3:1));v.x*=fr;v.z*=fr;if(b.roll){const k=nG.y*G*.35*dt;v.x-=nG.x*k;v.z-=nG.z*k}
    if(b.roll&&b.shape==='sphere'&&-vn>1.1&&!b.match&&!b.soccer)surt(b,nG,-(1+b.bounce)*vn,pi_&&b.kind==='bowling'?.12:.5);else if(b.roll&&b.shape==='sphere'){dur(b,dt,pi_?.14:.4);b.ang.set(v.z/b.r,0,-v.x/b.r)}else b.ang.multiplyScalar(Math.exp(-dt*6))
    if(b.shape!=='sphere'&&-vn<1.1){const e=new T.Euler().setFromQuaternion(b.mesh.quaternion,'YXZ');e.x=lerp(e.x,Math.round(e.x/(pi/2))*(pi/2),min(1,dt*8));e.z=lerp(e.z,Math.round(e.z/(pi/2))*(pi/2),min(1,dt*8));b.mesh.quaternion.setFromEuler(e)}}}
   if(guard.on&&P&&b.age>.1){const dx=p.x-P.x,dz=p.z-P.z,d=hypot(dx,dz),fx=-sin(guard.yaw),fz=-cos(guard.yaw),sp=v.length();if(d<b.r+.62&&p.y>P.y+.5&&p.y<P.y+2.1&&sp>3&&dx*fx+dz*fz>d*.35&&v.x*fx+v.z*fz<0){const n=ax.set(fx,.12,fz).normalize(),vn=v.dot(n);v.addScaledVector(n,-(1+(guard.perfect?1.05:.55))*vn);b.age=.12;guard.hit?.(b,sp);continue}}
   if(P&&!(env.noKick?.(b))){const c=closest(p.x,p.z),dx=p.x-c.x,dz=p.z-c.z,d=hypot(dx,dz),R=b.r+.36;if(d<R&&p.y-b.h<P.y+1.75&&p.y+b.h>P.y&&b.age>.25){const nx_=dx/(d||1),nz_=dz/(d||1),sp=hypot(pv.x,pv.z);p.x=c.x+nx_*R;p.z=c.z+nz_*R;const al=pv.x*nx_+pv.z*nz_;if(al>.4){const k=(1.25+sp*.2)/max(.3,b.mass)*.8;v.x=pv.x*k+nx_*sp*.4;v.z=pv.z*k+nz_*sp*.4;v.y=max(v.y,sp*(b.kind==='ball'?.35:.3));onKick(b,sp*k)}}}
   const w2=b.ang.length();if(w2>1e-4){ax.copy(b.ang).divideScalar(w2);tmpQ.setFromAxisAngle(ax,w2*dt);b.mesh.quaternion.premultiply(tmpQ).normalize()}
   b.onStep?.(b,dt);const s2=v.lengthSq();if((b.kati?katiDurdu(b,dt):s2<.02)&&p.y-b.h<=f+(b.capT>1?.02:.006)){b.restT=(b.restT||0)+dt;if(b.restT>.5){b.sleep=true;v.set(0,0,0);b.ang.set(0,0,0);b.onRest?.(b)}}else b.restT=0
   if(p.y<f-6)kill(b)}
  pairs()
 }
 function setWorld(w){const from=env?'g':'k',to=w?'g':'k';if(from===to)return;stash[from]=bodies.splice(0);bodies.push(...stash[to]);env=w;root=w?rootG:rootK;rootK.visible=!w;rootG.visible=!!w}
 function step(dt,P,pv){
  for(const b of bodies){
   if(b.dead)continue
   if(b.sleep){
    if(!P||b.pos.y-b.h>P.y+1.75)continue
    const c=closest(b.pos.x,b.pos.z),dx=b.pos.x-c.x,dz=b.pos.z-c.z
    if(dx*dx+dz*dz<(b.r+.4)**2&&hypot(pv.x,pv.z)>.3){wake(b);b.age=Math.max(b.age,.3)}else continue
   }
   b.x0=b.pos.x;b.y0=b.pos.y;b.z0=b.pos.z;b.age+=dt
   const p=b.pos,v=b.vel
   v.y-=G*dt;hava(b,dt)
   const nx=p.x+v.x*dt,nz=p.z+v.z*dt,ny=p.y+v.y*dt
   // duvar / korkuluk
   const here=floorAt(p.x,p.z)
   const over=inBuilding(p.x,p.z);if(!over)b.roof=false
   // bina: çatı seviyesinin altında cephe ve duvar çarpar, üstünde top çatıya konar ve terasa geri yuvarlanır
   const blocks=(x,z)=>{const inn=inBuilding(x,z);if(z>5.4&&p.z<=5.4&&p.y>ROOF-.2)return true; // çatıdan yükselen kule
    if(b.roof&&inn)return false;if(inn&&!over){if(p.y-b.h>=ROOF-.05)return false;return dolu(x,z)||p.y>2.7}return inn?dolu(x,z):!walk(x,z)&&!b.roof&&here===0&&p.y<RAIL}
   // evin içi (v71): duvarlar topun kendi yarıçapıyla, eşyalar gerçek boylarıyla çarpar; top koltuğun, masanın üstüne konar
   const alt=p.y-b.h,dolu=(x,z)=>ev?ev.dolu(x,z,b.r,alt)&&!(ev.dolu(p.x,p.z,b.r,alt)&&!ev.dolu(x,z,b.r*.3,alt)):!walk(x,z)
   if(blocks(nx,p.z)){if(abs(v.x)>2.5)b.onHit?.(b,'wall',abs(v.x));v.x*=-b.bounce;b.ang.multiplyScalar(.7)}else p.x=nx
   if(blocks(p.x,nz)){if(abs(v.z)>2.5)b.onHit?.(b,'wall',abs(v.z));v.z*=-b.bounce;b.ang.multiplyScalar(.7)}else p.z=nz
   p.y=ny
   // tavan (iç mekan ~2.9 m)
   const now=inBuilding(p.x,p.z);if(now&&!over&&p.y-b.h>=ROOF-.4)b.roof=true
   if(now&&!b.roof&&p.y+b.h>2.92){p.y=2.92-b.h;const cv=v.y;if(v.y>0){v.y*=-b.bounce;b.onHit?.(b,'ceiling',cv)}}
   const floorY=now&&b.roof?ROOF:now&&ev?ev.y(p.x,p.z,alt+.12):floorAt(p.x,p.z);if(b.kati)b.h=katiAlt(b)
   if(b.roof&&now&&p.y-b.h<ROOF+.03){v.z-=4.2*dt;v.x*=1-dt*.6;b.restT=0}
   b.airborne=p.y-b.h>floorY+.06?b.airborne+dt:0
   if(floorY<0&&!b.falling&&p.y<-.5){b.falling=true;b.onFall?.(b)}
   if(b.kati&&p.y-b.h<floorY+.002){const q=katiZemin(b,floorY,YUKARI,dt);if(q>1.4)b.onHit?.(b,'floor',q)}
   else if(!b.kati&&p.y-b.h<floorY){
    const impactV=-v.y;b.degdi=1
    p.y=floorY+b.h
    if(impactV>3.2)b.onHit?.(b,'floor',impactV)
    v.y=impactV>1.1?impactV*b.bounce:0
    const f=Math.exp(-b.friction*dt*(b.shape==='box'?3:1));v.x*=f;v.z*=f
    if(b.roll&&b.shape==='sphere'&&impactV>1.1)surt(b,YUKARI,(1+b.bounce)*impactV,b.kind==='bowling'?.12:.5);else if(b.roll&&b.shape==='sphere'){dur(b,dt);b.ang.set(v.z/b.r,0,-v.x/b.r)}else b.ang.multiplyScalar(Math.exp(-dt*6))
    if(b.shape!=='sphere'&&impactV<1.1){ // kutuları yavaşça düz otur
     tmpQ.copy(b.mesh.quaternion);const e=new T.Euler().setFromQuaternion(tmpQ,'YXZ')
     e.x=lerp(e.x,Math.round(e.x/(pi/2))*(pi/2),min(1,dt*8));e.z=lerp(e.z,Math.round(e.z/(pi/2))*(pi/2),min(1,dt*8));b.mesh.quaternion.setFromEuler(e)
    }
   }else if(!b.thrown||b.age>4){v.x*=Math.exp(-.08*dt);v.z*=Math.exp(-.08*dt)}
   pota(b,dt)
   // savunma: önden gelen cisim silahtan seker
   if(guard.on&&P&&!b.sleep&&b.age>.1){const dx=p.x-P.x,dz=p.z-P.z,d=hypot(dx,dz),fx=-sin(guard.yaw),fz=-cos(guard.yaw),sp=v.length();if(d<b.r+.62&&p.y>P.y+.5&&p.y<P.y+2.1&&sp>3&&(dx*fx+dz*fz)>d*.35&&v.x*fx+v.z*fz<0){const n=ax.set(fx,.12,fz).normalize(),vn=v.dot(n);v.addScaledVector(n,-(1+(guard.perfect?1.05:.55))*vn);if(guard.perfect){v.multiplyScalar(1.15);b.thrown=true}b.fetch=9;b.age=.12;guard.hit?.(b,sp);continue}}
   // oyuncu: tekme / itme
   if(P&&floorY>-1){
    const c=closest(p.x,p.z),dx=p.x-c.x,dz=p.z-c.z,d=hypot(dx,dz),R=b.r+.36
    if(d<R&&p.y-b.h<P.y+1.75&&p.y+b.h>P.y&&b.age>.25){
     const nx_=dx/(d||1),nz_=dz/(d||1),sp=hypot(pv.x,pv.z)
     p.x=c.x+nx_*R;p.z=c.z+nz_*R
     const along=pv.x*nx_+pv.z*nz_
     if(along>.4){const k=(1.25+sp*.2)/max(.3,b.mass)*.8;v.x=pv.x*k+nx_*sp*.4;v.z=pv.z*k+nz_*sp*.4;v.y=max(v.y,sp*(b.kind==='ball'?.35:.3));if(sp>3.4)b.fetch=8;onKick(b,sp*k)}
    }
   }
   // açısal
   const w=b.ang.length();if(w>1e-4){ax.copy(b.ang).divideScalar(w);tmpQ.setFromAxisAngle(ax,w*dt);b.mesh.quaternion.premultiply(tmpQ).normalize()}
   b.onStep?.(b,dt)
   // uyku
   const sp2=v.lengthSq()
   if((b.kati?katiDurdu(b,dt):sp2<.02)&&p.y-b.h<=floorY+(b.capT>1?.02:b.kati?.006:.001)&&!b.roof){b.restT=(b.restT||0)+dt;if(b.restT>.6){b.sleep=true;v.set(0,0,0);b.ang.set(0,0,0);b.onRest?.(b)}}else b.restT=0
   if(p.y<-60){if(!b.lost){b.lost=true;b.onLost?.(b)}kill(b)}
  }
  pairs()
 }
 // ── hızlı cisim (sapan taşı, köpük mermi, sert atılan her şey) ince ve hızlıdır: bir adımda topun içinden geçer.
 // Önceki ve şimdiki konum arasındaki doğru parçası öteki cisimlere ve sahnedeki hedeflere karşı süpürülür.
 const PUNCH={tas:.42,dart:.10,terlik:.5,lobut:.6} // etkin kütle: hafif mermi de hissedilir itme verir
 const targets=[] // {x,y,z,r,on(b,v,p),env:'k'|'g',live()}
 function segHit(x0,y0,z0,dx,dy,dz,x,y,z,R){const ax_=x0-x,ay=y0-y,az=z0-z,A_=dx*dx+dy*dy+dz*dz,B_=ax_*dx+ay*dy+az*dz,C_=ax_*ax_+ay*ay+az*az-R*R;if(C_<0)return 0;const D=B_*B_-A_*C_;if(D<0||A_<1e-9)return -1;const t=(-B_-sqrt(D))/A_;return t>=0&&t<=1?t:-1}
 function nudge(o,dir,j,p){ // o cismine p noktasından dir yönünde itme
  wake(o);const m=max(.12,o.mass),k=min(16,j/m);o.vel.x+=dir.x*k;o.vel.y+=dir.y*k+min(2.4,k*.22);o.vel.z+=dir.z*k;o.age=max(o.age,.3);if(o.kind!=='pin')o.fetch=9
  if(o.kati&&p){ke.copy(p).sub(o.pos).clampLength(0,max(o.r,o.h)).cross(kc.copy(dir).multiplyScalar(j*.8));o.ang.add(donme(o,ke)).clampLength(0,28)}else if(o.shape==='sphere')o.ang.set(o.vel.z/o.r,0,-o.vel.x/o.r);else o.ang.set((rnd()-.5)*k*3,(rnd()-.5)*k*3,(rnd()-.5)*k*3);o.lastHitBy='shot';o.shotAt=performance.now()}
 function sweep(b){
  if(b.dead||b.sleep||b.x0===undefined||b.kind==='bowling')return;if(b.trail&&b.airborne>0&&b.vel.lengthSq()>60)bits.emit(b.pos.x,b.pos.y,b.pos.z,0,0,0,{color:b.trail,s:.017,life:.16,g:0,d:0,fade:1});const dx=b.pos.x-b.x0,dy=b.pos.y-b.y0,dz=b.pos.z-b.z0,L=hypot(dx,dy,dz);if(L<b.r*1.2&&L<.12)return
  let best=null,bt=2;for(const o of bodies){if(o===b||o.dead||o.kind===b.kind&&PUNCH[b.kind]||b.lastBody===o&&b.age-b.lastBodyT<.25)continue;const t=segHit(b.x0,b.y0,b.z0,dx,dy,dz,o.pos.x,o.pos.y+(o.shape==='can'?0:0),o.pos.z,b.r+max(o.r,o.h*.8));if(t>=0&&t<bt){bt=t;best=o}}
  let T_=null;for(const q of targets){if((q.env==='g')!==!!env||q.live&&!q.live()||b.uzak||q.last&&performance.now()-q.last<350)continue;const t=segHit(b.x0,b.y0,b.z0,dx,dy,dz,q.x,q.y,q.z,b.r+q.r);if(t>=0&&t<bt){bt=t;T_=q;best=null}}
  if(!best&&!T_)return
  const sp=b.vel.length(),dir=new T.Vector3(dx/L,dy/L,dz/L),p=new T.Vector3(b.x0+dx*bt,b.y0+dy*bt,b.z0+dz*bt)
  if(T_){T_.last=performance.now();T_.on(b,sp,p,dir);if(!T_.through&&!b.dead){b.pos.copy(p);b.vel.multiplyScalar(-.25);b.vel.y+=1}return}
  b.lastBody=best;b.lastBodyT=b.age
  const m=PUNCH[b.kind];if(m){nudge(best,dir,sp*m*(b.kind==='tas'?.5:.55),p);GONENCIYIZ_ORTAK.bulas(b,best);b.pos.copy(p);b.vel.multiplyScalar(-.22);b.vel.y+=1.2;b.onHit?.(b,'body',sp,best);best.onHit?.(best,'body',sp,b);clack(min(9,sp*.4),best.kind);spark(p,6);event(best.kind==='can'||best.kind==='pin'?'canShot':'propShot',best.kind==='can'||best.kind==='pin'?20:12,p);hooks.shotBody?.(best,b,sp)}
  else{b.pos.copy(p)} // ağır cisim: aşağıdaki küre çarpışması çözsün
 }
 const spark=(p,n)=>{for(let i=0;i<n;i++)sparks.emit(p.x,p.y,p.z,(rnd()-.5)*4,rnd()*3,(rnd()-.5)*4,{color:'#fff2c0',s:.03,life:.18,g:5,d:3})}
 // mermi ışını: en yakın cisim ya da hedef. {D,b|t}
 function rayBodies(o,d,maxD){let r=null;const X=d.x*maxD,Y=d.y*maxD,Z=d.z*maxD;for(const b of bodies){if(b.dead||b.age<.1&&!b.sleep)continue;const t=segHit(o.x,o.y,o.z,X,Y,Z,b.pos.x,b.pos.y,b.pos.z,max(b.r,b.h*.85)+.015);if(t>0&&(!r||t*maxD<r.D))r={D:t*maxD,b}}for(const q of targets){if((q.env==='g')!==!!env||q.live&&!q.live())continue;const t=segHit(o.x,o.y,o.z,X,Y,Z,q.x,q.y,q.z,q.r);if(t>0&&(!r||t*maxD<r.D))r={D:t*maxD,t:q}}return r}
 function shoot(r,d,power,p){if(r.t){r.t.on(null,power*8,p,d);return}nudge(r.b,d,power*min(1.6,.5+r.b.mass),p);r.b.onHit?.(r.b,'body',power*4,null);clack(min(9,power*2.2),r.b.kind);spark(p,8);event('propShot',12,p);hooks.shotBody?.(r.b,null,power*8)}
 // cisim-cisim
 function pairs(){
  for(let i=bodies.length-1;i>=0;i--)if(bodies[i])sweep(bodies[i])
  for(let i=0;i<bodies.length;i++){const a=bodies[i];for(let j=i+1;j<bodies.length;j++){const c=bodies[j];if(a.sleep&&c.sleep)continue
   if(a.oluk||c.oluk)continue;if(a.kati||c.kati){katiCarp(a,c);continue}
   const dx=c.pos.x-a.pos.x,dy=c.pos.y-a.pos.y,dz=c.pos.z-a.pos.z,R=a.r+c.r,d2=dx*dx+dy*dy+dz*dz
   if(d2>=R*R||d2<1e-8)continue
   const d=sqrt(d2),nx=dx/d,ny=dy/d,nz=dz/d,pen=R-d,ia=a.sleep?0:1/a.mass,ic=c.sleep?0:1/c.mass
   const rv=(c.vel.x-a.vel.x)*nx+(c.vel.y-a.vel.y)*ny+(c.vel.z-a.vel.z)*nz
   if(a.sleep&&rv<-.8){wake(a);GONENCIYIZ_ORTAK.bulas(c,a);a.lastHitBy=c.kind}if(c.sleep&&rv<-.8){wake(c);GONENCIYIZ_ORTAK.bulas(a,c);c.lastHitBy=a.kind}
   const ia2=a.sleep?0:1/a.mass,ic2=c.sleep?0:1/c.mass,sum=ia2+ic2;if(!sum)continue
   a.pos.x-=nx*pen*ia2/sum;a.pos.y-=ny*pen*ia2/sum;a.pos.z-=nz*pen*ia2/sum;c.pos.x+=nx*pen*ic2/sum;c.pos.y+=ny*pen*ic2/sum;c.pos.z+=nz*pen*ic2/sum
   if(rv<0){const j=-(1+min(a.bounce,c.bounce))*rv/sum;a.vel.x-=j*nx*ia2;a.vel.y-=j*ny*ia2;a.vel.z-=j*nz*ia2;c.vel.x+=j*nx*ic2;c.vel.y+=j*ny*ic2;c.vel.z+=j*nz*ic2
    if(-rv>2){a.onHit?.(a,'body',-rv,c);c.onHit?.(c,'body',-rv,a);a.ang.addScalar((rnd()-.5)*-rv);c.ang.addScalar((rnd()-.5)*-rv);clack(-rv,a.kind)}}
  }}
 }
 // ─────────────────────── Ses
 const A=()=>audio()
 function noiseBurst({f=800,q=1,type='bandpass',dur=.2,vol=.2,sweep=0,delay=0}){
  const ac=A();if(!ac)return
  const t=ac.currentTime+delay,s=ac.createBufferSource(),fl_=ac.createBiquadFilter(),g=ac.createGain()
  s.buffer=ac.noise;fl_.type=type;fl_.frequency.setValueAtTime(f,t);if(sweep)fl_.frequency.exponentialRampToValueAtTime(max(40,f*sweep),t+dur);fl_.Q.value=q
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur)
  s.connect(fl_).connect(g).connect(ac.destination);s.start(t,rnd()*2);s.stop(t+dur+.05)
 }
 function tone({f=440,to=0,dur=.15,vol=.1,type='sine',delay=0}){
  const ac=A();if(!ac)return
  const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur)
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.02)
 }
 let lastClack=0
 function clack(v=1,kind){const now=performance.now();if(now-lastClack<40)return;lastClack=now
  if((kind==='basket'||kind==='ball')&&S('dribble',{vol:min(.95,.12+v*.075),rate:kind==='ball'?1.18:1,jitter:.05}))return
  const vol=min(.25,v*.03)
  const smp={can:'impact_tin_medium',box:'impact_wood_medium',trash:'impact_metal_light',cone:'impact_generic_light',ball:'impact_soft_medium',beach:'impact_soft_medium',basket:'impact_soft_heavy'}[kind]||'impact_plank_medium'
  if(S(smp,{vol:min(.9,v*.09),rate:kind==='beach'?1.3:1}))return
  if(kind==='can'){tone({f:1800+rnd()*900,to:900,dur:.12,vol:vol*.6,type:'triangle'});noiseBurst({f:5000,dur:.06,vol:vol*.5})}
  else if(kind==='ball'||kind==='beach'||kind==='basket'){tone({f:kind==='beach'?180:120,to:60,dur:.12,vol:vol*1.4});noiseBurst({f:600,dur:.05,vol:vol*.4,type:'lowpass'})}
  else if(kind==='cone'){noiseBurst({f:700,q:3,dur:.08,vol:vol*.8});tone({f:260,to:150,dur:.09,vol:vol*.4,type:'square'})}
  else noiseBurst({f:320+rnd()*160,q:.8,dur:.09,vol:vol*1.2,type:'lowpass'})
 }
 const slap=()=>{if(S('impact_plate_light',{vol:.6,rate:1.4}))return;noiseBurst({f:2600,q:.7,dur:.07,vol:.35});noiseBurst({f:500,q:.6,dur:.12,vol:.2,type:'lowpass'})}
 const splash=()=>{if(S('watersplash',{vol:.7})||S('bucket',{vol:.75}))return;noiseBurst({f:1800,q:.5,dur:.35,vol:.3,sweep:.3});noiseBurst({f:400,dur:.25,vol:.25,type:'lowpass'});for(let i=0;i<6;i++)tone({f:900+rnd()*1400,to:400,dur:.05,vol:.03,delay:.05+i*.035})}
 const squish=()=>{if(S('squelch',{vol:.9}))return;noiseBurst({f:900,q:2,dur:.18,vol:.3,sweep:.4});tone({f:220,to:90,dur:.16,vol:.12})}
 // ─────────────────────── Kaos puanı ve rozetler
 const store=(()=>{try{return JSON.parse(localStorage.getItem('gonenciyiz.v6')||'{}')}catch{return {}}})()
 store.badges=store.badges||{};store.stats=store.stats||{};store.best=store.best||0
 const save=()=>{try{localStorage.setItem('gonenciyiz.v6',JSON.stringify(store))}catch{}}
 let score=0,combo=1,comboT=0,lastKey=''
 const hud=document.createElement('div');hud.id='chaosHud';hud.innerHTML='<b class="chK">KAOS</b><span class="chS">0</span><span class="chX"></span><i class="chBar"></i>';document.body.append(hud)
 const hS=hud.querySelector('.chS'),hX=hud.querySelector('.chX'),hBar=hud.querySelector('.chBar')
 const floats=[]
 const proj=v3()
 function floatText(text,x,y,z,big=false){
  const el=document.createElement('div');el.className='chFloat'+(big?' big':'');el.textContent=text;document.body.append(el)
  floats.push({el,p:new T.Vector3(x,y,z),t:0,dx:(rnd()-.5)*40});if(floats.length>24){const f=floats.shift();f.el.remove()}
 }
 function stat(k,n=1){if(GONENCIYIZ_ORTAK.sus)return store.stats[k]||0;store.stats[k]=(store.stats[k]||0)+n;return store.stats[k]}
 const queue=[]
 function unlock(id){
  if(store.badges[id])return
  const b=BADGES.find(b=>b[0]===id);if(!b)return
  store.badges[id]=Date.now();save()
  queue.push(b);if(queue.length===1)showBadge()
  reward?.(b[4])
 }
 function showBadge(){
  const b=queue[0];if(!b)return
  const el=document.createElement('div');el.className='badgeToast';el.innerHTML=`<div class="bgIc">${icon(b[3])}</div><div><small>Rozet açıldı · +${b[4]}</small><b>${b[1]}</b><span>${b[2]}</span></div>`
  document.body.append(el)
  if(!S('jingles_PIZZA00',{vol:.55,jitter:0})){tone({f:660,dur:.12,vol:.08,type:'triangle'});tone({f:990,dur:.18,vol:.08,type:'triangle',delay:.1});tone({f:1320,dur:.35,vol:.07,type:'triangle',delay:.22})}
  setTimeout(()=>el.classList.add('out'),2000);setTimeout(()=>{el.remove();queue.shift();showBadge()},2500)
 }
 function event(key,pts,at){if(GONENCIYIZ_ORTAK.sus)return;
  if(pts){
   if(comboT>0&&key!==lastKey||comboT>0&&pts>=40)combo=min(12,combo+1);else if(comboT<=0)combo=1
   comboT=3.2*MOD('combo');lastKey=key
   const gain=Math.round(pts*combo*MOD('chaos')*(key==='swish'?MOD('mvp'):1));score+=gain
   if(score>store.best){store.best=score}
   hS.textContent=score.toLocaleString('tr-TR');hX.textContent=''
   hud.classList.remove('pop');void hud.offsetWidth;hud.classList.add('pop');hud.classList.add('on')
   if(at&&gain>=100)floatText('+'+gain+(combo>1?' ×'+combo:''),at.x,at.y+.4,at.z,gain>=150)
   if(score>=1000)unlock('k1');if(score>=10000)unlock('k10');if(combo>=8)unlock('combo8')
   stat('chaos',gain)
  }
  const s=stat(key)
  const rule={kick:'first',dede:'dede',slipperThrow:s>=10&&'slipper',slip:'banana',firework:'firework',indoorBoom:'indoor',fall34:'fall34',swish:'swish',dunk:'dunk',grind:'grind',parry:'parry',mop:s>=30&&'mop',bull:'bull',drunkBull:'drunkBull',flop:s>=10&&'flop',balloon:s>=15&&'wet',rollPerfect:'rollPro',unclog:'plumber',explode:'boom',showerOk:'shower',confetti:'confetti',slipperAir:'slipperHit',fivefive:'fivefive',goal:'goal',nightFirework:'night',pet:'dog',fetch:'fetch',radio:'radio',kickflip:'kickflip',ko:'ko',npcSlip:'npcSlip',hitNpc:s>=25&&'brawler',heavyHit:s>=10&&'heavy10',dodge:'dodge',takla:'takla',bmx5:'bmx5',golsuper:'golsuper',kanat:'kanat',bulut:'bulut',kanatEv:'kanatEv',gul:'gul',raf:'raf',bungee:'bungee',saksi:'saksi',akbilsiz:'akbilsiz'}[key]
  onEvent?.(key,pts)
  if(rule)unlock(rule)
  save()
 }
 // ─────────────────────── Sahne eşyaları (teras oyun alanı)
 const props={boxes:[],cans:[]}
 const cx=(tb[0]+tb[1])/2,cz=(tb[2]+tb[3])/2
 function boxStack(x,z){
  const s=.42,rows=[3,2,1]
  rows.forEach((n,row)=>{for(let i=0;i<n;i++){
   const m=new T.Mesh(new T.BoxGeometry(s,s,s),M.box);m.position.set(x+(i-(n-1)/2)*(s+.01),s/2+row*(s+.002),z);m.rotation.y=(rnd()-.5)*.06
   const b=body(m,{r:s*.52,h:s/2,mass:.6,bounce:.18,friction:3,shape:'box',kind:'box'});props.boxes.push(b)
   b.onHit=(b,w,v)=>{if(w==='floor'&&v>4)clack(v,'box')}
  }})
 }
 function canTower(x,z){
  const rows=[4,3,2,1],h=.123,r=.034
  const geo=new T.CylinderGeometry(r,r,h,18),mats=[M.canRed,M.canBlue]
  rows.forEach((n,row)=>{for(let i=0;i<n;i++){
   const m=new T.Mesh(geo,mats[(i+row)%2]);m.position.set(x+(i-(n-1)/2)*(r*2+.004),h/2+row*(h+.001),z)
   const b=body(m,{r:.045,h:h/2,mass:.08,bounce:.3,friction:1.6,shape:'can',kind:'can'});props.cans.push(b)
  }})
  const tbl=new T.Mesh(new T.CylinderGeometry(.01,.01,.01,4),M.can);tbl.visible=false;root.add(tbl)
 }
 function ball(x,z,beach=false){
  const r=beach?.32:.11,m=new T.Mesh(new T.SphereGeometry(r,32,20),beach?M.beach:M.ball);m.position.set(x,r,z)
  const b=body(m,{r,mass:beach?.12:.45,bounce:beach?.72:.62,friction:beach?.6:.9,kind:beach?'beach':'ball'})
  b.onHit=(b,w,v)=>clack(v,b.kind)
  return b
 }
 function trafficCone(x,z){
  const g=new T.Group(),c=new T.Mesh(new T.ConeGeometry(.15,.5,24,1,true),M.cone);c.position.y=.27;const base=new T.Mesh(new T.BoxGeometry(.34,.035,.34),M.rubber);base.position.y=.018;g.add(c,base)
  g.position.set(x,.25,z);c.position.y=.02;base.position.y=-.23;g.traverse(o=>{if(o.isMesh)o.castShadow=true})
  const b=body(g,{r:.17,h:.25,mass:.35,bounce:.25,friction:3,shape:'box',kind:'cone'});b.onHit=(b,w,v)=>clack(v,'cone')
 }
 function pinMesh(){if(api.bowlingModel)return api.bowlingModel.lobut()
  const g=new T.Group(),prof=[[0,0],[.028,0],[.036,.04],[.05,.1],[.052,.14],[.04,.2],[.022,.26],[.02,.29],[.03,.33],[.032,.355],[.022,.38],[0,.385]].map(([x,y])=>new T.Vector2(x,y))
  const m=new T.Mesh(new T.LatheGeometry(prof,22),M.pin);m.position.y=-.19;const st=new T.Mesh(new T.CylinderGeometry(.0215,.0215,.02,22,1,true),M.pinStripe);st.position.y=.07;g.add(m,st);g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g
 }
 // maske: hangi lobutlar ayakta (bit = sıra)
 function pins(maske=1023){
  const sp=.3;let k=0
  for(let row=0;row<4;row++)for(let i=0;i<=row;i++,k++){if(!(maske>>k&1))continue;const g=pinMesh();g.position.set(PIST.x+row*sp*.87,.19+PIST.ust,PIST.z+(i-row/2)*sp)
   const b=body(g,{r:.055,h:.19,mass:.45,bounce:.28,friction:1.4,shape:'can',kind:'pin'});b.pickup='lobut';b.onHit=(b,w,v)=>{if(w!=='body'&&v>1.2)S('impact_wood_medium',{vol:min(.5,v*.06),rate:1.3+rnd()*.3})};b.onRest=b=>{b.pickup='lobut'};b.sira=k;b.no='kpin'+k;props.cans.push(b)}
 }
 function bowlBall(x,z){const m=api.bowlingModel?.top()||new T.Mesh(new T.SphereGeometry(.11,32,20),M.bowl);m.position.set(x,.11,z);m.castShadow=true
  const b=body(m,{r:.11,mass:3,bounce:.15,friction:.6,kind:'bowling'});b.pickup='bowling';b.onRest=b=>{b.pickup='bowling'};b.onHit=(b,w,v)=>{if(v>1)S('impact_wood_heavy',{vol:min(.7,v*.08),rate:.9})};return b}
 const guard={on:false,yaw:0,perfect:false,hit:null}
 let built=false
 function buildArena(){
  if(built||!terrace.length)return;built=true
  pins()
 }
 const hooks={}
 // ─────────────────────── Fırlatılabilirler
 const fw=new T.PointLight('#ffd2a0',0,60,1.6);fw.castShadow=false;scene.add(fw)
 let fwI=0
 function model(kind){
  const g=new T.Group()
  if(kind==='terlik'){const sole=new T.Mesh(new T.BoxGeometry(.11,.025,.27),M.slipper);const st=new T.Mesh(new T.TorusGeometry(.055,.012,8,20,pi),M.strap);st.rotation.set(0,0,0);st.position.set(0,.012,.04);st.rotation.x=0;st.rotation.y=pi/2;st.rotation.z=0;g.add(sole,st)}
  if(kind==='balon'){const s=new T.Mesh(new T.SphereGeometry(.085,24,18),M.balloon);s.scale.y=1.1;const k=new T.Mesh(new T.ConeGeometry(.015,.03,8),M.balloon);k.position.y=-.1;k.rotation.x=pi;g.add(s,k)}
  if(kind==='domates'){const s=new T.Mesh(new T.SphereGeometry(.05,20,14),M.tomato);s.scale.y=.82;const l=new T.Mesh(new T.ConeGeometry(.02,.02,5),M.leaf);l.position.y=.045;g.add(s,l)}
  if(kind==='muz'){for(let i=0;i<4;i++){const p=new T.Mesh(new T.CapsuleGeometry(.018,.09,4,8),i%2?M.banana:M.bananaIn);p.position.set(cos(i*pi/2)*.035,.012,sin(i*pi/2)*.035);p.rotation.set(pi/2,0,-i*pi/2);p.rotation.order='YXZ';p.rotation.y=-i*pi/2;g.add(p)}const st=new T.Mesh(new T.CylinderGeometry(.012,.015,.04,8),M.stick);st.position.y=.03;g.add(st)}
  if(kind==='fisek'){const b=new T.Mesh(new T.CylinderGeometry(.022,.022,.16,12),M.rocket);b.position.y=.08;const tip=new T.Mesh(new T.ConeGeometry(.024,.05,12),M.rocketTip);tip.position.y=.185;const st=new T.Mesh(new T.CylinderGeometry(.004,.004,.42,5),M.stick);st.position.set(.026,-.05,0);g.add(b,tip,st)}
  if(kind==='dart'){const b=new T.Mesh(new T.CylinderGeometry(.012,.012,.07,8),std({color:'#ff7a1a',roughness:.8}));b.rotation.x=pi/2;const tip=new T.Mesh(new T.SphereGeometry(.014,8,6),std({color:'#2b6fd6',roughness:.5}));tip.position.z=-.04;g.add(b,tip)}
  if(kind==='tas'){const s=new T.Mesh(new T.IcosahedronGeometry(.025,0),std({color:'#8d8a84',roughness:.95}));g.add(s)}
  if(kind==='konfeti'){const b=new T.Mesh(new T.CylinderGeometry(.03,.045,.2,16),M.confetti);b.position.y=.1;const t=new T.Mesh(new T.TorusGeometry(.03,.006,6,16),M.rocketTip);t.position.y=.2;t.rotation.x=pi/2;g.add(b,t)}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true})
  return g
 }
 function burst(x,y,z,n,opt,speed=4,up=2){for(let i=0;i<n;i++){const a=rnd()*TAU,e=rnd()*pi-pi/2,s=speed*(.3+rnd()*.7);bits.emit(x,y,z,cos(a)*cos(e)*s,sin(e)*s*.6+up*rnd(),sin(a)*cos(e)*s,opt)}}
 function push(x,y,z,R,power){
  for(const b of bodies){const dx=b.pos.x-x,dy=b.pos.y-y,dz=b.pos.z-z,d=hypot(dx,dy,dz);if(d<R){wake(b);const k=power*(1-d/R)/max(.15,b.mass)/(d+.3);b.vel.x+=dx*k;b.vel.y+=abs(dy)*k+k*.6;b.vel.z+=dz*k;b.ang.set(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(k*2)}}
 }
 const SPEED={terlik:23,balon:19,domates:24,muz:15,fisek:7,konfeti:0,dart:36,tas:44,bowling:15,lobut:20,basketbol:17,futboltop:19,plajtop:11,tenis:26,frizbi:15}
 function throwSpeed(kind){return SPEED[kind]??18}
 // nişangâhın gösterdiği noktaya düşen atış: verilen hızla alçak yay; menzil yetmezse en uzağa
 function solve(from,to,speed){
  const dx=to.x-from.x,dz=to.z-from.z,d=max(.05,hypot(dx,dz)),h=to.y-from.y,s2=speed*speed,q=s2*s2-G*(G*d*d+2*h*s2);let th
  if(q>=0)th=Math.atan((s2-sqrt(q))/(G*d));else th=pi/4+.5*Math.atan2(h,d)
  return new T.Vector3(dx/d*cos(th)*speed,sin(th)*speed+BIAS,dz/d*cos(th)*speed)
 }

 function throwItem(kind,from,dir,vel){
  if(BALLR[kind])return throwBall(kind,from,dir,vel)
  const m=model(kind);m.position.copy(from)
  const speed=throwSpeed(kind)
  if(kind==='konfeti'){confettiBlast(from,dir);return}
  if(kind==='bowling'){m.removeFromParent?.();const b=bowlBall(from.x,from.z);b.pos.copy(from);b.pos.y=min(from.y,.55);b.sleep=false;if(vel){b.vel.copy(vel);b.vel.y=min(1.2,b.vel.y)}else b.vel.copy(dir).multiplyScalar(speed);b.thrown=true;{const L=bodies.filter(q=>q.kind==='bowling'&&q!==b);if(L.length>2)kill(L[0])}hooks.bowlAt?.(b,GONENCIYIZ_ORTAK.sus);event('bowl',10,from);return b}
  if(kind==='lobut'){const g=pinMesh();g.position.copy(from);const b=body(g,{r:.055,h:.19,mass:.45,bounce:.28,friction:1.4,shape:'can',kind:'pin',sleep:false});if(vel)b.vel.copy(vel);else b.vel.copy(dir).multiplyScalar(speed);b.ang.set(rnd()*8,0,rnd()*3);b.thrown=true;b.pickup='lobut';b.onHit=(b,w,v)=>{if(w!=='body'&&v>1.2)S('impact_wood_medium',{vol:min(.5,v*.06),rate:1.4})};return b}
  const b=body(m,{r:{dart:.03,tas:.025,terlik:.09,balon:.09,domates:.055,muz:.07,fisek:.08}[kind],h:{terlik:.03,muz:.03,fisek:.1}[kind],mass:{dart:.05,tas:.04,terlik:.25,balon:.4,domates:.15,muz:.1,fisek:.2}[kind],bounce:kind==='terlik'?.35:.15,friction:3,sleep:false,roll:false,kind,shape:'box'})
  if(vel)b.vel.copy(vel);else b.vel.copy(dir).multiplyScalar(speed)
  if(kind==='dart'||kind==='tas'){const look=new T.Vector3();b.onStep=b=>{if(b.airborne>0&&b.vel.lengthSq()>4){look.copy(b.pos).add(b.vel);m.lookAt(look);b.ang.set(0,0,0)}}
   b.onHit=(b,w,v)=>{S(kind==='tas'?'impact_generic_light':'impact_soft_medium',{vol:min(.5,v*.05),rate:kind==='tas'?1.6:1.8})}
   b.onRest=b=>setTimeout(()=>kill(b),9000);b.thrown=true;b.trail=kind==='tas'?'#ffffff':'#ffb066';return b}
  if(kind==='terlik')b.fetch=10
  if(kind==='terlik'||kind==='muz')b.pickup=kind
  b.ang.set(kind==='terlik'?(rnd()-.5)*6:rnd()*4,kind==='terlik'?22:rnd()*6,rnd()*3);b.thrown=true
  if(kind==='terlik'){stat('slipperThrow');event('slipperThrow',5);swish()
   b.onHit=(b,w,v,o)=>{slap();if(w==='body'&&o&&b.airborne>.08&&!b.scored){b.scored=true;event('slipperAir',60,b.pos);floatText(pick(SAY.slipper),b.pos.x,b.pos.y+.6,b.pos.z)}else if(w!=='floor'||v>5)event('slipperBonk',10,b.pos)}
   b.onRest=b=>{b.thrown=false;b.pickup='terlik'}}
  if(kind==='balon'||kind==='domates'){
   b.onHit=b2=>{if(b2.dead)return;const p=b2.pos.clone()
    if(kind==='balon'){S('balloon',{vol:.8})||splash();burst(p.x,p.y,p.z,160,{color:pick(['#bfe6ff','#8fd0ff','#e6f6ff']),s:.035,life:.9,g:G*.9,d:.6,bounce:.2},5,2.4);decal(p.x,p.z,'water',1.2+rnd()*.6);event('balloon',25,p);hooks.wet?.(p,1.8);floatText(pick(SAY.splash),p.x,p.y+.5,p.z);push(p.x,p.y,p.z,1.4,2.2)}
    else{squish();burst(p.x,p.y,p.z,70,{color:pick(['#b3121a','#d1261c','#e8473b']),s:.03,life:.8,g:G*.9,d:.8,bounce:.1},3.4,1.6);decal(p.x,p.z,'red',.7+rnd()*.4);event('tomato',20,p)}
    kill(b2)}
  }
  if(kind==='muz'){b.onRest=b=>{b.trap=true;b.thrown=false;b.pickup='muz'};b.onHit=(b,w)=>{if(w==='floor')S('foamhit',{vol:.3})}}
  if(kind==='fisek'){b.fuse=1.3;b.onRest=b=>{b.armed=true};b.onStep=(b,dt)=>{b.fuse-=dt;if(b.fuse<1.1&&rnd()<.6)sparks.emit(b.pos.x,b.pos.y+.05,b.pos.z,(rnd()-.5),.6+rnd(),(rnd()-.5),{color:'#ffb347',s:.025,life:.35,g:4,d:1});if(b.fuse<=0)launch(b)}
   S('sizzle',{vol:.3,rate:1.7})||noiseBurst({f:3000,q:4,dur:1.2,vol:.05,type:'bandpass'})}
  b.onLost=()=>{}
  b.onFall=b=>{event('fall34',30,b.pos);floatText(pick(SAY.fall),b.pos.x,b.pos.y+1.2,b.pos.z)}
  return b
 }
 // v22: futbol, plaj, tenis topu ve frizbi. Yerdeyken alınır, koşarak itilir, tekmelenir
 const BP={futboltop:{mass:.43,bounce:.62,friction:.7,kind:'ball'},plajtop:{mass:.1,bounce:.7,friction:.5,kind:'beach'},tenis:{mass:.06,bounce:.74,friction:.55,kind:'ball'},frizbi:{mass:.17,bounce:.2,friction:2.4,kind:'frizbi'}}
 function throwBall(kind,from,dir,vel){
  const m=toyBall(kind),q=BP[kind],disk=kind==='frizbi';m.position.copy(from)
  const b=body(m,{r:disk?.09:BALLR[kind],h:disk?.03:null,mass:q.mass,bounce:q.bounce,friction:q.friction,sleep:false,roll:!disk,shape:disk?'box':'sphere',kind:q.kind});if(disk){b.h=.03}
  if(vel)b.vel.copy(vel);else b.vel.copy(dir).multiplyScalar(throwSpeed(kind));b.pickup=kind;b.thrown=true;b.toy=kind;if(kind==='tenis')b.fetch=16
  if(kind==='futboltop'){b.vel.multiplyScalar(1.12);S('impact_generic_light',{vol:.5,rate:.8})}
  b.onHit=(b,w,v)=>{if(disk){b.fly=0;S('impact_plate_light',{vol:min(.4,v*.05),rate:1.3})}else clack(v*(kind==='tenis'?.5:1),b.kind)};b.onRest=b=>{b.thrown=false}
  if(disk){b.fly=1;b.sp=0;const f=new T.Vector3();b.ang.set(0,26,0)
   // disk kaldırması: hızla taşınır, yavaşladıkça süzülüp sola yatar
   b.onStep=(b,dt)=>{if(!b.fly||b.sleep)return;const sp=hypot(b.vel.x,b.vel.z);if(sp<1.2){b.fly=0;return}const lift=min(1,sp/11);b.vel.y+=(G*lift*.93-b.vel.y*1.5)*dt;f.set(b.vel.z,0,-b.vel.x).divideScalar(sp);const cur=(1-min(1,sp/13))*3.4;b.vel.addScaledVector(f,cur*dt);b.vel.x*=1-.26*dt;b.vel.z*=1-.26*dt;b.sp+=26*dt;m.rotation.set(-f.z*.25*(1-lift),b.sp,f.x*.25*(1-lift))}}
  else b.ang.set((rnd()-.5)*8,(rnd()-.5)*8,(rnd()-.5)*8)
  return b
 }
 function swish(){if(S('swing',{vol:.45,jitter:.12}))return;noiseBurst({f:900,q:1.2,dur:.18,vol:.12,sweep:3})}
 const rockets=[]
 function launch(b){
  const p=b.pos.clone();kill(b)
  const indoor=inBuilding(p.x,p.z)
  rockets.push({p,v:new T.Vector3((rnd()-.5)*2,indoor?9:30+rnd()*6,(rnd()-.5)*2-(indoor?0:2.5)),t:0,life:indoor?.32:1.25+rnd()*.35,indoor,col:pick([['#ff3d5a','#ffd23f'],['#3fd4ff','#ffffff'],['#a46bff','#ff7ae0'],['#5dff8a','#f6ff7a'],['#ffb000','#ff4d00']]),type:pick(['peony','ring','willow','crackle','heart'])})
  if(!S('rocketup',{vol:.55})){tone({f:700,to:2600,dur:1.1,vol:.05,type:'sine'});noiseBurst({f:2000,q:.6,dur:.4,vol:.15})}
  event('fireworkLaunch',30,p)
 }
 function explode(r){
  const {p,col,type,indoor}=r,n=Math.round((indoor?260:520)*MOD('bigFw'))
  const c1=new T.Color(col[0]),c2=new T.Color(col[1])
  for(let i=0;i<n;i++){
   let d
   if(type==='ring'){const a=i/n*TAU;d=new T.Vector3(cos(a),sin(a)*.25+(rnd()-.5)*.08,sin(a)).normalize()}
   else if(type==='heart'){const t=i/n*TAU;d=new T.Vector3(16*sin(t)**3/17,(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))/17,(rnd()-.5)*.15)}
   else{const u=rnd()*2-1,a=rnd()*TAU;d=new T.Vector3(sqrt(1-u*u)*cos(a),u,sqrt(1-u*u)*sin(a))}
   const s=(type==='willow'?9:13)*(.85+rnd()*.3)*(indoor?.4:1),cc=(rnd()<.5?c1:c2).getHexString()
   sparks.emit(p.x,p.y,p.z,d.x*s,d.y*s,d.z*s,{color:'#'+cc,s:type==='willow'?.16:.22,life:type==='willow'?2.8:1.7+rnd()*.5,g:type==='willow'?G*.35:G*.18,d:type==='willow'?1.4:1.9,fade:1.2})
  }
  if(type==='crackle')setTimeout(()=>{for(let i=0;i<90;i++)sparks.emit(p.x+(rnd()-.5)*12,p.y-3+(rnd()-.5)*8,p.z+(rnd()-.5)*12,0,0,0,{color:'#fffbe0',s:.16,life:.15,g:0,d:0});for(let i=0;i<14;i++)noiseBurst({f:4000,q:1,dur:.03,vol:.06,delay:i*.03+rnd()*.05})},900)
  fw.position.copy(p);fw.color.set(col[0]);fwI=indoor?60:900;fw.distance=indoor?14:260
  const dist=cam.position.distanceTo(p),delay=dist/343
  if(!S(indoor?'sf_explosionCrunch_000':'fw',{vol:indoor?.9:min(.9,40/dist+.25),delay,lowpass:dist>60?2500:0})){noiseBurst({f:120,dur:1.6,vol:indoor?.9:.6,type:'lowpass',delay});noiseBurst({f:900,dur:.25,vol:.25,delay})}
  if(indoor){event('indoorBoom',250,p);push(p.x,p.y,p.z,4,5);for(let i=0;i<4;i++)decal(p.x+(rnd()-.5)*2,p.z+(rnd()-.5)*2,'soot',1+rnd());burst(p.x,p.y,p.z,120,{color:'#3a3634',s:.28,life:3,g:-.4,d:1.5},2,0)}
  else{event('firework',80,p);if(getMode?.()===2&&getWeather?.()===0)event('nightFirework',0)}
  return delay
 }
 function confettiBlast(from,dir){
  const cs=['#ff3d5a','#ffd23f','#3fd4ff','#5dff8a','#a46bff','#ff9f1c','#ffffff']
  for(let i=0;i<420*MOD('confetti');i++){const s=5+rnd()*7,sp=.45;bits.emit(from.x,from.y,from.z,(dir.x+(rnd()-.5)*sp)*s,(dir.y+.5+(rnd()-.2)*sp)*s,(dir.z+(rnd()-.5)*sp)*s,{color:pick(cs),s:.03,life:4+rnd()*2,g:1.6,d:2.6,flutter:6,fade:.6,bounce:.05})}
  if(S('uncork',{vol:.9,rate:.8}))S('paper',{vol:.5,delay:.08});else{noiseBurst({f:1500,dur:.15,vol:.5});tone({f:300,to:80,dur:.2,vol:.25})}for(let i=0;i<5;i++)tone({f:1200+rnd()*800,dur:.08,vol:.03,delay:.1+i*.08})
  event('confetti',40,from)
 }
 // Su tabancası: hızlı jet; damlalar cisimleri iter
 function squirt(from,dir){
  for(let i=0;i<46;i++){const s=13+rnd()*4,j=.05;bits.emit(from.x,from.y,from.z,(dir.x+(rnd()-.5)*j)*s,(dir.y+.06+(rnd()-.5)*j)*s,(dir.z+(rnd()-.5)*j)*s,{color:pick(['#cfefff','#9fdcff','#ffffff']),s:.028,life:.9,g:G*.85,d:.15,bounce:.15})}
  const tip=from.clone().addScaledVector(dir,4);hooks.wet?.(tip,2.2)
  for(const b of bodies){const d=b.pos.distanceTo(tip);if(d<2.6&&b.pos.clone().sub(from).dot(dir)>0){wake(b);const k=1.6/max(.15,b.mass)*(1-d/2.6);b.vel.addScaledVector(dir,k);b.vel.y+=k*.2;if(rnd()<.3)event('squirt',3,b.pos)}}
  setTimeout(()=>{const p=from.clone().addScaledVector(dir,6);p.y=0;if(floorAt(p.x,p.z)===0)decal(p.x,p.z,'water',.6)},500)
 }
 function onKick(b,sp){GONENCIYIZ_ORTAK.dokundu(b);
  if(b.kickT&&b.age-b.kickT<.3)return;b.kickT=b.age
  event('kick',Math.round(8+sp*4),b.pos)
  if(sp>4)floatText(pick(SAY.kick),b.pos.x,b.pos.y+.7,b.pos.z)
  if((b.kind==='ball'||b.kind==='bball')&&sp>=12)event('goal',100,b.pos)
  clack(sp,b.kind)
 }
 // ─────────────────────── Yumruk / patlama
 const BALLS=new Set(['ball','beach','basket','bball'])
 // bat: sopa, tava… topa bakış yönünde sert vurur
 function punch(P,yaw,reach,power,bat=0,pitch=0){
  let hit=false
  const fx=-sin(yaw),fz=-cos(yaw)
  for(const b of bodies){const dx=b.pos.x-P.x,dz=b.pos.z-P.z,d=hypot(dx,dz);if(d<reach+.2&&(dx*fx+dz*fz)>d*.35&&b.pos.y<P.y+2){wake(b);const k=(5+power*4)/max(.15,b.mass)**.6;if(bat&&BALLS.has(b.kind)){const q=bat*(b.airborne>.05?1.35:1)*(.92+rnd()*.16),u=max(.12,min(1.1,.34-pitch));b.vel.set(fx*cos(u)*q,sin(u)*q,fz*cos(u)*q);b.batted={x:b.pos.x,z:b.pos.z,t:0};b.thrown=true;b.age=.1;hooks.batBall?.(b)}else b.vel.set(fx*k,2.5+power*1.6,fz*k);b.fetch=9;b.ang.set(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(k*2);event('punchProp',15*power,b.pos);hit=true}}
  return hit
 }
 function blast(x,y,z,power=6){push(x,y,z,6,power*2);burst(x,y+.8,z,200,{color:'#6b4a1f',s:.06,life:1.6,g:G*.8,d:.5,bounce:.2},7,4)}
 // ─────────────────────── Oyuncu etkileşimi: muz, alma
 function player(P,pace){
  for(const b of bodies){if(b.trap&&!b.dead&&hypot(b.pos.x-P.x,b.pos.z-P.z)<.42&&pace>1.1&&abs(P.y)<.2){b.trap=false;wake(b);b.vel.set((rnd()-.5)*5,2,(rnd()-.5)*5);b.ang.set(0,20,0);S('slip',{vol:.8})||noiseBurst({f:1200,q:2,dur:.25,vol:.25,sweep:3});event('slip',60,P);floatText(pick(SAY.slip),P.x,1.9,P.z,true);setTimeout(()=>b.onRest=b=>{b.trap=true;b.pickup='muz'},1500);return 'slip'}}
  return null
 }
 // hareketli eşya da alınır; elden yeni çıkan şey yarım saniye beklemede
 const araba={pos:new T.Vector3(PIST.donus[0],.5,PIST.donus[1]),kind:'bowling',pickup:'bowling',sleep:true,age:9,sanal:1}
 function nearestPickup(P,fx=0,fz=0){let best=null,bs=9,bd=0;for(const b of env&&!env.zone?[...bodies,araba]:bodies){if(!b.pickup||b.dead||b.falling||b.age<.45&&!b.sleep||b.pos.y>P.y+2.2)continue;const dx=b.pos.x-P.x,dz=b.pos.z-P.z,d=hypot(dx,dz),front=d>.01?(dx*fx+dz*fz)/d:1,reach=1.35+(b.sleep?0:.45)+(front>.6?.35:0);if(d>reach)continue;const sc=d-front*.3;if(sc<bs){bs=sc;bd=d;best=b}}return best?{b:best,d:bd,kind:best.pickup}:null}
 function take(b){if(b.sanal)return;GONENCIYIZ_ORTAK.alindi(b);kill(b)}
 // ─────────────────────── Yeniden kur
 function reset(){
  for(const b of [...bodies])kill(b)
  props.boxes=[];props.cans=[];built=false;buildArena();onReset?.()
 }
 let onReset=null
 // ─────────────────────── Rozet paneli
 const panel=document.createElement('div');panel.id='badgePanel';panel.hidden=true;document.body.append(panel)
 function renderPanel(){
  const got=BADGES.filter(b=>store.badges[b[0]]).length
  panel.innerHTML=`<div class="bpCard"><div class="bpHead"><div><small>KAOS</small><h2>Rozetler</h2></div><div class="bpStats"><span><b>${got}</b>/${BADGES.length}</span><span><b>${(store.best||0).toLocaleString('tr-TR')}</b>en iyi kaos</span><span><b>${(store.stats.chaos||0).toLocaleString('tr-TR')}</b>toplam</span></div><button class="bpX" aria-label="Kapat">${icon('x')}</button></div>
  <div class="bpGrid">${BADGES.map(b=>{const on=!!store.badges[b[0]];return `<div class="bp ${on?'on':''}"><div class="bpI">${icon(on?b[3]:'lock')}</div><b>${b[1]}</b><span>${b[2]}</span><em>+${b[4]}</em></div>`}).join('')}</div>
  <div class="bpFoot"><kbd>F2</kbd> kapat · Teras: basket, oyuncak sandığı · Gönen otoparkı: bowling · <kbd>.</kbd> kendini at<br><small style="letter-spacing:0;color:#6c7891">Modeller: Yarelon “Dog”, James.Harness “Skateboard”, afurokn “Basketball” (CC BY 4.0, düzenlendi) · Quaternius, Kenney, Poly Haven (CC0) · Sesler: Kenney, Freesound ve OpenGameArt CC0 kayıtları, Moodist/Pixabay, Ian Nuttall (MIT)</small></div></div>`
  panel.querySelector('.bpX').onclick=()=>toggle(false)
 }
 function toggle(v=panel.hidden){panel.hidden=!v;if(v)renderPanel();return v}
 panel.onclick=e=>{if(e.target===panel)toggle(false)}
 // ─────────────────────── Döngü
 let acc=0,time=0
 function update(dt,{P,pv,garden,page}){
  rootK.visible=!garden;rootG.visible=garden
  time+=dt
  if(page==='play'&&!garden)buildArena()
  if(P){seg.ax=seg.bx;seg.az=seg.bz;seg.bx=P.x;seg.bz=P.z;if(hypot(seg.bx-seg.ax,seg.bz-seg.az)>3){seg.ax=seg.bx;seg.az=seg.bz}}
  if(!garden||env){acc+=min(dt,.1);const h=1/120;let n=0;while(acc>=h&&n<10){(env?stepG:step)(h,page==="play"?P:null,pv);acc-=h;n++}if(n===10)acc=0}
  hooks.batTick?.(dt)
  // havai fişekler
  for(let i=rockets.length-1;i>=0;i--){const r=rockets[i];r.t+=dt;r.v.y-=G*.25*dt;r.p.addScaledVector(r.v,dt)
   for(let k=0;k<4;k++)sparks.emit(r.p.x,r.p.y,r.p.z,(rnd()-.5)*1.5,-2-rnd()*2,(rnd()-.5)*1.5,{color:'#ffcf7a',s:.06,life:.5+rnd()*.4,g:G*.15,d:1.2})
   if(r.t>=r.life){explode(r);rockets.splice(i,1)}}
  fwI*=Math.exp(-dt*5.5);fw.intensity=fwI
  sparks.update(dt,time);bits.update(dt,time)
  const h=innerHeight;sparks.mat.uniforms.scale.value=bits.mat.uniforms.scale.value=h*.75
  for(let i=decals.length-1;i>=0;i--){const d=decals[i];d.t-=dt;if(d.t<3){d.m.material.opacity=max(0,d.m.material.opacity-dt*.25)}if(d.t<=0){root.remove(d.m);d.m.material.dispose();d.m.geometry.dispose();decals.splice(i,1)}}
  // kombo
  if(comboT>0){comboT-=dt;hBar.style.transform=`scaleX(${max(0,comboT/3.2)})`;if(comboT<=0){combo=1;hX.textContent=''}}
  hud.classList.toggle('on',page==='play'&&score>0)
  // uçan yazılar
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=dt;proj.copy(f.p);proj.y+=f.t*.9;proj.project(cam)
   if(f.t>1.4||proj.z>1){f.el.remove();floats.splice(i,1);continue}
   f.el.style.transform=`translate(${(proj.x*.5+.5)*innerWidth+f.dx*f.t}px,${(-proj.y*.5+.5)*innerHeight}px) translate(-50%,-50%) scale(${f.t<.15?f.t/.15*1.2:1.2-min(.2,(f.t-.15))})`;f.el.style.opacity=f.t>1?1-(f.t-1)/.4:1}
 }
 // v41: patlama ışığı; sabit=1 yanan ateş için, söndürmeden ayarlar
 function flas(p,renk,guc,mesafe,sabit){if(sabit&&fwI>guc*1.5)return;fw.position.copy(p);fw.color.set(renk);fwI=guc;fw.distance=mesafe}
 return Object.defineProperties(api,Object.getOwnPropertyDescriptors({flas,floorAt,push,targets,nudge,rayBodies,shoot,spark,setWorld,kok:rootK,kokG:rootG,strike(){event('pyramid',300,{x:PIST.x,y:.3,z:PIST.z})},get lobutlar(){return props.cans},diz(m){for(const b of [...bodies])if(b.kind==='pin'&&b.sira!==undefined)kill(b);props.cans=[];built=true;pins(m)},get env(){return env},kill,set onReset(f){onReset=f},hooks,guard,solve,BIAS,rings,ROOF,get bowling(){return PIST},G,throwSpeed,get panelOpen(){return !panel.hidden},update,event,unlock,throwItem,squirt,punch,blast,player,nearestPickup,take,reset,toggle,burst,decal,sparks,bits,body,wake,bodies,statics,planes,spot,terrace,tb,M,tone,noiseBurst,clack,floatText,swish,get score(){return score},store,splashFx:splash,slapFx:slap}))
}

