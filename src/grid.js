function measureGrid(){
 const grid=new T.Group()
 const c=document.createElement('canvas');c.width=3600;c.height=3000
 const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=software?1:4
 const plane=new T.Mesh(new T.PlaneGeometry(1800,1500),new T.MeshBasicMaterial({map:tex,transparent:true,toneMapped:false,depthWrite:false,side:T.DoubleSide}))
 plane.rotation.x=-pi/2;grid.add(plane)
 const plain=new T.Group();grid.add(plain)
 grid.useLines=on=>{plain.visible=!!on;plane.visible=!on}
 grid.draw=()=>{
 const step=+$('spacing').value;grid.onBench=items.some(d=>d.k==='table'&&d.wide&&d.x===0&&d.z===0&&d.ry===0)
 ctx.setTransform(2,0,0,2,1800,1500)
 ctx.clearRect(-900,-750,1800,1500);ctx.save();if(grid.onBench){ctx.beginPath();ctx.rect(-498,-398,996,796);ctx.clip()}
 function axis(x,z,u,v,width,color){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(u,v);ctx.stroke()
 }
 for(let i=-900;i<=900;i+=step){
 const major=i%100===0,stroke=major?'rgba(24,71,100,.72)':'rgba(26,73,102,.36)'
 if(i)axis(i,-750,i,750,major?1.65:.95,stroke)
 if(i&&Math.abs(i)<=750)axis(-900,i,900,i,major?1.65:.95,stroke)
 }
 axis(-900,0,900,0,2.4,'#cf503f');axis(0,-750,0,750,2.4,'#146ca3')
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 15px sans-serif'
 function tag(x,z,v,color='#213949'){
 ctx.fillStyle=color;ctx.fillRect(x-21,z-11,42,22)
 ctx.fillStyle='#f1f7ff';ctx.fillText(v,x,z+.5)
 }
 for(let i=-400;i<=400;i+=100)tag(i,380,i)
 for(let i=-300;i<=300;i+=100)tag(-475,i,i)
 tag(475,0,'+X','#b54234');tag(0,380,'+Z','#146ca3')
 ctx.restore();tex.needsUpdate=true
 for(let m of plain.children){m.geometry.dispose();m.material.dispose()}
 plain.clear()
 const W=grid.onBench?500:900,H=grid.onBench?400:750
 const pts=[],tints=[]
 function line(x,z,u,v,col){pts.push(x,0,z,u,0,v);let c=new T.Color(col);tints.push(...c.toArray(),...c.toArray())}
 for(let i=-W;i<=W;i+=step){
 const col=i%100===0?0x3b5b77:0x8294a1
 line(i,-H,i,H,i?col:0x007ccb)
 if(Math.abs(i)<=H)line(-W,i,W,i,i?col:0xc43422)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 plain.add(new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true})))
 }
 grid.draw();return grid
}
function snapValue(v){
 const increment=$('snap').checked?($('stepSize').value==='grid'?+$('spacing').value:+$('stepSize').value):.1
 return Math.round(Math.round(v/increment)*increment*100)/100
}
