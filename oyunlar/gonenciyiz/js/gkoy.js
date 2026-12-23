
import * as T from './three.js'
// ═══════════════ v18 köy: garaj kapısından görünen seyrek evler, küçük cami, elektrik direkleri, balyalar ═══════════════
const {sin,cos,abs,min,max,hypot,PI:pi,atan2,floor,random:rnd}=Math
export function village(ctx,{W,F,H,B,O}){
 const M=H.MAT,g0=F.ground,std=o=>new T.MeshStandardMaterial({roughness:.9,envMapIntensity:.3,...o}),h=(i,k)=>{const v=sin(i*127.1+k*311.7)*43758.5;return v-floor(v)}
 const wallC=['#f6efe0','#e9d3b0','#f4f2ec','#dfe6df','#efc9b4','#f7e7bf'].map(c=>std({map:M.plaster.map,color:c})),win=new T.MeshStandardMaterial({color:'#26313a',roughness:.12,metalness:.2,emissive:'#ffb45e',emissiveIntensity:0,envMapIntensity:.9}),door=std({color:'#5b3a26',roughness:.6}),frame=std({color:'#f4f1ea',roughness:.6}),smokeAt=[]
 const gable=(b,w,d,y,rise,mat,ov=.45)=>{const a=atan2(rise,d/2),L=hypot(rise,d/2)+ov;for(const s of [-1,1])b.box(0,y+rise/2-ov*sin(a)/2+.03,s*(d/4+ov*cos(a)/2),w+ov*2,.12,L,mat,{rx:s*a});
  const P=[],U=[];for(const s of [-1,1]){const x=s*(w/2-.02),v=[[x,y,-d/2],[x,y,d/2],[x,y+rise,0]];if(s<0)v.reverse();for(const q of v){P.push(...q);U.push(q[2]*.4,q[1]*.4)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g}
 const window_=(b,x,y,z,ry,w=.95,hh=1.15)=>{const dx=sin(ry),dz=cos(ry);b.box(x+dx*.03,y,z+dz*.03,w+.16,hh+.16,.07,frame,{ry});b.box(x+dx*.07,y,z+dz*.07,w,hh,.03,win,{ry});b.box(x+dx*.09,y,z+dz*.09,.05,hh,.03,frame,{ry})}
 const ring=(x,z,a,w,d,hh)=>{const c=cos(a),s=sin(a),put=(u,v,r)=>F.addSolid(x+u*c+v*s,z-u*s+v*c,r,hh),r=.95;for(let u=-w/2+r;u<=w/2-r+.01;u+=(w-2*r)/Math.ceil((w-2*r)/1.3))for(const v of [-d/2+r,d/2-r])put(u,v,r);for(let v=-d/2+r;v<=d/2-r+.01;v+=(d-2*r)/Math.ceil((d-2*r)/1.3))for(const u of [-w/2+r,w/2-r])put(u,v,r)}
 for(const [i,[x,z,a]] of F.VILLAGE.entries()){
  const g=new T.Group(),b=H.builder(g),two=h(i,1)>.72,w=7.4+h(i,2)*3.2,d=6+h(i,3)*1.8,H0=two?5.4:2.9,wm=wallC[floor(h(i,4)*6)],ys=[[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]].map(([u,v])=>g0(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a))),y0=max(...ys),lo=min(...ys)-y0
  b.box(0,(lo-.3+.35)/2,0,w+.24,.35-lo+.3,d+.24,M.stone);b.box(0,.35+H0/2,0,w,H0,d,wm);b.push(gable(b,w,d,.35+H0,1.55+h(i,5)*.5,M.roof),wm)
  for(let f=0;f<(two?2:1);f++){const y=.35+1.55+f*2.6;for(const s of [-1,1]){for(const u of f?[-w*.32,0,w*.32]:[-w*.32,w*.32])window_(b,u,y,s*d/2,s>0?0:pi);window_(b,s*w/2,y,d*.18,s*pi/2);if(h(i,6+f)>.5)window_(b,s*w/2,y,-d*.24,s*pi/2,.7,.9)}}
  b.box(0,1.42,d/2+.05,1.05,2.12,.08,door);b.box(0,2.62,d/2+.55,1.9,.08,1.2,M.roof,{rx:.22});b.box(0,.17,d/2+.5,1.6,.34,1,M.stone)
  const cx=w*(h(i,8)>.5?.27:-.27);b.box(cx,.35+H0+1.75,-d*.16,.6,1.7,.6,M.stone);b.box(cx,.35+H0+2.64,-d*.16,.74,.1,.74,M.cop);smokeAt.push([x+cx*cos(a)-d*.16*sin(a),y0+.35+H0+2.8,z-cx*sin(a)-d*.16*cos(a)])
  if(h(i,9)>.35){const u=w/2+2.4,q=h(i,10)*.4;b.box(u,1.05,-.6,3,2.4,3.6,M.woodL);b.box(u,2.42,-.6,3.6,.09,4.3,M.sheet,{rz:-.16});b.box(u,1,1.22,1.2,2,.05,M.beam);F.addSolid(x+u*cos(a)-.6*sin(a),z-u*sin(a)-.6*cos(a),1.7,2.6)}
  const R=d/2+5,fy=(u,v)=>g0(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a))-y0;for(let u=-w/2-3.4;u<w/2+3.4;u+=1.7){if(abs(u+.85)<1.3)continue;b.cyl(u,fy(u,R)+.5,R,.05,.05,1.1,M.beam,{n:6});if(abs(u+2.55)<1.3||u+1.7>w/2+3.4)continue;for(const q of [.42,.86])b.tube([u,fy(u,R)+q,R],[u+1.7,fy(u+1.7,R)+q,R],.032,M.beam,5)}
  b.flush();g.position.set(x,y0,z);g.rotation.y=a;B.add(g);ring(x,z,a,w,d,2.95+(two?2.5:0))}
 // cami: kubbe ve tek minare
 {const x=186,z=8,y=g0(x,z),g=new T.Group(),b=H.builder(g),w=wallC[2],lead=std({color:'#7d8a90',metalness:.35,roughness:.5});b.box(0,.1,0,9.6,1,9.6,M.stone);b.box(0,2.9,0,9,4.8,9,w);b.box(0,5.4,0,9.5,.24,9.5,M.cop);b.cyl(0,6,0,3.7,3.7,1.1,w,{n:28});b.geo(new T.SphereGeometry(3.8,32,14,0,pi*2,0,pi/2),lead,0,6.5,0);b.sph(0,10.6,0,.16,M.steel);for(const s of [-1,1])for(const v of [-2.4,2.4]){window_(b,s*4.5,3,v,s*pi/2,1,2);window_(b,v,3,s*4.5,s>0?0:pi,1,2)}b.box(0,1.7,4.55,1.5,2.6,.1,door)
  b.box(5.6,1.5,-3.4,1.9,3.6,1.9,w);b.cyl(5.6,9,-3.4,.78,.66,12,w,{n:20});b.cyl(5.6,14.6,-3.4,.7,1.15,.8,w,{n:20});b.cyl(5.6,15.2,-3.4,1.15,1.15,.5,frame,{n:20});b.cyl(5.6,17,-3.4,.56,.56,3.2,w,{n:20});b.geo(new T.ConeGeometry(.72,3,20),lead,5.6,20.1,-3.4);b.sph(5.6,21.8,-3.4,.12,M.steel);b.flush();g.position.set(x,y,z);g.rotation.y=-.5;B.add(g);ring(x,z,-.5,9,9,6);F.addSolid(x+5.6*cos(-.5)-3.4*sin(-.5),z-5.6*sin(-.5)-3.4*cos(-.5),1.1,16)}
 // elektrik direkleri köy yolu boyunca
 {const b=H.builder(B),R=F.PATHS.find(p=>p.k==='road').p,L=[];let acc=12;for(let i=1;i<R.length;i++){const [ax,az]=R[i-1],[bx,bz]=R[i],l=hypot(bx-ax,bz-az),nx=-(bz-az)/l,nz=(bx-ax)/l;while(acc<l){const k=acc/l,x=ax+(bx-ax)*k-nx*4.2,z=az+(bz-az)*k-nz*4.2;if(x>58&&x<262)L.push([x,g0(x,z),z,atan2(bx-ax,bz-az)]);acc+=27}acc-=l}
  const wire=std({color:'#17181a',roughness:.7}),A=(p,s)=>[p[0]+cos(p[3])*s,p[1]+7.35,p[2]-sin(p[3])*s];for(const [i,p] of L.entries()){b.cyl(p[0],p[1]+3.8,p[2],.15,.1,8,M.beam,{n:8});b.box(p[0],p[1]+7.2,p[2],1.9,.12,.12,M.beam,{ry:p[3]});for(const s of [-.8,0,.8]){const a=A(p,s);b.cyl(a[0],a[1],a[2],.05,.04,.16,frame,{n:8});if(L[i+1]){const q=A(L[i+1],s);let c=a;for(let k=1;k<=6;k++){const t=k/6,e=[a[0]+(q[0]-a[0])*t,a[1]+(q[1]-a[1])*t-sin(t*pi)*.75,a[2]+(q[2]-a[2])*t];b.tube(c,e,.014,wire,3);c=e}}}F.addSolid(p[0],p[2],.16,7.6)}
  // tarlada yuvarlak balyalar
  const hay=std({color:'#cdaa55',roughness:1});let n=0;for(let i=0;n<26&&i<900;i++){const x=70+h(i,20)*170,z=-120+h(i,21)*220,f=F.fieldAt(x,z);if(f.t<.72||f.t>.86||f.b<4||F.VILLAGE.some(v=>hypot(v[0]-x,v[1]-z)<13))continue;n++;const y=g0(x,z);b.cyl(x,y+.68,z,.72,.72,1.3,hay,{n:22,rz:pi/2,ry:h(i,22)*3});F.addSolid(x,z,.8,1.35)}
  b.flush({cast:true})}
 let sm=0,q=0
 return {name:'koy',update(dt,c){const on=c.night?1.5:c.mode===0?.5:0;win.emissiveIntensity+=(on-win.emissiveIntensity)*min(1,dt*2);sm-=dt;if(sm<0&&c.x>40&&c.weather!==4){sm=.3;q=(q+1)%smokeAt.length;const s=smokeAt[q];if(q%3!==2&&hypot(s[0]-c.x,s[2]-c.z)<130)ctx.chaos.bits.emit(s[0]+O.x,s[1],s[2]+O.z,.25+(rnd()-.5)*.3,.8,(rnd()-.5)*.3,{color:'#c4c6ca',s:.4,life:5,g:-.12,d:.35,fade:1.6,flutter:.4})}}}
}

