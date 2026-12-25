// ═══════════════ v26 BMX rampaları: yer ve biçim ═══════════════
// Arazi (forest.js) buradan düzlenir ve ağaçtan temizlenir, gparkur.js aynı biçimi çizer ve bastırır. Yerel koordinat, metre.
const {sin,cos,abs,min,max,hypot,atan2,PI:pi}=Math,sst=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export const PUMP={x:-51,z:11,hx:12.4,hz:7}
const yan=(v,w)=>1-sst(w,w+.55,abs(v))
// u gidiş yönünde, v sağa. Kalkışın eğimi uçta en dik yerdedir, iniş uzun ve yumuşaktır
const cift=(u,v)=>yan(v,1.05)*(u<-2.8?.95*max(0,(u+6)/3.2)**1.6:u<-2.1?.95*(1-sst(-2.8,-2.1,u)):u<1.2?0:u<2?.9*sst(1.2,2,u):u<2.4?.9:.9*(1-sst(2.4,6.4,u)))
const masa=(u,v)=>yan(v,1.2)*(u<-1.2?.75*max(0,(u+4)/2.8)**1.5:u<1.2?.75:.75*(1-sst(1.2,4.6,u)))
const pump=(u,v)=>{ // u doğu, v güney; ovalin düzlükleri v=±4,2
 const d=abs(u)>6?hypot(abs(u)-6,v)-4.2:abs(v)-4.2,k=sst(5.4,6.6,abs(u))
 const viraj=1.15*sst(-.5,1.3,d)*(1-sst(1.45,2.1,d))*k,y=(1-sst(.95,1.5,abs(d)))*(1-k)
 return max(viraj,v<0?y*.42*(.5-.5*cos((u+6.4)/3.2*2*pi)):y*(u<-1.3?.95*sst(-4.4,-1.3,u):u<1?.95:.95*(1-sst(1,4.6,u))))}
// yolun yanına, iki nokta arasının ortasına
const yolda=(p,q,yana,h,L,W)=>{const l=hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l;return {x:(p[0]+q[0])/2-dz*yana,z:(p[1]+q[1])/2+dx*yana,dx,dz,h,u0:-L,u1:L,W,ac:yana?14:9}}
export const RAMPA=[
 {x:PUMP.x,z:PUMP.z,dx:1,dz:0,h:pump,u0:-PUMP.hx,u1:PUMP.hx,W:PUMP.hz,ac:14,duz:1},
 ...[[[-54,-8],[-76,-4]],[[-104,8],[-124,2]],[[-143,-26],[-148,-56]],[[-106,42],[-104,76]],[[-50,152],[-14,162]],[[-184,-46],[-212,-26]]].map(([p,q])=>yolda(p,q,3.1,cift,6.5,1.7)),
 // kuleden göle iniş: üç masa, yolun üstünde
 ...[[[-374,104],[-350,78]],[[-336,44],[-326,18]],[[-308,-2],[-286,-16]]].map(([p,q])=>yolda(p,q,0,masa,4.8,1.8))
]
export const GOLR={x0:-294.5,x1:-287,z:-46,W:1.3,H:1.75} // göl atlayışı, doğuya
export const INIS=[[-392,115],[-374,104],[-350,78],[-336,44],[-326,18],[-308,-2],[-286,-16],[-296,-32],[-303,-44.5]]
export const yerel=(r,x,z)=>{const X=x-r.x,Z=z-r.z;return [X*r.dx+Z*r.dz,-X*r.dz+Z*r.dx]}
// ağaç, taş ve kütük durmayan yerler
export const acik=(x,z)=>{for(const r of RAMPA){if(abs(x-r.x)>22||abs(z-r.z)>22)continue;const [u,v]=yerel(r,x,z);if(abs(u)<r.ac&&abs(v)<r.W+(r.duz?1.4:.5))return true}return x>-38.8&&x<-34&&z>2&&z<10||x>-309&&x<-283&&abs(z-GOLR.z)<2.6}
export const duzluk=(x,z)=>1-sst(1,8,hypot(max(abs(x-PUMP.x)-PUMP.hx,0),max(abs(z-PUMP.z)-PUMP.hz,0)))
