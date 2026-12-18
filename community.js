'use strict';
const base='https://okzpfhjdckmoawmwmydu.supabase.co';
const publicKey='sb_publishable_hF29Hv9P7Snfj2utKL-XjA_PvE0oK5a';
const message=text=>find('#feedback').textContent=text;
let frame=null,activeGame='',frameUser=null;
let session=null, member=null, busy=false;
const key='be.session';
let persistent=false, recovery=null;
function stored(storageKey){
 try{
  const value=JSON.parse(window[storageKey].getItem(key));
  return value?.token && value?.refresh ? value : null;
 }catch{return null}
}
session=stored('sessionStorage');
if(!session){session=stored('localStorage');persistent=!!session}
function remember(data,keep=persistent){
 session=data?{token:data.access_token,refresh:data.refresh_token,email:data.user.email}:null;
 try{
  sessionStorage.removeItem(key);
  if(persistent&&!keep||persistent&&!session)localStorage.removeItem(key);
  persistent=!!session&&keep;
  if(session)(persistent?localStorage:sessionStorage).setItem(key,JSON.stringify(session));
 }catch{find('#storageWarning').hidden=false}
}
window.addEventListener('storage',e=>{
 if(e.key!==key||!persistent)return;
 const current=stored('localStorage');
 if(current?.email!==session?.email){location.reload();return}
 session=current;
});
let renewing=null;
function renew(){
 if(!renewing)renewing=rotateSession().finally(()=>{renewing=null});
 return renewing;
}
async function rotateSession(){
 const original=session;
 const rotate=async()=>{
  if(persistent){
   const latest=stored('localStorage');
   if(!latest||latest.email!==original.email)throw new Error('Session changed');
   if(latest.refresh!==original.refresh){session=latest;return}
  }
  try{
   const fresh=await post('/auth/v1/token?grant_type=refresh_token',{refresh_token:original.refresh});
   if(session!==original||persistent&&stored('localStorage')?.refresh!==original.refresh)return;
   remember(fresh);
  }catch(e){if(session===original&&[400,401].includes(e.status)){remember(null);member=null;render()}throw e}
 };
 if(persistent&&navigator.locks)return navigator.locks.request('buedaedgy.refresh',rotate);
 return rotate();
}
async function post(path,body,token,method='POST'){
 const headers={apikey:publicKey,'Content-Type':'application/json'};
 if(token) headers.Authorization='Bearer '+token;
 const response=await fetch(base+path,{method,headers,redirect:'error',cache:'no-store',credentials:'omit',body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
 const result=await response.json().catch(()=>null);
 if(!response.ok) throw Object.assign(new Error(result?.message),{status:response.status,reason:result?.error_code});
 return result;
}
async function sync(op='read',payload={}){
 const call=()=>post('/rest/v1/rpc/be_dashboard',{op,payload},session.token);
 let data;
 try{data=await call()}catch(error){
  if(error.status!==401) throw error;
  await renew();
  data=await call();
 }
 if(data.error){message(data.error==='duplicate'?'Já existe um pedido ou amizade.':'Código inválido ou pedidos desativados.');return}
 const unlocked=member && data.badges.some((earned,i)=>earned&&!member.badges[i]);
 const reward=unlocked?data.xp-member.xp:0;
 member=data;
 render();
 if(reward>0){
  if(op==='save')notify('Conquista desbloqueada · +'+reward+' XP');
  celebrate(op==='accept'&&prefs.open?prefs:document.body);
 }
}
async function run(task){
 if(busy)return;
 busy=true;
 prefs.setAttribute('aria-busy','true');
 message('A sincronizar…');
 try{await task();if(find('#feedback').textContent==='A sincronizar…')message('')}
 catch(e){
  message(e.status===429||e.message==='slow_down'?'Aguarda uns segundos antes de tentar novamente.':
   e.reason==='weak_password'?'Escolhe uma palavra-passe mais forte.':
   e.reason==='same_password'?'A nova palavra-passe deve ser diferente da anterior.':
   e.reason==='email_not_confirmed'?'Confirma o teu email antes de entrar.':
   e.status===400||e.status===401||e.status===422?'Verifica os dados da conta e a confirmação do email.':
   'Não foi possível sincronizar. Verifica a ligação e tenta novamente.');
  if(prefs.open&&motionAllowed())find('#feedback').animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:190});
  if(!prefs.open)find('#mode').textContent='Sincronização pendente. Abre Conta para tentar novamente.';
 }finally{busy=false;prefs.removeAttribute('aria-busy')}
}
function element(tag,text){
 const node=document.createElement(tag);node.textContent=text;return node;
}
function render(){
 apply(member?.name||(session?'Conta':read('name')),read('reduce')==='true');
 find('#auth').hidden=!!session||!!recovery;
 find('#resetForm').hidden=!recovery;
 find('#session').hidden=!session||!!recovery;
 find('#identity').textContent=session?.email||'';
 find('#personal').hidden=!member;
 find('#network').hidden=!member;
 find('#alias').value=member?.name||(session?'':read('name'))||'';
 find('#alias').required=!!member;
 find('#alias').disabled=!!session&&!member;
 find('#profile form').elements.icon.value=member?.icon||'◆';
 find('#invites').checked=!!member?.invites;
 find('#shareStats').checked=!!member?.shareStats;
 find('#sounds').checked=read('sounds')==='true';
 find('#vibrate').checked=read('vibrate')==='true';
 drawInbox();
 find('#levelMain').hidden=!member;
 drawLevel(find('#levelMain'),member?.xp);
 drawLevel(find('#levelProfile'),member?.xp);
 find('#reduce').checked=document.body.classList.contains('reduced');
 find('#mode').textContent=member?member.icon+'  '+member.xp+' XP · Perfil da conta':session?'Perfil pendente. Sincroniza em Conta.':'Modo convidado · Apenas neste navegador';
 const friends=member?.friends||[];
 const count=friends.filter(f=>f.accepted).length;
 const pending=friends.filter(f=>!f.accepted&&f.incoming).length;
 find('#pending').hidden=!pending;
 find('#pending').textContent=String(pending);
 find('#manage').textContent=pending?'Gerir ('+pending+')':'Gerir';
 find('.social p').textContent=member?count+' amigos · '+pending+' pedidos recebidos':'Entra na tua conta para adicionar amigos.';
 find('#friendInfo').textContent=member?(member.invites?'Partilha o teu código com amigos.':'Para receber pedidos, ativa a opção em Perfil.'):'Entra pelo separador Conta para gerir amizades.';
 find('#copy').textContent='Copiar código · '+(member?.code||'');
 find('#contacts').replaceChildren();
 find('#searchFriend').hidden=!friends.length;
 if(!friends.length)find('#searchFriend').value='';
 const priority=f=>f.accepted?1:f.incoming?0:2;
 for(const friend of [...friends].sort((a,b)=>priority(a)-priority(b)||a.name.localeCompare(b.name,'pt'))){
  const row=element('div','');row.className='contact';
  row.append(element('strong',friend.icon+' '+friend.name),element('p',friend.accepted?'Amigo':friend.incoming?'Pedido recebido':'Pedido enviado'));
  if(friend.accepted&&friend.id){
   row.dataset.person=friend.id;
   if(friend.photo){
    const img=document.createElement('img');img.className='face';img.alt='';
    row.firstChild.prepend(img);portrait(friend.id,friend.photo,img);
   }
  }
  if(friend.accepted)friendProfile(row,friend);
  function action(label,op){
   const button=element('button',label);
   button.onclick=()=>run(async()=>{
    await sync(op,{token:friend.token});
    message(op==='accept'?'✓ Pedido aceite · '+member.xp+' XP':'✓ '+(friend.accepted?'Amizade removida':'Pedido removido'));
   });
   row.append(button);
  }
  if(friend.incoming&&!friend.accepted)action('Aceitar','accept');
  action(friend.accepted?'Remover':friend.incoming?'Recusar':'Cancelar pedido','remove');
  find('#contacts').append(row);
 }
 searchFriends();
 const earned=member?.badges.filter(Boolean).length||0;
 find('#fraction').textContent=earned+' / 2';
 find('#milestones progress').value=earned;
 const total=earned+(member?.games?.length||0);
 profileView(count,total);
 startPresence();
 find('.summary p').textContent=member?total+(total===1?' conquista · ':' conquistas · ')+member.xp+' XP':'Ainda sem conquistas';
 find('#score').textContent=member?member.xp+' XP · '+total+(total===1?' conquista':' conquistas'):'Entra numa conta para guardar o teu progresso.';
 find('#badges').replaceChildren();
 function badge(title,desc,done){
  const card=element('div','');card.className='empty';card.dataset.done=done?'yes':'no';
  card.append(element('strong',(done?'✓ ':'◇ ')+title),element('p',desc));
  find('#badges').append(card);
 }
 badge('À tua maneira','Guarda o teu perfil · 25 XP',member?.badges[0]);
 badge('Em boa companhia','Faz a primeira amizade · 50 XP',member?.badges[1]);
 for(const title of member?.games||[])badge(title,'Desbloqueada',true);
 filterBadges();drawActivity();refreshGame();
}
const normalizeName=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function searchFriends(){
 const query=normalizeName(find('#searchFriend').value);
 const rows=[...find('#contacts').children];
 for(const row of rows)row.hidden=!normalizeName(row.firstChild.textContent).includes(query);
 find('#noMatch').hidden=!rows.length||rows.some(row=>!row.hidden);
}
find('#searchFriend').oninput=searchFriends;
const reducedSystem=matchMedia('(prefers-reduced-motion: reduce)');
reducedSystem.addEventListener('change',()=>{
 if(reducedSystem.matches)document.querySelectorAll('.burst').forEach(node=>node.remove());
});
function motionAllowed(){
 return !document.body.classList.contains('reduced')&&!reducedSystem.matches;
}
function celebrate(host){
 if(!motionAllowed())return;
 const burst=element('div','');
 burst.className='burst';
 burst.setAttribute('aria-hidden','true');
 host.append(burst);
 for(let i=0;i<18;i++){
  const piece=element('i','');
  burst.append(piece);
  const x=(Math.random()-.5)*270;
  piece.animate([{opacity:1,transform:'translate(0,0)'},{opacity:1,transform:'translate('+x*.65+'px,-42px)'},{opacity:0,transform:'translate('+x+'px,110px) rotate(260deg)'}],{duration:800+i*15,easing:'ease-out'});
 }
 setTimeout(()=>burst.remove(),1150);
}
function filterBadges(){
 const status=find('#conquistas .filters [aria-pressed=true]').dataset.filter;
 for(const item of find('#badges').children)item.hidden=status!=='all'&&item.dataset.done!==status;
 find('#noBadges').hidden=!!find('#badges .empty:not([hidden])');
}
for(const button of document.querySelectorAll('[data-filter]')){
 button.onclick=()=>{
  for(const item of document.querySelectorAll('[data-filter]'))item.setAttribute('aria-pressed',String(item===button));
  filterBadges();
 };
}
let toastTimer;
function notify(text){
 const toast=find('#toast');
 clearTimeout(toastTimer);
 toast.textContent='✓  '+text;
 toast.classList.add('visible');
 toastTimer=setTimeout(()=>toast.classList.remove('visible'),3200);
}
function tab(id){
 const surface=find(id==='profile'?'.profileScroll':'#'+id);

 if(id!=='account'){find('#auth').reset();clearAccountForms()}
 for(const button of prefs.querySelectorAll('[data-tab]')){
  const active=button.dataset.tab===id;
  find('#'+button.dataset.tab).hidden=!active;
  button.setAttribute('aria-pressed',active);
 }
 surface.scrollTop=0;
 message('');
}
for(const button of prefs.querySelectorAll('[data-tab]'))button.onclick=()=>tab(button.dataset.tab);
function openPrefs(id){render();tab(id);prefs.showModal()}
find('.guest').onclick=()=>openPrefs('profile');

