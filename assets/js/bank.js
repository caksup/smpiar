/* JagatExam Paket Bank — dua level: wadah (bankSet) + soal (bank.setId). */
function diffInfo(d){if(d==='mudah')return{lbl:'Mudah',cls:'b-ok'};if(d==='sedang')return{lbl:'Sedang',cls:'b-warn'};if(d==='sulit')return{lbl:'Sulit',cls:'b-err'};return{lbl:'Belum dinilai',cls:''}}
function bankTipeBadge(t){return '<span class="badge">'+(Soal.TYPES[t]||t)+'</span>'}
function bankChips(b,mn){var s='';s+='<span class="chip">'+esc(mn[b.mapel]||b.mapel||'-')+'</span>';if(b.tema)s+='<span class="chip">'+esc(b.tema)+'</span>';if(b.level)s+='<span class="chip">'+esc(b.level)+'</span>';var di=diffInfo(b.diff);if(di.cls||b.diff)s+='<span class="badge '+di.cls+'">'+di.lbl+'</span>';s+='<span class="chip">'+esc(SoalTools.keySummary(b))+'</span>';s+='<span class="chip">'+(b.skor||1)+' p</span>';return s}
function cloneDoc(d){var b={id:d.id};var dd=d.data();for(var k in dd)b[k]=dd[k];return b}
var BK={all:false,setId:null,sets:[],soal:[],ms:[],mn:{},us:{},shown:25,q:'',tipe:'',diff:'',sq:'',editQ:null,editId:null,form:null};
function bkSets(all){var s=Sess.get();return Quota.cached('bkset_'+(all?'all':s.id),60000,function(){var q=all?db.collection('bankSet').get():db.collection('bankSet').where('guruId','==',s.id).get();return q.then(function(sn){return sn.docs.map(cloneDoc).sort(function(a,b){return (b.updatedAt||b.createdAt||0)-(a.updatedAt||a.createdAt||0)})})})}
function bkSoal(id){return Quota.cached('bksoal_'+id,60000,function(){return db.collection('bank').where('setId','==',id).get().then(function(sn){return sn.docs.map(cloneDoc).sort(function(a,b){return (a.no||0)-(b.no||0)||(a.createdAt||0)-(b.createdAt||0)})})})}
function bkBust(id){var s=Sess.get();Quota.del('bkset_all');Quota.del('bkset_'+s.id);if(id)Quota.del('bksoal_'+id)}
function bkCur(){for(var i=0;i<BK.sets.length;i++)if(BK.sets[i].id===BK.setId)return BK.sets[i];return null}
function bkChoice(title,msg,opts){return new Promise(function(res){
var w=document.createElement('div');w.className='overlay cfm';
w.innerHTML='<div class="modal card cfm-card"><div class="cfm-head"><span class="cfm-ic">'+I('layers',22)+'</span><h3>'+esc(title)+'</h3><span></span></div><div class="cfm-body">'+msg+'</div><div class="cfm-actions">'+opts.map(function(o,i){return '<button class="btn '+(o.cls||'ghost')+'" data-i="'+i+'">'+esc(o.label)+'</button>'}).join('')+'</div></div>';
document.body.appendChild(w);
function done(val){document.removeEventListener('keydown',onKey);w.remove();res(val)}
function onKey(e){if(e.key==='Escape')done(null)}
document.addEventListener('keydown',onKey);
var bs=w.querySelectorAll('[data-i]');for(var i=0;i<bs.length;i++){(function(b){b.onclick=function(){done(opts[+b.getAttribute('data-i')].val)}})(bs[i])}
w.onclick=function(e){if(e.target===w)done(null)};
})}
function bkPresetChips(st){var p=st.preset||{},j=jenisInfo(p.jenis||'tka');var h='<span class="badge '+j.warna+'">'+I(j.icon,13)+' '+j.label+'</span>';if(j.timer||j.jendela)h+='<span class="chip">'+I('clock',13)+' '+(+p.durasi||30)+' mnt</span>';h+='<span class="chip">'+I('users',13)+' '+esc(p.kelas||'ALL')+'</span>';if(p.acakSoal)h+='<span class="chip">acak soal</span>';if(p.acakOpsi)h+='<span class="chip">acak opsi</span>';if(p.pgkParsial)h+='<span class="chip">parsial</span>';return h}

