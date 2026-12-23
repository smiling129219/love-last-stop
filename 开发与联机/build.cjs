const fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const three='<script src="./package/build/three.min.js"></script>'
const prologue=read('prologue.html').replace(three,'')
 .replace('<script src="./scene.js"></script>',()=>'<script>'+read('scene.js')+'</script>')
 .replace(/<button class="gold" onclick="location.href=.*?微光/,'<br><small>序章　·　微光</small>')
 .replace('单人体验</button>', '单人体验</button>')
 .replace('<button class="gold" onclick="begin(\'new\')">创建房间 · 现实</button><button onclick="begin(\'demo\')">单人体验</button><br>',`<button class="gold" onclick="begin('demo')">开始游戏 · 微光</button>
 <button onclick="chapter('station')">第一章 · 零点站</button><button onclick="chapter('train')">第二章 · 无人列车</button><button onclick="chapter('hotel')">第三章 · 镜中恋人</button><button onclick="chapter('city')">第四章 · 午夜环城</button><br>
 <small>零点站支持单人和同屏双人</small>
 <details><summary style="cursor:pointer">序章联机 · 需运行 play.cmd</summary><button onclick="begin('new')">创建房间 · 现实</button>`)
 .replace('<div id="err"></div></main>','<div id="err"></div></details></main>')
 .replace("if(n===5){\n $('chapter')",`if(n===5){
 $('swap').hidden=true
 const next=document.createElement('button')
 next.className='gold';next.textContent='登上末班车 · 进入零点站'
 next.onclick=()=>chapter('station')
 $('pad').append(next)
 $('chapter')`)
 .replace('[window.ending]\n',"[window.ending]+'　忽然，口袋里的车票烫了起来。背面多出一行字：“零点站，别接电话。”'\n")
const station=read('station.html').replace(three,'')
 .replace('<a href="./">离开</a>',`<button onclick="chapter('home')">返回标题</button>`)
 .replace(/if\(location.protocol==='file:'\)document.querySelector.*$/m,'')
 .replace("['回到序章',()=>location.reload()]","['回到序章',()=>chapter('home')]")
 .replace('番外　01','第一章　01')
 .replace("['回到检票口',finale]", "[['进入第二章 · 无人列车',()=>chapter('train')]][0],['回到检票口',finale]")
const train=(station.slice(0,station.indexOf('for(let j=0;j<100;j++)'))+
 station.slice(station.indexOf('function human'),station.indexOf('const players='))+
 station.slice(station.indexOf('let state='),station.indexOf('function intro'))+
 read('carriage.js')+'\n</script></html>').replace('<title>零点站','<title>无人列车')
const hotel=(train.slice(0,train.indexOf('const players='))+read('hotel.js')+'\n</script></html>').replace('<title>无人列车','<title>镜中恋人').replace('再进入零点站','再进入镜中恋人')
const city=read('city.html')
const encode=s=>JSON.stringify(s).replace(/</g,'\\u003c')
const html=`<!doctype html><html lang="zh"><meta charset="utf-8"><title>如果我们走散了</title>
<!-- ${read('package/LICENSE')} -->
<script>${read('package/build/three.min.js').replace(/<\/script/gi,'<\\/script')}
</script><script>
function chapter(name){location.hash=name;location.reload()}
const pages=[${encode(prologue)},${encode(station)},${encode(train)},${encode(hotel)},${encode(city)}]
document.write(pages[location.hash==='#city'?4:location.hash==='#hotel'?3:location.hash==='#train'?2:location.hash==='#station'?1:0].replace(/^.*?<meta charset="utf-8">/,''))
</script>`
const assert=require('assert')
assert(prologue.includes('登上末班车')&&prologue.includes('车票烫了')&&prologue.includes('开始游戏'))
for(let page of [prologue,station,train,hotel,city,html]){
 assert(!page.includes('<script src='))
 for(let [,src] of page.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(src)
}
fs.writeFileSync('../如果我们走散了.html',html)