find('#manage').onclick=()=>openPrefs(session?'friends':'account');
find('#cancel').onclick=()=>prefs.close();
find('#reveal').onchange=e=>find('#password').type=e.target.checked?'text':'password';
find('#auth').onreset=()=>find('#password').type='password';
prefs.onclose=()=>{clearAccountForms();resetPhoto();discardReset();find('#resetForm').reset();find('#auth').reset();find('#searchFriend').value=''};
find('#profile form').onsubmit=e=>{
 e.preventDefault();
 run(async()=>{
  const name=find('#alias').value.trim();
  save('sounds',find('#sounds').checked);save('vibrate',find('#vibrate').checked);
  save('reduce',find('#reduce').checked);
  if(find('#reduce').checked)document.querySelectorAll('.burst').forEach(node=>node.remove());
  if(session){
   if(!member||!name)return message('Sincroniza a conta e preenche o nome.');
   if(find('#cover').value!==(member.cover||'sapphire'))await rpc('be_party',{action:'cover',data:{value:find('#cover').value}});
   try{await savePhoto()}catch{return message('Não foi possível guardar a foto. Verifica a ligação e tenta novamente.')}
   await sync('save',{name,icon:find('#profile form').elements.icon.value,invites:find('#invites').checked,shareStats:find('#shareStats').checked,online:find('#shareOnline').checked});
  }else{save('name',name);apply(name,find('#reduce').checked);refreshGame()}
  prefs.close();
  if(!find('#toast').classList.contains('visible'))notify('Preferências guardadas');
 });
};
find('#auth').onsubmit=e=>{
 e.preventDefault();
 const keep=find('#keep').checked;
 const signup=e.submitter?.value==='signup';
 const email=find('#email').value.trim(),password=find('#password').value;
 if(signup&&password.length<12)return message('Usa pelo menos 12 caracteres na nova palavra-passe.');
 run(async()=>{
  const data=await post('/auth/v1/'+(signup?'signup':'token?grant_type=password'),{email,password});
  find('#auth').reset();
  if(!data.access_token)return message('Verifica o email para confirmar o registo e depois entra aqui.');
  remember(data,keep);render();await sync();tab('profile');
 });
};
find('#logout').onclick=()=>run(async()=>{
 const token=session.token;
 await disablePush().catch(()=>{});
 remember(null);member=null;render();
 try{await post('/auth/v1/logout?scope=local',{},token);message('Sessão terminada.')}
 catch{message('Sessão removida deste separador. Não foi possível confirmar a revogação no servidor.')}
});
find('#sync').onclick=find('#reloadFriends').onclick=()=>run(()=>sync());
find('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(member.code);message('Código copiado.')}catch{message(member.code)}
};
find('#invite').onsubmit=e=>{
 e.preventDefault();
 run(async()=>{await sync('invite',{code:find('#code').value});if(find('#feedback').textContent==='A sincronizar…'){find('#invite').reset();message('✓ Pedido enviado')}});
};

