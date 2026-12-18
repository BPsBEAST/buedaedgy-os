(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Chess=api})(globalThis,function(){
'use strict';
const W='w',B='b',other=c=>c===W?B:W, file=i=>i%8,rank=i=>Math.floor(i/8),idx=(x,y)=>y*8+x,on=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
const name=i=>'abcdefgh'[file(i)]+(8-rank(i)),square=s=>idx('abcdefgh'.indexOf(s[0]),8-Number(s[1]));
const knights=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]],diag=[[1,1],[1,-1],[-1,1],[-1,-1]],orth=[[1,0],[-1,0],[0,1],[0,-1]],all=diag.concat(orth);
function fromFEN(fen){const [placement,turn,castle,ep,half='0',full='1']=fen.split(' ');const board=placement.replaceAll('/','').split('').flatMap(c=>/\d/.test(c)?Array(Number(c)).fill(null):[(c===c.toUpperCase()?W:B)+c.toLowerCase()]);if(board.length!==64)throw Error('FEN inválido');const s={board,turn,castle:castle==='-'?'':castle,ep:ep==='-'?null:square(ep),half:Number(half),full:Number(full),history:[],keys:[],result:null};s.keys=[key(s)];return s}
function start(){return fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1')}
function attacked(s,i,by){if(i<0)return false;const b=s.board,x=file(i),y=rank(i),pd=by===W?1:-1;for(const dx of [-1,1])if(on(x+dx,y+pd)&&b[idx(x+dx,y+pd)]===by+'p')return true;for(const [dx,dy] of knights)if(on(x+dx,y+dy)&&b[idx(x+dx,y+dy)]===by+'n')return true;for(const [dx,dy] of all){let k=1;while(on(x+k*dx,y+k*dy)){const p=b[idx(x+k*dx,y+k*dy)];if(p){if(p[0]===by&&(p[1]==='q'||(k===1&&p[1]==='k')||(p[1]==='b'&&dx&&dy)||(p[1]==='r'&&(!dx||!dy))))return true;break}k++}}return false}
function check(s,c=s.turn){return attacked(s,s.board.indexOf(c+'k'),other(c))}
function pseudo(s){const c=s.turn,b=s.board,enemy=other(c),out=[];function add(from,to,extra={}){if(b[to]?.[0]===c||b[to]?.[1]==='k')return;if(b[from][1]==='p'&&(rank(to)===0||rank(to)===7)){for(const promotion of ['q','r','b','n'])out.push({from,to,promotion,...extra})}else out.push({from,to,...extra})}
for(let i=0;i<64;i++){const p=b[i];if(p?.[0]!==c)continue;const t=p[1],x=file(i),y=rank(i);
if(t==='p'){const d=c===W?-1:1,ny=y+d;if(!on(x,ny))continue;if(!b[idx(x,ny)]){add(i,idx(x,ny));if(y===(c===W?6:1)&&!b[idx(x,y+2*d)])add(i,idx(x,y+2*d))}for(const dx of [-1,1])if(on(x+dx,ny)){const j=idx(x+dx,ny);if(b[j]?.[0]===enemy)add(i,j);else if(j===s.ep&&!b[j]&&b[idx(x+dx,y)]===enemy+'p')add(i,j,{enPassant:true})}continue}
if(t==='n'||t==='k'){for(const [dx,dy] of t==='n'?knights:all)if(on(x+dx,y+dy))add(i,idx(x+dx,y+dy));if(t==='k'&&x===4&&y===(c===W?7:0)&&!check(s,c)){const K=c===W?'K':'k',Q=c===W?'Q':'q';if(s.castle.includes(K)&&b[i+3]===c+'r'&&!b[i+1]&&!b[i+2]&&!attacked(s,i+1,enemy)&&!attacked(s,i+2,enemy))add(i,i+2,{rookFrom:i+3,rookTo:i+1});if(s.castle.includes(Q)&&b[i-4]===c+'r'&&!b[i-1]&&!b[i-2]&&!b[i-3]&&!attacked(s,i-1,enemy)&&!attacked(s,i-2,enemy))add(i,i-2,{rookFrom:i-4,rookTo:i-1})}continue}
for(const [dx,dy] of t==='b'?diag:t==='r'?orth:all){for(let k=1;on(x+k*dx,y+k*dy);k++){const j=idx(x+k*dx,y+k*dy);add(i,j);if(b[j])break}}
}return out}
function raw(s,m){const b=s.board.slice(),p=b[m.from],c=p[0],t=p[1],captured=m.enPassant?other(c)+'p':b[m.to];b[m.from]=null;b[m.to]=m.promotion?c+m.promotion:p;if(m.enPassant)b[idx(file(m.to),rank(m.from))]=null;if(m.rookFrom!==undefined){b[m.rookTo]=b[m.rookFrom];b[m.rookFrom]=null}
let castle=s.castle;if(t==='k')castle=castle.replace(c===W?/[KQ]/g:/[kq]/g,'');for(const [sq,right] of [[63,'K'],[56,'Q'],[7,'k'],[0,'q']])if(m.from===sq||m.to===sq)castle=castle.replace(right,'');
return {...s,board:b,turn:other(c),castle,ep:t==='p'&&Math.abs(m.from-m.to)===16?(m.from+m.to)/2:null,half:t==='p'||captured?0:s.half+1,full:s.full+(c===B?1:0),last:{...m,piece:p,captured},result:null}}
function legal(s){return pseudo(s).filter(m=>!check(raw(s,m),s.turn))}
function key(s){const ep=s.ep!==null&&legal(s).some(m=>m.enPassant)?s.ep:'-';return s.board.map(p=>p||'__').join('')+' '+s.turn+' '+s.castle+' '+ep}
function dead(s){const pieces=s.board.map((p,i)=>({p,i})).filter(x=>x.p&&x.p[1]!=='k');return pieces.length===0||(pieces.length===1&&'bn'.includes(pieces[0].p[1]))||(pieces.every(x=>x.p[1]==='b')&&pieces.every(x=>(file(x.i)+rank(x.i))%2===(file(pieces[0].i)+rank(pieces[0].i))%2))}
function notation(s,m,n,options){const p=s.board[m.from][1];let a;if(m.rookFrom!==undefined)a=m.to>m.from?'O-O':'O-O-O';else{const cap=!!n.last.captured;let prefix=p==='p'?(cap?name(m.from)[0]:''):p.toUpperCase();if(p!=='p'){const amb=options.filter(x=>x.to===m.to&&x.from!==m.from&&s.board[x.from]===s.board[m.from]);if(amb.length)prefix+=amb.every(x=>file(x.from)!==file(m.from))?name(m.from)[0]:amb.every(x=>rank(x.from)!==rank(m.from))?name(m.from)[1]:name(m.from)}a=prefix+(cap?'x':'')+name(m.to)+(m.promotion?'='+m.promotion.toUpperCase():'')}return a+(check(n)?(n.result?.reason==='mate'?'#':'+'):'')}
function move(s,req){if(s.result)throw Error('Partida terminada.');const options=legal(s),m=options.find(x=>x.from===req.from&&x.to===req.to&&(x.promotion||null)===(req.promotion||null));if(!m)throw Error('Jogada ilegal.');const n=raw(s,m);n.keys=s.keys.concat(key(n));const replies=legal(n);if(!replies.length)n.result=check(n)?{winner:s.turn,reason:'mate'}:{winner:null,reason:'stalemate'};else if(dead(n))n.result={winner:null,reason:'material'};else if(n.half>=150)n.result={winner:null,reason:'75move'};else if(n.keys.filter(k=>k===n.keys.at(-1)).length>=5)n.result={winner:null,reason:'fivefold'};n.history=s.history.concat({...n.last,san:notation(s,m,n,options)});return n}
function canClaim(s){return !s.result&&(s.half>=100||s.keys.filter(k=>k===s.keys.at(-1)).length>=3)}
function claim(s){if(!canClaim(s))throw Error('Empate indisponível.');return {...s,result:{winner:null,reason:s.half>=100?'50move':'threefold'}}}
function resign(s,c){if(s.result||![W,B].includes(c))throw Error('Partida terminada.');return {...s,result:{winner:other(c),reason:'resign'}}}
const val={p:100,n:320,b:330,r:500,q:900,k:0};
function evalBoard(s){let v=0;for(let i=0;i<64;i++){let p=s.board[i];if(!p)continue;let t=p[1],center=7-Math.abs(file(i)-3.5)-Math.abs(rank(i)-3.5);v+=(p[0]===W?1:-1)*(val[t]+(t==='k'?0:center*(t==='p'?4:9))+(t==='p'?(p[0]===W?6-rank(i):rank(i)-1)*8:0))}return s.turn===W?v:-v}
function ai(s,depth=2,random=Math.random){const order=(state,ms)=>ms.sort((a,b)=>(val[state.board[b.to]?.[1]]||0)+(b.promotion?800:0)-(val[state.board[a.to]?.[1]]||0)-(a.promotion?800:0));function search(n,d,a,b){const ms=legal(n);if(!ms.length)return check(n)?-100000-d:0;if(dead(n))return 0;if(d===0)return evalBoard(n);for(const m of order(n,ms)){const v=-search(raw(n,m),d-1,-b,-a);if(v>=b)return v;a=Math.max(a,v)}return a}let best=null,score=-Infinity;for(const m of order(s,legal(s))){const v=-search(raw(s,m),Math.max(0,depth-1),-Infinity,-score)+(depth===1?random()*45:0);if(v>score){best=m;score=v}}return best}
return {start,fromFEN,legal,move,check,canClaim,claim,resign,ai,name,square,raw,other,dead};
});


export {};

