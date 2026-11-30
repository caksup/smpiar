// JagatExam OPERATOR (J4b) — panel o/. Global-based. Operasional penuh kecuali admin/engine/akses.
//==JEG-OPERATOR==
UI.shell([{r:'dashboard',i:'home',t:'Beranda'},{r:'aktivitas',i:'clock',t:'Aktivitas'},{r:'paket',i:'layers',t:'Paket'},{r:'bank',i:'book',t:'Bank'},{r:'users',i:'users',t:'Users'},{r:'menu',i:'menu',t:'Menu'}],'Panel Operator');
async function odash(){
const pk=await Quota.cached('op_paket_all',60000,()=>db.collection('paket').get().then(sn=>sn.docs.map(d=>({id:d.id,...d.data()}))));
const hs=await Quota.cached('op_hasil_recent',60000,()=>db.collection('hasil').limit(200).get().then(sn=>sn.docs.map(d=>{const x=d.data();return{createdAt:x.createdAt||0,nama:x.nama||'',judul:x.judul||'',skor:x.skor||0}})));
const us=await Quota.cached('op_users',60000,()=>db.collection('users').get().then(sn=>sn.docs.map(d=>({id:d.id,...d.data()}))));
const rilis=(pk||[]).filter(p=>p.status==='rilis').length;
const nGuru=(us||[]).filter(u=>u.role==='guru').length;
const nSis=(us||[]).filter(u=>u.role==='siswa').length;
const nOp=(us||[]).filter(u=>u.role==='operator').length;
const recent=(hs||[]).slice().sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).slice(0,5);
const s=Sess.get();
const can=(r)=>!window.Access||Access.allowed(s.role,r);
const btn=(r,ic,lb,cls)=>can(r)?'<a class="btn '+(cls||'ghost')+'" href="#/'+r+'">'+I(ic,16)+' '+lb+'</a>':'';
$('#view').innerHTML='<div class="row" style="margin-bottom:12px;flex-wrap:wrap">'+btn('paket','layers','Paket','pri')+btn('bank','copy','Bank')+btn('hasil','chart','Hasil')+btn('rekap','award','Rekap')+btn('rtm','clock','RTM')+btn('mapel','flag','Mapel')+btn('uji','code','Uji Parser')+btn('lembaga','info','Lembaga')+'</div>'+
'<div class="dashgrid"><div class="stat">'+I('layers')+'<b>'+(pk||[]).length+'</b><span>Paket</span></div><div class="stat">'+I('check')+'<b>'+rilis+'</b><span>Rilis</span></div><div class="stat">'+I('users')+'<b>'+nGuru+'</b><span>Guru</span></div><div class="stat">'+I('user')+'<b>'+nSis+'</b><span>Siswa</span></div></div>'+
'<div class="card"><h3>'+I('users')+' Akun Operator</h3><p class="mut">Jumlah: <b>'+nOp+'</b>.</p><div class="row">'+btn('operator','users','Kelola Operator','pri')+'</div></div>'+
'<div class="card"><h3>'+I('chart')+' Hasil Terbaru</h3><div class="tblwrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Nama</th><th>Paket</th><th>Skor</th></tr></thead><tbody>'+(recent.map(h=>'<tr><td>'+tgl(h.createdAt||0)+'</td><td>'+esc(h.nama||'')+'</td><td>'+esc(h.judul||'')+'</td><td><b>'+h.skor+'</b></td></tr>').join('')||'<tr><td colspan="4" class="empty">Belum ada hasil.</td></tr>')+'</tbody></table></div></div>';
if(window.Policy&&Policy.paint)Policy.paint();
if(window.Brand&&Brand.apply)Brand.apply();
}
async function lembagaView(){
const d=await db.collection('settings').doc('app').get();const st=d.exists?d.data():{};
$('#view').innerHTML='<h1 class="ptitle">'+I('info',22)+' Identitas Lembaga</h1>'+
'<div class="card"><form id="fLemb"><label class="field"><span>Nama Lembaga</span><input class="input" id="lbNama" value="'+esc(st.namaLembaga||'')+'"></label><div class="grid2"><label class="field"><span>Tagline</span><input class="input" id="lbTag" value="'+esc(st.tagline||'')+'" placeholder="Belajar Terarah, Hasil Terukur"></label><label class="field"><span>Tahun Ajaran</span><input class="input" id="lbTA" value="'+esc(st.tahunAjaran||'')+'" placeholder="2026/2027"></label></div><label class="field"><span>Alamat</span><input class="input" id="lbAlamat" value="'+esc(st.alamat||'')+'"></label><label class="field"><span>URL Logo Lembaga</span><input class="input" id="lbLogo" value="'+esc(st.logoInstansiUrl||'')+'" placeholder="https://…/logo-lembaga.png"></label><div class="jb-prev" id="lbPrev"></div><p class="mut" style="font-size:12px;margin:-4px 0 10px">Hanya identitas lembaga. Pengaturan engine (sesi, PIN, media, maintenance, logo pemilik) tetap di pengelola sistem.</p><button class="btn pri">'+I('save')+' Simpan</button></form></div>';
const pv=()=>{const w=$('#lbPrev');if(!w)return;w.innerHTML='';const u=$('#lbLogo').value.trim();const d2=document.createElement('div');d2.className='jb-logo';if(u){const im=document.createElement('img');im.src=u;im.alt='';im.onerror=()=>{d2.innerHTML='';d2.textContent='LEMBAGA'};d2.appendChild(im)}else d2.textContent='LEMBAGA';w.appendChild(d2)};
$('#lbLogo').oninput=debounce(pv,300);pv();
$('#fLemb').onsubmit=async e=>{e.preventDefault();
const nama=$('#lbNama').value.trim();if(nama.length<2)return toast('Nama lembaga minimal 2 karakter','err');
await db.collection('settings').doc('app').set({namaLembaga:nama,tagline:$('#lbTag').value.trim(),tahunAjaran:$('#lbTA').value.trim(),alamat:$('#lbAlamat').value.trim(),logoInstansiUrl:$('#lbLogo').value.trim(),updatedAt:Date.now()},{merge:true});
clearSetCache();if(window.Policy&&Policy.load)await Policy.load();if(window.Brand&&Brand.refresh)await Brand.refresh();toast('Identitas lembaga disimpan')};
}
function omenuView(){
const s=Sess.get();
const items=[
                                            ['users','users','Users (Guru, Siswa, Operator)'],
                                            ['paket','layers','Paket Soal'],
                                            ['bank','copy','Bank Soal'],
                                            ['hasil','chart','Hasil Ujian'],
                                            ['analisis','search','Analisis Butir'],
                                            ['rekap','award','Rekap & Raport'],
                                            ['rtm','clock','RTM Monitor'],
                                            ['uji','code','Uji Parser'],
['bantuan','book','Panduan Parse Soal'],
                                            ['mapel','flag','Mata Pelajaran'],
                                            ['lembaga','info','Identitas Lembaga'],
                                            ['backup','download','Backup & Data'],
                                            ['akses','lock','Akses Pengguna'],
                                            ['profil','user','Profil & PIN']
                                            ]
const visible=items.filter(x=>!window.Access||Access.allowed(s.role,x[0]));
$('#view').innerHTML='<h1 class="ptitle">Menu</h1><div class="card menu-list">'+visible.map(x=>'<a href="#/'+x[0]+'">'+I(x[1])+x[2]+'</a>').join('')+'</div><button class="btn danger block" id="omOut">'+I('logout')+' Keluar</button>';
$('#omOut').onclick=async()=>{if(await confirmBox('Keluar dari akun?','Keluar'))logout()};
}
function jeRtm(all){var f=(typeof window.rtmView==='function')?window.rtmView:(typeof window.__rtmView==='function'?window.__rtmView:null);if(f)return f(all);var v=document.getElementById('view');if(v)v.innerHTML='<div class="card err">'+I('alert',16)+' Modul RTM belum termuat pada panel ini. Muat ulang halaman.</div>';}
async function usersHub(role){
                                                  role=role||'guru';
                                                  await usersView(role);
                                                  var v=document.getElementById('view');if(!v)return;
                                                  var bar=document.createElement('div');bar.className='card';bar.id='uhBar';bar.style.marginBottom='12px';
                                                  var tabs=[['guru','Guru','users'],['siswa','Siswa','user'],['operator','Operator','users']];
                                                  bar.innerHTML='<div class="row" style="gap:8px;flex-wrap:wrap">'+tabs.map(function(x){return '<button type="button" class="btn '+(x[0]===role?'pri':'ghost')+'" data-u="'+x[0]+'">'+I(x[2],16)+' '+x[1]+'</button>'}).join('')+'</div>';
                                                  v.insertBefore(bar,v.firstChild);
                                                  var bs=bar.querySelectorAll('[data-u]');
                                                  for(var i=0;i<bs.length;i++){bs[i].onclick=function(){usersHub(this.dataset.u)}}
                                                  }
                                                  function aktTabsHtml(cur){var t=[['rtm','RTM'],['jadwal','Jadwal'],['pelaksanaan','Pelaksanaan']];return '<div class="card" id="aktTabs" style="margin-bottom:12px"><div class="row" style="gap:8px;flex-wrap:wrap">'+t.map(function(x){return '<button type="button" class="btn '+(x[0]===cur?'pri':'ghost')+'" data-akt="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div></div>';}
                                                                                                                                                                                                                                                                                                                                                                                        function aktWire(){var bs=document.querySelectorAll('[data-akt]');for(var i=0;i<bs.length;i++){bs[i].onclick=function(){aktivitasView(this.dataset.akt)}};}
                                                                                                                                                                                                                                                                                                                                                                                        function aktPrepend(cur){var v=document.getElementById('view');if(!v)return;var tmp=document.createElement('div');tmp.innerHTML=aktTabsHtml(cur);var bar=tmp.firstChild;if(bar)v.insertBefore(bar,v.firstChild);aktWire();}
                                                                                                                                                                                                                                                                                                                                                                                        async function aktivitasView(tab){
                                                                                                                                                                                                                                                                                                                                                                                        tab=tab||'rtm';var s=Sess.get();
                                                                                                                                                                                                                                                                                                                                                                                        if(tab==='rtm'){await jeRtm(true);aktPrepend('rtm');return;}
                                                                                                                                                                                                                                                                                                                                                                                        var pl=[];try{var sn=await db.collection('pelaksanaan').get();pl=sn.docs.map(function(d){var o={id:d.id};var dd=d.data();for(var k in dd)o[k]=dd[k];return o})}catch(e){}
                                                                                                                                                                                                                                                                                                                                                                                        pl.sort(function(a,b){return(a.bukaAt||0)-(b.bukaAt||0)});
                                                                                                                                                                                                                                                                                                                                                                                        var pk=[];try{pk=await Quota.cached('paket_all',60000,function(){return db.collection('paket').where('status','==','rilis').get().then(function(x){return x.docs.map(function(d){var p={id:d.id};var dd=d.data();for(var k in dd)p[k]=dd[k];return p})})})}catch(e){}
                                                                                                                                                                                                                                                                                                                                                                                        var gu=[];try{var gsn=await db.collection('users').where('role','==','guru').get();gu=gsn.docs.map(function(d){var o={id:d.id};var dd=d.data();for(var k in dd)o[k]=dd[k];return o})}catch(e){}
                                                                                                                                                                                                                                                                                                                                                                                        var now=Date.now();
                                                                                                                                                                                                                                                                                                                                                                                        function stOf(p){if(!p.bukaAt||now<p.bukaAt)return{l:'Belum dibuka',c:'b-warn'};if(p.tutupAt&&now>p.tutupAt)return{l:'Selesai',c:'b-err'};return{l:'Berlangsung',c:'b-ok'}}
                                                                                                                                                                                                                                                                                                                                                                                        if(tab==='jadwal'){
var mn={};try{var ml=await mapelList();ml.forEach(function(m){mn[m.id]=m.nama})}catch(e){}
var pkById={};pk.forEach(function(p){pkById[p.id]=p});
var SHORTJ={tka:'TKA',uh:'UH',sts:'STS',us:'SAS',pr:'PR',latihan:'LATIHAN'};
var nd=new Date();var ty=nd.getFullYear(),tm=nd.getMonth(),td=nd.getDate();
function isToday(ts){if(!ts)return false;var d=new Date(ts);return d.getFullYear()===ty&&d.getMonth()===tm&&d.getDate()===td}
function jam(ts){if(!ts)return '-';var d=new Date(ts);var q=function(n){return String(n).padStart(2,'0')};return q(d.getHours())+'.'+q(d.getMinutes())}
function range(p){if(!p.bukaAt)return '-';var a=new Date(p.bukaAt);var same=p.tutupAt&&(new Date(p.tutupAt).getFullYear()===a.getFullYear()&&new Date(p.tutupAt).getMonth()===a.getMonth()&&new Date(p.tutupAt).getDate()===a.getDate());return tgl(p.bukaAt)+' s/d '+(same?jam(p.tutupAt):tgl(p.tutupAt))}
function pwNames(p){var ids=p.pengawas||[];if(!ids.length)return '-';return ids.map(function(id){for(var i=0;i<gu.length;i++)if(gu[i].id===id)return gu[i].nama;return id}).join(', ')}
function titleOf(p){var pkx=pkById[p.paketId]||{};var j=SHORTJ[pkx.jenis||'tka']||'';var base=((mn[p.mapel]||p.mapel||'')+' '+(p.kelas||'')+' '+j).trim();return p.judul||base||p.paketId}
var today=pl.filter(function(p){return isToday(p.bukaAt)}).sort(function(a,b){return (a.bukaAt||0)-(b.bukaAt||0)});
var dstr=nd.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
var todayHtml='<div class="card"><div class="row spread"><h3>'+I('clock',18)+' Jadwal Hari Ini</h3><span class="badge b-pri">'+esc(dstr)+'</span></div>'+
(today.length?'<div class="tblwrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Kelas</th><th>Ruang</th><th>Ujian / Mapel</th><th>Pengawas</th><th>RTM</th></tr></thead><tbody>'+today.map(function(p){var st=stOf(p);return '<tr><td><b>'+jam(p.bukaAt)+'–'+(p.tutupAt?jam(p.tutupAt):'-')+'</b><div class="mut">'+st.l+'</div></td><td>'+esc(p.kelas||'ALL')+'</td><td>'+esc(p.ruang||'-')+'</td><td><b>'+esc(titleOf(p))+'</b><div class="mut">'+esc((pkById[p.paketId]||{}).guruNama||'-')+'</div></td><td>'+esc(pwNames(p))+'</td><td>'+(p.rtmAktif?'<span class="badge b-ok">aktif</span>':'<span class="badge">off</span>')+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="mut">Tidak ada jadwal hari ini.</p>')+'</div>';
var pills=[['semua','Semua'],['langsung','Berlangsung'],['belum','Belum dibuka'],['selesai','Selesai']];
var cur='semua';
$('#view').innerHTML=aktTabsHtml('jadwal')+'<h1 class="ptitle">Jadwal Pelaksanaan</h1>'+todayHtml+'<div class="card"><div class="row" id="jdPills" style="gap:8px;flex-wrap:wrap">'+pills.map(function(x){return '<button type="button" class="btn '+(x[0]===cur?'pri':'ghost')+'" data-jf="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div></div><div id="jdList"></div>';
aktWire();
function match(p,f){var st=stOf(p);if(f==='langsung')return st.l==='Berlangsung';if(f==='belum')return st.l==='Belum dibuka';if(f==='selesai')return st.l==='Selesai';return true}
function drawList(){
var rows=pl.filter(function(p){return match(p,cur)}).sort(function(a,b){return (b.bukaAt||0)-(a.bukaAt||0)});
$('#jdList').innerHTML=rows.length?rows.map(function(p){var st=stOf(p);var pkx=pkById[p.paketId]||{};
return '<div class="card"><div class="row spread"><b>'+esc(titleOf(p))+'</b><span class="badge '+st.c+'">'+st.l+'</span></div>'+
'<div class="pmeta"><span class="chip">'+I('clock',14)+' '+range(p)+'</span><span class="chip">'+I('users',14)+' '+esc(p.kelas||'ALL')+'</span><span class="chip">'+I('home',14)+' Ruang '+esc(p.ruang||'-')+'</span><span class="chip">'+(p.rtmAktif?'RTM aktif':'RTM off')+'</span></div>'+
'<div class="mut" style="margin:6px 0 2px">Guru Mapel: <b>'+esc(pkx.guruNama||'-')+'</b></div>'+
(p.ket?'<div class="mut">'+I('info',14)+' '+esc(p.ket)+'</div>':'')+
'<div class="row" style="margin-top:6px"><button type="button" class="btn ghost" data-pw="'+esc(p.id)+'">'+I('users',16)+' Pengawas ('+(p.pengawas||[]).length+')</button><span class="mut" id="pw-'+esc(p.id)+'" hidden>'+esc(pwNames(p))+'</span></div>'+
'</div>'}).join(''):'<div class="card empty">Tidak ada jadwal pada filter ini.</div>';
var bs=document.querySelectorAll('[data-pw]');for(var i=0;i<bs.length;i++){bs[i].onclick=function(){var t=document.getElementById('pw-'+this.dataset.pw);if(t)t.hidden=!t.hidden}}
}
var pb=document.querySelectorAll('[data-jf]');for(var i=0;i<pb.length;i++){pb[i].onclick=function(){cur=this.dataset.jf;var a2=document.querySelectorAll('[data-jf]');for(var j=0;j<a2.length;j++)a2[j].className='btn '+(a2[j].dataset.jf===cur?'pri':'ghost');drawList()}}
drawList();
return;
}
                                                                                                                                                                                                                                                                                                                                                                                        $('#view').innerHTML=aktTabsHtml('pelaksanaan')+'<h1 class="ptitle">Pelaksanaan</h1>'+'<div class="card"><h3>'+I('plus')+' Buat / Edit Pelaksanaan</h3><form id="fPl" class="grid2">'+'<label class="field"><span>Paket (rilis)</span><select class="input" id="plPaket" required><option value="">— pilih —</option>'+pk.map(function(p){return'<option value="'+p.id+'">'+esc(p.judul)+'</option>'}).join('')+'</select></label>'+'<label class="field"><span>Ruang</span><input class="input" id="plRuang" placeholder="mis. R1"></label>'+'<label class="field"><span>Keterangan (opsional)</span><input class="input" id="plKet" placeholder="catatan pelaksanaan"></label>'+'<label class="field"><span>Kelas tujuan</span><input class="input" id="plKelas" placeholder="ALL atau VIII A"></label>'+'<label class="field"><span>Dibuka</span><input class="input" id="plBuka" type="datetime-local"></label>'+'<label class="field"><span>Ditutup</span><input class="input" id="plTutup" type="datetime-local"></label>'+'<div class="field"><span>Pengawas (guru)</span><div id="plPengawas" class="grid2">'+gu.map(function(g){return'<label class="row"><input type="checkbox" value="'+g.id+'"> '+esc(g.nama)+'</label>'}).join('')+'</div></div>'+'<div class="field"><span>Jenis dipantau RTM</span><div id="plJenis" class="row" style="flex-wrap:wrap">'+['tka','uh','sts','us'].map(function(j){return'<label class="row"><input type="checkbox" value="'+j+'"'+''+'> '+esc(jenisInfo(j).label)+'</label>'}).join('')+'</div></div>'+'<label class="row"><input type="checkbox" id="plRtm" checked> RTM aktif untuk pelaksanaan ini</label>'+'<div class="row"><button class="btn pri" id="plSave">'+I('save')+' Simpan Pelaksanaan</button></div></form></div>'+'<div class="card"><h3>'+I('list')+' Daftar Pelaksanaan</h3>'+(pl.length?pl.map(function(p){var st=stOf(p);return'<div class="row spread" style="padding:8px 0;border-bottom:1px solid var(--line)"><b>'+esc(p.judul||p.paketId)+'</b><span class="row"><span class="badge '+st.c+'">'+st.l+'</span><button class="ibtn" data-del="'+p.id+'">'+I('trash',16)+'</button></span></div>'}).join(''):'<p class="mut">Belum ada.</p>')+'</div>';
                                                                                                                                                                                                                                                                                                                                                                                        aktWire();
                                                                                                                                                                                                                                                                                                                                                                                        $('#plPaket').onchange=function(){var pid=this.value;if(!pid)return;var p=pk.find(function(x){return x.id===pid});if(!p)return;var fmt=function(ts){if(!ts)return'';var d=new Date(ts);var pad=function(n){return String(n).padStart(2,'0')};return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};var bE=document.getElementById('plBuka');var tE=document.getElementById('plTutup');var kE=document.getElementById('plKelas');if(bE&&p.bukaAt)bE.value=fmt(p.bukaAt);if(tE&&p.tutupAt)tE.value=fmt(p.tutupAt);if(kE&&p.kelas)kE.value=p.kelas};$('#fPl').onsubmit=async function(e){e.preventDefault();var __pb2=$('#plSave');if(__pb2&&__pb2.dataset._busy)return;setBusy(__pb2,true,'Menyimpan…');try{var pid=$('#plPaket').value;if(!pid)return toast('Pilih paket','err');var paket=null;pk.forEach(function(x){if(x.id===pid)paket=x});paket=paket||{};var pengawas=[];document.querySelectorAll('#plPengawas input:checked').forEach(function(x){pengawas.push(x.value)});var jenis=[];document.querySelectorAll('#plJenis input:checked').forEach(function(x){jenis.push(x.value)});var buka=$('#plBuka').value?new Date($('#plBuka').value).getTime():null;var tutup=$('#plTutup').value?new Date($('#plTutup').value).getTime():null;if(buka&&tutup&&tutup<=buka)return toast('Ditutup harus setelah dibuka','err');var rtm=$('#plRtm').checked;var data={paketId:pid,judul:paket.judul||'',mapel:paket.mapel||'',kelas:$('#plKelas').value.trim()||paket.kelas||'ALL',ruang:$('#plRuang').value.trim(),ket:$('#plKet').value.trim(),bukaAt:buka,tutupAt:tutup,durasi:paket.durasi||30,pengawas:pengawas,jenisPantau:jenis,rtmAktif:rtm,status:'aktif',createdBy:s.id,createdAt:Date.now(),updatedAt:Date.now()};await db.collection('pelaksanaan').doc(pid).set(data,{merge:true});await db.collection('rtm').doc(pid).set({paketId:pid,aktif:rtm,mode:'hemat',jenis:jenis,guruId:s.id,updatedAt:Date.now()},{merge:true});Quota.del('paket_all');toast('Pelaksanaan disimpan; RTM '+(rtm?'aktif':'off'));aktivitasView('pelaksanaan');}finally{setBusy(__pb2,false)}};
                                                                                                                                                                                                                                                                                                                                                                                        document.querySelectorAll('[data-del]').forEach(function(b){b.onclick=async function(){if(b.dataset._busy)return;if(await confirmBox('Hapus pelaksanaan ini?','Hapus',{title:'Hapus',icon:'trash',danger:true})){setBusy(b,true,'Menghapus…');try{await db.collection('pelaksanaan').doc(b.dataset.del).delete();toast('Dihapus');aktivitasView('pelaksanaan')}finally{setBusy(b,false)}}}});
                                                                                                                                                                                                                                                                                                                                                                                        }
                                                                                                                                                                                                                                                                                                                                                                                        Router.init('operator',{
preview:id=>previewPaket(id),
login:()=>loginView('operator','Panel Operator'),
dashboard:odash,
aktivitas:()=>aktivitasView('rtm'),
users:()=>usersHub('guru'),
guru:()=>usersHub('guru'),
siswa:()=>usersHub('siswa'),
operator:()=>usersHub('operator'),
paket:()=>paketListView(true),
edit:id=>Editor.open(id),
bank:()=>bankView(true),
hasil:()=>hasilView(true),
analisis:()=>analisisView(true),
rekap:()=>rekapView(true),
rtm:()=>jeRtm(true),
uji:ujiView,
bantuan:helpParseView,
mapel:mapelView,
lembaga:lembagaView,
backup:backupView,
akses:()=>aksesView(),
menu:omenuView,
profil:()=>profilView()
});