// Keep only the compressed crop until Save. Never cache private responses in the PWA.
const bucket='/storage/v1/object/buedaedgy-avatars';
let draft,preview,photoTask=0;
const portraits=new Map();
function resetPhoto(){
 photoTask++;
 draft=undefined;
 if(preview)URL.revokeObjectURL(preview);
 preview=null;
 find('#filePhoto').value='';
}
function showPhoto(img,url){
 img.hidden=!url;
 if(url)img.src=url;else img.removeAttribute('src');
 if(img.id==='photo')find('#symbol').hidden=!!url;
}
async function privateRequest(path,options={}){
 const current=session;
 const send=()=>fetch(base+path,{...options,headers:{apikey:publicKey,Authorization:'Bearer '+session.token,...options.headers},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
 let response=await send();
 if(response.status===401&&current===session){await renew();response=await send()}
 if(!response.ok)throw Object.assign(new Error('storage'),{status:response.status});
 return response;
}
async function portrait(id,version,img){
 const key=id+':'+version;
 img.dataset.photo=key;
 showPhoto(img,null);
 if(!version||!id)return;
 if(!portraits.has(key)){
  const request=privateRequest('/storage/v1/object/authenticated/buedaedgy-avatars/'+id+'.webp')
   .then(r=>r.blob()).then(blob=>{
    if(!portraits.has(key)||blob.size>65536||blob.type!=='image/webp')return;
    return URL.createObjectURL(blob);
   }).catch(()=>{portraits.delete(key)});
  portraits.set(key,request);
 }
 const url=await portraits.get(key);
 if(img.dataset.photo===key&&img.isConnected)showPhoto(img,url);
}
function profileView(count,total){
 const allowed=new Set();
 if(member){
  allowed.add(member.self+':'+member.photo);
  for(const f of member.friends||[])if(f.accepted)allowed.add(f.id+':'+f.photo);
 }
 for(const [key,promise] of portraits)if(!allowed.has(key)){
  portraits.delete(key);promise.then(url=>{if(url)URL.revokeObjectURL(url)});
 }
 find('#identityCard').hidden=!member;
 find('#mode').hidden=!!member;
 portrait(member?.self,member?.photo,find('#miniPhoto'));
 portrait(member?.self,member?.photo,find('#photo'));
 find('#playerName').textContent=member?.name||'';
 find('#symbol').textContent=member?.icon||'';
 find('#shareOnline').checked=!!member?.online;
 find('#deletePhoto').hidden=!member?.photo;
 find('#joined').textContent=member?.since?'Desde '+new Date(member.since).toLocaleDateString('pt-PT',{month:'long',year:'numeric'}):'';
 find('#stats').replaceChildren();
 if(member)for(const [title,value] of [['XP',member.xp],['Conquistas',total],['Amigos',count],['Jogos',member.played||0]]){
  const cell=element('span',title);
  cell.prepend(element('strong',value));find('#stats').append(cell);
 }
}
find('#pickPhoto').onclick=()=>find('#filePhoto').click();
find('#avatar').onchange=e=>find('#symbol').textContent=e.target.value;
find('#deletePhoto').onclick=()=>{
 resetPhoto();draft=null;find('#photo').dataset.photo='draft';showPhoto(find('#photo'),null);
 find('#deletePhoto').hidden=true;message('Guarda para remover a foto.');
};
find('#filePhoto').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 e.target.value='';
 if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>10485760)return message('Escolhe um JPG, PNG ou WebP até 10 MB.');
 const task=++photoTask;
 let bitmap;
 try{
  bitmap=await createImageBitmap(file);
  const side=Math.min(bitmap.width,bitmap.height);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=Math.min(384,side);
  canvas.getContext('2d').drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,canvas.width,canvas.height);
  let blob;
  for(const quality of [.84,.68,.5,.32]){
   blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
   if(blob?.type==='image/webp'&&blob.size<=65536)break;
  }
  if(!blob||blob.type!=='image/webp'||blob.size>65536)throw Error();
  if(task!==photoTask)return;
  resetPhoto();draft=blob;preview=URL.createObjectURL(blob);
  find('#photo').dataset.photo='draft';showPhoto(find('#photo'),preview);
  find('#deletePhoto').hidden=false;
  message('Pré-visualização · '+Math.ceil(blob.size/1024)+' KB. Guarda para aplicar.');
 }catch{if(task===photoTask)message('Não consegui processar a foto. Experimenta outro ficheiro.')}
 finally{bitmap?.close()}
};
async function savePhoto(){
 if(draft===undefined)return;
 if(draft)await privateRequest(bucket+'/'+member.self+'.webp',{method:'POST',headers:{'Content-Type':'image/webp','x-upsert':'true'},body:draft});
 else if(member.photo)await privateRequest(bucket,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes:[member.self+'.webp']})});
 resetPhoto();
}

