/* Panel Siswa — PROF + ujian aktif langsung + token urut paket (B) */
UI.shell([{r:'dashboard',i:'home',t:'Ujian'},{r:'riwayat',i:'history',t:'Riwayat'},{r:'profil',i:'user',t:'Profil'}],'Panel Siswa');
const KONF_KEY=(sid,pid)=>'je_konf_'+sid+'_'+pid;
function genToken(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let t='';for(let i=0;i<6;i++)t+=A[Math.floor(Math.random()*A.length)];return t}
const TOK_PREFIX={tka:'JESTKA',uh:'JESH',sts:'JESTS',us:'JESAS',pr:'JEPR',latihan:'JEL'};
function tokPrefix(j){return TOK_PREFIX[j]||'JESTKA'}
function pad4(n){return String(n).padStart(4,'0')}
function tglStr(y,m,d){return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')}
async function countAtt(sid,pid){try{const sn=await db.collection('hasil').where('siswaId','==',sid).where('paketId','==',pid).get();return sn.size}catch(e){return 0}}
let PROF={};
async function loadProf(sid){try{const d=await db.collection('users').doc(sid).get();PROF=d.exists?(d.data()||{}):{}}catch(e){PROF={}}return PROF}

      function formatTglLahir(prof){var t=prof.tempatLahir||'';var d=prof.tglLahir||'';if(!d)return t||'-';var dt=new Date(d);if(isNaN(dt.getTime()))return t||'-';var bl=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];var s=dt.getDate()+' '+bl[dt.getMonth()]+' '+dt.getFullYear();return t?t+', '+s:s}
      function sisaStr(ms){if(!ms||ms<0)return'';const j=Math.floor(ms/3600e3),m=Math.floor((ms%3600e3)/60000),d=Math.floor(j/24);if(d>0)return d+'h '+(j%24)+'j';if(j>0)return j+'j '+(m||0)+'m';return m+'m'}
