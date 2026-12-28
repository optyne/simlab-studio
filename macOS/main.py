import sys,os,shutil,subprocess,runpy,urllib.request,time
from pathlib import Path
base=Path(__file__).resolve().parent
arch=base/sys.argv[1]
lab=base/'Lab10'
sys.path[:0]=[str(arch/'lib'),str(arch/'cocoa'),str(lab)]
if sys.argv[2:] and sys.argv[2]!='browser':
    runpy.run_path(str(lab/('check54.py' if sys.argv[2]=='check' else 'bridge.py')),run_name='__main__')
    sys.exit()
config=Path.home()/'Library/Application Support/SimLab Studio'
config.mkdir(parents=True,exist_ok=True)
for name in ['skills.json','plc.json']:
    if not (config/name).exists():shutil.copyfile(lab/name,config/name)
os.chdir(config)
os.environ.update(NO_BROWSER='1',SIMLAB_CONFIG=str(config))
url='http://127.0.0.1:8765/index.html'
def start():
    client=urllib.request.build_opener(urllib.request.ProxyHandler({}))
    for i in range(160):
        if proc.poll() is not None:break
        try:
            with client.open(urllib.request.Request(url,method='HEAD'),timeout=1) as r:
                if r.headers.get('X-SimLab')==str(proc.pid):return
        except OSError:pass
        time.sleep(.1)
    raise RuntimeError('Local service on port 8765 unavailable')
if sys.argv[2:]==['browser']:
    del os.environ['NO_BROWSER']
    runpy.run_path(str(lab/'bridge.py'),run_name='__main__')
    sys.exit()
proc=subprocess.Popen([sys.executable,'-I','-B',str(base/'main.py'),sys.argv[1],'server'])
def stop():
    if proc.poll() is not None:return
    proc.terminate()
    try:proc.wait(3)
    except subprocess.TimeoutExpired:proc.kill();proc.wait()
try:
    start()
    runpy.run_path(str(base/'window.py'),init_globals={'config':config,'url':url,'base':base,'stopServer':stop})
finally:
    stop()
