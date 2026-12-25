
// Kısa kalan 'hepsi' bahsi yeniden artırma hakkı açmaz; karşılığı olmayan bahis geri döner; bölünmeyen fiş düğmenin solundakine gider.
import {registerTableGame,deck,shuffle,rk,SYM} from './masa.js'
// Texas Hold'em, limitsiz, oyun fişiyle. Batan bot ve isteyen oyuncu yeniden fiş alır.
const {floor,max,min,random}=Math
export const HN=['Yüksek kart','Per','Döper','Üçlü','Kent','Renk','Full','Kare','Kent flöş','Flöş royal']
// 7 karttan en iyi 5: [sınıf, kırıcılar…] tek sayıya paketlenir
export function rank7(C){const cnt=Array(15).fill(0),su={S:[],H:[],D:[],C:[]};for(const c of C){const r=rk(c);cnt[r]++;su[c[1]].push(r)}
 const str=L=>{const s=new Set(L);if(s.has(14))s.add(1);for(let h=14;h>=5;h--){let k=0;while(k<5&&s.has(h-k))k++;if(k===5)return h}return 0},pk=(c,...k)=>{let v=c;for(let i=0;i<5;i++)v=v*15+(k[i]||0);return v}
 let fl=null;for(const s in su)if(su[s].length>=5)fl=su[s].sort((a,b)=>b-a);if(fl){const h=str(fl);if(h)return pk(h===14?9:8,h)}
 const by=n=>{const r=[];for(let i=14;i>1;i--)if(cnt[i]===n)r.push(i);return r},q=by(4),t=by(3),p=by(2),o=(ex,n)=>{const r=[];for(let i=14;i>1&&r.length<n;i--)if(cnt[i]&&!ex.includes(i))for(let k=0;k<cnt[i]&&r.length<n;k++)r.push(i);return r}
 if(q.length)return pk(7,q[0],...o([q[0]],1));if(t.length&&(t.length>1||p.length))return pk(6,t[0],max(t[1]||0,p[0]||0));if(fl)return pk(5,...fl.slice(0,5));const s=str(C.map(rk));if(s)return pk(4,s)
 if(t.length)return pk(3,t[0],...o([t[0]],2));if(p.length>1)return pk(2,p[0],p[1],...o([p[0],p[1]],1));if(p.length)return pk(1,p[0],...o([p[0]],3));return pk(0,...o([],5))}
const cls=v=>floor(v/15**5)
export const winChance=(hole,board,k,N=110)=>{const D=deck().filter(c=>!hole.includes(c)&&!board.includes(c));let w=0;for(let n=0;n<N;n++){const need=5-board.length+2*k;for(let i=0;i<need;i++){const j=i+floor(random()*(D.length-i));[D[i],D[j]]=[D[j],D[i]]}const b=board.concat(D.slice(2*k,need)),m=rank7(hole.concat(b));let r=1;for(let i=0;i<k;i++){const o=rank7([D[2*i],D[2*i+1],...b]);if(o>m){r=0;break}if(o===m)r=.5}w+=r}return w/N}
const alive=(S,p)=>!S.out[p]&&!S.fold[p],nxt=(S,p,f)=>{for(let i=1;i<=S.n;i++){const q=(p+i)%S.n;if(f(q))return q}return -1}
function hand(S,api){S.h++;if(S.h>1&&(S.h-1)%10===0){S.bb*=2}for(let p=0;p<S.n;p++){if(S.stack[p]<=0&&S.bots[p]){S.stack[p]=S.start;S.buy[p]++}S.out[p]=S.stack[p]<=0;S.fold[p]=S.all[p]=false;S.bet[p]=S.tot[p]=0;S.acted[p]=false;S.gor[p]=0;S.lab[p]='';S.hole[p]=[]}
 const L=[...S.stack.keys()].filter(p=>!S.out[p]);S.board=[];S.res=null;if(L.length<2){S.idle=true;S.who=-1;S.wait=1.5;return}S.idle=false;S.deck=shuffle(deck());S.btn=nxt(S,S.btn,p=>!S.out[p]);for(const p of L)S.hole[p]=[S.deck.pop(),S.deck.pop()]
 const sb=L.length===2?S.btn:nxt(S,S.btn,p=>!S.out[p]),bb=nxt(S,sb,p=>!S.out[p]);pay(S,sb,S.bb/2);pay(S,bb,S.bb);S.lab[sb]='Küçük kör';S.lab[bb]='Büyük kör';S.cur=S.bb;S.minR=S.bb;S.who=bekler(S,bb);S.turnKey++;api.sfx('kartkar');if(S.who<0)street(S,api)}
