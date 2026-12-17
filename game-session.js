// Include only in a final module served at modules/<slug>/<version>/index.html.
(()=>{
 const slug=location.pathname.match(/\/modules\/([a-z0-9-]+)\/[^/]+\//)?.[1];
 if(!slug)return;
 const endpoint='https://okzpfhjdckmoawmwmydu.supabase.co/rest/v1/rpc/';
 const apiKey='sb_publishable_hF29Hv9P7Snfj2utKL-XjA_PvE0oK5a';
 const session=()=>JSON.parse(sessionStorage.getItem('be.session')||localStorage.getItem('be.session')||'null');
 const identity=session()?.email;
 async function call(command,body){
  const current=session();
  if(!current?.token||current.email!==identity)return null;
  const response=await fetch(endpoint+command,{method:'POST',headers:{apikey:apiKey,Authorization:'Bearer '+current.token,'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'error',cache:'no-store'});
  if(!response.ok)throw Error('Sessão indisponível');
  return response.json().catch(()=>null);
 }
 async function pulse(){
  if(!document.hidden)await call('be_playing',{game_id:slug}).catch(()=>{});
 }
 window.buedaedgyRoom=async()=>{
  const data=await call('be_party',{action:'read',data:{}});
  return data?.room?.game===slug?data.room:null;
 };
 pulse();setInterval(pulse,40000);document.addEventListener('visibilitychange',pulse);
})();