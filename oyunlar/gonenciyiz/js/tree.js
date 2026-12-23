
import * as T from './three.js'
import {assetURL} from './assets.js'
// ═══════════════ v15 yılbaşı ağacı ═══════════════
// Dallar Poly Haven "fir sapling" (CC0) modelinden alınmış kartlar; süs, ışık, sim, yıldız ve hediyeler örneklenmiş geometri.
const {sin,cos,PI:pi,sqrt,max,min,abs}=Math
export function makeTree(parent,x,z,H=2.42){
 const g=new T.Group();g.position.set(x,0,z);parent.add(g);let seed=34;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 const std=o=>new T.MeshStandardMaterial(o),D=new T.Object3D(),C=new T.Color(),y0=.42,yT=H-.12,R=.80,rad=y=>R*Math.pow(max(0,1-(y-y0)/(yT-y0+.04)),.86)+.03
 // gövde ve saksı
 const trunk=new T.Mesh(new T.CylinderGeometry(.012,.045,H-.2,10),std({color:'#4a3524',roughness:.95}));trunk.position.y=(H-.2)/2+.1
 const potM=new T.Mesh(new T.LatheGeometry([[0,0],[.17,0],[.19,.02],[.235,.27],[.25,.28],[.25,.31],[.225,.31],[.215,.27],[0,.27]].map(p=>new T.Vector2(...p)),40),std({color:'#8e1b22',roughness:.35,metalness:.1})),band=new T.Mesh(new T.TorusGeometry(.222,.011,8,48),std({color:'#e2b64a',metalness:1,roughness:.22}));band.rotation.x=pi/2;band.position.y=.2;g.add(trunk,potM,band)
 // dallar
 const tex=new T.TextureLoader().load(assetURL('ui/fir.webp'));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const geo=new T.PlaneGeometry(1,1,2,3);geo.translate(0,.5,0);{const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-.16*p.getY(i)**2+.09*abs(p.getX(i)*2)**2);geo.computeVertexNormals()}
 const mat=new T.MeshStandardMaterial({map:tex,alphaTest:.42,side:T.DoubleSide,roughness:.82});mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv.x=vMapUv.x*.5+.5*step(.5,fract(instanceMatrix[3].y*37.7));').replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(0.,.35,1.)+normal*.35);')}
 const L=[];const rows=17;for(let i=0;i<rows;i++){const k=i/(rows-1),y=y0+(yT-y0-.06)*Math.pow(k,.92),r=rad(y),n=Math.round(15-9*k);for(let j=0;j<n;j++)L.push([y+(rnd()-.5)*.05,(j+rnd()*.6)/n*pi*2+i*1.3,r*(.86+rnd()*.24),k])}
 const inst=new T.InstancedMesh(geo,mat,L.length*2);let n=0
 for(const [y,a,r,k] of L)for(const roll of [0,1]){D.position.set(cos(a)*.015,y,sin(a)*.015);D.rotation.order='YXZ';D.rotation.set(pi/2+.1+.34*(1-k)-k*.55,-a+pi/2,0);D.rotateY(roll?1.25:(rnd()-.5)*.5);const w=.44*(.5+.5*(1-k))+.06;D.scale.set(w*(roll?.8:1),r*1.08,r);D.updateMatrix();inst.setMatrixAt(n,D.matrix);inst.setColorAt(n++,C.setHSL(.33+rnd()*.03,.3,.62+rnd()*.3))}
 inst.castShadow=inst.receiveShadow=true;inst.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.42});inst.frustumCulled=false;g.add(inst)
 // toplar
 const cols=['#d11f2e','#e2b64a','#e9e9ee','#1f7a4a','#2f5fd0'],balls=new T.InstancedMesh(new T.SphereGeometry(1,20,14),new T.MeshPhysicalMaterial({metalness:.9,roughness:.12,clearcoat:1,clearcoatRoughness:.05}),64),caps=new T.InstancedMesh(new T.CylinderGeometry(.35,.35,.5,8),std({color:'#e2b64a',metalness:1,roughness:.3}),64)
 for(let i=0;i<64;i++){const k=Math.pow((i+.5)/64,1.25),y=y0+.06+(yT-y0-.25)*k,a=i*2.39996,r=rad(y)*.94,s=.036-.012*k+(i%5===0?.008:0);D.rotation.set(0,0,0);D.position.set(cos(a)*r,y-.05,sin(a)*r);D.scale.setScalar(s);D.updateMatrix();balls.setMatrixAt(i,D.matrix);balls.setColorAt(i,C.set(cols[i*7%5]));D.position.y+=s*1.08;D.scale.setScalar(s*.5);D.updateMatrix();caps.setMatrixAt(i,D.matrix)}
 balls.castShadow=true;g.add(balls,caps)
 // sim zinciri: sarmal, kısa parıltılı teller
 const TN=760,tin=new T.InstancedMesh(new T.BoxGeometry(1,.05,.012),std({color:'#f2cf6a',metalness:1,roughness:.18}),TN);for(let i=0;i<TN;i++){const k=i/TN,y=yT-.12-(yT-y0-.16)*k,a=k*pi*2*5.6,r=rad(y)*1.0+.012;D.position.set(cos(a)*r,y-.03*sin(k*pi*2*5.6*4)-.02,sin(a)*r);D.rotation.set(rnd()*6,rnd()*6,rnd()*6);D.scale.setScalar(.055+rnd()*.03);D.updateMatrix();tin.setMatrixAt(i,D.matrix)}g.add(tin)
 // ışıklar
 const LN=150,LC=['#ffd48a','#ff5a4a','#7dff9a','#7ab8ff','#ffb0e8'],lamps=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({toneMapped:false}),LN),lp=[],hp=new Float32Array(LN*3),hc=new Float32Array(LN*3)
 for(let i=0;i<LN;i++){const k=(i+.5)/LN,y=yT-.05-(yT-y0-.1)*k,a=k*pi*2*8.3,r=rad(y)*.99+.015;D.position.set(cos(a)*r,y,sin(a)*r);D.rotation.set(0,0,0);D.scale.set(.0085,.013,.0085);D.updateMatrix();lamps.setMatrixAt(i,D.matrix);lamps.setColorAt(i,C.set(LC[i%5]));lp.push([i%5,rnd()*6,.6+rnd()*1.4]);hp.set([D.position.x,D.position.y,D.position.z],i*3)}
 g.add(lamps);const dot=document.createElement('canvas');dot.width=dot.height=64;{const c=dot.getContext('2d'),q=c.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.18,'rgba(255,255,255,.55)');q.addColorStop(.5,'rgba(255,255,255,.12)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,64,64)}
 const hg=new T.BufferGeometry();hg.setAttribute('position',new T.BufferAttribute(hp,3));hg.setAttribute('color',new T.BufferAttribute(hc,3));const dt=new T.CanvasTexture(dot),halo=new T.Points(hg,new T.PointsMaterial({size:.15,map:dt,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));g.add(halo)
 // yıldız
 const sh=new T.Shape();for(let i=0;i<10;i++){const a=i/10*pi*2+pi/2,r=i%2?.052:.125;i?sh.lineTo(cos(a)*r,sin(a)*r):sh.moveTo(cos(a)*r,sin(a)*r)}const sg=new T.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:true,bevelSize:.012,bevelThickness:.022,bevelSegments:2});sg.translate(0,0,-.006);const star=new T.Mesh(sg,std({color:'#ffd35a',metalness:1,roughness:.16,emissive:'#ffb52e',emissiveIntensity:.7}));star.position.y=H+.06;const sglow=new T.Sprite(new T.SpriteMaterial({map:dt,color:'#ffd27a',transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending}));sglow.scale.setScalar(.8);sglow.position.copy(star.position);g.add(star,sglow)
 // hediyeler
 const gift=(gx,gz,w,h,d,rot,c1,c2)=>{const q=new T.Group();q.position.set(gx,0,gz);q.rotation.y=rot;const m1=std({color:c1,roughness:.35}),m2=std({color:c2,roughness:.25,metalness:.55}),b=(a,e,f,m,yy=e/2)=>{const o=new T.Mesh(new T.BoxGeometry(a,e,f),m);o.position.y=yy;o.castShadow=o.receiveShadow=true;q.add(o);return o};b(w,h,d,m1);b(w+.012,.035,d+.012,m1,h-.012);b(w*.13,h+.012,d+.018,m2);b(w+.018,h+.012,d*.13,m2);for(const s of [-1,1]){const t=new T.Mesh(new T.TorusGeometry(.036,.011,8,18),m2);t.position.set(s*.034,h+.026,0);t.rotation.set(pi/2.6,0,s*.5);t.scale.y=.72;q.add(t)}const k=new T.Mesh(new T.SphereGeometry(.016,10,8),m2);k.position.y=h+.02;q.add(k);g.add(q)}
 gift(-.43,.12,.28,.2,.24,.35,'#b3202a','#e8c25a');gift(-.36,-.33,.2,.26,.2,-.3,'#1f4a3a','#e9e6dc');gift(-.62,-.12,.17,.12,.22,.9,'#e9e6dc','#b3202a');gift(-.2,.47,.24,.15,.18,-.6,'#24406b','#e8c25a')
 const light=new T.PointLight('#ffc27a',2.6,3.6);light.position.set(-.55,1.2,0);g.add(light)
 const base=LC.map(c=>new T.Color(c))
 let t=0;return {g,update(d,night){t+=d;const nb=night?1:.72
  for(let i=0;i<LN;i++){const [c,p,s]=lp[i],w=.5+.5*sin(t*s*2.2+p),k=(.32+.68*w*w*w*(.5+.5*sin(t*.8+i*.09)))*nb;C.copy(base[c]);lamps.setColorAt(i,C.clone().multiplyScalar(.7+k*2.6));hc[i*3]=C.r*k;hc[i*3+1]=C.g*k;hc[i*3+2]=C.b*k}
  lamps.instanceColor.needsUpdate=true;hg.attributes.color.needsUpdate=true;star.rotation.y=t*.5;sglow.material.opacity=.42+.16*sin(t*2.1);light.intensity=2.3+.35*sin(t*1.7)+.2*sin(t*4.1)}}
}

