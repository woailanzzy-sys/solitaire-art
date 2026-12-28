(()=>{
const $=id=>document.getElementById(id),folder=document.querySelector('.showroom').dataset.folder
const url=(s,side)=>folder+s.id+'-'+side+'.png?v=18'
let current,selected='after'
$('total').textContent=scenes.length+' 组'
$('pages').innerHTML=scenes.map(s=>`<a href="#${s.id}"><img alt="" src="${url(s,'after')}">${s.title}</a>`).join('')
const local=new Map()
window.assemblyLocal=(id,imgs)=>{
 local.set(id,imgs)
 if(current.id===id)bindFiles(id)
}
function bindFiles(id){
 if(location.protocol!=='file:')return
 if(local.has(id)){
  local.get(id).forEach((b,i)=>$(i?'newFile':'oldFile').href='data:image/png;base64,'+b)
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
 document.querySelectorAll('#pages a').forEach(a=>{
  if(a.hash==='#'+s.id){
   a.setAttribute('aria-current','page')
   if(innerWidth<=820)$('pages').scrollLeft=a.offsetLeft-$('pages').offsetLeft
  }else a.removeAttribute('aria-current')
 })
 $('section').textContent=String(scenes.indexOf(s)+1).padStart(2,'0')+' / '+s.group
 $('title').textContent=s.title
 document.title=s.title+' · 拼装效果 · Solitaire'
 $('source').textContent=s.source
 $('note').textContent=s.note
 $('method').textContent='改版后由入库资源'+(s.layer?'与'+s.layer.replace('D5-','').replace('预览','')+'透明前景':'与界面文字')+'拼装。以此图核对视觉效果，交互与运行时适配另验。'
 $('summary').textContent='关联素材编号（'+s.refs.length+'）'
 $('parts').innerHTML=s.refs.map(([id,label])=>`<div><code>#${id}</code>${label}</div>`).join('')
 $('parts').scrollTop=0
 for(const side of ['before','after']){
  const a=$(side==='before'?'oldFile':'newFile')
  a.href=$(side).src=url(s,side)
  $(side).alt=s.title+' · '+(side==='before'?'原版':'改版后')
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
