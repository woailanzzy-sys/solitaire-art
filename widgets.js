(()=>{
const $=id=>document.getElementById(id),labels=['小号','中号','大号'],states=['未开始','进行中','已完成']
const src=s=>'assembly/'+s.id+'-after.png'
let family=1,status=0
function button(host,label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;host.append(b);return b
}
const zoom=$('zoomArt')
zoom.querySelector('button').onclick=()=>zoom.close()
zoom.onclick=e=>{if(e.target===zoom)zoom.close()}
for(const s of scenes){
 const fig=document.createElement('figure')
 const a=button(fig,'',()=>{const img=zoom.querySelector('img');img.alt=s.title;img.src=src(s);zoom.showModal()})
 a.className='art';a.innerHTML='<img alt="'+s.title+'" src="'+src(s)+'">'
 if(s.size===0)fig.className='small'
 const cap=document.createElement('figcaption')
 cap.innerHTML='<b>'+s.title+'</b>'
 button(cap,'演示 ↗',()=>{family=s.size;status=s.state;render();location.hash='flow';$('flow').scrollIntoView()})
 fig.append(cap);$('matrix').append(fig)
}
labels.forEach((v,i)=>button($('family'),v,()=>{family=i;render()}))
states.forEach((v,i)=>button($('status'),v,()=>{status=i;render()}))
function render(){
 const s=scenes[family*3+status]
 for(const id of ['family','status'])Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',i===(id==='family'?family:status)))
 $('mock').innerHTML='<img src="'+src(s)+'" alt="'+s.title+'">'
 $('mock').style.maxWidth=s.canvas[0]+'px'
 $('step').innerHTML='<h3>'+s.title+'</h3><p>'+s.note+'</p>'
 $('hint').textContent=s.canvas.join(' × ')+' pt　·　'+s.width+' × '+s.height+' px'
 $('trail').textContent='选择上方状态，或点击图中入口。'
 $('actions').replaceChildren()
 $('refs').innerHTML='<a href="assembly.html#'+s.id+'">拼装详情 ↗</a>'+s.refs.map(([id,name])=>'<a title="'+name+'" href="index.html#'+id+'">#'+id+'</a>').join('')
 const cal=()=>{$('trail').textContent='桌面 → 游戏内挑战日历。可选择历史日期补打，返回时保留原局。'}
 const play=()=>{
 if(status===2)return cal()
 const msg=status?'Continue → 恢复今日牌序、步数和计时。':'Play Today → 保存经典局 → 加载今日固定牌局 → 已生成独立存档。'
 status=1;render();$('trail').textContent=msg
 }
 function hot(label,fn,x=0,y=0,w=100,h=100){
 const b=button($('mock'),'',fn);b.className='hot';b.setAttribute('aria-label',label)
 b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%'
 }
 const label=['Play Today','Continue','Completed'][status]
 hot(label,play)
 button($('actions'),label,play)
 if(family){
 const [w,h]=s.canvas
 const [x,y,bw,bh]=family===1?[96,31,224,63]:[12,104,314,189]
 hot('打开日历',cal,x*100/w,y*100/h,bw*100/w,bh*100/h)
 button($('actions'),'打开日历',cal)
 }
 if(status===1)button($('actions'),'模拟通关',()=>{status=2;render();$('trail').textContent='通关 → 点亮 23 日 → 13 天 · 19/31。桌面保持已完成。'})
}
render()
let completed
function reset(){completed=new Set([0,1,3,4]);draw()}
function draw(){
 $('dates').replaceChildren()
 ;['12/29','12/30','12/31','1/1','1/2','1/3'].forEach((date,i)=>{
 const on=completed.has(i),b=button($('dates'),date+(on?' ✓':' ○'),()=>{on?completed.delete(i):completed.add(i);draw()})
 b.setAttribute('aria-pressed',on)
 })
 const end=completed.has(5)?5:4
 let first=end
 while(completed.has(first))first--
 const n=[...completed].filter(i=>i>=3).length
 $('metrics').textContent='连续 '+(end-first)+' 天　·　12 月 '+(completed.size-n)+'/31　·　1 月 '+n+'/31'
 $('restore').disabled=completed.has(2);$('today').disabled=completed.has(5)
}
$('restore').onclick=()=>{completed.add(2);draw()}
$('today').onclick=()=>{completed.add(5);draw()}
$('reset').onclick=reset;reset()
})()

;(()=>{
const $=id=>document.getElementById(id)
const sizes=['Small','Medium','Large'],names=['小号','中号','大号']
let entry=false,index=1
const phone=$('guidePhone')
function zoom(){
 const img=$('zoomArt').querySelector('img')
 img.src=phone.querySelector('img').src;img.alt=$('guideTitle').textContent
 $('zoomArt').showModal()
}
function hot(label,x,y,w,h,click){
 const b=document.createElement('button')
 b.setAttribute('aria-label',label);b.title=label;b.onclick=click
 b.style.cssText='left:'+x/9+'%;top:'+y/16+'%;width:'+w/9+'%;height:'+h/16+'%'
 phone.append(b)
}
function show(open,i=1){
 entry=!open;index=i
 const key=entry?'widgetsettings':'widgetguide'+sizes[i].toLowerCase()
 $('guideTitle').textContent=entry?'Settings · 个性化分组':'Home Screen Widgets · '+names[i]
 $('guideText').textContent=entry?'点击 Table Design 下方的 Home Screen Widgets 查看添加指南。':['查看连续天数和今日状态。点击预览图可以放大。','查看本周完成情况、月度进度与连续天数。点击预览图可以放大。','查看完整月历与每天的奖章。点击预览图可以放大。'][i]
 $('guideAssembly').href='assembly.html#'+key
 phone.innerHTML='<img src="assembly/'+key+'-after.png" alt="'+$('guideTitle').textContent+'">'
 $('showEntry').setAttribute('aria-pressed',entry)
 $('showGuide').setAttribute('aria-pressed',open)
 $('guideSizes').style.display=entry?'none':'flex'
 if(entry){
 hot('Home Screen Widgets',58,985,784,137,()=>show(true))
 hot('返回小组件概览',22,26,132,132,()=>location.hash='visual')
 }else{
 hot('返回设置',22,26,132,132,()=>show(false))
 hot('放大组件预览',50,240,800,430,()=>{
 const img=$('zoomArt').querySelector('img');img.src='assembly/widget'+sizes[i].toLowerCase()+'play-after.png';img.alt=names[i]+'组件示例';$('zoomArt').showModal()
 })
 sizes.forEach((size,j)=>{
 hot(size,96+j*236,688,236,110,()=>show(true,j))
 $('guideSizes').children[j].setAttribute('aria-pressed',i===j)
 })
 }
}
sizes.forEach((size,i)=>{const b=document.createElement('button');b.textContent=size;b.onclick=()=>show(true,i);$('guideSizes').append(b)})
$('fullGuide').onclick=zoom;$('showEntry').onclick=()=>show(false);$('showGuide').onclick=()=>show(true)
show(true)
})()
