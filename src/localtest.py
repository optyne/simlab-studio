import asyncio,aiohttp,time,statistics
from asyncua import Client
async def run():
 async with aiohttp.ClientSession() as http:
  async with http.ws_connect('http://127.0.0.1:8765/lab?epc=1',origin='http://127.0.0.1:8765') as ws:
   assert await ws.receive_json()=='ready'
   async with Client('opc.tcp://127.0.0.1:4841/SimLab/') as c:
    ns=await c.get_namespace_index('urn:simlab:SimLab')
    def node(k):return c.get_node(f'ns={ns};s=SimLab.{k}')
    times=[]
    for i in range(1000):
     a=time.monotonic()
     bits=[bool((i+j)%2) for j in range(16)]
     await node('Y0').write_value(bits[0])
     await node('EPC_Tx').write_value(f'{i:024X}')
     await ws.send_json(bits+[True,False,f'{i:024X}'])
     f=await ws.receive_json()
     assert f[0]==bits[0] and f[-1]==f'{i:024X}' and await node('EPC_Rx').read_value()==f[-1] and await node('X17').read_value()==bits[-1]
     times.append((time.monotonic()-a)*1000)
    print('Local server 1000 cycles PASS ms median/p95/max',statistics.median(times),sorted(times)[949],max(times))
asyncio.run(run())
