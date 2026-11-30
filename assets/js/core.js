/* JagatExam core: firebase, PIN, sesi, router, UI bersama */
const FIREBASE_CFG={
  apiKey:"AIzaSyC4Y5XLonRexij4nsrBKaw36KyDtuC_s1A",
  authDomain:"je-smpia.firebaseapp.com",
  projectId:"je-smpia",
  storageBucket:"je-smpia.firebasestorage.app",
  messagingSenderId:"467124026769",
  appId:"1:467124026769:web:c1223bfce59f475e39ae30"
};
firebase.initializeApp(FIREBASE_CFG);
const db=firebase.firestore();
window.__persistP=db.enablePersistence({synchronizeTabs:true}).then(()=>true).catch(e=>{console.warn('persist:',e.code);return false});
const ROOT=window.APP_ROOT||'./';
const PANEL=window.PANEL||'root';
const $=(s,el=document)=>el.querySelector(s);
const $$=(s,el=document)=>[...el.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const debounce=(fn,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}};
function sha256(ascii){
  function rightRotate(value,amount){return (value>>>amount)|(value<<(32-amount));}
  var mathPow=Math.pow,maxWord=mathPow(2,32),lengthProperty='length',i,j,result='';
  var words=[],asciiBitLength=ascii[lengthProperty]*8;
  var hash=sha256.h=sha256.h||[],k=sha256.k=sha256.k||[],primeCounter=k[lengthProperty];
  var isComposite={};
  for(var candidate=2;primeCounter<64;candidate++){
    if(!isComposite[candidate]){
      for(i=0;i<313;i+=candidate){isComposite[i]=candidate;}
      hash[primeCounter]=(mathPow(candidate,.5)*maxWord)|0;
      k[primeCounter++]=(mathPow(candidate,1/3)*maxWord)|0;
    }
  }
  ascii+='\x80';
  while(ascii[lengthProperty]%64-56)ascii+='\x00';
  for(i=0;i<ascii[lengthProperty];i++){
    j=ascii.charCodeAt(i);
    if(j>>8)return;
    words[i>>2]|=j<<((3-i)%4)*8;
  }
  words[words[lengthProperty]]=((asciiBitLength/maxWord)|0);
  words[words[lengthProperty]]=(asciiBitLength);
  for(j=0;j<words[lengthProperty];){
    var w=words.slice(j,j+=16),oldHash=hash;
    hash=hash.slice(0,8);
    for(i=0;i<64;i++){
      var w15=w[i-15],w2=w[i-2],a=hash[0],e=hash[4];
      var temp1=hash[7]
        +(rightRotate(e,6)^rightRotate(e,11)^rightRotate(e,25))
        +((e&hash[5])^((~e)&hash[6]))
        +k[i]
        +(w[i]=(i<16)?w[i]:(
          w[i-16]
          +(rightRotate(w15,7)^rightRotate(w15,18)^(w15>>>3))
          +w[i-7]
          +(rightRotate(w2,17)^rightRotate(w2,19)^(w2>>>10))
        )|0);
      var temp2=(rightRotate(a,2)^rightRotate(a,13)^rightRotate(a,22))
        +((a&hash[1])^(a&hash[2])^(hash[1]&hash[2]));
      hash=[(temp1+temp2)|0].concat(hash);
      hash[4]=(hash[4]+temp1)|0;
    }
    for(i=0;i<8;i++){hash[i]=(hash[i]+oldHash[i])|0;}
  }
  for(i=0;i<8;i++){
    for(j=3;j+1;j--){
      var b=(hash[i]>>j*8)&255;
      result+=((b<16)?0:'')+b.toString(16);
    }
  }
  return result;
}
const randHex=n=>{const a=new Uint8Array(n);if(window.crypto&&crypto.getRandomValues)crypto.getRandomValues(a);else for(let i=0;i<n;i++)a[i]=Math.random()*256|0;return[...a].map(x=>x.toString(16).padStart(2,'0')).join('')};
const hashPin=(salt,pin)=>sha256(salt+':'+pin);
const newPin=()=>String(Math.floor(100000+Math.random()*900000));
const validId=s=>/^[a-z0-9._-]{3,24}$/.test(s);
const validPin=s=>/^\d{4,8}$/.test(s);
const validPinLen=(s,min)=>/^\d+$/.test(s)&&s.length>=(min||4)&&s.length<=8;
const tgl=ts=>new Date(ts).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
const clock=s=>{s=Math.max(0,s|0);const h=s/3600|0,m=(s%3600)/60|0,x=s%60;return(h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(x).padStart(2,'0')};
let __setCache=null;
async function appSettings(){if(__setCache)return __setCache;try{const d=await db.collection('settings').doc('app').get();__setCache=d.exists?d.data():{}}catch(e){__setCache={}}return __setCache}
function clearSetCache(){__setCache=null}
const Sess={
  get(){try{const s=JSON.parse(localStorage.getItem('je_sess'));if(s&&s.exp>Date.now())return s}catch(e){}return null},
  set(s){localStorage.setItem('je_sess',JSON.stringify(s))},
  clear(){localStorage.removeItem('je_sess')}
};
const Theme={
  init(){const t=localStorage.getItem('je_theme')||'light';document.documentElement.dataset.theme=t},
  toggle(){const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;localStorage.setItem('je_theme',t);const b=$('#btnTheme');if(b)b.innerHTML=I(t==='dark'?'sun':'moon')}
};
function toast(msg,type='ok'){const t=document.createElement('div');t.className='toast '+type;t.textContent=msg;$('#toasts').appendChild(t);requestAnimationFrame(()=>t.classList.add('show'));setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.remove(),300)},2600)}
function confirmBox(msg,ok='Ya, lanjut'){return new Promise(res=>{const w=document.createElement('div');w.className='overlay';w.innerHTML='<div class="modal card"><div class="mbody">'+msg+'</div><div class="mact"><button class="btn ghost" id="mNo">Batal</button><button class="btn pri" id="mOk">'+esc(ok)+'</button></div></div>';document.body.appendChild(w);w.querySelector('#mNo').onclick=()=>{w.remove();res(false)};w.querySelector('#mOk').onclick=()=>{w.remove();res(true)};w.onclick=e=>{if(e.target===w){w.remove();res(false)}}})}
function copyText(t){if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t).then(()=>toast('Disalin')).catch(()=>fallbackCopy(t))}else fallbackCopy(t)}
function fallbackCopy(t){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('Disalin')}catch(e){toast('Gagal menyalin','err')}ta.remove()}
function download(name,text,mime='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:mime+';charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
const MAPEL_DEFAULT=[
  ['bin','Bahasa Indonesia',true,1],['mat','Matematika',true,2],['big','Bahasa Inggris',true,3],
  ['fis','Fisika',false,4],['kim','Kimia',false,5],['bio','Biologi',false,6],
  ['eko','Ekonomi',false,7],['sos','Sosiologi',false,8],['geo','Geografi',false,9],
  ['sej','Sejarah',false,10],['ppkn','Pendidikan Pancasila',false,11],['ant','Antropologi',false,12],
  ['bar','Bahasa Arab',false,13],['bje','Bahasa Jepang',false,14],['bko','Bahasa Korea',false,15],['bma','Bahasa Mandarin',false,16]
];
async function mapelList(){const sn=await db.collection('mapel').get();return sn.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.urutan||0)-(b.urutan||0))}
const UI={
  shell(nav,title){
    $('#app').innerHTML=
    '<header class="topbar"><div class="brand">'+I('logo',22)+'<div><b>JagatExam</b><span>'+esc(title)+'</span></div></div>'+
    '<div class="tact"><button class="ibtn" id="btnRefresh" aria-label="Muat ulang" title="Muat ulang">'+I('refresh')+'</button><button class="ibtn" id="btnTheme" aria-label="Tema">'+I(document.documentElement.dataset.theme==='dark'?'sun':'moon')+'</button></div></header>'+
    '<main id="view" class="view"></main>'+
    '<nav class="bottomnav" id="bnav">'+nav.map(n=>'<a href="#/'+n.r+'" data-r="'+n.r+'">'+I(n.i)+'<span>'+n.t+'</span></a>').join('')+'</nav>'+
    '<div id="toasts"></div>';
    $('#btnRefresh').onclick=()=>location.reload();
$('#btnTheme').onclick=Theme.toggle;
  },
  nav(r){$$('#bnav a').forEach(a=>a.classList.toggle('on',a.dataset.r===r))},
  full(on){document.body.classList.toggle('examfull',on)}
};
const Router={
  routes:{},role:null,
  init(role,routes){this.role=role;this.routes=routes;let _lt=0;addEventListener('hashchange',()=>{const now=Date.now();if(now-_lt<400)return;_lt=now;this.run()});this.run()},
  async run(){
    const h=(location.hash||'#/dashboard').slice(2);const[name,arg]=h.split('/');
    const s=Sess.get();
    if(!s||s.role!==this.role){document.body.classList.add('noauth');UI.nav('');UI.full(false);return this.routes.login()}
    document.body.classList.remove('noauth');UI.full(false);
    const fn=this.routes[name]||this.routes.dashboard;
    UI.nav(name);window.scrollTo(0,0);
    showSpinner();try{await fn(arg?decodeURIComponent(arg):null)}
    catch(e){console.error(e);$('#view').innerHTML='<div class="card err">'+I('alert')+' Gagal memuat: '+esc(e.message||e)+'</div>'}finally{setTimeout(hideSpinner,300)}
  }
};
async function loginView(role,label){
  $('#view').innerHTML='<div class="auth"><div class="card authcard"><div class="authlogo">'+I('logo',40)+'</div><h2>'+esc(label)+'</h2><p class="mut">Masuk dengan ID dan PIN</p>'+
  '<form id="fLogin"><label class="field"><span>ID</span><input class="input" id="lId" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>'+
  '<label class="field"><span>PIN</span><div class="pinwrap"><input class="input" id="lPin" type="password" inputmode="numeric" autocomplete="current-password" required><button type="button" class="ibtn" id="lEye">'+I('eye')+'</button></div></label>'+
  (role==='admin'?'<label class="field"><span>Kunci Developer</span><input class="input" id="lDev" type="password" autocomplete="off" placeholder="hanya pemilik aplikasi"></label>':'')+
  '<button class="btn pri block" id="lBtn">Masuk '+I('right',16)+'</button></form>'+
  '</div></div>';
  $('#lEye').onclick=()=>{const p=$('#lPin');p.type=p.type==='password'?'text':'password'};
  $('#fLogin').onsubmit=async e=>{
    e.preventDefault();
    const id=$('#lId').value.trim().toLowerCase(),pin=$('#lPin').value;
    const lk='je_lock_'+id;let lock={n:0,t:0};try{lock=JSON.parse(localStorage.getItem(lk)||'{"n":0,"t":0}')}catch(x){}
    if(lock.n>=5&&Date.now()-lock.t<60000)return toast('Terlalu banyak percobaan. Tunggu 1 menit.','err');
    $('#lBtn').disabled=true;
    try{
      const d=await db.collection('users').doc(id).get();
      if(!d.exists)throw 0;
      const u=d.data();
      if(u.role!==role||u.aktif===false)throw 0;
      if(hashPin(u.salt,pin)!==u.pinHash)throw 0;
      localStorage.removeItem(lk);
      const st=await appSettings();if(role==='admin'&&st.devKeyHash){const dk=($('#lDev')&&$('#lDev').value)||'';if(hashPin('dev',dk)!==st.devKeyHash){toast('Kunci Developer salah','err');$('#lBtn').disabled=false;return}}const hours=+st.sessionHours||12;
      Sess.set({id,role,nama:u.nama,kelas:u.kelas||'',exp:Date.now()+hours*3600e3});
      toast('Selamat datang, '+u.nama);
      if(location.hash==='#/dashboard'||!location.hash)Router.run();else location.hash='#/dashboard';
    }catch(x){
      lock.n=(Date.now()-lock.t<60000)?lock.n+1:1;lock.t=Date.now();localStorage.setItem(lk,JSON.stringify(lock));
      toast('ID / PIN salah atau akun nonaktif','err');
    }
    const b=$('#lBtn');if(b)b.disabled=false;
  };
}
function logout(){Sess.clear();location.reload()}
async function profilView(){
  const s=Sess.get();const st=await appSettings();const min=st.pinMin||4;
  $('#view').innerHTML='<h1 class="ptitle">Profil</h1>'+
  '<div class="card"><div class="prow">'+I('user',28)+'<div><b>'+esc(s.nama)+'</b><div class="mut">'+esc(s.id)+' • '+esc(s.role)+(s.kelas?' • '+esc(s.kelas):'')+'</div></div></div></div>'+
  '<div class="card"><h3>'+I('key')+' Ganti PIN</h3><form id="fPin">'+
  '<label class="field"><span>PIN lama</span><input class="input" id="pOld" type="password" inputmode="numeric" required></label>'+
  '<label class="field"><span>PIN baru ('+min+'–8 digit)</span><input class="input" id="pNew" type="password" inputmode="numeric" required></label>'+
  '<button class="btn pri">'+I('save')+' Simpan PIN</button></form></div>'+
  '<button class="btn danger block" id="btnOut">'+I('logout')+' Keluar</button>';
  try{const ssc=await statusSistemCard();{const t=$('#btnOut')||$('#view');t.insertAdjacentHTML($('#btnOut')?'beforebegin':'beforeend',ssc)}if(window.u1CardHtml){const uh=window.u1CardHtml((Sess.get()||{}).role);{const t=$('#btnOut')||$('#view');t.insertAdjacentHTML($('#btnOut')?'beforebegin':'beforeend',uh)}if(window.u1Bind)window.u1Bind()}const upd=()=>{const c=$('#netCell');if(c)c.innerHTML='<span class="sdot '+(navigator.onLine?'on':'off')+'"></span>'+(navigator.onLine?'online':'offline')};window.ononline=upd;window.onoffline=upd;}catch(e){}
                                                                    $('#btnOut').onclick=async()=>{if(await confirmBox('Keluar dari akun?','Keluar'))logout()};
  $('#fPin').onsubmit=async e=>{
    e.preventDefault();
    const nw=$('#pNew').value;
    if(!validPinLen(nw,min))return toast('PIN harus '+min+'–8 digit angka','err');
    const ref=db.collection('users').doc(s.id);const d=await ref.get();const u=d.data();
    if(hashPin(u.salt,$('#pOld').value)!==u.pinHash)return toast('PIN lama salah','err');
    const salt=randHex(8);await ref.update({salt,pinHash:hashPin(salt,nw)});
    toast('PIN berhasil diganti');e.target.reset();
  };
}
const ROADMAP=[
  ['T1 — Fondasi','SPA, login ID+PIN, seed, tema, ikon SVG, cache otomatis'],
  ['T2 — Admin','Kelola guru/siswa + import massal, mapel, pengaturan lembaga'],
  ['T3 — Inti Soal','Parser BBCode, validator strict, renderer (bacaan/grup, kategori, media)'],
  ['T4 — Editor','Manual • Parse • Live Editor + paket & rilis'],
  ['T5 — Ujian','Runner, timer, ragu-ragu, skor, hasil, riwayat, offline'],
  ['T6 — Polish','Analisis butir, export, backup, SFX, siap GitHub']
];
async function dashFondasi(extraHtml){
  const s=Sess.get();
  const sisa=Math.max(0,s.exp-Date.now());
  const jam=Math.floor(sisa/3600e3),mnt=Math.floor((sisa%3600e3)/60000);
  let lembaga='—',fsOk=false;
  try{const d=await db.collection('settings').doc('app').get();if(d.exists){lembaga=d.data().namaLembaga||'—';fsOk=true}}catch(e){}
  const persist=await (window.__persistP||Promise.resolve(false));
  const swOk=('serviceWorker' in navigator)&&!!navigator.serviceWorker.controller;
  const dot=on=>'<span class="sdot '+(on?'on':'off')+'"></span>';
  const row=(k,v)=>'<div class="kv"><span class="mut">'+k+'</span><b>'+v+'</b></div>';
  const tahap=window.TAHAP||1;
  const road=ROADMAP.map((r,i)=>{const done=(i+1)<=tahap;return '<div class="ti'+(done?' done':'')+'">'+I(done?'check':'clock',18)+'<div><b>'+r[0]+(done?' ✓':'')+'</b><div class="mut">'+r[1]+'</div></div></div>'}).join('');
  $('#view').innerHTML=
  (extraHtml||'');
  const upd=()=>{const c=$('#netCell');if(c)c.innerHTML=dot(navigator.onLine)+(navigator.onLine?'online':'offline')};
  window.ononline=upd;window.onoffline=upd;
}
async function statusSistemCard(){
                                            const s=Sess.get();
                                            const sisa=Math.max(0,((s&&s.exp)?s.exp:Date.now())-Date.now());
                                            const jam=Math.floor(sisa/3600e3),mnt=Math.floor((sisa%3600e3)/60000);
                                            let lembaga='—',fsOk=false;
                                            try{const d=await db.collection('settings').doc('app').get();if(d.exists){lembaga=d.data().namaLembaga||'—';fsOk=true}}catch(e){}
                                            const persist=await (window.__persistP||Promise.resolve(false));
                                            const swOk=('serviceWorker' in navigator)&&!!navigator.serviceWorker.controller;
                                            const dot=on=>'<span class="sdot '+(on?'on':'off')+'"></span>';
                                            const row=(k,v)=>'<div class="kv"><span class="mut">'+k+'</span><b>'+v+'</b></div>';
                                            let logoHtml=I('logo',32);
                                            try{const b=JSON.parse(localStorage.getItem('je_brand')||'{}');const lj=String(b.logoJagat||'').trim();if(lj)logoHtml=(lj.indexOf('<svg')===0)?lj:'<img src="'+lj+'" alt="" style="width:40px;height:40px;object-fit:contain">'}catch(e){}
                                            return '<div class="card"><h3>'+I('cog')+' Status Sistem</h3>'
                                            +row('Versi aplikasi','v'+(window.APP_V||'?'))
                                            +row('Cache offline (SW)',dot(swOk)+(swOk?'aktif':'belum aktif — refresh sekali'))
                                            +row('Network','<span id="netCell">'+dot(navigator.onLine)+(navigator.onLine?'online':'offline')+'</span>')
                                            +row('Backend',dot(fsOk)+(fsOk?'terhubung':'gagal / belum seed'))
                                            +row('Lembaga',esc(lembaga))
                                            +row('Data Luring',dot(persist)+(persist?'aktif':'tidak aktif'))
                                            +row('Sesi login','±'+jam+' jam '+mnt+' menit lagi')
                                            +'<div style="text-align:center;margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><div class="mut" style="font-size:12px">Developer</div><b>JagatExam</b><div style="margin:6px auto 0;width:44px;height:44px;display:flex;align-items:center;justify-content:center">'+logoHtml+'</div></div>'
                                            +'</div>';
                                            }
                                            
    /* J54a spinner transisi */
    const __spinnerStyle=document.createElement('style');
    __spinnerStyle.textContent='.route-spinner{position:fixed;inset:0;z-index:9999;background:rgba(255,255,255,.7);display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0;transition:opacity .2s}.route-spinner.show{opacity:1}.route-spinner .spin{width:40px;height:40px;border:4px solid var(--pri);border-top-color:transparent;border-radius:50%;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}';
    document.head.appendChild(__spinnerStyle);
    function showSpinner(){let s=document.getElementById('routeSpinner');if(!s){s=document.createElement('div');s.id='routeSpinner';s.className='route-spinner';s.innerHTML='<div class="spin"></div>';document.body.appendChild(s)}s.classList.add('show')}
    function hideSpinner(){const s=document.getElementById('routeSpinner');if(s)s.classList.remove('show')}
    
