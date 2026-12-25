
// Sabit adımlı balistik zıplama. İkinci basış ikinci yayı, üçüncü basış geri taklayı başlatır.
const gravity=18.9
export class Jump{
 constructor(){this.reset()}
 reset(){this.g=this.g||gravity;this.count=this.org=this.y=this.speed=this.phase=this.duration=this.time=0;this.flip=0;this.flipDur=0}
 // altındaki zemin değişince: yükseklik ve kalkış noktası birlikte kayar
 rebase(d){this.y+=d;this.org+=d}
 get rise(){return this.y-this.org}
 // yere inişe kalan süre
 left(){return (this.speed+Math.sqrt(Math.max(0,this.speed**2+2*this.g*this.y)))/this.g}
 // inside: kapalı yerde en çok yükselme, açıkta false
 launch(inside){
  if(this.count>=2){
   if(this.flip)return false
   const head=Math.max(0,inside?inside-this.y:2.3-this.rise)
   this.speed=Math.max(this.speed,Math.min(4.4*Math.sqrt(this.boost||1),Math.sqrt(2*this.g*head)))
   this.flip=.0001;this.flipDur=Math.min(.62,Math.max(.2,this.left()*.92));return 'flip'
  }
  if(++this.count===1)this.org=this.y,this.speed=5.86*(this.boost||1)
  else{
   const headroom=Math.max(0,inside?inside-this.y:2.06-this.rise)
   this.speed=Math.min(6.48*(this.boost||1),Math.sqrt(2*this.g*headroom))
   this.duration=(this.speed+Math.sqrt(this.speed**2+2*this.g*this.y))/this.g
   this.time=0
  }
  return true
 }
 advance(dt,inside){
  if(!this.count)return false
  this.y+=this.speed*dt-this.g*dt*dt/2
  this.speed-=this.g*dt
  if(inside&&this.y>inside){this.y=inside;this.speed=Math.min(0,this.speed)}
  if(this.flip)this.flip=Math.min(1,this.flip+dt/this.flipDur)
  if(this.count===2){
   this.time+=dt
   this.phase=Math.min(1,this.time/(this.duration*.93))
  }
  if(this.y>0)return false
  this.reset();return true
 }
}

