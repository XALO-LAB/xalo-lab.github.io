
import {registerTableGame,deck,shuffle,rk,sortHand,SYM,SUITS} from './masa.js'
// İhaleli batak, tekli. En az 5 ile girilir; herkes pas derse dağıtan 4 ile alır. Yerdeki en yüksek kart geçilebiliyorsa geçilir,
// renk yoksa koz atılır, koz oynanmadan koz çıkılmaz. Alan sözünü tutarsa aldığı el, tutamazsa eksi ihale yazılır; hiç el alamayan da batar.
const {floor,max,min,random}=Math,KN={S:'Maça',H:'Kupa',D:'Karo',C:'Sinek'}
export function legal(S,p){const h=S.hands[p],T=S.trick,k=S.koz;if(!T.length){const n=h.filter(c=>c[1]!==k);return S.acik||!n.length?h:n}
 const s=T[0].c[1],same=h.filter(c=>c[1]===s),trT=T.filter(t=>t.c[1]===k),hi=L=>max(0,...L.map(t=>rk(t.c)))
 if(same.length){if(s!==k&&trT.length)return same;const m=hi(T.filter(t=>t.c[1]===s)),up=same.filter(c=>rk(c)>m);return up.length?up:same}
 const tr=h.filter(c=>c[1]===k);if(tr.length){const up=tr.filter(c=>rk(c)>hi(trT));return up.length?up:tr}return h}
