// A stream belongs to one dialog session. Late permission grants are discarded.
function portraitCamera($,scan,accept){
 const dialog=$('cameraBox'),video=$('live'),state=$('cameraState')
 let generation=0,stream,timer,facing='user'
 const release=s=>s?.getTracks().forEach(t=>t.stop())
 function stop(){
   generation++
   clearTimeout(timer)
   release(stream);stream=null
   video.srcObject=null
   $('capture').disabled=true
   $('viewfinder').classList.remove('ready')
 }
 function close(){
   stop()
   if(dialog.open)dialog.close()
 }
 function frame(width){
   const c=document.createElement('canvas')
   c.width=width;c.height=width*1.25
   const w=video.videoWidth,h=video.videoHeight,scale=Math.max(c.width/w,c.height/h)
   const g=c.getContext('2d')
   if(facing==='user'){g.translate(c.width,0);g.scale(-1,1)}
   g.drawImage(video,(c.width-w*scale)/2,(c.height-h*scale)/2,w*scale,h*scale)
   return c
 }
 async function inspect(id){
   if(id!==generation)return
   let result
   try{result=await scan(frame(288))}catch{
     if(id===generation)state.textContent='Face guidance unavailable. Centre your face and take the photo.'
     return
   }
   if(id!==generation)return
   const text=result.ready?'Hold still. You’re in frame.':result.tip
   if(state.textContent!==text)state.textContent=text
   $('viewfinder').classList.toggle('ready',result.ready)
   timer=setTimeout(()=>inspect(id),650)
 }
 async function start(){
   stop()
   const id=generation
   state.textContent='Waiting for camera permission…'
   $('flip').disabled=true
   try{
     const next=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:960}}})
     if(id!==generation||!dialog.open){release(next);return}
     stream=next
     const track=stream.getVideoTracks()[0]
     track.onended=()=>{if(id===generation){close();$('cameraHelp').textContent='Camera stopped. Try again or choose a photo.'}}
     facing=track.getSettings?.().facingMode||facing
     video.style.transform=facing==='user'?'scaleX(-1)':'none'
     video.srcObject=stream;await video.play()
     if(id!==generation)return
     $('capture').disabled=false
     state.textContent='Centre one face in the oval. You can take a photo now.'
     inspect(id)
   }catch(err){
     if(id!==generation)return
     stop()
     state.textContent=err.name==='NotAllowedError'?'Camera access is off. Allow it in your browser or choose a photo.':'Camera unavailable. Try switching cameras or choose a photo.'
     $('cameraHelp').textContent=state.textContent
   }finally{if(dialog.open)$('flip').disabled=false}
 }
 $('cameraStart').onclick=()=>{
   if(!navigator.mediaDevices?.getUserMedia){$('cameraHelp').textContent='Camera unavailable in this browser. Choose a photo instead.';return}
   dialog.showModal();start()
 }
 $('capture').onclick=()=>{
   if(!stream||!video.videoWidth||!video.videoHeight)return
   const photo=frame(960)
   close();accept(photo)
   $('cameraHelp').textContent='Captured. Use the camera again to retake.'
 }
 $('flip').onclick=()=>{facing=facing==='user'?'environment':'user';start()}
 $('cameraStop').onclick=close
 dialog.onclose=()=>{if(!dialog.open)stop()}
 dialog.oncancel=stop
 addEventListener('pagehide',close)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)close()})
}
