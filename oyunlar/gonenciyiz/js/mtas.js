import {loadModel,assetURL} from './assets.js'
// Masa taşları: satranç takımı, gemiler, fişler. Her dosya ilk istendiği masada iner; inene kadar eski sade parçalar oynar.
// Geometri ve malzeme ortaktır (`userData.ortak`): masa parçayı silerken bunlara dokunmaz.
const DOLU=new Map(),SOZ=new Map()
const MALZ={satranc_h:{roughness:.40,envMapIntensity:.62},satranc_siyah_h:{roughness:.24,envMapIntensity:2.3},satranc_tahta_h:{roughness:.42,envMapIntensity:.6},gemiler:{roughness:.55,envMapIntensity:.9},fisler:{roughness:.45,envMapIntensity:.7}}
const indir=ad=>{if(!SOZ.has(ad))SOZ.set(ad,loadModel('masa/'+ad).then(g=>{if(!g){SOZ.delete(ad);return false}const K={};g.scene.traverse(m=>{if(!m.isMesh)return;Object.assign(m.material,MALZ[ad],{metalness:0});if(ad==='satranc_siyah_h'){m.material.color.setRGB(4.2,3.5,3);// kenar ışığı: siyah taşın biçimi kendi tarafından bakınca da okunur
 m.material.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace('#include <opaque_fragment>','float kn=1.-saturate(dot(normal,normalize(vViewPosition)));outgoingLight+=vec3(.50,.37,.27)*(kn*kn*.75+max(0.,normal.y)*.10);\n#include <opaque_fragment>')};m.material.customProgramCacheKey=()=>'siyahtas'}if(ad==='satranc_h')m.material.color.setRGB(1.12,1.08,1.0);if(m.material.map)m.material.map.anisotropy=8;m.material.userData.ortak=m.geometry.userData.ortak=true;m.castShadow=m.receiveShadow=true;K[m.name]=m});DOLU.set(ad,K);return true}));return SOZ.get(ad)}
export const tasYukle=(...L)=>Promise.all(L.map(indir)).then(r=>r.some(Boolean))
// hazırsa yeni bir kopya verir, değilse null
export const tas=(dosya,ad)=>{const m=DOLU.get(dosya)?.[ad];if(!m)return null;const k=m.clone();k.position.set(0,0,0);return k}
// altı fişin rengi modelde hazır; 5'lik beyaz ve 1'lik turuncu, sarı fişten boyanır
const FIS={1000:'sari',500:'mor',100:'siyah',50:'mavi',25:'yesil',10:'kirmizi',5:'sari',1:'sari'},boyali=new Map()
export const fis=n=>{const m=tas('fisler','fis_'+FIS[n]);if(!m||n!==5&&n!==1)return m;let q=boyali.get(n);if(!q){q=m.material.clone();q.userData={ortak:true};if(n===1)q.color.setRGB(1.15,.62,.5);else{q.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=vec3(min(1.,dot(diffuseColor.rgb,vec3(.6,.55,.1))*1.5))*vec3(.96,.98,1.);')};q.customProgramCacheKey=()=>'beyazfis'}boyali.set(n,q)}m.material=q;return m}
export const resimAl=yol=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=assetURL(yol)})