let stopPresence=()=>{};
function startPresence(){
 stopPresence();
 const people=(member?.friends||[]).filter(f=>f.accepted&&f.id);
 const list=find('#onlineList');
 list.hidden=true;list.replaceChildren();
 const expiry=new Map(),playing=new Map();
 function recordPresence(record){
  expiry.set(record.member_id,Date.parse(record.active_until));playing.set(record.member_id,record.playing);
 }
 function paint(){
  list.replaceChildren();
  for(const friend of people){
   const active=expiry.get(friend.id)>Date.now();
   const activity=playing.get(friend.id)?'A jogar · '+playing.get(friend.id):friend.activity?'Em sala · '+friend.activity:'Online';
   const label=find('[data-person="'+friend.id+'"] p');
   if(label){label.textContent=active?activity:'Amigo';label.classList.toggle('online',active)}
   if(active){
    const row=element('div',friend.name+(activity==='Online'?'':' · '+activity));row.className='online';list.append(row);
   }
  }
  list.hidden=!list.childElementCount;
 }
 paint();
 if(!member?.self||document.hidden||!navigator.onLine)return;
 let socket,heartbeat,stopped=false,seq=0;
 const topic='realtime:os-friends';
 let reconnecting=false;
 function send(event,payload){
  if(socket?.readyState===1)socket.send(JSON.stringify({topic:event==='heartbeat'?'phoenix':topic,event,payload,ref:String(++seq)}));
 }
 function connect(){
  if(!window.WebSocket||socket&&socket.readyState<2)return;
  socket=new WebSocket(base.replace('https:','wss:')+'/realtime/v1/websocket?apikey='+encodeURIComponent(publicKey)+'&vsn=1.0.0');
  socket.onopen=()=>{
   if(stopped)return socket.close();
   send('phx_join',{config:{broadcast:{self:false},presence:{enabled:false},postgres_changes:[{event:'*',schema:'public',table:'be_presence'},{event:'INSERT',schema:'public',table:'be_notices',filter:'recipient=eq.'+member.self}]},access_token:session.token});
   heartbeat=setInterval(()=>send('heartbeat',{}),25000);
  };
  socket.onclose=()=>{clearInterval(heartbeat);reconnecting=true};
  socket.onmessage=event=>{
   if(stopped)return;
   const packet=JSON.parse(event.data);
   if(packet.event==='phx_reply'&&reconnecting&&packet.payload?.status==='ok'){reconnecting=false;queueUpdate()}
   if(packet.event==='postgres_changes'){
    const record=packet.payload?.data?.record;
    if(record?.recipient===member?.self){queueUpdate();return}
    if(record?.member_id){recordPresence(record);paint()}
   }
  };
 }
 async function refresh(){
  if(stopped)return;
  try{
   connect();
   if(!people.length)return;
   if(member.online&&activeGame)await rpc('be_playing',{game_id:activeGame});
   else if(member.online)await privateRequest('/rest/v1/rpc/be_pulse',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
   if(stopped)return;
   const response=await privateRequest('/rest/v1/be_presence?select=member_id,active_until,playing');
   const records=await response.json();
   if(stopped)return;
   expiry.clear();
   for(const record of records)recordPresence(record);
   paint();connect();
  }catch{if(!stopped)paint()}
 }
 const timer=setInterval(refresh,45000);
 const clock=setInterval(paint,5000);
 stopPresence=()=>{stopped=true;clearInterval(timer);clearInterval(clock);clearInterval(heartbeat);socket?.close()};
 refresh();
}
document.addEventListener('visibilitychange',()=>{startPresence();if(!document.hidden)queueUpdate()});
window.addEventListener('online',()=>{startPresence();queueUpdate()});
window.addEventListener('offline',startPresence);


const inbox=find('#inbox');
const xpStep=100;
function drawLevel(node,xp){
 const points=Math.max(0,Number(xp)||0);
 const level=Math.floor(points/xpStep)+1;
 const bar=element('progress','');
 bar.max=xpStep;bar.value=points%xpStep;
 bar.setAttribute('aria-label','Progresso para o nível '+(level+1));
 node.replaceChildren(element('strong','Nível '+level),bar,element('small',(xpStep-bar.value)+' XP para o nível '+(level+1)));
}
function friendProfile(row,friend){
 const button=element('button','Ver perfil');
 const card=element('div','');
 card.className='friendCard';card.hidden=true;
 button.setAttribute('aria-expanded','false');
 button.onclick=()=>{
  card.hidden=!card.hidden;
  button.textContent=card.hidden?'Ver perfil':'Fechar perfil';
  button.setAttribute('aria-expanded',String(!card.hidden));
  if(card.hidden)return;
  card.dataset.cover=friend.cover||'sapphire';
  card.replaceChildren(element('strong',friend.icon+' '+friend.name));
  if(friend.photo){
   const img=element('img','');img.className='face';img.alt='';
   card.prepend(img);portrait(friend.id,friend.photo,img);
  }
  if(friend.stats){
   const stats=friend.stats;
   const level=element('div','');level.className='level';
   drawLevel(level,stats.xp);
   card.append(element('p',stats.xp+' XP · '+stats.earned+' conquistas · '+stats.played+' jogos'),level);
  }else card.append(element('p','Estatísticas privadas'));
  card.append(makeButton('Convidar para a sala',()=>openParty('invite',{person:friend.id})));
 };
 row.append(button,card);
}
function drawInbox(){
 const notices=member?.notices||[];
 const count=notices.filter(n=>!n.seen).length;
 find('#bell').hidden=!member;
 find('#bell').setAttribute('aria-label','Notificações · '+count+' por ler');
 find('#unread').hidden=!count;
 find('#unread').textContent=String(count);
 find('#markRead').hidden=!count;
 const container=find('#notices');
 find('#noticeCount').textContent=count?count+' por ler':notices.length?'Tudo lido':'Sem novidades';
 container.replaceChildren();
 if(!member){clearAccountForms();if(inbox.open)inbox.close()}
 if(!notices.length)container.append(element('p','Ainda não tens notificações.'));
 for(const n of notices){
  const friend=member.friends?.find(f=>f.token===n.link);
  const name=friend?.name||'Um jogador';
  const labels={room:n.host?n.host+' convidou-te para uma sala.':'Convite de sala expirado.',invite:name+' enviou-te um pedido de amizade.',accepted:name+' aceitou o teu pedido.',friendship:'Agora és amigo de '+name+'.',profile:'À tua maneira · Perfil personalizado · +25 XP'};
  const item=element('article',labels[n.kind]||'Atividade na conta');
  const badge=element('span','');
  badge.className='noticeIcon';
  badge.setAttribute('aria-hidden','true');
  badge.append(find(n.kind==='profile'?'a[href="#conquistas"] svg':'.guest svg').cloneNode(true));
  item.prepend(badge);
  if(!n.seen)item.className='fresh';
  item.append(element('time',new Date(n.at).toLocaleString('pt-PT',{dateStyle:'short',timeStyle:'short'})));
  if(n.kind==='room'&&n.host)item.append(makeButton('Entrar na sala',()=>openParty('join',{room:n.link})));
  if(friend){
   const view=element('button',n.kind==='invite'?'Responder':'Ver amigos');
   view.onclick=()=>{inbox.close();openPrefs('friends')};
   item.append(view);
  }
  container.append(item);
 }
}
find('#bell').onclick=()=>{find('#inboxStatus').textContent='';inbox.showModal();find('#notices').scrollTop=0;queueUpdate()};
find('#closeInbox').onclick=()=>inbox.close();
find('#markRead').onclick=async()=>{
 if(!member?.notices?.length||busy)return;
 busy=true;
 try{await sync('seen',{latest:member.notices[0].id});find('#inboxStatus').textContent='Tudo lido.'}
 catch{find('#inboxStatus').textContent='Não foi possível atualizar. Tenta novamente.'}
 finally{busy=false}
};
let updateTimer;
function queueUpdate(){
 clearTimeout(updateTimer);
 updateTimer=setTimeout(async()=>{
  if(!session||!member||document.hidden)return;
  if(busy||prefs.open&&find('#friends').hidden){queueUpdateLater();return}
  busy=true;
  const before=member.notices?.[0]?.id;
  try{
   await sync();
   const newest=member?.notices?.[0];
   if(newest&&!newest.seen&&newest.id!==before&&!inbox.open&&!prefs.open)notify(newest.kind==='invite'?'Novo pedido de amizade':'Nova notificação');
  }catch{if(inbox.open)find('#inboxStatus').textContent='Sem ligação. A mostrar a última atualização.'}
  finally{busy=false}
 },160);
}
function queueUpdateLater(){
 clearTimeout(updateTimer);
 if(prefs.open&&find('#friends').hidden){
  prefs.addEventListener('close',queueUpdate,{once:true});
  find('[data-tab=friends]').addEventListener('click',queueUpdate,{once:true});
 }else updateTimer=setTimeout(queueUpdate,1200);
}
function clearAccountForms(){
 for(const form of [find('#editEmail'),find('#editPass')]){
  form.reset();form.closest('details').open=false;
 }
 find('#logoutAll').textContent='Terminar todas as sessões EDGY';
 delete find('#logoutAll').dataset.confirm;
}
for(const type of ['Email','Pass']){
 const form=find('#edit'+type);
 form.onsubmit=e=>{
  e.preventDefault();
  if(!session||!member?.self)return;
  const emailChange=type==='Email';
  const password=find(emailChange?'#emailPass':'#oldPass').value;
  const nextEmail=find('#nextEmail').value.trim();
  const nextPassword=find('#nextPass').value;
  if(!emailChange&&nextPassword!==find('#againPass').value)return message('As palavras-passe não coincidem.');
  if(emailChange&&nextEmail.toLowerCase()===session.email.toLowerCase())return message('Indica um email diferente.');
  run(async()=>{
   const fresh=await post('/auth/v1/token?grant_type=password',{email:session.email,password});
   try{
    if(!fresh.access_token||fresh.user?.id!==member.self)throw Error('account mismatch');
    const data=await post('/auth/v1/user',emailChange?{email:nextEmail}:{password:nextPassword,current_password:password},fresh.access_token,'PUT');
    clearAccountForms();
    if(emailChange){
     if(data.email&&data.email.toLowerCase()===nextEmail.toLowerCase()){
      remember({...fresh,user:data},persistent);
      render();message('Email atualizado.');return;
     }
     message('Confirma a alteração nas caixas de email atual e nova.');
    }else{
     remember(null);member=null;render();
     message('Palavra-passe alterada. Volta a entrar.');
     await post('/auth/v1/logout?scope=global',{},fresh.access_token).catch(()=>message('Palavra-passe alterada. Não foi possível confirmar o fim das outras sessões.'));
    }
   }finally{
    if(fresh.access_token&&fresh.access_token!==session?.token)await post('/auth/v1/logout?scope=local',{},fresh.access_token).catch(()=>{});
   }
  });
 };
}
find('#logoutAll').onclick=()=>{
 const button=find('#logoutAll');
 if(!button.dataset.confirm){
  button.dataset.confirm='yes';button.textContent='Confirmar fim de todas as sessões';
  return;
 }
 run(async()=>{
  await disablePush().catch(()=>{});
  try{await post('/auth/v1/logout?scope=global',{},session.token)}
  catch(e){if(e.status!==401)throw e;await renew();await post('/auth/v1/logout?scope=global',{},session.token)}
  clearAccountForms();remember(null);member=null;render();message('Sessões terminadas.');
 });
};
let soundContext;
function chime(){
 try{
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  soundContext??=new Audio();
  if(soundContext.state==='suspended')soundContext.resume().catch(()=>{});
  const tone=soundContext.createOscillator(),gain=soundContext.createGain(),t=soundContext.currentTime;
  tone.frequency.setValueAtTime(640,t);tone.frequency.exponentialRampToValueAtTime(880,t+.05);
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.035,t+.008);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.08);
  tone.connect(gain);gain.connect(soundContext.destination);tone.start();tone.stop(t+.09);
 }catch{}
}
find('#vibrateRow').hidden=!navigator.vibrate;
find('#sounds').onchange=e=>{if(e.target.checked)chime()};
find('#vibrate').onchange=e=>{if(e.target.checked)navigator.vibrate?.(12)};
document.addEventListener('click',event=>{
 if(!event.isTrusted||!event.target.closest('button,a,summary'))return;
 if(read('sounds')==='true')chime();
 if(read('vibrate')==='true'&&event.pointerType==='touch')navigator.vibrate?.(10);
},true);

