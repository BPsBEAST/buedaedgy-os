'use strict';
import {initial,play} from './damas-rules.js';
function create(host,code){return {hostId:host.id,code,players:[host],phase:'lobby',state:null}}
function join(s,p){if(s.phase!=='lobby'||s.players.length>=2)throw Error('Sala indisponível');if(!s.players.some(x=>x.id===p.id))s.players.push(p);return view(s,p.id)}
function view(s,id){const i=s.players.findIndex(p=>p.id===id);if(i<0)throw Error('Sem acesso');return {code:s.code,host:s.hostId===id,players:s.players.map(({id,name})=>({id,name})),phase:s.phase,state:s.state,side:i===0?1:-1}}
function apply(s,id,op,x={}){const v=view(s,id);if(op==='start'||op==='restart'){if(!v.host||s.players.length!==2||(op==='start'?s.phase!=='lobby':!s.state?.winner&&!s.state?.draw))throw Error('Operação inválida');s.state=initial();s.phase='play'}else if(op==='move'){if(s.phase!=='play'||s.state.turn!==v.side)throw Error('Não é a tua vez');s.state=play(s.state,x.from,x.to)}else if(op!=='state')throw Error('Operação inválida');return view(s,id)}
export default {create,join,view,apply};

