
import * as T from './three.js'
import {shell,mergeG,geom,ss,mix,g2,rnd} from './tailor.js'
import {headOf} from './wardrobe.js'
// ═══════════════ v15 berber: saç ve sakal, kafa derisinden tutam tutam uzatılır ═══════════════
const V=T.Vector3,{abs,min,max,sin,cos,PI:pi,hypot,atan2,sqrt}=Math
// [kimlik, ad, hazır model (varsa)]
export const HAIRS=[['','Kel'],['ucnumara','Üç numara'],['fade','Fade'],['dagin','Dağınık'],['SimpleParted','Yandan ayrık','Hair_SimpleParted'],['geriye','Geriye taralı'],['perdeli','Perdeli'],['kivircik','Kıvırcık fade'],['afro','Afro'],['mullet','Mullet'],['mantopuz','Man bun'],['orgu','Örgü'],['rasta','Rasta'],['kut','Küt'],['dalgali','Dalgalı uzun'],['atkuyrugu','At kuyruğu'],['Long','Düz uzun','Hair_Long'],['Buns','Topuz','Hair_Buns']]
export const BEARDS=[['','Yok'],['kirli','Kirli sakal'],['biyik','Bıyık'],['keci','Keçi sakal'],['kisa','Kısa sakal'],['Beard','Dolgun sakal']]
const cache=new Map(),memo=(k,fn)=>{if(!cache.has(k))cache.set(k,fn());return cache.get(k)}
// kafa derisi: yöne göre yarıçap
function scalpOf(B){return memo('sc'+B.key,()=>{const H=headOf(B),C=new V(0,H.top-.088,H.cz),pts=[];for(let i=0;i<B.P.length;i++)if(B.Q[i].y>1.6){const d=B.P[i].clone().sub(C),r=d.length();pts.push([d.divideScalar(r),r])}
 const R=dir=>{let s=0,w=0;for(const [d,r] of pts){const k=d.dot(dir);if(k>.985){const q=(k-.985)**2;s+=q*r;w+=q}}return w?s/w:.09}
 const NA=40,NE=24,grid=new Float32Array(NA*(NE+1));for(let e=0;e<=NE;e++)for(let a=0;a<NA;a++){const el=(e/NE-.5)*pi,az=a/NA*2*pi;grid[e*NA+a]=R(new V(sin(az)*cos(el),sin(el),cos(az)*cos(el)))}
 const rad=d=>{const el=(Math.asin(max(-1,min(1,d.y)))/pi+.5)*NE,az=((atan2(d.x,d.z)/(2*pi)*NA)%NA+NA)%NA,e=min(NE-1,Math.floor(el)),a=Math.floor(az),f=el-e,h=az-a,g=(x,y)=>grid[y*NA+x%NA];return mix(mix(g(a,e),g(a+1,e),h),mix(g(a,e+1),g(a+1,e+1),h),f)}
 return {H,C,rad}})}
