(()=>{
const $=id=>document.getElementById(id),v=$('film'),steps=$('steps'),zoom=$('zoomArt'),url=s=>'assembly/'+s.id+'-after.png'
let pos=0,start=0
const say=t=>$('trail').textContent=t
function show(i){
 pos=i;const s=introScenes[i],all=i===3
 v.pause();v.controls=all
 v.poster=url(s||introScenes[0])
 v.src=''+(all?'clip-intro-all.mp4':s.clip)
 $('skip').hidden=i>1;$('later').hidden=i!==2;$('next').hidden=all
 $('next').setAttribute('aria-label',i===2?'模拟登录':'下一步')
 Array.from(steps.children).forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
 $('headline').textContent=all?'三步连续播放':s.headline
 $('description').textContent=all?'依次播放三段确认动效，可拖动进度条查看细节。':s.note
 $('downloadClip').href=v.src;$('downloadClip').textContent=all?'下载完整 MP4 ↓':'下载本页 MP4 ↓'
 $('assemblyLink').hidden=all
 if(!all)$('assemblyLink').href='assembly.html#'+s.id
 say(all?'连续预览中不执行画面里的按钮。':i===2?'点击登录或稍后登录，模拟返回结果。不会访问真实账号。':'点击画面内的 Next 或滑动切页。Skip 模拟跳过引导。')
 $('play').textContent='播放'
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play()
}
function play(){v.play().catch(e=>{if(e.name!=='AbortError')say('请点击播放，或下载视频查看。')})}
v.onplay=()=>$('play').textContent='暂停'
v.onpause=()=>$('play').textContent=v.ended?'再播放':'播放'
$('play').onclick=()=>v.paused?play():v.pause()
$('replay').onclick=()=>{v.currentTime=0;play()}
$('next').onclick=()=>pos<2?show(pos+1):say('模拟 Game Center 系统认证。成功后进入今日挑战，取消则留在本页。')
$('skip').onclick=()=>{v.pause();say('已模拟跳过，沿用普通启动流程。可从上方重新选择页面。')}
$('later').onclick=()=>{v.pause();say('模拟免登录进入今日挑战，仍可打卡。')}
v.ontouchstart=e=>start=e.touches[0].clientX
v.ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(pos<3&&Math.abs(dx)>45)show(Math.min(2,Math.max(0,pos-Math.sign(dx))))}
zoom.querySelector('button').onclick=()=>zoom.close()
zoom.onclick=e=>{if(e.target===zoom)zoom.close()}
;[...introScenes.map(s=>s.title),'完整播放'].forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;b.onclick=()=>show(i);steps.append(b)
 if(i===3)return
 const s=introScenes[i],fig=document.createElement('figure')
 fig.innerHTML='<button><img alt="'+s.title+'" src="'+url(s)+'"></button><figcaption>0'+(i+1)+'　'+label+'<a href="assembly.html#'+s.id+'">拼装与下载 ↗</a></figcaption>'
 fig.querySelector('button').onclick=()=>{const a=zoom.querySelector('img');a.src=url(s);a.alt=s.title;zoom.showModal()}
 $('galleryIntro').append(fig)
})
function route(){const i=introScenes.findIndex(s=>location.hash==='#'+s.id);if(i>=0){show(i);$('preview').scrollIntoView()}else show(0)}
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#intro'))route()});route()
})()
