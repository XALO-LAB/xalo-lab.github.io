// Dip Dede: model, göz, kapak, renk ve kollar. Ölçü metre; kök y=0 su yüzeyi, yüz +z.
// makeDede(T,{bas,vapur,kol,goz,basSicak,kolSicak},{kolSayisi:8}) · ilk üçü yüklü GLTF sahnesi, son üçü doku.
// Hiçbir hareket Math.random kullanmaz: aynı t aynı kareyi verir, bu yüzden odadaki herkes aynı kolu aynı yerde görür.
export const S=10,GOZ=3.6,GOZLER=[[-9.2,14.2,14],[9.2,14.2,14]]
const {sin,cos,min,max,PI,exp,sqrt}=Math,sik=(v,a=0,b=1)=>v<a?a:v>b?b:v,yum=(a,b,v)=>{const t=sik((v-a)/(b-a));return t*t*(3-2*t)}
const KOL_V=`uniform vec3 kp[5];uniform vec3 kn;uniform float kk,ku;
vec3 krm(vec3 a,vec3 b,vec3 c,vec3 d,float t){return .5*((2.*b)+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}
vec3 kegri(float u){float s=clamp(u,0.,.9999)*4.;float f=fract(s);if(s<1.)return krm(2.*kp[0]-kp[1],kp[0],kp[1],kp[2],f);if(s<2.)return krm(kp[0],kp[1],kp[2],kp[3],f);if(s<3.)return krm(kp[1],kp[2],kp[3],kp[4],f);return krm(kp[2],kp[3],kp[4],2.*kp[4]-kp[3],f);}
void kbuk(inout vec3 p,inout vec3 n){float u=clamp(p.y/10.,0.,1.);vec3 c=kegri(u),t=normalize(kegri(min(1.,u+.012))-kegri(max(0.,u-.012)));vec3 z=normalize(kn-t*dot(kn,t)),x=cross(t,z);vec2 q=p.xz*kk*(1.+ku*exp(-pow((u-.5)*3.,2.)));p=c+x*q.x+z*q.y;n=normalize(x*n.x+t*n.y+z*n.z);}`
export function makeDede(T,k,{kolSayisi=8,boyunBoy=118}={}){
 const isil=[],g=new T.Group(),bas=new T.Group();g.add(bas);const U={t:{value:0},sicak:{value:0},map2:{value:k.basSicak},nefes:{value:1}},al=(s,n)=>s.getObjectByName(n)
 for(const x of [k.basSicak,k.kolSicak,k.goz,k.deri,k.deriSicak])if(x){x.flipY=false;x.colorSpace=T.SRGBColorSpace;x.anisotropy=8}k.goz.flipY=true
 const deri=(map,map2,ek)=>{const m=new T.MeshPhysicalMaterial({map,roughness:.42,clearcoat:.55,clearcoatRoughness:.28,envMapIntensity:.9,emissive:'#ffffff',emissiveMap:map,emissiveIntensity:0});isil.push(m);m.onBeforeCompile=e=>{Object.assign(e.uniforms,{t:U.t,sicak:U.sicak,nefes:U.nefes,map2:{value:map2}},ek?.u);e.fragmentShader=e.fragmentShader.replace('#include <common>','#include <common>\nuniform float sicak;uniform sampler2D map2;').replace('#include <map_fragment>','vec4 dA=texture2D(map,vMapUv),dB=texture2D(map2,vMapUv);diffuseColor*=mix(dA,dB,sicak);');e.vertexShader=e.vertexShader.replace('#include <common>','#include <common>\nuniform float t,nefes;'+(ek?.g||'')).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+(ek?.n||'')).replace('#include <begin_vertex>','#include <begin_vertex>\n'+(ek?.v||''))};m.customProgramCacheKey=()=>'dede'+(ek?.a||'');return m}
 const ilk=o=>{let r=null;o.traverse(m=>r??=m.isMesh?m:null);return r},hz=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.frustumCulled=false}});return o}
 // ── baş: nefes, sakal salınımı
 const bm=ilk(al(k.bas,'bas')).material.map;bm.anisotropy=8
 const mB=deri(bm,k.basSicak,{a:'b',v:'float bn=smoothstep(1.6,3.,position.y)*nefes;transformed.xz*=1.+bn*.022*sin(t*.85);transformed.y+=bn*.05*sin(t*.85);'}),mK=deri(bm,k.basSicak,{a:'k'}),mS=deri(bm,k.basSicak,{a:'s',v:'float sq=smoothstep(1.,-.2,position.y);transformed.x+=sq*.10*sin(t*1.3+position.x*3.);transformed.z+=sq*.08*sin(t*1.05+position.x*5.);'})
 const P={};for(const [n,m,p] of [['bas',mB,[0,0,0]],['sakal',mS,[0,0,0]],['kapak_sol',mK,[-.92,1.42,1.4]],['kapak_sag',mK,[.92,1.42,1.4]],['altkapak_sol',mK,[-.92,1.42,1.4]],['altkapak_sag',mK,[.92,1.42,1.4]],['kas_sol',mK,[-.42,1.92,1.62]],['kas_sag',mK,[.42,1.92,1.62]]]){const o=hz(al(k.bas,n));o.traverse(q=>{if(q.isMesh)q.material=m});o.position.set(...p).multiplyScalar(S);o.scale.setScalar(S);bas.add(o);P[n]=o}
 // ── göz: iris dokusu + gölgelendiricide yatay bebek (boyu değişir)
 const gg=new T.SphereGeometry(GOZ,64,48);{const p=gg.attributes.position,u=gg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/(2*GOZ)+.5,p.getY(i)/(2*GOZ)+.5)}
 const UB={beb:{value:1}},mG=new T.MeshPhysicalMaterial({map:k.goz,roughness:.12,clearcoat:1,clearcoatRoughness:.04,emissive:'#ffb52e',emissiveIntensity:0,emissiveMap:k.goz});mG.onBeforeCompile=e=>{Object.assign(e.uniforms,UB);e.fragmentShader=e.fragmentShader.replace('#include <common>','#include <common>\nuniform float beb;').replace('#include <map_fragment>',`#include <map_fragment>
 vec2 bq=vMapUv*2.-1.;bq.y+=.10*bq.x*bq.x;float bw=.40+.06*beb,bh=.07+.15*beb;float bd=pow(abs(bq.x)/bw,3.)+pow(abs(bq.y)/bh,2.6);float bk=1.-smoothstep(.86,1.06,bd);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.10,.02),(1.-smoothstep(1.,2.,bd))*.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.006,.005,.012),bk);`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-bk;')}
 const goz=GOZLER.map(p=>{const m=new T.Mesh(gg,mG);m.position.set(...p);m.rotation.order='YXZ';m.castShadow=false;bas.add(m);return m})
 // ── vapur ve üç zincir
 const vapur=new T.Group();vapur.scale.setScalar(S);vapur.add(hz(al(k.vapur,'vapur')));vapur.position.set(1.5,41.8,-9.5);vapur.rotation.set(.10,.30,-.20,'YXZ');bas.add(vapur);const v0={p:vapur.position.clone(),q:vapur.quaternion.clone()}
 vapur.traverse(m=>{if(m.isMesh){m.material.roughness=.6;m.material.map&&(m.material.map.anisotropy=8)}})
 const zg=al(k.vapur,'zincir'),zincir=[[-15.5,43.2,-4,-19.5,31,3],[4,41.6,-5.5,6,36.5,9.2],[17,38.5,-10,20.2,27,-4]].map(([a,b,c,d,e,f])=>{const o=hz(zg.clone()),A=new T.Vector3(a,b,c),D=new T.Vector3(d,e,f),y=D.clone().sub(A),l=y.length();o.position.copy(A);o.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),y.normalize());o.scale.set(S*1.5,l,S*1.5);bas.add(o);return o})
 zg.removeFromParent()
 // ── boyun: bina boyunca denize inen gövde (yalnız deri verilirse)
 let boyun=null;if(k.deri){for(const x of [k.deri,k.deriSicak])x.wrapS=x.wrapT=T.RepeatWrapping;const N=90,H=boyunBoy,p=[];for(let i=0;i<=N;i++){const u=i/N,y=-3-u*(H-3),r=17+3.6*exp(-u*9)+13*Math.pow(u,5)+.55*sin(u*H*.62)+.35*sin(u*H*.23+1);p.push(new T.Vector2(r,y))}const lg=new T.LatheGeometry(p.reverse(),72),uv=lg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*5,uv.getY(i)*H/22);
  boyun=hz(new T.Mesh(lg,deri(k.deri,k.deriSicak,{a:'n',v:'float ny=clamp(-position.y/40.,0.,1.);transformed.xz*=1.+.02*ny*sin(t*.85-position.y*.11);'})));g.add(boyun)}
 // ── kollar
 const km=ilk(al(k.kol,'kol')),kd=km.material.map,kollar=[];kd.anisotropy=8
 for(let i=0;i<kolSayisi;i++){const u={kp:{value:Array.from({length:5},()=>new T.Vector3())},kn:{value:new T.Vector3(0,0,1)},kk:{value:S*.55},ku:{value:0}},ek={a:'kol',u,g:KOL_V,n:'vec3 kP=position;kbuk(kP,objectNormal);',v:'transformed=kP;'},mt=deri(kd,k.kolSicak,ek),m=new T.Mesh(km.geometry,mt);m.frustumCulled=false;m.receiveShadow=true
  const d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});d.onBeforeCompile=e=>{Object.assign(e.uniforms,u);e.vertexShader=e.vertexShader.replace('#include <common>','#include <common>\n'+KOL_V).replace('#include <begin_vertex>','vec3 transformed=position,kN=vec3(0.,1.,0.);kbuk(transformed,kN);')};m.customDepthMaterial=d
  g.add(m);kollar.push({m,p:u.kp.value,n:u.kn.value,kalin:v=>u.kk.value=S*v,sis:v=>u.ku.value=v})}
 // ── yüz
 const D={kapak:[1,1],kas:0,bebek:1,sicak:0,isik:0},iv=new T.Vector3()
 const h={g,bas,boyun,vapur,zincir,kollar,goz,D,P,
  /** gözler dünya noktasına döner (en çok ±32°) */
  bak(w,hiz=1){for(const m of goz){iv.copy(w);bas.worldToLocal(iv).sub(m.position);const y=sik(Math.atan2(iv.x,iv.z),-.56,.56),x=sik(-Math.atan2(iv.y,Math.hypot(iv.x,iv.z)),-.42,.42);m.rotation.y+=(y-m.rotation.y)*hiz;m.rotation.x+=(x-m.rotation.x)*hiz}},
  /** acik: 0 kapalı, 1 açık, 1.25 şaşkın · yan: 0 sol, 1 sağ, yoksa ikisi */
  kapak(a,yan){if(yan==null)D.kapak=[a,a];else D.kapak[yan]=a},
  /** -1 üzgün, 0 düz, 1 kızgın */
  kas(v){D.kas=v},
  bebek(v){UB.beb.value=v},sicak(v){U.sicak.value=v},isik(v){mG.emissiveIntensity=v},
  /** karanlıkta derinin kendi ışığı, yoksa siluet kalır */
  deriIsik(v){for(const m of isil)m.emissiveIntensity=v},
  /** vapur kayması 0..1: başın arkasından denize iner */
  vapurKay(u){const e=u*u*(3-2*u);vapur.position.copy(v0.p);vapur.position.x+=e*34;vapur.position.y-=e*e*44;vapur.position.z+=e*16;vapur.quaternion.copy(v0.q);vapur.rotateZ(-sin(u*PI)*.75+e*.20);vapur.rotateX(-e*.10)},
  kare(t){U.t.value=t;['sol','sag'].forEach((n,i)=>{const a=D.kapak[i];P['kapak_'+n].rotation.x=.62-1.05*a;P['altkapak_'+n].rotation.x=-.10+.62*min(1,a);const q=i?1:-1,o=P['kas_'+n];o.rotation.z=q*(D.kas*.28);o.position.y=19.2+(max(0,a-1)*6)-max(0,D.kas)*1.5+sin(t*.85)*.15})}}
 h.kare(0);return h}
