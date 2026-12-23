const $=id=>document.getElementById(id), C=document.querySelector('canvas'),g=C.getContext('2d'),pi=Math.PI,rand=Math.random
let W,H,D,px,person,link,photo,grid=[],start=null,clock=null,rec=null,cue=false,toast
const msg=t=>{$('status').textContent=t;clearTimeout(toast);toast=setTimeout(()=>$('status').textContent='',4200)}
function resize(){if(rec)return;px=Math.min(2,1200/innerWidth,1800/innerHeight);C.width=Math.round(innerWidth*px/2)*2;C.height=Math.round(innerHeight*px/2)*2;W=C.width;H=C.height;D=Math.min(W,H)}
resize();window.onresize=resize
const ease=a=>(a=Math.max(0,Math.min(1,a)),a*a*(3-2*a))
let mx=0,my=0,rx=0,ry=0,points=[],letters=[],dots=[]
const stars=Array.from({length:650},()=>[rand(),rand(),rand()*6,rand()])
for(let i=0;i<5400;i++){
 let a=rand()*2*pi,r=rand()**.79,q=rand()**.32,b=i%4*pi/2+r*5+(rand()+rand()-1)*.78
 let k=i%6,f=a+.54*k,rad=(.14+.146*k)*(.83+.17*Math.cos(5*a))+rand()*.017
 let x=rad*Math.cos(f),y=rad*Math.sin(f)*.60-.32+.14*rad
 if(i<750){let j=rand();x=.08*Math.sin(j*3.6);y=j*1.3-.32;if(i<360){x=(i%2?1:-1)*.46*j+.06;y=.65-.36*j+Math.sin(pi*j)*(rand()-.5)*.31}}
 points.push([q*Math.sin(a)**3,-q*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16,r*Math.cos(b),r*Math.sin(b),x,y,rand(),(rand()+rand()-1)*.13])
}
function glow(x,y,r,color){
 let z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,color);z.addColorStop(1,'transparent');g.fillStyle=z;g.fillRect(x-r,y-r,2*r,2*r)
}
function sky(t){
 rx+=(mx-rx)*.045;ry+=(my-ry)*.045
 g.fillStyle='#070813';g.fillRect(0,0,W,H)
 glow(W*.29,H*.48,D*.88,'#342053');glow(W*.92,H*.08,D*.8,'#201637')
 g.fillStyle='#ffeaff'
 for(let [x,y,a,z] of stars){g.globalAlpha=.44+.33*Math.sin(t*1.3+a);let l=(.35+z)*px;let X=x*W+rx*z*24,Y=y*H+ry*z*20+5*Math.sin(t+a);g.fillRect(X,Y,l,l);if(z>.975){g.fillRect(X-3*l,Y,7*l,.5*l);g.fillRect(X,Y-3*l,.5*l,7*l)}}
 g.globalAlpha=1
}
function nameShape(){
 letters=Array.from(person.toUpperCase().replace(/\s/g,''));dots=[]
 let c=surface(1000,200),p=c.getContext('2d');p.fillStyle='white';p.textAlign='center';p.font='bold 152px Georgia,serif';p.fillText(person,500,150,960)
 let d=p.getImageData(0,0,1000,200).data
 for(let y=0;y<200;y+=2)for(let x=0;x<1000;x+=2)if(d[(y*1000+x)*4+3]>100)dots.push([(x-500)/500,(y-100)/500])
 if(noName)dots=[];if(!dots.length)dots=[[0,0]]
}
function galaxy(t,cx,cy,r,idle=false){
 let h=idle?1:ease((t-3.05)/1.8),m=idle?1:ease((t-5.7)/1.65),n=idle?0:ease((t-8.5)/1.65),out=idle?0:ease((t-11)/1.2)
 let A=t*(idle?.14:.78)+rx*.7,cs=Math.cos(A),sn=Math.sin(A),tilt=(idle?1.1:.85+.46*Math.sin(t*1.7))+ry*.55
 g.save();g.translate(cx,cy);g.rotate((-.33+rx*.18)*m*(1-n));g.globalCompositeOperation='lighter'
 g.globalAlpha=m*(1-n);glow(0,0,r*.75,'#643495')
 g.save();g.scale(1,.32);glow(0,0,r*1.08,'#be568d');glow(0,0,r*.48,'#ffb277');glow(0,0,r*.17,'#fffcde');g.restore()
 for(let i=0;i<points.length;i++){
 let [hx,hy,u,v,fx,fy,z,depth]=points[i],d=dots[i%dots.length]||[0,0]
 let y=u*sn+v*cs,Z=y*Math.sin(tilt)+depth,scale=1/(1-.32*Z)
 let pulse=.78+.05*Math.sin(t*5)
 let X=(((d[0]*(1-h)+hx*h*pulse)*(1-m)+(u*cs-v*sn)*scale*m)*(1-n)+fx*n)
 let Y=(((d[1]*(1-h)+hy*h*pulse)*(1-m)+(y*Math.cos(tilt)+depth)*scale*m)*(1-n)+fy*n)
 let l=Math.max(1,r*(.0015+z**3*.006)*scale)
 g.fillStyle=n>.45?(i<750?'#48d7ad':z>.74?'#ffc7ad':'#ff5386'):m>.5?(z>.78?'#fff1da':i%3===1?'#ff779f':i%3===2?'#b66bff':'#869eff'):z>.66?'#ffe5c9':'#ff638d'
 g.globalAlpha=(.29+.65*z)*(1-out)*(idle?1:ease((t-1.9)/.72))
 const depthScale=idle?1:1+.19*depth*Math.cos(t*2)
 g.fillRect(X*r*(1+out*2)*depthScale,Y*r*(1+out*2)*depthScale,l,l)
 }
 g.restore()
}
function intro(t){
 galaxy(t,W/2,H*.48,D*.46)
 if(t<3.5){
 let q=ease((t-.18)/.82),fade=1-ease((t-2)/.8)
 g.save();g.globalAlpha=q*fade;g.textAlign='center';g.font='bold '+D*.14+'px Georgia,serif';g.fillStyle='#fff0da';g.shadowBlur=30;g.shadowColor='#ff86be';g.fillText(person,W/2,H*.48+D*(.046+(1-q)*.08),D*.88)
 g.globalAlpha=fade;g.font=D*Math.min(.044,1.26/letters.length)+'px Georgia,serif';g.fillStyle='#ffb2cb'
 let count=Math.floor(ease((t-.74)/1.17)*letters.length)
 g.fillText(letters.slice(0,count).join(' + '),W/2,H*.48+D*.19,D*.9);g.restore()
 }
}
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5})
function idle(t){
 const el=document.getElementById('intro')
 if(el&&!$('make').hidden){
 let b=el.getBoundingClientRect(),small=innerWidth<=790
 galaxy(t,(b.left+b.width*.5)*px,(b.top+b.height*(small?.58:.59))*px,Math.min(b.width*.51,b.height*.33)*px,true)
 }else galaxy(t,W*.5,H*.48,D*.73,true)
}
// Keep the bright core above the name, even after playback ends.
function closingSky(t, progress) {
 const radius = Math.min(D * .49, H * .31)
 galaxy(t, W / 2, H * .245, radius * progress, true)
}
function title(s, y, alpha) {
 g.save()
 g.globalAlpha = alpha
 g.font = 'italic ' + D * .096 + 'px "Playfair Display", Georgia, serif'
 g.textAlign = 'center'
 g.fillStyle = '#ffb1cd'
 g.fillText(s, W / 2, H * y, W * .86)
 g.restore()
}
let noName=false,opening=8
function finale(t){
 let k=ease(t/2.5),size=Math.min(W*.86/96,H*.68/144)*(1+.04*Math.sin(t*.53))
 let leave=ease((t-12.3)/2.3)
 if(leave<1){
 g.font='bold '+size*1.18+'px monospace';g.textAlign='center'
 g.globalAlpha=1-leave
 for(let [x,y,col,char,ox,oy] of grid){
 let q=1-k+leave
 g.fillStyle=col
 g.fillText(char,W/2+x*size*(1-q)+ox*W*q,H*.435+y*size*1.2*(1-q)+oy*H*q)
 }
 g.globalAlpha=1
 }
 if(!noName)title(person,.912-.4*leave,ease(t/1.6))
}
function draw(now){
 requestAnimationFrame(draw)
 let t=start===null?-1:(now-start)/1000
 sky(now/1000)
 if(t<0){
   if($('bar').hidden) idle(now/1000)
   else {
     closingSky(now/1000, 1)
     if(!noName) title(person, .512, 1)
   }
   return
 }
 if(t<opening){
   if(noName && t<2.9)galaxy(4.5+t*.1,W*.5,H*.48,D*.46*ease(t/1.45))
   else intro(t*1.54)
 }
 const phase=t-opening
 if(phase>=0){
   if(phase>12.3)closingSky(now/1000, ease((phase-12.3)/1.1))
   finale(phase)
 }
 if(phase>=15){start=null;stopClip();if(rec)rec.stop();$('bar').hidden=false;$('gate').hidden=true}
}
let ctx,dest,buffer,source,raf,peaks=[],loadId=0
const lounge=new Audio('lounge.mp3'),ambient=$('ambient'),seek=$('offset')
lounge.loop=true;lounge.volume=.46
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let noteMotion
if(!reduced&&ambient.animate){
 noteMotion=ambient.querySelector('svg').animate([
 {transform:'translateY(0) rotate(0deg) scale(1)'},
 {transform:'translateY(-5px) rotate(-15deg) scale(1.19)',offset:.44},
 {transform:'translateY(1px) rotate(8deg) scale(.96)',offset:.76},
 {transform:'translateY(0) rotate(0deg) scale(1)'}
 ],{duration:640,easing:'ease-in-out',fill:'both'})
 noteMotion.pause();noteMotion.currentTime=0
 const seen=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   entry.target.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:600,easing:'ease-out',fill:'both',delay:performance.now()<1700?2250:60})
   seen.unobserve(entry.target)
  }
 })
 document.querySelectorAll('#panel h2,#pick,#tracks summary span').forEach(el=>seen.observe(el))
}
function reflectMusic(on){
 if(ambient.getAttribute('aria-pressed')===String(on))return
 ambient.setAttribute('aria-pressed',String(on))
 ambient.title=on?'Pause background music':'Play background music'
 if(noteMotion){noteMotion.playbackRate=on?1:-1;noteMotion.play()}
}
function quiet(){lounge.pause();reflectMusic(false)}
lounge.onplaying=()=>reflectMusic(!lounge.paused)
lounge.onpause=()=>reflectMusic(false)
ambient.onclick=async()=>{
 if(!lounge.paused)return quiet()
 stopClip()
 try{await lounge.play()}catch(err){if(err.name!=='AbortError')msg('Tap to try again')}
}
function initAudio(){
 if(!ctx){ctx=new AudioContext();dest=ctx.createMediaStreamDestination()}
 return ctx.resume()
}
function stopClip(){
 cancelAnimationFrame(raf)
 if(source){source.onended=null;source.stop();source.disconnect();source=null}
 $('listen').textContent='Play clip'
}
function audioAt(offset,audition=false,delay=0){
 quiet();stopClip()
 if(!buffer)return
 initAudio()
 const seconds=Math.min(15,buffer.duration-offset),at=ctx.currentTime+delay+.005
 let node=source=ctx.createBufferSource(),gain=ctx.createGain()
 node.buffer=buffer;node.connect(gain);gain.connect(ctx.destination);gain.connect(dest)
 const ramp=Math.min(.48,seconds*.2)
 gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.82,at+ramp);gain.gain.setValueAtTime(.82,at+seconds-ramp);gain.gain.linearRampToValueAtTime(0,at+seconds)
 node.onended=()=>{if(source===node){source=null;cancelAnimationFrame(raf);$('listen').textContent='Play clip';paint()}}
 node.start(at,offset,seconds)
 if(audition){
 $('listen').textContent='Stop'
 function step(){paint(ctx.currentTime-at);raf=requestAnimationFrame(step)}step()
 }
}
const format=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(t%60).toFixed(2).padStart(5,'0')
function paint(elapsed=-1){
 if(!buffer)return
 const a=+seek.value,d=buffer.duration,b=Math.min(d,a+15),p=$('peaks').getContext('2d')
 p.clearRect(0,0,800,152)
 for(let i=0;i<200;i++){let h=5+peaks[i]*128;p.fillStyle='#9379b1';p.fillRect(i*4,76-h/2,2.8,h)}
 const left=800*a/d,w=800*(b-a)/d
 p.fillStyle='#ffb2c85c';p.fillRect(left,0,w,152);p.strokeStyle='#ffe3b8';p.lineWidth=4;p.strokeRect(left+2,2,Math.max(3,w-4),148)
 if(elapsed>=0){p.fillStyle='white';p.fillRect(left+800*elapsed/d,0,4,152)}
 $('span').textContent=format(a)+' — '+format(b)
}
function trim(value){
 stopClip();seek.value=Math.min(+seek.max,Math.max(0,value));paint()
}
$('prev').onclick=()=>trim(+seek.value-.1)
$('next').onclick=()=>trim(+seek.value+.1)
seek.oninput=()=>trim(+seek.value)
$('listen').onclick=()=>source?(stopClip(),paint()):audioAt(+seek.value,true)
$('clear').onclick=()=>{loadId++;stopClip();buffer=null;$('audio').value='';$('options').hidden=true;$('create').disabled=false}
$('audio').onclick=quiet
$('audio').onchange=async e=>{
 quiet();stopClip()
 let file=e.target.files[0],rev=++loadId
 buffer=null;$('options').hidden=true
 if(!file){$('create').disabled=false;return}
 $('create').disabled=true;msg('Reading the track…')
 try{
 await initAudio()
 const audio=await ctx.decodeAudioData(await file.arrayBuffer())
 if(rev!==loadId)return
 if(audio.duration<15)throw Error('Please choose a longer track.')
 buffer=audio
 const data=buffer.getChannelData(0),stride=Math.floor(data.length/200)
 peaks=Array.from({length:200},(_,i)=>{let m=0;for(let j=i*stride;j<(i+1)*stride;j+=23)m=Math.max(m,Math.abs(data[j]));return Math.sqrt(m)})
 seek.max=String(Math.floor((buffer.duration-15)*100)/100);seek.value=0;$('options').hidden=false;paint();msg('Drag the highlight, then fine-tune with ±0.1s')
 }catch(err){if(rev===loadId){$('audio').value='';msg(err.message.startsWith('Please')?err.message:'Could not read this audio. Try MP3 or WAV.')}}
 finally{if(rev===loadId)$('create').disabled=false}
}
function play(save=false,short=false){
 if(start!==null||rec)return
 noName=save&&!$('showName').checked
 opening=short?0:8
 quiet();stopClip()
 if(save){
 try{
 C.width=W=720;C.height=H=1280;D=W;px=1.5
 let stream=C.captureStream(30)
 if(buffer)stream.addTrack(dest.stream.getAudioTracks()[0])
 const mime=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))
 if(!mime)throw Error()
 const chunks=[],r=rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:7000000})
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 r.onstop=()=>{
 if($('retry'))URL.revokeObjectURL($('retry').href);let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks,{type:mime}));a.download=(short?'Stardust_Portrait.':'Stardust_Film.')+(mime.includes('mp4')?'mp4':'webm')
 a.textContent='Save again';$('retry')?.remove();a.id='retry';$('bar').append(a);a.click();stream.getVideoTracks().forEach(t=>t.stop());rec=null;document.body.classList.remove('recording');resize()
 }
 document.body.classList.add('recording');r.start();msg('Saving your film · keep this tab open')
 }catch{rec=null;document.body.classList.remove('recording');resize();msg('Recording unavailable in this browser. Try Chrome.');return}
 }
 $('bar').hidden=true;$('make').hidden=true;ambient.hidden=true;nameShape();window.scrollTo(0,0);audioAt(+seek.value,false,opening);start=performance.now()
}
function openGate(){quiet();stopClip();ambient.hidden=true;window.scrollTo(0,0);
 $('make').hidden=true;$('gate').hidden=false;$('gate').classList.remove('open');$('secret').value=''
}
let code='',sealed='',busy=false
const encode=b=>btoa(String.fromCharCode(...b)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
const random=n=>crypto.getRandomValues(new Uint8Array(n))
const bytes=s=>new TextEncoder().encode(s)
async function key(secret,salt){
 let raw=await crypto.subtle.importKey('raw',bytes(secret),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function generate(){
 const words=['MOONLIGHT','ROSE','WISH','SKY','BLOOM','STAR','DREAM','GLOW']
 const stem=Array.from(person.toUpperCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'')).slice(0,20).join('')||'LOVE'
 const word=words[random(1)[0]%8]
 const suffix=Array.from(random(10),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')
 code=stem+word+suffix
 let salt=random(16),iv=random(12),payload=bytes(JSON.stringify([person,photo]))
 let ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(code,salt),payload)
 link=location.href.split('#')[0]+'#star='+encode(new Uint8Array([...salt,...iv,...new Uint8Array(ct)]))
 $('code').textContent=stem+'-'+word+'-'+suffix
}
async function unlock(){
 if(busy||start!==null)return
 let guess=$('secret').value.trim().toUpperCase().replace(/[ -]/g,'')
 busy=true
 try{
 if(sealed){
 let data=decode(sealed),iv=data.slice(16,28)
 let plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},await key(guess,data.slice(0,16)),data.slice(28))
 ;[person,photo]=JSON.parse(new TextDecoder().decode(plain))
 if(typeof person!=='string'||!person.trim()||person.length>30||!photo.startsWith('data:image/jpeg;base64,'))throw Error()
 await prepare()
 }else if(code?guess!==code:$('secret').value.trim().toLowerCase()!==person.toLowerCase())throw Error()
 $('secret').blur()
 if(buffer) initAudio()
 await untieRibbon()
 play()
 }catch{$('error').textContent='Check the code and try again.'}finally{busy=false}
}
$('unlock').onsubmit=e=>{e.preventDefault();unlock()}
$('secret').oninput=e=>{if((sealed||code)&&/^[^-]+-[^-]+-[a-z0-9]{10}$/i.test(e.target.value.trim()))unlock()}
$('copycode').onclick=()=>navigator.clipboard.writeText($('code').textContent).then(()=>msg('Secret code copied')).catch(()=>prompt('Copy code',code))
$('download').onclick=()=>play(true)
$('short').onclick=$('shortEnd').onclick=()=>play(true,true)
$('showName').onchange=()=>$('creatorName').checked=$('showName').checked
$('creatorName').onchange=()=>$('showName').checked=$('creatorName').checked
$('again').onclick=()=>play();$('save').onclick=()=>play(true)
const copy=async()=>{try{await navigator.clipboard.writeText(link);msg('Link copied · send the code separately')}catch{prompt('Copy your link',link)}}
$('copy').onclick=$('send').onclick=copy
$('share').onclick=()=>navigator.share?navigator.share({title:'A little secret',url:link}).catch(()=>{}):copy()
const read=async src=>{let im=new Image;im.src=src;await im.decode();return im}
async function prepare(){
 let im=await read(photo),c=document.createElement('canvas');c.width=96;c.height=120
 let p=c.getContext('2d');p.drawImage(im,0,0,96,120)
 let d=p.getImageData(0,0,96,120).data,letters=Array.from(person.toUpperCase().replace(/\s/g,''));grid=[]
 for(let i=0;i<11520;i++){let j=i*4;grid.push([i%96-47.5,Math.floor(i/96)-59,'rgb('+[d[j],d[j+1],d[j+2]].map(v=>Math.min(255,Math.round(v*1.26))).join(',')+')',letters[i%letters.length],rand()-.5,rand()-.5])}
}
$('name').oninput=$('file').oninput=()=>{$('links').hidden=true}
$('file').onchange=async e=>{
 photo=null;let file=e.target.files[0];if(!file)return
 let url=URL.createObjectURL(file)
 try{let im=await read(url),c=document.createElement('canvas');c.width=96;c.height=120;let s=Math.min(im.width/96,im.height/120)
 c.getContext('2d').drawImage(im,(im.width-s*96)/2,(im.height-s*120)/2,s*96,s*120,0,0,96,120)
 photo=c.toDataURL('image/jpeg',.65);$('thumb').src=photo;$('pick').textContent='Cute pick! Try another?'
 }catch{msg('Choose a readable JPEG, PNG or WebP')}finally{URL.revokeObjectURL(url)}
}
$('builder').onsubmit=async e=>{
 e.preventDefault();person=$('name').value.trim()
 if(!person||!photo)return msg('Enter a name and choose a photo')
 try{await generate();await prepare();$('links').hidden=false;$('links').scrollIntoView({behavior:'smooth',block:'center'})}catch{msg('Open in a secure browser and try again.')}
}
$('preview').onclick=openGate
if(location.hash.startsWith('#star=')){sealed=location.hash.slice(6);link=location.href;openGate()}
else if(location.hash.startsWith('#gift=')){
 link=location.href;let raw=location.hash.slice(6),j=raw.lastIndexOf('~')
 try{person=decodeURIComponent(escape(atob(raw.slice(0,j).replaceAll('-','+').replaceAll('_','/'))));if(!person.trim()||person.length>30||j<1)throw Error()
 photo='data:image/jpeg;base64,'+raw.slice(j+1).replaceAll('-','+').replaceAll('_','/')
 prepare().then(openGate).catch(()=>{$('make').hidden=false;msg('Incomplete link · ask for the full link')})}catch{$('make').hidden=false;msg('Invalid link')}
}else $('make').hidden=false
requestAnimationFrame(draw)
if(!location.hash){
 $('new').textContent='Back to gift'
 $('new').onclick=e=>{ambient.hidden=false;e.preventDefault();$('bar').hidden=true;$('make').hidden=false;$('links').scrollIntoView({block:'center'})}
}

