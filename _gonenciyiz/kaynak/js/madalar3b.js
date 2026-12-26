import * as T from './three.js'
import {loadModel,assetURL} from './assets.js'
import {BOY,H,V,E} from './adalar.js'
// ═══════════════ v43 Adalar'ın 3B tahtası ═══════════════
// 19 ayrı bölge maketi, deniz, kumsal, tepsi, tekneler. Altıgen yarıçapı 1 birim, oyunda BOY kadar.
// Bölgelerin gölgesi dokularında pişmiş: gölge düşürmezler. Modeller inmeden oyun eski sade parçalarla oynanır.
const {sin,cos,abs,PI:pi,max,min}=Math,AD=['orman','kil','otlak','tarla','tas','corak'],SAY=[4,3,4,4,3,1]
export const TY=.0146                       // tepsinin tabanı masaya değsin diye tahtanın yüksekliği
export const yuk=u=>TY+u*BOY
const D=n=>'masa/adalar/'+n,ortak=o=>{o.traverse(m=>{if(m.isMesh){m.geometry.userData.ortak=true;for(const q of [m.material].flat())q.userData.ortak=true}});return o}
const doku=async(n,o={})=>{const t=await new T.TextureLoader().loadAsync(assetURL(D(n)));t.colorSpace=o.duz?T.NoColorSpace:T.SRGBColorSpace;t.anisotropy=8;t.flipY=o.flip??true;return t}
const resim=n=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=assetURL(D(n))})
const sade={value:0},M={hazir:false,resim:{},ikon:[],ikonUrl:[],sade}
let P=null,B={},cevre=null,deniz=null,dU=null,yelken=[],soz=null
const boyali=new Map()
export const A3=M
// bölgenin tek malzemesi: üretince kendi türünce kıpırdar (uSal 1→0), sade görünümde solar
function bolgeM(m,t){m=m.clone();m.roughness=.82;m.envMapIntensity=1.15;if(m.map)m.map.anisotropy=8;const u=m.userData.u={uSal:{value:0},uT:{value:0},uTur:{value:t},uSade:sade,uKaran:{value:0}}
 m.onBeforeCompile=e=>{Object.assign(e.uniforms,u)
  e.vertexShader=e.vertexShader.replace('#include <common>','#include <common>\nuniform float uSal,uT,uTur;').replace('#include <begin_vertex>',`vec3 transformed=position;if(uSal>.001){float yk=max(0.,position.y-.05);
   if(uTur<.5)transformed.x+=yk*uSal*.5*sin(uT*17.+position.x*3.);
   else if(uTur>1.5&&uTur<2.5)transformed.y+=smoothstep(.02,.06,position.y)*uSal*.13*abs(sin(uT*9.+floor(position.x*3.)*1.7+floor(position.z*3.)));
   else if(uTur>2.5&&uTur<3.5)transformed.x+=yk*uSal*.9*sin(position.x*5.-uT*13.);}`)
  e.fragmentShader=e.fragmentShader.replace('#include <common>','#include <common>\nuniform float uSal,uT,uTur,uSade,uKaran;').replace('#include <map_fragment>',`#include <map_fragment>
   float gri=dot(diffuseColor.rgb,vec3(.3,.55,.15));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gri*.5+.24)*vec3(1.04,1.,.9),uSade*.62);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.62,.36,.36),uKaran);if(uTur>3.5)diffuseColor.rgb+=uSal*.35*max(0.,sin(uT*11.));`)}
 return m}
