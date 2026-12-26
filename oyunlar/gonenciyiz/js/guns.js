
import * as T from './three.js'
import {loadModel} from './assets.js'
// ═══════════════ v18 silahlar ═══════════════
// Modeller: "Flat Guns East/West" ve Quaternius (CC0). Sesler: Free Firearm Sound Library kayıtları (CC0).
// cat: t tabanca, r altıpatlar, m makineli, a taarruz, s av, k nişancı. geo (m): m namlu[y,z], g kabza[y,z], f sol el[y,z], mg şarjör altı, s sürgü yolu, p pompa yolu
export const GUNS={
 g_t1:{name:'45’lik tabanca',cat:'t',snd:'atb',mag:8,rpm:230,sp:0.0065,dmg:34,kick:1.2,zoom:1.65,auto:0,pel:1,geo:{m:[0.026,-0.13],g:[-0.048,0.032],z:[-0.138,0.081],top:0.039,mg:[-0.111,0.033],s:0.075}},
 g_t2:{name:'Kompakt 9 mm',cat:'t',snd:'atd',mag:13,rpm:330,sp:0.0075,dmg:24,kick:.85,zoom:1.55,auto:0,pel:1,geo:{m:[0.025,-0.108],g:[-0.043,0.029],z:[-0.117,0.075],top:0.042,mg:[-0.093,0.034],s:0.071}},
 g_t3:{name:'Servis tabancası',cat:'t',snd:'atd',mag:15,rpm:320,sp:0.0062,dmg:26,kick:.9,zoom:1.65,auto:0,pel:1,geo:{m:[0.024,-0.121],g:[-0.042,0.027],z:[-0.127,0.079],top:0.038,mg:[-0.11,0.036],s:0.075}},
 g_t4:{name:'Kırmızı kabza 7,65',cat:'t',snd:'atc',mag:8,rpm:360,sp:0.007,dmg:22,kick:.7,zoom:1.6,auto:0,pel:1,geo:{m:[0.023,-0.101],g:[-0.04,0.021],z:[-0.108,0.058],top:0.035,mg:[-0.09,0.022],s:0.066}},
 g_r1:{name:'Uzun altıpatlar',cat:'r',snd:'ate',mag:6,rpm:150,sp:0.004,dmg:52,kick:1.9,zoom:1.9,auto:0,pel:1,geo:{m:[0.08,-0.259],g:[0.0,0.012],z:[-0.259,0.028],top:0.096}},
 g_r2:{name:'Kısa altıpatlar',cat:'r',snd:'ate',mag:6,rpm:180,sp:0.0075,dmg:42,kick:1.6,zoom:1.6,auto:0,pel:1,geo:{m:[0.078,-0.2],g:[0.0,0.012],z:[-0.2,0.036],top:0.096}},
 g_m1:{name:'Hafif makineli 9 mm',cat:'m',snd:'atg',mag:30,rpm:720,sp:0.0085,dmg:20,kick:.55,zoom:1.6,auto:1,pel:1,geo:{m:[0.018,-0.19],g:[-0.079,0.094],z:[-0.222,0.339],top:0.068,f:[-0.022,-0.118],mg:[-0.182,-0.029],s:0.039}},
 g_m2:{name:'Kompakt makineli',cat:'m',snd:'atd',mag:32,rpm:900,sp:0.012,dmg:17,kick:.6,zoom:1.5,auto:1,pel:1,geo:{m:[0.013,-0.16],g:[-0.058,0.027],z:[-0.181,0.262],top:0.042,f:[-0.022,-0.099],mg:[-0.17,0.019],s:0.045}},
 g_m3:{name:'Doğu makinelisi',cat:'m',snd:'ath',mag:30,rpm:660,sp:0.009,dmg:21,kick:.58,zoom:1.6,auto:1,pel:1,geo:{m:[0.014,-0.19],g:[-0.066,0.109],z:[-0.223,0.321],top:0.074,f:[-0.022,-0.117],mg:[-0.192,-0.029],s:0.034}},
 g_m4:{name:'Cep makinelisi',cat:'m',snd:'atf',mag:25,rpm:1000,sp:0.013,dmg:14,kick:.5,zoom:1.45,auto:1,pel:1,geo:{m:[0.022,-0.177],g:[-0.059,0.015],z:[-0.191,0.325],top:0.062,f:[-0.022,-0.109],mg:[-0.186,0.007],s:0.028}},
 g_a1:{name:'Piyade tüfeği 5,56',cat:'a',snd:'ati',mag:30,rpm:700,sp:0.0042,dmg:34,kick:.8,zoom:2.1,auto:1,pel:1,geo:{m:[0.016,-0.304],g:[-0.087,0.116],z:[-0.339,0.359],top:0.075,f:[-0.022,-0.167],mg:[-0.178,-0.009],s:0.074}},
 g_a2:{name:'Kısa taarruz tüfeği',cat:'a',snd:'atj',mag:30,rpm:600,sp:0.0055,dmg:38,kick:.95,zoom:2,auto:1,pel:1,geo:{m:[0.005,-0.289],g:[-0.07,0.125],z:[-0.341,0.383],top:0.073,f:[-0.022,-0.159],mg:[-0.196,-0.021],s:0.066}},
 g_a3:{name:'Muharebe tüfeği 7,62',cat:'a',snd:'ato',mag:20,rpm:420,sp:0.0034,dmg:52,kick:1.25,zoom:2.4,auto:1,pel:1,geo:{m:[0.012,-0.409],g:[-0.093,0.128],z:[-0.452,0.392],top:0.101,f:[-0.022,-0.225],mg:[-0.155,-0.007],s:0.075}},
 g_a4:{name:'Çelik dipçikli taarruz',cat:'a',snd:'atj',mag:30,rpm:620,sp:0.0052,dmg:38,kick:.95,zoom:2,auto:1,pel:1,geo:{m:[0.018,-0.324],g:[-0.073,0.157],z:[-0.359,0.396],top:0.078,f:[-0.022,-0.178],mg:[-0.184,-0.02],s:0.052}},
 g_s1:{name:'Kısa pompalı',cat:'s',snd:'atm',mag:6,rpm:70,sp:0.045,dmg:15,kick:2.2,zoom:1.4,auto:0,pel:8,geo:{m:[0.041,-0.277],g:[-0.03,0.215],z:[-0.277,0.319],top:0.053,f:[-0.015,-0.161],p:0.085}},
 g_s2:{name:'Uzun pompalı',cat:'s',snd:'atl',mag:8,rpm:65,sp:0.032,dmg:16,kick:2.1,zoom:1.5,auto:0,pel:9,geo:{m:[0.05,-0.459],g:[-0.03,0.18],z:[-0.459,0.423],top:0.073,f:[0.003,-0.174],s:0.032,p:0.085}},
 g_s3:{name:'Yarı otomatik av',cat:'s',snd:'atn',mag:12,rpm:210,sp:0.042,dmg:13,kick:1.7,zoom:1.4,auto:0,pel:7,geo:{m:[0.011,-0.347],g:[-0.093,0.171],z:[-0.371,0.41],top:0.115,f:[-0.022,-0.191],mg:[-0.205,0.018],s:0.075}},
 g_s4:{name:'Tam otomatik av',cat:'s',snd:'atn',mag:10,rpm:280,sp:0.05,dmg:12,kick:1.6,zoom:1.4,auto:1,pel:7,geo:{m:[0.031,-0.318],g:[-0.058,0.14],z:[-0.323,0.391],top:0.098,f:[-0.022,-0.175],mg:[-0.192,-0.022],s:0.039}},
 g_s5:{name:'Kesik çifte',cat:'s',snd:'atm',mag:2,rpm:200,sp:0.07,dmg:16,kick:2.6,zoom:1.3,auto:0,pel:10,geo:{m:[0.066,-0.534],g:[0.0,0.012],z:[-0.534,0.066],top:0.092,f:[0.03,-0.294]}},
 g_k1:{name:'Nişancı tüfeği',cat:'k',snd:'atk',mag:10,rpm:150,sp:0.0012,dmg:78,kick:1.7,zoom:4.2,auto:0,pel:1,geo:{m:[0.015,-0.5],g:[-0.093,0.16],z:[-0.545,0.416],top:0.103,f:[-0.022,-0.275],mg:[-0.1,0.013],s:0.057}},
 g_k2:{name:'Doğu nişancı',cat:'k',snd:'atk',mag:10,rpm:165,sp:0.0014,dmg:74,kick:1.7,zoom:4,auto:0,pel:1,geo:{m:[0.017,-0.374],g:[-0.071,0.172],z:[-0.425,0.439],top:0.072,f:[-0.022,-0.206],mg:[-0.119,0.028],s:0.041}},
 g_k3:{name:'Ağır nişancı 12,7',cat:'k',snd:'atq',mag:5,rpm:42,sp:0.0006,dmg:160,kick:3.2,zoom:6.5,auto:0,pel:1,geo:{m:[0.018,-0.53],g:[-0.1,0.267],z:[-0.634,0.533],top:0.108,f:[-0.022,-0.291],mg:[-0.156,0.098],s:0.075}},
 g_k4:{name:'Doğu ağır nişancı',cat:'k',snd:'atq',mag:5,rpm:45,sp:0.0007,dmg:150,kick:3.1,zoom:6,auto:0,pel:1,geo:{m:[0.015,-0.545],g:[-0.06,-0.006],z:[-0.613,0.376],top:0.075,f:[-0.022,-0.3],mg:[-0.117,0.129],s:0.072}},
 beylik:{name:'Tabanca',cat:'t',snd:'gun',mag:12,rpm:285,sp:.006,dmg:28,kick:1,zoom:1.65,auto:0,pel:1,geo:{m:[.115,-.15],g:null}},
 // v21 mahzen sınıf silahları: ok ve ışık; kovan, alev yok
 zarbalet:{name:'Avcı arbaleti',cat:'a',snd:'slingshot',mag:14,rpm:190,sp:.0025,dmg:30,kick:.55,zoom:1.9,auto:1,pel:1,soft:'ok',geo:{m:[.02,-.52],g:[0,0],z:[-.52,.12],top:.1,f:[-.03,-.2]}},
 zasa:{name:'Işık asası',cat:'t',snd:'sf_forceField',mag:30,rpm:170,sp:.004,dmg:16,kick:.3,zoom:1.5,auto:1,pel:1,soft:'isik',geo:{m:[.72,-.16],g:[0,0],z:[-.1,.1],top:.1}},
 // v41: mermisini bomba.js uçurur
 s_roket:{name:'Roketatar',cat:'a',snd:'boom',mag:1,rpm:60,sp:0,dmg:95,kick:2.2,omuz:1,zoom:1.6,auto:0,pel:1,ozel:1,dol:2.2,geo:{m:[.095,-.68],g:[0,0],z:[-.62,.38],top:.2,f:[-.02,-.27]}},
 s_sekme:{name:'Sekmeli bombaatar',cat:'a',snd:'boom',mag:6,rpm:85,sp:0,dmg:70,kick:1.6,zoom:1.5,auto:0,pel:1,ozel:1,dol:2.4,geo:{m:[.06,-.46],g:[0,0],z:[-.46,.3],top:.12,f:[-.02,-.24]}},
 s_kanca:{name:'Kanca',cat:'t',snd:'slingshot',mag:1,rpm:120,sp:0,dmg:0,kick:.5,zoom:1.5,auto:0,pel:1,ozel:1,dol:1.2,geo:{m:[.06,-.34],g:[0,0],z:[-.34,.06],top:.1}},
 // v47: ozelsilah.js. sur: basılı tutulunca çalışır, şarjör yakıt yüzdesidir
 s_alev:{name:'Alev püskürteci',cat:'a',snd:'sizzle',mag:100,rpm:600,sp:0,dmg:45,kick:.15,zoom:1.4,auto:1,pel:1,ozel:1,sur:1,dol:2.4,geo:{m:[.06,-.6],g:[0,0],z:[-.6,.27],top:.12,f:[0,-.27]}},
 s_dondur:{name:'Buz püskürteci',cat:'a',snd:'sizzle',mag:100,rpm:600,sp:0,dmg:12,kick:.12,zoom:1.4,auto:1,pel:1,ozel:1,sur:1,dol:2.4,geo:{m:[.06,-.6],g:[0,0],z:[-.6,.27],top:.12,f:[0,-.27]}},
 s_doner:{name:'Döner namlu',cat:'m',snd:'atk',mag:120,rpm:1200,sp:.013,dmg:12,kick:.32,zoom:1.35,auto:1,pel:1,dol:3.4,geo:{m:[.06,-.69],g:[0,0],z:[-.67,.17],top:.2,f:[.17,-.1]}},
 s_yay:{name:'Yay',cat:'k',snd:'slingshot',mag:1,rpm:100,sp:0,dmg:110,kick:.2,zoom:2,auto:1,pel:1,ozel:1,sur:1,dol:.55,geo:{m:[.04,-1],g:[0,0],z:[-.4,0],top:.1,f:[.04,-.34]}},
 s_simsek:{name:'Şimşek tabancası',cat:'t',snd:'sf_forceField',mag:5,rpm:75,sp:0,dmg:35,kick:1,zoom:1.6,auto:0,pel:1,ozel:1,dol:1.9,geo:{m:[.065,-.39],g:[0,0],z:[-.38,.07],top:.12}},
 s_cekim:{name:'Çekim eldiveni',cat:'t',snd:'sf_forceField',mag:1,rpm:240,sp:0,dmg:0,kick:0,zoom:1.4,auto:0,pel:1,ozel:1,sur:1,geo:{m:[.04,-.12],g:[0,0],z:[-.1,.14],top:.1}},
 s_testere:{name:'Motorlu testere',cat:'a',snd:'sizzle',mag:100,rpm:600,sp:0,dmg:90,kick:.05,zoom:1.15,auto:1,pel:1,ozel:1,sur:1,dol:2.6,geo:{m:[.04,-.56],g:[0,0],z:[-.55,.2],top:.22,f:[.2,-.1]}},
 tufek:{name:'Av tüfeği',cat:'s',snd:'rifle',mag:2,rpm:115,sp:.0018,dmg:60,kick:2,zoom:2.3,auto:0,pel:1,geo:{m:[.112,-.74],top:.17,g:[.05,.13],f:[.082,-.22]}}
}
export const CATS=[['t','Tabancalar'],['r','Altıpatlarlar'],['m','Hafif makineliler'],['a','Taarruz tüfekleri'],['s','Av tüfekleri'],['k','Nişancı tüfekleri']]
export const isGun=k=>!!GUNS[k],gunIDs=Object.keys(GUNS).filter(k=>k.startsWith('g_'))
export const reloadTime=k=>{const G=GUNS[k];return G.dol||(G.cat==='r'?1.9:k==='tufek'||k==='g_s5'?1.5:G.geo.p?.55+.34*Math.min(6,G.mag):G.cat==='k'?2:G.cat==='t'?1.15:1.6)}
let lib=null
export const gunsReady=loadModel('Guns').then(m=>{if(!m)return;lib={};m.scene.updateMatrixWorld(true)
 for(const g of [...m.scene.children]){if(!GUNS[g.name])continue;g.traverse(n=>{if(n.isMesh){n.castShadow=false;n.receiveShadow=true;n.geometry.userData.ortak=true;n.material.envMapIntensity=.9;n.material.vertexColors=true}});lib[g.name]=g}})
