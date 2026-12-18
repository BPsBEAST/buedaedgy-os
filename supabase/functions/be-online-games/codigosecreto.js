'use strict';
import * as E from './codigosecreto-rules.js';
function create(host,code){return {code,hostId:host.id,players:[{...host,team:'red',master:true}],game:null}}
function join(s,p){if(s.game||s.players.length>=12)throw Error('Sala indisponível');if(!s.players.some(x=>x.id===p.id))s.players.push({...p,team:s.players.length%2?'blue':'red',master:false});return view(s,p.id)}
function view(s,id){const p=s.players.find(x=>x.id===id);if(!p)throw Error('Sem acesso');return {code:s.code,host:s.hostId===id,me:id,players:s.players,game:s.game?E.view(s.game,p.master):null}}
function apply(s,id,op,x={}){const p=s.players.find(x=>x.id===id);if(!p)throw Error('Sem acesso');if(op==='role'){if(s.game||!['red','blue'].includes(x.team)||typeof x.master!=='boolean')throw Error('Papel inválido');p.team=x.team;p.master=x.master}else if(op==='start'){if(s.hostId!==id||s.game&&!s.game.winner||!['red','blue'].every(t=>s.players.filter(p=>p.team===t&&p.master).length===1&&s.players.some(p=>p.team===t&&!p.master)))throw Error('Cada equipa precisa de um mestre e um investigador');s.game=E.create()}else if(op!=='state'){if(!s.game||s.game.winner||p.team!==s.game.turn)throw Error('Não é a tua vez');if(op==='clue'&&p.master)s.game=E.clue(s.game,x.text,x.count);else if(op==='guess'&&!p.master)s.game=E.guess(s.game,x.index);else if(op==='end'&&!p.master)s.game=E.end(s.game);else throw Error('Operação inválida')}return view(s,id)}
export default {create,join,view,apply};

