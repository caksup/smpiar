/* Pratinjau paket via ?idps= (panel a/o/g). Simulasi penuh mesin ujian, NOL tulis Firestore.
Alur: param idps -> sessionStorage + URL dibersihkan -> setelah login & di beranda -> gerbang pratinjau ->
Exam.start(paket,soal,{preview:true}) -> selesai/keluar kembali ke dashboard. Akses: admin/operator semua paket;
guru hanya paket yang ia ampu (paket.guruId===id guru). */
(function(){
'use strict';
if(window.__jePrev)return;window.__jePrev=1;
var KEY='je_prev_idps';
function param(){try{var u=new URLSearchParams(location.search);return (u.get('idps')||'').trim()}catch(e){return ''}}
function grab(){
var p=param();
if(p){try{sessionStorage.setItem(KEY,p)}catch(e){}
try{history.replaceState(null,'',location.pathname+(location.hash||''))}catch(e){}
return p}
try{return sessionStorage.getItem(KEY)||''}catch(e){return ''}
}
function clearPending(){try{sessionStorage.removeItem(KEY)}catch(e){}}
function allowedRole(s){return !!s&&(s.role==='admin'||s.role==='operator'||s.role==='guru')}
var opening=false;
async function maybeOpen(){
if(opening)return;
var pid=grab();if(!pid)return;
var s=(typeof Sess!=='undefined'&&Sess.get)?Sess.get():null;
if(!s||!allowedRole(s))return;
var h=location.hash||'';
if(h&&h!=='#/'&&h.indexOf('#/dashboard')!==0)return;
opening=true;
try{
var d=await db.collection('paket').doc(pid).get();
if(!d.exists){clearPending();toast('Paket pratinjau tidak ditemukan','err');return}
var paket={id:d.id};var dd=d.data();for(var k in dd)paket[k]=dd[k];
if(!paket.jenis)paket.jenis=paket.mode==='latihan'?'latihan':'tka';
if(s.role==='guru'&&paket.guruId!==s.id){clearPending();toast('Pratinjau hanya untuk guru pengampu paket ini','err');return}
var sn=await db.collection('paket').doc(pid).collection('soal').get();
var soal=sn.docs.map(function(x){var q={id:x.id};var qd=x.data();for(var k2 in qd)q[k2]=qd[k2];return q}).sort(function(a,b){return (a.no||0)-(b.no||0)});
if(!soal.length){clearPending();toast('Paket ini belum punya soal untuk dipratinjau','warn');return}
var mn='';try{var ml=await mapelList();for(var i=0;i<ml.length;i++){if(ml[i].id===paket.mapel)mn=ml[i].nama}}catch(e){}
paket.mapelNama=mn||paket.mapelNama||paket.mapel||'';
gate(paket,soal);
}catch(e){toast((e&&e.message)||'Gagal memuat pratinjau','err')}
finally{opening=false}
}
function gate(paket,soal){
var jn=(typeof jenisInfo==='function')?jenisInfo(paket.jenis):{label:paket.jenis||'',warna:'',icon:'layers'};
var v=document.getElementById('view');if(!v)return;
v.innerHTML='<div class="card" style="max-width:600px;margin:24px auto">'+
'<div class="row spread"><h3>'+I('eye',20)+' Pratinjau Paket</h3><span class="badge b-warn">SIMULASI LOKAL</span></div>'+
'<p style="margin:8px 0 2px;font-size:16px"><b>'+esc(paket.judul||paket.id)+'</b></p>'+
'<div class="pmeta"><span class="badge '+jn.warna+'">'+I(jn.icon,14)+' '+esc(jn.label)+'</span><span class="chip">'+esc(paket.mapelNama||'-')+'</span><span class="chip">'+I('list',14)+' '+soal.length+' soal</span><span class="chip">'+I('clock',14)+' '+(paket.durasi||30)+' mnt</span><span class="chip">'+(paket.status==='rilis'?'Rilis':'Draft')+'</span><span class="chip">'+I('users',14)+' '+esc(paket.kelas||'ALL')+'</span></div>'+
'<div class="card" style="background:var(--warnbg);margin-top:12px">'+I('info',16)+' <b>Mode pratinjau:</b> jalannya ujian sama persis dengan pengalaman siswa (timer, navigasi, ragu-ragu, skor, pembahasan), tetapi <b>tidak ada</b> dokumen sesi/hasil/live yang ditulis ke server, tidak masuk riwayat, dan tidak memengaruhi statistik.</div>'+
'<div class="row" style="margin-top:14px"><button class="btn pri" id="pvGo">'+I('play',16)+' Mulai Pratinjau</button><button class="btn ghost" id="pvNo">'+I('x',16)+' Batal</button></div></div>';
document.getElementById('pvGo').onclick=function(){
clearPending();
Exam.start(paket,soal,{preview:true,onExit:function(){clearPending();location.hash='#/dashboard';if(typeof Router!=='undefined'&&Router.run)Router.run()}});
};
document.getElementById('pvNo').onclick=function(){clearPending();if(typeof Router!=='undefined'&&Router.run)Router.run()};
}
function hook(){
if(typeof Router==='undefined'||!Router||typeof Router.run!=='function'||Router.run.__prev)return;
var _run=Router.run.bind(Router);
var w=function(){return Promise.resolve(_run.apply(Router,arguments)).then(function(){return maybeOpen()})};
w.__prev=1;Router.run=w;
}
hook();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);
setTimeout(hook,0);
})();
