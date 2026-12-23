
// Fixed-step ballistic motion. A fresh press starts the second arc.
const gravity=18.9
export class Jump{
 constructor(){this.reset()}
 reset(){this.g=this.g||gravity;this.count=this.y=this.speed=this.phase=this.duration=this.time=0}
 launch(inside){
  if(this.count>=2)return false
  if(++this.count===1)this.speed=5.86*(this.boost||1)
  else{
   const headroom=Math.max(0,(inside?1.38:2.06)-this.y)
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
  if(inside&&this.y>1.38){this.y=1.38;this.speed=Math.min(0,this.speed)}
  if(this.count===2){
   this.time+=dt
   this.phase=Math.min(1,this.time/(this.duration*.93))
  }
  if(this.y>0)return false
  this.reset();return true
 }
}

