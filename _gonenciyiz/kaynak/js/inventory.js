
const art={
 fist:'<path d="M10 27V16a4 4 0 0 1 8 0v6-11a4 4 0 0 1 8 0v10-9a4 4 0 0 1 8 0v10-5a4 4 0 0 1 8 0v11q0 5-7 10v5H16v-6L6 25q-2-6 4-6l12 6-1 3-7 1"/>',
 gear:'<path d="M8 14h32v25H8zM17 14V9h14v5M8 23h32M21 21h6v6h-6z"/>',
 cap:'<path d="M7 27a16 16 0 0 1 32 0v3H7zM26 28q2-10-5-17M25 30q9 11 20 4l-6-5M20 10h5"/>',
 pack:'<rect x="9" y="10" width="30" height="33" rx="8"/><path d="M18 9V5h12v4M15 23v-5h17M15 28h18v10H15zM5 25v13M43 25v13M28 18v4"/>',
 roll:'<path d="m6 19 33-6 3 17-33 6zM10 25l29-6M16 30l11-2M31 27l4-1"/>',
 ready:'<path d="M6 31 32 18l3 5.6L8 37a3 3 0 0 1-2-6Z"/><path d="m13 28 2.6 5.2M35 23.6l5.5 3 1.2-5-6.7-3.6M38 13c-1.6-2 .4-4 0-6M43 16c-1.6-2 .4-4 0-6"/>',
 beanie:'<path d="M9 29Q8 11 24 11t15 18M6 29h36v10H6zM23 12a4 4 0 1 1 2 0M17 28l2-12M31 28l-2-12"/>',
 audio:'<path d="M6 29V21a18 18 0 1 1 36 0v8M6 22h8v17H9q-5 0-5-7v-5zM42 22h-8v17h5q5 0 5-7v-5z"/>',
 chain:'<path d="M5 9q2 18 19 22Q40 27 43 9M10 7q2 14 14 18 12-4 14-18"/><circle cx="24" cy="37" r="6"/>',
 specs:'<path d="M4 19h16v6a8 8 0 0 1-16 0zM28 19h16v6a8 8 0 0 1-16 0zM20 22q4-4 8 0M4 19l4-6M44 19l-4-6"/>',
 bat:'<path d="M6 37l5 5M9 39 33 8q7-6 10 0 2 4-4 8L11 40zM14 31l4 4"/>',
 hammer:'<path d="m9 14 9-9 20 20-9 9zM20 25 5 40l4 4 15-15M24 8l9 9"/>',
 water:'<path d="M4 15h33v3h7v8h-7v3H19l-3 11H7l3-11H4zM17 15V9h14v6"/>',
 plus:'<path d="M16 24h16M24 16v16"/>'
}
const svg=name=>'<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.6">'+art[name]+'</svg>'
export const reserve=[5,6,7,8,9,10,11,-1,-1,-1]
export const apparel={5:['hat',1],6:['hat',2],7:['hat',3],8:['detail',1],9:['detail',2],10:['glasses',1],11:['glasses',2]}
export function itemInfo(id,look,{gear,holster,rolled}){
 const active=apparel[id]&&look[apparel[id][0]]===apparel[id][1]
 const equipped=id===0?!gear||holster:id===1?gear&&!holster:active
 const name=['Yumruk',['Ekipman','Beyzbol sopası','Tokmak','Su tabancası'][gear],'Başlık','Aksesuar',rolled?'Hazır ciguranzi':'Ciguranzi kâğıdı','Şapka','Bere','Kulaklık','Sırt çantası','Kolye','Siyah gözlük','Kehribar'][id]||'Boş yuva'
 const key=['fist',['gear','bat','hammer','water'][gear],'cap','pack',rolled?'ready':'roll','cap','beanie','audio','pack','chain','specs','specs'][id]||'plus'
 const hint=['Silahsız dövüş',gear?'Eldeki ekipman':'Henüz ekipman verilmedi','Başlıklar arasında geçiş yap','Aksesuarlar arasında geçiş yap',rolled?'J ile yak':'Salon masasında J ile sar'][id]|| (id<0?'Buraya eşya taşı':active?'Üzerinde':'Gardırop')
 const verb=id<0?'Boş':id===0||id===1?'Kuşan':id===2||id===3?'Değiştir':id===4?(rolled?'Yak':'Sar'):active?'Çıkar':'Tak'
 return {name,hint,verb,equipped,usable:id>=0&&(id!==1||!!gear),key}
}
export function slot(id,i,look,status,small=false){
 const item=itemInfo(id,look,status),b=document.createElement('button')
 b.type='button';b.className='cell tone-'+(id<0?'empty':id<2?'gold':id===4?'leaf':id>=10?'pink':'ice')
 b.classList.toggle('equipped',!!item.equipped)
 b.title=item.name+' · '+item.hint
 b.setAttribute('aria-label',(i<5?i+1+' · ':'')+item.name+(item.equipped?' · Takılı':''))
 b.innerHTML=(i<5?'<kbd>'+(i+1)+'</kbd>':'')+svg(item.key)+(!small&&id>=0?'<span>'+item.name+'</span>':'')
 return b
}

