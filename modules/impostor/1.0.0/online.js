'use strict';
window.openOnline=function(stage,home){
 const U=window.UI,{el,box,btn,icon,heading,panel,actions,back,avatar,field,progress,secret,votePicker,resultView,error,mount}=U;
 let session=null,timer=null,active=true,busy=false,polling=false,previous='',phase='',revision=0;

 const bridge=window.buedaedgy;
 let message=error(),connection=el('p','','status');
 const call=(op,extra)=>bridge.room(op,extra);
 function report(e){if(active)message.textContent=e.name==='TimeoutError'||e instanceof TypeError?'Não foi possível ligar ao servidor. Verifica a ligação.':e.message}
 function stop(){active=false;clearInterval(timer);home()}
 async function leave(){if(busy)return;if(!session){stop();return}if(!confirm('Sair da sala? Se fores anfitrião, a sala será encerrada.'))return;busy=true;try{await call('leave');stop()}catch(e){report(e);busy=false}}
 function status(d){const list=box('players');for(const p of d.players){let label=p.id===d.hostId?'Anfitrião':'';if(d.phase==='reveal')label=p.ready?'Pronto':'A memorizar';if(d.phase==='vote')label=p.voted?'Votou':'Por votar';if(p.id===d.me)label+=(label?' · ':'')+'Tu';list.append(box('playerRow',avatar(p.name),el('strong',p.name),el('span',label,'state'+(p.ready||p.voted?' ready':''))))}return list}
 async function send(a,x){if(busy||!active)return;busy=true;revision++;message.textContent='';try{const d=await call(a,x);if(active)render(d)}catch(e){report(e)}finally{busy=false}}
 function render(d){if(!active)return;const key=JSON.stringify(d);connection.textContent='';if(key===previous)return;
  const changed=phase!==d.phase,oldVote=stage.querySelector('.voteRow.selected strong')?.textContent;previous=key;phase=d.phase;
  const me=d.players.find(p=>p.id===d.me);let content;
  message=error();connection=el('p','','status');connection.setAttribute('role','status');
  const exit=back(leave,'Sair da sala');
  if(d.phase==='lobby'){
   const code=box('',el('small','CÓDIGO DA SALA'),el('strong',d.code));const copy=btn('Copiar',async()=>{try{await navigator.clipboard.writeText(d.code);copy.textContent='Copiado';setTimeout(()=>{copy.textContent='Copiar'},1500)}catch{message.textContent='Copia manualmente o código '+d.code+'.'}});copy.prepend(icon('copy'));copy.classList.add('copyButton');
   const start=btn('Começar',()=>send('start'),'primary');start.disabled=d.players.length<3;
   content=panel(exit,heading('Sala de espera','Partilha o código com os teus amigos.'),box('roomCode',code,copy),progress('Jogadores na sala',d.players.length,12),status(d),el('p',d.players.length<3?'São necessários pelo menos 3 jogadores.':d.host?'A sala está pronta para começar.':'À espera que o anfitrião comece.','status'),message,connection,...(d.host?[actions(start)]:[]));
  }else if(d.phase==='reveal'){
   content=panel(exit,heading(me.ready?'Palavra guardada.':'A tua palavra.','Não mostres a palavra a ninguém.'),progress('Jogadores prontos',d.players.filter(p=>p.ready).length,d.players.length),me.ready?secret('PALAVRA OCULTA','Já estás pronto.','Espera pelos outros jogadores.','lock'):secret('A TUA PALAVRA',d.word),status(d),message,connection,...(me.ready?[]:[actions(btn('Já memorizei',()=>send('ready'),'primary'))]));
  }else if(d.phase==='discussion'){
   content=panel(exit,heading('Hora das pistas.','Cada jogador dá uma pista sem dizer a palavra.'),secret('COMEÇA',d.first||d.players[0].name,'Discutam antes de votar.','chat'),status(d),message,connection,...(d.host?[actions(btn('Começar votação',()=>send('votePhase'),'primary'))]:[el('p','À espera que o anfitrião abra a votação.','status')]));
  }else if(d.phase==='vote'){
   const candidates=d.players.filter(p=>p.id!==d.me),picker=votePicker(candidates,id=>send('vote',{target:id}));
   if(!changed&&oldVote){const old=[...picker.querySelectorAll('.voteRow')].find(row=>row.querySelector('strong').textContent===oldVote);old?.click()}
   content=panel(exit,heading(me.voted?'Voto registado.':'Quem é o impostor?',me.voted?'Espera pelos restantes jogadores.':'Seleciona um jogador e confirma o voto.'),progress('Votos registados',d.players.filter(p=>p.voted).length,d.players.length),me.voted?secret('VOTO SECRETO','O teu voto está guardado.','','check'):picker,status(d),message,connection);
  }else if(d.phase==='result'){
   content=panel(exit,...resultView(d.result),message,connection,...(d.host?[actions(btn('Nova ronda',()=>send('start'),'primary'))]:[el('p','À espera de uma nova ronda.','status')]));
  }
  if(content)mount(stage,content,changed);
 }

 async function poll(){
  if(!active||busy||polling||document.hidden)return;
  polling=true;const rev=revision;
  try{const d=await call('state');if(!busy&&active&&rev===revision)render(d)}
  catch(e){if(e.roomMissing&&active){stop();return}if(active)connection.textContent='A restabelecer ligação…'}
  finally{polling=false}
 }
 function enter(d){
  if(!active)return;
  session={code:d.code};render(d);timer=setInterval(poll,2300);
 }
 async function connect(op,code){
  if(busy)return;
  busy=true;
  try{enter(await call(op,{code}))}catch(e){if(!e.roomMissing)report(e)}
  finally{busy=false}
 }
 if(!bridge.profile().id){
  mount(stage,panel(back(stop),heading('Jogar online','Entra na tua conta para criar ou receber convites.'),actions(btn('Entrar',bridge.account,'primary'))));return;
 }
 const code=field('Código da sala','10 caracteres',{maxLength:10,pattern:'[A-Fa-f0-9]{10}',autocomplete:'off',required:true});
 const form=el('form','','panel formCard');
 const submit=btn('Entrar na sala',null,'primary');submit.type='submit';
 form.append(icon('users'),el('h3','Entrar por código'),code.wrap,submit);
 form.onsubmit=e=>{e.preventDefault();connect('join',code.input.value.trim())};
 const create=panel(icon('lock'),el('h3','Criar sala'),el('p','Partilha o código com os teus amigos.'),btn('Criar sala',()=>connect('create'),'primary'));
 create.classList.add('formCard');
 mount(stage,box('',back(stop),heading('Jogar online','Vais jogar como '+bridge.profile().name+'.'),box('formGrid',create,form),message));
 connect('state');
};