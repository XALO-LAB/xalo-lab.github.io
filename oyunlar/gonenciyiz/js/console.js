
// ═══════════════ v11 komut paneli (" tuşu) ═══════════════
// Animasyon adını yaz ya da listeden tıkla; /karakter, /hava, /saat, /ver, /teras, /yardım komutları.
const PACK_TR={MovementBasic:'Hareket',MovementAdvanced:'Gelişmiş hareket',General:'Genel',CombatMelee:'Yakın dövüş',CombatRanged:'Menzilli',Simulation:'Günlük',Tools:'Aletler',Special:'Özel'}
export function makeConsole({icon,getClips,run,bodies}){
 const el=document.createElement('div');el.id='cmdPanel';el.hidden=true;document.body.append(el)
 el.innerHTML=`<div class="cmCard"><div class="cmTop"><span class="cmQ">"</span><input id="cmdInput" autocomplete="off" spellcheck="false" placeholder="Animasyon adı ya da komut: /karakter kadın · /kıyafet avcı · /saç uzun · /hava yağmur · /saat gece · /ver tava · /yardım"><kbd>ESC</kbd></div>
 <div class="cmOut" aria-live="polite"></div><div class="cmBody"></div></div>`
 const input=el.querySelector('input'),body=el.querySelector('.cmBody'),out=el.querySelector('.cmOut')
 const say=t=>{out.textContent=t}
 function list(filter=''){
  const clips=getClips(),f=filter.toLowerCase(),groups={}
  for(const [name,c] of Object.entries(clips)){if(f&&!name.toLowerCase().includes(f))continue;(groups[c.userData?.pack||'Diğer']??=[]).push(name)}
  body.innerHTML=(filter?'':`<div class="cmGroup"><b>Karakter</b><div>${bodies.map(([id,tr])=>`<button data-body="${id}">${tr}</button>`).join('')}</div></div>`)+Object.entries(groups).map(([p,names])=>`<div class="cmGroup"><b>${PACK_TR[p]||p} <small>${names.length}</small></b><div>${names.sort().map(n=>`<button data-clip="${n}">${n.replace(/_/g,' ')}</button>`).join('')}</div></div>`).join('')
 }
 function exec(raw){
  const t=raw.trim();if(!t)return
  if(t.startsWith('/')){const [cmd,...rest]=t.slice(1).split(/\s+/);say(run(cmd.toLowerCase(),rest.join(' '))||'');return}
  const clips=getClips(),exact=Object.keys(clips).find(n=>n.toLowerCase()===t.toLowerCase().replace(/\s+/g,'_'))
  const near=exact||Object.keys(clips).find(n=>n.toLowerCase().includes(t.toLowerCase().replace(/\s+/g,'_')))
  if(near){run('anim',near);say('▶ '+near.replace(/_/g,' '));toggle(false)}else say('Bulunamadı: '+t)
 }
 input.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')exec(input.value);if(e.key==='Escape')toggle(false)})
 input.addEventListener('input',()=>list(input.value.startsWith('/')?'':input.value))
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target===el)return toggle(false);if(!b)return
  if(b.dataset.clip){run('anim',b.dataset.clip);toggle(false)}
  if(b.dataset.body){say(run('karakter',b.dataset.body)||'')}})
 function toggle(v=el.hidden){el.hidden=!v;if(v){input.value='';say('');list();setTimeout(()=>input.focus(),30)}return v}
 return {toggle,get open(){return !el.hidden}}
}

