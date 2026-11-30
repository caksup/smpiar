// J28 — login: logo sekolah di card, jagat jadi background, ikon peran, label ID per-peran.
//==JEG-LOGINX3==
(function(){
'use strict';
if(window.__jeLoginX3)return;window.__jeLoginX3=1;
var ROLE={a:{t:'Developer',c:'#db2777',i:'key'},o:{t:'Operator',c:'#d97706',i:'cog'},g:{t:'Guru',c:'#15803d',i:'users'},s:{t:'Siswa',c:'#2563eb',i:'user'}};
function B(){try{return JSON.parse(localStorage.getItem('je_brand')||'{}')}catch(e){return{}}}
function smart(v){v=(v||'').trim();if(!v)return'';return v.indexOf('<svg')===0?v:'<img src="'+v+'" alt="">'}
function st(){var e=document.getElementById('lgStatus');if(!e)return;var on=navigator.onLine;e.innerHTML='<span class="sdot '+(on?'on':'off')+'"></span>'+(on?'Online':'Offline')}
var wired=false;
function render(){
if(!document.body.classList.contains('noauth'))return;
var card=document.querySelector('.authcard');if(!card)return;
var b=B(),R=ROLE[window.PANEL||'']||{t:'Login',c:'#15803d',i:'user'};
var auth=card.closest('.auth')||card.parentNode;
if(auth&&!auth.querySelector('.login-bg')){
var bg=document.createElement('div');bg.className='login-bg';
var cell=smart(b.logoJagat)||I('logo',64);
for(var i=0;i<8;i++){var d=document.createElement('div');d.className='lb-cell';d.innerHTML=cell;bg.appendChild(d)}
auth.insertBefore(bg,auth.firstChild);
}
var brand=card.querySelector('.login-brand');
var compact=card.querySelector('.login-top')&&brand&&brand.dataset.jx==='3';
if(!compact){
var top=card.querySelector('.login-top');
if(!top){top=document.createElement('div');top.className='login-top';card.insertBefore(top,card.firstChild)}
top.innerHTML='<span class="login-role" style="color:'+R.c+';border-color:'+R.c+';background:'+R.c+'1a">'+I(R.i,14)+' Login '+R.t+'</span><span class="login-status" id="lgStatus"></span>';
if(brand){
var ll=smart(b.logoInstansi||b.logoInstansiUrl);
brand.innerHTML=(ll?'<div class="login-logo">'+ll+'</div>':'')+'<div class="login-nama">'+esc(b.namaLembaga||'JagatExam')+'</div>'+(b.alamat?'<div class="login-alamat">'+esc(b.alamat)+'</div>':'')+(b.tagline?'<div class="login-slogan">'+esc(b.tagline)+'</div>':'')+(b.namaUjian?'<div class="login-ujian">'+esc(b.namaUjian)+'</div>':'')+(b.tahunAjaran?'<div class="login-ta">Tahun Ajaran '+esc(b.tahunAjaran)+'</div>':'');
brand.dataset.jx='3';
}
var form=card.querySelector('#fLogin');
if(form){var n=form.nextElementSibling;while(n){var nx=n.nextElementSibling;if(!n.classList.contains('login-note')&&n.tagName!=='SCRIPT')n.remove();n=nx}}
}
var idl=card.querySelector('#lId');
if(idl){var lab=idl.closest('.field');if(lab){var sp=lab.querySelector('span');if(sp)sp.textContent='ID '+R.t.toUpperCase()}}
st();
if(!wired){wired=true;addEventListener('online',st);addEventListener('offline',st)}
}
var raf=null;function sch(){if(raf)return;raf=requestAnimationFrame(function(){raf=null;try{render()}catch(e){}})}
if(typeof MutationObserver!=='undefined'){var v=document.getElementById('view');if(v)new MutationObserver(sch).observe(v,{childList:true,subtree:true})}
if(typeof Router!=='undefined'&&Router.run&&!Router.run.__lx3){var or=Router.run.bind(Router);var w=function(){var r=or();return Promise.resolve(r).then(sch)};w.__lx3=1;Router.run=w}
sch();
})();
