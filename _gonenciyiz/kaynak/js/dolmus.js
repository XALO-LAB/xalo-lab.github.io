// Dolmuş: sürüş, yaylanma, yük, kapı, torpido köpeği. Ön -z, sağ +x (kapı sağda, şoför solda).
// const d=makeDolmus(T,parca)   parca: dolmus.glb, dolmus_parca.glb, dolmus_ortu.glb içindeki ağlar (adıyla)
// d.adim(dt,{gaz,don,fren,el},zemin,cevre)  yalnız şoför. gaz -1..1, don -1 sol..1 sağ, zemin(x,z)->y, cevre {tut, kutle, egil}
//    tut: 1 yol, .8 patika, .62 çim   kutle: içeridekiler + yük (kg)   egil: ayaktakilerin yana yaslanması -1..1
// d.kare(dt)  herkes, her kare     d.paket()/d.kur(p)  ağ: 10 Hz     d.kapi(1|0)  d.korna()  d.carp(nx,nz,g)
const {sin,cos,atan,min,max,abs,hypot,exp,sign,sqrt,PI:pi}=Math,kis=(v,a,b)=>min(b,max(a,v)),yak=(a,b,k)=>a+(b-a)*k,fark=(a,b)=>Math.atan2(sin(a-b),cos(a-b))
export const AKS=1.48,IZ=.80,TR=.34,BOY=2.42,EN=.95
// koltuklar: kalça noktası (yer), 0 = şoför. Yüz hep öne.
export const KOLTUK=[[-.44,.75,-1.10],[-.44,.75,-.26],[-.44,.75,.44],[.50,.75,.44],[-.44,.75,1.14],[.50,.75,1.14],[-.40,.75,1.88],[.40,.75,1.88]]
export const DAM=[[-.28,1.97,.95],[.28,1.97,.95]] // iki kişi de tavanda: yer kalmazsa köylü buraya çıkar
export const ASKI=[1.00,.43,-.66] // kapıda asılı: ayak noktası, sarı direğe tutunur (.76, 1.1, -.23)
export const YOLCU_BOY=.86 // yolcu modelini bu oranda koy, koltuk aralığına sığar
export const KAPI=[1.45,0,-.66],RAF=[0,1.965,.28,.56,1.40] // kapı önü, tavan rafı: orta x y z, yarı en, yarı boy
export const DIREK=[-.44,.98,-1.52]
const levha=(T,ana,w,h,x,y,z,ar)=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.5,transparent:true}));m.position.set(x,y,z);if(ar)m.rotation.y=pi;ana.add(m);return (y_,on,arka,al=.8)=>{const k=c.getContext('2d');k.clearRect(0,0,c.width,c.height);if(arka){k.fillStyle=arka;k.fillRect(0,0,c.width,c.height)};k.fillStyle=on;k.textAlign='center';k.textBaseline='middle';let b=c.height*al;do k.font=`800 ${b}px Outfit,sans-serif`;while(k.measureText(y_).width>c.width*.92&&(b*=.92));k.fillText(y_,c.width/2,c.height*.54);t.needsUpdate=true}}
// durak direği: ad levhada yazar
export function makeDurak(T,P,ad){const g=new T.Group(),m=new T.Mesh(P.durak.geometry,P.durak.material);m.castShadow=m.receiveShadow=true;g.add(m);levha(T,g,.50,.18,0,1.96,.045)(ad.toLocaleUpperCase('tr'),'#15161a','#ffc93a',.72);levha(T,g,.29,.29,0,2.35,.030)('D','#ffffff',null,.95);return g}
export function makeDolmus(T,P){
 const g=new T.Group(),kasa=new T.Group(),ic=new T.Group();ic.rotation.y=pi;kasa.position.y=.55;ic.position.y=-.55;kasa.add(ic);g.add(kasa)
 const k=(n,ana=ic)=>{const m=new T.Mesh(P[n].geometry,P[n].material);m.castShadow=m.receiveShadow=true;ana.add(m);return m}
 k('govde');const cam=k('cam');cam.castShadow=false;cam.material=new T.MeshPhysicalMaterial({color:'#cfe6ee',transparent:true,opacity:.20,roughness:.06,metalness:0,depthWrite:false});cam.renderOrder=3
 {const m=new T.Mesh(new T.BoxGeometry(.13,.022,2.95),new T.MeshStandardMaterial({color:'#efe6cf',roughness:.6}));m.position.set(0,1.908,0);ic.add(m)} // tavanın orta dikişi
 const pus=new T.Group();pus.position.set(0,1.60,1.98);k('puskul',pus);ic.add(pus)
 const dg=new T.Group();dg.position.set(-DIREK[0],DIREK[1],-DIREK[2]);dg.rotation.x=-.95;const dt_=new T.Group();dg.add(dt_);k('direksiyon',dt_);ic.add(dg)
 const kp=new T.Group();kp.position.set(-.895,.40,1.01);k('kapi',kp);ic.add(kp)
 const kk=new T.Group();kk.position.set(-.10,1.02,1.92);kk.rotation.y=pi;kk.scale.setScalar(1.15);k('kopek',kk);const kb=new T.Group();kb.position.set(0,.066,.036);k('kopek_kafa',kb);kk.add(kb);ic.add(kk)
 // tekerlekler gövdeden bağımsız: yere basar
 const tk=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{const a=new T.Group(),b=new T.Group();a.position.set(x*IZ,TR,z*AKS);a.add(b);k('tekerlek',b);g.add(a);return {a,b,x,z,y:0,h:0}})
 // tabela ve plaka: çizimle, keskin; tabela(yazı) gidilen yeri değiştirir
 const lev=(...a)=>levha(T,ic,...a)
 const tb=lev(.93,.145,0,1.715,2.354),pl=[lev(.42,.094,0,.48,2.493),lev(.42,.094,0,.48,-2.493,1)],tabela=y=>tb(y.toLocaleUpperCase('tr'),'#ffd23a','#15161a',.86);const ib=lev(.86,.125,0,1.715,2.165,1);let ibY='Gönen';const ictabela=y=>{ibY=y;ib(y.toLocaleUpperCase('tr'),'#ffd23a','#15161a',.84)};const yaz=()=>{tabela('Gönen');ictabela(ibY);for(const p of pl)p('34 GNC 34','#15161a','#f6f4ee',.9)}
 // farlar
 const fr=[-1,1].map(x=>{const m=new T.Mesh(new T.CircleGeometry(.105,24),new T.MeshBasicMaterial({color:'#fff2c4',transparent:true,opacity:0,depthWrite:false}));m.position.set(x*.62,.80,2.356);ic.add(m);return m}),fl=[-1,1].map(x=>{const m=new T.Mesh(new T.PlaneGeometry(.12,.16),new T.MeshBasicMaterial({color:'#ff3a28',transparent:true,opacity:0,depthWrite:false}));m.position.set(x*.66,.74,-2.335);m.rotation.y=pi;ic.add(m);return m})
 if(typeof document!=='undefined')yaz()
 const S={x:0,y:0,z:0,yaw:0,v:0,u:0,w:0,don:0,yuv:0,alt:0,altV:0,yun:0,yunV:0,bas:0,basV:0,ax:0,az:0,kay:0,kapi:0,kapiH:0,kor:0,far:0,fren:0,sar:0,e:[0,0],zy:0,uz:null,t:0},yuk=[]
 function adim(dt,{gaz=0,don=0,fren=0,el=0}={},zemin=()=>0,{tut=1,kutle=0,egil=0}={}){dt=min(dt,.033)
  const v0=S.v,hiz=abs(S.v),tav=20*(.45+.55*tut)/(1+kutle/2600),geriT=4.2
  // direksiyon: hız arttıkça açı küçülür, bırakınca toparlar
  const enc=.62/(1+(hiz/7.5)**1.7);S.don+=(kis(don,-1,1)*enc-S.don)*min(1,dt*(don?4.2:6))
  let iv=0;const f1=-sin(S.yaw),f2=-cos(S.yaw)
  const eg=(zemin(S.x+f1*AKS,S.z+f2*AKS)-zemin(S.x-f1*AKS,S.z-f2*AKS))/(2*AKS)
  if(gaz>0)iv=S.v<-.2?9:5.2*gaz*max(0,1-S.v/tav)/(1+kutle/1800);else if(gaz<0)iv=S.v>.3?-8.5:-3.2*max(0,1+S.v/geriT)
  if(fren)iv-=sign(S.v)*min(hiz/dt,8.5);iv-=sign(S.v)*min(hiz/dt,.3+.005*hiz*hiz+(1-tut)*2.2);iv-=9.81*eg/sqrt(1+eg*eg)*(hiz<.25&&!gaz&&abs(eg)<.35?0:.75);if(el)iv-=sign(S.v)*min(hiz/dt,4.5)
  S.v+=iv*dt;if(!gaz&&abs(S.v)<.12&&abs(eg)<.35)S.v=0;S.fren=fren||(gaz<0&&S.v>.3)?1:0
  // dönüş: arka aks izi; yanal kayma tutuşla söner
  const hw=-S.v*Math.tan(S.don)/(2*AKS),yanE=9.2*tut*(el?.45:1);let w=hw;const ist=abs(S.v*hw);if(ist>yanE)w*=yanE/ist*.86+.14;S.w+=(w*(el&&hiz>4?1.55:1)-S.w)*min(1,dt*9);const dy=S.w*dt;S.yaw+=dy
  // dünya hızı korunur, yanal bileşen u olarak kalır
  const c=cos(dy),s=sin(dy),v=S.v,u=S.u;S.u=u*c+v*s;S.v=v*c-u*s;{const m=yanE*dt;S.kay=abs(S.u)>.7?min(1,(abs(S.u)-.7)/2.5):0;S.u-=sign(S.u)*min(abs(S.u),m)}
  const g1=-sin(S.yaw),g2=-cos(S.yaw);S.x+=(g1*S.v-g2*S.u)*dt;S.z+=(g2*S.v+g1*S.u)*dt;S.ax=kis(S.v*S.w,-9,9);S.az=(S.v-v0)/dt
  otur(dt,zemin,egil,kutle);S.uz=null}
 // dört teker yere basar, kasa yay üstünde kalkar, yatar, burun kırar
 function otur(dt,zemin,egil=0,kutle=0){const c=cos(S.yaw),s=sin(S.yaw);let o=0;for(const t of tk){const lx=t.x*IZ,lz=t.z*AKS;t.h=zemin(S.x+lx*c+lz*s,S.z-lx*s+lz*c);o+=t.h/4}
  const yr=(tk[1].h+tk[3].h-tk[0].h-tk[2].h)/(4*IZ),pr=(tk[0].h+tk[1].h-tk[2].h-tk[3].h)/(4*AKS);S.zy=o;S.e=[pr,yr]
  const hy=o,vy=(hy-(S.oy??hy))/dt;S.oy=hy;S.vyz=yak(S.vyz||0,vy,min(1,dt*10));if(S.y===0&&!S.ilk){S.y=hy;S.ilk=1}
  S.altV+=((hy-S.y)*150-(S.altV-S.vyz)*13)*dt;S.y=kis(S.y+S.altV*dt,hy-.13,hy+.28);S.alt=S.y-hy-min(.05,kutle/16000)
  const hYun=atan(yr)+kis(-S.ax*.0095,-.095,.095)-egil*.035,hBas=atan(pr)+kis(S.az*.008,-.07,.035);S.yunV+=((hYun-S.yun)*95-S.yunV*9)*dt;S.yun+=S.yunV*dt;S.basV+=((hBas-S.bas)*110-S.basV*10)*dt;S.bas+=S.basV*dt}
 // yük: raf üstünde kayar, sekmede zıplar, kenarı aşan düşer. düşen dizinin adıyla döner
 function yukle(n,ad=n){const i=yuk.length,m=k(n,kasa),b=n==='yuk_2'?.24:n==='yuk_3'?.22:.18;yuk.push({m,ad,n,b,x:(i%3-1)*.34,z:RAF[2]-.95+.55*Math.floor(i/3)+(i%3)*.05,y:0,vx:0,vz:0,vy:0,r:(i*1.7)%6,q:0});return yuk.at(-1)}
 function yukAdim(dt){const du=[];for(const a of yuk){if(a.dus)continue;const yer_=a.y<=.001,su=yer_?3.4:0,tv=S.altV-S.basV*a.z+S.yunV*a.x,ta=kis((tv-(a.tv??tv))/dt,-60,60);a.tv=tv // ta: altındaki rafın dikey ivmesi, yük onu 9,81'den hızlı izleyemez
   // kasadaki görünür kuvvet: dönüşte dışa, frende öne
   let fx=S.v*S.w-9.81*S.yun,fz=S.az+9.81*S.bas;const fx0=fx;if(yer_){const h=hypot(a.vx,a.vz),fs=hypot(fx,fz);if(h<.03&&fs<su){fx=fz=0;a.vx=a.vz=0}else if(h>0){fx-=a.vx/max(h,.05)*su*min(1,h*8);fz-=a.vz/max(h,.05)*su*min(1,h*8)}}
   a.vx+=fx*dt;a.vz+=fz*dt;a.vy-=(9.81+ta)*dt;a.x+=a.vx*dt;a.z+=a.vz*dt;a.y+=a.vy*dt;if(a.y<0){a.y=0;a.vy=a.vy<-.8?-a.vy*.25:0}
   a.zor=abs(a.x)>=RAF[3]-a.b*.75-.02&&fx0*a.x>0&&abs(fx0)>6.2?(a.zor||0)+dt:0
   const X=RAF[3]-a.b*.75,Z0=RAF[2]-RAF[4]+a.b,Z1=RAF[2]+RAF[4]-a.b;if(abs(a.x)>X){if(a.y>.09||abs(a.vx)>2.3||a.zor>.55){a.dus=1;du.push(a);continue}a.x=sign(a.x)*X;a.vx*=-.25}if(a.z<Z0||a.z>Z1){a.z=kis(a.z,Z0,Z1);a.vz*=-.25}
   for(const b of yuk)if(b!==a&&!b.dus){const dx=a.x-b.x,dz=a.z-b.z,d=hypot(dx,dz)||.01,q=(a.b+b.b)*.92;if(d<q&&abs(a.y-b.y)<.3){const e=(q-d)/2/d;a.x+=dx*e;a.z+=dz*e;b.x-=dx*e;b.z-=dz*e;const ox=(a.vx+b.vx)/2,oz=(a.vz+b.vz)/2;a.vx=b.vx=ox;a.vz=b.vz=oz}}
   if(a.n==='yuk_1')a.q-=a.vx*dt/.17;a.r+=a.vx*dt*.3}
  return du}
 function kare(dt){S.t+=dt;if(S.uz){const a=1-exp(-dt*10),q=S.uz;q.x-=sin(q.yaw)*q.v*dt;q.z-=cos(q.yaw)*q.v*dt;for(const n of['x','y','z','v','w','don','yun','bas','kay','ax','az'])S[n]=yak(S[n],q[n],a);S.yaw+=fark(q.yaw,S.yaw)*a;S.fren=q.fren}
  g.position.set(S.x,S.y,S.z);g.rotation.y=S.yaw;const ti=S.v?sin(S.t*38)*.0012:sin(S.t*52)*.0022*(S.mot??1);kasa.position.y=.55+ti;kasa.rotation.set(S.bas,0,S.yun,'YXZ')
  S.yuv-=S.v*dt/TR;tk.forEach(t=>{t.y=S.uz?yak(t.y,t.x*IZ*S.yun*.6-t.z*AKS*S.bas*.6,min(1,dt*14)):t.h-S.y;t.a.position.y=TR+kis(t.y,-.13,.16);t.a.rotation.y=t.z<0?-S.don:0;t.b.rotation.x=S.yuv})
  dt_.rotation.y=-S.don*6.2;S.kapi+=(S.kapiH-S.kapi)*min(1,dt*7);kp.rotation.y=-S.kapi*1.50
  kb.rotation.x=sin(S.t*7.5)*min(.16,.03+abs(S.v)*.012)+S.az*.012;kb.rotation.y=S.ax*.03+sin(S.t*2.1)*.05;pus.rotation.x=kis(-S.az*.045,-.5,.5)+sin(S.t*6)*.02*min(1,abs(S.v));pus.rotation.z=S.ax*.008
  for(const m of fr)m.material.opacity=S.far?1:0;for(const m of fl)m.material.opacity=S.fren?.95:S.far?.35:0
  for(const a of yuk){a.m.visible=!a.dus;a.m.position.set(a.x,RAF[1]-.55+a.y,a.z);a.m.rotation.set(0,a.r,a.q)}}
 return {g,kasa,S,yaz,tabela,ictabela,yuk,tk,cam,adim,otur,kare,yukle,yukAdim,kapi:v=>S.kapiH=v?1:0,korna(){S.kor=.35},carp(nx,nz,gucu=.35){const f1=-sin(S.yaw),f2=-cos(S.yaw),vx=f1*S.v-f2*S.u,vz=f2*S.v+f1*S.u,n=vx*nx+vz*nz;if(n>=0)return 0;const x=vx-n*nx*(1+gucu),z=vz-n*nz*(1+gucu);S.v=x*f1+z*f2;S.u=-x*f2+z*f1;S.basV+=min(.8,-n*.08);return -n},
  paket:()=>[S.x,S.y,S.z,S.yaw,S.v,S.w,S.don,S.yun,S.bas,S.kay,S.ax,S.az].map(v=>Math.round(v*1000)/1000).concat(S.fren|S.far<<1|S.kapiH<<2),
  kur(p){const [x,y,z,yaw,v,w,don,yun,bas,kay,ax,az,b]=p;const ilk=!S.uz;S.uz={x,y,z,yaw,v,w,don,yun,bas,kay,ax,az,fren:b&1};S.far=b>>1&1;S.kapiH=b>>2&1;if(ilk&&hypot(S.x-x,S.z-z)>8)Object.assign(S,{x,y,z,yaw})},
  koltuk(i,v=new T.Vector3()){return kasa.localToWorld(v.set(KOLTUK[i][0],KOLTUK[i][1]-.55,KOLTUK[i][2]))}}
}
// örtü: çekilince önden arkaya sıyrılır, yere yığılır. t 0..1
export function makeOrtu(T,P){const m=new T.Mesh(P.ortu.geometry.clone(),P.ortu.material);m.castShadow=m.receiveShadow=true;m.rotation.y=pi;const p=m.geometry.attributes.position,b=p.array.slice()
 return {m,t(t){for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1],z=b[i*3+2],k=kis(t*1.9-(2.5-z)/5*.9,0,1),e=k*k*(3-2*k),z2=yak(z,-3.0-(z+2.5)*.10+sin(x*5)*.12,e),y2=yak(y,.04+.10*(sin(x*9+z*4)*.5+.5)+y*.05,e*e)+sin(k*pi)*.75*(y/2);p.setXYZ(i,x*(1+.10*sin(k*pi)),y2,z2)}p.needsUpdate=true;m.geometry.computeVertexNormals()}}}
