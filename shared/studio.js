const glyph={
 new:'M5 3h9l5 5v13H5z M14 3v6h5 M12 11v7m-3-3.5h6',
 folder:'M3 19V5h7l2 3h9v3M3 19h16l3-8H6z',
 save:'M4 3h13l4 4v14H4z M8 3v6h8V3 M8 21v-8h9v8',
 undo:'M9 5 3 11l6 6 M3 11h11q7 0 7 8',
 redo:'M15 5l6 6-6 6M21 11H10q-7 0-7 8',
 edit:'m4 16 13-13 4 4L8 20l-5 1zM14 6l4 4',
 play:'M6 3v18l15-9z',pause:'M6 4h4v16H6z M15 4h4v16h-4z',step:'M4 5v14l11-7zM19 4v16',
 reset:'M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6',
 plug:'M9 7v-5m6 5V2M5 7h14M7 7v5a5 5 0 0 0 10 0V7M12 17v5',
 pointer:'M4 2l16 10-8 1 5 7-3 2-5-8-5 6z',
 orbit:'M7 9a6 10 30 1 1 10 6M3 9c12-7 28 7 14 8-6 1-17-3-14-8z M9 11l3 1',
 pan:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 rotate:'M21 10a9 9 0 1 0-3 9M21 4v6h-6 M8 9h7v7H8z',
 frame:'M3 8V3h5 M16 3h5v5 M21 16v5h-5M8 21H3v-5 M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
 parts:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 sliders:'M3 5h6m4 0h8M9 3h4v4H9zM3 12h11m4 0h3M14 10h4v4h-4zM3 19h3m4 0h11M6 17h4v4H6z',
 io:'M2 7h12l-3-3m3 3-3 3M22 17H10l3 3m-3-3 3-3M18 5h4v4h-4zM2 15h4v4H2z',
 box:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
 log:'M4 4h16v16H4zM8 8h8m-8 4h8m-8 4h5',
 hide:'M2 4h20v16H2z M16 4v16 M6 12h6l-3-3m3 3-3 3',
 help:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0 M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2',
 expand:'M3 9V3h6M15 3h6v6M21 15v6h-6M3 15v6h6'}
document.querySelectorAll('[data-icon]').forEach(el=>{
 el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyph[el.dataset.icon]+'"/></svg>')
 if(el.title)el.setAttribute('aria-label',el.title)
})
const library10=document.querySelector('.library'),inspector10=document.querySelector('aside')
const fire=id=>$(id).click()
function closeMenus(){document.querySelectorAll('#menus .open').forEach(m=>m.classList.remove('open'))}
document.querySelectorAll('#menus>div>button').forEach(el=>{
 el.onclick=()=>{let active=el.parentElement.classList.contains('open');closeMenus();if(!active)el.parentElement.classList.add('open')}
 el.onmouseenter=()=>{if(document.querySelector('#menus .open')){closeMenus();el.parentElement.classList.add('open')}}
})
document.addEventListener('click',e=>{if(!e.target.closest('#menus>div>button, #options'))closeMenus()})
function toggleLib(){
 document.body.classList.remove('clean');library10.hidden=!library10.hidden
 if(innerWidth<840&&!library10.hidden)hidePanel()
 dirty=true
}
function hidePanel(){inspector10.hidden=true;dirty=true}
function panel(i){
 document.body.classList.remove('clean')
 if(innerWidth<840)library10.hidden=true
 if(!inspector10.hidden&&tab===i)hidePanel();else show(i)
}
function full(){
 if(document.fullscreenElement)document.exitFullscreen()
 else document.documentElement.requestFullscreen().catch(()=>notice('此視窗不支援全螢幕，請使用 Tab 專注模式。'))
}
function activate10(tool){
 tool10=tool
 for(const k of ['pick','orbit','pan'])$(k+'Btn').classList.toggle('on',k===tool)
 $('view').className=tool==='pick'?'':tool
}
for(const key of ['pick','orbit','pan'])$(key+'Btn').onclick=()=>activate10(key)
$('search').oninput=()=>{
 for(let el of $('parts').children)el.hidden=!el.textContent.toLowerCase().includes($('search').value.toLowerCase().trim())
}
$('room').onchange=()=>dirty=true
$('mode').onclick=()=>fire('edit')
$('quickClear').onclick=()=>fire('clear')

