importScripts('engine.js');
onmessage=e=>postMessage(Chess.ai(e.data.state,e.data.depth));

