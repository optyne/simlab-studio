from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader'])
 t=b.new_page(viewport={'width':1440,'height':900})
 t.on('pageerror',lambda e:print(str(e)[:250]))
 t.on('console',lambda m:print(m.text[:260]) if m.type=='log' else None)
 t.goto('http://127.0.0.1:8872/assembly.html?blank')
 t.evaluate(open('tests.js').read())
 t.evaluate('()=>{hide();updateCamera()}')
 t.wait_for_timeout(900);t.screenshot(path='line.png',timeout=90000)
 t.evaluate(open('edit.js').read())
 b.close()
