()=>{
function set(n,...y){Y=zero();y.forEach(i=>Y[i]=true);for(let j=0;j<n;j++)step(.005);sense()}
function start(i){clearStock();choose(i)}
function log(k){console.log(k+' '+X.flatMap((x,i)=>x?[i.toString(8)]:[]).join(',')+' '+pieces.map(s=>[by(s.id)?.d.k,...s.obj.position.toArray().map(Math.round)].join('/')).join(' '))}
function test(v,k){if(!v){log('FAIL '+k);throw Error(k)}console.log('PASS '+k)}
start(1)
for(const k of [1,0]){
 place(k);set(581,2);test(X[2]&&X[3]===!!k,'C1 shape '+k);set(160,0);set(50,0,6);set(165);set(k?304:610,4);set(160,0);set(60,0,7);set(165);set(610,5)
}
test(pieces.length===2&&pieces.every(s=>by(s.id).d.k==='pad')&&pieces[0].id!==pieces[1].id,'C1 retained')
for(const k of [2,4,5,6]){
 start(2);place(k);test(X[8]&&X[10]===(k===2||k===5)&&X[9]===(k<5),'C2 shape '+k)
 if(k>=5){set(50,3);set(160,0);set(230,6);set(160,1);set(50,4);test(X[9]&&X[4]&&X[6],'C2 turn')}
 set(305,2);set(45,2,5);test(X[5],'C2 vacuum');set(305);set(45,8);test(stock.obj.position.z>220&&by(stock.id).d.k==='pad'&&!X[5],'C2 release')
}
start(4);place(3);set(251,6);set(54,0);set(60);set(251,6);set(60,5);set(60,2,5,7);set(65,3,5,7);set(65,4);set(251,6);test(stock.press&&stock.drill&&X[9],'C4 metal')
place(0);test(X[8]&&X[9]&&!X[7]&&pieces.length===2,'C4 new before unload')
$('unload').click();test(X[8]&&!X[9],'C4 unload')
set(251,6);set(54,0);set(70);set(502,6);test(stock.press&&!stock.drill&&X[9],'C4 plastic')
start(5)
for(let [k,j] of [[1,0],[0,3],[3,2]]){
 place(k);set(90,0);test(X[9]===(k!==3)&&X[10]===(k!==1),'C5 weight '+k);set(110);set(160,3);set(50,3,8);set(165);set(581,2);set(j*200,5);set(160,3);set(50,3,9);test(by(stock.id).d.k==='slot'&&by(stock.id).d.z===-j*100,'C5 slot '+j);set(165);set(581,1);set(j*200,6)
}
test(pieces.length===3,'C5 retained')
start(6)
for(const a of all('tag')){
 $('tagSelect').value=a.d.id;$('tagSelect').onchange({target:$('tagSelect')})
 test(X[0]&&+X[1]+2*X[2]===a.d.code,'RFID '+a.d.code)
}
$('tagSelect').value=0;$('tagSelect').onchange({target:$('tagSelect')});test(!X[0]&&!X[1]&&!X[2],'remove')
for(let j=0;j<3;j++){
 for(let i=0;i<4;i++){
 set(5,j+4);set(5);let s=stock
 set(Math.round((-126-s.obj.position.x)/.9),0);test(X[3]&&X[4]===(j===1)&&X[5]===(j===2),'detect '+j)
 if(j<2){set(Math.round((-30+j*180-s.obj.position.x)/.9),0);test(X[6+j],'gate');set(60,2+j)}
 else {for(let h=0;h<300&&!X[10];h++)set(2,0);test(X[10]&&by(s.id).d.k==='chute','end sensor after transfer')}
 set(215);test(s.id===all('chute')[j].d.id,'lane '+j+' '+i)
 }
 test(X[11+j]&&!X[8+j],'full '+j)
}
test(pieces.length===12,'12 pieces');set(10,4);set(85,1);test(X[15],'reject eye');set(50,1);test(pieces.length===12,'reject')
for(let j=0;j<3;j++){set(80,7+j);set(50);test(!X[11+j]&&pieces.length===11-j,'one discharge '+j)}
}
