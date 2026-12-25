
import * as T from './three.js'
import {ADIM} from './ustu.js'
// ═══════════════ v19 bölgeler: mağara, zindan, maden ve öteki kapalı yerler ═══════════════
// Bölge ormandan çok uzakta (yerel z ≥ 2000) durur; kapıdan girince oyuncu oraya geçer. Dünya sorguları (zemin, duvar, tavan…) burada bölgeye yönlendirilir.
// Bölge: {id,name,root,wx,wz, y,ok,solid,collide,ceil,surface,name(x,z), lamps:[{x,y,z,r,i,c}], amb:{sky,ground,i,fog,den}, update, cast, melee, cand, mini}
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,floor}=Math
export function zones(ctx,{W,F,H,B,O}){
 const {bank,notify}=ctx,list=[],hud=document.createElement('div'),map=document.createElement('canvas');hud.id='zoneHud';hud.innerHTML='<b></b><span></span>';map.id='zoneMap';map.width=map.height=360;document.body.append(hud,map)
 const mx=map.getContext('2d'),api={list,add(z){z.idx=list.length;z.wx=O.x;z.wz=O.z+2000+z.idx*900;z.root.position.set(z.wx,0,z.wz);z.root.visible=false;B.parent.add(z.root);list.push(z);return z},
  async enter(z,x,zz,yaw){if(W.busyZ)return;W.busyZ=true;api.hush=0;bank.play('rpg_doorOpen',{vol:.5,rate:.6});const P=ctx.P();const back={x:P.x,z:P.z,yaw:ctx.yaw()+pi};ctx.fade(z.title||z.name,async()=>{const old=W.zone;if(old&&old!==z){old.root.visible=false;old.leave?.()}if(!old){api.back=back;hide(true)}W.zone=z;z.root.visible=true;z.enter?.();const s=typeof x==='function'?x():[x,zz,yaw];ctx.warp(z.wx+s[0],z.wz+s[1],s[2]);H.feet.y=P.y;lampT=0;for(const l of W.lights)l.intensity=0;document.body.classList.add('zone');W.busyZ=false})},
  exit(){if(!W.zone||W.busyZ)return;W.busyZ=true;api.hush=0;const b=api.back;ctx.fade('Gönen',()=>{leave();if(b)ctx.warp(b.x,b.z,b.yaw);W.busyZ=false})},
  leave(){leave()},get cur(){return W.zone}}
 function leave(){const z=W.zone;if(!z)return;W.zone=null;z.root.visible=false;hud.classList.remove('on');map.classList.remove('on');z.leave?.();hide(false);document.body.classList.remove('zone');for(const p of W.lights){const l=p.userData;p.position.set(l.x,l.y,l.z);p.distance=l.r*1.5;p.color.set(0xffc98a);p.intensity=0}ctx.relight?.()}
 // dışarıdaki büyük çizimler (arazi, çim, ağaç) içerideyken kapanır
 let hidden=[];function hide(on){if(on){hidden=B.children.filter(o=>!o.isLight&&o.visible&&(o.isMesh||o.isPoints)&&!o.frustumCulled);for(const o of hidden)o.visible=false}else{for(const o of hidden)o.visible=true;hidden=[]}}
 // ── sorgu yönlendirme
 const inZ=z=>z-O.z>1500&&W.zone,wrap=(n,zi,f)=>{const o=W[n];W[n]=(...a)=>{const z=inZ(a[zi]);return z?f(z,...a):o(...a)}},lx=(z,x)=>x-z.wx,lz=(z,v)=>v-z.wz
 wrap('y',1,(z,x,v,y)=>z.y(lx(z,x),lz(z,v),y));wrap('ok',1,(z,x,v,py=0,me)=>z.ok(lx(z,x),lz(z,v),py,me));wrap('top',1,(z,x,v,py)=>z.top?z.top(lx(z,x),lz(z,v),py):-1e3);wrap('water',1,(z,x,v)=>z.water?.(lx(z,x),lz(z,v))||null);wrap('ceil',1,(z,x,v)=>z.ceil(lx(z,x),lz(z,v)))
 wrap('indoor',1,()=>true);wrap('roofed',1,()=>true);wrap('canopy',1,()=>0);wrap('surface',1,(z,x,v)=>z.surface?.(lx(z,x),lz(z,v))||'footstep_concrete');wrap('place',1,(z,x,v)=>z.place?.(lx(z,x),lz(z,v))||z.name)
 wrap('solidAt',2,(z,x,y,v,p=0)=>z.solid(lx(z,x),y,lz(z,v),p));wrap('camHit',2,(z,x,y,v,p=0)=>z.solid(lx(z,x),y,lz(z,v),p,true));wrap('collide',2,(z,x,y,v,r)=>z.collide(lx(z,x),y,lz(z,v),r))
 const c0=W.candidates;W.candidates=P=>{const z=inZ(P.z);if(!z)return c0(P);const o=[];z.cand?.(o,lx(z,P.x),lz(z,P.z),P);for(const q of o)if(Array.isArray(q.at))q.at=[q.at[0],q.at[1],q.at[2]+z.wz-O.z];return o}
 const wd=W.wild,wc=wd.cast,wm=wd.melee;wd.cast=(o,d,m)=>W.zone?W.zone.cast?.(o,d,m)||null:wc(o,d,m);wd.melee=(P,yaw,r,n)=>W.zone?!!W.zone.melee?.(P,yaw,r,n):wm(P,yaw,r,n)
 const L0=W.light,S0=W.sky,A0=W.sound;W.light=(sun,d,P)=>{L0(sun,d,P);if(W.zone)sun.intensity=0};W.sky=(scene,hemi,...a)=>W.zone?api.sky(scene,hemi):S0(scene,hemi,...a);W.sound=(k,o)=>{if(!W.zone)return A0(k,o);if(!api.hush){W.hush();api.hush=1}}
 // ── ışık: en yakın altı meşale, yer değiştirirken sönüp yeniden yanar
 let lampT=0,drip=3,fps=0;const V=new T.Vector3()
 function light(dt,P){const z=W.zone;lampT-=dt;if(lampT<=0){lampT=.25;const L=z.lamps.map(l=>({l,d:hypot(l.x-lx(z,P.x),l.z-lz(z,P.z))+abs((l.y??2)-P.y)*.3})).sort((a,b)=>a.d-b.d).slice(0,W.lights.length).map(q=>q.l);const free=[];for(const p of W.lights){if(!L.includes(p.zl))free.push(p);else L.splice(L.indexOf(p.zl),1)}for(const p of free)p.zn=L.shift()||null}
  const t=performance.now()*.001;for(const [i,p] of W.lights.entries()){if(p.zn!==undefined&&p.zn!==p.zl){p.intensity-=dt*70;if(p.intensity<=0){p.intensity=0;p.zl=p.zn;p.zn=undefined;if(p.zl){p.position.set(p.zl.x,p.zl.y??2,p.zl.z+z.wz-O.z);p.distance=p.zl.r||9;p.color.set(p.zl.c||0xff9a4a)}}}else if(p.zl){if(p.zl.move)p.position.set(p.zl.x,p.zl.y,p.zl.z+z.wz-O.z);const f=p.zl.steady?1:.86+.09*sin(t*11+i*3)+.05*sin(t*27+i*7);p.intensity+=((p.zl.i??14)*(p.zl.k??1)*f-p.intensity)*min(1,dt*7)}else p.intensity=0}}
 const FC=new T.Color()
 api.sky=(scene,hemi)=>{const a=W.zone.amb;hemi.color.set(a.sky);hemi.groundColor.set(a.ground);hemi.intensity=a.i;scene.fog.color.set(a.fog);scene.fog.density=a.den;W.fogColor=scene.fog.color}
 api.update=(dt,c)=>{const z=W.zone,P=c.P,on=c.page==='play'&&!ctx.photo?.();hud.classList.toggle('on',on);map.classList.toggle('on',on&&ctx.GS.map!==false);H.feet.y=P.y;light(dt,P);z.update?.(dt,{...c,x:lx(z,P.x),z:lz(z,P.z)});drip-=dt;if(drip<0){drip=2+rnd()*6;bank.play('plop',{vol:.05+rnd()*.07,rate:.55+rnd()*.35,pan:rnd()*1.6-.8})}
  const h=z.hud?.()||[z.name,''];if(hud.children[0].textContent!==h[0])hud.children[0].textContent=h[0];if(hud.children[1].innerHTML!==h[1])hud.children[1].innerHTML=h[1];fps-=dt;if(fps<0){fps=.1;mini(z,c)}}
 function mini(z,c){const g=mx,S=360,k=z.mapK||6;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,S,S);if(!z.mini)return;g.save();g.beginPath();g.arc(180,180,174,0,7);g.clip();g.fillStyle='#0b0a0cd8';g.fillRect(0,0,S,S);g.translate(180,190);g.rotate(c.yaw);g.scale(k,k);g.translate(-lx(z,c.P.x),-lz(z,c.P.z));z.mini(g,k);g.restore();g.save();g.translate(180,190);g.rotate(c.yaw-ctx.hero.rotation.y);g.beginPath();g.moveTo(0,-15);g.lineTo(11,13);g.lineTo(0,7);g.lineTo(-11,13);g.closePath();g.fillStyle='#d4ff1e';g.fill();g.lineWidth=3;g.strokeStyle='#0b0b0d';g.stroke();g.restore();g.lineWidth=5;g.strokeStyle='#f3ecd8';g.beginPath();g.arc(180,180,175,0,7);g.stroke()}
 let beat=0,bn=0;api.drum=(dt,ph=1)=>{beat-=dt;if(beat>0)return;bn=(bn+1)%8;beat=[0,.42,.36,.3][ph];const ac=ctx.getAC?.();if(!ac||ac.state!=='running')return;const v=.15*((window.gsettings||{}).music??1);if(!v)return;const hit=(f,g,d)=>{const o=ac.createOscillator(),q=ac.createGain(),t=ac.currentTime;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.35,t+d);q.gain.setValueAtTime(g,t);q.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(q).connect(ac.destination);o.start(t);o.stop(t+d+.02)};if([0,2,3,6].includes(bn))hit(96,v,.32);if(bn%4===2)hit(190,v*.4,.12)}
 return api
}
const genis=r=>r[1]-r[0]>.2&&r[3]-r[2]>.2
// dikdörtgen duvarlı bölge için ortak sorgular. rects: [x0,x1,z0,z1,alt,üst]
export function rectWorld(z,{rects,ceil=3.95,y=()=>0,bounds=()=>true}){
 const nrm={x:0,z:0,d:0,tag:'duvar'},grid=new Map(),G=4,key=(i,j)=>i*4096+j;let n=-1
 const index=()=>{grid.clear();for(const r of rects)for(let i=floor((r[0]-1)/G);i<=floor((r[1]+1)/G);i++)for(let j=floor((r[2]-1)/G);j<=floor((r[3]+1)/G);j++){const k=key(i+2048,j+2048);let L=grid.get(k);if(!L)grid.set(k,L=[]);L.push(r)}n=rects.length},at=(x,v)=>{if(n!==rects.length)index();return grid.get(key(floor(x/G)+2048,floor(v/G)+2048))||[]}
 z.reindex=()=>{n=-1};z.rects=rects;z.y=(x,v,py)=>y(x,v,py);z.ceil=(x,v)=>ceil
 z.free=(x,v,pad=.33,py=0,me)=>{if(!bounds(x,v))return false;for(const r of at(x,v))if(x>r[0]-pad&&x<r[1]+pad&&v>r[2]-pad&&v<r[3]+pad&&py<r[5]-(me&&genis(r)?ADIM:.02)&&py+1.6>r[4])return false;return true}
 z.top=(x,v,py)=>{const lim=py+ADIM;let h=-1e3;for(const r of at(x,v))if(r[5]<=lim&&r[5]>h&&genis(r)&&x>r[0]-.2&&x<r[1]+.2&&v>r[2]-.2&&v<r[3]+.2)h=r[5];return h}
 z.ok=(x,v,py=0,me)=>z.free(x,v,.33,py,me)&&y(x,v,py)<=py+.42&&!z.blocks?.(x,v,py)
 z.solid=(x,yy,v,p=0,cam)=>{if(yy>ceil-(cam?.12:0))return true;if(!bounds(x,v))return true;for(const r of at(x,v))if((!cam||r[5]>1.2)&&x>r[0]-p&&x<r[1]+p&&v>r[2]-p&&v<r[3]+p&&yy<r[5]&&yy>r[4])return true;return false}
 z.collide=(x,yy,v,R)=>{nrm.d=0;for(const q of at(x,v)){if(yy-R*.6>q[5]||yy+R<q[4])continue;const dx=max(q[0]-x,0,x-q[1]),dz=max(q[2]-v,0,v-q[3]);if(dx||dz){const d=hypot(dx,dz);if(d<R&&R-d>nrm.d){nrm.x=(x<q[0]?-dx:x>q[1]?dx:0)/d;nrm.z=(v<q[2]?-dz:v>q[3]?dz:0)/d;nrm.d=R-d}}else{const a=[x-q[0],q[1]-x,v-q[2],q[3]-v],m=min(...a),i=a.indexOf(m);if(m+R>nrm.d){nrm.x=i===0?-1:i===1?1:0;nrm.z=i===2?-1:i===3?1:0;nrm.d=m+R}}}return nrm.d>0?nrm:null}
 return z}