const recoveryKey='buedaedgy.recovery';
function base64url(bytes){
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
let resetTimer, resendTimer;
function discardReset(){
 clearTimeout(resetTimer);
 const token=recovery;
 recovery=null;
 if(token)post('/auth/v1/logout?scope=local',{},token).catch(()=>{});
 find('#resetForm').reset();
}
function resendState(){
 clearTimeout(resendTimer);
 let wait=0;
 try{
  const request=JSON.parse(localStorage.getItem(recoveryKey));
  if(request?.expires<=Date.now())localStorage.removeItem(recoveryKey);
  else if(request?.retryAt)wait=Math.min(60,Math.ceil((request.retryAt-Date.now())/1000));
 }catch{}
 const button=find('#forgot');
 button.disabled=wait>0;
 button.textContent=wait>0?'Reenviar em '+wait+' s':'Esqueci-me da palavra-passe';
 if(wait>0)resendTimer=setTimeout(resendState,1000);
}
resendState();
window.addEventListener('storage',event=>{if(event.key===recoveryKey)resendState()});
find('#cancelReset').onclick=()=>{discardReset();render();tab('account')};
find('#forgot').onclick=()=>{
 const input=find('#email');
 if(!input.reportValidity())return;
 const email=input.value.trim();
 run(async()=>{
  const verifier=base64url(crypto.getRandomValues(new Uint8Array(32)));
  const challenge=base64url(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
  const redirect=location.origin+location.pathname;
  try{localStorage.setItem(recoveryKey+'.check','1');localStorage.removeItem(recoveryKey+'.check')}
  catch{return message('Ativa o armazenamento deste navegador para recuperar o acesso.')}
  await post('/auth/v1/recover?redirect_to='+encodeURIComponent(redirect),{email,code_challenge:challenge,code_challenge_method:'s256'});
  localStorage.setItem(recoveryKey,JSON.stringify({verifier,expires:Date.now()+3600000,retryAt:Date.now()+60000}));
  resendState();
  find('#password').value='';
  message('Se existir uma conta, receberás um link. Abre-o neste navegador e dispositivo.');
 });
};
async function beginReset(code){
 openPrefs('account');
 try{
  const request=JSON.parse(localStorage.getItem(recoveryKey));
  if(!request||!(request.expires>Date.now())||!/^[a-zA-Z0-9_-]{43}$/.test(request.verifier))throw new Error();
  const data=await post('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:request.verifier});
  if(!data?.access_token)throw new Error();
  if(!prefs.open){await post('/auth/v1/logout?scope=local',{},data.access_token);return}
  localStorage.removeItem(recoveryKey);
  recovery=data.access_token;
  resendState();
  resetTimer=setTimeout(()=>{
   discardReset();render();tab('account');message('O prazo terminou. Pede outro link.');
  },600000);
  render();tab('account');find('#newPassword').focus();
 }catch{message('Link inválido ou expirado. Pede outro neste navegador.')}
}
find('#resetForm').onsubmit=e=>{
 e.preventDefault();
 const password=find('#newPassword').value;
 if(password!==find('#confirmPassword').value)return message('As palavras-passe não coincidem.');
 const token=recovery;
 if(!token)return;
 run(async()=>{
  await post('/auth/v1/user',{password},token,'PUT');
  clearTimeout(resetTimer);recovery=null;find('#resetForm').reset();
  remember(null);member=null;render();tab('account');
  message('Palavra-passe atualizada. Entra com a nova palavra-passe.');
  await post('/auth/v1/logout?scope=global',{},token).catch(()=>message('Palavra-passe alterada. Não foi possível confirmar a revogação das outras sessões.'));
 });
};

// Rooms and player activity
const party=find('#party'), partyMsg=find('#partyMsg');
let roomState=null,revision=0,partyTimer,waitingInbox=new URL(location.href).searchParams.has('inbox');
if(waitingInbox)history.replaceState(null,'',location.pathname+location.hash);
function makeButton(label,action){
 const button=element('button',label);
 button.type='button';button.onclick=action;return button;
}
async function rpc(name,args){
 const identity=session?.email;
 const call=()=>{
  if(!session||session.email!==identity)throw Error('Sessão alterada');
  return post('/rest/v1/rpc/'+name,args,session.token);
 };
 try{return await call()}catch(e){if(e.status!==401)throw e;await renew();return call()}
}
function quickSearch(){
 const term=normalizeName(find('#quick').value);
 const box=find('#matchesQuick');box.replaceChildren();
 let hits=0;
 for(const link of document.querySelectorAll('[data-release]')){
  link.hidden=!normalizeName(link.querySelector("strong").textContent).includes(term);if(!link.hidden)hits++;
 }
 find('#noGames').hidden=!!term||!!find('[data-release]');
 if(!term)return;
 for(const f of member?.friends||[]){
  if(!f.accepted||!normalizeName(f.name).includes(term))continue;
  hits++;
  box.append(makeButton(f.icon+' '+f.name,()=>{
   openPrefs('friends');find('#searchFriend').value=f.name;searchFriends();
   find('[data-person="'+f.id+'"] button')?.click();
  }));
 }
 if(!hits)box.append(libraryCard('Sem resultados','Experimenta outro nome.'));
}
function libraryView(button){
 for(const tab of document.querySelectorAll('#libraryTabs button')){
  tab.setAttribute('aria-pressed',String(tab===button));
  document.getElementById(tab.getAttribute('aria-controls')).hidden=tab!==button;
 }
}
for(const button of document.querySelectorAll('#libraryTabs button'))button.onclick=()=>libraryView(button);
find('#quick').oninput=()=>{libraryView(find('#libraryTabs button'));quickSearch()};
function libraryCard(title,description,highlight=false){
 const card=element('div','');card.className='empty';
 if(highlight)card.classList.add('featured');
 card.append(element('strong',title),element('p',description));
 return card;
}
document.addEventListener('keydown',e=>{
 if(e.key!=='/'||e.ctrlKey||e.metaKey||e.altKey||find('dialog[open]')||e.target.matches('input,textarea,select'))return;
 e.preventDefault();location.hash='biblioteca';setTimeout(()=>find('#quick').focus(),60);
});
function drawActivity(){
 const leaders=find('#leaders');
 leaders.replaceChildren();
 if(!member){
  for(const panel of [leaders,find('#results')]){
   const card=libraryCard(panel===leaders?'Ranking de amigos':'Histórico de partidas','Entra na tua conta para consultar esta secção.');
   card.append(makeButton('Entrar',()=>openPrefs('account')));panel.replaceChildren(card);
  }
 }
 const cover=member?.cover||'sapphire';
 find('#cover').value=cover;
 find('#identityCard').dataset.cover=cover;
 quickSearch();
 if(!member){
  revision++;roomState=null;party.close();find('#openParty').textContent='Salas';find('.recent .empty p').textContent='Ainda não jogaste nenhum jogo.';find('#pin').value='';find('#partyStart').hidden=true;find('#partyActive').hidden=true;return;
 }
 const rows=[{name:member.name+' (tu)',xp:member.xp},...(member.friends||[]).filter(f=>f.accepted&&f.stats).map(f=>({name:f.name,xp:f.stats.xp}))];
 rows.sort((a,b)=>b.xp-a.xp||a.name.localeCompare(b.name,'pt'));
 let rank=0;
 rows.forEach((v,i)=>{
  if(!i||rows[i-1].xp!==v.xp)rank=i+1;
  leaders.append(libraryCard(rank+'. '+v.name,v.xp+' XP',rank===1));
 });
 leaders.append(element('p','Só aparecem amigos que partilham estatísticas.'));
 if(waitingInbox){waitingInbox=false;find('#bell').click()}
 if(member.self&&!party.open&&!frame)partyCall();
}
find('#cover').onchange=e=>find('#identityCard').dataset.cover=e.target.value;
function paintParty(data){
 const r=data.room;
 const results=find('#results');results.replaceChildren();
 for(const h of data.history||[])results.append(libraryCard(h.title,h.result+' · '+new Date(h.finished).toLocaleDateString('pt-PT'),!results.childElementCount));
 if(!data.history?.length)results.append(libraryCard('Histórico de partidas','Ainda não terminaste nenhuma partida.'));
 const first=data.history?.[0];const recent=find('.recent .empty p');
 if(recent)recent.textContent=first?first.title+' · '+first.result:'Ainda não jogaste nenhum jogo.';
 for(const card of document.querySelectorAll('#badges .empty')){
  if(data.rare?.includes(card.querySelector('strong').textContent.replace(/^✓ /,''))){
   card.classList.add('rare');card.querySelector('p').textContent='Rara · até 10% dos jogadores';
  }
 }
 find('#openParty').textContent=r?'A minha sala':'Salas';
 find('#partyStart').hidden=!!r;find('#partyActive').hidden=!r;
 if(!r)return;
 find('#roomCode').textContent=r.pin;
 find('#expiry').textContent=r.names.length+'/12 · Até às '+new Date(r.expires).toLocaleTimeString('pt-PT',{hour:'2-digit',minute:'2-digit'});
 find('#people').replaceChildren(...r.names.map((n,i)=>element('div',n+(i?'':' · Anfitrião'))));
 find('#exitParty').textContent=r.owner?'Encerrar sala':'Sair da sala';
 const bring=find('#bring');bring.replaceChildren();
 if(r.owner){
  const friends=(member.friends||[]).filter(f=>f.accepted);
  if(friends.length)bring.append(element('h3','Convidar amigos'));
  for(const f of friends)bring.append(makeButton(f.icon+' '+f.name,()=>partyCall('invite',{person:f.id})));
 }
 const games=find('#chooseGame');games.replaceChildren();
 for(const g of data.catalog||[]){
  const link=[...document.querySelectorAll('[data-release]')].find(l=>l.dataset.release===g.slug);
  if(!link||!releases.some(item=>item.gameId===g.slug&&item.rooms))continue;
  if(g.slug===r.game){
   const play=element('a','Jogar · '+g.title);play.href='#biblioteca/'+g.slug+'/sala';play.className='action';games.append(play);
  }else if(r.owner)games.append(makeButton(g.title,()=>partyCall('game',{game:g.slug})));
 }
 if(!games.childElementCount)games.append(element('p',r.owner?'Ainda não há jogos de sala disponíveis.':'À espera que o anfitrião escolha um jogo.'));
}
async function partyCall(action='read',data={}){
 const id=++revision,who=member?.self;
 clearTimeout(partyTimer);
 try{
  const result=await rpc('be_party',{action,data});
  if(id!==revision||who!==member?.self)return;
  if(result.error){
   partyMsg.textContent=({slow:'Espera dois segundos e tenta novamente.',occupied:'Sai da sala atual antes de entrar noutra.',host:'Só o anfitrião pode convidar.',invite:'Convite recente ou pedidos desativados.'})[result.error]||'Código inválido, sala cheia ou expirada.';
   if(!roomState&&action!=='read')return partyCall();
   return;
  }
  if(action!=='read')partyMsg.textContent=action==='invite'?'Convite enviado.':'';
  if(action==='join')find('#pin').value='';
  if(!party.open||JSON.stringify(roomState)!==JSON.stringify(result)||action!=='read')paintParty(result);
  roomState=result;
 }catch{
  if(id===revision){
   partyMsg.textContent='Sem ligação à sala. Tenta novamente.';
   if(!roomState)find('#results').textContent='Histórico indisponível.';
  }
 }finally{
  if(id===revision&&party.open&&roomState?.room)partyTimer=setTimeout(()=>partyCall(),12000);
 }
}
function openParty(action='read',data={}){
 if(!member){openPrefs('account');message('Entra para usar as salas.');return}
 if(inbox.open)inbox.close();if(prefs.open)prefs.close();
 partyMsg.textContent='';party.showModal();partyCall(action,data);
}
find('#openParty').onclick=()=>openParty();
find('#createParty').onclick=()=>partyCall('create');
find('#enterParty').onsubmit=e=>{e.preventDefault();partyCall('join',{pin:find('#pin').value.trim()})};
find('#exitParty').onclick=()=>partyCall('leave');
find('#endParty').onclick=()=>party.close();
party.onclose=()=>clearTimeout(partyTimer);
find('#copyRoom').onclick=async()=>{
 const pin=find('#roomCode').textContent;
 try{await navigator.clipboard.writeText(pin);partyMsg.textContent='Código copiado.'}catch{partyMsg.textContent='Código · '+pin}
};

// Opt in separately on each device.
const pushButton=find('#pushToggle');
const pushSupported='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&location.protocol!=='file:';
function pushLabel(active){pushButton.textContent=active?'Desativar notificações push':'Ativar notificações push'}
async function disablePush(){
 if(!pushSupported)return;
 const reg=await navigator.serviceWorker.getRegistration();
 const sub=await reg?.pushManager.getSubscription();
 if(!sub)return;
 await sub.unsubscribe();
 pushLabel(false);
 if(session)await rpc('be_push_device',{sub:sub.toJSON(),remove_device:true});
}
pushButton.onclick=async()=>{
 if(!pushSupported)return message('Este navegador não suporta push. No iPhone, instala a aplicação e abre-a pelo ecrã principal.');
 pushButton.disabled=true;
 try{
  if(await Notification.requestPermission()!=='granted')return message('Permite notificações nas definições do dispositivo.');
  const reg=await navigator.serviceWorker.ready;
  if(await reg.pushManager.getSubscription()){
   await disablePush();return message('Push desativado neste dispositivo.');
  }
  const key=await rpc('be_push_device',{});
  if(!key)throw Error();
  const bytes=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
  try{await rpc('be_push_device',{sub:sub.toJSON()})}catch(e){await sub.unsubscribe();throw e}
  pushLabel(true);message('Push ativo neste dispositivo.');
 }catch{message('Não foi possível alterar as notificações. Verifica a ligação e as permissões.')}
 finally{pushButton.disabled=false}
};
function setupUpdates(){
 if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
 const sw=navigator.serviceWorker;
 let reload=false;
 sw.addEventListener('controllerchange',()=>{if(reload)location.reload()});
 sw.addEventListener('message',e=>{if(e.data==='inbox'&&member&&!find('dialog[open]'))find('#bell').click()});
 sw.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  if(pushSupported)reg.pushManager.getSubscription().then(s=>pushLabel(!!s)).catch(()=>{});
  function offer(){
   if(!reg.waiting||!sw.controller)return;
   find('#upgrade').hidden=false;
   const button=find('#upgrade button');
   button.onclick=()=>{
    if(!reg.waiting)return location.reload();
    if(frame&&!confirm('Atualizar agora? A partida atual poderá ser interrompida.'))return;
    reload=true;button.disabled=true;button.firstElementChild.textContent='A atualizar…';find('#upgrade').setAttribute('aria-busy','true');reg.waiting.postMessage('activate');
    setTimeout(()=>{if(reload){reload=false;button.disabled=false;button.firstElementChild.textContent='Atualizar';find('#upgrade').removeAttribute('aria-busy')}},12000);
   };
  }
  offer();
  reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',offer));
  let last=Date.now();
  function check(){if(!document.hidden&&Date.now()-last>=900000){last=Date.now();reg.update().catch(()=>{})}}
  document.addEventListener('visibilitychange',check);setInterval(check,900000);
 }).catch(()=>{});
}
setupUpdates();

const callback=new URL(location.href);
const code=callback.searchParams.get('code');
const expired=callback.hash.startsWith('#error=')||callback.searchParams.has('error');
if(code||expired||callback.hash.startsWith('#access_token='))history.replaceState(null,'',location.pathname);
render();
if(code)run(()=>beginReset(code));
else if(expired){openPrefs('account');message('O link expirou. Pede outro.')}
else if(session)run(()=>sync());

window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 find('#install').hidden=false;
 find('#install').onclick=()=>{event.prompt();find('#install').hidden=true};
});

