const epcKeys=['EPC_Done','EPC_Error','EPC_Rx','EPC_Req','EPC_Write','EPC_Tx']
const validEPC=v=>typeof v==='string'&&/^(?:[0-9a-fA-F]{4}){1,31}$/.test(v)
function initTag(d){
 if(d.k==='tag'&&!d.epc)d.epc='300833B2DDD90140'+d.id.toString(16).toUpperCase().padStart(8,'0')
}
let ack=[false,false,''],armed=false
function readerTag(id){
 const a=by(id)
 return a?.tags?.length===1?a.tags[0].d:null
}
function transact(reader,write,tx){
 sense()
 const d=readerTag(reader)
 if(!d)return [true,true,'']
 if(write){
  if(!validEPC(tx))return [true,true,'']
  d.epc=tx.toUpperCase();edited=true;dirty=true
 }
 return [true,false,d.epc]
}
function requestEPC(req,write,tx,id){
 if(!req){armed=true;ack=[false,false,'']}
 else if(!ack[0]){
  ack=armed?transact(id,write,tx):[true,true,'']
  armed=false
 }
 return ack
}
function populateReaders(){
 const el=$('readerId'),prev=el.value
 el.replaceChildren(...all('reader').map(a=>new Option('RFID · '+a.d.id,a.d.id)))
 if(by(+prev)?.d.k==='reader')el.value=prev
 $('epcBtn').hidden=!el.options.length
}
$('epcBtn').onclick=()=>{
 $('epcText').value='';$('epcInfo').textContent=''
 $('readerId').disabled=$('epcSet').disabled=!!socket
 $('epcPanel').showModal()
}
$('epcGet').onclick=$('epcSet').onclick=e=>{
 const wr=e.currentTarget.id==='epcSet'
 if(wr&&socket)return
 const id=+$('readerId').value
 const [,err,v]=transact(id,wr,$('epcText').value.trim())
 $('epcInfo').textContent=err?(readerTag(id)?'格式錯誤，請輸入 1–31 個十六進位字，每字 4 碼':'讀取區需有且只有一張標籤'):(wr?'已寫入並讀回':'已讀取')+' · '+v.length*4+' bits'
 if(!err)$('epcText').value=v
}
function scanWorker(){
 let ws,frame,arrival=0,rx=0,last='',began=0
 const fail=m=>{postMessage({error:m});ws?.close();self.close()}
 self.onmessage=e=>{
  frame=e.data.frame;arrival=Date.now()
  if(ws)return
  began=arrival
  ws=new WebSocket(e.data.url)
  ws.onmessage=ev=>{
   rx=Date.now()
   const a=JSON.parse(ev.data)
   if(a.error)return fail(a.error)
   if(last!==ev.data){last=ev.data;postMessage({data:a,at:rx})}
   setTimeout(()=>{if(ws.readyState===1&&Date.now()-arrival<5000)ws.send(JSON.stringify(frame))},20)
  }
  ws.onclose=()=>fail('OPC UA 通訊中斷')
  setInterval(()=>{
   const now=Date.now()
   if(now-arrival>5000||now-(rx||began)>(rx?6000:16000))fail('通訊逾時，請確認 PLC 與模擬器')
  },250)
 }
}
function openLink(){
 const url=URL.createObjectURL(new Blob(['('+scanWorker.toString()+')()'],{type:'text/javascript'}))
 const w=new Worker(url);URL.revokeObjectURL(url)
 const ext=$('useEPC').checked,id=+$('readerId').value
 ack=[false,false,''];armed=false
 const link=socket={readyState:0,close(){w.terminate();link.readyState=3},push(){
  w.postMessage({frame:ext?X.concat(ack):X,url:'ws://'+location.host+'/'+$('driver').value+(ext?'?epc=1':'')})
 }}
 running=true;dirty=true;panel(2)
 w.onerror=()=>{if(socket===link)stop('通訊執行緒錯誤')}
 w.onmessage=e=>{
  if(socket!==link)return
  const {error,data:a,at}=e.data
  if(error||Date.now()-at>5000)return stop(error||'資料過期')
  if(a!=='ready'){
   if(!Array.isArray(a)||a.length!==(ext?19:16)||a.some((b,i)=>typeof b!==(i===18?'string':'boolean')))return stop('資料格式錯誤')
   Y=a.slice(0,16);processLine(0);sense()
   if(ext)requestEPC(...a.slice(16),id)
  }
  lastRx=performance.now();link.readyState=1;link.push()
 }
 link.push()
}
