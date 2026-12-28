import asyncio, os, json, webbrowser
from pathlib import Path
from aiohttp import web
from driver import serve
from asyncua import Client, ua

root = Path(__file__).resolve().parent
settings=Path(os.getenv('SIMLAB_CONFIG',str(root)))
url = 'http://127.0.0.1:8765'
busy = asyncio.Lock()

async def home(req):
    return web.FileResponse(root / ('skills.html' if req.path=='/skills.html' else 'index.html'),headers={'X-SimLab':str(os.getpid())})

async def connect(req):
    if req.headers.get('Origin') != url or busy.locked():
        raise web.HTTPForbidden()
    async with busy:
        ws = web.WebSocketResponse(max_msg_size=4096)
        await ws.prepare(req)
        try:
            if req.path in ['/lab','/skills']:
                return await serve(ws,req.path=='/skills',req.query.get('epc')=='1' and req.path=='/lab') or ws
            skills=req.path=='/skillsplc'
            config = json.loads((settings/('skills.json' if skills else 'plc.json')).read_text('utf-8-sig'))
            monitor = req.path == '/monitor'
            nodes = config.get('monitor_nodes',config['nodes']) if monitor else config['nodes']
            c = Client(config['endpoint'], timeout=5)
            if config.get('security'):
                await c.set_security_string(config['security'])
            if os.getenv('PLC_USER'):
                if not config.get('security'):
                    raise ValueError('使用帳密時須設定加密連線')
                c.set_user(os.environ['PLC_USER'])
                c.set_password(os.environ['PLC_PASSWORD'])
            async with c:
                def group(prefix):
                    return [c.get_node(nodes[prefix+format(i,'o')]) for i in range(16)]
                if skills:
                    def tags(p,n):return [c.get_node(nodes[p+str(i+1).zfill(2)]) for i in range(n)]
                    x,y=tags('IN',21),tags('OUT',16)
                else:x,y = group('X'),group('Y')
                ext=req.path=='/plc' and req.query.get('epc')=='1'
                if ext:
                    if 'EPC_Req' not in nodes:raise ValueError('請先儲存 6 個 EPC NodeId')
                    x.extend(c.get_node(nodes['EPC_'+k]) for k in ['Done','Error','Rx'])
                    y.extend(c.get_node(nodes['EPC_'+k]) for k in ['Req','Write','Tx'])
                if len(set(n.nodeid for n in x+y)) != len(x+y):
                    raise ValueError('NodeId 重複')
                async def read(nodes):
                    values = await c.read_attributes(nodes)
                    for node, val in zip(nodes, values):
                        if not val.StatusCode.is_good():
                            raise ValueError(f"{node.nodeid.to_string()} {val.StatusCode.name}")
                    return [v.Value.Value for v in values]
                def valid(frame,group):
                    return isinstance(frame,list) and len(frame)==len(group) and all(type(v) is (str if ext and i==18 else bool) for i,v in enumerate(frame))
                initial=await read(x+y)
                if not valid(initial[:len(x)],x) or not valid(initial[len(x):],y):
                    raise ValueError('請檢查 BOOL 與 EPC 字串節點')
                prev=None;full=0
                await ws.send_json('ready')
                while True:
                    values = await ws.receive_json(timeout=7)
                    if monitor:
                        if values != []:
                            raise ValueError('唯讀模式拒絕寫入')
                        frame = await read(x+y)
                        if not all(type(v) is bool for v in frame):
                            raise ValueError('實機節點必須是 BOOL')
                        await ws.send_json(frame)
                        continue
                    if not valid(values,x):
                        raise ValueError('X 格式有誤')
                    # Siemens accepts Value-only writes, without a source timestamp.
                    now=asyncio.get_running_loop().time()
                    refresh=prev is None or now-full>=1
                    changed=[i for i,v in enumerate(values) if refresh or prev[i]!=v]
                    if changed:
                        frames=[ua.DataValue(ua.Variant(values[i],ua.VariantType.String if i==18 else ua.VariantType.Boolean)) for i in changed]
                        await c.write_values([x[i] for i in changed],frames)
                        prev=values
                        if refresh:full=now
                    outputs = await read(y)
                    if not valid(outputs,y):
                        raise ValueError('Y 或 EPC 指令格式有誤')
                    await ws.send_json(outputs)
        except Exception as e:
            if not ws.closed:
                await ws.send_json({'error':str(e) or type(e).__name__})
        finally:
            await ws.close()
        return ws

if __name__=='__main__':
    os.chdir(settings)
    app=web.Application()
    app.add_routes([web.get('/',home),web.get('/index.html',home),web.get('/skills.html',home),web.get('/skills',connect),web.get('/skillsplc',connect),web.get('/lab',connect),web.get('/plc',connect),web.get('/monitor',connect)])
    async def launch(app):
        asyncio.get_running_loop().call_later(.5,webbrowser.open,url+'/skills.html')
    if not os.getenv('NO_BROWSER'):
        app.on_startup.append(launch)
    web.run_app(app,host='127.0.0.1',port=8765)
