'use strict';
window.UI=(()=>{
 const paths={phone:'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2M11 18h2',users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.9M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M16 3.2a4 4 0 0 1 0 7.6',arrow:'M5 12h14m-7-7 7 7-7 7',back:'M19 12H5m7-7-7 7 7 7',close:'M6 6l12 12M18 6 6 18',check:'m5 12 4 4L19 6',lock:'M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z',chat:'M21 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4Z',copy:'M8 8h12v12H8zM16 8V4H4v12h4',trophy:'M8 3h8v6a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 13v6m-4 2h8'};
 function el(tag,text='',cls=''){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
 function box(cls,...children){const e=el('div','',cls);e.append(...children);return e}
 function icon(name,cls=''){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');if(cls)s.setAttribute('class',cls);const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',paths[name]);s.append(p);return s}
 function btn(text,fn,cls=''){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b}
 function iconBtn(name,label,fn){const b=btn('',fn,'iconButton');b.append(icon(name));b.setAttribute('aria-label',label);b.title=label;return b}
 function heading(title,sub){const d=box('stageHead',el('h2',title));if(sub)d.append(el('p',sub));return d}
 function panel(...children){return box('panel',...children)}
 function actions(...children){return box('actions',...children)}
 function back(fn,label='Voltar'){const b=btn('',fn,'backButton');b.append(icon('back'),el('span',label));return b}
 function avatar(name){return el('span',name.trim().split(/\s+/).slice(0,2).map(n=>Array.from(n)[0]||'').join('').toLocaleUpperCase('pt-PT'),'avatar')}
 function field(label,placeholder,attrs={}){const input=el('input');Object.assign(input,{placeholder,...attrs});const wrap=el('label','','field');wrap.append(el('span',label),input);return {wrap,input}}
 function progress(label,n,total){const f=box('progressFill');f.style.width=(100*n/total)+'%';const t=box('progressTrack',f);t.setAttribute('role','progressbar');t.setAttribute('aria-label',label);t.setAttribute('aria-valuenow',n);t.setAttribute('aria-valuemax',total);return box('progress',box('progressLabel',el('span',label),el('span',n+' / '+total)),t)}
 function secret(label,value,detail,ic){const s=box('secret');if(ic)s.append(icon(ic,'heroIcon'));s.append(el('small',label),el('strong',value));if(detail)s.append(el('p',detail));return s}
 function votePicker(players,onVote){let selected=null;const list=box('votes'),confirm=btn('Confirmar voto',()=>onVote(selected),'primary');confirm.disabled=true;for(const p of players){const b=btn('',()=>{selected=p.id;for(const row of list.children){row.classList.toggle('selected',row===b);row.setAttribute('aria-pressed',String(row===b))}confirm.disabled=false},'voteRow');b.setAttribute('aria-pressed','false');b.append(avatar(p.name),el('strong',p.name),icon('check','check'));list.append(b)}return box('panelContent',list,actions(confirm))}
 function resultView(r){const spy=r.words.find(x=>x.name===r.spy),group=r.words.find(x=>x.name!==r.spy);const s=secret('O IMPOSTOR ERA',r.spy,'', 'trophy');const w=box('resultWords');for(const [l,p] of [['PALAVRA DO GRUPO',group],['PALAVRA DIFERENTE',spy]])w.append(box('',el('small',l),el('strong',p?.word||'—')));s.append(w);const votes=box('resultVotes');const maximum=Math.max(1,...r.words.map(x=>x.votes));for(const p of [...r.words].sort((a,b)=>b.votes-a.votes)){const f=box('voteFill');f.style.width=(p.votes/maximum*100)+'%';votes.append(box('resultVote'+(p.name===r.spy?' spy':''),box('playerRow',avatar(p.name),el('strong',p.name),el('span',p.votes+' '+(p.votes===1?'voto':'votos'),'state')),box('voteTrack',f)))}return [heading(r.win?'O grupo venceu.':'O impostor venceu.',r.tie?'Houve empate na votação.':'A votação terminou.'),s,votes]}
 function error(){const e=el('p','','error');e.setAttribute('role','alert');return e}
 function mount(stage,node,animate=true){stage.replaceChildren(node);if(animate)node.classList.add('arrived')}
 return {el,box,icon,btn,iconBtn,heading,panel,actions,back,avatar,field,progress,secret,votePicker,resultView,error,mount}
})();