// saç çizgisi: azimuta göre alt sınır (kafa tepesinden aşağı, metre). 0 ön, 90 yan, 180 arka
const line=(az,{nape=.168,side=.112,front=.052}={})=>{const a=abs(az)*180/pi,K=[[0,front],[32,front+.004],[52,.075],[70,side],[96,side+.008],[112,.118],[135,nape-.012],[180,nape]];let i=0;while(i<K.length-2&&a>K[i+1][0])i++;return mix(K[i][1],K[i+1][1],ss(K[i][0],K[i+1][0],a))}
const field=(B,o)=>{const {H}=scalpOf(B),qt=B.norm(new V(0,H.top,0)).y;return q=>q.y<1.55?-1:q.y-qt+line(atan2(q.x,q.z-H.cz),o)}
function clumps(B,o){
 const {H,C,rad}=scalpOf(B),pos=[],nor=[],col=[],ix=[],up=new V(0,1,0),n=o.n,S=o.sides||4,K=o.seg||8,gold=pi*(3-sqrt(5)),d=new V(),p=new V()
 const total=n*2.2
 for(let i=0;i<total;i++){
  const y=1-(i+.5)/total*1.72,r=sqrt(max(0,1-y*y)),az=((i*gold+pi)%(2*pi)+2*pi)%(2*pi)-pi;d.set(sin(az)*r,y,cos(az)*r);const R0=rad(d);p.copy(C).addScaledVector(d,R0)
  const drop=H.top-p.y,edge=line(az,o.line)-drop;if(edge<.002)continue
  if(o.where&&!o.where(p,az,drop,edge))continue
  const L=o.len(p,az,drop,edge)*(.82+rnd()*.36);if(L<.004)continue
  const w=(o.width||.009)*(.75+rnd()*.5)*(o.widthAt?o.widthAt(p,az,drop):1),dir=o.flow(p.clone(),az,drop,d).normalize(),lift=o.lift??.3
  dir.addScaledVector(d,-dir.dot(d)).normalize().multiplyScalar(1-lift).addScaledVector(d,lift).normalize()
  const q=p.clone().addScaledVector(d,-.002),pts=[q.clone()],ds=L/K,ph=rnd()*6.28,hx=(rnd()-.5)*(o.mess||0),hz=(rnd()-.5)*(o.mess||0),e=new V(),cu=o.curl||0,cf=o.curlF||9
  dir.x+=hx;dir.z+=hz;dir.normalize()
  for(let k=1;k<=K;k++){dir.y-=(o.grav??.25)*(k/K+.3)*.6;if(o.steer)o.steer(dir,q,k/K,p);dir.normalize();e.copy(dir).multiplyScalar(ds);if(cu){const a=ph+k/K*cf,s1=new V().crossVectors(dir,d).normalize(),s2=new V().crossVectors(dir,s1);e.addScaledVector(s1,cos(a)*cu).addScaledVector(s2,sin(a)*cu)}
   q.add(e);const v=q.clone().sub(C),rr=v.length(),vn=v.clone().divideScalar(rr),lim=rad(vn)+(o.gap??.004)+w*.25
   if(vn.y>-.75&&rr<lim)q.copy(C).addScaledVector(vn,lim)
   else if(q.y<C.y-.06){const nr=hypot(q.x,q.z+.03);if(nr<.075&&q.y>B.L.neck_01-.01){q.x*=.078/nr;q.z=-.03+(q.z+.03)*.078/nr}else if(q.y<=B.L.neck_01+.0){ // omuz ve sırt
     const lim2=o.back??.115;if(q.z<0&&q.z>-lim2&&abs(q.x)<.2)q.z=-lim2;if(q.z>0&&q.z<.09&&abs(q.x)<.16)q.z=.095}}
   pts.push(q.clone())}
  const b0=pos.length/3,root=.62+.16*rnd(),tip=o.tip||1.12
  for(let k=0;k<=K;k++){const t=k/K,a=pts[max(0,k-1)],b=pts[min(K,k+1)],tn=b.clone().sub(a).normalize(),out=pts[k].clone().sub(C).setY((pts[k].y-C.y)*.6).normalize();out.addScaledVector(tn,-out.dot(tn)).normalize();const sd=new V().crossVectors(tn,out),ww=w*(o.round?(t>.9?.6:1):(1-.78*t**1.7))*(.75+.5*min(1,t*4)),th=o.round?ww:ww*(o.thick||.5)
   for(let s=0;s<S;s++){const a_=s/S*2*pi,c=cos(a_),u=sin(a_);pos.push(pts[k].x+sd.x*c*ww+out.x*u*th,pts[k].y+sd.y*c*ww+out.y*u*th,pts[k].z+sd.z*c*ww+out.z*u*th);const nn=sd.clone().multiplyScalar(c/ww).addScaledVector(out,u/th).normalize().addScaledVector(out,.5).normalize();nor.push(nn.x,nn.y,nn.z);const v=mix(root,tip,t)*(u<-.3?.72:1);col.push(v,v,v)}
   if(k)for(let s=0;s<S;s++){const a0=b0+(k-1)*S+s,a1=b0+(k-1)*S+(s+1)%S,c0=a0+S,c1=a1+S;ix.push(a0,c0,a1,a1,c0,c1)}}
 }
 return pack(B,pos,nor,ix,col)
}
function pack(B,pos,nor,ix,col,ai=3){const n=pos.length/3,h=B.idx('Head'),sj=new Array(n*4).fill(0),sw=new Array(n*4).fill(0);for(let i=0;i<n;i++){sj[i*4]=h;sw[i*4]=1}const g=geom(pos,nor,new Array(n*2).fill(0),sj,sw,ix);g.setAttribute('color',new T.Float32BufferAttribute(col,ai));return g}
const paint=(g,fn)=>{const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++)c.push(...fn(p.getX(i),p.getY(i),p.getZ(i)));g.setAttribute('color',new T.Float32BufferAttribute(c,c.length/p.count));return g}
// kafa derisi kaplaması; alpha(drop,az) ile kenarda seyrelir (fade)
const cap=(B,o,off,alpha)=>paint(shell(B,{f:field(B,o),off:()=>off,smooth:3,rim:.001}),(x,y,z)=>{const {H}=scalpOf(B),az=atan2(x,z-H.cz),dr=H.top-y,e=line(az,o)-dr;return [.62,.62,.62,alpha?alpha(dr,az,e):ss(-.001,.010,e)]})
const back=(p)=>new V(p.x*.35,.02,-1),down=p=>new V(p.x*.5,-1,-.1)
const bun=(B,x,y,z,r,sq=1)=>{const g=[],n=26;for(let i=0;i<n;i++){const a=i/n*pi*2*3.0,t=i/n;const s=new T.TorusGeometry(r*(.42+.45*abs(sin(i*2.4))),r*.17,5,14,pi*1.3);s.applyMatrix4(new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(a*1.7,a,t*5)),new V(1,1,sq)));const c=[];for(let k=0;k<s.attributes.position.count;k++){const v=.75+.35*abs(sin(i*1.7));c.push(v,v,v)}g.push(pack(B,[...s.attributes.position.array],[...s.attributes.normal.array],[...s.index.array],c))}return joinC(g)}
function joinC(list){const g=mergeG(list.map(x=>[x,0])),c=[];const four=list.some(x=>x.attributes.color.itemSize===4);for(const x of list){const a=x.attributes.color;for(let i=0;i<a.count;i++){c.push(a.getX(i),a.getY(i),a.getZ(i));if(four)c.push(a.itemSize===4?a.getW(i):1)}}g.clearGroups();g.setAttribute('color',new T.Float32BufferAttribute(c,four?4:3));return g}
const fadeA=(lo,hi,mn=0)=>(dr,az)=>{const a=abs(az),s=ss(.5,.95,a);return mix(1,mn+(1-mn)*(1-ss(lo,hi,dr)),s)}
const part=side=>(p,az,dr)=>new V((p.x>side?1:-1)*(1-.75*ss(.05,.12,dr)),-.25-.8*ss(.05,.12,dr),.12-.4*ss(.4,1.6,abs(az)))
const STY={
 ucnumara:B=>({cap:cap(B,{},.0022,(d,a,e)=>.86*ss(0,.014,e)),hash:1}),
 fade:B=>({cap:cap(B,{},.0024,(d,a,e)=>ss(0,.012,e)*fadeA(.050,.135,.10)(d,a)),hash:1,hair:clumps(B,{n:560,width:.0075,seg:5,where:(p,a,d)=>d<.052,len:(p,a,d)=>.030*(1-ss(.03,.06,d))+.012+.012*ss(0,.06,p.z),flow:p=>new V(p.x*2+.35,.3,.9),lift:.42,mess:.7,grav:.12})}),
 dagin:B=>({cap:cap(B,{},.004),hair:clumps(B,{n:640,width:.0108,seg:6,len:(p,a,d)=>mix(.062,.030,ss(.03,.12,d))*(abs(a)>2.3?.9:1),flow:(p,a,d)=>a>-1&&a<1&&d<.09?new V(p.x*1.6+.5,.1,1):new V(p.x*1.6,-.7,-.45),lift:.38,mess:.85,grav:.28,tip:1.2})}),
 geriye:B=>({cap:cap(B,{},.004,(d,a,e)=>ss(0,.012,e)*fadeA(.07,.15,.35)(d,a)),hash:1,hair:clumps(B,{n:640,width:.0085,seg:8,where:(p,a,d)=>d<.085||abs(a)>2.2,len:(p,a,d)=>.085*(1-.55*ss(.03,.13,d)),flow:back,lift:.16,mess:.16,grav:.18,tip:1.15,gap:.006})}),
 perdeli:B=>({cap:cap(B,{},.004),hair:clumps(B,{n:600,width:.0112,seg:8,len:(p,a,d)=>abs(a)<1.5&&d<.07?.098:mix(.075,.03,ss(.05,.15,d)),flow:part(0),lift:.30,mess:.25,grav:.34,steer:(v,q,t)=>{if(q.z>.02)v.z-=.10*t},tip:1.18})}),
 kivircik:B=>({cap:cap(B,{},.0028,(d,a,e)=>ss(0,.012,e)*fadeA(.055,.14,.12)(d,a)),hash:1,hair:clumps(B,{n:480,width:.0072,seg:10,round:1,where:(p,a,d)=>d<.066,len:(p,a,d)=>.055*(1-.4*ss(.03,.07,d)),flow:p=>new V(p.x*2,.4,p.z>0?.9:-.4),lift:.62,mess:.9,grav:.10,curl:.0065,curlF:13,tip:1.2})}),
 afro:B=>({cap:cap(B,{},.006),hair:clumps(B,{n:760,width:.0105,seg:7,sides:4,round:1,len:(p,a,d,e)=>.070*ss(-.01,.03,e)+.012,flow:p=>new V(p.x,.2,p.z),lift:.94,mess:.25,grav:-.02,curl:.006,curlF:15,tip:1.15})}),
 mullet:B=>({cap:cap(B,{},.004),hair:clumps(B,{n:640,width:.0108,seg:7,len:(p,a,d)=>abs(a)>2.0?.055+.10*ss(.02,.14,d):abs(a)>1.0?.028:.048,flow:(p,a,d)=>abs(a)>1.6?new V(p.x*1.3,-1,-.35):new V(p.x*1.5+.2,.1,.8),lift:.3,mess:.5,grav:.3,tip:1.2})}),
 mantopuz:B=>{const {H}=scalpOf(B),b=new V(0,H.top-.028,H.cz-H.hd-.022);return {cap:cap(B,{},.0045,(d,a,e)=>ss(0,.012,e)*fadeA(.09,.16,.30)(d,a)),hash:1,hair:joinC([clumps(B,{n:560,width:.0075,seg:8,where:(p,a,d)=>d<.10,len:p=>max(.02,p.distanceTo(b)*1.12),flow:p=>b.clone().sub(p),lift:.05,mess:.05,grav:0,gap:.005,steer:(v,q)=>v.lerp(b.clone().sub(q).normalize(),.45)}),bun(B,b.x,b.y,b.z,.030)])}},
 orgu:B=>{const {H,C,rad}=scalpOf(B),pos=[],nor=[],col=[],ix=[],d=new V();for(let r=-4;r<=4;r++){const x=r*.0165;let pts=[];for(let k=0;k<=46;k++){const t=k/46,el=mix(.62,-.95,t)+pi/2*0,ph=mix(.55,pi+.62,t);d.set(x/.085*(1-.25*ss(.6,1,t)),sin(ph),cos(ph)).normalize();const q=C.clone().addScaledVector(d,rad(d)+.0035);if(q.y<H.top-.165)break;pts.push(q)}
   const last=pts[pts.length-1];for(let k=1;k<=16;k++)pts.push(new V(last.x*(1+.2*k/16),last.y-k*.0085,last.z-.006-.012*sin(k/16*pi*.5)))
   const c=new T.CatmullRomCurve3(pts),M=70;for(let k=0;k<=M;k++){const p=c.getPointAt(k/M),t=c.getTangentAt(k/M),sd=new V(1,0,0).addScaledVector(t,-t.x).normalize(),o=new V().crossVectors(t,sd).normalize();if(o.dot(p.clone().sub(C))<0)o.negate();const b0=pos.length/3,w=.0066*(1+.22*sin(k*1.55))*(k>M-3?.6:1),off=.0022*sin(k*.78);for(let s=0;s<6;s++){const a=s/6*2*pi;pos.push(p.x+(sd.x*(cos(a)*w+off)+o.x*sin(a)*w*.75),p.y+(sd.y*(cos(a)*w+off)+o.y*sin(a)*w*.75),p.z+(sd.z*(cos(a)*w+off)+o.z*sin(a)*w*.75));nor.push(sd.x*cos(a)+o.x*sin(a),sd.y*cos(a)+o.y*sin(a),sd.z*cos(a)+o.z*sin(a));const v=.72+.38*abs(sin(k*.78));col.push(v,v,v)}if(k)for(let s=0;s<6;s++){const a=b0-6+s,b=b0-6+(s+1)%6;ix.push(a,a+6,b,b,a+6,b+6)}}}
  return {cap:cap(B,{},.0020,(dr,a,e)=>.55*ss(0,.012,e)),hash:1,hair:pack(B,pos,nor,ix,col)}},
 rasta:B=>({cap:cap(B,{},.005),hair:clumps(B,{n:120,width:.0082,seg:14,sides:6,round:1,len:(p,a,d)=>abs(a)<.7?.13:.22,flow:(p,a)=>new V(p.x*1.2,-.8,abs(a)<1?.2:-.5),lift:.16,mess:.25,grav:.7,curl:.0016,curlF:16,tip:1.25,steer:(v,q)=>{if(q.z>.03&&abs(q.x)<.066)v.x+=Math.sign(q.x||1)*.5;else if(q.y<C_(B))v.x*=.6}})}),
 kut:B=>({cap:cap(B,{nape:.150},.005),hair:clumps(B,{n:700,width:.0135,seg:7,len:(p,a,d)=>abs(a)<.62&&d<.075?.058+.018*(1-ss(0,.06,d)):max(.02,.205-d),flow:(p,a,d)=>abs(a)<.62?new V(p.x*.5,-.35,1):down(p),lift:.09,mess:.08,grav:.60,tip:1.12,gap:.006,steer:(v,q)=>{if(q.z>.05&&abs(q.x)<.065&&q.y<C_(B)-.03)v.x+=Math.sign(q.x||1)*.5;else if(q.y<C_(B))v.x*=.55}})}),
 dalgali:B=>({cap:cap(B,{},.005),hair:clumps(B,{n:640,width:.0145,seg:11,len:(p,a,d)=>abs(a)<1?.24:.30,flow:part(.012),lift:.10,mess:.14,grav:.62,curl:.0032,curlF:15,tip:1.25,gap:.007,steer:(v,q,t)=>{if(q.z>.045&&abs(q.x)<.070&&q.y<C_(B)+.05)v.x+=Math.sign(q.x||1)*.45;else if(q.y<C_(B)-.02)v.x*=.6}})}),
 atkuyrugu:B=>{const {H}=scalpOf(B),b=new V(0,H.top-.035,H.cz-H.hd-.012);return {cap:cap(B,{},.005),hair:joinC([clumps(B,{n:700,width:.0075,seg:8,len:p=>max(.02,p.distanceTo(b)*1.10),flow:p=>b.clone().sub(p),lift:.05,mess:.05,grav:0,gap:.005,steer:(v,q)=>v.lerp(b.clone().sub(q).normalize(),.45)}),tail(B,b,.27)])}}
}
const C_=B=>scalpOf(B).C.y
function tail(B,b,L){const pos=[],nor=[],col=[],ix=[],n=64,K=14,S=5;for(let i=0;i<n;i++){const a=i/n*2*pi*7.3,r=.018*sqrt(i/n),q=new V(b.x+cos(a)*r,b.y+sin(a)*r,b.z),v=new V(cos(a)*.25,.35+sin(a)*.2,-1).normalize(),pts=[q.clone()],len=L*(.75+rnd()*.35);for(let k=1;k<=K;k++){v.y-=.26;v.x*=.86;v.z+=.05*(k/K);v.normalize();q.addScaledVector(v,len/K);if(q.z>-.118&&q.y<B.L.neck_01+.02)q.z=-.118;q.x+=.0018*sin(k*.9+i);pts.push(q.clone())}
  const b0=pos.length/3;for(let k=0;k<=K;k++){const t=k/K,tn=pts[min(K,k+1)].clone().sub(pts[max(0,k-1)]).normalize(),sd=new V(1,0,0).addScaledVector(tn,-tn.x).normalize(),o=new V().crossVectors(sd,tn),w=.0085*(1-.8*t**2)*(.6+.6*min(1,t*3));for(let s=0;s<S;s++){const e=s/S*2*pi;pos.push(pts[k].x+sd.x*cos(e)*w+o.x*sin(e)*w*.6,pts[k].y+sd.y*cos(e)*w+o.y*sin(e)*w*.6,pts[k].z+sd.z*cos(e)*w+o.z*sin(e)*w*.6);nor.push(sd.x*cos(e)+o.x*sin(e),sd.y*cos(e)+o.y*sin(e),sd.z*cos(e)+o.z*sin(e));const c=mix(.7,1.18,t);col.push(c,c,c)}if(k)for(let s=0;s<S;s++){const x=b0+(k-1)*S+s,y=b0+(k-1)*S+(s+1)%S;ix.push(x,x+S,y,y,x+S,y+S)}}}
 const t=new T.TorusGeometry(.0175,.0055,8,20);t.translate(b.x,b.y,b.z-.004);const c=[];for(let i=0;i<t.attributes.position.count;i++)c.push(.15,.15,.16);return joinC([pack(B,pos,nor,ix,col),pack(B,[...t.attributes.position.array],[...t.attributes.normal.array],[...t.index.array],c)])}
