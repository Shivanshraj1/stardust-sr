
for(let j=0;j<115;j++){let s=document.createElement('i'),n=Math.random()*2+.5;s.style.cssText='width:'+n+'px;height:'+n+'px;top:'+Math.random()*100+'%;left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*5+'s';stage.append(s)}
gate.onsubmit=async e=>{e.preventDefault();btn.disabled=true;msg.value='Checking your pass…';try{
let res=await fetch('/backstage-reel.bin');if(!res.ok)throw Error();let a=new Uint8Array(await res.arrayBuffer()),c=crypto.subtle,k=await c.importKey('raw',new TextEncoder().encode(pin.value.toUpperCase()),'PBKDF2',false,['deriveKey']),key=await c.deriveKey({name:'PBKDF2',salt:a.slice(0,16),iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['decrypt']),data=await c.decrypt({name:'AES-GCM',iv:a.slice(16,28)},key,a.slice(28));

let view=new DataView(data),offset=0,urls=[]
while(offset<data.byteLength){let n=view.getUint32(offset);offset+=4;urls.push(URL.createObjectURL(new Blob([data.slice(offset,offset+n)],{type:urls.length===8?'video/mp4':'image/webp'})));offset+=n}
v.src=urls.pop();v.controls=false
const preload=urls.map(src=>{let im=new Image();im.src=src;return im})
await Promise.all(preload.map(im=>im.decode()))

let frames=[[693,137,180,510],[1152,206,84,642],[1152,190,87,756],[1152,478,54,642],[1152,298,100,588],[1152,179,128,690],[1152,333,353,450],[1152,349,283,552]]
for(let j of [0,1,7,3,2,6,4,5]){
 let [w,x,y,width]=frames[j],el=document.createElement('span')
 el.style.backgroundImage='url('+urls[j]+')';el.style.backgroundSize=(100*w/width)+'% auto';el.style.backgroundPosition=(100*x/(w-width))+'% '+(100*y/(1536-width*4/3))+'%'
 deck.append(el);cards.push(el)
}
draw();stage.className='go';gate.inert=true;setTimeout(()=>startFilm(),1250)
}catch(err){msg.value=err.name==='OperationError'?'That code didn’t match. Try again.':'Couldn’t load the film. Please retry.';pin.select()}finally{btn.disabled=false}}

let cards=[],raf
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const strokes=[...ink.children].map(p=>{
 let length=p.getTotalLength();p.style.strokeDasharray=length+' '+length
 return {p,length}
})
const titleEl=deck.querySelector('strong'),beat=60/98
function sign(t){
 signature.style.opacity=1-ease((t-4.12)/.74)
 if(t>4.9)return
 const times=[.42,1.03,3.36,3.72,4.09]
 let tip
 strokes.forEach(({p,length},i)=>{
 let u=clamp((t-times[i])/(times[i+1]-times[i]))
 p.style.strokeDashoffset=length*(1-u)
 if(t>=times[i]||!i)tip=p.getPointAtLength(length*u)
 })
 let enter=1-ease(t/.42),exit=ease((t-4.09)/.54)
 hand.style.opacity=reduce?0:1-exit
 hand.setAttribute('transform','translate('+(tip.x+410*enter+260*exit)+' '+(tip.y+235*enter+210*exit)+') rotate('+(Math.sin(t*8)*3)+')')
}
function draw(){
 let t=v.currentTime,b=t/beat,out=t>19,hero=b>=42
 sign(t)
 deck.style.opacity=out?ease((t-20.62)/.69):1-ease((t-10.78)/.58)
 deck.classList.toggle('hero',hero)
 deck.style.setProperty('--green',hero?1:0)
 screenV.classList.toggle('finish',b>=43)
 let leaf=clamp((b-40.55)/2.9)
 frond.style.display=leaf>0&&leaf<1?'block':'none'
 frond.style.transform='translate3d(-50%,-50%,0) translateX('+((leaf-.5)*(reduce?0:340))+'vmax) rotate('+(-52+leaf*84)+'deg)'
 frond.style.opacity=reduce?Math.sin(Math.PI*leaf):1
 if(t<11.45||t>20.5){
 let phase=out?b-34:b-8,spin=out?2:4,start=out?4:0,n=out?3:4,
 at=start-1-(out?4:9)*(1-clamp((phase+.95)/(spin+.55)))**1.45,
 from=out?36:12,step=out?1.6:1.5,
 u=(b-from)/step,front=Math.max(0,Math.min(n-1,Math.floor(u+.06))),
 glow=.032*Math.exp(-6*(b%1))
 count.textContent=hero?'':b<7.8?'30 DEC':u<-.15?'✦   PARIKSHIT   ✦':'0'+(start+front+1)+'   /   08'
 let show=ease((phase+.96)/1.03)
 cards.forEach((el,i)=>{
 let age=b-from-(i-start)*step,d=((i-at+84)%8)-4,r=Math.abs(d)
 let opacity=show*clamp(1-.45*r)*(1-ease((u+.19)/.72)),z=8-Math.floor(r*2),x=d*80,y=r*4,scale=1-r*.09+glow,angle=d*5,tilt=-d*26
 if(hero){
 opacity=i===7?1:0;x=y=tilt=angle=0;scale=1+.025*ease((b-42)/6);z=12
 }else if(i>=start&&i<start+n&&age>=-.56){
 let drop=1-ease((age+.56)/.56),settle=Math.max(0,age)
 opacity=ease((age+.56)/.38)
 z=12+i;x=drop*15;y=-drop*35;tilt=-drop*17
 angle=[-7,5,-4,2,-6,6,-2][i]+drop*11
 scale=1+drop*.54-.047*Math.exp(-settle*6)*Math.sin(settle*13)+.015*ease(settle)
 }
 el.style.opacity=opacity
 if(opacity<=0)return
 el.style.zIndex=z
 el.style.transform=reduce?'none':'translate3d('+x+'%,'+y+'%,0) rotateY('+tilt+'deg) rotateZ('+angle+'deg) scale('+scale+')'
 })
 }
 flare.style.opacity=.28*Math.max(0,...[13.43,16.43,19.03].map(q=>1-Math.abs(q-t)*5))
 cancelAnimationFrame(raf);if(!v.paused)raf=requestAnimationFrame(draw)
}
function startFilm(){v.play().catch(()=>{sound.textContent='▶';v.controls=true})}
v.onplay=()=>{sound.textContent='Ⅱ';draw()};v.onpause=()=>{sound.textContent='▶';draw()}
sound.onclick=()=>v.paused?startFilm():v.pause()
v.onclick=sound.onclick;v.onended=()=>{draw();screenV.className='finish end'};again.onclick=()=>{screenV.className='';v.currentTime=0;draw();startFilm()}
