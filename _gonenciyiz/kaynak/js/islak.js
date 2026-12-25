// ═══════════════ Yağmurdan sonra ıslak taş ve ahşap ═══════════════
// Yağmurda 25 saniyede ıslanır, dinince 3 dakikada kurur. Yalnız malzemenin parlaklığı ve rengi oynar, yeni çizim yoktur.
export function islaklik(){
 const L=new Map();let k=0,son=-1
 return {
  get k(){return k},set k(v){k=v},
  ekle(...m){for(const x of m)if(x?.isMeshStandardMaterial&&!L.has(x)){L.set(x,{r:x.roughness,c:x.color.clone()});son=-1}},
  guncel(dt,hava){
   k=Math.max(0,Math.min(1,k+(hava===1||hava===4?dt/25:hava===3?-dt/40:-dt/180)))
   if(Math.abs(k-son)<.004&&!(k===0&&son!==0))return
   son=k
   // önce parlaklık kaybolur, koyuluk en son gider
   const p=k*k*(3-2*k),koyu=1-.42*Math.sqrt(k)
   for(const [m,o] of L){m.roughness=o.r+(Math.min(o.r,.17)-o.r)*p;m.color.copy(o.c).multiplyScalar(koyu)}
  }
 }
}
