()=>{
clearStock();choose(0)
for(const k of ['tag','feedUnit','reader','divert','discharge','chute']){
 insert(k,V(0,0,0));const id=sel
 $('dup').click();if(data(sel).k!==k||sel===id||data(sel).out!==-1)throw Error('copy '+k)
 $('rot').click();if(data(sel).ry!==90)throw Error('rotate '+k)
 $('remove').click();if(!by(id))throw Error('remove '+k)
 console.log('PASS edit '+k)
}
restore(snapshot())
edited=false;choose(6);const r=all('reader')[0];r.d.bit0=6;r.d.bit1=7;restore(snapshot())
$('tagSelect').selectedIndex=3;$('tagSelect').dispatchEvent(new Event('change'))
if(!X[0]||!X[6]||!X[7]||X[1]||X[2])throw Error('tag pin map')
console.log('PASS remap RFID')
reset();choose(6)
}