// ═══ kol hareketleri: hepsi t'nin işlevi. kok: su yüzeyindeki dip, hedef: terastaki nokta (kollar g'nin çocuğu, konumlar g'ye göre)
const V3=(a,x,y,z)=>a.set(x,y,z)
/** denizde salınan kol */
export function dinlen(K,kok,t,i=0,boy=34){const a=i*1.7,p=K.p;for(let j=0;j<5;j++){const u=j/4;V3(p[j],kok.x+sin(t*.55+a+u*2.2)*u*u*7+cos(a)*u*4,(kok.y||0)-4+(boy+4)*u*(1-.18*u*(1+sin(t*.4+a))),kok.z+cos(t*.47+a+u*2)*u*u*6)}K.n.set(sin(a)*.5,0,1).normalize();K.kalin(.55)}
/** şaplak. t: olaydan beri saniye. 0–1,1 kalkar · 1,1–1,25 iner · 1,25–4,25 yerde · 5,4'te toplanır. Dönen: 'kalk','in','yer','don','bitti' */
export function saplak(K,kok,h,t,i=0){const p=K.p,kal=yum(0,.9,t),in_=t<1.1?0:sik((t-1.1)/.15),don=yum(4.25,5.4,t),dx=h.x-kok.x,dz=h.z-kok.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,e=in_*in_*(1-don),sar=t>1.25&&t<2?exp(-(t-1.25)*7)*sin((t-1.25)*46):0
 const Y=[[-4,-4],[h.y*.62+6,h.y+3],[h.y+20,h.y+4.2+sar*1.6],[h.y+31,h.y+1.6-sar],[h.y+30,h.y+1.0]],R=[[0,0],[.10,.30],[.05,.62],[.22,.86],[.62,1.12]]
 for(let j=0;j<5;j++){const y=Y[j][0]*kal+(1-kal)*(-4-j*2.0),r=R[j][0]*(1-e)+R[j][1]*e,yy=(y*(1-e)+Y[j][1]*e)*(1-don)+don*(-4-j*2);V3(p[j],kok.x+dx*r*(1-don)+sin(t*2+j)*.5*(1-e),yy,kok.z+dz*r*(1-don))}
 K.n.set(-ux*.2,-.98,-uz*.2).normalize();if(e<.5)K.n.set(ux,.02,uz);K.kalin(.55);K.sis(sar*.12);return t<1.1?'kalk':t<1.25?'in':t<4.25?'yer':t<5.4?'don':'bitti'}