// sıradaki söz sahibi: konuşmamış ya da bahsi eksik olan. Karşısında bahis yapabilecek kimse kalmayana sorulmaz
const bekler=(S,s)=>{const A=[...Array(S.n).keys()].filter(p=>alive(S,p)&&!S.all[p]),en=q=>max(0,...S.bet.filter((_,p)=>p!==q&&alive(S,p)));return A.length===1&&S.bet[A[0]]>=en(A[0])?-1:nxt(S,s,p=>A.includes(p)&&(!S.acted[p]||S.bet[p]<S.cur))}
const artirir=(S,p)=>!S.acted[p]||S.cur-S.gor[p]>=S.minR
function iade(S){const T=S.tot.map((t,p)=>[t,p]).sort((a,b)=>b[0]-a[0]),[t,p]=T[0],f=t-T[1][0];if(f>0&&alive(S,p)){S.tot[p]-=f;S.stack[p]+=f;S.bet[p]=max(0,S.bet[p]-f)}}
const pay=(S,p,v)=>{v=min(v,S.stack[p]);S.stack[p]-=v;S.bet[p]+=v;S.tot[p]+=v;if(!S.stack[p])S.all[p]=true;return v}
const pot=S=>S.tot.reduce((a,b)=>a+b,0)
function advance(S,api){const A=[...Array(S.n).keys()].filter(p=>alive(S,p));S.turnKey++
 if(A.length===1){iade(S);const w=A[0],v=pot(S);S.stack[w]+=v;S.res={win:{[w]:v},name:'',show:[]};S.lab[w]='+'+v;S.who=-1;S.wait=2.6;api.sfx('fis');api.score(w,'poker',v,v);return}
 const q=bekler(S,S.who);if(q>=0){S.who=q;return}
 street(S,api)}
function street(S,api){iade(S);S.bet.fill(0);S.cur=0;S.minR=S.bb;S.acted.fill(false);for(let p=0;p<S.n;p++)if(alive(S,p)&&!S.all[p])S.lab[p]='';S.who=-1
 if(S.board.length===5)return showdown(S,api);S.go=1;S.wait=.8}
function deal(S,api){S.go=0;const n=S.board.length?1:3;for(let i=0;i<n;i++)S.board.push(S.deck.pop());api.sfx('kartkoy');const L=[...Array(S.n).keys()].filter(p=>alive(S,p)&&!S.all[p]);S.turnKey++;if(L.length<2){S.show=true;if(S.board.length<5){S.go=1;S.wait=1.5}else{S.wait=1.2;S.go=2}return}S.who=nxt(S,S.btn,p=>alive(S,p)&&!S.all[p])}
function showdown(S,api){S.show=true;S.who=-1;const A=[...Array(S.n).keys()].filter(p=>alive(S,p)),val={};for(const p of A)val[p]=rank7(S.hole[p].concat(S.board));const win={},lv=[...new Set(A.map(p=>S.tot[p]))].sort((a,b)=>a-b);let pr=0,nm=''
 const T=[...S.tot];for(const l of lv){let m=0;for(let p=0;p<S.n;p++)m+=max(0,min(T[p],l)-pr);const E=A.filter(p=>S.tot[p]>=l),b=max(...E.map(p=>val[p])),W=E.filter(p=>val[p]===b).sort((a,c)=>(a-S.btn-1+S.n)%S.n-(c-S.btn-1+S.n)%S.n),sh=floor(m/W.length);W.forEach((p,i)=>win[p]=(win[p]||0)+sh+(i===0?m-sh*W.length:0));nm=nm||HN[cls(b)];pr=l}
 {const over=S.tot.reduce((a,t)=>a+max(0,t-pr),0);if(over){const w=+Object.keys(win)[0];win[w]+=over}}
 for(const p in win){S.stack[p]+=win[p];S.lab[p]='+'+win[p];api.score(+p,'poker',win[p],win[p])}for(const p of A)if(!win[p])S.lab[p]=HN[cls(val[p])];const best=A.reduce((a,p)=>val[p]>val[a]?p:a,A[0]);S.res={win,name:HN[cls(val[best])],show:A};S.wait=5.5;S.go=0;api.sfx('fis')}
