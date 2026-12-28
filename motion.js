const $=id=>document.getElementById(id),v=$('movie'),scrub=$('scrub')
const names={deal:'发牌时序',Popup_Menu_Close:'菜单弹窗收起',Screen_Game_Menu_Open:'游戏菜单展开',Button_Game_Down:'普通按钮按下',Button_Game_Powerup_Down:'道具按钮按下',Popup_Menu_Open:'菜单弹窗弹出',Screen_DailyChallenge_Open:'每日挑战进入',Popup_Win_Close:'胜利弹窗关闭',Screen_DailyChallenge_Close:'每日挑战退出',Popup_Win_Open:'胜利弹窗展开',Screen_Game_Menu_Close:'游戏菜单关闭',Button_Game_Up:'普通按钮松开',Button_Game_Powerup_Up:'道具按钮松开',Element_MagicWand_Open:'魔法棒施放',Element_Popup_Win_Daily:'每日挑战结算',Element_Popup_Win_Default:'经典结算内容',Popup_Surfacing_LevelUp_Open:'升级弹窗'}
const dealLabels=['发牌前延迟','洗牌音效延迟','单张移动时间','相邻牌移动间隔','翻牌阶段延迟','单张翻转时间','相邻牌翻转间隔','轻触震动时长']
const file=c=>'clip-'+c.id,stamp=t=>new Date(Math.round(t*1000)).toISOString().slice(14,22)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let chosen=cuts[0],cat='全部',visible=cuts,clipName='Popup_Win_Open',preview=null
const fmt=x=>Number(x.toFixed(4)),ms=x=>x?Number((x*1000).toFixed(2))+' ms':'瞬时'
function render(){
 stopPreview()
 const q=$('search').value.trim().toLowerCase()
 visible=cuts.filter(c=>(cat==='全部'||cat===c.cat)&&[c.title,c.cat,c.note,c.id,c.key,'录屏 '+c.source].join(' ').toLowerCase().includes(q))
 $('gallery').innerHTML=visible.map(c=>`<button class="tile" data-id="${c.id}" style="--y:${c.y}%"><span class="pic"><img class="shot" src="${file(c)}.jpg" alt=""><span class="playing">当前预览</span><span class="duration">${(c.end-c.start).toFixed(2)} s</span></span><span class="cardname">${c.title}</span><small>${c.cat}　·　录屏 ${c.source}　${stamp(c.start).slice(0,5)}</small></button>`).join('')||'<p>没有匹配的片段，请尝试其他关键词或分类。</p>'
 document.querySelectorAll('.tile').forEach(b=>{
 const c=cuts.find(x=>x.id===b.dataset.id)
 b.onclick=()=>{select(c);if(innerWidth<=740)document.querySelector('.viewer').scrollIntoView({block:'start'})}
 b.onpointerenter=e=>{
 if(e.pointerType!=='mouse'||reduced)return
 stopPreview();preview=document.createElement('video')
 Object.assign(preview,{className:'shot',muted:true,loop:true,playsInline:true,src:file(c)+'.mp4'})
 b.querySelector('img').after(preview);preview.play().catch(()=>{})
 }
 b.onpointerleave=stopPreview
 })
 if(visible.length&&!visible.includes(chosen))select(visible[0]);else highlight()
 $('export').disabled=!visible.length
}
function stopPreview(){if(preview){preview.pause();preview.remove();preview=null}}
function highlight(){
 document.querySelectorAll('.tile').forEach(b=>{const on=b.dataset.id===chosen.id;b.classList.toggle('activeClip',on);b.setAttribute('aria-pressed',on)})
}
function play(){v.play().catch(()=>{})}
function select(c){
 chosen=c;highlight();v.pause();v.poster=file(c)+'.jpg';v.src=file(c)+'.mp4';v.defaultPlaybackRate=+$('rate').value
 $('name').textContent=c.title
 $('save').href=v.src;$('save').download=c.title+'.mp4'
 $('stamp').textContent='录屏 '+c.source+'　'+stamp(c.start)+' – '+stamp(c.end)+'　30 fps'
 $('note').textContent=c.note
 $('related').hidden=!c.key;$('related').textContent='查看相关配置 · '+(names[c.key]||'')+' →'
 $('related').onclick=()=>page(c.key)
 scrub.max=Math.round((c.end-c.start)*30)-1;scrub.value=0;update()
 if(!reduced)play()
}
function update(){
 const f=Math.max(0,Math.min(+scrub.max,Math.floor(v.currentTime*30+.001)))
 scrub.value=f;$('count').textContent=(f+1)+' / '+(+scrub.max+1)+' 帧'
}
v.onloadedmetadata=()=>{scrub.max=Math.max(0,Math.round(v.duration*30)-1);v.playbackRate=+$('rate').value;update()}
v.onplay=()=>{requestAnimationFrame(tick);$('play').textContent='Ⅱ'}
v.onpause=()=>{$('play').textContent='▶'}
v.ontimeupdate=v.onseeked=update
function tick(){if(!v.paused){update();requestAnimationFrame(tick)}}
tick()
function seek(n){v.pause();v.currentTime=(Math.max(0,Math.min(+scrub.max,n))+.1)/30;update()}
scrub.oninput=()=>seek(+scrub.value)
$('prev').onclick=()=>seek(+scrub.value-1)
$('next').onclick=()=>seek(+scrub.value+1)
$('play').onclick=v.onclick=()=>v.paused?play():v.pause()
$('repeat').onclick=()=>{v.loop=!v.loop;$('repeat').classList.toggle('lit',v.loop);$('repeat').setAttribute('aria-pressed',v.loop)}
$('rate').onchange=()=>v.playbackRate=+$('rate').value
$('expand').onclick=()=>{if(v.requestFullscreen)v.requestFullscreen().catch(()=>v.controls=true);else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else v.controls=true}
document.addEventListener('fullscreenchange',()=>v.controls=!!document.fullscreenElement)
document.onkeydown=e=>{
 if($('footage').hidden||e.target.matches('input,select')||e.altKey||e.ctrlKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek(+scrub.value+(e.key==='ArrowRight'?1:-1))}
 if(e.code==='Space'&&(!e.target.matches('button')||e.target.matches('.tile,#prev,#next'))){e.preventDefault();$('play').click()}
}
for(const g of ['全部','牌桌操作','辅助道具','通关结算','界面切换']){
 const b=document.createElement('button');b.textContent=g;b.classList.toggle('chosen',cat===g)
 b.onclick=()=>{cat=g;document.querySelector('#filters .chosen').classList.remove('chosen');b.classList.add('chosen');render()}
 $('filters').append(b)
}
$('search').oninput=render
function page(key){
 const isConfig=!!key
 $('footage').hidden=isConfig;$('inspector').hidden=!isConfig
 $('config').classList.toggle('chosen',isConfig);$('real').classList.toggle('chosen',!isConfig)
 $('export').disabled=!isConfig&&!visible.length
 $('export').textContent=isConfig?'↓　导出配置':'↓　导出清单'
 if(isConfig){v.pause();stopPreview();configure(key)}else if(!reduced)play()
 scrollTo(0,0)
}
$('real').onclick=()=>page(null);$('config').onclick=()=>page(clipName)
$('export').onclick=()=>{
 const raw=!$('inspector').hidden,a=document.createElement('a')
 const data=raw?{[clipName]:clipName==='deal'?motion.deal:motion.clips[clipName]}:visible.map(c=>({...c,path:file(c)+'.mp4',fps:30}))
 a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=(raw?clipName:'Solitaire-动效片段-'+visible.length)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
for(const [key,label] of Object.entries(names)){
 const b=document.createElement('button');b.dataset.key=key;b.innerHTML=label+'<small>'+(key==='deal'?'8 项':ms(motion.clips[key].duration))+'</small>'
 b.onclick=()=>configure(key);$('cliplist').append(b)
}
function configure(key){
 clipName=key
 document.querySelectorAll('#cliplist button').forEach(b=>b.classList.toggle('chosen',b.dataset.key===key))
 const c=motion.clips[key],film=chosen.key===key?chosen:cuts.find(x=>x.key===key)
 $('ctitle').textContent=names[key]
 $('cmeta').textContent=key+(c?'　·　'+ms(c.duration)+'　·　'+c.tracks.length+' 条轨道':'　·　8 项参数')+(film?'　·　相关录屏仅供对照':'　·　无关联片段')
 $('toFilm').hidden=!film
 $('toFilm').onclick=()=>{$('search').value='';$('filters').firstElementChild.click();page(null);select(film)}
 if(!c){
 $('graph').innerHTML='<b>发牌参数　/　毫秒</b><p>横条长度按参数值对比，各项延迟和间隔独立显示。</p>'+Object.values(motion.deal).map((val,i)=>`<div class="track">${dealLabels[i]}<span style="width:44%;background:#223039"><div style="height:6px;background:#62e1b1;width:${val*200}%"></div></span><small>${fmt(val*1000)} ms</small></div>`).join('')
 $('tracks').innerHTML=Object.entries(motion.deal).map(([k,v])=>'<div class="track">'+k+'<small>'+v+' s</small></div>').join('');return
 }
 $('tracks').innerHTML=c.tracks.map((t,i)=>`<button class="track" data-index="${i}"><span>${t.pathName||'根节点'}<br><b>${t.prop}</b></span><small>${t.keys.length} 个关键帧</small></button>`).join('')
 const rows=[...$('tracks').children]
 const choose=i=>{rows.forEach((r,j)=>r.classList.toggle('chosen',i===j));plot(c,c.tracks[i])}
 rows.forEach((r,i)=>r.onclick=()=>choose(i))
 const first=Math.max(0,c.tracks.findIndex(t=>new Set(t.keys.map(k=>k[1])).size>1))
 choose(first);$('tracks').scrollTop=rows[first].offsetTop-rows[0].offsetTop
}
function plot(c,t){
 const keys=t.keys,d=c.duration||1,step=t.prop==='m_IsActive'
 function at(x){
 const i=keys.findIndex(k=>k[0]>x)
 if(i===-1)return keys.at(-1)[1]
 if(!i)return keys[0][1]
 const [a,u,,out]=keys[i-1],[b,w,inn]=keys[i],h=b-a,z=(x-a)/h
 if(step||!Number.isFinite(out)||!Number.isFinite(inn))return u
 return u+(w-u)*z*z*(3-2*z)+h*z*(1-z)*((1-z)*out-z*inn)
 }
 const samples=Array.from({length:301},(_,i)=>[i*d/300,at(i*d/300)])
 const values=[...samples,...keys].map(k=>k[1]),hi=Math.max(...values),lo=Math.min(...values)
 const X=x=>72+570*x/d,Y=y=>hi===lo?92:156-130*(y-lo)/(hi-lo)
 $('graph').innerHTML=`<b>${t.pathName||'根节点'} · ${t.prop}</b><svg viewBox="0 0 666 201" role="img" aria-label="关键帧曲线">
 ${[0,.25,.5,.75,1].map(k=>`<path d="M${X(k)} 18V162 M72 ${26+130*k}H642" stroke="#283741"/>`).join('')}
 <g fill="#acbfcb" font-size="12"><text x="3" y="30">${fmt(hi)}</text><text x="3" y="158">${fmt(lo)}</text><text x="72" y="186">0 s</text><text x="642" y="186" text-anchor="end">${fmt(c.duration)} s</text></g>
 ${c.duration?'<polyline stroke="#62e1b1" fill="none" stroke-width="2.5" points="'+samples.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'"/>':''}
 ${keys.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y)}" r="4" fill="#ffd176"><title>${fmt(x)} s · ${fmt(y)}</title></circle>`).join('')}</svg>
 <div class="keys">${keys.map(([x,y])=>'<span>'+fmt(x)+' s → '+fmt(y)+'</span>').join('')}</div>
 <p>${!c.duration?'瞬时状态，仅有属性值。':step?'激活状态按阶跃显示。':'金点为原始关键帧，绿线依据切线插值估算。'} 选择下方轨道可切换属性。</p>`
}
render();select(chosen)

