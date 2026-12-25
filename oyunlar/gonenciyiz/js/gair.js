
import * as T from './three.js'
// ═══════════════ v16 hava: ateş böceği, kelebek, yusufçuk, sinek, kuş, düşen yaprak ═══════════════
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,atan2,floor}=Math
export function air(ctx,{W,F,H,B,O}){
 const {bank,cam,chaos,mode}=ctx,M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),V=new T.Vector3(),S=new T.Vector3(),C=new T.Color(),time=F.uniforms.time
 const inst=(g,m,n)=>{const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.castShadow=false;B.add(o);return o}
 const fogU={fogC:{value:new T.Color()},fogD:{value:.005}}
 // nokta bulutu: konum + (boy, parlaklık)
 const cloud=(n,frag,add)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3),a=new Float32Array(n*2);g.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('aS',new T.BufferAttribute(a,2).setUsage(T.DynamicDrawUsage))
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{...fogU,h:{value:800}},vertexShader:'attribute vec2 aS;uniform float h;varying float b;varying float d;void main(){vec4 v=modelViewMatrix*vec4(position,1.);b=aS.y;d=-v.z;gl_PointSize=aS.x*h/max(.3,-v.z);gl_Position=projectionMatrix*v;}',fragmentShader:'uniform vec3 fogC;uniform float fogD;varying float b;varying float d;void main(){vec2 u=gl_PointCoord*2.-1.;float r=dot(u,u);'+frag+'}'})
  const o=new T.Points(g,m);o.frustumCulled=false;B.add(o);return {o,p,a,n,up(){g.attributes.position.needsUpdate=g.attributes.aS.needsUpdate=true}}}
 // ── ateş böcekleri (gece)
 const ff=cloud(230,'if(r>1.)discard;float k=exp(-r*5.)*1.5+exp(-r*40.)*3.;gl_FragColor=vec4(vec3(.78,1.,.22)*k*b*exp(-d*d*fogD*fogD),1.);',true),FF=Array.from({length:230},()=>({x:0,y:0,z:0,p:rnd()*9,s:.5+rnd()*.9,h:.3+rnd()*2.1,w:1e9}))
 // ── sinek bulutları
 const nests=[[F.MERA.x-11,F.MERA.z+12,1.0],[F.MERA.x+2,F.MERA.z+6,.7],[F.POI.in.x,F.POI.in.z+1.5,.8],[F.LAKE.x-24,F.LAKE.z+13,1.1],[-4.5,-14.4,1.6]].map(([x,z,h])=>({x,z,y:F.ground(x,z)+h}))
 const fl=cloud(nests.length*26+16,'if(r>1.)discard;gl_FragColor=vec4(mix(vec3(.02),fogC,1.-exp(-d*d*fogD*fogD)),.9*b);',false)
 // ── kelebekler ve yusufçuklar
 const wingG=s=>{const g=new T.PlaneGeometry(.055,.06,1,1);g.translate(s*.0275,0,0);g.rotateX(-pi/2);return g},wt=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.beginPath();g.moveTo(2,58);g.bezierCurveTo(30,-8,126,-4,124,34);g.bezierCurveTo(122,60,70,62,40,64);g.bezierCurveTo(90,66,104,92,84,116);g.bezierCurveTo(62,130,20,100,2,66);g.fill();g.globalCompositeOperation='source-atop';g.strokeStyle='#120b08';g.lineWidth=9;g.stroke();g.lineWidth=2.5;for(let i=0;i<7;i++){g.beginPath();g.moveTo(2,62);g.lineTo(118,8+i*17);g.stroke()}g.fillStyle='#120b08';g.beginPath();g.arc(96,34,8,0,7);g.arc(74,96,6,0,7);g.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
 const wm=new T.MeshStandardMaterial({map:wt,alphaTest:.5,side:T.DoubleSide,roughness:.8});const wtL=wt.clone();wtL.wrapS=T.RepeatWrapping;wtL.repeat.x=-1;wtL.offset.x=1;const wmL=wm.clone();wmL.map=wtL
 const BN=46,bR=inst(wingG(1),wm,BN),bL=inst(wingG(-1),wmL,BN),bb=inst(new T.CapsuleGeometry(.004,.03,3,6).rotateX(pi/2),new T.MeshStandardMaterial({color:'#1a1410'}),BN),bugs=Array.from({length:BN},(_,i)=>{const c=['#ff9a2e','#f7f3e4','#6fb7ff','#ffd83d','#ff5a4d'][i%5];C.set(c);bR.setColorAt(i,C);bL.setColorAt(i,C);return {i,x:0,y:0,z:0,a:0,t:0,p:rnd()*9,home:null,s:1+rnd()*.6,far:1}})
 // yaprak
 const LN=150,lg=new T.CircleGeometry(.045,6);lg.scale(1,.55,1);const lm=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.9}),lv=inst(lg,lm,LN),LV=Array.from({length:LN},(_,i)=>{C.set(['#7a8f3a','#c98a2a','#a8642a','#5f7a2e','#d9b23a'][i%5]);lv.setColorAt(i,C);return {x:1e9,y:0,z:0,p:rnd()*9,v:.45+rnd()*.4,r:0,s:.7+rnd()*.8}})
 // ── kuşlar: gövde + çırpan kanat (köşe başına kanat işareti)
 const birdG=(()=>{const P=[],N=[],K=[],tri=(a,b,c,k)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n)||1;for(const q of [a,b,c]){P.push(...q);N.push(n[0]/l,n[1]/l,n[2]/l);K.push(k)}}
  const ring=[[.17,.0,.02],[.12,.035,.045],[.02,.055,.06],[-.1,.04,.035],[-.18,.02,.02]],R=6;for(let i=0;i<ring.length-1;i++)for(let j=0;j<R;j++){const f=(q,k)=>{const a=k/R*2*pi;return [cos(a)*q[1],sin(a)*q[2]*.9+(q===ring[1]?.015:0),q[0]]};const a=f(ring[i],j),b=f(ring[i],j+1),c=f(ring[i+1],j),d=f(ring[i+1],j+1);tri(a,c,b,0);tri(b,c,d,0)}
  tri([0,.01,.17],[.012,0,.17],[0,-.005,.215],0);tri([0,.01,.17],[0,-.005,.215],[-.012,0,.17],0);tri([-.012,0,-.16],[.05,.005,-.3],[-.05,.005,-.3],0)
  for(const s of [-1,1]){const w=[[.03*s,.02,.07],[.24*s,.02,.09],[.42*s,.02,-.02],[.24*s,.02,-.07],[.03*s,.02,-.07]];tri(w[0],w[1],w[4],s);tri(w[1],w[3],w[4],s);tri(w[1],w[2],w[3],s)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('wg',new T.Float32BufferAttribute(K,1));return g})()
 const NB=92,fa=new T.InstancedBufferAttribute(new Float32Array(NB*2),2).setUsage(T.DynamicDrawUsage);birdG.setAttribute('aF',fa)
 const bmt=new T.MeshStandardMaterial({roughness:.7,side:T.DoubleSide,color:'#ffffff'});bmt.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float wg;attribute vec2 aF;').replace('#include <begin_vertex>','#include <begin_vertex>\nif(abs(wg)>.5){float x=abs(position.x)*mix(1.,.34,aF.y),a=aF.x*(1.+x*1.2);transformed.x=wg*(x*cos(a));transformed.y=position.y+x*sin(a);transformed.z=position.z*mix(1.,1.25,aF.y)-aF.y*x*.9;}')}
 const birds=inst(birdG,bmt,NB);birds.castShadow=true;let bi=0;const flocks=[]
 const flock=(kind,n,pts,o={})=>{const f={kind,b:[],st:o.sky?'sky':'perch',t:0,pts,...o};for(let i=0;i<n;i++){const b={i:bi++,x:0,y:0,z:0,vx:0,vy:0,vz:0,a:rnd()*6.28,p:rnd()*9,s:kind==='crow'?1.25+rnd()*.2:.55+rnd()*.12,pt:pts?pts[i%pts.length]:null,hop:rnd()*4};if(b.pt){b.x=b.pt[0];b.y=b.pt[1];b.z=b.pt[2]}C.set(kind==='crow'?'#15161a':['#8a6a4a','#6d5a48','#a08a70','#c9763a'][i%4]);birds.setColorAt(b.i,C);f.b.push(b)}f.cx=pts?pts[0][0]:0;f.cz=pts?pts[0][2]:0;flocks.push(f)}
 {const g=(x,z,h=.03)=>[x,F.ground(x,z)+h,z],MR=F.MERA.r-1.2,fence=a=>{const n=66,i=Math.round(a/(2*pi)*n),t=i/n*2*pi,x=F.MERA.x+cos(t)*MR,z=F.MERA.z+sin(t)*MR;return [x,F.ground(x,z)+1.2,z]}
  flock('crow',6,[fence(3.0),fence(3.1),fence(3.4),fence(3.7),fence(2.6),fence(2.5)]);flock('sparrow',7,[-14,-13.4,-12.8,3,3.7,9.4,10].map(x=>[x,W.est.wallTop??2.35,15.5]));flock('sparrow',6,[g(27,9.4),g(27.7,9),g(28.4,9.7),g(26.8,10.2),g(29,8.7),g(27.9,10.4)]);flock('crow',5,[g(-124,162),g(-123.4,163),g(-125.6,161.6),g(-122.6,161.4),g(-126.4,163.4)]);flock('sparrow',6,[g(72,-14),g(72.8,-13.2),g(74,-14.4),g(71.6,-12.6),g(75,-13),g(73.7,-15)])
  // orman içi serçe kümeleri: patika kıyısı ve açıklıklar
  for(const [x,z] of [[-31,30],[-62,-22],[-88,44],[-120,-58],[-52,92],[-150,96],[-196,24]])flock('sparrow',6,Array.from({length:6},(_,i)=>g(x+cos(i*1.05)*(.6+i*.22),z+sin(i*1.05)*(.6+i*.22))))
  flock('crow',8,null,{sky:true,R:34,h:44,ox:-20,oz:-60});flock('crow',8,null,{sky:true,R:26,h:38,ox:60,oz:40})}
 const pan=(x,z)=>{const dx=x+O.x-cam.position.x,dz=z+O.z-cam.position.z,y=ctx.yaw();return max(-1,min(1,(dx*cos(y)-dz*sin(y))/(hypot(dx,dz)+3)))}
 let song=4,buzz=12,plop=6
 return {name:'hava',flocks,bugs,nests,LV,
  world(){},
  update(dt,c){const t=time.value,cx=cam.position.x-O.x,cz=cam.position.z-O.z,night=c.night,wet=c.weather===1||c.weather===4,ind=W.indoor(c.P.x,c.P.z);fogU.fogC.value.copy(W.fogColor);fogU.fogD.value=c.scene?.fog.density||.006
   for(const o of [ff,fl])o.o.material.uniforms.h.value=innerHeight*.9
   // ateş böceği
   ff.o.visible=night&&!wet&&c.weather!==3;if(ff.o.visible){for(let i=0;i<ff.n;i++){const q=FF[i];if(abs(q.x-cx)>24||abs(q.z-cz)>24){q.x=cx+(rnd()-.5)*44;q.z=cz+(rnd()-.5)*44;q.y=F.ground(q.x,q.z)+q.h;const s=F.surface(q.x,q.z);q.ok=!H.indoor(q.x,q.z)&&s!=='gravel'&&!(q.x>F.PLOT.x0&&q.x<F.PLOT.x1&&q.z>F.PLOT.z0&&q.z<H.HOUSE.z1)}
     const a=t*q.s*.5+q.p;q.x+=sin(a*1.3+q.p)*dt*.5;q.z+=cos(a+q.p*2)*dt*.5;const y=q.y+sin(a*1.7)*.35,bl=max(0,sin(t*1.5*q.s+q.p*4));ff.p[i*3]=q.x;ff.p[i*3+1]=y;ff.p[i*3+2]=q.z;ff.a[i*2]=.085;ff.a[i*2+1]=q.ok?bl*bl*bl*1.25:0}ff.up()}
   // sinekler: yuvalar + pis oyuncu
   W.flyNear=0;const dirty=ctx.dirty?.()?1:0,day=!night&&!wet&&c.weather!==3;fl.o.visible=day||dirty>0;if(fl.o.visible){let k=0;const put=(x,y,z,r,p,b)=>{const u=t*(3+p%2.7)+p*7;fl.p[k*3]=x+sin(u*1.13+p)*r*(.4+.6*abs(sin(u*.37)));fl.p[k*3+1]=y+sin(u*1.71+p*3)*r*.55;fl.p[k*3+2]=z+cos(u*.93+p*2)*r*(.4+.6*abs(cos(u*.29)));fl.a[k*2]=.011;fl.a[k*2+1]=b;k++}
     for(const n of nests){const d=hypot(n.x-cx,n.z-cz),b=day&&d<30?1:0;if(b)W.flyNear=max(W.flyNear,1-d/8);for(let i=0;i<26;i++)put(n.x,n.y,n.z,.75,i*1.31+n.x,b)}
     for(let i=0;i<16;i++)put(c.x,c.P.y+1.25,c.z,.5,i*2.17,dirty);if(dirty)W.flyNear=max(W.flyNear,.7);fl.up()}
   buzz-=dt;if(buzz<0){buzz=16+rnd()*26;if(!ind&&!wet&&(night||F.lakeQ(c.x,c.z)<2.2)&&F.canopy(c.x,c.z)>.25)bank.play('buzz',{vol:.28,pan:rnd()<.5?-.8:.8})}
   // kelebek
   const show=!night&&!wet&&c.weather!==3;bR.visible=bL.visible=bb.visible=show
   if(show){for(const q of bugs){const dh=q.home?hypot(q.home[0]-cx,q.home[1]-cz):1e9;if(dh>38){q.home=null;for(let k=0;k<4;k++){const a=rnd()*6.28,d=6+rnd()*26,x=cx+cos(a)*d,z=cz+sin(a)*d,l=F.lakeQ(x,z);if(H.roofed(x,z)||x>H.POOL_L.x0&&x<H.POOL_L.x1&&z<-9)continue;if(l<1.15||F.surface(x,z)==='grass'||F.surface(x,z)==='dirt'&&rnd()<.4){q.home=[x,z];q.dragon=l<1.15;q.x=x;q.z=z;q.a=a;break}}if(!q.home){S.setScalar(0);M4.compose(V.set(0,-9,0),Q,S);bR.setMatrixAt(q.i,M4);bL.setMatrixAt(q.i,M4);bb.setMatrixAt(q.i,M4);continue}}
     q.t-=dt;if(q.t<0){q.t=.5+rnd()*1.4;q.ta=atan2(q.home[0]-q.x,q.home[1]-q.z)+(rnd()-.5)*(hypot(q.home[0]-q.x,q.home[1]-q.z)>6?.8:5)}const near=hypot(q.x-c.x,q.z-c.z)<1.6;if(near)q.ta=atan2(q.x-c.x,q.z-c.z)
     q.a+=atan2(sin(q.ta-q.a),cos(q.ta-q.a))*min(1,dt*4);const sp=(q.dragon?2.6:.9)*(near?2:1);q.x+=sin(q.a)*sp*dt;q.z+=cos(q.a)*sp*dt;const g=q.dragon?max(F.LAKE.level,F.ground(q.x,q.z)):H.floorY(q.x,q.z),y=g+(q.dragon?.35:.75)+sin(t*2.3+q.p)*.22+sin(t*7+q.p)*.05;q.y+=(y-q.y)*min(1,dt*5)
     const fp=q.dragon?sin(t*60+q.p)*.35:.35+sin(t*17+q.p)*1.05,s=q.s*(q.dragon?1.3:1);S.set(s,s,s*(q.dragon?.35:1));V.set(q.x,q.y+(q.dragon?0:sin(t*17+q.p)*-.012),q.z);M4.compose(V,Q.setFromEuler(E.set(0,q.a,fp,'YXZ')),S);bR.setMatrixAt(q.i,M4);M4.compose(V,Q.setFromEuler(E.set(0,q.a,-fp,'YXZ')),S);bL.setMatrixAt(q.i,M4);S.set(s,s,s*(q.dragon?1.9:1));M4.compose(V,Q.setFromEuler(E.set(0,q.a,0,'YXZ')),S);bb.setMatrixAt(q.i,M4)}
    bR.instanceMatrix.needsUpdate=bL.instanceMatrix.needsUpdate=bb.instanceMatrix.needsUpdate=true}
   // düşen yaprak
   const wind=F.uniforms.windU.value;for(let i=0;i<LN;i++){const q=LV[i];if(abs(q.x-cx)>13||abs(q.z-cz)>13||q.rest>4){q.x=cx+(rnd()-.5)*25;q.z=cz+(rnd()-.5)*25;q.on=F.canopy(q.x,q.z)>.2&&!H.roofed(q.x,q.z);q.y=F.ground(q.x,q.z)+(q.init?3+rnd()*4:rnd()*6);q.init=1;q.rest=0}
     const g=F.ground(q.x,q.z)+.012;if(q.y>g){const a=t*1.8+q.p;q.y-=q.v*dt*(1+.5*sin(a*1.3));q.x+=(sin(a)*.5+wind*.35)*dt;q.z+=(cos(a*.8)*.4+wind*.18)*dt;q.r=a}else{q.y=g;q.rest=(q.rest||0)+dt;if(wind>2)q.rest+=dt*2}
     const f=q.y>g+.01;S.setScalar(q.on?q.s:0);M4.compose(V.set(q.x,q.y,q.z),Q.setFromEuler(E.set(f?q.r*1.3:-pi/2,q.p,f?q.r*.7:0)),S);lv.setMatrixAt(i,M4)}lv.instanceMatrix.needsUpdate=true
   // kuşlar
   const N=W.noise,shot=N&&performance.now()-N.t<250?N:null;for(const f of flocks){f.t+=dt;const d=hypot(f.cx-c.x,f.cz-c.z);
    if(f.st==='perch'&&(d<(c.pace>4?13:c.pace>1?8:4.5)||shot&&hypot(f.cx-shot.x,f.cz-shot.z)<shot.r)){f.st='fly';f.t=0;const vol=max(0,.6*(1-d/45));bank.play(f.kind==='crow'?'crow':'songbird',{vol,pan:pan(f.cx,f.cz)});bank.play('leafstep',{vol:vol*.9,rate:1.6});const a=atan2(f.cx-c.x,f.cz-c.z);for(const b of f.b){const q=a+(rnd()-.5)*1.5,v=3+rnd()*2.5;b.vx=sin(q)*v;b.vz=cos(q)*v;b.vy=2.6+rnd()*2;b.fold=0}}
    if(f.st==='fly'){if(f.t>26&&d>42||f.t>26&&night){f.st='perch';for(const b of f.b){b.x=b.pt[0];b.y=b.pt[1];b.z=b.pt[2]}}}
    const vis=f.st==='sky'?!night&&!wet:!(f.st==='perch'&&(night||wet));if(f.sky){f.cx+=((cx+f.ox)-f.cx)*dt*.05;f.cz+=((cz+f.oz)-f.cz)*dt*.05}
    for(const b of f.b){let fold=0,flap=0,pt=0;
     if(f.st==='sky'){const a=t*.16*(f.R>30?1:-1)+b.p*.7+b.i,R=f.R+sin(t*.23+b.p*3)*7,nx=f.cx+cos(a)*R,nz=f.cz+sin(a)*R;b.a=atan2(nx-b.x,nz-b.z);b.x=nx;b.z=nz;b.y=f.h+sin(t*.31+b.p*5)*4;const gl=sin(t*.5+b.p*2)>.1;flap=gl?.12:sin(t*9+b.p)*.6}
     else if(f.st==='fly'){if(f.t<18){const an=t*.6+b.p;b.vx+=cos(an)*dt*2;b.vz+=sin(an)*dt*2;const sp=hypot(b.vx,b.vz)||1,k=min(1,7/sp);b.vx*=k;b.vz*=k;b.vy+=((b.y-F.ground(b.x,b.z)<15?1.6:0)-b.vy)*dt*.9}b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.a=atan2(b.vx,b.vz);flap=sin(t*(f.kind==='crow'?15:26)+b.p)*.95;pt=-.25}
     else{fold=1;b.hop-=dt;if(b.hop<0){b.hop=1.5+rnd()*5;b.ta=b.a+(rnd()-.5)*2.4;b.h=.18}b.h=max(0,(b.h||0)-dt);if(b.h>0)b.a+=(b.ta-b.a)*min(1,dt*14);pt=sin(t*1.7+b.p)>.8?.5:0;flap=-.5}
     const y=b.y+(fold?sin((b.h||0)/.18*pi)*.05+.05*b.s:0);S.setScalar(vis?b.s:0);M4.compose(V.set(b.x,y,b.z),Q.setFromEuler(E.set(pt-(fold?.25:0),b.a,0,'YXZ')),S);birds.setMatrixAt(b.i,M4);fa.array[b.i*2]=flap;fa.array[b.i*2+1]=fold}}
   birds.instanceMatrix.needsUpdate=true;fa.needsUpdate=true
   // sesler
   song-=dt;if(song<0){song=night?14+rnd()*24:1.8+rnd()*4.6;if(!ind&&!wet&&c.page==='play'&&!(night&&W.sus<.35)){const q=(rnd()-.5)*1.8;if(night){if(F.canopy(c.x,c.z)>.2||rnd()<.4)bank.play('owl',{vol:.3+rnd()*.2,pan:q,lowpass:3200})}else bank.play(rnd()<.14?'crow':'songbird',{vol:.10+rnd()*.16,pan:q,lowpass:2800+rnd()*5000})}}
   plop-=dt;if(plop<0){plop=5+rnd()*9;const L=F.LAKE,d=hypot(c.x-L.x,c.z-L.z);if(d<60){const a=rnd()*6.28,x=L.x+cos(a)*L.rx*.6*rnd(),z=L.z+sin(a)*L.rz*.6*rnd();chaos.burst(x+O.x,L.level+.05,z+O.z,9,{color:'#dff4f2',s:.045,life:.7,g:9},1,2.2);bank.play('plop',{vol:.4*(1-d/60),pan:pan(x,z)})}}
  }}
}

