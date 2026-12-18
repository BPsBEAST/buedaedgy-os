'use strict';
window.openSketchOnline=function(stage,home){
const {el,box,btn,heading,panel,back,field,mount}=window.UI,os=window.buedaedgy;let active=true,room=null,controller=null,busy=false,polling=false,timer,epoch=0;
const msg=el('p','','error');function stop(){if(!active)return;active=false;clearInterval(timer);controller?.dispose();home()}
if(!os?.sketchRoom){mount(stage,panel(back(stop),heading('Jogar online','As salas estarão disponíveis quando o Sketch for integrado no OS.')));return}
if(!os.profile().id){mount(stage,panel(back(stop),heading('Entra na tua conta'),btn('Entrar',()=>os.account(),'primary')));return}
const call=(op,p={})=>os.sketchRoom(op,p);
function report(t){msg.textContent=t;controller?.report(t)}
async function send(op,p={}){if(!active||busy)return;busy=true;epoch++;try{const d=await call(op,{...p,revision:room?.revision});if(!active)return;if(op==='leave'){stop();return}if(d?.code)render(d);if(!timer)timer=setInterval(poll,1600)}catch(e){if(active)report(e.message||'Erro de ligação.')}finally{busy=false}}
function render(d){if(!active)return;if(room?.code===d.code&&room.revision===d.revision)return;room=d;report('');if(d.phase==='lobby'){controller?.dispose();controller=null;const start=btn('Começar',()=>send('start'),'primary');start.disabled=d.players.length<2;const group=(key,values,suffix)=>box('segments',...values.map(v=>btn(v+suffix,()=>send('settings',{[key]:v}),v===d.settings[key]?'active':'')));mount(stage,panel(back(()=>send('leave'),'Sair da sala'),heading('Sala de espera','Partilha o código com os teus amigos.'),box('roomCode',el('strong',d.code),btn('Copiar',async()=>{try{await navigator.clipboard.writeText(d.code)}catch{report(d.code)}})),box('players',...d.players.map(p=>box('playerRow',window.UI.avatar(p.name),el('strong',p.name),el('span',p.id===d.hostId?'Anfitrião':'')))),...(d.host?[box('formGrid',box('optionGroup',el('small','RONDAS'),group('rounds',[1,2,3],'')),box('optionGroup',el('small','TEMPO'),group('seconds',[45,60,90],'s'))),start]:[]),msg));return}
if(!controller)controller=window.makeSketchSession({local:false,send,exit:()=>send('leave')});controller.update(d)}
async function poll(){if(!active||busy||polling||document.hidden)return;polling=true;const e=epoch;try{const d=await call('state');if(active&&!busy&&e===epoch&&d?.code)render(d)}catch(err){if(active&&e===epoch){if(err.roomMissing&&room)stop();else if(!err.roomMissing)report('A restabelecer ligação…')}}finally{polling=false}}
const code=field('Código da sala','10 caracteres',{maxLength:10,autocomplete:'off'});mount(stage,panel(back(stop),heading('Jogar online','Cria ou entra numa sala privada.'),btn('Criar sala',()=>send('create'),'primary'),code.wrap,btn('Entrar na sala',()=>send('join',{code:code.input.value.trim().toUpperCase()})),msg));timer=setInterval(poll,1600);poll();
};