/* ============ LEVEL 1: daftar Paket Bank ============ */
async function bankView(all){
BK.all=!!all;BK.setId=null;BK.form=null;BK.q='';
$('#view').innerHTML='<h1 class="ptitle">Paket Bank'+(all?' (Semua)':'')+'</h1><div class="card empty">Memuat…</div>';
var s=Sess.get();
var r=await Promise.all([
Quota.cached('mapel',600000,function(){return mapelList()}),
all?Quota.cached('users_all',300000,function(){return db.collection('users').get().then(function(sn){var o={};sn.docs.forEach(function(d){o[d.id]=d.data().nama});return o})}):Promise.resolve({}),
bkSets(all)]);
BK.ms=r[0];BK.mn={};r[0].forEach(function(m){BK.mn[m.id]=m.nama});BK.us=r[1];BK.sets=r[2];
bkListRender();
}
function bkListRender(){
var temas={},levels={};BK.sets.forEach(function(x){if(x.tema)temas[x.tema]=1;if(x.level)levels[x.level]=1});
var dl=function(o){return Object.keys(o).map(function(k){return '<option value="'+esc(k)+'">'})};
var h='<div class="row spread"><h1 class="ptitle">Paket Bank'+(BK.all?' (Semua)':'')+'</h1><div class="row"><button class="btn ghost" id="bkImp">'+I('upload')+' Impor</button><button class="btn ghost" id="bkExpAll">'+I('download')+' Ekspor Semua</button><button class="btn pri" id="bkNew">'+I('plus')+' Paket Bank Baru</button></div></div>';
h+='<input type="file" id="bkImpFile" accept="application/json" hidden>';
h+='<div class="card"><div class="row"><input class="input srch" id="bkQ" placeholder="Cari judul / tema / level…" value="'+esc(BK.q)+'"><select class="input" id="bkMapel" style="max-width:170px"><option value="">Semua mapel</option>'+BK.ms.map(function(m){return '<option value="'+m.id+'">'+esc(m.nama)+'</option>'}).join('')+'</select><button class="btn ghost" id="bkBulkNew">'+I('upload')+' Tempel Massal</button><button class="btn ghost" id="bkDeep">'+I('search')+' Cari dalam isi semua wadah</button></div><p class="mut" style="margin:8px 0 0">'+BK.sets.length+' wadah • klik wadah untuk melihat soalnya. Pencarian dalam isi membaca seluruh bank (hemat: pakai hanya bila perlu).</p><datalist id="dlTema">'+dl(temas)+'</datalist><datalist id="dlLevel">'+dl(levels)+'</datalist></div>';
h+='<div id="bkDeepOut"></div><div id="bkList"></div>';
$('#view').innerHTML=h;
var draw=function(){
var q=($('#bkQ').value||'').toLowerCase(),mf=$('#bkMapel').value;
var rows=BK.sets.filter(function(x){if(mf&&x.mapel!==mf)return false;if(q){var hay=(String(x.judul||'')+' '+(x.tema||'')+' '+(x.level||'')+' '+(BK.mn[x.mapel]||'')).toLowerCase();if(hay.indexOf(q)<0)return false}return true});
$('#bkList').innerHTML=rows.length?'<div class="bk-grid">'+rows.map(function(x){
return '<div class="card bk-set"><div class="row spread"><h3>'+I('layers',16)+' '+esc(x.judul||'(tanpa judul)')+'</h3><span class="badge b-pri">'+(x.jumlahSoal||0)+' soal</span></div>'+
'<div class="pmeta"><span class="chip">'+esc(BK.mn[x.mapel]||x.mapel||'-')+'</span>'+(x.tema?'<span class="chip">'+esc(x.tema)+'</span>':'')+(x.level?'<span class="chip">'+esc(x.level)+'</span>':'')+(x.diff?'<span class="badge '+diffInfo(x.diff).cls+'">'+diffInfo(x.diff).lbl+'</span>':'')+'<span class="chip">'+(x.totalPoin||0)+' poin</span>'+(BK.all?'<span class="chip">'+I('user',13)+' '+esc(BK.us[x.guruId]||'-')+'</span>':'')+'</div>'+
'<div class="pmeta">'+bkPresetChips(x)+'</div>'+
'<div class="bk-act"><button class="btn pri" data-a="open" data-id="'+x.id+'">'+I('eye',16)+' Buka</button><button class="btn ghost" data-a="mk" data-id="'+x.id+'">'+I('plus',16)+' Jadikan Paket</button><button class="btn ghost" data-a="exp" data-id="'+x.id+'" title="Ekspor wadah">'+I('download',16)+'</button><button class="btn ghost" data-a="edit" data-id="'+x.id+'" title="Edit info">'+I('edit',16)+'</button><button class="btn danger" data-a="del" data-id="'+x.id+'" title="Hapus wadah">'+I('trash',16)+'</button></div></div>'}).join('')+'</div>':'<div class="card empty">Belum ada Paket Bank. Klik "Paket Bank Baru" atau "Tempel Massal".</div>';
var bs=$('#bkList').querySelectorAll('[data-a]');for(var i=0;i<bs.length;i++){(function(b){b.onclick=function(){bkAct(b.getAttribute('data-a'),b.getAttribute('data-id'))}})(bs[i])}
};
$('#bkQ').oninput=debounce(draw,200);$('#bkMapel').onchange=draw;
$('#bkNew').onclick=function(){bkSetForm(null)};
$('#bkBulkNew').onclick=function(){bkBulk(null)};
$('#bkExpAll').onclick=bkExportAll;
$('#bkImp').onclick=function(){$('#bkImpFile').click()};
$('#bkImpFile').onchange=function(e){var f=e.target.files[0];if(f)bkImport(f);e.target.value=''};
$('#bkDeep').onclick=bkDeepSearch;
draw();
}
function bkAct(a,id){
if(a==='open')return bkOpen(id);
if(a==='mk')return bkMakePaket(id);
if(a==='exp')return bkExportSet(id);
if(a==='edit')return bkSetForm(id);
if(a==='del')return bkDeleteSet(id);
}
async function bkDeleteSet(id){
var st=BK.sets.find(function(x){return x.id===id});if(!st)return;
var okc=await confirmBox('Hapus wadah <b>'+esc(st.judul)+'</b> beserta <b>'+(st.jumlahSoal||0)+'</b> soal di dalamnya?<br><span class="mut">Paket ujian yang sudah memakai soal ini tidak terpengaruh.</span>','Hapus',{title:'Hapus Paket Bank',icon:'trash',danger:true});
if(!okc)return;
try{var sn=await db.collection('bank').where('setId','==',id).get();
var ops=sn.docs.map(function(d){return function(b){b.delete(d.ref)}});
ops.push(function(b){b.delete(db.collection('bankSet').doc(id))});
await commitChunks(ops);bkBust(id);toast('Wadah dihapus');bankView(BK.all)}catch(e){toast(e.message||'Gagal','err')}
}
async function bkExportSet(id){
var st=BK.sets.find(function(x){return x.id===id});var soal=await bkSoal(id);
download('paketbank-'+id+'.json',JSON.stringify({app:'JagatExam',tipe:'paketbank',version:window.APP_V,exportedAt:Date.now(),set:Object.assign({},st,{id:id}),soal:soal},null,2),'application/json');
}
async function bkExportAll(){
var out=[];
for(var i=0;i<BK.sets.length;i++){var st=BK.sets[i];out.push({set:st,soal:await bkSoal(st.id)})}
download('paketbank-semua.json',JSON.stringify({app:'JagatExam',tipe:'paketbank-multi',version:window.APP_V,exportedAt:Date.now(),wadah:out},null,2),'application/json');
}
async function bkImport(file){
var txt=await file.text(),obj;
try{obj=JSON.parse(txt)}catch(e){return toast('JSON tidak valid','err')}
var s=Sess.get(),now=Date.now(),groups=[];
if(obj&&obj.tipe==='paketbank'&&obj.set&&Array.isArray(obj.soal))groups=[{set:obj.set,soal:obj.soal}];
else if(obj&&obj.tipe==='paketbank-multi'&&Array.isArray(obj.wadah))groups=obj.wadah;
else if(Array.isArray(obj))groups=[{set:{judul:'Impor '+new Date().toISOString().slice(0,10),mapel:(obj[0]&&obj[0].mapel)||'',tema:(obj[0]&&obj[0].tema)||'',level:(obj[0]&&obj[0].level)||''},soal:obj}];
else return toast('Bukan berkas Paket Bank / array soal lama','err');
var bad=0;groups.forEach(function(g){(g.soal||[]).forEach(function(q){if(SoalTools.validate(q).errors.length)bad++})});
if(bad)return toast(bad+' soal tidak valid — impor dibatalkan','err');
if(window.__bkImpBusy)return;window.__bkImpBusy=true;setBusy($('#bkImp'),true,'Mengimpor…');
try{
for(var i=0;i<groups.length;i++){
var g=groups[i],meta=g.set||{},ref=db.collection('bankSet').doc();
var soal=g.soal||[];
var data={judul:meta.judul||('Impor '+(i+1)),mapel:meta.mapel||'',tema:meta.tema||'',level:meta.level||'',diff:meta.diff||'',preset:meta.preset||{jenis:'tka',durasi:30,acakSoal:false,acakOpsi:false,pgkParsial:false,kelas:'ALL'},guruId:s.id,guruNama:s.nama,jumlahSoal:soal.length,totalPoin:soal.reduce(function(a,q){return a+(+q.skor||1)},0),createdAt:now,updatedAt:now};
var ops=[function(b){b.set(ref,data)}];
soal.forEach(function(q,j){ops.push(function(b){b.set(db.collection('bank').doc(),Object.assign({},SoalTools.store(q),{no:j+1,mapel:data.mapel,tema:data.tema,level:data.level,diff:q.diff||data.diff||'',setId:ref.id,guruId:s.id,guruNama:s.nama,createdAt:now,updatedAt:now}))})});
await commitChunks(ops);bkBust(ref.id);
}
toast(groups.length+' wadah diimpor');bankView(BK.all);
}catch(e){toast(e.message||'Gagal impor','err')}finally{window.__bkImpBusy=false;setBusy($('#bkImp'),false)}
}
async function bkDeepSearch(){
var out=$('#bkDeepOut');out.innerHTML='<div class="card empty">Membaca seluruh isi bank…</div>';
var q=($('#bkQ').value||'').trim().toLowerCase();
if(!q){out.innerHTML='<div class="card err">'+I('alert')+' Isi dulu kata kunci di kolom cari.</div>';return}
try{
var s=Sess.get();
var sn=BK.all?await db.collection('bank').get():await db.collection('bank').where('guruId','==',s.id).get();
var names={};BK.sets.forEach(function(x){names[x.id]=x.judul});
var hit=[],orphan=0;
sn.docs.forEach(function(d){var b=d.data();if(!b.setId)orphan++;
var hay=(SoalTools.snippet(b)+' '+(b.teks||'')+' '+(b.bahas||'')).toLowerCase();
if(hay.indexOf(q)>=0)hit.push({id:d.id,b:b})});
var h='<div class="card"><div class="row spread"><b>'+I('search',15)+' Hasil pencarian dalam isi</b><span class="mut">'+sn.size+' dokumen dibaca • '+hit.length+' cocok'+(orphan?' • '+orphan+' tanpa wadah':'')+'</span></div>';
h+=hit.length?'<div class="bk-deep" style="margin-top:8px">'+hit.slice(0,60).map(function(x){return '<div class="bk-row"><span class="badge">'+(Soal.TYPES[x.b.tipe]||x.b.tipe)+'</span><span style="flex:1;min-width:0">'+esc(SoalTools.snippet(x.b))+'<div class="mut" style="font-size:11px">'+esc(names[x.b.setId]||'(tanpa wadah)')+'</div></span><button class="btn ghost" data-go="'+esc(x.b.setId||'')+'">'+I('right',14)+'</button></div>'}).join('')+'</div>':'<p class="mut" style="margin-top:8px">Tidak ada yang cocok.</p>';
h+='</div>';out.innerHTML=h;
var gs=out.querySelectorAll('[data-go]');for(var i=0;i<gs.length;i++){(function(b){b.onclick=function(){var id=b.getAttribute('data-go');if(id)bkOpen(id);else toast('Soal ini belum punya wadah — jalankan migrasi','warn')}})(gs[i])}
}catch(e){out.innerHTML='<div class="card err">'+I('alert')+' '+esc(e.code||e.message)+'</div>'}
}

