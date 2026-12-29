(()=>{
const $=id=>document.getElementById(id),src=s=>'assembly/'+s.id+'-after.png?v=28'
const names=['紧凑','最小','展开','锁屏暂停','通关','设置','详情']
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
 const link=document.createElement('a');link.href='#'+s.id;link.textContent='演示 ↗'
 link.onclick=e=>{e.preventDefault();history.replaceState(null,'',link.hash);select(i);$('flow').scrollIntoView()}
 cap.append(link);fig.append(cap);$('liveGallery').append(fig)
 btn($('choices'),names[i],()=>select(i))
})
let enabled=true
function select(i,msg=''){
 const s=scenes[i]
 if(i<5)enabled=true
 Array.from($('choices').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('screen').innerHTML='<img src="'+src(s)+'" alt="'+s.title+'">'
 $('step').innerHTML='<h3>'+s.title+'</h3><p>'+s.note+'</p>'
 $('focus').replaceChildren()
 if(i<5){
 const [x,y,w,h]=[[84,20,250,40],[126,20,196,40],[22,20,373,198],[25,574,368,162],[25,603,368,133]][i]
 const crop=document.createElement('div');crop.style.aspectRatio=w+'/'+h
 crop.style.backgroundImage='url("'+src(s)+'")';crop.style.backgroundSize=418/w*100+'% auto';crop.style.backgroundPosition=(x/(418-w)*100)+'% '+y/(872-h)*100+'%'
 $('focus').append(crop)
 }
 const actions=$('actions');actions.replaceChildren()
 $('refs').innerHTML='<a href="assembly.html#'+s.id+'">拼装详情 ↗</a>'+s.refs.map(([id,label])=>'<a title="'+label+'" href="index.html#'+id+'">#'+id+'</a>').join('')
 const trail=t=>$('trail').textContent=t
 trail(msg||['模拟状态　已保存原局 · 03:27 · 86 步 · 32/52','仅右侧黑桃属于纸牌。','长按展开期间不计时。','锁屏期间用时保持 03:27。','已结束 · 今日皇冠仅点亮一次。','点击 Live Activities 进入详情。','点击上方 Daily Challenge 开关，返回设置核对状态。'][i])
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
 const expired=()=>{actions.replaceChildren();$('screen').querySelectorAll('.hot').forEach(b=>b.remove());trail('换期 → 旧活动失效 → 返回今日日历。旧局不可继续，不写入打卡或排行。');go('重新演示',()=>select(0))}
 const resume=()=>{
 actions.replaceChildren();$('screen').querySelectorAll('.hot').forEach(b=>b.remove())
 trail('已回到原局 · 从 03:27、86 步、32/52 继续。上图保留返回前的界面。')
 go('模拟通关',()=>select(4,'继续游玩 91 秒、增加 30 步 → 04:58 · 116 步 · 52/52。'))
 go('再次切出',()=>select(0));go('再次锁屏',()=>select(3))
 }
 if(i<4){
 const expand=()=>select(2,'长按 → 展开详情，暂停时间没有增加。')
 if(i<2){
 hot('轻点恢复，长按展开',i?279:96,19,i?42:226,42,resume,expand)
 go('长按展开',expand);go('轻点恢复',resume);go('模拟锁屏',()=>select(3))
 }else if(i===2){
 hot('Resume Game',203,156,171,46,resume);go('Resume Game',resume);go('收起',()=>select(0));go('模拟锁屏',()=>select(3))
 }else{
 const unlock=()=>{actions.replaceChildren();trail('等待系统解锁，计时仍为 03:27。');go('解锁成功',resume);go('取消解锁',()=>select(3,'取消解锁 → 保持暂停。'));go('已换期',expired)}
 hot('点按活动并解锁',26,575,365,159,unlock);go('Resume Game',unlock)
 }
 go('后台换期',expired)
 go('暂停满 30 分钟',()=>{select(5,'展示失效，保留同一期进度。');go('返回原局并操作',()=>select(0,'再次有效操作后重建活动，切出时重新暂停。'))})
 go('手动移除',()=>select(5,'当前尝试停止展示，存档和总开关不变。下次新尝试可再次创建。'))
 }else if(i===4){
 const finish=()=>trail('打开本期日历，不恢复已结束的牌局。')
 hot('打开今日日历',26,604,365,130,finish);go('查看日历',finish);go('同日重玩',()=>select(0,'新尝试 → 首次有效操作创建新活动 → 切出后暂停。'))
 }else if(i===5){
 const open=()=>select(6)
 hot('Live Activities',40,480,339,60,open);go('Live Activities',open)
 if(!enabled)$('screen').insertAdjacentHTML('beforeend','<span style="position:absolute;left:74%;top:57.05%;width:10%;height:3%;color:white;background:#0c503d;font-size:11px;display:grid;place-items:center;pointer-events:none">Off</span>')
 }else{
 const toggle=()=>{enabled=!enabled;select(6,enabled?'开关已打开，仍需系统允许。':'关闭展示，保留存档与打卡。')}
 hot('Daily Challenge',307,120,68,48,toggle)
 if(!enabled)$('screen').insertAdjacentHTML('beforeend','<span style="position:absolute;left:74.25%;top:14.4%;width:14.9%;height:4.2%;border-radius:999px;background:#37534d;box-shadow:inset 0 0 0 1px #94b5ac;pointer-events:none"><i style="display:block;background:#fffefa;border-radius:50%;height:82%;aspect-ratio:1;margin:5%"></i></span>')
 go(enabled?'关闭实时活动':'开启实时活动',toggle)
 go('模拟首次操作',()=>enabled?select(0,'首次有效操作 → 创建活动 → 切出后暂停。'):trail('开关关闭 → 正常游戏，不创建活动。'))
 go('模拟系统禁用',()=>trail('系统不允许 → 不创建活动，正常游戏与存档。'))
 const back=()=>select(5,'返回设置，保留原开关状态。')
 hot('返回设置',23,31,56,56,back);go('返回设置',back)
 }
}
function route(){
 const i=scenes.findIndex(s=>s.id===location.hash.slice(1))
 if(i>=0){select(i);$('flow').scrollIntoView()}
}
select(0);route();window.addEventListener('hashchange',route)
})()
