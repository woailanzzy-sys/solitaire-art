if(typeof eightData!=='undefined' && eightData.entries.length===110 && typeof sevenData!=='undefined' && sevenData.entries.length===52 && typeof sixData!=='undefined' && sixData.entries.length===64 && typeof tableData!=='undefined' && window.cardChunks?.flat().length===53 && typeof bundle==='function'){
deckData.rows=window.cardChunks.flat()
window.inlineDeck=(()=>{
const {rows,parts,assets}=deckData,el=id=>document.getElementById(id),uri=s=>s.endsWith('.png')&&!window.flowOffline?s:'data:image/png;base64,'+(window.flowOffline?.[s]||s)
const links=new Map(Object.entries(parts)),chosen=new Set(),cards=[]
for(const r of rows){
 const real=r.kind==='原包整图',id=real?String(r.ids[0]):r.code
 links.set(id,r)
 cards.push({id,label:r.name,category:r.suit==='back'?'卡背样式':'扑克牌面',file:r.code+'.png',width:160,height:231,bytes:Math.floor(r.before.length*.75),source:r.ids.map(i=>assets[i].file).join(' / '),keywords:r.ids.join(' '),virtual:true})
}
const table=tableData
Object.assign(assets,table.assets)
const additions=[]
for(const r of [...table.entries,...table.variants]){
 const id=r.extra?r.code:r.ids[0]
 r.after=table.raw[r.code]
 r.before=r.ref||assets[r.ids[0]].data
 links.set(id,r)
 if(r.extra){
 const [width,height]=r.oldSize.split(' × ').map(Number)
 additions.push({id,virtual:true,category:r.category,label:r.name,file:r.code+'.png',width,height,bytes:Math.floor(r.before.length*.75),source:r.kind,keywords:r.ids.join(' ')})
 }
}
const flow=flowData,four=fourData,five=fiveData,seven=sevenData,eight=eightData
Object.assign(assets,flow.assets)
for(const r of flow.entries)links.set(r.ids[0],r)
Object.assign(assets,four.assets)
for(const r of four.entries){
 r.before=assets[r.ids[0]].data
 links.set(r.ids[0],r)
 const original=items.find(a=>a.id===r.ids[0])
 original.keywords=[original.keywords||'',r.name,r.code].join(' ')
}
Object.assign(assets,five.assets)
const fifthExtras=[]
for(const r of five.entries){
 const id=r.ids[0],original=items.find(a=>a.id===id)
 r.before=assets[id].data
 if(r.extra){
  links.set(r.code,r)
  fifthExtras.push({...original,id:r.code,virtual:true,file:r.code+'.png',label:r.name,keywords:id+' '+r.name,source:r.kind})
 }else{
  if(links.has(id))throw Error('Duplicate pair '+id)
  links.set(id,r)
  original.keywords=[original.keywords||'',r.name,r.code].join(' ')
 }
}
Object.assign(assets,seven.assets,eight.assets)
for(const r of [...seven.entries,...eight.entries]){
 const id=r.ids[0],original=items.find(a=>a.id===id)
 if(links.has(id))throw Error('Duplicate pair '+id)
 r.before=assets[id].data
 links.set(id,r)
 original.keywords=[original.keywords||'',r.name,r.code].join(' ')
}
const frames=[...flow.screens,...four.screens,...five.screens,...seven.screens,...eight.screens].map(r=>{
 links.set(r.code,r)
 return {id:r.code,label:r.name,virtual:true,category:r.category,file:r.after,width:900,height:1600,bytes:r.bytes,source:r.kind,keywords:r.ids.join(' ')+' '+r.note}
})
const eighth={ranks:[],tools:[],inline:[],views:eight.screens}
for(const r of eight.entries)eighth[r.group].push(r)
const rankOrder=({name})=>{
 const [style,value]=name.split(' · ')
 return ['描边黑','描边红','标准黑','标准红','单色白'].indexOf(style)*20+
  'A 2 3 4 5 6 7 8 9 10 J Q K 黑桃 红桃 梅花 方块'.split(' ').indexOf(value)
}
eighth.ranks.sort((a,b)=>rankOrder(a)-rankOrder(b))
eighth.eight=[...eighth.views,...eighth.tools,...eighth.inline,...eighth.ranks]
const eightScope=(v,c)=>Object.hasOwn(eighth,v)&&(!c||eighth[v].some(r=>r.category===groups[c]))
const six=sixData,sixScopes=['six','xl','court','scenes']
Object.assign(assets,six.assets)
const alternatives=[...six.entries,...six.screens].map(r=>{
 const id=r.original||r.code
 if(links.has(id))throw Error('Duplicate card '+id)
 links.set(id,r)
 const keywords=[r.name,r.code,r.face,...r.ids].join(' ')
 if(r.original){
  const original=items.find(a=>a.id===id)
  original.keywords=[original.keywords||'',keywords].join(' ')
 }
 return {id,virtual:true,category:'扑克牌面',label:r.name,file:r.code+'.png',source:r.kind,keywords,
 width:r.scene?900:160,height:r.scene?1600:231,bytes:Math.floor(r.before.length*.75)}
})
const sameFace=r=>[...rows,...six.entries].filter(v=>v!==r&&(v.face||v.code)===(r.face||r.code))
async function packRows(set,mode='all'){
 const rows=[]
 for(const r of set){
  if(!r.layer&&!r.scene){rows.push(r);continue}
  const row={...r}
  for(const k of r.scene?['before','after']:['before','after','layer']){
   if(mode==='after'&&k==='before'||['source','before'].includes(mode)&&k!=='before')continue
   const res=await fetch(uri(r[k]))
   if(!res.ok)throw Error(r[k])
   row[k]=new Uint8Array(await res.arrayBuffer())
  }
  rows.push(row)
 }
 return bundle(rows,assets,mode)
}
const pair=a=>links.get(a.id),related=id=>rows.filter(r=>r.ids.includes(+id))
const save=(file,blob)=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
let matches=[],active,prevCat,prevOnly
const picked=()=>chosen.size?[...chosen].map(id=>links.get(id)):matches.map(pair)
function update(){
 const set=picked()
 el('pack').disabled=!set.length
 el('pack').textContent=(chosen.size?'导出已选 ':'导出当前 ')+set.length
 el('unpick').disabled=!chosen.size;el('pick').disabled=!matches.length
 el('pairCount').textContent=matches.length+' 组可对照'
 document.querySelectorAll('.choosePair').forEach(b=>{
 const yes=chosen.has(b.closest('article').dataset.id)
 b.textContent=yes?'✓ 已选':'＋ 选择';b.setAttribute('aria-pressed',yes)
 })
}
function init(render){
 el('results').insertAdjacentHTML('beforebegin','<div class="pairBar" id="pairBar"><select id="scope" aria-label="显示范围"><option value="">全部原始资源</option><option value="done">仅已改版</option><option value="cards">整牌与牌背</option><option value="table">第二批 · 牌桌与操作</option><option value="flow">第三批 · 弹窗与流程</option><option value="four">第四批 · 品牌与设置</option><option value="five">第五批 · 教学与反馈</option><option value="six">第六批 · 可选牌面</option><option value="xl">　大字版 · 52 张</option><option value="court">　人物版 · 12 张</option><option value="scenes">　同局对比 · 6 张</option><option value="seven">第七批 · 挑战与统计</option><option value="eight">第八批 · 备用牌面与提示</option><option value="ranks">　点数与花色 · 74 项</option><option value="tools">　预览与控件 · 21 项</option><option value="inline">　内嵌图标 · 15 项</option><option value="views">　界面对照 · 4 组</option></select><span id="pairCount"></span><button id="pick">全选当前</button><button id="unpick">清空选择</button><select id="form" aria-label="导出内容"><option value="all">前后对照 ZIP</option><option value="after">仅 D5 PNG</option><option value="before">仅原版预览</option><option value="source">原始文件</option><option value="sheet">并排图片 ZIP</option><option value="csv">配对表 CSV</option></select><button id="pack"></button><small id="tip"></small></div>')
 el('stage').insertAdjacentHTML('beforeend','<div id="duo"><div class="two"><div><img id="leftPic" alt="改版前"></div><div><img id="rightPic" alt="D5"></div><input type="range" min="0" max="100" value="50" aria-label="滑动对比" id="cut"></div><div class="leg"><span>改版前</span><span>D5</span></div><button id="wipe">滑动对比</button></div>')
 el('detail').querySelector('.info').insertAdjacentHTML('beforeend','<section id="pairedInfo"><select id="linked" aria-label="原件与相关资源"></select><p id="origin"></p><div class="pairActions"><a id="d5">下载 D5</a><a hidden id="layer">透明层</a><button id="png">并排图</button><button id="both">本组 ZIP</button></div></section>')
 if(sixScopes.includes(location.hash.slice(1)))el('scope').value=location.hash.slice(1)
 if(eightScope(location.hash.slice(1),0))el('scope').value=location.hash.slice(1)
 if(location.hash==='#seven')el('scope').value='seven'
 if(location.hash==='#five')el('scope').value='five'
 if(location.hash==='#four')el('scope').value='four'
 if(location.hash==='#flow')el('scope').value='flow'
 if(location.hash==='#table')el('scope').value='table'
 if(location.hash==='#cards')el('scope').value='cards'
 if(/^#\d+$/.test(location.hash))el('query').value=location.hash
 el('scope').onchange=()=>{chosen.clear();render()}
 el('pick').onclick=()=>{matches.forEach(a=>chosen.add(a.id));update()}
 el('unpick').onclick=()=>{chosen.clear();update()}
 el('pack').onclick=async()=>{
 const set=picked(),mode=el('form').value,file='Solitaire-D5-'+mode+'-'+set.length
 if(!set.length||el('pack').dataset.busy)return
 el('pack').dataset.busy='1'
 try{
 if(mode==='csv')save(file+'.csv',new Blob([mapping(set,assets)],{type:'text/csv;charset=UTF-8'}))
 else if(mode==='sheet'){
 const files=new Map()
 for(const r of set){el('pack').textContent='生成 '+(files.size+1)+' / '+set.length;files.set(r.code+'.png',new Uint8Array(await (await comparePng(r)).arrayBuffer()))}
 save(file+'.zip',zip(files))
 }else save(file+'.zip',await packRows(set,mode))
 }catch(err){alert('导出失败，请缩小选择范围重试。');console.error(err)}
 finally{delete el('pack').dataset.busy;update()}
 }
 el('wipe').onclick=()=>{el('wipe').textContent=el('duo').classList.toggle('wipe')?'并排查看':'滑动对比'}
 el('cut').oninput=e=>el('duo').style.setProperty('--pct',e.target.value+'%')
 el('png').onclick=async()=>{const r=active;save(r.code+'-compare.png',await comparePng(r))}
 el('both').onclick=async()=>{try{save(active.code+'.zip',await packRows([active]))}catch(e){alert('原图加载失败，请重试。')}}
}
function pool(all,c,only){
 if(prevCat!==c||prevOnly!==only){
 chosen.clear()
 if(only||prevOnly||(eightScope(el('scope').value,0)&&!eightScope(el('scope').value,c))||(el('scope').value==='seven'&&c&&!seven.entries.concat(seven.screens).some(r=>r.category===groups[c]))||(c>1&&sixScopes.includes(el('scope').value))||([1,2].includes(c)&&el('scope').value==='five')||(el('scope').value==='four'&&![0,2,3,4].includes(c))||(c>0&&c<3&&el('scope').value==='flow')||(c>2&&el('scope').value==='cards')||(el('scope').value==='table'&&![0,3,4,6,9].includes(c)))el('scope').value=''
 prevCat=c;prevOnly=only
 }
 el('pairBar').hidden=false
 const scope=el('scope').value
 for(const option of el('scope').options)if(sixScopes.includes(option.value))option.disabled=only||c>1
 el('scope').querySelector('[value="seven"]').disabled=only||!!c&&!seven.entries.concat(seven.screens).some(r=>r.category===groups[c])
 for(const key of Object.keys(eighth))el('scope').querySelector('[value="'+key+'"]').disabled=only||!eightScope(key,c)
 el('scope').options[6].disabled=only||c===1||c===2
 el('scope').options[5].disabled=only||![0,2,3,4].includes(c)
 el('scope').options[4].disabled=only||c===1||c===2
 el('scope').options[2].disabled=only||c>2
 el('scope').options[3].disabled=only||![0,3,4,6,9].includes(c)
 el('scope').options[2].textContent=c===1?'完整牌面':c===2?'完整牌背':'整牌与牌背'
 if(sixScopes.includes(scope))return alternatives.filter(a=>scope==='scenes'?pair(a).scene:!pair(a).scene&&(scope==='six'||pair(a).style===scope))
 if(eightScope(scope,0)){
  const list=new Map([...all,...frames].map(a=>[a.id,a]))
  return eighth[scope].map(r=>list.get(r.layer?r.code:r.ids[0]))
 }
 if(scope==='seven')return frames.filter(a=>pair(a).seven).concat(all.filter(a=>pair(a)?.seven))
 if(el('scope').value==='five')return frames.filter(a=>pair(a).five).concat(all.filter(a=>pair(a)?.five),fifthExtras)
 if(el('scope').value==='four')return frames.filter(a=>pair(a).four).concat(all.filter(a=>pair(a)?.four))
 if(el('scope').value==='flow')return frames.filter(a=>pair(a).flow).concat(all.filter(a=>pair(a)?.flow))
 if(el('scope').value==='table')return all.filter(a=>pair(a)?.note&&!pair(a).flow&&!pair(a).four&&!pair(a).five&&!pair(a).six&&!pair(a).seven&&!pair(a).eight).concat(additions)
 if(el('scope').value==='cards')return cards
 if(el('scope').value==='done')return all.filter(pair).concat(frames,fifthExtras,alternatives.filter(a=>!pair(a).original))
 return all
}
function decorate(list,c,only){
 matches=list.filter(pair)
 const whole=el('scope').value==='cards'
 el('tip').textContent=eightScope(el('scope').value,0)?'第八批含 110 个原包组件和 4 组整屏。移牌、叠牌对照录屏静帧，玩法说明和外观入口对照原包组件拼图。可按分组导出。':el('scope').value==='seven'?'6 组整屏与 52 个独立组件。前 3 组对照录屏静帧，后 3 组对照原包组件拼图。整屏 D5 导出附透明层。':el('scope').value==='scenes'?'两段录屏各对应默认、大字和人物三种牌面。原版未展示换肤入口。':sixScopes.includes(el('scope').value)?'原包仅 #522 为大字整图。其余参考图由原组件合成，人物插画可单独下载。点开可切换同牌不同版本。':el('scope').value==='five'?'8 组整屏、38 组原件与 2 项关联设计。整屏左侧含 5 张录屏帧、3 张原包组件拼图。D5 导出包含透明层，动效为静态关键帧。':el('scope').value==='four'?'8 组整屏和 22 组独立资源。整屏左侧含 2 张录屏帧、6 张原包组件拼图，右侧可导出 D5 与透明层。':el('scope').value==='flow'?'10 组录屏静帧与 10 组原包组件。整屏 D5 导出含透明前景层，原始文件含对应静帧。':el('scope').value==='table'?'第二批含 27 组原件配对和 12 项关联素材。组合及状态左侧为原版参考，点开可查具体来源。':whole?'四张 A 和牌背为原包整图。其余 48 张由原始点数、花色和 #435 预览底板合成，位置近似。':'左侧原版，右侧 D5。仅导出有配对的资源。点开组件可查看关联成品。'+(!only?' 可按批次筛选素材。':'')
 const tiles=el('results').querySelectorAll('article')
 list.forEach((a,i)=>{
 const r=pair(a);if(!r)return
 const tile=tiles[i],thumb=tile.querySelector('.thumb')
 tile.classList.add('paired');if(r.note)tile.classList.add('tablePair')
 if(a.virtual){tile.querySelector('.star').remove();tile.querySelector('.tag').textContent=(r.eight||r.seven||r.five||r.four)&&r.layer?(r.kind==='原版录屏帧'?'录屏':'组件拼图')+' · '+r.code.slice(-2):r.layer?'整屏 · '+r.code.slice(-2):r.extra?'关联 · #'+r.ids[0]:r.kind==='组件合成'?'合成 · '+a.id:'#'+a.id}
 thumb.className='thumb duoThumb'+(r.oldSize?' part':'')
 thumb.innerHTML='<div><img loading="lazy" alt="原版" src="'+uri(r.before)+'"><small>原版</small></div><div><img loading="lazy" alt="D5" src="'+uri(r.after)+'"><small>D5</small></div>'
 if(r.six){
  tile.querySelector('.tag').textContent=r.scene?'录屏 '+r.scene:r.original?'#'+r.original:'合成 · '+r.face
  thumb.querySelector('small').textContent=r.scene?'录屏':r.original==='522'?'原版':'合成'
 }
 if((r.eight||r.seven||r.five||r.four)&&r.layer)thumb.querySelector('small').textContent=r.kind==='原版录屏帧'?'录屏':'组件拼图'
 const title=tile.querySelector('strong')
 title.textContent=r.six||r.oldSize?r.name:a.label
 tile.querySelector('.meta').innerHTML='<span>'+(r.six&&!r.scene?'D5 · 468 × 688':r.note?'D5 · '+r.newSize:r.oldSize?related(a.id).length+' 张关联牌':'D5 · 468 × 688')+'</span><button class="choosePair"></button>'
 tile.querySelector('.choosePair').onclick=e=>{e.stopPropagation();chosen.has(a.id)?chosen.delete(a.id):chosen.add(a.id);update()}
 })
 update()
}
function show(a){
 const r=pair(a)
 el('detail').classList.toggle('hasPair',!!r)
 el('mark').style.display=a.virtual?'none':''
 el('zoom').style.display=r?'none':''
 el('detail').querySelector('.dialogbar strong').textContent=r?'资源详情 · 原版与 D5':'资源详情'
 if(!r){el('download').textContent='下载原图';return}
 const family=r.eight?eight:r.seven?seven:r.five?five:r.four?four:flow
 const variants=r.scene?[r,...six.screens.filter(v=>v!==r&&v.scene===r.scene)]:r.six||rows.includes(r)?[r,...sameFace(r)]:r.five&&!r.layer?[r,...five.entries.filter(v=>v!==r&&v.ids[0]===r.ids[0]),...five.screens.filter(v=>v.ids.includes(r.ids[0]))]:r.flow||r.four||r.five||r.seven||r.eight?[r,...(r.layer?family.entries.filter(v=>r.ids.includes(v.ids[0])):family.screens.filter(v=>v.ids.includes(a.id)))]:r.note?[r,...table.variants.filter(v=>v.ids.includes(a.id))]:r.oldSize?[r,...related(a.id),...six.entries.filter(v=>v.ids.includes(a.id))]:[r]
 el('linked').replaceChildren(...variants.map((v,i)=>new Option((rows.includes(v)&&v.suit!=='back'?'默认版 · ':i&&!v.six?(r.note?'关联 · ':'关联整牌 · '):'')+v.name,i)))
 el('linked').hidden=variants.length===1
 el('duo').classList.remove('wipe');el('wipe').textContent='滑动对比'
 el('cut').value=50;el('duo').style.setProperty('--pct','50%')
 el('linked').onchange=()=>{el('mark').style.display=a.virtual||+el('linked').value?'none':'';display(variants[+el('linked').value])}
 el('linked').onchange()
}
function display(r){
 active=r
 el('layer').hidden=!r.layer
 if(r.layer){el('layer').href=uri(r.layer);el('layer').download=r.layer}
 el('duo').classList.toggle('wide',r.code==='ui-hud'||r.code==='458-stats')
 el('duo').querySelector('.leg span').textContent=r.six?r.kind:(r.eight||r.seven||r.five||r.four)&&r.layer?r.kind:r.extra?'原版参考':'改版前'
 el('leftPic').src=uri(r.before);el('rightPic').src=uri(r.after)
 el('duo').classList.toggle('piece',!!r.oldSize)
 el('details').innerHTML='<h2>'+r.name+'</h2><small>'+r.kind+'　/　'+r.code+'</small><p>原版 '+(r.oldSize||'160 × 231')+' → D5 '+(r.newSize||'468 × 688')+' px</p>'+r.ids.map(i=>'<a download="'+assets[i].file+'" href="'+uri(assets[i].data)+'">'+assets[i].file+' ↓</a>').join('')
 el('origin').textContent=r.note||(r.kind==='组件合成'?'原始组件与 #435 预览底板合成，位置近似。':r.oldSize?'D5 组件由定稿源文件单独导出，实际接入需适配原锚点。':'左侧为原包整图。')
 el('download').textContent=r.six&&r.kind==='组件合成'?'下载合成参考图':r.extra?'下载参考图':'下载原版';el('download').href=uri(r.before);el('download').download=r.code+'-before.png'
 el('d5').href=uri(r.after);el('d5').download=r.code+'.png'
}
async function comparePng(r){
 const c=document.createElement('canvas');c.width=r.layer||r.scene?2040:1200;c.height=r.layer||r.scene?1820:920;const g=c.getContext('2d')
 g.fillStyle='#09392c';g.fillRect(0,0,c.width,c.height)
 g.fillStyle='#f9f5e9';g.font='bold 36px Arial';g.fillText('SOLITAIRE    /    '+r.code,76,65,820)
 g.textAlign='right';g.fillStyle='#9ae4bc';g.fillText('D5    ·    v1.1',c.width-76,65)
 g.textAlign='center';g.font='bold 28px Arial';g.fillStyle='#ffffff'
 for(const [key,x,label] of [['before',320,(r.eight||r.seven||r.five||r.four)&&r.layer&&r.kind!=='原版录屏帧'?'Original  ·  Components':r.extra?'Original  ·  Reference':r.kind!=='组件合成'?'Original':'Original  ·  Composite'],['after',880,'D5  ·  Classic Premium']]){
  const img=new Image();img.src=uri(r[key]);await img.decode()
  if(r.layer||r.scene){const left=key==='before'?76:1064;g.drawImage(img,left,110,900,1600);g.fillText(label,left+450,1778);continue}
  if(r.oldSize){
   const k=Math.min(420/img.width,610/img.height)
   g.drawImage(img,x-img.width*k/2,466-img.height*k/2,img.width*k,img.height*k)
  }else if(key==='before')g.drawImage(img,8,11,144,210,x-234,122,468,688)
  else g.drawImage(img,x-234,122,468,688)
  g.fillText(label,x,870)
 }
 return new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('PNG')),'image/png'))
}

return {init,pool,decorate,show,preview:a=>uri(pair(a).before),info:a=>{
 const r=pair(a);return r?{code:r.code,name:r.name,kind:r.kind,sourceIds:r.ids,d5:r.code+'.png'}:null
}}
})()

deck=window.inlineDeck
deck.init(render)
render()
if($('detail').open && result[current])show(current)
$('deckLoad').remove()
}else{$('deckLoad').textContent='D5 资源加载失败，请刷新重试。'}