(()=>{
const $=id=>document.getElementById(id)
const url=s=>'assembly/'+s.id+'-after.png'
const box=$('zoomArt')
box.querySelector('button').onclick=()=>box.close()
box.onclick=e=>{if(e.target===box)box.close()}
let signed=false,entry='calendar',state=0,trace=[]
scenes.forEach((s,i)=>{
 const fig=document.createElement('figure')
 fig.innerHTML='<button class="art" aria-label="放大'+s.title+'"><img alt="'+s.title+'" src="'+url(s)+'"></button><figcaption class="cap"><b>'+s.title+'</b><button>演示 ↗</button></figcaption>'
 fig.querySelector('.art').onclick=()=>{
  const img=box.querySelector('img');img.src=url(s);img.alt=s.title;box.showModal()
 }
 fig.querySelector('.cap button').onclick=()=>{
  signed=i===1||i===2;entry=i===1||i===4?'win':'calendar'
  reset();if(i===2||i===3)go(i)
  location.hash='flow';$('flow').scrollIntoView()
 }
 $('gallery').append(fig)
})
const source=()=>entry==='calendar'?0:signed?1:4
function reset(){trace=[];go(source())}
function go(n){
 state=n
 trace.push(n===5?'系统认证':scenes[n].title)
 render()
}
function render(){
 const s=scenes[state===5?3:state]
 for(const [id,on] of Object.entries({guest:!signed,auth:signed,calendar:entry==='calendar',win:entry==='win'}))$(id).setAttribute('aria-pressed',on)
 $('screen').innerHTML='<img alt="'+s.title+'" src="'+url(s)+'">'
 $('step').innerHTML='<h3>'+(state===5?'系统认证 · 模拟结果':s.title)+'</h3><p>'+(state===5?'此处由 iOS 提供认证界面。选择一种回调结果继续演示。':s.note)+'</p>'
 $('actions').replaceChildren()
 $('trail').textContent='访问路径　'+trace.slice(-6).join(' → ')
 $('refs').innerHTML='<a href="assembly.html#'+s.id+'">拼装详情 ↗</a>'+s.refs.map(([id,text])=>'<a href="index.html#'+id+'" title="'+text+'">#'+id+'</a>').join('')
 const action=(label,callback,rect)=>{
  const btn=document.createElement('button');btn.textContent=label;btn.onclick=callback;$('actions').append(btn)
  if(!rect)return
  const hot=document.createElement('button'),[x,y,w,h]=rect
  hot.className='hot';hot.title=label;hot.setAttribute('aria-label',label)
  hot.style.cssText='left:'+x/9+'%;top:'+y/16+'%;width:'+w/9+'%;height:'+h/16+'%'
  hot.onclick=callback;$('screen').append(hot)
 }
 const end=message=>()=>$('trail').textContent='演示终点　'+message
 const back=()=>go(source()),arrow=[34,39,110,110]
 if(state===0){
  action('Leaderboard',()=>go(signed?2:3),[175,461,550,110])
  action('Play Today',end('未开始则开局，有进度时显示 Continue。已完成且没有进行中尝试时显示 Play Again。'),[155,1415,590,112])
  action('返回牌桌',end('恢复进入日历前的牌局。'),arrow)
 }else if(state===1||state===4){
  action(signed?'Today’s Rank':'Sign In to See My Rank',()=>go(signed?2:3),[115,883,670,110])
  action('New Game',end('打开原有 New Game 菜单。'),[132,1164,636,112])
  action('Play Again',end('仅在同一期重开，独立计步。换期后返回今日日历。'),[132,1304,636,112])
 }else if(state===3){
  action('Sign In',()=>go(5),[111,1214,678,112])
  action('Maybe Later',back,[111,1360,678,112]);action('返回',back,arrow)
 }else if(state===5){
  action('认证成功',()=>{signed=true;go(2);$('trail').textContent=entry==='win'?'本次结算主动登录 → 核验同一期与资格 → 认领本局一次 → 刷新榜单。':'从日历登录 → 只读取榜单，不认领过去的成绩。'})
  action('取消认证',()=>go(3))
  action('认证不可用',()=>{go(3);$('trail').textContent='请前往系统设置检查 Game Center。可选择稍后登录。'})
 }else{
  action('返回原入口',back,arrow)
  action('模拟已有进度',()=>{
   $('trail').textContent='Restart Daily Challenge? Your current progress will be lost. Your best result will be kept.'
   $('actions').replaceChildren();$('screen').querySelectorAll('.hot').forEach(b=>b.remove())
   action('Continue Playing',()=>{render();$('trail').textContent='返回原局，保留进度。'})
   action('Restart',()=>{render();$('trail').textContent='同一期新尝试，保留皇冠、最佳成绩及经典局。'})
  })
  action('Play Again',end('重新核对当前期次，开始本期挑战。已有进度时先确认重开。'),[155,1415,590,112])
 }
}
$('guest').onclick=()=>{signed=false;reset()}
$('auth').onclick=()=>{signed=true;reset()}
$('calendar').onclick=()=>{entry='calendar';reset()}
$('win').onclick=()=>{entry='win';reset()}
reset()
function calculate(){
 const m=$('moves').valueAsNumber,t=$('seconds').valueAsNumber
 if(!Number.isSafeInteger(m)||m<1||m>999999||!Number.isInteger(t)||t<0||t>=100000){
  $('decision').textContent='请填写整数。试算范围为 1–999999 步、0–99999 秒。';return
 }
 const score=m*100000+t
 $('decision').textContent='当前最佳　116 步 · 03:20\n本局编码　'+score+'　'+(score<11600200?'刷新最佳':score===11600200?'相同成绩，保留原记录':'保留原记录')
}
$('moves').oninput=$('seconds').oninput=calculate
calculate()
})()
