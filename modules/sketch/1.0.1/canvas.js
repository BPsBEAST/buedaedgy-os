'use strict';
window.SketchCanvas=function(onStroke){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.className='drawingCanvas';canvas.setAttribute('aria-label','Área de desenho');let strokes=[],draft=null,active=false,pointer=null,color='#17212d',size=7,W=1,H=1;
 function path(s){const pts=s.points;if(!pts.length)return;ctx.strokeStyle=s.color;ctx.fillStyle=s.color;ctx.lineWidth=s.size*W/640;ctx.lineCap='round';ctx.lineJoin='round';let x=pts[0][0]*W,y=pts[0][1]*H;ctx.beginPath();ctx.arc(x,y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();if(pts.length>1){ctx.beginPath();ctx.moveTo(x,y);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0]*W,pts[i][1]*H);ctx.stroke()}}
 function redraw(){ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);strokes.forEach(path);if(draft)path(draft)}
 function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(2,devicePixelRatio||1);W=canvas.width=Math.round(r.width*dpr);H=canvas.height=Math.round(r.height*dpr);redraw()}
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 const point=e=>{const r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))]};
 canvas.addEventListener('pointerdown',e=>{if(!active||pointer!==null||e.button!==0)return;e.preventDefault();pointer=e.pointerId;canvas.setPointerCapture(pointer);draft={color,size,points:[point(e)]};redraw()});
 canvas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId||!draft)return;const prev=draft.points.at(-1),v=point(e);if(Math.hypot(v[0]-prev[0],v[1]-prev[1])<.001)return;draft.points.push(v);if(draft.points.length>256)draft.points=draft.points.filter((_,i,a)=>i%2===0||i===a.length-1);redraw()});
 function end(e,commit){if(e.pointerId!==pointer)return;const s=draft;pointer=null;draft=null;if(s&&commit&&active){strokes=strokes.concat(s);redraw();onStroke(s)}else redraw()}
 canvas.addEventListener('pointerup',e=>end(e,true));canvas.addEventListener('pointercancel',e=>end(e,false));canvas.addEventListener('lostpointercapture',e=>end(e,false));
 return {canvas,set(st,enabled){strokes=st;active=enabled;if(!enabled){draft=null;pointer=null}canvas.classList.toggle('editable',enabled);redraw()},brush(c,s){color=c;size=s},dispose(){observer.disconnect();active=false;draft=null;pointer=null}}
};

