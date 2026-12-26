import {loadModel,assetURL} from './assets.js'
// Masa taşları: satranç takımı, gemiler, fişler. Her dosya ilk istendiği masada iner; inene kadar eski sade parçalar oynar.
// Geometri ve malzeme ortaktır (`userData.ortak`): masa parçayı silerken bunlara dokunmaz.
const DOLU=new Map(),SOZ=new Map()
const MALZ={satranc_h:{roughness:.40,envMapIntensity:.62},satranc_siyah_h:{roughness:.26,envMapIntensity:1.9},satranc_tahta_h:{roughness:.42,envMapIntensity:.6},gemiler:{roughness:.55,envMapIntensity:.9},fisler:{roughness:.45,envMapIntensity:.7}}
const indir=ad=>{if(!SOZ.has(ad))SOZ.set(ad,loadModel('masa/'+ad).then(g=>{if(!g){SOZ.delete(ad);return false}const K={};g.scene.traverse(m=>{if(!m.isMesh)return;Object.assign(m.material,MALZ[ad],{metalness:0});if(ad==='satranc_siyah_h')m.material.color.setRGB(2.6,2.35,2.2);if(ad==='satranc_h')m.material.color.setRGB(1.12,1.08,1.0);if(m.material.map)m.material.map.anisotropy=8;m.material.userData.ortak=m.geometry.userData.ortak=true;m.castShadow=m.receiveShadow=true;K[m.name]=m});DOLU.set(ad,K);return true}));return SOZ.get(ad)}
export const tasYukle=(...L)=>Promise.all(L.map(indir)).then(r=>r.some(Boolean))
// hazırsa yeni bir kopya verir, değilse null
export const tas=(dosya,ad)=>{const m=DOLU.get(dosya)?.[ad];if(!m)return null;const k=m.clone();k.position.set(0,0,0);return k}
const boyali=new Map()
export const boyaliFis=renk=>{const m=tas('fisler','fis_boya');if(!m)return null;let q=boyali.get(renk);if(!q){q=m.material.clone();q.color.set(renk);q.userData={ortak:true};boyali.set(renk,q)}m.material=q;return m}
export const resimAl=yol=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=assetURL(yol)})
