for(const [id,b] of Object.entries(dailyImages))images[id]='data:image/png;base64,'+b;const imagesLoaded={},requests={}
function ensureImage(id){
 if(images[id])return Promise.resolve(images[id])
 const n=groupOf[id]
 if(!requests[n])requests[n]=new Promise((ok,fail)=>{
  const script=document.createElement('script')
  script.src='pack-'+n+'.js'
  script.onload=()=>{script.remove();ok()}
  script.onerror=()=>{delete requests[n];script.remove();fail()}
  document.head.append(script)
 })
 return requests[n].then(()=>images[id])
}
function hydrate(img){
 const id=img.dataset.image
 const show=data=>{
  if(img.dataset.image!==id)return
  img.src=data
  if(img.id==='large'){$('download').href=data;$('download').textContent='下载原图'}
 }
 if(images[id])return show(images[id])
 ensureImage(id).then(show).catch(()=>{if(img.dataset.image===id)img.alt='加载失败，点击图片重试'})
}
const watcher=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){watcher.unobserve(e.target);hydrate(e.target)}
},{rootMargin:'180px'})
function watchGrid(){
 watcher.disconnect()
 document.querySelectorAll('.thumb img').forEach(img=>images[img.dataset.image]?hydrate(img):watcher.observe(img))
}
function viewImage(a){
 if(!a.added&&deck?.info(a)){
  const img=$('large')
  delete img.dataset.image
  img.onclick=null
  img.removeAttribute('src')
  return
 }
 $('download').removeAttribute('href');$('download').textContent='加载中…'
 const img=$('large')
 img.removeAttribute('src');img.dataset.image=a.id;img.onclick=()=>hydrate(img);hydrate(img)
}
const $=id=>document.getElementById(id)
const paths={
grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
image:'M3 3h18v18H3z M3 18l6-6 3 3 4-5 5 6 M8 7h1v1H8z',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
out:'M6 18 18 6M7 6h11v11',download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
card:'M5 2h14v20H5z M12 7l3 5-3 5-3-5z',stack:'M8 5h12v17H8zM5 18 2 3l12-2',
diamond:'M12 2 22 12 12 22 2 12z M12 7l5 5-5 5-5-5z',
toggle:'M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6M10 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
gift:'M4 10v11h16V10M2 6h20v4H2z M12 6v15M12 6Q5-3 5 4Q5 6 12 6Q19-3 19 4Q19 6 12 6',
spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M19 1v6m-3-3h6',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
box:'M12 2 2 7v10l10 5 10-5V7zM2 7l10 5 10-5M12 12v10'}
const icon=k=>'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
let deck=window.inlineDeck
const src=a=>a.added?"data:image/png;base64,"+dailyImages[a.id]:a.virtual?deck.preview(a):images[a.id],find=id=>items.find(a=>a.id===String(id)),icons=['grid','card','stack','diamond','toggle','gift','image','spark','book','box']
document.querySelector('.fan').innerHTML=[428,524,712,509,499].map((id,i)=>'<img alt="" style="--n:'+(i-2)+'" src="'+src(find(id))+'">').join('')
$('size').innerHTML=icon('box')+(items.reduce((s,a)=>s+a.bytes,0)/1048576).toFixed(2)+' MB'
let cat=0,result=[],current
function counts(){
 const set=items
 $('cats').innerHTML=groups.map((g,i)=>`<button data-cat="${i}" class="${i===cat?'on':''}">${icon(icons[i])}${g}<small>${i?set.filter(a=>a.category===g).length:set.length}</small></button>`).join('')
}
function render(){
 counts()
 const q=$('query').value.trim().toLowerCase().replace(/^#/,'')
 const pool=deck?.pool(items,cat)||items
 result=pool.filter(a=>(!cat||a.category===groups[cat])&&(!q||[a.label,a.file,a.category,a.keywords||""].join(' ').toLowerCase().includes(q)||Number(a.id)===Number(q)))
 const sort=[null,(a,b)=>a.id.localeCompare(b.id),(a,b)=>b.width*b.height-a.width*a.height,(a,b)=>b.bytes-a.bytes][$('sort').selectedIndex]
 if(sort)result.sort(sort)
 $('title').innerHTML=groups[cat]+'<small>'+result.length+'</small>'
 $('export').disabled=!result.length
 $('export').title='导出当前筛选的 '+result.length+' 项资源为 JSON'
 $('results').innerHTML=result.map(a=>`<article data-id="${a.id}" tabindex="0" title="${a.file}"><span class="tag">#${a.id}</span><div class="checks thumb"><img loading="lazy" alt="${a.label}" data-image="${a.id}"></div><div class="caption"><div class="meta">${a.width} × ${a.height} px<b>PNG</b></div><strong>${a.label}</strong><span class="filename">${a.file}</span></div></article>`).join('')||'<div class="empty">没有找到匹配的资源</div>'
 watchGrid();if(!$('results').classList.contains('rows'))document.querySelectorAll('.caption').forEach(c=>c.append(c.firstChild))
 deck?.decorate(result)
}
$('library').onclick=()=>{cat=0;$('query').value='';$('scope').value='';render();scrollTo(0,0)}
$('cats').onclick=e=>{let b=e.target.closest('button');if(b){cat=+b.dataset.cat;render();scrollTo(0,0)}}
$('query').oninput=render
$('sort').onchange=render
for(const id of ['grid','list'])$(id).onclick=()=>{
 $('results').classList.toggle('rows',id==='list')
 for(const k of ['list','grid'])$(k).classList.toggle('on',id===k)
 render()
}
$('results').onclick=e=>{
 const c=e.target.closest('article');if(!c)return
 if(!e.target.closest('button'))show(result.findIndex(a=>a.id===c.dataset.id))
}
$('results').onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('article'))e.target.click()}
function show(i){
 current=(i+result.length)%result.length
 const a=result[current]
 if(!a.added&&deck?.info(a)&&!originalPairs[a.id].after){$('tip').textContent='该资源正在加载，请稍后再试。';return}
 $('position').textContent=(current+1)+' / '+result.length
 viewImage(a);$('large').alt=a.label
 $('large').className='';$('zoom').textContent='原始尺寸'
 $('details').innerHTML=`<h2>${a.label}</h2><small>#${a.id}　/　${a.category}</small><p>文件名</p>${a.file}<p>图片规格</p>${a.width} × ${a.height} px　 PNG　 ${(a.bytes/1024).toFixed(2)} KB<p>APK 内路径</p>${a.source}`
 $('download').download=a.file
 deck?.show(a)
 if(a.quick||a.widget||a.live){

 $('details').innerHTML=$('details').innerHTML.split('<p>APK')[0]+'<p>'+(a.quick?'快捷入口':a.live?'实时活动':'小组件')+' · 3 倍 PNG</p>'+a.source+'<p>场景与定位（pt）</p>'+a.scenes.map(id=>{
 const link='<a style="color:var(--mint);margin:6px 0" href="assembly.html#'+id+'">'+a.titles[id]+' ↗</a>'
 if(a.usage?.[id]?.startsWith('展示'))return link+a.usage[id]
 const positions=a.placements.filter(o=>o.id===id),v=positions[0]
 return '<a style="color:var(--mint);margin:6px 0" href="assembly.html#'+id+'">'+a.titles[id]+' ↗</a>'+(a.usage?.[id]||'原尺寸')+' · '+v.canvas.join(' × ')+' pt · '+(positions.length>1?positions.length+' 个位置见清单':'左上 ('+v.x+', '+v.y+')')+' · '+v.w+' × '+v.h
 }).join('<br>')
 $('download').textContent='下载 PNG'
 }else if(a.added){
  $('details').innerHTML=$('details').innerHTML.split('<p>APK')[0]+'<p>900 × 1600 画布 · 2 倍透明 PNG</p>左上角 ('+a.x+', '+a.y+') · 显示 '+a.width/2+' × '+a.height/2+' px<p>拼装说明</p>'+a.source+'<p>关联页面</p>'+a.scenes.map(id=>'<a style="color:var(--mint)" href="assembly.html#'+id+'">'+a.titles[id]+' · '+a.usage[id]+' ↗</a>').join('　')
  $('download').textContent='下载透明 PNG'
 }
 if(!$('detail').open)$('detail').showModal()
}

$('zoom').onclick=()=>{$('zoom').textContent=$('large').classList.toggle('actual')?'适应窗口':'原始尺寸'}
document.querySelectorAll('.colors button:not(#zoom)').forEach(b=>b.onclick=()=>{
 document.querySelector('.colors .selected').classList.remove('selected');b.classList.add('selected')
 $('stage').style.background=b.style.background
})
$('prev').onclick=()=>show(current-1)
$('next').onclick=()=>show(current+1)
$('close').onclick=()=>$('detail').close()
$('detail').onclose=render
$('detail').onclick=e=>{if(e.target===$('detail'))$('detail').close()}
document.onkeydown=e=>{
 if(e.target.matches('select,input[type=range]'))return
 if($('detail').open){if(e.key==='ArrowLeft')show(current-1);if(e.key==='ArrowRight')show(current+1)}
 else if(e.key==='/'&&e.target!==$('query')){e.preventDefault();$('query').focus()}
}
$('export').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(result.map(a=>({...a,localPath:a.added?a.path:a.virtual?null:src(a),paired:deck?.info(a)})),null,2)],{type:'application/json'}))
 link.download='Solitaire-'+groups[cat]+'-'+result.length+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
}
deck?.init(render)
render()
