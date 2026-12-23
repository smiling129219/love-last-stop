scene.clear()
scene.background=new T.Color(0x080711);scene.fog=new T.FogExp2(0x0b0812,.062)
scene.add(new T.HemisphereLight(0xb6ccea,0x774456,.85))
const guests=[human(-.65,gold),human(.65,blue)],shade=group()
mesh(shade,cone,0x090510,0,1.34,0,.64,3.2,.64)
mesh(shade,orb,0xcfc4bf,0,2.7,0,.32,.49,.31)
for(let k of [-1,1]){
 mesh(shade,orb,0x07060c,k*.48,1.47,0,.1,1,.13).rotation.z=k*.15
 mesh(shade,orb,red,k*.12,2.76,.29,.035,.025,.04,true)
}
const halo=new T.PointLight(red,9,5);halo.position.y=2;shade.add(halo)
shade.position.z=-28
const beams=guests.map(g=>{
 let lamp=new T.SpotLight(0xffecc2,240,14,.33,.45,1.45)
 lamp.target=group();scene.add(lamp)
 let glow=new T.PointLight(0xffdfa5,5,4);glow.position.y=1.6;g.add(glow)
 let shaft=mesh(scene,cone,0xffe2ad,0,0,0,1,1,1,true)
 shaft.material.transparent=true;shaft.material.opacity=.14;shaft.material.depthWrite=false
 return {lamp,shaft}
})
const rooms=[
 [-1,-4,'401','一张合照','照片里，你们背对镜子。镜子里的人却在笑。相纸背面写着“先左，再右，最后向左”。'],
 [1,-10,'402','七年后的来电','“听好，走廊会重复三次。只有照片背面的路是真的。”听筒传出你此刻的呼吸。'],
 [-1,-16,'403','衣柜里的恋人','“你身边的是谁？我从来没离开过这个衣柜。”柜门被从里面推开了一条缝。'],
 [1,-22,'405','最后一页','日记里每一页都只有七个人名。你用指尖擦去霉斑，第八行浮现了你的笔迹。'],
 [-1,-26,'404','不存在的房间','镜子里的你没有动。它把登记簿翻向你，指着第八行：“你才是我留下的影子。”']]
