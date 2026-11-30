// JagatExam TOKEN: nomor urut paket (token B). Atomik via transaction.
// Pembungkus update(): saat paket dirilis, beri nomor urut bila belum ada.
(function(){
'use strict';
if(window.__jeToken)return;window.__jeToken=1;
function nextUrut(){
var ref=db.collection('meta').doc('counters');
return db.runTransaction(function(t){
return t.get(ref).then(function(d){
var n=(d.exists&&typeof d.data().paket==='number')?d.data().paket:0;n++;
t.set(ref,{paket:n,updatedAt:Date.now()},{merge:true});return n;
});
});
}
function ensureUrut(pid){
var ref=db.collection('paket').doc(pid);
return db.runTransaction(function(t){
return t.get(ref).then(function(d){
if(!d.exists)return null;
var u=d.data().urut;
if(typeof u==='number'&&u>0)return u;
var cref=db.collection('meta').doc('counters');
return t.get(cref).then(function(cd){
var n=(cd.exists&&typeof cd.data().paket==='number')?cd.data().paket:0;n++;
t.set(cref,{paket:n,updatedAt:Date.now()},{merge:true});
t.update(ref,{urut:n});return n;
});
});
}).catch(function(){return null});
}
try{
var probe=db.collection('__probe__').doc('__x__');
var DR=probe.constructor;
if(DR&&DR.prototype&&!DR.prototype.__jeToken){
var ou=DR.prototype.update;
DR.prototype.update=function(data){
var ref=this,self=this;
var p=ou.apply(this,arguments);
try{
var path=ref.path||'';
if(/^paket\/[^\/]+$/.test(path)&&data&&data.status==='rilis'){
p=p.then(function(r){return ensureUrut(ref.id).then(function(){return r}).catch(function(){return r})});
}
}catch(e){}
return p;
};
DR.prototype.__jeToken=1;
}
}catch(e){}
window.__jeEnsureUrut=ensureUrut;
})();