/* ============ LEVEL 2: isi wadah ============ */
async function bkOpen(id){
BK.setId=id;BK.form=null;BK.shown=25;BK.sq='';BK.tipe='';BK.diff='';
$('#view').innerHTML='<div class="card empty">Memuat wadah…</div>';
if(!bkCur()){var d=await db.collection('bankSet').doc(id).get();if(!d.exists){toast('Wadah tidak ada','err');return bankView(BK.all)}BK.sets.push(cloneDoc(d))}
BK.soal=await bkSoal(id);
bkDetailRender();
}
function bkDetailRender(){
var st=bkCur();if(!st)return bankView(BK.all);
var h='<div class="row spread bk-back"><button class="btn ghost" id="bkBack">'+I('left')+' Semua Paket Bank</button><div class="row"><button class="btn ghost" id="bkExp">'+I('download')+' Ekspor</button><button class="btn pri" id="bkMk">'+I('plus')+' Jadikan Paket</button></div></div>';
h+='<div class="card"><div class="row spread"><h2 style="margin:0">'+esc(st.judul)+'</h2><button class="btn ghost" id="bkEditSet">'+I('edit',16)+' Edit info</button></div><div class="pmeta" style="margin-top:8px"><span class="chip">'+esc(BK.mn[st.mapel]||st.mapel||'-')+'</span>'+(st.tema?'<span class="chip">'+esc(st.tema)+'</span>':'')+(st.level?'<span class="chip">'+esc(st.level)+'</span>':'')+'<span class="chip">'+BK.soal.length+' soal</span><span class="chip">'+BK.soal.reduce(function(a,q){return a+(+q.skor||1)},0)+' poin</span></div><div class="pmeta" style="margin-top:6px">'+bkPresetChips(st)+'</div></div>';
h+='<div class="card"><div class="row"><input class="input srch" id="bkSQ" placeholder="Cari teks soal…" value="'+esc(BK.sq)+'"><select class="input" id="bkTipe" style="max-width:150px"><option value="">Semua tipe</option>'+Object.keys(Soal.TYPES).map(function(t){return '<option value="'+t+'"'+(BK.tipe===t?' selected':'')+'>'+Soal.TYPES[t]+'</option>'}).join('')+'</select><select class="input" id="bkDiff" style="max-width:150px"><option value="">Semua tingkat</option><option value="mudah"'+(BK.diff==='mudah'?' selected':'')+'>Mudah</option><option value="sedang"'+(BK.diff==='sedang'?' selected':'')+'>Sedang</option><option value="sulit"'+(BK.diff==='sulit'?' selected':'')+'>Sulit</option></select><button class="btn pri" id="bkAddSoal">'+I('plus')+' Soal</button><button class="btn ghost" id="bkBulk">'+I('upload')+' Tempel Massal</button></div></div>';
h+='<div id="bkBody"></div>';
$('#view').innerHTML=h;
$('#bkBack').onclick=function(){bankView(BK.all)};
$('#bkExp').onclick=function(){bkExportSet(st.id)};
$('#bkMk').onclick=function(){bkMakePaket(st.id)};
$('#bkEditSet').onclick=function(){bkSetForm(st.id)};
$('#bkAddSoal').onclick=function(){BK.editQ=null;BK.editId=null;BK.form='soal';bkSoalForm()};
$('#bkBulk').onclick=function(){bkBulk(st.id)};
$('#bkSQ').oninput=debounce(function(){BK.sq=$('#bkSQ').value;BK.shown=25;bkDrawSoal()},200);
$('#bkTipe').onchange=function(){BK.tipe=this.value;BK.shown=25;bkDrawSoal()};
$('#bkDiff').onchange=function(){BK.diff=this.value;BK.shown=25;bkDrawSoal()};
bkDrawSoal();
}
function bkFiltSoal(){
var q=(BK.sq||'').toLowerCase();
return BK.soal.filter(function(b){
if(BK.tipe&&b.tipe!==BK.tipe)return false;
if(BK.diff&&b.diff!==BK.diff)return false;
if(q&&SoalTools.snippet(b).toLowerCase().indexOf(q)<0)return false;
return true});
}
function bkDrawSoal(){
var r=bkFiltSoal(),view=r.slice(0,BK.shown);
$('#bkBody').innerHTML=(r.length?'<div class="mut" style="margin:0 0 8px">'+r.length+' soal</div>':'')+(view.length?view.map(function(b,i){
return '<div class="card srow"><span class="badge b-pri">'+(i+1)+'</span><div class="sq"><div class="pmeta">'+bankTipeBadge(b.tipe)+bankChips(b,BK.mn)+'</div><p>'+esc(SoalTools.snippet(b))+'</p></div><div class="sact"><button class="ibtn" data-a="e" data-id="'+b.id+'" title="Edit">'+I('edit',16)+'</button><button class="ibtn" data-a="d" data-id="'+b.id+'" title="Duplikat">'+I('copy',16)+'</button><button class="ibtn" data-a="x" data-id="'+b.id+'" title="Hapus">'+I('trash',16)+'</button></div></div>'}).join(''):'<div class="card empty">Belum ada soal pada wadah ini.</div>')+(r.length>BK.shown?'<div class="row center" style="margin-top:10px"><button class="btn ghost" id="bkMore">'+I('down')+' Muat lebih ('+(r.length-BK.shown)+' lagi)</button></div>':'');
var bs=$('#bkBody').querySelectorAll('.sact button');
for(var i=0;i<bs.length;i++){(function(b){b.onclick=function(){bkSoalAct(b.getAttribute('data-a'),b.getAttribute('data-id'))}})(bs[i])}
var mo=$('#bkMore');if(mo)mo.onclick=function(){BK.shown+=25;bkDrawSoal()};
}
async function bkSoalAct(a,id){
var b=BK.soal.find(function(x){return x.id===id}),st=bkCur(),s=Sess.get(),now=Date.now();
if(a==='e'){BK.editQ=JSON.parse(JSON.stringify(b));BK.editId=id;BK.form='soal';return bkSoalForm()}
if(a==='d'){try{var nb=Object.assign({},SoalTools.store(b),{no:(BK.soal.length+1),mapel:st.mapel,tema:st.tema||'',level:st.level||'',diff:b.diff||'',setId:st.id,guruId:s.id,guruNama:s.nama,createdAt:now,updatedAt:now});
await db.collection('bank').add(nb);await bkSyncCount(st.id);bkBust(st.id);BK.soal=await bkSoal(st.id);toast('Diduplikasi');bkDetailRender()}catch(e){toast(e.message,'err')}return}
if(a==='x'){var okc=await confirmBox('Hapus soal ini dari wadah?','Hapus',{title:'Hapus Soal',icon:'trash',danger:true});if(!okc)return;
try{await db.collection('bank').doc(id).delete();await bkSyncCount(st.id);bkBust(st.id);BK.soal=await bkSoal(st.id);toast('Dihapus');bkDetailRender()}catch(e){toast(e.message,'err')}}
}
async function bkSyncCount(id){
var sn=await db.collection('bank').where('setId','==',id).get();
var poin=sn.docs.reduce(function(a,d){return a+(+d.data().skor||1)},0);
await db.collection('bankSet').doc(id).set({jumlahSoal:sn.size,totalPoin:poin,updatedAt:Date.now()},{merge:true});
for(var i=0;i<BK.sets.length;i++)if(BK.sets[i].id===id){BK.sets[i].jumlahSoal=sn.size;BK.sets[i].totalPoin=poin}
}

