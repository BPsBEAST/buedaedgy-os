'use strict';
const base='https://okzpfhjdckmoawmwmydu.supabase.co';
const publicKey='sb_publishable_hF29Hv9P7Snfj2utKL-XjA_PvE0oK5a';
const message=text=>find('#feedback').textContent=text;
let session=null, member=null, busy=false;
try{session=JSON.parse(sessionStorage.getItem('be.session'))}catch{}
function remember(data){
 session=data?{token:data.access_token,refresh:data.refresh_token,email:data.user.email}:null;
 try{
  if(session) sessionStorage.setItem('be.session',JSON.stringify(session));
  else sessionStorage.removeItem('be.session');
 }catch{find('#storageWarning').hidden=false}
}
async function post(path,body,token){
 const headers={apikey:publicKey,'Content-Type':'application/json'};
 if(token) headers.Authorization='Bearer '+token;
 const response=await fetch(base+path,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
 const result=await response.json().catch(()=>null);
 if(!response.ok) throw Object.assign(new Error(result?.message),{status:response.status,reason:result?.error_code});
 return result;
}
async function sync(op='read',payload={}){
 const call=()=>post('/rest/v1/rpc/be_dashboard',{op,payload},session.token);
 let data;
 try{data=await call()}catch(error){
  if(error.status!==401) throw error;
  try{remember(await post('/auth/v1/token?grant_type=refresh_token',{refresh_token:session.refresh}))}
  catch(e){if([400,401].includes(e.status)){remember(null);member=null;render()}throw e}
  data=await call();
 }
 if(data.error){message(data.error==='duplicate'?'Já existe um pedido ou amizade.':'Código inválido ou pedidos desativados.');return}
 const unlocked=member && data.badges.some((earned,i)=>earned&&!member.badges[i]);
 if(unlocked&&op==='save')notify('Conquista desbloqueada · +'+(data.xp-member.xp)+' XP');
 member=data;
 render();
}
async function run(task){
 if(busy)return;
 busy=true;
 prefs.setAttribute('aria-busy','true');
 message('A sincronizar…');
 try{await task();if(find('#feedback').textContent==='A sincronizar…')message('')}
 catch(e){
  message(e.status===429||e.message==='slow_down'?'Aguarda uns segundos antes de tentar novamente.':
   e.reason==='email_not_confirmed'?'Confirma o teu email antes de entrar.':
   e.status===400||e.status===401||e.status===422?'Verifica os dados da conta e a confirmação do email.':
   'Não foi possível sincronizar. Verifica a ligação e tenta novamente.');
  if(!prefs.open)find('#mode').textContent='Sincronização pendente. Abre Conta para tentar novamente.';
 }finally{busy=false;prefs.removeAttribute('aria-busy')}
}
function element(tag,text){
 const node=document.createElement(tag);node.textContent=text;return node;
}
function render(){
 apply(member?.name||(session?'Conta':read('name')),read('reduce')==='true');
 find('#auth').hidden=!!session;
 find('#session').hidden=!session;
 find('#identity').textContent=session?.email||'';
 find('#personal').hidden=!member;
 find('#network').hidden=!member;
 find('#alias').value=member?.name||(session?'':read('name'))||'';
 find('#alias').required=!!member;
 find('#alias').disabled=!!session&&!member;
 find('#avatar').value=member?.icon||'◆';
 find('#invites').checked=!!member?.invites;
 find('#reduce').checked=document.body.classList.contains('reduced');
 find('#mode').textContent=member?member.icon+'  '+member.xp+' XP · Perfil da conta':session?'Perfil pendente. Sincroniza em Conta.':'Modo convidado · Apenas neste navegador';
 const friends=member?.friends||[];
 const count=friends.filter(f=>f.accepted).length;
 const pending=friends.filter(f=>!f.accepted&&f.incoming).length;
 find('.social p').textContent=member?count+' amigos · '+pending+' pedidos recebidos':'Entra na tua conta para adicionar amigos.';
 find('#friendInfo').textContent=member?(member.invites?'Partilha o teu código com amigos.':'Para receber pedidos, ativa a opção em Perfil.'):'Entra pelo separador Conta para gerir amizades.';
 find('#copy').textContent='Copiar código · '+(member?.code||'');
 find('#contacts').replaceChildren();
 for(const friend of friends){
  const row=element('div','');row.className='contact';
  row.append(element('strong',friend.icon+' '+friend.name),element('p',friend.accepted?'Amigo':friend.incoming?'Pedido recebido':'Pedido enviado'));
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
 const earned=member?.badges.filter(Boolean).length||0;
 const total=earned+(member?.games?.length||0);
 find('.summary p').textContent=member?total+' conquistas · '+member.xp+' XP':'Ainda sem conquistas';
 find('#score').textContent=member?member.xp+' XP · '+total+' conquistas':'Entra numa conta para guardar o teu progresso.';
 find('#badges').replaceChildren();
 function badge(title,desc,done){
  const card=element('div','');card.className='empty';card.dataset.done=done?'yes':'no';
  card.append(element('strong',(done?'✓ ':'◇ ')+title),element('p',desc));
  find('#badges').append(card);
 }
 badge('À tua maneira','Guarda o teu perfil · 25 XP',member?.badges[0]);
 badge('Em boa companhia','Faz a primeira amizade · 50 XP',member?.badges[1]);
 for(const title of member?.games||[])badge(title,'Desbloqueada',true);
 filterBadges();
}
function filterBadges(){
 const status=find('.filters [aria-pressed=true]').dataset.filter;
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
 if(id!=='account')find('#auth').reset();
 for(const button of prefs.querySelectorAll('[data-tab]')){
  const active=button.dataset.tab===id;
  find('#'+button.dataset.tab).hidden=!active;
  button.setAttribute('aria-pressed',active);
 }
 message('');
}
for(const button of prefs.querySelectorAll('[data-tab]'))button.onclick=()=>tab(button.dataset.tab);
function openPrefs(id){render();tab(id);prefs.showModal()}
find('.guest').onclick=()=>openPrefs('profile');
find('#manage').onclick=()=>openPrefs(session?'friends':'account');
find('#cancel').onclick=()=>prefs.close();
find('#reveal').onchange=e=>find('#password').type=e.target.checked?'text':'password';
find('#auth').onreset=()=>find('#password').type='password';
prefs.onclose=()=>find('#auth').reset();
find('#profile form').onsubmit=e=>{
 e.preventDefault();
 run(async()=>{
  const name=find('#alias').value.trim();
  save('reduce',find('#reduce').checked);
  if(session){
   if(!member||!name)return message('Sincroniza a conta e preenche o nome.');
   await sync('save',{name,icon:find('#avatar').value,invites:find('#invites').checked});
  }else{save('name',name);apply(name,find('#reduce').checked)}
  prefs.close();
  if(!find('#toast').classList.contains('visible'))notify('Preferências guardadas');
 });
};
find('#auth').onsubmit=e=>{
 e.preventDefault();
 const signup=e.submitter?.value==='signup';
 const email=find('#email').value.trim(),password=find('#password').value;
 if(signup&&password.length<12)return message('Usa pelo menos 12 caracteres na nova palavra-passe.');
 run(async()=>{
  const data=await post('/auth/v1/'+(signup?'signup':'token?grant_type=password'),{email,password});
  find('#auth').reset();
  if(!data.access_token)return message('Verifica o email para confirmar o registo e depois entra aqui.');
  remember(data);render();await sync();tab('profile');
 });
};
find('#logout').onclick=()=>run(async()=>{
 const token=session.token;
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
render();
if(session)run(()=>sync());
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
window.addEventListener('beforeinstallprompt',event=>{
 event.preventDefault();
 find('#install').hidden=false;
 find('#install').onclick=()=>{event.prompt();find('#install').hidden=true};
});
