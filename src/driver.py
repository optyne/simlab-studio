from asyncua import Server, ua
from aiohttp import web
import asyncio

# Per-session, simulation-only server. No PLC client is opened in this mode.
async def serve(ws, skills, ext=False):
    server=Server()
    await server.init()
    server.set_endpoint("opc.tcp://127.0.0.1:4841/SimLab/")
    server.set_security_policy([ua.SecurityPolicyType.NoSecurity])
    name="Skills54" if skills else "SimLab"
    ns=await server.register_namespace("urn:simlab:"+name)
    folder=await server.nodes.objects.add_object(ns,name)
    groups=[]
    for j in range(2):
        nodes=[]
        for i in range(21 if skills and not j else 16):
            tag=(("IN","OUT")[j]+str(i+1).zfill(2)) if skills else "XY"[j]+format(i,"o")
            node=await folder.add_variable(ua.NodeId(name+"."+tag,ns),tag,False)
            if j:await node.set_writable()
            nodes.append(node)
        if ext:
            for key in (['Req','Write','Tx'] if j else ['Done','Error','Rx']):
                tag='EPC_'+key
                n=await folder.add_variable(ua.NodeId(name+"."+tag,ns),tag,'' if key in ('Tx','Rx') else False)
                if j:await n.set_writable()
                nodes.append(n)
        groups.append(nodes)
    inputs,outputs=groups
    async with server:
        await ws.send_json('ready')
        prev=[False]*len(inputs)
        while True:
            bits=await ws.receive_json(timeout=7)
            if len(bits)!=len(inputs) or not all(type(v) is (str if ext and i==18 else bool) for i,v in enumerate(bits)):
                raise ValueError('輸入格式錯誤')
            for n,v,old in zip(inputs,bits,prev):
                if v!=old:await n.write_value(v)
            prev=bits
            await ws.send_json([await n.read_value() for n in outputs])
