const http=require('http'),fs=require('fs'),crypto=require('crypto')
const rooms=new Map(),id=()=>crypto.randomBytes(12).toString('hex')
http.createServer(async(q,r)=>{
 try{
 if(q.method==='GET'){
 let file={'/':'../如果我们走散了.html','/station.html':'station.html','/scene.js':'scene.js','/package/build/three.min.js':'package/build/three.min.js','/three.js':'package/build/three.min.js'}[q.url]
 if(typeof file!=='string')return r.end()
 r.setHeader('Content-Type',file.endsWith('js')?'application/javascript':'text/html;charset=utf-8')
 return r.end(fs.readFileSync(__dirname+'/'+file))
 }
 if(q.headers['content-type']!=='application/json')throw 0
 let raw=''
 for await(let b of q){raw+=b;if(raw.length>2048)throw 0}
 let {a,c,k,v}=JSON.parse(raw),s=rooms.get(c),now=Date.now()
 if(a==='new'){
 do{c=String(crypto.randomInt(100000,1000000))}while(rooms.has(c))
 s={keys:[id()],n:0,votes:[null,null],m:[],h:[0,0],c}
 rooms.set(c,s);k=s.keys[0]
 }else if(a==='join'&&s?.keys.length===1){k=id();s.keys.push(k)}
 let i=s.keys.indexOf(k)
 if(i<0)throw 0
 s.time=now
 if(a==='vote'&&s.n<5&&[0,1].includes(v))s.votes[i]=v
 if(a==='solve'&&i===s.n%2&&v===['312','241','4231','1423'][s.n]&&s.n<4)s.n++
 if(a==='say'&&typeof v==='string')s.m=[...s.m.slice(-4),(i?'梦 · ':'灯 · ')+v.slice(0,80)]
 if(s.n===4){
 if(a==='hold')s.h[i]=now
 if(a==='release')s.h[i]=0
 if(s.h.every(t=>now-t<900)){s.start??=now;if(now-s.start>1800)s.n++}else s.start=null
 }
 r.end(JSON.stringify({i,c,k,n:s.n,votes:s.votes,m:s.m,paired:s.keys.length===2,both:!!s.start}))
 }catch{r.end('{}')}
}).listen(process.env.PORT||3210,()=>console.log('http://localhost:'+(process.env.PORT||3210)))
setInterval(()=>{for(let [c,s] of rooms)if(Date.now()-s.time>7200000)rooms.delete(c)},60000)

if(process.argv.includes('--open')){
 for(const list of Object.values(require('os').networkInterfaces()))for(const addr of list)if(addr.family==='IPv4'&&!addr.internal)console.log('LAN http://'+addr.address+':3210')
 setTimeout(()=>require('child_process').execFile('explorer.exe',['http://localhost:3210'],()=>{}),650)
}



