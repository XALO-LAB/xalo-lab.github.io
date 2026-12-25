
import {Vector3} from './three.js'
// ═══════════════ v23 eşyaların üstü ═══════════════
// Geometriyi yukarıdan bakılan bir yükseklik ızgarasına döker; taşın, masanın gerçek üst yüzeyi buradan okunur.
const {min,max,floor,ceil,abs}=Math
export const ADIM=.28 // yürürken kendiliğinden çıkılan basamak
// tris: köşeleri sırayla veren fonksiyon (cb(ax,ay,az,bx,…)). Izgara dışı ve boş hücre: -1e3
export function izgara({x0,x1,z0,z1,c,tris}){
 const nx=max(1,ceil((x1-x0)/c)),nz=max(1,ceil((z1-z0)/c)),H=new Float32Array(nx*nz).fill(-1e3)
 tris((ax,ay,az,bx,by,bz,dx,dy,dz)=>{
  const i0=max(0,floor((min(ax,bx,dx)-x0)/c)),i1=min(nx-1,floor((max(ax,bx,dx)-x0)/c)),j0=max(0,floor((min(az,bz,dz)-z0)/c)),j1=min(nz-1,floor((max(az,bz,dz)-z0)/c));if(i0>i1||j0>j1)return
  const D=(bz-dz)*(ax-dx)+(dx-bx)*(az-dz),top=max(ay,by,dy)
  // dik yüzey: değdiği hücrelere en üst noktası yazılır (yalnız dar olanlar; geniş dik yüzeyin üstünde zaten kapak vardır)
  if(abs(D)<1e-7){if((i1-i0+1)*(j1-j0+1)<=max(i1-i0,j1-j0)+1)for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*nx+i;if(top>H[k])H[k]=top}return}
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=min(max(ax,bx,dx),max(min(ax,bx,dx),x0+(i+.5)*c)),z=min(max(az,bz,dz),max(min(az,bz,dz),z0+(j+.5)*c)),u=((bz-dz)*(x-dx)+(dx-bx)*(z-dz))/D,v=((dz-az)*(x-dx)+(ax-dx)*(z-dz))/D,w=1-u-v;if(u<-.001||v<-.001||w<-.001)continue
   const y=u*ay+v*by+w*dy,k=j*nx+i;if(y>H[k])H[k]=y}})
 return {x0,z0,c,nx,nz,H,at(x,z){const i=floor((x-x0)/c),j=floor((z-z0)/c);return i<0||j<0||i>=nx||j>=nz?-1e3:H[j*nx+i]},
  // çiçek, bardak gibi ince çıkıntıları at; küçük delikleri kapat
  duzle(r=1){const Q=new Float32Array(H.length),L=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){L.length=0;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const p=i+a,q=j+b;if(p>=0&&q>=0&&p<nx&&q<nz)L.push(H[q*nx+p])}L.sort((a,b)=>a-b);const m=L[L.length>>1],h=H[j*nx+i];Q[j*nx+i]=h>m+.06||h<m-.06?m:h}H.set(Q);return this}}}
// tek geometri
export const geoTris=g=>cb=>{const p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count,I=k=>ix?ix.getX(k):k;for(let k=0;k+2<n;k+=3){const a=I(k),b=I(k+1),d=I(k+2);cb(p.getX(a),p.getY(a),p.getZ(a),p.getX(b),p.getY(b),p.getZ(b),p.getX(d),p.getY(d),p.getZ(d))}}
// sahnedeki görünür ağların dünya köşeleri. at(o): atlanacak nesne
export const sahneTris=(root,at)=>cb=>{const A=new Vector3(),B=new Vector3(),D=new Vector3();root.updateMatrixWorld(true);const gez=o=>{if(!o.visible||at(o))return;if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.geometry.attributes.position){const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count,I=k=>ix?ix.getX(k):k,M=o.matrixWorld;for(let k=0;k+2<n;k+=3){A.fromBufferAttribute(p,I(k)).applyMatrix4(M);B.fromBufferAttribute(p,I(k+1)).applyMatrix4(M);D.fromBufferAttribute(p,I(k+2)).applyMatrix4(M);cb(A.x,A.y,A.z,B.x,B.y,B.z,D.x,D.y,D.z)}}for(const c of o.children)gez(c)};gez(root)}
