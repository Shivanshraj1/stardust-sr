import { getCache } from '@vercel/functions'

export default async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Content-Type','text/plain')
  const { id }=req.query
  const writing=['POST','PUT'].includes(req.method)
  if(typeof id!=='string'||!/^[a-f0-9]{40}$/.test(id))return res.status(400).end('Invalid gift')
  if(!writing && req.method!=='GET')return res.status(405).end()
  const body=writing?req.body:undefined
  const valid=value=>typeof value==='string' && /^[a-zA-Z0-9_-]{128,196608}$/.test(value)
  if(writing&&!valid(body))return res.status(400).end('Invalid data')
  const key='gift-v1-'+id
  const cache=getCache()
  const cached=await cache.get(key)
  if(valid(cached))return writing?res.status(409).end():res.status(200).end(cached)
  try{
    const upstream=await fetch('https://stardust-sr-wishes.magneticfeast9.chatgpt.site/api/gifts/'+id,{
      method:writing?'PUT':'GET',body,signal:AbortSignal.timeout(5000)
    })
    const data=await upstream.text()
    if(upstream.status===409)return res.status(409).end()
    if(upstream.ok && (writing?data==='Saved':valid(data)))return res.status(upstream.status).end(data)
    console.warn('Gift store status',upstream.status)
  }catch{console.warn('Gift store unreachable')}
  if(!writing)return res.status(404).end('Gift unavailable')
  await cache.set(key,body,{ttl:604800})
  if(await cache.get(key)!==body)return res.status(503).end('Storage unavailable')
  return res.status(201).end('Temporary')
}
