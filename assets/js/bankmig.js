// JagatExam BKMIG: kelompokkan soal bank lama menjadi Paket Bank.
// Additif. bank.js tidak diubah; kartu disisip lewat pembungkus bankView.
(function(){
'use strict';
if(window.__bkMig)return;window.__bkMig=1;
var GAP=120000;
var MIG={docs:null,sets:null,mn:{},all:false,busy:false};
function sig(s){var str=[s.meta.guruId||'',s.meta.mapel||'',s.meta.tema||'',s.meta.level||'',s.meta.diff||'',s.first||0].join('|');var h=5381;for(var i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;return 'mig_'+h.toString(36)}
function tglShort(ts){var d=new Date(ts||Date.now()),p=function(n){return String(n).padStart(2,'0')};return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()}
function nama(meta,mn,first){var base=String(meta.tema||'').trim();if(!base)base='Bank '+(mn[meta.mapel]||meta.mapel||'Umum');if(meta.level)base+=' — '+meta.level;return base+' · '+tglShort(first)}
function group(docs,mn){
var pend=(docs||[]).filter(function(d){return !d.setId});
var bk={};
pend.forEach(function(d){var k=[d.guruId||'',d.mapel||'',d.tema||'',d.level||'',d.diff||''].join('|');if(!bk[k])bk[k]=[];bk[k].push(d)});
var sets=[];
Object.keys(bk).forEach(function(k){
var arr=bk[k].slice().sort(function(a,b){return (a.createdAt||0)-(b.createdAt||0)}),cur=null;
arr.forEach(function(d){
var t=d.createdAt||0;
if(!cur||(t-cur.last)>GAP){cur={meta:{guruId:d.guruId||'',guruNama:d.guruNama||'',mapel:d.mapel||'',tema:d.tema||'',level:d.level||'',diff:d.diff||''},first:t,last:t,docs:[]};sets.push(cur)}
cur.docs.push(d);cur.last=t;
});
});
sets.forEach(function(s){s.id=sig(s);s.judul=nama(s.meta,mn,s.first);s.poin=s.docs.reduce(function(a,d){return a+(+d.skor||1)},0)});
sets.sort(function(a,b){return String(a.meta.mapel||'').localeCompare(String(b.meta.mapel||''))||(a.first||0)-(b.first||0)});
return sets;
}
function card(){
var view=document.getElementById('view');
if(!view||document.getElementById('bkmCard'))return;
var done=false;try{done=localStorage.getItem('je_bkmig_done')==='1'}catch(e){}var h='<div class="card" id="bkmCard">'+(done?'<details><summary style="cursor:pointer;font-weight:700;color:var(--mut)">'+I('layers',15)+' Migrasi Paket Bank — selesai (buka bila perlu)</summary>':'')+'<div class="row spread"><div><h3>'+I('layers')+' Migrasi ke Paket Bank</h3><p class="mut" style="margin:4px 0 0">Soal bank lama dikelompokkan per batch tempel menjadi wadah bernama. Tidak ada soal dihapus.</p></div></div><div class="row" style="margin-top:8px"><button class="btn ghost" id="bkmPlan">'+I('search')+' Rencanakan (baca saja)</button><button class="btn ghost" id="bkmBak" disabled>'+I('download')+' Unduh cadangan</button><button class="btn pri" id="bkmRun" disabled>'+I('save')+' Jalankan Migrasi</button></div><div id="bkmBox"></div>'+(done?'</details>':'')+'</div>';
var first=view.querySelector('.card');
if(first)first.insertAdjacentHTML('beforebegin',h);else view.insertAdjacentHTML('afterbegin',h);
document.getElementById('bkmPlan').onclick=plan;
document.getElementById('bkmBak').onclick=bak;
document.getElementById('bkmRun').onclick=run;
}
async function plan(){
if(MIG.busy)return;MIG.busy=true;
var box=document.getElementById('bkmBox');
box.innerHTML='<div class="card empty">Membaca bank…</div>';
try{
var s=Sess.get();MIG.all=s.role==='admin';
var ms=await Quota.cached('mapel',600000,function(){return mapelList()});
MIG.mn={};ms.forEach(function(m){MIG.mn[m.id]=m.nama});
var q=MIG.all?db.collection('bank').get():db.collection('bank').where('guruId','==',s.id).get();
var sn=await q;
MIG.docs=sn.docs.map(function(d){var o={id:d.id};var dd=d.data();for(var k in dd)o[k]=dd[k];return o});
MIG.sets=group(MIG.docs,MIG.mn);
render(sn.size);
}catch(e){box.innerHTML='<div class="card err">'+I('alert')+' Gagal membaca: '+esc(e.code||e.message)+'</div>'}
MIG.busy=false;
}
function render(total){
var box=document.getElementById('bkmBox');if(!box)return;
var done=MIG.docs.filter(function(d){return !!d.setId}).length;
var pend=MIG.docs.length-done;
var h='<div class="pmeta" style="margin-top:10px"><span class="chip">Dokumen dibaca <b>'+total+'</b></span><span class="chip">Sudah punya wadah <b>'+done+'</b></span><span class="chip">Belum dikelompokkan <b>'+pend+'</b></span><span class="chip">Rencana wadah <b>'+MIG.sets.length+'</b></span></div>';
if(!pend){h+='<p class="mut" style="margin-top:8px">'+I('check',14)+' Semua soal sudah punya wadah. Tidak ada yang perlu dimigrasi.</p>';box.innerHTML=h;document.getElementById('bkmBak').disabled=false;document.getElementById('bkmRun').disabled=true;return}
h+='<p class="mut" style="margin-top:8px">Judul boleh diubah sebelum dijalankan. Batas satu batch = 2 menit antar-soal dengan mapel/tema/level/kesulitan sama.</p>';
h+='<div class="tblwrap" style="margin-top:8px"><table class="tbl"><thead><tr><th>No</th><th>Judul Paket Bank</th><th>Mapel</th><th>Soal</th><th>Poin</th><th>Batch</th></tr></thead><tbody>';
MIG.sets.forEach(function(s,i){
h+='<tr><td>'+(i+1)+'</td><td><input class="input bkmJ" data-i="'+i+'" value="'+esc(s.judul)+'" style="min-width:200px"></td><td>'+esc(MIG.mn[s.meta.mapel]||s.meta.mapel||'-')+'</td><td><b>'+s.docs.length+'</b></td><td>'+s.poin+'</td><td class="mut">'+tglShort(s.first)+'</td></tr>';
});
h+='</tbody></table></div>';
box.innerHTML=h;
var ins=box.querySelectorAll('.bkmJ');
for(var i=0;i<ins.length;i++){(function(el){el.oninput=function(){MIG.sets[+el.dataset.i].judul=el.value}})(ins[i])}
document.getElementById('bkmBak').disabled=false;
document.getElementById('bkmRun').disabled=false;
}
function bak(){
if(!MIG.docs)return;
download('bank-sebelum-migrasi-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(MIG.docs,null,2),'application/json');
}
async function run(){
if(MIG.busy||!MIG.sets||!MIG.sets.length)return;
var n=MIG.sets.reduce(function(a,s){return a+s.docs.length},0);
var yes=await confirmBox('Buat <b>'+MIG.sets.length+'</b> Paket Bank dan tandai <b>'+n+'</b> soal dengan wadahnya.<br><span class="mut">Soal tidak dihapus, tidak diubah isinya — hanya ditambah field setId. Cadangan sudah diunduh?</span>','Jalankan',{title:'Migrasi Bank Soal',icon:'layers'});
if(!yes)return;
MIG.busy=true;
var box=document.getElementById('bkmBox'),runBtn=document.getElementById('bkmRun');
runBtn.disabled=true;
var okSet=0,okSoal=0,fail=[];
try{
for(var i=0;i<MIG.sets.length;i++){
var s=MIG.sets[i];
box.innerHTML='<div class="card empty">Migrasi '+(i+1)+'/'+MIG.sets.length+' — '+esc(s.judul)+'…</div>';
var ref=db.collection('bankSet').doc(s.id);
var data={judul:String(s.judul||'').trim()||('Paket Bank '+(i+1)),mapel:s.meta.mapel,tema:s.meta.tema,level:s.meta.level,diff:s.meta.diff,
preset:{jenis:'tka',durasi:30,acakSoal:false,acakOpsi:false,pgkParsial:false,kelas:'ALL'},
guruId:s.meta.guruId,guruNama:s.meta.guruNama,jumlahSoal:s.docs.length,totalPoin:s.poin,
createdAt:s.first||Date.now(),updatedAt:Date.now(),migrated:true};
var ops=[function(b){b.set(ref,data,{merge:true})}];
s.docs.forEach(function(d){ops.push(function(b){b.update(db.collection('bank').doc(d.id),{setId:s.id,updatedAt:Date.now()})})});
try{await commitChunks(ops);okSet++;okSoal+=s.docs.length}
catch(e){fail.push(s.judul+': '+(e.code||e.message))}
}
Quota.del('bank_'+(MIG.all?'all':Sess.get().id));
var msg='Selesai: '+okSet+' wadah, '+okSoal+' soal ditandai.';
if(fail.length)msg+=' Gagal '+fail.length+'.';
box.innerHTML='<div class="card '+(fail.length?'err':'okbox')+'"><b>'+I(fail.length?'alert':'check')+' '+esc(msg)+'</b>'+(fail.length?'<div style="margin-top:6px;font-size:12.5px">'+fail.map(esc).join('<br>')+'</div>':'')+'<p class="mut" style="margin-top:8px">ID wadah deterministik — bila ada yang gagal, tekan Rencanakan lalu Jalankan lagi; tidak akan membuat wadah dobel.</p></div>';
try{if(!fail.length)localStorage.setItem('je_bkmig_done','1')}catch(e){}toast(msg,fail.length?'warn':'ok');
}catch(e){box.innerHTML='<div class="card err">'+I('alert')+' '+esc(e.code||e.message)+'</div>'}
runBtn.disabled=false;MIG.busy=false;
}
window.__bkMigApi={group:group,sig:sig,nama:nama,GAP:GAP};
function hook(){
if(typeof window.bankView!=='function'||window.bankView.__bkm)return;
var orig=window.bankView;
var w=function(all){return Promise.resolve(orig(all)).then(function(){try{card()}catch(e){}})};
w.__bkm=1;window.bankView=w;
}
hook();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);
setTimeout(hook,300);
})();
