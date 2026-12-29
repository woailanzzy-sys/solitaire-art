(()=>{
const $=id=>document.getElementById(id)
const cases=[
['未开始','今天尚未发牌，两份存档均为空。','Play Today','Play Today','新开经典局','开始今日挑战','未创建','暂无本机成绩'],
['进行中','首次挑战已经保存，尚未通关。','Continue','Continue','恢复挑战','恢复挑战','暂停并显示进度','未提交'],
['已通关','首次正常通关，经典局仍有进度。','Completed','皇冠 · Play Again','恢复经典局','打开日历','结束 · 52/52','提交有效最佳'],
['重玩中','今日皇冠已点亮，新尝试尚未完成。','Completed','皇冠 · Continue','恢复重玩局','打开日历，保留重玩','显示新尝试','保留已有最佳'],
['使用 Magic','首次通关前已确认并使用 Magic。此处为结算结果，经典局无存档。','Completed','皇冠 · Play Again','新开经典局','打开日历','正常结束','本局不参榜'],
['前台换日','旧局可在原桌打完，不打卡、不参榜。下列入口均指向离开旧局后的新期，切走前须确认。','Play Today','Play Today','恢复经典局或新开','开始新一期','结束旧活动','新榜不收旧成绩'],
['后台换日','昨日局失效，经典局仍有进度。再次解锁须复核日期。','Play Today','Play Today','恢复经典局','开始新一期','旧链接回日历','新一期榜单'],
['放弃重玩','已确认放弃重玩，保留皇冠、最佳成绩和经典局。','Completed','皇冠 · Play Again','恢复经典局','打开日历','结束旧活动','不改变最佳']
,["首次安装","普通启动先看引导。以下为外部入口单独冷启动时的去向。","Play Today（已添加时）","Play Today","新开经典局","开始今日挑战","未创建","未参榜","普通启动展示，直达优先"],["未登录通关","游客合资格通关，仍停留在本次结算。","Completed","皇冠 · Play Again","新开经典局","打开日历","结束","当场登录认领一次"],["离线通关","本人账号和期次已核验，网络中断。","Completed","皇冠 · Play Again","新开经典局","打开日历","结束","本人同期联网复核重试"],["经典局最近","挑战未完成，最后一次操作在经典局。","Continue","Continue","恢复经典局","恢复挑战","切局已结束","未提交"],["自动收尾跨日","昨日引擎确认自动接管，动画结束时已换期。皇冠归昨日，新期尚未开始。","Play Today","Play Today","新开经典局","开始新一期","旧活动结束","不投递新榜"],["手动移除活动","已移除活动，今日挑战仍在进行。","Continue","Continue","恢复挑战","恢复挑战","本次不自动重建","资格保留"],["存档异常","首次挑战最后快照为进行中，读取失败。不得当成空档。","保留上次快照","重试读取","重试，不覆盖","重试，不发牌","不可恢复则回日历","保留已有成绩"],["Duo 开合","前台拖牌尚未落下时改变布局，仍可操作。","Continue","Continue","聚焦原局","聚焦原局","复用原活动","资格不变","保留当前步骤或完成标记","拖牌归位，计时继续"]]
const labels=['打卡小组件','挑战日历','双牌 · Resume Game','奖杯 · Daily Challenge','实时活动','每日排行榜','新手引导','Duo 窗口']
function show(n){
 Array.from($('states').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 $('context').textContent=cases[n][1]
 $('outputs').innerHTML=labels.map((v,i)=>'<div><dt>'+v+'</dt><dd>'+(cases[n][i+2]??(i===6?'不重复展示':'按窗口重排'))+'</dd></div>').join('')
}
cases.forEach(([label],n)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>show(n);$('states').append(b)})
const groups=[['挑战进度',0,1,2,3,7,11],['资格与账号',4,9,10],['换日与恢复',5,6,12,13,14],['启动与适配',8,15]]
function group(index,n){
 const list=groups[index]
 Array.from($('groups').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 Array.from($('states').children).forEach((b,i)=>b.hidden=!list.includes(i))
 show(n??list[1])
}
groups.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>group(i);$('groups').append(b)})
group(0,3)
const tests=[
 [
  "双存档交替进入",
  "经典局切换挑战，锁屏 120 秒，取消再解锁。步数和时间不变，重复点击只恢复一次，两份进度互不覆盖。"
 ],
 [
  "首次通关再重玩",
  "组件保持 Completed，日历带皇冠及 Continue，双牌可续重玩。取消重开保留进度。旧活动链接不能覆盖新尝试。"
 ],
 [
  "UTC 月末边界",
  "分别在前台、后台、自动收尾时跨月，核对上表三种结果。新月进度重算，连续天数可跨月，切时区不再发奖。"
 ],
 [
  "授权与超时",
  "手动移除后本局不自动重建。暂停满 30 分钟或切局后，返回同一期有效局并再次操作可重建。任何时刻最多一条有效活动。"
 ],
 [
  "资格与网络",
  "Magic、未登录、离线三种通关均可打卡。分别验证禁止上榜、当场认领一次、同账号同期重试。切换账号后不得转交成绩。"
 ],
 [
  "失败与降级",
  "测试无牌、读档失败、不可用权限、旧系统及大字号。返回日历不清存档，确认放弃不清皇冠，功能不可用时仍可正常打牌。"
 ],
 [
  "首次启动",
  "全新安装普通启动，前两页依次 Next，第三页取消登录后选 Maybe Later。未弹第二层引导，按今日状态进入，再启动不重播。"
 ],
 [
  "跳过与回看",
  "分别在前两页 Skip，走普通启动。帮助中心回看后仍回帮助中心，不新增牌局。"
 ],
 [
  "已登录第三步",
  "已认证显示 Play Today。分别验证未开始、进行中、已完成，按今日规则分流且不再请求认证。"
 ],
 [
  "首次外部启动",
  "分别从小组件、快捷入口和失效活动链接进入。目标优先，仅浏览后下次普通启动展示引导，已有实际操作后不强制。"
 ],
 [
  "引导中断",
  "第二页切后台、第三页认证中开合设备。恢复页码正确，同一请求只处理一次。"
 ],
 [
  "Duo 七种布局",
  "经典与每日各切换七种布局，检查左右手、遮挡与七列顺序。前台计时连续，选牌、撤销栈及活动不重置。"
 ],
 [
  "Duo 拖牌开合",
  "分别在落牌前后折叠。未提交回原位且不加步，成功落牌只记一次。"
 ],
 [
  "Duo 结算开合",
  "自动收牌、胜利页、提交中分别切换窗口。收牌逐张计步，结算、皇冠和成绩均不重复。"
 ],
 [
  "异常退出",
  "移动后、自动收尾中、写入皇冠后分别强退重启。恢复最后有效进度，收尾无漏步、重复发奖或后台计时。"
 ],
 [
  "经典设置隔离",
  "经典开启三张发牌、Vegas、隐藏计时。进入挑战按固定规则计时计步，返回经典偏好不变。"
 ],
 [
  "减少动态效果",
  "开启减少动态效果、大字和旁白。引导静态可操作，功能缺失时展示可用替代，文字与按钮可读可达。"
 ],
 [
  "账号切换",
  "A 开局退出、换 B、同期回 A。仅 A 可提交原成绩。游客局中登录须当场确认，离开结算、换号或过期不可认领。"
 ],
 [
  "改钟与离线",
  "断网回拨、跳日并重启。不能重复打卡或解锁未来局，联网重新核验，不向新榜投递旧成绩。"
 ],
 [
  "损坏存档",
  "破坏一份测试档后点击续局。保留原档，重试或确认后仅重开该局，另一存档与皇冠不变。"
 ],
 [
  "计时与计步",
  "首次移动前提示不启表，之后观察和提示计时，提示不加步。撤销加一步，撤销 Magic 不恢复排名资格。"
 ]
]
const visuals=[
 [
  "rankcalendar",
  "未开始日历",
  "核对 Play Today 与 Next Challenge in，倒计时归零切到新期。点击按钮只发一次牌。"
 ],
 [
  "rankprogress",
  "首次挑战进行中",
  "半环与 Continue 同时显示，不显示当日皇冠。继续后牌序、步数和有效用时不变。"
 ],
 [
  "rankreplay",
  "皇冠与重玩进度",
  "今日皇冠和存档半环同时可读。Continue 恢复重玩，月度皇冠与连续天数不增加。"
 ],
 [
  "rankrestart",
  "重开确认",
  "Continue Playing 保留原局。Restart 重置本局时间、步数与 Magic 标记，保留皇冠、最佳成绩和经典局。"
 ],
 [
  "rankday",
  "前台换期提示",
  "Keep Playing 允许打完旧局，不打卡、不参榜。Go to Calendar 需二次确认，取消保留旧局，确认后进入新期日历。"
 ],
 [
  "rankmagic",
  "Magic 资格确认",
  "首次使用前提示资格变化。Cancel 不扣次数。成功使用后即使撤销仍不参榜，通关可得皇冠。"
 ],
 [
  "ranking",
  "排行榜换期",
  "Leaderboard Resets in 与日历指向同一 UTC 边界。跨日刷新，不显示上期本人名次。"
 ],
 [
  "rankwin",
  "登录胜利页",
  "Today’s Rank 进入榜单。Play Again 重开同一期，已有进度先确认，跨期回今日日历。"
 ],
 [
  "rankguest",
  "游客胜利页",
  "Sign In to See My Rank 完整可读，主动认证后仅认领本局一次。Play Again 不重复打卡。"
 ],
 [
  "livesettings",
  "统一设置入口",
  "iOS Features 下依次显示 Home Screen Widgets、Live Activities、Quick Controls。活动行显示 On 或 Off，返回时保留滚动位置。"
 ],
 [
  "liveabout",
  "实时活动详情",
  "检查 Daily Challenge 开关、两种示例与三步说明。关闭后停止展示，回列表显示 Off，存档不丢。系统权限关闭时不得创建活动。"
 ]
]
const target=new Map(visuals.map(([id,name])=>[name,id]))
tests.push(...visuals.map(([id,name,expect])=>[name,expect]))
const supplemental=[
 [
  "跨时区挑战一致性",
  "分别在月末、年末和闰日切换设备时区并冷启动。日历、牌局、榜单和小组件按同一 UTC 日期展示，切换时区不重置进度、不重复打卡。",
  "overview.html#day"
 ],
 [
  "收尾临界点",
  "在 UTC 23:59:59 触发自动接管，动画跨日，中途强退。 按原期停表，逐张计步一次，原期皇冠只发一次，不上新榜。",
  "overview.html#result"
 ],
 [
  "跨期请求",
  "在最后一秒提交，延迟回包并切换账号。 读取新旧两期结果，确认新榜无旧分，新账号不显示旧成绩。",
  "ios.html#kit"
 ],
 [
  "冷启动认证",
  "模拟已有登录、未认证、状态未定、系统受限，分别从正常入口和组件进入。 不重复请求或强制阻断。第三步与榜单入口正确区分，取消回原页面。",
  "welcome.html#flow"
 ],
 [
  "入口冲突",
  "两局均发牌未操作，双牌和奖杯连续触发，再从过期活动进入。 按确认后的优先级串行分流，过期活动回日历，不覆盖任一有效局。",
  "quick.html#flow"
 ],
 [
  "通关后日历",
  "已通关无重玩，从大小组件主区、奖杯、日历区进入。 均见皇冠与 Play Again，无半环。开始重玩后日历变 Continue，组件保持 Completed。",
  "widgets.html#flow"
 ],
 [
  "组件尺寸和热区",
  "三种尺寸各测试三种状态，切 UTC 月份，延迟一次系统刷新。 小号整块点击，中大号日历区独立，旧快照不误开昨日局，断签与连续天数准确。",
  "widgets.html#test"
 ],
 [
  "系统快捷入口",
  "控制中心、锁屏、桌面长按分别测试双牌和奖杯，涵盖冷启动与解锁取消。 六个组合均符合路由，取消不创建新局，重复回调只执行一次。",
  "quick.html#test"
 ],
 [
  "实时活动多形态",
  "切换紧凑、最小、展开、无岛锁屏、通关及超时，验证一小时以上用时。 暂停数字不走动，手动移除与自然超时处理不同。失效快照不误开旧局。",
  "live.html#test"
 ],
 [
  "排行异常与认领",
  "同分、加载失败、重复提交、局中登录、Magic 后登录与离开结算后返回。 按同局步数与向下取整的有效秒数排序。只允许当前合资格局主动认领一次。",
  "ios.html#test"
 ],
 [
  "适配与回退",
  "Duo 七种窗口切换期间打开认证或重开确认，开启大字、旁白、减少动态效果。 未落牌不记步，确认操作只触发一次。无岛、无活动能力时引导只展示可用功能。",
  "duo.html#qa"
 ],
 [
  "资源交接",
  "从统一设置、小组件指南、引导及图标对比稿逐个反查复用素材。 实际拼装项有尺寸和定位，示意项标明来源，导出清单能追溯对应页面。",
  "assembly.html#livesettings"
 ]
]
tests.push(...supplemental.map(([name,expected])=>[name,expected]))
const options=['未验收','通过','不通过','阻塞'],key='solitaire.ios.v1.qa.1'
let records={}
try{records=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{$('storageWarning').hidden=false}
const filter=$('filter')
for(const value of ['全部状态',...options])filter.add(new Option(value,value))
const rows=tests.map(([name,expect],i)=>{
 const row=document.createElement('div'),select=document.createElement('select'),note=document.createElement('input')
 const id='QA-'+String(i+1).padStart(2,'0')
 row.innerHTML='<div><strong>'+id+'　'+name+'</strong><p>'+expect+'</p></div>'
 row.id=id
 const doc=supplemental.find(v=>v[0]===name)?.[2]
 if(doc){const a=document.createElement('a');a.className='inline';a.href=doc;a.textContent='核对开发规则 ↗';a.target='_blank';a.rel='noopener';row.firstElementChild.append(a)}
 const scene=target.get(name)
 if(scene){
  const a=document.createElement('a');a.className='inline';a.href='assembly.html#'+scene;a.textContent='对照确认稿 ↗';a.target='_blank';a.rel='noopener'
  row.firstElementChild.append(a)
 }
 for(const value of options)select.add(new Option(value,value))
 select.setAttribute('aria-label',name+'验收状态')
 note.setAttribute('aria-label',name+'备注');note.placeholder='设备、版本或问题记录'
 const saved=records[name]
 if(options.includes(saved?.status))select.value=saved.status
 note.value=saved?.note||''
 const group=document.createElement('div'),build=document.createElement('input'),device=document.createElement('input')
 for(const [el,label,key] of [[build,'构建号','build'],[device,'系统及机型','device']]){
  el.placeholder=label;el.setAttribute('aria-label',name+label);el.value=saved?.[key]||''
 }
 note.placeholder='证据链接或备注';group.className='qaFields';group.append(build,device,note)
 row.append(select,group);$('checks').append(row)
 select.onchange=build.oninput=device.oninput=note.oninput=()=>{
  records[name]={status:select.value,note:note.value,build:build.value,device:device.value}
  try{localStorage.setItem(key,JSON.stringify(records))}catch{$('storageWarning').hidden=false}
  refresh()
 }
 return {row,select,note,id,name,expect,build,device,doc}
})
function refresh(){
 for(const {row,select} of rows)row.hidden=filter.selectedIndex>0&&filter.value!==select.value
 $('counts').textContent='共 '+rows.length+' 项　'+options.map(v=>v+' '+rows.filter(r=>r.select.value===v).length).join(' · ')
}
filter.onchange=refresh;refresh();if(/^#QA-\d+$/.test(location.hash))$(location.hash.slice(1))?.scrollIntoView()
$('exportQA').onclick=()=>{
 const quote=v=>'"'+(/^[\s]*[=+@-]/.test(v)?"'":'')+v.replaceAll('"','""')+'"'
 const csv=[['编号','场景','操作与通过条件','状态','构建号','系统及机型','证据或备注','拼装画面或规则'],...rows.map(r=>[r.id,r.name,r.expect,r.select.value,r.build.value,r.device.value,r.note.value,target.has(r.name)?'拼装效果 #'+target.get(r.name):r.doc||''])].map(r=>r.map(quote).join(',')).join('\r\n')
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
 link.download='Solitaire-iOS-V1.0-联合验收.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
function clock(){
 const now=Date.now(),next=(Math.floor(now/86400000)+1)*86400000
 $('date').textContent=new Date(now).toISOString().slice(0,10)
 const t=Math.ceil((next-now)/1000)
 $('left').textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(v=>String(v).padStart(2,'0')).join(':')
 $('local').textContent=new Date(next).toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
}
clock();setInterval(clock,1000)
})()
