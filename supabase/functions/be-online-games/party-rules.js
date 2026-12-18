import './sueca-rules.js';
import {rules} from './barricade-rules.js';
const E=globalThis.Sueca, colors=['R','B','G','Y'], letters='ABCDEFGHIJKLMNOPRSTUV'.split('');
const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().replace(/\s+/g,' ');
const bad=()=>{throw Error('Jogada inválida.')};
function newRound(s,now){s.round++;s.letter=shuffle(letters.filter(x=>!s.used.includes(x)))[0];s.used.push(s.letter);s.answers=s.scores.map(()=>null);s.phase='answer';s.deadline=now+60000}
function unoDeck(){let a=[],id=0;for(let c of colors){a.push({c,v:'0',id:++id});for(let v of ['1','2','3','4','5','6','7','8','9','skip','reverse','draw2'])for(let i=0;i<2;i++)a.push({c,v,id:++id})}for(let i=0;i<4;i++)for(let v of ['wild','draw4'])a.push({c:'W',v,id:++id});return shuffle(a)}
function take(s){if(!s.deck.length&&s.pile.length>1){let top=s.pile.pop();s.deck=shuffle(s.pile);s.pile=[top]}return s.deck.pop()}
function give(s,i,n){while(n--){let c=take(s);if(c)s.hands[i].push(c)}}
function legal(s,c){return (s.drawn===null||s.drawn===c.id)&&(c.v==='draw4'?!s.hands[s.turn].some(x=>x.c===s.current):c.c==='W'||c.c===s.current||c.v===s.pile.at(-1).v)}
function next(s,n=1){s.turn=(s.turn+s.dir*n+s.hands.length*2)%s.hands.length;s.drawn=null;s.declared=false}
function start(slug,n,now,match=[0,0]){
 if(slug==='stop'){let s={round:0,used:[],scores:Array(n).fill(0)};newRound(s,now);return s}
 if(slug==='barricade')return {pos:[4,76],stock:[10,10],walls:[],turn:0,winner:-1,clock:[300000,300000],since:now};
 if(slug==='sueca')return {...E.start(),match,collectAt:0};
 let s={deck:unoDeck(),pile:[],hands:Array.from({length:n},()=>[]),turn:0,dir:1,drawn:null,declared:false,winner:-1};
 for(let i=0;i<n;i++)give(s,i,7);
 s.pile=[s.deck.splice(s.deck.findIndex(c=>/^\d$/.test(c.v)),1)[0]];s.current=s.pile[0].c;return s;
}
export function engine(slug,min,max){
 return {
 create(host,code){return {hostId:host.id,code,players:[host],phase:'lobby',revision:0,state:null}},
 join(r,p){if(r.phase!=='lobby'||r.players.length>=max)bad();if(!r.players.some(x=>x.id===p.id))r.players.push(p);r.revision++;return r},
 advance(r,now){if(r.phase!=='match')return r;let s=r.state;
  if(slug==='stop'&&s.phase==='answer'&&now>=s.deadline){s.answers=s.answers.map(a=>a||Array(6).fill(''));s.phase='review';r.revision++}
  if(slug==='barricade'&&s.winner<0&&s.clock[s.turn]<=now-s.since){s.clock[s.turn]=0;s.winner=1-s.turn;r.revision++}
  if(slug==='sueca'&&s.phase==='collect'&&now>=s.collectAt){let n=E.collect(s);if(n.phase==='end'&&n.scores[0]!==n.scores[1]){let i=n.scores[0]>n.scores[1]?0:1;n.match[i]+=n.scores[i]===120?4:n.scores[i]>90?2:1}r.state=n;r.revision++}
  return r;
 },
 apply(r,id,op,p={},now=Date.now()){
  const i=r.players.findIndex(x=>x.id===id),host=id===r.hostId;if(i<0)bad();
  if(op==='start'){if(!host||r.phase!=='lobby'||r.players.length<min||r.players.length>max)bad();r.state=start(slug,r.players.length,now);r.phase='match';r.revision++;return r}
  if(op!=='action'||r.phase!=='match'||p.revision!==r.revision)bad();
  let s=r.state,x=p.payload||{},a=p.action;
  if(slug==='stop'){
   if(a==='submit'){if(s.phase!=='answer'||s.answers[i]||now>=s.deadline||!Array.isArray(x.answers)||x.answers.length!==6||!x.answers.every(v=>typeof v==='string'&&v.length<=80))bad();s.answers[i]=x.answers.map(v=>v.trim());if(s.answers.every(Boolean))s.phase='review'}
   else if(a==='score'){if(!host||s.phase!=='review'||!Array.isArray(x.valid)||x.valid.length!==r.players.length||!x.valid.every(v=>Array.isArray(v)&&v.length===6&&v.every(z=>typeof z==='boolean')))bad();let valid=s.answers.map((row,k)=>row.map((v,j)=>x.valid[k][j]&&norm(v).startsWith(s.letter)));s.earned=s.answers.map((row,k)=>row.reduce((sum,v,j)=>sum+(!valid[k][j]?0:s.answers.some((other,l)=>l!==k&&valid[l][j]&&norm(other[j])===norm(v))?5:10),0));s.scores=s.scores.map((v,k)=>v+s.earned[k]);s.phase=s.round===3?'end':'score'}
   else if(a==='next'){if(!host||!['score','end'].includes(s.phase))bad();if(s.phase==='end')r.state=start(slug,r.players.length,now);else newRound(s,now)}
   else bad();
  }else if(slug==='barricade'){
   if(a==='restart'){if(!host||s.winner<0)bad();r.state=start(slug,2,now)}
   else{if(s.winner>=0||i!==s.turn)bad();const R=rules(s);if(a==='move'&&Number.isInteger(x.to)&&R.moves(i).has(x.to))s.pos[i]=x.to;else if(a==='wall'&&Number.isInteger(x.r)&&Number.isInteger(x.c)&&['h','v'].includes(x.o)&&R.validWall(x.r,x.c,x.o,i)){s.stock[i]--;s.walls.push({r:x.r,c:x.c,o:x.o})}else bad();s.clock[i]=Math.max(0,s.clock[i]-(now-s.since));if(!s.clock[i])s.winner=1-i;else if(Math.floor(s.pos[i]/9)===(i===0?8:0))s.winner=i;else s.turn=1-i;s.since=now}
  }else if(slug==='sueca'){
   if(a==='next'){if(!host||s.phase!=='end')bad();r.state=start(slug,4,now,s.match.some(v=>v>=4)?[0,0]:s.match)}
   else if(a==='play'){r.state=E.play(s,i,x.id);if(r.state.phase==='collect')r.state.collectAt=now+1400}
   else bad();
  }else{
   if(a==='restart'){if(!host||s.winner<0)bad();r.state=start(slug,r.players.length,now)}
   else{if(s.winner>=0||i!==s.turn)bad();let n=s.hands.length,step=(p,k=1)=>(p+s.dir*k+n*2)%n;
    if(a==='uno'){if(s.hands[i].length!==2||s.declared)bad();s.declared=true}
    else if(a==='draw'){if(s.drawn!==null)bad();let c=take(s);if(c){s.hands[i].push(c);s.drawn=c.id;if(!legal(s,c))next(s)}else next(s)}
    else if(a==='pass'){if(s.drawn===null)bad();next(s)}
    else if(a==='play'){let c=s.hands[i].find(z=>z.id===x.id);if(!c||!legal(s,c)||(c.c==='W'&&!colors.includes(x.color)))bad();s.hands[i]=s.hands[i].filter(z=>z.id!==c.id);s.pile.push(c);s.current=c.c==='W'?x.color:c.c;if(!s.hands[i].length)s.winner=i;else{if(s.hands[i].length===1&&!s.declared)give(s,i,2);if(c.v==='reverse'){s.dir*=-1;next(s,n===2?2:1)}else if(c.v==='skip')next(s,2);else if(['draw2','draw4'].includes(c.v)){give(s,step(i),c.v==='draw2'?2:4);next(s,2)}else next(s)}}
    else bad();
   }
  }
  r.revision++;return r;
 },
 view(r,id,now=Date.now()){
  let i=r.players.findIndex(x=>x.id===id);if(i<0)bad();let v={code:r.code,hostId:r.hostId,host:id===r.hostId,players:r.players,phase:r.phase,revision:r.revision,seat:i};if(r.phase==='lobby')return v;let s=r.state;
  if(slug==='stop')v.state={round:s.round,letter:s.letter,phase:s.phase,deadline:s.deadline,scores:s.scores,earned:s.earned,submitted:s.answers.map(Boolean),answers:s.phase==='answer'?null:s.answers};
  else if(slug==='barricade')v.state=s;
  else if(slug==='sueca')v.state={...E.view(s,i),legal:E.legal(s,i).map(c=>c.id)};
  else v.state={turn:s.turn,dir:s.dir,winner:s.winner,current:s.current,top:s.pile.at(-1),counts:s.hands.map(h=>h.length),hand:s.hands[i],legal:s.turn===i?s.hands[i].filter(c=>legal(s,c)).map(c=>c.id):[],drawn:s.turn===i?s.drawn:null,declared:s.turn===i?s.declared:false};
  return v;
 }
 }
}
