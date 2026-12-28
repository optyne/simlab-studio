let items=[],serial=1,sel=0
function add(k,x=0,y=0,z=0,ry=0,out=-1,back=-1,parent=0,extra={}){
 let d={id:serial++,k,x,y,z,rx:0,ry,rz:0,out,back,parent,follow:true,len:types[k][2]||1,rate:100,range:100,invert:false,init:0,spring:back<0,...extra}
 items.push(d);return d.id
}
function lesson(n){
 items=[];serial=1;q=n
 if(!n)return
 add('table',0,0,0,0,-1,-1,0,{wide:true})
 function mag(pin,parent,x,y,z,ry=0,range=22,rx=0){return add('mag',x,y,z,ry,pin,-1,parent,{range,rx,follow:false})}
 function eye(k,pin,x,y,z,ry=0,range=105){const post=add('rack',x-19*Math.sin(ry*rad),0,z-19*Math.cos(ry*rad),ry,-1,-1,0,{len:y-18});return add(k,0,y,19,0,pin,-1,post,{range})}
 function lift(parent,x,y,z,L,down,up,lo,hi,ry=0){
 const id=add('lift',x,y,z,ry,down,up,parent,{len:L})
 if(lo>=0)mag(lo,id,0,-L,42,180,25)
 if(hi>=0)mag(hi,id,0,0,42,180,25)
 return id
 }
 function support(x,z,h){add('pillar',x,0,z,0,-1,-1,0,{len:h})}
 if(n===6){
 const belt=add('belt',-80,145,-60,0,0,1,0,{len:800})
 for(const x of [-440,-80,280])support(x,-60,110)
 function lane(x,z,ry,j){
 const L=254
 const c=add('chute',x,145,z,ry,-1,-1,0,{len:L,rx:18})
 add('discharge',0,0,L,0,7+j,-1,c)
 for(const [dist,pin] of [[29,8+j],[L-194,11+j]])add('eye',-54,20,dist,90,pin,-1,c,{range:64})
 support(x+208*Math.sin(ry*rad),z+208*Math.cos(ry*rad),67)
 }
 for(let i=0;i<2;i++){
 const x=-30+i*180
 lane(x,-5,0,i)
 add('divert',x,165,-132,0,2+i,-1,0,{len:110})
 support(x,-212,142)
 eye('eye',6+i,x,165,-14,180,58)
 }
 lane(320,-60,90,2)
 for(let i=0;i<3;i++){
 const x=-380+i*82
 add('feedUnit',x,165,-60,0,4+i,-1,0,{kind:[4,2,7][i]})
 support(x,-129,188)
 }
 eye('eye',3,-126,165,-135,0)
 eye('color',4,-126,165,12,180)
 support(-126,-188,252);add('bar',-126,252,-188,-90,-1,-1,0,{len:128});add('metal',-126,220,-60,0,5,-1,0,{rx:90,range:72})
 eye('eye',15,-455,165,15,180)
 support(-327,183,258);add('bar',-420,250,190,0,-1,-1,0,{len:186})
 const r=add('reader',-327,162,206,0,0,-1,0,{range:55,bit0:1,bit1:2})
 for(let i=1;i<=3;i++)add('tag',0,0,35,0,-1,-1,r,{code:i})
 add('button',-220,0,286,0,14)
 return
 }
 if(n===1){
 for(let z of [-246,246])support(-263,z,330)
 const rail=add('rail',-200,330,225,90,5,4,0,{init:1,len:450})
 add('motor',0,0,-30,180,-1,-1,rail,{follow:false})
 let l=lift(rail,0,-30,0,114,0,-1,0,1,-90)
 add('jaw',0,-56,0,0,6,7,l)
 for(let i=0;i<3;i++)mag(4+i,rail,450-225*i,36,6,180)
 for(let x of [-120,270])support(x,-225,75)
 add('belt',75,110,-225,180,2,-1,0,{len:550})
 add('motor',338,89,-163,-90)
 eye('eye',2,-203,130,-307);eye('roundEye',3,-196,130,-141,180)
 for(let z of [0,225])add('pad',-200,0,z)
 }
 if(n===2){
 support(-180,0,167)
 let arm=add('swing',-180,202,0,0,2,-1)
 add('bar',0,0,0,-90,-1,-1,arm,{len:225});let suction=add('vac',0,-72,225,0,5,8,arm)
 mag(2,arm,0,0,-44,0);mag(3,arm,0,0,44,180)
 add('vacuum',0,41,23,180,5,-1,suction,{range:26})
 for(let z of [-225,225])add('pad',-180,0,z)
 support(250,-163,242)
 add('bar',200,206,-163,0,-1,-1,0,{len:70});let l=add('rail',208,130,-225,0,0,1,0,{len:76,rz:90})
 mag(0,l,76,36,5,180);mag(1,l,0,36,5,180)
 let f=add('flip',0,88,0,0,6,7,l,{rz:-90})
 add('bar',-2,0,0,180,-1,-1,f,{len:255})
 let jaw=add('jaw',-300,0,0,0,3,4,f,{rz:-90})
 mag(4,jaw,0,32,63,180,19)
 mag(6,f,0,0,-45);mag(7,f,0,0,45,180)
 eye('eye',8,-180,130,-288);eye('face',9,-180,130,-155,180);eye('color',10,-250,130,-225,90)
 }
 if(n===4){
 const disk=add('disk',0,0,0,0,6,-1,0,{radius:270})
 for(let i=0;i<4;i++){let a=i*pi/2;add('slot',210*Math.sin(a),110,210*Math.cos(a),i*90,-1,-1,disk)}
 support(-365,0,313);add('bar',-365,310,0,0,-1,-1,0,{len:177})
 const a=lift(0,-210,228,0,38,0,-1,0,1);add('press',0,-30,0,0,-1,-1,a)
 support(0,-340,366);add('bar',0,361,-340,-90,-1,-1,0,{len:155})
 const b=lift(0,0,322,-210,40,2,3,2,3,90);add('drill',0,-132,0,0,7,-1,b)
 support(298,-210,125)
 const c=add('lift',229,130,-210,0,5,4,0,{len:34,rz:-90})
 mag(4,c,0,0,40,180);mag(5,c,0,-34,40,180);add('bar',0,-170,0,90,-1,-1,c,{len:28,rz:90})
 mag(6,disk,0,94,292,180,26);eye('metal',7,64,130,210,-90);eye('eye',8,0,130,281,180);eye('eye',9,280,130,0,-90)
 }
 if(n===5){
 for(let x of [-242,195])support(x,-62,330)
 const rail=add('rail',-225,330,0,0,2,1,0,{len:400})
 mag(1,rail,0,36,6,180);mag(2,rail,400,36,6,180)
 let l=lift(rail,0,-30,0,114,3,-1,3,4);add('jaw',0,-56,0,0,8,9,l)
 let w=add('weigh',-225,0,0,0,0)
 mag(0,w,0,88,68,180,23);mag(9,w,0,68,68,180,22);mag(10,w,0,60,68,180,22)
 eye('eye',8,-225,130,75,180)
 let tray=add('tray',175,0,0,0,5,6,0,{len:300})
 for(let i=0;i<4;i++){add('slot',0,110,-100*i,0,-1,-1,tray);mag([5,6,6,7][i],tray,74,99,100*i,-90,23)}
 add('motor',248,68,309)
 }
 for(let i=0;i<3;i++)add('lamp',300+i*60,0,-325,0,13+i,-1,0,{color:[red,safe,aqua][i]})
 for(let i=n===1?7:n===4?10:11;i<16;i++)add('button',-425+55*(i-(n===1?7:n===4?10:11)),0,325,0,i,-1,0,{invert:i===15})
}