async function dash(){
const s=Sess.get();
const[ps,ms,hs]=await Promise.all([
Quota.cached('paket_rilis',60000,()=>db.collection('paket').where('status','==','rilis').get().then(sn=>sn.docs.map(d=>({id:d.id,...d.data()})))),
Quota.cached('mapel',600000,()=>mapelList()),
Quota.cached('hasil_'+s.id,30000,()=>db.collection('hasil').where('siswaId','==',s.id).get().then(sn=>sn.docs.map(d=>({id:d.id,...d.data()}))))]);
ps.forEach(p=>{if(!p.jenis)p.jenis=p.mode==='latihan'?'latihan':'tka'});
const mn={};ms.forEach(m=>mn[m.id]=m.nama);
const best={},count={};hs.forEach(h=>{if(!(h.paketId in best)||h.skor>best[h.paketId])best[h.paketId]=h.skor;count[h.paketId]=(count[h.paketId]||0)+1});
const kelasku=(s.kelas||'').trim().toLowerCase();
const avail=ps.filter(p=>p.kelas==='ALL'||!p.kelas||String(p.kelas).split(',').map(x=>x.trim().toLowerCase()).includes(kelasku));
const now=Date.now();
const aktif=avail.filter(p=>{const st=statusPaket(p);if(!st.aktif)return false;const run=localStorage.getItem('je_run_'+p.id+'_'+s.id);if(run)return true;const maxP=p.maxPercobaan||1,perc=count[p.id]||0;return !((!p.bolehUlang)&&perc>=maxP)}).sort((a,b)=>{const sa=statusPaket(a).sisa||Infinity,sb=statusPaket(b).sisa||Infinity;return sa-sb});
if(navigator.onLine){aktif.forEach(function(p){db.collection('paket').doc(p.id).collection('soal').get().catch(function(){})});avail.filter(function(p){return aktif.indexOf(p)<0}).slice(0,10).forEach(function(p){db.collection('paket').doc(p.id).collection('soal').get().catch(function(){})})}
let plMap={},guMap={};
    try{const pls=await Quota.cached('pelaks_all',60000,()=>db.collection('pelaksanaan').get().then(sn=>sn.docs.map(d=>({id:d.id,...d.data()}))));pls.forEach(x=>{plMap[x.paketId]=x})}catch(e){}
    try{const gus=await Quota.cached('users_guru',300000,()=>db.collection('users').where('role','==','guru').get().then(sn=>sn.docs.map(d=>({id:d.id,...d.data()}))));gus.forEach(x=>{guMap[x.id]=x.nama})}catch(e){}
    const fmtJam=ts=>{if(!ts)return'';const d=new Date(ts);const q=n=>String(n).padStart(2,'0');return q(d.getHours())+'.'+q(d.getMinutes())};
    const sdExtra=p=>{const pl=plMap[p.id];let h='';const b=(pl&&pl.bukaAt)||p.bukaAt,t=(pl&&pl.tutupAt)||p.tutupAt;if(b)h+='<span class="chip">'+I('clock',13)+' '+tgl(b)+' s/d '+(t?fmtJam(t):'-')+'</span>';if(pl&&(pl.pengawas||[]).length)h+='<span class="chip">'+I('user',13)+' Pengawas: '+esc(pl.pengawas.map(id=>guMap[id]||id).join(', '))+'</span>';if(pl&&pl.ruang)h+='<span class="chip">'+I('home',13)+' Ruang '+esc(pl.ruang)+'</span>';if(pl&&pl.ket)h+='<span class="chip">'+I('info',13)+' '+esc(pl.ket)+'</span>';return h};
    const aktifHtml=aktif.length?('<div class="sd-aktif"><div class="sd-aktif-h">'+I('play',18)+' Ujian Aktif — bisa dikerjakan sekarang <span class="badge b-pri">'+aktif.length+'</span></div>'+aktif.map(p=>{const info=jenisInfo(p.jenis),st=statusPaket(p),run=localStorage.getItem('je_run_'+p.id+'_'+s.id);return '<div class="card sd-exam"><div class="row spread"><b>'+esc(p.judul)+'</b><span class="badge '+info.warna+'">'+I(info.icon,13)+' '+info.label+'</span></div><div class="pmeta"><span class="chip">'+esc(mn[p.mapel]||p.mapel)+'</span><span class="chip">'+I('list',13)+' '+(p.jumlahSoal||0)+' soal</span>'+(info.timer?'<span class="chip">'+I('clock',13)+' '+(p.durasi||30)+' mnt</span>':'')+(st.sisa?'<span class="chip tx-err">'+I('clock',13)+' sisa '+sisaStr(st.sisa)+'</span>':'')+(p.tenggatAt?'<span class="chip">tenggat '+tgl(p.tenggatAt)+'</span>':'')+sdExtra(p)+'</div><a class="btn pri block" href="#/ujian/'+p.id+'">'+I('play')+' '+(run?'Lanjutkan Ujian':'Mulai Sekarang')+'</a></div>'}).join('')+'</div>'):'';
$('#view').innerHTML=(window.__maintenance?'<div class="card err">'+I('alert')+' Mode maintenance aktif.</div>':'')+aktifHtml+'<div id="dList"></div>';
let curJ=JENIS_ORDER.find(j=>avail.some(p=>p.jenis===j))||'tka';
const markActive=()=>{$$('#dTabs .tab').forEach(b=>b.classList.toggle('on',b.dataset.j===curJ))};
const draw=()=>{markActive();const mf='',q='';const rows=avail.filter(p=>statusPaket(p).label!=='Selesai'&&aktif.indexOf(p)<0&&(!mf||p.mapel===mf)&&(!q||(p.judul||'').toLowerCase().includes(q)));if(!rows.length){$('#dList').innerHTML='<div class="card empty">Aktifitas belum tersedia.</div>';return}const now=Date.now();$('#dList').innerHTML=rows.map(p=>{const stat=statusPaket(p),info=jenisInfo(p.jenis);const percobaan=count[p.id]||0;const maxP=p.maxPercobaan||1;const habis=!p.bolehUlang&&percobaan>=maxP;const run=localStorage.getItem('je_run_'+p.id+'_'+s.id);let meta='<div class="pmeta"><span class="badge '+info.warna+'">'+I(info.icon,14)+' '+info.label+'</span><span class="chip">'+esc(mn[p.mapel]||p.mapel)+'</span><span class="chip">'+I('list',14)+' '+(p.jumlahSoal||0)+'</span>';if(info.timer)meta+='<span class="chip">'+I('clock',14)+' '+(p.durasi||30)+' mnt</span>';if(p.tenggatAt)meta+='<span class="chip'+(now>p.tenggatAt?' tx-err':'')+'">tenggat '+tgl(p.tenggatAt)+'</span>';if(stat.sisa>0)meta+='<span class="chip">'+I('clock',14)+' '+sisaStr(stat.sisa)+' lagi</span>';if(p.bolehUlang||maxP>1)meta+='<span class="chip">'+percobaan+'/'+(maxP>=99?'∞':maxP)+'</span>';if(p.id in best)meta+='<span class="badge b-pri">Terbaik: '+best[p.id]+'</span>';meta+='</div>';let btn='';if(!stat.aktif&&!stat.sisa)btn='<span class="badge b-err">'+stat.label+'</span>';else if(habis&&!run)btn='<span class="badge b-err">Sudah selesai</span>';else if(run)btn='<a class="btn pri" href="#/ujian/'+p.id+'">'+I('play')+' Lanjutkan</a>';else btn='<a class="btn pri" href="#/ujian/'+p.id+'">'+I('play')+' '+(p.id in best?'Ulangi':'Mulai')+'</a>';return '<div class="card pcard paket-card"><div class="row spread"><b>'+esc(p.judul)+'</b><span class="badge '+stat.cls+'">'+stat.label+'</span></div>'+meta+'<div class="row">'+btn+'</div></div>'}).join('')};
draw()}
async function mulai(id){
if(!id){location.hash='#/dashboard';return}
if(window.__maintenance){toast('Mode maintenance aktif','warn');return}
const s=Sess.get();
const d=await db.collection('paket').doc(id).get();
if(!d.exists||d.data().status!=='rilis'){toast('Paket tidak tersedia','err');location.hash='#/dashboard';return}
const paket={id:d.id,...d.data()};if(!paket.jenis)paket.jenis=paket.mode==='latihan'?'latihan':'tka';
if(!(typeof paket.urut==='number'&&paket.urut>0)&&window.__jeEnsureUrut){const u=await window.__jeEnsureUrut(id);if(u)paket.urut=u}
try{const m=await db.collection('mapel').doc(paket.mapel).get();if(m.exists)paket.mapelNama=m.data().nama}catch(e){}
const info=jenisInfo(paket.jenis),now=Date.now();
if(info.jendela){if(paket.bukaAt&&now<paket.bukaAt){toast('Ujian dibuka '+tgl(paket.bukaAt),'warn');location.hash='#/dashboard';return}if(paket.tutupAt&&now>paket.tutupAt){toast('Ujian sudah ditutup','warn');location.hash='#/dashboard';return}}
if(info.tenggat&&paket.tenggatAt&&now>paket.tenggatAt&&!localStorage.getItem('je_run_'+id+'_'+s.id)){const lanjut=await confirmBox('Tenggat sudah lewat. Tetap lanjutkan?','Ya, lanjut',{title:'Tenggat Lewat',icon:'alert'});if(!lanjut){location.hash='#/dashboard';return}}
const hasRun=!!localStorage.getItem('je_run_'+id+'_'+s.id);
let pernah=false,hs=null;
if(localStorage.getItem(KONF_KEY(s.id,id)))pernah=true;
if(!pernah){hs=await db.collection('hasil').where('siswaId','==',s.id).where('paketId','==',id).get();pernah=!hs.empty}
if(!paket.bolehUlang&&!hasRun&&pernah){const max=paket.maxPercobaan||1;if(max<99){const c=hs?hs.size:await countAtt(s.id,id);if(c>=max){toast('Maks '+max+' percobaan sudah dicapai','warn');location.hash='#/dashboard';return}}}
if(!pernah&&!hasRun){await loadProf(s.id);return konfirmasi(paket)}
await startExam(paket)}
async function startExam(paket){try{const sn=await db.collection('paket').doc(paket.id).collection('soal').get();const soal=sn.docs.map(x=>({id:x.id,...x.data()})).sort((a,b)=>(a.no||0)-(b.no||0));if(!soal.length){toast('Paket belum punya soal','err');location.hash='#/dashboard';return}Exam.start(paket,soal,{})}catch(e){if(!navigator.onLine)toast('Soal belum terunduh. Hubungkan internet untuk memuat pertama kali.','err');else toast('Gagal memuat soal','err');location.hash='#/dashboard'}}
async function konfirmasi(paket){
UI.full(true);
const s=Sess.get();
await loadProf(s.id);
const att=await countAtt(s.id,paket.id);
const urut=(typeof paket.urut==='number'&&paket.urut>0)?paket.urut:(att+1);
let token=tokPrefix(paket.jenis)+pad4(urut);
const hasProf=!!(PROF.tglLahir&&PROF.gender);
const now=new Date(),maxY=now.getFullYear()-3,minY=1950;
const bulan=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const opt=(arr,ph)=>'<option value="">'+ph+'</option>'+arr.map(x=>'<option value="'+esc(x.v??x)+'">'+esc(x.t??x)+'</option>').join('');
const days=Array.from({length:31},(_,i)=>i+1),years=Array.from({length:maxY-minY+1},(_,i)=>maxY-i);
const info=jenisInfo(paket.jenis);
const st=await appSettings();let logoHtml=I('logo',26);try{const bb=JSON.parse(localStorage.getItem('je_brand')||'{}');const lg=String(bb.headerLogo||bb.logoInstansi||bb.logoJagat||'').trim();if(lg)logoHtml=(lg.indexOf('<svg')===0)?lg:'<img src="'+lg+'" alt="" style="width:34px;height:34px;object-fit:contain">'}catch(e){}
                        $('#view').innerHTML='<div class="konf"><div class="konf-hero"><span class="kh-ic">'+logoHtml+'</span><div><b>'+esc(st.namaLembaga||'JagatExam')+'</b><span>Tahun Ajaran: '+esc(st.tahunAjaran||'-')+' • '+esc(st.namaUjian||info.label)+'</span></div></div>'+
'<div class="card konf-petunjuk"><h3>'+I('info',18)+' Petunjuk Umum</h3><ol class="petunjuk-list"><li>Bacalah Basmalah sebelum mengerjakan soal.</li><li>Cek dan sesuaikan data Nama, Tanggal lahir dan jenis kelamin.</li><li>Masukkan Token Ujian yang tertera di bawah: klik Salin lalu tempel (Ctrl+V) ke input token.</li><li>Gunakanlah waktu semaksimal mungkin untuk mengerjakan soal.</li><li>Periksalah kembali pekerjaanmu dengan teliti sebelum dikirim.</li></ol></div>'+'<div class="token-card"><div><div class="token-lbl">Token ujian (paket ke-'+urut+')</div><div class="token-val" id="kToken">'+token+'</div></div><div class="row" style="margin-left:auto"><button class="btn ghost" id="kCopy">'+I('copy',16)+' Salin</button><button class="btn ghost" id="kRefresh">'+I('refresh',16)+' Refresh</button></div></div>'+
'<div class="card"><h2 style="margin-bottom:10px">Konfirmasi Data Peserta</h2>'+
'<div class="konf-row"><span>Username</span><b class="mono">'+esc(s.id)+'</b></div>'+
'<div class="konf-row"><span>Nama Akun</span><b>'+esc(s.nama)+'</b></div>'+
'<div class="konf-row"><span>Kelas</span><b>'+esc(s.kelas||'-')+'</b></div>'+
'<div class="konf-row"><span>Jenis</span><b><span class="badge '+info.warna+'">'+info.label+'</span></b></div>'+
'<div class="konf-row"><span>Paket</span><b>'+esc(paket.judul)+'</b></div>'+
(paket.tenggatAt?'<div class="konf-row"><span>Tenggat</span><b>'+tgl(paket.tenggatAt)+'</b></div>':'')+
(paket.bukaAt?'<div class="konf-row"><span>Dibuka</span><b>'+tgl(paket.bukaAt)+'</b></div>':'')+
(paket.tutupAt?'<div class="konf-row"><span>Ditutup</span><b>'+tgl(paket.tutupAt)+'</b></div>':'')+
(info.timer?'<div class="konf-row"><span>Durasi</span><b>'+(paket.durasi||30)+' menit</b></div>':'')+
'<div class="konf-row" id="je-konf-nis"><span>NIS</span><b class="mono">'+esc(PROF.nis||'-')+'</b></div>'+'<div class="konf-row"><span>NISN</span><b class="mono">'+esc(PROF.nisn||'-')+'</b></div>'+'<div class="konf-row"><span>Tempat, Tgl Lahir</span><b>'+esc(formatTglLahir(PROF))+'</b></div>'+'<div class="konf-row"><span>Jenis Kelamin</span><b>'+esc(PROF.gender||'-')+'</b></div>'+'<form id="fKonf" style="margin-top:14px"><label class="field"><span>Nama Peserta</span><input class="input" id="kNama" value="'+esc(s.nama)+'" required></label>'+
'<label class="field"><span>Jenis Kelamin</span><select class="input" id="kGender"><option value="">— pilih —</option><option>Laki-laki</option><option>Perempuan</option></select></label>'+
'<label class="field"><span>Tanggal Lahir</span><div class="dob"><select class="input" id="kDay" required>'+opt(days,'Hari')+'</select><select class="input" id="kMonth" required>'+opt(bulan.map((b,i)=>({v:i+1,t:b})),'Bulan')+'</select><select class="input" id="kYear" required>'+opt(years,'Tahun')+'</select></div></label>'+
'<label class="field"><span>Ketik ulang token</span><input class="input mono" id="kTokenIn" autocapitalize="characters" spellcheck="false" placeholder="Contoh: '+token+'" required></label>'+
'<p class="mut" id="kProfNote" style="margin-top:6px"></p>'+
'<div id="kErr" class="card err" hidden></div><button class="btn pri block" id="kSubmit" disabled>'+I('play')+' Submit & Mulai</button>'+
'<p class="konf-note">Data peserta disimpan bersama hasil.</p></form></div></div>';
if(PROF.gender){const g=document.getElementById('kGender');if(g)g.value=PROF.gender}
if(PROF.tglLahir){const pp=String(PROF.tglLahir).split('-');const yEl=document.getElementById('kYear'),mEl=document.getElementById('kMonth'),dEl=document.getElementById('kDay');if(yEl)yEl.value=+pp[0]||'';if(mEl)mEl.value=+pp[1]||'';if(dEl)dEl.value=+pp[2]||''}
const pn=document.getElementById('kProfNote');
if(pn)pn.innerHTML=hasProf?('Verifikasi aktif: data harus sama dengan profil <b>'+esc(PROF.tglLahir)+' • '+esc(PROF.gender)+'</b>. Ubah lewat menu Profil → Data Peserta.'):'Konfirmasi pertama: tanggal lahir & jenis kelamin ini akan disimpan sebagai profil Anda.';
const validDate=()=>{const d=+$('#kDay').value,m=+$('#kMonth').value,y=+$('#kYear').value;if(!d||!m||!y)return false;const dt=new Date(y,m-1,d);return dt.getFullYear()===y&&dt.getMonth()===m-1&&dt.getDate()===d};
const enteredTgl=()=>{const d=+$('#kDay').value,m=+$('#kMonth').value,y=+$('#kYear').value;return (d&&m&&y)?tglStr(y,m,d):''};
const check=()=>{
const nama=$('#kNama').value.trim(),tin=$('#kTokenIn').value.trim().toUpperCase();
const et=enteredTgl(),eg=$('#kGender').value;
const err=[];
if(!nama)err.push('Nama wajib');
if(!validDate())err.push('Tanggal lahir tidak valid');
if(!eg)err.push('Jenis kelamin wajib');
if(hasProf){
if(et&&et!==PROF.tglLahir)err.push('Tanggal lahir tidak sesuai profil ('+PROF.tglLahir+')');
if(eg&&eg!==PROF.gender)err.push('Jenis kelamin tidak sesuai profil ('+PROF.gender+')');
}
if(tin&&tin!==token)err.push('Token tidak cocok');
const okMatch=!hasProf||(et===PROF.tglLahir&&eg===PROF.gender);
$('#kSubmit').disabled=!(nama.length>=2&&validDate()&&eg&&tin===token&&okMatch);
const e=$('#kErr');e.hidden=!err.length;e.innerHTML=err.length?I('alert',16)+' '+err.join(' • '):'';
};
['kNama','kGender','kDay','kMonth','kYear','kTokenIn'].forEach(id=>{const el=document.getElementById(id);el.oninput=check;el.onchange=check});
$('#kTokenIn').oninput=()=>{const el=$('#kTokenIn');el.value=el.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12);check()};
$('#kCopy').onclick=()=>copyText(token);
$('#kRefresh').onclick=()=>{token=tokPrefix(paket.jenis)+pad4(urut);$('#kToken').textContent=token;$('#kTokenIn').value='';$('#kTokenIn').placeholder='Contoh: '+token;check();toast('Token = nomor urut paket (ke-'+urut+')')};

