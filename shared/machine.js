const T=THREE,pi=Math.PI,world=new T.Scene(),cam=new T.PerspectiveCamera(26,1,5,9000)
function useMSAA(){
 const c=document.createElement?.('canvas')?.getContext?.('webgl2')
 const debug=c?.getExtension?.('WEBGL_debug_renderer_info')
 const cpu=debug&&/swiftshader|llvmpipe|software/i.test(c.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 c?.getExtension?.('WEBGL_lose_context')?.loseContext()
 return !cpu
}
const gpu=new T.WebGLRenderer({antialias:useMSAA(),alpha:true}),cv=gpu.domElement
$('view').prepend(cv)
gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFSoftShadowMap
world.add(new T.HemisphereLight(0xf1f6ff,0xbdcbd5,.56))
const gl=gpu.getContext?.(),debugGL=gl?.getExtension('WEBGL_debug_renderer_info')
const software=debugGL&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debugGL.UNMASKED_RENDERER_WEBGL))
if(software)gpu.shadowMap.enabled=false
studio()
const sun=new T.DirectionalLight(0xfffaf4,2.1)
sun.position.set(-350,940,495);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-580,right:580,top:580,bottom:-580,near:50,far:2200})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=1;world.add(sun)
const rim=new T.DirectionalLight(0xc3daff,1.04);rim.position.set(-4,4,-6);world.add(rim)
let frontDetail=false,pitch=.53,yaw=.66,zoom=1,dirty=true,base,animate,part3,prevKey='',partKey='',axes=[]
function angle(v){
 $('view').querySelectorAll?.('.views button').forEach((b,i)=>b.classList.toggle('active',i===v))
 focusSensor=null;pitch=v===1?.03:v===2?1.568:v===3?.04:q===4?.55:.436;yaw=v===0?({1:.53,2:.56,4:.49,5:.42,54:-.4})[q]:0;frontDetail=v===3;zoom=1;dirty=true}