/** süpürme. a'dan b'ye, y yüksekliğinde (alçak: zıpla, yüksek: eğil). 0–1,2 uzanır · 1,2–2,8 süpürür · 3,8'de biter */
export function supur(K,kok,a,b,y,t){const p=K.p,gir=yum(0,1.1,t),u=yum(1.2,2.8,t),cik=yum(2.9,3.8,t),x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,g=gir*(1-cik),w=sin(u*PI);const Q=[[0,-4],[.35,y+7],[.68,y+3.2],[.92,y+.9],[1.12,y+.6]];Q.forEach(([r,yy],j)=>V3(p[j],kok.x+(x-kok.x)*r*g-(b.x-a.x)*.10*w*r*r,yy*g+(1-g)*(-4-j*2),kok.z+(z-kok.z)*r*g));K.n.set(0,-1,.05).normalize();K.kalin(.5);return t<1.2?'uzan':t<2.8?'supur':t<3.8?'don':'bitti'}
/** kapma. h: oyuncunun yeri. 0–0,9 uzanır, 0,9–1,3 sarar, 2,8'de 25 m yukarıda. tut: elde tutulan nokta (oyuncuyu buraya koy) */
export function kap(K,kok,h,t,tut){const p=K.p,uz=yum(0,.9,t),yuk=yum(1.3,2.8,t),sal=yuk*sin(t*1.1)*2.4,x=h.x+(kok.x-h.x)*.25*yuk+sal,y=h.y+1+25*yuk+yuk*sin(t*1.7),z=h.z+(kok.z-h.z)*.35*yuk;const X=(r,yy)=>[kok.x+(x-kok.x)*r,yy,kok.z+(z-kok.z)*r];const Q=[X(0,-4),X(.18,y*.55+4),X(.55,y+7-2*yuk),X(.98,y+2.2)];Q.forEach((q,j)=>V3(p[j],q[0]*1,q[1]*uz+(1-uz)*(-4-j*2),q[2]));V3(p[4],x+1.6*cos(t*.6),(y-1.6)*uz+(1-uz)*-12,z+1.4);K.n.set(0,-.6,.8).normalize();K.kalin(.45);tut?.set(x,y,z);return t<.9?'uzan':t<1.3?'sar':t<2.8?'kaldir':'tut'}
/** sekiz kolun dibi: önde iki gözün önü boş kalır. KOK denizdeyken, KOKB binaya tırmanmışken (kollar etekten çıkar) */
const kokY=(a,k,y)=>({x:Math.sin(a*Math.PI/180)*31*k,y,z:Math.cos(a*Math.PI/180)*27*k-3})
export const KOK=[-150,-115,-82,-52,52,82,115,150].map(a=>kokY(a,1,0)),KOKB=[-150,-115,-82,-52,52,82,115,150].map(a=>kokY(a,.60,2))
