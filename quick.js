(()=>{
const $=id=>document.getElementById(id),src=s=>'assembly/'+s.id+'-after.png'
const names=['小号','中号','锁屏','设置','控制中心指南','锁屏指南','桌面','桌面指南','图标对比']
const btn=(el,t,fn)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;el.append(b);return b}
const zoom=$('zoomArt')
zoom.querySelector('button').onclick=()=>zoom.close()
zoom.onclick=e=>{if(e.target===zoom)zoom.close()}
function enlarge(s){
 const img=zoom.querySelector('img');img.src=src(s);img.alt=s.title;zoom.showModal()
}
scenes.forEach((s,i)=>{
 const fig=document.createElement('figure')
 const art=btn(fig,'',()=>enlarge(s));art.className='art'
 art.innerHTML='<img alt="'+s.title+'" src="'+src(s)+'">'
 const cap=document.createElement('figcaption')
 cap.innerHTML='<b>'+s.title+'</b>'
 const link=document.createElement('a');link.href='#'+s.id;link.textContent=i===8?'说明 ↗':'演示 ↗'
 link.onclick=e=>{e.preventDefault();history.replaceState(null,'',link.hash);select(i);$('flow').scrollIntoView()}
 cap.append(link);fig.append(cap);$('liveGallery').append(fig)
 btn($('choices'),names[i],()=>select(i))
})

const cases=[
 ['经典局最近 · 今日挑战暂停','恢复经典局','恢复今日挑战'],
 ['今日挑战最近 · 经典局暂停','恢复今日挑战','恢复今日挑战'],
 ['无存档 · 今日未开始','新开经典局','开始今日固定牌局'],
 ['仅有经典局 · 今日未开始','恢复经典局','保存经典局，开始今日固定牌局'],
 ['今日已通关 · 无未完成局','新开经典局','打开今日挑战日历'],
 ['今日重玩最近 · 已通关','恢复今日重玩局','打开今日日历，保留重玩存档，皇冠旁点 Continue'],
 ['仅有昨日挑战 · 今日未开始','忽略昨日挑战，新开经典局','开始今日固定牌局'],
 ['读取存档失败','保留存档，提示重试','保留存档，提示重试']
]
let state=0
function select(i,msg=''){
 const s=scenes[i]
 $('screen').classList.toggle('wide',i===8)
 Array.from($('choices').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('screen').innerHTML='<img src="'+src(s)+'" alt="'+s.title+'">'
 $('step').innerHTML='<h3>'+s.title+'</h3><p>'+s.note+'</p>'
 $('focus').replaceChildren()
 const actions=$('actions');actions.replaceChildren()
 $('refs').innerHTML='<a href="assembly.html#'+s.id+'">拼装详情 ↗</a>'+s.refs.map(([id,label])=>'<a title="'+label+'" href="index.html#'+id+'">#'+id+'</a>').join('')
 const trail=t=>$('trail').textContent=t

 trail(msg||(i===8?'点击图标对比稿放大查看。':i===3?'选择 Quick Controls 进入设置说明。':'选择操作，查看跳转结果。'))
 const hot=(label,x,y,w,h,fn,hold)=>{
 const b=btn($('screen'),'',fn)
 b.className='hot';b.setAttribute('aria-label',label);b.title=label
 b.style.cssText='left:'+x/418*100+'%;top:'+y/872*100+'%;width:'+w/418*100+'%;height:'+h/872*100+'%'
 if(hold){
 let timer
 b.onpointerdown=()=>timer=setTimeout(hold,520)
 b.onpointerup=b.onpointercancel=b.onpointerleave=()=>clearTimeout(timer)
 b.oncontextmenu=e=>e.preventDefault()
 }
 }
 const go=(t,fn)=>btn(actions,t,fn)

 if([0,1,2,6].includes(i)){
 const pick=document.createElement('select')
 pick.setAttribute('aria-label','模拟存档')
 cases.forEach((v,n)=>pick.add(new Option(v[0],n)))
 pick.value=state;pick.onchange=()=>{state=+pick.value;select(i)}
 $('step').append(pick)
 ;['Resume Game','Daily Challenge'].forEach((name,j)=>{
 const result=()=>select(i,name+' → '+cases[state][j+1]+'。')
 const run=()=>{
 if(i!==2)return result()
 actions.replaceChildren()
 trail(name+' → 等待系统解锁，牌局保持暂停。')
 go('解锁成功',result);go('取消解锁',()=>select(i,'已取消，存档和计时不变。'))
 go('模拟跨日解锁',()=>{if(state===7)return result();state=[0,1,3].includes(state)?3:6;result()})
 }
 const box=[[29+88*j,497,72,72],[29+176*j,497,160,72],[48+271*j,771,51,51],[34,271+51*j,274,51]][[0,1,2,6].indexOf(i)]
 hot(name,...box,run);go(name,run)
 })
 go('查看添加说明',()=>select([4,4,5,,,,7][i]))
 }else if(i===3){
 const open=()=>select(4)
 hot('Live Activities',39,480,340,58,()=>location.href='live.html#liveabout');hot('Home Screen Widgets',39,420,340,58,()=>location.href='widgets.html#guide');hot('Quick Controls',39,541,340,58,open);go('Quick Controls',open)
 }else if(i===8){
 go('放大对比图',()=>enlarge(s));$('screen').querySelector('img').onclick=()=>enlarge(s)
 go('小号效果',()=>select(0));go('锁屏效果',()=>select(2))
 }else{
 ;[4,5,7].forEach((n,j)=>{const fn=()=>select(n);hot(names[n],[27,160,277][j],106,[131,114,113][j],43,fn);go(names[n],fn)})
 hot('返回设置',22,30,58,58,()=>select(3));go('返回设置',()=>select(3))
 go('模拟使用',()=>select(i===4?1:i===5?2:6))
 }
}
function route(){
 const i=scenes.findIndex(s=>s.id===location.hash.slice(1))
 if(i>=0){select(i);$('flow').scrollIntoView()}
}
select(0);route();window.addEventListener('hashchange',route)
})()