$('#fKonf').onsubmit=async e=>{
e.preventDefault();check();if($('#kSubmit').disabled)return;
const y=+$('#kYear').value,m=+$('#kMonth').value,d=+$('#kDay').value;const tgl=tglStr(y,m,d);const gd=$('#kGender').value;
if(!hasProf){try{await db.collection('users').doc(s.id).update({tglLahir:tgl,gender:gd,updatedAt:Date.now()});PROF.tglLahir=tgl;PROF.gender=gd}catch(er){}}
localStorage.setItem(KONF_KEY(s.id,paket.id),JSON.stringify({nama:$('#kNama').value.trim(),gender:gd,tglLahir:tgl,token,at:Date.now(),_je_nis:PROF.nis||'',_je_nisn:PROF.nisn||'',_je_tpl:PROF.tempatLahir||''}));
toast('Data peserta terkonfirmasi ✓');await startExam(paket);
};
check();
}
async function riwayat(){const s=Sess.get();const hs=await Quota.cached('hasil_'+s.id,30000,()=>db.collection('hasil').where('siswaId','==',s.id).get().then(sn=>sn.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0))));hs.forEach(h=>{if(!h.jenis){h.jenis=h.mode==='latihan'?'latihan':'tka'}});const byJenis={};hs.forEach(h=>{(byJenis[h.jenis]=byJenis[h.jenis]||[]).push(h)});const byMapel={};hs.forEach(h=>{const k=h.mapelNama||h.mapel||'Lainnya';(byMapel[k]=byMapel[k]||[]).push(h.skor||0)});const tren=Object.keys(byMapel).map(k=>{const a=byMapel[k];return{mapel:k,avg:Math.round(a.reduce((x,y)=>x+y,0)/a.length*10)/10}}).sort((a,b)=>b.avg-a.avg);const sections=JENIS_ORDER.map(j=>{const list=byJenis[j]||[];const info=jenisInfo(j);return{j,info,list}}).filter(x=>x.list.length);$('#view').innerHTML='<h1 class="ptitle">Riwayat Ujian</h1>'+(tren.length?'<div class="card"><h3>'+I('chart')+' Rata-rata per Mapel</h3><div class="tren">'+tren.map(t=>'<div class="tren-row"><span>'+esc(t.mapel)+'</span><div class="tren-bar"><i style="width:'+Math.min(100,t.avg)+'%"></i></div><b>'+t.avg+'</b></div>').join('')+'</div></div>':'')+(hs.length?sections.map(({j,info,list})=>'<div class="card"><h3>'+I(info.icon,18)+' '+info.label+' ('+list.length+')</h3>'+list.map(h=>'<div class="pcard" style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row spread"><b>'+esc(h.judul)+'</b><span class="badge '+((h.skor||0)>=75?'b-ok':'b-warn')+'">'+(h.skor||0)+'</span></div><div class="pmeta"><span class="chip">'+tgl(h.createdAt||0)+'</span><span class="chip">'+I('check',14)+' '+(h.benar||0)+' benar</span><span class="chip">'+I('clock',14)+' '+clock(h.detik||0)+'</span></div><div class="row"><a class="btn ghost" href="#/hasil/'+h.id+'">'+I('eye')+' Detail</a></div></div>').join('')+'</div>').join(''):'<div class="card empty">Belum ada riwayat.</div>')}
async function profil(){
const p=Prefs.get(),s=Sess.get(),st=await appSettings(),min=st.pinMin||4;
await loadProf(s.id);
$('#view').innerHTML='<h1 class="ptitle">Profil & Preferensi</h1><div class="card"><div class="prow">'+I('user',28)+'<div><b>'+esc(s.nama)+'</b><div class="mut">'+esc(s.id)+' • siswa'+(s.kelas?' • '+esc(s.kelas):'')+'</div></div></div></div>'+
'<div class="card"><h3>'+I('user')+' Data Peserta</h3><p class="mut" style="margin:-4px 0 8px">Dipakai untuk verifikasi saat konfirmasi ujian. Harus diisi benar.</p><div class="grid2"><label class="field"><span>Tempat Lahir</span><input class="input" id="pfTempat" value="'+esc(PROF.tempatLahir||'')+'" placeholder="mis. Tuban"></label><label class="field"><span>Tanggal Lahir</span><input class="input" id="pfTgl" type="date" value="'+esc(PROF.tglLahir||'')+'"></label><label class="field"><span>Jenis Kelamin</span><select class="input" id="pfGender"><option value="">— pilih —</option><option'+((PROF.gender||'')==='Laki-laki'?' selected':'')+'>Laki-laki</option><option'+((PROF.gender||'')==='Perempuan'?' selected':'')+'>Perempuan</option></select></label></div><div class="grid2" style="margin-top:8px"><label class="field"><span>NIS</span><input class="input" value="'+esc(PROF.nis||'-')+'" disabled></label><label class="field"><span>NISN</span><input class="input" value="'+esc(PROF.nisn||'-')+'" disabled></label></div><p class="mut" style="font-size:11px;margin-top:4px">NIS/NISN hanya bisa diubah oleh admin/operator.</p>'+'<div class="konf-row" id="je-profil-tpl" style="margin-top:10px"><span>Tempat, Tgl Lahir</span><b>'+esc(formatTglLahir(PROF))+'</b></div>'+'<div class="konf-row"><span>NIS</span><b class="mono">'+esc(PROF.nis||'-')+'</b></div>'+'<div class="konf-row"><span>NISN</span><b class="mono">'+esc(PROF.nisn||'-')+'</b></div>'+'<button class="btn pri" id="pfDataSave">'+I('save')+' Simpan Data Peserta</button></div>'+
'<div class="card"><h3>'+I('cog')+' Tampilan & Suara</h3><div class="grid2"><label class="field"><span>Tema</span><select class="input" id="pfTheme"><option value="auto"'+((p.theme||'auto')==='auto'?' selected':'')+'>Otomatis</option><option value="light"'+(p.theme==='light'?' selected':'')+'>Terang</option><option value="dark"'+(p.theme==='dark'?' selected':'')+'>Gelap</option></select></label><label class="field"><span>Font soal</span><select class="input" id="pfFont"><option value="14"'+(Prefs.font()===14?' selected':'')+'>Kecil</option><option value="16"'+(Prefs.font()===16?' selected':'')+'>Sedang</option><option value="19"'+(Prefs.font()===19?' selected':'')+'>Besar</option></select></label></div><label class="row"><input type="checkbox" id="pfSfx"'+(p.sfx!==false?' checked':'')+'> Aktifkan SFX</label><div class="row" style="margin-top:8px"><button class="btn ghost" id="pfTest">'+I('volume')+' Tes Suara</button></div></div>'+
'<div class="card"><h3>'+I('key')+' Ganti PIN</h3><form id="fPin"><label class="field"><span>PIN lama</span><input class="input" id="pOld" type="password" inputmode="numeric" required></label><label class="field"><span>PIN baru ('+min+'–8 digit)</span><input class="input" id="pNew" type="password" inputmode="numeric" required></label><button class="btn pri">'+I('save')+' Simpan</button></form></div><button class="btn danger block" id="btnOut">'+I('logout')+' Keluar</button>';
const ds=document.getElementById('pfDataSave');
if(ds)ds.onclick=async()=>{const tgl=document.getElementById('pfTgl').value,gd=document.getElementById('pfGender').value,tp=document.getElementById('pfTempat').value.trim();if(!tgl)return toast('Isi tanggal lahir','err');if(!gd)return toast('Pilih jenis kelamin','err');try{await db.collection('users').doc(s.id).update({tglLahir:tgl,gender:gd,tempatLahir:tp,updatedAt:Date.now()});PROF.tglLahir=tgl;PROF.gender=gd;PROF.tempatLahir=tp;toast('Data peserta tersimpan')}catch(er){toast(er.message||'Gagal simpan','err')}};
$('#pfTheme').onchange=e=>Prefs.set({theme:e.target.value});
$('#pfFont').onchange=e=>Prefs.set({font:+e.target.value});
$('#pfSfx').onchange=e=>Prefs.set({sfx:e.target.checked});
$('#pfTest').onclick=()=>{Prefs.set({sfx:true});$('#pfSfx').checked=true;Prefs.beep('finish',{sfx:true});toast('Tes suara diputar')};
try{const ssc=await statusSistemCard();{const t=$('#btnOut')||$('#view');t.insertAdjacentHTML($('#btnOut')?'beforebegin':'beforeend',ssc)}if(window.u1CardHtml){const uh=window.u1CardHtml('siswa');{const t=$('#btnOut')||$('#view');t.insertAdjacentHTML($('#btnOut')?'beforebegin':'beforeend',uh)}if(window.u1Bind)window.u1Bind()}const upd=()=>{const c=$('#netCell');if(c)c.innerHTML='<span class="sdot '+(navigator.onLine?'on':'off')+'"></span>'+(navigator.onLine?'online':'offline')};window.ononline=upd;window.onoffline=upd;}catch(e){}
                                          $('#btnOut').onclick=async()=>{if(await confirmBox('Keluar dari akun?','Keluar',{title:'Keluar',icon:'logout'}))logout()};
$('#fPin').onsubmit=async e=>{e.preventDefault();const nw=$('#pNew').value;if(!validPinLen(nw,min))return toast('PIN harus '+min+'–8 digit','err');const ref=db.collection('users').doc(s.id),d=await ref.get(),u=d.data();if(hashPin(u.salt,$('#pOld').value)!==u.pinHash)return toast('PIN lama salah','err');const salt=randHex(8);await ref.update({salt,pinHash:hashPin(salt,nw)});toast('PIN berhasil diganti');e.target.reset()};
}
Router.init('siswa',{login:()=>loginView('siswa','Panel Siswa'),dashboard:dash,ujian:id=>mulai(id),hasil:id=>lihatHasil(id,'#/dashboard'),riwayat,profil});
