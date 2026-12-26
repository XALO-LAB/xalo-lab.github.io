// Bakkal sepeti: makara, ip ve sarkaç. Makarayı çeviren istemci hesaplar, ötekiler gelen {h,x,z,uz}'yi gösterir.
// const s=makeSepet(T,parca)  parca: makara, makara_teker, makara_tambur, makara_kol, sepet
// s.g'yi korkuluğun önüne koy: -z dışarı bakar. h = ipin boyu (m), 0.55 = en üstte.
// s.adim(dt,{kol,yan,ruzgar,yuk})  kol: -1 indir … 1 çek, yan: A/D -1..1, ruzgar: {x,z} m/sn², yuk: kg      (yalnız yürüten)
// s.kur(h,x,z)  uzaktan gelen durum (10 Hz yeter, arası yumuşar)       s.kare(dt)  herkes, her kare       s.vur(vx,vz) çarpma
const {sin,cos,min,max,hypot,exp,PI:pi}=Math,kis=(v,a,b)=>min(b,max(a,v))
export const UC={x:0,y:1.96,z:-1.55},TMB=.071,UZ=2.2 // UZ: kol iş başında bu kadar dışarı uzar, ip balkonlardan uzaklaşır
export function makeSepet(T,P,{enUzun=92.5}={}){
 const g=new T.Group(),k=n=>{const m=new T.Mesh(P[n].geometry,P[n].material);m.castShadow=m.receiveShadow=true;return m}
 const gv=k('makara'),tk=k('makara_teker'),tm=k('makara_tambur'),kl=k('makara_kol'),sp=k('sepet'),as=new T.Group();gv.rotation.y=pi;tk.position.set(0,UC.y-.02,UC.z);tm.position.set(0,.68,0);kl.position.set(.17,.68,0);as.add(sp);sp.position.y=-.66
 const im=new T.MeshStandardMaterial({color:'#efe6d0',roughness:.95}),ig=new T.CylinderGeometry(.007,.007,1,6).translate(0,-.5,0),ip=new T.Mesh(ig,im),ip2=new T.Mesh(ig,im);ip2.position.set(0,.74,-.02);{const d=new T.Vector3(0,UC.y+.06,UC.z+.02).sub(ip2.position);ip2.scale.y=d.length();ip2.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d.normalize())}
 const ck=new T.Mesh(new T.CylinderGeometry(.020,.024,1,14).translate(0,.5,0).rotateX(-pi/2),new T.MeshStandardMaterial({color:'#c9d0d6',metalness:.8,roughness:.25})),sap=new T.Mesh(new T.CylinderGeometry(.007,.007,1,6).translate(0,.5,0).rotateX(-pi/2),im);ck.position.set(0,UC.y+.07,UC.z+.12);sap.position.set(0,UC.y+.055,UC.z);ck.castShadow=true
 const yv=new T.Mesh(new T.BoxGeometry(.10,.15,.09),new T.MeshStandardMaterial({color:'#3a4654',roughness:.6}));
 g.add(ck,sap,yv,gv,tk,tm,kl,ip,ip2,as)
 const S={uz:0,h:.55,v:0,x:0,z:0,vx:0,vz:0,th:null,tx:0,tz:0,ac:0,don:0,vur:0},asa=new T.Vector3(0,-1,0),yo=new T.Vector3()
 function adim(dt,{kol=0,yan=0,ruzgar={x:0,z:0},yuk=0,dur=1}={}){dt=min(dt,.04)
  // boş sepet 9 m/sn iner; çekerken yük yavaşlatır
  S.uz=kis(S.uz+(kol<0?dt/.8:S.h<=.56&&kol>0?-dt/.8:0),0,1);if(kol<0&&S.uz<1)kol=0
  const hd=kol<0?9*dur:kol>0?-7.5/(1+yuk*.05):0;S.v+=(hd-S.v)*min(1,dt*(kol?3:7));S.h=kis(S.h+S.v*dt,.55,enUzun);if(S.h<=.55||S.h>=enUzun)S.v=0
  // ip uzadıkça salınım yavaşlar, ama oyun için en çok 14 m'lik sarkaç gibi davranır
  const L=kis(S.h,1.2,14),w=9.81/L,son=.38;S.vx+=(-S.x*w+ruzgar.x+yan*2.6-S.vx*son)*dt;S.vz+=(-S.z*w+ruzgar.z-S.vz*son)*dt;S.x+=S.vx*dt;S.z+=S.vz*dt
  const E=min(3.2,S.h*.35),r=hypot(S.x,S.z);if(r>E){S.x*=E/r;S.z*=E/r;S.vx*=.6;S.vz*=.6}S.th=null}
 function kare(dt){if(S.th!==null){const a=1-exp(-dt*9);S.ac+=((S.th-S.h)*a)/TMB;S.h+=(S.th-S.h)*a;S.x+=(S.tx-S.x)*a;S.z+=(S.tz-S.z)*a}else S.ac+=S.v*dt/TMB*.35
  const e=UZ*(S.uz*S.uz*(3-2*S.uz));S.e=e;tk.position.z=UC.z-e;ck.scale.z=e+.12;sap.scale.z=max(.001,e);yv.position.set(0,UC.y+.07,UC.z-e);yv.visible=e>.01
  tm.rotation.x=kl.rotation.x=S.ac;tk.rotation.x=S.ac*.9
  yo.set(S.x,-Math.sqrt(max(.01,S.h*S.h-S.x*S.x-S.z*S.z)),S.z);const n=yo.length();ip.position.set(UC.x,UC.y,UC.z-.07-e);ip.scale.set(1,n,1);ip.quaternion.setFromUnitVectors(asa,yo.clone().normalize())
  as.position.copy(ip.position).add(yo);S.vur=max(0,S.vur-dt);S.don+=dt*(.25+hypot(S.vx,S.vz)*.12);as.rotation.set(-S.z/max(3,S.h)*1.2+S.vur*sin(S.vur*28)*.5,sin(S.don)*.5,S.x/max(3,S.h)*1.2,'YXZ')}
 return {g,S,adim,kare,sepet:as,kur(h,x,z,uz=1){S.th=h;S.tx=x;S.tz=z;S.uz=uz},vur(x,z){S.vx+=x;S.vz+=z;S.vur=.5},dunya(v=new T.Vector3()){return as.getWorldPosition(v)}}
}
// yükün sepete konması: i. parçanın sepet içindeki yeri (taban üstü, sepet yerel ekseninde)
export const YUVA=[[0,.05,0],[.11,.06,.07],[-.11,.06,.06],[.02,.07,-.12],[.09,.17,-.05],[-.08,.17,-.04],[0,.18,.09],[0,.27,0]].map(([x,y,z])=>[x,y-.53,z])
