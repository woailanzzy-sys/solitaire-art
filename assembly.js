const order=['rankcalendar','rankprogress','rankcomplete','rankreplay','rankrestart','rankday','rankmagic','rankwin','rankguest','ranksignin','ranking','rankclaim','rankused','rankupdating','rankretry','rankexpired','rankempty','rankloading','rankfailed']
const ranked=scenes.filter(s=>order.includes(s.id)).sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))
scenes.forEach((s,i)=>{if(order.includes(s.id))scenes[i]=ranked.shift()})
scenes.push(...duoScenes,...introScenes)
scenes.push(...['settings','guidesmall','guidemedium','guidelarge'].map((name,i)=>({
 id:'widget'+name,widget:true,concept:true,guide:true,width:900,height:1600,group:'小组件添加指南',
 title:['设置 · 小组件入口','添加指南 · 小号','添加指南 · 中号','添加指南 · 大号'][i],
 note:i?'说明页默认展示中号，支持切换三种尺寸和放大预览。按四步引导用户回到 iPhone 主屏幕完成添加。':'设置列表向下滚动后的示例。个性化分组的 Table Design 下新增 Home Screen Widgets，原有设置项保留。',
 refs:i?scenes.find(s=>s.id==='widget'+name.slice(5)+'play').refs:[[151,'设置箭头'],[143,'返回箭头'],[448,'普通操作圆底']]
})))
;(()=>{
const $=id=>document.getElementById(id),folder=document.querySelector('.showroom').dataset.folder
const url=(s,side)=>folder+s.id+'-'+side+'.png?v=29'
let current,selected='after'
$('total').textContent=scenes.length+' 组'
$('pages').innerHTML=scenes.map(s=>`<a href="#${s.id}"><img alt="" src="${url(s,'after')}">${s.title}</a>`).join('')

const historyTargets={calendar:'rankcalendar',widgetsettings:'livesettings',settings:'livesettings',win:'rankwin'}
const rail=$('pages')
for(const link of rail.querySelectorAll('a')){
 const id=link.hash.slice(1)
 if(historyTargets[id])link.append(id==='widgetsettings'?' · 历史':' · 基础版')
 if(scenes.find(s=>s.id===id)?.extension)link.append(' · 补充')
}
const added=[...rail.querySelectorAll('a')].filter(a=>scenes.find(s=>s.id===a.hash.slice(1)).concept)
const label=t=>Object.assign(document.createElement('strong'),{textContent:t})
const widgets=added.filter(a=>a.hash.startsWith('#widget'))
widgets.forEach(a=>a.classList.add('widgetThumb'))
const live=added.filter(a=>a.hash.startsWith('#live'))
const quick=added.filter(a=>a.hash.startsWith('#quick'))
const duo=added.filter(a=>a.hash.startsWith('#duo'))
const intro=added.filter(a=>a.hash.startsWith('#intro'))
rail.prepend(label('三步新手引导 · iOS'),...intro,label('iPhone Duo · iOS'),...duo,label('快捷入口 · iOS'),...quick,label('实时活动 · iOS'),...live,label('打卡小组件 · iOS'),...widgets,label('每日排行榜 · iOS'),...added.filter(a=>!widgets.includes(a)&&!live.includes(a)&&!quick.includes(a)&&!duo.includes(a)&&!intro.includes(a)),label('原版与改版对比'))
const local=new Map()
window.assemblyLocal=(id,imgs)=>{
 local.set(id,imgs.map(b=>{
  if(!b||!/^(duo|intro)/.test(id))return b
  const raw=atob(b),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  return URL.createObjectURL(new Blob([bytes],{type:'image/png'}))
 }))
 if(current.id===id)bindFiles(id)
}
function bindFiles(id){
 if(location.protocol!=='file:')return
 if(local.has(id)){
  local.get(id).forEach((b,i)=>b&&($(i?'newFile':'oldFile').href=/^(duo|intro)/.test(id)?b:'data:image/png;base64,'+b))
  return
 }
 const script=document.createElement('script')
 script.src=folder+id+'.js'
 script.onload=()=>script.remove()
 document.head.appendChild(script)
}
function render(){
 current=scenes.find(s=>s.id===location.hash.slice(1))||scenes[0]
 const s=current
 const single=!!s.concept
 document.querySelector('.showroom').classList.toggle('duoScene',!!s.duo||!!s.intro)
 $('viewer').style.setProperty('--ratio',s.duo||s.intro?s.width/s.height:1)
 document.querySelector('.showroom').classList.toggle('liveScene',!!s.live||!!s.quick&&s.width===1254)
 document.querySelector('.showroom').classList.toggle('symbols',s.id==='quicksymbols')
 document.querySelector('.showroom').classList.toggle('widget',!!s.widget&&!s.guide)
 document.querySelector('.notes dd').textContent=s.width?s.width+' × '+s.height+' px':'900 × 1600 px'
 $('viewer').style.setProperty('--widget',s.width+'px')
 $('full').style.width=''
 $('full').style.setProperty('--native',(s.width||900)+'px')
 document.querySelector('.showroom').classList.toggle('single',single)
 if(single)mode(false)
 $('switchImg').hidden=single
 $('newFile').textContent=single?'↓ 概念稿 PNG':'↓ 改版后 PNG'
 document.querySelector('.notes dl dd:last-child').textContent=single?'静态概念稿':'静态目标稿'
 document.querySelector('.stamp').textContent=s.intro?'D5 / 三步新手引导':s.duo?'D5 / iPhone Duo':s.quick?'D5 / iOS 快捷入口':s.live?'D5 / iOS 实时活动':s.widget?'D5  /  iOS 打卡小组件':single?'D5  /  iOS 每日排行榜':'D5  /  交付参考'
 document.querySelectorAll('#pages a').forEach(a=>{
  if(a.hash==='#'+s.id){
   a.setAttribute('aria-current','page')
   if(innerWidth<=820)$('pages').scrollLeft=a.offsetLeft-$('pages').offsetLeft
   else if(a.offsetTop-rail.offsetTop+65>rail.scrollTop+rail.clientHeight||a.offsetTop-rail.offsetTop<rail.scrollTop)rail.scrollTop=a.offsetTop-rail.offsetTop-40
  }else a.removeAttribute('aria-current')
 })
 $('section').textContent=String(scenes.filter(a=>!!a.concept===single&&!!a.widget===!!s.widget&&!!a.guide===!!s.guide&&!!a.live===!!s.live&&!!a.quick===!!s.quick&&!!a.duo===!!s.duo&&!!a.intro===!!s.intro).indexOf(s)+1).padStart(2,'0')+' / '+s.group
 $('title').textContent=s.title
 document.title=s.title+' · 拼装效果 · Solitaire'
 $('source').textContent=s.source
 $('note').textContent=(['widgetsettings'].includes(s.id)?'历史示例，设置入口及详情以 iOS 版最新通用规则为准。原稿说明：':'')+s.note
 $('method').textContent='改版后由入库资源'+(s.layer?'与'+s.layer.replace('D5-','').replace('预览','')+'透明前景':'与界面文字')+'拼装。以此图核对视觉效果，交互与运行时适配另验。'
 if(single)$('method').textContent='排名和成绩为示例。Game Center 认证、数据与交互待实机验证。点击编号可在资源库查看和导出。'
 if(!s.extension&&((order.includes(s.id)&&s.id!=='ranksignin')||['liveabout','livesettings'].includes(s.id)))$('method').textContent='D5 补充稿 R1 已确认。点击编号可查看尺寸、定位及导出素材。交互与系统表现待真机验证。'
 $('summary').textContent='关联素材编号（'+s.refs.length+'）'
 $('parts').innerHTML=s.refs.map(([id,label])=>`<div><a href="index.html#${id}"><code>#${id}</code>${label} ↗</a></div>`).join('')
 if(s.intro){
 $('method').textContent='视觉稿 V2 · 微动效 V1。静态原图含英文文案，演示数据不关联真实账号。'
 $('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="welcome.html#'+s.id+'">播放本页微动效 ↗</a>')
 }else if(s.duo){
 $('method').textContent=s.action+' 完整设备静态稿，实际系统区域与手势待真机验证。'
 $('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="duo.html#'+s.id+'">对应布局规则与验收 ↗</a>')
 }else if(s.quick){
 $('method').textContent=s.width===1254?'393 × 852 pt，导出含手机边框。系统布局待真机验证。':'符号大小与留白参考。系统控件请使用单色符号。'
 $('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="index.html#quickui">快捷入口新增素材 ↗</a><a class="allDaily" href="quick.html#'+s.id+'">查看交互说明 ↗</a>')
 }else if(s.live){
 $('method').textContent='393 × 852 pt 屏幕示意，含外框导出。素材坐标以屏幕左上角为原点。系统布局与时间表现待实机验证。'
 $('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="index.html#liveui">实时活动新增素材 ↗</a><a class="allDaily" href="live.html#'+s.id+'">演示此状态 ↗</a>')
 }else if(s.guide){
 $('method').textContent='英文静态稿。示例名称为 Solitaire，系统菜单以实际版本为准。'
 $('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="widgets.html#guide">设置与添加指南演示 ↗</a>')
 }else if(s.widget){
 $('method').textContent=s.canvas.join(' × ')+' pt · 3 倍静态稿。请按系统分配尺寸适配，数据为示例，WidgetKit 刷新与跳转待实机验证。'
 $('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="index.html#widgetui">查看小组件新增素材 ↗</a><a class="allDaily" href="widgets.html#flow">打卡功能与交互 ↗</a>')
 }else if(single)$('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="index.html#dailyui">查看全部新增素材 ↗</a><a class="allDaily" href="ios.html#'+s.id+'">排行榜功能与交互 ↗</a>')
 if(s.id==='personal'||s.id==='settings')$('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="live.html#livesettings">实时活动设置 ↗</a>')
 if(s.id==='personal'||s.id==='settings')$('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="widgets.html#guide">iOS 小组件设置入口 ↗</a>')
 if(['livesettings','quicksettings'].includes(s.id))$('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="#liveabout">打开实时活动详情 ↗</a>')
 if(!s.extension&&((order.includes(s.id)&&s.id!=='ranksignin')||['liveabout','livesettings'].includes(s.id)))$('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="index.html#r1ui">本批新增 19 件资源 ↗</a>')
 if(s.id==='liveabout')$('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="#livesettings">返回统一设置 ↗</a>')
 if(['widgetsettings','livesettings','liveabout','quicksettings'].includes(s.id))$('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="overview.html#settings">统一设置与适配 ↗</a>')
 if(historyTargets[s.id]){
 const old=s.id==='widgetsettings'
 $('note').textContent=(old?'历史入口，仅供回溯。':'基础版对照。iOS 每日挑战及系统入口请使用下方对应稿。')+s.note
 $('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="#'+historyTargets[s.id]+'">查看 iOS V1.0 对应稿 ↗</a>')
 }
 if(s.extension){
 document.querySelector('.notes dl dd:last-child').textContent='交接补充 · 已确认'
 $('method').textContent='D5 v1.1 延展静态稿，复用已入库底板与图标。文案和按钮状态由客户端绘制，待真机验证。'
 }
 if(s.intro&&s.id!=='introclassic')$('parts').insertAdjacentHTML('afterbegin','<a class="allDaily" href="welcome.html#variants">能力降级与登录替换层 ↗</a>')
 $('parts').scrollTop=0
 for(const side of single?['after']:['before','after']){
  const a=$(side==='before'?'oldFile':'newFile')
  a.href=$(side).src=url(s,side)
  $(side).alt=s.title+' · '+(single?'概念稿':side==='before'?'原版':'改版后')
  a.download=$(side).alt+'.png'
 }
 bindFiles(s.id)
 document.querySelector('.stage input').value=50
 $('viewer').style.setProperty('--pos','50%')
}
function mode(wipe){
 $('viewer').classList.toggle('wipe',wipe)
 $('side').setAttribute('aria-pressed',!wipe)
 $('slide').setAttribute('aria-pressed',wipe)
}
$('side').onclick=()=>mode(false)
$('slide').onclick=()=>mode(true)
document.querySelector('.stage input').oninput=e=>$('viewer').style.setProperty('--pos',e.target.value+'%')
function openZoom(side){
 selected=side
 $('full').src=$(side).src
 $('bigtitle').textContent=$('full').alt=$(side).alt
 $('switchImg').textContent=side==='before'?'切换改版后':'切换原版'
 if(!$('light').open){
  $('full').classList.remove('actual')
  $('actual').textContent='原尺寸'
  $('light').showModal()
 }
}
$('zoom').onclick=$('after').onclick=()=>openZoom('after')
$('before').onclick=()=>openZoom('before')
$('switchImg').onclick=()=>openZoom(selected==='before'?'after':'before')
$('actual').onclick=()=>{$('actual').textContent=$('full').classList.toggle('actual')?'适应窗口':'原尺寸'}
$('close').onclick=()=>$('light').close()
window.addEventListener('hashchange',()=>{if($('light').open)$('light').close();render()})
render()
})()