const phrases=['for them','for your loved ones'],tags=['Some people feel like home.','For the smile you know by heart.','One name, a sky full of memories.','A tiny film for your favourite person.','Because “thinking of you” deserves a little magic.']
let phrase=0,tag=Math.floor(Math.random()*tags.length)
function cycle(){
 if($('make').hidden){setTimeout(cycle,1500);return}
 const el=$('typed'),caption=$('tagline')
 caption.style.opacity=0
 let pos=el.textContent.length
 function back(){
 if(pos>0){el.textContent=el.textContent.slice(0,--pos);setTimeout(back,50);return}
 phrase=1-phrase
 tag=(tag+1)%tags.length;caption.textContent=tags[tag];caption.style.opacity=1
 function type(){el.textContent=phrases[phrase].slice(0,++pos);if(pos<phrases[phrase].length)setTimeout(type,85);else setTimeout(cycle,3300)}
 setTimeout(type,160)
 }
 back()
}
$('tagline').textContent=tags[tag]
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(cycle,4900)

// Both ends belong to one continuous strip. The pinch point drives the silk
// and the fingers so their contact holds through the entire pull.
function ribbonFrame(t) {
 const step = (a,b) => ease((t-a)/(b-a))
 const set = (id,attrs) => {
   for (const [key,value] of Object.entries(attrs)) $(id).setAttribute(key,value)
 }
 const reach = step(0,.67), grip = step(.56,.88)
 const pull = step(.85,1.96), slip = step(1.39,2.22), free = step(2,2.95)
 const x = 202 + 102*pull + 246*free
 const y = 131 - 46*pull + 9*Math.sin(pull*Math.PI) - 36*free
 const cx = 120 + 19*pull + 36*slip + 247*free
 const cy = 64 + 14*pull + 36*slip - 36*free
 const ax = 37 - 18*slip + 244*free, ay = 133 + 20*slip - 40*free
 const wave = 21*Math.sin(free*6.28)
 const d = 'M'+(ax-10)+' '+(ay-11)+' C'+(ax+44)+' '+(ay-12+wave)+' '+(cx-46)+' '+(cy-9+21*slip+wave)+' '+cx+' '+(cy-9)
   +' C'+(cx+46)+' '+(cy-9-21*slip-wave)+' '+(x-54)+' '+(y-6+wave)+' '+(x+12)+' '+(y-10)
 set('seam',{d})
 set('tail',{d:d+' l-9 11 4 12 C'+(x-64)+' '+(y+15+wave)+' '+(cx+46)+' '+(cy+10-21*slip-wave)+' '+cx+' '+(cy+10)
   +' C'+(cx-46)+' '+(cy+10+21*slip+wave)+' '+(ax+48)+' '+(ay+10+wave)+' '+(ax+10)+' '+(ay+17)+' l4 -18Z'})
 const pivot = 'translate('+cx+' '+cy+') '
 const loop = (side,scale) => pivot+'scale('+(side*scale)+' '+scale+') translate(-120 -64)'
 set('left',{transform:loop(1,1+.08*pull-1.08*step(1.32,2.09))})
 set('right',{transform:loop(-1,1-step(.87,1.68))})
 set('knot',{transform:pivot+'rotate('+(-28*slip)+') scale('+(1-step(1.78,2.21))+') translate(-120 -64)'})
 const hand = 'translate('+(x+174*(1-reach))+' '+(y+38*(1-reach))+') rotate('+(-8*pull)+')'
 const visible = step(.02,.38)*(1-step(2.42,2.86))
 set('palm',{opacity:visible,transform:hand+' translate(0 '+(-10*(1-grip))+')'})
 set('thumb',{opacity:visible,transform:hand+' translate(0 '+(15*(1-grip))+')'})
 $('bow').style.opacity = 1-step(2.55,2.98)
}
function untieRibbon() {
 const gate = $('gate')
 gate.classList.add('open')
 gate.inert = true
 const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
 const startTime = performance.now()
 return new Promise(resolve => {
   function tick(now) {
     const t = (now-startTime)/1000
     if (!reduced) ribbonFrame(t)
     else $('bow').style.opacity = 1-ease(t/.38)
     if (t < (reduced ? .4 : 3)) return requestAnimationFrame(tick)
     gate.hidden = true
     gate.inert = false
     gate.classList.remove('open')
     ribbonFrame(0)
     resolve()
   }
   requestAnimationFrame(tick)
 })
}
ribbonFrame(0)