/* ============ FORM INFO WADAH ============ */
function bkSetForm(id){
var st=id?BK.sets.find(function(x){return x.id===id}):null;
var p=(st&&st.preset)||{jenis:'tka',durasi:30,acakSoal:false,acakOpsi:false,pgkParsial:false,kelas:'ALL'};
var h='<div class="row spread bk-back"><button class="btn ghost" id="bsBack">'+I('left')+' Batal</button></div><div class="card"><h3>'+I('layers')+' '+(id?'Edit Info Paket Bank':'Paket Bank Baru')+'</h3><form id="fSetBank"><label class="field"><span>Judul wadah</span><input class="input" id="bsJudul" value="'+esc(st?st.judul:'')+'" placeholder="mis. Reading — Narrative Text" required></label><div class="grid2"><label class="field"><span>Mapel (satu wadah satu mapel)</span><select class="input" id="bsMapel" required><option value="">— pilih —</option>'+BK.ms.map(function(m){return '<option value="'+m.id+'"'+(st&&st.mapel===m.id?' selected':'')+'>'+esc(m.nama)+'</option>'}).join('')+'</select></label><label class="field"><span>Tema</span><input class="input" id="bsTema" list="dlTema" value="'+esc(st?st.tema||'':'')+'"></label><label class="field"><span>Level</span><input class="input" id="bsLevel" list="dlLevel" value="'+esc(st?st.level||'':'')+'"></label><label class="field"><span>Kesulitan</span><select class="input" id="bsDiff"><option value="">Belum dinilai</option><option value="mudah"'+(st&&st.diff==='mudah'?' selected':'')+'>Mudah</option><option value="sedang"'+(st&&st.diff==='sedang'?' selected':'')+'>Sedang</option><option value="sulit"'+(st&&st.diff==='sulit'?' selected':'')+'>Sulit</option></select></label></div><h3 style="margin-top:6px">'+I('cog')+' Preset paket (dipakai saat "Jadikan Paket")</h3><div class="grid2"><label class="field"><span>Jenis asesmen</span><select class="input" id="bsJenis">'+JENIS_ORDER.map(function(j){return '<option value="'+j+'"'+((p.jenis||'tka')===j?' selected':'')+'>'+jenisInfo(j).label+'</option>'}).join('')+'</select></label><label class="field"><span>Durasi (menit)</span><input class="input" id="bsDur" type="number" min="1" max="300" value="'+(+p.durasi||30)+'"></label><label class="field"><span>Target kelas</span><input class="input" id="bsKelas" value="'+esc(p.kelas||'ALL')+'"></label></div><div class="grid2"><label class="row"><input type="checkbox" id="bsAcakS"'+(p.acakSoal?' checked':'')+'> Acak urutan soal</label><label class="row"><input type="checkbox" id="bsAcakO"'+(p.acakOpsi?' checked':'')+'> Acak opsi</label><label class="row"><input type="checkbox" id="bsParsial"'+(p.pgkParsial?' checked':'')+'> PGK skor parsial</label></div><br><button class="btn pri" id="bsSave">'+I('save')+' Simpan</button></form></div>';
$('#view').innerHTML=h;
$('#bsBack').onclick=function(){id?bkOpen(id):bankView(BK.all)};
$('#fSetBank').onsubmit=async function(e){
e.preventDefault();
var s=Sess.get(),now=Date.now();
var judul=$('#bsJudul').value.trim(),mapel=$('#bsMapel').value;
if(!judul)return toast('Judul wajib','err');
if(!mapel)return toast('Pilih mapel','err');
var data={judul:judul,mapel:mapel,tema:$('#bsTema').value.trim(),level:$('#bsLevel').value.trim(),diff:$('#bsDiff').value,
preset:{jenis:$('#bsJenis').value,durasi:+$('#bsDur').value||30,acakSoal:$('#bsAcakS').checked,acakOpsi:$('#bsAcakO').checked,pgkParsial:$('#bsParsial').checked,kelas:$('#bsKelas').value.trim()||'ALL'},
guruId:st?st.guruId:s.id,guruNama:st?st.guruNama:s.nama,updatedAt:now};
var __bs=$('#bsSave');if(__bs&&__bs.dataset._busy)return;setBusy(__bs,true,'Menyimpan…');
try{
if(id){await db.collection('bankSet').doc(id).set(data,{merge:true});bkBust(id);BK.sets=await bkSets(BK.all);toast('Info wadah disimpan');bkOpen(id)}
else{data.jumlahSoal=0;data.totalPoin=0;data.createdAt=now;var ref=await db.collection('bankSet').add(data);bkBust(ref.id);BK.sets=await bkSets(BK.all);toast('Paket Bank dibuat');bkOpen(ref.id)}
}catch(er){toast(er.message||'Gagal','err')}finally{setBusy(__bs,false)}
};
}

