// JagatExam RTM3: monitor admin/guru + pelapor progres siswa.
// Semua fitur FIXRTM + RTM2 dipertahankan; 5 fitur baru murni klien.
(function(){
'use strict';
if(window.__jeRTM)return;window.__jeRTM=1;
var OKJ={tka:1,uh:1,sts:1,us:1},LIVE='live',CFG='rtm';
function ses(){try{return (typeof Sess!=='undefined'&&Sess.get)?Sess.get():null}catch(e){return null}}
function beep(k){try{if(typeof Prefs!=='undefined'&&Prefs.beep)Prefs.beep(k,{sfx:true})}catch(e){}}
function ago(ms){var d=Math.max(0,Math.floor((Date.now()-ms)/1000));if(d<60)return d+'dtk';if(d<3600)return Math.floor(d/60)+'mnt';return Math.floor(d/3600)+'jam'}

// ================= PELAPOR (panel siswa) =================
function reporter(){
if(typeof Exam==='undefined'||!Exam||typeof Exam.start!=='function'||Exam.start.__rtm)return;
var orig=Exam.start,timer=null,offs=[];
function stop(){if(timer){clearInterval(timer);timer=null}for(var i=0;i<offs.length;i++){try{offs[i]()}catch(e){}}offs=[]}
Exam.start=function(paket,soal,ctx){
ctx=ctx||{};
return orig.call(Exam,paket,soal,ctx).then(function(r){try{begin(paket,soal,ctx)}catch(e){console.warn('[RTM] begin',e)}return r});
};
Exam.start.__rtm=1;
function begin(paket,soal,ctx){
stop();
var s=ses();
var dbg={paketId:paket&&paket.id,role:s&&s.role,cfg:null,ticks:0,writes:0,lastWrite:0,err:null};
window.__rtmDbg=dbg;
if(ctx.preview||!s||s.role!=='siswa'){dbg.err='bukan siswa / preview';return}
var jenis=paket.jenis||(paket.mode==='latihan'?'latihan':'tka');
if(!OKJ[jenis]||paket.mode==='latihan'){dbg.err='jenis tidak dipantau: '+jenis;return}
if(typeof db==='undefined'||typeof Soal==='undefined'){dbg.err='db / Soal tidak tersedia';return}
var key='je_run_'+paket.id+'_'+s.id,byId={};
soal.forEach(function(q){byId[q.id]=q});
var cfg=null,lastW=0,lastSig='',lastSnap=null,done=false,seen=false,t0=Date.now();
function blank(){
var peta=[];for(var i=0;i<soal.length;i++)peta.push(0);
return {total:soal.length,cur:1,dijawab:0,benar:0,salah:0,kosong:soal.length,skor:0,ragu:0,tabCount:0,mulai:t0,peta:peta.join(',')};
}
function snap(){
var st=null;try{st=JSON.parse(localStorage.getItem(key))}catch(e){}
if(!st||!st.order||!st.order.length)return null;
seen=true;
var N=st.order.length,tot=0,mx=0,ben=0,kos=0,dij=0,peta=[];
for(var i=0;i<N;i++){
var q=byId[st.order[i]];
if(!q){peta.push(0);continue}
var a=st.answers?st.answers[q.id]:null;
var an=Exam.answered(q,a),sc=Soal.score(q,a,!!paket.pgkParsial);
tot+=sc.s;mx+=sc.max;if(sc.full)ben++;
if(an)dij++;else kos++;
peta.push((st.ragu&&st.ragu.indexOf(q.id)>=0)?2:(an?1:0));
}
return {total:N,cur:(st.cur||0)+1,dijawab:dij,benar:ben,salah:N-ben-kos,kosong:kos,
skor:mx?Math.round(tot/mx*1000)/10:0,ragu:(st.ragu||[]).length,tabCount:st.tabCount||0,
mulai:st.startedAt||t0,peta:peta.join(',')};
}
function write(sn,status){
if(!navigator.onLine){dbg.err='offline - tulis ditunda';return}
lastW=Date.now();dbg.writes++;dbg.lastWrite=lastW;dbg.err=null;
var p={siswaId:s.id,nama:s.nama||'',kelas:s.kelas||'',paketId:paket.id,judul:paket.judul||'',
jenis:jenis,guruId:paket.guruId||'',mapel:paket.mapel||'',mapelNama:paket.mapelNama||'',
dur:+paket.durasi||30,mode:paket.mode||'simulasi',status:status,updatedAt:Date.now()};
if(status==='selesai')p.selesaiAt=Date.now();
for(var k in sn)p[k]=sn[k];
db.collection(LIVE).doc(s.id+'_'+paket.id).set(p,{merge:true}).catch(function(e){dbg.err='tulis gagal: '+(e.code||e.message);console.warn('[RTM] tulis',e)});
}
function tick(first){
if(done||!cfg||!cfg.aktif)return;
dbg.ticks++;
var gone=!document.querySelector('.exam');
var sn=snap();
if(gone){done=true;write(lastSnap||sn||blank(),'selesai');stop();return}
if(!sn){
if(seen){done=true;write(lastSnap||blank(),'selesai');stop();return}
sn=blank();
}
lastSnap=sn;
var sig=sn.cur+'|'+sn.dijawab+'|'+sn.benar+'|'+sn.ragu+'|'+sn.tabCount,gap=Date.now()-lastW;
if(first){write(sn,'mengerjakan');lastSig=sig;return}
if(cfg.mode==='loss'){if(sig!==lastSig&&gap>=3000){write(sn,'mengerjakan');lastSig=sig}}
else if(gap>=60000){write(sn,'mengerjakan');lastSig=sig}
}
db.collection(CFG).doc(paket.id).get().then(function(d){
cfg=d.exists?d.data():null;dbg.cfg=cfg;
if(!cfg||!cfg.aktif){dbg.err='pelaporan OFF untuk paket ini';return}
if(cfg.jenis&&cfg.jenis.length&&cfg.jenis.indexOf(jenis)<0){dbg.err='jenis tidak dipantau pelaksanaan: '+jenis;return}
timer=setInterval(function(){tick(false)},2000);
tick(true);
},function(e){dbg.err='baca konfigurasi gagal: '+(e.code||e.message);console.warn('[RTM] cfg',e)});
var onOn=function(){if(cfg&&cfg.aktif&&lastSnap&&!done)write(lastSnap,'mengerjakan')};
window.addEventListener('online',onOn);offs.push(function(){window.removeEventListener('online',onOn)});
var onH=function(){if(location.hash.indexOf('#/ujian')!==0)stop()};
window.addEventListener('hashchange',onH);offs.push(function(){window.removeEventListener('hashchange',onH)});
}
}

// ================= MONITOR (admin & guru) =================
var RS={all:false,pid:'',cfg:null,rows:{},prev:{},lastState:{},unsub:null,tick:null,reads:0,
snd:true,sndPutus:true,sel:{},exp:'',sort:'nama',stat:'semua',kelas:'',q:'',kkm:75,pk:[],verify:''};
function detach(){if(RS.unsub){try{RS.unsub()}catch(e){}RS.unsub=null}if(RS.tick){clearInterval(RS.tick);RS.tick=null}}
function thr(){return (RS.cfg&&RS.cfg.mode==='loss')?20000:150000}
function stateOf(r){if(r.status==='selesai')return 'selesai';return (Date.now()-(r.updatedAt||0)>thr())?'putus':'online'}
function stLabel(s){return s==='selesai'?'Selesai':(s==='putus'?'Terputus':'Mengerjakan')}
function stBadge(s){return s==='selesai'?'b-ok':(s==='putus'?'b-err':'b-pri')}
function endRef(r){return r.status==='selesai'?(r.selesaiAt||r.updatedAt||Date.now()):Date.now()}
function leftOf(r){var end=(r.mulai||0)+((+r.dur||30)*60000);return Math.max(0,Math.floor((end-endRef(r))/1000))}
function spentOf(r){return Math.max(0,Math.floor((endRef(r)-(r.mulai||0))/1000))}
async function loadCfg(){
RS.cfg={aktif:false,mode:'hemat'};
if(!RS.pid)return;
try{var d=await db.collection(CFG).doc(RS.pid).get();if(d.exists){var c=d.data();RS.cfg={aktif:!!c.aktif,mode:c.mode==='loss'?'loss':'hemat'}}}catch(e){}
}
async function saveCfg(){
var s=ses();
try{
await db.collection(CFG).doc(RS.pid).set({paketId:RS.pid,aktif:!!RS.cfg.aktif,mode:RS.cfg.mode,guruId:s?s.id:'',updatedAt:Date.now()},{merge:true});
var back=await db.collection(CFG).doc(RS.pid).get();
var b=back.exists?back.data():null;
RS.verify=b?('terbaca ulang: aktif='+!!b.aktif+' mode='+(b.mode||'hemat')):'GAGAL: dokumen tidak terbaca';
toast('Pengaturan RTM disimpan');
}catch(e){RS.verify='GAGAL simpan: '+(e.code||e.message);toast(e.message||'Gagal simpan','err')}
}
function rowsArr(){var a=[];for(var k in RS.rows)a.push(RS.rows[k]);return a}
function counts(){var a=rowsArr(),o={semua:a.length,online:0,putus:0,selesai:0};a.forEach(function(r){o[stateOf(r)]++});return o}
function filt(){
var q=(RS.q||'').toLowerCase(),kf=RS.kelas,sf=RS.stat;
var a=rowsArr().filter(function(r){
if(kf&&(r.kelas||'')!==kf)return false;
if(sf!=='semua'&&stateOf(r)!==sf)return false;
if(q&&((r.nama||'').toLowerCase().indexOf(q)<0&&(r.siswaId||'').toLowerCase().indexOf(q)<0))return false;
return true});
var s=RS.sort;
a.sort(function(x,y){
if(s==='perhatian'){
var rx=stateOf(x)==='putus'?0:(stateOf(x)==='online'?1:2);
var ry=stateOf(y)==='putus'?0:(stateOf(y)==='online'?1:2);
if(rx!==ry)return rx-ry;
if(rx===0)return (x.updatedAt||0)-(y.updatedAt||0);
if(rx===1)return leftOf(x)-leftOf(y);
return String(x.nama||'').localeCompare(String(y.nama||''));
}
if(s==='skorT')return (y.skor||0)-(x.skor||0);
if(s==='skorR')return (x.skor||0)-(y.skor||0);
if(s==='prog')return (y.dijawab||0)-(x.dijawab||0);
if(s==='sisa')return leftOf(x)-leftOf(y);
return String(x.nama||'').localeCompare(String(y.nama||''));
});
return a;
}
function summary(a){
var n=a.length,se=0,ss=0,dj=0,tt=0;
a.forEach(function(r){if(stateOf(r)==='selesai')se++;ss+=(+r.skor||0);dj+=(+r.dijawab||0);tt+=(+r.total||0)});
return {n:n,se:se,avg:n?Math.round(ss/n*10)/10:0,pct:tt?Math.round(dj/tt*100):0,dj:dj,tt:tt};
}
function attach(){
detach();
if(!RS.pid)return;
RS.rows={};RS.prev={};RS.lastState={};RS.reads=0;RS.sel={};
try{
RS.unsub=db.collection(LIVE).where('paketId','==',RS.pid).onSnapshot(function(sn){
RS.reads+=sn.docChanges().length;
var seen={};
sn.forEach(function(d){var r=d.data();r.id=d.id;seen[d.id]=1;RS.rows[d.id]=r;
var pv=RS.prev[d.id];
if(RS.snd&&pv&&pv!=='selesai'&&r.status==='selesai')beep('finish');
RS.prev[d.id]=r.status;
});
for(var k in RS.rows){if(!seen[k]){delete RS.rows[k];delete RS.prev[k];delete RS.sel[k];delete RS.lastState[k]}}
paint();
},function(err){var e=document.getElementById('rtmErr');if(e){e.hidden=false;e.textContent='Listener gagal: '+(err.message||err.code||err)}});
}catch(e){}
RS.tick=setInterval(paintTimes,1000);
}
function render(){
var pk=RS.pk,cur=null;
pk.forEach(function(p){if(p.id===RS.pid)cur=p});
var ks={};rowsArr().forEach(function(r){if(r.kelas)ks[r.kelas]=1});
var h='<h1 class="ptitle">RTM — Real Time Monitor</h1>';
h+='<div class="card"><div class="row"><select class="input" id="rtmPk" style="max-width:320px">'+(pk.length?pk.map(function(p){return '<option value="'+p.id+'"'+(p.id===RS.pid?' selected':'')+'>'+esc(p.judul)+' — '+jenisInfo(p.jenis).label+'</option>'}).join(''):'<option value="">(belum ada paket TKA/UH/US)</option>')+'</select>';
h+='<label class="row rtm-sw"><input type="checkbox" id="rtmOn"'+(RS.cfg.aktif?' checked':'')+'> Pelaporan aktif</label>';
h+='<select class="input" id="rtmMode" style="max-width:190px"><option value="hemat"'+(RS.cfg.mode!=='loss'?' selected':'')+'>Hemat RW (60 detik)</option><option value="loss"'+(RS.cfg.mode==='loss'?' selected':'')+'>Loss RW (3 detik)</option></select>';
h+='<button class="btn pri" id="rtmSave">'+I('save')+' Simpan</button></div>';
h+='<p class="mut" style="margin:8px 0 0">Paket: <b>'+(cur?esc(cur.judul):'-')+'</b> • durasi '+(cur?(+cur.durasi||30):30)+' menit • siswa mengirim hanya bila pelaporan aktif.</p>';
if(RS.verify)h+='<p class="mut" style="margin:4px 0 0">'+I('check',13)+' '+esc(RS.verify)+'</p>';
h+='<div class="card err" id="rtmErr" hidden style="margin-top:8px"></div></div>';
h+='<div class="card"><div class="rtm-chips" id="rtmChips">'+
[['semua','Semua'],['online','Mengerjakan'],['putus','Terputus'],['selesai','Selesai']].map(function(c){
return '<button type="button" class="rtm-chip'+(RS.stat===c[0]?' on':'')+'" data-st="'+c[0]+'">'+c[1]+' <b data-cnt="'+c[0]+'">0</b></button>'}).join('')+'</div>';
h+='<div class="row" style="margin-top:8px"><input class="input srch" id="rtmQ" placeholder="Cari nama / ID…" value="'+esc(RS.q)+'"><select class="input" id="rtmKelas" style="max-width:150px"><option value="">Semua kelas</option>'+Object.keys(ks).sort().map(function(k){return '<option value="'+esc(k)+'"'+(k===RS.kelas?' selected':'')+'>'+esc(k)+'</option>'}).join('')+'</select>';
h+='<select class="input" id="rtmSort" style="max-width:190px"><option value="perhatian"'+(RS.sort==='perhatian'?' selected':'')+'>Urut: butuh perhatian</option><option value="nama"'+(RS.sort==='nama'?' selected':'')+'>Urut: nama</option><option value="skorT"'+(RS.sort==='skorT'?' selected':'')+'>Nilai tertinggi</option><option value="skorR"'+(RS.sort==='skorR'?' selected':'')+'>Nilai terendah</option><option value="prog"'+(RS.sort==='prog'?' selected':'')+'>Progres terbanyak</option><option value="sisa"'+(RS.sort==='sisa'?' selected':'')+'>Sisa waktu tersedikit</option></select></div>';
h+='<div class="row" style="margin-top:8px"><label class="row rtm-sw"><input type="checkbox" id="rtmSnd"'+(RS.snd?' checked':'')+'> Nada selesai</label><label class="row rtm-sw"><input type="checkbox" id="rtmSndP"'+(RS.sndPutus?' checked':'')+'> Nada terputus</label></div>';
h+='<div class="row" style="margin-top:8px"><button class="btn ghost" id="rtmAll">'+I('check')+' Pilih semua</button><button class="btn danger" id="rtmDel">'+I('trash')+' Hapus terpilih (<span id="rtmN">0</span>)</button><button class="btn ghost" id="rtmCsv">'+I('download')+' CSV</button><button class="btn ghost" id="rtmWa">'+I('copy')+' Salin WA</button><button class="btn ghost" id="rtmDiag">'+I('search')+' Diag</button><span class="mut" id="rtmRead"></span></div>';
h+='<div id="rtmDiagOut"></div></div>';
h+='<div id="rtmStats"></div><div id="rtmSum"></div><div id="rtmList"></div>';
$('#view').innerHTML=h;
$('#rtmPk').onchange=function(){RS.pid=this.value;RS.verify='';loadCfg().then(function(){render();attach()})};
$('#rtmOn').onchange=function(){RS.cfg.aktif=this.checked};
$('#rtmMode').onchange=function(){RS.cfg.mode=this.value};
$('#rtmSave').onclick=function(){saveCfg().then(function(){render();attach()})};
$('#rtmQ').oninput=debounce(function(){RS.q=$('#rtmQ').value;paint()},200);
$('#rtmKelas').onchange=function(){RS.kelas=this.value;paint()};
$('#rtmSort').onchange=function(){RS.sort=this.value;paint()};
$('#rtmSnd').onchange=function(){RS.snd=this.checked};
$('#rtmSndP').onchange=function(){RS.sndPutus=this.checked};
var ch=document.querySelectorAll('#rtmChips .rtm-chip');
for(var i=0;i<ch.length;i++){(function(b){b.onclick=function(){RS.stat=b.getAttribute('data-st');paint()}})(ch[i])}
$('#rtmAll').onclick=function(){var a=filt(),all=Object.keys(RS.sel).length>=a.length&&a.length>0;RS.sel={};if(!all)a.forEach(function(r){RS.sel[r.id]=1});paint()};
$('#rtmDel').onclick=delSel;
$('#rtmCsv').onclick=csv;
$('#rtmWa').onclick=waCopy;
$('#rtmDiag').onclick=diag;
paint();
}
async function diag(){
var o=document.getElementById('rtmDiagOut');if(!o)return;
o.innerHTML='<div class="card empty">Memeriksa…</div>';
var lines=[];
lines.push('paketId: '+RS.pid);
try{var c=await db.collection(CFG).doc(RS.pid).get();lines.push('rtm/'+RS.pid+': '+(c.exists?JSON.stringify(c.data()):'TIDAK ADA'))}catch(e){lines.push('rtm baca GAGAL: '+(e.code||e.message))}
try{var l=await db.collection(LIVE).where('paketId','==',RS.pid).get();lines.push('live untuk paket ini: '+l.size+' dokumen');l.forEach(function(d){var x=d.data();lines.push('  '+d.id+' status='+x.status+' umur='+ago(x.updatedAt||0))})}catch(e){lines.push('live baca GAGAL: '+(e.code||e.message))}
lines.push('listener: '+(RS.unsub?'aktif':'tidak aktif')+' • baca='+RS.reads);
lines.push('ambang terputus: '+(thr()/1000)+' detik');
lines.push('Di sisi siswa, buka ?devtools lalu Inject: return window.__rtmDbg');
o.innerHTML='<div class="card"><pre style="white-space:pre-wrap;font-size:11.5px;margin:0">'+esc(lines.join('\n'))+'</pre></div>';
}
function paint(){
var a=filt(),cn=counts(),sm=summary(a);
var se=document.getElementById('rtmStats');
if(se)se.innerHTML='<div class="rtm-grid"><div class="stat">'+I('users')+'<b>'+cn.semua+'</b><span>Terpantau</span></div><div class="stat ok">'+I('play')+'<b>'+cn.online+'</b><span>Online</span></div><div class="stat err">'+I('alert')+'<b>'+cn.putus+'</b><span>Terputus</span></div><div class="stat">'+I('check')+'<b>'+cn.selesai+'</b><span>Selesai</span></div></div>';
var su=document.getElementById('rtmSum');
if(su)su.innerHTML=sm.n?('<div class="card rtm-sum"><div class="row spread"><b>'+I('chart',15)+' Ringkasan tampilan ini</b><span class="mut">'+sm.n+' siswa</span></div><div class="rtm-bar" style="margin:8px 0"><i style="width:'+sm.pct+'%"></i></div><div class="rtm-meta"><span class="chip">Rata nilai <b>'+sm.avg+'</b></span><span class="chip">Selesai <b>'+sm.se+'/'+sm.n+'</b></span><span class="chip">Progres kelas <b>'+sm.pct+'%</b></span><span class="chip">'+sm.dj+'/'+sm.tt+' jawaban</span><span class="chip">KKTP '+RS.kkm+'</span></div></div>'):'';
var chips=document.querySelectorAll('#rtmChips .rtm-chip');
for(var c=0;c<chips.length;c++){var b=chips[c],k=b.getAttribute('data-st');b.classList.toggle('on',RS.stat===k);var cEl=b.querySelector('[data-cnt]');if(cEl)cEl.textContent=cn[k]}
var rd=document.getElementById('rtmRead');if(rd)rd.textContent='baca: '+RS.reads+' • mode '+(RS.cfg.mode==='loss'?'Loss 3d':'Hemat 60d')+(RS.cfg.aktif?'':' • pelaporan OFF');
var nn=document.getElementById('rtmN');if(nn)nn.textContent=Object.keys(RS.sel).length;
var L=document.getElementById('rtmList');if(!L)return;
if(!a.length){L.innerHTML='<div class="card empty">Tidak ada siswa pada filter ini.'+(RS.cfg.aktif?'':' Aktifkan pelaporan lalu siswa mulai ujian.')+'</div>';return}
L.innerHTML='<div class="rtm-list">'+a.map(function(r){
var stt=stateOf(r),tot=+r.total||0,dij=+r.dijawab||0,pct=tot?Math.round(dij/tot*100):0;
var sc=+r.skor||0,cls=sc>=RS.kkm?'ok':'no';
var exp=RS.exp===r.id;
var h='<div class="rtm-row '+stt+(exp?' exp':'')+'" data-rid="'+r.id+'">';
h+='<div class="rtm-top"><input type="checkbox" class="rtmck" data-id="'+r.id+'"'+(RS.sel[r.id]?' checked':'')+'>';
h+='<div class="rtm-id" data-exp="'+r.id+'"><div class="rtm-nm"><span class="rdot '+stt+'"></span><b>'+esc(r.nama||r.siswaId)+'</b><span class="badge '+stBadge(stt)+'">'+stLabel(stt)+'</span></div><div class="mut rtm-sub">'+esc(r.siswaId||'')+' • '+esc(r.kelas||'-')+'</div></div>';
h+='<div class="rtm-scw"><span class="mut">Nilai:</span><b class="rtm-sc '+cls+'">'+sc+'</b></div></div>';
h+='<div class="rtm-bar"><i style="width:'+pct+'%"></i></div>';
h+='<div class="rtm-meta"><span class="chip">No <b>'+(r.cur||1)+'</b>/'+tot+'</span><span class="chip">'+dij+'/'+tot+' ('+pct+'%)</span><span class="chip tx-ok">B '+(r.benar||0)+'</span><span class="chip tx-err">S '+(r.salah||0)+'</span><span class="chip">K '+(r.kosong||0)+'</span><span class="chip">Ragu '+(r.ragu||0)+'</span>'+((r.tabCount||0)>0?'<span class="chip tx-err">Tab '+r.tabCount+'</span>':'')+'<span class="chip">Sisa <b data-left="'+(r.mulai||0)+'" data-dur="'+(+r.dur||30)+'" data-done="'+(stt==='selesai'?1:0)+'">'+clock(leftOf(r))+'</b></span><span class="chip">Dikerjakan <b data-spent="'+(r.mulai||0)+'" data-done="'+(stt==='selesai'?1:0)+'">'+clock(spentOf(r))+'</b></span><span class="chip mut" data-ago="'+(r.updatedAt||0)+'">'+ago(r.updatedAt||0)+' lalu</span></div>';
if(exp){
var peta=String(r.peta||'').split(',');
h+='<div class="rtm-peta">'+peta.map(function(v,i){var cc=v==='2'?'rg':(v==='1'?'dn':'ks');return '<span class="pc '+cc+'">'+(i+1)+'</span>'}).join('')+'</div>';
h+='<div class="mut rtm-lg"><span><i class="pc dn"></i>dijawab</span><span><i class="pc rg"></i>ragu</span><span><i class="pc ks"></i>kosong</span></div>';
}
h+='</div>';
return h;
}).join('')+'</div>';
var cks=L.querySelectorAll('.rtmck');
for(var i=0;i<cks.length;i++){(function(cc){cc.onchange=function(){if(cc.checked)RS.sel[cc.dataset.id]=1;else delete RS.sel[cc.dataset.id];var nn=document.getElementById('rtmN');if(nn)nn.textContent=Object.keys(RS.sel).length}})(cks[i])}
var ex=L.querySelectorAll('[data-exp]');
for(var j=0;j<ex.length;j++){(function(e){e.onclick=function(){RS.exp=(RS.exp===e.dataset.exp)?'':e.dataset.exp;paint()}})(ex[j])}
paintTimes();
}
function paintTimes(){
var L=document.getElementById('rtmList');if(!L)return;
var changed=false;
for(var id in RS.rows){
var st=stateOf(RS.rows[id]);
if(RS.lastState[id]!==st){
if(st==='putus'&&RS.lastState[id]&&RS.sndPutus){beep('warn');toast((RS.rows[id].nama||id)+' terputus','warn')}
RS.lastState[id]=st;changed=true;
}
}
if(changed){paint();return}
var ls=L.querySelectorAll('[data-left]');
for(var i=0;i<ls.length;i++){var e=ls[i];if(e.dataset.done==='1')continue;var end=(+e.dataset.left)+((+e.dataset.dur||30)*60000);e.textContent=clock(Math.max(0,Math.floor((end-Date.now())/1000)))}
var sp=L.querySelectorAll('[data-spent]');
for(var k=0;k<sp.length;k++){var f=sp[k];if(f.dataset.done==='1')continue;f.textContent=clock(Math.max(0,Math.floor((Date.now()-(+f.dataset.spent))/1000)))}
var as=L.querySelectorAll('[data-ago]');
for(var j=0;j<as.length;j++)as[j].textContent=ago(+as[j].dataset.ago)+' lalu';
}
async function delSel(){
var ids=Object.keys(RS.sel);
if(!ids.length)return toast('Belum ada yang dipilih','warn');
var ok=await confirmBox('Hapus <b>'+ids.length+'</b> sesi terpantau?<br><span class="mut">Hanya data monitor (live). Hasil ujian tetap aman.</span>','Hapus',{title:'Hapus Sesi Monitor',icon:'trash',danger:true});
if(!ok)return;
try{
for(var i=0;i<ids.length;i+=400){var b=db.batch();ids.slice(i,i+400).forEach(function(id){b.delete(db.collection(LIVE).doc(id))});await b.commit()}
RS.sel={};toast(ids.length+' sesi dihapus');paint();
}catch(e){toast(e.message||'Gagal hapus','err')}
}
function pickRows(){var a=filt(),ids=Object.keys(RS.sel);if(!ids.length)return a;return a.filter(function(r){return RS.sel[r.id]})}
function csv(){
var a=pickRows();
var head=['Nama','ID','Kelas','Status','NomorAktif','Total','Dijawab','Benar','Salah','Kosong','Ragu','Nilai','SisaDetik','DikerjakanDetik','Tab','Update'];
var lines=[head.join(';')];
a.forEach(function(r){lines.push([r.nama,r.siswaId,r.kelas,stLabel(stateOf(r)),r.cur,r.total,r.dijawab,r.benar,r.salah,r.kosong,r.ragu,r.skor,leftOf(r),spentOf(r),r.tabCount||0,new Date(r.updatedAt||0).toLocaleString('id-ID')].map(function(x){return String(x==null?'':x).replace(/;/g,',')}).join(';'))});
download('rtm-'+RS.pid+'.csv',lines.join('\n'),'text/csv');
}
function waCopy(){
var a=pickRows();
if(!a.length)return toast('Tidak ada baris untuk disalin','warn');
var cur=null;RS.pk.forEach(function(p){if(p.id===RS.pid)cur=p});
var sm=summary(a);
var t='*REKAP SEMENTARA — '+(cur?cur.judul:RS.pid)+'*\n';
t+=new Date().toLocaleString('id-ID')+'\n';
t+=(cur?jenisInfo(cur.jenis).label:'')+' • KKTP '+RS.kkm+'\n\n';
a.forEach(function(r,i){
t+=(i+1)+'. '+(r.nama||r.siswaId)+' ('+(r.kelas||'-')+')\n';
t+='   Nilai '+(r.skor||0)+' • B'+(r.benar||0)+'/S'+(r.salah||0)+'/K'+(r.kosong||0)+' • '+(r.dijawab||0)+'/'+(r.total||0)+' • '+clock(spentOf(r))+' • '+stLabel(stateOf(r))+'\n';
});
t+='\nRata-rata '+sm.avg+' • Selesai '+sm.se+'/'+sm.n+' • Progres '+sm.pct+'%';
copyText(t);
}
async function guruScopePaket(s){RS.tugas=[];try{var sn=await db.collection('pelaksanaan').where('pengawas','array-contains',s.id).get();var out=[];RS.tugas=sn.docs.map(function(d){var o={id:d.id};var dd=d.data();for(var k in dd)o[k]=dd[k];return o});for(var i=0;i<RS.tugas.length;i++){var pid=RS.tugas[i].paketId;if(!pid)continue;try{var pd=await db.collection('paket').doc(pid).get();if(pd.exists){var p={id:pd.id};var d2=pd.data();for(var k2 in d2)p[k2]=d2[k2];if(!p.jenis)p.jenis=p.mode==='latihan'?'latihan':'tka';out.push(p)}}catch(e){}}return out}catch(e){return []}}
async function rtmView(all){
RS.all=!!all;detach();
var s=ses();
$('#view').innerHTML='<h1 class="ptitle">RTM — Real Time Monitor</h1><div class="card empty">Memuat…</div>';
try{var sst=await appSettings();RS.kkm=+sst.kkm||75}catch(e){RS.kkm=75}
try{
var list=(!all&&s&&s.role==='guru')?await guruScopePaket(s):await Quota.cached('paket_'+(all?'all':s.id),120000,function(){
var q=all?db.collection('paket').get():db.collection('paket').where('guruId','==',s.id).get();
return q.then(function(sn){return sn.docs.map(function(d){var p={id:d.id};var dd=d.data();for(var k in dd)p[k]=dd[k];if(!p.jenis)p.jenis=p.mode==='latihan'?'latihan':'tka';return p})});
});
RS.pk=(list||[]).filter(function(p){return OKJ[p.jenis||'tka']});
}catch(e){RS.pk=[]}
if(!RS.pid||!RS.pk.some(function(p){return p.id===RS.pid}))RS.pid=RS.pk.length?RS.pk[0].id:'';
await loadCfg();
render();attach();
if(!all&&s&&s.role==='guru'&&!(RS.tugas&&RS.tugas.length)){var vv=document.getElementById('view');if(vv)vv.insertAdjacentHTML('afterbegin','<div class="card err">'+I('alert',16)+' Belum ada tugas pengawas. Operator belum menugaskan Anda pada pelaksanaan mana pun.</div>')}
}
function monitor(){
if(typeof Router==='undefined'||!Router||typeof Router.init!=='function')return;
if(!Router.init.__rtm){
var oi=Router.init.bind(Router);
Router.init=function(role,routes){
if((role==='admin'||role==='guru'||role==='operator')&&routes&&!routes.rtm)routes.rtm=function(){return rtmView(role==='admin')};
return oi(role,routes);
};
Router.init.__rtm=1;
}
if(typeof window.dashFondasi==='function'&&!window.dashFondasi.__rtm){
var od=window.dashFondasi;
var w=function(extra){return Promise.resolve(od(extra)).then(function(){try{dashCard()}catch(e){}})};
w.__rtm=1;window.dashFondasi=w;
}
window.addEventListener('hashchange',function(){if(location.hash.indexOf('#/rtm')!==0)detach()});
}
function dashCard(){
var v=document.getElementById('view');
if(!v||document.getElementById('rtmCard'))return;
var h='<div class="card rtm-card" id="rtmCard"><div class="row spread"><div><h3>'+I('eye')+' RTM — Real Time Monitor</h3><p class="mut" style="margin:4px 0 0">Pantau progres siswa langsung: nomor soal, benar, salah, nilai sementara (TKA / UH / US).</p></div><a class="btn pri" href="#/rtm">'+I('right')+' Buka</a></div></div>';
var pr=v.querySelector('.prow');
if(pr&&pr.closest&&pr.closest('.card'))pr.closest('.card').insertAdjacentHTML('afterend',h);
else v.insertAdjacentHTML('afterbegin',h);
}
var p=window.PANEL||'';
if(p==='s')reporter();
else if(p==='a'||p==='g')monitor();
window.__rtmView=rtmView;
})();
