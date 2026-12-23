const players=[human(-.7,gold),human(.7,blue)]
let duo=false,phase=0,shadow=-32,found=new Set(),clues=[],fake=0,bonus=false
const names=['提琴手','卖花人','修表师'],people=[],marks=[]
block(0x58334d,0,-.18,-14,8,.32,37)
block(0x9c4056,0,.01,-14,3.8,.035,37)
for(let k of [-1,1]){
 block(gold,k*1.85,.04,-14,.045,.02,37,true)
 for(let j=0;j<12;j++){
 let z=2-j*3
 block(0x28394d,k*4,1.7,z,.15,3.5,3)
 block(0x498199,k*3.9,2.1,z,.1,1.7,2.6,true)
 block(gold,k*3.8,3.25,z,.18,.1,2.7,true)
 block(0x27566b,k*3,.42,z,1.6,.84,2.4)
 block(0x30748a,k*3.6,1.14,z,.4,1.6,2.4)
 }
}
for(let j=0;j<3;j++){
 let x=j===1?2.35:-2.35,z=-5-j*8
 let p=human(x,[0xd580af,0x43da99,0xb9a1ff][j]);p.position.set(x,.78,z);people.push(p)
 marks.push(block(gold,x,3,z,.32,.32,.32,true))
}
block(0x193447,0,1.9,-30,8,4,.4)
block(0x774634,0,1.5,-29.7,3,3,.2)
block(gold,0,2,-29.5,1.4,.8,.15,true)
block(blue,0,.04,1,4,.05,1.7,true)
const wall=block(red,0,1,-32,6,2,.14,true)
const barriers=[-23,-16,-9,-3].map((z,j)=>block(0xd59148,j%2?1:-1,.48,z,2.15,.96,.6))
const resume=()=>{run=true;keys={};$('pause').hidden=false;$('box').hidden=true;$('map').hidden=false}
function pause(){if(run)dialog('暂停','列车静止了',found.size?[...found].map(j=>names[j]+'　'+clues[j]).join('\n'):'靠近头顶有金色标记的乘客。',[['继续',resume],['重新调查',()=>location.reload()]])}
$('pause').onclick=pause;onblur=pause
onkeydown=e=>{if(e.code==='Escape')pause();else if(run){keys[e.code]=true;if(e.code.startsWith('Arrow'))e.preventDefault()}}
onkeyup=e=>keys[e.code]=false
function start(two){
 duo=two;fake=Math.floor(Math.random()*3)
 clues=names.map((_,j)=>j===fake?'我才是那道回声。':'我是真人。')
 // Only the echo lies. The two real passengers identify the same suspect.
 clues=names.map((_,j)=>'我听见'+names[j===fake?(j+1)%3:fake]+'的声音从广播里传出来，嘴却没有动。')
 dialog('车载广播　/　02','本车实载人数：两人','三位乘客里，有一位是广播伪装的回声，只有它会说谎。靠近三个金色标记，收齐证词后走到车头。\n金色用 WASD，'+(duo?'蓝色用方向键。两人一起抵达车头。':'蓝色自动跟随。')+'按 Esc 查阅证词。',[['推开车厢门',resume]])
}
function trial(){
 dialog('驾驶室　/　录音带','谁是回声？',names.map((v,j)=>v+'　'+clues[j]).join('\n'),names.map((v,j)=>[v,()=>{
 if(j!==fake){dialog('错误指认','那人掏出了自己的车票','“我的声音被偷了一次，你还想拿走我的名字吗？”\n找出被两人同时指认的乘客。',[['重新核对',trial]]);return}
 dialog('回声　/　最后的请求','“你们终于听出我的声音了。”','回声摘下'+v+'的面孔。那是错过列车的你。\n“我一个人在这节车厢里坐了七年。带我走，好吗？”',[['带走录音带 · 追击更快',()=>chase(true)],['切断广播 · 争取时间',()=>chase(false)]])
 }]))
}
function chase(take){
 bonus=take;phase=1;shadow=-32
 players.forEach((p,j)=>p.position.set(j?.7:-.7,0,-27))
 dialog('紧急制动','往回跑！','红色声浪正从车头逼近。按 S 朝屏幕下方跑，左右绕过橙色行李箱，回到车尾的青色地带。'+(duo?'蓝色按 ↓，两个人都要逃出来。':''),[['准备好了',resume]])
}
function finish(){
 try{let memory=JSON.parse(sessionStorage.getItem('drift.memory')||'{}');memory.tape=bonus;sessionStorage.setItem('drift.memory',JSON.stringify(memory))}catch{}
 phase=2
 dialog('第二章　/　完',bonus?'第三个声音':'安静的车厢',bonus?'你把录音带塞进随身听。耳机里，三个人一起唱跑了调。七年来第一次，广播里传来笑声。':'广播终于安静了。你在起雾的玻璃上写下两个人的名字。窗外，有人从另一侧补上了第三个。',[['进入第三章 · 镜中恋人',()=>chapter('hotel')],['尝试另一条路线',()=>chase(!bonus)],['重新调查',()=>location.reload()],['返回标题',()=>chapter('home')]])
}
function tick(dt){
 players.forEach((g,j)=>{
 let p=g.position
 if(j&&!duo){p.z=players[0].position.z;p.x=players[0].position.x+(players[0].position.x>0?-.77:.77);g.rotation.y=players[0].rotation.y;return}
 const [l,h,f,b]=j?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']:['KeyA','KeyD','KeyW','KeyS']
 let x=+!!keys[h]- +!!keys[l],z=+!!keys[b]- +!!keys[f],v=5*dt/(Math.hypot(x,z)||1)
 function free(a,b){return !phase||!barriers.some(m=>Math.abs(a-m.position.x)<1.29&&Math.abs(b-m.position.z)<.55)}
 if(free(p.x+x*v,p.z))p.x=T.MathUtils.clamp(p.x+x*v,-1.98,1.98)
 if(free(p.x,p.z+z*v))p.z=T.MathUtils.clamp(p.z+z*v,-28,1.5)
 if(x||z)g.rotation.y=Math.atan2(x,z)
 p.y=(x||z)?.09*Math.abs(Math.sin(performance.now()/80)):0
 })
 if(!phase){
 let j=people.findIndex((g,j)=>!found.has(j)&&players.slice(0,duo?2:1).some(p=>Math.hypot(p.position.x-g.position.x,p.position.z-g.position.z)<1.6))
 if(j>=0){found.add(j);marks[j].visible=false;dialog('证词　'+found.size+' / 3',names[j],clues[j],[['记下证词',resume]]);return}
 if(found.size===3&&players.every(p=>p.position.z<-26))trial()
 }else{
 shadow+=dt*(bonus?3.65:2.8)
 if(players.some(g=>g.position.z<shadow))dialog('回声吞没了车厢','再快一点','提前看好下一只箱子，交替从两侧绕过。',[['从车头重试',()=>chase(bonus)],['换个决定',()=>chase(!bonus)]])
 else if(players.every(g=>g.position.z>.12))finish()
 }
}
r.setAnimationLoop(ms=>{
 let dt=Math.min(.05,(ms-prev)/1000);prev=ms
 if(run)tick(dt)
 let [a,b]=players.map(p=>p.position.z),mid=(a+b)/2,scale=Math.max(1,1.15/cam.aspect)+Math.abs(a-b)/10
 cam.position.set(0,7*scale,mid+6*scale);cam.lookAt(0,0,mid+(phase?1:-2))
 marks.forEach(m=>m.rotation.y=ms*.003)
 wall.visible=phase===1;wall.position.z=shadow
 barriers.forEach(m=>m.visible=phase===1)
 $('hud').textContent=phase?'无人列车　/　车尾 ↓':'证词 '+found.size+'/3　'+(found.size===3?'前往车头 ↑':'寻找金色标记')
 $('map').textContent='WASD　'+(duo?'方向键　':'')+'Esc 查看笔记'
 r.render(scene,cam)
})
dialog('第二章　/　无人列车','列车上有五个人，为什么只卖了两张票？','零点站渐渐退入黑暗。三位乘客同时抬头，说出了你的名字。',[['单人调查',()=>start(false)],['双人同屏',()=>start(true)]])