/* ============ FORM SOAL DALAM WADAH ============ */
function bkSoalForm(){
var st=bkCur();if(!st)return bankView(BK.all);
var q=BK.editQ||SoalTools.blank();
if(!q.opsi||!q.opsi.length)q.opsi=SoalTools.blank().opsi;
if(!q.pernyataan||!q.pernyataan.length)q.pernyataan=[{t:'',k:'B'}];
if(!q.labelkat||q.labelkat.length!==2)q.labelkat=['Benar','Salah'];
var lastEl=null;
$('#view').innerHTML='<div class="row spread bk-back"><button class="btn ghost" id="bfBatal">'+I('left')+' Kembali ke wadah</button><span class="mut">'+esc(st.judul)+'</span></div><div class="card"><h3>'+I(BK.editId?'edit':'plus')+' '+(BK.editId?'Edit Soal':'Soal Baru')+'</h3>'+SoalTools.toolbar(function(){return lastEl})+'<form id="fBank"><div class="grid2"><label class="field"><span>Tipe</span><select class="input" id="bTipe">'+Object.keys(Soal.TYPES).map(function(t){return '<option value="'+t+'"'+(q.tipe===t?' selected':'')+'>'+Soal.TYPES[t]+'</option>'}).join('')+'</select></label><label class="field"><span>Kesulitan</span><select class="input" id="bDiff"><option value="">Belum dinilai</option><option value="mudah"'+(q.diff==='mudah'?' selected':'')+'>Mudah</option><option value="sedang"'+(q.diff==='sedang'?' selected':'')+'>Sedang</option><option value="sulit"'+(q.diff==='sulit'?' selected':'')+'>Sulit</option></select></label><label class="field"><span>Skor</span><input class="input" id="bSkor" type="number" min="0.5" step="0.5" value="'+(q.skor||1)+'"></label></div><label class="field"><span>Teks Soal (BBCode)</span><textarea class="input" id="bTeks" rows="3">'+esc(q.teks)+'</textarea></label><div class="grid2"><label class="field"><span>Judul Bacaan</span><input class="input" id="bBcT" value="'+esc(q.bacaanTitle||'')+'"></label><label class="field"><span>ID Grup (opsional)</span><input class="input" id="bGrup" value="'+esc(q.grupId||'')+'"></label></div><label class="field"><span>Bacaan (opsional)</span><textarea class="input" id="bBc" rows="3">'+esc(q.bacaan||'')+'</textarea></label><div id="bDyn"></div><label class="field"><span>Pembahasan</span><textarea class="input" id="bBah" rows="2">'+esc(q.bahas||'')+'</textarea></label><div id="bErr"></div><div class="row"><button class="btn pri" id="bSave">'+I('save')+' Simpan</button></div></form></div><div class="pv-pane"><div class="mut" style="margin-bottom:8px">'+I('eye',16)+' Pratinjau</div><div id="bPrev"></div></div>';
function sync(){q.tipe=$('#bTipe').value;q.diff=$('#bDiff').value;q.skor=+$('#bSkor').value||1;q.teks=$('#bTeks').value;q.bacaanTitle=$('#bBcT').value;q.grupId=$('#bGrup').value;q.bacaan=$('#bBc').value;q.bahas=$('#bBah').value;
if(q.tipe==='pg'||q.tipe==='pgk'){q.opsi=$$('.bOpt').map(function(i){return{k:i.dataset.k,t:i.value}});q.kunci=$$('.bKey').filter(function(c){return c.checked}).map(function(c){return c.value})}
else if(q.tipe==='kategori'){var ts=$$('.bPsT'),ks=$$('.bPsK');q.pernyataan=ts.map(function(t,i){return{t:t.value,k:ks[i].value}});q.labelkat=[$('#bLab1').value||'Benar',$('#bLab2').value||'Salah']}
else{q.jawaban=$('#bJaw').value.split('\n').map(function(x){return x.trim()}).filter(Boolean)}}
function drawDyn(){var h='';
if(q.tipe==='pg'||q.tipe==='pgk'){h='<div class="field"><span>Opsi — '+(q.tipe==='pg'?'tandai SATU':'centang SEMUA')+'</span>'+q.opsi.map(function(o){return '<div class="mrow"><label class="mkey"><input type="'+(q.tipe==='pg'?'radio':'checkbox')+'" name="bKey" class="bKey" value="'+o.k+'"'+((q.kunci||[]).indexOf(o.k)>=0?' checked':'')+'><b>'+o.k+'</b></label><textarea class="input bOpt" data-k="'+o.k+'" rows="2">'+esc(o.t)+'</textarea><button type="button" class="ibtn bDelO" data-k="'+o.k+'">'+I('x',14)+'</button></div>'}).join('')+'<button type="button" class="btn ghost" id="bAddO">'+I('plus',16)+' Opsi</button></div>'}
else if(q.tipe==='kategori'){h='<div class="grid2"><label class="field"><span>Label B</span><input class="input" id="bLab1" value="'+esc(q.labelkat[0])+'"></label><label class="field"><span>Label S</span><input class="input" id="bLab2" value="'+esc(q.labelkat[1])+'"></label></div><div class="field"><span>Pernyataan</span>'+q.pernyataan.map(function(p,i){return '<div class="mrow"><textarea class="input bPsT" rows="2">'+esc(p.t)+'</textarea><select class="input bPsK" style="max-width:80px"><option value="B"'+(p.k==='B'?' selected':'')+'>B</option><option value="S"'+(p.k==='S'?' selected':'')+'>S</option></select><button type="button" class="ibtn bDelP" data-i="'+i+'">'+I('x',14)+'</button></div>'}).join('')+'<button type="button" class="btn ghost" id="bAddP">'+I('plus',16)+' Pernyataan</button></div>'}
else{h='<label class="field"><span>Jawaban diterima (per baris)</span><textarea class="input" id="bJaw" rows="3">'+esc((q.jawaban||[]).join('\n'))+'</textarea></label>'}
$('#bDyn').innerHTML=h;
$$('.bDelO').forEach(function(b){b.onclick=function(){sync();q.opsi=q.opsi.filter(function(o){return o.k!==b.dataset.k});q.kunci=(q.kunci||[]).filter(function(k){return k!==b.dataset.k});drawDyn();prev()}});
$$('.bDelP').forEach(function(b){b.onclick=function(){sync();q.pernyataan.splice(+b.dataset.i,1);drawDyn();prev()}});
var ao=$('#bAddO');if(ao)ao.onclick=function(){sync();if(q.opsi.length>=8)return toast('Maks 8 opsi','warn');q.opsi.push({k:SoalTools.L[q.opsi.length],t:''});drawDyn();prev()};
var ap=$('#bAddP');if(ap)ap.onclick=function(){sync();q.pernyataan.push({t:'',k:'B'});drawDyn();prev()}}
function prev(){sync();var c=SoalTools.clean(q),val=SoalTools.validate(c);
$('#bErr').innerHTML=val.errors.length?'<div class="card err"><b>'+I('alert',16)+' '+val.errors.length+' error:</b><br>'+val.errors.map(esc).join('<br>')+'</div>':(val.warnings.length?'<div class="card" style="background:var(--warnbg)"><b class="tx-ok">'+I('check',16)+' Valid</b> '+val.warnings.map(esc).join(' | ')+'</div>':'<div class="card okbox">'+I('check')+' Valid</div>');
QR.list($('#bPrev'),[c])}
var box=$('#view');
box.addEventListener('focusin',function(ev){if(ev.target.matches('textarea,input[type="text"],input:not([type])'))lastEl=ev.target});
box.addEventListener('input',debounce(prev,400));
$('#bTipe').onchange=function(){sync();if(q.tipe==='pg'&&(q.kunci||[]).length>1)q.kunci=q.kunci.slice(0,1);drawDyn();prev()};
$('#bfBatal').onclick=function(){BK.editQ=null;BK.editId=null;bkOpen(st.id)};
$('#fBank').onsubmit=async function(ev){
ev.preventDefault();sync();
var c=SoalTools.clean(q),val=SoalTools.validate(c);
if(val.errors.length){prev();return toast('Perbaiki error dulu','err')}
var s=Sess.get(),now=Date.now();
var data=Object.assign({},SoalTools.store(c),{mapel:st.mapel,tema:st.tema||'',level:st.level||'',diff:q.diff||'',setId:st.id,guruId:s.id,guruNama:s.nama,updatedAt:now});
var __bs2=$('#bSave');if(__bs2.dataset._busy)return;setBusy(__bs2,true,'Menyimpan…');
try{
if(BK.editId){data.createdAt=BK.editQ.createdAt||now;data.no=BK.editQ.no||1;await db.collection('bank').doc(BK.editId).set(data)}
else{data.createdAt=now;data.no=BK.soal.length+1;await db.collection('bank').add(data)}
await bkSyncCount(st.id);bkBust(st.id);BK.editQ=null;BK.editId=null;BK.soal=await bkSoal(st.id);toast('Tersimpan');bkDetailRender();
}catch(er){toast(er.message||'Gagal','err')}finally{setBusy(__bs2,false)}
};
drawDyn();prev();
}

