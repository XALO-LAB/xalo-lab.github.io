
import * as T from './three.js'
import {makeHalk} from './ghalk.js'
// ═══════════════ v18 köy: garaj kapısından görünen seyrek evler, küçük cami, elektrik direkleri, balyalar ═══════════════
const {sin,cos,abs,min,max,hypot,PI:pi,atan2,floor,random:rnd}=Math
const NAMES=['Köy kahvesi','Bakkal','Defne’nin evi','Asya’nın evi','Atölye','Lara’nın evi','Köy evi','Naz’ın evi','Köy evi','Derin’in evi','Köy evi','Köy evi']
const {sqrt}=Math
// iç mekân: 28 m içinde görünür, tek seferde kurulur
function interior(q,h,M,B,H,col,frame){
 const g=new T.Group(),b=H.builder(g),{i,w,d}=q,iw=w/2-.2,id=d/2-.2,m=h(i,30)>.5?1:-1,F0=0
 const quilt=['#c2453d','#2f6f73','#d9a13b','#7a4a78','#3f6b45','#d77a5b'][(i*5+2)%6],soft=['#e9dcc4','#b9cbb8','#d8b4a0','#a9bccb'][floor(h(i,32)*4)],wood=[M.wood,M.woodL,M.beam][i%3]
 const solid=(u0,u1,v0,v1,hh)=>{const r=Math.min((u1-u0)/2,(v1-v0)/2),nu=Math.max(1,Math.ceil((u1-u0)/(r*1.5))),nv=Math.max(1,Math.ceil((v1-v0)/(r*1.5)));for(let a=0;a<nu;a++)for(let c=0;c<nv;c++)q.S(nu<2?(u0+u1)/2:u0+r+(u1-u0-2*r)*a/(nu-1),nv<2?(v0+v1)/2:v0+r+(v1-v0-2*r)*c/(nv-1),r*.92,hh)}
 b.box(0,F0+.005,0,w-.4,.02,d-.4,[M.floor,M.lam,M.tileW][i<2?2:i%2])
 b.cyl(0,2.42,0,.008,.008,.5,M.black,{n:5});b.geo(new T.ConeGeometry(.24,.2,20,1,true),col(quilt,{side:T.DoubleSide}),0,2.2,0);b.sph(0,2.12,0,.055,M.lamp)
 const chair=(u,v,r)=>{const c=cos(r),s=sin(r),P=(a,e)=>[u+a*c+e*s,v-a*s+e*c];for(const [a,e] of [[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]]){const p=P(a,e);b.cyl(p[0],.22,p[1],.018,.022,.44,wood,{n:6})}b.box(u,.45,v,.44,.04,.44,wood,{ry:r});const p=P(0,-.21);b.box(p[0],.72,p[1],.42,.5,.035,wood,{ry:r});q.S(u,v,.2,.5)}
 const table=(u,v,l,k,hh=.74,cl)=>{b.box(u,hh,v,l,.045,k,wood);for(const a of [-1,1])for(const e of [-1,1])b.box(u+a*(l/2-.06),hh/2,v+e*(k/2-.06),.055,hh,.055,wood);if(cl)b.box(u,hh+.026,v,l*.86,.006,k*1.04,col(cl));solid(u-l/2,u+l/2,v-k/2,v+k/2,hh)}
 const glass_=(u,y,v)=>{b.cyl(u,y+.045,v,.026,.034,.09,col('#a8431c',{roughness:.15}),{n:12});b.cyl(u,y+.006,v,.06,.06,.01,M.white,{n:16})}
 const vase=(u,y,v,c)=>{b.cyl(u,y+.1,v,.05,.07,.2,col(c),{n:14});for(let k=0;k<7;k++){const a=k*.9,r=.05+.05*(k%2);b.tube([u,y+.18,v],[u+cos(a)*r*1.6,y+.36+.05*(k%3),v+sin(a)*r*1.6],.004,col('#3f7a3a'),4);b.sph(u+cos(a)*r*1.6,y+.38+.05*(k%3),v+sin(a)*r*1.6,.032,col(['#f2c33c','#e5485d','#ffffff'][k%3]),1,.7,1,8)}}
 const frame_=(u,y,v,ax,fw,fh,c1,c2)=>{const B_=(k,sw,sh,dy,m,n)=>ax==='v'?b.box(u,y+dy,v+n,sw,sh,k,m):b.box(u+n,y+dy,v,k,sh,sw,m),s=ax==='v'?Math.sign(-v):Math.sign(-u);B_(.03,fw,fh,0,wood,0);B_(.01,fw-.08,fh-.08,0,col(c1),s*.02);B_(.01,fw-.08,(fh-.08)*.42,-(fh-.08)*.29,col(c2),s*.024)}
 for(const s of [-1,1])for(const u of [-w*.32,w*.32]){for(const e of [-1,1])b.box(u+e*.62,1.5,s*(id-.05),.3,1.55,.05,col(soft));b.cyl(u,2.3,s*(id-.06),.012,.012,1.7,M.cop,{n:8,rz:pi/2})}
 const spots=q.spots={}
 if(i===0){ // kahve
  table(-w*.27,.7,.95,.95,.74,'#b8322c');chair(-w*.27-.72,.7,pi/2);chair(-w*.27,1.42,pi);chair(-w*.27+.72,.7,-pi/2);table(w*.28,.9,.95,.95,.74,'#b8322c');chair(w*.28+.7,.9,-pi/2);chair(w*.28,.2,0)
  glass_(-w*.27-.2,.77,.6);glass_(-w*.27+.22,.77,.82);glass_(w*.28+.2,.77,.95);b.box(w*.28-.05,.775,.8,.34,.02,.24,col('#6b3b20'));for(let k=0;k<10;k++)b.box(w*.28-.18+(k%5)*.065,.79,.72+(k>4?.14:0),.05,.012,.024,M.white)
  b.box(0,.52,-id+.95,w*.62,1.04,.5,col('#6d4a30'));b.box(0,1.06,-id+.95,w*.66,.05,.6,M.counter);solid(-w*.31,w*.31,-id+.7,-id+1.2,1.05);b.box(0,1.75,-id+.13,w*.5,.04,.24,wood);b.box(0,1.35,-id+.13,w*.5,.04,.24,wood);for(let k=0;k<13;k++){const u=-w*.22+k*w*.037;b.cyl(u,1.42+(k%2?.4:0),-id+.14,.035,.045,.12,k%3?M.white:col('#c9912e',{metalness:.5,roughness:.3}),{n:12})}
  b.cyl(-w*.2,1.3,-id+.95,.13,.15,.42,col('#c98a3a',{metalness:.8,roughness:.25}),{n:20});b.cyl(-w*.2,1.58,-id+.95,.07,.12,.14,col('#c98a3a',{metalness:.8,roughness:.25}),{n:20});b.sph(-w*.2,1.71,-id+.95,.075,M.white,1,.8,1);for(let k=0;k<4;k++)glass_(.1+k*.17,1.085,-id+.9)
  frame_(-iw+.02,1.75,-1.1,'u',.7,.5,'#8fb7c9','#5b7a4b');spots.tezgah=[.3,-id+.42,0];spots.masa=[w*.28,.2,0]
 }else if(i===1){ // bakkal
  const goods=['#d8342a','#f2b632','#2f7d4f','#2d5fa8','#efe7d6','#e2762b','#7b3f8c','#59b6c4'];const shelf=(u,v,l,ax)=>{for(let y=0;y<4;y++){const Y=.3+y*.5;ax?b.box(u,Y,v,.34,.03,l,wood):b.box(u,Y,v,l,.03,.34,wood);for(let k=0,p=-l/2+.09;p<l/2-.06;k++){const s=.08+h(i+y*7,40+k)*.09,H_=.12+h(i+y*5,60+k)*.18,c=col(goods[floor(h(k,y+3)*8)]),cx=p+s/2;if(h(k+y,9)>.5)ax?b.box(u,Y+.015+H_/2,v+cx,.2,H_,s,c):b.box(u+cx,Y+.015+H_/2,v,s,H_,.2,c);else ax?b.cyl(u,Y+.015+H_/2,v+cx,s*.48,s*.48,H_,c,{n:12}):b.cyl(u+cx,Y+.015+H_/2,v,s*.48,s*.48,H_,c,{n:12});p+=s+.02}}for(const e of [-1,1])ax?b.box(u,1.05,v+e*l/2,.34,2.1,.03,wood):b.box(u+e*l/2,1.05,v,.03,2.1,.34,wood)}
  shelf(-w*.0,-id+.2,w*.36,0);shelf(-iw+.2,-.9,d*.42,1);shelf(iw-.2,-.9,d*.42,1);solid(-w*.18,w*.18,-id,-id+.38,2);solid(-iw,-iw+.38,-.9-d*.21,-.9+d*.21,2);solid(iw-.38,iw,-.9-d*.21,-.9+d*.21,2)
  b.box(m*w*.27,.5,.75,1.5,1,.55,col('#efe7d6'));b.box(m*w*.27,1.02,.75,1.6,.05,.62,wood);solid(m*w*.27-.75,m*w*.27+.75,.48,1.02,1.04);b.box(m*w*.27+.4,1.15,.75,.34,.22,.28,col('#2b2d31'));b.cyl(m*w*.27-.4,1.17,.75,.11,.11,.24,M.glass,{n:16});for(let k=0;k<8;k++)b.sph(m*w*.27-.4+cos(k)*.05,1.09+(k%3)*.05,.75+sin(k)*.05,.03,col(goods[k]),1,1,1,8)
  for(let k=0;k<3;k++){const u=-m*(w*.2+k*.0),v=1.3-k*.62;b.box(u,.22,v,.75,.3,.5,M.woodL);for(let n=0;n<14;n++)b.sph(u-.28+(n%5)*.14,.4+(n%2)*.03,v-.15+floor(n/5)*.15,.065,col(['#d8342a','#e8862a','#4f8f3a'][k]),1,.95,1,8);solid(u-.37,u+.37,v-.25,v+.25,.5)}
  spots.tezgah=[m*w*.27,.1,0]
 }else{
  // yatak
  const bu=-m*(iw-1.02);b.box(bu,.2,-id+.85,2.0,.3,1.5,wood);b.box(bu,.42,-id+.85,1.94,.2,1.44,M.white,{b:.05});b.box(bu+m*.25,.5,-id+.85,1.5,.14,1.5,col(quilt),{b:.05});b.box(bu-m*.74,.57,-id+.85,.36,.13,.95,M.white,{b:.05});b.box(bu-m*1.0,.55,-id+.85,.06,.9,1.5,wood);solid(bu-1,bu+1,-id+.1,-id+1.6,.55)
  b.box(bu+m*1.3,.26,-id+.3,.42,.5,.4,wood);b.cyl(bu+m*1.3,.62,-id+.3,.02,.05,.22,M.cop,{n:10});b.geo(new T.ConeGeometry(.13,.17,16,1,true),M.curtain,bu+m*1.3,.78,-id+.3);q.S(bu+m*1.3,-id+.3,.22,.6)
  // mutfak
  const ku=m*(iw-1.15);b.box(ku,.43,-id+.3,2.3,.86,.58,M.cabinet);b.box(ku,.885,-id+.31,2.34,.05,.64,M.counter);b.box(ku-.55,.9,-id+.3,.5,.02,.38,M.steel);b.tube([ku-.55,.91,-id+.1],[ku-.55,1.2,-id+.1],.014,M.steel);b.tube([ku-.55,1.2,-id+.1],[ku-.55,1.17,-id+.3],.014,M.steel);b.box(ku+.45,.915,-id+.3,.55,.015,.46,M.black);for(const s of [-1,1])b.cyl(ku+.45+s*.13,.93,-id+.3,.09,.09,.012,M.iron,{n:16});b.cyl(ku+.32,1.0,-id+.3,.11,.1,.13,col('#b83a2e'),{n:20});b.box(ku,1.72,-id+.14,2.3,.04,.26,wood);for(let k=0;k<9;k++)b.cyl(ku-1+k*.25,1.81,-id+.15,.045,.05,.13+.04*(k%3),[M.white,col('#c9912e'),col(quilt)][k%3],{n:12});solid(ku-1.15,ku+1.15,-id,-id+.6,.9)
  // sedir ve sehpa
  const sv=.15,su=m*(iw-.46);b.box(su,.22,sv,.84,.34,1.9,wood);b.box(su-m*.02,.44,sv,.8,.16,1.88,col(soft),{b:.05});b.box(su+m*.32,.72,sv,.2,.5,1.88,col(soft),{b:.06});for(const [e,c] of [[-.66,quilt],[0,'#f0e6d2'],[.66,quilt]])b.box(su+m*.12,.67,sv+e,.14,.36,.4,col(c),{b:.05,rz:m*.25});solid(su-.4,su+.4,sv-.94,sv+.94,.5);spots.sedir=[su-m*.06,sv+.35,-m*pi/2]
  b.cyl(su-m*1.15,.36,sv,.38,.38,.04,wood,{n:28});b.cyl(su-m*1.15,.18,sv,.04,.16,.34,wood,{n:14});glass_(su-m*1.05,.385,sv+.1);vase(su-m*1.22,.38,sv-.1,quilt);q.S(su-m*1.15,sv,.34,.4)
  b.box(su-m*1.1,.012,sv,2.2,.014,2.5,col(quilt));b.box(su-m*1.1,.018,sv,1.8,.012,2.1,col('#ead9b8'));b.box(su-m*1.1,.022,sv,1.2,.012,1.5,col(quilt))
  // yemek masası
  const tu=-m*(iw-1.15),tv=id-1.35;table(tu,tv,1.15,.8,.74,soft);chair(tu-.05,tv-.66,0);chair(tu+m*.82,tv,-m*pi/2);vase(tu-.2,.765,tv,'#e9dcc4');b.cyl(tu+.24,.79,tv+.05,.13,.09,.05,M.white,{n:20});for(let k=0;k<5;k++)b.sph(tu+.24+cos(k*1.3)*.06,.83,tv+.05+sin(k*1.3)*.06,.04,col(['#d8342a','#e8a12a','#7fa33c'][k%3]),1,1,1,10)
  // soba
  if(i%3!==1){const u=m*(iw-.55),v=id-.6;b.box(u,.42,v,.5,.6,.42,M.iron,{b:.02});b.box(u,.74,v,.56,.04,.48,M.black);b.box(u-m*.255,.42,v,.01,.26,.26,col('#ff8a3a',{emissive:'#ff6a1a',emissiveIntensity:.9}));b.tube([u,.75,v],[u,CHP(q),v],.055,M.iron,12);q.S(u,v,.3,.8)}
  else{const u=m*(iw-.24),v=id-.95;b.box(u,1,v,.42,2,1.1,wood);b.box(u-m*.215,1,v,.012,1.84,.02,M.black);solid(u-.21,u+.21,v-.55,v+.55,2)}
  frame_(-m*(iw-.02),1.62,-.35,'u',.62,.44,'#f0c27a','#4d7a68');frame_(m*(iw-.02),1.65,-.25,'u',.9,.56,'#7fb2cf','#c98a4a');frame_(-.05,1.6,-id+.02,'v',.42,.56,'#efe3cf',quilt)
  spots.mutfak=[ku-.3,-id+.95,pi];spots.orta=[-m*.2,.4,0]
 }
 b.flush({cast:false});g.position.set(q.x,q.fy,q.z);g.rotation.y=q.a;g.visible=false;B.add(g);q.inn=g
}
const CHP=q=>q.cy-q.fy+.02
export function village(ctx,{W,F,H,B,O}){
 const M=H.MAT,g0=F.ground,std=o=>new T.MeshStandardMaterial({roughness:.9,envMapIntensity:.3,...o}),h=(i,k)=>{const v=sin(i*127.1+k*311.7)*43758.5;return v-floor(v)}
 const wallC=['#f6efe0','#e9d3b0','#f4f2ec','#dfe6df','#efc9b4','#f7e7bf'].map(c=>std({map:M.plaster.map,color:c})),win=new T.MeshStandardMaterial({color:'#26313a',roughness:.12,metalness:.2,emissive:'#ffb45e',emissiveIntensity:0,envMapIntensity:.9}),door=std({color:'#5b3a26',roughness:.6}),frame=std({color:'#f4f1ea',roughness:.6}),smokeAt=[]
 const gable=(b,w,d,y,rise,mat,ov=.45)=>{const a=atan2(rise,d/2),L=hypot(rise,d/2)+ov;for(const s of [-1,1])b.box(0,y+rise/2-ov*sin(a)/2+.03,s*(d/4+ov*cos(a)/2),w+ov*2,.12,L,mat,{rx:s*a});
  const P=[],U=[];for(const s of [-1,1]){const x=s*(w/2-.02),v=[[x,y,-d/2],[x,y,d/2],[x,y+rise,0]];if(s<0)v.reverse();for(const q of v){P.push(...q);U.push(q[2]*.4,q[1]*.4)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g}
 const window_=(b,x,y,z,ry,w=.95,hh=1.15)=>{const dx=sin(ry),dz=cos(ry);b.box(x+dx*.03,y,z+dz*.03,w+.16,hh+.16,.07,frame,{ry});b.box(x+dx*.07,y,z+dz*.07,w,hh,.03,win,{ry});b.box(x+dx*.09,y,z+dz*.09,.05,hh,.03,frame,{ry})}
 const ring=(x,z,a,w,d,hh)=>{const c=cos(a),s=sin(a),put=(u,v,r)=>F.addSolid(x+u*c+v*s,z-u*s+v*c,r,hh),r=.95;for(let u=-w/2+r;u<=w/2-r+.01;u+=(w-2*r)/Math.ceil((w-2*r)/1.3))for(const v of [-d/2+r,d/2-r])put(u,v,r);for(let v=-d/2+r;v<=d/2-r+.01;v+=(d-2*r)/Math.ceil((d-2*r)/1.3))for(const u of [-w/2+r,w/2-r])put(u,v,r)}
 const glassW=new T.MeshStandardMaterial({color:'#2b3a44',roughness:.08,metalness:.1,transparent:true,opacity:.42,emissive:'#ffb45e',emissiveIntensity:0,envMapIntensity:1,depthWrite:false,side:T.DoubleSide})
 const col=(()=>{const m=new Map();return (c,o={})=>{const k=c+JSON.stringify(o);if(!m.has(k))m.set(k,std({color:c,roughness:.75,...o}));return m.get(k)}})()
 const doors=[],huts=H.huts
 for(const [i,[x,z,a]] of F.VILLAGE.entries()){
  const g=new T.Group(),b=H.builder(g),two=h(i,1)>.72,w=7.8+h(i,2)*2.8,d=6.4+h(i,3)*1.4,H0=two?5.4:2.9,wm=wallC[floor(h(i,4)*6)],ys=[[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]].map(([u,v])=>g0(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a))),y0=max(...ys),lo=min(...ys)-y0
  const fy=y0+.36,CH=two?2.66:2.9,W3=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)],gy=(u,v)=>g0(...W3(u,v))-y0
  b.box(0,(lo-.3+.35)/2,0,w+.24,.35-lo+.3,d+.24,M.stone)
  // ── zemin kat duvarları: gerçek açıklıklar
  const t=.2,sill=1.325,WH=1.15
  const wall=(along,fix,len,ops)=>{const put=(p0,p1,y0_,y1)=>{if(p1-p0<.01||y1-y0_<.01)return;const m=(p0+p1)/2,l=p1-p0;along==='u'?b.box(m,(y0_+y1)/2,fix,l,y1-y0_,t,wm):b.box(fix,(y0_+y1)/2,m,t,y1-y0_,l,wm)};let c=-len/2;for(const [m,ow,o0,o1] of ops.sort((p,q)=>p[0]-q[0])){put(c,m-ow/2,.35,.35+CH);put(m-ow/2,m+ow/2,.35,o0);put(m-ow/2,m+ow/2,o1,.35+CH);c=m+ow/2}put(c,len/2,.35,.35+CH)}
  const pane=(u,v,al,ow=.95)=>{const y=.35+1.55;const B_=(du,dy,sw,sh,m,th)=>al==='u'?b.box(u+du,y+dy,v,sw,sh,th,m):b.box(u,y+dy,v+du,th,sh,sw,m);B_(0,0,ow,WH,glassW,.02);for(const s of [-1,1]){B_(s*(ow/2+.02),0,.09,WH+.16,frame,.27);B_(0,s*(WH/2+.03),ow+.12,.09,frame,.27)}B_(0,0,.045,WH,frame,.06);B_(0,-WH/2-.06,ow+.3,.05,frame,.42)}
  const O0=.35+1.55-WH/2,O1=O0+WH,sv=d*.2,extra=h(i,6)>.5
  wall('u',d/2-t/2,w,[[-w*.32,.95,O0,O1],[0,1.12,.35,2.5],[w*.32,.95,O0,O1]]);wall('u',-d/2+t/2,w,[[-w*.32,.95,O0,O1],[w*.32,.95,O0,O1]])
  for(const s of [-1,1])wall('v',s*(w/2-t/2),d-2*t,[[sv,.95,O0,O1]])
  for(const s of [-1,1]){pane(-w*.32,s*(d/2-t/2),'u');pane(w*.32,s*(d/2-t/2),'u');pane(s*(w/2-t/2),sv,'v')}
  b.box(0,.35+CH+.05,0,w-.02,.1,d-.02,M.ceil)
  if(two)b.box(0,.35+(CH+.1+H0)/2,0,w,H0-CH-.1,d,wm)
  b.push(gable(b,w,d,.35+H0,1.55+h(i,5)*.5,M.roof),wm)
  if(two){const y=.35+1.55+2.6;for(const s of [-1,1]){for(const u of [-w*.32,0,w*.32])window_(b,u,y,s*d/2,s>0?0:pi);window_(b,s*w/2,y,d*.18,s*pi/2);if(h(i,7)>.5)window_(b,s*w/2,y,-d*.24,s*pi/2,.7,.9)}}
  // kapı: kasa, açılan kanat, saçak, merdiven
  for(const s of [-1,1])b.box(s*.59,1.43,d/2-t/2,.09,2.2,.28,frame);b.box(0,2.54,d/2-t/2,1.27,.09,.28,frame)
  {const leaf=new T.Group(),q=H.builder(leaf);q.box(.54,1.06,0,1.06,2.1,.06,door);q.box(.54,1.5,.035,.7,.7,.02,frame);q.box(.54,1.5,.045,.6,.6,.02,win);q.sph(.98,1.02,.06,.035,M.cop);q.sph(.98,1.02,-.06,.035,M.cop);q.flush({cast:false});leaf.position.set(-.54,.37,d/2-t/2);g.add(leaf);doors.push({leaf,x:W3(0,d/2)[0],z:W3(0,d/2)[1],k:0,on:0})}
  b.box(0,2.72,d/2+.55,1.9,.08,1.2,M.roof,{rx:.22});b.box(0,(.35+lo-.3)/2,d/2+.5,1.7,.35-lo+.3,1,M.stone)
  let st=0;for(;st<14;st++){const v=d/2+1+.3*st+.15,top=.35-.17*(st+1);if(top<gy(0,v)+.03)break;b.box(0,(top+lo-.9)/2,v,1.7,top-lo+.9,.3,M.stone)}
  const cx=w*(h(i,8)>.5?.27:-.27);b.box(cx,.35+H0+1.75,-d*.16,.6,1.7,.6,M.stone);b.box(cx,.35+H0+2.64,-d*.16,.74,.1,.74,M.cop);smokeAt.push([x+cx*cos(a)-d*.16*sin(a),y0+.35+H0+2.8,z-cx*sin(a)-d*.16*cos(a)])
  if(h(i,9)>.35){const u=w/2+2.4,q=h(i,10)*.4;b.box(u,1.05,-.6,3,2.4,3.6,M.woodL);b.box(u,2.42,-.6,3.6,.09,4.3,M.sheet,{rz:-.16});b.box(u,1,1.22,1.2,2,.05,M.beam);F.addSolid(x+u*cos(a)-.6*sin(a),z-u*sin(a)-.6*cos(a),1.7,2.6)}
  const R=d/2+5,fy_=(u,v)=>g0(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a))-y0;for(let u=-w/2-3.4;u<w/2+3.4;u+=1.7){if(abs(u+.85)<1.3)continue;b.cyl(u,fy_(u,R)+.5,R,.05,.05,1.1,M.beam,{n:6});if(abs(u+2.55)<1.3||u+1.7>w/2+3.4)continue;for(const q of [.42,.86])b.tube([u,fy_(u,R)+q,R],[u+1.7,fy_(u+1.7,R)+q,R],.032,M.beam,5)}
  b.flush();g.position.set(x,y0,z);g.rotation.y=a;B.add(g)
  // duvar çarpışması: ince daire zinciri; kapı açık
  const top=.35+H0+.6,S=(u,v,r,hh,y=fy)=>{const q=F.addSolid(...W3(u,v),r,hh);q.y=y;return q},line=(u0,v0,u1,v1)=>{const l=hypot(u1-u0,v1-v0),n=max(1,Math.ceil(l/.3));for(let k=0;k<=n;k++)S(u0+(u1-u0)*k/n,v0+(v1-v0)*k/n,.17,top-lo,y0+lo)}
  const eu=w/2-.1,ev=d/2-.1;line(-eu,-ev,eu,-ev);line(-eu,-ev,-eu,ev);line(eu,-ev,eu,ev);line(-eu,ev,-.74,ev);line(.74,ev,eu,ev)
  const HT={i,x,z,a,c:cos(a),s:sin(a),w,d,y0,fy,cy:fy+CH-.02,top:y0+.35+H0+1.4,st,name:NAMES[i]||'Köy evi',W3,S,inn:null}
  huts.push(HT);interior(HT,h,M,B,H,col,frame)}
 // cami: kubbe ve tek minare
 {const x=186,z=8,y=g0(x,z),g=new T.Group(),b=H.builder(g),w=wallC[2],lead=std({color:'#7d8a90',metalness:.35,roughness:.5});b.box(0,.1,0,9.6,1,9.6,M.stone);b.box(0,2.9,0,9,4.8,9,w);b.box(0,5.4,0,9.5,.24,9.5,M.cop);b.cyl(0,6,0,3.7,3.7,1.1,w,{n:28});b.geo(new T.SphereGeometry(3.8,32,14,0,pi*2,0,pi/2),lead,0,6.5,0);b.sph(0,10.6,0,.16,M.steel);for(const s of [-1,1])for(const v of [-2.4,2.4]){window_(b,s*4.5,3,v,s*pi/2,1,2);window_(b,v,3,s*4.5,s>0?0:pi,1,2)}b.box(0,1.7,4.55,1.5,2.6,.1,door)
  b.box(5.6,1.5,-3.4,1.9,3.6,1.9,w);b.cyl(5.6,9,-3.4,.78,.66,12,w,{n:20});b.cyl(5.6,14.6,-3.4,.7,1.15,.8,w,{n:20});b.cyl(5.6,15.2,-3.4,1.15,1.15,.5,frame,{n:20});b.cyl(5.6,17,-3.4,.56,.56,3.2,w,{n:20});b.geo(new T.ConeGeometry(.72,3,20),lead,5.6,20.1,-3.4);b.sph(5.6,21.8,-3.4,.12,M.steel);b.flush();g.position.set(x,y,z);g.rotation.y=-.5;B.add(g);ring(x,z,-.5,9,9,6);F.addSolid(x+5.6*cos(-.5)-3.4*sin(-.5),z-5.6*sin(-.5)-3.4*cos(-.5),1.1,16)}
 // elektrik direkleri köy yolu boyunca
 {const b=H.builder(B),R=F.PATHS.find(p=>p.k==='road').p,L=[];let acc=12;for(let i=1;i<R.length;i++){const [ax,az]=R[i-1],[bx,bz]=R[i],l=hypot(bx-ax,bz-az),nx=-(bz-az)/l,nz=(bx-ax)/l;while(acc<l){const k=acc/l,x=ax+(bx-ax)*k-nx*4.2,z=az+(bz-az)*k-nz*4.2;if(x>58&&x<262)L.push([x,g0(x,z),z,atan2(bx-ax,bz-az)]);acc+=27}acc-=l}
  const wire=std({color:'#17181a',roughness:.7}),A=(p,s)=>[p[0]+cos(p[3])*s,p[1]+7.35,p[2]-sin(p[3])*s];for(const [i,p] of L.entries()){b.cyl(p[0],p[1]+3.8,p[2],.15,.1,8,M.beam,{n:8});b.box(p[0],p[1]+7.2,p[2],1.9,.12,.12,M.beam,{ry:p[3]});for(const s of [-.8,0,.8]){const a=A(p,s);b.cyl(a[0],a[1],a[2],.05,.04,.16,frame,{n:8});if(L[i+1]){const q=A(L[i+1],s);let c=a;for(let k=1;k<=6;k++){const t=k/6,e=[a[0]+(q[0]-a[0])*t,a[1]+(q[1]-a[1])*t-sin(t*pi)*.75,a[2]+(q[2]-a[2])*t];b.tube(c,e,.014,wire,3);c=e}}}F.addSolid(p[0],p[2],.16,7.6)}
  // tarlada yuvarlak balyalar
  const hay=std({color:'#cdaa55',roughness:1});let n=0;for(let i=0;n<26&&i<900;i++){const x=70+h(i,20)*170,z=-120+h(i,21)*220,f=F.fieldAt(x,z);if(f.t<.72||f.t>.86||f.b<4||F.VILLAGE.some(v=>hypot(v[0]-x,v[1]-z)<13))continue;n++;const y=g0(x,z);b.cyl(x,y+.68,z,.72,.72,1.3,hay,{n:22,rz:pi/2,ry:h(i,22)*3});F.addSolid(x,z,.8,1.35)}
  b.flush({cast:true})}
 // evlerin tek gezici ışığı, kapılar ve iç mekân görünürlüğü
 const HL=new T.PointLight(0xffd9a6,0,11,1.35);HL.position.set(0,-50,0);B.add(HL);let hk=0,near=null
 function evler(dt,c,on){
  let bd=1e9,b=null;for(const h of huts){const l=hypot(h.x-c.x,h.z-c.z);h.inn.visible=l<22;if(l<bd){bd=l;b=h}}
  if(bd<16&&b!==near){near=b;HL.position.set(b.x,b.fy+2.0,b.z)}const want=bd<16?(H.hutAt(c.x,c.z)?7.5:3)*(on>1?1:.72):0;hk+=(want-hk)*min(1,dt*4);HL.intensity=hk
  for(const q of doors){const l=hypot(q.x-c.x,q.z-c.z);q.leaf.visible=l<46;if(l>45&&q.k<.01)continue;const o=l<2.1||halk.near(q.x,q.z)?1:0;if(o!==q.on){q.on=o;if(l<18)ctx.bank.play(o?'door_open':'door_close',{vol:.35*(1-l/20)})}q.k+=(o-q.k)*min(1,dt*6);q.leaf.rotation.y=q.k*2.86}
 }
 const halk=makeHalk(ctx,{W,F,H,B,O,huts})
 let sm=0,q=0
 return {name:'koy',halk,huts,candidates:(x,z,P)=>halk.candidates(x,z,P),update(dt,c){halk.update(dt,c);const on=c.night?1.5:c.mode===0?.5:0;win.emissiveIntensity+=(on-win.emissiveIntensity)*min(1,dt*2);glassW.emissiveIntensity=win.emissiveIntensity*.55;glassW.opacity=.42+.2*min(1,on);evler(dt,c,on);sm-=dt;if(sm<0&&c.x>40&&c.weather!==4){sm=.3;q=(q+1)%smokeAt.length;const s=smokeAt[q];if(q%3!==2&&hypot(s[0]-c.x,s[2]-c.z)<130)ctx.chaos.bits.emit(s[0]+O.x,s[1],s[2]+O.z,.25+(rnd()-.5)*.3,.8,(rnd()-.5)*.3,{color:'#c4c6ca',s:.4,life:5,g:-.12,d:.35,fade:1.6,flutter:.4})}}}
}

