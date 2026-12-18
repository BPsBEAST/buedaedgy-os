'use strict';
window.openOnline=function(stage,home){
 const U=window.UI,{el,box,btn,icon,heading,panel,actions,back,avatar,field,progress,secret,votePicker,resultView,error,mount}=U;
 let session=null,timer=null,active=true,busy=false,polling=false,previous='',phase='',revision=0;

 const bridge=window.buedaedgy;
 const transport=bridge?.cardsRoom;
 let message=error(),connection=el('p','','status');
 const call=(op,extra)=>transport.call(bridge,op,extra);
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
   const packList=box('packPicker',el('small','BARALHOS OPCIONAIS · +18'));for(const [id,name] of Object.entries({adult:'+18',dark:'Humor negro',filter:'Sem filtro',tugas:'Tugas Premium'})){const input=el('input');input.type='checkbox';input.checked=(d.packs||[]).includes(id);input.disabled=!d.host;input.onchange=async()=>{if(busy){input.checked=(d.packs||[]).includes(id);return}const inputs=[...packList.querySelectorAll('input')];inputs.forEach(x=>x.disabled=true);start.disabled=true;await send('packs',{packs:input.checked?[...(d.packs||[]),id]:(d.packs||[]).filter(x=>x!==id)});if(input.isConnected){input.checked=(d.packs||[]).includes(id);inputs.forEach(x=>x.disabled=!d.host);start.disabled=d.players.length<3||d.players.length>10;}};const label=el('label','','packOption');label.append(input,el('strong',name));packList.append(label)}
   const start=btn('Começar',()=>send('start'),'primary');start.disabled=d.players.length<3||d.players.length>10;
   content=panel(exit,heading('Sala de espera','Partilha o código com os teus amigos.'),box('roomCode',code,copy),progress('Jogadores na sala',d.players.length,10),status(d),packList,el('p',d.players.length<3?'São necessários pelo menos 3 jogadores.':d.host?'A sala está pronta para começar.':'À espera que o anfitrião comece.','status'),message,connection,...(d.host?[actions(start)]:[]));
  }else if(d.phase==='submit'||d.phase==='judge'){
   const judging=d.phase==='judge',isJudge=d.me===d.judgeId,grid=box('answerGrid');let selected=null;
   const confirm=btn(judging?'Escolher vencedor':'Confirmar resposta',()=>send(judging?'pick':'submit',{cardId:selected}),'primary');confirm.disabled=true;
   const canPick=judging?isJudge:!isJudge&&!me.submitted;
   if(canPick)for(const card of (judging?d.entries:d.hand)){const b=btn(card.text,()=>{selected=card.id;for(const x of grid.children){x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',String(x===b))}confirm.disabled=false},'answerCard');b.setAttribute('aria-pressed','false');grid.append(b)}
   content=panel(exit,heading('Ronda '+d.round,judging?'O juiz escolhe a melhor resposta.':isJudge?'És o juiz. Espera pelas respostas.':'Escolhe a tua resposta em segredo.'),el('div',d.prompt,'cardBlack'),progress('Respostas',d.players.filter(p=>p.submitted).length,d.players.length-1),canPick?grid:secret('AGUARDA',isJudge?'És o juiz.':'Resposta guardada.','Espera pelos restantes jogadores.','lock'),message,connection,...(canPick?[actions(confirm)]:[]));
  }else if(d.phase==='result'||d.phase==='finished'){
   const list=box('players');for(const p of [...d.players].sort((a,b)=>b.score-a.score))list.append(box('playerRow',avatar(p.name),el('strong',p.name),el('span',p.score+' / 5','state')));
   content=panel(exit,heading(d.phase==='finished'?'Vitória final.':'Vencedor da ronda.'),secret('PONTO PARA',d.result.name,d.result.text,'trophy'),el('div',d.prompt,'cardBlack'),list,message,connection,...(d.host?[actions(btn(d.phase==='finished'?'Jogar novamente':'Próxima ronda',()=>send(d.phase==='finished'?'restart':'next'),'primary'))]:[]));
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
 if(!bridge){mount(stage,panel(back(stop),heading("Jogar online","Abre o Cartas Contra Tugas na biblioteca da buedaedgy. para jogar com a tua conta.")));return;}
 if(!transport){mount(stage,panel(back(stop),heading('Jogar online','O serviço de salas de Cartas Contra Tugas ainda não está integrado no OS.')));return;}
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