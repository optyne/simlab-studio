()=>{
 clearStock();edited=false;choose(6)
 const el=$('tagSelect'),rid=all('reader')[0].d.id
 const select=i=>{el.selectedIndex=i;el.dispatchEvent(new Event('change'))}
 const check=(v,name)=>{if(!v)throw Error(name);console.log('PASS '+name)}
 check(transact(rid,false,'')[1],'no tag')
 select(1);$('epcBtn').click();$('epcText').value='0000DEAD0011';$('epcSet').click();$('epcGet').click()
 check($('epcText').value==='0000DEAD0011','manual write')
 $('epcPanel').close()
 const data16=snapshot();select(2);check(transact(rid,false,'')[2]!=='0000DEAD0011','isolation')
 select(0);restore(data16);select(1);check(transact(rid,false,'')[2]==='0000DEAD0011','save reload')
 requestEPC(false,false,'',rid);requestEPC(true,true,'ABCD',rid)
 requestEPC(true,true,'EEEE',rid);check(transact(rid,false,'')[2]==='ABCD','held request')
 select(0);check(transact(rid,true,'AF30')[1],'write absent')
 select(1);check(transact(rid,false,'')[2]==='ABCD','no corruption')
 const r=by(rid);r.d.ry=180;rebuild();check(transact(rid,false,'')[1]===false,'tag follows reader')
}
