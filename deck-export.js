// Shared, offline ZIP writer. PNGs are already compressed.
const enc=new TextEncoder()
const crcTable=Uint32Array.from({length:256},(_,v)=>{
 for(let n=0;n<8;n++)v=(v&1)?(0xedb88320^(v>>>1)):v>>>1
 return v
})
function zip(files){
 const data=[],central=[]
 let start=0,centralSize=0
 const record=(...fields)=>{
  const a=new Uint8Array(fields.reduce((n,f)=>n+(Array.isArray(f)?4:2),0)),d=new DataView(a.buffer)
  let p=0
  for(const f of fields)if(Array.isArray(f)){d.setUint32(p,f[0],true);p+=4}else{d.setUint16(p,f,true);p+=2}
  return a
 }
 for(const [file,b] of files){
  const name=enc.encode(file)
  let c=0xffffffff
  for(const v of b)c=(c>>>8)^crcTable[(c^v)&255]
  const info=[20,2048,0,0,33,[~c],[b.length],[b.length],name.length,0]
  const h=record([0x04034b50],...info),ch=record([0x02014b50],20,...info,0,0,0,[0],[start])
  data.push(h,name,b);central.push(ch,name)
  centralSize+=ch.length+name.length
  start+=h.length+name.length+b.length
 }
 return new Blob([...data,...central,record([0x06054b50],0,0,files.size,files.size,[centralSize],[start],0)],{type:'application/zip'})
}
function mapping(rows,assets){
 if(rows.some(r=>r.added)){
  const table=[['编号','名称','处理方式','原图','改版后或新增','原图尺寸','成品尺寸','倍率','画布左上X','画布左上Y','使用说明'],...rows.map(r=>[r.code,r.name,r.added?'新增':r.reuse?'原样复用':'已改版',r.added?'':'before/'+assets[r.code].file,(r.meta?.quick?'quick-ui/':r.meta?.live?'live-ui/':r.meta?.widget?'widget-ui/':r.added?'daily-ui/':'after/')+assets[r.code].file,r.oldSize,r.newSize,r.added?(r.meta.scale||2):'',r.meta?.x,r.meta?.y,r.meta?.source])]
  return '\ufeff'+table.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')
 }
 if(rows.every(r=>r.kind==='原包文件')){
  const table=[['编号','名称','原始文件','改版前','改版后','改版前尺寸','改版后尺寸','处理方式'],...rows.map(r=>[r.code,r.name,assets[r.code].file,'before/'+assets[r.code].file,'after/'+assets[r.code].file,r.oldSize,r.newSize,r.reuse?'原样复用':'已改版'])]
  return '\ufeff'+table.map(row=>row.map(x=>'"'+x.replaceAll('"','""')+'"').join(',')).join('\r\n')
 }
 const table=[['牌码或组件','名称','原版来源','对照图','D5 文件','原始组件编号','原始组件文件','配对说明','原版尺寸','D5 尺寸','透明层'],...rows.map(r=>[r.code,r.name,r.kind,'before/'+r.code+'.png','D5/'+r.code+'.png',r.ids.map(i=>'#'+i).join(' / '),r.ids.map(i=>assets[i].file).join(' / '),r.note|| (r.kind==='组件合成'?'435 为预览底板，实际运行时引用待核':r.code==='part-435'?'候选底板，实际引用待核':r.kind),r.oldSize||'160 × 231',r.newSize||'468 × 688',r.layer?'layers/'+r.code+'.png':''])]
 return '\ufeff'+table.map(row=>row.map(x=>'"'+x.replaceAll('"','""')+'"').join(',')).join('\r\n')
}
function bundle(rows,assets,mode='all'){
 const files=new Map(),decode=s=>s instanceof Uint8Array?s:Uint8Array.from(atob(s),v=>v.charCodeAt(0))
 for(const r of rows){
  if(r.added){
   files.set((r.meta.quick?'quick-ui/':r.meta.live?'live-ui/':r.meta.widget?'widget-ui/':'daily-ui/')+assets[r.code].file,decode(r.after))
   continue
  }
  if(r.kind==='原包文件'){
   for(const side of ['before','after'])if(mode==='all'||mode===side)files.set(side+'/'+assets[r.code].file,decode(r[side]))
   continue
  }
  if(mode==='all'||mode==='before')files.set('before/'+r.code+'.png',decode(r.before))
  if(mode==='all'||mode==='after')files.set('D5/'+r.code+'.png',decode(r.after))
  if(r.layer&&(mode==='all'||mode==='after'))files.set('layers/'+r.code+'.png',decode(r.layer))
  if(r.scene&&mode==='source')files.set('source/six-'+r.scene+'-ref.png',decode(r.before))
  if(r.layer&&mode==='source'&&r.kind!=='原包组件参考图')files.set('source/'+r.code+'-ref.png',decode(r.before))
  if(mode==='all'||mode==='source')for(const id of r.ids)files.set('source/'+assets[id].file,decode(assets[id].data))
 }
 if(mode==='all'&&rows.some(r=>r.meta?.quick))files.set('quick-ui/manifest.json',enc.encode(JSON.stringify({scale:3,unit:'pt',origin:'screen top left, excluding phone frame',parts:rows.filter(r=>r.meta?.quick).map(r=>r.meta)},null,2)))
 if(mode==='all'&&rows.some(r=>r.meta?.live))files.set('live-ui/manifest.json',enc.encode(JSON.stringify({scale:3,unit:'pt',origin:'screen top left, excluding phone frame',parts:rows.filter(r=>r.meta?.live).map(r=>r.meta)},null,2)))
 if(mode==='all'&&rows.some(r=>r.meta?.widget))files.set('widget-ui/manifest.json',enc.encode(JSON.stringify({scale:3,unit:'pt',parts:rows.filter(r=>r.meta?.widget).map(r=>r.meta)},null,2)))
 if(mode==='all'&&rows.some(r=>r.added&&!r.meta.quick&&!r.meta.widget&&!r.meta.live))files.set('daily-ui/manifest.json',enc.encode(JSON.stringify({canvas:[900,1600],scale:2,parts:rows.filter(r=>r.added&&!r.meta.quick&&!r.meta.widget&&!r.meta.live).map(r=>r.meta)},null,2)))
 if(mode==='all')files.set('mapping.csv',enc.encode(mapping(rows,assets)))
 return zip(files)
}
if(typeof module!=='undefined')module.exports={bundle,mapping}

