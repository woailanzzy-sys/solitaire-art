(()=>{
const $=id=>document.getElementById(id),{images,cards}=duoArt
function buttons(id,names,fn){
 names.forEach((s,i)=>{let b=document.createElement('button');b.textContent=s;b.onclick=()=>fn(i);$(id).append(b)})
}
function active(id,n){[...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===n))}
if($('desk')){
const sizes=[[410,630],[820,630],[630,820],[820,620],[630,840],[360,620],[360,620]]
let pose=3,mode=1
buttons('pose',['外屏','内屏横向','内屏纵向','左右半折','上下半折','左分屏','右分屏'],i=>choose(i,false))
buttons('mode',['经典牌局','每日挑战'],i=>{mode=i;render()})
function render(){
 active('pose',pose);active('mode',mode)
 const [w,h]=sizes[pose],split=pose===3,top=pose===4,side=pose!==2&&!top,left=pose===5
 const k=Math.min(1,($('desk').clientWidth-30)/w,615/h)
 $('frame').style.cssText='width:'+w*k+'px;height:'+h*k+'px'
 const a=$('frame');a.innerHTML='<div id="surface" style="width:'+w+'px;height:'+h+'px;transform:scale('+k+')"></div>'
 function put(cls,x,y,width,height,v=''){
 const el=document.createElement(typeof v==='number'||images[v]?'img':'span')
 el.className=cls;el.style.cssText='left:'+x+'px;top:'+y+'px;width:'+width+'px;height:'+height+'px'
 if(el.tagName==='IMG'){el.src=images[v];el.alt=''}else el.textContent=v
 $('surface').append(el)
 }
 const start=left?75:12,net=w-(side?90:30),gap=5
 const cw=Math.floor(Math.min((net-6*gap)/7,(h-130)/4.1,split?(w/2-45)/4:120)),ch=cw*172/117
 const x=i=>split?(i<4?12+i*(cw+gap):w/2+20+(i-4)*(cw+gap)):start+(net-7*cw-gap*6)/2+i*(cw+gap)
 const sy=top?115:mode?94:70,ty=top?h/2+24:sy+ch+18
 const sx=split?64:start+(net-200)/2+12
 put('score',sx,19,200,38,'')
 const nums=mode?['00066','00:12','8']:['00043','00:06','7']
 ;[568,701,704].forEach((id,i)=>{const x=sx+[9,82,151][i];put('',x,29,18,18,id);put('',x+18,29,i===2?24:48,19,nums[i])})
 put('',side?(left?34:w-40)-22:w-65,16,44,44,707)
 const level=side?sx-46:21
 put('rail',level,16,44,44);put('',level,29,44,19,'1')
 if(mode)put('',split?w/2+22:start+(net-254)/2,split?31:65,254,20,'Daily Challenge    ·    5/52')
 const pile=mode?['3S','2C',613,613,null,'JH','b']:['AS',613,613,613,null,null,'b']
 pile.forEach((v,i)=>{if(v)put('playing',x(i),sy,cw,ch,v)})
 cards[mode?'daily':'classic'].forEach((col,i)=>{let y=ty;col.forEach(v=>{put('playing',x(i),y,cw,ch,v);y+=cw*(v==='b'?.21:.42)})})
 const labels=['Daily','Hint','New Game','Magic','Undo'],icons=[462,555,693,673,674],step=side?82:Math.min(106,w/5)
 for(let i=0;i<5;i++){
 let u=side?(left?34:w-40):w/2+(i-2)*step,v=side?h/2-2*step+i*step:h-64
 put('rail',u-23,v-23,46,46);put('',u-16,v-16,32,32,icons[i]);put('',u-34,v+26,68,19,labels[i])
 }
 if(split)put('fold',w/2-10,0,20,h)
 if(top)put('fold',0,h/2-10,w,20)
 $('caption').textContent=(mode?'每日挑战 · 8 步':'经典牌局 · 7 步')+'　'+(split?'折叠区两侧分别保留四列和三列。':top?'上区收牌，下区操作七列。':side?'操作栏沿窗口外侧排列，七列按净宽等比排布。':'内屏纵向保留水平操作栏。')
}
const artUrl=s=>'assembly/'+s.id+'-after.png'
const zoom=$('zoomArt')
zoom.querySelector('button').onclick=()=>zoom.close()
zoom.onclick=e=>{if(e.target===zoom)zoom.close()}
$('zoomDuo').onclick=()=>{
 const img=zoom.querySelector('img');img.src=artUrl(duoScenes[pose]);img.alt=duoScenes[pose].title;zoom.showModal()
}
function choose(i,update=true){
 pose=i
 const s=duoScenes[i]
 active('duoTabs',i)
 $('duoArtView').src=artUrl(s);$('duoArtView').alt='iPhone Duo · '+s.title
 $('duoText').innerHTML='<small>0'+(i+1)+' / 07　'+s.width+' × '+s.height+' px</small><h3>'+s.title+'</h3><b>'+s.layout+'</b><p>'+s.note+'</p><b>交互</b><p>'+s.action+'</p><b>验收</b><p>'+s.check+'</p>'
 $('toAssembly').href='assembly.html#'+s.id
 if(update)history.replaceState(null,'','#'+s.id)
 render()
}
duoScenes.forEach((s,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<img src="'+artUrl(s)+'" alt="">0'+(i+1)+'　'+s.title
 b.onclick=()=>choose(i);$('duoTabs').append(b)
})
$('poseChecks').innerHTML='<table><thead><tr><th>布局</th><th>验收条件</th></tr></thead><tbody>'+duoScenes.map((s,i)=>'<tr><td><a class="inline" href="#'+s.id+'">0'+(i+1)+' '+s.title+' ↗</a></td><td>'+s.check+'</td></tr>').join('')+'</tbody></table>'
function route(){
 const i=duoScenes.findIndex(s=>location.hash==='#'+s.id)
 if(i>=0){choose(i,false);$('visual').scrollIntoView()}
}
window.addEventListener('hashchange',route)
choose(0,false);route()
new ResizeObserver(render).observe($('desk'));
}})()