// şapka altında saç: yalnız şapka kenarının altında kalan tutamlar
export function makeHair(B,id,color,hat){
 if(!id||!STY[id])return []
 const s=memo('h'+B.key+id,()=>STY[id](B)),{H}=scalpOf(B),yb=H.top-.058
 const mat=(o)=>new T.MeshStandardMaterial({color,vertexColors:true,roughness:.62,side:T.DoubleSide,...o}),out=[]
 const trim=g=>!hat?g:memo(g.uuid+'hat',()=>{const p=g.attributes.position,ix=g.index.array,o=[];for(let t=0;t<ix.length;t+=3)if(p.getY(ix[t])<yb&&p.getY(ix[t+1])<yb&&p.getY(ix[t+2])<yb)o.push(ix[t],ix[t+1],ix[t+2]);const n=g.clone();n.setIndex(o);return n})
 if(s.cap)out.push({geo:trim(s.cap),mat:mat({alphaHash:true,roughness:.85}),kind:'hair'})
 if(s.hair)out.push({geo:trim(s.hair),mat:mat(),kind:'hair'})
 return out
}
// ═══════════════ v17 sakal: ölçüler kafanın kendisinden (ağız göz hizasının 7,9 cm altında) ═══════════════
// h: göz hizasından aşağı, a: yüz ortasından yana, z: öne. Dönüş 0..1 kıl yoğunluğu.
const BZ=.002,UW=.56,UH=.17
const lips=(a,h)=>(a/.0305)**2+((h-.0805)/.0092)**2
function beardAt(id,a,h,z){
 const ph=atan2(a,z-BZ)*180/pi
 // bıyık: burun altından dudak üstüne, uçlara doğru incelir ve hafif iner
 const mu=max(0,min(1,a/.036)),mTop=.0615+.0045*mu,mBot=.0722+.0075*mu*mu,must=ss(mTop-.002,mTop+.002,h)*(1-ss(mBot-.0005,mBot+.0025,h))*(1-ss(.031,.037,a))*(id==='kirli'?.85:.75+.25*ss(.0008,.003,a))
 if(id==='biyik')return must*ss(.95,1.25,lips(a,h))
 // çene altı sınırı: önde gırtlağa inmez, arkada çene köşesinde biter
 const low=mix(.090,.1262,ss(-.012,.050,z)),under=1-ss(low-.004,low+.002,h),lip=ss(.95,1.3,lips(a,h))
 if(id==='keci'){const chin=(1-ss(.0225+.006*ss(.115,.095,h),.030+.006*ss(.115,.095,h),a))*ss(.0905,.0945,h),link=(1-ss(.0045,.0065,abs(a-.0365)))*ss(.066,.071,h)*(1-ss(.098,.106,h));return max(must,chin,link)*lip*under}
 // yanak çizgisi: favoriden ağız köşesine yumuşak kavis
 const cheek=mix(.0675,.036,ss(26,66,ph))+.004*sin(ss(26,66,ph)*pi),side=ss(cheek-.002,cheek+.005,h)*ss(20,27,ph+max(0,h-.074)*1400)
 const burn=ss(64,69,ph)*(1-ss(84,88,ph))*ss(-.004,.004,h),jaw=max(side*(1-ss(86,92,ph)),burn),chin=ss(.0915,.0955,h)*(1-.0*a)
 const patch=(1-ss(.006,.010,a))*ss(.0890,.0915,h)
 return max(must,jaw,chin,patch)*lip*under}
