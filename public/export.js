// WebM writer for the studio's fixed VP8/Opus tracks. Times are milliseconds.
const FilmWriter = (() => {
 const u8 = (...x) => Uint8Array.from(x)
 function uint(n) {
   const bytes = []
   do { bytes.unshift(n % 256); n = Math.floor(n / 256) } while(n)
   return Uint8Array.from(bytes)
 }
 function size(n) {
   let len=1
   while(n>=2**(7*len)-1) len++
   return uint(n+2**(7*len))
 }
 function elem(id,...parts) {
   const data=new Blob(parts.map(p=>typeof p==='number'?uint(p):p))
   return new Blob([uint(id),size(data.size),data])
 }
 function float(x){
   const b=new ArrayBuffer(8)
   new DataView(b).setFloat64(0,x)
   return b
 }
 function mux(packets,duration,audio){
   const header=elem(0x1a45dfa3,elem(0x4286,1),elem(0x42f7,1),elem(0x42f2,4),
     elem(0x42f3,8),elem(0x4282,'webm'),elem(0x4287,4),elem(0x4285,2))
   const info=elem(0x1549a966,elem(0x2ad7b1,1000000),elem(0x4489,float(duration)),
     elem(0x4d80,'Stardust'),elem(0x5741,'Stardust'))
   const video=elem(0xae,elem(0xd7,1),elem(0x73c5,1),elem(0x83,1),elem(0x86,'V_VP8'),
     elem(0x23e383,33333333),elem(0xe0,elem(0xb0,1080),elem(0xba,1920)))
   const sound=audio?elem(0xae,elem(0xd7,2),elem(0x73c5,2),elem(0x83,2),elem(0x86,'A_OPUS'),
     elem(0x63a2,'OpusHead',u8(1,2,56,1,128,187,0,0,0,0,0)),elem(0x56aa,6500000),
     elem(0x56bb,80000000),elem(0xe1,elem(0xb5,float(48000)),elem(0x9f,2))):''
   const tracks=elem(0x1654ae6b,video,sound)
   const clusters=[],cues=[]
   let offset=info.size+tracks.size,base=0,blocks=[]
   function flush(){
     const cluster=elem(0x1f43b675,elem(0xe7,base),...blocks)
     clusters.push(cluster)
     cues.push(elem(0xbb,elem(0xb3,base),elem(0xb7,elem(0xf7,1),elem(0xf1,offset))))
     offset+=cluster.size
     blocks=[]
   }
   packets.sort((a,b)=>a.time-b.time||a.track-b.track)
   for(const {time,track,key,data} of packets){
     if(track===1&&key&&time>base){flush();base=time}
     const d=time-base
     blocks.push(elem(0xa3,u8(0x80|track,d>>8,d,key?128:0),data))
   }
   flush()
   const segment=elem(0x18538067,info,tracks,...clusters,elem(0x1c53bb6b,...cues))
   return new Blob([header,segment],{type:'video/webm'})
 }
 async function encode(canvas,seconds,audio,draw){
   const packets=[]
   let failure
   function output(track){
     return chunk=>{
       const data=new Uint8Array(chunk.byteLength)
       chunk.copyTo(data)
       packets.push({data,time:Math.max(0,Math.round(chunk.timestamp/1000)),key:chunk.type==='key',track})
     }
   }
   const error=e=>{failure=e}
   const video=new VideoEncoder({output:output(1),error})
   let sound
   try{
     video.configure({codec:'vp8',width:1080,height:1920,bitrate:12000000,framerate:30,latencyMode:'realtime'})
     if(audio){
       sound=new AudioEncoder({output:output(2),error})
       sound.configure({codec:'opus',sampleRate:48000,numberOfChannels:2,bitrate:160000})
       const data=new Float32Array(1920)
       for(let i=0;i<audio.length;i+=960){
         audio.copyFromChannel(data.subarray(0,960),0,i)
         audio.copyFromChannel(data.subarray(960),1,i)
         const part=new AudioData({format:'f32-planar',sampleRate:48000,numberOfChannels:2,numberOfFrames:960,timestamp:Math.round(i/48000*1e6),data})
         sound.encode(part);part.close()
         while(sound.encodeQueueSize>32&&!failure)await new Promise(r=>setTimeout(r,2))
         if(failure)throw failure
       }
       await sound.flush()
     }
     for(let i=0;i<seconds*30;i++){
       if(failure)throw failure
       draw(i/30)
       const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/30),duration:33333})
       video.encode(frame,{keyFrame:i%60===0})
       frame.close()
       if(i%4===0||video.encodeQueueSize>4)await new Promise(r=>setTimeout(r,0))
       while(video.encodeQueueSize>6&&!failure)await new Promise(r=>setTimeout(r,5))
     }
     await video.flush()
     if(failure)throw failure
     return mux(packets,seconds*1000,!!audio)
   } finally{
     if(video.state!=='closed')video.close()
     if(sound&&sound.state!=='closed')sound.close()
   }
 }
 return {encode,mux}
})()
