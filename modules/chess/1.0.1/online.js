'use strict';
window.openOnline=function(stage,home){
const {el,box,btn,heading,panel,back,field,mount}=window.UI,os=window.buedaedgy;let active=true,busy=false,polling=false,timer,room=null,match=null,rev=0;
const msg=el('p','','error');function stop(){active=false;clearInterval(timer);home()}
if(!os?.chessRoom){mount(stage,panel(back(stop),heading('Jogar online','As salas estarão disponíveis quando o Xadrez for integrado no OS.')));return}
if(!os.profile().id){mount(stage,panel(back(stop),heading('Entra na tua conta'),btn('Entrar',()=>os.account(),'primary')));return}
const call=(op,p={})=>os.chessRoom(op,p);
function report(t){msg.textContent=t;match?.report(t)}
async function send(op,p={}){if(!active||busy)return;busy=true;rev++;try{const d=await call(op,{...p,revision:room?.revision});if(!active)return;if(op==='leave'){stop();return}if(d?.code)render(d);if(!timer)timer=setInterval(poll,1600)}catch(e){if(active)report(e.message||'Erro de ligação.')}finally{busy=false}}
function render(d){if(!active)return;if(room?.revision===d.revision&&room?.code===d.code)return;room=d;report('');if(d.phase==='lobby'){match=null;const start=btn('Começar',()=>send('start'),'primary');start.disabled=d.players.length!==2;mount(stage,panel(back(()=>send('leave'),'Sair da sala'),heading('Sala de espera','Partilha o código com um amigo.'),box('roomCode',el('strong',d.code),btn('Copiar',async()=>{try{await navigator.clipboard.writeText(d.code)}catch{report(d.code)}})),box('players',...d.players.map((p,i)=>box('playerRow',el('strong',p.name),el('span',i===0?'Brancas':'Pretas')))),msg,...(d.host?[start]:[])));return}
if(!match)match=window.renderChessMatch(stage,{orientation:d.side,label:'Online · '+d.code,player:c=>d.players[c==='w'?0:1]?.name||'',move:m=>send('move',{from:m.from,to:m.to,promotion:m.promotion}),claim:()=>send('claim'),resign:()=>send('resign'),restart:()=>room.host?send('restart'):report('O anfitrião inicia a nova partida.'),exit:()=>send('leave')});
match.update(d.state,d.side===d.state.turn)}
async function poll(){if(!active||busy||polling||document.hidden)return;polling=true;const v=rev;try{const d=await call('state');if(active&&!busy&&v===rev&&d?.code)render(d)}catch(e){if(active&&v===rev){if(e.roomMissing&&room)stop();else if(!e.roomMissing)report('A restabelecer ligação…')}}finally{polling=false}}
const code=field('Código da sala','10 caracteres',{maxLength:10,autocomplete:'off'});mount(stage,panel(back(stop),heading('Jogar online','Cria ou entra numa sala privada.'),btn('Criar sala',()=>send('create'),'primary'),code.wrap,btn('Entrar na sala',()=>send('join',{code:code.input.value.trim().toUpperCase()})),msg));timer=setInterval(poll,1600);poll();
};