/* ============ TEMPEL MASSAL ============ */
function bkBulk(targetId){
var st=targetId?bkCur():null;
var h='<div class="row spread bk-back"><button class="btn ghost" id="blBatal">'+I('left')+' Batal</button></div><div class="card"><h3>'+I('upload')+' Tempel Massal'+(st?' → '+esc(st.judul):' → Paket Bank baru')+'</h3>';
if(!st)h+='<div class="grid2"><label class="field"><span>Judul wadah</span><input class="input" id="blJudul" placeholder="mis. Grammar — Simple Past"></label><label class="field"><span>Mapel</span><select class="input" id="blMapel"><option value="">— pilih —</option>'+BK.ms.map(function(m){return '<option value="'+m.id+'">'+esc(m.nama)+'</option>'}).join('')+'</select></label><label class="field"><span>Tema</span><input class="input" id="blTema" list="dlTema"></label><label class="field"><span>Level</span><input class="input" id="blLevel" list="dlLevel"></label></div>';
h+='<label class="field"><span>Kesulitan (untuk semua soal tempelan)</span><select class="input" id="blDiff"><option value="">Belum dinilai</option><option value="mudah">Mudah</option><option value="sedang">Sedang</option><option value="sulit">Sulit</option></select></label><textarea id="blText" class="input mono" rows="12" placeholder="Tempel soal (format parse JagatExam)…"></textarea><div class="uji-status"><span class="uchip ok" id="blOk">0</span><span class="uchip err" id="blErr">0</span><span class="uchip warn" id="blWarn">0</span></div><div id="blPrev"></div><div class="row" style="margin-top:8px"><button class="btn pri" id="blSave" disabled>'+I('save')+' Simpan ke Wadah</button></div></div>';
$('#view').innerHTML=h;
var last={soal:[],errors:[],warnings:[]};
function run(){last=Soal.parse($('#blText').value);$('#blOk').textContent=last.soal.length+' soal';$('#blErr').textContent=last.errors.length+' error';$('#blWarn').textContent=last.warnings.length+' warning';$('#blSave').disabled=!!last.errors.length||!last.soal.length;if(last.soal.length)QR.list($('#blPrev'),last.soal);else $('#blPrev').innerHTML=''}
$('#blText').oninput=debounce(run,500);
$('#blBatal').onclick=function(){st?bkOpen(st.id):bankView(BK.all)};
$('#blSave').onclick=async function(){
if(last.errors.length||!last.soal.length)return;
var s=Sess.get(),now=Date.now(),df=$('#blDiff').value;
var judul,mapel,tema,level,ref;
if(st){judul=st.judul;mapel=st.mapel;tema=st.tema||'';level=st.level||'';ref=db.collection('bankSet').doc(st.id)}
else{judul=($('#blJudul').value||'').trim();mapel=$('#blMapel').value;tema=($('#blTema').value||'').trim();level=($('#blLevel').value||'').trim();
if(!judul)return toast('Judul wadah wajib','err');if(!mapel)return toast('Pilih mapel','err');ref=db.collection('bankSet').doc()}
var __bl=$('#blSave');if(__bl.dataset._busy)return;setBusy(__bl,true,'Menyimpan…');
try{
var base=st?BK.soal.length:0;
var meta={judul:judul,mapel:mapel,tema:tema,level:level,guruId:s.id,guruNama:s.nama,updatedAt:now};
if(!st){meta.diff=df;meta.preset={jenis:'tka',durasi:30,acakSoal:false,acakOpsi:false,pgkParsial:false,kelas:'ALL'};meta.jumlahSoal=last.soal.length;meta.totalPoin=last.soal.reduce(function(a,q){return a+(+q.skor||1)},0);meta.createdAt=now}
var ops=[function(b){b.set(ref,meta,{merge:true})}];
last.soal.forEach(function(q,j){ops.push(function(b){b.set(db.collection('bank').doc(),Object.assign({},SoalTools.store(q),{no:base+j+1,mapel:mapel,tema:tema,level:level,diff:df,setId:ref.id,guruId:s.id,guruNama:s.nama,createdAt:now,updatedAt:now}))})});
await commitChunks(ops);
if(st)await bkSyncCount(st.id);
bkBust(ref.id);BK.sets=await bkSets(BK.all);
toast(last.soal.length+' soal masuk wadah');bkOpen(ref.id);
}catch(er){toast(er.message||'Gagal','err')}finally{setBusy(__bl,false)}
};
run();
}

