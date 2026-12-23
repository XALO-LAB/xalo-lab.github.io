
import * as T from './three.js'
const W=3.94,Z=4,Y=1.86,X=-8.567
export function television({box,tube,bulb,mesh,group,A,lit,light,oak,walnut,brass,metal,batch}){
 const unit=group(A),black='#111827'
 function slab(...args){let [x,y,z,w,h,d,c,r=0]=args;return box(x,y,z,w,h,d,c,r,unit)}
 slab(-8.839,1.78,Z,.08,3.47,6.18,'#493228')
 for(let i=-26;i<=26;i++)slab(-8.762,1.78,Z+i*.116,.096,3.435,.083,i%3===1?'#986242':'#88583c')
 slab(-8.669,Y,Z,.18,W*9/16+.105,W+.106,black,.047)
 slab(-8.577,Y,Z,.016,W*9/16+.032,W+.028,'#283341')
 let image=document.createElement('canvas');image.width=1280;image.height=720
 let c=image.getContext('2d'),grad=c.createLinearGradient(0,0,0,720)
 for(let [a,b]of [[0,'#101f3c'],[.51,'#b76569'],[.65,'#ffae78'],[1,'#1b314b']])grad.addColorStop(a,b)
 c.fillStyle=grad;c.fillRect(0,0,1280,720)
 c.fillStyle='#ffde8c';c.beginPath();c.arc(831,377,74,0,6.29);c.fill()
 for(let j=0;j<39;j++){c.fillStyle='#ffdfa188';c.fillRect(797+22*Math.cos(j*1.47),465+6*j,61+24*Math.sin(j*2.8),2)}
 for(let [x,y,r,h,k]of [[181,467,449,125,'#714459'],[1187,502,294,121,'#563551'],[48,545,411,144,'#402943'],[1228,598,257,139,'#29243e']]){
  c.fillStyle=k;c.beginPath();c.ellipse(x,y,r,h,0,Math.PI,Math.PI*2);c.fill()
 }
 c.fillStyle='#fff7dd';c.font='italic 117px Georgia, serif';c.fillText('Kartal',109,305)
 c.font='bold 23px sans-serif';c.fillText('G Ö N E N C İ Y İ Z     /     T V',117,370)
 let map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace
 let screen=mesh(new T.PlaneGeometry(W,W*9/16),new T.MeshBasicMaterial({map}),X,Y,Z,unit)
 screen.rotation.y=Math.PI/2;screen.castShadow=false
 slab(-8.551,.693,4,.025,.014,.074,lit)
 slab(-8.39,.34,4,.72,.475,4.12,walnut,.031)
 slab(-8.378,.589,4,.754,.053,4.16,oak,.018)
 for(let s of [-1,1]){
  slab(-8.02,.338,4+s*1.32,.054,.416,1.38,oak,.016)
  slab(-7.984,.42,4+s*1.32,.028,.028,.39,brass)
  for(let k of [-1,1])slab(-8.25,.065,4+s*1.65+k*.24,.32,.129,.066,metal)
  let z=4+2.487*s
  slab(-8.359,.965,z,.568,1.884,.545,walnut,.044)
  slab(-8.07,.976,z,.055,1.821,.498,black,.023)
  slab(-8.329,.052,z,.65,.104,.628,metal,.025)
  for(let [y,r] of [[.425,.191],[.931,.191],[1.417,.122],[1.705,.053]]){
   tube([-8.045,y,z],[-8.01,y,z],r,'#44505a',unit)
   mesh(new T.TorusGeometry(r*.92,.009,6,32),brass,-8.003,y,z,unit).rotation.y=Math.PI/2
   bulb(-8.006,y,z,.027,r*.81,r*.81,'#171725',unit)
   bulb(-7.99,y,z,.041,r*.41,r*.41,'#3e424e',unit)
  }
 }
 slab(-7.999,.322,4,.105,.268,1.1,black,.012)
 for(let j=-1;j<2;j++)slab(-7.941,.34,4+j*.047,.014,.021,.012,lit)
 for(let a of [-.428,.428])tube([-7.949,.335,Z+a],[-7.91,.335,Z+a],.074,metal,unit)
 tube([-8.2,0,7.43],[-8.2,1.93,7.43],.035,metal,unit)
 tube([-8.2,1.61,7.43],[-8.2,2.07,7.43],.333,lit,unit,.22)
 batch(unit);light(-7.96,1.71,7.37,4)
}
export function videoId(input){
 let url
 try{url=new URL(/^[a-z]+:\/\//i.test(input)?input:'https://'+input)}catch{return null}
 if(!['https:','http:'].includes(url.protocol)||url.port||url.username||url.password)return null
 let host=url.hostname.replace(/^(www\.|m\.|music\.)/,''),[part,id]=url.pathname.slice(1).split('/')
 if(host==='youtu.be')id=part
 else if(host==='youtube.com'||host==='youtube-nocookie.com'){
  if(part==='watch')id=url.searchParams.get('v')
  else if(!['embed','shorts','live','v'].includes(part))return null
 }else return null
 if(!/^[a-zA-Z0-9_-]{11}$/.test(id||''))return null
 let t=url.searchParams.get('t')||url.searchParams.get('start')||'0',v=t.match(/^(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?$/)
 return {id,start:v?Math.min(86400,(+v[1]||0)*3600+(+v[2]||0)*60+(+v[3]||0)):0}
}

