// JagatExam SWCTL J18 — registrasi agresif + saklar dev ?sw=off / ?sw=on.
//==JEG-SWCTL==
(function(){
'use strict';
if(window.__jeSwCtl)return;window.__jeSwCtl=1;
var qs=location.search||'';
function cleanUrl(u){return u.replace(/[?&]sw=(off|on)/g,'').replace(/\?&/,'?').replace(/[?&]$/,'')}
if(/[?&]sw=off/.test(qs)){
try{sessionStorage.setItem('je_sw_off','1')}catch(e){}
var jobs=[];
if(navigator.serviceWorker)jobs.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}).catch(function(){}));
if(window.caches)jobs.push(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}).catch(function(){}));
Promise.all(jobs).then(function(){location.replace(cleanUrl(location.href))});
return;
}
if(/[?&]sw=on/.test(qs)){try{sessionStorage.removeItem('je_sw_off')}catch(e){}location.replace(cleanUrl(location.href));return}
var off=false;try{off=sessionStorage.getItem('je_sw_off')==='1'}catch(e){}
if(!('serviceWorker' in navigator))return;
if(off){navigator.serviceWorker.register=function(){return Promise.reject(new Error('SW nonaktif (mode dev)'))};return}
var orig=navigator.serviceWorker.register.bind(navigator.serviceWorker);
navigator.serviceWorker.register=function(url,opts){
opts=opts||{};opts.updateViaCache='none';
return orig(url,opts).then(function(reg){
try{reg.update()}catch(e){}
setInterval(function(){try{reg.update()}catch(e){}},60000);
return reg;
});
};
var reloading=false;
navigator.serviceWorker.addEventListener('controllerchange',function(){
if(reloading)return;reloading=true;
location.reload();
});
})();