export function yukle(){return soz||(soz=(async()=>{
 const bol=[];AD.forEach((a,t)=>{for(let i=1;i<=SAY[t];i++)bol.push([t,i,loadModel(D(a+'_'+i))])})
 const [p,c,dn,nn,ky,...ye]=await Promise.all([loadModel(D('parcalar')),loadModel(D('cevre')),doku('deniz.webp'),doku('dalga-normal.webp',{duz:1}),doku('kiyi-uzaklik.png',{duz:1}),...[0,1,2,3,4,5].map(i=>doku('yelken_'+i+'.webp',{flip:false}).catch(()=>null))])
 if(!p||!c)throw Error('Adalar modelleri inmedi')
 for(const [t,i,s] of bol){const g=await s;if(!g)throw Error('bölge '+AD[t]+i);g.scene.traverse(m=>{if(m.isMesh){m.material=bolgeM(m.material,t);m.receiveShadow=true;m.castShadow=false}});B[t+','+i]=ortak(g.scene)}
 P=p.scene;P.updateMatrixWorld(true);P.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material.roughness=.8;m.material.envMapIntensity=.75;if(m.material.map)m.material.map.anisotropy=8}});ortak(P);yelken=ye
 cevre=c.scene;cevre.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=false;m.material.envMapIntensity=.75;if(/cerceve/.test(m.name)){m.material.roughness=.35;m.material.envMapIntensity=1.1}}});ortak(cevre)
 // deniz: ince dalga, kıyıya yürüyen köpük
 nn.wrapS=nn.wrapT=T.RepeatWrapping;nn.repeat.set(3,3);const g=new T.CircleGeometry(5.55,96).rotateX(-pi/2),u=g.attributes.uv,q=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,q.getX(i)/11.2+.5,.5-q.getZ(i)/11.2)
 dU={uT:{value:0},uK:{value:ky}};const dm=new T.MeshStandardMaterial({map:dn,normalMap:nn,normalScale:new T.Vector2(.22,.22),roughness:.34,envMapIntensity:.55});dm.onBeforeCompile=e=>{Object.assign(e.uniforms,dU);e.fragmentShader=e.fragmentShader.replace('#include <common>','#include <common>\nuniform float uT;uniform sampler2D uK;').replace('#include <map_fragment>',`#include <map_fragment>
  float kd=texture2D(uK,vMapUv).r*2.55;float kf=kd*7.-uT*.9+sin(vMapUv.x*46.+uT*.3)*.7+sin(vMapUv.y*53.)*.7;float kk=smoothstep(.80,1.,sin(kf))*smoothstep(.85,.12,kd)*step(.02,kd);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.98,1.),kk*.5);`)}
 deniz=new T.Mesh(g,dm);deniz.position.y=-.095;deniz.receiveShadow=true;ortak(deniz)
 const R=await Promise.all([...[0,1,2,3,4].map(i=>'mal_'+i),...['bekci','yolisi','bereket','tekel','p0','p1','p2','p3','p4'].map(k=>'gel_'+k)].map(async n=>[n,await resim(n+'.webp')]));for(const [n,i] of R)if(i)M.resim[n]=i
 M.ikon=await Promise.all([0,1,2,3,4].map(i=>doku('ikon_'+i+'.webp')));for(const t of M.ikon)t.userData={ortak:true};M.ikonUrl=[0,1,2,3,4].map(i=>assetURL(D('ikon_'+i+'.webp')))
 M.hazir=true;return true})().catch(e=>{console.warn('Adalar 3B',e);return false}))}
