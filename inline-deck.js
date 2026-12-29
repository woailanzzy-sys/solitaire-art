window.inlineDeck=(()=>{
const el=id=>document.getElementById(id),uri=s=>'data:image/png;base64,'+s
const assets={},chosen=new Set(),pair=a=>originalPairs[a.id]
for(const a of items){
 if(a.added){
  originalPairs[a.id]={code:a.id,name:a.label,kind:a.quick?'快捷入口新增':a.live?'实时活动新增':a.widget?'小组件新增':'每日榜新增',added:true,after:dailyImages[a.id],newSize:a.width+' × '+a.height,meta:a}
  assets[a.id]={file:a.file}
  continue
 }
 const r=pair(a)
 if(!r)continue
 assets[a.id]={file:a.file,data:r.before}
 Object.assign(r,{ids:[a.id],oldSize:a.width+' × '+a.height,kind:'原包文件'})
 a.keywords=[a.keywords||'',r.name,r.keywords||''].join(' ')
}
const save=(file,blob)=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
let matches=[],active,prevCat
const picked=()=>chosen.size?[...chosen].map(id=>originalPairs[id]):matches.map(pair)
function update(){
 const set=picked()
 const waiting=set.filter(r=>!r.after).length
 el('pack').disabled=!set.length||!!waiting
 el('pack').textContent=waiting?'加载中 · 剩余 '+waiting:(chosen.size?'导出已选 ':'导出当前 ')+set.length
 el('unpick').disabled=!chosen.size;el('pick').disabled=!matches.length
 const count=matches.filter(a=>a.added).length
 el('pairCount').textContent=[matches.length>count?(matches.length-count)+' 组对照':'',count?'新增 '+count+' 件':''].filter(Boolean).join(' · ')
 const hasNew=set.some(r=>r.added)
 const form=el('form')
 for(const opt of form.options)if(['sheet','before'].includes(opt.value))opt.disabled=hasNew&&set.every(r=>r.added)
 if(form.selectedOptions[0]?.disabled)form.value='all'
 form.options[0].textContent=hasNew?'素材与清单 ZIP':'前后对照 ZIP'
 form.options[1].textContent=hasNew?'成品 PNG 包':'仅改版后 PNG'
 form.options[4].textContent=hasNew?'资源表 CSV':'配对表 CSV'
 const reused=matches.filter(a=>pair(a).reuse).length
 el('tip').textContent=count===matches.length&&count?(matches.every(a=>a.quick)?'快捷入口 · 3 倍 PNG · 屏幕坐标不含手机边框。':matches.every(a=>a.live)?'实时活动 · 3 倍 PNG · 坐标从屏幕左上角计算，不含手机边框。':matches.every(a=>a.widget)?'3 倍 PNG · 小组件尺寸与定位见素材包内 manifest.json。':matches.some(a=>a.quick||a.widget||a.live)?'按功能分目录导出，含各自的倍率和坐标。':'2 倍透明 PNG · 适配 900 × 1600 画布。素材包内含坐标、尺寸与使用说明。'):'已改版 '+(matches.length-reused-count)+' 件 · 原样复用 '+reused+' 件'+(count?' · 新增 '+count+' 件':'')+'。'+(hasNew?'改版前和并排图仅导出有原版的资源。':'')
 document.querySelectorAll('.choosePair').forEach(b=>{
 const yes=chosen.has(b.closest('article').dataset.id)
 b.textContent=yes?'✓ 已选':'＋ 选择';b.setAttribute('aria-pressed',yes)
 })
}
function init(render){
 el('results').insertAdjacentHTML('beforebegin','<div class="pairBar" id="pairBar"><select id="scope" aria-label="显示范围"><option value="">全部资源</option><option value="r1">D5 补充稿 R1 新增</option><option value="quick">快捷入口新增</option><option value="live">实时活动新增</option><option value="widget">小组件新增</option><option value="daily">每日榜新增</option><option value="done">已改版</option><option value="reuse">原样复用</option></select><span id="pairCount"></span><button id="pick">全选当前</button><button id="unpick">清空选择</button><select id="form" aria-label="导出内容"><option value="all">前后对照 ZIP</option><option value="after">仅改版后 PNG</option><option value="before">仅改版前 PNG</option><option value="sheet">并排图片 ZIP</option><option value="csv">配对表 CSV</option></select><button id="pack"></button><small id="tip"></small></div>')
 el('stage').insertAdjacentHTML('beforeend','<div id="duo"><div class="two"><div><img id="leftPic" alt="改版前"></div><div><img id="rightPic" alt="改版后"></div><input type="range" min="0" max="100" value="50" aria-label="滑动对比" id="cut"></div><div class="leg"><span>改版前</span><span>改版后</span></div><button id="wipe">滑动对比</button></div>')
 el('detail').querySelector('.info').insertAdjacentHTML('beforeend','<section id="pairedInfo"><p id="origin"></p><div class="pairActions"><a id="d5">下载改版后</a><button id="png">并排图</button><button id="both">本组 ZIP</button></div></section>')
 if(location.hash==='#r1ui')el('scope').value='r1'
 if(location.hash==='#quickui')el('scope').value='quick'
 if(location.hash==='#liveui')el('scope').value='live'
 if(location.hash==='#widgetui')el('scope').value='widget'
 if(location.hash==='#dailyui')el('scope').value='daily'
 if(location.hash==='#batch14')el('query').value='第十四批'
 if(location.hash==='#batch13')el('query').value='第十三批'
 if(location.hash==='#batch12')el('query').value='第十二批'
 if(location.hash==='#batch11')el('query').value='第十一批'
 if(location.hash==='#batch10')el('query').value='第十批'
 if(location.hash==='#batch9')el('query').value='第九批'
 if(/^#\d+$/.test(location.hash))el('query').value=location.hash
 el('scope').onchange=()=>{chosen.clear();render()}
 el('pick').onclick=()=>{matches.forEach(a=>chosen.add(a.id));update()}
 el('unpick').onclick=()=>{chosen.clear();update()}
 el('pack').onclick=async()=>{
 const mode=el('form').value,set=picked().filter(r=>!r.added||!['before','sheet'].includes(mode)),file='Solitaire-'+mode+'-'+set.length
 if(!set.length||el('pack').dataset.busy)return
 el('pack').dataset.busy='1'
 try{
 if(mode==='csv')save(file+'.csv',new Blob([mapping(set,assets)],{type:'text/csv;charset=UTF-8'}))
 else if(mode==='sheet'){
 const files=new Map()
 for(const r of set){el('pack').textContent='生成 '+(files.size+1)+' / '+set.length;files.set(r.code+'.png',new Uint8Array(await (await comparePng(r)).arrayBuffer()))}
 save(file+'.zip',zip(files))
 }else save(file+'.zip',bundle(set,assets,mode))
 }catch(err){alert('导出失败，请缩小选择范围重试。');console.error(err)}
 finally{delete el('pack').dataset.busy;update()}
 }
 el('wipe').onclick=()=>{el('wipe').textContent=el('duo').classList.toggle('wipe')?'并排查看':'滑动对比'}
 el('cut').oninput=e=>el('duo').style.setProperty('--pct',e.target.value+'%')
 el('png').onclick=async()=>{const r=active;save(r.code+'-compare.png',await comparePng(r))}
 el('both').onclick=async()=>{try{save(active.code+'.zip',bundle([active],assets))}catch(e){alert('原图加载失败，请重试。')}}
}
function pool(all,c){
 if(prevCat!==c){chosen.clear();prevCat=c}
 const scope=el('scope').value
 if(scope==='r1')return all.filter(a=>a.added&&((+a.id>=881&&+a.id<=897)||['857','858'].includes(a.id)))
 if(scope==='quick')return all.filter(a=>a.quick)
 if(scope==='live')return all.filter(a=>a.live)
 if(scope==='widget')return all.filter(a=>a.widget)
 if(scope==='daily')return all.filter(a=>a.added&&!a.quick&&!a.widget&&!a.live)
 return scope?all.filter(a=>!a.added&&pair(a)&&Boolean(pair(a).reuse)===(scope==='reuse')):all
}
function decorate(list){
 matches=list.filter(pair)
 const tiles=el('results').querySelectorAll('article')
 list.forEach((a,i)=>{
  const r=pair(a);if(!r)return
  if(tiles[i].querySelector(".choosePair"))return
  const tile=tiles[i],thumb=tile.querySelector('.thumb')
  tile.classList.add('paired')
  thumb.className='thumb duoThumb part'
  if(!r.after){thumb.innerHTML='<span>加载对照中…</span>';return}
  if(a.added){
   thumb.className='thumb dailyThumb'
   thumb.innerHTML='<img loading="lazy" alt="'+a.label+'" src="'+uri(r.after)+'">'
  }else thumb.innerHTML='<div><img loading="lazy" alt="改版前" src="'+uri(r.before)+'"><small>改版前</small></div><div><img loading="lazy" alt="改版后" src="'+uri(r.after)+'"><small>改版后</small></div>'
  tile.querySelector('strong').textContent=r.name
  tile.querySelector('.meta').innerHTML='<span>'+(a.added?'新增':r.reuse?'原样复用':'改版后')+' · '+r.newSize+'</span><button class="choosePair"></button>'
  tile.querySelector('.choosePair').onclick=e=>{e.stopPropagation();chosen.has(a.id)?chosen.delete(a.id):chosen.add(a.id);update()}
 })
 update()
}
function show(a){
 active=a.added?null:pair(a)
 const r=active
 el('detail').classList.toggle('hasPair',!!r)
 el('zoom').style.display=r?'none':''
 el('detail').querySelector('.dialogbar strong').textContent=r?'资源详情 · 改版前后对比':'资源详情'
 if(!r){el('download').textContent='下载原图';return}
 el('duo').classList.remove('wipe')
 el('duo').classList.add('piece')
 el('duo').classList.toggle('wide',a.id==='458')
 el('wipe').textContent='滑动对比'
 el('cut').value=50;el('duo').style.setProperty('--pct','50%')
 el('leftPic').src=uri(r.before);el('rightPic').src=uri(r.after)
 el('origin').textContent=(r.reuse?'原样复用 · 与原图一致 · ':'改版后 · ')+r.name+' · '+r.newSize+' px'
 el('download').textContent='下载改版前';el('download').href=uri(r.before);el('download').download=a.file
 el('d5').href=uri(r.after);el('d5').download='after-'+a.file
}
async function comparePng(r){
 const c=document.createElement('canvas');c.width=1200;c.height=920
 const ctx=c.getContext('2d')
 ctx.fillStyle='#09392c';ctx.fillRect(0,0,c.width,c.height)
 ctx.fillStyle='#fff';ctx.font='bold 34px "Microsoft YaHei", sans-serif';ctx.textAlign='center'
 ctx.fillText('#'+r.code+'   '+r.name,600,68,1100)
 for(const [key,x,label] of [['before',320,'改版前'],['after',880,r.reuse?'改版后（原样复用）':'改版后']]){
  const img=new Image();img.src=uri(r[key]);await img.decode()
  const k=Math.min(490/img.width,658/img.height)
  ctx.drawImage(img,x-img.width*k/2,463-img.height*k/2,img.width*k,img.height*k)
  ctx.fillText(label,x,867)
 }
 return new Promise((ok,fail)=>c.toBlob(b=>b?ok(b):fail(Error('PNG')),'image/png'))
}
function fill(data){
 for(const [id,[before,after]] of Object.entries(data)){
  Object.assign(originalPairs[id],{before,after})
  assets[id].data=before
 }
 if(!matches.some(a=>data[a.id]))return
 if(!pending)pending=requestAnimationFrame(()=>{pending=0;decorate(result)})
}
let pending=0
return {fill,init,pool,decorate,show,info:a=>{const r=pair(a);return a.added?{id:a.id,status:"新增",file:a.file}:r?{id:a.id,name:r.name,status:r.reuse?'原样复用':'已改版',before:a.file,after:'after-'+a.file}:null}}
})()
