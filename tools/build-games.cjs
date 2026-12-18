// Transform only the transport and OS navigation in the approved build.
function onlineBuild(source){
 const ui=source.slice(source.indexOf(' function report'),source.indexOf(' async function poll')).replace("if(!confirm('Sair da sala?'))","if(!confirm('Sair da sala? Se fores anfitrião, a sala será encerrada.'))");
 return source.slice(0,source.indexOf(' const endpoint'))+`
 const bridge=window.buedaedgy;
 let message=error(),connection=el('p','','status');
 const call=(op,extra)=>bridge.room(op,extra);
`+ui+`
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
};`;
}

const fs=require('node:fs');
for(const [repo,id] of [['wordle','daily-word'],['imposter','impostor']]){
 const from=process.argv[2]+'/'+repo+'/',to='modules/'+id+'/1.0.0/';
 fs.mkdirSync(to,{recursive:true});
 for(const name of ['index.html','game.js','style.css','motion.js',...(id==='impostor'?['ui.js','online.js']:[])]){
  let x=fs.readFileSync(from+name,'utf8');
  if(name==='index.html')x=x.replaceAll('./favicon.ico?v=2','../../../favicon.ico').replace('href="./favicon.ico"','href="../../../favicon.ico"').replace('./apple-touch-icon.png','../../../apple-touch-icon.png').replace(/\?v=\d+/g,'').replace('</head>','<script defer src="../../../game-session.js"></script></head>').replace(/<dialog id="accountDialog">[\s\S]*?<\/dialog>/,'');
  if(name==='index.html')x=x.replaceAll('aria-label="Fechar">×','aria-label="Fechar"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5L15 15M15 5L5 15"/></svg>');
  if(name==='game.js')x=x.replace(/\$\('accountPreview'\).onclick=.*?\$\('closeAccount'\).onclick=.*?;/,'');
  if(name==='game.js'&&repo==='wordle')x=x.replace("key='buedaedgy.wordle.v1'","key='buedaedgy.wordle.v1'+(parent.buedaedgy?.profile().id||'')").replace('s.done=true;', "s.done=true;if(mode==='daily')parent.buedaedgy?.daily(s.date,s.guesses);");
  if(name==='online.js')x=onlineBuild(x);
  if(name==='style.css')x=x.replace('url(fonts/', 'url(../../../fonts/')+`
#accountPreview span:first-of-type{overflow:hidden;text-overflow:ellipsis;max-width:16ch}
button,input,a{touch-action:manipulation}
#stage>div:not(.panel)>.backButton{margin-bottom:18px}
.roomCode strong{overflow-wrap:anywhere}
@media(max-width:480px){.roomCode strong{font-size:clamp(15px,4.6vw,21px);letter-spacing:.04em}}
.lowMotion *, .lowMotion *::after,.lowMotion *::before{transition:none!important;animation:none!important}
@media(max-width:740px){input{font-size:16px!important}}
dialog button[id][aria-label="Fechar"]{width:44px;height:44px;display:grid;place-items:center;border:1px solid transparent;border-radius:50%;background:#ffffff09;color:#bdd2f6}
dialog button[id][aria-label="Fechar"] svg{width:18px;height:18px;stroke:currentColor;stroke-width:2.25;stroke-linecap:round}
dialog button[id][aria-label="Fechar"]:hover{background:#729bdf20;border-color:#729bdf66}
`;
  fs.writeFileSync(to+name,x);
 }
}
