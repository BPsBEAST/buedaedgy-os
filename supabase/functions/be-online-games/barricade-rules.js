export function rules(s){const {pos,stock,walls,turn}=s;const inside=(r,c)=>r>=0&&r<9&&c>=0&&c<9;
function blocked(a,b,list=walls){let r=Math.floor(a/9),c=a%9,s=Math.floor(b/9),d=b%9;return list.some(w=>w.o==='h'?c===d&&Math.min(r,s)===w.r&&(c===w.c||c===w.c+1):r===s&&Math.min(c,d)===w.c&&(r===w.r||r===w.r+1))}
function neighbors(n,list=walls){let r=Math.floor(n/9),c=n%9;return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([x,y])=>inside(x,y)).map(([x,y])=>x*9+y).filter(k=>!blocked(n,k,list))}
function distance(p,start=pos[p],list=walls){let q=[[start,0]],seen=new Set([start]);for(let i=0;i<q.length;i++){let [n,d]=q[i];if(Math.floor(n/9)===(p===0?8:0))return d;for(const k of neighbors(n,list))if(!seen.has(k)){seen.add(k);q.push([k,d+1])}}return Infinity}
function moves(p){let a=pos[p],other=pos[1-p],out=new Set();for(const n of neighbors(a)){if(n!==other){out.add(n);continue}let r=2*Math.floor(n/9)-Math.floor(a/9),c=2*(n%9)-a%9;if(inside(r,c)&&!blocked(n,r*9+c))out.add(r*9+c);else for(const k of neighbors(n))if(k!==a)out.add(k)}return out}
function validWall(r,c,o,p=turn){if(stock[p]<=0||r<0||r>7||c<0||c>7)return false;if(walls.some(w=>w.o===o?(o==='h'?w.r===r&&Math.abs(w.c-c)<=1:w.c===c&&Math.abs(w.r-r)<=1):w.r===r&&w.c===c))return false;let list=[...walls,{r,c,o}];return Number.isFinite(distance(0,pos[0],list))&&Number.isFinite(distance(1,pos[1],list))}

return {moves,validWall};}

