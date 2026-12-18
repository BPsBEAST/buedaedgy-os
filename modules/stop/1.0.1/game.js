'use strict';
const stage=document.querySelector('#stage'), cats=['Nome','Animal','País ou cidade','Objeto','Comida','Profissão'], letters='ABCDEFGHIJKLMNOPRSTUV'.split('');
let players=[],round=0,total=3,seconds=60,letter='',turn=0,answers=[],scores=[],used=[],timer=null,deadline=0,mode='local';
const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const btn=(txt,fn,primary=false)=>{const n=el('button',txt,primary?'primary':'');n.onclick=fn;return n};
const box=(cls,...nodes)=>{const n=el('div',undefined,cls);n.append(...nodes);return n};
const mount=(...nodes)=>window.UI.mount(stage,box('panel stack',...nodes));
const norm=s=>s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' ');
function stopTimer(){clearInterval(timer);timer=null}
function home(){stopTimer();const U=window.UI;function choice(title,desc,icon,fn){const b=U.btn('',fn,'choice');b.append(U.icon(icon,'choiceIcon'),U.icon('arrow','arrow'),el('strong',title),el('span',desc));return b}U.mount(stage,box('',U.heading('Escolhe o modo','Joga com amigos, onde quiseres.'),box('choices',choice('Local.','Um telemóvel · 2–8 jogadores','phone',setup),choice('Online.','Salas privadas · 2–8 jogadores','users',online))))}
function setup(){let names=el('textarea');names.placeholder='Um nome por linha';names.value='Jogador 1\nJogador 2';names.rows=5;function picker(label,values,initial,suffix){const control=box('stack',el('small',label)),group=box('segments');control.value=initial;for(const v of values){const b=btn(v+suffix,()=>{control.value=v;for(const item of group.children){item.classList.toggle('selected',item===b);item.setAttribute('aria-pressed',String(item===b))}});b.classList.toggle('selected',v===initial);b.setAttribute('aria-pressed',String(v===initial));group.append(b)}control.append(group);return control}let rounds=picker('RONDAS',[3,5,10],3,''),time=picker('TEMPO',[30,60,90],60,'s');let err=el('p','');mount(el('h2','Configurar partida'),el('p','Cada jogador responde à mesma letra, passando o dispositivo.'),names,box('grid',rounds,time),err,btn('Começar',()=>{players=names.value.split('\n').map(s=>s.trim()).filter(Boolean);if(players.length<2||players.length>8||new Set(players.map(norm)).size!==players.length){err.textContent='Introduz 2 a 8 nomes distintos.';return}total=+rounds.value;seconds=+time.value;scores=players.map(()=>0);round=0;used=[];nextRound()},true),btn('Voltar',home))}
function nextRound(){round++;turn=0;answers=[];let pool=letters.filter(x=>!used.includes(x));letter=pool[Math.floor(Math.random()*pool.length)];used.push(letter);handover()}
function handover(){mount(el('small','RONDA '+round+' / '+total),el('h2','Vez de '+players[turn]),el('p','Passa o dispositivo. Não espreites as respostas anteriores.'),btn('Estou pronto',play,true))}
function play(){let clock=el('strong',String(seconds),'timer'),inputs=cats.map(c=>{let input=el('input');input.maxLength=80;input.autocomplete='off';input.placeholder=letter+'…';return {input,label:box('stack',el('small',c),input)}});let done=false;function finish(){if(done)return;done=true;stopTimer();answers.push(inputs.map(x=>x.input.value.trim()));turn++;if(turn<players.length)handover();else review()}mount(box('row',el('small','RONDA '+round+' · '+players[turn]),clock),window.UI.secret('LETRA DA RONDA',letter),box('grid stopFields',...inputs.map(x=>x.label)),btn('STOP!',finish,true));deadline=Date.now()+seconds*1000;timer=setInterval(()=>{let left=Math.max(0,Math.ceil((deadline-Date.now())/1000));clock.textContent=left+'s';clock.classList.toggle('urgent',left<=10);if(!left)finish()},200);inputs[0].input.focus()}
function points(valid){return answers.map((row,i)=>row.reduce((sum,a,j)=>{if(!valid[i][j])return sum;return sum+(answers.some((other,k)=>k!==i&&valid[k][j]&&norm(other[j])===norm(a))?5:10)},0))}
function review(){let valid=answers.map(row=>row.map(a=>norm(a).startsWith(letter)));let rows=cats.map((c,j)=>box('stack',el('h2',c),...players.map((p,i)=>{let check=el('input');check.type='checkbox';check.style.width='22px';check.checked=valid[i][j];check.disabled=!valid[i][j];check.onchange=()=>valid[i][j]=check.checked;return box('row score',el('span',p+': '+(answers[i][j]||'—')),check)})));mount(el('h2','Validar respostas'),el('p','Desmarca respostas que não correspondam à categoria.'),...rows,btn('Confirmar pontuação',()=>{let earned=points(valid);scores=scores.map((s,i)=>s+earned[i]);leaderboard(earned)},true))}
function leaderboard(earned){let order=players.map((p,i)=>({p,i})).sort((a,b)=>scores[b.i]-scores[a.i]);mount(el('small','RONDA '+round+' / '+total),el('h2',round===total?'Classificação final':'Classificação'),...order.map(({p,i},rank)=>box('row score',el('strong',(rank+1)+'. '+p),el('span','+'+earned[i]+' · '+scores[i]+' pts'))),btn(round===total?'Nova partida':'Próxima ronda',round===total?setup:nextRound,true),btn('Menu',home))}
function online(){window.openOnline(stage,home)}
document.querySelector('#back').onclick=e=>{e.preventDefault();if(timer&&!confirm('Abandonar a ronda?'))return;home()};document.querySelector('#help').onclick=()=>document.querySelector('#rules').showModal();document.querySelector('#accountPreview').onclick=()=>window.buedaedgy?.account ? window.buedaedgy.account() : document.querySelector('#accountDialog').showModal();home();
document.querySelector('#close').onclick=()=>document.querySelector('#rules').close();