// kabza eşya düzeninde (0,.06,0) noktasına gelir
export function gunModel(kind,parent,s=1){const src=lib?.[kind];if(!src)return null;const g=src.clone(true),q=GUNS[kind].geo;g.scale.setScalar(s);g.position.set(0,(.06-q.g[0])*s,-q.g[1]*s);parent.add(g);return g}
// eşya düzenindeki yerel nokta (metre)
export const gunPoint=(kind,p)=>{const q=GUNS[kind].geo.g;return q?[0,p[0]+.06-q[0],p[1]-q[1]]:[0,p[0],p[1]]}
// poligon duvarı: 23 silahın gövdeleri tek çizimde
export function gunWall(place){if(!lib)return null;const P=[],N=[],C=[],I=[];let o=0;const v=new T.Vector3(),n=new T.Vector3();for(const id of gunIDs){const src=lib[id];if(!src)continue;const M=place(id,GUNS[id].geo);if(!M)continue;const nm=new T.Matrix3().getNormalMatrix(M);src.traverse(q=>{if(!q.isMesh)return;const a=q.geometry.attributes,ix=q.geometry.index;for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(M);n.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i))}for(let i=0;i<ix.count;i++)I.push(ix.getX(i)+o);o+=a.position.count})}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);return new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.45,roughness:.46}))}

