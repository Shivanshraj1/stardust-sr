import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
const script=read('public/app.js'),html=read('public/index.html'),camera=read('public/camera.js')
const motion=Function(read('public/motion.js')+';return PortraitMotion')()
const cropFns=script.slice(script.indexOf('function validDensity'),script.indexOf('async function prepare'))
const {validDensity,normalCrop,eyeFrame}=Function('PortraitMotion',cropFns+';return {validDensity,normalCrop,eyeFrame}')(motion)
test('every UI id is unique and camera controls are present',()=>{
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size)
 for(const [,id] of camera.matchAll(/\$\('([^']+)'\)/g))assert.ok(ids.includes(id))
})
test('all density presets and invalid settings',()=>{
 for(let i=0;i<=4;i++)assert.equal(validDensity(i),i)
 for(const i of [-1,1.2,5,null,'3',NaN])assert.equal(validDensity(i),2)
})
test('crop stays inside the source, including extreme and missing positions',()=>{
 for(const x of [0,1,NaN,Infinity,.2])for(const width of [.5,1,0,3,undefined]){
   const c=normalCrop({x,y:x,width})
   assert.ok(c.x>=c.width/2&&c.x+c.width/2<=1)
   assert.ok(c.y>=c.height/2&&c.y+c.height/2<=1)
   assert.equal(c.height,c.width*.32)
 }
 assert.deepEqual(eyeFrame([]),normalCrop())
})
function setup(getUserMedia){
 const dom={},$=id=>dom[id]??={open:false,showModal(){this.open=true},close(){this.open=false},style:{},classList:{remove(){},toggle(){}},play:async()=>{},videoWidth:600,videoHeight:800}
 const events={},listen=(e,f)=>events[e]=f
 const document={addEventListener:listen,createElement:()=>({getContext:()=>({translate(){},scale(){},drawImage(){}})})}
 const init=Function('navigator','document','addEventListener',camera+';return portraitCamera')({mediaDevices:{getUserMedia}},document,listen)
 let chosen
 init($,async()=>({ready:true}),image=>chosen=image)
 $('cameraStart').onclick()
 return {$,events,chosen:()=>chosen}
}
const tick=()=>new Promise(r=>setImmediate(r))
test('camera denied gives a photo fallback and cannot capture',async()=>{
 const {$}=setup(async()=>{throw Object.assign(Error(),{name:'NotAllowedError'})})
 await tick()
 assert.match($('cameraHelp').textContent,/choose a photo/)
 assert.ok($('capture').disabled)
})
test('no audio requested, tracks stop on capture, cancel or page exit',async()=>{
 for(const action of ['capture','cameraStop','pagehide']){
   let stopped=false
   const track={stop(){stopped=true}}
   const {$,events,chosen}=setup(async opts=>{
     assert.equal(opts.audio,false)
     return {getTracks:()=>[track],getVideoTracks:()=>[track]}
   })
   await tick()
   assert.equal($('capture').disabled,false)
   if(action==='pagehide')events.pagehide()
   else $(action).onclick()
   assert.equal(stopped,true)
   assert.equal($('live').srcObject,null)
   assert.equal(!!chosen(),action==='capture')
 }
})
test('cancelling before permission resolves cannot leave a camera active',async()=>{
 let finish,stopped=false
 const {$}=setup(()=>new Promise(r=>finish=r))
 $('cameraStop').onclick()
 finish({getTracks:()=>[{stop(){stopped=true}}]})
 await tick()
 assert.equal(stopped,true)
})
test('gift settings are bounded and incompatible media rejected',()=>{
 const restore=Function('PortraitMotion',cropFns+';let person,photo,style={};const tracks=[];'+script.slice(script.indexOf('function restore'),script.indexOf('async function reveal'))+';return restore')(motion)
 for(const src of ['data:text/html,hi','data:image/jpeg;base64,1234',null]){
   assert.throws(()=>restore(new TextEncoder().encode(JSON.stringify(['Friend',src,{}]))))
 }
})
test('browser policy restricts cameras, scripts and embedding',()=>{
 const headers=Object.fromEntries(JSON.parse(read('vercel.json')).headers[0].headers.map(h=>[h.key,h.value]))
 assert.match(headers['Permissions-Policy'],/camera=\(self\), microphone=\(\)/)
 assert.match(headers['Content-Security-Policy'],/frame-ancestors 'none'/)
 assert.doesNotMatch(headers['Content-Security-Policy'].split(';')[1],/ 'unsafe-inline'| 'unsafe-eval'/)
 assert.doesNotMatch(script+camera,/\.innerHTML\s*=|document\.write\(/)
})

const gridCode=script.slice(script.indexOf('function letterGrid'),script.indexOf('async function buildPortrait'))
const {letterGrid,stampLetters}=Function(cropFns+gridCode+';return {letterGrid,stampLetters}')()
test('merge boundaries align with complete letter cells at every density',()=>{
 for(let density=0;density<5;density++){
   const grid=letterGrid(false,density)
   const {tile,cell,cols,rows}=grid
   assert.equal(tile%cell,0)
   assert.equal(grid.length*tile**2,cols*rows*cell**2)
   for(const [,,x,y] of grid){
     assert.equal(x%cell,0);assert.equal(y%cell,0)
     assert.ok(x+tile<=cols*cell&&y+tile<=rows*cell)
   }
   const eye=letterGrid(true,density)
   assert.equal(eye.tile,eye.cell)
   assert.ok(Number.isInteger(eye.rows))
 }
})
test('wide and tall characters stay inside the grid, including the final row',()=>{
 const metrics={actualBoundingBoxLeft:10,actualBoundingBoxRight:120,actualBoundingBoxAscent:105,actualBoundingBoxDescent:27}
 for(const eyes of [true,false])for(let d=0;d<5;d++){
   const grid=letterGrid(eyes,d)
   let count=0
   const canvas={fillRect(){},measureText:()=>metrics,fillText(char,x,y){
     const ratio=parseFloat(this.font.split(' ')[1])/100
     assert.ok(x%grid.cell>=ratio*10&&x%grid.cell+ratio*120<grid.cell)
     assert.ok(y%grid.cell>=ratio*105&&y%grid.cell+ratio*27<grid.cell)
     count++
   }}
   stampLetters(canvas,['A','ग','É'],grid)
   assert.equal(count,grid.cols*grid.rows)
 }
})
test('switching breeze off during playback immediately restores the unchanged source',()=>{
 const data=Uint8ClampedArray.from({length:96*120*4},(_,i)=>i%223)
 const render=motion.make(data,96,120,{hair:btoa(String.fromCharCode(...new Uint8Array(6480).fill(255)))})
 assert.notDeepEqual(render(4,0,.5,true),data)
 assert.deepEqual(render(4,0,.5,false),data)
})
test('select all with no hair mask keeps blink on while marking hair and earrings',()=>{
 const boxes={wind:{},blink:{},swing:{}}
 const draft={motion:true,focus:'full',jewels:[],contours:[]},brush=new Uint8Array(6480)
 const {setEffects,selectedLook}=Function('$','draft','brush','PortraitMotion','updateMotion','maskString',
   script.slice(script.indexOf('function setEffects'),script.indexOf("$('allMotion').onclick"))+
   script.slice(script.indexOf('function selectedLook'),script.indexOf("$('styleBox').onclose"))+
   'return {setEffects,selectedLook}')(id=>boxes[id],draft,brush,{valid:()=>true},()=>{},()=>'mask')
 setEffects(true)
 assert.ok(boxes.wind.checked&&boxes.blink.checked&&boxes.swing.checked)
 assert.equal(selectedLook().hair,'')
 brush[0]=200
 draft.jewels.push([.2,.4,.05,.1])
 for(const key of Object.keys(boxes)){
   boxes[key].checked=false
   const look=selectedLook()
   assert.equal(!!look.hair,key!=='wind')
   assert.equal(look.blink,key!=='blink')
   assert.equal(!!look.jewels.length,key!=='swing')
   boxes[key].checked=true
 }
 setEffects(false)
 assert.ok(Object.values(boxes).every(b=>!b.checked))
 setEffects(true)
 assert.equal(selectedLook().hair,'mask')
 assert.equal(selectedLook().jewels.length,1)
})
test('particle budget covers every row of dense lettering and the descender',()=>{
 const sample=Function(script.slice(script.indexOf('function sampleName'),script.indexOf('const nameFont'))+';return sampleName')()
 const ink=new Uint8Array(1000*260*4)
 for(let y=30;y<230;y++)for(let x=0;x<(y<170?720:28);x++)ink[(y*1000+x)*4+3]=255
 const dots=sample(ink,1000,260,5400)
 assert.equal(dots.length,5400)
 const rows=new Set(dots.map(([,y])=>Math.floor(y*500+130)))
 assert.equal(rows.size,200)
 assert.ok(rows.has(229))
 assert.deepEqual(sample(new Uint8Array(4),1,1,5400),[[0,0]])
})