function label(txt,x,y,z){
 const cv=document.createElement('canvas');cv.width=256;cv.height=80
 const c=cv.getContext('2d');c.fillStyle='#17131c';c.fillRect(0,0,256,80)
 c.textAlign='center';c.fillStyle='#ffdfaf';c.font='bold 49px serif';c.fillText(txt,128,58)
 let m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv)}))
 m.position.set(x,y,z);m.scale.set(1.9,.6,1);scene.add(m);return m
}
block(0x47363b,0,-.13,-14,9,.24,35)
block(0x67162b,0,.01,-14,3.7,.045,35)
let bulbs=[]
for(let k of [-1,1]){
 block(0x432c31,k*4.4,1.85,-14,.2,3.8,35)
 block(0xcf995b,k*1.73,.042,-14,.05,.02,35)
 for(let j=0;j<18;j++){
 let z=2-2*j
 block(0x261922,k*4.17,1.65,z,.32,3.4,.21)
 block(0x63363b,k*4,1,z,.2,.11,2)
 if(j%3===0){
 block(0xffd493,k*3.96,2.5,z,.27,.6,.28,true)
 let b=new T.PointLight(j%2?0xade1ed:0xffb06d,11,6);b.position.set(k*3.6,2.5,z);scene.add(b);bulbs.push(b)
 }
 }
}
const doors=rooms.map(([k,z,num])=>{
 let g=group();g.position.set(k*3.78,0,z)
 mesh(g,cube,0x291723,0,1.48,0,.3,3,1.85)
 mesh(g,cube,0x825547,-k*.18,1.46,0,.13,2.68,1.52)
 mesh(g,orb,gold,-k*.32,1.26,.46,.1,.1,.1,true)
 const tile=block(gold,k*2.86,.07,z,1.44,.06,1.88,true),sign=label(num,k*3.04,2.75,z)
 return {g,tile,sign}
})
block(0x211722,0,2,-31,9,4,.3)
block(0x7b6653,0,1.9,-30.6,5,3.8,.2)
block(0x407080,0,1.9,-30.44,4.7,3.55,.1)
const reflections=[human(-1,gold),human(1,blue),human(0,0xae1638)]
const gates=[-7,-16,-25].map(z=>[-1,1].map(k=>{
 let gate=block(0xd24248,k*1.91,.13,z,3.72,.25,.58,true);gate.visible=false;return gate
}))
let duo=false,phase='search',battery=[100,100],sanity=100,trust=0,seen=new Set(),gate=0,correct=true,real=0,hidden=false,lock=false,ctx,muted=false,beat=0,carry={}
try{carry=JSON.parse(sessionStorage.getItem('drift.memory')||'{}')}catch{}
const fact=typeof carry.tape==='boolean'?(carry.tape?'我们带走了录音带。':'我们切断了广播。'):'我们在旅馆门外捡到了红伞。'
const lie=typeof carry.tape==='boolean'?(carry.tape?'我们切断了广播。':'我们带走了录音带。'):'我们在旅馆门外捡到了蓝伞。'
function sound(freq,duration,pan=0){
 if(!ctx||muted)return
 let a=ctx.createOscillator(),v=ctx.createGain(),p=ctx.createStereoPanner()
 p.pan.value=pan;a.frequency.value=freq;a.type=freq<100?'sine':'triangle'
 a.connect(v).connect(p).connect(ctx.destination)
 v.gain.value=.045;v.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration)
 a.start();a.stop(ctx.currentTime+duration)
}
let mute=document.createElement('button');mute.textContent='静音';mute.onclick=()=>{muted=!muted;mute.textContent=muted?'开声音':'静音'};document.querySelector('footer').prepend(mute)
function alertFace(){
 sound(54,1.6);sound(480,.42)
 const f=document.createElement('div')
 f.style='position:fixed;inset:0;z-index:9;pointer-events:none;background:radial-gradient(ellipse 2% 4% at 44% 42%,#080510 95%,transparent),radial-gradient(ellipse 2% 4% at 56% 42%,#080510 95%,transparent),radial-gradient(ellipse 4% 13% at 50% 60%,#180b16 80%,transparent),radial-gradient(ellipse 15% 42%,#b4a6a0,#23141d 86%,#060409)'
 document.body.append(f);setTimeout(()=>f.remove(),430)
}
function resume(){keys={};run=true;$('box').hidden=true;$('map').hidden=false;$('pause').hidden=false}
function notes(){return [fact,carry.cat?'零点站，你救了汤圆。':'',...Array.from(seen,j=>rooms[j][2]+'　'+rooms[j][4])].filter(Boolean).join('\n')}
function pause(){if(run)dialog('暂停　/　随身笔记','夜班记录',notes(),[['继续',resume],['重新开始本章',()=>location.reload()]])}
$('pause').onclick=pause;onblur=pause
onkeydown=e=>{if(e.code==='Escape')pause();else if(run){keys[e.code]=true;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()}}
onkeyup=e=>keys[e.code]=false
function start(two){
 duo=two;trust=carry.cat?1:0
 try{ctx??=new AudioContext();ctx.resume()}catch{}
 sound(740,.7)
 dialog('登记时间　/　七年前','入住两人，退房一人',fact+'\n金色用 WASD，按住空格照住黑影。'+(duo?'蓝色用方向键，按住回车照明。两人可轮流开灯。':'蓝色自动跟随。')+'\n靠近金色地毯搜房，至少调查两间，再一起走到尽头的镜子。手电在 13 米内自动瞄准，松开缓慢充电。Esc 看笔记。',[['接过房卡',resume]])
}
function investigate(j){
 seen.add(j);battery=[100,100];sanity=Math.min(100,sanity+13)
 let [, ,num,title,text]=rooms[j]
 sound(j===1?830:145,.8)
 let options=[['收好证据，离开',resume]]
 if(j===2){
 alertFace()
 options=[['握紧身边人的手',()=>{trust++;resume()}],['躲进衣柜，屏住呼吸',()=>{shade.position.z=-1;shade.position.x=0;sanity=Math.max(8,sanity-18);trust--;resume()}]]
 }
 if(j===1)options=[['告诉同伴电话内容',()=>{trust++;resume()}],['独自记住',resume]]
 if(j===4){hidden=true;options=[['接过登记簿',resume]]}
 dialog('房间　/　'+num,title,text,options)
}
function identify(){
 phase='mirror';real=Math.random()<.5?0:1
 let lines=['左边','右边'].map((name,j)=>name+'：“'+(j===real?fact:lie)+'”').join('\n')
 let opts=[0,1].map(j=>[j?'相信右边':'相信左边',()=>{correct=j===real;escapeRun()}])
 if(hidden)opts.push(['在第八行签字',()=>finish(3)])
 opts.push(['不牵任何人，独自离开',()=>finish(2)])
 dialog('镜前　/　只有一位是真的','两只手同时伸向你',lines+(trust>0?'\n你们约好的暗号响了两下，来自'+(real?'右边。':'左边。'):'')+(sanity<40?'\n镜子低语：“千万别信自己的记忆。”':''),opts)
}
function escapeRun(){
 phase='escape';gate=0;shade.position.set(0,0,2.5)
 guests.forEach((p,j)=>p.position.set(j?.65:-.65,0,0))
 dialog('第三次敲门　/　别回头','影子冲出了镜子','手电失效。向前跑，越过三道红线，按顺序从左、右、左通过。'+(duo?'两人都要站对边。':'蓝色跟随你。')+'不要停下。',[['跑！',resume]])
}
function finish(j){
 phase='end'
 const titles=['十指相扣','替代品','独活','第八位客人']
 dialog('第三章　/　完',titles[j],['门外下着雨。你们数着彼此的指节，十根，一根也没少。\n正在统计逃脱人数……','牵着你的手没有脉搏。身后的镜子里，真正的恋人还在拍门。','退房名单上只剩你的名字。电梯门合上前，有人从里面按住了开门键。','你签下名字。镜外的两个人走了。七年来，你第一次看清自己一直站在玻璃的这一边。'][j],[['进入第四章 · 午夜环城',()=>chapter('city')],['重新调查',()=>location.reload()],['返回标题',()=>chapter('home')]])
 if(j===0)setTimeout(()=>{$('body').textContent+='\n逃脱人数：3 人。';sound(58,2)},3000)
}
function fail(reason){
 alertFace()
 dialog('房号　/　000','又回到了登记台',reason,[[phase==='escape'?'重试追逐':'保留证据重试',()=>{
 if(phase==='escape')return escapeRun()
 shade.position.set(0,0,-28);sanity=100;battery=[100,100];guests.forEach((p,j)=>p.position.set(j?.65:-.65,0,0));resume()
 }],['重新开始',()=>location.reload()]])
}
function tick(dt){
 time+=dt
 const hunt=phase==='search'
 guests.forEach((p,j)=>{
 let a=p.position
 if(j&&!duo){a.copy(guests[0].position);a.x+=a.x>0?-.72:.72;p.rotation.y=guests[0].rotation.y;return}
 let [l,h,f,b]=j?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']:['KeyA','KeyD','KeyW','KeyS']
 let dx=+!!keys[h]- +!!keys[l],dz=+!!keys[b]- +!!keys[f],v=dt*(hunt?4.1:5.6)/(Math.hypot(dx,dz)||1)
 a.x=T.MathUtils.clamp(a.x+dx*v,-3,3);a.z=T.MathUtils.clamp(a.z+dz*v,-29,1)
 if(dx||dz)p.rotation.y=Math.atan2(dx,dz)
 a.y=(dx||dz)?.075*Math.abs(Math.sin(time*12)):0
 })
 const m=shade.position,ps=guests.slice(0,duo?2:1).map(p=>p.position)
 let near=ps.reduce((a,b)=>a.distanceTo(m)<b.distanceTo(m)?a:b),dist=m.distanceTo(near)
 lock=false
 beams.forEach(({lamp,shaft},j)=>{
 let p=guests[j].position,on=hunt&&j<ps.length&&keys[j?'Enter':'Space']&&battery[j]>0
 battery[j]=T.MathUtils.clamp(battery[j]+dt*(on?-12:keys[j?'Enter':'Space']?0:5),0,100)
 lamp.visible=shaft.visible=!!on
 if(on){
 lamp.target.position.copy(m);lamp.target.position.y=1.4;lamp.position.copy(p);lamp.position.y=1.25
 const d=m.distanceTo(p)
 if(d<=13)lock=true
 let dir=m.clone().sub(lamp.position);dir.y=.1;dir.normalize()
 shaft.position.copy(lamp.position).addScaledVector(dir,d/2)
 shaft.scale.set(d*.12,d,d*.12);shaft.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.negate())
 }
 })
 if(time>beat){sound(dist<6?67:104,.4,Math.sign(m.x-near.x)*.7);beat=time+(dist<6?.39:.92)}
 if(hunt){
 if(!lock){m.x+=(near.x-m.x)*dt*1.8/Math.max(dist,.5);m.z+=(near.z-m.z)*dt*1.8/Math.max(dist,.5)}
 if(dist<.88)return fail('它摸到了你的肩。用手电照住它，再从另一侧绕开。')
 sanity=Math.max(0,sanity-dt*(dist<5&&!lock?7:1))
 if(!sanity)return fail('理智耗尽。调查新房间可以恢复理智和电量。')
 let j=rooms.findIndex(([k,z],j)=>!seen.has(j)&&(j!==4||seen.size>=4)&&ps.some(p=>Math.abs(p.z-z)<1.12&&k*p.x>2))
 if(j>=0)return investigate(j)
 if(seen.size>=2&&ps.every(p=>p.z<-27.4))return identify()
 }else{
 m.z-=dt*3.2
 if(ps.some(p=>p.z>=m.z-.28))return fail('影子追上了你。')
 if(gate<3&&ps.every(p=>p.z< -7-9*gate)){
 if(ps.some(p=>p.x*(gate===1?1:-1)<.12))return fail('穿错了门。三道门依次靠左、靠右、靠左。')
 gate++;sound(520,.25)
 }
 if(gate===3)return finish(correct?0:1)
 }
}
r.setAnimationLoop(ms=>{
 let dt=Math.min(.05,(ms-prev)/1000);prev=ms
 if(run)tick(dt)
 const [a,b]=guests.map(p=>p.position.z),mid=(a+b)/2,scale=Math.max(1,1.25/cam.aspect)+Math.abs(a-b)/10
 cam.position.set(0,5.3*scale,mid+5.4*scale);cam.lookAt(0,.8,mid-3.6)
 bulbs.forEach((l,j)=>l.intensity=9+4*Math.sin(ms*.002+j))
 shade.rotation.y=shade.position.z>mid?Math.PI:0;halo.color.setHex(lock?blue:red)
 doors.forEach(({g,sign,tile},j)=>{g.visible=sign.visible=j!==4||seen.size>=4;tile.visible=g.visible&&!seen.has(j)&&phase==='search'})
 reflections.forEach((g,j)=>{g.position.set(j===2?0:guests[j].position.x*.64,0,-30);g.visible=phase!=='escape'&&(j!==2||seen.size>=2);g.rotation.y=j===2?0:Math.sin(ms*.001)*.5})
 gates.forEach((pair,j)=>pair.forEach(g=>g.visible=phase==='escape'&&gate<=j))
 $('hud').textContent=phase==='escape'?'快跑　左 → 右 → 左　'+gate+'/3':'镜中恋人　证据 '+seen.size+'/5　理智 '+Math.ceil(sanity)+'　电量 '+battery.slice(0,duo?2:1).map(Math.ceil).join(' / ')+'　信任 '+trust
 $('map').textContent=phase==='escape'?'向前跑 · W / ↑':(lock?'已照住它！':shade.position.z>mid?'它在背后！':'按住空格照明'+(duo?' / 回车':''))+'　'+(seen.size<2?'靠近金色地毯':seen.size===4?'404 出现了':'前往尽头的镜子')+'　Esc 笔记'
 r.render(scene,cam)
})
dialog('第三章　/　心理恐怖 · 突然惊吓与音效','镜中恋人','旅馆前台没有人。登记簿上是你们的名字。\n笔迹很新，墨水却已经干了七年。',[['单人探索',()=>start(false)],['同屏双人',()=>start(true)]])