function beardTex(id){return memo('bt'+id,()=>{
 const W=1400,H=836,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),R=.081,k=id==='Beard'||id==='kisa'?'tam':id==='kirli'?'kirli':id
 const zof=ph=>BZ+cos(ph)*R,at=(x,y)=>{const ph=(x/W-.5)*UW*2*pi,h=y/H*UH-.012,a=abs(sin(ph))*R*(1-.35*ss(.085,.125,h));return beardAt(k,a,h,zof(ph))}
 const lo=170,lh=85,q=document.createElement('canvas');q.width=lo;q.height=lh;const qg=q.getContext('2d'),im=qg.createImageData(lo,lh);for(let j=0;j<lh;j++)for(let i=0;i<lo;i++){const v=at((i+.5)*W/lo,(j+.5)*H/lh);im.data.set([255,255,255,255*v*(id==='kirli'?.30:.62)],(j*lo+i)*4)}qg.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(q,0,0,W,H)
 const n=id==='kirli'?26000:30000,mm=H/(UH*1000);g.lineCap='round'
 for(let i=0;i<n;i++){const x=rnd()*W,y=rnd()*H,v=at(x,y);if(v<.04||rnd()>v)continue;const s=x<W/2?-1:1,h=y/H*UH-.012,m=h<.076&&abs(x-W/2)<W*.128,L=mm*(id==='kirli'?.7+rnd()*1.1:2+rnd()*2.6),an=(m?1.15:.18)+(rnd()-.5)*.7;g.strokeStyle='rgba(255,255,255,'+(id==='kirli'?.55+rnd()*.4:.6+rnd()*.4)+')';g.lineWidth=mm*(.16+rnd()*.13);g.beginPath();g.moveTo(x,y);g.lineTo(x+s*sin(an)*L,y+cos(an)*L);g.stroke()}
 const t=new T.CanvasTexture(c);t.anisotropy=8;t.flipY=true;return t})}