/* ============ JADIKAN PAKET ============ */
async function bkMakePaket(id){
var st=BK.sets.find(function(x){return x.id===id});
if(!st){var d=await db.collection('bankSet').doc(id).get();if(!d.exists)return toast('Wadah tidak ada','err');st=cloneDoc(d)}
var soal=await bkSoal(id);
if(!soal.length)return toast('Wadah masih kosong','err');
var okc=await confirmBox('Buat paket ujian dari wadah <b>'+esc(st.judul)+'</b> ('+soal.length+' soal)?<br><span class="mut">Paket baru berstatus Draft. Soal disalin sebagai snapshot.</span>','Buat Paket',{title:'Jadikan Paket',icon:'plus'});
if(!okc)return;
if(window.__bkMkBusy)return;window.__bkMkBusy=true;
var s=Sess.get(),pr=st.preset||{},jenis=pr.jenis||'tka',info=jenisInfo(jenis),now=Date.now();
var data={judul:st.judul,mapel:st.mapel,kelas:pr.kelas||'ALL',jenis:jenis,
durasi:(info.timer||info.jendela)?(+pr.durasi||30):null,
mode:(info.timer||info.jendela)?'simulasi':'latihan',
status:'draft',tenggatAt:null,bukaAt:null,tutupAt:null,bolehUlang:false,maxPercobaan:1,
acakSoal:!!pr.acakSoal,acakOpsi:!!pr.acakOpsi,pgkParsial:!!pr.pgkParsial,
bahas:true,sfx:false,watermark:false,tabWarn:false,
jumlahSoal:soal.length,totalPoin:soal.reduce(function(a,q){return a+(+q.skor||1)},0),
guruId:s.id,guruNama:s.nama,createdBy:s.id,createdAt:now,updatedAt:now};
try{
var ref=await db.collection('paket').add(data);
await commitChunks(soal.map(function(q,i){return function(b){b.set(ref.collection('soal').doc(),Object.assign({},SoalTools.store(q),{no:i+1,createdAt:now,updatedAt:now}))}}));
Quota.del('paket_all');Quota.del('paket_'+s.id);Quota.del('paket_rilis');Quota.bumpStats();
toast('Paket dibuat — lengkapi pengaturan bila perlu');
location.hash='#/edit/'+ref.id;
}catch(e){toast(e.message||'Gagal membuat paket','err')}finally{window.__bkMkBusy=false}
}

/* ============ SIMPAN DARI EDITOR ============ */
async function BankSaveFromEditor(ed){
if(!ed||!ed.pid||!ed.soal.length)return toast('Paket belum punya soal','warn');
var s=Sess.get(),p=ed.paket;
var judul=prompt('Judul Paket Bank:',p.judul||'');
if(judul===null)return;
judul=judul.trim();if(!judul)return toast('Judul wajib','err');
var sets=await bkSets(s.role==='admin');
var exist=null;
for(var i=0;i<sets.length;i++){if(sets[i].judul===judul&&sets[i].mapel===p.mapel){exist=sets[i];break}}
var mode='new';
if(exist){
mode=await bkChoice('Judul sudah ada','Wadah <b>'+esc(judul)+'</b> sudah berisi '+(exist.jumlahSoal||0)+' soal.<br><span class="mut">Perbarui = isi lama diganti. Buat baru = wadah terpisah dengan judul sama.</span>',[{label:'Batal',val:null},{label:'Buat baru',val:'new'},{label:'Perbarui',val:'replace',cls:'pri'}]);
if(!mode)return;
}
var now=Date.now(),target=(mode==='replace')?exist.id:null;
var ref=target?db.collection('bankSet').doc(target):db.collection('bankSet').doc();
var meta={judul:judul,mapel:p.mapel,tema:(exist&&mode==='replace')?(exist.tema||''):'',level:(exist&&mode==='replace')?(exist.level||''):'',
preset:{jenis:p.jenis||'tka',durasi:+p.durasi||30,acakSoal:!!p.acakSoal,acakOpsi:!!p.acakOpsi,pgkParsial:!!p.pgkParsial,kelas:p.kelas||'ALL'},
guruId:s.id,guruNama:s.nama,jumlahSoal:ed.soal.length,totalPoin:ed.soal.reduce(function(a,q){return a+(+q.skor||1)},0),updatedAt:now};
if(!target)meta.createdAt=now;
if(window.__bkEdBusy)return;window.__bkEdBusy=true;
try{
var ops=[];
if(target){var old=await db.collection('bank').where('setId','==',target).get();old.docs.forEach(function(d){ops.push(function(b){b.delete(d.ref)})})}
ops.push(function(b){b.set(ref,meta,{merge:true})});
ed.soal.forEach(function(q,i){ops.push(function(b){b.set(db.collection('bank').doc(),Object.assign({},SoalTools.store(q),{no:i+1,mapel:p.mapel,tema:meta.tema,level:meta.level,diff:q.diff||'',setId:ref.id,guruId:s.id,guruNama:s.nama,createdAt:now,updatedAt:now}))})});
await commitChunks(ops);bkBust(ref.id);
toast(ed.soal.length+' soal '+(target?'diperbarui di':'disimpan ke')+' Paket Bank');
}catch(e){toast(e.message||'Gagal menyimpan','err')}finally{window.__bkEdBusy=false}
}