// One shared pointer update per frame, including dynamically rendered badges.
function setupCardMotion(){
 const targets='.hero,.summary,.social,.empty';
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 let frame=0,card,magnet;
 function clear(){
  cancelAnimationFrame(frame);
  frame=0;
  card?.classList.remove('tracking');
  magnet?.classList.remove('magnetic');
  card=magnet=null;
 }
 function track(event){
  if(event.pointerType!=='mouse'||!fine.matches||!motionAllowed())return;
  const next=event.target.closest(targets);
  const action=event.target.closest('.action');
  if(next!==card||action!==magnet)clear();
  if(!next)return;
  card=next;
  magnet=action;
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>{
   const rect=card.getBoundingClientRect();
   const button=magnet?.getBoundingClientRect();
   const unit=(value,size)=>Math.max(-1,Math.min(1,2*value/size-1));
   const x=unit(event.clientX-rect.left,rect.width);
   const y=unit(event.clientY-rect.top,rect.height);
   const angle=Math.min(4,920/Math.max(rect.width,rect.height));
   const style=card.style;
   style.setProperty('--tilt-x',(-y*angle)+'deg');
   style.setProperty('--tilt-y',x*angle+'deg');
   style.setProperty('--light-x',(x+1)*50+'%');
   style.setProperty('--light-y',(y+1)*50+'%');
   card.classList.add('tracking');
   if(button){
    magnet.style.setProperty('--pull-x',unit(event.clientX-button.left,button.width)*5+'px');
    magnet.style.setProperty('--pull-y',unit(event.clientY-button.top,button.height)*3+'px');
    magnet.classList.add('magnetic');
   }
  });
 }
 document.addEventListener('pointermove',track,{passive:true});
 document.documentElement.addEventListener('pointerleave',clear);
 for(const type of ['blur','hashchange','pointercancel','scroll','resize'])window.addEventListener(type,clear,{passive:true});
 document.addEventListener('keydown',clear);
 document.addEventListener('click',clear);
 reducedSystem.addEventListener('change',clear);
 fine.addEventListener('change',clear);
 if(!('IntersectionObserver' in window))return;
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   observer.unobserve(entry.target);
   if(motionAllowed())entry.target.classList.add('arrived');
  }
 },{threshold:.12});
 for(const node of document.querySelectorAll('#inicio .empty,.summary,.social'))observer.observe(node);
}
setupCardMotion();

