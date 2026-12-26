// Eşya saklambacı: herhangi bir eşyaya göz ve ayak takar. Durum = hareket:
//   yürürken ayak ve göz çıkar, durunca .8 sn içinde kapanır ve eşya TAMAMEN kıpırtısız kalır.
// const k=makeKilik(T,parca,model)   parca: sakla.glb içindeki goz_ak, goz_bebek, goz_kapak, ayak  · model: zemine oturmuş, sahnedeki ölçüsünde eşya (kopyası)
// scene.add(k.g); her kare: k.kare(dt,hiz,yerde)   k.bak(x,y) göz bebeği -1..1   k.ses() nefes alıp öter   k.darbe(dx,dz) ezilir, gözler fırlar   k.kacis(true) sürekli ayakta
// Ön yüz -z (oyunun yönü). İşin tamamı geometri paylaşır; eşya başına 8 çizim ekler, kapalıyken 0.
const {sin,cos,min,max,abs,PI:pi,exp,hypot}=Math,kis=(v,a,b)=>min(b,max(a,v)),yum=x=>x*x*(3-2*x)
// eşyanın ortalama rengi: göz kapağı eşyadan yapılmış görünsün
export function ortRenk(T,o){const c=new T.Color(0,0,0);let n=0;o.traverse(m=>{if(!m.isMesh)return;for(const q of [m.material].flat()){const k=q.color?.clone()||new T.Color(1,1,1),i=q.map?.image;if(i&&i.width)try{const s=document.createElement('canvas');s.width=s.height=4;const g=s.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,4,4);const d=g.getImageData(0,0,4,4).data;let r=0,e=0,b=0;for(let j=0;j<64;j+=4){r+=d[j];e+=d[j+1];b+=d[j+2]}k.multiply(new T.Color().setRGB(r/4080,e/4080,b/4080,T.SRGBColorSpace))}catch{}const w=m.geometry.attributes.position.count;c.add(k.multiplyScalar(w));n+=w}});return n?c.multiplyScalar(1/n):c.set('#999')}
export function makeKilik(T,P,model,o={}){
 const g=new T.Group(),don=new T.Group(),ic=new T.Group();g.add(don);don.add(ic);ic.add(model);model.updateMatrixWorld(true)
 const B=new T.Box3().setFromObject(model),W=B.max.x-B.min.x,H=B.max.y-B.min.y,D=B.max.z-B.min.z,X=(B.min.x+B.max.x)/2,Z=(B.min.z+B.max.z)/2
 // yüz nereye? ince uzun eşyada göz geniş yüze gelsin diye yan da denenir: o.yan
 const s=kis(min(W,H*1.1)*.17,.022,.17)/.055,a=kis(hypot(W,D)*.42+H*.05,.40,1.5),BAC=.17*a
 const isin=new T.Raycaster(),yuz=(x,y)=>{isin.set(new T.Vector3(x,y,B.min.z-1),new T.Vector3(0,0,1));isin.far=D+2;return isin.intersectObject(model,true)[0]||null}
 // en düz yüksekliği ara: iki göz de değsin, derinlikleri yakın olsun, üste yakın olsun
 let en=null;for(const f of [.78,.7,.62,.54,.46,.86,.94,.38,.3])for(const e of [1.25,1.0,.8,1.6]){const y=B.min.y+H*f,d=.055*s*e,A=yuz(X-d,y),C=yuz(X+d,y);if(!A||!C)continue;const p=abs(A.point.z-C.point.z)/(.05*s)+abs(f-.72)*2.2+(A.point.z+C.point.z-2*B.min.z)/D*2.0+abs(e-1.25)*.5;if(!en||p<en.p)en={p,y,d,z:min(A.point.z,C.point.z)}}
 en??={y:B.min.y+H*.7,d:.06*s,z:B.min.z}
 const renk=ortRenk(T,model),kap=P.goz_kapak.material.clone();kap.color.copy(renk).multiplyScalar(1.12);
 const gz=[-1,1].map(q=>{const e=new T.Group(),k=(m,mt)=>{const n=new T.Mesh(m.geometry,mt||m.material);n.castShadow=true;return n},ak=k(P.goz_ak),be=k(P.goz_bebek),kp=k(P.goz_kapak,kap);e.add(ak,be,kp);e.position.set(X+q*en.d,en.y,en.z);e.rotation.y=pi;e.userData={be,kp,q};ic.add(e);return e})
 // ayak yeri: eşyanın altının en alçak ve en geniş olduğu yer (saksı, lamba, kanepe hepsinde bacak alta değer)
 const altY=(x,z)=>{isin.set(new T.Vector3(x,B.min.y-.5,z),new T.Vector3(0,1,0));isin.far=H+1;const h=isin.intersectObject(model,true)[0];return h?h.point.y-B.min.y:null}
 let yer=null;for(const p of [.42,.34,.27,.2,.14,.09,.05])for(const zf of D>.5?[.2,.32,.5]:[.35,.5]){const x=W*p,z=B.min.z+D*zf,h1=altY(X-x,z),h2=altY(X+x,z);if(h1===null||h2===null)continue;const c=max(h1,h2)*2.2+abs(p-.27)*W*.9+zf*D*.15;if(!yer||c<yer.c)yer={c,x,z,h:max(h1,h2)}}
 yer??={x:.05*a,z:Z,h:0};const adim=max(yer.x,.055*a),AZ=yer.z,alt=[yer.h,yer.h]
 const ay=[-1,1].map(q=>{const m=new T.Mesh(P.ayak.geometry,P.ayak.material);m.castShadow=true;m.userData.q=q;don.add(m);return m})
 // bacak: ayak bileğinden eşyanın altına kadar uzar (kanepe, masa gibi altı boş eşyada)
 const bg=makeKilik.bg??=new T.CylinderGeometry(.030,.030,1,14).translate(0,.5,0),bm=makeKilik.bm??=new T.MeshStandardMaterial({color:'#e9bd97',roughness:.75}),bc=[-1,1].map(()=>{const m=new T.Mesh(bg,bm);m.castShadow=true;don.add(m);return m})
 const S={ayak:0,goz:0,faz:0,dur:9,ses:-1,vur:-1,vx:0,vz:0,bx:0,by:0,kx:0,ky:0,kac:false,hiz:0}
 function kare(dt,hiz=0,yerde=true){
  dt=min(dt,.05);S.hiz+=(hiz-S.hiz)*min(1,dt*12);const yur=hiz>.12||S.kac;S.dur=yur?0:S.dur+dt
  const ha=yur||S.dur<.35?1:0,hg=yur||S.dur<.6||S.ses>=0||S.vur>=0?1:0;S.ayak=kis(S.ayak+(ha?dt/.16:-dt/.22),0,1);S.goz=kis(S.goz+(hg?dt/.12:-dt/.2),0,1)
  const A=yum(S.ayak),G=yum(S.goz),v=S.hiz;S.faz+=dt*(2.2+v*2.5)/Math.sqrt(a)*(v>.05?1:0);const f=S.faz*pi,g1=min(1,v/2),y0=A*BAC*(.9+.1*abs(cos(f))*g1)
  // ayaklar: biri havada biri yerde
  ay.forEach((m,i)=>{const q=m.userData.q,u=f+(q>0?pi:0),kal=max(0,sin(u))*.10*a*g1,ile=cos(u)*.13*a*g1;m.visible=A>.01;m.scale.setScalar(a*(.35+.65*A));m.position.set(X+q*adim,kal-(1-A)*.05*a+(yerde?0:-.03*a),AZ+ile);const b=bc[i],by=m.position.y+.17*m.scale.x,L=alt[i]+y0+.02-by;b.visible=m.visible&&L>.01;b.scale.set(m.scale.x,max(.01,L),m.scale.x);b.position.set(m.position.x,by,m.position.z);b.rotation.x=-ile/max(.2,L)*.6;m.rotation.set(yerde?-max(0,sin(u))*.5*g1:.5,pi+q*-.12,0)})
  // gövde: kalkar, sallanır, durunca oturur
  let sy=1,sx=1,ex=0,ey=0,rx=0,rz=sin(f)*.075*g1*A,y=y0;rx=-g1*.05*A
  if(!ha&&S.ayak>0&&S.ayak<1){const p=sin(S.ayak*pi);sy-=.05*p;sx+=.03*p}
  if(S.ses>=0){S.ses+=dt;const t=S.ses;if(t<.55){const p=yum(t/.55);sy+=.10*p;sx+=.07*p}else if(t<1.1){const p=exp(-(t-.55)*7)*cos((t-.55)*30);sy+=.16*p*-1;sx+=.10*p}else S.ses=-1}
  if(S.vur>=0){S.vur+=dt;const t=S.vur;if(t<.7){const p=exp(-t*6)*cos(t*26);sy-=.30*p;sx+=.20*p;const w=exp(-t*5)*sin(min(1,t*12)*pi/2);rx+=S.vz*.30*w;rz+=-S.vx*.30*w}else S.vur=-1}
  ic.position.y=y;ic.scale.set(sx,sy,sx);ic.rotation.set(rx,0,rz)
  // gözler: kapak yukarı açılır, bebek bakar, darbede büyür
  S.kx+=(S.bx-S.kx)*min(1,dt*14);S.ky+=(S.by-S.ky)*min(1,dt*14);const kr=S.kirp=(S.kirp??2)-dt;if(kr<0)S.kirp=2+((S.faz*7.3)%1)*2.5;const kirp=kr<.14?1-abs(kr/.07-1):0,bu=S.vur>=0?1+.5*exp(-S.vur*4):1
  gz.forEach(e=>{e.visible=G>.01;const {be,kp}=e.userData;e.scale.set(s*bu,s*bu,s*bu*(.12+.88*G));be.rotation.set(S.ky*-.42,S.kx*.5,0);kp.visible=S.vur<0;kp.rotation.x=-2.55*G*(1-kirp)*(S.vur>=0?1.05:.86)})
 }
 kare(0) // ilk karede ayak ve bacak yerine otursun, açık kalmasın
 return {g,kare,boy:{W,H,D},goz:{s,...en},S,bak(x,y){S.bx=kis(x,-1,1);S.by=kis(y,-1,1)},ses(){S.ses=0},darbe(dx=0,dz=1){S.vur=0;S.vx=dx;S.vz=dz},kacis(v){S.kac=v},sil(){g.removeFromParent();kap.dispose()}}
}
