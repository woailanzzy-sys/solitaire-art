// 新记录放在最前面。id、默认对照版本、阶段、主题、更新说明、可选快照路径。
const versions = [
 ['D5','D4','已定稿','Classic Premium · 规范 v1.1','沿用 D4 的牌局和布局。牌背换用蓝底雕花盾徽与白色黑桃，牌面增加纸纹，缩小角标花色。调整玻璃边缘反光，统一按钮笔画，更新积分和步数图标。','design/assets/D5.png'],
 ['D4','D3','历史定稿','经典绿毡 · 规范 v1.0','压低顶部数据栏反光，收窄玻璃边缘高光。保留蓝色盾纹牌背与白色图标，突出 New Game。此版确认主牌桌静态视觉。','design/assets/D4.png'],
 ['D3','D2','精修','折射玻璃与盾纹','加强玻璃边缘折射，细化蓝金牌背纹样和白色功能图标。比较牌库中央纹样与底部按钮轮廓。'],
 ['D2','D','精修','牌头与操作层级','改用粗体点数，调整 Q、J 和 10 的占宽。收窄按钮反光，区分绿色等级徽章与红色次数角标。'],
 ['D','原版','方向确认','绿色牌桌与玻璃控件','回归经典绿毡与蓝色牌背。顶部数据栏和底部按钮引入玻璃质感，保留七列牌阵和原有操作位置。'],
 ['C','原版','概念探索','酒红与金边','以酒红色牌背和金色边饰探索暖色方案。与 A、B 同轮评审，未沿用。'],
 ['B','原版','概念探索','深蓝与金边','以蓝色牌背和蓝金按钮探索冷色方案。与 A、C 同轮评审，未沿用。'],
 ['A','原版','概念探索','翠绿与花饰','用绿色牌背、花卉纹样和金色边饰探索装饰性方案。与 B、C 同轮评审，未沿用。'],
 ['原版','D5','原始参考','录屏 02:00','保留原始游戏画面，用于核对牌局、收牌区、顶部计分栏和底部五个操作按钮的位置。']
].map(([id,base,state,title,note,src])=>({id,base,state,title,note,src:src||{"原版":"history/original.png","A":"history/A.png","B":"history/B.png","C":"history/C.png","D":"history/D.png","D2":"history/D2.png","D3":"history/D3.png"}[id]}))
const get=id=>document.getElementById(id)
const find=id=>versions.find(v=>v.id===id)
const a=get('a'),b=get('b'),stage=get('stage')

for(const v of versions){
 for(const select of [a,b])select.add(new Option(v.id,v.id))
 const btn=document.createElement('button')
 btn.className=v.state==='已定稿'?'approved':''
 btn.dataset.id=v.id
 btn.innerHTML='<span class="dot"></span><span><strong>'+v.id+'</strong><span class="tag">'+v.state+'</span><small>'+v.title+'</small></span>'
 btn.onclick=()=>{a.value=v.base;b.value=v.id;render()}
 get('log').append(btn)
}
let split=false
function render(){
 const pair=[find(a.value),find(b.value)]
 document.querySelectorAll('#log button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id===b.value))
 stage.classList.toggle('split',split)
 get('side').setAttribute('aria-pressed',!split)
 get('slide').setAttribute('aria-pressed',split)
 pair.forEach((v,i)=>{
  const img=document.querySelectorAll('.frame img')[i]
  img.alt=v.id+' · '+v.title
  if(img.getAttribute('src')!==v.src)img.src=v.src
  const box=document.querySelectorAll('.note')[i]
  box.innerHTML='<div class="notehead"><b></b><a target="_blank" rel="noopener">查看原图 ↗</a></div><p></p>'
  box.querySelector('b').textContent=v.id+' · '+v.title
  box.querySelector('a').href=v.src
  box.querySelector('p').textContent=v.note
 })
 get('status').textContent='左侧 '+a.value+'　/　右侧 '+b.value+(split?'　·　拖动分界线':'')
 const hash='#'+encodeURIComponent([a.value,b.value,split?'slide':'side'].join(','))
 if(location.hash!==hash)location.replace(hash)
}
function restore(){
 let parts=[]
 try{parts=decodeURIComponent(location.hash.slice(1)).split(',')}catch{}
 const target=find(parts[1])||versions[0]
 a.value=find(parts[0])&&parts[0]!==target.id?parts[0]:target.base
 b.value=target.id
 split=parts[2]==='slide'
 render()
}
a.onchange=()=>{if(a.value===b.value)b.value=find(a.value).base;render()}
b.onchange=()=>{if(a.value===b.value)a.value=find(b.value).base;render()}
get('swap').onclick=()=>{[a.value,b.value]=[b.value,a.value];render()}
get('side').onclick=()=>{split=false;render()}
get('slide').onclick=()=>{split=true;render()}
get('slider').oninput=e=>stage.style.setProperty('--pct',e.target.value+'%')

function listChanges(){
 const q=get('changeQuery').value.trim().toLowerCase()
 const list=changes.filter(r=>Object.values(r).join(' ').toLowerCase().includes(q))
 get('count').textContent=list.length+' 条更新'
 const root=get('entries')
 root.replaceChildren()
 if(!list.length)root.textContent='没有匹配的更新记录'
 for(const r of list){
  const row=document.createElement('section')
  row.innerHTML='<time></time><div><span></span><b></b><p></p></div>'
  row.children[0].textContent=r.date.length===10?r.date:new Date(r.date).toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).slice(0,16)
  row.querySelector('span').textContent=r.area
  row.querySelector('b').textContent=r.title
  row.querySelector('p').textContent=r.detail
  if(r.sha){
   const a=document.createElement('a')
   a.href='https://github.com/woailanzzy-sys/solitaire-art/commit/'+r.sha
   a.target='_blank';a.rel='noopener';a.textContent=r.sha.slice(0,7)+' ↗';row.append(a)
  }
  root.append(row)
 }
}
function route(){
 const visual=!!location.hash&&location.hash!=='#updates'
 get('updates').hidden=visual
 get('compareGrid').hidden=!visual
 document.querySelector('.title a').hidden=!visual
 get(visual?'compareLink':'updatesLink').setAttribute('aria-current','page')
 get(visual?'updatesLink':'compareLink').removeAttribute('aria-current')
 if(visual){get('count').textContent=versions.length+' 份稿件';restore()}else listChanges()
}
get('changeQuery').oninput=listChanges
window.onhashchange=route
route()
