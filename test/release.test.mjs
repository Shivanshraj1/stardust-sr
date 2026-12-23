import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const read = path => readFileSync(path, 'utf8')
const root = JSON.parse(read('vercel.json')).outputDirectory
const html = read(root + '/index.html')
const script = read(root + '/app.js')

test('all local assets resolve from the deployment directory', () => {
  for (const [, file] of (html + script).matchAll(/(?:src=|href=|url\(|new Audio\()["']([\w.-]+\.[\w]+)/g)) {
    assert.ok(existsSync(root + '/' + file), file)
  }
  for (const icon of JSON.parse(read(root + '/site.webmanifest')).icons) {
    assert.ok(existsSync(root + '/' + icon.src))
  }
})

test('every player control has a matching element', () => {
  for (const [, id] of script.matchAll(/\$\('([^']+)'\)/g)) {
    if (id !== 'retry') assert.ok(html.includes('id="' + id + '"'), id)
  }
})

test('the gallery images are checked in', () => {
  for (const [, file] of read('README.md').matchAll(/(docs\/[\w-]+\.jpg)/g)) {
    assert.ok(existsSync(file), file)
  }
})

test('ribbon opens, releases and resets without losing the knot', () => {
  const elements = {}
  const find = id => {
    assert.ok(html.includes('id="' + id + '"'), id)
    return elements[id] ??= {
      style: {},
      setAttribute(key, value) {
        assert.doesNotMatch(String(value), /NaN|Infinity/)
        this[key] = value
      }
    }
  }
  const from = script.indexOf('function ribbonFrame(')
  const to = script.indexOf('function untieRibbon(')
  const frame = Function('$', 'ease', script.slice(from, to) + 'return ribbonFrame')(
    find, x => Math.max(0, Math.min(1, x))
  )
  frame(0)
  const tied = elements.tail.d
  for (let tick = 1; tick <= 180; tick++) frame(tick / 60)
  assert.equal(elements.bow.style.opacity, 0)
  assert.notEqual(elements.tail.d, tied)
  frame(0)
  assert.equal(elements.bow.style.opacity, 1)
  assert.equal(elements.tail.d, tied)
})

test('every original track is available alongside the opening shimmer', () => {
  const choices = [...html.matchAll(/<option value="([a-z]+)">/g)].map(m => m[1])
  assert.deepEqual(choices, ['dusk', 'radio', 'bhangra'])
  for(const id of ['dawn', ...choices]) {
    assert.ok(readFileSync(root + '/music/' + id + '.mp3').length > 100000)
  }
})

test('the chosen passage gets a full 15 seconds after the intro', () => {
  const start = script.indexOf('function audioAt(')
  const end = script.indexOf('const format=', start)
  const calls = []
  const ctx = {
    currentTime: 2,
    createBufferSource: () => ({connect(){}, start(...args){calls.push(args)}}),
    createGain: () => ({connect(){}, gain:{setValueAtTime(){}, linearRampToValueAtTime(){}}})
  }
  const play = Function('ctx', 'buffer', 'dest', 'quiet', 'stopClip', 'initAudio',
    'let source;'+script.slice(start,end)+';return audioAt')(ctx,{duration:35},{},()=>{},()=>{},()=>{})
  play(20,false,8)
  play(20,false,0)
  assert.deepEqual(calls, [[10.005,20,15],[2.005,20,15]])
})

test('the export writer can package video with and without audio', async () => {
  const writer = Function(read(root + '/export.js') + ';return FilmWriter')()
  for(const audio of [true,false]) {
    const file = await writer.mux([{track:1,time:0,key:true,data:new Uint8Array(1)}],15000,audio)
    assert.equal(file.type,'video/webm')
    assert.equal((await file.text()).includes('OpusHead'), audio)
  }
})

test('gift storage accepts encrypted text once and does not list gifts', async()=>{
  const {gift}=await import('../server/gifts.mjs')
  const map=new Map()
  const bucket={
    async put(key,data){if(map.has(key))return null;map.set(key,data);return true},
    async get(key){return map.has(key)?{body:map.get(key)}:null}
  }
  const call=(id,body)=>gift(new Request('https://studio.test/api/gifts/'+id,
    body?{method:'PUT',body,headers:{'content-length':String(body.length)}}:{}),bucket)
  const id='a'.repeat(40),data='B'.repeat(2500)
  assert.equal((await call('')).status,404)
  assert.equal((await call(id,'<html>')).status,400)
  assert.equal((await call(id,data)).status,201)
  assert.equal((await call(id,data)).status,409)
  assert.equal(await (await call(id)).text(),data)
})

test('personal audio keeps the chosen range in full and portrait downloads', async () => {
  const mix=script.slice(script.indexOf('async function soundtrack'),script.indexOf('let encoding='))
  const starts=[], stops=[]
  const uploaded={duration:18}
  class Context {
    createBufferSource(){
      return {playbackRate:{},connect(){},start(...args){starts.push([this.buffer,...args])},stop(t){stops.push(t)}}
    }
    createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}}}
    startRendering(){return true}
  }
  const getMix=new Function('OfflineAudioContext','personalClip','opening','buffer','seek',mix+';return soundtrack')
  for(const opening of [8,0]){
    await getMix(Context,{audio:uploaded,offset:3},opening,null,{value:0})(opening?{}:null)
    assert.deepEqual(starts.at(-1),[uploaded,opening,3])
    assert.equal(stops.at(-1),opening+15)
  }
})

test('motion leaves the entire settled portrait on a single plane',()=>{
  const source=script.slice(script.indexOf('function paintPortrait'),script.indexOf('function draw(now)'))
  const paint=new Function('ease','musicEnergy','beats','pi','noName',source+';return paintPortrait')(
    n=>Math.max(0,Math.min(1,n)),[],[],Math.PI,true)
  for(const preview of [true,false])for(const motion of [true,false])for(const time of [2.7,6.8,10.6]){
    const calls=[]
    const g=new Proxy({drawImage(...args){calls.push(args)}},{get:(o,k)=>o[k]??(()=>{})})
    paint(time,g,390,844,{motion,blink:false},'portrait',[],[],preview)
    assert.deepEqual(calls,[['portrait',-48,-60,96,120]])
  }
})

const motion=Function(read(root+'/motion.js')+';return PortraitMotion')()
const eye=(cx,cy)=>[-1,1].map(dir=>Array.from({length:9},(_,i)=>[cx+(i-4)*.016,cy+dir*.019*Math.sin(i*Math.PI/8)]))
const contours=[eye(.35,.42),eye(.65,.42)]
const pixels=Uint8ClampedArray.from({length:288*360*4},(_,i)=>i%4===3?255:i%239)
test('blink changes only the two traced eyes and resets exactly',()=>{
  assert.ok(motion.valid(contours))
  assert.equal(motion.valid([eye(.3,.4),eye(.32,.4)]),false)
  assert.equal(motion.valid([eye(.3,.4),[contours[1][0],contours[1][0]]]),false)
  const frame=motion.make(pixels,288,360,{contours})
  const closed=frame(2.7,1,0)
  let count=0
  for(let i=0;i<closed.length;i+=4)if(closed[i]!==pixels[i]){
    count++
    const x=i/4%288/288,y=Math.floor(i/4/288)/360
    assert.ok(y>.39&&y<.45&&(Math.abs(x-.35)<.066||Math.abs(x-.65)<.066))
  }
  assert.ok(count>150)
  assert.deepEqual(frame(3,0,0),pixels)
})
test('breeze and earring motion are confined to selected regions',()=>{
  const mask=Uint8Array.from({length:6480},(_,i)=>i%72<10?255:0)
  const frame=motion.make(pixels,288,360,{hair:btoa(String.fromCharCode(...mask)),jewels:[[.8,.5,.1,.15]]})
  const a=frame(4,0,.3).slice(),b=frame(4.5,0,.3)
  let hair=0,jewel=0
  for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]){
    const x=i/4%288/288,y=Math.floor(i/4/288)/360
    if(x<.15)hair++
    else if(x>.74&&x<.86&&y>.5&&y<.65)jewel++
    else assert.fail('Unexpected movement')
  }
  assert.ok(hair>100&&jewel>100)
})
