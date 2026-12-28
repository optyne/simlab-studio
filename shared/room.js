// Static shop geometry is kept out of the selectable assembly.
const hall=group(world)
const roomWalls=[]
function workshop(){
 const tile=bitmap(1024,1024,(c,w,h)=>{
 c.fillStyle='#8c979c';c.fillRect(0,0,w,h)
 let n=197
 const rnd=()=>((n=n*16807%2147483647)/2147483647)
 for(let i=0;i<80000;i++){
 c.globalAlpha=.09*rnd();c.fillStyle=i%2?'white':'#101316'
 c.fillRect(rnd()*w,rnd()*h,rnd()*5,2)
 }
 c.globalAlpha=1
 for(let j=0;j<4;j++){
 c.fillStyle='#657178';c.fillRect(j*256,0,1,h);c.fillRect(0,j*256,w,1)
 c.fillStyle='#aab3b7';c.fillRect(j*256+1,0,1,h);c.fillRect(0,j*256+1,w,1)
 }
 })
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(9,9);tile.anisotropy=4
 const floor=new T.Mesh(new T.PlaneGeometry(12600,12600),new T.MeshStandardMaterial({map:tile,roughness:.75,metalness:.1}))
 hall.add(floor);floor.rotation.x=-pi/2;floor.position.y=-236;floor.receiveShadow=true
 const metal=0x475765,concrete=0xb4bec1,yellow=0xf8b92a
 function slab(o,x,y,z,w,h,d,col){
 const b=mesh(o,cube,x,y,z,w,h,d,col);b.castShadow=false;return b
 }
 // Epoxy lane markings around the assembly area.
 for(let side of [-1,1]){
 slab(hall,side*727,-235,0,17,.8,2600,yellow)
 slab(hall,side*753,-235,0,3,.8,2600,bright)
 for(let z of [-520,520])slab(hall,side*579,-235,z,280,.8,14,yellow)
 for(let x of [-500,500])slab(hall,x,-235,side*472,12,.8,86,yellow)
 }
 for(let j=0;j<4;j++){
 const parent=group(hall);parent.rotation.y=j*pi/2
 const wall=group(parent,0,0,-1600)
 roomWalls.push(wall)
 slab(wall,0,558,0,3310,1610,45,concrete)
 slab(wall,0,-74,28,3250,324,24,0x455965)
 slab(wall,0,91,42,3250,13,12,yellow)
 slab(wall,0,-215,44,3250,43,10,ink)
 for(let k=-15;k<16;k++)slab(wall,k*102,632,26,3,1050,4,0xa5afb3)
 for(let x of [-1480,-490,490,1480]){
 slab(wall,x,375,53,36,1220,66,metal)
 slab(wall,x,376,88,52,1220,9,steel)
 slab(wall,x,-107,88,68,238,72,safe)
 for(let i=0;i<3;i++)slab(wall,x,-34-68*i,88,70,25,75,ink)
 }
 for(let x of [-940,0,940]){
 slab(wall,x,595,29,820,287,47,ink)
 for(let m=-3;m<=3;m++){
 let pane=slab(wall,x+m*114,595,55,106,256,6,0xdff4ff)
 pane.material=new T.MeshBasicMaterial({color:0xe4f5ff})
 }
 slab(wall,x,593,62,810,8,8,steel)
 }
 if(j%2===0){
 slab(wall,923,65,76,693,595,85,metal)
 for(let k=0;k<25;k++)slab(wall,923,-218+k*22,124,650,20,18,0x85959d)
 slab(wall,923,346,133,710,43,54,ink)
 badge(wall,922,346,162,206,34,'BAY   /   54','z','#142636','#ffce50')
 for(let x of [555,1292]){
 C(wall,x,-105,182,17,258,safe)
 for(let y of [-36,-92])C(wall,x,y,182,18,25,ink)
 }
 }
 for(let x of (j%2?[0,930,-860]:[-930,-120])){
 slab(wall,x,-82,146,384,300,189,metal)
 slab(wall,x,80,145,396,24,202,bright)
 for(let m=-1;m<2;m++){
 slab(wall,x+125*m,-79,242,119,278,10,steel)
 slab(wall,x+125*m+42,-70,251,8,43,11,ink)
 for(let r=0;r<4;r++)slab(wall,x+125*m,21-r*9,249,69,3,3,ink)
 }
 shadow(wall,x,-234,184,495,270,.52)
 }
 badge(wall,174,245,28,322,157,'54','z','#aeb9bd','#394f5e')
 for(let x of [-1270,360]){
 slab(wall,x,-207,331,156,54,138,0xb68351)
 for(let i=0;i<3;i++){
 slab(wall,x,-142+74*i,332,145,68,120,0x185b79)
 slab(wall,x,-107+74*i,332,154,9,125,0x2d7798)
 slab(wall,x,-130+74*i,395,40,9,2,ink)
 }
 shadow(wall,x,-233,342,230,192,.42)
 }
 shadow(wall,0,-235,115,3200,306,.41)
 }
 world.background=new T.Color(0xc0d0dc);world.fog=new T.Fog(0xc6d3dc,2330,5000)
}
function syncRoom(){
 hall.visible=$("room").checked&&!(software&&socket)
 if(!hall.visible)return
 for(const wall of roomWalls){
 const local=wall.parent.worldToLocal(cam.position.clone())
 wall.visible=local.z>-1020
 }
}
workshop()