// Capture before a click changes the panel, route or form content.
const pressTimers=new WeakMap();
document.addEventListener('click',event=>{
 const control=event.target.closest('button:not(:disabled),.action,nav a');
 if(!control||!motionAllowed())return;
 const box=control.getBoundingClientRect();
 const position=(value,start,size)=>event.detail&&size?Math.max(0,Math.min(100,(value-start)*100/size)):50;
 control.style.setProperty('--px',position(event.clientX,box.left,box.width)+'%');
 control.style.setProperty('--py',position(event.clientY,box.top,box.height)+'%');
 if(control.classList.contains('pulsing')){
  clearTimeout(pressTimers.get(control));
  control.classList.remove('pulsing');
  void control.offsetWidth;
 }
 control.classList.add('pulsing');
 pressTimers.set(control,setTimeout(()=>control.classList.remove('pulsing'),500));
},true);

// Only approved, versioned local builds belong in this list.
const releases=Object.freeze([
 {gameId:'daily-word',title:'Wordle',version:'1.0.0',approved:true,status:'final',detail:'Palavras · A solo'},
 {gameId:'impostor',title:'Impostor',version:'1.0.0',approved:true,status:'final',rooms:true,detail:'Dedução · 3–12 jogadores'},
 {gameId:'cartas-contra-tugas',title:'Cartas Contra Tugas',version:'1.0.1',approved:true,status:'final',rooms:true,detail:'Cartas · 3–10 jogadores'},
 {gameId:'checkers',title:'Damas',version:'1.0.1',approved:true,status:'final',rooms:true,detail:'Tabuleiro · Local / online'},
 {gameId:'codigo-secreto',title:'Código Secreto',version:'1.0.1',approved:true,status:'final',rooms:true,detail:'Palavras · Local / online'},
 {gameId:'stop',title:'Stop',version:'1.0.1',approved:true,status:'final',rooms:true,detail:'Palavras · Local / online'},
 {gameId:'barricade',title:'Barricade',version:'1.0.1',approved:true,status:'final',rooms:true,detail:'Estratégia · Local / online'},
 {gameId:'vira',title:'UNO',version:'1.0.1',approved:true,status:'final',rooms:true,detail:'Cartas · Local / online'},
 {gameId:'sueca',title:'Sueca',version:'1.0.1',approved:true,status:'final',rooms:true,detail:'Cartas · Local / online'},
 {gameId:'chess',title:'Xadrez',version:'1.0.1',approved:true,status:'final',rooms:true,detail:'Tabuleiro · Local / online'},
 {gameId:'sketch',title:'Sketch',version:'1.0.1',approved:true,status:'final',rooms:true,detail:'Desenho · Local / online'}
]);
function mountLibrary(entries){
 const library=find('#biblioteca');
 const seen=new Set();
 const ready=entries.filter(item=>{
  if(!item||item.status!=='final'||item.approved!==true||typeof item.title!=='string'||!item.title.trim()||
     typeof item.gameId!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.gameId)||
     typeof item.version!=='string'||!/^\d+\.\d+\.\d+$/.test(item.version)||seen.has(item.gameId))return false;
  seen.add(item.gameId);
  return true;
 });
 find('#libraryCount').textContent=ready.length===1?'1 jogo disponível':ready.length+' jogos disponíveis';
 library.querySelectorAll('[data-release]').forEach(node=>node.remove());
 for(const item of ready){
  const link=element('a','');
  link.dataset.release=item.gameId;
  link.className='empty';
  link.href='./modules/'+item.gameId+'/'+item.version+'/index.html';
  link.append(element('strong',item.title),element('span','Jogar ↗'));
  if(releases.includes(item)){
   link.href='#biblioteca/'+item.gameId;
   const title=link.firstChild;title.append(element('small',item.detail));
   const mark=element('span',({'impostor':'?','chess':'♞','checkers':'◉','vira':'U','sueca':'♠','barricade':'▦','sketch':'✎','codigo-secreto':'⌕'})[item.gameId]||item.title.charAt(0));mark.className='gameMark';mark.setAttribute('aria-hidden','true');
   link.insertBefore(mark,title);link.lastChild.textContent='Jogar';
   const arrow=document.createElementNS('http://www.w3.org/2000/svg','svg');
   arrow.setAttribute('viewBox','0 0 20 20');arrow.setAttribute('aria-hidden','true');
   const path=document.createElementNS(arrow.namespaceURI,'path');path.setAttribute('d','M5 15 15 5M5 5h10v10');
   arrow.append(path);link.lastChild.append(arrow);
  }
  find('#catalog').append(link);
 }
 quickSearch();
}
mountLibrary(releases);