registerTableGame({id:'poker',name:'Poker',kisa:'En iyi beş kart potu alır',min:2,max:6,time:30,info:'Texas Hold’em, limitsiz. Fişler oyun fişidir. Körler on elde bir ikiye katlanır.',
 options:[{k:'fis',ad:'Başlangıç fişi',v:[[500,'500 fiş'],[1000,'1000 fiş'],[2500,'2500 fiş']],d:1}],
 help:'<p>Herkese iki kapalı kart, masaya sırayla üç, bir, bir açık kart. En iyi beş kart kazanır.</p><p>Sıralama: per, döper, üçlü, kent, renk, full, kare, kent flöş.</p><p>Pas: elden çık. Gör: bahsi eşitle. Artır: bahsi yükselt.</p>',
 setup:({n,names,bots,opt})=>{const A=v=>Array(n).fill(v),S={n,names:[...names],bots:[...bots],start:opt.fis,stack:A(opt.fis),buy:A(0),bet:A(0),tot:A(0),fold:A(false),all:A(false),out:A(false),acted:A(false),gor:A(0),lab:A(''),hole:A([]),board:[],deck:[],btn:floor(random()*n),who:-1,cur:0,minR:20,bb:max(10,opt.fis/50),h:0,res:null,wait:0,turnKey:0,go:0,show:false};hand(S,{sfx(){}});return S},
 rename(S,p,name,bot){S.names[p]=name;S.bots[p]=bot;if(!bot&&S.stack[p]<=0)S.stack[p]=S.start},
 turn:S=>S.who,
 act(S,p,m,api){if(m.k==='al'){if(S.stack[p]>0||S.all[p]&&!S.res)return false;S.stack[p]=S.start;S.buy[p]++;S.lab[p]='Yeni fiş';return true}
  if(S.who!==p||S.wait>0)return false;const need=S.cur-S.bet[p];S.turnKey++
  if(m.k==='pas'){if(!need){S.lab[p]='Bekle'}else{S.fold[p]=true;S.lab[p]='Pas';api.sfx('kartkay')}}
  else if(m.k==='gor'){const v=pay(S,p,need);S.lab[p]=v?S.all[p]?'Hepsi':'Gördü':'Bekle';api.sfx(v?'fis':'tap')}
  else if(m.k==='artir'){let to=floor(+m.v);const mx=S.bet[p]+S.stack[p];if(!(to>S.cur)||!artirir(S,p))return false;to=min(to,mx);if(to<S.cur+S.minR&&to<mx)return false;const tam=to-S.cur>=S.minR;S.minR=max(S.minR,to-S.cur);pay(S,p,to-S.bet[p]);S.cur=to;if(tam)for(let q=0;q<S.n;q++)if(q!==p)S.acted[q]=false;S.lab[p]=S.all[p]?'Hepsi '+to:'Artırdı '+to;api.sfx('fis')}
  else return false
  S.acted[p]=true;S.gor[p]=S.cur;advance(S,api);return true},
 next(S,api){if(S.idle){hand(S,api);return}if(S.go===1)return deal(S,api);if(S.go===2){S.go=0;return showdown(S,api)}S.show=false;hand(S,api)},
 auto:(S,p)=>({k:S.cur>S.bet[p]?'pas':'gor'}),
 view:(S,p)=>({n:S.n,names:S.names,stack:S.stack,bet:S.bet,fold:S.fold,all:S.all,out:S.out,lab:S.lab,btn:S.btn,who:S.wait>0?-1:S.who,cur:S.cur,minR:S.minR,art:S.who>=0&&artirir(S,S.who),bb:S.bb,h:S.h,board:S.board,pot:pot(S),res:S.res,idle:S.idle,
  hole:S.hole.map((h,q)=>q===p||S.show&&alive(S,q)&&!S.out[q]&&(S.res?.show?.includes(q)||S.go)?h:h.map(()=>'')),has:S.hole.map(h=>h.length),mine:p>=0&&S.hole[p].length&&!S.fold[p]?HN[cls(rank7(S.hole[p].concat(S.board).concat([])))]:''}),
 bot(v,p){const need=v.cur-v.bet[p],k=v.fold.filter((f,q)=>!f&&!v.out[q]&&q!==p).length,e=winChance(v.hole[p],v.board,min(3,k)),st=e*(min(3,k)+1),P=v.pot,odds=need/(P+need||1),mx=v.bet[p]+v.stack[p],r=random(),to=f=>min(mx,max(v.cur+v.minR,floor((v.cur+P*f)/5)*5))
  if(!need){if(st>1.55&&r<.75)return {k:'artir',v:to(.45+random()*.4)};if(r<.07)return {k:'artir',v:to(.5)};return {k:'gor'}}
  if(e<odds+.03&&!(r<.04))return {k:'pas'};if(st>1.9&&r<.55&&mx>v.cur&&v.art)return {k:'artir',v:to(.7+random()*.6)};if(need>v.stack[p]*.5&&st<1.35)return {k:'pas'};return {k:'gor'}},
 tags:v=>v.names.map((_,p)=>({l:v.out[p]?'Fişi bitti':v.stack[p],s:v.lab[p],dim:v.fold[p]||v.out[p],win:!!v.res?.win?.[p]})),
 table(v,{L,me}){const o=[],mid=(i,n)=>L.mid((i-(n-1)/2)*.128,-.09);v.board.forEach((c,i)=>o.push({id:'b'+v.h+i,t:'card',f:c,...mid(i,5),s:1.48}))
  if(v.pot-v.bet.reduce((a,b)=>a+b,0)>0||v.res)o.push({id:'pot',t:'chips',v:v.res?0:v.pot-v.bet.reduce((a,b)=>a+b,0),...L.mid(-.03,.08)})
  for(let p=0;p<v.n;p++){const a=L.at(p,.40);if(v.res?.win?.[p])o.push({id:'w'+v.h+p,t:'chips',v:v.res.win[p],...L.at(p,.44),from:{x:0,z:.1}});if(v.bet[p])o.push({id:'k'+p+v.h,t:'chips',v:v.bet[p],...a,from:L.at(p,.7)});if(v.stack[p]>0)o.push({id:'s'+p,t:'chips',v:v.stack[p],...L.at(p,.66,.20),anlik:1})
   if(p===v.btn)o.push({id:'btn',t:'disc',text:'D',...L.at(p,.52,-.16)});if(!v.fold[p])(v.has[p]?v.hole[p]:[]).forEach((c,i)=>{const w=v.res&&c,q=L.at(p,p===me?.60:.62,(i-.5)*(w||p===me?.09:.05));o.push({id:'h'+v.h+p+i,t:'card',f:c||null,...q,y:i*.0012,dl:.12*(p+i*v.n)*(v.board.length?0:1)+.01,s:p===me||w?1.25:1})})}
  return o},
 hud(v,{me}){const my=me>=0,turn=my&&v.who===me,need=my?v.cur-v.bet[me]:0,mx=my?v.bet[me]+v.stack[me]:0,b=[];let line=v.res?Object.keys(v.res.win).map(p=>v.names[p]+' +'+v.res.win[p]).join(' · ')+(v.res.name?' · '+v.res.name:''):v.idle?'Oyuncu bekleniyor':turn?need?'Kalmak için '+min(need,v.stack[me])+' koy, artır ya da pas de':'Bekle ya da bahis aç':v.who>=0?'Sıra: '+v.names[v.who]:''
  if(my&&v.stack[me]<=0&&(v.out[me]||v.res))b.push({t:'Yeniden fiş al',m:{k:'al'},c:'ana'});let num=null
  if(turn){const c=min(need,v.stack[me]);if(need)b.push({t:'Pas',m:{k:'pas'},c:'kir'});b.push({t:need?c<need?'Hepsiyle gör '+c:'Gör '+c:'Bekle',m:{k:'gor'}});if(mx>v.cur&&v.art){const lo=min(mx,v.cur+v.minR);if(lo<mx)num={min:lo,max:mx,step:5,v:lo,t:v.cur?'Artır':'Bahis',m:x=>({k:'artir',v:x>=mx-4?mx:x})};b.push({t:'Hepsi '+mx,m:{k:'artir',v:mx}})}}
  return {title:'Poker · el '+v.h+' · kör '+v.bb/2+'/'+v.bb,line,hand:my&&v.has[me]&&!v.fold[me]?v.hole[me].filter(Boolean):[],btn:b,num,cip:[{t:'Pot '+v.pot},...(my&&v.mine&&!v.fold[me]?[{t:'Elin: '+v.mine}]:[])]}}
})

