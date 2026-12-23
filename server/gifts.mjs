// Only ciphertext reaches storage. The URL fragment remains on the recipient's device.
export async function gift(request, bucket) {
  const key = new URL(request.url).pathname.slice('/api/gifts/'.length)
  const headers = {
    'Cache-Control':'no-store',
    'Content-Type':'text/plain; charset=utf-8',
    'X-Content-Type-Options':'nosniff',
    'Access-Control-Allow-Origin':'https://stardust-sr.vercel.app',
    'Access-Control-Allow-Methods':'GET, PUT, OPTIONS',
    'Access-Control-Allow-Headers':'Content-Type'
  }
  const reply = (message, status) => new Response(message,{status,headers})
  if (!/^[a-f0-9]{40}$/.test(key)) return reply('Unknown gift',404)
  if (request.method === 'OPTIONS') return reply(null,204)
  if (!bucket) return reply('Storage unavailable',503)
  const path = 'gifts/v1/'+key
  if (request.method === 'GET') {
    const item = await bucket.get(path)
    if (!item) return reply('Unknown gift',404)
    return reply(item.body,200)
  }
  if(request.method !== 'PUT') return reply('Unsupported method',405)
  const length = Number(request.headers.get('content-length'))
  if(!length || length>196608) return reply('Invalid size',413)
  const body = await request.text()
  if(!/^[a-zA-Z0-9_-]{128,196608}$/.test(body))return reply('Invalid data',400)
  const stored = await bucket.put(path,body,{onlyIf:{etagDoesNotMatch:'*'}})
  return stored ? reply('Saved',201) : reply('Already exists',409)
}
