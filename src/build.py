from pathlib import Path as P
import json
src=P('../shared')
def r(f):return (src/f).read_text()
common=r('machine.js').split('function carriage')[0]
pre=r('skills.html').split('<div id="menus">')[0].replace('工業 4.0 設備模擬','丙級組裝工作台')
html=pre+P('ui.html').read_text()
lib=r('three.min.js')
scripts=['const $=id=>document.getElementById(id)',r('studio.js').split('const library10')[0],r('finish.js'),common,r('room.js').replace("'54'","'C'").replace("BAY   /   54","TRAINING"),'const pics='+(P('pics.json').read_text() if P('pics.json').exists() else '{}'),*[P(f+'.js').read_text() for f in ['model','presets','engine','grid','handles','epc','app']]]
P('check.js').write_text('\n'.join(scripts))
P('assembly.html').write_text(html.replace('/*STYLE8*/',r('editor.css')+P('style.css').read_text())+'<script>'+lib+'</script><script>\n'+'\n'.join(scripts)+'</script></html>')

P('index.html').write_bytes(P('assembly.html').read_bytes())
