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
]
const labels=['打卡小组件','挑战日历','双牌 · Resume Game','奖杯 · Daily Challenge','实时活动','每日排行榜']
function show(n){
 Array.from($('states').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
 $('context').textContent=cases[n][1]
 $('outputs').innerHTML=labels.map((v,i)=>'<div><dt>'+v+'</dt><dd>'+cases[n][i+2]+'</dd></div>').join('')
}
cases.forEach(([label],n)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>show(n);$('states').append(b)})
show(3)
function clock(){
 const now=Date.now(),next=(Math.floor(now/86400000)+1)*86400000
 $('date').textContent=new Date(now).toISOString().slice(0,10)
 const t=Math.ceil((next-now)/1000)
 $('left').textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(v=>String(v).padStart(2,'0')).join(':')
 $('local').textContent=new Date(next).toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
}
clock();setInterval(clock,1000)
})()
