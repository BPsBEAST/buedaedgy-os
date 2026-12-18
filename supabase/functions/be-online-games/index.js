import damas from './damas.js';
import codigo from './codigosecreto.js';
import chess from './chess.js';
import sketch from './sketch.js';
import {engine} from './party-rules.js';
const engines={checkers:damas,'codigo-secreto':codigo,chess,sketch,stop:engine('stop',2,8),barricade:engine('barricade',2,2),vira:engine('vira',2,4),sueca:engine('sueca',4,4)};
const url=Deno.env.get('SUPABASE_URL'),service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const origin='https://bpsbeast.github.io';
const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'authorization, apikey, content-type','Content-Type':'application/json','Cache-Control':'no-store'};
const reply=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
const call=async args=>{let res=await fetch(url+'/rest/v1/rpc/be_game_worker',{method:'POST',headers:{apikey:service,Authorization:'Bearer '+service,'Content-Type':'application/json'},body:JSON.stringify(args)});if(!res.ok)throw Error('Serviço temporariamente indisponível.');return res.json()};
function fail(code){return {error:code,message:code==='room'?'Sala indisponível.':code==='slow'?'Aguarda um momento.':code==='capacity'?'Sala cheia.':'Estado alterado. Tenta novamente.'}}
function finished(slug,r){let s=r.state;if(slug==='codigo-secreto')return !!r.game?.winner;if(slug==='chess')return !!s?.result;if(slug==='checkers')return !!(s?.winner||s?.draw);if(slug==='sketch')return r.phase==='end';if(slug==='sueca')return s?.phase==='end';if(slug==='stop')return s?.phase==='end';return Number.isInteger(s?.winner)&&s.winner>=0}
export async function process(actor,slug,op,payload,db=call,now=Date.now()){
 const eng=Object.hasOwn(engines,slug)?engines[slug]:null;if(!eng||typeof op!=='string')return fail('invalid');
 const snap=await db({actor,slug});if(snap.error)return fail(snap.error);
 const roster=snap.roster,ids=roster.map(p=>p.id),prior=snap.state;let r=prior?structuredClone(prior):null;let needReset=!r||r.players.some(p=>!ids.includes(p.id))||r.hostId!==snap.owner;
 if(needReset){r=eng.create(roster[0],snap.code);for(let p of roster.slice(1)){let n=eng.join(r,p);if(slug==='chess'||slug==='sketch')r=n}r.phase='lobby';r.revision=(prior?.revision||0)+1}
 else{for(let p of roster){let old=r.players.find(z=>z.id===p.id);if(old)old.name=p.name;else{let n=eng.join(r,p);if(slug==='chess'||slug==='sketch')r=n;r.revision=(r.revision||0)+1}}}
 if(eng.advance)r=eng.advance(r,now);
 if(op!=='state'){
  if(!['start','restart','role','move','clue','end','guess','claim','resign','settings','choose','stroke','undo','clear','skip','next','action'].includes(op))return fail('invalid');
  let previousRevision=r.revision||0; if (payload.revision!==undefined && payload.revision!==previousRevision) return fail('conflict');
  let n=eng.apply(r,actor,op,payload,now);
  if(slug==='chess'||slug==='sketch'||!['checkers','codigo-secreto'].includes(slug))r=n;
  else r.revision=previousRevision+1;
  if(slug==='codigo-secreto')r.phase=r.game?'match':'lobby';
  if(op==='start'||op==='restart'||op==='action'&&['restart','next'].includes(payload.action)&&finished(slug,prior||{}))r.matchId=crypto.randomUUID();
 }
 const result=finished(slug,r)&&(!prior||!finished(slug,prior))?'Partida concluída':null;
 const changed=JSON.stringify(prior)!==JSON.stringify(r)||JSON.stringify(snap.previousRoster)!==JSON.stringify(roster);
 if(changed){let save=await db({actor,slug,expected:snap.version,roster_expected:roster,next_state:r,result_text:result,match:r.matchId||null});if(save.error)return fail(save.error)}
 const v=eng.view(r,actor,now);v.revision=r.revision||0;delete v.matchId;return v;
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return reply({error:'method'},405);
 if(req.headers.get('origin')&&req.headers.get('origin')!==origin)return reply({error:'origin'},403);
 let token=req.headers.get('authorization');if(!token?.startsWith('Bearer '))return reply({error:'auth'},401);
 try{
  let auth=await fetch(url+'/auth/v1/user',{headers:{apikey:service,Authorization:token}});
  if(!auth.ok)return reply({error:'auth'},401);let u=await auth.json();if(!u.id||u.is_anonymous!==false)return reply({error:'auth'},401);
  let raw=await req.text();if(raw.length>64000)return reply({error:'size'},413);let body=JSON.parse(raw);
  if(!body||typeof body.game!=='string'||typeof body.op!=='string'||body.payload&&typeof body.payload!=='object')return reply(fail('invalid'),400);
  let data=await process(u.id,body.game,body.op,body.payload||{});return reply(data);
 }catch(e){return reply({error:'game',message:'Jogada inválida ou estado alterado. Tenta novamente.'})}
});