/* ============ PICKER DI EDITOR (dua langkah) ============ */
var BankPicker={render:function(box,ed,isAdmin){
var s=Sess.get(),state={setId:null,sets:null,soal:null,sel:{},q:'',mf:''};
box.innerHTML='<div class="card"><div class="row spread"><h3>'+I('book')+' Ambil dari Paket Bank</h3><span class="mut">Disalin sebagai snapshot — edit bank tidak mengubah paket ini.</span></div><div id="bpBody"></div></div>';
function step1(){
state.setId=null;state.sel={};
$('#bpBody').innerHTML='<div class="row" style="margin-top:8px"><input class="input srch" id="bpQ" placeholder="Cari judul / tema…" value="'+esc(state.q)+'"><select class="input" id="bpMapel" style="max-width:170px"><option value="">Semua mapel</option>'+BK.ms.map(function(m){return '<option value="'+m.id+'"'+(state.mf===m.id?' selected':'')+'>'+esc(m.nama)+'</option>'}).join('')+'</select></div><div id="bpList" style="margin-top:8px"><div class="card empty">Memuat wadah…</div></div>';
bkSets(isAdmin).then(function(sets){state.sets=sets;draw1()});
}
function draw1(){
var q=(state.q||'').toLowerCase(),mf=state.mf;
var rows=(state.sets||[]).filter(function(x){if(mf&&x.mapel!==mf)return false;if(q&&(String(x.judul||'')+' '+(x.tema||'')+' '+(x.level||'')).toLowerCase().indexOf(q)<0)return false;return true});
$('#bpList').innerHTML=rows.length?rows.map(function(x){return '<div class="card bk-row"><span class="badge b-pri">'+(x.jumlahSoal||0)+'</span><span style="flex:1;min-width:0"><b>'+esc(x.judul)+'</b><div class="mut" style="font-size:11px">'+esc(BK.mn[x.mapel]||x.mapel||'-')+(x.tema?' • '+esc(x.tema):'')+(x.level?' • '+esc(x.level):'')+'</div></span><button class="btn ghost" data-open="'+x.id+'">'+I('right',16)+' Pilih soal</button></div>'}).join(''):'<div class="card empty">Belum ada Paket Bank yang cocok.</div>';
var bs=$('#bpList').querySelectorAll('[data-open]');for(var i=0;i<bs.length;i++){(function(b){b.onclick=function(){step2(b.getAttribute('data-open'))}})(bs[i])}
}
function step2(id){
state.setId=id;state.sel={};
$('#bpBody').innerHTML='<div class="card empty">Memuat soal…</div>';
bkSoal(id).then(function(soal){state.soal=soal;draw2()});
}
function draw2(){
var st=null;for(var i=0;i<(state.sets||[]).length;i++)if(state.sets[i].id===state.setId)st=state.sets[i];
var n=Object.keys(state.sel).length;
var h='<div class="row spread" style="margin-top:8px"><button class="btn ghost" id="bpBack">'+I('left')+' Ganti wadah</button><b>'+esc(st?st.judul:'')+'</b></div>';
h+='<div class="row" style="margin-top:8px"><button class="btn ghost" id="bpAll">'+I('check')+' Pilih semua</button><button class="btn pri" id="bpGo"'+(n?'':' disabled')+'>'+I('copy')+' Salin <span id="bpN">'+n+'</span> soal ke paket</button></div>';
h+='<div id="bpSoal" style="margin-top:8px">'+(state.soal.length?state.soal.map(function(b,i){return '<label class="card bk-row"><input type="checkbox" class="bpck" data-id="'+b.id+'"'+(state.sel[b.id]?' checked':'')+'><span class="badge b-pri">'+(i+1)+'</span><span class="badge">'+(Soal.TYPES[b.tipe]||b.tipe)+'</span><span style="flex:1;min-width:0">'+esc(SoalTools.snippet(b))+'</span></label>'}).join(''):'<div class="card empty">Wadah ini kosong.</div>')+'</div>';
$('#bpBody').innerHTML=h;
$('#bpBack').onclick=step1;
$('#bpAll').onclick=function(){var all=Object.keys(state.sel).length>=state.soal.length&&state.soal.length>0;state.sel={};if(!all)state.soal.forEach(function(b){state.sel[b.id]=1});draw2()};
var cs=$('#bpSoal').querySelectorAll('.bpck');
for(var j=0;j<cs.length;j++){(function(c){c.onchange=function(){if(c.checked)state.sel[c.dataset.id]=1;else delete state.sel[c.dataset.id];var nn=Object.keys(state.sel).length;$('#bpN').textContent=nn;$('#bpGo').disabled=!nn}})(cs[j])}
$('#bpGo').onclick=async function(){
var ids=Object.keys(state.sel);if(!ids.length||!ed.pid)return;
var pick=state.soal.filter(function(b){return state.sel[b.id]});
var __bp=$('#bpGo');if(__bp.dataset._busy)return;setBusy(__bp,true,'Menyalin…');
var base=ed.soal.length,col=db.collection('paket').doc(ed.pid).collection('soal'),now=Date.now();
try{
await commitChunks(pick.map(function(q,i){return function(b){b.set(col.doc(),Object.assign({},SoalTools.store(q),{no:base+i+1,createdAt:now,updatedAt:now}))}}));
await ed.syncCount();await ed.reloadSoal();
ed.tab='soal';ed.render();toast(pick.length+' soal disalin dari Paket Bank');
}catch(er){toast(er.message||'Gagal menyalin','err')}finally{setBusy(__bp,false)}
};
}
step1();
}};

/* ============ BUAT PAKET DARI BANK (dari daftar paket) ============ */
async function BankToPaket(all){
var s=Sess.get();BK.all=s.role==='admin';
$('#view').innerHTML='<h1 class="ptitle">Buat Paket dari Bank</h1><div class="card empty">Memuat wadah…</div>';
var r=await Promise.all([Quota.cached('mapel',600000,function(){return mapelList()}),bkSets(BK.all)]);
BK.ms=r[0];BK.mn={};r[0].forEach(function(m){BK.mn[m.id]=m.nama});BK.sets=r[1];
$('#view').innerHTML='<div class="row spread"><h1 class="ptitle">Buat Paket dari Bank</h1><button class="btn ghost" id="btpBack">'+I('left')+' Kembali</button></div><div class="card"><input class="input srch" id="btpQ" placeholder="Cari judul / tema…"></div><div id="btpList"></div>';
function draw(){
var q=($('#btpQ').value||'').toLowerCase();
var rows=BK.sets.filter(function(x){return !q||(String(x.judul||'')+' '+(x.tema||'')+' '+(x.level||'')).toLowerCase().indexOf(q)>=0});
$('#btpList').innerHTML=rows.length?'<div class="bk-grid">'+rows.map(function(x){return '<div class="card bk-set"><div class="row spread"><h3>'+I('layers',16)+' '+esc(x.judul)+'</h3><span class="badge b-pri">'+(x.jumlahSoal||0)+' soal</span></div><div class="pmeta"><span class="chip">'+esc(BK.mn[x.mapel]||x.mapel||'-')+'</span>'+(x.tema?'<span class="chip">'+esc(x.tema)+'</span>':'')+'</div><div class="pmeta">'+bkPresetChips(x)+'</div><div class="bk-act"><button class="btn pri" data-mk="'+x.id+'">'+I('plus',16)+' Buat Paket</button></div></div>'}).join('')+'</div>':'<div class="card empty">Belum ada Paket Bank.</div>';
var bs=$('#btpList').querySelectorAll('[data-mk]');for(var i=0;i<bs.length;i++){(function(b){b.onclick=function(){bkMakePaket(b.getAttribute('data-mk'))}})(bs[i])}
}
$('#btpQ').oninput=debounce(draw,200);
$('#btpBack').onclick=function(){paketListView(all)};
draw();
}
