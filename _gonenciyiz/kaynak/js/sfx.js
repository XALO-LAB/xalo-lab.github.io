
// Sentez ses efektleri: dosya gerekmez, hepsi Web Audio ile üretilir.
// uzak verilirse başka oyuncunun sesidir: uzak.k uzaklığa göre kısar, kayıt yoksa sentez çalınmaz
export function sfx(getAc,uzak){
 const live=()=>{const ac=getAc();return ac&&ac.state==='running'?ac:null}
 function noise(ac,{type='lowpass',f=800,f2=0,q=1,gain=.3,dur=.3,attack=.01,delay=0,am=0,amDepth=.6}){
  const t=ac.currentTime+delay,src=ac.createBufferSource(),flt=ac.createBiquadFilter(),g=ac.createGain()
  src.buffer=ac.noise;src.loop=true;flt.type=type;flt.Q.value=q;flt.frequency.setValueAtTime(f,t)
  if(f2)flt.frequency.exponentialRampToValueAtTime(f2,t+dur)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+attack);g.gain.setValueAtTime(gain,t+Math.max(attack,dur-.08));g.gain.exponentialRampToValueAtTime(.0001,t+dur)
  let out=g
  if(am){const lfo=ac.createOscillator(),depth=ac.createGain(),mix=ac.createGain();lfo.frequency.value=am;depth.gain.value=amDepth;mix.gain.value=1-amDepth/2;lfo.connect(depth).connect(mix.gain);g.connect(mix);out=mix;lfo.start(t);lfo.stop(t+dur+.05)}
  src.connect(flt).connect(g);out.connect(ac.destination);src.start(t,Math.random()*2);src.stop(t+dur+.05)
  return src
 }
 function tone(ac,{type='sine',f=200,f2=0,gain=.3,dur=.2,delay=0,attack=.005}){
  const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
  o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.02)
 }
 const api={
  paper(n){const ac=live();if(!ac)return
   for(let j=0;j<3;j++)noise(ac,{type:'bandpass',f:2100+j*420,f2:4300,q:.85,gain:.06,dur:.08,delay:j*.047})
   if(n)tone(ac,{f:n<0?210:360+n*105,f2:n<0?109:398+n*105,gain:.052,dur:.16})
  },
  gulp(){const ac=live();if(!ac)return;tone(ac,{f:420,f2:180,gain:.25,dur:.12});tone(ac,{f:380,f2:160,gain:.2,dur:.12,delay:.32})},
  crunch(){const ac=live();if(!ac)return;for(let i=0;i<3;i++)noise(ac,{type:'highpass',f:1800,gain:.18,dur:.07,delay:i*.11+Math.random()*.03})},
  lighter(){const ac=live();if(!ac)return;noise(ac,{type:'highpass',f:3000,gain:.2,dur:.05});noise(ac,{type:'bandpass',f:900,q:.8,gain:.12,dur:.5,delay:.08})},
  pee(dur=4.5){const ac=live();if(!ac)return;noise(ac,{type:'bandpass',f:2600,f2:1900,q:1.6,gain:.16,dur,attack:.25,am:9,amDepth:.35})},
  fart(){const ac=live();if(!ac)return;const d=.5+Math.random()*.6;noise(ac,{type:'lowpass',f:180,f2:90,q:4,gain:.5,dur:d,attack:.02,am:22+Math.random()*14,amDepth:.9});tone(ac,{type:'sawtooth',f:95,f2:60,gain:.07,dur:d})},
  splash(k=1){const ac=live();if(!ac)return;noise(ac,{type:'lowpass',f:2600,f2:240,q:.6,gain:.55*k,dur:1.1,attack:.004});noise(ac,{type:'highpass',f:1700,gain:.22*k,dur:1.5,attack:.02,delay:.03});tone(ac,{f:130,f2:42,gain:.4*k,dur:.45});for(let i=0;i<7;i++)tone(ac,{f:380+Math.random()*500,f2:160,gain:.05,dur:.1,delay:.45+i*.13+Math.random()*.08})},
  plop(){const ac=live();if(!ac)return;tone(ac,{f:520,f2:90,gain:.4,dur:.16});noise(ac,{type:'bandpass',f:1200,q:2,gain:.12,dur:.18,delay:.03})},
  grunt(){const ac=live();if(!ac)return;tone(ac,{type:'sawtooth',f:130,f2:105,gain:.06,dur:.6,attack:.08});noise(ac,{type:'bandpass',f:500,q:3,gain:.05,dur:.6,attack:.1})},
  flush(){const ac=live();if(!ac)return;noise(ac,{type:'lowpass',f:2400,f2:400,q:.7,gain:.35,dur:3,attack:.15});noise(ac,{type:'bandpass',f:700,f2:300,q:1.5,gain:.2,dur:2.6,delay:.4})},
  shower(dur=5.5){const ac=live();if(!ac)return;noise(ac,{type:'highpass',f:1500,gain:.18,dur,attack:.3})},
  sizzle(dur=3.5){const ac=live();if(!ac)return;noise(ac,{type:'highpass',f:3500,gain:.12,dur,attack:.2,am:13,amDepth:.5})},
  snore(){const ac=live();if(!ac)return;noise(ac,{type:'lowpass',f:300,q:6,gain:.25,dur:1.4,attack:.6,am:30,amDepth:.8})},
  boom(){const ac=live();if(!ac)return;noise(ac,{type:'lowpass',f:900,f2:60,gain:.9,dur:1.8,attack:.005});tone(ac,{f:90,f2:30,gain:.7,dur:1.2})},
  splat(){const ac=live();if(!ac)return;noise(ac,{type:'lowpass',f:700,f2:200,q:2,gain:.25+Math.random()*.15,dur:.15,attack:.004});tone(ac,{f:240,f2:70,gain:.12,dur:.1})},
  yuck(){const ac=live();if(!ac)return;tone(ac,{type:'triangle',f:300,f2:180,gain:.12,dur:.35});tone(ac,{type:'triangle',f:240,f2:140,gain:.1,dur:.4,delay:.3})},
  open(){const ac=live();if(!ac)return;noise(ac,{type:'lowpass',f:500,gain:.12,dur:.25,attack:.02})}
 }
 // gerçek kayıtlar: varsa sentezin yerine geçer (CREDITS.md)
 const B=(n,o)=>window.__bank?.play(n,uzak?{...o,vol:(o?.vol??1)*uzak.k}:o)||false,rec=(k,f)=>{const old=api[k];api[k]=(...a)=>{if(!live())return;if(!f(...a)&&!uzak)old(...a)}}
 rec('gulp',(k='drink',left=.5)=>{if(left>=.99){if(/can|cola|beer/.test(k))B('canopen',{vol:.6});else if(/wine|raki|vodka|whisky|milk|juice|ayran/.test(k))B(k==='wine'?'cork':'uncork',{vol:.6})}if(/wine|raki|vodka|whisky|water|milk/.test(k))B('glug',{vol:.55,delay:.12});const n=B('gulp',{vol:.95,jitter:.05});if(n){B('gulp',{vol:.8,delay:.46,jitter:.06});B('gulp',{vol:.6,delay:.9,jitter:.06});if(k==='can'||k==='cola'||k==='beer')Math.random()<.35&&B('burp',{vol:.55,delay:1.5});else if(Math.random()<.3)B('drinkah',{vol:.4,delay:1.3})}return n})
 rec('crunch',(k='')=>{const soft=/yogurt|cake|cheese|menemen|chocolate|muz|watermelon/.test(k),hard=/apple|croissant|baklava|pizza/.test(k),n=soft?'chew':hard?'crunchy':'bite';if(!B(hard?'bite':n,{vol:.8}))return false;for(const [d,v,r] of [[.32,.5,1],[.6,.42,.93],[.88,.34,.88],[1.14,.24,.84]])B(n,{vol:v*(soft?1.2:1),delay:d,rate:r});return true})
 rec('paper',n=>B('paper',{vol:n<0?.5:.4,rate:n<0?.8:1}));rec('lighter',()=>B('lighter',{vol:.6}));rec('boom',()=>B('boom',{vol:1,jitter:.02}))
 rec('pee',(d,floor)=>B(floor?'peefloor':'peebowl',{vol:.5,jitter:.02})&&(d>2.6&&B(floor?'peefloor':'peebowl',{vol:.42,delay:1.95,jitter:.03}),true))
 rec('fart',()=>B('fart',{vol:.75,rate:.8+Math.random()*.55}))
 rec('plop',()=>B('plop',{vol:.8}));rec('grunt',()=>B('grunt',{vol:.5}))
 rec('flush',()=>B('flush',{vol:.75,jitter:.02}));rec('shower',(d=5.5)=>B('shower',{vol:d>2?.5:.35,jitter:.02}));api.tap=()=>live()&&B('tap',{vol:.45})
 rec('sizzle',()=>B('sizzle',{vol:.5}));rec('snore',()=>B('snore',{vol:.55}));rec('splat',()=>B('squelch',{vol:.4+Math.random()*.2}))
 rec('open',()=>B('rpg_doorOpen_1',{vol:.35,rate:1.25}))
 api.yuck=()=>{if(live())B('cough',{vol:.6})}
 return api
}

