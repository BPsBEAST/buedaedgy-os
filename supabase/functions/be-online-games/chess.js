'use strict';
// Trusted service only. Actor comes from verified session, never the request body.
import './chess-rules.js'; const C=globalThis.Chess;
function create(host,code){if(!host?.id||!host.name||!/^[A-F0-9]{10}$/.test(code))throw Error('Sala inválida');return {code,hostId:host.id,players:[{id:host.id,name:host.name}],phase:'lobby',revision:0,state:null,drawOffer:null}}
function member(r,id){const i=r.players.findIndex(p=>p.id===id);if(i<0)throw Error('Sem acesso');return i}
function sideOf(r,id){return member(r,id)===0?'w':'b'}
function join(r,p){if(!p?.id||!p.name)throw Error('Conta inválida');if(r.players.some(x=>x.id===p.id))return r;if(r.phase!=='lobby'||r.players.length>=2)throw Error('Sala indisponível');return {...r,players:[...r.players,{id:p.id,name:p.name}],revision:r.revision+1}}
function view(r,id){return {...r,host:r.hostId===id,side:sideOf(r,id)}}
function apply(r,id,op,p={}){const side=sideOf(r,id),host=r.hostId===id;if(op==='leave')return null; // service deletes room for both players
if(!Number.isInteger(p.revision)||p.revision!==r.revision)throw Error('Estado desatualizado. Atualiza a sala.');
let n={...r,revision:r.revision+1};if(op==='start'||op==='restart'){if(!host||r.players.length!==2||(op==='start'?r.phase!=='lobby':!r.state?.result))throw Error('Operação inválida');return {...n,phase:'match',state:C.start(),drawOffer:null}}
if(r.phase!=='match'||r.state.result)throw Error('Partida indisponível');if(op==='move'){if(side!==r.state.turn)throw Error('Não é a tua vez');return {...n,state:C.move(r.state,{from:p.from,to:p.to,promotion:p.promotion}),drawOffer:null}}
if(op==='resign')return {...n,state:C.resign(r.state,side),drawOffer:null};if(op==='claim'){if(side!==r.state.turn)throw Error('Não é a tua vez');return {...n,state:C.claim(r.state),drawOffer:null}}throw Error('Operação inválida')}
export default {create,join,apply,view};

