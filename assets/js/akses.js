// JagatExam AKSES (J4b) — matriks operator/guru/siswa, remote settings/akses.
// Global-based: db/UI/Router/Sess/I/esc/$/toast/confirmBox dari core.js.
// Additive: membungkus Router.init & UI.shell lewat mutasi properti.
//==JEG-AKSES==
(function(){
'use strict';
var DEFAULTS={
operator:{siswa:true,guru:true,operator:true,mapel:true,paket:true,bank:true,hasil:true,rekap:true,analisis:true,rtm:true,uji:true,backup:true,lembaga:true},
guru:{paket:true,bank:true,hasil:true,rekap:true,analisis:true,rtm:true,uji:true,siswa:true},
siswa:{riwayat:true,bahas:true}
};
var KEY_LABELS={
siswa:'Kelola / Lihat Siswa',guru:'Daftar Guru',operator:'Daftar Operator',
mapel:'Mata Pelajaran',paket:'Paket Soal',bank:'Bank Soal',hasil:'Hasil Ujian',
rekap:'Rekap & Raport',analisis:'Analisis Butir',rtm:'RTM Monitor',uji:'Uji Parser',
backup:'Backup & Data',lembaga:'Identitas Lembaga',riwayat:'Riwayat Ujian',bahas:'Pembahasan'
};
var ICONS={
siswa:'user',guru:'users',operator:'grid',mapel:'flag',paket:'layers',bank:'copy',
hasil:'chart',rekap:'award',analisis:'search',rtm:'clock',uji:'code',backup:'download',
lembaga:'info',riwayat:'clock',bahas:'book'
};
var ROUTE_KEY={
edit:'paket',hasil:'bahas',riwayat:'riwayat',lembaga:'lembaga',operator:'operator',
guru:'guru',siswa:'siswa',bank:'bank',paket:'paket',analisis:'analisis',rekap:'rekap',
rtm:'rtm',uji:'uji',mapel:'mapel',backup:'backup'
};
var ALWAYS={dashboard:1,menu:1,profil:1,login:1};
var matrix=null,unsub=null;
function clone(o){return JSON.parse(JSON.stringify(o||{}))}
function lsGet(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var Access={
KEY_LABELS:KEY_LABELS,
get:function(){return matrix?clone(matrix):clone(DEFAULTS)},
getDefaults:function(){return clone(DEFAULTS)},
allowed:function(role,route){
if(!role)return false;
if(role==='admin')return true;
if(ALWAYS[route])return true;
var key=ROUTE_KEY[route]||route;
var m=matrix||DEFAULTS;
var p=m[role];
if(!p)return true;
return p[key]!==false;
},
set:function(next){matrix=clone(next);lsSet('je_akses',{v:matrix,t:Date.now()})},
listen:function(){
if(unsub||typeof db==='undefined')return;
try{
unsub=db.collection('settings').doc('akses').onSnapshot(function(d){
var v=d&&d.exists?d.data():null;
matrix=(v&&v.matrix)?clone(v.matrix):clone(DEFAULTS);
lsSet('je_akses',{v:matrix,t:Date.now()});
if(typeof Router!=='undefined'&&Router.run)Router.run();
},function(e){console.warn('akses listen:',e&&e.code)});
}catch(e){}
},
save:function(m){
return db.collection('settings').doc('akses').set({matrix:clone(m),updatedAt:Date.now()},{merge:true});
}
};
window.Access=Access;
var c=lsGet('je_akses');
matrix=(c&&c.v)?clone(c.v):clone(DEFAULTS);
try{
db.collection('settings').doc('akses').get().then(function(d){
if(d&&d.exists){var v=d.data();if(v&&v.matrix){matrix=clone(v.matrix);lsSet('je_akses',{v:matrix,t:Date.now()})}}
Access.listen();
}).catch(function(){Access.listen()});
}catch(e){Access.listen()}
if(typeof Router!=='undefined'&&Router.init&&!Router.__jeg){
var oi=Router.init.bind(Router);
Router.init=function(role,routes){
this.role=role;this.routes=routes;
function wrap(name){
var orig=routes[name];if(!orig)return orig;
return function(){
var s=(typeof Sess!=='undefined')?Sess.get():null;
if(!s||s.role!==role){
document.body.classList.add('noauth');
if(typeof UI!=='undefined'&&UI.nav)UI.nav('');
if(typeof UI!=='undefined'&&UI.full)UI.full(false);
return routes.login();
}
document.body.classList.remove('noauth');
if(!Access.allowed(s.role,name)){
if(typeof UI!=='undefined'&&UI.full)UI.full(false);
$('#view').innerHTML='<div class="card err" style="margin-top:18px">'+I('lock',22)+' <b>Akses dibatasi</b><div class="mut" style="margin-top:6px">Fitur ini tidak diizinkan untuk peran <b>'+esc(s.role)+'</b>. Hubungi pengelola sistem bila perlu.</div><div class="row" style="margin-top:12px"><a class="btn pri" href="#/dashboard">'+I('home',16)+' Kembali</a></div></div>';
return;
}
return orig.apply(this,arguments);
};
}
var wrapped={};for(var k in routes)wrapped[k]=wrap(k);
return oi(role,wrapped);
};
Router.__jeg=1;
}
if(typeof UI!=='undefined'&&UI.shell&&!UI.shell.__jeg){
var os=UI.shell.bind(UI);
UI.shell=function(nav,title){
var s=(typeof Sess!=='undefined')?Sess.get():null;
var safe=(nav||[]).filter(function(n){return !s||Access.allowed(s.role,n.r)});
return os(safe,title);
};
UI.shell.__jeg=1;
}
window.aksesView=function(){
var M=Access.get();
var roleNames={operator:'Operator (lembaga)',guru:'Guru',siswa:'Siswa'};
var h='<h1 class="ptitle">'+I('key',22)+' Akses Pengguna</h1>'+
'<div class="card"><div class="row spread"><h3>'+I('info',18)+' Akses penuh (terkunci)</h3><button class="btn ghost" id="acReset">'+I('refresh',16)+' Reset Default</button></div><p class="mut" style="font-size:12px;margin-top:6px">Peran akses penuh melewati semua pemeriksaan. Perubahan tersimpan otomatis dan berlaku langsung di panel lain.</p></div>';
['operator','guru','siswa'].forEach(function(role){
var keys=Object.keys(DEFAULTS[role]||{});
h+='<div class="card"><h3>'+I(role==='siswa'?'user':'users',18)+' '+esc(roleNames[role])+'</h3><div class="grid2">';
keys.forEach(function(k){
var on=M[role]&&M[role][k]!==false;
h+='<label class="row" style="gap:8px"><input type="checkbox" data-r="'+role+'" data-k="'+k+'"'+(on?' checked':'')+'> '+I(ICONS[k]||'check',16)+' '+esc(KEY_LABELS[k]||k)+'</label>';
});
h+='</div></div>';
});
$('#view').innerHTML=h;
$$('#view input[type=checkbox]').forEach(function(cb){
cb.onchange=function(){
var r=cb.dataset.r,k=cb.dataset.k;
if(!M[r])M[r]={};
M[r][k]=cb.checked;
Access.set(M);
Access.save(M).then(function(){toast('Tersimpan — berlaku langsung')}).catch(function(e){toast('Gagal simpan: '+(e&&e.message||e),'err')});
};
});
$('#acReset').onclick=async function(){
if(!(await confirmBox('Reset matriks ke bawaan?','Reset')))return;
M=Access.getDefaults();Access.set(M);
Access.save(M).then(function(){toast('Diatur ulang');aksesView()}).catch(function(e){toast('Gagal: '+(e&&e.message||e),'err')});
};
};
})();
