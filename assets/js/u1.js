(function(){
Theme.mode=function(){try{return JSON.parse(localStorage.getItem('je_prefs')||'{}').theme||'light'}catch(e){return'light'}};
Theme.apply=function(){const m=Theme.mode(),t=m==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):m;document.documentElement.dataset.theme=t;localStorage.setItem('je_theme',t);const b=document.getElementById('btnTheme');if(b&&window.I)b.innerHTML=I(t==='dark'?'sun':'moon');};
Theme.set=function(m){let p={};try{p=JSON.parse(localStorage.getItem('je_prefs')||'{}')}catch(e){}p.theme=m;localStorage.setItem('je_prefs',JSON.stringify(p));Theme.apply()};
Theme.toggle=function(){Theme.set(document.documentElement.dataset.theme==='dark'?'light':'dark')};
Theme.init=Theme.apply;
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(Theme.mode()==='auto')Theme.apply()})}catch(e){}
const _shell=UI.shell.bind(UI);
UI.shell=function(nav,title){_shell(nav,title);Sync.mount();Theme.apply()};
const tracked=[];let inRoute=false;
const _ael=window.addEventListener.bind(window);
window.addEventListener=function(t,f,o){if(inRoute&&t==='resize')tracked.push([f,o]);return _ael(t,f,o)};
const _run=Router.run.bind(Router);
Router.run=async function(){tracked.splice(0).forEach(([f,o])=>{try{removeEventListener('resize',f,o)}catch(e){}});inRoute=true;try{return await _run.apply(Router,arguments)}finally{inRoute=false}};
const _df=window.dashFondasi;
                                                                                              window.dashFondasi=async function(extra){await _df(extra)};
                                                                                              window.u1CardHtml=function(role){var n=Sync.all().length;var lbl='Kirim Ulang Tertunda'+(n?' ('+n+')':'');var btns='<button class="btn ghost" id="u1Flush">'+I('upload',16)+' '+lbl+'</button><button class="btn ghost" id="u1Clear">'+I('refresh',16)+' Segarkan Cache</button>';if(role==='admin'){return '<div class="card"><h3>'+I('upload')+' U1 — Stabil & Hemat Kuota</h3><div class="kv"><span class="mut">Antrean hasil</span><b>'+(n?'<span class="tx-err">'+n+' tertunda</span>':'<span class="tx-ok">kosong</span>')+'</b></div><div class="kv"><span class="mut">Timer ujian</span><b>localStorage + Firestore</b></div><div class="kv"><span class="mut">Snapshot soal</span><b>Per versi paket (hasil ringan)</b></div><div class="kv"><span class="mut">Cache daftar</span><b>Aktif (TTL)</b></div><div class="row" style="margin-top:10px">'+btns+'</div></div>'}return '<div class="card"><div class="row">'+btns+'</div></div>'};
                              window.u1Bind=function(){var f=document.getElementById('u1Flush');if(f)f.onclick=function(){Sync.flush()};var c=document.getElementById('u1Clear');if(c)c.onclick=function(){Quota.clear();toast('Cache lokal disegarkan');Router.run()}};
function showErr(msg){let b=document.getElementById('jeErrBanner');if(!b){b=document.createElement('div');b.id='jeErrBanner';b.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:300;background:#fee2e2;color:#b91c1c;padding:10px 12px;border-radius:10px;font:13px/1.4 system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.25)';document.body.appendChild(b);}b.textContent='Error: '+msg;}
window.addEventListener('error',e=>showErr(e.message||'tidak diketahui'));
window.addEventListener('unhandledrejection',e=>showErr((e.reason&&e.reason.message)||'operasi gagal'));
Theme.apply();
})();
