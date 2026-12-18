// Trusted service only. Actor comes from verified account, never the request.
'use strict';
import './sketch-rules.js'; const S=globalThis.Sketch;
const create=(host,code,opts)=>S.create(host,code,{rounds:opts?.rounds,seconds:opts?.seconds,local:false});
export default {create,join:S.join,apply:S.apply,advance:S.advance,view:S.view};

