(()=>{
const $=id=>document.getElementById(id)
const url=s=>'assembly/'+s.id+'-after.png?v=29'
const box=$('zoomArt')
box.querySelector('button').onclick=()=>box.close()
box.onclick=e=>{if(e.target===box)box.close()}
let signed=false,entry='calendar',state=0,trace=[]
let calendarState=0
function openScene(i){
 signed=[1,2,6,10,11,13,14,16,17,18].includes(i);entry=[1,4,11,12,13,14,15].includes(i)?'win':'calendar'
 calendarState=[5,6,10].includes(i)?i:i===2?10:0
 trace=[];go(i)
}
;[0,5,6,10,7,8,9,1,4,3,2,11,12,13,14,15,16,17,18].forEach(i=>{
 const s=scenes[i]
 const fig=document.createElement('figure')
 fig.innerHTML='<button class="art" aria-label="放大'+s.title+'"><img alt="'+s.title+'" src="'+url(s)+'"></button><figcaption class="cap"><b>'+(s.extension?'补充 · ':'')+s.title+'</b><button>演示 ↗</button></figcaption>'
 fig.querySelector('.art').onclick=()=>{
  const img=box.querySelector('img');img.src=url(s);img.alt=s.title;box.showModal()
 }
 fig.querySelector('.cap button').onclick=()=>{
  openScene(i)
  location.hash='flow';$('flow').scrollIntoView()
 }
 $('gallery').append(fig)
})
const source=()=>entry==='calendar'?calendarState:signed?1:4
function reset(){trace=[];go(source())}
function go(n){
 state=n
 trace.push(n===-1?'系统认证':scenes[n].title)
 render()
}
function render(){
 const s=scenes[state===-1?3:state]
 for(const [id,on] of Object.entries({guest:!signed,auth:signed,calendar:entry==='calendar',win:entry==='win'}))$(id).setAttribute('aria-pressed',on)
 $('screen').innerHTML='<img alt="'+s.title+'" src="'+url(s)+'">'
 $('step').innerHTML='<h3>'+(state===-1?'系统认证 · 模拟结果':s.title)+'</h3><p>'+(state===-1?'此处由 iOS 提供认证界面。选择一种回调结果继续演示。':s.note)+'</p>'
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
 if([0,5,6,10].includes(state)){
  calendarState=state
  action('Leaderboard',()=>go(signed?(calendarState===10||calendarState===6?2:16):3),[175,398,550,110])
  action(state===10?'Play Again':state?'Continue':'Play Today',end(({0:'启动今日固定牌局。',5:'恢复首次挑战，保留步数和时间。',6:'恢复重玩，保留今日皇冠。',10:'开始新尝试。保留皇冠和最佳成绩。'})[state]),[155,1415,590,112])
  action('返回牌桌',end('恢复进入日历前的牌局。'),arrow)
  if(state===5||state===6)action('模拟重开',()=>go(7))
 }else if([11,12,13,14,15].includes(state)){
  const row=[115,883,670,110]
  if(state===11)action('Claim This Score',()=>go(13),row)
  if(state===13){action('提交成功',()=>go(1));action('模拟网络中断',()=>go(14))}
  if(state===14)action('Retry',()=>go(13),row)
  if(state===15)action('Back to Calendar',()=>{calendarState=0;entry='calendar';go(0)},[132,1218,636,112])
  else{
   action('New Game',end('离开结算后不可认领本局。'),[132,1164,636,112])
   action('Play Again',end('核验同一期后新建尝试，重置 Magic 标记，保留打卡。'),[132,1304,636,112])
  }
 }else if([7,8,9].includes(state)){
  const a=[126,950,648,112],b=[126,1086,648,112]
  if(state===7){
   action('Continue Playing',end('返回原尝试，保留计时和步数。'),a)
   action('Restart',end('同一期生成新尝试，保留皇冠、历史最佳与经典局。'),b)
  }else if(state===8){
   action('Keep Playing',end('可完成旧局，仅展示胜利，不打卡、不参榜。'),a)
   action('Go to Calendar',()=>{
    $('actions').replaceChildren();$('screen').querySelectorAll('.hot').forEach(el=>el.remove())
    $('trail').textContent='离开后无法恢复昨日进度，确认离开？'
    action('取消',()=>go(8));action('确认离开',()=>{calendarState=0;go(0);$('trail').textContent='已返回新期日历，日期和倒计时为静态示意。'})
   },b)
  }else{
   action('Use Magic',end('使用成功后本局不再参榜，仍可点亮皇冠。'),a)
   action('Cancel',end('返回当前牌局，保留参榜资格。'),b)
  }
 }else if(state===1||state===4){
  action(signed?'Today’s Rank':'Sign In to See My Rank',()=>go(signed?2:3),[115,883,670,110])
  action('New Game',end('打开原有 New Game 菜单。'),[132,1164,636,112])
  action('Play Again',end('仅在同一期重开，独立计步。换期后返回今日日历。'),[132,1304,636,112])
 }else if(state===3){
  action('Sign In',()=>go(-1),[111,1214,678,112])
  action('Maybe Later',back,[111,1360,678,112]);action('返回',back,arrow)
 }else if(state===-1){
  action('认证成功',()=>{signed=true;go(entry==='win'||[6,10].includes(calendarState)?2:16);$('trail').textContent=entry==='win'?'本次结算主动登录 → 核验同一期与资格 → 认领本局一次 → 刷新榜单。':'从日历登录 → 只读取榜单，不认领过去的成绩。'})
  action('取消认证',()=>go(3))
  action('认证不可用',()=>{go(3);$('trail').textContent='请前往系统设置检查 Game Center。可选择稍后登录。'})
 }else{
  action('返回原入口',back,arrow)
  if(state===18)action('Retry',()=>go(17),[250,916,400,112])
  if(state===17){action('读取成功',()=>go(16));action('读取失败',()=>go(18))}
  if(state===2||state===16)action('模拟已有进度',()=>go(7))
  const pending=[5,6].includes(calendarState)
  if(pending&&state===16)$('screen').insertAdjacentHTML('beforeend','<span style="position:absolute;left:17.2%;width:65.6%;top:88.44%;height:7%;background:linear-gradient(#dbffeb,#69dfac);border-radius:100px;display:grid;place-items:center;color:#063b2d;font-weight:bold;pointer-events:none">Play Again</span>')
  action(pending||state===2?'Play Again':'Play Today',pending?()=>go(7):end('重新核对当前期次，开始本期挑战。已有进度时先确认重开。'),[155,1415,590,112])
 }
}
$('guest').onclick=()=>{signed=false;reset()}
$('auth').onclick=()=>{signed=true;reset()}
$('calendar').onclick=()=>{entry='calendar';calendarState=0;reset()}
$('win').onclick=()=>{entry='win';calendarState=0;reset()}
reset()
function route(){
 const i=scenes.findIndex(s=>s.id===location.hash.slice(1))
 if(i>=0){openScene(i);$('flow').scrollIntoView()}
}
route();window.addEventListener('hashchange',route)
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
