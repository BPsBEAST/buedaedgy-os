'use strict';
window.openOnline=function(stage,home){
 const U=window.UI,{el,box,btn,icon,heading,panel,back,field,mount}=U;
 const bridge=window.buedaedgy;let active=true,busy=false,polling=false,timer=null,revision=0,previous='',session=null;
 const message=el('p','','status');
 function stop(){active=false;clearInterval(timer);home()}
 if(!bridge||typeof bridge.barricadeRoom!=='function'){mount(stage,panel(back(stop),heading('Jogar online','O serviço de salas ainda não está disponível nesta versão.')));return}
 const call=(op,payload={})=>bridge.barricadeRoom(op,payload);
 if(!bridge.profile().id){mount(stage,panel(back(stop),heading('Jogar online','Entra na tua conta.'),btn('Entrar',()=>bridge.account(),'primary')));return}
 async function send(op,payload={}){if(!active||busy)return;busy=true;revision++;try{const d=await call(op,payload);if(!active)return;if(op==='leave'){stop();return}session=d;render(d);if(!timer)timer=setInterval(poll,2300)}catch(e){if(active)message.textContent=e.message||'Erro de ligação.'}finally{busy=false}}
 async function poll(){if(!active||busy||polling||document.hidden)return;polling=true;const rev=revision;try{const d=await call('state');if(active&&!busy&&rev===revision){session=d;render(d)}}catch(e){if(active&&e.roomMissing)stop();else if(active)message.textContent='A restabelecer ligação…'}finally{polling=false}}
 function render(d){const key=JSON.stringify(d);if(key===previous)return;previous=key;message.textContent='';const exit=back(()=>send('leave'),'Sair da sala');if(d.phase!=='lobby'){if(typeof window.renderOnlineMatch==='function'){window.renderOnlineMatch(stage,d,(action,payload)=>send('action',{action,payload,revision:d.revision}),exit,message);return}mount(stage,panel(exit,heading('Partida online','O ecrã de partida ainda necessita de integração.'),message));return}
 const start=btn('Começar',()=>send('start'),'primary');start.disabled=d.players.length<2||d.players.length>2;
 mount(stage,panel(exit,heading('Sala de espera','Partilha o código com os teus amigos.'),box('roomCode',el('strong',d.code),btn('Copiar',async()=>{try{await navigator.clipboard.writeText(d.code)}catch{message.textContent=d.code}})),box('players',...d.players.map(p=>box('playerRow',el('strong',p.name),el('span',p.id===d.hostId?'Anfitrião':'')))),message,...(d.host?[start]:[])))}
 const code=field('Código da sala','10 caracteres',{maxLength:10,autocomplete:'off'});mount(stage,panel(back(stop),heading('Jogar online','Cria ou entra numa sala privada.'),btn('Criar sala',()=>send('create'),'primary'),code.wrap,btn('Entrar na sala',()=>send('join',{code:code.input.value.trim().toUpperCase()})),message));
 (async()=>{busy=true;try{const d=await call('state');if(active&&d?.code){session=d;render(d);timer=setInterval(poll,2300)}}catch(e){if(active&&!e.roomMissing)message.textContent=e.message}finally{busy=false}})();
};