const al=ad=>{const o=P.getObjectByName(ad).clone();o.position.set(0,0,0);return o}
// oyuncu rengi: renk başına tek malzeme. Vurgu (ada gelince) bu malzemeden yapılır
const boya=(ad,c)=>{let m=boyali.get(c);if(!m){m=P.getObjectByName('ev_boya').material.clone();m.color.set(c);m.roughness=.5;m.userData={ortak:true,renk:new T.Color(c)};boyali.set(c,m)}const o=al(ad+'_boya');o.material=m;return o}
export function vurgu(c){for(const [k,m] of boyali){const b=!c||k===c;m.color.copy(m.userData.renk).multiplyScalar(b?1:.35);m.emissive.copy(m.userData.renk).multiplyScalar(c&&b?.45:0)}}
const duzG=Object.assign(new T.CylinderGeometry(.98,.98,.1,6).translate(0,-.03,0),{userData:{ortak:true}}),duzM=['#3f6b34','#b0603a','#7fb552','#d3ae46','#8b8f96','#dcc79a'].map(c=>new T.MeshStandardMaterial({color:c,roughness:.9}))
export const zarModeli=()=>{if(!P)return null;const z=al('zar');z.scale.setScalar(.034);return z}
export function parca(p){
 const G=new T.Group(),i=new T.Group();i.scale.setScalar(BOY);G.add(i)
 if(p.t==='deniz'){const f=al('fener');f.position.set(-4.35,-.05,-2.6);f.scale.setScalar(1.35);i.add(cevre,deniz,f);return G}
 if(p.t==='hex'){const y=new T.Mesh(duzG,duzM[+p.k[0]]);y.visible=false;y.receiveShadow=true;i.add(B[p.k].clone(),y);G.userData.kaba=i.children;return G}
 if(p.t==='pul'){i.scale.setScalar(BOY*1.05);i.add(al('pul_'+p.k));return G}
 if(p.t==='yol'||p.t==='ev'||p.t==='konak'){i.scale.setScalar(BOY*1.12);if(p.t==='yol')i.scale.x=BOY;i.add(al(p.t),boya(p.t,p.color));return G}
 if(p.t==='tahta'){i.scale.setScalar(BOY*.95);i.add(al('iskele'));return G}
 if(p.t==='iskele'){i.scale.setScalar(BOY*1.2);const t=+p.k,y=al('yelken');y.material=new T.MeshStandardMaterial({map:yelken[t],color:yelken[t]?'#ffffff':'#fff8e8',side:T.DoubleSide,roughness:.8,envMapIntensity:.9});y.material.userData.ortak=true;y.castShadow=true;i.add(al('tekne'),y);G.userData.salla=i;return G}
 if(p.t==='marti'){i.scale.setScalar(BOY*1.2);const dur=al('marti'),uc=new T.Group(),so=al('kanat_sol'),sa=al('kanat_sag');uc.add(al('marti_uc'));for(const [k,s] of [[so,1],[sa,-1]]){const q=P.getObjectByName(k.name).position;k.position.copy(q);uc.add(k)}uc.visible=false;i.add(dur,uc);G.userData.marti={i,dur,uc,so,sa,t:6,b:0};return G}
 if(p.t==='isik'){const m=new T.Mesh(new T.RingGeometry(.86,1,6,1,pi/6).rotateX(-pi/2),new T.MeshBasicMaterial({color:p.color,transparent:true,opacity:.95,toneMapped:false,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=3;i.add(m);G.userData.nabiz=p.k==='marti'?0:1;G.userData.m=m;return G}
 return null}
// her karede: tekne sallanır, martı arada başını çevirir, bölge kıpırtısı söner
export function kare(dt,live,acik,uzak){if(!M.hazir)return;
 // 8 metreden sonra bölge yerine düz altıgen: 340 bin üçgen boşa çizilmez
 for(const q of live.values()){const c=q.o.userData.kaba;if(c&&c[1].visible!==uzak){c[0].visible=!uzak;c[1].visible=uzak}else if(/^(pul|tahta|marti)\|/.test(q.key))q.o.visible=!uzak}if(uzak)return;const t=performance.now()/1000;if(dU&&acik){dU.uT.value=t%1000;deniz.material.normalMap.offset.set(t*.006%1,t*.004%1)}
 for(const m of Object.values(B)){const u=m.children[0]?.material?.userData.u||m.material?.userData.u;if(u&&u.uSal.value>0){u.uT.value+=dt;u.uSal.value=max(0,u.uSal.value-dt*1.25)}}
 let k=0;for(const [id,q] of live){const d=q.o.userData;if(d.salla&&acik){d.salla.rotation.z=sin(t*2.1+k*1.7)*.035;d.salla.rotation.x=sin(t*1.7+k)*.02;d.salla.position.y=sin(t*2.1+k*1.7)*.0008;k++}
  else if(d.marti){const s=d.marti,o=q.o.position,uz=Math.hypot(o.x-q.T.x,o.z-q.T.z);s.uz=uz>.012;s.dur.visible=!s.uz;s.uc.visible=s.uz;if(s.uz){const a=sin(t*25)*.6;s.so.rotation.x=a;s.sa.rotation.x=-a;s.i.rotation.set(0,-Math.atan2(q.T.z-o.z,q.T.x-o.x)-q.r,0)}else{s.t-=dt;if(s.t<0){s.t=6+Math.random()*4;s.b=1}s.b=max(0,s.b-dt/.6);s.i.rotation.set(0,sin(s.b*pi*2)*.14-.45,sin(s.b*pi)*.06)}}
  else if(d.m&&d.nabiz){d.y=(d.y||0)+dt;d.m.material.opacity=d.y<.6?.35+.6*abs(sin(d.y/.6*pi*2)):.9}}}
export const kipirda=(k,g=1)=>{const o=B[k],u=o?.children[0]?.material?.userData.u||o?.material?.userData.u;if(u){u.uSal.value=g;u.uT.value=0}}
export const karart=(k,v)=>{const o=B[k],u=o?.children[0]?.material?.userData.u||o?.material?.userData.u;if(u)u.uKaran.value=v}
