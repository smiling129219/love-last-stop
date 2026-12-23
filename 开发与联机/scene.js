let world=()=>{}
;(()=>{
const T=THREE,r=new T.WebGLRenderer({antialias:true}),s=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,150)
document.body.append(r.domElement)
onresize=()=>{r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.position.z=Math.max(11,9.6/cam.aspect);cam.updateProjectionMatrix()}
onresize()
cam.position.set(0,3.5,11);cam.lookAt(0,2,0);onresize()
let actor,mate,dream,stage,dust,moon,keys={}
addEventListener('keydown',e=>keys[e.key]=true)
addEventListener('keyup',e=>keys[e.key]=false)
const ball=new T.SphereGeometry(1,24,16),box=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,9)
function obj(g,color,x,y,z,w,h=w,d=w,parent=s,lit=false){
 let m=new T.Mesh(g,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.7}))
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
function glow(x,y,z,color,size){
 let a=document.createElement('canvas');a.width=a.height=128
 let p=a.getContext('2d'),g=p.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'white');g.addColorStop(1,'transparent');p.fillStyle=g;p.fillRect(0,0,128,128)
 let m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(a),color,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false}))
 m.position.set(x,y,z);m.scale.setScalar(size);s.add(m)
}
function person(x,color){
 let p=new T.Group();s.add(p);p.position.set(x,0,1)
 obj(cone,color,0,.65,0,.44,1.12,.44,p)
 obj(ball,0xffd6ab,0,1.26,0,.34,.36,.33,p)
 obj(ball,0x30213d,0,1.41,-.07,.39,.33,.38,p)
 for(let j of [-1,1]){
 obj(ball,0x251835,j*.12,1.24,.31,.035,.05,.03,p)
 obj(ball,0x30213d,j*.16,.12,0,.11,.14,.16,p)}
 obj(ball,0xffbd62,0,.97,0,.32,.1,.31,p)
 return p
}

