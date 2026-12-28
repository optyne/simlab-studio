// Calibrated studio reflections and scale-aware machined edge profiles.
const shapes=new Map(), chrome=0xc9d2da,black=0x11171f,paint=0xe2e5e5, enamel=0x273444,brass=0xb88c47
function geometry(key,create){
 if(!shapes.has(key)){let g=create();g.userData.cached=true;shapes.set(key,g)}
 return shapes.get(key)
}
function milled(a,b,c){
 let m=Math.min(a,b,c),r=Math.min(m*.18,2.5)
 if(m<3||Math.max(a,b,c)<11)return cube
 return geometry([a,b,c].join('/'),()=>{
 let g=new T.BoxGeometry(a,b,c,3,3,3),u=g.attributes.position,n=g.attributes.normal
 let half=new T.Vector3(a/2,b/2,c/2),inside=half.clone().addScalar(-r),lo=inside.clone().negate()
 for(let i=0;i<u.count;i++){
 let point=new T.Vector3().fromBufferAttribute(u,i)
 for(let k of ['x','y','z'])if(Math.abs(point[k])<half[k]-.001)point[k]=Math.sign(point[k])*inside[k]
 let anchor=point.clone().clamp(lo,inside),dir=point.sub(anchor).normalize()
 anchor.addScaledVector(dir,r)
 u.setXYZ(i,anchor.x,anchor.y,anchor.z);n.setXYZ(i,dir.x,dir.y,dir.z)
 }
 return g
 })
}
function turned(r,h){
 if(r<7||h<4)return round
 return geometry('lathe'+r+'/'+h,()=>{
 let t=Math.min(1.5,h*.12,r*.085),y=h/2
 return new T.LatheGeometry([[0,-y],[r-t,-y],[r-t,-y],[r,-y+t],[r,-y+t],[r,y-t],[r,y-t],[r-t,y],[r-t,y],[0,y]].map(v=>new T.Vector2(...v)),r>80?112:40)
 })
}
function surface(c){
 const metal=[Al,steel,bright,chrome,brass].includes(c)
 const dark=[black,ink,enamel].includes(c)
 const m=new T.MeshStandardMaterial({color:c,roughness:metal?(c===chrome?.19:c===steel?.34:.37):dark?.37:.44,metalness:metal?(c===chrome?.93:.73):dark?.34:.08})
 if(metal){
 m.onBeforeCompile=prog=>{
 prog.vertexShader='varying vec3 vGrain;\n'+prog.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGrain=position;')
 prog.fragmentShader='varying vec3 vGrain;\n'+prog.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 float satin=fract(sin(dot(floor(vGrain*vec3(0.12,7.1,5.2)),vec3(2.343,17.79,5.97)))*4531.7)-0.5;
 roughnessFactor+=satin*.054;
 diffuseColor.rgb*=1.+satin*.058;`)
 }
 }
 return m
}
function studio(){
 if(!gl)return {rotation:{}}
 const w=512,h=256,data=new Float32Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const u=i/w,v=j/h
 let val=.09+.24*Math.max(0,(v-.5)*2)
 if(v<.44)val=.21
 if(v>.47&&v<.53)val=.03
 if(v>.53&&v<.82&&((u>.02&&u<.17)||(u>.52&&u<.57)||(u>.74&&u<.77)))val=3.2
 if(v>.59&&v<.86&&u>.32&&u<.45)val=2.5
 if(v>.84)val=.84
 if(v>.77&&v<.81&&u>.8)val=5
 if(v>.29&&v<.36&&u>.48)val=.78
 data.set([val*.98,val,val*1.04,1],4*(j*w+i))
 }
 let map=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
 map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true
 const filter=new T.PMREMGenerator(gpu)
 world.environment=filter.fromEquirectangular(map).texture
 filter.dispose();map.dispose()
 gpu.toneMapping=T.ACESFilmicToneMapping;gpu.toneMappingExposure=.9
}
function bitmap(w,h,fn){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 fn(canvas.getContext('2d'),w,h)
 let texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 return texture
}
function sticker(p,x,y,z,w,h,texture,axis='z'){
 if(!gl)return {rotation:{}}
 const material=new T.MeshBasicMaterial({map:texture,transparent:true,toneMapped:false,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 const mesh=put(p,new T.Mesh(new T.PlaneGeometry(w,h),material),x,y,z)
 mesh.userData.decal=true
 if(axis==='x')mesh.rotation.y=pi/2
 if(axis==='y')mesh.rotation.x=-pi/2
 return mesh
}
function badge(p,x,y,z,w,h,txt,axis='z',bg='#162331',fg='#f3f8f9'){
 if(!gl)return {rotation:{}}
 return sticker(p,x,y,z,w,h,bitmap(512,Math.round(512*h/w),(ctx,W,H)=>{
 ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
 ctx.fillStyle=fg;ctx.font='bold '+Math.min(H*.73,W/Math.max(1,txt.length*.65))+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,W*.5,H*.54,W*.92)
 }),axis)
}
function shadow(p,x,y,z,w,d,opacity=.5,feather=36){
 if(!gl)return {rotation:{}}
 const t=bitmap(512,512,(ctx)=>{
 ctx.filter='blur('+feather+'px)'
 ctx.fillStyle='rgba(5,13,21,'+opacity+')'
 ctx.fillRect(80,80,352,352)
 })
 return sticker(p,x,y,z,w*1.47,d*1.47,t,'y')
}
function capscrew(p,x,y,z,axis='y',r=4){
 let g=group(p,x,y,z)
 if(axis==='x')g.rotation.z=-pi/2
 if(axis==='z')g.rotation.x=pi/2
 C(g,0,0,0,r*1.24,1,steel)
 C(g,0,1,0,r,1.9,chrome)
 mesh(g,geometry('hex',()=>new T.CylinderGeometry(1,1,1,6)),0,2,0,r*.59,.45,r*.59,black)
}
function stripes(p,x,y,z,w,h,axis='z'){
 if(!gl)return {rotation:{}}
 sticker(p,x,y,z,w,h,bitmap(512,64,(ctx)=>{
 ctx.fillStyle='#eab337';ctx.fillRect(0,0,512,64);ctx.fillStyle='#111c26'
 for(let i=-60;i<550;i+=86){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+37,0);ctx.lineTo(i+80,64);ctx.lineTo(i+43,64);ctx.fill()}
 }),axis)
}
function spiral(p,x,y,z,r,l,n,t,c,axis='y'){
 let pts=[]
 for(let j=0;j<=n*14;j++){
 let angle=2*pi*j/14
 pts.push(new T.Vector3(r*Math.cos(angle),l*(j/(n*14)-.5),r*Math.sin(angle)))
 }
 let obj=put(p,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),n*14,t,6,false),mat(c)),x,y,z)
 if(axis==='z')obj.rotation.x=pi/2
 obj.castShadow=true;return obj
}
function chassis(p){
 // Powder-coated control enclosure, service doors and T-slot table.
 B(p,0,-89,0,707,162,548,enamel)
 B(p,0,-171,0,714,14,549,black)
 B(p,0,-151,0,710,17,550,paint)
 B(p,0,-157,0,712,4,551,steel)
 for(let d of [-1,1]){
 B(p,d*354,-87,0,5,111,536,paint)
 B(p,d*357,-86,-75,2,84,228,Al)
 for(let i=0;i<7;i++)B(p,d*359,-115+i*10,-75,2,5,203,black)
 for(let j of [-246,246]){B(p,d*355,-84,j,10,135,28,ink);C(p,d*312,-185,j,26,19,black);C(p,d*312,-178,j,24,6,steel)}
 for(let t of [-1,1]){capscrew(p,d*335,0,t*254);B(p,d*344,-86,t*269,22,150,19,ink)}
 }
 badge(p,358,-81,128,114,40,'SL   /   0'+q,'x')
 badge(p,358,-113,128,112,14,'PNEUMATIC  SYSTEM','x','#dce3e8','#242d37')
 for(let j of [-231,223])for(let h of [-123,-46])capscrew(p,358,h,j,'x')
 shadow(p,12,-195,5,765,603,.54,26)
 shadow(p,10,-194,-2,696,528,.7,10)
 B(p,0,-20,0,717,34,555,steel)
 B(p,0,-17,0,718,12,556,black)
 B(p,0,-6,0,716,9,551,ink)
 for(let j=-13;j<=13;j++){
 let z=j*20
 B(p,0,-4,z,707,7,18.6,Al)
 B(p,0,-1,z-8.6,706,.85,.72,bright)
 }
 for(let d of [-1,1]){
 B(p,d*355,-16,0,9,36,552,black)
 B(p,0,-14,d*275,706,25,6,Al)
 B(p,0,-15,d*278,705,5,1,steel)
 for(let j of [-318,-280,279,318])capscrew(p,j,-14,d*279,'z')
 }
}
function controlSkin(g){
 B(g,0,-9,0,680,118,10,paint)
 B(g,-114,-9,6,424,107,4,enamel)
 B(g,212,-9,6,228,107,4,ink)
 for(let i=0;i<(q===1?8:4);i++){
 let u=-282+41*i
 if(i===2&&q!==4)continue
 badge(g,u,36,9,38,9,['COS1','COS2','STOP','START','PB1','PB2','PB3','PB4'][i])
 }
 for(let i=0;i<3;i++)badge(g,-282+i*41,-46,9,36,10,['RUN','RESET','READY'][i])
 badge(g,60,-45,9,58,12,'E-STOP','z','#c72e22')
 badge(g,-79,-27,9,135,23,'SIMLAB    /    0'+q,'z','#0d1822')
 badge(g,-79,-45,9,135,9,'MECHATRONICS   TRAINER')
 badge(g,218,35,9,210,12,'PLC      •      DIGITAL INPUT     /    X','z','#165343')
 badge(g,218,-45,9,210,12,'PLC      •      DIGITAL OUTPUT    /    Y','z','#744917')
 for(let j=0;j<16;j++)badge(g,119+j*13,0,10,13,9,tag(j))
 for(let j of [-317,89,319])for(let h of [-54,35])capscrew(g,j,h,9,'z',3)
}
function spindle(p){
 for(let j=0;j<10;j++)C(p,0,257+j*6,-0,27.8,2.1,ink)
 C(p,0,325,0,29,8,chrome)
 C(p,0,309,0,27.7,4,chrome)
 C(p,0,225,0,18,8,chrome)
 for(let i=0;i<3;i++)C(p,0,214+i*3,0,16.7,1.5,black)
 spiral(p,0,185,0,4.7,41,4,1.2,chrome)
}
function equipment(p){
 shadow(p,-312,1,-51,68,320,.67,17)
 shadow(p,-257,1,229,163,55,.62)
 shadow(p,298,1,129,80,80,.54)
 shadow(p,311,1,-226,66,66,.66)
 if(q===1){
 shadow(p,42,1,-152,471,114,.46)
 shadow(p,26,1,0,286,72,.33)
 for(let i=0;i<3;i++)badge(p,-110,4,-83+i*144,44,19,'P'+i,'y')
 for(let d of [-1,1]){
 B(p,67,79,-150+62*d,415,7,2,ink)
 for(let j=-105;j<=243;j+=57)capscrew(p,j,90,-150+d*62,'z',3)
 }
 for(let j of [-133,265]){C(p,j,86,-150,20,109,steel,'z');C(p,j,86,-85,13,8,ink,'z');capscrew(p,j,86,-80,'z',7)}
 badge(p,63,95,-87,90,14,'M1    CONVEYOR')
 stripes(p,156,94,-87,47,11)
 for(let z of [-172,-76,20,116,212])capscrew(p,-185,335,z)
 badge(p,-218,336,8,112,25,'X   /   LINEAR   DRIVE','y').rotateZ?.(pi/2)
 }else if(q===2){
 shadow(p,-135,1,8,108,294,.37)
 shadow(p,97,1,150,231,74,.31)
 for(let h of [154,167,181])C(p,-135,h,0,48.8,3,chrome)
 for(let j=0;j<8;j++)capscrew(p,-135+39*Math.cos(pi*j/4),182,39*Math.sin(pi*j/4))
 badge(p,33,4,209,115,20,'C  /  ROTARY GRIP','y')
 }else if(q===4){
 shadow(p,0,1,0,312,305,.42,70)
 for(let h of [215,296]){B(p,-151,h,0,55,12,55,steel);for(let xx of [-21,21])for(let zz of [-21,21])C(p,-151+xx,256,zz,3.2,94,chrome)}
 for(let i=0;i<4;i++){let g=group(p);g.rotation.y=-pi*i/2;badge(g,0,3,239,78,21,['00   LOAD','01   PRESS','02   DRILL','03   EXIT'][i],'y')}
 stripes(p,-151,304,32,49,12)
 for(let i=0;i<3;i++)C(p,141+i*31,130,-151,24,5,ink,'x')
 }else{
 shadow(p,105,1,0,169,488,.6,23)
 shadow(p,-161,1,0,130,136,.55)
 for(let i of [-1,1])spiral(p,-161+51*i,79,0,9,44,9,1.9,chrome)
 badge(p,-161,2,94,104,24,'LOAD CELL','y')
 for(let i=-206;i<236;i+=54)capscrew(p,167,102,i)
 stripes(p,-192,291,-84,50,13)
 badge(p,112,290,-84,110,18,'X   /   PNEUMATIC')
 }
}
// Project actual geometry silhouettes into a soft grounding pass for the aluminum tooling plate.
function platformAO(p){
 if(!gl)return
 p.updateMatrixWorld(true)
 let pass=bitmap(1065,825,(ctx,w,h)=>{
 let layer=document.createElement('canvas');layer.width=w;layer.height=h
 let dest=layer.getContext('2d')
 dest.translate(w/2,h/2);dest.scale(1.5,1.5)
 dest.fillStyle='#0c1a27'
 p.traverse(obj=>{
 if(!obj.isMesh||!obj.castShadow||obj.isInstancedMesh||obj.userData.decal)return
 const geo=obj.geometry;if(!geo.boundingBox)geo.computeBoundingBox()
 let box=geo.boundingBox.clone().applyMatrix4(obj.matrixWorld)
 if(box.max.y<=3||box.min.y>350)return
 let c=box.getCenter(V()),size=box.getSize(V())
 let x=c.x+c.y*.23,z=c.z-c.y*.15
 dest.beginPath()
 if(Math.abs(size.x-size.z)<2&&size.x>55)dest.ellipse(x,z,size.x/2,size.z/2,0,0,pi*2)
 else dest.rect(x-size.x/2,z-size.z/2,size.x,size.z)
 dest.fill()
 })
 ctx.filter='blur(14px)';ctx.globalAlpha=.34;ctx.drawImage(layer,0,0)
 ctx.filter='blur(41px)';ctx.globalAlpha=.29;ctx.drawImage(layer,0,0)
 })
 sticker(p,0,.12,0,706,548,pass,'y')
}
function railDetails(p){
 if(q===1){
 for(let zz of [-150,0,150]){
 B(p,-249,319,zz,9,36,16,steel)
 B(p,-237,328,zz,33,4,16,Al)
 capscrew(p,-249,337,zz)
 }
 B(p,-204,342,0,10,8,383,black)
 B(p,-218,333,0,36,4,415,steel)
 for(let z of [-185,185])B(p,-206,335,z,48,7,22,steel)
 for(let d of [-1,1]){
 B(p,-103,119,-150+d*71,39,4,17,steel)
 B(p,-97,104,-150+d*65,22,29,6,steel)
 }
 }
 if(q===2){
 B(p,99,116,150,76,6,18,steel)
 B(p,75,123,150,8,20,22,ink)
 for(let v of [-1,1])B(p,-135,172,v*62,20,7,34,steel)
 C(p,-135,114,150,31,3,ink)
 }
 if(q===4){
 B(p,-42,115,151,16,6,21,steel)
 B(p,-47,66,151,7,101,12,steel)
 B(p,0,59,214,27,7,34,steel)
 C(p,0,285,-192,21,43,steel);B(p,0,308,-184,54,12,70,ink)
 }
 if(q===5){
 B(p,0,323,-96,514,6,21,steel)
 for(let x of [-161,105])B(p,x,323,-78,22,6,37,steel)
 for(let z of [-34,0,34])B(p,190,105,z,29,7,22,steel)
 }
}