function enlarge(f){zoom=Math.min(8,Math.max(.6,zoom*f));dirty=true}
let fingers=new Map()
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])}
cv.onpointerup=cv.onpointercancel=e=>fingers.delete(e.pointerId)
cv.onpointermove=e=>{
 let p=fingers.get(e.pointerId);if(!p)return
 if(fingers.size==1){yaw-=(e.clientX-p[0])*.009;pitch=Math.min(1.566,Math.max(.02,pitch+(e.clientY-p[1])*.008))}
 else{let a=[...fingers.values()].find(o=>o!==p);enlarge(Math.hypot(e.clientX-a[0],e.clientY-a[1])/Math.max(1,Math.hypot(p[0]-a[0],p[1]-a[1])))}
 fingers.set(e.pointerId,[e.clientX,e.clientY]);dirty=true
}
cv.onwheel=e=>{e.preventDefault();enlarge(Math.exp(-e.deltaY*.001))};cv.ondblclick=()=>angle(0)
new ResizeObserver(()=>dirty=true).observe($('view'))
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,36),materials={}
const Al=0xb2b9bf,steel=0x737e87,bright=0xe0e4e7,ink=0x1c262e,blue=0x1265ab,red=0xca2418,safe=0xf7ab18,aqua=0x047d54
function mat(color){return materials[color]??=surface(color)}
function put(p,m,x,y,z){p.add(m);m.position.set(x,y,z);return m}
function group(p,x=0,y=0,z=0){return put(p,new T.Group(),x,y,z)}
function mesh(p,geo,x,y,z,a,b,c,col){let m=put(p,new T.Mesh(geo,mat(col)),x,y,z);m.scale.set(a,b,c);m.castShadow=m.receiveShadow=true;return m}
function B(p,x,y,z,a,b,c,col=Al){
 let g=milled(a,b,c)
 return g===cube?mesh(p,cube,x,y,z,a,b,c,col):mesh(p,g,x,y,z,1,1,1,col)
}
function C(p,x,y,z,r,len,col=steel,axis='y'){
 let g=turned(r,len)
 let m=g===round?mesh(p,round,x,y,z,r,len,r,col):mesh(p,g,x,y,z,1,1,1,col)
 if(axis==='x')m.rotation.z=pi/2;if(axis==='z')m.rotation.x=pi/2;return m
}
function bolt(p,x,y,z){capscrew(p,x,y,z)}
function post(p,x,y,z,h,w=35){
 shadow(p,x,y+.5,z,w+41,w+37,.58)
 B(p,x,y+h/2,z,w,h,w,Al)
 for(let d of [-1,1])for(let j of [-1,1]){
 B(p,x+d*w/2,y+h/2,z+j*w*.18,1.4,h,1.8,chrome)
 B(p,x+j*w*.18,y+h/2,z+d*w/2,1.8,h,1.4,chrome)
 }
 
 for(let i of [-1,1]){
 B(p,x+i*w/2,y+h/2,z,1,h,6,black);B(p,x,y+h/2,z+i*w/2,6,h,1,black)}
 B(p,x,y+4,z,w+32,8,w+25,steel)
 for(let i of [-1,1])bolt(p,x+i*(w/2+8),y+8,z)
 B(p,x,y+h,z,w+1,4,w+1,ink)
}
function motor(p,x,y,z,axis='x'){
 let m=group(p,x,y,z);if(axis=='z')m.rotation.y=-pi/2
 B(m,0,0,0,32,52,52,steel)
 for(let v of [-19,19])for(let u of [-19,19])capscrew(m,17,v,u,'x',3)
 C(m,77,0,0,18,7,ink,'x');C(m,81,0,0,9,2,chrome,'x')
 B(m,42,23,0,27,9,22,ink)
 C(m,45,0,0,22,60,ink,'x');C(m,71,0,0,23,8,steel,'x')
 for(let i=0;i<6;i++)C(m,20+7*i,0,0,23,3,steel,'x')
}
function pipe(p,pts,color=blue,r=2.4){
 let path=new T.CatmullRomCurve3(pts.map(t=>new T.Vector3(...t)))
 let m=new T.Mesh(new T.TubeGeometry(path,32,r,7,false),mat(color));p.add(m)
}
function stage(p,x,z,w,d,y=110){
 for(let i of [-1,1])post(p,x+i*(w/2-23),0,z,y-10,24)
 B(p,x,y-5,z,w,10,d,bright)
}
function carriage(p){
 B(p,-35,286,0,38,82,62,steel);B(p,0,286,0,40,72,52,bright)
 for(let i of [-1,1]){C(p,0,269,i*17,5,104,steel);C(p,22,303,i*14,5,8,blue,'x')}
 B(p,21,279,0,3,30,24,blue)
 for(let i of [-1,1]){
 B(p,i*17,286,0,5,76,57,steel)
 for(let j of [-1,1])capscrew(p,i*14,323,j*20,'y',3)
 }
 badge(p,23,278,0,21,11,'Z 01','x')
 stripes(p,0,287,27,34,11)
 for(let h of [249,319])B(p,0,h,0,46,9,56,ink)
 pipe(p,[[23,303,14],[54,342,14],[5,366,18],[-44,309,0]])
 let lift=group(p),jaws=[]
 C(lift,0,71,0,9,114,chrome)
 B(lift,0,32,0,56,24,43,ink);B(lift,0,46,0,64,6,50,steel)
 for(let i of [-1,1])jaws.push(B(lift,i*34,4,0,8,36,27,bright))
 let action=(h,g)=>{lift.position.y=h;jaws[0].position.x=-(jaws[1].position.x=g?28:38)};action.lift=lift;return action
}
function slide(p,x,z,l){
 let m=group(p,x,101,z);m.rotation.z=-.28
 B(m,l/2,0,0,l,6,80,steel)
 for(let d of [-1,1])B(m,l/2,9,37*d,l,18,5,bright)
 B(m,l,11,0,5,20,80,ink)
 for(let d of [-1,1])for(let u of [10,l-10])capscrew(m,u,18,d*37,'y',2)
 stripes(m,l,22,0,6,70,'y')
}
function station1(p){
 // P0, P1 and P2 lie on one longitudinal lead screw.
 for(let i of [-239,239])post(p,-218,0,i,332)
 B(p,-218,290,0,54,72,512,bright)
 for(let h of [265,315])C(p,-182,h,0,6,450,steel,'z')
 C(p,-180,288,0,9,440,ink,'z')
 spiral(p,-180,288,0,9,420,54,1.65,chrome,'z')
 let drive=group(p,-218,292,-267);drive.rotation.y=pi;motor(drive,0,0,0,'z')
 for(let h of [248,331])B(p,-213,h,0,70,7,506,steel)
 for(let j of [-150,0,150])B(p,-181,327,j,12,12,28,ink)
 
 let cart=group(p,-110,0,-150),act=carriage(cart)
 B(cart,-60,288,0,52,79,68,blue)
 for(let i of [-76,207])post(p,i,0,-150,82,30)
 B(p,67,89,-150,420,38,104,0x127657)
 for(let i of [-1,1]){
 B(p,67,85,-150+57*i,435,33,9,Al)
 for(let j of [-133,266])C(p,j,85,-150+62*i,8,5,ink,'z')}
 motor(p,248,81,-99,'z')
 outlets(cart,23,288,0);outlets(act.lift,26,32,0,2);sensors1(p,cart,act);let marks=group(p)
 for(let j=0;j<10;j++)B(marks,-140+42*j,109,-150,1,1,102,0x338467)
 stage(p,-110,0,90,86,108);slide(p,-62,0,247)
 stage(p,-110,150,94,90,108);B(p,-110,109,150,62,3,62,ink)
 pipe(p,[[-266,14,-150],[-292,40,-50],[-285,16,230],[-217,32,237]],ink,4)
 return ({a,b,h,g,carry})=>{
 let z=cart.position.z=-150+-150*h
 let u=Math.max(210-320*b,stock?.userData.stop??-110)
 act(204-76*a,g)
 marks.position.x=41-(b*320)%42
 part3.position.set(carry?-110:u,carry?204-76*a:128,carry?z:-150)
 }
}
function station2(p){
 const arm=group(p,-135,0,0),mast=group(arm)
 post(p,-135,0,0,153,62);C(p,-135,166,0,48,30,ink)
 C(mast,0,220,0,29,116,Al);C(mast,0,272,0,38,25,blue)
 B(mast,0,282,76,45,25,161,bright);B(mast,0,295,76,31,5,135,ink)
 for(let j=0;j<4;j++)C(mast,0,201+j*4,150,17-j,2.5,black)
 C(mast,0,241,150,16,16,blue)
 for(let d of [-1,1]){
 B(mast,22*d,282,79,3,7,153,steel)
 for(let z of [18,146])capscrew(mast,d*16,295,z,'y',3)
 }
 C(mast,0,238,150,12,75,chrome);C(mast,0,199,150,20,9,ink)
 pipe(mast,[[0,246,150],[25,331,131],[16,333,4],[2,281,0]])
 for(let z of [-150,150]){stage(p,-135,z,95,90,110);C(p,-135,111,z,33,3,steel)}
 slide(p,-85,-150,264)
 post(p,203,0,150,236,52)
 let rotor=group(p,0,130,150)
 C(rotor,135,0,0,26,121,steel,'x');motor(rotor,187,0,0)
 B(rotor,71,0,0,53,46,94,blue)
 let fingers=[]
 for(let i of [-1,1]){let f=group(rotor,0,0,i*44);B(f,-40,0,0,216,14,10,Al);B(f,-135,0,0,37,25,9,ink);fingers.push(f)}
 let slideHead=group(p);for(let i of [-1,1])C(p,165,166,150+31*i,6,214,bright)
 B(slideHead,196,131,150,80,62,76,Al)
 for(let j of [-1,1])for(let d of [-1,1])capscrew(slideHead,236,131+j*21,150+d*27,'x')
 badge(slideHead,237,130,150,45,16,'A  /  LIFT','x')
 pipe(p,[[201,26,129],[251,70,47],[45,14,0],[-112,44,0]],blue,4)
 outlets(p,209,187,151);outlets(p,-99,165,0,2);outlets(rotor,91,0,12,2);outlets(p,-218,66,4);sensors2(p,arm,rotor,slideHead,fingers,mast)
 return ({a,b,down,flip,g,carry})=>{
 mast.position.y=-45;arm.rotation.y=-(1-b)*pi;slideHead.position.y=76*a
 rotor.position.y=130+76*a
 rotor.rotation.x=flip*pi
 fingers[0].position.z=-(fingers[1].position.z=g?29:45)
 part3.position.set(-135+(carry?150*Math.sin(arm.rotation.y):0),carry?130:g?rotor.position.y:130,carry?150*Math.cos(arm.rotation.y):150)
 part3.rotation.x=(down?pi:0)+(g&&!carry&&flip>0&&flip<1?(flip-(s.reverse?1:0))*pi:0)
 }
}
function station4(p){
 C(p,0,45,0,73,90,steel);motor(p,45,42,46)
 let disk=group(p,0,96,0)
 C(disk,0,0,0,202,16,steel);C(disk,0,9,0,203,6,Al);C(disk,0,17,0,49,10,steel)
 C(disk,0,25,0,31,9,chrome);C(disk,0,30,0,18,3,ink)
 for(let k=0;k<8;k++){
 let a=k*pi/4
 capscrew(disk,39*Math.cos(a),22,39*Math.sin(a))
 capscrew(disk,185*Math.cos(a+.17),12,185*Math.sin(a+.17))
 }
 for(let r of [65,96,196]){const line=put(disk,new T.Mesh(new T.TorusGeometry(r,.6,5,128),mat(steel)),0,12,0);line.rotation.x=pi/2}
 for(let i=0;i<4;i++){
 let slot=group(disk);slot.rotation.y=-pi*i/2
 B(slot,0,13,151,63,3,63,ink);bolt(slot,0,22,29)
 for(let d of [-1,1])B(slot,d*29,18,151,5,10,62,steel)
 }
 post(p,-259,0,0,308,49);B(p,-202,305,0,154,25,62,Al)
 C(p,-151,256,0,26,95,bright);C(p,-151,220,0,27,15,blue)
 let press=group(p,-151,0,0)
 C(press,0,224,0,10,90,steel);B(press,0,187,0,43,16,42,ink)
 post(p,0,0,-247,337,46);B(p,0,323,-197,61,29,130,steel)
 let drill=group(p,0,0,-151)
 C(drill,0,287,0,27,96,steel);C(drill,0,326,0,28,15,ink);C(drill,0,342,0,9,18,Al);C(drill,0,242,0,27,23,blue)
 C(drill,0,220,0,16,29,steel);C(drill,0,185,0,5,44,ink)
 spindle(drill)
 B(drill,14,219,0,6,17,7,safe)
 pipe(p,[[0,355,-151],[51,379,-151],[55,294,-225],[10,245,-254]],ink)
 pipe(p,[[227,138,-151],[272,187,-151],[285,75,-169],[313,11,-34],[305,76,110]],blue,3)
 post(p,230,0,-151,130);C(p,186,130,-151,23,116,Al,'x')
 let clamp=group(p,0,130,-151);C(clamp,109,0,0,8,98,steel,'x');B(clamp,61,0,0,10,31,47,blue)
 pipe(p,[[-151,285,24],[-232,362,47],[-284,289,30],[-274,17,50]])
 outlets(p,-126,260,0);outlets(p,19,304,-200);outlets(p,183,146,-152,0);let feed=sensors4(p,disk,press,drill,clamp)
 return ({a,b,c,h})=>{
 disk.rotation.y=-pi*h/2;press.position.y=-30*a;feed.position.y=drill.position.y=-47*b
 if(coils[7]&&!s.stop)drill.rotation.y=phase*18
 clamp.position.x=-32*c
 part3.position.set(151*Math.sin(disk.rotation.y),130,151*Math.cos(disk.rotation.y));part3.rotation.y=disk.rotation.y
 }
}
function station5(p){
 for(let i of [-266,247])post(p,i,0,-111,325)
 B(p,-10,291,-111,542,63,51,bright)
 for(let i of [269,310])C(p,-10,i,-77,6,510,steel,'x')
 C(p,-12,291,-80,11,490,blue,'x')
 let m=group(p,-161,0,0),act=carriage(m)
 B(m,0,293,-47,76,77,56,steel)
 stage(p,-161,0,126,128,55)
 let plate=group(p,-161,0,0)
 B(plate,0,104,0,97,12,96,Al);C(plate,0,65,0,13,74,blue)
 for(let d of [-1,1]){C(p,-161+51*d,84,0,5,86,steel);}
 B(p,105,70,0,118,69,489,ink)
 for(let i of [-1,1]){B(p,105+63*i,74,0,11,54,496,Al);for(let j=-230;j<240;j+=18)C(p,105+70*i,78,j,6,4,steel,'x')}
 motor(p,183,71,218)
 let tray=group(p,105,110,0)
 pipe(p,[[236,306,-110],[205,386,-72],[122,376,-61],[100,320,-85]],blue,4)
 C(p,105,73,239,26,124,steel,'x')
 C(p,105,73,-239,26,124,steel,'x')
 for(let i=0;i<4;i++){
 B(tray,0,-3,-75*i,110,7,73,bright);B(tray,0,1,-75*i,58,2,56,steel)
 B(tray,0,5,-75*i-34,109,9,5,ink)
 for(let u of [-45,45])capscrew(tray,u,1,-75*i+22,'y',3)
 badge(tray,-42,1,-75*i,20,19,'0'+i,'y')
 }
 outlets(p,-150,53,0);outlets(p,168,291,-80);outlets(m,23,284,0);outlets(act.lift,24,32,0,2);let pin=sensors5(p,plate,m,act,tray);gearbox(p)
 return ({a,b,c,g,h,k,carry})=>{
 pin.position.y=-a*38;plate.position.y=-(s.travel||0)
 tray.position.z=h*75;m.position.x=105-b*266;act(204-74*c,g)
 part3.position.set(carry?m.position.x:-161,carry?204-74*c:130+plate.position.y,0)
 }
}
function dispose(p){
 p.traverse(m=>{if(m.userData.decal){m.material.map.dispose();m.material.dispose()}if(m.isInstancedMesh)m.dispose();if(m.geometry&&!m.geometry.userData.cached&&m.geometry!==cube&&m.geometry!==round)m.geometry.dispose()})
 p.removeFromParent()
}
function hardware(p){
 // Front console, training sockets and air filter/regulator
 let face=group(p,0,-83,276)
 controlSkin(face)
 for(let d of [-1,1])for(let t of [-1,1])C(face,d*335,t*34,2,4,4,ink,'z')
 for(let i=0;i<(q===1?8:4);i++){
 
 let u=-282+i*41
 if(i!==2||q===4)C(face,u,18,10,16,9,ink,'z')
 if(i<2){C(face,u,18,14,14,14,steel,'z');let knob=B(face,u,18,24,8,27,14,ink);panelTargets['X'+(i+11)]=knob;if(i)panelTargets.X13=knob;setAction(knob,()=>modeClick(i));axes.push(()=>knob.rotation.z=i?($('mode').selectedIndex==2?.7:$('mode').selectedIndex==1?-.7:0):x[11]?-.65:.65)}
 else if(i!==2||q===4){let btn=C(face,u,18,16,12,10,[0,0,red,aqua,aqua,aqua,aqua,aqua][i],'z')
 let idx=i==2?10:i==3?14:i+3;panelTargets['X'+idx]=btn;setAction(btn,()=>{if(!physical){if(idx===14)$('start').click();else held[idx]=performance.now()+500}});axes.push(()=>btn.position.z=raw[idx]?13:17)}
 if(i>2)continue;C(face,u,-20,10,12,8,ink,'z')
 let lamp=C(face,u,-20,15,10,7,[red,safe,aqua,safe,safe,safe][i],'z')
 panelTargets['Y'+(13+i)]=lamp;axes.push(()=>lamp.material=mat(coils[13+i]&&!s.stop?[0xff4433,0xffbe28,0x39ed7b][i]:[0x922628,0xa97813,0x006b55,0xb08824,0xb08824,0xb08824][i]))
 }
 C(face,60,0,7,30,12,safe,'z');C(face,60,0,20,14,24,ink,'z')
 let em=C(face,60,0,35,23,15,red,'z');panelTargets.X15=em;setAction(em,()=>$('stop').click());axes.push(()=>em.position.z=s.stop?22:35)
 for(let i=0;i<16;i++)for(let j of [-1,1]){
 let u=119+i*13
 C(face,u,15*j,5,6,9,j==1?0x009a65:safe,'z');C(face,u,15*j,10,3,2,ink,'z')
 }
 let air=group(p,298,0,106)
 post(air,0,0,0,126,22)
 B(air,0,113,28,56,43,38,steel)
 C(air,0,151,28,19,38,ink);C(air,0,65,28,16,58,Al)
 for(let j=0;j<4;j++)C(air,0,139+j*7,28,20,3,steel)
 C(air,0,113,55,25,20,ink,'z');C(air,0,113,66,21,3,bright,'z')
 for(let j=-5;j<=5;j++){
 let v=j*.44;B(air,16*Math.sin(v),113+16*Math.cos(v),68,1.6,4,1,ink).rotation.z=-v
 }
 let needle=B(air,4,118,69,2,17,2,red);axes.push(()=>needle.rotation.z=2.2-4.4*airBar/8)
 pipe(p,[[273,117,133],[237,58,150],[215,10,254],[-28,11,254],[-175,42,247]],blue,3)
}

