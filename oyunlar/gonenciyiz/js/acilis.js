// ═══════════════ İlk giriş sahnesi (14 sn) ═══════════════
// Denizin 2 m üstünden kuleye, 34 kat yukarı, terasın arkasına. Son kare kısa açılışın son karesiyle aynıdır.
// Yol zaman anahtarlarıyla verilir: [sn, x, y, z, yön, eğim, açı]. Aradeğerler tek yönlüdür, kamera anahtarların dışına taşmaz.
const {sin,cos,min,max,abs,PI:pi}=Math
export const SURE=14,VURUS=13.45
const SU=-111.15,VAPUR_Z=-108*3.06,AYRIL=6.4
const YOL=son=>[
 [0,-34,SU+2,-575,pi+.05,.035,64],[3.6,-20,SU+2.1,VAPUR_Z+4,pi+.05,.04,66],[5.6,-6,SU+4,-172,pi,.12,64],
 [7.3,3,-88,-60,pi-.03,.42,64],[8.4,4,-68,-27,pi-.05,.5,68],[9.6,4.3,-40,-20.5,pi-.07,.16,70],[10.7,4.6,-11,-20.5,pi-.09,.3,68],
 [11.6,5,4.6,-17.5,pi-.12,-.28,60],[12.5,4.9,3.9,-10.4,pi*.62,-.3,58],[13.3,2.5,2.75,-5.7,pi*.16,-.2,56],[SURE,...son]]
function egri(K){
 const n=K.length,E=[]
 for(let c=1;c<7;c++){
  const h=[],d=[],m=Array(n).fill(0)
  for(let i=0;i<n-1;i++){h[i]=K[i+1][0]-K[i][0];d[i]=(K[i+1][c]-K[i][c])/h[i]}
  for(let i=1;i<n-1;i++)if(d[i-1]*d[i]>0){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}
  m[0]=d[0];E.push(m)
 }
 return t=>{
  let i=0;while(i<n-2&&t>K[i+1][0])i++
  const h=K[i+1][0]-K[i][0],u=max(0,min(1,(t-K[i][0])/h)),q=u*u,w=q*u
  return E.map((m,c)=>(2*w-3*q+1)*K[i][c+1]+(w-2*q+u)*h*m[i]+(3*q-2*w)*K[i+1][c+1]+(w-q)*h*m[i+1])
 }
}
export function acilis({T,scene,marti,vurus,bitti}){
 const S={on:false,t:0,karart:0,vur:false},b=document.body
 let suru=[],al=null,oran=0
 const kur=()=>{
  for(let i=0;i<5;i++){const g=marti.clone();g.visible=true;g.traverse(o=>{o.castShadow=false});g.scale.setScalar(1.5);scene.add(g);suru.push({g,x:[-3.6,3.1,-6.4,5.8,1.2][i],y:[.5,1.1,1.9,.2,2.6][i],z:[5.5,7.5,9,11,14][i],f:6.4+i*.55,o:i*1.7})}
 }
 const topla=()=>{for(const {g} of suru)scene.remove(g);suru=[]}
 function son(){S.on=false;topla();b.classList.remove('acilis');bitti()}
 return {
  S,
  basla(){S.on=true;S.t=0;S.vur=false;kur();b.classList.add('acilis')},
  // tuş ya da dokunuş: kısa kararma, son kare
  gec(){if(!S.on||S.t>VURUS)return false;S.t=SURE;S.karart=1;S.vur=true;b.classList.add('vurdu');son();return true},
  kare(cam,dt,bitis){
   S.t=min(SURE,S.t+dt);const t=S.t
   if(!al||oran!==cam.aspect){oran=cam.aspect;al=egri(YOL(bitis))}
   const [x,y,z,yon,egim,fov]=al(t),hiz=max(0,1-t/12)
   cam.fov=fov;cam.updateProjectionMatrix()
   cam.position.set(x,y+.05*hiz*sin(t*2.1),z)
   cam.rotation.set(egim+.004*hiz*sin(t*1.7),yon,.05*sin(max(0,t-5.6)*.9)*max(0,1-max(0,t-9)/3)*(t>5.6?1:0)+.012*hiz*sin(t*1.3),'YXZ')
   for(const m of suru){
    const g=m.g,a=min(1,max(0,(t-4.4)/2)),k=sin(t*m.f+m.o)*(sin(t*.8+m.o)>.35?.12:.6)
    g.visible=t<7
    // kamerayla uçar, kıyıya yaklaşınca iki yana açılır
    g.position.set(x+m.x*(1+a*7)+.5*sin(t*.9+m.o),SU+2+m.y+a*9+.25*sin(t*1.4+m.o),z+m.z*(1+a*.6));g.rotation.set(-.12*a,m.x<0?-.5*a:.5*a,m.x<0?.3*a:-.3*a)
    g.children[1].rotation.set(0,0,k);g.children[2].rotation.set(0,0,-k)
   }
   if(!S.vur&&t>=VURUS){S.vur=true;b.classList.add('vurdu');b.classList.remove('acilis');vurus()}
   if(t>=SURE)son()
  },
  sondur(dt){return S.karart=max(0,S.karart-dt*2.4)},
  // vapur tam geçerken yolun kenarında olsun; kamera kıyıya dönünce herkesin gördüğü yerine döner
  gemiler(L){
   if(!S.on||S.t>AYRIL)return
   const v=L.reduce((a,q)=>!a&&q.v>.5&&abs(q.z*3.06-VAPUR_Z)<1?q:a,null)
   for(const q of L){const p=q.boat.position;if(q===v)p.x=-20+q.s*(-42+2.5*(S.t-3.6));else if(abs(p.x+20)<46)p.x=-20+(p.x<-20?-46:46)}
  },
  // denizde rüzgâr ve dalga; tırmanırken dalga söner
  ses:()=>({dalga:.6*max(0,1-max(0,S.t-5)/4),ruzgar:S.t<11?.34+.2*min(1,max(0,S.t-6)/3):max(.05,.54-(S.t-11)*.25)})
 }
}
