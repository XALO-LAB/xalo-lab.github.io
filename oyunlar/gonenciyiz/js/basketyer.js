import * as T from './three.js'
// ═══════════════ v52 basket sahasının zemini kuralı söyler ═══════════════
// zemin: boyalı saha resmi (üst kenar pota tarafı). Top çıkarılacakken üç sayı çizgisi takım renginde yanıp söner, dışarı basınca bir ışık koşar.
// Şut havadayken atılan noktada 2 ya da 3 yazar: girerse sayıya uçar, kaçarsa silinir. Süre 5 sn altındayken panyanın kenarı yanıp söner.
const {sin,cos,min,max,PI:pi,floor}=Math
export function makeBasketYer(root,rim,L3,y){
 new T.TextureLoader().load('assets/saha/basket-zemin.webp',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(12.8,10.5).rotateX(-pi/2),new T.MeshStandardMaterial({map:t,roughness:.92,polygonOffset:true,polygonOffsetFactor:-1}));m.position.set(1028,y+.004,990.15);m.receiveShadow=true;root.add(m)})
 // yay: potadan bakınca 0..1 boyunca u
 const N=96,p=[],u=[],ix=[];for(let i=0;i<=N;i++){const a=i/N*pi;for(const r of [L3-.07,L3+.07]){p.push(cos(a)*r,0,sin(a)*r);u.push(i/N,0)}if(i<N){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix)
 const U={c:{value:new T.Color('#fff')},k:{value:0},kos:{value:-1}},yay=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,vertexShader:'varying float q;void main(){q=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float k,kos;varying float q;void main(){float d=abs(q-.5)*2.,h=kos<0.?0.:exp(-pow((d-kos)*7.,2.));gl_FragColor=vec4(mix(c,vec3(1.),h),max(k,h));}'}))
 yay.position.set(rim.x,y+.012,rim.z);yay.visible=false;yay.frustumCulled=false;root.add(yay)
 const yaz=n=>{const c=document.createElement('canvas');c.width=c.height=192;const q=c.getContext('2d');q.font='900 150px Outfit, Arial Black';q.textAlign='center';q.textBaseline='middle';q.lineWidth=16;q.lineJoin='round';q.strokeStyle='#0b0b0d';q.strokeText(n,96,102);q.fillStyle=n==='3'?'#d4ff1e':'#ffb02e';q.fillText(n,96,102);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
 const tx={},yer=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false}));yer.visible=false;yer.renderOrder=5;root.add(yer);let S=null
 return {
  // {need, renk} her karede
  kare(dt,need,renk){
   if(need){U.c.value.set(renk);U.kos.value=-1;U.k.value=.55+.45*sin(performance.now()/1000*pi*2);this.vardi=1;yay.visible=true}
   else if(this.vardi){this.vardi=0;U.k.value=0;U.kos.value=0}
   else if(U.kos.value>=0){U.kos.value+=dt*1.9;if(U.kos.value>1.25){U.kos.value=-1;yay.visible=false}}
   if(S){S.t+=dt;const m=yer.material;if(S.bit==null){const k=min(1,S.t/.18);yer.scale.setScalar(.9*(k<1?.6+k*.55:1));m.opacity=.95;if(S.t>5)S=null}
    else{S.bit+=dt;if(S.ok){const k=min(1,S.bit/.45),e=k*k*(3-2*k);yer.position.lerpVectors(S.p,S.h,e);yer.position.y+=sin(k*pi)*.8;yer.quaternion.slerpQuaternions(S.q,S.cam.quaternion,min(1,k*2));m.opacity=k<.8?1:(1-k)*5;if(k>=1)S=null}else{m.opacity=max(0,.95-S.bit*3);if(m.opacity<=0)S=null}}
    if(!S)yer.visible=false}},
  // atış: ayak noktası ve kaç sayı
  at(x,z,n){const k=String(n);yer.material.map=tx[k]||=yaz(k);yer.material.needsUpdate=true;yer.rotation.set(-pi/2,0,0);yer.position.set(x,y+.03,z);yer.visible=true;S={t:0,bit:null,p:yer.position.clone(),q:yer.quaternion.clone()}},
  sonuc(ok,cam){if(!S||S.bit!=null)return;S.ok=ok;S.bit=0;S.cam=cam;S.h=new T.Vector3(rim.x,rim.y+.75,rim.z)},
  get atista(){return !!S&&S.bit==null},
  gizle(){yay.visible=yer.visible=false;S=null;U.kos.value=-1;this.vardi=0}
 }}
