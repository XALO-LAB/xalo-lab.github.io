// ═══════════════ v27 kanat: uçuş yerleri. Kartal dünya, Gönen yerel koordinat ═══════════════
const {hypot,max,min}=Math
export const DENIZ=-111.15,TAVAN=70
// geçiş bulutları. Çıkış: öbür haritada nerede, hangi yöne
export const BULUT={
 K:{x:-40,y:-38,z:-430,r:44,h:20,cik:{x:-425,z:-34,yk:62,h:-1.62}},
 G:{x:-434,z:-52,yk:44,r:26,h:15,cik:{x:-40,y:40,z:-262,h:-2.99}}
}
// yükselen hava: [x,z,yarıçap,güç]. Gönen'de tavana, Kartal'da y 60'a kadar
export const ISI={
 G:[[-398,120,34,3.4],[-420,-186,30,4.4],[176,-34,52,3],[-292,92,34,3],[-192,-98,26,3],[-51,11,24,2.6]],
 K:[[0,14,34,3.2],[-150,120,46,3],[190,110,46,3],[290,-150,30,3]]
}
const kup=(d,r)=>{const k=max(0,1-(d/r)**2);return k*k*(3-2*k)}
export function isi(L,x,z,k=1){let v=0;for(const [a,b,r,g] of L){const d=hypot(x-a,z-b);if(d<r)v=max(v,g*min(1,kup(d,r)*1.6))}return v*k}
// halkalar. Gönen'de üçüncü sayı ağaçların üstünden değil yerden yüksekliktir
export const HALKA=6.5,ITIS=3.4
export const TUR={
 K:{ad:'Kanat turu, Kartal',id:'kanatK',bas:[0,2.1,-13.2,0],h:[[0,-3,-62],[-26,-10,-132],[-84,-20,-190],[-158,-31,-206],[-222,-43,-172],[-226,-55,-112],[-168,-64,-82],[-98,-72,-94],[-34,-79,-130],[34,-86,-150],[104,-92,-138],[166,-97,-116]],esik:[50,56,68]},
 G:{ad:'Kanat turu, Gönen',id:'kanatG',bas:[-396,0,113,-.55],h:[[-378,31,84],[-356,31,48],[-330,31,14],[-296,30,-20],[-262,28,-44],[-230,29,-70],[-196,30,-96],[-156,30,-102],[-118,30,-86],[-86,29,-58],[-58,28,-26],[-34,27,8],[10,26,20],[54,25,6],[70,23,-38],[34,19,-70]],esik:[45,52,64]}
}
