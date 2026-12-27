// Work in source-image coordinates. Model downloads never include the photograph.
const PortraitMotion=(()=>{
 const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21'
 const models='https://storage.googleapis.com/mediapipe-models/'
 let runtime,face,hair
 const clamp=x=>Math.max(0,Math.min(1,x))
 const smooth=x=>clamp(x)**2*(3-2*clamp(x))
 const row=(points,ids)=>ids.map(i=>[points[i].x,points[i].y].map(x=>Math.round(x*10000)/10000))
 function contours(p){
   const eyes=[
     [row(p,[33,246,161,160,159,158,157,173,133]),row(p,[33,7,163,144,145,153,154,155,133])],
     [row(p,[362,398,384,385,386,387,388,466,263]),row(p,[362,382,381,380,374,373,390,249,263])]
   ]
   return valid(eyes)?eyes:[]
 }
 function valid(eyes){
   if(!Array.isArray(eyes)||eyes.length!==2)return false
   const widths=[]
   for(const eye of eyes){
     if(!Array.isArray(eye)||eye.length!==2)return false
     for(const line of eye){
       if(!Array.isArray(line)||line.length!==9||!line.every(v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&n>.01&&n<.99)))return false
       if(line.some((v,i)=>i&&v[0]<line[i-1][0]-.004))return false
     }
     const [a,b]=eye,w=a[8][0]-a[0][0],h=(b[4][1]-a[4][1])*1.25
     if(w<.045||w>.31||h<w*.13||h>w*.62||Math.abs(a[8][1]-a[0][1])>w*.5)return false
     widths.push(w)
   }
   return Math.min(...widths)>.65*Math.max(...widths)&&eyes[0][0][8][0]<eyes[1][0][0][0]
 }
 async function load(){
   const vision=await import(base+'/vision_bundle.mjs')
   const files=await vision.FilesetResolver.forVisionTasks(base+'/wasm')
   return {vision,files}
 }
 async function landmarks(im){
   const {vision,files}=await(runtime??=load().catch(error=>{runtime=null;throw error}))
   face??=vision.FaceLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:models+'face_landmarker/face_landmarker/float16/1/face_landmarker.task'},runningMode:'IMAGE',numFaces:3,minFaceDetectionConfidence:.65,minFacePresenceConfidence:.7}).catch(error=>{face=null;throw error})
   return (await face).detect(im).faceLandmarks
 }
 async function scan(im){
   const faces=await landmarks(im)
   if(faces.length!==1)return {ready:false,tip:faces.length?'Keep just one face in the oval.':'Move into the light and face the camera.'}
   const p=faces[0],size=p[152].y-p[10].y
   if(size<.36)return {ready:false,tip:'Move a little closer.'}
   if(size>.82)return {ready:false,tip:'Move a little farther back.'}
   if(Math.abs(p[1].x-.5)>.13||Math.abs(p[1].y-.5)>.17)return {ready:false,tip:'Centre your face in the oval.'}
   return {ready:!!contours(p).length,tip:'Look straight ahead with both eyes open.'}
 }
 async function detect(im){
   const found=await landmarks(im)
   const {vision,files}=await runtime
   const result={eyes:[],mask:'',single:found.length===1}
   if(!result.single)return result
   const p=found[0]
   result.eyes=contours(p)
   try{
     hair??=vision.ImageSegmenter.createFromOptions(files,{baseOptions:{modelAssetPath:models+'image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite'},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false}).catch(error=>{hair=null;throw error})
     const seg=(await hair).segment(im)
     try{
       const m=seg.confidenceMasks[1],prob=m.getAsFloat32Array()
       const data=new Uint8Array(72*90)
       const cx=p[1].x,cy=(p[10].y+p[152].y)/2
       const rx=Math.max(.05,Math.abs(p[454].x-p[234].x)*.53)
       const ry=Math.max(.06,Math.abs(p[152].y-p[10].y)*.53)
       for(let i=0;i<data.length;i++){
         const x=(i%72+.5)/72,y=(Math.floor(i/72)+.5)/90
         const confidence=prob[Math.floor(y*m.height)*m.width+Math.floor(x*m.width)]
         const safety=smooth((Math.hypot((x-cx)/rx,(y-cy)/ry)-.94)*6)
         data[i]=Math.round(255*smooth((confidence-.64)/.31)*safety)
       }
       if(data.some(x=>x>32))result.mask=btoa(String.fromCharCode(...data))
     }finally{seg.close()}
   }catch{ /* Retain usable eyelids when segmentation is unavailable. */ }
   return result
 }
 function field(str){
   if(typeof str!=='string'||!/^([a-zA-Z0-9+/]{8640})$/.test(str))return new Uint8Array(6480)
   return Uint8Array.from(atob(str),s=>s.charCodeAt(0))
 }
 function at(line,x){
   for(let i=1;i<line.length;i++){
     const [a,b]=line[i-1],[c,d]=line[i]
     if(x<=c)return b+(d-b)*clamp((x-a)/Math.max(.0001,c-a))
   }
   return line[8][1]
 }
 function make(source,w,h,settings){
   const mask=field(settings.hair),eyes=valid(settings.contours)?settings.contours:[]
   const jewels=Array.isArray(settings.jewels)?settings.jewels.slice(0,2).filter(a=>Array.isArray(a)&&a.length===4&&a.every(n=>Number.isFinite(n)&&n>=0&&n<=1)&&a[2]>.01&&a[2]<=.16&&a[3]>.02&&a[3]<=.23):[]
   const out=new Uint8ClampedArray(source),moving=[],columns=[]
   for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
     const u=x/w,v=y/h
     let swing=0
     for(const [cx,top,width,height] of jewels){
       const depth=(v-top)/height
       const r=Math.hypot((u-cx)*2/width,(depth-.5)*2)
       if(r<1)swing=depth*smooth((1-r)*4)*height*h*.072
     }
     const mx=u*72-.5,my=v*90-.5
     const a=Math.floor(mx),b=Math.floor(my),i=b*72+a
     if(a<0||a>=71||b<0||b>=89)continue
     const m=((mask[i]*(1-mx+a)+mask[i+1]*(mx-a))*(1-my+b)+(mask[i+72]*(1-mx+a)+mask[i+73]*(mx-a))*(my-b))/255
     const drift=m*(.18+.82*smooth(v*1.7))*w*.012
     if(drift>.01||swing>0)moving.push([x,y,drift,swing])
   }
   for(const [upper,lower] of eyes){
     for(let x=Math.ceil(w*upper[0][0]);x<w*upper[8][0];x++){
       const top=at(upper,x/w)*h,bottom=at(lower,x/w)*h
       if(bottom-top>1)columns.push([x,top,bottom])
     }
   }
   function sample(x,y,sx,sy,shade){
     const j=(y*w+x)*4
     sx=Math.max(0,Math.min(w-1.01,sx));sy=Math.max(0,Math.min(h-1.01,sy))
     const ix=sx|0,iy=sy|0,dx=sx-ix,dy=sy-iy
     for(let k=0;k<3;k++){
       const i=(iy*w+ix)*4+k
       out[j+k]=shade*((source[i]*(1-dx)+source[i+4]*dx)*(1-dy)+(source[i+w*4]*(1-dx)+source[i+w*4+4]*dx)*dy)
     }
   }
   return (time,blink,amp,breeze=true,swingOn=true)=>{
     out.set(source)
     const wind=smooth((time-2.15)/.72)*smooth((12.35-time)/.72)
     const pendulum=wind*(Math.sin(time*3.45)+blink*.26)
     const waves=Array.from({length:h},(_,y)=>wind*(.88+amp*.12)*(.8*Math.sin(time*1.82-y/h*3)+.3*Math.sin(time*3.1-y/h*6)))
     for(const [x,y,drift,swing] of moving){
       const dx=swingOn&&swing?swing*pendulum:breeze?drift*waves[y]:0
       sample(x,y,x-dx,y,1)
     }
     if(blink>0)for(const [x,top,bottom] of columns){
       const height=bottom-top
       const edge=top+height*.86*blink
       const lower=bottom-height*.14*blink
       for(let y=Math.max(0,Math.floor(top));y<=Math.min(h-1,Math.ceil(bottom));y++){
         const upperWeight=clamp(edge-y+.85),lowerWeight=clamp(y-lower+.65)
         const coverage=Math.max(upperWeight,lowerWeight)*clamp(blink*6)
         if(!coverage)continue
         const skin=lowerWeight>upperWeight?bottom+1.2:top-1.35-(1-clamp((y-top)/height))*height*.33
         const lash=1-.58*Math.exp(-((y-edge)**2)/Math.max(.85,height*.13))
         const j=4*(y*w+x)
         sample(x,y,x,skin,lash)
         for(let k=0;k<3;k++)out[j+k]=source[j+k]*(1-coverage)+out[j+k]*coverage
       }
     }
     return out
   }
 }
 return {make,detect,scan,field,valid}
})()
