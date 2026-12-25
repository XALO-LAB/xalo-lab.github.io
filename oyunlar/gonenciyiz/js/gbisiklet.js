import * as T from './three.js'
import {bisiklet} from './bisiklet.js'
// ═══════════════ v26 bisiklet yeri: etkinlik tahtasının karşısında, orman yolunun öbür kenarında ═══════════════
const {hypot,cos,sin,PI:pi}=Math
export function bisikletYeri(ctx,{W,F,H,B}){
 const M=H.MAT,b=H.builder(B),g0=F.ground
 // tasarlanan yerin yakınında boş bir dikdörtgen
 let X=-24.5,Z=-4;ara:for(let t=0;t<260;t++){const a=t*2.4,d=.16*Math.sqrt(t)*1.6,x=-24.5+cos(a)*d,z=-4.1+sin(a)*d;for(const [i,j] of [[-2,0],[-1,0],[0,0],[1,0],[2,0],[-1,1.6],[1,1.6]])if(F.nearSolid(x+i,z+j,.75)||F.pathDist(x+i,z+j).d<.75||F.rd(x+i,z+j,F.OUT)<.6)continue ara;X=x;Z=z;break}
 const y=Math.max(...[-2,2].flatMap(i=>[-.7,.7].map(j=>g0(X+i,Z+j))))
 b.box(X,y-.12,Z,4.5,.3,1.9,M.deck||M.beam);H.platforms.push({x0:X-2.25,x1:X+2.25,z0:Z-.95,z1:Z+.95,y:()=>y+.03})
 for(const s of [-2.1,2.1])for(const [k,h] of [[-.8,2.15],[.8,2.45]]){b.box(X+s,y+h/2,Z+k,.11,h,.11,M.beam);H.rects.push([X+s-.07,X+s+.07,Z+k-.07,Z+k+.07,-9,y+h,'direk'])}
 b.box(X,y+2.36,Z,4.9,.07,2.25,M.roof,{rx:-.185});for(const k of [-.8,.8])b.box(X,y+(k<0?2.15:2.45)-.05,Z+k,4.4,.1,.09,M.beam)
 for(const h of [.42,.8])b.tube([X-2.1,y+h,Z-.62],[X+2.1,y+h,Z-.62],.022,M.steel)
 for(let i=0;i<8;i++){const x=X-1.75+i*.5;for(const s of [-.05,.05])b.tube([x+s,y+.03,Z-.28],[x+s,y+.42,Z-.62],.011,M.steel)}
 // pompa
 b.cyl(X+2.42,y+.38,Z+.55,.035,.035,.7,M.steel,{n:12});b.box(X+2.42,y+.03,Z+.55,.26,.04,.16,M.black);b.box(X+2.42,y+.78,Z+.55,.26,.03,.03,M.black)
 {const c=document.createElement('canvas');c.width=512;c.height=170;const k=c.getContext('2d');k.fillStyle='#15161a';k.fillRect(0,0,512,170);k.fillStyle='#d4ff1e';k.font='900 132px Outfit,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText('BMX',256,94);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(1.25,.415),new T.MeshStandardMaterial({map:t,roughness:.6}));m.position.set(X,y+2.68,Z+.96);B.add(m);b.box(X,y+2.68,Z+.93,1.33,.49,.05,M.beam)}
 b.flush()
 const L=[[1,3,4],[2,4,8],[5,3,4],[3,0,1]].map((r,i)=>{const q=bisiklet(r),k=[0,2,5,7][i],w=new T.Group();q.guncel({pd:.6+i,yt:.06,gd:i%2?.25:-.2});w.add(q.g);w.position.set(X-1.75+k*.5,y+.03,Z+.12);B.add(w);return w})
 H.rects.push([X-2,X+2,Z-.72,Z+.1,-9,y+.75,'bisiklet'])
 W.bisYer=[X,Z]
 return {name:'bisiklet',
  candidates(x,z){const d=hypot(X-x,Z+.7-z);return d<2.7?[{key:'bmxAl',label:'Bisiklete bin',d:d-1.9,ic:'gamepad-2',at:[X,y+.9,Z+.2],ar:1.1,act:()=>ctx.bmx().bin()},{key:'bmxRenk',label:'Bisikletin rengi',d:d-1.2,ic:'spray-can',at:[X+1.6,y+1.2,Z-.5],ar:.5,act:()=>ctx.bmx().renkSec()}]:[]},
  update(dt,c){const g=hypot(c.x-X,c.z-Z)<70;for(const w of L)w.visible=g}}
}
