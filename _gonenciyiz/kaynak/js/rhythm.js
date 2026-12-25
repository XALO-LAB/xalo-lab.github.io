
// Shared simulation clock for the timing rail, character and remote pose.
export const beat=1.86, length=3*beat
export const beats=[.61,.51,.67]
export const widths=[.18,.15,.128]
export function timing(t,hits){
 const stage=Math.min(2,Math.floor(t/beat)),progress=Math.min(1,t/beat-stage)
 const offset=progress-beats[stage]
 return {stage,progress,center:beats[stage],width:widths[stage],
  state:hits>stage?'hit':hits<stage||offset>widths[stage]?'late':offset< -widths[stage]?'early':'ready'}
}
export function rollMotion(t){
 const smooth=(a,b)=>{const v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)}
 const lift=smooth(.05,.88),turn=smooth(1.42,3.65),press=smooth(3.55,4.99),finish=smooth(4.97,length)
 const pulse=beats.reduce((v,b,i)=>v+Math.exp(-(((t/beat-i-b)*8)**2)),0)
 return {lift,turn,press,finish,pulse,grip:.2+.3*lift+.28*turn+.19*pulse,

 y:1.055+lift*.139+.026*pulse+finish*.08,
 twist:.49*Math.sin(9*t)*Math.sin(Math.PI*turn)+.3*press-.2*finish}
}

