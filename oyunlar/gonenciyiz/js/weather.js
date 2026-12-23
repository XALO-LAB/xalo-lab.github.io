
import * as T from './three.js'
// GPU kar: binlerce yumuşak, yuvarlak, salınan tane. Konum tamamen tepe gölgelendiricide hesaplanır,
// kamera etrafında 70 m'lik bir kutuda sarar; yakın taneler büyük ve bulanık (alan derinliği hissi).
export function snowField(scene,count=9000){
 const pos=new Float32Array(count*3),seed=new Float32Array(count)
 for(let i=0;i<count;i++){pos[i*3]=Math.random()*70;pos[i*3+1]=Math.random()*34;pos[i*3+2]=Math.random()*70;seed[i]=Math.random()}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('seed',new T.BufferAttribute(seed,1))
 const uniforms={time:{value:0},eye:{value:new T.Vector3()},wind:{value:new T.Vector2(.6,.2)},scale:{value:900},opacity:{value:0},tint:{value:new T.Color(1,1,1)},hole:{value:new T.Vector4(-9.1,0,9.1,24.1)},garden:{value:0}}
 const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.NormalBlending,
  vertexShader:`uniform float time,scale,garden;uniform vec3 eye;uniform vec2 wind;uniform vec4 hole;attribute float seed;varying float vA,vSoft;
  void main(){
   vec3 p=position;float t=time*(.55+seed*.5);
   p.y=mod(p.y-t*1.4,34.);
   p.x+=wind.x*time*(.8+seed)+sin(t*1.3+seed*40.)*.6;
   p.z+=wind.y*time*(.8+seed)+cos(t*1.1+seed*23.)*.6;
   vec3 w=eye+mod(p-eye+vec3(35.,17.,35.),vec3(70.,34.,70.))-vec3(35.,17.,35.);
   w.y=max(w.y,-1.);
   float inside=(1.-garden)*step(hole.x,w.x)*step(w.x,hole.z)*step(hole.y,w.z)*step(w.z,hole.w)*step(w.y,12.);
   vec4 mv=modelViewMatrix*vec4(w,1.);
   float d=-mv.z;
   gl_PointSize=scale*(.035+.05*seed)/max(d,.3)*(1.-inside);
   vSoft=clamp(1.2/d,0.,1.);
   vA=smoothstep(.3,1.2,d)*(1.-smoothstep(30.,70.,d));
   gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float opacity;uniform vec3 tint;varying float vA,vSoft;
  void main(){float r=length(gl_PointCoord-.5)*2.;float a=1.-smoothstep(mix(.35,0.,vSoft),1.,r);
   gl_FragColor=vec4(tint,a*vA*opacity*(1.-vSoft*.5));
   #include <colorspace_fragment>
  }`})
 const pts=new T.Points(g,m);pts.frustumCulled=false;pts.renderOrder=5;pts.visible=false;scene.add(pts)
 return {
  update(cam,time,on,garden,dt,h){
   uniforms.opacity.value+=((on?1:0)-uniforms.opacity.value)*Math.min(1,dt*.8)
   pts.visible=uniforms.opacity.value>.01
   if(!pts.visible)return
   uniforms.time.value=time;uniforms.eye.value.copy(cam.position);uniforms.garden.value=garden?1:0
   uniforms.scale.value=h*.9
  }
 }
}