export const winner=(T,k)=>T.reduce((a,t)=>t.c[1]===a.c[1]?rk(t.c)>rk(a.c)?t:a:t.c[1]===k?t:a).p
function yeni(S,api){S.r++;const D=shuffle(deck());S.hands=[0,1,2,3].map(i=>D.slice(i*13,i*13+13));S.bid=[null,null,null,null];S.top=4;S.al=-1;S.koz='';S.trick=[];S.won=[0,0,0,0];S.acik=false;S.ph='ihale';S.dag=(S.dag+1)%4;S.who=(S.dag+1)%4;S.res=null;S.son=null;S.turnKey++;api.sfx('kartkar')}
const est=(h,k)=>{let t=0;for(const s of SUITS){const L=h.filter(c=>c[1]===s).map(rk).sort((a,b)=>b-a);if(s===k){for(const r of L)t+=r===14?1:r===13?.95:r===12?.8:r===11?.6:0;t+=max(0,L.length-3)*.75}else{if(L[0]===14)t+=.95;if(L.includes(13)&&L.length>1)t+=.65;if(L.includes(12)&&L.length>2)t+=.25;const kz=h.filter(c=>c[1]===k).length;if(L.length===0&&kz>2)t+=.9;else if(L.length===1&&kz>2)t+=.5}}return t}
const bestK=h=>[...SUITS].map(s=>({s,v:est(h,s)+h.filter(c=>c[1]===s).length*.05})).sort((a,b)=>b.v-a.v)[0]
function puan(S,api){const b=S.top;S.fark=S.won.map((w,p)=>p===S.al?w>=b?w*10:-b*10:w?w*10:-b*10);S.fark.forEach((f,p)=>S.score[p]+=f);S.ph='sonuc';S.wait=6;S.who=-1;if(S.r>=S.tur){S.bitti=true;const m=max(...S.score);S.score.forEach((s,p)=>api.score(p,'batak',s,s===m?1:0))}}
registerTableGame({id:'batak',name:'Batak',kisa:'Kaç el alacağını söyle, sözünü tut',min:4,max:4,time:30,info:'İhaleli, tekli. En az 5 el sözüyle girilir. Hiç el alamayan da batar.',
 options:[{k:'tur',ad:'Kaç el',v:[[3,'3 el'],[5,'5 el'],[9,'9 el']],d:1}],
 help:'<p>İhaleyi en yüksek söyleyen alır, kozu seçer ve ilk kartı oynar. Herkes pas derse dağıtan 4 ile alır.</p><p>Çıkılan renge uyulur. Yerdeki en yüksek kart geçilebiliyorsa geçilir. Renk yoksa koz atılır. Koz oynanmadan koz çıkılmaz.</p><p>Alan sözünü tutarsa el başına 10 puan, tutamazsa ihale kadar eksi. Diğerleri el başına 10; hiç el alamayan ihale kadar eksi.</p>',
 setup:({names,opt})=>{const S={names:[...names],tur:opt.tur,score:[0,0,0,0],dag:floor(random()*4),r:0,wait:0,turnKey:0,bitti:false};yeni(S,{sfx(){}});return S},
 rename(S,p,n){S.names[p]=n},turn:S=>S.who,
 act(S,p,m,api){if(m.k==='tekrar'){if(!S.bitti||S.wait>0)return false;S.bitti=false;S.r=0;S.score=[0,0,0,0];yeni(S,api);return true}
  if(S.who!==p||S.wait>0)return false;S.turnKey++
  if(S.ph==='ihale'){if(m.k!=='ihale')return false;const v=m.v|0;if(v&&(v<=S.top||v>13||v<5))return false;S.bid[p]=v;if(v){S.top=v;S.al=p}api.sfx('ui_select_001');const kal=[0,1,2,3].filter(q=>S.bid[q]!==0);
   if(S.al<0&&!kal.length){S.al=S.dag;S.top=4;S.ph='koz';S.who=S.al;return true}if(S.al>=0&&(kal.length===1||S.top===13)&&S.bid.every((b,q)=>b!==null||S.top===13)){S.ph='koz';S.who=S.al;return true}
   let q=p;do q=(q+1)%4;while(S.bid[q]===0);S.who=q;return true}
  if(S.ph==='koz'){if(m.k!=='koz'||!SUITS.includes(m.v))return false;S.koz=m.v;S.ph='oyun';api.sfx('ui_confirmation_001');return true}
  if(S.ph==='oyun'){if(m.k!=='at'||!legal(S,p).includes(m.c))return false;S.hands[p]=S.hands[p].filter(c=>c!==m.c);S.trick.push({p,c:m.c});if(m.c[1]===S.koz)S.acik=true;api.sfx('kartkoy');if(S.trick.length===4){S.who=-1;S.son=winner(S.trick,S.koz);S.wait=1.5}else S.who=(p+1)%4;return true}
  return false},
 next(S,api){if(S.ph==='sonuc'){if(!S.bitti)yeni(S,api);return}const w=S.son;S.won[w]++;S.trick=[];S.son=null;S.turnKey++;api.sfx('kartkay');if(!S.hands[0].length)return puan(S,api);S.who=w},
 over:S=>S.bitti&&!(S.wait>0),
 auto:(S,p)=>S.ph==='ihale'?{k:'ihale',v:0}:S.ph==='koz'?{k:'koz',v:bestK(S.hands[p]).s}:{k:'at',c:legal(S,p).sort((a,b)=>rk(a)-rk(b))[0]},
 view:(S,p)=>({names:S.names,ph:S.ph,who:S.wait>0?-1:S.who,bid:S.bid,top:S.top,al:S.al,koz:S.koz,trick:S.trick,won:S.won,score:S.score,r:S.r,tur:S.tur,son:S.son,cnt:S.hands.map(h=>h.length),dag:S.dag,hand:p>=0?S.hands[p]:[],leg:p>=0&&S.ph==='oyun'&&S.who===p&&!(S.wait>0)?legal(S,p):[],fark:S.ph==='sonuc'?S.fark:null,bitti:S.bitti&&!(S.wait>4)}),
 bot(v,p){if(v.ph==='ihale'){const e=floor(bestK(v.hand).v+.35+random()*.5);return {k:'ihale',v:e>v.top?max(5,v.top+1):0}}if(v.ph==='koz')return {k:'koz',v:bestK(v.hand).s}
  const L=[...v.leg].sort((a,b)=>rk(a)-rk(b)),T=v.trick;if(!T.length){const as=L.filter(c=>c[1]!==v.koz&&rk(c)===14),kz=L.filter(c=>c[1]===v.koz);if(as.length)return {k:'at',c:as[0]};if(p===v.al&&kz.length&&rk(kz[kz.length-1])>=12)return {k:'at',c:kz[kz.length-1]};const n=L.filter(c=>c[1]!==v.koz);return {k:'at',c:(n.length?n:L)[random()<.25?floor(random()*(n.length||L.length)):0]}}
  const w=L.filter(c=>winner([...T,{p,c}],v.koz)===p);if(w.length)return {k:'at',c:T.length===3?w[0]:w[w.length-1]};const n=L.filter(c=>c[1]!==v.koz);return {k:'at',c:(n.length?n:L)[0]}},
 tags:v=>v.names.map((_,p)=>({l:v.score[p],s:v.ph==='ihale'?v.bid[p]===null?'':v.bid[p]?String(v.bid[p]):'Pas':v.fark?(v.fark[p]>0?'+':'')+v.fark[p]:v.won[p]+(p===v.al?' / '+v.top:'')+' el',win:v.fark?v.fark[p]>0:v.son===p})),
 table(v,{L,me}){const o=[];v.trick.forEach((t,i)=>{const q=L.at(t.p,.17);o.push({id:'t'+v.r+t.c,t:'card',f:t.c,...q,y:i*.0012,s:1.6,from:L.at(t.p,.7)})})
  for(let p=0;p<4;p++){if(p!==me){const n=v.cnt[p];for(let i=0;i<n;i++){const u=(i-(n-1)/2),q=L.at(p,.66-Math.abs(u)*.004,u*.021);o.push({id:'e'+v.r+p+'_'+i,t:'card',f:null,...q,r:q.r-u*.035,y:i*.0007,s:.92})}}for(let i=0;i<v.won[p];i++){const q=L.at(p,.48+(i%2)*.004,.24+i*.012);o.push({id:'w'+v.r+p+'_'+i,t:'card',f:null,...q,r:q.r+(i%2?.12:-.05),y:i*.001,s:.5})}}
  if(v.koz){const q=L.mid(0,0);o.push({id:'koz'+v.r,t:'text',text:SYM[v.koz],color:/[HD]/.test(v.koz)?'#ff6a6a':'#f3e6bf',size:.12,...q,anlik:1})}return o},
 hud(v,{me}){const my=me>=0,turn=my&&v.who===me,b=[];if(turn&&v.ph==='ihale'){b.push({t:'Pas',m:{k:'ihale',v:0},c:'kir'});for(let i=max(5,v.top+1);i<=13;i++)b.push({t:String(i),m:{k:'ihale',v:i},c:'dar'})}if(turn&&v.ph==='koz')for(const s of SUITS)b.push({t:SYM[s]+' '+KN[s],m:{k:'koz',v:s}});if(v.bitti&&my)b.push({t:'Yeniden oyna',m:{k:'tekrar'},c:'ana'})
  const who=v.who>=0?turn?'Sıra sende':'Sıra: '+v.names[v.who]:'',m=max(...v.score),line=v.bitti?v.names.filter((_,p)=>v.score[p]===m).join(', ')+' kazandı':v.ph==='ihale'?(turn?'Kaç el alırsın? Bir sayı söyle ya da pas de':who):v.ph==='koz'?turn?'İhale sende. Kozu seç':v.names[v.al]+' koz seçiyor':v.ph==='sonuc'?v.names[v.al]+' '+(v.won[v.al]>=v.top?'sözünü tuttu':'battı'):turn?new Set(v.leg.map(c=>c[1])).size===1&&v.leg.length<v.hand.length?KN[v.leg[0][1]]+' at':'Bir kart at':who
  return {title:'Batak · '+v.r+'. el / '+v.tur,cip:[...(v.ph==='ihale'?[{t:v.al>=0?'En yüksek '+v.top+': '+v.names[v.al]:'İhale açılmadı'}]:[]),...(v.koz?[{t:'Koz '+SYM[v.koz]+' '+KN[v.koz]}]:[]),...(v.al>=0&&v.ph!=='ihale'?[{t:v.names[v.al]+' '+v.top+' söyledi, '+v.won[v.al]+' aldı'}]:[])],line,hand:my?sortHand(v.hand,v.koz):[],legal:turn&&v.ph==='oyun'?v.leg:null,play:c=>({k:'at',c}),btn:b}}
})

