
import {gestures} from './social.js'
export function wheel($,play){
 const panel=$('wheel'),cursor=panel.querySelector('i')
 const tau=Math.PI*2
 let dx=0,dy=0,selected=-1
 const buttons=gestures.map((name,i)=>{
  const b=document.createElement('button'),a=i*tau/8
  b.innerHTML='<sup>'+(i+1)+'</sup>'+name
  b.style.left=50+Math.sin(a)*38+'%';b.style.top=50-Math.cos(a)*38+'%'
  b.onclick=()=>finish(i)
  panel.append(b);return b
 })
 function highlight(index){
  selected=index
  $('chosen').textContent=gestures[index]||'Hareketler'
  buttons.forEach((b,i)=>b.classList.toggle('lit',index===i))
 }
 function move(x,y){
  dx+=x;dy+=y
  const len=Math.hypot(dx,dy),radius=panel.clientWidth*.37
  if(len>radius){dx*=radius/len;dy*=radius/len}
  cursor.style.transform='translate('+dx+'px,'+dy+'px)'
  highlight(len<14?-1:Math.round(Math.atan2(dx,-dy)*8/tau+8)%8)
 }
 function show(){
  if(!panel.hidden){hide();return}
  panel.hidden=false;dx=dy=0;move(0,0)
 }
 function hide(){panel.hidden=true}
 function finish(i=selected){if(!panel.hidden){hide();play(i<0?1:i+1)}}
 return {show,hide,move,finish,active:()=>!panel.hidden}
}