window.renderOnlineMatch = (()=>{let key='',draft=Array(6).fill(''),timer,valid=null;return (stage,d,send,exit,msg)=>{
 const U=window.UI,{el,box,btn,heading,panel,mount}=U,s=d.state,k=d.code+':'+s.round+':'+s.letter;
 clearInterval(timer);if(key!==k){key=k;draft=Array(6).fill('');valid=null}
 const cats=['Nome','Animal','País ou cidade','Objeto','Comida','Profissão'];
 const roster=box('players',...d.players.map((p,i)=>box('playerRow',el('strong',p.name),el('span',s.phase==='answer'?(s.submitted[i]?'Terminou':'A responder'):(s.scores[i]+' pts')))));
 let children=[exit,heading('Ronda '+s.round+' / 3','Letra '+s.letter),roster];
 if(s.phase==='answer'&&!s.submitted[d.seat]){
  const clock=el('strong','','timer'),inputs=cats.map((c,i)=>{let input=el('input');input.maxLength=80;input.placeholder=s.letter+'…';input.value=draft[i];input.oninput=()=>draft[i]=input.value;return box('stack',el('small',c),input)});
  function submit(){clearInterval(timer);send('submit',{answers:draft.slice()})}
  children.push(clock,box('grid stopFields',...inputs),btn('STOP!',submit,'primary'));
  function update(){if(!clock.isConnected){clearInterval(timer);return}let left=Math.max(0,Math.ceil((s.deadline-Date.now())/1000));clock.textContent=left+'s';if(left<=1){clearInterval(timer);submit()}}
  timer=setInterval(update,250);
 }else if(s.phase==='answer'){children.push(el('p','Respostas guardadas. Aguarda pelos restantes jogadores.'))}
 else if(s.phase==='review'){
  valid=valid||s.answers.map(row=>row.map(a=>a.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().startsWith(s.letter)));
  children.push(el('h2','Validar respostas'),el('p',d.host?'Confirma as respostas válidas com o grupo.':'O anfitrião está a validar as respostas.'));
  cats.forEach((c,j)=>children.push(box('stack',el('strong',c),...d.players.map((p,i)=>{let check=el('input');check.type='checkbox';check.checked=valid[i][j];check.disabled=!d.host||!s.answers[i][j].trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().startsWith(s.letter);check.onchange=()=>valid[i][j]=check.checked;return box('row score',el('span',p.name+': '+(s.answers[i][j]||'—')),check)}))));
  if(d.host)children.push(btn('Confirmar pontuação',()=>send('score',{valid}),'primary'));
 }else{children.push(el('h2',s.phase==='end'?'Classificação final':'Classificação'),...d.players.map((p,i)=>box('row score',el('strong',p.name),el('span','+'+s.earned[i]+' · '+s.scores[i]+' pts'))));if(d.host)children.push(btn(s.phase==='end'?'Nova partida':'Próxima ronda',()=>{key='';send('next',{})},'primary'))}
 children.push(msg);mount(stage,panel(...children),false);
}})();
