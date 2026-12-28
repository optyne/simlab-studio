// Screen-space representation of the selected mount frame.
const axes14=['X','Y','Z'],inks=['#f34e46','#19c982','#3489ff'],dirs=[V(1,0,0),V(0,1,0),V(0,0,1)]
let grips=[],hoverGrip='',aiming=false,dragKind='',frame14=null
const svg14=$('handles')
function px(v){
 const p=v.clone().project(cam)
 return new T.Vector2((p.x+1)*cv.clientWidth/2,(1-p.y)*cv.clientHeight/2)
}
function pointer14(e){
 const b=cv.getBoundingClientRect();return new T.Vector2(e.clientX-b.left,e.clientY-b.top)
}
function distanceSegment(v,a,b){
 const u=b.clone().sub(a),c=clamp(u.dot(v.clone().sub(a))/Math.max(.00001,u.lengthSq()))
 return a.clone().addScaledVector(u,c).distanceTo(v)
}
function gripAt(e){
 if(tool!=='pick'||aiming||!sel||!by(sel)||running||halt)return null
 const v=pointer14(e)
 if(!frame14||frame14.id!==sel||v.distanceTo(frame14.c)<12)return null
 let min=e.pointerType==='touch'?14:9,hit=null
 for(const h of grips){
 let dist=h.dot?v.distanceTo(h.dot)-6:Infinity
 for(let j=1;j<h.pts.length;j++)dist=Math.min(dist,distanceSegment(v,h.pts[j-1],h.pts[j]))
 if(dist<min){hit=h;min=dist}
 }
 return hit
}
function drawHandles(){
 grips=[];frame14=null
 const a=by(sel),show=!!a&&tool==='pick'&&!running&&!halt
 $('gtools').hidden=!show
 $('aim').hidden=$('reverse').hidden=$('detach').hidden=!show||!isTypeSensor(a.d.k)
 $('detach').disabled=!a?.d.parent
 $('aim').classList.toggle('active',aiming)
 svg14.replaceChildren()
 if(!show)return
 const origin=vec(a.b),c=px(origin),s=2*Math.abs(origin.clone().applyMatrix4(cam.matrixWorldInverse).z)*Math.tan(cam.fov*rad/2)/cv.clientHeight
 const orientation=$('space').value==='world'?new T.Quaternion():quat(a.b)
 const basis=dirs.map(d=>d.clone().applyQuaternion(orientation))
 frame14={id:sel,c,s,origin}
 let arrows='',rings=''
 const pair=v=>v.x.toFixed(2)+','+v.y.toFixed(2)
 for(let i=0;i<3;i++){
 const axis=basis[i],color=inks[i],pts=[],id='r'+i
 const pos=j=>px(origin.clone().addScaledVector(basis[(i+1)%3],s*64*Math.cos(j)).addScaledVector(basis[(i+2)%3],s*64*Math.sin(j)))
 for(let j=0;j<=84;j++)pts.push(pos(j*pi/42))
 const active=(drag?.grip?.id||hoverGrip)===id
 const path=pts.map(pair).join(' ')
 grips.push({id,axis,i,pts})
 rings+='<g data-ring="'+axes14[i]+'"><polyline points="'+path+'" stroke="#152338" stroke-width="5" opacity=".55"/><polyline points="'+path+'" stroke="'+(active?'#ffd45e':color)+'" stroke-width="'+(active?4.5:2.8)+'" opacity="'+(active?1:.9)+'"/></g>'
 }
 for(let i=0;i<3;i++){
 const axis=basis[i],id='t'+i,active=(drag?.grip?.id||hoverGrip)===id,color=active?'#ffcc3d':inks[i]
 const u=px(origin.clone().addScaledVector(axis,s)).sub(c)
 const edge=u.length()<.12
 if(edge)u.set(-.72,.72)
 const dir=u.clone().normalize(),ortho=new T.Vector2(-dir.y,dir.x),at=(l,d=0)=>c.clone().addScaledVector(dir,l).addScaledVector(ortho,d)
 const dot=at(109),poly=[at(97),at(79,-7),at(79,7)].map(pair).join(' ')
 grips.push({id,i,axis,pts:[at(15),at(94)],dot,u,edge})
 arrows+='<g data-axis="'+axes14[i]+'"><path d="M'+pair(at(5))+'L'+pair(at(83))+'" stroke="#132334" stroke-width="7"/><path d="M'+pair(at(5))+'L'+pair(at(83))+'" stroke="'+color+'" stroke-width="'+(active?6:4)+'"/><polygon fill="'+color+'" stroke="#132334" points="'+poly+'"/><circle cx="'+dot.x+'" cy="'+dot.y+'" r="11" fill="#112235" stroke="'+color+'" stroke-width="2"/><text x="'+dot.x+'" y="'+(dot.y+4)+'" text-anchor="middle" fill="white">'+axes14[i]+'</text></g>'
 }
 svg14.innerHTML=rings+arrows+'<circle cx="'+c.x+'" cy="'+c.y+'" r="6" stroke="#152434" stroke-width="2" fill="#f6ffff"/>'
 const shift=c.x<430&&c.y<aside.offsetHeight+120&&cv.clientWidth>560
 if(!drag)aside.classList.toggle('dockRight',shift)
}
function setAngles(d,rotation){
 const e=new T.Euler().setFromQuaternion(rotation,'YXZ')
 d.rx=roundVal(e.x/rad);d.ry=roundVal(e.y/rad);d.rz=roundVal(e.z/rad)
}
function polar(e,t){
 const p=cursor(e).ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(t.grip.axis,t.p),V())
 return p&&p.sub(t.p).normalize()
}
function startHandle(e,h){
 const a=by(sel)
 drag={op:'handle',id:sel,grip:h,x:e.clientX,y:e.clientY,p:vec(a.b),s:frame14.s,rot:quat(a.b),snap:snapshot(),total:0}
 const facing=cam.position.clone().sub(drag.p).normalize().dot(h.axis)
 if(h.id[0]==='r'&&Math.abs(facing)>.13)drag.prev=polar(e,drag)
 else if(h.id[0]==='r'){
 const tangent=cam.position.clone().sub(drag.p).normalize().cross(h.axis).normalize()
 drag.tangent=px(drag.p.clone().addScaledVector(tangent,drag.s)).sub(frame14.c).normalize()
 }
 cv.style.cursor='grabbing';dirty=true
}
function applyHandle(e,r,x,y){
 const h=r.grip,a=by(r.id),d=a.d
 if(h.id[0]==='t'){
 let dist=(x*h.u.x+y*h.u.y)*r.s/h.u.lengthSq()
 dist=e.shiftKey?roundVal(dist*.15):snapValue(dist)
 const p=local(a.b.parent,r.p.clone().addScaledVector(h.axis,dist))
 for(let k of ['x','y','z'])d[k]=roundVal(p[k])
 feedback(e,axes14[h.i]+'　'+dist+' mm')
 }else{
 if(r.prev){
 const cur=polar(e,r)
 if(!cur)return
 r.total+=Math.atan2(h.axis.dot(r.prev.clone().cross(cur)),r.prev.dot(cur))
 r.prev=cur
 }else r.total=(x*r.tangent.x+y*r.tangent.y)*rad
 const delta=e.shiftKey?r.total*.2:r.total,step=e.shiftKey?.1:+$('increment').value
 const degrees=roundVal(Math.round(delta/rad/step)*step)
 const spin=new T.Quaternion().setFromAxisAngle(h.axis,degrees*rad)
 setAngles(d,quat(a.b.parent).invert().multiply(spin).multiply(r.rot))
 feedback(e,axes14[h.i]+'　'+degrees+'°')
 }
 syncPart(a)
}
function syncPart(a){
 updatePose(a);a.b.updateWorldMatrix(true,true);if(stock)syncStock();sense();dirty=true
 for(const k of ['x','y','z','rx','ry','rz']){
 const el=$('prop').querySelector('[data-k="'+k+'"]');if(el)el.value=a.d[k]
 }
}
function feedback(e,text){
 const p=pointer14(e),t=$('hint')
 t.hidden=!text
 if(text){t.style.left=Math.max(5,Math.min(p.x+15,cv.clientWidth-210))+'px';t.style.top=Math.max(6,p.y-40)+'px';t.textContent=text}
}
function surfaceHit(e,skip=0){
 const ignore=skip?new Set(desc(skip)):new Set()
 for(const hit of cursor(e).intersectObject(root,true)){
 let obj=hit.object
 if(!hit.face||obj.userData.beam||obj.material.map||!obj.visible)continue
 while(obj&&!obj.userData.part)obj=obj.parent
 const target=by(obj?.userData.part)
 if(!target||ignore.has(target.d.id)||isSensor(target.d))continue
 let o=hit.object
 while(o!==obj&&o!==target.m)o=o.parent
 const normal=hit.face.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(hit.object.matrixWorld)).normalize()
 if(ray.ray.direction.dot(normal)>0)normal.negate()
 return {target,point:hit.point,normal,follow:o===target.m}
 }
}
function attachment(e,k,id=0){
 if(!Object.hasOwn(types,k)||!isTypeSensor(k)||!$('attach').checked||e.altKey||e.shiftKey)return null
 const hit=surfaceHit(e,id)
 if(!hit)return null
 const {target,normal,point}=hit
 // A reed switch senses the moving magnet from the stationary housing.
 if(k==='mag'&&['rail','lift','tray','weigh','disk','swing','flip'].includes(target.d.k))hit.follow=false
 const inward=k==='mag'||k==='vacuum'
 const direction=normal.clone().multiplyScalar(inward?-1:1)
 const center=point.clone().addScaledVector(normal,inward?3:36)
 const angle=new T.Quaternion().setFromUnitVectors(dirs[2],direction)
 return {parent:target.d.id,follow:hit.follow,center,angle,tip:label(target.d)+(hit.follow?' · 動作端':' · 固定座')}
}
function attachSensor(a,t){
 const anchor=by(t.parent)[t.follow?'m':'b'];if(a.b.parent!==anchor)anchor.add(a.b)
 const d=a.d,p=local(anchor,t.center)
 Object.assign(d,{parent:t.parent,follow:t.follow,x:roundVal(p.x),y:roundVal(p.y),z:roundVal(p.z)})
 setAngles(d,quat(anchor).invert().multiply(t.angle))
 syncPart(a)
}
function hitPiece(e){
 const ray=cursor(e)
 let picked,dist=Infinity
 for(const s of pieces){s.obj.updateWorldMatrix(true,true);const hit=ray.intersectObject(s.obj,true)[0];if(hit&&hit.distance<dist){picked=s;dist=hit.distance}}
 return picked
}
function aimAt(e){
 const stock=hitPiece(e)
 const a=by(sel),hit=surfaceHit(e,sel)
 if(stock&&cursor(e).intersectObject(stock.obj,true).length){
 const v=stock.obj.position.clone().sub(vec(a.b)).normalize()
 if(v.lengthSq()>.1){
 saveState();setAngles(a.d,quat(a.b.parent).invert().multiply(new T.Quaternion().setFromUnitVectors(dirs[2],v)))
 aiming=false;syncPart(a);panel(0);$('lesson').value=9
 }
 return
 }
 if(!hit||!a){msg('請點選工件或機構表面');return}
 const v=hit.point.sub(vec(a.b)).normalize()
 if(v.lengthSq()<.1)return
 saveState();setAngles(a.d,quat(a.b.parent).invert().multiply(new T.Quaternion().setFromUnitVectors(dirs[2],v)))
 aiming=false;syncPart(a);panel(0);$('lesson').value=9
}