let cast=[],letter,excited=[0,0]
function visitors(){
 cast=[0,1].map(id=>{
 const g=new T.Group();s.add(g)
 function part(geo,col,x,y,z,w,h=w,d=w){return obj(geo,col,x,y,z,w,h,d,g,true)}
 const fur=id?0xff9845:0xfff5df
 part(ball,fur,0,0,0,.41,.35,.32)
 part(ball,id?0x394d82:fur,0,-.38,0,.29,.32,.23)
 for(let k of [-1,1]){
 if(!id){
 part(cone,fur,k*.26,.31,0,.17,.39).rotation.z=-k*.24
 part(cone,0xffa8aa,k*.26,.31,.08,.09,.23)
 }else part(ball,0xffd494,k*.34,-.27,0,.2,.1,.09)
 part(ball,0x231b34,k*.145,.02,.31,.034,.055,.025)
 part(ball,0xff9986,k*.232,-.065,.27,.06,.03,.022)
 }
 part(ball,id?0xffde65:0xd97d85,0,-.065,.33,.063,.038,.05)
 if(id){
 part(ball,0x253052,0,.32,0,.42,.17,.31)
 part(box,0x456691,0,.25,.2,.82,.06,.33)
 part(ball,0xffdf7a,0,.36,.295,.066)
 }else part(ball,0xe65052,0,-.29,.03,.31,.069,.28)
 part(ball,0xffce57,0,-.32,.3,.064)
 const hit=part(box,0xffffff,0,0,0,1.16,1.45,.85)
 hit.material.visible=false;hit.userData.p={npc:id}
 return {g,hit}
 })
 letter=new T.Group();s.add(letter)
 obj(box,0xffecba,0,0,0,.57,.36,.03,letter,true)
 obj(ball,0xe65254,0,0,.03,.073,.073,.03,letter,true)
 window.bounce=id=>{excited[id]=performance.now()}
}
let pieces=[],target=null,active=false,started=0,hover=null,last=0
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
function hit(e){
 ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam)
 return ray.intersectObjects(pieces.concat(cast).map(p=>p.hit),false)[0]?.object.userData.p
}
r.domElement.onpointermove=e=>{
 hover=hit(e)
 r.domElement.style.cursor=hover?'pointer':'default'
}
r.domElement.onpointerdown=e=>{
 let item=hit(e)
 if(item?.npc!=null){talk(item.npc);return}
 if(!pieces.length)return
 if(item){
 if(!active){started=performance.now();return}
 target={x:item.group.position.x,z:.35,item}
 }else{
 let point=ray.ray.intersectPlane(plane,new T.Vector3())
 if(point)target={x:T.MathUtils.clamp(point.x,-3,3),z:T.MathUtils.clamp(point.z,-1.7,2)}
 }
}
function createPiece(j){
 const g=new T.Group(),color=[0xffad65,0x65ffdf,0xff85bf,0xa8afff][j-1]
 g.position.set((j-2.5)*1.66,2.38,1);s.add(g)
 const part=(geo,c,x,y,w,h,d=w)=>obj(geo,c,x,y,0,w,h,d,g,true)
 const ring=part(new T.TorusGeometry(.62,.012,6,56),color,0,0,1,1)
 const core=part(ball,color,0,0,.18,.18)
 if(stage===0){
 if(active){part(cone,color,0,.19,.41,.56);part(box,0xfadba1,0,-.24,.05,.43);part(ball,0xffcd90,0,-.43,.3,.055)}
 else for(let a=0;a<4;a++)part(cone,color,Math.sin(a*Math.PI/2)*.23,Math.cos(a*Math.PI/2)*.23,.14,.45).rotation.z=-a*Math.PI/2
 }else if(stage===1){
 if(active){part(box,0xb59681,0,.78,.015,1.3);part(cone,color,0,.1,.35,.58);part(ball,0xffefd1,0,-.29,.09,.09);part(box,color,0,-.43,.1,.22)}
 else {part(cone,color,0,.16,.22,.45);core.scale.set(.22,.24,.22)}
 }else if(stage===2){
 part(box,0x85dfae,0,-.24,.035,.44)
 part(ball,0x72c59b,.12,-.26,.16,.06).rotation.z=.6
 for(let a=0;a<6;a++)part(ball,color,Math.sin(a*1.047)*.24,Math.cos(a*1.047)*.24,.13,.13)
 core.material.color.setHex(0xffdf8a)
 }else{
 part(box,color,0,0,.48,.85,.12)
 part(box,0x372452,.1,.23,.16,.38,.24)
 core.position.set(0,-.2,.09);core.scale.setScalar(.09);core.material.color.setHex(0xfff9d6)
 }
 const hit=part(box,0xffffff,0,0,1.36,1.44,.85)
 hit.material.visible=false
 const p={group:g,hit,ring,core,j,time:-5000}
 hit.userData.p=p;pieces.push(p)
}
world=(which,num)=>{
 pieces=[];target=hover=null;started=performance.now();active=which===num%2

 s.traverse(o=>{if(o.material){o.material.map?.dispose();o.material.dispose()}if(o.isPoints||o.geometry?.isTorusGeometry)o.geometry.dispose()})
 cast=[];letter=null;s.clear();dream=which||num>=4;stage=num
 let bg=dream?0x292457:0x392439
 s.background=new T.Color(bg);s.fog=new T.FogExp2(bg,.034)
 s.add(new T.HemisphereLight(dream?0xb5ccff:0xffd899,0x76508f,1.65))
 let light=new T.PointLight(dream?0x81ebff:0xff963d,85);light.position.set(2,3,0);s.add(light)
 let pos=[]
 for(let j=0;j<1800;j++)pos.push(Math.random()*48-24,Math.random()*17,Math.random()*30-26)
 dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)),new T.PointsMaterial({color:0xffefcd,size:.048}));s.add(dust)
 moon=obj(ball,0xffebce,3,5,-10,2,2,2,s,true);glow(3,5,-9,0xffb9a2,12)
 if(dream){
 for(let j=0;j<42;j++){
 let x=Math.random()*44-22,z=-6-Math.random()*18
 obj(cone,0x63549b,x,-3,z,4,4+Math.random()*10,4)
 }
 obj(ball,0x385677,0,-1,0,6,1,5)
 for(let j=0;j<30;j++){
 let x=(j%2?1:-1)*(4+Math.random()*6),z=Math.random()*9-7
 for(let t=0;t<3;t++)obj(cone,[0x224164,0x305c79,0x557b99][t],x,t*.88,z,1.3-t*.24,3)
 }
 for(let j=0;j<90;j++){
 let x=Math.random()*10-5,z=Math.random()*5-2
 if(Math.abs(x)<2)continue
 obj(ball,num>=3?0xff9dcc:0x77ffed,x,.1,z,.055,.14,.055,s,true)
 }
 if(num>=3)for(let j=0;j<17;j++)obj(box,0x92cabc,1,0,-3-j*.5,2,.15,.43)
 }else{
 for(let j=-10;j<=10;j++)obj(box,j%2?0x834636:0x98543d,j,-.12,0,.99,.23,16)
 for(let j of [-1,1])obj(box,0x763f40,j*7,3,-5,8,9,.3)
 for(let j of [-3,0,3])obj(box,0x412235,j,3,-5,.16,9,.4)
 for(let j of [0,3,6])obj(box,0x412235,0,j,-5,6,.16,.4)
 obj(ball,0xa34844,0,0,0,3,.055,2)
 obj(box,0x633026,2,.68,-2,3,.2,1.6)
 for(let j of [1,3])obj(box,0x542635,j,.33,-2,.2,.66,.9)
 for(let j=0;j<5;j++)obj(box,j%2?0x577279:0xb77547,1,.85+j*.15,-2,.9,.14,.6).rotation.y=j*.24
 }
 obj(box,0x653538,2.6,1,-2,.12,2,.12)
 obj(cone,0xffcd80,2.6,2.1,-2,.58,1,.58,s,true)
 glow(2.6,2,-1.6,0xffa652,4)
 if(document.getElementById('home').hidden)visitors()
 actor=person(num>=4?-2:0,which?0x62ccd6:0xff6655)
 mate=num>=4?person(2,0x62ccd6):null
 if(num<4&&document.getElementById('home').hidden){
 for(let j=1;j<=4;j++)createPiece(j)
 window.sceneReady=true
 }
 if(num>=4)glow(0,1,0,0xff9d77,6)
}
world(1,0)
r.setAnimationLoop(ms=>{
 let t=ms*.001,dt=Math.min(.06,(ms-last)/1000);last=ms
 if(letter){
 const result=stage===5?window.ending:0
 cast.forEach(({g},id)=>{
 let jump=Math.max(0,1-(performance.now()-excited[id])/620)
 g.position.set((id?1:-1)*(result===1?1.25:1.6),4.05+.08*Math.sin(t*2+id)+.32*Math.sin(jump*Math.PI),.3)
 g.rotation.z=.09*Math.sin(t*2+id)+jump*.4
 })
 letter.position.set(Math.sin(t*1.6)*(result===1?0:1),3.88+.17*Math.cos(t*3.2),.55)
 letter.rotation.z=.17*Math.sin(t*3)
 if(result===2)letter.rotation.y=t*3
 }
 const pattern=['312','241','4231','1423'][stage]||''
 let tick=(performance.now()-started)/850%(pattern.length+1.6)
 for(const o of pieces){
 const cue=!active&&+pattern[Math.floor(tick)]===o.j&&tick%1<.7
 const pulse=cue?1:Math.max(0,1-(performance.now()-o.time)/750)
 const selected=hover===o||target?.item===o
 o.group.scale.setScalar(1+pulse*.22+(selected?.09:0))
 o.group.position.y=2.38+.045*Math.sin(t*2+o.j)+pulse*[.19,.04,.28,-.24][stage]
 o.group.rotation.z=stage===1?Math.sin(t*13)*pulse*.45:0
 o.ring.material.color.setHex(pulse>0||selected?0xffffff:0x9684a0)
 o.ring.scale.setScalar(1+pulse*.42)
 o.core.material.opacity=1
 o.group.children.forEach(m=>{m.material.transparent=true;m.material.opacity=active||pulse>0||selected?1:.32})
 }

 dust.position.y=dream?Math.sin(t*.45)*.55:-(t*3%10)
 moon.position.y=5+.18*Math.sin(t)
 let p=actor.position
 if(stage<4){
 if(keys.ArrowRight||keys.ArrowLeft||keys.ArrowDown||keys.ArrowUp)target=null
 if(target){
 let dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz)
 if(d<.09){
 let o=target.item;target=null;actor.rotation.y=0
 if(o){o.time=performance.now();press(o.j)}
 }else{
 let step=Math.min(1,dt*5/d);p.x+=dx*step;p.z+=dz*step;actor.rotation.y=Math.atan2(dx,dz)
 }
 }
 p.x=T.MathUtils.clamp(p.x+((+!!keys.ArrowRight)-(+!!keys.ArrowLeft))*.055,-3,3)
 p.z=T.MathUtils.clamp(p.z+((+!!keys.ArrowDown)-(+!!keys.ArrowUp))*.055,-2,2)
 }else if(stage===5){p.x+=(-.31-p.x)*.03;mate.position.x=-p.x;actor.rotation.y=1;mate.rotation.y=-1;dust.rotation.y=t*.12}
 p.y=target?.13*Math.abs(Math.sin(t*12)):.04*Math.sin(t*2)
 r.render(s,cam)
})
})()
