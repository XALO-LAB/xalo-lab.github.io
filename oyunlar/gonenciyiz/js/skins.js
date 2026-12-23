
import {gunIDs} from './guns.js'
import * as T from './three.js'
// ═══════════════ v17 silah kaplamaları ═══════════════
// Her silahın gövde ve vurgu parçaları kendi rengiyle tanınır; kaplama yalnız onları değiştirir.
const PARTS={sapan:[['#8a5a2b'],['#d1261c']],kopuk:[['#f2f2f2','#ff7a1a'],['#2b6fd6','#ffd23f']],tabanca:[['#ff7a1a'],['#3fd4ff']],sopa:[['#c8955a'],['#1d1d22']],tava:[['#2b2b30'],['#1d1d22']],kilic:[['#5fd3ff'],['#ffd23f']],semsiye:[['#b3202a'],['#7d141c']],yastik:[['#f2efe6'],[]],tufek:[['#6a3b1e'],['#25282c']],beylik:[['slide','hammer'],['pistol_pistol']]}
for(const k of gunIDs)PARTS[k]=[['__body'],['__slide','__mag','__pump']]
export const canSkin=k=>k in PARTS
// [kimlik, ad, düğme zemini]
export const SKINS=[['','Fabrika','#3a3a40'],['altin','Altın','linear-gradient(135deg,#8a5c0a,#ffe28a 45%,#b67d14)'],['krom','Krom','linear-gradient(135deg,#6d757d,#ffffff 45%,#8c949c)'],['kizil','Kızıl','linear-gradient(135deg,#5a0610,#d9152c 50%,#7a0a18)'],['kamo','Kamuflaj','repeating-linear-gradient(120deg,#4a5a33 0 9px,#2c3820 9px 17px,#8a8458 17px 24px)'],['karbon','Karbon','repeating-linear-gradient(45deg,#141416 0 4px,#34343a 4px 8px)'],['mermer','Mermer','linear-gradient(120deg,#111 30%,#d8b45a 34%,#111 38%,#1b1b1d 70%,#b8923c 73%,#111 76%)'],['cini','Çini','radial-gradient(circle at 50% 50%,#d1261c 0 18%,#fff 19% 32%,#1747a6 33% 60%,#f4f6f8 61%)'],['neon','Neon','linear-gradient(135deg,#0c0c0f 40%,#d4ff1e 44% 56%,#0c0c0f 60%)']]
const texs={}
function tex(id){
 if(texs[id])return texs[id];const S=256,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,TAU=6.2832
 if(id==='kamo'){g.fillStyle='#4a5a33';g.fillRect(0,0,S,S);for(const [col,n,R] of [['#2c3820',16,34],['#8a8458',12,24],['#1b2014',10,16]]){g.fillStyle=col;for(let i=0;i<n;i++){const x=r()*S,y=r()*S;for(const ox of [-S,0,S])for(const oy of [-S,0,S]){g.beginPath();for(let k=0;k<9;k++){const a=k/9*TAU,q=R*(.55+.6*Math.abs(Math.sin(a*2+i)));g.lineTo(x+ox+Math.cos(a)*q*1.5,y+oy+Math.sin(a)*q)}g.fill()}}}}
 else if(id==='karbon'){for(let i=0;i<16;i++)for(let j=0;j<16;j++){const h=(i+j)%2,G=h?g.createLinearGradient(i*16,0,i*16+16,0):g.createLinearGradient(0,j*16,0,j*16+16);G.addColorStop(0,'#0e0e10');G.addColorStop(.5,'#3b3b42');G.addColorStop(1,'#0e0e10');g.fillStyle=G;g.fillRect(i*16,j*16,16,16)}}
 else if(id==='mermer'){g.fillStyle='#121214';g.fillRect(0,0,S,S);for(let i=0;i<9;i++){g.strokeStyle=i%3?'#8f8f96':'#d8b45a';g.lineWidth=i%3?.8:2.2;g.globalAlpha=i%3?.5:1;g.beginPath();let x=r()*S,y=-10;g.moveTo(x,y);while(y<S+10){x+=(r()-.5)*46;y+=10+r()*18;g.lineTo(x,y)}g.stroke()}g.globalAlpha=1}
 else if(id==='cini'){g.fillStyle='#f4f6f8';g.fillRect(0,0,S,S);for(const [cx,cy] of [[64,64],[192,64],[64,192],[192,192]]){g.save();g.translate(cx,cy);for(let k=0;k<8;k++){g.rotate(TAU/8);g.fillStyle='#1747a6';g.beginPath();g.moveTo(0,-14);g.quadraticCurveTo(17,-34,0,-56);g.quadraticCurveTo(-17,-34,0,-14);g.fill();g.fillStyle='#19a0b8';g.beginPath();g.arc(20,-50,5,0,TAU);g.fill()}g.fillStyle='#d1261c';g.beginPath();g.arc(0,0,13,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(0,0,5,0,TAU);g.fill();g.restore()}g.strokeStyle='#1747a6';g.lineWidth=4;for(const p of [0,128,256]){g.strokeRect(p,-4,.1,S+8);g.strokeRect(-4,p,S+8,.1)}}
 else if(id==='neon'){g.fillStyle='#0c0c0f';g.fillRect(0,0,S,S);g.strokeStyle='#d4ff1e';g.lineWidth=9;for(const y of [40,168]){g.beginPath();g.moveTo(-8,y);g.lineTo(80,y);g.lineTo(120,y+44);g.lineTo(S+8,y+44);g.stroke()}g.fillStyle='#d4ff1e';for(let i=0;i<5;i++)g.fillRect(150+i*18,20,9,26)}
 else return null
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return texs[id]=t
}
const mats={}
function mat(id,acc){
 const k=id+acc;if(mats[k])return mats[k];const M=(o)=>new T.MeshStandardMaterial({envMapIntensity:1.4,...o});let m
 if(id==='altin')m=M({color:acc?'#8a5a10':'#ffc440',metalness:.72,roughness:acc?.42:.24,emissive:'#3c2500',emissiveIntensity:acc?.3:.55});else if(id==='krom')m=M({color:acc?'#4a5057':'#f6fafc',metalness:.72,roughness:acc?.35:.14,emissive:'#20262b',emissiveIntensity:.5})
 else if(id==='kizil')m=new T.MeshPhysicalMaterial({color:acc?'#160406':'#b50d22',metalness:.35,roughness:.28,clearcoat:1,clearcoatRoughness:.06})
 else if(id==='kamo')m=M(acc?{color:'#1d2316',roughness:.7}:{map:tex(id),roughness:.8});else if(id==='karbon')m=new T.MeshPhysicalMaterial(acc?{color:'#c8281e',roughness:.35,metalness:.4}:{map:tex(id),roughness:.35,metalness:.3,clearcoat:1,clearcoatRoughness:.08})
 else if(id==='mermer')m=new T.MeshPhysicalMaterial(acc?{color:'#d8b45a',metalness:1,roughness:.25}:{map:tex(id),roughness:.14,clearcoat:1});else if(id==='cini')m=new T.MeshPhysicalMaterial(acc?{color:'#1747a6',roughness:.2,clearcoat:1}:{map:tex(id),roughness:.18,clearcoat:1,clearcoatRoughness:.05})
 else m=acc?M({color:'#0c0c0f',emissive:'#d4ff1e',emissiveIntensity:1.6,roughness:.4}):M({map:tex(id),emissiveMap:tex(id),emissive:'#ffffff',emissiveIntensity:.8,roughness:.35,metalness:.4})
 return mats[k]=m
}
const hex=c=>'#'+c.getHexString()
// indirilen modeller: gerçek ölçüde kutu izdüşümlü desen koordinatı; yüzler gövde / vurgu / özgün diye üçe ayrılır
const GLB={sopa:p=>p.y<.21?1:0,tava:p=>0,yastik:()=>0,kopuk:null,tabanca:null,beylik:'ad',...Object.fromEntries(gunIDs.map(k=>[k,'ad']))},geo=new Map(),TILE=.16
function project(m,g,kind){
 const key=m.geometry.uuid+kind;if(geo.has(key))return geo.get(key)
 const inv=new T.Matrix4().copy(g.matrixWorld).invert(),M=new T.Matrix4().multiplyMatrices(inv,m.matrixWorld),q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(),P=q.attributes.position,U0=q.attributes.uv,n=P.count,uv=new Float32Array(n*2),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),e=new T.Vector3(),f=new T.Vector3(),cls=new Uint8Array(n/3),cells=new Map(),fn=GLB[kind]
 for(let i=0;i<n;i+=3){a.fromBufferAttribute(P,i).applyMatrix4(M);b.fromBufferAttribute(P,i+1).applyMatrix4(M);c.fromBufferAttribute(P,i+2).applyMatrix4(M);f.copy(b).sub(a).cross(e.copy(c).sub(a));const ar=f.length(),x=Math.abs(f.x),y=Math.abs(f.y),z=Math.abs(f.z);[a,b,c].forEach((v,k)=>{const u=x>=y&&x>=z?[v.z,v.y]:y>=z?[v.x,v.z]:[v.x,v.y];uv[(i+k)*2]=u[0]/TILE;uv[(i+k)*2+1]=u[1]/TILE})
  if(typeof fn==='function')cls[i/3]=fn(a);else if(fn==='ad'||fn===undefined)cls[i/3]=0;else{const k=U0?Math.floor(U0.getX(i)*16)+'_'+Math.floor(U0.getY(i)*16):'0';cells.set(k,(cells.get(k)||0)+ar);cls[i/3]=255}}
 if(fn===null){const o=[...cells].sort((p,r)=>r[1]-p[1]).map(v=>v[0]);for(let i=0;i<n;i+=3){const k=Math.floor(U0.getX(i)*16)+'_'+Math.floor(U0.getY(i)*16),r=o.indexOf(k);cls[i/3]=r===0?0:r===1?1:2}}
 // sınıfa göre yeniden sırala: her sınıf tek grup
 const G=new T.BufferGeometry(),ord=[0,1,2].map(k=>[]);for(let i=0;i<cls.length;i++)ord[Math.min(2,cls[i])].push(i);const np=new Float32Array(n*3),nn=new Float32Array(n*3),nu=new Float32Array(n*2),N=q.attributes.normal;let w=0
 ord.forEach((L,k)=>{if(L.length)G.addGroup(w*3,L.length*3,k);for(const t of L){for(let v=0;v<3;v++){const s=t*3+v,d=w*3+v;np.set([P.getX(s),P.getY(s),P.getZ(s)],d*3);nn.set([N.getX(s),N.getY(s),N.getZ(s)],d*3);const src=k===2&&U0?[U0.getX(s),U0.getY(s)]:[uv[s*2],uv[s*2+1]];nu.set(src,d*2)}w++}})
 G.setAttribute('position',new T.BufferAttribute(np,3));G.setAttribute('normal',new T.BufferAttribute(nn,3));G.setAttribute('uv',new T.BufferAttribute(nu,2));geo.set(key,G);return G
}
export function paint(kind,g,id){
 const P=PARTS[kind];if(!P||!id||!SKINS.some(s=>s[0]===id))return
 const norm=P.map(L=>L.map(c=>c[0]==='#'?hex(new T.Color(c)):c)),glb=kind in GLB;g.updateWorldMatrix(true,true)
 g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return
  if(glb&&!norm.flat().includes(o.material.color&&!o.material.map?hex(o.material.color):'-')){
   if(GLB[kind]==='ad'){const n=(o.name+' '+(o.parent?.name||'')).toLowerCase(),a=P[0].some(q=>n.includes(q));const G=project(o,g,'ad0');o.geometry=G;const m=mat(id,a?'':1);o.material=[m,m,m];return}
   o.geometry=project(o,g,kind);o.material=[mat(id,''),mat(id,1),o.material];return}
  const h=o.material.color?hex(o.material.color):'';for(const a of [0,1])if(norm[a].includes(h)){o.material=mat(id,a?1:'');return}})
}

