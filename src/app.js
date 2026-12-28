const profile={"X": ["標籤在位", "標籤 B0", "標籤 B1", "測色站有料", "紅色", "金屬銀色", "分料 1 到位", "分料 2 到位", "入坡 1", "入坡 2", "入坡 3", "滿坡 1", "滿坡 2", "滿坡 3", "模式切換", "退料端有料"], "Y": ["皮帶正轉", "皮帶反轉", "分料 1 伸出", "分料 2 伸出", "黑料進料", "紅料進料", "銀料進料", "出貨 1", "出貨 2", "出貨 3"]}
let pivot=V(0,87,0),tab=0,tool='pick',category=0,timer,drag,past=[],future=[],edited=false
const aside=document.querySelector('aside'),library=document.querySelector('.library'),grid=measureGrid(),outline=new T.Box3Helper(new T.Box3(),0x12ffe4)
outline.material.depthTest=false;outline.renderOrder=1000;world.add(grid,outline);grid.position.y=1
const buttons=s=>[...document.querySelectorAll(s+' button')]
function msg(s){$('msg9').textContent=s;$('msg9').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('msg9').hidden=true,2700)}
function can(){if(running||halt){msg('請先復位再編輯');return false}return true}
function desc(id){const r=[id];for(let i=0;i<r.length;i++)for(const d of items)if(d.parent===r[i])r.push(d.id);return r}
function home(n){pivot.set(0,q?52:0,0);angle(n);zoom=1;if(!q)yaw=-.44;if(q===6&&n===0){yaw=.38;pitch=.62;zoom=.91};dirty=true}
function updateCamera(){
 const w=$('view').clientWidth,h=$('view').clientHeight;if(!w||!h)return
 const density=software?(socket?.32:1):Math.min(1.6,devicePixelRatio);if(gpu.getPixelRatio()!==density)gpu.setPixelRatio(density)
 if(cv.clientWidth!==w||cv.clientHeight!==h||Math.abs(cv.width-w*gpu.getPixelRatio())>1)gpu.setSize(w,h,false)
 cam.aspect=w/h;cam.updateProjectionMatrix()
 const dist=Math.max(2500,3380/cam.aspect)/zoom
 cam.position.set(Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)).multiplyScalar(dist).add(pivot)
 cam.lookAt(pivot);cam.updateMatrixWorld();syncRoom()
 if(grid.onBench!==items.some(d=>d.k==='table'&&d.wide&&d.x===0&&d.z===0&&d.ry===0))grid.draw()
 grid.useLines(software&&!!socket);grid.visible=$('grid').checked;grid.position.y=.85
 $('scale').textContent=Math.round(zoom*100)+'%'
 const a=by(sel);outline.visible=!!a&&!running
 if(outline.visible){
 const box=outline.box.makeEmpty();a.b.traverse(o=>{
 if(!o.isMesh||o.userData.beam||o.material.map)return
 let p=o;while(p&&!p.userData.part)p=p.parent
 if(p===a.b){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}
 });box.expandByScalar(2)
 }
 drawHandles()
 if(software&&socket){
 const swapped=[]
 world.traverseVisible(o=>{
 const m=o.material
 if(!m?.isMeshStandardMaterial||m.map)return
 swapped.push([o,m])
 o.material=m.userData.cpuMat??=new T.MeshLambertMaterial({color:m.color})
 })
 try{gpu.render(world,cam)}finally{for(const [o,m] of swapped)o.material=m}
 }else gpu.render(world,cam)
 dirty=false
}
function snapshot(){return JSON.stringify({format:'SL-C12',q,items,sel})}
function saveState(s=snapshot()){past.push(s);if(past.length>55)past.shift();future=[];edited=true;$('undo').disabled=false;$('redo').disabled=true}
function restore(s){
 const t=JSON.parse(s)
 if(t.format!=='SL-C12'||![0,1,2,4,5,6].includes(t.q)||!Array.isArray(t.items))throw Error()
 const map=new Map(t.items.map(d=>[d.id,d]))
 if(map.size!==t.items.length)throw Error()
 for(let d of t.items){
 if(typeof d.k!=='string'||!Object.hasOwn(types,d.k)||!Number.isInteger(d.parent)||typeof d.follow!=='boolean'||typeof d.invert!=='boolean'||typeof d.spring!=='boolean'||d.rate<1||d.rate>400||d.init<0||d.init>1||!Number.isSafeInteger(d.id)||d.id<=0||![d.x,d.y,d.z,d.rx,d.ry,d.rz,d.range,d.rate,d.init,d.len].every(Number.isFinite)||d.len<1||d.len>2000||d.range<=0||d.range>2000||![d.out,d.back].every(i=>Number.isInteger(i)&&i>=-1&&i<16))throw Error()
 if(![d.bit0??-1,d.bit1??-1].every(x=>Number.isInteger(x)&&x>=-1&&x<16)||![1,2,3].includes(d.code??1)||![2,4,7].includes(d.kind??4))throw Error()
 if(d.k==='tag'&&d.epc!==undefined&&!validEPC(d.epc))throw Error()
 const seen=new Set();while(d.parent){if(seen.has(d.id)||!map.has(d.parent))throw Error();seen.add(d.id);d=map.get(d.parent)}
 }
 items=t.items;q=t.q;sel=map.has(t.sel)?t.sel:0;serial=Math.max(0,...map.keys())+1;refresh()
}
function refresh(){rebuild();tagMenu();$('lesson').value=edited?'9':String(q);panel(tab,false);palette()}
for(let [key,from,to] of [['undo',past,future],['redo',future,past]])$(key).onclick=()=>{if(can()&&from.length){to.push(snapshot());restore(from.pop())}}
function select(id){hoverGrip='';aiming=false;sel=id;sense();panel(0);dirty=true}
function hide(){aiming=false;aside.hidden=true;sel=0;sense();dirty=true}
function choose(n){
 if((edited||running||stock)&&!confirm('更換場景會清除目前變更與動作。繼續？')){$('lesson').value=edited?'9':q;return}
 reset();lesson(n);past.length=future.length=0;edited=false;sel=0;refresh();$('piece').value=n===2?'2':n===6?'4':'0';home(n?0:2);hide()
}
$('lesson').onchange=e=>choose(+e.target.value);$('reload').onclick=()=>choose(q);$('blank').onclick=()=>choose(0)
function insert(k,p,t=null){
 if(!can())return;saveState()
 sel=add(k,snapValue(p.x),isTypeSensor(k)?130:({feedUnit:165,divert:165,chute:145,tag:165,discharge:67,belt:110,rail:290,lift:260,jaw:204,vac:130,press:180,drill:190,flip:130,swing:202,bar:260,slot:110,motor:90}[k]||0),snapValue(p.z))
 if(k==='chute')data(sel).rx=18;
 if(k==='reader')Object.assign(data(sel),{bit0:-1,bit1:-1,range:55})
 if(k==='feedUnit')data(sel).kind=4
 if(k==='tag')data(sel).code=1
 if(k==='table')data(sel).wide=true; if(k==='disk')data(sel).radius=270
 refresh();if(t)attachSensor(by(sel),t);select(sel)
}
const isTypeSensor=k=>types[k][1]===1&&k!=='button'
function palette(){
 $('parts').replaceChildren()
 buttons('.switch').forEach((b,j)=>{b.classList.toggle('on',j===category);b.onclick=()=>{category=j;$('search').value='';palette()}})
 for(const [k,[name,c]] of Object.entries(types)){
 if(category!==3&&c!==category||!(name+k).toLowerCase().includes($('search').value.toLowerCase()))continue
 const b=document.createElement('button');b.dataset.kind=k;b.draggable=true
 b.innerHTML='<img draggable="false" src="'+(pics[k]||'')+'">'+name+'<b>'+ (items.filter(d=>d.k===k).length||'+')+'</b>'
 b.ondragstart=e=>{dragKind=k;e.dataTransfer.setData('text/plain',k)};b.ondragend=()=>{dragKind='';$('hint').hidden=true};b.onclick=()=>insert(k,pivot);$('parts').append(b)
 }
 $('counts').textContent=items.length+' 個元件　 /　'+items.filter(isSensor).length+' 個輸入元件'
}
$('search').oninput=palette
function action(fn){aiming=false;const d=data(sel);if(!d||!can())return;saveState();fn(d);refresh()}
function roundVal(x){return Math.round(x*100)/100}
function mount(d,id,follow){
 const b=by(d.id).b,par=id?by(id)[follow?'m':'b']:root
 const p=local(par,vec(b)),e=new T.Euler().setFromQuaternion(quat(par).invert().multiply(quat(b)),'YXZ')
 Object.assign(d,{parent:id,follow,x:roundVal(p.x),y:roundVal(p.y),z:roundVal(p.z),rx:roundVal(e.x/rad),ry:roundVal(e.y/rad),rz:roundVal(e.z/rad)})
}
$('dup').onclick=()=>action(d=>{
 const ids=desc(sel),map=new Map(ids.map(i=>[i,serial++]))
 for(let i of ids){let n={...data(i),id:map.get(i),out:-1,back:-1};if(n.k==="tag")delete n.epc;if(n.k==="reader")n.bit0=n.bit1=-1;if(i===sel)n.x+=90;else n.parent=map.get(n.parent);items.push(n)}
 sel=map.get(sel);msg('已複製 '+ids.length+' 件，複本尚未接線')
})
$('remove').onclick=()=>action(d=>{for(let c of items)if(c.parent===d.id)mount(c,0,false);items=items.filter(c=>c!==d);sel=0})
$('rot').onclick=()=>action(d=>d.ry=(d.ry+90)%360)
$('focus').onclick=()=>{if(by(sel)){pivot.copy(vec(by(sel).b));zoom=2.6;dirty=true}}
function panel(i,open=true){
 tab=i;if(open)aside.hidden=false
 buttons('.tabs').forEach((b,j)=>{b.classList.toggle('on',i===j);b.onclick=()=>panel(j);$(['prop','list','io'][j]).hidden=i!==j})
 if(i===1){
 const show=(id,level)=>items.filter(d=>d.parent===id).forEach(d=>{
 const b=document.createElement('button');b.style.paddingLeft=9+level*13+'px';b.textContent=(id?(d.follow?'↳ ':'└ '):'')+label(d);b.onclick=()=>select(d.id);b.classList.toggle('on',d.id===sel);$('list').append(b);show(d.id,level+1)
 });$('list').replaceChildren();show(0,0);return
 }
 if(i===2){ioPanel();return}
 const d=data(sel),p=$('prop')
 if(!d){p.innerHTML='從元件庫拖入零件，或在場景點選元件。';return}
 const field=(s,k,min=-5000,max=5000)=>'<label>'+s+'<input type="number" step="any" min="'+min+'" max="'+max+'" data-k="'+k+'" value="'+d[k]+'"></label>'
 const check=(s,k)=>'<label>'+s+'<input type="checkbox" data-k="'+k+'" '+(d[k]?'checked':'')+'></label>'
 function options(title,k,list){return '<label>'+title+'<select data-k="'+k+'">'+list.map(([n,s])=>'<option value="'+n+'" '+(n===d[k]?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'}
 const sub=desc(sel),pin=[[-1,'未接線'],...X.map((_,i)=>[i,pt(i,isSensor(d)?'X':'Y')])]
 let h='<h3>'+label(d)+'</h3><span id="signal" class="stat"></span>'+options('上層元件','parent',[[0,'世界座標'],...items.filter(a=>!sub.includes(a.id)).map(a=>[a.id,label(a)])])
 if(d.parent)h+=check('跟隨動作端','follow')+'<button id="align">對齊接點</button>'
 h+='<h4>'+(d.parent?'相對':'世界')+'座標　mm</h4><div class="tri">'+['x','y','z'].map(k=>field(k.toUpperCase(),k)).join('')+'</div><h4>旋轉　°</h4><div class="tri">'+['rx','ry','rz'].map((k,i)=>field(['X 俯仰','Y 方位','Z 滾轉'][i],k,-360,360)).join('')+'</div>'
 if(types[d.k][2])h+=field(['swing','flip'].includes(d.k)?'行程 °':'尺寸／行程 mm','len',1,2000)
 if(d.k==='feedUnit')h+=options('料匣', 'kind',[[4,'黑'],[2,'紅'],[7,'銀']])
 if(d.k==='tag')h+=options('標籤代碼','code',[[1,'01'],[2,'10'],[3,'11']])
 if(d.k==='reader')h+=options('代碼 bit 0','bit0',pin)+options('代碼 bit 1','bit1',pin)
 if(isSensor(d)){
 if(d.k!=='button')h+=field('感測距離 mm','range',1,2000)+'<small>本地 +Z 方向，綠色表示命中。</small>'
 h+=options('輸入','out',pin)+check('常閉','invert')
 }else if(act(d)){
 h+=options('輸出 ＋','out',pin)
 if(dual(d))h+=options('輸出 −','back',pin)
 if(!['lamp','motor','feedUnit'].includes(d.k))h+=field('速度 %','rate',1,400)
 if(dual(d)&&d.k!=='belt')h+=check('失電回位','spring')+field('初始位置 0–1','init',0,1)
 }
 h+='<div class="row"><button id="copyPart">複製組件</button><button id="delPart">拆除此件</button><button id="locate">聚焦</button></div>'
 p.innerHTML=h
 for(let el of p.querySelectorAll('[data-k]')){el.disabled=running;el.onchange=()=>{
 let k=el.dataset.k,v=el.type==='checkbox'?el.checked:+el.value
 if(el.type==='number')v=Math.min(+el.max,Math.max(+el.min,v))
 action(d=>{if(k==='parent'||k==='follow')mount(d,k==='parent'?v:d.parent,k==='follow'?v:d.follow);else d[k]=v})
 }}
 if($('align'))$('align').onclick=()=>action(d=>{
 const parent=data(d.parent)
 Object.assign(d,{x:0,y:0,z:0,rx:0,ry:0,rz:0})
 if(parent.k==='lift')d.y=({jaw:-56,vac:-76,press:-30,drill:-132})[d.k]||0
 if(parent.k==='rail'&&d.k==='lift')d.y=-30
 if(parent.k==='tray'&&d.k==='slot')d.y=110
 if(parent.k==='disk'&&d.k==='slot'){d.y=110;d.z=parent.radius===270?210:151}
 if(parent.k==='pillar')d.y=parent.len
 if(parent.k==='rack'&&isSensor(d)){d.y=parent.len+18;d.z=19}
 if(d.k==='mag'&&['rail','lift'].includes(parent.k)){d.follow=false;d.ry=180;d.z=parent.k==='rail'?6:42;d.y=parent.k==='rail'?36:0}
 })
 $('copyPart').onclick=()=>$('dup').click();$('delPart').onclick=()=>$('remove').click();$('locate').onclick=()=>$('focus').click()
}
const ray=new T.Raycaster()
function cursor(e){const r=cv.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},cam);return ray}
function at(e,h){return cursor(e).ray.intersectPlane(new T.Plane(V(0,1,0),-h),V())}
function pick(e){
 for(let {object:o} of cursor(e).intersectObject(root,true)){
 if(o.userData.beam||o.material.map)continue
 while(o&&!o.userData.part)o=o.parent
 if(o)return o.userData.part
 }
}
cv.ondragover=e=>{
 e.preventDefault()
 const t=attachment(e,dragKind)
 feedback(e,t?'吸附　'+t.tip:'')
}
cv.ondragleave=()=>$('hint').hidden=true
cv.ondrop=e=>{e.preventDefault();const k=e.dataTransfer.getData('text/plain');if(Object.hasOwn(types,k))insert(k,at(e,0)||pivot,attachment(e,k));dragKind='';$('hint').hidden=true}
cv.oncontextmenu=e=>e.preventDefault()
cv.onpointerdown=e=>{
 if(drag)return
 cv.setPointerCapture(e.pointerId)
 if(e.button===0&&aiming&&by(sel)&&isTypeSensor(data(sel).k)&&can()){aimAt(e);return}
 const h=gripAt(e)
 if(h&&e.button===0){startHandle(e,h);return}
 if(e.button===0&&e.altKey){const s=hitPiece(e);if(s){removeOne(s);sense();return}}
 let id=pick(e),a=by(id),op=e.button!==0?'pan':tool==='pick'?'orbit':tool
 if(e.button===0&&tool==='pick'&&a){
 if(a.d.k==='button'&&running){pressed.has(id)?pressed.delete(id):pressed.add(id);sense();dirty=true;return}
 if(!running&&!halt&&(a.d.k!=='table'||sel===id))op='move'
 select(id)
 }
 const p=a&&vec(a.b)
 drag={op,id,p,original:a?{...a.d}:null,first:p&&at(e,p.y),x:e.clientX,y:e.clientY,yaw,pitch,origin:pivot.clone(),snap:snapshot()}
}
cv.onpointermove=e=>{
 if(!drag){
 const h=gripAt(e),id=h?.id||''
 cv.style.cursor=aiming?'crosshair':h?'grab':tool==='pan'?'move':'default'
 if(hoverGrip!==id){hoverGrip=id;drawHandles()}
 return
 }
 const r=drag,x=e.clientX-r.x,y=e.clientY-r.y
 if(!r.changed&&Math.hypot(x,y)<3)return
 r.changed=true
 if(r.op==='handle'){applyHandle(e,r,x,y);return}
 if(r.op==='orbit'){yaw=r.yaw-x*.008;pitch=Math.max(.04,Math.min(1.568,r.pitch+y*.007))}
 if(r.op==='pan')pivot.copy(r.origin).add(V(-x,y,0).applyQuaternion(cam.quaternion).multiplyScalar(850/zoom/cv.clientHeight))
 if(r.op==='move'&&!running&&by(r.id)){
 let a=by(r.id),p=at(e,r.p.y),v=r.p.clone()
 const t=attachment(e,a.d.k,r.id)
 if(t){attachSensor(a,t);feedback(e,'吸附　'+t.tip);r.attached=true;return}
 if(r.attached){
 Object.assign(a.d,r.original)
 const d=a.d;(d.parent?by(d.parent)[d.follow?'m':'b']:root).add(a.b)
 r.attached=false;$('hint').hidden=true
 }
 if(e.shiftKey||pitch<.09)v.add(V(pitch<.09?x*850/zoom/cv.clientHeight:0,-y*850/zoom/cv.clientHeight,0))
 else if(p&&r.first)v.add(p.sub(r.first))
 for(let k of ['x','y','z'])if(Math.abs(v[k]-r.p[k])>1e-6)v[k]=snapValue(v[k])
 const pos=local(a.b.parent,v)
 for(let k of ['x','y','z'])a.d[k]=roundVal(pos[k])
 syncPart(a)
 }
 dirty=true
}
function finishDrag(cancel=false){
 const r=drag;drag=null;hoverGrip='';cv.style.cursor='';$('hint').hidden=true
 if(r?.changed&&['move','handle'].includes(r.op)){
 if(cancel)restore(r.snap)
 else{saveState(r.snap);$('lesson').value=9;panel(0)}
 }
 dirty=true
}
cv.onpointercancel=()=>finishDrag(true)
cv.onpointerup=()=>finishDrag()
$('space').onchange=()=>{dirty=true}
$('aim').onclick=()=>{if(can()){aiming=!aiming;dirty=true;if(aiming)msg('點選要瞄準的工件或機構表面，Esc 取消')}}
$('reverse').onclick=()=>action(d=>setAngles(d,by(sel).b.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(dirs[1],pi))))
$('detach').onclick=()=>action(d=>mount(d,0,false))
cv.ondblclick=()=>by(sel)?$('focus').click():home(0)
let gest;cv.addEventListener('gesturestart',e=>{e.preventDefault();gest=zoom});cv.addEventListener('gesturechange',e=>{e.preventDefault();enlarge(gest*e.scale/zoom)})
for(let k of ['pick','pan','orbit'])$(k).onclick=()=>{if(k==='pick'||k==='pan'||k==='orbit'){tool=k;for(let j of ['pick','pan','orbit'])$(j).classList.toggle('on',j===k)}}
for(let [id,i] of [['propBtn',0],['tree',1],['ioBtn',2]])$(id).onclick=()=>panel(i)
$('palette').onclick=()=>{library.hidden=!library.hidden;dirty=true}
$('spacing').onchange=()=>{grid.draw();dirty=true}
for(let k of ['rays','room','grid'])$(k).onchange=()=>{sense();dirty=true}
$('helpBtn').onclick=()=>$('help').showModal()
$('ext').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
function tagMenu(){populateReaders()
 const list=all('tag'),el=$('tagSelect')
 el.hidden=!list.length
 el.replaceChildren(new Option('移開 Tag',0),...list.map(a=>new Option('Tag '+(a.d.code||1)+' · '+a.d.id,a.d.id)))
 el.value=tagOn
}
$('tagSelect').onchange=e=>{tagOn=+e.target.value;for(const a of all('tag'))updatePose(a);sense();dirty=true}
$('feed').onclick=()=>place(+$('piece').value)
$('unload').onclick=()=>{
 let s=pieces.find(s=>s.id===sel)
 if(!s&&q===4)s=pieces.find(s=>s.obj.position.x>185)
 if(!s)s=pieces.find(s=>['slot','pad','chute'].includes(by(s.id)?.d.k))||pieces[0]
 removeOne(s);sense()
}
$('save').onclick=()=>{let a=document.createElement('a');a.download='SimLab-C'+q+'.json';a.href=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
$('open').onclick=()=>{if(can()&&!stock)$('file').click();else if(stock)msg('請先取出工件')}
$('file').onchange=async e=>{try{if(e.target.files.length){let t=await e.target.files[0].text();saveState();restore(t);home(0);hide()}}catch{msg('請選擇丙級組裝版 JSON 場景檔')}finally{e.target.value=''}}
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.target.matches('input,select,textarea'))return
 const key=e.key.toLowerCase()
 if(drag){if(key==='escape')finishDrag(true);return}
 if(aiming&&key==='escape'){aiming=false;dirty=true;return}
 const id=(e.ctrlKey||e.metaKey?{d:'dup',s:'save',o:'open',z:e.shiftKey?'redo':'undo',y:'redo'}:{delete:'remove',backspace:'remove',b:'palette',r:'rot',f:'focus',i:'ioBtn',p:'propBtn',f1:'helpBtn'})[key]
 if(id){e.preventDefault();$(id).click()}
 if(key==='g')$('grid').click()
 if(key==='escape')hide()
 if(key==='tab'){e.preventDefault();document.body.classList.toggle('clean');dirty=true}
})
function ioPanel(){
 $('io').innerHTML='<b>X　感測輸入</b><b>Y　驅動輸出</b>'
 for(let n=0;n<16;n++)for(let ch of ['X','Y']){
 const b=document.createElement('button');b.id=ch+n
 const matches=items.filter(d=>ch==='X'?isSensor(d)&&(d.out===n||d.k==='reader'&&[d.bit0,d.bit1].includes(n)):act(d)&&(d.out===n||d.back===n))
 b.textContent=pt(n,ch)+' '+(matches.map(d=>types[d.k][0]+(d.k==='reader'?d.out===n?' 感應':d.bit0===n?' B0':' B1':d.k==='feedUnit'?({2:' 紅',4:' 黑',7:' 銀'})[d.kind??4]:'')+(dual(d)?d.back===n?'−':'+':'')).join(' / ')||'—')
 if(q===6&&!edited&&profile[ch][n])b.textContent=pt(n,ch)+' '+profile[ch][n]
 b.title=matches.map(d=>label(d)).join(' / ')
 b.disabled=ch==='X'&&!matches.some(d=>d.k==='button')||ch==='Y'&&!!socket||halt
 b.onclick=()=>{
 if(ch==='Y'){if(socket||halt)return;running=true;Y[n]=!Y[n]}
 else for(let d of matches)if(d.k==='button')pressed.has(d.id)?pressed.delete(d.id):pressed.add(d.id)
 dirty=true;sense()
 }
 $('io').append(b)
 }
}
function reset(){
 aiming=false;drag=null;clearStock();tagOn=0;tagMenu();
 let s=socket;socket=null;s?.close();running=halt=false;Y=zero();pressed.clear();lastRx=0;rebuild();panel(tab,false)
}
$('reset').onclick=reset
$('play').onclick=()=>{if(!socket&&!halt){running=true;panel(2)}}
function stop(reason){
 const s=socket;socket=null;s?.close();halt=true;running=false;Y=zero();sense();dirty=true;panel(tab,false);msg(reason)
}
$('estop').onclick=()=>stop('模擬急停，按復位可重新開始')
const mapping=[]
for(let c of ['X','Y'])for(let i=0;i<16;i++){
 let tag=pt(i,c),l=document.createElement('label'),input=document.createElement('input')
 input.value='ns=3;s="SimLab"."'+tag+'"';l.append(tag,input);$('signals').append(l);mapping.push([tag,input])
}
for(const k of epcKeys){
 const l=document.createElement('label'),i=document.createElement('input')
 i.value='ns=3;s="SimLab"."'+k+'"';l.append(k,i);$('signals').append(l);mapping.push([k,i])
}
function loadPLC(cfg){$('useEPC').checked=!!cfg.nodes.EPC_Req;$('endpoint').value=cfg.endpoint;$('security').value=cfg.security||'';for(let [k,i] of mapping)i.value=cfg.nodes[k]||i.value}
window.webkit?.messageHandlers?.grade?.postMessage('load')
$('persist').onclick=()=>{
 let cfg={endpoint:$('endpoint').value.trim(),security:$('security').value.trim(),nodes:Object.fromEntries(mapping.slice(0,$('useEPC').checked?38:32).map(([k,i])=>[k,i.value.trim()]))}
 let v=Object.values(cfg.nodes)
 if(socket||!/^opc\.tcp:\/\/[^\s]+$/.test(cfg.endpoint)||new Set(v).size!==v.length||v.some(n=>!/^ns=\d+;[isgb]=.+/.test(n)))return alert('請先斷線，檢查端點與所有 NodeId')
 if(!window.webkit?.messageHandlers?.grade)return alert('請在 Mac 桌面版設定')
 window.webkit.messageHandlers.grade.postMessage(JSON.stringify(cfg))
}
$('driver').onchange=()=>{$('settings').hidden=$('driver').value==='lab';$('server').hidden=!$('settings').hidden}
$('sourceBtn').onclick=$('conn').onclick=()=>{$('connect').textContent=socket?'中斷':'連線';$('useEPC').disabled=!!socket;$('driver').disabled=!!socket;$('drive').showModal()}
$('connect').onclick=()=>{
 $('drive').close()
 if(socket)return stop('已中斷連線，請復位')
 if(halt||Y.some(Boolean))return msg('請先復位')
 if(location.origin!=='http://127.0.0.1:8765')return msg('請在 Mac 桌面版連線')
 
 openLink()
}
let last=performance.now(),frame=0,lastUI=0
function tick(){
 const now=performance.now()
 if(socket&&now-last>5000)stop('場景更新逾時')
 if(running){
 let dt=Math.min(software&&socket ? .035 : .25,(now-last)/1000)
 while(dt>0){let d=Math.min(.01,dt);step(d);dt-=d}
 sense();socket?.push()
 }
 last=now
 if(now-lastUI>80){
 $('mode').textContent=halt?'急停':running?'試動':'編輯'
 $('stage').textContent=(data(sel)?label(data(sel))+'　':'')+'料 '+pieces.length+'　X '+X.filter(Boolean).length+' / 16　 Y '+Y.filter(Boolean).length+' / 16'
 $('conn').textContent=socket?(lastRx?'OPC UA 已連線':'連線中'):'離線'
 if(drag?.op==='move'&&by(drag.id)){let p=vec(by(drag.id).b);$('stage').textContent='X '+roundVal(p.x)+'　Y '+roundVal(p.y)+'　Z '+roundVal(p.z)+' mm'}
 if($('signal')&&by(sel))$('signal').textContent=isSensor(data(sel))?(by(sel).signal?'● ON':'○ OFF'):''
 if(tab===2)for(let i=0;i<16;i++){if($('X'+i))$('X'+i).classList.toggle('on',X[i]);if($('Y'+i))$('Y'+i).classList.toggle('on',Y[i])}
 $('undo').disabled=!past.length;$('redo').disabled=!future.length
 lastUI=now
 }
 const motion=running?JSON.stringify([...nodes.values()].map(a=>a.u).concat(X,Y,pieces.map(s=>[s.id,s.offset]))):null
 if(dirty||running&&motion!==prevKey&&now-frame>(software?socket?720:170:15)){updateCamera();frame=now;prevKey=motion}
}
choose(new URLSearchParams(location.search).has('blank')?0:1);setInterval(tick,16)
