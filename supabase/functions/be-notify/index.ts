import webpush from 'npm:web-push@3.6.7'
// Only short-lived, single-use tickets issued by the database can dispatch.
Deno.serve(async req=>{
 const deny=()=>new Response(null,{status:403})
 if(req.method!=='POST')return deny()
 try{
  const {ticket}=await req.json()
  if(typeof ticket!=='string'||!/^[a-f0-9-]{36}$/.test(ticket))return deny()
  const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const response=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/be_push_claim',{
   method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
   body:JSON.stringify({ticket_id:ticket,candidate:webpush.generateVAPIDKeys()})})
  if(!response.ok)return new Response(null,{status:503})
  const job=await response.json()
  if(!job)return deny()
  webpush.setVapidDetails('https://okzpfhjdckmoawmwmydu.supabase.co',job.keys.publicKey,job.keys.privateKey)
  const results=await Promise.allSettled((job.devices||[]).map(async sub=>{
   const url=new URL(sub.endpoint)
   if(url.protocol!=='https:'||! /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/.test(url.host))throw Error()
   const r=webpush.generateRequestDetails(sub,'Nova notificação',{TTL:300})
   const sent=await fetch(url,{method:'POST',headers:r.headers,body:r.body,redirect:'error',signal:AbortSignal.timeout(8000)})
   if(!sent.ok)throw Error()
  }))
  return Response.json({sent:results.filter(x=>x.status==='fulfilled').length})
 }catch{return new Response(null,{status:400})}
})