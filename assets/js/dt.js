/* JagatExam DevTools v27 — 43 tool. Aktif bila ?devtools / ?dt. ES5, SVG inline. */
(function(){
'use strict';
var qp;try{qp=new URLSearchParams(location.search)}catch(e){return}
if(!qp.has('devtools')&&!qp.has('dt'))return;
//==FIXG== shim: const global JagatExam bukan properti window.
// new Function berjalan di scope global sehingga const terlihat.
// Hanya menyalin bila window[n] belum ada; tidak menimpa native.
(function(){
var NAMES=['db','firebase','FIREBASE_CFG','Sess','UI','Router','Theme','Quota','Sync','Snap','Exam','Soal','BB','QR','SoalTools','Prefs','Policy','JENIS','JENIS_ORDER','APP_V','APP_U','TAHAP','ROOT','PANEL','I','esc','toast','confirmBox','copyText','download','tgl','clock','hashPin','randHex','validId','validPinLen','appSettings','clearSetCache','mapelList','loginView','profilView','dashFondasi','logout','hasilView','lihatHasil','analisisView','backupView','bankView','BankPicker','paketListView','Editor','ManualMode','ParseMode','LiveMode','usersView','mapelView','ujiView','statusPaket','jenisInfo','sisaStr','commitChunks','exportPaket','importPaketFile'];
var copied=0;
for(var i=0;i<NAMES.length;i++){
var n=NAMES[i];
if(typeof window[n]!=='undefined')continue;
try{
var val=(new Function('try{return typeof '+n+'!=="undefined"?'+n+':undefined}catch(e){return undefined}'))();
if(typeof val!=='undefined'){window[n]=val;copied++}
}catch(e){}
}
try{window.__dtShim=copied}catch(e){}
})();

var HK={bg:'#050805',bg2:'#0a0f0a',bg3:'#001a00',line:'#00ff4133',line2:'#00ff4155',fg:'#00ff41',fgDim:'#00b32d',fgSoft:'#00ff4122',accent:'#39ff14',bad:'#ff3b3b',warn:'#ffb000'};
var SVG={
terminal:'<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
minimize:'<line x1="5" y1="12" x2="19" y2="12"/>',
maximize:'<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
close:'<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
up:'<polyline points="18 15 12 9 6 15"/>',
bug:'<rect x="8" y="6" width="8" height="14" rx="4"/><path d="M19 12h2M3 12h2M19 7l1.5-1.5M3.5 5.5 5 7M19 17l1.5 1.5M3.5 18.5 5 17M12 6V3"/>',
play:'<circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/>',
db:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.7-4 3-9 3s-9-1.3-9-3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/>',
code:'<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
cloud:'<path d="M18 10h-1.3A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
check:'<polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
radio:'<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19a10 10 0 0 1 0-14"/>',
link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
history:'<path d="M3 3v5h5"/><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"/><path d="M12 7v5l4 2"/>',
activity:'<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
globe:'<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
folder:'<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
drive:'<line x1="22" y1="12" x2="2" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
cookie:'<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="10" r="1"/><circle cx="11" cy="15" r="1"/>',
wifi:'<path d="M5 12.55a11 11 0 0 1 14 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
server:'<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>',
tree:'<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4M5 16v-2h14v2"/>',
eye:'<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
zap:'<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
clock:'<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
cpu:'<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
battery:'<rect x="1" y="6" width="18" height="12" rx="2"/><line x1="23" y1="10" x2="23" y2="14"/>',
pin:'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
monitor:'<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
drop:'<path d="M12 2.7 6.3 8.4a8 8 0 1 0 11.4 0z"/>',
a11y:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="8" r="1.6"/><path d="M12 10v6M9 12.5h6"/>',
refresh:'<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
hash:'<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>',
aster:'<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="8" x2="19" y2="16"/><line x1="19" y1="8" x2="5" y2="16"/>',
braces:'<path d="M8 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1M16 3h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1"/>',
clip:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
output:'<polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
steth:'<path d="M5 2v6a5 5 0 0 0 10 0V2"/><path d="M10 13v2a6 6 0 0 0 12 0v-1"/><circle cx="20" cy="10" r="2"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
broom:'<path d="M19 5l-7 7"/><path d="M13 11l-8 8 3 3 8-8z"/><path d="M15 3l6 6"/>',
info:'<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'
};
function ic(n,s){s=s||16;var d=SVG[n]||'<circle cx="12" cy="12" r="9"/>';return '<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;flex:0 0 auto">'+d+'</svg>'}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var R=window.APP_ROOT||'./';
var F_HTML=['index.html','a/index.html','g/index.html','s/index.html','seed.html'];
var F_CSS=['assets/css/app.css','assets/css/soal.css','assets/css/editor.css','assets/css/exam.css'];
var F_JS=['assets/js/version.js','assets/js/icons.js','assets/js/core.js','assets/js/quota.js','assets/js/sync.js','assets/js/u1.js','assets/js/modal.js','assets/js/bbcode.js','assets/js/soal.js','assets/js/qrender.js','assets/js/soal-tools.js','assets/js/snap.js','assets/js/prefs.js','assets/js/policy.js','assets/js/exam.js','assets/js/hasil.js','assets/js/analisis.js','assets/js/backup.js','assets/js/bank.js','assets/js/dt.js','a/js/admin.js','a/js/users.js','a/js/mapel.js','a/js/uji.js','g/js/paket.js','g/js/editor.js','g/js/manual.js','g/js/parse.js','g/js/live.js','g/js/guru.js','s/js/siswa.js'];
var F_OTH=['sw.js','icon.svg','version.json'];
var ALL=F_HTML.concat(F_CSS,F_JS,F_OTH);
var CHECKS=[['firebase','object','global'],['db','object','global'],['Sess','object','global'],['Router','object','global'],['UI','object','global'],['Theme','object','global'],['Quota','object','global'],['Sync','object','global'],['Snap','object','global'],['Policy','object','global'],['Prefs','object','global'],['Exam','object','global'],['Soal','object','global'],['BB','object','global'],['QR','object','global'],['SoalTools','object','global'],['JENIS','object','global'],['JENIS_ORDER','object','global'],['I','function','global'],['esc','function','global'],['toast','function','global'],['confirmBox','function','global'],['copyText','function','global'],['download','function','global'],['tgl','function','global'],['clock','function','global'],['hashPin','function','global'],['randHex','function','global'],['validId','function','global'],['validPinLen','function','global'],['appSettings','function','global'],['mapelList','function','global'],['loginView','function','global'],['profilView','function','global'],['dashFondasi','function','global'],['logout','function','global'],['jenisInfo','function','global'],['statusPaket','function','global'],['sisaStr','function','global'],['hasilView','function','global'],['lihatHasil','function','global'],['analisisView','function','global'],['backupView','function','global'],['exportPaket','function','global'],['importPaketFile','function','global'],['commitChunks','function','global'],['bankView','function','U4'],['BankPicker','object','U4'],['paketListView','function','g/a'],['Editor','object','g/a'],['ManualMode','object','g/a'],['ParseMode','object','g/a'],['LiveMode','object','g/a'],['usersView','function','admin'],['mapelView','function','admin'],['ujiView','function','admin'],['DT','object','devtools']];
var INTEG=[['assets/js/version.js','APP_V','Versi & JENIS'],['assets/js/icons.js','I','Ikon SVG'],['assets/js/core.js','Router','Auth/router/UI'],['assets/js/quota.js','Quota','Cache & stats'],['assets/js/sync.js','Sync','Antrean hasil'],['assets/js/u1.js',null,'Patch U1'],['assets/js/modal.js','confirmBox','Modal'],['assets/js/bbcode.js','BB','Parser BBCode'],['assets/js/soal.js','Soal','Parser soal'],['assets/js/qrender.js','QR','Renderer soal'],['assets/js/soal-tools.js','SoalTools','Helper soal'],['assets/js/snap.js','Snap','Snapshot versi'],['assets/js/prefs.js','Prefs','Preferensi+SFX'],['assets/js/policy.js','Policy','Whitelist media'],['assets/js/exam.js','Exam','Mesin ujian'],['assets/js/hasil.js','hasilView','Hasil'],['assets/js/analisis.js','analisisView','Analisis butir'],['assets/js/backup.js','backupView','Backup'],['assets/js/bank.js','bankView','Bank soal'],['assets/js/dt.js','DT','DevTools'],['a/js/admin.js',null,'Panel admin'],['a/js/users.js','usersView','Kelola akun'],['a/js/mapel.js','mapelView','Mapel'],['a/js/uji.js','ujiView','Uji parser'],['g/js/paket.js','paketListView','Daftar paket'],['g/js/editor.js','Editor','Editor paket'],['g/js/manual.js','ManualMode','Input manual'],['g/js/parse.js','ParseMode','Input parse'],['g/js/live.js','LiveMode','Live editor'],['g/js/guru.js',null,'Panel guru'],['s/js/siswa.js',null,'Panel siswa']];
var TOOLS=[['eruda','bug','Eruda'],['inject','play','Inject'],['logs','terminal','Console'],['fsman','db','FS Manager'],['syntax','code','Syntax'],['jscheck','check','Cek JS'],['fbcheck','cloud','Firebase'],['state','user','State'],['fsquery','search','Query FS'],['filecheck','radio','Cek File'],['devlive','activity','DevLive'],['integration','link','Integrasi'],['history','history','Riwayat'],['reqlog','zap','Req Log'],['globals','globe','Globals'],['lsinspect','folder','Storage'],['quota','drive','Quota'],['cookies','cookie','Cookies'],['network','wifi','Network'],['httphead','server','Headers'],['dom','tree','DOM'],['domwatch','eye','DOM Watch'],['performance','cpu','Perf/Mem'],['fps','clock','FPS'],['sysinfo','monitor','SysInfo'],['battery','battery','Battery'],['geo','pin','Geo'],['screen','monitor','Screen'],['color','drop','Color'],['a11y','a11y','A11y'],['base64','refresh','Base64'],['uuid','hash','UUID'],['timestamp','clock','Timestamp'],['regex','aster','Regex'],['jsonfmt','braces','JSON'],['clipboard','clip','Clipboard'],['pinhash','lock','Hash PIN'],['swcache','server','SW/Cache'],['dbcount','db','DB Count'],['diagnosa','steth','Diagnosa'],['clearcache','broom','Cache'],['clearls','trash','Data'],['reload','refresh','Reload']];
var DT={
open:false,fullscreen:false,minimized:false,logs:[],reqs:[],syntaxRows:null,devData:[],
_cap:false,_reqWrapped:false,_last:false,_domWatch:null,pos:{x:null,y:null},clockIv:null,
fsCol:'users',fsLim:10,
init:function(){this.injectCSS();this.captureLogs();this.loadPos();this.buildFab();this.buildPanel();this.startClock();
 try{if(localStorage.getItem('je_dt_eruda')==='1')this.loadEruda(true)}catch(e){}
 var s=this;setTimeout(function(){s.autoSyntax();s.autoScan(true)},900)},
injectCSS:function(){if(document.getElementById('jdt-css'))return;var st=document.createElement('style');st.id='jdt-css';st.textContent=[
'#jdt-panel{background:'+HK.bg+' !important;border:1px solid '+HK.line2+' !important;font-family:"Courier New",ui-monospace,monospace !important;box-shadow:0 0 24px '+HK.line+' !important}',
'#jdt-header{background:linear-gradient(135deg,'+HK.bg3+',#003000) !important;border-bottom:1px solid '+HK.line2+' !important;color:'+HK.fg+' !important}',
'#jdt-toolbar{background:'+HK.bg2+' !important;border-bottom:1px solid '+HK.line+' !important}',
'#jdt-toolbar button{background:#0a140a !important;border:1px solid '+HK.line+' !important;color:'+HK.fg+' !important}',
'#jdt-toolbar button:hover{background:'+HK.fgSoft+' !important;border-color:'+HK.fg+' !important}',
'#jdt-result{background:'+HK.bg+' !important;color:'+HK.fg+' !important}',
'#jdt-result pre{background:#000 !important;color:'+HK.fg+' !important;border:1px solid '+HK.line+' !important}',
'#jdt-result table{width:100%;border-collapse:collapse;font-size:9px}',
'#jdt-result th{background:'+HK.bg3+' !important;color:'+HK.fg+' !important;border-bottom:1px solid '+HK.line2+' !important;text-align:left;padding:3px}',
'#jdt-result td{color:'+HK.fgDim+' !important;border-bottom:1px solid '+HK.line+' !important;padding:3px}',
'#jdt-result td b{color:'+HK.fg+' !important}',
'#jdt-result input,#jdt-result select,#jdt-result textarea{background:#000 !important;color:'+HK.fg+' !important;border:1px solid '+HK.line2+' !important;font-family:monospace}',
'#jdt-copy{background:'+HK.bg3+' !important;color:'+HK.fg+' !important;border:1px solid '+HK.line2+' !important}',
'#jdt-fab{background:linear-gradient(135deg,#003300,#001a00) !important;border:1px solid '+HK.fg+' !important;box-shadow:0 0 14px '+HK.line2+' !important;color:'+HK.fg+' !important}',
'#jdt-result::-webkit-scrollbar,#jdt-toolbar::-webkit-scrollbar{width:6px;height:6px}',
'#jdt-result::-webkit-scrollbar-thumb,#jdt-toolbar::-webkit-scrollbar-thumb{background:'+HK.fgDim+';border-radius:3px}'
].join('\n');document.head.appendChild(st)},
loadPos:function(){try{var p=JSON.parse(localStorage.getItem('je_dt_pos'));if(p)this.pos=p}catch(e){}if(this.pos.x==null)this.pos={x:Math.max(4,innerWidth-56),y:Math.max(4,Math.floor(innerHeight/2)-24)}},
savePos:function(){try{localStorage.setItem('je_dt_pos',JSON.stringify(this.pos))}catch(e){}},
startClock:function(){if(this.clockIv)clearInterval(this.clockIv);var u=function(){var el=document.getElementById('devlive-clock');if(el){var n=new Date(),p=function(x){return String(x).padStart(2,'0')};el.textContent=p(n.getHours())+':'+p(n.getMinutes())+':'+p(n.getSeconds())}};u();this.clockIv=setInterval(u,1000)},
mp:function(t,d){return window.prompt(t,(d===undefined||d===null)?'':String(d))},
loadEruda:function(auto){var s=this,el=document.createElement('script');el.src='https://cdn.jsdelivr.net/npm/eruda';el.onload=function(){try{eruda.init();if(!auto)eruda.show();try{localStorage.setItem('je_dt_eruda','1')}catch(e){}s.logs.push({t:Date.now(),type:'info',msg:'Eruda '+(auto?'auto-load':'aktif')})}catch(e){if(!auto)s.show('Eruda init error: '+e.message)}};el.onerror=function(){if(!auto)s.show('CDN Eruda gagal')};document.head.appendChild(el)},
buildFab:function(){var f=document.createElement('div');f.id='jdt-fab';f.innerHTML=ic('terminal',22);
f.style.cssText='position:fixed;width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;z-index:2147483640;cursor:grab;user-select:none;touch-action:none;';
f.style.left=this.pos.x+'px';f.style.top=this.pos.y+'px';
var b=document.createElement('span');b.id='jdt-badge';b.style.cssText='position:absolute;top:-4px;right:-4px;background:'+HK.accent+';color:#000;border-radius:10px;font-size:9px;padding:1px 5px;font-weight:800;border:1.5px solid '+HK.bg+';pointer-events:none;';b.textContent='..';f.appendChild(b);
var s=this,dr=false,mv=false,sx=0,sy=0,ox=0,oy=0;
function dn(e){dr=true;mv=false;var t=e.touches?e.touches[0]:e;sx=t.clientX;sy=t.clientY;ox=f.offsetLeft;oy=f.offsetTop}
function mo(e){if(!dr)return;e.preventDefault();var t=e.touches?e.touches[0]:e,dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>4||Math.abs(dy)>4)mv=true;f.style.left=Math.max(0,Math.min(ox+dx,innerWidth-48))+'px';f.style.top=Math.max(0,Math.min(oy+dy,innerHeight-48))+'px'}
function up(){if(!dr)return;dr=false;s.pos={x:f.offsetLeft,y:f.offsetTop};s.savePos();if(!mv)s.toggle()}
f.addEventListener('mousedown',dn);f.addEventListener('touchstart',dn,{passive:false});
document.addEventListener('mousemove',mo);document.addEventListener('touchmove',mo,{passive:false});
document.addEventListener('mouseup',up);document.addEventListener('touchend',up);
document.body.appendChild(f)},
buildPanel:function(){var p=document.createElement('div');p.id='jdt-panel';
p.style.cssText='position:fixed;right:8px;bottom:72px;left:auto;width:min(360px,calc(100vw - 16px));max-height:52vh;z-index:2147483641;display:none;flex-direction:column;overflow:hidden;border-radius:12px;';
var hb=function(id,i,t){return '<span id="'+id+'" title="'+t+'" style="cursor:pointer;padding:4px;border-radius:4px;background:'+HK.fgSoft+';border:1px solid '+HK.line+';display:flex;align-items:center;color:'+HK.fg+'">'+ic(i,16)+'</span>'};
var h='<div id="jdt-header" style="padding:8px 10px;display:flex;justify-content:space-between;align-items:center;cursor:move;user-select:none"><span style="font-size:12px;font-weight:800;display:flex;align-items:center;gap:5px">'+ic('terminal',16)+' JagatExam DT <small style="opacity:.7">v27 • '+TOOLS.length+' tool</small></span><div style="display:flex;gap:5px">'+hb('jdt-min','minimize','Min')+hb('jdt-fs','maximize','Full')+hb('jdt-x','close','Close')+'</div></div>';
h+='<div id="jdt-toolbar" style="overflow-x:auto;white-space:nowrap;padding:6px 8px;-webkit-overflow-scrolling:touch"><div style="display:inline-flex;gap:5px">';
for(var i=0;i<TOOLS.length;i++){var t=TOOLS[i];h+='<button data-tool="'+t[0]+'" title="'+t[2]+'" style="flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 8px;border-radius:7px;cursor:pointer;min-width:48px">'+ic(t[1],18)+'<span style="font-size:8px;font-weight:700;white-space:nowrap">'+t[2]+'</span></button>'}
h+='</div></div><div id="jdt-result" style="flex:1;overflow-y:auto;padding:8px;display:none"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px"><span style="font-size:9px;font-weight:800;color:'+HK.fgDim+'">'+ic('output',11)+' HASIL</span><button id="jdt-copy" style="padding:3px 8px;border-radius:5px;font-size:8px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:3px">'+ic('copy',10)+' Salin</button></div><pre id="jdt-rt" style="font-size:9px;white-space:pre-wrap;margin:0;line-height:1.4;user-select:text;padding:6px;border-radius:5px"></pre></div>';
p.innerHTML=h;document.body.appendChild(p);
var s=this;
document.getElementById('jdt-x').addEventListener('click',function(e){e.stopPropagation();s.toggle()});
document.getElementById('jdt-fs').addEventListener('click',function(e){e.stopPropagation();s.toggleFS()});
document.getElementById('jdt-min').addEventListener('click',function(e){e.stopPropagation();s.toggleMin()});
document.getElementById('jdt-copy').addEventListener('click',function(){s.copy()});
this.initDrag();
var bs=p.querySelectorAll('[data-tool]');for(var j=0;j<bs.length;j++){(function(b){b.addEventListener('click',function(){s.run(b.getAttribute('data-tool'))})})(bs[j])}},
initDrag:function(){var hd=document.getElementById('jdt-header'),p=document.getElementById('jdt-panel');if(!hd||!p)return;var dg=false,sx=0,sy=0,ox=0,oy=0;
function dn(e){var t=e.target;if(t&&t.closest&&t.closest('#jdt-x,#jdt-fs,#jdt-min'))return;dg=true;var c=e.touches?e.touches[0]:e;sx=c.clientX;sy=c.clientY;var r=p.getBoundingClientRect();ox=r.left;oy=r.top;p.style.right='auto';e.preventDefault()}
function mo(e){if(!dg)return;var c=e.touches?e.touches[0]:e;p.style.left=Math.max(0,Math.min(ox+c.clientX-sx,innerWidth-60))+'px';p.style.top=Math.max(0,Math.min(oy+c.clientY-sy,innerHeight-60))+'px'}
function up(){dg=false}
hd.addEventListener('mousedown',dn);hd.addEventListener('touchstart',dn,{passive:false});
document.addEventListener('mousemove',mo);document.addEventListener('touchmove',mo,{passive:false});
document.addEventListener('mouseup',up);document.addEventListener('touchend',up)},
toggle:function(){this.open=!this.open;document.getElementById('jdt-panel').style.display=this.open?'flex':'none'},
toggleFS:function(){if(this.minimized)this.toggleMin();this.fullscreen=!this.fullscreen;var p=document.getElementById('jdt-panel'),b=document.getElementById('jdt-fs');
if(this.fullscreen){p.style.cssText='position:fixed;left:0;right:0;top:0;bottom:0;width:100%;height:100%;max-height:none;z-index:2147483647;display:flex;flex-direction:column;overflow:hidden;border-radius:0';b.innerHTML=ic('close',16)}
else{p.style.cssText='position:fixed;right:8px;bottom:72px;left:auto;width:min(360px,calc(100vw - 16px));max-height:52vh;z-index:2147483641;display:flex;flex-direction:column;overflow:hidden;border-radius:12px';b.innerHTML=ic('maximize',16)}},
toggleMin:function(){this.minimized=!this.minimized;var p=document.getElementById('jdt-panel'),tb=document.getElementById('jdt-toolbar'),rs=document.getElementById('jdt-result'),b=document.getElementById('jdt-min');
if(this.minimized){if(this.fullscreen)this.toggleFS();if(tb)tb.style.display='none';if(rs)rs.style.display='none';p.style.maxHeight='none';p.style.height='auto';b.innerHTML=ic('up',16)}
else{if(tb)tb.style.display='';if(rs&&this._last)rs.style.display='block';p.style.height='';p.style.maxHeight='52vh';b.innerHTML=ic('minimize',16)}},
show:function(t){var r=document.getElementById('jdt-result'),x=document.getElementById('jdt-rt');if(r&&x){x.textContent=t;r.style.display='block';this._last=true}},
showHTML:function(h){var r=document.getElementById('jdt-result'),x=document.getElementById('jdt-rt');if(r&&x){x.innerHTML=h;r.style.display='block';this._last=true}},
copy:function(){var t=document.getElementById('jdt-rt');if(!t)return;var x=t.innerText;if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(x)}else{var ta=document.createElement('textarea');ta.value=x;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove()}},
badge:function(){var b=document.getElementById('jdt-badge');if(!b)return;var n=0;if(this.syntaxRows){for(var i=0;i<this.syntaxRows.length;i++)if(!this.syntaxRows[i].ok)n++}b.textContent=n?(n+'E'):'OK';b.style.background=n?HK.bad:HK.accent;b.style.color=n?'#fff':'#000'},
captureLogs:function(){if(this._cap)return;this._cap=true;var s=this;['log','info','warn','error'].forEach(function(k){var o=console[k].bind(console);console[k]=function(){var a=[];for(var i=0;i<arguments.length;i++){var x=arguments[i];try{a.push(typeof x==='object'?JSON.stringify(x):String(x))}catch(e){a.push(String(x))}}s.logs.push({t:Date.now(),type:k,msg:a.join(' ')});if(s.logs.length>300)s.logs.shift();o.apply(console,arguments)}});
window.addEventListener('error',function(e){s.logs.push({t:Date.now(),type:'error',msg:'ERR: '+e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno});s.badge()});
window.addEventListener('unhandledrejection',function(e){s.logs.push({t:Date.now(),type:'error',msg:'REJECT: '+((e.reason&&e.reason.message)||e.reason)})})},
run:function(id){var s=this,m={eruda:function(){s.tEruda()},inject:function(){s.tInject()},logs:function(){s.tLogs()},fsman:function(){s.tFsMan()},syntax:function(){s.showHTML('<div style="font-size:10px">Memeriksa '+F_JS.length+' file JS...</div>');s.runSyntax(false)},jscheck:function(){s.tJs()},fbcheck:function(){s.tFb()},state:function(){s.tState()},fsquery:function(){s.tQuery()},filecheck:function(){s.tFileCheck()},devlive:function(){s.tDevlive()},integration:function(){s.tIntegration()},history:function(){s.tHistory()},reqlog:function(){s.tReqLog()},globals:function(){s.tGlobals()},lsinspect:function(){s.tLs()},quota:function(){s.tQuota()},cookies:function(){s.tCookies()},network:function(){s.tNetwork()},httphead:function(){s.tHttpHead()},dom:function(){s.tDOM()},domwatch:function(){s.tDomWatch()},performance:function(){s.tPerf()},fps:function(){s.tFps()},sysinfo:function(){s.tSysInfo()},battery:function(){s.tBattery()},geo:function(){s.tGeo()},screen:function(){s.tScreen()},color:function(){s.tColor()},a11y:function(){s.tA11y()},base64:function(){s.tBase64()},uuid:function(){s.tUuid()},timestamp:function(){s.tTimestamp()},regex:function(){s.tRegex()},jsonfmt:function(){s.tJson()},clipboard:function(){s.tClipboard()},pinhash:function(){s.tPin()},swcache:function(){s.tSW()},dbcount:function(){s.tDbCount()},diagnosa:function(){s.tDiag()},clearcache:function(){s.tCache()},clearls:function(){s.tClearLs()},reload:function(){location.reload(true)}};if(m[id])m[id]()},
autoSyntax:function(){var s=this;this.runSyntax(true).then(function(r){s.syntaxRows=r;s.badge()})},
runSyntax:function(silent){var s=this,rows=[],i=0;
function next(){if(i>=F_JS.length){if(!silent)s.renderSyntax(rows);return}var f=F_JS[i++];
fetch(R+f+'?_t='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok){rows.push({f:f,ok:false,msg:'HTTP '+r.status});next();return}return r.text().then(function(t){try{new Function(t);rows.push({f:f,ok:true,msg:''})}catch(e){rows.push({f:f,ok:false,msg:e.message})}})}).catch(function(e){rows.push({f:f,ok:false,msg:e.message})}).then(next)}
next();return new Promise(function(res){setTimeout(function(){s.syntaxRows=rows;s.badge();res(rows)},F_JS.length*110+500)})},
renderSyntax:function(rows){var h='<div style="font-size:10px;font-weight:800;margin-bottom:5px">'+ic('code',12)+' SYNTAX CHECK ('+rows.length+')</div><table><thead><tr><th>File</th><th>St</th><th>Pesan</th></tr></thead><tbody>';
for(var i=0;i<rows.length;i++){var r=rows[i];h+='<tr><td style="color:'+(r.ok?HK.fgDim:HK.bad)+'">'+esc(r.f)+'</td><td style="color:'+(r.ok?HK.accent:HK.bad)+';font-weight:800">'+(r.ok?'OK':'ERR')+'</td><td style="color:'+(r.ok?HK.fgDim:HK.bad)+'">'+esc(r.msg||'-')+'</td></tr>'}
var e=0;for(var j=0;j<rows.length;j++)if(!rows[j].ok)e++;
h+='</tbody></table><div style="margin-top:6px;padding:5px;border:1px solid '+(e?HK.bad:HK.line)+';border-radius:5px;font-size:9px;font-weight:700;color:'+(e?HK.bad:HK.accent)+'">'+(e?e+' file RUSAK':'Semua file JS valid')+'</div>';this.showHTML(h)},
tEruda:function(){var on=false;try{on=localStorage.getItem('je_dt_eruda')==='1'}catch(e){}
if(window.eruda){if(on){if(confirm('Eruda AKTIF & persist. Matikan & reload?')){try{localStorage.removeItem('je_dt_eruda')}catch(e){}location.reload()}else{eruda.show();this.show('Eruda ditampilkan.')}}else{eruda.show();this.show('Eruda ditampilkan.')}return}
this.show('Memuat Eruda...');this.loadEruda(false)},
tInject:function(){var s=this,hist=[];try{hist=JSON.parse(localStorage.getItem('je_dt_inject_hist')||'[]')}catch(e){}
var h='<div style="font-size:10px;font-weight:800;margin-bottom:5px">'+ic('play',12)+' INJECT (REPL async)</div><textarea id="ji-c" rows="5" style="width:100%;font-size:9px;padding:5px;border-radius:5px" placeholder="return Sess.get()&#10;await db.collection(\'bank\').limit(2).get()">'+(hist[0]?esc(hist[0]):'')+'</textarea><div style="display:flex;gap:5px;margin-top:5px;flex-wrap:wrap"><button id="ji-r" style="background:'+HK.bg3+';color:'+HK.fg+';border:1px solid '+HK.line2+';padding:5px 10px;border-radius:5px;font-size:9px;font-weight:700;cursor:pointer">RUN</button><button id="ji-s" style="background:'+HK.bg2+';color:'+HK.fgDim+';border:1px solid '+HK.line+';padding:5px 10px;border-radius:5px;font-size:9px;cursor:pointer">Simpan</button><button id="ji-x" style="background:'+HK.bg2+';color:'+HK.fgDim+';border:1px solid '+HK.line+';padding:5px 10px;border-radius:5px;font-size:9px;cursor:pointer">Bersihkan</button></div><pre id="ji-o" style="margin-top:5px;padding:5px;background:#000;border:1px solid '+HK.line+';border-radius:5px;font-size:9px;white-space:pre-wrap;min-height:20px">(output)</pre>';
if(hist.length){h+='<div style="margin-top:5px;font-size:9px;color:'+HK.fgDim+';font-weight:700">RIWAYAT:</div>';for(var i=0;i<Math.min(hist.length,6);i++)h+='<button class="ji-h" data-i="'+i+'" style="display:block;width:100%;text-align:left;margin-top:3px;background:'+HK.bg2+';color:'+HK.fgDim+';border:1px solid '+HK.line+';padding:4px 6px;border-radius:4px;font-size:8px;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(hist[i])+'</button>'}
this.showHTML(h);
var ta=document.getElementById('ji-c'),out=document.getElementById('ji-o');
function fmt(v){if(v===undefined)return 'undefined';if(v===null)return 'null';if(typeof v==='object'){try{return JSON.stringify(v,null,1)}catch(e){return String(v)}}return String(v)}
function save(){try{var h2=JSON.parse(localStorage.getItem('je_dt_inject_hist')||'[]');var nf=[ta.value];for(var k=0;k<h2.length&&nf.length<10;k++)if(h2[k]!==ta.value)nf.push(h2[k]);localStorage.setItem('je_dt_inject_hist',JSON.stringify(nf))}catch(e){}}
document.getElementById('ji-r').addEventListener('click',function(){var code=ta.value;out.textContent='running...';var pr;try{var fn=/\bawait\b/.test(code)?new Function('return (async function(){'+code+'})()'):new Function('return (function(){'+code+'})()');pr=fn()}catch(e){out.textContent='SYNTAX: '+e.message;return}Promise.resolve(pr).then(function(v){out.textContent='=> '+fmt(v);s.logs.push({t:Date.now(),type:'info',msg:'INJECT OK'})}).catch(function(e){out.textContent='ERROR: '+((e&&e.message)||e)});save()});
document.getElementById('ji-s').addEventListener('click',save);
document.getElementById('ji-x').addEventListener('click',function(){ta.value='';out.textContent='(output)'});
var hb=document.querySelectorAll('.ji-h');for(var j=0;j<hb.length;j++){(function(b){b.addEventListener('click',function(){var i=+b.getAttribute('data-i');if(hist[i]!==undefined)ta.value=hist[i]})})(hb[j])}},
tLogs:function(){if(!this.logs.length){this.show('(belum ada log)');return}var o='CONSOLE ('+this.logs.length+')\n'+'='.repeat(34)+'\n';for(var i=Math.max(0,this.logs.length-60);i<this.logs.length;i++){var l=this.logs[i];o+='['+new Date(l.t).toLocaleTimeString('id-ID')+'] '+l.type.toUpperCase()+': '+l.msg+'\n'}this.show(o)},
tFsMan:function(){var s=this;var c=this.mp('Collection:\nusers / mapel / paket / hasil / bank / snaps / sesi / stats / settings\nSubkoleksi: paket/{id}/soal',this.fsCol);if(!c)return;var l=this.mp('Limit dokumen:','10');this.fsCol=c;this.fsLim=parseInt(l)||10;this.fsLoad()},
fsLoad:function(){var s=this;if(typeof window.db==='undefined'){this.show('db tidak ditemukan');return}this.show('Memuat '+this.fsCol+'...');window.db.collection(this.fsCol).limit(this.fsLim).get().then(function(sn){s.fsRender(sn)}).catch(function(e){s.show('Error: '+e.message)})},
fsRender:function(sn){var s=this,col=this.fsCol;
var h='<div style="font-size:10px;font-weight:800;margin-bottom:5px">'+ic('db',12)+' FS: '+esc(col)+' ('+sn.size+')</div><div style="display:flex;gap:5px;margin-bottom:5px;flex-wrap:wrap"><button id="fs-r" style="background:'+HK.bg2+';color:'+HK.fg+';border:1px solid '+HK.line+';padding:4px 9px;border-radius:5px;font-size:9px;cursor:pointer">Refresh</button><button id="fs-a" style="background:'+HK.bg3+';color:'+HK.fg+';border:1px solid '+HK.line2+';padding:4px 9px;border-radius:5px;font-size:9px;cursor:pointer">+ Add</button><button id="fs-w" style="background:#2a0000;color:'+HK.bad+';border:1px solid '+HK.bad+';padding:4px 9px;border-radius:5px;font-size:9px;cursor:pointer">Wipe ALL</button></div><table><thead><tr><th>Doc ID</th><th>Preview</th><th>Aksi</th></tr></thead><tbody>';
if(sn.empty)h+='<tr><td colspan="3" style="text-align:center">(kosong)</td></tr>';
sn.forEach(function(d){var data=d.data(),ks=Object.keys(data).slice(0,3),pv=[];for(var i=0;i<ks.length;i++){var val=data[ks[i]];pv.push(ks[i]+'='+(typeof val==='object'?'{..}':String(val)).slice(0,14))}
h+='<tr><td style="word-break:break-all">'+esc(d.id)+'</td><td style="font-size:8px">'+esc(pv.join(', ')||'-')+'</td><td style="white-space:nowrap"><button class="fs-act" data-a="v" data-id="'+esc(d.id)+'" style="background:'+HK.bg2+';color:'+HK.fg+';border:1px solid '+HK.line+';padding:2px 5px;border-radius:4px;font-size:8px;cursor:pointer">View</button> <button class="fs-act" data-a="e" data-id="'+esc(d.id)+'" style="background:'+HK.bg2+';color:'+HK.warn+';border:1px solid '+HK.warn+';padding:2px 5px;border-radius:4px;font-size:8px;cursor:pointer">Edit</button> <button class="fs-act" data-a="d" data-id="'+esc(d.id)+'" style="background:#2a0000;color:'+HK.bad+';border:1px solid '+HK.bad+';padding:2px 5px;border-radius:4px;font-size:8px;cursor:pointer">Del</button></td></tr>'});
h+='</tbody></table>';this.showHTML(h);
document.getElementById('fs-r').addEventListener('click',function(){s.fsLoad()});
document.getElementById('fs-a').addEventListener('click',function(){s.fsAdd()});
document.getElementById('fs-w').addEventListener('click',function(){s.fsWipe()});
var bs=document.querySelectorAll('.fs-act');for(var i=0;i<bs.length;i++){(function(b){b.addEventListener('click',function(){var a=b.getAttribute('data-a'),id=b.getAttribute('data-id');if(a==='v')s.fsView(id);else if(a==='e')s.fsEdit(id);else s.fsDel(id)})})(bs[i])}},
fsView:function(id){var s=this;window.db.collection(this.fsCol).doc(id).get().then(function(d){if(!d.exists){s.show('Doc tidak ada');return}s.show('DOC '+s.fsCol+'/'+id+'\n'+'='.repeat(34)+'\n'+JSON.stringify(d.data(),null,1))}).catch(function(e){s.show('Error: '+e.message)})},
fsEdit:function(id){var s=this,col=this.fsCol;window.db.collection(col).doc(id).get().then(function(d){if(!d.exists){s.show('Doc tidak ada');return}var f=s.mp('Field (dot path, mis kelas):','');if(!f)return;var vs=s.mp('Value baru (JSON untuk angka/bool/objek; teks biasa = string):','');if(vs===null)return;var val;try{val=JSON.parse(vs)}catch(e){val=vs}var up={};up[f]=val;window.db.collection(col).doc(id).update(up).then(function(){s.show('UPDATED '+f+' = '+JSON.stringify(val));s.fsLoad()}).catch(function(e){s.show('Update error: '+e.message)})}).catch(function(e){s.show('Error: '+e.message)})},
fsDel:function(id){var s=this;if(!confirm('HAPUS dokumen?\n'+this.fsCol+'/'+id))return;window.db.collection(this.fsCol).doc(id).delete().then(function(){s.show('DELETED '+id);s.fsLoad()}).catch(function(e){s.show('Delete error: '+e.message)})},
fsAdd:function(){var s=this,j=this.mp('Data dokumen (JSON):','{"nama":"Contoh"}');if(!j)return;var data;try{data=JSON.parse(j)}catch(e){this.show('JSON invalid: '+e.message);return}window.db.collection(this.fsCol).add(data).then(function(ref){s.show('ADDED '+ref.id);s.fsLoad()}).catch(function(e){s.show('Add error: '+e.message)})},
fsWipe:function(){var s=this,col=this.fsCol,c=this.mp('WIPE SEMUA di "'+col+'".\nKetik nama collection untuk konfirmasi:','');if(c!==col){this.show('Wipe dibatalkan');return}this.show('Wiping...');window.db.collection(col).get().then(function(sn){var b=window.db.batch(),n=0;sn.forEach(function(d){b.delete(d.ref);n++});return b.commit().then(function(){return n})}).then(function(n){s.show('WIPED '+n+' dokumen');s.fsLoad()}).catch(function(e){s.show('Wipe error: '+e.message)})},
tJs:function(){var h='<div style="font-size:10px;font-weight:800;margin-bottom:5px">'+ic('check',12)+' CEK JS ('+CHECKS.length+')</div><table><thead><tr><th>Nama</th><th>Scope</th><th>St</th></tr></thead><tbody>',ok=0;
for(var i=0;i<CHECKS.length;i++){var c=CHECKS[i],ex=typeof window[c[0]]!=='undefined',tp=ex?typeof window[c[0]]:'undefined',good=ex&&tp===c[1];if(good)ok++;
h+='<tr><td style="font-weight:600">'+c[0]+'</td><td style="font-size:8px">'+c[2]+'</td><td style="color:'+(good?HK.accent:(ex?HK.warn:'#666'))+';font-weight:800">'+(good?'OK':(ex?'TYPE='+tp:'MISS'))+'</td></tr>'}
h+='</tbody></table><div style="margin-top:5px;font-size:9px;font-weight:700;color:'+(ok===CHECKS.length?HK.accent:HK.warn)+'">'+ok+'/'+CHECKS.length+' loaded (MISS wajar bila beda panel)</div>';this.showHTML(h)},
tFb:function(){var s=this;if(typeof window.db==='undefined'){this.show('db tidak ditemukan');return}this.show('Menguji Firebase...');var o='FIREBASE\n'+'='.repeat(34)+'\n';try{o+='ProjectId: '+(window.firebase.app().options.projectId||'-')+'\n\n'}catch(e){o+='projectId? '+e.message+'\n\n'}
var cols=['users','mapel','paket','hasil','bank','snaps','sesi','stats'],ch=Promise.resolve();
cols.forEach(function(c){ch=ch.then(function(){return window.db.collection(c).limit(1).get().then(function(sn){o+='[OK] '+c+' ('+sn.size+')\n'}).catch(function(e){o+='[XX] '+c+': '+(e.code||e.message)+'\n'})})});
ch.then(function(){return window.db.collection('settings').doc('app').get()}).then(function(d){o+='\nsettings/app: '+(d.exists?'ada':'kosong');s.show(o)}).catch(function(e){o+='\nsettings/app: '+(e.code||e.message);s.show(o)})},
tState:function(){var o='STATE JagatExam\n'+'='.repeat(34)+'\nURL: '+location.href+'\nhash: '+(location.hash||'-')+'\nAPP_V: '+(window.APP_V||'?')+'  APP_U: '+(window.APP_U||'?')+'  TAHAP: '+(window.TAHAP||'?')+'\n';
try{var se=window.Sess&&Sess.get?Sess.get():null;o+='Sess: '+(se?JSON.stringify(se):'(null)')+'\n'}catch(e){o+='Sess ERR '+e.message+'\n'}
try{o+='Prefs: '+JSON.stringify(window.Prefs?Prefs.get():{})+'\n'}catch(e){}
try{o+='Sync queue: '+(window.Sync?Sync.all().length:'?')+'\n'}catch(e){}
try{o+='Quota stats: '+JSON.stringify(window.Quota?Quota.get('stats'):null)+'\n'}catch(e){}
o+='localStorage: '+localStorage.length+' key, sessionStorage: '+sessionStorage.length+'\n';this.show(o)},
tQuery:function(){var s=this,c=this.mp('Collection (boleh paket/{id}/soal):','bank');if(!c)return;var l=parseInt(this.mp('Limit:','3'))||3;this.show('Query '+c+'...');window.db.collection(c).limit(l).get().then(function(sn){var o=c+' ('+sn.size+')\n'+'='.repeat(34)+'\n';if(sn.empty)o+='(kosong)';sn.forEach(function(d){o+='\n['+d.id+']\n'+JSON.stringify(d.data(),null,1)+'\n'});s.show(o)}).catch(function(e){s.show('Error: '+e.message)})},
tLs:function(){var s=this,o='LOCALSTORAGE ('+localStorage.length+')\n'+'='.repeat(34)+'\n';for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i),val=localStorage.getItem(k)||'';o+=k+' = '+(val.length>80?val.slice(0,80)+'...':val)+'\n'}
o+='\nSESSIONSTORAGE ('+sessionStorage.length+')\n'+'='.repeat(34)+'\n';for(var j=0;j<sessionStorage.length;j++){var k2=sessionStorage.key(j),v2=sessionStorage.getItem(k2)||'';o+=k2+' = '+(v2.length>80?v2.slice(0,80)+'...':v2)+'\n'}
this.show(o);var d=this.mp('Hapus key (kosong=batal):','');if(d){localStorage.removeItem(d);sessionStorage.removeItem(d);this.tLs()}},
tPin:function(){if(typeof window.hashPin!=='function'){this.show('hashPin tidak tersedia');return}var salt=this.mp('Salt (hex):',window.randHex?randHex(8):'abcd1234');if(salt===null)return;var pin=this.mp('PIN:','123456');if(!pin)return;try{var h=window.hashPin(salt,pin);this.show('HASH PIN (sinkron)\n'+'='.repeat(34)+'\nsalt: '+salt+'\nPIN : '+pin+'\nhash: '+h)}catch(e){this.show('Error: '+e.message)}},
tCache:function(){var s=this;this.show('Clearing cache + SW...');var done=[];
var p1=(typeof caches!=='undefined')?caches.keys().then(function(ks){var pr=[];for(var i=0;i<ks.length;i++){pr.push(caches.delete(ks[i]))}if(ks.length)done.push('Cache: '+ks.length);return Promise.all(pr)}).catch(function(){}):Promise.resolve();
var p2=(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)?navigator.serviceWorker.getRegistrations().then(function(rs){for(var i=0;i<rs.length;i++)rs[i].unregister();if(rs.length)done.push('SW: '+rs.length)}).catch(function(){}):Promise.resolve();
Promise.all([p1,p2]).then(function(){s.show('Done\n'+(done.join('\n')||'(tidak ada)')+'\n\nlocalStorage/sesi login TIDAK dihapus.')})},
tClearLs:function(){if(!confirm('Hapus SEMUA localStorage & sessionStorage?\nSesi login akan hilang.'))return;var n=localStorage.length;try{localStorage.clear();sessionStorage.clear()}catch(e){}this.show(n+' key dihapus. Reload...');setTimeout(function(){location.reload()},800)},
tIntegration:function(){var loaded=[],ss=document.querySelectorAll('script[src]');for(var k=0;k<ss.length;k++)loaded.push((ss[k].getAttribute('src')||'').split('/').pop().split('?')[0]);
var h='<div style="font-size:10px;font-weight:800;margin-bottom:5px">'+ic('link',12)+' INTEGRASI ('+INTEG.length+')</div><table><thead><tr><th>File</th><th>Global</th><th>St</th></tr></thead><tbody>';
for(var i=0;i<INTEG.length;i++){var s=INTEG[i],fn=s[0].split('/').pop(),isL=loaded.indexOf(fn)!==-1,isG=true;
if(s[1]){var parts=s[1].split('.'),tg=window;for(var j=0;j<parts.length;j++){if(!tg||typeof tg[parts[j]]==='undefined'){isG=false;break}tg=tg[parts[j]]}}
var st=(isL&&isG)?'WORK':(isL?'LOAD':'MISS'),cl=(isL&&isG)?HK.accent:(isL?HK.warn:HK.bad);
h+='<tr><td style="font-weight:600">'+esc(s[0])+'</td><td style="font-size:8px">'+esc(s[1]||'-')+'</td><td style="color:'+cl+';font-weight:800">'+st+'</td></tr>'}
h+='</tbody></table>';this.showHTML(h)},
tFileCheck:function(){var s=this,rows=[],i=0;this.showHTML('<div style="font-size:10px">Memeriksa '+ALL.length+' file...</div>');
function next(){if(i>=ALL.length){render();return}var f=ALL[i++];fetch(R+f+'?_t='+Date.now(),{cache:'no-store'}).then(function(r){var ct=r.headers.get('content-type')||'-';var bad=f.slice(-3)==='.js'&&r.ok&&!/javascript|ecmascript/i.test(ct);rows.push({f:f,st:r.ok?r.status+' OK':String(r.status),ok:r.ok,ct:ct+(bad?' <- MIME SALAH':''),bad:bad});next()}).catch(function(e){rows.push({f:f,st:'GAGAL',ok:false,ct:e.message,bad:true});next()})}
function render(){var h='<div style="font-size:10px;font-weight:800;margin-bottom:5px">'+ic('radio',12)+' CEK FILE (HTTP+MIME)</div><table><thead><tr><th>File</th><th>St</th><th>CT</th></tr></thead><tbody>';
for(var j=0;j<rows.length;j++){var r=rows[j];h+='<tr><td style="font-weight:600">'+esc(r.f)+'</td><td style="color:'+(r.ok?HK.accent:HK.bad)+';font-weight:800">'+r.st+'</td><td style="font-size:8px;color:'+(r.bad?HK.bad:HK.fgDim)+'">'+esc(r.ct)+'</td></tr>'}
h+='</tbody></table>';s.showHTML(h)}
next()},
wrapReq:function(){if(this._reqWrapped)return;this._reqWrapped=true;var s=this,of=window.fetch;window.fetch=function(){var u=arguments[0],url=(typeof u==='string')?u:(u&&u.url)||'?',t0=Date.now();return of.apply(this,arguments).then(function(r){s.reqs.push({t:t0,url:url,st:r.status,ms:Date.now()-t0});if(s.reqs.length>200)s.reqs.shift();return r}).catch(function(e){s.reqs.push({t:t0,url:url,st:'ERR',ms:Date.now()-t0});throw e})}},
tReqLog:function(){this.wrapReq();var o='REQUEST LOG ('+this.reqs.length+')\n'+'='.repeat(34)+'\n(fetch di-wrap mulai sekarang)\n\n';for(var i=Math.max(0,this.reqs.length-50);i<this.reqs.length;i++){var r=this.reqs[i];o+='['+new Date(r.t).toLocaleTimeString('id-ID')+'] '+r.st+' '+r.ms+'ms '+r.url+'\n'}this.show(o)},
tGlobals:function(){var o='GLOBALS\n'+'='.repeat(34)+'\n';for(var i=0;i<CHECKS.length;i++){var k=CHECKS[i][0];o+=(window[k]!==undefined?'[v] ':'[ ] ')+k+' : '+typeof window[k]+'\n'}this.show(o)},
tQuota:function(){var s=this;if(!navigator.storage||!navigator.storage.estimate){this.show('Storage Estimate tidak tersedia');return}navigator.storage.estimate().then(function(e){s.show('STORAGE QUOTA\n'+'='.repeat(34)+'\nUsage: '+((e.usage||0)/1048576).toFixed(2)+' MB\nQuota: '+((e.quota||0)/1048576).toFixed(2)+' MB\nSisa : '+(((e.quota||0)-(e.usage||0))/1048576).toFixed(2)+' MB')}).catch(function(e){s.show('Error: '+e.message)})},
tHttpHead:function(){var s=this;this.show('Mengambil header...');fetch(location.href,{cache:'no-store'}).then(function(r){var o='HTTP HEADERS ('+r.status+')\n'+'='.repeat(34)+'\n';r.headers.forEach(function(v,k){o+=k+': '+v+'\n'});s.show(o)}).catch(function(e){s.show('Error: '+e.message)})},
tDomWatch:function(){var s=this;if(this._domWatch){this._domWatch.disconnect();this._domWatch=null;this.show('DOM Watch dihentikan');return}var n=0;this._domWatch=new MutationObserver(function(m){n+=m.length});this._domWatch.observe(document.body,{childList:true,subtree:true,attributes:true});this.show('DOM Watch aktif 5 detik... interaksi sekarang');setTimeout(function(){if(s._domWatch){s._domWatch.disconnect();s._domWatch=null}s.show('DOM WATCH\n'+'='.repeat(34)+'\nMutasi 5 detik: '+n)},5000)},
tFps:function(){var s=this,f=0,t0=performance.now();function loop(){f++;if(performance.now()-t0<1000)requestAnimationFrame(loop);else s.show('FPS METER\n'+'='.repeat(34)+'\nFPS ~ '+f)}requestAnimationFrame(loop);this.show('Mengukur FPS...')},
tSysInfo:function(){this.show('SYSTEM INFO\n'+'='.repeat(34)+'\nUA: '+navigator.userAgent+'\nPlatform: '+(navigator.platform||'-')+'\nLanguage: '+navigator.language+'\nCores: '+(navigator.hardwareConcurrency||'?')+'\nDeviceMemory: '+(navigator.deviceMemory||'?')+' GB\nMaxTouch: '+(navigator.maxTouchPoints||0)+'\nOnline: '+navigator.onLine+'\nCookies: '+navigator.cookieEnabled)},
tBattery:function(){var s=this;if(!navigator.getBattery){this.show('Battery API tidak tersedia');return}navigator.getBattery().then(function(b){s.show('BATTERY\n'+'='.repeat(34)+'\nLevel: '+Math.round(b.level*100)+'%\nCharging: '+(b.charging?'YES':'NO'))}).catch(function(e){s.show('Error: '+e.message)})},
tGeo:function(){var s=this;if(!navigator.geolocation){this.show('Geolocation tidak tersedia');return}this.show('Meminta izin lokasi...');navigator.geolocation.getCurrentPosition(function(p){s.show('GEOLOCATION\n'+'='.repeat(34)+'\nLat: '+p.coords.latitude+'\nLng: '+p.coords.longitude+'\nAkurasi: '+p.coords.accuracy+' m')},function(e){s.show('Geo error: '+e.message)},{timeout:8000})},
tBase64:function(){var m=this.mp('Mode: 1=encode, 2=decode','1');if(!m)return;var t=this.mp('Text:','');if(t===null||t==='')return;try{var out=(m==='2')?decodeURIComponent(escape(atob(t))):btoa(unescape(encodeURIComponent(t)));this.show('BASE64\n'+'='.repeat(34)+'\n'+out)}catch(e){this.show('Error: '+e.message)}},
tUuid:function(){var o='UUID\n'+'='.repeat(34)+'\n';for(var i=0;i<5;i++)o+=((window.crypto&&crypto.randomUUID)?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return (c==='x'?r:(r&0x3|0x8)).toString(16)}))+'\n';this.show(o)},
tTimestamp:function(){var s=this,now=Date.now(),head='NOW\n'+'='.repeat(34)+'\nEpoch ms: '+now+'\nEpoch s : '+Math.floor(now/1000)+'\nLocal: '+new Date(now).toString()+'\nISO  : '+new Date(now).toISOString()+'\n';this.show(head);var v=this.mp('Konversi epoch/tanggal (kosong=skip):','');if(!v)return;var o=head+'\nCONVERT\n'+'='.repeat(34)+'\n';if(/^\d+$/.test(v)){var ms=v.length<=10?(+v)*1000:+v;o+=new Date(ms).toString()}else{var d=new Date(v);o+=isNaN(d.getTime())?'Tanggal tidak valid':('epoch ms: '+d.getTime())}this.show(o)},
tRegex:function(){var p=this.mp('Pattern:','\\d+');if(!p)return;var f=this.mp('Flags:','g');var t=this.mp('Test string:','');if(t===null)return;try{var re=new RegExp(p,f||'');var ms=t.match(new RegExp(p,(f||'').indexOf('g')>-1?f:(f||'')+'g'));this.show('REGEX\n'+'='.repeat(34)+'\n/'+p+'/'+(f||'')+'\nTest: '+re.test(t)+'\nMatches: '+(ms?ms.length+' -> '+ms.join(' | '):'none'))}catch(e){this.show('Regex error: '+e.message)}},
tJson:function(){var t=this.mp('Paste JSON:','');if(!t)return;try{this.show('JSON PRETTY\n'+'='.repeat(34)+'\n'+JSON.stringify(JSON.parse(t),null,2))}catch(e){this.show('JSON invalid: '+e.message)}},
tClipboard:function(){var s=this;if(!navigator.clipboard){this.show('Clipboard API tidak tersedia');return}navigator.clipboard.readText().then(function(t){s.show('CLIPBOARD\n'+'='.repeat(34)+'\n'+(t||'(kosong)'))}).catch(function(e){s.show('Read ditolak: '+e.message)})},
tSW:function(){var s=this,o='SERVICE WORKER & CACHE\n'+'='.repeat(34)+'\n',regs=0;
var p1=(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)?navigator.serviceWorker.getRegistrations().then(function(rs){regs=rs.length;o+='Registrasi SW: '+rs.length+'\n';for(var i=0;i<rs.length;i++)o+='  scope: '+rs[i].scope+'\n'}).catch(function(){}):Promise.resolve();
var p2=(typeof caches!=='undefined')?caches.keys().then(function(ks){o+='Total cache: '+ks.length+'\n';for(var i=0;i<ks.length;i++)o+='  '+ks[i]+'\n'}).catch(function(){}):Promise.resolve();
Promise.all([p1,p2]).then(function(){s.showHTML('<pre style="font-size:9px;white-space:pre-wrap">'+esc(o)+'</pre><button id="sw-del" style="margin-top:6px;background:'+HK.bg3+';color:'+HK.bad+';border:1px solid '+HK.bad+';padding:6px 12px;border-radius:5px;font-size:9px;font-weight:700;cursor:pointer">HAPUS SW + CACHE + RELOAD</button>');document.getElementById('sw-del').addEventListener('click',function(){s.tCache();setTimeout(function(){location.reload(true)},900)})})},
tDbCount:function(){var s=this;if(typeof window.db==='undefined'){this.show('db tidak tersedia');return}this.show('Menghitung koleksi...');var cols=['users','mapel','paket','hasil','bank','snaps','sesi','stats'],ps=[];
for(var i=0;i<cols.length;i++){(function(c){ps.push(window.db.collection(c).get().then(function(sn){return c+': '+sn.size}).catch(function(e){return c+': ERR '+(e.code||e.message)}))})(cols[i])}
ps.push(window.db.collection('settings').doc('app').get().then(function(d){return 'settings/app: '+(d.exists?'ada':'kosong')}).catch(function(){return 'settings/app: ERR'}));
Promise.all(ps).then(function(r){s.show('FIRESTORE COUNT\n'+'='.repeat(34)+'\n'+r.join('\n'))})},
tDiag:function(){var s=this,o='DIAGNOSA JagatExam\n'+'='.repeat(34)+'\nURL: '+location.href+'\nhash: '+(location.hash||'-')+'\nAPP_V: '+(window.APP_V||'?')+' APP_U: '+(window.APP_U||'?')+'\n';
try{var se=window.Sess&&Sess.get?Sess.get():null;o+='Sess: '+(se?se.id+'/'+se.role:'(null)')+'\n'}catch(e){o+='Sess ERR\n'}
o+='Router: '+(typeof window.Router)+'  role: '+(window.Router&&Router.role?Router.role:'-')+'\n';
try{o+='Routes: '+(window.Router&&Router.routes?Object.keys(Router.routes).join(', '):'-')+'\n'}catch(e){}
var vw=document.getElementById('view');o+='#view: '+(vw?'ada, '+vw.children.length+' anak':'TIDAK ADA')+'\n';
var bn=document.getElementById('jeErrBanner');o+='Banner error: '+(bn?bn.textContent:'(tidak ada)')+'\n';
o+='script[src]: '+document.querySelectorAll('script[src]').length+'\n';
var err=0;if(this.syntaxRows)for(var i=0;i<this.syntaxRows.length;i++)if(!this.syntaxRows[i].ok)err++;
o+='File JS rusak: '+err+'\n';
this.showHTML('<pre style="font-size:9px;white-space:pre-wrap">'+esc(o)+'</pre><button id="dg-r" style="margin-top:6px;background:'+HK.bg3+';color:'+HK.fg+';border:1px solid '+HK.line2+';padding:6px 12px;border-radius:5px;font-size:9px;font-weight:700;cursor:pointer">RENDER ULANG (Router.run)</button>');
document.getElementById('dg-r').addEventListener('click',function(){try{if(window.Router&&Router.run){Router.run();s.show('Router.run() dipanggil')}else s.show('Router tidak tersedia')}catch(e){s.show('ERR: '+e.message)}})},
tCookies:function(){var cs=document.cookie.split(';'),out=[];for(var i=0;i<cs.length;i++){var c=cs[i].trim();if(c)out.push(c)}if(!out.length){this.show('Tidak ada cookie');return}var h='<div style="font-size:10px;font-weight:800;margin-bottom:5px">'+ic('cookie',12)+' COOKIES</div><table><thead><tr><th>Name</th><th>Value</th></tr></thead><tbody>';for(var j=0;j<out.length;j++){var p=out[j].split('='),n=p.shift();h+='<tr><td>'+esc(n)+'</td><td style="font-size:8px;word-break:break-all">'+esc(p.join('='))+'</td></tr>'}h+='</tbody></table>';this.showHTML(h)},
tNetwork:function(){var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;var o='NETWORK\n'+'='.repeat(34)+'\nOnline: '+navigator.onLine+'\nProtocol: '+location.protocol+'\nHost: '+location.host+'\n';if(c)o+='Type: '+(c.effectiveType||'?')+'\nDownlink: '+(c.downlink||'?')+' Mbps\nRTT: '+(c.rtt||'?')+' ms\n';this.show(o)},
tDOM:function(){this.show('DOM\n'+'='.repeat(34)+'\nTotal elements: '+document.querySelectorAll('*').length+'\nImages: '+document.querySelectorAll('img').length+'\nScripts: '+document.querySelectorAll('script').length+'\nLinks: '+document.querySelectorAll('link').length)},
tPerf:function(){var o='PERFORMANCE & MEMORY\n'+'='.repeat(34)+'\n';if(performance.memory){o+='Heap used: '+(performance.memory.usedJSHeapSize/1048576).toFixed(2)+' MB\nHeap total: '+(performance.memory.totalJSHeapSize/1048576).toFixed(2)+' MB\nHeap limit: '+(performance.memory.jsHeapSizeLimit/1048576).toFixed(2)+' MB\n'}else o+='Memory API tidak tersedia\n';var nv=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(nv)o+='DOM Interactive: '+nv.domInteractive.toFixed(0)+' ms\nDOM Complete: '+nv.domComplete.toFixed(0)+' ms\nLoad Event: '+(nv.loadEventEnd||0).toFixed(0)+' ms\n';this.show(o)},
tColor:function(){this.showHTML('<div style="font-size:10px;font-weight:800;margin-bottom:5px">'+ic('drop',12)+' COLOR PICKER</div><div style="display:flex;align-items:center;gap:10px;padding:8px;background:'+HK.bg2+';border-radius:6px;border:1px solid '+HK.line+'"><input type="color" id="cp-i" value="#00ff41" style="width:40px;height:40px;border:none;cursor:pointer"><div><div id="cp-h" style="font-size:12px;font-weight:700">#00ff41</div><div id="cp-r" style="font-size:9px;color:'+HK.fgDim+'">rgb(0, 255, 65)</div></div></div>');var i=document.getElementById('cp-i');i.addEventListener('input',function(e){var x=e.target.value;document.getElementById('cp-h').textContent=x;document.getElementById('cp-r').textContent='rgb('+parseInt(x.slice(1,3),16)+', '+parseInt(x.slice(3,5),16)+', '+parseInt(x.slice(5,7),16)+')'})},
tA11y:function(){var a=document.querySelectorAll('img:not([alt])').length,b=document.querySelectorAll('button:not([aria-label]):not([title])').length;this.show('ACCESSIBILITY\n'+'='.repeat(34)+'\nImages tanpa alt: '+a+'\nButtons tanpa aria/title: '+b)},
tScreen:function(){this.show('SCREEN\n'+'='.repeat(34)+'\nScreen: '+screen.width+' x '+screen.height+'\nViewport: '+innerWidth+' x '+innerHeight+'\nDPR: '+devicePixelRatio)},
tDevlive:function(){if(this.devData.length)this.renderDev();this.autoScan(false)},
tHistory:function(){var s=this;this.show('Memindai riwayat file...');this.scan().then(function(){var r=s.devData.slice().sort(function(a,b){return b.ts-a.ts});var h='<div style="font-size:10px;font-weight:800;margin-bottom:5px">'+ic('history',12)+' RIWAYAT UPDATE</div><table><thead><tr><th>File</th><th>Ver</th><th>Update</th></tr></thead><tbody>';for(var i=0;i<r.length;i++){h+='<tr><td style="font-weight:600">'+esc(r[i].file)+'</td><td>'+esc(r[i].ver)+'</td><td style="white-space:nowrap">'+s.fmtTs(r[i].ts)+'</td></tr>'}h+='</tbody></table>';s.showHTML(h)})},
autoScan:function(silent){var s=this;this.scan().then(function(){if(!silent)s.renderDev();s.badge()})},
scan:function(){var s=this,res=[],i=0;return new Promise(function(resolve){
function next(){if(i>=ALL.length){s.devData=res;resolve();return}var f=ALL[i++];
fetch(R+f+'?_dl='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error(r.status);var lm=r.headers.get('last-modified');return r.text().then(function(t){var ver='-';var m=t.match(/APP_V\s*=\s*(\d+)/)||t.match(/const V\s*=\s*(\d+)/)||t.match(/\bv(\d+\.\d+(?:\.\d+)?)/);if(m)ver=m[1];var ts=lm?new Date(lm).getTime():0;res.push({file:f,ver:ver,ts:ts,status:'connect',size:t.length})})}).catch(function(){res.push({file:f,ver:'-',ts:0,status:'missing',size:0})}).then(next)}
next()})},
fmtTs:function(ts){if(!ts)return '-';var d=new Date(ts),p=function(n){return String(n).padStart(2,'0')};return p(d.getDate())+'/'+p(d.getMonth()+1)+' '+p(d.getHours())+':'+p(d.getMinutes())},
renderDev:function(){var ok=0;for(var i=0;i<this.devData.length;i++)if(this.devData[i].status==='connect')ok++;
var h='<div style="font-size:9px;margin-bottom:4px;background:'+HK.bg2+';padding:5px 6px;border-radius:5px;display:flex;align-items:center;gap:5px;flex-wrap:wrap;border:1px solid '+HK.line+'">'+ic('activity',12)+'<b>DevLive</b><span style="color:'+HK.accent+';font-weight:800">'+ok+'/'+this.devData.length+'</span><span id="devlive-clock" style="font-weight:700">--:--:--</span></div><table><thead><tr><th>File</th><th>Ver</th><th>Update</th><th>St</th></tr></thead><tbody>';
for(var j=0;j<this.devData.length;j++){var r=this.devData[j];h+='<tr><td style="font-weight:600;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(r.file)+'</td><td>'+esc(r.ver)+'</td><td style="white-space:nowrap">'+this.fmtTs(r.ts)+'</td><td style="color:'+(r.status==='connect'?HK.accent:HK.bad)+';font-weight:800">'+(r.status==='connect'?'OK':'X')+'</td></tr>'}
h+='</tbody></table>';this.showHTML(h);this.startClock()}
};
window.DT=DT;
try{if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){DT.init()});else DT.init()}catch(e){var d=document.createElement('div');d.style.cssText='position:fixed;bottom:8px;right:8px;background:#dc2626;color:#fff;padding:8px 12px;border-radius:8px;z-index:2147483647;font:700 11px sans-serif';d.textContent='DT error: '+(e.message||e);document.body.appendChild(d)}
})();
