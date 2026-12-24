
import * as T from './three.js'
import {rectWorld,flames} from './gzone.js'
import {stoneMat} from './gdun.js'
import {loadModel} from './assets.js'
// ═══════════════ v20 arena: 44 × 44 m, noktaya göre simetrik dövüş alanı ═══════════════
const {sin,cos,abs,min,max,hypot,PI:pi}=Math
export async function arena(ctx,w,zs){
 const dun=await loadModel('Dungeon'),root=new T.Group(),time=w.F.uniforms.time,S=44,src={};let base=null;dun.scene.updateMatrixWorld(true)
 for(const o of dun.scene.children)o.traverse(q=>{if(q.isMesh&&!/hareket/.test(q.name)&&!/hareket/.test(q.parent?.name)){src[o.name]=q.geometry;if(q.material.name==='zindan')base=base||q.material}})
 const mat=stoneMat(base,1),dark=stoneMat(base,1);dark.color.set('#6d6a72');const rects=[],inst={},FL=new T.Quaternion(1,0,0,0),UP=new T.Vector3(0,1,0),put=(n,x,y,z,ry=0,s=1,sy=s,sz=s,m=mat)=>{const k=n+(m===dark?'~':'');(inst[k]=inst[k]||{n,m,l:[]}).l.push(new T.Matrix4().compose(new T.Vector3(x,y,z),m===dark?FL:new T.Quaternion().setFromAxisAngle(UP,ry),new T.Vector3(s,sy,sz)))}
 const two=f=>{f((x,z)=>[x,z],0);f((x,z)=>[S-x,S-z],pi)}
 const z=zs.add({id:'arena',name:'Arena',title:'Arena',root,lamps:[],amb:{sky:'#c3cdf0',ground:'#7d6a5c',i:2.1,fog:'#17131a',den:.0095},mapK:5.6})
 const PH=1.6,plat=(x,v)=>x>17.95&&x<26.05&&v>17.95&&v<26.05,ramp=(x,v)=>v>20&&v<24&&(x>13.9&&x<=18||x>=26&&x<30.1)
 rectWorld(z,{rects,ceil:7.9,bounds:(x,v)=>x>.5&&v>.5&&x<S-.5&&v<S-.5,y:(x,v,py)=>plat(x,v)?PH:ramp(x,v)?PH*(x<22?(x-14)/4:(30-x)/4):0})
 for(let i=0;i<11;i++)for(let j=0;j<11;j++){put((i*7+j*5)%13===0?'floor_tile_big_grate':'floor_tile_large',i*4+2,-.05,j*4+2,((i*3+j)&3)*pi/2);put('floor_tile_large',i*4+2,8,j*4+2,0,1,1,1,dark)}
 for(let i=0;i<11;i++)for(const y of [0,4]){const p=i*4+2,k=y?'wall_arched':i%3===1?'wall_pillar':'wall';put(k,p,y,0,0);put(k,p,y,S,pi);put(k,0,y,p,pi/2);put(k,S,y,p,-pi/2)}
 // orta yükselti: iki rampa, korkuluksuz
 for(let a=0;a<2;a++)for(let c=0;c<2;c++)put('floor_tile_large',20+a*4,PH-.05,20+c*4,a*pi/2);rects.push([18,26,18,20,-1,PH],[18,26,24,26,-1,PH],[18.2,25.8,20,24,-1,PH-.05])
 for(let i=0;i<2;i++){put('wall',20+i*4,0,18.3,pi,1,PH/4,.6);put('wall',20+i*4,0,25.7,0,1,PH/4,.6)}for(const [x,r] of [[18.3,-pi/2],[25.7,pi/2]])for(const v of [19,25])put('wall',x,0,v,r,.5,PH/4,.6)
 two((m,r)=>{const [x,v]=m(18,22);put('stairs',x,0,v,-pi/2+r,.8,PH/5.1,1)})
 // siperler
 const wall=(x,v,ry,n='wall')=>two((m,r)=>{const [a,b]=m(x,v);put(n,a,0,b,ry+r);rects.push(ry?[a-.5,a+.5,b-2,b+2,-1,4]:[a-2,a+2,b-.5,b+.5,-1,4])})
 const door=(x,v,ry)=>two((m,r)=>{const [a,b]=m(x,v);put('wall_doorway',a,0,b,ry+r);for(const [p,q] of [[-2,-1],[1,2]])rects.push(ry?[a-.5,a+.5,b+p,b+q,-1,4]:[a+p,a+q,b-.5,b+.5,-1,4]);rects.push(ry?[a-.5,a+.5,b-1,b+1,2.75,4]:[a-1,a+1,b-.5,b+.5,2.75,4])})
 const prop=(n,x,v,h,rx,rz=rx,s=.8,ry=0)=>two((m,r)=>{const [a,b]=m(x,v);put(n,a,0,b,ry+r,s);rects.push([a-rx,a+rx,b-rz,b+rz,-1,h])})
 wall(8,10,0);wall(12,10,0,'wall_arched');door(16,10,0);wall(18,6,pi/2);door(18,2,pi/2);wall(8,28,pi/2);door(8,32,pi/2);wall(32,14,pi/2,'wall_shelves')
 for(const [x,v] of [[10,20],[22,9]])two(m=>{const [a,b]=m(x,v);put('pillar_decorated',a,0,b,v<20?0:pi/2,1,1);rects.push([a-.8,a+.8,b-.8,b+.8,-1,4]);put('pillar',a,4,b,0,1,1)})
 prop('box_large',22,14,1.2,.6);prop('box_large',23.3,14.2,1.2,.6,.6,.8,.3);prop('barrel_large',5,14,1.6,.72);prop('crates_stacked',27,7,1.7,.85);prop('barrel_large',31,5,1.6,.72);prop('box_large',12.5,37,1.2,.6);prop('keg',4,37.6,1.6,.72,.75);prop('crates_stacked',14,27.5,1.7,.85);prop('box_large',36,21,1.2,.6,.6,.8,.2);prop('barrier',29.5,17.5,.95,1.7,.25,.85);prop('table_medium_broken',11,5,.72,.85,.9,.8)
 const fp=[],torch=(x,v,r)=>{const a=sin(r),b=cos(r);put('torch_mounted',x+a*.5,2.4,v+b*.5,r,1.3);fp.push([x+a*.98,3.05,v+b*.98,.85]);z.lamps.push({x:x+a*1.5,y:3.4,z:v+b*1.5,r:19,i:50,c:0xffa054})}
 for(const p of [6,18,30]){torch(p+4,0,0);torch(p,S,pi);torch(0,p+4,pi/2);torch(S,p,-pi/2)}z.lamps.push({x:22,y:6.6,z:22,r:24,i:70,c:0xbfd0ff,steady:1})
 for(const [x,v,r,n] of [[14,0,0,'banner_triple_yellow'],[26,0,0,'banner_triple_yellow'],[18,S,pi,'banner_thin_blue'],[30,S,pi,'banner_thin_blue'],[0,14,pi/2,'banner_red'],[S,30,-pi/2,'banner_red']])put(n,x,2.2,v,r,1.3)
 for(const q of Object.values(inst)){const m=new T.InstancedMesh(src[q.n],q.m,q.l.length);q.l.forEach((x,i)=>m.setMatrixAt(i,x));m.frustumCulled=false;root.add(m)}flames(root,fp,time);z.reindex()
 z.name='Arena';z.surface=(x,v)=>'footstep_concrete';z.hud=()=>['Arena',''];z.place=()=>'Arena';z.sight=(x,y,v,a,b,c)=>{const d=hypot(a-x,b-y,c-v),n=Math.ceil(d/.45);for(let i=1;i<n;i++){const t=i/n;if(z.solid(x+(a-x)*t,y+(b-y)*t,v+(c-v)*t,.02))return false}return true}
 z.spawns=[[3,3],[41,41],[41,4],[3,40],[13,3.5],[31,40.5],[3.4,24],[40.6,20],[36,9],[8,35],[22,4],[22,40],[3,11],[41,33]]
 z.pads=[['silah',22,22],['can',6,6.5],['can',38,37.5],['silah',12.4,16],['silah',31.6,28],['can',22,31.5]]
 z.cand=(o,x,v,P)=>{if(ctx.pvpOn?.())return;const d=hypot(x-3,v-3);if(d<3)o.push({key:'acik',label:'Ormana çık',d:d-1,ic:'arrow-up',at:[3+z.wx-1000,1.2,3],ar:.8,act:()=>zs.exit()})}
 z.mini=g=>{g.fillStyle='#a08e72';g.fillRect(0,0,S,S);g.fillStyle='#c9b48e';g.fillRect(18,18,8,8);g.fillRect(14,20,4,4);g.fillRect(26,20,4,4);g.fillStyle='#4a4038';for(const r of rects)if(r[5]>PH&&r[4]<1)g.fillRect(r[0],r[2],r[1]-r[0],r[3]-r[2]);ctx.pvpMini?.(g,z)}
 return z}

