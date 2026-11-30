/* OFFPOL: cermin kredensial offline + radar online/offline.
   Tidak mengubah core.js. get() dibungkus hanya saat GAGAL;
   set/update dibungkus hanya saat SUKSES, untuk users/* & settings/app. */
(function(){
if(window.__jeOff)return;window.__jeOff=1;
var UK='je_off_users',SK='je_off_settings';
function readAll(k){try{return JSON.parse(localStorage.getItem(k)||'{}')}catch(e){return{}}}
function writeAll(k,o){try{localStorage.setItem(k,JSON.stringify(o))}catch(e){}}
function mirrorUser(id,d){if(!id||!d)return;var all=readAll(UK);all[id]={id:id,role:d.role,nama:d.nama,kelas:d.kelas,salt:d.salt,pinHash:d.pinHash,aktif:d.aktif,tglLahir:d.tglLahir||"",gender:d.gender||"",namaPeserta:d.namaPeserta||"",updatedAt:d.updatedAt||Date.now()};writeAll(UK,all)}
function mirrorSet(d){if(d)writeAll(SK,d)}
function fakeSnap(data,id){return{exists:true,id:id||'',ref:null,metadata:{},data:function(){return data},get:function(k){return data?data[k]:undefined}}}
function wrapDR(){
try{
var probe=db.collection('__je_probe__').doc('__x__');
var DR=probe.constructor;
if(!DR||!DR.prototype||DR.prototype.__jeOff)return;
var og=DR.prototype.get;
DR.prototype.get=function(opts){
var ref=this;
return og.call(this,opts).then(function(snap){
try{var p=ref.path||'';
if(snap&&snap.exists){var mu=p.match(/^users\/([^\/]+)$/);if(mu)mirrorUser(mu[1],snap.data());if(p==='settings/app')mirrorSet(snap.data());}}catch(e){}
return snap;
},function(err){
try{var p=ref.path||'';var mu=p.match(/^users\/([^\/]+)$/);
if(mu){var all=readAll(UK);var m=all[mu[1]];if(m&&m.pinHash)return fakeSnap(m,mu[1]);}
if(p==='settings/app'){var st=readAll(SK);if(st&&Object.keys(st).length)return fakeSnap(st,'app');}}catch(e){}
throw err;
});
};
var os=DR.prototype.set;
DR.prototype.set=function(data,opts){
var ref=this;
return os.call(this,data,opts).then(function(r){
try{var p=ref.path||'';var mu=p.match(/^users\/([^\/]+)$/);
if(mu){var all=readAll(UK);var old=(opts&&opts.merge)?(all[mu[1]]||{}):{};for(var k in data)old[k]=data[k];old.id=mu[1];mirrorUser(mu[1],old);}
if(p==='settings/app'){var st=(opts&&opts.merge)?readAll(SK):{};for(var k2 in data)st[k2]=data[k2];mirrorSet(st);}}catch(e){}
return r;
});
};
var ou=DR.prototype.update;
DR.prototype.update=function(data){
var ref=this;
return ou.call(this,data).then(function(r){
try{var p=ref.path||'';var mu=p.match(/^users\/([^\/]+)$/);
if(mu){var all=readAll(UK);var old=all[mu[1]]||{id:mu[1]};for(var k in data)old[k]=data[k];mirrorUser(mu[1],old);}}catch(e){}
return r;
});
};
DR.prototype.__jeOff=1;
}catch(e){}
}
function radar(){
var act=document.querySelector('.tact');if(!act)return;
var d=document.getElementById('netDot');
if(!d){d=document.createElement('span');d.id='netDot';act.insertBefore(d,act.firstChild);}
var on=!!navigator.onLine;
d.className='netdot '+(on?'on':'off');
d.title=on?'Online':'Offline';
d.setAttribute('aria-label',d.title);
}
addEventListener('online',radar);
addEventListener('offline',radar);
if(typeof UI!=='undefined'&&UI&&typeof UI.shell==='function'&&!UI.shell.__jeOffShell){
var _s=UI.shell.bind(UI);
var w=function(nav,title){_s(nav,title);radar()};
w.__jeOffShell=1;UI.shell=w;
}
radar();setTimeout(radar,300);setTimeout(radar,1200);
wrapDR();
window.__jeRadar=radar;
})();