Theme.init();
if('serviceWorker' in navigator&&window.isSecureContext){
  addEventListener('load',()=>{navigator.serviceWorker.register((window.PANEL&&window.PANEL!=='root')?'../sw.js':ROOT+'sw.js',{scope:(window.PANEL&&window.PANEL!=='root')?'./':ROOT,updateViaCache:'none'}).then(r=>r.update()).catch(()=>{})});
}

/* J45 maintenance gate — di core.js agar pasti termuat di semua panel (a/o/g/s). */
(function(){
'use strict';
if(window.__jeMaintCore)return;window.__jeMaintCore=1;
function sess(){return (window.Sess&&Sess.get)?Sess.get():null}
function ensure(){
if(window.__maintCfg)return Promise.resolve(window.__maintCfg);
return appSettings().then(function(st){var until=+st.maintenanceUntil||0;var c={on:!!st.maintenance&&!(until&&Date.now()>=until),roles:Array.isArray(st.maintenanceRoles)?st.maintenanceRoles:['operator','guru','siswa'],until:until,note:String(st.maintenanceNote||'')};window.__maintCfg=c;return c}).catch(function(){return {on:false,roles:[],until:0,note:''}});
}
function active(c){if(!c||!c.on)return false;if(c.until&&Date.now()>=c.until)return false;return true}
var iv=null;
function fmtLeft(ms){var t=Math.max(0,Math.floor(ms/1000));var h=Math.floor(t/3600),m=Math.floor((t%3600)/60),x=t%60;return (h?h+'j ':'')+(m?m+'m ':'')+x+'s'}
function hide(){var o=document.getElementById('maintOv');if(o&&o.parentNode)o.parentNode.removeChild(o);if(iv){clearInterval(iv);iv=null}}
function tick(){var el=document.getElementById('maintCount');if(!el)return;ensure().then(function(c){if(!active(c)){hide();try{window.__maintenance=false}catch(e){}if(typeof toast==='function')toast('Maintenance berakhir');return}el.textContent=c.until?fmtLeft(c.until-Date.now()):'∞'})}
function show(c){
if(document.getElementById('maintOv')){tick();return}
var o=document.createElement('div');o.id='maintOv';o.className='maint-overlay';
o.innerHTML='<div class="maint-card">'+I('cog',40)+'<h2 style="margin:10px 0 4px">Mode Maintenance</h2><p class="mut">Sistem sedang dalam perawatan. Akses panel dibatasi sementara.</p><div class="maint-note">'+I('info',16)+' '+esc(c.note||'Perbaikan sistem sedang berlangsung.')+'</div><div class="maint-count" id="maintCount">'+(c.until?'--':'∞')+'</div><div class="mut" style="font-size:12px">'+(c.until?'perkiraan selesai':'sampai dimatikan admin')+'</div><p class="mut" style="margin-top:12px;font-size:12px">Hubungi administrator bila membutuhkan akses mendesak.</p></div>';
document.body.appendChild(o);
tick();
if(!iv)iv=setInterval(tick,1000);
}
function badge(c){
var old=document.getElementById('maintAdmin');if(old&&old.parentNode)old.parentNode.removeChild(old);
var s=sess();if(!s||s.role!=='admin')return;if(!c.on)return;
var b=document.createElement('div');b.id='maintAdmin';b.className='maint-admin';b.innerHTML=I('alert',14)+' Maintenance aktif — atur di Pengaturan';
b.onclick=function(){location.hash='#/set'};
document.body.appendChild(b);
}
function evalNow(){
ensure().then(function(c){
var s=sess();
if(!s){hide();badge(c);return}
if(s.role==='admin'){hide();badge(c);return}
if(active(c)&&(c.roles||[]).indexOf(s.role)>=0)show(c);else hide();
badge(c);
});
}
function refresh(){try{if(typeof clearSetCache==='function')clearSetCache();if(window.Policy&&Policy.load)return Policy.load().then(function(){evalNow()})}catch(e){}evalNow();return Promise.resolve()}
function hook(){
if(typeof Router==='undefined'||!Router||typeof Router.run!=='function'||Router.run.__mc)return;
var _r=Router.run.bind(Router);
var w=function(){return Promise.resolve(_r.apply(Router,arguments)).then(function(){evalNow()})};
w.__mc=1;Router.run=w;
}
hook();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){hook();refresh()});
else{hook();refresh()}
setTimeout(function(){hook();evalNow()},0);
setTimeout(function(){hook();evalNow()},500);
setInterval(refresh,60000);
addEventListener('focus',function(){refresh()});
addEventListener('online',function(){refresh()});
window.__maintEval=evalNow;
})();