// meşale alevi: kameraya dönen, gürültüyle titreyen yaprak. pts: [x,y,z,boy]
export function flames(root,pts,time,color='#ff8a2a'){
 if(!pts.length)return null;const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,.5,1,0,-.5,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('aP',new T.InstancedBufferAttribute(new Float32Array(pts.flat()),4));g.instanceCount=pts.length
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:time,c:{value:new T.Color(color)}},vertexShader:'attribute vec4 aP;varying vec2 u;varying float s;void main(){u=position.xy+vec2(.5,0.);s=aP.x*3.1+aP.z;vec4 c=modelMatrix*vec4(aP.xyz,1.);vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));c.xyz+=r*position.x*aP.w*.62+vec3(0.,position.y*aP.w,0.);gl_Position=projectionMatrix*viewMatrix*c;}',fragmentShader:'varying vec2 u;varying float s;uniform float t;uniform vec3 c;float h(vec2 p){p=fract(p*vec2(.1031,.103));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec2 p=vec2(u.x*2.-1.,u.y);float q=n(vec2(p.x*2.4+s,p.y*3.-t*2.6))*.6+n(vec2(p.x*5.+s,p.y*7.-t*5.))*.4;p.x+=(q-.5)*.8*p.y;float w=mix(.62,.04,pow(p.y,.85)),a=smoothstep(w,w*.15,abs(p.x))*smoothstep(1.,.3,p.y+(1.-q)*.7)*smoothstep(0.,.08,p.y);gl_FragColor=vec4(mix(c*1.4,c*2.2+vec3(.5,.45,.25),smoothstep(.3,.95,a*(1.2-p.y)))*a,a);}'})
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;root.add(o);return o}