function assembly(){
 if(base)dispose(base);probes=[];focusSensor=null;stock=null
 tubeEnds=[];routes=[];panelTargets={};panelActions=[];axes=[];partKey='';base=group(world)
 chassis(base)
 // Valve bank and pneumatic supply.
 for(let i=0;i<({1:2,2:4,4:3,5:4})[q];i++){
 let u=-314+i*34
 B(base,u,17,241,32,32,49,Al);B(base,u,35,241,28,10,43,ink)
 C(base,u,42,247,6,9,blue);C(base,u,40,229,4,5,safe)
 pipe(base,[[u,42,247],[u,64,228],[-309,30+i*6,192],[-322,20,88-i*25]],i%2?ink:blue)
 }
 let stack=group(base,311,0,-230)
 C(stack,0,83,0,7,166,chrome);C(stack,0,266,0,22,7,ink);C(stack,0,10,0,27,19,ink)
 for(let j=0;j<3;j++){
 let bulb=C(stack,0,245-j*31,0,21,27,[red,safe,aqua][j])
 C(stack,0,260-j*31,0,22,5,ink)
 for(let k=0;k<4;k++)C(stack,0,235-j*31+6*k,0,21.35,1,steel)
 axes.push(()=>bulb.material=mat(coils[13+j]&&!s.stop?[0xff4633,0xffe222,0x19ff9d][j]:[0x902221,0xad6810,0x006947][j]))
 }
 hardware(base);cabinet(base);stockRack(base);equipment(base)
 animate=({1:station1,2:station2,4:station4,5:station5})[q](base)
 railDetails(base);platformAO(base);prepareRoutes();part3=group(base);dirty=true
}
let nextFrame=0,frameFence=null,lowResolution=false
function render(){
 // Leave the PLC scan free to run while the GPU finishes the previous frame.
 if(frameFence){
  if(gl.clientWaitSync(frameFence,0,0)===gl.TIMEOUT_EXPIRED)return
  gl.deleteSync(frameFence);frameFence=null
 }
 const reduced=!!(software&&ws)
 if(reduced!==lowResolution){lowResolution=reduced;dirty=true}
 if(reduced&&!dirty&&performance.now()<nextFrame)return
 let key=JSON.stringify([s,x,y,coils,banks.map(b=>b.p.map(v=>v>.85)),q,q==4&&coils[7]?phase:0])
 if(!dirty&&prevKey==key)return
 if(reduced)nextFrame=performance.now()+350
 prevKey=key
 if(dirty||focusSensor){
 let w=$('view').clientWidth,h=$('view').clientHeight
 let ratio=software?(reduced?.65:1.25):Math.min(2,Math.max(1.4,devicePixelRatio))
 if(gpu.getPixelRatio?.()!==ratio)gpu.setPixelRatio(ratio)
 if(cv.width!==Math.floor(w*ratio)||cv.height!==Math.floor(h*ratio))gpu.setSize(w,h,false)
 cam.aspect=w/h;cam.updateProjectionMatrix()
 let r=(frontDetail&&!focusSensor?Math.max(940,1800/cam.aspect):Math.max(pitch>1.45?1680:2110,2390/cam.aspect))/zoom
 let center=focusSensor?focusSensor.body.getWorldPosition(V()):frontDetail?V(0,-86,258):V(0,37,0)
 cam.position.set(r*Math.cos(pitch)*Math.sin(yaw),r*Math.sin(pitch),r*Math.cos(pitch)*Math.cos(yaw))
 cam.position.add(center);cam.lookAt(center);dirty=false
 }
 axes.forEach(f=>f());highlight();drawHarness();gpu.render(world,cam)
 if(gl?.fenceSync){frameFence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush()}
}
function syncGeometry(){
 let id=[q,s.k??s.out?.k,s.stamp,s.hole].join('/')
 if(id!=partKey){
 dispose(part3);part3=group(base);partKey=id
 let k=s.k??s.out?.k??null
 createStock(k)
 }
 animate(s);if(s.out){part3.rotation.set(0,0,0);let t=s.out.time**1.6
 if(q===1){part3.position.set(s.out.k?-110:-110+253*t,s.out.k?129:128-70*t,s.out.k?150:0);if(!s.out.k)part3.rotation.z=-.28*t}
 if(q===2){part3.position.set(-135+235*t,130-69*t,-150);part3.rotation.z=-.28*t}
 if(q==5)part3.position.set(105,131,(s.h-s.out.slot)*75)}
}