// ═══════════════ v6 hava ayrıntıları ═══════════════
// Terasın yürünebilirlik maskesinden üretilen: su birikintileri (küp kamerayla gerçek yansıma), kar örtüsü,
// yağmur damlası halkaları, şimşek (ışık + gökte kırık çizgi + gök gürültüsü), soğukta nefes buharı.
export function weatherFx({scene,renderer,chaos,audio,sfx,onThunder}){
 const {terrace,tb}=chaos,root=new T.Group();root.name='weatherFx';scene.add(root)
 const W=tb[1]-tb[0]+2,D=tb[3]-tb[2]+2,cx=(tb[0]+tb[1])/2,cz=(tb[2]+tb[3])/2
 const rnd=Math.random
 // maske kanvası (1 hücre = .5 m → 16 px)
 const px=16,mw=Math.ceil(W*2*px/1),mh=Math.ceil(D*2*px/1)
 const mask=document.createElement('canvas');mask.width=mw;mask.height=mh
 {const g=mask.getContext('2d');g.filter='blur(10px)';g.fillStyle='#fff'
  for(const [x,z] of terrace){const u=(x-(tb[0]-1))/W*mw,v=(z-(tb[2]-1))/D*mh;g.fillRect(u-px*.55,v-px*.55,px*1.1,px*1.1)}}
 // kar örtüsü: maske × gürültü, birikme eşiği ile büyür
 const snowC=document.createElement('canvas');snowC.width=mw;snowC.height=mh
 {const g=snowC.getContext('2d');g.drawImage(mask,0,0);const id=g.getImageData(0,0,mw,mh),d=id.data
  for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){const i=(y*mw+x)*4,n=(Math.sin(x*.07)*Math.cos(y*.05)+Math.sin(x*.023+y*.031)*1.3+Math.sin(x*.19+y*.13)*.3)*.25+.5;d[i]=d[i+1]=d[i+2]=Math.round(d[i]*Math.min(1,n*1.2))}
  g.putImageData(id,0,0)}
 const snowTex=new T.CanvasTexture(snowC)
 const snowMat=new T.MeshStandardMaterial({color:'#f7fbff',roughness:.85,transparent:true,alphaMap:snowTex,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 snowMat.onBeforeCompile=s=>{s.uniforms.cover={value:0};snowMat.userData.s=s
  s.fragmentShader='uniform float cover;\n'+s.fragmentShader.replace('#include <alphamap_fragment>','diffuseColor.a*=smoothstep(1.-cover,1.-cover+.18,texture2D(alphaMap,vAlphaMapUv).g);')}
 const snowPlane=new T.Mesh(new T.PlaneGeometry(W,D),snowMat);snowPlane.rotation.x=-Math.PI/2;snowPlane.position.set(cx,.012,cz);snowPlane.receiveShadow=true;snowPlane.visible=false;root.add(snowPlane)
 // birikintiler + küp kamera yansıması
 const puddleTex=new T.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.filter='blur(14px)';g.fillStyle='#fff';for(let i=0;i<9;i++){g.beginPath();g.ellipse(128+(rnd()-.5)*90,128+(rnd()-.5)*90,30+rnd()*40,20+rnd()*35,rnd()*3,0,Math.PI*2);g.fill()}return c})())
 const puddleMat=new T.MeshStandardMaterial({color:'#2c3742',roughness:.06,metalness:.7,envMapIntensity:1,transparent:true,alphaMap:puddleTex,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})
 const puddles=[]
 for(let i=0;i<14&&terrace.length;i++){const [x,z]=terrace[Math.floor(rnd()*terrace.length)],s=1+rnd()*2.4,m=new T.Mesh(new T.PlaneGeometry(s,s*(.6+rnd()*.6)),puddleMat);m.rotation.set(-Math.PI/2,0,rnd()*6);m.position.set(x,.006,z);m.visible=false;root.add(m);puddles.push(m)}
 // yağmur halkaları: örneklenmiş halka sprite'ları, tepe gölgelendiricide büyür
 const N=700,ringGeo=new T.PlaneGeometry(1,1);ringGeo.rotateX(-Math.PI/2)
 const phase=new Float32Array(N),offs=new Float32Array(N*2)
 for(let i=0;i<N;i++){phase[i]=rnd();const [x,z]=terrace.length?terrace[Math.floor(rnd()*terrace.length)]:[0,0];offs[i*2]=x+(rnd()-.5)*.5;offs[i*2+1]=z+(rnd()-.5)*.5}
 const ig=new T.InstancedBufferGeometry().copy(ringGeo);ig.instanceCount=N
 ig.setAttribute('phase',new T.InstancedBufferAttribute(phase,1));ig.setAttribute('offs',new T.InstancedBufferAttribute(offs,2))
 const ringMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},amount:{value:0}},
  vertexShader:'uniform float time;attribute float phase;attribute vec2 offs;varying vec2 vUv;varying float vP;void main(){vUv=uv;float p=fract(time*1.6+phase*7.31);vP=p;vec3 pos=position*(0.03+p*.2);pos.xz+=offs;pos.y=.01;gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);}',
  fragmentShader:'uniform float amount;varying vec2 vUv;varying float vP;void main(){float r=length(vUv-.5)*2.;float ring=smoothstep(.12,0.,abs(r-.82))*(1.-vP)*amount;float dot_=smoothstep(.3,0.,r)*smoothstep(.25,0.,vP)*amount;gl_FragColor=vec4(vec3(.85,.92,1.),ring*.32+dot_*.35);}'})
 const rings=new T.Mesh(ig,ringMat);rings.frustumCulled=false;rings.visible=false;root.add(rings)
 // şimşek
 const bolt=new T.DirectionalLight('#cfe0ff',0);bolt.position.set(-120,300,-400);scene.add(bolt)
 const boltMat=new T.MeshBasicMaterial({color:'#e8f0ff',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false})
 let boltMesh=null
 function makeBolt(){
  if(boltMesh){root.remove(boltMesh);boltMesh.geometry.dispose()}
  const pts=[],x0=(rnd()-.5)*700,z0=-380-rnd()*250;let x=x0,y=260,z=z0
  while(y>0){pts.push(new T.Vector3(x,y,z));x+=(rnd()-.5)*28;z+=(rnd()-.5)*10;y-=10+rnd()*18}
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),pts.length*3,1.4,4,false)
  boltMesh=new T.Mesh(g,boltMat);boltMesh.frustumCulled=false;root.add(boltMesh);return pts[0].distanceTo(new T.Vector3())
 }
 let nextBolt=6,flash=0,flicker=0,wet=0,cover=0,cubeT=0,breathT=0
 function thunder(dist){onThunder?.();if(sfx?.play('thunder',{vol:.85,delay:dist/343*.35,jitter:.1}))return;const ac=audio();if(!ac)return;const t=ac.currentTime+dist/343*.35,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
  s.buffer=ac.noise;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(260,t);f.frequency.exponentialRampToValueAtTime(70,t+3.5)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.08);g.gain.setValueAtTime(.5,t+.5);g.gain.exponentialRampToValueAtTime(.35,t+1.2);g.gain.exponentialRampToValueAtTime(.0008,t+4.5)
  s.connect(f).connect(g).connect(ac.destination);s.start(t);s.stop(t+4.6)}
 function update(dt,{weather,mode,garden,cam,P,time,outside,breathFrom}){
  root.visible=!garden
  const raining=weather===1||weather===4,snowing=weather===3
  wet=Math.max(0,Math.min(1,wet+(raining?dt/18:-dt/60)))
  cover=Math.max(0,Math.min(1,cover+(snowing?dt/45:-dt/30)))
  puddleMat.opacity=puddleMat.envMap?wet*.75:0;for(const p of puddles)p.visible=wet>.01
  snowPlane.visible=cover>.01;if(snowMat.userData.s)snowMat.userData.s.uniforms.cover.value=cover*.95
  rings.visible=raining&&!garden;ringMat.uniforms.time.value=time;ringMat.uniforms.amount.value=weather===4?1:.75
  // şimşek
  if(weather===4&&!garden){nextBolt-=dt;if(nextBolt<=0){nextBolt=5+rnd()*11;const d=makeBolt();flash=1;flicker=.35;thunder(d)}}
  if(flash>0){flicker-=dt;flash=Math.max(0,flash-dt*2.4);const f=flicker>0?(Math.sin(time*90)>0?1:.25):flash;bolt.intensity=f*flash*(mode===2?6:3.5);boltMat.opacity=flicker>0?f:0}else{bolt.intensity=0;boltMat.opacity=0}
  // nefes buharı
  if((snowing||mode===2)&&!garden&&outside&&breathFrom){breathT-=dt;if(breathT<=0){breathT=2.2+rnd()*.8;for(let i=0;i<26;i++)chaos.bits.emit(breathFrom.x,breathFrom.y,breathFrom.z,breathFrom.dx*.9+(rnd()-.5)*.2,.05+rnd()*.1,breathFrom.dz*.9+(rnd()-.5)*.2,{color:'#eef4ff',s:.09+rnd()*.05,life:1.3+rnd()*.5,g:-.25,d:2.2,fade:1.6})}}
  return {flash:flash*(flicker>0?1:.4)}
 }
 return {update,setEnv(t){if(puddleMat.envMap!==t){puddleMat.envMap=t;puddleMat.needsUpdate=true}}}
}

