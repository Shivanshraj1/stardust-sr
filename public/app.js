const $=id=>document.getElementById(id), C=document.querySelector('canvas'),g=C.getContext('2d'),pi=Math.PI,rand=Math.random
let W,H,D,px,person,link,photo,grid=[],start=null,clock=null,rec=null,cue=false,toast
const msg=t=>{$('status').textContent=t;clearTimeout(toast);toast=setTimeout(()=>$('status').textContent='',4200)}
function resize(){if(rec||start===0)return;px=Math.min(2,1200/innerWidth,1800/innerHeight);C.width=Math.round(innerWidth*px/2)*2;C.height=Math.round(innerHeight*px/2)*2;W=C.width;H=C.height;D=Math.min(W,H)}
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
 g.globalAlpha=(.29+.65*z)*(1-out)*(idle?1:ease((t-1.25)/1.5))
 const depthScale=idle?1:1+.19*depth*Math.cos(t*2)
 g.fillRect(X*r*(1+out*2)*depthScale,Y*r*(1+out*2)*depthScale,l,l)
 }
 g.restore()
}
function intro(t) {
 // Raster positions come from the glyphs of the actual name.
 const merge=ease((t-1.25)/1.5)
 if(t>=1.25) galaxy(t,W/2,H*.48,D*.46)
 if(merge===1)return
 g.save()
 g.textAlign='center'
 g.fillStyle='#ffe3ef'
 g.font='bold '+D*.14+'px Georgia,serif'
 const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter().segment(person),s=>s.segment):Array.from(person)
 const widths=chars.map(c=>g.measureText(c).width)
 const total=widths.reduce((a,b)=>a+b,0)
 const scale=Math.min(1,D*.85/total)
 g.translate(W/2,H*.48)
 g.scale(scale,scale)
 let x=-total/2
 chars.forEach((c,i)=>{
   const u=ease((t-.46*i/chars.length)/.74)
   g.globalAlpha=u*(1-merge)
   g.fillText(c,x+widths[i]/2,D*(.046+(1-u)*.14)/scale)
   x+=widths[i]
 })
 g.restore()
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
let style={mono:false,motion:false,eyes:[[.34,.43],[.66,.43]],chimes:true}
let draft, atlas, lids=[], musicEnergy=[], beats=[]
function measureMusic(){
 musicEnergy=[];beats=[]
 if(!buffer)return
 const a=buffer.getChannelData(0),rate=buffer.sampleRate
 for(let i=0;i<450;i++){
   const j=Math.floor((+seek.value+i/30)*rate)
   let sum=0
   for(let k=0;k<rate/30;k+=12)sum+=Math.abs(a[j+k]||0)
   musicEnergy.push(Math.min(1,sum*1800/rate))
 }
 for(const t of [2.7,6.8,10.6]){
   let best=Math.round(t*30)
   for(let j=t*30-9|0;j<t*30+10;j++)if(musicEnergy[j]>musicEnergy[best])best=j
   beats.push(best/30)
 }
}
// The settled face stays on a single plane between the two letter transitions.
function finale(t){
 paintPortrait(t,g,W,H,style,atlas,grid,lids,false)
}
function paintPortrait(t,g,W,H,style,atlas,grid,lids,preview){
 const D=Math.min(W,H)
 const leave=ease((t-12.35)/2.46)
 const scatter=1-ease(t/2.15)+leave
 const push=style.motion ? .048 : .026
 const size=Math.min(W*.90/96,H*(preview ? .9 : .71)/120)*(1+push*ease((t-1.5)/10))
 const amp=musicEnergy[Math.floor(t*30)]||0
 const beat=(beats.length?beats:[2.7,6.8,10.6])
 const blink=style.motion&&style.blink?Math.max(...beat.map(b=>
   ease((t-b+.125)/.125)*(1-ease((t-b-.024)/.196)))):0
 g.save()
 g.translate(W*.5+size*.42*Math.sin(t*.38),H*(preview ? .5 : .435)+size*.26*Math.cos(t*.72))
 if(style.motion){
   const arc=Math.sin(t*.68)*ease(t/2.5)*ease((15-t)/2.7)
   g.translate(size*arc*.88,-size*arc*.43)
   g.rotate(.008*arc)
 }
 g.scale(size,size)
 g.imageSmoothingEnabled=true
 g.imageSmoothingQuality='medium'
 if(scatter===0){
   // The picture moves as one rigid plane, even for groups and off-centre faces.
   g.drawImage(atlas,-48,-60,96,120)
   if(style.motion){
     g.save()
     g.globalAlpha=.64*ease((t-2.15)/.65)*ease((12.35-t)/.65)
     for(let i=0;i<44;i++){
       const phase=(t*.085+i*.618)%1
       const side=i%2?1:-1
       const x=side*(49.6+1.25*Math.sin(phase*8+i))
       const y=60-120*phase
       g.fillStyle=i%3?'#ffccdd':'#fff3d9'
       g.beginPath()
       g.arc(x,y,(.08+.13*amp+.12*Math.sin(phase*pi)),0,2*pi)
       g.fill()
     }
     g.restore()
   }
   if(blink>.001){
     for(const lid of lids){
       g.save()
       g.translate(lid.x,lid.y)
       g.rotate(lid.angle)
       g.scale(lid.span,lid.span)
       // A descending curved edge covers the pupil. Surrounding pixels never move.
       const y=-.114+.19*blink
       g.beginPath()
       g.moveTo(-.247,0)
       g.quadraticCurveTo(0,-.222,.247,0)
       g.quadraticCurveTo(0,y*2,-.247,0)
       g.closePath()
       g.clip()
       g.globalAlpha=Math.min(1,blink*3)
       g.drawImage(lid.patch,-.25,-.12,.5,.24)
       g.restore()
     }
   }
 }else if(leave<1){
   // Trace the same glyphs from the flower into place, then toward the galaxy.
   const zoom=1/size
   for(const [x,y,sx,sy,angle,radius,delay] of grid){
     const u=ease((scatter-delay)/(1-delay))
     const a=angle+u*(leave?3.6:-2.8)
     const r=radius*D*zoom*(leave?.49:.39)
     const dx=Math.cos(a)*r
     const dy=Math.sin(a)*r*(leave?.32:.95)+(leave?-.19:.045)*H*zoom
     const w=.8*(1-u*u)
     if(w>.012)g.drawImage(atlas,sx,sy,12,12,x+(dx-x)*u-w/2,y+(dy-y)*u-w/2,w,w)
   }
 }
 g.restore()
 if(!preview&&!noName)title(person,.912-.4*leave,ease(t/1.6))
}
function draw(now){
 requestAnimationFrame(draw)
 if(encoding||demoModel)return
 const mono=style.mono && (start!==null||!$('bar').hidden)
 renderScene(now)
 if(mono)greyscale()
}
function greyscale(){
   g.save()
   g.globalCompositeOperation='color'
   g.fillStyle='#808080'
   g.fillRect(0,0,W,H)
   g.restore()
}
function renderScene(now){
 let t=start===null?-1:(now-start)/1000
 sky(now/1000)
 if(t<0){
   if($('gate').inert||!$('gate').hidden)return
   if($('bar').hidden) idle(now/1000)
   else {
     closingSky(now/1000, 1)
     if(!noName) title(person, .512, 1)
   }
   return
 }
 if(t<opening){
   if(noName && t<3.2)galaxy(4.93,W*.5,H*.48,D*.46*ease(t/1.45))
   else intro(t*1.54)
 }
 const phase=t-opening
 if(phase>=0){
   if(phase>13.35)closingSky(now/1000, ease((phase-13.35)/1.4))
   finale(phase)
 }
 if(phase>=15){$('soundTap').hidden=true;start=null;stopClip();if(rec?.state==="recording")rec.stop();$('bar').hidden=false;$('gate').hidden=true}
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
 clearTimeout(previewTimer)
 if(introSource){introSource.stop();introSource=null}
 cancelAnimationFrame(raf)
 if(source){source.onended=null;source.stop();source.disconnect();source=null}
 $('listen').textContent='Play clip'
}
function audioAt(offset,audition=false,delay=0,limit=15){
 quiet();stopClip()
 if(!buffer)return
 initAudio()
 const seconds=Math.min(limit,buffer.duration-offset),at=ctx.currentTime+delay+.005
 let node=source=ctx.createBufferSource(),gain=ctx.createGain()
 node.buffer=buffer;node.connect(gain);gain.connect(ctx.destination);gain.connect(dest)
 const ramp=Math.min(.86,seconds*.2)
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
const tracks=['radio','dusk','bhangra']
const clips=new Map()
let previewTimer, introSource
function trackData(name){
 if(!tracks.includes(name)&&name!=='dawn')throw Error()
 if(!clips.has(name))clips.set(name,fetch('music/'+name+'.mp3').then(r=>{
   if(!r.ok)throw Error()
   return r.arrayBuffer()
 }).then(bytes=>ctx.decodeAudioData(bytes)).catch(e=>{clips.delete(name);throw e}))
 return clips.get(name)
}
async function warmUp(){
 if(!style.chimes&&!buffer&&!style.track)return
 try{
   initAudio().catch(()=>{})
   await Promise.all([
     style.chimes?trackData('dawn'):null,
     style.track?trackData(style.track).then(song=>{
       buffer=song
       seek.max=Math.max(0,song.duration-15)
       seek.value=Math.min(+seek.max,Math.max(0,Number(style.offset)||0))
     }):null
   ])
 }catch{msg('Music unavailable. You can still watch the film.')}
}
function openingAudio(data,at,elapsed=0){
 if(elapsed>=8.4)return
 const gain=ctx.createGain(),node=ctx.createBufferSource()
 introSource=node
 node.buffer=data
 node.connect(gain);gain.connect(ctx.destination);gain.connect(dest)
 gain.gain.setValueAtTime(0,at)
 gain.gain.linearRampToValueAtTime(.42,at+Math.min(.7,(8.45-elapsed)*.25))
 gain.gain.setValueAtTime(.42,at+Math.max(.001,6.6-elapsed))
 gain.gain.linearRampToValueAtTime(0,at+8.45-elapsed)
 node.playbackRate.value=.86
 node.start(at,elapsed*.86,7.45-elapsed*.86)
}
function trim(value){
 stopClip()
 seek.value=Math.min(+seek.max,Math.max(0,value))
 paint()
 $('links').hidden=true
 previewTimer=setTimeout(()=>audioAt(+seek.value,true),145)
}
$('prev').onclick=()=>trim(+seek.value-.1)
$('next').onclick=()=>trim(+seek.value+.1)
seek.oninput=()=>trim(+seek.value)
$('listen').onclick=()=>source?(stopClip(),paint()):audioAt(+seek.value,true)
$('clear').onclick=()=>{loadId++;stopClip();buffer=null;$('audio').value='';$('songs').value='';$('options').hidden=true;$('create').disabled=false;$('links').hidden=true}
$('audio').onclick=()=>{quiet();stopClip()}
$('audio').onchange=e=>{
 if(e.target.files[0]){$('songs').value='';loadTrack(e.target.files[0])}
}
$('songs').onchange=()=>{
 $('audio').value=''
 if(!$('songs').value)return $('clear').click()
 loadTrack()
}
async function loadTrack(file){
 quiet();stopClip()
 const rev=++loadId
 buffer=null;$('options').hidden=true;$('links').hidden=true
 $('create').disabled=true;msg('Reading the track…')
 try{
 await initAudio()
 const audio=file?await ctx.decodeAudioData(await file.arrayBuffer()):await trackData($('songs').value)
 if(rev!==loadId)return
 if(audio.duration<15)throw Error('Please choose a track at least 15 seconds long.')
 buffer=audio
 const data=buffer.getChannelData(0),stride=Math.floor(data.length/200)
 peaks=Array.from({length:200},(_,i)=>{let m=0;for(let j=i*stride;j<(i+1)*stride;j+=23)m=Math.max(m,Math.abs(data[j]));return Math.sqrt(m)})
 seek.max=String(Math.floor((buffer.duration-15)*100)/100);seek.value=0;$('options').hidden=false;paint()
 msg('Drag to listen, then fine-tune with ±0.1s')
 audioAt(0,true)
 }catch(err){if(rev===loadId){$('clear').click();msg(err.message.startsWith('Please')?err.message:'Could not read this audio. Try MP3 or WAV.')}}
 finally{if(rev===loadId)$('create').disabled=false}
}
let exported, rendering=false, personalClip=null
const support='A little universe for you ✨\n\nSupport SR on GitHub https://github.com/Shivanshraj1\nLinkedIn https://lnkd.in/p/guYyv-Ra'
$('shareText').textContent=support
$('dismiss').onclick=()=>$('sharing').close()
$('caption').onclick=async()=>{
 try{await navigator.clipboard.writeText(support);$('caption').textContent='Copied'}catch{prompt('Copy message',support)}
}
$('nativeShare').onclick=async()=>{
 try{
   await navigator.share({files:[exported],text:support,title:'A little universe for you'})
   $('sharing').close()
 }catch(err){if(err.name!=='AbortError')$('shareText').textContent='Save the film and copy this note to share it manually.\n\n'+support}
}
$('shareVideo').onclick=$('sendVideo').onclick=()=>play(true,false,true)
function doneRecording(chunks,mime,short,share){
 const ext=mime.includes('mp4')?'mp4':'webm'
 exported=new File(chunks,'Stardust_'+(short?'Portrait.':'Film.')+ext,{type:'video/'+ext})
 if(!exported.size)return msg('Empty recording. Please try another browser.')
 if($('retry')){URL.revokeObjectURL($('retry').href);$('retry').remove()}
 const a=document.createElement('a')
 a.href=URL.createObjectURL(exported)
 a.download=exported.name
 a.textContent='Save again';a.id='retry';$('bar').append(a)
 if(!share)return a.click()
 const allowed=!!navigator.canShare?.({files:[exported]})
 $('nativeShare').hidden=!allowed
 $('shareText').textContent=(allowed?'':'This browser needs a manual share. Save the video and copy the message.\n\n')+support
 $('caption').textContent='Copy message'
 $('localSave').onclick=()=>a.click()
 $('sharing').showModal()
}
async function soundtrack(chime){
 if(!chime&&!buffer&&!personalClip)return null
 const offline=new OfflineAudioContext(2,(opening+15)*48000,48000)
 function layer(data,when,offset,duration,level,ramp,speed){
   const node=offline.createBufferSource(),gain=offline.createGain()
   node.buffer=data;node.playbackRate.value=speed
   node.connect(gain);gain.connect(offline.destination)
   gain.gain.setValueAtTime(0,when)
   gain.gain.linearRampToValueAtTime(level,when+ramp)
   gain.gain.setValueAtTime(level,when+duration-ramp)
   gain.gain.linearRampToValueAtTime(0,when+duration)
   node.start(when,offset);node.stop(when+duration)
 }
 if(chime)layer(chime,0,0,8.45,.42,1.15,.86)
 const song=personalClip?.audio||buffer
 if(song)layer(song,opening,personalClip?.offset??+seek.value,15,.82,.86,1)
 return offline.startRendering()
}
let encoding=false
async function renderFile(short,share,chime){
 const wasHidden=$('make').hidden
 encoding=true
 document.body.classList.add('recording')
 $('bar').hidden=true;$('make').hidden=true;ambient.hidden=true
 nameShape();window.scrollTo(0,0)
 start=0
 try{
   const sound=await soundtrack(chime)
   const blob=await FilmWriter.encode(C,opening+15,sound,t=>{
     if(Math.round(t*30)%10===0)msg('Preparing your film · '+Math.floor(t*100/(opening+15))+'%')
     renderScene(t*1000)
     if(style.mono)greyscale()
   })
   msg('')
   $('bar').hidden=false
   doneRecording([blob],'video/webm',short,share)
   return true
 }catch(err){
   console.warn('Switching to live recording',err.message)
   $('make').hidden=wasHidden;$('bar').hidden=!wasHidden;ambient.hidden=wasHidden
   return false
 }finally{
   start=null;encoding=false
   document.body.classList.remove('recording')
   resize()
 }
}
async function play(save=false,short=false,share=false){
 if(start!==null||rec||rendering)return
 rendering=true
 noName=save&&!$('showName').checked
 opening=short?0:8
 quiet();stopClip()
 if(personalClip){
   buffer=personalClip.audio
   seek.max=String(buffer.duration-15)
   seek.value=String(personalClip.offset)
 }
 await warmUp()
 let chime=null
 if(opening&&style.chimes&&ctx)chime=await trackData('dawn').catch(()=>null)
 measureMusic()
 rendering=false
 if(save){
 try{
 C.width=W=1080;C.height=H=1920;D=W;px=2
 const mp4=window.MediaRecorder?.isTypeSupported('video/mp4') && /iPhone|iPad|Macintosh/.test(navigator.userAgent)
 if(!mp4&&window.VideoEncoder&&(!buffer&&!chime||window.AudioEncoder)){
   if(await renderFile(short,share,chime))return
   C.width=W=1080;C.height=H=1920;D=W;px=2
 }
 let stream=C.captureStream(30)
 if(buffer||chime){
   await initAudio()
   const audioTrack=dest.stream.getAudioTracks()[0]
   if(ctx.state!=='running'||audioTrack?.readyState!=='live')throw Error('Audio unavailable')
   stream.addTrack(audioTrack)
 }
 const mime=['video/mp4;codecs=avc1.420028,mp4a.40.2','video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))
 if(!mime)throw Error()
 const chunks=[],r=rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:16000000,audioBitsPerSecond:192000})
 let failed=false
 r.onerror=()=>{failed=true;msg('Recording failed. Try another browser.')}
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 r.onstop=()=>{
   stream.getVideoTracks().forEach(t=>t.stop());rec=null;document.body.classList.remove('recording');resize()
   if(!failed)doneRecording(chunks,r.mimeType||mime,short,share)
 }
 document.body.classList.add('recording');r.start(1000);msg('Preparing your film · keep this tab open')
 }catch{rec=null;document.body.classList.remove('recording');resize();msg('Recording unavailable in this browser. Try Chrome.');return}
 }
 $('bar').hidden=true;$('make').hidden=true;ambient.hidden=true;nameShape();window.scrollTo(0,0)
 audioAt(+seek.value,false,opening)
 if(chime)openingAudio(chime,ctx.currentTime+.005)
 $('soundTap').hidden=save||(!buffer&&!chime)||ctx?.state==='running' 
 start=performance.now()
}
function openGate(){quiet();stopClip();ambient.hidden=true;window.scrollTo(0,0);
 $('make').hidden=true;$('gate').hidden=false;$('gate').classList.remove('open');$('secret').value=''
}
let code='',sealed='',busy=false
const encode=b=>{let str='';for(let i=0;i<b.length;i+=8192)str+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(str).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
const random=n=>crypto.getRandomValues(new Uint8Array(n))
const bytes=s=>new TextEncoder().encode(s)
async function key(secret,salt){
 let raw=await crypto.subtle.importKey('raw',bytes(secret),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:310000,hash:'SHA-256'},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
let instant=false
async function endpoint(token){
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes('stardust/v1/'+token)))
 return '/api/gifts/'+Array.from(digest.slice(0,20),v=>v.toString(16).padStart(2,'0')).join('')
}
async function storage(token,body){
 const r=await fetch(await endpoint(token),{
   method:body?(location.hostname.endsWith('.vercel.app')?'POST':'PUT'):'GET',body,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)
 })
 if(!r.ok)throw Error('Storage unavailable')
 const data=await r.text()
 if(body?!['Saved','Temporary'].includes(data):!/^[A-Za-z0-9_-]{128,196608}$/.test(data))throw Error('Unknown gift')
 return data
}
async function generate(){
 instant=!$('locked').checked
 code='';link=''
 const token=encode(random(16))
 if(!instant){
   const stem=Array.from(person.toUpperCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'')).slice(0,20).join('')||'LOVE'
   const suffix=Array.from(random(10),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')
   code=stem+'STAR'+suffix
   $('code').textContent=stem+'-STAR-'+suffix
 }
 const salt=random(16),iv=random(12)
 const data=bytes(JSON.stringify([person,photo,style]))
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(instant?token:code,salt),data)
 $('lockInfo').hidden=instant
 $('copycode').hidden=instant
 $('linkInfo').textContent=instant?'Anyone with the link can open this gift.':'Send the code separately.'
 try{
   const saved=await storage(token,encode(new Uint8Array([...salt,...iv,...new Uint8Array(ct)])))
   if(saved==='Temporary')$('linkInfo').textContent+=' Temporary link, up to 7 days. Save the film to keep it.'
   link=location.origin+'/#'+(instant?'':'lock-')+token
 }catch{
   $('linkInfo').textContent='Link unavailable. Try creating it again or share the film directly.'
 }
 for(const id of ['copy','share','send','copycode'])$(id).disabled=!link
}
function restore(plain){
 const [name,image,opts]=JSON.parse(new TextDecoder().decode(plain))
 if(typeof name!=='string'||!name.trim()||name.length>30||typeof image!=='string'||!image.startsWith('data:image/jpeg;base64,'))throw Error()
 person=name;photo=image
 if(opts){
   if(!Array.isArray(opts.eyes)||opts.eyes.length!==2||!opts.eyes.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(v=>Number.isFinite(v)&&v>=0&&v<=1)))throw Error()
   style={mono:!!opts.mono,motion:!!opts.motion,blink:!!opts.blink,eyes:opts.eyes,chimes:!!opts.chimes,track:tracks.includes(opts.track)?opts.track:'',offset:Number(opts.offset)||0}
 }else style.chimes=false
}
async function reveal(){
 $('secret').blur()
 await Promise.all([untieRibbon(),warmUp()])
 await play()
}
async function receive(token,locked){
 instant=!locked
 link=location.href
 openGate()
 $('unlock').hidden=true
 $('giftState').hidden=false
 try{
   sealed=await storage(token)
   if(locked){
     $('giftState').hidden=true
     $('unlock').hidden=false
     return
   }
   const data=decode(sealed)
   restore(await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(16,28)},await key(token,data.slice(0,16)),data.slice(28)))
   await prepare()
   $('giftState').hidden=true
   await reveal()
 }catch{
   $('giftState').textContent='This gift could not be opened. Check the link or try again.'
   $('retryGift').hidden=false
 }
}
$('retryGift').onclick=()=>location.reload()
$('soundTap').onclick=async()=>{
 try{
   await initAudio()
   $('soundTap').hidden=true
   if(start!==null){
     const elapsed=(performance.now()-start)/1000
     stopClip()
     if(elapsed<opening){
       audioAt(+seek.value,false,opening-elapsed)
       if(style.chimes)openingAudio(await trackData('dawn'),ctx.currentTime,elapsed)
     }else if(buffer&&elapsed<opening+15)audioAt(+seek.value+elapsed-opening,false,0,opening+15-elapsed)
   }
 }catch{msg('Tap replay to try sound again.')}
}
async function unlock(){
 if(busy||start!==null)return
 let guess=$('secret').value.trim().toUpperCase().replace(/[ -]/g,'')
 busy=true
 try{
 if(window.AudioContext)initAudio().catch(()=>{})
 if(sealed){
 let data=decode(sealed),iv=data.slice(16,28)
 let plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},await key(guess,data.slice(0,16)),data.slice(28))
 restore(plain)
 await prepare()
 }else if(code?guess!==code:$('secret').value.trim().toLowerCase()!==person.toLowerCase())throw Error()
 $('secret').blur()
 await Promise.all([untieRibbon(),warmUp()])
 await play()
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
const copy=async()=>{try{await navigator.clipboard.writeText(link);msg(instant?'Link copied · opens without a code':'Link copied · send the code separately')}catch{prompt('Copy your link',link)}}
$('copy').onclick=$('send').onclick=copy
$('share').onclick=()=>navigator.share?navigator.share({title:'A little secret',url:link}).catch(()=>{}):copy()
const read=async src=>{let im=new Image;im.src=src;await im.decode();return im}
function plausibleEyes(eyes){
 const [[x,y],[u,v]]=eyes
 const dx=(u-x)*96,dy=(v-y)*120
 const span=Math.hypot(dx,dy)
 return dx>=14 && span<=44 && Math.abs(dy)<dx*.58 &&
   Math.min(x,1-u)*96>span*.29 && Math.min(y,v,1-y,1-v)*120>span*.27
}
async function prepare(){
 const next=await buildPortrait(photo,person,style)
 atlas?.close?.()
 atlas=next.atlas;grid=next.grid;lids=next.lids
}
async function buildPortrait(photo,person,style){
 const im=await read(photo), c=surface(288,360),p=c.getContext('2d')
 p.drawImage(im,0,0,288,360)
 const d=p.getImageData(0,0,288,360).data
 const letters=person.toUpperCase().replace(/\s/g,'')
 const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter().segment(letters),v=>v.segment):Array.from(letters)
 const [[ax,ay],[bx,by]]=style.eyes
 const span=Math.hypot((bx-ax)*96,(by-ay)*120)
 const angle=Math.atan2((by-ay)*120,(bx-ax)*96)
 const grid=[],lids=[]
 const sheet=surface(1440,1800),a=sheet.getContext('2d')
 a.font='bold 13px monospace';a.textAlign='center';a.textBaseline='middle'
 const colour=(j,boost=1.19)=>{
   const l=.299*d[j]+.587*d[j+1]+.114*d[j+2]
   const value=n=>Math.min(255,Math.round((style.mono?l:d[j+n])*boost))
   return 'rgb('+value(0)+','+value(1)+','+value(2)+')'
 }
 // A low tint under each character keeps stars out of the eyes.
 a.fillStyle='#080714';a.fillRect(0,0,1440,1800)
 
 for(let y=0;y<150;y++){
   for(let x=0;x<120;x++){
     const j=4*(Math.floor((y+.5)*2.4)*288+Math.floor((x+.5)*2.4))
     a.fillStyle=colour(j,.27)
     a.fillRect(x*12,y*12,12,12)
     a.fillStyle=colour(j,1.36)
     a.fillText(chars[(x+y)%chars.length],x*12+6,y*12+6,12)
     const angle=rand()*2*pi
     grid.push([x*.8-47.6,y*.8-59.6,x*12,y*12,angle,Math.sqrt(rand()),rand()*.38])
   }
   if(y%50===49)await new Promise(resolve=>setTimeout(resolve,0))
 }
 const atlas=typeof createImageBitmap==='function'?await createImageBitmap(sheet):await read(sheet.toDataURL())
 if(style.motion&&style.blink&&plausibleEyes(style.eyes)){
   for(const [ex,ey] of style.eyes){
     const cols=2*Math.max(4,Math.round(span*.15625)),rows=cols/2
     const patch=surface(cols*12,rows*12),q=patch.getContext('2d')
     q.font='bold 13px monospace';q.textAlign='center';q.textBaseline='middle'
     for(let col=0;col<cols;col++){
       const dx=((col+.5)/cols-.5)*span*.5
       const sample=(k)=>{
         const x=Math.round(288*ex+3*(dx*Math.cos(angle)-k*span*Math.sin(angle)))
         const y=Math.round(360*ey+3*(dx*Math.sin(angle)+k*span*Math.cos(angle)))
         return (Math.max(0,Math.min(359,y))*288+Math.max(0,Math.min(287,x)))*4
       }
       const upper=sample(-.122),lower=sample(.135)
       const skin=d[upper+1]>d[lower+1]?upper:lower
       for(let row=0;row<rows;row++){
         const side=Math.abs(dx/(span*.25))
         const lash=Math.abs(row+.5-rows*(.5+.24*(1-side**2)))<.55
         const shade=lash?.54:1.05+.21*row/rows
         q.globalAlpha=ease((1-side)*4)
         q.fillStyle=colour(skin,lash?.19:.34)
         q.fillRect(col*12,row*12,12,12)
         q.fillStyle=colour(row>rows*.8?lower:skin,shade)
         q.fillText(chars[(row+col)%chars.length],col*12+6,row*12+6,12)
       }
     }
     lids.push({x:ex*96-48,y:ey*120-60,span,angle,patch})
   }
 }
 return {atlas,grid,lids}
}
let original,uploadVersion=0
function framePhoto(){
 const c=surface(288,360),p=c.getContext('2d')
 const fit=$('fitPhoto').checked
 const scale=(fit?Math.min:Math.max)(288/original.width,360/original.height)
 const w=original.width*scale,h=original.height*scale
 p.fillStyle='#100c20';p.fillRect(0,0,288,360)
 p.drawImage(original,(288-w)/2,(360-h)/2,w,h)
 for(const quality of [.92,.78,.65,.5]){
   photo=c.toDataURL('image/jpeg',quality)
   if(photo.length<=132000)break
 }
 $('thumb').src=photo
 $('links').hidden=true
 $('blink').checked=false
 style.blink=false
}
$('fitPhoto').onchange=()=>{if(original)framePhoto()}
$('name').oninput=$('file').oninput=()=>{$('links').hidden=true}
$('file').onchange=async e=>{
 const version=++uploadVersion
 original=null;$('fitRow').hidden=true
 $('thumb').removeAttribute('src');$('pick').textContent='Choose a portrait';photo=null
 const file=e.target.files[0];if(!file)return
 const url=URL.createObjectURL(file)
 try{
   const im=await read(url)
   if(version!==uploadVersion)return
   const scale=Math.min(1,1600/Math.max(im.width,im.height))
   original=surface(Math.max(1,Math.round(im.width*scale)),Math.max(1,Math.round(im.height*scale)))
   original.getContext('2d').drawImage(im,0,0,original.width,original.height)
   $('fitPhoto').checked=im.width/im.height>1.03||im.width/im.height<.62
   $('fitRow').hidden=false
   framePhoto()
   $('pick').textContent='Cute pick! Try another?'
 }catch{msg('Choose a readable JPEG, PNG or WebP')}finally{URL.revokeObjectURL(url)}
}
function locateEyes(){
 const c=surface(96,120),p=c.getContext('2d')
 p.drawImage($('thumb'),0,0,96,120)
 const d=p.getImageData(0,0,96,120).data
 const luminosity=(x,y)=>d[4*(y*96+x)+1]
 const candidates=[]
 for(let y=25;y<68;y++)for(let x=14;x<82;x++){
   const centre=(luminosity(x-1,y)+2*luminosity(x,y)+luminosity(x+1,y))/4
   const cheeks=(luminosity(x,y+5)+luminosity(x,y-3))/2
   const sides=(luminosity(x-4,y)+luminosity(x+4,y))/2
   candidates.push({x,y,score:Math.min(cheeks-centre,sides-centre)+.3*(cheeks-centre)})
 }
 candidates.sort((a,b)=>b.score-a.score)
 const best=candidates.slice(0,160)
 let score=-Infinity,pair=[[.34,.43],[.66,.43]]
 for(const a of best)for(const b of best){
   const dx=b.x-a.x,dy=Math.abs(a.y-b.y)
   if(dx<16||dx>43||dy>dx*.6)continue
   const rank=a.score+b.score-2*dy-Math.abs(dx-26)-Math.abs(a.x+b.x-96)*.55-Math.abs(a.y+b.y-94)*.4
   if(rank>score){score=rank;pair=[a,b].map(v=>[(v.x+.5)/96,(v.y+.5)/120])}
 }
 return pair
}
let demoVersion=0,demoFrame,demoModel
function endDemo(){
 demoVersion++
 cancelAnimationFrame(demoFrame)
 demoModel?.atlas.close?.()
 demoModel=null
 $('motionSample').hidden=true
 $('tryMotion').textContent='Preview movement'
 $('tryMotion').disabled=false
}
function selectedLook(){
 const eyes=draft.eyes.map(pair=>pair.slice()).sort((a,b)=>a[0]-b[0])
 return {...draft,eyes,blink:draft.motion&&$('blink').checked&&plausibleEyes(eyes)}
}
$('styleBox').onclose=endDemo
$('tryMotion').onclick=async()=>{
 if(demoModel){showOptions();return}
 const version=++demoVersion
 const look=selectedLook()
 $('tryMotion').disabled=true
 $('tryMotion').textContent='Drawing the letters…'
 try{
   const model=await buildPortrait(photo,$('name').value.trim(),look)
   if(version!==demoVersion){model.atlas.close?.();return}
   demoModel=model
   measureMusic()
   const canvas=$('motionSample'),p=canvas.getContext('2d')
   canvas.hidden=false
   $('eyeA').hidden=$('eyeB').hidden=true
   $('tryMotion').disabled=false
   $('tryMotion').textContent='Back to photo'
   $('guide').textContent=look.blink?'Watch the eyes. If they look off, move the rings or turn blinking off.':'Your expression stays still while the camera moves.'
   const began=performance.now()
   function tick(now){
     if(version!==demoVersion)return
     const elapsed=(now-began)/1000
     p.fillStyle='#0e0a1b';p.fillRect(0,0,canvas.width,canvas.height)
     paintPortrait(2.16+elapsed%10,p,canvas.width,canvas.height,look,model.atlas,model.grid,model.lids,true)
     if(look.blink&&elapsed>1.15)$('finish').disabled=false
     demoFrame=requestAnimationFrame(tick)
   }
   demoFrame=requestAnimationFrame(tick)
 }catch{
   if(version===demoVersion){endDemo();$('guide').textContent='Preview unavailable. Try again or turn off blinking.'}
 }
}
function showOptions(){
 endDemo()
 for(const [id,value] of Object.entries({colour:!draft.mono,mono:draft.mono,still:!draft.motion,motion:draft.motion})){
   $(id).setAttribute('aria-pressed',String(value))
 }
 $('sample').style.filter=draft.mono?'grayscale(1)':'none'
 $('blinkChoice').hidden=!draft.motion
 $('guide').textContent=draft.motion?'Soft lights drift around the portrait. Every face moves together.':'A slow camera move over a portrait made of tiny letters.'
 const requested=draft.motion&&$('blink').checked
 $('finish').disabled=requested
 $('tryMotion').disabled=requested&&!selectedLook().blink
 if($('tryMotion').disabled)$('guide').textContent='Move the rings onto two clear, open eyes or turn blinking off.'
 else if(requested)$('guide').textContent='Place both rings on the pupils, then preview the blink. Skip it for groups, glasses or profiles.'
 ;['eyeA','eyeB'].forEach((id,i)=>{
   $(id).hidden=!draft.motion||!$('blink').checked
   $(id).style.left=draft.eyes[i][0]*100+'%'
   $(id).style.top=draft.eyes[i][1]*100+'%'
 })
}
for(const [id,field,val] of [['colour','mono',false],['mono','mono',true],['still','motion',false],['motion','motion',true]]){
 $(id).onclick=()=>{draft[field]=val;showOptions()}
}
;['eyeA','eyeB'].forEach((id,i)=>{
 const marker=$(id)
 function move(x,y){
   draft.eyes[i]=[Math.min(.98,Math.max(.02,x)),Math.min(.98,Math.max(.02,y))]
   showOptions()
 }
 marker.onpointerdown=e=>marker.setPointerCapture(e.pointerId)
 marker.onpointermove=e=>{
   if(!marker.hasPointerCapture(e.pointerId))return
   const r=$('align').getBoundingClientRect()
   move((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 }
 marker.onkeydown=e=>{
   const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
   if(delta){e.preventDefault();move(draft.eyes[i][0]+delta[0]/96,draft.eyes[i][1]+delta[1]/120)}
 }
})
$('blink').onchange=showOptions
$('addPhoto').onclick=()=>{$('missing').close();$('file').click()}
$('later').onclick=()=>$('missing').close()
$('cancelStyle').onclick=()=>$('styleBox').close()
$('restyle').onclick=()=>$('builder').requestSubmit()
$('builder').onsubmit=async e=>{
 e.preventDefault()
 const name=$('name').value.trim()
 if(!name)return msg('Who are you thinking of?')
 if(!photo){
   $('reminder').textContent='The stars are ready for '+name+'. Add a portrait so we can turn that smile into letters.'
   return $('missing').showModal()
 }
 stopClip();quiet()
 await $('thumb').decode()
 draft=structuredClone(style)
 if($('sample').src!==$('thumb').src){draft.eyes=locateEyes();draft.blink=false}
 $('sample').src=$('thumb').src
 $('sparkle').checked=style.chimes
 $('blink').checked=!!draft.blink
 showOptions()
 $('styleBox').showModal()
}
$('finish').onclick=async()=>{
 if($('finish').disabled||$('styleBox').inert)return
 $('styleBox').inert=true
 $('finish').disabled=true;$('finish').textContent='Preparing your gift…'
 person=$('name').value.trim()
 endDemo()
 style={...selectedLook(),chimes:$('sparkle').checked,track:$('songs').value,offset:+seek.value}
 personalClip=$('audio').files?.length&&buffer?{audio:buffer,offset:+seek.value}:null
 style.eyes.sort((a,b)=>a[0]-b[0])
 try{
   if(style.chimes||buffer) initAudio().catch(()=>{})
   await prepare();await generate()
   $('frameLook').textContent=(style.mono?'Black & white':'Colour')+' · '+(style.motion?'Animated':'Simple 3D')
   if(personalClip)$('frameLook').textContent+=' · Your song is included in the download'
   $('links').hidden=false
   $('links').scrollIntoView({behavior:'smooth',block:'center'})
 }catch{msg('Open in a secure browser and try again.')}
 finally{$('styleBox').inert=false;$('styleBox').close();$('finish').disabled=false;$('finish').textContent='Create my gift'}
}
$('preview').onclick=()=>{
 openGate()
 $('unlock').hidden=instant
 if(instant)reveal()
}
const incoming=/^#(lock-)?([A-Za-z0-9_-]{22})$/.exec(location.hash)
if(incoming)receive(incoming[2],!!incoming[1])
else 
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
