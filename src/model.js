let q=1,focusSensor=null,socket=null
const rad=pi/180,V=(...a)=>new T.Vector3(...a)
const types={
feedUnit:['供料匣',0],divert:['分料氣缸',0,110],discharge:['出貨閘門',0],chute:['滑料斜坡',2,254],reader:['RFID 讀頭',1],tag:['RFID 標籤',2],
belt:['皮帶輸送機',0,380],rail:['水平滑軌',0,300],lift:['直線氣缸',0,76],jaw:['平行夾爪',0],vac:['真空吸盤',0],swing:['迴轉缸',0,180],flip:['翻轉軸',0,180],disk:['分度轉盤',0],press:['蓋印頭',0],drill:['鑽削主軸',0],tray:['整列滑台',0,225],weigh:['判重頂料缸',0,36],motor:['減速馬達',0],lamp:['指示燈',0],
mag:['磁簧開關',1],eye:['光電開關',1],metal:['電感近接',1],roundEye:['圓料判別',1],color:['紅色辨識',1],face:['姿勢辨識',1],vacuum:['真空開關',1],button:['操作按鈕',1],
table:['鋁槽工作台',2],pillar:['鋁擠型立柱',2,300],bar:['連接橫樑',2,160],pad:['置料台',2,110],slot:['定位料座',2],flag:['磁性標靶',2],bracket:['安裝角架',2],rack:['感測器支架',2,120]}
const isSensor=d=>types[d.k][1]===1,act=d=>types[d.k][1]===0,dual=d=>['rail','jaw','vac','flip','tray','lift','belt','swing'].includes(d.k)
const label=d=>types[d.k][0]+' · '+d.id,pt=(n,o)=>o+(n<0?'—':n.toString(8))
function make(d){
 const b=new T.Group(),m=group(b),k=d.k,L=d.len
 const a={b,m,d,u:0,targets:[],roll:0}
 b.userData.part=d.id
 function mark(x,y,z,parent=m,r=4){
 const obj=group(parent,x,y,z);B(obj,0,0,0,r*2,r*2,6,safe);a.targets.push({obj,r})
 }
 const screw=(p,x,y,z)=>capscrew(p,x,y,z,'y',3)
 if(k==='table'){let body=group(b);chassis(body);if(d.wide)body.scale.set(1000/718,1,800/556);const [dx,dz]=d.wide?[443,335]:[315,215];for(let x of [-dx,dx])for(let z of [-dz,dz])C(b,x,-211,z,23,48,ink)}
 if(k==='pillar')post(b,0,0,0,L,36)
 if(k==='bar'){B(b,L/2,0,0,L,34,38,Al);for(let i of [-1,1]){B(b,L/2,0,19*i,L,6,1,black);B(b,L/2,17*i,0,L,1,6,ink)}}
 if(k==='rack'){C(b,0,L/2,0,5,L,chrome);B(b,0,5,0,34,10,24,ink);B(b,0,L,0,16,17,16,Al);screw(b,10,10,0)}
 if(k==='bracket'){B(b,0,3,0,55,6,32,steel);B(b,-24,25,0,7,48,32,Al);screw(b,12,6,0)}
 if(k==='pad'){stage(b,0,0,100,98,L);B(b,0,L,0,64,2,64,ink)}
 if(k==='slot'){B(b,0,-4,0,74,8,70,steel);for(let i of [-1,1]){B(b,32*i,4,0,6,10,66,Al);screw(b,32*i,9,22)}}
 if(k==='flag')mark(0,0,0)
 if(k==='motor')motor(m,0,0,0)
 if(k==='belt'){
 B(b,0,-18,0,L,35,95,0x146655);a.bars=[]
 for(let i of [-1,1]){
 B(b,0,-22,55*i,L+20,38,10,Al);B(b,0,-16,60*i,L,5,1,ink)
 C(b,i*(L/2-12),-17,0,17,112,steel,'z')
 for(let j of [-1,1]){C(b,i*(L/2-12),-17,j*61,9,4,ink,'z');capscrew(b,i*(L/2-12),-17,j*64,'z',4)}
 }
 for(let i=0;i<10;i++)a.bars.push(B(b,0,.3,0,1,1,94,0x41896d))
 }
 if(k==='rail'){
 B(b,L/2,0,-62,L+90,64,50,bright)
 for(let v of [-24,24])C(b,L/2,v,-31,6,L+60,chrome,'x')
 C(b,L/2,0,-30,9,L+80,ink,'x');spiral(b,L/2,0,-30,9,L+65,46,1.35,chrome).rotation.z=pi/2
 for(let x of [-37,L+37]){B(b,x,0,-46,15,72,86,steel);for(let y of [-21,21])capscrew(b,x,y,-2,'z')}
 B(m,0,0,-14,66,76,29,blue);B(m,0,0,0,58,68,8,steel)
 mark(0,36,-15)
 }
 if(k==='lift'){
 C(b,0,39,0,21,78,Al);for(let y of [2,79]){B(b,0,y,0,46,14,46,steel);C(b,23,y,0,5,13,blue,'x')}
 for(let i of [-17,17])for(let j of [-17,17]){C(b,i,41,j,2,77,chrome);screw(b,i,87,j)}
 C(m,0,L/2,0,8,L+8,chrome);B(m,0,-3,0,43,10,42,blue)
 pipe(b,[[29,79,0],[58,86,2],[60,16,4],[29,2,0]],blue,2)
 mark(0,0,20)
 }
 if(k==='jaw'){
 B(b,0,45,0,40,31,78,blue);B(b,0,28,0,39,9,86,ink);a.fingers=[]
 for(let i of [-1,1]){let f=group(b);B(f,0,14,0,27,42,8,Al);B(f,0,0,-i*4,28,21,5,ink);B(f,0,30,0,34,10,16,steel);a.fingers.push(f)}
 mark(0,32,0,a.fingers[1])
 }
 if(k==='vac'){C(b,0,47,0,11,48,chrome);C(b,0,62,0,14,12,blue);for(let i=0;i<4;i++)C(b,0,21+i*4,0,19-i*2,3,black);mark(0,41,0)}
 if(k==='swing'||k==='flip'){
 const f=k==='flip';C(b,f?55:0,f?0:-29,0,33,64,ink,f?'x':'y');C(b,f?21:0,0,0,34,13,blue,f?'x':'y')
 C(m,0,0,0,26,20,chrome,f?'x':'y')
 for(let i of [-1,1])for(let j of [-1,1])capscrew(m,f?-11:i*14,f?i*14:11,j*14,f?'x':'y')
 mark(0,0,27)
 }
 if(k==='disk'){const R=d.radius||202;
 C(b,0,46,0,76,92,ink);C(m,0,95,0,R,14,steel);C(m,0,105,0,R,6,Al);C(m,0,115,0,46,16,chrome)
 for(let i=0;i<12;i++){let p=group(m);p.rotation.y=i*pi/6;screw(p,0,108,R-12);screw(p,0,123,36);if(i%3===0)mark(0,94,R,p)}
 }
 if(k==='press'){C(b,0,31,0,10,61,chrome);B(b,0,0,0,46,16,44,ink);B(b,0,-8,0,38,4,36,red)}
 if(k==='drill'){const p=group(m,0,-163,0);C(p,0,275,0,26,104,steel);C(p,0,220,0,16,30,chrome);C(p,0,185,0,5,44,ink);spindle(p);B(p,13,219,0,7,17,6,safe)}
 if(k==='weigh'){
 B(b,0,24,0,118,48,112,steel);C(m,0,66,0,15,73,chrome);B(m,0,104,0,98,12,94,Al)
 for(let x of [-49,49])C(b,x,67,0,5,79,chrome)
 mark(0,88,49,m,4.4)
 }
 if(k==='tray'){
 B(b,0,63,0,108,69,2*L+65,ink)
 for(let i of [-1,1]){B(b,i*58,68,0,12,69,2*L+66,bright);C(b,i*53,89,0,5,2*L+45,chrome,'z')}
 B(m,0,105,-L/2,108,10,L+70,steel);mark(54,99,0)
 }
 if(k==='divert'){
 B(b,0,0,-56,56,46,108,Al)
 for(let z of [-110,-4])B(b,0,0,z,62,52,12,blue)
 for(let i of [-1,1]){
 C(b,i*19,0,-55,6,110,steel,'z');C(m,i*19,0,-L/2,5,L,chrome,'z')
 C(b,i*31,8,-86,5,12,ink,'x')
 }
 B(m,0,0,-4,56,32,9,steel);B(m,0,0,1,52,24,3,ink);mark(0,16,-9)
 }
 if(k==='feedUnit'){
 const color=({2:red,4:black,7:chrome})[d.kind]||black
 for(let i of [-1,1]){B(b,32*i,105,0,6,133,54,steel);B(b,32*i,101,-28,9,130,6,Al);screw(b,i*32,174,0)}
 for(let h of [62,102,142])C(b,0,h,0,25,37,color)
 B(b,0,177,0,74,10,60,ink);B(b,0,184,0,60,5,42,color)
 B(b,0,36,-41,76,30,26,blue);a.led=B(b,0,37,-55,12,7,3,safe)
 }
 if(k==='chute'){
 B(b,0,-5,L/2,84,10,L,Al)
 for(let i of [-1,1]){
 B(b,i*37,10,L/2,7,28,L,steel);B(b,i*37,25,L/2,8,3,L,safe)
 for(let z of [18,L-18])screw(b,i*37,27,z)
 B(b,16*i,1,L/2,10,2,L,ink)
 }
 for(let i=0;i<4;i++)B(b,0,1,L-26-i*56,49,1,2,blue)
 }
 if(k==='discharge'){
 B(b,0,-20,10,95,24,28,blue);B(m,0,12,0,70,24,6,safe)
 for(let x of [-23,23])C(m,x,-7,0,5,32,chrome)
 }
 if(k==='reader'){
 B(b,0,0,-18,84,76,28,ink);B(b,0,0,-3,76,68,5,blue)
 for(let x of [-33,33])for(let y of [-29,29])capscrew(b,x,y,0,'z',3)
 for(let r of [13,20,26]){C(b,0,0,27-r,1,2,bright,'z')}
 C(b,0,0,0,22,2,Al,'z');C(b,0,0,2,19,2,blue,'z')
 }
 if(k==='tag'){
 const color=[Al,black,red,chrome][d.code||1]
 B(m,0,0,0,51,40,5,color);C(m,0,0,3,13,2,ink,'z')
 for(let i=0;i<(d.code||1);i++)B(m,6*i-6,0,5,3,14,2,bright)
 }
 if(k==='lamp'||k==='button'){C(b,0,4,0,18,8,ink);C(b,0,11,0,15,8,chrome);a.led=C(b,0,17,0,13,9,red)}
 if(isSensor(d)&&k!=='button'){
 B(b,0,0,-14,17,22,27,ink);B(b,0,0,-9,18,19,14,blue);C(b,0,0,-1,6,5,black,'z');C(b,0,0,1,4,1,red,'z')
 C(b,0,0,-32,4,9,steel,'z');screw(b,0,11,-18);a.led=B(b,0,11,-6,7,3,6,safe)
 a.beam=C(b,0,0,d.range/2,.75,d.range,safe,'z');a.beam.userData.beam=true
 }
 return a
}