$('conn').onclick=()=>drivers()
function explain(){
 $('explain').textContent={
 hand:'在 I/O 面板切換 OUT01–16，觀察輸入回授。',
 skills:'在本機開啟 OPC UA 伺服器。\nopc.tcp://127.0.0.1:4841/SimLab/\n外部用戶端可讀取 IN，寫入 OUT。',
 skillsplc:'從本機 skills.json 讀取 PLC 端點與 37 個 NodeId。\n模擬器寫入 IN，從 PLC 讀取 OUT。'
 }[mode()]+(['skills','skillsplc'].includes(mode())&&location.origin!=='http://127.0.0.1:8765'?'\n請在教室電腦使用 SimLab Studio 連線。':'')
 $('connectNow').textContent=socket?'中斷連線':mode()==='auto'||mode()==='hand'?'完成':'連線'
}
function drivers(){explain();$('drive').showModal()}
$('driver').addEventListener('change',explain)
$('connectNow').onclick=()=>{$('drive').close();if(!['hand','auto'].includes(mode()))$('link').click()}
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.target.matches('input,select,textarea'))return
 if(e.key==='Escape'){
 closeMenus()
 if(document.body.classList.contains('clean'))document.body.classList.remove('clean')
 else hidePanel()
 return
 }
 if(e.repeat)return
 if(e.ctrlKey||e.metaKey){
 const id={s:'saveFile',n:'blank',o:'openFile'}[e.key.toLowerCase()]
 if(id){e.preventDefault();fire(id)}
 return
 }
 if(e.altKey)return
 const id={Tab:'focus',p:'propBtn',b:'libBtn',i:'ioBtn',j:'jobBtn',v:'pickBtn',h:'panBtn',c:'orbitBtn',F1:'help'}[e.key]
 if(id){e.preventDefault();if(id==='help')$('help').showModal();else fire(id)}
})
let prevView10=''
function status10(){
 const set=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val}
 set('mode',line.fault?'急停':paused?'暫停':line.running||manual||socket?'運行':'編輯')
 set('sourceName',$('driver').selectedOptions[0].textContent)
 set('ztext',Math.round(zoom*100)+'%')
 $('quickClear').hidden=!line.slots.some(Boolean)

 $('libBtn').classList.toggle('on',!library10.hidden)
 for(const [i,id] of ['propBtn','jobBtn','ioBtn'].entries())$(id).classList.toggle('on',!inspector10.hidden&&tab===i)
 const u=units()[hostId(chosen)]
 set('coord10',item(chosen).on&& !inspector10.hidden?'X '+u.x+'   Z '+u.z+' mm':Math.floor(elapsed/60).toString().padStart(2,'0')+':'+Math.floor(elapsed%60).toString().padStart(2,'0'))
 if(prevView10!==yaw+' '+pitch){
 prevView10=yaw+' '+pitch
 const axes=[['X','#d65a50',Math.cos(yaw),Math.sin(yaw)*Math.sin(pitch)],['Z','#3274d2',-Math.sin(yaw),Math.cos(yaw)*Math.sin(pitch)],['Y','#178363',0,-Math.cos(pitch)]]
 $('axes').firstElementChild.innerHTML=axes.map(([t,c,x,y])=>'<g transform="translate('+x*29+','+y*29+')"><path d="M0 0L'+(-x*29)+' '+(-y*29)+'" stroke="'+c+'" stroke-width="2"/><circle r="8" fill="'+c+'"/><text y="3.5" text-anchor="middle" font-weight="bold" font-size="10" fill="white">'+t+'</text></g>').join('')+'<circle r="3.5" fill="white"/>'
 }
}
if(new URLSearchParams(location.search).get('scene')==='blank')scene9(true)
if(innerWidth<=840)library10.hidden=true
hidePanel();status10();setInterval(status10,130)

if(/Mac/.test(navigator.platform)){
 document.querySelectorAll('kbd').forEach(el=>el.textContent=el.textContent.replace('Ctrl Y','⇧⌘Z').replace('Ctrl ','⌘'))
 let initialZoom
 cv.addEventListener('gesturestart',e=>{e.preventDefault();initialZoom=zoom})
 cv.addEventListener('gesturechange',e=>{e.preventDefault();if(initialZoom&&e.scale>0)enlarge(initialZoom*e.scale/zoom)})
}