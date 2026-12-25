import * as T from './three.js'
// ═══════════════ v25 kürk ve boynuz: Karakoncolos ile ondan kalan post aynı işçilik ═══════════════
const {sin,min,random:rnd}=Math,V=T.Vector3
// kıl: ağın yüzeyinden rastgele köşeler seçilir, her birine aynı kemik ağırlığını taşıyan ince bir üçgen dikilir
export function kurk(geo,{n=3200,boy=()=>.09,ton=['#0a0807','#4a3c32'],en=.0072,atla=()=>false,yon=1}={}){
 const p=geo.attributes.position,N=geo.attributes.normal,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight,P=[],M=[],C=[],J=[],W=[],a=new V(),d=new V(),t=new V(),c0=new T.Color(ton[0]),c1=new T.Color(ton[1])
 for(let k=0,dene=0;k<n&&dene<n*6;dene++){const i=Math.floor(rnd()*p.count);a.fromBufferAttribute(p,i);if(atla(a))continue;k++
  const nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i),l=boy(a)*(.65+rnd()*.7);{const kol=Math.abs(a.x)>.26&&a.y>1.1?1:0;d.set(nx*.62*yon+(kol?Math.sign(a.x)*.8:0)+(rnd()-.5)*.5,ny*(kol?.6:.4)*yon-(kol?.1:.75)+(rnd()-.5)*.3,nz*.62*yon+(rnd()-.5)*.5)}d.normalize();t.set(rnd()-.5,(rnd()-.5)*.3,rnd()-.5).cross(d).normalize().multiplyScalar(en*(.7+rnd()*.8))
  const uc=[[a.x-t.x,a.y-t.y,a.z-t.z],[a.x+t.x,a.y+t.y,a.z+t.z],[a.x+d.x*l,a.y+d.y*l,a.z+d.z*l]];uc.forEach((q,j)=>{P.push(...q);M.push(nx,ny+.2,nz);const c=j===2?c1:c0,v=.7+rnd()*.5;C.push(c.r*v,c.g*v,c.b*v);J.push(si.getX(i),si.getY(i),si.getZ(i),si.getW(i));W.push(sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i))})}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(M,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(J,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4));return g}
// boynuz: kıvrılarak incelen boru, bağlanma uzayında
export function boynuzG(s,k=1){const P=[],n=9;for(let i=0;i<=n;i++){const u=i/n;P.push(new V(s*(.055+.10*u*k-.05*u*u*k),.0+.20*u*k,-.02-.11*u*u*k))}const c=new T.CatmullRomCurve3(P),g=new T.TubeGeometry(c,18,.022,8),q=g.attributes.position,o=new V(),v=new V();for(let i=0;i<q.count;i++){const u=Math.floor(i/9)/18;c.getPointAt(min(1,u),o);v.fromBufferAttribute(q,i).sub(o).multiplyScalar((1-u*.92)*(1+.12*sin(u*46))).add(o);q.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
export const boynuz=(s,m,k)=>{const w=new T.Mesh(boynuzG(s,k),m);w.castShadow=true;return w}