// A single account modal and refresh lock for the hub and both games.

const gamePath=id=>'./modules/'+id+'/'+releases.find(item=>item.gameId===id).version+'/index.html';
function accountState(){
 return {id:member?.self||'',name:member?.name||read('name')||'Convidado',reduced:!motionAllowed()};
}
function refreshGame(){
 if(!frame)return;
 if(frameUser!==accountState().id){
  frameUser=accountState().id;
  frame.contentWindow.location.replace(new URL(gamePath(activeGame),location.href).href);
 }else frame.contentWindow?.dispatchEvent(new Event('profilechange'));
}
function launchRoute(){
 const item=releases.find(x=>location.hash==='#biblioteca/'+x.gameId||x.rooms&&location.hash==='#biblioteca/'+x.gameId+'/sala');
 find('#gameBoot')?.remove();
 if(frame){
  frame.remove();frame=null;activeGame='';
  document.body.classList.remove('inGame');
  for(const node of document.querySelectorAll('body>header,.layout'))node.inert=false;
  startPresence();
  if(member&&!busy)queueUpdate();
 }
 if(!item)return;
 if(party.open)party.close();
 activeGame=item.gameId;
 frameUser=accountState().id;
 frame=document.createElement('iframe');
 frame.id='gameFrame';frame.title=item.title;frame.src=gamePath(activeGame);
 document.title=item.title+' · buedaedgy.';
 document.body.classList.add('inGame');
 for(const node of document.querySelectorAll('body>header,.layout'))node.inert=true;
 document.body.append(frame);
 if(motionAllowed()){
  const boot=element('div','');boot.id='gameBoot';boot.setAttribute('aria-hidden','true');
  const label=element('strong','buedaedgy');label.append(element('span','.'));
  boot.append(label,element('small','ORIGINALS'));
  document.body.append(boot);
  setTimeout(()=>boot.remove(),730);
 }
 startPresence();
}
async function onlineGame(slug,action,extra={}){
 if(!member?.self)throw Error('Entra na tua conta para jogar online.');
 if(action==='leave'){await rpc('be_party',{action:'leave'});return {left:true}}
 if(action==='create'||action==='join'){
  const d=await rpc('be_party',{action,data:{pin:extra.code}});
  if(d.error)throw Error(d.error==='occupied'?'Já estás noutra sala. Sai primeiro pela Biblioteca.':d.error==='slow'?'Aguarda dois segundos.':'Sala indisponível.');
  if(d.room?.owner){const selected=await rpc('be_party',{action:'game',data:{game:slug}});if(selected.error)throw Error('Sala indisponível.');}
  else if(d.room?.game!==slug){if(action==='join')await rpc('be_party',{action:'leave'});throw Error('O código pertence a outro jogo.');}
  action='state';extra={};
 }
 const identity=session?.email;
 const call=()=>{if(!session||session.email!==identity)throw Error('Sessão alterada');return post('/functions/v1/be-online-games',{game:slug,op:action,payload:extra},session.token)};
 let state;try{state=await call()}catch(e){if(e.status!==401)throw e;await renew();state=await call()}
 if(state?.error)throw Object.assign(Error(state.message||'Sala indisponível.'),{roomMissing:state.error==='room'});
 return state;
}
window.buedaedgy=Object.freeze({
 damasRoom:(action,extra)=>onlineGame('checkers',action,extra),
 codigoRoom:(action,extra)=>onlineGame('codigo-secreto',action,extra),
 stopRoom:(action,extra)=>onlineGame('stop',action,extra),
 barricadeRoom:(action,extra)=>onlineGame('barricade',action,extra),
 unoRoom:(action,extra)=>onlineGame('vira',action,extra),
 suecaRoom:(action,extra)=>onlineGame('sueca',action,extra),
 chessRoom:(action,extra)=>onlineGame('chess',action,extra),
 sketchRoom:(action,extra)=>onlineGame('sketch',action,extra),

 profile:accountState,
 account:()=>openPrefs(member?'profile':'account'),
 back:()=>location.replace(location.origin+location.pathname+'#biblioteca'),
 get online(){return location.hash.endsWith('/sala')},
 async daily(day,words){
  if(!member?.self)return;
  try{
   if(!await rpc('be_daily',{played_on:day,guesses:words}))throw Error();
  }catch{notify('Resultado guardado apenas neste dispositivo.')}
 },
 async cardsRoom(action,extra={}){
  if(!member?.self)throw Error('Entra na tua conta para jogar online.');
  if(action==='leave'){await rpc('be_party',{action:'leave'});return {left:true}}
  if(action==='join'||action==='create'){
   const data=await rpc('be_party',{action,data:{pin:extra.code}});
   if(data.error)throw Error(data.error==='occupied'?'Já estás noutra sala. Sai primeiro pela Biblioteca.':'Sala indisponível.');
   if(data.room.owner){
    const selected=await rpc('be_party',{action:'game',data:{game:'cartas-contra-tugas'}});
    if(selected.error)throw Error('Sala indisponível.');
   }
   action='state';
  }
  const state=await rpc('be_cards',{op:action,payload:extra});
  if(state.error)throw Object.assign(Error(state.error==='room'?'Sala indisponível.':'A ronda mudou. Tenta novamente.'),{roomMissing:state.error==='room'});
  return state;
 },
 async room(action,extra={}){
  if(!member?.self)throw Error('Entra na tua conta para jogar online.');
  if(action==='leave'){await rpc('be_party',{action:'leave'});return {left:true}}
  if(action==='join'||action==='create'){
   const data=await rpc('be_party',{action,data:{pin:extra.code}});
   if(data.error)throw Error(data.error==='occupied'?'Já estás noutra sala. Volta à Biblioteca para sair.':data.error==='slow'?'Aguarda dois segundos.':'Sala indisponível.');
   if(data.room.owner)await rpc('be_party',{action:'game',data:{game:'impostor'}});
   action='state';
  }
  const state=await rpc('be_impostor',{op:action,target_id:extra.target||null});
  if(state.error)throw Object.assign(Error(state.error==='names'?'Escolham nomes diferentes no perfil.':state.error==='room'?'Sala encerrada ou indisponível.':'A ronda mudou. Tenta novamente.'),{roomMissing:state.error==='room'});
  return state;
 }
});
window.addEventListener('hashchange',launchRoute);
launchRoute();


// Animate the card surfaces separately from the layout so text never stretches.
const panelEffects=new Set();
function stopPanelEffects(){
 for(const effect of panelEffects)effect.cancel();
 panelEffects.clear();
}
function resizeCards(){
 stopPanelEffects();
 if(!motionAllowed()||!document.body.classList.contains('home'))return;
 const cards=document.querySelectorAll('#inicio .hero,#inicio .recent .empty');
 cards.forEach((card,index)=>{
  const effect=card.animate([
   {translate:'0 0'},
   {translate:'0 -4px',borderColor:'#82b3ff66',boxShadow:'0 8px 26px #32589126',offset:.38},
   {translate:'0 0'}
  ],{duration:380,delay:index*45,easing:'ease-in-out'});
  panelEffects.add(effect);
  effect.onfinish=()=>panelEffects.delete(effect);
 });
}
for(const button of document.querySelectorAll('#menu,#toggle'))button.addEventListener('click',resizeCards);
reducedSystem.addEventListener('change',stopPanelEffects);
window.addEventListener('hashchange',stopPanelEffects);