export function makeBeard(B,id,color){
 if(!id)return []
 const H=headOf(B),ye=H.eye,k=id==='Beard'||id==='kisa'?'tam':id
 const geo=memo('bs'+B.key,()=>shell(B,{f:q=>{const p=B.denorm(q.x,q.y,q.z),h=ye-p.y;return h>.150||h<-.010||p.z<-.028?-1:.01},off:()=>.0009,smooth:0,rim:0,uv:q=>{const p=B.denorm(q.x,q.y,q.z);return [atan2(p.x,p.z-BZ)/(2*pi)/UW+.5,1-(ye-p.y+.012)/UH]}}))
 const out=[{geo,mat:new T.MeshStandardMaterial({color,map:beardTex(id),transparent:true,depthWrite:false,roughness:.85,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),kind:'beard',flat:true}]
 if(id==='kirli')return out
 // hacim: yüz üçgenlerinden eşit alanlı örnek, deriye yatık ince teller
 const N={biyik:900,keci:1500,kisa:2600,Beard:4200}[id]
 out.push({geo:memo('bc'+B.key+id,()=>{
  const F=[],cum=[];let S=0;const e1=new V(),e2=new V();for(const f of B.F){const [a,b,c]=f.map(i=>B.P[i]),h=ye-(a.y+b.y+c.y)/3;if(h<-.01||h>.135||(a.z+b.z+c.z)/3<-.03)continue;const ar=e1.subVectors(b,a).cross(e2.subVectors(c,a)).length();if(ar<1e-9)continue;S+=ar;cum.push(S);F.push(f)}
  const pos=[],nor=[],col=[],ix=[],p=new V(),n=new V(),dir=new V(),sd=new V(),t=new V();let made=0
  for(let tr=0;tr<N*30&&made<N;tr++){const r=rnd()*S;let lo=0,hi=cum.length-1;while(lo<hi){const m=lo+hi>>1;cum[m]<r?lo=m+1:hi=m}let u=rnd(),v=rnd();if(u+v>1){u=1-u;v=1-v}const [i,j,l]=F[lo];p.copy(B.P[i]).multiplyScalar(1-u-v).addScaledVector(B.P[j],u).addScaledVector(B.P[l],v);n.copy(B.N[i]).multiplyScalar(1-u-v).addScaledVector(B.N[j],u).addScaledVector(B.N[l],v).normalize()
   const a=abs(p.x),h=ye-p.y,w=beardAt(k,a,h,p.z);if(w<.35||rnd()>w)continue;made++
   const m=h<.0765&&a<.037,chin=ss(.050,.012,a)*ss(.088,.108,h),s=p.x<0?-1:1
   let L=(id==='biyik'?.0125:id==='kisa'?(m?.0065:.0055+.0045*chin):id==='keci'?(m?.0095:(.007+.017*chin)*(1-.45*ss(.012,.032,a))):(m?.0095:.0085+.0125*chin*(1-.35*ss(.012,.034,a))))*(.7+rnd()*.55)
   dir.set(m?s*(.45+.9*min(1,a/.02)):p.x*2.2+(rnd()-.5)*.25,m?-.62:-1,m?.12:.22);dir.addScaledVector(n,-dir.dot(n)).normalize().addScaledVector(n,(m?.22:.20+.12*chin)*(id==='kisa'?.8:1)).normalize()
   {let c=0;while(m&&c++<4){t.copy(p).addScaledVector(dir,L);if(lips(abs(t.x),ye-t.y)>1.12)break;L*=.62}}
   sd.crossVectors(dir,n).normalize().multiplyScalar((id==='kisa'?.00072:.00085)*(.8+rnd()*.5));const b0=pos.length/3,vv=.42+rnd()*.42
   for(const [q,wd] of [[0,1],[.5,.85],[1,.10]]){t.copy(p).addScaledVector(n,-.0006+.0014*sin(q*pi)*.8).addScaledVector(dir,L*q);t.y-=L*q*q*.22;for(const o of [-1,1]){pos.push(t.x+sd.x*o*wd,t.y+sd.y*o*wd,t.z+sd.z*o*wd);nor.push(n.x+sd.x*o*260,n.y+sd.y*o*260,n.z+sd.z*o*260);const c=vv*(.8+.35*q);col.push(c,c,c)}}
   ix.push(b0,b0+2,b0+1,b0+1,b0+2,b0+3,b0+2,b0+4,b0+3,b0+3,b0+4,b0+5)}
  return pack(B,pos,nor,ix,col)}),mat:new T.MeshStandardMaterial({color,vertexColors:true,roughness:.72,side:T.DoubleSide}),kind:'beard'})
 return out
}

