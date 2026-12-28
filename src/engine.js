const root=group(world),nodes=new Map(),zero=()=>Array(16).fill(false)
let X=zero(),Y=zero(),running=false,halt=false,stock=null,pressed=new Set(),lastRx=0
const vec=o=>o.getWorldPosition(V()),quat=o=>o.getWorldQuaternion(new T.Quaternion()),local=(o,v)=>o.worldToLocal(v.clone()),pos=(o,...p)=>o.localToWorld(V(...p)),clamp=v=>Math.max(0,Math.min(1,v))
const by=id=>nodes.get(id),data=id=>items.find(d=>d.id===id)
function updatePose(a){
 const {b,m,d}=a
 b.position.set(d.x,d.y,d.z);b.rotation.set(d.rx*rad,d.ry*rad,d.rz*rad,'YXZ')
 const v=d.len*a.u
 switch(d.k){
 case 'divert':m.position.z=v;break
 case 'discharge':m.position.y=-a.u*28;break
 case 'tag':m.position.set(tagOn===d.id?0:((d.code||1)-2)*56,tagOn===d.id?0:88,0);break
 case 'rail':m.position.x=v;break
 case 'lift':case 'weigh':m.position.y=-v;break
 case 'tray':m.position.z=v;break
 case 'swing':m.rotation.y=v*rad;break
 case 'disk':m.rotation.y=-a.u;break
 case 'flip':m.rotation.x=v*rad;break
 case 'drill':m.rotation.y=a.u;break
 case 'motor':m.rotation.x=a.u;break
 case 'jaw':a.fingers.forEach((f,i)=>f.position.z=(i?1:-1)*(47-14*a.u));break
 case 'belt':a.bars.forEach((e,i)=>e.position.x=((i*d.len/10+a.u)%d.len+d.len)%d.len-d.len/2);break
 }
}
function rebuild(){
 root.traverse(o=>{if(o.material?.map&&o.material.map!==world.environment){o.material.map.dispose();o.material.dispose();o.geometry.dispose()}if(o.geometry?.type==='TubeGeometry')o.geometry.dispose()})
 nodes.clear();root.clear()
 for(let d of items){initTag(d);let a=make(d);a.u=d.init;nodes.set(d.id,a);updatePose(a)}
 for(let {b,d} of nodes.values())(d.parent?by(d.parent)[d.follow?'m':'b']:root).add(b)
 root.updateMatrixWorld(true);for(const t of pieces.slice()){if(by(t.id))syncStock(t);else removeOne(t)}sense();dirty=true
}
const pieces=[],all=k=>[...nodes.values()].filter(a=>a.d.k===k)
let tagOn=0
function removeOne(s){
 if(!s)return
 world.remove(s.obj);pieces.splice(pieces.indexOf(s),1);stock=pieces.at(-1)||null;dirty=true
}
function clearStock(){while(pieces.length)removeOne(pieces[0])}
function vacant(a,v,except){
 return !pieces.some(s=>s!==except&&s.id===a.d.id&&s.offset.distanceTo(v)<51)
}
function place(kind,source){
 const a=by(sel),valid=n=>['slot','pad','belt','weigh'].includes(n?.d.k)
 let target=valid(a)?a:[...nodes.values()].find(n=>n.d.k===({1:'belt',2:'pad',4:'slot',5:'weigh',6:'belt'}[q]))||[...nodes.values()].find(valid)
 if(q===4&&!valid(a))target=all('slot').sort((a,b)=>vec(b.m).z-vec(a.m).z)[0]||target
 let off
 if(source){
 target=all('belt').find(n=>{
 const v=local(n.m,vec(source.m))
 if(Math.abs(v.x)<=n.d.len/2-24&&Math.abs(v.y-20)<16&&Math.abs(v.z)<22){off=V(v.x,20,0);return true}
 })
 }
 if(!target)return source?false:msg('請先安裝輸送機或置料台')
 off??=V(target.d.k==='belt'?-target.d.len/2+27:0,({pad:target.d.len,slot:0,belt:0,weigh:110})[target.d.k]+20,0)
 if(!vacant(target,off))return source?false:msg('此處已有工件，請選擇空位')
 const obj=group(world),col=[paint,blue,red,chrome,black,red,black,chrome][kind]
 if([1,2,4,5,6,7].includes(kind)){
 C(obj,0,-6,0,25,26,col)
 const rim=geometry('hollow15',()=>new T.LatheGeometry([[25,7],[25,18],[24,19],[12,19],[11,18],[11,7]].map(v=>new T.Vector2(...v)),40))
 mesh(obj,rim,0,0,0,1,1,1,col)
 C(obj,0,7,0,11,.6,ink)
 }else B(obj,0,0,0,50,38,50,col)
 stock={kind,obj};pieces.push(stock);hold(target,off)
 stock.rel=new T.Quaternion().setFromAxisAngle(V(1,0,0),kind===5||kind===6?pi:0)
 syncStock(stock);dirty=true;if(!source)sense();return true
}
function hold(a,offset,s=stock){
 s.id=a.d.id;s.offset=offset;s.rel=quat(a.m).invert().multiply(s.obj.quaternion)
}
function syncStock(s){
 if(!s){pieces.forEach(syncStock);return}
 const a=by(s.id)
 if(a){s.obj.position.copy(a.m.localToWorld(s.offset.clone()));s.obj.quaternion.copy(quat(a.m)).multiply(s.rel)}
}
function transfer(s,a){
 const r=local(a.m,s.obj.position)
 if(Math.abs(r.x)>26||Math.abs(r.y-20)>20||r.z< -4||r.z>20)return false
 const start=V(0,20,0)
 if(!vacant(a,start,s))return false
 hold(a,start,s);s.rel.identity();syncStock(s);return true
}
function processLine(dt){
 for(const a of all('feedUnit')){
 const on=!!Y[a.d.out]
 if(on&&!a.last)place(a.d.kind??4,a)
 a.last=on
 }
 for(const a of all('discharge')){
 const on=!!Y[a.d.out]
 if(on&&!a.last){
 const s=pieces.find(s=>by(s.id)?.d.k==='chute'&&vec(a.b).distanceTo(s.obj.position)<43)
 if(s)removeOne(s)
 }
 a.last=on
 }
}
function work(dt){
 processLine(dt)
 for(const s of pieces.slice())moveOne(dt,s)
}
function moveOne(dt,s){
 const host=by(s.id),type=host?.d.k
 if(type==='chute'){
 const v=s.offset
 const end=Math.min(host.d.len-26,...pieces.filter(t=>t.id===s.id&&t.offset.z>v.z).map(t=>t.offset.z-56))
 const slope=-V(0,0,1).applyQuaternion(quat(host.m)).y
 v.z=Math.min(end,v.z+dt*Math.max(0,slope)*1250);syncStock(s);return
 }
 if(type==='belt'){
 let v=s.offset,old=v.clone()
 v.x+=dt*host.velocity
 for(const a of all('divert')){
 const r=local(a.b,s.obj.position)
 if(Math.abs(r.x)<30&&Math.abs(r.y)<22&&r.z>=a.u*a.d.len-6&&r.z<a.u*a.d.len+26){
 const p=local(host.m,pos(a.b,r.x,r.y,a.u*a.d.len+26))
 v.copy(p)
 }
 }
 if(!vacant(host,v,s))v.copy(old)
 syncStock(s)
 if((Math.abs(v.z)>43||v.x>host.d.len/2-12)&&all('chute').some(a=>transfer(s,a)))return
 if(Math.abs(v.z)>70){s.id=0;s.obj.position.y=20;return}
if(Math.abs(s.offset.x)>host.d.len/2){
 const edge=host.m.localToWorld(s.offset.clone())
 let nearest=18,dest,next
 for(const a of nodes.values()){
 if(a===host||a.d.k!=='belt')continue
 const v=local(a.m,edge)
 if(Math.abs(v.z)>26||Math.abs(v.y-20)>4)continue
 const gap=Math.abs(Math.abs(v.x)-a.d.len/2)
 if(gap<nearest){nearest=gap;dest=a;next=V(Math.sign(v.x)*(a.d.len/2-1),20,v.z)}
 }
 if(dest){if(vacant(dest,next,s))hold(dest,next,s);else v.copy(old)}
 else if(Math.abs(s.offset.x)>host.d.len/2+5){removeOne(s);return}
 }}
 syncStock(s)
 const p=s.obj.position
 if(type==='jaw'||type==='vac'){
 if(host.u>.25)return
 let best=50,to,where
 for(let a of nodes.values()){
 const d=a.d,h=({pad:d.len,belt:0,weigh:110,slot:0})[d.k];if(h===undefined)continue
 const v=local(a.m,p),x=d.k==='belt'?Math.min(d.len/2,Math.max(-d.len/2,v.x)):0
 const center=V(x,h+20,0),dist=center.distanceTo(v)
 if(dist<best&&vacant(a,center,s)){best=dist;to=a;where=center}
 }
 if(to)hold(to,where,s);else{s.id=0;p.y=20}
 return
 }
 for(let a of nodes.values()){
 const k=a.d.k,r=local(a.m,p)
 if((k==='jaw'||k==='vac')&&a.u>.75&&r.length()<24&&!pieces.some(t=>t.id===a.d.id)){hold(a,r,s);break}
 if((k==='press'||k==='drill'&&Y[a.d.out])&&Math.hypot(r.x,r.z)<24&&r.y>=-(k==='drill'?22:30)&&r.y<0&&!s[k]){
 s[k]=true;C(s.obj,k==='press'?13:-13,20,10,k==='press'?7:5,1,k==='press'?red:black)
 }
 }
}
function step(dt){
 for(let a of nodes.values()){
 let d=a.d,on=!!Y[d.out],neg=!!Y[d.back],sign=Number(on)-Number(neg),t=dt*d.rate/100
 switch(d.k){
 case 'divert':case 'discharge':a.u=clamp(a.u+(on?1:-1)*t*4);break
 case 'disk':a.u+=sign*t*1.25;break
 case 'drill':case 'motor':a.u+=sign*t*19;break
 case 'belt':a.velocity=sign*d.rate*1.8;a.u+=a.velocity*dt;break
 case 'rail':case 'lift':case 'tray':case 'jaw':case 'vac':case 'swing':case 'flip':case 'weigh':{
 const velocity=({rail:148,lift:160,tray:100,swing:120,flip:160,weigh:90})[d.k]||5
 const load=d.k==='weigh'&&pieces.find(s=>s.id===d.id),end=load?([24,16,16,32,16,16,16,32][load.kind]/d.len):1
 if(!on&&!neg&&d.spring)sign=-1
 a.u=clamp(a.u+sign*velocity*t/d.len)
 if(sign>0)a.u=Math.min(end,a.u)
 break}
 }
 updatePose(a)
 }
 root.updateMatrixWorld(true);work(dt)
}
function sense(){
 X=zero()
 const targets=[]
 for(let a of nodes.values())for(let {obj,r} of a.targets)targets.push([vec(obj),r,a])
 for(let a of nodes.values()){
 const {d,b,beam,led}=a,k=d.k
 if(!isSensor(d)){if(led)led.material=mat(Y[d.out]?d.color||aqua:ink);continue}
 let yes=pressed.has(d.id)
 if(beam){
 const hit=(p,r)=>{let v=local(b,p);return v.z>=0&&v.z<=d.range+r&&Math.hypot(v.x,v.y)<=r}
 if(k==='mag'||k==='vacuum')yes=targets.some(([p,r,t])=>hit(p,r)&&(k==='mag'||t.d.k==='vac'&&pieces.some(s=>s.id===t.d.id)))
 else if(k==='reader'){
 a.tags=all('tag').filter(t=>hit(vec(t.m),9));const t=a.tags.length===1?a.tags[0]:null
 a.code=t?(t.d.code||1):0;yes=!!t
 for(const [i,pin] of [d.bit0,d.bit1].entries())if(pin>=0)X[pin]||=!!(a.code&(1<<i))
 }else yes=pieces.some(stock=>hit(stock.obj.position,23)&&(k==='eye'||k==='metal'&&[3,7].includes(stock.kind)||k==='color'&&[2,5].includes(stock.kind)||k==='roundEye'&&![0,3].includes(stock.kind)||k==='face'&&V(0,1,0).applyQuaternion(stock.obj.quaternion).y>0))
 beam.visible=$('rays').checked||d.id===sel;beam.material=mat(yes?0x00ffa6:0xff6042)
 }
 a.signal=yes!==d.invert;if(d.out>=0)X[d.out]||=a.signal
 led.material=mat(a.signal?aqua:k==='button'?red:safe)
 }
 if(halt)X[15]=false
}
